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
