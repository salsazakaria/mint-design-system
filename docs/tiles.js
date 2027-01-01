/* Illustrations for the introduction: Typography, Materials and Motion.
   Each one pauses off screen and shows a still version with reduced motion. */
(() => {
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const inOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const outExpo = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
  const seen = (el, on, off) => {
    let inView = false;
    const run = () => (inView && !document.hidden ? on() : off());
    new IntersectionObserver(([e]) => { inView = e.isIntersecting; run(); }).observe(el);
    document.addEventListener('visibilitychange', run);
  };

  /* ---------- Typography: letters flick past, slow down and land on Aa ---------- */
  const PAIRS = ['Gg', 'Rr', 'Qq', 'Kk', 'Bb', 'Yy', 'Ee', 'Ss', 'Tt', 'Hh', 'Aa'];
  document.querySelectorAll('[data-tile-type]').forEach((root) => {
    if (REDUCED) return;
    const cells = [...root.children];
    let timers = [];
    const stop = () => { timers.forEach(clearTimeout); timers = []; cells.forEach((c) => { c.textContent = 'Aa'; }); };
    const play = () => {
      timers = [];
      cells.forEach((cell, c) => {
        let at = 2200 + c * 130;
        PAIRS.forEach((p, k) => { timers.push(setTimeout(() => { cell.textContent = p; }, at)); at += 80 + k * k * 3.2; });
        if (c === cells.length - 1) timers.push(setTimeout(play, at));
      });
    };
    seen(root, () => { stop(); play(); }, stop);
  });

  /* ---------- line canvas shared by the other two ---------- */
  const TAU = Math.PI * 2;
  function lines(root, still, draw) {
    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'display:block;width:100%;height:100%';
    root.append(canvas);
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, t = 0, last = 0, raf = 0;
    const paint = () => { ctx.clearRect(0, 0, w, h); ctx.lineJoin = ctx.lineCap = 'round'; draw(ctx, w, h, t); };
    const resize = () => {
      const r = root.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
      if (!r.width) return;
      w = r.width; h = r.height;
      canvas.width = Math.round(w * d); canvas.height = Math.round(h * d);
      ctx.setTransform(d, 0, 0, d, 0, 0);
      paint();
    };
    const frame = (now) => { t += Math.min(0.05, (now - last) / 1000); last = now; paint(); raf = requestAnimationFrame(frame); };
    new ResizeObserver(resize).observe(root);
    if (REDUCED) t = still;
    else seen(root, () => { cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(frame); }, () => cancelAnimationFrame(raf));
  }
  const stroke = (ctx, pts, color, width = 1, close) => {
    ctx.beginPath(); pts.forEach((p, k) => (k ? ctx.lineTo(...p) : ctx.moveTo(...p)));
    if (close) ctx.closePath();
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
  };
  const white = (a) => `rgba(255,255,255,${a})`;

  /* ---------- Materials: one card moves through the four levels on the Materials page ---------- */
  // size, corner (drawn 1.5x so it shows), line strength, lift, shadow, glass. px is the real radius.
  const LEVELS = [
    { name: 'Flat', px: '0', w: 184, h: 96, r: 0, line: 0.45, lift: 0, shadow: 0, glass: 0 },
    { name: 'Panel', px: '12px', w: 156, h: 112, r: 18, line: 0.7, lift: 0, shadow: 0, glass: 0 },
    { name: 'Popover', px: '8px', w: 124, h: 104, r: 12, line: 0.9, lift: 7, shadow: 1, glass: 0 },
    { name: 'Glass', px: '8px', w: 172, h: 100, r: 12, line: 1, lift: 4, shadow: 0.35, glass: 1 },
  ];
  const HOLD = 1.5, MOVE = 1;
  const box = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, Math.max(0, r)); };
  document.querySelectorAll('[data-tile-materials]').forEach((root) => lines(root, 5.6, (ctx, w, h, t) => {
    const step = (t / (HOLD + MOVE)) % 4, from = Math.floor(step), part = clamp((step - from) * (HOLD + MOVE) / MOVE - HOLD / MOVE);
    const e = inOut(part), A = LEVELS[from], B = LEVELS[(from + 1) % 4];
    const v = (k) => A[k] + (B[k] - A[k]) * e;
    const is = (n) => (from === n ? 1 - e : 0) + ((from + 1) % 4 === n ? e : 0);      // how much of a level is showing
    const cw = v('w'), ch = v('h'), x = w / 2 - cw / 2, y = h / 2 + 8 - ch / 2 - v('lift'), r = v('r');
    const rule = (x0, y0, x1, y1, c, width = 1) => stroke(ctx, [[x0, y0], [x1, y1]], c, width);

    // flat: the card shares its hairlines with the page
    const page = is(0);
    if (page > 0.01) {
      const ex = 74 * page, ey = 30 * page, c = white(0.18 * page);
      for (const yy of [y, y + ch]) { rule(x - ex, yy, x, yy, c); rule(x + cw, yy, x + cw + ex, yy, c); }
      for (const xx of [x, x + cw]) { rule(xx, y - ey, xx, y, c); rule(xx, y + ch, xx, y + ch + ey, c); }
    }
    // glass: slow lines pass behind, softer and shifted where the card covers them
    const glass = v('glass'), drift = (t * 7) % 11;
    const behind = (shift, color, x0, x1) => { for (let k = -2; k < 30; k++) { const q = x0 + k * 11 + drift + shift; if (q > x0 && q < x1) rule(q, y - 20, q, y + ch + 20, color); } };
    const gx0 = w / 2 - 136, gx1 = w / 2 + 136;
    if (glass > 0.01) behind(0, white(0.3 * glass), gx0, gx1);
    // popover: its outline repeats below as the shadow
    const sh = v('shadow');
    for (let k = 5; k > 0 && sh > 0.01; k--) {
      const d = k * 4.4 * sh, inset = k * 2.6 * sh;
      box(ctx, x + inset, y + d, cw - inset * 2, ch, r); ctx.fillStyle = '#090909'; ctx.fill();
      ctx.strokeStyle = white((0.34 - k * 0.055) * sh); ctx.lineWidth = 1; ctx.stroke();
    }
    box(ctx, x, y, cw, ch, r); ctx.fillStyle = '#090909'; ctx.fill();
    if (glass > 0.01) { ctx.save(); box(ctx, x, y, cw, ch, r); ctx.clip(); behind(5, white(0.1 * glass), gx0, gx1); ctx.restore(); }

    // what each level holds, drawn as plain lines
    const L = x + 18, R = x + cw - 18, full = R - L;
    const row = (yy, len, a, n) => { if (a > 0.01) { const g = outExpo(clamp(a * 1.5 - n * 0.16)); rule(L, yy, L + len * g, yy, white(a * (n ? 0.3 : 0.75))); } };
    const turn = (n) => clamp(is(n) * 2.2 - 1.2), f = turn(0), p = turn(1), m = turn(2), g = turn(3);      // one leaves before the next arrives
    row(y + 30, full * 0.42, f, 0); row(y + 46, full * 0.82, f, 1); row(y + 60, full * 0.6, f, 2);
    row(y + 28, full * 0.56, p, 0); row(y + 44, full, p, 1); row(y + 56, full * 0.72, p, 2);
    if (p > 0.01) { box(ctx, R - 42 * outExpo(p), y + ch - 34, 42 * outExpo(p), 16, 8); ctx.strokeStyle = white(0.8 * p); ctx.lineWidth = 1; ctx.stroke(); }
    if (m > 0.01) for (let n = 0; n < 3; n++) { const yy = y + 24 + n * 28, a = clamp(m * 1.5 - n * 0.2); ctx.strokeStyle = white(a * (n ? 0.4 : 0.85)); ctx.lineWidth = 1; ctx.strokeRect(L - 4, yy - 4, 8, 8); rule(L + 14, yy, L + 14 + (full - 14) * [0.9, 0.62, 0.78][n] * outExpo(a), yy, white(a * (n ? 0.3 : 0.75))); }
    row(y + ch - 32, full * 0.5, g, 0); row(y + ch - 20, full * 0.34, g, 1);

    box(ctx, x, y, cw, ch, r); ctx.strokeStyle = white(v('line')); ctx.lineWidth = 1.2; ctx.stroke();
    // the circle each corner is cut from
    if (r > 1) { ctx.beginPath(); ctx.arc(x + cw - r, y + r, r, 0, TAU); ctx.setLineDash([2, 3]); ctx.strokeStyle = white(0.32 * clamp(r / 12)); ctx.lineWidth = 1; ctx.stroke(); ctx.setLineDash([]); }

    // the level's name, and its radius at the corner
    const now = part < 0.5 ? A : B, a = Math.abs(part - 0.5) * 2;
    ctx.font = '400 11px "Geist Mono Variable", monospace'; ctx.textBaseline = 'alphabetic';
    const ty = Math.max(13, y - 11), hide = now === LEVELS[3] ? 1 : 0;
    if (hide) { ctx.fillStyle = `rgba(9,9,9,${a})`; ctx.fillRect(x - 4, ty - 11, ctx.measureText(now.name).width + 8, 15); ctx.fillRect(x + cw - ctx.measureText(now.px).width - 4, ty - 11, ctx.measureText(now.px).width + 8, 15); }
    ctx.textAlign = 'left'; ctx.fillStyle = white(0.9 * a); ctx.fillText(now.name, x + 7 * page, ty);
    ctx.textAlign = 'right'; ctx.fillStyle = white(0.52 * a); ctx.fillText(now.px, x + cw - 7 * page, ty);
  }));

  /* ---------- Motion: a hand sweeps round, leaving one line per beat. Wide gaps are fast, tight ones slow ---------- */
  const RAYS = 34, sweep = (p) => 1 - Math.pow(1 - p, 2.7);
  document.querySelectorAll('[data-tile-motion]').forEach((root) => lines(root, 3, (ctx, w, h, t) => {
    const c = t % 6, R = Math.min(w * 0.38, h * 0.68), x0 = w / 2, y0 = h * 0.84;
    const at = (r, a) => [x0 - Math.cos(a * Math.PI) * r, y0 - Math.sin(a * Math.PI) * r];
    const arc = (r, from, to, color, width) => { const pts = []; for (let n = 0; n <= 60; n++) pts.push(at(r, from + (to - from) * n / 60)); stroke(ctx, pts, color, width); };
    const p = clamp((c - 0.3) / 2.2), out = clamp((c - 4.5) / 1.2);
    // the scale it moves over
    for (let n = 0; n <= 36; n++) stroke(ctx, [at(R, n / 36), at(R + (n % 6 ? 4 : 8), n / 36)], white(n % 6 ? 0.2 : 0.42));
    arc(R * 0.2, 0, 1, white(0.24));
    for (let n = 0; n <= RAYS; n++) {
      const q = n / RAYS, born = clamp((p - q) * 9), gone = inOut(clamp(out * 1.9 - q * 0.9));
      if (!born || gone >= 1) continue;
      const a = sweep(q), from = R * (0.2 + 0.72 * gone), to = R * (0.2 + 0.72 * outExpo(born));
      if (to > from) stroke(ctx, [at(from, a), at(to, a)], white(0.2 + 0.4 * q), 1);
    }
    const head = sweep(p) * (1 - inOut(out)), tip = at(R * 0.92, head);
    arc(R * 0.92, out ? 0 : 0, head, white(0.5), 1);
    stroke(ctx, [at(R * 0.2, head), tip], '#fff', 1.5);
    ctx.fillStyle = '#fff'; ctx.fillRect(Math.round(tip[0]) - 4, Math.round(tip[1]) - 4, 8, 8);      // one upright pixel
  }));
})();
