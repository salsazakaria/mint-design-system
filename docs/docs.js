/* Behaviour for the documentation site. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const mac = /Mac|iPhone|iPad/.test(navigator.userAgent);
  if (mac) $('.top-search kbd').textContent = '⌘ K';

  /* copy */
  const copy = async (text, done) => {
    try { await navigator.clipboard.writeText(text); Vertex.toast(done); }
    catch { Vertex.toast('Your browser blocked copying'); }
  };
  document.addEventListener('click', async (e) => {
    const t = e.target.closest('[data-copy], [data-copy-code], [data-copy-md]');
    if (!t) return;
    if (t.dataset.copy) return copy(t.dataset.copy, t.dataset.copied ?? `${t.dataset.copy} copied`);
    if (t.dataset.copyMd) {
      const r = await fetch(t.dataset.copyMd).catch(() => null);
      return r?.ok ? copy(await r.text(), 'Page copied as Markdown') : Vertex.toast('Could not load the page. Check your connection.');
    }
    copy($('code', t.parentElement).textContent, 'Code copied');
  });

  /* show code */
  $$('.example-toggle').forEach((b) => b.addEventListener('click', () => {
    const open = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', open);
    $('span', b).textContent = open ? 'Hide code' : 'Show code';
    document.getElementById(b.getAttribute('aria-controls')).hidden = !open;
  }));
  /* example links that go nowhere stay put */
  $$('.demo a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    if (a.classList.contains('dash-nav-item')) { $$('[aria-current]', a.parentElement).forEach((x) => x.removeAttribute('aria-current')); a.setAttribute('aria-current', 'page'); }
  }));
  $$('.demo .prompt-chip[aria-pressed]').forEach((c) => c.addEventListener('click', () => c.setAttribute('aria-pressed', c.getAttribute('aria-pressed') !== 'true')));

  /* navigation */
  const menu = $('.top-menu');
  const nav = (open) => { root.classList.toggle('nav-open', open); menu.setAttribute('aria-expanded', open); menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation'); };
  menu.addEventListener('click', () => nav(!root.classList.contains('nav-open')));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && root.classList.contains('nav-open')) { nav(false); menu.focus(); } });
  const side = $('.side-in'), cur = $('[aria-current="page"]', side);
  const below = cur ? cur.getBoundingClientRect().top - side.getBoundingClientRect().top : 0;
  if (below > side.clientHeight * 0.8) side.scrollTop = below - side.clientHeight / 2;

  /* on this page */
  const links = $$('.toc a'), secs = links.map((a) => $(a.getAttribute('href')));
  if (links.length) {
    const mark = () => {
      const end = innerHeight + scrollY >= document.body.scrollHeight - 4;
      let k = end ? secs.length - 1 : secs.findLastIndex((s) => s.getBoundingClientRect().top < 160);
      links.forEach((a, j) => a.classList.toggle('is-on', j === Math.max(0, k)));
    };
    addEventListener('scroll', mark, { passive: true }); mark();
  }

  /* motion demo */
  $('[data-play]')?.addEventListener('click', (e) => {
    const c = e.target.closest('[data-curves]');
    c.classList.remove('is-go'); void c.offsetWidth; c.classList.add('is-go');
  });

  /* search */
  const dlg = $('.search'), input = $('input', dlg), list = $('ul', dlg), none = $('.search-none');
  let index, hits = [], at = 0;
  const open = async () => {
    if (dlg.open) return;
    dlg.showModal(); input.value = '';
    index ??= await fetch('/docs/search.json').then((r) => r.json()).catch(() => []);
    render();
  };
  const render = () => {
    if (!index) return;
    const q = input.value.trim().toLowerCase();
    const score = (x) => { const t = x.t.toLowerCase(); return t === q ? 0 : t.startsWith(q + ' ') || t.split(/\W+/).includes(q) ? 0.6 : t.startsWith(q) ? 1 : t.includes(q) ? 2 : (x.g + ' ' + (x.d ?? '')).toLowerCase().includes(q) ? 3 : 9; };
    hits = q ? index.map((x) => [score(x) + (x.s ? 0.5 : 0), x]).filter(([s]) => s < 9).sort((a, b) => a[0] - b[0]).slice(0, 12).map(([, x]) => x) : index.filter((x) => !x.s);
    at = 0;
    list.replaceChildren(...hits.map((h, k) => {
      const li = Object.assign(document.createElement('li'), { id: 'hit-' + k, textContent: h.t });
      li.setAttribute('role', 'option');
      li.append(Object.assign(document.createElement('span'), { textContent: h.g }));
      li.addEventListener('click', () => go(h));
      li.addEventListener('pointermove', () => { if (at !== k) { at = k; paint(); } });
      return li;
    }));
    none.hidden = hits.length > 0; list.hidden = !hits.length;
    paint();
  };
  const paint = (scroll) => {
    [...list.children].forEach((li, k) => li.setAttribute('aria-selected', k === at));
    input.setAttribute('aria-activedescendant', hits.length ? 'hit-' + at : '');
    if (scroll) list.children[at]?.scrollIntoView({ block: 'nearest' });
  };
  const go = (h) => { dlg.close(); location.href = h.u; };
  $('[data-search]').addEventListener('click', open);
  input.addEventListener('input', render);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); at = (at + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % (hits.length || 1); paint(true); }
    if (e.key === 'Enter' && hits[at]) go(hits[at]);
  });
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); open(); }
    if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); open(); }
  });
})();
