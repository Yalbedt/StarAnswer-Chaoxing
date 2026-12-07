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
