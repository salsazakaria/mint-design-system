/* Illustrations for the introduction: Typography, Materials and Motion.
   Each one pauses off screen and shows a still version with reduced motion. */
(() => {
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const inOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const outBack = (t) => 1 + 2.1 * Math.pow(t - 1, 3) + 1.1 * Math.pow(t - 1, 2);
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

  /* ---------- pixel canvas shared by the other two ---------- */
  const GRAYS = ['#3a3a3a', '#5c5c5c', '#858585', '#d9d9d9', '#ffffff'];
  function pixels(root, CELL, draw) {
    const canvas = document.createElement('canvas');
    root.append(canvas);
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, cols = 0, rows = 0, ox = 0, t = 0, last = 0, raf = 0;
    const dot = (x, y, size, gray) => { ctx.fillStyle = GRAYS[gray]; ctx.fillRect(ox + Math.round(x) * CELL + (CELL - size) / 2, Math.round(y) * CELL + (CELL - size) / 2, size, size); };
    const paint = () => { ctx.clearRect(0, 0, w, h); draw({ ctx, dot, cols, rows, CELL, ox, t }); };
    const resize = () => {
      const r = root.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
      if (!r.width) return;
      w = r.width; h = r.height; cols = Math.floor(w / CELL); rows = Math.floor(h / CELL); ox = (w - cols * CELL) / 2;
      canvas.width = Math.round(w * d); canvas.height = Math.round(h * d); canvas.style.cssText = 'display:block;width:100%;height:100%';
      ctx.setTransform(d, 0, 0, d, 0, 0);
      paint();
    };
    const frame = (now) => { t += Math.min(0.05, (now - last) / 1000); last = now; paint(); raf = requestAnimationFrame(frame); };
    new ResizeObserver(resize).observe(root);
    if (REDUCED) t = 2.6;
    else seen(root, () => { cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(frame); }, () => cancelAnimationFrame(raf));
  }

  /* ---------- Materials: four surfaces lift apart, rounder and lighter as they rise ---------- */
  const N = 21;                                          // pixels along one side
  const SHEETS = [{ r: 0, gray: 0 }, { r: 3, gray: 1 }, { r: 6, gray: 2 }, { r: 10, gray: 3 }];
  const inside = (u, v, r, n = N) => {                   // rounded square
    const x = Math.max(r - u, u - (n - 1 - r), 0), y = Math.max(r - v, v - (n - 1 - r), 0);
    return u >= 0 && v >= 0 && u < n && v < n && x * x + y * y <= (r + 0.35) * (r + 0.35);
  };
  document.querySelectorAll('[data-tile-materials]').forEach((root) => pixels(root, 3, ({ ctx, dot, cols, rows, CELL, ox, t }) => {
    const cycle = (t % 6.4) / 6.4;
    const cx = Math.round(cols / 2), base = rows / 2;
    SHEETS.forEach((s, k) => {
      const delay = k * 0.03, up = clamp((cycle - delay - 0.04) / 0.2), down = clamp((cycle + delay * -1 - 0.64) / 0.18);
      const open = (up < 1 ? outBack(up) : 1) * (1 - inOut(down));
      const lift = Math.round((k - 1.5) * (1.6 + open * 8.4));
      const y0 = base - lift - (N - 1) / 2;
      // solid ink under the sheet, so it hides what is below
      ctx.fillStyle = '#090909';
      for (let u = 0; u < N; u++) for (let v = 0; v < N; v++) if (inside(u, v, s.r)) ctx.fillRect(ox + (cx + u - v - 1) * CELL, Math.round(y0 + (u + v) / 2 - 0.5) * CELL, CELL * 3, CELL * 2);
      for (let u = 0; u < N; u++) for (let v = 0; v < N; v++) {
        if (!inside(u, v, s.r)) continue;
        const edge = !inside(u - 1, v, s.r) || !inside(u + 1, v, s.r) || !inside(u, v - 1, s.r) || !inside(u, v + 1, s.r);
        if (edge) dot(cx + u - v, y0 + (u + v) / 2, 2, Math.min(4, s.gray + 1));
        else if (k === 3 ? true : (u % 2 === 0 && v % 2 === 0)) dot(cx + u - v, y0 + (u + v) / 2, k === 3 ? 2 : 1, s.gray);
      }
    });
  }));

  /* ---------- Motion: a pixel ball bounces to rest, leaving one mark per beat ---------- */
  const ARCS = [[0.0, 0.34, 1], [0.34, 0.6, 0.56], [0.6, 0.78, 0.28], [0.78, 0.9, 0.1]];   // from, to, height
  const path = (p) => {
    const a = ARCS.find(([, to]) => p < to);
    if (!a) return { y: 0, hit: 0 };
    const u = (p - a[0]) / (a[1] - a[0]);
    return { y: 4 * u * (1 - u) * a[2], hit: Math.max(0, 1 - Math.min(u, 1 - u) * 9) * a[2] };
  };
  document.querySelectorAll('[data-tile-motion]').forEach((root) => pixels(root, 4, ({ dot, cols, rows, t }) => {
    const R = 5, LOOP = 4.6, now = t % LOOP, p = clamp((now - 0.25) / 2.7), gone = clamp((now - 3.9) / 0.6);
    const span = Math.min(cols - 16, 62), x0 = Math.round((cols - span) / 2), floor = rows - 9, high = rows - 9 - R * 2 - 6;
    const pos = (q) => { const b = path(q); return { x: x0 + R + (span - R * 2) * q, y: floor - 1 - R - b.y * high, hit: b.hit }; };
    for (let x = x0; x <= x0 + span; x++) if (x % 2 === 0) dot(x, floor, 2, 0);
    for (let q = 0; q < p - 0.02; q += 0.026) {           // marks are evenly timed, so their spacing shows the speed
      const m = pos(q), age = clamp((p - q) * 1.6);
      if (gone < q + 0.02) dot(m.x, m.y, age > 0.75 ? 2 : 3, age > 0.5 ? 1 : 2);
    }
    const b = pos(p), squash = 1 - b.hit * 0.3, wide = 1 + b.hit * 0.22;
    const cy = b.y + R * (1 - squash);
    for (let y = -R - 1; y <= R + 1; y++) for (let x = -R - 2; x <= R + 2; x++) {
      const nx = x / (R * wide), ny = y / (R * squash), d = nx * nx + ny * ny;
      if (d > 1.06) continue;
      if (gone > 0 && ((x * 7 + y * 13 + 200) % 11) / 11 < gone * 1.1) continue;     // breaks up before the next round
      const lit = clamp(0.25 + (-nx * 0.5 - ny * 0.62 + Math.sqrt(Math.max(0, 1 - d)) * 0.62));
      dot(Math.round(b.x) + x, Math.round(cy) + y, lit > 0.72 ? 3 : lit > 0.4 ? 3 : 2, lit > 0.86 ? 4 : lit > 0.55 ? 3 : lit > 0.3 ? 2 : 1);
    }
  }));
})();
