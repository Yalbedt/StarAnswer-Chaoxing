if(typeof importScripts==='function')importScripts('vision.js');
if (typeof importScripts === 'function') importScripts('api-providers.js');
const apiProviders=globalThis.XxtApiProviders;
if (typeof importScripts === 'function') importScripts('answer-corrections.js');
// background.js - Service Worker，处理阿里百炼 API 调用

const DEFAULT_SETTINGS = {
  provider: 'api',
  chatgptAccountId: '',
  chatgptModel: '',
  fastMode: true,
  apiKey: '',
  model: 'glm-4.7-flash',
  baseUrl: 'https://open.bigmodel.cn/api/paas/v4',
  delay: 3000
};

async function getSettings() {
  const result = await chrome.storage.local.get('settings');
  const settings = { ...DEFAULT_SETTINGS, ...(result.settings || {}) };
  if (corrections) {
    settings.correctionSupport = true;
    const context = corrections.scope(settings);
    settings.correctionRecords = (await readCorrections(context)).filter(r => r.scope === context);
  }
  return settings;
}

async function saveSettings(settings) {
  if(apiProviders && settings.provider==='api' && (settings.apiPlatform || settings.apiProtocol)) apiProviders.validate(settings);
  const {correctionSupport, correctionRecords, ...saved} = settings;
  await chrome.storage.local.set({settings:saved});
}

// 答案缓存（内存中，同一次插件生命周期内有效）
const answerCache = new Map();
const corrections = globalThis.XxtAnswerCorrections;
let correctionWriteQueue = Promise.resolve();
async function readCorrections(context) {
  if (!corrections) return [];
  const data = await chrome.storage.local.get(corrections.STORAGE_KEY);
  const records = data[corrections.STORAGE_KEY];
  const valid = Array.isArray(records) ? records.filter(r=>r && typeof r.key==='string' && typeof r.scope==='string' && r.value) : [];
  return corrections.withApiScope(valid, context);
}
async function correctedAnswer(question, settings) {
  if (!corrections) return null;
  const context = corrections.scope(settings);
  return corrections.lookup(await readCorrections(context), question, context);
}
function synchronizeWorkerCache(records, settings) {
  const context=corrections.scope(settings);
  records=corrections.indexed(records);
  for(const [cacheKey,result] of answerCache) {
    try {
      const [type,title,options,blankCount,namespace,imageKey]=JSON.parse(cacheKey);
      if(!corrections.matchesCacheScope(namespace,context)) continue;
      const fixed=corrections.lookup(records,{type,title,options,blankCount,imageKey},context);
      if(fixed?.error) answerCache.delete(cacheKey);
      else if(fixed) answerCache.set(cacheKey,{...result,...fixed});
    } catch { /* unrelated cache entry */ }
  }
}
function writeCorrections(context, update) {
  const job = correctionWriteQueue.then(async () => {
    const records = await readCorrections(context);
    const result = update(records);
    if (result.imported !== 0 || result.newlyRejected) {
      await chrome.storage.local.set({[corrections.STORAGE_KEY]: result.records});
    }
    return {...result, records:await readCorrections(context)};
  });
  correctionWriteQueue = job.catch(() => {});
  return job;
}
async function handleCorrectionMessage(message) {
  if (!corrections) throw new Error('纠正模块未加载，请重新加载扩展。');
  const settings = await getSettings();
  const context = corrections.scope(settings);
  if(message.expectedScope && message.expectedScope!==context) throw new Error('账号或服务已切换，请重新打开纠正面板。');
  if (message.action === 'saveCorrection' || message.action === 'importPublishedCorrections') {
    const incoming = message.action === 'saveCorrection'
      ? [corrections.create(message.question, message.answer, context, 'manual')]
      : (Array.isArray(message.items) ? message.items : []).map(item => corrections.create(item.question, item.answer, context, 'platform'));
    const graded = message.action==='importPublishedCorrections' && Array.isArray(message.gradedItems)
      ? message.gradedItems : [];
    const rejected = message.action === 'importPublishedCorrections' && Array.isArray(message.rejectedItems)
      ? message.rejectedItems.map(({question, answer, earned, maximum}) => {
        if (!['单选题','多选题'].includes(question?.type) || !Number.isFinite(earned) ||
            !Number.isFinite(maximum) || earned < 0 || earned >= maximum) throw Error('扣分证据不完整。');
        return corrections.create(question, answer, context, 'graded');
      }) : [];
    const total = incoming.length + graded.length + rejected.length;
    if (total < 1 || total > 1000) throw new Error('一次可纠正 1 至 1000 条答案。');
    // Validate all entries and conflicts before writing anything.
    const unique = new Map();
    for (const record of incoming) {
      if (unique.has(record.key) && !corrections.sameValue(unique.get(record.key), record)) throw new Error('本次公布答案存在冲突，请核对后再导入。');
      unique.set(record.key, record);
    }
    const gradedRecords = new Map(), disputed = new Set();
    for (const item of graded) {
      const record=corrections.create(item.question,item.answer,context,'graded');
      if(unique.has(record.key)) continue;
      if(gradedRecords.has(record.key) && !corrections.sameValue(gradedRecords.get(record.key),record)) disputed.add(record.key);
      gradedRecords.set(record.key,record);
    }
    for(const [key,record] of gradedRecords) {
      if(!disputed.has(key)) unique.set(key,record);
    }
    return writeCorrections(context, records => {
      let imported = 0, unchanged = 0, replaced = 0, newlyRejected = 0; const conflicts = [...disputed];
      for (const proof of rejected) {
        if (message.automatic && records.some(r => r.scope === context && r.source === 'platform' &&
            corrections.recordKey(r) === proof.key && corrections.sameValue(r, proof))) {
          if (!conflicts.includes(proof.key)) conflicts.push(proof.key);
          continue;
        }
        const positive = unique.get(proof.key);
        if (positive && corrections.sameValue(positive, proof)) {
          if (positive.source === 'platform') continue;
          disputed.add(proof.key);
          if (!conflicts.includes(proof.key)) conflicts.push(proof.key);
          unique.delete(proof.key);
        }
        let index = records.findIndex(r => r.scope === context && corrections.recordKey(r) === proof.key);
        if (index < 0) {
          index = records.length;
          records.push({...proof, value:{kind:'pending'}, source:'review'});
        }
        const prior = records[index];
        const priorRejected = prior.rejected || [];
        if (!priorRejected.some(texts => corrections.sameValue({value:{kind:'choice',texts}}, proof))) {
          records[index] = {...prior, rejected:[...priorRejected, proof.value.texts]};
          newlyRejected++;
        }
      }
      for (const record of unique.values()) {
        const matches = records.filter(r => r.scope === context && corrections.recordKey(r) === record.key);
        if (matches.length) {
          const existing = corrections.preferredRecord(matches);
          const sameAnswer = corrections.sameValue(existing, record);
          const allRejected = matches.flatMap(r => r.rejected || []);
          const keepRejected = allRejected.filter(texts => !corrections.sameValue({value:{kind:'choice', texts}}, record));
          if (record.source==='manual' && keepRejected.length!==allRejected.length) throw Error('这个答案已有扣分记录，请核对选项后再保存。');
          // Revisiting a graded paper must not silently undo negative evidence.
          // An explicit publication can reconcile it during a user-initiated import.
          const contradicted = keepRejected.length !== allRejected.length;
          const existingWasRejected = allRejected.some(texts => corrections.sameValue({value:{kind:'choice',texts}},existing));
          const strongerEvidence = (record.source === 'platform' && existing.source !== 'platform') ||
            (record.source === 'graded' && existing.source === 'manual');
          if ((contradicted && (record.source !== 'platform' || message.automatic)) ||
              (message.automatic && existing.value?.kind !== 'pending' && !sameAnswer && !existingWasRejected &&
               !strongerEvidence)) {
            if (!conflicts.includes(record.key)) conflicts.push(record.key);
            continue;
          }
          const upgradedSource = strongerEvidence;
          if (matches.length === 1 && sameAnswer && !upgradedSource && keepRejected.length === allRejected.length) { unchanged++; continue; }
          if (record.source==='graded' && matches.some(r => r.source === 'platform' && !corrections.sameValue(r, record) &&
              !allRejected.some(texts => corrections.sameValue({value:{kind:'choice',texts}},r)))) {
            conflicts.push(record.key);
            continue;
          }
          const index = records.indexOf(matches[0]);
          const replacement = sameAnswer && !upgradedSource ? existing : record;
          records[index] = {...replacement};
          if (keepRejected.length) records[index].rejected = keepRejected;
          else delete records[index].rejected;
          if (matches.length > 1) {
            const aliases = new Set(matches.slice(1));
            records = records.filter((r, i) => i === index || !aliases.has(r));
          }
          replaced++;
        } else {
          records.push(record);
        }
        imported++;
      }
      return {records, imported, unchanged, replaced, conflicts, newlyRejected};
    }).then(result => {
      synchronizeWorkerCache(result.records,settings);
      return {...result,scope:context,cacheNamespace:apiProviders ? apiProviders.cacheNamespace(settings) : (settings.provider==='chatgpt'?`chatgpt:${settings.chatgptAccountId}:${settings.chatgptModel}`:''),records:result.records.filter(r=>r.scope===context)};
    });
  }
  if (message.action === 'removeCorrection') {
    const target = corrections.key(message.question, context);
    return writeCorrections(context, records => ({records: records.filter(r => r.scope !== context || corrections.recordKey(r) !== target)}))
      .then(result => {
        for (const [cacheKey] of answerCache) {
          try {
            const [type,title,options,blankCount,namespace,imageKey] = JSON.parse(cacheKey);
            const sameContext = corrections.matchesCacheScope(namespace,context);
            if (sameContext && corrections.key({type,title,options,blankCount,imageKey},context) === target) answerCache.delete(cacheKey);
          } catch { /* unrelated/legacy cache key */ }
        }
        return {records: result.records.filter(r => r.scope === context), removed: true};
      });
  }
  throw new Error('未知纠正操作。');
}



function getCacheKey(title, options, type, blankCount, namespace = '',imageKey='') {
  const parts = [type || '', title, options || [], blankCount || 0];
  if (namespace || imageKey)parts.push(namespace);if(imageKey)parts.push(imageKey);
  return JSON.stringify(parts);
}

// ==================== System Prompt ====================

function buildSystemPrompt(type, blankCount) {
  const visual='如输入附有题目原图，按图中分式、指数、根号、导数和选项判断；图片标签标明题号及 A–H 对应关系，不能把资源标识当题干或依赖失真的 OCR。';
  if (type.includes('单选')) {
    return `${visual}你是考试答题助手。根据题目和选项给出正确答案。
必须且只能以如下 JSON 格式输出，禁止输出任何其他内容：
{"answer":"B"}`;
  }
  if (type.includes('多选')) {
    return `${visual}你是考试答题助手。根据题目和选项给出正确答案。
必须且只能以如下 JSON 格式输出，禁止输出任何其他内容：
{"answer":"ACD"}`;
  }
  if (type.includes('判断')) {
    return `${visual}你是考试答题助手。根据题目判断对错给出结果。
answer 仅使用中文字符串“对”或“错”，依据选项含义作答。
必须且只能以如下 JSON 格式输出，禁止输出任何其他内容：
{"answer":"对"}`;
  }
  if (type.includes('填空')) {
    let extra = '';
    if (blankCount > 0) {
      extra = `本题有${blankCount}个空，必须返回${blankCount}个答案用|分隔。`;
    }
    return `${visual}你是考试答题助手。根据题目填写正确答案。${extra}
必须且只能以如下 JSON 格式输出，禁止输出任何其他内容：
{"answer":"答案1|答案2"}`;
  }
  return `${visual}你是考试答题助手。根据题目给出正确答案。
必须且只能以如下 JSON 格式输出，禁止输出任何其他内容：
{"answer":"..."}`;
}

// ==================== 答案解析（核心：无论 AI 返回什么都尽力提取）====================

function parseAnswer(raw, type, blankCount, options) {
  if (!raw) return null;

  let text = raw.trim();
  if (type.includes('判断')) return parseJudgementAnswer(text, options);

  // 长文本先解析 JSON 结构，禁止把无效 JSON 的字段名当成答案正文。
  if (/简答|论述|问答/.test(type)) {
    const cleaned = text.replace(/^```\w*\s*/, '').replace(/\s*```$/, '').trim();
    let value = cleaned;
    try {
      const obj = JSON.parse(cleaned);
      if (obj && typeof obj === 'object') {
        if (typeof obj.answer !== 'string') return null;
        value = obj.answer;
      }
    } catch (e) {
      if (/"answer"\s*:/.test(cleaned)) {
        const match = cleaned.match(/\{[\s\S]*\}/);
        if (!match) return null;
        try {
          const obj = JSON.parse(match[0]);
          if (typeof obj.answer !== 'string') return null;
          value = obj.answer;
        } catch (e) { return null; }
      }
    }
    const checked = validateAnswer(value, type, blankCount);
    return checked.valid ? checked.answer : null;
  }

  // 第1步：尝试直接 JSON 解析
  try {
    const obj = JSON.parse(text);
    if (obj.answer !== undefined) {
      const v = validateAnswer(String(obj.answer).trim(), type, blankCount);
      if (v.valid) return v.answer;
    }
  } catch (e) { /* 不是纯 JSON，继续 */ }

  // 第2步：清理 markdown 代码块后再解析
  const cleaned = text.replace(/^```\w*\s*/, '').replace(/\s*```$/, '').trim();
  try {
    const obj = JSON.parse(cleaned);
    if (obj.answer !== undefined) {
      const v = validateAnswer(String(obj.answer).trim(), type, blankCount);
      if (v.valid) return v.answer;
    }
  } catch (e) { /* 继续 */ }

  // 第3步：从文本中找 {"answer":"xxx"} 模式
  const jsonMatch = text.match(/\{[\s\S]*?"answer"\s*:\s*"([^"]+)"[\s\S]*?\}/);
  if (jsonMatch) {
    try {
      const obj = JSON.parse(jsonMatch[0]);
      if (obj.answer !== undefined) {
        const v = validateAnswer(String(obj.answer).trim(), type, blankCount);
        if (v.valid) return v.answer;
      }
    } catch (e) { /* 继续 */ }
    // 正则捕获组兜底
    const v = validateAnswer(jsonMatch[1].trim(), type, blankCount);
    if (v.valid) return v.answer;
  }

  // 第4步：如果是 JSON 但用了单引号或没引号
  const looseMatch = text.match(/"answer"\s*:\s*"?([^",}\s]+)"?/);
  if (looseMatch) {
    const v = validateAnswer(looseMatch[1].trim(), type, blankCount);
    if (v.valid) return v.answer;
  }

  // 第5步：按题型从纯文本中提取
  if (type.includes('单选')) {
    // "答案是 B" / "选B" / 单独字母
    const m = text.match(/(?:答案|选|正确答案是)[：:\s]*([A-Z])\b/i);
    if (m) { const v = validateAnswer(m[1], type, blankCount); if (v.valid) return v.answer; }
    // 纯字母
    if (/^[A-Z]$/i.test(text.trim())) { const v = validateAnswer(text.trim().toUpperCase(), type, blankCount); if (v.valid) return v.answer; }
  }

  if (type.includes('多选')) {
    const m = text.match(/(?:答案|选)[：:\s]*([A-Z]{2,6})\b/i);
    if (m) { const v = validateAnswer(m[1], type, blankCount); if (v.valid) return v.answer; }
    if (/^[A-Z]{2,6}$/i.test(text.trim())) { const v = validateAnswer(text.trim().toUpperCase(), type, blankCount); if (v.valid) return v.answer; }
  }

  if (/简答|论述|问答/.test(type)) {
    const v = validateAnswer(cleaned, type, blankCount);
    if (v.valid) return v.answer;
  }

  if (type.includes('填空')) {
    // 直接用原文，不做过多处理
    const v = validateAnswer(text, type, blankCount);
    if (v.valid) return v.answer;
  }

  return null;
}

// ==================== 格式校验 ====================

function parseJudgementAnswer(raw, options) {
  const blocks = [...raw.matchAll(/```(?:json)?\s*([\s\S]*?)```/gi)];
  if (blocks.length > 1) return null;
  const text = blocks[0]?.[1].trim() ?? raw;
  let value = text;
  try {
    value = JSON.parse(text);
  } catch {
    const objects = text.match(/\{[^{}]*"answer"\s*:[^{}]*\}/g);
    if (objects?.length > 1) return null;
    if (objects?.length === 1) {
      try { value = JSON.parse(objects[0]); } catch { return null; }
    }
  }
  return normalizeJudgementAnswer(value && typeof value === 'object' ? value.answer : value, options);
}

function normalizeJudgementAnswer(value, options) {
  if (typeof value === 'boolean') return value ? '对' : '错';
  if (typeof value !== 'string') return null;
  const label = value.normalize('NFKC').trim().replace(/^\*\*(.+)\*\*$/, '$1')
    .replace(/^(?:(?:正确|最终)?答案(?:是)?|结论(?:是)?)\s*:?\s*/, '')
    .replace(/^(?:final\s+)?answer(?:\s+is)?(?:\s*:\s*|\s+)/i, '')
    .replace(/[.。!]+$/, '').trim().replace(/^\*\*(.+)\*\*$/, '$1');
  if (label === '对' || label === '错') return label;
  if (!corrections) return null;
  const meaning = corrections.judgementMeaning(label);
  if (meaning) return meaning;

  const match = label.match(/^(?:选(?:项)?\s*)?([A-Z])(?:\s*[.、:)]\s*(.+))?$/i);
  if (!match || !Array.isArray(options) || options.length !== 2) return null;
  const labels = corrections.optionsOf({options});
  if (labels[0].letter === labels[1].letter) return null;
  const meanings = labels.map(option => corrections.judgementMeaning(option.text));
  if (!meanings.includes('对') || !meanings.includes('错')) return null;
  const selected = meanings[labels.findIndex(option => option.letter === match[1].toUpperCase())];
  if (match[2] && corrections.judgementMeaning(match[2]) !== selected) return null;
  return selected || null;
}

function validateAnswer(answer, type, blankCount, options) {
  if (type.includes('判断')) {
    const value = normalizeJudgementAnswer(answer, options);
    return value ? {valid:true, answer:value} : {valid:false, reason:'无法确认判断题答案是对还是错'};
  }
  if (typeof answer !== 'string') return {valid:false, reason:'答案必须是文本'};
  const trimmed = answer.trim();
  if (/简答|论述|问答/.test(type) && !/[\p{L}\p{N}]/u.test(trimmed)) {
    return { valid: false, reason: '简答题答案为空或只有分隔符' };
  }

  if (type.includes('单选')) {
    if (/^[A-Z]$/i.test(trimmed)) return { valid: true, answer: trimmed.toUpperCase() };
    return { valid: false, reason: '单选题答案必须是单个字母' };
  }
  if (type.includes('多选')) {
    const upper = trimmed.toUpperCase();
    if (/^[A-Z]{2,6}$/.test(upper) && new Set(upper).size === upper.length) return { valid: true, answer: upper };
    return { valid: false, reason: '多选题答案必须是2-6个不重复字母' };
  }
  if (type.includes('填空') && blankCount > 0) {
    const parts = trimmed.split('|').map(s => s.trim()).filter(Boolean);
    if (parts.length === blankCount) return { valid: true, answer: trimmed };
    return { valid: false, reason: `填空题需要${blankCount}个答案，得到${parts.length}个` };
  }
  if (trimmed.length > 0) return { valid: true, answer: trimmed };
  return { valid: false, reason: '答案不能为空' };
}

// ==================== API 调用 ====================

function buildChatUrl(baseUrl) {
  const url = new URL(baseUrl.trim());
  const path = url.pathname.replace(/\/+$/, '');
  if (!path.endsWith('/chat/completions')) {
    url.pathname = path + (/\/v\d+(?:beta)?$/.test(path)
      ? '/chat/completions' : '/v1/chat/completions');
  }
  return url.toString();
}

// Cancellation belongs to the originating document; other tabs cannot stop it.
const pendingSolves = new Map();
function solveOwner(sender) {
  return JSON.stringify([sender.tab?.id ?? 'extension', sender.frameId ?? 0, sender.documentId || sender.url || '']);
}
function checkCancelled(context) {
  if (context?.controller.signal.aborted) throw new Error('已停止');
}
function solveDelay(ms, context) {
  if (!context) return new Promise(resolve => setTimeout(resolve, ms));
  checkCancelled(context);
  return new Promise((resolve, reject) => {
    const signal = context.controller.signal;
    const abort = () => { clearTimeout(timer); reject(new Error('已停止')); };
    const timer = setTimeout(() => { signal.removeEventListener('abort', abort); resolve(); }, ms);
    signal.addEventListener('abort', abort, {once:true});
  });
}
function createSolveContext(message, sender) {
  if (!message.requestId) return null;
  const key = solveOwner(sender) + ':' + message.requestId;
  if (pendingSolves.has(key)) throw new Error('请求编号重复');
  const context = {key, controller:new AbortController(), jobId:null};
  pendingSolves.set(key, context);
  return context;
}
async function cancelBridgeJob(context) {
  if (!context?.jobId || context.cancelSent) return;
  context.cancelSent = true;
  try { await callChatGPTBridge('solveCancel', {jobId:context.jobId}); }
  catch { /* 旧服务可能尚未重启；停止仍会隔离旧回复。 */ }
}

async function solveQuestion(title, options, type, blankCount, context, originalSettings,images=[]) {
  const settings = originalSettings || await getSettings();
  checkCancelled(context);
  if (settings.provider === 'chatgpt') return solveViaChatGPT(settings, title, options, type, blankCount, context,images);

  if (apiProviders && (settings.apiPlatform || settings.apiProtocol)) return solvePlatformApi(settings,title,options,type,blankCount,context,images);

  if (!settings.apiKey) {
    throw new Error('未配置 API Key，请在设置中填入');
  }

  if (/单选|多选|判断/.test(type || '') && (!Array.isArray(options) || options.length < 2)) {
    throw new Error('选项识别不完整，请先核对预览或 OCR 结果');
  }

  const url = buildChatUrl(settings.baseUrl);
  const modelOptions = new URL(url).hostname === 'open.bigmodel.cn'
    && settings.model === 'glm-4.7-flash'
    ? { thinking: { type: 'disabled' }, max_tokens: /简答|论述|问答/.test(type || '') ? 1000 : 2048 }
    : {};

  let userContent = `【题型】${type || '未知'}\n【题干】${title}\n`;
  if (options && options.length > 0) {
    userContent += '【选项】\n' + options.join('\n');
  }
  if ((type || '').includes('填空') && blankCount > 0) {
    userContent += `\n【空数】${blankCount} 个空`;
  }

  if(images.length)userContent=globalThis.XxtVision.parts('chat',userContent,images);
  const maxRetries = 3;
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    checkCancelled(context);
    const systemPrompt = buildSystemPrompt(type || '', blankCount || 0);

    try {
      const startTime = Date.now();
      console.log(`[XXT BG] 请求开始 (第${attempt}次) model=${settings.model}`);

      // 尝试用 json_object 模式（部分模型支持）
      let response;
      try {
        response = await fetch(url, {
          signal: context?.controller.signal,
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${settings.apiKey}`
          },
          body: JSON.stringify({
            model: settings.model,
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userContent }
            ],
            temperature: 0.1,
            max_tokens: /简答|论述|问答/.test(type || '') ? 1000 : ((type || '').includes('填空') ? 256 : 50),
            ...modelOptions,
            response_format: { type: 'json_object' }
          })
        });
      } catch (fetchErr) {
        throw fetchErr;
      }

      // 如果 json_object 不支持，去掉 response_format 重试
      if (!response.ok) {
        const errBody = await response.json().catch(() => ({}));
        const errMsg = errBody.error?.message || '';

        if (errMsg.includes('response_format') || errMsg.includes('json_object') || errMsg.includes('json_schema')) {
          console.warn(`[XXT BG] 不支持 json_object，降级为普通模式`);
          response = await fetch(url, {
            signal: context?.controller.signal,
          method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${settings.apiKey}`
            },
            body: JSON.stringify({
              model: settings.model,
              messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userContent }
              ],
              temperature: 0.1,
              max_tokens: /简答|论述|问答/.test(type || '') ? 1000 : ((type || '').includes('填空') ? 256 : 50),
              ...modelOptions
            })
          });
        } else if (response.status === 429 || response.status >= 500) {
          if (attempt < maxRetries) {
            const retryDelay = 2000 * Math.pow(2, attempt - 1);
            console.warn(`[XXT BG] 第${attempt}次失败(${response.status}), ${retryDelay}ms后重试`);
            await solveDelay(retryDelay, context);
            continue;
          }
          throw new Error(`<${response.status}> ${errMsg}`);
        } else {
          throw new Error(errMsg || `API 请求失败: ${response.status}`);
        }
      }

      if (!response.ok) {
        const errBody = await response.json().catch(() => ({}));
        const errMsg = errBody.error?.message || `API 请求失败: ${response.status}`;
        if (attempt < maxRetries && (response.status === 429 || response.status >= 500)) {
          const retryDelay = 2000 * Math.pow(2, attempt - 1);
          await solveDelay(retryDelay, context);
          continue;
        }
        throw new Error(errMsg);
      }

      const data = await response.json();
      checkCancelled(context);
      if (/简答|论述|问答/.test(type || '') && data.choices?.[0]?.finish_reason === 'length') {
        throw new Error('简答题答案被截断，请缩短回答要求后重试');
      }
      const rawContent = data.choices[0].message.content.trim();
      const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
      console.log(`[XXT BG] 原始返回 (${elapsed}s): "${rawContent.substring(0, 100)}"`);

      // 解析答案（核心：无论返回什么格式都能提取）
      const answer = parseAnswer(rawContent, type || '', blankCount || 0, options);

      if (answer) {
        console.log(`[XXT BG] 解析成功: ${answer}`);
        return { answer };
      }

      console.warn(`[XXT BG] 第${attempt}次解析失败，原始内容: "${rawContent.substring(0, 80)}"`);

      if (attempt < maxRetries) {
        const retryDelay = 1500 * attempt;
        await solveDelay(retryDelay, context);
      }

    } catch (err) {
      checkCancelled(context);
      if (attempt === maxRetries) {
        console.error(`[XXT BG] 全部重试失败: ${err.message}`);
        throw new Error(`解答失败（重试 ${maxRetries} 次）: ${err.message}`);
      }
      const retryDelay = 2000 * Math.pow(2, attempt - 1);
      console.warn(`[XXT BG] 第${attempt}次异常, ${retryDelay}ms后重试: ${err.message}`);
      await solveDelay(retryDelay, context);
    }
  }

  throw new Error(`解答失败（重试 ${maxRetries} 次），无法获取有效答案`);
}

async function platformFetch(request, settings, context, method='POST') {
  checkCancelled(context);
  if(chrome.permissions?.contains && !await chrome.permissions.contains({origins:[new URL(request.url).origin+'/*']})) throw new Error('请在设置页保存此平台，并允许访问它的接口地址。');
  const timeout=AbortSignal.timeout(90000);
  const signal=context ? AbortSignal.any([context.controller.signal,timeout]) : timeout;
  let response;
  try {
    response=await fetch(request.url,{method,headers:request.headers,...(method==='POST'?{body:JSON.stringify(request.body)}:{}),signal,redirect:'error',credentials:'omit'});
  } catch(error) {
    checkCancelled(context);
    const failure=new Error(signal.aborted?'API 请求超时，请稍后重试。':'网络连接失败，请检查平台地址和网络；接口重定向不会转发 Key。');failure.retryable=true;throw failure;
  }
  const data=await response.json().catch(()=>null);
  checkCancelled(context);
  if(!response.ok || data?.error || (data?.base_resp?.status_code && data.base_resp.status_code!==0)) {
    const detail=data?.error?.message || data?.message || data?.base_resp?.status_msg || '接口请求失败';
    const error=new Error(apiProviders.redact(`HTTP ${response.status}: ${detail}`,settings.apiKey));
    error.retryable=response.status===429 || response.status>=500;throw error;
  }
  if(!data) throw new Error('平台未返回有效 JSON，请核对接口格式和地址。');
  return data;
}
const judgementResponseSchema = {
  type:'object', properties:{answer:{type:'string',enum:['对','错']}}, required:['answer']
};
const batchResponseSchema = {
  type:'object',
  properties:{answers:{type:'array',items:{
    type:'object', properties:{id:{type:'string'},answer:{type:'string'}}, required:['id','answer']
  }}},
  required:['answers']
};

async function solvePlatformApi(settings,title,options,type,blankCount,context,images=[]) {
  if(/单选|多选|判断/.test(type||'') && (!Array.isArray(options)||options.length<2)) throw new Error('选项识别不完整，请先核对预览或 OCR 结果');
  let input=`【题型】${type||'未知'}\n【题干】${title}\n`;
  if(options?.length) input+='【选项】\n'+options.join('\n');
  if((type||'').includes('填空') && blankCount>0) input+=`\n【空数】${blankCount} 个空`;
  const responseSchema = /判断/.test(type || '') ? judgementResponseSchema : undefined;
  const prompt=buildSystemPrompt(type||'',blankCount||0);
  const text=await requestPlatformText(settings,prompt,input,context,images,responseSchema);
  let answer=parseAnswer(text,type||'',blankCount||0,options);
  const protocol=settings.apiProtocol || apiProviders.get(settings.apiPlatform)?.protocol;
  if (!answer && responseSchema && protocol==='gemini') {
    const fallbackPrompt='根据题干及附图判断陈述是否正确。正确时只输出 true，错误时只输出 false。只返回一个布尔值。';
    const value=await requestPlatformText(settings,fallbackPrompt,input,context,images,{type:'boolean'});
    answer=parseAnswer(value,type,blankCount||0,options);
  }
  if(!answer) throw new Error('模型返回答案格式无效，请核对模型或输出上限。');
  return {answer};
}
async function requestPlatformText(settings,instructions,input,context,images=[],responseSchema) {
  if(!apiProviders) throw new Error('平台模块未加载，请重新加载扩展。');
  const request=apiProviders.build(settings,instructions,input,images,responseSchema);
  for(let attempt=0;attempt<3;attempt++) {
    try {
      const data=await platformFetch(request,settings,context);
      return apiProviders.read(data,request.protocol);
    } catch(error) {
      checkCancelled(context);
      const config = request.body.generationConfig;
      if (config?.responseFormat && /^HTTP 400:/.test(error.message) &&
        /response[ _]?(?:format|schema|mime[ _]?type)|structured output|json schema/i.test(error.message)) {
        delete config.responseFormat;
        attempt--;
        continue;
      }
      if(!error.retryable || attempt===2) throw new Error(apiProviders.redact(error.message,settings.apiKey));
      await solveDelay(2000*2**attempt,context);
    }
  }
}

// ChatGPT OAuth 凭证仅在本机服务里保存；扩展只持有本机配对密钥。
let bridgeKeyPending;
async function getBridgeKey() {
  if (!bridgeKeyPending) bridgeKeyPending = (async () => {
    const stored = await chrome.storage.local.get('chatgptBridgeKey');
    if (stored.chatgptBridgeKey) return stored.chatgptBridgeKey;
    const key = [...crypto.getRandomValues(new Uint8Array(32))].map(n => n.toString(16).padStart(2, '0')).join('');
    await chrome.storage.local.set({chatgptBridgeKey: key});
    return key;
  })().catch(error => { bridgeKeyPending = null; throw error; });
  return bridgeKeyPending;
}

// Only this fixed helper can start the existing bridge. No command, file path,
// login credential or question text is passed to the native host.
let nativeBridgeStartPending;
function startNativeChatGPTBridge() {
  if (!nativeBridgeStartPending) nativeBridgeStartPending = new Promise((resolve, reject) => {
    if (typeof chrome.runtime.sendNativeMessage !== 'function') {
      reject(new Error('插件内启动尚未生效，请重新加载扩展；也可双击桌面“学习通 GPT 连接”。')); return;
    }
    const timer = setTimeout(() => reject(new Error('启动本机连接超时，请检查桌面“学习通 GPT 连接”是否能打开。')), 45000);
    const finish = (error, result) => {
      globalThis.clearTimeout?.(timer);
      if (error) reject(error); else resolve(result);
    };
    try {
      chrome.runtime.sendNativeMessage('cn.chaoxing_qa.bridge_launcher', {action:'ensureStarted'}, result => {
        if (chrome.runtime.lastError) {
          finish(new Error('插件内连接组件尚未配置或被浏览器阻止；可先双击桌面“学习通 GPT 连接”。')); return;
        }
        if (result?.ok !== true) { finish(new Error('本机连接启动失败，请检查本机连接程序位置后重试。')); return; }
        finish(null, result);
      });
    } catch { finish(new Error('浏览器无法启动本机连接；可先双击桌面“学习通 GPT 连接”。')); }
  }).finally(() => { nativeBridgeStartPending = null; });
  return nativeBridgeStartPending;
}

async function callChatGPTBridge(action, data = {}, context) {
  checkCancelled(context);
  const key = await getBridgeKey();
  const send = () => fetch('http://127.0.0.1:17361/rpc', {
    method: 'POST', headers: {'Content-Type': 'application/json', 'X-Chaoxing-Client': key},
    body: JSON.stringify({...data, action}), signal: context ? AbortSignal.any([context.controller.signal, AbortSignal.timeout(20000)]) : AbortSignal.timeout(20000)
  });
  let response;
  try {
    response = await send();
  } catch {
    checkCancelled(context);
    // Stopping a request must not resurrect a service the user has stopped.
    if (action === 'solveCancel') throw new Error('本机 ChatGPT 连接未启动。');
    await startNativeChatGPTBridge();
    checkCancelled(context);
    try { response = await send(); }
    catch { checkCancelled(context); throw new Error('本机连接仍不可用，请点击订阅设置里的“连接 / 重连”重试。'); }
  }
  const result = await response.json().catch(() => ({error: '本机连接返回格式错误。'}));
  if (!response.ok || result.error) throw new Error(result.error || '本机连接请求失败。');
  return result;
}

async function runChatGPTJob(settings, instructions, input, context) {
  checkCancelled(context);
  const job = await callChatGPTBridge('solveStart', {accountId: settings.chatgptAccountId, model: settings.chatgptModel, instructions, input});
  // Keep solveStart's acknowledgement so a stop during creation can still cancel
  // the newly allocated job instead of leaving an orphaned inference running.
  if (context) context.jobId = job.jobId;
  if (context?.controller.signal.aborted) { await cancelBridgeJob(context); checkCancelled(context); }
  const deadline = Date.now() + 170000;
  while (Date.now() < deadline) {
    checkCancelled(context);
    const result = await callChatGPTBridge('solvePoll', {jobId: job.jobId}, context);
    checkCancelled(context);
    if (result.state === 'cancelled') throw new Error('已停止');
    if (result.state === 'done') return result.text;
    if (result.state === 'failed') throw new Error(result.error || 'ChatGPT 请求失败。');
    await solveDelay(settings.fastMode === false ? 1000 : 250, context);
  }
  await cancelBridgeJob(context || {jobId:job.jobId});
  throw new Error('ChatGPT 本次请求超时，请稍后重试。');
}

async function solveViaChatGPT(settings, title, options, type, blankCount, context,images=[]) {
  if (!settings.chatgptAccountId || !settings.chatgptModel) throw new Error('请在设置里连接 ChatGPT 订阅并选择账号、模型。');
  if (/单选|多选|判断/.test(type || '') && (!Array.isArray(options) || options.length < 2)) throw new Error('选项识别不完整，请先核对预览或 OCR 结果');
  let input = `【题型】${type || '未知'}\n【题干】${title}\n`;
  if (options?.length) input += '【选项】\n' + options.join('\n');
  if ((type || '').includes('填空') && blankCount > 0) input += `\n【空数】${blankCount} 个空`;
  if(images.length)input=globalThis.XxtVision.parts('responses',input,images);
  const text = await runChatGPTJob(settings, buildSystemPrompt(type || '', blankCount || 0), input, context);
  const answer = parseAnswer(text, type || '', blankCount || 0, options);
  if (!answer) throw new Error('ChatGPT 返回的答案格式无效，请重新搜题。');
  return {answer};
}

function parseBatchAnswers(raw, questions) {
  const fail = () => questions.map(q => ({id: q.id, error: '批量答案格式无效，请按单题重试'}));
  let data;
  try { data = JSON.parse(String(raw || '').trim().replace(/^```\w*\s*/, '').replace(/\s*```$/, '')); }
  catch { return fail(); }
  if (!Array.isArray(data?.answers)) return fail();
  const allowed = new Set(questions.map(q => q.id));
  const answers = new Map();
  for (const entry of data.answers) {
    const rawId = entry?.id;
    const id = Number.isSafeInteger(rawId) ? String(rawId) : rawId;
    if (!allowed.has(id) || answers.has(id)) return fail();
    answers.set(id, entry.answer);
  }
  return questions.map(q => {
    const value = answers.get(q.id);
    const checked = validateAnswer(value, q.type, q.blankCount || 0, q.options);
    const letters = q.options.map((option, i) => String(option).match(/^\s*([A-Z])[.、．:\s]/)?.[1] || String.fromCharCode(65 + i));
    const valid = checked.valid && (!/单选|多选/.test(q.type) || [...checked.answer].every(letter => letters.includes(letter)));
    return valid ? {id:q.id, answer:checked.answer} : {id:q.id, error:'批量答案缺失或无效，请按单题重试'};
  });
}

async function solveBatchQuestions(settings, questions, context) {
  checkCancelled(context);
  const subscription = settings.provider === 'chatgpt';
  if (!Array.isArray(questions) || questions.length < 2 || questions.length > 100 || JSON.stringify(questions.map(({vision,...q})=>q)).length > 30000 || questions.filter(q=>/简答|论述|问答/.test(q?.type || '')).length > 3) throw new Error('批量题目数量或长度不符合要求。');
  const ids = new Set();
  for (const q of questions) {
    if (typeof q.id !== 'string' || !/^\d+$/.test(q.id) || ids.has(q.id) || typeof q.title !== 'string' || !q.title.trim()
      || !/^(单选题|多选题|判断题|填空题|简答题|论述题|问答题)$/.test(q.type) || !Array.isArray(q.options) || (/单选|多选|判断/.test(q.type) && q.options.length < 2)
      || q.options.some(o=>typeof o !== 'string') || !Number.isInteger(q.blankCount || 0) || (q.blankCount || 0)<0) throw new Error('批量题目信息不完整。');
    validateVisionQuestion(q);ids.add(q.id);
  }
  const namespace = apiProviders ? apiProviders.cacheNamespace(settings) : (subscription?`chatgpt:${settings.chatgptAccountId}:${settings.chatgptModel}`:'');
  const keys = new Map(questions.map(q => [q.id, getCacheKey(q.title,q.options,q.type,q.blankCount || 0,namespace,q.imageKey || '')]));
  // getSettings just read the active scope. Re-read after the model returns.
  const initialCorrections = corrections?.indexed(settings.correctionRecords);
  const cached = questions.map(q => {
    const fixed = corrections?.lookup(initialCorrections,q,corrections.scope(settings));
    if (fixed) return {id:q.id,...fixed};
    const answer = answerCache.get(keys.get(q.id))?.answer;
    const result = parseBatchAnswers(JSON.stringify({answers:[{id:q.id,answer}]}),[q])[0];
    return result.answer ? result : null;
  }).filter(Boolean);
  const pending = questions.filter(q => !cached.some(c=>c.id===q.id));
  if (!pending.length) return {results:cached};
  const connectionError = subscription
    ? (!settings.chatgptAccountId || !settings.chatgptModel) && '批量请求需要已连接的 ChatGPT 订阅。'
    : !settings.apiKey && '未配置 API Key，请在设置中填入';
  if (connectionError) {
    if (!cached.length) throw new Error(connectionError);
    return {results:[...cached, ...pending.map(q => ({id:q.id,error:connectionError}))]};
  }
  if(!subscription && (!apiProviders || !apiProviders.batchFits(settings,pending))) throw new Error('本批题目超出 API 输出上限，请重新运行一键搜题以自动分批。');
  const instructions = '附有原图时按图片读取数学公式与选项，每张图已标明题号和题干或选项位置，禁止混用不同题图片。你是答题助手。分别独立解答输入的各道题，严格按每题提供的选项和题号作答，不要混用不同题目的选项。单选题返回一个选项字母，多选题返回不重复的选项字母，判断题返回对或错；填空题按 blankCount 指定空数，用 | 分隔；简答、论述、问答题完整作答，不额外限制篇幅。以 JSON 输出：{"answers":[{"id":"输入的题号","answer":"该题完整答案"}]}。每道输入题目恰好对应一项，保留原始 id。';
  const pictures=globalThis.XxtVision?.batchImages(pending)||[],textInput=JSON.stringify({questions:pending.map(({vision,...q})=>q)});
  if(pictures.length)globalThis.XxtVision.validate(pictures);
  const text = subscription
    ? await runChatGPTJob(settings,instructions,pictures.length?globalThis.XxtVision.parts('responses',textInput,pictures):textInput,context)
    : await requestPlatformText(settings,instructions,textInput,context,pictures,
      pending.some(q=>q.type==='判断题') ? batchResponseSchema : undefined);
  checkCancelled(context);
  const latestCorrections = corrections?.indexed(await readCorrections(corrections.scope(settings)));
  checkCancelled(context);
  const results = parseBatchAnswers(text,pending).map(result => {
    const q = pending.find(q => q.id === result.id);
    const fixed = corrections?.lookup(latestCorrections,q,corrections.scope(settings));
    return fixed ? {id:result.id,...fixed} : result;
  });
  for (const result of results) if (result.answer) answerCache.set(keys.get(result.id),{answer:result.answer});
  return {results:[...cached,...results]};
}


function validateVisionQuestion(question){
  const images=question.vision||[];if(!question.imageKey&&!images.length)return;
  if(!/^[a-f0-9]{64}$/.test(question.imageKey||'')||!images.length||!globalThis.XxtVision)throw Error('图片题缺少完整原图，未降级为文字请求。');globalThis.XxtVision.validate(images);
}

async function prepareQuestionImages(message,context){
  const V=globalThis.XxtVision;if(!V)throw Error('原图模块未加载，请重新加载扩展。');
  const localRead=async()=>{if(!Array.isArray(message.images)||!message.images.length)throw Error('题目原图数量无效。');message.images.forEach(image=>V.localImageUrl(image.url));checkCancelled(context);const result=await callChatGPTBridge('readImages',{images:message.images},context);checkCancelled(context);V.validate(result.images);return result.images;};
  let images;
  if(message.localFallback===true)images=await localRead();
  else try{images=await V.load(message.images,fetch,context?AbortSignal.any([context.controller.signal,AbortSignal.timeout(30000)]):AbortSignal.timeout(30000));}
  catch(error){checkCancelled(context);images=await localRead();}
  checkCancelled(context);return {images};
}

// Service Worker 保活
chrome.alarms?.create('keepalive', { periodInMinutes: 0.4 });
chrome.alarms?.onAlarm.addListener(() => {});

// Serialize updates here because exam pages on different hosts do not share Web Locks or localStorage.
let examReceiptQueue = Promise.resolve();
function storeExamReceipt(message, sender) {
  const {receipt} = message;
  const origin = new URL(sender.url);
  if (!/^https:\/\/mooc1(?:-[12])?\.chaoxing\.com$/.test(origin.origin) ||
      !/^\/(?:exam-ans\/(?:mooc2\/exam\/preview|exam\/test\/reVersionTestStartNew)|mooc-ans\/mooc2\/exam\/start|exam\/dojoing)\/?$/.test(origin.pathname))
    throw Error('仅在考试作答页记录填答。');
  if (!receipt || typeof receipt.key !== 'string' || receipt.key.length > 20000 ||
      !['selected','saved'].includes(receipt.confirmation) || !['ordinary','manual','graded','platform','eliminated'].includes(receipt.source) ||
      !receipt.value || JSON.stringify(receipt.value).length > 12000) throw Error('填答回读格式无效。');
  const key = corrections.sharedReceiptStore;
  const job = examReceiptQueue.then(async () => {
    const previous = (await chrome.storage.local.get(key))[key];
    const rows = Array.isArray(previous) ? previous.filter(row => row?.key !== receipt.key).slice(-299) : [];
    rows.push({key:receipt.key,value:receipt.value,source:receipt.source,confirmation:receipt.confirmation,at:new Date().toISOString()});
    // Bound the evidence log independently of the correction bank.
    let bytes = 0, start = rows.length;
    while (start && (bytes += JSON.stringify(rows[start - 1]).length * 3) < 1200000) start--;
    await chrome.storage.local.set({[key]:rows.slice(start)});
    return {stored:true};
  });
  examReceiptQueue = job.catch(() => {});
  return job;
}

// 消息监听
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'storeExamReceipt') {
    Promise.resolve().then(() => storeExamReceipt(message,sender)).then(sendResponse).catch(error => sendResponse({error:error.message}));
    return true;
  }
  if(message.action==='prepareImages'){
    let context;
    try {
      const url=sender.url || sender.tab?.url || '';
      if (!/^https:\/\/mooc1(?:-[12])?\.chaoxing\.com\//.test(url) &&
          !/^https:\/\/mooc1-api\.chaoxing\.com\/mooc-ans\/mooc2\/work\/dowork(?:[?#]|$)/.test(url))
        throw Error('请从学习通题目页读取原图。');
      context=createSolveContext(message,sender);
    } catch(error) {sendResponse({error:error.message});return;}
    prepareQuestionImages(message,context).then(sendResponse).catch(error=>sendResponse({error:error.message})).finally(()=>{if(context)pendingSolves.delete(context.key);});return true;
  }

  if (['saveCorrection','removeCorrection','importPublishedCorrections'].includes(message.action)) {
    handleCorrectionMessage(message).then(sendResponse).catch(error => sendResponse({error:error.message}));
    return true;
  }
  if (message.action === 'clearModelCache') { answerCache.clear(); sendResponse({cleared:true}); return; }
  if(message.action==='listApiModels') {
    if(!sender.url?.startsWith(chrome.runtime.getURL('popup/'))) {sendResponse({error:'请从扩展设置页读取模型。'});return;}
    const settings=message.data || {};
    (async()=>{
      if(!apiProviders) throw new Error('平台模块未加载，请重新加载扩展。');
      const request=apiProviders.modelsRequest(settings);
      const data=await platformFetch(request,settings,null,'GET');
      return {models:apiProviders.modelsResponse(data,request.protocol)};
    })().then(sendResponse).catch(error=>sendResponse({error:apiProviders ? apiProviders.redact(error.message,settings.apiKey):error.message}));
    return true;
  }
  if (message.action === 'cancelSolve') {
    const context = pendingSolves.get(solveOwner(sender) + ':' + message.requestId);
    if (context) {
      context.controller.abort();
      void cancelBridgeJob(context);
    }
    sendResponse({cancelled:!!context});
    return;
  }
  if (message.action === 'solve' || message.action === 'solveBatch' || message.action === 'suggestReviewAnswer') {
    let context;
    try { context = createSolveContext(message, sender); }
    catch (error) { sendResponse({error:error.message}); return; }
    (async () => {
      const settings = await getSettings();
      checkCancelled(context);
      if (message.action==='suggestReviewAnswer') {
        const page=new URL(sender.url || '');
        const homeworkReview=page.pathname==='/mooc-ans/mooc2/work/view';
        const allowedHost=/^https:\/\/mooc1(?:-[12])?\.chaoxing\.com$/.test(page.origin) ||
          (homeworkReview && page.origin==='https://mooc1-api.chaoxing.com');
        if (!allowedHost || (!homeworkReview && page.pathname!=='/exam-ans/exam/test/reVersionPaperMarkContentNew'))
          throw Error('请从已提交的试卷或作业详情复核。');
        const q=message.question, scope=corrections.scope(settings);
        if(!['单选题','多选题'].includes(q?.type) || !Array.isArray(q.options) || q.options.length>26) throw Error('仅支持已识别完整的选择题。');
        const original=corrections.create(q,message.submitted,scope);
        const key=corrections.key(q,scope);
        const blocked=new Set([JSON.stringify(original.value.texts)]);
        for(const r of settings.correctionRecords) if(corrections.recordKey(r)===key) {
          for(const texts of r.rejected || []) blocked.add(JSON.stringify(texts));
        }
        const prompt=q.title+'\n以下选项组合在已交卷答卷中未得满分，请独立解题并排除这些完整组合：'+[...blocked].join('；');
        const result=await solveQuestion(prompt,q.options,q.type,0,context,settings);
        if(result.error) throw Error(result.error);
        const proposed=corrections.create(q,result.answer,scope);
        if(blocked.has(JSON.stringify(proposed.value.texts))) throw Error('模型仍给出了已扣分的组合，未采纳。');
        return {answer:corrections.resolve([proposed],q,scope).answer};
      }
      if (message.action === 'solveBatch') return solveBatchQuestions(settings,message.questions,context);
      const namespace = apiProviders ? apiProviders.cacheNamespace(settings) : (settings.provider === 'chatgpt'
        ? `chatgpt:${settings.chatgptAccountId || ''}:${settings.chatgptModel || ''}` : '');
      validateVisionQuestion(message);
      const cacheKey = getCacheKey(message.title, message.options, message.type, message.blankCount, namespace,message.imageKey || '');
      if(message.testConnection) {
        if(!sender.url?.startsWith(chrome.runtime.getURL('popup/'))) throw new Error('请从扩展设置页测试连接。');
        return solveQuestion(message.title,message.options,message.type,message.blankCount,context,settings,message.vision || []);
      }
      const fixed = corrections?.lookup(settings.correctionRecords,message,corrections.scope(settings));
      checkCancelled(context);
      if (fixed?.rejectedChoices?.length && message.tryAlternative === true) {
        const title=message.title+'\n请独立解题。以下每组为已扣分的完整选项组合，请排除这些组合：'+JSON.stringify(fixed.rejectedChoices);
        const result=await solveQuestion(title,message.options,message.type,message.blankCount,context,settings,message.vision || []);
        const latest=await correctedAnswer(message,settings);
        checkCancelled(context);
        if (latest && !latest.rejectedChoices) return latest;
        if (result.error) return result;
        const rejected=[...fixed.rejectedChoices,...(latest?.rejectedChoices || [])];
        if (!corrections.allowsAlternative(message,result.answer,rejected)) {
          return {error:'模型候选与已知扣分记录冲突或无法按当前选项核对，请手动确认。'};
        }
        return {answer:result.answer,modelAlternative:true};
      }
      if (fixed) return fixed;
      const cached = answerCache.get(cacheKey);
      if (cached && validateAnswer(cached.answer, message.type || '', message.blankCount || 0).valid) return {...cached,cached:true};
      let result = await solveQuestion(message.title,message.options,message.type,message.blankCount,context,settings,message.vision || []);
      result = await correctedAnswer(message,settings) || result;
      checkCancelled(context);
      if (result.error) return result;
      answerCache.set(cacheKey,result);
      return {...result,cached:false};
    })().then(result => { checkCancelled(context); sendResponse(result); })
      .catch(error => sendResponse({error:error.message,cancelled:!!context?.controller.signal.aborted}))
      .finally(() => { if (context && pendingSolves.get(context.key) === context) pendingSolves.delete(context.key); });
    return true;
  }
  if (message.action === 'getSettings') { getSettings().then(settings=>{if(!sender.url?.startsWith(chrome.runtime.getURL('popup/'))) delete settings.apiProfiles;sendResponse(settings);}).catch(error=>sendResponse({error:error.message})); return true; }
  if (message.action === 'saveSettings') { saveSettings(message.data).then(() => sendResponse({success: true})).catch(error=>sendResponse({error:error.message})); return true; }
  const bridgeActions = {chatgptStatus: 'status', chatgptStartLogin: 'startLogin', chatgptModels: 'models', chatgptLogout: 'logout'};
  if (bridgeActions[message.action]) {
    if (!sender.url?.startsWith(chrome.runtime.getURL('popup/'))) {
      sendResponse({error: '请从扩展设置页管理 ChatGPT 登录。'}); return;
    }
    const data = message.data || {};
    callChatGPTBridge(bridgeActions[message.action], {accountId: data.accountId || ''})
      .then(sendResponse).catch(error => sendResponse({error: error.message}));
    return true;
  }
});
