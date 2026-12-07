function makeDraggable(el, handle) {
  const sizeKey = 'xxt_mobile_float_size_v1';
  let size;
  try {
    const saved = GM_getValue(sizeKey);
    if (Number.isFinite(saved?.width) && saved.width > 0 &&
        Number.isFinite(saved?.height) && saved.height > 0) size = saved;
  } catch { /* Sizing still works without userscript storage. */ }

  const grip = document.createElement('button');
  grip.type = 'button';
  grip.className = 'xxt-float-resize';
  grip.textContent = '↖';
  grip.title = '拖动调整浮窗大小';
  grip.setAttribute('aria-label', '调整浮窗大小，可拖动或使用方向键');
  handle.prepend(grip);
  el.classList.add('xxt-touch-float');

  const visual = window.visualViewport;
  let anchor = {right: 10, bottom: 10};
  let gesture = null;
  let frame = 0;
  const clamp = (value, min, max) => Math.min(Math.max(value, min), Math.max(min, max));

  function viewport() {
    const width = visual?.width || window.innerWidth;
    const height = visual?.height || window.innerHeight;
    return {left: visual?.offsetLeft || 0, top: visual?.offsetTop || 0, width, height,
      gap: Math.min(10, width / 4, height / 4)};
  }

  function layout() {
    const {left, top, width, height, gap} = viewport();
    el.style.setProperty('--xxt-float-max-width', `${width - 2 * gap}px`);
    el.style.setProperty('--xxt-float-max-height', `${height - 2 * gap}px`);
    if (size) {
      el.style.setProperty('--xxt-float-user-width', `${size.width}px`);
      el.style.setProperty('--xxt-float-user-height', `${size.height}px`);
    }
    const rect = el.getBoundingClientRect();
    el.style.left = `${left + width - rect.width - clamp(anchor.right, gap, width - rect.width - gap)}px`;
    el.style.top = `${top + height - rect.height - clamp(anchor.bottom, gap, height - rect.height - gap)}px`;
    el.style.right = 'auto';
    el.style.bottom = 'auto';
  }

  function scheduleLayout() {
    if (frame) return;
    frame = window.requestAnimationFrame(() => {
      frame = 0;
      layout();
    });
  }

  function currentAnchor(rect, view) {
    return {right: view.left + view.width - rect.right, bottom: view.top + view.height - rect.bottom};
  }

  function resize(width, height, view) {
    const maxWidth = Math.max(1, view.width - anchor.right - view.gap);
    const maxHeight = Math.max(1, view.height - anchor.bottom - view.gap);
    size = {width: clamp(width, Math.min(220, maxWidth), maxWidth),
      height: clamp(height, Math.min(145, maxHeight), maxHeight)};
    layout();
  }

  function rememberSize() {
    try { GM_setValue(sizeKey, size); } catch { /* Keep the in-page size. */ }
  }

  function bindPointer(control, resizing) {
    control.addEventListener('pointerdown', event => {
      if (gesture || !event.isPrimary || event.button !== 0) return;
      if (!resizing && event.target.closest('button, a, input, select, textarea')) return;
      const view = viewport();
      const rect = el.getBoundingClientRect();
      gesture = {control, id: event.pointerId, x: event.clientX, y: event.clientY, rect,
        anchor: currentAnchor(rect, view), changed: false};
      control.setPointerCapture(event.pointerId);
      event.preventDefault();
    });

    function ownsPointer(event) {
      return gesture?.id === event.pointerId && gesture.control === control;
    }

    control.addEventListener('pointermove', event => {
      if (!ownsPointer(event)) return;
      const dx = event.clientX - gesture.x;
      const dy = event.clientY - gesture.y;
      if (!gesture.changed && Math.max(Math.abs(dx), Math.abs(dy)) < 3) return;
      gesture.changed = true;
      if (resizing) {
        anchor = gesture.anchor;
        resize(gesture.rect.width - dx, gesture.rect.height - dy, viewport());
      } else {
        const {width, height, gap} = viewport();
        anchor = {right: clamp(gesture.anchor.right - dx, gap, width - gesture.rect.width - gap),
          bottom: clamp(gesture.anchor.bottom - dy, gap, height - gesture.rect.height - gap)};
        layout();
      }
    });

    for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      control.addEventListener(name, event => {
        if (!ownsPointer(event)) return;
        if (resizing && gesture.changed) rememberSize();
        gesture = null;
      });
    }
  }

  bindPointer(handle, false);
  bindPointer(grip, true);
  grip.addEventListener('keydown', event => {
    const deltas = {ArrowLeft: [16, 0], ArrowRight: [-16, 0], ArrowUp: [0, 16], ArrowDown: [0, -16]};
    if (!Object.hasOwn(deltas, event.key)) return;
    event.preventDefault();
    const [dx, dy] = deltas[event.key];
    const rect = el.getBoundingClientRect();
    const view = viewport();
    anchor = currentAnchor(rect, view);
    resize(rect.width + dx, rect.height + dy, view);
    rememberSize();
  });

  window.addEventListener('resize', scheduleLayout);
  visual?.addEventListener('resize', scheduleLayout);
  visual?.addEventListener('scroll', scheduleLayout);
  if (window.ResizeObserver) new ResizeObserver(scheduleLayout).observe(el);
  layout();
}
