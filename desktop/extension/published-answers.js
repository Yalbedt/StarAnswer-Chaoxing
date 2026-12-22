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
