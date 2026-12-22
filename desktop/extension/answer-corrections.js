// Pure matching rules shared by the content script and extension service worker.
(() => {
  'use strict';
  const STORAGE_KEY = 'xxt_answer_corrections_v1';
  const normalize = value => String(value ?? '').replace(/\s+/g, ' ').trim();
  const typeOf = value => normalize(value).match(/单选题|多选题|判断题|填空题|简答题|论述题|问答题/)?.[0] || '';
  function scope(settings) {
    if (settings.provider === 'chatgpt') return `chatgpt:${settings.chatgptAccountId || ''}`;
    const protocol = settings.apiProtocol || globalThis.XxtApiProviders?.get(settings.apiPlatform)?.protocol || 'chat';
    const endpoint = String(settings.baseUrl || '').replace(/\/+$/, '');
    return 'api-service:' + (protocol === 'chat' ? '' : protocol + ':') + endpoint;
  }
  // Old API corrections named the model as part of their scope. Resolve only
  // records from this exact endpoint; delimiters inside URLs must not match.
  function legacyApiScope(value, context) {
    if (!context.startsWith('api-service:')) return false;
    const [, protocol, endpoint] = context.match(/^api-service:(?:(responses|anthropic|gemini):)?(.*)$/);
    const prefix = 'api:' + endpoint + ':';
    if (!value.startsWith(prefix)) return false;
    let model = value.slice(prefix.length);
    if (protocol) {
      if (!model.endsWith(':' + protocol)) return false;
      model = model.slice(0, -(protocol.length + 1));
    }
    // A port followed by a path belongs to a different endpoint. Older
    // records used unescaped colons; accept only a known protocol suffix.
    if (/^\d+\//.test(model)) return false;
    return !model || /^[\w.@-]+(?:\/[\w.@-]+)*$/.test(model);
  }
  function withApiScope(records, context) {
    if (!context?.startsWith('api-service:')) return records;
    return records.map(record => {
      if (!record || !legacyApiScope(record.scope || '',context)) return record;
      try {
        const parts = JSON.parse(record.key);
        if (!Array.isArray(parts) || parts[0] !== record.scope) return record;
        parts[0] = context;
        return {...record, legacyScope:record.scope, scope:context, key:JSON.stringify(parts)};
      } catch { return record; }
    });
  }
  function optionsOf(question) {
    return (question.options || []).map((value, index) => {
      const text = normalize(value);
      const match = text.match(/^([A-Za-zＡ-Ｚａ-ｚ])(?:[.．、:：]\s*|\s+)([\s\S]+)$/);
      return {letter: match ? match[1].normalize('NFKC').toUpperCase() : String.fromCharCode(65 + index), text: normalize(match ? match[2] : text)};
    });
  }
  function judgementMeaning(text) {
    const label = normalize(text).toLowerCase();
    if (/^(对|正确|是|true|t|yes|right|correct|√|✓|✔)$/.test(label)) return '对';
    if (/^(错|错误|不正确|不对|否|false|f|no|wrong|incorrect|not true|×|✗|✘)$/.test(label)) return '错';
    return '';
  }
  function titleKey(value) {
    const title = normalize(value).replace(/^[,，]\s*\d+(?:\.\d+)?\s*(?:分|points?)\s*[\]】)）]\s*/i,'');
    return /\p{Script=Han}/u.test(title) ? title.replace(/（\s*）|\(\s*\)/g,'()')
      .replace(/(\p{Script=Han})\u200B+(?=\p{Script=Han})/gu,'$1') : title;
  }
  function key(question, context, canonical = true) {
    // Older versions left this score suffix after removing the question type.
    const title=titleKey(question.title);
    const type = typeOf(question.type);
    const options = optionsOf(question);
    let labels = options.map(option => option.text);
    if (canonical && type === '判断题' && labels.length === 2 && options[0].letter !== options[1].letter) {
      const meanings = labels.map(judgementMeaning);
      if (meanings.includes('对') && meanings.includes('错')) labels = meanings;
    }
    const parts = [context, type, title, labels.sort(), Number(question.blankCount) || 0];
    if (question.imageKey) parts.push(question.imageKey);
    return JSON.stringify(parts);
  }
  // Old records retain the literal option labels in storage. Compare them without rewriting the user's data.
  const legacyKeys = new WeakMap();
  function recordKey(record) {
    if (!legacyKeys.has(record)) {
      let stored = record.key;
      try {
        const parts = JSON.parse(stored);
        if (Array.isArray(parts) && parts[0] === record.scope && typeof parts[2] === 'string') {
          parts[2] = titleKey(parts[2]);
          stored = JSON.stringify(parts);
          if (record.type === '判断题' && record.options?.length === 2) {
            const question = questionOf(record);
            if (key(question,record.scope,false) === stored) stored = key(question,record.scope);
          }
        }
      } catch { /* Opaque legacy keys cannot be remapped. */ }
      legacyKeys.set(record, stored);
    }
    return legacyKeys.get(record);
  }
  function preferredRecord(records) {
    return records.find(r => r.source === 'platform') || records.find(r => r.source === 'graded') || records[0];
  }
  function create(question, answer, context, source = 'manual') {
    const type = typeOf(question?.type), title = normalize(question?.title);
    if (!type || !title || title.length > 50000 || !Array.isArray(question.options || []) || typeof answer !== 'string' || !answer.trim()) throw new Error('题目或纠正答案不完整。');
    const options = optionsOf(question);
    let value;
    if (/单选|多选/.test(type)) {
      const letters = answer.toUpperCase().replace(/[,，、;；\s]/g, '');
      if (!/^[A-Z]+$/.test(letters) || new Set(letters).size !== letters.length || (type === '单选题' && letters.length !== 1)) throw new Error('单选请填一个字母，多选请填不重复的选项字母。');
      if (options.length < 2 || new Set(options.map(o => o.text)).size !== options.length || new Set(options.map(o => o.letter)).size !== options.length || options.some(o => !o.text)) throw new Error('选项缺失或内容重复，无法可靠匹配纠正答案。');
      const selected = [...letters].map(letter => options.find(o => o.letter === letter));
      if (selected.some(o => !o)) throw new Error('纠正答案包含这道题没有的选项。');
      value = {kind: 'choice', texts: selected.map(o => o.text).sort()};
    } else if (type === '判断题') {
      const text = answer.trim();
      let result = judgementMeaning(text);
      if (new Set(options.map(o => o.letter)).size !== options.length) throw new Error('判断题选项字母重复。');
      if (!result && /^[A-Z]$/i.test(text)) {
        const option = options.find(o => o.letter === text.toUpperCase());
        result = judgementMeaning(option?.text);
      }
      if (!result) throw new Error('判断题请填写“对”或“错”。');
      value = {kind: 'text', answer: result};
    } else {
      const text = answer.trim();
      if (!/[\p{L}\p{N}]/u.test(text)) throw new Error('纠正答案不能只有分隔符。');
      if (type === '填空题' && question.blankCount > 0 && (text.split('|').length !== question.blankCount || text.split('|').some(x => !x.trim()))) throw new Error('填空答案请按空数用 | 分隔。');
      value = {kind: 'text', answer: text};
    }
    return {key: key({...question, type, title}, context), scope: context, type, title,
      options: options.map(o => o.text), blankCount: Number(question.blankCount) || 0,
      ...(question.imageKey?{imageKey:question.imageKey}:{}),value, source: ['platform','graded'].includes(source) ? source : 'manual', updatedAt: new Date().toISOString()};
  }
  // Index only explicit snapshots. The writer mutates ordinary arrays in place.
  const recordIndexes = new WeakMap();
  function indexed(records) {
    if (recordIndexes.has(records)) return records;
    const snapshot = Object.freeze(Array.isArray(records) ? records.slice() : []);
    const index = new Map();
    for (const record of snapshot) {
      if (!record || typeof record.key !== 'string') continue;
      const id = recordKey(record);
      if (!index.has(id)) index.set(id, []);
      index.get(id).push(record);
    }
    recordIndexes.set(snapshot, index);
    return snapshot;
  }
  function lookup(records, question, context) {
    if (!Array.isArray(records) || !records.length) return null;
    const expected = key(question, context);
    const index = recordIndexes.get(records);
    const entries = index ? (index.get(expected) || []).filter(r=>r.scope===context)
      : records.filter(r => r && r.scope === context && recordKey(r) === expected);
    if (!entries.length) return null;
    const rejectedChoices = entries.flatMap(r => r.rejected || []);
    const excluded = new Set(rejectedChoices.map(texts => JSON.stringify(texts)));
    const matches = entries.filter(r => r.value?.kind !== 'pending' &&
      !(r.value?.kind === 'choice' && Array.isArray(r.value.texts) && excluded.has(JSON.stringify([...r.value.texts].sort()))));
    if (!matches.length && excluded.size) {
      if (question.type === '单选题') {
        const options = optionsOf(question);
        const remaining = options.filter(o => !excluded.has(JSON.stringify([o.text])));
        if (remaining.length === 1 && options.length > 1 && new Set(options.map(o => o.letter)).size === options.length &&
            new Set(options.map(o => o.text)).size === options.length) {
          const answer = remaining[0].letter;
          const record = {...create(question, answer, context, 'graded'), source:'eliminated'};
          return {answer, corrected:true, correctionSource:record.source, record};
        }
      }
      const verifiedShape = rejectedChoices.every(texts=>Array.isArray(texts) && texts.length && texts.every(text=>typeof text==='string' && text));
      return {error:'已有答卷证明某个答案未得满分，尚无唯一正确答案，请在试卷详情核对。',
        ...(verifiedShape ? {rejectedChoices} : {})};
    }
    if (!matches.length) return null;
    if (matches.length > 1 && (new Set(matches.map(r => JSON.stringify([r.key,r.legacyScope || r.scope]))).size !== matches.length ||
        !matches.every(r => sameValue(r, matches[0])))) {
      return {error: '这道题有重复或冲突的纠正记录，请在“纠正答案”中核对后保存。'};
    }
    const record = preferredRecord(matches);
    if (/判断|单选|多选/.test(record.type)) {
      const letters = optionsOf(question).map(o => o.letter);
      if (new Set(letters).size !== letters.length) return null;
    }
    let answer;
    if (record.value?.kind === 'choice') {
      const options = optionsOf(question);
      if(!Array.isArray(record.value.texts)) return null;
      const selected = record.value.texts.map(text => options.filter(o => o.text === text));
      if (!selected.length || selected.some(items => items.length !== 1)) return null;
      answer = selected.map(items => items[0].letter).sort().join('');
    } else answer = record.value?.answer;
    if (typeof answer !== 'string' || !answer.trim()) return null;
    return {answer, corrected: true, correctionSource: record.source, record};
  }
  function resolve(records, question, context) {
    const hit = lookup(records, question, context);
    return hit?.corrected ? hit : null;
  }
  function allowsAlternative(question, answer, rejectedChoices) {
    if (!rejectedChoices?.length || !['单选题','多选题'].includes(question.type)) return false;
    try {
      const proposed = create(question,answer,'model-alternative');
      const selected = JSON.stringify(proposed.value.texts);
      return !rejectedChoices.some(texts=>JSON.stringify(texts)===selected);
    } catch { return false; }
  }
  function sameValue(left, right) {
    const a=left.value, b=right.value;
    if(!a || !b || a.kind!==b.kind) return false;
    if(a.kind==='text') return a.answer===b.answer;
    if(a.kind!=='choice' || !Array.isArray(a.texts) || !Array.isArray(b.texts) || a.texts.length!==b.texts.length) return false;
    const texts=[...b.texts].sort();
    return [...a.texts].sort().every((text,i)=>text===texts[i]);
  }
  function questionOf(record) {
    return {type:record.type,title:record.title,options:(Array.isArray(record.options)?record.options:[]).map((text,index)=>String.fromCharCode(65+index)+'. '+text),blankCount:record.blankCount || 0,...(record.imageKey?{imageKey:record.imageKey}:{})};
  }
  function matchesCacheScope(namespace, context) {
    if (context.startsWith('api-service:')) return !namespace ||
      (String(namespace).endsWith(':cache-v1') && legacyApiScope(namespace.slice(0,-':cache-v1'.length),context));
    return context.startsWith('chatgpt:') ? String(namespace || '').startsWith(context+':') : (!namespace || namespace===context+':cache-v1');
  }
  function reconcileCache(cache, records, context, seedNamespace) {
    const updated={...cache};let changed=0;
    records=indexed(records);
    if (!records.length) return {cache:updated,changed};
    for(const cacheKey of Object.keys(updated)) {
      try {
        const [type,title,options,blankCount,namespace,imageKey]=JSON.parse(cacheKey);
        if(!matchesCacheScope(namespace,context)) continue;
        const fixed=lookup(records,{type,title,options,blankCount,imageKey},context);
        if(fixed?.error) {delete updated[cacheKey];changed++;}
        else if(fixed && updated[cacheKey]!==fixed.answer) {updated[cacheKey]=fixed.answer;changed++;}
      } catch { /* old/unrelated cache keys */ }
    }
    if(typeof seedNamespace==='string') for(const record of records) {
      if(record.scope!==context) continue;
      const q=questionOf(record),fixed=resolve(records,q,context);
      if(!fixed) continue;
      const parts=[q.type,normalize(q.title),q.options.map(normalize),q.blankCount];
      if(seedNamespace || q.imageKey)parts.push(seedNamespace);if(q.imageKey)parts.push(q.imageKey);
      const cacheKey=JSON.stringify(parts);
      if(updated[cacheKey]!==fixed.answer) {updated[cacheKey]=fixed.answer;changed++;}
    }
    return {cache:updated,changed};
  }
  const receiptStore = 'xxt_exam_preview_receipts_v1';
  const sharedReceiptStore = 'xxt_exam_receipts_v2';
  function readReceipts() {
    try {
      const rows = JSON.parse(localStorage.getItem(receiptStore) || '[]');
      return Array.isArray(rows) ? rows : [];
    } catch { return []; }
  }
  async function rememberReceipt(question, answer, context, source, confirmation = 'saved') {
    const record = create(question, answer, context);
    const receipt = {key:record.key, value:record.value, at:record.updatedAt, source, confirmation};
    const store = () => {
      const previous = readReceipts().filter(row => row?.key !== receipt.key);
      localStorage.setItem(receiptStore, JSON.stringify([...previous.slice(-299), receipt]));
    };
    if (globalThis.navigator?.locks) await navigator.locks.request(receiptStore, store);
    else store();
    return receipt;
  }
  globalThis.XxtAnswerCorrections = Object.freeze({STORAGE_KEY, normalize, typeOf, scope, key, recordKey, preferredRecord,
    judgementMeaning, optionsOf, create, indexed, lookup, resolve, allowsAlternative, sameValue, questionOf, matchesCacheScope, reconcileCache,
    readReceipts, rememberReceipt, sharedReceiptStore, withApiScope});
})();
