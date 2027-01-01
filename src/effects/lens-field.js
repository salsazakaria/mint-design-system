/* ==========================================================================
   Vertex: lens field
   --------------------------------------------------------------------------
   The dot-grid lens from mint-auth, redrawn in squares and in white and gray.
   A quiet grid swells under the cursor: squares grow, brighten and bulge
   outward. A click sends a shockwave through the grid.

   With no cursor over it (and on phones) the lens drifts on its own and sends
   out a soft wave now and then. Pauses off screen and in hidden tabs. With
   reduced motion it draws one still frame.

   Usage:  <div data-lens-field></div>   (fills its box, sits behind content)
   Optional:
     data-cell    px between squares, default 16 (14 on phones)
     data-radius  reach of the lens in px, default 40% of the shorter side
     data-quiet   selector for text on top: squares behind it stay dim
   ========================================================================== */
(() => {
  'use strict';

  const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const LIFE = 1.5;                     // seconds a shockwave lasts
  const BAND = 44;                      // thickness of the wave, px
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const smooth = (k) => k * k * (3 - 2 * k);

  function field(root) {
    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'display:block;width:100%;height:100%';
    root.append(canvas);
    const ctx = canvas.getContext('2d');
    const quietEl = root.dataset.quiet ? document.querySelector(root.dataset.quiet) : null;

    let w = 0, h = 0, dpr = 1, gap = 16, R = 200, quiet = null;
    let clock = 0, last = 0, raf = 0, visible = false, nextWave = 0.5;
    let waves = [];
    const lens = { x: 0, y: 0 };
    const pointer = { x: 0, y: 0, on: false };

    const home = () => (w < 640
      ? [w * (0.55 + 0.25 * Math.sin(clock * 0.34)), h * (0.26 + 0.1 * Math.cos(clock * 0.47))]
      : [w * (0.72 + 0.12 * Math.sin(clock * 0.3)), h * (0.47 + 0.17 * Math.cos(clock * 0.43))]);

    function resize() {
      const r = root.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const first = !w;
      w = r.width; h = r.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      gap = parseFloat(root.dataset.cell) || (w < 640 ? 14 : 16);
      R = parseFloat(root.dataset.radius) || Math.min(260, Math.max(110, Math.min(w, h) * 0.4));
      if (quietEl) { const q = quietEl.getBoundingClientRect(); quiet = [q.left - r.left, q.top - r.top, q.right - r.left, q.bottom - r.top]; }
      if (first) [lens.x, lens.y] = home();
      draw();
    }

    function draw() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const reach = R * (1 + 0.06 * Math.sin(clock * 2.4));         // gentle breathing
      const bulge = gap * 0.9, far = Math.hypot(w, h) * 0.75;
      const live = waves.map((q) => { const age = (clock - q.t) / LIFE; return { ...q, age, ring: (1 - Math.pow(1 - age, 2)) * far }; });
      const ox = (w % gap) / 2 || gap / 2, oy = (h % gap) / 2 || gap / 2;

      for (let gy = oy; gy < h; gy += gap) for (let gx = ox; gx < w; gx += gap) {
        const dx = gx - lens.x, dy = gy - lens.y, d = Math.hypot(dx, dy) || 1;
        const k = d < reach ? 1 - d / reach : 0, e = smooth(k);
        const push = k ? (Math.sin(k * Math.PI) * bulge) / d : 0;   // strongest midway out
        let x = gx + dx * push, y = gy + dy * push, hit = 0;
        for (const q of live) {
          const wx = gx - q.x, wy = gy - q.y, wd = Math.hypot(wx, wy) || 1;
          const b = 1 - Math.abs(wd - q.ring) / BAND;
          if (b <= 0) continue;
          const s = b * b * (1 - q.age) * q.power;
          x += (wx / wd) * s * 10; y += (wy / wd) * s * 10;
          if (s > hit) hit = s;
        }
        const size = Math.min(gap * 0.72, 2 + e * gap * 0.5 + hit * 5);
        let a = 0.11 + e * 0.72 + hit * 0.6;
        if (quiet) {                                                // step back behind text
          const out = Math.max(quiet[0] - gx, gx - quiet[2], quiet[1] - gy, gy - quiet[3], 0);
          a *= 0.14 + 0.86 * clamp(out / 90);
        }
        const c = Math.round(133 + 122 * clamp(e * 1.25 + hit));    // muted gray to white
        ctx.fillStyle = `rgba(${c},${c},${c},${Math.min(0.95, a).toFixed(3)})`;
        ctx.fillRect(x - size / 2, y - size / 2, size, size);
      }
    }

    const wave = (x, y, power) => { waves.push({ x, y, power, t: clock }); if (waves.length > 4) waves.shift(); };

    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now; clock += dt;
      const [tx, ty] = pointer.on ? [pointer.x, pointer.y] : home();
      const ease = 1 - Math.pow(1 - (pointer.on ? 0.16 : 0.035), dt * 60);
      lens.x += (tx - lens.x) * ease; lens.y += (ty - lens.y) * ease;
      waves = waves.filter((q) => clock - q.t < LIFE);
      if (clock > nextWave) { if (!pointer.on) wave(lens.x, lens.y, 0.7); nextWave = clock + 6; }
      draw();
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
    window.addEventListener('pointermove', (e) => Object.assign(pointer, locate(e)), { passive: true });
    window.addEventListener('pointerdown', (e) => { const p = locate(e); if (p.on && !REDUCED) wave(p.x, p.y, 1); }, { passive: true });
    window.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') pointer.on = false; });
    window.addEventListener('pointercancel', () => { pointer.on = false; });
    document.documentElement.addEventListener('pointerleave', () => { pointer.on = false; });
    document.addEventListener('visibilitychange', toggle);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; toggle(); }).observe(root);
    new ResizeObserver(resize).observe(root);
    resize();
    document.fonts?.ready.then(resize);
  }

  const boot = () => document.querySelectorAll('[data-lens-field]').forEach(field);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
