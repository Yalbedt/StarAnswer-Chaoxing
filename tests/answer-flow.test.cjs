'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const {JSDOM} = require(require.resolve('jsdom', {paths:[process.env.JSDOM_BASE || __dirname]}));
const sourceRoot = path.resolve(__dirname, '../desktop/extension');
const source = name => fs.readFileSync(path.join(sourceRoot,name), 'utf8');
const cacheKey = 'xxt_answer_cache_v2';
const one = (n=1) => question(n,'none','A','');
const two = () => question(1,'none','AC','');
const blanks = (first='') => '<div id="question1" class="questionLi singleQuesId"><h3 class="mark_name"><span class="colorShallow">(填空题)</span>请填写两项</h3><div class="Answer"><input type="text" value="'+first+'"><input type="text"></div></div>';

function question(i,grade='cuo',key='C',selected='B'){
  const multi=key.length>1;
  return `<div id="question${i}" class="questionLi singleQuesId">
    <h3 class="mark_name">${i}. <span class="colorShallow">(${multi?'多选题':'单选题'})</span>示例题${i}</h3>
    <div class="stem_answer qtDetail">${[...'ABCDE'].map(l=>`<div class="answerBg" role="${multi?'checkbox':'radio'}" aria-checked="${selected.includes(l)}">
    <span class="choice${i} num_option${multi?'_dx':''} fl ${selected.includes(l)?(multi?'check_answer_dx':'check_answer'):''}">${l}</span>
    <div class="answer_p"><p>选项${l}</p></div></div>`).join('')}</div>
    <input type="hidden" name="answer${i}" value="${selected}">
    <div class="mark_answer"><div class="mark_key"><span><i>My Answer:</i> ${selected}</span><span class="colorGreen"><i>Correct Answer:</i> ${key}</span></div>
    <div class="mark_judge_name"><span class="marking_${grade}"></span></div></div>
    </div><a id="answerSheet${i}" class="${selected?'active':''}"></a>`;
}
function fixture(html) {
  const dom=new JSDOM('<form>'+html+'</form><input type="text" id="other" value="keep">',{url:'https://mooc1.chaoxing.com/mooc-ans/mooc2/work/dowork?redo=1',runScripts:'outside-only'});
  const w=dom.window,doc=w.document, clicks=[], calls=[];
  w.console.log=()=>{};
  w.chrome={runtime:{sendMessage(m,cb){calls.push(m.action);cb({provider:'api',correctionRecords:[]});}}};
  doc.querySelector('form').onsubmit=e=>{e.preventDefault();calls.push('submit');};
  doc.querySelector('form').onclick=e=>{
    const row=e.target.closest('.answerBg');
    if (!row) return;
    const q=row.closest('.questionLi'),num=q.id.slice(8),multi=row.getAttribute('role')==='checkbox';
    clicks.push(+num);
    if (row.matches('.blocked'))return;
    if (!multi) q.querySelectorAll('.answerBg').forEach(n=>{
      n.querySelector('span').classList.remove('check_answer');n.setAttribute('aria-checked','false');
    });
    const on=row.querySelector('span').classList.toggle(multi?'check_answer_dx':'check_answer');
    row.setAttribute('aria-checked',String(on));
    const value=[...q.querySelectorAll('.check_answer,.check_answer_dx')].map(n=>n.textContent).join('');
    q.querySelector('input').value=value;
    doc.getElementById('answerSheet'+num).classList.toggle('active',!!value);
    if(row.matches('.rollback'))w.setTimeout(()=>row.querySelector('span').classList.remove('check_answer'),30);
  };
  for(const f of ['homework.js','answer-corrections.js','api-providers.js','vision.js','content.js']){
    w.eval(source(f).replace('  waitForPageReady();',
      '  init(); window.api={oneClickFlow,startSearch,cleanupBadCache,autoFillAll,redoWrongFlow,reFillAll,optionIsSelected,stopSearch,results:questionResults};'));
  }
  return {doc,w,clicks,calls,api:w.api,close:()=>w.close()};
}
function homework(t,html,answer,whenWaiting,fastMode=true) {
  const p=fixture(html);
  t.after(p.close);
  p.w.chrome.runtime.sendMessage=(m,cb)=>{
    p.calls.push(m.action);
    if (m.action==='getSettings') return cb({provider:'api',apiKey:'mock',fastMode,correctionRecords:[],delay:1});
    assert.ok(['solve','solveBatch'].includes(m.action));
    whenWaiting?.(p,m);
    if(typeof answer==='object')return cb(answer);
    cb(m.questions ? {results:m.questions.map(q=>({id:q.id,answer}))} : {answer});
  };
  p.status=()=>p.doc.querySelector('#xxt-float-status').textContent;
  p.fields=()=>Array.from(p.doc.querySelectorAll('form input'),i=>i.value);
  p.cache=()=>Object.values(JSON.parse(p.w.localStorage.getItem(cacheKey)||'{}'));
  t.after(()=>assert.ok(!p.calls.includes('submit')));
  return p;
}

test('two fields without underscores require two nonempty answers in the original order',async t=>{
  const p=homework(t,blanks(),'甲|乙',(_p,m)=>assert.equal(m.blankCount,2));
  await p.api.oneClickFlow();
  assert.deepEqual(p.fields(),['甲','乙']);
  assert.match(p.status(),/完成/);
});
for(const value of ['甲','甲||乙','甲|','|乙','甲|\u200b'])test('do not partially write or cache incomplete blanks '+value,async t=>{
  const p=homework(t,blanks(),value);
  await p.api.oneClickFlow();
  assert.deepEqual(p.fields(),['','']);
  assert.deepEqual(p.cache(),[]);
  assert.match(p.status(),/待核对/);
});
test('partial manual text is protected, never counted as complete',async t=>{
  const p=homework(t,blanks('手填'),'甲|乙');
  await p.api.oneClickFlow();
  assert.deepEqual(p.fields(),['手填','']);
  assert.deepEqual(p.calls,['getSettings']);
  assert.match(p.status(),/待核对/);
});
test('missing option in a multi-choice answer prevents ALL clicks even after retry',async t=>{
  const p=homework(t,two(),'AZ');
  await p.api.oneClickFlow();
  await p.api.oneClickFlow();
  assert.deepEqual(p.clicks,[]);
  assert.deepEqual(p.cache(),[]);
  assert.match(p.status(),/待核对/);
});
test('a blocked second option stays pending across restart, clearing permits a new run',async t=>{
  const p=homework(t,two(),'AC');
  const blocked=p.doc.querySelectorAll('.answerBg')[2];
  blocked.classList.add('blocked');
  await p.api.oneClickFlow();
  await p.api.oneClickFlow();
  assert.deepEqual(p.fields(),['A']);
  assert.match(p.status(),/待核对/);
  blocked.classList.remove('blocked');
  await p.api.reFillAll();
  await p.api.oneClickFlow();
  assert.deepEqual(p.fields(),['AC']);
  assert.match(p.status(),/完成/);
});
for(const fast of [false,true])test('stale text choices never filled, stable neighbours still work, fast='+fast,async t=>{
  let changed=false;
  const p=homework(t,one()+one(2),'A',({doc})=>{
    if(changed)return;
    changed=true;
    const opts=doc.querySelectorAll('#question1 .answer_p p');
    [opts[0].textContent,opts[1].textContent]=[opts[1].textContent,opts[0].textContent];
  },fast);
  await p.api.oneClickFlow();
  assert.deepEqual(p.fields(),['','A']);
  assert.deepEqual(p.clicks,[2]);
  assert.match(p.status(),/1 题待核对/);
});
test('invalidated image does not abort stable questions in a batch',async t=>{
  const pic=i=>one(i).replace('</h3>','<img src="https://mooc1.chaoxing.com/ananas/latex/p/'+i+'"></h3>');
  const p=homework(t,pic(1)+pic(2)+one(3),'B');
  const {doc,w}=p;
  for(const [key,value] of Object.entries({TextEncoder,crypto,AbortController,AbortSignal})) Object.defineProperty(w,key,{value});
  w.fetch=async url=>{
    if(url.endsWith('/2'))doc.querySelector('#question1 img').src='https://mooc1.chaoxing.com/ananas/latex/p/512';
    return new Response(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+yGZkAAAAASUVORK5CYII=','base64'));
  };
  await p.api.oneClickFlow();
  assert.deepEqual(p.fields(),['','B','B']);
  assert.match(p.status(),/1 题待核对/);
});
test('ordinary cache quota failure does not discard verified answers',async t=>{
  const p=homework(t,one()+one(2),'A',({w})=>{
    w.Storage.prototype.setItem=k=>{if(k===cacheKey)throw new w.DOMException('Quota exceeded','QuotaExceededError');};
  });
  await p.api.oneClickFlow();
  assert.deepEqual(p.fields(),['A','A']);
  assert.match(p.doc.querySelector('#xxt-float-log').textContent,/缓存.*(未|失败|不足)/);
});
test('cleanup preserves punctuation in typed blanks, search-only failure remains visible',async t=>{
  const p=homework(t,one(),{error:'HTTP 403'});
  await p.api.startSearch();
  assert.match(p.status(),/待核对/);
  const key=JSON.stringify(['填空题','测试单空',[],1]);
  p.w.localStorage.setItem(cacheKey,JSON.stringify({[key]:'第一小句，第二小句'}));
  p.api.cleanupBadCache();
  assert.deepEqual(p.cache(),['第一小句，第二小句']);
});

test('pending status cycles through failed rows without clicks, requests or submits',async t=>{
  const p=homework(t,one()+one(2),{error:'HTTP 403'});
  const targets=[];
  p.w.HTMLElement.prototype.scrollIntoView=function(){targets.push(this.id);};
  await p.api.oneClickFlow();
  const status=p.doc.querySelector('#xxt-float-status');
  const calls=p.calls.slice();
  assert.equal(status.getAttribute('role'),'button');
  status.click();
  status.dispatchEvent(new p.w.KeyboardEvent('keydown',{key:'Enter'}));
  status.click();
  assert.deepEqual(targets,['question1','question2','question1']);
  assert.deepEqual(p.clicks,[]);
  assert.deepEqual(p.calls,calls);
  await p.api.reFillAll();
  assert.equal(status.hasAttribute('role'),false);
});
test('search then fill exposes unresolved fields until a full answer is available',async t=>{
  const p=homework(t,blanks(),{error:'HTTP 403'});
  await p.api.startSearch();
  await p.api.autoFillAll();
  assert.match(p.status(),/待核对/);
  assert.deepEqual(p.fields(),['','']);
});
test('cached page notices another tab clearing the cache mid-run',async t=>{
  const p=homework(t,one()+one(2),'A');
  await p.api.oneClickFlow();
  await p.api.reFillAll();
  p.doc.querySelector('form').addEventListener('click',()=>{
    p.w.localStorage.removeItem(cacheKey);
    p.w.dispatchEvent(new p.w.StorageEvent('storage',{key:cacheKey}));
  },{once:true});
  p.calls.length=0;
  await p.api.oneClickFlow();
  assert.deepEqual(p.fields(),['A','A']);
  assert.deepEqual(p.calls,['getSettings','solve']);
});

function installWorker(p,fetch) {
  const settings={provider:'api',apiPlatform:'custom',apiProtocol:'chat',baseUrl:'https://example.invalid/v1',model:'mock',apiKey:'fake',fastMode:true};
  let listener;
  const ctx=vm.createContext({
    chrome:{storage:{local:{get:async()=>({settings}),set:async()=>{}},onChanged:{addListener(){}}},
      runtime:{onMessage:{addListener:f=>{listener=f;}},getURL:r=>'chrome-extension://test/'+r}},
    setTimeout:(fn,ms,...args)=>setTimeout(fn,ms<30000?0:ms,...args),clearTimeout,
    AbortController,AbortSignal,URL,TextEncoder,crypto,console,fetch
  });
  for(const f of ['vision.js','answer-corrections.js','api-providers.js','background.js'])vm.runInContext(source(f),ctx);
  if(p)p.w.chrome.runtime.sendMessage=(m,cb)=>listener(m,{url:p.w.location.href,tab:{id:1}},cb);
  return ctx;
}
test('worker rejects invalid letters, structured wrappers and empty blank slots',()=>{
  const c=installWorker();
  const opts=['A. 甲','B. 乙','C. 丙'];
  assert.equal(c.parseAnswer('{"answer":"AZ"}','多选题',0,opts),null);
  assert.equal(c.parseAnswer('Z','单选题',0,opts),null);
  assert.equal(c.parseAnswer('{"answer":"AC"}','多选题',0,opts),'AC');
  for(const value of ['{"answer":""}','{"answer":null}','{"answer":{}}','{"answer":"','{"other":"甲"}'])
    assert.equal(c.parseAnswer(value,'填空题',1,[]),null,value);
  assert.equal(c.parseAnswer('{"answer":"甲||乙"}','填空题',2,[]),null);
  assert.equal(c.parseAnswer('{"answer":"甲|乙"}','填空题',2,[]),'甲|乙');
  assert.equal(c.parseAnswer('{"answer":0}','填空题',1,[]),'0');
});
for(const n of [1,10])test('unavailable API has one bounded retry budget for '+n+' questions',async t=>{
  const p=homework(t,Array.from({length:n},(_,i)=>one(i+1)).join(''),'B');
  let requests=0;
  installWorker(p,async()=>{requests++;return {ok:false,status:503,json:async()=>({error:{message:'test failure'}})};});
  const timer=p.w.setTimeout.bind(p.w);
  p.w.setTimeout=(fn,ms,...args)=>timer(fn,ms<30000?0:ms,...args);
  await p.api.oneClickFlow();
  assert.equal(requests,3);
  assert.deepEqual(p.clicks,[]);
  assert.match(p.status(),/待核对/);
});

const examEntry=source('exam.js'), content=source('content.js'), bridge=source('exam-save-bridge.js');
function examFixture({count=5,networkDelay=8,fail=false,bridgeEnabled=true,type='单选题',preSaved=false,initialSavedCount=0,types,legacyMultiField=false,throttleTimers=false}={}){
 const isSaved=i=>i<initialSavedCount || preSaved&&i===0;
 const questions=Array.from({length:count},(_,i)=>{const id=1001+i,kind=types?.[i]||type,multi=kind==='多选题',fieldName=multi&&!legacyMultiField?'answers':'answer';return `<div class="questionLi singleQuesId" data-test-kind="${kind}" id="sigleQuestionDiv_${id}"><h3 class="mark_name">${i+1}.<span class="colorShallow">(${kind}, 20.0 分)</span>本地问题${i+1}</h3><form><input name="questionId" type="hidden" value="${id}"><input name="answerId" type="hidden" value="metadata-keep"><input name="${fieldName}${id}" id="answer${id}" type="hidden" value="${isSaved(i)?'C':''}">${['B','A','C'].map((data,k)=>`<div class="answerBg" onclick="${multi?'clickSaveMultiSelect':'saveSingleSelect'}(this,'${id}');"><span class="${multi?'saveMultiSelect':'saveSingleSelect'} num_option${multi?'_dx':''}${isSaved(i)&&k===2?(multi?' check_answer_dx':' check_answer'):''}" qid="${id}" data="${data}">${String.fromCharCode(65+k)}</span><div class="answer_p">本地选项${k}</div></div>`).join('')}</form></div>`;}).join('');
 const d=new JSDOM(`<div>${questions}</div><ul class="topicNumber_list">${Array.from({length:count},(_,i)=>`<li id="answerSheet${1001+i}" class="${isSaved(i)?'active':''}">${i+1}</li>`).join('')}</ul><button id="submit-final">交卷</button>`,{url:'https://mooc1.chaoxing.com/exam-ans/mooc2/exam/preview',runScripts:'outside-only'});
 const calls=[],saves=[],saved=new Map();let active=0,maxActive=0,dropped=0,submits=0,clicks=0,release;
 const timer=d.window.setTimeout.bind(d.window),interval=d.window.setInterval.bind(d.window);d.window.setTimeout=(fn,ms)=>timer(fn,throttleTimers&&ms===50?1000:Math.min(ms,2));d.window.setInterval=fn=>interval(fn,throttleTimers?1000:1);
 d.window.console={log(){},warn(){},error(){}};
 for(let i=0;i<count;i++)if(isSaved(i))saved.set(String(1001+i),'C');
 d.window.submitForm=function(tempSave,wrap,callback){
   if(tempSave!==true){submits++;return;}
   if(d.window.submitOnce){dropped++;return;}
   d.window.submitOnce=true;active++;maxActive=Math.max(maxActive,active);
   const element=wrap[0],id=element.id.split('_').pop(),answer=element.querySelector(`#answer${id}`).value;
   element.classList.add('_unsavedstate');saves.push({id,answer});
   const finish=()=>{if(!fail){saved.set(id,answer);element.classList.remove('_unsavedstate');if(typeof callback==='function')callback();}d.window.submitOnce=false;active--;};
   if(networkDelay===null)release=finish;else setTimeout(finish,networkDelay);
 };
 d.window.document.querySelectorAll('.answerBg').forEach(option=>option.addEventListener('click',()=>{
   clicks++;
   const el=option.closest('.questionLi'),id=el.id.split('_').pop(),span=option.querySelector('[class*="num_option"]'),multi=el.getAttribute('data-test-kind')==='多选题';
   const cls=multi?'check_answer_dx':'check_answer';
   if(!multi&&!span.classList.contains(cls))el.querySelectorAll('[class*="num_option"]').forEach(x=>x.classList.remove(cls));
   span.classList.toggle(cls);
   el.querySelector(`#answer${id}`).value=Array.from(el.querySelectorAll('.'+cls),x=>x.getAttribute('data')).join('');
   d.window.submitForm(true,[el],()=>d.window.document.getElementById('answerSheet'+id).classList.toggle('active',!!el.querySelector(`#answer${id}`).value));
 }));
 d.window.document.getElementById('submit-final').addEventListener('click',()=>submits++);
 d.window.chrome={runtime:{lastError:null,sendMessage(m,cb){if(m.action==='getSettings')return cb({provider:'chatgpt',chatgptAccountId:'synthetic',chatgptModel:'synthetic',fastMode:true,delay:1});calls.push(m);cb(m.action==='solveBatch'?{results:m.questions.map(q=>({id:q.id,answer:q.type==='多选题'?'AB':'B'}))}:{answer:m.type==='多选题'?'AB':'B'});}}};
 if(bridgeEnabled)d.window.eval(bridge);
 for(const f of ['answer-corrections.js','api-providers.js','vision.js'])d.window.eval(fs.readFileSync(path.join(sourceRoot,f),'utf8'));d.window.eval(examEntry);
 d.window.eval(content.replace('  waitForPageReady();','  window.__saveTest={init,autoFillAnswer,autoFillAll,reFillAll,clearAllAnswers,oneClickFlow,stopSearch,getAnswerState,resetAdapter:()=>pageAdapter.reset()};'));
 const p={d,calls,saves,saved,api:d.window.__saveTest,get maxActive(){return maxActive;},get dropped(){return dropped;},get submits(){return submits;},get clicks(){return clicks;},get release(){return release;},close:()=>d.window.close()};p.api.init();return p;
}
test('a single delayed receipt for display AB (stored BA) never completes the question', async t=>{
  const p=examFixture({count:1,type:'多选题',networkDelay:null});
  t.after(p.close);
  const run=p.api.oneClickFlow();
  for(let i=0;i<500&&!p.release;i++) await new Promise(resolve=>setTimeout(resolve,1));
  assert.ok(p.release);
  p.api.stopSearch();
  await run;
  p.release();
  await p.api.oneClickFlow();
  assert.deepEqual([...p.saved.values()],['B']);
  assert.equal(p.clicks,1);
  assert.equal(p.submits,0);
  assert.match(p.d.window.document.querySelector('#xxt-float-status').textContent,/待核对/);
});
