import { i, live as liveIcons, added as newIcons } from './icons.mjs';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const lum = (hex) => { const c = [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
export const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
let tn = 0;
const table = (head, rows) => `<div class="table-wrap" tabindex="0" role="region" aria-label="${esc(head[0])} table ${++tn}"><table class="lib-table"><thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr><th scope="row">${r[0]}</th>${r.slice(1).map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const mdTable = (head, rows) => `| ${head.join(' | ')} |\n| ${head.map(() => '---').join(' | ')} |\n${rows.map((r) => `| ${r.map((c) => String(c).replace(/<[^>]+>/g, '')).join(' | ')} |`).join('\n')}`;
const both = (head, rows, mdHead = head) => ({ raw: table(head, rows), md: mdTable(mdHead, rows) });
const code = (s) => `<code>${s}</code>`;

export default function foundations(T, { BASE }) {
  const C = Object.fromEntries(T.color.tokens.map((t) => [t.name, t]));
  const swatches = (names, cls = '') => `<div class="swatches ${cls}">${names.map((n) => { const v = C[n].value; const dark = contrast(v, '#000000') > 5.5; return `<button class="swatch${dark ? ' is-light' : ''}" type="button" style="background:${v}" data-copy="${v}" aria-label="Copy ${n}, ${v}"><span>${n}</span><span class="mono">${v}</span></button>`; }).join('')}</div>`;
  const colorTable = (names, ratio) => { const head = ['Token', 'Value', ...(ratio ? ['On ink'] : []), 'Use']; return both(head, names.map((n) => [code('--color-' + n), `<span class="mono">${C[n].value}</span>`, ...(ratio ? [contrast(C[n].value, '#090909').toFixed(1) + ':1'] : []), esc(useText[n] ?? C[n].usage)])); };
  const useText = {
    ink: 'The page.', panel: 'Dialogs, panels and notes.', raised: 'Menus, tooltips, toasts and hovered rows.', field: 'Inputs, chips and the composer at rest.', control: 'Secondary buttons, and fields in focus.', 'control-hover': 'Chips and buttons on hover.', 'control-strong': 'The round button inside the prompt field.',
    'line-media': 'Around films and images.', line: 'Hairlines between sections, rows and cards. Decorative only.', 'line-control': 'Around secondary buttons and chips.', 'line-strong': 'Around inputs, menus and dialogs.', 'line-hover': 'Any control border on hover.',
    white: 'Headlines, key text, primary buttons and focus rings.', light: 'Strong secondary text and menu items.', muted: 'Body copy and the second line of a headline. The lightest gray that is safe for reading.', dim: 'Disabled text and decoration. Too faint for anything people must read.', black: 'Text on white buttons.',
    mint: 'The logo tile and the live dot.', error: 'Field errors, always with words.',
  };
  const surf = ['ink', 'panel', 'raised', 'field', 'control', 'control-hover', 'control-strong'];
  const lines = ['line-media', 'line', 'line-control', 'line-strong', 'line-hover'];
  const text = ['dim', 'muted', 'light', 'white'];
  const styles = (g) => T.type.groups.find((x) => x.name === g).styles;
  const spec = (s, mono) => `<div class="spec"><div class="spec-meta"><span>${s.name}</span><span class="mono">${s.fontSize} / ${typeof s.lineHeight === 'number' ? s.lineHeight : s.lineHeight}</span><span class="mono">${s.letterSpacing}</span></div><div><p class="spec-sample" style="font:${s.fontWeight} ${s.fontSize}/${s.lineHeight} var(--font-${mono ? 'mono' : 'sans'});letter-spacing:${s.letterSpacing};${mono ? 'text-transform:uppercase;' : ''}">${esc(s.sample)}</p><p class="spec-use">${esc(s.usage.replace(/\s*\([^)]*\)/g, ''))}</p></div></div>`;
  const specs = (g, mono) => ({ raw: `<div class="specs">${styles(g).map((s) => spec(s, mono)).join('')}</div>`, md: mdTable(['Style', 'Size / line', 'Tracking', 'Weight', 'Use'], styles(g).map((s) => [s.name, `${s.fontSize} / ${s.lineHeight}`, s.letterSpacing, s.fontWeight, s.usage])) });
  const iconGrid = (set) => `<div class="icon-grid">${Object.entries(set).map(([n, b]) => `<button type="button" class="icon-cell" data-copy="${esc(`<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true">${b}</svg>`)}" data-copied="${n} icon copied">${i(n)}<span>${n}</span></button>`).join('')}</div>`;
  const logo = (file, name, use, bg) => `<figure class="logo-tile"><div class="logo-stage" style="background:${bg}"><img src="/brand/${file}.svg" alt="${esc(name)}"></div><figcaption><div><span class="white">${name}</span><p>${use}</p></div><div class="logo-dl"><a class="link-under" href="/brand/${file}.svg" download>SVG</a><a class="link-under" href="/brand/${file}.png" download>PNG</a></div></figcaption></figure>`;
  const effect = (title, file, text, html, h = 320) => ({ h: title, p: text, ex: html, opts: { layout: 'stage', height: h } });

  return [
  { slug: 'get-started', group: 'Start', title: 'Get started', lead: 'Use Vertex in a page, in Tailwind or with an agent.',
    sections: [
      { h: 'Add it to a page', p: 'Two stylesheets and one script. No framework and no build step.', lang: 'html', code: `<link rel="stylesheet" href="${BASE}/vertex/tokens.css">
<link rel="stylesheet" href="${BASE}/vertex/vertex.css">
<script src="${BASE}/vertex/vertex.js" defer></script>

<button class="btn btn-primary">Build free</button>` },
      { h: 'Use it with Tailwind', p: 'The theme file gives Tailwind v4 the same names, so <code>bg-ink</code>, <code>text-muted</code> and <code>border-line</code> work. Keep the layer order, or Tailwind’s reset will strip the components.', lang: 'css', code: `@layer theme, base, vertex, components, utilities;
@import "tailwindcss";
@import "./vertex.tailwind.css";
@import "./vertex.css";`, after: `<p class="links"><a class="link-under" href="/vertex/vertex.tailwind.css" download>Download the theme</a><a class="link-under" href="/vertex/vertex.css" download>Download the components</a><a class="link-under" href="/vertex/tokens.json" download>Download the tokens as JSON</a></p>` },
      { h: 'Give it to an agent', p: 'Paste this into Claude, Cursor or ChatGPT before it designs anything for Mint.', lang: 'text', code: `Read ${BASE}/design.md before you design or build anything for Mint.
Use only the tokens and classes it lists. If something is missing,
use the nearest one and tell me what you needed.` },
      { h: 'Read any page as Markdown', p: 'Add <code>.md</code> to any address on this site to get the plain version, with the same code.', lang: 'text', code: `${BASE}/components/button.md
${BASE}/foundations/colors.md` },
      { h: 'What “new” means', p: 'Most components are taken from the new Mint site (mint-v3) and keep their class names, so moving code between the two takes little work. Pages marked New were added to fill gaps. They follow the same rules but are not on the Mint site yet.' },
    ] },

  { slug: 'principles', group: 'Start', title: 'Principles', lead: 'Five rules that decide most questions.',
    sections: [
      { h: 'Black and white, with one red', p: 'Red belongs to the logo and the live dot. Keeping it out of buttons, links and charts is what makes the mark easy to spot.' },
      { h: 'The model is the color', p: 'People come to look at 3D work. The interface stays gray so the work is the brightest thing on screen.' },
      { h: 'Say it in two lines', p: 'Headlines are a white statement and a muted second line. If it needs a third, cut it.' },
      { h: 'Hairlines before boxes', p: 'Separate things with a 1px line first. Reach for a fill or a shadow only when something floats.' },
      { h: 'Pixels mean Mint', p: 'Squares and dither come from the mark. Use them where Mint itself is at work: loading, empty screens and heroes. Keep them off everyday controls.' },
    ] },

  { slug: 'colors', group: 'Foundations', title: 'Colors', lead: 'Black and white, with one red.',
    sections: [
      { h: 'Surfaces', p: 'Seven near-blacks, each a small step up. A surface gets lighter as it gets closer to the person. Click any color to copy it.', raw: swatches(surf), after: colorTable(surf) },
      { h: 'Lines', p: 'Borders do the work shadows do elsewhere.', raw: swatches(lines), after: colorTable(lines) },
      { h: 'Text', p: 'Body text needs at least 4.5:1 against the page. Dim does not reach it.', raw: swatches(text), after: colorTable(text, true) },
      { h: 'Mint red', p: 'The logo tile and the live dot. Nothing else.', raw: swatches(['mint'], 'swatches-tall') , after: colorTable(['mint'], true) },
      { h: 'Error', p: 'A soft red for the message under a field. It never fills anything and never appears without words.', raw: swatches(['error']), after: colorTable(['error'], true) },
    ],
    dos: ['Pick by role. If it is a border, use a line token.', 'Use muted for anything people read.', 'Show state with an icon and words.'], donts: ['Use mint red for buttons, links or charts.', 'Add a new gray. There is already one close to it.', 'Design a light version. Mint is dark only.'] },

  { slug: 'typography', group: 'Foundations', title: 'Typography', lead: 'Geist for words, Geist Mono for facts.',
    sections: [
      { h: 'The two-line headline', p: 'Regular weight, tight tracking, white then muted. This is the most recognizable thing Mint does with type.', opts: { layout: 'pad' }, ex: `<h2 style="font-size:42px;line-height:1.15">Production-ready 3D,<br><span style="color:var(--color-muted)">made in your browser</span></h2>` },
      { h: 'Display', ...specs('Display') },
      { h: 'Text', ...specs('Text') },
      { h: 'Mono', p: 'For numbers, file facts and code. Capitals only at 11 and 12px.', ...specs('Mono', true) },
    ],
    dos: ['Use weight 400 everywhere and 600 on buttons.', 'Track headings at -0.04em and body at -0.01em.', 'Keep lines under 75 characters.'], donts: ['Bold a headline. Use white and muted for contrast.', 'Set sentences in Geist Mono.', 'Add a third typeface.'] },

  { slug: 'layout', group: 'Foundations', title: 'Layout', lead: 'One column of content on a 4px scale.',
    sections: [
      { h: 'Container', p: 'Content is at most 1280px wide. The gutter is 24px on phones and 48px from 768px up.', raw: `<div class="frame-demo" aria-hidden="true"><span>48</span><div>1280 content</div><span>48</span></div>`, lang: 'css', code: `.container {
  max-width: 1376px;
  margin-inline: auto;
  padding-inline: 24px;
}
@media (min-width: 768px) {
  .container { padding-inline: 48px; }
}` },
      { h: 'Spacing', p: 'These are the steps in use. Skip the in-between values.', raw: `<div class="space-list">${T.spacing.tokens.map((s) => `<div><code>--${s.name}</code><span class="mono">${s.value}</span><i style="width:${s.value}"></i></div>`).join('')}</div>`, md: mdTable(['Token', 'Value', 'Use'], T.spacing.tokens.map((s) => ['--' + s.name, s.value, s.usage])) },
      { h: 'Breakpoints', ...both(['Name', 'From', 'What changes'], [['Phone', '0', 'One column, 24px gutter, controls fill the width.'], ['Tablet', '768px', '48px gutter, section padding goes from 96 to 128px.'], ['Desktop', '1024px', 'Sidebar stays open, multi-column grids.']]) },
      { h: 'Fixed sizes', ...both(['Thing', 'Size'], [['Navigation bar', '72px'], ['Small control', '32px'], ['Chip', '34px'], ['Menu and sidebar item', '36px'], ['Button', '40px'], ['Input in a form', '44px'], ['Prompt field and its button', '48px']]) },
    ],
    dos: ['Divide sections with a full-width hairline.', 'Align everything left.'], donts: ['Center body copy.', 'Go below 44px between touch targets on phones.'] },

  { slug: 'materials', group: 'Foundations', title: 'Materials', lead: 'How surfaces sit, round and float.',
    sections: [
      { h: 'Levels', p: 'Most things sit flat on the page. Only menus, tooltips, toasts and dialogs float.', raw: `<div class="levels">
<div style="border:1px solid var(--color-line)"><b>Flat</b><p>Cards, tables, sections</p></div>
<div style="border:1px solid var(--color-line-strong);border-radius:12px;background:var(--color-panel)"><b>Panel</b><p>Dialogs, notes</p></div>
<div style="border:1px solid var(--color-line-strong);border-radius:8px;background:var(--color-raised);box-shadow:var(--shadow-popover)"><b>Popover</b><p>Menus, tooltips, toasts</p></div>
<div class="glass" style="border-radius:8px"><b>Glass</b><p>Cards over moving pixels</p></div></div>` },
      { h: 'Radius', p: 'Round shapes are for controls. Content stays square or close to it.', raw: `<div class="radii">${T.radius.tokens.map((r) => `<div><i style="border-radius:${r.value}"></i><code>--${r.name}</code><span class="mono">${r.value === '9999px' ? 'full' : r.value}</span></div>`).join('')}</div>`, ...{ md: mdTable(['Token', 'Value', 'Use'], T.radius.tokens.map((r) => ['--' + r.name, r.value, r.usage])) }, after: both(['Token', 'Use'], T.radius.tokens.map((r) => [code('--' + r.name), esc(({ 'radius-item': 'Menu and sidebar items, small icon buttons.', 'radius-media': 'Films, images and the terminal.', 'radius-field': 'Inputs, menus, tooltips and notes.', 'radius-dialog': 'Dialogs.', 'radius-composer': 'The composer only.', 'radius-pill': 'Buttons, chips, tabs and the prompt field.' })[r.name])])) },
      { h: 'Shadows', p: 'On near-black a shadow barely shows, so every floating thing also has a border.', ...both(['Token', 'Value', 'Use'], [['shadow-popover', 'Menus, tooltips and toasts.'], ['shadow-overlay', 'Glass cards.'], ['shadow-thumb', 'The segmented control thumb.'], ['shadow-mint-tile', 'The logo tile in a dialog. The only red shadow.']].map(([n, u]) => [code('--' + n), `<span class="mono">${T.shadow.tokens.find((s) => s.name === n).value}</span>`, u])) },
      { h: 'Media frame', p: 'Every film and image gets the same thin frame. Keep site imagery grayscale.', ex: `<div class="media" style="aspect-ratio:16/9">
  <canvas data-dither="wave" data-cell="4" style="width:100%;height:100%;image-rendering:pixelated" aria-hidden="true"></canvas>
</div>` },
    ],
    dos: ['Nest radii: an inner corner is smaller than the one around it.'], donts: ['Put a shadow on a card.', 'Use gradients as decoration.'] },

  { slug: 'motion', group: 'Foundations', title: 'Motion', lead: 'Quick to answer, slow to show off.',
    sections: [
      { h: 'Easing', p: 'Two curves. One for things that appear, one for things that travel.', raw: `<div class="curves" data-curves>
<div><span class="white">ease-out</span><p>Appear, open, settle</p><div class="track"><i style="--e:var(--ease-out)"></i></div></div>
<div><span class="white">ease-move</span><p>Slide, glide, drag in</p><div class="track"><i style="--e:var(--ease-move)"></i></div></div>
<button class="btn btn-secondary btn-sm" type="button" data-play>Play both</button></div>`, lang: 'css', code: T.motion.tokens.slice(0, 2).map((t) => `--${t.name}: ${t.value};`).join('\n') },
      { h: 'Duration', ...both(['Token', 'Value', 'Use'], T.motion.tokens.slice(2).map((t) => [code('--' + t.name), `<span class="mono">${t.value}</span>`, esc(t.usage)])) },
      { h: 'Dither reveal', p: 'On marketing pages, a film can dissolve in pixel by pixel. Add <code>data-dither-reveal</code> with a cell size. Needs <code>dither.js</code>.', lang: 'html', code: `<figure class="media" data-dither-reveal="8">
  <video src="chair.mp4" poster="chair.jpg" muted playsinline loop></video>
</figure>` },
      { h: 'Reduced motion', p: 'Every component and effect respects the system setting. Transitions become instant and pixel effects hold one still frame.' },
    ],
    dos: ['Animate the thing that changed, and only that.', 'Move opacity and transform. Leave size alone.'], donts: ['Fade sections in on scroll inside the product.', 'Loop anything next to text people are reading.'] },

  { slug: 'pixels', group: 'Foundations', title: 'Pixels', lead: 'The mark is made of squares, so the motion is too.',
    sections: [
      effect('Signal field', 'signal-field', 'A few soft patches of pixels drift through empty space, dense at one end and loose at the other. The cursor is one more patch that floats after the pointer, and a click sends out one ring. Use it behind a hero, with <code>data-quiet</code> pointing at the text on top.', `<div data-signal-field style="height:100%" aria-hidden="true"></div>`, 420),
      effect('Lens field', 'lens-field', 'A grid of squares swells under the cursor, and a click sends a wave through it. Use it behind a hero. Point <code>data-quiet</code> at the text on top and the squares behind it stay dim.', `<div data-lens-field style="height:100%" aria-hidden="true"></div>`, 420),
      effect('Mesh field', 'mesh-field', 'Pixels build a 3D mesh, turn it, then rebuild it as the next shape. The cursor pushes them apart and a click skips ahead. Use it once, at the top of a page.', `<div data-mesh-field style="height:100%" aria-hidden="true"></div>`, 420),
      effect('M field', 'm-field', 'Loose pixels find their place in the mark, and the cursor pulls them apart. Leave out <code>data-m-field-formed</code> and it starts scattered instead. Use it once, to open or close a page.', `<div data-m-field-host data-m-field-formed style="position:relative;height:100%">
  <div data-m-field style="position:absolute;inset:0" aria-hidden="true"></div>
</div>`, 380),
      effect('Pixel field', 'pixel-field', 'A grid that lights up under the cursor and fades behind it. Use it behind a hero or in a footer. Outside the brand kit, keep the accent gray.', `<div data-pixel-field data-accent="217,217,217" data-strength="0.8" style="height:100%" aria-hidden="true"></div>`),
      effect('Ring field', 'ring-field', 'Dashes gather in a ring around the cursor, and a click sends out a ripple. Use it where someone connects or signs in.', `<div data-ring-field data-spacing="16" style="height:100%" aria-hidden="true"></div>`),
      effect('Topology', 'topo-field', 'A rough mesh that cleans itself up where you point. Use it to explain clean topology.', `<div data-topo-host style="height:100%;display:grid;place-items:center">
  <canvas data-topo style="width:100%;height:100%" aria-hidden="true"></canvas>
</div>`),
      effect('Dither wave', 'dither', 'Slow light through an ordered dither. Use it as a quiet backdrop for a glass card.', `<canvas data-dither="wave" data-cell="3" style="width:100%;height:100%;image-rendering:pixelated" aria-hidden="true"></canvas>`),
      { h: 'Add one to a page', p: 'Each effect is a single file with no dependencies. It pauses off screen and holds still for people who ask for less motion.', lang: 'html', code: `<script src="${BASE}/vertex/effects/pixel-field.js" defer></script>

<div data-pixel-field data-accent="217,217,217"></div>`, after: both(['File', 'Attribute'], [['signal-field.js', code('data-signal-field')], ['lens-field.js', code('data-lens-field')], ['mesh-field.js', code('data-mesh-field')], ['m-field.js', code('data-m-field')], ['pixel-field.js', code('data-pixel-field')], ['ring-field.js', code('data-ring-field')], ['topo-field.js', code('data-topo')], ['dither.js', code('data-dither="wave"')], ['dot-icons.js', code('data-dot-icon="models"')]]) },
    ],
    dos: ['Use one effect per screen.', 'Keep text on solid ink, or dim the pixels behind it.'], donts: ['Use red pixels. The brand kit hero is the one exception.', 'Run an effect behind a form or a table.'] },

  { slug: 'icons', group: 'Foundations', title: 'Icons', lead: 'Thin lines for actions, pixels for products.',
    sections: [
      { h: 'Line icons', p: 'Drawn on a 16px box with a 1.5px stroke, in the color of the text around them. Click one to copy its SVG.', raw: iconGrid(liveIcons), md: 'Names: ' + Object.keys(liveIcons).join(', ') },
      { h: 'Added in Vertex', p: 'Drawn to match, for actions the live site does not have yet.', raw: iconGrid(newIcons), md: 'Names: ' + Object.keys(newIcons).join(', ') },
      { h: 'Pixel icons', p: 'For the five things Mint makes. Show them at 120px or wider so the squares stay visible. Needs <code>dot-icons.js</code>.', raw: `<div class="dot-grid">${[['models', '3D models'], ['packs', 'Asset packs'], ['worlds', 'Worlds'], ['materials', 'Materials'], ['media', 'Image, audio, video']].map(([n, t]) => `<div class="kind-card"><div data-dot-icon="${n}" aria-hidden="true"></div><span class="white">${t}</span><code>${n}</code></div>`).join('')}</div>`, lang: 'html', code: `<div data-dot-icon="models" style="width: 200px" aria-hidden="true"></div>` },
    ],
    dos: ['Pair an icon with a word wherever there is room.'], donts: ['Fill a line icon or change its stroke.', 'Use a pixel icon in a button.'] },

  { slug: 'logo', group: 'Brand', title: 'Logo', lead: 'The red mark and the pixel wordmark, together.',
    sections: [
      { h: 'Logo', raw: `<div class="logo-grid">${logo('mint-logo-white', 'Logo on dark', 'The default.', '#090909')}${logo('mint-logo-black', 'Logo on light', 'For light backgrounds and print.', '#f6f6f6')}</div>`, after: `<p class="links"><a class="btn btn-secondary" href="/brand/Mint-brand-kit.zip" download>${i('download')}Download the brand kit</a></p>`, md: `Files: ${BASE}/brand/mint-logo-white.svg (on dark), ${BASE}/brand/mint-logo-black.svg (on light). All files: ${BASE}/brand/Mint-brand-kit.zip` },
      { h: 'Mark and wordmark', p: 'Use them apart when space is tight.', raw: `<div class="logo-grid logo-grid-3">${logo('mint-mark', 'Mark', 'App icon, avatar, favicon.', '#090909')}${logo('mint-mark-white', 'Mark, white', 'One color on dark.', '#090909')}${logo('mint-mark-black', 'Mark, black', 'When red isn’t allowed.', '#f6f6f6')}${logo('mint-wordmark-white', 'Wordmark, white', 'On dark.', '#090909')}${logo('mint-wordmark-black', 'Wordmark, black', 'On light.', '#f6f6f6')}${logo('mint-m-white', 'Glyph', 'The “m” alone, for very small spaces.', '#090909')}</div>` },
      { h: 'Clear space and size', p: 'Keep everything outside the dashed line. The gap is the corner radius of the mark.', raw: `<div class="clear"><div><img src="/brand/mint-logo-white.svg" alt="Mint logo with its clear space marked" width="320" height="112"></div></div>`, after: both(['Rule', 'Value'], [['Clear space', 'The corner radius of the mark, on every side'], ['Smallest logo', '72px wide'], ['Smallest mark', '16px'], ['Corner radius', '6/28 of the side']]) },
    ],
    dos: ['Keep the mark red with a white “m”.', 'Use the white wordmark on dark and the black one on light.'], donts: ['Recolor, outline or add gradients to the mark.', 'Stretch, rotate or redraw the wordmark.', 'Set the logo on a busy photo without a solid backing.'] },

  { slug: 'voice', group: 'Brand', title: 'Voice', lead: 'Plain, confident and concrete.',
    sections: [
      { h: 'The name', ...both(['Write', 'Not'], [['Mint', 'MINT or mint'], ['mint.gg', 'Mint.gg'], ['Credits', 'credits']]) },
      { h: 'Say the number', p: 'A figure is more convincing than an adjective.', ...both(['Write', 'Not'], [['A build takes about 5 minutes', 'Lightning-fast builds'], ['5,000 free Credits', 'Generous free tier'], ['Free library of more than 9,000 models', 'Massive library']]) },
      { h: 'Interface copy', p: 'Sentence case, no exclamation marks, no emoji.', ...both(['Where', 'Write', 'Not'], [['Button', 'Build free', 'Get started now!'], ['Error', 'Add the part after the @, like mint.gg.', 'Invalid email'], ['Empty', 'Models you create will appear here.', 'Oops, nothing to see'], ['Done', 'Model deleted', 'Success!']]) },
      { h: 'About Mint', p: 'For articles and listings.', lang: 'text', code: `Mint turns text and photos into production-ready 3D models, with clean topology, true scale and named parts, ready for Blender, Unity, Unreal and 3D printing. Build in the browser, or from Claude and ChatGPT through Mint’s MCP server. Mint also offers a free library of more than 9,000 CC0 3D models.`, wrap: true },
    ] },

  { slug: 'film', group: 'Brand', title: 'Film', lead: 'Three short films, cut to the beat.',
    sections: [
      { h: 'Vertex', p: 'The design system in 18 seconds: drifting tiles, the site up close, and a run of quick cuts with the mark in the center. Red opens and closes it, so it loops without a jump. It starts muted. Turn the sound on to watch it from the top.', raw: `<div class="film" data-film>
<video src="/brand/film/vertex-demo-web.mp4" poster="/brand/film/vertex-demo-poster.jpg" width="1920" height="1080" muted loop playsinline preload="metadata" aria-label="Vertex film: a white m on red, then the word Vertex with tiles drifting past, close shots of this site, quick cuts around the Mint mark, and the white m on red again"></video>
<div class="film-bar"><button class="btn btn-secondary btn-icon btn-sm" type="button" data-film-play aria-label="Play">${i('play')}${i('pause')}</button><label class="film-seek"><span class="sr-only">Position in the film</span><input type="range" min="0" max="1000" value="0" step="1"><span class="dash-meter" aria-hidden="true"></span></label><span class="mono" data-film-time>0.0 / 18.3</span><button class="btn btn-secondary btn-sm" type="button" data-film-sound aria-label="Sound" aria-pressed="false">${i('muted')}${i('sound')}<span>Sound</span></button></div>
</div>`, md: `Film: ${BASE}/brand/film/vertex-demo.mp4` },
      { h: 'Match cut', p: 'Quick scenes from Mint’s world, cut so the mark never leaves the center. It starts muted. Turn the sound on to watch it from the top.', raw: `<div class="film" data-film>
<video src="/brand/film/mint-match-cut-web.mp4" poster="/brand/film/poster.jpg" width="1920" height="1080" muted loop playsinline preload="metadata" aria-label="Brand film: the Mint mark stays in the center while scenes change around it, then turns red and becomes the logo"></video>
<div class="film-bar"><button class="btn btn-secondary btn-icon btn-sm" type="button" data-film-play aria-label="Play">${i('play')}${i('pause')}</button><label class="film-seek"><span class="sr-only">Position in the film</span><input type="range" min="0" max="1000" value="0" step="1"><span class="dash-meter" aria-hidden="true"></span></label><span class="mono" data-film-time>0.0 / 7.6</span><button class="btn btn-secondary btn-sm" type="button" data-film-sound aria-label="Sound" aria-pressed="false">${i('muted')}${i('sound')}<span>Sound</span></button></div>
</div>`, md: `Film: ${BASE}/brand/film/mint-match-cut.mp4` },
      { h: 'What match cut shows', p: 'The mark adapts to each scene, white on dark and black on light, as a tile, a button, an app icon or a prompt. Color arrives once, at the very end, when the tile turns red and the wordmark types itself out.' },
      { h: 'Launch', p: 'From a prompt to a finished model in 13 seconds: type it, send it, and watch a drone come apart into its 548 parts. It starts muted. Turn the sound on to watch it from the top.', raw: `<div class="film" data-film>
<video src="/brand/film/mint-launch-web.mp4" poster="/brand/film/mint-launch-poster.jpg" width="1920" height="1080" muted loop playsinline preload="metadata" aria-label="Mint launch film: a prompt for a high quality 3D model is typed and sent, finished models appear, a drone separates into its parts, then the words Render for free all week and a white m on red"></video>
<div class="film-bar"><button class="btn btn-secondary btn-icon btn-sm" type="button" data-film-play aria-label="Play">${i('play')}${i('pause')}</button><label class="film-seek"><span class="sr-only">Position in the film</span><input type="range" min="0" max="1000" value="0" step="1"><span class="dash-meter" aria-hidden="true"></span></label><span class="mono" data-film-time>0.0 / 13.0</span><button class="btn btn-secondary btn-sm" type="button" data-film-sound aria-label="Sound" aria-pressed="false">${i('muted')}${i('sound')}<span>Sound</span></button></div>
</div>`, md: `Film: ${BASE}/brand/film/mint-launch.mp4` },
      { h: 'Files', ...both(['Detail', 'Vertex', 'Match cut', 'Launch'], [['Length', '18.3 seconds', '7.6 seconds', '13 seconds'], ['Size', '1920 × 1080', '1920 × 1080', '1920 × 1080'], ['Frames', '60 a second', '60 a second', '60 a second'], ['Sound', 'Yes', 'Yes', 'Yes'], ['Format', 'MP4, 15.6 MB', 'MP4, 3.6 MB', 'MP4, 11.7 MB']]), after: `<p class="links"><a class="btn btn-primary" href="/brand/film/vertex-demo.mp4" download>${i('download')}Download Vertex</a><a class="btn btn-secondary" href="/brand/film/mint-match-cut.mp4" download>${i('download')}Download match cut</a><a class="btn btn-secondary" href="/brand/film/mint-launch.mp4" download>${i('download')}Download launch</a><a class="btn btn-secondary" href="/brand/film/end-frame.jpg" download="mint-end-frame.jpg">${i('download')}Match cut, last frame</a></p>` },
      { h: 'Put it on a page', p: 'These versions are lighter and start playing while they load. Match cut is 2.2 MB. For Vertex, 4.5 MB, use <code>vertex-demo-web.mp4</code> and <code>vertex-demo-poster.jpg</code>. For Launch, 2.9 MB, use <code>mint-launch-web.mp4</code> and <code>mint-launch-poster.jpg</code>.', lang: 'html', code: `<video src="${BASE}/brand/film/mint-match-cut-web.mp4"
  poster="${BASE}/brand/film/poster.jpg"
  autoplay muted loop playsinline></video>` },
    ],
    dos: ['Start it muted and let people turn the sound on.', 'Let it finish on red.'], donts: ['Crop it. The mark has to stay in the center.', 'Put text or another logo on top.'] },
  ];
}
