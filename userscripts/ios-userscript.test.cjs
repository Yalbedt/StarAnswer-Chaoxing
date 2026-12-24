'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createRequire } = require('node:module');

const { JSDOM } = process.env.JSDOM_BASE
  ? createRequire(path.resolve(process.env.JSDOM_BASE, 'package.json'))('jsdom')
  : require('jsdom');

const scriptPath = path.join(__dirname, 'chaoxing-ios.user.js');
const scriptSource = fs.readFileSync(scriptPath, 'utf8');

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

function createDom(url, html) {
  const dom = new JSDOM(html, {
    url,
    runScripts: 'outside-only',
    pretendToBeVisual: true
  });
  const { window } = dom;
  // Provide Web Crypto, TextEncoder/Decoder, Response, Headers, AbortController/Signal, DOMException
  if (!window.crypto?.subtle) {
    Object.defineProperty(window, 'crypto', { value: globalThis.crypto, configurable: true });
  }
  if (!window.TextEncoder) window.TextEncoder = globalThis.TextEncoder;
  if (!window.TextDecoder) window.TextDecoder = globalThis.TextDecoder;
  if (!window.Response) window.Response = globalThis.Response;
  if (!window.Headers) window.Headers = globalThis.Headers;
  if (!window.AbortController) window.AbortController = globalThis.AbortController;
  if (!window.AbortSignal) window.AbortSignal = globalThis.AbortSignal;
  if (!window.DOMException) window.DOMException = globalThis.DOMException;
  if (!window.Option) {
    window.Option = function(text = '', value = '') {
      const opt = window.document.createElement('option');
      opt.textContent = text;
      opt.value = value;
      return opt;
    };
  }
  return dom;
}

async function runTests() {
  // 1. Metadata & isolation static assertions
  assert.match(scriptSource, /^\/\/ @name\s+星答 · 学习通助手（iOS Safari 独立版）/m);
  assert.match(scriptSource, /^\/\/ @version\s+1\.2\.40\.3$/m);
  assert.match(scriptSource, /^\/\/ @grant\s+GM\.registerMenuCommand$/m);
  assert.match(scriptSource, /^\/\/ @grant\s+GM_registerMenuCommand$/m);
  assert.match(scriptSource, /^\/\/ @desktop-base\s+1\.2\.40$/m);
  assert.match(scriptSource, /^\/\/ @match\s+https:\/\/i\.chaoxing\.com\/\*/m);
  assert.match(scriptSource, /^\/\/ @match\s+https:\/\/mooc1-api\.chaoxing\.com\/mooc-ans\/mooc2\/work\/dowork\*/m);
  assert.match(scriptSource, /^\/\/ @match\s+https:\/\/mooc1-api\.chaoxing\.com\/mooc-ans\/mooc2\/work\/view\*/m);
  assert.match(scriptSource, /^\/\/ @grant\s+GM\.getValue/m);
  assert.match(scriptSource, /^\/\/ @grant\s+GM\.xmlHttpRequest/m);
  assert.ok(!scriptSource.includes('127.0.0.1:17361'), 'iOS script must not depend on 127.0.0.1:17361');
  assert.ok(!scriptSource.includes('GM_openInTab'), 'iOS script must not depend on GM_openInTab');
  assert.ok(scriptSource.includes('1105863464'), 'iOS script must include QQ group 1105863464');
  console.log('[PASS] 1. Static metadata & zero-localhost checks');

  // 2. Portal page under iOS 16 Safari Userscripts (ONLY async GM.*, NO AbortSignal.any, NO GM_addElement)
  {
    const dom = createDom(
      'https://i.chaoxing.com/base',
      '<!doctype html><html><body><div id="portal-root">Chaoxing Portal</div></body></html>'
    );
    const { window } = dom;
    // Simulate iOS 16 Safari missing AbortSignal.any / AbortSignal.timeout
    window.AbortSignal = class MockAbortSignal extends globalThis.AbortSignal {};
    delete window.AbortSignal.any;
    delete window.AbortSignal.timeout;

    const store = new Map();
    const xhrCalls = [];
    const capturedShadows = [];
    const origAttachShadow = window.Element.prototype.attachShadow;
    window.Element.prototype.attachShadow = function(init) {
      const sr = origAttachShadow.call(this, init);
      capturedShadows.push({ host: this, mode: init.mode, shadow: sr });
      return sr;
    };

    window.GM = {
      getValue: async k => store.get(k),
      setValue: async (k, v) => { store.set(k, v); },
      xmlHttpRequest(opts) {
        xhrCalls.push({ method: opts.method, url: opts.url, headers: opts.headers, data: opts.data });
        if (opts.url.endsWith('/models')) {
          const payload = new TextEncoder().encode(JSON.stringify({ data: [{ id: 'deepseek-chat' }, { id: 'deepseek-reasoner' }] }));
          opts.onload({ status: 200, finalUrl: opts.url, responseHeaders: 'content-type: application/json\r\n', response: payload.buffer });
          return { abort() {} };
        }
        const reply = new TextEncoder().encode(JSON.stringify({
          choices: [{ finish_reason: 'stop', message: { content: '{"answer":"B"}' } }]
        }));
        opts.onload({ status: 200, finalUrl: opts.url, responseHeaders: 'content-type: application/json\r\n', response: reply.buffer });
        return { abort() {} };
      }
    };

    window.eval(scriptSource);
    await delay(80);

    const portalHost = window.document.querySelector('[data-xxt-ios-portal-launcher]');
    const settingsHost = window.document.querySelector('[data-xxt-ios-settings]');
    assert.ok(portalHost, 'Portal launcher pill should mount on i.chaoxing.com');
    assert.ok(settingsHost, 'Settings modal should auto-open on first portal visit');
    assert.equal(settingsHost.shadowRoot, null, 'Settings modal must use closed Shadow DOM');
    assert.equal(window.document.getElementById('xxt-float'), null, 'Exam float must not mount on portal homepage');
    assert.equal(typeof window.AbortSignal.any, 'function', 'AbortSignal.any should be polyfilled for iOS 16');
    assert.equal(typeof window.AbortSignal.timeout, 'function', 'AbortSignal.timeout should be polyfilled');

    const sr = capturedShadows.find(s => s.host === settingsHost).shadow;
    assert.equal(sr.querySelector('.ios-qq-num').textContent.trim(), '1105863464');

    const platform = sr.getElementById('apiPlatform');
    platform.value = 'deepseek';
    platform.dispatchEvent(new window.Event('change'));
    sr.getElementById('apiKey').value = 'sk-synthetic-ios-test-key-123456';

    sr.getElementById('loadApiModels').click();
    await delay(60);
    const loadedModels = [...sr.getElementById('modelPreset').options].map(o => o.value).filter(Boolean);
    assert.deepEqual(loadedModels, ['deepseek-chat', 'deepseek-reasoner']);

    sr.getElementById('modelInput').value = 'deepseek-chat';
    sr.getElementById('save').click();
    await delay(60);
    assert.match(sr.getElementById('status').textContent, /已保存/);

    sr.getElementById('testConnection').click();
    await delay(80);
    assert.match(sr.getElementById('status').textContent, /连接成功/);

    sr.querySelector('[data-theme-mode="paper"]').click();
    await delay(30);
    assert.equal(sr.querySelector('.ios-modal-surface').getAttribute('data-xxt-theme'), 'paper');
    assert.equal(store.get('xxt_ui_theme_v1'), 'paper');

    const originalSettings = JSON.stringify(store.get('settings'));
    const set = window.GM.setValue;
    for (const failure of ['throw','noop']) {
      window.GM.setValue = async (key,value) => {
        if (key !== 'settings') return set(key,value);
        if (failure === 'throw') throw Error('sensitive info ' + value.apiKey);
      };
      sr.getElementById('apiKey').value='sk-private-failure-'+failure;
      sr.getElementById('save').click();
      await delay(50);
      assert.match(sr.getElementById('status').textContent,/私有存储/);
      assert.doesNotMatch(sr.getElementById('status').textContent,/sk-private-failure/);
      assert.equal(window.localStorage.getItem('xxt_ios_gm_settings'),null);
      assert.equal(JSON.stringify(store.get('settings')),originalSettings);
    }
    window.GM.setValue = set;
    sr.getElementById('iosCloseSettings').click();
    await delay(30);
    assert.equal(sr.querySelector('.ios-backdrop').hidden, true);
    assert.equal(store.get('xxt_ios_guide_seen_v1'), true);
    assert.equal(store.get('settings').provider, 'api');
    assert.equal(store.get('settings').model, 'deepseek-chat');
    assert.equal(xhrCalls.length, 2);
    assert.ok(xhrCalls.every(c => c.headers?.Authorization === 'Bearer sk-synthetic-ios-test-key-123456'));

    dom.window.close();
    console.log('[PASS] 2. Portal page + iOS 16 Userscripts async GM.* + closed Shadow DOM settings + API test');
  }

  // 3. Homework/classroom page under Stay / Tampermonkey sync GM_* APIs — float mounts, settings opens in-page, solves & fills
  {
    const dom = createDom(
      'https://mooc1.chaoxing.com/mycourse/studentstudy?courseId=1',
      `<!doctype html><html><body>
        <div class="questionLi" id="question1">
          <h3 class="mark_name"><span class="colorShallow">(单选题)</span>1. 地球绕太阳公转一周大约需要多少天？</h3>
          <ul class="Zy_ulTop">
            <li><span class="num_option" data="A">A</span><a class="after">30天</a></li>
            <li><span class="num_option" data="B">B</span><a class="after">365天</a></li>
            <li><span class="num_option" data="C">C</span><a class="after">100天</a></li>
          </ul>
        </div>
      </body></html>`
    );
    const { window } = dom;
    window.document.querySelectorAll('ul.Zy_ulTop > li').forEach(el => {
      el.addEventListener('click', () => {
        window.document.querySelectorAll('.num_option').forEach(n => n.classList.remove('check_answer'));
        el.querySelector('.num_option').classList.add('check_answer');
      });
    });

    const store = new Map();
    store.set('settings', {
      provider: 'chatgpt', // Even if stale 'chatgpt' exists, iOS script coerces to 'api' cleanly
      apiPlatform: 'deepseek',
      apiProtocol: 'chat',
      apiKey: 'sk-synthetic-exam-key-999',
      model: 'deepseek-chat',
      baseUrl: 'https://api.deepseek.com/v1',
      apiMaxTokens: 1000,
      fastMode: true
    });
    const capturedShadows = [];
    const origAttachShadow = window.Element.prototype.attachShadow;
    window.Element.prototype.attachShadow = function(init) {
      const sr = origAttachShadow.call(this, init);
      capturedShadows.push({ host: this, shadow: sr });
      return sr;
    };

    let menuCount = 0;
    let apiCalls = 0;
    window.GM_getValue = k => store.get(k);
    window.GM_setValue = (k, v) => { store.set(k, v); };
    window.GM_addStyle = css => { const s = window.document.createElement('style'); s.textContent = css; window.document.head.appendChild(s); };
    window.GM_addElement = (tag, attrs) => { const el = window.document.createElement(tag); Object.assign(el, attrs); window.document.head.appendChild(el); return el; };
    window.GM_registerMenuCommand = () => { menuCount++; };
    window.GM_xmlhttpRequest = opts => {
      apiCalls++;
      const body = JSON.parse(opts.data);
      const content = JSON.stringify(body.messages || '');
      const ans = content.includes('365天') ? '{"answer":"B"}' : '{"answer":"A"}';
      const bytes = new TextEncoder().encode(JSON.stringify({
        choices: [{ finish_reason: 'stop', message: { content: ans } }]
      }));
      opts.onload({ status: 200, finalUrl: opts.url, responseHeaders: 'content-type: application/json\r\n', response: bytes.buffer });
      return { abort() {} };
    };

    window.eval(scriptSource);
    await delay(100);

    const floatEl = window.document.getElementById('xxt-float');
    assert.ok(floatEl, 'Floating panel should mount on Chaoxing question page');
    assert.equal(menuCount, 1);

    const settingsBtn = window.document.getElementById('xxt-mobile-settings');
    assert.ok(settingsBtn, 'Float header should have Settings button');
    settingsBtn.click();
    await delay(60);

    const settingsHost = window.document.querySelector('[data-xxt-ios-settings]');
    const settingsShadow = capturedShadows.find(s => s.host === settingsHost).shadow;
    assert.equal(settingsShadow.querySelector('.ios-backdrop').hidden, false);
    settingsShadow.getElementById('iosCloseSettings').click();

    const solveBtn = window.document.getElementById('xxt-float-oneclick');
    assert.ok(solveBtn, 'One-click solve button should exist');
    solveBtn.click();
    await delay(500);

    assert.equal(apiCalls, 1);
    assert.equal(window.document.querySelector('.num_option.check_answer')?.getAttribute('data'), 'B');
    dom.window.close();
    console.log('[PASS] 3. Question page + Stay/Tampermonkey GM_* + in-page settings + solve & autofill verified');
  }

  // 4. Image question direct HTTPS loading via GM_xmlhttpRequest (no 127.0.0.1 bridge needed)
  {
    const dom = createDom(
      'https://mooc1.chaoxing.com/exam-ans/mooc2/exam/preview?courseId=2',
      '<!doctype html><html><body></body></html>'
    );
    const { window } = dom;
    const pngBytes = Uint8Array.from(
      Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGP4z8AAAAMBAQDJ/pLvAAAAAElFTkSuQmCC', 'base64')
    );
    let imageFetched = '';
    const store = new Map();
    window.GM_getValue = k => store.get(k);
    window.GM_setValue = (k, v) => { store.set(k, v); };
    window.GM_addStyle = () => {};
    window.GM_xmlhttpRequest = opts => {
      imageFetched = opts.url;
      opts.onload({ status: 200, finalUrl: opts.url, responseHeaders: 'content-type: image/png\r\n', response: pngBytes.buffer.slice(0) });
      return { abort() {} };
    };

    window.eval(scriptSource);
    await delay(40);
    const loaded = await window.XxtVision.load(
      [{ label: '题干 图1', url: 'https://p.ananas.chaoxing.com/star4/' + 'a'.repeat(32) + '/origin.png' }],
      url => new Promise((resolve, reject) => window.GM_xmlhttpRequest({
        url,
        onload: r => resolve(new Response(r.response, { status: r.status, headers: { 'content-type': 'image/png' } })),
        onerror: reject
      }))
    );
    assert.equal(loaded.length, 1);
    assert.ok(loaded[0].dataUrl.startsWith('data:image/png;base64,'));
    assert.equal(loaded[0].digest.length, 64);
    assert.match(imageFetched, /^https:\/\/p\.ananas\.chaoxing\.com\/star4\//);
    dom.window.close();
    console.log('[PASS] 4. Direct Chaoxing original PNG image loading verified');
  }

  // 5. Security: non-HTTPS API URL is rejected on iOS
  {
    const dom = createDom(
      'https://i.chaoxing.com/base',
      '<!doctype html><html><body></body></html>'
    );
    const { window } = dom;
    const store = new Map();
    let xhrCalled = false;
    const capturedShadows = [];
    const origAttachShadow = window.Element.prototype.attachShadow;
    window.Element.prototype.attachShadow = function(init) {
      const sr = origAttachShadow.call(this, init);
      capturedShadows.push({ host: this, shadow: sr });
      return sr;
    };
    window.GM = {
      getValue: async k => store.get(k),
      setValue: async (k, v) => { store.set(k, v); },
      xmlHttpRequest: () => { xhrCalled = true; }
    };
    window.eval(scriptSource);
    await delay(60);
    const settingsHost = window.document.querySelector('[data-xxt-ios-settings]');
    const sr = capturedShadows.find(s => s.host === settingsHost).shadow;
    const platform = sr.getElementById('apiPlatform');
    platform.value = 'custom';
    platform.dispatchEvent(new window.Event('change'));
    sr.getElementById('baseUrl').value = 'http://127.0.0.1:17361/v1';
    sr.getElementById('apiKey').value = 'sk-insecure';
    sr.getElementById('modelInput').value = 'test-model';
    sr.getElementById('save').click();
    await delay(40);
    assert.equal(xhrCalled, false);
    assert.match(sr.getElementById('status').textContent, /HTTPS/i);
    dom.window.close();
    console.log('[PASS] 5. Security: non-HTTPS / localhost API URLs rejected');
  }

  // 6. Homework review page (/mooc-ans/mooc2/work/view): per-question button & separate auto-import key
  {
    const dom = createDom(
      'https://mooc1-api.chaoxing.com/mooc-ans/mooc2/work/view?courseId=10',
      `<!doctype html><html><body>
        <div class="questionLi" id="question101">
          <h3 class="mark_name">1. <span class="colorShallow">(单选题)</span><div class="qtContent">水的化学式是？</div></h3>
          <ul class="mark_letter colorDeep">
            <li>A. CO2</li>
            <li>B. H2O</li>
            <li>C. O2</li>
          </ul>
          <div class="mark_answer">
            <div class="mark_key clearfix">
              <span class="colorDeep marginRight40 fl"><i class="fontWeight">我的答案：</i><span class="stuAnswerContent">A</span></span>
              <span class="colorGreen marginRight40 fl"><i class="fontWeight">正确答案：</i><span class="rightAnswerContent">B</span></span>
            </div>
          </div>
        </div>
      </body></html>`
    );
    const { window } = dom;
    const store = new Map([
      ['xxt_auto_import_review_v1', true],
      ['settings', {
        provider: 'api',
        apiPlatform: 'deepseek',
        apiProtocol: 'chat',
        apiKey: 'sk-synthetic-review-key',
        model: 'deepseek-chat',
        baseUrl: 'https://api.deepseek.com/v1'
      }]
    ]);
    const watchedKeys = new Set();
    window.GM_getValue = k => store.get(k);
    window.GM_setValue = (k, v) => { store.set(k, v); };
    window.GM_addValueChangeListener = k => { watchedKeys.add(k); };
    window.GM_addStyle = () => {};
    window.GM_registerMenuCommand = () => {};
    window.GM_xmlhttpRequest = () => { throw new Error('Review page should not call remote API'); };

    window.eval(scriptSource);
    await delay(100);

    assert.ok(watchedKeys.has('xxt_auto_import_homework_v1'), 'iOS script should watch xxt_auto_import_homework_v1');
    const hwBtn = window.document.querySelector('#question101 button.xxt-homework-correct');
    assert.ok(hwBtn, 'Homework review page should mount per-question 纠正答案 button');
    assert.equal(window.document.getElementById('xxt-review-auto').checked, false, 'Homework auto-import must stay independent from exam auto-import');
    hwBtn.click();
    await delay(40);
    assert.equal(window.document.getElementById('xxt-correction-review').hidden, false);
    window.document.getElementById('xxt-review-import').click();
    await delay(80);
    const savedRecords = store.get('xxt_answer_corrections_v1') || [];
    assert.equal(savedRecords.length, 1);
    assert.deepEqual([...savedRecords[0].value.texts], ['H2O']);
    dom.window.close();
    console.log('[PASS] 6. Homework review page (/work/view) per-question button & isolated auto-import verified');
  }

  // 7. Homework dowork page on mooc1-api: ordinary solve ignores hidden grade marks; explicit redo uses visible published choice
  {
    const dom = createDom(
      'https://mooc1-api.chaoxing.com/mooc-ans/mooc2/work/dowork?courseId=10',
      `<!doctype html><html><body>
        <a id="answerSheet201" class="active">1</a>
        <a id="answerSheet202">2</a>
        <div class="questionLi" id="question201">
          <h3 class="mark_name">1. <span class="colorShallow">(单选题)</span>太阳从哪边升起？</h3>
          <div class="answerBg"><span class="num_option check_answer" data="A">A</span><div class="answer_p">西边</div></div>
          <div class="answerBg"><span class="num_option" data="B">B</span><div class="answer_p">东边</div></div>
          <div class="mark_answer">
            <span class="marking_cuo"></span>
            <div class="mark_key"><span><i>正确答案：</i>B</span></div>
          </div>
        </div>
        <div class="questionLi" id="question202">
          <h3 class="mark_name">2. <span class="colorShallow">(单选题)</span>1 + 1 等于几？</h3>
          <div class="answerBg"><span class="num_option" data="A">A</span><div class="answer_p">1</div></div>
          <div class="answerBg"><span class="num_option" data="B">B</span><div class="answer_p">2</div></div>
          <div class="mark_answer" style="display:none"><span class="marking_dui"></span></div>
        </div>
      </body></html>`
    );
    const { window } = dom;
    for (const qId of ['201', '202']) {
      const qEl = window.document.getElementById('question' + qId);
      const card = window.document.getElementById('answerSheet' + qId);
      qEl.querySelectorAll('.answerBg').forEach(opt => {
        opt.addEventListener('click', () => {
          qEl.querySelectorAll('.num_option').forEach(n => n.classList.remove('check_answer'));
          opt.querySelector('.num_option').classList.add('check_answer');
          card.classList.add('active');
        });
      });
    }

    const store = new Map([
      ['settings', {
        provider: 'api',
        apiPlatform: 'deepseek',
        apiProtocol: 'chat',
        apiKey: 'sk-synthetic-redo-key',
        model: 'deepseek-chat',
        baseUrl: 'https://api.deepseek.com/v1',
        fastMode: true
      }]
    ]);
    let apiCalls = 0;
    window.GM_getValue = k => store.get(k);
    window.GM_setValue = (k, v) => { store.set(k, v); };
    window.GM_addStyle = () => {};
    window.GM_addElement = (tag, attrs) => { const el = window.document.createElement(tag); Object.assign(el, attrs); window.document.head.appendChild(el); return el; };
    window.GM_registerMenuCommand = () => {};
    window.GM_xmlhttpRequest = opts => {
      apiCalls++;
      const bytes = new TextEncoder().encode(JSON.stringify({
        choices: [{ finish_reason: 'stop', message: { content: '{"answer":"B"}' } }]
      }));
      opts.onload({ status: 200, finalUrl: opts.url, responseHeaders: 'content-type: application/json\r\n', response: bytes.buffer });
      return { abort() {} };
    };

    window.eval(scriptSource);
    await delay(100);

    const redoBtn = window.document.getElementById('xxt-float-redo');
    assert.ok(redoBtn && !redoBtn.hidden, 'Redo button should show for visible wrong question');
    assert.equal(redoBtn.textContent, '重做错题（1）');

    // Explicit redo fixes Q1 from published choice B without touching Q2 or calling API
    redoBtn.click();
    await delay(300);
    assert.equal(apiCalls, 0, 'Explicit redo with published choice should not call remote API');
    assert.equal(window.document.querySelector('#question201 .num_option.check_answer')?.getAttribute('data'), 'B');
    assert.equal(window.document.querySelector('#question202 .num_option.check_answer'), null);

    // Ordinary one-click ignores hidden marking_dui on Q2 and fills Q2 via API
    window.document.getElementById('xxt-float-oneclick').click();
    await delay(400);
    assert.equal(apiCalls, 1, 'Ordinary one-click must solve Q2 despite hidden marking_dui');
    assert.equal(window.document.querySelector('#question202 .num_option.check_answer')?.getAttribute('data'), 'B');
    dom.window.close();
    console.log('[PASS] 7. Homework redo & ordinary one-click separation on mooc1-api verified');
  }

  // Menu support varies by manager. Check the entry point, not only its metadata.
  for (const mode of ['modern','legacy','both','legacy-throws','legacy-rejects','unsupported','unmatched']) {
    const dom = createDom(mode==='unmatched' ? 'https://example.invalid/' : 'https://i.chaoxing.com/base',
      '<!doctype html><html><body></body></html>');
    const {window} = dom;
    const {document} = window;
    const registered = [];
    const shadows = new Map();
    const attach = window.Element.prototype.attachShadow;
    window.Element.prototype.attachShadow = function(init) {
      const shadow = attach.call(this,init);
      shadows.set(this,shadow);
      return shadow;
    };
    window.GM = {getValue:async key=>key==='xxt_ios_guide_seen_v1' ? true : undefined};
    if (!['legacy','unsupported'].includes(mode)) {
      window.GM.registerMenuCommand = async function(label,open) {
        assert.equal(this,window.GM);
        registered.push({label,open});
      };
    }
    if (mode==='legacy' || mode==='both') window.GM_registerMenuCommand=(label,open)=>registered.push({label,open});
    if (mode==='legacy-throws') window.GM_registerMenuCommand=()=>{throw Error('unsupported');};
    if (mode==='legacy-rejects') window.GM_registerMenuCommand=async()=>{throw Error('unsupported');};
    try {
      window.eval(scriptSource);
      await delay(25);
      const portal = document.querySelector('[data-xxt-ios-portal-launcher]');
      assert.equal(document.querySelector('[data-xxt-ios-settings]'),null,mode);
      if (mode==='unmatched') {
        assert.equal(registered.length,0);
        assert.equal(portal,null);
        continue;
      }
      assert.ok(portal,mode);
      if (mode==='unsupported') {
        assert.equal(registered.length,0);
        shadows.get(portal).querySelector('button').click();
      } else {
        assert.equal(registered.length,1,mode);
        assert.equal(registered[0].label,'星答 iOS 设置与使用说明');
        registered[0].open();
      }
      await delay(20);
      const host = document.querySelector('[data-xxt-ios-settings]');
      assert.ok(host,mode);
      assert.equal(shadows.get(host).querySelector('.ios-backdrop').hidden,false);
      assert.equal(document.querySelectorAll('[data-xxt-ios-settings]').length,1);
    } finally {window.close();}
  }
  console.log('[PASS] 8. Menu registration, manager fallbacks and supported domains');

  // Exercise the generated iOS code through the actual settings controls.
  {
    const dom = createDom('https://i.chaoxing.com/base','<html><body></body></html>');
    const {window:w} = dom;
    const attach=w.Element.prototype.attachShadow;
    let ui;
    w.Element.prototype.attachShadow=function(init){
      const sr=attach.call(this,init);
      if(this.hasAttribute('data-xxt-ios-settings'))ui=sr;
      return sr;
    };
    const fake='synthetic-list-only';
    const payload={models:[
      {name:'models/gemini-test',supportedGenerationMethods:['generateContent']},
      {name:'models/vector',supportedGenerationMethods:['embedContent']},
      {name:'models/gemini-test'}
    ]};
    let send, aborts=0;
    const calls=[];
    w.GM_getValue=()=>undefined;
    w.GM_setValue=()=>{};
    w.GM_xmlhttpRequest=opts=>{calls.push(opts);return send(opts);};
    const timer=w.setTimeout.bind(w);
    w.setTimeout=(fn,ms,...args)=>timer(fn,ms===15000?80:ms,...args);
    try {
      w.eval(scriptSource);
      await delay(55);
      const el=id=>ui.getElementById(id);
      const platform=id=>{el('apiPlatform').value=id;el('apiPlatform').dispatchEvent(new w.Event('change'));};
      platform('gemini');
      el('apiKey').value=fake;
      const click=async handler=>{send=handler;el('loadApiModels').click();await delay(35);};
      const ids=()=>Array.from(el('modelPreset').options,o=>o.value).filter(Boolean);
      await click(async opts=>({status:200,finalUrl:opts.url,response:payload}));
      assert.deepEqual(ids(),['gemini-test'],'a promise with no onload callback must complete');
      assert.equal(el('loadApiModels').disabled,false);
      assert.equal(calls[0].headers['x-goog-api-key'],fake);
      assert.equal(calls[0].url,'https://generativelanguage.googleapis.com/v1beta/models?pageSize=100');
      assert.equal(calls[0].method,'GET');
      assert.equal(calls[0].responseType,'text');
      assert.ok(!Object.hasOwn(calls[0],'data'));
      assert.match(el('iosModelsStatus').textContent,/1 个模型/);
      await click(opts=>opts.onload({status:200,responseText:JSON.stringify(payload),response:{},responseHeaders:{'Content-Type':'application/json'}}));
      assert.deepEqual(ids(),['gemini-test']);
      assert.match(el('iosModelsStatus').textContent,/1 个模型/);
      await click(opts=>{opts.onload({status:200,response:JSON.stringify(payload)});return Promise.reject(Error(fake));});
      assert.match(el('iosModelsStatus').textContent,/1 个模型/);
      await click(async()=>({status:403,response:{error:{message:fake}}}));
      assert.match(el('iosModelsStatus').textContent,/403/);
      assert.ok(!el('iosModelsStatus').textContent.includes(fake));
      await click(async()=>({status:400,response:{error:{message:'User location is not supported for the API use.'}}}));
      assert.match(el('iosModelsStatus').textContent,/地区/);
      await click(async()=>({status:200,response:'<html>error</html>'}));
      assert.match(el('iosModelsStatus').textContent,/JSON/);
      await click(async()=>{throw Error(fake);});
      assert.match(el('iosModelsStatus').textContent,/权限/);
      assert.ok(!el('iosModelsStatus').textContent.includes(fake));
      await click(opts=>opts.onload({status:200,response:payload,finalUrl:'https://example.invalid/foo'}));
      assert.match(el('iosModelsStatus').textContent,/跳转/);
      await click(()=>({abort(){aborts++;}}));
      await delay(100);
      assert.match(el('iosModelsStatus').textContent,/超时/);
      assert.equal(el('loadApiModels').disabled,false);
      assert.equal(aborts,1);
      const late=calls.at(-1);
      await click(opts=>opts.onload({status:200,response:{models:[{name:'models/fresh'}]}}));
      late.onload({status:200,response:payload});
      await delay(10);
      assert.deepEqual(ids(),['fresh']);
      await click(()=>({abort(){aborts++;}}));
      const old=calls.at(-1);
      platform('deepseek');
      old.onload({status:200,response:payload});
      await delay(15);
      assert.ok(!ids().includes('gemini-test'));
      assert.equal(el('loadApiModels').disabled,false);
      assert.equal(aborts,2);
    } finally { w.close(); }
    console.log('[PASS] 9. Stay + Gemini list, timeout, redaction and stale results');
  }
  console.log('\nALL iOS SAFARI USERSCRIPT TESTS PASSED (9/9)!');
  process.exit(0);
}

runTests().catch(error => {
  console.error(error);
  process.exit(1);
});
