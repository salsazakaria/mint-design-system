// Builds the Vertex docs into site/. Node only, no packages. Run: node build.mjs
import fs from 'node:fs';
import path from 'node:path';
import components from './content/components.mjs';
import foundations from './content/foundations.mjs';
import { i } from './content/icons.mjs';
import social from './scripts/social.mjs';

const OUT = 'site';
const BASE = (process.env.SITE_URL || 'https://mint-design-system.netlify.app').replace(/\/$/, '');
const REPO = 'https://github.com/salsazakaria/mint-design-system';
const T = JSON.parse(fs.readFileSync('tokens/tokens.json', 'utf8'));
const V = Date.now().toString(36);
const write = (f, s) => { const p = path.join(OUT, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const strip = (s) => String(s).replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&quot;/g, '"');
const id = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

fs.rmSync(OUT, { recursive: true, force: true });

/* ---------- tokens ---------- */
const site = T.color.tokens.filter((t) => !/^(slide-|midnight|cloud|ghost)/.test(t.name));
const v = (list, prefix = '') => list.map((t) => `  --${prefix}${t.name}: ${t.value};`).join('\n');
const fontVars = '  --font-sans: "Geist Variable", "Geist", ui-sans-serif, system-ui, sans-serif;\n  --font-mono: "Geist Mono Variable", "Geist Mono", ui-monospace, SFMono-Regular, Menlo, monospace;';
const face = (fam, file, range) => `@font-face { font-family: "${fam}"; font-weight: 100 900; font-display: swap; src: url("fonts/${file}") format("woff2"); unicode-range: ${range}; }`;
const LATIN = 'U+20-7E, U+A0-AC, U+AE-FF, U+131, U+152-153, U+2BC, U+2C6, U+2DA, U+2DC, U+2013-2014, U+2018-201A, U+201C-201E, U+2022, U+2026, U+2032-2033, U+2039-203A, U+2044, U+20AC, U+2122, U+2191, U+2193, U+2212';
const EXT = 'U+100-113, U+116-12B, U+12E-130, U+134-137, U+139-148, U+14A-14D, U+150-151, U+154-17E, U+18F, U+192, U+1CD-1CE, U+1E4-1E9, U+218-21B, U+237, U+259, U+1E20-1E21, U+1E80-1E85, U+1E9E, U+1EF2-1EF9, U+20BD';
const head = '/* Generated from tokens/tokens.json by build.mjs. Edit that file, not this one. */\n';
write('vertex/tokens.css', `${head}${face('Geist Variable', 'geist-latin-wght-normal.woff2', LATIN)}
${face('Geist Variable', 'geist-latin-ext-wght-normal.woff2', EXT)}
${face('Geist Mono Variable', 'geist-mono-latin-wght-normal.woff2', LATIN)}
${face('Geist Mono Variable', 'geist-mono-symbols2-wght-normal.woff2', 'U+2500-259F')}

:root {
${fontVars}

${v(site, 'color-')}

${v(T.radius.tokens)}

${v(T.shadow.tokens)}

${v(T.spacing.tokens)}

${v(T.motion.tokens)}
}
`);
write('vertex/vertex.tailwind.css', `${head}@theme {
${fontVars}

${v(site, 'color-')}

  --radius-media: 7.6px;
  --radius-pill: 9999px;

${v(T.shadow.tokens)}

  --ease-out: ${T.motion.tokens[0].value};
  --ease-move: ${T.motion.tokens[1].value};
}

/* Read by vertex.css. Kept out of @theme so Tailwind's own rounded-* sizes stay as they are. */
@layer vertex {
  :root {
${v([...T.radius.tokens, ...T.spacing.tokens, ...T.motion.tokens.slice(2)]).replace(/^/gm, '  ')}
  }
}
`);
for (const f of ['vertex.css', 'vertex.js']) fs.copyFileSync(`src/${f}`, `${OUT}/vertex/${f}`);
fs.copyFileSync('tokens/tokens.json', `${OUT}/vertex/tokens.json`);
fs.cpSync('src/fonts', `${OUT}/vertex/fonts`, { recursive: true });
fs.cpSync('src/effects', `${OUT}/vertex/effects`, { recursive: true });
fs.cpSync('src/brand', `${OUT}/brand`, { recursive: true });
fs.cpSync('docs', `${OUT}/docs`, { recursive: true });

/* ---------- pages ---------- */
const dir = { Start: 'start', Foundations: 'foundations', Brand: 'brand', Components: 'components' };
const pages = [
  ...foundations(T, { BASE }),
  ...components.map((c) => ({ ...c, group: 'Components' })),
].map((p) => ({ ...p, url: `/${dir[p.group]}/${p.slug}` }));

/* Grayscale highlighter: tags white, attribute names muted, values light. */
function highlight(src, lang) {
  if (lang === 'text') return esc(src);
  if (lang !== 'html') return esc(src).replace(/(&quot;.*?&quot;|'[^'\n]*')/g, '<b>$1</b>').replace(/(--[\w-]+)/g, '<em>$1</em>');
  return src.split(/(<[^>]+>)/).map((t) => {
    if (!t.startsWith('<')) return esc(t);
    const m = t.match(/^(<\/?)([\w-]+)([\s\S]*?)(\/?>)$/);
    if (!m) return esc(t);
    return `${esc(m[1])}<em>${m[2]}</em>${esc(m[3]).replace(/([\w-]+)=(&quot;.*?&quot;)/gs, '$1=<b>$2</b>')}${esc(m[4])}`;
  }).join('');
}
/* The code people copy: icons are shortened to one line, nothing else changes. */
const codeBlock = (src, lang = 'html', wrap) => `<div class="code"><button class="code-copy" type="button" data-copy-code aria-label="Copy code">${i('copy')}</button><pre tabindex="0"${wrap ? ' class="is-wrap"' : ''}><code>${highlight(src, lang)}</code></pre></div>`;
let n = 0;
function example(ex, opts = {}) {
  const k = `code-${++n}`;
  const cls = `demo demo-${opts.layout ?? 'block'}${opts.tall ? ' demo-tall' : ''}${opts.tip ? ' demo-tip' : ''}`;
  return `<div class="example"><div class="${cls}"${opts.height ? ` style="height:${opts.height}px"` : ''}>${ex}</div><button class="example-toggle" type="button" aria-expanded="false" aria-controls="${k}">${i('chevron-right')}<span>Show code</span></button><div id="${k}" hidden>${codeBlock(ex)}</div></div>`;
}
const part = (a, key) => (typeof a === 'string' ? (key === 'raw' ? a : '') : a?.[key] ?? '');

const section = (s) => `<section class="sec" id="${id(s.h)}"><h2><a href="#${id(s.h)}">${s.h}</a></h2>${s.p ? `<p class="sec-p">${s.p}</p>` : ''}${s.raw ? `<div class="sec-raw">${s.raw}</div>` : ''}${s.ex ? example(s.ex, s.opts) : ''}${s.code ? codeBlock(s.code, s.lang, s.wrap) : ''}${s.after ? `<div class="sec-raw">${part(s.after, 'raw')}</div>` : ''}</section>`;
const practices = (p) => (p.dos ? `<section class="sec" id="best-practices"><h2><a href="#best-practices">Best practices</a></h2><div class="rules"><div><h3>Do</h3><ul>${p.dos.map((d) => `<li>${i('check')}<span>${d}</span></li>`).join('')}</ul></div><div><h3>Don’t</h3><ul class="is-dont">${p.donts.map((d) => `<li>${i('close')}<span>${d}</span></li>`).join('')}</ul></div></div></section>` : '');
const liveLine = (p) => (p.group !== 'Components' ? '' : p.isNew
  ? '<p class="status"><span class="price-tag price-tag-solid">New</span><span>Not on the new Mint site yet.</span></p>'
  : `<p class="status"><span>${p.liveNote ?? `From the new Mint site, as ${p.live.split(', ').map((c) => `<code>${c}</code>`).join(' and ')}.`}</span></p>`);

const groups = Object.keys(dir).map((g) => [g, pages.filter((p) => p.group === g)]);
const sidebar = (cur) => `<nav class="side" id="side" aria-label="Design system"><div class="side-in"><ul><li><a class="dash-nav-item" href="/"${cur === '/' ? ' aria-current="page"' : ''}>Introduction</a></li>${groups[0][1].map((p) => item(p, cur)).join('')}</ul>${groups.slice(1).map(([g, ps]) => `<h2>${g}</h2><ul>${ps.map((p) => item(p, cur)).join('')}</ul>`).join('')}</div></nav>`;
const item = (p, cur) => `<li><a class="dash-nav-item" href="${p.url}"${cur === p.url ? ' aria-current="page"' : ''}>${p.title}</a></li>`;

const MARK = fs.readFileSync('src/brand/mint-mark.svg', 'utf8').replace(/width="\d+" height="\d+"/, 'width="28" height="28" aria-hidden="true"');
const searchIndex = pages.flatMap((p) => [{ t: p.title, g: p.group, u: p.url, d: p.lead }, ...p.sections.map((s) => ({ t: s.h, g: p.title, u: `${p.url}#${id(s.h)}`, s: 1 }))]);

function shell({ title, desc, url, body, toc = '' }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#090909">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${BASE}${url}">
<meta property="og:image" content="${BASE}/brand/social.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="The Mint mark in the middle of a rotation dial turned to 133 degrees">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="${BASE}${url}">
${url !== '/' && url !== '/404' ? `<link rel="alternate" type="text/markdown" href="${url}.md">\n` : ''}<link rel="icon" href="/brand/mint-mark-white.svg" type="image/svg+xml">
<link rel="preload" href="/vertex/fonts/geist-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/vertex/tokens.css?v=${V}">
<link rel="stylesheet" href="/vertex/vertex.css?v=${V}">
<link rel="stylesheet" href="/docs/docs.css?v=${V}">
<script src="/vertex/vertex.js?v=${V}" defer></script>
${[['dither', 'data-dither'], ['dot-icons', 'data-dot-icon'], ['m-field', 'data-m-field'], ['mesh-field', 'data-mesh-field'], ['lens-field', 'data-lens-field'], ['signal-field', 'data-signal-field'], ['pixel-field', 'data-pixel-field'], ['ring-field', 'data-ring-field'], ['topo-field', 'data-topo']].filter(([, a]) => new RegExp(`<[^>]+ ${a}[= >]`).test(body)).map(([f]) => `<script src="/vertex/effects/${f}.js?v=${V}" defer></script>`).join('\n')}
<script src="/docs/docs.js?v=${V}" defer></script>
${/data-tile-/.test(body) ? `<script src="/docs/tiles.js?v=${V}" defer></script>\n` : ''}</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="top">
<button class="top-menu" type="button" aria-label="Open navigation" aria-expanded="false" aria-controls="side">${i('menu')}</button>
<a class="top-logo" href="/">${MARK}<span>Vertex <i>design system</i></span></a>
<button class="top-search" type="button" data-search aria-label="Search">${i('search')}<span>Search</span><kbd>Ctrl K</kbd></button>
<div class="top-links"><a href="/design.md">design.md</a><a class="btn btn-secondary btn-sm" href="${REPO}"><svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M6.766 11.328c-2.063-.25-3.516-1.734-3.516-3.656 0-.781.281-1.625.75-2.188-.203-.515-.172-1.609.063-2.062.625-.078 1.468.25 1.968.703.594-.187 1.219-.281 1.985-.281.765 0 1.39.094 1.953.265.484-.437 1.344-.765 1.969-.687.218.422.25 1.515.046 2.047.5.593.766 1.39.766 2.203 0 1.922-1.453 3.375-3.547 3.64.531.344.89 1.094.89 1.954v1.625c0 .468.391.734.86.547C13.781 14.359 16 11.53 16 8.03 16 3.61 12.406 0 7.984 0 3.563 0 0 3.61 0 8.031a7.88 7.88 0 0 0 5.172 7.422c.422.156.828-.125.828-.547v-1.25c-.219.094-.5.156-.75.156-1.031 0-1.64-.562-2.078-1.609-.172-.422-.36-.672-.719-.719-.187-.015-.25-.093-.25-.187 0-.188.313-.328.625-.328.453 0 .844.281 1.25.86.313.452.64.655 1.031.655s.641-.14 1-.5c.266-.265.47-.5.657-.656"/></svg>GitHub</a></div>
</header>
<div class="wrap">
${sidebar(url)}
<main id="main" tabindex="-1">${body}</main>
${toc}
</div>
<dialog class="search" aria-label="Search">
<div class="search-box">${i('search')}<input type="text" role="combobox" aria-expanded="true" aria-controls="search-list" aria-autocomplete="list" aria-label="Search Vertex" placeholder="Search components, colors, rules" autocomplete="off" spellcheck="false"></div>
<ul id="search-list" role="listbox" aria-label="Results"></ul>
<p class="search-none" hidden>Nothing found. Try “button” or “red”.</p>
</dialog>
</body>
</html>
`;
}

pages.forEach((p, k) => {
  const secs = [...p.sections.map((s) => s.h), ...(p.dos ? ['Best practices'] : [])];
  const prev = pages[k - 1], next = pages[k + 1];
  const body = `<header class="head"><h1>${p.title}<br><span>${p.lead}</span></h1>${liveLine(p)}<div class="head-tools"><button type="button" class="link-under" data-copy-md="${p.url}.md">Copy as Markdown</button></div></header>
${p.sections.map(section).join('\n')}
${practices(p)}
<nav class="pager" aria-label="More pages">${prev ? `<a href="${prev.url}"><span>Previous</span>${prev.title}</a>` : '<i></i>'}${next ? `<a href="${next.url}"><span>Next</span>${next.title}</a>` : ''}</nav>`;
  const toc = `<aside class="toc"><nav aria-label="On this page"><h2>On this page</h2><ul>${secs.map((s) => `<li><a href="#${id(s)}">${s}</a></li>`).join('')}</ul></nav></aside>`;
  write(`${p.url.slice(1)}.html`, shell({ title: `${p.title} | Vertex, Mint’s design system`, desc: p.lead, url: p.url, body, toc }));
  write(`${p.url.slice(1)}.md`, markdown(p));
});

function prose(s) { return strip(String(s).replace(/<code>(.*?)<\/code>/g, '`$1`').replace(/<strong>(.*?)<\/strong>/g, '**$1**')); }
function markdown(p, lvl = 1) {
  const H = '#'.repeat(lvl);
  const out = [`${H} ${p.title}`, p.lead];
  if (p.group === 'Components') out.push(p.isNew ? 'Status: new in Vertex, not on the new Mint site yet.' : `Status: taken from the new Mint site, mint-v3 (${p.live}).`);
  for (const s of p.sections) {
    out.push(`${H}# ${s.h}`);
    if (s.p) out.push(prose(s.p));
    if (s.md) out.push(s.md);
    if (s.ex) out.push('```html\n' + s.ex + '\n```');
    if (s.code) out.push('```' + (s.lang ?? 'html') + '\n' + s.code + '\n```');
    if (part(s.after, 'md')) out.push(part(s.after, 'md'));
  }
  if (p.dos) out.push(`${H}# Best practices`, p.dos.map((d) => `- Do: ${d}`).join('\n') + '\n' + p.donts.map((d) => `- Don't: ${d}`).join('\n'));
  return out.join('\n\n') + '\n';
}

/* ---------- design.md: everything an agent needs in one file ---------- */
write('design.md', `# Vertex: Mint's design system

For any agent or person designing for Mint (mint.gg). Use only the tokens and classes below. If something is missing, use the nearest one and say what you needed.

## Rules that never bend

1. Dark only. The page is \`ink\` #090909 and the interface is black and white.
2. Mint red #f2412e is for the logo tile and the live dot. Never buttons, links, text, borders, charts or effects.
3. Geist at weight 400. Buttons are 600. Geist Mono is for numbers, file facts and code.
4. Headlines have two lines: white, then \`muted\`. Headings track at -0.04em, body at -0.01em.
5. Controls are pills. Structure is 1px hairlines, not boxes or shadows.
6. Text people must read is \`muted\` #858585 or lighter. \`dim\` #5c5c5c is for disabled text and decoration.
7. Every animation has a still version for reduced motion.

Load \`${BASE}/vertex/tokens.css\`, \`${BASE}/vertex/vertex.css\` and \`${BASE}/vertex/vertex.js\`.

${pages.filter((p) => p.slug !== 'get-started').map((p) => markdown(p, 2)).join('\n')}`);
write('llms.txt', `# Vertex\n\n> Mint's design system. Everything in one file: ${BASE}/design.md\n\n${groups.map(([g, ps]) => `## ${g}\n\n${ps.map((p) => `- [${p.title}](${BASE}${p.url}.md): ${p.lead}`).join('\n')}`).join('\n\n')}\n`);
write('docs/search.json', JSON.stringify(searchIndex));

write('docs/social.html', social(fs.readFileSync('src/brand/mint-mark-black.svg', 'utf8').replace('#090909', '#000000')));

/* ---------- introduction ---------- */
const f = (slug) => pages.find((p) => p.slug === slug);
const C = Object.fromEntries(T.color.tokens.map((t) => [t.name, t.value]));
const TIPS = [['search', 'Search models'], ['compare', 'Compare versions'], ['cube', 'Turn the model'], ['copy', 'Copy link'], ['share', 'Share model'], ['download', 'Download GLB'], ['image', 'Save a picture'], ['edit', 'Rename'], ['trash', 'Delete']];
const tipTile = `<div class="sp-tips" data-tile-tips><div class="sp-tips-row">${TIPS.map(([n, t]) => `<span class="btn btn-secondary btn-icon" data-tip="${t}">${i(n)}</span>`).join('')}</div></div>`;
const specimen = {
  colors: `<div class="sp-colors">${['ink', 'raised', 'line', 'line-hover', 'dim', 'muted', 'light', 'white', 'mint'].map((c) => `<i style="background:${C[c]}"></i>`).join('')}</div>`,
  typography: '<div class="sp-type" data-tile-type><b>Aa</b><span>Aa</span></div>',
  layout: '<div class="sp-layout"><i></i><i></i><i></i><i></i><i></i></div>',
  materials: '<div class="sp-pixel" data-tile-materials></div>',
  motion: '<div class="sp-pixel" data-tile-motion></div>',
  pixels: '<div data-mesh-field class="sp-mesh"></div>',
  icons: `<div class="sp-icons">${['cube', 'compass', 'download', 'image', 'code', 'share', 'lock', 'search'].map(i).join('')}</div>`,
  logo: '<img class="sp-logo" src="/brand/mint-mark.svg" alt="" width="72" height="72">',
  film: '<video class="sp-film" src="/brand/film/mint-match-cut-web.mp4" poster="/brand/film/poster.jpg" muted loop playsinline preload="none" tabindex="-1"></video>',
  voice: '<p class="sp-voice">Build free<s>Get started now!</s></p>',
};
const tile = (p, inner, layout = '') => `<li class="tile corner-card${p.slug === 'film' ? ' tile-film' : ''}"><div class="tile-stage ${layout}" inert aria-hidden="true">${inner}</div><a href="${p.url}"><span class="white">${p.title}</span><span>${p.lead}</span></a></li>`;
const home = `<section class="hero">
<div class="hero-field" data-signal-field data-quiet=".hero-copy" aria-hidden="true"></div>
<div class="hero-copy"><p class="eyebrow">Design system for agents</p><h1>Vertex<br><span>Mint’s design system</span></h1>
<p>The colors, type, pixels and components behind mint.gg, ready to copy into a page or hand to an agent.</p>
<div class="hero-cta"><a class="btn btn-primary" href="/start/get-started">Get started</a><a class="btn btn-secondary" href="#components">Browse components</a></div></div>
<a class="hero-link" href="https://mint-v3.netlify.app/" target="_blank" rel="noopener">See the new Mint site${i('arrow-right')}</a>
</section>
<section class="sheet" id="foundations"><h2>Foundations<br><span>What everything is made of</span></h2><ul class="tiles">${[...groups[1][1], ...groups[2][1]].map((p) => tile(p, specimen[p.slug])).join('')}</ul></section>
<section class="sheet" id="components"><h2>Components<br><span>${components.length} parts, ${components.filter((c) => c.live).length} taken from the new Mint site</span></h2><ul class="tiles">${components.map((c) => tile(f(c.slug), c.slug === 'tooltip' ? tipTile : c.tile, c.tileLayout === 'stack' ? 'is-stack' : '')).join('')}</ul></section>
<section class="sheet sheet-end"><h2>Made for agents<br><span>Every page has a Markdown twin</span></h2><p>Point Claude, Cursor or ChatGPT at one file and it will design with the same rules you do.</p>${codeBlock(`Read ${BASE}/design.md before you design or build anything for Mint.`, 'text', true)}</section>`;
write('index.html', shell({ title: 'Vertex, Mint’s design system', desc: 'The colors, type, pixels and components behind mint.gg.', url: '/', body: home }));
write('404.html', shell({ title: 'Page not found | Vertex', desc: 'This page does not exist.', url: '/404', body: '<header class="head"><h1>Page not found<br><span>It may have been renamed.</span></h1><p class="links"><a class="btn btn-primary" href="/">Go to the introduction</a></p></header>' }));
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['/', ...pages.map((p) => p.url)].map((u) => `<url><loc>${BASE}${u}</loc></url>`).join('')}</urlset>\n`);
console.log(`Built ${pages.length + 1} pages into ${OUT}/`);
