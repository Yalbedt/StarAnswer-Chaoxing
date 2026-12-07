'use strict';
document.addEventListener('DOMContentLoaded', async () => {
  const $ = id => document.getElementById(id);
  const status = text => {$('status').textContent = text;};
  const request = async (action,data) => {
    const response=await chrome.runtime.sendMessage(action==='solve'?{action,...data}:{action,data});
    if (!response || response.error) throw new Error(response?.error || '扩展服务未响应，请重新加载扩展。');
    return response;
  };

  // 动态显示扩展真实版本号
  const verEl = $('appVersion');
  if (verEl) verEl.textContent = 'v' + (globalThis.chrome?.runtime?.getManifest?.()?.version || '1.2.32');

  // 四套同步主题管理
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
    document.body.setAttribute('data-xxt-theme', resolveUiTheme(uiThemeMode));
    const hint = $('uiThemeHint');
    if (hint) hint.textContent = UI_THEME_HINTS[uiThemeMode] || UI_THEME_HINTS.auto;
    document.querySelectorAll('.theme-opt').forEach(btn => {
      const active = btn.dataset.themeMode === uiThemeMode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-checked', String(active));
    });
  }
  function saveUiTheme(mode) {
    uiThemeMode = UI_THEME_HINTS[mode] ? mode : 'auto';
    applyUiTheme();
    try { localStorage.setItem(UI_THEME_KEY, uiThemeMode); } catch {}
    try { globalThis.chrome?.storage?.local?.set?.({ [UI_THEME_KEY]: uiThemeMode }); } catch {}
  }
  try {
    const cached = localStorage.getItem(UI_THEME_KEY);
    if (cached && UI_THEME_HINTS[cached]) uiThemeMode = cached;
  } catch {}
  applyUiTheme();
  try {
    const res = globalThis.chrome?.storage?.local?.get?.(UI_THEME_KEY);
    if (res && typeof res.then === 'function') {
      res.then(data => {
        const saved = data?.[UI_THEME_KEY];
        if (saved && UI_THEME_HINTS[saved] && saved !== uiThemeMode) { uiThemeMode = saved; applyUiTheme(); }
      }).catch(() => {});
    }
  } catch {}
  uiDarkQuery?.addEventListener?.('change', () => { if (uiThemeMode === 'auto') applyUiTheme(); });
  globalThis.chrome?.storage?.onChanged?.addListener?.((changes, area) => {
    if (area === 'local' && changes[UI_THEME_KEY]) {
      const next = changes[UI_THEME_KEY].newValue;
      if (UI_THEME_HINTS[next]) { uiThemeMode = next; applyUiTheme(); }
    }
  });
  document.querySelectorAll('.theme-opt').forEach(btn => {
    btn.addEventListener('click', () => saveUiTheme(btn.dataset.themeMode));
  });

  const A=globalThis.XxtApiProviders;
  let settings=await request('getSettings');
  $('provider').value=settings.provider || 'api';
  $('apiKey').value=settings.apiKey || '';
  $('modelInput').value=settings.model || 'glm-4.7-flash';
  $('baseUrl').value=settings.baseUrl || 'https://open.bigmodel.cn/api/paas/v4';
  $('delay').value=settings.delay || 3000;
  $('fastMode').checked=settings.fastMode !== false;
  const delayLabel=()=>{$('delayValue').textContent=(Number($('delay').value)/1000).toFixed(1);};delayLabel();
  $('delay').addEventListener('input',delayLabel);
  const syncDelayVisibility=()=>{const g=$('delayGroup');if(g)g.hidden=$('fastMode').checked;};
  syncDelayVisibility();
  $('fastMode').addEventListener('change',syncDelayVisibility);

  const syncPreset=()=>{$('modelPreset').value=[...$('modelPreset').options].some(o=>o.value===$('modelInput').value)?$('modelInput').value:'';};syncPreset();
  $('modelPreset').addEventListener('change',()=>{if($('modelPreset').value)$('modelInput').value=$('modelPreset').value;});
  $('modelInput').addEventListener('input',syncPreset);
  let selectedPlatform='', previousBase='', apiProfiles={...(settings.apiProfiles || {})};
  const apiFields=()=>({apiPlatform:$('apiPlatform').value,apiProtocol:$('apiProtocol').value,apiKey:$('apiKey').value.trim(),model:$('modelInput').value.trim(),baseUrl:$('baseUrl').value.trim(),apiMaxTokens:Number($('apiMaxTokens').value)});
  function showApiPreset(){
    const p=A.get(selectedPlatform);
    const isCustom = selectedPlatform === 'custom';
    $('apiProtocol').disabled=!isCustom;
    const pg=$('apiProtocolGroup');if(pg)pg.hidden=!isCustom;
    $('modelPreset').replaceChildren(new Option('常用模型',''),...p.models.map(id=>new Option(id,id)));
    syncPreset();
    $('apiPlatformHint').textContent=selectedPlatform==='hunyuan'?'腾讯混元使用腾讯云的混元 API Key，不是元宝网页登录凭据。':selectedPlatform==='tokenhub'?'腾讯云多模型平台，可使用已开通的 DeepSeek 等模型；请填 TokenHub 的 API Key。':selectedPlatform==='custom'?'可选择四种接口格式。更改服务域名会清空 Key 输入，原配置会留存。':'填写此平台的 API Key；可获取模型列表，也可手动填控制台中的模型 ID。';
    previousBase=$('baseUrl').value;
  }
  async function allowApi(settings,modelRequired=true){
    const config=A.validate(settings,{modelRequired});
    if(chrome.permissions?.request && !await chrome.permissions.request({origins:[config.url.origin+'/*']})) throw new Error('尚未允许访问此接口，请再次保存并确认访问权限。');
  }
  function changedCustomOrigin(){
    if(!A || selectedPlatform!=='custom') return;
    let oldOrigin,newOrigin;
    try{newOrigin=new URL($('baseUrl').value).origin;}catch{return;}
    try{oldOrigin=new URL(previousBase).origin;}catch{if(previousBase) $('apiKey').value='';previousBase=$('baseUrl').value;return;}
    if(oldOrigin===newOrigin) return;
    apiProfiles['custom@'+oldOrigin]={...apiFields(),baseUrl:previousBase};
    const stored=apiProfiles['custom@'+newOrigin];
    $('apiKey').value=stored?.apiKey || '';
    if(stored){$('modelInput').value=stored.model || '';$('apiProtocol').value=stored.apiProtocol || 'chat';}
    previousBase=$('baseUrl').value;
    status('服务域名已变更，请确认并填写这个地址的 Key。');
  }
  if(A){
    $('apiPlatform').replaceChildren(...A.presets.map(p=>new Option(p.label,p.id)));
    selectedPlatform=settings.apiPlatform || A.infer(settings.baseUrl);
    $('apiPlatform').value=selectedPlatform;
    $('apiProtocol').value=settings.apiProtocol || A.get(selectedPlatform).protocol;
    $('apiMaxTokens').value=settings.apiMaxTokens ?? 1000;
    apiProfiles[selectedPlatform]=apiFields();showApiPreset();
    $('apiPlatform').addEventListener('change',()=>{
      apiProfiles[selectedPlatform]={...apiFields(),apiPlatform:selectedPlatform};
      selectedPlatform=$('apiPlatform').value;
      const preset=A.get(selectedPlatform),stored=apiProfiles[selectedPlatform];
      $('apiKey').value=stored?.apiKey || '';$('baseUrl').value=stored?.baseUrl || preset.baseUrl;
      $('modelInput').value=stored?.model ?? preset.models[0] ?? '';
      $('apiProtocol').value=stored?.apiProtocol || preset.protocol;
      $('apiMaxTokens').value=stored?.apiMaxTokens ?? 1000;
      showApiPreset();status('已切换平台，填写后保存设置。');
    });
    $('baseUrl').addEventListener('change',changedCustomOrigin);
    $('loadApiModels').addEventListener('click',async event=>{
      event.target.disabled=true;status('正在获取所选平台的模型…');
      try{
        changedCustomOrigin();const fields=apiFields();await allowApi(fields,false);
        const result=await request('listApiModels',fields);
        $('modelPreset').replaceChildren(new Option('选择文字对话模型',''),...result.models.map(id=>new Option(id,id)));
        status(result.models.length?`获取到 ${result.models.length} 个模型，请选择文字对话模型后保存。`:'平台未返回模型列表，可手动填写控制台模型 ID。');
      }catch(error){status('获取失败：'+A.redact(error.message,$('apiKey').value)+'；也可手动填模型。');}
      finally{event.target.disabled=false;}
    });
  }
  let accounts=[], pollTimer;
  async function loadModels(){
    $('chatgptModel').replaceChildren(new Option('正在加载…',''));
    const id=$('chatgptAccount').value;
    if(!id || !accounts.find(a=>a.id===id)?.enabled){$('chatgptModel').replaceChildren(new Option('请先完成订阅授权',''));return;}
    const result=await request('chatgptModels',{accountId:id});
    $('chatgptModel').replaceChildren(...result.models.map(m=>new Option(m.name,m.id)));
    if(result.models.some(m=>m.id===settings.chatgptModel))$('chatgptModel').value=settings.chatgptModel;
    if(!result.models.length)$('chatgptModel').replaceChildren(new Option('账号暂无可用模型',''));
  }
  async function refresh(){
    $('chatgptStatus').textContent='正在连接；首次启动可能需要几秒…';
    try{
      const selected=$('chatgptAccount').value || settings.chatgptAccountId;
      const result=await request('chatgptStatus');accounts=result.accounts || [];
      $('chatgptAccount').replaceChildren(...accounts.map(a=>new Option(`${a.label} · ${a.email || 'ChatGPT'}${a.enabled?'':'（需登录）'}`,a.id)));
      if(accounts.some(a=>a.id===selected))$('chatgptAccount').value=selected;
      else if(accounts.some(a=>a.enabled))$('chatgptAccount').value=accounts.find(a=>a.enabled).id;
      if(!accounts.length)$('chatgptAccount').replaceChildren(new Option('请先登录',''));
      $('chatgptStatus').textContent=result.lastLoginError || (result.connected?'已连接，请选择账号、模型后保存设置。':result.pending?'请在 OpenAI 页面完成登录授权，再点刷新连接。':'本机服务已就绪，请点击「登录 ChatGPT」。');
      await loadModels();
      return result.connected;
    }catch(error){$('chatgptStatus').textContent=error.message;return false;}
  }
  function showProvider(){
    const usePlan=$('provider').value==='chatgpt';
    $('apiSettings').hidden=usePlan;
    $('chatgptSettings').hidden=!usePlan;
    document.querySelectorAll('.seg-btn[data-provider-tab]').forEach(btn=>{
      const active=btn.dataset.providerTab===$('provider').value;
      btn.classList.toggle('active',active);
      btn.setAttribute('aria-selected',String(active));
    });
    if(usePlan)void refresh();
  }
  document.querySelectorAll('.seg-btn[data-provider-tab]').forEach(btn=>{
    btn.addEventListener('click',()=>{
      if($('provider').value===btn.dataset.providerTab) return;
      $('provider').value=btn.dataset.providerTab;
      $('provider').dispatchEvent(new Event('change'));
    });
  });
  $('provider').addEventListener('change',showProvider);showProvider();
  $('chatgptRefresh').addEventListener('click',refresh);
  $('chatgptAccount').addEventListener('change',()=>loadModels().catch(e=>{$('chatgptStatus').textContent=e.message;}));
  async function login(newAccount){
    try{
      const result=await request('chatgptStartLogin',{accountId:newAccount?'':$('chatgptAccount').value});
      const url=new URL(result.authorizationUrl);
      if(url.origin!=='https://auth.openai.com' || url.pathname!=='/api/accounts/authorize')throw new Error('登录地址校验失败。');
      await chrome.tabs.create({url:url.toString()});
      $('chatgptStatus').textContent='请在 OpenAI 官方页面登录并确认授权，完成后回到这里点刷新连接。';
      clearInterval(pollTimer);let attempts=0;
      pollTimer=setInterval(async()=>{if(++attempts>300 || await refresh())clearInterval(pollTimer);},2000);
    }catch(error){$('chatgptStatus').textContent=error.message;}
  }
  $('chatgptLogin').addEventListener('click',()=>login(false));
  $('chatgptAdd').addEventListener('click',()=>login(true));
  $('chatgptUsage').addEventListener('click',()=>chrome.tabs.create({url:'https://chatgpt.com/settings/usage'}));
  $('chatgptLogout').addEventListener('click',async()=>{
    try{if(!$('chatgptAccount').value)throw new Error('请先选择账号。');const result=await request('chatgptLogout',{accountId:$('chatgptAccount').value});await refresh();$('chatgptStatus').textContent=result.revoked?'已退出，订阅登录已撤销。':'已在本机退出；远端撤销未确认，请到 ChatGPT 设置中断开该应用。';}
    catch(error){$('chatgptStatus').textContent=error.message;}
  });
  $('save').addEventListener('click',async()=>{
    try{
      const provider=$('provider').value;
      if(provider==='api' && !$('modelInput').value.trim())throw new Error('请输入 API 模型名称。');
      if(provider==='chatgpt' && (!$('chatgptAccount').value || !$('chatgptModel').value))throw new Error('请先完成订阅登录并选择模型。');
      let apiExtra={};
      if(A){
        changedCustomOrigin();
        const fields=apiFields();
        if(provider==='api') await allowApi(fields);
        apiProfiles[selectedPlatform]=fields;apiExtra={...fields,apiProfiles:{...apiProfiles}};
      }
      settings={...settings,...apiExtra,provider,apiKey:$('apiKey').value.trim(),model:$('modelInput').value.trim(),baseUrl:$('baseUrl').value.trim(),delay:Number($('delay').value),fastMode:$('fastMode').checked,chatgptAccountId:$('chatgptAccount').value || settings.chatgptAccountId || '',chatgptModel:$('chatgptModel').value || settings.chatgptModel || ''};
      await request('saveSettings',settings);status('已保存。切换服务后请重新搜题。');
    }catch(error){status(error.message);}
  });
  $('testConnection').addEventListener('click',async event=>{
    event.target.disabled=true;status('正在测试已保存的配置…');
    try{const result=await request('solve',{testConnection:true,title:'5 加 7 等于多少？',options:['A. 10','B. 12','C. 14'],type:'单选题'});status(result.answer==='B'?'连接成功，示例题答案正确。':'已连接，示例答案需核对。');}
    catch(error){status('连接失败：'+error.message);}finally{event.target.disabled=false;}
  });
  $('openDemo').addEventListener('click',()=>chrome.tabs.create({url:chrome.runtime.getURL('demo.html')}));
});
