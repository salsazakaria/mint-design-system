/* Vertex: behaviour for the components that need it. No dependencies.
   Everything is found by data attribute or ARIA role, and exits quietly when absent. */
(() => {
  'use strict';
  const all = (s, r = document) => [...r.querySelectorAll(s)];

  /* Tabs and segmented controls: role="tablist". Arrow keys move, panels follow aria-controls. */
  function initTablist(list) {
    const tabs = all('[role="tab"]', list);
    const thumb = list.querySelector('.seg-thumb');
    const place = () => {
      const on = tabs.find((t) => t.getAttribute('aria-selected') === 'true');
      if (!thumb || !on) return;
      thumb.style.width = on.offsetWidth + 'px';
      thumb.style.transform = `translateX(${on.offsetLeft}px)`;
    };
    const select = (tab) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', on);
        t.tabIndex = on ? 0 : -1;
        const panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      });
      place();
      list.dispatchEvent(new CustomEvent('vertex:change', { bubbles: true, detail: { tab } }));
    };
    tabs.forEach((t) => { t.tabIndex = t.getAttribute('aria-selected') === 'true' ? 0 : -1; });
    list.addEventListener('click', (e) => { const t = e.target.closest('[role="tab"]'); if (t) select(t); });
    list.addEventListener('keydown', (e) => {
      const i = tabs.indexOf(document.activeElement);
      const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (i < 0 || to === undefined) return;
      e.preventDefault();
      const t = tabs[(to + tabs.length) % tabs.length];
      t.focus(); select(t);
    });
    if (thumb) new ResizeObserver(place).observe(list);
  }

  /* Menu: <div data-menu> with a trigger (aria-haspopup="menu") and a .dash-pop. */
  function initMenu(root) {
    const trigger = root.querySelector('[aria-haspopup="menu"]');
    const pop = root.querySelector('.dash-pop');
    if (!trigger || !pop) return;
    const items = () => all('[role^="menuitem"]', pop);
    const set = (open, focus) => {
      pop.dataset.open = open;
      trigger.setAttribute('aria-expanded', open);
      if (open && focus) items()[0]?.focus();
    };
    trigger.addEventListener('click', (e) => set(pop.dataset.open !== 'true', e.detail === 0));
    trigger.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown') { e.preventDefault(); e.stopPropagation(); set(true, true); } });
    pop.addEventListener('click', (e) => { if (e.target.closest('[role^="menuitem"]')) { set(false); trigger.focus(); } });
    root.addEventListener('keydown', (e) => {
      if (pop.dataset.open !== 'true') return;
      if (e.key === 'Escape') { e.stopPropagation(); set(false); trigger.focus(); return; }
      const list = items(), i = list.indexOf(document.activeElement);
      const to = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: list.length - 1 }[e.key];
      if (i < 0 || to === undefined) return;
      e.preventDefault();
      list[(to + list.length) % list.length].focus();
    });
    root.addEventListener('focusout', (e) => { if (e.relatedTarget && !root.contains(e.relatedTarget)) set(false); });
    document.addEventListener('pointerdown', (e) => { if (!root.contains(e.target)) set(false); });
  }

  /* Dialog: [data-dialog-open="id"] opens <dialog id>. Close buttons: [data-dialog-close]. */
  document.addEventListener('click', (e) => {
    const open = e.target.closest('[data-dialog-open]');
    if (open) document.getElementById(open.dataset.dialogOpen)?.showModal();
    if (e.target.closest('[data-dialog-close]')) e.target.closest('dialog')?.close();
    if (e.target.matches?.('dialog.dialog')) {           // a click on the backdrop
      const r = e.target.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) e.target.close();
    }
    const t = e.target.closest('[data-toast]');
    if (t) toast(t.dataset.toast, t.dataset.toastAction ? { action: t.dataset.toastAction } : {});
  });

  /* Tooltip: Escape hides it until the pointer or focus leaves. */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') all('.tip:hover, .tip:focus-within').forEach((t) => { t.dataset.dismissed = ''; });
  });
  ['pointerout', 'focusout'].forEach((n) => document.addEventListener(n, (e) => {
    const t = e.target.closest?.('.tip');
    if (t && !t.contains(e.relatedTarget)) delete t.dataset.dismissed;
  }));

  /* Toast: Vertex.toast('Link copied') or Vertex.toast('Model deleted', { action: 'Undo', onAction }). */
  function region() {
    let el = document.querySelector('.toasts');
    if (!el) {
      el = document.createElement('div');
      el.className = 'toasts';
      el.setAttribute('role', 'status');
      document.body.append(el);
    }
    return el;
  }
  function toast(message, { action, onAction, duration = action ? 8000 : 4000 } = {}) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.append(Object.assign(document.createElement('span'), { textContent: message }));
    const close = () => { el.classList.add('is-out'); setTimeout(() => el.remove(), 180); };
    if (action) {
      const b = Object.assign(document.createElement('button'), { type: 'button', textContent: action });
      b.addEventListener('click', () => { onAction?.(); close(); });
      el.append(b);
    }
    const r = region();
    r.append(el);
    while (r.children.length > 3) r.firstElementChild.remove();
    let timer = setTimeout(close, duration);
    el.addEventListener('pointerenter', () => clearTimeout(timer));
    el.addEventListener('pointerleave', () => { timer = setTimeout(close, 2000); });
    return close;
  }

  function init(root = document) {
    all('[role="tablist"]', root).forEach(initTablist);
    all('[data-menu]', root).forEach(initMenu);
    all('[data-indeterminate]', root).forEach((c) => { c.indeterminate = true; });
  }
  region();
  init();
  window.Vertex = { init, toast };
})();
