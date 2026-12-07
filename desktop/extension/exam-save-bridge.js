// Observe the site's own temporary-save callback. Never sends requests or submits an exam.
(() => {
  'use strict';
  if (location.pathname !== '/exam-ans/mooc2/exam/preview') return;
  const FLAG = '__xxtSaveObserved125';
  let serial = 0;
  function publishBusy() {
    window.document?.documentElement?.setAttribute('data-xxt-exam-save-busy', window.submitOnce === true ? '1' : '0');
  }
  function install() {
    try {
      const original = window.submitForm;
      if (typeof original !== 'function') return;
      if (!original[FLAG]) {
        function observed(tempSave, questionWrap, callback, ...rest) {
          const element = questionWrap?.nodeType === 1 ? questionWrap : questionWrap?.[0];
          const qid = element?.id?.match(/^sigleQuestionDiv_(\d+)$/)?.[1];
          const fields = qid && element.querySelectorAll(`[name="answer${qid}"], [name="answers${qid}"]`);
          const field = fields?.length === 1 ? fields[0] : null;
          if (tempSave !== true || !qid || !field) {
            try { return original.call(this, tempSave, questionWrap, callback, ...rest); }
            finally { publishBusy(); queueMicrotask(publishBusy); }
          }
          let requestedAnswer = field.value;
          const observedCallback = function (...args) {
            // The page calls this only from its successful temporary-save handler.
            if (element.isConnected && field.value === requestedAnswer) {
              element.setAttribute('data-xxt-exam-saved-answer', requestedAnswer);
              element.setAttribute('data-xxt-exam-save-seq', String(++serial));
            }
            try { if (typeof callback === 'function') return callback.apply(this, args); }
            finally { publishBusy(); queueMicrotask(publishBusy); }
          };
          try {
            const result = original.call(this, tempSave, questionWrap, observedCallback, ...rest);
            requestedAnswer = field.value;
            return result;
          } finally { publishBusy(); queueMicrotask(publishBusy); }
        }
        Object.defineProperty(observed, FLAG, {value: true});
        window.submitForm = observed;
      }
      document.documentElement?.setAttribute('data-xxt-exam-save-observer', '1.2.5');
      publishBusy();
    } catch { /* Missing/changed page implementation: content script fails closed. */ }
  }
  install();
  const timer = setInterval(install, 50);
  window.addEventListener('pagehide', () => clearInterval(timer), {once: true});
})();
