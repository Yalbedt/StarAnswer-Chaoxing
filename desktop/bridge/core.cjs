'use strict';
const crypto = require('node:crypto');
const AUTH = 'https://auth.openai.com';
const API = 'https://api.openai.com/v1';
const SCOPES = 'openid profile email offline_access resource.invoke chatgpt.tokens.use.direct';
const random = () => crypto.randomBytes(32).toString('base64url');
const digest = value => crypto.createHash('sha256').update(value).digest('hex');
class PlanError extends Error {
  constructor(code, message, status = 400) { super(message); this.code = code; this.status = status; }
}
function safeCode(value) { return String(value || 'unknown_error').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 100); }
function remoteError(status, code) {
  const messages = {
    subscription_sharing_usage_limit_exceeded: 'ChatGPT 订阅使用额度已达到上限，请稍后重试或查看用量设置。',
    subscription_sharing_usage_unavailable: '这个账户或工作区暂不能使用订阅额度，请查看 ChatGPT 用量设置。',
    invalid_grant: '登录已失效，请重新使用 ChatGPT 登录。',
    access_denied: '你取消了授权，原有连接未被替换。'
  };
  const key = safeCode(code);
  return new PlanError(key, messages[key] || `ChatGPT 请求失败（HTTP ${status}，${key}）。`, status);
}
function authUrlAllowed(value) {
  const url = new URL(value);
  if (url.origin !== AUTH || url.username || url.password) throw new PlanError('invalid_endpoint', '授权服务器地址不符合预期。');
  return url.toString();
}
function validScope(scope) {
  const scopes = new Set(String(scope || '').split(/\s+/));
  return scopes.has('chatgpt.tokens.use.direct') && scopes.has('resource.invoke');
}
function validateIdToken(token, jwks, {issuer, clientId, nonce, subject, now = Date.now()}) {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) throw new Error();
    const header = JSON.parse(Buffer.from(parts[0], 'base64url'));
    const claims = JSON.parse(Buffer.from(parts[1], 'base64url'));
    const algorithms = {RS256:'RSA-SHA256', ES256:'sha256', EdDSA:null};
    if (!(header.alg in algorithms) || header.crit) throw new Error();
    const matches = jwks.keys.filter(key => key.kid === header.kid && (!key.alg || key.alg === header.alg) && (!key.use || key.use === 'sig'));
    if (!header.kid || matches.length !== 1) throw new Error();
    const publicKey = crypto.createPublicKey({key:matches[0], format:'jwk'});
    const key = header.alg === 'ES256' ? {key:publicKey, dsaEncoding:'ieee-p1363'} : publicKey;
    if (!crypto.verify(algorithms[header.alg], Buffer.from(parts[0] + '.' + parts[1]), key, Buffer.from(parts[2], 'base64url'))) throw new Error();
    const audiences = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
    if (claims.iss !== issuer || !audiences.includes(clientId) || (claims.azp && claims.azp !== clientId)) throw new Error();
    if (audiences.length > 1 && claims.azp !== clientId) throw new Error();
    if (!Number.isFinite(claims.exp) || claims.exp * 1000 <= now || (claims.nbf && claims.nbf * 1000 > now + 60000)) throw new Error();
    if (nonce && claims.nonce !== nonce) throw new Error();
    if (typeof claims.sub !== 'string' || !claims.sub || (subject && claims.sub !== subject)) throw new Error();
    return claims;
  } catch { throw new PlanError('identity_validation_failed', '登录身份校验失败，原有账号未被替换。'); }
}
function outputText(response) {
  return (response?.output || []).filter(item => item.type === 'message').flatMap(item => item.content || [])
    .filter(item => item.type === 'output_text').map(item => item.text || '').join('');
}
async function readResponseStream(response) {
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw remoteError(response.status, body.error?.code || body.error?.type);
  }
  const reader = response.body?.getReader();
  if (!reader) throw new PlanError('stream_missing', '没有收到订阅响应流。');
  const decoder = new TextDecoder();
  let pending = '', delta = '', completed = false, finalText = '';
  function event(block) {
    const data = block.split('\n').filter(line => line.startsWith('data:')).map(line => line.slice(5).trimStart()).join('\n');
    if (!data || data.trim() === '[DONE]') return;
    let item;
    try { item = JSON.parse(data); } catch { throw new PlanError('invalid_stream', '响应流格式不完整。'); }
    if (item.type === 'response.output_text.delta') delta += item.delta || '';
    if (item.type === 'response.failed' || item.type === 'error') throw remoteError(400, item.response?.error?.code || item.error?.code || item.code);
    if (item.type === 'response.incomplete') throw new PlanError('response_incomplete', '回答生成未完成，请重试。');
    if (item.type === 'response.completed') {
      if (item.response?.status && item.response.status !== 'completed') throw new PlanError('response_incomplete', '回答生成未完成。');
      completed = true; finalText = outputText(item.response) || delta;
    }
    if (delta.length > 200000) throw new PlanError('output_too_large', '回答过长，请缩小题目范围。');
  }
  try {
    while (true) {
      const part = await reader.read();
      pending += decoder.decode(part.value || new Uint8Array(), {stream:!part.done});
      pending = pending.replace(/\r\n/g, '\n');
      if (pending.length > 2000000) throw new PlanError('output_too_large', '响应流过大。');
      let split;
      while ((split = pending.indexOf('\n\n')) >= 0) { event(pending.slice(0, split)); pending = pending.slice(split + 2); }
      if (part.done) break;
    }
    if (pending.trim()) event(pending);
    if (!completed || !finalText.trim()) throw new PlanError('stream_interrupted', '回答未完整结束，不会缓存半截答案。');
    return finalText.trim();
  } catch (error) { await reader.cancel().catch(() => {}); throw error; }
}
class PlanClient {
  constructor({vault, fetchImpl = fetch, origin = 'http://127.0.0.1:17361', now = Date.now}) {
    this.vault = vault; this.fetch = fetchImpl; this.origin = origin; this.now = now;
    this.pending = new Map(); this.retryRegistrations = new Map(); this.refreshes = new Map(); this.metadata = null;
    this.persisting = Promise.resolve();
  }
  async init() {
    this.data = await this.vault.load() || {hostId:'urn:uuid:' + crypto.randomUUID(), profiles:[], clients:[]};
    if (!this.data.hostId || !Array.isArray(this.data.profiles) || !Array.isArray(this.data.clients)) throw new PlanError('vault_invalid','本机登录文件损坏，请保留文件并联系维护者。');
    await this.save();
  }
  async save() {
    const snapshot = structuredClone(this.data);
    this.persisting = this.persisting.catch(() => {}).then(() => this.vault.save(snapshot));
    return this.persisting;
  }
  isPaired(client) { return this.data.clients.includes(client); }
  status(client) {
    if (!this.isPaired(client)) return {connected:false, accounts:[], pending:[...this.pending.values()].some(p=>p.client===client), lastLoginError:this.lastLoginError || null};
    return {connected:this.data.profiles.some(p=>p.accessToken && validScope(p.scope)), accounts:this.data.profiles.map(p=>({id:p.id,label:p.label,email:p.email,enabled:!!p.accessToken && validScope(p.scope)})), lastLoginError:this.lastLoginError || null};
  }
  async configuration() {
    if (this.metadata) return this.metadata;
    const response = await this.fetch(AUTH + '/.well-known/openid-configuration', {signal:AbortSignal.timeout(20000),redirect:'error'});
    if (!response.ok) throw new PlanError('discovery_failed', '无法读取 OpenAI 登录配置。');
    const metadata = await response.json();
    if (metadata.issuer !== AUTH) throw new PlanError('issuer_mismatch','OpenAI 登录签发者不符合预期。');
    authUrlAllowed(metadata.jwks_uri);
    if (metadata.revocation_endpoint) authUrlAllowed(metadata.revocation_endpoint);
    this.metadata = metadata; return metadata;
  }
  async identity(token, options) {
    const metadata = await this.configuration();
    const response = await this.fetch(metadata.jwks_uri, {signal:AbortSignal.timeout(20000),redirect:'error'});
    if (!response.ok) throw new PlanError('jwks_failed','无法校验 OpenAI 登录签名。');
    return validateIdToken(token, await response.json(), {issuer:metadata.issuer,now:this.now(),...options});
  }
  async startLogin(client, profileId) {
    if (profileId && !this.isPaired(client)) throw new PlanError('not_paired','请先连接自己的 ChatGPT 账号。',403);
    const profile = profileId ? this.data.profiles.find(p=>p.id===profileId) : null;
    if (profileId && !profile) throw new PlanError('account_missing','找不到选中的账号。');
    for (const [state,p] of this.pending) if (p.expires < this.now() || p.client === client) this.pending.delete(state);
    if (this.pending.size >= 5) throw new PlanError('too_many_attempts','待完成的登录过多，请稍后重试。');
    const state=random(), nonce=random(), verifier=random();
    const redirectUri=this.origin + '/auth/callback';
    const issuedId=profile?.clientId || this.retryRegistrations.get(client);
    const attempt={client,state,nonce,verifier,redirectUri,profileId:profile?.id,clientId:issuedId,expires:this.now()+10*60000};
    this.pending.set(state,attempt); this.lastLoginError=null;
    const url=new URL(AUTH + '/api/accounts/authorize');
    const params={client_id:issuedId || 'dynamic_agent_client',ext_agent_host_id:this.data.hostId,response_type:'code',redirect_uri:redirectUri,scope:SCOPES,resource:API,state,nonce,code_challenge_method:'S256',code_challenge:crypto.createHash('sha256').update(verifier).digest('base64url')};
    if (!issuedId) params.agent_name_hint='Chaoxing QA Local';
    if (profile?.email) params.login_hint=profile.email;
    for (const [key,value] of Object.entries(params)) url.searchParams.set(key,value);
    return {authorizationUrl:url.toString()};
  }
  async token(form) {
    const response=await this.fetch(AUTH+'/api/accounts/oauth/token',{method:'POST',redirect:'error',signal:AbortSignal.timeout(30000),headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(form).toString()});
    const result=await response.json().catch(()=>({}));
    if (!response.ok || result.error) throw remoteError(response.status,result.error?.code || result.error);
    if (!result.access_token || result.token_type?.toLowerCase()!=='bearer') throw new PlanError('invalid_token_response','登录服务返回的凭证格式不完整。');
    return result;
  }
  async callback(params) {
    const attempt=this.pending.get(params.get('state'));
    if (!attempt || attempt.expires < this.now()) throw new PlanError('state_mismatch','登录回调已失效或不属于本次请求，请重新登录。');
    this.pending.delete(attempt.state);
    try {
      if (params.get('error')) throw remoteError(400,params.get('error'));
      const code=params.get('code');
      const clientId=params.get('client_id') || attempt.clientId;
      if (!code || !clientId || clientId==='dynamic_agent_client' || (attempt.clientId && clientId!==attempt.clientId)) throw new PlanError('registration_invalid','注册未完整返回客户端身份，原账号未被替换。');
      if (!attempt.profileId) this.retryRegistrations.set(attempt.client,clientId);
      const tokens=await this.token({grant_type:'authorization_code',client_id:clientId,code,code_verifier:attempt.verifier,redirect_uri:attempt.redirectUri,resource:API});
      const old=attempt.profileId ? this.data.profiles.find(p=>p.id===attempt.profileId) : null;
      const claims=await this.identity(tokens.id_token,{clientId,nonce:attempt.nonce,subject:old?.subject});
      if (!validScope(tokens.scope)) throw new PlanError('plan_not_enabled','登录成功，但未授权使用 ChatGPT 订阅额度。请重新登录并确认订阅使用授权。');
      const profile={id:old?.id || crypto.randomUUID(),label:old?.label || `账号 ${this.data.profiles.length+1}`,email:claims.email || '',subject:claims.sub,issuer:claims.iss,clientId,accessToken:tokens.access_token,refreshToken:tokens.refresh_token,idToken:tokens.id_token,scope:tokens.scope,expiresAt:this.now()+Math.max(0,Number(tokens.expires_in)||0)*1000};
      const previous=structuredClone(this.data);
      if (old) this.data.profiles[this.data.profiles.indexOf(old)]=profile; else this.data.profiles.push(profile);
      if (!this.isPaired(attempt.client)) this.data.clients.push(attempt.client);
      try { await this.save(); } catch(error) { this.data=previous; throw error; }
      this.retryRegistrations.delete(attempt.client);
      return {id:profile.id};
    } catch(error) { this.lastLoginError=error instanceof PlanError ? error.message : '登录未完成，请重试。'; throw error; }
  }
  async access(profileId) {
    const profile=this.data.profiles.find(p=>p.id===profileId);
    if (!profile?.accessToken || !validScope(profile.scope)) throw new PlanError('login_required','请先使用 ChatGPT 登录并授权订阅额度。',401);
    if (profile.expiresAt>this.now()+60000) return profile;
    if (!this.refreshes.has(profileId)) {
      const promise=(async()=>{
        if (!profile.refreshToken) throw new PlanError('login_required','需要重新使用 ChatGPT 登录。',401);
        const tokens=await this.token({grant_type:'refresh_token',client_id:profile.clientId,refresh_token:profile.refreshToken,resource:API});
        if (tokens.scope && !validScope(tokens.scope)) throw new PlanError('plan_not_enabled','订阅授权已失效，请重新登录。');
        if (tokens.id_token) await this.identity(tokens.id_token,{clientId:profile.clientId,subject:profile.subject});
        Object.assign(profile,{accessToken:tokens.access_token,refreshToken:tokens.refresh_token || profile.refreshToken,idToken:tokens.id_token || profile.idToken,scope:tokens.scope || profile.scope,expiresAt:this.now()+Math.max(0,Number(tokens.expires_in)||0)*1000});
        await this.save(); return profile;
      })();
      this.refreshes.set(profileId,promise);
    }
    try { return await this.refreshes.get(profileId); } finally { this.refreshes.delete(profileId); }
  }
  async models(profileId) {
    const profile=await this.access(profileId);
    const response=await this.fetch(API+'/models',{headers:{Authorization:'Bearer '+profile.accessToken},signal:AbortSignal.timeout(20000),redirect:'error'});
    if (!response.ok) { const data=await response.json().catch(()=>({}));throw remoteError(response.status,data.error?.code); }
    const data=await response.json();
    if (!Array.isArray(data.models)) throw new PlanError('catalog_invalid','没有收到订阅账号的模型列表。');
    return data.models.filter(m=>m.visibility==='list' && typeof m.slug==='string').map(m=>({id:m.slug,name:m.display_name || m.slug}));
  }
  validateInput(input){
    if(typeof input==='string'){if(input.length>100000)throw new PlanError('invalid_request','题目文字过长。');return;}
    if(!Array.isArray(input)||!input.length||input.length>40)throw new PlanError('invalid_request','图像输入格式无效。');
    const V=require('../extension/vision.js');const images=[];let textSize=0;
    for(const part of input){if(part?.type==='input_text'&&typeof part.text==='string'){textSize+=part.text.length;continue;}if(part?.type==='input_image'&&part.detail==='high'&&typeof part.image_url==='string'){images.push({label:'题目',dataUrl:part.image_url});continue;}throw new PlanError('invalid_request','仅支持题目文字与内嵌原图。');}
    if(textSize>100000||!images.length)throw new PlanError('invalid_request','题目图像或文字无效。');try{V.validate(images);}catch(error){throw new PlanError('invalid_request',error.message);}
  }
  async infer({accountId,model,instructions,input,signal}) {
    if (typeof model!=='string' || !model || typeof instructions!=='string') throw new PlanError('invalid_request','订阅请求参数不完整。');
    this.validateInput(input);
    const catalog=await this.models(accountId);
    if (!catalog.some(m=>m.id===model)) throw new PlanError('model_unavailable','所选模型不在这个订阅账号的可用列表中，请重新选择。');
    const profile=await this.access(accountId);
    const response=await this.fetch(API+'/responses',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+profile.accessToken},redirect:'error',signal:signal?AbortSignal.any([signal,AbortSignal.timeout(150000)]):AbortSignal.timeout(150000),body:JSON.stringify({model,instructions,input:[{role:'user',content:input}],store:false,stream:true})});
    return readResponseStream(response);
  }
  async logout(profileId) {
    const profile=this.data.profiles.find(p=>p.id===profileId);
    if (!profile) throw new PlanError('account_missing','找不到选中的账号。');
    if (this.refreshes.has(profileId)) await this.refreshes.get(profileId).catch(()=>{});
    let revoked=!profile.refreshToken;
    if (profile.refreshToken) {
      try {
        const config=await this.configuration();
        if (config.revocation_endpoint) {
          for (let attempt=0;attempt<2;attempt++) {
            const response=await this.fetch(authUrlAllowed(config.revocation_endpoint),{method:'POST',redirect:'error',signal:AbortSignal.timeout(15000),headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({token:profile.refreshToken,token_type_hint:'refresh_token',client_id:profile.clientId}).toString()});
            if (response.status===200) {revoked=true;break;}
            if (response.status<500) break;
            await new Promise(resolve=>setTimeout(resolve,1000));
          }
        }
      } catch { /* 本地退出仍完成；明确报告远端撤销未确认。 */ }
    }
    for (const key of ['accessToken','refreshToken','idToken','scope','expiresAt']) delete profile[key];
    await this.save(); return {revoked};
  }
}
module.exports={PlanClient,PlanError,validateIdToken,readResponseStream,validScope,digest,remoteError};
