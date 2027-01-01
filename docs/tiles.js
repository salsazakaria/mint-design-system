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

  /* ---------- Materials: four thin sheets slide apart, from flat and square to round and floating ---------- */
  const rounded = (r, n = 10) => {                       // rounded square, -1..1, as points
    const out = [], c = 1 - r;
    for (const [x, y, a] of [[c, c, 0], [-c, c, 1], [-c, -c, 2], [c, -c, 3]]) for (let k = 0; k <= n; k++) { const q = (a + k / n) * Math.PI / 2; out.push([x + Math.cos(q) * r, y + Math.sin(q) * r]); }
    return out;
  };
  const edgeAt = (r, v) => { const c = 1 - r, o = Math.abs(v) - c; return o <= 0 ? 1 : c + Math.sqrt(Math.max(0, r * r - o * o)); };
  const SHEETS = [{ r: 0.001, line: 0.34, grid: 7 }, { r: 0.22, line: 0.5, rows: 7 }, { r: 0.5, line: 0.72, hatch: 11 }, { r: 1, line: 1, rings: 4 }];
  document.querySelectorAll('[data-tile-materials]').forEach((root) => lines(root, 3, (ctx, w, h, t) => {
    const c = t % 7.2, S = Math.min(w * 0.2, h * 0.3), turn = Math.PI / 4 + Math.sin(t * 0.42) * 0.2, cs = Math.cos(turn), sn = Math.sin(turn);
    const at = (x, y, z) => [w / 2 + (x * cs - y * sn) * S, h / 2 + (x * sn + y * cs) * S * 0.46 - z];
    const open = SHEETS.map((_, k) => outExpo(clamp((c - 0.3 - k * 0.09) / 1.5)) * (1 - inOut(clamp((c - 5.2 - (3 - k) * 0.07) / 1.1))));
    const z = open.map((o, k) => (k - 1.5) * (h * 0.028 + o * h * 0.147));
    // the guides the sheets travel along
    for (const [x, y] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) {
      ctx.setLineDash([2, 4]); stroke(ctx, [at(x * 0.7, y * 0.7, z[0]), at(x * 0.7, y * 0.7, z[3])], white(0.22 * open[3])); ctx.setLineDash([]);
    }
    SHEETS.forEach((s, k) => {
      const shape = rounded(s.r), flat = shape.map(([x, y]) => at(x, y, z[k])), thick = 3;
      ctx.beginPath(); flat.forEach((p, n) => (n ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.closePath();
      ctx.fillStyle = 'rgba(9,9,9,0.86)'; ctx.fill();
      // what each surface is made of
      const fine = white(0.1 + k * 0.05);
      const span = (v, across) => { const e = edgeAt(s.r, v) * 0.86; stroke(ctx, across ? [at(-e, v, z[k]), at(e, v, z[k])] : [at(v, -e, z[k]), at(v, e, z[k])], fine); };
      if (s.grid) for (let n = 1; n < s.grid; n++) { const v = -1 + (2 * n) / s.grid; span(v * 0.9, true); span(v * 0.9, false); }
      if (s.rows) for (let n = 1; n < s.rows; n++) span((-1 + (2 * n) / s.rows) * 0.9, true);
      if (s.hatch) for (let n = 1; n < s.hatch * 1.6; n++) { const v = -1 + (2 * n) / (s.hatch * 1.6); span(v * 0.9, false); }
      if (s.rings) for (let n = 1; n < s.rings; n++) stroke(ctx, rounded(1).map(([x, y]) => at(x * n / s.rings, y * n / s.rings, z[k])), fine, 1, true);
      // the near side shows the sheet has an edge
      const low = flat.filter((p, n) => n % 1 === 0).map(([x, y]) => [x, y + thick]);
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, h); flat.forEach((p, n) => (n ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.closePath(); ctx.clip('evenodd');
      stroke(ctx, low, white(s.line * 0.4), 1, true); ctx.restore();
      stroke(ctx, flat, white(s.line), 1.1, true);
    });
    // a glint runs round the top sheet
    const top = [], g = (t * 0.16) % 1;
    for (let n = 0; n <= 16; n++) { const a = (g + n / 130) * TAU; top.push(at(Math.cos(a), Math.sin(a), z[3])); }
    stroke(ctx, top, '#fff', 2.2);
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
    ctx.beginPath(); ctx.arc(...tip, 4, 0, TAU); ctx.fillStyle = '#090909'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
  }));
})();
