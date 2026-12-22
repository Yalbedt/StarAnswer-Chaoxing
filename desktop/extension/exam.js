// Exam entry: temporary-save ordering and server callback confirmation live here.
(() => {
  'use strict';
  window.__xxtCreatePageAdapter = helpers => {
  function isExamPreviewPage() {
    return location.pathname === '/exam-ans/mooc2/exam/preview';
  }

  const initialSavedExamAnswers = new WeakMap();
  let previewStopEpoch = 0;
  let previewSaveBlocked = false;
  let previewFillQueue = Promise.resolve();
  const saveWaiters = new Set();
  function wakeSaveWaiters() { for (const wake of [...saveWaiters]) wake(); }

  function examPreviewContext(element) {
    if (!isExamPreviewPage()) return null;
    const wrapper = element.closest('div[id^="sigleQuestionDiv_"]');
    const qid = wrapper?.id.match(/^sigleQuestionDiv_(\d+)$/)?.[1];
    if (!qid) return null;
    // Official preview pages use answers<qid> for multiple-choice questions.
    // Resolve exactly one answer field, leaving unrelated metadata untouched.
    const fields = wrapper.querySelectorAll(`[name="answer${qid}"], [name="answers${qid}"]`);
    return {wrapper, field: fields.length === 1 ? fields[0] : null,
      card: document.getElementById('answerSheet' + qid)};
  }

  function captureSavedExamAnswers() {
    if (!isExamPreviewPage()) return;
    for (const element of document.querySelectorAll('div[id^="sigleQuestionDiv_"]')) {
      const context = examPreviewContext(element);
      if (context?.field?.value && context.card?.classList.contains('active') && !element.classList.contains('_unsavedstate')) {
        initialSavedExamAnswers.set(element, context.field.value);
      }
    }
  }

  function previewAnswerIsSaved(element) {
    const context = examPreviewContext(element);
    if (!context?.field?.value || !context.card?.classList.contains('active') || context.wrapper.classList.contains('_unsavedstate')) return false;
    const {wrapper, field} = context;
    return initialSavedExamAnswers.get(wrapper) === field.value ||
      (Number(wrapper.getAttribute('data-xxt-exam-save-seq')) > 0 && wrapper.getAttribute('data-xxt-exam-saved-answer') === field.value);
  }

  // The visible letter can differ from the value sent by the exam form.
  // A receipt for the last click alone cannot confirm a complete selection.
  function auditChoice(question, answer) {
    if (!isExamPreviewPage() || !/单选|多选|判断/.test(question.type)) return null;
    const context = examPreviewContext(question.element);
    const controls = helpers.choiceControls(question);
    const selected = controls.filter(o => helpers.optionIsSelected(o.element));
    const letters = rows => rows.map(o => o.letter).sort().join('');
    const choice = letters(selected);
    const C = globalThis.XxtAnswerCorrections;
    let expected = String(answer).replace(/[,，、\s]/g, '').toUpperCase().split('').sort().join('');
    if (/判断/.test(question.type)) {
      const meaning = C?.judgementMeaning(answer);
      const labels = C?.optionsOf(question) || [];
      expected = meaning && labels.length === 2 && new Set(labels.map(o => C.judgementMeaning(o.text))).size === 2
        ? labels.filter(o => C.judgementMeaning(o.text) === meaning).map(o => o.letter).join('') : '';
    }
    const wanted = controls.filter(o => expected.includes(o.letter));
    const storage = controls.map(o => o.element.querySelector('span[class*="num_option"]')?.getAttribute('data'));
    const raw = context?.field?.value || '';
    const label = choice || '未选';
    if (!context?.field || !expected || !wanted.length || letters(wanted) !== expected ||
        controls.length < 2 || new Set(controls.map(o => o.letter)).size !== controls.length ||
        storage.some(v => !v) || new Set(storage).size !== storage.length) {
      return {state:'unknown', message:`页面选项 ${label}，无法完整核对保存值。`};
    }
    const multi = /多选/.test(question.type);
    const stored = wanted.map(o => storage[controls.indexOf(o)]);
    if (multi && storage.some(v => !/^[A-Z]$/.test(v))) {
      return {state:'unknown', message:'多选存储格式无法核对。'};
    }
    const expectedStored = multi ? stored.sort().join('') : stored[0];
    const fieldMatches = multi ? [...raw].sort().join('') === expectedStored : raw === expectedStored;
    const detail = `应选 ${expected}，页面选项 ${label}`;
    if (!choice && !raw) return {state:'empty', message:detail + '。'};
    if (choice !== expected || !fieldMatches) {
      return {state:'different', message:detail + (choice === expected ? '，试卷保存字段与应选项不符。' : '，与应选项不符。')};
    }
    return previewAnswerIsSaved(question.element)
      ? {state:'saved', message:detail + '，已确认保存。'}
      : {state:'unconfirmed', message:detail + '，尚未确认保存。'};
  }

  function waitPreviewSave(check, epoch, timeout = 12000, targets = []) {
    // Save receipts and answer-card changes wake the verifier immediately. Keep a
    // bounded fallback for pages that do not publish an observed DOM mutation.
    return new Promise((resolve, reject) => {
      let ended = false, elapsed = 0, timer, observer;
      const finish = (value, error) => {
        if (ended) return true;
        ended = true;
        clearTimeout(timer);
        observer?.disconnect();
        saveWaiters.delete(wake);
        if (error) reject(error); else resolve(value);
        return true;
      };
      const wake = () => {
        if (ended) return true;
        try {
          if (previewSaveBlocked || epoch !== previewStopEpoch) return finish(false);
          if (check()) return finish(true);
        } catch (error) { return finish(false, error); }
        return false;
      };
      saveWaiters.add(wake);
      if (wake()) return;
      if (typeof MutationObserver === 'function') {
        try {
          observer = new MutationObserver(wake);
          observer.observe(document.documentElement, {attributes: true,
            attributeFilter: ['data-xxt-exam-save-observer', 'data-xxt-exam-save-busy']});
          for (const target of targets) if (target?.isConnected) observer.observe(target, {attributes: true,
            attributeFilter: ['class', 'data-xxt-exam-save-seq', 'data-xxt-exam-saved-answer']});
        } catch { observer?.disconnect(); observer = null; }
      }
      const poll = () => {
        elapsed += 50;
        if (wake()) return;
        if (elapsed >= timeout) { finish(false); return; }
        timer = setTimeout(poll, 50);
      };
      timer = setTimeout(poll, 50);
    });
  }

  function blockPreviewSave(message) {
    if (previewSaveBlocked) return false;
    previewSaveBlocked = true;
    wakeSaveWaiters();
    helpers.log('❌ ' + message + '，已停止本轮填答，未确认保存的题目不计成功。');
    if (helpers.isRunning()) helpers.halt();
    return false;
  }

  async function prepareFill() {
    if (!isExamPreviewPage()) return true;
    const epoch = previewStopEpoch;
    const ready = await waitPreviewSave(() => document.documentElement.getAttribute('data-xxt-exam-save-observer') === '1.2.5' &&
      document.documentElement.getAttribute('data-xxt-exam-save-busy') === '0', epoch, 3000);
    if (epoch !== previewStopEpoch) return false;
    if (!ready) return blockPreviewSave('保存连接未就绪：考试保存组件未加载或页面仍在保存；若一直未就绪，请重新加载扩展并刷新考试页');
    return true;
  }

  async function clickPreviewOption(option) {
    if (previewSaveBlocked) return false;
    const context = examPreviewContext(option);
    const epoch = previewStopEpoch;
    const idleStarted = performance.now();
    if (!context?.field || !context.card) return blockPreviewSave('缺少考试答案字段或答题卡，请回正式答题页核对');
    const ready = await waitPreviewSave(() => document.documentElement.getAttribute('data-xxt-exam-save-observer') === '1.2.5' &&
      document.documentElement.getAttribute('data-xxt-exam-save-busy') === '0', epoch);
    if (epoch !== previewStopEpoch) return false;
    if (!ready) return blockPreviewSave('保存连接未就绪或上一题仍在保存');
    const idleMs = Math.round(performance.now() - idleStarted);
    if (helpers.optionIsSelected(option)) {
      if (previewAnswerIsSaved(option)) return true;
      return blockPreviewSave('该选项只有选中状态，尚无保存确认；请刷新页面恢复服务器记录后再填答');
    }
    const handler = option.getAttribute('onclick') || '';
    if (!/^\s*(?:saveSingleSelect|saveMultiSelect|clickSaveMultiSelect)\(this,\s*['"]\d+['"]\s*\)\s*;?\s*$/.test(handler)) {
      return blockPreviewSave('未找到已支持的官方选项保存事件');
    }
    const previous = context.wrapper.getAttribute('data-xxt-exam-save-seq');
    const storedChoice = option.querySelector('span[class*="num_option"]')?.getAttribute('data');
    if (!storedChoice || !/^[A-Z]+$/i.test(storedChoice)) return blockPreviewSave('无法核对选项的考试存储值');
    const saveStarted = performance.now();
    option.click();
    const saved = await waitPreviewSave(() => context.wrapper.isConnected &&
      context.wrapper.getAttribute('data-xxt-exam-save-seq') !== previous &&
      document.documentElement.getAttribute('data-xxt-exam-save-busy') === '0' &&
      context.field.value.includes(storedChoice) && helpers.optionIsSelected(option) && previewAnswerIsSaved(option), epoch, 12000, [context.wrapper, context.card]);
    if (epoch !== previewStopEpoch) return false;
    if (!saved) return blockPreviewSave('该题保存失败、超时或已停止，请检查网络及页面提示');
    helpers.log(`[填答耗时] 等待页面空闲 ${idleMs}ms；本题保存确认 ${Math.round(performance.now() - saveStarted)}ms。`);
    return true;
  }

  async function autoFillAnswer(question, answer) {
    if (!isExamPreviewPage()) return helpers.fillAnswerControls(question, answer);
    const epoch = previewStopEpoch;
    const job = previewFillQueue.then(async () => {
      if (previewSaveBlocked || epoch !== previewStopEpoch) return false;
      if (!/单选|多选|判断/.test(question.type || '')) {
        return blockPreviewSave('当前修复仅验证了预览页选择题保存，其他题型请在正式答题页填写');
      }
      const ok = await helpers.fillAnswerControls(question, answer);
      if (!ok) return false;
      const audit = auditChoice(question, answer);
      if (audit?.state === 'saved') return true;
      return blockPreviewSave(`第${question.index || '?'}题：${audit?.message || '无法核对完整答案'}`);
    });
    previewFillQueue = job.catch(() => false);
    return job;
  }


    return {
      kind: 'exam', isPreview: isExamPreviewPage,
      captureSavedAnswers: captureSavedExamAnswers,
      isBlocked: () => previewSaveBlocked,
      prepareFill,
      reset: () => { previewStopEpoch++; previewSaveBlocked = false; wakeSaveWaiters(); },
      onStop: () => { previewStopEpoch++; if (isExamPreviewPage()) previewSaveBlocked = true; wakeSaveWaiters(); },
      answerState(element) {
        if (!isExamPreviewPage()) return null;
        if (previewAnswerIsSaved(element)) return {answered:true,reason:'考试答案已保存'};
        // Preserve an earlier unconfirmed selection. Never toggle it, retry it
        // as a blank, or treat it as saved. A new save failure still halts.
        const wrapper=element.closest('div[id^="sigleQuestionDiv_"]');
        if (wrapper && (wrapper.classList.contains('_unsavedstate') ||
            wrapper.querySelector('.check_answer,.check_answer_dx,.answerBg.cur,.answerBg.checked,.answerBg.selected,.answerBg [aria-checked="true"],.answerBg[aria-checked="true"]'))) {
          return {answered:false,protected:true,reason:'已有作答，尚无保存确认，保留原选项并跳过，请单独核对'};
        }
        return {answered:false,reason:'尚未确认保存到考试'};
      },
      autoFillAnswer, auditChoice, clickOption: clickPreviewOption
    };
  };
})();
