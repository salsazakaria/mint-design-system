// Local preview of site/, with the same clean addresses Netlify uses. Run: node scripts/serve.mjs
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
const types = { html: 'text/html', css: 'text/css', js: 'text/javascript', json: 'application/json', svg: 'image/svg+xml', png: 'image/png', md: 'text/markdown', txt: 'text/plain', woff2: 'font/woff2', mp4: 'video/mp4', jpg: 'image/jpeg', zip: 'application/zip', xml: 'application/xml' };
const root = path.resolve('site');
http.createServer((q, r) => {
  let p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  let f = path.join(root, p);
  if (!path.extname(f)) f += '.html';
  const ok = f.startsWith(root) && fs.existsSync(f);
  if (!ok) f = path.join(root, '404.html');
  r.writeHead(ok ? 200 : 404, { 'content-type': `${types[path.extname(f).slice(1)] ?? 'application/octet-stream'}; charset=utf-8` });
  fs.createReadStream(f).pipe(r);
}).listen(process.env.PORT || 4173, () => console.log('http://localhost:' + (process.env.PORT || 4173)));
