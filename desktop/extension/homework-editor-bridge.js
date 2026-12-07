// MAIN-world editor synchronization. Does not submit, save, fetch or change answer-card CSS directly.
(() => {
  'use strict';
  if(location.pathname!=='/mooc-ans/mooc2/work/dowork'||window.__xxtHomeworkEditor117)return;
  window.__xxtHomeworkEditor117=true;
  const plain=body=>{const copy=body.cloneNode(true);copy.querySelectorAll('br').forEach(n=>n.replaceWith('\n'));return copy.textContent.replace(/\r\n?/g,'\n').trim();};
  const safeText=text=>String(text).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])).replace(/\n/g,'<br>');
  document.addEventListener('xxt-homework-editor-request',event=>{
    let request;try{request=JSON.parse(event.detail);}catch{return;}
    if(!request||!/^[-a-z0-9]{8,100}$/.test(request.nonce||''))return;
    const result={nonce:request.nonce,ok:false};
    try{
      if(!['sync','set'].includes(request.action)||!/^\d+$/.test(request.qid||''))throw Error('不支持的编辑器操作。');
      const root=document.getElementById('question'+request.qid),card=document.getElementById('answerSheet'+request.qid);
      if(!root?.matches('.questionLi')||!root.isConnected||!card)throw Error('找不到当前题目或答题卡。');
      const type=root.getAttribute('typename')||root.querySelector('.colorShallow')?.textContent||'';
      if(!/填空|简答|论述|问答/.test(type))throw Error('该题不是受支持的文字题。');
      const typeCode=/填空/.test(type)?2:Number(root.querySelector('[name="answertype'+request.qid+'"]')?.value||4);
      if(![2,4,9,10].includes(typeCode))throw Error('当前文字题类型未适配。');
      const fields=[...root.querySelectorAll('textarea[id]')].filter(n=>new RegExp('^(?:answerEditor'+request.qid+'\\d*|answer'+request.qid+')$').test(n.id));
      if(!fields.length||fields.length>20||!Array.isArray(request.fields)||request.fields.length!==fields.length||fields.some((n,i)=>n.id!==request.fields[i]))throw Error('编辑框数量或身份已变化。');
      const instances=Object.values(window.UE?.instants||{}),editors=[];
      for(const field of fields){
        const frames=[...field.parentElement.querySelectorAll('.edui-editor iframe')];
        if(frames.length!==1||field.disabled||field.readOnly)throw Error('编辑器目标不唯一或不可写。');
        const matches=instances.filter(e=>e&&e.body&&e.body.ownerDocument===frames[0].contentDocument);
        if(matches.length!==1||!matches[0].isReady||typeof matches[0].sync!=='function'||typeof matches[0].fireEvent!=='function')throw Error('学习通编辑器尚未就绪。');editors.push(matches[0]);
      }
      if(typeof window.loadEditorAnswerd!=='function'||typeof window.answerContentChange!=='function')throw Error('学习通答题状态回调不可用。');
      if(!Array.isArray(request.expected)||request.expected.length!==editors.length||editors.some((e,i)=>plain(e.body)!==request.expected[i]))throw Error('编辑内容已变化，未覆盖当前文字。');
      if(request.action==='set'){
        if(!Array.isArray(request.values)||request.values.length!==editors.length||request.values.some(v=>typeof v!=='string'||!v.trim()||v.length>40000))throw Error('答案与编辑框数量不一致。');
        if(editors.some((e,i)=>plain(e.body)&&plain(e.body)!==request.values[i]))throw Error('编辑框已有不同内容，已保留。');
        if(editors.some(e=>typeof e.setContent!=='function'))throw Error('编辑器不支持写入。');
        for(let i=0;i<editors.length;i++)editors[i].setContent(safeText(request.values[i]));
      }
      for(const editor of editors){editor.sync();editor.fireEvent('contentChange');}
      window.loadEditorAnswerd(request.qid,typeCode);window.answerContentChange();
      const values=editors.map(e=>plain(e.body)),stored=fields.map(field=>{const t=document.createElement('template');t.innerHTML=field.value;return plain(t.content);});
      if(values.some((v,i)=>v!==stored[i]))throw Error('编辑器与提交字段不同步。');
      const complete=values.every(Boolean);if(complete&&!card.classList.contains('active'))throw Error('文字已写入，但答题卡尚未确认。');
      if(request.action==='set'&&values.some((v,i)=>v!==request.values[i]))throw Error('编辑器没有保留完整答案。');
      Object.assign(result,{ok:true,complete,cardActive:card.classList.contains('active'),values});
    }catch(error){result.error=error.message||'编辑器同步失败。';}
    document.dispatchEvent(new CustomEvent('xxt-homework-editor-response',{detail:JSON.stringify(result)}));
  });
  document.documentElement.setAttribute('data-xxt-homework-editor-bridge','1.2.17');
})();
