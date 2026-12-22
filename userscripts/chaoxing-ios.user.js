// ==UserScript==
// @name         星答 · 学习通助手（iOS Safari 独立版）
// @namespace    local.chaoxing.ios.userscript
// @version      1.2.39.1
// @desktop-base 1.2.39
// @description  适配 iOS Safari（Stay / Tampermonkey / Userscripts）独立版：页内设置弹窗、17 家 API 平台、原图识题、四套同步主题与纠正库，绝不自动交卷
// @match        https://mooc1.chaoxing.com/mooc-ans/mooc2/work/dowork*
// @match        https://mooc1-api.chaoxing.com/mooc-ans/mooc2/work/dowork*
// @match        https://mooc1-1.chaoxing.com/mooc-ans/mooc2/work/dowork*
// @match        https://mooc1-2.chaoxing.com/mooc-ans/mooc2/work/dowork*
// @match        https://mooc1.chaoxing.com/exam-ans/mooc2/exam/preview*
// @match        https://mooc1-1.chaoxing.com/exam-ans/mooc2/exam/preview*
// @match        https://mooc1-2.chaoxing.com/exam-ans/mooc2/exam/preview*
// @match        https://mooc1.chaoxing.com/mycourse/studentstudy*
// @match        https://mooc1-1.chaoxing.com/mycourse/studentstudy*
// @match        https://mooc1-2.chaoxing.com/mycourse/studentstudy*
// @match        https://mooc1.chaoxing.com/work/dojoing*
// @match        https://mooc1-1.chaoxing.com/work/dojoing*
// @match        https://mooc1.chaoxing.com/mooc-ans/mooc2/work/doHomeWork*
// @match        https://mooc1-1.chaoxing.com/mooc-ans/mooc2/work/doHomeWork*
// @match        https://mooc1.chaoxing.com/mooc-ans/work/doHomeWorkNew*
// @match        https://mooc1-1.chaoxing.com/mooc-ans/work/doHomeWorkNew*
// @match        https://mooc1-2.chaoxing.com/mooc-ans/work/doHomeWorkNew*
// @match        https://mooc1.chaoxing.com/ananas/modules/work/*
// @match        https://mooc1.chaoxing.com/mooc-ans/mooc2/exam/start*
// @match        https://mooc1.chaoxing.com/exam-ans/exam/test/reVersionTestStartNew*
// @match        https://mooc1.chaoxing.com/exam/dojoing*
// @match        https://mooc1-1.chaoxing.com/exam/dojoing*
// @match        https://mooc1.chaoxing.com/exam-ans/exam/test/reVersionPaperMarkContentNew*
// @match        https://mooc1-1.chaoxing.com/exam-ans/exam/test/reVersionPaperMarkContentNew*
// @match        https://mooc1-2.chaoxing.com/exam-ans/exam/test/reVersionPaperMarkContentNew*
// @match        https://mooc1.chaoxing.com/mooc-ans/mooc2/work/view*
// @match        https://mooc1-api.chaoxing.com/mooc-ans/mooc2/work/view*
// @match        https://mooc1-1.chaoxing.com/mooc-ans/mooc2/work/view*
// @match        https://mooc1-2.chaoxing.com/mooc-ans/mooc2/work/view*
// @match        https://i.chaoxing.com/*
// @connect      *
// @grant        GM_addElement
// @grant        GM_addStyle
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_addValueChangeListener
// @grant        GM_registerMenuCommand
// @grant        GM_xmlhttpRequest
// @grant        GM.getValue
// @grant        GM.setValue
// @grant        GM.xmlHttpRequest
// @run-at       document-idle
// @updateURL    none
// ==/UserScript==

(() => {
  'use strict';
  function matchesRoute(match) {
    return match.endsWith('*') ? location.href.startsWith(match.slice(0, -1)) : location.href === match;
  }
  const examPages = ["https://mooc1.chaoxing.com/mooc-ans/mooc2/work/dowork*","https://mooc1-api.chaoxing.com/mooc-ans/mooc2/work/dowork*","https://mooc1-1.chaoxing.com/mooc-ans/mooc2/work/dowork*","https://mooc1-2.chaoxing.com/mooc-ans/mooc2/work/dowork*","https://mooc1.chaoxing.com/exam-ans/mooc2/exam/preview*","https://mooc1-1.chaoxing.com/exam-ans/mooc2/exam/preview*","https://mooc1-2.chaoxing.com/exam-ans/mooc2/exam/preview*","https://mooc1.chaoxing.com/mycourse/studentstudy*","https://mooc1-1.chaoxing.com/mycourse/studentstudy*","https://mooc1-2.chaoxing.com/mycourse/studentstudy*","https://mooc1.chaoxing.com/work/dojoing*","https://mooc1-1.chaoxing.com/work/dojoing*","https://mooc1.chaoxing.com/mooc-ans/mooc2/work/doHomeWork*","https://mooc1-1.chaoxing.com/mooc-ans/mooc2/work/doHomeWork*","https://mooc1.chaoxing.com/mooc-ans/work/doHomeWorkNew*","https://mooc1-1.chaoxing.com/mooc-ans/work/doHomeWorkNew*","https://mooc1-2.chaoxing.com/mooc-ans/work/doHomeWorkNew*","https://mooc1.chaoxing.com/ananas/modules/work/*","https://mooc1.chaoxing.com/mooc-ans/mooc2/exam/start*","https://mooc1.chaoxing.com/exam-ans/exam/test/reVersionTestStartNew*","https://mooc1.chaoxing.com/exam/dojoing*","https://mooc1-1.chaoxing.com/exam/dojoing*","https://mooc1.chaoxing.com/exam-ans/exam/test/reVersionPaperMarkContentNew*","https://mooc1-1.chaoxing.com/exam-ans/exam/test/reVersionPaperMarkContentNew*","https://mooc1-2.chaoxing.com/exam-ans/exam/test/reVersionPaperMarkContentNew*","https://mooc1.chaoxing.com/mooc-ans/mooc2/work/view*","https://mooc1-api.chaoxing.com/mooc-ans/mooc2/work/view*","https://mooc1-1.chaoxing.com/mooc-ans/mooc2/work/view*","https://mooc1-2.chaoxing.com/mooc-ans/mooc2/work/view*"];
  const portalPages = ["https://i.chaoxing.com/*"];
  const isExamPage = examPages.some(matchesRoute);
  const isPortalPage = !isExamPage && portalPages.some(matchesRoute) && window.top === window.self;
  if (!isExamPage && !isPortalPage) return;

  // Polyfill AbortSignal.timeout & AbortSignal.any for iOS 15–17.3 Safari compatibility.
  if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout !== 'function') {
    AbortSignal.timeout = function(ms) {
      const controller = new AbortController();
      setTimeout(() => controller.abort(new DOMException('TimeoutError', 'TimeoutError')), ms);
      return controller.signal;
    };
  }
  if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.any !== 'function') {
    AbortSignal.any = function(signals) {
      const controller = new AbortController();
      const valid = (signals || []).filter(Boolean);
      const onAbort = event => {
        if (!controller.signal.aborted) controller.abort(event?.target?.reason);
        for (const s of valid) s.removeEventListener?.('abort', onAbort);
      };
      for (const s of valid) {
        if (s.aborted) { controller.abort(s.reason); return controller.signal; }
        s.addEventListener?.('abort', onAbort, { once: true });
      }
      return controller.signal;
    };
  }

  // Unified GM storage bridge supporting Stay, Tampermonkey for Safari and Userscripts (sync & Promise GM.*).
  async function gmGet(key) {
    try {
      if (typeof GM_getValue === 'function') return await GM_getValue(key);
      if (typeof GM !== 'undefined' && typeof GM.getValue === 'function') return await GM.getValue(key);
    } catch {}
    try {
      const raw = localStorage.getItem('xxt_ios_gm_' + key);
      return raw === null ? undefined : JSON.parse(raw);
    } catch {
      return undefined;
    }
  }
  async function gmSet(key, value) {
    try {
      if (typeof GM_setValue === 'function') { await GM_setValue(key, value); return; }
      if (typeof GM !== 'undefined' && typeof GM.setValue === 'function') { await GM.setValue(key, value); return; }
    } catch {}
    try { localStorage.setItem('xxt_ios_gm_' + key, JSON.stringify(value)); } catch {}
  }
  function gmAddStyle(css) {
    if (typeof GM_addStyle === 'function') {
      try { GM_addStyle(css); return; } catch {}
    }
    const style = document.createElement('style');
    style.textContent = css;
    (document.head || document.documentElement).appendChild(style);
  }
  function injectMainScript(code) {
    if (typeof GM_addElement === 'function') {
      try { GM_addElement('script', { textContent: code })?.remove(); return; } catch {}
    }
    const script = document.createElement('script');
    script.textContent = code;
    (document.head || document.documentElement).appendChild(script);
    script.remove();
  }
  const gmXhr = typeof GM_xmlhttpRequest === 'function'
    ? GM_xmlhttpRequest
    : (typeof GM !== 'undefined' && typeof GM.xmlHttpRequest === 'function' ? GM.xmlHttpRequest.bind(GM) : null);

  const settingsSender = 'https://cqa-settings.invalid/popup/';
  let listener;
  const changed = new Set();

  function createChromeShim(sender) {
    return {
      runtime: {
        getManifest: () => ({ version: "1.2.39.1" }),
        getURL: route => route.startsWith('popup/') ? settingsSender + route.slice(6) : '',
        onMessage: { addListener: fn => { listener = fn; } },
        sendMessage(message, callback) {
          const response = new Promise((resolve, reject) => {
            try {
              const pending = listener(message, sender, resolve);
              if (pending !== true) resolve(undefined);
            } catch (error) { reject(error); }
          });
          if (callback) response.then(callback, error => callback({ error: error.message }));
          return response;
        }
      },
      storage: {
        local: {
          get: async key => {
            if (typeof key === 'string') return { [key]: await gmGet(key) };
            if (Array.isArray(key)) {
              const out = {};
              for (const k of key) out[k] = await gmGet(k);
              return out;
            }
            if (key && typeof key === 'object') {
              const out = {};
              for (const [k, defVal] of Object.entries(key)) {
                const v = await gmGet(k);
                out[k] = v === undefined ? defVal : v;
              }
              return out;
            }
            return {};
          },
          set: async values => {
            const diff = {};
            for (const [key, value] of Object.entries(values || {})) {
              const oldValue = await gmGet(key);
              await gmSet(key, value);
              diff[key] = { oldValue, newValue: value };
            }
            if (Object.keys(diff).length) {
              for (const notify of changed) {
                try { notify(diff, 'local'); } catch {}
              }
            }
          }
        },
        onChanged: { addListener: fn => changed.add(fn) }
      },
      tabs: {
        async create({ url }) {
          if (url === settingsSender + 'popup.html') { openIosSettingsModal(); return; }
          throw new Error('地址无效。');
        }
      }
    };
  }

  const chrome = createChromeShim({ url: location.href, documentId: location.href });
  const settingsChrome = createChromeShim({ url: settingsSender, documentId: 'ios-settings' });

  if (typeof GM_addValueChangeListener === 'function') {
    for (const watchedKey of ['xxt_answer_corrections_v1', 'xxt_ui_theme_v1', 'xxt_auto_import_review_v1', 'xxt_auto_import_homework_v1', 'xxt_exam_receipts_v1', 'xxt_exam_receipts_v2']) {
      try {
        GM_addValueChangeListener(watchedKey, (key, oldValue, newValue, remote) => {
          if (!remote) return;
          for (const notify of changed) {
            try { notify({ [key]: { oldValue, newValue } }, 'local'); } catch {}
          }
        });
      } catch {}
    }
  }

  function privilegedFetch(url, options = {}) {
    const target = new URL(url);
    if (target.username || target.password || target.protocol !== 'https:') {
      return Promise.reject(new Error('iOS 独立版仅允许安全的 HTTPS 接口请求。'));
    }
    if (!gmXhr) {
      return Promise.reject(new Error('当前 Safari 扩展未提供跨域请求接口（GM_xmlhttpRequest），请改用 Stay 或 Tampermonkey。'));
    }
    return new Promise((resolve, reject) => {
      const signal = options.signal;
      if (signal?.aborted) return reject(new DOMException('已停止', 'AbortError'));
      let request;
      const abort = () => { try { request?.abort?.(); } catch {} finish(reject, new DOMException('已停止', 'AbortError')); };
      function finish(done, value) {
        signal?.removeEventListener?.('abort', abort);
        done(value);
      }
      signal?.addEventListener?.('abort', abort, { once: true });
      try {
        request = gmXhr({
          method: options.method || 'GET',
          url: target.href,
          headers: options.headers,
          data: options.body,
          responseType: 'arraybuffer',
          anonymous: true,
          redirect: 'error',
          onload(result) {
            try {
              if (result.finalUrl && new URL(result.finalUrl).href !== target.href) throw new Error('请求发生跳转。');
              const headers = new Headers();
              for (const line of (result.responseHeaders || '').split(/\r?\n/)) {
                const colon = line.indexOf(':');
                if (colon > 0) headers.append(line.slice(0, colon).trim(), line.slice(colon + 1).trim());
              }
              const rawBody = result.response ?? result.responseText ?? '';
              const statusCode = Number(result.status);
              const body = [204, 205, 304].includes(statusCode) ? null : rawBody;
              finish(resolve, new Response(body, { status: statusCode, headers }));
            } catch (error) { finish(reject, error); }
          },
          onerror: () => finish(reject, new Error('网络连接失败或 Safari 扩展未允许访问该地址。')),
          ontimeout: () => finish(reject, new Error('连接超时。')),
          onabort: () => finish(reject, new DOMException('已停止', 'AbortError'))
        });
      } catch (error) { finish(reject, error); }
    });
  }

  // Original question images, not OCR approximations. No credentials or image bytes enter answer storage.
(() => {
  'use strict';
  const MAX_IMAGES=16, MAX_BYTES=6*1024*1024;
  const clean=s=>String(s??'').normalize('NFC').replace(/\s+/g,' ').trim();
  function imageUrl(value){
    const url=new URL(value);
    const latex=/^(?:mooc1-api|mooc1(?:-[12])?)\.chaoxing\.com$/.test(url.hostname)&&/^\/ananas\/latex\/p\/\d+$/.test(url.pathname);if(latex&&url.protocol==='http:')url.protocol='https:';
    if(url.protocol!=='https:'||(!latex&&(url.hostname!=='p.ananas.chaoxing.com'||!/^\/star[34]\//.test(url.pathname)))||url.username||url.password||url.port) throw Error('题目图片来源暂不支持；仅读取学习通题目原图。');
    const old=url.pathname.match(/^\/star3\/origin\/([a-f0-9]{32,64})\.(png|jpe?g|webp|gif)$/i);if(old)url.pathname='/star4/'+old[1]+'/origin.'+old[2];
    return url.href;
  }
  function localImageUrl(value){
    const url=new URL(imageUrl(value));
    const cdn=url.hostname==='p.ananas.chaoxing.com'&&/^\/(?:star3\/origin\/[a-f0-9]{32,64}(?:\.(?:png|jpe?g|webp|gif))?|star4\/[a-f0-9]{32,64}\/origin\.(?:png|jpe?g|webp|gif))$/i.test(url.pathname);
    const formula=/^(?:mooc1-api|mooc1(?:-[12])?)\.chaoxing\.com$/.test(url.hostname)&&/^\/ananas\/latex\/p\/\d+$/.test(url.pathname);
    if((!cdn&&!formula)||url.search||url.hash)throw Error('本机原图读取仅支持学习通题图与数字公式地址。');
    return url.href;
  }
  function validData(value){
    const m=String(value||'').match(/^data:(image\/(?:png|jpeg|webp|gif));base64,([A-Za-z0-9+/]+={0,2})$/);
    if(!m||m[2].length%4||m[2].length>MAX_BYTES*4/3+4) throw Error('题目图片格式或大小无效。');
    const prefix=atob(m[2].slice(0,Math.min(32,m[2].length)));
    const ok=m[1]==='image/png'?prefix.startsWith('\x89PNG\r\n\x1a\n'):m[1]==='image/jpeg'?prefix.startsWith('\xff\xd8\xff'):m[1]==='image/webp'?prefix.startsWith('RIFF')&&prefix.slice(8,12)==='WEBP':/^GIF8[79]a/.test(prefix);
    if(!ok) throw Error('题目图片内容与格式不一致。');
    return {mime:m[1],base64:m[2],bytes:m[2].length*3/4-(m[2].endsWith('==')?2:m[2].endsWith('=')?1:0)};
  }
  function validate(images){
    if(!Array.isArray(images)||images.length>MAX_IMAGES) throw Error('一次最多携带 16 张题目图片。');
    let total=0;for(const image of images){if(!image||typeof image.label!=='string'||!image.label.trim()||image.label.length>100) throw Error('题目图片缺少对应位置。');total+=validData(image.dataUrl).bytes;}
    if(total>MAX_BYTES) throw Error('本批题目原图超过 6 MB，请减少题目数量。');return images;
  }
  async function hash(bytes){return [...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(x=>x.toString(16).padStart(2,'0')).join('');}
  async function load(descriptors,fetcher,signal){
    if(!Array.isArray(descriptors)||!descriptors.length||descriptors.length>MAX_IMAGES) throw Error('题目图片数量无效。');
    const result=[];let total=0;const fetched=new Map();
    for(const descriptor of descriptors){
      if(typeof descriptor.label!=='string'||descriptor.label.length>100) throw Error('图片对应位置无效。');const url=imageUrl(descriptor.url);let file=fetched.get(url);
      if(!file){const response=await fetcher(url,{credentials:'omit',redirect:'error',referrerPolicy:'strict-origin-when-cross-origin',signal});if(!response.ok) throw Error('题目原图加载失败：HTTP '+response.status);
        if(Number(response.headers.get('content-length'))>MAX_BYTES) throw Error('题目原图过大。');const chunks=[];let length=0;const reader=response.body?.getReader();
        if(!reader) throw Error('无法读取题目原图。');try{for(;;){const {done,value}=await reader.read();if(done)break;length+=value.length;if(total+length>MAX_BYTES)throw Error('本题原图超过 6 MB。');chunks.push(value);}}finally{await reader.cancel().catch(()=>{});}
        const bytes=new Uint8Array(length);let offset=0;for(const part of chunks){bytes.set(part,offset);offset+=part.length;}let binary='';for(let start=0;start<length;start+=16384)binary+=String.fromCharCode(...bytes.subarray(start,start+16384));
        const mime=binary.startsWith('\x89PNG\r\n\x1a\n')?'image/png':binary.startsWith('\xff\xd8\xff')?'image/jpeg':/^GIF8[79]a/.test(binary)?'image/gif':binary.startsWith('RIFF')&&binary.slice(8,12)==='WEBP'?'image/webp':'';file={dataUrl:'data:'+mime+';base64,'+btoa(binary),digest:await hash(bytes)};validData(file.dataUrl);fetched.set(url,file);
      }
      total+=validData(file.dataUrl).bytes;if(total>MAX_BYTES)throw Error('本题原图超过 6 MB。');result.push({label:descriptor.label,...file});
    }return result;
  }
  function text(element, include = () => true){
    let remaining=10000;
    function render(node,depth){if(!node||depth>80||--remaining<0)return '';if(node.nodeType===3)return node.nodeValue||'';if(node.nodeType!==1||(node!==element&&!include(node)))return '';const tag=node.tagName.toUpperCase();if(['SCRIPT','STYLE','NOSCRIPT'].includes(tag))return '';if(tag==='IMG'){try{const formula=JSON.parse(decodeURIComponent(node.getAttribute('data')||'')).formula;if(typeof formula==='string'&&formula.length<=2000)return ' '+formula+' ';}catch{}return '';}
      const value=[...node.childNodes].map(n=>render(n,depth+1)).join('');if(tag==='SUP')return '^('+value.trim()+')';if(tag==='SUB')return '_('+value.trim()+')';if(tag==='BR')return ' ';return ['P','DIV','LI'].includes(tag)?value+' ':value;
    }return clean(render(element,0));
  }
  const stemControls = 'script, style, noscript, [hidden], button, [role="button"], input, textarea, select, ' +
    '.qnoRow, .qnoText, .asFlagBtn, .mark_answer, .mark_key, .mark_score, .answerBg, ul.mark_letter, ul.Zy_ulTop, ' +
    '.xxt-debug-tag, .xxt-ocr-tag, .xxt-answer-tag';
  function stemBody(heading) {
    if (!heading) return null;
    if (heading.matches('.qtContent, div.stem_answer div.clearfix')) return heading;
    const body = stemElements(heading,':scope > .qnoRow + div')[0] || stemElements(heading,'.qtContent')[0];
    if (body || !heading.matches('.Zy_TItle')) return body;
    return stemElements(heading,'div[class*="fontLabel"]')[0] || stemElements(heading,'div.clearfix')[0];
  }
  function isStemControl(element) {
    return element.matches(stemControls) || (element.matches('.colorShallow, .newZy_TItle') &&
      /^\s*[\[【(（]?\s*(?:单选题|多选题|判断题|填空题|简答题|论述题|问答题)(?:\s*[,，]\s*\d+(?:\.\d+)?\s*(?:分|points?))?\s*[\]】)）]?\s*$/i.test(element.textContent));
  }
  function stemText(heading) {
    return text(heading,element=>!isStemControl(element));
  }
  function stemElements(heading, selector) {
    return [...(heading?.querySelectorAll(selector) || [])].filter(element=>{
      for (let parent=element; parent && parent!==heading; parent=parent.parentElement) {
        if (isStemControl(parent)) return false;
      }
      return true;
    });
  }
  function questionHeading(element) {
    return stemElements(element,'h3.mark_name, .mark_name, h3[class*="mark"], div.Zy_TItle, div.stem_answer div.clearfix, .qtContent')[0];
  }
  function describe(element){
    const heading=questionHeading(element);
    const body=stemBody(heading);
    const title=body || heading;
    const rows=[...element.querySelectorAll('ul.Zy_ulTop > li, div.answerBg')];const images=[];
    const collect=(nodes,label)=>{const refs=[];for(const image of nodes){const url=image.currentSrc||image.getAttribute('data-original')||image.src;if(!url)throw Error('题目原图地址缺失。');refs.push(images.length);images.push({label:label+' 图'+(refs.length),url});}return refs;};
    const titleText=stemText(title);
    const stem={text:body ? titleText : titleText.replace(/^\d+\s*[.．、]\s*/,'').replace(/^[（(【\[]?\s*(单选题|多选题|判断题|填空题|简答题|论述题|问答题)\s*[）)】\]]?\s*/,''),images:collect(stemElements(title,'img'),'题干')};
    const options=rows.map((row,index)=>{const mark=row.querySelector('span[class*="num_option"],span[data]');const visible=clean(mark?.textContent).replace(/[.．、]$/,'');const stored=clean(mark?.getAttribute('data')).replace(/[.．、]$/,'');const letter=/^[A-H]$/.test(visible)?visible:stored;if(letter!==String.fromCharCode(65+index))throw Error('图片题选项字母不连续，请核对完整题目。');const body=row.querySelector('a.after, div.after, span.after, .answer_p')||row;return {letter,text:text(body),images:collect(body.querySelectorAll('img'),'选项 '+letter)};});
    const signature=JSON.stringify({stem,options,images});return {stem,options,images,signature};
  }
  async function compose(description,images,type,blankCount=0){
    validate(images);if(images.length!==description.images.length||images.some((f,i)=>f.label!==description.images[i].label||!/^[a-f0-9]{64}$/.test(f.digest)))throw Error('题目原图没有完整加载。');
    const identity={type,stem:{text:description.stem.text,images:description.stem.images.map(i=>images[i].digest)},options:description.options.map(o=>({text:o.text,images:o.images.map(i=>images[i].digest)})),blankCount};
    const imageKey=await hash(new TextEncoder().encode(JSON.stringify(identity)));
    return {title:description.stem.text||'请根据题干原图作答',options:description.options.map(o=>o.letter+'. '+(o.text||'请看选项 '+o.letter+' 原图')),type,blankCount,imageKey,vision:images};
  }
  function parts(protocol,text,images=[]){
    validate(images);if(!images.length)return text;const result=[protocol==='responses'?{type:'input_text',text}:{type:'text',text}];
    for(const image of images){const data=validData(image.dataUrl);result.push(protocol==='responses'?{type:'input_text',text:image.label}:{type:'text',text:image.label});
      if(protocol==='responses')result.push({type:'input_image',image_url:image.dataUrl,detail:'high'});
      else if(protocol==='anthropic')result.push({type:'image',source:{type:'base64',media_type:data.mime,data:data.base64}});
      else if(protocol==='gemini')result.push({inline_data:{mime_type:data.mime,data:data.base64}});
      else result.push({type:'image_url',image_url:{url:image.dataUrl,detail:'high'}});
    }
    if(protocol==='gemini')return result.map(part=>part.type==='text'?{text:part.text}:part);return result;
  }
  function batchImages(questions){return questions.flatMap(q=>(q.vision||[]).map(image=>({...image,label:'题号 '+q.id+' · '+image.label})));}
  function textQuestions(questions){return questions.map(({vision,...q})=>q);}
  const api=Object.freeze({MAX_BYTES,MAX_IMAGES,imageUrl,localImageUrl,validData,validate,load,text,questionHeading,stemBody,stemText,stemElements,isStemControl,describe,compose,parts,batchImages,textQuestions});globalThis.XxtVision=api;if(typeof module==='object')module.exports=api;
})();

  // API presets and four wire formats. No credentials are included in this file.
(() => {
  'use strict';
  const presets = [
    ['deepseek','DeepSeek（官方）','https://api.deepseek.com/v1','chat',['deepseek-flash','deepseek-v4-pro']],
    ['hunyuan','腾讯混元','https://api.hunyuan.cloud.tencent.com/v1','chat',['hunyuan-turbos-latest']],
    ['tokenhub','腾讯云 TokenHub（DeepSeek 等）','https://tokenhub.tencentcloudmaas.com/v1','chat',[]],
    ['qwen','阿里百炼 / 通义千问','https://dashscope.aliyuncs.com/compatible-mode/v1','chat',['qwen-plus','qwen-turbo','qwen-max']],
    ['zhipu','智谱 GLM','https://open.bigmodel.cn/api/paas/v4','chat',['glm-4.7-flash']],
    ['doubao','火山方舟 / 豆包','https://ark.cn-beijing.volces.com/api/v3','chat',[]],
    ['kimi','Kimi / 月之暗面','https://api.moonshot.cn/v1','chat',['kimi-k3']],
    ['minimax','MiniMax','https://api.minimax.cn/v1','chat',['MiniMax-M3.1-Flash']],
    ['baidu','百度千帆 / 文心','https://qianfan.baidubce.com/v2','chat',[]],
    ['siliconflow','硅基流动','https://api.siliconflow.cn/v1','chat',[]],
    ['openai','OpenAI API','https://api.openai.com/v1','responses',[]],
    ['anthropic','Anthropic / Claude API','https://api.anthropic.com/v1','anthropic',[]],
    ['gemini','Google Gemini API','https://generativelanguage.googleapis.com/v1beta','gemini',[]],
    ['openrouter','OpenRouter','https://openrouter.ai/api/v1','chat',[]],
    ['groq','Groq','https://api.groq.com/openai/v1','chat',[]],
    ['mistral','Mistral','https://api.mistral.ai/v1','chat',['mistral-large-latest']],
    ['xai','xAI / Grok','https://api.x.ai/v1','responses',['grok-4.7']],
    ['custom','自定义 / 其他兼容平台','','chat',[]]
  ].map(([id,label,baseUrl,protocol,models])=>Object.freeze({id,label,baseUrl,protocol,models:Object.freeze(models)}));
  const protocols=['chat','responses','anthropic','gemini'];
  const aliases={qwen:['dashscope-intl.aliyuncs.com','dashscope-us.aliyuncs.com'],tokenhub:['tokenhub-intl.tencentcloudmaas.com','tokenhub-us.tencentcloudmaas.tech'],kimi:['api.moonshot.ai'],minimax:['api.minimaxi.com','api.minimax.io'],mistral:['api.eu.mistral.ai','api.us.mistral.ai']};
  function get(id){return presets.find(p=>p.id===id);}
  function allows(p,host){return host===new URL(p.baseUrl).hostname || (aliases[p.id]||[]).includes(host) || (p.id==='qwen' && /^[a-z0-9-]+\.(?:cn-beijing|us-east-1|ap-southeast-1|ap-northeast-1)\.maas\.aliyuncs\.com$/i.test(host));}
  function infer(baseUrl){try{const host=new URL(baseUrl).hostname;return presets.find(p=>p.baseUrl && allows(p,host))?.id || 'custom';}catch{return 'custom';}}
  function validate(settings,{modelRequired=true,keyRequired=true}={}){
    const id=settings.apiPlatform || infer(settings.baseUrl), preset=get(id);
    if(!preset) throw Error('未知 API 平台，请重新选择。');
    let url;try{url=new URL(String(settings.baseUrl || preset.baseUrl).trim());}catch{throw Error('请输入完整接口地址。');}
    if(url.protocol!=='https:' && !(url.protocol==='http:' && ['127.0.0.1','localhost'].includes(url.hostname))) throw Error('接口地址需使用 HTTPS；本机服务可使用 HTTP。');
    if(url.username || url.password || url.search || url.hash) throw Error('接口地址不能包含账号、密码、查询参数或片段；Key 请填入专用输入框。');
    if(id!=='custom' && (!allows(preset,url.hostname) || url.port)) throw Error('接口地址与所选平台不符；其他服务请选“自定义”。');
    const protocol=settings.apiProtocol || preset.protocol;
    if(!protocols.includes(protocol)) throw Error('不支持的接口格式。');
    if(id!=='custom' && protocol!==preset.protocol) throw Error('所选平台的接口格式不匹配；其他格式请选“自定义”。');
    const model=String(settings.model || '').trim();
    if(modelRequired && (!model || model.length>200 || !/^[a-zA-Z0-9_./:@+-]+$/.test(model) || model.includes('..'))) throw Error('请选择或填写控制台提供的模型 ID。');
    const key=String(settings.apiKey || '').trim();
    if(keyRequired && (!key || /[\r\n]/.test(key))) throw Error('请填写有效 API Key。');
    const maxTokens=Number(settings.apiMaxTokens ?? 1000);
    if(!Number.isInteger(maxTokens) || maxTokens<128 || maxTokens>32768) throw Error('输出上限请填 128 至 32768 的整数。');
    return {id,preset,url,baseUrl:url.toString().replace(/\/+$/,''),protocol,model,key,maxTokens};
  }
  function rootPath(config){
    const url=new URL(config.baseUrl);
    let path=url.pathname.replace(/\/+$/,'').replace(/\/(?:chat\/completions|responses|messages)$/,'').replace(/\/models\/[^/]+:generateContent$/,'');
    if(!path) path='/'+(config.protocol==='gemini'?'v1beta':'v1');
    return url.origin+path;
  }
  function headers(config){
    if(config.protocol==='anthropic') return {'Content-Type':'application/json','x-api-key':config.key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'};
    if(config.protocol==='gemini') return {'Content-Type':'application/json','x-goog-api-key':config.key};
    return {'Content-Type':'application/json','Authorization':'Bearer '+config.key};
  }
  function build(settings,instructions,input,images=[],responseSchema){
    const c=validate(settings),base=rootPath(c);let url,body;
    if(images.length){if(!globalThis.XxtVision)throw Error('图像模块未加载，请重新加载扩展。');input=globalThis.XxtVision.parts(c.protocol,input,images);}
    if(c.protocol==='responses'){
      url=base+'/responses';body={model:c.model,instructions,input:Array.isArray(input)?[{role:'user',content:input}]:input,max_output_tokens:c.maxTokens,store:false,stream:false};
    }else if(c.protocol==='anthropic'){
      url=base+'/messages';body={model:c.model,system:instructions,messages:[{role:'user',content:input}],max_tokens:c.maxTokens,stream:false};
    }else if(c.protocol==='gemini'){
      const model=c.model.replace(/^models\//,'');
      if(model.includes('/')) throw Error('Gemini 请填写模型 ID，例如 gemini-…，不要填写完整接口地址。');
      url=base+'/models/'+encodeURIComponent(model)+':generateContent';body={systemInstruction:{parts:[{text:instructions}]},contents:[{role:'user',parts:Array.isArray(input)?input:[{text:input}]}],generationConfig:{maxOutputTokens:c.maxTokens}};
      if (responseSchema && c.url.hostname === 'generativelanguage.googleapis.com') {
        body.generationConfig.responseFormat = {text:{mimeType:'APPLICATION_JSON', schema:responseSchema}};
      }
    }else{
      url=base+'/chat/completions';body={model:c.model,messages:[{role:'system',content:instructions},{role:'user',content:input}],stream:false,max_tokens:c.maxTokens};
      if(c.url.hostname==='api.openai.com' && /^(?:gpt-[5-9]|o[134])/.test(c.model)){body.max_completion_tokens=c.maxTokens;delete body.max_tokens;}
      if(c.id==='zhipu' && c.model==='glm-4.7-flash') body.thinking={type:'disabled'};
    }
    return {url,headers:headers(c),body,protocol:c.protocol};
  }
  function read(data,protocol){
    let text='';
    if(protocol==='responses'){
      if(data.status==='incomplete' || data.incomplete_details) throw Error('答案被截断，请增大输出上限后重试。');
      if(data.error || (data.status && data.status!=='completed')) throw Error(data.error?.message || '模型未完成回答。');
      text=(data.output||[]).filter(o=>o.type==='message' && (!o.role || o.role==='assistant')).flatMap(o=>o.content||[]).filter(p=>p.type==='output_text').map(p=>p.text||'').join('\n');
    }else if(protocol==='anthropic'){
      if(data.stop_reason==='max_tokens') throw Error('答案被截断，请增大输出上限后重试。');
      text=(data.content||[]).filter(p=>p.type==='text').map(p=>p.text||'').join('\n');
    }else if(protocol==='gemini'){
      const candidate=data.candidates?.[0];
      if(candidate?.finishReason==='MAX_TOKENS') throw Error('答案被截断，请增大输出上限后重试。');
      if(data.promptFeedback?.blockReason || (candidate?.finishReason && candidate.finishReason!=='STOP')) throw Error('模型未返回可用答案，请核对题目或模型设置。');
      text=(candidate?.content?.parts||[]).filter(p=>!p.thought).map(p=>p.text||'').join('');
    }else{
      const choice=data.choices?.[0];
      if(choice?.finish_reason==='length') throw Error('答案被截断，请增大输出上限后重试。');
      if(choice?.finish_reason && !['stop','end_turn'].includes(choice.finish_reason)) throw Error('模型未返回完整文字答案。');
      const value=choice?.message?.content;
      text=typeof value==='string'?value:(Array.isArray(value)?value.filter(p=>p.type==='text').map(p=>p.text||'').join('\n'):'');
    }
    text=text.replace(/<think>[\s\S]*?<\/think>/gi,'').trim();
    if(!text || /<think>/i.test(text)) throw Error('模型没有返回答案正文；请检查模型和输出上限。');
    return text;
  }
  function modelsRequest(settings){const c=validate(settings,{modelRequired:false});return {url:rootPath(c)+'/models'+(c.protocol==='gemini'?'?pageSize=100':''),headers:headers(c),protocol:c.protocol};}
  function modelsResponse(data,protocol){
    const rows=protocol==='gemini'?(data.models||[]).filter(m=>!m.supportedGenerationMethods || m.supportedGenerationMethods.includes('generateContent')):data.data||[];
    if(!Array.isArray(rows)) throw Error('平台返回的模型列表格式不兼容，可手动填写模型 ID。');
    return [...new Set(rows.map(m=>String(m.id||m.name||'').replace(/^models\//,'')).filter(id=>/^[a-zA-Z0-9_./:@+-]{1,200}$/.test(id)))].sort().slice(0,500);
  }
  function redact(value,key){let text=String(value || '请求失败');if(key) text=text.split(key).join('[Key已隐藏]');return text.replace(/Bearer\s+[^\s"<>]+/gi,'Bearer [已隐藏]').slice(0,600);}
  function cacheNamespace(settings){
    if(settings.provider==='chatgpt') return `chatgpt:${settings.chatgptAccountId||''}:${settings.chatgptModel||''}`;
    if(!settings.apiPlatform && !settings.apiProtocol) return '';
    const protocol=settings.apiProtocol || get(settings.apiPlatform)?.protocol || 'chat';
    return `api:${String(settings.baseUrl||'').replace(/\/+$/,'')}:${settings.model||''}${protocol==='chat'?'':':'+protocol}:cache-v1`;
  }
  function batchFits(settings,questions){
    if(!Array.isArray(questions) || !questions.length || questions.length>100 || JSON.stringify(questions.map(({vision,...q})=>q)).length>28000) return false;
    try{const images=questions.flatMap(q=>q.vision||[]);if(images.length){if(!globalThis.XxtVision)return false;globalThis.XxtVision.validate(images);if(questions.length>4)return false;}}catch{return false;}
    const essays=questions.filter(q=>/简答|论述|问答/.test(q.type||'')).length;
    if(settings.provider==='chatgpt') return essays<=3;
    // Keep the user's output cap unchanged. Long answers keep their full
    // per-question allowance; objective answers can share a request.
    if(questions.length===1) return true;
    if(essays) return false;
    const budget=Number(settings.apiMaxTokens ?? 1000);
    const estimate=64+questions.reduce((sum,q)=>sum+(/填空/.test(q.type||'')?Math.max(80,(q.blankCount||1)*64):40),0);
    return Number.isInteger(budget) && budget>=128 && budget<=32768 && estimate<=budget;
  }
  globalThis.XxtApiProviders=Object.freeze({presets:Object.freeze(presets),get,infer,validate,build,read,modelsRequest,modelsResponse,redact,cacheNamespace,batchFits});
})();

  // Pure matching rules shared by the content script and extension service worker.
(() => {
  'use strict';
  const STORAGE_KEY = 'xxt_answer_corrections_v1';
  const normalize = value => String(value ?? '').replace(/\s+/g, ' ').trim();
  const typeOf = value => normalize(value).match(/单选题|多选题|判断题|填空题|简答题|论述题|问答题/)?.[0] || '';
  function scope(settings) {
    if (settings.provider === 'chatgpt') return `chatgpt:${settings.chatgptAccountId || ''}`;
    const protocol = settings.apiProtocol || globalThis.XxtApiProviders?.get(settings.apiPlatform)?.protocol || 'chat';
    const endpoint = String(settings.baseUrl || '').replace(/\/+$/, '');
    return 'api-service:' + (protocol === 'chat' ? '' : protocol + ':') + endpoint;
  }
  // Old API corrections named the model as part of their scope. Resolve only
  // records from this exact endpoint; delimiters inside URLs must not match.
  function legacyApiScope(value, context) {
    if (!context.startsWith('api-service:')) return false;
    const [, protocol, endpoint] = context.match(/^api-service:(?:(responses|anthropic|gemini):)?(.*)$/);
    const prefix = 'api:' + endpoint + ':';
    if (!value.startsWith(prefix)) return false;
    let model = value.slice(prefix.length);
    if (protocol) {
      if (!model.endsWith(':' + protocol)) return false;
      model = model.slice(0, -(protocol.length + 1));
    }
    // A port followed by a path belongs to a different endpoint. Older
    // records used unescaped colons; accept only a known protocol suffix.
    if (/^\d+\//.test(model)) return false;
    return !model || /^[\w.@-]+(?:\/[\w.@-]+)*$/.test(model);
  }
  function withApiScope(records, context) {
    if (!context?.startsWith('api-service:')) return records;
    return records.map(record => {
      if (!record || !legacyApiScope(record.scope || '',context)) return record;
      try {
        const parts = JSON.parse(record.key);
        if (!Array.isArray(parts) || parts[0] !== record.scope) return record;
        parts[0] = context;
        return {...record, legacyScope:record.scope, scope:context, key:JSON.stringify(parts)};
      } catch { return record; }
    });
  }
  function optionsOf(question) {
    return (question.options || []).map((value, index) => {
      const text = normalize(value);
      const match = text.match(/^([A-Za-zＡ-Ｚａ-ｚ])(?:[.．、:：]\s*|\s+)([\s\S]+)$/);
      return {letter: match ? match[1].normalize('NFKC').toUpperCase() : String.fromCharCode(65 + index), text: normalize(match ? match[2] : text)};
    });
  }
  function judgementMeaning(text) {
    const label = normalize(text).toLowerCase();
    if (/^(对|正确|是|true|t|yes|right|correct|√|✓|✔)$/.test(label)) return '对';
    if (/^(错|错误|不正确|不对|否|false|f|no|wrong|incorrect|not true|×|✗|✘)$/.test(label)) return '错';
    return '';
  }
  function titleKey(value) {
    const title = normalize(value).replace(/^[,，]\s*\d+(?:\.\d+)?\s*(?:分|points?)\s*[\]】)）]\s*/i,'');
    return /\p{Script=Han}/u.test(title) ? title.replace(/（\s*）|\(\s*\)/g,'()')
      .replace(/(\p{Script=Han})\u200B+(?=\p{Script=Han})/gu,'$1') : title;
  }
  function key(question, context, canonical = true) {
    // Older versions left this score suffix after removing the question type.
    const title=titleKey(question.title);
    const type = typeOf(question.type);
    const options = optionsOf(question);
    let labels = options.map(option => option.text);
    if (canonical && type === '判断题' && labels.length === 2 && options[0].letter !== options[1].letter) {
      const meanings = labels.map(judgementMeaning);
      if (meanings.includes('对') && meanings.includes('错')) labels = meanings;
    }
    const parts = [context, type, title, labels.sort(), Number(question.blankCount) || 0];
    if (question.imageKey) parts.push(question.imageKey);
    return JSON.stringify(parts);
  }
  // Old records retain the literal option labels in storage. Compare them without rewriting the user's data.
  const legacyKeys = new WeakMap();
  function recordKey(record) {
    if (!legacyKeys.has(record)) {
      let stored = record.key;
      try {
        const parts = JSON.parse(stored);
        if (Array.isArray(parts) && parts[0] === record.scope && typeof parts[2] === 'string') {
          parts[2] = titleKey(parts[2]);
          stored = JSON.stringify(parts);
          if (record.type === '判断题' && record.options?.length === 2) {
            const question = questionOf(record);
            if (key(question,record.scope,false) === stored) stored = key(question,record.scope);
          }
        }
      } catch { /* Opaque legacy keys cannot be remapped. */ }
      legacyKeys.set(record, stored);
    }
    return legacyKeys.get(record);
  }
  function preferredRecord(records) {
    return records.find(r => r.source === 'platform') || records.find(r => r.source === 'graded') || records[0];
  }
  function create(question, answer, context, source = 'manual') {
    const type = typeOf(question?.type), title = normalize(question?.title);
    if (!type || !title || title.length > 50000 || !Array.isArray(question.options || []) || typeof answer !== 'string' || !answer.trim()) throw new Error('题目或纠正答案不完整。');
    const options = optionsOf(question);
    let value;
    if (/单选|多选/.test(type)) {
      const letters = answer.toUpperCase().replace(/[,，、;；\s]/g, '');
      if (!/^[A-Z]+$/.test(letters) || new Set(letters).size !== letters.length || (type === '单选题' && letters.length !== 1)) throw new Error('单选请填一个字母，多选请填不重复的选项字母。');
      if (options.length < 2 || new Set(options.map(o => o.text)).size !== options.length || new Set(options.map(o => o.letter)).size !== options.length || options.some(o => !o.text)) throw new Error('选项缺失或内容重复，无法可靠匹配纠正答案。');
      const selected = [...letters].map(letter => options.find(o => o.letter === letter));
      if (selected.some(o => !o)) throw new Error('纠正答案包含这道题没有的选项。');
      value = {kind: 'choice', texts: selected.map(o => o.text).sort()};
    } else if (type === '判断题') {
      const text = answer.trim();
      let result = judgementMeaning(text);
      if (new Set(options.map(o => o.letter)).size !== options.length) throw new Error('判断题选项字母重复。');
      if (!result && /^[A-Z]$/i.test(text)) {
        const option = options.find(o => o.letter === text.toUpperCase());
        result = judgementMeaning(option?.text);
      }
      if (!result) throw new Error('判断题请填写“对”或“错”。');
      value = {kind: 'text', answer: result};
    } else {
      const text = answer.trim();
      if (!/[\p{L}\p{N}]/u.test(text)) throw new Error('纠正答案不能只有分隔符。');
      if (type === '填空题' && question.blankCount > 0 && (text.split('|').length !== question.blankCount || text.split('|').some(x => !x.trim()))) throw new Error('填空答案请按空数用 | 分隔。');
      value = {kind: 'text', answer: text};
    }
    return {key: key({...question, type, title}, context), scope: context, type, title,
      options: options.map(o => o.text), blankCount: Number(question.blankCount) || 0,
      ...(question.imageKey?{imageKey:question.imageKey}:{}),value, source: ['platform','graded'].includes(source) ? source : 'manual', updatedAt: new Date().toISOString()};
  }
  // Index only explicit snapshots. The writer mutates ordinary arrays in place.
  const recordIndexes = new WeakMap();
  function indexed(records) {
    if (recordIndexes.has(records)) return records;
    const snapshot = Object.freeze(Array.isArray(records) ? records.slice() : []);
    const index = new Map();
    for (const record of snapshot) {
      if (!record || typeof record.key !== 'string') continue;
      const id = recordKey(record);
      if (!index.has(id)) index.set(id, []);
      index.get(id).push(record);
    }
    recordIndexes.set(snapshot, index);
    return snapshot;
  }
  function lookup(records, question, context) {
    if (!Array.isArray(records) || !records.length) return null;
    const expected = key(question, context);
    const index = recordIndexes.get(records);
    const entries = index ? (index.get(expected) || []).filter(r=>r.scope===context)
      : records.filter(r => r && r.scope === context && recordKey(r) === expected);
    if (!entries.length) return null;
    const rejectedChoices = entries.flatMap(r => r.rejected || []);
    const excluded = new Set(rejectedChoices.map(texts => JSON.stringify(texts)));
    const matches = entries.filter(r => r.value?.kind !== 'pending' &&
      !(r.value?.kind === 'choice' && Array.isArray(r.value.texts) && excluded.has(JSON.stringify([...r.value.texts].sort()))));
    if (!matches.length && excluded.size) {
      if (question.type === '单选题') {
        const options = optionsOf(question);
        const remaining = options.filter(o => !excluded.has(JSON.stringify([o.text])));
        if (remaining.length === 1 && options.length > 1 && new Set(options.map(o => o.letter)).size === options.length &&
            new Set(options.map(o => o.text)).size === options.length) {
          const answer = remaining[0].letter;
          const record = {...create(question, answer, context, 'graded'), source:'eliminated'};
          return {answer, corrected:true, correctionSource:record.source, record};
        }
      }
      const verifiedShape = rejectedChoices.every(texts=>Array.isArray(texts) && texts.length && texts.every(text=>typeof text==='string' && text));
      return {error:'已有答卷证明某个答案未得满分，尚无唯一正确答案，请在试卷详情核对。',
        ...(verifiedShape ? {rejectedChoices} : {})};
    }
    if (!matches.length) return null;
    if (matches.length > 1 && (new Set(matches.map(r => JSON.stringify([r.key,r.legacyScope || r.scope]))).size !== matches.length ||
        !matches.every(r => sameValue(r, matches[0])))) {
      return {error: '这道题有重复或冲突的纠正记录，请在“纠正答案”中核对后保存。'};
    }
    const record = preferredRecord(matches);
    if (/判断|单选|多选/.test(record.type)) {
      const letters = optionsOf(question).map(o => o.letter);
      if (new Set(letters).size !== letters.length) return null;
    }
    let answer;
    if (record.value?.kind === 'choice') {
      const options = optionsOf(question);
      if(!Array.isArray(record.value.texts)) return null;
      const selected = record.value.texts.map(text => options.filter(o => o.text === text));
      if (!selected.length || selected.some(items => items.length !== 1)) return null;
      answer = selected.map(items => items[0].letter).sort().join('');
    } else answer = record.value?.answer;
    if (typeof answer !== 'string' || !answer.trim()) return null;
    return {answer, corrected: true, correctionSource: record.source, record};
  }
  function resolve(records, question, context) {
    const hit = lookup(records, question, context);
    return hit?.corrected ? hit : null;
  }
  function allowsAlternative(question, answer, rejectedChoices) {
    if (!rejectedChoices?.length || !['单选题','多选题'].includes(question.type)) return false;
    try {
      const proposed = create(question,answer,'model-alternative');
      const selected = JSON.stringify(proposed.value.texts);
      return !rejectedChoices.some(texts=>JSON.stringify(texts)===selected);
    } catch { return false; }
  }
  function sameValue(left, right) {
    const a=left.value, b=right.value;
    if(!a || !b || a.kind!==b.kind) return false;
    if(a.kind==='text') return a.answer===b.answer;
    if(a.kind!=='choice' || !Array.isArray(a.texts) || !Array.isArray(b.texts) || a.texts.length!==b.texts.length) return false;
    const texts=[...b.texts].sort();
    return [...a.texts].sort().every((text,i)=>text===texts[i]);
  }
  function questionOf(record) {
    return {type:record.type,title:record.title,options:(Array.isArray(record.options)?record.options:[]).map((text,index)=>String.fromCharCode(65+index)+'. '+text),blankCount:record.blankCount || 0,...(record.imageKey?{imageKey:record.imageKey}:{})};
  }
  function matchesCacheScope(namespace, context) {
    if (context.startsWith('api-service:')) return !namespace ||
      (String(namespace).endsWith(':cache-v1') && legacyApiScope(namespace.slice(0,-':cache-v1'.length),context));
    return context.startsWith('chatgpt:') ? String(namespace || '').startsWith(context+':') : (!namespace || namespace===context+':cache-v1');
  }
  function reconcileCache(cache, records, context, seedNamespace) {
    const updated={...cache};let changed=0;
    records=indexed(records);
    if (!records.length) return {cache:updated,changed};
    for(const cacheKey of Object.keys(updated)) {
      try {
        const [type,title,options,blankCount,namespace,imageKey]=JSON.parse(cacheKey);
        if(!matchesCacheScope(namespace,context)) continue;
        const fixed=lookup(records,{type,title,options,blankCount,imageKey},context);
        if(fixed?.error) {delete updated[cacheKey];changed++;}
        else if(fixed && updated[cacheKey]!==fixed.answer) {updated[cacheKey]=fixed.answer;changed++;}
      } catch { /* old/unrelated cache keys */ }
    }
    if(typeof seedNamespace==='string') for(const record of records) {
      if(record.scope!==context) continue;
      const q=questionOf(record),fixed=resolve(records,q,context);
      if(!fixed) continue;
      const parts=[q.type,normalize(q.title),q.options.map(normalize),q.blankCount];
      if(seedNamespace || q.imageKey)parts.push(seedNamespace);if(q.imageKey)parts.push(q.imageKey);
      const cacheKey=JSON.stringify(parts);
      if(updated[cacheKey]!==fixed.answer) {updated[cacheKey]=fixed.answer;changed++;}
    }
    return {cache:updated,changed};
  }
  const receiptStore = 'xxt_exam_preview_receipts_v1';
  const sharedReceiptStore = 'xxt_exam_receipts_v2';
  function readReceipts() {
    try {
      const rows = JSON.parse(localStorage.getItem(receiptStore) || '[]');
      return Array.isArray(rows) ? rows : [];
    } catch { return []; }
  }
  async function rememberReceipt(question, answer, context, source, confirmation = 'saved') {
    const record = create(question, answer, context);
    const receipt = {key:record.key, value:record.value, at:record.updatedAt, source, confirmation};
    const store = () => {
      const previous = readReceipts().filter(row => row?.key !== receipt.key);
      localStorage.setItem(receiptStore, JSON.stringify([...previous.slice(-299), receipt]));
    };
    if (globalThis.navigator?.locks) await navigator.locks.request(receiptStore, store);
    else store();
    return receipt;
  }
  globalThis.XxtAnswerCorrections = Object.freeze({STORAGE_KEY, normalize, typeOf, scope, key, recordKey, preferredRecord,
    judgementMeaning, optionsOf, create, indexed, lookup, resolve, allowsAlternative, sameValue, questionOf, matchesCacheScope, reconcileCache,
    readReceipts, rememberReceipt, sharedReceiptStore, withApiScope});
})();

  ((fetch) => {
    if(typeof importScripts==='function')importScripts('vision.js');
if (typeof importScripts === 'function') importScripts('api-providers.js');
const apiProviders=globalThis.XxtApiProviders;
if (typeof importScripts === 'function') importScripts('answer-corrections.js');
// background.js - Service Worker，处理阿里百炼 API 调用

const DEFAULT_SETTINGS = {
  provider: 'api',
  chatgptAccountId: '',
  chatgptModel: '',
  fastMode: true,
  apiKey: '',
  model: 'glm-4.7-flash',
  baseUrl: 'https://open.bigmodel.cn/api/paas/v4',
  delay: 3000
};

async function getSettings() {
  const result = await chrome.storage.local.get('settings');
  const settings = { ...DEFAULT_SETTINGS, ...(result.settings || {}), provider: 'api' };
  if (corrections) {
    settings.correctionSupport = true;
    const context = corrections.scope(settings);
    settings.correctionRecords = (await readCorrections(context)).filter(r => r.scope === context);
  }
  return settings;
}

async function saveSettings(settings) {
  if(apiProviders && settings.provider==='api' && (settings.apiPlatform || settings.apiProtocol)) apiProviders.validate(settings);
  const {correctionSupport, correctionRecords, ...saved} = settings;
  await chrome.storage.local.set({settings:saved});
}

// 答案缓存（内存中，同一次插件生命周期内有效）
const answerCache = new Map();
const corrections = globalThis.XxtAnswerCorrections;
let correctionWriteQueue = Promise.resolve();
async function readCorrections(context) {
  if (!corrections) return [];
  const data = await chrome.storage.local.get(corrections.STORAGE_KEY);
  const records = data[corrections.STORAGE_KEY];
  const valid = Array.isArray(records) ? records.filter(r=>r && typeof r.key==='string' && typeof r.scope==='string' && r.value) : [];
  return corrections.withApiScope(valid, context);
}
async function correctedAnswer(question, settings) {
  if (!corrections) return null;
  const context = corrections.scope(settings);
  return corrections.lookup(await readCorrections(context), question, context);
}
function synchronizeWorkerCache(records, settings) {
  const context=corrections.scope(settings);
  records=corrections.indexed(records);
  for(const [cacheKey,result] of answerCache) {
    try {
      const [type,title,options,blankCount,namespace,imageKey]=JSON.parse(cacheKey);
      if(!corrections.matchesCacheScope(namespace,context)) continue;
      const fixed=corrections.lookup(records,{type,title,options,blankCount,imageKey},context);
      if(fixed?.error) answerCache.delete(cacheKey);
      else if(fixed) answerCache.set(cacheKey,{...result,...fixed});
    } catch { /* unrelated cache entry */ }
  }
}
function writeCorrections(context, update) {
  const job = correctionWriteQueue.then(async () => {
    const records = await readCorrections(context);
    const result = update(records);
    if (result.imported !== 0 || result.newlyRejected) {
      await chrome.storage.local.set({[corrections.STORAGE_KEY]: result.records});
    }
    return {...result, records:await readCorrections(context)};
  });
  correctionWriteQueue = job.catch(() => {});
  return job;
}
async function handleCorrectionMessage(message) {
  if (!corrections) throw new Error('纠正模块未加载，请重新加载扩展。');
  const settings = await getSettings();
  const context = corrections.scope(settings);
  if(message.expectedScope && message.expectedScope!==context) throw new Error('账号或服务已切换，请重新打开纠正面板。');
  if (message.action === 'saveCorrection' || message.action === 'importPublishedCorrections') {
    const incoming = message.action === 'saveCorrection'
      ? [corrections.create(message.question, message.answer, context, 'manual')]
      : (Array.isArray(message.items) ? message.items : []).map(item => corrections.create(item.question, item.answer, context, 'platform'));
    const graded = message.action==='importPublishedCorrections' && Array.isArray(message.gradedItems)
      ? message.gradedItems : [];
    const rejected = message.action === 'importPublishedCorrections' && Array.isArray(message.rejectedItems)
      ? message.rejectedItems.map(({question, answer, earned, maximum}) => {
        if (!['单选题','多选题'].includes(question?.type) || !Number.isFinite(earned) ||
            !Number.isFinite(maximum) || earned < 0 || earned >= maximum) throw Error('扣分证据不完整。');
        return corrections.create(question, answer, context, 'graded');
      }) : [];
    const total = incoming.length + graded.length + rejected.length;
    if (total < 1 || total > 1000) throw new Error('一次可纠正 1 至 1000 条答案。');
    // Validate all entries and conflicts before writing anything.
    const unique = new Map();
    for (const record of incoming) {
      if (unique.has(record.key) && !corrections.sameValue(unique.get(record.key), record)) throw new Error('本次公布答案存在冲突，请核对后再导入。');
      unique.set(record.key, record);
    }
    const gradedRecords = new Map(), disputed = new Set();
    for (const item of graded) {
      const record=corrections.create(item.question,item.answer,context,'graded');
      if(unique.has(record.key)) continue;
      if(gradedRecords.has(record.key) && !corrections.sameValue(gradedRecords.get(record.key),record)) disputed.add(record.key);
      gradedRecords.set(record.key,record);
    }
    for(const [key,record] of gradedRecords) {
      if(!disputed.has(key)) unique.set(key,record);
    }
    return writeCorrections(context, records => {
      let imported = 0, unchanged = 0, replaced = 0, newlyRejected = 0; const conflicts = [...disputed];
      for (const proof of rejected) {
        if (message.automatic && records.some(r => r.scope === context && r.source === 'platform' &&
            corrections.recordKey(r) === proof.key && corrections.sameValue(r, proof))) {
          if (!conflicts.includes(proof.key)) conflicts.push(proof.key);
          continue;
        }
        const positive = unique.get(proof.key);
        if (positive && corrections.sameValue(positive, proof)) {
          if (positive.source === 'platform') continue;
          disputed.add(proof.key);
          if (!conflicts.includes(proof.key)) conflicts.push(proof.key);
          unique.delete(proof.key);
        }
        let index = records.findIndex(r => r.scope === context && corrections.recordKey(r) === proof.key);
        if (index < 0) {
          index = records.length;
          records.push({...proof, value:{kind:'pending'}, source:'review'});
        }
        const prior = records[index];
        const priorRejected = prior.rejected || [];
        if (!priorRejected.some(texts => corrections.sameValue({value:{kind:'choice',texts}}, proof))) {
          records[index] = {...prior, rejected:[...priorRejected, proof.value.texts]};
          newlyRejected++;
        }
      }
      for (const record of unique.values()) {
        const matches = records.filter(r => r.scope === context && corrections.recordKey(r) === record.key);
        if (matches.length) {
          const existing = corrections.preferredRecord(matches);
          const sameAnswer = corrections.sameValue(existing, record);
          const allRejected = matches.flatMap(r => r.rejected || []);
          const keepRejected = allRejected.filter(texts => !corrections.sameValue({value:{kind:'choice', texts}}, record));
          if (record.source==='manual' && keepRejected.length!==allRejected.length) throw Error('这个答案已有扣分记录，请核对选项后再保存。');
          // Revisiting a graded paper must not silently undo negative evidence.
          // An explicit publication can reconcile it during a user-initiated import.
          const contradicted = keepRejected.length !== allRejected.length;
          const existingWasRejected = allRejected.some(texts => corrections.sameValue({value:{kind:'choice',texts}},existing));
          const strongerEvidence = (record.source === 'platform' && existing.source !== 'platform') ||
            (record.source === 'graded' && existing.source === 'manual');
          if ((contradicted && (record.source !== 'platform' || message.automatic)) ||
              (message.automatic && existing.value?.kind !== 'pending' && !sameAnswer && !existingWasRejected &&
               !strongerEvidence)) {
            if (!conflicts.includes(record.key)) conflicts.push(record.key);
            continue;
          }
          const upgradedSource = strongerEvidence;
          if (matches.length === 1 && sameAnswer && !upgradedSource && keepRejected.length === allRejected.length) { unchanged++; continue; }
          if (record.source==='graded' && matches.some(r => r.source === 'platform' && !corrections.sameValue(r, record) &&
              !allRejected.some(texts => corrections.sameValue({value:{kind:'choice',texts}},r)))) {
            conflicts.push(record.key);
            continue;
          }
          const index = records.indexOf(matches[0]);
          const replacement = sameAnswer && !upgradedSource ? existing : record;
          records[index] = {...replacement};
          if (keepRejected.length) records[index].rejected = keepRejected;
          else delete records[index].rejected;
          if (matches.length > 1) {
            const aliases = new Set(matches.slice(1));
            records = records.filter((r, i) => i === index || !aliases.has(r));
          }
          replaced++;
        } else {
          records.push(record);
        }
        imported++;
      }
      return {records, imported, unchanged, replaced, conflicts, newlyRejected};
    }).then(result => {
      synchronizeWorkerCache(result.records,settings);
      return {...result,scope:context,cacheNamespace:apiProviders ? apiProviders.cacheNamespace(settings) : (settings.provider==='chatgpt'?`chatgpt:${settings.chatgptAccountId}:${settings.chatgptModel}`:''),records:result.records.filter(r=>r.scope===context)};
    });
  }
  if (message.action === 'removeCorrection') {
    const target = corrections.key(message.question, context);
    return writeCorrections(context, records => ({records: records.filter(r => r.scope !== context || corrections.recordKey(r) !== target)}))
      .then(result => {
        for (const [cacheKey] of answerCache) {
          try {
            const [type,title,options,blankCount,namespace,imageKey] = JSON.parse(cacheKey);
            const sameContext = corrections.matchesCacheScope(namespace,context);
            if (sameContext && corrections.key({type,title,options,blankCount,imageKey},context) === target) answerCache.delete(cacheKey);
          } catch { /* unrelated/legacy cache key */ }
        }
        return {records: result.records.filter(r => r.scope === context), removed: true};
      });
  }
  throw new Error('未知纠正操作。');
}



function getCacheKey(title, options, type, blankCount, namespace = '',imageKey='') {
  const parts = [type || '', title, options || [], blankCount || 0];
  if (namespace || imageKey)parts.push(namespace);if(imageKey)parts.push(imageKey);
  return JSON.stringify(parts);
}

// ==================== System Prompt ====================

function buildSystemPrompt(type, blankCount) {
  const visual='如输入附有题目原图，按图中分式、指数、根号、导数和选项判断；图片标签标明题号及 A–H 对应关系，不能把资源标识当题干或依赖失真的 OCR。';
  if (type.includes('单选')) {
    return `${visual}你是考试答题助手。根据题目和选项给出正确答案。
必须且只能以如下 JSON 格式输出，禁止输出任何其他内容：
{"answer":"B"}`;
  }
  if (type.includes('多选')) {
    return `${visual}你是考试答题助手。根据题目和选项给出正确答案。
必须且只能以如下 JSON 格式输出，禁止输出任何其他内容：
{"answer":"ACD"}`;
  }
  if (type.includes('判断')) {
    return `${visual}你是考试答题助手。根据题目判断对错给出结果。
answer 仅使用中文字符串“对”或“错”，依据选项含义作答。
必须且只能以如下 JSON 格式输出，禁止输出任何其他内容：
{"answer":"对"}`;
  }
  if (type.includes('填空')) {
    let extra = '';
    if (blankCount > 0) {
      extra = `本题有${blankCount}个空，必须返回${blankCount}个答案用|分隔。`;
    }
    return `${visual}你是考试答题助手。根据题目填写正确答案。${extra}
必须且只能以如下 JSON 格式输出，禁止输出任何其他内容：
{"answer":"答案1|答案2"}`;
  }
  return `${visual}你是考试答题助手。根据题目给出正确答案。
必须且只能以如下 JSON 格式输出，禁止输出任何其他内容：
{"answer":"..."}`;
}

// ==================== 答案解析（核心：无论 AI 返回什么都尽力提取）====================

function parseAnswer(raw, type, blankCount, options) {
  if (!raw) return null;

  let text = raw.trim();
  if (type.includes('判断')) return parseJudgementAnswer(text, options);

  // 长文本先解析 JSON 结构，禁止把无效 JSON 的字段名当成答案正文。
  if (/简答|论述|问答/.test(type)) {
    const cleaned = text.replace(/^```\w*\s*/, '').replace(/\s*```$/, '').trim();
    let value = cleaned;
    try {
      const obj = JSON.parse(cleaned);
      if (obj && typeof obj === 'object') {
        if (typeof obj.answer !== 'string') return null;
        value = obj.answer;
      }
    } catch (e) {
      if (/"answer"\s*:/.test(cleaned)) {
        const match = cleaned.match(/\{[\s\S]*\}/);
        if (!match) return null;
        try {
          const obj = JSON.parse(match[0]);
          if (typeof obj.answer !== 'string') return null;
          value = obj.answer;
        } catch (e) { return null; }
      }
    }
    const checked = validateAnswer(value, type, blankCount);
    return checked.valid ? checked.answer : null;
  }

  // 第1步：尝试直接 JSON 解析
  try {
    const obj = JSON.parse(text);
    if (obj.answer !== undefined) {
      const v = validateAnswer(String(obj.answer).trim(), type, blankCount);
      if (v.valid) return v.answer;
    }
  } catch (e) { /* 不是纯 JSON，继续 */ }

  // 第2步：清理 markdown 代码块后再解析
  const cleaned = text.replace(/^```\w*\s*/, '').replace(/\s*```$/, '').trim();
  try {
    const obj = JSON.parse(cleaned);
    if (obj.answer !== undefined) {
      const v = validateAnswer(String(obj.answer).trim(), type, blankCount);
      if (v.valid) return v.answer;
    }
  } catch (e) { /* 继续 */ }

  // 第3步：从文本中找 {"answer":"xxx"} 模式
  const jsonMatch = text.match(/\{[\s\S]*?"answer"\s*:\s*"([^"]+)"[\s\S]*?\}/);
  if (jsonMatch) {
    try {
      const obj = JSON.parse(jsonMatch[0]);
      if (obj.answer !== undefined) {
        const v = validateAnswer(String(obj.answer).trim(), type, blankCount);
        if (v.valid) return v.answer;
      }
    } catch (e) { /* 继续 */ }
    // 正则捕获组兜底
    const v = validateAnswer(jsonMatch[1].trim(), type, blankCount);
    if (v.valid) return v.answer;
  }

  // 第4步：如果是 JSON 但用了单引号或没引号
  const looseMatch = text.match(/"answer"\s*:\s*"?([^",}\s]+)"?/);
  if (looseMatch) {
    const v = validateAnswer(looseMatch[1].trim(), type, blankCount);
    if (v.valid) return v.answer;
  }

  // 第5步：按题型从纯文本中提取
  if (type.includes('单选')) {
    // "答案是 B" / "选B" / 单独字母
    const m = text.match(/(?:答案|选|正确答案是)[：:\s]*([A-Z])\b/i);
    if (m) { const v = validateAnswer(m[1], type, blankCount); if (v.valid) return v.answer; }
    // 纯字母
    if (/^[A-Z]$/i.test(text.trim())) { const v = validateAnswer(text.trim().toUpperCase(), type, blankCount); if (v.valid) return v.answer; }
  }

  if (type.includes('多选')) {
    const m = text.match(/(?:答案|选)[：:\s]*([A-Z]{2,6})\b/i);
    if (m) { const v = validateAnswer(m[1], type, blankCount); if (v.valid) return v.answer; }
    if (/^[A-Z]{2,6}$/i.test(text.trim())) { const v = validateAnswer(text.trim().toUpperCase(), type, blankCount); if (v.valid) return v.answer; }
  }

  if (/简答|论述|问答/.test(type)) {
    const v = validateAnswer(cleaned, type, blankCount);
    if (v.valid) return v.answer;
  }

  if (type.includes('填空')) {
    // 直接用原文，不做过多处理
    const v = validateAnswer(text, type, blankCount);
    if (v.valid) return v.answer;
  }

  return null;
}

// ==================== 格式校验 ====================

function parseJudgementAnswer(raw, options) {
  const blocks = [...raw.matchAll(/```(?:json)?\s*([\s\S]*?)```/gi)];
  if (blocks.length > 1) return null;
  const text = blocks[0]?.[1].trim() ?? raw;
  let value = text;
  try {
    value = JSON.parse(text);
  } catch {
    const objects = text.match(/\{[^{}]*"answer"\s*:[^{}]*\}/g);
    if (objects?.length > 1) return null;
    if (objects?.length === 1) {
      try { value = JSON.parse(objects[0]); } catch { return null; }
    }
  }
  return normalizeJudgementAnswer(value && typeof value === 'object' ? value.answer : value, options);
}

function normalizeJudgementAnswer(value, options) {
  if (typeof value === 'boolean') return value ? '对' : '错';
  if (typeof value !== 'string') return null;
  const label = value.normalize('NFKC').trim().replace(/^\*\*(.+)\*\*$/, '$1')
    .replace(/^(?:(?:正确|最终)?答案(?:是)?|结论(?:是)?)\s*:?\s*/, '')
    .replace(/^(?:final\s+)?answer(?:\s+is)?(?:\s*:\s*|\s+)/i, '')
    .replace(/[.。!]+$/, '').trim().replace(/^\*\*(.+)\*\*$/, '$1');
  if (label === '对' || label === '错') return label;
  if (!corrections) return null;
  const meaning = corrections.judgementMeaning(label);
  if (meaning) return meaning;

  const match = label.match(/^(?:选(?:项)?\s*)?([A-Z])(?:\s*[.、:)]\s*(.+))?$/i);
  if (!match || !Array.isArray(options) || options.length !== 2) return null;
  const labels = corrections.optionsOf({options});
  if (labels[0].letter === labels[1].letter) return null;
  const meanings = labels.map(option => corrections.judgementMeaning(option.text));
  if (!meanings.includes('对') || !meanings.includes('错')) return null;
  const selected = meanings[labels.findIndex(option => option.letter === match[1].toUpperCase())];
  if (match[2] && corrections.judgementMeaning(match[2]) !== selected) return null;
  return selected || null;
}

function validateAnswer(answer, type, blankCount, options) {
  if (type.includes('判断')) {
    const value = normalizeJudgementAnswer(answer, options);
    return value ? {valid:true, answer:value} : {valid:false, reason:'无法确认判断题答案是对还是错'};
  }
  if (typeof answer !== 'string') return {valid:false, reason:'答案必须是文本'};
  const trimmed = answer.trim();
  if (/简答|论述|问答/.test(type) && !/[\p{L}\p{N}]/u.test(trimmed)) {
    return { valid: false, reason: '简答题答案为空或只有分隔符' };
  }

  if (type.includes('单选')) {
    if (/^[A-Z]$/i.test(trimmed)) return { valid: true, answer: trimmed.toUpperCase() };
    return { valid: false, reason: '单选题答案必须是单个字母' };
  }
  if (type.includes('多选')) {
    const upper = trimmed.toUpperCase();
    if (/^[A-Z]{2,6}$/.test(upper) && new Set(upper).size === upper.length) return { valid: true, answer: upper };
    return { valid: false, reason: '多选题答案必须是2-6个不重复字母' };
  }
  if (type.includes('填空') && blankCount > 0) {
    const parts = trimmed.split('|').map(s => s.trim()).filter(Boolean);
    if (parts.length === blankCount) return { valid: true, answer: trimmed };
    return { valid: false, reason: `填空题需要${blankCount}个答案，得到${parts.length}个` };
  }
  if (trimmed.length > 0) return { valid: true, answer: trimmed };
  return { valid: false, reason: '答案不能为空' };
}

// ==================== API 调用 ====================

function buildChatUrl(baseUrl) {
  const url = new URL(baseUrl.trim());
  const path = url.pathname.replace(/\/+$/, '');
  if (!path.endsWith('/chat/completions')) {
    url.pathname = path + (/\/v\d+(?:beta)?$/.test(path)
      ? '/chat/completions' : '/v1/chat/completions');
  }
  return url.toString();
}

// Cancellation belongs to the originating document; other tabs cannot stop it.
const pendingSolves = new Map();
function solveOwner(sender) {
  return JSON.stringify([sender.tab?.id ?? 'extension', sender.frameId ?? 0, sender.documentId || sender.url || '']);
}
function checkCancelled(context) {
  if (context?.controller.signal.aborted) throw new Error('已停止');
}
function solveDelay(ms, context) {
  if (!context) return new Promise(resolve => setTimeout(resolve, ms));
  checkCancelled(context);
  return new Promise((resolve, reject) => {
    const signal = context.controller.signal;
    const abort = () => { clearTimeout(timer); reject(new Error('已停止')); };
    const timer = setTimeout(() => { signal.removeEventListener('abort', abort); resolve(); }, ms);
    signal.addEventListener('abort', abort, {once:true});
  });
}
function createSolveContext(message, sender) {
  if (!message.requestId) return null;
  const key = solveOwner(sender) + ':' + message.requestId;
  if (pendingSolves.has(key)) throw new Error('请求编号重复');
  const context = {key, controller:new AbortController(), jobId:null};
  pendingSolves.set(key, context);
  return context;
}
async function cancelBridgeJob(context) {
  if (!context?.jobId || context.cancelSent) return;
  context.cancelSent = true;
  try { await callChatGPTBridge('solveCancel', {jobId:context.jobId}); }
  catch { /* 旧服务可能尚未重启；停止仍会隔离旧回复。 */ }
}

async function solveQuestion(title, options, type, blankCount, context, originalSettings,images=[]) {
  const settings = originalSettings || await getSettings();
  checkCancelled(context);
  if (settings.provider === 'chatgpt') return solveViaChatGPT(settings, title, options, type, blankCount, context,images);

  if (apiProviders && (settings.apiPlatform || settings.apiProtocol)) return solvePlatformApi(settings,title,options,type,blankCount,context,images);

  if (!settings.apiKey) {
    throw new Error('未配置 API Key，请在设置中填入');
  }

  if (/单选|多选|判断/.test(type || '') && (!Array.isArray(options) || options.length < 2)) {
    throw new Error('选项识别不完整，请先核对预览或 OCR 结果');
  }

  const url = buildChatUrl(settings.baseUrl);
  const modelOptions = new URL(url).hostname === 'open.bigmodel.cn'
    && settings.model === 'glm-4.7-flash'
    ? { thinking: { type: 'disabled' }, max_tokens: /简答|论述|问答/.test(type || '') ? 1000 : 2048 }
    : {};

  let userContent = `【题型】${type || '未知'}\n【题干】${title}\n`;
  if (options && options.length > 0) {
    userContent += '【选项】\n' + options.join('\n');
  }
  if ((type || '').includes('填空') && blankCount > 0) {
    userContent += `\n【空数】${blankCount} 个空`;
  }

  if(images.length)userContent=globalThis.XxtVision.parts('chat',userContent,images);
  const maxRetries = 3;
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    checkCancelled(context);
    const systemPrompt = buildSystemPrompt(type || '', blankCount || 0);

    try {
      const startTime = Date.now();
      console.log(`[XXT BG] 请求开始 (第${attempt}次) model=${settings.model}`);

      // 尝试用 json_object 模式（部分模型支持）
      let response;
      try {
        response = await fetch(url, {
          signal: context?.controller.signal,
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${settings.apiKey}`
          },
          body: JSON.stringify({
            model: settings.model,
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userContent }
            ],
            temperature: 0.1,
            max_tokens: /简答|论述|问答/.test(type || '') ? 1000 : ((type || '').includes('填空') ? 256 : 50),
            ...modelOptions,
            response_format: { type: 'json_object' }
          })
        });
      } catch (fetchErr) {
        throw fetchErr;
      }

      // 如果 json_object 不支持，去掉 response_format 重试
      if (!response.ok) {
        const errBody = await response.json().catch(() => ({}));
        const errMsg = errBody.error?.message || '';

        if (errMsg.includes('response_format') || errMsg.includes('json_object') || errMsg.includes('json_schema')) {
          console.warn(`[XXT BG] 不支持 json_object，降级为普通模式`);
          response = await fetch(url, {
            signal: context?.controller.signal,
          method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${settings.apiKey}`
            },
            body: JSON.stringify({
              model: settings.model,
              messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userContent }
              ],
              temperature: 0.1,
              max_tokens: /简答|论述|问答/.test(type || '') ? 1000 : ((type || '').includes('填空') ? 256 : 50),
              ...modelOptions
            })
          });
        } else if (response.status === 429 || response.status >= 500) {
          if (attempt < maxRetries) {
            const retryDelay = 2000 * Math.pow(2, attempt - 1);
            console.warn(`[XXT BG] 第${attempt}次失败(${response.status}), ${retryDelay}ms后重试`);
            await solveDelay(retryDelay, context);
            continue;
          }
          throw new Error(`<${response.status}> ${errMsg}`);
        } else {
          throw new Error(errMsg || `API 请求失败: ${response.status}`);
        }
      }

      if (!response.ok) {
        const errBody = await response.json().catch(() => ({}));
        const errMsg = errBody.error?.message || `API 请求失败: ${response.status}`;
        if (attempt < maxRetries && (response.status === 429 || response.status >= 500)) {
          const retryDelay = 2000 * Math.pow(2, attempt - 1);
          await solveDelay(retryDelay, context);
          continue;
        }
        throw new Error(errMsg);
      }

      const data = await response.json();
      checkCancelled(context);
      if (/简答|论述|问答/.test(type || '') && data.choices?.[0]?.finish_reason === 'length') {
        throw new Error('简答题答案被截断，请缩短回答要求后重试');
      }
      const rawContent = data.choices[0].message.content.trim();
      const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
      console.log(`[XXT BG] 原始返回 (${elapsed}s): "${rawContent.substring(0, 100)}"`);

      // 解析答案（核心：无论返回什么格式都能提取）
      const answer = parseAnswer(rawContent, type || '', blankCount || 0, options);

      if (answer) {
        console.log(`[XXT BG] 解析成功: ${answer}`);
        return { answer };
      }

      console.warn(`[XXT BG] 第${attempt}次解析失败，原始内容: "${rawContent.substring(0, 80)}"`);

      if (attempt < maxRetries) {
        const retryDelay = 1500 * attempt;
        await solveDelay(retryDelay, context);
      }

    } catch (err) {
      checkCancelled(context);
      if (attempt === maxRetries) {
        console.error(`[XXT BG] 全部重试失败: ${err.message}`);
        throw new Error(`解答失败（重试 ${maxRetries} 次）: ${err.message}`);
      }
      const retryDelay = 2000 * Math.pow(2, attempt - 1);
      console.warn(`[XXT BG] 第${attempt}次异常, ${retryDelay}ms后重试: ${err.message}`);
      await solveDelay(retryDelay, context);
    }
  }

  throw new Error(`解答失败（重试 ${maxRetries} 次），无法获取有效答案`);
}

async function platformFetch(request, settings, context, method='POST') {
  checkCancelled(context);
  if(chrome.permissions?.contains && !await chrome.permissions.contains({origins:[new URL(request.url).origin+'/*']})) throw new Error('请在设置页保存此平台，并允许访问它的接口地址。');
  const timeout=AbortSignal.timeout(90000);
  const signal=context ? AbortSignal.any([context.controller.signal,timeout]) : timeout;
  let response;
  try {
    response=await fetch(request.url,{method,headers:request.headers,...(method==='POST'?{body:JSON.stringify(request.body)}:{}),signal,redirect:'error',credentials:'omit'});
  } catch(error) {
    checkCancelled(context);
    const failure=new Error(signal.aborted?'API 请求超时，请稍后重试。':'网络连接失败，请检查平台地址和网络；接口重定向不会转发 Key。');failure.retryable=true;throw failure;
  }
  const data=await response.json().catch(()=>null);
  checkCancelled(context);
  if(!response.ok || data?.error || (data?.base_resp?.status_code && data.base_resp.status_code!==0)) {
    const detail=data?.error?.message || data?.message || data?.base_resp?.status_msg || '接口请求失败';
    const error=new Error(apiProviders.redact(`HTTP ${response.status}: ${detail}`,settings.apiKey));
    error.retryable=response.status===429 || response.status>=500;throw error;
  }
  if(!data) throw new Error('平台未返回有效 JSON，请核对接口格式和地址。');
  return data;
}
const judgementResponseSchema = {
  type:'object', properties:{answer:{type:'string',enum:['对','错']}}, required:['answer']
};
const batchResponseSchema = {
  type:'object',
  properties:{answers:{type:'array',items:{
    type:'object', properties:{id:{type:'string'},answer:{type:'string'}}, required:['id','answer']
  }}},
  required:['answers']
};

async function solvePlatformApi(settings,title,options,type,blankCount,context,images=[]) {
  if(/单选|多选|判断/.test(type||'') && (!Array.isArray(options)||options.length<2)) throw new Error('选项识别不完整，请先核对预览或 OCR 结果');
  let input=`【题型】${type||'未知'}\n【题干】${title}\n`;
  if(options?.length) input+='【选项】\n'+options.join('\n');
  if((type||'').includes('填空') && blankCount>0) input+=`\n【空数】${blankCount} 个空`;
  const responseSchema = /判断/.test(type || '') ? judgementResponseSchema : undefined;
  const prompt=buildSystemPrompt(type||'',blankCount||0);
  const text=await requestPlatformText(settings,prompt,input,context,images,responseSchema);
  let answer=parseAnswer(text,type||'',blankCount||0,options);
  const protocol=settings.apiProtocol || apiProviders.get(settings.apiPlatform)?.protocol;
  if (!answer && responseSchema && protocol==='gemini') {
    const fallbackPrompt='根据题干及附图判断陈述是否正确。正确时只输出 true，错误时只输出 false。只返回一个布尔值。';
    const value=await requestPlatformText(settings,fallbackPrompt,input,context,images,{type:'boolean'});
    answer=parseAnswer(value,type,blankCount||0,options);
  }
  if(!answer) throw new Error('模型返回答案格式无效，请核对模型或输出上限。');
  return {answer};
}
async function requestPlatformText(settings,instructions,input,context,images=[],responseSchema) {
  if(!apiProviders) throw new Error('平台模块未加载，请重新加载扩展。');
  const request=apiProviders.build(settings,instructions,input,images,responseSchema);
  for(let attempt=0;attempt<3;attempt++) {
    try {
      const data=await platformFetch(request,settings,context);
      return apiProviders.read(data,request.protocol);
    } catch(error) {
      checkCancelled(context);
      const config = request.body.generationConfig;
      if (config?.responseFormat && /^HTTP 400:/.test(error.message) &&
        /response[ _]?(?:format|schema|mime[ _]?type)|structured output|json schema/i.test(error.message)) {
        delete config.responseFormat;
        attempt--;
        continue;
      }
      if(!error.retryable || attempt===2) throw new Error(apiProviders.redact(error.message,settings.apiKey));
      await solveDelay(2000*2**attempt,context);
    }
  }
}


async function callChatGPTBridge() {
  throw new Error('iOS Safari 独立版仅支持 API 接口，请点击「设置」配置 17 家平台中的任意 API Key。');
}

async function runChatGPTJob(settings, instructions, input, context) {
  checkCancelled(context);
  const job = await callChatGPTBridge('solveStart', {accountId: settings.chatgptAccountId, model: settings.chatgptModel, instructions, input});
  // Keep solveStart's acknowledgement so a stop during creation can still cancel
  // the newly allocated job instead of leaving an orphaned inference running.
  if (context) context.jobId = job.jobId;
  if (context?.controller.signal.aborted) { await cancelBridgeJob(context); checkCancelled(context); }
  const deadline = Date.now() + 170000;
  while (Date.now() < deadline) {
    checkCancelled(context);
    const result = await callChatGPTBridge('solvePoll', {jobId: job.jobId}, context);
    checkCancelled(context);
    if (result.state === 'cancelled') throw new Error('已停止');
    if (result.state === 'done') return result.text;
    if (result.state === 'failed') throw new Error(result.error || 'ChatGPT 请求失败。');
    await solveDelay(settings.fastMode === false ? 1000 : 250, context);
  }
  await cancelBridgeJob(context || {jobId:job.jobId});
  throw new Error('ChatGPT 本次请求超时，请稍后重试。');
}

async function solveViaChatGPT(settings, title, options, type, blankCount, context,images=[]) {
  if (!settings.chatgptAccountId || !settings.chatgptModel) throw new Error('请在设置里连接 ChatGPT 订阅并选择账号、模型。');
  if (/单选|多选|判断/.test(type || '') && (!Array.isArray(options) || options.length < 2)) throw new Error('选项识别不完整，请先核对预览或 OCR 结果');
  let input = `【题型】${type || '未知'}\n【题干】${title}\n`;
  if (options?.length) input += '【选项】\n' + options.join('\n');
  if ((type || '').includes('填空') && blankCount > 0) input += `\n【空数】${blankCount} 个空`;
  if(images.length)input=globalThis.XxtVision.parts('responses',input,images);
  const text = await runChatGPTJob(settings, buildSystemPrompt(type || '', blankCount || 0), input, context);
  const answer = parseAnswer(text, type || '', blankCount || 0, options);
  if (!answer) throw new Error('ChatGPT 返回的答案格式无效，请重新搜题。');
  return {answer};
}

function parseBatchAnswers(raw, questions) {
  const fail = () => questions.map(q => ({id: q.id, error: '批量答案格式无效，请按单题重试'}));
  let data;
  try { data = JSON.parse(String(raw || '').trim().replace(/^```\w*\s*/, '').replace(/\s*```$/, '')); }
  catch { return fail(); }
  if (!Array.isArray(data?.answers)) return fail();
  const allowed = new Set(questions.map(q => q.id));
  const answers = new Map();
  for (const entry of data.answers) {
    const rawId = entry?.id;
    const id = Number.isSafeInteger(rawId) ? String(rawId) : rawId;
    if (!allowed.has(id) || answers.has(id)) return fail();
    answers.set(id, entry.answer);
  }
  return questions.map(q => {
    const value = answers.get(q.id);
    const checked = validateAnswer(value, q.type, q.blankCount || 0, q.options);
    const letters = q.options.map((option, i) => String(option).match(/^\s*([A-Z])[.、．:\s]/)?.[1] || String.fromCharCode(65 + i));
    const valid = checked.valid && (!/单选|多选/.test(q.type) || [...checked.answer].every(letter => letters.includes(letter)));
    return valid ? {id:q.id, answer:checked.answer} : {id:q.id, error:'批量答案缺失或无效，请按单题重试'};
  });
}

async function solveBatchQuestions(settings, questions, context) {
  checkCancelled(context);
  const subscription = settings.provider === 'chatgpt';
  if (!Array.isArray(questions) || questions.length < 2 || questions.length > 100 || JSON.stringify(questions.map(({vision,...q})=>q)).length > 30000 || questions.filter(q=>/简答|论述|问答/.test(q?.type || '')).length > 3) throw new Error('批量题目数量或长度不符合要求。');
  const ids = new Set();
  for (const q of questions) {
    if (typeof q.id !== 'string' || !/^\d+$/.test(q.id) || ids.has(q.id) || typeof q.title !== 'string' || !q.title.trim()
      || !/^(单选题|多选题|判断题|填空题|简答题|论述题|问答题)$/.test(q.type) || !Array.isArray(q.options) || (/单选|多选|判断/.test(q.type) && q.options.length < 2)
      || q.options.some(o=>typeof o !== 'string') || !Number.isInteger(q.blankCount || 0) || (q.blankCount || 0)<0) throw new Error('批量题目信息不完整。');
    validateVisionQuestion(q);ids.add(q.id);
  }
  const namespace = apiProviders ? apiProviders.cacheNamespace(settings) : (subscription?`chatgpt:${settings.chatgptAccountId}:${settings.chatgptModel}`:'');
  const keys = new Map(questions.map(q => [q.id, getCacheKey(q.title,q.options,q.type,q.blankCount || 0,namespace,q.imageKey || '')]));
  // getSettings just read the active scope. Re-read after the model returns.
  const initialCorrections = corrections?.indexed(settings.correctionRecords);
  const cached = questions.map(q => {
    const fixed = corrections?.lookup(initialCorrections,q,corrections.scope(settings));
    if (fixed) return {id:q.id,...fixed};
    const answer = answerCache.get(keys.get(q.id))?.answer;
    const result = parseBatchAnswers(JSON.stringify({answers:[{id:q.id,answer}]}),[q])[0];
    return result.answer ? result : null;
  }).filter(Boolean);
  const pending = questions.filter(q => !cached.some(c=>c.id===q.id));
  if (!pending.length) return {results:cached};
  const connectionError = subscription
    ? (!settings.chatgptAccountId || !settings.chatgptModel) && '批量请求需要已连接的 ChatGPT 订阅。'
    : !settings.apiKey && '未配置 API Key，请在设置中填入';
  if (connectionError) {
    if (!cached.length) throw new Error(connectionError);
    return {results:[...cached, ...pending.map(q => ({id:q.id,error:connectionError}))]};
  }
  if(!subscription && (!apiProviders || !apiProviders.batchFits(settings,pending))) throw new Error('本批题目超出 API 输出上限，请重新运行一键搜题以自动分批。');
  const instructions = '附有原图时按图片读取数学公式与选项，每张图已标明题号和题干或选项位置，禁止混用不同题图片。你是答题助手。分别独立解答输入的各道题，严格按每题提供的选项和题号作答，不要混用不同题目的选项。单选题返回一个选项字母，多选题返回不重复的选项字母，判断题返回对或错；填空题按 blankCount 指定空数，用 | 分隔；简答、论述、问答题完整作答，不额外限制篇幅。以 JSON 输出：{"answers":[{"id":"输入的题号","answer":"该题完整答案"}]}。每道输入题目恰好对应一项，保留原始 id。';
  const pictures=globalThis.XxtVision?.batchImages(pending)||[],textInput=JSON.stringify({questions:pending.map(({vision,...q})=>q)});
  if(pictures.length)globalThis.XxtVision.validate(pictures);
  const text = subscription
    ? await runChatGPTJob(settings,instructions,pictures.length?globalThis.XxtVision.parts('responses',textInput,pictures):textInput,context)
    : await requestPlatformText(settings,instructions,textInput,context,pictures,
      pending.some(q=>q.type==='判断题') ? batchResponseSchema : undefined);
  checkCancelled(context);
  const latestCorrections = corrections?.indexed(await readCorrections(corrections.scope(settings)));
  checkCancelled(context);
  const results = parseBatchAnswers(text,pending).map(result => {
    const q = pending.find(q => q.id === result.id);
    const fixed = corrections?.lookup(latestCorrections,q,corrections.scope(settings));
    return fixed ? {id:result.id,...fixed} : result;
  });
  for (const result of results) if (result.answer) answerCache.set(keys.get(result.id),{answer:result.answer});
  return {results:[...cached,...results]};
}


function validateVisionQuestion(question){
  const images=question.vision||[];if(!question.imageKey&&!images.length)return;
  if(!/^[a-f0-9]{64}$/.test(question.imageKey||'')||!images.length||!globalThis.XxtVision)throw Error('图片题缺少完整原图，未降级为文字请求。');globalThis.XxtVision.validate(images);
}

async function prepareQuestionImages(message,context){
  const V=globalThis.XxtVision;if(!V)throw Error('原图模块未加载，请重新加载扩展。');
  const localRead=async()=>{throw Error('题目原图加载失败，请确认 iOS 油猴扩展已允许访问学习通图片域名后重试。');};
  let images;
  if(message.localFallback===true)images=await localRead();
  else try{images=await V.load(message.images,fetch,context?AbortSignal.any([context.controller.signal,AbortSignal.timeout(30000)]):AbortSignal.timeout(30000));}
  catch(error){checkCancelled(context);images=await localRead();}
  checkCancelled(context);return {images};
}

// Service Worker 保活
chrome.alarms?.create('keepalive', { periodInMinutes: 0.4 });
chrome.alarms?.onAlarm.addListener(() => {});

// Serialize updates here because exam pages on different hosts do not share Web Locks or localStorage.
let examReceiptQueue = Promise.resolve();
function storeExamReceipt(message, sender) {
  const {receipt} = message;
  const origin = new URL(sender.url);
  if (!/^https:\/\/mooc1(?:-[12])?\.chaoxing\.com$/.test(origin.origin) ||
      !/^\/(?:exam-ans\/(?:mooc2\/exam\/preview|exam\/test\/reVersionTestStartNew)|mooc-ans\/mooc2\/exam\/start|exam\/dojoing)\/?$/.test(origin.pathname))
    throw Error('仅在考试作答页记录填答。');
  if (!receipt || typeof receipt.key !== 'string' || receipt.key.length > 20000 ||
      !['selected','saved'].includes(receipt.confirmation) || !['ordinary','manual','graded','platform','eliminated'].includes(receipt.source) ||
      !receipt.value || JSON.stringify(receipt.value).length > 12000) throw Error('填答回读格式无效。');
  const key = corrections.sharedReceiptStore;
  const job = examReceiptQueue.then(async () => {
    const previous = (await chrome.storage.local.get(key))[key];
    const rows = Array.isArray(previous) ? previous.filter(row => row?.key !== receipt.key).slice(-299) : [];
    rows.push({key:receipt.key,value:receipt.value,source:receipt.source,confirmation:receipt.confirmation,at:new Date().toISOString()});
    // Bound the evidence log independently of the correction bank.
    let bytes = 0, start = rows.length;
    while (start && (bytes += JSON.stringify(rows[start - 1]).length * 3) < 1200000) start--;
    await chrome.storage.local.set({[key]:rows.slice(start)});
    return {stored:true};
  });
  examReceiptQueue = job.catch(() => {});
  return job;
}

// 消息监听
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'storeExamReceipt') {
    Promise.resolve().then(() => storeExamReceipt(message,sender)).then(sendResponse).catch(error => sendResponse({error:error.message}));
    return true;
  }
  if(message.action==='prepareImages'){
    let context;
    try {
      const url=sender.url || sender.tab?.url || '';
      if (!/^https:\/\/mooc1(?:-[12])?\.chaoxing\.com\//.test(url) &&
          !/^https:\/\/mooc1-api\.chaoxing\.com\/mooc-ans\/mooc2\/work\/dowork(?:[?#]|$)/.test(url))
        throw Error('请从学习通题目页读取原图。');
      context=createSolveContext(message,sender);
    } catch(error) {sendResponse({error:error.message});return;}
    prepareQuestionImages(message,context).then(sendResponse).catch(error=>sendResponse({error:error.message})).finally(()=>{if(context)pendingSolves.delete(context.key);});return true;
  }

  if (['saveCorrection','removeCorrection','importPublishedCorrections'].includes(message.action)) {
    handleCorrectionMessage(message).then(sendResponse).catch(error => sendResponse({error:error.message}));
    return true;
  }
  if (message.action === 'clearModelCache') { answerCache.clear(); sendResponse({cleared:true}); return; }
  if(message.action==='listApiModels') {
    if(!sender.url?.startsWith(chrome.runtime.getURL('popup/'))) {sendResponse({error:'请从扩展设置页读取模型。'});return;}
    const settings=message.data || {};
    (async()=>{
      if(!apiProviders) throw new Error('平台模块未加载，请重新加载扩展。');
      const request=apiProviders.modelsRequest(settings);
      const data=await platformFetch(request,settings,null,'GET');
      return {models:apiProviders.modelsResponse(data,request.protocol)};
    })().then(sendResponse).catch(error=>sendResponse({error:apiProviders ? apiProviders.redact(error.message,settings.apiKey):error.message}));
    return true;
  }
  if (message.action === 'cancelSolve') {
    const context = pendingSolves.get(solveOwner(sender) + ':' + message.requestId);
    if (context) {
      context.controller.abort();
      void cancelBridgeJob(context);
    }
    sendResponse({cancelled:!!context});
    return;
  }
  if (message.action === 'solve' || message.action === 'solveBatch' || message.action === 'suggestReviewAnswer') {
    let context;
    try { context = createSolveContext(message, sender); }
    catch (error) { sendResponse({error:error.message}); return; }
    (async () => {
      const settings = await getSettings();
      checkCancelled(context);
      if (message.action==='suggestReviewAnswer') {
        const page=new URL(sender.url || '');
        const homeworkReview=page.pathname==='/mooc-ans/mooc2/work/view';
        const allowedHost=/^https:\/\/mooc1(?:-[12])?\.chaoxing\.com$/.test(page.origin) ||
          (homeworkReview && page.origin==='https://mooc1-api.chaoxing.com');
        if (!allowedHost || (!homeworkReview && page.pathname!=='/exam-ans/exam/test/reVersionPaperMarkContentNew'))
          throw Error('请从已提交的试卷或作业详情复核。');
        const q=message.question, scope=corrections.scope(settings);
        if(!['单选题','多选题'].includes(q?.type) || !Array.isArray(q.options) || q.options.length>26) throw Error('仅支持已识别完整的选择题。');
        const original=corrections.create(q,message.submitted,scope);
        const key=corrections.key(q,scope);
        const blocked=new Set([JSON.stringify(original.value.texts)]);
        for(const r of settings.correctionRecords) if(corrections.recordKey(r)===key) {
          for(const texts of r.rejected || []) blocked.add(JSON.stringify(texts));
        }
        const prompt=q.title+'\n以下选项组合在已交卷答卷中未得满分，请独立解题并排除这些完整组合：'+[...blocked].join('；');
        const result=await solveQuestion(prompt,q.options,q.type,0,context,settings);
        if(result.error) throw Error(result.error);
        const proposed=corrections.create(q,result.answer,scope);
        if(blocked.has(JSON.stringify(proposed.value.texts))) throw Error('模型仍给出了已扣分的组合，未采纳。');
        return {answer:corrections.resolve([proposed],q,scope).answer};
      }
      if (message.action === 'solveBatch') return solveBatchQuestions(settings,message.questions,context);
      const namespace = apiProviders ? apiProviders.cacheNamespace(settings) : (settings.provider === 'chatgpt'
        ? `chatgpt:${settings.chatgptAccountId || ''}:${settings.chatgptModel || ''}` : '');
      validateVisionQuestion(message);
      const cacheKey = getCacheKey(message.title, message.options, message.type, message.blankCount, namespace,message.imageKey || '');
      if(message.testConnection) {
        if(!sender.url?.startsWith(chrome.runtime.getURL('popup/'))) throw new Error('请从扩展设置页测试连接。');
        return solveQuestion(message.title,message.options,message.type,message.blankCount,context,settings,message.vision || []);
      }
      const fixed = corrections?.lookup(settings.correctionRecords,message,corrections.scope(settings));
      checkCancelled(context);
      if (fixed?.rejectedChoices?.length && message.tryAlternative === true) {
        const title=message.title+'\n请独立解题。以下每组为已扣分的完整选项组合，请排除这些组合：'+JSON.stringify(fixed.rejectedChoices);
        const result=await solveQuestion(title,message.options,message.type,message.blankCount,context,settings,message.vision || []);
        const latest=await correctedAnswer(message,settings);
        checkCancelled(context);
        if (latest && !latest.rejectedChoices) return latest;
        if (result.error) return result;
        const rejected=[...fixed.rejectedChoices,...(latest?.rejectedChoices || [])];
        if (!corrections.allowsAlternative(message,result.answer,rejected)) {
          return {error:'模型候选与已知扣分记录冲突或无法按当前选项核对，请手动确认。'};
        }
        return {answer:result.answer,modelAlternative:true};
      }
      if (fixed) return fixed;
      const cached = answerCache.get(cacheKey);
      if (cached && validateAnswer(cached.answer, message.type || '', message.blankCount || 0).valid) return {...cached,cached:true};
      let result = await solveQuestion(message.title,message.options,message.type,message.blankCount,context,settings,message.vision || []);
      result = await correctedAnswer(message,settings) || result;
      checkCancelled(context);
      if (result.error) return result;
      answerCache.set(cacheKey,result);
      return {...result,cached:false};
    })().then(result => { checkCancelled(context); sendResponse(result); })
      .catch(error => sendResponse({error:error.message,cancelled:!!context?.controller.signal.aborted}))
      .finally(() => { if (context && pendingSolves.get(context.key) === context) pendingSolves.delete(context.key); });
    return true;
  }
  if (message.action === 'getSettings') { getSettings().then(settings=>{if(!sender.url?.startsWith(chrome.runtime.getURL('popup/'))) delete settings.apiProfiles;sendResponse(settings);}).catch(error=>sendResponse({error:error.message})); return true; }
  if (message.action === 'saveSettings') { saveSettings(message.data).then(() => sendResponse({success: true})).catch(error=>sendResponse({error:error.message})); return true; }
  const bridgeActions = {};
  if (bridgeActions[message.action]) {
    if (!sender.url?.startsWith(chrome.runtime.getURL('popup/'))) {
      sendResponse({error: '请从扩展设置页管理 ChatGPT 登录。'}); return;
    }
    const data = message.data || {};
    callChatGPTBridge(bridgeActions[message.action], {accountId: data.accountId || ''})
      .then(sendResponse).catch(error => sendResponse({error: error.message}));
    return true;
  }
});

  })(privilegedFetch);

  // Closed Shadow DOM settings & guide modal — host page scripts cannot read API keys or call privileged actions.
  let iosSettingsBackdrop = null;
  let iosSettingsInitialized = false;
  
  async function initIosSettingsModal(shadow, surface, chrome, closeModal) {
    const $ = id => shadow.getElementById(id);
    const status = text => { const el = $('status'); if (el) el.textContent = text; };
    const request = async (action, data) => {
      const response = await chrome.runtime.sendMessage(action === 'solve' ? { action, ...data } : { action, data });
      if (!response || response.error) throw new Error(response?.error || '脚本内部服务未响应，请刷新页面重试。');
      return response;
    };

    const closeBtn = $('iosCloseSettings');
    if (closeBtn) closeBtn.addEventListener('click', closeModal);

    const copyBtn = $('iosCopyQq');
    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        const num = "1105863464";
        let copied = false;
        try {
          if (navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(num);
            copied = true;
          }
        } catch {}
        if (!copied) {
          try {
            const ta = document.createElement('textarea');
            ta.value = num;
            ta.setAttribute('readonly', '');
            ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
            document.body.appendChild(ta);
            ta.select();
            ta.setSelectionRange(0, num.length);
            copied = document.execCommand('copy');
            ta.remove();
          } catch {}
        }
        status(copied ? '已复制学习交流 QQ 群号：' + num : '请长按上方群号手动复制：' + num);
      });
    }

    const verEl = $('appVersion');
    if (verEl) verEl.textContent = 'v1.2.39.1 iOS';

    const UI_THEME_KEY = 'xxt_ui_theme_v1';
    const UI_THEME_HINTS = {
      auto: '随系统自动切浅色/暗夜',
      light: '浅色毛玻璃 · 学院蓝',
      paper: '暖纸护眼 · 翡翠绿',
      dark: '石墨暗夜 · 冰川蓝'
    };
    let uiThemeMode = 'auto';
    const uiDarkQuery = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-color-scheme: dark)') : null;
    const resolveUiTheme = mode => mode === 'auto' ? (uiDarkQuery?.matches ? 'dark' : 'light') : (UI_THEME_HINTS[mode] ? mode : 'light');
    function applyUiTheme() {
      surface.setAttribute('data-xxt-theme', resolveUiTheme(uiThemeMode));
      const hint = $('uiThemeHint');
      if (hint) hint.textContent = UI_THEME_HINTS[uiThemeMode] || UI_THEME_HINTS.auto;
      shadow.querySelectorAll('.theme-opt').forEach(btn => {
        const active = btn.dataset.themeMode === uiThemeMode;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-checked', String(active));
      });
    }
    function saveUiTheme(mode) {
      uiThemeMode = UI_THEME_HINTS[mode] ? mode : 'auto';
      applyUiTheme();
      try { localStorage.setItem(UI_THEME_KEY, uiThemeMode); } catch {}
      try { chrome.storage.local.set({ [UI_THEME_KEY]: uiThemeMode }); } catch {}
    }
    try {
      const savedTheme = (await chrome.storage.local.get(UI_THEME_KEY))?.[UI_THEME_KEY];
      if (savedTheme && UI_THEME_HINTS[savedTheme]) uiThemeMode = savedTheme;
    } catch {}
    applyUiTheme();
    uiDarkQuery?.addEventListener?.('change', () => { if (uiThemeMode === 'auto') applyUiTheme(); });
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === 'local' && changes[UI_THEME_KEY]) {
        const next = changes[UI_THEME_KEY].newValue;
        if (UI_THEME_HINTS[next]) { uiThemeMode = next; applyUiTheme(); }
      }
    });
    shadow.querySelectorAll('.theme-opt').forEach(btn => {
      btn.addEventListener('click', () => saveUiTheme(btn.dataset.themeMode));
    });

    const A = globalThis.XxtApiProviders;
    let settings = await request('getSettings');
    $('provider').value = 'api';
    $('apiKey').value = settings.apiKey || '';
    $('modelInput').value = settings.model || 'glm-4.7-flash';
    $('baseUrl').value = settings.baseUrl || 'https://open.bigmodel.cn/api/paas/v4';
    $('delay').value = settings.delay || 3000;
    $('fastMode').checked = settings.fastMode !== false;

    const delayLabel = () => { $('delayValue').textContent = (Number($('delay').value) / 1000).toFixed(1); };
    delayLabel();
    $('delay').addEventListener('input', delayLabel);
    const syncDelayVisibility = () => { const g = $('delayGroup'); if (g) g.hidden = $('fastMode').checked; };
    syncDelayVisibility();
    $('fastMode').addEventListener('change', syncDelayVisibility);

    const syncPreset = () => {
      $('modelPreset').value = [...$('modelPreset').options].some(o => o.value === $('modelInput').value) ? $('modelInput').value : '';
    };
    syncPreset();
    $('modelPreset').addEventListener('change', () => { if ($('modelPreset').value) $('modelInput').value = $('modelPreset').value; });
    $('modelInput').addEventListener('input', syncPreset);

    let selectedPlatform = '', previousBase = '', apiProfiles = { ...(settings.apiProfiles || {}) };
    const apiFields = () => ({
      apiPlatform: $('apiPlatform').value,
      apiProtocol: $('apiProtocol').value,
      apiKey: $('apiKey').value.trim(),
      model: $('modelInput').value.trim(),
      baseUrl: $('baseUrl').value.trim(),
      apiMaxTokens: Number($('apiMaxTokens').value)
    });

    function showApiPreset() {
      const p = A.get(selectedPlatform);
      const isCustom = selectedPlatform === 'custom';
      $('apiProtocol').disabled = !isCustom;
      const pg = $('apiProtocolGroup'); if (pg) pg.hidden = !isCustom;
      $('modelPreset').replaceChildren(new Option('常用模型', ''), ...p.models.map(id => new Option(id, id)));
      syncPreset();
      $('apiPlatformHint').textContent =
        selectedPlatform === 'hunyuan' ? '腾讯混元使用腾讯云的混元 API Key，不是元宝网页登录凭据。' :
        selectedPlatform === 'tokenhub' ? '腾讯云多模型平台，可使用已开通的 DeepSeek 等模型；请填 TokenHub 的 API Key。' :
        selectedPlatform === 'custom' ? '可选择四种接口格式。更改服务域名会清空 Key 输入，原配置会留存。' :
        '填写此平台的 API Key；可获取模型列表，也可手动填控制台中的模型 ID。';
      previousBase = $('baseUrl').value;
    }

    function changedCustomOrigin() {
      if (!A || selectedPlatform !== 'custom') return;
      let oldOrigin, newOrigin;
      try { newOrigin = new URL($('baseUrl').value).origin; } catch { return; }
      try { oldOrigin = new URL(previousBase).origin; } catch { if (previousBase) $('apiKey').value = ''; previousBase = $('baseUrl').value; return; }
      if (oldOrigin === newOrigin) return;
      apiProfiles['custom@' + oldOrigin] = { ...apiFields(), baseUrl: previousBase };
      const stored = apiProfiles['custom@' + newOrigin];
      $('apiKey').value = stored?.apiKey || '';
      if (stored) { $('modelInput').value = stored.model || ''; $('apiProtocol').value = stored.apiProtocol || 'chat'; }
      previousBase = $('baseUrl').value;
      status('服务域名已变更，请确认并填写这个地址的 Key。');
    }

    if (A) {
      $('apiPlatform').replaceChildren(...A.presets.map(p => new Option(p.label, p.id)));
      selectedPlatform = settings.apiPlatform || A.infer(settings.baseUrl);
      $('apiPlatform').value = selectedPlatform;
      $('apiProtocol').value = settings.apiProtocol || A.get(selectedPlatform).protocol;
      $('apiMaxTokens').value = settings.apiMaxTokens ?? 1000;
      apiProfiles[selectedPlatform] = apiFields();
      showApiPreset();
      $('apiPlatform').addEventListener('change', () => {
        apiProfiles[selectedPlatform] = { ...apiFields(), apiPlatform: selectedPlatform };
        selectedPlatform = $('apiPlatform').value;
        const preset = A.get(selectedPlatform), stored = apiProfiles[selectedPlatform];
        $('apiKey').value = stored?.apiKey || '';
        $('baseUrl').value = stored?.baseUrl || preset.baseUrl;
        $('modelInput').value = stored?.model ?? preset.models[0] ?? '';
        $('apiProtocol').value = stored?.apiProtocol || preset.protocol;
        $('apiMaxTokens').value = stored?.apiMaxTokens ?? 1000;
        showApiPreset();
        status('已切换平台，填写后保存设置。');
      });
      $('baseUrl').addEventListener('change', changedCustomOrigin);
      $('loadApiModels').addEventListener('click', async event => {
        event.target.disabled = true; status('正在获取所选平台的模型…');
        try {
          changedCustomOrigin();
          const fields = apiFields();
          if (new URL(fields.baseUrl).protocol !== 'https:') throw new Error('iOS 独立版仅支持 HTTPS 接口地址。');
          A.validate(fields, { modelRequired: false });
          const result = await request('listApiModels', fields);
          $('modelPreset').replaceChildren(new Option('选择文字对话模型', ''), ...result.models.map(id => new Option(id, id)));
          status(result.models.length ? `获取到 ${result.models.length} 个模型，请选择文字对话模型后保存。` : '平台未返回模型列表，可手动填写控制台模型 ID。');
        } catch (error) {
          status('获取失败：' + A.redact(error.message, $('apiKey').value) + '；也可手动填模型。');
        } finally {
          event.target.disabled = false;
        }
      });
    }

    $('save').addEventListener('click', async () => {
      try {
        if (!$('modelInput').value.trim()) throw new Error('请输入 API 模型名称。');
        let apiExtra = {};
        if (A) {
          changedCustomOrigin();
          const fields = apiFields();
          if (new URL(fields.baseUrl).protocol !== 'https:') throw new Error('iOS 独立版仅支持 HTTPS 接口地址。');
          A.validate(fields, { modelRequired: true });
          apiProfiles[selectedPlatform] = fields;
          apiExtra = { ...fields, apiProfiles: { ...apiProfiles } };
        }
        settings = {
          ...settings,
          ...apiExtra,
          provider: 'api',
          apiKey: $('apiKey').value.trim(),
          model: $('modelInput').value.trim(),
          baseUrl: $('baseUrl').value.trim(),
          delay: Number($('delay').value),
          fastMode: $('fastMode').checked
        };
        await request('saveSettings', settings);
        status('已保存。现在可以直接回到题目页搜题，或点击「测试连接」。');
      } catch (error) {
        status(error.message);
      }
    });

    $('testConnection').addEventListener('click', async event => {
      event.target.disabled = true; status('正在测试已保存的配置…');
      try {
        const result = await request('solve', { testConnection: true, title: '5 加 7 等于多少？', options: ['A. 10', 'B. 12', 'C. 14'], type: '单选题' });
        status(result.answer === 'B' ? '连接成功，示例题答案正确。' : '已连接，示例答案需核对。');
      } catch (error) {
        status('连接失败：' + error.message);
      } finally {
        event.target.disabled = false;
      }
    });
  }

  function openIosSettingsModal() {
    if (!iosSettingsBackdrop) {
      const host = document.createElement('div');
      host.setAttribute('data-xxt-ios-settings', '1');
      const shadow = host.attachShadow({ mode: 'closed' });
      const style = document.createElement('style');
      style.textContent = "/* popup.css - 统一四套主题视觉系统（浅色毛玻璃 / 暖纸护眼 / 石墨暗夜） */\n\n* {\n  margin: 0;\n  padding: 0;\n  box-sizing: border-box;\n}\n\n.ios-modal-surface {\n  --xxt-bg: #f8fafc;\n  --xxt-card: #ffffff;\n  --xxt-sub-bg: #f1f5f9;\n  --xxt-sub-hover: #e2e8f0;\n  --xxt-border: #e2e8f0;\n  --xxt-input-bg: #ffffff;\n  --xxt-input-border: #cbd5e1;\n  --xxt-text: #0f172a;\n  --xxt-sub-text: #334155;\n  --xxt-muted: #64748b;\n  --xxt-primary: #2563eb;\n  --xxt-primary-hover: #1d4ed8;\n  --xxt-primary-text: #ffffff;\n  --xxt-badge-bg: #eff6ff;\n  --xxt-badge-text: #1d4ed8;\n  --xxt-badge-border: #bfdbfe;\n  --xxt-danger: #ef4444;\n  --xxt-seg-bg: #eef2f6;\n  --xxt-seg-active: #ffffff;\n  --xxt-seg-shadow: 0 1px 2px rgba(15, 23, 42, 0.08);\n\n  width: 100%;\n  min-width: 320px;\n  max-width: 480px;\n  margin: 0 auto;\n  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif;\n  font-size: 12.5px;\n  background: var(--xxt-bg);\n  color: var(--xxt-text);\n  line-height: 1.45;\n  transition: background 0.18s ease, color 0.18s ease;\n}\n\n.ios-modal-surface[data-xxt-theme=\"paper\"] {\n  --xxt-bg: #f5f5f2;\n  --xxt-card: #fafaf7;\n  --xxt-sub-bg: #f1f0eb;\n  --xxt-sub-hover: #e7e5e4;\n  --xxt-border: #e7e5e4;\n  --xxt-input-bg: #ffffff;\n  --xxt-input-border: #d6d3d1;\n  --xxt-text: #1c1917;\n  --xxt-sub-text: #44403c;\n  --xxt-muted: #78716c;\n  --xxt-primary: #059669;\n  --xxt-primary-hover: #047857;\n  --xxt-badge-bg: #ecfdf5;\n  --xxt-badge-text: #047857;\n  --xxt-badge-border: #a7f3d0;\n  --xxt-danger: #dc2626;\n  --xxt-seg-bg: #e7e5e4;\n  --xxt-seg-active: #fafaf7;\n}\n\n.ios-modal-surface[data-xxt-theme=\"dark\"] {\n  --xxt-bg: #09090b;\n  --xxt-card: #18181b;\n  --xxt-sub-bg: #27272a;\n  --xxt-sub-hover: #3f3f46;\n  --xxt-border: #27272a;\n  --xxt-input-bg: #09090b;\n  --xxt-input-border: #3f3f46;\n  --xxt-text: #f4f4f5;\n  --xxt-sub-text: #e4e4e7;\n  --xxt-muted: #a1a1aa;\n  --xxt-primary: #3b82f6;\n  --xxt-primary-hover: #2563eb;\n  --xxt-badge-bg: rgba(59, 130, 246, 0.16);\n  --xxt-badge-text: #93c5fd;\n  --xxt-badge-border: rgba(59, 130, 246, 0.35);\n  --xxt-danger: #ef4444;\n  --xxt-seg-bg: #18181b;\n  --xxt-seg-active: #27272a;\n  --xxt-seg-shadow: 0 1px 2px rgba(0, 0, 0, 0.35);\n}\n\n[hidden] {\n  display: none !important;\n}\n\n.visually-hidden {\n  position: absolute;\n  width: 1px;\n  height: 1px;\n  padding: 0;\n  margin: -1px;\n  overflow: hidden;\n  clip: rect(0, 0, 0, 0);\n  white-space: nowrap;\n  border: 0;\n}\n\n.container {\n  padding: 14px;\n  display: flex;\n  flex-direction: column;\n  gap: 10px;\n}\n\n.popup-header {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n}\n\nh1 {\n  font-size: 14.5px;\n  font-weight: 600;\n  color: var(--xxt-text);\n}\n\n.version-badge {\n  padding: 2px 7px;\n  border-radius: 6px;\n  font-size: 11px;\n  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;\n  background: var(--xxt-badge-bg);\n  color: var(--xxt-badge-text);\n  border: 1px solid var(--xxt-badge-border);\n}\n\n/* 分段切换器 */\n.segmented-control,\n.theme-segmented {\n  display: grid;\n  padding: 3px;\n  border-radius: 11px;\n  background: var(--xxt-seg-bg);\n  border: 1px solid var(--xxt-border);\n  gap: 3px;\n}\n\n.segmented-control {\n  grid-template-columns: 1fr 1fr;\n}\n\n.theme-segmented {\n  grid-template-columns: repeat(4, 1fr);\n}\n\n.seg-btn,\n.theme-opt {\n  padding: 7px 6px;\n  border: none;\n  border-radius: 8px;\n  background: transparent;\n  color: var(--xxt-muted);\n  font-size: 12px;\n  font-weight: 500;\n  cursor: pointer;\n  transition: background 0.15s ease, color 0.15s ease, box-shadow 0.15s ease;\n}\n\n.theme-opt {\n  padding: 6px 4px;\n  font-size: 11px;\n  white-space: nowrap;\n}\n\n.seg-btn.active,\n.theme-opt.active {\n  background: var(--xxt-seg-active);\n  color: var(--xxt-text);\n  box-shadow: var(--xxt-seg-shadow);\n}\n\n/* 卡片分组 */\n.card-section {\n  background: var(--xxt-card);\n  border: 1px solid var(--xxt-border);\n  border-radius: 12px;\n  padding: 11px 12px;\n  display: flex;\n  flex-direction: column;\n  gap: 9px;\n}\n\n.compact-section {\n  padding: 9px 12px;\n  gap: 7px;\n}\n\n.form-row {\n  display: grid;\n  grid-template-columns: 1fr 1fr;\n  gap: 8px;\n}\n\n.form-group {\n  display: flex;\n  flex-direction: column;\n  gap: 4px;\n  min-width: 0;\n}\n\nlabel,\n.section-label {\n  font-size: 11.5px;\n  font-weight: 500;\n  color: var(--xxt-muted);\n}\n\n.label-row {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n}\n\ninput[type=\"text\"],\ninput[type=\"password\"],\ninput[type=\"number\"],\nselect {\n  width: 100%;\n  padding: 7px 9px;\n  border: 1px solid var(--xxt-input-border);\n  border-radius: 8px;\n  background: var(--xxt-input-bg);\n  color: var(--xxt-text);\n  font-size: 12px;\n  outline: none;\n  transition: border-color 0.15s ease;\n}\n\ninput:focus,\nselect:focus {\n  border-color: var(--xxt-primary);\n}\n\ninput[type=\"range\"] {\n  width: 100%;\n  accent-color: var(--xxt-primary);\n  cursor: pointer;\n}\n\n.model-wrapper {\n  display: flex;\n  gap: 6px;\n}\n\n.model-wrapper input {\n  flex: 1;\n  min-width: 0;\n}\n\n.model-wrapper select {\n  width: 118px;\n  flex-shrink: 0;\n}\n\n.hint,\n.mini-hint,\n.status-note {\n  font-size: 11px;\n  color: var(--xxt-muted);\n  line-height: 1.5;\n  overflow-wrap: anywhere;\n}\n\n.status-note {\n  white-space: pre-wrap;\n}\n\n.link-btn {\n  border: none;\n  background: transparent;\n  color: var(--xxt-primary);\n  font-size: 11.5px;\n  font-weight: 500;\n  cursor: pointer;\n  padding: 0;\n}\n\n.link-btn:hover:not(:disabled) {\n  text-decoration: underline;\n}\n\n.link-btn:disabled {\n  opacity: 0.5;\n  cursor: wait;\n}\n\n.chatgpt-login {\n  width: 100%;\n  padding: 9px 12px;\n  border-radius: 9px;\n  border: 1px solid var(--xxt-border);\n  background: var(--xxt-sub-bg);\n  color: var(--xxt-text);\n  font-size: 12.5px;\n  font-weight: 600;\n  cursor: pointer;\n  transition: background 0.15s ease;\n}\n\n.chatgpt-login:hover {\n  background: var(--xxt-sub-hover);\n}\n\n.button-grid-4 {\n  display: grid;\n  grid-template-columns: repeat(4, 1fr);\n  gap: 6px;\n}\n\n.button-grid-4 button {\n  padding: 6px 4px;\n  border-radius: 8px;\n  border: 1px solid var(--xxt-border);\n  background: var(--xxt-sub-bg);\n  color: var(--xxt-sub-text);\n  font-size: 11px;\n  font-weight: 500;\n  cursor: pointer;\n  transition: background 0.15s ease;\n}\n\n.button-grid-4 button:hover:not(:disabled) {\n  background: var(--xxt-sub-hover);\n}\n\n.btn-danger-text {\n  color: var(--xxt-danger) !important;\n}\n\n.switch-row {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 10px;\n  cursor: pointer;\n}\n\n.switch-title {\n  font-size: 12.5px;\n  font-weight: 600;\n  color: var(--xxt-text);\n}\n\n.switch-row input[type=\"checkbox\"] {\n  width: 17px;\n  height: 17px;\n  accent-color: var(--xxt-primary);\n  flex-shrink: 0;\n  cursor: pointer;\n}\n\n.delay-group {\n  padding-top: 8px;\n  border-top: 1px solid var(--xxt-border);\n}\n\n.mono-val {\n  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;\n  font-size: 11.5px;\n  font-weight: 600;\n  color: var(--xxt-text);\n}\n\n.primary-actions {\n  display: flex;\n  gap: 8px;\n}\n\n#save {\n  flex: 1;\n  padding: 10px 12px;\n  border: none;\n  border-radius: 10px;\n  background: var(--xxt-primary);\n  color: var(--xxt-primary-text);\n  font-size: 13px;\n  font-weight: 600;\n  cursor: pointer;\n  transition: background 0.15s ease;\n}\n\n#save:hover:not(:disabled) {\n  background: var(--xxt-primary-hover);\n}\n\n#testConnection {\n  padding: 10px 14px;\n  border-radius: 10px;\n  border: 1px solid var(--xxt-border);\n  background: var(--xxt-card);\n  color: var(--xxt-sub-text);\n  font-size: 12.5px;\n  font-weight: 500;\n  cursor: pointer;\n  transition: background 0.15s ease;\n}\n\n#testConnection:hover:not(:disabled) {\n  background: var(--xxt-sub-bg);\n}\n\nbutton:disabled {\n  opacity: 0.55;\n  cursor: wait;\n}\n\n#status {\n  text-align: center;\n  font-size: 11.5px;\n  color: var(--xxt-primary);\n  white-space: pre-wrap;\n  line-height: 1.5;\n  overflow-wrap: anywhere;\n}\n\n#status:empty {\n  display: none;\n}\n\n.popup-footer {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding-top: 2px;\n}\n\n.footer-note {\n  font-size: 11px;\n  color: var(--xxt-muted);\n}\n\n\n.button-row-2 {\n  display: grid;\n  grid-template-columns: 1.3fr 1fr;\n  gap: 8px;\n}\n\n.button-row-2 button:not(.chatgpt-login) {\n  padding: 9px 10px;\n  border-radius: 10px;\n  border: 1px solid var(--xxt-border);\n  background: var(--xxt-sub-bg);\n  color: var(--xxt-sub-text);\n  font-size: 12px;\n  font-weight: 500;\n  cursor: pointer;\n}\n\n.button-row-2 button:not(.chatgpt-login):hover {\n  background: var(--xxt-sub-hover);\n}\n\n:host {\n  all: initial;\n}\n.ios-backdrop {\n  position: fixed;\n  inset: 0;\n  z-index: 2147483647;\n  background: rgba(15, 23, 42, 0.56);\n  backdrop-filter: blur(6px);\n  -webkit-backdrop-filter: blur(6px);\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  padding: max(12px, env(safe-area-inset-top)) max(12px, env(safe-area-inset-right)) max(12px, env(safe-area-inset-bottom)) max(12px, env(safe-area-inset-left));\n  box-sizing: border-box;\n}\n.ios-backdrop[hidden] {\n  display: none !important;\n}\n.ios-modal-surface {\n  width: min(460px, 100%);\n  max-height: min(86dvh, 760px);\n  overflow-y: auto;\n  -webkit-overflow-scrolling: touch;\n  overscroll-behavior: contain;\n  border-radius: 18px;\n  border: 1px solid var(--xxt-border);\n  box-shadow: 0 20px 48px rgba(15, 23, 42, 0.28);\n}\n.popup-header {\n  gap: 8px;\n}\n.popup-header h1 {\n  margin-right: auto;\n}\n.ios-close-btn {\n  width: 32px;\n  height: 32px;\n  border-radius: 9px;\n  border: 1px solid var(--xxt-border);\n  background: var(--xxt-sub-bg);\n  color: var(--xxt-text);\n  font-size: 14px;\n  font-weight: 600;\n  cursor: pointer;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  flex: 0 0 auto;\n}\n.ios-guide-steps {\n  display: flex;\n  flex-direction: column;\n  gap: 4px;\n  font-size: 12px;\n  color: var(--xxt-sub-text);\n  line-height: 1.5;\n}\n.ios-qq-bar {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 10px;\n  padding: 9px 11px;\n  border-radius: 11px;\n  background: var(--xxt-badge-bg);\n  border: 1px solid var(--xxt-badge-border);\n}\n.ios-qq-label {\n  font-size: 11px;\n  font-weight: 600;\n  color: var(--xxt-badge-text);\n}\n.ios-qq-num {\n  font-size: 16px;\n  font-weight: 700;\n  letter-spacing: 0.4px;\n  color: var(--xxt-text);\n  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;\n  user-select: text;\n  -webkit-user-select: text;\n}\n.ios-copy-btn {\n  padding: 7px 12px;\n  border: none;\n  border-radius: 9px;\n  background: var(--xxt-primary);\n  color: var(--xxt-primary-text);\n  font-size: 12px;\n  font-weight: 600;\n  cursor: pointer;\n  white-space: nowrap;\n}\n@media (max-width: 640px), (pointer: coarse) {\n  .ios-modal-surface input[type=\"text\"],\n  .ios-modal-surface input[type=\"password\"],\n  .ios-modal-surface input[type=\"number\"],\n  .ios-modal-surface select {\n    font-size: 16px;\n  }\n  .form-row {\n    grid-template-columns: 1fr;\n  }\n}\n";
      shadow.appendChild(style);
      const backdrop = document.createElement('div');
      backdrop.className = 'ios-backdrop';
      const surface = document.createElement('div');
      surface.className = 'ios-modal-surface';
      surface.setAttribute('data-xxt-theme', 'light');
      surface.innerHTML = "\n  <div class=\"container\">\n    <header class=\"popup-header\">\n      <h1>星答 iOS 设置</h1>\n      <small id=\"appVersion\" class=\"version-badge\">v1.2.39.1 iOS</small>\n    <button id=\"iosCloseSettings\" type=\"button\" class=\"ios-close-btn\" aria-label=\"关闭设置\">✕</button></header>\n    <section class=\"card-section compact-section ios-guide-card\">\n      <div class=\"label-row\">\n        <span class=\"section-label\">iOS 使用说明与交流群</span>\n        <span class=\"mini-hint\">Safari · API 独立版</span>\n      </div>\n      <div class=\"ios-guide-steps\">\n        <p>1. 在下方选择 17 家平台之一，填入 API Key 与模型并点「保存设置」和「测试连接」。</p>\n        <p>2. 在 Safari 打开学习通时建议点地址栏切换<strong>「请求桌面网站」</strong>，进入具体作业/考试页后浮窗自动显示。</p>\n        <p>3. 本脚本开源免费、绝不自动交卷；配置仅保存在本机油猴扩展存储中，不经过第三方服务器。</p>\n      </div>\n      <div class=\"ios-qq-bar\">\n        <div>\n          <div class=\"ios-qq-label\">学习交流 QQ 群</div>\n          <div class=\"ios-qq-num\">1105863464</div>\n        </div>\n        <button id=\"iosCopyQq\" type=\"button\" class=\"ios-copy-btn\">复制群号</button>\n      </div>\n    </section>\n\n\n    <select id=\"provider\" class=\"visually-hidden\" aria-label=\"服务方式\">\n      <option value=\"api\">API 接口</option>\n      <option value=\"chatgpt\">ChatGPT 订阅</option>\n    </select>\n    \n\n    <section id=\"apiSettings\" class=\"card-section\">\n      <div class=\"form-row\">\n        <div class=\"form-group\">\n          <label for=\"apiPlatform\">API 平台</label>\n          <select id=\"apiPlatform\"><option value=\"custom\">自定义</option></select>\n        </div>\n        <div class=\"form-group\">\n          <label for=\"apiKey\">API Key</label>\n          <input type=\"password\" id=\"apiKey\" placeholder=\"填写平台 Key\" autocomplete=\"off\" spellcheck=\"false\">\n        </div>\n      </div>\n      <p class=\"hint\" id=\"apiPlatformHint\">选择平台后填写该平台的 API Key；元宝相关模型请选择腾讯混元，或腾讯云 TokenHub。</p>\n\n      <div class=\"form-group\">\n        <div class=\"label-row\">\n          <label for=\"modelInput\">模型</label>\n          <button id=\"loadApiModels\" type=\"button\" class=\"link-btn\">获取模型列表</button>\n        </div>\n        <div class=\"model-wrapper\">\n          <input type=\"text\" id=\"modelInput\" placeholder=\"输入模型 ID\">\n          <select id=\"modelPreset\">\n            <option value=\"\">常用模型</option>\n            <option value=\"glm-4.7-flash\">glm-4.7-flash</option>\n            <option value=\"qwen-plus\">qwen-plus</option>\n            <option value=\"qwen-turbo\">qwen-turbo</option>\n            <option value=\"qwen-max\">qwen-max</option>\n          </select>\n        </div>\n      </div>\n\n      <div class=\"form-group\" id=\"apiProtocolGroup\">\n        <label for=\"apiProtocol\">接口格式</label>\n        <select id=\"apiProtocol\">\n          <option value=\"chat\">OpenAI 兼容对话</option>\n          <option value=\"responses\">OpenAI Responses</option>\n          <option value=\"anthropic\">Claude Messages</option>\n          <option value=\"gemini\">Gemini 原生接口</option>\n        </select>\n      </div>\n\n      <div class=\"form-row\">\n        <div class=\"form-group\">\n          <label for=\"apiMaxTokens\">最大输出长度 (token)</label>\n          <input type=\"number\" id=\"apiMaxTokens\" value=\"1000\" min=\"128\" max=\"32768\" step=\"1\">\n        </div>\n        <div class=\"form-group\">\n          <label for=\"baseUrl\">API 地址</label>\n          <input type=\"text\" id=\"baseUrl\" placeholder=\"https://open.bigmodel.cn/api/paas/v4\">\n        </div>\n      </div>\n      <p class=\"hint\">切换平台分别保留配置；若思考模型无正文或答案截断，可调大输出长度。</p>\n    </section>\n\n    \n\n    <section class=\"card-section compact-section\">\n      <div class=\"label-row\">\n        <span class=\"section-label\">界面配色（三端同步）</span>\n        <span id=\"uiThemeHint\" class=\"mini-hint\">随系统自动切浅色/暗夜</span>\n      </div>\n      <div id=\"uiThemePicker\" class=\"theme-segmented\" role=\"radiogroup\" aria-label=\"选择界面配色\">\n        <button type=\"button\" class=\"theme-opt\" data-theme-mode=\"auto\">◐ 跟随系统</button>\n        <button type=\"button\" class=\"theme-opt\" data-theme-mode=\"light\">☀ 浅色</button>\n        <button type=\"button\" class=\"theme-opt\" data-theme-mode=\"paper\">✿ 暖纸</button>\n        <button type=\"button\" class=\"theme-opt\" data-theme-mode=\"dark\">☾ 暗夜</button>\n      </div>\n    </section>\n\n    <section class=\"card-section compact-section\">\n      <label class=\"switch-row\">\n        <div>\n          <span class=\"switch-title\">整页批量搜题</span>\n          <p class=\"mini-hint\">先扫描整页再合并发送并按题号填答；关闭后逐题请求</p>\n        </div>\n        <input type=\"checkbox\" id=\"fastMode\" checked>\n      </label>\n      <div class=\"form-group delay-group\" id=\"delayGroup\" hidden>\n        <div class=\"label-row\">\n          <label for=\"delay\">逐题间隔</label>\n          <span class=\"mono-val\"><span id=\"delayValue\">3.0</span>s</span>\n        </div>\n        <input type=\"range\" id=\"delay\" min=\"300\" max=\"3000\" step=\"100\" value=\"3000\">\n      </div>\n    </section>\n\n    <div class=\"primary-actions\">\n      <button id=\"save\" type=\"button\">保存设置</button>\n      <button id=\"testConnection\" type=\"button\">测试连接</button>\n    </div>\n    <div id=\"status\" role=\"status\"></div>\n\n    <footer class=\"popup-footer\">\n      <span class=\"footer-note\">配置仅存本机油猴扩展 · 绝不自动交卷</span>\n      \n    </footer>\n  </div>\n  ";
      backdrop.appendChild(surface);
      const closeModal = () => {
        backdrop.hidden = true;
        void gmSet('xxt_ios_guide_seen_v1', true);
      };
      backdrop.addEventListener('click', event => {
        if (event.target === backdrop) closeModal();
      });
      shadow.appendChild(backdrop);
      (document.body || document.documentElement).appendChild(host);
      iosSettingsBackdrop = backdrop;
      if (!iosSettingsInitialized) {
        iosSettingsInitialized = true;
        void initIosSettingsModal(shadow, surface, settingsChrome, closeModal)
          .catch(error => {
            const el = shadow.getElementById('status');
            if (el) el.textContent = error.message;
          });
      }
    }
    iosSettingsBackdrop.hidden = false;
  }

  if (typeof GM_registerMenuCommand === 'function') {
    try { GM_registerMenuCommand('星答 iOS 设置与使用说明', openIosSettingsModal); } catch {}
  }

  if (isPortalPage) {
    const portalHost = document.createElement('div');
    portalHost.setAttribute('data-xxt-ios-portal-launcher', '1');
    const portalShadow = portalHost.attachShadow({ mode: 'closed' });
    const pStyle = document.createElement('style');
    pStyle.textContent = `
      :host { all: initial; }
      .pill {
        position: fixed;
        right: max(12px, env(safe-area-inset-right));
        bottom: max(18px, env(safe-area-inset-bottom));
        z-index: 2147483640;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 9px 13px;
        border-radius: 999px;
        background: rgba(37, 99, 235, 0.94);
        color: #ffffff;
        font: 600 13px/1 -apple-system, BlinkMacSystemFont, 'PingFang SC', sans-serif;
        border: 1px solid rgba(255, 255, 255, 0.25);
        box-shadow: 0 8px 24px rgba(37, 99, 235, 0.35);
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;
      }
    `;
    portalShadow.appendChild(pStyle);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pill';
    btn.textContent = '✦ 星答设置';
    btn.addEventListener('click', openIosSettingsModal);
    portalShadow.appendChild(btn);
    (document.body || document.documentElement).appendChild(portalHost);
    void gmGet('xxt_ios_guide_seen_v1').then(seen => {
      if (!seen) openIosSettingsModal();
    }).catch(() => {});
    return;
  }

  if (["https://mooc1.chaoxing.com/mooc-ans/mooc2/work/dowork*","https://mooc1-api.chaoxing.com/mooc-ans/mooc2/work/dowork*","https://mooc1-1.chaoxing.com/mooc-ans/mooc2/work/dowork*","https://mooc1-2.chaoxing.com/mooc-ans/mooc2/work/dowork*"].some(matchesRoute)) {
    injectMainScript("// MAIN-world editor synchronization. Does not submit, save, fetch or change answer-card CSS directly.\n(() => {\n  'use strict';\n  if(location.pathname!=='/mooc-ans/mooc2/work/dowork'||window.__xxtHomeworkEditor117)return;\n  window.__xxtHomeworkEditor117=true;\n  const plain=body=>{const copy=body.cloneNode(true);copy.querySelectorAll('br').forEach(n=>n.replaceWith('\\n'));return copy.textContent.replace(/\\r\\n?/g,'\\n').trim();};\n  const safeText=text=>String(text).replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',\"'\":'&#39;'}[c])).replace(/\\n/g,'<br>');\n  document.addEventListener('xxt-homework-editor-request',event=>{\n    let request;try{request=JSON.parse(event.detail);}catch{return;}\n    if(!request||!/^[-a-z0-9]{8,100}$/.test(request.nonce||''))return;\n    const result={nonce:request.nonce,ok:false};\n    try{\n      if(!['sync','set'].includes(request.action)||!/^\\d+$/.test(request.qid||''))throw Error('不支持的编辑器操作。');\n      const root=document.getElementById('question'+request.qid),card=document.getElementById('answerSheet'+request.qid);\n      if(!root?.matches('.questionLi')||!root.isConnected||!card)throw Error('找不到当前题目或答题卡。');\n      const type=root.getAttribute('typename')||root.querySelector('.colorShallow')?.textContent||'';\n      if(!/填空|简答|论述|问答/.test(type))throw Error('该题不是受支持的文字题。');\n      const typeCode=/填空/.test(type)?2:Number(root.querySelector('[name=\"answertype'+request.qid+'\"]')?.value||4);\n      if(![2,4,9,10].includes(typeCode))throw Error('当前文字题类型未适配。');\n      const fields=[...root.querySelectorAll('textarea[id]')].filter(n=>new RegExp('^(?:answerEditor'+request.qid+'\\\\d*|answer'+request.qid+')$').test(n.id));\n      if(!fields.length||fields.length>20||!Array.isArray(request.fields)||request.fields.length!==fields.length||fields.some((n,i)=>n.id!==request.fields[i]))throw Error('编辑框数量或身份已变化。');\n      const instances=Object.values(window.UE?.instants||{}),editors=[];\n      for(const field of fields){\n        const frames=[...field.parentElement.querySelectorAll('.edui-editor iframe')];\n        if(frames.length!==1||field.disabled||field.readOnly)throw Error('编辑器目标不唯一或不可写。');\n        const matches=instances.filter(e=>e&&e.body&&e.body.ownerDocument===frames[0].contentDocument);\n        if(matches.length!==1||!matches[0].isReady||typeof matches[0].sync!=='function'||typeof matches[0].fireEvent!=='function')throw Error('学习通编辑器尚未就绪。');editors.push(matches[0]);\n      }\n      if(typeof window.loadEditorAnswerd!=='function'||typeof window.answerContentChange!=='function')throw Error('学习通答题状态回调不可用。');\n      if(!Array.isArray(request.expected)||request.expected.length!==editors.length||editors.some((e,i)=>plain(e.body)!==request.expected[i]))throw Error('编辑内容已变化，未覆盖当前文字。');\n      if(request.action==='set'){\n        if(!Array.isArray(request.values)||request.values.length!==editors.length||request.values.some(v=>typeof v!=='string'||!v.trim()||v.length>40000))throw Error('答案与编辑框数量不一致。');\n        if(editors.some((e,i)=>plain(e.body)&&plain(e.body)!==request.values[i]))throw Error('编辑框已有不同内容，已保留。');\n        if(editors.some(e=>typeof e.setContent!=='function'))throw Error('编辑器不支持写入。');\n        for(let i=0;i<editors.length;i++)editors[i].setContent(safeText(request.values[i]));\n      }\n      for(const editor of editors){editor.sync();editor.fireEvent('contentChange');}\n      window.loadEditorAnswerd(request.qid,typeCode);window.answerContentChange();\n      const values=editors.map(e=>plain(e.body)),stored=fields.map(field=>{const t=document.createElement('template');t.innerHTML=field.value;return plain(t.content);});\n      if(values.some((v,i)=>v!==stored[i]))throw Error('编辑器与提交字段不同步。');\n      const complete=values.every(Boolean);if(complete&&!card.classList.contains('active'))throw Error('文字已写入，但答题卡尚未确认。');\n      if(request.action==='set'&&values.some((v,i)=>v!==request.values[i]))throw Error('编辑器没有保留完整答案。');\n      Object.assign(result,{ok:true,complete,cardActive:card.classList.contains('active'),values});\n    }catch(error){result.error=error.message||'编辑器同步失败。';}\n    document.dispatchEvent(new CustomEvent('xxt-homework-editor-response',{detail:JSON.stringify(result)}));\n  });\n  document.documentElement.setAttribute('data-xxt-homework-editor-bridge','1.2.17');\n})();\n");
  }
if (["https://mooc1.chaoxing.com/exam-ans/mooc2/exam/preview*","https://mooc1-1.chaoxing.com/exam-ans/mooc2/exam/preview*","https://mooc1-2.chaoxing.com/exam-ans/mooc2/exam/preview*"].some(matchesRoute)) {
    injectMainScript("// Observe the site's own temporary-save callback. Never sends requests or submits an exam.\n(() => {\n  'use strict';\n  if (location.pathname !== '/exam-ans/mooc2/exam/preview') return;\n  const FLAG = '__xxtSaveObserved125';\n  let serial = 0;\n  function publishBusy() {\n    window.document?.documentElement?.setAttribute('data-xxt-exam-save-busy', window.submitOnce === true ? '1' : '0');\n  }\n  function install() {\n    try {\n      const original = window.submitForm;\n      if (typeof original !== 'function') return;\n      if (!original[FLAG]) {\n        function observed(tempSave, questionWrap, callback, ...rest) {\n          const element = questionWrap?.nodeType === 1 ? questionWrap : questionWrap?.[0];\n          const qid = element?.id?.match(/^sigleQuestionDiv_(\\d+)$/)?.[1];\n          const fields = qid && element.querySelectorAll(`[name=\"answer${qid}\"], [name=\"answers${qid}\"]`);\n          const field = fields?.length === 1 ? fields[0] : null;\n          if (tempSave !== true || !qid || !field) {\n            try { return original.call(this, tempSave, questionWrap, callback, ...rest); }\n            finally { publishBusy(); queueMicrotask(publishBusy); }\n          }\n          let requestedAnswer = field.value;\n          const observedCallback = function (...args) {\n            // The page calls this only from its successful temporary-save handler.\n            if (element.isConnected && field.value === requestedAnswer) {\n              element.setAttribute('data-xxt-exam-saved-answer', requestedAnswer);\n              element.setAttribute('data-xxt-exam-save-seq', String(++serial));\n            }\n            try { if (typeof callback === 'function') return callback.apply(this, args); }\n            finally { publishBusy(); queueMicrotask(publishBusy); }\n          };\n          try {\n            const result = original.call(this, tempSave, questionWrap, observedCallback, ...rest);\n            requestedAnswer = field.value;\n            return result;\n          } finally { publishBusy(); queueMicrotask(publishBusy); }\n        }\n        Object.defineProperty(observed, FLAG, {value: true});\n        window.submitForm = observed;\n      }\n      document.documentElement?.setAttribute('data-xxt-exam-save-observer', '1.2.5');\n      publishBusy();\n    } catch { /* Missing/changed page implementation: content script fails closed. */ }\n  }\n  install();\n  const timer = setInterval(install, 50);\n  window.addEventListener('pagehide', () => clearInterval(timer), {once: true});\n})();\n");
  }
  gmAddStyle("/* content.css - 统一四套主题视觉系统（浅色毛玻璃 / 暖纸护眼 / 石墨暗夜） */\n\n/* ==================== 主题色值变量（仅作用于插件容器，绝不污染原页面） ==================== */\n\n.questionLi button.xxt-homework-correct {\n  display: inline-flex;\n  align-items: center;\n  margin: 10px 0 0;\n  padding: 5px 12px;\n  border: 1px solid #bfdbfe;\n  border-radius: 16px;\n  background: #eff6ff;\n  color: #1d4ed8;\n  font: 500 13px/18px system-ui, sans-serif;\n  cursor: pointer;\n}\n.questionLi button.xxt-homework-correct:is(:hover, :focus-visible) {\n  background: #1d4ed8;\n  color: white;\n}\n\n#xxt-float,\n#xxt-answer-panel,\n#xxt-correction-review,\n#xxt-correction-entry {\n  --xxt-bg: rgba(255, 255, 255, 0.94);\n  --xxt-surface: #f8fafc;\n  --xxt-sub-bg: #f1f5f9;\n  --xxt-sub-hover: #e2e8f0;\n  --xxt-border: #e2e8f0;\n  --xxt-input-bg: #ffffff;\n  --xxt-input-border: #cbd5e1;\n  --xxt-text: #0f172a;\n  --xxt-sub-text: #334155;\n  --xxt-muted: #64748b;\n  --xxt-primary: #2563eb;\n  --xxt-primary-hover: #1d4ed8;\n  --xxt-primary-text: #ffffff;\n  --xxt-badge-bg: #eff6ff;\n  --xxt-badge-text: #1d4ed8;\n  --xxt-badge-border: #bfdbfe;\n  --xxt-ok: #059669;\n  --xxt-warn: #d97706;\n  --xxt-danger: #ef4444;\n  --xxt-danger-hover: #dc2626;\n  --xxt-shadow: 0 14px 34px -10px rgba(15, 23, 42, 0.18), 0 2px 8px rgba(15, 23, 42, 0.06);\n  --xxt-blur: blur(14px);\n  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif;\n  box-sizing: border-box;\n}\n\n#xxt-float[data-xxt-theme=\"paper\"],\n#xxt-answer-panel[data-xxt-theme=\"paper\"],\n#xxt-correction-review[data-xxt-theme=\"paper\"],\n#xxt-correction-entry[data-xxt-theme=\"paper\"] {\n  --xxt-bg: rgba(250, 250, 247, 0.96);\n  --xxt-surface: #f5f5f4;\n  --xxt-sub-bg: #f3f2ee;\n  --xxt-sub-hover: #e7e5e4;\n  --xxt-border: #e7e5e4;\n  --xxt-input-bg: #ffffff;\n  --xxt-input-border: #d6d3d1;\n  --xxt-text: #1c1917;\n  --xxt-sub-text: #44403c;\n  --xxt-muted: #78716c;\n  --xxt-primary: #059669;\n  --xxt-primary-hover: #047857;\n  --xxt-primary-text: #ffffff;\n  --xxt-badge-bg: #ecfdf5;\n  --xxt-badge-text: #047857;\n  --xxt-badge-border: #a7f3d0;\n  --xxt-ok: #059669;\n  --xxt-warn: #d97706;\n  --xxt-danger: #dc2626;\n  --xxt-danger-hover: #b91c1c;\n  --xxt-shadow: 0 14px 30px -10px rgba(28, 25, 23, 0.16), 0 2px 6px rgba(28, 25, 23, 0.06);\n}\n\n#xxt-float[data-xxt-theme=\"dark\"],\n#xxt-answer-panel[data-xxt-theme=\"dark\"],\n#xxt-correction-review[data-xxt-theme=\"dark\"],\n#xxt-correction-entry[data-xxt-theme=\"dark\"] {\n  color-scheme: dark;\n  --xxt-bg: rgba(24, 24, 27, 0.95);\n  --xxt-surface: #09090b;\n  --xxt-sub-bg: #27272a;\n  --xxt-sub-hover: #3f3f46;\n  --xxt-border: #3f3f46;\n  --xxt-input-bg: #09090b;\n  --xxt-input-border: #3f3f46;\n  --xxt-text: #f4f4f5;\n  --xxt-sub-text: #e4e4e7;\n  --xxt-muted: #a1a1aa;\n  --xxt-primary: #3b82f6;\n  --xxt-primary-hover: #2563eb;\n  --xxt-primary-text: #ffffff;\n  --xxt-badge-bg: rgba(59, 130, 246, 0.16);\n  --xxt-badge-text: #93c5fd;\n  --xxt-badge-border: rgba(59, 130, 246, 0.35);\n  --xxt-ok: #34d399;\n  --xxt-warn: #fbbf24;\n  --xxt-danger: #ef4444;\n  --xxt-danger-hover: #dc2626;\n  --xxt-shadow: 0 18px 38px -10px rgba(0, 0, 0, 0.55);\n}\n\n#xxt-float *,\n#xxt-answer-panel *,\n#xxt-correction-review * {\n  box-sizing: border-box;\n}\n\n/* ==================== 题目页浮动面板 ==================== */\n\n#xxt-float {\n  position: fixed;\n  right: 20px;\n  bottom: 20px;\n  width: 288px;\n  background: var(--xxt-bg);\n  backdrop-filter: var(--xxt-blur);\n  -webkit-backdrop-filter: var(--xxt-blur);\n  border: 1px solid var(--xxt-border);\n  border-radius: 16px;\n  box-shadow: var(--xxt-shadow);\n  z-index: 999999;\n  font-size: 12px;\n  line-height: 1.4;\n  color: var(--xxt-text);\n  overflow: hidden;\n  user-select: none;\n  transition: width 0.2s ease, border-radius 0.2s ease, background 0.2s ease, border-color 0.2s ease;\n}\n\n#xxt-float.xxt-minimized {\n  width: auto;\n  border-radius: 999px;\n}\n\n#xxt-float-header {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n  gap: 8px;\n  padding: 10px 13px;\n  border-bottom: 1px solid var(--xxt-border);\n  cursor: move;\n}\n\n#xxt-float.xxt-minimized #xxt-float-header {\n  padding: 8px 14px;\n  border-bottom: none;\n}\n\n.xxt-header-left,\n.xxt-header-right {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  min-width: 0;\n}\n\n.xxt-status-dot {\n  width: 8px;\n  height: 8px;\n  border-radius: 999px;\n  background: var(--xxt-ok);\n  flex-shrink: 0;\n}\n\n.xxt-status-dot.running {\n  background: var(--xxt-warn);\n  box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.22);\n}\n\n#xxt-float-title {\n  font-weight: 600;\n  font-size: 12.5px;\n  color: var(--xxt-text);\n  display: inline-flex;\n  align-items: center;\n  white-space: nowrap;\n}\n\n.xxt-title-sep {\n  opacity: 0;\n  width: 5px;\n  display: inline-block;\n  overflow: hidden;\n}\n\n.xxt-mode-badge {\n  display: inline-flex;\n  align-items: center;\n  padding: 1px 6px;\n  border-radius: 6px;\n  font-size: 11px;\n  font-weight: 500;\n  background: var(--xxt-badge-bg);\n  color: var(--xxt-badge-text);\n  border: 1px solid var(--xxt-badge-border);\n}\n\n.xxt-capsule-info {\n  display: none;\n  font-size: 11.5px;\n  color: var(--xxt-muted);\n  white-space: nowrap;\n}\n\n#xxt-float.xxt-minimized .xxt-capsule-info:not(:empty) {\n  display: inline;\n}\n\n#xxt-float.xxt-minimized .xxt-mode-badge,\n#xxt-float.xxt-minimized #xxt-float-theme {\n  display: none;\n}\n\n.xxt-theme-pill {\n  padding: 2px 7px;\n  border-radius: 7px;\n  border: 1px solid var(--xxt-border);\n  background: var(--xxt-sub-bg);\n  color: var(--xxt-sub-text);\n  font-size: 11px;\n  line-height: 1.4;\n  cursor: pointer;\n  white-space: nowrap;\n  transition: background 0.15s ease;\n}\n\n.xxt-theme-pill:hover {\n  background: var(--xxt-sub-hover);\n}\n\n#xxt-float-toggle {\n  min-width: 24px;\n  height: 24px;\n  padding: 0 6px;\n  border: none;\n  border-radius: 7px;\n  background: transparent;\n  color: var(--xxt-muted);\n  font-size: 12px;\n  cursor: pointer;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  transition: background 0.15s ease, color 0.15s ease;\n}\n\n#xxt-float-toggle:hover {\n  background: var(--xxt-sub-bg);\n  color: var(--xxt-text);\n}\n\n#xxt-float-body {\n  padding: 12px 13px 13px;\n}\n\n.xxt-status-meta {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  margin-bottom: 6px;\n  font-size: 11.5px;\n}\n\n#xxt-float-status {\n  color: var(--xxt-muted);\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n\n#xxt-float-count {\n  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;\n  font-size: 11px;\n  font-weight: 600;\n  color: var(--xxt-sub-text);\n  flex-shrink: 0;\n}\n\n.xxt-progress-track {\n  height: 4px;\n  border-radius: 999px;\n  background: var(--xxt-sub-bg);\n  overflow: hidden;\n  margin-bottom: 10px;\n}\n\n#xxt-float-progress-bar {\n  height: 100%;\n  width: 100%;\n  border-radius: 999px;\n  background: var(--xxt-ok);\n  opacity: 0.35;\n  transition: width 0.25s ease, background 0.2s ease, opacity 0.2s ease;\n}\n\n#xxt-float-progress-bar.active {\n  background: var(--xxt-primary);\n  opacity: 1;\n}\n\n/* ==================== 按钮区 ==================== */\n\n#xxt-float-actions {\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n  margin-bottom: 9px;\n}\n\n.xxt-btn-hero {\n  width: 100%;\n  padding: 10px 12px;\n  border: none;\n  border-radius: 11px;\n  background: var(--xxt-primary);\n  color: var(--xxt-primary-text);\n  font-size: 13px;\n  font-weight: 600;\n  letter-spacing: 0.3px;\n  cursor: pointer;\n  transition: background 0.15s ease, opacity 0.15s ease, transform 0.1s ease;\n}\n\n.xxt-btn-hero:hover:not(:disabled) {\n  background: var(--xxt-primary-hover);\n}\n\n.xxt-btn-hero.running {\n  background: var(--xxt-danger);\n}\n\n.xxt-btn-hero.running:hover:not(:disabled) {\n  background: var(--xxt-danger-hover);\n}\n\n.xxt-btn-hero:disabled {\n  opacity: 0.6;\n  cursor: wait;\n}\n\n.xxt-tools-area {\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n}\n\n.xxt-tools-area.xxt-collapsed {\n  display: none;\n}\n\n.xxt-tools-grid {\n  display: grid;\n  grid-template-columns: 1fr 1fr;\n  gap: 6px;\n}\n\n.xxt-btn {\n  padding: 7px 8px;\n  border-radius: 9px;\n  border: 1px solid var(--xxt-border);\n  background: var(--xxt-sub-bg);\n  color: var(--xxt-sub-text);\n  font-size: 11.5px;\n  font-weight: 500;\n  cursor: pointer;\n  text-align: center;\n  transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;\n}\n\n.xxt-btn:hover:not(:disabled) {\n  background: var(--xxt-sub-hover);\n  color: var(--xxt-text);\n}\n\n.xxt-btn.running {\n  background: var(--xxt-danger);\n  border-color: var(--xxt-danger);\n  color: #ffffff;\n}\n\n.xxt-btn-clear:hover:not(:disabled) {\n  border-color: var(--xxt-danger);\n  color: var(--xxt-danger);\n}\n\n.xxt-btn-reuse {\n  width: 100%;\n  background: var(--xxt-badge-bg);\n  border-color: var(--xxt-badge-border);\n  color: var(--xxt-badge-text);\n}\n\n.xxt-btn-reuse:hover:not(:disabled) {\n  opacity: 0.9;\n}\n\n.xxt-bottom-row {\n  display: flex;\n  gap: 6px;\n  align-items: stretch;\n}\n\n.xxt-answer-split {\n  flex: 1;\n  display: flex;\n  border-radius: 10px;\n  border: 1px solid var(--xxt-border);\n  background: var(--xxt-sub-bg);\n  overflow: hidden;\n}\n\n.xxt-split-main,\n.xxt-split-edit {\n  border: none;\n  background: transparent;\n  color: var(--xxt-sub-text);\n  font-size: 12px;\n  font-weight: 500;\n  padding: 8px 10px;\n  cursor: pointer;\n  transition: background 0.15s ease, color 0.15s ease;\n}\n\n.xxt-split-main {\n  flex: 1;\n  text-align: center;\n}\n\n.xxt-split-edit {\n  border-left: 1px solid var(--xxt-border);\n  padding: 8px 11px;\n  font-size: 11.5px;\n  color: var(--xxt-muted);\n}\n\n.xxt-split-main:hover,\n.xxt-split-edit:hover {\n  background: var(--xxt-sub-hover);\n  color: var(--xxt-text);\n}\n\n.xxt-btn-answer-full {\n  flex: 1;\n  padding: 8px 10px;\n  border-radius: 10px;\n  font-size: 12px;\n}\n\n.xxt-icon-toggle {\n  width: 36px;\n  border-radius: 10px;\n  border: 1px solid var(--xxt-border);\n  background: var(--xxt-sub-bg);\n  color: var(--xxt-sub-text);\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  cursor: pointer;\n  transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;\n}\n\n.xxt-icon-toggle:hover {\n  background: var(--xxt-sub-hover);\n}\n\n.xxt-icon-toggle.xxt-expanded {\n  background: var(--xxt-badge-bg);\n  border-color: var(--xxt-badge-border);\n  color: var(--xxt-badge-text);\n}\n\n.xxt-icon-toggle svg {\n  transition: transform 0.18s ease;\n}\n\n.xxt-icon-toggle.xxt-expanded svg {\n  transform: rotate(180deg);\n}\n\n/* ==================== 单行可折叠日志 ==================== */\n\n#xxt-float-log-wrap {\n  border-radius: 10px;\n  background: var(--xxt-surface);\n  border: 1px solid var(--xxt-border);\n  overflow: hidden;\n}\n\n#xxt-float-log-toggle {\n  width: 100%;\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  padding: 6px 10px;\n  border: none;\n  background: transparent;\n  color: var(--xxt-muted);\n  font-size: 11px;\n  cursor: pointer;\n  text-align: left;\n}\n\n#xxt-float-log-toggle:hover {\n  color: var(--xxt-text);\n}\n\n#xxt-float-log-latest {\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n  flex: 1;\n  min-width: 0;\n}\n\n#xxt-float-log-label {\n  flex-shrink: 0;\n  font-weight: 500;\n}\n\n#xxt-float-log {\n  display: none;\n  max-height: 170px;\n  overflow-y: auto;\n  padding: 6px 10px 8px;\n  border-top: 1px solid var(--xxt-border);\n  font-size: 11px;\n  color: var(--xxt-muted);\n  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;\n}\n\n#xxt-float-log-wrap.xxt-log-open #xxt-float-log {\n  display: block;\n}\n\n#xxt-float-log div {\n  padding: 2px 0;\n  line-height: 1.45;\n  word-break: break-all;\n}\n\n#xxt-float-log::-webkit-scrollbar,\n.xxt-ap-list::-webkit-scrollbar,\n#xxt-correction-review::-webkit-scrollbar {\n  width: 5px;\n}\n\n#xxt-float-log::-webkit-scrollbar-thumb,\n.xxt-ap-list::-webkit-scrollbar-thumb,\n#xxt-correction-review::-webkit-scrollbar-thumb {\n  background: var(--xxt-border);\n  border-radius: 999px;\n}\n\n/* ==================== 题目旁标签 ==================== */\n\n.xxt-answer-tag {\n  margin: 8px 0;\n  padding: 8px 12px;\n  background: rgba(16, 185, 129, 0.1);\n  border-left: 3px solid #10b981;\n  border-radius: 6px;\n  font-size: 13px;\n  color: #1e293b;\n  line-height: 1.6;\n}\n\n.xxt-answer-tag strong {\n  color: #059669;\n  font-size: 13.5px;\n}\n\n.xxt-debug-tag {\n  margin: 4px 0;\n  padding: 6px 10px;\n  background: rgba(37, 99, 235, 0.08);\n  border-left: 3px solid #2563eb;\n  border-radius: 6px;\n  font-size: 12px;\n  color: #1e40af;\n}\n\n.xxt-ocr-tag {\n  margin: 8px 0;\n  padding: 8px 12px;\n  background: rgba(239, 68, 68, 0.08);\n  border-left: 3px solid #ef4444;\n  border-radius: 6px;\n  font-size: 13px;\n  color: #1e293b;\n  line-height: 1.6;\n}\n\n/* ==================== 右侧「答案与纠正」侧边栏 ==================== */\n\n#xxt-answer-panel {\n  position: fixed;\n  top: 0;\n  right: -420px;\n  width: 400px;\n  height: 100vh;\n  background: var(--xxt-bg);\n  backdrop-filter: var(--xxt-blur);\n  -webkit-backdrop-filter: var(--xxt-blur);\n  border-left: 1px solid var(--xxt-border);\n  z-index: 999998;\n  color: var(--xxt-text);\n  display: flex;\n  flex-direction: column;\n  transition: right 0.25s ease;\n  box-shadow: var(--xxt-shadow);\n  font-size: 12.5px;\n}\n\n#xxt-answer-panel.open {\n  right: 0;\n}\n\n.xxt-ap-header {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n  padding: 13px 16px;\n  border-bottom: 1px solid var(--xxt-border);\n  font-size: 13.5px;\n  font-weight: 600;\n  color: var(--xxt-text);\n  flex-shrink: 0;\n}\n\n.xxt-ap-header button {\n  width: 28px;\n  height: 28px;\n  border-radius: 8px;\n  background: transparent;\n  border: none;\n  color: var(--xxt-muted);\n  font-size: 18px;\n  cursor: pointer;\n}\n\n.xxt-ap-header button:hover {\n  background: var(--xxt-sub-bg);\n  color: var(--xxt-text);\n}\n\n.xxt-ap-audit-summary {\n  margin: 10px 14px 0;\n  padding: 8px 10px;\n  border-radius: 9px;\n  background: var(--xxt-badge-bg);\n  border: 1px solid var(--xxt-badge-border);\n  color: var(--xxt-badge-text);\n  font-size: 11.5px;\n  line-height: 1.5;\n}\n\n.xxt-ap-empty {\n  text-align: center;\n  padding: 60px 16px;\n  color: var(--xxt-muted);\n  font-size: 13px;\n}\n\n.xxt-ap-list {\n  flex: 1;\n  overflow-y: auto;\n  padding: 12px 14px;\n}\n\n.xxt-ap-item {\n  padding: 10px 12px;\n  margin-bottom: 9px;\n  background: var(--xxt-surface);\n  border: 1px solid var(--xxt-border);\n  border-left: 3px solid var(--xxt-border);\n  border-radius: 10px;\n}\n\n.xxt-ap-item.has-answer {\n  border-left-color: var(--xxt-ok);\n}\n\n.xxt-ap-item.no-answer {\n  opacity: 0.78;\n}\n\n.xxt-ap-num {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 6px;\n  font-size: 11.5px;\n  color: var(--xxt-muted);\n  margin-bottom: 4px;\n}\n\n.xxt-ap-type {\n  color: var(--xxt-primary);\n  font-weight: 500;\n}\n\n.xxt-ap-source {\n  padding: 1px 6px;\n  border-radius: 5px;\n  font-size: 10.5px;\n  background: var(--xxt-badge-bg);\n  color: var(--xxt-badge-text);\n  border: 1px solid var(--xxt-badge-border);\n}\n\n.xxt-ap-title {\n  font-size: 12px;\n  color: var(--xxt-sub-text);\n  margin-bottom: 5px;\n  line-height: 1.45;\n}\n\n.xxt-ap-audit-msg {\n  font-size: 11px;\n  color: var(--xxt-muted);\n  margin-bottom: 4px;\n}\n\n.xxt-ap-answer b {\n  color: var(--xxt-ok);\n  font-size: 13.5px;\n}\n\n.xxt-ap-pending {\n  color: var(--xxt-muted);\n  font-style: italic;\n}\n\n#xxt-answer-panel details {\n  margin-top: 7px;\n  padding-top: 6px;\n  border-top: 1px dashed var(--xxt-border);\n  font-size: 12px;\n}\n\n#xxt-answer-panel summary {\n  cursor: pointer;\n  color: var(--xxt-muted);\n  font-weight: 500;\n}\n\n.xxt-ap-opts {\n  margin-top: 6px;\n  color: var(--xxt-sub-text);\n  line-height: 1.5;\n}\n\n#xxt-answer-panel textarea {\n  width: 100%;\n  min-height: 60px;\n  margin: 6px 0;\n  padding: 7px 9px;\n  border-radius: 8px;\n  border: 1px solid var(--xxt-input-border);\n  background: var(--xxt-input-bg);\n  color: var(--xxt-text);\n  font-size: 12px;\n  outline: none;\n}\n\n.xxt-ap-corr-actions {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 6px;\n}\n\n#xxt-answer-panel details button {\n  padding: 6px 10px;\n  border-radius: 7px;\n  border: none;\n  background: var(--xxt-primary);\n  color: var(--xxt-primary-text);\n  font-size: 11.5px;\n  font-weight: 500;\n  cursor: pointer;\n}\n\n#xxt-answer-panel details button.xxt-btn-danger-ghost {\n  background: var(--xxt-sub-bg);\n  color: var(--xxt-danger);\n  border: 1px solid var(--xxt-border);\n}\n\n.xxt-correction-hint,\n#xxt-correction-status {\n  margin: 6px 14px;\n  font-size: 11.5px;\n  color: var(--xxt-muted);\n  line-height: 1.5;\n}\n\n#xxt-ap-clear-cache {\n  margin: 8px 14px 14px;\n  padding: 9px;\n  background: var(--xxt-sub-bg);\n  border: 1px solid var(--xxt-border);\n  border-radius: 10px;\n  color: var(--xxt-danger);\n  font-size: 12px;\n  font-weight: 500;\n  cursor: pointer;\n  flex-shrink: 0;\n  transition: background 0.15s ease;\n}\n\n#xxt-ap-clear-cache:hover {\n  background: var(--xxt-sub-hover);\n}\n\n/* ==================== 成绩详情页纠错面板（与浮窗视觉统一） ==================== */\n\n#xxt-correction-entry {\n  position: fixed;\n  right: 20px;\n  top: 26px;\n  z-index: 2147483600;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 7px;\n  padding: 7px 16px 7px 10px;\n  border-radius: 999px;\n  border: 1.5px solid rgba(37, 99, 235, 0.34);\n  background: rgba(255, 255, 255, 0.94);\n  backdrop-filter: blur(14px);\n  -webkit-backdrop-filter: blur(14px);\n  color: #1d4ed8;\n  box-shadow: 0 8px 22px -8px rgba(37, 99, 235, 0.28), 0 2px 6px rgba(15, 23, 42, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.95);\n  cursor: pointer;\n  appearance: none;\n  -webkit-appearance: none;\n  outline: none;\n  text-decoration: none;\n  text-shadow: none;\n  font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'PingFang SC', 'HarmonyOS Sans SC', 'Microsoft YaHei UI', 'Microsoft YaHei', sans-serif !important;\n  font-size: 13px !important;\n  font-weight: 600 !important;\n  line-height: 1.2 !important;\n  letter-spacing: 0.6px;\n  -webkit-font-smoothing: antialiased;\n  text-rendering: optimizeLegibility;\n  transition: background 0.18s ease, border-color 0.18s ease, color 0.18s ease, box-shadow 0.18s ease, transform 0.12s ease;\n}\n\n#xxt-correction-entry .xxt-entry-icon {\n  width: 20px;\n  height: 20px;\n  border-radius: 999px;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  background: rgba(37, 99, 235, 0.12);\n  color: #2563eb;\n  flex-shrink: 0;\n  transition: background 0.18s ease, color 0.18s ease;\n}\n\n#xxt-correction-entry .xxt-entry-label {\n  display: inline-block;\n  line-height: 1.2;\n}\n\n#xxt-correction-entry:hover {\n  border-color: rgba(37, 99, 235, 0.62);\n  background: #ffffff;\n  box-shadow: 0 10px 24px -8px rgba(37, 99, 235, 0.36), 0 3px 8px rgba(15, 23, 42, 0.08), inset 0 1px 0 #ffffff;\n  transform: translateY(-1px);\n}\n\n#xxt-correction-entry:active {\n  transform: translateY(0);\n}\n\n#xxt-correction-entry[aria-expanded=\"true\"] {\n  background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);\n  border-color: rgba(29, 78, 216, 0.88);\n  color: #ffffff;\n  box-shadow: 0 10px 24px -8px rgba(37, 99, 235, 0.52), 0 2px 6px rgba(15, 23, 42, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.25);\n}\n\n#xxt-correction-entry[aria-expanded=\"true\"] .xxt-entry-icon {\n  background: rgba(255, 255, 255, 0.2);\n  color: #ffffff;\n}\n\n#xxt-correction-entry[data-xxt-theme=\"paper\"] {\n  background: rgba(250, 250, 247, 0.96);\n  border-color: rgba(5, 150, 105, 0.36);\n  color: #047857;\n  box-shadow: 0 8px 20px -8px rgba(5, 150, 105, 0.24), 0 2px 6px rgba(28, 25, 23, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.9);\n}\n\n#xxt-correction-entry[data-xxt-theme=\"paper\"] .xxt-entry-icon {\n  background: rgba(5, 150, 105, 0.12);\n  color: #059669;\n}\n\n#xxt-correction-entry[data-xxt-theme=\"paper\"]:hover {\n  border-color: rgba(5, 150, 105, 0.64);\n  background: #fafaf7;\n}\n\n#xxt-correction-entry[data-xxt-theme=\"paper\"][aria-expanded=\"true\"] {\n  background: linear-gradient(135deg, #059669 0%, #047857 100%);\n  border-color: rgba(4, 120, 87, 0.88);\n  color: #ffffff;\n  box-shadow: 0 10px 24px -8px rgba(5, 150, 105, 0.48), inset 0 1px 0 rgba(255, 255, 255, 0.22);\n}\n\n#xxt-correction-entry[data-xxt-theme=\"paper\"][aria-expanded=\"true\"] .xxt-entry-icon {\n  background: rgba(255, 255, 255, 0.2);\n  color: #ffffff;\n}\n\n#xxt-correction-entry[data-xxt-theme=\"dark\"] {\n  background: rgba(24, 24, 27, 0.94);\n  border-color: rgba(96, 165, 250, 0.44);\n  color: #f4f4f5;\n  box-shadow: 0 10px 26px -8px rgba(0, 0, 0, 0.58), inset 0 1px 0 rgba(255, 255, 255, 0.08);\n}\n\n#xxt-correction-entry[data-xxt-theme=\"dark\"] .xxt-entry-icon {\n  background: rgba(59, 130, 246, 0.22);\n  color: #60a5fa;\n}\n\n#xxt-correction-entry[data-xxt-theme=\"dark\"]:hover {\n  border-color: rgba(96, 165, 250, 0.72);\n  background: #27272a;\n}\n\n#xxt-correction-entry[data-xxt-theme=\"dark\"][aria-expanded=\"true\"] {\n  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);\n  border-color: rgba(96, 165, 250, 0.65);\n  color: #ffffff;\n  box-shadow: 0 10px 26px -8px rgba(37, 99, 235, 0.58), inset 0 1px 0 rgba(255, 255, 255, 0.22);\n}\n\n#xxt-correction-entry[data-xxt-theme=\"dark\"][aria-expanded=\"true\"] .xxt-entry-icon {\n  background: rgba(255, 255, 255, 0.22);\n  color: #ffffff;\n}\n\n#xxt-correction-review[hidden] {\n  display: none !important;\n}\n\n#xxt-correction-review {\n  display: block;\n  --xxt-bg: #fff;\n  position: fixed;\n  right: 20px;\n  top: 74px;\n  z-index: 2147483600;\n  width: min(388px, calc(100vw - 40px));\n  max-height: min(82vh, calc(100dvh - 88px));\n  overflow: auto;\n  overscroll-behavior: contain;\n  text-align: left;\n  background: var(--xxt-bg, #fff);\n  backdrop-filter: var(--xxt-blur);\n  -webkit-backdrop-filter: var(--xxt-blur);\n  color: var(--xxt-text);\n  border: 1px solid var(--xxt-border);\n  border-radius: 16px;\n  box-shadow: var(--xxt-shadow);\n  font-size: 12.5px;\n  line-height: 1.5;\n  -webkit-font-smoothing: antialiased;\n}\n\n#xxt-correction-review[data-xxt-theme=\"paper\"] { --xxt-bg: #fafaf7; }\n#xxt-correction-review[data-xxt-theme=\"dark\"] { --xxt-bg: #18181b; }\n\n#xxt-correction-review button,\n#xxt-correction-review input,\n#xxt-correction-review select {\n  font-family: inherit;\n  box-sizing: border-box;\n}\n\n.xxt-review-intro {\n  margin: 0;\n  padding: 7px 10px;\n  border-radius: 9px;\n  background: var(--xxt-badge-bg);\n  color: var(--xxt-badge-text);\n  border: 1px solid var(--xxt-badge-border);\n  font-size: 11.5px;\n  line-height: 1.5;\n}\n\n.xxt-review-header {\n  position: sticky;\n  top: 0;\n  z-index: 2;\n  background: var(--xxt-bg);\n  display: flex;\n  flex-wrap: wrap;\n  white-space: nowrap;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  padding: 11px 14px;\n  border-bottom: 1px solid var(--xxt-border);\n}\n\n.xxt-review-title-wrap {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n}\n\n.xxt-review-header h3 {\n  margin: 0;\n  font-size: 13.5px;\n  font-weight: 600;\n  color: var(--xxt-text);\n}\n\n.xxt-review-ver {\n  padding: 1px 6px;\n  border-radius: 6px;\n  font-size: 10.5px;\n  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;\n  background: var(--xxt-badge-bg);\n  color: var(--xxt-badge-text);\n  border: 1px solid var(--xxt-badge-border);\n}\n\n.xxt-review-head-actions {\n  display: flex;\n  align-items: center;\n  gap: 4px;\n}\n\n.xxt-review-head-btn {\n  padding: 3px 7px;\n  border: none;\n  border-radius: 7px;\n  background: transparent;\n  color: var(--xxt-muted);\n  font-size: 11.5px;\n  cursor: pointer;\n}\n\n.xxt-review-head-btn:hover {\n  background: var(--xxt-sub-bg);\n  color: var(--xxt-text);\n}\n\n.xxt-review-body {\n  min-width: 0;\n  overflow-wrap: anywhere;\n  padding: 12px 14px 14px;\n  display: flex;\n  flex-direction: column;\n  gap: 9px;\n}\n\n.xxt-review-stats {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  gap: 8px;\n}\n\n.xxt-stat-card {\n  padding: 8px 6px;\n  border-radius: 10px;\n  background: var(--xxt-surface);\n  border: 1px solid var(--xxt-border);\n  text-align: center;\n}\n\n.xxt-stat-card strong {\n  display: block;\n  font-size: 15px;\n  font-weight: 700;\n  color: var(--xxt-ok);\n  line-height: 1.3;\n}\n\n.xxt-stat-card.xxt-stat-warn strong {\n  color: var(--xxt-warn);\n}\n\n.xxt-stat-card:last-child strong {\n  color: var(--xxt-text);\n}\n\n.xxt-stat-card span {\n  font-size: 11px;\n  color: var(--xxt-muted);\n}\n\n.xxt-review-meta,\n.xxt-review-note,\n.xxt-review-foot {\n  margin: 0;\n  font-size: 11.5px;\n  color: var(--xxt-muted);\n  line-height: 1.55;\n}\n\n#xxt-review-saved {\n  white-space: pre-line;\n  padding: 6px 9px;\n  border-radius: 8px;\n  background: var(--xxt-surface);\n  border: 1px solid var(--xxt-border);\n  color: var(--xxt-sub-text);\n}\n\n.xxt-review-meta:empty,\n.xxt-review-note:empty {\n  display: none;\n}\n\n.xxt-review-sub-row {\n  display: grid;\n  grid-template-columns: 1fr 1fr;\n  gap: 7px;\n}\n\n.xxt-review-sub-row button,\n#xxt-review-suggest,\n#xxt-review-evidence button {\n  padding: 7px 10px;\n  border-radius: 9px;\n  border: 1px solid var(--xxt-border);\n  background: var(--xxt-sub-bg);\n  color: var(--xxt-sub-text);\n  font-size: 12px;\n  font-weight: 500;\n  cursor: pointer;\n  transition: background 0.15s ease;\n}\n\n.xxt-review-sub-row button:hover:not(:disabled),\n#xxt-review-suggest:hover:not(:disabled),\n#xxt-review-evidence button:hover:not(:disabled) {\n  background: var(--xxt-sub-hover);\n}\n\n.xxt-review-sub-row button[aria-expanded=\"true\"] {\n  background: var(--xxt-badge-bg);\n  color: var(--xxt-badge-text);\n  border-color: var(--xxt-badge-border);\n  font-weight: 600;\n}\n\n.xxt-review-primary,\n.xxt-review-primary-sm {\n  width: 100%;\n  padding: 9px 12px;\n  border: none;\n  border-radius: 10px;\n  background: var(--xxt-primary);\n  color: var(--xxt-primary-text);\n  font-size: 12.5px;\n  font-weight: 600;\n  cursor: pointer;\n  transition: background 0.15s ease, opacity 0.15s ease;\n}\n\n.xxt-review-primary:hover:not(:disabled),\n.xxt-review-primary-sm:hover:not(:disabled) {\n  background: var(--xxt-primary-hover);\n}\n\n.xxt-review-primary:disabled,\n.xxt-review-primary-sm:disabled,\n#xxt-correction-review button:disabled {\n  opacity: 0.55;\n  cursor: not-allowed;\n}\n\n.xxt-review-switch {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  padding: 8px 10px;\n  border-radius: 10px;\n  background: var(--xxt-surface);\n  border: 1px solid var(--xxt-border);\n  font-size: 12px;\n  color: var(--xxt-sub-text);\n  cursor: pointer;\n}\n\n.xxt-review-switch input[type=\"checkbox\"] {\n  width: 15px;\n  height: 15px;\n  accent-color: var(--xxt-primary);\n  cursor: pointer;\n}\n\n#xxt-review-wrong[hidden],\n#xxt-review-saved-list[hidden] {\n  display: none !important;\n}\n\n#xxt-review-wrong,\n#xxt-review-saved-list {\n  border-radius: 10px;\n  background: var(--xxt-surface);\n  border: 1px solid var(--xxt-border);\n  padding: 8px 10px;\n  max-height: 220px;\n  overflow-y: auto;\n}\n\n.xxt-saved-head {\n  font-size: 11.5px;\n  font-weight: 600;\n  color: var(--xxt-text);\n  padding-bottom: 6px;\n  margin-bottom: 6px;\n  border-bottom: 1px solid var(--xxt-border);\n}\n\n.xxt-saved-item {\n  padding: 6px 0;\n  border-top: 1px solid var(--xxt-border);\n}\n\n.xxt-saved-item:first-of-type {\n  border-top: none;\n  padding-top: 0;\n}\n\n.xxt-saved-top {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: 6px;\n}\n\n.xxt-saved-top b {\n  font-size: 11.5px;\n  color: var(--xxt-text);\n  line-height: 1.4;\n  flex: 1;\n  min-width: 0;\n}\n\n.xxt-saved-badge {\n  flex-shrink: 0;\n  padding: 1px 6px;\n  border-radius: 5px;\n  font-size: 10.5px;\n  font-weight: 500;\n  background: var(--xxt-badge-bg);\n  color: var(--xxt-badge-text);\n  border: 1px solid var(--xxt-badge-border);\n}\n\n.xxt-saved-badge-warn {\n  background: rgba(217, 119, 6, 0.14);\n  color: var(--xxt-warn);\n  border-color: rgba(217, 119, 6, 0.35);\n}\n\n.xxt-saved-answer {\n  margin: 3px 0 0;\n  font-size: 11.5px;\n  color: var(--xxt-ok);\n  font-weight: 600;\n}\n\n.xxt-saved-warn {\n  margin: 3px 0 0;\n  font-size: 11px;\n  color: var(--xxt-warn);\n}\n\n.xxt-saved-empty,\n.xxt-saved-more {\n  margin: 4px 0 0;\n  font-size: 11.5px;\n  color: var(--xxt-muted);\n  line-height: 1.5;\n}\n\n.xxt-review-item {\n  padding: 7px 0;\n  border-top: 1px solid var(--xxt-border);\n}\n\n.xxt-review-item:first-child {\n  border-top: none;\n  padding-top: 0;\n}\n\n.xxt-review-item b {\n  font-size: 12px;\n  color: var(--xxt-text);\n}\n\n.xxt-review-item p {\n  margin: 3px 0 0;\n  font-size: 11.5px;\n  color: var(--xxt-sub-text);\n}\n\n.xxt-review-item p.xxt-diff-expect {\n  color: var(--xxt-ok);\n  font-weight: 600;\n}\n\n.xxt-review-item p.xxt-diff-pending {\n  color: var(--xxt-warn);\n  font-weight: 500;\n}\n\n.xxt-review-item p.xxt-diff-history {\n  color: var(--xxt-muted);\n  font-size: 11px;\n}\n\n#xxt-review-evidence {\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n  max-height: 168px;\n  overflow-y: auto;\n  padding-right: 2px;\n}\n\n#xxt-review-evidence:empty {\n  display: none;\n}\n\n#xxt-review-evidence > div {\n  flex-shrink: 0;\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  padding: 6px 9px;\n  border-radius: 8px;\n  background: var(--xxt-surface);\n  border: 1px solid var(--xxt-border);\n  font-size: 11.5px;\n  color: var(--xxt-sub-text);\n}\n\n#xxt-review-evidence .xxt-ev-text {\n  flex: 1;\n  min-width: 0;\n  line-height: 1.45;\n}\n\n#xxt-review-evidence button {\n  padding: 3px 8px;\n  font-size: 11px;\n  flex-shrink: 0;\n}\n\n#xxt-review-manual {\n  border-radius: 10px;\n  background: var(--xxt-surface);\n  border: 1px solid var(--xxt-border);\n  padding: 8px 10px;\n}\n\n#xxt-review-manual summary {\n  cursor: pointer;\n  font-weight: 600;\n  color: var(--xxt-sub-text);\n}\n\n#xxt-review-manual-slot[hidden] {\n  display: none !important;\n}\n\n.xxt-review-manual-body {\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n  margin-top: 8px;\n}\n\n.xxt-manual-toolbar {\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n}\n\n.xxt-manual-tabs {\n  display: grid;\n  grid-template-columns: 1fr 1fr;\n  gap: 4px;\n  padding: 3px;\n  border-radius: 9px;\n  background: var(--xxt-sub-bg);\n  border: 1px solid var(--xxt-border);\n}\n\n.xxt-manual-tab {\n  padding: 5px 8px;\n  border: none;\n  border-radius: 6px;\n  background: transparent;\n  color: var(--xxt-muted);\n  font-size: 11.5px;\n  font-weight: 500;\n  cursor: pointer;\n  transition: background 0.15s ease, color 0.15s ease;\n}\n\n.xxt-manual-tab[aria-selected=\"true\"] {\n  background: var(--xxt-bg);\n  color: var(--xxt-text);\n  font-weight: 600;\n  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08);\n}\n\n#xxt-review-question {\n  width: 100%;\n  padding: 6px 9px;\n  border-radius: 8px;\n  border: 1px solid var(--xxt-input-border);\n  background: var(--xxt-input-bg);\n  color: var(--xxt-text);\n  font-size: 11.5px;\n  outline: none;\n}\n\n#xxt-review-question option {\n  background: var(--xxt-input-bg);\n  color: var(--xxt-text);\n}\n\n#xxt-review-manual-list {\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n  max-height: 310px;\n  overflow-y: auto;\n  padding-right: 2px;\n}\n\n.xxt-manual-card {\n  flex-shrink: 0;\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n  padding: 8px 9px;\n  border-radius: 9px;\n  background: var(--xxt-bg);\n  border: 1px solid var(--xxt-border);\n  transition: border-color 0.15s ease;\n}\n\n.xxt-manual-card-active {\n  border-color: var(--xxt-badge-border);\n  box-shadow: 0 0 0 1px var(--xxt-badge-border);\n}\n\n.xxt-manual-card-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 6px;\n}\n\n.xxt-manual-card-head b {\n  font-size: 12px;\n  color: var(--xxt-text);\n}\n\n.xxt-manual-badge {\n  flex-shrink: 0;\n  padding: 1px 6px;\n  border-radius: 5px;\n  font-size: 10.5px;\n  font-weight: 500;\n}\n\n.xxt-manual-badge-ok {\n  background: var(--xxt-badge-bg);\n  color: var(--xxt-badge-text);\n  border: 1px solid var(--xxt-badge-border);\n}\n\n.xxt-manual-badge-warn {\n  background: rgba(217, 119, 6, 0.14);\n  color: var(--xxt-warn);\n  border: 1px solid rgba(217, 119, 6, 0.35);\n}\n\n.xxt-manual-qtext,\n#xxt-review-question-text {\n  margin: 0;\n  padding: 6px 8px;\n  border-radius: 7px;\n  background: var(--xxt-surface);\n  border: 1px solid var(--xxt-border);\n  white-space: pre-wrap;\n  overflow-wrap: anywhere;\n  font-size: 11.5px;\n  color: var(--xxt-sub-text);\n  max-height: 110px;\n  overflow-y: auto;\n  line-height: 1.45;\n}\n\n.xxt-manual-qtext:empty,\n#xxt-review-question-text:empty {\n  display: none;\n}\n\n.xxt-manual-proof {\n  margin: 0;\n  font-size: 11px;\n  color: var(--xxt-warn);\n  line-height: 1.4;\n}\n\n.xxt-manual-card-row {\n  display: flex;\n  align-items: center;\n  gap: 5px;\n}\n\n#xxt-review-answer,\n.xxt-manual-inline-input {\n  flex: 1;\n  min-width: 0;\n  padding: 6px 8px;\n  border-radius: 7px;\n  border: 1px solid var(--xxt-input-border);\n  background: var(--xxt-input-bg);\n  color: var(--xxt-text);\n  font-size: 11.5px;\n  outline: none;\n}\n\n#xxt-review-answer:focus,\n.xxt-manual-inline-input:focus {\n  border-color: var(--xxt-primary);\n}\n\n#xxt-review-suggest,\n.xxt-manual-inline-suggest {\n  flex-shrink: 0;\n  padding: 6px 8px;\n  border-radius: 7px;\n  border: 1px solid var(--xxt-border);\n  background: var(--xxt-sub-bg);\n  color: var(--xxt-sub-text);\n  font-size: 11.5px;\n  font-weight: 500;\n  cursor: pointer;\n}\n\n#xxt-review-suggest:hover:not(:disabled),\n.xxt-manual-inline-suggest:hover:not(:disabled) {\n  background: var(--xxt-sub-hover);\n}\n\n.xxt-manual-card-row .xxt-review-primary-sm,\n.xxt-manual-inline-save {\n  width: auto;\n  flex-shrink: 0;\n  padding: 6px 11px;\n  border-radius: 7px;\n  font-size: 11.5px;\n}\n\n.xxt-manual-empty {\n  margin: 2px 0;\n  font-size: 11.5px;\n  color: var(--xxt-muted);\n  line-height: 1.5;\n}\n\n#xxt-review-status {\n  font-size: 11.5px;\n  color: var(--xxt-primary);\n  min-height: 0;\n}\n\n#xxt-review-status:empty {\n  display: none;\n}\n\n#xxt-float.xxt-touch-float {\n  box-sizing: border-box;\n  display: flex;\n  flex-direction: column;\n  width: var(--xxt-float-user-width, 288px);\n  height: var(--xxt-float-user-height, auto);\n  max-width: var(--xxt-float-max-width, calc(100vw - 20px));\n  max-height: var(--xxt-float-max-height, calc(100dvh - 20px));\n  transition: background 0.2s ease, border-color 0.2s ease;\n}\n\n#xxt-float.xxt-touch-float.xxt-minimized {\n  width: max-content;\n  height: auto;\n}\n\n#xxt-float.xxt-touch-float #xxt-float-header {\n  flex: 0 0 auto;\n  gap: 5px;\n  padding: 4px 8px;\n  touch-action: none;\n}\n\n#xxt-float.xxt-touch-float #xxt-float-body {\n  min-height: 0;\n  overflow: auto;\n  overscroll-behavior: contain;\n}\n\n#xxt-float.xxt-touch-float .xxt-header-left {\n  flex: 1 1 auto;\n  overflow: hidden;\n}\n\n#xxt-float.xxt-touch-float .xxt-header-right {\n  flex: 0 0 auto;\n  gap: 4px;\n}\n\n#xxt-float.xxt-touch-float #xxt-float-title {\n  display: block;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n\n#xxt-float .xxt-float-resize {\n  flex: 0 0 36px;\n  height: 36px;\n  padding: 0;\n  border: 1px solid var(--xxt-border);\n  border-radius: 8px;\n  background: var(--xxt-sub-bg);\n  color: var(--xxt-text);\n  font: inherit;\n  font-size: 19px;\n  cursor: nwse-resize;\n  touch-action: none;\n}\n\n#xxt-float.xxt-minimized .xxt-float-resize {\n  display: none;\n}\n\n@media (max-width: 640px), (pointer: coarse) {\n  #xxt-float.xxt-touch-float #xxt-float-header button {\n    min-height: 36px;\n  }\n\n  #xxt-float .xxt-btn-hero,\n  #xxt-float .xxt-btn,\n  #xxt-float .xxt-split-main,\n  #xxt-float .xxt-split-edit,\n  #xxt-float .xxt-icon-toggle,\n  #xxt-correction-review .xxt-review-primary,\n  #xxt-correction-review .xxt-review-sub-row button {\n    min-height: 38px;\n  }\n\n  #xxt-answer-panel {\n    box-sizing: border-box;\n    width: min(400px, 100vw);\n    height: 100dvh;\n    padding-block: env(safe-area-inset-top) env(safe-area-inset-bottom);\n    z-index: 2147483599;\n  }\n\n  #xxt-answer-panel .xxt-ap-list {\n    min-height: 0;\n    overscroll-behavior: contain;\n  }\n\n  #xxt-correction-entry {\n    right: max(10px, env(safe-area-inset-right));\n    top: max(10px, env(safe-area-inset-top));\n    min-height: 38px;\n  }\n\n  #xxt-correction-review {\n    --xxt-review-top: calc(max(10px, env(safe-area-inset-top)) + 46px);\n    box-sizing: border-box;\n    right: max(10px, env(safe-area-inset-right));\n    top: var(--xxt-review-top);\n    width: min(372px, calc(100vw - max(10px, env(safe-area-inset-left)) - max(10px, env(safe-area-inset-right))));\n    max-height: calc(100dvh - var(--xxt-review-top) - max(10px, env(safe-area-inset-bottom)));\n    overscroll-behavior: contain;\n  }\n\n  #xxt-correction-review .xxt-review-header {\n    position: sticky;\n    top: 0;\n    z-index: 1;\n    background: var(--xxt-bg);\n  }\n\n  #xxt-correction-review .xxt-review-sub-row {\n    grid-template-columns: repeat(2, minmax(0, 1fr));\n  }\n\n  #xxt-correction-review .xxt-manual-card-row {\n    flex-wrap: wrap;\n  }\n\n  #xxt-correction-review .xxt-manual-inline-input {\n    flex-basis: 8em;\n  }\n}\n");
  if (["https://mooc1.chaoxing.com/mooc-ans/mooc2/work/dowork*","https://mooc1-api.chaoxing.com/mooc-ans/mooc2/work/dowork*","https://mooc1-1.chaoxing.com/mooc-ans/mooc2/work/dowork*","https://mooc1-2.chaoxing.com/mooc-ans/mooc2/work/dowork*","https://mooc1.chaoxing.com/mycourse/studentstudy*","https://mooc1-1.chaoxing.com/mycourse/studentstudy*","https://mooc1-2.chaoxing.com/mycourse/studentstudy*","https://mooc1.chaoxing.com/work/dojoing*","https://mooc1-1.chaoxing.com/work/dojoing*","https://mooc1.chaoxing.com/mooc-ans/mooc2/work/doHomeWork*","https://mooc1-1.chaoxing.com/mooc-ans/mooc2/work/doHomeWork*","https://mooc1.chaoxing.com/mooc-ans/work/doHomeWorkNew*","https://mooc1-1.chaoxing.com/mooc-ans/work/doHomeWorkNew*","https://mooc1-2.chaoxing.com/mooc-ans/work/doHomeWorkNew*","https://mooc1.chaoxing.com/ananas/modules/work/*"].some(matchesRoute)) {
    /*!
 * html2canvas 1.4.1 <https://html2canvas.hertzen.com>
 * Copyright (c) 2022 Niklas von Hertzen <https://hertzen.com>
 * Released under MIT License
 */
!function(A,e){"object"==typeof exports&&"undefined"!=typeof module?module.exports=e():"function"==typeof define&&define.amd?define(e):(A="undefined"!=typeof globalThis?globalThis:A||self).html2canvas=e()}(this,function(){"use strict";
/*! *****************************************************************************
    Copyright (c) Microsoft Corporation.

    Permission to use, copy, modify, and/or distribute this software for any
    purpose with or without fee is hereby granted.

    THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
    REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY
    AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
    INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM
    LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR
    OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR
    PERFORMANCE OF THIS SOFTWARE.
    ***************************************************************************** */var r=function(A,e){return(r=Object.setPrototypeOf||{__proto__:[]}instanceof Array&&function(A,e){A.__proto__=e}||function(A,e){for(var t in e)Object.prototype.hasOwnProperty.call(e,t)&&(A[t]=e[t])})(A,e)};function A(A,e){if("function"!=typeof e&&null!==e)throw new TypeError("Class extends value "+String(e)+" is not a constructor or null");function t(){this.constructor=A}r(A,e),A.prototype=null===e?Object.create(e):(t.prototype=e.prototype,new t)}var h=function(){return(h=Object.assign||function(A){for(var e,t=1,r=arguments.length;t<r;t++)for(var B in e=arguments[t])Object.prototype.hasOwnProperty.call(e,B)&&(A[B]=e[B]);return A}).apply(this,arguments)};function a(A,s,o,i){return new(o=o||Promise)(function(t,e){function r(A){try{n(i.next(A))}catch(A){e(A)}}function B(A){try{n(i.throw(A))}catch(A){e(A)}}function n(A){var e;A.done?t(A.value):((e=A.value)instanceof o?e:new o(function(A){A(e)})).then(r,B)}n((i=i.apply(A,s||[])).next())})}function H(t,r){var B,n,s,o={label:0,sent:function(){if(1&s[0])throw s[1];return s[1]},trys:[],ops:[]},A={next:e(0),throw:e(1),return:e(2)};return"function"==typeof Symbol&&(A[Symbol.iterator]=function(){return this}),A;function e(e){return function(A){return function(e){if(B)throw new TypeError("Generator is already executing.");for(;o;)try{if(B=1,n&&(s=2&e[0]?n.return:e[0]?n.throw||((s=n.return)&&s.call(n),0):n.next)&&!(s=s.call(n,e[1])).done)return s;switch(n=0,(e=s?[2&e[0],s.value]:e)[0]){case 0:case 1:s=e;break;case 4:return o.label++,{value:e[1],done:!1};case 5:o.label++,n=e[1],e=[0];continue;case 7:e=o.ops.pop(),o.trys.pop();continue;default:if(!(s=0<(s=o.trys).length&&s[s.length-1])&&(6===e[0]||2===e[0])){o=0;continue}if(3===e[0]&&(!s||e[1]>s[0]&&e[1]<s[3])){o.label=e[1];break}if(6===e[0]&&o.label<s[1]){o.label=s[1],s=e;break}if(s&&o.label<s[2]){o.label=s[2],o.ops.push(e);break}s[2]&&o.ops.pop(),o.trys.pop();continue}e=r.call(t,o)}catch(A){e=[6,A],n=0}finally{B=s=0}if(5&e[0])throw e[1];return{value:e[0]?e[1]:void 0,done:!0}}([e,A])}}}function t(A,e,t){if(t||2===arguments.length)for(var r,B=0,n=e.length;B<n;B++)!r&&B in e||((r=r||Array.prototype.slice.call(e,0,B))[B]=e[B]);return A.concat(r||e)}var d=(B.prototype.add=function(A,e,t,r){return new B(this.left+A,this.top+e,this.width+t,this.height+r)},B.fromClientRect=function(A,e){return new B(e.left+A.windowBounds.left,e.top+A.windowBounds.top,e.width,e.height)},B.fromDOMRectList=function(A,e){e=Array.from(e).find(function(A){return 0!==A.width});return e?new B(e.left+A.windowBounds.left,e.top+A.windowBounds.top,e.width,e.height):B.EMPTY},B.EMPTY=new B(0,0,0,0),B);function B(A,e,t,r){this.left=A,this.top=e,this.width=t,this.height=r}for(var f=function(A,e){return d.fromClientRect(A,e.getBoundingClientRect())},Q=function(A){for(var e=[],t=0,r=A.length;t<r;){var B,n=A.charCodeAt(t++);55296<=n&&n<=56319&&t<r?56320==(64512&(B=A.charCodeAt(t++)))?e.push(((1023&n)<<10)+(1023&B)+65536):(e.push(n),t--):e.push(n)}return e},g=function(){for(var A=[],e=0;e<arguments.length;e++)A[e]=arguments[e];if(String.fromCodePoint)return String.fromCodePoint.apply(String,A);var t=A.length;if(!t)return"";for(var r=[],B=-1,n="";++B<t;){var s=A[B];s<=65535?r.push(s):(s-=65536,r.push(55296+(s>>10),s%1024+56320)),(B+1===t||16384<r.length)&&(n+=String.fromCharCode.apply(String,r),r.length=0)}return n},e="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/",n="undefined"==typeof Uint8Array?[]:new Uint8Array(256),s=0;s<e.length;s++)n[e.charCodeAt(s)]=s;for(var o="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/",c="undefined"==typeof Uint8Array?[]:new Uint8Array(256),i=0;i<o.length;i++)c[o.charCodeAt(i)]=i;function w(A,e,t){return A.slice?A.slice(e,t):new Uint16Array(Array.prototype.slice.call(A,e,t))}var U=(l.prototype.get=function(A){var e;if(0<=A){if(A<55296||56319<A&&A<=65535)return e=this.index[A>>5],this.data[e=(e<<2)+(31&A)];if(A<=65535)return e=this.index[2048+(A-55296>>5)],this.data[e=(e<<2)+(31&A)];if(A<this.highStart)return e=this.index[e=2080+(A>>11)],e=this.index[e+=A>>5&63],this.data[e=(e<<2)+(31&A)];if(A<=1114111)return this.data[this.highValueIndex]}return this.errorValue},l);function l(A,e,t,r,B,n){this.initialValue=A,this.errorValue=e,this.highStart=t,this.highValueIndex=r,this.index=B,this.data=n}for(var C="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/",u="undefined"==typeof Uint8Array?[]:new Uint8Array(256),F=0;F<C.length;F++)u[C.charCodeAt(F)]=F;function p(A,e,t,r){var B=r[t];if(Array.isArray(A)?-1!==A.indexOf(B):A===B)for(var n=t;n<=r.length;){if((o=r[++n])===e)return 1;if(o!==D)break}if(B===D)for(n=t;0<n;){var s=r[--n];if(Array.isArray(A)?-1!==A.indexOf(s):A===s)for(var o,i=t;i<=r.length;){if((o=r[++i])===e)return 1;if(o!==D)break}if(s!==D)break}}function E(A,e){for(var t=A;0<=t;){var r=e[t];if(r!==D)return r;t--}return 0}function I(t,A){var e=(B=function(A,r){void 0===r&&(r="strict");var B=[],n=[],s=[];return A.forEach(function(A,e){var t=rA.get(A);if(50<t?(s.push(!0),t-=50):s.push(!1),-1!==["normal","auto","loose"].indexOf(r)&&-1!==[8208,8211,12316,12448].indexOf(A))return n.push(e),B.push(16);if(4!==t&&11!==t)return n.push(e),31===t?B.push("strict"===r?O:q):t===AA||29===t?B.push(J):43===t?131072<=A&&A<=196605||196608<=A&&A<=262141?B.push(q):B.push(J):void B.push(t);if(0===e)return n.push(e),B.push(J);t=B[e-1];return-1===iA.indexOf(t)?(n.push(n[e-1]),B.push(t)):(n.push(e),B.push(J))}),[n,B,s]}(t,(A=A||{lineBreak:"normal",wordBreak:"normal"}).lineBreak))[0],r=B[1],B=B[2];return[e,r="break-all"===A.wordBreak||"break-word"===A.wordBreak?r.map(function(A){return-1!==[R,J,AA].indexOf(A)?q:A}):r,"keep-all"===A.wordBreak?B.map(function(A,e){return A&&19968<=t[e]&&t[e]<=40959}):void 0]}var y,K,m,L,b,D=10,v=13,x=15,M=17,S=18,T=19,G=20,O=21,V=22,k=24,R=25,N=26,P=27,X=28,J=30,Y=32,W=33,Z=34,_=35,q=37,j=38,z=39,$=40,AA=42,eA=[9001,65288],tA="×",rA=(m=function(A){var e,t,r,B,n=.75*A.length,s=A.length,o=0;"="===A[A.length-1]&&(n--,"="===A[A.length-2]&&n--);for(var n=new("undefined"!=typeof ArrayBuffer&&"undefined"!=typeof Uint8Array&&void 0!==Uint8Array.prototype.slice?ArrayBuffer:Array)(n),i=Array.isArray(n)?n:new Uint8Array(n),Q=0;Q<s;Q+=4)e=c[A.charCodeAt(Q)],t=c[A.charCodeAt(Q+1)],r=c[A.charCodeAt(Q+2)],B=c[A.charCodeAt(Q+3)],i[o++]=e<<2|t>>4,i[o++]=(15&t)<<4|r>>2,i[o++]=(3&r)<<6|63&B;return n}(y="KwAAAAAAAAAACA4AUD0AADAgAAACAAAAAAAIABAAGABAAEgAUABYAGAAaABgAGgAYgBqAF8AZwBgAGgAcQB5AHUAfQCFAI0AlQCdAKIAqgCyALoAYABoAGAAaABgAGgAwgDKAGAAaADGAM4A0wDbAOEA6QDxAPkAAQEJAQ8BFwF1AH0AHAEkASwBNAE6AUIBQQFJAVEBWQFhAWgBcAF4ATAAgAGGAY4BlQGXAZ8BpwGvAbUBvQHFAc0B0wHbAeMB6wHxAfkBAQIJAvEBEQIZAiECKQIxAjgCQAJGAk4CVgJeAmQCbAJ0AnwCgQKJApECmQKgAqgCsAK4ArwCxAIwAMwC0wLbAjAA4wLrAvMC+AIAAwcDDwMwABcDHQMlAy0DNQN1AD0DQQNJA0kDSQNRA1EDVwNZA1kDdQB1AGEDdQBpA20DdQN1AHsDdQCBA4kDkQN1AHUAmQOhA3UAdQB1AHUAdQB1AHUAdQB1AHUAdQB1AHUAdQB1AHUAdQB1AKYDrgN1AHUAtgO+A8YDzgPWAxcD3gPjA+sD8wN1AHUA+wMDBAkEdQANBBUEHQQlBCoEFwMyBDgEYABABBcDSARQBFgEYARoBDAAcAQzAXgEgASIBJAEdQCXBHUAnwSnBK4EtgS6BMIEyAR1AHUAdQB1AHUAdQCVANAEYABgAGAAYABgAGAAYABgANgEYADcBOQEYADsBPQE/AQEBQwFFAUcBSQFLAU0BWQEPAVEBUsFUwVbBWAAYgVgAGoFcgV6BYIFigWRBWAAmQWfBaYFYABgAGAAYABgAKoFYACxBbAFuQW6BcEFwQXHBcEFwQXPBdMF2wXjBeoF8gX6BQIGCgYSBhoGIgYqBjIGOgZgAD4GRgZMBmAAUwZaBmAAYABgAGAAYABgAGAAYABgAGAAYABgAGIGYABpBnAGYABgAGAAYABgAGAAYABgAGAAYAB4Bn8GhQZgAGAAYAB1AHcDFQSLBmAAYABgAJMGdQA9A3UAmwajBqsGqwaVALMGuwbDBjAAywbSBtIG1QbSBtIG0gbSBtIG0gbdBuMG6wbzBvsGAwcLBxMHAwcbByMHJwcsBywHMQcsB9IGOAdAB0gHTgfSBkgHVgfSBtIG0gbSBtIG0gbSBtIG0gbSBiwHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAdgAGAALAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAdbB2MHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsB2kH0gZwB64EdQB1AHUAdQB1AHUAdQB1AHUHfQdgAIUHjQd1AHUAlQedB2AAYAClB6sHYACzB7YHvgfGB3UAzgfWBzMB3gfmB1EB7gf1B/0HlQENAQUIDQh1ABUIHQglCBcDLQg1CD0IRQhNCEEDUwh1AHUAdQBbCGMIZAhlCGYIZwhoCGkIYwhkCGUIZghnCGgIaQhjCGQIZQhmCGcIaAhpCGMIZAhlCGYIZwhoCGkIYwhkCGUIZghnCGgIaQhjCGQIZQhmCGcIaAhpCGMIZAhlCGYIZwhoCGkIYwhkCGUIZghnCGgIaQhjCGQIZQhmCGcIaAhpCGMIZAhlCGYIZwhoCGkIYwhkCGUIZghnCGgIaQhjCGQIZQhmCGcIaAhpCGMIZAhlCGYIZwhoCGkIYwhkCGUIZghnCGgIaQhjCGQIZQhmCGcIaAhpCGMIZAhlCGYIZwhoCGkIYwhkCGUIZghnCGgIaQhjCGQIZQhmCGcIaAhpCGMIZAhlCGYIZwhoCGkIYwhkCGUIZghnCGgIaQhjCGQIZQhmCGcIaAhpCGMIZAhlCGYIZwhoCGkIYwhkCGUIZghnCGgIaQhjCGQIZQhmCGcIaAhpCGMIZAhlCGYIZwhoCGkIYwhkCGUIZghnCGgIaQhjCGQIZQhmCGcIaAhpCGMIZAhlCGYIZwhoCGkIYwhkCGUIZghnCGgIaQhjCGQIZQhmCGcIaAhpCGMIZAhlCGYIZwhoCGkIYwhkCGUIZghnCGgIaQhjCGQIZQhmCGcIaAhpCGMIZAhlCGYIZwhoCGkIYwhkCGUIZghnCGgIaQhjCGQIZQhmCGcIaAhpCGMIZAhlCGYIZwhoCGkIYwhkCGUIZghnCGgIaQhjCGQIZQhmCGcIaAhpCGMIZAhlCGYIZwhoCGkIYwhkCGUIZghnCGgIaQhjCGQIZQhmCGcIaAhpCGMIZAhlCGYIZwhoCGkIYwhkCGUIZghnCGgIaQhjCGQIZQhmCGcIaAhpCGMIZAhlCGYIZwhoCGkIYwhkCGUIZghnCGgIaQhjCGQIZQhmCGcIaAhpCGMIZAhlCGYIZwhoCGkIYwhkCGUIZghnCGgIcAh3CHoIMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwAIIIggiCCIIIggiCCIIIggiCCIIIggiCCIIIggiCCIIIggiCCIIIggiCCIIIggiCCIIIggiCCIIIggiCCIIIgggwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAALAcsBywHLAcsBywHLAcsBywHLAcsB4oILAcsB44I0gaWCJ4Ipgh1AHUAqgiyCHUAdQB1AHUAdQB1AHUAdQB1AHUAtwh8AXUAvwh1AMUIyQjRCNkI4AjoCHUAdQB1AO4I9gj+CAYJDgkTCS0HGwkjCYIIggiCCIIIggiCCIIIggiCCIIIggiCCIIIggiCCIIIggiCCIIIggiCCIIIggiCCIIIggiCCIIIggiCCIIIggiAAIAAAAFAAYABgAGIAXwBgAHEAdQBFAJUAogCyAKAAYABgAEIA4ABGANMA4QDxAMEBDwE1AFwBLAE6AQEBUQF4QkhCmEKoQrhCgAHIQsAB0MLAAcABwAHAAeDC6ABoAHDCwMMAAcABwAHAAdDDGMMAAcAB6MM4wwjDWMNow3jDaABoAGgAaABoAGgAaABoAGgAaABoAGgAaABoAGgAaABoAGgAaABoAEjDqABWw6bDqABpg6gAaABoAHcDvwOPA+gAaABfA/8DvwO/A78DvwO/A78DvwO/A78DvwO/A78DvwO/A78DvwO/A78DvwO/A78DvwO/A78DvwO/A78DpcPAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcAB9cPKwkyCToJMAB1AHUAdQBCCUoJTQl1AFUJXAljCWcJawkwADAAMAAwAHMJdQB2CX4JdQCECYoJjgmWCXUAngkwAGAAYABxAHUApgn3A64JtAl1ALkJdQDACTAAMAAwADAAdQB1AHUAdQB1AHUAdQB1AHUAowYNBMUIMAAwADAAMADICcsJ0wnZCRUE4QkwAOkJ8An4CTAAMAB1AAAKvwh1AAgKDwoXCh8KdQAwACcKLgp1ADYKqAmICT4KRgowADAAdQB1AE4KMAB1AFYKdQBeCnUAZQowADAAMAAwADAAMAAwADAAMAAVBHUAbQowADAAdQC5CXUKMAAwAHwBxAijBogEMgF9CoQKiASMCpQKmgqIBKIKqgquCogEDQG2Cr4KxgrLCjAAMADTCtsKCgHjCusK8Qr5CgELMAAwADAAMAB1AIsECQsRC3UANAEZCzAAMAAwADAAMAB1ACELKQswAHUANAExCzkLdQBBC0kLMABRC1kLMAAwADAAMAAwADAAdQBhCzAAMAAwAGAAYABpC3ELdwt/CzAAMACHC4sLkwubC58Lpwt1AK4Ltgt1APsDMAAwADAAMAAwADAAMAAwAL4LwwvLC9IL1wvdCzAAMADlC+kL8Qv5C/8LSQswADAAMAAwADAAMAAwADAAMAAHDDAAMAAwADAAMAAODBYMHgx1AHUAdQB1AHUAdQB1AHUAdQB1AHUAdQB1AHUAdQB1AHUAdQB1AHUAdQB1AHUAdQB1AHUAdQB1ACYMMAAwADAAdQB1AHUALgx1AHUAdQB1AHUAdQA2DDAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwAHUAdQB1AHUAdQB1AHUAdQB1AHUAdQB1AHUAdQB1AHUAdQB1AD4MdQBGDHUAdQB1AHUAdQB1AEkMdQB1AHUAdQB1AFAMMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwAHUAdQB1AHUAdQB1AHUAdQB1AHUAdQB1AHUAdQBYDHUAdQB1AF8MMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAB1AHUAdQB1AHUAdQB1AHUAdQB1AHUAdQB1AHUAdQB1AHUA+wMVBGcMMAAwAHwBbwx1AHcMfwyHDI8MMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAYABgAJcMMAAwADAAdQB1AJ8MlQClDDAAMACtDCwHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsB7UMLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHdQB1AHUAdQB1AHUAdQB1AHUAdQB1AHUAdQB1AA0EMAC9DDAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAsBywHLAcsBywHLAcsBywHLQcwAMEMyAwsBywHLAcsBywHLAcsBywHLAcsBywHzAwwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwAHUAdQB1ANQM2QzhDDAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMABgAGAAYABgAGAAYABgAOkMYADxDGAA+AwADQYNYABhCWAAYAAODTAAMAAwADAAFg1gAGAAHg37AzAAMAAwADAAYABgACYNYAAsDTQNPA1gAEMNPg1LDWAAYABgAGAAYABgAGAAYABgAGAAUg1aDYsGVglhDV0NcQBnDW0NdQ15DWAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAlQCBDZUAiA2PDZcNMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAnw2nDTAAMAAwADAAMAAwAHUArw23DTAAMAAwADAAMAAwADAAMAAwADAAMAB1AL8NMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAB1AHUAdQB1AHUAdQDHDTAAYABgAM8NMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAA1w11ANwNMAAwAD0B5A0wADAAMAAwADAAMADsDfQN/A0EDgwOFA4wABsOMAAwADAAMAAwADAAMAAwANIG0gbSBtIG0gbSBtIG0gYjDigOwQUuDsEFMw7SBjoO0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIGQg5KDlIOVg7SBtIGXg5lDm0OdQ7SBtIGfQ6EDooOjQ6UDtIGmg6hDtIG0gaoDqwO0ga0DrwO0gZgAGAAYADEDmAAYAAkBtIGzA5gANIOYADaDokO0gbSBt8O5w7SBu8O0gb1DvwO0gZgAGAAxA7SBtIG0gbSBtIGYABgAGAAYAAED2AAsAUMD9IG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIGFA8sBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAccD9IGLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHJA8sBywHLAcsBywHLAccDywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywPLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAc0D9IG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIGLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAccD9IG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIGFA8sBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHPA/SBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gYUD0QPlQCVAJUAMAAwADAAMACVAJUAlQCVAJUAlQCVAEwPMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAA//8EAAQABAAEAAQABAAEAAQABAANAAMAAQABAAIABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQACgATABcAHgAbABoAHgAXABYAEgAeABsAGAAPABgAHABLAEsASwBLAEsASwBLAEsASwBLABgAGAAeAB4AHgATAB4AUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQABYAGwASAB4AHgAeAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAAWAA0AEQAeAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArAAQABAAEAAQABAAFAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAJABYAGgAbABsAGwAeAB0AHQAeAE8AFwAeAA0AHgAeABoAGwBPAE8ADgBQAB0AHQAdAE8ATwAXAE8ATwBPABYAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAB0AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAdAFAAUABQAFAAUABQAFAAUAAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAFAAHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAAeAB4AHgAeAFAATwBAAE8ATwBPAEAATwBQAFAATwBQAB4AHgAeAB4AHgAeAB0AHQAdAB0AHgAdAB4ADgBQAFAAUABQAFAAHgAeAB4AHgAeAB4AHgBQAB4AUAAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4ABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAJAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAkACQAJAAkACQAJAAkABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAeAB4AHgAeAFAAHgAeAB4AKwArAFAAUABQAFAAGABQACsAKwArACsAHgAeAFAAHgBQAFAAUAArAFAAKwAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AKwAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4ABAAEAAQABAAEAAQABAAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAArACsAUAAeAB4AHgAeAB4AHgBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAAYAA0AKwArAB4AHgAbACsABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQADQAEAB4ABAAEAB4ABAAEABMABAArACsAKwArACsAKwArACsAVgBWAFYAVgBWAFYAVgBWAFYAVgBWAFYAVgBWAFYAVgBWAFYAVgBWAFYAVgBWAFYAVgBWAFYAKwArACsAKwBWAFYAVgBWAB4AHgArACsAKwArACsAKwArACsAKwArACsAHgAeAB4AHgAeAB4AHgAeAB4AGgAaABoAGAAYAB4AHgAEAAQABAAEAAQABAAEAAQABAAEAAQAEwAEACsAEwATAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABABLAEsASwBLAEsASwBLAEsASwBLABoAGQAZAB4AUABQAAQAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQABMAUAAEAAQABAAEAAQABAAEAB4AHgAEAAQABAAEAAQABABQAFAABAAEAB4ABAAEAAQABABQAFAASwBLAEsASwBLAEsASwBLAEsASwBQAFAAUAAeAB4AUAAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AKwAeAFAABABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAABAAEAAQABAAEAAQABAAEAAQABAAEAFAAKwArACsAKwArACsAKwArACsAKwArACsAKwArAEsASwBLAEsASwBLAEsASwBLAEsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAABAAEAAQABAAEAAQABAAEAAQAUABQAB4AHgAYABMAUAArACsABAAbABsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAAEAAQABAAEAFAABAAEAAQABAAEAFAABAAEAAQAUAAEAAQABAAEAAQAKwArAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeACsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAAEAAQABAArACsAHgArAFAAUABQAFAAUABQAFAAUABQAFAAUAArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAArAFAAUABQAFAAUABQAFAAUABQAFAAKwArACsAKwArACsAKwArACsAKwArAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAB4ABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAAQABAAEAFAABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQAUAAEAAQABAAEAAQABAAEAFAAUABQAFAAUABQAFAAUABQAFAABAAEAA0ADQBLAEsASwBLAEsASwBLAEsASwBLAB4AUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAAEAAQABAArAFAAUABQAFAAUABQAFAAUAArACsAUABQACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAKwBQAFAAUABQAFAAUABQACsAUAArACsAKwBQAFAAUABQACsAKwAEAFAABAAEAAQABAAEAAQABAArACsABAAEACsAKwAEAAQABABQACsAKwArACsAKwArACsAKwAEACsAKwArACsAUABQACsAUABQAFAABAAEACsAKwBLAEsASwBLAEsASwBLAEsASwBLAFAAUAAaABoAUABQAFAAUABQAEwAHgAbAFAAHgAEACsAKwAEAAQABAArAFAAUABQAFAAUABQACsAKwArACsAUABQACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAKwBQAFAAUABQAFAAUABQACsAUABQACsAUABQACsAUABQACsAKwAEACsABAAEAAQABAAEACsAKwArACsABAAEACsAKwAEAAQABAArACsAKwAEACsAKwArACsAKwArACsAUABQAFAAUAArAFAAKwArACsAKwArACsAKwBLAEsASwBLAEsASwBLAEsASwBLAAQABABQAFAAUAAEAB4AKwArACsAKwArACsAKwArACsAKwAEAAQABAArAFAAUABQAFAAUABQAFAAUABQACsAUABQAFAAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAKwBQAFAAUABQAFAAUABQACsAUABQACsAUABQAFAAUABQACsAKwAEAFAABAAEAAQABAAEAAQABAAEACsABAAEAAQAKwAEAAQABAArACsAUAArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwBQAFAABAAEACsAKwBLAEsASwBLAEsASwBLAEsASwBLAB4AGwArACsAKwArACsAKwArAFAABAAEAAQABAAEAAQAKwAEAAQABAArAFAAUABQAFAAUABQAFAAUAArACsAUABQACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAAQABAAEAAQABAArACsABAAEACsAKwAEAAQABAArACsAKwArACsAKwArAAQABAAEACsAKwArACsAUABQACsAUABQAFAABAAEACsAKwBLAEsASwBLAEsASwBLAEsASwBLAB4AUABQAFAAUABQAFAAUAArACsAKwArACsAKwArACsAKwArAAQAUAArAFAAUABQAFAAUABQACsAKwArAFAAUABQACsAUABQAFAAUAArACsAKwBQAFAAKwBQACsAUABQACsAKwArAFAAUAArACsAKwBQAFAAUAArACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUAArACsAKwArAAQABAAEAAQABAArACsAKwAEAAQABAArAAQABAAEAAQAKwArAFAAKwArACsAKwArACsABAArACsAKwArACsAKwArACsAKwArAEsASwBLAEsASwBLAEsASwBLAEsAUABQAFAAHgAeAB4AHgAeAB4AGwAeACsAKwArACsAKwAEAAQABAAEAAQAUABQAFAAUABQAFAAUABQACsAUABQAFAAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAKwArACsAUAAEAAQABAAEAAQABAAEACsABAAEAAQAKwAEAAQABAAEACsAKwArACsAKwArACsABAAEACsAUABQAFAAKwArACsAKwArAFAAUAAEAAQAKwArAEsASwBLAEsASwBLAEsASwBLAEsAKwArACsAKwArACsAKwAOAFAAUABQAFAAUABQAFAAHgBQAAQABAAEAA4AUABQAFAAUABQAFAAUABQACsAUABQAFAAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAArAFAAUABQAFAAUABQAFAAUABQAFAAKwBQAFAAUABQAFAAKwArAAQAUAAEAAQABAAEAAQABAAEACsABAAEAAQAKwAEAAQABAAEACsAKwArACsAKwArACsABAAEACsAKwArACsAKwArACsAUAArAFAAUAAEAAQAKwArAEsASwBLAEsASwBLAEsASwBLAEsAKwBQAFAAKwArACsAKwArACsAKwArACsAKwArACsAKwAEAAQABAAEAFAAUABQAFAAUABQAFAAUABQACsAUABQAFAAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAABAAEAFAABAAEAAQABAAEAAQABAArAAQABAAEACsABAAEAAQABABQAB4AKwArACsAKwBQAFAAUAAEAFAAUABQAFAAUABQAFAAUABQAFAABAAEACsAKwBLAEsASwBLAEsASwBLAEsASwBLAFAAUABQAFAAUABQAFAAUABQABoAUABQAFAAUABQAFAAKwAEAAQABAArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQACsAKwArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAArAFAAUABQAFAAUABQAFAAUABQACsAUAArACsAUABQAFAAUABQAFAAUAArACsAKwAEACsAKwArACsABAAEAAQABAAEAAQAKwAEACsABAAEAAQABAAEAAQABAAEACsAKwArACsAKwArAEsASwBLAEsASwBLAEsASwBLAEsAKwArAAQABAAeACsAKwArACsAKwArACsAKwArACsAKwArAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXAAqAFwAXAAqACoAKgAqACoAKgAqACsAKwArACsAGwBcAFwAXABcAFwAXABcACoAKgAqACoAKgAqACoAKgAeAEsASwBLAEsASwBLAEsASwBLAEsADQANACsAKwArACsAKwBcAFwAKwBcACsAXABcAFwAXABcACsAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcACsAXAArAFwAXABcAFwAXABcAFwAXABcAFwAKgBcAFwAKgAqACoAKgAqACoAKgAqACoAXAArACsAXABcAFwAXABcACsAXAArACoAKgAqACoAKgAqACsAKwBLAEsASwBLAEsASwBLAEsASwBLACsAKwBcAFwAXABcAFAADgAOAA4ADgAeAA4ADgAJAA4ADgANAAkAEwATABMAEwATAAkAHgATAB4AHgAeAAQABAAeAB4AHgAeAB4AHgBLAEsASwBLAEsASwBLAEsASwBLAFAAUABQAFAAUABQAFAAUABQAFAADQAEAB4ABAAeAAQAFgARABYAEQAEAAQAUABQAFAAUABQAFAAUABQACsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAKwArACsAKwAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQADQAEAAQABAAEAAQADQAEAAQAUABQAFAAUABQAAQABAAEAAQABAAEAAQABAAEAAQABAArAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAArAA0ADQAeAB4AHgAeAB4AHgAEAB4AHgAeAB4AHgAeACsAHgAeAA4ADgANAA4AHgAeAB4AHgAeAAkACQArACsAKwArACsAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcACoAKgAqACoAKgAqACoAKgAqACoAKgAqACoAKgAqACoAKgAqACoAKgBcAEsASwBLAEsASwBLAEsASwBLAEsADQANAB4AHgAeAB4AXABcAFwAXABcAFwAKgAqACoAKgBcAFwAXABcACoAKgAqAFwAKgAqACoAXABcACoAKgAqACoAKgAqACoAXABcAFwAKgAqACoAKgBcAFwAXABcAFwAXABcAFwAXABcAFwAXABcACoAKgAqACoAKgAqACoAKgAqACoAKgAqAFwAKgBLAEsASwBLAEsASwBLAEsASwBLACoAKgAqACoAKgAqAFAAUABQAFAAUABQACsAUAArACsAKwArACsAUAArACsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAHgBQAFAAUABQAFgAWABYAFgAWABYAFgAWABYAFgAWABYAFgAWABYAFgAWABYAFgAWABYAFgAWABYAFgAWABYAFgAWABYAFgAWABZAFkAWQBZAFkAWQBZAFkAWQBZAFkAWQBZAFkAWQBZAFkAWQBZAFkAWQBZAFkAWQBZAFkAWQBZAFkAWQBZAFkAWgBaAFoAWgBaAFoAWgBaAFoAWgBaAFoAWgBaAFoAWgBaAFoAWgBaAFoAWgBaAFoAWgBaAFoAWgBaAFoAWgBaAFAAUABQAFAAUABQAFAAUABQACsAUABQAFAAUAArACsAUABQAFAAUABQAFAAUAArAFAAKwBQAFAAUABQACsAKwBQAFAAUABQAFAAUABQAFAAUAArAFAAUABQAFAAKwArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAArAFAAUABQAFAAKwArAFAAUABQAFAAUABQAFAAKwBQACsAUABQAFAAUAArACsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAKwBQAFAAUABQACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAArACsABAAEAAQAHgANAB4AHgAeAB4AHgAeAB4AUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQACsAKwArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAHgAeAB4AHgAeAB4AHgAeAB4AHgArACsAKwArACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQACsAKwBQAFAAUABQAFAAUAArACsADQBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAHgAeAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAANAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAAWABEAKwArACsAUABQAFAAUABQAFAAUABQAFAAUABQAA0ADQANAFAAUABQAFAAUABQAFAAUABQAFAAUAArACsAKwArACsAKwArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAKwBQAFAAUABQAAQABAAEACsAKwArACsAKwArACsAKwArACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAAEAAQABAANAA0AKwArACsAKwArACsAKwArACsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAABAAEACsAKwArACsAKwArACsAKwArACsAKwArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAKwBQAFAAUAArAAQABAArACsAKwArACsAKwArACsAKwArACsAKwBcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAKgAqACoAKgAqACoAKgAqACoAKgAqACoAKgAqACoAKgAqACoAKgAqAA0ADQAVAFwADQAeAA0AGwBcACoAKwArAEsASwBLAEsASwBLAEsASwBLAEsAKwArACsAKwArACsAUABQAFAAUABQAFAAUABQAFAAUAArACsAKwArACsAKwAeAB4AEwATAA0ADQAOAB4AEwATAB4ABAAEAAQACQArAEsASwBLAEsASwBLAEsASwBLAEsAKwArACsAKwArACsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAArACsAKwArACsAKwArAFAAUABQAFAAUAAEAAQAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAAQAUAArACsAKwArACsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAArACsAKwArACsAKwArACsAKwArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAKwAEAAQABAAEAAQABAAEAAQABAAEAAQABAArACsAKwArAAQABAAEAAQABAAEAAQABAAEAAQABAAEACsAKwArACsAHgArACsAKwATABMASwBLAEsASwBLAEsASwBLAEsASwBcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXAArACsAXABcAFwAXABcACsAKwArACsAKwArACsAKwArACsAKwBcAFwAXABcAFwAXABcAFwAXABcAFwAXAArACsAKwArAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcACsAKwArACsAKwArAEsASwBLAEsASwBLAEsASwBLAEsAXAArACsAKwAqACoAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAAQABAAEAAQABAArACsAHgAeAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcACoAKgAqACoAKgAqACoAKgAqACoAKwAqACoAKgAqACoAKgAqACoAKgAqACoAKgAqACoAKgAqACoAKgAqACoAKgAqACoAKgAqACoAKgAqACoAKwArAAQASwBLAEsASwBLAEsASwBLAEsASwArACsAKwArACsAKwBLAEsASwBLAEsASwBLAEsASwBLACsAKwArACsAKwArACoAKgAqACoAKgAqACoAXAAqACoAKgAqACoAKgArACsABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsABAAEAAQABAAEAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAAQABAAEAAQABABQAFAAUABQAFAAUABQACsAKwArACsASwBLAEsASwBLAEsASwBLAEsASwANAA0AHgANAA0ADQANAB4AHgAeAB4AHgAeAB4AHgAeAB4ABAAEAAQABAAEAAQABAAEAAQAHgAeAB4AHgAeAB4AHgAeAB4AKwArACsABAAEAAQAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAABAAEAAQABAAEAAQABAAEAAQABAAEAAQABABQAFAASwBLAEsASwBLAEsASwBLAEsASwBQAFAAUABQAFAAUABQAFAABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEACsAKwArACsAKwArACsAKwAeAB4AHgAeAFAAUABQAFAABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEACsAKwArAA0ADQANAA0ADQBLAEsASwBLAEsASwBLAEsASwBLACsAKwArAFAAUABQAEsASwBLAEsASwBLAEsASwBLAEsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAA0ADQBQAFAAUABQAFAAUABQAFAAUAArACsAKwArACsAKwArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQACsAKwBQAFAAUAAeAB4AHgAeAB4AHgAeAB4AKwArACsAKwArACsAKwArAAQABAAEAB4ABAAEAAQABAAEAAQABAAEAAQABAAEAAQABABQAFAAUABQAAQAUABQAFAAUABQAFAABABQAFAABAAEAAQAUAArACsAKwArACsABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEACsABAAEAAQABAAEAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AKwArAFAAUABQAFAAUABQACsAKwBQAFAAUABQAFAAUABQAFAAKwBQACsAUAArAFAAKwAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeACsAKwAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgArAB4AHgAeAB4AHgAeAB4AHgBQAB4AHgAeAFAAUABQACsAHgAeAB4AHgAeAB4AHgAeAB4AHgBQAFAAUABQACsAKwAeAB4AHgAeAB4AHgArAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AKwArAFAAUABQACsAHgAeAB4AHgAeAB4AHgAOAB4AKwANAA0ADQANAA0ADQANAAkADQANAA0ACAAEAAsABAAEAA0ACQANAA0ADAAdAB0AHgAXABcAFgAXABcAFwAWABcAHQAdAB4AHgAUABQAFAANAAEAAQAEAAQABAAEAAQACQAaABoAGgAaABoAGgAaABoAHgAXABcAHQAVABUAHgAeAB4AHgAeAB4AGAAWABEAFQAVABUAHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4ADQAeAA0ADQANAA0AHgANAA0ADQAHAB4AHgAeAB4AKwAEAAQABAAEAAQABAAEAAQABAAEAFAAUAArACsATwBQAFAAUABQAFAAHgAeAB4AFgARAE8AUABPAE8ATwBPAFAAUABQAFAAUAAeAB4AHgAWABEAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQACsAKwArABsAGwAbABsAGwAbABsAGgAbABsAGwAbABsAGwAbABsAGwAbABsAGwAbABsAGgAbABsAGwAbABoAGwAbABoAGwAbABsAGwAbABsAGwAbABsAGwAbABsAGwAbABsAGwAbAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQAHgAeAFAAGgAeAB0AHgBQAB4AGgAeAB4AHgAeAB4AHgAeAB4AHgBPAB4AUAAbAB4AHgBQAFAAUABQAFAAHgAeAB4AHQAdAB4AUAAeAFAAHgBQAB4AUABPAFAAUAAeAB4AHgAeAB4AHgAeAFAAUABQAFAAUAAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAFAAHgBQAFAAUABQAE8ATwBQAFAAUABQAFAATwBQAFAATwBQAE8ATwBPAE8ATwBPAE8ATwBPAE8ATwBPAFAAUABQAFAATwBPAE8ATwBPAE8ATwBPAE8ATwBQAFAAUABQAFAAUABQAFAAUAAeAB4AUABQAFAAUABPAB4AHgArACsAKwArAB0AHQAdAB0AHQAdAB0AHQAdAB0AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB0AHgAdAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAdAB4AHQAdAB4AHgAeAB0AHQAeAB4AHQAeAB4AHgAdAB4AHQAbABsAHgAdAB4AHgAeAB4AHQAeAB4AHQAdAB0AHQAeAB4AHQAeAB0AHgAdAB0AHQAdAB0AHQAeAB0AHgAeAB4AHgAeAB0AHQAdAB0AHgAeAB4AHgAdAB0AHgAeAB4AHgAeAB4AHgAeAB4AHgAdAB4AHgAeAB0AHgAeAB4AHgAeAB0AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAdAB0AHgAeAB0AHQAdAB0AHgAeAB0AHQAeAB4AHQAdAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB0AHQAeAB4AHQAdAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHQAeAB4AHgAdAB4AHgAeAB4AHgAeAB4AHQAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB0AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AFAAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeABYAEQAWABEAHgAeAB4AHgAeAB4AHQAeAB4AHgAeAB4AHgAeACUAJQAeAB4AHgAeAB4AHgAeAB4AHgAWABEAHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AJQAlACUAJQAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArAE8ATwBPAE8ATwBPAE8ATwBPAE8ATwBPAE8ATwBPAE8ATwBPAE8ATwBPAE8ATwBPAE8ATwBPAE8ATwBPAE8ATwAdAB0AHQAdAB0AHQAdAB0AHQAdAB0AHQAdAB0AHQAdAB0AHQAdAB0AHQAdAB0AHQAdAB0AHQAdAB0AHQAdAB0AHQAdAE8ATwBPAE8ATwBPAE8ATwBPAE8ATwBPAE8ATwBPAE8ATwBPAE8ATwBPAFAAHQAdAB0AHQAdAB0AHQAdAB0AHQAdAB0AHgAeAB4AHgAdAB0AHQAdAB0AHQAdAB0AHQAdAB0AHQAdAB0AHQAdAB0AHQAdAB0AHQAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHQAdAB0AHQAdAB0AHQAdAB0AHQAdAB0AHQAdAB0AHQAeAB4AHQAdAB0AHQAeAB4AHgAeAB4AHgAeAB4AHgAeAB0AHQAeAB0AHQAdAB0AHQAdAB0AHgAeAB4AHgAeAB4AHgAeAB0AHQAeAB4AHQAdAB4AHgAeAB4AHQAdAB4AHgAeAB4AHQAdAB0AHgAeAB0AHgAeAB0AHQAdAB0AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAdAB0AHQAdAB4AHgAeAB4AHgAeAB4AHgAeAB0AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAlACUAJQAlAB4AHQAdAB4AHgAdAB4AHgAeAB4AHQAdAB4AHgAeAB4AJQAlAB0AHQAlAB4AJQAlACUAIAAlACUAHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAlACUAJQAeAB4AHgAeAB0AHgAdAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAdAB0AHgAdAB0AHQAeAB0AJQAdAB0AHgAdAB0AHgAdAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeACUAHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHQAdAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAlACUAJQAlACUAJQAlACUAJQAlACUAJQAdAB0AHQAdACUAHgAlACUAJQAdACUAJQAdAB0AHQAlACUAHQAdACUAHQAdACUAJQAlAB4AHQAeAB4AHgAeAB0AHQAlAB0AHQAdAB0AHQAdACUAJQAlACUAJQAdACUAJQAgACUAHQAdACUAJQAlACUAJQAlACUAJQAeAB4AHgAlACUAIAAgACAAIAAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB0AHgAeAB4AFwAXABcAFwAXABcAHgATABMAJQAeAB4AHgAWABEAFgARABYAEQAWABEAFgARABYAEQAWABEATwBPAE8ATwBPAE8ATwBPAE8ATwBPAE8ATwBPAE8ATwBPAE8ATwBPAE8ATwAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeABYAEQAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAWABEAFgARABYAEQAWABEAFgARAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AFgARABYAEQAWABEAFgARABYAEQAWABEAFgARABYAEQAWABEAFgARABYAEQAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAWABEAFgARAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AFgARAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAdAB0AHQAdAB0AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgArACsAHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AKwAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AUABQAFAAUAAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAEAAQABAAeAB4AKwArACsAKwArABMADQANAA0AUAATAA0AUABQAFAAUABQAFAAUABQACsAKwArACsAKwArACsAUAANACsAKwArACsAKwArACsAKwArACsAKwArACsAKwAEAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAArACsAKwArACsAKwArACsAKwBQAFAAUABQAFAAUABQACsAUABQAFAAUABQAFAAUAArAFAAUABQAFAAUABQAFAAKwBQAFAAUABQAFAAUABQACsAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXAA0ADQANAA0ADQANAA0ADQAeAA0AFgANAB4AHgAXABcAHgAeABcAFwAWABEAFgARABYAEQAWABEADQANAA0ADQATAFAADQANAB4ADQANAB4AHgAeAB4AHgAMAAwADQANAA0AHgANAA0AFgANAA0ADQANAA0ADQANAA0AHgANAB4ADQANAB4AHgAeACsAKwArACsAKwArACsAKwArACsAKwArACsAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACsAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAKwArACsAKwArACsAKwArACsAKwArACsAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwAlACUAJQAlACUAJQAlACUAJQAlACUAJQArACsAKwArAA0AEQARACUAJQBHAFcAVwAWABEAFgARABYAEQAWABEAFgARACUAJQAWABEAFgARABYAEQAWABEAFQAWABEAEQAlAFcAVwBXAFcAVwBXAFcAVwBXAAQABAAEAAQABAAEACUAVwBXAFcAVwA2ACUAJQBXAFcAVwBHAEcAJQAlACUAKwBRAFcAUQBXAFEAVwBRAFcAUQBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFEAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBRAFcAUQBXAFEAVwBXAFcAVwBXAFcAUQBXAFcAVwBXAFcAVwBRAFEAKwArAAQABAAVABUARwBHAFcAFQBRAFcAUQBXAFEAVwBRAFcAUQBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFEAVwBRAFcAUQBXAFcAVwBXAFcAVwBRAFcAVwBXAFcAVwBXAFEAUQBXAFcAVwBXABUAUQBHAEcAVwArACsAKwArACsAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAKwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAKwAlACUAVwBXAFcAVwAlACUAJQAlACUAJQAlACUAJQAlACsAKwArACsAKwArACsAKwArACsAKwArAFEAUQBRAFEAUQBRAFEAUQBRAFEAUQBRAFEAUQBRAFEAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQArAFcAVwBXAFcAVwBXAFcAVwBXAFcAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQBPAE8ATwBPAE8ATwBPAE8AJQBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXACUAJQAlAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAEcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAKwArACsAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQArACsAKwArACsAKwArACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAADQATAA0AUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABLAEsASwBLAEsASwBLAEsASwBLAFAAUAArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAFAABAAEAAQABAAeAAQABAAEAAQABAAEAAQABAAEAAQAHgBQAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AUABQAAQABABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAAQABAAeAA0ADQANAA0ADQArACsAKwArACsAKwArACsAHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAFAAUABQAFAAUABQAFAAUABQAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AUAAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgBQAB4AHgAeAB4AHgAeAFAAHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgArACsAHgAeAB4AHgAeAB4AHgAeAB4AKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwAeAB4AUABQAFAAUABQAFAAUABQAFAAUABQAAQAUABQAFAABABQAFAAUABQAAQAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAAQABAAEAAQABAAeAB4AHgAeAAQAKwArACsAUABQAFAAUABQAFAAHgAeABoAHgArACsAKwArACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAADgAOABMAEwArACsAKwArACsAKwArACsABAAEAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAAQABAAEAAQABAAEACsAKwArACsAKwArACsAKwANAA0ASwBLAEsASwBLAEsASwBLAEsASwArACsAKwArACsAKwAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABABQAFAAUABQAFAAUAAeAB4AHgBQAA4AUABQAAQAUABQAFAAUABQAFAABAAEAAQABAAEAAQABAAEAA0ADQBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQAKwArACsAKwArACsAKwArACsAKwArAB4AWABYAFgAWABYAFgAWABYAFgAWABYAFgAWABYAFgAWABYAFgAWABYAFgAWABYAFgAWABYAFgAWABYACsAKwArAAQAHgAeAB4AHgAeAB4ADQANAA0AHgAeAB4AHgArAFAASwBLAEsASwBLAEsASwBLAEsASwArACsAKwArAB4AHgBcAFwAXABcAFwAKgBcAFwAXABcAFwAXABcAFwAXABcAEsASwBLAEsASwBLAEsASwBLAEsAXABcAFwAXABcACsAUABQAFAAUABQAFAAUABQAFAABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEACsAKwArACsAKwArACsAKwArAFAAUABQAAQAUABQAFAAUABQAFAAUABQAAQABAArACsASwBLAEsASwBLAEsASwBLAEsASwArACsAHgANAA0ADQBcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAKgAqACoAXAAqACoAKgBcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXAAqAFwAKgAqACoAXABcACoAKgBcAFwAXABcAFwAKgAqAFwAKgBcACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArAFwAXABcACoAKgBQAFAAUABQAFAAUABQAFAAUABQAFAABAAEAAQABAAEAA0ADQBQAFAAUAAEAAQAKwArACsAKwArACsAKwArACsAKwBQAFAAUABQAFAAUAArACsAUABQAFAAUABQAFAAKwArAFAAUABQAFAAUABQACsAKwArACsAKwArACsAKwArAFAAUABQAFAAUABQAFAAKwBQAFAAUABQAFAAUABQACsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAHgAeACsAKwArACsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAAEAAQABAAEAAQABAAEAAQADQAEAAQAKwArAEsASwBLAEsASwBLAEsASwBLAEsAKwArACsAKwArACsAVABVAFUAVQBVAFUAVQBVAFUAVQBVAFUAVQBVAFUAVQBVAFUAVQBVAFUAVQBVAFUAVQBVAFUAVQBUAFUAVQBVAFUAVQBVAFUAVQBVAFUAVQBVAFUAVQBVAFUAVQBVAFUAVQBVAFUAVQBVAFUAVQBVACsAKwArACsAKwArACsAKwArACsAKwArAFkAWQBZAFkAWQBZAFkAWQBZAFkAWQBZAFkAWQBZAFkAWQBZAFkAKwArACsAKwBaAFoAWgBaAFoAWgBaAFoAWgBaAFoAWgBaAFoAWgBaAFoAWgBaAFoAWgBaAFoAWgBaAFoAWgBaAFoAKwArACsAKwAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXACUAJQBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAJQAlACUAJQAlACUAUABQAFAAUABQAFAAUAArACsAKwArACsAKwArACsAKwArACsAKwBQAFAAUABQAFAAKwArACsAKwArAFYABABWAFYAVgBWAFYAVgBWAFYAVgBWAB4AVgBWAFYAVgBWAFYAVgBWAFYAVgBWAFYAVgArAFYAVgBWAFYAVgArAFYAKwBWAFYAKwBWAFYAKwBWAFYAVgBWAFYAVgBWAFYAVgBWAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAEQAWAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAKwArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUAAaAB4AKwArAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQAGAARABEAGAAYABMAEwAWABEAFAArACsAKwArACsAKwAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEACUAJQAlACUAJQAWABEAFgARABYAEQAWABEAFgARABYAEQAlACUAFgARACUAJQAlACUAJQAlACUAEQAlABEAKwAVABUAEwATACUAFgARABYAEQAWABEAJQAlACUAJQAlACUAJQAlACsAJQAbABoAJQArACsAKwArAFAAUABQAFAAUAArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAKwArAAcAKwATACUAJQAbABoAJQAlABYAEQAlACUAEQAlABEAJQBXAFcAVwBXAFcAVwBXAFcAVwBXABUAFQAlACUAJQATACUAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXABYAJQARACUAJQAlAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwAWACUAEQAlABYAEQARABYAEQARABUAVwBRAFEAUQBRAFEAUQBRAFEAUQBRAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAEcARwArACsAVwBXAFcAVwBXAFcAKwArAFcAVwBXAFcAVwBXACsAKwBXAFcAVwBXAFcAVwArACsAVwBXAFcAKwArACsAGgAbACUAJQAlABsAGwArAB4AHgAeAB4AHgAeAB4AKwArACsAKwArACsAKwArACsAKwAEAAQABAAQAB0AKwArAFAAUABQAFAAUABQAFAAUABQAFAAUABQACsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAKwBQAFAAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAArACsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAArACsAKwArACsADQANAA0AKwArACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQACsAKwArAB4AHgAeAB4AHgAeAB4AHgAeAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgBQAFAAHgAeAB4AKwAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAAQAKwArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwAEAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQACsAKwArACsAKwArACsAKwArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAKwArACsAKwArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAABAAEAAQABAAEACsAKwArACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAArAA0AUABQAFAAUAArACsAKwArAFAAUABQAFAAUABQAFAAUAANAFAAUABQAFAAUAArACsAKwArACsAKwArACsAKwArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAKwArACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQACsAKwArACsAKwArACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQACsAKwArACsAKwArACsAKwArACsAKwAeACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAUABQAFAAUABQAFAAKwArAFAAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAArAFAAUAArACsAKwBQACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAKwANAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAAeAB4AUABQAFAAUABQAFAAUAArACsAKwArACsAKwArAFAAUABQAFAAUABQAFAAUABQACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAArAFAAUAArACsAKwArACsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQACsAKwArAA0AUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQACsAKwArACsAKwAeAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQACsAKwArACsAUABQAFAAUABQAAQABAAEACsABAAEACsAKwArACsAKwAEAAQABAAEAFAAUABQAFAAKwBQAFAAUAArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAKwArAAQABAAEACsAKwArACsABABQAFAAUABQAFAAUABQAFAAUAArACsAKwArACsAKwArAA0ADQANAA0ADQANAA0ADQAeACsAKwArACsAKwArACsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAAeAFAAUABQAFAAUABQAFAAUAAeAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAAQABAArACsAKwArAFAAUABQAFAAUAANAA0ADQANAA0ADQAUACsAKwArACsAKwArACsAKwArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAKwArACsADQANAA0ADQANAA0ADQBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAArACsAKwArACsAKwArAB4AHgAeAB4AKwArACsAKwArACsAKwArACsAKwArACsAUABQAFAAUABQAFAAUAArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArAFAAUABQAFAAUABQAFAAUABQACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQACsAKwArACsAKwArACsAKwArACsAKwArACsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAArACsAKwArACsAKwArAFAAUABQAFAAUABQAAQABAAEAAQAKwArACsAKwArACsAKwArAEsASwBLAEsASwBLAEsASwBLAEsAKwArACsAKwArACsAUABQAFAAUABQAFAAUABQAFAAUAArAAQABAANACsAKwBQAFAAKwArACsAKwArACsAKwArACsAKwArACsAKwArAFAAUABQAFAAUABQAAQABAAEAAQABAAEAAQABAAEAAQABABQAFAAUABQAB4AHgAeAB4AHgArACsAKwArACsAKwAEAAQABAAEAAQABAAEAA0ADQAeAB4AHgAeAB4AKwArACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAEsASwBLAEsASwBLAEsASwBLAEsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsABABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAAQABAAEAAQABAAEAAQABAAEAAQABAAeAB4AHgANAA0ADQANACsAKwArACsAKwArACsAKwArACsAKwAeACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAKwArACsAKwArACsAKwBLAEsASwBLAEsASwBLAEsASwBLACsAKwArACsAKwArAFAAUABQAFAAUABQAFAABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEACsASwBLAEsASwBLAEsASwBLAEsASwANAA0ADQANAFAABAAEAFAAKwArACsAKwArACsAKwArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAABAAeAA4AUAArACsAKwArACsAKwArACsAKwAEAFAAUABQAFAADQANAB4ADQAEAAQABAAEAB4ABAAEAEsASwBLAEsASwBLAEsASwBLAEsAUAAOAFAADQANAA0AKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAKwArACsAKwArACsAKwArACsAKwArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQACsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAAEAAQABAAEAAQABAAEAAQABAAEAAQABAANAA0AHgANAA0AHgAEACsAUABQAFAAUABQAFAAUAArAFAAKwBQAFAAUABQACsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAKwBQAFAAUABQAFAAUABQAFAAUABQAA0AKwArACsAKwArACsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAAEAAQABAAEAAQABAAEAAQABAAEAAQAKwArACsAKwArAEsASwBLAEsASwBLAEsASwBLAEsAKwArACsAKwArACsABAAEAAQABAArAFAAUABQAFAAUABQAFAAUAArACsAUABQACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAKwBQAFAAUABQAFAAUABQACsAUABQACsAUABQAFAAUABQACsABAAEAFAABAAEAAQABAAEAAQABAArACsABAAEACsAKwAEAAQABAArACsAUAArACsAKwArACsAKwAEACsAKwArACsAKwBQAFAAUABQAFAABAAEACsAKwAEAAQABAAEAAQABAAEACsAKwArAAQABAAEAAQABAArACsAKwArACsAKwArACsAKwArACsABAAEAAQABAAEAAQABABQAFAAUABQAA0ADQANAA0AHgBLAEsASwBLAEsASwBLAEsASwBLAA0ADQArAB4ABABQAFAAUAArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwAEAAQABAAEAFAAUAAeAFAAKwArACsAKwArACsAKwArAEsASwBLAEsASwBLAEsASwBLAEsAKwArACsAKwArACsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAABAAEAAQABAAEAAQABAArACsABAAEAAQABAAEAAQABAAEAAQADgANAA0AEwATAB4AHgAeAA0ADQANAA0ADQANAA0ADQANAA0ADQANAA0ADQANAFAAUABQAFAABAAEACsAKwAEAA0ADQAeAFAAKwArACsAKwArACsAKwArACsAKwArAEsASwBLAEsASwBLAEsASwBLAEsAKwArACsAKwArACsADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArAFAAUABQAFAAUABQAFAAUABQAFAAUAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAFAAKwArACsAKwArACsAKwBLAEsASwBLAEsASwBLAEsASwBLACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAKwArACoAKgAqACoAKgAqACoAKgAqACoAKgAqACoAKgAqACsAKwArACsASwBLAEsASwBLAEsASwBLAEsASwBcAFwADQANAA0AKgBQAFAAUABQAFAAUABQAFAAUABQAFAAUAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAeACsAKwArACsASwBLAEsASwBLAEsASwBLAEsASwBQAFAAUABQAFAAUABQAFAAUAArACsAKwArACsAKwArACsAKwArACsAKwBQAFAAUABQAFAAUABQAFAAKwArAFAAKwArAFAAUABQAFAAUABQAFAAUAArAFAAUAArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAABAAEAAQABAAEAAQAKwAEAAQAKwArAAQABAAEAAQAUAAEAFAABAAEAA0ADQANACsAKwArACsAKwArACsAKwArAEsASwBLAEsASwBLAEsASwBLAEsAKwArACsAKwArACsAUABQAFAAUABQAFAAUABQACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAABAAEAAQABAAEAAQABAArACsABAAEAAQABAAEAAQABABQAA4AUAAEACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArAFAABAAEAAQABAAEAAQABAAEAAQABABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAAEAAQABAAEAAQABAAEAFAABAAEAAQABAAOAB4ADQANAA0ADQAOAB4ABAArACsAKwArACsAKwArACsAUAAEAAQABAAEAAQABAAEAAQABAAEAAQAUABQAFAAUABQAFAAUABQAFAAUAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAA0ADQANAFAADgAOAA4ADQANACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwBQAFAAUABQAFAAUABQAFAAUAArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAABAAEAAQABAAEAAQABAAEACsABAAEAAQABAAEAAQABAAEAFAADQANAA0ADQANACsAKwArACsAKwArACsAKwArACsASwBLAEsASwBLAEsASwBLAEsASwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAArACsAKwAOABMAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAKwArAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAArAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAArACsAKwArACsAKwArACsAKwBQAFAAUABQAFAAUABQACsAUABQACsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAAEAAQABAAEAAQABAArACsAKwAEACsABAAEACsABAAEAAQABAAEAAQABABQAAQAKwArACsAKwArACsAKwArAEsASwBLAEsASwBLAEsASwBLAEsAKwArACsAKwArACsAUABQAFAAUABQAFAAKwBQAFAAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAAEAAQABAAEAAQAKwAEAAQAKwAEAAQABAAEAAQAUAArACsAKwArACsAKwArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAABAAEAAQABAAeAB4AKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwBQACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAB4AHgAeAB4AHgAeAB4AHgAaABoAGgAaAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgArACsAKwArACsAKwArACsAKwArACsAKwArAA0AUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQACsAKwArACsAKwArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQACsADQANAA0ADQANACsAKwArACsAKwArACsAKwArACsAKwBQAFAAUABQACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAASABIAEgAQwBDAEMAUABQAFAAUABDAFAAUABQAEgAQwBIAEMAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAASABDAEMAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAKwAJAAkACQAJAAkACQAJABYAEQArACsAKwArACsAKwArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABIAEMAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArAEsASwBLAEsASwBLAEsASwBLAEsAKwArACsAKwANAA0AKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAKwArAAQABAAEAAQABAANACsAKwArACsAKwArACsAKwArACsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAAEAAQABAAEAAQABAAEAA0ADQANAB4AHgAeAB4AHgAeAFAAUABQAFAADQAeACsAKwArACsAKwArACsAKwArACsASwBLAEsASwBLAEsASwBLAEsASwArAFAAUABQAFAAUABQAFAAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAArACsAKwArACsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAANAA0AHgAeACsAKwArACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAKwArACsAKwAEAFAABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQAKwArACsAKwArACsAKwAEAAQABAAEAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAARwBHABUARwAJACsAKwArACsAKwArACsAKwArACsAKwAEAAQAKwArACsAKwArACsAKwArACsAKwArACsAKwArAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXACsAKwArACsAKwArACsAKwBXAFcAVwBXAFcAVwBXAFcAVwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAUQBRAFEAKwArACsAKwArACsAKwArACsAKwArACsAKwBRAFEAUQBRACsAKwArACsAKwArACsAKwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXACsAKwArACsAUABQAFAAUABQAFAAUABQAFAAUABQACsAKwArACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQACsAKwArACsAKwArACsAUABQAFAAUABQAFAAUABQAFAAUAArACsAHgAEAAQADQAEAAQABAAEACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgArACsAKwArACsAKwArACsAKwArAB4AHgAeAB4AHgAeAB4AKwArAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAAQABAAEAAQABAAeAB4AHgAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAB4AHgAEAAQABAAEAAQABAAEAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4ABAAEAAQABAAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4ABAAEAAQAHgArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQACsAKwArACsAKwArACsAKwArACsAKwArAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgArACsAKwArACsAKwArACsAKwAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgArAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AKwBQAFAAKwArAFAAKwArAFAAUAArACsAUABQAFAAUAArAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeACsAUAArAFAAUABQAFAAUABQAFAAKwAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AKwBQAFAAUABQACsAKwBQAFAAUABQAFAAUABQAFAAKwBQAFAAUABQAFAAUABQACsAHgAeAFAAUABQAFAAUAArAFAAKwArACsAUABQAFAAUABQAFAAUAArAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AKwArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAHgBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgBQAFAAUABQAFAAUABQAFAAUABQAFAAHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAB4AHgAeAB4AHgAeAB4AHgAeACsAKwBLAEsASwBLAEsASwBLAEsASwBLAEsASwBLAEsASwBLAEsASwBLAEsASwBLAEsASwBLAEsASwBLAEsASwBLAEsASwBLAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAeAB4AHgAeAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAeAB4AHgAeAB4AHgAeAB4ABAAeAB4AHgAeAB4AHgAeAB4AHgAeAAQAHgAeAA0ADQANAA0AHgArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwAEAAQABAAEAAQAKwAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArAAQABAAEAAQABAAEAAQAKwAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQAKwArAAQABAAEAAQABAAEAAQAKwAEAAQAKwAEAAQABAAEAAQAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAArACsAKwAEAAQABAAEAAQABAAEAFAAUABQAFAAUABQAFAAKwArAEsASwBLAEsASwBLAEsASwBLAEsAKwArACsAKwBQAB4AKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUAAEAAQABAAEAEsASwBLAEsASwBLAEsASwBLAEsAKwArACsAKwArABsAUABQAFAAUABQACsAKwBQAFAAUABQAFAAUABQAFAAUAAEAAQABAAEAAQABAAEACsAKwArACsAKwArACsAKwArAB4AHgAeAB4ABAAEAAQABAAEAAQABABQACsAKwArACsASwBLAEsASwBLAEsASwBLAEsASwArACsAKwArABYAFgArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAGgBQAFAAUAAaAFAAUABQAFAAKwArACsAKwArACsAKwArACsAKwArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAAeAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQACsAKwBQAFAAUABQACsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAKwBQAFAAKwBQACsAKwBQACsAUABQAFAAUABQAFAAUABQAFAAUAArAFAAUABQAFAAKwBQACsAUAArACsAKwArACsAKwBQACsAKwArACsAUAArAFAAKwBQACsAUABQAFAAKwBQAFAAKwBQACsAKwBQACsAUAArAFAAKwBQACsAUAArAFAAUAArAFAAKwArAFAAUABQAFAAKwBQAFAAUABQAFAAUABQACsAUABQAFAAUAArAFAAUABQAFAAKwBQACsAUABQAFAAUABQAFAAUABQAFAAUAArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAArACsAKwArACsAUABQAFAAKwBQAFAAUABQAFAAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwAeAB4AKwArACsAKwArACsAKwArACsAKwArACsAKwArAE8ATwBPAE8ATwBPAE8ATwBPAE8ATwBPAE8AJQAlACUAHQAdAB0AHQAdAB0AHQAdAB0AHQAdAB0AHQAdAB0AHQAdAB0AHgAeAB0AHQAdAB0AHQAdAB0AHQAdAB0AHQAdAB0AHQAdAB0AHQAdAB4AHgAeACUAJQAlAB0AHQAdAB0AHQAdAB0AHQAdAB0AHQAdAB0AHQAdAB0AHQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQApACkAKQApACkAKQApACkAKQApACkAKQApACkAKQApACkAKQApACkAKQApACkAKQApACkAJQAlACUAJQAlACAAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAeAB4AJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlAB4AHgAlACUAJQAlACUAHgAlACUAJQAlACUAIAAgACAAJQAlACAAJQAlACAAIAAgACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACEAIQAhACEAIQAlACUAIAAgACUAJQAgACAAIAAgACAAIAAgACAAIAAgACAAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAJQAlACUAIAAlACUAJQAlACAAIAAgACUAIAAgACAAJQAlACUAJQAlACUAJQAgACUAIAAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAHgAlAB4AJQAeACUAJQAlACUAJQAgACUAJQAlACUAHgAlAB4AHgAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlAB4AHgAeAB4AHgAeAB4AJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAeAB4AHgAeAB4AHgAeAB4AHgAeACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACAAIAAlACUAJQAlACAAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACAAJQAlACUAJQAgACAAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAHgAeAB4AHgAeAB4AHgAeACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAeAB4AHgAeAB4AHgAlACUAJQAlACUAJQAlACAAIAAgACUAJQAlACAAIAAgACAAIAAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeABcAFwAXABUAFQAVAB4AHgAeAB4AJQAlACUAIAAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACAAIAAgACUAJQAlACUAJQAlACUAJQAlACAAJQAlACUAJQAlACUAJQAlACUAJQAlACAAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AJQAlACUAJQAlACUAJQAlACUAJQAlACUAHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AJQAlACUAJQAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeACUAJQAlACUAJQAlACUAJQAeAB4AHgAeAB4AHgAeAB4AHgAeACUAJQAlACUAJQAlAB4AHgAeAB4AHgAeAB4AHgAlACUAJQAlACUAJQAlACUAHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAgACUAJQAgACUAJQAlACUAJQAlACUAJQAgACAAIAAgACAAIAAgACAAJQAlACUAJQAlACUAIAAlACUAJQAlACUAJQAlACUAJQAgACAAIAAgACAAIAAgACAAIAAgACUAJQAgACAAIAAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAgACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACAAIAAlACAAIAAlACAAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAgACAAIAAlACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAJQAlAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AKwAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArAEsASwBLAEsASwBLAEsASwBLAEsAKwArACsAKwArACsAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAKwArAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXACUAJQBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwAlACUAJQAlACUAJQAlACUAJQAlACUAVwBXACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAKwAEACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArAA=="),L=Array.isArray(m)?function(A){for(var e=A.length,t=[],r=0;r<e;r+=4)t.push(A[r+3]<<24|A[r+2]<<16|A[r+1]<<8|A[r]);return t}(m):new Uint32Array(m),b=Array.isArray(m)?function(A){for(var e=A.length,t=[],r=0;r<e;r+=2)t.push(A[r+1]<<8|A[r]);return t}(m):new Uint16Array(m),y=w(b,12,L[4]/2),K=2===L[5]?w(b,(24+L[4])/2):(m=L,b=Math.ceil((24+L[4])/4),m.slice?m.slice(b,K):new Uint32Array(Array.prototype.slice.call(m,b,K))),new U(L[0],L[1],L[2],L[3],y,K)),BA=[J,36],nA=[1,2,3,5],sA=[D,8],oA=[P,N],iA=nA.concat(sA),QA=[j,z,$,Z,_],cA=[x,v],aA=(gA.prototype.slice=function(){return g.apply(void 0,this.codePoints.slice(this.start,this.end))},gA);function gA(A,e,t,r){this.codePoints=A,this.required="!"===e,this.start=t,this.end=r}function wA(A,e){var t=Q(A),r=(e=I(t,e))[0],B=e[1],n=e[2],s=t.length,o=0,i=0;return{next:function(){if(s<=i)return{done:!0,value:null};for(var A=tA;i<s&&(A=function(A,e,t,r,B){if(0===t[r])return tA;var n=r-1;if(Array.isArray(B)&&!0===B[n])return tA;var s=n-1,o=1+n,i=e[n],r=0<=s?e[s]:0,B=e[o];if(2===i&&3===B)return tA;if(-1!==nA.indexOf(i))return"!";if(-1!==nA.indexOf(B))return tA;if(-1!==sA.indexOf(B))return tA;if(8===E(n,e))return"÷";if(11===rA.get(A[n]))return tA;if((i===Y||i===W)&&11===rA.get(A[o]))return tA;if(7===i||7===B)return tA;if(9===i)return tA;if(-1===[D,v,x].indexOf(i)&&9===B)return tA;if(-1!==[M,S,T,k,X].indexOf(B))return tA;if(E(n,e)===V)return tA;if(p(23,V,n,e))return tA;if(p([M,S],O,n,e))return tA;if(p(12,12,n,e))return tA;if(i===D)return"÷";if(23===i||23===B)return tA;if(16===B||16===i)return"÷";if(-1!==[v,x,O].indexOf(B)||14===i)return tA;if(36===r&&-1!==cA.indexOf(i))return tA;if(i===X&&36===B)return tA;if(B===G)return tA;if(-1!==BA.indexOf(B)&&i===R||-1!==BA.indexOf(i)&&B===R)return tA;if(i===P&&-1!==[q,Y,W].indexOf(B)||-1!==[q,Y,W].indexOf(i)&&B===N)return tA;if(-1!==BA.indexOf(i)&&-1!==oA.indexOf(B)||-1!==oA.indexOf(i)&&-1!==BA.indexOf(B))return tA;if(-1!==[P,N].indexOf(i)&&(B===R||-1!==[V,x].indexOf(B)&&e[1+o]===R)||-1!==[V,x].indexOf(i)&&B===R||i===R&&-1!==[R,X,k].indexOf(B))return tA;if(-1!==[R,X,k,M,S].indexOf(B))for(var Q=n;0<=Q;){if((c=e[Q])===R)return tA;if(-1===[X,k].indexOf(c))break;Q--}if(-1!==[P,N].indexOf(B))for(var c,Q=-1!==[M,S].indexOf(i)?s:n;0<=Q;){if((c=e[Q])===R)return tA;if(-1===[X,k].indexOf(c))break;Q--}if(j===i&&-1!==[j,z,Z,_].indexOf(B)||-1!==[z,Z].indexOf(i)&&-1!==[z,$].indexOf(B)||-1!==[$,_].indexOf(i)&&B===$)return tA;if(-1!==QA.indexOf(i)&&-1!==[G,N].indexOf(B)||-1!==QA.indexOf(B)&&i===P)return tA;if(-1!==BA.indexOf(i)&&-1!==BA.indexOf(B))return tA;if(i===k&&-1!==BA.indexOf(B))return tA;if(-1!==BA.concat(R).indexOf(i)&&B===V&&-1===eA.indexOf(A[o])||-1!==BA.concat(R).indexOf(B)&&i===S)return tA;if(41===i&&41===B){for(var a=t[n],g=1;0<a&&41===e[--a];)g++;if(g%2!=0)return tA}return i===Y&&B===W?tA:"÷"}(t,B,r,++i,n))===tA;);if(A===tA&&i!==s)return{done:!0,value:null};var e=new aA(t,A,o,i);return o=i,{value:e,done:!1}}}}function UA(A){return 48<=A&&A<=57}function lA(A){return UA(A)||65<=A&&A<=70||97<=A&&A<=102}function CA(A){return 10===A||9===A||32===A}function uA(A){return 97<=(t=e=A)&&t<=122||65<=(e=e)&&e<=90||128<=A||95===A;var e,t}function FA(A){return uA(A)||UA(A)||45===A}function hA(A,e){return 92===A&&10!==e}function dA(A,e,t){return 45===A?uA(e)||hA(e,t):!!uA(A)||92===A&&10!==e}function fA(A,e,t){return 43===A||45===A?!!UA(e)||46===e&&UA(t):UA(46===A?e:A)}var HA={type:2},pA={type:3},EA={type:4},IA={type:13},yA={type:8},KA={type:21},mA={type:9},LA={type:10},bA={type:11},DA={type:12},vA={type:14},xA={type:23},MA={type:1},SA={type:25},TA={type:24},GA={type:26},OA={type:27},VA={type:28},kA={type:29},RA={type:31},NA={type:32},PA=(XA.prototype.write=function(A){this._value=this._value.concat(Q(A))},XA.prototype.read=function(){for(var A=[],e=this.consumeToken();e!==NA;)A.push(e),e=this.consumeToken();return A},XA.prototype.consumeToken=function(){var A=this.consumeCodePoint();switch(A){case 34:return this.consumeStringToken(34);case 35:var e=this.peekCodePoint(0),t=this.peekCodePoint(1),r=this.peekCodePoint(2);if(FA(e)||hA(t,r)){var B=dA(e,t,r)?2:1;return{type:5,value:this.consumeName(),flags:B}}break;case 36:if(61===this.peekCodePoint(0))return this.consumeCodePoint(),IA;break;case 39:return this.consumeStringToken(39);case 40:return HA;case 41:return pA;case 42:if(61===this.peekCodePoint(0))return this.consumeCodePoint(),vA;break;case 43:if(fA(A,this.peekCodePoint(0),this.peekCodePoint(1)))return this.reconsumeCodePoint(A),this.consumeNumericToken();break;case 44:return EA;case 45:var r=A,B=this.peekCodePoint(0),n=this.peekCodePoint(1);if(fA(r,B,n))return this.reconsumeCodePoint(A),this.consumeNumericToken();if(dA(r,B,n))return this.reconsumeCodePoint(A),this.consumeIdentLikeToken();if(45===B&&62===n)return this.consumeCodePoint(),this.consumeCodePoint(),TA;break;case 46:if(fA(A,this.peekCodePoint(0),this.peekCodePoint(1)))return this.reconsumeCodePoint(A),this.consumeNumericToken();break;case 47:if(42===this.peekCodePoint(0))for(this.consumeCodePoint();;){var s=this.consumeCodePoint();if(42===s&&47===(s=this.consumeCodePoint()))return this.consumeToken();if(-1===s)return this.consumeToken()}break;case 58:return GA;case 59:return OA;case 60:if(33===this.peekCodePoint(0)&&45===this.peekCodePoint(1)&&45===this.peekCodePoint(2))return this.consumeCodePoint(),this.consumeCodePoint(),SA;break;case 64:var n=this.peekCodePoint(0),o=this.peekCodePoint(1),i=this.peekCodePoint(2);if(dA(n,o,i))return{type:7,value:this.consumeName()};break;case 91:return VA;case 92:if(hA(A,this.peekCodePoint(0)))return this.reconsumeCodePoint(A),this.consumeIdentLikeToken();break;case 93:return kA;case 61:if(61===this.peekCodePoint(0))return this.consumeCodePoint(),yA;break;case 123:return bA;case 125:return DA;case 117:case 85:o=this.peekCodePoint(0),i=this.peekCodePoint(1);return 43!==o||!lA(i)&&63!==i||(this.consumeCodePoint(),this.consumeUnicodeRangeToken()),this.reconsumeCodePoint(A),this.consumeIdentLikeToken();case 124:if(61===this.peekCodePoint(0))return this.consumeCodePoint(),mA;if(124===this.peekCodePoint(0))return this.consumeCodePoint(),KA;break;case 126:if(61===this.peekCodePoint(0))return this.consumeCodePoint(),LA;break;case-1:return NA}return CA(A)?(this.consumeWhiteSpace(),RA):UA(A)?(this.reconsumeCodePoint(A),this.consumeNumericToken()):uA(A)?(this.reconsumeCodePoint(A),this.consumeIdentLikeToken()):{type:6,value:g(A)}},XA.prototype.consumeCodePoint=function(){var A=this._value.shift();return void 0===A?-1:A},XA.prototype.reconsumeCodePoint=function(A){this._value.unshift(A)},XA.prototype.peekCodePoint=function(A){return A>=this._value.length?-1:this._value[A]},XA.prototype.consumeUnicodeRangeToken=function(){for(var A=[],e=this.consumeCodePoint();lA(e)&&A.length<6;)A.push(e),e=this.consumeCodePoint();for(var t=!1;63===e&&A.length<6;)A.push(e),e=this.consumeCodePoint(),t=!0;if(t)return{type:30,start:parseInt(g.apply(void 0,A.map(function(A){return 63===A?48:A})),16),end:parseInt(g.apply(void 0,A.map(function(A){return 63===A?70:A})),16)};var r=parseInt(g.apply(void 0,A),16);if(45===this.peekCodePoint(0)&&lA(this.peekCodePoint(1))){this.consumeCodePoint();for(var e=this.consumeCodePoint(),B=[];lA(e)&&B.length<6;)B.push(e),e=this.consumeCodePoint();return{type:30,start:r,end:parseInt(g.apply(void 0,B),16)}}return{type:30,start:r,end:r}},XA.prototype.consumeIdentLikeToken=function(){var A=this.consumeName();return"url"===A.toLowerCase()&&40===this.peekCodePoint(0)?(this.consumeCodePoint(),this.consumeUrlToken()):40===this.peekCodePoint(0)?(this.consumeCodePoint(),{type:19,value:A}):{type:20,value:A}},XA.prototype.consumeUrlToken=function(){var A=[];if(this.consumeWhiteSpace(),-1===this.peekCodePoint(0))return{type:22,value:""};var e,t=this.peekCodePoint(0);if(39===t||34===t){t=this.consumeStringToken(this.consumeCodePoint());return 0===t.type&&(this.consumeWhiteSpace(),-1===this.peekCodePoint(0)||41===this.peekCodePoint(0))?(this.consumeCodePoint(),{type:22,value:t.value}):(this.consumeBadUrlRemnants(),xA)}for(;;){var r=this.consumeCodePoint();if(-1===r||41===r)return{type:22,value:g.apply(void 0,A)};if(CA(r))return this.consumeWhiteSpace(),-1===this.peekCodePoint(0)||41===this.peekCodePoint(0)?(this.consumeCodePoint(),{type:22,value:g.apply(void 0,A)}):(this.consumeBadUrlRemnants(),xA);if(34===r||39===r||40===r||(0<=(e=r)&&e<=8||11===e||14<=e&&e<=31||127===e))return this.consumeBadUrlRemnants(),xA;if(92===r){if(!hA(r,this.peekCodePoint(0)))return this.consumeBadUrlRemnants(),xA;A.push(this.consumeEscapedCodePoint())}else A.push(r)}},XA.prototype.consumeWhiteSpace=function(){for(;CA(this.peekCodePoint(0));)this.consumeCodePoint()},XA.prototype.consumeBadUrlRemnants=function(){for(;;){var A=this.consumeCodePoint();if(41===A||-1===A)return;hA(A,this.peekCodePoint(0))&&this.consumeEscapedCodePoint()}},XA.prototype.consumeStringSlice=function(A){for(var e="";0<A;){var t=Math.min(5e4,A);e+=g.apply(void 0,this._value.splice(0,t)),A-=t}return this._value.shift(),e},XA.prototype.consumeStringToken=function(A){for(var e="",t=0;;){var r,B=this._value[t];if(-1===B||void 0===B||B===A)return{type:0,value:e+=this.consumeStringSlice(t)};if(10===B)return this._value.splice(0,t),MA;92!==B||-1!==(r=this._value[t+1])&&void 0!==r&&(10===r?(e+=this.consumeStringSlice(t),t=-1,this._value.shift()):hA(B,r)&&(e+=this.consumeStringSlice(t),e+=g(this.consumeEscapedCodePoint()),t=-1)),t++}},XA.prototype.consumeNumber=function(){var A=[],e=4;for(43!==(t=this.peekCodePoint(0))&&45!==t||A.push(this.consumeCodePoint());UA(this.peekCodePoint(0));)A.push(this.consumeCodePoint());var t=this.peekCodePoint(0),r=this.peekCodePoint(1);if(46===t&&UA(r))for(A.push(this.consumeCodePoint(),this.consumeCodePoint()),e=8;UA(this.peekCodePoint(0));)A.push(this.consumeCodePoint());t=this.peekCodePoint(0);var r=this.peekCodePoint(1),B=this.peekCodePoint(2);if((69===t||101===t)&&((43===r||45===r)&&UA(B)||UA(r)))for(A.push(this.consumeCodePoint(),this.consumeCodePoint()),e=8;UA(this.peekCodePoint(0));)A.push(this.consumeCodePoint());return[function(A){var e=0,t=1;43!==A[e]&&45!==A[e]||(45===A[e]&&(t=-1),e++);for(var r=[];UA(A[e]);)r.push(A[e++]);var B=r.length?parseInt(g.apply(void 0,r),10):0;46===A[e]&&e++;for(var n=[];UA(A[e]);)n.push(A[e++]);var s=n.length,o=s?parseInt(g.apply(void 0,n),10):0;69!==A[e]&&101!==A[e]||e++;var i=1;43!==A[e]&&45!==A[e]||(45===A[e]&&(i=-1),e++);for(var Q=[];UA(A[e]);)Q.push(A[e++]);var c=Q.length?parseInt(g.apply(void 0,Q),10):0;return t*(B+o*Math.pow(10,-s))*Math.pow(10,i*c)}(A),e]},XA.prototype.consumeNumericToken=function(){var A=this.consumeNumber(),e=A[0],t=A[1],r=this.peekCodePoint(0),B=this.peekCodePoint(1),A=this.peekCodePoint(2);return dA(r,B,A)?{type:15,number:e,flags:t,unit:this.consumeName()}:37===r?(this.consumeCodePoint(),{type:16,number:e,flags:t}):{type:17,number:e,flags:t}},XA.prototype.consumeEscapedCodePoint=function(){var A,e=this.consumeCodePoint();if(lA(e)){for(var t=g(e);lA(this.peekCodePoint(0))&&t.length<6;)t+=g(this.consumeCodePoint());CA(this.peekCodePoint(0))&&this.consumeCodePoint();var r=parseInt(t,16);return 0===r||55296<=(A=r)&&A<=57343||1114111<r?65533:r}return-1===e?65533:e},XA.prototype.consumeName=function(){for(var A="";;){var e=this.consumeCodePoint();if(FA(e))A+=g(e);else{if(!hA(e,this.peekCodePoint(0)))return this.reconsumeCodePoint(e),A;A+=g(this.consumeEscapedCodePoint())}}},XA);function XA(){this._value=[]}var JA=(YA.create=function(A){var e=new PA;return e.write(A),new YA(e.read())},YA.parseValue=function(A){return YA.create(A).parseComponentValue()},YA.parseValues=function(A){return YA.create(A).parseComponentValues()},YA.prototype.parseComponentValue=function(){for(var A=this.consumeToken();31===A.type;)A=this.consumeToken();if(32===A.type)throw new SyntaxError("Error parsing CSS component value, unexpected EOF");this.reconsumeToken(A);for(var e=this.consumeComponentValue();31===(A=this.consumeToken()).type;);if(32===A.type)return e;throw new SyntaxError("Error parsing CSS component value, multiple values found when expecting only one")},YA.prototype.parseComponentValues=function(){for(var A=[];;){var e=this.consumeComponentValue();if(32===e.type)return A;A.push(e),A.push()}},YA.prototype.consumeComponentValue=function(){var A=this.consumeToken();switch(A.type){case 11:case 28:case 2:return this.consumeSimpleBlock(A.type);case 19:return this.consumeFunction(A)}return A},YA.prototype.consumeSimpleBlock=function(A){for(var e={type:A,values:[]},t=this.consumeToken();;){if(32===t.type||ce(t,A))return e;this.reconsumeToken(t),e.values.push(this.consumeComponentValue()),t=this.consumeToken()}},YA.prototype.consumeFunction=function(A){for(var e={name:A.value,values:[],type:18};;){var t=this.consumeToken();if(32===t.type||3===t.type)return e;this.reconsumeToken(t),e.values.push(this.consumeComponentValue())}},YA.prototype.consumeToken=function(){var A=this._tokens.shift();return void 0===A?NA:A},YA.prototype.reconsumeToken=function(A){this._tokens.unshift(A)},YA);function YA(A){this._tokens=A}function WA(A){return 15===A.type}function ZA(A){return 17===A.type}function _A(A){return 20===A.type}function qA(A){return 0===A.type}function jA(A,e){return _A(A)&&A.value===e}function zA(A){return 31!==A.type}function $A(A){return 31!==A.type&&4!==A.type}function Ae(A){var e=[],t=[];return A.forEach(function(A){if(4===A.type){if(0===t.length)throw new Error("Error parsing function args, zero tokens for arg");return e.push(t),void(t=[])}31!==A.type&&t.push(A)}),t.length&&e.push(t),e}function ee(A){return 17===A.type||15===A.type}function te(A){return 16===A.type||ee(A)}function re(A){return 1<A.length?[A[0],A[1]]:[A[0]]}function Be(A,e,t){var r=A[0],A=A[1];return[Ue(r,e),Ue(void 0!==A?A:r,t)]}function ne(A){return 15===A.type&&("deg"===A.unit||"grad"===A.unit||"rad"===A.unit||"turn"===A.unit)}function se(A){switch(A.filter(_A).map(function(A){return A.value}).join(" ")){case"to bottom right":case"to right bottom":case"left top":case"top left":return[ae,ae];case"to top":case"bottom":return Ce(0);case"to bottom left":case"to left bottom":case"right top":case"top right":return[ae,we];case"to right":case"left":return Ce(90);case"to top left":case"to left top":case"right bottom":case"bottom right":return[we,we];case"to bottom":case"top":return Ce(180);case"to top right":case"to right top":case"left bottom":case"bottom left":return[we,ae];case"to left":case"right":return Ce(270)}return 0}function oe(A){return 0==(255&A)}function ie(A){var e=255&A,t=255&A>>8,r=255&A>>16,A=255&A>>24;return e<255?"rgba("+A+","+r+","+t+","+e/255+")":"rgb("+A+","+r+","+t+")"}function Qe(A,e){if(17===A.type)return A.number;if(16!==A.type)return 0;var t=3===e?1:255;return 3===e?A.number/100*t:Math.round(A.number/100*t)}var ce=function(A,e){return 11===e&&12===A.type||(28===e&&29===A.type||2===e&&3===A.type)},ae={type:17,number:0,flags:4},ge={type:16,number:50,flags:4},we={type:16,number:100,flags:4},Ue=function(A,e){if(16===A.type)return A.number/100*e;if(WA(A))switch(A.unit){case"rem":case"em":return 16*A.number;default:return A.number}return A.number},le=function(A,e){if(15===e.type)switch(e.unit){case"deg":return Math.PI*e.number/180;case"grad":return Math.PI/200*e.number;case"rad":return e.number;case"turn":return 2*Math.PI*e.number}throw new Error("Unsupported angle type")},Ce=function(A){return Math.PI*A/180},ue=function(A,e){if(18===e.type){var t=me[e.name];if(void 0===t)throw new Error('Attempting to parse an unsupported color function "'+e.name+'"');return t(A,e.values)}if(5===e.type){if(3===e.value.length){var r=e.value.substring(0,1),B=e.value.substring(1,2),n=e.value.substring(2,3);return Fe(parseInt(r+r,16),parseInt(B+B,16),parseInt(n+n,16),1)}if(4===e.value.length){var r=e.value.substring(0,1),B=e.value.substring(1,2),n=e.value.substring(2,3),s=e.value.substring(3,4);return Fe(parseInt(r+r,16),parseInt(B+B,16),parseInt(n+n,16),parseInt(s+s,16)/255)}if(6===e.value.length){r=e.value.substring(0,2),B=e.value.substring(2,4),n=e.value.substring(4,6);return Fe(parseInt(r,16),parseInt(B,16),parseInt(n,16),1)}if(8===e.value.length){r=e.value.substring(0,2),B=e.value.substring(2,4),n=e.value.substring(4,6),s=e.value.substring(6,8);return Fe(parseInt(r,16),parseInt(B,16),parseInt(n,16),parseInt(s,16)/255)}}if(20===e.type){e=Le[e.value.toUpperCase()];if(void 0!==e)return e}return Le.TRANSPARENT},Fe=function(A,e,t,r){return(A<<24|e<<16|t<<8|Math.round(255*r)<<0)>>>0},he=function(A,e){e=e.filter($A);if(3===e.length){var t=e.map(Qe),r=t[0],B=t[1],t=t[2];return Fe(r,B,t,1)}if(4!==e.length)return 0;e=e.map(Qe),r=e[0],B=e[1],t=e[2],e=e[3];return Fe(r,B,t,e)};function de(A,e,t){return t<0&&(t+=1),1<=t&&--t,t<1/6?(e-A)*t*6+A:t<.5?e:t<2/3?6*(e-A)*(2/3-t)+A:A}function fe(A,e){return ue(A,JA.create(e).parseComponentValue())}function He(A,e){return A=ue(A,e[0]),(e=e[1])&&te(e)?{color:A,stop:e}:{color:A,stop:null}}function pe(A,t){var e=A[0],r=A[A.length-1];null===e.stop&&(e.stop=ae),null===r.stop&&(r.stop=we);for(var B=[],n=0,s=0;s<A.length;s++){var o=A[s].stop;null!==o?(n<(o=Ue(o,t))?B.push(o):B.push(n),n=o):B.push(null)}for(var i=null,s=0;s<B.length;s++){var Q=B[s];if(null===Q)null===i&&(i=s);else if(null!==i){for(var c=s-i,a=(Q-B[i-1])/(1+c),g=1;g<=c;g++)B[i+g-1]=a*g;i=null}}return A.map(function(A,e){return{color:A.color,stop:Math.max(Math.min(1,B[e]/t),0)}})}function Ee(A,e,t){var r="number"==typeof A?A:(s=e/2,r=(n=t)/2,s=Ue((B=A)[0],e)-s,n=r-Ue(B[1],n),(Math.atan2(n,s)+2*Math.PI)%(2*Math.PI)),B=Math.abs(e*Math.sin(r))+Math.abs(t*Math.cos(r)),n=e/2,s=t/2,e=B/2,t=Math.sin(r-Math.PI/2)*e,e=Math.cos(r-Math.PI/2)*e;return[B,n-e,n+e,s-t,s+t]}function Ie(A,e){return Math.sqrt(A*A+e*e)}function ye(A,e,B,n,s){return[[0,0],[0,e],[A,0],[A,e]].reduce(function(A,e){var t=e[0],r=e[1],r=Ie(B-t,n-r);return(s?r<A.optimumDistance:r>A.optimumDistance)?{optimumCorner:e,optimumDistance:r}:A},{optimumDistance:s?1/0:-1/0,optimumCorner:null}).optimumCorner}var Ke=function(A,e){var t=e.filter($A),r=t[0],B=t[1],n=t[2],e=t[3],t=(17===r.type?Ce(r.number):le(A,r))/(2*Math.PI),A=te(B)?B.number/100:0,r=te(n)?n.number/100:0,B=void 0!==e&&te(e)?Ue(e,1):1;if(0==A)return Fe(255*r,255*r,255*r,1);n=r<=.5?r*(1+A):r+A-r*A,e=2*r-n,A=de(e,n,t+1/3),r=de(e,n,t),t=de(e,n,t-1/3);return Fe(255*A,255*r,255*t,B)},me={hsl:Ke,hsla:Ke,rgb:he,rgba:he},Le={ALICEBLUE:4042850303,ANTIQUEWHITE:4209760255,AQUA:16777215,AQUAMARINE:2147472639,AZURE:4043309055,BEIGE:4126530815,BISQUE:4293182719,BLACK:255,BLANCHEDALMOND:4293643775,BLUE:65535,BLUEVIOLET:2318131967,BROWN:2771004159,BURLYWOOD:3736635391,CADETBLUE:1604231423,CHARTREUSE:2147418367,CHOCOLATE:3530104575,CORAL:4286533887,CORNFLOWERBLUE:1687547391,CORNSILK:4294499583,CRIMSON:3692313855,CYAN:16777215,DARKBLUE:35839,DARKCYAN:9145343,DARKGOLDENROD:3095837695,DARKGRAY:2846468607,DARKGREEN:6553855,DARKGREY:2846468607,DARKKHAKI:3182914559,DARKMAGENTA:2332068863,DARKOLIVEGREEN:1433087999,DARKORANGE:4287365375,DARKORCHID:2570243327,DARKRED:2332033279,DARKSALMON:3918953215,DARKSEAGREEN:2411499519,DARKSLATEBLUE:1211993087,DARKSLATEGRAY:793726975,DARKSLATEGREY:793726975,DARKTURQUOISE:13554175,DARKVIOLET:2483082239,DEEPPINK:4279538687,DEEPSKYBLUE:12582911,DIMGRAY:1768516095,DIMGREY:1768516095,DODGERBLUE:512819199,FIREBRICK:2988581631,FLORALWHITE:4294635775,FORESTGREEN:579543807,FUCHSIA:4278255615,GAINSBORO:3705462015,GHOSTWHITE:4177068031,GOLD:4292280575,GOLDENROD:3668254975,GRAY:2155905279,GREEN:8388863,GREENYELLOW:2919182335,GREY:2155905279,HONEYDEW:4043305215,HOTPINK:4285117695,INDIANRED:3445382399,INDIGO:1258324735,IVORY:4294963455,KHAKI:4041641215,LAVENDER:3873897215,LAVENDERBLUSH:4293981695,LAWNGREEN:2096890111,LEMONCHIFFON:4294626815,LIGHTBLUE:2916673279,LIGHTCORAL:4034953471,LIGHTCYAN:3774873599,LIGHTGOLDENRODYELLOW:4210742015,LIGHTGRAY:3553874943,LIGHTGREEN:2431553791,LIGHTGREY:3553874943,LIGHTPINK:4290167295,LIGHTSALMON:4288707327,LIGHTSEAGREEN:548580095,LIGHTSKYBLUE:2278488831,LIGHTSLATEGRAY:2005441023,LIGHTSLATEGREY:2005441023,LIGHTSTEELBLUE:2965692159,LIGHTYELLOW:4294959359,LIME:16711935,LIMEGREEN:852308735,LINEN:4210091775,MAGENTA:4278255615,MAROON:2147483903,MEDIUMAQUAMARINE:1724754687,MEDIUMBLUE:52735,MEDIUMORCHID:3126187007,MEDIUMPURPLE:2473647103,MEDIUMSEAGREEN:1018393087,MEDIUMSLATEBLUE:2070474495,MEDIUMSPRINGGREEN:16423679,MEDIUMTURQUOISE:1221709055,MEDIUMVIOLETRED:3340076543,MIDNIGHTBLUE:421097727,MINTCREAM:4127193855,MISTYROSE:4293190143,MOCCASIN:4293178879,NAVAJOWHITE:4292783615,NAVY:33023,OLDLACE:4260751103,OLIVE:2155872511,OLIVEDRAB:1804477439,ORANGE:4289003775,ORANGERED:4282712319,ORCHID:3664828159,PALEGOLDENROD:4008225535,PALEGREEN:2566625535,PALETURQUOISE:2951671551,PALEVIOLETRED:3681588223,PAPAYAWHIP:4293907967,PEACHPUFF:4292524543,PERU:3448061951,PINK:4290825215,PLUM:3718307327,POWDERBLUE:2967529215,PURPLE:2147516671,REBECCAPURPLE:1714657791,RED:4278190335,ROSYBROWN:3163525119,ROYALBLUE:1097458175,SADDLEBROWN:2336560127,SALMON:4202722047,SANDYBROWN:4104413439,SEAGREEN:780883967,SEASHELL:4294307583,SIENNA:2689740287,SILVER:3233857791,SKYBLUE:2278484991,SLATEBLUE:1784335871,SLATEGRAY:1887473919,SLATEGREY:1887473919,SNOW:4294638335,SPRINGGREEN:16744447,STEELBLUE:1182971135,TAN:3535047935,TEAL:8421631,THISTLE:3636451583,TOMATO:4284696575,TRANSPARENT:0,TURQUOISE:1088475391,VIOLET:4001558271,WHEAT:4125012991,WHITE:4294967295,WHITESMOKE:4126537215,YELLOW:4294902015,YELLOWGREEN:2597139199},be={name:"background-clip",initialValue:"border-box",prefix:!1,type:1,parse:function(A,e){return e.map(function(A){if(_A(A))switch(A.value){case"padding-box":return 1;case"content-box":return 2}return 0})}},De={name:"background-color",initialValue:"transparent",prefix:!1,type:3,format:"color"},Ke=function(t,A){var r=Ce(180),B=[];return Ae(A).forEach(function(A,e){if(0===e){e=A[0];if(20===e.type&&-1!==["top","left","right","bottom"].indexOf(e.value))return void(r=se(A));if(ne(e))return void(r=(le(t,e)+Ce(270))%Ce(360))}A=He(t,A);B.push(A)}),{angle:r,stops:B,type:1}},ve="closest-side",xe="farthest-side",Me="closest-corner",Se="farthest-corner",Te="ellipse",Ge="contain",he=function(r,A){var B=0,n=3,s=[],o=[];return Ae(A).forEach(function(A,e){var t=!0;0===e?t=A.reduce(function(A,e){if(_A(e))switch(e.value){case"center":return o.push(ge),!1;case"top":case"left":return o.push(ae),!1;case"right":case"bottom":return o.push(we),!1}else if(te(e)||ee(e))return o.push(e),!1;return A},t):1===e&&(t=A.reduce(function(A,e){if(_A(e))switch(e.value){case"circle":return B=0,!1;case Te:return!(B=1);case Ge:case ve:return n=0,!1;case xe:return!(n=1);case Me:return!(n=2);case"cover":case Se:return!(n=3)}else if(ee(e)||te(e))return(n=!Array.isArray(n)?[]:n).push(e),!1;return A},t)),t&&(A=He(r,A),s.push(A))}),{size:n,shape:B,stops:s,position:o,type:2}},Oe=function(A,e){if(22===e.type){var t={url:e.value,type:0};return A.cache.addImage(e.value),t}if(18!==e.type)throw new Error("Unsupported image type "+e.type);t=ke[e.name];if(void 0===t)throw new Error('Attempting to parse an unsupported image function "'+e.name+'"');return t(A,e.values)};var Ve,ke={"linear-gradient":function(t,A){var r=Ce(180),B=[];return Ae(A).forEach(function(A,e){if(0===e){e=A[0];if(20===e.type&&"to"===e.value)return void(r=se(A));if(ne(e))return void(r=le(t,e))}A=He(t,A);B.push(A)}),{angle:r,stops:B,type:1}},"-moz-linear-gradient":Ke,"-ms-linear-gradient":Ke,"-o-linear-gradient":Ke,"-webkit-linear-gradient":Ke,"radial-gradient":function(B,A){var n=0,s=3,o=[],i=[];return Ae(A).forEach(function(A,e){var t,r=!0;0===e&&(t=!1,r=A.reduce(function(A,e){if(t)if(_A(e))switch(e.value){case"center":return i.push(ge),A;case"top":case"left":return i.push(ae),A;case"right":case"bottom":return i.push(we),A}else(te(e)||ee(e))&&i.push(e);else if(_A(e))switch(e.value){case"circle":return n=0,!1;case Te:return!(n=1);case"at":return!(t=!0);case ve:return s=0,!1;case"cover":case xe:return!(s=1);case Ge:case Me:return!(s=2);case Se:return!(s=3)}else if(ee(e)||te(e))return(s=!Array.isArray(s)?[]:s).push(e),!1;return A},r)),r&&(A=He(B,A),o.push(A))}),{size:s,shape:n,stops:o,position:i,type:2}},"-moz-radial-gradient":he,"-ms-radial-gradient":he,"-o-radial-gradient":he,"-webkit-radial-gradient":he,"-webkit-gradient":function(r,A){var e=Ce(180),B=[],n=1;return Ae(A).forEach(function(A,e){var t,A=A[0];if(0===e){if(_A(A)&&"linear"===A.value)return void(n=1);if(_A(A)&&"radial"===A.value)return void(n=2)}18===A.type&&("from"===A.name?(t=ue(r,A.values[0]),B.push({stop:ae,color:t})):"to"===A.name?(t=ue(r,A.values[0]),B.push({stop:we,color:t})):"color-stop"!==A.name||2===(A=A.values.filter($A)).length&&(t=ue(r,A[1]),A=A[0],ZA(A)&&B.push({stop:{type:16,number:100*A.number,flags:A.flags},color:t})))}),1===n?{angle:(e+Ce(180))%Ce(360),stops:B,type:n}:{size:3,shape:0,stops:B,position:[],type:n}}},Re={name:"background-image",initialValue:"none",type:1,prefix:!1,parse:function(e,A){if(0===A.length)return[];var t=A[0];return 20===t.type&&"none"===t.value?[]:A.filter(function(A){return $A(A)&&!(20===(A=A).type&&"none"===A.value||18===A.type&&!ke[A.name])}).map(function(A){return Oe(e,A)})}},Ne={name:"background-origin",initialValue:"border-box",prefix:!1,type:1,parse:function(A,e){return e.map(function(A){if(_A(A))switch(A.value){case"padding-box":return 1;case"content-box":return 2}return 0})}},Pe={name:"background-position",initialValue:"0% 0%",type:1,prefix:!1,parse:function(A,e){return Ae(e).map(function(A){return A.filter(te)}).map(re)}},Xe={name:"background-repeat",initialValue:"repeat",prefix:!1,type:1,parse:function(A,e){return Ae(e).map(function(A){return A.filter(_A).map(function(A){return A.value}).join(" ")}).map(Je)}},Je=function(A){switch(A){case"no-repeat":return 1;case"repeat-x":case"repeat no-repeat":return 2;case"repeat-y":case"no-repeat repeat":return 3;default:return 0}};(he=Ve=Ve||{}).AUTO="auto",he.CONTAIN="contain";function Ye(A,e){return _A(A)&&"normal"===A.value?1.2*e:17===A.type?e*A.number:te(A)?Ue(A,e):e}var We,Ze,_e={name:"background-size",initialValue:"0",prefix:!(he.COVER="cover"),type:1,parse:function(A,e){return Ae(e).map(function(A){return A.filter(qe)})}},qe=function(A){return _A(A)||te(A)},he=function(A){return{name:"border-"+A+"-color",initialValue:"transparent",prefix:!1,type:3,format:"color"}},je=he("top"),ze=he("right"),$e=he("bottom"),At=he("left"),he=function(A){return{name:"border-radius-"+A,initialValue:"0 0",prefix:!1,type:1,parse:function(A,e){return re(e.filter(te))}}},et=he("top-left"),tt=he("top-right"),rt=he("bottom-right"),Bt=he("bottom-left"),he=function(A){return{name:"border-"+A+"-style",initialValue:"solid",prefix:!1,type:2,parse:function(A,e){switch(e){case"none":return 0;case"dashed":return 2;case"dotted":return 3;case"double":return 4}return 1}}},nt=he("top"),st=he("right"),ot=he("bottom"),it=he("left"),he=function(A){return{name:"border-"+A+"-width",initialValue:"0",type:0,prefix:!1,parse:function(A,e){return WA(e)?e.number:0}}},Qt=he("top"),ct=he("right"),at=he("bottom"),gt=he("left"),wt={name:"color",initialValue:"transparent",prefix:!1,type:3,format:"color"},Ut={name:"direction",initialValue:"ltr",prefix:!1,type:2,parse:function(A,e){return"rtl"!==e?0:1}},lt={name:"display",initialValue:"inline-block",prefix:!1,type:1,parse:function(A,e){return e.filter(_A).reduce(function(A,e){return A|Ct(e.value)},0)}},Ct=function(A){switch(A){case"block":case"-webkit-box":return 2;case"inline":return 4;case"run-in":return 8;case"flow":return 16;case"flow-root":return 32;case"table":return 64;case"flex":case"-webkit-flex":return 128;case"grid":case"-ms-grid":return 256;case"ruby":return 512;case"subgrid":return 1024;case"list-item":return 2048;case"table-row-group":return 4096;case"table-header-group":return 8192;case"table-footer-group":return 16384;case"table-row":return 32768;case"table-cell":return 65536;case"table-column-group":return 131072;case"table-column":return 262144;case"table-caption":return 524288;case"ruby-base":return 1048576;case"ruby-text":return 2097152;case"ruby-base-container":return 4194304;case"ruby-text-container":return 8388608;case"contents":return 16777216;case"inline-block":return 33554432;case"inline-list-item":return 67108864;case"inline-table":return 134217728;case"inline-flex":return 268435456;case"inline-grid":return 536870912}return 0},ut={name:"float",initialValue:"none",prefix:!1,type:2,parse:function(A,e){switch(e){case"left":return 1;case"right":return 2;case"inline-start":return 3;case"inline-end":return 4}return 0}},Ft={name:"letter-spacing",initialValue:"0",prefix:!1,type:0,parse:function(A,e){return!(20===e.type&&"normal"===e.value||17!==e.type&&15!==e.type)?e.number:0}},ht={name:"line-break",initialValue:(he=We=We||{}).NORMAL="normal",prefix:!(he.STRICT="strict"),type:2,parse:function(A,e){return"strict"!==e?We.NORMAL:We.STRICT}},dt={name:"line-height",initialValue:"normal",prefix:!1,type:4},ft={name:"list-style-image",initialValue:"none",type:0,prefix:!1,parse:function(A,e){return 20===e.type&&"none"===e.value?null:Oe(A,e)}},Ht={name:"list-style-position",initialValue:"outside",prefix:!1,type:2,parse:function(A,e){return"inside"!==e?1:0}},pt={name:"list-style-type",initialValue:"none",prefix:!1,type:2,parse:function(A,e){switch(e){case"disc":return 0;case"circle":return 1;case"square":return 2;case"decimal":return 3;case"cjk-decimal":return 4;case"decimal-leading-zero":return 5;case"lower-roman":return 6;case"upper-roman":return 7;case"lower-greek":return 8;case"lower-alpha":return 9;case"upper-alpha":return 10;case"arabic-indic":return 11;case"armenian":return 12;case"bengali":return 13;case"cambodian":return 14;case"cjk-earthly-branch":return 15;case"cjk-heavenly-stem":return 16;case"cjk-ideographic":return 17;case"devanagari":return 18;case"ethiopic-numeric":return 19;case"georgian":return 20;case"gujarati":return 21;case"gurmukhi":case"hebrew":return 22;case"hiragana":return 23;case"hiragana-iroha":return 24;case"japanese-formal":return 25;case"japanese-informal":return 26;case"kannada":return 27;case"katakana":return 28;case"katakana-iroha":return 29;case"khmer":return 30;case"korean-hangul-formal":return 31;case"korean-hanja-formal":return 32;case"korean-hanja-informal":return 33;case"lao":return 34;case"lower-armenian":return 35;case"malayalam":return 36;case"mongolian":return 37;case"myanmar":return 38;case"oriya":return 39;case"persian":return 40;case"simp-chinese-formal":return 41;case"simp-chinese-informal":return 42;case"tamil":return 43;case"telugu":return 44;case"thai":return 45;case"tibetan":return 46;case"trad-chinese-formal":return 47;case"trad-chinese-informal":return 48;case"upper-armenian":return 49;case"disclosure-open":return 50;case"disclosure-closed":return 51;default:return-1}}},he=function(A){return{name:"margin-"+A,initialValue:"0",prefix:!1,type:4}},Et=he("top"),It=he("right"),yt=he("bottom"),Kt=he("left"),mt={name:"overflow",initialValue:"visible",prefix:!1,type:1,parse:function(A,e){return e.filter(_A).map(function(A){switch(A.value){case"hidden":return 1;case"scroll":return 2;case"clip":return 3;case"auto":return 4;default:return 0}})}},Lt={name:"overflow-wrap",initialValue:"normal",prefix:!1,type:2,parse:function(A,e){return"break-word"!==e?"normal":"break-word"}},he=function(A){return{name:"padding-"+A,initialValue:"0",prefix:!1,type:3,format:"length-percentage"}},bt=he("top"),Dt=he("right"),vt=he("bottom"),xt=he("left"),Mt={name:"text-align",initialValue:"left",prefix:!1,type:2,parse:function(A,e){switch(e){case"right":return 2;case"center":case"justify":return 1;default:return 0}}},St={name:"position",initialValue:"static",prefix:!1,type:2,parse:function(A,e){switch(e){case"relative":return 1;case"absolute":return 2;case"fixed":return 3;case"sticky":return 4}return 0}},Tt={name:"text-shadow",initialValue:"none",type:1,prefix:!1,parse:function(n,A){return 1===A.length&&jA(A[0],"none")?[]:Ae(A).map(function(A){for(var e={color:Le.TRANSPARENT,offsetX:ae,offsetY:ae,blur:ae},t=0,r=0;r<A.length;r++){var B=A[r];ee(B)?(0===t?e.offsetX=B:1===t?e.offsetY=B:e.blur=B,t++):e.color=ue(n,B)}return e})}},Gt={name:"text-transform",initialValue:"none",prefix:!1,type:2,parse:function(A,e){switch(e){case"uppercase":return 2;case"lowercase":return 1;case"capitalize":return 3}return 0}},Ot={name:"transform",initialValue:"none",prefix:!0,type:0,parse:function(A,e){if(20===e.type&&"none"===e.value)return null;if(18!==e.type)return null;var t=Vt[e.name];if(void 0===t)throw new Error('Attempting to parse an unsupported transform function "'+e.name+'"');return t(e.values)}},Vt={matrix:function(A){A=A.filter(function(A){return 17===A.type}).map(function(A){return A.number});return 6===A.length?A:null},matrix3d:function(A){var e=A.filter(function(A){return 17===A.type}).map(function(A){return A.number}),t=e[0],r=e[1];e[2],e[3];var B=e[4],n=e[5];e[6],e[7],e[8],e[9],e[10],e[11];var s=e[12],A=e[13];return e[14],e[15],16===e.length?[t,r,B,n,s,A]:null}},he={type:16,number:50,flags:4},kt=[he,he],Rt={name:"transform-origin",initialValue:"50% 50%",prefix:!0,type:1,parse:function(A,e){e=e.filter(te);return 2!==e.length?kt:[e[0],e[1]]}},Nt={name:"visible",initialValue:"none",prefix:!1,type:2,parse:function(A,e){switch(e){case"hidden":return 1;case"collapse":return 2;default:return 0}}};(he=Ze=Ze||{}).NORMAL="normal",he.BREAK_ALL="break-all";function Pt(A,e){return 0!=(A&e)}function Xt(A,e,t){return(A=A&&A[Math.min(e,A.length-1)])?t?A.open:A.close:""}var Jt={name:"word-break",initialValue:"normal",prefix:!(he.KEEP_ALL="keep-all"),type:2,parse:function(A,e){switch(e){case"break-all":return Ze.BREAK_ALL;case"keep-all":return Ze.KEEP_ALL;default:return Ze.NORMAL}}},Yt={name:"z-index",initialValue:"auto",prefix:!1,type:0,parse:function(A,e){if(20===e.type)return{auto:!0,order:0};if(ZA(e))return{auto:!1,order:e.number};throw new Error("Invalid z-index number parsed")}},Wt=function(A,e){if(15===e.type)switch(e.unit.toLowerCase()){case"s":return 1e3*e.number;case"ms":return e.number}throw new Error("Unsupported time type")},Zt={name:"opacity",initialValue:"1",type:0,prefix:!1,parse:function(A,e){return ZA(e)?e.number:1}},_t={name:"text-decoration-color",initialValue:"transparent",prefix:!1,type:3,format:"color"},qt={name:"text-decoration-line",initialValue:"none",prefix:!1,type:1,parse:function(A,e){return e.filter(_A).map(function(A){switch(A.value){case"underline":return 1;case"overline":return 2;case"line-through":return 3;case"none":return 4}return 0}).filter(function(A){return 0!==A})}},jt={name:"font-family",initialValue:"",prefix:!1,type:1,parse:function(A,e){var t=[],r=[];return e.forEach(function(A){switch(A.type){case 20:case 0:t.push(A.value);break;case 17:t.push(A.number.toString());break;case 4:r.push(t.join(" ")),t.length=0}}),t.length&&r.push(t.join(" ")),r.map(function(A){return-1===A.indexOf(" ")?A:"'"+A+"'"})}},zt={name:"font-size",initialValue:"0",prefix:!1,type:3,format:"length"},$t={name:"font-weight",initialValue:"normal",type:0,prefix:!1,parse:function(A,e){return ZA(e)?e.number:!_A(e)||"bold"!==e.value?400:700}},Ar={name:"font-variant",initialValue:"none",type:1,prefix:!1,parse:function(A,e){return e.filter(_A).map(function(A){return A.value})}},er={name:"font-style",initialValue:"normal",prefix:!1,type:2,parse:function(A,e){switch(e){case"oblique":return"oblique";case"italic":return"italic";default:return"normal"}}},tr={name:"content",initialValue:"none",type:1,prefix:!1,parse:function(A,e){if(0===e.length)return[];var t=e[0];return 20===t.type&&"none"===t.value?[]:e}},rr={name:"counter-increment",initialValue:"none",prefix:!0,type:1,parse:function(A,e){if(0===e.length)return null;var t=e[0];if(20===t.type&&"none"===t.value)return null;for(var r=[],B=e.filter(zA),n=0;n<B.length;n++){var s=B[n],o=B[n+1];20===s.type&&(o=o&&ZA(o)?o.number:1,r.push({counter:s.value,increment:o}))}return r}},Br={name:"counter-reset",initialValue:"none",prefix:!0,type:1,parse:function(A,e){if(0===e.length)return[];for(var t=[],r=e.filter(zA),B=0;B<r.length;B++){var n=r[B],s=r[B+1];_A(n)&&"none"!==n.value&&(s=s&&ZA(s)?s.number:0,t.push({counter:n.value,reset:s}))}return t}},nr={name:"duration",initialValue:"0s",prefix:!1,type:1,parse:function(e,A){return A.filter(WA).map(function(A){return Wt(e,A)})}},sr={name:"quotes",initialValue:"none",prefix:!0,type:1,parse:function(A,e){if(0===e.length)return null;var t=e[0];if(20===t.type&&"none"===t.value)return null;var r=[],B=e.filter(qA);if(B.length%2!=0)return null;for(var n=0;n<B.length;n+=2){var s=B[n].value,o=B[n+1].value;r.push({open:s,close:o})}return r}},or={name:"box-shadow",initialValue:"none",type:1,prefix:!1,parse:function(n,A){return 1===A.length&&jA(A[0],"none")?[]:Ae(A).map(function(A){for(var e={color:255,offsetX:ae,offsetY:ae,blur:ae,spread:ae,inset:!1},t=0,r=0;r<A.length;r++){var B=A[r];jA(B,"inset")?e.inset=!0:ee(B)?(0===t?e.offsetX=B:1===t?e.offsetY=B:2===t?e.blur=B:e.spread=B,t++):e.color=ue(n,B)}return e})}},ir={name:"paint-order",initialValue:"normal",prefix:!1,type:1,parse:function(A,e){var t=[];return e.filter(_A).forEach(function(A){switch(A.value){case"stroke":t.push(1);break;case"fill":t.push(0);break;case"markers":t.push(2)}}),[0,1,2].forEach(function(A){-1===t.indexOf(A)&&t.push(A)}),t}},Qr={name:"-webkit-text-stroke-color",initialValue:"currentcolor",prefix:!1,type:3,format:"color"},cr={name:"-webkit-text-stroke-width",initialValue:"0",type:0,prefix:!1,parse:function(A,e){return WA(e)?e.number:0}},ar=(gr.prototype.isVisible=function(){return 0<this.display&&0<this.opacity&&0===this.visibility},gr.prototype.isTransparent=function(){return oe(this.backgroundColor)},gr.prototype.isTransformed=function(){return null!==this.transform},gr.prototype.isPositioned=function(){return 0!==this.position},gr.prototype.isPositionedWithZIndex=function(){return this.isPositioned()&&!this.zIndex.auto},gr.prototype.isFloating=function(){return 0!==this.float},gr.prototype.isInlineLevel=function(){return Pt(this.display,4)||Pt(this.display,33554432)||Pt(this.display,268435456)||Pt(this.display,536870912)||Pt(this.display,67108864)||Pt(this.display,134217728)},gr);function gr(A,e){this.animationDuration=lr(A,nr,e.animationDuration),this.backgroundClip=lr(A,be,e.backgroundClip),this.backgroundColor=lr(A,De,e.backgroundColor),this.backgroundImage=lr(A,Re,e.backgroundImage),this.backgroundOrigin=lr(A,Ne,e.backgroundOrigin),this.backgroundPosition=lr(A,Pe,e.backgroundPosition),this.backgroundRepeat=lr(A,Xe,e.backgroundRepeat),this.backgroundSize=lr(A,_e,e.backgroundSize),this.borderTopColor=lr(A,je,e.borderTopColor),this.borderRightColor=lr(A,ze,e.borderRightColor),this.borderBottomColor=lr(A,$e,e.borderBottomColor),this.borderLeftColor=lr(A,At,e.borderLeftColor),this.borderTopLeftRadius=lr(A,et,e.borderTopLeftRadius),this.borderTopRightRadius=lr(A,tt,e.borderTopRightRadius),this.borderBottomRightRadius=lr(A,rt,e.borderBottomRightRadius),this.borderBottomLeftRadius=lr(A,Bt,e.borderBottomLeftRadius),this.borderTopStyle=lr(A,nt,e.borderTopStyle),this.borderRightStyle=lr(A,st,e.borderRightStyle),this.borderBottomStyle=lr(A,ot,e.borderBottomStyle),this.borderLeftStyle=lr(A,it,e.borderLeftStyle),this.borderTopWidth=lr(A,Qt,e.borderTopWidth),this.borderRightWidth=lr(A,ct,e.borderRightWidth),this.borderBottomWidth=lr(A,at,e.borderBottomWidth),this.borderLeftWidth=lr(A,gt,e.borderLeftWidth),this.boxShadow=lr(A,or,e.boxShadow),this.color=lr(A,wt,e.color),this.direction=lr(A,Ut,e.direction),this.display=lr(A,lt,e.display),this.float=lr(A,ut,e.cssFloat),this.fontFamily=lr(A,jt,e.fontFamily),this.fontSize=lr(A,zt,e.fontSize),this.fontStyle=lr(A,er,e.fontStyle),this.fontVariant=lr(A,Ar,e.fontVariant),this.fontWeight=lr(A,$t,e.fontWeight),this.letterSpacing=lr(A,Ft,e.letterSpacing),this.lineBreak=lr(A,ht,e.lineBreak),this.lineHeight=lr(A,dt,e.lineHeight),this.listStyleImage=lr(A,ft,e.listStyleImage),this.listStylePosition=lr(A,Ht,e.listStylePosition),this.listStyleType=lr(A,pt,e.listStyleType),this.marginTop=lr(A,Et,e.marginTop),this.marginRight=lr(A,It,e.marginRight),this.marginBottom=lr(A,yt,e.marginBottom),this.marginLeft=lr(A,Kt,e.marginLeft),this.opacity=lr(A,Zt,e.opacity);var t=lr(A,mt,e.overflow);this.overflowX=t[0],this.overflowY=t[1<t.length?1:0],this.overflowWrap=lr(A,Lt,e.overflowWrap),this.paddingTop=lr(A,bt,e.paddingTop),this.paddingRight=lr(A,Dt,e.paddingRight),this.paddingBottom=lr(A,vt,e.paddingBottom),this.paddingLeft=lr(A,xt,e.paddingLeft),this.paintOrder=lr(A,ir,e.paintOrder),this.position=lr(A,St,e.position),this.textAlign=lr(A,Mt,e.textAlign),this.textDecorationColor=lr(A,_t,null!==(t=e.textDecorationColor)&&void 0!==t?t:e.color),this.textDecorationLine=lr(A,qt,null!==(t=e.textDecorationLine)&&void 0!==t?t:e.textDecoration),this.textShadow=lr(A,Tt,e.textShadow),this.textTransform=lr(A,Gt,e.textTransform),this.transform=lr(A,Ot,e.transform),this.transformOrigin=lr(A,Rt,e.transformOrigin),this.visibility=lr(A,Nt,e.visibility),this.webkitTextStrokeColor=lr(A,Qr,e.webkitTextStrokeColor),this.webkitTextStrokeWidth=lr(A,cr,e.webkitTextStrokeWidth),this.wordBreak=lr(A,Jt,e.wordBreak),this.zIndex=lr(A,Yt,e.zIndex)}for(var wr=function(A,e){this.content=lr(A,tr,e.content),this.quotes=lr(A,sr,e.quotes)},Ur=function(A,e){this.counterIncrement=lr(A,rr,e.counterIncrement),this.counterReset=lr(A,Br,e.counterReset)},lr=function(A,e,t){var r=new PA,t=null!=t?t.toString():e.initialValue;r.write(t);var B=new JA(r.read());switch(e.type){case 2:var n=B.parseComponentValue();return e.parse(A,_A(n)?n.value:e.initialValue);case 0:return e.parse(A,B.parseComponentValue());case 1:return e.parse(A,B.parseComponentValues());case 4:return B.parseComponentValue();case 3:switch(e.format){case"angle":return le(A,B.parseComponentValue());case"color":return ue(A,B.parseComponentValue());case"image":return Oe(A,B.parseComponentValue());case"length":var s=B.parseComponentValue();return ee(s)?s:ae;case"length-percentage":s=B.parseComponentValue();return te(s)?s:ae;case"time":return Wt(A,B.parseComponentValue())}}},Cr=function(A,e){A=function(A){switch(A.getAttribute("data-html2canvas-debug")){case"all":return 1;case"clone":return 2;case"parse":return 3;case"render":return 4;default:return 0}}(A);return 1===A||e===A},ur=function(A,e){this.context=A,this.textNodes=[],this.elements=[],this.flags=0,Cr(e,3),this.styles=new ar(A,window.getComputedStyle(e,null)),JB(e)&&(this.styles.animationDuration.some(function(A){return 0<A})&&(e.style.animationDuration="0s"),null!==this.styles.transform&&(e.style.transform="none")),this.bounds=f(this.context,e),Cr(e,4)&&(this.flags|=16)},Fr="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/",hr="undefined"==typeof Uint8Array?[]:new Uint8Array(256),dr=0;dr<Fr.length;dr++)hr[Fr.charCodeAt(dr)]=dr;function fr(A,e,t){return A.slice?A.slice(e,t):new Uint16Array(Array.prototype.slice.call(A,e,t))}var Hr=(pr.prototype.get=function(A){var e;if(0<=A){if(A<55296||56319<A&&A<=65535)return e=this.index[A>>5],this.data[e=(e<<2)+(31&A)];if(A<=65535)return e=this.index[2048+(A-55296>>5)],this.data[e=(e<<2)+(31&A)];if(A<this.highStart)return e=this.index[e=2080+(A>>11)],e=this.index[e+=A>>5&63],this.data[e=(e<<2)+(31&A)];if(A<=1114111)return this.data[this.highValueIndex]}return this.errorValue},pr);function pr(A,e,t,r,B,n){this.initialValue=A,this.errorValue=e,this.highStart=t,this.highValueIndex=r,this.index=B,this.data=n}for(var Er="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/",Ir="undefined"==typeof Uint8Array?[]:new Uint8Array(256),yr=0;yr<Er.length;yr++)Ir[Er.charCodeAt(yr)]=yr;function Kr(A){return kr.get(A)}function mr(A){var t=function(A){for(var e=[],t=0,r=A.length;t<r;){var B,n=A.charCodeAt(t++);55296<=n&&n<=56319&&t<r?56320==(64512&(B=A.charCodeAt(t++)))?e.push(((1023&n)<<10)+(1023&B)+65536):(e.push(n),t--):e.push(n)}return e}(A),r=t.length,B=0,n=0,s=t.map(Kr);return{next:function(){if(r<=B)return{done:!0,value:null};for(var A=Rr;B<r&&(A=function(A,e){var t=e-2,r=A[t],B=A[e-1],e=A[e];if(2===B&&3===e)return Rr;if(2===B||3===B||4===B)return"÷";if(2===e||3===e||4===e)return"÷";if(B===Tr&&-1!==[Tr,Gr,Or,Vr].indexOf(e))return Rr;if(!(B!==Or&&B!==Gr||e!==Gr&&10!==e))return Rr;if((B===Vr||10===B)&&10===e)return Rr;if(13===e||5===e)return Rr;if(7===e)return Rr;if(1===B)return Rr;if(13===B&&14===e){for(;5===r;)r=A[--t];if(14===r)return Rr}if(15===B&&15===e){for(var n=0;15===r;)n++,r=A[--t];if(n%2==0)return Rr}return"÷"}(s,++B))===Rr;);if(A===Rr&&B!==r)return{done:!0,value:null};var e=function(){for(var A=[],e=0;e<arguments.length;e++)A[e]=arguments[e];if(String.fromCodePoint)return String.fromCodePoint.apply(String,A);var t=A.length;if(!t)return"";for(var r=[],B=-1,n="";++B<t;){var s=A[B];s<=65535?r.push(s):(s-=65536,r.push(55296+(s>>10),s%1024+56320)),(B+1===t||16384<r.length)&&(n+=String.fromCharCode.apply(String,r),r.length=0)}return n}.apply(null,t.slice(n,B));return n=B,{value:e,done:!1}}}}function Lr(A){return 0===A[0]&&255===A[1]&&0===A[2]&&255===A[3]}var br,Dr,vr,xr,Mr,Sr,Tr=8,Gr=9,Or=11,Vr=12,kr=(vr=function(A){var e,t,r,B,n=.75*A.length,s=A.length,o=0;"="===A[A.length-1]&&(n--,"="===A[A.length-2]&&n--);for(var n=new("undefined"!=typeof ArrayBuffer&&"undefined"!=typeof Uint8Array&&void 0!==Uint8Array.prototype.slice?ArrayBuffer:Array)(n),i=Array.isArray(n)?n:new Uint8Array(n),Q=0;Q<s;Q+=4)e=hr[A.charCodeAt(Q)],t=hr[A.charCodeAt(Q+1)],r=hr[A.charCodeAt(Q+2)],B=hr[A.charCodeAt(Q+3)],i[o++]=e<<2|t>>4,i[o++]=(15&t)<<4|r>>2,i[o++]=(3&r)<<6|63&B;return n}(br="AAAAAAAAAAAAEA4AGBkAAFAaAAACAAAAAAAIABAAGAAwADgACAAQAAgAEAAIABAACAAQAAgAEAAIABAACAAQAAgAEAAIABAAQABIAEQATAAIABAACAAQAAgAEAAIABAAVABcAAgAEAAIABAACAAQAGAAaABwAHgAgACIAI4AlgAIABAAmwCjAKgAsAC2AL4AvQDFAMoA0gBPAVYBWgEIAAgACACMANoAYgFkAWwBdAF8AX0BhQGNAZUBlgGeAaMBlQGWAasBswF8AbsBwwF0AcsBYwHTAQgA2wG/AOMBdAF8AekB8QF0AfkB+wHiAHQBfAEIAAMC5gQIAAsCEgIIAAgAFgIeAggAIgIpAggAMQI5AkACygEIAAgASAJQAlgCYAIIAAgACAAKBQoFCgUTBRMFGQUrBSsFCAAIAAgACAAIAAgACAAIAAgACABdAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACABoAmgCrwGvAQgAbgJ2AggAHgEIAAgACADnAXsCCAAIAAgAgwIIAAgACAAIAAgACACKAggAkQKZAggAPADJAAgAoQKkAqwCsgK6AsICCADJAggA0AIIAAgACAAIANYC3gIIAAgACAAIAAgACABAAOYCCAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAkASoB+QIEAAgACAA8AEMCCABCBQgACABJBVAFCAAIAAgACAAIAAgACAAIAAgACABTBVoFCAAIAFoFCABfBWUFCAAIAAgACAAIAAgAbQUIAAgACAAIAAgACABzBXsFfQWFBYoFigWKBZEFigWKBYoFmAWfBaYFrgWxBbkFCAAIAAgACAAIAAgACAAIAAgACAAIAMEFCAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAMgFCADQBQgACAAIAAgACAAIAAgACAAIAAgACAAIAO4CCAAIAAgAiQAIAAgACABAAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAD0AggACAD8AggACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIANYFCAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAMDvwAIAAgAJAIIAAgACAAIAAgACAAIAAgACwMTAwgACAB9BOsEGwMjAwgAKwMyAwsFYgE3A/MEPwMIAEUDTQNRAwgAWQOsAGEDCAAIAAgACAAIAAgACABpAzQFNQU2BTcFOAU5BToFNAU1BTYFNwU4BTkFOgU0BTUFNgU3BTgFOQU6BTQFNQU2BTcFOAU5BToFNAU1BTYFNwU4BTkFOgU0BTUFNgU3BTgFOQU6BTQFNQU2BTcFOAU5BToFNAU1BTYFNwU4BTkFOgU0BTUFNgU3BTgFOQU6BTQFNQU2BTcFOAU5BToFNAU1BTYFNwU4BTkFOgU0BTUFNgU3BTgFOQU6BTQFNQU2BTcFOAU5BToFNAU1BTYFNwU4BTkFOgU0BTUFNgU3BTgFOQU6BTQFNQU2BTcFOAU5BToFNAU1BTYFNwU4BTkFOgU0BTUFNgU3BTgFOQU6BTQFNQU2BTcFOAU5BToFNAU1BTYFNwU4BTkFOgU0BTUFNgU3BTgFOQU6BTQFNQU2BTcFOAU5BToFNAU1BTYFNwU4BTkFOgU0BTUFNgU3BTgFOQU6BTQFNQU2BTcFOAU5BToFNAU1BTYFNwU4BTkFOgU0BTUFNgU3BTgFOQU6BTQFNQU2BTcFOAU5BToFNAU1BTYFNwU4BTkFOgU0BTUFNgU3BTgFOQU6BTQFNQU2BTcFOAU5BToFNAU1BTYFNwU4BTkFOgU0BTUFNgU3BTgFOQU6BTQFNQU2BTcFOAU5BToFNAU1BTYFNwU4BTkFOgU0BTUFNgU3BTgFOQU6BTQFNQU2BTcFOAU5BToFNAU1BTYFNwU4BTkFOgU0BTUFNgU3BTgFOQU6BTQFNQU2BTcFOAU5BToFNAU1BTYFNwU4BTkFOgU0BTUFNgU3BTgFOQU6BTQFNQU2BTcFOAU5BToFNAU1BTYFNwU4BTkFOgU0BTUFNgU3BTgFOQU6BTQFNQU2BTcFOAU5BToFNAU1BTYFNwU4BTkFOgU0BTUFNgU3BTgFOQU6BTQFNQU2BTcFOAU5BToFNAU1BTYFNwU4BTkFIQUoBSwFCAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACABtAwgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACABMAEwACAAIAAgACAAIABgACAAIAAgACAC/AAgACAAyAQgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACACAAIAAwAAgACAAIAAgACAAIAAgACAAIAAAARABIAAgACAAIABQASAAIAAgAIABwAEAAjgCIABsAqAC2AL0AigDQAtwC+IJIQqVAZUBWQqVAZUBlQGVAZUBlQGrC5UBlQGVAZUBlQGVAZUBlQGVAXsKlQGVAbAK6wsrDGUMpQzlDJUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAfAKAAuZA64AtwCJALoC6ADwAAgAuACgA/oEpgO6AqsD+AAIAAgAswMIAAgACAAIAIkAuwP5AfsBwwPLAwgACAAIAAgACADRA9kDCAAIAOED6QMIAAgACAAIAAgACADuA/YDCAAIAP4DyQAIAAgABgQIAAgAXQAOBAgACAAIAAgACAAIABMECAAIAAgACAAIAAgACAD8AAQBCAAIAAgAGgQiBCoECAExBAgAEAEIAAgACAAIAAgACAAIAAgACAAIAAgACAA4BAgACABABEYECAAIAAgATAQYAQgAVAQIAAgACAAIAAgACAAIAAgACAAIAFoECAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgAOQEIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAB+BAcACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAEABhgSMBAgACAAIAAgAlAQIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAwAEAAQABAADAAMAAwADAAQABAAEAAQABAAEAAQABHATAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgAdQMIAAgACAAIAAgACAAIAMkACAAIAAgAfQMIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACACFA4kDCAAIAAgACAAIAOcBCAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAIcDCAAIAAgACAAIAAgACAAIAAgACAAIAJEDCAAIAAgACADFAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACABgBAgAZgQIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgAbAQCBXIECAAIAHkECAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACABAAJwEQACjBKoEsgQIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAC6BMIECAAIAAgACAAIAAgACABmBAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgAxwQIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAGYECAAIAAgAzgQIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgAigWKBYoFigWKBYoFigWKBd0FXwUIAOIF6gXxBYoF3gT5BQAGCAaKBYoFigWKBYoFigWKBYoFigWKBYoFigXWBIoFigWKBYoFigWKBYoFigWKBYsFEAaKBYoFigWKBYoFigWKBRQGCACKBYoFigWKBQgACAAIANEECAAIABgGigUgBggAJgYIAC4GMwaKBYoF0wQ3Bj4GigWKBYoFigWKBYoFigWKBYoFigWKBYoFigUIAAgACAAIAAgACAAIAAgAigWKBYoFigWKBYoFigWKBYoFigWKBYoFigWKBYoFigWKBYoFigWKBYoFigWKBYoFigWKBYoFigWKBYoFigWLBf///////wQABAAEAAQABAAEAAQABAAEAAQAAwAEAAQAAgAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAAAAAAAAAAAAAAAAAAAAAAAAAOAAAAAAAAAAQADgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUABQAFAAUABQAFAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAAAAUAAAAFAAUAAAAFAAUAAAAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAEAAQABAAEAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAUABQAFAAUABQAFAAUABQAFAAUABQAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUABQAFAAUABQAFAAUAAQAAAAUABQAFAAUABQAFAAAAAAAFAAUAAAAFAAUABQAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAUABQAFAAUABQAFAAUABQAFAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAUABQAFAAUABQAFAAUABQAAAAAAAAAAAAAAAAAAAAAAAAAFAAAAAAAFAAUAAQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABwAFAAUABQAFAAAABwAHAAcAAAAHAAcABwAFAAEAAAAAAAAAAAAAAAAAAAAAAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHAAcABwAFAAUABQAFAAcABwAFAAUAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHAAAAAQABAAAAAAAAAAAAAAAFAAUABQAFAAAABwAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAHAAcABwAHAAcAAAAHAAcAAAAAAAUABQAHAAUAAQAHAAEABwAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAFAAUABQAFAAUABwABAAUABQAFAAUAAAAAAAAAAAAAAAEAAQABAAEAAQABAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABwAFAAUAAAAAAAAAAAAAAAAABQAFAAUABQAFAAUAAQAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUABQAFAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQABQANAAQABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQABAAEAAQABAAEAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAEAAQABAAEAAQABAAEAAQABAAEAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAQABAAEAAQABAAEAAQABAAAAAAAAAAAAAAAAAAAAAAABQAHAAUABQAFAAAAAAAAAAcABQAFAAUABQAFAAQABAAEAAQABAAEAAQABAAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUABQAFAAUAAAAFAAUABQAFAAUAAAAFAAUABQAAAAUABQAFAAUABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAUABQAAAAAAAAAAAAUABQAFAAcAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAHAAUAAAAHAAcABwAFAAUABQAFAAUABQAFAAUABwAHAAcABwAFAAcABwAAAAUABQAFAAUABQAFAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUABwAHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAAAAUABwAHAAUABQAFAAUAAAAAAAcABwAAAAAABwAHAAUAAAAAAAAAAAAAAAAAAAAAAAAABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAUABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAAAAAABQAFAAcAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAAABwAHAAcABQAFAAAAAAAAAAAABQAFAAAAAAAFAAUABQAAAAAAAAAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUABQAAAAAAAAAFAAAAAAAAAAAAAAAAAAAAAAAAAAAABwAFAAUABQAFAAUAAAAFAAUABwAAAAcABwAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAUABQAFAAUABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUAAAAFAAUABwAFAAUABQAFAAAAAAAHAAcAAAAAAAcABwAFAAAAAAAAAAAAAAAAAAAABQAFAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAcABwAAAAAAAAAHAAcABwAAAAcABwAHAAUAAAAAAAAAAAAAAAAAAAAAAAAABQAAAAAAAAAAAAAAAAAAAAAABQAHAAcABwAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUABwAHAAcABwAAAAUABQAFAAAABQAFAAUABQAAAAAAAAAAAAAAAAAAAAUABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAAAAcABQAHAAcABQAHAAcAAAAFAAcABwAAAAcABwAFAAUAAAAAAAAAAAAAAAAAAAAFAAUAAAAAAAAAAAAAAAAAAAAAAAAABQAFAAcABwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUABQAAAAUABwAAAAAAAAAAAAAAAAAAAAAAAAAAAAUAAAAAAAAAAAAFAAcABwAFAAUABQAAAAUAAAAHAAcABwAHAAcABwAHAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUAAAAHAAUABQAFAAUABQAFAAUAAAAAAAAAAAAAAAAAAAAAAAUABQAFAAUABQAFAAUABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAAABwAFAAUABQAFAAUABQAFAAUABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAFAAUABQAFAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAAAAUAAAAFAAAAAAAAAAAABwAHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABwAFAAUABQAFAAUAAAAFAAUAAAAAAAAAAAAAAAUABQAFAAUABQAFAAUABQAFAAUABQAAAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUABQAFAAUABwAFAAUABQAFAAUABQAAAAUABQAHAAcABQAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHAAcABQAFAAAAAAAAAAAABQAFAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAUABQAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAAAAcABQAFAAAAAAAAAAAAAAAAAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAFAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUABQAHAAUABQAFAAUABQAFAAUABwAHAAcABwAHAAcABwAHAAUABwAHAAUABQAFAAUABQAFAAUABQAFAAUABQAAAAAAAAAAAAAAAAAAAAAAAAAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAFAAUABwAHAAcABwAFAAUABwAHAAcAAAAAAAAAAAAHAAcABQAHAAcABwAHAAcABwAFAAUABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAFAAcABwAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcABQAHAAUABQAFAAUABQAFAAUAAAAFAAAABQAAAAAABQAFAAUABQAFAAUABQAFAAcABwAHAAcABwAHAAUABQAFAAUABQAFAAUABQAFAAUAAAAAAAUABQAFAAUABQAHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUABQAFAAUABQAFAAUABwAFAAcABwAHAAcABwAFAAcABwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAUABQAFAAUABQAFAAUABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAUABwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHAAUABQAFAAUABwAHAAUABQAHAAUABQAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAcABQAFAAcABwAHAAUABwAFAAUABQAHAAcAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABwAHAAcABwAHAAcABwAHAAUABQAFAAUABQAFAAUABQAHAAcABQAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAFAAUAAAAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAcABQAFAAUABQAFAAUABQAAAAAAAAAAAAUAAAAAAAAAAAAAAAAABQAAAAAABwAFAAUAAAAAAAAAAAAAAAAABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAAABQAFAAUABQAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUABQAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAFAAUABQAFAAUADgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUABQAFAAUAAAAFAAUABQAFAAUABQAFAAUABQAFAAAAAAAAAAAABQAAAAAAAAAFAAAAAAAAAAAABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABwAHAAUABQAHAAAAAAAAAAAABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcABwAHAAcABQAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUAAAAAAAAAAAAAAAAABQAFAAUABQAFAAUABQAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUABQAFAAUABQAFAAUABQAFAAUABQAHAAcAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAcABwAFAAUABQAFAAcABwAFAAUABwAHAAAAAAAAAAAAAAAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUABQAFAAUABQAFAAcABwAFAAUABwAHAAUABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAAAAAAAAAAAAAAAAAAAAAAFAAcAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUAAAAFAAUABQAAAAAABQAFAAAAAAAAAAAAAAAFAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcABQAFAAcABwAAAAAAAAAAAAAABwAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcABwAFAAcABwAFAAcABwAAAAcABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUABQAFAAUABQAAAAAAAAAAAAAAAAAFAAUABQAAAAUABQAAAAAAAAAAAAAABQAFAAUABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAUABQAAAAAAAAAAAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcABQAHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAUABQAFAAUABwAFAAUABQAFAAUABQAFAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABwAHAAcABQAFAAUABQAFAAUABQAFAAUABwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHAAcABwAFAAUABQAHAAcABQAHAAUABQAAAAAAAAAAAAAAAAAFAAAABwAHAAcABQAFAAUABQAFAAUABQAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUABwAHAAcABwAAAAAABwAHAAAAAAAHAAcABwAAAAAAAAAAAAAAAAAAAAAAAAAFAAAAAAAAAAAAAAAAAAAAAAAAAAAABwAHAAAAAAAFAAUABQAFAAUABQAFAAAAAAAAAAUABQAFAAUABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHAAcABwAFAAUABQAFAAUABQAFAAUABwAHAAUABQAFAAcABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAHAAcABQAFAAUABQAFAAUABwAFAAcABwAFAAcABQAFAAcABQAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAHAAcABQAFAAUABQAAAAAABwAHAAcABwAFAAUABwAFAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcABwAHAAUABQAFAAUABQAFAAUABQAHAAcABQAHAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUABwAFAAcABwAFAAUABQAFAAUABQAHAAUAAAAAAAAAAAAAAAAAAAAAAAcABwAFAAUABQAFAAcABQAFAAUABQAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHAAcABwAFAAUABQAFAAUABQAFAAUABQAHAAUABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHAAcABwAFAAUABQAFAAAAAAAFAAUABwAHAAcABwAFAAAAAAAAAAcAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAUABQAFAAUABQAFAAUABQAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUAAAAAAAAAAAAAAAAAAAAAAAAABQAFAAUABQAFAAUABwAHAAUABQAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcABQAFAAUABQAFAAUABQAAAAUABQAFAAUABQAFAAcABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAAAAHAAUABQAFAAUABQAFAAUABwAFAAUABwAFAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAFAAUABQAFAAUAAAAAAAAABQAAAAUABQAAAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAHAAcABwAHAAcAAAAFAAUAAAAHAAcABQAHAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAUABwAHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAUABQAFAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAUABQAFAAUABQAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAAAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAAAAAAAAAAAAAAAAAAABQAFAAUABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcABwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUABQAAAAUABQAFAAAAAAAFAAUABQAFAAUABQAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAFAAUABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAFAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAAAAAAAAAAABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAAAAAAAAAAAAAAAAAAAAAAFAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUABQAFAAUABQAAAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAFAAUABQAFAAUABQAAAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAAAAAABQAFAAUABQAFAAUABQAAAAUABQAAAAUABQAFAAUABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAUABQAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAFAAUABQAFAAUABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAFAAUABQAFAAUADgAOAA4ADgAOAA4ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcABwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABwAHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAAAAAAAAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAKAAoACgAKAAoACgAKAAoACgAKAAoACgAKAAoACgAKAAoACgAKAAoACgAKAAoACgAMAAwADAAMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkAAAAAAAAAAAAKAAoACgAKAAoACgAKAAoACgAKAAoACgAKAAoACgAKAAoACgAKAAoACgAKAAoACgAKAAoACgAKAAoACgAKAAoACgAAAAAAAAAAAAsADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwACwAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAAAAAADgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOAA4ADgAOAA4ADgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADgAOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4ADgAAAAAAAAAAAAAAAAAAAAAADgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADgAOAA4ADgAOAA4ADgAOAA4ADgAOAAAAAAAAAAAADgAOAA4AAAAAAAAAAAAAAAAAAAAOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADgAOAAAAAAAAAAAAAAAAAAAAAAAAAAAADgAAAAAAAAAAAAAAAAAAAAAAAAAOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADgAOAA4ADgAAAA4ADgAOAA4ADgAOAAAADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4AAAAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAAAAAAAAAAAAAAAAAAAAAAAAAAAADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4AAAAAAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAAAA4AAAAOAAAAAAAAAAAAAAAAAA4AAAAAAAAAAAAAAAAADgAAAAAAAAAAAAAAAAAAAAAAAAAAAA4ADgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADgAAAAAADgAAAAAAAAAAAA4AAAAOAAAAAAAAAAAADgAOAA4AAAAOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOAA4ADgAOAA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOAA4ADgAAAAAAAAAAAAAAAAAAAAAAAAAOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOAA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4ADgAOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADgAOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADgAAAAAAAAAAAA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOAAAADgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOAA4ADgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4ADgAOAA4ADgAOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4ADgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADgAAAAAADgAOAA4ADgAOAA4ADgAOAA4ADgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAAAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAAAAAAAAAAAAAAAAAAAAAAAAAAAADgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4AAAAAAA4ADgAOAA4ADgAOAA4ADgAOAAAADgAOAA4ADgAAAAAAAAAAAAAAAAAAAAAAAAAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4AAAAAAAAAAAAAAAAADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOAA4ADgAOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADgAOAA4ADgAOAA4ADgAOAAAAAAAAAAAAAAAAAAAAAAAAAAAADgAOAA4ADgAOAA4AAAAAAAAAAAAAAAAAAAAAAA4ADgAOAA4ADgAOAA4ADgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4AAAAOAA4ADgAOAA4ADgAAAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4AAAAAAAAAAAA="),xr=Array.isArray(vr)?function(A){for(var e=A.length,t=[],r=0;r<e;r+=4)t.push(A[r+3]<<24|A[r+2]<<16|A[r+1]<<8|A[r]);return t}(vr):new Uint32Array(vr),Mr=Array.isArray(vr)?function(A){for(var e=A.length,t=[],r=0;r<e;r+=2)t.push(A[r+1]<<8|A[r]);return t}(vr):new Uint16Array(vr),br=fr(Mr,12,xr[4]/2),Dr=2===xr[5]?fr(Mr,(24+xr[4])/2):(vr=xr,Mr=Math.ceil((24+xr[4])/4),vr.slice?vr.slice(Mr,Dr):new Uint32Array(Array.prototype.slice.call(vr,Mr,Dr))),new Hr(xr[0],xr[1],xr[2],xr[3],br,Dr)),Rr="×",Nr=function(A,e,t,r,B){var n="http://www.w3.org/2000/svg",s=document.createElementNS(n,"svg"),n=document.createElementNS(n,"foreignObject");return s.setAttributeNS(null,"width",A.toString()),s.setAttributeNS(null,"height",e.toString()),n.setAttributeNS(null,"width","100%"),n.setAttributeNS(null,"height","100%"),n.setAttributeNS(null,"x",t.toString()),n.setAttributeNS(null,"y",r.toString()),n.setAttributeNS(null,"externalResourcesRequired","true"),s.appendChild(n),n.appendChild(B),s},Pr=function(r){return new Promise(function(A,e){var t=new Image;t.onload=function(){return A(t)},t.onerror=e,t.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent((new XMLSerializer).serializeToString(r))})},Xr={get SUPPORT_RANGE_BOUNDS(){var A=function(A){if(A.createRange){var e=A.createRange();if(e.getBoundingClientRect){var t=A.createElement("boundtest");t.style.height="123px",t.style.display="block",A.body.appendChild(t),e.selectNode(t);e=e.getBoundingClientRect(),e=Math.round(e.height);if(A.body.removeChild(t),123===e)return!0}}return!1}(document);return Object.defineProperty(Xr,"SUPPORT_RANGE_BOUNDS",{value:A}),A},get SUPPORT_WORD_BREAKING(){var A=Xr.SUPPORT_RANGE_BOUNDS&&function(A){var e=A.createElement("boundtest");e.style.width="50px",e.style.display="block",e.style.fontSize="12px",e.style.letterSpacing="0px",e.style.wordSpacing="0px",A.body.appendChild(e);var r=A.createRange();e.innerHTML="function"==typeof"".repeat?"&#128104;".repeat(10):"";var B=e.firstChild,t=Q(B.data).map(function(A){return g(A)}),n=0,s={},t=t.every(function(A,e){r.setStart(B,n),r.setEnd(B,n+A.length);var t=r.getBoundingClientRect();n+=A.length;A=t.x>s.x||t.y>s.y;return s=t,0===e||A});return A.body.removeChild(e),t}(document);return Object.defineProperty(Xr,"SUPPORT_WORD_BREAKING",{value:A}),A},get SUPPORT_SVG_DRAWING(){var A=function(A){var e=new Image,t=A.createElement("canvas"),A=t.getContext("2d");if(!A)return!1;e.src="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg'></svg>";try{A.drawImage(e,0,0),t.toDataURL()}catch(A){return!1}return!0}(document);return Object.defineProperty(Xr,"SUPPORT_SVG_DRAWING",{value:A}),A},get SUPPORT_FOREIGNOBJECT_DRAWING(){var A="function"==typeof Array.from&&"function"==typeof window.fetch?function(t){var A=t.createElement("canvas"),r=100;A.width=r,A.height=r;var B=A.getContext("2d");if(!B)return Promise.reject(!1);B.fillStyle="rgb(0, 255, 0)",B.fillRect(0,0,r,r);var e=new Image,n=A.toDataURL();e.src=n;e=Nr(r,r,0,0,e);return B.fillStyle="red",B.fillRect(0,0,r,r),Pr(e).then(function(A){B.drawImage(A,0,0);var e=B.getImageData(0,0,r,r).data;B.fillStyle="red",B.fillRect(0,0,r,r);A=t.createElement("div");return A.style.backgroundImage="url("+n+")",A.style.height="100px",Lr(e)?Pr(Nr(r,r,0,0,A)):Promise.reject(!1)}).then(function(A){return B.drawImage(A,0,0),Lr(B.getImageData(0,0,r,r).data)}).catch(function(){return!1})}(document):Promise.resolve(!1);return Object.defineProperty(Xr,"SUPPORT_FOREIGNOBJECT_DRAWING",{value:A}),A},get SUPPORT_CORS_IMAGES(){var A=void 0!==(new Image).crossOrigin;return Object.defineProperty(Xr,"SUPPORT_CORS_IMAGES",{value:A}),A},get SUPPORT_RESPONSE_TYPE(){var A="string"==typeof(new XMLHttpRequest).responseType;return Object.defineProperty(Xr,"SUPPORT_RESPONSE_TYPE",{value:A}),A},get SUPPORT_CORS_XHR(){var A="withCredentials"in new XMLHttpRequest;return Object.defineProperty(Xr,"SUPPORT_CORS_XHR",{value:A}),A},get SUPPORT_NATIVE_TEXT_SEGMENTATION(){var A=!("undefined"==typeof Intl||!Intl.Segmenter);return Object.defineProperty(Xr,"SUPPORT_NATIVE_TEXT_SEGMENTATION",{value:A}),A}},Jr=function(A,e){this.text=A,this.bounds=e},Yr=function(A,e){var t=e.ownerDocument;if(t){var r=t.createElement("html2canvaswrapper");r.appendChild(e.cloneNode(!0));t=e.parentNode;if(t){t.replaceChild(r,e);A=f(A,r);return r.firstChild&&t.replaceChild(r.firstChild,r),A}}return d.EMPTY},Wr=function(A,e,t){var r=A.ownerDocument;if(!r)throw new Error("Node has no owner document");r=r.createRange();return r.setStart(A,e),r.setEnd(A,e+t),r},Zr=function(A){if(Xr.SUPPORT_NATIVE_TEXT_SEGMENTATION){var e=new Intl.Segmenter(void 0,{granularity:"grapheme"});return Array.from(e.segment(A)).map(function(A){return A.segment})}return function(A){for(var e,t=mr(A),r=[];!(e=t.next()).done;)e.value&&r.push(e.value.slice());return r}(A)},_r=function(A,e){return 0!==e.letterSpacing?Zr(A):function(A,e){if(Xr.SUPPORT_NATIVE_TEXT_SEGMENTATION){var t=new Intl.Segmenter(void 0,{granularity:"word"});return Array.from(t.segment(A)).map(function(A){return A.segment})}return jr(A,e)}(A,e)},qr=[32,160,4961,65792,65793,4153,4241],jr=function(A,e){for(var t,r=wA(A,{lineBreak:e.lineBreak,wordBreak:"break-word"===e.overflowWrap?"break-word":e.wordBreak}),B=[];!(t=r.next()).done;)!function(){var A,e;t.value&&(A=t.value.slice(),A=Q(A),e="",A.forEach(function(A){-1===qr.indexOf(A)?e+=g(A):(e.length&&B.push(e),B.push(g(A)),e="")}),e.length&&B.push(e))}();return B},zr=function(A,e,t){var B,n,s,o,i;this.text=$r(e.data,t.textTransform),this.textBounds=(B=A,A=this.text,s=e,A=_r(A,n=t),o=[],i=0,A.forEach(function(A){var e,t,r;n.textDecorationLine.length||0<A.trim().length?Xr.SUPPORT_RANGE_BOUNDS?1<(r=Wr(s,i,A.length).getClientRects()).length?(e=Zr(A),t=0,e.forEach(function(A){o.push(new Jr(A,d.fromDOMRectList(B,Wr(s,t+i,A.length).getClientRects()))),t+=A.length})):o.push(new Jr(A,d.fromDOMRectList(B,r))):(r=s.splitText(A.length),o.push(new Jr(A,Yr(B,s))),s=r):Xr.SUPPORT_RANGE_BOUNDS||(s=s.splitText(A.length)),i+=A.length}),o)},$r=function(A,e){switch(e){case 1:return A.toLowerCase();case 3:return A.replace(AB,eB);case 2:return A.toUpperCase();default:return A}},AB=/(^|\s|:|-|\(|\))([a-z])/g,eB=function(A,e,t){return 0<A.length?e+t.toUpperCase():A},tB=(A(rB,Sr=ur),rB);function rB(A,e){A=Sr.call(this,A,e)||this;return A.src=e.currentSrc||e.src,A.intrinsicWidth=e.naturalWidth,A.intrinsicHeight=e.naturalHeight,A.context.cache.addImage(A.src),A}var BB,nB=(A(sB,BB=ur),sB);function sB(A,e){A=BB.call(this,A,e)||this;return A.canvas=e,A.intrinsicWidth=e.width,A.intrinsicHeight=e.height,A}var oB,iB=(A(QB,oB=ur),QB);function QB(A,e){var t=oB.call(this,A,e)||this,r=new XMLSerializer,A=f(A,e);return e.setAttribute("width",A.width+"px"),e.setAttribute("height",A.height+"px"),t.svg="data:image/svg+xml,"+encodeURIComponent(r.serializeToString(e)),t.intrinsicWidth=e.width.baseVal.value,t.intrinsicHeight=e.height.baseVal.value,t.context.cache.addImage(t.svg),t}var cB,aB=(A(gB,cB=ur),gB);function gB(A,e){A=cB.call(this,A,e)||this;return A.value=e.value,A}var wB,UB=(A(lB,wB=ur),lB);function lB(A,e){A=wB.call(this,A,e)||this;return A.start=e.start,A.reversed="boolean"==typeof e.reversed&&!0===e.reversed,A}var CB,uB=[{type:15,flags:0,unit:"px",number:3}],FB=[{type:16,flags:0,number:50}],hB="checkbox",dB="radio",fB="password",HB=707406591,pB=(A(EB,CB=ur),EB);function EB(A,e){var t=CB.call(this,A,e)||this;switch(t.type=e.type.toLowerCase(),t.checked=e.checked,t.value=0===(e=(A=e).type===fB?new Array(A.value.length+1).join("•"):A.value).length?A.placeholder||"":e,t.type!==hB&&t.type!==dB||(t.styles.backgroundColor=3739148031,t.styles.borderTopColor=t.styles.borderRightColor=t.styles.borderBottomColor=t.styles.borderLeftColor=2779096575,t.styles.borderTopWidth=t.styles.borderRightWidth=t.styles.borderBottomWidth=t.styles.borderLeftWidth=1,t.styles.borderTopStyle=t.styles.borderRightStyle=t.styles.borderBottomStyle=t.styles.borderLeftStyle=1,t.styles.backgroundClip=[0],t.styles.backgroundOrigin=[0],t.bounds=(e=t.bounds).width>e.height?new d(e.left+(e.width-e.height)/2,e.top,e.height,e.height):e.width<e.height?new d(e.left,e.top+(e.height-e.width)/2,e.width,e.width):e),t.type){case hB:t.styles.borderTopRightRadius=t.styles.borderTopLeftRadius=t.styles.borderBottomRightRadius=t.styles.borderBottomLeftRadius=uB;break;case dB:t.styles.borderTopRightRadius=t.styles.borderTopLeftRadius=t.styles.borderBottomRightRadius=t.styles.borderBottomLeftRadius=FB}return t}var IB,yB=(A(KB,IB=ur),KB);function KB(A,e){A=IB.call(this,A,e)||this,e=e.options[e.selectedIndex||0];return A.value=e&&e.text||"",A}var mB,LB=(A(bB,mB=ur),bB);function bB(A,e){A=mB.call(this,A,e)||this;return A.value=e.value,A}var DB,vB=(A(xB,DB=ur),xB);function xB(A,e){var t,r,B=DB.call(this,A,e)||this;B.src=e.src,B.width=parseInt(e.width,10)||0,B.height=parseInt(e.height,10)||0,B.backgroundColor=B.styles.backgroundColor;try{e.contentWindow&&e.contentWindow.document&&e.contentWindow.document.documentElement&&(B.tree=kB(A,e.contentWindow.document.documentElement),t=e.contentWindow.document.documentElement?fe(A,getComputedStyle(e.contentWindow.document.documentElement).backgroundColor):Le.TRANSPARENT,r=e.contentWindow.document.body?fe(A,getComputedStyle(e.contentWindow.document.body).backgroundColor):Le.TRANSPARENT,B.backgroundColor=oe(t)?oe(r)?B.styles.backgroundColor:r:t)}catch(A){}return B}function MB(A){return"VIDEO"===A.tagName}function SB(A){return"STYLE"===A.tagName}function TB(A){return 0<A.tagName.indexOf("-")}var GB=["OL","UL","MENU"],OB=function(e,A,t,r){for(var B=A.firstChild;B;B=s){var n,s=B.nextSibling;PB(B)&&0<B.data.trim().length?t.textNodes.push(new zr(e,B,t.styles)):XB(B)&&(rn(B)&&B.assignedNodes?B.assignedNodes().forEach(function(A){return OB(e,A,t,r)}):(n=VB(e,B)).styles.isVisible()&&(RB(B,n,r)?n.flags|=4:NB(n.styles)&&(n.flags|=2),-1!==GB.indexOf(B.tagName)&&(n.flags|=8),t.elements.push(n),B.slot,B.shadowRoot?OB(e,B.shadowRoot,n,r):en(B)||qB(B)||tn(B)||OB(e,B,n,r)))}},VB=function(A,e){return new($B(e)?tB:zB(e)?nB:qB(e)?iB:WB(e)?aB:ZB(e)?UB:_B(e)?pB:tn(e)?yB:en(e)?LB:An(e)?vB:ur)(A,e)},kB=function(A,e){var t=VB(A,e);return t.flags|=4,OB(A,e,t,t),t},RB=function(A,e,t){return e.styles.isPositionedWithZIndex()||e.styles.opacity<1||e.styles.isTransformed()||jB(A)&&t.styles.isTransparent()},NB=function(A){return A.isPositioned()||A.isFloating()},PB=function(A){return A.nodeType===Node.TEXT_NODE},XB=function(A){return A.nodeType===Node.ELEMENT_NODE},JB=function(A){return XB(A)&&void 0!==A.style&&!YB(A)},YB=function(A){return"object"==typeof A.className},WB=function(A){return"LI"===A.tagName},ZB=function(A){return"OL"===A.tagName},_B=function(A){return"INPUT"===A.tagName},qB=function(A){return"svg"===A.tagName},jB=function(A){return"BODY"===A.tagName},zB=function(A){return"CANVAS"===A.tagName},$B=function(A){return"IMG"===A.tagName},An=function(A){return"IFRAME"===A.tagName},en=function(A){return"TEXTAREA"===A.tagName},tn=function(A){return"SELECT"===A.tagName},rn=function(A){return"SLOT"===A.tagName},Bn=(nn.prototype.getCounterValue=function(A){A=this.counters[A];return A&&A.length?A[A.length-1]:1},nn.prototype.getCounterValues=function(A){A=this.counters[A];return A||[]},nn.prototype.pop=function(A){var e=this;A.forEach(function(A){return e.counters[A].pop()})},nn.prototype.parse=function(A){var t=this,e=A.counterIncrement,A=A.counterReset,r=!0;null!==e&&e.forEach(function(A){var e=t.counters[A.counter];e&&0!==A.increment&&(r=!1,e.length||e.push(1),e[Math.max(0,e.length-1)]+=A.increment)});var B=[];return r&&A.forEach(function(A){var e=t.counters[A.counter];B.push(A.counter),(e=e||(t.counters[A.counter]=[])).push(A.reset)}),B},nn);function nn(){this.counters={}}function sn(r,A,e,B,t,n){return r<A||e<r?Fn(r,t,0<n.length):B.integers.reduce(function(A,e,t){for(;e<=r;)r-=e,A+=B.values[t];return A},"")+n}function on(A,e,t,r){for(var B="";t||A--,B=r(A)+B,e<=(A/=e)*e;);return B}function Qn(A,e,t,r,B){var n=t-e+1;return(A<0?"-":"")+(on(Math.abs(A),n,r,function(A){return g(Math.floor(A%n)+e)})+B)}function cn(A,e,t){void 0===t&&(t=". ");var r=e.length;return on(Math.abs(A),r,!1,function(A){return e[Math.floor(A%r)]})+t}function an(A,e,t,r,B,n){if(A<-9999||9999<A)return Fn(A,4,0<B.length);var s=Math.abs(A),o=B;if(0===s)return e[0]+o;for(var i=0;0<s&&i<=4;i++){var Q=s%10;0==Q&&Pt(n,1)&&""!==o?o=e[Q]+o:1<Q||1==Q&&0===i||1==Q&&1===i&&Pt(n,2)||1==Q&&1===i&&Pt(n,4)&&100<A||1==Q&&1<i&&Pt(n,8)?o=e[Q]+(0<i?t[i-1]:"")+o:1==Q&&0<i&&(o=t[i-1]+o),s=Math.floor(s/10)}return(A<0?r:"")+o}var gn,wn={integers:[1e3,900,500,400,100,90,50,40,10,9,5,4,1],values:["M","CM","D","CD","C","XC","L","XL","X","IX","V","IV","I"]},Un={integers:[9e3,8e3,7e3,6e3,5e3,4e3,3e3,2e3,1e3,900,800,700,600,500,400,300,200,100,90,80,70,60,50,40,30,20,10,9,8,7,6,5,4,3,2,1],values:["Ք","Փ","Ւ","Ց","Ր","Տ","Վ","Ս","Ռ","Ջ","Պ","Չ","Ո","Շ","Ն","Յ","Մ","Ճ","Ղ","Ձ","Հ","Կ","Ծ","Խ","Լ","Ի","Ժ","Թ","Ը","Է","Զ","Ե","Դ","Գ","Բ","Ա"]},ln={integers:[1e4,9e3,8e3,7e3,6e3,5e3,4e3,3e3,2e3,1e3,400,300,200,100,90,80,70,60,50,40,30,20,19,18,17,16,15,10,9,8,7,6,5,4,3,2,1],values:["י׳","ט׳","ח׳","ז׳","ו׳","ה׳","ד׳","ג׳","ב׳","א׳","ת","ש","ר","ק","צ","פ","ע","ס","נ","מ","ל","כ","יט","יח","יז","טז","טו","י","ט","ח","ז","ו","ה","ד","ג","ב","א"]},Cn={integers:[1e4,9e3,8e3,7e3,6e3,5e3,4e3,3e3,2e3,1e3,900,800,700,600,500,400,300,200,100,90,80,70,60,50,40,30,20,10,9,8,7,6,5,4,3,2,1],values:["ჵ","ჰ","ჯ","ჴ","ხ","ჭ","წ","ძ","ც","ჩ","შ","ყ","ღ","ქ","ფ","ჳ","ტ","ს","რ","ჟ","პ","ო","ჲ","ნ","მ","ლ","კ","ი","თ","ჱ","ზ","ვ","ე","დ","გ","ბ","ა"]},un="마이너스",Fn=function(A,e,t){var r=t?". ":"",B=t?"、":"",n=t?", ":"",s=t?" ":"";switch(e){case 0:return"•"+s;case 1:return"◦"+s;case 2:return"◾"+s;case 5:var o=Qn(A,48,57,!0,r);return o.length<4?"0"+o:o;case 4:return cn(A,"〇一二三四五六七八九",B);case 6:return sn(A,1,3999,wn,3,r).toLowerCase();case 7:return sn(A,1,3999,wn,3,r);case 8:return Qn(A,945,969,!1,r);case 9:return Qn(A,97,122,!1,r);case 10:return Qn(A,65,90,!1,r);case 11:return Qn(A,1632,1641,!0,r);case 12:case 49:return sn(A,1,9999,Un,3,r);case 35:return sn(A,1,9999,Un,3,r).toLowerCase();case 13:return Qn(A,2534,2543,!0,r);case 14:case 30:return Qn(A,6112,6121,!0,r);case 15:return cn(A,"子丑寅卯辰巳午未申酉戌亥",B);case 16:return cn(A,"甲乙丙丁戊己庚辛壬癸",B);case 17:case 48:return an(A,"零一二三四五六七八九","十百千萬","負",B,14);case 47:return an(A,"零壹貳參肆伍陸柒捌玖","拾佰仟萬","負",B,15);case 42:return an(A,"零一二三四五六七八九","十百千萬","负",B,14);case 41:return an(A,"零壹贰叁肆伍陆柒捌玖","拾佰仟萬","负",B,15);case 26:return an(A,"〇一二三四五六七八九","十百千万","マイナス",B,0);case 25:return an(A,"零壱弐参四伍六七八九","拾百千万","マイナス",B,7);case 31:return an(A,"영일이삼사오육칠팔구","십백천만",un,n,7);case 33:return an(A,"零一二三四五六七八九","十百千萬",un,n,0);case 32:return an(A,"零壹貳參四五六七八九","拾百千",un,n,7);case 18:return Qn(A,2406,2415,!0,r);case 20:return sn(A,1,19999,Cn,3,r);case 21:return Qn(A,2790,2799,!0,r);case 22:return Qn(A,2662,2671,!0,r);case 22:return sn(A,1,10999,ln,3,r);case 23:return cn(A,"あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわゐゑをん");case 24:return cn(A,"いろはにほへとちりぬるをわかよたれそつねならむうゐのおくやまけふこえてあさきゆめみしゑひもせす");case 27:return Qn(A,3302,3311,!0,r);case 28:return cn(A,"アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヰヱヲン",B);case 29:return cn(A,"イロハニホヘトチリヌルヲワカヨタレソツネナラムウヰノオクヤマケフコエテアサキユメミシヱヒモセス",B);case 34:return Qn(A,3792,3801,!0,r);case 37:return Qn(A,6160,6169,!0,r);case 38:return Qn(A,4160,4169,!0,r);case 39:return Qn(A,2918,2927,!0,r);case 40:return Qn(A,1776,1785,!0,r);case 43:return Qn(A,3046,3055,!0,r);case 44:return Qn(A,3174,3183,!0,r);case 45:return Qn(A,3664,3673,!0,r);case 46:return Qn(A,3872,3881,!0,r);default:return Qn(A,48,57,!0,r)}},hn="data-html2canvas-ignore",dn=(fn.prototype.toIFrame=function(A,r){var e=this,B=pn(A,r);if(!B.contentWindow)return Promise.reject("Unable to find iframe window");var t=A.defaultView.pageXOffset,n=A.defaultView.pageYOffset,s=B.contentWindow,o=s.document,A=In(B).then(function(){return a(e,void 0,void 0,function(){var e,t;return H(this,function(A){switch(A.label){case 0:return this.scrolledElements.forEach(bn),s&&(s.scrollTo(r.left,r.top),!/(iPad|iPhone|iPod)/g.test(navigator.userAgent)||s.scrollY===r.top&&s.scrollX===r.left||(this.context.logger.warn("Unable to restore scroll position for cloned document"),this.context.windowBounds=this.context.windowBounds.add(s.scrollX-r.left,s.scrollY-r.top,0,0))),e=this.options.onclone,void 0===(t=this.clonedReferenceElement)?[2,Promise.reject("Error finding the "+this.referenceElement.nodeName+" in the cloned document")]:o.fonts&&o.fonts.ready?[4,o.fonts.ready]:[3,2];case 1:A.sent(),A.label=2;case 2:return/(AppleWebKit)/g.test(navigator.userAgent)?[4,En(o)]:[3,4];case 3:A.sent(),A.label=4;case 4:return"function"==typeof e?[2,Promise.resolve().then(function(){return e(o,t)}).then(function(){return B})]:[2,B]}})})});return o.open(),o.write(mn(document.doctype)+"<html></html>"),Ln(this.referenceElement.ownerDocument,t,n),o.replaceChild(o.adoptNode(this.documentElement),o.documentElement),o.close(),A},fn.prototype.createElementClone=function(A){if(Cr(A,2),zB(A))return this.createCanvasClone(A);if(MB(A))return this.createVideoClone(A);if(SB(A))return this.createStyleClone(A);var e=A.cloneNode(!1);return $B(e)&&($B(A)&&A.currentSrc&&A.currentSrc!==A.src&&(e.src=A.currentSrc,e.srcset=""),"lazy"===e.loading&&(e.loading="eager")),TB(e)?this.createCustomElementClone(e):e},fn.prototype.createCustomElementClone=function(A){var e=document.createElement("html2canvascustomelement");return Kn(A.style,e),e},fn.prototype.createStyleClone=function(A){try{var e=A.sheet;if(e&&e.cssRules){var t=[].slice.call(e.cssRules,0).reduce(function(A,e){return e&&"string"==typeof e.cssText?A+e.cssText:A},""),r=A.cloneNode(!1);return r.textContent=t,r}}catch(A){if(this.context.logger.error("Unable to access cssRules property",A),"SecurityError"!==A.name)throw A}return A.cloneNode(!1)},fn.prototype.createCanvasClone=function(e){var A;if(this.options.inlineImages&&e.ownerDocument){var t=e.ownerDocument.createElement("img");try{return t.src=e.toDataURL(),t}catch(A){this.context.logger.info("Unable to inline canvas contents, canvas is tainted",e)}}t=e.cloneNode(!1);try{t.width=e.width,t.height=e.height;var r,B,n=e.getContext("2d"),s=t.getContext("2d");return s&&(!this.options.allowTaint&&n?s.putImageData(n.getImageData(0,0,e.width,e.height),0,0):(!(r=null!==(A=e.getContext("webgl2"))&&void 0!==A?A:e.getContext("webgl"))||!1===(null==(B=r.getContextAttributes())?void 0:B.preserveDrawingBuffer)&&this.context.logger.warn("Unable to clone WebGL context as it has preserveDrawingBuffer=false",e),s.drawImage(e,0,0))),t}catch(A){this.context.logger.info("Unable to clone canvas as it is tainted",e)}return t},fn.prototype.createVideoClone=function(e){var A=e.ownerDocument.createElement("canvas");A.width=e.offsetWidth,A.height=e.offsetHeight;var t=A.getContext("2d");try{return t&&(t.drawImage(e,0,0,A.width,A.height),this.options.allowTaint||t.getImageData(0,0,A.width,A.height)),A}catch(A){this.context.logger.info("Unable to clone video as it is tainted",e)}A=e.ownerDocument.createElement("canvas");return A.width=e.offsetWidth,A.height=e.offsetHeight,A},fn.prototype.appendChildNode=function(A,e,t){XB(e)&&("SCRIPT"===e.tagName||e.hasAttribute(hn)||"function"==typeof this.options.ignoreElements&&this.options.ignoreElements(e))||this.options.copyStyles&&XB(e)&&SB(e)||A.appendChild(this.cloneNode(e,t))},fn.prototype.cloneChildNodes=function(A,e,t){for(var r,B=this,n=(A.shadowRoot||A).firstChild;n;n=n.nextSibling)XB(n)&&rn(n)&&"function"==typeof n.assignedNodes?(r=n.assignedNodes()).length&&r.forEach(function(A){return B.appendChildNode(e,A,t)}):this.appendChildNode(e,n,t)},fn.prototype.cloneNode=function(A,e){if(PB(A))return document.createTextNode(A.data);if(!A.ownerDocument)return A.cloneNode(!1);var t=A.ownerDocument.defaultView;if(t&&XB(A)&&(JB(A)||YB(A))){var r=this.createElementClone(A);r.style.transitionProperty="none";var B=t.getComputedStyle(A),n=t.getComputedStyle(A,":before"),s=t.getComputedStyle(A,":after");this.referenceElement===A&&JB(r)&&(this.clonedReferenceElement=r),jB(r)&&Mn(r);t=this.counters.parse(new Ur(this.context,B)),n=this.resolvePseudoContent(A,r,n,gn.BEFORE);TB(A)&&(e=!0),MB(A)||this.cloneChildNodes(A,r,e),n&&r.insertBefore(n,r.firstChild);s=this.resolvePseudoContent(A,r,s,gn.AFTER);return s&&r.appendChild(s),this.counters.pop(t),(B&&(this.options.copyStyles||YB(A))&&!An(A)||e)&&Kn(B,r),0===A.scrollTop&&0===A.scrollLeft||this.scrolledElements.push([r,A.scrollLeft,A.scrollTop]),(en(A)||tn(A))&&(en(r)||tn(r))&&(r.value=A.value),r}return A.cloneNode(!1)},fn.prototype.resolvePseudoContent=function(o,A,e,t){var i=this;if(e){var r=e.content,Q=A.ownerDocument;if(Q&&r&&"none"!==r&&"-moz-alt-content"!==r&&"none"!==e.display){this.counters.parse(new Ur(this.context,e));var c=new wr(this.context,e),a=Q.createElement("html2canvaspseudoelement");Kn(e,a),c.content.forEach(function(A){if(0===A.type)a.appendChild(Q.createTextNode(A.value));else if(22===A.type){var e=Q.createElement("img");e.src=A.value,e.style.opacity="1",a.appendChild(e)}else if(18===A.type){var t,r,B,n,s;"attr"===A.name?(e=A.values.filter(_A)).length&&a.appendChild(Q.createTextNode(o.getAttribute(e[0].value)||"")):"counter"===A.name?(B=(r=A.values.filter($A))[0],r=r[1],B&&_A(B)&&(t=i.counters.getCounterValue(B.value),s=r&&_A(r)?pt.parse(i.context,r.value):3,a.appendChild(Q.createTextNode(Fn(t,s,!1))))):"counters"===A.name&&(B=(t=A.values.filter($A))[0],s=t[1],r=t[2],B&&_A(B)&&(B=i.counters.getCounterValues(B.value),n=r&&_A(r)?pt.parse(i.context,r.value):3,s=s&&0===s.type?s.value:"",s=B.map(function(A){return Fn(A,n,!1)}).join(s),a.appendChild(Q.createTextNode(s))))}else if(20===A.type)switch(A.value){case"open-quote":a.appendChild(Q.createTextNode(Xt(c.quotes,i.quoteDepth++,!0)));break;case"close-quote":a.appendChild(Q.createTextNode(Xt(c.quotes,--i.quoteDepth,!1)));break;default:a.appendChild(Q.createTextNode(A.value))}}),a.className=Dn+" "+vn;t=t===gn.BEFORE?" "+Dn:" "+vn;return YB(A)?A.className.baseValue+=t:A.className+=t,a}}},fn.destroy=function(A){return!!A.parentNode&&(A.parentNode.removeChild(A),!0)},fn);function fn(A,e,t){if(this.context=A,this.options=t,this.scrolledElements=[],this.referenceElement=e,this.counters=new Bn,this.quoteDepth=0,!e.ownerDocument)throw new Error("Cloned element does not have an owner document");this.documentElement=this.cloneNode(e.ownerDocument.documentElement,!1)}(he=gn=gn||{})[he.BEFORE=0]="BEFORE",he[he.AFTER=1]="AFTER";function Hn(e){return new Promise(function(A){!e.complete&&e.src?(e.onload=A,e.onerror=A):A()})}var pn=function(A,e){var t=A.createElement("iframe");return t.className="html2canvas-container",t.style.visibility="hidden",t.style.position="fixed",t.style.left="-10000px",t.style.top="0px",t.style.border="0",t.width=e.width.toString(),t.height=e.height.toString(),t.scrolling="no",t.setAttribute(hn,"true"),A.body.appendChild(t),t},En=function(A){return Promise.all([].slice.call(A.images,0).map(Hn))},In=function(B){return new Promise(function(e,A){var t=B.contentWindow;if(!t)return A("No window assigned for iframe");var r=t.document;t.onload=B.onload=function(){t.onload=B.onload=null;var A=setInterval(function(){0<r.body.childNodes.length&&"complete"===r.readyState&&(clearInterval(A),e(B))},50)}})},yn=["all","d","content"],Kn=function(A,e){for(var t=A.length-1;0<=t;t--){var r=A.item(t);-1===yn.indexOf(r)&&e.style.setProperty(r,A.getPropertyValue(r))}return e},mn=function(A){var e="";return A&&(e+="<!DOCTYPE ",A.name&&(e+=A.name),A.internalSubset&&(e+=A.internalSubset),A.publicId&&(e+='"'+A.publicId+'"'),A.systemId&&(e+='"'+A.systemId+'"'),e+=">"),e},Ln=function(A,e,t){A&&A.defaultView&&(e!==A.defaultView.pageXOffset||t!==A.defaultView.pageYOffset)&&A.defaultView.scrollTo(e,t)},bn=function(A){var e=A[0],t=A[1],A=A[2];e.scrollLeft=t,e.scrollTop=A},Dn="___html2canvas___pseudoelement_before",vn="___html2canvas___pseudoelement_after",xn='{\n    content: "" !important;\n    display: none !important;\n}',Mn=function(A){Sn(A,"."+Dn+":before"+xn+"\n         ."+vn+":after"+xn)},Sn=function(A,e){var t=A.ownerDocument;t&&((t=t.createElement("style")).textContent=e,A.appendChild(t))},Tn=(Gn.getOrigin=function(A){var e=Gn._link;return e?(e.href=A,e.href=e.href,e.protocol+e.hostname+e.port):"about:blank"},Gn.isSameOrigin=function(A){return Gn.getOrigin(A)===Gn._origin},Gn.setContext=function(A){Gn._link=A.document.createElement("a"),Gn._origin=Gn.getOrigin(A.location.href)},Gn._origin="about:blank",Gn);function Gn(){}var On=(Vn.prototype.addImage=function(A){var e=Promise.resolve();return this.has(A)||(Yn(A)||Pn(A))&&(this._cache[A]=this.loadImage(A)).catch(function(){}),e},Vn.prototype.match=function(A){return this._cache[A]},Vn.prototype.loadImage=function(s){return a(this,void 0,void 0,function(){var e,r,t,B,n=this;return H(this,function(A){switch(A.label){case 0:return(e=Tn.isSameOrigin(s),r=!Xn(s)&&!0===this._options.useCORS&&Xr.SUPPORT_CORS_IMAGES&&!e,t=!Xn(s)&&!e&&!Yn(s)&&"string"==typeof this._options.proxy&&Xr.SUPPORT_CORS_XHR&&!r,e||!1!==this._options.allowTaint||Xn(s)||Yn(s)||t||r)?(B=s,t?[4,this.proxy(B)]:[3,2]):[2];case 1:B=A.sent(),A.label=2;case 2:return this.context.logger.debug("Added image "+s.substring(0,256)),[4,new Promise(function(A,e){var t=new Image;t.onload=function(){return A(t)},t.onerror=e,(Jn(B)||r)&&(t.crossOrigin="anonymous"),t.src=B,!0===t.complete&&setTimeout(function(){return A(t)},500),0<n._options.imageTimeout&&setTimeout(function(){return e("Timed out ("+n._options.imageTimeout+"ms) loading image")},n._options.imageTimeout)})];case 3:return[2,A.sent()]}})})},Vn.prototype.has=function(A){return void 0!==this._cache[A]},Vn.prototype.keys=function(){return Promise.resolve(Object.keys(this._cache))},Vn.prototype.proxy=function(s){var o=this,i=this._options.proxy;if(!i)throw new Error("No proxy defined");var Q=s.substring(0,256);return new Promise(function(e,t){var r=Xr.SUPPORT_RESPONSE_TYPE?"blob":"text",B=new XMLHttpRequest;B.onload=function(){var A;200===B.status?"text"==r?e(B.response):((A=new FileReader).addEventListener("load",function(){return e(A.result)},!1),A.addEventListener("error",function(A){return t(A)},!1),A.readAsDataURL(B.response)):t("Failed to proxy resource "+Q+" with status code "+B.status)},B.onerror=t;var A,n=-1<i.indexOf("?")?"&":"?";B.open("GET",i+n+"url="+encodeURIComponent(s)+"&responseType="+r),"text"!=r&&B instanceof XMLHttpRequest&&(B.responseType=r),o._options.imageTimeout&&(A=o._options.imageTimeout,B.timeout=A,B.ontimeout=function(){return t("Timed out ("+A+"ms) proxying "+Q)}),B.send()})},Vn);function Vn(A,e){this.context=A,this._options=e,this._cache={}}var kn=/^data:image\/svg\+xml/i,Rn=/^data:image\/.*;base64,/i,Nn=/^data:image\/.*/i,Pn=function(A){return Xr.SUPPORT_SVG_DRAWING||!Wn(A)},Xn=function(A){return Nn.test(A)},Jn=function(A){return Rn.test(A)},Yn=function(A){return"blob"===A.substr(0,4)},Wn=function(A){return"svg"===A.substr(-3).toLowerCase()||kn.test(A)},Zn=(_n.prototype.add=function(A,e){return new _n(this.x+A,this.y+e)},_n);function _n(A,e){this.type=0,this.x=A,this.y=e}function qn(A,e,t){return new Zn(A.x+(e.x-A.x)*t,A.y+(e.y-A.y)*t)}var jn=(zn.prototype.subdivide=function(A,e){var t=qn(this.start,this.startControl,A),r=qn(this.startControl,this.endControl,A),B=qn(this.endControl,this.end,A),n=qn(t,r,A),r=qn(r,B,A),A=qn(n,r,A);return e?new zn(this.start,t,n,A):new zn(A,r,B,this.end)},zn.prototype.add=function(A,e){return new zn(this.start.add(A,e),this.startControl.add(A,e),this.endControl.add(A,e),this.end.add(A,e))},zn.prototype.reverse=function(){return new zn(this.end,this.endControl,this.startControl,this.start)},zn);function zn(A,e,t,r){this.type=1,this.start=A,this.startControl=e,this.endControl=t,this.end=r}function $n(A){return 1===A.type}var As,es=function(A){var e=A.styles,t=A.bounds,r=(C=Be(e.borderTopLeftRadius,t.width,t.height))[0],B=C[1],n=(u=Be(e.borderTopRightRadius,t.width,t.height))[0],s=u[1],o=(F=Be(e.borderBottomRightRadius,t.width,t.height))[0],i=F[1],Q=(h=Be(e.borderBottomLeftRadius,t.width,t.height))[0],c=h[1];(d=[]).push((r+n)/t.width),d.push((Q+o)/t.width),d.push((B+c)/t.height),d.push((s+i)/t.height),1<(f=Math.max.apply(Math,d))&&(r/=f,B/=f,n/=f,s/=f,o/=f,i/=f,Q/=f,c/=f);var a=t.width-n,g=t.height-i,w=t.width-o,U=t.height-c,l=e.borderTopWidth,C=e.borderRightWidth,u=e.borderBottomWidth,F=e.borderLeftWidth,h=Ue(e.paddingTop,A.bounds.width),d=Ue(e.paddingRight,A.bounds.width),f=Ue(e.paddingBottom,A.bounds.width),A=Ue(e.paddingLeft,A.bounds.width);this.topLeftBorderDoubleOuterBox=0<r||0<B?ss(t.left+F/3,t.top+l/3,r-F/3,B-l/3,As.TOP_LEFT):new Zn(t.left+F/3,t.top+l/3),this.topRightBorderDoubleOuterBox=0<r||0<B?ss(t.left+a,t.top+l/3,n-C/3,s-l/3,As.TOP_RIGHT):new Zn(t.left+t.width-C/3,t.top+l/3),this.bottomRightBorderDoubleOuterBox=0<o||0<i?ss(t.left+w,t.top+g,o-C/3,i-u/3,As.BOTTOM_RIGHT):new Zn(t.left+t.width-C/3,t.top+t.height-u/3),this.bottomLeftBorderDoubleOuterBox=0<Q||0<c?ss(t.left+F/3,t.top+U,Q-F/3,c-u/3,As.BOTTOM_LEFT):new Zn(t.left+F/3,t.top+t.height-u/3),this.topLeftBorderDoubleInnerBox=0<r||0<B?ss(t.left+2*F/3,t.top+2*l/3,r-2*F/3,B-2*l/3,As.TOP_LEFT):new Zn(t.left+2*F/3,t.top+2*l/3),this.topRightBorderDoubleInnerBox=0<r||0<B?ss(t.left+a,t.top+2*l/3,n-2*C/3,s-2*l/3,As.TOP_RIGHT):new Zn(t.left+t.width-2*C/3,t.top+2*l/3),this.bottomRightBorderDoubleInnerBox=0<o||0<i?ss(t.left+w,t.top+g,o-2*C/3,i-2*u/3,As.BOTTOM_RIGHT):new Zn(t.left+t.width-2*C/3,t.top+t.height-2*u/3),this.bottomLeftBorderDoubleInnerBox=0<Q||0<c?ss(t.left+2*F/3,t.top+U,Q-2*F/3,c-2*u/3,As.BOTTOM_LEFT):new Zn(t.left+2*F/3,t.top+t.height-2*u/3),this.topLeftBorderStroke=0<r||0<B?ss(t.left+F/2,t.top+l/2,r-F/2,B-l/2,As.TOP_LEFT):new Zn(t.left+F/2,t.top+l/2),this.topRightBorderStroke=0<r||0<B?ss(t.left+a,t.top+l/2,n-C/2,s-l/2,As.TOP_RIGHT):new Zn(t.left+t.width-C/2,t.top+l/2),this.bottomRightBorderStroke=0<o||0<i?ss(t.left+w,t.top+g,o-C/2,i-u/2,As.BOTTOM_RIGHT):new Zn(t.left+t.width-C/2,t.top+t.height-u/2),this.bottomLeftBorderStroke=0<Q||0<c?ss(t.left+F/2,t.top+U,Q-F/2,c-u/2,As.BOTTOM_LEFT):new Zn(t.left+F/2,t.top+t.height-u/2),this.topLeftBorderBox=0<r||0<B?ss(t.left,t.top,r,B,As.TOP_LEFT):new Zn(t.left,t.top),this.topRightBorderBox=0<n||0<s?ss(t.left+a,t.top,n,s,As.TOP_RIGHT):new Zn(t.left+t.width,t.top),this.bottomRightBorderBox=0<o||0<i?ss(t.left+w,t.top+g,o,i,As.BOTTOM_RIGHT):new Zn(t.left+t.width,t.top+t.height),this.bottomLeftBorderBox=0<Q||0<c?ss(t.left,t.top+U,Q,c,As.BOTTOM_LEFT):new Zn(t.left,t.top+t.height),this.topLeftPaddingBox=0<r||0<B?ss(t.left+F,t.top+l,Math.max(0,r-F),Math.max(0,B-l),As.TOP_LEFT):new Zn(t.left+F,t.top+l),this.topRightPaddingBox=0<n||0<s?ss(t.left+Math.min(a,t.width-C),t.top+l,a>t.width+C?0:Math.max(0,n-C),Math.max(0,s-l),As.TOP_RIGHT):new Zn(t.left+t.width-C,t.top+l),this.bottomRightPaddingBox=0<o||0<i?ss(t.left+Math.min(w,t.width-F),t.top+Math.min(g,t.height-u),Math.max(0,o-C),Math.max(0,i-u),As.BOTTOM_RIGHT):new Zn(t.left+t.width-C,t.top+t.height-u),this.bottomLeftPaddingBox=0<Q||0<c?ss(t.left+F,t.top+Math.min(U,t.height-u),Math.max(0,Q-F),Math.max(0,c-u),As.BOTTOM_LEFT):new Zn(t.left+F,t.top+t.height-u),this.topLeftContentBox=0<r||0<B?ss(t.left+F+A,t.top+l+h,Math.max(0,r-(F+A)),Math.max(0,B-(l+h)),As.TOP_LEFT):new Zn(t.left+F+A,t.top+l+h),this.topRightContentBox=0<n||0<s?ss(t.left+Math.min(a,t.width+F+A),t.top+l+h,a>t.width+F+A?0:n-F+A,s-(l+h),As.TOP_RIGHT):new Zn(t.left+t.width-(C+d),t.top+l+h),this.bottomRightContentBox=0<o||0<i?ss(t.left+Math.min(w,t.width-(F+A)),t.top+Math.min(g,t.height+l+h),Math.max(0,o-(C+d)),i-(u+f),As.BOTTOM_RIGHT):new Zn(t.left+t.width-(C+d),t.top+t.height-(u+f)),this.bottomLeftContentBox=0<Q||0<c?ss(t.left+F+A,t.top+U,Math.max(0,Q-(F+A)),c-(u+f),As.BOTTOM_LEFT):new Zn(t.left+F+A,t.top+t.height-(u+f))};(he=As=As||{})[he.TOP_LEFT=0]="TOP_LEFT",he[he.TOP_RIGHT=1]="TOP_RIGHT",he[he.BOTTOM_RIGHT=2]="BOTTOM_RIGHT",he[he.BOTTOM_LEFT=3]="BOTTOM_LEFT";function ts(A){return[A.topLeftBorderBox,A.topRightBorderBox,A.bottomRightBorderBox,A.bottomLeftBorderBox]}function rs(A){return[A.topLeftPaddingBox,A.topRightPaddingBox,A.bottomRightPaddingBox,A.bottomLeftPaddingBox]}function Bs(A){return 1===A.type}function ns(A,t){return A.length===t.length&&A.some(function(A,e){return A===t[e]})}var ss=function(A,e,t,r,B){var n=(Math.sqrt(2)-1)/3*4,s=t*n,o=r*n,i=A+t,Q=e+r;switch(B){case As.TOP_LEFT:return new jn(new Zn(A,Q),new Zn(A,Q-o),new Zn(i-s,e),new Zn(i,e));case As.TOP_RIGHT:return new jn(new Zn(A,e),new Zn(A+s,e),new Zn(i,Q-o),new Zn(i,Q));case As.BOTTOM_RIGHT:return new jn(new Zn(i,e),new Zn(i,e+o),new Zn(A+s,Q),new Zn(A,Q));default:As.BOTTOM_LEFT;return new jn(new Zn(i,Q),new Zn(i-s,Q),new Zn(A,e+o),new Zn(A,e))}},os=function(A,e,t){this.offsetX=A,this.offsetY=e,this.matrix=t,this.type=0,this.target=6},is=function(A,e){this.path=A,this.target=e,this.type=1},Qs=function(A){this.opacity=A,this.type=2,this.target=6},cs=function(A){this.element=A,this.inlineLevel=[],this.nonInlineLevel=[],this.negativeZIndex=[],this.zeroOrAutoZIndexOrTransformedOrOpacity=[],this.positiveZIndex=[],this.nonPositionedFloats=[],this.nonPositionedInlineLevel=[]},as=(gs.prototype.getEffects=function(e){for(var A=-1===[2,3].indexOf(this.container.styles.position),t=this.parent,r=this.effects.slice(0);t;){var B,n,s=t.effects.filter(function(A){return!Bs(A)});A||0!==t.container.styles.position||!t.parent?(r.unshift.apply(r,s),A=-1===[2,3].indexOf(t.container.styles.position),0!==t.container.styles.overflowX&&(B=ts(t.curves),n=rs(t.curves),ns(B,n)||r.unshift(new is(n,6)))):r.unshift.apply(r,s),t=t.parent}return r.filter(function(A){return Pt(A.target,e)})},gs);function gs(A,e){var t,r;this.container=A,this.parent=e,this.effects=[],this.curves=new es(this.container),this.container.styles.opacity<1&&this.effects.push(new Qs(this.container.styles.opacity)),null!==this.container.styles.transform&&(e=this.container.bounds.left+this.container.styles.transformOrigin[0].number,t=this.container.bounds.top+this.container.styles.transformOrigin[1].number,r=this.container.styles.transform,this.effects.push(new os(e,t,r))),0!==this.container.styles.overflowX&&(t=ts(this.curves),r=rs(this.curves),ns(t,r)?this.effects.push(new is(t,6)):(this.effects.push(new is(t,2)),this.effects.push(new is(r,4))))}function ws(A,e){switch(e){case 0:return Hs(A.topLeftBorderBox,A.topLeftPaddingBox,A.topRightBorderBox,A.topRightPaddingBox);case 1:return Hs(A.topRightBorderBox,A.topRightPaddingBox,A.bottomRightBorderBox,A.bottomRightPaddingBox);case 2:return Hs(A.bottomRightBorderBox,A.bottomRightPaddingBox,A.bottomLeftBorderBox,A.bottomLeftPaddingBox);default:return Hs(A.bottomLeftBorderBox,A.bottomLeftPaddingBox,A.topLeftBorderBox,A.topLeftPaddingBox)}}function Us(A){var e=A.bounds,A=A.styles;return e.add(A.borderLeftWidth,A.borderTopWidth,-(A.borderRightWidth+A.borderLeftWidth),-(A.borderTopWidth+A.borderBottomWidth))}function ls(A){var e=A.styles,t=A.bounds,r=Ue(e.paddingLeft,t.width),B=Ue(e.paddingRight,t.width),n=Ue(e.paddingTop,t.width),A=Ue(e.paddingBottom,t.width);return t.add(r+e.borderLeftWidth,n+e.borderTopWidth,-(e.borderRightWidth+e.borderLeftWidth+r+B),-(e.borderTopWidth+e.borderBottomWidth+n+A))}function Cs(A,e,t){var r=(B=Es(A.styles.backgroundOrigin,e),n=A,0===B?n.bounds:(2===B?ls:Us)(n)),B=(s=Es(A.styles.backgroundClip,e),o=A,0===s?o.bounds:(2===s?ls:Us)(o)),n=ps(Es(A.styles.backgroundSize,e),t,r),s=n[0],o=n[1],t=Be(Es(A.styles.backgroundPosition,e),r.width-s,r.height-o);return[Is(Es(A.styles.backgroundRepeat,e),t,n,r,B),Math.round(r.left+t[0]),Math.round(r.top+t[1]),s,o]}function us(A){return _A(A)&&A.value===Ve.AUTO}function Fs(A){return"number"==typeof A}var hs=function(Q,c,a,g){Q.container.elements.forEach(function(A){var e=Pt(A.flags,4),t=Pt(A.flags,2),r=new as(A,Q);Pt(A.styles.display,2048)&&g.push(r);var B,n,s,o,i=Pt(A.flags,8)?[]:g;e||t?(B=e||A.styles.isPositioned()?a:c,t=new cs(r),A.styles.isPositioned()||A.styles.opacity<1||A.styles.isTransformed()?(n=A.styles.zIndex.order)<0?(s=0,B.negativeZIndex.some(function(A,e){return n>A.element.container.styles.zIndex.order?(s=e,!1):0<s}),B.negativeZIndex.splice(s,0,t)):0<n?(o=0,B.positiveZIndex.some(function(A,e){return n>=A.element.container.styles.zIndex.order?(o=e+1,!1):0<o}),B.positiveZIndex.splice(o,0,t)):B.zeroOrAutoZIndexOrTransformedOrOpacity.push(t):(A.styles.isFloating()?B.nonPositionedFloats:B.nonPositionedInlineLevel).push(t),hs(r,t,e?t:a,i)):((A.styles.isInlineLevel()?c.inlineLevel:c.nonInlineLevel).push(r),hs(r,c,a,i)),Pt(A.flags,8)&&ds(A,i)})},ds=function(A,e){for(var t=A instanceof UB?A.start:1,r=A instanceof UB&&A.reversed,B=0;B<e.length;B++){var n=e[B];n.container instanceof aB&&"number"==typeof n.container.value&&0!==n.container.value&&(t=n.container.value),n.listValue=Fn(t,n.container.styles.listStyleType,!0),t+=r?-1:1}},fs=function(A,e){var t=[];return $n(A)?t.push(A.subdivide(.5,!1)):t.push(A),$n(e)?t.push(e.subdivide(.5,!0)):t.push(e),t},Hs=function(A,e,t,r){var B=[];return $n(A)?B.push(A.subdivide(.5,!1)):B.push(A),$n(t)?B.push(t.subdivide(.5,!0)):B.push(t),$n(r)?B.push(r.subdivide(.5,!0).reverse()):B.push(r),$n(e)?B.push(e.subdivide(.5,!1).reverse()):B.push(e),B},ps=function(A,e,t){var r=e[0],B=e[1],n=e[2],s=A[0],o=A[1];if(!s)return[0,0];if(te(s)&&o&&te(o))return[Ue(s,t.width),Ue(o,t.height)];var i=Fs(n);if(_A(s)&&(s.value===Ve.CONTAIN||s.value===Ve.COVER))return Fs(n)?t.width/t.height<n!=(s.value===Ve.COVER)?[t.width,t.width/n]:[t.height*n,t.height]:[t.width,t.height];var Q=Fs(r),e=Fs(B),A=Q||e;if(us(s)&&(!o||us(o)))return Q&&e?[r,B]:i||A?A&&i?[Q?r:B*n,e?B:r/n]:[Q?r:t.width,e?B:t.height]:[t.width,t.height];if(i){var c=0,a=0;return te(s)?c=Ue(s,t.width):te(o)&&(a=Ue(o,t.height)),us(s)?c=a*n:o&&!us(o)||(a=c/n),[c,a]}c=null,a=null;if(te(s)?c=Ue(s,t.width):o&&te(o)&&(a=Ue(o,t.height)),null!==(c=null!==(a=null!==c&&(!o||us(o))?Q&&e?c/r*B:t.height:a)&&us(s)?Q&&e?a/B*r:t.width:c)&&null!==a)return[c,a];throw new Error("Unable to calculate background-size for element")},Es=function(A,e){e=A[e];return void 0===e?A[0]:e},Is=function(A,e,t,r,B){var n=e[0],s=e[1],o=t[0],i=t[1];switch(A){case 2:return[new Zn(Math.round(r.left),Math.round(r.top+s)),new Zn(Math.round(r.left+r.width),Math.round(r.top+s)),new Zn(Math.round(r.left+r.width),Math.round(i+r.top+s)),new Zn(Math.round(r.left),Math.round(i+r.top+s))];case 3:return[new Zn(Math.round(r.left+n),Math.round(r.top)),new Zn(Math.round(r.left+n+o),Math.round(r.top)),new Zn(Math.round(r.left+n+o),Math.round(r.height+r.top)),new Zn(Math.round(r.left+n),Math.round(r.height+r.top))];case 1:return[new Zn(Math.round(r.left+n),Math.round(r.top+s)),new Zn(Math.round(r.left+n+o),Math.round(r.top+s)),new Zn(Math.round(r.left+n+o),Math.round(r.top+s+i)),new Zn(Math.round(r.left+n),Math.round(r.top+s+i))];default:return[new Zn(Math.round(B.left),Math.round(B.top)),new Zn(Math.round(B.left+B.width),Math.round(B.top)),new Zn(Math.round(B.left+B.width),Math.round(B.height+B.top)),new Zn(Math.round(B.left),Math.round(B.height+B.top))]}},ys="Hidden Text",Ks=(ms.prototype.parseMetrics=function(A,e){var t=this._document.createElement("div"),r=this._document.createElement("img"),B=this._document.createElement("span"),n=this._document.body;t.style.visibility="hidden",t.style.fontFamily=A,t.style.fontSize=e,t.style.margin="0",t.style.padding="0",t.style.whiteSpace="nowrap",n.appendChild(t),r.src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7",r.width=1,r.height=1,r.style.margin="0",r.style.padding="0",r.style.verticalAlign="baseline",B.style.fontFamily=A,B.style.fontSize=e,B.style.margin="0",B.style.padding="0",B.appendChild(this._document.createTextNode(ys)),t.appendChild(B),t.appendChild(r);e=r.offsetTop-B.offsetTop+2;t.removeChild(B),t.appendChild(this._document.createTextNode(ys)),t.style.lineHeight="normal",r.style.verticalAlign="super";r=r.offsetTop-t.offsetTop+2;return n.removeChild(t),{baseline:e,middle:r}},ms.prototype.getMetrics=function(A,e){var t=A+" "+e;return void 0===this._data[t]&&(this._data[t]=this.parseMetrics(A,e)),this._data[t]},ms);function ms(A){this._data={},this._document=A}var Ls,he=function(A,e){this.context=A,this.options=e},bs=(A(Ds,Ls=he),Ds.prototype.applyEffects=function(A){for(var e=this;this._activeEffects.length;)this.popEffect();A.forEach(function(A){return e.applyEffect(A)})},Ds.prototype.applyEffect=function(A){this.ctx.save(),2===A.type&&(this.ctx.globalAlpha=A.opacity),0===A.type&&(this.ctx.translate(A.offsetX,A.offsetY),this.ctx.transform(A.matrix[0],A.matrix[1],A.matrix[2],A.matrix[3],A.matrix[4],A.matrix[5]),this.ctx.translate(-A.offsetX,-A.offsetY)),Bs(A)&&(this.path(A.path),this.ctx.clip()),this._activeEffects.push(A)},Ds.prototype.popEffect=function(){this._activeEffects.pop(),this.ctx.restore()},Ds.prototype.renderStack=function(e){return a(this,void 0,void 0,function(){return H(this,function(A){switch(A.label){case 0:return e.element.container.styles.isVisible()?[4,this.renderStackContent(e)]:[3,2];case 1:A.sent(),A.label=2;case 2:return[2]}})})},Ds.prototype.renderNode=function(e){return a(this,void 0,void 0,function(){return H(this,function(A){switch(A.label){case 0:return Pt(e.container.flags,16),e.container.styles.isVisible()?[4,this.renderNodeBackgroundAndBorders(e)]:[3,3];case 1:return A.sent(),[4,this.renderNodeContent(e)];case 2:A.sent(),A.label=3;case 3:return[2]}})})},Ds.prototype.renderTextWithLetterSpacing=function(t,A,r){var B=this;0===A?this.ctx.fillText(t.text,t.bounds.left,t.bounds.top+r):Zr(t.text).reduce(function(A,e){return B.ctx.fillText(e,A,t.bounds.top+r),A+B.ctx.measureText(e).width},t.bounds.left)},Ds.prototype.createFontStyle=function(A){var e=A.fontVariant.filter(function(A){return"normal"===A||"small-caps"===A}).join(""),t=Gs(A.fontFamily).join(", "),r=WA(A.fontSize)?""+A.fontSize.number+A.fontSize.unit:A.fontSize.number+"px";return[[A.fontStyle,e,A.fontWeight,r,t].join(" "),t,r]},Ds.prototype.renderTextNode=function(i,Q){return a(this,void 0,void 0,function(){var e,t,r,B,n,s,o=this;return H(this,function(A){return r=this.createFontStyle(Q),e=r[0],t=r[1],r=r[2],this.ctx.font=e,this.ctx.direction=1===Q.direction?"rtl":"ltr",this.ctx.textAlign="left",this.ctx.textBaseline="alphabetic",r=this.fontMetrics.getMetrics(t,r),B=r.baseline,n=r.middle,s=Q.paintOrder,i.textBounds.forEach(function(t){s.forEach(function(A){switch(A){case 0:o.ctx.fillStyle=ie(Q.color),o.renderTextWithLetterSpacing(t,Q.letterSpacing,B);var e=Q.textShadow;e.length&&t.text.trim().length&&(e.slice(0).reverse().forEach(function(A){o.ctx.shadowColor=ie(A.color),o.ctx.shadowOffsetX=A.offsetX.number*o.options.scale,o.ctx.shadowOffsetY=A.offsetY.number*o.options.scale,o.ctx.shadowBlur=A.blur.number,o.renderTextWithLetterSpacing(t,Q.letterSpacing,B)}),o.ctx.shadowColor="",o.ctx.shadowOffsetX=0,o.ctx.shadowOffsetY=0,o.ctx.shadowBlur=0),Q.textDecorationLine.length&&(o.ctx.fillStyle=ie(Q.textDecorationColor||Q.color),Q.textDecorationLine.forEach(function(A){switch(A){case 1:o.ctx.fillRect(t.bounds.left,Math.round(t.bounds.top+B),t.bounds.width,1);break;case 2:o.ctx.fillRect(t.bounds.left,Math.round(t.bounds.top),t.bounds.width,1);break;case 3:o.ctx.fillRect(t.bounds.left,Math.ceil(t.bounds.top+n),t.bounds.width,1)}}));break;case 1:Q.webkitTextStrokeWidth&&t.text.trim().length&&(o.ctx.strokeStyle=ie(Q.webkitTextStrokeColor),o.ctx.lineWidth=Q.webkitTextStrokeWidth,o.ctx.lineJoin=window.chrome?"miter":"round",o.ctx.strokeText(t.text,t.bounds.left,t.bounds.top+B)),o.ctx.strokeStyle="",o.ctx.lineWidth=0,o.ctx.lineJoin="miter"}})}),[2]})})},Ds.prototype.renderReplacedElement=function(A,e,t){var r;t&&0<A.intrinsicWidth&&0<A.intrinsicHeight&&(r=ls(A),e=rs(e),this.path(e),this.ctx.save(),this.ctx.clip(),this.ctx.drawImage(t,0,0,A.intrinsicWidth,A.intrinsicHeight,r.left,r.top,r.width,r.height),this.ctx.restore())},Ds.prototype.renderNodeContent=function(w){return a(this,void 0,void 0,function(){var e,t,r,B,n,s,o,i,Q,c,a,g;return H(this,function(A){switch(A.label){case 0:this.applyEffects(w.getEffects(4)),e=w.container,t=w.curves,r=e.styles,B=0,n=e.textNodes,A.label=1;case 1:return B<n.length?(s=n[B],[4,this.renderTextNode(s,r)]):[3,4];case 2:A.sent(),A.label=3;case 3:return B++,[3,1];case 4:if(!(e instanceof tB))return[3,8];A.label=5;case 5:return A.trys.push([5,7,,8]),[4,this.context.cache.match(e.src)];case 6:return Q=A.sent(),this.renderReplacedElement(e,t,Q),[3,8];case 7:return A.sent(),this.context.logger.error("Error loading image "+e.src),[3,8];case 8:if(e instanceof nB&&this.renderReplacedElement(e,t,e.canvas),!(e instanceof iB))return[3,12];A.label=9;case 9:return A.trys.push([9,11,,12]),[4,this.context.cache.match(e.svg)];case 10:return Q=A.sent(),this.renderReplacedElement(e,t,Q),[3,12];case 11:return A.sent(),this.context.logger.error("Error loading svg "+e.svg.substring(0,255)),[3,12];case 12:return e instanceof vB&&e.tree?[4,new Ds(this.context,{scale:this.options.scale,backgroundColor:e.backgroundColor,x:0,y:0,width:e.width,height:e.height}).render(e.tree)]:[3,14];case 13:s=A.sent(),e.width&&e.height&&this.ctx.drawImage(s,0,0,e.width,e.height,e.bounds.left,e.bounds.top,e.bounds.width,e.bounds.height),A.label=14;case 14:if(e instanceof pB&&(i=Math.min(e.bounds.width,e.bounds.height),e.type===hB?e.checked&&(this.ctx.save(),this.path([new Zn(e.bounds.left+.39363*i,e.bounds.top+.79*i),new Zn(e.bounds.left+.16*i,e.bounds.top+.5549*i),new Zn(e.bounds.left+.27347*i,e.bounds.top+.44071*i),new Zn(e.bounds.left+.39694*i,e.bounds.top+.5649*i),new Zn(e.bounds.left+.72983*i,e.bounds.top+.23*i),new Zn(e.bounds.left+.84*i,e.bounds.top+.34085*i),new Zn(e.bounds.left+.39363*i,e.bounds.top+.79*i)]),this.ctx.fillStyle=ie(HB),this.ctx.fill(),this.ctx.restore()):e.type===dB&&e.checked&&(this.ctx.save(),this.ctx.beginPath(),this.ctx.arc(e.bounds.left+i/2,e.bounds.top+i/2,i/4,0,2*Math.PI,!0),this.ctx.fillStyle=ie(HB),this.ctx.fill(),this.ctx.restore())),xs(e)&&e.value.length){switch(c=this.createFontStyle(r),a=c[0],i=c[1],c=this.fontMetrics.getMetrics(a,i).baseline,this.ctx.font=a,this.ctx.fillStyle=ie(r.color),this.ctx.textBaseline="alphabetic",this.ctx.textAlign=Ss(e.styles.textAlign),g=ls(e),o=0,e.styles.textAlign){case 1:o+=g.width/2;break;case 2:o+=g.width}i=g.add(o,0,0,-g.height/2+1),this.ctx.save(),this.path([new Zn(g.left,g.top),new Zn(g.left+g.width,g.top),new Zn(g.left+g.width,g.top+g.height),new Zn(g.left,g.top+g.height)]),this.ctx.clip(),this.renderTextWithLetterSpacing(new Jr(e.value,i),r.letterSpacing,c),this.ctx.restore(),this.ctx.textBaseline="alphabetic",this.ctx.textAlign="left"}if(!Pt(e.styles.display,2048))return[3,20];if(null===e.styles.listStyleImage)return[3,19];if(0!==(c=e.styles.listStyleImage).type)return[3,18];Q=void 0,c=c.url,A.label=15;case 15:return A.trys.push([15,17,,18]),[4,this.context.cache.match(c)];case 16:return Q=A.sent(),this.ctx.drawImage(Q,e.bounds.left-(Q.width+10),e.bounds.top),[3,18];case 17:return A.sent(),this.context.logger.error("Error loading list-style-image "+c),[3,18];case 18:return[3,20];case 19:w.listValue&&-1!==e.styles.listStyleType&&(a=this.createFontStyle(r)[0],this.ctx.font=a,this.ctx.fillStyle=ie(r.color),this.ctx.textBaseline="middle",this.ctx.textAlign="right",g=new d(e.bounds.left,e.bounds.top+Ue(e.styles.paddingTop,e.bounds.width),e.bounds.width,Ye(r.lineHeight,r.fontSize.number)/2+1),this.renderTextWithLetterSpacing(new Jr(w.listValue,g),r.letterSpacing,Ye(r.lineHeight,r.fontSize.number)/2+2),this.ctx.textBaseline="bottom",this.ctx.textAlign="left"),A.label=20;case 20:return[2]}})})},Ds.prototype.renderStackContent=function(C){return a(this,void 0,void 0,function(){var e,t,r,B,n,s,o,i,Q,c,a,g,w,U,l;return H(this,function(A){switch(A.label){case 0:return Pt(C.element.container.flags,16),[4,this.renderNodeBackgroundAndBorders(C.element)];case 1:A.sent(),e=0,t=C.negativeZIndex,A.label=2;case 2:return e<t.length?(l=t[e],[4,this.renderStack(l)]):[3,5];case 3:A.sent(),A.label=4;case 4:return e++,[3,2];case 5:return[4,this.renderNodeContent(C.element)];case 6:A.sent(),r=0,B=C.nonInlineLevel,A.label=7;case 7:return r<B.length?(l=B[r],[4,this.renderNode(l)]):[3,10];case 8:A.sent(),A.label=9;case 9:return r++,[3,7];case 10:n=0,s=C.nonPositionedFloats,A.label=11;case 11:return n<s.length?(l=s[n],[4,this.renderStack(l)]):[3,14];case 12:A.sent(),A.label=13;case 13:return n++,[3,11];case 14:o=0,i=C.nonPositionedInlineLevel,A.label=15;case 15:return o<i.length?(l=i[o],[4,this.renderStack(l)]):[3,18];case 16:A.sent(),A.label=17;case 17:return o++,[3,15];case 18:Q=0,c=C.inlineLevel,A.label=19;case 19:return Q<c.length?(l=c[Q],[4,this.renderNode(l)]):[3,22];case 20:A.sent(),A.label=21;case 21:return Q++,[3,19];case 22:a=0,g=C.zeroOrAutoZIndexOrTransformedOrOpacity,A.label=23;case 23:return a<g.length?(l=g[a],[4,this.renderStack(l)]):[3,26];case 24:A.sent(),A.label=25;case 25:return a++,[3,23];case 26:w=0,U=C.positiveZIndex,A.label=27;case 27:return w<U.length?(l=U[w],[4,this.renderStack(l)]):[3,30];case 28:A.sent(),A.label=29;case 29:return w++,[3,27];case 30:return[2]}})})},Ds.prototype.mask=function(A){this.ctx.beginPath(),this.ctx.moveTo(0,0),this.ctx.lineTo(this.canvas.width,0),this.ctx.lineTo(this.canvas.width,this.canvas.height),this.ctx.lineTo(0,this.canvas.height),this.ctx.lineTo(0,0),this.formatPath(A.slice(0).reverse()),this.ctx.closePath()},Ds.prototype.path=function(A){this.ctx.beginPath(),this.formatPath(A),this.ctx.closePath()},Ds.prototype.formatPath=function(A){var r=this;A.forEach(function(A,e){var t=$n(A)?A.start:A;0===e?r.ctx.moveTo(t.x,t.y):r.ctx.lineTo(t.x,t.y),$n(A)&&r.ctx.bezierCurveTo(A.startControl.x,A.startControl.y,A.endControl.x,A.endControl.y,A.end.x,A.end.y)})},Ds.prototype.renderRepeat=function(A,e,t,r){this.path(A),this.ctx.fillStyle=e,this.ctx.translate(t,r),this.ctx.fill(),this.ctx.translate(-t,-r)},Ds.prototype.resizeImage=function(A,e,t){if(A.width===e&&A.height===t)return A;var r=(null!==(r=this.canvas.ownerDocument)&&void 0!==r?r:document).createElement("canvas");return r.width=Math.max(1,e),r.height=Math.max(1,t),r.getContext("2d").drawImage(A,0,0,A.width,A.height,0,0,e,t),r},Ds.prototype.renderBackgroundImage=function(f){return a(this,void 0,void 0,function(){var h,e,d,t,r,B;return H(this,function(A){switch(A.label){case 0:h=f.styles.backgroundImage.length-1,e=function(e){var t,r,B,n,s,o,i,Q,c,a,g,w,U,l,C,u,F;return H(this,function(A){switch(A.label){case 0:if(0!==e.type)return[3,5];t=void 0,r=e.url,A.label=1;case 1:return A.trys.push([1,3,,4]),[4,d.context.cache.match(r)];case 2:return t=A.sent(),[3,4];case 3:return A.sent(),d.context.logger.error("Error loading background-image "+r),[3,4];case 4:return t&&(B=Cs(f,h,[t.width,t.height,t.width/t.height]),o=B[0],g=B[1],w=B[2],c=B[3],a=B[4],s=d.ctx.createPattern(d.resizeImage(t,c,a),"repeat"),d.renderRepeat(o,s,g,w)),[3,6];case 5:1===e.type?(F=Cs(f,h,[null,null,null]),o=F[0],g=F[1],w=F[2],c=F[3],a=F[4],C=Ee(e.angle,c,a),l=C[0],B=C[1],i=C[2],u=C[3],Q=C[4],(F=document.createElement("canvas")).width=c,F.height=a,C=F.getContext("2d"),n=C.createLinearGradient(B,u,i,Q),pe(e.stops,l).forEach(function(A){return n.addColorStop(A.stop,ie(A.color))}),C.fillStyle=n,C.fillRect(0,0,c,a),0<c&&0<a&&(s=d.ctx.createPattern(F,"repeat"),d.renderRepeat(o,s,g,w))):2===e.type&&(u=Cs(f,h,[null,null,null]),o=u[0],i=u[1],Q=u[2],c=u[3],a=u[4],l=0===e.position.length?[ge]:e.position,g=Ue(l[0],c),w=Ue(l[l.length-1],a),C=function(A,e,t,r,B){var n,s,o,i,Q=0,c=0;switch(A.size){case 0:0===A.shape?Q=c=Math.min(Math.abs(e),Math.abs(e-r),Math.abs(t),Math.abs(t-B)):1===A.shape&&(Q=Math.min(Math.abs(e),Math.abs(e-r)),c=Math.min(Math.abs(t),Math.abs(t-B)));break;case 2:0===A.shape?Q=c=Math.min(Ie(e,t),Ie(e,t-B),Ie(e-r,t),Ie(e-r,t-B)):1===A.shape&&(n=Math.min(Math.abs(t),Math.abs(t-B))/Math.min(Math.abs(e),Math.abs(e-r)),o=(s=ye(r,B,e,t,!0))[0],i=s[1],c=n*(Q=Ie(o-e,(i-t)/n)));break;case 1:0===A.shape?Q=c=Math.max(Math.abs(e),Math.abs(e-r),Math.abs(t),Math.abs(t-B)):1===A.shape&&(Q=Math.max(Math.abs(e),Math.abs(e-r)),c=Math.max(Math.abs(t),Math.abs(t-B)));break;case 3:0===A.shape?Q=c=Math.max(Ie(e,t),Ie(e,t-B),Ie(e-r,t),Ie(e-r,t-B)):1===A.shape&&(n=Math.max(Math.abs(t),Math.abs(t-B))/Math.max(Math.abs(e),Math.abs(e-r)),o=(s=ye(r,B,e,t,!1))[0],i=s[1],c=n*(Q=Ie(o-e,(i-t)/n)))}return Array.isArray(A.size)&&(Q=Ue(A.size[0],r),c=2===A.size.length?Ue(A.size[1],B):Q),[Q,c]}(e,g,w,c,a),F=C[0],u=C[1],0<F&&0<u&&(U=d.ctx.createRadialGradient(i+g,Q+w,0,i+g,Q+w,F),pe(e.stops,2*F).forEach(function(A){return U.addColorStop(A.stop,ie(A.color))}),d.path(o),d.ctx.fillStyle=U,F!==u?(l=f.bounds.left+.5*f.bounds.width,C=f.bounds.top+.5*f.bounds.height,F=1/(u=u/F),d.ctx.save(),d.ctx.translate(l,C),d.ctx.transform(1,0,0,u,0,0),d.ctx.translate(-l,-C),d.ctx.fillRect(i,F*(Q-C)+C,c,a*F),d.ctx.restore()):d.ctx.fill())),A.label=6;case 6:return h--,[2]}})},d=this,t=0,r=f.styles.backgroundImage.slice(0).reverse(),A.label=1;case 1:return t<r.length?(B=r[t],[5,e(B)]):[3,4];case 2:A.sent(),A.label=3;case 3:return t++,[3,1];case 4:return[2]}})})},Ds.prototype.renderSolidBorder=function(e,t,r){return a(this,void 0,void 0,function(){return H(this,function(A){return this.path(ws(r,t)),this.ctx.fillStyle=ie(e),this.ctx.fill(),[2]})})},Ds.prototype.renderDoubleBorder=function(t,r,B,n){return a(this,void 0,void 0,function(){var e;return H(this,function(A){switch(A.label){case 0:return r<3?[4,this.renderSolidBorder(t,B,n)]:[3,2];case 1:return A.sent(),[2];case 2:return e=function(A,e){switch(e){case 0:return Hs(A.topLeftBorderBox,A.topLeftBorderDoubleOuterBox,A.topRightBorderBox,A.topRightBorderDoubleOuterBox);case 1:return Hs(A.topRightBorderBox,A.topRightBorderDoubleOuterBox,A.bottomRightBorderBox,A.bottomRightBorderDoubleOuterBox);case 2:return Hs(A.bottomRightBorderBox,A.bottomRightBorderDoubleOuterBox,A.bottomLeftBorderBox,A.bottomLeftBorderDoubleOuterBox);default:return Hs(A.bottomLeftBorderBox,A.bottomLeftBorderDoubleOuterBox,A.topLeftBorderBox,A.topLeftBorderDoubleOuterBox)}}(n,B),this.path(e),this.ctx.fillStyle=ie(t),this.ctx.fill(),e=function(A,e){switch(e){case 0:return Hs(A.topLeftBorderDoubleInnerBox,A.topLeftPaddingBox,A.topRightBorderDoubleInnerBox,A.topRightPaddingBox);case 1:return Hs(A.topRightBorderDoubleInnerBox,A.topRightPaddingBox,A.bottomRightBorderDoubleInnerBox,A.bottomRightPaddingBox);case 2:return Hs(A.bottomRightBorderDoubleInnerBox,A.bottomRightPaddingBox,A.bottomLeftBorderDoubleInnerBox,A.bottomLeftPaddingBox);default:return Hs(A.bottomLeftBorderDoubleInnerBox,A.bottomLeftPaddingBox,A.topLeftBorderDoubleInnerBox,A.topLeftPaddingBox)}}(n,B),this.path(e),this.ctx.fill(),[2]}})})},Ds.prototype.renderNodeBackgroundAndBorders=function(c){return a(this,void 0,void 0,function(){var e,t,r,B,n,s,o,i,Q=this;return H(this,function(A){switch(A.label){case 0:return(this.applyEffects(c.getEffects(2)),e=c.container.styles,t=!oe(e.backgroundColor)||e.backgroundImage.length,r=[{style:e.borderTopStyle,color:e.borderTopColor,width:e.borderTopWidth},{style:e.borderRightStyle,color:e.borderRightColor,width:e.borderRightWidth},{style:e.borderBottomStyle,color:e.borderBottomColor,width:e.borderBottomWidth},{style:e.borderLeftStyle,color:e.borderLeftColor,width:e.borderLeftWidth}],B=Ms(Es(e.backgroundClip,0),c.curves),t||e.boxShadow.length)?(this.ctx.save(),this.path(B),this.ctx.clip(),oe(e.backgroundColor)||(this.ctx.fillStyle=ie(e.backgroundColor),this.ctx.fill()),[4,this.renderBackgroundImage(c.container)]):[3,2];case 1:A.sent(),this.ctx.restore(),e.boxShadow.slice(0).reverse().forEach(function(A){Q.ctx.save();var t,r,B,n,e=ts(c.curves),s=A.inset?0:1e4,o=(t=-s+(A.inset?1:-1)*A.spread.number,r=(A.inset?1:-1)*A.spread.number,B=A.spread.number*(A.inset?-2:2),n=A.spread.number*(A.inset?-2:2),e.map(function(A,e){switch(e){case 0:return A.add(t,r);case 1:return A.add(t+B,r);case 2:return A.add(t+B,r+n);case 3:return A.add(t,r+n)}return A}));A.inset?(Q.path(e),Q.ctx.clip(),Q.mask(o)):(Q.mask(e),Q.ctx.clip(),Q.path(o)),Q.ctx.shadowOffsetX=A.offsetX.number+s,Q.ctx.shadowOffsetY=A.offsetY.number,Q.ctx.shadowColor=ie(A.color),Q.ctx.shadowBlur=A.blur.number,Q.ctx.fillStyle=A.inset?ie(A.color):"rgba(0,0,0,1)",Q.ctx.fill(),Q.ctx.restore()}),A.label=2;case 2:s=n=0,o=r,A.label=3;case 3:return s<o.length?0!==(i=o[s]).style&&!oe(i.color)&&0<i.width?2!==i.style?[3,5]:[4,this.renderDashedDottedBorder(i.color,i.width,n,c.curves,2)]:[3,11]:[3,13];case 4:return A.sent(),[3,11];case 5:return 3!==i.style?[3,7]:[4,this.renderDashedDottedBorder(i.color,i.width,n,c.curves,3)];case 6:return A.sent(),[3,11];case 7:return 4!==i.style?[3,9]:[4,this.renderDoubleBorder(i.color,i.width,n,c.curves)];case 8:return A.sent(),[3,11];case 9:return[4,this.renderSolidBorder(i.color,n,c.curves)];case 10:A.sent(),A.label=11;case 11:n++,A.label=12;case 12:return s++,[3,3];case 13:return[2]}})})},Ds.prototype.renderDashedDottedBorder=function(g,w,U,l,C){return a(this,void 0,void 0,function(){var e,t,r,B,n,s,o,i,Q,c,a;return H(this,function(A){return this.ctx.save(),Q=function(A,e){switch(e){case 0:return fs(A.topLeftBorderStroke,A.topRightBorderStroke);case 1:return fs(A.topRightBorderStroke,A.bottomRightBorderStroke);case 2:return fs(A.bottomRightBorderStroke,A.bottomLeftBorderStroke);default:return fs(A.bottomLeftBorderStroke,A.topLeftBorderStroke)}}(l,U),e=ws(l,U),2===C&&(this.path(e),this.ctx.clip()),s=$n(e[0])?(t=e[0].start.x,e[0].start.y):(t=e[0].x,e[0].y),o=$n(e[1])?(r=e[1].end.x,e[1].end.y):(r=e[1].x,e[1].y),B=0===U||2===U?Math.abs(t-r):Math.abs(s-o),this.ctx.beginPath(),3===C?this.formatPath(Q):this.formatPath(e.slice(0,2)),n=w<3?3*w:2*w,s=w<3?2*w:w,3===C&&(s=n=w),o=!0,B<=2*n?o=!1:B<=2*n+s?(n*=i=B/(2*n+s),s*=i):(Q=Math.floor((B+s)/(n+s)),i=(B-Q*n)/(Q-1),s=(Q=(B-(Q+1)*n)/Q)<=0||Math.abs(s-i)<Math.abs(s-Q)?i:Q),o&&(3===C?this.ctx.setLineDash([0,n+s]):this.ctx.setLineDash([n,s])),3===C?(this.ctx.lineCap="round",this.ctx.lineWidth=w):this.ctx.lineWidth=2*w+1.1,this.ctx.strokeStyle=ie(g),this.ctx.stroke(),this.ctx.setLineDash([]),2===C&&($n(e[0])&&(c=e[3],a=e[0],this.ctx.beginPath(),this.formatPath([new Zn(c.end.x,c.end.y),new Zn(a.start.x,a.start.y)]),this.ctx.stroke()),$n(e[1])&&(c=e[1],a=e[2],this.ctx.beginPath(),this.formatPath([new Zn(c.end.x,c.end.y),new Zn(a.start.x,a.start.y)]),this.ctx.stroke())),this.ctx.restore(),[2]})})},Ds.prototype.render=function(B){return a(this,void 0,void 0,function(){return H(this,function(A){switch(A.label){case 0:return this.options.backgroundColor&&(this.ctx.fillStyle=ie(this.options.backgroundColor),this.ctx.fillRect(this.options.x,this.options.y,this.options.width,this.options.height)),t=new as(e=B,null),r=new cs(t),hs(t,r,r,e=[]),ds(t.container,e),[4,this.renderStack(r)];case 1:return A.sent(),this.applyEffects([]),[2,this.canvas]}var e,t,r})})},Ds);function Ds(A,e){A=Ls.call(this,A,e)||this;return A._activeEffects=[],A.canvas=e.canvas||document.createElement("canvas"),A.ctx=A.canvas.getContext("2d"),e.canvas||(A.canvas.width=Math.floor(e.width*e.scale),A.canvas.height=Math.floor(e.height*e.scale),A.canvas.style.width=e.width+"px",A.canvas.style.height=e.height+"px"),A.fontMetrics=new Ks(document),A.ctx.scale(A.options.scale,A.options.scale),A.ctx.translate(-e.x,-e.y),A.ctx.textBaseline="bottom",A._activeEffects=[],A.context.logger.debug("Canvas renderer initialized ("+e.width+"x"+e.height+") with scale "+e.scale),A}var vs,xs=function(A){return A instanceof LB||(A instanceof yB||A instanceof pB&&A.type!==dB&&A.type!==hB)},Ms=function(A,e){switch(A){case 0:return ts(e);case 2:return[e.topLeftContentBox,e.topRightContentBox,e.bottomRightContentBox,e.bottomLeftContentBox];default:return rs(e)}},Ss=function(A){switch(A){case 1:return"center";case 2:return"right";default:return"left"}},Ts=["-apple-system","system-ui"],Gs=function(A){return/iPhone OS 15_(0|1)/.test(window.navigator.userAgent)?A.filter(function(A){return-1===Ts.indexOf(A)}):A},Os=(A(Vs,vs=he),Vs.prototype.render=function(t){return a(this,void 0,void 0,function(){var e;return H(this,function(A){switch(A.label){case 0:return e=Nr(this.options.width*this.options.scale,this.options.height*this.options.scale,this.options.scale,this.options.scale,t),[4,ks(e)];case 1:return e=A.sent(),this.options.backgroundColor&&(this.ctx.fillStyle=ie(this.options.backgroundColor),this.ctx.fillRect(0,0,this.options.width*this.options.scale,this.options.height*this.options.scale)),this.ctx.drawImage(e,-this.options.x*this.options.scale,-this.options.y*this.options.scale),[2,this.canvas]}})})},Vs);function Vs(A,e){A=vs.call(this,A,e)||this;return A.canvas=e.canvas||document.createElement("canvas"),A.ctx=A.canvas.getContext("2d"),A.options=e,A.canvas.width=Math.floor(e.width*e.scale),A.canvas.height=Math.floor(e.height*e.scale),A.canvas.style.width=e.width+"px",A.canvas.style.height=e.height+"px",A.ctx.scale(A.options.scale,A.options.scale),A.ctx.translate(-e.x,-e.y),A.context.logger.debug("EXPERIMENTAL ForeignObject renderer initialized ("+e.width+"x"+e.height+" at "+e.x+","+e.y+") with scale "+e.scale),A}var ks=function(r){return new Promise(function(A,e){var t=new Image;t.onload=function(){A(t)},t.onerror=e,t.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent((new XMLSerializer).serializeToString(r))})},Rs=(Ns.prototype.debug=function(){for(var A=[],e=0;e<arguments.length;e++)A[e]=arguments[e];this.enabled&&("undefined"!=typeof window&&window.console&&"function"==typeof console.debug?console.debug.apply(console,t([this.id,this.getTime()+"ms"],A)):this.info.apply(this,A))},Ns.prototype.getTime=function(){return Date.now()-this.start},Ns.prototype.info=function(){for(var A=[],e=0;e<arguments.length;e++)A[e]=arguments[e];this.enabled&&"undefined"!=typeof window&&window.console&&"function"==typeof console.info&&console.info.apply(console,t([this.id,this.getTime()+"ms"],A))},Ns.prototype.warn=function(){for(var A=[],e=0;e<arguments.length;e++)A[e]=arguments[e];this.enabled&&("undefined"!=typeof window&&window.console&&"function"==typeof console.warn?console.warn.apply(console,t([this.id,this.getTime()+"ms"],A)):this.info.apply(this,A))},Ns.prototype.error=function(){for(var A=[],e=0;e<arguments.length;e++)A[e]=arguments[e];this.enabled&&("undefined"!=typeof window&&window.console&&"function"==typeof console.error?console.error.apply(console,t([this.id,this.getTime()+"ms"],A)):this.info.apply(this,A))},Ns.instances={},Ns);function Ns(A){var e=A.id,A=A.enabled;this.id=e,this.enabled=A,this.start=Date.now()}var Ps=(Xs.instanceCount=1,Xs);function Xs(A,e){this.windowBounds=e,this.instanceName="#"+Xs.instanceCount++,this.logger=new Rs({id:this.instanceName,enabled:A.logging}),this.cache=null!==(e=A.cache)&&void 0!==e?e:new On(this,A)}"undefined"!=typeof window&&Tn.setContext(window);var Js=function(u,F){return a(void 0,void 0,void 0,function(){var e,t,r,B,n,s,o,i,Q,c,a,g,w,U,l,C;return H(this,function(A){switch(A.label){case 0:if(!u||"object"!=typeof u)return[2,Promise.reject("Invalid element provided as first argument")];if(!(e=u.ownerDocument))throw new Error("Element is not attached to a Document");if(!(t=e.defaultView))throw new Error("Document is not attached to a Window");return w={allowTaint:null!==(U=F.allowTaint)&&void 0!==U&&U,imageTimeout:null!==(c=F.imageTimeout)&&void 0!==c?c:15e3,proxy:F.proxy,useCORS:null!==(a=F.useCORS)&&void 0!==a&&a},U=h({logging:null===(g=F.logging)||void 0===g||g,cache:F.cache},w),c={windowWidth:null!==(c=F.windowWidth)&&void 0!==c?c:t.innerWidth,windowHeight:null!==(a=F.windowHeight)&&void 0!==a?a:t.innerHeight,scrollX:null!==(g=F.scrollX)&&void 0!==g?g:t.pageXOffset,scrollY:null!==(w=F.scrollY)&&void 0!==w?w:t.pageYOffset},a=new d(c.scrollX,c.scrollY,c.windowWidth,c.windowHeight),g=new Ps(U,a),c=null!==(w=F.foreignObjectRendering)&&void 0!==w&&w,w={allowTaint:null!==(U=F.allowTaint)&&void 0!==U&&U,onclone:F.onclone,ignoreElements:F.ignoreElements,inlineImages:c,copyStyles:c},g.logger.debug("Starting document clone with size "+a.width+"x"+a.height+" scrolled to "+-a.left+","+-a.top),U=new dn(g,u,w),(w=U.clonedReferenceElement)?[4,U.toIFrame(e,a)]:[2,Promise.reject("Unable to find element in cloned iframe")];case 1:return(r=A.sent(),l=jB(w)||"HTML"===w.tagName?function(A){var e=A.body,t=A.documentElement;if(!e||!t)throw new Error("Unable to get document size");A=Math.max(Math.max(e.scrollWidth,t.scrollWidth),Math.max(e.offsetWidth,t.offsetWidth),Math.max(e.clientWidth,t.clientWidth)),t=Math.max(Math.max(e.scrollHeight,t.scrollHeight),Math.max(e.offsetHeight,t.offsetHeight),Math.max(e.clientHeight,t.clientHeight));return new d(0,0,A,t)}(w.ownerDocument):f(g,w),B=l.width,n=l.height,s=l.left,o=l.top,i=Ys(g,w,F.backgroundColor),l={canvas:F.canvas,backgroundColor:i,scale:null!==(l=null!==(l=F.scale)&&void 0!==l?l:t.devicePixelRatio)&&void 0!==l?l:1,x:(null!==(l=F.x)&&void 0!==l?l:0)+s,y:(null!==(l=F.y)&&void 0!==l?l:0)+o,width:null!==(l=F.width)&&void 0!==l?l:Math.ceil(B),height:null!==(l=F.height)&&void 0!==l?l:Math.ceil(n)},c)?(g.logger.debug("Document cloned, using foreign object rendering"),[4,new Os(g,l).render(w)]):[3,3];case 2:return Q=A.sent(),[3,5];case 3:return g.logger.debug("Document cloned, element located at "+s+","+o+" with size "+B+"x"+n+" using computed rendering"),g.logger.debug("Starting DOM parsing"),C=kB(g,w),i===C.styles.backgroundColor&&(C.styles.backgroundColor=Le.TRANSPARENT),g.logger.debug("Starting renderer for element at "+l.x+","+l.y+" with size "+l.width+"x"+l.height),[4,new bs(g,l).render(C)];case 4:Q=A.sent(),A.label=5;case 5:return null!==(C=F.removeContainer)&&void 0!==C&&!C||dn.destroy(r)||g.logger.error("Cannot detach cloned iframe as it is not in the DOM anymore"),g.logger.debug("Finished rendering"),[2,Q]}})})},Ys=function(A,e,t){var r=e.ownerDocument,B=r.documentElement?fe(A,getComputedStyle(r.documentElement).backgroundColor):Le.TRANSPARENT,n=r.body?fe(A,getComputedStyle(r.body).backgroundColor):Le.TRANSPARENT,t="string"==typeof t?fe(A,t):null===t?Le.TRANSPARENT:4294967295;return e===r.documentElement?oe(B)?oe(n)?t:n:B:t};return function(A,e){return Js(A,e=void 0===e?{}:e)}});
/*! For license information please see tesseract.min.js.LICENSE.txt */
!function(t,r){"object"==typeof exports&&"object"==typeof module?module.exports=r():"function"==typeof define&&define.amd?define([],r):"object"==typeof exports?exports.Tesseract=r():t.Tesseract=r()}(self,(()=>(()=>{var t={30:(t,r,e)=>{function n(t){return n="function"==typeof Symbol&&"symbol"==typeof Symbol.iterator?function(t){return typeof t}:function(t){return t&&"function"==typeof Symbol&&t.constructor===Symbol&&t!==Symbol.prototype?"symbol":typeof t},n(t)}var o=function(t){"use strict";var r,e=Object.prototype,o=e.hasOwnProperty,i=Object.defineProperty||function(t,r,e){t[r]=e.value},a="function"==typeof Symbol?Symbol:{},c=a.iterator||"@@iterator",u=a.asyncIterator||"@@asyncIterator",f=a.toStringTag||"@@toStringTag";function s(t,r,e){return Object.defineProperty(t,r,{value:e,enumerable:!0,configurable:!0,writable:!0}),t[r]}try{s({},"")}catch(t){s=function(t,r,e){return t[r]=e}}function l(t,r,e,n){var o=r&&r.prototype instanceof m?r:m,a=Object.create(o.prototype),c=new N(n||[]);return i(a,"_invoke",{value:P(t,e,c)}),a}function h(t,r,e){try{return{type:"normal",arg:t.call(r,e)}}catch(t){return{type:"throw",arg:t}}}t.wrap=l;var p="suspendedStart",y="suspendedYield",v="executing",d="completed",g={};function m(){}function b(){}function w(){}var L={};s(L,c,(function(){return this}));var x=Object.getPrototypeOf,E=x&&x(x(A([])));E&&E!==e&&o.call(E,c)&&(L=E);var O=w.prototype=m.prototype=Object.create(L);function S(t){["next","throw","return"].forEach((function(r){s(t,r,(function(t){return this._invoke(r,t)}))}))}function j(t,r){function e(i,a,c,u){var f=h(t[i],t,a);if("throw"!==f.type){var s=f.arg,l=s.value;return l&&"object"===n(l)&&o.call(l,"__await")?r.resolve(l.__await).then((function(t){e("next",t,c,u)}),(function(t){e("throw",t,c,u)})):r.resolve(l).then((function(t){s.value=t,c(s)}),(function(t){return e("throw",t,c,u)}))}u(f.arg)}var a;i(this,"_invoke",{value:function(t,n){function o(){return new r((function(r,o){e(t,n,r,o)}))}return a=a?a.then(o,o):o()}})}function P(t,r,e){var n=p;return function(o,i){if(n===v)throw new Error("Generator is already running");if(n===d){if("throw"===o)throw i;return G()}for(e.method=o,e.arg=i;;){var a=e.delegate;if(a){var c=_(a,e);if(c){if(c===g)continue;return c}}if("next"===e.method)e.sent=e._sent=e.arg;else if("throw"===e.method){if(n===p)throw n=d,e.arg;e.dispatchException(e.arg)}else"return"===e.method&&e.abrupt("return",e.arg);n=v;var u=h(t,r,e);if("normal"===u.type){if(n=e.done?d:y,u.arg===g)continue;return{value:u.arg,done:e.done}}"throw"===u.type&&(n=d,e.method="throw",e.arg=u.arg)}}}function _(t,e){var n=e.method,o=t.iterator[n];if(o===r)return e.delegate=null,"throw"===n&&t.iterator.return&&(e.method="return",e.arg=r,_(t,e),"throw"===e.method)||"return"!==n&&(e.method="throw",e.arg=new TypeError("The iterator does not provide a '"+n+"' method")),g;var i=h(o,t.iterator,e.arg);if("throw"===i.type)return e.method="throw",e.arg=i.arg,e.delegate=null,g;var a=i.arg;return a?a.done?(e[t.resultName]=a.value,e.next=t.nextLoc,"return"!==e.method&&(e.method="next",e.arg=r),e.delegate=null,g):a:(e.method="throw",e.arg=new TypeError("iterator result is not an object"),e.delegate=null,g)}function k(t){var r={tryLoc:t[0]};1 in t&&(r.catchLoc=t[1]),2 in t&&(r.finallyLoc=t[2],r.afterLoc=t[3]),this.tryEntries.push(r)}function T(t){var r=t.completion||{};r.type="normal",delete r.arg,t.completion=r}function N(t){this.tryEntries=[{tryLoc:"root"}],t.forEach(k,this),this.reset(!0)}function A(t){if(t){var e=t[c];if(e)return e.call(t);if("function"==typeof t.next)return t;if(!isNaN(t.length)){var n=-1,i=function e(){for(;++n<t.length;)if(o.call(t,n))return e.value=t[n],e.done=!1,e;return e.value=r,e.done=!0,e};return i.next=i}}return{next:G}}function G(){return{value:r,done:!0}}return b.prototype=w,i(O,"constructor",{value:w,configurable:!0}),i(w,"constructor",{value:b,configurable:!0}),b.displayName=s(w,f,"GeneratorFunction"),t.isGeneratorFunction=function(t){var r="function"==typeof t&&t.constructor;return!!r&&(r===b||"GeneratorFunction"===(r.displayName||r.name))},t.mark=function(t){return Object.setPrototypeOf?Object.setPrototypeOf(t,w):(t.__proto__=w,s(t,f,"GeneratorFunction")),t.prototype=Object.create(O),t},t.awrap=function(t){return{__await:t}},S(j.prototype),s(j.prototype,u,(function(){return this})),t.AsyncIterator=j,t.async=function(r,e,n,o,i){void 0===i&&(i=Promise);var a=new j(l(r,e,n,o),i);return t.isGeneratorFunction(e)?a:a.next().then((function(t){return t.done?t.value:a.next()}))},S(O),s(O,f,"Generator"),s(O,c,(function(){return this})),s(O,"toString",(function(){return"[object Generator]"})),t.keys=function(t){var r=Object(t),e=[];for(var n in r)e.push(n);return e.reverse(),function t(){for(;e.length;){var n=e.pop();if(n in r)return t.value=n,t.done=!1,t}return t.done=!0,t}},t.values=A,N.prototype={constructor:N,reset:function(t){if(this.prev=0,this.next=0,this.sent=this._sent=r,this.done=!1,this.delegate=null,this.method="next",this.arg=r,this.tryEntries.forEach(T),!t)for(var e in this)"t"===e.charAt(0)&&o.call(this,e)&&!isNaN(+e.slice(1))&&(this[e]=r)},stop:function(){this.done=!0;var t=this.tryEntries[0].completion;if("throw"===t.type)throw t.arg;return this.rval},dispatchException:function(t){if(this.done)throw t;var e=this;function n(n,o){return c.type="throw",c.arg=t,e.next=n,o&&(e.method="next",e.arg=r),!!o}for(var i=this.tryEntries.length-1;i>=0;--i){var a=this.tryEntries[i],c=a.completion;if("root"===a.tryLoc)return n("end");if(a.tryLoc<=this.prev){var u=o.call(a,"catchLoc"),f=o.call(a,"finallyLoc");if(u&&f){if(this.prev<a.catchLoc)return n(a.catchLoc,!0);if(this.prev<a.finallyLoc)return n(a.finallyLoc)}else if(u){if(this.prev<a.catchLoc)return n(a.catchLoc,!0)}else{if(!f)throw new Error("try statement without catch or finally");if(this.prev<a.finallyLoc)return n(a.finallyLoc)}}}},abrupt:function(t,r){for(var e=this.tryEntries.length-1;e>=0;--e){var n=this.tryEntries[e];if(n.tryLoc<=this.prev&&o.call(n,"finallyLoc")&&this.prev<n.finallyLoc){var i=n;break}}i&&("break"===t||"continue"===t)&&i.tryLoc<=r&&r<=i.finallyLoc&&(i=null);var a=i?i.completion:{};return a.type=t,a.arg=r,i?(this.method="next",this.next=i.finallyLoc,g):this.complete(a)},complete:function(t,r){if("throw"===t.type)throw t.arg;return"break"===t.type||"continue"===t.type?this.next=t.arg:"return"===t.type?(this.rval=this.arg=t.arg,this.method="return",this.next="end"):"normal"===t.type&&r&&(this.next=r),g},finish:function(t){for(var r=this.tryEntries.length-1;r>=0;--r){var e=this.tryEntries[r];if(e.finallyLoc===t)return this.complete(e.completion,e.afterLoc),T(e),g}},catch:function(t){for(var r=this.tryEntries.length-1;r>=0;--r){var e=this.tryEntries[r];if(e.tryLoc===t){var n=e.completion;if("throw"===n.type){var o=n.arg;T(e)}return o}}throw new Error("illegal catch attempt")},delegateYield:function(t,e,n){return this.delegate={iterator:A(t),resultName:e,nextLoc:n},"next"===this.method&&(this.arg=r),g}},t}("object"===n(t=e.nmd(t))?t.exports:{});try{regeneratorRuntime=o}catch(t){"object"===("undefined"==typeof globalThis?"undefined":n(globalThis))?globalThis.regeneratorRuntime=o:Function("r","regeneratorRuntime = r")(o)}},35:(t,r,e)=>{"use strict";function n(t){return n="function"==typeof Symbol&&"symbol"==typeof Symbol.iterator?function(t){return typeof t}:function(t){return t&&"function"==typeof Symbol&&t.constructor===Symbol&&t!==Symbol.prototype?"symbol":typeof t},n(t)}function o(t,r){var e=Object.keys(t);if(Object.getOwnPropertySymbols){var n=Object.getOwnPropertySymbols(t);r&&(n=n.filter((function(r){return Object.getOwnPropertyDescriptor(t,r).enumerable}))),e.push.apply(e,n)}return e}function i(t,r,e){return(r=function(t){var r=function(t){if("object"!=n(t)||!t)return t;var r=t[Symbol.toPrimitive];if(void 0!==r){var e=r.call(t,"string");if("object"!=n(e))return e;throw new TypeError("@@toPrimitive must return a primitive value.")}return String(t)}(t);return"symbol"==n(r)?r:r+""}(r))in t?Object.defineProperty(t,r,{value:e,enumerable:!0,configurable:!0,writable:!0}):t[r]=e,t}var a="browser"===e(938)("type")?function(t){return new URL(t,window.location.href).href}:function(t){return t};t.exports=function(t){var r=function(t){for(var r=1;r<arguments.length;r++){var e=null!=arguments[r]?arguments[r]:{};r%2?o(Object(e),!0).forEach((function(r){i(t,r,e[r])})):Object.getOwnPropertyDescriptors?Object.defineProperties(t,Object.getOwnPropertyDescriptors(e)):o(Object(e)).forEach((function(r){Object.defineProperty(t,r,Object.getOwnPropertyDescriptor(e,r))}))}return t}({},t);return["corePath","workerPath","langPath"].forEach((function(e){t[e]&&(r[e]=a(r[e]))})),r}},65:function(t,r){"use strict";var e=this,n=!1;r.logging=n,r.setLogging=function(t){n=t},r.log=function(){for(var t=arguments.length,r=new Array(t),o=0;o<t;o++)r[o]=arguments[o];return n?console.log.apply(e,r):null}},70:t=>{"use strict";t.exports=function(t,r){return"".concat(t,"-").concat(r,"-").concat(Math.random().toString(16).slice(3,8))}},130:t=>{"use strict";function r(t){return r="function"==typeof Symbol&&"symbol"==typeof Symbol.iterator?function(t){return typeof t}:function(t){return t&&"function"==typeof Symbol&&t.constructor===Symbol&&t!==Symbol.prototype?"symbol":typeof t},r(t)}function e(){e=function(){return n};var t,n={},o=Object.prototype,i=o.hasOwnProperty,a=Object.defineProperty||function(t,r,e){t[r]=e.value},c="function"==typeof Symbol?Symbol:{},u=c.iterator||"@@iterator",f=c.asyncIterator||"@@asyncIterator",s=c.toStringTag||"@@toStringTag";function l(t,r,e){return Object.defineProperty(t,r,{value:e,enumerable:!0,configurable:!0,writable:!0}),t[r]}try{l({},"")}catch(t){l=function(t,r,e){return t[r]=e}}function h(t,r,e,n){var o=r&&r.prototype instanceof b?r:b,i=Object.create(o.prototype),c=new A(n||[]);return a(i,"_invoke",{value:_(t,e,c)}),i}function p(t,r,e){try{return{type:"normal",arg:t.call(r,e)}}catch(t){return{type:"throw",arg:t}}}n.wrap=h;var y="suspendedStart",v="suspendedYield",d="executing",g="completed",m={};function b(){}function w(){}function L(){}var x={};l(x,u,(function(){return this}));var E=Object.getPrototypeOf,O=E&&E(E(G([])));O&&O!==o&&i.call(O,u)&&(x=O);var S=L.prototype=b.prototype=Object.create(x);function j(t){["next","throw","return"].forEach((function(r){l(t,r,(function(t){return this._invoke(r,t)}))}))}function P(t,e){function n(o,a,c,u){var f=p(t[o],t,a);if("throw"!==f.type){var s=f.arg,l=s.value;return l&&"object"==r(l)&&i.call(l,"__await")?e.resolve(l.__await).then((function(t){n("next",t,c,u)}),(function(t){n("throw",t,c,u)})):e.resolve(l).then((function(t){s.value=t,c(s)}),(function(t){return n("throw",t,c,u)}))}u(f.arg)}var o;a(this,"_invoke",{value:function(t,r){function i(){return new e((function(e,o){n(t,r,e,o)}))}return o=o?o.then(i,i):i()}})}function _(r,e,n){var o=y;return function(i,a){if(o===d)throw Error("Generator is already running");if(o===g){if("throw"===i)throw a;return{value:t,done:!0}}for(n.method=i,n.arg=a;;){var c=n.delegate;if(c){var u=k(c,n);if(u){if(u===m)continue;return u}}if("next"===n.method)n.sent=n._sent=n.arg;else if("throw"===n.method){if(o===y)throw o=g,n.arg;n.dispatchException(n.arg)}else"return"===n.method&&n.abrupt("return",n.arg);o=d;var f=p(r,e,n);if("normal"===f.type){if(o=n.done?g:v,f.arg===m)continue;return{value:f.arg,done:n.done}}"throw"===f.type&&(o=g,n.method="throw",n.arg=f.arg)}}}function k(r,e){var n=e.method,o=r.iterator[n];if(o===t)return e.delegate=null,"throw"===n&&r.iterator.return&&(e.method="return",e.arg=t,k(r,e),"throw"===e.method)||"return"!==n&&(e.method="throw",e.arg=new TypeError("The iterator does not provide a '"+n+"' method")),m;var i=p(o,r.iterator,e.arg);if("throw"===i.type)return e.method="throw",e.arg=i.arg,e.delegate=null,m;var a=i.arg;return a?a.done?(e[r.resultName]=a.value,e.next=r.nextLoc,"return"!==e.method&&(e.method="next",e.arg=t),e.delegate=null,m):a:(e.method="throw",e.arg=new TypeError("iterator result is not an object"),e.delegate=null,m)}function T(t){var r={tryLoc:t[0]};1 in t&&(r.catchLoc=t[1]),2 in t&&(r.finallyLoc=t[2],r.afterLoc=t[3]),this.tryEntries.push(r)}function N(t){var r=t.completion||{};r.type="normal",delete r.arg,t.completion=r}function A(t){this.tryEntries=[{tryLoc:"root"}],t.forEach(T,this),this.reset(!0)}function G(e){if(e||""===e){var n=e[u];if(n)return n.call(e);if("function"==typeof e.next)return e;if(!isNaN(e.length)){var o=-1,a=function r(){for(;++o<e.length;)if(i.call(e,o))return r.value=e[o],r.done=!1,r;return r.value=t,r.done=!0,r};return a.next=a}}throw new TypeError(r(e)+" is not iterable")}return w.prototype=L,a(S,"constructor",{value:L,configurable:!0}),a(L,"constructor",{value:w,configurable:!0}),w.displayName=l(L,s,"GeneratorFunction"),n.isGeneratorFunction=function(t){var r="function"==typeof t&&t.constructor;return!!r&&(r===w||"GeneratorFunction"===(r.displayName||r.name))},n.mark=function(t){return Object.setPrototypeOf?Object.setPrototypeOf(t,L):(t.__proto__=L,l(t,s,"GeneratorFunction")),t.prototype=Object.create(S),t},n.awrap=function(t){return{__await:t}},j(P.prototype),l(P.prototype,f,(function(){return this})),n.AsyncIterator=P,n.async=function(t,r,e,o,i){void 0===i&&(i=Promise);var a=new P(h(t,r,e,o),i);return n.isGeneratorFunction(r)?a:a.next().then((function(t){return t.done?t.value:a.next()}))},j(S),l(S,s,"Generator"),l(S,u,(function(){return this})),l(S,"toString",(function(){return"[object Generator]"})),n.keys=function(t){var r=Object(t),e=[];for(var n in r)e.push(n);return e.reverse(),function t(){for(;e.length;){var n=e.pop();if(n in r)return t.value=n,t.done=!1,t}return t.done=!0,t}},n.values=G,A.prototype={constructor:A,reset:function(r){if(this.prev=0,this.next=0,this.sent=this._sent=t,this.done=!1,this.delegate=null,this.method="next",this.arg=t,this.tryEntries.forEach(N),!r)for(var e in this)"t"===e.charAt(0)&&i.call(this,e)&&!isNaN(+e.slice(1))&&(this[e]=t)},stop:function(){this.done=!0;var t=this.tryEntries[0].completion;if("throw"===t.type)throw t.arg;return this.rval},dispatchException:function(r){if(this.done)throw r;var e=this;function n(n,o){return c.type="throw",c.arg=r,e.next=n,o&&(e.method="next",e.arg=t),!!o}for(var o=this.tryEntries.length-1;o>=0;--o){var a=this.tryEntries[o],c=a.completion;if("root"===a.tryLoc)return n("end");if(a.tryLoc<=this.prev){var u=i.call(a,"catchLoc"),f=i.call(a,"finallyLoc");if(u&&f){if(this.prev<a.catchLoc)return n(a.catchLoc,!0);if(this.prev<a.finallyLoc)return n(a.finallyLoc)}else if(u){if(this.prev<a.catchLoc)return n(a.catchLoc,!0)}else{if(!f)throw Error("try statement without catch or finally");if(this.prev<a.finallyLoc)return n(a.finallyLoc)}}}},abrupt:function(t,r){for(var e=this.tryEntries.length-1;e>=0;--e){var n=this.tryEntries[e];if(n.tryLoc<=this.prev&&i.call(n,"finallyLoc")&&this.prev<n.finallyLoc){var o=n;break}}o&&("break"===t||"continue"===t)&&o.tryLoc<=r&&r<=o.finallyLoc&&(o=null);var a=o?o.completion:{};return a.type=t,a.arg=r,o?(this.method="next",this.next=o.finallyLoc,m):this.complete(a)},complete:function(t,r){if("throw"===t.type)throw t.arg;return"break"===t.type||"continue"===t.type?this.next=t.arg:"return"===t.type?(this.rval=this.arg=t.arg,this.method="return",this.next="end"):"normal"===t.type&&r&&(this.next=r),m},finish:function(t){for(var r=this.tryEntries.length-1;r>=0;--r){var e=this.tryEntries[r];if(e.finallyLoc===t)return this.complete(e.completion,e.afterLoc),N(e),m}},catch:function(t){for(var r=this.tryEntries.length-1;r>=0;--r){var e=this.tryEntries[r];if(e.tryLoc===t){var n=e.completion;if("throw"===n.type){var o=n.arg;N(e)}return o}}throw Error("illegal catch attempt")},delegateYield:function(r,e,n){return this.delegate={iterator:G(r),resultName:e,nextLoc:n},"next"===this.method&&(this.arg=t),m}},n}function n(t,r,e,n,o,i,a){try{var c=t[i](a),u=c.value}catch(t){return void e(t)}c.done?r(u):Promise.resolve(u).then(n,o)}function o(t){return function(){var r=this,e=arguments;return new Promise((function(o,i){var a=t.apply(r,e);function c(t){n(a,o,i,c,u,"next",t)}function u(t){n(a,o,i,c,u,"throw",t)}c(void 0)}))}}var i=function(t){return new Promise((function(r,e){var n=new FileReader;n.onload=function(){r(n.result)},n.onerror=function(t){var r=t.target.error.code;e(Error("File could not be read! Code=".concat(r)))},n.readAsArrayBuffer(t)}))},a=function(){var t=o(e().mark((function t(r){var n,c,u;return e().wrap((function(t){for(;;)switch(t.prev=t.next){case 0:if(n=r,void 0!==r){t.next=3;break}return t.abrupt("return","undefined");case 3:if("string"!=typeof r){t.next=16;break}if(!/data:image\/([a-zA-Z]*);base64,([^"]*)/.test(r)){t.next=8;break}n=atob(r.split(",")[1]).split("").map((function(t){return t.charCodeAt(0)})),t.next=14;break;case 8:return t.next=10,fetch(r);case 10:return c=t.sent,t.next=13,c.arrayBuffer();case 13:n=t.sent;case 14:t.next=43;break;case 16:if(!("undefined"!=typeof HTMLElement&&r instanceof HTMLElement)){t.next=30;break}if("IMG"!==r.tagName){t.next=21;break}return t.next=20,a(r.src);case 20:n=t.sent;case 21:if("VIDEO"!==r.tagName){t.next=25;break}return t.next=24,a(r.poster);case 24:n=t.sent;case 25:if("CANVAS"!==r.tagName){t.next=28;break}return t.next=28,new Promise((function(t){r.toBlob(function(){var r=o(e().mark((function r(o){return e().wrap((function(r){for(;;)switch(r.prev=r.next){case 0:return r.next=2,i(o);case 2:n=r.sent,t();case 4:case"end":return r.stop()}}),r)})));return function(t){return r.apply(this,arguments)}}())}));case 28:t.next=43;break;case 30:if(!("undefined"!=typeof OffscreenCanvas&&r instanceof OffscreenCanvas)){t.next=39;break}return t.next=33,r.convertToBlob();case 33:return u=t.sent,t.next=36,i(u);case 36:n=t.sent,t.next=43;break;case 39:if(!(r instanceof File||r instanceof Blob)){t.next=43;break}return t.next=42,i(r);case 42:n=t.sent;case 43:return t.abrupt("return",new Uint8Array(n));case 44:case"end":return t.stop()}}),t)})));return function(r){return t.apply(this,arguments)}}();t.exports=a},192:t=>{"use strict";t.exports={AFR:"afr",AMH:"amh",ARA:"ara",ASM:"asm",AZE:"aze",AZE_CYRL:"aze_cyrl",BEL:"bel",BEN:"ben",BOD:"bod",BOS:"bos",BUL:"bul",CAT:"cat",CEB:"ceb",CES:"ces",CHI_SIM:"chi_sim",CHI_TRA:"chi_tra",CHR:"chr",CYM:"cym",DAN:"dan",DEU:"deu",DZO:"dzo",ELL:"ell",ENG:"eng",ENM:"enm",EPO:"epo",EST:"est",EUS:"eus",FAS:"fas",FIN:"fin",FRA:"fra",FRK:"frk",FRM:"frm",GLE:"gle",GLG:"glg",GRC:"grc",GUJ:"guj",HAT:"hat",HEB:"heb",HIN:"hin",HRV:"hrv",HUN:"hun",IKU:"iku",IND:"ind",ISL:"isl",ITA:"ita",ITA_OLD:"ita_old",JAV:"jav",JPN:"jpn",KAN:"kan",KAT:"kat",KAT_OLD:"kat_old",KAZ:"kaz",KHM:"khm",KIR:"kir",KOR:"kor",KUR:"kur",LAO:"lao",LAT:"lat",LAV:"lav",LIT:"lit",MAL:"mal",MAR:"mar",MKD:"mkd",MLT:"mlt",MSA:"msa",MYA:"mya",NEP:"nep",NLD:"nld",NOR:"nor",ORI:"ori",PAN:"pan",POL:"pol",POR:"por",PUS:"pus",RON:"ron",RUS:"rus",SAN:"san",SIN:"sin",SLK:"slk",SLV:"slv",SPA:"spa",SPA_OLD:"spa_old",SQI:"sqi",SRP:"srp",SRP_LATN:"srp_latn",SWA:"swa",SWE:"swe",SYR:"syr",TAM:"tam",TEL:"tel",TGK:"tgk",TGL:"tgl",THA:"tha",TIR:"tir",TUR:"tur",UIG:"uig",UKR:"ukr",URD:"urd",UZB:"uzb",UZB_CYRL:"uzb_cyrl",VIE:"vie",YID:"yid"}},286:t=>{"use strict";t.exports={workerBlobURL:!0,logger:function(){}}},318:t=>{"use strict";t.exports=function(t){var r,e=t.workerPath,n=t.workerBlobURL;if(Blob&&URL&&n){var o=new Blob(['importScripts("'.concat(e,'");')],{type:"application/javascript"});r=new Worker(URL.createObjectURL(o))}else r=new Worker(e);return r}},330:t=>{"use strict";t.exports={rE:"7.0.0"}},364:function(t,r,e){"use strict";function n(t){return n="function"==typeof Symbol&&"symbol"==typeof Symbol.iterator?function(t){return typeof t}:function(t){return t&&"function"==typeof Symbol&&t.constructor===Symbol&&t!==Symbol.prototype?"symbol":typeof t},n(t)}var o=this;function i(){i=function(){return r};var t,r={},e=Object.prototype,o=e.hasOwnProperty,a=Object.defineProperty||function(t,r,e){t[r]=e.value},c="function"==typeof Symbol?Symbol:{},u=c.iterator||"@@iterator",f=c.asyncIterator||"@@asyncIterator",s=c.toStringTag||"@@toStringTag";function l(t,r,e){return Object.defineProperty(t,r,{value:e,enumerable:!0,configurable:!0,writable:!0}),t[r]}try{l({},"")}catch(t){l=function(t,r,e){return t[r]=e}}function h(t,r,e,n){var o=r&&r.prototype instanceof b?r:b,i=Object.create(o.prototype),c=new A(n||[]);return a(i,"_invoke",{value:_(t,e,c)}),i}function p(t,r,e){try{return{type:"normal",arg:t.call(r,e)}}catch(t){return{type:"throw",arg:t}}}r.wrap=h;var y="suspendedStart",v="suspendedYield",d="executing",g="completed",m={};function b(){}function w(){}function L(){}var x={};l(x,u,(function(){return this}));var E=Object.getPrototypeOf,O=E&&E(E(G([])));O&&O!==e&&o.call(O,u)&&(x=O);var S=L.prototype=b.prototype=Object.create(x);function j(t){["next","throw","return"].forEach((function(r){l(t,r,(function(t){return this._invoke(r,t)}))}))}function P(t,r){function e(i,a,c,u){var f=p(t[i],t,a);if("throw"!==f.type){var s=f.arg,l=s.value;return l&&"object"==n(l)&&o.call(l,"__await")?r.resolve(l.__await).then((function(t){e("next",t,c,u)}),(function(t){e("throw",t,c,u)})):r.resolve(l).then((function(t){s.value=t,c(s)}),(function(t){return e("throw",t,c,u)}))}u(f.arg)}var i;a(this,"_invoke",{value:function(t,n){function o(){return new r((function(r,o){e(t,n,r,o)}))}return i=i?i.then(o,o):o()}})}function _(r,e,n){var o=y;return function(i,a){if(o===d)throw Error("Generator is already running");if(o===g){if("throw"===i)throw a;return{value:t,done:!0}}for(n.method=i,n.arg=a;;){var c=n.delegate;if(c){var u=k(c,n);if(u){if(u===m)continue;return u}}if("next"===n.method)n.sent=n._sent=n.arg;else if("throw"===n.method){if(o===y)throw o=g,n.arg;n.dispatchException(n.arg)}else"return"===n.method&&n.abrupt("return",n.arg);o=d;var f=p(r,e,n);if("normal"===f.type){if(o=n.done?g:v,f.arg===m)continue;return{value:f.arg,done:n.done}}"throw"===f.type&&(o=g,n.method="throw",n.arg=f.arg)}}}function k(r,e){var n=e.method,o=r.iterator[n];if(o===t)return e.delegate=null,"throw"===n&&r.iterator.return&&(e.method="return",e.arg=t,k(r,e),"throw"===e.method)||"return"!==n&&(e.method="throw",e.arg=new TypeError("The iterator does not provide a '"+n+"' method")),m;var i=p(o,r.iterator,e.arg);if("throw"===i.type)return e.method="throw",e.arg=i.arg,e.delegate=null,m;var a=i.arg;return a?a.done?(e[r.resultName]=a.value,e.next=r.nextLoc,"return"!==e.method&&(e.method="next",e.arg=t),e.delegate=null,m):a:(e.method="throw",e.arg=new TypeError("iterator result is not an object"),e.delegate=null,m)}function T(t){var r={tryLoc:t[0]};1 in t&&(r.catchLoc=t[1]),2 in t&&(r.finallyLoc=t[2],r.afterLoc=t[3]),this.tryEntries.push(r)}function N(t){var r=t.completion||{};r.type="normal",delete r.arg,t.completion=r}function A(t){this.tryEntries=[{tryLoc:"root"}],t.forEach(T,this),this.reset(!0)}function G(r){if(r||""===r){var e=r[u];if(e)return e.call(r);if("function"==typeof r.next)return r;if(!isNaN(r.length)){var i=-1,a=function e(){for(;++i<r.length;)if(o.call(r,i))return e.value=r[i],e.done=!1,e;return e.value=t,e.done=!0,e};return a.next=a}}throw new TypeError(n(r)+" is not iterable")}return w.prototype=L,a(S,"constructor",{value:L,configurable:!0}),a(L,"constructor",{value:w,configurable:!0}),w.displayName=l(L,s,"GeneratorFunction"),r.isGeneratorFunction=function(t){var r="function"==typeof t&&t.constructor;return!!r&&(r===w||"GeneratorFunction"===(r.displayName||r.name))},r.mark=function(t){return Object.setPrototypeOf?Object.setPrototypeOf(t,L):(t.__proto__=L,l(t,s,"GeneratorFunction")),t.prototype=Object.create(S),t},r.awrap=function(t){return{__await:t}},j(P.prototype),l(P.prototype,f,(function(){return this})),r.AsyncIterator=P,r.async=function(t,e,n,o,i){void 0===i&&(i=Promise);var a=new P(h(t,e,n,o),i);return r.isGeneratorFunction(e)?a:a.next().then((function(t){return t.done?t.value:a.next()}))},j(S),l(S,s,"Generator"),l(S,u,(function(){return this})),l(S,"toString",(function(){return"[object Generator]"})),r.keys=function(t){var r=Object(t),e=[];for(var n in r)e.push(n);return e.reverse(),function t(){for(;e.length;){var n=e.pop();if(n in r)return t.value=n,t.done=!1,t}return t.done=!0,t}},r.values=G,A.prototype={constructor:A,reset:function(r){if(this.prev=0,this.next=0,this.sent=this._sent=t,this.done=!1,this.delegate=null,this.method="next",this.arg=t,this.tryEntries.forEach(N),!r)for(var e in this)"t"===e.charAt(0)&&o.call(this,e)&&!isNaN(+e.slice(1))&&(this[e]=t)},stop:function(){this.done=!0;var t=this.tryEntries[0].completion;if("throw"===t.type)throw t.arg;return this.rval},dispatchException:function(r){if(this.done)throw r;var e=this;function n(n,o){return c.type="throw",c.arg=r,e.next=n,o&&(e.method="next",e.arg=t),!!o}for(var i=this.tryEntries.length-1;i>=0;--i){var a=this.tryEntries[i],c=a.completion;if("root"===a.tryLoc)return n("end");if(a.tryLoc<=this.prev){var u=o.call(a,"catchLoc"),f=o.call(a,"finallyLoc");if(u&&f){if(this.prev<a.catchLoc)return n(a.catchLoc,!0);if(this.prev<a.finallyLoc)return n(a.finallyLoc)}else if(u){if(this.prev<a.catchLoc)return n(a.catchLoc,!0)}else{if(!f)throw Error("try statement without catch or finally");if(this.prev<a.finallyLoc)return n(a.finallyLoc)}}}},abrupt:function(t,r){for(var e=this.tryEntries.length-1;e>=0;--e){var n=this.tryEntries[e];if(n.tryLoc<=this.prev&&o.call(n,"finallyLoc")&&this.prev<n.finallyLoc){var i=n;break}}i&&("break"===t||"continue"===t)&&i.tryLoc<=r&&r<=i.finallyLoc&&(i=null);var a=i?i.completion:{};return a.type=t,a.arg=r,i?(this.method="next",this.next=i.finallyLoc,m):this.complete(a)},complete:function(t,r){if("throw"===t.type)throw t.arg;return"break"===t.type||"continue"===t.type?this.next=t.arg:"return"===t.type?(this.rval=this.arg=t.arg,this.method="return",this.next="end"):"normal"===t.type&&r&&(this.next=r),m},finish:function(t){for(var r=this.tryEntries.length-1;r>=0;--r){var e=this.tryEntries[r];if(e.finallyLoc===t)return this.complete(e.completion,e.afterLoc),N(e),m}},catch:function(t){for(var r=this.tryEntries.length-1;r>=0;--r){var e=this.tryEntries[r];if(e.tryLoc===t){var n=e.completion;if("throw"===n.type){var o=n.arg;N(e)}return o}}throw Error("illegal catch attempt")},delegateYield:function(r,e,n){return this.delegate={iterator:G(r),resultName:e,nextLoc:n},"next"===this.method&&(this.arg=t),m}},r}function a(t,r){(null==r||r>t.length)&&(r=t.length);for(var e=0,n=Array(r);e<r;e++)n[e]=t[e];return n}function c(t,r,e,n,o,i,a){try{var c=t[i](a),u=c.value}catch(t){return void e(t)}c.done?r(u):Promise.resolve(u).then(n,o)}function u(t){return function(){var r=this,e=arguments;return new Promise((function(n,o){var i=t.apply(r,e);function a(t){c(i,n,o,a,u,"next",t)}function u(t){c(i,n,o,a,u,"throw",t)}a(void 0)}))}}var f=e(910),s=e(65).log,l=e(70),h=0;t.exports=function(){var t=l("Scheduler",h),r={},e={},n=[];h+=1;var c=function(){return Object.keys(r).length},p=function(){if(0!==n.length)for(var t=Object.keys(r),o=0;o<t.length;o+=1)if(void 0===e[t[o]]){n[0](r[t[o]]);break}},y=function(r,c){return new Promise((function(l,h){var y=f({action:r,payload:c});n.push(function(){var t=u(i().mark((function t(u){return i().wrap((function(t){for(;;)switch(t.prev=t.next){case 0:return n.shift(),e[u.id]=y,t.prev=2,t.t0=l,t.next=6,u[r].apply(o,[].concat(function(t){if(Array.isArray(t))return a(t)}(i=c)||function(t){if("undefined"!=typeof Symbol&&null!=t[Symbol.iterator]||null!=t["@@iterator"])return Array.from(t)}(i)||function(t,r){if(t){if("string"==typeof t)return a(t,r);var e={}.toString.call(t).slice(8,-1);return"Object"===e&&t.constructor&&(e=t.constructor.name),"Map"===e||"Set"===e?Array.from(t):"Arguments"===e||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(e)?a(t,r):void 0}}(i)||function(){throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.")}(),[y.id]));case 6:t.t1=t.sent,(0,t.t0)(t.t1),t.next=13;break;case 10:t.prev=10,t.t2=t.catch(2),h(t.t2);case 13:return t.prev=13,delete e[u.id],p(),t.finish(13);case 17:case"end":return t.stop()}var i}),t,null,[[2,10,13,17]])})));return function(r){return t.apply(this,arguments)}}()),s("[".concat(t,"]: Add ").concat(y.id," to JobQueue")),s("[".concat(t,"]: JobQueue length=").concat(n.length)),p()}))},v=function(){var r=u(i().mark((function r(e){var n,o,a,u=arguments;return i().wrap((function(r){for(;;)switch(r.prev=r.next){case 0:if(0!==c()){r.next=2;break}throw Error("[".concat(t,"]: You need to have at least one worker before adding jobs"));case 2:for(n=u.length,o=new Array(n>1?n-1:0),a=1;a<n;a++)o[a-1]=u[a];return r.abrupt("return",y(e,o));case 4:case"end":return r.stop()}}),r)})));return function(t){return r.apply(this,arguments)}}(),d=function(){var t=u(i().mark((function t(){return i().wrap((function(t){for(;;)switch(t.prev=t.next){case 0:Object.keys(r).forEach(function(){var t=u(i().mark((function t(e){return i().wrap((function(t){for(;;)switch(t.prev=t.next){case 0:return t.next=2,r[e].terminate();case 2:case"end":return t.stop()}}),t)})));return function(r){return t.apply(this,arguments)}}()),n=[];case 2:case"end":return t.stop()}}),t)})));return function(){return t.apply(this,arguments)}}();return{addWorker:function(e){return r[e.id]=e,s("[".concat(t,"]: Add ").concat(e.id)),s("[".concat(t,"]: Number of workers=").concat(c())),p(),e.id},addJob:v,terminate:d,getQueueLen:function(){return n.length},getNumWorkers:c}}},523:(t,r,e)=>{"use strict";var n=e(830),o=e(318),i=e(862),a=e(727),c=e(753),u=e(130);t.exports={defaultOptions:n,spawnWorker:o,terminateWorker:i,onMessage:a,send:c,loadImage:u}},535:(t,r,e)=>{"use strict";function n(t){return n="function"==typeof Symbol&&"symbol"==typeof Symbol.iterator?function(t){return typeof t}:function(t){return t&&"function"==typeof Symbol&&t.constructor===Symbol&&t!==Symbol.prototype?"symbol":typeof t},n(t)}function o(){o=function(){return r};var t,r={},e=Object.prototype,i=e.hasOwnProperty,a=Object.defineProperty||function(t,r,e){t[r]=e.value},c="function"==typeof Symbol?Symbol:{},u=c.iterator||"@@iterator",f=c.asyncIterator||"@@asyncIterator",s=c.toStringTag||"@@toStringTag";function l(t,r,e){return Object.defineProperty(t,r,{value:e,enumerable:!0,configurable:!0,writable:!0}),t[r]}try{l({},"")}catch(t){l=function(t,r,e){return t[r]=e}}function h(t,r,e,n){var o=r&&r.prototype instanceof b?r:b,i=Object.create(o.prototype),c=new A(n||[]);return a(i,"_invoke",{value:_(t,e,c)}),i}function p(t,r,e){try{return{type:"normal",arg:t.call(r,e)}}catch(t){return{type:"throw",arg:t}}}r.wrap=h;var y="suspendedStart",v="suspendedYield",d="executing",g="completed",m={};function b(){}function w(){}function L(){}var x={};l(x,u,(function(){return this}));var E=Object.getPrototypeOf,O=E&&E(E(G([])));O&&O!==e&&i.call(O,u)&&(x=O);var S=L.prototype=b.prototype=Object.create(x);function j(t){["next","throw","return"].forEach((function(r){l(t,r,(function(t){return this._invoke(r,t)}))}))}function P(t,r){function e(o,a,c,u){var f=p(t[o],t,a);if("throw"!==f.type){var s=f.arg,l=s.value;return l&&"object"==n(l)&&i.call(l,"__await")?r.resolve(l.__await).then((function(t){e("next",t,c,u)}),(function(t){e("throw",t,c,u)})):r.resolve(l).then((function(t){s.value=t,c(s)}),(function(t){return e("throw",t,c,u)}))}u(f.arg)}var o;a(this,"_invoke",{value:function(t,n){function i(){return new r((function(r,o){e(t,n,r,o)}))}return o=o?o.then(i,i):i()}})}function _(r,e,n){var o=y;return function(i,a){if(o===d)throw Error("Generator is already running");if(o===g){if("throw"===i)throw a;return{value:t,done:!0}}for(n.method=i,n.arg=a;;){var c=n.delegate;if(c){var u=k(c,n);if(u){if(u===m)continue;return u}}if("next"===n.method)n.sent=n._sent=n.arg;else if("throw"===n.method){if(o===y)throw o=g,n.arg;n.dispatchException(n.arg)}else"return"===n.method&&n.abrupt("return",n.arg);o=d;var f=p(r,e,n);if("normal"===f.type){if(o=n.done?g:v,f.arg===m)continue;return{value:f.arg,done:n.done}}"throw"===f.type&&(o=g,n.method="throw",n.arg=f.arg)}}}function k(r,e){var n=e.method,o=r.iterator[n];if(o===t)return e.delegate=null,"throw"===n&&r.iterator.return&&(e.method="return",e.arg=t,k(r,e),"throw"===e.method)||"return"!==n&&(e.method="throw",e.arg=new TypeError("The iterator does not provide a '"+n+"' method")),m;var i=p(o,r.iterator,e.arg);if("throw"===i.type)return e.method="throw",e.arg=i.arg,e.delegate=null,m;var a=i.arg;return a?a.done?(e[r.resultName]=a.value,e.next=r.nextLoc,"return"!==e.method&&(e.method="next",e.arg=t),e.delegate=null,m):a:(e.method="throw",e.arg=new TypeError("iterator result is not an object"),e.delegate=null,m)}function T(t){var r={tryLoc:t[0]};1 in t&&(r.catchLoc=t[1]),2 in t&&(r.finallyLoc=t[2],r.afterLoc=t[3]),this.tryEntries.push(r)}function N(t){var r=t.completion||{};r.type="normal",delete r.arg,t.completion=r}function A(t){this.tryEntries=[{tryLoc:"root"}],t.forEach(T,this),this.reset(!0)}function G(r){if(r||""===r){var e=r[u];if(e)return e.call(r);if("function"==typeof r.next)return r;if(!isNaN(r.length)){var o=-1,a=function e(){for(;++o<r.length;)if(i.call(r,o))return e.value=r[o],e.done=!1,e;return e.value=t,e.done=!0,e};return a.next=a}}throw new TypeError(n(r)+" is not iterable")}return w.prototype=L,a(S,"constructor",{value:L,configurable:!0}),a(L,"constructor",{value:w,configurable:!0}),w.displayName=l(L,s,"GeneratorFunction"),r.isGeneratorFunction=function(t){var r="function"==typeof t&&t.constructor;return!!r&&(r===w||"GeneratorFunction"===(r.displayName||r.name))},r.mark=function(t){return Object.setPrototypeOf?Object.setPrototypeOf(t,L):(t.__proto__=L,l(t,s,"GeneratorFunction")),t.prototype=Object.create(S),t},r.awrap=function(t){return{__await:t}},j(P.prototype),l(P.prototype,f,(function(){return this})),r.AsyncIterator=P,r.async=function(t,e,n,o,i){void 0===i&&(i=Promise);var a=new P(h(t,e,n,o),i);return r.isGeneratorFunction(e)?a:a.next().then((function(t){return t.done?t.value:a.next()}))},j(S),l(S,s,"Generator"),l(S,u,(function(){return this})),l(S,"toString",(function(){return"[object Generator]"})),r.keys=function(t){var r=Object(t),e=[];for(var n in r)e.push(n);return e.reverse(),function t(){for(;e.length;){var n=e.pop();if(n in r)return t.value=n,t.done=!1,t}return t.done=!0,t}},r.values=G,A.prototype={constructor:A,reset:function(r){if(this.prev=0,this.next=0,this.sent=this._sent=t,this.done=!1,this.delegate=null,this.method="next",this.arg=t,this.tryEntries.forEach(N),!r)for(var e in this)"t"===e.charAt(0)&&i.call(this,e)&&!isNaN(+e.slice(1))&&(this[e]=t)},stop:function(){this.done=!0;var t=this.tryEntries[0].completion;if("throw"===t.type)throw t.arg;return this.rval},dispatchException:function(r){if(this.done)throw r;var e=this;function n(n,o){return c.type="throw",c.arg=r,e.next=n,o&&(e.method="next",e.arg=t),!!o}for(var o=this.tryEntries.length-1;o>=0;--o){var a=this.tryEntries[o],c=a.completion;if("root"===a.tryLoc)return n("end");if(a.tryLoc<=this.prev){var u=i.call(a,"catchLoc"),f=i.call(a,"finallyLoc");if(u&&f){if(this.prev<a.catchLoc)return n(a.catchLoc,!0);if(this.prev<a.finallyLoc)return n(a.finallyLoc)}else if(u){if(this.prev<a.catchLoc)return n(a.catchLoc,!0)}else{if(!f)throw Error("try statement without catch or finally");if(this.prev<a.finallyLoc)return n(a.finallyLoc)}}}},abrupt:function(t,r){for(var e=this.tryEntries.length-1;e>=0;--e){var n=this.tryEntries[e];if(n.tryLoc<=this.prev&&i.call(n,"finallyLoc")&&this.prev<n.finallyLoc){var o=n;break}}o&&("break"===t||"continue"===t)&&o.tryLoc<=r&&r<=o.finallyLoc&&(o=null);var a=o?o.completion:{};return a.type=t,a.arg=r,o?(this.method="next",this.next=o.finallyLoc,m):this.complete(a)},complete:function(t,r){if("throw"===t.type)throw t.arg;return"break"===t.type||"continue"===t.type?this.next=t.arg:"return"===t.type?(this.rval=this.arg=t.arg,this.method="return",this.next="end"):"normal"===t.type&&r&&(this.next=r),m},finish:function(t){for(var r=this.tryEntries.length-1;r>=0;--r){var e=this.tryEntries[r];if(e.finallyLoc===t)return this.complete(e.completion,e.afterLoc),N(e),m}},catch:function(t){for(var r=this.tryEntries.length-1;r>=0;--r){var e=this.tryEntries[r];if(e.tryLoc===t){var n=e.completion;if("throw"===n.type){var o=n.arg;N(e)}return o}}throw Error("illegal catch attempt")},delegateYield:function(r,e,n){return this.delegate={iterator:G(r),resultName:e,nextLoc:n},"next"===this.method&&(this.arg=t),m}},r}function i(t,r,e,n,o,i,a){try{var c=t[i](a),u=c.value}catch(t){return void e(t)}c.done?r(u):Promise.resolve(u).then(n,o)}function a(t){return function(){var r=this,e=arguments;return new Promise((function(n,o){var a=t.apply(r,e);function c(t){i(a,n,o,c,u,"next",t)}function u(t){i(a,n,o,c,u,"throw",t)}c(void 0)}))}}var c=e(603),u=function(){var t=a(o().mark((function t(r,e,n){var i;return o().wrap((function(t){for(;;)switch(t.prev=t.next){case 0:return t.next=2,c(e,1,n);case 2:return i=t.sent,t.abrupt("return",i.recognize(r).finally(a(o().mark((function t(){return o().wrap((function(t){for(;;)switch(t.prev=t.next){case 0:return t.next=2,i.terminate();case 2:case"end":return t.stop()}}),t)})))));case 4:case"end":return t.stop()}}),t)})));return function(r,e,n){return t.apply(this,arguments)}}(),f=function(){var t=a(o().mark((function t(r,e){var n;return o().wrap((function(t){for(;;)switch(t.prev=t.next){case 0:return t.next=2,c("osd",0,e);case 2:return n=t.sent,t.abrupt("return",n.detect(r).finally(a(o().mark((function t(){return o().wrap((function(t){for(;;)switch(t.prev=t.next){case 0:return t.next=2,n.terminate();case 2:case"end":return t.stop()}}),t)})))));case 4:case"end":return t.stop()}}),t)})));return function(r,e){return t.apply(this,arguments)}}();t.exports={recognize:u,detect:f}},603:(t,r,e)=>{"use strict";function n(t){return n="function"==typeof Symbol&&"symbol"==typeof Symbol.iterator?function(t){return typeof t}:function(t){return t&&"function"==typeof Symbol&&t.constructor===Symbol&&t!==Symbol.prototype?"symbol":typeof t},n(t)}var o=["logger","errorHandler"];function i(){i=function(){return r};var t,r={},e=Object.prototype,o=e.hasOwnProperty,a=Object.defineProperty||function(t,r,e){t[r]=e.value},c="function"==typeof Symbol?Symbol:{},u=c.iterator||"@@iterator",f=c.asyncIterator||"@@asyncIterator",s=c.toStringTag||"@@toStringTag";function l(t,r,e){return Object.defineProperty(t,r,{value:e,enumerable:!0,configurable:!0,writable:!0}),t[r]}try{l({},"")}catch(t){l=function(t,r,e){return t[r]=e}}function h(t,r,e,n){var o=r&&r.prototype instanceof b?r:b,i=Object.create(o.prototype),c=new A(n||[]);return a(i,"_invoke",{value:_(t,e,c)}),i}function p(t,r,e){try{return{type:"normal",arg:t.call(r,e)}}catch(t){return{type:"throw",arg:t}}}r.wrap=h;var y="suspendedStart",v="suspendedYield",d="executing",g="completed",m={};function b(){}function w(){}function L(){}var x={};l(x,u,(function(){return this}));var E=Object.getPrototypeOf,O=E&&E(E(G([])));O&&O!==e&&o.call(O,u)&&(x=O);var S=L.prototype=b.prototype=Object.create(x);function j(t){["next","throw","return"].forEach((function(r){l(t,r,(function(t){return this._invoke(r,t)}))}))}function P(t,r){function e(i,a,c,u){var f=p(t[i],t,a);if("throw"!==f.type){var s=f.arg,l=s.value;return l&&"object"==n(l)&&o.call(l,"__await")?r.resolve(l.__await).then((function(t){e("next",t,c,u)}),(function(t){e("throw",t,c,u)})):r.resolve(l).then((function(t){s.value=t,c(s)}),(function(t){return e("throw",t,c,u)}))}u(f.arg)}var i;a(this,"_invoke",{value:function(t,n){function o(){return new r((function(r,o){e(t,n,r,o)}))}return i=i?i.then(o,o):o()}})}function _(r,e,n){var o=y;return function(i,a){if(o===d)throw Error("Generator is already running");if(o===g){if("throw"===i)throw a;return{value:t,done:!0}}for(n.method=i,n.arg=a;;){var c=n.delegate;if(c){var u=k(c,n);if(u){if(u===m)continue;return u}}if("next"===n.method)n.sent=n._sent=n.arg;else if("throw"===n.method){if(o===y)throw o=g,n.arg;n.dispatchException(n.arg)}else"return"===n.method&&n.abrupt("return",n.arg);o=d;var f=p(r,e,n);if("normal"===f.type){if(o=n.done?g:v,f.arg===m)continue;return{value:f.arg,done:n.done}}"throw"===f.type&&(o=g,n.method="throw",n.arg=f.arg)}}}function k(r,e){var n=e.method,o=r.iterator[n];if(o===t)return e.delegate=null,"throw"===n&&r.iterator.return&&(e.method="return",e.arg=t,k(r,e),"throw"===e.method)||"return"!==n&&(e.method="throw",e.arg=new TypeError("The iterator does not provide a '"+n+"' method")),m;var i=p(o,r.iterator,e.arg);if("throw"===i.type)return e.method="throw",e.arg=i.arg,e.delegate=null,m;var a=i.arg;return a?a.done?(e[r.resultName]=a.value,e.next=r.nextLoc,"return"!==e.method&&(e.method="next",e.arg=t),e.delegate=null,m):a:(e.method="throw",e.arg=new TypeError("iterator result is not an object"),e.delegate=null,m)}function T(t){var r={tryLoc:t[0]};1 in t&&(r.catchLoc=t[1]),2 in t&&(r.finallyLoc=t[2],r.afterLoc=t[3]),this.tryEntries.push(r)}function N(t){var r=t.completion||{};r.type="normal",delete r.arg,t.completion=r}function A(t){this.tryEntries=[{tryLoc:"root"}],t.forEach(T,this),this.reset(!0)}function G(r){if(r||""===r){var e=r[u];if(e)return e.call(r);if("function"==typeof r.next)return r;if(!isNaN(r.length)){var i=-1,a=function e(){for(;++i<r.length;)if(o.call(r,i))return e.value=r[i],e.done=!1,e;return e.value=t,e.done=!0,e};return a.next=a}}throw new TypeError(n(r)+" is not iterable")}return w.prototype=L,a(S,"constructor",{value:L,configurable:!0}),a(L,"constructor",{value:w,configurable:!0}),w.displayName=l(L,s,"GeneratorFunction"),r.isGeneratorFunction=function(t){var r="function"==typeof t&&t.constructor;return!!r&&(r===w||"GeneratorFunction"===(r.displayName||r.name))},r.mark=function(t){return Object.setPrototypeOf?Object.setPrototypeOf(t,L):(t.__proto__=L,l(t,s,"GeneratorFunction")),t.prototype=Object.create(S),t},r.awrap=function(t){return{__await:t}},j(P.prototype),l(P.prototype,f,(function(){return this})),r.AsyncIterator=P,r.async=function(t,e,n,o,i){void 0===i&&(i=Promise);var a=new P(h(t,e,n,o),i);return r.isGeneratorFunction(e)?a:a.next().then((function(t){return t.done?t.value:a.next()}))},j(S),l(S,s,"Generator"),l(S,u,(function(){return this})),l(S,"toString",(function(){return"[object Generator]"})),r.keys=function(t){var r=Object(t),e=[];for(var n in r)e.push(n);return e.reverse(),function t(){for(;e.length;){var n=e.pop();if(n in r)return t.value=n,t.done=!1,t}return t.done=!0,t}},r.values=G,A.prototype={constructor:A,reset:function(r){if(this.prev=0,this.next=0,this.sent=this._sent=t,this.done=!1,this.delegate=null,this.method="next",this.arg=t,this.tryEntries.forEach(N),!r)for(var e in this)"t"===e.charAt(0)&&o.call(this,e)&&!isNaN(+e.slice(1))&&(this[e]=t)},stop:function(){this.done=!0;var t=this.tryEntries[0].completion;if("throw"===t.type)throw t.arg;return this.rval},dispatchException:function(r){if(this.done)throw r;var e=this;function n(n,o){return c.type="throw",c.arg=r,e.next=n,o&&(e.method="next",e.arg=t),!!o}for(var i=this.tryEntries.length-1;i>=0;--i){var a=this.tryEntries[i],c=a.completion;if("root"===a.tryLoc)return n("end");if(a.tryLoc<=this.prev){var u=o.call(a,"catchLoc"),f=o.call(a,"finallyLoc");if(u&&f){if(this.prev<a.catchLoc)return n(a.catchLoc,!0);if(this.prev<a.finallyLoc)return n(a.finallyLoc)}else if(u){if(this.prev<a.catchLoc)return n(a.catchLoc,!0)}else{if(!f)throw Error("try statement without catch or finally");if(this.prev<a.finallyLoc)return n(a.finallyLoc)}}}},abrupt:function(t,r){for(var e=this.tryEntries.length-1;e>=0;--e){var n=this.tryEntries[e];if(n.tryLoc<=this.prev&&o.call(n,"finallyLoc")&&this.prev<n.finallyLoc){var i=n;break}}i&&("break"===t||"continue"===t)&&i.tryLoc<=r&&r<=i.finallyLoc&&(i=null);var a=i?i.completion:{};return a.type=t,a.arg=r,i?(this.method="next",this.next=i.finallyLoc,m):this.complete(a)},complete:function(t,r){if("throw"===t.type)throw t.arg;return"break"===t.type||"continue"===t.type?this.next=t.arg:"return"===t.type?(this.rval=this.arg=t.arg,this.method="return",this.next="end"):"normal"===t.type&&r&&(this.next=r),m},finish:function(t){for(var r=this.tryEntries.length-1;r>=0;--r){var e=this.tryEntries[r];if(e.finallyLoc===t)return this.complete(e.completion,e.afterLoc),N(e),m}},catch:function(t){for(var r=this.tryEntries.length-1;r>=0;--r){var e=this.tryEntries[r];if(e.tryLoc===t){var n=e.completion;if("throw"===n.type){var o=n.arg;N(e)}return o}}throw Error("illegal catch attempt")},delegateYield:function(r,e,n){return this.delegate={iterator:G(r),resultName:e,nextLoc:n},"next"===this.method&&(this.arg=t),m}},r}function a(t,r){(null==r||r>t.length)&&(r=t.length);for(var e=0,n=Array(r);e<r;e++)n[e]=t[e];return n}function c(t,r){var e=Object.keys(t);if(Object.getOwnPropertySymbols){var n=Object.getOwnPropertySymbols(t);r&&(n=n.filter((function(r){return Object.getOwnPropertyDescriptor(t,r).enumerable}))),e.push.apply(e,n)}return e}function u(t){for(var r=1;r<arguments.length;r++){var e=null!=arguments[r]?arguments[r]:{};r%2?c(Object(e),!0).forEach((function(r){f(t,r,e[r])})):Object.getOwnPropertyDescriptors?Object.defineProperties(t,Object.getOwnPropertyDescriptors(e)):c(Object(e)).forEach((function(r){Object.defineProperty(t,r,Object.getOwnPropertyDescriptor(e,r))}))}return t}function f(t,r,e){return(r=function(t){var r=function(t){if("object"!=n(t)||!t)return t;var r=t[Symbol.toPrimitive];if(void 0!==r){var e=r.call(t,"string");if("object"!=n(e))return e;throw new TypeError("@@toPrimitive must return a primitive value.")}return String(t)}(t);return"symbol"==n(r)?r:r+""}(r))in t?Object.defineProperty(t,r,{value:e,enumerable:!0,configurable:!0,writable:!0}):t[r]=e,t}function s(t,r){if(null==t)return{};var e,n,o=function(t,r){if(null==t)return{};var e={};for(var n in t)if({}.hasOwnProperty.call(t,n)){if(-1!==r.indexOf(n))continue;e[n]=t[n]}return e}(t,r);if(Object.getOwnPropertySymbols){var i=Object.getOwnPropertySymbols(t);for(n=0;n<i.length;n++)e=i[n],-1===r.indexOf(e)&&{}.propertyIsEnumerable.call(t,e)&&(o[e]=t[e])}return o}function l(t,r,e,n,o,i,a){try{var c=t[i](a),u=c.value}catch(t){return void e(t)}c.done?r(u):Promise.resolve(u).then(n,o)}function h(t){return function(){var r=this,e=arguments;return new Promise((function(n,o){var i=t.apply(r,e);function a(t){l(i,n,o,a,c,"next",t)}function c(t){l(i,n,o,a,c,"throw",t)}a(void 0)}))}}var p=e(35),y=e(910),v=e(65).log,d=e(70),g=e(972),m=e(523),b=m.defaultOptions,w=m.spawnWorker,L=m.terminateWorker,x=m.onMessage,E=m.loadImage,O=m.send,S=0;t.exports=h(i().mark((function t(){var r,e,n,c,f,l,m,j,P,_,k,T,N,A,G,I,F,R,D,M,C,U,Y,B,H,K,W,z,J,V,Z,Q,q,X,$=arguments;return i().wrap((function(t){for(;;)switch(t.prev=t.next){case 0:return r=$.length>0&&void 0!==$[0]?$[0]:"eng",e=$.length>1&&void 0!==$[1]?$[1]:g.LSTM_ONLY,n=$.length>2&&void 0!==$[2]?$[2]:{},c=$.length>3&&void 0!==$[3]?$[3]:{},f=d("Worker",S),l=p(u(u({},b),n)),m=l.logger,j=l.errorHandler,P=s(l,o),_={},k="string"==typeof r?r.split("+"):r,T=e,N=c,A=[g.DEFAULT,g.LSTM_ONLY].includes(e)&&!P.legacyCore,F=new Promise((function(t,r){I=t,G=r})),R=function(t){G(t.message)},(D=w(P)).onerror=R,S+=1,M=function(t){var r=t.id,e=t.action,n=t.payload;return new Promise((function(t,o){v("[".concat(f,"]: Start ").concat(r,", action=").concat(e));var i="".concat(e,"-").concat(r);_[i]={resolve:t,reject:o},O(D,{workerId:f,jobId:r,action:e,payload:n})}))},C=function(){return console.warn("`load` is depreciated and should be removed from code (workers now come pre-loaded)")},U=function(t){return M(y({id:t,action:"load",payload:{options:{lstmOnly:A,corePath:P.corePath,logging:P.logging}}}))},Y=function(t,r,e){return M(y({id:e,action:"FS",payload:{method:"writeFile",args:[t,r]}}))},B=function(t,r){return M(y({id:r,action:"FS",payload:{method:"readFile",args:[t,{encoding:"utf8"}]}}))},H=function(t,r){return M(y({id:r,action:"FS",payload:{method:"unlink",args:[t]}}))},K=function(t,r,e){return M(y({id:e,action:"FS",payload:{method:t,args:r}}))},W=function(t,r){return M(y({id:r,action:"loadLanguage",payload:{langs:t,options:{langPath:P.langPath,dataPath:P.dataPath,cachePath:P.cachePath,cacheMethod:P.cacheMethod,gzip:P.gzip,lstmOnly:[g.DEFAULT,g.LSTM_ONLY].includes(T)&&!P.legacyLang}}}))},z=function(t,r,e,n){return M(y({id:n,action:"initialize",payload:{langs:t,oem:r,config:e}}))},J=function(){var t=arguments.length>0&&void 0!==arguments[0]?arguments[0]:"eng",r=arguments.length>1?arguments[1]:void 0,e=arguments.length>2?arguments[2]:void 0,n=arguments.length>3?arguments[3]:void 0;if(A&&[g.TESSERACT_ONLY,g.TESSERACT_LSTM_COMBINED].includes(r))throw Error("Legacy model requested but code missing.");var o=r||T;T=o;var i=e||N;N=i;var c,u=("string"==typeof t?t.split("+"):t).filter((function(t){return!k.includes(t)}));return k.push.apply(k,function(t){if(Array.isArray(t))return a(t)}(c=u)||function(t){if("undefined"!=typeof Symbol&&null!=t[Symbol.iterator]||null!=t["@@iterator"])return Array.from(t)}(c)||function(t,r){if(t){if("string"==typeof t)return a(t,r);var e={}.toString.call(t).slice(8,-1);return"Object"===e&&t.constructor&&(e=t.constructor.name),"Map"===e||"Set"===e?Array.from(t):"Arguments"===e||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(e)?a(t,r):void 0}}(c)||function(){throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.")}()),u.length>0?W(u,n).then((function(){return z(t,o,i,n)})):z(t,o,i,n)},V=function(){return M(y({id:arguments.length>1?arguments[1]:void 0,action:"setParameters",payload:{params:arguments.length>0&&void 0!==arguments[0]?arguments[0]:{}}}))},Z=function(){var t=h(i().mark((function t(r){var e,n,o,a=arguments;return i().wrap((function(t){for(;;)switch(t.prev=t.next){case 0:return e=a.length>1&&void 0!==a[1]?a[1]:{},n=a.length>2&&void 0!==a[2]?a[2]:{text:!0},o=a.length>3?a[3]:void 0,t.t0=M,t.t1=y,t.t2=o,t.next=8,E(r);case 8:return t.t3=t.sent,t.t4=e,t.t5=n,t.t6={image:t.t3,options:t.t4,output:t.t5},t.t7={id:t.t2,action:"recognize",payload:t.t6},t.t8=(0,t.t1)(t.t7),t.abrupt("return",(0,t.t0)(t.t8));case 15:case"end":return t.stop()}}),t)})));return function(r){return t.apply(this,arguments)}}(),Q=function(){var t=h(i().mark((function t(r,e){return i().wrap((function(t){for(;;)switch(t.prev=t.next){case 0:if(!A){t.next=2;break}throw Error("`worker.detect` requires Legacy model, which was not loaded.");case 2:return t.t0=M,t.t1=y,t.t2=e,t.next=7,E(r);case 7:return t.t3=t.sent,t.t4={image:t.t3},t.t5={id:t.t2,action:"detect",payload:t.t4},t.t6=(0,t.t1)(t.t5),t.abrupt("return",(0,t.t0)(t.t6));case 12:case"end":return t.stop()}}),t)})));return function(r,e){return t.apply(this,arguments)}}(),q=function(){var t=h(i().mark((function t(){return i().wrap((function(t){for(;;)switch(t.prev=t.next){case 0:return null!==D&&(L(D),D=null),t.abrupt("return",Promise.resolve());case 2:case"end":return t.stop()}}),t)})));return function(){return t.apply(this,arguments)}}(),x(D,(function(t){var r=t.workerId,e=t.jobId,n=t.status,o=t.action,i=t.data,a="".concat(o,"-").concat(e);if("resolve"===n)v("[".concat(r,"]: Complete ").concat(e)),_[a].resolve({jobId:e,data:i}),delete _[a];else if("reject"===n){if(_[a].reject(i),delete _[a],"load"===o&&G(i),!j)throw Error(i);j(i)}else"progress"===n&&m(u(u({},i),{},{userJobId:e}))})),X={id:f,worker:D,load:C,writeText:Y,readText:B,removeFile:H,FS:K,reinitialize:J,setParameters:V,recognize:Z,detect:Q,terminate:q},U().then((function(){return W(r)})).then((function(){return z(r,e,c)})).then((function(){return I(X)})).catch((function(){})),t.abrupt("return",F);case 34:case"end":return t.stop()}}),t)})))},727:t=>{"use strict";t.exports=function(t,r){t.onmessage=function(t){var e=t.data;r(e)}}},753:t=>{"use strict";function r(t){return r="function"==typeof Symbol&&"symbol"==typeof Symbol.iterator?function(t){return typeof t}:function(t){return t&&"function"==typeof Symbol&&t.constructor===Symbol&&t!==Symbol.prototype?"symbol":typeof t},r(t)}function e(){e=function(){return n};var t,n={},o=Object.prototype,i=o.hasOwnProperty,a=Object.defineProperty||function(t,r,e){t[r]=e.value},c="function"==typeof Symbol?Symbol:{},u=c.iterator||"@@iterator",f=c.asyncIterator||"@@asyncIterator",s=c.toStringTag||"@@toStringTag";function l(t,r,e){return Object.defineProperty(t,r,{value:e,enumerable:!0,configurable:!0,writable:!0}),t[r]}try{l({},"")}catch(t){l=function(t,r,e){return t[r]=e}}function h(t,r,e,n){var o=r&&r.prototype instanceof b?r:b,i=Object.create(o.prototype),c=new A(n||[]);return a(i,"_invoke",{value:_(t,e,c)}),i}function p(t,r,e){try{return{type:"normal",arg:t.call(r,e)}}catch(t){return{type:"throw",arg:t}}}n.wrap=h;var y="suspendedStart",v="suspendedYield",d="executing",g="completed",m={};function b(){}function w(){}function L(){}var x={};l(x,u,(function(){return this}));var E=Object.getPrototypeOf,O=E&&E(E(G([])));O&&O!==o&&i.call(O,u)&&(x=O);var S=L.prototype=b.prototype=Object.create(x);function j(t){["next","throw","return"].forEach((function(r){l(t,r,(function(t){return this._invoke(r,t)}))}))}function P(t,e){function n(o,a,c,u){var f=p(t[o],t,a);if("throw"!==f.type){var s=f.arg,l=s.value;return l&&"object"==r(l)&&i.call(l,"__await")?e.resolve(l.__await).then((function(t){n("next",t,c,u)}),(function(t){n("throw",t,c,u)})):e.resolve(l).then((function(t){s.value=t,c(s)}),(function(t){return n("throw",t,c,u)}))}u(f.arg)}var o;a(this,"_invoke",{value:function(t,r){function i(){return new e((function(e,o){n(t,r,e,o)}))}return o=o?o.then(i,i):i()}})}function _(r,e,n){var o=y;return function(i,a){if(o===d)throw Error("Generator is already running");if(o===g){if("throw"===i)throw a;return{value:t,done:!0}}for(n.method=i,n.arg=a;;){var c=n.delegate;if(c){var u=k(c,n);if(u){if(u===m)continue;return u}}if("next"===n.method)n.sent=n._sent=n.arg;else if("throw"===n.method){if(o===y)throw o=g,n.arg;n.dispatchException(n.arg)}else"return"===n.method&&n.abrupt("return",n.arg);o=d;var f=p(r,e,n);if("normal"===f.type){if(o=n.done?g:v,f.arg===m)continue;return{value:f.arg,done:n.done}}"throw"===f.type&&(o=g,n.method="throw",n.arg=f.arg)}}}function k(r,e){var n=e.method,o=r.iterator[n];if(o===t)return e.delegate=null,"throw"===n&&r.iterator.return&&(e.method="return",e.arg=t,k(r,e),"throw"===e.method)||"return"!==n&&(e.method="throw",e.arg=new TypeError("The iterator does not provide a '"+n+"' method")),m;var i=p(o,r.iterator,e.arg);if("throw"===i.type)return e.method="throw",e.arg=i.arg,e.delegate=null,m;var a=i.arg;return a?a.done?(e[r.resultName]=a.value,e.next=r.nextLoc,"return"!==e.method&&(e.method="next",e.arg=t),e.delegate=null,m):a:(e.method="throw",e.arg=new TypeError("iterator result is not an object"),e.delegate=null,m)}function T(t){var r={tryLoc:t[0]};1 in t&&(r.catchLoc=t[1]),2 in t&&(r.finallyLoc=t[2],r.afterLoc=t[3]),this.tryEntries.push(r)}function N(t){var r=t.completion||{};r.type="normal",delete r.arg,t.completion=r}function A(t){this.tryEntries=[{tryLoc:"root"}],t.forEach(T,this),this.reset(!0)}function G(e){if(e||""===e){var n=e[u];if(n)return n.call(e);if("function"==typeof e.next)return e;if(!isNaN(e.length)){var o=-1,a=function r(){for(;++o<e.length;)if(i.call(e,o))return r.value=e[o],r.done=!1,r;return r.value=t,r.done=!0,r};return a.next=a}}throw new TypeError(r(e)+" is not iterable")}return w.prototype=L,a(S,"constructor",{value:L,configurable:!0}),a(L,"constructor",{value:w,configurable:!0}),w.displayName=l(L,s,"GeneratorFunction"),n.isGeneratorFunction=function(t){var r="function"==typeof t&&t.constructor;return!!r&&(r===w||"GeneratorFunction"===(r.displayName||r.name))},n.mark=function(t){return Object.setPrototypeOf?Object.setPrototypeOf(t,L):(t.__proto__=L,l(t,s,"GeneratorFunction")),t.prototype=Object.create(S),t},n.awrap=function(t){return{__await:t}},j(P.prototype),l(P.prototype,f,(function(){return this})),n.AsyncIterator=P,n.async=function(t,r,e,o,i){void 0===i&&(i=Promise);var a=new P(h(t,r,e,o),i);return n.isGeneratorFunction(r)?a:a.next().then((function(t){return t.done?t.value:a.next()}))},j(S),l(S,s,"Generator"),l(S,u,(function(){return this})),l(S,"toString",(function(){return"[object Generator]"})),n.keys=function(t){var r=Object(t),e=[];for(var n in r)e.push(n);return e.reverse(),function t(){for(;e.length;){var n=e.pop();if(n in r)return t.value=n,t.done=!1,t}return t.done=!0,t}},n.values=G,A.prototype={constructor:A,reset:function(r){if(this.prev=0,this.next=0,this.sent=this._sent=t,this.done=!1,this.delegate=null,this.method="next",this.arg=t,this.tryEntries.forEach(N),!r)for(var e in this)"t"===e.charAt(0)&&i.call(this,e)&&!isNaN(+e.slice(1))&&(this[e]=t)},stop:function(){this.done=!0;var t=this.tryEntries[0].completion;if("throw"===t.type)throw t.arg;return this.rval},dispatchException:function(r){if(this.done)throw r;var e=this;function n(n,o){return c.type="throw",c.arg=r,e.next=n,o&&(e.method="next",e.arg=t),!!o}for(var o=this.tryEntries.length-1;o>=0;--o){var a=this.tryEntries[o],c=a.completion;if("root"===a.tryLoc)return n("end");if(a.tryLoc<=this.prev){var u=i.call(a,"catchLoc"),f=i.call(a,"finallyLoc");if(u&&f){if(this.prev<a.catchLoc)return n(a.catchLoc,!0);if(this.prev<a.finallyLoc)return n(a.finallyLoc)}else if(u){if(this.prev<a.catchLoc)return n(a.catchLoc,!0)}else{if(!f)throw Error("try statement without catch or finally");if(this.prev<a.finallyLoc)return n(a.finallyLoc)}}}},abrupt:function(t,r){for(var e=this.tryEntries.length-1;e>=0;--e){var n=this.tryEntries[e];if(n.tryLoc<=this.prev&&i.call(n,"finallyLoc")&&this.prev<n.finallyLoc){var o=n;break}}o&&("break"===t||"continue"===t)&&o.tryLoc<=r&&r<=o.finallyLoc&&(o=null);var a=o?o.completion:{};return a.type=t,a.arg=r,o?(this.method="next",this.next=o.finallyLoc,m):this.complete(a)},complete:function(t,r){if("throw"===t.type)throw t.arg;return"break"===t.type||"continue"===t.type?this.next=t.arg:"return"===t.type?(this.rval=this.arg=t.arg,this.method="return",this.next="end"):"normal"===t.type&&r&&(this.next=r),m},finish:function(t){for(var r=this.tryEntries.length-1;r>=0;--r){var e=this.tryEntries[r];if(e.finallyLoc===t)return this.complete(e.completion,e.afterLoc),N(e),m}},catch:function(t){for(var r=this.tryEntries.length-1;r>=0;--r){var e=this.tryEntries[r];if(e.tryLoc===t){var n=e.completion;if("throw"===n.type){var o=n.arg;N(e)}return o}}throw Error("illegal catch attempt")},delegateYield:function(r,e,n){return this.delegate={iterator:G(r),resultName:e,nextLoc:n},"next"===this.method&&(this.arg=t),m}},n}function n(t,r,e,n,o,i,a){try{var c=t[i](a),u=c.value}catch(t){return void e(t)}c.done?r(u):Promise.resolve(u).then(n,o)}t.exports=function(){var t,r=(t=e().mark((function t(r,n){return e().wrap((function(t){for(;;)switch(t.prev=t.next){case 0:r.postMessage(n);case 1:case"end":return t.stop()}}),t)})),function(){var r=this,e=arguments;return new Promise((function(o,i){var a=t.apply(r,e);function c(t){n(a,o,i,c,u,"next",t)}function u(t){n(a,o,i,c,u,"throw",t)}c(void 0)}))});return function(t,e){return r.apply(this,arguments)}}()},830:(t,r,e)=>{"use strict";function n(t){return n="function"==typeof Symbol&&"symbol"==typeof Symbol.iterator?function(t){return typeof t}:function(t){return t&&"function"==typeof Symbol&&t.constructor===Symbol&&t!==Symbol.prototype?"symbol":typeof t},n(t)}function o(t,r){var e=Object.keys(t);if(Object.getOwnPropertySymbols){var n=Object.getOwnPropertySymbols(t);r&&(n=n.filter((function(r){return Object.getOwnPropertyDescriptor(t,r).enumerable}))),e.push.apply(e,n)}return e}function i(t){for(var r=1;r<arguments.length;r++){var e=null!=arguments[r]?arguments[r]:{};r%2?o(Object(e),!0).forEach((function(r){a(t,r,e[r])})):Object.getOwnPropertyDescriptors?Object.defineProperties(t,Object.getOwnPropertyDescriptors(e)):o(Object(e)).forEach((function(r){Object.defineProperty(t,r,Object.getOwnPropertyDescriptor(e,r))}))}return t}function a(t,r,e){return(r=function(t){var r=function(t){if("object"!=n(t)||!t)return t;var r=t[Symbol.toPrimitive];if(void 0!==r){var e=r.call(t,"string");if("object"!=n(e))return e;throw new TypeError("@@toPrimitive must return a primitive value.")}return String(t)}(t);return"symbol"==n(r)?r:r+""}(r))in t?Object.defineProperty(t,r,{value:e,enumerable:!0,configurable:!0,writable:!0}):t[r]=e,t}var c=e(330).rE,u=e(286);t.exports=i(i({},u),{},{workerPath:"https://cdn.jsdelivr.net/npm/tesseract.js@v".concat(c,"/dist/worker.min.js")})},862:t=>{"use strict";t.exports=function(t){t.terminate()}},877:(t,r,e)=>{"use strict";function n(t){return n="function"==typeof Symbol&&"symbol"==typeof Symbol.iterator?function(t){return typeof t}:function(t){return t&&"function"==typeof Symbol&&t.constructor===Symbol&&t!==Symbol.prototype?"symbol":typeof t},n(t)}function o(t,r){var e=Object.keys(t);if(Object.getOwnPropertySymbols){var n=Object.getOwnPropertySymbols(t);r&&(n=n.filter((function(r){return Object.getOwnPropertyDescriptor(t,r).enumerable}))),e.push.apply(e,n)}return e}function i(t,r,e){return(r=function(t){var r=function(t){if("object"!=n(t)||!t)return t;var r=t[Symbol.toPrimitive];if(void 0!==r){var e=r.call(t,"string");if("object"!=n(e))return e;throw new TypeError("@@toPrimitive must return a primitive value.")}return String(t)}(t);return"symbol"==n(r)?r:r+""}(r))in t?Object.defineProperty(t,r,{value:e,enumerable:!0,configurable:!0,writable:!0}):t[r]=e,t}e(30);var a=e(364),c=e(603),u=e(535),f=e(192),s=e(972),l=e(971),h=e(65).setLogging;t.exports=function(t){for(var r=1;r<arguments.length;r++){var e=null!=arguments[r]?arguments[r]:{};r%2?o(Object(e),!0).forEach((function(r){i(t,r,e[r])})):Object.getOwnPropertyDescriptors?Object.defineProperties(t,Object.getOwnPropertyDescriptors(e)):o(Object(e)).forEach((function(r){Object.defineProperty(t,r,Object.getOwnPropertyDescriptor(e,r))}))}return t}({languages:f,OEM:s,PSM:l,createScheduler:a,createWorker:c,setLogging:h},u)},910:(t,r,e)=>{"use strict";var n=e(70),o=0;t.exports=function(t){var r=t.id,e=t.action,i=t.payload,a=void 0===i?{}:i,c=r;return void 0===c&&(c=n("Job",o),o+=1),{id:c,action:e,payload:a}}},938:t=>{"use strict";function r(t){return r="function"==typeof Symbol&&"symbol"==typeof Symbol.iterator?function(t){return typeof t}:function(t){return t&&"function"==typeof Symbol&&t.constructor===Symbol&&t!==Symbol.prototype?"symbol":typeof t},r(t)}t.exports=function(t){var e={};return"undefined"!=typeof WorkerGlobalScope?e.type="webworker":"object"===("undefined"==typeof document?"undefined":r(document))?e.type="browser":"object"===("undefined"==typeof process?"undefined":r(process))&&(e.type="node"),void 0===t?e:e[t]}},971:t=>{"use strict";t.exports={OSD_ONLY:"0",AUTO_OSD:"1",AUTO_ONLY:"2",AUTO:"3",SINGLE_COLUMN:"4",SINGLE_BLOCK_VERT_TEXT:"5",SINGLE_BLOCK:"6",SINGLE_LINE:"7",SINGLE_WORD:"8",CIRCLE_WORD:"9",SINGLE_CHAR:"10",SPARSE_TEXT:"11",SPARSE_TEXT_OSD:"12",RAW_LINE:"13"}},972:t=>{"use strict";t.exports={TESSERACT_ONLY:0,LSTM_ONLY:1,TESSERACT_LSTM_COMBINED:2,DEFAULT:3}}},r={};function e(n){var o=r[n];if(void 0!==o)return o.exports;var i=r[n]={id:n,loaded:!1,exports:{}};return t[n].call(i.exports,i,i.exports,e),i.loaded=!0,i.exports}return e.nmd=t=>(t.paths=[],t.children||(t.children=[]),t),e(877)})()));
//# sourceMappingURL=tesseract.min.js.map
// ocr.js - OCR 识别模块（tesseract.js + html2canvas 通过 manifest 注入）

(() => {
  'use strict';

  if (window.__xxtOcrLoaded) return;
  window.__xxtOcrLoaded = true;

  let workerPromise = null;

  function isReady() {
    return !!window.Tesseract && !!window.html2canvas;
  }

  function getWorker() {
    if (!workerPromise && window.Tesseract) {
      const initialization = Promise.resolve().then(async () => ({
        worker: await window.Tesseract.createWorker('chi_sim'),
        pending: Promise.resolve()
      })).catch(err => {
        if (workerPromise === initialization) workerPromise = null;
        console.error('[XXT OCR] 创建 worker 失败:', err);
        return null;
      });
      workerPromise = initialization;
    }
    return workerPromise;
  }

  // OCR 文本后处理：去除加密字体导致的字间多余空格
  function cleanOcrText(text) {
    if (!text) return text;
    // 去除中文字符之间的空格（如 "深 度 学 习" → "深度学习"）
    let cleaned = text.replace(/([\u4e00-\u9fff])\s+([\u4e00-\u9fff])/g, '$1$2');
    // 多次替换直到没有变化（处理连续空格的情况）
    let prev;
    do {
      prev = cleaned;
      cleaned = cleaned.replace(/([\u4e00-\u9fff])\s+([\u4e00-\u9fff])/g, '$1$2');
    } while (cleaned !== prev);
    // 去除中文和标点之间的空格
    cleaned = cleaned.replace(/([\u4e00-\u9fff])\s+([，。、；：！？（）【】""''《》])/g, '$1$2');
    cleaned = cleaned.replace(/([，。、；：！？（）【】""''《》])\s+([\u4e00-\u9fff])/g, '$1$2');
    // 合并多余空格
    cleaned = cleaned.replace(/\s{2,}/g, ' ');
    return cleaned.trim();
  }

  async function recognize(imageSource, initialization = getWorker()) {
    const session = await initialization;
    if (!session) return null;

    const job = session.pending.then(() => session.worker.recognize(imageSource));
    session.pending = job.catch(() => {});
    try {
      const result = await job;
      return cleanOcrText(result.data.text.trim());
    } catch (err) {
      console.error('[XXT OCR] 识别失败:', err);
      return null;
    }
  }

  async function recognizeElement(el, {ignoreElements} = {}) {
    if (!window.html2canvas) return null;

    try {
      const initialization = getWorker();
      const canvas = await window.html2canvas(el, {
        backgroundColor: '#ffffff',
        scale: 2,
        logging: false,
        useCORS: true,
        allowTaint: true,
        ignoreElements,
        onclone: (doc, clonedEl) => {
          // 移除克隆文档中加载失败的样式表
          doc.querySelectorAll('link[rel="stylesheet"]').forEach(link => {
            const href = link.href || '';
            if (href.includes('.cssx?') || href.includes('work-css-tpl')) {
              link.remove();
            }
          });
          // 确保克隆元素的字体能正确渲染
          clonedEl.style.fontFamily = 'sans-serif';
        }
      });

      return await recognize(canvas, initialization);
    } catch (err) {
      console.error('[XXT OCR] 截图识别失败:', err);
      return null;
    }
  }

  async function recognizeImagesInElement(el, onProgress) {
    const images = el.querySelectorAll('img');
    if (images.length === 0) return null;

    const texts = [];
    for (let i = 0; i < images.length; i++) {
      const img = images[i];
      if (onProgress) onProgress(i + 1, images.length);

      if (!img.complete) {
        await new Promise(r => {
          img.onload = r;
          img.onerror = r;
          setTimeout(r, 1000);
        });
      }

      if (img.naturalWidth < 20 || img.naturalHeight < 20) continue;

      const text = await recognize(img.src);
      if (text) texts.push(text);
    }
    return texts.length > 0 ? texts.join('\n') : null;
  }

  window.xxtOcr = {
    isReady,
    recognize: imageSource => recognize(imageSource),
    recognizeElement,
    recognizeImagesInElement,
    cleanOcrText,
    terminate: async () => {
      const initialization = workerPromise;
      workerPromise = null;
      const session = await initialization;
      if (session) await session.worker.terminate();
    }
  };
})();

// Homework editor integration through the site's own editor and answer-state callbacks.
(() => {
  'use strict';
  window.__xxtCreatePageAdapter=helpers=>{
    let epoch=0;
    function visible(node) {
      for(let n=node;n;n=n.parentElement){
        if(n.hidden || n.getAttribute('aria-hidden')==='true')return false;
        const style=getComputedStyle(n);
        if(style.display==='none' || style.visibility==='hidden' ||
           style.visibility==='collapse' || style.opacity==='0' || style.contentVisibility==='hidden')return false;
      }
      return true;
    }
    function grade(element) {
      if(location.pathname!=='/mooc-ans/mooc2/work/dowork' || !element) return '';
      const right=[...element.querySelectorAll('.mark_answer .marking_dui')].some(visible);
      const wrong=[...element.querySelectorAll('.mark_answer .marking_cuo')].some(visible);
      if(right && wrong) return 'ambiguous';
      return right?'right':wrong?'wrong':'';
    }
    function publishedChoice(element) {
      if(grade(element)!=='wrong')return '';
      const labels=[...element.querySelectorAll('.mark_answer .mark_key i')].filter(n=>
        /^(?:正确答案|参考答案|correct answer|reference answer)\s*[:：]?$/i.test(n.textContent.trim()) && visible(n));
      if(labels.length!==1)return '';
      const label=labels[0], field=label.parentElement;
      if(field.querySelector('img,math,svg,canvas') || field.querySelectorAll('i').length!==1)return '';
      const key=[...field.childNodes].filter(n=>n!==label && (n.nodeType===3 || (n.nodeType===1 && visible(n))))
        .map(n=>n.nodeType===3?n.textContent:(n.innerText??n.textContent)).join('').normalize('NFKC')
        .replace(/[,、;；\s]/g,'').toUpperCase();
      return /^[A-Z]+$/.test(key) && new Set(key).size===key.length ? key : '';
    }
    function context(element){
      if(location.pathname!=='/mooc-ans/mooc2/work/dowork'||!element?.querySelector('.edui-editor iframe'))return null;
      const qid=element.id?.match(/^question(\d+)$/)?.[1],card=qid&&document.getElementById('answerSheet'+qid);
      if(!qid||!card)return null;
      const fields=[...element.querySelectorAll('textarea[id]')].filter(n=>new RegExp('^(?:answerEditor'+qid+'\\d*|answer'+qid+')$').test(n.id));
      if(!fields.length)throw Error('没有找到可核对的编辑器字段。');
      const expected=fields.map(field=>{const frames=[...field.parentElement.querySelectorAll('.edui-editor iframe')];if(frames.length!==1||!frames[0].contentDocument?.body)throw Error('编辑器尚未完整加载。');const copy=frames[0].contentDocument.body.cloneNode(true);copy.querySelectorAll('br').forEach(n=>n.replaceWith('\n'));return copy.textContent.replace(/\r\n?/g,'\n').trim();});
      return {qid,card,fields:fields.map(n=>n.id),expected};
    }
    function request(ctx,action,values){
      if(document.documentElement.getAttribute('data-xxt-homework-editor-bridge')!=='1.2.17')return Promise.resolve({ok:false,error:'编辑器同步组件未就绪，请重新加载扩展并刷新作业页。'});
      return new Promise(resolve=>{
        const nonce=crypto.randomUUID(),finish=result=>{clearTimeout(timer);document.removeEventListener('xxt-homework-editor-response',receive);resolve(result);};
        const receive=event=>{try{const result=JSON.parse(event.detail);if(result.nonce===nonce)finish(result);}catch{}};
        const timer=setTimeout(()=>finish({ok:false,error:'编辑器同步超时。'}),3000);
        document.addEventListener('xxt-homework-editor-response',receive);
        document.dispatchEvent(new CustomEvent('xxt-homework-editor-request',{detail:JSON.stringify({nonce,action,qid:ctx.qid,fields:ctx.fields,expected:ctx.expected,...(values?{values}:{})})}));
      });
    }
    let protectedQuestions=new WeakMap();
    function preserve(element,message){
      protectedQuestions.set(element,{answered:true,protected:true,reason:message+' 本题已保留，请人工核对；其余题目继续。'});
      helpers.log('⚠ '+protectedQuestions.get(element).reason);
    }
    async function synchronizeExisting(){
      const token=epoch;
      protectedQuestions=new WeakMap();
      for(const element of document.querySelectorAll('.questionLi[id^="question"]')){
        if(token!==epoch)return false;
        const type=element.getAttribute('typename')||element.querySelector('.colorShallow')?.textContent||'';
        if(!/填空|简答|论述|问答/.test(type))continue;
        try{
          const ctx=context(element);if(!ctx||!ctx.expected.some(Boolean))continue;
          const result=await request(ctx,'sync');if(token!==epoch)return false;
          if(!result.ok){preserve(element,result.error||'已有文字同步未确认。');continue;}
          if(!result.complete){preserve(element,'已有部分文字，尚未填完整。');continue;}
          helpers.log('已核对已有文字、提交字段与右侧答题状态。');
        }catch(error){if(token!==epoch)return false;preserve(element,error.message||'本题编辑器未就绪。');}
      }
      return token===epoch;
    }
    async function autoFillAnswer(question,answer){
      const token=epoch;
      if(protectedQuestions.has(question.element)){helpers.log(protectedQuestions.get(question.element).reason);return false;}
      try{
        const ctx=/填空|简答|论述|问答/.test(question.type||'')?context(question.element):null;
        if(ctx){const values=/填空/.test(question.type)?String(answer).split('|').map(s=>s.trim()):[String(answer).replace(/\r\n?/g,'\n').trim()];const result=await request(ctx,'set',values);if(token!==epoch)return false;if(!result.ok){helpers.log('⚠ '+result.error);return false;}return result.complete&&result.cardActive;}
        const ok=await helpers.fillAnswerControls(question,answer),qid=question.element?.id?.match(/^question(\d+)$/)?.[1],card=qid&&document.getElementById('answerSheet'+qid);
        if(ok&&card&&!card.classList.contains('active')){helpers.log('选项已变化，但右侧答题状态未确认，不计为填答成功。');return false;}return ok;
      }catch(error){helpers.log(error.message);return false;}
    }
    return {kind: 'homework',grade,publishedChoice,synchronizeExisting,autoFillAnswer,answerState:element=>protectedQuestions.get(element)||null,reset:()=>{epoch++;},onStop:()=>{epoch++;}};
  };
})();

// content.js - 注入学习通作业页面，提取题目 + 浮窗显示答案

(function () {
  'use strict';

  const PLUGIN_VERSION = (chrome?.runtime?.getManifest?.()?.version || '1.2.39') + '-local';

  // 四套界面主题：auto（跟随系统）/ light（浅色毛玻璃）/ paper（暖纸护眼）/ dark（石墨暗夜）
  const UI_THEME_KEY = 'xxt_ui_theme_v1';
  const UI_THEME_ORDER = ['auto', 'light', 'paper', 'dark'];
  const UI_THEME_META = {
    auto:  { icon: '◐', label: '跟随系统' },
    light: { icon: '☀', label: '浅色' },
    paper: { icon: '✿', label: '暖纸' },
    dark:  { icon: '☾', label: '暗夜' }
  };
  let uiThemeMode = 'auto';
  const uiDarkQuery = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  const resolveUiTheme = mode => mode === 'auto' ? (uiDarkQuery?.matches ? 'dark' : 'light') : (UI_THEME_META[mode] ? mode : 'light');
  function applyUiTheme() {
    const resolved = resolveUiTheme(uiThemeMode);
    for (const id of ['xxt-float', 'xxt-answer-panel']) {
      const el = document.getElementById(id);
      if (el) el.setAttribute('data-xxt-theme', resolved);
    }
    const btn = document.getElementById('xxt-float-theme');
    if (btn) {
      const meta = UI_THEME_META[uiThemeMode] || UI_THEME_META.auto;
      btn.textContent = `${meta.icon} ${meta.label}`;
      btn.title = `切换配色（当前：${meta.label}）`;
    }
  }
  function saveUiTheme(mode) {
    uiThemeMode = UI_THEME_META[mode] ? mode : 'auto';
    applyUiTheme();
    try { localStorage.setItem(UI_THEME_KEY, uiThemeMode); } catch {}
    try { chrome?.storage?.local?.set?.({ [UI_THEME_KEY]: uiThemeMode }); } catch {}
  }
  function initUiTheme() {
    try {
      const cached = localStorage.getItem(UI_THEME_KEY);
      if (cached && UI_THEME_META[cached]) uiThemeMode = cached;
    } catch {}
    applyUiTheme();
    try {
      const res = chrome?.storage?.local?.get?.(UI_THEME_KEY);
      if (res && typeof res.then === 'function') {
        res.then(data => {
          const saved = data?.[UI_THEME_KEY];
          if (saved && UI_THEME_META[saved] && saved !== uiThemeMode) { uiThemeMode = saved; applyUiTheme(); }
        }).catch(() => {});
      }
    } catch {}
    uiDarkQuery?.addEventListener?.('change', () => { if (uiThemeMode === 'auto') applyUiTheme(); });
    chrome?.storage?.onChanged?.addListener?.((changes, area) => {
      if (area === 'local' && changes[UI_THEME_KEY]) {
        const next = changes[UI_THEME_KEY].newValue;
        if (UI_THEME_META[next]) { uiThemeMode = next; applyUiTheme(); }
      }
    });
  }

  // 防止重复注入
  if (window.__xxtSearcherLoaded) return;
  window.__xxtSearcherLoaded = true;

  let isSearching = false;
  let activeFlow = false;
  let wasStopped = false;
  let lastFlowError = '';
  let flowStats = null;
  const pendingFlowWaits = new Set();
  let requestSequence = 0;
  let pageAdapter = null;
  let currentIndex = 0;
  let totalCount = 0;
  // 记录每题结果
  const questionResults = new Map();

  // 前端答案缓存（localStorage 持久化）
  // Keep legacy answers untouched; their letter mapping cannot be verified.
  const CACHE_KEY = 'xxt_answer_cache_v2';

  // Compare the raw value on each read so another tab's changes are visible.
  let lastCacheText, lastCache;
  function readCache() {
    try {
      const raw=localStorage.getItem(CACHE_KEY) || '{}';
      if (raw!==lastCacheText) {
        lastCache=JSON.parse(raw) || {};
        lastCacheText=raw;
      }
      return lastCache;
    } catch { return {}; }
  }
  function loadCache() { return {...readCache()}; }

  // 启动时清理格式不合法的旧缓存（单选题缓存了长文本等）
  function cleanupBadCache() {
    const cache = loadCache();
    let cleaned = 0;
    for (const [title, answer] of Object.entries(cache)) {
      if (!answer || typeof answer !== 'string') {
        delete cache[title];
        cleaned++;
        continue;
      }
      // v2 缓存键包含题型，简答题允许完整长文本。
      try {
        const cacheType = JSON.parse(title)[0];
        if (/简答|论述|问答/.test(cacheType || '')) continue;
      } catch (e) { /* 旧键继续按原规则处理。 */ }
      // 单选题缓存了多个字母以外的内容
      if (/^[A-Z]$/.test(answer)) continue; // 合法
      if (/^[A-Z]{2,6}$/.test(answer) && new Set(answer).size === answer.length) continue; // 多选合法
      if (answer === '对' || answer === '错') continue; // 判断合法
      if (answer.includes('|') && answer.split('|').every(s => s.trim().length > 0)) continue; // 填空合法
      // 单个文字答案也算合法（填空题单空）
      if (answer.length <= 20 && !answer.includes('，') && !answer.includes('。') && !answer.includes('、')) continue;
      // 不合法，清理
      delete cache[title];
      cleaned++;
    }
    if (cleaned > 0) {
      saveCache(cache);
      console.log(`[XXT] 清理了 ${cleaned} 条格式不合法的缓存`);
    }
  }

  function saveCache(cache) {
    const raw=JSON.stringify(cache);
    localStorage.setItem(CACHE_KEY, raw);
    lastCacheText=raw;
    lastCache=cache;
  }

  const corrections = globalThis.XxtAnswerCorrections;
  let correctionRecords = [], correctionScope = '', correctionBusy = false;
  let activeCacheNamespace = '';
  function getCorrection(question) {
    return corrections?.resolve(correctionRecords,question,correctionScope) || null;
  }
  function synchronizeCorrectionCache() {
    if(!corrections || !correctionScope || !correctionRecords.length) return;
    const result=corrections.reconcileCache(readCache(),correctionRecords,correctionScope,activeCacheNamespace);
    if(result.changed) saveCache(result.cache);
  }
  function clearRelatedCache(question) {
    clearCorrectionKeys(new Set([corrections.key(question,correctionScope)]));
  }
  function clearCorrectionKeys(keys) {
    if (!keys.size) return;
    const cache=loadCache();
    for(const key of Object.keys(cache)) {
      try {
        const [type,title,options,blankCount,namespace='',imageKey='']=JSON.parse(key);
        const sameScope=corrections.matchesCacheScope(namespace,correctionScope);
        if(sameScope && keys.has(corrections.key({type,title,options,blankCount,imageKey},correctionScope))) delete cache[key];
      } catch { /* unrelated legacy cache */ }
    }
    saveCache(cache);
  }
  chrome?.storage?.onChanged?.addListener((changes,area)=>{
    if(area==='local' && corrections && changes[corrections.STORAGE_KEY]) {
      const next=corrections.withApiScope(changes[corrections.STORAGE_KEY].newValue || [],correctionScope).filter(r=>r && r.scope===correctionScope);
      const remainingKeys = new Set(next.map(corrections.recordKey));
      const removed=new Set(correctionRecords.map(corrections.recordKey).filter(k=>!remainingKeys.has(k)));
      clearCorrectionKeys(removed);
      correctionRecords=corrections.indexed(next);
      synchronizeCorrectionCache();
    }
  });
  function selectCacheNamespace(settings) {
    if (corrections) { correctionScope=corrections.scope(settings); correctionRecords=corrections.indexed(settings.correctionRecords); }
    activeCacheNamespace = globalThis.XxtApiProviders ? globalThis.XxtApiProviders.cacheNamespace(settings) : (settings.provider === 'chatgpt'
      ? `chatgpt:${settings.chatgptAccountId || ''}:${settings.chatgptModel || ''}` : '');
    synchronizeCorrectionCache();
  }

  function getQuestionDelay(settings) {
    const delay = Number(settings.delay) > 0 ? Number(settings.delay) : 800;
    return settings.fastMode === false ? delay : Math.min(delay, 300);
  }

  function normalizeQuestionType(type) {
    return String(type || '').match(/单选题|多选题|判断题|填空题|简答题|论述题|问答题/)?.[0] || String(type || '').trim();
  }

  function cleanQuestionTitle(text) {
    return String(text || '').replace(/^\s*\d+\s*[.．、](?!\d)\s*/, '')
      .replace(/^\s*[\[【(（]?\s*(单选题|多选题|判断题|填空题|简答题|论述题|问答题)(?:\s*[,，]\s*\d+(?:\.\d+)?\s*(?:分|points?))?\s*[\]】)）]?\s*/i, '')
      .replace(/^\s*\d+\s*[.．、](?!\d)\s*/, '')
      .replace(/\s+/g, ' ').trim();
  }

  function questionCacheKey(question) {
    const normalize = value => String(value ?? '').replace(/\s+/g, ' ').trim();
    const parts = [normalize(question.type), normalize(question.title),
      (question.options || []).map(normalize), question.blankCount || 0];
    if (activeCacheNamespace || question.imageKey) parts.push(activeCacheNamespace);
    if(question.imageKey) parts.push(question.imageKey);
    return JSON.stringify(parts);
  }

  function isUsableAnswer(question, answer) {
    if (typeof answer !== 'string' || !answer.trim()) return false;
    return !/简答|论述|问答/.test(question.type || '') || /[\p{L}\p{N}]/u.test(answer);
  }

  function getCacheResult(question, cache) {
    const fixed = corrections?.lookup(correctionRecords, question, correctionScope);
    if (fixed?.error) return null;
    if (fixed) return fixed;
    const answer = (cache || readCache())[questionCacheKey(question)];
    return isUsableAnswer(question, answer) ? {answer} : null;
  }

  function getCacheAnswer(question, cache) {
    return getCacheResult(question, cache)?.answer || null;
  }

  function logCacheHit(index, hit) {
    const source = {platform:'平台公布答案', graded:'平台得分核实', eliminated:'扣分记录排除后唯一答案', manual:'人工纠正'}[hit.correctionSource] || '普通缓存';
    log(`[第${index}题] ✅ 答案: ${hit.answer} [${source}]`);
  }

  function setCacheAnswer(question, answer, batchCache) {
    const correction=corrections?.lookup(correctionRecords,question,correctionScope);
    if(correction?.error) return;
    answer=correction?.answer || answer;
    if (!isUsableAnswer(question, answer)) return;
    const cache = batchCache || loadCache();
    cache[questionCacheKey(question)] = answer;
    if (!batchCache) saveCache(cache);
  }

  // ==================== 通信工具 ====================

  function flowWait(promise, onCancel, timeout = 90000, timeoutMessage = '页面识别等待超时，请重新开始。') {
    const owned = activeFlow;
    if (owned && !isSearching) return Promise.reject(new Error('已停止'));
    return new Promise((resolve, reject) => {
      let settled = false;
      const finish = (fn, value) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        pendingFlowWaits.delete(cancel);
        fn(value);
      };
      const cancel = () => {
        finish(reject, new Error('已停止'));
        onCancel?.();
      };
      const timer = setTimeout(() => {
        finish(reject, new Error(timeoutMessage));
        try { onCancel?.(); } catch { /* A closed background must not keep the UI locked. */ }
      }, timeout);
      if (owned) pendingFlowWaits.add(cancel);
      Promise.resolve(promise).then(value => finish(resolve, value), error => finish(reject, error));
    });
  }

  function sendToBackground(action, data = {}) {
    const requestId = /^(solve|solveBatch|prepareImages)$/.test(action)
      ? `${Date.now()}-${++requestSequence}-${Math.random().toString(36).slice(2)}` : undefined;
    const promise = new Promise((resolve, reject) => {
      chrome.runtime.sendMessage({ action, ...data, ...(requestId ? {requestId} : {}) }, (response) => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
          return;
        }
        try {
        if(action==='solve') response=getCorrection(data) || response;
        if(action==='solveBatch' && Array.isArray(response?.results)) response={...response,results:response.results.map(result=>{
          const q=data.questions.find(q=>q.id===result.id), fixed=q && getCorrection(q);
          return fixed ? {id:result.id,...fixed} : result;
        })};
        resolve(response);
        } catch(error) { reject(error); }
      });
    });
    const result = flowWait(promise, requestId ? () => {
      try {
        chrome.runtime.sendMessage({action: 'cancelSolve', requestId}, () => { void chrome.runtime.lastError; });
      } catch { /* 页面重载后后台通道可能已关闭。 */ }
    } : null, /^(solve|solveBatch)$/.test(action) ? 360000 : action === 'prepareImages' ? 120000 : 15000,
    action === 'getSettings' ? '读取设置超时，请重新加载扩展后重试。' : '后台请求超时，本轮已结束，可重新开始。');
    const stats=flowStats;
    if (!stats || !requestId) return result;
    const start=performance.now();
    const kind=action==='prepareImages'?'images':'requests';
    if (kind==='requests') stats.calls++;
    return result.finally(()=>{stats[kind]+=performance.now()-start;});
  }

  // 仅对暂时性故障重试；额度、登录和权限错误需要用户处理。
  function isTemporarySolveError(error) {
    const text = String(error || '');
    if (/额度|用量|登录|授权|权限|未启动|未配置|未选模型|不在.*可用|usage_limit|usage_unavailable|insufficient_quota|invalid_grant|access_denied|HTTP\s*40[13]/i.test(text)) return false;
    return /server_is_overloaded|overload|server_error|internal_server_error|rate_limit|服务繁忙|服务器繁忙|超时|timeout|timed out|network|failed to fetch|fetch failed|网络|stream_interrupted|响应流|未完整结束|生成未完成|HTTP\s*(429|5\d\d)/i.test(text);
  }

  function canRepairSolveError(error) {
    return isTemporarySolveError(error) || /答案.*(?:为空|格式无效|分隔符)|返回答案.*空/.test(String(error || ''));
  }

  async function solveWithRetry(question, index, maxRetries = 2, tryAlternative = false) {
    for (let attempt = 0; attempt <= maxRetries && isSearching; attempt++) {
      let result;
      try {
        verifyImageQuestion(question);
        result = await sendToBackground('solve', {
          title: question.title, options: question.options || [],
          type: question.type || '', blankCount: question.blankCount || 0, imageKey:question.imageKey || '', vision:question.vision || [],
          ...(tryAlternative ? {tryAlternative:true} : {})
        });
      } catch (error) { result = {error: error.message || '题目请求失败'}; }
      if (!isSearching) return {cancelled: true};
      result = result || {error: '返回答案为空，请重新搜题'};
      if (!result.error && !isUsableAnswer(question, result.answer)) result.error = '返回答案为空或只有分隔符，请重新搜题';
      if (!result.error) return result;
      result.repairable = canRepairSolveError(result.error);
      if (!isTemporarySolveError(result.error) || attempt === maxRetries) return result;
      const wait = [5000, 15000][attempt];
      log(`[第${index}题] ⏳ 请求暂时失败：${result.error} 等待 ${wait / 1000} 秒后重试（${attempt + 1}/${maxRetries}）`);
      await abortableDelay(wait);
    }
    return {cancelled: true};
  }

  // 每次流程末尾只补查一轮；按当前页面判断，保护运行期间新填入的答案。
  async function repairUnanswered(items, {fill = false, delay = 800} = {}) {
    const remaining = [];
    let repaired = 0;
    log(fill ? '─── 最后检查：补查并补填漏题 ───' : '─── 最后检查：补查无答案题目 ───');
    for (let i = 0; i < items.length && isSearching; i++) {
      const item = items[i];
      const q = {index: item.index || i + 1, element: item.element || item.el,
        title: item.title ?? item.ocrTitle, options: item.options || item.ocrOpts || [],
        type: item.type || item.questionType || '', blankCount: item.blankCount || 0, imageKey:item.imageKey,vision:item.vision,imageSignature:item.imageSignature};
      const existing = getAnswerState(q.element, q.type);
      if (existing.protected) {
        remaining.push(q.index);
        if (fill) questionResults.set(q.index,{status:'fail',answer:null});
        log(`[第${q.index}题] ${existing.reason}`);
        continue;
      }
      if (existing.answered) {
        if (fill && item.fillAttempted && pageAdapter?.kind==='homework' && /单选|多选/.test(q.type)) {
          const id=q.element.id.match(/^question(\d+)$/)?.[1];
          const card=id && document.getElementById('answerSheet'+id);
          const letters=String(item.answer||'').toUpperCase().replace(/[,，、\s]/g,'');
          if (!matchesChoice(choiceControls(q),[...letters]) || (card && !card.classList.contains('active'))) {
            remaining.push(q.index);
            questionResults.set(q.index,{status:'fail',answer:item.answer});
            log('[第'+q.index+'题] 选中项或答题卡与预期不符，需人工核对。');
          }
        }
        continue;
      }
      if(hasImageQuestion(q.element)&&!q.imageKey){remaining.push(q.index);questionResults.set(q.index,{status:'fail',answer:null});log(`[第${q.index}题] 原图未就绪，保留为待处理；不会用文字 OCR 猜测公式。`);continue;}
      if (!fill && questionResults.get(q.index)?.status === 'success') continue;
      if (!isSearching) break;
      if (!q.title || (/单选|多选|判断/.test(q.type) && q.options.length < 2)) {
        log(`[第${q.index}题] 🔄 补查题干和选项识别`);
        try {
          const titleEl = questionHeading(q.element);
          if (!q.title && titleEl) {
            q.title = await readQuestionHeading(titleEl);
          }
          if (/单选|多选|判断/.test(q.type) && q.options.length < 2) q.options = await recognizeQuestionOptions(q.element);
        } catch { /* 识别失败保留题号，不能猜测题干或选项。 */ }
      }
      if (!isSearching) break;
      if (!q.title || (/单选|多选|判断/.test(q.type) && q.options.length < 2)) {
        remaining.push(q.index);
        questionResults.set(q.index, {status: 'fail', answer: null});
        log(`[第${q.index}题] ⚠ 识别仍不完整，需要手动检查`);
        continue;
      }
      if (q.type.includes('填空') && !q.blankCount) q.blankCount = (q.title.match(/_{2,}|＿{2,}|…{2,}/g) || []).length;
      const correction=corrections?.lookup(correctionRecords,q,correctionScope);
      if(correction?.error) {remaining.push(q.index);log(`[第${q.index}题] ${correction.error}`);continue;}
      let answer = correction?.answer || item.answer || getCacheAnswer(q);
      if (!answer && item.retryAllowed !== false) {
        await abortableDelay(Math.max(1000, delay));
        if (!isSearching) break;
        // 等待期间用户可能已自行作答。
        if (shouldSkipQuestion(q.element, q.type)) continue;
        log(`[第${q.index}题] 🔄 补查答案（仅一轮）`);
        const result = await solveWithRetry(q, q.index, 0);
        if (!isSearching || result.cancelled) break;
        if (result.error) log(`[第${q.index}题] ⚠ 补查失败：${result.error}`);
        else {
          answer = result.answer;
          item.answer = answer;
          setCacheAnswer(q, answer);
          renderAnswerTag(q, result);
          questionResults.set(q.index, {status: 'success', answer});
        }
      }
      if (!isSearching) break;
      if (!answer) { remaining.push(q.index); continue; }
      if (shouldSkipQuestion(q.element, q.type)) continue;
      if (fill && !await autoFillAnswer(q, answer)) {
        remaining.push(q.index);
        questionResults.set(q.index, {status: 'fail', answer});
        log(`[第${q.index}题] ⚠ 有答案但填答仍失败，需要手动检查`);
      } else {
        repaired++;
        questionResults.set(q.index, {status: 'success', answer});
        log(`[第${q.index}题] ✅ ${fill ? '漏题已补填' : '补查答案'}: ${answer}`);
      }
    }
    if (isSearching) {
      log(`📊 漏题检查: 补回 ${repaired} | 仍待处理 ${remaining.length}`);
      if (remaining.length) log(`⚠ 仍待处理: 第 ${remaining.join(', ')} 题。请处理后再提交。`);
    }
    return {repaired, remaining};
  }

  function canReadQuestionText(element, forStem = false, readStem) {
    if (!element) return false;
    const doc = element.ownerDocument;
    if (doc.getElementById('cxSecretStyle') || doc.querySelector('link[href*="cxsecret" i]')) return false;
    const secret = '[class*="font-cxsecret"], [class*="fontCxSecret"]';
    if (element.closest(secret)) return false;
    const text = forStem ? (readStem?.() ?? semanticStemText(element)) : element.textContent || '';
    if (!text.trim() || /[\uE000-\uF8FF\uFFFC\uFFFD\u{F0000}-\u{FFFFD}\u{100000}-\u{10FFFD}]/u.test(text)) return false;
    const descendants = forStem && globalThis.XxtVision?.stemElements
      ? globalThis.XxtVision.stemElements(element,'*') : element.querySelectorAll('*');
    const needsOcr = `img, svg, canvas, math, object, embed, ${secret}`;
    const view = doc.defaultView;
    if (/secret/i.test(view.getComputedStyle(element).fontFamily)) return false;
    for (const node of descendants) {
      if (node.matches(needsOcr) || /secret/i.test(view.getComputedStyle(node).fontFamily)) return false;
    }
    return true;
  }

  function semanticQuestionText(element){return globalThis.XxtVision?.text?globalThis.XxtVision.text(element):(element.textContent||'');}

  function semanticStemText(element) {
    return globalThis.XxtVision?.stemText?.(element) ?? (element?.textContent || '');
  }

  function stemBody(heading) {
    if (globalThis.XxtVision?.stemBody) return globalThis.XxtVision.stemBody(heading) ?? null;
    return heading?.querySelector('.qtContent') ||
      (heading?.matches('.Zy_TItle') && heading.querySelector('div[class*="fontLabel"], div.clearfix')) || null;
  }

  async function readQuestionText(element, forStem = false, forceOcr = false) {
    if (!element) return null;
    if (!forceOcr) {
      let title;
      const readStem = forStem ? () => (title = semanticStemText(element)) : undefined;
      if (canReadQuestionText(element,forStem,readStem)) return (title ?? semanticQuestionText(element)).trim();
    }
    if (!window.xxtOcr?.isReady()) return null;
    const ignore = forStem && globalThis.XxtVision?.isStemControl;
    const options = ignore ? {ignoreElements:node=>node!==element && element.contains(node) && ignore(node)} : undefined;
    try { return await flowWait(window.xxtOcr.recognizeElement(element,options)); }
    catch { return null; }
  }

  async function readQuestionHeading(heading, forceOcr = false, body = stemBody(heading)) {
    const text = await readQuestionText(body || heading,true,forceOcr);
    return body ? text : cleanQuestionTitle(text);
  }

  async function recognizeQuestionOptions(element) {
    const optionElements = [...element.querySelectorAll('ul.Zy_ulTop > li, div.answerBg')];
    const results = [];
    for (const [index, option] of optionElements.entries()) {
      if (activeFlow && !isSearching) return [];
      const letter = getOptionLetter(option, index);
      const textElement = option.querySelector('a.after, div.after, span.after, .answer_p') || option;
      let text = (await readQuestionText(textElement) || '').trim();
      const visibleLetter = option.querySelector('span[class*="num_option"]')?.textContent.trim().toUpperCase();
      if (textElement === option && /^[A-Z]$/.test(visibleLetter || '')) {
        text = text.replace(new RegExp('^\\s*' + visibleLetter + '[.、．:]?\\s*'), '').trim();
      }
      if (text) results.push(letter + '. ' + text);
    }
    // Partial OCR changes the meaning and numbering of choices; do not send it.
    return results.length === optionElements.length ? results : [];
  }

  const imageQuestions=new WeakMap();
  const titleSelector='h3.mark_name, .mark_name, h3[class*="mark"], div.Zy_TItle, div.stem_answer div.clearfix, .qtContent';
  function questionHeading(element) {
    const vision = globalThis.XxtVision;
    return vision?.questionHeading ? (vision.questionHeading(element) ?? null) : element.querySelector(titleSelector);
  }
  function hasImageQuestion(el, heading = questionHeading(el), body = stemBody(heading)) {
    const vision = globalThis.XxtVision;
    if (!vision) return false;
    return !!(vision.stemElements(body || heading,'img').length ||
      el.querySelector('ul.Zy_ulTop > li img, div.answerBg img'));
  }
  function verifyImageQuestion(q){if(q.imageKey && (!q.vision?.length || !q.element || globalThis.XxtVision.describe(q.element).signature!==q.imageSignature))throw Error('题目原图或选项已变化，请重新识题。');}
  async function readImageQuestion(el,index){
    const V=globalThis.XxtVision,description=V.describe(el),old=imageQuestions.get(el);
    if(old?.signature===description.signature)return {...await flowWait(old.promise),index:index+1,element:el};
    const promise=(async()=>{
      const hint=el.querySelector('span.colorShallow,.colorShallow,span.newZy_TItle');
      const type=normalizeQuestionType(hint?.textContent||el.getAttribute('typename')||guessQuestionType(el,description.options));
      if(!type)throw Error('图片题题型未确认。');
      const blankCount=type.includes('填空')?el.querySelectorAll('input[type="text"],textarea,[contenteditable="true"]').length:0;
      const controller=new AbortController();
      const nativeImages=description.images.filter(image=>new URL(V.imageUrl(image.url)).hostname==='mooc1-api.chaoxing.com');
      const pageImages=description.images.filter(image=>!nativeImages.includes(image));
      const loadPageImages=async()=>{try{return await V.load(pageImages,fetch,AbortSignal.any([controller.signal,AbortSignal.timeout(30000)]));}catch(error){if(controller.signal.aborted)throw error;const result=await sendToBackground('prepareImages',{images:pageImages,localFallback:true});if(result?.error)throw Error(result.error);return result.images;}};
      const files=pageImages.length?await flowWait(loadPageImages(),()=>controller.abort()):[];
      if(nativeImages.length){const result=await sendToBackground('prepareImages',{images:nativeImages});if(result?.error)throw Error(result.error);files.push(...result.images);}
      const loaded={images:description.images.map(image=>files.find(file=>file.label===image.label))};
      if(loaded?.error)throw Error(loaded.error);if(V.describe(el).signature!==description.signature)throw Error('读取原图期间题目已变化，请重试。');
      const q=await V.compose(description,loaded.images,type,blankCount),answerState=getAnswerState(el,type);
      return {...q,imageSignature:description.signature,index:index+1,element:el,answerState,answered:answerState.answered};
    })();imageQuestions.set(el,{signature:description.signature,promise});
    try{return await flowWait(promise);}catch(error){if(imageQuestions.get(el)?.promise===promise)imageQuestions.delete(el);throw error;}
  }

  // ==================== 题目提取 ====================

  async function extractQuestions() {
    const questions = [];
    let qList = document.querySelectorAll('div[id^="question"].questionLi');
    if (qList.length === 0) qList = document.querySelectorAll('div[id^="question"]');
    if (qList.length === 0) qList = document.querySelectorAll('div[id^="sigleQuestionDiv"]');
    if (qList.length === 0) qList = document.querySelectorAll('.singleQuesId');
    if (qList.length === 0) qList = document.querySelectorAll('.TiMu.newTiMu');
    if (qList.length === 0) qList = document.querySelectorAll('.TiMu.divQuestion');
    if (qList.length === 0) qList = document.querySelectorAll('.divQuestion');

    for (let idx = 0; idx < qList.length; idx++) {
      if (activeFlow && !isSearching) break;
      try {
        const q = await extractOneQuestion(qList[idx], idx);
        if (q.title.trim()) questions.push(q);
      } catch(error) {
        if (!hasImageQuestion(qList[idx])) throw error;
        log(`[第${idx + 1}题] 原图不可用，已保留为待处理，其余题目继续：${error.message}`);
      }
    }

    return questions;
  }

  async function extractOneQuestion(el, index) {
    const question = {
      index: index + 1,
      type: '',
      title: '',
      options: [],
      element: el,
      answered: false,
      blankCount: 0
    };


    const heading = questionHeading(el);
    const body = stemBody(heading);
    if (hasImageQuestion(el,heading,body)) return readImageQuestion(el,index);

    const typeSelector = '.colorShallow, .newZy_TItle';
    const typeSpan = heading?.querySelector(typeSelector) || el.querySelector(typeSelector);
    question.type = normalizeQuestionType(typeSpan?.textContent);
    if (heading) {
      const text = semanticStemText(body || heading).trim();
      question.title = body ? text : cleanQuestionTitle(text);
    } else {
      // Some older layouts put the stem directly after the type label.
      const inlineText = [...el.childNodes].filter(node=>node.nodeType===3 || node===typeSpan)
        .map(node=>node.textContent).join('');
      const match = inlineText.match(/(?:\d+[.．、]\s*)?[\[【\(（]?(单选题|多选题|判断题|填空题|简答题|论述题|问答题)[\]】\)）]?\s*(.+)/);
      if (match) {
        question.type = match[1];
        question.title = match[2].replace(/\s+/g, ' ').trim();
      }
    }

    // --- 提取选项 ---
    // 方式1: 作业页 dowork 结构 (div.answerBg)
    const optionEls = el.querySelectorAll('div.answerBg');
    optionEls.forEach((optEl, index) => {
      const letter = getOptionLetter(optEl, index);
      const textEl=optEl.querySelector('a.after, div.after, span.after, .answer_p');
      let optText=semanticQuestionText(textEl || optEl).trim().replace(/\s+/g,' ');
      if(!textEl && letter) optText=optText.replace(new RegExp('^\\s*'+letter+'[.、．:]?\\s*'),'').trim();
      if (optText) question.options.push(letter + '. ' + optText);
    });

    // 方式2: 课程内测页 doHomeWorkNew 结构 (ul.Zy_ulTop > li)
    if (question.options.length === 0) {
      const liOptions = el.querySelectorAll('ul.Zy_ulTop li, ul.Zy_ulTop > li');
      liOptions.forEach((li, index) => {
        const letter = getOptionLetter(li, index);
        // 选项文本在 <a> 标签里
        const aTag = li.querySelector('a.after, a[class*="after"]');
        const optText = aTag ? aTag.textContent.trim() : li.textContent.replace(letter, '').trim();
        if (letter || optText) {
          question.options.push(letter + '. ' + optText);
        }
      });
    }

    // 备用选项提取
    if (question.options.length === 0) {
      const altOptions = el.querySelectorAll('li, label');
      altOptions.forEach(opt => {
        const optText = opt.textContent.trim();
        if (optText && /^[A-Z][、.．\s]/.test(optText)) {
          question.options.push(optText);
        }
      });
    }

    // 如果仍没识别题型，根据内容推断
    if (!question.type) {
      question.type = guessQuestionType(el, question.options);
    }
    question.type = normalizeQuestionType(question.type);

    // --- 统计填空题的空数 ---
    if (question.type.includes('填空')) {
      const blankMatches = question.title.match(/_{2,}|＿{2,}|…{2,}/g);
      if (blankMatches) {
        question.blankCount = blankMatches.length;
      } else {
        // 通过页面上的输入框数量推断
        const inputCount = el.querySelectorAll('input[type="text"], textarea, [contenteditable="true"]').length;
        if (inputCount > 0) question.blankCount = inputCount;
      }
    }

    // --- 识别题目中的图片内容（公式、图表等） ---
    if (window.xxtOcr?.isReady()) {
      const titleContainer = body || heading;
      // The normal image path above has already checked the stem and standard option rows.
      const hasVision = !!globalThis.XxtVision;
      const hasImgInTitle = !hasVision && titleContainer?.querySelector('img');
      const hasImgInOptions = el.querySelector(hasVision ? 'ul.Zy_ulTop li img' : 'div.answerBg img, ul.Zy_ulTop li img');
      if (hasImgInTitle || hasImgInOptions) {
        try {
          // 题干中的图片
          if (hasImgInTitle) {
            const imgText = await flowWait(window.xxtOcr.recognizeImagesInElement(titleContainer));
            if (imgText && imgText.trim()) {
              question.title = question.title ? question.title + ' ' + imgText.trim() : imgText.trim();
            }
          }
          // 选项中的图片
          if (hasImgInOptions) {
            // 作业页选项图片
            const optBgs = el.querySelectorAll('div.answerBg');
            if (optBgs.length > 0) {
              const imgOpts = [];
              optBgs.forEach(optEl => {
                const letter = getOptionLetter(optEl);
                const optText = optEl.textContent.trim();
                const hasImg = optEl.querySelector('img');
                if (hasImg) {
                  // 图片选项：先取已有文本，后面拼接 OCR 结果
                  imgOpts.push({ idx: imgOpts.length, letter, text: optText, el: optEl, hasImg: true });
                } else {
                  imgOpts.push({ idx: imgOpts.length, letter, text: optText, hasImg: false });
                }
              });
              const newOpts = [];
              for (const opt of imgOpts) {
                if (opt.hasImg) {
                  const imgText = await flowWait(window.xxtOcr.recognizeImagesInElement(opt.el));
                  const combined = opt.text + (imgText ? ' ' + imgText.trim() : '');
                  newOpts.push((opt.letter ? opt.letter + '. ' : '') + combined);
                } else {
                  newOpts.push((opt.letter ? opt.letter + '. ' : '') + opt.text);
                }
              }
              if (newOpts.length > 0) question.options = newOpts;
            }
            // 课程内测页选项图片
            const liOpts = el.querySelectorAll('ul.Zy_ulTop > li');
            if (liOpts.length > 0 && optBgs.length === 0) {
              const newOpts = [];
              for (const li of liOpts) {
                const letter = getOptionLetter(li);
                const aTag = li.querySelector('a.after');
                const text = aTag ? aTag.textContent.trim() : li.textContent.replace(letter, '').trim();
                if (li.querySelector('img')) {
                  const imgText = await flowWait(window.xxtOcr.recognizeImagesInElement(li));
                  const combined = text + (imgText ? ' ' + imgText.trim() : '');
                  newOpts.push((letter ? letter + '. ' : '') + combined);
                } else {
                  newOpts.push((letter ? letter + '. ' : '') + text);
                }
              }
              if (newOpts.length > 0) question.options = newOpts;
            }
          }
        } catch (e) { /* 图片 OCR 失败时保留已有文本 */ }
      }
    }

    // --- OCR 截图识别题目（处理字体加密等乱码场景） ---
    if (window.xxtOcr && window.xxtOcr.isReady()) {
      const hasCxSecret = !!document.getElementById('cxSecretStyle');
      if (hasCxSecret) {
        try {
          const ocrTitle = heading && await readQuestionHeading(heading,true,body);
          if (ocrTitle) question.title = ocrTitle;

          // Preserve displayed option letters on both classroom and homework layouts.
          if (el.querySelector('ul.Zy_ulTop > li, div.answerBg')) {
            question.options = await recognizeQuestionOptions(el);
          }
        } catch (e) { /* OCR 失败时保留 DOM 提取结果 */ }
      }
    }

    question.answerState = getAnswerState(el, question.type);
    question.answered = question.answerState.answered;
    return question;
  }

  function guessQuestionType(el, options) {
    if (options.length === 2) {
      const optText = options.join('');
      if (/[对错是否√×✓✗正确错误]/.test(optText)) return '判断题';
    }
    if (options.length > 0) {
      const typeHint = el.textContent;
      if (/多选/.test(typeHint)) return '多选题';
      return '单选题';
    }
    const hasBlank = el.querySelector('input[type="text"], textarea');
    return hasBlank ? '填空题' : '简答题';
  }

  // 只有真实答案才算已作答；富文本空标签和题目元数据不计入。
  function getAnswerState(el, type = '') {
    const nonBlank = value => String(value || '').replace(/[\s\u200B-\u200D\u2060\uFEFF]/g, '').length > 0;
    const hasContent = node => {
      const copy = node.cloneNode(true);
      copy.querySelectorAll('script, style, [data-cke-filler], [data-mce-bogus="all"]').forEach(item => item.remove());
      const placeholder = node.getAttribute?.('data-placeholder') || node.getAttribute?.('placeholder');
      if (placeholder && copy.textContent.trim() === placeholder.trim()) return false;
      return nonBlank(copy.textContent) || !!copy.querySelector('img, svg, video, audio, canvas, math, object, embed');
    };
    const hasStoredContent = value => {
      const template = el.ownerDocument.createElement('template');
      template.innerHTML = value;
      return hasContent(template.content);
    };
    const pageAnswerState = pageAdapter?.answerState?.(el, type);
    if (pageAnswerState) return pageAnswerState;
    const textQuestion = /填空|简答|论述|问答/.test(type);
    if (!textQuestion) {
      if (el.querySelector('span[class*="num_option"].check_answer, span[class*="num_option"].check_answer_dx, div.answerBg.cur, div.answerBg.checked, div.answerBg.selected')) {
        return { answered: true, reason: '选项已选中' };
      }
      if (el.querySelector('input[type="radio"]:checked, input[type="checkbox"]:checked')) {
        return { answered: true, reason: '选项已选中' };
      }
    }
    for (const input of el.querySelectorAll('input[type="hidden"][name]')) {
      // answerId/answerCount/answertype 是元数据。仅识别答案字段本身。
      if (/^answer(?:\d+(?:_\d+)*|_\d+(?:_\d+)*|\[\d+\])?$/i.test(input.name) && hasStoredContent(input.value)) {
        return { answered: true, reason: '答案字段已有内容' };
      }
    }
    for (const editable of el.querySelectorAll('[contenteditable="true"]')) {
      if (hasContent(editable)) return { answered: true, reason: '编辑框已有内容' };
    }
    for (const frame of el.querySelectorAll('iframe')) {
      try {
        const doc = frame.contentDocument;
        if (!doc?.body) continue;
        const editors = doc.body.matches('[contenteditable="true"]') || doc.designMode === 'on'
          ? [doc.body] : [...doc.body.querySelectorAll('[contenteditable="true"]')];
        if (editors.some(hasContent)) return { answered: true, reason: '富文本编辑框已有内容' };
      } catch (e) { /* 跨域说明/附件不影响其他答案区域的判断。 */ }
    }
    const inputSelector = /简答|论述|问答/.test(type) ? 'textarea' : 'input[type="text"], textarea';
    for (const input of el.querySelectorAll(inputSelector)) {
      if (nonBlank(input.value)) return { answered: true, reason: '输入框已有内容' };
    }
    return { answered: false, reason: '尚无答案内容' };
  }

  function isAlreadyAnswered(el, type = '') {
    return getAnswerState(el,type).answered;
  }

  function shouldSkipQuestion(el, type = '') {
    const state=getAnswerState(el,type);
    return state.answered || state.protected;
  }


  // ==================== 答案面板 ====================

  let answerPanelVisible = false;

  async function toggleAnswerPanel() {
    if (typeof chrome !== 'undefined' && chrome.runtime?.sendMessage) selectCacheNamespace(await sendToBackground('getSettings'));
    answerPanelVisible = !answerPanelVisible;

    let panel = document.getElementById('xxt-answer-panel');
    if (!panel) {
      panel = document.createElement('div');
      panel.id = 'xxt-answer-panel';
      panel.setAttribute('data-xxt-theme', resolveUiTheme(uiThemeMode));
      document.body.appendChild(panel);
    } else {
      panel.setAttribute('data-xxt-theme', resolveUiTheme(uiThemeMode));
    }

    if (answerPanelVisible) {
      await renderAnswerPanel(panel);
      panel.classList.add('open');
    } else {
      panel.classList.remove('open');
    }
  }

  async function renderAnswerPanel(panel) {
    const cache = loadCache();
    const questions = await extractQuestions();
    const entries = questions.map(q => {
      const answer = getCacheAnswer(q, cache);
      const fixed = getCorrection(q);
      const audit = fixed && pageAdapter?.auditChoice?.(q, fixed.answer);
      return { index: q.index, type: q.type, title: q.title, options: q.options, answer: answer || null, fixed, audit };
    });

    let html = `<div class="xxt-ap-header">
      <span>${corrections ? '答案与纠正' : '答案缓存'} (${Object.keys(cache).length} 条模型缓存)</span>
      <button id="xxt-ap-close">&times;</button>
    </div>`;

    if (entries.length === 0) {
      html += '<div class="xxt-ap-empty">暂无题目数据</div>';
    } else {
      const audited = entries.filter(e => e.audit);
      if (audited.length) {
        const differing = audited.filter(e => e.audit.state === 'different').map(e => e.index);
        const confirmed = audited.filter(e => e.audit.state === 'saved').length;
        html += `<p class="xxt-ap-audit-summary">本页可核对纠正 ${audited.length} 题，已保存且一致 ${confirmed} 题。${differing.length ? '与纠正不符的题号：' + differing.join('、') + '。' : ''}</p>`;
      }
      html += '<div class="xxt-ap-list">';
      entries.forEach(e => {
        const statusClass = e.answer ? 'has-answer' : 'no-answer';
        const sourceBadge = e.fixed ? `<span class="xxt-ap-source">${({platform:'平台公布答案',graded:'平台得分核实',eliminated:'排除后唯一答案'}[e.fixed.correctionSource] || '人工纠正')}</span>` : '';
        html += `<div class="xxt-ap-item ${statusClass}">
          <div class="xxt-ap-num"><span>第${e.index}题 <span class="xxt-ap-type">${e.type}</span></span>${sourceBadge}</div>
          <div class="xxt-ap-title">${escapeHtml(e.title)}</div>
          ${e.audit ? '<div class="xxt-ap-audit-msg">' + escapeHtml(e.audit.message) + '</div>' : ''}
          <div class="xxt-ap-answer">${e.answer ? '<b>' + escapeHtml(e.answer) + '</b>' : '<span class="xxt-ap-pending">暂无可填答案</span>'}</div>
          ${corrections ? `<details><summary>纠正答案</summary><div class="xxt-ap-opts">${e.options.map(o=>escapeHtml(o)).join('<br>')}</div><textarea data-correction-input="${e.index}" placeholder="单选填字母，多选填多个字母；填空用 | 分隔，简答可填写完整内容">${escapeHtml(e.answer || '')}</textarea><div class="xxt-ap-corr-actions"><button data-correction-save="${e.index}">保存纠正</button>${e.fixed ? `<button class="xxt-btn-danger-ghost" data-correction-remove="${e.index}">撤销纠正并清除此题模型缓存</button>` : ''}</div></details>` : ''}
        </div>`;
      });
      html += '</div>';
    }

    if(corrections) html += '<p class="xxt-correction-hint">纠正答案优先使用，仅更新本机记录，不会改动页面已选答案或已交试卷。</p><div id="xxt-correction-status" role="status"></div>';
    html += `<button id="xxt-ap-clear-cache">${corrections ? '清空模型缓存（保留纠正）' : '清空缓存'}</button>`;
    panel.innerHTML = html;

    panel.querySelector('#xxt-ap-close').addEventListener('click', () => toggleAnswerPanel());
    for(const button of panel.querySelectorAll('[data-correction-save],[data-correction-remove]')) {
      button.disabled=isSearching || activeFlow || correctionBusy;
      button.addEventListener('click',async()=>{
        const status=panel.querySelector('#xxt-correction-status');
        if(isSearching || activeFlow || correctionBusy) {status.textContent='请先停止搜题，再纠正答案。';return;}
        correctionBusy=true;button.disabled=true;
        const index=Number(button.dataset.correctionSave || button.dataset.correctionRemove);
        const q=questions.find(q=>q.index===index);
        try {
          const remove=!!button.dataset.correctionRemove;
          const answer=panel.querySelector(`[data-correction-input="${index}"]`).value;
          const result=await sendToBackground(remove?'removeCorrection':'saveCorrection',{expectedScope:correctionScope,question:{title:q.title,type:q.type,options:q.options,blankCount:q.blankCount || 0,imageKey:q.imageKey || ''},answer});
          if(result?.error) throw Error(result.error);
          clearRelatedCache(q);correctionRecords=corrections.indexed(result.records);
          synchronizeCorrectionCache();
          q.element.querySelector('.xxt-answer-tag')?.remove();
          const fixed=getCorrection(q);if(fixed) renderAnswerTag(q,fixed);
          log(remove?`第${index}题已撤销纠正并清除旧缓存`:`第${index}题纠正已保存`);
          await renderAnswerPanel(panel);
          panel.querySelector('#xxt-correction-status').textContent=remove?'已撤销；下次重新搜题。':'已保存；之后优先使用纠正答案。';
        } catch(error) {status.textContent=error.message;}
        finally {correctionBusy=false;for(const b of panel.querySelectorAll('[data-correction-save],[data-correction-remove]')) b.disabled=isSearching || activeFlow;}
      });
    }
    panel.querySelector('#xxt-ap-clear-cache').addEventListener('click', async () => {
      if (confirm('确定清空所有答案缓存？')) {
        localStorage.removeItem(CACHE_KEY);
        if(corrections) await sendToBackground('clearModelCache');
        renderAnswerPanel(panel);
        log('🗑️ 答案缓存已清空');
      }
    });
  }

  // ==================== 预览题目（调试用） ====================

  async function previewQuestions() {
    // 清除旧的高亮
    document.querySelectorAll('.xxt-debug-tag').forEach(el => el.remove());
    document.querySelectorAll('div[id^="question"]').forEach(el => {
      el.style.outline = '';
      el.style.outlineOffset = '';
    });
    document.querySelectorAll('.TiMu').forEach(el => {
      el.style.outline = '';
      el.style.outlineOffset = '';
    });

    const questions = await extractQuestions();

    if (questions.length === 0) {
      log('⚠ 未检测到任何题目');
      return;
    }

    log(`📋 解析到 ${questions.length} 道题目：`);
    log('─'.repeat(40));

    questions.forEach(q => {
      log(`【第 ${q.index} 题】[${q.type}]`);
      log(`  题干: ${q.title}`);
      if (q.options.length > 0) {
        q.options.forEach((opt, i) => {
          log(`  ${String.fromCharCode(65 + i)}: ${opt}`);
        });
      } else {
        log(`  (无选项)`);
      }

      // 在页面 DOM 上标记高亮
      if (q.element) {
        const tag = document.createElement('div');
        tag.className = 'xxt-debug-tag';
        tag.innerHTML = `<b>[${q.type}]</b> 答案区 → ${q.options.length > 0 ? q.options.length + '个选项' : '无选项'}`;
        q.element.style.outline = '2px solid #a8d8ea';
        q.element.style.outlineOffset = '2px';
        q.element.insertBefore(tag, q.element.firstChild);
      }
    });

    log('─'.repeat(40));
    log(`✅ 预览完成，共 ${questions.length} 题`);
    log('题目已在页面中高亮标记，检查完毕后可刷新页面清除');
  }

  // ==================== 搜题主流程 ====================

  async function startSearch() {
    if (isSearching || activeFlow || correctionBusy) return;

    activeFlow = true;
    isSearching = true;
    wasStopped = false;
    lastFlowError = '';
    currentIndex = 0;
    totalCount = 0;
    updateFloatBtn();
    try {
    const questions = await extractQuestions();
    if (!isSearching) return;
    if (questions.length === 0) {
      log('未检测到题目，请确认当前页面是作业页');
      return;
    }
    totalCount = questions.length;
    questionResults.clear();
    updateFloatBtn();
    log(`开始搜题，共 ${totalCount} 道`);
    const settings = await sendToBackground('getSettings');
    selectCacheNamespace(settings);
    if (pageAdapter?.synchronizeExisting && !await pageAdapter.synchronizeExisting()) return;
    log(settings.provider === 'chatgpt' ? `当前服务：ChatGPT 订阅（${settings.chatgptModel || '未选模型'}）` : `当前服务：API（${settings.model || '默认模型'}）`);
    const delay = getQuestionDelay(settings);

      for (let i = 0; i < questions.length; i++) {
        if (!isSearching) break;
        currentIndex = i + 1;
        updateFloatBtn();

        const q = questions[i];

        // 跳过已答过的题目
        if (shouldSkipQuestion(q.element, q.type)) {
          log(`[第${currentIndex}题] 已答过（${q.answerState?.reason || "已有答案"}），跳过`);
          continue;
        }

        log(`[第${currentIndex}题] 📖 ${q.title.substring(0, 60)}${q.title.length > 60 ? '...' : ''}`);

        if (q.options.length > 0) {
          log(`[第${currentIndex}题] 📋 ${q.options.map((o, j) => String.fromCharCode(65 + j) + '.' + o.substring(0, 20)).join(' | ')}`);
        }

        // 先查前端缓存
        const hit = getCacheResult(q);
        if (hit) {
          const cached = hit.answer;
          logCacheHit(currentIndex, hit);
          questionResults.set(currentIndex, { status: 'success', answer: cached });
          renderAnswerTag(q, { answer: cached });
          continue;
        }

        // 调用 AI
        log(`[第${currentIndex}题] 🔍 正在搜索答案...`);
        const searchStart = Date.now();
        const result = await solveWithRetry(q, currentIndex);
        const searchTime = ((Date.now() - searchStart) / 1000).toFixed(1);

        if (!isSearching) break;

        if (!result.error && !isUsableAnswer(q, result.answer)) result.error = '返回答案为空或只有分隔符，请重新搜题';
        if (result.error) {
          q.retryAllowed = result.repairable;
          log(`[第${currentIndex}题] ❌ 搜索失败 (${searchTime}s): ${result.error}`);
          questionResults.set(currentIndex, { status: 'fail', answer: null });
          continue;
        }

        log(`[第${currentIndex}题] ✅ 答案: ${result.answer} (${searchTime}s)`);
        // 存入前端缓存
        setCacheAnswer(q, result.answer);
        questionResults.set(currentIndex, { status: 'success', answer: result.answer });

        // 渲染到页面题目旁边
        renderAnswerTag(q, result);

        // 延迟
        if (i < questions.length - 1 && isSearching) {
          await abortableDelay(delay);
        }
      }

      const repair = isSearching ? await repairUnanswered(questions, {delay}) : null;
      if (isSearching) {
        log(repair.remaining.length ? '⚠ 搜题结束，仍有无答案题目需要检查。' : '🎉 全部搜题完成！');
        showSummary();
      }
    } catch (err) {
      if (!wasStopped) { lastFlowError = err.message; log('❌ 运行错误: ' + err.message); }
    } finally {
      activeFlow = false;
      isSearching = false;
      if (!wasStopped) totalCount = currentIndex;
      updateFloatBtn();
    }
  }

  function stopSearch() {
    pageAdapter?.onStop?.();
    isSearching = false;
    wasStopped = true;
    for (const cancel of [...pendingFlowWaits]) cancel();
    if (window.__xxtDelayResolve) {
      window.__xxtDelayResolve();
      window.__xxtDelayResolve = null;
    }
    updateFloatBtn();
    log('⏹ 已停止，已保存答案保留；可再次点击一键搜题');
  }

  function abortableDelay(ms) {
    return new Promise(resolve => {
      const finish = () => {
        clearTimeout(timer);
        if (window.__xxtDelayResolve === finish) window.__xxtDelayResolve = null;
        resolve();
      };
      const timer = setTimeout(finish, ms);
      window.__xxtDelayResolve = finish;
    });
  }

  // 在题目 DOM 旁边插入答案标签
  function renderAnswerTag(question, result) {
    if (!question.element) return;

    const oldTag = question.element.querySelector('.xxt-answer-tag');
    if (oldTag) oldTag.remove();

    const tag = document.createElement('div');
    tag.className = 'xxt-answer-tag';
    const label = result.modelAlternative ? '排除错项后的模型候选（未核实）' : '答案';
    tag.innerHTML = `<strong>${label}: ${escapeHtml(result.answer || '')}</strong>`;
    question.element.appendChild(tag);
  }

  // ==================== 自动填答 ====================

  function isExamPreviewPage() {
    return pageAdapter?.isPreview?.() === true;
  }

  async function autoFillAnswer(question, answer) {
    const stats=flowStats;
    if (!stats) return performFill(question,answer);
    const start=performance.now();
    try { return await performFill(question,answer); }
    finally { stats.fill+=performance.now()-start; }
  }

  async function performFill(question, answer) {
    if (activeFlow && !isSearching) return false;
    try{verifyImageQuestion(question);}catch(error){log(error.message);return false;}
    const preview = isExamPreviewPage();
    const examChoice = pageAdapter?.kind === 'exam' && /单选|多选|判断/.test(question.type);
    const matched = examChoice && getCorrection(question);
    const ok = await (pageAdapter?.autoFillAnswer
      ? pageAdapter.autoFillAnswer(question, answer) : fillAnswerControls(question, answer));
    if (ok && examChoice && corrections && correctionScope && question.title) {
      if (!preview) {
        try {
          const selected = choiceControls(question).filter(row => optionIsSelected(row.element)).map(row => row.letter).join('');
          if (!selected || !corrections.sameValue(corrections.create(question, selected, correctionScope),
              corrections.create(question, answer, correctionScope))) return false;
        } catch { return false; }
      }
      try {
        const source = matched?.answer === answer ? matched.correctionSource : 'ordinary';
        const receipt = await corrections.rememberReceipt(question, answer, correctionScope, source, preview ? 'saved' : 'selected');
        if (chrome?.storage?.local) {
          const result = await sendToBackground('storeExamReceipt', {receipt});
          if (result?.error) throw Error(result.error);
        }
      } catch { log(`第${question.index}题的填答来源未能完整记录，请核对页面。`); }
    }
    return ok;
  }

  async function fillAnswerControls(question, answer) {
    if (!question.element || !answer) return false;

    const type = question.type.replace(/\s/g, '');
    log(`[填答] 题型="${type}" 答案="${answer}"`);

    if (type.includes('多选') || type.includes('单选')) {
      return fillChoice(question, answer);
    }

    if (type.includes('判断')) {
      return fillJudgement(question, answer);
    }

    if (type.includes('填空')) {
      return fillBlank(question, answer);
    }

    if (/简答|论述|问答/.test(type)) {
      return fillLongAnswer(question, answer);
    }

    // 兜底：答案全是字母按选择题处理
    const cleanAnswer = answer.replace(/[,，、\s]/g, '');
    if (/^[A-Z]+$/i.test(cleanAnswer) && cleanAnswer.length <= 6) {
      return fillChoice(question, answer);
    }

    return false;
  }

  // 获取选项字母（统一用显示文本，避免超星 data 属性扰乱）
  function getOptionLetter(optEl, index) {
    const letterSpan = optEl.querySelector('span[class*="num_option"]');
    if (letterSpan) {
      const text = letterSpan.textContent.trim().toUpperCase();
      const label = text.match(/^([A-Z])[.．、:]?$/);
      if (label) return label[1];
    }
    return optEl.textContent.trim().match(/^([A-Z])[、.．\s]/)?.[1] ||
      (Number.isInteger(index) ? String.fromCharCode(65 + index) : '');
  }

  function optionIsSelected(optEl) {
    const marked = !!optEl.querySelector('input[type="radio"]:checked, input[type="checkbox"]:checked')
      || optEl.matches('.cur, .checked, .selected')
      || !!optEl.querySelector('span[class*="num_option"].check_answer, span[class*="num_option"].check_answer_dx');
    // On homework a stale accessibility flag can survive clearing the visible circle.
    if (pageAdapter?.kind==='homework' && optEl.matches('.answerBg') &&
        optEl.querySelector('span[class*="num_option"]')) return marked;
    return marked || optEl.matches('[aria-checked="true"]') || !!optEl.querySelector('[aria-checked="true"]');
  }

  // A letter click already bubbles to its container. Clicking both can cancel the selection.
  async function clickOption(optEl) {
    if (activeFlow && !isSearching) return false;
    if (isExamPreviewPage()) return pageAdapter.clickOption(optEl);
    if (optionIsSelected(optEl)) return true;
    const target = optEl.querySelector('span[class*="num_option"]') || optEl;
    target.click();
    if (optionIsSelected(optEl)) return true;
    await new Promise(resolve => setTimeout(resolve, 100));
    if (activeFlow && !isSearching) return false;
    if (optionIsSelected(optEl)) return true;

    // For plain form controls, use a native click rather than forcing checked=true.
    const input = optEl.querySelector('input[type="radio"], input[type="checkbox"]');
    if (input && !input.disabled && !input.checked) {
      input.click();
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    return optionIsSelected(optEl);
  }

  function choiceControls(question) {
    let optionEls = [...question.element.querySelectorAll('div.answerBg')];
    if (!optionEls.length) {
      optionEls = [...question.element.querySelectorAll('ul.Zy_ulTop li')];
    }
    return optionEls.map((element, index) => ({letter:getOptionLetter(element, index), element}));
  }

  function matchesChoice(options, letters) {
    return options.length>0 && letters.length>0 && letters.every(l=>options.some(o=>o.letter===l))
      && options.every(o=>optionIsSelected(o.element)===letters.includes(o.letter));
  }

  async function fillChoice(question, answer) {
    const letters = [...new Set(answer.replace(/[,，、\s]/g, '').toUpperCase()
      .split('').filter(c => /[A-Z]/.test(c)))];
    log(`[填答] 需要选择: ${letters.join(',')}`);
    const options = choiceControls(question);
    if (question.redo && /多选/.test(question.type)) {
      for (const opt of options) {
        if (!isSearching) return false;
        if (letters.includes(opt.letter) || !optionIsSelected(opt.element)) continue;
        (opt.element.querySelector('span[class*="num_option"]') || opt.element).click();
        if (optionIsSelected(opt.element)) await abortableDelay(100);
        if (optionIsSelected(opt.element)) return false;
      }
    }
    let filled = 0;
    for (const letter of letters) {
      if (activeFlow && !isSearching) break;
      if (pageAdapter?.isBlocked?.()) break;
      const option = options.find(item => item.letter === letter);
      if (option && await clickOption(option.element)) filled++;
    }
    if (!filled && !pageAdapter?.isBlocked?.()) log('[填答] 未检测到选项实际选中，请核对页面控件');
    return letters.length > 0 && filled === letters.length &&
      (pageAdapter?.kind!=='homework' || matchesChoice(choiceControls(question),letters));
  }

  // 判断题：匹配对/错选项
  async function fillJudgement(question, answer) {
    const wanted = corrections.judgementMeaning(answer);
    const options = [...question.element.querySelectorAll('ul.Zy_ulTop > li, div.answerBg')];
    if (options.length === 2 && wanted) {
      const recognized = await recognizeQuestionOptions(question.element);
      const meanings = corrections.optionsOf({options: recognized}).map(o => corrections.judgementMeaning(o.text));
      if (meanings.includes('对') && meanings.includes('错')) return clickOption(options[meanings.indexOf(wanted)]);
    }
    log('[填答] 判断题答案或正反选项无法确认，请核对本题');
    return false;
  }

  // 简答/论述：完整文本写入当前题目的可编辑区域。
  async function fillLongAnswer(question, answer) {
    const text = String(answer).replace(/\r\n?/g, '\n').trim();
    if (!isUsableAnswer(question, text)) {
      log('[填答] 简答题答案为空或只有分隔符，不计为成功');
      return false;
    }
    const root = question.element;
    const visible = element => {
      for (let node = element; node && node.nodeType === 1; node = node.parentElement) {
        if (node.hidden || node.getAttribute('aria-hidden') === 'true') return false;
        const style = node.ownerDocument.defaultView.getComputedStyle(node);
        if (style.display === 'none' || style.visibility === 'hidden') return false;
      }
      return true;
    };
    const candidates = [...root.querySelectorAll('[contenteditable="true"]')]
      .filter(el => visible(el) && !el.parentElement?.closest('[contenteditable="true"]'));
    for (const frame of root.querySelectorAll('iframe')) {
      if (!visible(frame)) continue;
      try {
        const doc = frame.contentDocument;
        if (!doc?.body) continue;
        const editable = doc.body.matches('[contenteditable="true"]') || doc.designMode === 'on'
          ? doc.body : doc.body.querySelector('[contenteditable="true"]');
        if (editable && visible(editable)) candidates.push(editable);
      } catch (e) { /* 跨域编辑器不可访问，继续检查其他输入区域。 */ }
    }
    candidates.push(...[...root.querySelectorAll('textarea')]
      .filter(el => visible(el) && !el.disabled && !el.readOnly));
    const target = candidates[0];
    if (!target) {
      log('[填答] 简答题未找到可用编辑框');
      return false;
    }
    const view = target.ownerDocument.defaultView;
    const isTextarea = target.tagName === 'TEXTAREA';
    if (isTextarea) {
      const setter = Object.getOwnPropertyDescriptor(view.HTMLTextAreaElement.prototype, 'value')?.set;
      if (setter) setter.call(target, text);
      else target.value = text;
    } else {
      const fragment = target.ownerDocument.createDocumentFragment();
      text.split('\n').forEach((line, index) => {
        if (index) fragment.appendChild(target.ownerDocument.createElement('br'));
        fragment.appendChild(target.ownerDocument.createTextNode(line));
      });
      target.replaceChildren(fragment);
    }
    target.dispatchEvent(new view.Event('input', { bubbles: true }));
    target.dispatchEvent(new view.Event('change', { bubbles: true }));
    await new Promise(resolve => setTimeout(resolve, 100));
    let actual;
    if (isTextarea) actual = target.value;
    else {
      const copy = target.cloneNode(true);
      copy.querySelectorAll('br').forEach(br => br.replaceWith('\n'));
      actual = copy.textContent;
    }
    const ok = target.isConnected && actual.replace(/\r\n?/g, '\n').trim() === text;
    log(`[填答] 简答题: ${ok ? '已填入并核对' : '编辑框未保留完整答案'}`);
    return ok;
  }


  // 填空题：向编辑器插入文本
  function fillBlank(question, answer) {
    const blanks = answer.split('|').map(s => s.trim());
    let filled = 0;

    // 收集所有可能的填空输入区域
    let answerDivs = question.element.querySelectorAll('div.Answer');
    if (answerDivs.length === 0) {
      answerDivs = question.element.querySelectorAll('div.answerTip, div.write-tip-wrap, div[id^="answer"]');
    }

    answerDivs.forEach((div, i) => {
      const text = blanks[i] || blanks[0] || '';
      if (!text) return;

      // 方式1：UEditor API
      const editorDiv = div.querySelector('.edui-editor');
      if (editorDiv) {
        const editorId = editorDiv.id;
        try {
          if (window.UE && typeof UE.getEditor === 'function') {
            const editor = UE.getEditor(editorId);
            if (editor && editor.setContent) {
              editor.setContent(text);
              filled++;
              return;
            }
          }
        } catch (e) { /* 降级 */ }

        const editable = div.querySelector('[contenteditable="true"]');
        if (editable) {
          editable.textContent = text;
          editable.dispatchEvent(new Event('input', { bubbles: true }));
          filled++;
          return;
        }

        const iframe = div.querySelector('iframe');
        if (iframe && iframe.contentDocument) {
          iframe.contentDocument.body.textContent = text;
          iframe.contentDocument.body.dispatchEvent(new Event('input', { bubbles: true }));
          filled++;
          return;
        }
      }

      const textarea = div.querySelector('textarea');
      if (textarea) {
        const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')?.set;
        if (setter) setter.call(textarea, text);
        else textarea.value = text;
        textarea.dispatchEvent(new Event('input', { bubbles: true }));
        textarea.dispatchEvent(new Event('change', { bubbles: true }));
        filled++;
        return;
      }

      const input = div.querySelector('input[type="text"]');
      if (input) {
        const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
        if (setter) setter.call(input, text);
        else input.value = text;
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
        filled++;
        return;
      }
    });

    // 回退：在整个题目元素中找 input/textarea
    if (filled === 0) {
      const inputs = question.element.querySelectorAll('input[type="text"], textarea');
      inputs.forEach((input, i) => {
        const text = blanks[i] || blanks[0] || '';
        if (!text) return;
        const setter = Object.getOwnPropertyDescriptor(
          (input.tagName === 'TEXTAREA' ? HTMLTextAreaElement : HTMLInputElement).prototype, 'value'
        )?.set;
        if (setter) setter.call(input, text);
        else input.value = text;
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
        filled++;
      });
    }

    log(`[填答] 填空题: ${filled} 个空已填入`);
    return filled > 0;
  }

  // 清除当前作业页已选/已填答案（仅清理答案本身，不触碰题目元数据；考试预览禁止清空）
  function clearAllAnswers() {
    if (isExamPreviewPage()) { log('考试预览保留已有答案，请在页面上手动更改。'); return 0; }
    let cleared = 0;
    const roots=[...document.querySelectorAll('.questionLi,.singleQuesId,.TiMu,.divQuestion,[id^="sigleQuestionDiv"]')];
    const editable=selector=>[...document.querySelectorAll(selector)].filter(n=>{
      if (n.closest('#xxt-answer-panel,#xxt-float,#xxt-correction-review,.mark_answer')) return false;
      return !roots.length || n.closest('.questionLi,.singleQuesId,.TiMu,.divQuestion,[id^="sigleQuestionDiv"]');
    });
    for (const root of roots) {
      root.querySelectorAll('.xxt-answer-tag').forEach(tag=>tag.remove());
      if (!root.querySelector('.answerBg,ul.Zy_ulTop')) continue;
      root.querySelectorAll('.answerBg[aria-checked="true"],.answerBg [aria-checked="true"],ul.Zy_ulTop [aria-checked="true"]')
        .forEach(n=>n.setAttribute('aria-checked','false'));
      const id=root.id.match(/^question(\d+)$/)?.[1];
      if (id && pageAdapter?.kind==='homework') document.getElementById('answerSheet'+id)?.classList.remove('active');
    }

    // 取消 radio/checkbox 选中
    editable('input[type="radio"]:checked, input[type="checkbox"]:checked').forEach(input => {
      input.checked = false;
      input.dispatchEvent(new Event('change', { bubbles: true }));
      cleared++;
    });

    // 移除选项高亮样式 + 单/多选 check_answer / check_answer_dx
    editable('div.answerBg.cur, div.answerBg.checked, div.answerBg.selected').forEach(el => {
      el.classList.remove('cur', 'checked', 'selected');
      cleared++;
    });
    editable('span[class*="num_option"].check_answer, span[class*="num_option"].check_answer_dx').forEach(el => {
      el.classList.remove('check_answer', 'check_answer_dx');
      cleared++;
    });

    // 清除文本输入与富文本编辑区
    editable('input[type="text"]').forEach(input => {
      if (input.value) { input.value = ''; input.dispatchEvent(new Event('input', { bubbles: true })); cleared++; }
    });
    editable('textarea').forEach(ta => {
      if (ta.closest('#xxt-answer-panel, #xxt-float, #xxt-correction-review')) return;
      if (ta.value) { ta.value = ''; ta.dispatchEvent(new Event('input', { bubbles: true })); cleared++; }
    });
    editable('[contenteditable="true"]').forEach(el => {
      if (el.closest('#xxt-answer-panel, #xxt-float, #xxt-correction-review')) return;
      if (el.textContent.trim() || el.querySelector('img, svg, math')) { el.textContent = ''; cleared++; }
    });
    editable('iframe').forEach(frame => {
      try {
        const doc = frame.contentDocument;
        if (!doc?.body) return;
        const editors = doc.body.matches('[contenteditable="true"]') || doc.designMode === 'on'
          ? [doc.body] : [...doc.body.querySelectorAll('[contenteditable="true"]')];
        editors.forEach(body => {
          if (body.textContent.trim() || body.querySelector('img, svg, math')) {
            body.textContent = '';
            body.dispatchEvent(new doc.defaultView.Event('input', { bubbles: true }));
            cleared++;
          }
        });
      } catch { /* 跨域 iframe 不处理 */ }
    });

    // 仅清除真正的隐藏答案字段，保留 answerId/answerCount/answertype 等元数据
    editable('input[type="hidden"][name]').forEach(input => {
      const name = input.name || '';
      if (!/^answers?(?:\d+(?:_\d+)*|_\d+(?:_\d+)*|\[\d+\])?$/i.test(name)) return;
      if (input.value) { input.value = ''; cleared++; }
    });

    return cleared;
  }

  // 清空答案：仅清空当前作业页已填内容，不再自动重填（保留函数名兼容现有测试）
  async function reFillAll() {
    if (isSearching || activeFlow || correctionBusy) { log('当前任务尚未结束，请先停止再清空；已有答案已保留。'); return; }
    if (isExamPreviewPage()) { log('考试预览保留已有答案，请在页面上手动更改。'); return; }
    const cleared = clearAllAnswers();
    questionResults.clear();
    currentIndex=totalCount=0;
    lastFlowError='';
    wasStopped=false;
    updateFloatBtn();
    log(`已清空 ${cleared} 处作答内容，如需重新填入可点「一键答题」。`);
  }

  // 一键填答所有已有答案的题目
  async function autoFillAll(onlyCorrected = false) {
    if (isSearching || activeFlow || correctionBusy) { log('当前任务尚未结束，请先停止后再填答。'); return; }
    isSearching = true;
    activeFlow = true;
    wasStopped = false;
    lastFlowError = '';
    pageAdapter?.reset?.();
    updateFloatBtn();
    try {
      if (pageAdapter?.prepareFill && !await pageAdapter.prepareFill()) return;
      return await fillAllPage(onlyCorrected === true);
    } catch(error) {
      if (!wasStopped) { lastFlowError = error.message; log('填答中断：' + error.message); }
    } finally { isSearching = false; activeFlow = false; updateFloatBtn(); }
  }

  async function fillAllPage(onlyCorrected = false) {
    pageAdapter?.reset?.();
    const settings = typeof chrome !== 'undefined' && chrome.runtime?.sendMessage ? await sendToBackground('getSettings') : {};
    selectCacheNamespace(settings);
    if (pageAdapter?.synchronizeExisting && !await pageAdapter.synchronizeExisting()) return;
    const questions = await extractQuestions();
    const cache = loadCache();
    let filled = 0, failed = 0, skipped = 0;
    const unresolved = [];

    log(`开始填答，共 ${questions.length} 题，缓存 ${Object.keys(cache).length} 条`);

    for (const q of questions) {
      if ((activeFlow && !isSearching) || pageAdapter?.isBlocked?.()) break;
      // 已作答的题目跳过，避免重复点击导致取消选中
      const currentState = getAnswerState(q.element,q.type);
      if (currentState.answered || currentState.protected) {
        log(`[第${q.index}题] ${currentState.reason || '已有答案'}，跳过`);
        skipped++;
        continue;
      }

      const fixed = onlyCorrected ? corrections.lookup(correctionRecords,q,correctionScope) : null;
      const answer = onlyCorrected ? fixed?.answer : getCacheAnswer(q, cache);
      if (!answer) {
        if (onlyCorrected) unresolved.push(q.index);
        log(`[第${q.index}题] ${fixed?.error || (onlyCorrected ? '未匹配到纠正记录' : '尚无可填答案，请先搜题')}`);
        skipped++;
        continue;
      }

      if (onlyCorrected) logCacheHit(q.index, fixed);
      const ok = await autoFillAnswer(q, answer);
      if (ok) {
        log(`[第${q.index}题] ${answer}`);
        filled++;
      } else {
        if (isExamPreviewPage()) { failed++; break; }
        // 重试一次（部分页面需要二次点击才能选中）
        await new Promise(r => setTimeout(r, 200));
        const ok2 = await autoFillAnswer(q, answer);
        if (ok2) {
          log(`[第${q.index}题] ${answer} (重试成功)`);
          filled++;
        } else {
          log(`[第${q.index}题] 填答失败: 题型=${q.type} 答案=${answer}`);
          failed++;
        }
      }

      if (settings.fastMode === false) await abortableDelay(200);
      else if ((filled+failed)%10===0) await abortableDelay(0);
    }

    log(`填答完成: 成功 ${filled} | 失败 ${failed} | 跳过 ${skipped}`);
    if (unresolved.length) log(`待核对纠正记录：第 ${unresolved.join('、')} 题。`);
  }

  function showSummary() {
    let success = 0, fail = 0;
    const failList = [];

    questionResults.forEach((r, idx) => {
      if (r.status === 'success') success++;
      else { fail++; failList.push(idx); }
    });

    log(`📊 汇总: 成功 ${success} | 失败 ${fail}`);
    if (failList.length > 0) {
      log(`⚠ 失败: 第 ${failList.join(', ')} 题`);
    }
  }

  // ==================== OCR 手动识别 ====================

  async function ocrCurrentQuestions() {
    if (!window.xxtOcr) {
      log('❌ OCR 模块未加载，请刷新页面后重试');
      return;
    }

    if (!window.xxtOcr.isReady()) {
      log('❌ OCR 引擎未就绪（tesseract.js 或 html2canvas 未加载），请刷新页面后重试');
      return;
    }

    // 不走 extractQuestions（里面也会 OCR），直接拿 DOM 元素
    let qList = document.querySelectorAll('div[id^="question"].questionLi');
    if (qList.length === 0) qList = document.querySelectorAll('div[id^="question"]');
    if (qList.length === 0) qList = document.querySelectorAll('div[id^="sigleQuestionDiv"]');
    if (qList.length === 0) qList = document.querySelectorAll('.singleQuesId');
    if (qList.length === 0) qList = document.querySelectorAll('.TiMu.newTiMu');
    if (qList.length === 0) qList = document.querySelectorAll('.TiMu.divQuestion');
    if (qList.length === 0) qList = document.querySelectorAll('.divQuestion');

    if (qList.length === 0) {
      log('⚠ 未检测到题目');
      return;
    }

    log(`📷 发现 ${qList.length} 道题，开始 OCR 截图识别...`);
    let recognized = 0;

    for (let idx = 0; idx < qList.length; idx++) {
      const el = qList[idx];
      log(`[第${idx + 1}题] 📷 正在截图识别...`);

      let ocrTitle = null;
      const ocrOpts = [];

      // 截图识别题干区域
      const titleEl = questionHeading(el);
      if (titleEl) ocrTitle = await readQuestionHeading(titleEl,true);

      ocrOpts.push(...await recognizeQuestionOptions(el));

      if (ocrTitle || ocrOpts.length > 0) {
        recognized++;
        const display = [ocrTitle, ...ocrOpts].filter(Boolean).join(' | ');
        log(`[第${idx + 1}题] ✅ ${display.substring(0, 100)}${display.length > 100 ? '...' : ''}`);

        // 显示到页面上
        const oldTag = el.querySelector('.xxt-ocr-tag');
        if (oldTag) oldTag.remove();
        const tag = document.createElement('div');
        tag.className = 'xxt-ocr-tag';
        let tagHtml = '';
        if (ocrTitle) tagHtml += `<strong>题干:</strong> ${escapeHtml(ocrTitle)}`;
        if (ocrOpts.length > 0) {
          tagHtml += (ocrTitle ? '<br>' : '') + `<strong>选项:</strong> ` + ocrOpts.map(o => escapeHtml(o)).join(' | ');
        }
        tag.innerHTML = tagHtml;
        el.appendChild(tag);
      } else {
        log(`[第${idx + 1}题] ❌ OCR 未识别到文字`);
      }
    }

    log(`📊 OCR 完成: 成功识别 ${recognized}/${qList.length} 题`);
  }

  // ==================== 一键流程：OCR → 搜题 → 填答 ====================

  function redoItems() {
    if (!pageAdapter?.grade) return [];
    return [...document.querySelectorAll('.questionLi')].map((element,i)=>({
      element,index:i+1,grade:pageAdapter.grade(element),
      type:normalizeQuestionType(element.querySelector('.mark_name .colorShallow')?.textContent || '')
    }));
  }

  function validRedoChoice(question,answer) {
    if (!answer || !/^[A-Z]+$/.test(answer) || new Set(answer).size!==answer.length ||
        (/单选/.test(question.type) && answer.length!==1)) return false;
    const labels=choiceControls(question).map(o=>o.letter);
    return labels.length>=2 && new Set(labels).size===labels.length && [...answer].every(l=>labels.includes(l));
  }

  async function redoWrong(items) {
    const wrong=items.filter(q=>q.grade==='wrong');
    totalCount=wrong.length;
    currentIndex=0;
    questionResults.clear();
    const verified=[], pending=new Set();
    log('重做错题：共 '+totalCount+' 道，保留其余 '+(items.length-totalCount)+' 道。不会提交作业。');
    let settings;
    for (const item of wrong) {
      if (!isSearching) return;
      const {element,index,type}=item;
      currentIndex++;
      updateFloatBtn();
      try {
        if (!element.isConnected || pageAdapter.grade(element)!=='wrong' || !/单选|多选/.test(type)) throw Error('题型或批阅标记需人工核对');
        let answer=pageAdapter.publishedChoice(element);
        if (!answer) {
          if (!settings) {
            settings=await sendToBackground('getSettings');
            selectCacheNamespace(settings);
          }
          if (!isSearching) return;
          if (hasImageQuestion(element)) throw Error('图片题缺少明确公布答案');
          const parsed=await extractOneQuestion(element,index-1);
          answer=getCorrection(parsed)?.answer;
        }
        if (!isSearching) return;
        if (!validRedoChoice(item,answer)) throw Error('未找到能对应本题选项的公布或纠正答案');
        const q={...item,redo:true};
        const filled=await autoFillAnswer(q,answer);
        if (!isSearching) return;
        if (!filled) throw Error('网页未确认选中，请检查是否允许重做');
        verified.push({q,answer});
      } catch (error) {
        pending.add(index);
        questionResults.set(index,{status:'fail',answer:null});
        log('[第'+index+'题] '+error.message);
      }
      if (currentIndex%10===0) await abortableDelay(16);
    }
    if (!isSearching) return;
    await abortableDelay(150);
    if (!isSearching) return;
    for (const {q,answer} of verified) {
      const id=q.element.id.match(/^question(\d+)$/)?.[1];
      const card=id && document.getElementById('answerSheet'+id);
      const ok=q.element.isConnected && matchesChoice(choiceControls(q),[...answer]) &&
        (!card || card.classList.contains('active'));
      if (!ok) pending.add(q.index);
      questionResults.set(q.index,{status:ok?'success':'fail',answer});
    }
    if (pending.size) {
      lastFlowError=pending.size+' 道错题未确认';
      log('请核对第 '+[...pending].sort((a,b)=>a-b).join('、')+' 题。');
    }
    log('重做错题：已核对选中 '+(totalCount-pending.size)+'/'+totalCount+'，待核对 '+pending.size+'。未提交。');
  }

  // 批阅结果只用于主动重做。普通答题按实际作答状态判断，不读取批阅标记。
  async function redoWrongFlow() {
    if (!pageAdapter?.grade || isSearching || activeFlow || correctionBusy) return;
    activeFlow = isSearching = true;
    wasStopped = false;
    lastFlowError = '';
    try {
      pageAdapter.reset?.();
      await redoWrong(redoItems());
    } catch (err) {
      if (!wasStopped) { lastFlowError = err.message; log('重做中断：' + err.message); }
    } finally {
      activeFlow = isSearching = false;
      updateFloatBtn();
    }
  }

  async function oneClickFlow() {
    if (isSearching || activeFlow || correctionBusy) return;
    flowStats={start:performance.now(),requests:0,images:0,fill:0,calls:0};
    activeFlow = true;
    isSearching = true;
    wasStopped = false;
    lastFlowError = '';
    currentIndex = 0;
    totalCount = 0;
    let searchQueue = Promise.resolve();
    updateFloatBtn();
    try {
    pageAdapter?.reset?.();
    if (pageAdapter?.prepareFill && !await pageAdapter.prepareFill()) return;
    const settings = await sendToBackground('getSettings');
    selectCacheNamespace(settings);
    if (pageAdapter?.synchronizeExisting && !await pageAdapter.synchronizeExisting()) return;
    log(settings.provider === 'chatgpt' ? `当前服务：ChatGPT 订阅（${settings.chatgptModel || '未选模型'}）` : `当前服务：API（${settings.model || '默认模型'}）`);
    const localOnly = settings.provider !== 'chatgpt' && !settings.apiKey;
    if (localOnly) log('未配置 API Key，将填入本地已有答案。');

    // 获取题目 DOM 元素
    let qList = document.querySelectorAll('div[id^="question"].questionLi');
    if (qList.length === 0) qList = document.querySelectorAll('div[id^="question"]');
    if (qList.length === 0) qList = document.querySelectorAll('div[id^="sigleQuestionDiv"]');
    if (qList.length === 0) qList = document.querySelectorAll('.singleQuesId');
    if (qList.length === 0) qList = document.querySelectorAll('.TiMu.newTiMu');
    if (qList.length === 0) qList = document.querySelectorAll('.TiMu.divQuestion');
    if (qList.length === 0) qList = document.querySelectorAll('.divQuestion');

    if (qList.length === 0) {
      log('⚠ 未检测到题目');
      return;
    }

    if (!isSearching) return;
    totalCount = qList.length;
    currentIndex = 0;
    questionResults.clear();
    updateFloatBtn();

    log(`🚀 一键流程启动，共 ${totalCount} 题`);
    const pageBatch = settings.fastMode === true;
    log(pageBatch ? '─── 整页合并请求，按题号分别填答 ───' : '─── 识别、搜题、填答同步进行 ───');
    if (!pageBatch) log(`未开启整页合并：逐题请求；非缓存题之间按设置等待 ${getQuestionDelay(settings)}ms。`);
    if(pageBatch && settings.provider!=='chatgpt') log(`API 每次输出上限 ${settings.apiMaxTokens ?? 1000}，按容量自动分批；简答题保留单题输出空间。`);

    const delay = getQuestionDelay(settings);
    let ocrSuccess = 0;
    let searchSuccess = 0, filled = 0, failed = 0;

    async function fillRecognized(item, i) {
      if (!isSearching || !item.answer || shouldSkipQuestion(item.el, item.questionType)) return;
      const fillStart = Date.now();
      const question={index:i+1,title:item.ocrTitle,type:item.questionType,options:item.ocrOpts,
        blankCount:item.blankCount || 0,element:item.el,imageKey:item.imageKey,vision:item.vision,imageSignature:item.imageSignature};
      const correction=corrections?.lookup(correctionRecords,question,correctionScope);
      if (correction?.error && !(item.modelAlternative && corrections.allowsAlternative(question,item.answer,correction.rejectedChoices))) {
        item.answer=null;item.retryAllowed=false;log(`[第${i+1}题] ${correction.error}`);return;
      }
      if (correction?.answer) item.answer=correction.answer;
      item.fillAttempted=true;
      const ok = await autoFillAnswer(question, item.answer);
      if (!isSearching) return;
      if (ok) {
        filled++;
        if (flowStats?.previewBatch) { flowStats.confirmed++; updateFloatBtn(); }
        log(`[第${i + 1}题] ✅ 已填答: ${item.answer}（填入 ${Date.now() - fillStart}ms）`);
      }
      else { failed++; log(`[第${i + 1}题] ❌ 填答失败，结束时补查`); }
    }

    async function processRecognized(item, i) {
      if (!isSearching) return;
        if (shouldSkipQuestion(item.el, item.questionType)) {
          log(`[第${i + 1}题] 已答过（${item.answerState?.reason || "已有答案"}），跳过`);
          return;
        }

        if (!item.ocrTitle) {
          log(`[第${i + 1}题] ⏭ 题干识别失败，跳过（请核对预览或 OCR 结果）`);
          return;
        }

        if (/单选|多选|判断/.test(item.questionType || '') && item.ocrOpts.length < 2) {
          log(`[第${i + 1}题] 选项识别不完整，跳过该题`);
          return;
        }

        // 查缓存
        const cacheQuestion = { title: item.ocrTitle, type: item.questionType,
          options: item.ocrOpts, blankCount: item.blankCount || 0, imageKey:item.imageKey,vision:item.vision,element:item.el,imageSignature:item.imageSignature };
        const hit = getCacheResult(cacheQuestion);
        if (hit) {
          const cached = hit.answer;
          item.answer = cached;
          logCacheHit(i + 1, hit);
          questionResults.set(i + 1, { status: 'success', answer: cached });
          renderAnswerTag({ element: item.el }, { answer: cached });
          searchSuccess++;
          await fillRecognized(item, i);
          return;
        }

        if (localOnly) { item.retryAllowed=false; log(`[第${i+1}题] 本机没有可填答案。`); return; }
        log(`[第${i + 1}题] 🔍 [${item.questionType || '未知'}] 搜索答案...`);
        const result = await solveWithRetry(cacheQuestion, i + 1, 2, true);

        if (!isSearching) return;

        if (!result.error && !isUsableAnswer(cacheQuestion, result.answer)) result.error = '返回答案为空或只有分隔符，请重新搜题';
        if (result.error) {
          item.retryAllowed = result.repairable;
          log(`[第${i + 1}题] ❌ 搜索失败: ${result.error}`);
          questionResults.set(i + 1, { status: 'fail', answer: null });
          return;
        }

        item.modelAlternative = result.modelAlternative === true;
        log(`[第${i + 1}题] ✅ ${item.modelAlternative ? '排除错项后的模型候选（未核实）' : '答案'}: ${result.answer}`);
        if (!item.modelAlternative) setCacheAnswer(cacheQuestion, result.answer);
        questionResults.set(i + 1, { status: 'success', answer: result.answer });
        renderAnswerTag({ element: item.el }, result);
        searchSuccess++;

        // 存到 ocrResults 中供填答使用
        item.answer = result.answer;
        await fillRecognized(item, i);

        if (i < qList.length - 1 && isSearching) {
          await abortableDelay(delay);
        }
    }

    async function processPageBatch(items) {
      const candidates = [];
      // In preview, overlap one model request with the previous group's
      // serial save queue. No two requests or two saves run in parallel.
      const pipeline=isExamPreviewPage() && items.every(item=>item.answerState?.answered ||
        item.answerState?.protected || (!item.imageKey && /单选|多选|判断/.test(item.questionType)));
      if (isExamPreviewPage()) {
        flowStats.previewBatch=true;
        flowStats.confirmed=items.filter(item=>item.answerState?.answered && !item.answerState.protected).length;
        updateFloatBtn();
      }
      let pendingFills=[];
      async function drainFills() {
        const group=pendingFills;
        pendingFills=[];
        for (const {item,i,answer} of group) {
          if (!isSearching) return;
          if (shouldSkipQuestion(item.el,item.questionType)) continue;
          item.answer=answer;
          questionResults.set(i+1,{status:'success',answer});
          renderAnswerTag({element:item.el},{answer});
          searchSuccess++;
          await fillRecognized(item,i);
        }
      }
      let cache;
      for (const [i,item] of items.entries()) {
        if (!isSearching) return;
        if (shouldSkipQuestion(item.el,item.questionType)) continue;
        const q = {id:String(i + 1),title:item.ocrTitle,options:item.ocrOpts || [],type:item.questionType,blankCount:item.blankCount || 0,imageKey:item.imageKey,vision:item.vision,element:item.el,imageSignature:item.imageSignature};
        if (!q.title || !/^(单选题|多选题|判断题|填空题|简答题|论述题|问答题)$/.test(q.type) || (/单选|多选|判断/.test(q.type) && q.options.length < 2)) continue;
        const hit = getCacheResult(q,cache ??= readCache());
        if (hit) {
          const cached = hit.answer;
          logCacheHit(i + 1, hit);
          pendingFills.push({item,i,answer:cached});
          if (!pipeline) {
            await drainFills();
            cache=undefined;
          }
        } else if (localOnly) {
          item.retryAllowed=false;
          log(`[第${i+1}题] 本机没有可填答案。`);
        } else candidates.push({item,i,q});
      }
      const chunks = [];
      let chunk = [];
      for (const candidate of candidates) {
        const next = [...chunk,candidate];
        const fits=globalThis.XxtApiProviders?.batchFits
          ? globalThis.XxtApiProviders.batchFits(settings,next.map(c=>({id:c.q.id,title:c.q.title,options:c.q.options,type:c.q.type,blankCount:c.q.blankCount,...(c.q.imageKey?{imageKey:c.q.imageKey,vision:c.q.vision}:{})})))
          : settings.provider==='chatgpt' && next.length<=100 && JSON.stringify(next.map(c=>({id:c.q.id,title:c.q.title,options:c.q.options,type:c.q.type,blankCount:c.q.blankCount,...(c.q.imageKey?{imageKey:c.q.imageKey,vision:c.q.vision}:{})}))).length<=28000 && next.filter(c=>/简答|论述|问答/.test(c.q.type)).length<=3;
        if (chunk.length && !fits) {
          chunks.push(chunk); chunk = [];
        }
        chunk.push(candidate);
      }
      if (chunk.length) chunks.push(chunk);
      for (const [batchIndex,group] of chunks.entries()) {
        if (!isSearching) return;
        const active = group.filter(c=>!shouldSkipQuestion(c.item.el,c.item.questionType));
        if (!active.length) continue;
        if (active.length === 1 || JSON.stringify(active.map(c=>({title:c.q.title,options:c.q.options,type:c.q.type}))).length > 28000) {
          await drainFills();
          for (const c of active) { if (!isSearching) return; await processRecognized(c.item,c.i); }
          continue;
        }
        for(const c of active)verifyImageQuestion(c.q);
        log(`📨 第 ${batchIndex + 1}/${chunks.length} 批：合并 ${active.length} 道题，等待模型完整回答...`);
        const started = Date.now();
        let result, responded;
        const payload=active.map(({q})=>({id:q.id,title:q.title,options:q.options,type:q.type,blankCount:q.blankCount,...(q.imageKey?{imageKey:q.imageKey,vision:q.vision}:{})}));
        for (let attempt = 0; attempt < 3 && isSearching; attempt++) {
          const request=sendToBackground('solveBatch',{questions:payload})
            .catch(error=>({error:error.message})).finally(()=>{responded=Date.now();});
          try {
            if (pendingFills.length) await drainFills();
          } catch(error) {
            stopSearch();
            await request;
            log('填答异常，已取消下一批：'+error.message);
            return;
          }
          result=await request;
          if (!isSearching || !result?.error || !isTemporarySolveError(result.error) || attempt === 2) break;
          const wait = [5000,15000][attempt];
          log(`⏳ 批量请求暂时失败，等待 ${wait/1000} 秒后重试（${attempt+1}/2）`);
          await abortableDelay(wait);
        }
        if (!isSearching) return;
        log(`📩 该批等待 ${((responded-started)/1000).toFixed(1)} 秒，开始按题号核对`);
        if (!result || result.error) {
          const error = result?.error || '批量响应为空';
          if(settings.provider!=='chatgpt' && /被截断/.test(error) && active.length>1) {
            const middle=Math.ceil(active.length/2);
            chunks.splice(batchIndex+1,0,active.slice(0,middle),active.slice(middle));
            log('本批输出被截断，保持输出上限不变，拆成更小批次重试。');
            continue;
          }
          for (const c of active) {
            c.item.retryAllowed = canRepairSolveError(error);
            questionResults.set(c.i+1,{status:'fail',answer:null});
          }
          log(`⚠ 批量请求失败：${error}；可重试的漏题将在末尾单独补查。`);
          continue;
        }
        const received = Array.isArray(result.results) ? result.results : [];
        const expected = new Set(active.map(c=>c.q.id));
        const byId = new Map(received.map(r=>[r?.id,r?.answer]));
        const validIds = byId.size === received.length && received.every(r=>expected.has(r?.id));
        const fallback = [];
        const ready=[];
        // Write the validated group before awaiting any site save. Never hold
        // a writable cache snapshot across asynchronous page operations.
        const batchCache=loadCache();
        for (const c of active) {
          if (!isSearching) return;
          if (shouldSkipQuestion(c.item.el,c.item.questionType)) continue;
          const answer = validIds ? byId.get(c.q.id) : null;
          if (!isUsableAnswer(c.q,answer)) { fallback.push(c); continue; }
          setCacheAnswer(c.q,answer,batchCache);
          ready.push({item:c.item,i:c.i,answer});
        }
        if (ready.length) saveCache(batchCache);
        pendingFills=ready;
        if (!pipeline || fallback.length) await drainFills();
        for (const c of fallback) {
          if (!isSearching) return;
          log(`[第${c.i+1}题] 批量答案缺失或无效，转为单题补问`);
          await processRecognized(c.item,c.i);
        }
      }
      await drainFills();
    }

      // 阶段1: OCR 识别所有题目
      const ocrResults = [];
      for (let idx = 0; idx < qList.length; idx++) {
        if (!isSearching) break;
        currentIndex = idx + 1;
        updateFloatBtn();

        const el = qList[idx];
        log(`[第${currentIndex}题] 📖 识别题目...`);

        let ocrTitle = null;
        const ocrOpts = [];
        let questionType = '';

        // 优先从 DOM 提取题型（比 OCR 更可靠）
        const domTypeSpan = el.querySelector('span.colorShallow, .colorShallow, span.newZy_TItle');
        if (domTypeSpan) {
          questionType = domTypeSpan.textContent.trim().replace(/[()（）\[\]【】]/g, '');
        }
        if (!questionType) {
          const domH3 = el.querySelector('h3.mark_name, .mark_name, h3[class*="mark"]');
          if (domH3) {
            const ts = domH3.querySelector('span.colorShallow, .colorShallow');
            if (ts) questionType = ts.textContent.trim().replace(/[()（）\[\]【】]/g, '');
          }
        }
        if (!questionType) {
          const allText = el.textContent;
          const tm = allText.match(/[\[【\(（]?\s*(单选题|多选题|判断题|填空题|简答题|论述题|问答题)\s*[\]】\)）]?/);
          if (tm) questionType = tm[1];
        }

        questionType = normalizeQuestionType(questionType);
        const earlyAnswerState = getAnswerState(el, questionType);
        if (earlyAnswerState.protected) {
          ocrResults.push({el,questionType,ocrTitle:'',ocrOpts:[],answered:false,answerState:earlyAnswerState});
          log(`[第${currentIndex}题] ${earlyAnswerState.reason}`);
          continue;
        }
        if (questionType && earlyAnswerState.answered) {
          ocrResults.push({el, questionType, ocrTitle: '', ocrOpts: [], answered: true, answerState: earlyAnswerState});
          log(`[第${currentIndex}题] 已答过（${earlyAnswerState.reason}），直接跳过识别`);
          continue;
        }

        const titleEl = questionHeading(el);
        const titleBody = stemBody(titleEl);
        if (hasImageQuestion(el,titleEl,titleBody)) {
          try{
            const q=await readImageQuestion(el,idx);if(!isSearching)break;
            const item={...q,el,questionType:q.type,ocrTitle:q.title,ocrOpts:q.options};ocrResults.push(item);ocrSuccess++;
            log(`[第${currentIndex}题] 原图已就绪：${q.vision.length} 张，题干和选项直接看图，不采用 OCR 猜测公式。`);
            if(!pageBatch)searchQueue=searchQueue.then(()=>processRecognized(item,idx)).catch(error=>{item.retryAllowed=canRepairSolveError(error.message);if(isSearching)log(`[第${idx+1}题] ${error.message}`);});
          }catch(error){if(isSearching)log(`[第${currentIndex}题] 原图读取失败，未退回失真的 OCR 答案：${error.message}`);ocrResults.push({el,questionType,ocrTitle:'',ocrOpts:[],retryAllowed:false});}
          continue;
        }

        // 普通文字直接读取；加密字体、图片和公式仍截图识别。
        if (titleEl) {
          try {
            ocrTitle = await readQuestionHeading(titleEl,false,titleBody);
          } catch (e) {
            log(`[第${currentIndex}题] 截图识别失败，检查是否有可读题干`);
          }
          if (ocrTitle) {
            // 如果 DOM 没提取到题型，从 OCR 文本补充
            if (!questionType) {
              const typeMatch = ocrTitle.match(/[\[【\(（]?\s*(单选题|多选题|判断题|填空题|简答题|论述题|问答题)\s*[\]】\)）]?/);
              if (typeMatch) questionType = typeMatch[1];
            }
          }
        }

        if (!isSearching) break;
        ocrOpts.push(...await recognizeQuestionOptions(el));
        if (!isSearching) break;

        if (!questionType) {
          questionType = guessQuestionType(el, ocrOpts);
        }

        // 统计 OCR 填空题空数
        let ocrBlankCount = 0;
        if (questionType.includes('填空') && ocrTitle) {
          const blankMatches = ocrTitle.match(/_{2,}|＿{2,}|…{2,}/g);
          if (blankMatches) ocrBlankCount = blankMatches.length;
        }

        if (ocrTitle || ocrOpts.length > 0) {
          ocrSuccess++;
          log(`[第${currentIndex}题] ✅ ${ocrTitle ? ocrTitle.substring(0, 50) : '(无题干)'}`);
        }

        // 显示 OCR 结果到页面
        const oldTag = el.querySelector('.xxt-ocr-tag');
        if (oldTag) oldTag.remove();
        const tag = document.createElement('div');
        tag.className = 'xxt-ocr-tag';
        let tagHtml = '';
        if (ocrTitle) tagHtml += `<strong>题干:</strong> ${escapeHtml(ocrTitle)}`;
        if (ocrOpts.length > 0) {
          tagHtml += (ocrTitle ? '<br>' : '') + `<strong>选项:</strong> ` + ocrOpts.map(o => escapeHtml(o)).join(' | ');
        }
        tag.innerHTML = tagHtml;
        el.appendChild(tag);

        const answerState = getAnswerState(el, questionType);
        const item = {el, ocrTitle, ocrOpts, questionType, answered: answerState.answered, answerState, blankCount: ocrBlankCount};
        ocrResults.push(item);
        if (!pageBatch) searchQueue = searchQueue.then(() => processRecognized(item, idx)).catch(error => {
          item.retryAllowed = canRepairSolveError(error.message);
          questionResults.set(idx + 1, {status: 'fail', answer: null});
          if (isSearching) log(`[第${idx + 1}题] ❌ 处理失败: ${error.message}`);
        });
      }

      log(`📊 识别完成: ${ocrSuccess}/${totalCount} 题（已答题无需重复识别）`);

      // 等待已识别题目的串行请求队列；OCR 与模型等待时间可以重叠。
      if (pageBatch && isSearching) await processPageBatch(ocrResults);
      if (isSearching) log('📨 题目识别完成，等待剩余答案并填答...');
      await searchQueue;
      if (!isSearching) return;
      log(`📊 搜题完成: 成功 ${searchSuccess} 题`);

      if (!isSearching) return;
      log(`📊 填答完成: 成功 ${filled} | 失败 ${failed}`);
      const repair = await repairUnanswered(ocrResults, {fill: true, delay});
      if (isSearching) {
        if (repair.remaining.length) lastFlowError=repair.remaining.length<=3
          ? '第 '+repair.remaining.join('、')+' 题待核对' : repair.remaining.length+' 道题待核对';
        const seconds=ms=>(ms/1000).toFixed(1);
        const {start,requests,images,fill,calls}=flowStats;
        log(`⏱ 总计 ${seconds(performance.now()-start)} 秒，搜题 ${calls} 次共 ${seconds(requests)} 秒，图片读取 ${seconds(images)} 秒，填答与确认 ${seconds(fill)} 秒（各阶段可能重叠）`);
        log(repair.remaining.length ? '⚠ 流程结束，仍有漏题需要检查。' : '🎉 一键流程全部完成！');
        showSummary();
      }
    } catch (err) {
      if (!wasStopped) { lastFlowError = err.message; log('❌ 运行错误: ' + err.message); }
    } finally {
      isSearching = false;
      if (window.__xxtDelayResolve) window.__xxtDelayResolve();
      await searchQueue;
      flowStats=null;
      activeFlow = false;
      if (!wasStopped) totalCount = currentIndex;
      updateFloatBtn();
    }
  }

  // ==================== 浮动 UI ====================

  const TOOLS_COLLAPSED_KEY = 'xxt_tools_collapsed_v1';

  function createFloatUI() {
    const modeLabel = pageAdapter?.kind === 'exam' ? '考试' : '作业';
    const shortVer = PLUGIN_VERSION.replace(/-local$/, '');
    let toolsCollapsed = false;
    try { toolsCollapsed = localStorage.getItem(TOOLS_COLLAPSED_KEY) === '1'; } catch {}

    const container = document.createElement('div');
    container.id = 'xxt-float';
    container.setAttribute('data-xxt-theme', resolveUiTheme(uiThemeMode));
    container.innerHTML = `
      <div id="xxt-float-header">
        <div class="xxt-header-left">
          <span id="xxt-float-dot" class="xxt-status-dot"></span>
          <span id="xxt-float-title">学习通助手<span class="xxt-title-sep"> · </span><span class="xxt-mode-badge">${modeLabel}</span></span>
          <span id="xxt-float-capsule-info" class="xxt-capsule-info"></span>
        </div>
        <div class="xxt-header-right">
          <button id="xxt-mobile-settings" type="button" class="xxt-theme-pill" title="打开星答 iOS 设置与说明">设置</button>
          <button id="xxt-float-theme" type="button" class="xxt-theme-pill" title="切换配色"></button>
          <button id="xxt-float-toggle" type="button" title="最小化为胶囊">—</button>
        </div>
      </div>
      <div id="xxt-float-body">
        <div class="xxt-status-meta">
          <div id="xxt-float-status">就绪 · v${shortVer}</div>
          <span id="xxt-float-count">v${shortVer}</span>
        </div>
        <div class="xxt-progress-track"><div id="xxt-float-progress-bar"></div></div>
        <div id="xxt-float-actions">
          <button id="xxt-float-oneclick" type="button" class="xxt-btn-hero">一键答题</button>
          <button id="xxt-float-redo" type="button" class="xxt-btn xxt-btn-reuse" hidden title="只处理判错的选择题，优先使用本页公布的正确答案，其次使用本机纠正记录，不提交">重做错题</button>
          <div id="xxt-float-tools" class="xxt-tools-area${toolsCollapsed ? ' xxt-collapsed' : ''}">
            <div class="xxt-tools-grid">
              <button id="xxt-float-preview" type="button" class="xxt-btn xxt-btn-sub">检查抓题</button>
              <button id="xxt-float-start" type="button" class="xxt-btn xxt-btn-sub">搜题</button>
              <button id="xxt-float-fill" type="button" class="xxt-btn xxt-btn-sub">填答</button>
              <button id="xxt-float-refill" type="button" class="xxt-btn xxt-btn-sub xxt-btn-clear" title="${pageAdapter?.kind==='homework'?'清空本页可编辑答案，包括已判对题。只改错题请直接点「重做错题」':'清空本页可编辑答案'}">清空答案</button>
            </div>
            ${corrections && pageAdapter?.kind === 'exam' ? '<button id="xxt-float-reuse" type="button" class="xxt-btn xxt-btn-reuse">只填纠正答案</button>' : ''}
          </div>
          <div class="xxt-bottom-row">
            ${corrections
              ? `<div class="xxt-answer-split"><button id="xxt-float-answers" type="button" class="xxt-split-main">答案与纠正</button><button id="xxt-float-correct" type="button" class="xxt-split-edit" title="打开并展开手动纠正">纠错</button></div>`
              : `<button id="xxt-float-answers" type="button" class="xxt-btn xxt-btn-answer-full">答案与纠正</button>`}
            <button id="xxt-float-more-toggle" type="button" class="xxt-icon-toggle${toolsCollapsed ? '' : ' xxt-expanded'}" aria-expanded="${!toolsCollapsed}" title="${toolsCollapsed ? '展开工具' : '收起工具'}">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
            </button>
          </div>
        </div>
        <div id="xxt-float-log-wrap">
          <button id="xxt-float-log-toggle" type="button" aria-expanded="false">
            <span id="xxt-float-log-latest">运行日志 · 已就绪</span>
            <span id="xxt-float-log-label">详情</span>
          </button>
          <div id="xxt-float-log"></div>
        </div>
      </div>
    `;
    document.body.appendChild(container);
    applyUiTheme();

    document.getElementById('xxt-float-toggle').addEventListener('click', toggleMinimize);
    document.getElementById('xxt-mobile-settings').addEventListener('click', () => openIosSettingsModal());
    document.getElementById('xxt-float-theme').addEventListener('click', () => {
      const next = UI_THEME_ORDER[(UI_THEME_ORDER.indexOf(uiThemeMode) + 1) % UI_THEME_ORDER.length];
      saveUiTheme(next);
      log(`外观已切换：${UI_THEME_META[next].label}`);
    });
    document.getElementById('xxt-float-more-toggle').addEventListener('click', () => {
      const tools = document.getElementById('xxt-float-tools');
      const btn = document.getElementById('xxt-float-more-toggle');
      const collapsed = tools.classList.toggle('xxt-collapsed');
      btn.classList.toggle('xxt-expanded', !collapsed);
      btn.setAttribute('aria-expanded', String(!collapsed));
      btn.title = collapsed ? '展开工具' : '收起工具';
      try { localStorage.setItem(TOOLS_COLLAPSED_KEY, collapsed ? '1' : '0'); } catch {}
    });
    document.getElementById('xxt-float-log-toggle').addEventListener('click', () => {
      const wrap = document.getElementById('xxt-float-log-wrap');
      const btn = document.getElementById('xxt-float-log-toggle');
      const label = document.getElementById('xxt-float-log-label');
      const open = wrap.classList.toggle('xxt-log-open');
      btn.setAttribute('aria-expanded', String(open));
      if (label) label.textContent = open ? '收起' : '详情';
    });
    document.getElementById('xxt-float-start').addEventListener('click', () => {
      if (isSearching) {
        stopSearch();
      } else {
        startSearch();
      }
    });
    document.getElementById('xxt-float-preview').addEventListener('click', ()=>previewQuestions().catch(error=>log('检查抓题失败：'+error.message)));
    document.getElementById('xxt-float-oneclick').addEventListener('click', () => {
      if (isSearching) {
        stopSearch();
      } else {
        oneClickFlow();
      }
    });
    document.getElementById('xxt-float-answers').addEventListener('click', toggleAnswerPanel);
    document.getElementById('xxt-float-correct')?.addEventListener('click', async () => {
      if (!answerPanelVisible) await toggleAnswerPanel();
      else {
        selectCacheNamespace(await sendToBackground('getSettings'));
        await renderAnswerPanel(document.getElementById('xxt-answer-panel'));
      }
      const first=document.querySelector('#xxt-answer-panel details');
      if(first) first.open=true;
    });
    document.getElementById('xxt-float-fill').addEventListener('click', () => autoFillAll(false));
    const redo=document.getElementById('xxt-float-redo');
    const refreshRedo=()=>{
      const candidates=new Set([...document.querySelectorAll('.mark_answer .marking_cuo')].map(n=>n.closest('.questionLi')));
      const count=[...candidates].filter(el=>el && pageAdapter.grade(el)==='wrong').length;
      redo.hidden=!count;
      if (count) redo.textContent='重做错题（'+count+'）';
    };
    if (pageAdapter?.grade) {
      refreshRedo();
      const observer=new MutationObserver(changes=>{
        const marks='.marking_cuo,.marking_dui';
        if (changes.some(change=>{
          if (change.type==='attributes') {
            const el=change.target;
            return el.matches(marks) || el.matches('.mark_answer,.questionLi') ||
              (el.closest('.mark_answer') && (el.querySelector(marks) || /\bmarking_(cuo|dui)\b/.test(change.oldValue)));
          }
          return [...change.addedNodes,...change.removedNodes].some(n=>
            n.matches?.(marks) || n.querySelector?.(marks));
        })) refreshRedo();
      });
      observer.observe(document.body,{childList:true,subtree:true,attributeOldValue:true,
        attributeFilter:['class','style','hidden','aria-hidden']});
      redo.addEventListener('click',redoWrongFlow);
    }
    document.getElementById('xxt-float-reuse')?.addEventListener('click', ()=>autoFillAll(true));
    document.getElementById('xxt-float-refill').addEventListener('click', reFillAll);

    makeDraggable(container, document.getElementById('xxt-float-header'));
  }

  function toggleMinimize() {
    const root = document.getElementById('xxt-float');
    const body = document.getElementById('xxt-float-body');
    const toggle = document.getElementById('xxt-float-toggle');
    if (!root || !body || !toggle) return;
    const isMinimized = body.style.display === 'none';
    body.style.display = isMinimized ? 'block' : 'none';
    root.classList.toggle('xxt-minimized', !isMinimized);
    toggle.textContent = isMinimized ? '—' : '展开';
    toggle.title = isMinimized ? '最小化为胶囊' : '展开面板';
  }

  function updateFloatBtn() {
    const btn = document.getElementById('xxt-float-start');
    const status = document.getElementById('xxt-float-status');
    if (!btn) return;

    const hero = document.getElementById('xxt-float-oneclick');
    const dot = document.getElementById('xxt-float-dot');
    const countEl = document.getElementById('xxt-float-count');
    const bar = document.getElementById('xxt-float-progress-bar');
    const capsule = document.getElementById('xxt-float-capsule-info');
    const shortVer = PLUGIN_VERSION.replace(/-local$/, '');
    const stopping = activeFlow && !isSearching;
    const redo=document.getElementById('xxt-float-redo');
    if (redo) redo.disabled=activeFlow || isSearching || correctionBusy;

    btn.disabled = stopping;
    if (hero) {
      hero.disabled = stopping;
      hero.classList.toggle('running', isSearching && !stopping);
      hero.textContent = stopping ? '停止中…' : (isSearching ? '停止答题' : '一键答题');
    }
    if (dot) dot.classList.toggle('running', isSearching || stopping);

    const pct = totalCount > 0 ? Math.min(100, Math.round((currentIndex / totalCount) * 100)) : 0;
    if (stopping) {
      btn.textContent = '停止中…';
      status.textContent = '正在停止，请稍候';
      if (countEl) countEl.textContent = totalCount > 0 ? `${currentIndex}/${totalCount}` : '…';
      if (capsule) capsule.textContent = '停止中…';
    } else if (isSearching) {
      btn.textContent = '停止';
      btn.classList.add('running');
      status.textContent = totalCount > 0 ? `正在答题… ${currentIndex}/${totalCount}` : '正在准备…';
      if (countEl) countEl.textContent = totalCount > 0 ? `${currentIndex}/${totalCount}` : '…';
      if (bar) { bar.style.width = `${Math.max(12, pct)}%`; bar.classList.add('active'); }
      if (capsule) capsule.textContent = totalCount > 0 ? `答题中 ${currentIndex}/${totalCount}` : '答题中…';
      if (flowStats?.previewBatch) {
        const progress=flowStats.confirmed+'/'+totalCount;
        status.textContent='正在答题 · 已保存';
        if (countEl) countEl.textContent=progress;
        if (capsule) capsule.textContent='已保存 '+progress;
        if (bar) bar.style.width=(100*flowStats.confirmed/Math.max(1,totalCount))+'%';
      }
    } else {
      btn.textContent = '搜题';
      btn.classList.remove('running');
      if (bar) bar.classList.remove('active');
      if (capsule) capsule.textContent = '';
      if (wasStopped) {
        status.textContent = `已停止 ${currentIndex}/${totalCount}，可重新开始`;
        if (countEl) countEl.textContent = totalCount > 0 ? `${currentIndex}/${totalCount}` : `v${shortVer}`;
        if (bar) bar.style.width = `${pct}%`;
      } else if (lastFlowError) {
        status.textContent = lastFlowError.endsWith('待核对') ? lastFlowError : '已暂停：' + lastFlowError;
        if (countEl) countEl.textContent = '异常';
        if (bar) bar.style.width = `${pct}%`;
      } else if (currentIndex > 0) {
        status.textContent = `完成 ${totalCount}/${totalCount}`;
        if (countEl) countEl.textContent = `${totalCount}/${totalCount}`;
        if (bar) bar.style.width = '100%';
      } else {
        status.textContent = `就绪 · v${shortVer}`;
        if (countEl) countEl.textContent = `v${shortVer}`;
        if (bar) bar.style.width = '100%';
      }
      if (isExamPreviewPage() && totalCount>0 && (wasStopped || lastFlowError)) {
        const rows=[...document.querySelectorAll('div[id^="sigleQuestionDiv_"]')];
        const saved=rows.filter(row=>isAlreadyAnswered(row)).length;
        if (wasStopped) status.textContent='已停止，可重新开始';
        if (countEl) countEl.textContent='已保存 '+saved+'/'+rows.length;
        if (bar) bar.style.width=(100*saved/Math.max(1,rows.length))+'%';
      }
    }
  }

  let logScrollFrame = null;
  function log(msg) {
    const logEl = document.getElementById('xxt-float-log');
    if (!logEl) return;

    const line = document.createElement('div');
    line.textContent = `[${new Date().toLocaleTimeString()}] ${msg}`;
    logEl.appendChild(line);
    while (logEl.children.length > 100) {
      logEl.removeChild(logEl.firstChild);
    }
    if (typeof window.requestAnimationFrame !== 'function') {
      logEl.scrollTop = logEl.scrollHeight;
    } else if (logScrollFrame === null) {
      logScrollFrame = window.requestAnimationFrame(() => {
        logScrollFrame = null;
        logEl.scrollTop = logEl.scrollHeight;
      });
    }

    const latest = document.getElementById('xxt-float-log-latest');
    if (latest) latest.textContent = String(msg || '');

    console.log('[XXT Assistant]', msg);
  }

function makeDraggable(el, handle) {
  const sizeKey = 'xxt_mobile_float_size_v1';
  let size;
  void gmGet(sizeKey).then(saved => {
    if (Number.isFinite(saved?.width) && saved.width > 0 &&
        Number.isFinite(saved?.height) && saved.height > 0) {
      size = saved;
      layout();
    }
  }).catch(() => {});

  const grip = document.createElement('button');
  grip.type = 'button';
  grip.className = 'xxt-float-resize';
  grip.textContent = '↖';
  grip.title = '拖动调整浮窗大小';
  grip.setAttribute('aria-label', '调整浮窗大小，可拖动或使用方向键');
  handle.prepend(grip);
  el.classList.add('xxt-touch-float');

  const visual = window.visualViewport;
  let anchor = {right: 10, bottom: 10};
  let gesture = null;
  let frame = 0;
  const clamp = (value, min, max) => Math.min(Math.max(value, min), Math.max(min, max));

  function viewport() {
    const width = visual?.width || window.innerWidth;
    const height = visual?.height || window.innerHeight;
    return {left: visual?.offsetLeft || 0, top: visual?.offsetTop || 0, width, height,
      gap: Math.min(10, width / 4, height / 4)};
  }

  function layout() {
    const {left, top, width, height, gap} = viewport();
    el.style.setProperty('--xxt-float-max-width', `${width - 2 * gap}px`);
    el.style.setProperty('--xxt-float-max-height', `${height - 2 * gap}px`);
    if (size) {
      el.style.setProperty('--xxt-float-user-width', `${size.width}px`);
      el.style.setProperty('--xxt-float-user-height', `${size.height}px`);
    }
    const rect = el.getBoundingClientRect();
    el.style.left = `${left + width - rect.width - clamp(anchor.right, gap, width - rect.width - gap)}px`;
    el.style.top = `${top + height - rect.height - clamp(anchor.bottom, gap, height - rect.height - gap)}px`;
    el.style.right = 'auto';
    el.style.bottom = 'auto';
  }

  function scheduleLayout() {
    if (frame) return;
    frame = window.requestAnimationFrame(() => {
      frame = 0;
      layout();
    });
  }

  function currentAnchor(rect, view) {
    return {right: view.left + view.width - rect.right, bottom: view.top + view.height - rect.bottom};
  }

  function resize(width, height, view) {
    const maxWidth = Math.max(1, view.width - anchor.right - view.gap);
    const maxHeight = Math.max(1, view.height - anchor.bottom - view.gap);
    size = {width: clamp(width, Math.min(220, maxWidth), maxWidth),
      height: clamp(height, Math.min(145, maxHeight), maxHeight)};
    layout();
  }

  function rememberSize() {
    void gmSet(sizeKey, size).catch(() => {});
  }

  function bindPointer(control, resizing) {
    control.addEventListener('pointerdown', event => {
      if (gesture || !event.isPrimary || event.button !== 0) return;
      if (!resizing && event.target.closest('button, a, input, select, textarea')) return;
      const view = viewport();
      const rect = el.getBoundingClientRect();
      gesture = {control, id: event.pointerId, x: event.clientX, y: event.clientY, rect,
        anchor: currentAnchor(rect, view), changed: false};
      try { control.setPointerCapture(event.pointerId); } catch {}
      event.preventDefault();
    });

    function ownsPointer(event) {
      return gesture?.id === event.pointerId && gesture.control === control;
    }

    control.addEventListener('pointermove', event => {
      if (!ownsPointer(event)) return;
      const dx = event.clientX - gesture.x;
      const dy = event.clientY - gesture.y;
      if (!gesture.changed && Math.max(Math.abs(dx), Math.abs(dy)) < 3) return;
      gesture.changed = true;
      if (resizing) {
        anchor = gesture.anchor;
        resize(gesture.rect.width - dx, gesture.rect.height - dy, viewport());
      } else {
        const {width, height, gap} = viewport();
        anchor = {right: clamp(gesture.anchor.right - dx, gap, width - gesture.rect.width - gap),
          bottom: clamp(gesture.anchor.bottom - dy, gap, height - gesture.rect.height - gap)};
        layout();
      }
    });

    for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      control.addEventListener(name, event => {
        if (!ownsPointer(event)) return;
        if (resizing && gesture.changed) rememberSize();
        gesture = null;
      });
    }
  }

  bindPointer(handle, false);
  bindPointer(grip, true);
  grip.addEventListener('keydown', event => {
    const deltas = {ArrowLeft: [16, 0], ArrowRight: [-16, 0], ArrowUp: [0, 16], ArrowDown: [0, -16]};
    if (!Object.hasOwn(deltas, event.key)) return;
    event.preventDefault();
    const [dx, dy] = deltas[event.key];
    const rect = el.getBoundingClientRect();
    const view = viewport();
    anchor = currentAnchor(rect, view);
    resize(rect.width + dx, rect.height + dy, view);
    rememberSize();
  });

  window.addEventListener('resize', scheduleLayout);
  visual?.addEventListener('resize', scheduleLayout);
  visual?.addEventListener('scroll', scheduleLayout);
  if (window.ResizeObserver) new ResizeObserver(scheduleLayout).observe(el);
  layout();
}


  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  // ==================== 初始化 ====================

  // 快速检查页面是否包含题目元素
  function checkPageHasQuestions() {
    if (document.querySelector('div[id^="question"]')) return true;
    if (document.querySelector('.TiMu.newTiMu')) return true;
    if (document.querySelector('.TiMu.divQuestion')) return true;
    if (document.querySelector('div.answerBg')) return true;
    if (document.querySelector('ul.Zy_ulTop')) return true;
    if (document.querySelector('span.newZy_TItle')) return true;
    if (document.querySelector('h3.mark_name')) return true;
    return false;
  }

  function init() {
    if (document.getElementById('xxt-float')) return;

    if (!document.body || document.body.children.length === 0) return false;

    // 启动时清理格式不合法的旧缓存
    cleanupBadCache();

    // 没有题目元素的页面不注入浮窗
    if (!checkPageHasQuestions()) return false;

    pageAdapter?.captureSavedAnswers?.();
    initUiTheme();
    createFloatUI();
    log(`插件已加载 v${PLUGIN_VERSION}，点击「一键答题」`);
    if (isExamPreviewPage()) log('考试预览已连接：逐题等待官方保存确认，保存失败即停；交卷由你操作。');
    if (location.pathname.startsWith('/exam-ans/exam/test/')) log('考试页已连接：仅处理当前已加载题目，下一题和提交由你操作。');

    return true;
  }

  // 轮询等待页面渲染完成
  function waitForPageReady() {
    const maxWait = 15000; // 最多等 15 秒
    const interval = 500;
    let elapsed = 0;

    function tryInit() {
      if (init()) return; // 初始化成功，停止轮询
      elapsed += interval;
      if (elapsed < maxWait) {
        setTimeout(tryInit, interval);
      }
    }

    // 立即尝试 + 轮询
    tryInit();

    // MutationObserver 监听 DOM 变化，一旦有内容就初始化
    if (document.documentElement) {
      const observer = new MutationObserver(() => {
        if (document.body && document.body.children.length > 0 && !document.getElementById('xxt-float')) {
          init();
          observer.disconnect();
        }
      });
      observer.observe(document.documentElement, { childList: true, subtree: true });
      // 15 秒后自动停止监听
      setTimeout(() => observer.disconnect(), maxWait);
    }
  }

  pageAdapter = typeof window.__xxtCreatePageAdapter === 'function'
    ? window.__xxtCreatePageAdapter({
      log, optionIsSelected, choiceControls, fillAnswerControls, isRunning: () => isSearching,
      halt: stopSearch
    }) : {kind: 'homework'};

  waitForPageReady();
})();

  }
if (["https://mooc1.chaoxing.com/mooc-ans/mooc2/exam/start*","https://mooc1.chaoxing.com/exam-ans/exam/test/reVersionTestStartNew*","https://mooc1.chaoxing.com/exam/dojoing*","https://mooc1-1.chaoxing.com/exam/dojoing*","https://mooc1.chaoxing.com/exam-ans/mooc2/exam/preview*","https://mooc1-1.chaoxing.com/exam-ans/mooc2/exam/preview*","https://mooc1-2.chaoxing.com/exam-ans/mooc2/exam/preview*"].some(matchesRoute)) {
    /*!
 * html2canvas 1.4.1 <https://html2canvas.hertzen.com>
 * Copyright (c) 2022 Niklas von Hertzen <https://hertzen.com>
 * Released under MIT License
 */
!function(A,e){"object"==typeof exports&&"undefined"!=typeof module?module.exports=e():"function"==typeof define&&define.amd?define(e):(A="undefined"!=typeof globalThis?globalThis:A||self).html2canvas=e()}(this,function(){"use strict";
/*! *****************************************************************************
    Copyright (c) Microsoft Corporation.

    Permission to use, copy, modify, and/or distribute this software for any
    purpose with or without fee is hereby granted.

    THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
    REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY
    AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
    INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM
    LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR
    OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR
    PERFORMANCE OF THIS SOFTWARE.
    ***************************************************************************** */var r=function(A,e){return(r=Object.setPrototypeOf||{__proto__:[]}instanceof Array&&function(A,e){A.__proto__=e}||function(A,e){for(var t in e)Object.prototype.hasOwnProperty.call(e,t)&&(A[t]=e[t])})(A,e)};function A(A,e){if("function"!=typeof e&&null!==e)throw new TypeError("Class extends value "+String(e)+" is not a constructor or null");function t(){this.constructor=A}r(A,e),A.prototype=null===e?Object.create(e):(t.prototype=e.prototype,new t)}var h=function(){return(h=Object.assign||function(A){for(var e,t=1,r=arguments.length;t<r;t++)for(var B in e=arguments[t])Object.prototype.hasOwnProperty.call(e,B)&&(A[B]=e[B]);return A}).apply(this,arguments)};function a(A,s,o,i){return new(o=o||Promise)(function(t,e){function r(A){try{n(i.next(A))}catch(A){e(A)}}function B(A){try{n(i.throw(A))}catch(A){e(A)}}function n(A){var e;A.done?t(A.value):((e=A.value)instanceof o?e:new o(function(A){A(e)})).then(r,B)}n((i=i.apply(A,s||[])).next())})}function H(t,r){var B,n,s,o={label:0,sent:function(){if(1&s[0])throw s[1];return s[1]},trys:[],ops:[]},A={next:e(0),throw:e(1),return:e(2)};return"function"==typeof Symbol&&(A[Symbol.iterator]=function(){return this}),A;function e(e){return function(A){return function(e){if(B)throw new TypeError("Generator is already executing.");for(;o;)try{if(B=1,n&&(s=2&e[0]?n.return:e[0]?n.throw||((s=n.return)&&s.call(n),0):n.next)&&!(s=s.call(n,e[1])).done)return s;switch(n=0,(e=s?[2&e[0],s.value]:e)[0]){case 0:case 1:s=e;break;case 4:return o.label++,{value:e[1],done:!1};case 5:o.label++,n=e[1],e=[0];continue;case 7:e=o.ops.pop(),o.trys.pop();continue;default:if(!(s=0<(s=o.trys).length&&s[s.length-1])&&(6===e[0]||2===e[0])){o=0;continue}if(3===e[0]&&(!s||e[1]>s[0]&&e[1]<s[3])){o.label=e[1];break}if(6===e[0]&&o.label<s[1]){o.label=s[1],s=e;break}if(s&&o.label<s[2]){o.label=s[2],o.ops.push(e);break}s[2]&&o.ops.pop(),o.trys.pop();continue}e=r.call(t,o)}catch(A){e=[6,A],n=0}finally{B=s=0}if(5&e[0])throw e[1];return{value:e[0]?e[1]:void 0,done:!0}}([e,A])}}}function t(A,e,t){if(t||2===arguments.length)for(var r,B=0,n=e.length;B<n;B++)!r&&B in e||((r=r||Array.prototype.slice.call(e,0,B))[B]=e[B]);return A.concat(r||e)}var d=(B.prototype.add=function(A,e,t,r){return new B(this.left+A,this.top+e,this.width+t,this.height+r)},B.fromClientRect=function(A,e){return new B(e.left+A.windowBounds.left,e.top+A.windowBounds.top,e.width,e.height)},B.fromDOMRectList=function(A,e){e=Array.from(e).find(function(A){return 0!==A.width});return e?new B(e.left+A.windowBounds.left,e.top+A.windowBounds.top,e.width,e.height):B.EMPTY},B.EMPTY=new B(0,0,0,0),B);function B(A,e,t,r){this.left=A,this.top=e,this.width=t,this.height=r}for(var f=function(A,e){return d.fromClientRect(A,e.getBoundingClientRect())},Q=function(A){for(var e=[],t=0,r=A.length;t<r;){var B,n=A.charCodeAt(t++);55296<=n&&n<=56319&&t<r?56320==(64512&(B=A.charCodeAt(t++)))?e.push(((1023&n)<<10)+(1023&B)+65536):(e.push(n),t--):e.push(n)}return e},g=function(){for(var A=[],e=0;e<arguments.length;e++)A[e]=arguments[e];if(String.fromCodePoint)return String.fromCodePoint.apply(String,A);var t=A.length;if(!t)return"";for(var r=[],B=-1,n="";++B<t;){var s=A[B];s<=65535?r.push(s):(s-=65536,r.push(55296+(s>>10),s%1024+56320)),(B+1===t||16384<r.length)&&(n+=String.fromCharCode.apply(String,r),r.length=0)}return n},e="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/",n="undefined"==typeof Uint8Array?[]:new Uint8Array(256),s=0;s<e.length;s++)n[e.charCodeAt(s)]=s;for(var o="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/",c="undefined"==typeof Uint8Array?[]:new Uint8Array(256),i=0;i<o.length;i++)c[o.charCodeAt(i)]=i;function w(A,e,t){return A.slice?A.slice(e,t):new Uint16Array(Array.prototype.slice.call(A,e,t))}var U=(l.prototype.get=function(A){var e;if(0<=A){if(A<55296||56319<A&&A<=65535)return e=this.index[A>>5],this.data[e=(e<<2)+(31&A)];if(A<=65535)return e=this.index[2048+(A-55296>>5)],this.data[e=(e<<2)+(31&A)];if(A<this.highStart)return e=this.index[e=2080+(A>>11)],e=this.index[e+=A>>5&63],this.data[e=(e<<2)+(31&A)];if(A<=1114111)return this.data[this.highValueIndex]}return this.errorValue},l);function l(A,e,t,r,B,n){this.initialValue=A,this.errorValue=e,this.highStart=t,this.highValueIndex=r,this.index=B,this.data=n}for(var C="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/",u="undefined"==typeof Uint8Array?[]:new Uint8Array(256),F=0;F<C.length;F++)u[C.charCodeAt(F)]=F;function p(A,e,t,r){var B=r[t];if(Array.isArray(A)?-1!==A.indexOf(B):A===B)for(var n=t;n<=r.length;){if((o=r[++n])===e)return 1;if(o!==D)break}if(B===D)for(n=t;0<n;){var s=r[--n];if(Array.isArray(A)?-1!==A.indexOf(s):A===s)for(var o,i=t;i<=r.length;){if((o=r[++i])===e)return 1;if(o!==D)break}if(s!==D)break}}function E(A,e){for(var t=A;0<=t;){var r=e[t];if(r!==D)return r;t--}return 0}function I(t,A){var e=(B=function(A,r){void 0===r&&(r="strict");var B=[],n=[],s=[];return A.forEach(function(A,e){var t=rA.get(A);if(50<t?(s.push(!0),t-=50):s.push(!1),-1!==["normal","auto","loose"].indexOf(r)&&-1!==[8208,8211,12316,12448].indexOf(A))return n.push(e),B.push(16);if(4!==t&&11!==t)return n.push(e),31===t?B.push("strict"===r?O:q):t===AA||29===t?B.push(J):43===t?131072<=A&&A<=196605||196608<=A&&A<=262141?B.push(q):B.push(J):void B.push(t);if(0===e)return n.push(e),B.push(J);t=B[e-1];return-1===iA.indexOf(t)?(n.push(n[e-1]),B.push(t)):(n.push(e),B.push(J))}),[n,B,s]}(t,(A=A||{lineBreak:"normal",wordBreak:"normal"}).lineBreak))[0],r=B[1],B=B[2];return[e,r="break-all"===A.wordBreak||"break-word"===A.wordBreak?r.map(function(A){return-1!==[R,J,AA].indexOf(A)?q:A}):r,"keep-all"===A.wordBreak?B.map(function(A,e){return A&&19968<=t[e]&&t[e]<=40959}):void 0]}var y,K,m,L,b,D=10,v=13,x=15,M=17,S=18,T=19,G=20,O=21,V=22,k=24,R=25,N=26,P=27,X=28,J=30,Y=32,W=33,Z=34,_=35,q=37,j=38,z=39,$=40,AA=42,eA=[9001,65288],tA="×",rA=(m=function(A){var e,t,r,B,n=.75*A.length,s=A.length,o=0;"="===A[A.length-1]&&(n--,"="===A[A.length-2]&&n--);for(var n=new("undefined"!=typeof ArrayBuffer&&"undefined"!=typeof Uint8Array&&void 0!==Uint8Array.prototype.slice?ArrayBuffer:Array)(n),i=Array.isArray(n)?n:new Uint8Array(n),Q=0;Q<s;Q+=4)e=c[A.charCodeAt(Q)],t=c[A.charCodeAt(Q+1)],r=c[A.charCodeAt(Q+2)],B=c[A.charCodeAt(Q+3)],i[o++]=e<<2|t>>4,i[o++]=(15&t)<<4|r>>2,i[o++]=(3&r)<<6|63&B;return n}(y="KwAAAAAAAAAACA4AUD0AADAgAAACAAAAAAAIABAAGABAAEgAUABYAGAAaABgAGgAYgBqAF8AZwBgAGgAcQB5AHUAfQCFAI0AlQCdAKIAqgCyALoAYABoAGAAaABgAGgAwgDKAGAAaADGAM4A0wDbAOEA6QDxAPkAAQEJAQ8BFwF1AH0AHAEkASwBNAE6AUIBQQFJAVEBWQFhAWgBcAF4ATAAgAGGAY4BlQGXAZ8BpwGvAbUBvQHFAc0B0wHbAeMB6wHxAfkBAQIJAvEBEQIZAiECKQIxAjgCQAJGAk4CVgJeAmQCbAJ0AnwCgQKJApECmQKgAqgCsAK4ArwCxAIwAMwC0wLbAjAA4wLrAvMC+AIAAwcDDwMwABcDHQMlAy0DNQN1AD0DQQNJA0kDSQNRA1EDVwNZA1kDdQB1AGEDdQBpA20DdQN1AHsDdQCBA4kDkQN1AHUAmQOhA3UAdQB1AHUAdQB1AHUAdQB1AHUAdQB1AHUAdQB1AHUAdQB1AKYDrgN1AHUAtgO+A8YDzgPWAxcD3gPjA+sD8wN1AHUA+wMDBAkEdQANBBUEHQQlBCoEFwMyBDgEYABABBcDSARQBFgEYARoBDAAcAQzAXgEgASIBJAEdQCXBHUAnwSnBK4EtgS6BMIEyAR1AHUAdQB1AHUAdQCVANAEYABgAGAAYABgAGAAYABgANgEYADcBOQEYADsBPQE/AQEBQwFFAUcBSQFLAU0BWQEPAVEBUsFUwVbBWAAYgVgAGoFcgV6BYIFigWRBWAAmQWfBaYFYABgAGAAYABgAKoFYACxBbAFuQW6BcEFwQXHBcEFwQXPBdMF2wXjBeoF8gX6BQIGCgYSBhoGIgYqBjIGOgZgAD4GRgZMBmAAUwZaBmAAYABgAGAAYABgAGAAYABgAGAAYABgAGIGYABpBnAGYABgAGAAYABgAGAAYABgAGAAYAB4Bn8GhQZgAGAAYAB1AHcDFQSLBmAAYABgAJMGdQA9A3UAmwajBqsGqwaVALMGuwbDBjAAywbSBtIG1QbSBtIG0gbSBtIG0gbdBuMG6wbzBvsGAwcLBxMHAwcbByMHJwcsBywHMQcsB9IGOAdAB0gHTgfSBkgHVgfSBtIG0gbSBtIG0gbSBtIG0gbSBiwHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAdgAGAALAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAdbB2MHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsB2kH0gZwB64EdQB1AHUAdQB1AHUAdQB1AHUHfQdgAIUHjQd1AHUAlQedB2AAYAClB6sHYACzB7YHvgfGB3UAzgfWBzMB3gfmB1EB7gf1B/0HlQENAQUIDQh1ABUIHQglCBcDLQg1CD0IRQhNCEEDUwh1AHUAdQBbCGMIZAhlCGYIZwhoCGkIYwhkCGUIZghnCGgIaQhjCGQIZQhmCGcIaAhpCGMIZAhlCGYIZwhoCGkIYwhkCGUIZghnCGgIaQhjCGQIZQhmCGcIaAhpCGMIZAhlCGYIZwhoCGkIYwhkCGUIZghnCGgIaQhjCGQIZQhmCGcIaAhpCGMIZAhlCGYIZwhoCGkIYwhkCGUIZghnCGgIaQhjCGQIZQhmCGcIaAhpCGMIZAhlCGYIZwhoCGkIYwhkCGUIZghnCGgIaQhjCGQIZQhmCGcIaAhpCGMIZAhlCGYIZwhoCGkIYwhkCGUIZghnCGgIaQhjCGQIZQhmCGcIaAhpCGMIZAhlCGYIZwhoCGkIYwhkCGUIZghnCGgIaQhjCGQIZQhmCGcIaAhpCGMIZAhlCGYIZwhoCGkIYwhkCGUIZghnCGgIaQhjCGQIZQhmCGcIaAhpCGMIZAhlCGYIZwhoCGkIYwhkCGUIZghnCGgIaQhjCGQIZQhmCGcIaAhpCGMIZAhlCGYIZwhoCGkIYwhkCGUIZghnCGgIaQhjCGQIZQhmCGcIaAhpCGMIZAhlCGYIZwhoCGkIYwhkCGUIZghnCGgIaQhjCGQIZQhmCGcIaAhpCGMIZAhlCGYIZwhoCGkIYwhkCGUIZghnCGgIaQhjCGQIZQhmCGcIaAhpCGMIZAhlCGYIZwhoCGkIYwhkCGUIZghnCGgIaQhjCGQIZQhmCGcIaAhpCGMIZAhlCGYIZwhoCGkIYwhkCGUIZghnCGgIaQhjCGQIZQhmCGcIaAhpCGMIZAhlCGYIZwhoCGkIYwhkCGUIZghnCGgIaQhjCGQIZQhmCGcIaAhpCGMIZAhlCGYIZwhoCGkIYwhkCGUIZghnCGgIaQhjCGQIZQhmCGcIaAhpCGMIZAhlCGYIZwhoCGkIYwhkCGUIZghnCGgIcAh3CHoIMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwAIIIggiCCIIIggiCCIIIggiCCIIIggiCCIIIggiCCIIIggiCCIIIggiCCIIIggiCCIIIggiCCIIIggiCCIIIgggwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAALAcsBywHLAcsBywHLAcsBywHLAcsB4oILAcsB44I0gaWCJ4Ipgh1AHUAqgiyCHUAdQB1AHUAdQB1AHUAdQB1AHUAtwh8AXUAvwh1AMUIyQjRCNkI4AjoCHUAdQB1AO4I9gj+CAYJDgkTCS0HGwkjCYIIggiCCIIIggiCCIIIggiCCIIIggiCCIIIggiCCIIIggiCCIIIggiCCIIIggiCCIIIggiCCIIIggiCCIIIggiAAIAAAAFAAYABgAGIAXwBgAHEAdQBFAJUAogCyAKAAYABgAEIA4ABGANMA4QDxAMEBDwE1AFwBLAE6AQEBUQF4QkhCmEKoQrhCgAHIQsAB0MLAAcABwAHAAeDC6ABoAHDCwMMAAcABwAHAAdDDGMMAAcAB6MM4wwjDWMNow3jDaABoAGgAaABoAGgAaABoAGgAaABoAGgAaABoAGgAaABoAGgAaABoAEjDqABWw6bDqABpg6gAaABoAHcDvwOPA+gAaABfA/8DvwO/A78DvwO/A78DvwO/A78DvwO/A78DvwO/A78DvwO/A78DvwO/A78DvwO/A78DvwO/A78DpcPAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcAB9cPKwkyCToJMAB1AHUAdQBCCUoJTQl1AFUJXAljCWcJawkwADAAMAAwAHMJdQB2CX4JdQCECYoJjgmWCXUAngkwAGAAYABxAHUApgn3A64JtAl1ALkJdQDACTAAMAAwADAAdQB1AHUAdQB1AHUAdQB1AHUAowYNBMUIMAAwADAAMADICcsJ0wnZCRUE4QkwAOkJ8An4CTAAMAB1AAAKvwh1AAgKDwoXCh8KdQAwACcKLgp1ADYKqAmICT4KRgowADAAdQB1AE4KMAB1AFYKdQBeCnUAZQowADAAMAAwADAAMAAwADAAMAAVBHUAbQowADAAdQC5CXUKMAAwAHwBxAijBogEMgF9CoQKiASMCpQKmgqIBKIKqgquCogEDQG2Cr4KxgrLCjAAMADTCtsKCgHjCusK8Qr5CgELMAAwADAAMAB1AIsECQsRC3UANAEZCzAAMAAwADAAMAB1ACELKQswAHUANAExCzkLdQBBC0kLMABRC1kLMAAwADAAMAAwADAAdQBhCzAAMAAwAGAAYABpC3ELdwt/CzAAMACHC4sLkwubC58Lpwt1AK4Ltgt1APsDMAAwADAAMAAwADAAMAAwAL4LwwvLC9IL1wvdCzAAMADlC+kL8Qv5C/8LSQswADAAMAAwADAAMAAwADAAMAAHDDAAMAAwADAAMAAODBYMHgx1AHUAdQB1AHUAdQB1AHUAdQB1AHUAdQB1AHUAdQB1AHUAdQB1AHUAdQB1AHUAdQB1AHUAdQB1ACYMMAAwADAAdQB1AHUALgx1AHUAdQB1AHUAdQA2DDAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwAHUAdQB1AHUAdQB1AHUAdQB1AHUAdQB1AHUAdQB1AHUAdQB1AD4MdQBGDHUAdQB1AHUAdQB1AEkMdQB1AHUAdQB1AFAMMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwAHUAdQB1AHUAdQB1AHUAdQB1AHUAdQB1AHUAdQBYDHUAdQB1AF8MMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAB1AHUAdQB1AHUAdQB1AHUAdQB1AHUAdQB1AHUAdQB1AHUA+wMVBGcMMAAwAHwBbwx1AHcMfwyHDI8MMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAYABgAJcMMAAwADAAdQB1AJ8MlQClDDAAMACtDCwHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsB7UMLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHdQB1AHUAdQB1AHUAdQB1AHUAdQB1AHUAdQB1AA0EMAC9DDAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAsBywHLAcsBywHLAcsBywHLQcwAMEMyAwsBywHLAcsBywHLAcsBywHLAcsBywHzAwwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwAHUAdQB1ANQM2QzhDDAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMABgAGAAYABgAGAAYABgAOkMYADxDGAA+AwADQYNYABhCWAAYAAODTAAMAAwADAAFg1gAGAAHg37AzAAMAAwADAAYABgACYNYAAsDTQNPA1gAEMNPg1LDWAAYABgAGAAYABgAGAAYABgAGAAUg1aDYsGVglhDV0NcQBnDW0NdQ15DWAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAlQCBDZUAiA2PDZcNMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAnw2nDTAAMAAwADAAMAAwAHUArw23DTAAMAAwADAAMAAwADAAMAAwADAAMAB1AL8NMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAB1AHUAdQB1AHUAdQDHDTAAYABgAM8NMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAA1w11ANwNMAAwAD0B5A0wADAAMAAwADAAMADsDfQN/A0EDgwOFA4wABsOMAAwADAAMAAwADAAMAAwANIG0gbSBtIG0gbSBtIG0gYjDigOwQUuDsEFMw7SBjoO0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIGQg5KDlIOVg7SBtIGXg5lDm0OdQ7SBtIGfQ6EDooOjQ6UDtIGmg6hDtIG0gaoDqwO0ga0DrwO0gZgAGAAYADEDmAAYAAkBtIGzA5gANIOYADaDokO0gbSBt8O5w7SBu8O0gb1DvwO0gZgAGAAxA7SBtIG0gbSBtIGYABgAGAAYAAED2AAsAUMD9IG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIGFA8sBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAccD9IGLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHJA8sBywHLAcsBywHLAccDywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywPLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAc0D9IG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIGLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAccD9IG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIGFA8sBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHLAcsBywHPA/SBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gbSBtIG0gYUD0QPlQCVAJUAMAAwADAAMACVAJUAlQCVAJUAlQCVAEwPMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAA//8EAAQABAAEAAQABAAEAAQABAANAAMAAQABAAIABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQACgATABcAHgAbABoAHgAXABYAEgAeABsAGAAPABgAHABLAEsASwBLAEsASwBLAEsASwBLABgAGAAeAB4AHgATAB4AUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQABYAGwASAB4AHgAeAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAAWAA0AEQAeAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArAAQABAAEAAQABAAFAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAJABYAGgAbABsAGwAeAB0AHQAeAE8AFwAeAA0AHgAeABoAGwBPAE8ADgBQAB0AHQAdAE8ATwAXAE8ATwBPABYAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAB0AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAdAFAAUABQAFAAUABQAFAAUAAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAFAAHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAAeAB4AHgAeAFAATwBAAE8ATwBPAEAATwBQAFAATwBQAB4AHgAeAB4AHgAeAB0AHQAdAB0AHgAdAB4ADgBQAFAAUABQAFAAHgAeAB4AHgAeAB4AHgBQAB4AUAAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4ABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAJAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAkACQAJAAkACQAJAAkABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAeAB4AHgAeAFAAHgAeAB4AKwArAFAAUABQAFAAGABQACsAKwArACsAHgAeAFAAHgBQAFAAUAArAFAAKwAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AKwAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4ABAAEAAQABAAEAAQABAAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAArACsAUAAeAB4AHgAeAB4AHgBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAAYAA0AKwArAB4AHgAbACsABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQADQAEAB4ABAAEAB4ABAAEABMABAArACsAKwArACsAKwArACsAVgBWAFYAVgBWAFYAVgBWAFYAVgBWAFYAVgBWAFYAVgBWAFYAVgBWAFYAVgBWAFYAVgBWAFYAKwArACsAKwBWAFYAVgBWAB4AHgArACsAKwArACsAKwArACsAKwArACsAHgAeAB4AHgAeAB4AHgAeAB4AGgAaABoAGAAYAB4AHgAEAAQABAAEAAQABAAEAAQABAAEAAQAEwAEACsAEwATAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABABLAEsASwBLAEsASwBLAEsASwBLABoAGQAZAB4AUABQAAQAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQABMAUAAEAAQABAAEAAQABAAEAB4AHgAEAAQABAAEAAQABABQAFAABAAEAB4ABAAEAAQABABQAFAASwBLAEsASwBLAEsASwBLAEsASwBQAFAAUAAeAB4AUAAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AKwAeAFAABABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAABAAEAAQABAAEAAQABAAEAAQABAAEAFAAKwArACsAKwArACsAKwArACsAKwArACsAKwArAEsASwBLAEsASwBLAEsASwBLAEsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAABAAEAAQABAAEAAQABAAEAAQAUABQAB4AHgAYABMAUAArACsABAAbABsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAAEAAQABAAEAFAABAAEAAQABAAEAFAABAAEAAQAUAAEAAQABAAEAAQAKwArAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeACsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAAEAAQABAArACsAHgArAFAAUABQAFAAUABQAFAAUABQAFAAUAArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAArAFAAUABQAFAAUABQAFAAUABQAFAAKwArACsAKwArACsAKwArACsAKwArAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAB4ABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAAQABAAEAFAABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQAUAAEAAQABAAEAAQABAAEAFAAUABQAFAAUABQAFAAUABQAFAABAAEAA0ADQBLAEsASwBLAEsASwBLAEsASwBLAB4AUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAAEAAQABAArAFAAUABQAFAAUABQAFAAUAArACsAUABQACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAKwBQAFAAUABQAFAAUABQACsAUAArACsAKwBQAFAAUABQACsAKwAEAFAABAAEAAQABAAEAAQABAArACsABAAEACsAKwAEAAQABABQACsAKwArACsAKwArACsAKwAEACsAKwArACsAUABQACsAUABQAFAABAAEACsAKwBLAEsASwBLAEsASwBLAEsASwBLAFAAUAAaABoAUABQAFAAUABQAEwAHgAbAFAAHgAEACsAKwAEAAQABAArAFAAUABQAFAAUABQACsAKwArACsAUABQACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAKwBQAFAAUABQAFAAUABQACsAUABQACsAUABQACsAUABQACsAKwAEACsABAAEAAQABAAEACsAKwArACsABAAEACsAKwAEAAQABAArACsAKwAEACsAKwArACsAKwArACsAUABQAFAAUAArAFAAKwArACsAKwArACsAKwBLAEsASwBLAEsASwBLAEsASwBLAAQABABQAFAAUAAEAB4AKwArACsAKwArACsAKwArACsAKwAEAAQABAArAFAAUABQAFAAUABQAFAAUABQACsAUABQAFAAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAKwBQAFAAUABQAFAAUABQACsAUABQACsAUABQAFAAUABQACsAKwAEAFAABAAEAAQABAAEAAQABAAEACsABAAEAAQAKwAEAAQABAArACsAUAArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwBQAFAABAAEACsAKwBLAEsASwBLAEsASwBLAEsASwBLAB4AGwArACsAKwArACsAKwArAFAABAAEAAQABAAEAAQAKwAEAAQABAArAFAAUABQAFAAUABQAFAAUAArACsAUABQACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAAQABAAEAAQABAArACsABAAEACsAKwAEAAQABAArACsAKwArACsAKwArAAQABAAEACsAKwArACsAUABQACsAUABQAFAABAAEACsAKwBLAEsASwBLAEsASwBLAEsASwBLAB4AUABQAFAAUABQAFAAUAArACsAKwArACsAKwArACsAKwArAAQAUAArAFAAUABQAFAAUABQACsAKwArAFAAUABQACsAUABQAFAAUAArACsAKwBQAFAAKwBQACsAUABQACsAKwArAFAAUAArACsAKwBQAFAAUAArACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUAArACsAKwArAAQABAAEAAQABAArACsAKwAEAAQABAArAAQABAAEAAQAKwArAFAAKwArACsAKwArACsABAArACsAKwArACsAKwArACsAKwArAEsASwBLAEsASwBLAEsASwBLAEsAUABQAFAAHgAeAB4AHgAeAB4AGwAeACsAKwArACsAKwAEAAQABAAEAAQAUABQAFAAUABQAFAAUABQACsAUABQAFAAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAKwArACsAUAAEAAQABAAEAAQABAAEACsABAAEAAQAKwAEAAQABAAEACsAKwArACsAKwArACsABAAEACsAUABQAFAAKwArACsAKwArAFAAUAAEAAQAKwArAEsASwBLAEsASwBLAEsASwBLAEsAKwArACsAKwArACsAKwAOAFAAUABQAFAAUABQAFAAHgBQAAQABAAEAA4AUABQAFAAUABQAFAAUABQACsAUABQAFAAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAArAFAAUABQAFAAUABQAFAAUABQAFAAKwBQAFAAUABQAFAAKwArAAQAUAAEAAQABAAEAAQABAAEACsABAAEAAQAKwAEAAQABAAEACsAKwArACsAKwArACsABAAEACsAKwArACsAKwArACsAUAArAFAAUAAEAAQAKwArAEsASwBLAEsASwBLAEsASwBLAEsAKwBQAFAAKwArACsAKwArACsAKwArACsAKwArACsAKwAEAAQABAAEAFAAUABQAFAAUABQAFAAUABQACsAUABQAFAAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAABAAEAFAABAAEAAQABAAEAAQABAArAAQABAAEACsABAAEAAQABABQAB4AKwArACsAKwBQAFAAUAAEAFAAUABQAFAAUABQAFAAUABQAFAABAAEACsAKwBLAEsASwBLAEsASwBLAEsASwBLAFAAUABQAFAAUABQAFAAUABQABoAUABQAFAAUABQAFAAKwAEAAQABAArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQACsAKwArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAArAFAAUABQAFAAUABQAFAAUABQACsAUAArACsAUABQAFAAUABQAFAAUAArACsAKwAEACsAKwArACsABAAEAAQABAAEAAQAKwAEACsABAAEAAQABAAEAAQABAAEACsAKwArACsAKwArAEsASwBLAEsASwBLAEsASwBLAEsAKwArAAQABAAeACsAKwArACsAKwArACsAKwArACsAKwArAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXAAqAFwAXAAqACoAKgAqACoAKgAqACsAKwArACsAGwBcAFwAXABcAFwAXABcACoAKgAqACoAKgAqACoAKgAeAEsASwBLAEsASwBLAEsASwBLAEsADQANACsAKwArACsAKwBcAFwAKwBcACsAXABcAFwAXABcACsAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcACsAXAArAFwAXABcAFwAXABcAFwAXABcAFwAKgBcAFwAKgAqACoAKgAqACoAKgAqACoAXAArACsAXABcAFwAXABcACsAXAArACoAKgAqACoAKgAqACsAKwBLAEsASwBLAEsASwBLAEsASwBLACsAKwBcAFwAXABcAFAADgAOAA4ADgAeAA4ADgAJAA4ADgANAAkAEwATABMAEwATAAkAHgATAB4AHgAeAAQABAAeAB4AHgAeAB4AHgBLAEsASwBLAEsASwBLAEsASwBLAFAAUABQAFAAUABQAFAAUABQAFAADQAEAB4ABAAeAAQAFgARABYAEQAEAAQAUABQAFAAUABQAFAAUABQACsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAKwArACsAKwAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQADQAEAAQABAAEAAQADQAEAAQAUABQAFAAUABQAAQABAAEAAQABAAEAAQABAAEAAQABAArAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAArAA0ADQAeAB4AHgAeAB4AHgAEAB4AHgAeAB4AHgAeACsAHgAeAA4ADgANAA4AHgAeAB4AHgAeAAkACQArACsAKwArACsAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcACoAKgAqACoAKgAqACoAKgAqACoAKgAqACoAKgAqACoAKgAqACoAKgBcAEsASwBLAEsASwBLAEsASwBLAEsADQANAB4AHgAeAB4AXABcAFwAXABcAFwAKgAqACoAKgBcAFwAXABcACoAKgAqAFwAKgAqACoAXABcACoAKgAqACoAKgAqACoAXABcAFwAKgAqACoAKgBcAFwAXABcAFwAXABcAFwAXABcAFwAXABcACoAKgAqACoAKgAqACoAKgAqACoAKgAqAFwAKgBLAEsASwBLAEsASwBLAEsASwBLACoAKgAqACoAKgAqAFAAUABQAFAAUABQACsAUAArACsAKwArACsAUAArACsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAHgBQAFAAUABQAFgAWABYAFgAWABYAFgAWABYAFgAWABYAFgAWABYAFgAWABYAFgAWABYAFgAWABYAFgAWABYAFgAWABYAFgAWABZAFkAWQBZAFkAWQBZAFkAWQBZAFkAWQBZAFkAWQBZAFkAWQBZAFkAWQBZAFkAWQBZAFkAWQBZAFkAWQBZAFkAWgBaAFoAWgBaAFoAWgBaAFoAWgBaAFoAWgBaAFoAWgBaAFoAWgBaAFoAWgBaAFoAWgBaAFoAWgBaAFoAWgBaAFAAUABQAFAAUABQAFAAUABQACsAUABQAFAAUAArACsAUABQAFAAUABQAFAAUAArAFAAKwBQAFAAUABQACsAKwBQAFAAUABQAFAAUABQAFAAUAArAFAAUABQAFAAKwArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAArAFAAUABQAFAAKwArAFAAUABQAFAAUABQAFAAKwBQACsAUABQAFAAUAArACsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAKwBQAFAAUABQACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAArACsABAAEAAQAHgANAB4AHgAeAB4AHgAeAB4AUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQACsAKwArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAHgAeAB4AHgAeAB4AHgAeAB4AHgArACsAKwArACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQACsAKwBQAFAAUABQAFAAUAArACsADQBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAHgAeAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAANAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAAWABEAKwArACsAUABQAFAAUABQAFAAUABQAFAAUABQAA0ADQANAFAAUABQAFAAUABQAFAAUABQAFAAUAArACsAKwArACsAKwArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAKwBQAFAAUABQAAQABAAEACsAKwArACsAKwArACsAKwArACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAAEAAQABAANAA0AKwArACsAKwArACsAKwArACsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAABAAEACsAKwArACsAKwArACsAKwArACsAKwArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAKwBQAFAAUAArAAQABAArACsAKwArACsAKwArACsAKwArACsAKwBcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAKgAqACoAKgAqACoAKgAqACoAKgAqACoAKgAqACoAKgAqACoAKgAqAA0ADQAVAFwADQAeAA0AGwBcACoAKwArAEsASwBLAEsASwBLAEsASwBLAEsAKwArACsAKwArACsAUABQAFAAUABQAFAAUABQAFAAUAArACsAKwArACsAKwAeAB4AEwATAA0ADQAOAB4AEwATAB4ABAAEAAQACQArAEsASwBLAEsASwBLAEsASwBLAEsAKwArACsAKwArACsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAArACsAKwArACsAKwArAFAAUABQAFAAUAAEAAQAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAAQAUAArACsAKwArACsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAArACsAKwArACsAKwArACsAKwArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAKwAEAAQABAAEAAQABAAEAAQABAAEAAQABAArACsAKwArAAQABAAEAAQABAAEAAQABAAEAAQABAAEACsAKwArACsAHgArACsAKwATABMASwBLAEsASwBLAEsASwBLAEsASwBcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXAArACsAXABcAFwAXABcACsAKwArACsAKwArACsAKwArACsAKwBcAFwAXABcAFwAXABcAFwAXABcAFwAXAArACsAKwArAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcACsAKwArACsAKwArAEsASwBLAEsASwBLAEsASwBLAEsAXAArACsAKwAqACoAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAAQABAAEAAQABAArACsAHgAeAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcACoAKgAqACoAKgAqACoAKgAqACoAKwAqACoAKgAqACoAKgAqACoAKgAqACoAKgAqACoAKgAqACoAKgAqACoAKgAqACoAKgAqACoAKgAqACoAKwArAAQASwBLAEsASwBLAEsASwBLAEsASwArACsAKwArACsAKwBLAEsASwBLAEsASwBLAEsASwBLACsAKwArACsAKwArACoAKgAqACoAKgAqACoAXAAqACoAKgAqACoAKgArACsABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsABAAEAAQABAAEAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAAQABAAEAAQABABQAFAAUABQAFAAUABQACsAKwArACsASwBLAEsASwBLAEsASwBLAEsASwANAA0AHgANAA0ADQANAB4AHgAeAB4AHgAeAB4AHgAeAB4ABAAEAAQABAAEAAQABAAEAAQAHgAeAB4AHgAeAB4AHgAeAB4AKwArACsABAAEAAQAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAABAAEAAQABAAEAAQABAAEAAQABAAEAAQABABQAFAASwBLAEsASwBLAEsASwBLAEsASwBQAFAAUABQAFAAUABQAFAABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEACsAKwArACsAKwArACsAKwAeAB4AHgAeAFAAUABQAFAABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEACsAKwArAA0ADQANAA0ADQBLAEsASwBLAEsASwBLAEsASwBLACsAKwArAFAAUABQAEsASwBLAEsASwBLAEsASwBLAEsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAA0ADQBQAFAAUABQAFAAUABQAFAAUAArACsAKwArACsAKwArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQACsAKwBQAFAAUAAeAB4AHgAeAB4AHgAeAB4AKwArACsAKwArACsAKwArAAQABAAEAB4ABAAEAAQABAAEAAQABAAEAAQABAAEAAQABABQAFAAUABQAAQAUABQAFAAUABQAFAABABQAFAABAAEAAQAUAArACsAKwArACsABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEACsABAAEAAQABAAEAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AKwArAFAAUABQAFAAUABQACsAKwBQAFAAUABQAFAAUABQAFAAKwBQACsAUAArAFAAKwAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeACsAKwAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgArAB4AHgAeAB4AHgAeAB4AHgBQAB4AHgAeAFAAUABQACsAHgAeAB4AHgAeAB4AHgAeAB4AHgBQAFAAUABQACsAKwAeAB4AHgAeAB4AHgArAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AKwArAFAAUABQACsAHgAeAB4AHgAeAB4AHgAOAB4AKwANAA0ADQANAA0ADQANAAkADQANAA0ACAAEAAsABAAEAA0ACQANAA0ADAAdAB0AHgAXABcAFgAXABcAFwAWABcAHQAdAB4AHgAUABQAFAANAAEAAQAEAAQABAAEAAQACQAaABoAGgAaABoAGgAaABoAHgAXABcAHQAVABUAHgAeAB4AHgAeAB4AGAAWABEAFQAVABUAHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4ADQAeAA0ADQANAA0AHgANAA0ADQAHAB4AHgAeAB4AKwAEAAQABAAEAAQABAAEAAQABAAEAFAAUAArACsATwBQAFAAUABQAFAAHgAeAB4AFgARAE8AUABPAE8ATwBPAFAAUABQAFAAUAAeAB4AHgAWABEAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQACsAKwArABsAGwAbABsAGwAbABsAGgAbABsAGwAbABsAGwAbABsAGwAbABsAGwAbABsAGgAbABsAGwAbABoAGwAbABoAGwAbABsAGwAbABsAGwAbABsAGwAbABsAGwAbABsAGwAbAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQAHgAeAFAAGgAeAB0AHgBQAB4AGgAeAB4AHgAeAB4AHgAeAB4AHgBPAB4AUAAbAB4AHgBQAFAAUABQAFAAHgAeAB4AHQAdAB4AUAAeAFAAHgBQAB4AUABPAFAAUAAeAB4AHgAeAB4AHgAeAFAAUABQAFAAUAAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAFAAHgBQAFAAUABQAE8ATwBQAFAAUABQAFAATwBQAFAATwBQAE8ATwBPAE8ATwBPAE8ATwBPAE8ATwBPAFAAUABQAFAATwBPAE8ATwBPAE8ATwBPAE8ATwBQAFAAUABQAFAAUABQAFAAUAAeAB4AUABQAFAAUABPAB4AHgArACsAKwArAB0AHQAdAB0AHQAdAB0AHQAdAB0AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB0AHgAdAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAdAB4AHQAdAB4AHgAeAB0AHQAeAB4AHQAeAB4AHgAdAB4AHQAbABsAHgAdAB4AHgAeAB4AHQAeAB4AHQAdAB0AHQAeAB4AHQAeAB0AHgAdAB0AHQAdAB0AHQAeAB0AHgAeAB4AHgAeAB0AHQAdAB0AHgAeAB4AHgAdAB0AHgAeAB4AHgAeAB4AHgAeAB4AHgAdAB4AHgAeAB0AHgAeAB4AHgAeAB0AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAdAB0AHgAeAB0AHQAdAB0AHgAeAB0AHQAeAB4AHQAdAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB0AHQAeAB4AHQAdAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHQAeAB4AHgAdAB4AHgAeAB4AHgAeAB4AHQAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB0AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AFAAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeABYAEQAWABEAHgAeAB4AHgAeAB4AHQAeAB4AHgAeAB4AHgAeACUAJQAeAB4AHgAeAB4AHgAeAB4AHgAWABEAHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AJQAlACUAJQAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArAE8ATwBPAE8ATwBPAE8ATwBPAE8ATwBPAE8ATwBPAE8ATwBPAE8ATwBPAE8ATwBPAE8ATwBPAE8ATwBPAE8ATwAdAB0AHQAdAB0AHQAdAB0AHQAdAB0AHQAdAB0AHQAdAB0AHQAdAB0AHQAdAB0AHQAdAB0AHQAdAB0AHQAdAB0AHQAdAE8ATwBPAE8ATwBPAE8ATwBPAE8ATwBPAE8ATwBPAE8ATwBPAE8ATwBPAFAAHQAdAB0AHQAdAB0AHQAdAB0AHQAdAB0AHgAeAB4AHgAdAB0AHQAdAB0AHQAdAB0AHQAdAB0AHQAdAB0AHQAdAB0AHQAdAB0AHQAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHQAdAB0AHQAdAB0AHQAdAB0AHQAdAB0AHQAdAB0AHQAeAB4AHQAdAB0AHQAeAB4AHgAeAB4AHgAeAB4AHgAeAB0AHQAeAB0AHQAdAB0AHQAdAB0AHgAeAB4AHgAeAB4AHgAeAB0AHQAeAB4AHQAdAB4AHgAeAB4AHQAdAB4AHgAeAB4AHQAdAB0AHgAeAB0AHgAeAB0AHQAdAB0AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAdAB0AHQAdAB4AHgAeAB4AHgAeAB4AHgAeAB0AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAlACUAJQAlAB4AHQAdAB4AHgAdAB4AHgAeAB4AHQAdAB4AHgAeAB4AJQAlAB0AHQAlAB4AJQAlACUAIAAlACUAHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAlACUAJQAeAB4AHgAeAB0AHgAdAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAdAB0AHgAdAB0AHQAeAB0AJQAdAB0AHgAdAB0AHgAdAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeACUAHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHQAdAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAlACUAJQAlACUAJQAlACUAJQAlACUAJQAdAB0AHQAdACUAHgAlACUAJQAdACUAJQAdAB0AHQAlACUAHQAdACUAHQAdACUAJQAlAB4AHQAeAB4AHgAeAB0AHQAlAB0AHQAdAB0AHQAdACUAJQAlACUAJQAdACUAJQAgACUAHQAdACUAJQAlACUAJQAlACUAJQAeAB4AHgAlACUAIAAgACAAIAAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB0AHgAeAB4AFwAXABcAFwAXABcAHgATABMAJQAeAB4AHgAWABEAFgARABYAEQAWABEAFgARABYAEQAWABEATwBPAE8ATwBPAE8ATwBPAE8ATwBPAE8ATwBPAE8ATwBPAE8ATwBPAE8ATwAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeABYAEQAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAWABEAFgARABYAEQAWABEAFgARAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AFgARABYAEQAWABEAFgARABYAEQAWABEAFgARABYAEQAWABEAFgARABYAEQAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAWABEAFgARAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AFgARAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAdAB0AHQAdAB0AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgArACsAHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AKwAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AUABQAFAAUAAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAEAAQABAAeAB4AKwArACsAKwArABMADQANAA0AUAATAA0AUABQAFAAUABQAFAAUABQACsAKwArACsAKwArACsAUAANACsAKwArACsAKwArACsAKwArACsAKwArACsAKwAEAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAArACsAKwArACsAKwArACsAKwBQAFAAUABQAFAAUABQACsAUABQAFAAUABQAFAAUAArAFAAUABQAFAAUABQAFAAKwBQAFAAUABQAFAAUABQACsAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXAA0ADQANAA0ADQANAA0ADQAeAA0AFgANAB4AHgAXABcAHgAeABcAFwAWABEAFgARABYAEQAWABEADQANAA0ADQATAFAADQANAB4ADQANAB4AHgAeAB4AHgAMAAwADQANAA0AHgANAA0AFgANAA0ADQANAA0ADQANAA0AHgANAB4ADQANAB4AHgAeACsAKwArACsAKwArACsAKwArACsAKwArACsAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACsAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAKwArACsAKwArACsAKwArACsAKwArACsAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwAlACUAJQAlACUAJQAlACUAJQAlACUAJQArACsAKwArAA0AEQARACUAJQBHAFcAVwAWABEAFgARABYAEQAWABEAFgARACUAJQAWABEAFgARABYAEQAWABEAFQAWABEAEQAlAFcAVwBXAFcAVwBXAFcAVwBXAAQABAAEAAQABAAEACUAVwBXAFcAVwA2ACUAJQBXAFcAVwBHAEcAJQAlACUAKwBRAFcAUQBXAFEAVwBRAFcAUQBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFEAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBRAFcAUQBXAFEAVwBXAFcAVwBXAFcAUQBXAFcAVwBXAFcAVwBRAFEAKwArAAQABAAVABUARwBHAFcAFQBRAFcAUQBXAFEAVwBRAFcAUQBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFEAVwBRAFcAUQBXAFcAVwBXAFcAVwBRAFcAVwBXAFcAVwBXAFEAUQBXAFcAVwBXABUAUQBHAEcAVwArACsAKwArACsAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAKwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAKwAlACUAVwBXAFcAVwAlACUAJQAlACUAJQAlACUAJQAlACsAKwArACsAKwArACsAKwArACsAKwArAFEAUQBRAFEAUQBRAFEAUQBRAFEAUQBRAFEAUQBRAFEAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQArAFcAVwBXAFcAVwBXAFcAVwBXAFcAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQBPAE8ATwBPAE8ATwBPAE8AJQBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXACUAJQAlAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAEcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAKwArACsAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQArACsAKwArACsAKwArACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAADQATAA0AUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABLAEsASwBLAEsASwBLAEsASwBLAFAAUAArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAFAABAAEAAQABAAeAAQABAAEAAQABAAEAAQABAAEAAQAHgBQAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AUABQAAQABABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAAQABAAeAA0ADQANAA0ADQArACsAKwArACsAKwArACsAHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAFAAUABQAFAAUABQAFAAUABQAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AUAAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgBQAB4AHgAeAB4AHgAeAFAAHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgArACsAHgAeAB4AHgAeAB4AHgAeAB4AKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwAeAB4AUABQAFAAUABQAFAAUABQAFAAUABQAAQAUABQAFAABABQAFAAUABQAAQAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAAQABAAEAAQABAAeAB4AHgAeAAQAKwArACsAUABQAFAAUABQAFAAHgAeABoAHgArACsAKwArACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAADgAOABMAEwArACsAKwArACsAKwArACsABAAEAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAAQABAAEAAQABAAEACsAKwArACsAKwArACsAKwANAA0ASwBLAEsASwBLAEsASwBLAEsASwArACsAKwArACsAKwAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABABQAFAAUABQAFAAUAAeAB4AHgBQAA4AUABQAAQAUABQAFAAUABQAFAABAAEAAQABAAEAAQABAAEAA0ADQBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQAKwArACsAKwArACsAKwArACsAKwArAB4AWABYAFgAWABYAFgAWABYAFgAWABYAFgAWABYAFgAWABYAFgAWABYAFgAWABYAFgAWABYAFgAWABYACsAKwArAAQAHgAeAB4AHgAeAB4ADQANAA0AHgAeAB4AHgArAFAASwBLAEsASwBLAEsASwBLAEsASwArACsAKwArAB4AHgBcAFwAXABcAFwAKgBcAFwAXABcAFwAXABcAFwAXABcAEsASwBLAEsASwBLAEsASwBLAEsAXABcAFwAXABcACsAUABQAFAAUABQAFAAUABQAFAABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEACsAKwArACsAKwArACsAKwArAFAAUABQAAQAUABQAFAAUABQAFAAUABQAAQABAArACsASwBLAEsASwBLAEsASwBLAEsASwArACsAHgANAA0ADQBcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAKgAqACoAXAAqACoAKgBcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXAAqAFwAKgAqACoAXABcACoAKgBcAFwAXABcAFwAKgAqAFwAKgBcACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArAFwAXABcACoAKgBQAFAAUABQAFAAUABQAFAAUABQAFAABAAEAAQABAAEAA0ADQBQAFAAUAAEAAQAKwArACsAKwArACsAKwArACsAKwBQAFAAUABQAFAAUAArACsAUABQAFAAUABQAFAAKwArAFAAUABQAFAAUABQACsAKwArACsAKwArACsAKwArAFAAUABQAFAAUABQAFAAKwBQAFAAUABQAFAAUABQACsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAHgAeACsAKwArACsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAAEAAQABAAEAAQABAAEAAQADQAEAAQAKwArAEsASwBLAEsASwBLAEsASwBLAEsAKwArACsAKwArACsAVABVAFUAVQBVAFUAVQBVAFUAVQBVAFUAVQBVAFUAVQBVAFUAVQBVAFUAVQBVAFUAVQBVAFUAVQBUAFUAVQBVAFUAVQBVAFUAVQBVAFUAVQBVAFUAVQBVAFUAVQBVAFUAVQBVAFUAVQBVAFUAVQBVACsAKwArACsAKwArACsAKwArACsAKwArAFkAWQBZAFkAWQBZAFkAWQBZAFkAWQBZAFkAWQBZAFkAWQBZAFkAKwArACsAKwBaAFoAWgBaAFoAWgBaAFoAWgBaAFoAWgBaAFoAWgBaAFoAWgBaAFoAWgBaAFoAWgBaAFoAWgBaAFoAKwArACsAKwAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYABgAGAAYAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXACUAJQBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAJQAlACUAJQAlACUAUABQAFAAUABQAFAAUAArACsAKwArACsAKwArACsAKwArACsAKwBQAFAAUABQAFAAKwArACsAKwArAFYABABWAFYAVgBWAFYAVgBWAFYAVgBWAB4AVgBWAFYAVgBWAFYAVgBWAFYAVgBWAFYAVgArAFYAVgBWAFYAVgArAFYAKwBWAFYAKwBWAFYAKwBWAFYAVgBWAFYAVgBWAFYAVgBWAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAEQAWAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAKwArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUAAaAB4AKwArAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQAGAARABEAGAAYABMAEwAWABEAFAArACsAKwArACsAKwAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEACUAJQAlACUAJQAWABEAFgARABYAEQAWABEAFgARABYAEQAlACUAFgARACUAJQAlACUAJQAlACUAEQAlABEAKwAVABUAEwATACUAFgARABYAEQAWABEAJQAlACUAJQAlACUAJQAlACsAJQAbABoAJQArACsAKwArAFAAUABQAFAAUAArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAKwArAAcAKwATACUAJQAbABoAJQAlABYAEQAlACUAEQAlABEAJQBXAFcAVwBXAFcAVwBXAFcAVwBXABUAFQAlACUAJQATACUAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXABYAJQARACUAJQAlAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwAWACUAEQAlABYAEQARABYAEQARABUAVwBRAFEAUQBRAFEAUQBRAFEAUQBRAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAEcARwArACsAVwBXAFcAVwBXAFcAKwArAFcAVwBXAFcAVwBXACsAKwBXAFcAVwBXAFcAVwArACsAVwBXAFcAKwArACsAGgAbACUAJQAlABsAGwArAB4AHgAeAB4AHgAeAB4AKwArACsAKwArACsAKwArACsAKwAEAAQABAAQAB0AKwArAFAAUABQAFAAUABQAFAAUABQAFAAUABQACsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAKwBQAFAAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAArACsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAArACsAKwArACsADQANAA0AKwArACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQACsAKwArAB4AHgAeAB4AHgAeAB4AHgAeAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgBQAFAAHgAeAB4AKwAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAAQAKwArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwAEAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQACsAKwArACsAKwArACsAKwArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAKwArACsAKwArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAABAAEAAQABAAEACsAKwArACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAArAA0AUABQAFAAUAArACsAKwArAFAAUABQAFAAUABQAFAAUAANAFAAUABQAFAAUAArACsAKwArACsAKwArACsAKwArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAKwArACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQACsAKwArACsAKwArACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQACsAKwArACsAKwArACsAKwArACsAKwAeACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAUABQAFAAUABQAFAAKwArAFAAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAArAFAAUAArACsAKwBQACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAKwANAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAAeAB4AUABQAFAAUABQAFAAUAArACsAKwArACsAKwArAFAAUABQAFAAUABQAFAAUABQACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAArAFAAUAArACsAKwArACsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQACsAKwArAA0AUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQACsAKwArACsAKwAeAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQACsAKwArACsAUABQAFAAUABQAAQABAAEACsABAAEACsAKwArACsAKwAEAAQABAAEAFAAUABQAFAAKwBQAFAAUAArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAKwArAAQABAAEACsAKwArACsABABQAFAAUABQAFAAUABQAFAAUAArACsAKwArACsAKwArAA0ADQANAA0ADQANAA0ADQAeACsAKwArACsAKwArACsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAAeAFAAUABQAFAAUABQAFAAUAAeAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAAQABAArACsAKwArAFAAUABQAFAAUAANAA0ADQANAA0ADQAUACsAKwArACsAKwArACsAKwArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAKwArACsADQANAA0ADQANAA0ADQBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAArACsAKwArACsAKwArAB4AHgAeAB4AKwArACsAKwArACsAKwArACsAKwArACsAUABQAFAAUABQAFAAUAArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArAFAAUABQAFAAUABQAFAAUABQACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQACsAKwArACsAKwArACsAKwArACsAKwArACsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAArACsAKwArACsAKwArAFAAUABQAFAAUABQAAQABAAEAAQAKwArACsAKwArACsAKwArAEsASwBLAEsASwBLAEsASwBLAEsAKwArACsAKwArACsAUABQAFAAUABQAFAAUABQAFAAUAArAAQABAANACsAKwBQAFAAKwArACsAKwArACsAKwArACsAKwArACsAKwArAFAAUABQAFAAUABQAAQABAAEAAQABAAEAAQABAAEAAQABABQAFAAUABQAB4AHgAeAB4AHgArACsAKwArACsAKwAEAAQABAAEAAQABAAEAA0ADQAeAB4AHgAeAB4AKwArACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAEsASwBLAEsASwBLAEsASwBLAEsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsABABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAAQABAAEAAQABAAEAAQABAAEAAQABAAeAB4AHgANAA0ADQANACsAKwArACsAKwArACsAKwArACsAKwAeACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAKwArACsAKwArACsAKwBLAEsASwBLAEsASwBLAEsASwBLACsAKwArACsAKwArAFAAUABQAFAAUABQAFAABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEACsASwBLAEsASwBLAEsASwBLAEsASwANAA0ADQANAFAABAAEAFAAKwArACsAKwArACsAKwArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAABAAeAA4AUAArACsAKwArACsAKwArACsAKwAEAFAAUABQAFAADQANAB4ADQAEAAQABAAEAB4ABAAEAEsASwBLAEsASwBLAEsASwBLAEsAUAAOAFAADQANAA0AKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAKwArACsAKwArACsAKwArACsAKwArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQACsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAAEAAQABAAEAAQABAAEAAQABAAEAAQABAANAA0AHgANAA0AHgAEACsAUABQAFAAUABQAFAAUAArAFAAKwBQAFAAUABQACsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAKwBQAFAAUABQAFAAUABQAFAAUABQAA0AKwArACsAKwArACsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAAEAAQABAAEAAQABAAEAAQABAAEAAQAKwArACsAKwArAEsASwBLAEsASwBLAEsASwBLAEsAKwArACsAKwArACsABAAEAAQABAArAFAAUABQAFAAUABQAFAAUAArACsAUABQACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAKwBQAFAAUABQAFAAUABQACsAUABQACsAUABQAFAAUABQACsABAAEAFAABAAEAAQABAAEAAQABAArACsABAAEACsAKwAEAAQABAArACsAUAArACsAKwArACsAKwAEACsAKwArACsAKwBQAFAAUABQAFAABAAEACsAKwAEAAQABAAEAAQABAAEACsAKwArAAQABAAEAAQABAArACsAKwArACsAKwArACsAKwArACsABAAEAAQABAAEAAQABABQAFAAUABQAA0ADQANAA0AHgBLAEsASwBLAEsASwBLAEsASwBLAA0ADQArAB4ABABQAFAAUAArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwAEAAQABAAEAFAAUAAeAFAAKwArACsAKwArACsAKwArAEsASwBLAEsASwBLAEsASwBLAEsAKwArACsAKwArACsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAABAAEAAQABAAEAAQABAArACsABAAEAAQABAAEAAQABAAEAAQADgANAA0AEwATAB4AHgAeAA0ADQANAA0ADQANAA0ADQANAA0ADQANAA0ADQANAFAAUABQAFAABAAEACsAKwAEAA0ADQAeAFAAKwArACsAKwArACsAKwArACsAKwArAEsASwBLAEsASwBLAEsASwBLAEsAKwArACsAKwArACsADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArAFAAUABQAFAAUABQAFAAUABQAFAAUAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAFAAKwArACsAKwArACsAKwBLAEsASwBLAEsASwBLAEsASwBLACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAXABcAFwAKwArACoAKgAqACoAKgAqACoAKgAqACoAKgAqACoAKgAqACsAKwArACsASwBLAEsASwBLAEsASwBLAEsASwBcAFwADQANAA0AKgBQAFAAUABQAFAAUABQAFAAUABQAFAAUAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAeACsAKwArACsASwBLAEsASwBLAEsASwBLAEsASwBQAFAAUABQAFAAUABQAFAAUAArACsAKwArACsAKwArACsAKwArACsAKwBQAFAAUABQAFAAUABQAFAAKwArAFAAKwArAFAAUABQAFAAUABQAFAAUAArAFAAUAArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAABAAEAAQABAAEAAQAKwAEAAQAKwArAAQABAAEAAQAUAAEAFAABAAEAA0ADQANACsAKwArACsAKwArACsAKwArAEsASwBLAEsASwBLAEsASwBLAEsAKwArACsAKwArACsAUABQAFAAUABQAFAAUABQACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAABAAEAAQABAAEAAQABAArACsABAAEAAQABAAEAAQABABQAA4AUAAEACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArAFAABAAEAAQABAAEAAQABAAEAAQABABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAAEAAQABAAEAAQABAAEAFAABAAEAAQABAAOAB4ADQANAA0ADQAOAB4ABAArACsAKwArACsAKwArACsAUAAEAAQABAAEAAQABAAEAAQABAAEAAQAUABQAFAAUABQAFAAUABQAFAAUAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAA0ADQANAFAADgAOAA4ADQANACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwBQAFAAUABQAFAAUABQAFAAUAArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAABAAEAAQABAAEAAQABAAEACsABAAEAAQABAAEAAQABAAEAFAADQANAA0ADQANACsAKwArACsAKwArACsAKwArACsASwBLAEsASwBLAEsASwBLAEsASwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAArACsAKwAOABMAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAKwArAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAArAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAArACsAKwArACsAKwArACsAKwBQAFAAUABQAFAAUABQACsAUABQACsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAAEAAQABAAEAAQABAArACsAKwAEACsABAAEACsABAAEAAQABAAEAAQABABQAAQAKwArACsAKwArACsAKwArAEsASwBLAEsASwBLAEsASwBLAEsAKwArACsAKwArACsAUABQAFAAUABQAFAAKwBQAFAAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAAEAAQABAAEAAQAKwAEAAQAKwAEAAQABAAEAAQAUAArACsAKwArACsAKwArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAABAAEAAQABAAeAB4AKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwBQACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAB4AHgAeAB4AHgAeAB4AHgAaABoAGgAaAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgArACsAKwArACsAKwArACsAKwArACsAKwArAA0AUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQACsAKwArACsAKwArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQACsADQANAA0ADQANACsAKwArACsAKwArACsAKwArACsAKwBQAFAAUABQACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAASABIAEgAQwBDAEMAUABQAFAAUABDAFAAUABQAEgAQwBIAEMAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAASABDAEMAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAKwAJAAkACQAJAAkACQAJABYAEQArACsAKwArACsAKwArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABIAEMAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArAEsASwBLAEsASwBLAEsASwBLAEsAKwArACsAKwANAA0AKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAKwArAAQABAAEAAQABAANACsAKwArACsAKwArACsAKwArACsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAAEAAQABAAEAAQABAAEAA0ADQANAB4AHgAeAB4AHgAeAFAAUABQAFAADQAeACsAKwArACsAKwArACsAKwArACsASwBLAEsASwBLAEsASwBLAEsASwArAFAAUABQAFAAUABQAFAAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAArACsAKwArACsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAANAA0AHgAeACsAKwArACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAKwArACsAKwAEAFAABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQAKwArACsAKwArACsAKwAEAAQABAAEAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAARwBHABUARwAJACsAKwArACsAKwArACsAKwArACsAKwAEAAQAKwArACsAKwArACsAKwArACsAKwArACsAKwArAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXACsAKwArACsAKwArACsAKwBXAFcAVwBXAFcAVwBXAFcAVwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAUQBRAFEAKwArACsAKwArACsAKwArACsAKwArACsAKwBRAFEAUQBRACsAKwArACsAKwArACsAKwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXACsAKwArACsAUABQAFAAUABQAFAAUABQAFAAUABQACsAKwArACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQACsAKwArACsAKwArACsAUABQAFAAUABQAFAAUABQAFAAUAArACsAHgAEAAQADQAEAAQABAAEACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgArACsAKwArACsAKwArACsAKwArAB4AHgAeAB4AHgAeAB4AKwArAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAAQABAAEAAQABAAeAB4AHgAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAB4AHgAEAAQABAAEAAQABAAEAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4ABAAEAAQABAAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4ABAAEAAQAHgArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQACsAKwArACsAKwArACsAKwArACsAKwArAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgArACsAKwArACsAKwArACsAKwAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgArAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AKwBQAFAAKwArAFAAKwArAFAAUAArACsAUABQAFAAUAArAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeACsAUAArAFAAUABQAFAAUABQAFAAKwAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AKwBQAFAAUABQACsAKwBQAFAAUABQAFAAUABQAFAAKwBQAFAAUABQAFAAUABQACsAHgAeAFAAUABQAFAAUAArAFAAKwArACsAUABQAFAAUABQAFAAUAArAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AKwArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAHgBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgBQAFAAUABQAFAAUABQAFAAUABQAFAAHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAB4AHgAeAB4AHgAeAB4AHgAeACsAKwBLAEsASwBLAEsASwBLAEsASwBLAEsASwBLAEsASwBLAEsASwBLAEsASwBLAEsASwBLAEsASwBLAEsASwBLAEsASwBLAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAeAB4AHgAeAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAeAB4AHgAeAB4AHgAeAB4ABAAeAB4AHgAeAB4AHgAeAB4AHgAeAAQAHgAeAA0ADQANAA0AHgArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwAEAAQABAAEAAQAKwAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArAAQABAAEAAQABAAEAAQAKwAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQAKwArAAQABAAEAAQABAAEAAQAKwAEAAQAKwAEAAQABAAEAAQAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAArACsAKwAEAAQABAAEAAQABAAEAFAAUABQAFAAUABQAFAAKwArAEsASwBLAEsASwBLAEsASwBLAEsAKwArACsAKwBQAB4AKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUAAEAAQABAAEAEsASwBLAEsASwBLAEsASwBLAEsAKwArACsAKwArABsAUABQAFAAUABQACsAKwBQAFAAUABQAFAAUABQAFAAUAAEAAQABAAEAAQABAAEACsAKwArACsAKwArACsAKwArAB4AHgAeAB4ABAAEAAQABAAEAAQABABQACsAKwArACsASwBLAEsASwBLAEsASwBLAEsASwArACsAKwArABYAFgArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAGgBQAFAAUAAaAFAAUABQAFAAKwArACsAKwArACsAKwArACsAKwArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAAeAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQACsAKwBQAFAAUABQACsAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAKwBQAFAAKwBQACsAKwBQACsAUABQAFAAUABQAFAAUABQAFAAUAArAFAAUABQAFAAKwBQACsAUAArACsAKwArACsAKwBQACsAKwArACsAUAArAFAAKwBQACsAUABQAFAAKwBQAFAAKwBQACsAKwBQACsAUAArAFAAKwBQACsAUAArAFAAUAArAFAAKwArAFAAUABQAFAAKwBQAFAAUABQAFAAUABQACsAUABQAFAAUAArAFAAUABQAFAAKwBQACsAUABQAFAAUABQAFAAUABQAFAAUAArAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAArACsAKwArACsAUABQAFAAKwBQAFAAUABQAFAAKwBQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwAeAB4AKwArACsAKwArACsAKwArACsAKwArACsAKwArAE8ATwBPAE8ATwBPAE8ATwBPAE8ATwBPAE8AJQAlACUAHQAdAB0AHQAdAB0AHQAdAB0AHQAdAB0AHQAdAB0AHQAdAB0AHgAeAB0AHQAdAB0AHQAdAB0AHQAdAB0AHQAdAB0AHQAdAB0AHQAdAB4AHgAeACUAJQAlAB0AHQAdAB0AHQAdAB0AHQAdAB0AHQAdAB0AHQAdAB0AHQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQApACkAKQApACkAKQApACkAKQApACkAKQApACkAKQApACkAKQApACkAKQApACkAKQApACkAJQAlACUAJQAlACAAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAeAB4AJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlAB4AHgAlACUAJQAlACUAHgAlACUAJQAlACUAIAAgACAAJQAlACAAJQAlACAAIAAgACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACEAIQAhACEAIQAlACUAIAAgACUAJQAgACAAIAAgACAAIAAgACAAIAAgACAAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAJQAlACUAIAAlACUAJQAlACAAIAAgACUAIAAgACAAJQAlACUAJQAlACUAJQAgACUAIAAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAHgAlAB4AJQAeACUAJQAlACUAJQAgACUAJQAlACUAHgAlAB4AHgAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlAB4AHgAeAB4AHgAeAB4AJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAeAB4AHgAeAB4AHgAeAB4AHgAeACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACAAIAAlACUAJQAlACAAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACAAJQAlACUAJQAgACAAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAHgAeAB4AHgAeAB4AHgAeACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAeAB4AHgAeAB4AHgAlACUAJQAlACUAJQAlACAAIAAgACUAJQAlACAAIAAgACAAIAAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeABcAFwAXABUAFQAVAB4AHgAeAB4AJQAlACUAIAAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACAAIAAgACUAJQAlACUAJQAlACUAJQAlACAAJQAlACUAJQAlACUAJQAlACUAJQAlACAAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AJQAlACUAJQAlACUAJQAlACUAJQAlACUAHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AJQAlACUAJQAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeACUAJQAlACUAJQAlACUAJQAeAB4AHgAeAB4AHgAeAB4AHgAeACUAJQAlACUAJQAlAB4AHgAeAB4AHgAeAB4AHgAlACUAJQAlACUAJQAlACUAHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAgACUAJQAgACUAJQAlACUAJQAlACUAJQAgACAAIAAgACAAIAAgACAAJQAlACUAJQAlACUAIAAlACUAJQAlACUAJQAlACUAJQAgACAAIAAgACAAIAAgACAAIAAgACUAJQAgACAAIAAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAgACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACAAIAAlACAAIAAlACAAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAgACAAIAAlACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAJQAlAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AKwAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArAEsASwBLAEsASwBLAEsASwBLAEsAKwArACsAKwArACsAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAKwArAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXACUAJQBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwAlACUAJQAlACUAJQAlACUAJQAlACUAVwBXACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQBXAFcAVwBXAFcAVwBXAFcAVwBXAFcAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAJQAlACUAKwAEACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArACsAKwArAA=="),L=Array.isArray(m)?function(A){for(var e=A.length,t=[],r=0;r<e;r+=4)t.push(A[r+3]<<24|A[r+2]<<16|A[r+1]<<8|A[r]);return t}(m):new Uint32Array(m),b=Array.isArray(m)?function(A){for(var e=A.length,t=[],r=0;r<e;r+=2)t.push(A[r+1]<<8|A[r]);return t}(m):new Uint16Array(m),y=w(b,12,L[4]/2),K=2===L[5]?w(b,(24+L[4])/2):(m=L,b=Math.ceil((24+L[4])/4),m.slice?m.slice(b,K):new Uint32Array(Array.prototype.slice.call(m,b,K))),new U(L[0],L[1],L[2],L[3],y,K)),BA=[J,36],nA=[1,2,3,5],sA=[D,8],oA=[P,N],iA=nA.concat(sA),QA=[j,z,$,Z,_],cA=[x,v],aA=(gA.prototype.slice=function(){return g.apply(void 0,this.codePoints.slice(this.start,this.end))},gA);function gA(A,e,t,r){this.codePoints=A,this.required="!"===e,this.start=t,this.end=r}function wA(A,e){var t=Q(A),r=(e=I(t,e))[0],B=e[1],n=e[2],s=t.length,o=0,i=0;return{next:function(){if(s<=i)return{done:!0,value:null};for(var A=tA;i<s&&(A=function(A,e,t,r,B){if(0===t[r])return tA;var n=r-1;if(Array.isArray(B)&&!0===B[n])return tA;var s=n-1,o=1+n,i=e[n],r=0<=s?e[s]:0,B=e[o];if(2===i&&3===B)return tA;if(-1!==nA.indexOf(i))return"!";if(-1!==nA.indexOf(B))return tA;if(-1!==sA.indexOf(B))return tA;if(8===E(n,e))return"÷";if(11===rA.get(A[n]))return tA;if((i===Y||i===W)&&11===rA.get(A[o]))return tA;if(7===i||7===B)return tA;if(9===i)return tA;if(-1===[D,v,x].indexOf(i)&&9===B)return tA;if(-1!==[M,S,T,k,X].indexOf(B))return tA;if(E(n,e)===V)return tA;if(p(23,V,n,e))return tA;if(p([M,S],O,n,e))return tA;if(p(12,12,n,e))return tA;if(i===D)return"÷";if(23===i||23===B)return tA;if(16===B||16===i)return"÷";if(-1!==[v,x,O].indexOf(B)||14===i)return tA;if(36===r&&-1!==cA.indexOf(i))return tA;if(i===X&&36===B)return tA;if(B===G)return tA;if(-1!==BA.indexOf(B)&&i===R||-1!==BA.indexOf(i)&&B===R)return tA;if(i===P&&-1!==[q,Y,W].indexOf(B)||-1!==[q,Y,W].indexOf(i)&&B===N)return tA;if(-1!==BA.indexOf(i)&&-1!==oA.indexOf(B)||-1!==oA.indexOf(i)&&-1!==BA.indexOf(B))return tA;if(-1!==[P,N].indexOf(i)&&(B===R||-1!==[V,x].indexOf(B)&&e[1+o]===R)||-1!==[V,x].indexOf(i)&&B===R||i===R&&-1!==[R,X,k].indexOf(B))return tA;if(-1!==[R,X,k,M,S].indexOf(B))for(var Q=n;0<=Q;){if((c=e[Q])===R)return tA;if(-1===[X,k].indexOf(c))break;Q--}if(-1!==[P,N].indexOf(B))for(var c,Q=-1!==[M,S].indexOf(i)?s:n;0<=Q;){if((c=e[Q])===R)return tA;if(-1===[X,k].indexOf(c))break;Q--}if(j===i&&-1!==[j,z,Z,_].indexOf(B)||-1!==[z,Z].indexOf(i)&&-1!==[z,$].indexOf(B)||-1!==[$,_].indexOf(i)&&B===$)return tA;if(-1!==QA.indexOf(i)&&-1!==[G,N].indexOf(B)||-1!==QA.indexOf(B)&&i===P)return tA;if(-1!==BA.indexOf(i)&&-1!==BA.indexOf(B))return tA;if(i===k&&-1!==BA.indexOf(B))return tA;if(-1!==BA.concat(R).indexOf(i)&&B===V&&-1===eA.indexOf(A[o])||-1!==BA.concat(R).indexOf(B)&&i===S)return tA;if(41===i&&41===B){for(var a=t[n],g=1;0<a&&41===e[--a];)g++;if(g%2!=0)return tA}return i===Y&&B===W?tA:"÷"}(t,B,r,++i,n))===tA;);if(A===tA&&i!==s)return{done:!0,value:null};var e=new aA(t,A,o,i);return o=i,{value:e,done:!1}}}}function UA(A){return 48<=A&&A<=57}function lA(A){return UA(A)||65<=A&&A<=70||97<=A&&A<=102}function CA(A){return 10===A||9===A||32===A}function uA(A){return 97<=(t=e=A)&&t<=122||65<=(e=e)&&e<=90||128<=A||95===A;var e,t}function FA(A){return uA(A)||UA(A)||45===A}function hA(A,e){return 92===A&&10!==e}function dA(A,e,t){return 45===A?uA(e)||hA(e,t):!!uA(A)||92===A&&10!==e}function fA(A,e,t){return 43===A||45===A?!!UA(e)||46===e&&UA(t):UA(46===A?e:A)}var HA={type:2},pA={type:3},EA={type:4},IA={type:13},yA={type:8},KA={type:21},mA={type:9},LA={type:10},bA={type:11},DA={type:12},vA={type:14},xA={type:23},MA={type:1},SA={type:25},TA={type:24},GA={type:26},OA={type:27},VA={type:28},kA={type:29},RA={type:31},NA={type:32},PA=(XA.prototype.write=function(A){this._value=this._value.concat(Q(A))},XA.prototype.read=function(){for(var A=[],e=this.consumeToken();e!==NA;)A.push(e),e=this.consumeToken();return A},XA.prototype.consumeToken=function(){var A=this.consumeCodePoint();switch(A){case 34:return this.consumeStringToken(34);case 35:var e=this.peekCodePoint(0),t=this.peekCodePoint(1),r=this.peekCodePoint(2);if(FA(e)||hA(t,r)){var B=dA(e,t,r)?2:1;return{type:5,value:this.consumeName(),flags:B}}break;case 36:if(61===this.peekCodePoint(0))return this.consumeCodePoint(),IA;break;case 39:return this.consumeStringToken(39);case 40:return HA;case 41:return pA;case 42:if(61===this.peekCodePoint(0))return this.consumeCodePoint(),vA;break;case 43:if(fA(A,this.peekCodePoint(0),this.peekCodePoint(1)))return this.reconsumeCodePoint(A),this.consumeNumericToken();break;case 44:return EA;case 45:var r=A,B=this.peekCodePoint(0),n=this.peekCodePoint(1);if(fA(r,B,n))return this.reconsumeCodePoint(A),this.consumeNumericToken();if(dA(r,B,n))return this.reconsumeCodePoint(A),this.consumeIdentLikeToken();if(45===B&&62===n)return this.consumeCodePoint(),this.consumeCodePoint(),TA;break;case 46:if(fA(A,this.peekCodePoint(0),this.peekCodePoint(1)))return this.reconsumeCodePoint(A),this.consumeNumericToken();break;case 47:if(42===this.peekCodePoint(0))for(this.consumeCodePoint();;){var s=this.consumeCodePoint();if(42===s&&47===(s=this.consumeCodePoint()))return this.consumeToken();if(-1===s)return this.consumeToken()}break;case 58:return GA;case 59:return OA;case 60:if(33===this.peekCodePoint(0)&&45===this.peekCodePoint(1)&&45===this.peekCodePoint(2))return this.consumeCodePoint(),this.consumeCodePoint(),SA;break;case 64:var n=this.peekCodePoint(0),o=this.peekCodePoint(1),i=this.peekCodePoint(2);if(dA(n,o,i))return{type:7,value:this.consumeName()};break;case 91:return VA;case 92:if(hA(A,this.peekCodePoint(0)))return this.reconsumeCodePoint(A),this.consumeIdentLikeToken();break;case 93:return kA;case 61:if(61===this.peekCodePoint(0))return this.consumeCodePoint(),yA;break;case 123:return bA;case 125:return DA;case 117:case 85:o=this.peekCodePoint(0),i=this.peekCodePoint(1);return 43!==o||!lA(i)&&63!==i||(this.consumeCodePoint(),this.consumeUnicodeRangeToken()),this.reconsumeCodePoint(A),this.consumeIdentLikeToken();case 124:if(61===this.peekCodePoint(0))return this.consumeCodePoint(),mA;if(124===this.peekCodePoint(0))return this.consumeCodePoint(),KA;break;case 126:if(61===this.peekCodePoint(0))return this.consumeCodePoint(),LA;break;case-1:return NA}return CA(A)?(this.consumeWhiteSpace(),RA):UA(A)?(this.reconsumeCodePoint(A),this.consumeNumericToken()):uA(A)?(this.reconsumeCodePoint(A),this.consumeIdentLikeToken()):{type:6,value:g(A)}},XA.prototype.consumeCodePoint=function(){var A=this._value.shift();return void 0===A?-1:A},XA.prototype.reconsumeCodePoint=function(A){this._value.unshift(A)},XA.prototype.peekCodePoint=function(A){return A>=this._value.length?-1:this._value[A]},XA.prototype.consumeUnicodeRangeToken=function(){for(var A=[],e=this.consumeCodePoint();lA(e)&&A.length<6;)A.push(e),e=this.consumeCodePoint();for(var t=!1;63===e&&A.length<6;)A.push(e),e=this.consumeCodePoint(),t=!0;if(t)return{type:30,start:parseInt(g.apply(void 0,A.map(function(A){return 63===A?48:A})),16),end:parseInt(g.apply(void 0,A.map(function(A){return 63===A?70:A})),16)};var r=parseInt(g.apply(void 0,A),16);if(45===this.peekCodePoint(0)&&lA(this.peekCodePoint(1))){this.consumeCodePoint();for(var e=this.consumeCodePoint(),B=[];lA(e)&&B.length<6;)B.push(e),e=this.consumeCodePoint();return{type:30,start:r,end:parseInt(g.apply(void 0,B),16)}}return{type:30,start:r,end:r}},XA.prototype.consumeIdentLikeToken=function(){var A=this.consumeName();return"url"===A.toLowerCase()&&40===this.peekCodePoint(0)?(this.consumeCodePoint(),this.consumeUrlToken()):40===this.peekCodePoint(0)?(this.consumeCodePoint(),{type:19,value:A}):{type:20,value:A}},XA.prototype.consumeUrlToken=function(){var A=[];if(this.consumeWhiteSpace(),-1===this.peekCodePoint(0))return{type:22,value:""};var e,t=this.peekCodePoint(0);if(39===t||34===t){t=this.consumeStringToken(this.consumeCodePoint());return 0===t.type&&(this.consumeWhiteSpace(),-1===this.peekCodePoint(0)||41===this.peekCodePoint(0))?(this.consumeCodePoint(),{type:22,value:t.value}):(this.consumeBadUrlRemnants(),xA)}for(;;){var r=this.consumeCodePoint();if(-1===r||41===r)return{type:22,value:g.apply(void 0,A)};if(CA(r))return this.consumeWhiteSpace(),-1===this.peekCodePoint(0)||41===this.peekCodePoint(0)?(this.consumeCodePoint(),{type:22,value:g.apply(void 0,A)}):(this.consumeBadUrlRemnants(),xA);if(34===r||39===r||40===r||(0<=(e=r)&&e<=8||11===e||14<=e&&e<=31||127===e))return this.consumeBadUrlRemnants(),xA;if(92===r){if(!hA(r,this.peekCodePoint(0)))return this.consumeBadUrlRemnants(),xA;A.push(this.consumeEscapedCodePoint())}else A.push(r)}},XA.prototype.consumeWhiteSpace=function(){for(;CA(this.peekCodePoint(0));)this.consumeCodePoint()},XA.prototype.consumeBadUrlRemnants=function(){for(;;){var A=this.consumeCodePoint();if(41===A||-1===A)return;hA(A,this.peekCodePoint(0))&&this.consumeEscapedCodePoint()}},XA.prototype.consumeStringSlice=function(A){for(var e="";0<A;){var t=Math.min(5e4,A);e+=g.apply(void 0,this._value.splice(0,t)),A-=t}return this._value.shift(),e},XA.prototype.consumeStringToken=function(A){for(var e="",t=0;;){var r,B=this._value[t];if(-1===B||void 0===B||B===A)return{type:0,value:e+=this.consumeStringSlice(t)};if(10===B)return this._value.splice(0,t),MA;92!==B||-1!==(r=this._value[t+1])&&void 0!==r&&(10===r?(e+=this.consumeStringSlice(t),t=-1,this._value.shift()):hA(B,r)&&(e+=this.consumeStringSlice(t),e+=g(this.consumeEscapedCodePoint()),t=-1)),t++}},XA.prototype.consumeNumber=function(){var A=[],e=4;for(43!==(t=this.peekCodePoint(0))&&45!==t||A.push(this.consumeCodePoint());UA(this.peekCodePoint(0));)A.push(this.consumeCodePoint());var t=this.peekCodePoint(0),r=this.peekCodePoint(1);if(46===t&&UA(r))for(A.push(this.consumeCodePoint(),this.consumeCodePoint()),e=8;UA(this.peekCodePoint(0));)A.push(this.consumeCodePoint());t=this.peekCodePoint(0);var r=this.peekCodePoint(1),B=this.peekCodePoint(2);if((69===t||101===t)&&((43===r||45===r)&&UA(B)||UA(r)))for(A.push(this.consumeCodePoint(),this.consumeCodePoint()),e=8;UA(this.peekCodePoint(0));)A.push(this.consumeCodePoint());return[function(A){var e=0,t=1;43!==A[e]&&45!==A[e]||(45===A[e]&&(t=-1),e++);for(var r=[];UA(A[e]);)r.push(A[e++]);var B=r.length?parseInt(g.apply(void 0,r),10):0;46===A[e]&&e++;for(var n=[];UA(A[e]);)n.push(A[e++]);var s=n.length,o=s?parseInt(g.apply(void 0,n),10):0;69!==A[e]&&101!==A[e]||e++;var i=1;43!==A[e]&&45!==A[e]||(45===A[e]&&(i=-1),e++);for(var Q=[];UA(A[e]);)Q.push(A[e++]);var c=Q.length?parseInt(g.apply(void 0,Q),10):0;return t*(B+o*Math.pow(10,-s))*Math.pow(10,i*c)}(A),e]},XA.prototype.consumeNumericToken=function(){var A=this.consumeNumber(),e=A[0],t=A[1],r=this.peekCodePoint(0),B=this.peekCodePoint(1),A=this.peekCodePoint(2);return dA(r,B,A)?{type:15,number:e,flags:t,unit:this.consumeName()}:37===r?(this.consumeCodePoint(),{type:16,number:e,flags:t}):{type:17,number:e,flags:t}},XA.prototype.consumeEscapedCodePoint=function(){var A,e=this.consumeCodePoint();if(lA(e)){for(var t=g(e);lA(this.peekCodePoint(0))&&t.length<6;)t+=g(this.consumeCodePoint());CA(this.peekCodePoint(0))&&this.consumeCodePoint();var r=parseInt(t,16);return 0===r||55296<=(A=r)&&A<=57343||1114111<r?65533:r}return-1===e?65533:e},XA.prototype.consumeName=function(){for(var A="";;){var e=this.consumeCodePoint();if(FA(e))A+=g(e);else{if(!hA(e,this.peekCodePoint(0)))return this.reconsumeCodePoint(e),A;A+=g(this.consumeEscapedCodePoint())}}},XA);function XA(){this._value=[]}var JA=(YA.create=function(A){var e=new PA;return e.write(A),new YA(e.read())},YA.parseValue=function(A){return YA.create(A).parseComponentValue()},YA.parseValues=function(A){return YA.create(A).parseComponentValues()},YA.prototype.parseComponentValue=function(){for(var A=this.consumeToken();31===A.type;)A=this.consumeToken();if(32===A.type)throw new SyntaxError("Error parsing CSS component value, unexpected EOF");this.reconsumeToken(A);for(var e=this.consumeComponentValue();31===(A=this.consumeToken()).type;);if(32===A.type)return e;throw new SyntaxError("Error parsing CSS component value, multiple values found when expecting only one")},YA.prototype.parseComponentValues=function(){for(var A=[];;){var e=this.consumeComponentValue();if(32===e.type)return A;A.push(e),A.push()}},YA.prototype.consumeComponentValue=function(){var A=this.consumeToken();switch(A.type){case 11:case 28:case 2:return this.consumeSimpleBlock(A.type);case 19:return this.consumeFunction(A)}return A},YA.prototype.consumeSimpleBlock=function(A){for(var e={type:A,values:[]},t=this.consumeToken();;){if(32===t.type||ce(t,A))return e;this.reconsumeToken(t),e.values.push(this.consumeComponentValue()),t=this.consumeToken()}},YA.prototype.consumeFunction=function(A){for(var e={name:A.value,values:[],type:18};;){var t=this.consumeToken();if(32===t.type||3===t.type)return e;this.reconsumeToken(t),e.values.push(this.consumeComponentValue())}},YA.prototype.consumeToken=function(){var A=this._tokens.shift();return void 0===A?NA:A},YA.prototype.reconsumeToken=function(A){this._tokens.unshift(A)},YA);function YA(A){this._tokens=A}function WA(A){return 15===A.type}function ZA(A){return 17===A.type}function _A(A){return 20===A.type}function qA(A){return 0===A.type}function jA(A,e){return _A(A)&&A.value===e}function zA(A){return 31!==A.type}function $A(A){return 31!==A.type&&4!==A.type}function Ae(A){var e=[],t=[];return A.forEach(function(A){if(4===A.type){if(0===t.length)throw new Error("Error parsing function args, zero tokens for arg");return e.push(t),void(t=[])}31!==A.type&&t.push(A)}),t.length&&e.push(t),e}function ee(A){return 17===A.type||15===A.type}function te(A){return 16===A.type||ee(A)}function re(A){return 1<A.length?[A[0],A[1]]:[A[0]]}function Be(A,e,t){var r=A[0],A=A[1];return[Ue(r,e),Ue(void 0!==A?A:r,t)]}function ne(A){return 15===A.type&&("deg"===A.unit||"grad"===A.unit||"rad"===A.unit||"turn"===A.unit)}function se(A){switch(A.filter(_A).map(function(A){return A.value}).join(" ")){case"to bottom right":case"to right bottom":case"left top":case"top left":return[ae,ae];case"to top":case"bottom":return Ce(0);case"to bottom left":case"to left bottom":case"right top":case"top right":return[ae,we];case"to right":case"left":return Ce(90);case"to top left":case"to left top":case"right bottom":case"bottom right":return[we,we];case"to bottom":case"top":return Ce(180);case"to top right":case"to right top":case"left bottom":case"bottom left":return[we,ae];case"to left":case"right":return Ce(270)}return 0}function oe(A){return 0==(255&A)}function ie(A){var e=255&A,t=255&A>>8,r=255&A>>16,A=255&A>>24;return e<255?"rgba("+A+","+r+","+t+","+e/255+")":"rgb("+A+","+r+","+t+")"}function Qe(A,e){if(17===A.type)return A.number;if(16!==A.type)return 0;var t=3===e?1:255;return 3===e?A.number/100*t:Math.round(A.number/100*t)}var ce=function(A,e){return 11===e&&12===A.type||(28===e&&29===A.type||2===e&&3===A.type)},ae={type:17,number:0,flags:4},ge={type:16,number:50,flags:4},we={type:16,number:100,flags:4},Ue=function(A,e){if(16===A.type)return A.number/100*e;if(WA(A))switch(A.unit){case"rem":case"em":return 16*A.number;default:return A.number}return A.number},le=function(A,e){if(15===e.type)switch(e.unit){case"deg":return Math.PI*e.number/180;case"grad":return Math.PI/200*e.number;case"rad":return e.number;case"turn":return 2*Math.PI*e.number}throw new Error("Unsupported angle type")},Ce=function(A){return Math.PI*A/180},ue=function(A,e){if(18===e.type){var t=me[e.name];if(void 0===t)throw new Error('Attempting to parse an unsupported color function "'+e.name+'"');return t(A,e.values)}if(5===e.type){if(3===e.value.length){var r=e.value.substring(0,1),B=e.value.substring(1,2),n=e.value.substring(2,3);return Fe(parseInt(r+r,16),parseInt(B+B,16),parseInt(n+n,16),1)}if(4===e.value.length){var r=e.value.substring(0,1),B=e.value.substring(1,2),n=e.value.substring(2,3),s=e.value.substring(3,4);return Fe(parseInt(r+r,16),parseInt(B+B,16),parseInt(n+n,16),parseInt(s+s,16)/255)}if(6===e.value.length){r=e.value.substring(0,2),B=e.value.substring(2,4),n=e.value.substring(4,6);return Fe(parseInt(r,16),parseInt(B,16),parseInt(n,16),1)}if(8===e.value.length){r=e.value.substring(0,2),B=e.value.substring(2,4),n=e.value.substring(4,6),s=e.value.substring(6,8);return Fe(parseInt(r,16),parseInt(B,16),parseInt(n,16),parseInt(s,16)/255)}}if(20===e.type){e=Le[e.value.toUpperCase()];if(void 0!==e)return e}return Le.TRANSPARENT},Fe=function(A,e,t,r){return(A<<24|e<<16|t<<8|Math.round(255*r)<<0)>>>0},he=function(A,e){e=e.filter($A);if(3===e.length){var t=e.map(Qe),r=t[0],B=t[1],t=t[2];return Fe(r,B,t,1)}if(4!==e.length)return 0;e=e.map(Qe),r=e[0],B=e[1],t=e[2],e=e[3];return Fe(r,B,t,e)};function de(A,e,t){return t<0&&(t+=1),1<=t&&--t,t<1/6?(e-A)*t*6+A:t<.5?e:t<2/3?6*(e-A)*(2/3-t)+A:A}function fe(A,e){return ue(A,JA.create(e).parseComponentValue())}function He(A,e){return A=ue(A,e[0]),(e=e[1])&&te(e)?{color:A,stop:e}:{color:A,stop:null}}function pe(A,t){var e=A[0],r=A[A.length-1];null===e.stop&&(e.stop=ae),null===r.stop&&(r.stop=we);for(var B=[],n=0,s=0;s<A.length;s++){var o=A[s].stop;null!==o?(n<(o=Ue(o,t))?B.push(o):B.push(n),n=o):B.push(null)}for(var i=null,s=0;s<B.length;s++){var Q=B[s];if(null===Q)null===i&&(i=s);else if(null!==i){for(var c=s-i,a=(Q-B[i-1])/(1+c),g=1;g<=c;g++)B[i+g-1]=a*g;i=null}}return A.map(function(A,e){return{color:A.color,stop:Math.max(Math.min(1,B[e]/t),0)}})}function Ee(A,e,t){var r="number"==typeof A?A:(s=e/2,r=(n=t)/2,s=Ue((B=A)[0],e)-s,n=r-Ue(B[1],n),(Math.atan2(n,s)+2*Math.PI)%(2*Math.PI)),B=Math.abs(e*Math.sin(r))+Math.abs(t*Math.cos(r)),n=e/2,s=t/2,e=B/2,t=Math.sin(r-Math.PI/2)*e,e=Math.cos(r-Math.PI/2)*e;return[B,n-e,n+e,s-t,s+t]}function Ie(A,e){return Math.sqrt(A*A+e*e)}function ye(A,e,B,n,s){return[[0,0],[0,e],[A,0],[A,e]].reduce(function(A,e){var t=e[0],r=e[1],r=Ie(B-t,n-r);return(s?r<A.optimumDistance:r>A.optimumDistance)?{optimumCorner:e,optimumDistance:r}:A},{optimumDistance:s?1/0:-1/0,optimumCorner:null}).optimumCorner}var Ke=function(A,e){var t=e.filter($A),r=t[0],B=t[1],n=t[2],e=t[3],t=(17===r.type?Ce(r.number):le(A,r))/(2*Math.PI),A=te(B)?B.number/100:0,r=te(n)?n.number/100:0,B=void 0!==e&&te(e)?Ue(e,1):1;if(0==A)return Fe(255*r,255*r,255*r,1);n=r<=.5?r*(1+A):r+A-r*A,e=2*r-n,A=de(e,n,t+1/3),r=de(e,n,t),t=de(e,n,t-1/3);return Fe(255*A,255*r,255*t,B)},me={hsl:Ke,hsla:Ke,rgb:he,rgba:he},Le={ALICEBLUE:4042850303,ANTIQUEWHITE:4209760255,AQUA:16777215,AQUAMARINE:2147472639,AZURE:4043309055,BEIGE:4126530815,BISQUE:4293182719,BLACK:255,BLANCHEDALMOND:4293643775,BLUE:65535,BLUEVIOLET:2318131967,BROWN:2771004159,BURLYWOOD:3736635391,CADETBLUE:1604231423,CHARTREUSE:2147418367,CHOCOLATE:3530104575,CORAL:4286533887,CORNFLOWERBLUE:1687547391,CORNSILK:4294499583,CRIMSON:3692313855,CYAN:16777215,DARKBLUE:35839,DARKCYAN:9145343,DARKGOLDENROD:3095837695,DARKGRAY:2846468607,DARKGREEN:6553855,DARKGREY:2846468607,DARKKHAKI:3182914559,DARKMAGENTA:2332068863,DARKOLIVEGREEN:1433087999,DARKORANGE:4287365375,DARKORCHID:2570243327,DARKRED:2332033279,DARKSALMON:3918953215,DARKSEAGREEN:2411499519,DARKSLATEBLUE:1211993087,DARKSLATEGRAY:793726975,DARKSLATEGREY:793726975,DARKTURQUOISE:13554175,DARKVIOLET:2483082239,DEEPPINK:4279538687,DEEPSKYBLUE:12582911,DIMGRAY:1768516095,DIMGREY:1768516095,DODGERBLUE:512819199,FIREBRICK:2988581631,FLORALWHITE:4294635775,FORESTGREEN:579543807,FUCHSIA:4278255615,GAINSBORO:3705462015,GHOSTWHITE:4177068031,GOLD:4292280575,GOLDENROD:3668254975,GRAY:2155905279,GREEN:8388863,GREENYELLOW:2919182335,GREY:2155905279,HONEYDEW:4043305215,HOTPINK:4285117695,INDIANRED:3445382399,INDIGO:1258324735,IVORY:4294963455,KHAKI:4041641215,LAVENDER:3873897215,LAVENDERBLUSH:4293981695,LAWNGREEN:2096890111,LEMONCHIFFON:4294626815,LIGHTBLUE:2916673279,LIGHTCORAL:4034953471,LIGHTCYAN:3774873599,LIGHTGOLDENRODYELLOW:4210742015,LIGHTGRAY:3553874943,LIGHTGREEN:2431553791,LIGHTGREY:3553874943,LIGHTPINK:4290167295,LIGHTSALMON:4288707327,LIGHTSEAGREEN:548580095,LIGHTSKYBLUE:2278488831,LIGHTSLATEGRAY:2005441023,LIGHTSLATEGREY:2005441023,LIGHTSTEELBLUE:2965692159,LIGHTYELLOW:4294959359,LIME:16711935,LIMEGREEN:852308735,LINEN:4210091775,MAGENTA:4278255615,MAROON:2147483903,MEDIUMAQUAMARINE:1724754687,MEDIUMBLUE:52735,MEDIUMORCHID:3126187007,MEDIUMPURPLE:2473647103,MEDIUMSEAGREEN:1018393087,MEDIUMSLATEBLUE:2070474495,MEDIUMSPRINGGREEN:16423679,MEDIUMTURQUOISE:1221709055,MEDIUMVIOLETRED:3340076543,MIDNIGHTBLUE:421097727,MINTCREAM:4127193855,MISTYROSE:4293190143,MOCCASIN:4293178879,NAVAJOWHITE:4292783615,NAVY:33023,OLDLACE:4260751103,OLIVE:2155872511,OLIVEDRAB:1804477439,ORANGE:4289003775,ORANGERED:4282712319,ORCHID:3664828159,PALEGOLDENROD:4008225535,PALEGREEN:2566625535,PALETURQUOISE:2951671551,PALEVIOLETRED:3681588223,PAPAYAWHIP:4293907967,PEACHPUFF:4292524543,PERU:3448061951,PINK:4290825215,PLUM:3718307327,POWDERBLUE:2967529215,PURPLE:2147516671,REBECCAPURPLE:1714657791,RED:4278190335,ROSYBROWN:3163525119,ROYALBLUE:1097458175,SADDLEBROWN:2336560127,SALMON:4202722047,SANDYBROWN:4104413439,SEAGREEN:780883967,SEASHELL:4294307583,SIENNA:2689740287,SILVER:3233857791,SKYBLUE:2278484991,SLATEBLUE:1784335871,SLATEGRAY:1887473919,SLATEGREY:1887473919,SNOW:4294638335,SPRINGGREEN:16744447,STEELBLUE:1182971135,TAN:3535047935,TEAL:8421631,THISTLE:3636451583,TOMATO:4284696575,TRANSPARENT:0,TURQUOISE:1088475391,VIOLET:4001558271,WHEAT:4125012991,WHITE:4294967295,WHITESMOKE:4126537215,YELLOW:4294902015,YELLOWGREEN:2597139199},be={name:"background-clip",initialValue:"border-box",prefix:!1,type:1,parse:function(A,e){return e.map(function(A){if(_A(A))switch(A.value){case"padding-box":return 1;case"content-box":return 2}return 0})}},De={name:"background-color",initialValue:"transparent",prefix:!1,type:3,format:"color"},Ke=function(t,A){var r=Ce(180),B=[];return Ae(A).forEach(function(A,e){if(0===e){e=A[0];if(20===e.type&&-1!==["top","left","right","bottom"].indexOf(e.value))return void(r=se(A));if(ne(e))return void(r=(le(t,e)+Ce(270))%Ce(360))}A=He(t,A);B.push(A)}),{angle:r,stops:B,type:1}},ve="closest-side",xe="farthest-side",Me="closest-corner",Se="farthest-corner",Te="ellipse",Ge="contain",he=function(r,A){var B=0,n=3,s=[],o=[];return Ae(A).forEach(function(A,e){var t=!0;0===e?t=A.reduce(function(A,e){if(_A(e))switch(e.value){case"center":return o.push(ge),!1;case"top":case"left":return o.push(ae),!1;case"right":case"bottom":return o.push(we),!1}else if(te(e)||ee(e))return o.push(e),!1;return A},t):1===e&&(t=A.reduce(function(A,e){if(_A(e))switch(e.value){case"circle":return B=0,!1;case Te:return!(B=1);case Ge:case ve:return n=0,!1;case xe:return!(n=1);case Me:return!(n=2);case"cover":case Se:return!(n=3)}else if(ee(e)||te(e))return(n=!Array.isArray(n)?[]:n).push(e),!1;return A},t)),t&&(A=He(r,A),s.push(A))}),{size:n,shape:B,stops:s,position:o,type:2}},Oe=function(A,e){if(22===e.type){var t={url:e.value,type:0};return A.cache.addImage(e.value),t}if(18!==e.type)throw new Error("Unsupported image type "+e.type);t=ke[e.name];if(void 0===t)throw new Error('Attempting to parse an unsupported image function "'+e.name+'"');return t(A,e.values)};var Ve,ke={"linear-gradient":function(t,A){var r=Ce(180),B=[];return Ae(A).forEach(function(A,e){if(0===e){e=A[0];if(20===e.type&&"to"===e.value)return void(r=se(A));if(ne(e))return void(r=le(t,e))}A=He(t,A);B.push(A)}),{angle:r,stops:B,type:1}},"-moz-linear-gradient":Ke,"-ms-linear-gradient":Ke,"-o-linear-gradient":Ke,"-webkit-linear-gradient":Ke,"radial-gradient":function(B,A){var n=0,s=3,o=[],i=[];return Ae(A).forEach(function(A,e){var t,r=!0;0===e&&(t=!1,r=A.reduce(function(A,e){if(t)if(_A(e))switch(e.value){case"center":return i.push(ge),A;case"top":case"left":return i.push(ae),A;case"right":case"bottom":return i.push(we),A}else(te(e)||ee(e))&&i.push(e);else if(_A(e))switch(e.value){case"circle":return n=0,!1;case Te:return!(n=1);case"at":return!(t=!0);case ve:return s=0,!1;case"cover":case xe:return!(s=1);case Ge:case Me:return!(s=2);case Se:return!(s=3)}else if(ee(e)||te(e))return(s=!Array.isArray(s)?[]:s).push(e),!1;return A},r)),r&&(A=He(B,A),o.push(A))}),{size:s,shape:n,stops:o,position:i,type:2}},"-moz-radial-gradient":he,"-ms-radial-gradient":he,"-o-radial-gradient":he,"-webkit-radial-gradient":he,"-webkit-gradient":function(r,A){var e=Ce(180),B=[],n=1;return Ae(A).forEach(function(A,e){var t,A=A[0];if(0===e){if(_A(A)&&"linear"===A.value)return void(n=1);if(_A(A)&&"radial"===A.value)return void(n=2)}18===A.type&&("from"===A.name?(t=ue(r,A.values[0]),B.push({stop:ae,color:t})):"to"===A.name?(t=ue(r,A.values[0]),B.push({stop:we,color:t})):"color-stop"!==A.name||2===(A=A.values.filter($A)).length&&(t=ue(r,A[1]),A=A[0],ZA(A)&&B.push({stop:{type:16,number:100*A.number,flags:A.flags},color:t})))}),1===n?{angle:(e+Ce(180))%Ce(360),stops:B,type:n}:{size:3,shape:0,stops:B,position:[],type:n}}},Re={name:"background-image",initialValue:"none",type:1,prefix:!1,parse:function(e,A){if(0===A.length)return[];var t=A[0];return 20===t.type&&"none"===t.value?[]:A.filter(function(A){return $A(A)&&!(20===(A=A).type&&"none"===A.value||18===A.type&&!ke[A.name])}).map(function(A){return Oe(e,A)})}},Ne={name:"background-origin",initialValue:"border-box",prefix:!1,type:1,parse:function(A,e){return e.map(function(A){if(_A(A))switch(A.value){case"padding-box":return 1;case"content-box":return 2}return 0})}},Pe={name:"background-position",initialValue:"0% 0%",type:1,prefix:!1,parse:function(A,e){return Ae(e).map(function(A){return A.filter(te)}).map(re)}},Xe={name:"background-repeat",initialValue:"repeat",prefix:!1,type:1,parse:function(A,e){return Ae(e).map(function(A){return A.filter(_A).map(function(A){return A.value}).join(" ")}).map(Je)}},Je=function(A){switch(A){case"no-repeat":return 1;case"repeat-x":case"repeat no-repeat":return 2;case"repeat-y":case"no-repeat repeat":return 3;default:return 0}};(he=Ve=Ve||{}).AUTO="auto",he.CONTAIN="contain";function Ye(A,e){return _A(A)&&"normal"===A.value?1.2*e:17===A.type?e*A.number:te(A)?Ue(A,e):e}var We,Ze,_e={name:"background-size",initialValue:"0",prefix:!(he.COVER="cover"),type:1,parse:function(A,e){return Ae(e).map(function(A){return A.filter(qe)})}},qe=function(A){return _A(A)||te(A)},he=function(A){return{name:"border-"+A+"-color",initialValue:"transparent",prefix:!1,type:3,format:"color"}},je=he("top"),ze=he("right"),$e=he("bottom"),At=he("left"),he=function(A){return{name:"border-radius-"+A,initialValue:"0 0",prefix:!1,type:1,parse:function(A,e){return re(e.filter(te))}}},et=he("top-left"),tt=he("top-right"),rt=he("bottom-right"),Bt=he("bottom-left"),he=function(A){return{name:"border-"+A+"-style",initialValue:"solid",prefix:!1,type:2,parse:function(A,e){switch(e){case"none":return 0;case"dashed":return 2;case"dotted":return 3;case"double":return 4}return 1}}},nt=he("top"),st=he("right"),ot=he("bottom"),it=he("left"),he=function(A){return{name:"border-"+A+"-width",initialValue:"0",type:0,prefix:!1,parse:function(A,e){return WA(e)?e.number:0}}},Qt=he("top"),ct=he("right"),at=he("bottom"),gt=he("left"),wt={name:"color",initialValue:"transparent",prefix:!1,type:3,format:"color"},Ut={name:"direction",initialValue:"ltr",prefix:!1,type:2,parse:function(A,e){return"rtl"!==e?0:1}},lt={name:"display",initialValue:"inline-block",prefix:!1,type:1,parse:function(A,e){return e.filter(_A).reduce(function(A,e){return A|Ct(e.value)},0)}},Ct=function(A){switch(A){case"block":case"-webkit-box":return 2;case"inline":return 4;case"run-in":return 8;case"flow":return 16;case"flow-root":return 32;case"table":return 64;case"flex":case"-webkit-flex":return 128;case"grid":case"-ms-grid":return 256;case"ruby":return 512;case"subgrid":return 1024;case"list-item":return 2048;case"table-row-group":return 4096;case"table-header-group":return 8192;case"table-footer-group":return 16384;case"table-row":return 32768;case"table-cell":return 65536;case"table-column-group":return 131072;case"table-column":return 262144;case"table-caption":return 524288;case"ruby-base":return 1048576;case"ruby-text":return 2097152;case"ruby-base-container":return 4194304;case"ruby-text-container":return 8388608;case"contents":return 16777216;case"inline-block":return 33554432;case"inline-list-item":return 67108864;case"inline-table":return 134217728;case"inline-flex":return 268435456;case"inline-grid":return 536870912}return 0},ut={name:"float",initialValue:"none",prefix:!1,type:2,parse:function(A,e){switch(e){case"left":return 1;case"right":return 2;case"inline-start":return 3;case"inline-end":return 4}return 0}},Ft={name:"letter-spacing",initialValue:"0",prefix:!1,type:0,parse:function(A,e){return!(20===e.type&&"normal"===e.value||17!==e.type&&15!==e.type)?e.number:0}},ht={name:"line-break",initialValue:(he=We=We||{}).NORMAL="normal",prefix:!(he.STRICT="strict"),type:2,parse:function(A,e){return"strict"!==e?We.NORMAL:We.STRICT}},dt={name:"line-height",initialValue:"normal",prefix:!1,type:4},ft={name:"list-style-image",initialValue:"none",type:0,prefix:!1,parse:function(A,e){return 20===e.type&&"none"===e.value?null:Oe(A,e)}},Ht={name:"list-style-position",initialValue:"outside",prefix:!1,type:2,parse:function(A,e){return"inside"!==e?1:0}},pt={name:"list-style-type",initialValue:"none",prefix:!1,type:2,parse:function(A,e){switch(e){case"disc":return 0;case"circle":return 1;case"square":return 2;case"decimal":return 3;case"cjk-decimal":return 4;case"decimal-leading-zero":return 5;case"lower-roman":return 6;case"upper-roman":return 7;case"lower-greek":return 8;case"lower-alpha":return 9;case"upper-alpha":return 10;case"arabic-indic":return 11;case"armenian":return 12;case"bengali":return 13;case"cambodian":return 14;case"cjk-earthly-branch":return 15;case"cjk-heavenly-stem":return 16;case"cjk-ideographic":return 17;case"devanagari":return 18;case"ethiopic-numeric":return 19;case"georgian":return 20;case"gujarati":return 21;case"gurmukhi":case"hebrew":return 22;case"hiragana":return 23;case"hiragana-iroha":return 24;case"japanese-formal":return 25;case"japanese-informal":return 26;case"kannada":return 27;case"katakana":return 28;case"katakana-iroha":return 29;case"khmer":return 30;case"korean-hangul-formal":return 31;case"korean-hanja-formal":return 32;case"korean-hanja-informal":return 33;case"lao":return 34;case"lower-armenian":return 35;case"malayalam":return 36;case"mongolian":return 37;case"myanmar":return 38;case"oriya":return 39;case"persian":return 40;case"simp-chinese-formal":return 41;case"simp-chinese-informal":return 42;case"tamil":return 43;case"telugu":return 44;case"thai":return 45;case"tibetan":return 46;case"trad-chinese-formal":return 47;case"trad-chinese-informal":return 48;case"upper-armenian":return 49;case"disclosure-open":return 50;case"disclosure-closed":return 51;default:return-1}}},he=function(A){return{name:"margin-"+A,initialValue:"0",prefix:!1,type:4}},Et=he("top"),It=he("right"),yt=he("bottom"),Kt=he("left"),mt={name:"overflow",initialValue:"visible",prefix:!1,type:1,parse:function(A,e){return e.filter(_A).map(function(A){switch(A.value){case"hidden":return 1;case"scroll":return 2;case"clip":return 3;case"auto":return 4;default:return 0}})}},Lt={name:"overflow-wrap",initialValue:"normal",prefix:!1,type:2,parse:function(A,e){return"break-word"!==e?"normal":"break-word"}},he=function(A){return{name:"padding-"+A,initialValue:"0",prefix:!1,type:3,format:"length-percentage"}},bt=he("top"),Dt=he("right"),vt=he("bottom"),xt=he("left"),Mt={name:"text-align",initialValue:"left",prefix:!1,type:2,parse:function(A,e){switch(e){case"right":return 2;case"center":case"justify":return 1;default:return 0}}},St={name:"position",initialValue:"static",prefix:!1,type:2,parse:function(A,e){switch(e){case"relative":return 1;case"absolute":return 2;case"fixed":return 3;case"sticky":return 4}return 0}},Tt={name:"text-shadow",initialValue:"none",type:1,prefix:!1,parse:function(n,A){return 1===A.length&&jA(A[0],"none")?[]:Ae(A).map(function(A){for(var e={color:Le.TRANSPARENT,offsetX:ae,offsetY:ae,blur:ae},t=0,r=0;r<A.length;r++){var B=A[r];ee(B)?(0===t?e.offsetX=B:1===t?e.offsetY=B:e.blur=B,t++):e.color=ue(n,B)}return e})}},Gt={name:"text-transform",initialValue:"none",prefix:!1,type:2,parse:function(A,e){switch(e){case"uppercase":return 2;case"lowercase":return 1;case"capitalize":return 3}return 0}},Ot={name:"transform",initialValue:"none",prefix:!0,type:0,parse:function(A,e){if(20===e.type&&"none"===e.value)return null;if(18!==e.type)return null;var t=Vt[e.name];if(void 0===t)throw new Error('Attempting to parse an unsupported transform function "'+e.name+'"');return t(e.values)}},Vt={matrix:function(A){A=A.filter(function(A){return 17===A.type}).map(function(A){return A.number});return 6===A.length?A:null},matrix3d:function(A){var e=A.filter(function(A){return 17===A.type}).map(function(A){return A.number}),t=e[0],r=e[1];e[2],e[3];var B=e[4],n=e[5];e[6],e[7],e[8],e[9],e[10],e[11];var s=e[12],A=e[13];return e[14],e[15],16===e.length?[t,r,B,n,s,A]:null}},he={type:16,number:50,flags:4},kt=[he,he],Rt={name:"transform-origin",initialValue:"50% 50%",prefix:!0,type:1,parse:function(A,e){e=e.filter(te);return 2!==e.length?kt:[e[0],e[1]]}},Nt={name:"visible",initialValue:"none",prefix:!1,type:2,parse:function(A,e){switch(e){case"hidden":return 1;case"collapse":return 2;default:return 0}}};(he=Ze=Ze||{}).NORMAL="normal",he.BREAK_ALL="break-all";function Pt(A,e){return 0!=(A&e)}function Xt(A,e,t){return(A=A&&A[Math.min(e,A.length-1)])?t?A.open:A.close:""}var Jt={name:"word-break",initialValue:"normal",prefix:!(he.KEEP_ALL="keep-all"),type:2,parse:function(A,e){switch(e){case"break-all":return Ze.BREAK_ALL;case"keep-all":return Ze.KEEP_ALL;default:return Ze.NORMAL}}},Yt={name:"z-index",initialValue:"auto",prefix:!1,type:0,parse:function(A,e){if(20===e.type)return{auto:!0,order:0};if(ZA(e))return{auto:!1,order:e.number};throw new Error("Invalid z-index number parsed")}},Wt=function(A,e){if(15===e.type)switch(e.unit.toLowerCase()){case"s":return 1e3*e.number;case"ms":return e.number}throw new Error("Unsupported time type")},Zt={name:"opacity",initialValue:"1",type:0,prefix:!1,parse:function(A,e){return ZA(e)?e.number:1}},_t={name:"text-decoration-color",initialValue:"transparent",prefix:!1,type:3,format:"color"},qt={name:"text-decoration-line",initialValue:"none",prefix:!1,type:1,parse:function(A,e){return e.filter(_A).map(function(A){switch(A.value){case"underline":return 1;case"overline":return 2;case"line-through":return 3;case"none":return 4}return 0}).filter(function(A){return 0!==A})}},jt={name:"font-family",initialValue:"",prefix:!1,type:1,parse:function(A,e){var t=[],r=[];return e.forEach(function(A){switch(A.type){case 20:case 0:t.push(A.value);break;case 17:t.push(A.number.toString());break;case 4:r.push(t.join(" ")),t.length=0}}),t.length&&r.push(t.join(" ")),r.map(function(A){return-1===A.indexOf(" ")?A:"'"+A+"'"})}},zt={name:"font-size",initialValue:"0",prefix:!1,type:3,format:"length"},$t={name:"font-weight",initialValue:"normal",type:0,prefix:!1,parse:function(A,e){return ZA(e)?e.number:!_A(e)||"bold"!==e.value?400:700}},Ar={name:"font-variant",initialValue:"none",type:1,prefix:!1,parse:function(A,e){return e.filter(_A).map(function(A){return A.value})}},er={name:"font-style",initialValue:"normal",prefix:!1,type:2,parse:function(A,e){switch(e){case"oblique":return"oblique";case"italic":return"italic";default:return"normal"}}},tr={name:"content",initialValue:"none",type:1,prefix:!1,parse:function(A,e){if(0===e.length)return[];var t=e[0];return 20===t.type&&"none"===t.value?[]:e}},rr={name:"counter-increment",initialValue:"none",prefix:!0,type:1,parse:function(A,e){if(0===e.length)return null;var t=e[0];if(20===t.type&&"none"===t.value)return null;for(var r=[],B=e.filter(zA),n=0;n<B.length;n++){var s=B[n],o=B[n+1];20===s.type&&(o=o&&ZA(o)?o.number:1,r.push({counter:s.value,increment:o}))}return r}},Br={name:"counter-reset",initialValue:"none",prefix:!0,type:1,parse:function(A,e){if(0===e.length)return[];for(var t=[],r=e.filter(zA),B=0;B<r.length;B++){var n=r[B],s=r[B+1];_A(n)&&"none"!==n.value&&(s=s&&ZA(s)?s.number:0,t.push({counter:n.value,reset:s}))}return t}},nr={name:"duration",initialValue:"0s",prefix:!1,type:1,parse:function(e,A){return A.filter(WA).map(function(A){return Wt(e,A)})}},sr={name:"quotes",initialValue:"none",prefix:!0,type:1,parse:function(A,e){if(0===e.length)return null;var t=e[0];if(20===t.type&&"none"===t.value)return null;var r=[],B=e.filter(qA);if(B.length%2!=0)return null;for(var n=0;n<B.length;n+=2){var s=B[n].value,o=B[n+1].value;r.push({open:s,close:o})}return r}},or={name:"box-shadow",initialValue:"none",type:1,prefix:!1,parse:function(n,A){return 1===A.length&&jA(A[0],"none")?[]:Ae(A).map(function(A){for(var e={color:255,offsetX:ae,offsetY:ae,blur:ae,spread:ae,inset:!1},t=0,r=0;r<A.length;r++){var B=A[r];jA(B,"inset")?e.inset=!0:ee(B)?(0===t?e.offsetX=B:1===t?e.offsetY=B:2===t?e.blur=B:e.spread=B,t++):e.color=ue(n,B)}return e})}},ir={name:"paint-order",initialValue:"normal",prefix:!1,type:1,parse:function(A,e){var t=[];return e.filter(_A).forEach(function(A){switch(A.value){case"stroke":t.push(1);break;case"fill":t.push(0);break;case"markers":t.push(2)}}),[0,1,2].forEach(function(A){-1===t.indexOf(A)&&t.push(A)}),t}},Qr={name:"-webkit-text-stroke-color",initialValue:"currentcolor",prefix:!1,type:3,format:"color"},cr={name:"-webkit-text-stroke-width",initialValue:"0",type:0,prefix:!1,parse:function(A,e){return WA(e)?e.number:0}},ar=(gr.prototype.isVisible=function(){return 0<this.display&&0<this.opacity&&0===this.visibility},gr.prototype.isTransparent=function(){return oe(this.backgroundColor)},gr.prototype.isTransformed=function(){return null!==this.transform},gr.prototype.isPositioned=function(){return 0!==this.position},gr.prototype.isPositionedWithZIndex=function(){return this.isPositioned()&&!this.zIndex.auto},gr.prototype.isFloating=function(){return 0!==this.float},gr.prototype.isInlineLevel=function(){return Pt(this.display,4)||Pt(this.display,33554432)||Pt(this.display,268435456)||Pt(this.display,536870912)||Pt(this.display,67108864)||Pt(this.display,134217728)},gr);function gr(A,e){this.animationDuration=lr(A,nr,e.animationDuration),this.backgroundClip=lr(A,be,e.backgroundClip),this.backgroundColor=lr(A,De,e.backgroundColor),this.backgroundImage=lr(A,Re,e.backgroundImage),this.backgroundOrigin=lr(A,Ne,e.backgroundOrigin),this.backgroundPosition=lr(A,Pe,e.backgroundPosition),this.backgroundRepeat=lr(A,Xe,e.backgroundRepeat),this.backgroundSize=lr(A,_e,e.backgroundSize),this.borderTopColor=lr(A,je,e.borderTopColor),this.borderRightColor=lr(A,ze,e.borderRightColor),this.borderBottomColor=lr(A,$e,e.borderBottomColor),this.borderLeftColor=lr(A,At,e.borderLeftColor),this.borderTopLeftRadius=lr(A,et,e.borderTopLeftRadius),this.borderTopRightRadius=lr(A,tt,e.borderTopRightRadius),this.borderBottomRightRadius=lr(A,rt,e.borderBottomRightRadius),this.borderBottomLeftRadius=lr(A,Bt,e.borderBottomLeftRadius),this.borderTopStyle=lr(A,nt,e.borderTopStyle),this.borderRightStyle=lr(A,st,e.borderRightStyle),this.borderBottomStyle=lr(A,ot,e.borderBottomStyle),this.borderLeftStyle=lr(A,it,e.borderLeftStyle),this.borderTopWidth=lr(A,Qt,e.borderTopWidth),this.borderRightWidth=lr(A,ct,e.borderRightWidth),this.borderBottomWidth=lr(A,at,e.borderBottomWidth),this.borderLeftWidth=lr(A,gt,e.borderLeftWidth),this.boxShadow=lr(A,or,e.boxShadow),this.color=lr(A,wt,e.color),this.direction=lr(A,Ut,e.direction),this.display=lr(A,lt,e.display),this.float=lr(A,ut,e.cssFloat),this.fontFamily=lr(A,jt,e.fontFamily),this.fontSize=lr(A,zt,e.fontSize),this.fontStyle=lr(A,er,e.fontStyle),this.fontVariant=lr(A,Ar,e.fontVariant),this.fontWeight=lr(A,$t,e.fontWeight),this.letterSpacing=lr(A,Ft,e.letterSpacing),this.lineBreak=lr(A,ht,e.lineBreak),this.lineHeight=lr(A,dt,e.lineHeight),this.listStyleImage=lr(A,ft,e.listStyleImage),this.listStylePosition=lr(A,Ht,e.listStylePosition),this.listStyleType=lr(A,pt,e.listStyleType),this.marginTop=lr(A,Et,e.marginTop),this.marginRight=lr(A,It,e.marginRight),this.marginBottom=lr(A,yt,e.marginBottom),this.marginLeft=lr(A,Kt,e.marginLeft),this.opacity=lr(A,Zt,e.opacity);var t=lr(A,mt,e.overflow);this.overflowX=t[0],this.overflowY=t[1<t.length?1:0],this.overflowWrap=lr(A,Lt,e.overflowWrap),this.paddingTop=lr(A,bt,e.paddingTop),this.paddingRight=lr(A,Dt,e.paddingRight),this.paddingBottom=lr(A,vt,e.paddingBottom),this.paddingLeft=lr(A,xt,e.paddingLeft),this.paintOrder=lr(A,ir,e.paintOrder),this.position=lr(A,St,e.position),this.textAlign=lr(A,Mt,e.textAlign),this.textDecorationColor=lr(A,_t,null!==(t=e.textDecorationColor)&&void 0!==t?t:e.color),this.textDecorationLine=lr(A,qt,null!==(t=e.textDecorationLine)&&void 0!==t?t:e.textDecoration),this.textShadow=lr(A,Tt,e.textShadow),this.textTransform=lr(A,Gt,e.textTransform),this.transform=lr(A,Ot,e.transform),this.transformOrigin=lr(A,Rt,e.transformOrigin),this.visibility=lr(A,Nt,e.visibility),this.webkitTextStrokeColor=lr(A,Qr,e.webkitTextStrokeColor),this.webkitTextStrokeWidth=lr(A,cr,e.webkitTextStrokeWidth),this.wordBreak=lr(A,Jt,e.wordBreak),this.zIndex=lr(A,Yt,e.zIndex)}for(var wr=function(A,e){this.content=lr(A,tr,e.content),this.quotes=lr(A,sr,e.quotes)},Ur=function(A,e){this.counterIncrement=lr(A,rr,e.counterIncrement),this.counterReset=lr(A,Br,e.counterReset)},lr=function(A,e,t){var r=new PA,t=null!=t?t.toString():e.initialValue;r.write(t);var B=new JA(r.read());switch(e.type){case 2:var n=B.parseComponentValue();return e.parse(A,_A(n)?n.value:e.initialValue);case 0:return e.parse(A,B.parseComponentValue());case 1:return e.parse(A,B.parseComponentValues());case 4:return B.parseComponentValue();case 3:switch(e.format){case"angle":return le(A,B.parseComponentValue());case"color":return ue(A,B.parseComponentValue());case"image":return Oe(A,B.parseComponentValue());case"length":var s=B.parseComponentValue();return ee(s)?s:ae;case"length-percentage":s=B.parseComponentValue();return te(s)?s:ae;case"time":return Wt(A,B.parseComponentValue())}}},Cr=function(A,e){A=function(A){switch(A.getAttribute("data-html2canvas-debug")){case"all":return 1;case"clone":return 2;case"parse":return 3;case"render":return 4;default:return 0}}(A);return 1===A||e===A},ur=function(A,e){this.context=A,this.textNodes=[],this.elements=[],this.flags=0,Cr(e,3),this.styles=new ar(A,window.getComputedStyle(e,null)),JB(e)&&(this.styles.animationDuration.some(function(A){return 0<A})&&(e.style.animationDuration="0s"),null!==this.styles.transform&&(e.style.transform="none")),this.bounds=f(this.context,e),Cr(e,4)&&(this.flags|=16)},Fr="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/",hr="undefined"==typeof Uint8Array?[]:new Uint8Array(256),dr=0;dr<Fr.length;dr++)hr[Fr.charCodeAt(dr)]=dr;function fr(A,e,t){return A.slice?A.slice(e,t):new Uint16Array(Array.prototype.slice.call(A,e,t))}var Hr=(pr.prototype.get=function(A){var e;if(0<=A){if(A<55296||56319<A&&A<=65535)return e=this.index[A>>5],this.data[e=(e<<2)+(31&A)];if(A<=65535)return e=this.index[2048+(A-55296>>5)],this.data[e=(e<<2)+(31&A)];if(A<this.highStart)return e=this.index[e=2080+(A>>11)],e=this.index[e+=A>>5&63],this.data[e=(e<<2)+(31&A)];if(A<=1114111)return this.data[this.highValueIndex]}return this.errorValue},pr);function pr(A,e,t,r,B,n){this.initialValue=A,this.errorValue=e,this.highStart=t,this.highValueIndex=r,this.index=B,this.data=n}for(var Er="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/",Ir="undefined"==typeof Uint8Array?[]:new Uint8Array(256),yr=0;yr<Er.length;yr++)Ir[Er.charCodeAt(yr)]=yr;function Kr(A){return kr.get(A)}function mr(A){var t=function(A){for(var e=[],t=0,r=A.length;t<r;){var B,n=A.charCodeAt(t++);55296<=n&&n<=56319&&t<r?56320==(64512&(B=A.charCodeAt(t++)))?e.push(((1023&n)<<10)+(1023&B)+65536):(e.push(n),t--):e.push(n)}return e}(A),r=t.length,B=0,n=0,s=t.map(Kr);return{next:function(){if(r<=B)return{done:!0,value:null};for(var A=Rr;B<r&&(A=function(A,e){var t=e-2,r=A[t],B=A[e-1],e=A[e];if(2===B&&3===e)return Rr;if(2===B||3===B||4===B)return"÷";if(2===e||3===e||4===e)return"÷";if(B===Tr&&-1!==[Tr,Gr,Or,Vr].indexOf(e))return Rr;if(!(B!==Or&&B!==Gr||e!==Gr&&10!==e))return Rr;if((B===Vr||10===B)&&10===e)return Rr;if(13===e||5===e)return Rr;if(7===e)return Rr;if(1===B)return Rr;if(13===B&&14===e){for(;5===r;)r=A[--t];if(14===r)return Rr}if(15===B&&15===e){for(var n=0;15===r;)n++,r=A[--t];if(n%2==0)return Rr}return"÷"}(s,++B))===Rr;);if(A===Rr&&B!==r)return{done:!0,value:null};var e=function(){for(var A=[],e=0;e<arguments.length;e++)A[e]=arguments[e];if(String.fromCodePoint)return String.fromCodePoint.apply(String,A);var t=A.length;if(!t)return"";for(var r=[],B=-1,n="";++B<t;){var s=A[B];s<=65535?r.push(s):(s-=65536,r.push(55296+(s>>10),s%1024+56320)),(B+1===t||16384<r.length)&&(n+=String.fromCharCode.apply(String,r),r.length=0)}return n}.apply(null,t.slice(n,B));return n=B,{value:e,done:!1}}}}function Lr(A){return 0===A[0]&&255===A[1]&&0===A[2]&&255===A[3]}var br,Dr,vr,xr,Mr,Sr,Tr=8,Gr=9,Or=11,Vr=12,kr=(vr=function(A){var e,t,r,B,n=.75*A.length,s=A.length,o=0;"="===A[A.length-1]&&(n--,"="===A[A.length-2]&&n--);for(var n=new("undefined"!=typeof ArrayBuffer&&"undefined"!=typeof Uint8Array&&void 0!==Uint8Array.prototype.slice?ArrayBuffer:Array)(n),i=Array.isArray(n)?n:new Uint8Array(n),Q=0;Q<s;Q+=4)e=hr[A.charCodeAt(Q)],t=hr[A.charCodeAt(Q+1)],r=hr[A.charCodeAt(Q+2)],B=hr[A.charCodeAt(Q+3)],i[o++]=e<<2|t>>4,i[o++]=(15&t)<<4|r>>2,i[o++]=(3&r)<<6|63&B;return n}(br="AAAAAAAAAAAAEA4AGBkAAFAaAAACAAAAAAAIABAAGAAwADgACAAQAAgAEAAIABAACAAQAAgAEAAIABAACAAQAAgAEAAIABAAQABIAEQATAAIABAACAAQAAgAEAAIABAAVABcAAgAEAAIABAACAAQAGAAaABwAHgAgACIAI4AlgAIABAAmwCjAKgAsAC2AL4AvQDFAMoA0gBPAVYBWgEIAAgACACMANoAYgFkAWwBdAF8AX0BhQGNAZUBlgGeAaMBlQGWAasBswF8AbsBwwF0AcsBYwHTAQgA2wG/AOMBdAF8AekB8QF0AfkB+wHiAHQBfAEIAAMC5gQIAAsCEgIIAAgAFgIeAggAIgIpAggAMQI5AkACygEIAAgASAJQAlgCYAIIAAgACAAKBQoFCgUTBRMFGQUrBSsFCAAIAAgACAAIAAgACAAIAAgACABdAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACABoAmgCrwGvAQgAbgJ2AggAHgEIAAgACADnAXsCCAAIAAgAgwIIAAgACAAIAAgACACKAggAkQKZAggAPADJAAgAoQKkAqwCsgK6AsICCADJAggA0AIIAAgACAAIANYC3gIIAAgACAAIAAgACABAAOYCCAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAkASoB+QIEAAgACAA8AEMCCABCBQgACABJBVAFCAAIAAgACAAIAAgACAAIAAgACABTBVoFCAAIAFoFCABfBWUFCAAIAAgACAAIAAgAbQUIAAgACAAIAAgACABzBXsFfQWFBYoFigWKBZEFigWKBYoFmAWfBaYFrgWxBbkFCAAIAAgACAAIAAgACAAIAAgACAAIAMEFCAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAMgFCADQBQgACAAIAAgACAAIAAgACAAIAAgACAAIAO4CCAAIAAgAiQAIAAgACABAAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAD0AggACAD8AggACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIANYFCAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAMDvwAIAAgAJAIIAAgACAAIAAgACAAIAAgACwMTAwgACAB9BOsEGwMjAwgAKwMyAwsFYgE3A/MEPwMIAEUDTQNRAwgAWQOsAGEDCAAIAAgACAAIAAgACABpAzQFNQU2BTcFOAU5BToFNAU1BTYFNwU4BTkFOgU0BTUFNgU3BTgFOQU6BTQFNQU2BTcFOAU5BToFNAU1BTYFNwU4BTkFOgU0BTUFNgU3BTgFOQU6BTQFNQU2BTcFOAU5BToFNAU1BTYFNwU4BTkFOgU0BTUFNgU3BTgFOQU6BTQFNQU2BTcFOAU5BToFNAU1BTYFNwU4BTkFOgU0BTUFNgU3BTgFOQU6BTQFNQU2BTcFOAU5BToFNAU1BTYFNwU4BTkFOgU0BTUFNgU3BTgFOQU6BTQFNQU2BTcFOAU5BToFNAU1BTYFNwU4BTkFOgU0BTUFNgU3BTgFOQU6BTQFNQU2BTcFOAU5BToFNAU1BTYFNwU4BTkFOgU0BTUFNgU3BTgFOQU6BTQFNQU2BTcFOAU5BToFNAU1BTYFNwU4BTkFOgU0BTUFNgU3BTgFOQU6BTQFNQU2BTcFOAU5BToFNAU1BTYFNwU4BTkFOgU0BTUFNgU3BTgFOQU6BTQFNQU2BTcFOAU5BToFNAU1BTYFNwU4BTkFOgU0BTUFNgU3BTgFOQU6BTQFNQU2BTcFOAU5BToFNAU1BTYFNwU4BTkFOgU0BTUFNgU3BTgFOQU6BTQFNQU2BTcFOAU5BToFNAU1BTYFNwU4BTkFOgU0BTUFNgU3BTgFOQU6BTQFNQU2BTcFOAU5BToFNAU1BTYFNwU4BTkFOgU0BTUFNgU3BTgFOQU6BTQFNQU2BTcFOAU5BToFNAU1BTYFNwU4BTkFOgU0BTUFNgU3BTgFOQU6BTQFNQU2BTcFOAU5BToFNAU1BTYFNwU4BTkFOgU0BTUFNgU3BTgFOQU6BTQFNQU2BTcFOAU5BToFNAU1BTYFNwU4BTkFOgU0BTUFNgU3BTgFOQU6BTQFNQU2BTcFOAU5BToFNAU1BTYFNwU4BTkFIQUoBSwFCAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACABtAwgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACABMAEwACAAIAAgACAAIABgACAAIAAgACAC/AAgACAAyAQgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACACAAIAAwAAgACAAIAAgACAAIAAgACAAIAAAARABIAAgACAAIABQASAAIAAgAIABwAEAAjgCIABsAqAC2AL0AigDQAtwC+IJIQqVAZUBWQqVAZUBlQGVAZUBlQGrC5UBlQGVAZUBlQGVAZUBlQGVAXsKlQGVAbAK6wsrDGUMpQzlDJUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAZUBlQGVAfAKAAuZA64AtwCJALoC6ADwAAgAuACgA/oEpgO6AqsD+AAIAAgAswMIAAgACAAIAIkAuwP5AfsBwwPLAwgACAAIAAgACADRA9kDCAAIAOED6QMIAAgACAAIAAgACADuA/YDCAAIAP4DyQAIAAgABgQIAAgAXQAOBAgACAAIAAgACAAIABMECAAIAAgACAAIAAgACAD8AAQBCAAIAAgAGgQiBCoECAExBAgAEAEIAAgACAAIAAgACAAIAAgACAAIAAgACAA4BAgACABABEYECAAIAAgATAQYAQgAVAQIAAgACAAIAAgACAAIAAgACAAIAFoECAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgAOQEIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAB+BAcACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAEABhgSMBAgACAAIAAgAlAQIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAwAEAAQABAADAAMAAwADAAQABAAEAAQABAAEAAQABHATAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgAdQMIAAgACAAIAAgACAAIAMkACAAIAAgAfQMIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACACFA4kDCAAIAAgACAAIAOcBCAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAIcDCAAIAAgACAAIAAgACAAIAAgACAAIAJEDCAAIAAgACADFAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACABgBAgAZgQIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgAbAQCBXIECAAIAHkECAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACABAAJwEQACjBKoEsgQIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAC6BMIECAAIAAgACAAIAAgACABmBAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgAxwQIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAGYECAAIAAgAzgQIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgAigWKBYoFigWKBYoFigWKBd0FXwUIAOIF6gXxBYoF3gT5BQAGCAaKBYoFigWKBYoFigWKBYoFigWKBYoFigXWBIoFigWKBYoFigWKBYoFigWKBYsFEAaKBYoFigWKBYoFigWKBRQGCACKBYoFigWKBQgACAAIANEECAAIABgGigUgBggAJgYIAC4GMwaKBYoF0wQ3Bj4GigWKBYoFigWKBYoFigWKBYoFigWKBYoFigUIAAgACAAIAAgACAAIAAgAigWKBYoFigWKBYoFigWKBYoFigWKBYoFigWKBYoFigWKBYoFigWKBYoFigWKBYoFigWKBYoFigWKBYoFigWLBf///////wQABAAEAAQABAAEAAQABAAEAAQAAwAEAAQAAgAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAAAAAAAAAAAAAAAAAAAAAAAAAOAAAAAAAAAAQADgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUABQAFAAUABQAFAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAAAAUAAAAFAAUAAAAFAAUAAAAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAEAAQABAAEAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAUABQAFAAUABQAFAAUABQAFAAUABQAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUABQAFAAUABQAFAAUAAQAAAAUABQAFAAUABQAFAAAAAAAFAAUAAAAFAAUABQAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAUABQAFAAUABQAFAAUABQAFAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAUABQAFAAUABQAFAAUABQAAAAAAAAAAAAAAAAAAAAAAAAAFAAAAAAAFAAUAAQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABwAFAAUABQAFAAAABwAHAAcAAAAHAAcABwAFAAEAAAAAAAAAAAAAAAAAAAAAAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHAAcABwAFAAUABQAFAAcABwAFAAUAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHAAAAAQABAAAAAAAAAAAAAAAFAAUABQAFAAAABwAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAHAAcABwAHAAcAAAAHAAcAAAAAAAUABQAHAAUAAQAHAAEABwAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAFAAUABQAFAAUABwABAAUABQAFAAUAAAAAAAAAAAAAAAEAAQABAAEAAQABAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABwAFAAUAAAAAAAAAAAAAAAAABQAFAAUABQAFAAUAAQAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUABQAFAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQABQANAAQABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQABAAEAAQABAAEAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAEAAQABAAEAAQABAAEAAQABAAEAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAQABAAEAAQABAAEAAQABAAAAAAAAAAAAAAAAAAAAAAABQAHAAUABQAFAAAAAAAAAAcABQAFAAUABQAFAAQABAAEAAQABAAEAAQABAAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUABQAFAAUAAAAFAAUABQAFAAUAAAAFAAUABQAAAAUABQAFAAUABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAUABQAAAAAAAAAAAAUABQAFAAcAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAHAAUAAAAHAAcABwAFAAUABQAFAAUABQAFAAUABwAHAAcABwAFAAcABwAAAAUABQAFAAUABQAFAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUABwAHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAAAAUABwAHAAUABQAFAAUAAAAAAAcABwAAAAAABwAHAAUAAAAAAAAAAAAAAAAAAAAAAAAABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAUABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAAAAAABQAFAAcAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAAABwAHAAcABQAFAAAAAAAAAAAABQAFAAAAAAAFAAUABQAAAAAAAAAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUABQAAAAAAAAAFAAAAAAAAAAAAAAAAAAAAAAAAAAAABwAFAAUABQAFAAUAAAAFAAUABwAAAAcABwAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAUABQAFAAUABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUAAAAFAAUABwAFAAUABQAFAAAAAAAHAAcAAAAAAAcABwAFAAAAAAAAAAAAAAAAAAAABQAFAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAcABwAAAAAAAAAHAAcABwAAAAcABwAHAAUAAAAAAAAAAAAAAAAAAAAAAAAABQAAAAAAAAAAAAAAAAAAAAAABQAHAAcABwAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUABwAHAAcABwAAAAUABQAFAAAABQAFAAUABQAAAAAAAAAAAAAAAAAAAAUABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAAAAcABQAHAAcABQAHAAcAAAAFAAcABwAAAAcABwAFAAUAAAAAAAAAAAAAAAAAAAAFAAUAAAAAAAAAAAAAAAAAAAAAAAAABQAFAAcABwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUABQAAAAUABwAAAAAAAAAAAAAAAAAAAAAAAAAAAAUAAAAAAAAAAAAFAAcABwAFAAUABQAAAAUAAAAHAAcABwAHAAcABwAHAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUAAAAHAAUABQAFAAUABQAFAAUAAAAAAAAAAAAAAAAAAAAAAAUABQAFAAUABQAFAAUABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAAABwAFAAUABQAFAAUABQAFAAUABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAFAAUABQAFAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAAAAUAAAAFAAAAAAAAAAAABwAHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABwAFAAUABQAFAAUAAAAFAAUAAAAAAAAAAAAAAAUABQAFAAUABQAFAAUABQAFAAUABQAAAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUABQAFAAUABwAFAAUABQAFAAUABQAAAAUABQAHAAcABQAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHAAcABQAFAAAAAAAAAAAABQAFAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAUABQAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAAAAcABQAFAAAAAAAAAAAAAAAAAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAFAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUABQAHAAUABQAFAAUABQAFAAUABwAHAAcABwAHAAcABwAHAAUABwAHAAUABQAFAAUABQAFAAUABQAFAAUABQAAAAAAAAAAAAAAAAAAAAAAAAAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAFAAUABwAHAAcABwAFAAUABwAHAAcAAAAAAAAAAAAHAAcABQAHAAcABwAHAAcABwAFAAUABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAFAAcABwAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcABQAHAAUABQAFAAUABQAFAAUAAAAFAAAABQAAAAAABQAFAAUABQAFAAUABQAFAAcABwAHAAcABwAHAAUABQAFAAUABQAFAAUABQAFAAUAAAAAAAUABQAFAAUABQAHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUABQAFAAUABQAFAAUABwAFAAcABwAHAAcABwAFAAcABwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAUABQAFAAUABQAFAAUABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAUABwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHAAUABQAFAAUABwAHAAUABQAHAAUABQAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAcABQAFAAcABwAHAAUABwAFAAUABQAHAAcAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABwAHAAcABwAHAAcABwAHAAUABQAFAAUABQAFAAUABQAHAAcABQAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAFAAUAAAAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAcABQAFAAUABQAFAAUABQAAAAAAAAAAAAUAAAAAAAAAAAAAAAAABQAAAAAABwAFAAUAAAAAAAAAAAAAAAAABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAAABQAFAAUABQAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUABQAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAFAAUABQAFAAUADgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUABQAFAAUAAAAFAAUABQAFAAUABQAFAAUABQAFAAAAAAAAAAAABQAAAAAAAAAFAAAAAAAAAAAABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABwAHAAUABQAHAAAAAAAAAAAABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcABwAHAAcABQAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUAAAAAAAAAAAAAAAAABQAFAAUABQAFAAUABQAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUABQAFAAUABQAFAAUABQAFAAUABQAHAAcAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAcABwAFAAUABQAFAAcABwAFAAUABwAHAAAAAAAAAAAAAAAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUABQAFAAUABQAFAAcABwAFAAUABwAHAAUABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAAAAAAAAAAAAAAAAAAAAAAFAAcAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUAAAAFAAUABQAAAAAABQAFAAAAAAAAAAAAAAAFAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcABQAFAAcABwAAAAAAAAAAAAAABwAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcABwAFAAcABwAFAAcABwAAAAcABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUABQAFAAUABQAAAAAAAAAAAAAAAAAFAAUABQAAAAUABQAAAAAAAAAAAAAABQAFAAUABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAUABQAAAAAAAAAAAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcABQAHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAUABQAFAAUABwAFAAUABQAFAAUABQAFAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABwAHAAcABQAFAAUABQAFAAUABQAFAAUABwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHAAcABwAFAAUABQAHAAcABQAHAAUABQAAAAAAAAAAAAAAAAAFAAAABwAHAAcABQAFAAUABQAFAAUABQAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUABwAHAAcABwAAAAAABwAHAAAAAAAHAAcABwAAAAAAAAAAAAAAAAAAAAAAAAAFAAAAAAAAAAAAAAAAAAAAAAAAAAAABwAHAAAAAAAFAAUABQAFAAUABQAFAAAAAAAAAAUABQAFAAUABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHAAcABwAFAAUABQAFAAUABQAFAAUABwAHAAUABQAFAAcABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAHAAcABQAFAAUABQAFAAUABwAFAAcABwAFAAcABQAFAAcABQAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAHAAcABQAFAAUABQAAAAAABwAHAAcABwAFAAUABwAFAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcABwAHAAUABQAFAAUABQAFAAUABQAHAAcABQAHAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUABwAFAAcABwAFAAUABQAFAAUABQAHAAUAAAAAAAAAAAAAAAAAAAAAAAcABwAFAAUABQAFAAcABQAFAAUABQAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHAAcABwAFAAUABQAFAAUABQAFAAUABQAHAAUABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHAAcABwAFAAUABQAFAAAAAAAFAAUABwAHAAcABwAFAAAAAAAAAAcAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAUABQAFAAUABQAFAAUABQAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUAAAAAAAAAAAAAAAAAAAAAAAAABQAFAAUABQAFAAUABwAHAAUABQAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcABQAFAAUABQAFAAUABQAAAAUABQAFAAUABQAFAAcABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUAAAAHAAUABQAFAAUABQAFAAUABwAFAAUABwAFAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAFAAUABQAFAAUAAAAAAAAABQAAAAUABQAAAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAHAAcABwAHAAcAAAAFAAUAAAAHAAcABQAHAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAUABwAHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAUABQAFAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAUABQAFAAUABQAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAAAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAAAAAAAAAAAAAAAAAAABQAFAAUABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcABwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUABQAAAAUABQAFAAAAAAAFAAUABQAFAAUABQAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAFAAUABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAFAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAAAAAAAAAAABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAAAAAAAAAAAAAAAAAAAAAAFAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUABQAFAAUABQAAAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAFAAUABQAFAAUABQAAAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAFAAUABQAAAAAABQAFAAUABQAFAAUABQAAAAUABQAAAAUABQAFAAUABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAUABQAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAFAAUABQAFAAUABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAFAAUABQAFAAUADgAOAA4ADgAOAA4ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcABwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABwAHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAcABwAHAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAgACAAIAAAAAAAAAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAKAAoACgAKAAoACgAKAAoACgAKAAoACgAKAAoACgAKAAoACgAKAAoACgAKAAoACgAMAAwADAAMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkAAAAAAAAAAAAKAAoACgAKAAoACgAKAAoACgAKAAoACgAKAAoACgAKAAoACgAKAAoACgAKAAoACgAKAAoACgAKAAoACgAKAAoACgAAAAAAAAAAAAsADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwACwAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAMAAwADAAAAAAADgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOAA4ADgAOAA4ADgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADgAOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4ADgAAAAAAAAAAAAAAAAAAAAAADgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADgAOAA4ADgAOAA4ADgAOAA4ADgAOAAAAAAAAAAAADgAOAA4AAAAAAAAAAAAAAAAAAAAOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADgAOAAAAAAAAAAAAAAAAAAAAAAAAAAAADgAAAAAAAAAAAAAAAAAAAAAAAAAOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADgAOAA4ADgAAAA4ADgAOAA4ADgAOAAAADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4AAAAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAAAAAAAAAAAAAAAAAAAAAAAAAAAADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4AAAAAAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAAAA4AAAAOAAAAAAAAAAAAAAAAAA4AAAAAAAAAAAAAAAAADgAAAAAAAAAAAAAAAAAAAAAAAAAAAA4ADgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADgAAAAAADgAAAAAAAAAAAA4AAAAOAAAAAAAAAAAADgAOAA4AAAAOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOAA4ADgAOAA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOAA4ADgAAAAAAAAAAAAAAAAAAAAAAAAAOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOAA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4ADgAOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADgAOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADgAAAAAAAAAAAA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOAAAADgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOAA4ADgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4ADgAOAA4ADgAOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4ADgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADgAAAAAADgAOAA4ADgAOAA4ADgAOAA4ADgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAAAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAAAAAAAAAAAAAAAAAAAAAAAAAAAADgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4AAAAAAA4ADgAOAA4ADgAOAA4ADgAOAAAADgAOAA4ADgAAAAAAAAAAAAAAAAAAAAAAAAAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4AAAAAAAAAAAAAAAAADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOAA4ADgAOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADgAOAA4ADgAOAA4ADgAOAAAAAAAAAAAAAAAAAAAAAAAAAAAADgAOAA4ADgAOAA4AAAAAAAAAAAAAAAAAAAAAAA4ADgAOAA4ADgAOAA4ADgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4AAAAOAA4ADgAOAA4ADgAAAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4ADgAOAA4AAAAAAAAAAAA="),xr=Array.isArray(vr)?function(A){for(var e=A.length,t=[],r=0;r<e;r+=4)t.push(A[r+3]<<24|A[r+2]<<16|A[r+1]<<8|A[r]);return t}(vr):new Uint32Array(vr),Mr=Array.isArray(vr)?function(A){for(var e=A.length,t=[],r=0;r<e;r+=2)t.push(A[r+1]<<8|A[r]);return t}(vr):new Uint16Array(vr),br=fr(Mr,12,xr[4]/2),Dr=2===xr[5]?fr(Mr,(24+xr[4])/2):(vr=xr,Mr=Math.ceil((24+xr[4])/4),vr.slice?vr.slice(Mr,Dr):new Uint32Array(Array.prototype.slice.call(vr,Mr,Dr))),new Hr(xr[0],xr[1],xr[2],xr[3],br,Dr)),Rr="×",Nr=function(A,e,t,r,B){var n="http://www.w3.org/2000/svg",s=document.createElementNS(n,"svg"),n=document.createElementNS(n,"foreignObject");return s.setAttributeNS(null,"width",A.toString()),s.setAttributeNS(null,"height",e.toString()),n.setAttributeNS(null,"width","100%"),n.setAttributeNS(null,"height","100%"),n.setAttributeNS(null,"x",t.toString()),n.setAttributeNS(null,"y",r.toString()),n.setAttributeNS(null,"externalResourcesRequired","true"),s.appendChild(n),n.appendChild(B),s},Pr=function(r){return new Promise(function(A,e){var t=new Image;t.onload=function(){return A(t)},t.onerror=e,t.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent((new XMLSerializer).serializeToString(r))})},Xr={get SUPPORT_RANGE_BOUNDS(){var A=function(A){if(A.createRange){var e=A.createRange();if(e.getBoundingClientRect){var t=A.createElement("boundtest");t.style.height="123px",t.style.display="block",A.body.appendChild(t),e.selectNode(t);e=e.getBoundingClientRect(),e=Math.round(e.height);if(A.body.removeChild(t),123===e)return!0}}return!1}(document);return Object.defineProperty(Xr,"SUPPORT_RANGE_BOUNDS",{value:A}),A},get SUPPORT_WORD_BREAKING(){var A=Xr.SUPPORT_RANGE_BOUNDS&&function(A){var e=A.createElement("boundtest");e.style.width="50px",e.style.display="block",e.style.fontSize="12px",e.style.letterSpacing="0px",e.style.wordSpacing="0px",A.body.appendChild(e);var r=A.createRange();e.innerHTML="function"==typeof"".repeat?"&#128104;".repeat(10):"";var B=e.firstChild,t=Q(B.data).map(function(A){return g(A)}),n=0,s={},t=t.every(function(A,e){r.setStart(B,n),r.setEnd(B,n+A.length);var t=r.getBoundingClientRect();n+=A.length;A=t.x>s.x||t.y>s.y;return s=t,0===e||A});return A.body.removeChild(e),t}(document);return Object.defineProperty(Xr,"SUPPORT_WORD_BREAKING",{value:A}),A},get SUPPORT_SVG_DRAWING(){var A=function(A){var e=new Image,t=A.createElement("canvas"),A=t.getContext("2d");if(!A)return!1;e.src="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg'></svg>";try{A.drawImage(e,0,0),t.toDataURL()}catch(A){return!1}return!0}(document);return Object.defineProperty(Xr,"SUPPORT_SVG_DRAWING",{value:A}),A},get SUPPORT_FOREIGNOBJECT_DRAWING(){var A="function"==typeof Array.from&&"function"==typeof window.fetch?function(t){var A=t.createElement("canvas"),r=100;A.width=r,A.height=r;var B=A.getContext("2d");if(!B)return Promise.reject(!1);B.fillStyle="rgb(0, 255, 0)",B.fillRect(0,0,r,r);var e=new Image,n=A.toDataURL();e.src=n;e=Nr(r,r,0,0,e);return B.fillStyle="red",B.fillRect(0,0,r,r),Pr(e).then(function(A){B.drawImage(A,0,0);var e=B.getImageData(0,0,r,r).data;B.fillStyle="red",B.fillRect(0,0,r,r);A=t.createElement("div");return A.style.backgroundImage="url("+n+")",A.style.height="100px",Lr(e)?Pr(Nr(r,r,0,0,A)):Promise.reject(!1)}).then(function(A){return B.drawImage(A,0,0),Lr(B.getImageData(0,0,r,r).data)}).catch(function(){return!1})}(document):Promise.resolve(!1);return Object.defineProperty(Xr,"SUPPORT_FOREIGNOBJECT_DRAWING",{value:A}),A},get SUPPORT_CORS_IMAGES(){var A=void 0!==(new Image).crossOrigin;return Object.defineProperty(Xr,"SUPPORT_CORS_IMAGES",{value:A}),A},get SUPPORT_RESPONSE_TYPE(){var A="string"==typeof(new XMLHttpRequest).responseType;return Object.defineProperty(Xr,"SUPPORT_RESPONSE_TYPE",{value:A}),A},get SUPPORT_CORS_XHR(){var A="withCredentials"in new XMLHttpRequest;return Object.defineProperty(Xr,"SUPPORT_CORS_XHR",{value:A}),A},get SUPPORT_NATIVE_TEXT_SEGMENTATION(){var A=!("undefined"==typeof Intl||!Intl.Segmenter);return Object.defineProperty(Xr,"SUPPORT_NATIVE_TEXT_SEGMENTATION",{value:A}),A}},Jr=function(A,e){this.text=A,this.bounds=e},Yr=function(A,e){var t=e.ownerDocument;if(t){var r=t.createElement("html2canvaswrapper");r.appendChild(e.cloneNode(!0));t=e.parentNode;if(t){t.replaceChild(r,e);A=f(A,r);return r.firstChild&&t.replaceChild(r.firstChild,r),A}}return d.EMPTY},Wr=function(A,e,t){var r=A.ownerDocument;if(!r)throw new Error("Node has no owner document");r=r.createRange();return r.setStart(A,e),r.setEnd(A,e+t),r},Zr=function(A){if(Xr.SUPPORT_NATIVE_TEXT_SEGMENTATION){var e=new Intl.Segmenter(void 0,{granularity:"grapheme"});return Array.from(e.segment(A)).map(function(A){return A.segment})}return function(A){for(var e,t=mr(A),r=[];!(e=t.next()).done;)e.value&&r.push(e.value.slice());return r}(A)},_r=function(A,e){return 0!==e.letterSpacing?Zr(A):function(A,e){if(Xr.SUPPORT_NATIVE_TEXT_SEGMENTATION){var t=new Intl.Segmenter(void 0,{granularity:"word"});return Array.from(t.segment(A)).map(function(A){return A.segment})}return jr(A,e)}(A,e)},qr=[32,160,4961,65792,65793,4153,4241],jr=function(A,e){for(var t,r=wA(A,{lineBreak:e.lineBreak,wordBreak:"break-word"===e.overflowWrap?"break-word":e.wordBreak}),B=[];!(t=r.next()).done;)!function(){var A,e;t.value&&(A=t.value.slice(),A=Q(A),e="",A.forEach(function(A){-1===qr.indexOf(A)?e+=g(A):(e.length&&B.push(e),B.push(g(A)),e="")}),e.length&&B.push(e))}();return B},zr=function(A,e,t){var B,n,s,o,i;this.text=$r(e.data,t.textTransform),this.textBounds=(B=A,A=this.text,s=e,A=_r(A,n=t),o=[],i=0,A.forEach(function(A){var e,t,r;n.textDecorationLine.length||0<A.trim().length?Xr.SUPPORT_RANGE_BOUNDS?1<(r=Wr(s,i,A.length).getClientRects()).length?(e=Zr(A),t=0,e.forEach(function(A){o.push(new Jr(A,d.fromDOMRectList(B,Wr(s,t+i,A.length).getClientRects()))),t+=A.length})):o.push(new Jr(A,d.fromDOMRectList(B,r))):(r=s.splitText(A.length),o.push(new Jr(A,Yr(B,s))),s=r):Xr.SUPPORT_RANGE_BOUNDS||(s=s.splitText(A.length)),i+=A.length}),o)},$r=function(A,e){switch(e){case 1:return A.toLowerCase();case 3:return A.replace(AB,eB);case 2:return A.toUpperCase();default:return A}},AB=/(^|\s|:|-|\(|\))([a-z])/g,eB=function(A,e,t){return 0<A.length?e+t.toUpperCase():A},tB=(A(rB,Sr=ur),rB);function rB(A,e){A=Sr.call(this,A,e)||this;return A.src=e.currentSrc||e.src,A.intrinsicWidth=e.naturalWidth,A.intrinsicHeight=e.naturalHeight,A.context.cache.addImage(A.src),A}var BB,nB=(A(sB,BB=ur),sB);function sB(A,e){A=BB.call(this,A,e)||this;return A.canvas=e,A.intrinsicWidth=e.width,A.intrinsicHeight=e.height,A}var oB,iB=(A(QB,oB=ur),QB);function QB(A,e){var t=oB.call(this,A,e)||this,r=new XMLSerializer,A=f(A,e);return e.setAttribute("width",A.width+"px"),e.setAttribute("height",A.height+"px"),t.svg="data:image/svg+xml,"+encodeURIComponent(r.serializeToString(e)),t.intrinsicWidth=e.width.baseVal.value,t.intrinsicHeight=e.height.baseVal.value,t.context.cache.addImage(t.svg),t}var cB,aB=(A(gB,cB=ur),gB);function gB(A,e){A=cB.call(this,A,e)||this;return A.value=e.value,A}var wB,UB=(A(lB,wB=ur),lB);function lB(A,e){A=wB.call(this,A,e)||this;return A.start=e.start,A.reversed="boolean"==typeof e.reversed&&!0===e.reversed,A}var CB,uB=[{type:15,flags:0,unit:"px",number:3}],FB=[{type:16,flags:0,number:50}],hB="checkbox",dB="radio",fB="password",HB=707406591,pB=(A(EB,CB=ur),EB);function EB(A,e){var t=CB.call(this,A,e)||this;switch(t.type=e.type.toLowerCase(),t.checked=e.checked,t.value=0===(e=(A=e).type===fB?new Array(A.value.length+1).join("•"):A.value).length?A.placeholder||"":e,t.type!==hB&&t.type!==dB||(t.styles.backgroundColor=3739148031,t.styles.borderTopColor=t.styles.borderRightColor=t.styles.borderBottomColor=t.styles.borderLeftColor=2779096575,t.styles.borderTopWidth=t.styles.borderRightWidth=t.styles.borderBottomWidth=t.styles.borderLeftWidth=1,t.styles.borderTopStyle=t.styles.borderRightStyle=t.styles.borderBottomStyle=t.styles.borderLeftStyle=1,t.styles.backgroundClip=[0],t.styles.backgroundOrigin=[0],t.bounds=(e=t.bounds).width>e.height?new d(e.left+(e.width-e.height)/2,e.top,e.height,e.height):e.width<e.height?new d(e.left,e.top+(e.height-e.width)/2,e.width,e.width):e),t.type){case hB:t.styles.borderTopRightRadius=t.styles.borderTopLeftRadius=t.styles.borderBottomRightRadius=t.styles.borderBottomLeftRadius=uB;break;case dB:t.styles.borderTopRightRadius=t.styles.borderTopLeftRadius=t.styles.borderBottomRightRadius=t.styles.borderBottomLeftRadius=FB}return t}var IB,yB=(A(KB,IB=ur),KB);function KB(A,e){A=IB.call(this,A,e)||this,e=e.options[e.selectedIndex||0];return A.value=e&&e.text||"",A}var mB,LB=(A(bB,mB=ur),bB);function bB(A,e){A=mB.call(this,A,e)||this;return A.value=e.value,A}var DB,vB=(A(xB,DB=ur),xB);function xB(A,e){var t,r,B=DB.call(this,A,e)||this;B.src=e.src,B.width=parseInt(e.width,10)||0,B.height=parseInt(e.height,10)||0,B.backgroundColor=B.styles.backgroundColor;try{e.contentWindow&&e.contentWindow.document&&e.contentWindow.document.documentElement&&(B.tree=kB(A,e.contentWindow.document.documentElement),t=e.contentWindow.document.documentElement?fe(A,getComputedStyle(e.contentWindow.document.documentElement).backgroundColor):Le.TRANSPARENT,r=e.contentWindow.document.body?fe(A,getComputedStyle(e.contentWindow.document.body).backgroundColor):Le.TRANSPARENT,B.backgroundColor=oe(t)?oe(r)?B.styles.backgroundColor:r:t)}catch(A){}return B}function MB(A){return"VIDEO"===A.tagName}function SB(A){return"STYLE"===A.tagName}function TB(A){return 0<A.tagName.indexOf("-")}var GB=["OL","UL","MENU"],OB=function(e,A,t,r){for(var B=A.firstChild;B;B=s){var n,s=B.nextSibling;PB(B)&&0<B.data.trim().length?t.textNodes.push(new zr(e,B,t.styles)):XB(B)&&(rn(B)&&B.assignedNodes?B.assignedNodes().forEach(function(A){return OB(e,A,t,r)}):(n=VB(e,B)).styles.isVisible()&&(RB(B,n,r)?n.flags|=4:NB(n.styles)&&(n.flags|=2),-1!==GB.indexOf(B.tagName)&&(n.flags|=8),t.elements.push(n),B.slot,B.shadowRoot?OB(e,B.shadowRoot,n,r):en(B)||qB(B)||tn(B)||OB(e,B,n,r)))}},VB=function(A,e){return new($B(e)?tB:zB(e)?nB:qB(e)?iB:WB(e)?aB:ZB(e)?UB:_B(e)?pB:tn(e)?yB:en(e)?LB:An(e)?vB:ur)(A,e)},kB=function(A,e){var t=VB(A,e);return t.flags|=4,OB(A,e,t,t),t},RB=function(A,e,t){return e.styles.isPositionedWithZIndex()||e.styles.opacity<1||e.styles.isTransformed()||jB(A)&&t.styles.isTransparent()},NB=function(A){return A.isPositioned()||A.isFloating()},PB=function(A){return A.nodeType===Node.TEXT_NODE},XB=function(A){return A.nodeType===Node.ELEMENT_NODE},JB=function(A){return XB(A)&&void 0!==A.style&&!YB(A)},YB=function(A){return"object"==typeof A.className},WB=function(A){return"LI"===A.tagName},ZB=function(A){return"OL"===A.tagName},_B=function(A){return"INPUT"===A.tagName},qB=function(A){return"svg"===A.tagName},jB=function(A){return"BODY"===A.tagName},zB=function(A){return"CANVAS"===A.tagName},$B=function(A){return"IMG"===A.tagName},An=function(A){return"IFRAME"===A.tagName},en=function(A){return"TEXTAREA"===A.tagName},tn=function(A){return"SELECT"===A.tagName},rn=function(A){return"SLOT"===A.tagName},Bn=(nn.prototype.getCounterValue=function(A){A=this.counters[A];return A&&A.length?A[A.length-1]:1},nn.prototype.getCounterValues=function(A){A=this.counters[A];return A||[]},nn.prototype.pop=function(A){var e=this;A.forEach(function(A){return e.counters[A].pop()})},nn.prototype.parse=function(A){var t=this,e=A.counterIncrement,A=A.counterReset,r=!0;null!==e&&e.forEach(function(A){var e=t.counters[A.counter];e&&0!==A.increment&&(r=!1,e.length||e.push(1),e[Math.max(0,e.length-1)]+=A.increment)});var B=[];return r&&A.forEach(function(A){var e=t.counters[A.counter];B.push(A.counter),(e=e||(t.counters[A.counter]=[])).push(A.reset)}),B},nn);function nn(){this.counters={}}function sn(r,A,e,B,t,n){return r<A||e<r?Fn(r,t,0<n.length):B.integers.reduce(function(A,e,t){for(;e<=r;)r-=e,A+=B.values[t];return A},"")+n}function on(A,e,t,r){for(var B="";t||A--,B=r(A)+B,e<=(A/=e)*e;);return B}function Qn(A,e,t,r,B){var n=t-e+1;return(A<0?"-":"")+(on(Math.abs(A),n,r,function(A){return g(Math.floor(A%n)+e)})+B)}function cn(A,e,t){void 0===t&&(t=". ");var r=e.length;return on(Math.abs(A),r,!1,function(A){return e[Math.floor(A%r)]})+t}function an(A,e,t,r,B,n){if(A<-9999||9999<A)return Fn(A,4,0<B.length);var s=Math.abs(A),o=B;if(0===s)return e[0]+o;for(var i=0;0<s&&i<=4;i++){var Q=s%10;0==Q&&Pt(n,1)&&""!==o?o=e[Q]+o:1<Q||1==Q&&0===i||1==Q&&1===i&&Pt(n,2)||1==Q&&1===i&&Pt(n,4)&&100<A||1==Q&&1<i&&Pt(n,8)?o=e[Q]+(0<i?t[i-1]:"")+o:1==Q&&0<i&&(o=t[i-1]+o),s=Math.floor(s/10)}return(A<0?r:"")+o}var gn,wn={integers:[1e3,900,500,400,100,90,50,40,10,9,5,4,1],values:["M","CM","D","CD","C","XC","L","XL","X","IX","V","IV","I"]},Un={integers:[9e3,8e3,7e3,6e3,5e3,4e3,3e3,2e3,1e3,900,800,700,600,500,400,300,200,100,90,80,70,60,50,40,30,20,10,9,8,7,6,5,4,3,2,1],values:["Ք","Փ","Ւ","Ց","Ր","Տ","Վ","Ս","Ռ","Ջ","Պ","Չ","Ո","Շ","Ն","Յ","Մ","Ճ","Ղ","Ձ","Հ","Կ","Ծ","Խ","Լ","Ի","Ժ","Թ","Ը","Է","Զ","Ե","Դ","Գ","Բ","Ա"]},ln={integers:[1e4,9e3,8e3,7e3,6e3,5e3,4e3,3e3,2e3,1e3,400,300,200,100,90,80,70,60,50,40,30,20,19,18,17,16,15,10,9,8,7,6,5,4,3,2,1],values:["י׳","ט׳","ח׳","ז׳","ו׳","ה׳","ד׳","ג׳","ב׳","א׳","ת","ש","ר","ק","צ","פ","ע","ס","נ","מ","ל","כ","יט","יח","יז","טז","טו","י","ט","ח","ז","ו","ה","ד","ג","ב","א"]},Cn={integers:[1e4,9e3,8e3,7e3,6e3,5e3,4e3,3e3,2e3,1e3,900,800,700,600,500,400,300,200,100,90,80,70,60,50,40,30,20,10,9,8,7,6,5,4,3,2,1],values:["ჵ","ჰ","ჯ","ჴ","ხ","ჭ","წ","ძ","ც","ჩ","შ","ყ","ღ","ქ","ფ","ჳ","ტ","ს","რ","ჟ","პ","ო","ჲ","ნ","მ","ლ","კ","ი","თ","ჱ","ზ","ვ","ე","დ","გ","ბ","ა"]},un="마이너스",Fn=function(A,e,t){var r=t?". ":"",B=t?"、":"",n=t?", ":"",s=t?" ":"";switch(e){case 0:return"•"+s;case 1:return"◦"+s;case 2:return"◾"+s;case 5:var o=Qn(A,48,57,!0,r);return o.length<4?"0"+o:o;case 4:return cn(A,"〇一二三四五六七八九",B);case 6:return sn(A,1,3999,wn,3,r).toLowerCase();case 7:return sn(A,1,3999,wn,3,r);case 8:return Qn(A,945,969,!1,r);case 9:return Qn(A,97,122,!1,r);case 10:return Qn(A,65,90,!1,r);case 11:return Qn(A,1632,1641,!0,r);case 12:case 49:return sn(A,1,9999,Un,3,r);case 35:return sn(A,1,9999,Un,3,r).toLowerCase();case 13:return Qn(A,2534,2543,!0,r);case 14:case 30:return Qn(A,6112,6121,!0,r);case 15:return cn(A,"子丑寅卯辰巳午未申酉戌亥",B);case 16:return cn(A,"甲乙丙丁戊己庚辛壬癸",B);case 17:case 48:return an(A,"零一二三四五六七八九","十百千萬","負",B,14);case 47:return an(A,"零壹貳參肆伍陸柒捌玖","拾佰仟萬","負",B,15);case 42:return an(A,"零一二三四五六七八九","十百千萬","负",B,14);case 41:return an(A,"零壹贰叁肆伍陆柒捌玖","拾佰仟萬","负",B,15);case 26:return an(A,"〇一二三四五六七八九","十百千万","マイナス",B,0);case 25:return an(A,"零壱弐参四伍六七八九","拾百千万","マイナス",B,7);case 31:return an(A,"영일이삼사오육칠팔구","십백천만",un,n,7);case 33:return an(A,"零一二三四五六七八九","十百千萬",un,n,0);case 32:return an(A,"零壹貳參四五六七八九","拾百千",un,n,7);case 18:return Qn(A,2406,2415,!0,r);case 20:return sn(A,1,19999,Cn,3,r);case 21:return Qn(A,2790,2799,!0,r);case 22:return Qn(A,2662,2671,!0,r);case 22:return sn(A,1,10999,ln,3,r);case 23:return cn(A,"あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわゐゑをん");case 24:return cn(A,"いろはにほへとちりぬるをわかよたれそつねならむうゐのおくやまけふこえてあさきゆめみしゑひもせす");case 27:return Qn(A,3302,3311,!0,r);case 28:return cn(A,"アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヰヱヲン",B);case 29:return cn(A,"イロハニホヘトチリヌルヲワカヨタレソツネナラムウヰノオクヤマケフコエテアサキユメミシヱヒモセス",B);case 34:return Qn(A,3792,3801,!0,r);case 37:return Qn(A,6160,6169,!0,r);case 38:return Qn(A,4160,4169,!0,r);case 39:return Qn(A,2918,2927,!0,r);case 40:return Qn(A,1776,1785,!0,r);case 43:return Qn(A,3046,3055,!0,r);case 44:return Qn(A,3174,3183,!0,r);case 45:return Qn(A,3664,3673,!0,r);case 46:return Qn(A,3872,3881,!0,r);default:return Qn(A,48,57,!0,r)}},hn="data-html2canvas-ignore",dn=(fn.prototype.toIFrame=function(A,r){var e=this,B=pn(A,r);if(!B.contentWindow)return Promise.reject("Unable to find iframe window");var t=A.defaultView.pageXOffset,n=A.defaultView.pageYOffset,s=B.contentWindow,o=s.document,A=In(B).then(function(){return a(e,void 0,void 0,function(){var e,t;return H(this,function(A){switch(A.label){case 0:return this.scrolledElements.forEach(bn),s&&(s.scrollTo(r.left,r.top),!/(iPad|iPhone|iPod)/g.test(navigator.userAgent)||s.scrollY===r.top&&s.scrollX===r.left||(this.context.logger.warn("Unable to restore scroll position for cloned document"),this.context.windowBounds=this.context.windowBounds.add(s.scrollX-r.left,s.scrollY-r.top,0,0))),e=this.options.onclone,void 0===(t=this.clonedReferenceElement)?[2,Promise.reject("Error finding the "+this.referenceElement.nodeName+" in the cloned document")]:o.fonts&&o.fonts.ready?[4,o.fonts.ready]:[3,2];case 1:A.sent(),A.label=2;case 2:return/(AppleWebKit)/g.test(navigator.userAgent)?[4,En(o)]:[3,4];case 3:A.sent(),A.label=4;case 4:return"function"==typeof e?[2,Promise.resolve().then(function(){return e(o,t)}).then(function(){return B})]:[2,B]}})})});return o.open(),o.write(mn(document.doctype)+"<html></html>"),Ln(this.referenceElement.ownerDocument,t,n),o.replaceChild(o.adoptNode(this.documentElement),o.documentElement),o.close(),A},fn.prototype.createElementClone=function(A){if(Cr(A,2),zB(A))return this.createCanvasClone(A);if(MB(A))return this.createVideoClone(A);if(SB(A))return this.createStyleClone(A);var e=A.cloneNode(!1);return $B(e)&&($B(A)&&A.currentSrc&&A.currentSrc!==A.src&&(e.src=A.currentSrc,e.srcset=""),"lazy"===e.loading&&(e.loading="eager")),TB(e)?this.createCustomElementClone(e):e},fn.prototype.createCustomElementClone=function(A){var e=document.createElement("html2canvascustomelement");return Kn(A.style,e),e},fn.prototype.createStyleClone=function(A){try{var e=A.sheet;if(e&&e.cssRules){var t=[].slice.call(e.cssRules,0).reduce(function(A,e){return e&&"string"==typeof e.cssText?A+e.cssText:A},""),r=A.cloneNode(!1);return r.textContent=t,r}}catch(A){if(this.context.logger.error("Unable to access cssRules property",A),"SecurityError"!==A.name)throw A}return A.cloneNode(!1)},fn.prototype.createCanvasClone=function(e){var A;if(this.options.inlineImages&&e.ownerDocument){var t=e.ownerDocument.createElement("img");try{return t.src=e.toDataURL(),t}catch(A){this.context.logger.info("Unable to inline canvas contents, canvas is tainted",e)}}t=e.cloneNode(!1);try{t.width=e.width,t.height=e.height;var r,B,n=e.getContext("2d"),s=t.getContext("2d");return s&&(!this.options.allowTaint&&n?s.putImageData(n.getImageData(0,0,e.width,e.height),0,0):(!(r=null!==(A=e.getContext("webgl2"))&&void 0!==A?A:e.getContext("webgl"))||!1===(null==(B=r.getContextAttributes())?void 0:B.preserveDrawingBuffer)&&this.context.logger.warn("Unable to clone WebGL context as it has preserveDrawingBuffer=false",e),s.drawImage(e,0,0))),t}catch(A){this.context.logger.info("Unable to clone canvas as it is tainted",e)}return t},fn.prototype.createVideoClone=function(e){var A=e.ownerDocument.createElement("canvas");A.width=e.offsetWidth,A.height=e.offsetHeight;var t=A.getContext("2d");try{return t&&(t.drawImage(e,0,0,A.width,A.height),this.options.allowTaint||t.getImageData(0,0,A.width,A.height)),A}catch(A){this.context.logger.info("Unable to clone video as it is tainted",e)}A=e.ownerDocument.createElement("canvas");return A.width=e.offsetWidth,A.height=e.offsetHeight,A},fn.prototype.appendChildNode=function(A,e,t){XB(e)&&("SCRIPT"===e.tagName||e.hasAttribute(hn)||"function"==typeof this.options.ignoreElements&&this.options.ignoreElements(e))||this.options.copyStyles&&XB(e)&&SB(e)||A.appendChild(this.cloneNode(e,t))},fn.prototype.cloneChildNodes=function(A,e,t){for(var r,B=this,n=(A.shadowRoot||A).firstChild;n;n=n.nextSibling)XB(n)&&rn(n)&&"function"==typeof n.assignedNodes?(r=n.assignedNodes()).length&&r.forEach(function(A){return B.appendChildNode(e,A,t)}):this.appendChildNode(e,n,t)},fn.prototype.cloneNode=function(A,e){if(PB(A))return document.createTextNode(A.data);if(!A.ownerDocument)return A.cloneNode(!1);var t=A.ownerDocument.defaultView;if(t&&XB(A)&&(JB(A)||YB(A))){var r=this.createElementClone(A);r.style.transitionProperty="none";var B=t.getComputedStyle(A),n=t.getComputedStyle(A,":before"),s=t.getComputedStyle(A,":after");this.referenceElement===A&&JB(r)&&(this.clonedReferenceElement=r),jB(r)&&Mn(r);t=this.counters.parse(new Ur(this.context,B)),n=this.resolvePseudoContent(A,r,n,gn.BEFORE);TB(A)&&(e=!0),MB(A)||this.cloneChildNodes(A,r,e),n&&r.insertBefore(n,r.firstChild);s=this.resolvePseudoContent(A,r,s,gn.AFTER);return s&&r.appendChild(s),this.counters.pop(t),(B&&(this.options.copyStyles||YB(A))&&!An(A)||e)&&Kn(B,r),0===A.scrollTop&&0===A.scrollLeft||this.scrolledElements.push([r,A.scrollLeft,A.scrollTop]),(en(A)||tn(A))&&(en(r)||tn(r))&&(r.value=A.value),r}return A.cloneNode(!1)},fn.prototype.resolvePseudoContent=function(o,A,e,t){var i=this;if(e){var r=e.content,Q=A.ownerDocument;if(Q&&r&&"none"!==r&&"-moz-alt-content"!==r&&"none"!==e.display){this.counters.parse(new Ur(this.context,e));var c=new wr(this.context,e),a=Q.createElement("html2canvaspseudoelement");Kn(e,a),c.content.forEach(function(A){if(0===A.type)a.appendChild(Q.createTextNode(A.value));else if(22===A.type){var e=Q.createElement("img");e.src=A.value,e.style.opacity="1",a.appendChild(e)}else if(18===A.type){var t,r,B,n,s;"attr"===A.name?(e=A.values.filter(_A)).length&&a.appendChild(Q.createTextNode(o.getAttribute(e[0].value)||"")):"counter"===A.name?(B=(r=A.values.filter($A))[0],r=r[1],B&&_A(B)&&(t=i.counters.getCounterValue(B.value),s=r&&_A(r)?pt.parse(i.context,r.value):3,a.appendChild(Q.createTextNode(Fn(t,s,!1))))):"counters"===A.name&&(B=(t=A.values.filter($A))[0],s=t[1],r=t[2],B&&_A(B)&&(B=i.counters.getCounterValues(B.value),n=r&&_A(r)?pt.parse(i.context,r.value):3,s=s&&0===s.type?s.value:"",s=B.map(function(A){return Fn(A,n,!1)}).join(s),a.appendChild(Q.createTextNode(s))))}else if(20===A.type)switch(A.value){case"open-quote":a.appendChild(Q.createTextNode(Xt(c.quotes,i.quoteDepth++,!0)));break;case"close-quote":a.appendChild(Q.createTextNode(Xt(c.quotes,--i.quoteDepth,!1)));break;default:a.appendChild(Q.createTextNode(A.value))}}),a.className=Dn+" "+vn;t=t===gn.BEFORE?" "+Dn:" "+vn;return YB(A)?A.className.baseValue+=t:A.className+=t,a}}},fn.destroy=function(A){return!!A.parentNode&&(A.parentNode.removeChild(A),!0)},fn);function fn(A,e,t){if(this.context=A,this.options=t,this.scrolledElements=[],this.referenceElement=e,this.counters=new Bn,this.quoteDepth=0,!e.ownerDocument)throw new Error("Cloned element does not have an owner document");this.documentElement=this.cloneNode(e.ownerDocument.documentElement,!1)}(he=gn=gn||{})[he.BEFORE=0]="BEFORE",he[he.AFTER=1]="AFTER";function Hn(e){return new Promise(function(A){!e.complete&&e.src?(e.onload=A,e.onerror=A):A()})}var pn=function(A,e){var t=A.createElement("iframe");return t.className="html2canvas-container",t.style.visibility="hidden",t.style.position="fixed",t.style.left="-10000px",t.style.top="0px",t.style.border="0",t.width=e.width.toString(),t.height=e.height.toString(),t.scrolling="no",t.setAttribute(hn,"true"),A.body.appendChild(t),t},En=function(A){return Promise.all([].slice.call(A.images,0).map(Hn))},In=function(B){return new Promise(function(e,A){var t=B.contentWindow;if(!t)return A("No window assigned for iframe");var r=t.document;t.onload=B.onload=function(){t.onload=B.onload=null;var A=setInterval(function(){0<r.body.childNodes.length&&"complete"===r.readyState&&(clearInterval(A),e(B))},50)}})},yn=["all","d","content"],Kn=function(A,e){for(var t=A.length-1;0<=t;t--){var r=A.item(t);-1===yn.indexOf(r)&&e.style.setProperty(r,A.getPropertyValue(r))}return e},mn=function(A){var e="";return A&&(e+="<!DOCTYPE ",A.name&&(e+=A.name),A.internalSubset&&(e+=A.internalSubset),A.publicId&&(e+='"'+A.publicId+'"'),A.systemId&&(e+='"'+A.systemId+'"'),e+=">"),e},Ln=function(A,e,t){A&&A.defaultView&&(e!==A.defaultView.pageXOffset||t!==A.defaultView.pageYOffset)&&A.defaultView.scrollTo(e,t)},bn=function(A){var e=A[0],t=A[1],A=A[2];e.scrollLeft=t,e.scrollTop=A},Dn="___html2canvas___pseudoelement_before",vn="___html2canvas___pseudoelement_after",xn='{\n    content: "" !important;\n    display: none !important;\n}',Mn=function(A){Sn(A,"."+Dn+":before"+xn+"\n         ."+vn+":after"+xn)},Sn=function(A,e){var t=A.ownerDocument;t&&((t=t.createElement("style")).textContent=e,A.appendChild(t))},Tn=(Gn.getOrigin=function(A){var e=Gn._link;return e?(e.href=A,e.href=e.href,e.protocol+e.hostname+e.port):"about:blank"},Gn.isSameOrigin=function(A){return Gn.getOrigin(A)===Gn._origin},Gn.setContext=function(A){Gn._link=A.document.createElement("a"),Gn._origin=Gn.getOrigin(A.location.href)},Gn._origin="about:blank",Gn);function Gn(){}var On=(Vn.prototype.addImage=function(A){var e=Promise.resolve();return this.has(A)||(Yn(A)||Pn(A))&&(this._cache[A]=this.loadImage(A)).catch(function(){}),e},Vn.prototype.match=function(A){return this._cache[A]},Vn.prototype.loadImage=function(s){return a(this,void 0,void 0,function(){var e,r,t,B,n=this;return H(this,function(A){switch(A.label){case 0:return(e=Tn.isSameOrigin(s),r=!Xn(s)&&!0===this._options.useCORS&&Xr.SUPPORT_CORS_IMAGES&&!e,t=!Xn(s)&&!e&&!Yn(s)&&"string"==typeof this._options.proxy&&Xr.SUPPORT_CORS_XHR&&!r,e||!1!==this._options.allowTaint||Xn(s)||Yn(s)||t||r)?(B=s,t?[4,this.proxy(B)]:[3,2]):[2];case 1:B=A.sent(),A.label=2;case 2:return this.context.logger.debug("Added image "+s.substring(0,256)),[4,new Promise(function(A,e){var t=new Image;t.onload=function(){return A(t)},t.onerror=e,(Jn(B)||r)&&(t.crossOrigin="anonymous"),t.src=B,!0===t.complete&&setTimeout(function(){return A(t)},500),0<n._options.imageTimeout&&setTimeout(function(){return e("Timed out ("+n._options.imageTimeout+"ms) loading image")},n._options.imageTimeout)})];case 3:return[2,A.sent()]}})})},Vn.prototype.has=function(A){return void 0!==this._cache[A]},Vn.prototype.keys=function(){return Promise.resolve(Object.keys(this._cache))},Vn.prototype.proxy=function(s){var o=this,i=this._options.proxy;if(!i)throw new Error("No proxy defined");var Q=s.substring(0,256);return new Promise(function(e,t){var r=Xr.SUPPORT_RESPONSE_TYPE?"blob":"text",B=new XMLHttpRequest;B.onload=function(){var A;200===B.status?"text"==r?e(B.response):((A=new FileReader).addEventListener("load",function(){return e(A.result)},!1),A.addEventListener("error",function(A){return t(A)},!1),A.readAsDataURL(B.response)):t("Failed to proxy resource "+Q+" with status code "+B.status)},B.onerror=t;var A,n=-1<i.indexOf("?")?"&":"?";B.open("GET",i+n+"url="+encodeURIComponent(s)+"&responseType="+r),"text"!=r&&B instanceof XMLHttpRequest&&(B.responseType=r),o._options.imageTimeout&&(A=o._options.imageTimeout,B.timeout=A,B.ontimeout=function(){return t("Timed out ("+A+"ms) proxying "+Q)}),B.send()})},Vn);function Vn(A,e){this.context=A,this._options=e,this._cache={}}var kn=/^data:image\/svg\+xml/i,Rn=/^data:image\/.*;base64,/i,Nn=/^data:image\/.*/i,Pn=function(A){return Xr.SUPPORT_SVG_DRAWING||!Wn(A)},Xn=function(A){return Nn.test(A)},Jn=function(A){return Rn.test(A)},Yn=function(A){return"blob"===A.substr(0,4)},Wn=function(A){return"svg"===A.substr(-3).toLowerCase()||kn.test(A)},Zn=(_n.prototype.add=function(A,e){return new _n(this.x+A,this.y+e)},_n);function _n(A,e){this.type=0,this.x=A,this.y=e}function qn(A,e,t){return new Zn(A.x+(e.x-A.x)*t,A.y+(e.y-A.y)*t)}var jn=(zn.prototype.subdivide=function(A,e){var t=qn(this.start,this.startControl,A),r=qn(this.startControl,this.endControl,A),B=qn(this.endControl,this.end,A),n=qn(t,r,A),r=qn(r,B,A),A=qn(n,r,A);return e?new zn(this.start,t,n,A):new zn(A,r,B,this.end)},zn.prototype.add=function(A,e){return new zn(this.start.add(A,e),this.startControl.add(A,e),this.endControl.add(A,e),this.end.add(A,e))},zn.prototype.reverse=function(){return new zn(this.end,this.endControl,this.startControl,this.start)},zn);function zn(A,e,t,r){this.type=1,this.start=A,this.startControl=e,this.endControl=t,this.end=r}function $n(A){return 1===A.type}var As,es=function(A){var e=A.styles,t=A.bounds,r=(C=Be(e.borderTopLeftRadius,t.width,t.height))[0],B=C[1],n=(u=Be(e.borderTopRightRadius,t.width,t.height))[0],s=u[1],o=(F=Be(e.borderBottomRightRadius,t.width,t.height))[0],i=F[1],Q=(h=Be(e.borderBottomLeftRadius,t.width,t.height))[0],c=h[1];(d=[]).push((r+n)/t.width),d.push((Q+o)/t.width),d.push((B+c)/t.height),d.push((s+i)/t.height),1<(f=Math.max.apply(Math,d))&&(r/=f,B/=f,n/=f,s/=f,o/=f,i/=f,Q/=f,c/=f);var a=t.width-n,g=t.height-i,w=t.width-o,U=t.height-c,l=e.borderTopWidth,C=e.borderRightWidth,u=e.borderBottomWidth,F=e.borderLeftWidth,h=Ue(e.paddingTop,A.bounds.width),d=Ue(e.paddingRight,A.bounds.width),f=Ue(e.paddingBottom,A.bounds.width),A=Ue(e.paddingLeft,A.bounds.width);this.topLeftBorderDoubleOuterBox=0<r||0<B?ss(t.left+F/3,t.top+l/3,r-F/3,B-l/3,As.TOP_LEFT):new Zn(t.left+F/3,t.top+l/3),this.topRightBorderDoubleOuterBox=0<r||0<B?ss(t.left+a,t.top+l/3,n-C/3,s-l/3,As.TOP_RIGHT):new Zn(t.left+t.width-C/3,t.top+l/3),this.bottomRightBorderDoubleOuterBox=0<o||0<i?ss(t.left+w,t.top+g,o-C/3,i-u/3,As.BOTTOM_RIGHT):new Zn(t.left+t.width-C/3,t.top+t.height-u/3),this.bottomLeftBorderDoubleOuterBox=0<Q||0<c?ss(t.left+F/3,t.top+U,Q-F/3,c-u/3,As.BOTTOM_LEFT):new Zn(t.left+F/3,t.top+t.height-u/3),this.topLeftBorderDoubleInnerBox=0<r||0<B?ss(t.left+2*F/3,t.top+2*l/3,r-2*F/3,B-2*l/3,As.TOP_LEFT):new Zn(t.left+2*F/3,t.top+2*l/3),this.topRightBorderDoubleInnerBox=0<r||0<B?ss(t.left+a,t.top+2*l/3,n-2*C/3,s-2*l/3,As.TOP_RIGHT):new Zn(t.left+t.width-2*C/3,t.top+2*l/3),this.bottomRightBorderDoubleInnerBox=0<o||0<i?ss(t.left+w,t.top+g,o-2*C/3,i-2*u/3,As.BOTTOM_RIGHT):new Zn(t.left+t.width-2*C/3,t.top+t.height-2*u/3),this.bottomLeftBorderDoubleInnerBox=0<Q||0<c?ss(t.left+2*F/3,t.top+U,Q-2*F/3,c-2*u/3,As.BOTTOM_LEFT):new Zn(t.left+2*F/3,t.top+t.height-2*u/3),this.topLeftBorderStroke=0<r||0<B?ss(t.left+F/2,t.top+l/2,r-F/2,B-l/2,As.TOP_LEFT):new Zn(t.left+F/2,t.top+l/2),this.topRightBorderStroke=0<r||0<B?ss(t.left+a,t.top+l/2,n-C/2,s-l/2,As.TOP_RIGHT):new Zn(t.left+t.width-C/2,t.top+l/2),this.bottomRightBorderStroke=0<o||0<i?ss(t.left+w,t.top+g,o-C/2,i-u/2,As.BOTTOM_RIGHT):new Zn(t.left+t.width-C/2,t.top+t.height-u/2),this.bottomLeftBorderStroke=0<Q||0<c?ss(t.left+F/2,t.top+U,Q-F/2,c-u/2,As.BOTTOM_LEFT):new Zn(t.left+F/2,t.top+t.height-u/2),this.topLeftBorderBox=0<r||0<B?ss(t.left,t.top,r,B,As.TOP_LEFT):new Zn(t.left,t.top),this.topRightBorderBox=0<n||0<s?ss(t.left+a,t.top,n,s,As.TOP_RIGHT):new Zn(t.left+t.width,t.top),this.bottomRightBorderBox=0<o||0<i?ss(t.left+w,t.top+g,o,i,As.BOTTOM_RIGHT):new Zn(t.left+t.width,t.top+t.height),this.bottomLeftBorderBox=0<Q||0<c?ss(t.left,t.top+U,Q,c,As.BOTTOM_LEFT):new Zn(t.left,t.top+t.height),this.topLeftPaddingBox=0<r||0<B?ss(t.left+F,t.top+l,Math.max(0,r-F),Math.max(0,B-l),As.TOP_LEFT):new Zn(t.left+F,t.top+l),this.topRightPaddingBox=0<n||0<s?ss(t.left+Math.min(a,t.width-C),t.top+l,a>t.width+C?0:Math.max(0,n-C),Math.max(0,s-l),As.TOP_RIGHT):new Zn(t.left+t.width-C,t.top+l),this.bottomRightPaddingBox=0<o||0<i?ss(t.left+Math.min(w,t.width-F),t.top+Math.min(g,t.height-u),Math.max(0,o-C),Math.max(0,i-u),As.BOTTOM_RIGHT):new Zn(t.left+t.width-C,t.top+t.height-u),this.bottomLeftPaddingBox=0<Q||0<c?ss(t.left+F,t.top+Math.min(U,t.height-u),Math.max(0,Q-F),Math.max(0,c-u),As.BOTTOM_LEFT):new Zn(t.left+F,t.top+t.height-u),this.topLeftContentBox=0<r||0<B?ss(t.left+F+A,t.top+l+h,Math.max(0,r-(F+A)),Math.max(0,B-(l+h)),As.TOP_LEFT):new Zn(t.left+F+A,t.top+l+h),this.topRightContentBox=0<n||0<s?ss(t.left+Math.min(a,t.width+F+A),t.top+l+h,a>t.width+F+A?0:n-F+A,s-(l+h),As.TOP_RIGHT):new Zn(t.left+t.width-(C+d),t.top+l+h),this.bottomRightContentBox=0<o||0<i?ss(t.left+Math.min(w,t.width-(F+A)),t.top+Math.min(g,t.height+l+h),Math.max(0,o-(C+d)),i-(u+f),As.BOTTOM_RIGHT):new Zn(t.left+t.width-(C+d),t.top+t.height-(u+f)),this.bottomLeftContentBox=0<Q||0<c?ss(t.left+F+A,t.top+U,Math.max(0,Q-(F+A)),c-(u+f),As.BOTTOM_LEFT):new Zn(t.left+F+A,t.top+t.height-(u+f))};(he=As=As||{})[he.TOP_LEFT=0]="TOP_LEFT",he[he.TOP_RIGHT=1]="TOP_RIGHT",he[he.BOTTOM_RIGHT=2]="BOTTOM_RIGHT",he[he.BOTTOM_LEFT=3]="BOTTOM_LEFT";function ts(A){return[A.topLeftBorderBox,A.topRightBorderBox,A.bottomRightBorderBox,A.bottomLeftBorderBox]}function rs(A){return[A.topLeftPaddingBox,A.topRightPaddingBox,A.bottomRightPaddingBox,A.bottomLeftPaddingBox]}function Bs(A){return 1===A.type}function ns(A,t){return A.length===t.length&&A.some(function(A,e){return A===t[e]})}var ss=function(A,e,t,r,B){var n=(Math.sqrt(2)-1)/3*4,s=t*n,o=r*n,i=A+t,Q=e+r;switch(B){case As.TOP_LEFT:return new jn(new Zn(A,Q),new Zn(A,Q-o),new Zn(i-s,e),new Zn(i,e));case As.TOP_RIGHT:return new jn(new Zn(A,e),new Zn(A+s,e),new Zn(i,Q-o),new Zn(i,Q));case As.BOTTOM_RIGHT:return new jn(new Zn(i,e),new Zn(i,e+o),new Zn(A+s,Q),new Zn(A,Q));default:As.BOTTOM_LEFT;return new jn(new Zn(i,Q),new Zn(i-s,Q),new Zn(A,e+o),new Zn(A,e))}},os=function(A,e,t){this.offsetX=A,this.offsetY=e,this.matrix=t,this.type=0,this.target=6},is=function(A,e){this.path=A,this.target=e,this.type=1},Qs=function(A){this.opacity=A,this.type=2,this.target=6},cs=function(A){this.element=A,this.inlineLevel=[],this.nonInlineLevel=[],this.negativeZIndex=[],this.zeroOrAutoZIndexOrTransformedOrOpacity=[],this.positiveZIndex=[],this.nonPositionedFloats=[],this.nonPositionedInlineLevel=[]},as=(gs.prototype.getEffects=function(e){for(var A=-1===[2,3].indexOf(this.container.styles.position),t=this.parent,r=this.effects.slice(0);t;){var B,n,s=t.effects.filter(function(A){return!Bs(A)});A||0!==t.container.styles.position||!t.parent?(r.unshift.apply(r,s),A=-1===[2,3].indexOf(t.container.styles.position),0!==t.container.styles.overflowX&&(B=ts(t.curves),n=rs(t.curves),ns(B,n)||r.unshift(new is(n,6)))):r.unshift.apply(r,s),t=t.parent}return r.filter(function(A){return Pt(A.target,e)})},gs);function gs(A,e){var t,r;this.container=A,this.parent=e,this.effects=[],this.curves=new es(this.container),this.container.styles.opacity<1&&this.effects.push(new Qs(this.container.styles.opacity)),null!==this.container.styles.transform&&(e=this.container.bounds.left+this.container.styles.transformOrigin[0].number,t=this.container.bounds.top+this.container.styles.transformOrigin[1].number,r=this.container.styles.transform,this.effects.push(new os(e,t,r))),0!==this.container.styles.overflowX&&(t=ts(this.curves),r=rs(this.curves),ns(t,r)?this.effects.push(new is(t,6)):(this.effects.push(new is(t,2)),this.effects.push(new is(r,4))))}function ws(A,e){switch(e){case 0:return Hs(A.topLeftBorderBox,A.topLeftPaddingBox,A.topRightBorderBox,A.topRightPaddingBox);case 1:return Hs(A.topRightBorderBox,A.topRightPaddingBox,A.bottomRightBorderBox,A.bottomRightPaddingBox);case 2:return Hs(A.bottomRightBorderBox,A.bottomRightPaddingBox,A.bottomLeftBorderBox,A.bottomLeftPaddingBox);default:return Hs(A.bottomLeftBorderBox,A.bottomLeftPaddingBox,A.topLeftBorderBox,A.topLeftPaddingBox)}}function Us(A){var e=A.bounds,A=A.styles;return e.add(A.borderLeftWidth,A.borderTopWidth,-(A.borderRightWidth+A.borderLeftWidth),-(A.borderTopWidth+A.borderBottomWidth))}function ls(A){var e=A.styles,t=A.bounds,r=Ue(e.paddingLeft,t.width),B=Ue(e.paddingRight,t.width),n=Ue(e.paddingTop,t.width),A=Ue(e.paddingBottom,t.width);return t.add(r+e.borderLeftWidth,n+e.borderTopWidth,-(e.borderRightWidth+e.borderLeftWidth+r+B),-(e.borderTopWidth+e.borderBottomWidth+n+A))}function Cs(A,e,t){var r=(B=Es(A.styles.backgroundOrigin,e),n=A,0===B?n.bounds:(2===B?ls:Us)(n)),B=(s=Es(A.styles.backgroundClip,e),o=A,0===s?o.bounds:(2===s?ls:Us)(o)),n=ps(Es(A.styles.backgroundSize,e),t,r),s=n[0],o=n[1],t=Be(Es(A.styles.backgroundPosition,e),r.width-s,r.height-o);return[Is(Es(A.styles.backgroundRepeat,e),t,n,r,B),Math.round(r.left+t[0]),Math.round(r.top+t[1]),s,o]}function us(A){return _A(A)&&A.value===Ve.AUTO}function Fs(A){return"number"==typeof A}var hs=function(Q,c,a,g){Q.container.elements.forEach(function(A){var e=Pt(A.flags,4),t=Pt(A.flags,2),r=new as(A,Q);Pt(A.styles.display,2048)&&g.push(r);var B,n,s,o,i=Pt(A.flags,8)?[]:g;e||t?(B=e||A.styles.isPositioned()?a:c,t=new cs(r),A.styles.isPositioned()||A.styles.opacity<1||A.styles.isTransformed()?(n=A.styles.zIndex.order)<0?(s=0,B.negativeZIndex.some(function(A,e){return n>A.element.container.styles.zIndex.order?(s=e,!1):0<s}),B.negativeZIndex.splice(s,0,t)):0<n?(o=0,B.positiveZIndex.some(function(A,e){return n>=A.element.container.styles.zIndex.order?(o=e+1,!1):0<o}),B.positiveZIndex.splice(o,0,t)):B.zeroOrAutoZIndexOrTransformedOrOpacity.push(t):(A.styles.isFloating()?B.nonPositionedFloats:B.nonPositionedInlineLevel).push(t),hs(r,t,e?t:a,i)):((A.styles.isInlineLevel()?c.inlineLevel:c.nonInlineLevel).push(r),hs(r,c,a,i)),Pt(A.flags,8)&&ds(A,i)})},ds=function(A,e){for(var t=A instanceof UB?A.start:1,r=A instanceof UB&&A.reversed,B=0;B<e.length;B++){var n=e[B];n.container instanceof aB&&"number"==typeof n.container.value&&0!==n.container.value&&(t=n.container.value),n.listValue=Fn(t,n.container.styles.listStyleType,!0),t+=r?-1:1}},fs=function(A,e){var t=[];return $n(A)?t.push(A.subdivide(.5,!1)):t.push(A),$n(e)?t.push(e.subdivide(.5,!0)):t.push(e),t},Hs=function(A,e,t,r){var B=[];return $n(A)?B.push(A.subdivide(.5,!1)):B.push(A),$n(t)?B.push(t.subdivide(.5,!0)):B.push(t),$n(r)?B.push(r.subdivide(.5,!0).reverse()):B.push(r),$n(e)?B.push(e.subdivide(.5,!1).reverse()):B.push(e),B},ps=function(A,e,t){var r=e[0],B=e[1],n=e[2],s=A[0],o=A[1];if(!s)return[0,0];if(te(s)&&o&&te(o))return[Ue(s,t.width),Ue(o,t.height)];var i=Fs(n);if(_A(s)&&(s.value===Ve.CONTAIN||s.value===Ve.COVER))return Fs(n)?t.width/t.height<n!=(s.value===Ve.COVER)?[t.width,t.width/n]:[t.height*n,t.height]:[t.width,t.height];var Q=Fs(r),e=Fs(B),A=Q||e;if(us(s)&&(!o||us(o)))return Q&&e?[r,B]:i||A?A&&i?[Q?r:B*n,e?B:r/n]:[Q?r:t.width,e?B:t.height]:[t.width,t.height];if(i){var c=0,a=0;return te(s)?c=Ue(s,t.width):te(o)&&(a=Ue(o,t.height)),us(s)?c=a*n:o&&!us(o)||(a=c/n),[c,a]}c=null,a=null;if(te(s)?c=Ue(s,t.width):o&&te(o)&&(a=Ue(o,t.height)),null!==(c=null!==(a=null!==c&&(!o||us(o))?Q&&e?c/r*B:t.height:a)&&us(s)?Q&&e?a/B*r:t.width:c)&&null!==a)return[c,a];throw new Error("Unable to calculate background-size for element")},Es=function(A,e){e=A[e];return void 0===e?A[0]:e},Is=function(A,e,t,r,B){var n=e[0],s=e[1],o=t[0],i=t[1];switch(A){case 2:return[new Zn(Math.round(r.left),Math.round(r.top+s)),new Zn(Math.round(r.left+r.width),Math.round(r.top+s)),new Zn(Math.round(r.left+r.width),Math.round(i+r.top+s)),new Zn(Math.round(r.left),Math.round(i+r.top+s))];case 3:return[new Zn(Math.round(r.left+n),Math.round(r.top)),new Zn(Math.round(r.left+n+o),Math.round(r.top)),new Zn(Math.round(r.left+n+o),Math.round(r.height+r.top)),new Zn(Math.round(r.left+n),Math.round(r.height+r.top))];case 1:return[new Zn(Math.round(r.left+n),Math.round(r.top+s)),new Zn(Math.round(r.left+n+o),Math.round(r.top+s)),new Zn(Math.round(r.left+n+o),Math.round(r.top+s+i)),new Zn(Math.round(r.left+n),Math.round(r.top+s+i))];default:return[new Zn(Math.round(B.left),Math.round(B.top)),new Zn(Math.round(B.left+B.width),Math.round(B.top)),new Zn(Math.round(B.left+B.width),Math.round(B.height+B.top)),new Zn(Math.round(B.left),Math.round(B.height+B.top))]}},ys="Hidden Text",Ks=(ms.prototype.parseMetrics=function(A,e){var t=this._document.createElement("div"),r=this._document.createElement("img"),B=this._document.createElement("span"),n=this._document.body;t.style.visibility="hidden",t.style.fontFamily=A,t.style.fontSize=e,t.style.margin="0",t.style.padding="0",t.style.whiteSpace="nowrap",n.appendChild(t),r.src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7",r.width=1,r.height=1,r.style.margin="0",r.style.padding="0",r.style.verticalAlign="baseline",B.style.fontFamily=A,B.style.fontSize=e,B.style.margin="0",B.style.padding="0",B.appendChild(this._document.createTextNode(ys)),t.appendChild(B),t.appendChild(r);e=r.offsetTop-B.offsetTop+2;t.removeChild(B),t.appendChild(this._document.createTextNode(ys)),t.style.lineHeight="normal",r.style.verticalAlign="super";r=r.offsetTop-t.offsetTop+2;return n.removeChild(t),{baseline:e,middle:r}},ms.prototype.getMetrics=function(A,e){var t=A+" "+e;return void 0===this._data[t]&&(this._data[t]=this.parseMetrics(A,e)),this._data[t]},ms);function ms(A){this._data={},this._document=A}var Ls,he=function(A,e){this.context=A,this.options=e},bs=(A(Ds,Ls=he),Ds.prototype.applyEffects=function(A){for(var e=this;this._activeEffects.length;)this.popEffect();A.forEach(function(A){return e.applyEffect(A)})},Ds.prototype.applyEffect=function(A){this.ctx.save(),2===A.type&&(this.ctx.globalAlpha=A.opacity),0===A.type&&(this.ctx.translate(A.offsetX,A.offsetY),this.ctx.transform(A.matrix[0],A.matrix[1],A.matrix[2],A.matrix[3],A.matrix[4],A.matrix[5]),this.ctx.translate(-A.offsetX,-A.offsetY)),Bs(A)&&(this.path(A.path),this.ctx.clip()),this._activeEffects.push(A)},Ds.prototype.popEffect=function(){this._activeEffects.pop(),this.ctx.restore()},Ds.prototype.renderStack=function(e){return a(this,void 0,void 0,function(){return H(this,function(A){switch(A.label){case 0:return e.element.container.styles.isVisible()?[4,this.renderStackContent(e)]:[3,2];case 1:A.sent(),A.label=2;case 2:return[2]}})})},Ds.prototype.renderNode=function(e){return a(this,void 0,void 0,function(){return H(this,function(A){switch(A.label){case 0:return Pt(e.container.flags,16),e.container.styles.isVisible()?[4,this.renderNodeBackgroundAndBorders(e)]:[3,3];case 1:return A.sent(),[4,this.renderNodeContent(e)];case 2:A.sent(),A.label=3;case 3:return[2]}})})},Ds.prototype.renderTextWithLetterSpacing=function(t,A,r){var B=this;0===A?this.ctx.fillText(t.text,t.bounds.left,t.bounds.top+r):Zr(t.text).reduce(function(A,e){return B.ctx.fillText(e,A,t.bounds.top+r),A+B.ctx.measureText(e).width},t.bounds.left)},Ds.prototype.createFontStyle=function(A){var e=A.fontVariant.filter(function(A){return"normal"===A||"small-caps"===A}).join(""),t=Gs(A.fontFamily).join(", "),r=WA(A.fontSize)?""+A.fontSize.number+A.fontSize.unit:A.fontSize.number+"px";return[[A.fontStyle,e,A.fontWeight,r,t].join(" "),t,r]},Ds.prototype.renderTextNode=function(i,Q){return a(this,void 0,void 0,function(){var e,t,r,B,n,s,o=this;return H(this,function(A){return r=this.createFontStyle(Q),e=r[0],t=r[1],r=r[2],this.ctx.font=e,this.ctx.direction=1===Q.direction?"rtl":"ltr",this.ctx.textAlign="left",this.ctx.textBaseline="alphabetic",r=this.fontMetrics.getMetrics(t,r),B=r.baseline,n=r.middle,s=Q.paintOrder,i.textBounds.forEach(function(t){s.forEach(function(A){switch(A){case 0:o.ctx.fillStyle=ie(Q.color),o.renderTextWithLetterSpacing(t,Q.letterSpacing,B);var e=Q.textShadow;e.length&&t.text.trim().length&&(e.slice(0).reverse().forEach(function(A){o.ctx.shadowColor=ie(A.color),o.ctx.shadowOffsetX=A.offsetX.number*o.options.scale,o.ctx.shadowOffsetY=A.offsetY.number*o.options.scale,o.ctx.shadowBlur=A.blur.number,o.renderTextWithLetterSpacing(t,Q.letterSpacing,B)}),o.ctx.shadowColor="",o.ctx.shadowOffsetX=0,o.ctx.shadowOffsetY=0,o.ctx.shadowBlur=0),Q.textDecorationLine.length&&(o.ctx.fillStyle=ie(Q.textDecorationColor||Q.color),Q.textDecorationLine.forEach(function(A){switch(A){case 1:o.ctx.fillRect(t.bounds.left,Math.round(t.bounds.top+B),t.bounds.width,1);break;case 2:o.ctx.fillRect(t.bounds.left,Math.round(t.bounds.top),t.bounds.width,1);break;case 3:o.ctx.fillRect(t.bounds.left,Math.ceil(t.bounds.top+n),t.bounds.width,1)}}));break;case 1:Q.webkitTextStrokeWidth&&t.text.trim().length&&(o.ctx.strokeStyle=ie(Q.webkitTextStrokeColor),o.ctx.lineWidth=Q.webkitTextStrokeWidth,o.ctx.lineJoin=window.chrome?"miter":"round",o.ctx.strokeText(t.text,t.bounds.left,t.bounds.top+B)),o.ctx.strokeStyle="",o.ctx.lineWidth=0,o.ctx.lineJoin="miter"}})}),[2]})})},Ds.prototype.renderReplacedElement=function(A,e,t){var r;t&&0<A.intrinsicWidth&&0<A.intrinsicHeight&&(r=ls(A),e=rs(e),this.path(e),this.ctx.save(),this.ctx.clip(),this.ctx.drawImage(t,0,0,A.intrinsicWidth,A.intrinsicHeight,r.left,r.top,r.width,r.height),this.ctx.restore())},Ds.prototype.renderNodeContent=function(w){return a(this,void 0,void 0,function(){var e,t,r,B,n,s,o,i,Q,c,a,g;return H(this,function(A){switch(A.label){case 0:this.applyEffects(w.getEffects(4)),e=w.container,t=w.curves,r=e.styles,B=0,n=e.textNodes,A.label=1;case 1:return B<n.length?(s=n[B],[4,this.renderTextNode(s,r)]):[3,4];case 2:A.sent(),A.label=3;case 3:return B++,[3,1];case 4:if(!(e instanceof tB))return[3,8];A.label=5;case 5:return A.trys.push([5,7,,8]),[4,this.context.cache.match(e.src)];case 6:return Q=A.sent(),this.renderReplacedElement(e,t,Q),[3,8];case 7:return A.sent(),this.context.logger.error("Error loading image "+e.src),[3,8];case 8:if(e instanceof nB&&this.renderReplacedElement(e,t,e.canvas),!(e instanceof iB))return[3,12];A.label=9;case 9:return A.trys.push([9,11,,12]),[4,this.context.cache.match(e.svg)];case 10:return Q=A.sent(),this.renderReplacedElement(e,t,Q),[3,12];case 11:return A.sent(),this.context.logger.error("Error loading svg "+e.svg.substring(0,255)),[3,12];case 12:return e instanceof vB&&e.tree?[4,new Ds(this.context,{scale:this.options.scale,backgroundColor:e.backgroundColor,x:0,y:0,width:e.width,height:e.height}).render(e.tree)]:[3,14];case 13:s=A.sent(),e.width&&e.height&&this.ctx.drawImage(s,0,0,e.width,e.height,e.bounds.left,e.bounds.top,e.bounds.width,e.bounds.height),A.label=14;case 14:if(e instanceof pB&&(i=Math.min(e.bounds.width,e.bounds.height),e.type===hB?e.checked&&(this.ctx.save(),this.path([new Zn(e.bounds.left+.39363*i,e.bounds.top+.79*i),new Zn(e.bounds.left+.16*i,e.bounds.top+.5549*i),new Zn(e.bounds.left+.27347*i,e.bounds.top+.44071*i),new Zn(e.bounds.left+.39694*i,e.bounds.top+.5649*i),new Zn(e.bounds.left+.72983*i,e.bounds.top+.23*i),new Zn(e.bounds.left+.84*i,e.bounds.top+.34085*i),new Zn(e.bounds.left+.39363*i,e.bounds.top+.79*i)]),this.ctx.fillStyle=ie(HB),this.ctx.fill(),this.ctx.restore()):e.type===dB&&e.checked&&(this.ctx.save(),this.ctx.beginPath(),this.ctx.arc(e.bounds.left+i/2,e.bounds.top+i/2,i/4,0,2*Math.PI,!0),this.ctx.fillStyle=ie(HB),this.ctx.fill(),this.ctx.restore())),xs(e)&&e.value.length){switch(c=this.createFontStyle(r),a=c[0],i=c[1],c=this.fontMetrics.getMetrics(a,i).baseline,this.ctx.font=a,this.ctx.fillStyle=ie(r.color),this.ctx.textBaseline="alphabetic",this.ctx.textAlign=Ss(e.styles.textAlign),g=ls(e),o=0,e.styles.textAlign){case 1:o+=g.width/2;break;case 2:o+=g.width}i=g.add(o,0,0,-g.height/2+1),this.ctx.save(),this.path([new Zn(g.left,g.top),new Zn(g.left+g.width,g.top),new Zn(g.left+g.width,g.top+g.height),new Zn(g.left,g.top+g.height)]),this.ctx.clip(),this.renderTextWithLetterSpacing(new Jr(e.value,i),r.letterSpacing,c),this.ctx.restore(),this.ctx.textBaseline="alphabetic",this.ctx.textAlign="left"}if(!Pt(e.styles.display,2048))return[3,20];if(null===e.styles.listStyleImage)return[3,19];if(0!==(c=e.styles.listStyleImage).type)return[3,18];Q=void 0,c=c.url,A.label=15;case 15:return A.trys.push([15,17,,18]),[4,this.context.cache.match(c)];case 16:return Q=A.sent(),this.ctx.drawImage(Q,e.bounds.left-(Q.width+10),e.bounds.top),[3,18];case 17:return A.sent(),this.context.logger.error("Error loading list-style-image "+c),[3,18];case 18:return[3,20];case 19:w.listValue&&-1!==e.styles.listStyleType&&(a=this.createFontStyle(r)[0],this.ctx.font=a,this.ctx.fillStyle=ie(r.color),this.ctx.textBaseline="middle",this.ctx.textAlign="right",g=new d(e.bounds.left,e.bounds.top+Ue(e.styles.paddingTop,e.bounds.width),e.bounds.width,Ye(r.lineHeight,r.fontSize.number)/2+1),this.renderTextWithLetterSpacing(new Jr(w.listValue,g),r.letterSpacing,Ye(r.lineHeight,r.fontSize.number)/2+2),this.ctx.textBaseline="bottom",this.ctx.textAlign="left"),A.label=20;case 20:return[2]}})})},Ds.prototype.renderStackContent=function(C){return a(this,void 0,void 0,function(){var e,t,r,B,n,s,o,i,Q,c,a,g,w,U,l;return H(this,function(A){switch(A.label){case 0:return Pt(C.element.container.flags,16),[4,this.renderNodeBackgroundAndBorders(C.element)];case 1:A.sent(),e=0,t=C.negativeZIndex,A.label=2;case 2:return e<t.length?(l=t[e],[4,this.renderStack(l)]):[3,5];case 3:A.sent(),A.label=4;case 4:return e++,[3,2];case 5:return[4,this.renderNodeContent(C.element)];case 6:A.sent(),r=0,B=C.nonInlineLevel,A.label=7;case 7:return r<B.length?(l=B[r],[4,this.renderNode(l)]):[3,10];case 8:A.sent(),A.label=9;case 9:return r++,[3,7];case 10:n=0,s=C.nonPositionedFloats,A.label=11;case 11:return n<s.length?(l=s[n],[4,this.renderStack(l)]):[3,14];case 12:A.sent(),A.label=13;case 13:return n++,[3,11];case 14:o=0,i=C.nonPositionedInlineLevel,A.label=15;case 15:return o<i.length?(l=i[o],[4,this.renderStack(l)]):[3,18];case 16:A.sent(),A.label=17;case 17:return o++,[3,15];case 18:Q=0,c=C.inlineLevel,A.label=19;case 19:return Q<c.length?(l=c[Q],[4,this.renderNode(l)]):[3,22];case 20:A.sent(),A.label=21;case 21:return Q++,[3,19];case 22:a=0,g=C.zeroOrAutoZIndexOrTransformedOrOpacity,A.label=23;case 23:return a<g.length?(l=g[a],[4,this.renderStack(l)]):[3,26];case 24:A.sent(),A.label=25;case 25:return a++,[3,23];case 26:w=0,U=C.positiveZIndex,A.label=27;case 27:return w<U.length?(l=U[w],[4,this.renderStack(l)]):[3,30];case 28:A.sent(),A.label=29;case 29:return w++,[3,27];case 30:return[2]}})})},Ds.prototype.mask=function(A){this.ctx.beginPath(),this.ctx.moveTo(0,0),this.ctx.lineTo(this.canvas.width,0),this.ctx.lineTo(this.canvas.width,this.canvas.height),this.ctx.lineTo(0,this.canvas.height),this.ctx.lineTo(0,0),this.formatPath(A.slice(0).reverse()),this.ctx.closePath()},Ds.prototype.path=function(A){this.ctx.beginPath(),this.formatPath(A),this.ctx.closePath()},Ds.prototype.formatPath=function(A){var r=this;A.forEach(function(A,e){var t=$n(A)?A.start:A;0===e?r.ctx.moveTo(t.x,t.y):r.ctx.lineTo(t.x,t.y),$n(A)&&r.ctx.bezierCurveTo(A.startControl.x,A.startControl.y,A.endControl.x,A.endControl.y,A.end.x,A.end.y)})},Ds.prototype.renderRepeat=function(A,e,t,r){this.path(A),this.ctx.fillStyle=e,this.ctx.translate(t,r),this.ctx.fill(),this.ctx.translate(-t,-r)},Ds.prototype.resizeImage=function(A,e,t){if(A.width===e&&A.height===t)return A;var r=(null!==(r=this.canvas.ownerDocument)&&void 0!==r?r:document).createElement("canvas");return r.width=Math.max(1,e),r.height=Math.max(1,t),r.getContext("2d").drawImage(A,0,0,A.width,A.height,0,0,e,t),r},Ds.prototype.renderBackgroundImage=function(f){return a(this,void 0,void 0,function(){var h,e,d,t,r,B;return H(this,function(A){switch(A.label){case 0:h=f.styles.backgroundImage.length-1,e=function(e){var t,r,B,n,s,o,i,Q,c,a,g,w,U,l,C,u,F;return H(this,function(A){switch(A.label){case 0:if(0!==e.type)return[3,5];t=void 0,r=e.url,A.label=1;case 1:return A.trys.push([1,3,,4]),[4,d.context.cache.match(r)];case 2:return t=A.sent(),[3,4];case 3:return A.sent(),d.context.logger.error("Error loading background-image "+r),[3,4];case 4:return t&&(B=Cs(f,h,[t.width,t.height,t.width/t.height]),o=B[0],g=B[1],w=B[2],c=B[3],a=B[4],s=d.ctx.createPattern(d.resizeImage(t,c,a),"repeat"),d.renderRepeat(o,s,g,w)),[3,6];case 5:1===e.type?(F=Cs(f,h,[null,null,null]),o=F[0],g=F[1],w=F[2],c=F[3],a=F[4],C=Ee(e.angle,c,a),l=C[0],B=C[1],i=C[2],u=C[3],Q=C[4],(F=document.createElement("canvas")).width=c,F.height=a,C=F.getContext("2d"),n=C.createLinearGradient(B,u,i,Q),pe(e.stops,l).forEach(function(A){return n.addColorStop(A.stop,ie(A.color))}),C.fillStyle=n,C.fillRect(0,0,c,a),0<c&&0<a&&(s=d.ctx.createPattern(F,"repeat"),d.renderRepeat(o,s,g,w))):2===e.type&&(u=Cs(f,h,[null,null,null]),o=u[0],i=u[1],Q=u[2],c=u[3],a=u[4],l=0===e.position.length?[ge]:e.position,g=Ue(l[0],c),w=Ue(l[l.length-1],a),C=function(A,e,t,r,B){var n,s,o,i,Q=0,c=0;switch(A.size){case 0:0===A.shape?Q=c=Math.min(Math.abs(e),Math.abs(e-r),Math.abs(t),Math.abs(t-B)):1===A.shape&&(Q=Math.min(Math.abs(e),Math.abs(e-r)),c=Math.min(Math.abs(t),Math.abs(t-B)));break;case 2:0===A.shape?Q=c=Math.min(Ie(e,t),Ie(e,t-B),Ie(e-r,t),Ie(e-r,t-B)):1===A.shape&&(n=Math.min(Math.abs(t),Math.abs(t-B))/Math.min(Math.abs(e),Math.abs(e-r)),o=(s=ye(r,B,e,t,!0))[0],i=s[1],c=n*(Q=Ie(o-e,(i-t)/n)));break;case 1:0===A.shape?Q=c=Math.max(Math.abs(e),Math.abs(e-r),Math.abs(t),Math.abs(t-B)):1===A.shape&&(Q=Math.max(Math.abs(e),Math.abs(e-r)),c=Math.max(Math.abs(t),Math.abs(t-B)));break;case 3:0===A.shape?Q=c=Math.max(Ie(e,t),Ie(e,t-B),Ie(e-r,t),Ie(e-r,t-B)):1===A.shape&&(n=Math.max(Math.abs(t),Math.abs(t-B))/Math.max(Math.abs(e),Math.abs(e-r)),o=(s=ye(r,B,e,t,!1))[0],i=s[1],c=n*(Q=Ie(o-e,(i-t)/n)))}return Array.isArray(A.size)&&(Q=Ue(A.size[0],r),c=2===A.size.length?Ue(A.size[1],B):Q),[Q,c]}(e,g,w,c,a),F=C[0],u=C[1],0<F&&0<u&&(U=d.ctx.createRadialGradient(i+g,Q+w,0,i+g,Q+w,F),pe(e.stops,2*F).forEach(function(A){return U.addColorStop(A.stop,ie(A.color))}),d.path(o),d.ctx.fillStyle=U,F!==u?(l=f.bounds.left+.5*f.bounds.width,C=f.bounds.top+.5*f.bounds.height,F=1/(u=u/F),d.ctx.save(),d.ctx.translate(l,C),d.ctx.transform(1,0,0,u,0,0),d.ctx.translate(-l,-C),d.ctx.fillRect(i,F*(Q-C)+C,c,a*F),d.ctx.restore()):d.ctx.fill())),A.label=6;case 6:return h--,[2]}})},d=this,t=0,r=f.styles.backgroundImage.slice(0).reverse(),A.label=1;case 1:return t<r.length?(B=r[t],[5,e(B)]):[3,4];case 2:A.sent(),A.label=3;case 3:return t++,[3,1];case 4:return[2]}})})},Ds.prototype.renderSolidBorder=function(e,t,r){return a(this,void 0,void 0,function(){return H(this,function(A){return this.path(ws(r,t)),this.ctx.fillStyle=ie(e),this.ctx.fill(),[2]})})},Ds.prototype.renderDoubleBorder=function(t,r,B,n){return a(this,void 0,void 0,function(){var e;return H(this,function(A){switch(A.label){case 0:return r<3?[4,this.renderSolidBorder(t,B,n)]:[3,2];case 1:return A.sent(),[2];case 2:return e=function(A,e){switch(e){case 0:return Hs(A.topLeftBorderBox,A.topLeftBorderDoubleOuterBox,A.topRightBorderBox,A.topRightBorderDoubleOuterBox);case 1:return Hs(A.topRightBorderBox,A.topRightBorderDoubleOuterBox,A.bottomRightBorderBox,A.bottomRightBorderDoubleOuterBox);case 2:return Hs(A.bottomRightBorderBox,A.bottomRightBorderDoubleOuterBox,A.bottomLeftBorderBox,A.bottomLeftBorderDoubleOuterBox);default:return Hs(A.bottomLeftBorderBox,A.bottomLeftBorderDoubleOuterBox,A.topLeftBorderBox,A.topLeftBorderDoubleOuterBox)}}(n,B),this.path(e),this.ctx.fillStyle=ie(t),this.ctx.fill(),e=function(A,e){switch(e){case 0:return Hs(A.topLeftBorderDoubleInnerBox,A.topLeftPaddingBox,A.topRightBorderDoubleInnerBox,A.topRightPaddingBox);case 1:return Hs(A.topRightBorderDoubleInnerBox,A.topRightPaddingBox,A.bottomRightBorderDoubleInnerBox,A.bottomRightPaddingBox);case 2:return Hs(A.bottomRightBorderDoubleInnerBox,A.bottomRightPaddingBox,A.bottomLeftBorderDoubleInnerBox,A.bottomLeftPaddingBox);default:return Hs(A.bottomLeftBorderDoubleInnerBox,A.bottomLeftPaddingBox,A.topLeftBorderDoubleInnerBox,A.topLeftPaddingBox)}}(n,B),this.path(e),this.ctx.fill(),[2]}})})},Ds.prototype.renderNodeBackgroundAndBorders=function(c){return a(this,void 0,void 0,function(){var e,t,r,B,n,s,o,i,Q=this;return H(this,function(A){switch(A.label){case 0:return(this.applyEffects(c.getEffects(2)),e=c.container.styles,t=!oe(e.backgroundColor)||e.backgroundImage.length,r=[{style:e.borderTopStyle,color:e.borderTopColor,width:e.borderTopWidth},{style:e.borderRightStyle,color:e.borderRightColor,width:e.borderRightWidth},{style:e.borderBottomStyle,color:e.borderBottomColor,width:e.borderBottomWidth},{style:e.borderLeftStyle,color:e.borderLeftColor,width:e.borderLeftWidth}],B=Ms(Es(e.backgroundClip,0),c.curves),t||e.boxShadow.length)?(this.ctx.save(),this.path(B),this.ctx.clip(),oe(e.backgroundColor)||(this.ctx.fillStyle=ie(e.backgroundColor),this.ctx.fill()),[4,this.renderBackgroundImage(c.container)]):[3,2];case 1:A.sent(),this.ctx.restore(),e.boxShadow.slice(0).reverse().forEach(function(A){Q.ctx.save();var t,r,B,n,e=ts(c.curves),s=A.inset?0:1e4,o=(t=-s+(A.inset?1:-1)*A.spread.number,r=(A.inset?1:-1)*A.spread.number,B=A.spread.number*(A.inset?-2:2),n=A.spread.number*(A.inset?-2:2),e.map(function(A,e){switch(e){case 0:return A.add(t,r);case 1:return A.add(t+B,r);case 2:return A.add(t+B,r+n);case 3:return A.add(t,r+n)}return A}));A.inset?(Q.path(e),Q.ctx.clip(),Q.mask(o)):(Q.mask(e),Q.ctx.clip(),Q.path(o)),Q.ctx.shadowOffsetX=A.offsetX.number+s,Q.ctx.shadowOffsetY=A.offsetY.number,Q.ctx.shadowColor=ie(A.color),Q.ctx.shadowBlur=A.blur.number,Q.ctx.fillStyle=A.inset?ie(A.color):"rgba(0,0,0,1)",Q.ctx.fill(),Q.ctx.restore()}),A.label=2;case 2:s=n=0,o=r,A.label=3;case 3:return s<o.length?0!==(i=o[s]).style&&!oe(i.color)&&0<i.width?2!==i.style?[3,5]:[4,this.renderDashedDottedBorder(i.color,i.width,n,c.curves,2)]:[3,11]:[3,13];case 4:return A.sent(),[3,11];case 5:return 3!==i.style?[3,7]:[4,this.renderDashedDottedBorder(i.color,i.width,n,c.curves,3)];case 6:return A.sent(),[3,11];case 7:return 4!==i.style?[3,9]:[4,this.renderDoubleBorder(i.color,i.width,n,c.curves)];case 8:return A.sent(),[3,11];case 9:return[4,this.renderSolidBorder(i.color,n,c.curves)];case 10:A.sent(),A.label=11;case 11:n++,A.label=12;case 12:return s++,[3,3];case 13:return[2]}})})},Ds.prototype.renderDashedDottedBorder=function(g,w,U,l,C){return a(this,void 0,void 0,function(){var e,t,r,B,n,s,o,i,Q,c,a;return H(this,function(A){return this.ctx.save(),Q=function(A,e){switch(e){case 0:return fs(A.topLeftBorderStroke,A.topRightBorderStroke);case 1:return fs(A.topRightBorderStroke,A.bottomRightBorderStroke);case 2:return fs(A.bottomRightBorderStroke,A.bottomLeftBorderStroke);default:return fs(A.bottomLeftBorderStroke,A.topLeftBorderStroke)}}(l,U),e=ws(l,U),2===C&&(this.path(e),this.ctx.clip()),s=$n(e[0])?(t=e[0].start.x,e[0].start.y):(t=e[0].x,e[0].y),o=$n(e[1])?(r=e[1].end.x,e[1].end.y):(r=e[1].x,e[1].y),B=0===U||2===U?Math.abs(t-r):Math.abs(s-o),this.ctx.beginPath(),3===C?this.formatPath(Q):this.formatPath(e.slice(0,2)),n=w<3?3*w:2*w,s=w<3?2*w:w,3===C&&(s=n=w),o=!0,B<=2*n?o=!1:B<=2*n+s?(n*=i=B/(2*n+s),s*=i):(Q=Math.floor((B+s)/(n+s)),i=(B-Q*n)/(Q-1),s=(Q=(B-(Q+1)*n)/Q)<=0||Math.abs(s-i)<Math.abs(s-Q)?i:Q),o&&(3===C?this.ctx.setLineDash([0,n+s]):this.ctx.setLineDash([n,s])),3===C?(this.ctx.lineCap="round",this.ctx.lineWidth=w):this.ctx.lineWidth=2*w+1.1,this.ctx.strokeStyle=ie(g),this.ctx.stroke(),this.ctx.setLineDash([]),2===C&&($n(e[0])&&(c=e[3],a=e[0],this.ctx.beginPath(),this.formatPath([new Zn(c.end.x,c.end.y),new Zn(a.start.x,a.start.y)]),this.ctx.stroke()),$n(e[1])&&(c=e[1],a=e[2],this.ctx.beginPath(),this.formatPath([new Zn(c.end.x,c.end.y),new Zn(a.start.x,a.start.y)]),this.ctx.stroke())),this.ctx.restore(),[2]})})},Ds.prototype.render=function(B){return a(this,void 0,void 0,function(){return H(this,function(A){switch(A.label){case 0:return this.options.backgroundColor&&(this.ctx.fillStyle=ie(this.options.backgroundColor),this.ctx.fillRect(this.options.x,this.options.y,this.options.width,this.options.height)),t=new as(e=B,null),r=new cs(t),hs(t,r,r,e=[]),ds(t.container,e),[4,this.renderStack(r)];case 1:return A.sent(),this.applyEffects([]),[2,this.canvas]}var e,t,r})})},Ds);function Ds(A,e){A=Ls.call(this,A,e)||this;return A._activeEffects=[],A.canvas=e.canvas||document.createElement("canvas"),A.ctx=A.canvas.getContext("2d"),e.canvas||(A.canvas.width=Math.floor(e.width*e.scale),A.canvas.height=Math.floor(e.height*e.scale),A.canvas.style.width=e.width+"px",A.canvas.style.height=e.height+"px"),A.fontMetrics=new Ks(document),A.ctx.scale(A.options.scale,A.options.scale),A.ctx.translate(-e.x,-e.y),A.ctx.textBaseline="bottom",A._activeEffects=[],A.context.logger.debug("Canvas renderer initialized ("+e.width+"x"+e.height+") with scale "+e.scale),A}var vs,xs=function(A){return A instanceof LB||(A instanceof yB||A instanceof pB&&A.type!==dB&&A.type!==hB)},Ms=function(A,e){switch(A){case 0:return ts(e);case 2:return[e.topLeftContentBox,e.topRightContentBox,e.bottomRightContentBox,e.bottomLeftContentBox];default:return rs(e)}},Ss=function(A){switch(A){case 1:return"center";case 2:return"right";default:return"left"}},Ts=["-apple-system","system-ui"],Gs=function(A){return/iPhone OS 15_(0|1)/.test(window.navigator.userAgent)?A.filter(function(A){return-1===Ts.indexOf(A)}):A},Os=(A(Vs,vs=he),Vs.prototype.render=function(t){return a(this,void 0,void 0,function(){var e;return H(this,function(A){switch(A.label){case 0:return e=Nr(this.options.width*this.options.scale,this.options.height*this.options.scale,this.options.scale,this.options.scale,t),[4,ks(e)];case 1:return e=A.sent(),this.options.backgroundColor&&(this.ctx.fillStyle=ie(this.options.backgroundColor),this.ctx.fillRect(0,0,this.options.width*this.options.scale,this.options.height*this.options.scale)),this.ctx.drawImage(e,-this.options.x*this.options.scale,-this.options.y*this.options.scale),[2,this.canvas]}})})},Vs);function Vs(A,e){A=vs.call(this,A,e)||this;return A.canvas=e.canvas||document.createElement("canvas"),A.ctx=A.canvas.getContext("2d"),A.options=e,A.canvas.width=Math.floor(e.width*e.scale),A.canvas.height=Math.floor(e.height*e.scale),A.canvas.style.width=e.width+"px",A.canvas.style.height=e.height+"px",A.ctx.scale(A.options.scale,A.options.scale),A.ctx.translate(-e.x,-e.y),A.context.logger.debug("EXPERIMENTAL ForeignObject renderer initialized ("+e.width+"x"+e.height+" at "+e.x+","+e.y+") with scale "+e.scale),A}var ks=function(r){return new Promise(function(A,e){var t=new Image;t.onload=function(){A(t)},t.onerror=e,t.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent((new XMLSerializer).serializeToString(r))})},Rs=(Ns.prototype.debug=function(){for(var A=[],e=0;e<arguments.length;e++)A[e]=arguments[e];this.enabled&&("undefined"!=typeof window&&window.console&&"function"==typeof console.debug?console.debug.apply(console,t([this.id,this.getTime()+"ms"],A)):this.info.apply(this,A))},Ns.prototype.getTime=function(){return Date.now()-this.start},Ns.prototype.info=function(){for(var A=[],e=0;e<arguments.length;e++)A[e]=arguments[e];this.enabled&&"undefined"!=typeof window&&window.console&&"function"==typeof console.info&&console.info.apply(console,t([this.id,this.getTime()+"ms"],A))},Ns.prototype.warn=function(){for(var A=[],e=0;e<arguments.length;e++)A[e]=arguments[e];this.enabled&&("undefined"!=typeof window&&window.console&&"function"==typeof console.warn?console.warn.apply(console,t([this.id,this.getTime()+"ms"],A)):this.info.apply(this,A))},Ns.prototype.error=function(){for(var A=[],e=0;e<arguments.length;e++)A[e]=arguments[e];this.enabled&&("undefined"!=typeof window&&window.console&&"function"==typeof console.error?console.error.apply(console,t([this.id,this.getTime()+"ms"],A)):this.info.apply(this,A))},Ns.instances={},Ns);function Ns(A){var e=A.id,A=A.enabled;this.id=e,this.enabled=A,this.start=Date.now()}var Ps=(Xs.instanceCount=1,Xs);function Xs(A,e){this.windowBounds=e,this.instanceName="#"+Xs.instanceCount++,this.logger=new Rs({id:this.instanceName,enabled:A.logging}),this.cache=null!==(e=A.cache)&&void 0!==e?e:new On(this,A)}"undefined"!=typeof window&&Tn.setContext(window);var Js=function(u,F){return a(void 0,void 0,void 0,function(){var e,t,r,B,n,s,o,i,Q,c,a,g,w,U,l,C;return H(this,function(A){switch(A.label){case 0:if(!u||"object"!=typeof u)return[2,Promise.reject("Invalid element provided as first argument")];if(!(e=u.ownerDocument))throw new Error("Element is not attached to a Document");if(!(t=e.defaultView))throw new Error("Document is not attached to a Window");return w={allowTaint:null!==(U=F.allowTaint)&&void 0!==U&&U,imageTimeout:null!==(c=F.imageTimeout)&&void 0!==c?c:15e3,proxy:F.proxy,useCORS:null!==(a=F.useCORS)&&void 0!==a&&a},U=h({logging:null===(g=F.logging)||void 0===g||g,cache:F.cache},w),c={windowWidth:null!==(c=F.windowWidth)&&void 0!==c?c:t.innerWidth,windowHeight:null!==(a=F.windowHeight)&&void 0!==a?a:t.innerHeight,scrollX:null!==(g=F.scrollX)&&void 0!==g?g:t.pageXOffset,scrollY:null!==(w=F.scrollY)&&void 0!==w?w:t.pageYOffset},a=new d(c.scrollX,c.scrollY,c.windowWidth,c.windowHeight),g=new Ps(U,a),c=null!==(w=F.foreignObjectRendering)&&void 0!==w&&w,w={allowTaint:null!==(U=F.allowTaint)&&void 0!==U&&U,onclone:F.onclone,ignoreElements:F.ignoreElements,inlineImages:c,copyStyles:c},g.logger.debug("Starting document clone with size "+a.width+"x"+a.height+" scrolled to "+-a.left+","+-a.top),U=new dn(g,u,w),(w=U.clonedReferenceElement)?[4,U.toIFrame(e,a)]:[2,Promise.reject("Unable to find element in cloned iframe")];case 1:return(r=A.sent(),l=jB(w)||"HTML"===w.tagName?function(A){var e=A.body,t=A.documentElement;if(!e||!t)throw new Error("Unable to get document size");A=Math.max(Math.max(e.scrollWidth,t.scrollWidth),Math.max(e.offsetWidth,t.offsetWidth),Math.max(e.clientWidth,t.clientWidth)),t=Math.max(Math.max(e.scrollHeight,t.scrollHeight),Math.max(e.offsetHeight,t.offsetHeight),Math.max(e.clientHeight,t.clientHeight));return new d(0,0,A,t)}(w.ownerDocument):f(g,w),B=l.width,n=l.height,s=l.left,o=l.top,i=Ys(g,w,F.backgroundColor),l={canvas:F.canvas,backgroundColor:i,scale:null!==(l=null!==(l=F.scale)&&void 0!==l?l:t.devicePixelRatio)&&void 0!==l?l:1,x:(null!==(l=F.x)&&void 0!==l?l:0)+s,y:(null!==(l=F.y)&&void 0!==l?l:0)+o,width:null!==(l=F.width)&&void 0!==l?l:Math.ceil(B),height:null!==(l=F.height)&&void 0!==l?l:Math.ceil(n)},c)?(g.logger.debug("Document cloned, using foreign object rendering"),[4,new Os(g,l).render(w)]):[3,3];case 2:return Q=A.sent(),[3,5];case 3:return g.logger.debug("Document cloned, element located at "+s+","+o+" with size "+B+"x"+n+" using computed rendering"),g.logger.debug("Starting DOM parsing"),C=kB(g,w),i===C.styles.backgroundColor&&(C.styles.backgroundColor=Le.TRANSPARENT),g.logger.debug("Starting renderer for element at "+l.x+","+l.y+" with size "+l.width+"x"+l.height),[4,new bs(g,l).render(C)];case 4:Q=A.sent(),A.label=5;case 5:return null!==(C=F.removeContainer)&&void 0!==C&&!C||dn.destroy(r)||g.logger.error("Cannot detach cloned iframe as it is not in the DOM anymore"),g.logger.debug("Finished rendering"),[2,Q]}})})},Ys=function(A,e,t){var r=e.ownerDocument,B=r.documentElement?fe(A,getComputedStyle(r.documentElement).backgroundColor):Le.TRANSPARENT,n=r.body?fe(A,getComputedStyle(r.body).backgroundColor):Le.TRANSPARENT,t="string"==typeof t?fe(A,t):null===t?Le.TRANSPARENT:4294967295;return e===r.documentElement?oe(B)?oe(n)?t:n:B:t};return function(A,e){return Js(A,e=void 0===e?{}:e)}});
/*! For license information please see tesseract.min.js.LICENSE.txt */
!function(t,r){"object"==typeof exports&&"object"==typeof module?module.exports=r():"function"==typeof define&&define.amd?define([],r):"object"==typeof exports?exports.Tesseract=r():t.Tesseract=r()}(self,(()=>(()=>{var t={30:(t,r,e)=>{function n(t){return n="function"==typeof Symbol&&"symbol"==typeof Symbol.iterator?function(t){return typeof t}:function(t){return t&&"function"==typeof Symbol&&t.constructor===Symbol&&t!==Symbol.prototype?"symbol":typeof t},n(t)}var o=function(t){"use strict";var r,e=Object.prototype,o=e.hasOwnProperty,i=Object.defineProperty||function(t,r,e){t[r]=e.value},a="function"==typeof Symbol?Symbol:{},c=a.iterator||"@@iterator",u=a.asyncIterator||"@@asyncIterator",f=a.toStringTag||"@@toStringTag";function s(t,r,e){return Object.defineProperty(t,r,{value:e,enumerable:!0,configurable:!0,writable:!0}),t[r]}try{s({},"")}catch(t){s=function(t,r,e){return t[r]=e}}function l(t,r,e,n){var o=r&&r.prototype instanceof m?r:m,a=Object.create(o.prototype),c=new N(n||[]);return i(a,"_invoke",{value:P(t,e,c)}),a}function h(t,r,e){try{return{type:"normal",arg:t.call(r,e)}}catch(t){return{type:"throw",arg:t}}}t.wrap=l;var p="suspendedStart",y="suspendedYield",v="executing",d="completed",g={};function m(){}function b(){}function w(){}var L={};s(L,c,(function(){return this}));var x=Object.getPrototypeOf,E=x&&x(x(A([])));E&&E!==e&&o.call(E,c)&&(L=E);var O=w.prototype=m.prototype=Object.create(L);function S(t){["next","throw","return"].forEach((function(r){s(t,r,(function(t){return this._invoke(r,t)}))}))}function j(t,r){function e(i,a,c,u){var f=h(t[i],t,a);if("throw"!==f.type){var s=f.arg,l=s.value;return l&&"object"===n(l)&&o.call(l,"__await")?r.resolve(l.__await).then((function(t){e("next",t,c,u)}),(function(t){e("throw",t,c,u)})):r.resolve(l).then((function(t){s.value=t,c(s)}),(function(t){return e("throw",t,c,u)}))}u(f.arg)}var a;i(this,"_invoke",{value:function(t,n){function o(){return new r((function(r,o){e(t,n,r,o)}))}return a=a?a.then(o,o):o()}})}function P(t,r,e){var n=p;return function(o,i){if(n===v)throw new Error("Generator is already running");if(n===d){if("throw"===o)throw i;return G()}for(e.method=o,e.arg=i;;){var a=e.delegate;if(a){var c=_(a,e);if(c){if(c===g)continue;return c}}if("next"===e.method)e.sent=e._sent=e.arg;else if("throw"===e.method){if(n===p)throw n=d,e.arg;e.dispatchException(e.arg)}else"return"===e.method&&e.abrupt("return",e.arg);n=v;var u=h(t,r,e);if("normal"===u.type){if(n=e.done?d:y,u.arg===g)continue;return{value:u.arg,done:e.done}}"throw"===u.type&&(n=d,e.method="throw",e.arg=u.arg)}}}function _(t,e){var n=e.method,o=t.iterator[n];if(o===r)return e.delegate=null,"throw"===n&&t.iterator.return&&(e.method="return",e.arg=r,_(t,e),"throw"===e.method)||"return"!==n&&(e.method="throw",e.arg=new TypeError("The iterator does not provide a '"+n+"' method")),g;var i=h(o,t.iterator,e.arg);if("throw"===i.type)return e.method="throw",e.arg=i.arg,e.delegate=null,g;var a=i.arg;return a?a.done?(e[t.resultName]=a.value,e.next=t.nextLoc,"return"!==e.method&&(e.method="next",e.arg=r),e.delegate=null,g):a:(e.method="throw",e.arg=new TypeError("iterator result is not an object"),e.delegate=null,g)}function k(t){var r={tryLoc:t[0]};1 in t&&(r.catchLoc=t[1]),2 in t&&(r.finallyLoc=t[2],r.afterLoc=t[3]),this.tryEntries.push(r)}function T(t){var r=t.completion||{};r.type="normal",delete r.arg,t.completion=r}function N(t){this.tryEntries=[{tryLoc:"root"}],t.forEach(k,this),this.reset(!0)}function A(t){if(t){var e=t[c];if(e)return e.call(t);if("function"==typeof t.next)return t;if(!isNaN(t.length)){var n=-1,i=function e(){for(;++n<t.length;)if(o.call(t,n))return e.value=t[n],e.done=!1,e;return e.value=r,e.done=!0,e};return i.next=i}}return{next:G}}function G(){return{value:r,done:!0}}return b.prototype=w,i(O,"constructor",{value:w,configurable:!0}),i(w,"constructor",{value:b,configurable:!0}),b.displayName=s(w,f,"GeneratorFunction"),t.isGeneratorFunction=function(t){var r="function"==typeof t&&t.constructor;return!!r&&(r===b||"GeneratorFunction"===(r.displayName||r.name))},t.mark=function(t){return Object.setPrototypeOf?Object.setPrototypeOf(t,w):(t.__proto__=w,s(t,f,"GeneratorFunction")),t.prototype=Object.create(O),t},t.awrap=function(t){return{__await:t}},S(j.prototype),s(j.prototype,u,(function(){return this})),t.AsyncIterator=j,t.async=function(r,e,n,o,i){void 0===i&&(i=Promise);var a=new j(l(r,e,n,o),i);return t.isGeneratorFunction(e)?a:a.next().then((function(t){return t.done?t.value:a.next()}))},S(O),s(O,f,"Generator"),s(O,c,(function(){return this})),s(O,"toString",(function(){return"[object Generator]"})),t.keys=function(t){var r=Object(t),e=[];for(var n in r)e.push(n);return e.reverse(),function t(){for(;e.length;){var n=e.pop();if(n in r)return t.value=n,t.done=!1,t}return t.done=!0,t}},t.values=A,N.prototype={constructor:N,reset:function(t){if(this.prev=0,this.next=0,this.sent=this._sent=r,this.done=!1,this.delegate=null,this.method="next",this.arg=r,this.tryEntries.forEach(T),!t)for(var e in this)"t"===e.charAt(0)&&o.call(this,e)&&!isNaN(+e.slice(1))&&(this[e]=r)},stop:function(){this.done=!0;var t=this.tryEntries[0].completion;if("throw"===t.type)throw t.arg;return this.rval},dispatchException:function(t){if(this.done)throw t;var e=this;function n(n,o){return c.type="throw",c.arg=t,e.next=n,o&&(e.method="next",e.arg=r),!!o}for(var i=this.tryEntries.length-1;i>=0;--i){var a=this.tryEntries[i],c=a.completion;if("root"===a.tryLoc)return n("end");if(a.tryLoc<=this.prev){var u=o.call(a,"catchLoc"),f=o.call(a,"finallyLoc");if(u&&f){if(this.prev<a.catchLoc)return n(a.catchLoc,!0);if(this.prev<a.finallyLoc)return n(a.finallyLoc)}else if(u){if(this.prev<a.catchLoc)return n(a.catchLoc,!0)}else{if(!f)throw new Error("try statement without catch or finally");if(this.prev<a.finallyLoc)return n(a.finallyLoc)}}}},abrupt:function(t,r){for(var e=this.tryEntries.length-1;e>=0;--e){var n=this.tryEntries[e];if(n.tryLoc<=this.prev&&o.call(n,"finallyLoc")&&this.prev<n.finallyLoc){var i=n;break}}i&&("break"===t||"continue"===t)&&i.tryLoc<=r&&r<=i.finallyLoc&&(i=null);var a=i?i.completion:{};return a.type=t,a.arg=r,i?(this.method="next",this.next=i.finallyLoc,g):this.complete(a)},complete:function(t,r){if("throw"===t.type)throw t.arg;return"break"===t.type||"continue"===t.type?this.next=t.arg:"return"===t.type?(this.rval=this.arg=t.arg,this.method="return",this.next="end"):"normal"===t.type&&r&&(this.next=r),g},finish:function(t){for(var r=this.tryEntries.length-1;r>=0;--r){var e=this.tryEntries[r];if(e.finallyLoc===t)return this.complete(e.completion,e.afterLoc),T(e),g}},catch:function(t){for(var r=this.tryEntries.length-1;r>=0;--r){var e=this.tryEntries[r];if(e.tryLoc===t){var n=e.completion;if("throw"===n.type){var o=n.arg;T(e)}return o}}throw new Error("illegal catch attempt")},delegateYield:function(t,e,n){return this.delegate={iterator:A(t),resultName:e,nextLoc:n},"next"===this.method&&(this.arg=r),g}},t}("object"===n(t=e.nmd(t))?t.exports:{});try{regeneratorRuntime=o}catch(t){"object"===("undefined"==typeof globalThis?"undefined":n(globalThis))?globalThis.regeneratorRuntime=o:Function("r","regeneratorRuntime = r")(o)}},35:(t,r,e)=>{"use strict";function n(t){return n="function"==typeof Symbol&&"symbol"==typeof Symbol.iterator?function(t){return typeof t}:function(t){return t&&"function"==typeof Symbol&&t.constructor===Symbol&&t!==Symbol.prototype?"symbol":typeof t},n(t)}function o(t,r){var e=Object.keys(t);if(Object.getOwnPropertySymbols){var n=Object.getOwnPropertySymbols(t);r&&(n=n.filter((function(r){return Object.getOwnPropertyDescriptor(t,r).enumerable}))),e.push.apply(e,n)}return e}function i(t,r,e){return(r=function(t){var r=function(t){if("object"!=n(t)||!t)return t;var r=t[Symbol.toPrimitive];if(void 0!==r){var e=r.call(t,"string");if("object"!=n(e))return e;throw new TypeError("@@toPrimitive must return a primitive value.")}return String(t)}(t);return"symbol"==n(r)?r:r+""}(r))in t?Object.defineProperty(t,r,{value:e,enumerable:!0,configurable:!0,writable:!0}):t[r]=e,t}var a="browser"===e(938)("type")?function(t){return new URL(t,window.location.href).href}:function(t){return t};t.exports=function(t){var r=function(t){for(var r=1;r<arguments.length;r++){var e=null!=arguments[r]?arguments[r]:{};r%2?o(Object(e),!0).forEach((function(r){i(t,r,e[r])})):Object.getOwnPropertyDescriptors?Object.defineProperties(t,Object.getOwnPropertyDescriptors(e)):o(Object(e)).forEach((function(r){Object.defineProperty(t,r,Object.getOwnPropertyDescriptor(e,r))}))}return t}({},t);return["corePath","workerPath","langPath"].forEach((function(e){t[e]&&(r[e]=a(r[e]))})),r}},65:function(t,r){"use strict";var e=this,n=!1;r.logging=n,r.setLogging=function(t){n=t},r.log=function(){for(var t=arguments.length,r=new Array(t),o=0;o<t;o++)r[o]=arguments[o];return n?console.log.apply(e,r):null}},70:t=>{"use strict";t.exports=function(t,r){return"".concat(t,"-").concat(r,"-").concat(Math.random().toString(16).slice(3,8))}},130:t=>{"use strict";function r(t){return r="function"==typeof Symbol&&"symbol"==typeof Symbol.iterator?function(t){return typeof t}:function(t){return t&&"function"==typeof Symbol&&t.constructor===Symbol&&t!==Symbol.prototype?"symbol":typeof t},r(t)}function e(){e=function(){return n};var t,n={},o=Object.prototype,i=o.hasOwnProperty,a=Object.defineProperty||function(t,r,e){t[r]=e.value},c="function"==typeof Symbol?Symbol:{},u=c.iterator||"@@iterator",f=c.asyncIterator||"@@asyncIterator",s=c.toStringTag||"@@toStringTag";function l(t,r,e){return Object.defineProperty(t,r,{value:e,enumerable:!0,configurable:!0,writable:!0}),t[r]}try{l({},"")}catch(t){l=function(t,r,e){return t[r]=e}}function h(t,r,e,n){var o=r&&r.prototype instanceof b?r:b,i=Object.create(o.prototype),c=new A(n||[]);return a(i,"_invoke",{value:_(t,e,c)}),i}function p(t,r,e){try{return{type:"normal",arg:t.call(r,e)}}catch(t){return{type:"throw",arg:t}}}n.wrap=h;var y="suspendedStart",v="suspendedYield",d="executing",g="completed",m={};function b(){}function w(){}function L(){}var x={};l(x,u,(function(){return this}));var E=Object.getPrototypeOf,O=E&&E(E(G([])));O&&O!==o&&i.call(O,u)&&(x=O);var S=L.prototype=b.prototype=Object.create(x);function j(t){["next","throw","return"].forEach((function(r){l(t,r,(function(t){return this._invoke(r,t)}))}))}function P(t,e){function n(o,a,c,u){var f=p(t[o],t,a);if("throw"!==f.type){var s=f.arg,l=s.value;return l&&"object"==r(l)&&i.call(l,"__await")?e.resolve(l.__await).then((function(t){n("next",t,c,u)}),(function(t){n("throw",t,c,u)})):e.resolve(l).then((function(t){s.value=t,c(s)}),(function(t){return n("throw",t,c,u)}))}u(f.arg)}var o;a(this,"_invoke",{value:function(t,r){function i(){return new e((function(e,o){n(t,r,e,o)}))}return o=o?o.then(i,i):i()}})}function _(r,e,n){var o=y;return function(i,a){if(o===d)throw Error("Generator is already running");if(o===g){if("throw"===i)throw a;return{value:t,done:!0}}for(n.method=i,n.arg=a;;){var c=n.delegate;if(c){var u=k(c,n);if(u){if(u===m)continue;return u}}if("next"===n.method)n.sent=n._sent=n.arg;else if("throw"===n.method){if(o===y)throw o=g,n.arg;n.dispatchException(n.arg)}else"return"===n.method&&n.abrupt("return",n.arg);o=d;var f=p(r,e,n);if("normal"===f.type){if(o=n.done?g:v,f.arg===m)continue;return{value:f.arg,done:n.done}}"throw"===f.type&&(o=g,n.method="throw",n.arg=f.arg)}}}function k(r,e){var n=e.method,o=r.iterator[n];if(o===t)return e.delegate=null,"throw"===n&&r.iterator.return&&(e.method="return",e.arg=t,k(r,e),"throw"===e.method)||"return"!==n&&(e.method="throw",e.arg=new TypeError("The iterator does not provide a '"+n+"' method")),m;var i=p(o,r.iterator,e.arg);if("throw"===i.type)return e.method="throw",e.arg=i.arg,e.delegate=null,m;var a=i.arg;return a?a.done?(e[r.resultName]=a.value,e.next=r.nextLoc,"return"!==e.method&&(e.method="next",e.arg=t),e.delegate=null,m):a:(e.method="throw",e.arg=new TypeError("iterator result is not an object"),e.delegate=null,m)}function T(t){var r={tryLoc:t[0]};1 in t&&(r.catchLoc=t[1]),2 in t&&(r.finallyLoc=t[2],r.afterLoc=t[3]),this.tryEntries.push(r)}function N(t){var r=t.completion||{};r.type="normal",delete r.arg,t.completion=r}function A(t){this.tryEntries=[{tryLoc:"root"}],t.forEach(T,this),this.reset(!0)}function G(e){if(e||""===e){var n=e[u];if(n)return n.call(e);if("function"==typeof e.next)return e;if(!isNaN(e.length)){var o=-1,a=function r(){for(;++o<e.length;)if(i.call(e,o))return r.value=e[o],r.done=!1,r;return r.value=t,r.done=!0,r};return a.next=a}}throw new TypeError(r(e)+" is not iterable")}return w.prototype=L,a(S,"constructor",{value:L,configurable:!0}),a(L,"constructor",{value:w,configurable:!0}),w.displayName=l(L,s,"GeneratorFunction"),n.isGeneratorFunction=function(t){var r="function"==typeof t&&t.constructor;return!!r&&(r===w||"GeneratorFunction"===(r.displayName||r.name))},n.mark=function(t){return Object.setPrototypeOf?Object.setPrototypeOf(t,L):(t.__proto__=L,l(t,s,"GeneratorFunction")),t.prototype=Object.create(S),t},n.awrap=function(t){return{__await:t}},j(P.prototype),l(P.prototype,f,(function(){return this})),n.AsyncIterator=P,n.async=function(t,r,e,o,i){void 0===i&&(i=Promise);var a=new P(h(t,r,e,o),i);return n.isGeneratorFunction(r)?a:a.next().then((function(t){return t.done?t.value:a.next()}))},j(S),l(S,s,"Generator"),l(S,u,(function(){return this})),l(S,"toString",(function(){return"[object Generator]"})),n.keys=function(t){var r=Object(t),e=[];for(var n in r)e.push(n);return e.reverse(),function t(){for(;e.length;){var n=e.pop();if(n in r)return t.value=n,t.done=!1,t}return t.done=!0,t}},n.values=G,A.prototype={constructor:A,reset:function(r){if(this.prev=0,this.next=0,this.sent=this._sent=t,this.done=!1,this.delegate=null,this.method="next",this.arg=t,this.tryEntries.forEach(N),!r)for(var e in this)"t"===e.charAt(0)&&i.call(this,e)&&!isNaN(+e.slice(1))&&(this[e]=t)},stop:function(){this.done=!0;var t=this.tryEntries[0].completion;if("throw"===t.type)throw t.arg;return this.rval},dispatchException:function(r){if(this.done)throw r;var e=this;function n(n,o){return c.type="throw",c.arg=r,e.next=n,o&&(e.method="next",e.arg=t),!!o}for(var o=this.tryEntries.length-1;o>=0;--o){var a=this.tryEntries[o],c=a.completion;if("root"===a.tryLoc)return n("end");if(a.tryLoc<=this.prev){var u=i.call(a,"catchLoc"),f=i.call(a,"finallyLoc");if(u&&f){if(this.prev<a.catchLoc)return n(a.catchLoc,!0);if(this.prev<a.finallyLoc)return n(a.finallyLoc)}else if(u){if(this.prev<a.catchLoc)return n(a.catchLoc,!0)}else{if(!f)throw Error("try statement without catch or finally");if(this.prev<a.finallyLoc)return n(a.finallyLoc)}}}},abrupt:function(t,r){for(var e=this.tryEntries.length-1;e>=0;--e){var n=this.tryEntries[e];if(n.tryLoc<=this.prev&&i.call(n,"finallyLoc")&&this.prev<n.finallyLoc){var o=n;break}}o&&("break"===t||"continue"===t)&&o.tryLoc<=r&&r<=o.finallyLoc&&(o=null);var a=o?o.completion:{};return a.type=t,a.arg=r,o?(this.method="next",this.next=o.finallyLoc,m):this.complete(a)},complete:function(t,r){if("throw"===t.type)throw t.arg;return"break"===t.type||"continue"===t.type?this.next=t.arg:"return"===t.type?(this.rval=this.arg=t.arg,this.method="return",this.next="end"):"normal"===t.type&&r&&(this.next=r),m},finish:function(t){for(var r=this.tryEntries.length-1;r>=0;--r){var e=this.tryEntries[r];if(e.finallyLoc===t)return this.complete(e.completion,e.afterLoc),N(e),m}},catch:function(t){for(var r=this.tryEntries.length-1;r>=0;--r){var e=this.tryEntries[r];if(e.tryLoc===t){var n=e.completion;if("throw"===n.type){var o=n.arg;N(e)}return o}}throw Error("illegal catch attempt")},delegateYield:function(r,e,n){return this.delegate={iterator:G(r),resultName:e,nextLoc:n},"next"===this.method&&(this.arg=t),m}},n}function n(t,r,e,n,o,i,a){try{var c=t[i](a),u=c.value}catch(t){return void e(t)}c.done?r(u):Promise.resolve(u).then(n,o)}function o(t){return function(){var r=this,e=arguments;return new Promise((function(o,i){var a=t.apply(r,e);function c(t){n(a,o,i,c,u,"next",t)}function u(t){n(a,o,i,c,u,"throw",t)}c(void 0)}))}}var i=function(t){return new Promise((function(r,e){var n=new FileReader;n.onload=function(){r(n.result)},n.onerror=function(t){var r=t.target.error.code;e(Error("File could not be read! Code=".concat(r)))},n.readAsArrayBuffer(t)}))},a=function(){var t=o(e().mark((function t(r){var n,c,u;return e().wrap((function(t){for(;;)switch(t.prev=t.next){case 0:if(n=r,void 0!==r){t.next=3;break}return t.abrupt("return","undefined");case 3:if("string"!=typeof r){t.next=16;break}if(!/data:image\/([a-zA-Z]*);base64,([^"]*)/.test(r)){t.next=8;break}n=atob(r.split(",")[1]).split("").map((function(t){return t.charCodeAt(0)})),t.next=14;break;case 8:return t.next=10,fetch(r);case 10:return c=t.sent,t.next=13,c.arrayBuffer();case 13:n=t.sent;case 14:t.next=43;break;case 16:if(!("undefined"!=typeof HTMLElement&&r instanceof HTMLElement)){t.next=30;break}if("IMG"!==r.tagName){t.next=21;break}return t.next=20,a(r.src);case 20:n=t.sent;case 21:if("VIDEO"!==r.tagName){t.next=25;break}return t.next=24,a(r.poster);case 24:n=t.sent;case 25:if("CANVAS"!==r.tagName){t.next=28;break}return t.next=28,new Promise((function(t){r.toBlob(function(){var r=o(e().mark((function r(o){return e().wrap((function(r){for(;;)switch(r.prev=r.next){case 0:return r.next=2,i(o);case 2:n=r.sent,t();case 4:case"end":return r.stop()}}),r)})));return function(t){return r.apply(this,arguments)}}())}));case 28:t.next=43;break;case 30:if(!("undefined"!=typeof OffscreenCanvas&&r instanceof OffscreenCanvas)){t.next=39;break}return t.next=33,r.convertToBlob();case 33:return u=t.sent,t.next=36,i(u);case 36:n=t.sent,t.next=43;break;case 39:if(!(r instanceof File||r instanceof Blob)){t.next=43;break}return t.next=42,i(r);case 42:n=t.sent;case 43:return t.abrupt("return",new Uint8Array(n));case 44:case"end":return t.stop()}}),t)})));return function(r){return t.apply(this,arguments)}}();t.exports=a},192:t=>{"use strict";t.exports={AFR:"afr",AMH:"amh",ARA:"ara",ASM:"asm",AZE:"aze",AZE_CYRL:"aze_cyrl",BEL:"bel",BEN:"ben",BOD:"bod",BOS:"bos",BUL:"bul",CAT:"cat",CEB:"ceb",CES:"ces",CHI_SIM:"chi_sim",CHI_TRA:"chi_tra",CHR:"chr",CYM:"cym",DAN:"dan",DEU:"deu",DZO:"dzo",ELL:"ell",ENG:"eng",ENM:"enm",EPO:"epo",EST:"est",EUS:"eus",FAS:"fas",FIN:"fin",FRA:"fra",FRK:"frk",FRM:"frm",GLE:"gle",GLG:"glg",GRC:"grc",GUJ:"guj",HAT:"hat",HEB:"heb",HIN:"hin",HRV:"hrv",HUN:"hun",IKU:"iku",IND:"ind",ISL:"isl",ITA:"ita",ITA_OLD:"ita_old",JAV:"jav",JPN:"jpn",KAN:"kan",KAT:"kat",KAT_OLD:"kat_old",KAZ:"kaz",KHM:"khm",KIR:"kir",KOR:"kor",KUR:"kur",LAO:"lao",LAT:"lat",LAV:"lav",LIT:"lit",MAL:"mal",MAR:"mar",MKD:"mkd",MLT:"mlt",MSA:"msa",MYA:"mya",NEP:"nep",NLD:"nld",NOR:"nor",ORI:"ori",PAN:"pan",POL:"pol",POR:"por",PUS:"pus",RON:"ron",RUS:"rus",SAN:"san",SIN:"sin",SLK:"slk",SLV:"slv",SPA:"spa",SPA_OLD:"spa_old",SQI:"sqi",SRP:"srp",SRP_LATN:"srp_latn",SWA:"swa",SWE:"swe",SYR:"syr",TAM:"tam",TEL:"tel",TGK:"tgk",TGL:"tgl",THA:"tha",TIR:"tir",TUR:"tur",UIG:"uig",UKR:"ukr",URD:"urd",UZB:"uzb",UZB_CYRL:"uzb_cyrl",VIE:"vie",YID:"yid"}},286:t=>{"use strict";t.exports={workerBlobURL:!0,logger:function(){}}},318:t=>{"use strict";t.exports=function(t){var r,e=t.workerPath,n=t.workerBlobURL;if(Blob&&URL&&n){var o=new Blob(['importScripts("'.concat(e,'");')],{type:"application/javascript"});r=new Worker(URL.createObjectURL(o))}else r=new Worker(e);return r}},330:t=>{"use strict";t.exports={rE:"7.0.0"}},364:function(t,r,e){"use strict";function n(t){return n="function"==typeof Symbol&&"symbol"==typeof Symbol.iterator?function(t){return typeof t}:function(t){return t&&"function"==typeof Symbol&&t.constructor===Symbol&&t!==Symbol.prototype?"symbol":typeof t},n(t)}var o=this;function i(){i=function(){return r};var t,r={},e=Object.prototype,o=e.hasOwnProperty,a=Object.defineProperty||function(t,r,e){t[r]=e.value},c="function"==typeof Symbol?Symbol:{},u=c.iterator||"@@iterator",f=c.asyncIterator||"@@asyncIterator",s=c.toStringTag||"@@toStringTag";function l(t,r,e){return Object.defineProperty(t,r,{value:e,enumerable:!0,configurable:!0,writable:!0}),t[r]}try{l({},"")}catch(t){l=function(t,r,e){return t[r]=e}}function h(t,r,e,n){var o=r&&r.prototype instanceof b?r:b,i=Object.create(o.prototype),c=new A(n||[]);return a(i,"_invoke",{value:_(t,e,c)}),i}function p(t,r,e){try{return{type:"normal",arg:t.call(r,e)}}catch(t){return{type:"throw",arg:t}}}r.wrap=h;var y="suspendedStart",v="suspendedYield",d="executing",g="completed",m={};function b(){}function w(){}function L(){}var x={};l(x,u,(function(){return this}));var E=Object.getPrototypeOf,O=E&&E(E(G([])));O&&O!==e&&o.call(O,u)&&(x=O);var S=L.prototype=b.prototype=Object.create(x);function j(t){["next","throw","return"].forEach((function(r){l(t,r,(function(t){return this._invoke(r,t)}))}))}function P(t,r){function e(i,a,c,u){var f=p(t[i],t,a);if("throw"!==f.type){var s=f.arg,l=s.value;return l&&"object"==n(l)&&o.call(l,"__await")?r.resolve(l.__await).then((function(t){e("next",t,c,u)}),(function(t){e("throw",t,c,u)})):r.resolve(l).then((function(t){s.value=t,c(s)}),(function(t){return e("throw",t,c,u)}))}u(f.arg)}var i;a(this,"_invoke",{value:function(t,n){function o(){return new r((function(r,o){e(t,n,r,o)}))}return i=i?i.then(o,o):o()}})}function _(r,e,n){var o=y;return function(i,a){if(o===d)throw Error("Generator is already running");if(o===g){if("throw"===i)throw a;return{value:t,done:!0}}for(n.method=i,n.arg=a;;){var c=n.delegate;if(c){var u=k(c,n);if(u){if(u===m)continue;return u}}if("next"===n.method)n.sent=n._sent=n.arg;else if("throw"===n.method){if(o===y)throw o=g,n.arg;n.dispatchException(n.arg)}else"return"===n.method&&n.abrupt("return",n.arg);o=d;var f=p(r,e,n);if("normal"===f.type){if(o=n.done?g:v,f.arg===m)continue;return{value:f.arg,done:n.done}}"throw"===f.type&&(o=g,n.method="throw",n.arg=f.arg)}}}function k(r,e){var n=e.method,o=r.iterator[n];if(o===t)return e.delegate=null,"throw"===n&&r.iterator.return&&(e.method="return",e.arg=t,k(r,e),"throw"===e.method)||"return"!==n&&(e.method="throw",e.arg=new TypeError("The iterator does not provide a '"+n+"' method")),m;var i=p(o,r.iterator,e.arg);if("throw"===i.type)return e.method="throw",e.arg=i.arg,e.delegate=null,m;var a=i.arg;return a?a.done?(e[r.resultName]=a.value,e.next=r.nextLoc,"return"!==e.method&&(e.method="next",e.arg=t),e.delegate=null,m):a:(e.method="throw",e.arg=new TypeError("iterator result is not an object"),e.delegate=null,m)}function T(t){var r={tryLoc:t[0]};1 in t&&(r.catchLoc=t[1]),2 in t&&(r.finallyLoc=t[2],r.afterLoc=t[3]),this.tryEntries.push(r)}function N(t){var r=t.completion||{};r.type="normal",delete r.arg,t.completion=r}function A(t){this.tryEntries=[{tryLoc:"root"}],t.forEach(T,this),this.reset(!0)}function G(r){if(r||""===r){var e=r[u];if(e)return e.call(r);if("function"==typeof r.next)return r;if(!isNaN(r.length)){var i=-1,a=function e(){for(;++i<r.length;)if(o.call(r,i))return e.value=r[i],e.done=!1,e;return e.value=t,e.done=!0,e};return a.next=a}}throw new TypeError(n(r)+" is not iterable")}return w.prototype=L,a(S,"constructor",{value:L,configurable:!0}),a(L,"constructor",{value:w,configurable:!0}),w.displayName=l(L,s,"GeneratorFunction"),r.isGeneratorFunction=function(t){var r="function"==typeof t&&t.constructor;return!!r&&(r===w||"GeneratorFunction"===(r.displayName||r.name))},r.mark=function(t){return Object.setPrototypeOf?Object.setPrototypeOf(t,L):(t.__proto__=L,l(t,s,"GeneratorFunction")),t.prototype=Object.create(S),t},r.awrap=function(t){return{__await:t}},j(P.prototype),l(P.prototype,f,(function(){return this})),r.AsyncIterator=P,r.async=function(t,e,n,o,i){void 0===i&&(i=Promise);var a=new P(h(t,e,n,o),i);return r.isGeneratorFunction(e)?a:a.next().then((function(t){return t.done?t.value:a.next()}))},j(S),l(S,s,"Generator"),l(S,u,(function(){return this})),l(S,"toString",(function(){return"[object Generator]"})),r.keys=function(t){var r=Object(t),e=[];for(var n in r)e.push(n);return e.reverse(),function t(){for(;e.length;){var n=e.pop();if(n in r)return t.value=n,t.done=!1,t}return t.done=!0,t}},r.values=G,A.prototype={constructor:A,reset:function(r){if(this.prev=0,this.next=0,this.sent=this._sent=t,this.done=!1,this.delegate=null,this.method="next",this.arg=t,this.tryEntries.forEach(N),!r)for(var e in this)"t"===e.charAt(0)&&o.call(this,e)&&!isNaN(+e.slice(1))&&(this[e]=t)},stop:function(){this.done=!0;var t=this.tryEntries[0].completion;if("throw"===t.type)throw t.arg;return this.rval},dispatchException:function(r){if(this.done)throw r;var e=this;function n(n,o){return c.type="throw",c.arg=r,e.next=n,o&&(e.method="next",e.arg=t),!!o}for(var i=this.tryEntries.length-1;i>=0;--i){var a=this.tryEntries[i],c=a.completion;if("root"===a.tryLoc)return n("end");if(a.tryLoc<=this.prev){var u=o.call(a,"catchLoc"),f=o.call(a,"finallyLoc");if(u&&f){if(this.prev<a.catchLoc)return n(a.catchLoc,!0);if(this.prev<a.finallyLoc)return n(a.finallyLoc)}else if(u){if(this.prev<a.catchLoc)return n(a.catchLoc,!0)}else{if(!f)throw Error("try statement without catch or finally");if(this.prev<a.finallyLoc)return n(a.finallyLoc)}}}},abrupt:function(t,r){for(var e=this.tryEntries.length-1;e>=0;--e){var n=this.tryEntries[e];if(n.tryLoc<=this.prev&&o.call(n,"finallyLoc")&&this.prev<n.finallyLoc){var i=n;break}}i&&("break"===t||"continue"===t)&&i.tryLoc<=r&&r<=i.finallyLoc&&(i=null);var a=i?i.completion:{};return a.type=t,a.arg=r,i?(this.method="next",this.next=i.finallyLoc,m):this.complete(a)},complete:function(t,r){if("throw"===t.type)throw t.arg;return"break"===t.type||"continue"===t.type?this.next=t.arg:"return"===t.type?(this.rval=this.arg=t.arg,this.method="return",this.next="end"):"normal"===t.type&&r&&(this.next=r),m},finish:function(t){for(var r=this.tryEntries.length-1;r>=0;--r){var e=this.tryEntries[r];if(e.finallyLoc===t)return this.complete(e.completion,e.afterLoc),N(e),m}},catch:function(t){for(var r=this.tryEntries.length-1;r>=0;--r){var e=this.tryEntries[r];if(e.tryLoc===t){var n=e.completion;if("throw"===n.type){var o=n.arg;N(e)}return o}}throw Error("illegal catch attempt")},delegateYield:function(r,e,n){return this.delegate={iterator:G(r),resultName:e,nextLoc:n},"next"===this.method&&(this.arg=t),m}},r}function a(t,r){(null==r||r>t.length)&&(r=t.length);for(var e=0,n=Array(r);e<r;e++)n[e]=t[e];return n}function c(t,r,e,n,o,i,a){try{var c=t[i](a),u=c.value}catch(t){return void e(t)}c.done?r(u):Promise.resolve(u).then(n,o)}function u(t){return function(){var r=this,e=arguments;return new Promise((function(n,o){var i=t.apply(r,e);function a(t){c(i,n,o,a,u,"next",t)}function u(t){c(i,n,o,a,u,"throw",t)}a(void 0)}))}}var f=e(910),s=e(65).log,l=e(70),h=0;t.exports=function(){var t=l("Scheduler",h),r={},e={},n=[];h+=1;var c=function(){return Object.keys(r).length},p=function(){if(0!==n.length)for(var t=Object.keys(r),o=0;o<t.length;o+=1)if(void 0===e[t[o]]){n[0](r[t[o]]);break}},y=function(r,c){return new Promise((function(l,h){var y=f({action:r,payload:c});n.push(function(){var t=u(i().mark((function t(u){return i().wrap((function(t){for(;;)switch(t.prev=t.next){case 0:return n.shift(),e[u.id]=y,t.prev=2,t.t0=l,t.next=6,u[r].apply(o,[].concat(function(t){if(Array.isArray(t))return a(t)}(i=c)||function(t){if("undefined"!=typeof Symbol&&null!=t[Symbol.iterator]||null!=t["@@iterator"])return Array.from(t)}(i)||function(t,r){if(t){if("string"==typeof t)return a(t,r);var e={}.toString.call(t).slice(8,-1);return"Object"===e&&t.constructor&&(e=t.constructor.name),"Map"===e||"Set"===e?Array.from(t):"Arguments"===e||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(e)?a(t,r):void 0}}(i)||function(){throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.")}(),[y.id]));case 6:t.t1=t.sent,(0,t.t0)(t.t1),t.next=13;break;case 10:t.prev=10,t.t2=t.catch(2),h(t.t2);case 13:return t.prev=13,delete e[u.id],p(),t.finish(13);case 17:case"end":return t.stop()}var i}),t,null,[[2,10,13,17]])})));return function(r){return t.apply(this,arguments)}}()),s("[".concat(t,"]: Add ").concat(y.id," to JobQueue")),s("[".concat(t,"]: JobQueue length=").concat(n.length)),p()}))},v=function(){var r=u(i().mark((function r(e){var n,o,a,u=arguments;return i().wrap((function(r){for(;;)switch(r.prev=r.next){case 0:if(0!==c()){r.next=2;break}throw Error("[".concat(t,"]: You need to have at least one worker before adding jobs"));case 2:for(n=u.length,o=new Array(n>1?n-1:0),a=1;a<n;a++)o[a-1]=u[a];return r.abrupt("return",y(e,o));case 4:case"end":return r.stop()}}),r)})));return function(t){return r.apply(this,arguments)}}(),d=function(){var t=u(i().mark((function t(){return i().wrap((function(t){for(;;)switch(t.prev=t.next){case 0:Object.keys(r).forEach(function(){var t=u(i().mark((function t(e){return i().wrap((function(t){for(;;)switch(t.prev=t.next){case 0:return t.next=2,r[e].terminate();case 2:case"end":return t.stop()}}),t)})));return function(r){return t.apply(this,arguments)}}()),n=[];case 2:case"end":return t.stop()}}),t)})));return function(){return t.apply(this,arguments)}}();return{addWorker:function(e){return r[e.id]=e,s("[".concat(t,"]: Add ").concat(e.id)),s("[".concat(t,"]: Number of workers=").concat(c())),p(),e.id},addJob:v,terminate:d,getQueueLen:function(){return n.length},getNumWorkers:c}}},523:(t,r,e)=>{"use strict";var n=e(830),o=e(318),i=e(862),a=e(727),c=e(753),u=e(130);t.exports={defaultOptions:n,spawnWorker:o,terminateWorker:i,onMessage:a,send:c,loadImage:u}},535:(t,r,e)=>{"use strict";function n(t){return n="function"==typeof Symbol&&"symbol"==typeof Symbol.iterator?function(t){return typeof t}:function(t){return t&&"function"==typeof Symbol&&t.constructor===Symbol&&t!==Symbol.prototype?"symbol":typeof t},n(t)}function o(){o=function(){return r};var t,r={},e=Object.prototype,i=e.hasOwnProperty,a=Object.defineProperty||function(t,r,e){t[r]=e.value},c="function"==typeof Symbol?Symbol:{},u=c.iterator||"@@iterator",f=c.asyncIterator||"@@asyncIterator",s=c.toStringTag||"@@toStringTag";function l(t,r,e){return Object.defineProperty(t,r,{value:e,enumerable:!0,configurable:!0,writable:!0}),t[r]}try{l({},"")}catch(t){l=function(t,r,e){return t[r]=e}}function h(t,r,e,n){var o=r&&r.prototype instanceof b?r:b,i=Object.create(o.prototype),c=new A(n||[]);return a(i,"_invoke",{value:_(t,e,c)}),i}function p(t,r,e){try{return{type:"normal",arg:t.call(r,e)}}catch(t){return{type:"throw",arg:t}}}r.wrap=h;var y="suspendedStart",v="suspendedYield",d="executing",g="completed",m={};function b(){}function w(){}function L(){}var x={};l(x,u,(function(){return this}));var E=Object.getPrototypeOf,O=E&&E(E(G([])));O&&O!==e&&i.call(O,u)&&(x=O);var S=L.prototype=b.prototype=Object.create(x);function j(t){["next","throw","return"].forEach((function(r){l(t,r,(function(t){return this._invoke(r,t)}))}))}function P(t,r){function e(o,a,c,u){var f=p(t[o],t,a);if("throw"!==f.type){var s=f.arg,l=s.value;return l&&"object"==n(l)&&i.call(l,"__await")?r.resolve(l.__await).then((function(t){e("next",t,c,u)}),(function(t){e("throw",t,c,u)})):r.resolve(l).then((function(t){s.value=t,c(s)}),(function(t){return e("throw",t,c,u)}))}u(f.arg)}var o;a(this,"_invoke",{value:function(t,n){function i(){return new r((function(r,o){e(t,n,r,o)}))}return o=o?o.then(i,i):i()}})}function _(r,e,n){var o=y;return function(i,a){if(o===d)throw Error("Generator is already running");if(o===g){if("throw"===i)throw a;return{value:t,done:!0}}for(n.method=i,n.arg=a;;){var c=n.delegate;if(c){var u=k(c,n);if(u){if(u===m)continue;return u}}if("next"===n.method)n.sent=n._sent=n.arg;else if("throw"===n.method){if(o===y)throw o=g,n.arg;n.dispatchException(n.arg)}else"return"===n.method&&n.abrupt("return",n.arg);o=d;var f=p(r,e,n);if("normal"===f.type){if(o=n.done?g:v,f.arg===m)continue;return{value:f.arg,done:n.done}}"throw"===f.type&&(o=g,n.method="throw",n.arg=f.arg)}}}function k(r,e){var n=e.method,o=r.iterator[n];if(o===t)return e.delegate=null,"throw"===n&&r.iterator.return&&(e.method="return",e.arg=t,k(r,e),"throw"===e.method)||"return"!==n&&(e.method="throw",e.arg=new TypeError("The iterator does not provide a '"+n+"' method")),m;var i=p(o,r.iterator,e.arg);if("throw"===i.type)return e.method="throw",e.arg=i.arg,e.delegate=null,m;var a=i.arg;return a?a.done?(e[r.resultName]=a.value,e.next=r.nextLoc,"return"!==e.method&&(e.method="next",e.arg=t),e.delegate=null,m):a:(e.method="throw",e.arg=new TypeError("iterator result is not an object"),e.delegate=null,m)}function T(t){var r={tryLoc:t[0]};1 in t&&(r.catchLoc=t[1]),2 in t&&(r.finallyLoc=t[2],r.afterLoc=t[3]),this.tryEntries.push(r)}function N(t){var r=t.completion||{};r.type="normal",delete r.arg,t.completion=r}function A(t){this.tryEntries=[{tryLoc:"root"}],t.forEach(T,this),this.reset(!0)}function G(r){if(r||""===r){var e=r[u];if(e)return e.call(r);if("function"==typeof r.next)return r;if(!isNaN(r.length)){var o=-1,a=function e(){for(;++o<r.length;)if(i.call(r,o))return e.value=r[o],e.done=!1,e;return e.value=t,e.done=!0,e};return a.next=a}}throw new TypeError(n(r)+" is not iterable")}return w.prototype=L,a(S,"constructor",{value:L,configurable:!0}),a(L,"constructor",{value:w,configurable:!0}),w.displayName=l(L,s,"GeneratorFunction"),r.isGeneratorFunction=function(t){var r="function"==typeof t&&t.constructor;return!!r&&(r===w||"GeneratorFunction"===(r.displayName||r.name))},r.mark=function(t){return Object.setPrototypeOf?Object.setPrototypeOf(t,L):(t.__proto__=L,l(t,s,"GeneratorFunction")),t.prototype=Object.create(S),t},r.awrap=function(t){return{__await:t}},j(P.prototype),l(P.prototype,f,(function(){return this})),r.AsyncIterator=P,r.async=function(t,e,n,o,i){void 0===i&&(i=Promise);var a=new P(h(t,e,n,o),i);return r.isGeneratorFunction(e)?a:a.next().then((function(t){return t.done?t.value:a.next()}))},j(S),l(S,s,"Generator"),l(S,u,(function(){return this})),l(S,"toString",(function(){return"[object Generator]"})),r.keys=function(t){var r=Object(t),e=[];for(var n in r)e.push(n);return e.reverse(),function t(){for(;e.length;){var n=e.pop();if(n in r)return t.value=n,t.done=!1,t}return t.done=!0,t}},r.values=G,A.prototype={constructor:A,reset:function(r){if(this.prev=0,this.next=0,this.sent=this._sent=t,this.done=!1,this.delegate=null,this.method="next",this.arg=t,this.tryEntries.forEach(N),!r)for(var e in this)"t"===e.charAt(0)&&i.call(this,e)&&!isNaN(+e.slice(1))&&(this[e]=t)},stop:function(){this.done=!0;var t=this.tryEntries[0].completion;if("throw"===t.type)throw t.arg;return this.rval},dispatchException:function(r){if(this.done)throw r;var e=this;function n(n,o){return c.type="throw",c.arg=r,e.next=n,o&&(e.method="next",e.arg=t),!!o}for(var o=this.tryEntries.length-1;o>=0;--o){var a=this.tryEntries[o],c=a.completion;if("root"===a.tryLoc)return n("end");if(a.tryLoc<=this.prev){var u=i.call(a,"catchLoc"),f=i.call(a,"finallyLoc");if(u&&f){if(this.prev<a.catchLoc)return n(a.catchLoc,!0);if(this.prev<a.finallyLoc)return n(a.finallyLoc)}else if(u){if(this.prev<a.catchLoc)return n(a.catchLoc,!0)}else{if(!f)throw Error("try statement without catch or finally");if(this.prev<a.finallyLoc)return n(a.finallyLoc)}}}},abrupt:function(t,r){for(var e=this.tryEntries.length-1;e>=0;--e){var n=this.tryEntries[e];if(n.tryLoc<=this.prev&&i.call(n,"finallyLoc")&&this.prev<n.finallyLoc){var o=n;break}}o&&("break"===t||"continue"===t)&&o.tryLoc<=r&&r<=o.finallyLoc&&(o=null);var a=o?o.completion:{};return a.type=t,a.arg=r,o?(this.method="next",this.next=o.finallyLoc,m):this.complete(a)},complete:function(t,r){if("throw"===t.type)throw t.arg;return"break"===t.type||"continue"===t.type?this.next=t.arg:"return"===t.type?(this.rval=this.arg=t.arg,this.method="return",this.next="end"):"normal"===t.type&&r&&(this.next=r),m},finish:function(t){for(var r=this.tryEntries.length-1;r>=0;--r){var e=this.tryEntries[r];if(e.finallyLoc===t)return this.complete(e.completion,e.afterLoc),N(e),m}},catch:function(t){for(var r=this.tryEntries.length-1;r>=0;--r){var e=this.tryEntries[r];if(e.tryLoc===t){var n=e.completion;if("throw"===n.type){var o=n.arg;N(e)}return o}}throw Error("illegal catch attempt")},delegateYield:function(r,e,n){return this.delegate={iterator:G(r),resultName:e,nextLoc:n},"next"===this.method&&(this.arg=t),m}},r}function i(t,r,e,n,o,i,a){try{var c=t[i](a),u=c.value}catch(t){return void e(t)}c.done?r(u):Promise.resolve(u).then(n,o)}function a(t){return function(){var r=this,e=arguments;return new Promise((function(n,o){var a=t.apply(r,e);function c(t){i(a,n,o,c,u,"next",t)}function u(t){i(a,n,o,c,u,"throw",t)}c(void 0)}))}}var c=e(603),u=function(){var t=a(o().mark((function t(r,e,n){var i;return o().wrap((function(t){for(;;)switch(t.prev=t.next){case 0:return t.next=2,c(e,1,n);case 2:return i=t.sent,t.abrupt("return",i.recognize(r).finally(a(o().mark((function t(){return o().wrap((function(t){for(;;)switch(t.prev=t.next){case 0:return t.next=2,i.terminate();case 2:case"end":return t.stop()}}),t)})))));case 4:case"end":return t.stop()}}),t)})));return function(r,e,n){return t.apply(this,arguments)}}(),f=function(){var t=a(o().mark((function t(r,e){var n;return o().wrap((function(t){for(;;)switch(t.prev=t.next){case 0:return t.next=2,c("osd",0,e);case 2:return n=t.sent,t.abrupt("return",n.detect(r).finally(a(o().mark((function t(){return o().wrap((function(t){for(;;)switch(t.prev=t.next){case 0:return t.next=2,n.terminate();case 2:case"end":return t.stop()}}),t)})))));case 4:case"end":return t.stop()}}),t)})));return function(r,e){return t.apply(this,arguments)}}();t.exports={recognize:u,detect:f}},603:(t,r,e)=>{"use strict";function n(t){return n="function"==typeof Symbol&&"symbol"==typeof Symbol.iterator?function(t){return typeof t}:function(t){return t&&"function"==typeof Symbol&&t.constructor===Symbol&&t!==Symbol.prototype?"symbol":typeof t},n(t)}var o=["logger","errorHandler"];function i(){i=function(){return r};var t,r={},e=Object.prototype,o=e.hasOwnProperty,a=Object.defineProperty||function(t,r,e){t[r]=e.value},c="function"==typeof Symbol?Symbol:{},u=c.iterator||"@@iterator",f=c.asyncIterator||"@@asyncIterator",s=c.toStringTag||"@@toStringTag";function l(t,r,e){return Object.defineProperty(t,r,{value:e,enumerable:!0,configurable:!0,writable:!0}),t[r]}try{l({},"")}catch(t){l=function(t,r,e){return t[r]=e}}function h(t,r,e,n){var o=r&&r.prototype instanceof b?r:b,i=Object.create(o.prototype),c=new A(n||[]);return a(i,"_invoke",{value:_(t,e,c)}),i}function p(t,r,e){try{return{type:"normal",arg:t.call(r,e)}}catch(t){return{type:"throw",arg:t}}}r.wrap=h;var y="suspendedStart",v="suspendedYield",d="executing",g="completed",m={};function b(){}function w(){}function L(){}var x={};l(x,u,(function(){return this}));var E=Object.getPrototypeOf,O=E&&E(E(G([])));O&&O!==e&&o.call(O,u)&&(x=O);var S=L.prototype=b.prototype=Object.create(x);function j(t){["next","throw","return"].forEach((function(r){l(t,r,(function(t){return this._invoke(r,t)}))}))}function P(t,r){function e(i,a,c,u){var f=p(t[i],t,a);if("throw"!==f.type){var s=f.arg,l=s.value;return l&&"object"==n(l)&&o.call(l,"__await")?r.resolve(l.__await).then((function(t){e("next",t,c,u)}),(function(t){e("throw",t,c,u)})):r.resolve(l).then((function(t){s.value=t,c(s)}),(function(t){return e("throw",t,c,u)}))}u(f.arg)}var i;a(this,"_invoke",{value:function(t,n){function o(){return new r((function(r,o){e(t,n,r,o)}))}return i=i?i.then(o,o):o()}})}function _(r,e,n){var o=y;return function(i,a){if(o===d)throw Error("Generator is already running");if(o===g){if("throw"===i)throw a;return{value:t,done:!0}}for(n.method=i,n.arg=a;;){var c=n.delegate;if(c){var u=k(c,n);if(u){if(u===m)continue;return u}}if("next"===n.method)n.sent=n._sent=n.arg;else if("throw"===n.method){if(o===y)throw o=g,n.arg;n.dispatchException(n.arg)}else"return"===n.method&&n.abrupt("return",n.arg);o=d;var f=p(r,e,n);if("normal"===f.type){if(o=n.done?g:v,f.arg===m)continue;return{value:f.arg,done:n.done}}"throw"===f.type&&(o=g,n.method="throw",n.arg=f.arg)}}}function k(r,e){var n=e.method,o=r.iterator[n];if(o===t)return e.delegate=null,"throw"===n&&r.iterator.return&&(e.method="return",e.arg=t,k(r,e),"throw"===e.method)||"return"!==n&&(e.method="throw",e.arg=new TypeError("The iterator does not provide a '"+n+"' method")),m;var i=p(o,r.iterator,e.arg);if("throw"===i.type)return e.method="throw",e.arg=i.arg,e.delegate=null,m;var a=i.arg;return a?a.done?(e[r.resultName]=a.value,e.next=r.nextLoc,"return"!==e.method&&(e.method="next",e.arg=t),e.delegate=null,m):a:(e.method="throw",e.arg=new TypeError("iterator result is not an object"),e.delegate=null,m)}function T(t){var r={tryLoc:t[0]};1 in t&&(r.catchLoc=t[1]),2 in t&&(r.finallyLoc=t[2],r.afterLoc=t[3]),this.tryEntries.push(r)}function N(t){var r=t.completion||{};r.type="normal",delete r.arg,t.completion=r}function A(t){this.tryEntries=[{tryLoc:"root"}],t.forEach(T,this),this.reset(!0)}function G(r){if(r||""===r){var e=r[u];if(e)return e.call(r);if("function"==typeof r.next)return r;if(!isNaN(r.length)){var i=-1,a=function e(){for(;++i<r.length;)if(o.call(r,i))return e.value=r[i],e.done=!1,e;return e.value=t,e.done=!0,e};return a.next=a}}throw new TypeError(n(r)+" is not iterable")}return w.prototype=L,a(S,"constructor",{value:L,configurable:!0}),a(L,"constructor",{value:w,configurable:!0}),w.displayName=l(L,s,"GeneratorFunction"),r.isGeneratorFunction=function(t){var r="function"==typeof t&&t.constructor;return!!r&&(r===w||"GeneratorFunction"===(r.displayName||r.name))},r.mark=function(t){return Object.setPrototypeOf?Object.setPrototypeOf(t,L):(t.__proto__=L,l(t,s,"GeneratorFunction")),t.prototype=Object.create(S),t},r.awrap=function(t){return{__await:t}},j(P.prototype),l(P.prototype,f,(function(){return this})),r.AsyncIterator=P,r.async=function(t,e,n,o,i){void 0===i&&(i=Promise);var a=new P(h(t,e,n,o),i);return r.isGeneratorFunction(e)?a:a.next().then((function(t){return t.done?t.value:a.next()}))},j(S),l(S,s,"Generator"),l(S,u,(function(){return this})),l(S,"toString",(function(){return"[object Generator]"})),r.keys=function(t){var r=Object(t),e=[];for(var n in r)e.push(n);return e.reverse(),function t(){for(;e.length;){var n=e.pop();if(n in r)return t.value=n,t.done=!1,t}return t.done=!0,t}},r.values=G,A.prototype={constructor:A,reset:function(r){if(this.prev=0,this.next=0,this.sent=this._sent=t,this.done=!1,this.delegate=null,this.method="next",this.arg=t,this.tryEntries.forEach(N),!r)for(var e in this)"t"===e.charAt(0)&&o.call(this,e)&&!isNaN(+e.slice(1))&&(this[e]=t)},stop:function(){this.done=!0;var t=this.tryEntries[0].completion;if("throw"===t.type)throw t.arg;return this.rval},dispatchException:function(r){if(this.done)throw r;var e=this;function n(n,o){return c.type="throw",c.arg=r,e.next=n,o&&(e.method="next",e.arg=t),!!o}for(var i=this.tryEntries.length-1;i>=0;--i){var a=this.tryEntries[i],c=a.completion;if("root"===a.tryLoc)return n("end");if(a.tryLoc<=this.prev){var u=o.call(a,"catchLoc"),f=o.call(a,"finallyLoc");if(u&&f){if(this.prev<a.catchLoc)return n(a.catchLoc,!0);if(this.prev<a.finallyLoc)return n(a.finallyLoc)}else if(u){if(this.prev<a.catchLoc)return n(a.catchLoc,!0)}else{if(!f)throw Error("try statement without catch or finally");if(this.prev<a.finallyLoc)return n(a.finallyLoc)}}}},abrupt:function(t,r){for(var e=this.tryEntries.length-1;e>=0;--e){var n=this.tryEntries[e];if(n.tryLoc<=this.prev&&o.call(n,"finallyLoc")&&this.prev<n.finallyLoc){var i=n;break}}i&&("break"===t||"continue"===t)&&i.tryLoc<=r&&r<=i.finallyLoc&&(i=null);var a=i?i.completion:{};return a.type=t,a.arg=r,i?(this.method="next",this.next=i.finallyLoc,m):this.complete(a)},complete:function(t,r){if("throw"===t.type)throw t.arg;return"break"===t.type||"continue"===t.type?this.next=t.arg:"return"===t.type?(this.rval=this.arg=t.arg,this.method="return",this.next="end"):"normal"===t.type&&r&&(this.next=r),m},finish:function(t){for(var r=this.tryEntries.length-1;r>=0;--r){var e=this.tryEntries[r];if(e.finallyLoc===t)return this.complete(e.completion,e.afterLoc),N(e),m}},catch:function(t){for(var r=this.tryEntries.length-1;r>=0;--r){var e=this.tryEntries[r];if(e.tryLoc===t){var n=e.completion;if("throw"===n.type){var o=n.arg;N(e)}return o}}throw Error("illegal catch attempt")},delegateYield:function(r,e,n){return this.delegate={iterator:G(r),resultName:e,nextLoc:n},"next"===this.method&&(this.arg=t),m}},r}function a(t,r){(null==r||r>t.length)&&(r=t.length);for(var e=0,n=Array(r);e<r;e++)n[e]=t[e];return n}function c(t,r){var e=Object.keys(t);if(Object.getOwnPropertySymbols){var n=Object.getOwnPropertySymbols(t);r&&(n=n.filter((function(r){return Object.getOwnPropertyDescriptor(t,r).enumerable}))),e.push.apply(e,n)}return e}function u(t){for(var r=1;r<arguments.length;r++){var e=null!=arguments[r]?arguments[r]:{};r%2?c(Object(e),!0).forEach((function(r){f(t,r,e[r])})):Object.getOwnPropertyDescriptors?Object.defineProperties(t,Object.getOwnPropertyDescriptors(e)):c(Object(e)).forEach((function(r){Object.defineProperty(t,r,Object.getOwnPropertyDescriptor(e,r))}))}return t}function f(t,r,e){return(r=function(t){var r=function(t){if("object"!=n(t)||!t)return t;var r=t[Symbol.toPrimitive];if(void 0!==r){var e=r.call(t,"string");if("object"!=n(e))return e;throw new TypeError("@@toPrimitive must return a primitive value.")}return String(t)}(t);return"symbol"==n(r)?r:r+""}(r))in t?Object.defineProperty(t,r,{value:e,enumerable:!0,configurable:!0,writable:!0}):t[r]=e,t}function s(t,r){if(null==t)return{};var e,n,o=function(t,r){if(null==t)return{};var e={};for(var n in t)if({}.hasOwnProperty.call(t,n)){if(-1!==r.indexOf(n))continue;e[n]=t[n]}return e}(t,r);if(Object.getOwnPropertySymbols){var i=Object.getOwnPropertySymbols(t);for(n=0;n<i.length;n++)e=i[n],-1===r.indexOf(e)&&{}.propertyIsEnumerable.call(t,e)&&(o[e]=t[e])}return o}function l(t,r,e,n,o,i,a){try{var c=t[i](a),u=c.value}catch(t){return void e(t)}c.done?r(u):Promise.resolve(u).then(n,o)}function h(t){return function(){var r=this,e=arguments;return new Promise((function(n,o){var i=t.apply(r,e);function a(t){l(i,n,o,a,c,"next",t)}function c(t){l(i,n,o,a,c,"throw",t)}a(void 0)}))}}var p=e(35),y=e(910),v=e(65).log,d=e(70),g=e(972),m=e(523),b=m.defaultOptions,w=m.spawnWorker,L=m.terminateWorker,x=m.onMessage,E=m.loadImage,O=m.send,S=0;t.exports=h(i().mark((function t(){var r,e,n,c,f,l,m,j,P,_,k,T,N,A,G,I,F,R,D,M,C,U,Y,B,H,K,W,z,J,V,Z,Q,q,X,$=arguments;return i().wrap((function(t){for(;;)switch(t.prev=t.next){case 0:return r=$.length>0&&void 0!==$[0]?$[0]:"eng",e=$.length>1&&void 0!==$[1]?$[1]:g.LSTM_ONLY,n=$.length>2&&void 0!==$[2]?$[2]:{},c=$.length>3&&void 0!==$[3]?$[3]:{},f=d("Worker",S),l=p(u(u({},b),n)),m=l.logger,j=l.errorHandler,P=s(l,o),_={},k="string"==typeof r?r.split("+"):r,T=e,N=c,A=[g.DEFAULT,g.LSTM_ONLY].includes(e)&&!P.legacyCore,F=new Promise((function(t,r){I=t,G=r})),R=function(t){G(t.message)},(D=w(P)).onerror=R,S+=1,M=function(t){var r=t.id,e=t.action,n=t.payload;return new Promise((function(t,o){v("[".concat(f,"]: Start ").concat(r,", action=").concat(e));var i="".concat(e,"-").concat(r);_[i]={resolve:t,reject:o},O(D,{workerId:f,jobId:r,action:e,payload:n})}))},C=function(){return console.warn("`load` is depreciated and should be removed from code (workers now come pre-loaded)")},U=function(t){return M(y({id:t,action:"load",payload:{options:{lstmOnly:A,corePath:P.corePath,logging:P.logging}}}))},Y=function(t,r,e){return M(y({id:e,action:"FS",payload:{method:"writeFile",args:[t,r]}}))},B=function(t,r){return M(y({id:r,action:"FS",payload:{method:"readFile",args:[t,{encoding:"utf8"}]}}))},H=function(t,r){return M(y({id:r,action:"FS",payload:{method:"unlink",args:[t]}}))},K=function(t,r,e){return M(y({id:e,action:"FS",payload:{method:t,args:r}}))},W=function(t,r){return M(y({id:r,action:"loadLanguage",payload:{langs:t,options:{langPath:P.langPath,dataPath:P.dataPath,cachePath:P.cachePath,cacheMethod:P.cacheMethod,gzip:P.gzip,lstmOnly:[g.DEFAULT,g.LSTM_ONLY].includes(T)&&!P.legacyLang}}}))},z=function(t,r,e,n){return M(y({id:n,action:"initialize",payload:{langs:t,oem:r,config:e}}))},J=function(){var t=arguments.length>0&&void 0!==arguments[0]?arguments[0]:"eng",r=arguments.length>1?arguments[1]:void 0,e=arguments.length>2?arguments[2]:void 0,n=arguments.length>3?arguments[3]:void 0;if(A&&[g.TESSERACT_ONLY,g.TESSERACT_LSTM_COMBINED].includes(r))throw Error("Legacy model requested but code missing.");var o=r||T;T=o;var i=e||N;N=i;var c,u=("string"==typeof t?t.split("+"):t).filter((function(t){return!k.includes(t)}));return k.push.apply(k,function(t){if(Array.isArray(t))return a(t)}(c=u)||function(t){if("undefined"!=typeof Symbol&&null!=t[Symbol.iterator]||null!=t["@@iterator"])return Array.from(t)}(c)||function(t,r){if(t){if("string"==typeof t)return a(t,r);var e={}.toString.call(t).slice(8,-1);return"Object"===e&&t.constructor&&(e=t.constructor.name),"Map"===e||"Set"===e?Array.from(t):"Arguments"===e||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(e)?a(t,r):void 0}}(c)||function(){throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.")}()),u.length>0?W(u,n).then((function(){return z(t,o,i,n)})):z(t,o,i,n)},V=function(){return M(y({id:arguments.length>1?arguments[1]:void 0,action:"setParameters",payload:{params:arguments.length>0&&void 0!==arguments[0]?arguments[0]:{}}}))},Z=function(){var t=h(i().mark((function t(r){var e,n,o,a=arguments;return i().wrap((function(t){for(;;)switch(t.prev=t.next){case 0:return e=a.length>1&&void 0!==a[1]?a[1]:{},n=a.length>2&&void 0!==a[2]?a[2]:{text:!0},o=a.length>3?a[3]:void 0,t.t0=M,t.t1=y,t.t2=o,t.next=8,E(r);case 8:return t.t3=t.sent,t.t4=e,t.t5=n,t.t6={image:t.t3,options:t.t4,output:t.t5},t.t7={id:t.t2,action:"recognize",payload:t.t6},t.t8=(0,t.t1)(t.t7),t.abrupt("return",(0,t.t0)(t.t8));case 15:case"end":return t.stop()}}),t)})));return function(r){return t.apply(this,arguments)}}(),Q=function(){var t=h(i().mark((function t(r,e){return i().wrap((function(t){for(;;)switch(t.prev=t.next){case 0:if(!A){t.next=2;break}throw Error("`worker.detect` requires Legacy model, which was not loaded.");case 2:return t.t0=M,t.t1=y,t.t2=e,t.next=7,E(r);case 7:return t.t3=t.sent,t.t4={image:t.t3},t.t5={id:t.t2,action:"detect",payload:t.t4},t.t6=(0,t.t1)(t.t5),t.abrupt("return",(0,t.t0)(t.t6));case 12:case"end":return t.stop()}}),t)})));return function(r,e){return t.apply(this,arguments)}}(),q=function(){var t=h(i().mark((function t(){return i().wrap((function(t){for(;;)switch(t.prev=t.next){case 0:return null!==D&&(L(D),D=null),t.abrupt("return",Promise.resolve());case 2:case"end":return t.stop()}}),t)})));return function(){return t.apply(this,arguments)}}(),x(D,(function(t){var r=t.workerId,e=t.jobId,n=t.status,o=t.action,i=t.data,a="".concat(o,"-").concat(e);if("resolve"===n)v("[".concat(r,"]: Complete ").concat(e)),_[a].resolve({jobId:e,data:i}),delete _[a];else if("reject"===n){if(_[a].reject(i),delete _[a],"load"===o&&G(i),!j)throw Error(i);j(i)}else"progress"===n&&m(u(u({},i),{},{userJobId:e}))})),X={id:f,worker:D,load:C,writeText:Y,readText:B,removeFile:H,FS:K,reinitialize:J,setParameters:V,recognize:Z,detect:Q,terminate:q},U().then((function(){return W(r)})).then((function(){return z(r,e,c)})).then((function(){return I(X)})).catch((function(){})),t.abrupt("return",F);case 34:case"end":return t.stop()}}),t)})))},727:t=>{"use strict";t.exports=function(t,r){t.onmessage=function(t){var e=t.data;r(e)}}},753:t=>{"use strict";function r(t){return r="function"==typeof Symbol&&"symbol"==typeof Symbol.iterator?function(t){return typeof t}:function(t){return t&&"function"==typeof Symbol&&t.constructor===Symbol&&t!==Symbol.prototype?"symbol":typeof t},r(t)}function e(){e=function(){return n};var t,n={},o=Object.prototype,i=o.hasOwnProperty,a=Object.defineProperty||function(t,r,e){t[r]=e.value},c="function"==typeof Symbol?Symbol:{},u=c.iterator||"@@iterator",f=c.asyncIterator||"@@asyncIterator",s=c.toStringTag||"@@toStringTag";function l(t,r,e){return Object.defineProperty(t,r,{value:e,enumerable:!0,configurable:!0,writable:!0}),t[r]}try{l({},"")}catch(t){l=function(t,r,e){return t[r]=e}}function h(t,r,e,n){var o=r&&r.prototype instanceof b?r:b,i=Object.create(o.prototype),c=new A(n||[]);return a(i,"_invoke",{value:_(t,e,c)}),i}function p(t,r,e){try{return{type:"normal",arg:t.call(r,e)}}catch(t){return{type:"throw",arg:t}}}n.wrap=h;var y="suspendedStart",v="suspendedYield",d="executing",g="completed",m={};function b(){}function w(){}function L(){}var x={};l(x,u,(function(){return this}));var E=Object.getPrototypeOf,O=E&&E(E(G([])));O&&O!==o&&i.call(O,u)&&(x=O);var S=L.prototype=b.prototype=Object.create(x);function j(t){["next","throw","return"].forEach((function(r){l(t,r,(function(t){return this._invoke(r,t)}))}))}function P(t,e){function n(o,a,c,u){var f=p(t[o],t,a);if("throw"!==f.type){var s=f.arg,l=s.value;return l&&"object"==r(l)&&i.call(l,"__await")?e.resolve(l.__await).then((function(t){n("next",t,c,u)}),(function(t){n("throw",t,c,u)})):e.resolve(l).then((function(t){s.value=t,c(s)}),(function(t){return n("throw",t,c,u)}))}u(f.arg)}var o;a(this,"_invoke",{value:function(t,r){function i(){return new e((function(e,o){n(t,r,e,o)}))}return o=o?o.then(i,i):i()}})}function _(r,e,n){var o=y;return function(i,a){if(o===d)throw Error("Generator is already running");if(o===g){if("throw"===i)throw a;return{value:t,done:!0}}for(n.method=i,n.arg=a;;){var c=n.delegate;if(c){var u=k(c,n);if(u){if(u===m)continue;return u}}if("next"===n.method)n.sent=n._sent=n.arg;else if("throw"===n.method){if(o===y)throw o=g,n.arg;n.dispatchException(n.arg)}else"return"===n.method&&n.abrupt("return",n.arg);o=d;var f=p(r,e,n);if("normal"===f.type){if(o=n.done?g:v,f.arg===m)continue;return{value:f.arg,done:n.done}}"throw"===f.type&&(o=g,n.method="throw",n.arg=f.arg)}}}function k(r,e){var n=e.method,o=r.iterator[n];if(o===t)return e.delegate=null,"throw"===n&&r.iterator.return&&(e.method="return",e.arg=t,k(r,e),"throw"===e.method)||"return"!==n&&(e.method="throw",e.arg=new TypeError("The iterator does not provide a '"+n+"' method")),m;var i=p(o,r.iterator,e.arg);if("throw"===i.type)return e.method="throw",e.arg=i.arg,e.delegate=null,m;var a=i.arg;return a?a.done?(e[r.resultName]=a.value,e.next=r.nextLoc,"return"!==e.method&&(e.method="next",e.arg=t),e.delegate=null,m):a:(e.method="throw",e.arg=new TypeError("iterator result is not an object"),e.delegate=null,m)}function T(t){var r={tryLoc:t[0]};1 in t&&(r.catchLoc=t[1]),2 in t&&(r.finallyLoc=t[2],r.afterLoc=t[3]),this.tryEntries.push(r)}function N(t){var r=t.completion||{};r.type="normal",delete r.arg,t.completion=r}function A(t){this.tryEntries=[{tryLoc:"root"}],t.forEach(T,this),this.reset(!0)}function G(e){if(e||""===e){var n=e[u];if(n)return n.call(e);if("function"==typeof e.next)return e;if(!isNaN(e.length)){var o=-1,a=function r(){for(;++o<e.length;)if(i.call(e,o))return r.value=e[o],r.done=!1,r;return r.value=t,r.done=!0,r};return a.next=a}}throw new TypeError(r(e)+" is not iterable")}return w.prototype=L,a(S,"constructor",{value:L,configurable:!0}),a(L,"constructor",{value:w,configurable:!0}),w.displayName=l(L,s,"GeneratorFunction"),n.isGeneratorFunction=function(t){var r="function"==typeof t&&t.constructor;return!!r&&(r===w||"GeneratorFunction"===(r.displayName||r.name))},n.mark=function(t){return Object.setPrototypeOf?Object.setPrototypeOf(t,L):(t.__proto__=L,l(t,s,"GeneratorFunction")),t.prototype=Object.create(S),t},n.awrap=function(t){return{__await:t}},j(P.prototype),l(P.prototype,f,(function(){return this})),n.AsyncIterator=P,n.async=function(t,r,e,o,i){void 0===i&&(i=Promise);var a=new P(h(t,r,e,o),i);return n.isGeneratorFunction(r)?a:a.next().then((function(t){return t.done?t.value:a.next()}))},j(S),l(S,s,"Generator"),l(S,u,(function(){return this})),l(S,"toString",(function(){return"[object Generator]"})),n.keys=function(t){var r=Object(t),e=[];for(var n in r)e.push(n);return e.reverse(),function t(){for(;e.length;){var n=e.pop();if(n in r)return t.value=n,t.done=!1,t}return t.done=!0,t}},n.values=G,A.prototype={constructor:A,reset:function(r){if(this.prev=0,this.next=0,this.sent=this._sent=t,this.done=!1,this.delegate=null,this.method="next",this.arg=t,this.tryEntries.forEach(N),!r)for(var e in this)"t"===e.charAt(0)&&i.call(this,e)&&!isNaN(+e.slice(1))&&(this[e]=t)},stop:function(){this.done=!0;var t=this.tryEntries[0].completion;if("throw"===t.type)throw t.arg;return this.rval},dispatchException:function(r){if(this.done)throw r;var e=this;function n(n,o){return c.type="throw",c.arg=r,e.next=n,o&&(e.method="next",e.arg=t),!!o}for(var o=this.tryEntries.length-1;o>=0;--o){var a=this.tryEntries[o],c=a.completion;if("root"===a.tryLoc)return n("end");if(a.tryLoc<=this.prev){var u=i.call(a,"catchLoc"),f=i.call(a,"finallyLoc");if(u&&f){if(this.prev<a.catchLoc)return n(a.catchLoc,!0);if(this.prev<a.finallyLoc)return n(a.finallyLoc)}else if(u){if(this.prev<a.catchLoc)return n(a.catchLoc,!0)}else{if(!f)throw Error("try statement without catch or finally");if(this.prev<a.finallyLoc)return n(a.finallyLoc)}}}},abrupt:function(t,r){for(var e=this.tryEntries.length-1;e>=0;--e){var n=this.tryEntries[e];if(n.tryLoc<=this.prev&&i.call(n,"finallyLoc")&&this.prev<n.finallyLoc){var o=n;break}}o&&("break"===t||"continue"===t)&&o.tryLoc<=r&&r<=o.finallyLoc&&(o=null);var a=o?o.completion:{};return a.type=t,a.arg=r,o?(this.method="next",this.next=o.finallyLoc,m):this.complete(a)},complete:function(t,r){if("throw"===t.type)throw t.arg;return"break"===t.type||"continue"===t.type?this.next=t.arg:"return"===t.type?(this.rval=this.arg=t.arg,this.method="return",this.next="end"):"normal"===t.type&&r&&(this.next=r),m},finish:function(t){for(var r=this.tryEntries.length-1;r>=0;--r){var e=this.tryEntries[r];if(e.finallyLoc===t)return this.complete(e.completion,e.afterLoc),N(e),m}},catch:function(t){for(var r=this.tryEntries.length-1;r>=0;--r){var e=this.tryEntries[r];if(e.tryLoc===t){var n=e.completion;if("throw"===n.type){var o=n.arg;N(e)}return o}}throw Error("illegal catch attempt")},delegateYield:function(r,e,n){return this.delegate={iterator:G(r),resultName:e,nextLoc:n},"next"===this.method&&(this.arg=t),m}},n}function n(t,r,e,n,o,i,a){try{var c=t[i](a),u=c.value}catch(t){return void e(t)}c.done?r(u):Promise.resolve(u).then(n,o)}t.exports=function(){var t,r=(t=e().mark((function t(r,n){return e().wrap((function(t){for(;;)switch(t.prev=t.next){case 0:r.postMessage(n);case 1:case"end":return t.stop()}}),t)})),function(){var r=this,e=arguments;return new Promise((function(o,i){var a=t.apply(r,e);function c(t){n(a,o,i,c,u,"next",t)}function u(t){n(a,o,i,c,u,"throw",t)}c(void 0)}))});return function(t,e){return r.apply(this,arguments)}}()},830:(t,r,e)=>{"use strict";function n(t){return n="function"==typeof Symbol&&"symbol"==typeof Symbol.iterator?function(t){return typeof t}:function(t){return t&&"function"==typeof Symbol&&t.constructor===Symbol&&t!==Symbol.prototype?"symbol":typeof t},n(t)}function o(t,r){var e=Object.keys(t);if(Object.getOwnPropertySymbols){var n=Object.getOwnPropertySymbols(t);r&&(n=n.filter((function(r){return Object.getOwnPropertyDescriptor(t,r).enumerable}))),e.push.apply(e,n)}return e}function i(t){for(var r=1;r<arguments.length;r++){var e=null!=arguments[r]?arguments[r]:{};r%2?o(Object(e),!0).forEach((function(r){a(t,r,e[r])})):Object.getOwnPropertyDescriptors?Object.defineProperties(t,Object.getOwnPropertyDescriptors(e)):o(Object(e)).forEach((function(r){Object.defineProperty(t,r,Object.getOwnPropertyDescriptor(e,r))}))}return t}function a(t,r,e){return(r=function(t){var r=function(t){if("object"!=n(t)||!t)return t;var r=t[Symbol.toPrimitive];if(void 0!==r){var e=r.call(t,"string");if("object"!=n(e))return e;throw new TypeError("@@toPrimitive must return a primitive value.")}return String(t)}(t);return"symbol"==n(r)?r:r+""}(r))in t?Object.defineProperty(t,r,{value:e,enumerable:!0,configurable:!0,writable:!0}):t[r]=e,t}var c=e(330).rE,u=e(286);t.exports=i(i({},u),{},{workerPath:"https://cdn.jsdelivr.net/npm/tesseract.js@v".concat(c,"/dist/worker.min.js")})},862:t=>{"use strict";t.exports=function(t){t.terminate()}},877:(t,r,e)=>{"use strict";function n(t){return n="function"==typeof Symbol&&"symbol"==typeof Symbol.iterator?function(t){return typeof t}:function(t){return t&&"function"==typeof Symbol&&t.constructor===Symbol&&t!==Symbol.prototype?"symbol":typeof t},n(t)}function o(t,r){var e=Object.keys(t);if(Object.getOwnPropertySymbols){var n=Object.getOwnPropertySymbols(t);r&&(n=n.filter((function(r){return Object.getOwnPropertyDescriptor(t,r).enumerable}))),e.push.apply(e,n)}return e}function i(t,r,e){return(r=function(t){var r=function(t){if("object"!=n(t)||!t)return t;var r=t[Symbol.toPrimitive];if(void 0!==r){var e=r.call(t,"string");if("object"!=n(e))return e;throw new TypeError("@@toPrimitive must return a primitive value.")}return String(t)}(t);return"symbol"==n(r)?r:r+""}(r))in t?Object.defineProperty(t,r,{value:e,enumerable:!0,configurable:!0,writable:!0}):t[r]=e,t}e(30);var a=e(364),c=e(603),u=e(535),f=e(192),s=e(972),l=e(971),h=e(65).setLogging;t.exports=function(t){for(var r=1;r<arguments.length;r++){var e=null!=arguments[r]?arguments[r]:{};r%2?o(Object(e),!0).forEach((function(r){i(t,r,e[r])})):Object.getOwnPropertyDescriptors?Object.defineProperties(t,Object.getOwnPropertyDescriptors(e)):o(Object(e)).forEach((function(r){Object.defineProperty(t,r,Object.getOwnPropertyDescriptor(e,r))}))}return t}({languages:f,OEM:s,PSM:l,createScheduler:a,createWorker:c,setLogging:h},u)},910:(t,r,e)=>{"use strict";var n=e(70),o=0;t.exports=function(t){var r=t.id,e=t.action,i=t.payload,a=void 0===i?{}:i,c=r;return void 0===c&&(c=n("Job",o),o+=1),{id:c,action:e,payload:a}}},938:t=>{"use strict";function r(t){return r="function"==typeof Symbol&&"symbol"==typeof Symbol.iterator?function(t){return typeof t}:function(t){return t&&"function"==typeof Symbol&&t.constructor===Symbol&&t!==Symbol.prototype?"symbol":typeof t},r(t)}t.exports=function(t){var e={};return"undefined"!=typeof WorkerGlobalScope?e.type="webworker":"object"===("undefined"==typeof document?"undefined":r(document))?e.type="browser":"object"===("undefined"==typeof process?"undefined":r(process))&&(e.type="node"),void 0===t?e:e[t]}},971:t=>{"use strict";t.exports={OSD_ONLY:"0",AUTO_OSD:"1",AUTO_ONLY:"2",AUTO:"3",SINGLE_COLUMN:"4",SINGLE_BLOCK_VERT_TEXT:"5",SINGLE_BLOCK:"6",SINGLE_LINE:"7",SINGLE_WORD:"8",CIRCLE_WORD:"9",SINGLE_CHAR:"10",SPARSE_TEXT:"11",SPARSE_TEXT_OSD:"12",RAW_LINE:"13"}},972:t=>{"use strict";t.exports={TESSERACT_ONLY:0,LSTM_ONLY:1,TESSERACT_LSTM_COMBINED:2,DEFAULT:3}}},r={};function e(n){var o=r[n];if(void 0!==o)return o.exports;var i=r[n]={id:n,loaded:!1,exports:{}};return t[n].call(i.exports,i,i.exports,e),i.loaded=!0,i.exports}return e.nmd=t=>(t.paths=[],t.children||(t.children=[]),t),e(877)})()));
//# sourceMappingURL=tesseract.min.js.map
// ocr.js - OCR 识别模块（tesseract.js + html2canvas 通过 manifest 注入）

(() => {
  'use strict';

  if (window.__xxtOcrLoaded) return;
  window.__xxtOcrLoaded = true;

  let workerPromise = null;

  function isReady() {
    return !!window.Tesseract && !!window.html2canvas;
  }

  function getWorker() {
    if (!workerPromise && window.Tesseract) {
      const initialization = Promise.resolve().then(async () => ({
        worker: await window.Tesseract.createWorker('chi_sim'),
        pending: Promise.resolve()
      })).catch(err => {
        if (workerPromise === initialization) workerPromise = null;
        console.error('[XXT OCR] 创建 worker 失败:', err);
        return null;
      });
      workerPromise = initialization;
    }
    return workerPromise;
  }

  // OCR 文本后处理：去除加密字体导致的字间多余空格
  function cleanOcrText(text) {
    if (!text) return text;
    // 去除中文字符之间的空格（如 "深 度 学 习" → "深度学习"）
    let cleaned = text.replace(/([\u4e00-\u9fff])\s+([\u4e00-\u9fff])/g, '$1$2');
    // 多次替换直到没有变化（处理连续空格的情况）
    let prev;
    do {
      prev = cleaned;
      cleaned = cleaned.replace(/([\u4e00-\u9fff])\s+([\u4e00-\u9fff])/g, '$1$2');
    } while (cleaned !== prev);
    // 去除中文和标点之间的空格
    cleaned = cleaned.replace(/([\u4e00-\u9fff])\s+([，。、；：！？（）【】""''《》])/g, '$1$2');
    cleaned = cleaned.replace(/([，。、；：！？（）【】""''《》])\s+([\u4e00-\u9fff])/g, '$1$2');
    // 合并多余空格
    cleaned = cleaned.replace(/\s{2,}/g, ' ');
    return cleaned.trim();
  }

  async function recognize(imageSource, initialization = getWorker()) {
    const session = await initialization;
    if (!session) return null;

    const job = session.pending.then(() => session.worker.recognize(imageSource));
    session.pending = job.catch(() => {});
    try {
      const result = await job;
      return cleanOcrText(result.data.text.trim());
    } catch (err) {
      console.error('[XXT OCR] 识别失败:', err);
      return null;
    }
  }

  async function recognizeElement(el, {ignoreElements} = {}) {
    if (!window.html2canvas) return null;

    try {
      const initialization = getWorker();
      const canvas = await window.html2canvas(el, {
        backgroundColor: '#ffffff',
        scale: 2,
        logging: false,
        useCORS: true,
        allowTaint: true,
        ignoreElements,
        onclone: (doc, clonedEl) => {
          // 移除克隆文档中加载失败的样式表
          doc.querySelectorAll('link[rel="stylesheet"]').forEach(link => {
            const href = link.href || '';
            if (href.includes('.cssx?') || href.includes('work-css-tpl')) {
              link.remove();
            }
          });
          // 确保克隆元素的字体能正确渲染
          clonedEl.style.fontFamily = 'sans-serif';
        }
      });

      return await recognize(canvas, initialization);
    } catch (err) {
      console.error('[XXT OCR] 截图识别失败:', err);
      return null;
    }
  }

  async function recognizeImagesInElement(el, onProgress) {
    const images = el.querySelectorAll('img');
    if (images.length === 0) return null;

    const texts = [];
    for (let i = 0; i < images.length; i++) {
      const img = images[i];
      if (onProgress) onProgress(i + 1, images.length);

      if (!img.complete) {
        await new Promise(r => {
          img.onload = r;
          img.onerror = r;
          setTimeout(r, 1000);
        });
      }

      if (img.naturalWidth < 20 || img.naturalHeight < 20) continue;

      const text = await recognize(img.src);
      if (text) texts.push(text);
    }
    return texts.length > 0 ? texts.join('\n') : null;
  }

  window.xxtOcr = {
    isReady,
    recognize: imageSource => recognize(imageSource),
    recognizeElement,
    recognizeImagesInElement,
    cleanOcrText,
    terminate: async () => {
      const initialization = workerPromise;
      workerPromise = null;
      const session = await initialization;
      if (session) await session.worker.terminate();
    }
  };
})();

// Exam entry: temporary-save ordering and server callback confirmation live here.
(() => {
  'use strict';
  window.__xxtCreatePageAdapter = helpers => {
  function isExamPreviewPage() {
    return location.pathname === '/exam-ans/mooc2/exam/preview';
  }

  const initialSavedExamAnswers = new WeakMap();
  let previewStopEpoch = 0;
  let previewSaveBlocked = false;
  let previewFillQueue = Promise.resolve();
  const saveWaiters = new Set();
  function wakeSaveWaiters() { for (const wake of [...saveWaiters]) wake(); }

  function examPreviewContext(element) {
    if (!isExamPreviewPage()) return null;
    const wrapper = element.closest('div[id^="sigleQuestionDiv_"]');
    const qid = wrapper?.id.match(/^sigleQuestionDiv_(\d+)$/)?.[1];
    if (!qid) return null;
    // Official preview pages use answers<qid> for multiple-choice questions.
    // Resolve exactly one answer field, leaving unrelated metadata untouched.
    const fields = wrapper.querySelectorAll(`[name="answer${qid}"], [name="answers${qid}"]`);
    return {wrapper, field: fields.length === 1 ? fields[0] : null,
      card: document.getElementById('answerSheet' + qid)};
  }

  function captureSavedExamAnswers() {
    if (!isExamPreviewPage()) return;
    for (const element of document.querySelectorAll('div[id^="sigleQuestionDiv_"]')) {
      const context = examPreviewContext(element);
      if (context?.field?.value && context.card?.classList.contains('active') && !element.classList.contains('_unsavedstate')) {
        initialSavedExamAnswers.set(element, context.field.value);
      }
    }
  }

  function previewAnswerIsSaved(element) {
    const context = examPreviewContext(element);
    if (!context?.field?.value || !context.card?.classList.contains('active') || context.wrapper.classList.contains('_unsavedstate')) return false;
    const {wrapper, field} = context;
    return initialSavedExamAnswers.get(wrapper) === field.value ||
      (Number(wrapper.getAttribute('data-xxt-exam-save-seq')) > 0 && wrapper.getAttribute('data-xxt-exam-saved-answer') === field.value);
  }

  // The visible letter can differ from the value sent by the exam form.
  // A receipt for the last click alone cannot confirm a complete selection.
  function auditChoice(question, answer) {
    if (!isExamPreviewPage() || !/单选|多选|判断/.test(question.type)) return null;
    const context = examPreviewContext(question.element);
    const controls = helpers.choiceControls(question);
    const selected = controls.filter(o => helpers.optionIsSelected(o.element));
    const letters = rows => rows.map(o => o.letter).sort().join('');
    const choice = letters(selected);
    const C = globalThis.XxtAnswerCorrections;
    let expected = String(answer).replace(/[,，、\s]/g, '').toUpperCase().split('').sort().join('');
    if (/判断/.test(question.type)) {
      const meaning = C?.judgementMeaning(answer);
      const labels = C?.optionsOf(question) || [];
      expected = meaning && labels.length === 2 && new Set(labels.map(o => C.judgementMeaning(o.text))).size === 2
        ? labels.filter(o => C.judgementMeaning(o.text) === meaning).map(o => o.letter).join('') : '';
    }
    const wanted = controls.filter(o => expected.includes(o.letter));
    const storage = controls.map(o => o.element.querySelector('span[class*="num_option"]')?.getAttribute('data'));
    const raw = context?.field?.value || '';
    const label = choice || '未选';
    if (!context?.field || !expected || !wanted.length || letters(wanted) !== expected ||
        controls.length < 2 || new Set(controls.map(o => o.letter)).size !== controls.length ||
        storage.some(v => !v) || new Set(storage).size !== storage.length) {
      return {state:'unknown', message:`页面选项 ${label}，无法完整核对保存值。`};
    }
    const multi = /多选/.test(question.type);
    const stored = wanted.map(o => storage[controls.indexOf(o)]);
    if (multi && storage.some(v => !/^[A-Z]$/.test(v))) {
      return {state:'unknown', message:'多选存储格式无法核对。'};
    }
    const expectedStored = multi ? stored.sort().join('') : stored[0];
    const fieldMatches = multi ? [...raw].sort().join('') === expectedStored : raw === expectedStored;
    const detail = `应选 ${expected}，页面选项 ${label}`;
    if (!choice && !raw) return {state:'empty', message:detail + '。'};
    if (choice !== expected || !fieldMatches) {
      return {state:'different', message:detail + (choice === expected ? '，试卷保存字段与应选项不符。' : '，与应选项不符。')};
    }
    return previewAnswerIsSaved(question.element)
      ? {state:'saved', message:detail + '，已确认保存。'}
      : {state:'unconfirmed', message:detail + '，尚未确认保存。'};
  }

  function waitPreviewSave(check, epoch, timeout = 12000, targets = []) {
    // Save receipts and answer-card changes wake the verifier immediately. Keep a
    // bounded fallback for pages that do not publish an observed DOM mutation.
    return new Promise((resolve, reject) => {
      let ended = false, elapsed = 0, timer, observer;
      const finish = (value, error) => {
        if (ended) return true;
        ended = true;
        clearTimeout(timer);
        observer?.disconnect();
        saveWaiters.delete(wake);
        if (error) reject(error); else resolve(value);
        return true;
      };
      const wake = () => {
        if (ended) return true;
        try {
          if (previewSaveBlocked || epoch !== previewStopEpoch) return finish(false);
          if (check()) return finish(true);
        } catch (error) { return finish(false, error); }
        return false;
      };
      saveWaiters.add(wake);
      if (wake()) return;
      if (typeof MutationObserver === 'function') {
        try {
          observer = new MutationObserver(wake);
          observer.observe(document.documentElement, {attributes: true,
            attributeFilter: ['data-xxt-exam-save-observer', 'data-xxt-exam-save-busy']});
          for (const target of targets) if (target?.isConnected) observer.observe(target, {attributes: true,
            attributeFilter: ['class', 'data-xxt-exam-save-seq', 'data-xxt-exam-saved-answer']});
        } catch { observer?.disconnect(); observer = null; }
      }
      const poll = () => {
        elapsed += 50;
        if (wake()) return;
        if (elapsed >= timeout) { finish(false); return; }
        timer = setTimeout(poll, 50);
      };
      timer = setTimeout(poll, 50);
    });
  }

  function blockPreviewSave(message) {
    if (previewSaveBlocked) return false;
    previewSaveBlocked = true;
    wakeSaveWaiters();
    helpers.log('❌ ' + message + '，已停止本轮填答，未确认保存的题目不计成功。');
    if (helpers.isRunning()) helpers.halt();
    return false;
  }

  async function prepareFill() {
    if (!isExamPreviewPage()) return true;
    const epoch = previewStopEpoch;
    const ready = await waitPreviewSave(() => document.documentElement.getAttribute('data-xxt-exam-save-observer') === '1.2.5' &&
      document.documentElement.getAttribute('data-xxt-exam-save-busy') === '0', epoch, 3000);
    if (epoch !== previewStopEpoch) return false;
    if (!ready) return blockPreviewSave('保存连接未就绪：考试保存组件未加载或页面仍在保存；若一直未就绪，请重新加载扩展并刷新考试页');
    return true;
  }

  async function clickPreviewOption(option) {
    if (previewSaveBlocked) return false;
    const context = examPreviewContext(option);
    const epoch = previewStopEpoch;
    const idleStarted = performance.now();
    if (!context?.field || !context.card) return blockPreviewSave('缺少考试答案字段或答题卡，请回正式答题页核对');
    const ready = await waitPreviewSave(() => document.documentElement.getAttribute('data-xxt-exam-save-observer') === '1.2.5' &&
      document.documentElement.getAttribute('data-xxt-exam-save-busy') === '0', epoch);
    if (epoch !== previewStopEpoch) return false;
    if (!ready) return blockPreviewSave('保存连接未就绪或上一题仍在保存');
    const idleMs = Math.round(performance.now() - idleStarted);
    if (helpers.optionIsSelected(option)) {
      if (previewAnswerIsSaved(option)) return true;
      return blockPreviewSave('该选项只有选中状态，尚无保存确认；请刷新页面恢复服务器记录后再填答');
    }
    const handler = option.getAttribute('onclick') || '';
    if (!/^\s*(?:saveSingleSelect|saveMultiSelect|clickSaveMultiSelect)\(this,\s*['"]\d+['"]\s*\)\s*;?\s*$/.test(handler)) {
      return blockPreviewSave('未找到已支持的官方选项保存事件');
    }
    const previous = context.wrapper.getAttribute('data-xxt-exam-save-seq');
    const storedChoice = option.querySelector('span[class*="num_option"]')?.getAttribute('data');
    if (!storedChoice || !/^[A-Z]+$/i.test(storedChoice)) return blockPreviewSave('无法核对选项的考试存储值');
    const saveStarted = performance.now();
    option.click();
    const saved = await waitPreviewSave(() => context.wrapper.isConnected &&
      context.wrapper.getAttribute('data-xxt-exam-save-seq') !== previous &&
      document.documentElement.getAttribute('data-xxt-exam-save-busy') === '0' &&
      context.field.value.includes(storedChoice) && helpers.optionIsSelected(option) && previewAnswerIsSaved(option), epoch, 12000, [context.wrapper, context.card]);
    if (epoch !== previewStopEpoch) return false;
    if (!saved) return blockPreviewSave('该题保存失败、超时或已停止，请检查网络及页面提示');
    helpers.log(`[填答耗时] 等待页面空闲 ${idleMs}ms；本题保存确认 ${Math.round(performance.now() - saveStarted)}ms。`);
    return true;
  }

  async function autoFillAnswer(question, answer) {
    if (!isExamPreviewPage()) return helpers.fillAnswerControls(question, answer);
    const epoch = previewStopEpoch;
    const job = previewFillQueue.then(async () => {
      if (previewSaveBlocked || epoch !== previewStopEpoch) return false;
      if (!/单选|多选|判断/.test(question.type || '')) {
        return blockPreviewSave('当前修复仅验证了预览页选择题保存，其他题型请在正式答题页填写');
      }
      const ok = await helpers.fillAnswerControls(question, answer);
      if (!ok) return false;
      const audit = auditChoice(question, answer);
      if (audit?.state === 'saved') return true;
      return blockPreviewSave(`第${question.index || '?'}题：${audit?.message || '无法核对完整答案'}`);
    });
    previewFillQueue = job.catch(() => false);
    return job;
  }


    return {
      kind: 'exam', isPreview: isExamPreviewPage,
      captureSavedAnswers: captureSavedExamAnswers,
      isBlocked: () => previewSaveBlocked,
      prepareFill,
      reset: () => { previewStopEpoch++; previewSaveBlocked = false; wakeSaveWaiters(); },
      onStop: () => { previewStopEpoch++; if (isExamPreviewPage()) previewSaveBlocked = true; wakeSaveWaiters(); },
      answerState(element) {
        if (!isExamPreviewPage()) return null;
        if (previewAnswerIsSaved(element)) return {answered:true,reason:'考试答案已保存'};
        // Preserve an earlier unconfirmed selection. Never toggle it, retry it
        // as a blank, or treat it as saved. A new save failure still halts.
        const wrapper=element.closest('div[id^="sigleQuestionDiv_"]');
        if (wrapper && (wrapper.classList.contains('_unsavedstate') ||
            wrapper.querySelector('.check_answer,.check_answer_dx,.answerBg.cur,.answerBg.checked,.answerBg.selected,.answerBg [aria-checked="true"],.answerBg[aria-checked="true"]'))) {
          return {answered:false,protected:true,reason:'已有作答，尚无保存确认，保留原选项并跳过，请单独核对'};
        }
        return {answered:false,reason:'尚未确认保存到考试'};
      },
      autoFillAnswer, auditChoice, clickOption: clickPreviewOption
    };
  };
})();

// content.js - 注入学习通作业页面，提取题目 + 浮窗显示答案

(function () {
  'use strict';

  const PLUGIN_VERSION = (chrome?.runtime?.getManifest?.()?.version || '1.2.39') + '-local';

  // 四套界面主题：auto（跟随系统）/ light（浅色毛玻璃）/ paper（暖纸护眼）/ dark（石墨暗夜）
  const UI_THEME_KEY = 'xxt_ui_theme_v1';
  const UI_THEME_ORDER = ['auto', 'light', 'paper', 'dark'];
  const UI_THEME_META = {
    auto:  { icon: '◐', label: '跟随系统' },
    light: { icon: '☀', label: '浅色' },
    paper: { icon: '✿', label: '暖纸' },
    dark:  { icon: '☾', label: '暗夜' }
  };
  let uiThemeMode = 'auto';
  const uiDarkQuery = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  const resolveUiTheme = mode => mode === 'auto' ? (uiDarkQuery?.matches ? 'dark' : 'light') : (UI_THEME_META[mode] ? mode : 'light');
  function applyUiTheme() {
    const resolved = resolveUiTheme(uiThemeMode);
    for (const id of ['xxt-float', 'xxt-answer-panel']) {
      const el = document.getElementById(id);
      if (el) el.setAttribute('data-xxt-theme', resolved);
    }
    const btn = document.getElementById('xxt-float-theme');
    if (btn) {
      const meta = UI_THEME_META[uiThemeMode] || UI_THEME_META.auto;
      btn.textContent = `${meta.icon} ${meta.label}`;
      btn.title = `切换配色（当前：${meta.label}）`;
    }
  }
  function saveUiTheme(mode) {
    uiThemeMode = UI_THEME_META[mode] ? mode : 'auto';
    applyUiTheme();
    try { localStorage.setItem(UI_THEME_KEY, uiThemeMode); } catch {}
    try { chrome?.storage?.local?.set?.({ [UI_THEME_KEY]: uiThemeMode }); } catch {}
  }
  function initUiTheme() {
    try {
      const cached = localStorage.getItem(UI_THEME_KEY);
      if (cached && UI_THEME_META[cached]) uiThemeMode = cached;
    } catch {}
    applyUiTheme();
    try {
      const res = chrome?.storage?.local?.get?.(UI_THEME_KEY);
      if (res && typeof res.then === 'function') {
        res.then(data => {
          const saved = data?.[UI_THEME_KEY];
          if (saved && UI_THEME_META[saved] && saved !== uiThemeMode) { uiThemeMode = saved; applyUiTheme(); }
        }).catch(() => {});
      }
    } catch {}
    uiDarkQuery?.addEventListener?.('change', () => { if (uiThemeMode === 'auto') applyUiTheme(); });
    chrome?.storage?.onChanged?.addListener?.((changes, area) => {
      if (area === 'local' && changes[UI_THEME_KEY]) {
        const next = changes[UI_THEME_KEY].newValue;
        if (UI_THEME_META[next]) { uiThemeMode = next; applyUiTheme(); }
      }
    });
  }

  // 防止重复注入
  if (window.__xxtSearcherLoaded) return;
  window.__xxtSearcherLoaded = true;

  let isSearching = false;
  let activeFlow = false;
  let wasStopped = false;
  let lastFlowError = '';
  let flowStats = null;
  const pendingFlowWaits = new Set();
  let requestSequence = 0;
  let pageAdapter = null;
  let currentIndex = 0;
  let totalCount = 0;
  // 记录每题结果
  const questionResults = new Map();

  // 前端答案缓存（localStorage 持久化）
  // Keep legacy answers untouched; their letter mapping cannot be verified.
  const CACHE_KEY = 'xxt_answer_cache_v2';

  // Compare the raw value on each read so another tab's changes are visible.
  let lastCacheText, lastCache;
  function readCache() {
    try {
      const raw=localStorage.getItem(CACHE_KEY) || '{}';
      if (raw!==lastCacheText) {
        lastCache=JSON.parse(raw) || {};
        lastCacheText=raw;
      }
      return lastCache;
    } catch { return {}; }
  }
  function loadCache() { return {...readCache()}; }

  // 启动时清理格式不合法的旧缓存（单选题缓存了长文本等）
  function cleanupBadCache() {
    const cache = loadCache();
    let cleaned = 0;
    for (const [title, answer] of Object.entries(cache)) {
      if (!answer || typeof answer !== 'string') {
        delete cache[title];
        cleaned++;
        continue;
      }
      // v2 缓存键包含题型，简答题允许完整长文本。
      try {
        const cacheType = JSON.parse(title)[0];
        if (/简答|论述|问答/.test(cacheType || '')) continue;
      } catch (e) { /* 旧键继续按原规则处理。 */ }
      // 单选题缓存了多个字母以外的内容
      if (/^[A-Z]$/.test(answer)) continue; // 合法
      if (/^[A-Z]{2,6}$/.test(answer) && new Set(answer).size === answer.length) continue; // 多选合法
      if (answer === '对' || answer === '错') continue; // 判断合法
      if (answer.includes('|') && answer.split('|').every(s => s.trim().length > 0)) continue; // 填空合法
      // 单个文字答案也算合法（填空题单空）
      if (answer.length <= 20 && !answer.includes('，') && !answer.includes('。') && !answer.includes('、')) continue;
      // 不合法，清理
      delete cache[title];
      cleaned++;
    }
    if (cleaned > 0) {
      saveCache(cache);
      console.log(`[XXT] 清理了 ${cleaned} 条格式不合法的缓存`);
    }
  }

  function saveCache(cache) {
    const raw=JSON.stringify(cache);
    localStorage.setItem(CACHE_KEY, raw);
    lastCacheText=raw;
    lastCache=cache;
  }

  const corrections = globalThis.XxtAnswerCorrections;
  let correctionRecords = [], correctionScope = '', correctionBusy = false;
  let activeCacheNamespace = '';
  function getCorrection(question) {
    return corrections?.resolve(correctionRecords,question,correctionScope) || null;
  }
  function synchronizeCorrectionCache() {
    if(!corrections || !correctionScope || !correctionRecords.length) return;
    const result=corrections.reconcileCache(readCache(),correctionRecords,correctionScope,activeCacheNamespace);
    if(result.changed) saveCache(result.cache);
  }
  function clearRelatedCache(question) {
    clearCorrectionKeys(new Set([corrections.key(question,correctionScope)]));
  }
  function clearCorrectionKeys(keys) {
    if (!keys.size) return;
    const cache=loadCache();
    for(const key of Object.keys(cache)) {
      try {
        const [type,title,options,blankCount,namespace='',imageKey='']=JSON.parse(key);
        const sameScope=corrections.matchesCacheScope(namespace,correctionScope);
        if(sameScope && keys.has(corrections.key({type,title,options,blankCount,imageKey},correctionScope))) delete cache[key];
      } catch { /* unrelated legacy cache */ }
    }
    saveCache(cache);
  }
  chrome?.storage?.onChanged?.addListener((changes,area)=>{
    if(area==='local' && corrections && changes[corrections.STORAGE_KEY]) {
      const next=corrections.withApiScope(changes[corrections.STORAGE_KEY].newValue || [],correctionScope).filter(r=>r && r.scope===correctionScope);
      const remainingKeys = new Set(next.map(corrections.recordKey));
      const removed=new Set(correctionRecords.map(corrections.recordKey).filter(k=>!remainingKeys.has(k)));
      clearCorrectionKeys(removed);
      correctionRecords=corrections.indexed(next);
      synchronizeCorrectionCache();
    }
  });
  function selectCacheNamespace(settings) {
    if (corrections) { correctionScope=corrections.scope(settings); correctionRecords=corrections.indexed(settings.correctionRecords); }
    activeCacheNamespace = globalThis.XxtApiProviders ? globalThis.XxtApiProviders.cacheNamespace(settings) : (settings.provider === 'chatgpt'
      ? `chatgpt:${settings.chatgptAccountId || ''}:${settings.chatgptModel || ''}` : '');
    synchronizeCorrectionCache();
  }

  function getQuestionDelay(settings) {
    const delay = Number(settings.delay) > 0 ? Number(settings.delay) : 800;
    return settings.fastMode === false ? delay : Math.min(delay, 300);
  }

  function normalizeQuestionType(type) {
    return String(type || '').match(/单选题|多选题|判断题|填空题|简答题|论述题|问答题/)?.[0] || String(type || '').trim();
  }

  function cleanQuestionTitle(text) {
    return String(text || '').replace(/^\s*\d+\s*[.．、](?!\d)\s*/, '')
      .replace(/^\s*[\[【(（]?\s*(单选题|多选题|判断题|填空题|简答题|论述题|问答题)(?:\s*[,，]\s*\d+(?:\.\d+)?\s*(?:分|points?))?\s*[\]】)）]?\s*/i, '')
      .replace(/^\s*\d+\s*[.．、](?!\d)\s*/, '')
      .replace(/\s+/g, ' ').trim();
  }

  function questionCacheKey(question) {
    const normalize = value => String(value ?? '').replace(/\s+/g, ' ').trim();
    const parts = [normalize(question.type), normalize(question.title),
      (question.options || []).map(normalize), question.blankCount || 0];
    if (activeCacheNamespace || question.imageKey) parts.push(activeCacheNamespace);
    if(question.imageKey) parts.push(question.imageKey);
    return JSON.stringify(parts);
  }

  function isUsableAnswer(question, answer) {
    if (typeof answer !== 'string' || !answer.trim()) return false;
    return !/简答|论述|问答/.test(question.type || '') || /[\p{L}\p{N}]/u.test(answer);
  }

  function getCacheResult(question, cache) {
    const fixed = corrections?.lookup(correctionRecords, question, correctionScope);
    if (fixed?.error) return null;
    if (fixed) return fixed;
    const answer = (cache || readCache())[questionCacheKey(question)];
    return isUsableAnswer(question, answer) ? {answer} : null;
  }

  function getCacheAnswer(question, cache) {
    return getCacheResult(question, cache)?.answer || null;
  }

  function logCacheHit(index, hit) {
    const source = {platform:'平台公布答案', graded:'平台得分核实', eliminated:'扣分记录排除后唯一答案', manual:'人工纠正'}[hit.correctionSource] || '普通缓存';
    log(`[第${index}题] ✅ 答案: ${hit.answer} [${source}]`);
  }

  function setCacheAnswer(question, answer, batchCache) {
    const correction=corrections?.lookup(correctionRecords,question,correctionScope);
    if(correction?.error) return;
    answer=correction?.answer || answer;
    if (!isUsableAnswer(question, answer)) return;
    const cache = batchCache || loadCache();
    cache[questionCacheKey(question)] = answer;
    if (!batchCache) saveCache(cache);
  }

  // ==================== 通信工具 ====================

  function flowWait(promise, onCancel, timeout = 90000, timeoutMessage = '页面识别等待超时，请重新开始。') {
    const owned = activeFlow;
    if (owned && !isSearching) return Promise.reject(new Error('已停止'));
    return new Promise((resolve, reject) => {
      let settled = false;
      const finish = (fn, value) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        pendingFlowWaits.delete(cancel);
        fn(value);
      };
      const cancel = () => {
        finish(reject, new Error('已停止'));
        onCancel?.();
      };
      const timer = setTimeout(() => {
        finish(reject, new Error(timeoutMessage));
        try { onCancel?.(); } catch { /* A closed background must not keep the UI locked. */ }
      }, timeout);
      if (owned) pendingFlowWaits.add(cancel);
      Promise.resolve(promise).then(value => finish(resolve, value), error => finish(reject, error));
    });
  }

  function sendToBackground(action, data = {}) {
    const requestId = /^(solve|solveBatch|prepareImages)$/.test(action)
      ? `${Date.now()}-${++requestSequence}-${Math.random().toString(36).slice(2)}` : undefined;
    const promise = new Promise((resolve, reject) => {
      chrome.runtime.sendMessage({ action, ...data, ...(requestId ? {requestId} : {}) }, (response) => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
          return;
        }
        try {
        if(action==='solve') response=getCorrection(data) || response;
        if(action==='solveBatch' && Array.isArray(response?.results)) response={...response,results:response.results.map(result=>{
          const q=data.questions.find(q=>q.id===result.id), fixed=q && getCorrection(q);
          return fixed ? {id:result.id,...fixed} : result;
        })};
        resolve(response);
        } catch(error) { reject(error); }
      });
    });
    const result = flowWait(promise, requestId ? () => {
      try {
        chrome.runtime.sendMessage({action: 'cancelSolve', requestId}, () => { void chrome.runtime.lastError; });
      } catch { /* 页面重载后后台通道可能已关闭。 */ }
    } : null, /^(solve|solveBatch)$/.test(action) ? 360000 : action === 'prepareImages' ? 120000 : 15000,
    action === 'getSettings' ? '读取设置超时，请重新加载扩展后重试。' : '后台请求超时，本轮已结束，可重新开始。');
    const stats=flowStats;
    if (!stats || !requestId) return result;
    const start=performance.now();
    const kind=action==='prepareImages'?'images':'requests';
    if (kind==='requests') stats.calls++;
    return result.finally(()=>{stats[kind]+=performance.now()-start;});
  }

  // 仅对暂时性故障重试；额度、登录和权限错误需要用户处理。
  function isTemporarySolveError(error) {
    const text = String(error || '');
    if (/额度|用量|登录|授权|权限|未启动|未配置|未选模型|不在.*可用|usage_limit|usage_unavailable|insufficient_quota|invalid_grant|access_denied|HTTP\s*40[13]/i.test(text)) return false;
    return /server_is_overloaded|overload|server_error|internal_server_error|rate_limit|服务繁忙|服务器繁忙|超时|timeout|timed out|network|failed to fetch|fetch failed|网络|stream_interrupted|响应流|未完整结束|生成未完成|HTTP\s*(429|5\d\d)/i.test(text);
  }

  function canRepairSolveError(error) {
    return isTemporarySolveError(error) || /答案.*(?:为空|格式无效|分隔符)|返回答案.*空/.test(String(error || ''));
  }

  async function solveWithRetry(question, index, maxRetries = 2, tryAlternative = false) {
    for (let attempt = 0; attempt <= maxRetries && isSearching; attempt++) {
      let result;
      try {
        verifyImageQuestion(question);
        result = await sendToBackground('solve', {
          title: question.title, options: question.options || [],
          type: question.type || '', blankCount: question.blankCount || 0, imageKey:question.imageKey || '', vision:question.vision || [],
          ...(tryAlternative ? {tryAlternative:true} : {})
        });
      } catch (error) { result = {error: error.message || '题目请求失败'}; }
      if (!isSearching) return {cancelled: true};
      result = result || {error: '返回答案为空，请重新搜题'};
      if (!result.error && !isUsableAnswer(question, result.answer)) result.error = '返回答案为空或只有分隔符，请重新搜题';
      if (!result.error) return result;
      result.repairable = canRepairSolveError(result.error);
      if (!isTemporarySolveError(result.error) || attempt === maxRetries) return result;
      const wait = [5000, 15000][attempt];
      log(`[第${index}题] ⏳ 请求暂时失败：${result.error} 等待 ${wait / 1000} 秒后重试（${attempt + 1}/${maxRetries}）`);
      await abortableDelay(wait);
    }
    return {cancelled: true};
  }

  // 每次流程末尾只补查一轮；按当前页面判断，保护运行期间新填入的答案。
  async function repairUnanswered(items, {fill = false, delay = 800} = {}) {
    const remaining = [];
    let repaired = 0;
    log(fill ? '─── 最后检查：补查并补填漏题 ───' : '─── 最后检查：补查无答案题目 ───');
    for (let i = 0; i < items.length && isSearching; i++) {
      const item = items[i];
      const q = {index: item.index || i + 1, element: item.element || item.el,
        title: item.title ?? item.ocrTitle, options: item.options || item.ocrOpts || [],
        type: item.type || item.questionType || '', blankCount: item.blankCount || 0, imageKey:item.imageKey,vision:item.vision,imageSignature:item.imageSignature};
      const existing = getAnswerState(q.element, q.type);
      if (existing.protected) {
        remaining.push(q.index);
        if (fill) questionResults.set(q.index,{status:'fail',answer:null});
        log(`[第${q.index}题] ${existing.reason}`);
        continue;
      }
      if (existing.answered) {
        if (fill && item.fillAttempted && pageAdapter?.kind==='homework' && /单选|多选/.test(q.type)) {
          const id=q.element.id.match(/^question(\d+)$/)?.[1];
          const card=id && document.getElementById('answerSheet'+id);
          const letters=String(item.answer||'').toUpperCase().replace(/[,，、\s]/g,'');
          if (!matchesChoice(choiceControls(q),[...letters]) || (card && !card.classList.contains('active'))) {
            remaining.push(q.index);
            questionResults.set(q.index,{status:'fail',answer:item.answer});
            log('[第'+q.index+'题] 选中项或答题卡与预期不符，需人工核对。');
          }
        }
        continue;
      }
      if(hasImageQuestion(q.element)&&!q.imageKey){remaining.push(q.index);questionResults.set(q.index,{status:'fail',answer:null});log(`[第${q.index}题] 原图未就绪，保留为待处理；不会用文字 OCR 猜测公式。`);continue;}
      if (!fill && questionResults.get(q.index)?.status === 'success') continue;
      if (!isSearching) break;
      if (!q.title || (/单选|多选|判断/.test(q.type) && q.options.length < 2)) {
        log(`[第${q.index}题] 🔄 补查题干和选项识别`);
        try {
          const titleEl = questionHeading(q.element);
          if (!q.title && titleEl) {
            q.title = await readQuestionHeading(titleEl);
          }
          if (/单选|多选|判断/.test(q.type) && q.options.length < 2) q.options = await recognizeQuestionOptions(q.element);
        } catch { /* 识别失败保留题号，不能猜测题干或选项。 */ }
      }
      if (!isSearching) break;
      if (!q.title || (/单选|多选|判断/.test(q.type) && q.options.length < 2)) {
        remaining.push(q.index);
        questionResults.set(q.index, {status: 'fail', answer: null});
        log(`[第${q.index}题] ⚠ 识别仍不完整，需要手动检查`);
        continue;
      }
      if (q.type.includes('填空') && !q.blankCount) q.blankCount = (q.title.match(/_{2,}|＿{2,}|…{2,}/g) || []).length;
      const correction=corrections?.lookup(correctionRecords,q,correctionScope);
      if(correction?.error) {remaining.push(q.index);log(`[第${q.index}题] ${correction.error}`);continue;}
      let answer = correction?.answer || item.answer || getCacheAnswer(q);
      if (!answer && item.retryAllowed !== false) {
        await abortableDelay(Math.max(1000, delay));
        if (!isSearching) break;
        // 等待期间用户可能已自行作答。
        if (shouldSkipQuestion(q.element, q.type)) continue;
        log(`[第${q.index}题] 🔄 补查答案（仅一轮）`);
        const result = await solveWithRetry(q, q.index, 0);
        if (!isSearching || result.cancelled) break;
        if (result.error) log(`[第${q.index}题] ⚠ 补查失败：${result.error}`);
        else {
          answer = result.answer;
          item.answer = answer;
          setCacheAnswer(q, answer);
          renderAnswerTag(q, result);
          questionResults.set(q.index, {status: 'success', answer});
        }
      }
      if (!isSearching) break;
      if (!answer) { remaining.push(q.index); continue; }
      if (shouldSkipQuestion(q.element, q.type)) continue;
      if (fill && !await autoFillAnswer(q, answer)) {
        remaining.push(q.index);
        questionResults.set(q.index, {status: 'fail', answer});
        log(`[第${q.index}题] ⚠ 有答案但填答仍失败，需要手动检查`);
      } else {
        repaired++;
        questionResults.set(q.index, {status: 'success', answer});
        log(`[第${q.index}题] ✅ ${fill ? '漏题已补填' : '补查答案'}: ${answer}`);
      }
    }
    if (isSearching) {
      log(`📊 漏题检查: 补回 ${repaired} | 仍待处理 ${remaining.length}`);
      if (remaining.length) log(`⚠ 仍待处理: 第 ${remaining.join(', ')} 题。请处理后再提交。`);
    }
    return {repaired, remaining};
  }

  function canReadQuestionText(element, forStem = false, readStem) {
    if (!element) return false;
    const doc = element.ownerDocument;
    if (doc.getElementById('cxSecretStyle') || doc.querySelector('link[href*="cxsecret" i]')) return false;
    const secret = '[class*="font-cxsecret"], [class*="fontCxSecret"]';
    if (element.closest(secret)) return false;
    const text = forStem ? (readStem?.() ?? semanticStemText(element)) : element.textContent || '';
    if (!text.trim() || /[\uE000-\uF8FF\uFFFC\uFFFD\u{F0000}-\u{FFFFD}\u{100000}-\u{10FFFD}]/u.test(text)) return false;
    const descendants = forStem && globalThis.XxtVision?.stemElements
      ? globalThis.XxtVision.stemElements(element,'*') : element.querySelectorAll('*');
    const needsOcr = `img, svg, canvas, math, object, embed, ${secret}`;
    const view = doc.defaultView;
    if (/secret/i.test(view.getComputedStyle(element).fontFamily)) return false;
    for (const node of descendants) {
      if (node.matches(needsOcr) || /secret/i.test(view.getComputedStyle(node).fontFamily)) return false;
    }
    return true;
  }

  function semanticQuestionText(element){return globalThis.XxtVision?.text?globalThis.XxtVision.text(element):(element.textContent||'');}

  function semanticStemText(element) {
    return globalThis.XxtVision?.stemText?.(element) ?? (element?.textContent || '');
  }

  function stemBody(heading) {
    if (globalThis.XxtVision?.stemBody) return globalThis.XxtVision.stemBody(heading) ?? null;
    return heading?.querySelector('.qtContent') ||
      (heading?.matches('.Zy_TItle') && heading.querySelector('div[class*="fontLabel"], div.clearfix')) || null;
  }

  async function readQuestionText(element, forStem = false, forceOcr = false) {
    if (!element) return null;
    if (!forceOcr) {
      let title;
      const readStem = forStem ? () => (title = semanticStemText(element)) : undefined;
      if (canReadQuestionText(element,forStem,readStem)) return (title ?? semanticQuestionText(element)).trim();
    }
    if (!window.xxtOcr?.isReady()) return null;
    const ignore = forStem && globalThis.XxtVision?.isStemControl;
    const options = ignore ? {ignoreElements:node=>node!==element && element.contains(node) && ignore(node)} : undefined;
    try { return await flowWait(window.xxtOcr.recognizeElement(element,options)); }
    catch { return null; }
  }

  async function readQuestionHeading(heading, forceOcr = false, body = stemBody(heading)) {
    const text = await readQuestionText(body || heading,true,forceOcr);
    return body ? text : cleanQuestionTitle(text);
  }

  async function recognizeQuestionOptions(element) {
    const optionElements = [...element.querySelectorAll('ul.Zy_ulTop > li, div.answerBg')];
    const results = [];
    for (const [index, option] of optionElements.entries()) {
      if (activeFlow && !isSearching) return [];
      const letter = getOptionLetter(option, index);
      const textElement = option.querySelector('a.after, div.after, span.after, .answer_p') || option;
      let text = (await readQuestionText(textElement) || '').trim();
      const visibleLetter = option.querySelector('span[class*="num_option"]')?.textContent.trim().toUpperCase();
      if (textElement === option && /^[A-Z]$/.test(visibleLetter || '')) {
        text = text.replace(new RegExp('^\\s*' + visibleLetter + '[.、．:]?\\s*'), '').trim();
      }
      if (text) results.push(letter + '. ' + text);
    }
    // Partial OCR changes the meaning and numbering of choices; do not send it.
    return results.length === optionElements.length ? results : [];
  }

  const imageQuestions=new WeakMap();
  const titleSelector='h3.mark_name, .mark_name, h3[class*="mark"], div.Zy_TItle, div.stem_answer div.clearfix, .qtContent';
  function questionHeading(element) {
    const vision = globalThis.XxtVision;
    return vision?.questionHeading ? (vision.questionHeading(element) ?? null) : element.querySelector(titleSelector);
  }
  function hasImageQuestion(el, heading = questionHeading(el), body = stemBody(heading)) {
    const vision = globalThis.XxtVision;
    if (!vision) return false;
    return !!(vision.stemElements(body || heading,'img').length ||
      el.querySelector('ul.Zy_ulTop > li img, div.answerBg img'));
  }
  function verifyImageQuestion(q){if(q.imageKey && (!q.vision?.length || !q.element || globalThis.XxtVision.describe(q.element).signature!==q.imageSignature))throw Error('题目原图或选项已变化，请重新识题。');}
  async function readImageQuestion(el,index){
    const V=globalThis.XxtVision,description=V.describe(el),old=imageQuestions.get(el);
    if(old?.signature===description.signature)return {...await flowWait(old.promise),index:index+1,element:el};
    const promise=(async()=>{
      const hint=el.querySelector('span.colorShallow,.colorShallow,span.newZy_TItle');
      const type=normalizeQuestionType(hint?.textContent||el.getAttribute('typename')||guessQuestionType(el,description.options));
      if(!type)throw Error('图片题题型未确认。');
      const blankCount=type.includes('填空')?el.querySelectorAll('input[type="text"],textarea,[contenteditable="true"]').length:0;
      const controller=new AbortController();
      const nativeImages=description.images.filter(image=>new URL(V.imageUrl(image.url)).hostname==='mooc1-api.chaoxing.com');
      const pageImages=description.images.filter(image=>!nativeImages.includes(image));
      const loadPageImages=async()=>{try{return await V.load(pageImages,fetch,AbortSignal.any([controller.signal,AbortSignal.timeout(30000)]));}catch(error){if(controller.signal.aborted)throw error;const result=await sendToBackground('prepareImages',{images:pageImages,localFallback:true});if(result?.error)throw Error(result.error);return result.images;}};
      const files=pageImages.length?await flowWait(loadPageImages(),()=>controller.abort()):[];
      if(nativeImages.length){const result=await sendToBackground('prepareImages',{images:nativeImages});if(result?.error)throw Error(result.error);files.push(...result.images);}
      const loaded={images:description.images.map(image=>files.find(file=>file.label===image.label))};
      if(loaded?.error)throw Error(loaded.error);if(V.describe(el).signature!==description.signature)throw Error('读取原图期间题目已变化，请重试。');
      const q=await V.compose(description,loaded.images,type,blankCount),answerState=getAnswerState(el,type);
      return {...q,imageSignature:description.signature,index:index+1,element:el,answerState,answered:answerState.answered};
    })();imageQuestions.set(el,{signature:description.signature,promise});
    try{return await flowWait(promise);}catch(error){if(imageQuestions.get(el)?.promise===promise)imageQuestions.delete(el);throw error;}
  }

  // ==================== 题目提取 ====================

  async function extractQuestions() {
    const questions = [];
    let qList = document.querySelectorAll('div[id^="question"].questionLi');
    if (qList.length === 0) qList = document.querySelectorAll('div[id^="question"]');
    if (qList.length === 0) qList = document.querySelectorAll('div[id^="sigleQuestionDiv"]');
    if (qList.length === 0) qList = document.querySelectorAll('.singleQuesId');
    if (qList.length === 0) qList = document.querySelectorAll('.TiMu.newTiMu');
    if (qList.length === 0) qList = document.querySelectorAll('.TiMu.divQuestion');
    if (qList.length === 0) qList = document.querySelectorAll('.divQuestion');

    for (let idx = 0; idx < qList.length; idx++) {
      if (activeFlow && !isSearching) break;
      try {
        const q = await extractOneQuestion(qList[idx], idx);
        if (q.title.trim()) questions.push(q);
      } catch(error) {
        if (!hasImageQuestion(qList[idx])) throw error;
        log(`[第${idx + 1}题] 原图不可用，已保留为待处理，其余题目继续：${error.message}`);
      }
    }

    return questions;
  }

  async function extractOneQuestion(el, index) {
    const question = {
      index: index + 1,
      type: '',
      title: '',
      options: [],
      element: el,
      answered: false,
      blankCount: 0
    };


    const heading = questionHeading(el);
    const body = stemBody(heading);
    if (hasImageQuestion(el,heading,body)) return readImageQuestion(el,index);

    const typeSelector = '.colorShallow, .newZy_TItle';
    const typeSpan = heading?.querySelector(typeSelector) || el.querySelector(typeSelector);
    question.type = normalizeQuestionType(typeSpan?.textContent);
    if (heading) {
      const text = semanticStemText(body || heading).trim();
      question.title = body ? text : cleanQuestionTitle(text);
    } else {
      // Some older layouts put the stem directly after the type label.
      const inlineText = [...el.childNodes].filter(node=>node.nodeType===3 || node===typeSpan)
        .map(node=>node.textContent).join('');
      const match = inlineText.match(/(?:\d+[.．、]\s*)?[\[【\(（]?(单选题|多选题|判断题|填空题|简答题|论述题|问答题)[\]】\)）]?\s*(.+)/);
      if (match) {
        question.type = match[1];
        question.title = match[2].replace(/\s+/g, ' ').trim();
      }
    }

    // --- 提取选项 ---
    // 方式1: 作业页 dowork 结构 (div.answerBg)
    const optionEls = el.querySelectorAll('div.answerBg');
    optionEls.forEach((optEl, index) => {
      const letter = getOptionLetter(optEl, index);
      const textEl=optEl.querySelector('a.after, div.after, span.after, .answer_p');
      let optText=semanticQuestionText(textEl || optEl).trim().replace(/\s+/g,' ');
      if(!textEl && letter) optText=optText.replace(new RegExp('^\\s*'+letter+'[.、．:]?\\s*'),'').trim();
      if (optText) question.options.push(letter + '. ' + optText);
    });

    // 方式2: 课程内测页 doHomeWorkNew 结构 (ul.Zy_ulTop > li)
    if (question.options.length === 0) {
      const liOptions = el.querySelectorAll('ul.Zy_ulTop li, ul.Zy_ulTop > li');
      liOptions.forEach((li, index) => {
        const letter = getOptionLetter(li, index);
        // 选项文本在 <a> 标签里
        const aTag = li.querySelector('a.after, a[class*="after"]');
        const optText = aTag ? aTag.textContent.trim() : li.textContent.replace(letter, '').trim();
        if (letter || optText) {
          question.options.push(letter + '. ' + optText);
        }
      });
    }

    // 备用选项提取
    if (question.options.length === 0) {
      const altOptions = el.querySelectorAll('li, label');
      altOptions.forEach(opt => {
        const optText = opt.textContent.trim();
        if (optText && /^[A-Z][、.．\s]/.test(optText)) {
          question.options.push(optText);
        }
      });
    }

    // 如果仍没识别题型，根据内容推断
    if (!question.type) {
      question.type = guessQuestionType(el, question.options);
    }
    question.type = normalizeQuestionType(question.type);

    // --- 统计填空题的空数 ---
    if (question.type.includes('填空')) {
      const blankMatches = question.title.match(/_{2,}|＿{2,}|…{2,}/g);
      if (blankMatches) {
        question.blankCount = blankMatches.length;
      } else {
        // 通过页面上的输入框数量推断
        const inputCount = el.querySelectorAll('input[type="text"], textarea, [contenteditable="true"]').length;
        if (inputCount > 0) question.blankCount = inputCount;
      }
    }

    // --- 识别题目中的图片内容（公式、图表等） ---
    if (window.xxtOcr?.isReady()) {
      const titleContainer = body || heading;
      // The normal image path above has already checked the stem and standard option rows.
      const hasVision = !!globalThis.XxtVision;
      const hasImgInTitle = !hasVision && titleContainer?.querySelector('img');
      const hasImgInOptions = el.querySelector(hasVision ? 'ul.Zy_ulTop li img' : 'div.answerBg img, ul.Zy_ulTop li img');
      if (hasImgInTitle || hasImgInOptions) {
        try {
          // 题干中的图片
          if (hasImgInTitle) {
            const imgText = await flowWait(window.xxtOcr.recognizeImagesInElement(titleContainer));
            if (imgText && imgText.trim()) {
              question.title = question.title ? question.title + ' ' + imgText.trim() : imgText.trim();
            }
          }
          // 选项中的图片
          if (hasImgInOptions) {
            // 作业页选项图片
            const optBgs = el.querySelectorAll('div.answerBg');
            if (optBgs.length > 0) {
              const imgOpts = [];
              optBgs.forEach(optEl => {
                const letter = getOptionLetter(optEl);
                const optText = optEl.textContent.trim();
                const hasImg = optEl.querySelector('img');
                if (hasImg) {
                  // 图片选项：先取已有文本，后面拼接 OCR 结果
                  imgOpts.push({ idx: imgOpts.length, letter, text: optText, el: optEl, hasImg: true });
                } else {
                  imgOpts.push({ idx: imgOpts.length, letter, text: optText, hasImg: false });
                }
              });
              const newOpts = [];
              for (const opt of imgOpts) {
                if (opt.hasImg) {
                  const imgText = await flowWait(window.xxtOcr.recognizeImagesInElement(opt.el));
                  const combined = opt.text + (imgText ? ' ' + imgText.trim() : '');
                  newOpts.push((opt.letter ? opt.letter + '. ' : '') + combined);
                } else {
                  newOpts.push((opt.letter ? opt.letter + '. ' : '') + opt.text);
                }
              }
              if (newOpts.length > 0) question.options = newOpts;
            }
            // 课程内测页选项图片
            const liOpts = el.querySelectorAll('ul.Zy_ulTop > li');
            if (liOpts.length > 0 && optBgs.length === 0) {
              const newOpts = [];
              for (const li of liOpts) {
                const letter = getOptionLetter(li);
                const aTag = li.querySelector('a.after');
                const text = aTag ? aTag.textContent.trim() : li.textContent.replace(letter, '').trim();
                if (li.querySelector('img')) {
                  const imgText = await flowWait(window.xxtOcr.recognizeImagesInElement(li));
                  const combined = text + (imgText ? ' ' + imgText.trim() : '');
                  newOpts.push((letter ? letter + '. ' : '') + combined);
                } else {
                  newOpts.push((letter ? letter + '. ' : '') + text);
                }
              }
              if (newOpts.length > 0) question.options = newOpts;
            }
          }
        } catch (e) { /* 图片 OCR 失败时保留已有文本 */ }
      }
    }

    // --- OCR 截图识别题目（处理字体加密等乱码场景） ---
    if (window.xxtOcr && window.xxtOcr.isReady()) {
      const hasCxSecret = !!document.getElementById('cxSecretStyle');
      if (hasCxSecret) {
        try {
          const ocrTitle = heading && await readQuestionHeading(heading,true,body);
          if (ocrTitle) question.title = ocrTitle;

          // Preserve displayed option letters on both classroom and homework layouts.
          if (el.querySelector('ul.Zy_ulTop > li, div.answerBg')) {
            question.options = await recognizeQuestionOptions(el);
          }
        } catch (e) { /* OCR 失败时保留 DOM 提取结果 */ }
      }
    }

    question.answerState = getAnswerState(el, question.type);
    question.answered = question.answerState.answered;
    return question;
  }

  function guessQuestionType(el, options) {
    if (options.length === 2) {
      const optText = options.join('');
      if (/[对错是否√×✓✗正确错误]/.test(optText)) return '判断题';
    }
    if (options.length > 0) {
      const typeHint = el.textContent;
      if (/多选/.test(typeHint)) return '多选题';
      return '单选题';
    }
    const hasBlank = el.querySelector('input[type="text"], textarea');
    return hasBlank ? '填空题' : '简答题';
  }

  // 只有真实答案才算已作答；富文本空标签和题目元数据不计入。
  function getAnswerState(el, type = '') {
    const nonBlank = value => String(value || '').replace(/[\s\u200B-\u200D\u2060\uFEFF]/g, '').length > 0;
    const hasContent = node => {
      const copy = node.cloneNode(true);
      copy.querySelectorAll('script, style, [data-cke-filler], [data-mce-bogus="all"]').forEach(item => item.remove());
      const placeholder = node.getAttribute?.('data-placeholder') || node.getAttribute?.('placeholder');
      if (placeholder && copy.textContent.trim() === placeholder.trim()) return false;
      return nonBlank(copy.textContent) || !!copy.querySelector('img, svg, video, audio, canvas, math, object, embed');
    };
    const hasStoredContent = value => {
      const template = el.ownerDocument.createElement('template');
      template.innerHTML = value;
      return hasContent(template.content);
    };
    const pageAnswerState = pageAdapter?.answerState?.(el, type);
    if (pageAnswerState) return pageAnswerState;
    const textQuestion = /填空|简答|论述|问答/.test(type);
    if (!textQuestion) {
      if (el.querySelector('span[class*="num_option"].check_answer, span[class*="num_option"].check_answer_dx, div.answerBg.cur, div.answerBg.checked, div.answerBg.selected')) {
        return { answered: true, reason: '选项已选中' };
      }
      if (el.querySelector('input[type="radio"]:checked, input[type="checkbox"]:checked')) {
        return { answered: true, reason: '选项已选中' };
      }
    }
    for (const input of el.querySelectorAll('input[type="hidden"][name]')) {
      // answerId/answerCount/answertype 是元数据。仅识别答案字段本身。
      if (/^answer(?:\d+(?:_\d+)*|_\d+(?:_\d+)*|\[\d+\])?$/i.test(input.name) && hasStoredContent(input.value)) {
        return { answered: true, reason: '答案字段已有内容' };
      }
    }
    for (const editable of el.querySelectorAll('[contenteditable="true"]')) {
      if (hasContent(editable)) return { answered: true, reason: '编辑框已有内容' };
    }
    for (const frame of el.querySelectorAll('iframe')) {
      try {
        const doc = frame.contentDocument;
        if (!doc?.body) continue;
        const editors = doc.body.matches('[contenteditable="true"]') || doc.designMode === 'on'
          ? [doc.body] : [...doc.body.querySelectorAll('[contenteditable="true"]')];
        if (editors.some(hasContent)) return { answered: true, reason: '富文本编辑框已有内容' };
      } catch (e) { /* 跨域说明/附件不影响其他答案区域的判断。 */ }
    }
    const inputSelector = /简答|论述|问答/.test(type) ? 'textarea' : 'input[type="text"], textarea';
    for (const input of el.querySelectorAll(inputSelector)) {
      if (nonBlank(input.value)) return { answered: true, reason: '输入框已有内容' };
    }
    return { answered: false, reason: '尚无答案内容' };
  }

  function isAlreadyAnswered(el, type = '') {
    return getAnswerState(el,type).answered;
  }

  function shouldSkipQuestion(el, type = '') {
    const state=getAnswerState(el,type);
    return state.answered || state.protected;
  }


  // ==================== 答案面板 ====================

  let answerPanelVisible = false;

  async function toggleAnswerPanel() {
    if (typeof chrome !== 'undefined' && chrome.runtime?.sendMessage) selectCacheNamespace(await sendToBackground('getSettings'));
    answerPanelVisible = !answerPanelVisible;

    let panel = document.getElementById('xxt-answer-panel');
    if (!panel) {
      panel = document.createElement('div');
      panel.id = 'xxt-answer-panel';
      panel.setAttribute('data-xxt-theme', resolveUiTheme(uiThemeMode));
      document.body.appendChild(panel);
    } else {
      panel.setAttribute('data-xxt-theme', resolveUiTheme(uiThemeMode));
    }

    if (answerPanelVisible) {
      await renderAnswerPanel(panel);
      panel.classList.add('open');
    } else {
      panel.classList.remove('open');
    }
  }

  async function renderAnswerPanel(panel) {
    const cache = loadCache();
    const questions = await extractQuestions();
    const entries = questions.map(q => {
      const answer = getCacheAnswer(q, cache);
      const fixed = getCorrection(q);
      const audit = fixed && pageAdapter?.auditChoice?.(q, fixed.answer);
      return { index: q.index, type: q.type, title: q.title, options: q.options, answer: answer || null, fixed, audit };
    });

    let html = `<div class="xxt-ap-header">
      <span>${corrections ? '答案与纠正' : '答案缓存'} (${Object.keys(cache).length} 条模型缓存)</span>
      <button id="xxt-ap-close">&times;</button>
    </div>`;

    if (entries.length === 0) {
      html += '<div class="xxt-ap-empty">暂无题目数据</div>';
    } else {
      const audited = entries.filter(e => e.audit);
      if (audited.length) {
        const differing = audited.filter(e => e.audit.state === 'different').map(e => e.index);
        const confirmed = audited.filter(e => e.audit.state === 'saved').length;
        html += `<p class="xxt-ap-audit-summary">本页可核对纠正 ${audited.length} 题，已保存且一致 ${confirmed} 题。${differing.length ? '与纠正不符的题号：' + differing.join('、') + '。' : ''}</p>`;
      }
      html += '<div class="xxt-ap-list">';
      entries.forEach(e => {
        const statusClass = e.answer ? 'has-answer' : 'no-answer';
        const sourceBadge = e.fixed ? `<span class="xxt-ap-source">${({platform:'平台公布答案',graded:'平台得分核实',eliminated:'排除后唯一答案'}[e.fixed.correctionSource] || '人工纠正')}</span>` : '';
        html += `<div class="xxt-ap-item ${statusClass}">
          <div class="xxt-ap-num"><span>第${e.index}题 <span class="xxt-ap-type">${e.type}</span></span>${sourceBadge}</div>
          <div class="xxt-ap-title">${escapeHtml(e.title)}</div>
          ${e.audit ? '<div class="xxt-ap-audit-msg">' + escapeHtml(e.audit.message) + '</div>' : ''}
          <div class="xxt-ap-answer">${e.answer ? '<b>' + escapeHtml(e.answer) + '</b>' : '<span class="xxt-ap-pending">暂无可填答案</span>'}</div>
          ${corrections ? `<details><summary>纠正答案</summary><div class="xxt-ap-opts">${e.options.map(o=>escapeHtml(o)).join('<br>')}</div><textarea data-correction-input="${e.index}" placeholder="单选填字母，多选填多个字母；填空用 | 分隔，简答可填写完整内容">${escapeHtml(e.answer || '')}</textarea><div class="xxt-ap-corr-actions"><button data-correction-save="${e.index}">保存纠正</button>${e.fixed ? `<button class="xxt-btn-danger-ghost" data-correction-remove="${e.index}">撤销纠正并清除此题模型缓存</button>` : ''}</div></details>` : ''}
        </div>`;
      });
      html += '</div>';
    }

    if(corrections) html += '<p class="xxt-correction-hint">纠正答案优先使用，仅更新本机记录，不会改动页面已选答案或已交试卷。</p><div id="xxt-correction-status" role="status"></div>';
    html += `<button id="xxt-ap-clear-cache">${corrections ? '清空模型缓存（保留纠正）' : '清空缓存'}</button>`;
    panel.innerHTML = html;

    panel.querySelector('#xxt-ap-close').addEventListener('click', () => toggleAnswerPanel());
    for(const button of panel.querySelectorAll('[data-correction-save],[data-correction-remove]')) {
      button.disabled=isSearching || activeFlow || correctionBusy;
      button.addEventListener('click',async()=>{
        const status=panel.querySelector('#xxt-correction-status');
        if(isSearching || activeFlow || correctionBusy) {status.textContent='请先停止搜题，再纠正答案。';return;}
        correctionBusy=true;button.disabled=true;
        const index=Number(button.dataset.correctionSave || button.dataset.correctionRemove);
        const q=questions.find(q=>q.index===index);
        try {
          const remove=!!button.dataset.correctionRemove;
          const answer=panel.querySelector(`[data-correction-input="${index}"]`).value;
          const result=await sendToBackground(remove?'removeCorrection':'saveCorrection',{expectedScope:correctionScope,question:{title:q.title,type:q.type,options:q.options,blankCount:q.blankCount || 0,imageKey:q.imageKey || ''},answer});
          if(result?.error) throw Error(result.error);
          clearRelatedCache(q);correctionRecords=corrections.indexed(result.records);
          synchronizeCorrectionCache();
          q.element.querySelector('.xxt-answer-tag')?.remove();
          const fixed=getCorrection(q);if(fixed) renderAnswerTag(q,fixed);
          log(remove?`第${index}题已撤销纠正并清除旧缓存`:`第${index}题纠正已保存`);
          await renderAnswerPanel(panel);
          panel.querySelector('#xxt-correction-status').textContent=remove?'已撤销；下次重新搜题。':'已保存；之后优先使用纠正答案。';
        } catch(error) {status.textContent=error.message;}
        finally {correctionBusy=false;for(const b of panel.querySelectorAll('[data-correction-save],[data-correction-remove]')) b.disabled=isSearching || activeFlow;}
      });
    }
    panel.querySelector('#xxt-ap-clear-cache').addEventListener('click', async () => {
      if (confirm('确定清空所有答案缓存？')) {
        localStorage.removeItem(CACHE_KEY);
        if(corrections) await sendToBackground('clearModelCache');
        renderAnswerPanel(panel);
        log('🗑️ 答案缓存已清空');
      }
    });
  }

  // ==================== 预览题目（调试用） ====================

  async function previewQuestions() {
    // 清除旧的高亮
    document.querySelectorAll('.xxt-debug-tag').forEach(el => el.remove());
    document.querySelectorAll('div[id^="question"]').forEach(el => {
      el.style.outline = '';
      el.style.outlineOffset = '';
    });
    document.querySelectorAll('.TiMu').forEach(el => {
      el.style.outline = '';
      el.style.outlineOffset = '';
    });

    const questions = await extractQuestions();

    if (questions.length === 0) {
      log('⚠ 未检测到任何题目');
      return;
    }

    log(`📋 解析到 ${questions.length} 道题目：`);
    log('─'.repeat(40));

    questions.forEach(q => {
      log(`【第 ${q.index} 题】[${q.type}]`);
      log(`  题干: ${q.title}`);
      if (q.options.length > 0) {
        q.options.forEach((opt, i) => {
          log(`  ${String.fromCharCode(65 + i)}: ${opt}`);
        });
      } else {
        log(`  (无选项)`);
      }

      // 在页面 DOM 上标记高亮
      if (q.element) {
        const tag = document.createElement('div');
        tag.className = 'xxt-debug-tag';
        tag.innerHTML = `<b>[${q.type}]</b> 答案区 → ${q.options.length > 0 ? q.options.length + '个选项' : '无选项'}`;
        q.element.style.outline = '2px solid #a8d8ea';
        q.element.style.outlineOffset = '2px';
        q.element.insertBefore(tag, q.element.firstChild);
      }
    });

    log('─'.repeat(40));
    log(`✅ 预览完成，共 ${questions.length} 题`);
    log('题目已在页面中高亮标记，检查完毕后可刷新页面清除');
  }

  // ==================== 搜题主流程 ====================

  async function startSearch() {
    if (isSearching || activeFlow || correctionBusy) return;

    activeFlow = true;
    isSearching = true;
    wasStopped = false;
    lastFlowError = '';
    currentIndex = 0;
    totalCount = 0;
    updateFloatBtn();
    try {
    const questions = await extractQuestions();
    if (!isSearching) return;
    if (questions.length === 0) {
      log('未检测到题目，请确认当前页面是作业页');
      return;
    }
    totalCount = questions.length;
    questionResults.clear();
    updateFloatBtn();
    log(`开始搜题，共 ${totalCount} 道`);
    const settings = await sendToBackground('getSettings');
    selectCacheNamespace(settings);
    if (pageAdapter?.synchronizeExisting && !await pageAdapter.synchronizeExisting()) return;
    log(settings.provider === 'chatgpt' ? `当前服务：ChatGPT 订阅（${settings.chatgptModel || '未选模型'}）` : `当前服务：API（${settings.model || '默认模型'}）`);
    const delay = getQuestionDelay(settings);

      for (let i = 0; i < questions.length; i++) {
        if (!isSearching) break;
        currentIndex = i + 1;
        updateFloatBtn();

        const q = questions[i];

        // 跳过已答过的题目
        if (shouldSkipQuestion(q.element, q.type)) {
          log(`[第${currentIndex}题] 已答过（${q.answerState?.reason || "已有答案"}），跳过`);
          continue;
        }

        log(`[第${currentIndex}题] 📖 ${q.title.substring(0, 60)}${q.title.length > 60 ? '...' : ''}`);

        if (q.options.length > 0) {
          log(`[第${currentIndex}题] 📋 ${q.options.map((o, j) => String.fromCharCode(65 + j) + '.' + o.substring(0, 20)).join(' | ')}`);
        }

        // 先查前端缓存
        const hit = getCacheResult(q);
        if (hit) {
          const cached = hit.answer;
          logCacheHit(currentIndex, hit);
          questionResults.set(currentIndex, { status: 'success', answer: cached });
          renderAnswerTag(q, { answer: cached });
          continue;
        }

        // 调用 AI
        log(`[第${currentIndex}题] 🔍 正在搜索答案...`);
        const searchStart = Date.now();
        const result = await solveWithRetry(q, currentIndex);
        const searchTime = ((Date.now() - searchStart) / 1000).toFixed(1);

        if (!isSearching) break;

        if (!result.error && !isUsableAnswer(q, result.answer)) result.error = '返回答案为空或只有分隔符，请重新搜题';
        if (result.error) {
          q.retryAllowed = result.repairable;
          log(`[第${currentIndex}题] ❌ 搜索失败 (${searchTime}s): ${result.error}`);
          questionResults.set(currentIndex, { status: 'fail', answer: null });
          continue;
        }

        log(`[第${currentIndex}题] ✅ 答案: ${result.answer} (${searchTime}s)`);
        // 存入前端缓存
        setCacheAnswer(q, result.answer);
        questionResults.set(currentIndex, { status: 'success', answer: result.answer });

        // 渲染到页面题目旁边
        renderAnswerTag(q, result);

        // 延迟
        if (i < questions.length - 1 && isSearching) {
          await abortableDelay(delay);
        }
      }

      const repair = isSearching ? await repairUnanswered(questions, {delay}) : null;
      if (isSearching) {
        log(repair.remaining.length ? '⚠ 搜题结束，仍有无答案题目需要检查。' : '🎉 全部搜题完成！');
        showSummary();
      }
    } catch (err) {
      if (!wasStopped) { lastFlowError = err.message; log('❌ 运行错误: ' + err.message); }
    } finally {
      activeFlow = false;
      isSearching = false;
      if (!wasStopped) totalCount = currentIndex;
      updateFloatBtn();
    }
  }

  function stopSearch() {
    pageAdapter?.onStop?.();
    isSearching = false;
    wasStopped = true;
    for (const cancel of [...pendingFlowWaits]) cancel();
    if (window.__xxtDelayResolve) {
      window.__xxtDelayResolve();
      window.__xxtDelayResolve = null;
    }
    updateFloatBtn();
    log('⏹ 已停止，已保存答案保留；可再次点击一键搜题');
  }

  function abortableDelay(ms) {
    return new Promise(resolve => {
      const finish = () => {
        clearTimeout(timer);
        if (window.__xxtDelayResolve === finish) window.__xxtDelayResolve = null;
        resolve();
      };
      const timer = setTimeout(finish, ms);
      window.__xxtDelayResolve = finish;
    });
  }

  // 在题目 DOM 旁边插入答案标签
  function renderAnswerTag(question, result) {
    if (!question.element) return;

    const oldTag = question.element.querySelector('.xxt-answer-tag');
    if (oldTag) oldTag.remove();

    const tag = document.createElement('div');
    tag.className = 'xxt-answer-tag';
    const label = result.modelAlternative ? '排除错项后的模型候选（未核实）' : '答案';
    tag.innerHTML = `<strong>${label}: ${escapeHtml(result.answer || '')}</strong>`;
    question.element.appendChild(tag);
  }

  // ==================== 自动填答 ====================

  function isExamPreviewPage() {
    return pageAdapter?.isPreview?.() === true;
  }

  async function autoFillAnswer(question, answer) {
    const stats=flowStats;
    if (!stats) return performFill(question,answer);
    const start=performance.now();
    try { return await performFill(question,answer); }
    finally { stats.fill+=performance.now()-start; }
  }

  async function performFill(question, answer) {
    if (activeFlow && !isSearching) return false;
    try{verifyImageQuestion(question);}catch(error){log(error.message);return false;}
    const preview = isExamPreviewPage();
    const examChoice = pageAdapter?.kind === 'exam' && /单选|多选|判断/.test(question.type);
    const matched = examChoice && getCorrection(question);
    const ok = await (pageAdapter?.autoFillAnswer
      ? pageAdapter.autoFillAnswer(question, answer) : fillAnswerControls(question, answer));
    if (ok && examChoice && corrections && correctionScope && question.title) {
      if (!preview) {
        try {
          const selected = choiceControls(question).filter(row => optionIsSelected(row.element)).map(row => row.letter).join('');
          if (!selected || !corrections.sameValue(corrections.create(question, selected, correctionScope),
              corrections.create(question, answer, correctionScope))) return false;
        } catch { return false; }
      }
      try {
        const source = matched?.answer === answer ? matched.correctionSource : 'ordinary';
        const receipt = await corrections.rememberReceipt(question, answer, correctionScope, source, preview ? 'saved' : 'selected');
        if (chrome?.storage?.local) {
          const result = await sendToBackground('storeExamReceipt', {receipt});
          if (result?.error) throw Error(result.error);
        }
      } catch { log(`第${question.index}题的填答来源未能完整记录，请核对页面。`); }
    }
    return ok;
  }

  async function fillAnswerControls(question, answer) {
    if (!question.element || !answer) return false;

    const type = question.type.replace(/\s/g, '');
    log(`[填答] 题型="${type}" 答案="${answer}"`);

    if (type.includes('多选') || type.includes('单选')) {
      return fillChoice(question, answer);
    }

    if (type.includes('判断')) {
      return fillJudgement(question, answer);
    }

    if (type.includes('填空')) {
      return fillBlank(question, answer);
    }

    if (/简答|论述|问答/.test(type)) {
      return fillLongAnswer(question, answer);
    }

    // 兜底：答案全是字母按选择题处理
    const cleanAnswer = answer.replace(/[,，、\s]/g, '');
    if (/^[A-Z]+$/i.test(cleanAnswer) && cleanAnswer.length <= 6) {
      return fillChoice(question, answer);
    }

    return false;
  }

  // 获取选项字母（统一用显示文本，避免超星 data 属性扰乱）
  function getOptionLetter(optEl, index) {
    const letterSpan = optEl.querySelector('span[class*="num_option"]');
    if (letterSpan) {
      const text = letterSpan.textContent.trim().toUpperCase();
      const label = text.match(/^([A-Z])[.．、:]?$/);
      if (label) return label[1];
    }
    return optEl.textContent.trim().match(/^([A-Z])[、.．\s]/)?.[1] ||
      (Number.isInteger(index) ? String.fromCharCode(65 + index) : '');
  }

  function optionIsSelected(optEl) {
    const marked = !!optEl.querySelector('input[type="radio"]:checked, input[type="checkbox"]:checked')
      || optEl.matches('.cur, .checked, .selected')
      || !!optEl.querySelector('span[class*="num_option"].check_answer, span[class*="num_option"].check_answer_dx');
    // On homework a stale accessibility flag can survive clearing the visible circle.
    if (pageAdapter?.kind==='homework' && optEl.matches('.answerBg') &&
        optEl.querySelector('span[class*="num_option"]')) return marked;
    return marked || optEl.matches('[aria-checked="true"]') || !!optEl.querySelector('[aria-checked="true"]');
  }

  // A letter click already bubbles to its container. Clicking both can cancel the selection.
  async function clickOption(optEl) {
    if (activeFlow && !isSearching) return false;
    if (isExamPreviewPage()) return pageAdapter.clickOption(optEl);
    if (optionIsSelected(optEl)) return true;
    const target = optEl.querySelector('span[class*="num_option"]') || optEl;
    target.click();
    if (optionIsSelected(optEl)) return true;
    await new Promise(resolve => setTimeout(resolve, 100));
    if (activeFlow && !isSearching) return false;
    if (optionIsSelected(optEl)) return true;

    // For plain form controls, use a native click rather than forcing checked=true.
    const input = optEl.querySelector('input[type="radio"], input[type="checkbox"]');
    if (input && !input.disabled && !input.checked) {
      input.click();
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    return optionIsSelected(optEl);
  }

  function choiceControls(question) {
    let optionEls = [...question.element.querySelectorAll('div.answerBg')];
    if (!optionEls.length) {
      optionEls = [...question.element.querySelectorAll('ul.Zy_ulTop li')];
    }
    return optionEls.map((element, index) => ({letter:getOptionLetter(element, index), element}));
  }

  function matchesChoice(options, letters) {
    return options.length>0 && letters.length>0 && letters.every(l=>options.some(o=>o.letter===l))
      && options.every(o=>optionIsSelected(o.element)===letters.includes(o.letter));
  }

  async function fillChoice(question, answer) {
    const letters = [...new Set(answer.replace(/[,，、\s]/g, '').toUpperCase()
      .split('').filter(c => /[A-Z]/.test(c)))];
    log(`[填答] 需要选择: ${letters.join(',')}`);
    const options = choiceControls(question);
    if (question.redo && /多选/.test(question.type)) {
      for (const opt of options) {
        if (!isSearching) return false;
        if (letters.includes(opt.letter) || !optionIsSelected(opt.element)) continue;
        (opt.element.querySelector('span[class*="num_option"]') || opt.element).click();
        if (optionIsSelected(opt.element)) await abortableDelay(100);
        if (optionIsSelected(opt.element)) return false;
      }
    }
    let filled = 0;
    for (const letter of letters) {
      if (activeFlow && !isSearching) break;
      if (pageAdapter?.isBlocked?.()) break;
      const option = options.find(item => item.letter === letter);
      if (option && await clickOption(option.element)) filled++;
    }
    if (!filled && !pageAdapter?.isBlocked?.()) log('[填答] 未检测到选项实际选中，请核对页面控件');
    return letters.length > 0 && filled === letters.length &&
      (pageAdapter?.kind!=='homework' || matchesChoice(choiceControls(question),letters));
  }

  // 判断题：匹配对/错选项
  async function fillJudgement(question, answer) {
    const wanted = corrections.judgementMeaning(answer);
    const options = [...question.element.querySelectorAll('ul.Zy_ulTop > li, div.answerBg')];
    if (options.length === 2 && wanted) {
      const recognized = await recognizeQuestionOptions(question.element);
      const meanings = corrections.optionsOf({options: recognized}).map(o => corrections.judgementMeaning(o.text));
      if (meanings.includes('对') && meanings.includes('错')) return clickOption(options[meanings.indexOf(wanted)]);
    }
    log('[填答] 判断题答案或正反选项无法确认，请核对本题');
    return false;
  }

  // 简答/论述：完整文本写入当前题目的可编辑区域。
  async function fillLongAnswer(question, answer) {
    const text = String(answer).replace(/\r\n?/g, '\n').trim();
    if (!isUsableAnswer(question, text)) {
      log('[填答] 简答题答案为空或只有分隔符，不计为成功');
      return false;
    }
    const root = question.element;
    const visible = element => {
      for (let node = element; node && node.nodeType === 1; node = node.parentElement) {
        if (node.hidden || node.getAttribute('aria-hidden') === 'true') return false;
        const style = node.ownerDocument.defaultView.getComputedStyle(node);
        if (style.display === 'none' || style.visibility === 'hidden') return false;
      }
      return true;
    };
    const candidates = [...root.querySelectorAll('[contenteditable="true"]')]
      .filter(el => visible(el) && !el.parentElement?.closest('[contenteditable="true"]'));
    for (const frame of root.querySelectorAll('iframe')) {
      if (!visible(frame)) continue;
      try {
        const doc = frame.contentDocument;
        if (!doc?.body) continue;
        const editable = doc.body.matches('[contenteditable="true"]') || doc.designMode === 'on'
          ? doc.body : doc.body.querySelector('[contenteditable="true"]');
        if (editable && visible(editable)) candidates.push(editable);
      } catch (e) { /* 跨域编辑器不可访问，继续检查其他输入区域。 */ }
    }
    candidates.push(...[...root.querySelectorAll('textarea')]
      .filter(el => visible(el) && !el.disabled && !el.readOnly));
    const target = candidates[0];
    if (!target) {
      log('[填答] 简答题未找到可用编辑框');
      return false;
    }
    const view = target.ownerDocument.defaultView;
    const isTextarea = target.tagName === 'TEXTAREA';
    if (isTextarea) {
      const setter = Object.getOwnPropertyDescriptor(view.HTMLTextAreaElement.prototype, 'value')?.set;
      if (setter) setter.call(target, text);
      else target.value = text;
    } else {
      const fragment = target.ownerDocument.createDocumentFragment();
      text.split('\n').forEach((line, index) => {
        if (index) fragment.appendChild(target.ownerDocument.createElement('br'));
        fragment.appendChild(target.ownerDocument.createTextNode(line));
      });
      target.replaceChildren(fragment);
    }
    target.dispatchEvent(new view.Event('input', { bubbles: true }));
    target.dispatchEvent(new view.Event('change', { bubbles: true }));
    await new Promise(resolve => setTimeout(resolve, 100));
    let actual;
    if (isTextarea) actual = target.value;
    else {
      const copy = target.cloneNode(true);
      copy.querySelectorAll('br').forEach(br => br.replaceWith('\n'));
      actual = copy.textContent;
    }
    const ok = target.isConnected && actual.replace(/\r\n?/g, '\n').trim() === text;
    log(`[填答] 简答题: ${ok ? '已填入并核对' : '编辑框未保留完整答案'}`);
    return ok;
  }


  // 填空题：向编辑器插入文本
  function fillBlank(question, answer) {
    const blanks = answer.split('|').map(s => s.trim());
    let filled = 0;

    // 收集所有可能的填空输入区域
    let answerDivs = question.element.querySelectorAll('div.Answer');
    if (answerDivs.length === 0) {
      answerDivs = question.element.querySelectorAll('div.answerTip, div.write-tip-wrap, div[id^="answer"]');
    }

    answerDivs.forEach((div, i) => {
      const text = blanks[i] || blanks[0] || '';
      if (!text) return;

      // 方式1：UEditor API
      const editorDiv = div.querySelector('.edui-editor');
      if (editorDiv) {
        const editorId = editorDiv.id;
        try {
          if (window.UE && typeof UE.getEditor === 'function') {
            const editor = UE.getEditor(editorId);
            if (editor && editor.setContent) {
              editor.setContent(text);
              filled++;
              return;
            }
          }
        } catch (e) { /* 降级 */ }

        const editable = div.querySelector('[contenteditable="true"]');
        if (editable) {
          editable.textContent = text;
          editable.dispatchEvent(new Event('input', { bubbles: true }));
          filled++;
          return;
        }

        const iframe = div.querySelector('iframe');
        if (iframe && iframe.contentDocument) {
          iframe.contentDocument.body.textContent = text;
          iframe.contentDocument.body.dispatchEvent(new Event('input', { bubbles: true }));
          filled++;
          return;
        }
      }

      const textarea = div.querySelector('textarea');
      if (textarea) {
        const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')?.set;
        if (setter) setter.call(textarea, text);
        else textarea.value = text;
        textarea.dispatchEvent(new Event('input', { bubbles: true }));
        textarea.dispatchEvent(new Event('change', { bubbles: true }));
        filled++;
        return;
      }

      const input = div.querySelector('input[type="text"]');
      if (input) {
        const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
        if (setter) setter.call(input, text);
        else input.value = text;
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
        filled++;
        return;
      }
    });

    // 回退：在整个题目元素中找 input/textarea
    if (filled === 0) {
      const inputs = question.element.querySelectorAll('input[type="text"], textarea');
      inputs.forEach((input, i) => {
        const text = blanks[i] || blanks[0] || '';
        if (!text) return;
        const setter = Object.getOwnPropertyDescriptor(
          (input.tagName === 'TEXTAREA' ? HTMLTextAreaElement : HTMLInputElement).prototype, 'value'
        )?.set;
        if (setter) setter.call(input, text);
        else input.value = text;
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
        filled++;
      });
    }

    log(`[填答] 填空题: ${filled} 个空已填入`);
    return filled > 0;
  }

  // 清除当前作业页已选/已填答案（仅清理答案本身，不触碰题目元数据；考试预览禁止清空）
  function clearAllAnswers() {
    if (isExamPreviewPage()) { log('考试预览保留已有答案，请在页面上手动更改。'); return 0; }
    let cleared = 0;
    const roots=[...document.querySelectorAll('.questionLi,.singleQuesId,.TiMu,.divQuestion,[id^="sigleQuestionDiv"]')];
    const editable=selector=>[...document.querySelectorAll(selector)].filter(n=>{
      if (n.closest('#xxt-answer-panel,#xxt-float,#xxt-correction-review,.mark_answer')) return false;
      return !roots.length || n.closest('.questionLi,.singleQuesId,.TiMu,.divQuestion,[id^="sigleQuestionDiv"]');
    });
    for (const root of roots) {
      root.querySelectorAll('.xxt-answer-tag').forEach(tag=>tag.remove());
      if (!root.querySelector('.answerBg,ul.Zy_ulTop')) continue;
      root.querySelectorAll('.answerBg[aria-checked="true"],.answerBg [aria-checked="true"],ul.Zy_ulTop [aria-checked="true"]')
        .forEach(n=>n.setAttribute('aria-checked','false'));
      const id=root.id.match(/^question(\d+)$/)?.[1];
      if (id && pageAdapter?.kind==='homework') document.getElementById('answerSheet'+id)?.classList.remove('active');
    }

    // 取消 radio/checkbox 选中
    editable('input[type="radio"]:checked, input[type="checkbox"]:checked').forEach(input => {
      input.checked = false;
      input.dispatchEvent(new Event('change', { bubbles: true }));
      cleared++;
    });

    // 移除选项高亮样式 + 单/多选 check_answer / check_answer_dx
    editable('div.answerBg.cur, div.answerBg.checked, div.answerBg.selected').forEach(el => {
      el.classList.remove('cur', 'checked', 'selected');
      cleared++;
    });
    editable('span[class*="num_option"].check_answer, span[class*="num_option"].check_answer_dx').forEach(el => {
      el.classList.remove('check_answer', 'check_answer_dx');
      cleared++;
    });

    // 清除文本输入与富文本编辑区
    editable('input[type="text"]').forEach(input => {
      if (input.value) { input.value = ''; input.dispatchEvent(new Event('input', { bubbles: true })); cleared++; }
    });
    editable('textarea').forEach(ta => {
      if (ta.closest('#xxt-answer-panel, #xxt-float, #xxt-correction-review')) return;
      if (ta.value) { ta.value = ''; ta.dispatchEvent(new Event('input', { bubbles: true })); cleared++; }
    });
    editable('[contenteditable="true"]').forEach(el => {
      if (el.closest('#xxt-answer-panel, #xxt-float, #xxt-correction-review')) return;
      if (el.textContent.trim() || el.querySelector('img, svg, math')) { el.textContent = ''; cleared++; }
    });
    editable('iframe').forEach(frame => {
      try {
        const doc = frame.contentDocument;
        if (!doc?.body) return;
        const editors = doc.body.matches('[contenteditable="true"]') || doc.designMode === 'on'
          ? [doc.body] : [...doc.body.querySelectorAll('[contenteditable="true"]')];
        editors.forEach(body => {
          if (body.textContent.trim() || body.querySelector('img, svg, math')) {
            body.textContent = '';
            body.dispatchEvent(new doc.defaultView.Event('input', { bubbles: true }));
            cleared++;
          }
        });
      } catch { /* 跨域 iframe 不处理 */ }
    });

    // 仅清除真正的隐藏答案字段，保留 answerId/answerCount/answertype 等元数据
    editable('input[type="hidden"][name]').forEach(input => {
      const name = input.name || '';
      if (!/^answers?(?:\d+(?:_\d+)*|_\d+(?:_\d+)*|\[\d+\])?$/i.test(name)) return;
      if (input.value) { input.value = ''; cleared++; }
    });

    return cleared;
  }

  // 清空答案：仅清空当前作业页已填内容，不再自动重填（保留函数名兼容现有测试）
  async function reFillAll() {
    if (isSearching || activeFlow || correctionBusy) { log('当前任务尚未结束，请先停止再清空；已有答案已保留。'); return; }
    if (isExamPreviewPage()) { log('考试预览保留已有答案，请在页面上手动更改。'); return; }
    const cleared = clearAllAnswers();
    questionResults.clear();
    currentIndex=totalCount=0;
    lastFlowError='';
    wasStopped=false;
    updateFloatBtn();
    log(`已清空 ${cleared} 处作答内容，如需重新填入可点「一键答题」。`);
  }

  // 一键填答所有已有答案的题目
  async function autoFillAll(onlyCorrected = false) {
    if (isSearching || activeFlow || correctionBusy) { log('当前任务尚未结束，请先停止后再填答。'); return; }
    isSearching = true;
    activeFlow = true;
    wasStopped = false;
    lastFlowError = '';
    pageAdapter?.reset?.();
    updateFloatBtn();
    try {
      if (pageAdapter?.prepareFill && !await pageAdapter.prepareFill()) return;
      return await fillAllPage(onlyCorrected === true);
    } catch(error) {
      if (!wasStopped) { lastFlowError = error.message; log('填答中断：' + error.message); }
    } finally { isSearching = false; activeFlow = false; updateFloatBtn(); }
  }

  async function fillAllPage(onlyCorrected = false) {
    pageAdapter?.reset?.();
    const settings = typeof chrome !== 'undefined' && chrome.runtime?.sendMessage ? await sendToBackground('getSettings') : {};
    selectCacheNamespace(settings);
    if (pageAdapter?.synchronizeExisting && !await pageAdapter.synchronizeExisting()) return;
    const questions = await extractQuestions();
    const cache = loadCache();
    let filled = 0, failed = 0, skipped = 0;
    const unresolved = [];

    log(`开始填答，共 ${questions.length} 题，缓存 ${Object.keys(cache).length} 条`);

    for (const q of questions) {
      if ((activeFlow && !isSearching) || pageAdapter?.isBlocked?.()) break;
      // 已作答的题目跳过，避免重复点击导致取消选中
      const currentState = getAnswerState(q.element,q.type);
      if (currentState.answered || currentState.protected) {
        log(`[第${q.index}题] ${currentState.reason || '已有答案'}，跳过`);
        skipped++;
        continue;
      }

      const fixed = onlyCorrected ? corrections.lookup(correctionRecords,q,correctionScope) : null;
      const answer = onlyCorrected ? fixed?.answer : getCacheAnswer(q, cache);
      if (!answer) {
        if (onlyCorrected) unresolved.push(q.index);
        log(`[第${q.index}题] ${fixed?.error || (onlyCorrected ? '未匹配到纠正记录' : '尚无可填答案，请先搜题')}`);
        skipped++;
        continue;
      }

      if (onlyCorrected) logCacheHit(q.index, fixed);
      const ok = await autoFillAnswer(q, answer);
      if (ok) {
        log(`[第${q.index}题] ${answer}`);
        filled++;
      } else {
        if (isExamPreviewPage()) { failed++; break; }
        // 重试一次（部分页面需要二次点击才能选中）
        await new Promise(r => setTimeout(r, 200));
        const ok2 = await autoFillAnswer(q, answer);
        if (ok2) {
          log(`[第${q.index}题] ${answer} (重试成功)`);
          filled++;
        } else {
          log(`[第${q.index}题] 填答失败: 题型=${q.type} 答案=${answer}`);
          failed++;
        }
      }

      if (settings.fastMode === false) await abortableDelay(200);
      else if ((filled+failed)%10===0) await abortableDelay(0);
    }

    log(`填答完成: 成功 ${filled} | 失败 ${failed} | 跳过 ${skipped}`);
    if (unresolved.length) log(`待核对纠正记录：第 ${unresolved.join('、')} 题。`);
  }

  function showSummary() {
    let success = 0, fail = 0;
    const failList = [];

    questionResults.forEach((r, idx) => {
      if (r.status === 'success') success++;
      else { fail++; failList.push(idx); }
    });

    log(`📊 汇总: 成功 ${success} | 失败 ${fail}`);
    if (failList.length > 0) {
      log(`⚠ 失败: 第 ${failList.join(', ')} 题`);
    }
  }

  // ==================== OCR 手动识别 ====================

  async function ocrCurrentQuestions() {
    if (!window.xxtOcr) {
      log('❌ OCR 模块未加载，请刷新页面后重试');
      return;
    }

    if (!window.xxtOcr.isReady()) {
      log('❌ OCR 引擎未就绪（tesseract.js 或 html2canvas 未加载），请刷新页面后重试');
      return;
    }

    // 不走 extractQuestions（里面也会 OCR），直接拿 DOM 元素
    let qList = document.querySelectorAll('div[id^="question"].questionLi');
    if (qList.length === 0) qList = document.querySelectorAll('div[id^="question"]');
    if (qList.length === 0) qList = document.querySelectorAll('div[id^="sigleQuestionDiv"]');
    if (qList.length === 0) qList = document.querySelectorAll('.singleQuesId');
    if (qList.length === 0) qList = document.querySelectorAll('.TiMu.newTiMu');
    if (qList.length === 0) qList = document.querySelectorAll('.TiMu.divQuestion');
    if (qList.length === 0) qList = document.querySelectorAll('.divQuestion');

    if (qList.length === 0) {
      log('⚠ 未检测到题目');
      return;
    }

    log(`📷 发现 ${qList.length} 道题，开始 OCR 截图识别...`);
    let recognized = 0;

    for (let idx = 0; idx < qList.length; idx++) {
      const el = qList[idx];
      log(`[第${idx + 1}题] 📷 正在截图识别...`);

      let ocrTitle = null;
      const ocrOpts = [];

      // 截图识别题干区域
      const titleEl = questionHeading(el);
      if (titleEl) ocrTitle = await readQuestionHeading(titleEl,true);

      ocrOpts.push(...await recognizeQuestionOptions(el));

      if (ocrTitle || ocrOpts.length > 0) {
        recognized++;
        const display = [ocrTitle, ...ocrOpts].filter(Boolean).join(' | ');
        log(`[第${idx + 1}题] ✅ ${display.substring(0, 100)}${display.length > 100 ? '...' : ''}`);

        // 显示到页面上
        const oldTag = el.querySelector('.xxt-ocr-tag');
        if (oldTag) oldTag.remove();
        const tag = document.createElement('div');
        tag.className = 'xxt-ocr-tag';
        let tagHtml = '';
        if (ocrTitle) tagHtml += `<strong>题干:</strong> ${escapeHtml(ocrTitle)}`;
        if (ocrOpts.length > 0) {
          tagHtml += (ocrTitle ? '<br>' : '') + `<strong>选项:</strong> ` + ocrOpts.map(o => escapeHtml(o)).join(' | ');
        }
        tag.innerHTML = tagHtml;
        el.appendChild(tag);
      } else {
        log(`[第${idx + 1}题] ❌ OCR 未识别到文字`);
      }
    }

    log(`📊 OCR 完成: 成功识别 ${recognized}/${qList.length} 题`);
  }

  // ==================== 一键流程：OCR → 搜题 → 填答 ====================

  function redoItems() {
    if (!pageAdapter?.grade) return [];
    return [...document.querySelectorAll('.questionLi')].map((element,i)=>({
      element,index:i+1,grade:pageAdapter.grade(element),
      type:normalizeQuestionType(element.querySelector('.mark_name .colorShallow')?.textContent || '')
    }));
  }

  function validRedoChoice(question,answer) {
    if (!answer || !/^[A-Z]+$/.test(answer) || new Set(answer).size!==answer.length ||
        (/单选/.test(question.type) && answer.length!==1)) return false;
    const labels=choiceControls(question).map(o=>o.letter);
    return labels.length>=2 && new Set(labels).size===labels.length && [...answer].every(l=>labels.includes(l));
  }

  async function redoWrong(items) {
    const wrong=items.filter(q=>q.grade==='wrong');
    totalCount=wrong.length;
    currentIndex=0;
    questionResults.clear();
    const verified=[], pending=new Set();
    log('重做错题：共 '+totalCount+' 道，保留其余 '+(items.length-totalCount)+' 道。不会提交作业。');
    let settings;
    for (const item of wrong) {
      if (!isSearching) return;
      const {element,index,type}=item;
      currentIndex++;
      updateFloatBtn();
      try {
        if (!element.isConnected || pageAdapter.grade(element)!=='wrong' || !/单选|多选/.test(type)) throw Error('题型或批阅标记需人工核对');
        let answer=pageAdapter.publishedChoice(element);
        if (!answer) {
          if (!settings) {
            settings=await sendToBackground('getSettings');
            selectCacheNamespace(settings);
          }
          if (!isSearching) return;
          if (hasImageQuestion(element)) throw Error('图片题缺少明确公布答案');
          const parsed=await extractOneQuestion(element,index-1);
          answer=getCorrection(parsed)?.answer;
        }
        if (!isSearching) return;
        if (!validRedoChoice(item,answer)) throw Error('未找到能对应本题选项的公布或纠正答案');
        const q={...item,redo:true};
        const filled=await autoFillAnswer(q,answer);
        if (!isSearching) return;
        if (!filled) throw Error('网页未确认选中，请检查是否允许重做');
        verified.push({q,answer});
      } catch (error) {
        pending.add(index);
        questionResults.set(index,{status:'fail',answer:null});
        log('[第'+index+'题] '+error.message);
      }
      if (currentIndex%10===0) await abortableDelay(16);
    }
    if (!isSearching) return;
    await abortableDelay(150);
    if (!isSearching) return;
    for (const {q,answer} of verified) {
      const id=q.element.id.match(/^question(\d+)$/)?.[1];
      const card=id && document.getElementById('answerSheet'+id);
      const ok=q.element.isConnected && matchesChoice(choiceControls(q),[...answer]) &&
        (!card || card.classList.contains('active'));
      if (!ok) pending.add(q.index);
      questionResults.set(q.index,{status:ok?'success':'fail',answer});
    }
    if (pending.size) {
      lastFlowError=pending.size+' 道错题未确认';
      log('请核对第 '+[...pending].sort((a,b)=>a-b).join('、')+' 题。');
    }
    log('重做错题：已核对选中 '+(totalCount-pending.size)+'/'+totalCount+'，待核对 '+pending.size+'。未提交。');
  }

  // 批阅结果只用于主动重做。普通答题按实际作答状态判断，不读取批阅标记。
  async function redoWrongFlow() {
    if (!pageAdapter?.grade || isSearching || activeFlow || correctionBusy) return;
    activeFlow = isSearching = true;
    wasStopped = false;
    lastFlowError = '';
    try {
      pageAdapter.reset?.();
      await redoWrong(redoItems());
    } catch (err) {
      if (!wasStopped) { lastFlowError = err.message; log('重做中断：' + err.message); }
    } finally {
      activeFlow = isSearching = false;
      updateFloatBtn();
    }
  }

  async function oneClickFlow() {
    if (isSearching || activeFlow || correctionBusy) return;
    flowStats={start:performance.now(),requests:0,images:0,fill:0,calls:0};
    activeFlow = true;
    isSearching = true;
    wasStopped = false;
    lastFlowError = '';
    currentIndex = 0;
    totalCount = 0;
    let searchQueue = Promise.resolve();
    updateFloatBtn();
    try {
    pageAdapter?.reset?.();
    if (pageAdapter?.prepareFill && !await pageAdapter.prepareFill()) return;
    const settings = await sendToBackground('getSettings');
    selectCacheNamespace(settings);
    if (pageAdapter?.synchronizeExisting && !await pageAdapter.synchronizeExisting()) return;
    log(settings.provider === 'chatgpt' ? `当前服务：ChatGPT 订阅（${settings.chatgptModel || '未选模型'}）` : `当前服务：API（${settings.model || '默认模型'}）`);
    const localOnly = settings.provider !== 'chatgpt' && !settings.apiKey;
    if (localOnly) log('未配置 API Key，将填入本地已有答案。');

    // 获取题目 DOM 元素
    let qList = document.querySelectorAll('div[id^="question"].questionLi');
    if (qList.length === 0) qList = document.querySelectorAll('div[id^="question"]');
    if (qList.length === 0) qList = document.querySelectorAll('div[id^="sigleQuestionDiv"]');
    if (qList.length === 0) qList = document.querySelectorAll('.singleQuesId');
    if (qList.length === 0) qList = document.querySelectorAll('.TiMu.newTiMu');
    if (qList.length === 0) qList = document.querySelectorAll('.TiMu.divQuestion');
    if (qList.length === 0) qList = document.querySelectorAll('.divQuestion');

    if (qList.length === 0) {
      log('⚠ 未检测到题目');
      return;
    }

    if (!isSearching) return;
    totalCount = qList.length;
    currentIndex = 0;
    questionResults.clear();
    updateFloatBtn();

    log(`🚀 一键流程启动，共 ${totalCount} 题`);
    const pageBatch = settings.fastMode === true;
    log(pageBatch ? '─── 整页合并请求，按题号分别填答 ───' : '─── 识别、搜题、填答同步进行 ───');
    if (!pageBatch) log(`未开启整页合并：逐题请求；非缓存题之间按设置等待 ${getQuestionDelay(settings)}ms。`);
    if(pageBatch && settings.provider!=='chatgpt') log(`API 每次输出上限 ${settings.apiMaxTokens ?? 1000}，按容量自动分批；简答题保留单题输出空间。`);

    const delay = getQuestionDelay(settings);
    let ocrSuccess = 0;
    let searchSuccess = 0, filled = 0, failed = 0;

    async function fillRecognized(item, i) {
      if (!isSearching || !item.answer || shouldSkipQuestion(item.el, item.questionType)) return;
      const fillStart = Date.now();
      const question={index:i+1,title:item.ocrTitle,type:item.questionType,options:item.ocrOpts,
        blankCount:item.blankCount || 0,element:item.el,imageKey:item.imageKey,vision:item.vision,imageSignature:item.imageSignature};
      const correction=corrections?.lookup(correctionRecords,question,correctionScope);
      if (correction?.error && !(item.modelAlternative && corrections.allowsAlternative(question,item.answer,correction.rejectedChoices))) {
        item.answer=null;item.retryAllowed=false;log(`[第${i+1}题] ${correction.error}`);return;
      }
      if (correction?.answer) item.answer=correction.answer;
      item.fillAttempted=true;
      const ok = await autoFillAnswer(question, item.answer);
      if (!isSearching) return;
      if (ok) {
        filled++;
        if (flowStats?.previewBatch) { flowStats.confirmed++; updateFloatBtn(); }
        log(`[第${i + 1}题] ✅ 已填答: ${item.answer}（填入 ${Date.now() - fillStart}ms）`);
      }
      else { failed++; log(`[第${i + 1}题] ❌ 填答失败，结束时补查`); }
    }

    async function processRecognized(item, i) {
      if (!isSearching) return;
        if (shouldSkipQuestion(item.el, item.questionType)) {
          log(`[第${i + 1}题] 已答过（${item.answerState?.reason || "已有答案"}），跳过`);
          return;
        }

        if (!item.ocrTitle) {
          log(`[第${i + 1}题] ⏭ 题干识别失败，跳过（请核对预览或 OCR 结果）`);
          return;
        }

        if (/单选|多选|判断/.test(item.questionType || '') && item.ocrOpts.length < 2) {
          log(`[第${i + 1}题] 选项识别不完整，跳过该题`);
          return;
        }

        // 查缓存
        const cacheQuestion = { title: item.ocrTitle, type: item.questionType,
          options: item.ocrOpts, blankCount: item.blankCount || 0, imageKey:item.imageKey,vision:item.vision,element:item.el,imageSignature:item.imageSignature };
        const hit = getCacheResult(cacheQuestion);
        if (hit) {
          const cached = hit.answer;
          item.answer = cached;
          logCacheHit(i + 1, hit);
          questionResults.set(i + 1, { status: 'success', answer: cached });
          renderAnswerTag({ element: item.el }, { answer: cached });
          searchSuccess++;
          await fillRecognized(item, i);
          return;
        }

        if (localOnly) { item.retryAllowed=false; log(`[第${i+1}题] 本机没有可填答案。`); return; }
        log(`[第${i + 1}题] 🔍 [${item.questionType || '未知'}] 搜索答案...`);
        const result = await solveWithRetry(cacheQuestion, i + 1, 2, true);

        if (!isSearching) return;

        if (!result.error && !isUsableAnswer(cacheQuestion, result.answer)) result.error = '返回答案为空或只有分隔符，请重新搜题';
        if (result.error) {
          item.retryAllowed = result.repairable;
          log(`[第${i + 1}题] ❌ 搜索失败: ${result.error}`);
          questionResults.set(i + 1, { status: 'fail', answer: null });
          return;
        }

        item.modelAlternative = result.modelAlternative === true;
        log(`[第${i + 1}题] ✅ ${item.modelAlternative ? '排除错项后的模型候选（未核实）' : '答案'}: ${result.answer}`);
        if (!item.modelAlternative) setCacheAnswer(cacheQuestion, result.answer);
        questionResults.set(i + 1, { status: 'success', answer: result.answer });
        renderAnswerTag({ element: item.el }, result);
        searchSuccess++;

        // 存到 ocrResults 中供填答使用
        item.answer = result.answer;
        await fillRecognized(item, i);

        if (i < qList.length - 1 && isSearching) {
          await abortableDelay(delay);
        }
    }

    async function processPageBatch(items) {
      const candidates = [];
      // In preview, overlap one model request with the previous group's
      // serial save queue. No two requests or two saves run in parallel.
      const pipeline=isExamPreviewPage() && items.every(item=>item.answerState?.answered ||
        item.answerState?.protected || (!item.imageKey && /单选|多选|判断/.test(item.questionType)));
      if (isExamPreviewPage()) {
        flowStats.previewBatch=true;
        flowStats.confirmed=items.filter(item=>item.answerState?.answered && !item.answerState.protected).length;
        updateFloatBtn();
      }
      let pendingFills=[];
      async function drainFills() {
        const group=pendingFills;
        pendingFills=[];
        for (const {item,i,answer} of group) {
          if (!isSearching) return;
          if (shouldSkipQuestion(item.el,item.questionType)) continue;
          item.answer=answer;
          questionResults.set(i+1,{status:'success',answer});
          renderAnswerTag({element:item.el},{answer});
          searchSuccess++;
          await fillRecognized(item,i);
        }
      }
      let cache;
      for (const [i,item] of items.entries()) {
        if (!isSearching) return;
        if (shouldSkipQuestion(item.el,item.questionType)) continue;
        const q = {id:String(i + 1),title:item.ocrTitle,options:item.ocrOpts || [],type:item.questionType,blankCount:item.blankCount || 0,imageKey:item.imageKey,vision:item.vision,element:item.el,imageSignature:item.imageSignature};
        if (!q.title || !/^(单选题|多选题|判断题|填空题|简答题|论述题|问答题)$/.test(q.type) || (/单选|多选|判断/.test(q.type) && q.options.length < 2)) continue;
        const hit = getCacheResult(q,cache ??= readCache());
        if (hit) {
          const cached = hit.answer;
          logCacheHit(i + 1, hit);
          pendingFills.push({item,i,answer:cached});
          if (!pipeline) {
            await drainFills();
            cache=undefined;
          }
        } else if (localOnly) {
          item.retryAllowed=false;
          log(`[第${i+1}题] 本机没有可填答案。`);
        } else candidates.push({item,i,q});
      }
      const chunks = [];
      let chunk = [];
      for (const candidate of candidates) {
        const next = [...chunk,candidate];
        const fits=globalThis.XxtApiProviders?.batchFits
          ? globalThis.XxtApiProviders.batchFits(settings,next.map(c=>({id:c.q.id,title:c.q.title,options:c.q.options,type:c.q.type,blankCount:c.q.blankCount,...(c.q.imageKey?{imageKey:c.q.imageKey,vision:c.q.vision}:{})})))
          : settings.provider==='chatgpt' && next.length<=100 && JSON.stringify(next.map(c=>({id:c.q.id,title:c.q.title,options:c.q.options,type:c.q.type,blankCount:c.q.blankCount,...(c.q.imageKey?{imageKey:c.q.imageKey,vision:c.q.vision}:{})}))).length<=28000 && next.filter(c=>/简答|论述|问答/.test(c.q.type)).length<=3;
        if (chunk.length && !fits) {
          chunks.push(chunk); chunk = [];
        }
        chunk.push(candidate);
      }
      if (chunk.length) chunks.push(chunk);
      for (const [batchIndex,group] of chunks.entries()) {
        if (!isSearching) return;
        const active = group.filter(c=>!shouldSkipQuestion(c.item.el,c.item.questionType));
        if (!active.length) continue;
        if (active.length === 1 || JSON.stringify(active.map(c=>({title:c.q.title,options:c.q.options,type:c.q.type}))).length > 28000) {
          await drainFills();
          for (const c of active) { if (!isSearching) return; await processRecognized(c.item,c.i); }
          continue;
        }
        for(const c of active)verifyImageQuestion(c.q);
        log(`📨 第 ${batchIndex + 1}/${chunks.length} 批：合并 ${active.length} 道题，等待模型完整回答...`);
        const started = Date.now();
        let result, responded;
        const payload=active.map(({q})=>({id:q.id,title:q.title,options:q.options,type:q.type,blankCount:q.blankCount,...(q.imageKey?{imageKey:q.imageKey,vision:q.vision}:{})}));
        for (let attempt = 0; attempt < 3 && isSearching; attempt++) {
          const request=sendToBackground('solveBatch',{questions:payload})
            .catch(error=>({error:error.message})).finally(()=>{responded=Date.now();});
          try {
            if (pendingFills.length) await drainFills();
          } catch(error) {
            stopSearch();
            await request;
            log('填答异常，已取消下一批：'+error.message);
            return;
          }
          result=await request;
          if (!isSearching || !result?.error || !isTemporarySolveError(result.error) || attempt === 2) break;
          const wait = [5000,15000][attempt];
          log(`⏳ 批量请求暂时失败，等待 ${wait/1000} 秒后重试（${attempt+1}/2）`);
          await abortableDelay(wait);
        }
        if (!isSearching) return;
        log(`📩 该批等待 ${((responded-started)/1000).toFixed(1)} 秒，开始按题号核对`);
        if (!result || result.error) {
          const error = result?.error || '批量响应为空';
          if(settings.provider!=='chatgpt' && /被截断/.test(error) && active.length>1) {
            const middle=Math.ceil(active.length/2);
            chunks.splice(batchIndex+1,0,active.slice(0,middle),active.slice(middle));
            log('本批输出被截断，保持输出上限不变，拆成更小批次重试。');
            continue;
          }
          for (const c of active) {
            c.item.retryAllowed = canRepairSolveError(error);
            questionResults.set(c.i+1,{status:'fail',answer:null});
          }
          log(`⚠ 批量请求失败：${error}；可重试的漏题将在末尾单独补查。`);
          continue;
        }
        const received = Array.isArray(result.results) ? result.results : [];
        const expected = new Set(active.map(c=>c.q.id));
        const byId = new Map(received.map(r=>[r?.id,r?.answer]));
        const validIds = byId.size === received.length && received.every(r=>expected.has(r?.id));
        const fallback = [];
        const ready=[];
        // Write the validated group before awaiting any site save. Never hold
        // a writable cache snapshot across asynchronous page operations.
        const batchCache=loadCache();
        for (const c of active) {
          if (!isSearching) return;
          if (shouldSkipQuestion(c.item.el,c.item.questionType)) continue;
          const answer = validIds ? byId.get(c.q.id) : null;
          if (!isUsableAnswer(c.q,answer)) { fallback.push(c); continue; }
          setCacheAnswer(c.q,answer,batchCache);
          ready.push({item:c.item,i:c.i,answer});
        }
        if (ready.length) saveCache(batchCache);
        pendingFills=ready;
        if (!pipeline || fallback.length) await drainFills();
        for (const c of fallback) {
          if (!isSearching) return;
          log(`[第${c.i+1}题] 批量答案缺失或无效，转为单题补问`);
          await processRecognized(c.item,c.i);
        }
      }
      await drainFills();
    }

      // 阶段1: OCR 识别所有题目
      const ocrResults = [];
      for (let idx = 0; idx < qList.length; idx++) {
        if (!isSearching) break;
        currentIndex = idx + 1;
        updateFloatBtn();

        const el = qList[idx];
        log(`[第${currentIndex}题] 📖 识别题目...`);

        let ocrTitle = null;
        const ocrOpts = [];
        let questionType = '';

        // 优先从 DOM 提取题型（比 OCR 更可靠）
        const domTypeSpan = el.querySelector('span.colorShallow, .colorShallow, span.newZy_TItle');
        if (domTypeSpan) {
          questionType = domTypeSpan.textContent.trim().replace(/[()（）\[\]【】]/g, '');
        }
        if (!questionType) {
          const domH3 = el.querySelector('h3.mark_name, .mark_name, h3[class*="mark"]');
          if (domH3) {
            const ts = domH3.querySelector('span.colorShallow, .colorShallow');
            if (ts) questionType = ts.textContent.trim().replace(/[()（）\[\]【】]/g, '');
          }
        }
        if (!questionType) {
          const allText = el.textContent;
          const tm = allText.match(/[\[【\(（]?\s*(单选题|多选题|判断题|填空题|简答题|论述题|问答题)\s*[\]】\)）]?/);
          if (tm) questionType = tm[1];
        }

        questionType = normalizeQuestionType(questionType);
        const earlyAnswerState = getAnswerState(el, questionType);
        if (earlyAnswerState.protected) {
          ocrResults.push({el,questionType,ocrTitle:'',ocrOpts:[],answered:false,answerState:earlyAnswerState});
          log(`[第${currentIndex}题] ${earlyAnswerState.reason}`);
          continue;
        }
        if (questionType && earlyAnswerState.answered) {
          ocrResults.push({el, questionType, ocrTitle: '', ocrOpts: [], answered: true, answerState: earlyAnswerState});
          log(`[第${currentIndex}题] 已答过（${earlyAnswerState.reason}），直接跳过识别`);
          continue;
        }

        const titleEl = questionHeading(el);
        const titleBody = stemBody(titleEl);
        if (hasImageQuestion(el,titleEl,titleBody)) {
          try{
            const q=await readImageQuestion(el,idx);if(!isSearching)break;
            const item={...q,el,questionType:q.type,ocrTitle:q.title,ocrOpts:q.options};ocrResults.push(item);ocrSuccess++;
            log(`[第${currentIndex}题] 原图已就绪：${q.vision.length} 张，题干和选项直接看图，不采用 OCR 猜测公式。`);
            if(!pageBatch)searchQueue=searchQueue.then(()=>processRecognized(item,idx)).catch(error=>{item.retryAllowed=canRepairSolveError(error.message);if(isSearching)log(`[第${idx+1}题] ${error.message}`);});
          }catch(error){if(isSearching)log(`[第${currentIndex}题] 原图读取失败，未退回失真的 OCR 答案：${error.message}`);ocrResults.push({el,questionType,ocrTitle:'',ocrOpts:[],retryAllowed:false});}
          continue;
        }

        // 普通文字直接读取；加密字体、图片和公式仍截图识别。
        if (titleEl) {
          try {
            ocrTitle = await readQuestionHeading(titleEl,false,titleBody);
          } catch (e) {
            log(`[第${currentIndex}题] 截图识别失败，检查是否有可读题干`);
          }
          if (ocrTitle) {
            // 如果 DOM 没提取到题型，从 OCR 文本补充
            if (!questionType) {
              const typeMatch = ocrTitle.match(/[\[【\(（]?\s*(单选题|多选题|判断题|填空题|简答题|论述题|问答题)\s*[\]】\)）]?/);
              if (typeMatch) questionType = typeMatch[1];
            }
          }
        }

        if (!isSearching) break;
        ocrOpts.push(...await recognizeQuestionOptions(el));
        if (!isSearching) break;

        if (!questionType) {
          questionType = guessQuestionType(el, ocrOpts);
        }

        // 统计 OCR 填空题空数
        let ocrBlankCount = 0;
        if (questionType.includes('填空') && ocrTitle) {
          const blankMatches = ocrTitle.match(/_{2,}|＿{2,}|…{2,}/g);
          if (blankMatches) ocrBlankCount = blankMatches.length;
        }

        if (ocrTitle || ocrOpts.length > 0) {
          ocrSuccess++;
          log(`[第${currentIndex}题] ✅ ${ocrTitle ? ocrTitle.substring(0, 50) : '(无题干)'}`);
        }

        // 显示 OCR 结果到页面
        const oldTag = el.querySelector('.xxt-ocr-tag');
        if (oldTag) oldTag.remove();
        const tag = document.createElement('div');
        tag.className = 'xxt-ocr-tag';
        let tagHtml = '';
        if (ocrTitle) tagHtml += `<strong>题干:</strong> ${escapeHtml(ocrTitle)}`;
        if (ocrOpts.length > 0) {
          tagHtml += (ocrTitle ? '<br>' : '') + `<strong>选项:</strong> ` + ocrOpts.map(o => escapeHtml(o)).join(' | ');
        }
        tag.innerHTML = tagHtml;
        el.appendChild(tag);

        const answerState = getAnswerState(el, questionType);
        const item = {el, ocrTitle, ocrOpts, questionType, answered: answerState.answered, answerState, blankCount: ocrBlankCount};
        ocrResults.push(item);
        if (!pageBatch) searchQueue = searchQueue.then(() => processRecognized(item, idx)).catch(error => {
          item.retryAllowed = canRepairSolveError(error.message);
          questionResults.set(idx + 1, {status: 'fail', answer: null});
          if (isSearching) log(`[第${idx + 1}题] ❌ 处理失败: ${error.message}`);
        });
      }

      log(`📊 识别完成: ${ocrSuccess}/${totalCount} 题（已答题无需重复识别）`);

      // 等待已识别题目的串行请求队列；OCR 与模型等待时间可以重叠。
      if (pageBatch && isSearching) await processPageBatch(ocrResults);
      if (isSearching) log('📨 题目识别完成，等待剩余答案并填答...');
      await searchQueue;
      if (!isSearching) return;
      log(`📊 搜题完成: 成功 ${searchSuccess} 题`);

      if (!isSearching) return;
      log(`📊 填答完成: 成功 ${filled} | 失败 ${failed}`);
      const repair = await repairUnanswered(ocrResults, {fill: true, delay});
      if (isSearching) {
        if (repair.remaining.length) lastFlowError=repair.remaining.length<=3
          ? '第 '+repair.remaining.join('、')+' 题待核对' : repair.remaining.length+' 道题待核对';
        const seconds=ms=>(ms/1000).toFixed(1);
        const {start,requests,images,fill,calls}=flowStats;
        log(`⏱ 总计 ${seconds(performance.now()-start)} 秒，搜题 ${calls} 次共 ${seconds(requests)} 秒，图片读取 ${seconds(images)} 秒，填答与确认 ${seconds(fill)} 秒（各阶段可能重叠）`);
        log(repair.remaining.length ? '⚠ 流程结束，仍有漏题需要检查。' : '🎉 一键流程全部完成！');
        showSummary();
      }
    } catch (err) {
      if (!wasStopped) { lastFlowError = err.message; log('❌ 运行错误: ' + err.message); }
    } finally {
      isSearching = false;
      if (window.__xxtDelayResolve) window.__xxtDelayResolve();
      await searchQueue;
      flowStats=null;
      activeFlow = false;
      if (!wasStopped) totalCount = currentIndex;
      updateFloatBtn();
    }
  }

  // ==================== 浮动 UI ====================

  const TOOLS_COLLAPSED_KEY = 'xxt_tools_collapsed_v1';

  function createFloatUI() {
    const modeLabel = pageAdapter?.kind === 'exam' ? '考试' : '作业';
    const shortVer = PLUGIN_VERSION.replace(/-local$/, '');
    let toolsCollapsed = false;
    try { toolsCollapsed = localStorage.getItem(TOOLS_COLLAPSED_KEY) === '1'; } catch {}

    const container = document.createElement('div');
    container.id = 'xxt-float';
    container.setAttribute('data-xxt-theme', resolveUiTheme(uiThemeMode));
    container.innerHTML = `
      <div id="xxt-float-header">
        <div class="xxt-header-left">
          <span id="xxt-float-dot" class="xxt-status-dot"></span>
          <span id="xxt-float-title">学习通助手<span class="xxt-title-sep"> · </span><span class="xxt-mode-badge">${modeLabel}</span></span>
          <span id="xxt-float-capsule-info" class="xxt-capsule-info"></span>
        </div>
        <div class="xxt-header-right">
          <button id="xxt-mobile-settings" type="button" class="xxt-theme-pill" title="打开星答 iOS 设置与说明">设置</button>
          <button id="xxt-float-theme" type="button" class="xxt-theme-pill" title="切换配色"></button>
          <button id="xxt-float-toggle" type="button" title="最小化为胶囊">—</button>
        </div>
      </div>
      <div id="xxt-float-body">
        <div class="xxt-status-meta">
          <div id="xxt-float-status">就绪 · v${shortVer}</div>
          <span id="xxt-float-count">v${shortVer}</span>
        </div>
        <div class="xxt-progress-track"><div id="xxt-float-progress-bar"></div></div>
        <div id="xxt-float-actions">
          <button id="xxt-float-oneclick" type="button" class="xxt-btn-hero">一键答题</button>
          <button id="xxt-float-redo" type="button" class="xxt-btn xxt-btn-reuse" hidden title="只处理判错的选择题，优先使用本页公布的正确答案，其次使用本机纠正记录，不提交">重做错题</button>
          <div id="xxt-float-tools" class="xxt-tools-area${toolsCollapsed ? ' xxt-collapsed' : ''}">
            <div class="xxt-tools-grid">
              <button id="xxt-float-preview" type="button" class="xxt-btn xxt-btn-sub">检查抓题</button>
              <button id="xxt-float-start" type="button" class="xxt-btn xxt-btn-sub">搜题</button>
              <button id="xxt-float-fill" type="button" class="xxt-btn xxt-btn-sub">填答</button>
              <button id="xxt-float-refill" type="button" class="xxt-btn xxt-btn-sub xxt-btn-clear" title="${pageAdapter?.kind==='homework'?'清空本页可编辑答案，包括已判对题。只改错题请直接点「重做错题」':'清空本页可编辑答案'}">清空答案</button>
            </div>
            ${corrections && pageAdapter?.kind === 'exam' ? '<button id="xxt-float-reuse" type="button" class="xxt-btn xxt-btn-reuse">只填纠正答案</button>' : ''}
          </div>
          <div class="xxt-bottom-row">
            ${corrections
              ? `<div class="xxt-answer-split"><button id="xxt-float-answers" type="button" class="xxt-split-main">答案与纠正</button><button id="xxt-float-correct" type="button" class="xxt-split-edit" title="打开并展开手动纠正">纠错</button></div>`
              : `<button id="xxt-float-answers" type="button" class="xxt-btn xxt-btn-answer-full">答案与纠正</button>`}
            <button id="xxt-float-more-toggle" type="button" class="xxt-icon-toggle${toolsCollapsed ? '' : ' xxt-expanded'}" aria-expanded="${!toolsCollapsed}" title="${toolsCollapsed ? '展开工具' : '收起工具'}">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
            </button>
          </div>
        </div>
        <div id="xxt-float-log-wrap">
          <button id="xxt-float-log-toggle" type="button" aria-expanded="false">
            <span id="xxt-float-log-latest">运行日志 · 已就绪</span>
            <span id="xxt-float-log-label">详情</span>
          </button>
          <div id="xxt-float-log"></div>
        </div>
      </div>
    `;
    document.body.appendChild(container);
    applyUiTheme();

    document.getElementById('xxt-float-toggle').addEventListener('click', toggleMinimize);
    document.getElementById('xxt-mobile-settings').addEventListener('click', () => openIosSettingsModal());
    document.getElementById('xxt-float-theme').addEventListener('click', () => {
      const next = UI_THEME_ORDER[(UI_THEME_ORDER.indexOf(uiThemeMode) + 1) % UI_THEME_ORDER.length];
      saveUiTheme(next);
      log(`外观已切换：${UI_THEME_META[next].label}`);
    });
    document.getElementById('xxt-float-more-toggle').addEventListener('click', () => {
      const tools = document.getElementById('xxt-float-tools');
      const btn = document.getElementById('xxt-float-more-toggle');
      const collapsed = tools.classList.toggle('xxt-collapsed');
      btn.classList.toggle('xxt-expanded', !collapsed);
      btn.setAttribute('aria-expanded', String(!collapsed));
      btn.title = collapsed ? '展开工具' : '收起工具';
      try { localStorage.setItem(TOOLS_COLLAPSED_KEY, collapsed ? '1' : '0'); } catch {}
    });
    document.getElementById('xxt-float-log-toggle').addEventListener('click', () => {
      const wrap = document.getElementById('xxt-float-log-wrap');
      const btn = document.getElementById('xxt-float-log-toggle');
      const label = document.getElementById('xxt-float-log-label');
      const open = wrap.classList.toggle('xxt-log-open');
      btn.setAttribute('aria-expanded', String(open));
      if (label) label.textContent = open ? '收起' : '详情';
    });
    document.getElementById('xxt-float-start').addEventListener('click', () => {
      if (isSearching) {
        stopSearch();
      } else {
        startSearch();
      }
    });
    document.getElementById('xxt-float-preview').addEventListener('click', ()=>previewQuestions().catch(error=>log('检查抓题失败：'+error.message)));
    document.getElementById('xxt-float-oneclick').addEventListener('click', () => {
      if (isSearching) {
        stopSearch();
      } else {
        oneClickFlow();
      }
    });
    document.getElementById('xxt-float-answers').addEventListener('click', toggleAnswerPanel);
    document.getElementById('xxt-float-correct')?.addEventListener('click', async () => {
      if (!answerPanelVisible) await toggleAnswerPanel();
      else {
        selectCacheNamespace(await sendToBackground('getSettings'));
        await renderAnswerPanel(document.getElementById('xxt-answer-panel'));
      }
      const first=document.querySelector('#xxt-answer-panel details');
      if(first) first.open=true;
    });
    document.getElementById('xxt-float-fill').addEventListener('click', () => autoFillAll(false));
    const redo=document.getElementById('xxt-float-redo');
    const refreshRedo=()=>{
      const candidates=new Set([...document.querySelectorAll('.mark_answer .marking_cuo')].map(n=>n.closest('.questionLi')));
      const count=[...candidates].filter(el=>el && pageAdapter.grade(el)==='wrong').length;
      redo.hidden=!count;
      if (count) redo.textContent='重做错题（'+count+'）';
    };
    if (pageAdapter?.grade) {
      refreshRedo();
      const observer=new MutationObserver(changes=>{
        const marks='.marking_cuo,.marking_dui';
        if (changes.some(change=>{
          if (change.type==='attributes') {
            const el=change.target;
            return el.matches(marks) || el.matches('.mark_answer,.questionLi') ||
              (el.closest('.mark_answer') && (el.querySelector(marks) || /\bmarking_(cuo|dui)\b/.test(change.oldValue)));
          }
          return [...change.addedNodes,...change.removedNodes].some(n=>
            n.matches?.(marks) || n.querySelector?.(marks));
        })) refreshRedo();
      });
      observer.observe(document.body,{childList:true,subtree:true,attributeOldValue:true,
        attributeFilter:['class','style','hidden','aria-hidden']});
      redo.addEventListener('click',redoWrongFlow);
    }
    document.getElementById('xxt-float-reuse')?.addEventListener('click', ()=>autoFillAll(true));
    document.getElementById('xxt-float-refill').addEventListener('click', reFillAll);

    makeDraggable(container, document.getElementById('xxt-float-header'));
  }

  function toggleMinimize() {
    const root = document.getElementById('xxt-float');
    const body = document.getElementById('xxt-float-body');
    const toggle = document.getElementById('xxt-float-toggle');
    if (!root || !body || !toggle) return;
    const isMinimized = body.style.display === 'none';
    body.style.display = isMinimized ? 'block' : 'none';
    root.classList.toggle('xxt-minimized', !isMinimized);
    toggle.textContent = isMinimized ? '—' : '展开';
    toggle.title = isMinimized ? '最小化为胶囊' : '展开面板';
  }

  function updateFloatBtn() {
    const btn = document.getElementById('xxt-float-start');
    const status = document.getElementById('xxt-float-status');
    if (!btn) return;

    const hero = document.getElementById('xxt-float-oneclick');
    const dot = document.getElementById('xxt-float-dot');
    const countEl = document.getElementById('xxt-float-count');
    const bar = document.getElementById('xxt-float-progress-bar');
    const capsule = document.getElementById('xxt-float-capsule-info');
    const shortVer = PLUGIN_VERSION.replace(/-local$/, '');
    const stopping = activeFlow && !isSearching;
    const redo=document.getElementById('xxt-float-redo');
    if (redo) redo.disabled=activeFlow || isSearching || correctionBusy;

    btn.disabled = stopping;
    if (hero) {
      hero.disabled = stopping;
      hero.classList.toggle('running', isSearching && !stopping);
      hero.textContent = stopping ? '停止中…' : (isSearching ? '停止答题' : '一键答题');
    }
    if (dot) dot.classList.toggle('running', isSearching || stopping);

    const pct = totalCount > 0 ? Math.min(100, Math.round((currentIndex / totalCount) * 100)) : 0;
    if (stopping) {
      btn.textContent = '停止中…';
      status.textContent = '正在停止，请稍候';
      if (countEl) countEl.textContent = totalCount > 0 ? `${currentIndex}/${totalCount}` : '…';
      if (capsule) capsule.textContent = '停止中…';
    } else if (isSearching) {
      btn.textContent = '停止';
      btn.classList.add('running');
      status.textContent = totalCount > 0 ? `正在答题… ${currentIndex}/${totalCount}` : '正在准备…';
      if (countEl) countEl.textContent = totalCount > 0 ? `${currentIndex}/${totalCount}` : '…';
      if (bar) { bar.style.width = `${Math.max(12, pct)}%`; bar.classList.add('active'); }
      if (capsule) capsule.textContent = totalCount > 0 ? `答题中 ${currentIndex}/${totalCount}` : '答题中…';
      if (flowStats?.previewBatch) {
        const progress=flowStats.confirmed+'/'+totalCount;
        status.textContent='正在答题 · 已保存';
        if (countEl) countEl.textContent=progress;
        if (capsule) capsule.textContent='已保存 '+progress;
        if (bar) bar.style.width=(100*flowStats.confirmed/Math.max(1,totalCount))+'%';
      }
    } else {
      btn.textContent = '搜题';
      btn.classList.remove('running');
      if (bar) bar.classList.remove('active');
      if (capsule) capsule.textContent = '';
      if (wasStopped) {
        status.textContent = `已停止 ${currentIndex}/${totalCount}，可重新开始`;
        if (countEl) countEl.textContent = totalCount > 0 ? `${currentIndex}/${totalCount}` : `v${shortVer}`;
        if (bar) bar.style.width = `${pct}%`;
      } else if (lastFlowError) {
        status.textContent = lastFlowError.endsWith('待核对') ? lastFlowError : '已暂停：' + lastFlowError;
        if (countEl) countEl.textContent = '异常';
        if (bar) bar.style.width = `${pct}%`;
      } else if (currentIndex > 0) {
        status.textContent = `完成 ${totalCount}/${totalCount}`;
        if (countEl) countEl.textContent = `${totalCount}/${totalCount}`;
        if (bar) bar.style.width = '100%';
      } else {
        status.textContent = `就绪 · v${shortVer}`;
        if (countEl) countEl.textContent = `v${shortVer}`;
        if (bar) bar.style.width = '100%';
      }
      if (isExamPreviewPage() && totalCount>0 && (wasStopped || lastFlowError)) {
        const rows=[...document.querySelectorAll('div[id^="sigleQuestionDiv_"]')];
        const saved=rows.filter(row=>isAlreadyAnswered(row)).length;
        if (wasStopped) status.textContent='已停止，可重新开始';
        if (countEl) countEl.textContent='已保存 '+saved+'/'+rows.length;
        if (bar) bar.style.width=(100*saved/Math.max(1,rows.length))+'%';
      }
    }
  }

  let logScrollFrame = null;
  function log(msg) {
    const logEl = document.getElementById('xxt-float-log');
    if (!logEl) return;

    const line = document.createElement('div');
    line.textContent = `[${new Date().toLocaleTimeString()}] ${msg}`;
    logEl.appendChild(line);
    while (logEl.children.length > 100) {
      logEl.removeChild(logEl.firstChild);
    }
    if (typeof window.requestAnimationFrame !== 'function') {
      logEl.scrollTop = logEl.scrollHeight;
    } else if (logScrollFrame === null) {
      logScrollFrame = window.requestAnimationFrame(() => {
        logScrollFrame = null;
        logEl.scrollTop = logEl.scrollHeight;
      });
    }

    const latest = document.getElementById('xxt-float-log-latest');
    if (latest) latest.textContent = String(msg || '');

    console.log('[XXT Assistant]', msg);
  }

function makeDraggable(el, handle) {
  const sizeKey = 'xxt_mobile_float_size_v1';
  let size;
  void gmGet(sizeKey).then(saved => {
    if (Number.isFinite(saved?.width) && saved.width > 0 &&
        Number.isFinite(saved?.height) && saved.height > 0) {
      size = saved;
      layout();
    }
  }).catch(() => {});

  const grip = document.createElement('button');
  grip.type = 'button';
  grip.className = 'xxt-float-resize';
  grip.textContent = '↖';
  grip.title = '拖动调整浮窗大小';
  grip.setAttribute('aria-label', '调整浮窗大小，可拖动或使用方向键');
  handle.prepend(grip);
  el.classList.add('xxt-touch-float');

  const visual = window.visualViewport;
  let anchor = {right: 10, bottom: 10};
  let gesture = null;
  let frame = 0;
  const clamp = (value, min, max) => Math.min(Math.max(value, min), Math.max(min, max));

  function viewport() {
    const width = visual?.width || window.innerWidth;
    const height = visual?.height || window.innerHeight;
    return {left: visual?.offsetLeft || 0, top: visual?.offsetTop || 0, width, height,
      gap: Math.min(10, width / 4, height / 4)};
  }

  function layout() {
    const {left, top, width, height, gap} = viewport();
    el.style.setProperty('--xxt-float-max-width', `${width - 2 * gap}px`);
    el.style.setProperty('--xxt-float-max-height', `${height - 2 * gap}px`);
    if (size) {
      el.style.setProperty('--xxt-float-user-width', `${size.width}px`);
      el.style.setProperty('--xxt-float-user-height', `${size.height}px`);
    }
    const rect = el.getBoundingClientRect();
    el.style.left = `${left + width - rect.width - clamp(anchor.right, gap, width - rect.width - gap)}px`;
    el.style.top = `${top + height - rect.height - clamp(anchor.bottom, gap, height - rect.height - gap)}px`;
    el.style.right = 'auto';
    el.style.bottom = 'auto';
  }

  function scheduleLayout() {
    if (frame) return;
    frame = window.requestAnimationFrame(() => {
      frame = 0;
      layout();
    });
  }

  function currentAnchor(rect, view) {
    return {right: view.left + view.width - rect.right, bottom: view.top + view.height - rect.bottom};
  }

  function resize(width, height, view) {
    const maxWidth = Math.max(1, view.width - anchor.right - view.gap);
    const maxHeight = Math.max(1, view.height - anchor.bottom - view.gap);
    size = {width: clamp(width, Math.min(220, maxWidth), maxWidth),
      height: clamp(height, Math.min(145, maxHeight), maxHeight)};
    layout();
  }

  function rememberSize() {
    void gmSet(sizeKey, size).catch(() => {});
  }

  function bindPointer(control, resizing) {
    control.addEventListener('pointerdown', event => {
      if (gesture || !event.isPrimary || event.button !== 0) return;
      if (!resizing && event.target.closest('button, a, input, select, textarea')) return;
      const view = viewport();
      const rect = el.getBoundingClientRect();
      gesture = {control, id: event.pointerId, x: event.clientX, y: event.clientY, rect,
        anchor: currentAnchor(rect, view), changed: false};
      try { control.setPointerCapture(event.pointerId); } catch {}
      event.preventDefault();
    });

    function ownsPointer(event) {
      return gesture?.id === event.pointerId && gesture.control === control;
    }

    control.addEventListener('pointermove', event => {
      if (!ownsPointer(event)) return;
      const dx = event.clientX - gesture.x;
      const dy = event.clientY - gesture.y;
      if (!gesture.changed && Math.max(Math.abs(dx), Math.abs(dy)) < 3) return;
      gesture.changed = true;
      if (resizing) {
        anchor = gesture.anchor;
        resize(gesture.rect.width - dx, gesture.rect.height - dy, viewport());
      } else {
        const {width, height, gap} = viewport();
        anchor = {right: clamp(gesture.anchor.right - dx, gap, width - gesture.rect.width - gap),
          bottom: clamp(gesture.anchor.bottom - dy, gap, height - gesture.rect.height - gap)};
        layout();
      }
    });

    for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      control.addEventListener(name, event => {
        if (!ownsPointer(event)) return;
        if (resizing && gesture.changed) rememberSize();
        gesture = null;
      });
    }
  }

  bindPointer(handle, false);
  bindPointer(grip, true);
  grip.addEventListener('keydown', event => {
    const deltas = {ArrowLeft: [16, 0], ArrowRight: [-16, 0], ArrowUp: [0, 16], ArrowDown: [0, -16]};
    if (!Object.hasOwn(deltas, event.key)) return;
    event.preventDefault();
    const [dx, dy] = deltas[event.key];
    const rect = el.getBoundingClientRect();
    const view = viewport();
    anchor = currentAnchor(rect, view);
    resize(rect.width + dx, rect.height + dy, view);
    rememberSize();
  });

  window.addEventListener('resize', scheduleLayout);
  visual?.addEventListener('resize', scheduleLayout);
  visual?.addEventListener('scroll', scheduleLayout);
  if (window.ResizeObserver) new ResizeObserver(scheduleLayout).observe(el);
  layout();
}


  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  // ==================== 初始化 ====================

  // 快速检查页面是否包含题目元素
  function checkPageHasQuestions() {
    if (document.querySelector('div[id^="question"]')) return true;
    if (document.querySelector('.TiMu.newTiMu')) return true;
    if (document.querySelector('.TiMu.divQuestion')) return true;
    if (document.querySelector('div.answerBg')) return true;
    if (document.querySelector('ul.Zy_ulTop')) return true;
    if (document.querySelector('span.newZy_TItle')) return true;
    if (document.querySelector('h3.mark_name')) return true;
    return false;
  }

  function init() {
    if (document.getElementById('xxt-float')) return;

    if (!document.body || document.body.children.length === 0) return false;

    // 启动时清理格式不合法的旧缓存
    cleanupBadCache();

    // 没有题目元素的页面不注入浮窗
    if (!checkPageHasQuestions()) return false;

    pageAdapter?.captureSavedAnswers?.();
    initUiTheme();
    createFloatUI();
    log(`插件已加载 v${PLUGIN_VERSION}，点击「一键答题」`);
    if (isExamPreviewPage()) log('考试预览已连接：逐题等待官方保存确认，保存失败即停；交卷由你操作。');
    if (location.pathname.startsWith('/exam-ans/exam/test/')) log('考试页已连接：仅处理当前已加载题目，下一题和提交由你操作。');

    return true;
  }

  // 轮询等待页面渲染完成
  function waitForPageReady() {
    const maxWait = 15000; // 最多等 15 秒
    const interval = 500;
    let elapsed = 0;

    function tryInit() {
      if (init()) return; // 初始化成功，停止轮询
      elapsed += interval;
      if (elapsed < maxWait) {
        setTimeout(tryInit, interval);
      }
    }

    // 立即尝试 + 轮询
    tryInit();

    // MutationObserver 监听 DOM 变化，一旦有内容就初始化
    if (document.documentElement) {
      const observer = new MutationObserver(() => {
        if (document.body && document.body.children.length > 0 && !document.getElementById('xxt-float')) {
          init();
          observer.disconnect();
        }
      });
      observer.observe(document.documentElement, { childList: true, subtree: true });
      // 15 秒后自动停止监听
      setTimeout(() => observer.disconnect(), maxWait);
    }
  }

  pageAdapter = typeof window.__xxtCreatePageAdapter === 'function'
    ? window.__xxtCreatePageAdapter({
      log, optionIsSelected, choiceControls, fillAnswerControls, isRunning: () => isSearching,
      halt: stopSearch
    }) : {kind: 'homework'};

  waitForPageReady();
})();

  }
if (["https://mooc1.chaoxing.com/exam-ans/exam/test/reVersionPaperMarkContentNew*","https://mooc1-1.chaoxing.com/exam-ans/exam/test/reVersionPaperMarkContentNew*","https://mooc1-2.chaoxing.com/exam-ans/exam/test/reVersionPaperMarkContentNew*","https://mooc1.chaoxing.com/mooc-ans/mooc2/work/view*","https://mooc1-api.chaoxing.com/mooc-ans/mooc2/work/view*","https://mooc1-1.chaoxing.com/mooc-ans/mooc2/work/view*","https://mooc1-2.chaoxing.com/mooc-ans/mooc2/work/view*"].some(matchesRoute)) {
    // Use official answers first. A visible, unambiguous objective grade can
// verify an already submitted answer without treating it as a publication.
(() => {
  'use strict';
  const C = globalThis.XxtAnswerCorrections;
  const selector='div[id^="question"].questionLi';
  function visible(node) {
    for (let el=node; el && el.nodeType===1; el=el.parentElement) {
      if(el.hidden || el.getAttribute('aria-hidden')==='true') return false;
      const style=el.ownerDocument.defaultView.getComputedStyle(el);
      if(style.display==='none' || style.visibility==='hidden') return false;
    }
    return true;
  }
  function choiceAnswer(question, text) {
    const options=C.optionsOf(question);
    const labeled=text.match(/^([A-Z])[.．、:：]\s*(.+)$/i);
    if (labeled && options.some(o=>o.letter===labeled[1].toUpperCase() && o.text===labeled[2])) return labeled[1].toUpperCase();
    const letters=text.replace(/[Ａ-Ｚａ-ｚ]/g,c=>String.fromCharCode(c.charCodeAt(0)-0xfee0))
      .toUpperCase().replace(/[，,、;；\s]/g,'');
    if (/^[A-Z]+$/.test(letters) && [...letters].every(c=>options.some(o=>o.letter===c))) return letters;
    const matches=options.filter(o=>o.text===text);
    return matches.length===1 ? matches[0].letter : text;
  }
  function answerFromFields(question, fields) {
    if (!fields.length) throw Error('未公布唯一的正确答案');
    if (fields.some(field=>field.querySelector('img,math,svg,canvas,sup,sub'))) throw Error('答案含图片或公式，需核对原内容');
    const values=fields.map(field=>C.normalize(field.textContent));
    if (values.some(value=>!value)) throw Error('答案栏没有完整内容');
    if (question.type==='填空题' && fields.length===question.blankCount) return values.join('|');
    if (fields.length!==1) throw Error('未公布唯一的正确答案');
    return /单选|多选/.test(question.type)?choiceAnswer(question,values[0]):values[0];
  }
  function gradedAnswer(el, question, mine, typeLabel) {
    const fields=[...el.querySelectorAll('.mark_answer .mark_score .totalScore > i')].filter(visible);
    const earned=fields.length===1 ? C.normalize(fields[0].textContent) : '';
    const maximum=typeLabel.match(/[，,]\s*(\d+(?:\.\d+)?)\s*(?:分|points?)\s*[)）]$/i)?.[1];
    if(!/^\d+(?:\.\d+)?$/.test(earned) || !maximum || Number(maximum)<=0 || Number(earned)>Number(maximum)) return null;
    const submitted=C.create(question,mine,'validation','graded');
    if(Number(earned)===Number(maximum)) {
      const resolved=C.resolve([submitted],question,'validation');
      return resolved ? {answer:resolved.answer,changed:false} : null;
    }
    if (/^(单选题|多选题)$/.test(question.type)) {
      return {rejected:true, answer:C.resolve([submitted],question,'validation').answer,
        earned:Number(earned), maximum:Number(maximum)};
    }
    if(question.type!=='判断题' || Number(earned)!==0 || question.options.length!==2) return null;
    const values=C.optionsOf(question).map(option=>C.create(question,option.letter,'validation').value.answer);
    if(!values.includes('对') || !values.includes('错')) return null;
    return {answer:submitted.value.answer==='对'?'错':'对',changed:true};
  }
  function read(doc) {
    const items=[], graded=[], rejected=[], skipped=[], questions=[];
    const nodes=[...doc.querySelectorAll(selector)];
    nodes.forEach((el,index)=>{
      try {
        const h3=el.querySelector('h3.mark_name');
        const vision=globalThis.XxtVision;
        const body=vision?.stemBody?.(h3) || h3?.querySelector('.qtContent');
        const titleMedia=vision?.stemElements ? vision.stemElements(body || h3,'img,math,svg,canvas').length :
          h3?.querySelector('img,math,svg,canvas');
        if(titleMedia || el.querySelector('ul.mark_letter img,ul.mark_letter math,ul.mark_letter svg,ul.mark_letter canvas')) throw Error('图片或公式题需人工核对，暂不自动导入');
        const typeLabel=C.normalize(h3?.querySelector('.colorShallow')?.textContent);
        const type=C.typeOf(typeLabel);
        const text=node=>node ? (globalThis.XxtVision?.text(node) ?? C.normalize(node.textContent)) : '';
        const title=vision?.stemText?.(body) ?? text(body);
        const options=/单选|多选|判断/.test(type)?[...el.querySelectorAll('ul.mark_letter > li')].map(text):[];
        if(!type) throw Error('未识别到题型');
        if(!title || (/^(单选题|多选题)$/.test(type) && options.length<2)) throw Error('题干或选项不完整');
        const fields=[...el.querySelectorAll('.mark_answer .mark_key .rightAnswerContent')].filter(visible);
        const submitted=[...el.querySelectorAll('.mark_answer .mark_key .stuAnswerContent')].filter(visible);
        const blanks=type==='填空题' ? (title.match(/_{2,}|＿{2,}/g)||[]).length : 0;
        if(type==='填空题' && !blanks) throw Error('无法确认填空数量及对应位置');
        const question={type,title,options,blankCount:blanks};
        questions.push({index:index+1,question});
        const mine=submitted.length===1 && C.normalize(submitted[0].textContent) && /^(?:我的答案|my answer)\s*[:：]?$/i.test(C.normalize(submitted[0].parentElement.querySelector('i')?.textContent))
          && !submitted[0].querySelector('img,math,svg,canvas,sup,sub') ? answerFromFields(question,submitted) : '';
        if(!fields.length && mine && /^(单选题|多选题|判断题)$/.test(type)) {
          const verified=gradedAnswer(el,question,mine,typeLabel);
          if(verified) {
            if (verified.rejected) {
              rejected.push({index:index+1,question,...verified});
              throw Error(`提交 ${verified.answer} 得 ${verified.earned}/${verified.maximum} 分，本卷未公布完整答案`);
            }
            graded.push({index:index+1,question,mine,...verified});
            return;
          }
        }
        if(fields.some(f=>!/^(?:正确答案|参考答案|correct answer|reference answer)\s*[:：]?$/i.test(C.normalize(f.parentElement.querySelector('i')?.textContent)))) throw Error('缺少正确答案标记');
        const answer=answerFromFields(question,fields);
        C.create(question,answer,'validation','platform');
        items.push({index:index+1,question,answer,mine});
      } catch(error) { skipped.push({index:index+1,reason:error.message}); }
    });
    return {total:nodes.length,items,graded,rejected,skipped,questions};
  }
  globalThis.XxtPublishedAnswers=Object.freeze({read,selector});
})();

(() => {
  'use strict';
  if(document.getElementById('xxt-correction-review')) return;
  const homework=location.pathname==='/mooc-ans/mooc2/work/view';
  if (!homework && location.pathname.startsWith('/mooc-ans/mooc2/work/')) return;
  const paper=homework?'作业':'试卷', thisPaper=homework?'本次作业':'本卷';
  const submission=homework?'提交':'交卷';
  const {selector}=globalThis.XxtPublishedAnswers;
  const C=globalThis.XxtAnswerCorrections;
  const PLUGIN_VERSION = chrome?.runtime?.getManifest?.()?.version || '1.2.39';
  const UI_THEME_KEY = 'xxt_ui_theme_v1';
  const UI_THEME_ORDER = ['auto', 'light', 'paper', 'dark'];
  const UI_THEME_META = {
    auto:  { icon: '◐', label: '跟随系统' },
    light: { icon: '☀', label: '浅色' },
    paper: { icon: '✿', label: '暖纸' },
    dark:  { icon: '☾', label: '暗夜' }
  };
  let uiThemeMode = 'auto';
  const uiDarkQuery = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  const resolveUiTheme = mode => mode === 'auto' ? (uiDarkQuery?.matches ? 'dark' : 'light') : (UI_THEME_META[mode] ? mode : 'light');

  const send=(action,data={})=>new Promise((resolve,reject)=>chrome.runtime.sendMessage({action,...data},response=>{
    if(chrome.runtime.lastError) return reject(Error(chrome.runtime.lastError.message));
    if(response?.error || !response) return reject(Error(response?.error || '助手未响应，请重新加载扩展。'));resolve(response);
  }));
  const panel=document.createElement('section');panel.id='xxt-correction-review';
  panel.hidden=true;
  panel.innerHTML=`
    <div class="xxt-review-header">
      <div class="xxt-review-title-wrap">
        <h3>${paper}答案纠正</h3>
        <span class="xxt-review-ver">v${PLUGIN_VERSION}</span>
      </div>
      <div class="xxt-review-head-actions">
        <button id="xxt-review-theme" type="button" class="xxt-theme-pill" title="切换配色"></button>
        <button id="xxt-review-refresh" type="button" class="xxt-review-head-btn" title="重新扫描本页题目与答案">刷新</button>
        <button id="xxt-review-close" type="button" class="xxt-review-head-btn" aria-label="关闭纠正面板">✕</button>
      </div>
    </div>
    <div class="xxt-review-body">
      <p class="xxt-review-intro">把${thisPaper}确定的正确答案存到本机，下次再遇到同题（即使选项打乱）会直接填，不会改动当前已交${paper}。</p>
      <div class="xxt-review-stats">
        <div class="xxt-stat-card" title="${paper}已公布答案，或根据得分已确认正确的题数"><strong id="xxt-stat-verified">0</strong><span>可存入正解</span></div>
        <div class="xxt-stat-card xxt-stat-warn" title="本次${submission}答错，或与正确答案不一致的题数"><strong id="xxt-stat-diff">0</strong><span>答错 / 有出入</span></div>
        <div class="xxt-stat-card" title="${paper}没公布答案且扣分了，需你手动确认的题数"><strong id="xxt-stat-pending">0</strong><span>需手动确认</span></div>
      </div>
      <p id="xxt-review-summary" class="xxt-review-meta"></p>
      <p id="xxt-review-saved" class="xxt-review-meta"></p>
      <div class="xxt-review-sub-row">
        <button id="xxt-review-toggle" type="button" aria-expanded="false" title="展开看看哪些题答错了，以及正确选项是什么">查看错题明细</button>
        <button id="xxt-review-cache" type="button" aria-expanded="false" title="展开查看本页有哪些题已经存进本机，以及存的答案是什么">查看本机已存</button>
      </div>
      <button id="xxt-review-import" type="button" class="xxt-review-primary">一键记下${thisPaper}正确答案</button>
      <label class="xxt-review-switch"><input type="checkbox" id="xxt-review-auto"><span>以后打开${homework?'作业详情页':'已交卷页面'}时，自动记下正确答案</span></label>
      <div id="xxt-review-wrong" hidden></div>
      <div id="xxt-review-saved-list" hidden></div>
      <p id="xxt-review-pending" class="xxt-review-note"></p>
      <div id="xxt-review-evidence"></div>
      <details id="xxt-review-manual">
        <summary id="xxt-review-manual-summary">手动录入正确答案</summary>
        <div class="xxt-review-manual-body">
          <div class="xxt-manual-toolbar">
            <div class="xxt-manual-tabs" role="tablist">
              <button id="xxt-manual-tab-pending" type="button" class="xxt-manual-tab" aria-selected="true">待确认 (0)</button>
              <button id="xxt-manual-tab-all" type="button" class="xxt-manual-tab" aria-selected="false">全部题目 (0)</button>
            </div>
            <select id="xxt-review-question" aria-label="快速跳转到指定题号"></select>
          </div>
          <div id="xxt-review-manual-list"></div>
          <div id="xxt-review-manual-slot" hidden>
            <p id="xxt-review-question-text"></p>
            <input id="xxt-review-answer" placeholder="单选 A，多选 AC，判断填对或错，多空用 | 分隔" autocomplete="off">
            <button id="xxt-review-suggest" type="button" hidden title="避开本次答错的选项，用当前模型重新算一个候选答案">AI 再算</button>
            <button id="xxt-review-save" type="button" class="xxt-review-primary-sm">保存</button>
          </div>
        </div>
      </details>
      <div id="xxt-review-status" role="status"></div>
      <p class="xxt-review-foot">说明：以上只更新本机纠错记录，绝不会改动你已提交的${paper}。</p>
    </div>`;
  document.body.appendChild(panel);
  const entry=document.createElement('button');entry.id='xxt-correction-entry';entry.type='button';
  entry.innerHTML='<span class="xxt-entry-icon" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg></span><span class="xxt-entry-label">纠正答案</span>';
  entry.setAttribute('aria-expanded','false');entry.setAttribute('aria-controls',panel.id);document.body.appendChild(entry);
  function applyUiTheme() {
    const resolved = resolveUiTheme(uiThemeMode);
    panel.setAttribute('data-xxt-theme', resolved);
    entry.setAttribute('data-xxt-theme', resolved);
    const btn = panel.querySelector('#xxt-review-theme');
    if (btn) {
      const meta = UI_THEME_META[uiThemeMode] || UI_THEME_META.auto;
      btn.textContent = `${meta.icon} ${meta.label}`;
      btn.title = `切换配色（当前：${meta.label}）`;
    }
  }
  function saveUiTheme(mode) {
    uiThemeMode = UI_THEME_META[mode] ? mode : 'auto';
    applyUiTheme();
    try { localStorage.setItem(UI_THEME_KEY, uiThemeMode); } catch {}
    try { chrome?.storage?.local?.set?.({ [UI_THEME_KEY]: uiThemeMode }); } catch {}
  }
  try {
    const cached = localStorage.getItem(UI_THEME_KEY);
    if (cached && UI_THEME_META[cached]) uiThemeMode = cached;
  } catch {}
  applyUiTheme();
  try {
    const res = chrome?.storage?.local?.get?.(UI_THEME_KEY);
    if (res && typeof res.then === 'function') {
      res.then(data => {
        const saved = data?.[UI_THEME_KEY];
        if (saved && UI_THEME_META[saved] && saved !== uiThemeMode) { uiThemeMode = saved; applyUiTheme(); }
      }).catch(() => {});
    }
  } catch {}
  uiDarkQuery?.addEventListener?.('change', () => { if (uiThemeMode === 'auto') applyUiTheme(); });
  chrome?.storage?.onChanged?.addListener?.((changes, area) => {
    if (area === 'local' && changes[UI_THEME_KEY]) {
      const next = changes[UI_THEME_KEY].newValue;
      if (UI_THEME_META[next]) { uiThemeMode = next; applyUiTheme(); }
    }
  });
  panel.querySelector('#xxt-review-theme').onclick = () => {
    const next = UI_THEME_ORDER[(UI_THEME_ORDER.indexOf(uiThemeMode) + 1) % UI_THEME_ORDER.length];
    saveUiTheme(next);
  };
  const setOpen=open=>{if(open && !busy) {refresh();if(showSaved)void readSaved();}panel.hidden=!open;entry.setAttribute('aria-expanded',String(open));};
  entry.onclick=()=>setOpen(panel.hidden);
  panel.querySelector('#xxt-review-close').onclick=()=>setOpen(false);
  const get=id=>panel.querySelector('#xxt-review-'+id);
  const list=get('wrong'), savedList=get('saved-list'), summary=get('summary'), status=get('status');
  const button=get('import'), refreshButton=get('refresh'), cacheButton=get('cache'), saveButton=get('save'), number=get('question'), answer=get('answer');
  const manualList=get('manual-list'), manualSlot=get('manual-slot'), questionText=get('question-text'), suggestButton=get('suggest');
  const tabPending=panel.querySelector('#xxt-manual-tab-pending'), tabAll=panel.querySelector('#xxt-manual-tab-all');
  let scan, busy=false, suggesting=false, showSaved=false, lastDiffCount=0;
  let manualFilter='pending', manualUserPickedTab=false;
  const manualDrafts=new Map();
  const savedBadgeByIndex=new Map();
  let sharedReceipts = [];
  function updateToggleLabel() {
    const toggleBtn = get('toggle');
    if (!toggleBtn) return;
    toggleBtn.setAttribute('aria-expanded', String(!list.hidden));
    if (!list.hidden) toggleBtn.textContent = '收起错题明细';
    else toggleBtn.textContent = lastDiffCount ? `查看错题明细 (${lastDiffCount})` : '查看错题明细';
  }
  function updateCacheLabel() {
    if (!cacheButton) return;
    cacheButton.setAttribute('aria-expanded', String(!savedList.hidden));
    cacheButton.textContent = savedList.hidden ? '查看本机已存' : '收起本机已存';
  }
  function friendlySkipReason(reason) {
    if (reason === '未公布唯一的正确答案') return `${paper}没公布答案，且暂无法反推`;
    if (reason === '图片或公式题需人工核对，暂不自动导入') return '含图片或公式，需人工核对';
    if (reason === '答案含图片或公式，需核对原内容') return '答案含图片或公式，需人工核对';
    if (reason === '答案栏没有完整内容') return `${paper}答案栏为空`;
    if (reason === '无法确认填空数量及对应位置') return '无法自动对齐填空位置，请手动录入';
    if (/^提交 .+ 得 .+ 分，本卷未公布完整答案$/.test(reason)) return reason.replace('，本卷未公布完整答案', '（未公布正解，点右侧录入）');
    return reason;
  }
  async function readSharedReceipts() {
    try {
      const data = await chrome?.storage?.local?.get(C.sharedReceiptStore);
      sharedReceipts = Array.isArray(data?.[C.sharedReceiptStore]) ? data[C.sharedReceiptStore] : [];
    } catch { sharedReceipts = []; }
  }
  const canImport=()=>scan.items.length + scan.graded.length + scan.rejected.length > 0;
  const selectedQuestion=()=>scan.questions.find(item=>item.index===Number(number.value));

  function describeAnswer(question, answer) {
    if (!answer) return '未作答';
    if (!/单选|多选/.test(question.type)) return answer;
    const choices = C.optionsOf(question).filter(o => answer.includes(o.letter));
    return choices.length ? choices.map(o => o.letter + ' ' + o.text).join('、') : answer;
  }

  function compareSubmissions() {
    // A visible answer key alone tells us nothing about the student's submission.
    const published = [];
    let unavailable = 0;
    for (const item of scan.items) {
      const {question, mine, answer} = item;
      if (!mine) { unavailable++; continue; }
      if (mine === answer) continue;
      try {
        if (!C.sameValue(C.create(question,mine,''), C.create(question,answer,''))) {
          published.push({...item, source:`${thisPaper}公布`});
        }
      } catch { unavailable++; }
    }
    const rows = [
      ...published,
      ...scan.graded.filter(q => q.changed).map(q => ({...q, source:`${thisPaper}得分核实`})),
      ...scan.rejected.map(q => ({...q, mine:q.answer, answer:null}))
    ].sort((a,b) => a.index - b.index);
    return {rows, unavailable};
  }

  function renderDifferences(records, scope, conflicts = []) {
    const {rows, unavailable} = scan.comparison;
    const sourceNames = {platform:'平台公布', graded:'得分核实', manual:'人工纠正', eliminated:'排除后唯一', ordinary:'普通答案'};
    const receipts = new Map();
    if (records) for (const row of [...C.readReceipts(), ...sharedReceipts]) {
      if (row?.key && row.at && (!receipts.has(row.key) || row.at >= receipts.get(row.key).at)) receipts.set(row.key,row);
    }
    list.replaceChildren(...rows.map(row => {
      const div = document.createElement('div');
      div.className = 'xxt-review-item';
      const heading = document.createElement('b');
      heading.textContent = `第${row.index}题 · ${row.question.title}`;
      const submitted = document.createElement('p');
      submitted.className = 'xxt-diff-mine';
      submitted.textContent = `本次${submission}：` + describeAnswer(row.question, row.mine) +
        (row.earned !== undefined ? `（${row.earned}/${row.maximum} 分）` : '');
      const next = document.createElement('p');
      let expected = row.answer;
      let source = row.source;
      if (!expected && records) {
        const hit = C.lookup(records, row.question, scope);
        const rejected = C.create(row.question, row.mine, scope);
        if (hit?.record && !conflicts.includes(C.key(row.question,scope)) && !C.sameValue(hit.record,rejected)) {
          expected = hit.answer;
          source = '当前缓存 · ' + sourceNames[hit.correctionSource];
        }
      }
      next.className = expected ? 'xxt-diff-expect' : 'xxt-diff-pending';
      next.textContent = expected ? source + '：' + describeAnswer(row.question, expected)
        : records ? `待核实：本次得分只能排除${submission}时的组合，请手动录入正解。` : '正在核对本机纠正记录…';
      div.append(heading, submitted, next);
      if (records) {
        const last = receipts.get(C.key(row.question, scope));
        const history = document.createElement('p');
        history.className = 'xxt-diff-history';
        const value = last?.value;
        const seen = value?.kind === 'choice' ? value.texts?.join('、') : value?.answer;
        const level = last?.confirmation === 'selected' ? '最近页面选中（平台保存未核实）' :
          sharedReceipts.includes(last) ? '本机最近确认保存' : '本站最近确认填入';
        history.textContent = seen
          ? `${level}：${seen}（${sourceNames[last.source] || '来源未知'}，${new Date(last.at).toLocaleString('zh-CN')}）。请按时间核对是否属于本次${submission}。`
          : '本站尚无这道题的填答回读记录。本机也未查到其他作答页的记录。';
        div.appendChild(history);
      }
      return div;
    }));
    if (!rows.length) list.textContent = unavailable === scan.total && scan.total
      ? '本页未读到可比对的作答记录，无法判断对错。'
      : `${thisPaper}可核实的题目里，暂未发现答错或有出入的题。`;
  }

  function renderSavedList(rows, total) {
    if (!savedList) return;
    const head = document.createElement('div');
    head.className = 'xxt-saved-head';
    head.textContent = `${thisPaper}本机已存明细（已存 ${rows.length}/${total} 题）`;
    if (!rows.length) {
      const empty = document.createElement('p');
      empty.className = 'xxt-saved-empty';
      empty.textContent = `${thisPaper}目前还没有存进本机的答案。点上方「一键记下」或下方「手动录入」即可保存。`;
      savedList.replaceChildren(head, empty);
      return;
    }
    const items = rows.map(row => {
      const card = document.createElement('div');
      card.className = 'xxt-saved-item';
      const top = document.createElement('div');
      top.className = 'xxt-saved-top';
      const title = document.createElement('b');
      title.textContent = `第${row.index}题 · ${row.question.title}`;
      const badge = document.createElement('span');
      badge.className = 'xxt-saved-badge' + (row.warn ? ' xxt-saved-badge-warn' : '');
      badge.textContent = row.sourceLabel;
      top.append(title, badge);
      card.appendChild(top);
      if (row.answer) {
        const ans = document.createElement('p');
        ans.className = 'xxt-saved-answer';
        ans.textContent = '已存答案：' + describeAnswer(row.question, row.answer);
        card.appendChild(ans);
      }
      if (row.note) {
        const note = document.createElement('p');
        note.className = 'xxt-saved-warn';
        note.textContent = row.note;
        card.appendChild(note);
      }
      return card;
    });
    const nodes = [head, ...items];
    if (total > rows.length) {
      const more = document.createElement('p');
      more.className = 'xxt-saved-more';
      more.textContent = `另有 ${total - rows.length} 题尚未存入本机。`;
      nodes.push(more);
    }
    savedList.replaceChildren(...nodes);
  }

  function updateSaved(records, scope, cache, conflicts=[]) {
    records=C.indexed(records);
    const cached=new Set();
    const cachedAnswers=new Map();
    for(const [cacheKey,value] of Object.entries(cache)) {
      if(typeof value!=='string' || !value.trim()) continue;
      try {
        const [type,title,options,blankCount,namespace,imageKey]=JSON.parse(cacheKey);
        if(C.matchesCacheScope(namespace,scope)) {
          const k = C.key({type,title,options,blankCount,imageKey},scope);
          cached.add(k);
          if (!cachedAnswers.has(k)) cachedAnswers.set(k, value.trim());
        }
      } catch { /* Ignore unrelated cache entries. */ }
    }
    let verified=0, manual=0, cacheHits=0, historical=0, eliminated=0;
    const disputed=new Set(conflicts);
    const pending=new Set(scan.skipped.map(item=>item.index));
    const candidates=new Map([...scan.items,...scan.graded].map(item=>[item.index,item.answer]));
    const lost=new Map(scan.rejected.map(item=>[item.index,item]));
    const disputedIndices=[], staleIndices=[], missingIndices=[], manualIndices=[];
    const savedRows=[];
    const sourceLabels = {platform:'平台公布', graded:'得分核实', eliminated:'排除得出', manual:'手动录入'};
    for(const {question,index} of scan.questions) {
      const key=C.key(question,scope);
      if(cached.has(key)) cacheHits++;
      if(disputed.has(key)) {
        disputedIndices.push(index);
        savedRows.push({index, question, answer:'', sourceLabel:'存在冲突', warn:true, note:`${thisPaper}结果与已有记录不一致，请手动核对`});
        continue;
      }
      const hit=C.lookup(records,question,scope);
      const record=hit?.record;
      if(!record) {
        if(candidates.has(index)) missingIndices.push(index);
        if(hit?.error) {
          savedRows.push({index, question, answer:'', sourceLabel:'待核对', warn:true, note:hit.error});
        } else if (cachedAnswers.has(key)) {
          savedRows.push({index, question, answer:cachedAnswers.get(key), sourceLabel:'普通缓存', warn:false, note:''});
        }
        continue;
      }
      if (lost.has(index) && C.sameValue(record,C.create(question,lost.get(index).answer,scope))) {
        staleIndices.push(index);
        savedRows.push({index, question, answer:hit.answer, sourceLabel:'旧记录待更新', warn:true, note:`该答案在${thisPaper}已扣分，点上方「一键记下」可更新`});
        continue;
      }
      if(candidates.has(index) && !C.sameValue(record,C.create(question,candidates.get(index),scope))) {
        if(record.source==='platform' && scan.graded.some(item=>item.index===index)) {
          disputedIndices.push(index);
          savedRows.push({index, question, answer:hit.answer, sourceLabel:'存在冲突', warn:true, note:`与${thisPaper}得分结果不一致，请核对`});
        } else {
          staleIndices.push(index);
          savedRows.push({index, question, answer:hit.answer, sourceLabel:'旧记录待更新', warn:true, note:`与${thisPaper}新确认的答案不一致，点上方「一键记下」可更新`});
        }
        continue;
      }
      if(record.source==='platform' || record.source==='graded' || record.source==='eliminated') {
        verified++;
        if (record.source==='eliminated') eliminated++;
        else if (!candidates.has(index)) historical++;
        pending.delete(index);
        savedRows.push({index, question, answer:hit.answer, sourceLabel:sourceLabels[record.source] || '已核实', warn:false, note:''});
      } else if(record.source==='manual') {
        manual++;
        manualIndices.push(index);
        pending.delete(index);
        savedRows.push({index, question, answer:hit.answer, sourceLabel:'手动录入', warn:false, note:''});
      }
    }
    const sourceBits = [];
    const fromThisPaper = verified - historical - eliminated;
    if (fromThisPaper > 0) sourceBits.push(`${thisPaper}确认 ${fromThisPaper} 道`);
    if (historical > 0) sourceBits.push(`以前存过 ${historical} 道`);
    if (eliminated > 0) sourceBits.push(`排除错项得出 ${eliminated} 道`);
    get('saved').textContent = `${thisPaper}已保存 ${verified}/${scan.total} 道核实答案，手动录入 ${manual} 道，本机缓存命中 ${cacheHits} 道。`
      + (sourceBits.length ? `\n（来源：${sourceBits.join('，')}）` : '');
    const format=indices=>indices.join('、');
    get('pending').textContent=[
      pending.size?`待核对题号：${format([...pending])}`:'',
      manualIndices.length?`仅手动录入（尚未被官方答案或满分验证）：${format(manualIndices)}`:'',
      disputedIndices.length?`答案有冲突的题号：${format(disputedIndices)}`:'',
      staleIndices.length?`旧缓存与${thisPaper}不一致（点上方一键记下可更新）：${format(staleIndices)}`:'',
      missingIndices.length?`${thisPaper}已确认正解但尚未存入：${format(missingIndices)}`:''
    ].filter(Boolean).join('。');
    savedBadgeByIndex.clear();
    for (const row of savedRows) {
      savedBadgeByIndex.set(row.index, {
        label: row.answer ? `已存 ${row.answer}` : row.sourceLabel,
        warn: !!row.warn
      });
    }
    renderSavedList(savedRows, scan.total);
    renderDifferences(records, scope, conflicts);
    refreshManualBadges();
  }

  async function readSaved() {
    showSaved=true;
    const snapshot=scan;
    try {
      const [settings]=await Promise.all([send('getSettings'),readSharedReceipts()]);
      if(busy || scan!==snapshot) return;
      let cache={};
      try { cache=JSON.parse(localStorage.getItem('xxt_answer_cache_v2') || '{}') || {}; } catch { cache={}; }
      updateSaved(settings.correctionRecords || [],C.scope(settings),cache);
    } catch(error) {
      if(!busy && scan===snapshot) {
        const msg = '暂时读不到本机已存记录，请点右上角「刷新」或按 F5 重试。';
        get('saved').textContent = msg;
        if (savedList && !savedList.hidden) {
          savedList.textContent = msg + (error?.message ? `（${error.message}）` : '');
        }
      }
    }
  }

  function pendingQuestionItems() {
    if (!scan) return [];
    const skippedSet = new Set(scan.skipped.map(s => s.index));
    return scan.questions.filter(item => skippedSet.has(item.index));
  }

  function manualBadgeFor(item) {
    const savedInfo = savedBadgeByIndex.get(item.index);
    if (savedInfo) return { text: savedInfo.label, cls: savedInfo.warn ? 'xxt-manual-badge-warn' : 'xxt-manual-badge-ok' };
    if (scan.rejected.some(r => r.index === item.index)) return { text: '已扣分 · 待改', cls: 'xxt-manual-badge-warn' };
    if (scan.skipped.some(s => s.index === item.index)) return { text: '待确认', cls: 'xxt-manual-badge-warn' };
    return { text: '已确认', cls: 'xxt-manual-badge-ok' };
  }

  function refreshManualBadges() {
    if (!manualList || !scan) return;
    for (const card of manualList.querySelectorAll('.xxt-manual-card')) {
      const idx = Number(card.dataset.qIndex);
      const item = scan.questions.find(q => q.index === idx);
      const badgeEl = card.querySelector('.xxt-manual-badge');
      if (item && badgeEl) {
        const info = manualBadgeFor(item);
        badgeEl.textContent = info.text;
        badgeEl.className = 'xxt-manual-badge ' + info.cls;
      }
    }
  }

  function setManualControlsDisabled(disabled) {
    if (!manualList) return;
    for (const el of manualList.querySelectorAll('input, button')) {
      if (el.classList.contains('xxt-manual-inline-suggest') || el === suggestButton) {
        el.disabled = disabled || suggesting;
      } else {
        el.disabled = disabled;
      }
    }
  }

  function saveManualItem(item, inputEl) {
    if (busy || !item) return;
    try {
      const raw = inputEl.value;
      const proof = scan.rejected.find(r => r.index === item.index);
      if (proof && C.sameValue(C.create(item.question, raw, ''), C.create(item.question, proof.answer, ''))) {
        status.textContent = `第 ${item.index} 题你填的这个答案在${thisPaper}已经被扣分了，请核对后再保存。`;
        return;
      }
      void save('saveCorrection', { question: item.question, answer: raw }).then(ok => {
        if (ok) {
          manualDrafts.delete(item.index);
          inputEl.value = '';
        }
      });
    } catch (error) { status.textContent = error.message; }
  }

  async function suggestManualItem(item, inputEl, btnEl) {
    const snapshot = scan;
    const proof = scan.rejected.find(r => r.index === item?.index);
    if (!proof || busy || suggesting) return;
    suggesting = true;
    btnEl.disabled = true;
    status.textContent = `正在避开错项，用当前模型重新算第 ${item.index} 题…`;
    try {
      const result = await send('suggestReviewAnswer', { question: proof.question, submitted: proof.answer });
      if (scan !== snapshot || busy) return;
      inputEl.value = result.answer;
      manualDrafts.set(item.index, result.answer);
      status.textContent = `第 ${item.index} 题模型候选答案：${result.answer}。请核对无误后再点「保存」。`;
    } catch (error) {
      if (scan === snapshot) status.textContent = error.message;
    } finally {
      suggesting = false;
      btnEl.disabled = busy;
    }
  }

  function renderManualList({ scrollToActive = false } = {}) {
    if (!manualList || !scan) return;
    const prevScroll = manualList.scrollTop;
    const pendingItems = pendingQuestionItems();
    if (!manualUserPickedTab) {
      manualFilter = pendingItems.length ? 'pending' : 'all';
    }
    if (tabPending) {
      tabPending.textContent = `待确认 (${pendingItems.length})`;
      tabPending.setAttribute('aria-selected', String(manualFilter === 'pending'));
    }
    if (tabAll) {
      tabAll.textContent = `全部题目 (${scan.questions.length})`;
      tabAll.setAttribute('aria-selected', String(manualFilter === 'all'));
    }

    manualSlot.append(questionText, answer, suggestButton, saveButton);
    const visibleItems = manualFilter === 'pending' ? pendingItems : scan.questions;
    if (!visibleItems.length) {
      const empty = document.createElement('p');
      empty.className = 'xxt-manual-empty';
      empty.textContent = scan.questions.length
        ? `${thisPaper}没有待确认的题目，点上方「全部题目」可查看和修改任意一题。`
        : '暂未读到可录入的题目。';
      manualList.replaceChildren(empty);
      questionText.textContent = '';
      answer.value = '';
      saveButton.disabled = true;
      suggestButton.hidden = true;
      return;
    }

    let activeIndex = Number(number.value);
    if (!visibleItems.some(item => item.index === activeIndex)) {
      activeIndex = visibleItems[0].index;
      number.value = String(activeIndex);
    }

    let activeCard = null;
    const cards = visibleItems.map(item => {
      const isActive = item.index === activeIndex;
      const proof = scan.rejected.find(r => r.index === item.index);
      const badgeInfo = manualBadgeFor(item);
      const card = document.createElement('div');
      card.className = 'xxt-manual-card' + (isActive ? ' xxt-manual-card-active' : '');
      card.dataset.qIndex = String(item.index);

      const head = document.createElement('div');
      head.className = 'xxt-manual-card-head';
      const title = document.createElement('b');
      title.textContent = `第 ${item.index} 题 · ${item.question.type}`;
      const badge = document.createElement('span');
      badge.className = 'xxt-manual-badge ' + badgeInfo.cls;
      badge.textContent = badgeInfo.text;
      head.append(title, badge);
      card.appendChild(head);

      const qText = isActive ? questionText : document.createElement('p');
      qText.className = 'xxt-manual-qtext';
      qText.textContent = [item.question.title, ...item.question.options].join('\n');
      card.appendChild(qText);

      if (proof) {
        const hint = document.createElement('p');
        hint.className = 'xxt-manual-proof';
        hint.textContent = `本次${submission}选 ${proof.answer} 得 ${proof.earned}/${proof.maximum} 分（已自动排除该错项）`;
        card.appendChild(hint);
      }

      const row = document.createElement('div');
      row.className = 'xxt-manual-card-row';
      if (isActive) {
        activeCard = card;
        answer.value = manualDrafts.get(item.index) ?? '';
        answer.disabled = busy;
        suggestButton.hidden = !proof;
        suggestButton.disabled = busy || suggesting;
        saveButton.disabled = busy;
        row.append(answer, suggestButton, saveButton);
      } else {
        const inp = document.createElement('input');
        inp.className = 'xxt-manual-inline-input';
        inp.placeholder = '单选 A，多选 AC，判断填对或错';
        inp.autocomplete = 'off';
        inp.value = manualDrafts.get(item.index) ?? '';
        inp.disabled = busy;
        inp.oninput = () => manualDrafts.set(item.index, inp.value);
        inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); saveManualItem(item, inp); } };
        row.appendChild(inp);
        if (proof) {
          const sBtn = document.createElement('button');
          sBtn.type = 'button';
          sBtn.className = 'xxt-manual-inline-suggest';
          sBtn.textContent = 'AI 再算';
          sBtn.title = '避开本次答错的选项，用当前模型重新算一个候选答案';
          sBtn.disabled = busy || suggesting;
          sBtn.onclick = () => { void suggestManualItem(item, inp, sBtn); };
          row.appendChild(sBtn);
        }
        const okBtn = document.createElement('button');
        okBtn.type = 'button';
        okBtn.className = 'xxt-review-primary-sm xxt-manual-inline-save';
        okBtn.textContent = '保存';
        okBtn.disabled = busy;
        okBtn.onclick = () => saveManualItem(item, inp);
        row.appendChild(okBtn);
      }
      card.appendChild(row);
      return card;
    });

    manualList.replaceChildren(...cards);
    if (scrollToActive && activeCard) {
      activeCard.scrollIntoView?.({ block: 'nearest' });
    } else {
      manualList.scrollTop = prevScroll;
    }
  }

  function showQuestion(opts) {
    renderManualList(opts);
  }

  function refresh() {
    const next=globalThis.XxtPublishedAnswers.read(document);
    if (homework && scan && JSON.stringify(scan.questions)!==JSON.stringify(next.questions)) {
      manualDrafts.clear();
      savedBadgeByIndex.clear();
    }
    scan=next;
    scan.comparison = compareSubmissions();
    const diffCount = scan.comparison.rows.length;
    lastDiffCount = diffCount;
    const confirmedCount = scan.items.length + scan.graded.length;
    const judgeFixed = scan.graded.filter(q => q.changed).length;
    const sv = panel.querySelector('#xxt-stat-verified');
    const sd = panel.querySelector('#xxt-stat-diff');
    const sp = panel.querySelector('#xxt-stat-pending');
    if (sv) sv.textContent = String(confirmedCount);
    if (sd) sd.textContent = scan.total && scan.comparison.unavailable === scan.total ? '—' : String(diffCount);
    if (sp) sp.textContent = String(scan.skipped.length);
    updateToggleLabel();
    if (!scan.total) {
      summary.textContent = '还没读到本页题目，等页面加载完后点右上角「刷新」。';
    } else if (scan.items.length && scan.graded.length) {
      summary.textContent = `${paper}公布了 ${scan.items.length}/${scan.total} 道答案，另按得分确认了 ${scan.graded.length} 道${judgeFixed ? `（含 ${judgeFixed} 道答错的判断题已反推正解）` : ''}${scan.skipped.length ? `；还有 ${scan.skipped.length} 题无法自动确定。` : '。'}`;
    } else if (scan.items.length) {
      summary.textContent = `${paper}公布了 ${scan.items.length}/${scan.total} 道正确答案${scan.skipped.length ? `，另有 ${scan.skipped.length} 题无法自动确定。` : '，可直接一键记下。'}`;
    } else if (scan.graded.length) {
      summary.textContent = `${paper}没直接公布答案（${scan.items.length}/${scan.total}），但按得分已确认 ${scan.graded.length} 道正解${judgeFixed ? `（含 ${judgeFixed} 道答错的判断题已自动反推）` : ''}${scan.skipped.length ? `；另有 ${scan.skipped.length} 题需手动确认。` : '。'}`;
    } else {
      summary.textContent = `${paper}没公布答案（${scan.items.length}/${scan.total}），且暂无法靠得分反推正解；可在下方「手动录入正确答案」里补充。`;
    }
    if (scan.comparison.unavailable) {
      summary.textContent += ` 其中 ${scan.comparison.unavailable} 题未读到有效作答，不计入错题。`;
    }
    if (confirmedCount > 0) {
      button.textContent = `一键记下这 ${confirmedCount} 道正确答案`;
    } else if (scan.rejected.length > 0) {
      button.textContent = `记下这 ${scan.rejected.length} 道错项（下次自动避开）`;
    } else {
      button.textContent = `${thisPaper}暂无可自动记下的答案`;
    }
    const manualSummary = panel.querySelector('#xxt-review-manual-summary');
    if (manualSummary) {
      manualSummary.textContent = scan.skipped.length
        ? `手动录入正确答案（${scan.skipped.length} 题待确认）`
        : '手动录入正确答案';
    }
    get('pending').textContent=scan.skipped.length
      ? `待核对题号：${scan.skipped.map(q=>q.index).join('、')}`
      : '';
    get('evidence').replaceChildren(...scan.skipped.map(item=>{
      const row=document.createElement('div');
      const textSpan=document.createElement('span');
      textSpan.className='xxt-ev-text';
      textSpan.textContent=`第 ${item.index} 题 · ${friendlySkipReason(item.reason)}`;
      row.appendChild(textSpan);
      if(scan.questions.some(q=>q.index===item.index)) {
        const choose=document.createElement('button');
        choose.type='button';
        choose.textContent='去填这题';
        choose.onclick=()=>editQuestion(item.index);
        row.appendChild(choose);
      }
      return row;
    }));
    renderDifferences();
    button.disabled=busy || !canImport();
    get('manual').hidden=!scan.questions.length;
    const selected=number.value;
    number.replaceChildren(...scan.questions.map(item=>new Option(`第 ${item.index} 题 · ${item.question.type}`,String(item.index))));
    if(scan.questions.some(item=>String(item.index)===selected)) number.value=selected;
    showQuestion();
  }

  function editQuestion(index) {
    if (busy) return;
    if (!scan.questions.some(item=>item.index===index)) {
      const reason=scan.skipped.find(item=>item.index===index)?.reason;
      get('manual').open=false;
      status.textContent='第 '+index+' 题暂不能纠正，'+(reason || '请刷新后再试。');
      status.scrollIntoView?.({block:'nearest'});
      return;
    }
    manualUserPickedTab=true;
    manualFilter=scan.skipped.some(item=>item.index===index)?'pending':'all';
    number.value=String(index);
    get('manual').open=true;
    showQuestion({scrollToActive:true});
    answer.focus();
  }

  // Keep our controls outside the stem, options and published answer fields.
  function addHomeworkButtons() {
    const nodes=[...document.querySelectorAll(selector)];
    nodes.forEach((node,i)=>{
      const anchor=node.querySelector('.mark_answer') || node.querySelector('h3.mark_name');
      if (!anchor) return;
      let edit=node.querySelector('button.xxt-homework-correct');
      if (!edit) {
        edit=document.createElement('button');
        edit.type='button';
        edit.className='xxt-homework-correct';
        edit.textContent='纠正答案';
        edit.setAttribute('aria-controls',panel.id);
        anchor.after(edit);
      }
      edit.setAttribute('aria-label','纠正答案（第 '+(i+1)+' 题）');
      edit.onclick=event=>{
        event.stopPropagation();
        if (busy) return;
        const index=[...document.querySelectorAll(selector)].indexOf(node)+1;
        if (!index) return;
        status.textContent='';
        setOpen(true);
        editQuestion(index);
      };
    });
  }

  async function save(action,data) {
    busy=true;
    button.disabled=refreshButton.disabled=cacheButton.disabled=saveButton.disabled=number.disabled=answer.disabled=true;
    setManualControlsDisabled(true);
    status.textContent='正在保存到本机题库…';
    let recordsSaved=false;
    try {
      const [settings]=await Promise.all([send('getSettings'),readSharedReceipts()]);
      const result=await send(action,{...data,expectedScope:C.scope(settings)});
      recordsSaved=true;
      showSaved=true;
      const old=JSON.parse(localStorage.getItem('xxt_answer_cache_v2') || '{}');
      const synced=C.reconcileCache(old,result.records || [],result.scope || C.scope(settings),result.cacheNamespace ?? (settings.provider==='chatgpt'?`chatgpt:${settings.chatgptAccountId}:${settings.chatgptModel}`:''));
      localStorage.setItem('xxt_answer_cache_v2',JSON.stringify(synced.cache));
      updateSaved(result.records || [],result.scope || C.scope(settings),synced.cache,result.conflicts);
      status.textContent=action==='saveCorrection'
        ? `已保存手动纠正，已同步更新 ${synced.changed} 条本地缓存。`
        : `已导入 ${result.imported} 条（更新已有记录 ${result.replaced || 0} 条），${result.unchanged} 条已一致，${result.conflicts.length} 条冲突待核对${result.newlyRejected ? `；另记录 ${result.newlyRejected} 个错误选项供下次避开` : ''}；已同步更新 ${synced.changed} 条本地缓存。`;
      return true;
    } catch(error) {status.textContent=(recordsSaved?'纠正记录已保存，但缓存同步失败，请重试：':'保存失败：')+error.message;}
    finally {
      busy=false;
      button.disabled=!canImport();
      refreshButton.disabled=cacheButton.disabled=number.disabled=answer.disabled=false;
      saveButton.disabled=!selectedQuestion();
      setManualControlsDisabled(false);
    }
  }

  get('toggle').onclick=()=>{
    const opening = list.hidden;
    list.hidden = !opening;
    if (opening && savedList) { savedList.hidden = true; updateCacheLabel(); }
    updateToggleLabel();
    if (opening) void readSaved();
  };
  refreshButton.onclick=()=>{status.textContent='';refresh();void readSaved();};
  cacheButton.onclick=()=>{
    const opening = savedList.hidden;
    savedList.hidden = !opening;
    if (opening) {
      list.hidden = true;
      updateToggleLabel();
      if (!savedList.childElementCount) savedList.textContent = '正在读取本机已存记录…';
    }
    updateCacheLabel();
    if (opening) void readSaved();
  };
  if (tabPending) {
    tabPending.onclick = () => {
      manualUserPickedTab = true;
      manualFilter = 'pending';
      renderManualList();
    };
  }
  if (tabAll) {
    tabAll.onclick = () => {
      manualUserPickedTab = true;
      manualFilter = 'all';
      renderManualList();
    };
  }
  number.onchange = () => {
    const idx = Number(number.value);
    if (manualFilter === 'pending' && !pendingQuestionItems().some(item => item.index === idx)) {
      manualUserPickedTab = true;
      manualFilter = 'all';
    }
    showQuestion({ scrollToActive: true });
  };
  answer.oninput = () => {
    const current = selectedQuestion();
    if (current) manualDrafts.set(current.index, answer.value);
  };
  answer.onkeydown = e => {
    if (e.key === 'Enter') { e.preventDefault(); saveManualItem(selectedQuestion(), answer); }
  };
  suggestButton.onclick = () => {
    void suggestManualItem(selectedQuestion(), answer, suggestButton);
  };
  async function importPaper(automatic=false) {
    if(busy) return false;
    const latest=globalThis.XxtPublishedAnswers.read(document);
    const fingerprint = data => JSON.stringify([data.items,data.graded,data.rejected]);
    const current = fingerprint(latest);
    if (automatic && current === lastAutomatic) return;
    if(current!==fingerprint(scan)) {
      refresh();
      if (!automatic) { status.textContent='页面公布的答案有变化，请核对后再导入。'; return; }
    }
    const payload=({question,answer})=>({question,answer});
    if (canImport() && await save('importPublishedCorrections',{
      automatic,
      items:latest.items.map(payload),gradedItems:latest.graded.map(payload),
      rejectedItems:latest.rejected.map(({question,answer,earned,maximum})=>({question,answer,earned,maximum}))
    })) lastAutomatic=current;
  }
  button.onclick=()=>{void importPaper();};
  const auto=get('auto'), preference=homework?'xxt_auto_import_homework_v1':'xxt_auto_import_review_v1';
  let lastAutomatic='', autoTimer;
  const schedule=()=>{
    clearTimeout(autoTimer);
    if (auto.checked) autoTimer=setTimeout(()=>{
      if (busy) schedule();
      else void importPaper(true);
    },350);
  };
  const observer=new MutationObserver(changes=>{
    if (homework && changes.some(change=>[...change.addedNodes,...change.removedNodes].some(node=>
      node.matches?.(selector+', h3.mark_name, .mark_answer') || node.querySelector?.(selector+', h3.mark_name, .mark_answer')))) {
      addHomeworkButtons();
    }
    if (!auto.checked) return;
    if (changes.some(change=>change.target.parentElement?.closest(selector) ||
      change.target.closest?.(selector) || [...change.addedNodes].some(node=>node.matches?.(selector) || node.querySelector?.(selector)))) schedule();
  });
  function setAutomatic(enabled) {
    auto.checked=enabled;
    observer.disconnect();
    if (enabled) observer.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['hidden','class','style']});
    else if (homework) observer.observe(document.body,{childList:true,subtree:true});
    schedule();
  }
  const preferences=chrome?.storage?.local;
  if (homework) {
    addHomeworkButtons();
    setAutomatic(false);
  }
  if (preferences) {
    auto.disabled=true;
    preferences.get(preference).then(data=>setAutomatic(data[preference]===true))
      .catch(()=>{status.textContent='自动纠正偏好读取失败。';}).finally(()=>{auto.disabled=false;});
    auto.onchange=async()=>{
      const enabled=auto.checked;
      auto.disabled=true;
      try { await preferences.set({[preference]:enabled}); setAutomatic(enabled); }
      catch { setAutomatic(!enabled); status.textContent='自动纠正偏好保存失败。'; }
      finally {auto.disabled=false;}
    };
    chrome.storage.onChanged?.addListener((changes,area)=>{
      if (area==='local' && changes[preference]) setAutomatic(changes[preference].newValue===true);
    });
  } else auto.disabled=true;
  saveButton.onclick=()=>{
    saveManualItem(selectedQuestion(), answer);
  };
  refresh();
})();

  }
})();
