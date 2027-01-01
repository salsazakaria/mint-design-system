/* ==========================================================================
   Vertex: signal field
   --------------------------------------------------------------------------
   A few soft patches of pixels drift through a lot of empty space. Each patch
   is denser at one end, where it reads as rows with gaps between them, and
   breaks up into loose pixels at the other. Patches fade in, pass over a fixed
   grid and fade out, and a new one appears where there is room.

   Pixels come in three sizes, each with its own gray: dim, muted, light.
   Nothing reaches full white, so the text on top stays the brightest thing.

   The cursor is one more patch. It floats after the pointer, stretches a
   little with speed and keeps its loose end behind it. A click sends out one
   sparse ring. Pauses off screen and in hidden tabs. With reduced motion it
   draws one still frame.

   Usage:  <div data-signal-field></div>   (fills its box, sits behind content)
   Optional:
     data-cell     px per pixel, default 10 (8 on phones)
     data-patches  how many at once, default 2 (1 on phones)
     data-quiet    selector for text on top: patches keep away from it and
                   pixels behind it stay dim
   ========================================================================== */
(() => {
  'use strict';

  const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // from, size as a share of the cell, color token
  const STEPS = [[0.07, 0.2, '--color-dim', '#5c5c5c'], [0.2, 0.4, '--color-muted', '#858585'], [0.42, 0.6, '--color-light', '#d9d9d9']];
  const TRAIL = 4.2;                    // how fast the cursor trail shrinks
  const hash = (i) => { let x = (i * 2654435761) >>> 0; x ^= x >>> 15; x = Math.imul(x, 2246822519) >>> 0; x ^= x >>> 13; return (x >>> 0) / 4294967295; };
  const h2 = (x, y) => hash((x * 73856093) ^ (y * 19349663));
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
    return (h2(i, j) * (1 - a) + h2(i + 1, j) * a) * (1 - b) + (h2(i, j + 1) * (1 - a) + h2(i + 1, j + 1) * a) * b;
  }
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
    const patchesWanted = parseInt(root.dataset.patches, 10) || 0;

    let w = 0, h = 0, dpr = 1, cell = 10, cols = 0, rows = 0;
    let energy, patch, room;                   // room: how bright each pixel may get (less behind text)
    let patches = [], rings = [], clock = 0, last = 0, raf = 0, visible = false;
    const cursor = { x: 0, y: 0, long: 13, wide: 8, turn: -0.25, flip: -0.9, age: 0, seed: 42, airy: 0.12 };
    const pointer = { x: 0, y: 0, sx: 0, sy: 0, on: false, power: 0 };

    /* Try a few spots and keep the one with the most space around it. */
    function spawn(age = 0) {
      const long = Math.min(cols * 0.36, rand(15, 22)), wide = long * rand(0.42, 0.56);
      let best = null, most = -1e9;
      for (let k = 0; k < 14; k++) {
        const x = rand(cols * 0.1, cols * 0.9), y = rand(rows * 0.14, rows * 0.86);
        let space = Math.min(...(pointer.on ? [...patches, cursor] : patches).map((q) => Math.hypot(q.x - x, (q.y - y) * 1.4)), cols * 0.6);
        space -= (1 - room[Math.floor(y) * cols + Math.floor(x)]) * cols * 0.5;
        if (space > most) { most = space; best = [x, y]; }
      }
      const way = Math.random() < 0.5 ? -1 : 1;
      return {
        x: best[0], y: best[1], long, wide, age, life: rand(7, 11), power: rand(0.68, 0.84),
        turn: rand(-0.7, 0.7), flip: Math.random() < 0.5 ? -1 : 1, seed: Math.floor(rand(0, 9999)),
        dx: way * rand(1.6, 3.6), dy: rand(-1.1, 1.1),
      };
    }

    const light = (x, y, v, to = energy) => {
      if (x < 0 || y < 0 || x >= cols || y >= rows) return;
      const i = y * cols + x;
      if (v > to[i]) to[i] = v;
    };

    function drawPatch(p, fade, to = patch, strength = 1) {
      const c = Math.cos(p.turn), s = Math.sin(p.turn), reach = Math.ceil(p.long * 1.15);
      const x0 = Math.round(p.x), y0 = Math.round(p.y);
      for (let y = y0 - reach; y <= y0 + reach; y++) for (let x = x0 - reach; x <= x0 + reach; x++) {
        const dx = x - p.x, dy = y - p.y;
        const u = (dx * c + dy * s) / p.long, v = (dy * c - dx * s) / p.wide;
        const edge = noise(x * 0.16 + p.seed, y * 0.2 + p.age * 0.22) * 0.42;     // uneven, slowly changing outline
        const d = Math.hypot(u, v) + edge;
        if (d >= 1) continue;
        const loose = clamp(0.5 + u * p.flip * 1.5 + (p.airy || 0));                              // 0: rows, 1: scattered
        if (loose < 0.45) { if ((y + p.seed) % 2) continue; }                     // leave every other row out
        else if ((x + y + p.seed) % 2 || h2(x + p.seed, y) < 0.08 + loose * 0.42) continue;
        light(x, y, Math.min(0.68, (1 - d) * 1.6 * fade * (1 - loose * 0.25) * (0.75 + 0.5 * h2(x, y + p.seed))) * strength, to);
      }
    }

    function step(dt) {
      clock += dt;
      const shrink = Math.exp(-TRAIL * dt);
      for (let i = 0; i < energy.length; i++) energy[i] = energy[i] < 0.05 ? 0 : energy[i] * shrink;
      patch.fill(0);

      const want = patchesWanted || (w < 640 ? 1 : 2);
      if (!patches.length) for (let k = 0; k < want; k++) patches.push(spawn(1.4 + k * 3));     // staggered, so they never change together
      // the next one starts while the last is on its way out, so it is never empty
      while (patches.filter((p) => p.age < p.life * 0.82).length < want) patches.push(spawn());
      for (const p of patches) {
        p.age += dt; p.x += p.dx * dt; p.y += p.dy * dt;
        // patches near the cursor step back, so there is always space around it
        const near = pointer.power * (1 - clamp((Math.hypot(p.x - cursor.x, (p.y - cursor.y) * 1.3) - 16) / 16));
        p.give = (p.give ?? near) + (near - (p.give ?? near)) * (1 - Math.exp(-2.5 * dt));
        drawPatch(p, Math.pow(Math.sin(Math.PI * clamp(p.age / p.life)), 0.7) * p.power * (1 - p.give * 0.85));
      }
      patches = patches.filter((p) => p.age < p.life);

      for (const q of rings) {
        q.age += dt;
        const t = q.age / 1.1, r = (1 - Math.pow(1 - clamp(t), 2)) * 24, n = Math.ceil(r + 2);
        for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) {
          const d = Math.abs(Math.hypot(x, y) - r);
          if (d < 2.4 && !((x + y + q.x + q.y) % 2) && h2(q.x + x, q.y + y) > 0.38) light(q.x + x, q.y + y, (1 - d / 2.4) * (1 - t) * 0.6, patch);
        }
      }
      rings = rings.filter((q) => q.age < 1.1);

      // the cursor: the same kind of patch, floating after the pointer
      pointer.power += ((pointer.on ? 1 : 0) - pointer.power) * (1 - Math.exp(-4 * dt));
      const ease = 1 - Math.exp(-6.5 * dt), px = pointer.sx, py = pointer.sy;
      pointer.sx += (pointer.x - px) * ease; pointer.sy += (pointer.y - py) * ease;
      if (pointer.power > 0.03) {
        const vx = (pointer.sx - px) / cell / dt, vy = (pointer.sy - py) / cell / dt, speed = Math.hypot(vx, vy);
        const soft = 1 - Math.exp(-3.5 * dt), small = w < 640 ? 0.75 : 1;
        cursor.age += dt;
        cursor.x = pointer.sx / cell - 0.5; cursor.y = pointer.sy / cell - 0.5;
        if (speed > 2) {                  // lean into the movement, loose end behind
          cursor.flip += ((vx < 0 ? 1 : -1) * Math.min(1, Math.abs(vx) / 12) - cursor.flip) * soft;
          cursor.turn += (Math.max(-0.6, Math.min(0.6, Math.atan2(vy, Math.abs(vx) + 4) * (vx < 0 ? -1 : 1))) - cursor.turn) * soft;
        }
        cursor.long += ((13 + Math.min(7, speed * 0.12)) * small - cursor.long) * soft;
        cursor.wide = cursor.long * 0.6;
        drawPatch(cursor, pointer.power * 0.72);
        drawPatch(cursor, pointer.power * 0.72, energy, 0.6);          // what it leaves behind
      }
    }

    function draw() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const on = STEPS.map(() => []);
      for (let i = 0; i < energy.length; i++) {
        const e = Math.max(energy[i], patch[i]);
        if (e < STEPS[0][0]) continue;
        let k = STEPS.length - 1; while (e < STEPS[k][0]) k--;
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
        energy = new Float32Array(cols * rows); patch = new Float32Array(cols * rows); room = new Float32Array(cols * rows); patches = []; rings = [];
      }
      room.fill(1);
      if (quietEl) {
        const b = quietEl.getBoundingClientRect(), x0 = b.left - r.left, x1 = b.right - r.left, y0 = b.top - r.top, y1 = b.bottom - r.top;
        for (let i = 0; i < room.length; i++) {
          const x = (i % cols) * cell, y = ((i / cols) | 0) * cell;
          room[i] = 0.12 + 0.88 * clamp(Math.max(x0 - x, x - x1, y0 - y, y - y1, 0) / 100);
        }
      }
      if (!patches.length) step(1 / 60);
      draw();
    }

    function burst(x, y) {
      rings.push({ x: Math.round(x / cell), y: Math.round(y / cell), age: 0 });
      if (rings.length > 3) rings.shift();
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
