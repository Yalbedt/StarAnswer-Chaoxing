(() => {
  'use strict';
  if(document.getElementById('xxt-correction-review')) return;
  const homework=location.pathname==='/mooc-ans/mooc2/work/view';
  if (!homework && location.pathname.startsWith('/mooc-ans/mooc2/work/')) return;
  const paper=homework?'作业':'试卷', thisPaper=homework?'本次作业':'本卷';
  const submission=homework?'提交':'交卷';
  const {selector}=globalThis.XxtPublishedAnswers;
  const C=globalThis.XxtAnswerCorrections;
  const PLUGIN_VERSION = globalThis.chrome?.runtime?.getManifest?.()?.version || '1.2.39';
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

  const send=(action,data={})=>new Promise((resolve,reject)=>chrome.runtime.sendMessage({action,...data},response=>{
    if(chrome.runtime.lastError) return reject(Error(chrome.runtime.lastError.message));
    if(response?.error || !response) return reject(Error(response?.error || '助手未响应，请重新加载扩展。'));resolve(response);
  }));
  const panel=document.createElement('section');panel.id='xxt-correction-review';
  panel.hidden=true;
  panel.innerHTML=`
    <div class="xxt-review-header">
      <div class="xxt-review-title-wrap">
        <h3>${paper}答案纠正</h3>
        <span class="xxt-review-ver">v${PLUGIN_VERSION}</span>
      </div>
      <div class="xxt-review-head-actions">
        <button id="xxt-review-theme" type="button" class="xxt-theme-pill" title="切换配色"></button>
        <button id="xxt-review-refresh" type="button" class="xxt-review-head-btn" title="重新扫描本页题目与答案">刷新</button>
        <button id="xxt-review-close" type="button" class="xxt-review-head-btn" aria-label="关闭纠正面板">✕</button>
      </div>
    </div>
    <div class="xxt-review-body">
      <p class="xxt-review-intro">把${thisPaper}确定的正确答案存到本机，下次再遇到同题（即使选项打乱）会直接填，不会改动当前已交${paper}。</p>
      <div class="xxt-review-stats">
        <div class="xxt-stat-card" title="${paper}已公布答案，或根据得分已确认正确的题数"><strong id="xxt-stat-verified">0</strong><span>可存入正解</span></div>
        <div class="xxt-stat-card xxt-stat-warn" title="本次${submission}答错，或与正确答案不一致的题数"><strong id="xxt-stat-diff">0</strong><span>答错 / 有出入</span></div>
        <div class="xxt-stat-card" title="${paper}没公布答案且扣分了，需你手动确认的题数"><strong id="xxt-stat-pending">0</strong><span>需手动确认</span></div>
      </div>
      <p id="xxt-review-summary" class="xxt-review-meta"></p>
      <p id="xxt-review-saved" class="xxt-review-meta"></p>
      <div class="xxt-review-sub-row">
        <button id="xxt-review-toggle" type="button" aria-expanded="false" title="展开看看哪些题答错了，以及正确选项是什么">查看错题明细</button>
        <button id="xxt-review-cache" type="button" aria-expanded="false" title="展开查看本页有哪些题已经存进本机，以及存的答案是什么">查看本机已存</button>
      </div>
      <button id="xxt-review-import" type="button" class="xxt-review-primary">一键记下${thisPaper}正确答案</button>
      <label class="xxt-review-switch"><input type="checkbox" id="xxt-review-auto"><span>以后打开${homework?'作业详情页':'已交卷页面'}时，自动记下正确答案</span></label>
      <div id="xxt-review-wrong" hidden></div>
      <div id="xxt-review-saved-list" hidden></div>
      <p id="xxt-review-pending" class="xxt-review-note"></p>
      <div id="xxt-review-evidence"></div>
      <details id="xxt-review-manual">
        <summary id="xxt-review-manual-summary">手动录入正确答案</summary>
        <div class="xxt-review-manual-body">
          <div class="xxt-manual-toolbar">
            <div class="xxt-manual-tabs" role="tablist">
              <button id="xxt-manual-tab-pending" type="button" class="xxt-manual-tab" aria-selected="true">待确认 (0)</button>
              <button id="xxt-manual-tab-all" type="button" class="xxt-manual-tab" aria-selected="false">全部题目 (0)</button>
            </div>
            <select id="xxt-review-question" aria-label="快速跳转到指定题号"></select>
          </div>
          <div id="xxt-review-manual-list"></div>
          <div id="xxt-review-manual-slot" hidden>
            <p id="xxt-review-question-text"></p>
            <input id="xxt-review-answer" placeholder="单选 A，多选 AC，判断填对或错，多空用 | 分隔" autocomplete="off">
            <button id="xxt-review-suggest" type="button" hidden title="避开本次答错的选项，用当前模型重新算一个候选答案">AI 再算</button>
            <button id="xxt-review-save" type="button" class="xxt-review-primary-sm">保存</button>
          </div>
        </div>
      </details>
      <div id="xxt-review-status" role="status"></div>
      <p class="xxt-review-foot">说明：以上只更新本机纠错记录，绝不会改动你已提交的${paper}。</p>
    </div>`;
  document.body.appendChild(panel);
  const entry=document.createElement('button');entry.id='xxt-correction-entry';entry.type='button';
  entry.innerHTML='<span class="xxt-entry-icon" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg></span><span class="xxt-entry-label">纠正答案</span>';
  entry.setAttribute('aria-expanded','false');entry.setAttribute('aria-controls',panel.id);document.body.appendChild(entry);
  function applyUiTheme() {
    const resolved = resolveUiTheme(uiThemeMode);
    panel.setAttribute('data-xxt-theme', resolved);
    entry.setAttribute('data-xxt-theme', resolved);
    const btn = panel.querySelector('#xxt-review-theme');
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
  panel.querySelector('#xxt-review-theme').onclick = () => {
    const next = UI_THEME_ORDER[(UI_THEME_ORDER.indexOf(uiThemeMode) + 1) % UI_THEME_ORDER.length];
    saveUiTheme(next);
  };
  const setOpen=open=>{if(open && !busy) {refresh();if(showSaved)void readSaved();}panel.hidden=!open;entry.setAttribute('aria-expanded',String(open));};
  entry.onclick=()=>setOpen(panel.hidden);
  panel.querySelector('#xxt-review-close').onclick=()=>setOpen(false);
  const get=id=>panel.querySelector('#xxt-review-'+id);
  const list=get('wrong'), savedList=get('saved-list'), summary=get('summary'), status=get('status');
  const button=get('import'), refreshButton=get('refresh'), cacheButton=get('cache'), saveButton=get('save'), number=get('question'), answer=get('answer');
  const manualList=get('manual-list'), manualSlot=get('manual-slot'), questionText=get('question-text'), suggestButton=get('suggest');
  const tabPending=panel.querySelector('#xxt-manual-tab-pending'), tabAll=panel.querySelector('#xxt-manual-tab-all');
  let scan, busy=false, suggesting=false, showSaved=false, lastDiffCount=0;
  let manualFilter='pending', manualUserPickedTab=false;
  const manualDrafts=new Map();
  const savedBadgeByIndex=new Map();
  let sharedReceipts = [];
  function updateToggleLabel() {
    const toggleBtn = get('toggle');
    if (!toggleBtn) return;
    toggleBtn.setAttribute('aria-expanded', String(!list.hidden));
    if (!list.hidden) toggleBtn.textContent = '收起错题明细';
    else toggleBtn.textContent = lastDiffCount ? `查看错题明细 (${lastDiffCount})` : '查看错题明细';
  }
  function updateCacheLabel() {
    if (!cacheButton) return;
    cacheButton.setAttribute('aria-expanded', String(!savedList.hidden));
    cacheButton.textContent = savedList.hidden ? '查看本机已存' : '收起本机已存';
  }
  function friendlySkipReason(reason) {
    if (reason === '未公布唯一的正确答案') return `${paper}没公布答案，且暂无法反推`;
    if (reason === '图片或公式题需人工核对，暂不自动导入') return '含图片或公式，需人工核对';
    if (reason === '答案含图片或公式，需核对原内容') return '答案含图片或公式，需人工核对';
    if (reason === '答案栏没有完整内容') return `${paper}答案栏为空`;
    if (reason === '无法确认填空数量及对应位置') return '无法自动对齐填空位置，请手动录入';
    if (/^提交 .+ 得 .+ 分，本卷未公布完整答案$/.test(reason)) return reason.replace('，本卷未公布完整答案', '（未公布正解，点右侧录入）');
    return reason;
  }
  async function readSharedReceipts() {
    try {
      const data = await globalThis.chrome?.storage?.local?.get(C.sharedReceiptStore);
      sharedReceipts = Array.isArray(data?.[C.sharedReceiptStore]) ? data[C.sharedReceiptStore] : [];
    } catch { sharedReceipts = []; }
  }
  const canImport=()=>scan.items.length + scan.graded.length + scan.rejected.length > 0;
  const selectedQuestion=()=>scan.questions.find(item=>item.index===Number(number.value));

  function describeAnswer(question, answer) {
    if (!answer) return '未作答';
    if (!/单选|多选/.test(question.type)) return answer;
    const choices = C.optionsOf(question).filter(o => answer.includes(o.letter));
    return choices.length ? choices.map(o => o.letter + ' ' + o.text).join('、') : answer;
  }

  function compareSubmissions() {
    // A visible answer key alone tells us nothing about the student's submission.
    const published = [];
    let unavailable = 0;
    for (const item of scan.items) {
      const {question, mine, answer} = item;
      if (!mine) { unavailable++; continue; }
      if (mine === answer) continue;
      try {
        if (!C.sameValue(C.create(question,mine,''), C.create(question,answer,''))) {
          published.push({...item, source:`${thisPaper}公布`});
        }
      } catch { unavailable++; }
    }
    const rows = [
      ...published,
      ...scan.graded.filter(q => q.changed).map(q => ({...q, source:`${thisPaper}得分核实`})),
      ...scan.rejected.map(q => ({...q, mine:q.answer, answer:null}))
    ].sort((a,b) => a.index - b.index);
    return {rows, unavailable};
  }

  function renderDifferences(records, scope, conflicts = []) {
    const {rows, unavailable} = scan.comparison;
    const sourceNames = {platform:'平台公布', graded:'得分核实', manual:'人工纠正', eliminated:'排除后唯一', ordinary:'普通答案'};
    const receipts = new Map();
    if (records) for (const row of [...C.readReceipts(), ...sharedReceipts]) {
      if (row?.key && row.at && (!receipts.has(row.key) || row.at >= receipts.get(row.key).at)) receipts.set(row.key,row);
    }
    list.replaceChildren(...rows.map(row => {
      const div = document.createElement('div');
      div.className = 'xxt-review-item';
      const heading = document.createElement('b');
      heading.textContent = `第${row.index}题 · ${row.question.title}`;
      const submitted = document.createElement('p');
      submitted.className = 'xxt-diff-mine';
      submitted.textContent = `本次${submission}：` + describeAnswer(row.question, row.mine) +
        (row.earned !== undefined ? `（${row.earned}/${row.maximum} 分）` : '');
      const next = document.createElement('p');
      let expected = row.answer;
      let source = row.source;
      if (!expected && records) {
        const hit = C.lookup(records, row.question, scope);
        const rejected = C.create(row.question, row.mine, scope);
        if (hit?.record && !conflicts.includes(C.key(row.question,scope)) && !C.sameValue(hit.record,rejected)) {
          expected = hit.answer;
          source = '当前缓存 · ' + sourceNames[hit.correctionSource];
        }
      }
      next.className = expected ? 'xxt-diff-expect' : 'xxt-diff-pending';
      next.textContent = expected ? source + '：' + describeAnswer(row.question, expected)
        : records ? `待核实：本次得分只能排除${submission}时的组合，请手动录入正解。` : '正在核对本机纠正记录…';
      div.append(heading, submitted, next);
      if (records) {
        const last = receipts.get(C.key(row.question, scope));
        const history = document.createElement('p');
        history.className = 'xxt-diff-history';
        const value = last?.value;
        const seen = value?.kind === 'choice' ? value.texts?.join('、') : value?.answer;
        const level = last?.confirmation === 'selected' ? '最近页面选中（平台保存未核实）' :
          sharedReceipts.includes(last) ? '本机最近确认保存' : '本站最近确认填入';
        history.textContent = seen
          ? `${level}：${seen}（${sourceNames[last.source] || '来源未知'}，${new Date(last.at).toLocaleString('zh-CN')}）。请按时间核对是否属于本次${submission}。`
          : '本站尚无这道题的填答回读记录。本机也未查到其他作答页的记录。';
        div.appendChild(history);
      }
      return div;
    }));
    if (!rows.length) list.textContent = unavailable === scan.total && scan.total
      ? '本页未读到可比对的作答记录，无法判断对错。'
      : `${thisPaper}可核实的题目里，暂未发现答错或有出入的题。`;
  }

  function renderSavedList(rows, total) {
    if (!savedList) return;
    const head = document.createElement('div');
    head.className = 'xxt-saved-head';
    head.textContent = `${thisPaper}本机已存明细（已存 ${rows.length}/${total} 题）`;
    if (!rows.length) {
      const empty = document.createElement('p');
      empty.className = 'xxt-saved-empty';
      empty.textContent = `${thisPaper}目前还没有存进本机的答案。点上方「一键记下」或下方「手动录入」即可保存。`;
      savedList.replaceChildren(head, empty);
      return;
    }
    const items = rows.map(row => {
      const card = document.createElement('div');
      card.className = 'xxt-saved-item';
      const top = document.createElement('div');
      top.className = 'xxt-saved-top';
      const title = document.createElement('b');
      title.textContent = `第${row.index}题 · ${row.question.title}`;
      const badge = document.createElement('span');
      badge.className = 'xxt-saved-badge' + (row.warn ? ' xxt-saved-badge-warn' : '');
      badge.textContent = row.sourceLabel;
      top.append(title, badge);
      card.appendChild(top);
      if (row.answer) {
        const ans = document.createElement('p');
        ans.className = 'xxt-saved-answer';
        ans.textContent = '已存答案：' + describeAnswer(row.question, row.answer);
        card.appendChild(ans);
      }
      if (row.note) {
        const note = document.createElement('p');
        note.className = 'xxt-saved-warn';
        note.textContent = row.note;
        card.appendChild(note);
      }
      return card;
    });
    const nodes = [head, ...items];
    if (total > rows.length) {
      const more = document.createElement('p');
      more.className = 'xxt-saved-more';
      more.textContent = `另有 ${total - rows.length} 题尚未存入本机。`;
      nodes.push(more);
    }
    savedList.replaceChildren(...nodes);
  }

  function updateSaved(records, scope, cache, conflicts=[]) {
    records=C.indexed(records);
    const cached=new Set();
    const cachedAnswers=new Map();
    for(const [cacheKey,value] of Object.entries(cache)) {
      if(typeof value!=='string' || !value.trim()) continue;
      try {
        const [type,title,options,blankCount,namespace,imageKey]=JSON.parse(cacheKey);
        if(C.matchesCacheScope(namespace,scope)) {
          const k = C.key({type,title,options,blankCount,imageKey},scope);
          cached.add(k);
          if (!cachedAnswers.has(k)) cachedAnswers.set(k, value.trim());
        }
      } catch { /* Ignore unrelated cache entries. */ }
    }
    let verified=0, manual=0, cacheHits=0, historical=0, eliminated=0;
    const disputed=new Set(conflicts);
    const pending=new Set(scan.skipped.map(item=>item.index));
    const candidates=new Map([...scan.items,...scan.graded].map(item=>[item.index,item.answer]));
    const lost=new Map(scan.rejected.map(item=>[item.index,item]));
    const disputedIndices=[], staleIndices=[], missingIndices=[], manualIndices=[];
    const savedRows=[];
    const sourceLabels = {platform:'平台公布', graded:'得分核实', eliminated:'排除得出', manual:'手动录入'};
    for(const {question,index} of scan.questions) {
      const key=C.key(question,scope);
      if(cached.has(key)) cacheHits++;
      if(disputed.has(key)) {
        disputedIndices.push(index);
        savedRows.push({index, question, answer:'', sourceLabel:'存在冲突', warn:true, note:`${thisPaper}结果与已有记录不一致，请手动核对`});
        continue;
      }
      const hit=C.lookup(records,question,scope);
      const record=hit?.record;
      if(!record) {
        if(candidates.has(index)) missingIndices.push(index);
        if(hit?.error) {
          savedRows.push({index, question, answer:'', sourceLabel:'待核对', warn:true, note:hit.error});
        } else if (cachedAnswers.has(key)) {
          savedRows.push({index, question, answer:cachedAnswers.get(key), sourceLabel:'普通缓存', warn:false, note:''});
        }
        continue;
      }
      if (lost.has(index) && C.sameValue(record,C.create(question,lost.get(index).answer,scope))) {
        staleIndices.push(index);
        savedRows.push({index, question, answer:hit.answer, sourceLabel:'旧记录待更新', warn:true, note:`该答案在${thisPaper}已扣分，点上方「一键记下」可更新`});
        continue;
      }
      if(candidates.has(index) && !C.sameValue(record,C.create(question,candidates.get(index),scope))) {
        if(record.source==='platform' && scan.graded.some(item=>item.index===index)) {
          disputedIndices.push(index);
          savedRows.push({index, question, answer:hit.answer, sourceLabel:'存在冲突', warn:true, note:`与${thisPaper}得分结果不一致，请核对`});
        } else {
          staleIndices.push(index);
          savedRows.push({index, question, answer:hit.answer, sourceLabel:'旧记录待更新', warn:true, note:`与${thisPaper}新确认的答案不一致，点上方「一键记下」可更新`});
        }
        continue;
      }
      if(record.source==='platform' || record.source==='graded' || record.source==='eliminated') {
        verified++;
        if (record.source==='eliminated') eliminated++;
        else if (!candidates.has(index)) historical++;
        pending.delete(index);
        savedRows.push({index, question, answer:hit.answer, sourceLabel:sourceLabels[record.source] || '已核实', warn:false, note:''});
      } else if(record.source==='manual') {
        manual++;
        manualIndices.push(index);
        pending.delete(index);
        savedRows.push({index, question, answer:hit.answer, sourceLabel:'手动录入', warn:false, note:''});
      }
    }
    const sourceBits = [];
    const fromThisPaper = verified - historical - eliminated;
    if (fromThisPaper > 0) sourceBits.push(`${thisPaper}确认 ${fromThisPaper} 道`);
    if (historical > 0) sourceBits.push(`以前存过 ${historical} 道`);
    if (eliminated > 0) sourceBits.push(`排除错项得出 ${eliminated} 道`);
    get('saved').textContent = `${thisPaper}已保存 ${verified}/${scan.total} 道核实答案，手动录入 ${manual} 道，本机缓存命中 ${cacheHits} 道。`
      + (sourceBits.length ? `\n（来源：${sourceBits.join('，')}）` : '');
    const format=indices=>indices.join('、');
    get('pending').textContent=[
      pending.size?`待核对题号：${format([...pending])}`:'',
      manualIndices.length?`仅手动录入（尚未被官方答案或满分验证）：${format(manualIndices)}`:'',
      disputedIndices.length?`答案有冲突的题号：${format(disputedIndices)}`:'',
      staleIndices.length?`旧缓存与${thisPaper}不一致（点上方一键记下可更新）：${format(staleIndices)}`:'',
      missingIndices.length?`${thisPaper}已确认正解但尚未存入：${format(missingIndices)}`:''
    ].filter(Boolean).join('。');
    savedBadgeByIndex.clear();
    for (const row of savedRows) {
      savedBadgeByIndex.set(row.index, {
        label: row.answer ? `已存 ${row.answer}` : row.sourceLabel,
        warn: !!row.warn
      });
    }
    renderSavedList(savedRows, scan.total);
    renderDifferences(records, scope, conflicts);
    refreshManualBadges();
  }

  async function readSaved() {
    showSaved=true;
    const snapshot=scan;
    try {
      const [settings]=await Promise.all([send('getSettings'),readSharedReceipts()]);
      if(busy || scan!==snapshot) return;
      let cache={};
      try { cache=JSON.parse(localStorage.getItem('xxt_answer_cache_v2') || '{}') || {}; } catch { cache={}; }
      updateSaved(settings.correctionRecords || [],C.scope(settings),cache);
    } catch(error) {
      if(!busy && scan===snapshot) {
        const msg = '暂时读不到本机已存记录，请点右上角「刷新」或按 F5 重试。';
        get('saved').textContent = msg;
        if (savedList && !savedList.hidden) {
          savedList.textContent = msg + (error?.message ? `（${error.message}）` : '');
        }
      }
    }
  }

  function pendingQuestionItems() {
    if (!scan) return [];
    const skippedSet = new Set(scan.skipped.map(s => s.index));
    return scan.questions.filter(item => skippedSet.has(item.index));
  }

  function manualBadgeFor(item) {
    const savedInfo = savedBadgeByIndex.get(item.index);
    if (savedInfo) return { text: savedInfo.label, cls: savedInfo.warn ? 'xxt-manual-badge-warn' : 'xxt-manual-badge-ok' };
    if (scan.rejected.some(r => r.index === item.index)) return { text: '已扣分 · 待改', cls: 'xxt-manual-badge-warn' };
    if (scan.skipped.some(s => s.index === item.index)) return { text: '待确认', cls: 'xxt-manual-badge-warn' };
    return { text: '已确认', cls: 'xxt-manual-badge-ok' };
  }

  function refreshManualBadges() {
    if (!manualList || !scan) return;
    for (const card of manualList.querySelectorAll('.xxt-manual-card')) {
      const idx = Number(card.dataset.qIndex);
      const item = scan.questions.find(q => q.index === idx);
      const badgeEl = card.querySelector('.xxt-manual-badge');
      if (item && badgeEl) {
        const info = manualBadgeFor(item);
        badgeEl.textContent = info.text;
        badgeEl.className = 'xxt-manual-badge ' + info.cls;
      }
    }
  }

  function setManualControlsDisabled(disabled) {
    if (!manualList) return;
    for (const el of manualList.querySelectorAll('input, button')) {
      if (el.classList.contains('xxt-manual-inline-suggest') || el === suggestButton) {
        el.disabled = disabled || suggesting;
      } else {
        el.disabled = disabled;
      }
    }
  }

  function saveManualItem(item, inputEl) {
    if (busy || !item) return;
    try {
      const raw = inputEl.value;
      const proof = scan.rejected.find(r => r.index === item.index);
      if (proof && C.sameValue(C.create(item.question, raw, ''), C.create(item.question, proof.answer, ''))) {
        status.textContent = `第 ${item.index} 题你填的这个答案在${thisPaper}已经被扣分了，请核对后再保存。`;
        return;
      }
      void save('saveCorrection', { question: item.question, answer: raw }).then(ok => {
        if (ok) {
          manualDrafts.delete(item.index);
          inputEl.value = '';
        }
      });
    } catch (error) { status.textContent = error.message; }
  }

  async function suggestManualItem(item, inputEl, btnEl) {
    const snapshot = scan;
    const proof = scan.rejected.find(r => r.index === item?.index);
    if (!proof || busy || suggesting) return;
    suggesting = true;
    btnEl.disabled = true;
    status.textContent = `正在避开错项，用当前模型重新算第 ${item.index} 题…`;
    try {
      const result = await send('suggestReviewAnswer', { question: proof.question, submitted: proof.answer });
      if (scan !== snapshot || busy) return;
      inputEl.value = result.answer;
      manualDrafts.set(item.index, result.answer);
      status.textContent = `第 ${item.index} 题模型候选答案：${result.answer}。请核对无误后再点「保存」。`;
    } catch (error) {
      if (scan === snapshot) status.textContent = error.message;
    } finally {
      suggesting = false;
      btnEl.disabled = busy;
    }
  }

  function renderManualList({ scrollToActive = false } = {}) {
    if (!manualList || !scan) return;
    const prevScroll = manualList.scrollTop;
    const pendingItems = pendingQuestionItems();
    if (!manualUserPickedTab) {
      manualFilter = pendingItems.length ? 'pending' : 'all';
    }
    if (tabPending) {
      tabPending.textContent = `待确认 (${pendingItems.length})`;
      tabPending.setAttribute('aria-selected', String(manualFilter === 'pending'));
    }
    if (tabAll) {
      tabAll.textContent = `全部题目 (${scan.questions.length})`;
      tabAll.setAttribute('aria-selected', String(manualFilter === 'all'));
    }

    manualSlot.append(questionText, answer, suggestButton, saveButton);
    const visibleItems = manualFilter === 'pending' ? pendingItems : scan.questions;
    if (!visibleItems.length) {
      const empty = document.createElement('p');
      empty.className = 'xxt-manual-empty';
      empty.textContent = scan.questions.length
        ? `${thisPaper}没有待确认的题目，点上方「全部题目」可查看和修改任意一题。`
        : '暂未读到可录入的题目。';
      manualList.replaceChildren(empty);
      questionText.textContent = '';
      answer.value = '';
      saveButton.disabled = true;
      suggestButton.hidden = true;
      return;
    }

    let activeIndex = Number(number.value);
    if (!visibleItems.some(item => item.index === activeIndex)) {
      activeIndex = visibleItems[0].index;
      number.value = String(activeIndex);
    }

    let activeCard = null;
    const cards = visibleItems.map(item => {
      const isActive = item.index === activeIndex;
      const proof = scan.rejected.find(r => r.index === item.index);
      const badgeInfo = manualBadgeFor(item);
      const card = document.createElement('div');
      card.className = 'xxt-manual-card' + (isActive ? ' xxt-manual-card-active' : '');
      card.dataset.qIndex = String(item.index);

      const head = document.createElement('div');
      head.className = 'xxt-manual-card-head';
      const title = document.createElement('b');
      title.textContent = `第 ${item.index} 题 · ${item.question.type}`;
      const badge = document.createElement('span');
      badge.className = 'xxt-manual-badge ' + badgeInfo.cls;
      badge.textContent = badgeInfo.text;
      head.append(title, badge);
      card.appendChild(head);

      const qText = isActive ? questionText : document.createElement('p');
      qText.className = 'xxt-manual-qtext';
      qText.textContent = [item.question.title, ...item.question.options].join('\n');
      card.appendChild(qText);

      if (proof) {
        const hint = document.createElement('p');
        hint.className = 'xxt-manual-proof';
        hint.textContent = `本次${submission}选 ${proof.answer} 得 ${proof.earned}/${proof.maximum} 分（已自动排除该错项）`;
        card.appendChild(hint);
      }

      const row = document.createElement('div');
      row.className = 'xxt-manual-card-row';
      if (isActive) {
        activeCard = card;
        answer.value = manualDrafts.get(item.index) ?? '';
        answer.disabled = busy;
        suggestButton.hidden = !proof;
        suggestButton.disabled = busy || suggesting;
        saveButton.disabled = busy;
        row.append(answer, suggestButton, saveButton);
      } else {
        const inp = document.createElement('input');
        inp.className = 'xxt-manual-inline-input';
        inp.placeholder = '单选 A，多选 AC，判断填对或错';
        inp.autocomplete = 'off';
        inp.value = manualDrafts.get(item.index) ?? '';
        inp.disabled = busy;
        inp.oninput = () => manualDrafts.set(item.index, inp.value);
        inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); saveManualItem(item, inp); } };
        row.appendChild(inp);
        if (proof) {
          const sBtn = document.createElement('button');
          sBtn.type = 'button';
          sBtn.className = 'xxt-manual-inline-suggest';
          sBtn.textContent = 'AI 再算';
          sBtn.title = '避开本次答错的选项，用当前模型重新算一个候选答案';
          sBtn.disabled = busy || suggesting;
          sBtn.onclick = () => { void suggestManualItem(item, inp, sBtn); };
          row.appendChild(sBtn);
        }
        const okBtn = document.createElement('button');
        okBtn.type = 'button';
        okBtn.className = 'xxt-review-primary-sm xxt-manual-inline-save';
        okBtn.textContent = '保存';
        okBtn.disabled = busy;
        okBtn.onclick = () => saveManualItem(item, inp);
        row.appendChild(okBtn);
      }
      card.appendChild(row);
      return card;
    });

    manualList.replaceChildren(...cards);
    if (scrollToActive && activeCard) {
      activeCard.scrollIntoView?.({ block: 'nearest' });
    } else {
      manualList.scrollTop = prevScroll;
    }
  }

  function showQuestion(opts) {
    renderManualList(opts);
  }

  function refresh() {
    const next=globalThis.XxtPublishedAnswers.read(document);
    if (homework && scan && JSON.stringify(scan.questions)!==JSON.stringify(next.questions)) {
      manualDrafts.clear();
      savedBadgeByIndex.clear();
    }
    scan=next;
    scan.comparison = compareSubmissions();
    const diffCount = scan.comparison.rows.length;
    lastDiffCount = diffCount;
    const confirmedCount = scan.items.length + scan.graded.length;
    const judgeFixed = scan.graded.filter(q => q.changed).length;
    const sv = panel.querySelector('#xxt-stat-verified');
    const sd = panel.querySelector('#xxt-stat-diff');
    const sp = panel.querySelector('#xxt-stat-pending');
    if (sv) sv.textContent = String(confirmedCount);
    if (sd) sd.textContent = scan.total && scan.comparison.unavailable === scan.total ? '—' : String(diffCount);
    if (sp) sp.textContent = String(scan.skipped.length);
    updateToggleLabel();
    if (!scan.total) {
      summary.textContent = '还没读到本页题目，等页面加载完后点右上角「刷新」。';
    } else if (scan.items.length && scan.graded.length) {
      summary.textContent = `${paper}公布了 ${scan.items.length}/${scan.total} 道答案，另按得分确认了 ${scan.graded.length} 道${judgeFixed ? `（含 ${judgeFixed} 道答错的判断题已反推正解）` : ''}${scan.skipped.length ? `；还有 ${scan.skipped.length} 题无法自动确定。` : '。'}`;
    } else if (scan.items.length) {
      summary.textContent = `${paper}公布了 ${scan.items.length}/${scan.total} 道正确答案${scan.skipped.length ? `，另有 ${scan.skipped.length} 题无法自动确定。` : '，可直接一键记下。'}`;
    } else if (scan.graded.length) {
      summary.textContent = `${paper}没直接公布答案（${scan.items.length}/${scan.total}），但按得分已确认 ${scan.graded.length} 道正解${judgeFixed ? `（含 ${judgeFixed} 道答错的判断题已自动反推）` : ''}${scan.skipped.length ? `；另有 ${scan.skipped.length} 题需手动确认。` : '。'}`;
    } else {
      summary.textContent = `${paper}没公布答案（${scan.items.length}/${scan.total}），且暂无法靠得分反推正解；可在下方「手动录入正确答案」里补充。`;
    }
    if (scan.comparison.unavailable) {
      summary.textContent += ` 其中 ${scan.comparison.unavailable} 题未读到有效作答，不计入错题。`;
    }
    if (confirmedCount > 0) {
      button.textContent = `一键记下这 ${confirmedCount} 道正确答案`;
    } else if (scan.rejected.length > 0) {
      button.textContent = `记下这 ${scan.rejected.length} 道错项（下次自动避开）`;
    } else {
      button.textContent = `${thisPaper}暂无可自动记下的答案`;
    }
    const manualSummary = panel.querySelector('#xxt-review-manual-summary');
    if (manualSummary) {
      manualSummary.textContent = scan.skipped.length
        ? `手动录入正确答案（${scan.skipped.length} 题待确认）`
        : '手动录入正确答案';
    }
    get('pending').textContent=scan.skipped.length
      ? `待核对题号：${scan.skipped.map(q=>q.index).join('、')}`
      : '';
    get('evidence').replaceChildren(...scan.skipped.map(item=>{
      const row=document.createElement('div');
      const textSpan=document.createElement('span');
      textSpan.className='xxt-ev-text';
      textSpan.textContent=`第 ${item.index} 题 · ${friendlySkipReason(item.reason)}`;
      row.appendChild(textSpan);
      if(scan.questions.some(q=>q.index===item.index)) {
        const choose=document.createElement('button');
        choose.type='button';
        choose.textContent='去填这题';
        choose.onclick=()=>editQuestion(item.index);
        row.appendChild(choose);
      }
      return row;
    }));
    renderDifferences();
    button.disabled=busy || !canImport();
    get('manual').hidden=!scan.questions.length;
    const selected=number.value;
    number.replaceChildren(...scan.questions.map(item=>new Option(`第 ${item.index} 题 · ${item.question.type}`,String(item.index))));
    if(scan.questions.some(item=>String(item.index)===selected)) number.value=selected;
    showQuestion();
  }

  function editQuestion(index) {
    if (busy) return;
    if (!scan.questions.some(item=>item.index===index)) {
      const reason=scan.skipped.find(item=>item.index===index)?.reason;
      get('manual').open=false;
      status.textContent='第 '+index+' 题暂不能纠正，'+(reason || '请刷新后再试。');
      status.scrollIntoView?.({block:'nearest'});
      return;
    }
    manualUserPickedTab=true;
    manualFilter=scan.skipped.some(item=>item.index===index)?'pending':'all';
    number.value=String(index);
    get('manual').open=true;
    showQuestion({scrollToActive:true});
    answer.focus();
  }

  // Keep our controls outside the stem, options and published answer fields.
  function addHomeworkButtons() {
    const nodes=[...document.querySelectorAll(selector)];
    nodes.forEach((node,i)=>{
      const anchor=node.querySelector('.mark_answer') || node.querySelector('h3.mark_name');
      if (!anchor) return;
      let edit=node.querySelector('button.xxt-homework-correct');
      if (!edit) {
        edit=document.createElement('button');
        edit.type='button';
        edit.className='xxt-homework-correct';
        edit.textContent='纠正答案';
        edit.setAttribute('aria-controls',panel.id);
        anchor.after(edit);
      }
      edit.setAttribute('aria-label','纠正答案（第 '+(i+1)+' 题）');
      edit.onclick=event=>{
        event.stopPropagation();
        if (busy) return;
        const index=[...document.querySelectorAll(selector)].indexOf(node)+1;
        if (!index) return;
        status.textContent='';
        setOpen(true);
        editQuestion(index);
      };
    });
  }

  async function save(action,data) {
    busy=true;
    button.disabled=refreshButton.disabled=cacheButton.disabled=saveButton.disabled=number.disabled=answer.disabled=true;
    setManualControlsDisabled(true);
    status.textContent='正在保存到本机题库…';
    let recordsSaved=false;
    try {
      const [settings]=await Promise.all([send('getSettings'),readSharedReceipts()]);
      const result=await send(action,{...data,expectedScope:C.scope(settings)});
      recordsSaved=true;
      showSaved=true;
      const old=JSON.parse(localStorage.getItem('xxt_answer_cache_v2') || '{}');
      const synced=C.reconcileCache(old,result.records || [],result.scope || C.scope(settings),result.cacheNamespace ?? (settings.provider==='chatgpt'?`chatgpt:${settings.chatgptAccountId}:${settings.chatgptModel}`:''));
      localStorage.setItem('xxt_answer_cache_v2',JSON.stringify(synced.cache));
      updateSaved(result.records || [],result.scope || C.scope(settings),synced.cache,result.conflicts);
      status.textContent=action==='saveCorrection'
        ? `已保存手动纠正，已同步更新 ${synced.changed} 条本地缓存。`
        : `已导入 ${result.imported} 条（更新已有记录 ${result.replaced || 0} 条），${result.unchanged} 条已一致，${result.conflicts.length} 条冲突待核对${result.newlyRejected ? `；另记录 ${result.newlyRejected} 个错误选项供下次避开` : ''}；已同步更新 ${synced.changed} 条本地缓存。`;
      return true;
    } catch(error) {status.textContent=(recordsSaved?'纠正记录已保存，但缓存同步失败，请重试：':'保存失败：')+error.message;}
    finally {
      busy=false;
      button.disabled=!canImport();
      refreshButton.disabled=cacheButton.disabled=number.disabled=answer.disabled=false;
      saveButton.disabled=!selectedQuestion();
      setManualControlsDisabled(false);
    }
  }

  get('toggle').onclick=()=>{
    const opening = list.hidden;
    list.hidden = !opening;
    if (opening && savedList) { savedList.hidden = true; updateCacheLabel(); }
    updateToggleLabel();
    if (opening) void readSaved();
  };
  refreshButton.onclick=()=>{status.textContent='';refresh();void readSaved();};
  cacheButton.onclick=()=>{
    const opening = savedList.hidden;
    savedList.hidden = !opening;
    if (opening) {
      list.hidden = true;
      updateToggleLabel();
      if (!savedList.childElementCount) savedList.textContent = '正在读取本机已存记录…';
    }
    updateCacheLabel();
    if (opening) void readSaved();
  };
  if (tabPending) {
    tabPending.onclick = () => {
      manualUserPickedTab = true;
      manualFilter = 'pending';
      renderManualList();
    };
  }
  if (tabAll) {
    tabAll.onclick = () => {
      manualUserPickedTab = true;
      manualFilter = 'all';
      renderManualList();
    };
  }
  number.onchange = () => {
    const idx = Number(number.value);
    if (manualFilter === 'pending' && !pendingQuestionItems().some(item => item.index === idx)) {
      manualUserPickedTab = true;
      manualFilter = 'all';
    }
    showQuestion({ scrollToActive: true });
  };
  answer.oninput = () => {
    const current = selectedQuestion();
    if (current) manualDrafts.set(current.index, answer.value);
  };
  answer.onkeydown = e => {
    if (e.key === 'Enter') { e.preventDefault(); saveManualItem(selectedQuestion(), answer); }
  };
  suggestButton.onclick = () => {
    void suggestManualItem(selectedQuestion(), answer, suggestButton);
  };
  async function importPaper(automatic=false) {
    if(busy) return false;
    const latest=globalThis.XxtPublishedAnswers.read(document);
    const fingerprint = data => JSON.stringify([data.items,data.graded,data.rejected]);
    const current = fingerprint(latest);
    if (automatic && current === lastAutomatic) return;
    if(current!==fingerprint(scan)) {
      refresh();
      if (!automatic) { status.textContent='页面公布的答案有变化，请核对后再导入。'; return; }
    }
    const payload=({question,answer})=>({question,answer});
    if (canImport() && await save('importPublishedCorrections',{
      automatic,
      items:latest.items.map(payload),gradedItems:latest.graded.map(payload),
      rejectedItems:latest.rejected.map(({question,answer,earned,maximum})=>({question,answer,earned,maximum}))
    })) lastAutomatic=current;
  }
  button.onclick=()=>{void importPaper();};
  const auto=get('auto'), preference=homework?'xxt_auto_import_homework_v1':'xxt_auto_import_review_v1';
  let lastAutomatic='', autoTimer;
  const schedule=()=>{
    clearTimeout(autoTimer);
    if (auto.checked) autoTimer=setTimeout(()=>{
      if (busy) schedule();
      else void importPaper(true);
    },350);
  };
  const observer=new MutationObserver(changes=>{
    if (homework && changes.some(change=>[...change.addedNodes,...change.removedNodes].some(node=>
      node.matches?.(selector+', h3.mark_name, .mark_answer') || node.querySelector?.(selector+', h3.mark_name, .mark_answer')))) {
      addHomeworkButtons();
    }
    if (!auto.checked) return;
    if (changes.some(change=>change.target.parentElement?.closest(selector) ||
      change.target.closest?.(selector) || [...change.addedNodes].some(node=>node.matches?.(selector) || node.querySelector?.(selector)))) schedule();
  });
  function setAutomatic(enabled) {
    auto.checked=enabled;
    observer.disconnect();
    if (enabled) observer.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['hidden','class','style']});
    else if (homework) observer.observe(document.body,{childList:true,subtree:true});
    schedule();
  }
  const preferences=globalThis.chrome?.storage?.local;
  if (homework) {
    addHomeworkButtons();
    setAutomatic(false);
  }
  if (preferences) {
    auto.disabled=true;
    preferences.get(preference).then(data=>setAutomatic(data[preference]===true))
      .catch(()=>{status.textContent='自动纠正偏好读取失败。';}).finally(()=>{auto.disabled=false;});
    auto.onchange=async()=>{
      const enabled=auto.checked;
      auto.disabled=true;
      try { await preferences.set({[preference]:enabled}); setAutomatic(enabled); }
      catch { setAutomatic(!enabled); status.textContent='自动纠正偏好保存失败。'; }
      finally {auto.disabled=false;}
    };
    globalThis.chrome.storage.onChanged?.addListener((changes,area)=>{
      if (area==='local' && changes[preference]) setAutomatic(changes[preference].newValue===true);
    });
  } else auto.disabled=true;
  saveButton.onclick=()=>{
    saveManualItem(selectedQuestion(), answer);
  };
  refresh();
})();
