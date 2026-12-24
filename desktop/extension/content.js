// content.js - 注入学习通作业页面，提取题目 + 浮窗显示答案

(function () {
  'use strict';

  const PLUGIN_VERSION = (globalThis.chrome?.runtime?.getManifest?.()?.version || '1.2.40') + '-local';

  // 四套界面主题：auto（跟随系统）/ light（浅色毛玻璃）/ paper（暖纸护眼）/ dark（石墨暗夜）
  const UI_THEME_KEY = 'xxt_ui_theme_v1';
  const UI_THEME_ORDER = ['auto', 'light', 'paper', 'dark'];
  const UI_THEME_META = {
    auto:  { icon: '◐', label: '跟随系统' },
    light: { icon: '☀', label: '浅色' },
    paper: { icon: '✿', label: '暖纸' },
    dark:  { icon: '☾', label: '暗夜' }
  };
  let uiThemeMode = 'auto';
  const uiDarkQuery = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  const resolveUiTheme = mode => mode === 'auto' ? (uiDarkQuery?.matches ? 'dark' : 'light') : (UI_THEME_META[mode] ? mode : 'light');
  function applyUiTheme() {
    const resolved = resolveUiTheme(uiThemeMode);
    for (const id of ['xxt-float', 'xxt-answer-panel']) {
      const el = document.getElementById(id);
      if (el) el.setAttribute('data-xxt-theme', resolved);
    }
    const btn = document.getElementById('xxt-float-theme');
    if (btn) {
      const meta = UI_THEME_META[uiThemeMode] || UI_THEME_META.auto;
      btn.textContent = `${meta.icon} ${meta.label}`;
      btn.title = `切换配色（当前：${meta.label}）`;
    }
  }
  function saveUiTheme(mode) {
    uiThemeMode = UI_THEME_META[mode] ? mode : 'auto';
    applyUiTheme();
    try { localStorage.setItem(UI_THEME_KEY, uiThemeMode); } catch {}
    try { globalThis.chrome?.storage?.local?.set?.({ [UI_THEME_KEY]: uiThemeMode }); } catch {}
  }
  function initUiTheme() {
    try {
      const cached = localStorage.getItem(UI_THEME_KEY);
      if (cached && UI_THEME_META[cached]) uiThemeMode = cached;
    } catch {}
    applyUiTheme();
    try {
      const res = globalThis.chrome?.storage?.local?.get?.(UI_THEME_KEY);
      if (res && typeof res.then === 'function') {
        res.then(data => {
          const saved = data?.[UI_THEME_KEY];
          if (saved && UI_THEME_META[saved] && saved !== uiThemeMode) { uiThemeMode = saved; applyUiTheme(); }
        }).catch(() => {});
      }
    } catch {}
    uiDarkQuery?.addEventListener?.('change', () => { if (uiThemeMode === 'auto') applyUiTheme(); });
    globalThis.chrome?.storage?.onChanged?.addListener?.((changes, area) => {
      if (area === 'local' && changes[UI_THEME_KEY]) {
        const next = changes[UI_THEME_KEY].newValue;
        if (UI_THEME_META[next]) { uiThemeMode = next; applyUiTheme(); }
      }
    });
  }

  // 防止重复注入
  if (window.__xxtSearcherLoaded) return;
  window.__xxtSearcherLoaded = true;

  let isSearching = false;
  let activeFlow = false;
  let wasStopped = false;
  let lastFlowError = '';
  let pendingTargets = [], pendingCursor = 0;
  const selectionPlans = new WeakMap();
  let flowStats = null;
  const pendingFlowWaits = new Set();
  let requestSequence = 0;
  let pageAdapter = null;
  let currentIndex = 0;
  let totalCount = 0;
  // 记录每题结果
  const questionResults = new Map();

  // 前端答案缓存（localStorage 持久化）
  // Keep legacy answers untouched; their letter mapping cannot be verified.
  const CACHE_KEY = 'xxt_answer_cache_v2';

  // Compare the raw value on each read so another tab's changes are visible.
  let lastCacheText, lastCache, cacheRevision=0;
  window.addEventListener('storage',event=>{
    if (event.key===CACHE_KEY || event.key===null) cacheRevision++;
  });
  function readCache() {
    try {
      const raw=localStorage.getItem(CACHE_KEY) || '{}';
      if (raw!==lastCacheText) {
        lastCache=JSON.parse(raw) || {};
        lastCacheText=raw;
      }
      return lastCache;
    } catch { return {}; }
  }
  function loadCache() { return {...readCache()}; }

  // 启动时清理格式不合法的旧缓存（单选题缓存了长文本等）
  function cleanupBadCache() {
    const cache = loadCache();
    let cleaned = 0;
    for (const [title, answer] of Object.entries(cache)) {
      if (!answer || typeof answer !== 'string') {
        delete cache[title];
        cleaned++;
        continue;
      }
      // v2 缓存键包含题型，简答题允许完整长文本。
      try {
        const cacheType = JSON.parse(title)[0];
        if (/填空|简答|论述|问答/.test(cacheType || '')) continue;
      } catch (e) { /* 旧键继续按原规则处理。 */ }
      // 单选题缓存了多个字母以外的内容
      if (/^[A-Z]$/.test(answer)) continue; // 合法
      if (/^[A-Z]{2,6}$/.test(answer) && new Set(answer).size === answer.length) continue; // 多选合法
      if (answer === '对' || answer === '错') continue; // 判断合法
      if (answer.includes('|') && answer.split('|').every(s => s.trim().length > 0)) continue; // 填空合法
      // 单个文字答案也算合法（填空题单空）
      if (answer.length <= 20 && !answer.includes('，') && !answer.includes('。') && !answer.includes('、')) continue;
      // 不合法，清理
      delete cache[title];
      cleaned++;
    }
    if (cleaned > 0) {
      saveCache(cache);
      console.log(`[XXT] 清理了 ${cleaned} 条格式不合法的缓存`);
    }
  }

  function saveCache(cache) {
    const raw=JSON.stringify(cache);
    try { localStorage.setItem(CACHE_KEY, raw); }
    catch (error) {
      if (!['QuotaExceededError','SecurityError'].includes(error?.name)) throw error;
      if (!flowStats?.cacheWarning) log('普通答案缓存未保存，请检查浏览器存储空间或权限。本轮仍可使用已核对的答案。');
      if (flowStats) flowStats.cacheWarning = true;
      return false;
    }
    lastCacheText=raw;
    lastCache=cache;
    cacheRevision++;
  }

  const corrections = globalThis.XxtAnswerCorrections;
  let correctionRecords = [], correctionScope = '', correctionBusy = false;
  let activeCacheNamespace = '';
  function getCorrection(question) {
    return corrections?.resolve(correctionRecords,question,correctionScope) || null;
  }
  function synchronizeCorrectionCache() {
    if(!corrections || !correctionScope || !correctionRecords.length) return;
    const result=corrections.reconcileCache(readCache(),correctionRecords,correctionScope,activeCacheNamespace);
    if(result.changed) saveCache(result.cache);
  }
  function clearRelatedCache(question) {
    clearCorrectionKeys(new Set([corrections.key(question,correctionScope)]));
  }
  function clearCorrectionKeys(keys) {
    if (!keys.size) return;
    const cache=loadCache();
    for(const key of Object.keys(cache)) {
      try {
        const [type,title,options,blankCount,namespace='',imageKey='']=JSON.parse(key);
        const sameScope=corrections.matchesCacheScope(namespace,correctionScope);
        if(sameScope && keys.has(corrections.key({type,title,options,blankCount,imageKey},correctionScope))) delete cache[key];
      } catch { /* unrelated legacy cache */ }
    }
    saveCache(cache);
  }
  globalThis.chrome?.storage?.onChanged?.addListener((changes,area)=>{
    if(area==='local' && corrections && changes[corrections.STORAGE_KEY]) {
      const next=corrections.withApiScope(changes[corrections.STORAGE_KEY].newValue || [],correctionScope).filter(r=>r && r.scope===correctionScope);
      const remainingKeys = new Set(next.map(corrections.recordKey));
      const removed=new Set(correctionRecords.map(corrections.recordKey).filter(k=>!remainingKeys.has(k)));
      clearCorrectionKeys(removed);
      correctionRecords=corrections.indexed(next);
      synchronizeCorrectionCache();
    }
  });
  function selectCacheNamespace(settings) {
    if (corrections) { correctionScope=corrections.scope(settings); correctionRecords=corrections.indexed(settings.correctionRecords); }
    activeCacheNamespace = globalThis.XxtApiProviders ? globalThis.XxtApiProviders.cacheNamespace(settings) : (settings.provider === 'chatgpt'
      ? `chatgpt:${settings.chatgptAccountId || ''}:${settings.chatgptModel || ''}` : '');
    synchronizeCorrectionCache();
  }

  function getQuestionDelay(settings) {
    const delay = Number(settings.delay) > 0 ? Number(settings.delay) : 800;
    return settings.fastMode === false ? delay : Math.min(delay, 300);
  }

  function normalizeQuestionType(type) {
    return String(type || '').match(/单选题|多选题|判断题|填空题|简答题|论述题|问答题/)?.[0] || String(type || '').trim();
  }

  function cleanQuestionTitle(text) {
    return String(text || '').replace(/^\s*\d+\s*[.．、](?!\d)\s*/, '')
      .replace(/^\s*[\[【(（]?\s*(单选题|多选题|判断题|填空题|简答题|论述题|问答题)(?:\s*[,，]\s*\d+(?:\.\d+)?\s*(?:分|points?))?\s*[\]】)）]?\s*/i, '')
      .replace(/^\s*\d+\s*[.．、](?!\d)\s*/, '')
      .replace(/\s+/g, ' ').trim();
  }

  function questionCacheKey(question) {
    const normalize = value => String(value ?? '').replace(/\s+/g, ' ').trim();
    const parts = [normalize(question.type), normalize(question.title),
      (question.options || []).map(normalize), question.blankCount || 0];
    if (activeCacheNamespace || question.imageKey) parts.push(activeCacheNamespace);
    if(question.imageKey) parts.push(question.imageKey);
    return JSON.stringify(parts);
  }

  function isUsableAnswer(question, answer) {
    if (typeof answer !== 'string' || !answer.trim()) return false;
    if (/填空/.test(question.type)) return !!blankParts(answer,question.blankCount);
    if (/单选|多选/.test(question.type)) {
      const labels = (question.options || []).map((o,i)=>String(o).match(/^\s*([A-Z])[.、．:：\s]/)?.[1] || String.fromCharCode(65+i));
      if (!validLetters(answer,question.type,labels)) return false;
    }
    return !/简答|论述|问答/.test(question.type || '') || /[\p{L}\p{N}]/u.test(answer);
  }

  function getCacheResult(question, cache) {
    const fixed = corrections?.lookup(correctionRecords, question, correctionScope);
    if (fixed?.error) return null;
    if (fixed) return fixed;
    const answer = (cache || readCache())[questionCacheKey(question)];
    return isUsableAnswer(question, answer) ? {answer} : null;
  }

  function getCacheAnswer(question, cache) {
    return getCacheResult(question, cache)?.answer || null;
  }

  function logCacheHit(index, hit) {
    const source = {platform:'平台公布答案', graded:'平台得分核实', eliminated:'扣分记录排除后唯一答案', manual:'人工纠正'}[hit.correctionSource] || '普通缓存';
    log(`[第${index}题] ✅ 答案: ${hit.answer} [${source}]`);
  }

  function setCacheAnswer(question, answer, batchCache) {
    const correction=corrections?.lookup(correctionRecords,question,correctionScope);
    if(correction?.error) return;
    answer=correction?.answer || answer;
    if (!isUsableAnswer(question, answer)) return;
    const cache = batchCache || loadCache();
    cache[questionCacheKey(question)] = answer;
    if (!batchCache) saveCache(cache);
  }

  // ==================== 通信工具 ====================

  function flowWait(promise, onCancel, timeout = 90000, timeoutMessage = '页面识别等待超时，请重新开始。') {
    const owned = activeFlow;
    if (owned && !isSearching) return Promise.reject(new Error('已停止'));
    return new Promise((resolve, reject) => {
      let settled = false;
      const finish = (fn, value) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        pendingFlowWaits.delete(cancel);
        fn(value);
      };
      const cancel = () => {
        finish(reject, new Error('已停止'));
        onCancel?.();
      };
      const timer = setTimeout(() => {
        finish(reject, new Error(timeoutMessage));
        try { onCancel?.(); } catch { /* A closed background must not keep the UI locked. */ }
      }, timeout);
      if (owned) pendingFlowWaits.add(cancel);
      Promise.resolve(promise).then(value => finish(resolve, value), error => finish(reject, error));
    });
  }

  function sendToBackground(action, data = {}) {
    const requestId = /^(solve|solveBatch|prepareImages)$/.test(action)
      ? `${Date.now()}-${++requestSequence}-${Math.random().toString(36).slice(2)}` : undefined;
    const promise = new Promise((resolve, reject) => {
      chrome.runtime.sendMessage({ action, ...data, ...(requestId ? {requestId} : {}) }, (response) => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
          return;
        }
        try {
        if(action==='solve') response=getCorrection(data) || response;
        if(action==='solveBatch' && Array.isArray(response?.results)) response={...response,results:response.results.map(result=>{
          const q=data.questions.find(q=>q.id===result.id), fixed=q && getCorrection(q);
          return fixed ? {id:result.id,...fixed} : result;
        })};
        resolve(response);
        } catch(error) { reject(error); }
      });
    });
    const result = flowWait(promise, requestId ? () => {
      try {
        chrome.runtime.sendMessage({action: 'cancelSolve', requestId}, () => { void chrome.runtime.lastError; });
      } catch { /* 页面重载后后台通道可能已关闭。 */ }
    } : null, /^(solve|solveBatch)$/.test(action) ? 360000 : action === 'prepareImages' ? 120000 : 15000,
    action === 'getSettings' ? '读取设置超时，请重新加载扩展后重试。' : '后台请求超时，本轮已结束，可重新开始。');
    const stats=flowStats;
    if (!stats || !requestId) return result;
    const start=performance.now();
    const kind=action==='prepareImages'?'images':'requests';
    if (kind==='requests') stats.calls++;
    return result.finally(()=>{stats[kind]+=performance.now()-start;});
  }

  // 仅对暂时性故障重试；额度、登录和权限错误需要用户处理。
  function isTemporarySolveError(error) {
    const text = String(error || '');
    if (/额度|用量|登录|授权|权限|未启动|未配置|未选模型|不在.*可用|usage_limit|usage_unavailable|insufficient_quota|invalid_grant|access_denied|HTTP\s*40[13]/i.test(text)) return false;
    return /server_is_overloaded|overload|server_error|internal_server_error|rate_limit|服务繁忙|服务器繁忙|超时|timeout|timed out|network|failed to fetch|fetch failed|网络|stream_interrupted|响应流|未完整结束|生成未完成|HTTP\s*(429|5\d\d)/i.test(text);
  }

  function canRepairSolveError(error) {
    return isTemporarySolveError(error) || /答案.*(?:为空|格式无效|分隔符)|返回答案.*空/.test(String(error || ''));
  }

  async function solveWithRetry(question, index, maxRetries = 2, tryAlternative = false) {
    for (let attempt = 0; attempt <= maxRetries && isSearching; attempt++) {
      let result;
      try {
        verifyImageQuestion(question);
        result = await sendToBackground('solve', {
          title: question.title, options: question.options || [],
          type: question.type || '', blankCount: question.blankCount || 0, imageKey:question.imageKey || '', vision:question.vision || [],
          ...(tryAlternative ? {tryAlternative:true} : {})
        });
      } catch (error) { result = {error: error.message || '题目请求失败'}; }
      if (!isSearching) return {cancelled: true};
      result = result || {error: '返回答案为空，请重新搜题'};
      if (!result.error && !isUsableAnswer(question, result.answer)) result.error = '返回答案为空或只有分隔符，请重新搜题';
      if (!result.error) return result;
      if (result.retryExhausted) return {...result,repairable:false};
      result.repairable = canRepairSolveError(result.error);
      if (!isTemporarySolveError(result.error) || attempt === maxRetries) return result;
      const wait = [5000, 15000][attempt];
      log(`[第${index}题] ⏳ 请求暂时失败：${result.error} 等待 ${wait / 1000} 秒后重试（${attempt + 1}/${maxRetries}）`);
      await abortableDelay(wait);
    }
    return {cancelled: true};
  }

  // 每次流程末尾只补查一轮；按当前页面判断，保护运行期间新填入的答案。
  async function repairUnanswered(items, {fill = false, delay = 800} = {}) {
    const remaining = [];
    let repaired = 0;
    log(fill ? '─── 最后检查：补查并补填漏题 ───' : '─── 最后检查：补查无答案题目 ───');
    for (let i = 0; i < items.length && isSearching; i++) {
      const item = items[i];
      const q = {index: item.index || i + 1, element: item.element || item.el,
        signature:item.signature, title: item.title ?? item.ocrTitle, options: item.options || item.ocrOpts || [],
        type: item.type || item.questionType || '', blankCount: item.blankCount || 0, imageKey:item.imageKey,vision:item.vision,imageSignature:item.imageSignature};
      if (item.unreadable || !stillCurrent(q)) {
        remaining.push(q.index);
        log('[第'+q.index+'题] 题干、原图或选项已变化，请重新识题。');
        questionResults.set(q.index, {status:'fail',answer:null});
        continue;
      }
      const existing = getAnswerState(q.element, q.type);
      if (existing.protected) {
        remaining.push(q.index);
        if (fill) questionResults.set(q.index,{status:'fail',answer:null});
        log(`[第${q.index}题] ${existing.reason}`);
        continue;
      }
      if (existing.answered) {
        if (fill && item.fillFailed && /填空|简答|论述|问答/.test(q.type)) {
          remaining.push(q.index);
          questionResults.set(q.index,{status:'fail',answer:item.answer});
          continue;
        }
        if (fill && item.fillAttempted && pageAdapter?.kind==='homework' && /单选|多选/.test(q.type)) {
          const id=q.element.id.match(/^question(\d+)$/)?.[1];
          const card=id && document.getElementById('answerSheet'+id);
          const letters=String(item.answer||'').toUpperCase().replace(/[,，、\s]/g,'');
          if (!matchesChoice(choiceControls(q),[...letters]) || (card && !card.classList.contains('active'))) {
            remaining.push(q.index);
            questionResults.set(q.index,{status:'fail',answer:item.answer});
            log('[第'+q.index+'题] 选中项或答题卡与预期不符，需人工核对。');
          }
        }
        continue;
      }
      if(hasImageQuestion(q.element)&&!q.imageKey){remaining.push(q.index);questionResults.set(q.index,{status:'fail',answer:null});log(`[第${q.index}题] 原图未就绪，保留为待处理；不会用文字 OCR 猜测公式。`);continue;}
      if (!fill && questionResults.get(q.index)?.status === 'success') continue;
      if (!isSearching) break;
      if (!q.title || (/单选|多选|判断/.test(q.type) && q.options.length < 2)) {
        log(`[第${q.index}题] 🔄 补查题干和选项识别`);
        try {
          const titleEl = questionHeading(q.element);
          if (!q.title && titleEl) {
            q.title = await readQuestionHeading(titleEl);
          }
          if (/单选|多选|判断/.test(q.type) && q.options.length < 2) q.options = await recognizeQuestionOptions(q.element);
        } catch { /* 识别失败保留题号，不能猜测题干或选项。 */ }
      }
      if (!isSearching) break;
      if (!q.title || (/单选|多选|判断/.test(q.type) && q.options.length < 2)) {
        remaining.push(q.index);
        questionResults.set(q.index, {status: 'fail', answer: null});
        log(`[第${q.index}题] ⚠ 识别仍不完整，需要手动检查`);
        continue;
      }
      if (q.type.includes('填空') && !q.blankCount) q.blankCount = countBlanks(q.element,q.title);
      const correction=corrections?.lookup(correctionRecords,q,correctionScope);
      if(correction?.error) {remaining.push(q.index);log(`[第${q.index}题] ${correction.error}`);continue;}
      let answer = correction?.answer || item.answer || getCacheAnswer(q);
      if (!answer && item.retryAllowed !== false) {
        await abortableDelay(Math.max(1000, delay));
        if (!isSearching) break;
        // 等待期间用户可能已自行作答。
        if (shouldSkipQuestion(q.element, q.type)) continue;
        log(`[第${q.index}题] 🔄 补查答案（仅一轮）`);
        const result = await solveWithRetry(q, q.index, 0);
        if (!isSearching || result.cancelled) break;
        if (!stillCurrent(q)) { remaining.push(q.index); continue; }
        if (result.error) log(`[第${q.index}题] ⚠ 补查失败：${result.error}`);
        else {
          answer = result.answer;
          item.answer = answer;
          setCacheAnswer(q, answer);
          renderAnswerTag(q, result);
          questionResults.set(q.index, {status: 'success', answer});
        }
      }
      if (!isSearching) break;
      if (!answer) { remaining.push(q.index); continue; }
      const now=getAnswerState(q.element,q.type);
      if (now.protected) {remaining.push(q.index);continue;}
      if (now.answered) continue;
      if (fill && !await autoFillAnswer(q, answer)) {
        remaining.push(q.index);
        questionResults.set(q.index, {status: 'fail', answer});
        log(`[第${q.index}题] ⚠ 有答案但填答仍失败，需要手动检查`);
      } else {
        repaired++;
        questionResults.set(q.index, {status: 'success', answer});
        log(`[第${q.index}题] ✅ ${fill ? '漏题已补填' : '补查答案'}: ${answer}`);
      }
    }
    if (isSearching) {
      log(`📊 漏题检查: 补回 ${repaired} | 仍待处理 ${remaining.length}`);
      if (remaining.length) log(`⚠ 仍待处理: 第 ${remaining.join(', ')} 题。请处理后再提交。`);
    }
    return {repaired, remaining};
  }

  function canReadQuestionText(element, forStem = false, readStem) {
    if (!element) return false;
    const doc = element.ownerDocument;
    if (doc.getElementById('cxSecretStyle')) return false;
    for (const link of doc.getElementsByTagName('link')) {
      if (/cxsecret/i.test(link.getAttribute('href') || '')) return false;
    }
    const secret = '[class*="font-cxsecret"], [class*="fontCxSecret"]';
    if (element.closest(secret)) return false;
    const text = forStem ? (readStem?.() ?? semanticStemText(element)) : element.textContent || '';
    if (!text.trim() || /[\uE000-\uF8FF\uFFFC\uFFFD\u{F0000}-\u{FFFFD}\u{100000}-\u{10FFFD}]/u.test(text)) return false;
    const descendants = forStem && globalThis.XxtVision?.stemElements
      ? globalThis.XxtVision.stemElements(element,'*') : element.querySelectorAll('*');
    const needsOcr = `img, svg, canvas, math, object, embed, ${secret}`;
    const view = doc.defaultView;
    if (/secret/i.test(view.getComputedStyle(element).fontFamily)) return false;
    for (const node of descendants) {
      if (node.matches(needsOcr) || /secret/i.test(view.getComputedStyle(node).fontFamily)) return false;
    }
    return true;
  }

  function semanticQuestionText(element){return globalThis.XxtVision?.text?globalThis.XxtVision.text(element):(element.textContent||'');}

  function semanticStemText(element) {
    return globalThis.XxtVision?.stemText?.(element) ?? (element?.textContent || '');
  }

  function stemBody(heading) {
    if (globalThis.XxtVision?.stemBody) return globalThis.XxtVision.stemBody(heading) ?? null;
    return heading?.querySelector('.qtContent') ||
      (heading?.matches('.Zy_TItle') && heading.querySelector('div[class*="fontLabel"], div.clearfix')) || null;
  }

  async function readQuestionText(element, forStem = false, forceOcr = false) {
    if (!element) return null;
    if (!forceOcr) {
      let title;
      const readStem = forStem ? () => (title = semanticStemText(element)) : undefined;
      if (canReadQuestionText(element,forStem,readStem)) return (title ?? semanticQuestionText(element)).trim();
    }
    if (!window.xxtOcr?.isReady()) return null;
    const ignore = forStem && globalThis.XxtVision?.isStemControl;
    const options = ignore ? {ignoreElements:node=>node!==element && element.contains(node) && ignore(node)} : undefined;
    try { return await flowWait(window.xxtOcr.recognizeElement(element,options)); }
    catch { return null; }
  }

  async function readQuestionHeading(heading, forceOcr = false, body = stemBody(heading)) {
    const text = await readQuestionText(body || heading,true,forceOcr);
    return body ? text : cleanQuestionTitle(text);
  }

  async function recognizeQuestionOptions(element) {
    const optionElements = [...element.querySelectorAll('ul.Zy_ulTop > li, div.answerBg')];
    const results = [];
    for (const [index, option] of optionElements.entries()) {
      if (activeFlow && !isSearching) return [];
      const letter = getOptionLetter(option, index);
      const textElement = option.querySelector('a.after, div.after, span.after, .answer_p') || option;
      let text = (await readQuestionText(textElement) || '').trim();
      const visibleLetter = option.querySelector('span[class*="num_option"]')?.textContent.trim().toUpperCase();
      if (textElement === option && /^[A-Z]$/.test(visibleLetter || '')) {
        text = text.replace(new RegExp('^\\s*' + visibleLetter + '[.、．:]?\\s*'), '').trim();
      }
      if (text) results.push(letter + '. ' + text);
    }
    // Partial OCR changes the meaning and numbering of choices; do not send it.
    return results.length === optionElements.length ? results : [];
  }

  // Bind a result to the page, prompt and displayed option order observed before
  // any asynchronous OCR / model work. Selection classes and our own tags are excluded.
  function questionSignature(el) {
    const heading=el.querySelector(titleSelector);
    const stem=heading ? semanticStemText(stemBody(heading) || heading) :
      [...el.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('');
    const options=[...el.querySelectorAll('ul.Zy_ulTop > li, div.answerBg')].map((row,i)=>[
      getOptionLetter(row,i),row.querySelector('span[class*="num_option"]')?.getAttribute('data'),
      semanticQuestionText(row.querySelector('a.after, div.after, span.after, .answer_p') || row)
    ]);
    return JSON.stringify([location.href,el.id,el.querySelector('[name="questionId"]')?.value,
      el.querySelector('.colorShallow, .newZy_TItle')?.textContent,stem,options,
      [...el.querySelectorAll('img')].filter(n=>!n.closest('.mark_answer,.xxt-answer-tag,.xxt-ocr-tag,.edui-editor'))
        .map(n=>n.currentSrc || n.getAttribute('data-original') || n.src)]);
  }
  function stillCurrent(q) {
    if (q.signature && (!q.element?.isConnected || questionSignature(q.element)!==q.signature)) return false;
    try { verifyImageQuestion(q); return true; } catch { return false; }
  }

  const imageQuestions=new WeakMap();
  const titleSelector='h3.mark_name, .mark_name, h3[class*="mark"], div.Zy_TItle, div.stem_answer div.clearfix, .qtContent';
  function questionHeading(element) {
    const vision = globalThis.XxtVision;
    return vision?.questionHeading ? (vision.questionHeading(element) ?? null) : element.querySelector(titleSelector);
  }
  function hasImageQuestion(el, heading = questionHeading(el), body = stemBody(heading)) {
    const vision = globalThis.XxtVision;
    if (!vision) return false;
    return !!(vision.stemElements(body || heading,'img').length ||
      el.querySelector('ul.Zy_ulTop > li img, div.answerBg img'));
  }
  function verifyImageQuestion(q){if(q.imageKey && (!q.vision?.length || !q.element || globalThis.XxtVision.describe(q.element).signature!==q.imageSignature))throw Error('题目原图或选项已变化，请重新识题。');}
  async function readImageQuestion(el,index){
    const V=globalThis.XxtVision,description=V.describe(el),old=imageQuestions.get(el);
    const signature = questionSignature(el);
    if(old?.signature===description.signature)return {...await flowWait(old.promise),index:index+1,element:el,signature};
    const promise=(async()=>{
      const hint=el.querySelector('span.colorShallow,.colorShallow,span.newZy_TItle');
      const type=normalizeQuestionType(hint?.textContent||el.getAttribute('typename')||guessQuestionType(el,description.options));
      if(!type)throw Error('图片题题型未确认。');
      const blankCount=type.includes('填空')?countBlanks(el,description.stem?.text):0;
      const controller=new AbortController();
      const nativeImages=description.images.filter(image=>new URL(V.imageUrl(image.url)).hostname==='mooc1-api.chaoxing.com');
      const pageImages=description.images.filter(image=>!nativeImages.includes(image));
      const loadPageImages=async()=>{try{return await V.load(pageImages,fetch,AbortSignal.any([controller.signal,AbortSignal.timeout(30000)]));}catch(error){if(controller.signal.aborted)throw error;const result=await sendToBackground('prepareImages',{images:pageImages,localFallback:true});if(result?.error)throw Error(result.error);return result.images;}};
      const files=pageImages.length?await flowWait(loadPageImages(),()=>controller.abort()):[];
      if(nativeImages.length){const result=await sendToBackground('prepareImages',{images:nativeImages});if(result?.error)throw Error(result.error);files.push(...result.images);}
      const loaded={images:description.images.map(image=>files.find(file=>file.label===image.label))};
      if(loaded?.error)throw Error(loaded.error);if(V.describe(el).signature!==description.signature)throw Error('读取原图期间题目已变化，请重试。');
      const q=await V.compose(description,loaded.images,type,blankCount),answerState=getAnswerState(el,type);
      return {...q,signature,imageSignature:description.signature,index:index+1,element:el,answerState,answered:answerState.answered};
    })();imageQuestions.set(el,{signature:description.signature,promise});
    try{return await flowWait(promise);}catch(error){if(imageQuestions.get(el)?.promise===promise)imageQuestions.delete(el);throw error;}
  }

  // ==================== 题目提取 ====================

  async function extractQuestions(keepMissing=false) {
    const questions = [];
    let qList = document.querySelectorAll('div[id^="question"].questionLi');
    if (qList.length === 0) qList = document.querySelectorAll('div[id^="question"]');
    if (qList.length === 0) qList = document.querySelectorAll('div[id^="sigleQuestionDiv"]');
    if (qList.length === 0) qList = document.querySelectorAll('.singleQuesId');
    if (qList.length === 0) qList = document.querySelectorAll('.TiMu.newTiMu');
    if (qList.length === 0) qList = document.querySelectorAll('.TiMu.divQuestion');
    if (qList.length === 0) qList = document.querySelectorAll('.divQuestion');

    for (let idx = 0; idx < qList.length; idx++) {
      if (activeFlow && !isSearching) break;
      try {
        const q = await extractOneQuestion(qList[idx], idx);
        if (q.title.trim()) questions.push(q);
        else if (keepMissing) questions.push({...q,unreadable:true,retryAllowed:false});
      } catch(error) {
        if (!hasImageQuestion(qList[idx])) throw error;
        if (keepMissing) questions.push({index:idx+1,element:qList[idx],type:'',title:'',options:[],unreadable:true,retryAllowed:false});
        log(`[第${idx + 1}题] 原图不可用，已保留为待处理，其余题目继续：${error.message}`);
      }
    }

    return questions;
  }

  async function extractOneQuestion(el, index) {
    const question = {
      index: index + 1,
      type: '',
      title: '',
      options: [],
      element: el,
      signature: questionSignature(el),
      answered: false,
      blankCount: 0
    };


    const heading = questionHeading(el);
    const body = stemBody(heading);
    if (hasImageQuestion(el,heading,body)) return readImageQuestion(el,index);

    const typeSelector = '.colorShallow, .newZy_TItle';
    const typeSpan = heading?.querySelector(typeSelector) || el.querySelector(typeSelector);
    question.type = normalizeQuestionType(typeSpan?.textContent);
    if (heading) {
      const text = semanticStemText(body || heading).trim();
      question.title = body ? text : cleanQuestionTitle(text);
    } else {
      // Some older layouts put the stem directly after the type label.
      const inlineText = [...el.childNodes].filter(node=>node.nodeType===3 || node===typeSpan)
        .map(node=>node.textContent).join('');
      const match = inlineText.match(/(?:\d+[.．、]\s*)?[\[【\(（]?(单选题|多选题|判断题|填空题|简答题|论述题|问答题)[\]】\)）]?\s*(.+)/);
      if (match) {
        question.type = match[1];
        question.title = match[2].replace(/\s+/g, ' ').trim();
      }
    }

    // --- 提取选项 ---
    // 方式1: 作业页 dowork 结构 (div.answerBg)
    const optionEls = el.querySelectorAll('div.answerBg');
    optionEls.forEach((optEl, index) => {
      const letter = getOptionLetter(optEl, index);
      const textEl=optEl.querySelector('a.after, div.after, span.after, .answer_p');
      let optText=semanticQuestionText(textEl || optEl).trim().replace(/\s+/g,' ');
      if(!textEl && letter) optText=optText.replace(new RegExp('^\\s*'+letter+'[.、．:]?\\s*'),'').trim();
      if (optText) question.options.push(letter + '. ' + optText);
    });

    // 方式2: 课程内测页 doHomeWorkNew 结构 (ul.Zy_ulTop > li)
    if (question.options.length === 0) {
      const liOptions = el.querySelectorAll('ul.Zy_ulTop li, ul.Zy_ulTop > li');
      liOptions.forEach((li, index) => {
        const letter = getOptionLetter(li, index);
        // 选项文本在 <a> 标签里
        const aTag = li.querySelector('a.after, a[class*="after"]');
        const optText = aTag ? aTag.textContent.trim() : li.textContent.replace(letter, '').trim();
        if (letter || optText) {
          question.options.push(letter + '. ' + optText);
        }
      });
    }

    // 备用选项提取
    if (question.options.length === 0) {
      const altOptions = el.querySelectorAll('li, label');
      altOptions.forEach(opt => {
        const optText = opt.textContent.trim();
        if (optText && /^[A-Z][、.．\s]/.test(optText)) {
          question.options.push(optText);
        }
      });
    }

    // 如果仍没识别题型，根据内容推断
    if (!question.type) {
      question.type = guessQuestionType(el, question.options);
    }
    question.type = normalizeQuestionType(question.type);

    if (question.type.includes('填空')) question.blankCount = countBlanks(el,question.title);

    // --- 识别题目中的图片内容（公式、图表等） ---
    if (window.xxtOcr?.isReady()) {
      const titleContainer = body || heading;
      // The normal image path above has already checked the stem and standard option rows.
      const hasVision = !!globalThis.XxtVision;
      const hasImgInTitle = !hasVision && titleContainer?.querySelector('img');
      const hasImgInOptions = el.querySelector(hasVision ? 'ul.Zy_ulTop li img' : 'div.answerBg img, ul.Zy_ulTop li img');
      if (hasImgInTitle || hasImgInOptions) {
        try {
          // 题干中的图片
          if (hasImgInTitle) {
            const imgText = await flowWait(window.xxtOcr.recognizeImagesInElement(titleContainer));
            if (imgText && imgText.trim()) {
              question.title = question.title ? question.title + ' ' + imgText.trim() : imgText.trim();
            }
          }
          // 选项中的图片
          if (hasImgInOptions) {
            // 作业页选项图片
            const optBgs = el.querySelectorAll('div.answerBg');
            if (optBgs.length > 0) {
              const imgOpts = [];
              optBgs.forEach(optEl => {
                const letter = getOptionLetter(optEl);
                const optText = optEl.textContent.trim();
                const hasImg = optEl.querySelector('img');
                if (hasImg) {
                  // 图片选项：先取已有文本，后面拼接 OCR 结果
                  imgOpts.push({ idx: imgOpts.length, letter, text: optText, el: optEl, hasImg: true });
                } else {
                  imgOpts.push({ idx: imgOpts.length, letter, text: optText, hasImg: false });
                }
              });
              const newOpts = [];
              for (const opt of imgOpts) {
                if (opt.hasImg) {
                  const imgText = await flowWait(window.xxtOcr.recognizeImagesInElement(opt.el));
                  const combined = opt.text + (imgText ? ' ' + imgText.trim() : '');
                  newOpts.push((opt.letter ? opt.letter + '. ' : '') + combined);
                } else {
                  newOpts.push((opt.letter ? opt.letter + '. ' : '') + opt.text);
                }
              }
              if (newOpts.length > 0) question.options = newOpts;
            }
            // 课程内测页选项图片
            const liOpts = el.querySelectorAll('ul.Zy_ulTop > li');
            if (liOpts.length > 0 && optBgs.length === 0) {
              const newOpts = [];
              for (const li of liOpts) {
                const letter = getOptionLetter(li);
                const aTag = li.querySelector('a.after');
                const text = aTag ? aTag.textContent.trim() : li.textContent.replace(letter, '').trim();
                if (li.querySelector('img')) {
                  const imgText = await flowWait(window.xxtOcr.recognizeImagesInElement(li));
                  const combined = text + (imgText ? ' ' + imgText.trim() : '');
                  newOpts.push((letter ? letter + '. ' : '') + combined);
                } else {
                  newOpts.push((letter ? letter + '. ' : '') + text);
                }
              }
              if (newOpts.length > 0) question.options = newOpts;
            }
          }
        } catch (e) { /* 图片 OCR 失败时保留已有文本 */ }
      }
    }

    // --- OCR 截图识别题目（处理字体加密等乱码场景） ---
    if (window.xxtOcr && window.xxtOcr.isReady()) {
      const hasCxSecret = !!document.getElementById('cxSecretStyle');
      if (hasCxSecret) {
        try {
          const ocrTitle = heading && await readQuestionHeading(heading,true,body);
          if (ocrTitle) question.title = ocrTitle;

          // Preserve displayed option letters on both classroom and homework layouts.
          if (el.querySelector('ul.Zy_ulTop > li, div.answerBg')) {
            question.options = await recognizeQuestionOptions(el);
          }
        } catch (e) { /* OCR 失败时保留 DOM 提取结果 */ }
      }
    }

    question.answerState = getAnswerState(el, question.type);
    question.answered = question.answerState.answered;
    return question;
  }

  function guessQuestionType(el, options) {
    if (options.length === 2) {
      const optText = options.join('');
      if (/[对错是否√×✓✗正确错误]/.test(optText)) return '判断题';
    }
    if (options.length > 0) {
      const typeHint = el.textContent;
      if (/多选/.test(typeHint)) return '多选题';
      return '单选题';
    }
    const hasBlank = el.querySelector('input[type="text"], textarea');
    return hasBlank ? '填空题' : '简答题';
  }

  // 只有真实答案才算已作答；富文本空标签和题目元数据不计入。
  function getAnswerState(el, type = '') {
    const state = readAnswerState(el,type);
    if (state.protected) return state;
    const plan = selectionPlans.get(el);
    if (plan && state.answered) {
      const q = {element:el, type:plan.type};
      const exact = isExamPreviewPage()
        ? pageAdapter.auditChoice(q,plan.letters)?.state === 'saved'
        : matchesChoice(choiceControls(q),[...plan.letters]);
      const id = el.id.match(/^question(\d+)$/)?.[1];
      const card = id && document.getElementById('answerSheet'+id);
      if (!exact || (card && !card.classList.contains('active')) ||
          (plan.signature && questionSignature(el)!==plan.signature)) {
        return {answered:false,protected:true,reason:'上次多选未完整确认，保留已有选择，请核对本题'};
      }
    }
    if (type.includes('填空') && state.answered) {
      const fields = blankFields(el);
      if (fields.length > 1 && fields.some(n=>!hasBlankText(blankValue(n)))) {
        return {answered:false,protected:true,reason:'填空未填完整，已保留原有内容，请核对本题'};
      }
    }
    return state;
  }

  function readAnswerState(el, type) {
    const nonBlank = value => String(value || '').replace(/[\s\u200B-\u200D\u2060\uFEFF]/g, '').length > 0;
    const hasContent = node => {
      const copy = node.cloneNode(true);
      copy.querySelectorAll('script, style, [data-cke-filler], [data-mce-bogus="all"]').forEach(item => item.remove());
      const placeholder = node.getAttribute?.('data-placeholder') || node.getAttribute?.('placeholder');
      if (placeholder && copy.textContent.trim() === placeholder.trim()) return false;
      return nonBlank(copy.textContent) || !!copy.querySelector('img, svg, video, audio, canvas, math, object, embed');
    };
    const hasStoredContent = value => {
      const template = el.ownerDocument.createElement('template');
      template.innerHTML = value;
      return hasContent(template.content);
    };
    const pageAnswerState = pageAdapter?.answerState?.(el, type);
    if (pageAnswerState) return pageAnswerState;
    const textQuestion = /填空|简答|论述|问答/.test(type);
    if (!textQuestion) {
      if (el.querySelector('span[class*="num_option"].check_answer, span[class*="num_option"].check_answer_dx, div.answerBg.cur, div.answerBg.checked, div.answerBg.selected')) {
        return { answered: true, reason: '选项已选中' };
      }
      if (el.querySelector('input[type="radio"]:checked, input[type="checkbox"]:checked')) {
        return { answered: true, reason: '选项已选中' };
      }
    }
    for (const input of el.querySelectorAll('input[type="hidden"][name]')) {
      // answerId/answerCount/answertype 是元数据。仅识别答案字段本身。
      if (/^answer(?:\d+(?:_\d+)*|_\d+(?:_\d+)*|\[\d+\])?$/i.test(input.name) && hasStoredContent(input.value)) {
        return { answered: true, reason: '答案字段已有内容' };
      }
    }
    for (const editable of el.querySelectorAll('[contenteditable="true"]')) {
      if (hasContent(editable)) return { answered: true, reason: '编辑框已有内容' };
    }
    for (const frame of el.querySelectorAll('iframe')) {
      try {
        const doc = frame.contentDocument;
        if (!doc?.body) continue;
        const editors = doc.body.matches('[contenteditable="true"]') || doc.designMode === 'on'
          ? [doc.body] : [...doc.body.querySelectorAll('[contenteditable="true"]')];
        if (editors.some(hasContent)) return { answered: true, reason: '富文本编辑框已有内容' };
      } catch (e) { /* 跨域说明/附件不影响其他答案区域的判断。 */ }
    }
    const inputSelector = /简答|论述|问答/.test(type) ? 'textarea' : 'input[type="text"], textarea';
    for (const input of el.querySelectorAll(inputSelector)) {
      if (nonBlank(input.value)) return { answered: true, reason: '输入框已有内容' };
    }
    return { answered: false, reason: '尚无答案内容' };
  }

  function isAlreadyAnswered(el, type = '') {
    return getAnswerState(el,type).answered;
  }

  function shouldSkipQuestion(el, type = '') {
    const state=getAnswerState(el,type);
    return state.answered || state.protected;
  }


  // ==================== 答案面板 ====================

  let answerPanelVisible = false;

  async function toggleAnswerPanel() {
    if (typeof chrome !== 'undefined' && chrome.runtime?.sendMessage) selectCacheNamespace(await sendToBackground('getSettings'));
    answerPanelVisible = !answerPanelVisible;

    let panel = document.getElementById('xxt-answer-panel');
    if (!panel) {
      panel = document.createElement('div');
      panel.id = 'xxt-answer-panel';
      panel.setAttribute('data-xxt-theme', resolveUiTheme(uiThemeMode));
      document.body.appendChild(panel);
    } else {
      panel.setAttribute('data-xxt-theme', resolveUiTheme(uiThemeMode));
    }

    if (answerPanelVisible) {
      await renderAnswerPanel(panel);
      panel.classList.add('open');
    } else {
      panel.classList.remove('open');
    }
  }

  async function renderAnswerPanel(panel) {
    const cache = loadCache();
    const questions = await extractQuestions();
    const entries = questions.map(q => {
      const answer = getCacheAnswer(q, cache);
      const fixed = getCorrection(q);
      const audit = fixed && pageAdapter?.auditChoice?.(q, fixed.answer);
      return { index: q.index, type: q.type, title: q.title, options: q.options, answer: answer || null, fixed, audit };
    });

    let html = `<div class="xxt-ap-header">
      <span>${corrections ? '答案与纠正' : '答案缓存'} (${Object.keys(cache).length} 条模型缓存)</span>
      <button id="xxt-ap-close">&times;</button>
    </div>`;

    if (entries.length === 0) {
      html += '<div class="xxt-ap-empty">暂无题目数据</div>';
    } else {
      const audited = entries.filter(e => e.audit);
      if (audited.length) {
        const differing = audited.filter(e => e.audit.state === 'different').map(e => e.index);
        const confirmed = audited.filter(e => e.audit.state === 'saved').length;
        html += `<p class="xxt-ap-audit-summary">本页可核对纠正 ${audited.length} 题，已保存且一致 ${confirmed} 题。${differing.length ? '与纠正不符的题号：' + differing.join('、') + '。' : ''}</p>`;
      }
      html += '<div class="xxt-ap-list">';
      entries.forEach(e => {
        const statusClass = e.answer ? 'has-answer' : 'no-answer';
        const sourceBadge = e.fixed ? `<span class="xxt-ap-source">${({platform:'平台公布答案',graded:'平台得分核实',eliminated:'排除后唯一答案'}[e.fixed.correctionSource] || '人工纠正')}</span>` : '';
        html += `<div class="xxt-ap-item ${statusClass}">
          <div class="xxt-ap-num"><span>第${e.index}题 <span class="xxt-ap-type">${e.type}</span></span>${sourceBadge}</div>
          <div class="xxt-ap-title">${escapeHtml(e.title)}</div>
          ${e.audit ? '<div class="xxt-ap-audit-msg">' + escapeHtml(e.audit.message) + '</div>' : ''}
          <div class="xxt-ap-answer">${e.answer ? '<b>' + escapeHtml(e.answer) + '</b>' : '<span class="xxt-ap-pending">暂无可填答案</span>'}</div>
          ${corrections ? `<details><summary>纠正答案</summary><div class="xxt-ap-opts">${e.options.map(o=>escapeHtml(o)).join('<br>')}</div><textarea data-correction-input="${e.index}" placeholder="单选填字母，多选填多个字母；填空用 | 分隔，简答可填写完整内容">${escapeHtml(e.answer || '')}</textarea><div class="xxt-ap-corr-actions"><button data-correction-save="${e.index}">保存纠正</button>${e.fixed ? `<button class="xxt-btn-danger-ghost" data-correction-remove="${e.index}">撤销纠正并清除此题模型缓存</button>` : ''}</div></details>` : ''}
        </div>`;
      });
      html += '</div>';
    }

    if(corrections) html += '<p class="xxt-correction-hint">纠正答案优先使用，仅更新本机记录，不会改动页面已选答案或已交试卷。</p><div id="xxt-correction-status" role="status"></div>';
    html += `<button id="xxt-ap-clear-cache">${corrections ? '清空模型缓存（保留纠正）' : '清空缓存'}</button>`;
    panel.innerHTML = html;

    panel.querySelector('#xxt-ap-close').addEventListener('click', () => toggleAnswerPanel());
    for(const button of panel.querySelectorAll('[data-correction-save],[data-correction-remove]')) {
      button.disabled=isSearching || activeFlow || correctionBusy;
      button.addEventListener('click',async()=>{
        const status=panel.querySelector('#xxt-correction-status');
        if(isSearching || activeFlow || correctionBusy) {status.textContent='请先停止搜题，再纠正答案。';return;}
        correctionBusy=true;button.disabled=true;
        const index=Number(button.dataset.correctionSave || button.dataset.correctionRemove);
        const q=questions.find(q=>q.index===index);
        try {
          const remove=!!button.dataset.correctionRemove;
          const answer=panel.querySelector(`[data-correction-input="${index}"]`).value;
          const result=await sendToBackground(remove?'removeCorrection':'saveCorrection',{expectedScope:correctionScope,question:{title:q.title,type:q.type,options:q.options,blankCount:q.blankCount || 0,imageKey:q.imageKey || ''},answer});
          if(result?.error) throw Error(result.error);
          clearRelatedCache(q);correctionRecords=corrections.indexed(result.records);
          synchronizeCorrectionCache();
          q.element.querySelector('.xxt-answer-tag')?.remove();
          const fixed=getCorrection(q);if(fixed) renderAnswerTag(q,fixed);
          log(remove?`第${index}题已撤销纠正并清除旧缓存`:`第${index}题纠正已保存`);
          await renderAnswerPanel(panel);
          panel.querySelector('#xxt-correction-status').textContent=remove?'已撤销；下次重新搜题。':'已保存；之后优先使用纠正答案。';
        } catch(error) {status.textContent=error.message;}
        finally {correctionBusy=false;for(const b of panel.querySelectorAll('[data-correction-save],[data-correction-remove]')) b.disabled=isSearching || activeFlow;}
      });
    }
    panel.querySelector('#xxt-ap-clear-cache').addEventListener('click', async () => {
      if (confirm('确定清空所有答案缓存？')) {
        localStorage.removeItem(CACHE_KEY);
        if(corrections) await sendToBackground('clearModelCache');
        renderAnswerPanel(panel);
        log('🗑️ 答案缓存已清空');
      }
    });
  }

  // ==================== 预览题目（调试用） ====================

  async function previewQuestions() {
    // 清除旧的高亮
    document.querySelectorAll('.xxt-debug-tag').forEach(el => el.remove());
    document.querySelectorAll('div[id^="question"]').forEach(el => {
      el.style.outline = '';
      el.style.outlineOffset = '';
    });
    document.querySelectorAll('.TiMu').forEach(el => {
      el.style.outline = '';
      el.style.outlineOffset = '';
    });

    const questions = await extractQuestions();

    if (questions.length === 0) {
      log('⚠ 未检测到任何题目');
      return;
    }

    log(`📋 解析到 ${questions.length} 道题目：`);
    log('─'.repeat(40));

    questions.forEach(q => {
      log(`【第 ${q.index} 题】[${q.type}]`);
      log(`  题干: ${q.title}`);
      if (q.options.length > 0) {
        q.options.forEach((opt, i) => {
          log(`  ${String.fromCharCode(65 + i)}: ${opt}`);
        });
      } else {
        log(`  (无选项)`);
      }

      // 在页面 DOM 上标记高亮
      if (q.element) {
        const tag = document.createElement('div');
        tag.className = 'xxt-debug-tag';
        tag.innerHTML = `<b>[${q.type}]</b> 答案区 → ${q.options.length > 0 ? q.options.length + '个选项' : '无选项'}`;
        q.element.style.outline = '2px solid #a8d8ea';
        q.element.style.outlineOffset = '2px';
        q.element.insertBefore(tag, q.element.firstChild);
      }
    });

    log('─'.repeat(40));
    log(`✅ 预览完成，共 ${questions.length} 题`);
    log('题目已在页面中高亮标记，检查完毕后可刷新页面清除');
  }

  // ==================== 搜题主流程 ====================

  async function startSearch() {
    if (isSearching || activeFlow || correctionBusy) return;

    activeFlow = true;
    isSearching = true;
    wasStopped = false;
    lastFlowError = '';
    currentIndex = 0;
    totalCount = 0;
    updateFloatBtn();
    try {
    const questions = await extractQuestions(true);
    if (!isSearching) return;
    if (questions.length === 0) {
      log('未检测到题目，请确认当前页面是作业页');
      return;
    }
    totalCount = questions.length;
    questionResults.clear();
    updateFloatBtn();
    log(`开始搜题，共 ${totalCount} 道`);
    const settings = await sendToBackground('getSettings');
    selectCacheNamespace(settings);
    if (pageAdapter?.synchronizeExisting && !await pageAdapter.synchronizeExisting()) return;
    log(settings.provider === 'chatgpt' ? `当前服务：ChatGPT 订阅（${settings.chatgptModel || '未选模型'}）` : `当前服务：API（${settings.model || '默认模型'}）`);
    const delay = getQuestionDelay(settings);

      for (let i = 0; i < questions.length; i++) {
        if (!isSearching) break;
        currentIndex = i + 1;
        updateFloatBtn();

        const q = questions[i];
        if (q.unreadable || !stillCurrent(q)) {
          questionResults.set(q.index,{status:'fail',answer:null});
          continue;
        }

        // 跳过已答过的题目
        if (shouldSkipQuestion(q.element, q.type)) {
          log(`[第${currentIndex}题] 已答过（${q.answerState?.reason || "已有答案"}），跳过`);
          continue;
        }

        log(`[第${currentIndex}题] 📖 ${q.title.substring(0, 60)}${q.title.length > 60 ? '...' : ''}`);

        if (q.options.length > 0) {
          log(`[第${currentIndex}题] 📋 ${q.options.map((o, j) => String.fromCharCode(65 + j) + '.' + o.substring(0, 20)).join(' | ')}`);
        }

        // 先查前端缓存
        const hit = getCacheResult(q);
        if (hit) {
          const cached = hit.answer;
          logCacheHit(currentIndex, hit);
          questionResults.set(currentIndex, { status: 'success', answer: cached });
          renderAnswerTag(q, { answer: cached });
          continue;
        }

        // 调用 AI
        log(`[第${currentIndex}题] 🔍 正在搜索答案...`);
        const searchStart = Date.now();
        const result = await solveWithRetry(q, currentIndex);
        if (!stillCurrent(q)) { q.retryAllowed=false; continue; }
        const searchTime = ((Date.now() - searchStart) / 1000).toFixed(1);

        if (!isSearching) break;

        if (!result.error && !isUsableAnswer(q, result.answer)) result.error = '返回答案为空或只有分隔符，请重新搜题';
        if (result.error) {
          q.retryAllowed = result.repairable;
          log(`[第${currentIndex}题] ❌ 搜索失败 (${searchTime}s): ${result.error}`);
          questionResults.set(currentIndex, { status: 'fail', answer: null });
          continue;
        }

        log(`[第${currentIndex}题] ✅ 答案: ${result.answer} (${searchTime}s)`);
        // 存入前端缓存
        setCacheAnswer(q, result.answer);
        questionResults.set(currentIndex, { status: 'success', answer: result.answer });

        // 渲染到页面题目旁边
        renderAnswerTag(q, result);

        // 延迟
        if (i < questions.length - 1 && isSearching) {
          await abortableDelay(delay);
        }
      }

      const repair = isSearching ? await repairUnanswered(questions, {delay}) : null;
      if (isSearching) {
        markPending(repair.remaining,questions);
        log(repair.remaining.length ? '⚠ 搜题结束，仍有无答案题目需要检查。' : '🎉 全部搜题完成！');
        showSummary();
      }
    } catch (err) {
      if (!wasStopped) { lastFlowError = err.message; log('❌ 运行错误: ' + err.message); }
    } finally {
      activeFlow = false;
      isSearching = false;
      if (!wasStopped) totalCount = currentIndex;
      updateFloatBtn();
    }
  }

  function markPending(indices,items) {
    const pending = new Set(indices);
    pendingCursor=0;
    pendingTargets=[];
    if (!pending.size) return;
    for (const [i,item] of items.entries()) {
      const index=item.index || i+1;
      if (pending.has(index)) pendingTargets.push({index,element:item.element || item.el});
    }
    lastFlowError = pending.size<=3
      ? '第 '+indices.join('、')+' 题待核对' : pending.size+' 道题待核对';
  }

  // Navigate only through the current page. Never simulate a choice, save or next button.
  function locatePending() {
    if (activeFlow || isSearching || wasStopped || !lastFlowError.endsWith('待核对')) return;
    for (let i=0;i<pendingTargets.length;i++) {
      const target=pendingTargets[pendingCursor++ % pendingTargets.length];
      if (!target.element?.isConnected) continue;
      target.element.scrollIntoView?.({block:'center',behavior:'auto'});
      log('已定位第 '+target.index+' 题，未更改答案。');
      return;
    }
    log('原题已离开当前页面，请重新识题。');
  }

  function stopSearch() {
    pageAdapter?.onStop?.();
    isSearching = false;
    wasStopped = true;
    for (const cancel of [...pendingFlowWaits]) cancel();
    if (window.__xxtDelayResolve) {
      window.__xxtDelayResolve();
      window.__xxtDelayResolve = null;
    }
    updateFloatBtn();
    log('⏹ 已停止，已保存答案保留；可再次点击一键搜题');
  }

  function abortableDelay(ms) {
    return new Promise(resolve => {
      const finish = () => {
        clearTimeout(timer);
        if (window.__xxtDelayResolve === finish) window.__xxtDelayResolve = null;
        resolve();
      };
      const timer = setTimeout(finish, ms);
      window.__xxtDelayResolve = finish;
    });
  }

  // 在题目 DOM 旁边插入答案标签
  function renderAnswerTag(question, result) {
    if (!question.element) return;

    const oldTag = question.element.querySelector('.xxt-answer-tag');
    if (oldTag) oldTag.remove();

    const tag = document.createElement('div');
    tag.className = 'xxt-answer-tag';
    const label = result.modelAlternative ? '排除错项后的模型候选（未核实）' : '答案';
    tag.innerHTML = `<strong>${label}: ${escapeHtml(result.answer || '')}</strong>`;
    question.element.appendChild(tag);
  }

  // ==================== 自动填答 ====================

  function isExamPreviewPage() {
    return pageAdapter?.isPreview?.() === true;
  }

  async function autoFillAnswer(question, answer) {
    const stats=flowStats;
    if (!stats) return performFill(question,answer);
    const start=performance.now();
    try { return await performFill(question,answer); }
    finally { stats.fill+=performance.now()-start; }
  }

  async function performFill(question, answer) {
    if (activeFlow && !isSearching) return false;
    if (!stillCurrent(question)) {log('题干、原图或选项已变化，请重新识题。');return false;}
    const preview = isExamPreviewPage();
    const examChoice = pageAdapter?.kind === 'exam' && /单选|多选|判断/.test(question.type);
    const matched = examChoice && getCorrection(question);
    if (/多选/.test(question.type) && !question.redo && question.element) {
      selectionPlans.set(question.element,{type:question.type,letters:choiceLetters(answer),signature:question.signature});
    }
    const ok = await (pageAdapter?.autoFillAnswer
      ? pageAdapter.autoFillAnswer(question, answer) : fillAnswerControls(question, answer));
    if (ok && !stillCurrent(question)) return false;
    if (ok && examChoice && corrections && correctionScope && question.title) {
      if (!preview) {
        try {
          const selected = choiceControls(question).filter(row => optionIsSelected(row.element)).map(row => row.letter).join('');
          if (!selected || !corrections.sameValue(corrections.create(question, selected, correctionScope),
              corrections.create(question, answer, correctionScope))) return false;
        } catch { return false; }
      }
      try {
        const source = matched?.answer === answer ? matched.correctionSource : 'ordinary';
        const receipt = await corrections.rememberReceipt(question, answer, correctionScope, source, preview ? 'saved' : 'selected');
        if (globalThis.chrome?.storage?.local) {
          const result = await sendToBackground('storeExamReceipt', {receipt});
          if (result?.error) throw Error(result.error);
        }
      } catch { log(`第${question.index}题的填答来源未能完整记录，请核对页面。`); }
    }
    return ok;
  }

  async function fillAnswerControls(question, answer) {
    if (!question.element || !answer) return false;

    const type = question.type.replace(/\s/g, '');
    log(`[填答] 题型="${type}" 答案="${answer}"`);

    if (type.includes('多选') || type.includes('单选')) {
      return fillChoice(question, answer);
    }

    if (type.includes('判断')) {
      return fillJudgement(question, answer);
    }

    if (type.includes('填空')) {
      return fillBlank(question, answer);
    }

    if (/简答|论述|问答/.test(type)) {
      return fillLongAnswer(question, answer);
    }

    // 兜底：答案全是字母按选择题处理
    const cleanAnswer = answer.replace(/[,，、\s]/g, '');
    if (/^[A-Z]+$/i.test(cleanAnswer) && cleanAnswer.length <= 6) {
      return fillChoice(question, answer);
    }

    return false;
  }

  // 获取选项字母（统一用显示文本，避免超星 data 属性扰乱）
  function getOptionLetter(optEl, index) {
    const letterSpan = optEl.querySelector('span[class*="num_option"]');
    if (letterSpan) {
      const text = letterSpan.textContent.trim().toUpperCase();
      const label = text.match(/^([A-Z])[.．、:]?$/);
      if (label) return label[1];
    }
    return optEl.textContent.trim().match(/^([A-Z])[、.．\s]/)?.[1] ||
      (Number.isInteger(index) ? String.fromCharCode(65 + index) : '');
  }

  function optionIsSelected(optEl) {
    const marked = !!optEl.querySelector('input[type="radio"]:checked, input[type="checkbox"]:checked')
      || optEl.matches('.cur, .checked, .selected')
      || !!optEl.querySelector('span[class*="num_option"].check_answer, span[class*="num_option"].check_answer_dx');
    // On homework a stale accessibility flag can survive clearing the visible circle.
    if (pageAdapter?.kind==='homework' && optEl.matches('.answerBg') &&
        optEl.querySelector('span[class*="num_option"]')) return marked;
    return marked || optEl.matches('[aria-checked="true"]') || !!optEl.querySelector('[aria-checked="true"]');
  }

  // A letter click already bubbles to its container. Clicking both can cancel the selection.
  async function clickOption(optEl) {
    if (activeFlow && !isSearching) return false;
    if (isExamPreviewPage()) return pageAdapter.clickOption(optEl);
    if (optionIsSelected(optEl)) return true;
    const target = optEl.querySelector('span[class*="num_option"]') || optEl;
    target.click();
    if (optionIsSelected(optEl)) return true;
    await new Promise(resolve => setTimeout(resolve, 100));
    if (activeFlow && !isSearching) return false;
    if (optionIsSelected(optEl)) return true;

    // For plain form controls, use a native click rather than forcing checked=true.
    const input = optEl.querySelector('input[type="radio"], input[type="checkbox"]');
    if (input && !input.disabled && !input.checked) {
      input.click();
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    return optionIsSelected(optEl);
  }

  function choiceControls(question) {
    let optionEls = [...question.element.querySelectorAll('div.answerBg')];
    if (!optionEls.length) {
      optionEls = [...question.element.querySelectorAll('ul.Zy_ulTop li')];
    }
    return optionEls.map((element, index) => ({letter:getOptionLetter(element, index), element}));
  }

  function matchesChoice(options, letters) {
    return options.length>0 && letters.length>0 && letters.every(l=>options.some(o=>o.letter===l))
      && options.every(o=>optionIsSelected(o.element)===letters.includes(o.letter));
  }

  function choiceLetters(answer) {
    return String(answer || '').replace(/[,，、\s]/g,'').toUpperCase();
  }

  // A confirmed correction may contain one letter even for a multi-choice item.
  function validLetters(answer,type,labels) {
    const letters=choiceLetters(answer);
    return /^[A-Z]+$/.test(letters) && (!/单选/.test(type) || letters.length===1) &&
      new Set(letters).size===letters.length && new Set(labels).size===labels.length &&
      [...letters].every(l=>labels.includes(l));
  }

  async function fillChoice(question, answer) {
    const letters = [...choiceLetters(answer)];
    const options = choiceControls(question);
    if (!validLetters(answer,question.type,options.map(o=>o.letter))) {
      log('[填答] 答案与页面选项不匹配，未点击。');
      return false;
    }
    if (question.redo && /多选/.test(question.type)) {
      for (const opt of options) {
        if (!isSearching) return false;
        if (letters.includes(opt.letter) || !optionIsSelected(opt.element)) continue;
        (opt.element.querySelector('span[class*="num_option"]') || opt.element).click();
        if (optionIsSelected(opt.element)) await abortableDelay(100);
        if (optionIsSelected(opt.element)) return false;
      }
    }
    let filled = 0;
    for (const letter of letters) {
      if (activeFlow && !isSearching) break;
      if (pageAdapter?.isBlocked?.() || !stillCurrent(question)) return false;
      const option = options.find(item => item.letter === letter);
      if (!option?.element?.isConnected || !await clickOption(option.element)) return false;
      filled++;
    }
    if (!filled && !pageAdapter?.isBlocked?.()) log('[填答] 未检测到选项实际选中，请核对页面控件');
    return letters.length > 0 && filled === letters.length &&
      (pageAdapter?.kind!=='homework' || matchesChoice(choiceControls(question),letters));
  }

  // 判断题：匹配对/错选项
  async function fillJudgement(question, answer) {
    const wanted = corrections.judgementMeaning(answer);
    const options = [...question.element.querySelectorAll('ul.Zy_ulTop > li, div.answerBg')];
    if (options.length === 2 && wanted) {
      const recognized = await recognizeQuestionOptions(question.element);
      const meanings = corrections.optionsOf({options: recognized}).map(o => corrections.judgementMeaning(o.text));
      if (stillCurrent(question) && meanings.includes('对') && meanings.includes('错')) return clickOption(options[meanings.indexOf(wanted)]);
    }
    log('[填答] 判断题答案或正反选项无法确认，请核对本题');
    return false;
  }

  // 简答/论述：完整文本写入当前题目的可编辑区域。
  async function fillLongAnswer(question, answer) {
    const text = String(answer).replace(/\r\n?/g, '\n').trim();
    if (!isUsableAnswer(question, text)) {
      log('[填答] 简答题答案为空或只有分隔符，不计为成功');
      return false;
    }
    const root = question.element;
    const visible = element => {
      for (let node = element; node && node.nodeType === 1; node = node.parentElement) {
        if (node.hidden || node.getAttribute('aria-hidden') === 'true') return false;
        const style = node.ownerDocument.defaultView.getComputedStyle(node);
        if (style.display === 'none' || style.visibility === 'hidden') return false;
      }
      return true;
    };
    const candidates = [...root.querySelectorAll('[contenteditable="true"]')]
      .filter(el => visible(el) && !el.parentElement?.closest('[contenteditable="true"]'));
    for (const frame of root.querySelectorAll('iframe')) {
      if (!visible(frame)) continue;
      try {
        const doc = frame.contentDocument;
        if (!doc?.body) continue;
        const editable = doc.body.matches('[contenteditable="true"]') || doc.designMode === 'on'
          ? doc.body : doc.body.querySelector('[contenteditable="true"]');
        if (editable && visible(editable)) candidates.push(editable);
      } catch (e) { /* 跨域编辑器不可访问，继续检查其他输入区域。 */ }
    }
    candidates.push(...[...root.querySelectorAll('textarea')]
      .filter(el => visible(el) && !el.disabled && !el.readOnly));
    const target = candidates[0];
    if (!target) {
      log('[填答] 简答题未找到可用编辑框');
      return false;
    }
    const view = target.ownerDocument.defaultView;
    const isTextarea = target.tagName === 'TEXTAREA';
    if (isTextarea) {
      const setter = Object.getOwnPropertyDescriptor(view.HTMLTextAreaElement.prototype, 'value')?.set;
      if (setter) setter.call(target, text);
      else target.value = text;
    } else {
      const fragment = target.ownerDocument.createDocumentFragment();
      text.split('\n').forEach((line, index) => {
        if (index) fragment.appendChild(target.ownerDocument.createElement('br'));
        fragment.appendChild(target.ownerDocument.createTextNode(line));
      });
      target.replaceChildren(fragment);
    }
    target.dispatchEvent(new view.Event('input', { bubbles: true }));
    target.dispatchEvent(new view.Event('change', { bubbles: true }));
    await new Promise(resolve => setTimeout(resolve, 100));
    let actual;
    if (isTextarea) actual = target.value;
    else {
      const copy = target.cloneNode(true);
      copy.querySelectorAll('br').forEach(br => br.replaceWith('\n'));
      actual = copy.textContent;
    }
    const ok = target.isConnected && actual.replace(/\r\n?/g, '\n').trim() === text;
    log(`[填答] 简答题: ${ok ? '已填入并核对' : '编辑框未保留完整答案'}`);
    return ok;
  }


  // 填空题：向编辑器插入文本
  const hasBlankText = value => /[^\s\u200B-\u200D\u2060\uFEFF]/.test(value || '');
  function blankParts(answer,count) {
    const parts = String(answer || '').split('|').map(s=>s.trim());
    return (!count || count===parts.length) && parts.every(hasBlankText) &&
      !/["']answer["']\s*:/.test(answer) ? parts : null;
  }

  // A rich editor, its iframe and its submission textarea represent one logical field.
  function blankFields(el) {
    return [...el.querySelectorAll('.edui-editor,input[type="text"],textarea,[contenteditable="true"]')].filter(node=>{
      if (node.parentElement?.closest('.edui-editor,[contenteditable="true"]')) return false;
      if (node.matches('textarea') && node.parentElement.querySelector('.edui-editor')) return false;
      return !node.closest('[hidden],.mark_answer,.xxt-answer-tag,.xxt-ocr-tag') &&
        !node.matches('input[type="text"][style*="display: none"],input[type="text"][style*="display:none"]');
    });
  }
  function countBlanks(el,title) {
    return blankFields(el).length || (String(title || '').match(/_{2,}|＿{2,}|…{2,}/g) || []).length;
  }
  function blankTarget(node) {
    if (!node.matches('.edui-editor')) return node;
    try {
      return node.querySelector('[contenteditable="true"]') || node.querySelector('iframe')?.contentDocument?.body;
    } catch { return null; }
  }
  function blankValue(node) {
    const target = blankTarget(node);
    const value = target?.value ?? target?.textContent ?? '';
    return value === target?.getAttribute('data-placeholder') ? '' : value.trim();
  }

  function fillBlank(question, answer) {
    const fields = blankFields(question.element);
    const parts = blankParts(answer,fields.length);
    if (!parts || !fields.length || (question.blankCount && fields.length!==question.blankCount)) return false;
    const writable = n=>n?.isConnected && !n.disabled && !n.readOnly;
    if (fields.some(n=>!writable(blankTarget(n)) || hasBlankText(blankValue(n)))) return false;
    for (const [i,node] of fields.entries()) {
      const target = blankTarget(node);
      if (!writable(target) || hasBlankText(blankValue(node)) || (activeFlow && !isSearching)) return false;
      const value = parts[i];
      if (node.matches('.edui-editor') && window.UE?.getEditor) {
        const editor = window.UE.getEditor(node.id);
        if (editor?.setContent) { editor.setContent(value); continue; }
      }
      if (target.matches('input,textarea')) {
        const proto = target.tagName==='TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
        const setter=Object.getOwnPropertyDescriptor(proto,'value')?.set;
        if (setter) setter.call(target,value);
        else target.value=value;
      } else target.textContent=value;
      target.dispatchEvent(new Event('input',{bubbles:true}));
      target.dispatchEvent(new Event('change',{bubbles:true}));
    }
    const verified = fields.every((node,i)=>node.isConnected && blankValue(node)===parts[i]);
    log(verified ? '[填答] 已核对 '+fields.length+' 个空' : '[填答] 填空回读不一致，请核对。');
    return verified;
  }

  // 清除当前作业页已选/已填答案（仅清理答案本身，不触碰题目元数据；考试预览禁止清空）
  function clearAllAnswers() {
    if (isExamPreviewPage()) { log('考试预览保留已有答案，请在页面上手动更改。'); return 0; }
    let cleared = 0;
    const roots=[...document.querySelectorAll('.questionLi,.singleQuesId,.TiMu,.divQuestion,[id^="sigleQuestionDiv"]')];
    const editable=selector=>[...document.querySelectorAll(selector)].filter(n=>{
      if (n.closest('#xxt-answer-panel,#xxt-float,#xxt-correction-review,.mark_answer')) return false;
      return !roots.length || n.closest('.questionLi,.singleQuesId,.TiMu,.divQuestion,[id^="sigleQuestionDiv"]');
    });
    for (const root of roots) {
      root.querySelectorAll('.xxt-answer-tag').forEach(tag=>tag.remove());
      if (!root.querySelector('.answerBg,ul.Zy_ulTop')) continue;
      root.querySelectorAll('.answerBg[aria-checked="true"],.answerBg [aria-checked="true"],ul.Zy_ulTop [aria-checked="true"]')
        .forEach(n=>n.setAttribute('aria-checked','false'));
      const id=root.id.match(/^question(\d+)$/)?.[1];
      if (id && pageAdapter?.kind==='homework') document.getElementById('answerSheet'+id)?.classList.remove('active');
    }

    // 取消 radio/checkbox 选中
    editable('input[type="radio"]:checked, input[type="checkbox"]:checked').forEach(input => {
      input.checked = false;
      input.dispatchEvent(new Event('change', { bubbles: true }));
      cleared++;
    });

    // 移除选项高亮样式 + 单/多选 check_answer / check_answer_dx
    editable('div.answerBg.cur, div.answerBg.checked, div.answerBg.selected').forEach(el => {
      el.classList.remove('cur', 'checked', 'selected');
      cleared++;
    });
    editable('span[class*="num_option"].check_answer, span[class*="num_option"].check_answer_dx').forEach(el => {
      el.classList.remove('check_answer', 'check_answer_dx');
      cleared++;
    });

    // 清除文本输入与富文本编辑区
    editable('input[type="text"]').forEach(input => {
      if (input.value) { input.value = ''; input.dispatchEvent(new Event('input', { bubbles: true })); cleared++; }
    });
    editable('textarea').forEach(ta => {
      if (ta.closest('#xxt-answer-panel, #xxt-float, #xxt-correction-review')) return;
      if (ta.value) { ta.value = ''; ta.dispatchEvent(new Event('input', { bubbles: true })); cleared++; }
    });
    editable('[contenteditable="true"]').forEach(el => {
      if (el.closest('#xxt-answer-panel, #xxt-float, #xxt-correction-review')) return;
      if (el.textContent.trim() || el.querySelector('img, svg, math')) { el.textContent = ''; cleared++; }
    });
    editable('iframe').forEach(frame => {
      try {
        const doc = frame.contentDocument;
        if (!doc?.body) return;
        const editors = doc.body.matches('[contenteditable="true"]') || doc.designMode === 'on'
          ? [doc.body] : [...doc.body.querySelectorAll('[contenteditable="true"]')];
        editors.forEach(body => {
          if (body.textContent.trim() || body.querySelector('img, svg, math')) {
            body.textContent = '';
            body.dispatchEvent(new doc.defaultView.Event('input', { bubbles: true }));
            cleared++;
          }
        });
      } catch { /* 跨域 iframe 不处理 */ }
    });

    // 仅清除真正的隐藏答案字段，保留 answerId/answerCount/answertype 等元数据
    editable('input[type="hidden"][name]').forEach(input => {
      const name = input.name || '';
      if (!/^answers?(?:\d+(?:_\d+)*|_\d+(?:_\d+)*|\[\d+\])?$/i.test(name)) return;
      if (input.value) { input.value = ''; cleared++; }
    });

    return cleared;
  }

  // 清空答案：仅清空当前作业页已填内容，不再自动重填（保留函数名兼容现有测试）
  async function reFillAll() {
    if (isSearching || activeFlow || correctionBusy) { log('当前任务尚未结束，请先停止再清空；已有答案已保留。'); return; }
    if (isExamPreviewPage()) { log('考试预览保留已有答案，请在页面上手动更改。'); return; }
    const cleared = clearAllAnswers();
    for (const el of document.querySelectorAll('.questionLi,.singleQuesId,.divQuestion,.TiMu')) selectionPlans.delete(el);
    questionResults.clear();
    currentIndex=totalCount=0;
    lastFlowError='';
    wasStopped=false;
    updateFloatBtn();
    log(`已清空 ${cleared} 处作答内容，如需重新填入可点「一键答题」。`);
  }

  // 一键填答所有已有答案的题目
  async function autoFillAll(onlyCorrected = false) {
    if (isSearching || activeFlow || correctionBusy) { log('当前任务尚未结束，请先停止后再填答。'); return; }
    isSearching = true;
    activeFlow = true;
    wasStopped = false;
    lastFlowError = '';
    pageAdapter?.reset?.();
    updateFloatBtn();
    try {
      if (pageAdapter?.prepareFill && !await pageAdapter.prepareFill()) return;
      return await fillAllPage(onlyCorrected === true);
    } catch(error) {
      if (!wasStopped) { lastFlowError = error.message; log('填答中断：' + error.message); }
    } finally { isSearching = false; activeFlow = false; updateFloatBtn(); }
  }

  async function fillAllPage(onlyCorrected = false) {
    pageAdapter?.reset?.();
    const settings = typeof chrome !== 'undefined' && chrome.runtime?.sendMessage ? await sendToBackground('getSettings') : {};
    selectCacheNamespace(settings);
    if (pageAdapter?.synchronizeExisting && !await pageAdapter.synchronizeExisting()) return;
    const questions = await extractQuestions(true);
    currentIndex=0;
    totalCount=questions.length;
    const cache = loadCache();
    let filled = 0, failed = 0, skipped = 0;
    const unresolved = [];

    log(`开始填答，共 ${questions.length} 题，缓存 ${Object.keys(cache).length} 条`);

    for (const q of questions) {
      if ((activeFlow && !isSearching) || pageAdapter?.isBlocked?.()) break;
      currentIndex=q.index;
      if (q.unreadable || !stillCurrent(q)) {unresolved.push(q.index);skipped++;continue;}
      // 已作答的题目跳过，避免重复点击导致取消选中
      const currentState = getAnswerState(q.element,q.type);
      if (currentState.answered || currentState.protected) {
        if (currentState.protected) unresolved.push(q.index);
        log(`[第${q.index}题] ${currentState.reason || '已有答案'}，跳过`);
        skipped++;
        continue;
      }

      const fixed = onlyCorrected ? corrections.lookup(correctionRecords,q,correctionScope) : null;
      const answer = onlyCorrected ? fixed?.answer : getCacheAnswer(q, cache);
      if (!answer) {
        unresolved.push(q.index);
        log(`[第${q.index}题] ${fixed?.error || (onlyCorrected ? '未匹配到纠正记录' : '尚无可填答案，请先搜题')}`);
        skipped++;
        continue;
      }

      if (onlyCorrected) logCacheHit(q.index, fixed);
      const ok = await autoFillAnswer(q, answer);
      if (ok) {
        log(`[第${q.index}题] ${answer}`);
        filled++;
      } else {
        if (isExamPreviewPage()) { unresolved.push(q.index);failed++;break; }
        // 重试一次（部分页面需要二次点击才能选中）
        await new Promise(r => setTimeout(r, 200));
        const ok2 = !shouldSkipQuestion(q.element,q.type) && await autoFillAnswer(q, answer);
        if (ok2) {
          log(`[第${q.index}题] ${answer} (重试成功)`);
          filled++;
        } else {
          unresolved.push(q.index);
          log(`[第${q.index}题] 填答失败: 题型=${q.type} 答案=${answer}`);
          failed++;
        }
      }

      if (settings.fastMode === false) await abortableDelay(200);
      else if ((filled+failed)%10===0) await abortableDelay(0);
    }

    if (unresolved.length && isSearching) markPending(unresolved,questions);
    const review = unresolved.length
      ? ' | '+(onlyCorrected ? '待核对纠正记录' : '待核对')+'：第 '+unresolved.join('、')+' 题。' : '';
    log(`填答完成: 成功 ${filled} | 失败 ${failed} | 跳过 ${skipped}`+review);
  }

  function showSummary() {
    let success = 0, fail = 0;
    const failList = [];

    questionResults.forEach((r, idx) => {
      if (r.status === 'success') success++;
      else { fail++; failList.push(idx); }
    });

    log(`📊 汇总: 成功 ${success} | 失败 ${fail}`);
    if (failList.length > 0) {
      log(`⚠ 失败: 第 ${failList.join(', ')} 题`);
    }
  }

  // ==================== OCR 手动识别 ====================

  async function ocrCurrentQuestions() {
    if (!window.xxtOcr) {
      log('❌ OCR 模块未加载，请刷新页面后重试');
      return;
    }

    if (!window.xxtOcr.isReady()) {
      log('❌ OCR 引擎未就绪（tesseract.js 或 html2canvas 未加载），请刷新页面后重试');
      return;
    }

    // 不走 extractQuestions（里面也会 OCR），直接拿 DOM 元素
    let qList = document.querySelectorAll('div[id^="question"].questionLi');
    if (qList.length === 0) qList = document.querySelectorAll('div[id^="question"]');
    if (qList.length === 0) qList = document.querySelectorAll('div[id^="sigleQuestionDiv"]');
    if (qList.length === 0) qList = document.querySelectorAll('.singleQuesId');
    if (qList.length === 0) qList = document.querySelectorAll('.TiMu.newTiMu');
    if (qList.length === 0) qList = document.querySelectorAll('.TiMu.divQuestion');
    if (qList.length === 0) qList = document.querySelectorAll('.divQuestion');

    if (qList.length === 0) {
      log('⚠ 未检测到题目');
      return;
    }

    log(`📷 发现 ${qList.length} 道题，开始 OCR 截图识别...`);
    let recognized = 0;

    for (let idx = 0; idx < qList.length; idx++) {
      const el = qList[idx];
      log(`[第${idx + 1}题] 📷 正在截图识别...`);

      let ocrTitle = null;
      const ocrOpts = [];

      // 截图识别题干区域
      const titleEl = questionHeading(el);
      if (titleEl) ocrTitle = await readQuestionHeading(titleEl,true);

      ocrOpts.push(...await recognizeQuestionOptions(el));

      if (ocrTitle || ocrOpts.length > 0) {
        recognized++;
        const display = [ocrTitle, ...ocrOpts].filter(Boolean).join(' | ');
        log(`[第${idx + 1}题] ✅ ${display.substring(0, 100)}${display.length > 100 ? '...' : ''}`);

        // 显示到页面上
        const oldTag = el.querySelector('.xxt-ocr-tag');
        if (oldTag) oldTag.remove();
        const tag = document.createElement('div');
        tag.className = 'xxt-ocr-tag';
        let tagHtml = '';
        if (ocrTitle) tagHtml += `<strong>题干:</strong> ${escapeHtml(ocrTitle)}`;
        if (ocrOpts.length > 0) {
          tagHtml += (ocrTitle ? '<br>' : '') + `<strong>选项:</strong> ` + ocrOpts.map(o => escapeHtml(o)).join(' | ');
        }
        tag.innerHTML = tagHtml;
        el.appendChild(tag);
      } else {
        log(`[第${idx + 1}题] ❌ OCR 未识别到文字`);
      }
    }

    log(`📊 OCR 完成: 成功识别 ${recognized}/${qList.length} 题`);
  }

  // ==================== 一键流程：OCR → 搜题 → 填答 ====================

  function redoItems() {
    if (!pageAdapter?.grade) return [];
    return [...document.querySelectorAll('.questionLi')].map((element,i)=>({
      element,index:i+1,grade:pageAdapter.grade(element),
      type:normalizeQuestionType(element.querySelector('.mark_name .colorShallow')?.textContent || '')
    }));
  }

  function validRedoChoice(question,answer) {
    if (!answer || !/^[A-Z]+$/.test(answer) || new Set(answer).size!==answer.length ||
        (/单选/.test(question.type) && answer.length!==1)) return false;
    const labels=choiceControls(question).map(o=>o.letter);
    return labels.length>=2 && new Set(labels).size===labels.length && [...answer].every(l=>labels.includes(l));
  }

  async function redoWrong(items) {
    const wrong=items.filter(q=>q.grade==='wrong');
    totalCount=wrong.length;
    currentIndex=0;
    questionResults.clear();
    const verified=[], pending=new Set();
    log('重做错题：共 '+totalCount+' 道，保留其余 '+(items.length-totalCount)+' 道。不会提交作业。');
    let settings;
    for (const item of wrong) {
      if (!isSearching) return;
      const {element,index,type}=item;
      currentIndex++;
      updateFloatBtn();
      try {
        if (!element.isConnected || pageAdapter.grade(element)!=='wrong' || !/单选|多选/.test(type)) throw Error('题型或批阅标记需人工核对');
        let answer=pageAdapter.publishedChoice(element);
        if (!answer) {
          if (!settings) {
            settings=await sendToBackground('getSettings');
            selectCacheNamespace(settings);
          }
          if (!isSearching) return;
          if (hasImageQuestion(element)) throw Error('图片题缺少明确公布答案');
          const parsed=await extractOneQuestion(element,index-1);
          answer=getCorrection(parsed)?.answer;
        }
        if (!isSearching) return;
        if (!validRedoChoice(item,answer)) throw Error('未找到能对应本题选项的公布或纠正答案');
        const q={...item,redo:true};
        const filled=await autoFillAnswer(q,answer);
        if (!isSearching) return;
        if (!filled) throw Error('网页未确认选中，请检查是否允许重做');
        verified.push({q,answer});
      } catch (error) {
        pending.add(index);
        questionResults.set(index,{status:'fail',answer:null});
        log('[第'+index+'题] '+error.message);
      }
      if (currentIndex%10===0) await abortableDelay(16);
    }
    if (!isSearching) return;
    await abortableDelay(150);
    if (!isSearching) return;
    for (const {q,answer} of verified) {
      const id=q.element.id.match(/^question(\d+)$/)?.[1];
      const card=id && document.getElementById('answerSheet'+id);
      const ok=q.element.isConnected && matchesChoice(choiceControls(q),[...answer]) &&
        (!card || card.classList.contains('active'));
      if (!ok) pending.add(q.index);
      questionResults.set(q.index,{status:ok?'success':'fail',answer});
    }
    if (pending.size) {
      lastFlowError=pending.size+' 道错题未确认';
      log('请核对第 '+[...pending].sort((a,b)=>a-b).join('、')+' 题。');
    }
    log('重做错题：已核对选中 '+(totalCount-pending.size)+'/'+totalCount+'，待核对 '+pending.size+'。未提交。');
  }

  // 批阅结果只用于主动重做。普通答题按实际作答状态判断，不读取批阅标记。
  async function redoWrongFlow() {
    if (!pageAdapter?.grade || isSearching || activeFlow || correctionBusy) return;
    activeFlow = isSearching = true;
    wasStopped = false;
    lastFlowError = '';
    try {
      pageAdapter.reset?.();
      await redoWrong(redoItems());
    } catch (err) {
      if (!wasStopped) { lastFlowError = err.message; log('重做中断：' + err.message); }
    } finally {
      activeFlow = isSearching = false;
      updateFloatBtn();
    }
  }

  async function oneClickFlow() {
    if (isSearching || activeFlow || correctionBusy) return;
    flowStats={start:performance.now(),requests:0,images:0,fill:0,calls:0};
    activeFlow = true;
    isSearching = true;
    wasStopped = false;
    lastFlowError = '';
    currentIndex = 0;
    totalCount = 0;
    let searchQueue = Promise.resolve();
    updateFloatBtn();
    try {
    pageAdapter?.reset?.();
    if (pageAdapter?.prepareFill && !await pageAdapter.prepareFill()) return;
    const settings = await sendToBackground('getSettings');
    selectCacheNamespace(settings);
    if (pageAdapter?.synchronizeExisting && !await pageAdapter.synchronizeExisting()) return;
    log(settings.provider === 'chatgpt' ? `当前服务：ChatGPT 订阅（${settings.chatgptModel || '未选模型'}）` : `当前服务：API（${settings.model || '默认模型'}）`);
    const localOnly = settings.provider !== 'chatgpt' && !settings.apiKey;
    if (localOnly) log('未配置 API Key，将填入本地已有答案。');

    // 获取题目 DOM 元素
    let qList = document.querySelectorAll('div[id^="question"].questionLi');
    if (qList.length === 0) qList = document.querySelectorAll('div[id^="question"]');
    if (qList.length === 0) qList = document.querySelectorAll('div[id^="sigleQuestionDiv"]');
    if (qList.length === 0) qList = document.querySelectorAll('.singleQuesId');
    if (qList.length === 0) qList = document.querySelectorAll('.TiMu.newTiMu');
    if (qList.length === 0) qList = document.querySelectorAll('.TiMu.divQuestion');
    if (qList.length === 0) qList = document.querySelectorAll('.divQuestion');

    if (qList.length === 0) {
      log('⚠ 未检测到题目');
      return;
    }

    if (!isSearching) return;
    totalCount = qList.length;
    currentIndex = 0;
    questionResults.clear();
    updateFloatBtn();

    log(`🚀 一键流程启动，共 ${totalCount} 题`);
    const pageBatch = settings.fastMode === true;
    log(pageBatch ? '─── 整页合并请求，按题号分别填答 ───' : '─── 识别、搜题、填答同步进行 ───');
    if (!pageBatch) log(`未开启整页合并：逐题请求；非缓存题之间按设置等待 ${getQuestionDelay(settings)}ms。`);
    if(pageBatch && settings.provider!=='chatgpt') log(`API 每次输出上限 ${settings.apiMaxTokens ?? 1000}，按容量自动分批；简答题保留单题输出空间。`);

    const delay = getQuestionDelay(settings);
    let ocrSuccess = 0;
    let searchSuccess = 0, filled = 0, failed = 0;

    async function fillRecognized(item, i) {
      if (!isSearching || !item.answer || shouldSkipQuestion(item.el, item.questionType)) return;
      const fillStart = Date.now();
      const question={index:i+1,signature:item.signature,title:item.ocrTitle,type:item.questionType,options:item.ocrOpts,
        blankCount:item.blankCount || 0,element:item.el,imageKey:item.imageKey,vision:item.vision,imageSignature:item.imageSignature};
      const correction=corrections?.lookup(correctionRecords,question,correctionScope);
      if (correction?.error && !(item.modelAlternative && corrections.allowsAlternative(question,item.answer,correction.rejectedChoices))) {
        item.answer=null;item.retryAllowed=false;log(`[第${i+1}题] ${correction.error}`);return;
      }
      if (correction?.answer) item.answer=correction.answer;
      item.fillAttempted=true;
      const ok = await autoFillAnswer(question, item.answer);
      item.fillFailed = !ok;
      if (!isSearching) return;
      if (ok) {
        filled++;
        if (flowStats?.previewBatch) { flowStats.confirmed++; updateFloatBtn(); }
        log(`[第${i + 1}题] ✅ 已填答: ${item.answer}（填入 ${Date.now() - fillStart}ms）`);
      }
      else { failed++; log(`[第${i + 1}题] ❌ 填答失败，结束时补查`); }
    }

    async function processRecognized(item, i) {
      if (!isSearching) return;
        if (shouldSkipQuestion(item.el, item.questionType)) {
          log(`[第${i + 1}题] 已答过（${item.answerState?.reason || "已有答案"}），跳过`);
          return;
        }

        if (!item.ocrTitle) {
          log(`[第${i + 1}题] ⏭ 题干识别失败，跳过（请核对预览或 OCR 结果）`);
          return;
        }

        if (/单选|多选|判断/.test(item.questionType || '') && item.ocrOpts.length < 2) {
          log(`[第${i + 1}题] 选项识别不完整，跳过该题`);
          return;
        }

        // 查缓存
        const cacheQuestion = { signature:item.signature,title: item.ocrTitle, type: item.questionType,
          options: item.ocrOpts, blankCount: item.blankCount || 0, imageKey:item.imageKey,vision:item.vision,element:item.el,imageSignature:item.imageSignature };
        if (!stillCurrent(cacheQuestion)) {item.retryAllowed=false;return;}
        const hit = getCacheResult(cacheQuestion);
        if (hit) {
          const cached = hit.answer;
          item.answer = cached;
          logCacheHit(i + 1, hit);
          questionResults.set(i + 1, { status: 'success', answer: cached });
          renderAnswerTag({ element: item.el }, { answer: cached });
          searchSuccess++;
          await fillRecognized(item, i);
          return;
        }

        if (localOnly) { item.retryAllowed=false; log(`[第${i+1}题] 本机没有可填答案。`); return; }
        log(`[第${i + 1}题] 🔍 [${item.questionType || '未知'}] 搜索答案...`);
        const result = await solveWithRetry(cacheQuestion, i + 1, 2, true);

        if (!isSearching) return;

        if (!stillCurrent(cacheQuestion)) {item.retryAllowed=false;return;}
        if (!result.error && !isUsableAnswer(cacheQuestion, result.answer)) result.error = '返回答案为空或只有分隔符，请重新搜题';
        if (result.error) {
          item.retryAllowed = result.repairable;
          log(`[第${i + 1}题] ❌ 搜索失败: ${result.error}`);
          questionResults.set(i + 1, { status: 'fail', answer: null });
          return;
        }

        item.modelAlternative = result.modelAlternative === true;
        log(`[第${i + 1}题] ✅ ${item.modelAlternative ? '排除错项后的模型候选（未核实）' : '答案'}: ${result.answer}`);
        if (!item.modelAlternative) setCacheAnswer(cacheQuestion, result.answer);
        questionResults.set(i + 1, { status: 'success', answer: result.answer });
        renderAnswerTag({ element: item.el }, result);
        searchSuccess++;

        // 存到 ocrResults 中供填答使用
        item.answer = result.answer;
        await fillRecognized(item, i);

        if (i < qList.length - 1 && isSearching) {
          await abortableDelay(delay);
        }
    }

    async function processPageBatch(items) {
      const candidates = [];
      // In preview, overlap one model request with the previous group's
      // serial save queue. No two requests or two saves run in parallel.
      const pipeline=isExamPreviewPage() && items.every(item=>item.answerState?.answered ||
        item.answerState?.protected || (!item.imageKey && /单选|多选|判断/.test(item.questionType)));
      if (isExamPreviewPage()) {
        flowStats.previewBatch=true;
        flowStats.confirmed=items.filter(item=>item.answerState?.answered && !item.answerState.protected).length;
        updateFloatBtn();
      }
      let pendingFills=[];
      async function drainFills() {
        const group=pendingFills;
        pendingFills=[];
        for (const {item,i,answer} of group) {
          if (!isSearching) return;
          if (shouldSkipQuestion(item.el,item.questionType)) continue;
          item.answer=answer;
          questionResults.set(i+1,{status:'success',answer});
          renderAnswerTag({element:item.el},{answer});
          searchSuccess++;
          await fillRecognized(item,i);
        }
      }
      let cache, revision;
      for (const [i,item] of items.entries()) {
        if (!isSearching) return;
        if (shouldSkipQuestion(item.el,item.questionType)) continue;
        const q = {id:String(i + 1),signature:item.signature,title:item.ocrTitle,options:item.ocrOpts || [],type:item.questionType,blankCount:item.blankCount || 0,imageKey:item.imageKey,vision:item.vision,element:item.el,imageSignature:item.imageSignature};
        if (!q.title || !/^(单选题|多选题|判断题|填空题|简答题|论述题|问答题)$/.test(q.type) || (/单选|多选|判断/.test(q.type) && q.options.length < 2)) continue;
        if (!stillCurrent(q)) {item.retryAllowed=false;continue;}
        // Reuse a read-only snapshot between hits. Our writes and other tabs
        // invalidate it immediately. Periodically check same-tab callers too.
        if (!cache || revision!==cacheRevision || i%16===0) {
          cache=readCache();
          revision=cacheRevision;
        }
        const hit = getCacheResult(q,cache);
        if (hit) {
          const cached = hit.answer;
          logCacheHit(i + 1, hit);
          pendingFills.push({item,i,answer:cached});
          if (!pipeline) {
            await drainFills();
          }
        } else if (localOnly) {
          item.retryAllowed=false;
          log(`[第${i+1}题] 本机没有可填答案。`);
        } else candidates.push({item,i,q});
      }
      const chunks = [];
      let chunk = [];
      for (const candidate of candidates) {
        const next = [...chunk,candidate];
        const fits=globalThis.XxtApiProviders?.batchFits
          ? globalThis.XxtApiProviders.batchFits(settings,next.map(c=>({id:c.q.id,title:c.q.title,options:c.q.options,type:c.q.type,blankCount:c.q.blankCount,...(c.q.imageKey?{imageKey:c.q.imageKey,vision:c.q.vision}:{})})))
          : settings.provider==='chatgpt' && next.length<=100 && JSON.stringify(next.map(c=>({id:c.q.id,title:c.q.title,options:c.q.options,type:c.q.type,blankCount:c.q.blankCount,...(c.q.imageKey?{imageKey:c.q.imageKey,vision:c.q.vision}:{})}))).length<=28000 && next.filter(c=>/简答|论述|问答/.test(c.q.type)).length<=3;
        if (chunk.length && !fits) {
          chunks.push(chunk); chunk = [];
        }
        chunk.push(candidate);
      }
      if (chunk.length) chunks.push(chunk);
      for (const [batchIndex,group] of chunks.entries()) {
        if (!isSearching) return;
        const active = group.filter(c=>stillCurrent(c.q) && !shouldSkipQuestion(c.item.el,c.item.questionType));
        if (!active.length) continue;
        if (active.length === 1 || JSON.stringify(active.map(c=>({title:c.q.title,options:c.q.options,type:c.q.type}))).length > 28000) {
          await drainFills();
          for (const c of active) { if (!isSearching) return; await processRecognized(c.item,c.i); }
          continue;
        }
        log(`📨 第 ${batchIndex + 1}/${chunks.length} 批：合并 ${active.length} 道题，等待模型完整回答...`);
        const started = Date.now();
        let result, responded;
        const payload=active.map(({q})=>({id:q.id,title:q.title,options:q.options,type:q.type,blankCount:q.blankCount,...(q.imageKey?{imageKey:q.imageKey,vision:q.vision}:{})}));
        for (let attempt = 0; attempt < 3 && isSearching; attempt++) {
          const request=sendToBackground('solveBatch',{questions:payload})
            .catch(error=>({error:error.message})).finally(()=>{responded=Date.now();});
          try {
            if (pendingFills.length) await drainFills();
          } catch(error) {
            stopSearch();
            await request;
            log('填答异常，已取消下一批：'+error.message);
            return;
          }
          result=await request;
          if (!isSearching || !result?.error || result.retryExhausted || !isTemporarySolveError(result.error) || attempt === 2) break;
          const wait = [5000,15000][attempt];
          log(`⏳ 批量请求暂时失败，等待 ${wait/1000} 秒后重试（${attempt+1}/2）`);
          await abortableDelay(wait);
        }
        if (!isSearching) return;
        log(`📩 该批等待 ${((responded-started)/1000).toFixed(1)} 秒，开始按题号核对`);
        if (!result || result.error) {
          const error = result?.error || '批量响应为空';
          if(settings.provider!=='chatgpt' && /被截断/.test(error) && active.length>1) {
            const middle=Math.ceil(active.length/2);
            chunks.splice(batchIndex+1,0,active.slice(0,middle),active.slice(middle));
            log('本批输出被截断，保持输出上限不变，拆成更小批次重试。');
            continue;
          }
          for (const c of active) {
            c.item.retryAllowed = !result?.retryExhausted && canRepairSolveError(error);
            questionResults.set(c.i+1,{status:'fail',answer:null});
          }
          log(result?.retryExhausted ? `⚠ 接口重试已用尽，保留该批题目待核对：${error}` : `⚠ 批量请求失败：${error}；可重试的漏题将在末尾单独补查。`);
          continue;
        }
        const received = Array.isArray(result.results) ? result.results : [];
        const expected = new Set(active.map(c=>c.q.id));
        const byId = new Map(received.map(r=>[r?.id,r?.answer]));
        const validIds = byId.size === received.length && received.every(r=>expected.has(r?.id));
        const fallback = [];
        const ready=[];
        // Write the validated group before awaiting any site save. Never hold
        // a writable cache snapshot across asynchronous page operations.
        const batchCache=loadCache();
        for (const c of active) {
          if (!isSearching) return;
          if (!stillCurrent(c.q) || shouldSkipQuestion(c.item.el,c.item.questionType)) continue;
          const answer = validIds ? byId.get(c.q.id) : null;
          if (!isUsableAnswer(c.q,answer)) { fallback.push(c); continue; }
          setCacheAnswer(c.q,answer,batchCache);
          ready.push({item:c.item,i:c.i,answer});
        }
        if (ready.length) saveCache(batchCache);
        pendingFills=ready;
        if (!pipeline || fallback.length) await drainFills();
        for (const c of fallback) {
          if (!isSearching) return;
          log(`[第${c.i+1}题] 批量答案缺失或无效，转为单题补问`);
          await processRecognized(c.item,c.i);
        }
      }
      await drainFills();
    }

      // 阶段1: OCR 识别所有题目
      const ocrResults = [];
      for (let idx = 0; idx < qList.length; idx++) {
        if (!isSearching) break;
        currentIndex = idx + 1;
        updateFloatBtn();

        const el = qList[idx];
        log(`[第${currentIndex}题] 📖 识别题目...`);

        let ocrTitle = null;
        const ocrOpts = [];
        let questionType = '';

        // 优先从 DOM 提取题型（比 OCR 更可靠）
        const domTypeSpan = el.querySelector('span.colorShallow, .colorShallow, span.newZy_TItle');
        if (domTypeSpan) {
          questionType = domTypeSpan.textContent.trim().replace(/[()（）\[\]【】]/g, '');
        }
        if (!questionType) {
          const domH3 = el.querySelector('h3.mark_name, .mark_name, h3[class*="mark"]');
          if (domH3) {
            const ts = domH3.querySelector('span.colorShallow, .colorShallow');
            if (ts) questionType = ts.textContent.trim().replace(/[()（）\[\]【】]/g, '');
          }
        }
        if (!questionType) {
          const allText = el.textContent;
          const tm = allText.match(/[\[【\(（]?\s*(单选题|多选题|判断题|填空题|简答题|论述题|问答题)\s*[\]】\)）]?/);
          if (tm) questionType = tm[1];
        }

        questionType = normalizeQuestionType(questionType);
        const earlyAnswerState = getAnswerState(el, questionType);
        if (earlyAnswerState.protected) {
          ocrResults.push({el,questionType,ocrTitle:'',ocrOpts:[],answered:false,answerState:earlyAnswerState});
          log(`[第${currentIndex}题] ${earlyAnswerState.reason}`);
          continue;
        }
        if (questionType && earlyAnswerState.answered) {
          ocrResults.push({el, questionType, ocrTitle: '', ocrOpts: [], answered: true, answerState: earlyAnswerState});
          log(`[第${currentIndex}题] 已答过（${earlyAnswerState.reason}），直接跳过识别`);
          continue;
        }

        const titleEl = questionHeading(el);
        const titleBody = stemBody(titleEl);
        if (hasImageQuestion(el,titleEl,titleBody)) {
          try{
            const q=await readImageQuestion(el,idx);if(!isSearching)break;
            const item={...q,el,questionType:q.type,ocrTitle:q.title,ocrOpts:q.options};ocrResults.push(item);ocrSuccess++;
            log(`[第${currentIndex}题] 原图已就绪：${q.vision.length} 张，题干和选项直接看图，不采用 OCR 猜测公式。`);
            if(!pageBatch)searchQueue=searchQueue.then(()=>processRecognized(item,idx)).catch(error=>{item.retryAllowed=canRepairSolveError(error.message);if(isSearching)log(`[第${idx+1}题] ${error.message}`);});
          }catch(error){if(isSearching)log(`[第${currentIndex}题] 原图读取失败，未退回失真的 OCR 答案：${error.message}`);ocrResults.push({el,questionType,ocrTitle:'',ocrOpts:[],retryAllowed:false});}
          continue;
        }

        const signature = questionSignature(el);
        // 普通文字直接读取；加密字体、图片和公式仍截图识别。
        if (titleEl) {
          try {
            ocrTitle = await readQuestionHeading(titleEl,false,titleBody);
          } catch (e) {
            log(`[第${currentIndex}题] 截图识别失败，检查是否有可读题干`);
          }
          if (ocrTitle) {
            // 如果 DOM 没提取到题型，从 OCR 文本补充
            if (!questionType) {
              const typeMatch = ocrTitle.match(/[\[【\(（]?\s*(单选题|多选题|判断题|填空题|简答题|论述题|问答题)\s*[\]】\)）]?/);
              if (typeMatch) questionType = typeMatch[1];
            }
          }
        }

        if (!isSearching) break;
        ocrOpts.push(...await recognizeQuestionOptions(el));
        if (!isSearching) break;

        if (!questionType) {
          questionType = guessQuestionType(el, ocrOpts);
        }

        const ocrBlankCount = questionType.includes('填空') ? countBlanks(el,ocrTitle) : 0;

        if (ocrTitle || ocrOpts.length > 0) {
          ocrSuccess++;
          log(`[第${currentIndex}题] ✅ ${ocrTitle ? ocrTitle.substring(0, 50) : '(无题干)'}`);
        }

        // 显示 OCR 结果到页面
        const oldTag = el.querySelector('.xxt-ocr-tag');
        if (oldTag) oldTag.remove();
        const tag = document.createElement('div');
        tag.className = 'xxt-ocr-tag';
        let tagHtml = '';
        if (ocrTitle) tagHtml += `<strong>题干:</strong> ${escapeHtml(ocrTitle)}`;
        if (ocrOpts.length > 0) {
          tagHtml += (ocrTitle ? '<br>' : '') + `<strong>选项:</strong> ` + ocrOpts.map(o => escapeHtml(o)).join(' | ');
        }
        tag.innerHTML = tagHtml;
        el.appendChild(tag);

        const answerState = getAnswerState(el, questionType);
        const item = {el, signature, ocrTitle, ocrOpts, questionType, answered: answerState.answered, answerState, blankCount: ocrBlankCount};
        ocrResults.push(item);
        if (!pageBatch) searchQueue = searchQueue.then(() => processRecognized(item, idx)).catch(error => {
          item.retryAllowed = canRepairSolveError(error.message);
          questionResults.set(idx + 1, {status: 'fail', answer: null});
          if (isSearching) log(`[第${idx + 1}题] ❌ 处理失败: ${error.message}`);
        });
      }

      log(`📊 识别完成: ${ocrSuccess}/${totalCount} 题（已答题无需重复识别）`);

      // 等待已识别题目的串行请求队列；OCR 与模型等待时间可以重叠。
      if (pageBatch && isSearching) await processPageBatch(ocrResults);
      if (isSearching) log('📨 题目识别完成，等待剩余答案并填答...');
      await searchQueue;
      if (!isSearching) return;
      log(`📊 搜题完成: 成功 ${searchSuccess} 题`);

      if (!isSearching) return;
      log(`📊 填答完成: 成功 ${filled} | 失败 ${failed}`);
      const repair = await repairUnanswered(ocrResults, {fill: true, delay});
      if (isSearching) {
        markPending(repair.remaining,ocrResults);
        const seconds=ms=>(ms/1000).toFixed(1);
        const {start,requests,images,fill,calls}=flowStats;
        log(`⏱ 总计 ${seconds(performance.now()-start)} 秒，搜题 ${calls} 次共 ${seconds(requests)} 秒，图片读取 ${seconds(images)} 秒，填答与确认 ${seconds(fill)} 秒（各阶段可能重叠）`);
        log(repair.remaining.length ? '⚠ 流程结束，仍有漏题需要检查。' : '🎉 一键流程全部完成！');
        showSummary();
      }
    } catch (err) {
      if (!wasStopped) { lastFlowError = err.message; log('❌ 运行错误: ' + err.message); }
    } finally {
      isSearching = false;
      if (window.__xxtDelayResolve) window.__xxtDelayResolve();
      await searchQueue;
      flowStats=null;
      activeFlow = false;
      if (!wasStopped) totalCount = currentIndex;
      updateFloatBtn();
    }
  }

  // ==================== 浮动 UI ====================

  const TOOLS_COLLAPSED_KEY = 'xxt_tools_collapsed_v1';

  function createFloatUI() {
    const modeLabel = pageAdapter?.kind === 'exam' ? '考试' : '作业';
    const shortVer = PLUGIN_VERSION.replace(/-local$/, '');
    let toolsCollapsed = false;
    try { toolsCollapsed = localStorage.getItem(TOOLS_COLLAPSED_KEY) === '1'; } catch {}

    const container = document.createElement('div');
    container.id = 'xxt-float';
    container.setAttribute('data-xxt-theme', resolveUiTheme(uiThemeMode));
    container.innerHTML = `
      <div id="xxt-float-header">
        <div class="xxt-header-left">
          <span id="xxt-float-dot" class="xxt-status-dot"></span>
          <span id="xxt-float-title">学习通助手<span class="xxt-title-sep"> · </span><span class="xxt-mode-badge">${modeLabel}</span></span>
          <span id="xxt-float-capsule-info" class="xxt-capsule-info"></span>
        </div>
        <div class="xxt-header-right">
          <button id="xxt-float-theme" type="button" class="xxt-theme-pill" title="切换配色"></button>
          <button id="xxt-float-toggle" type="button" title="最小化为胶囊">—</button>
        </div>
      </div>
      <div id="xxt-float-body">
        <div class="xxt-status-meta">
          <div id="xxt-float-status">就绪 · v${shortVer}</div>
          <span id="xxt-float-count">v${shortVer}</span>
        </div>
        <div class="xxt-progress-track"><div id="xxt-float-progress-bar"></div></div>
        <div id="xxt-float-actions">
          <button id="xxt-float-oneclick" type="button" class="xxt-btn-hero">一键答题</button>
          <button id="xxt-float-redo" type="button" class="xxt-btn xxt-btn-reuse" hidden title="只处理判错的选择题，优先使用本页公布的正确答案，其次使用本机纠正记录，不提交">重做错题</button>
          <div id="xxt-float-tools" class="xxt-tools-area${toolsCollapsed ? ' xxt-collapsed' : ''}">
            <div class="xxt-tools-grid">
              <button id="xxt-float-preview" type="button" class="xxt-btn xxt-btn-sub">检查抓题</button>
              <button id="xxt-float-start" type="button" class="xxt-btn xxt-btn-sub">搜题</button>
              <button id="xxt-float-fill" type="button" class="xxt-btn xxt-btn-sub">填答</button>
              <button id="xxt-float-refill" type="button" class="xxt-btn xxt-btn-sub xxt-btn-clear" title="${pageAdapter?.kind==='homework'?'清空本页可编辑答案，包括已判对题。只改错题请直接点「重做错题」':'清空本页可编辑答案'}">清空答案</button>
            </div>
            ${corrections && pageAdapter?.kind === 'exam' ? '<button id="xxt-float-reuse" type="button" class="xxt-btn xxt-btn-reuse">只填纠正答案</button>' : ''}
          </div>
          <div class="xxt-bottom-row">
            ${corrections
              ? `<div class="xxt-answer-split"><button id="xxt-float-answers" type="button" class="xxt-split-main">答案与纠正</button><button id="xxt-float-correct" type="button" class="xxt-split-edit" title="打开并展开手动纠正">纠错</button></div>`
              : `<button id="xxt-float-answers" type="button" class="xxt-btn xxt-btn-answer-full">答案与纠正</button>`}
            <button id="xxt-float-more-toggle" type="button" class="xxt-icon-toggle${toolsCollapsed ? '' : ' xxt-expanded'}" aria-expanded="${!toolsCollapsed}" title="${toolsCollapsed ? '展开工具' : '收起工具'}">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
            </button>
          </div>
        </div>
        <div id="xxt-float-log-wrap">
          <button id="xxt-float-log-toggle" type="button" aria-expanded="false">
            <span id="xxt-float-log-latest">运行日志 · 已就绪</span>
            <span id="xxt-float-log-label">详情</span>
          </button>
          <div id="xxt-float-log"></div>
        </div>
      </div>
    `;
    document.body.appendChild(container);
    applyUiTheme();

    const resultStatus=container.querySelector('#xxt-float-status');
    resultStatus.addEventListener('click',locatePending);
    resultStatus.addEventListener('keydown',event=>{
      if (resultStatus.hasAttribute('role') && (event.key==='Enter' || event.key===' ')) {
        event.preventDefault();
        locatePending();
      }
    });
    document.getElementById('xxt-float-toggle').addEventListener('click', toggleMinimize);
    document.getElementById('xxt-float-theme').addEventListener('click', () => {
      const next = UI_THEME_ORDER[(UI_THEME_ORDER.indexOf(uiThemeMode) + 1) % UI_THEME_ORDER.length];
      saveUiTheme(next);
      log(`外观已切换：${UI_THEME_META[next].label}`);
    });
    document.getElementById('xxt-float-more-toggle').addEventListener('click', () => {
      const tools = document.getElementById('xxt-float-tools');
      const btn = document.getElementById('xxt-float-more-toggle');
      const collapsed = tools.classList.toggle('xxt-collapsed');
      btn.classList.toggle('xxt-expanded', !collapsed);
      btn.setAttribute('aria-expanded', String(!collapsed));
      btn.title = collapsed ? '展开工具' : '收起工具';
      try { localStorage.setItem(TOOLS_COLLAPSED_KEY, collapsed ? '1' : '0'); } catch {}
    });
    document.getElementById('xxt-float-log-toggle').addEventListener('click', () => {
      const wrap = document.getElementById('xxt-float-log-wrap');
      const btn = document.getElementById('xxt-float-log-toggle');
      const label = document.getElementById('xxt-float-log-label');
      const open = wrap.classList.toggle('xxt-log-open');
      btn.setAttribute('aria-expanded', String(open));
      if (label) label.textContent = open ? '收起' : '详情';
    });
    document.getElementById('xxt-float-start').addEventListener('click', () => {
      if (isSearching) {
        stopSearch();
      } else {
        startSearch();
      }
    });
    document.getElementById('xxt-float-preview').addEventListener('click', ()=>previewQuestions().catch(error=>log('检查抓题失败：'+error.message)));
    document.getElementById('xxt-float-oneclick').addEventListener('click', () => {
      if (isSearching) {
        stopSearch();
      } else {
        oneClickFlow();
      }
    });
    document.getElementById('xxt-float-answers').addEventListener('click', toggleAnswerPanel);
    document.getElementById('xxt-float-correct')?.addEventListener('click', async () => {
      if (!answerPanelVisible) await toggleAnswerPanel();
      else {
        selectCacheNamespace(await sendToBackground('getSettings'));
        await renderAnswerPanel(document.getElementById('xxt-answer-panel'));
      }
      const first=document.querySelector('#xxt-answer-panel details');
      if(first) first.open=true;
    });
    document.getElementById('xxt-float-fill').addEventListener('click', () => autoFillAll(false));
    const redo=document.getElementById('xxt-float-redo');
    const refreshRedo=()=>{
      const candidates=new Set([...document.querySelectorAll('.mark_answer .marking_cuo')].map(n=>n.closest('.questionLi')));
      const count=[...candidates].filter(el=>el && pageAdapter.grade(el)==='wrong').length;
      redo.hidden=!count;
      if (count) redo.textContent='重做错题（'+count+'）';
    };
    if (pageAdapter?.grade) {
      refreshRedo();
      const observer=new MutationObserver(changes=>{
        const marks='.marking_cuo,.marking_dui';
        if (changes.some(change=>{
          if (change.type==='attributes') {
            const el=change.target;
            return el.matches(marks) || el.matches('.mark_answer,.questionLi') ||
              (el.closest('.mark_answer') && (el.querySelector(marks) || /\bmarking_(cuo|dui)\b/.test(change.oldValue)));
          }
          return [...change.addedNodes,...change.removedNodes].some(n=>
            n.matches?.(marks) || n.querySelector?.(marks));
        })) refreshRedo();
      });
      observer.observe(document.body,{childList:true,subtree:true,attributeOldValue:true,
        attributeFilter:['class','style','hidden','aria-hidden']});
      redo.addEventListener('click',redoWrongFlow);
    }
    document.getElementById('xxt-float-reuse')?.addEventListener('click', ()=>autoFillAll(true));
    document.getElementById('xxt-float-refill').addEventListener('click', reFillAll);

    makeDraggable(container, document.getElementById('xxt-float-header'));
  }

  function toggleMinimize() {
    const root = document.getElementById('xxt-float');
    const body = document.getElementById('xxt-float-body');
    const toggle = document.getElementById('xxt-float-toggle');
    if (!root || !body || !toggle) return;
    const isMinimized = body.style.display === 'none';
    body.style.display = isMinimized ? 'block' : 'none';
    root.classList.toggle('xxt-minimized', !isMinimized);
    toggle.textContent = isMinimized ? '—' : '展开';
    toggle.title = isMinimized ? '最小化为胶囊' : '展开面板';
  }

  function updateFloatBtn() {
    const btn = document.getElementById('xxt-float-start');
    const status = document.getElementById('xxt-float-status');
    if (!btn) return;

    const hero = document.getElementById('xxt-float-oneclick');
    const dot = document.getElementById('xxt-float-dot');
    const countEl = document.getElementById('xxt-float-count');
    const bar = document.getElementById('xxt-float-progress-bar');
    const capsule = document.getElementById('xxt-float-capsule-info');
    const shortVer = PLUGIN_VERSION.replace(/-local$/, '');
    const stopping = activeFlow && !isSearching;
    if (!lastFlowError && pendingTargets.length) pendingTargets=[];
    const pendingCount=pendingTargets.length;
    const canLocate=!activeFlow && !isSearching && !wasStopped && pendingCount && lastFlowError.endsWith('待核对');
    if (canLocate && status) {
      status.setAttribute('role','button');
      status.tabIndex=0;
      status.title='点击定位待核对题目，再点跳到下一处';
      status.style.cursor='pointer';
      status.style.textDecoration='underline';
    } else if (status?.hasAttribute('role')) {
      for (const name of ['role','tabindex','title']) status.removeAttribute(name);
      status.style.cursor='';
      status.style.textDecoration='';
    }
    const redo=document.getElementById('xxt-float-redo');
    if (redo) redo.disabled=activeFlow || isSearching || correctionBusy;

    btn.disabled = stopping;
    if (hero) {
      hero.disabled = stopping;
      hero.classList.toggle('running', isSearching && !stopping);
      hero.textContent = stopping ? '停止中…' : (isSearching ? '停止答题' : '一键答题');
    }
    if (dot) dot.classList.toggle('running', isSearching || stopping);

    const pct = totalCount > 0 ? Math.min(100, Math.round((currentIndex / totalCount) * 100)) : 0;
    if (stopping) {
      btn.textContent = '停止中…';
      status.textContent = '正在停止，请稍候';
      if (countEl) countEl.textContent = totalCount > 0 ? `${currentIndex}/${totalCount}` : '…';
      if (capsule) capsule.textContent = '停止中…';
    } else if (isSearching) {
      btn.textContent = '停止';
      btn.classList.add('running');
      status.textContent = totalCount > 0 ? `正在答题… ${currentIndex}/${totalCount}` : '正在准备…';
      if (countEl) countEl.textContent = totalCount > 0 ? `${currentIndex}/${totalCount}` : '…';
      if (bar) { bar.style.width = `${Math.max(12, pct)}%`; bar.classList.add('active'); }
      if (capsule) capsule.textContent = totalCount > 0 ? `答题中 ${currentIndex}/${totalCount}` : '答题中…';
      if (flowStats?.previewBatch) {
        const progress=flowStats.confirmed+'/'+totalCount;
        status.textContent='正在答题 · 已保存';
        if (countEl) countEl.textContent=progress;
        if (capsule) capsule.textContent='已保存 '+progress;
        if (bar) bar.style.width=(100*flowStats.confirmed/Math.max(1,totalCount))+'%';
      }
    } else {
      btn.textContent = '搜题';
      btn.classList.remove('running');
      if (bar) bar.classList.remove('active');
      if (capsule) capsule.textContent = '';
      if (wasStopped) {
        status.textContent = `已停止 ${currentIndex}/${totalCount}，可重新开始`;
        if (countEl) countEl.textContent = totalCount > 0 ? `${currentIndex}/${totalCount}` : `v${shortVer}`;
        if (bar) bar.style.width = `${pct}%`;
      } else if (lastFlowError) {
        status.textContent = lastFlowError.endsWith('待核对') ? lastFlowError : '已暂停：' + lastFlowError;
        const pending = lastFlowError.endsWith('待核对') && pendingCount>0;
        if (countEl) countEl.textContent = pending ? '点左侧定位' : '异常';
        if (bar) bar.style.width = pending ? (100*Math.max(0,totalCount-pendingCount)/Math.max(1,totalCount))+'%' : `${pct}%`;
      } else if (currentIndex > 0) {
        status.textContent = `完成 ${totalCount}/${totalCount}`;
        if (countEl) countEl.textContent = `${totalCount}/${totalCount}`;
        if (bar) bar.style.width = '100%';
      } else {
        status.textContent = `就绪 · v${shortVer}`;
        if (countEl) countEl.textContent = `v${shortVer}`;
        if (bar) bar.style.width = '100%';
      }
      if (isExamPreviewPage() && totalCount>0 && (wasStopped || lastFlowError)) {
        const rows=[...document.querySelectorAll('div[id^="sigleQuestionDiv_"]')];
        const saved=rows.filter(row=>isAlreadyAnswered(row)).length;
        if (wasStopped) status.textContent='已停止，可重新开始';
        if (countEl) countEl.textContent='已保存 '+saved+'/'+rows.length;
        if (bar) bar.style.width=(100*saved/Math.max(1,rows.length))+'%';
      }
    }
  }

  let logScrollFrame = null;
  function log(msg) {
    const logEl = document.getElementById('xxt-float-log');
    if (!logEl) return;

    const line = document.createElement('div');
    line.textContent = `[${new Date().toLocaleTimeString()}] ${msg}`;
    logEl.appendChild(line);
    while (logEl.children.length > 100) {
      logEl.removeChild(logEl.firstChild);
    }
    if (typeof window.requestAnimationFrame !== 'function') {
      logEl.scrollTop = logEl.scrollHeight;
    } else if (logScrollFrame === null) {
      logScrollFrame = window.requestAnimationFrame(() => {
        logScrollFrame = null;
        logEl.scrollTop = logEl.scrollHeight;
      });
    }

    const latest = document.getElementById('xxt-float-log-latest');
    if (latest) latest.textContent = String(msg || '');

    console.log('[XXT Assistant]', msg);
  }

  function makeDraggable(el, handle) {
    let offsetX = 0, offsetY = 0, isDragging = false;

    handle.addEventListener('mousedown', (e) => {
      if (e.target.tagName === 'BUTTON') return;
      isDragging = true;
      offsetX = e.clientX - el.offsetLeft;
      offsetY = e.clientY - el.offsetTop;
      e.preventDefault();
    });

    document.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      el.style.left = (e.clientX - offsetX) + 'px';
      el.style.top = (e.clientY - offsetY) + 'px';
      el.style.right = 'auto';
      el.style.bottom = 'auto';
    });

    document.addEventListener('mouseup', () => {
      isDragging = false;
    });
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  // ==================== 初始化 ====================

  // 快速检查页面是否包含题目元素
  function checkPageHasQuestions() {
    if (document.querySelector('div[id^="question"]')) return true;
    if (document.querySelector('.TiMu.newTiMu')) return true;
    if (document.querySelector('.TiMu.divQuestion')) return true;
    if (document.querySelector('div.answerBg')) return true;
    if (document.querySelector('ul.Zy_ulTop')) return true;
    if (document.querySelector('span.newZy_TItle')) return true;
    if (document.querySelector('h3.mark_name')) return true;
    return false;
  }

  function init() {
    if (document.getElementById('xxt-float')) return;

    if (!document.body || document.body.children.length === 0) return false;

    // 启动时清理格式不合法的旧缓存
    cleanupBadCache();

    // 没有题目元素的页面不注入浮窗
    if (!checkPageHasQuestions()) return false;

    pageAdapter?.captureSavedAnswers?.();
    initUiTheme();
    createFloatUI();
    log(`插件已加载 v${PLUGIN_VERSION}，点击「一键答题」`);
    if (isExamPreviewPage()) log('考试预览已连接：逐题等待官方保存确认，保存失败即停；交卷由你操作。');
    if (location.pathname.startsWith('/exam-ans/exam/test/')) log('考试页已连接：仅处理当前已加载题目，下一题和提交由你操作。');

    return true;
  }

  // 轮询等待页面渲染完成
  function waitForPageReady() {
    const maxWait = 15000; // 最多等 15 秒
    const interval = 500;
    let elapsed = 0;

    function tryInit() {
      if (init()) return; // 初始化成功，停止轮询
      elapsed += interval;
      if (elapsed < maxWait) {
        setTimeout(tryInit, interval);
      }
    }

    // 立即尝试 + 轮询
    tryInit();

    // MutationObserver 监听 DOM 变化，一旦有内容就初始化
    if (document.documentElement) {
      const observer = new MutationObserver(() => {
        if (document.body && document.body.children.length > 0 && !document.getElementById('xxt-float')) {
          init();
          observer.disconnect();
        }
      });
      observer.observe(document.documentElement, { childList: true, subtree: true });
      // 15 秒后自动停止监听
      setTimeout(() => observer.disconnect(), maxWait);
    }
  }

  pageAdapter = typeof window.__xxtCreatePageAdapter === 'function'
    ? window.__xxtCreatePageAdapter({
      log, optionIsSelected, choiceControls, fillAnswerControls, isRunning: () => isSearching,
      halt: stopSearch
    }) : {kind: 'homework'};

  waitForPageReady();
})();
