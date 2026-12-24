'use strict';

const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(process.argv[2] || path.join(__dirname, '../desktop/extension'));
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const readMobilePopup = name => fs.readFileSync(path.join(__dirname, 'popup', name), 'utf8');
const manifest = JSON.parse(read('manifest.json'));
const desktopVersion = manifest.version;
const iosRevision = 3;
if (!/^\d+\.\d+\.\d+$/.test(desktopVersion)) throw new Error('Expected a three-part desktop extension version.');
const version = `${desktopVersion}.${iosRevision}`;
const qqGroup = '1105863464';

function replaceRequired(source, anchor, replacement) {
  const matches = typeof anchor === 'string' ? source.includes(anchor) : source.search(anchor) !== -1;
  if (!matches) throw new Error('Desktop source changed at iOS adapter anchor: ' + anchor);
  return source.replace(anchor, replacement);
}

const main = manifest.content_scripts.filter(entry => entry.world === 'MAIN');
const content = manifest.content_scripts.filter(entry => entry.world !== 'MAIN');
const examMatches = [...new Set(manifest.content_scripts.flatMap(entry => entry.matches))];
const portalMatches = ['https://i.chaoxing.com/*'];
const allMatches = [...examMatches, ...portalMatches];

const header = [
  '// ==UserScript==',
  '// @name         星答 · 学习通助手（iOS Safari 独立版）',
  '// @namespace    local.chaoxing.ios.userscript',
  `// @version      ${version}`,
  `// @desktop-base ${desktopVersion}`,
  '// @description  适配 iOS Safari（Stay / Tampermonkey / Userscripts）独立版：页内设置弹窗、17 家 API 平台、原图识题、四套同步主题与纠正库，绝不自动交卷',
  ...allMatches.map(match => '// @match        ' + match),
  '// @connect      generativelanguage.googleapis.com',
  '// @connect      *',
  '// @grant        GM_addElement',
  '// @grant        GM_addStyle',
  '// @grant        GM_getValue',
  '// @grant        GM_setValue',
  '// @grant        GM_addValueChangeListener',
  '// @grant        GM_registerMenuCommand',
  '// @grant        GM.registerMenuCommand',
  '// @grant        GM_xmlhttpRequest',
  '// @grant        GM.getValue',
  '// @grant        GM.setValue',
  '// @grant        GM.xmlHttpRequest',
  '// @run-at       document-idle',
  '// @updateURL    none',
  '// ==/UserScript=='
].join('\n');

const popupBodyMatch = readMobilePopup('popup.html').match(/<body[^>]*>([\s\S]+?)<script /);
if (!popupBodyMatch) throw new Error('Failed to extract popup body from popup.html');

const iosGuideHtml = `
    <section class="card-section compact-section ios-guide-card">
      <div class="label-row">
        <span class="section-label">iOS 使用说明与交流群</span>
        <span class="mini-hint">Safari · API 独立版</span>
      </div>
      <div class="ios-guide-steps">
        <p>1. 在下方选择 17 家平台之一，填入 API Key 与模型并点「保存设置」和「测试连接」。</p>
        <p>2. 在 Safari 打开学习通时建议点地址栏切换<strong>「请求桌面网站」</strong>，进入具体作业/考试页后浮窗自动显示。</p>
        <p>3. 本脚本开源免费、绝不自动交卷；配置仅保存在本机油猴扩展存储中，不经过第三方服务器。</p>
      </div>
      <div class="ios-qq-bar">
        <div>
          <div class="ios-qq-label">学习交流 QQ 群</div>
          <div class="ios-qq-num">${qqGroup}</div>
        </div>
        <button id="iosCopyQq" type="button" class="ios-copy-btn">复制群号</button>
      </div>
    </section>
`;

let popupHtml = popupBodyMatch[1]
  .replace('<h1>学习通助手设置</h1>', '<h1>星答 iOS 设置</h1>')
  .replace(
    /(<small id="appVersion"[^>]*>)[^<]*/,
    `$1v${version} iOS`
  )
  .replace(
    '</header>',
    '<button id="iosCloseSettings" type="button" class="ios-close-btn" aria-label="关闭设置">✕</button></header>' + iosGuideHtml
  )
  .replace(/<div class="segmented-control"[\s\S]*?<\/div>/, '')
  .replace(/<section id="chatgptSettings"[\s\S]*?<\/section>/, '')
  .replace(/<button id="openDemo"[^>]*>[^<]*<\/button>/, '')
  .replace('配置与凭证仅保存在本机，交卷由你确认', '配置仅存本机油猴扩展 · 绝不自动交卷');

const popupCss = readMobilePopup('popup.css')
  .replace(/\bbody\b/g, '.ios-modal-surface')
  + `
:host {
  all: initial;
}
.ios-backdrop {
  position: fixed;
  inset: 0;
  z-index: 2147483647;
  background: rgba(15, 23, 42, 0.56);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: max(12px, env(safe-area-inset-top)) max(12px, env(safe-area-inset-right)) max(12px, env(safe-area-inset-bottom)) max(12px, env(safe-area-inset-left));
  box-sizing: border-box;
}
.ios-backdrop[hidden] {
  display: none !important;
}
.ios-modal-surface {
  width: min(460px, 100%);
  max-height: min(86dvh, 760px);
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior: contain;
  border-radius: 18px;
  border: 1px solid var(--xxt-border);
  box-shadow: 0 20px 48px rgba(15, 23, 42, 0.28);
}
.popup-header {
  gap: 8px;
}
.popup-header h1 {
  margin-right: auto;
}
.ios-close-btn {
  width: 32px;
  height: 32px;
  border-radius: 9px;
  border: 1px solid var(--xxt-border);
  background: var(--xxt-sub-bg);
  color: var(--xxt-text);
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
}
.ios-guide-steps {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 12px;
  color: var(--xxt-sub-text);
  line-height: 1.5;
}
.ios-qq-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 9px 11px;
  border-radius: 11px;
  background: var(--xxt-badge-bg);
  border: 1px solid var(--xxt-badge-border);
}
.ios-qq-label {
  font-size: 11px;
  font-weight: 600;
  color: var(--xxt-badge-text);
}
.ios-qq-num {
  font-size: 16px;
  font-weight: 700;
  letter-spacing: 0.4px;
  color: var(--xxt-text);
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  user-select: text;
  -webkit-user-select: text;
}
.ios-copy-btn {
  padding: 7px 12px;
  border: none;
  border-radius: 9px;
  background: var(--xxt-primary);
  color: var(--xxt-primary-text);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
}
@media (max-width: 640px), (pointer: coarse) {
  .ios-modal-surface input[type="text"],
  .ios-modal-surface input[type="password"],
  .ios-modal-surface input[type="number"],
  .ios-modal-surface select {
    font-size: 16px;
  }
  .form-row {
    grid-template-columns: 1fr;
  }
}
`;

const iosPopupJs = `
  async function initIosSettingsModal(shadow, surface, chrome, closeModal) {
    const $ = id => shadow.getElementById(id);
    const status = text => { const el = $('status'); if (el) el.textContent = text; };
    const request = async (action, data, signal) => {
      const response = await chrome.runtime.sendMessage(action === 'solve' ? { action, ...data } : { action, data, signal });
      if (!response || response.error) throw new Error(response?.error || '脚本内部服务未响应，请刷新页面重试。');
      return response;
    };

    const closeBtn = $('iosCloseSettings');
    if (closeBtn) closeBtn.addEventListener('click', closeModal);

    const copyBtn = $('iosCopyQq');
    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        const num = ${JSON.stringify(qqGroup)};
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
    if (verEl) verEl.textContent = 'v${version} iOS';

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
    try {
      if (localStorage.getItem('xxt_ios_gm_settings') !== null)
        status('发现旧版网页设置。请核对私有配置并重新保存，旧网页数据未自动删除。');
    } catch { /* page storage can be disabled */ }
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

    function resetModels() {
      const p = A.get(selectedPlatform);
      $('modelPreset').replaceChildren(new Option('常用模型', ''), ...p.models.map(id => new Option(id, id)));
      syncPreset();
    }

    function showApiPreset() {
      const isCustom = selectedPlatform === 'custom';
      $('apiProtocol').disabled = !isCustom;
      const pg = $('apiProtocolGroup'); if (pg) pg.hidden = !isCustom;
      resetModels();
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
      const listButton = $('loadApiModels');
      const listStatus = document.createElement('p');
      listStatus.id = 'iosModelsStatus';
      listStatus.className = 'hint';
      listStatus.setAttribute('role', 'status');
      listStatus.hidden = true;
      listButton.parentElement.after(listStatus);
      let currentList = null;
      function showListStatus(text) {
        listStatus.textContent = text;
        listStatus.hidden = !text;
      }
      function invalidateList() {
        const previous = currentList;
        currentList = null;
        previous?.abort();
        listButton.disabled = false;
        listButton.textContent = '获取模型列表';
        showListStatus('');
        resetModels();
      }
      $('apiPlatform').addEventListener('change', invalidateList);
      $('apiProtocol').addEventListener('change', invalidateList);
      $('baseUrl').addEventListener('input', invalidateList);
      $('apiKey').addEventListener('input', invalidateList);
      listButton.addEventListener('click', async () => {
        if (currentList) return;
        changedCustomOrigin();
        const fields = apiFields();
        const controller = new AbortController();
        currentList = controller;
        listButton.disabled = true;
        listButton.textContent = '正在获取…';
        showListStatus('正在连接 ' + A.get(selectedPlatform).label + '，最多等待 15 秒。');
        let timedOut = false;
        const timer = setTimeout(() => {
          timedOut = true;
          controller.abort();
        }, 15000);
        try {
          const result = await request('listApiModels', fields, controller.signal);
          if (currentList !== controller) return;
          const models = result.models;
          if (!models.length) throw new Error('平台未返回可用于对话的模型。');
          $('modelPreset').replaceChildren(new Option('选择文字对话模型', ''), ...models.map(id => new Option(id, id)));
          syncPreset();
          showListStatus('获取到 ' + models.length + ' 个模型，请在下方选择并保存。');
        } catch (error) {
          if (currentList !== controller) return;
          const reason = timedOut ? '请求超时，请检查网络和脚本管理器的网站访问权限。' : A.redact(error.message, fields.apiKey);
          showListStatus('获取失败：' + reason + ' 可重试或手动填写模型 ID。');
        } finally {
          clearTimeout(timer);
          if (currentList === controller) {
            currentList = null;
            listButton.disabled = false;
            listButton.textContent = '获取模型列表';
          }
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
`;

const iosBridgeStub = `
async function callChatGPTBridge() {
  throw new Error('iOS Safari 独立版仅支持 API 接口，请点击「设置」配置 17 家平台中的任意 API Key。');
}
`;

let worker = read('background.js').replace(/^if.*importScripts.*\n/gm, '');
worker = replaceRequired(
  worker,
  /\/\/ ChatGPT OAuth 凭证[^\n]*\n[\s\S]*?(?=async function runChatGPTJob\()/,
  () => iosBridgeStub + '\n'
);
worker = replaceRequired(
  worker,
  'const settings = { ...DEFAULT_SETTINGS, ...(result.settings || {}) };',
  "const settings = { ...DEFAULT_SETTINGS, ...(result.settings || {}), provider: 'api' };"
);
worker = replaceRequired(
  worker,
  /const localRead=async\(\)=>\{[\s\S]*?\};/,
  "const localRead=async()=>{throw Error('题目原图加载失败，请确认 iOS 油猴扩展已允许访问学习通图片域名后重试。');};"
);
worker = replaceRequired(
  worker,
  /const bridgeActions = \{[^\n]+\};/,
  'const bridgeActions = {};'
);

worker = replaceRequired(worker,
  "const data=await platformFetch(request,settings,null,'GET');",
  'const data=await fetchIosModelList(request,message.signal);'
);

const rewriteChromeRefs = code => code.replace(/globalThis\.chrome/g, 'chrome');
function addIosSettingsButton(source) {
  const themeButton = /<button id="xxt-float-theme"/;
  const button = '<button id="xxt-mobile-settings" type="button" class="xxt-theme-pill" title="打开星答 iOS 设置与说明">设置</button>';
  let adapted = replaceRequired(rewriteChromeRefs(source), themeButton, button + '\n          $&');
  const themeListener = "document.getElementById('xxt-float-theme').addEventListener";
  adapted = replaceRequired(
    adapted,
    themeListener,
    "document.getElementById('xxt-mobile-settings').addEventListener('click', () => openIosSettingsModal());\n    $&"
  );
  return adapted;
}

const iosMobileFloatJs = fs.readFileSync(path.join(__dirname, 'mobile-float.js'), 'utf8')
  .replace(
    /try \{\s*const saved = GM_getValue\(sizeKey\);[\s\S]*?\} catch \{[^\n]*\}/,
    `void gmGet(sizeKey).then(saved => {
    if (Number.isFinite(saved?.width) && saved.width > 0 &&
        Number.isFinite(saved?.height) && saved.height > 0) {
      size = saved;
      layout();
    }
  }).catch(() => {});`
  )
  .replace(
    'try { GM_setValue(sizeKey, size); } catch { /* Keep the in-page size. */ }',
    'void gmSet(sizeKey, size).catch(() => {});'
  )
  .replace(
    'control.setPointerCapture(event.pointerId);',
    'try { control.setPointerCapture(event.pointerId); } catch {}'
  );

const runtime = `
(() => {
  'use strict';
  function matchesRoute(match) {
    return match.endsWith('*') ? location.href.startsWith(match.slice(0, -1)) : location.href === match;
  }
  const examPages = ${JSON.stringify(examMatches)};
  const portalPages = ${JSON.stringify(portalMatches)};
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
      // Never load credentials or provider URLs from page-controlled storage.
      if (key === 'settings') return undefined;
      const raw = localStorage.getItem('xxt_ios_gm_' + key);
      return raw === null ? undefined : JSON.parse(raw);
    } catch {
      return undefined;
    }
  }
  async function gmSet(key, value) {
    if (key === 'settings') {
      try {
        if (typeof GM_setValue === 'function' && typeof GM_getValue === 'function') {
          await GM_setValue(key, value);
        } else if (typeof GM !== 'undefined' && typeof GM.setValue === 'function' && typeof GM.getValue === 'function') {
          await GM.setValue(key, value);
        } else throw Error();
        const saved = await gmGet(key);
        if (saved && JSON.stringify(saved) === JSON.stringify(value)) return;
      } catch { /* Never expose a manager error that may contain the API key. */ }
      throw Error('无法确认设置已保存，请检查脚本管理器的私有存储权限后重试。密钥未写入网页。');
    }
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
        getManifest: () => ({ version: ${JSON.stringify(version)} }),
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

  async function fetchIosModelList(request, signal) {
    const target = new URL(request.url);
    if (target.protocol !== 'https:') throw Error('iOS 独立版仅支持 HTTPS 接口地址。');
    const response = await privilegedFetch(target.href, {
      method:'GET', headers:request.headers, signal, modelList:true
    });
    const json = await response.json().catch(() => null);
    const detail = String(json?.error?.message || json?.message || '');
    const code = 'HTTP ' + response.status + '：';
    if (!response.ok || json?.error || Number(json?.base_resp?.status_code)) {
      // Do not echo response bodies. Some gateways include the request and credentials.
      if (/location is not supported|region.*not supported|unsupported.*country/i.test(detail))
        throw Error(code + '平台不支持当前请求地区，请核对服务可用地区。');
      if (/API_KEY_INVALID|api key not valid|invalid api key/i.test(detail) || response.status === 401)
        throw Error(code + '密钥无效，请核对所选平台和 API Key。');
      if (response.status === 403) throw Error(code + '平台拒绝访问，请核对 API 权限和密钥使用限制。');
      if (response.status === 429) throw Error(code + '请求受限，请核对额度或稍后重试。');
      if (response.status === 404) throw Error(code + '找不到模型列表接口，请核对服务地址。');
      throw Error(code + '平台未能返回模型列表。');
    }
    if (!json || typeof json !== 'object') throw Error('收到的内容不是有效 JSON，请检查接口地址和网络。');
    return json;
  }

  function privilegedFetch(url, options = {}) {
    const target = new URL(url);
    if (target.username || target.password || target.protocol !== 'https:') {
      return Promise.reject(new Error('iOS 独立版仅允许安全的 HTTPS 接口请求。'));
    }
    if (!gmXhr) {
      return Promise.reject(new Error('脚本管理器未提供跨域请求接口，请检查 GM_xmlhttpRequest 权限。'));
    }
    return new Promise((resolve, reject) => {
      const signal = options.signal;
      const list = options.modelList === true;
      const networkError = () => new Error('请检查网络和脚本管理器对 ' + target.hostname + ' 的访问权限。');
      if (signal?.aborted) return reject(new DOMException('已停止', 'AbortError'));
      let request, settled = false;
      function finish(done, value) {
        if (settled) return;
        settled = true;
        signal?.removeEventListener?.('abort', abort);
        done(value);
      }
      function abort() {
        finish(reject, new DOMException('已停止', 'AbortError'));
        try { request?.abort?.(); } catch {}
      }
      function loaded(result) {
        if (settled) return;
        try {
          const finalUrl = result.finalUrl || result.finalURL || result.responseURL || result.url;
          if (finalUrl && new URL(finalUrl).href !== target.href)
            return finish(reject, new Error('请求发生跳转，请核对平台地址。'));
          const status = Number(result.status);
          if (!Number.isInteger(status) || status < 200 || status > 599) throw networkError();
          const headers = new Headers();
          if (!list && typeof result.responseHeaders === 'string') {
            for (const line of result.responseHeaders.split(/\\r?\\n/)) {
              const colon = line.indexOf(':');
              if (colon > 0) headers.append(line.slice(0,colon).trim(),line.slice(colon+1).trim());
            }
          }
          let body = result.response;
          if (body == null || body === '' || (list && typeof body === 'object')) {
            try { if (result.responseText) body = result.responseText; } catch {}
          }
          if (Object.prototype.toString.call(body) === '[object Object]') body = JSON.stringify(body);
          finish(resolve,new Response([204,205,304].includes(status) ? null : (body ?? ''), {status,headers}));
        } catch { finish(reject, networkError()); }
      }
      signal?.addEventListener?.('abort', abort, { once:true });
      const failed = () => finish(reject,networkError());
      try {
        request = gmXhr({
          method: options.method || 'GET',
          url: target.href,
          headers: options.headers,
          ...(options.body == null ? {} : {data:options.body}),
          responseType: list ? 'text' : 'arraybuffer',
          ...(list ? {timeout:15000} : {}),
          anonymous: true,
          redirect: 'error',
          onload: loaded,
          onerror: failed,
          ontimeout: () => finish(reject,new Error('请求超时，请检查网络和网站访问权限。')),
          onabort: () => finish(reject,new DOMException('已停止', 'AbortError'))
        });
        // Some managers return an abort handle, others resolve the reply through
        // a Promise. Never issue a second HTTP request for the same operation.
        if (typeof request?.then === 'function') {
          Promise.resolve(request).then(reply => {
            if (reply && reply.status != null) loaded(reply);
          }, failed);
        }
      } catch { failed(); }
    });
  }

  ${read('vision.js')}
  ${read('api-providers.js')}
  ${read('answer-corrections.js')}
  ((fetch) => {
    ${worker}
  })(privilegedFetch);

  // Closed Shadow DOM settings & guide modal — host page scripts cannot read API keys or call privileged actions.
  let iosSettingsBackdrop = null;
  let iosSettingsInitialized = false;
  ${iosPopupJs}
  function openIosSettingsModal() {
    if (!iosSettingsBackdrop) {
      const host = document.createElement('div');
      host.setAttribute('data-xxt-ios-settings', '1');
      const shadow = host.attachShadow({ mode: 'closed' });
      const style = document.createElement('style');
      style.textContent = ${JSON.stringify(popupCss)};
      shadow.appendChild(style);
      const backdrop = document.createElement('div');
      backdrop.className = 'ios-backdrop';
      const surface = document.createElement('div');
      surface.className = 'ios-modal-surface';
      surface.setAttribute('data-xxt-theme', 'light');
      surface.innerHTML = ${JSON.stringify(popupHtml)};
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

  // Some Safari managers expose only the Promise-based API. Register once
  // and keep the in-page settings available even when neither API works.
  async function registerIosSettingsMenu() {
    const label = '星答 iOS 设置与使用说明';
    try {
      if (typeof GM_registerMenuCommand === 'function') {
        const result = await GM_registerMenuCommand(label, openIosSettingsModal);
        if (result !== false) return;
      }
    } catch { /* Fall back when the legacy method is a stub. */ }
    try {
      if (typeof GM !== 'undefined' && typeof GM.registerMenuCommand === 'function') {
        await GM.registerMenuCommand(label, openIosSettingsModal);
      }
    } catch { /* The in-page button remains available. */ }
  }
  void registerIosSettingsMenu();

  if (isPortalPage) {
    const portalHost = document.createElement('div');
    portalHost.setAttribute('data-xxt-ios-portal-launcher', '1');
    const portalShadow = portalHost.attachShadow({ mode: 'closed' });
    const pStyle = document.createElement('style');
    pStyle.textContent = \`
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
    \`;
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

  ${main.map(entry => `if (${JSON.stringify(entry.matches)}.some(matchesRoute)) {
    injectMainScript(${JSON.stringify(entry.js.map(read).join('\n'))});
  }`).join('\n')}
  gmAddStyle(${JSON.stringify(read('content.css') + '\n' + fs.readFileSync(path.join(__dirname, 'mobile-float.css'), 'utf8'))});
  ${content.map(entry => `if (${JSON.stringify(entry.matches)}.some(matchesRoute)) {
    ${entry.js.filter(file => !['vision.js', 'api-providers.js', 'answer-corrections.js'].includes(file)).map(file => {
      if (file === 'content.js') {
        const source = addIosSettingsButton(read(file));
        const desktopDrag = /^  function makeDraggable\(el, handle\) \{[\s\S]*?^  \}/m;
        if (!desktopDrag.test(source)) throw new Error('Failed to locate the float drag binding in content.js');
        return source.replace(desktopDrag, () => iosMobileFloatJs);
      }
      if (file === 'corrections-page.js') {
        return rewriteChromeRefs(read(file));
      }
      return read(file);
    }).join('\n')}
  }`).join('\n')}
})();
`;

const out = header + '\n' + runtime;
const target = path.join(__dirname, 'chaoxing-ios.user.js');
fs.writeFileSync(target, out, 'utf8');

console.log('Generated iOS userscript v' + version + ': ' + Buffer.byteLength(out, 'utf8') + ' bytes -> ' + target);
