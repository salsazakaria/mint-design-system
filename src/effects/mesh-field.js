/* ==========================================================================
   Vertex: mesh field
   --------------------------------------------------------------------------
   Thousands of loose pixels build a 3D mesh, turn it slowly, then rebuild it
   as the next shape: cube, sphere, ring, chair. Vertices are drawn larger and
   brighter than the edges between them.

   The cursor pushes pixels away and they spring back. A click skips to the
   next shape. Pauses off screen and in hidden tabs. With reduced motion it
   draws one still shape.

   Usage:  <div data-mesh-field></div>   (fills its box)
   Each shape is measured through a full turn and sized to its box, so it is
   never cropped. Small boxes get finer pixels and a simpler mesh.
   Optional:
     data-shapes  names in order, default "cube sphere ring chair"
     data-hold    seconds each shape stays, default 7
   ========================================================================== */
(() => {
  'use strict';

  const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MORPH = 2.2;                    // seconds to rebuild
  const TILT = -0.42;                   // looking slightly down
  const LEVELS = ['#2a2a2a', '#5c5c5c', '#a3a3a3', '#ffffff'];

  const hash = (i) => { let x = (i * 2654435761) >>> 0; x ^= x >>> 15; x = Math.imul(x, 2246822519) >>> 0; x ^= x >>> 13; return (x >>> 0) / 4294967295; };
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((c) => c / l); };

  /* ---------- meshes: quads as grids of points, each with a normal ---------- */
  // A patch is a function (u, v) -> { p, n } sampled on an nu x nv grid of quads.
  function build(patches) {
    const verts = new Map(), edges = new Map();
    const key = (p, n) => p.map((c) => c.toFixed(3)).join() + '|' + n.map((c) => c.toFixed(1)).join();
    for (const { f, nu, nv } of patches) {
      const at = (a, b) => { const q = f(a / nu, b / nv), k = key(q.p, q.n); if (!verts.has(k)) verts.set(k, q); return k; };
      const join = (a, b) => { const k = a < b ? a + '>' + b : b + '>' + a; if (a !== b && !edges.has(k)) edges.set(k, [verts.get(a), verts.get(b)]); };
      for (let a = 0; a <= nu; a++) for (let b = 0; b <= nv; b++) {
        const k = at(a, b);
        if (a < nu) join(k, at(a + 1, b));
        if (b < nv) join(k, at(a, b + 1));
      }
    }
    return { verts: [...verts.values()], edges: [...edges.values()] };
  }

  const box = (cx, cy, cz, w, h, d, step, lean = 0) => {
    const half = [w / 2, h / 2, d / 2], n = (s) => Math.max(1, Math.round(s / step));
    const out = [];
    for (let axis = 0; axis < 3; axis++) for (const s of [-1, 1]) {
      const a = (axis + 1) % 3, b = (axis + 2) % 3;
      out.push({ nu: n(half[a] * 2), nv: n(half[b] * 2), f: (u, v) => {
        const p = [0, 0, 0], nn = [0, 0, 0];
        p[axis] = s * half[axis]; p[a] = (u * 2 - 1) * half[a]; p[b] = (v * 2 - 1) * half[b]; nn[axis] = s;
        return { p: [cx + p[0], cy + p[1], cz + p[2] - lean * (p[1] + half[1])], n: nn };
      } });
    }
    return out;
  };

  // c: how much coarser the mesh is (1 = full detail)
  const SHAPES = {
    cube: (c) => build(box(0, 0, 0, 1.24, 1.24, 1.24, 0.31 * c)),
    // a cube blown up into a ball, so every face stays a quad
    sphere: (c) => build(box(0, 0, 0, 2, 2, 2, 0.4 * c).map((q) => ({ ...q, f: (u, v) => {
      const { p } = q.f(u, v), n = unit(p.map((c) => Math.tan(c * Math.PI / 4)));
      return { p: n.map((c) => c * 0.96), n };
    } }))),
    ring: (c) => build([{ nu: Math.round(24 / c), nv: Math.round(10 / c), f: (u, v) => {
      const a = u * Math.PI * 2, b = v * Math.PI * 2, n = [Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)];
      return { p: [Math.cos(a) * 0.74 + n[0] * 0.32, n[1] * 0.32, Math.sin(a) * 0.74 + n[2] * 0.32], n };
    } }]),
    chair: (c) => build([
      ...box(0, -0.08, 0, 1.04, 0.16, 1.0, 0.25 * c),
      ...box(0, 0.5, -0.43, 1.04, 1.0, 0.14, 0.25 * c, 0.16),
      ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].flatMap(([x, z]) => box(x * 0.44, -0.56, z * 0.42, 0.12, 0.8, 0.12, 0.27 * c)),
    ]),
  };

  /* Spread exactly n pixels over a mesh: one per vertex, the rest along edges. */
  function sample(mesh, n) {
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), big = new Uint8Array(n);
    let k = 0;
    const put = (p, m, b) => { if (k >= n) return; P.set(p, k * 3); N.set(m, k * 3); big[k++] = b; };
    mesh.verts.forEach((v) => put(v.p, v.n, 1));
    const len = mesh.edges.map(([a, b]) => Math.hypot(a.p[0] - b.p[0], a.p[1] - b.p[1], a.p[2] - b.p[2]));
    const total = len.reduce((a, b) => a + b, 0), rest = n - k;
    let e = 0, run = 0;
    for (let i = 0; i < rest; i++) {
      const d = ((i + 0.5) / rest) * total;
      while (e < len.length - 1 && run + len[e] < d) run += len[e++];
      const t = clamp((d - run) / len[e]), [a, b] = mesh.edges[e];
      put(a.p.map((c, j) => c + (b.p[j] - c) * t), unit(a.n.map((c, j) => c + (b.n[j] - c) * t)), 0);
    }
    return { P, N, big, ...measure(mesh) };
  }

  const ct = Math.cos(TILT), st = Math.sin(TILT);
  /* The box a mesh needs on screen through one full turn, in units of its scale. */
  function measure(mesh) {
    let ex = 0, up = -9, down = 9;
    for (let a = 0; a < 48; a++) {
      const c = Math.cos(a / 48 * 6.2832), s = Math.sin(a / 48 * 6.2832);
      for (const { p: [x, y, z] } of mesh.verts) {
        const x1 = x * c + z * s, z1 = z * c - x * s, y1 = y * ct + z1 * st, k = 4.2 / (4.2 - (z1 * ct - y * st));
        ex = Math.max(ex, Math.abs(x1 * k)); up = Math.max(up, y1 * k); down = Math.min(down, y1 * k);
      }
    }
    return { ex, up, down };
  }

  function field(root) {
    const names = (root.dataset.shapes || 'cube sphere ring chair').split(/[\s,]+/).filter((s) => SHAPES[s]);
    const HOLD = parseFloat(root.dataset.hold || '7');
    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'display:block;width:100%;height:100%';
    root.append(canvas);
    const ctx = canvas.getContext('2d');

    let w = 0, h = 0, dpr = 1, R = 0, CELL = 4, DOT = 2, coarse = 1, edge = 20, n = 0, shapes = [], from, to, at = 0;
    let off, vel, dust = [];
    let clock = 0, started = 0, last = 0, raf = 0, visible = false;
    const pointer = { x: 0, y: 0, on: false };

    function cloud() {                    // where the pixels come from on load
      const c = { P: new Float32Array(n * 3), N: new Float32Array(n * 3), big: new Uint8Array(n), R, mid: 0 };
      for (let i = 0; i < n * 3; i++) c.P[i] = (hash(i + 11) - 0.5) * (coarse > 1 ? 1.7 : 2.5);
      return c;
    }

    function resize() {
      const r = root.getBoundingClientRect();
      if (!r.width || !r.height) return;
      w = r.width; h = r.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      R = Math.min(w * 0.37, h * 0.4, 330);
      const small = Math.min(w, h) < 300;
      CELL = small ? 3 : 4; DOT = small ? 1.5 : 2; edge = small ? 14 : 24;
      const want = Math.round(Math.max(700, Math.min(5600, R * (small ? 14 : 19))));
      if (want !== n || coarse !== (small ? 1.6 : 1)) {
        coarse = small ? 1.6 : 1;
        const first = !n;
        n = want;
        shapes = names.map((s) => sample(SHAPES[s](coarse), n));
        off = new Float32Array(n * 2); vel = new Float32Array(n * 2);
        to = shapes[at];
        from = first && !REDUCED ? cloud() : to;
        if (first) started = clock;
      }
      for (const m of shapes) {           // largest scale that keeps the whole turn inside the box
        m.R = Math.min((w / 2 - edge) / m.ex, (h - edge * 2) / (m.up - m.down), 330);
        m.mid = (m.up + m.down) / 2;
      }
      dust = Array.from({ length: Math.round(w * h / 5200) }, (_, i) => [Math.floor(hash(i * 2 + 1) * w / CELL) * CELL, Math.floor(hash(i * 2 + 2) * h / CELL) * CELL, hash(i + 90)]);
      draw(0);
    }

    function next() {
      from = to; at = (at + 1) % shapes.length; to = shapes[at]; started = clock;
    }

    function draw(dt) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const layers = [[], [], [], []];
      for (const [x, y, s] of dust) if (Math.sin(clock * 0.5 + s * 6.28) > -0.4) layers[0].push(x, y, DOT);

      const yaw = 0.62 + clock * 0.22, cy = Math.cos(yaw), sy = Math.sin(yaw);
      const age = (clock - started) / MORPH, moving = age < 1.5 && from !== to;
      const A = from, B = to, push = Math.max(36, R * 0.42), k = Math.min(dt, 0.033) * 60;

      for (let i = 0; i < n; i++) {
        const j = i * 3, q = i * 2, s = hash(i + 5);
        let x = B.P[j], y = B.P[j + 1], z = B.P[j + 2], nx = B.N[j], ny = B.N[j + 1], nz = B.N[j + 2], big = B.big[i], loose = 0, scale = B.R, mid = B.mid;
        if (moving) {
          const t = ease(clamp(age * 1.5 - s * 0.5)), u = 1 - t;
          loose = Math.sin(t * Math.PI);
          const a = s * 6.28 + y, d = loose * (0.12 + hash(i + 31) * 0.5) * (coarse > 1 ? 0.5 : 1);
          x = A.P[j] * u + x * t + Math.cos(a) * d; y = A.P[j + 1] * u + y * t + Math.sin(a * 1.7) * d; z = A.P[j + 2] * u + z * t + Math.sin(a) * d;
          nx = A.N[j] * u + nx * t; ny = A.N[j + 1] * u + ny * t; nz = A.N[j + 2] * u + nz * t;
          scale = A.R * u + scale * t; mid = A.mid * u + mid * t;
          if (t < 0.5) big = A.big[i];
        }
        // turn, tilt, project
        const x1 = x * cy + z * sy, z1 = z * cy - x * sy, y1 = y * ct + z1 * st, z2 = z1 * ct - y * st;
        const m1 = nz * cy - nx * sy, facing = m1 * ct - ny * st;
        const p = 4.2 / (4.2 - z2);
        const px = w / 2 + x1 * scale * p, py = h / 2 - (y1 * p - mid) * scale;

        // the cursor pushes, a spring pulls back
        if (k) {
          if (pointer.on) {
            const dx = px + off[q] - pointer.x, dy = py + off[q + 1] - pointer.y, d = Math.hypot(dx, dy) || 1;
            if (d < push) { const f = (1 - d / push) * (1.4 + s * 2.2) * k; vel[q] += (dx / d) * f; vel[q + 1] += (dy / d) * f; }
          }
          vel[q] = (vel[q] - off[q] * 0.045 * k) * Math.pow(0.86, k); vel[q + 1] = (vel[q + 1] - off[q + 1] * 0.045 * k) * Math.pow(0.86, k);
          off[q] += vel[q] * k; off[q + 1] += vel[q + 1] * k;
        }

        const gx = Math.round((px + off[q]) / CELL) * CELL, gy = Math.round((py + off[q + 1]) / CELL) * CELL;
        // loose pixels thin out before the edge, so nothing is cut in a line
        const room = Math.min(gx, gy, w - gx, h - gy);
        if (room < edge && s > room / edge) continue;
        const light = facing + loose * 0.5;
        if (light < 0.02) { if (big) layers[0].push(gx, gy, DOT); continue; }        // far side: vertices only
        layers[big ? 3 : light > 0.62 ? 2 : 1].push(gx, gy, big ? CELL : DOT);
      }
      layers.forEach((l, c) => {
        ctx.fillStyle = LEVELS[c];
        for (let i = 0; i < l.length; i += 3) { const o = (CELL - l[i + 2]) / 2; ctx.fillRect(l[i] + o, l[i + 1] + o, l[i + 2], l[i + 2]); }
      });
    }

    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now; clock += dt;
      if (clock - started > HOLD + MORPH && shapes.length > 1) next();
      draw(dt);
      raf = requestAnimationFrame(frame);
    }
    function toggle() {
      cancelAnimationFrame(raf);
      if (REDUCED || !visible || document.hidden) return;
      last = performance.now(); raf = requestAnimationFrame(frame);
    }

    const place = (e) => {
      const r = canvas.getBoundingClientRect();
      pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top;
      pointer.on = pointer.x >= 0 && pointer.y >= 0 && pointer.x <= r.width && pointer.y <= r.height;
    };
    window.addEventListener('pointermove', place, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => { pointer.on = false; });
    window.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') pointer.on = false; });
    window.addEventListener('pointercancel', () => { pointer.on = false; });
    root.addEventListener('click', () => { if (!REDUCED && shapes.length > 1 && clock - started > MORPH) next(); });
    document.addEventListener('visibilitychange', toggle);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; toggle(); }).observe(root);
    new ResizeObserver(resize).observe(root);
    resize();
  }

  const boot = () => document.querySelectorAll('[data-mesh-field]').forEach(field);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
