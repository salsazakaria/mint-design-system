/* Introduction hero: a camera lens that opens into its named parts.
   Drawn as SVG outlines, moved with anime.js (MIT, docs/vendor). */
import { createTimeline, createTimer, createAnimatable, animate, stagger } from './vendor/anime.js';

const root = document.querySelector('[data-hero-parts]');
if (root) {
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';
  const W = 430, H = 580, CX = 130, GAP = 48, TAU = Math.PI * 2;
  const LABEL_X = 288;

  /* Top to bottom. r: radius, h: height, knurl: lines round the side, top: how the top face is drawn. */
  const parts = [
    { name: 'Hood', r: 100, h: 18, knurl: [0, 0, 0], top: 'scale' },
    { name: 'Front glass', r: 72, h: 9, knurl: [0, 0, 0], top: 'glass' },
    { name: 'Focus ring', r: 94, h: 40, knurl: [84, 0.2, 0.8], top: 'hole' },
    { name: 'Aperture', r: 80, h: 8, knurl: [0, 0, 0], top: 'iris' },
    { name: 'Barrel', r: 88, h: 52, knurl: [36, 0.72, 0.92], top: 'hole' },
    { name: 'Rear glass', r: 50, h: 9, knurl: [0, 0, 0], top: 'glass' },
    { name: 'Mount', r: 74, h: 16, knurl: [12, 0.25, 0.75], top: 'lugs' },
  ].map((p, i) => ({ ...p, i, open: REDUCED ? 1 : 0, show: REDUCED ? 1 : 0, drop: 0, line: REDUCED ? 1 : 0, spin: 0 }));
  const g = { tilt: 0.36, iris: 0.7, turn: 0 };
  const solid = parts.reduce((s, p) => s + p.h, 0);
  let active = -1;

  const el = (tag, cls, to) => { const e = document.createElementNS(NS, tag); if (cls) e.setAttribute('class', cls); to.append(e); return e; };
  const svg = el('svg', 'hp', root);
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  for (const p of [...parts].reverse()) {             // lowest first, so upper parts cover it
    p.g = el('g', 'hp-part', svg);
    p.body = el('path', 'hp-body', p.g);
    p.side = el('path', 'hp-tick', p.g);
    p.face = el('path', 'hp-face', p.g);
    p.fine = el('path', 'hp-tick', p.g);
    p.core = el('path', 'hp-core', p.g);
  }
  for (const p of parts) {
    p.lead = el('path', 'hp-lead', svg);
    p.dot = el('rect', 'hp-dot', svg);
    p.text = el('text', 'hp-text', svg);
    p.text.textContent = p.name;
  }

  const n = (v) => v.toFixed(1);
  const ring = (r, y) => `M${n(CX - r)} ${n(y)}a${n(r)} ${n(r * g.tilt)} 0 1 0 ${n(r * 2)} 0a${n(r)} ${n(r * g.tilt)} 0 1 0 ${n(-r * 2)} 0Z`;
  const at = (r, a, y) => `${n(CX + r * Math.cos(a))} ${n(y + r * g.tilt * Math.sin(a))}`;
  const spokes = (count, r0, r1, rot, y, twist = 0) => { let d = ''; for (let i = 0; i < count; i++) { const a = (i / count) * TAU + rot; d += `M${at(r0, a, y)}L${at(r1, a + twist, y)}`; } return d; };
  const arc = (r, a0, a1, y) => { let d = ''; for (let i = 0; i <= 14; i++) d += (i ? 'L' : 'M') + at(r, a0 + (a1 - a0) * (i / 14), y); return d; };

  function render() {
    const open = parts.reduce((s, p) => s + p.open, 0) / parts.length;
    let y = (H - solid - GAP * (parts.length - 1) * open) / 2;       // stays centered while it opens
    let shift = 0;
    for (const p of parts) {
      const top = y + shift + p.drop, r = p.r, ry = r * g.tilt;
      const rot = g.turn * (p.i % 2 ? -1 : 1) * (0.6 + (p.i % 3) * 0.3) + p.spin;
      p.y = top + p.h / 2;
      y += p.h; shift += GAP * p.open;

      p.g.style.opacity = p.show;
      p.g.classList.toggle('is-on', p.i === active);
      p.body.setAttribute('d', `M${n(CX - r)} ${n(top)}A${r} ${n(ry)} 0 0 0 ${n(CX + r)} ${n(top)}V${n(top + p.h)}A${r} ${n(ry)} 0 0 1 ${n(CX - r)} ${n(top + p.h)}Z`);
      const [count, a, b] = p.knurl;
      let side = '';
      for (let i = 0; i < count; i++) {
        const t = (((i / count) * TAU + rot) % TAU + TAU) % TAU;
        if (t < Math.PI) { const x = n(CX + r * Math.cos(t)), e = top + ry * Math.sin(t); side += `M${x} ${n(e + p.h * a)}V${n(e + p.h * b)}`; }
      }
      p.side.setAttribute('d', side);
      p.face.setAttribute('d', ring(r, top));

      let fine = '', core = '';
      if (p.top === 'scale') { fine = spokes(72, r * 0.9, r * 0.96, rot, top); core = ring(r * 0.84, top); }
      if (p.top === 'hole') { fine = ring(r * 0.93, top); core = ring(r * 0.82, top); }
      if (p.top === 'glass') { fine = ring(r * 0.66, top) + ring(r * 0.34, top); core = arc(r * 0.84, 3.5, 4.5, top) + arc(r * 0.84, 4.65, 4.85, top); }
      if (p.top === 'lugs') { fine = ring(r * 0.66, top) + spokes(3, r * 0.66, r, rot, top) + spokes(3, r * 0.66, r, rot + 0.5, top); core = ring(r * 0.58, top); }
      if (p.top === 'iris') {
        const hole = r * (0.16 + g.iris * 0.5), twist = 1.5 - g.iris * 0.7;
        fine = spokes(9, r * 0.9, hole, rot, top, twist) + ring(r * 0.9, top);
        for (let i = 0; i < 9; i++) core += (i ? 'L' : 'M') + at(hole, (i / 9) * TAU + rot + twist, top);
        core += 'Z';
      }
      p.fine.setAttribute('d', fine); p.core.setAttribute('d', core);

      const x0 = CX + r + 8, x1 = LABEL_X - 8;
      p.lead.setAttribute('d', p.line > 0.01 ? `M${n(x0)} ${n(p.y)}H${n(x0 + (x1 - x0) * p.line)}` : '');
      p.dot.setAttribute('x', n(x0 - 2)); p.dot.setAttribute('y', n(p.y - 2)); p.dot.style.opacity = Math.min(1, p.line * 4);
      p.text.setAttribute('x', LABEL_X); p.text.setAttribute('y', n(p.y)); p.text.style.opacity = Math.max(0, p.line * 2 - 1);
      p.text.classList.toggle('is-on', p.i === active);
    }
  }

  /* labels stay 12px on screen at any size */
  new ResizeObserver(() => {
    const r = root.getBoundingClientRect();
    svg.style.setProperty('--fs', (12 / Math.min(r.width / W, r.height / H)).toFixed(2) + 'px');
    render();
  }).observe(root);
  render();

  if (!REDUCED) {
    animate(parts, { show: [0, 1], drop: [-46, 0], duration: 700, delay: stagger(70, { from: 'last' }), ease: 'outExpo' });
    const tl = createTimeline({ loop: true, delay: 900, defaults: { ease: 'inOutExpo' } })
      .add(parts, { open: [0, 1], spin: (p) => [0, p.i % 2 ? -1.6 : 1.6], duration: 1500, delay: stagger(45) }, 0)
      .add(parts, { line: [0, 1], duration: 700, delay: stagger(55), ease: 'outQuart' }, 1250)
      .add(g, { iris: [0.7, 0], duration: 1100 }, 2900)
      .add(g, { iris: [0, 1], duration: 1300 }, 4300)
      .add(g, { iris: [1, 0.7], duration: 800 }, 6400)
      .add(parts, { line: [1, 0], duration: 420, delay: stagger(30, { from: 'last' }), ease: 'inQuart' }, 8200)
      .add(parts, { open: [1, 0], spin: (p) => [p.i % 2 ? -1.6 : 1.6, 0], duration: 1300, delay: stagger(40, { from: 'last' }) }, 8600).add({}, { duration: 900 }, 10200);

    const timer = createTimer({ onUpdate: (t) => { g.turn += Math.min(50, t.deltaTime) * 0.00016; render(); } });
    const lean = createAnimatable(g, { tilt: 700, ease: 'out(3)' });
    root.addEventListener('pointermove', (e) => {
      const r = svg.getBoundingClientRect(), k = Math.min(r.width / W, r.height / H);
      const y = (e.clientY - r.top - (r.height - H * k) / 2) / k;
      lean.tilt(0.28 + Math.max(0, Math.min(1, y / H)) * 0.16);
      const near = parts.reduce((m, p) => (Math.abs(p.y - y) < Math.abs(m.y - y) ? p : m));
      active = Math.abs(near.y - y) < 40 && parts[0].open > 0.5 ? near.i : -1;
    });
    root.addEventListener('pointerleave', () => { active = -1; lean.tilt(0.36); });

    let seen = true;
    const run = () => { const on = seen && !document.hidden; for (const a of [tl, timer]) on ? a.resume() : a.pause(); };
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }).observe(root);
    document.addEventListener('visibilitychange', run);
  }
}
