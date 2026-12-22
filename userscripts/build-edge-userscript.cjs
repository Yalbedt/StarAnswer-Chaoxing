'use strict';

const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(process.argv[2] || path.join(__dirname, '../desktop/extension'));
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const readMobilePopup = name => fs.readFileSync(path.join(__dirname, 'popup', name), 'utf8');
const manifest = JSON.parse(read('manifest.json'));
const desktopVersion = manifest.version;
const mobileRevision = 1;
if (!/^\d+\.\d+\.\d+$/.test(desktopVersion)) throw new Error('Expected a three-part desktop extension version.');
const version = `${desktopVersion}.${mobileRevision}`;
function replaceRequired(source, anchor, replacement) {
  const matches = typeof anchor === 'string' ? source.includes(anchor) : source.search(anchor) !== -1;
  if (!matches) throw new Error('Desktop source changed at mobile adapter anchor: ' + anchor);
  return source.replace(anchor, replacement);
}
const main = manifest.content_scripts.filter(entry => entry.world === 'MAIN');
const content = manifest.content_scripts.filter(entry => entry.world !== 'MAIN');
const matches = [...new Set(manifest.content_scripts.flatMap(entry => entry.matches))];
const header = [
  '// ==UserScript==',
  '// @name         学习通搜题助手（手机 Edge）',
  '// @namespace    local.chaoxing.edge.userscript',
  `// @version      ${version}`,
  `// @desktop-base ${desktopVersion}`,
  '// @description  三端统一界面与四套主题，支持手机助手本机 ChatGPT 订阅、多平台 API、原图识题与试卷答案纠正',
  ...matches.map(match => '// @match        ' + match),
  '// @match        http://127.0.0.1/settings',
  '// @match        http://127.0.0.1:17361/settings',
  '// @connect      127.0.0.1',
  '// @connect      *',
  ...['addElement', 'addStyle', 'getValue', 'setValue', 'addValueChangeListener',
      'openInTab', 'registerMenuCommand', 'xmlhttpRequest'].map(grant => '// @grant        GM_' + grant),
  '// @sandbox      DOM',
  '// @run-at       document-idle',
  '// @updateURL    none',
  '// ==/UserScript=='
].join('\n');

const popupBodyMatch = readMobilePopup('popup.html').match(/<body[^>]*>([\s\S]+?)<script /);
if (!popupBodyMatch) throw new Error('Failed to extract popup body from popup.html');
const popup = popupBodyMatch[1]
  .replace(/(<small id="appVersion"[^>]*>)[^<]*/, `$1v${version}`)
  .replace('</header>', '</header><p class="hint" style="padding:0 16px">桌面基线 v' + desktopVersion + ' · <a href="/setup">安装和更新脚本</a></p>')
  .replace(/<button id="openDemo"[^>]*>[^<]*<\/button>/, '');

const popupJs = readMobilePopup('popup.js')
  .split('\n')
  .filter(line => !line.includes("$('openDemo')"))
  .join('\n')
  .replace("document.addEventListener('DOMContentLoaded', async () => {", 'void (async () => {')
  .replace(/\n\}\);\s*$/, '\n})().catch(error => { const el = document.getElementById("status"); if (el) el.textContent = error.message; });')
  .replace(/globalThis\.chrome/g, 'chrome')
  .replace("'v' + (chrome?.runtime?.getManifest?.()?.version || '1.2.32')", `'v${version} 油猴版'`);

const mobileBridge = fs.readFileSync(path.join(__dirname, 'userscript-mobile-bridge.js'), 'utf8');
let worker = read('background.js').replace(/^if.*importScripts.*\n/gm, '');
worker = replaceRequired(worker, "provider: 'api'", "provider: 'chatgpt'");
worker = replaceRequired(worker, /\/\/ ChatGPT OAuth 凭证[^\n]*\n[\s\S]*?(?=async function runChatGPTJob\()/, () => mobileBridge + '\n');
worker = replaceRequired(worker, /message\.images\.forEach\(image=>V\.localImageUrl\(image\.url\)\);/, 'const descriptors=message.images.map(image=>({label:image.label,url:V.localImageUrl(image.url)}));');
worker = replaceRequired(worker, "'readImages',{images:message.images}", "'readImages',{images:descriptors}");
worker = replaceRequired(worker, /const bridgeActions = \{[^\n]+\};/, "const bridgeActions = {chatgptStatus: 'status', chatgptModels: 'models'};");

const rewriteChromeRefs = code => code.replace(/globalThis\.chrome/g, 'chrome');
function addMobileSettingsButton(source) {
  const themeButton = /<button id="xxt-float-theme"/;
  const button = '<button id="xxt-mobile-settings" type="button" class="xxt-theme-pill" title="打开手机助手设置">设置</button>';
  let adapted = replaceRequired(rewriteChromeRefs(source), themeButton, button + '\n          $&');
  const themeListener = "document.getElementById('xxt-float-theme').addEventListener";
  adapted = replaceRequired(adapted, themeListener, "document.getElementById('xxt-mobile-settings').addEventListener('click', () => GM_openInTab(settingsUrl, {active: true}));\n    $&");
  return adapted;
}

const runtime = `
(() => {
  'use strict';
  const localOrigin = 'http://127.0.0.1:17361';
  const settingsUrl = localOrigin + '/settings';
  const isSettings = location.href === settingsUrl && window.top === window.self;
  function matchesRoute(match) {
    return match.endsWith('*') ? location.href.startsWith(match.slice(0, -1)) : location.href === match;
  }
  const allowedPages = ${JSON.stringify(matches)};
  if (!isSettings && !allowedPages.some(matchesRoute)) return;

  // Keep settings, request callbacks and pairing code inside the userscript world.
  const settingsSender = 'https://cqa-settings.invalid/popup/';
  let listener;
  const changed = new Set();
  const sentFrom = {url: isSettings ? settingsSender : location.href, documentId: location.href};
  const chrome = {
    runtime: {
      getManifest: () => ({version: ${JSON.stringify(version)}}),
      getURL: route => route.startsWith('popup/') ? settingsSender + route.slice(6) : '',
      onMessage: {addListener: fn => { listener = fn; }},
      sendMessage(message, callback) {
        const response = new Promise((resolve, reject) => {
          try {
            const pending = listener(message, sentFrom, resolve);
            if (pending !== true) resolve(undefined);
          } catch (error) { reject(error); }
        });
        if (callback) response.then(callback, error => callback({error: error.message}));
        return response;
      }
    },
    storage: {
      local: {
        get: async key => {
          if (typeof key === 'string') return {[key]: GM_getValue(key)};
          if (Array.isArray(key)) {
            const out = {};
            for (const k of key) out[k] = GM_getValue(k);
            return out;
          }
          if (key && typeof key === 'object') {
            const out = {};
            for (const [k, defVal] of Object.entries(key)) {
              const v = GM_getValue(k);
              out[k] = v === undefined ? defVal : v;
            }
            return out;
          }
          return {};
        },
        set: async values => {
          const diff = {};
          for (const [key, value] of Object.entries(values || {})) {
            const oldValue = GM_getValue(key);
            GM_setValue(key, value);
            diff[key] = {oldValue, newValue: value};
          }
          if (Object.keys(diff).length) {
            for (const notify of changed) {
              try { notify(diff, 'local'); } catch {}
            }
          }
        }
      },
      onChanged: {addListener: fn => changed.add(fn)}
    },
    tabs: {
      async create({url}) {
        const target = url === settingsSender + 'popup.html' ? settingsUrl : url;
        if (target !== settingsUrl && target !== 'https://chatgpt.com/settings/usage') throw new Error('地址无效。');
        GM_openInTab(target, {active: true});
      }
    }
  };
  for (const watchedKey of ['xxt_answer_corrections_v1', 'xxt_ui_theme_v1', 'xxt_auto_import_review_v1', 'xxt_auto_import_homework_v1', 'xxt_exam_receipts_v1', 'xxt_exam_receipts_v2']) {
    GM_addValueChangeListener(watchedKey, (key, oldValue, newValue, remote) => {
      if (!remote) return;
      for (const notify of changed) {
        try { notify({[key]: {oldValue, newValue}}, 'local'); } catch {}
      }
    });
  }
  function privilegedFetch(url, options = {}) {
    const target = new URL(url);
    if (target.username || target.password || (target.protocol !== 'https:' && target.origin !== localOrigin)) {
      return Promise.reject(new Error('请求地址需使用 HTTPS，手机助手连接除外。'));
    }
    return new Promise((resolve, reject) => {
      const signal = options.signal;
      if (signal?.aborted) return reject(new DOMException('已停止', 'AbortError'));
      let request;
      const abort = () => { request?.abort(); finish(reject, new DOMException('已停止', 'AbortError')); };
      function finish(done, value) {
        signal?.removeEventListener('abort', abort);
        done(value);
      }
      signal?.addEventListener('abort', abort, {once:true});
      try {
        request = GM_xmlhttpRequest({
          method: options.method || 'GET', url: target.href, headers: options.headers,
          data: options.body, responseType: 'arraybuffer', anonymous: true, redirect: 'error',
          onload(result) {
            try {
              if (result.finalUrl && new URL(result.finalUrl).href !== target.href) throw new Error('请求发生跳转。');
              const headers = new Headers();
              for (const line of (result.responseHeaders || '').split(/\\r?\\n/)) {
                const colon = line.indexOf(':');
                if (colon > 0) headers.append(line.slice(0, colon).trim(), line.slice(colon + 1).trim());
              }
              const body = [204, 205, 304].includes(result.status) ? null : result.response;
              finish(resolve, new Response(body, {status: result.status, headers}));
            } catch (error) { finish(reject, error); }
          },
          onerror: () => finish(reject, new Error('网络连接失败或油猴未允许该地址。')),
          ontimeout: () => finish(reject, new Error('连接超时。')),
          onabort: () => finish(reject, new DOMException('已停止', 'AbortError'))
        });
      } catch (error) { finish(reject, error); }
    });
  }
  ${read('vision.js')}
  ${read('api-providers.js')}
  ${read('answer-corrections.js')}
  ((fetch) => {
    ${worker}
  })(privilegedFetch);
  if (isSettings) {
    document.body.setAttribute('data-xxt-theme', 'light');
    document.body.innerHTML = ${JSON.stringify(popup)};
    GM_addStyle(${JSON.stringify(readMobilePopup('popup.css'))});
    ${popupJs}
    return;
  }
  if (window.top === window.self) {
    GM_registerMenuCommand('学习通助手设置', () => GM_openInTab(settingsUrl, {active: true}));
  }
  ${main.map(entry => `if (${JSON.stringify(entry.matches)}.some(matchesRoute)) {
    GM_addElement('script', {textContent: ${JSON.stringify(entry.js.map(read).join('\n'))}})?.remove();
  }`).join('\n')}
  GM_addStyle(${JSON.stringify(read('content.css') + '\n' + fs.readFileSync(path.join(__dirname, 'mobile-float.css'), 'utf8'))});
  ${content.map(entry => `if (${JSON.stringify(entry.matches)}.some(matchesRoute)) {
    ${entry.js.filter(file => !['vision.js', 'api-providers.js', 'answer-corrections.js'].includes(file)).map(file => {
      if (file === 'content.js') {
        const source = addMobileSettingsButton(read(file));
        const desktopDrag = /^  function makeDraggable\(el, handle\) \{[\s\S]*?^  \}/m;
        if (!desktopDrag.test(source)) throw new Error('Failed to locate the float drag binding in content.js');
        return source.replace(desktopDrag, () => fs.readFileSync(path.join(__dirname, 'mobile-float.js'), 'utf8'));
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
const target = path.join(__dirname, 'chaoxing-edge.user.js');
fs.writeFileSync(target, out, 'utf8');
const asset = path.join(__dirname, '../android/app/src/main/assets/chaoxing-edge.user.js');
if (fs.existsSync(path.dirname(asset))) fs.copyFileSync(target, asset);
console.log('Generated userscript v' + version + ': ' + Buffer.byteLength(out, 'utf8') + ' bytes');
