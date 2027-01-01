/* ==========================================================================
   Vertex: signal field
   --------------------------------------------------------------------------
   Signals race across a hidden grid of pixels and leave fading trails. Each
   pixel has four sizes, each with its own gray: dim, muted, light, white.
   Nothing is blurred, so trails shrink step by step instead of fading.

   Three kinds of signal: lines that run along the grid and turn corners,
   loose clusters that drift on the diagonal, and short bursts from a click.
   The cursor is a solid blob of pixels with a trail of its own.

   Pauses off screen and in hidden tabs. With reduced motion it draws one
   still frame.

   Usage:  <div data-signal-field></div>   (fills its box, sits behind content)
   Optional:
     data-cell     px per pixel, default 10 (8 on phones)
     data-density  how many signals, default 1
     data-quiet    selector for text on top: pixels behind it stay dim
   ========================================================================== */
(() => {
  'use strict';

  const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // from, size as a share of the cell, color token
  const STEPS = [[0.07, 0.2, '--color-dim', '#5c5c5c'], [0.2, 0.4, '--color-muted', '#858585'], [0.42, 0.6, '--color-light', '#d9d9d9'], [0.7, 0.8, '--color-white', '#ffffff']];
  const TRAIL = 2.5;                    // how fast trails shrink
  const hash = (i) => { let x = (i * 2654435761) >>> 0; x ^= x >>> 15; x = Math.imul(x, 2246822519) >>> 0; x ^= x >>> 13; return (x >>> 0) / 4294967295; };
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

  function field(root) {
    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'display:block;width:100%;height:100%';
    root.append(canvas);
    const ctx = canvas.getContext('2d');
    const css = getComputedStyle(document.documentElement);
    const colors = STEPS.map(([, , name, fallback]) => css.getPropertyValue(name).trim() || fallback);
    const quietEl = root.dataset.quiet ? document.querySelector(root.dataset.quiet) : null;
    const density = parseFloat(root.dataset.density) || 1;

    let w = 0, h = 0, dpr = 1, cell = 10, cols = 0, rows = 0;
    let energy, room;                   // room: how bright each pixel may get (less behind text)
    let signals = [], last = 0, raf = 0, visible = false;
    const pointer = { x: 0, y: 0, sx: 0, sy: 0, on: false, power: 0 };

    function spawn(inside) {
      const loose = Math.random() < 0.38;
      const s = { loose, age: 0, life: rand(2.2, 5), power: loose ? rand(0.55, 0.95) : rand(0.8, 1), seed: (Math.random() * 1e6) | 0 };
      if (loose) {
        s.r = rand(1.8, 4);
        s.dx = rand(5, 12) * (Math.random() < 0.5 ? -1 : 1); s.dy = rand(4, 9) * (Math.random() < 0.5 ? -1 : 1);
        s.x = rand(0, cols); s.y = rand(0, rows);
      } else {
        const v = rand(18, 40), flat = Math.random() < 0.6, side = Math.random() < 0.5;
        s.thick = Math.random() < 0.3 ? 2 : 1;
        s.dx = flat ? (side ? v : -v) : 0; s.dy = flat ? 0 : (side ? v * 0.7 : -v * 0.7);
        s.x = Math.floor(flat ? (side ? -2 : cols + 2) : rand(0, cols)); s.y = Math.floor(flat ? rand(0, rows) : (side ? -2 : rows + 2));
        s.turn = Math.random() < 0.6 ? rand(0.3, 1.3) : 99;
        if (inside) { s.x = Math.floor(rand(0, cols)); s.y = Math.floor(rand(0, rows)); }
      }
      return s;
    }

    const light = (x, y, v) => {
      x = Math.round(x); y = Math.round(y);
      if (x < 0 || y < 0 || x >= cols || y >= rows) return;
      const i = y * cols + x;
      if (v > energy[i]) energy[i] = v;
    };

    function step(dt) {
      const fade = Math.exp(-TRAIL * dt);
      for (let i = 0; i < energy.length; i++) energy[i] = energy[i] < 0.05 ? 0 : energy[i] * fade;

      const want = Math.round(Math.max(5, (cols * rows) / 620) * density);
      while (signals.filter((s) => !s.burst).length < want) signals.push(spawn(Math.random() < 0.35));

      for (const s of signals) {
        s.age += dt;
        const t = s.age / s.life, p = s.power * clamp(t * 6) * clamp((1 - t) * 4);
        if (s.loose) {
          s.x += s.dx * dt; s.y += s.dy * dt;
          const r = s.r * (1 + 0.25 * Math.sin(s.age * 3));
          for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) {
            const d = Math.hypot(x, y) / r;
            const cx = Math.round(s.x + x), cy = Math.round(s.y + y);
            if (d < 1 && hash(cx * 7919 + cy * 104729 + s.seed) < 0.3) light(cx, cy, p * (1 - d * d * 0.7));
          }
          continue;
        }
        const from = [s.x, s.y];
        s.x += s.dx * dt; s.y += s.dy * dt;
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(s.x - from[0]), Math.abs(s.y - from[1]))));
        for (let k = 1; k <= n; k++) {
          const x = from[0] + (s.x - from[0]) * k / n, y = from[1] + (s.y - from[1]) * k / n;
          light(x, y, p);
          if (s.thick > 1) light(x + (s.dx ? 0 : 1), y + (s.dx ? 1 : 0), p * 0.5);
        }
        if (s.age > s.turn) {             // take a corner, on the grid
          s.turn = s.age + rand(0.5, 1.6);
          const v = Math.abs(s.dx || s.dy) * (Math.random() < 0.5 ? -1 : 1);
          s.x = Math.round(s.x); s.y = Math.round(s.y);
          [s.dx, s.dy] = s.dx ? [0, v] : [v, 0];
        }
      }
      signals = signals.filter((s) => s.age < s.life && s.x > -12 && s.y > -12 && s.x < cols + 12 && s.y < rows + 12);

      // the cursor: a solid blob that eases after the pointer
      pointer.power += ((pointer.on ? 1 : 0) - pointer.power) * (1 - Math.exp(-9 * dt));
      const ease = 1 - Math.exp(-13 * dt), px = pointer.sx, py = pointer.sy;
      pointer.sx += (pointer.x - px) * ease; pointer.sy += (pointer.y - py) * ease;
      if (pointer.power > 0.05) {
        const R = (w < 640 ? 5.2 : 6.4) * pointer.power;
        const dist = Math.hypot(pointer.sx - px, pointer.sy - py) / cell, n = Math.max(1, Math.ceil(dist / 2));
        for (let k = 1; k <= n; k++) {
          const cx = (px + (pointer.sx - px) * k / n) / cell - 0.5, cy = (py + (pointer.sy - py) * k / n) / cell - 0.5;
          for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
            const d = Math.hypot(x - cx, y - cy) / R;
            if (d < 1) light(x, y, clamp((1 - d) * 2.3));
          }
        }
      }
    }

    function draw() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const on = STEPS.map(() => []);
      for (let i = 0; i < energy.length; i++) {
        const e = energy[i];
        if (e < STEPS[0][0]) continue;
        let k = 3; while (e < STEPS[k][0]) k--;
        on[k].push(i);
      }
      on.forEach((list, k) => {
        const size = Math.max(2, Math.round(cell * STEPS[k][1])), o = (cell - size) / 2;
        ctx.fillStyle = colors[k];
        for (const i of list) { ctx.globalAlpha = room[i]; ctx.fillRect((i % cols) * cell + o, ((i / cols) | 0) * cell + o, size, size); }
      });
      ctx.globalAlpha = 1;
    }

    function resize() {
      const r = root.getBoundingClientRect();
      if (!r.width || !r.height) return;
      w = r.width; h = r.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      cell = parseFloat(root.dataset.cell) || (w < 640 ? 8 : 10);
      const c = Math.ceil(w / cell), q = Math.ceil(h / cell);
      if (c !== cols || q !== rows) {
        cols = c; rows = q;
        energy = new Float32Array(cols * rows); room = new Float32Array(cols * rows); signals = [];
        for (let i = 0; i < 90; i++) step(1 / 60);      // start with the grid already busy
      }
      room.fill(1);
      if (quietEl) {
        const b = quietEl.getBoundingClientRect(), x0 = b.left - r.left, x1 = b.right - r.left, y0 = b.top - r.top, y1 = b.bottom - r.top;
        for (let i = 0; i < room.length; i++) {
          const x = (i % cols) * cell, y = ((i / cols) | 0) * cell;
          room[i] = 0.12 + 0.88 * clamp(Math.max(x0 - x, x - x1, y0 - y, y - y1, 0) / 100);
        }
      }
      draw();
    }

    function burst(x, y) {
      const cx = Math.round(x / cell), cy = Math.round(y / cell);
      for (let i = 0; i < 12; i++) {
        const side = i % 4, v = rand(26, 54), o = Math.round(rand(-3, 3));
        signals.push({ burst: true, age: 0.12, life: rand(0.7, 1.3), power: 1, thick: 1, turn: rand(0.25, 0.6),
          x: cx + (side < 2 ? 0 : o), y: cy + (side < 2 ? o : 0),
          dx: side === 0 ? v : side === 1 ? -v : 0, dy: side === 2 ? v : side === 3 ? -v : 0 });
      }
      if (signals.length > 120) signals.splice(0, signals.length - 120);
    }

    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      step(dt); draw();
      raf = requestAnimationFrame(frame);
    }
    function toggle() {
      cancelAnimationFrame(raf);
      if (REDUCED || !visible || document.hidden) return;
      last = performance.now(); raf = requestAnimationFrame(frame);
    }

    // it sits behind content, so the cursor is followed on the window
    const locate = (e) => {
      const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      return { x, y, on: x >= 0 && y >= 0 && x <= r.width && y <= r.height };
    };
    const move = (e) => {
      const p = locate(e);
      if (p.on && pointer.power < 0.05) { pointer.sx = p.x; pointer.sy = p.y; }   // appear in place
      Object.assign(pointer, p.on ? p : { on: false });
    };
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerdown', (e) => { move(e); const p = locate(e); if (p.on && !REDUCED) burst(p.x, p.y); }, { passive: true });
    window.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') pointer.on = false; });
    window.addEventListener('pointercancel', () => { pointer.on = false; });
    document.documentElement.addEventListener('pointerleave', () => { pointer.on = false; });
    document.addEventListener('visibilitychange', toggle);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; toggle(); }).observe(root);
    new ResizeObserver(resize).observe(root);
    resize();
    document.fonts?.ready.then(resize);
  }

  const boot = () => document.querySelectorAll('[data-signal-field]').forEach(field);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
