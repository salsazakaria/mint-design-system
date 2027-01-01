// Draws src/brand/social.svg-like markup for the link preview (1200 x 630).
// It is the dial scene from the brand film. Open site/docs/social.html at 1200 x 630 and
// save a screenshot as src/brand/social.png after changing it.
export default function social(mark) {
  const K = 0.655, CX = 600, CY = 315, A = 133;
  const at = (r, deg) => { const a = (deg - 90) * Math.PI / 180; return [(CX + Math.cos(a) * r * K).toFixed(2), (CY + Math.sin(a) * r * K).toFixed(2)]; };
  let ticks = '', labels = '';
  for (let d = 0; d < 360; d += 2) {
    const big = d % 30 === 0, on = d <= A, [x1, y1] = at(360, d), [x2, y2] = at(big ? 318 : 334, d);
    ticks += `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${big ? '#111' : on ? '#333' : '#b4b4b4'}" stroke-width="${big ? 2.2 : on ? 2.6 : 1.3}"/>`;
    if (big) { const [x, y] = at(d % 180 === 0 ? 404 : 405, d); labels += `<text x="${x}" y="${y}" fill="${on ? '#222' : '#757575'}">${d}°</text>`; }
  }
  const [hx, hy] = at(318, A), [tx, ty] = at(318, 0);
  return `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="/vertex/tokens.css"><style>
body{margin:0;width:1200px;height:630px;position:relative;background:#fff;color:#111;overflow:hidden;-webkit-font-smoothing:antialiased}
svg.d{position:absolute;inset:0}text{font:400 16px "Geist Mono Variable";text-anchor:middle;dominant-baseline:central}
.a{position:absolute;left:56px;top:48px;font:400 20px/28px "Geist Mono Variable"}.a b{display:block;margin-top:6px;font:500 60px/60px "Geist Variable";letter-spacing:-.05em}
.b{position:absolute;right:56px;top:48px;font:400 20px/28px "Geist Mono Variable";color:#757575}
.m{position:absolute;left:555px;top:270px;width:90px;height:90px}.m svg{width:90px;height:90px;display:block}</style>
<svg class="d" width="1200" height="630" fill="none"><path d="M${CX} ${CY}L${tx} ${ty}A${318 * K} ${318 * K} 0 0 1 ${hx} ${hy}Z" fill="#ececec"/>
<ellipse cx="${CX}" cy="${CY}" rx="${250 * K}" ry="${82 * K}" stroke="#cfcfcf" stroke-width="1.3"/><ellipse cx="${CX}" cy="${CY}" rx="${82 * K}" ry="${250 * K}" stroke="#cfcfcf" stroke-width="1.3"/>
<path d="M${CX} ${CY}L${tx} ${ty}" stroke="#999" stroke-width="1.3" stroke-dasharray="3 5"/>${ticks}<path d="M${CX} ${CY}L${hx} ${hy}" stroke="#333" stroke-width="2"/><circle cx="${hx}" cy="${hy}" r="8" fill="#fff" stroke="#333" stroke-width="3.2"/>${labels}</svg>
<div class="a">Rotate Y<b>133.0°</b></div><div class="b">Vertex design system</div><div class="m">${mark}</div>`;
}
