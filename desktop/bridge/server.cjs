'use strict';
const http=require('node:http');const path=require('node:path');const fs=require('node:fs/promises');const crypto=require('node:crypto');
const {PlanClient,PlanError,digest}=require('./core.cjs');const {WindowsVault}=require('./vault.cjs');
const PORT=17361;
const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function page(title,body,controls=false){return `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${escape(title)}</title><style>body{font:16px/1.7 "Segoe UI",sans-serif;background:#f4f6f8;color:#18222f;margin:0;padding:48px 20px}main{max-width:640px;margin:auto;background:white;padding:32px;border:1px solid #dde3e9;border-radius:16px}h1{font-size:24px;margin-top:0}li{margin:12px 0}button{padding:10px 18px;border:1px solid #ccd5df;border-radius:8px;background:white;cursor:pointer}.muted{color:#566475}code{background:#eef2f6;padding:2px 5px}</style><main><h1>${escape(title)}</h1>${body}${controls?'<button id="stop">停止本机连接服务</button><p id="status" class="muted"></p><script src="/control.js"></script>':''}</main></html>`;}
async function readOriginalImages(images,fetchImpl=fetch){
 const V=require('../extension/vision.js');
 try{if(!Array.isArray(images)||!images.length||images.length>V.MAX_IMAGES)throw Error();images.forEach(image=>V.localImageUrl(image.url));}catch{throw new PlanError('image_source_denied','本机代读仅限学习通题图与数字公式地址。',403);}
 const fetchImage=async(url,options)=>{
  const original=new URL(V.localImageUrl(url));let current=original.href;
  const imageId=value=>new URL(value).pathname.match(/^\/(?:star3\/origin\/|star4\/)([a-f0-9]{32,64})(?:\.[a-z]+|\/origin\.[a-z]+)?$/i)?.[1].toLowerCase();
  for(let hop=0;hop<=3;hop++){
   const headers=original.hostname==='p.ananas.chaoxing.com'?{'User-Agent':'Mozilla/5.0','Referer':'https://mooc1.chaoxing.com/','Accept':'image/*'}:undefined;
   const response=await fetchImpl(current,{...options,redirect:'manual',...(headers?{headers}:{})});
   if(![301,302,303,307,308].includes(response.status))return response;
   const location=response.headers.get('location');await response.body?.cancel();
   if(hop===3||!location)throw Error('题目原图跳转次数过多或目标缺失。');
   const next=new URL(V.localImageUrl(new URL(location,current).href));
   if(next.origin!==original.origin||(original.hostname==='p.ananas.chaoxing.com'?imageId(next.href)!==imageId(original.href):next.pathname!==original.pathname))throw Error('题目原图跳转与当前资源不一致。');
   current=next.href;
  }
 };
 try{return {images:await V.load(images,fetchImage,AbortSignal.timeout(15000))};}
 catch(error){const message=/^(?:题目原图|本题原图|一次最多|图片对应|无法读取)/.test(error.message||'')?error.message:'题目原图读取失败，请稍后重试。';throw new PlanError('image_read_failed',message,422);}
}
async function createBridge({port=PORT,vault=new WindowsVault(path.join(__dirname,'data')),fetchImpl=fetch,onShutdown=()=>{}}={}){
  const origin=`http://127.0.0.1:${port}`;const client=new PlanClient({vault,fetchImpl,origin});await client.init();
  const jobs=new Map();const uiSecret=crypto.randomBytes(32).toString('hex');
  function json(res,status,value){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(value));}
  function html(res,title,body,controls=false){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; script-src 'self'; connect-src 'self'; frame-ancestors 'none'",'Set-Cookie':`cqa_control=${uiSecret}; HttpOnly; SameSite=Strict; Path=/`});res.end(page(title,body,controls));}
  async function readJson(req){req.setEncoding('utf8');let body='';for await(const part of req){body+=part;if(body.length>12*1024*1024)throw new PlanError('request_too_large','题目内容过长。',413);}try{return JSON.parse(body);}catch{throw new PlanError('invalid_json','请求格式错误。');}}
  function clientIdentity(req){const extension=req.headers.origin;const key=req.headers['x-chaoxing-client'];if(!/^chrome-extension:\/\/[a-p]{32}$/.test(extension || '') || !/^[a-f0-9]{64}$/.test(key || ''))throw new PlanError('client_denied','请从学习通助手的设置页连接。',403);return digest(extension+'\n'+key);}
  const server=http.createServer(async(req,res)=>{
    res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('Cache-Control','no-store');
    if(req.headers.host!==`127.0.0.1:${port}`){json(res,403,{error:'访问地址不符合预期。'});return;}
    let url;try{url=new URL(req.url,origin);}catch{json(res,400,{error:'地址无效。'});return;}
    try{
      if(req.method==='GET' && url.pathname==='/health'){json(res,200,{name:'chaoxing-chatgpt-bridge',version:'1.2.18'});return;}
      if(req.method==='GET' && url.pathname==='/'){html(res,'ChatGPT 本机连接已启动','<p>现在回到 Edge 的“学习通搜题助手”设置，完成连接：</p><ol><li>服务方式选择 <strong>ChatGPT 订阅</strong>。</li><li>点击 <strong>Continue with ChatGPT</strong>，在 OpenAI 官方页面登录并授权。</li><li>返回扩展，点击“刷新连接”，选择账号、模型，然后保存设置。</li></ol><p class="muted">登录凭证由 Windows 加密保存在本机。停止服务后，API 模式仍可使用；订阅模式需要再次启动本机连接。</p>',true);return;}
      if(req.method==='GET' && url.pathname==='/control.js'){res.writeHead(200,{'Content-Type':'application/javascript; charset=utf-8'});res.end("document.getElementById('stop').onclick=async()=>{const r=await fetch('/shutdown',{method:'POST'});document.getElementById('status').textContent=r.ok?'服务已停止，可以关闭此页。':'停止失败，请重试。';};");return;}
      if(req.method==='POST' && url.pathname==='/shutdown'){
        if(req.headers.origin!==origin || !req.headers.cookie?.split(';').some(c=>c.trim()===`cqa_control=${uiSecret}`))throw new PlanError('control_denied','请通过本机服务页面操作。',403);
        json(res,200,{ok:true});for(const job of jobs.values())job.controller?.abort();server.close();server.closeIdleConnections();onShutdown();return;
      }
      if(req.method==='GET' && url.pathname==='/auth/callback'){
        try{await client.callback(url.searchParams);html(res,'ChatGPT 登录完成','<p>请回到学习通助手设置，点击“刷新连接”，选择账号和模型，再保存设置。</p><p class="muted">你可以关闭这个页面。</p>');}
        catch(error){html(res,'登录未完成',`<p>${escape(error instanceof PlanError?error.message:'登录处理失败，请重新登录。')}</p><p>原有 API 设置保留。请回到扩展重试。</p>`);}return;
      }
      if(url.pathname!=='/rpc'){json(res,404,{error:'页面不存在。'});return;}
      if(req.method==='OPTIONS'){
        if(!/^chrome-extension:\/\/[a-p]{32}$/.test(req.headers.origin || ''))throw new PlanError('origin_denied','来源未授权。',403);
        res.writeHead(204,{'Access-Control-Allow-Origin':req.headers.origin,'Vary':'Origin','Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type, X-Chaoxing-Client','Access-Control-Max-Age':'600'});res.end();return;
      }
      if(req.method!=='POST' || !String(req.headers['content-type']).startsWith('application/json'))throw new PlanError('method_denied','请求方式不受支持。',405);
      const identity=clientIdentity(req);res.setHeader('Access-Control-Allow-Origin',req.headers.origin);res.setHeader('Vary','Origin');
      const request=await readJson(req);let result;
      if(request.action==='status')result=client.status(identity);
      else if(request.action==='startLogin')result=await client.startLogin(identity,request.accountId || undefined);
      else{
        if(!client.isPaired(identity))throw new PlanError('not_paired','请先使用 ChatGPT 登录并授权这个扩展。',401);
        if(request.action==='readImages')result=await readOriginalImages(request.images,fetchImpl);
        else if(request.action==='models')result={models:await client.models(request.accountId)};
        else if(request.action==='logout'){
          for(const job of jobs.values())if(job.accountId===request.accountId && job.state==='pending')job.controller.abort();
          result=await client.logout(request.accountId);
        }else if(request.action==='solveStart'){
          // Only running tasks consume concurrency. Retain a bounded history for
          // repeated polls, without dropping a result before its first delivery.
          let running=0;
          for(const job of jobs.values()) if(job.state==='pending') running++;
          if(running>=100)throw new PlanError('busy','请求较多，请稍后重试。',429);
          if(jobs.size>=200) {
            for(const [key,job] of jobs) {
              if(job.delivered || job.state==='cancelled') { jobs.delete(key); break; }
            }
            if(jobs.size>=200)throw new PlanError('busy','等待领取的结果过多，请稍后重试。',429);
          }
          const id=crypto.randomUUID(),controller=new AbortController();
          const job={owner:identity,accountId:request.accountId,state:'pending',created:Date.now(),controller};jobs.set(id,job);
          client.infer({...request,signal:controller.signal}).then(text=>{if(job.state!=='pending')return;job.state='done';job.text=text;},error=>{if(job.state!=='pending')return;job.state='failed';job.error=error instanceof PlanError?error.message:'请求中断或网络不可用，请稍后重试。';job.code=error instanceof PlanError?error.code:'request_failed';});result={jobId:id};
        }else if(request.action==='solveCancel'){
          const job=jobs.get(request.jobId);if(!job || job.owner!==identity)throw new PlanError('job_missing','请求已过期，请重试。',404);
          if(job.state==='pending'){job.state='cancelled';job.controller.abort();}
          result={state:job.state};
        }else if(request.action==='solvePoll'){
          const job=jobs.get(request.jobId);if(!job || job.owner!==identity)throw new PlanError('job_missing','请求已过期，请重试。',404);
          if(job.state!=='pending') job.delivered=true;
          result={state:job.state,...(job.state==='done'?{text:job.text}:{}),...(job.state==='failed'?{error:job.error,code:job.code}:{})};
        }else throw new PlanError('action_unknown','不支持的操作。');
      }
      json(res,200,result);
    }catch(error){json(res,error instanceof PlanError?error.status:500,{error:error instanceof PlanError?error.message:'本机连接处理失败。',code:error instanceof PlanError?error.code:'bridge_error'});}
  });
  const cleanup=setInterval(()=>{for(const [id,job] of jobs)if(Date.now()-job.created>10*60000){job.controller?.abort();jobs.delete(id);}},60000);cleanup.unref();
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,'127.0.0.1',resolve);});
  return{server,client,close:()=>{clearInterval(cleanup);for(const job of jobs.values())job.controller?.abort();server.closeAllConnections();return new Promise(resolve=>server.close(resolve));}};
}
if(require.main===module){createBridge({onShutdown:()=>setTimeout(()=>process.exit(0),200)}).then(()=>console.log('ChatGPT local bridge ready on 127.0.0.1:17361')).catch(error=>{console.error(error.code==='EADDRINUSE'?'ChatGPT local bridge is already running.':'ChatGPT local bridge could not start.');process.exitCode=1;});}
module.exports={createBridge,readOriginalImages};
