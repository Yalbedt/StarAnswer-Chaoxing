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
