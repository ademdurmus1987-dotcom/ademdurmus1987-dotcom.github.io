// node render.cjs --w 1920 --h 1080 --k 4 --out frames --from 0 --to 92 [--times 1,2,3] [--workers 2]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const a = {}; process.argv.slice(2).forEach((x, i, l) => { if (x.startsWith('--')) a[x.slice(2)] = l[i + 1]; });
const W = +(a.w || 1920), H = +(a.h || 1080), K = +(a.k || 4), out = a.out || 'frames', N = +(a.workers || 1), FPS = 30; fs.mkdirSync(out, { recursive: true });
const mime = { '.js': 'text/javascript', '.html': 'text/html', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const u = new URL(q.url, 'http://x'); if (q.method === 'POST') { const f = path.join(out, path.basename(u.pathname)); const s = fs.createWriteStream(f + '.tmp'); q.pipe(s); s.on('finish', () => { fs.renameSync(f + '.tmp', f); r.end(); }); return; }
  const f = path.join(__dirname, path.normalize(u.pathname)); fs.readFile(f, (e, d) => { if (e) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', mime[path.extname(f)] || 'application/octet-stream'); r.end(d); }); });
srv.listen(0, async () => {
  const port = srv.address().port; let jobs = a.times ? a.times.split(',').map(t => [+t, `t${(+t).toFixed(2).padStart(5, '0')}.jpg`]) : []; if (!a.times) for (let f = Math.round((+a.from || 0) * FPS); f < Math.round((+a.to || 92) * FPS); f++) jobs.push([f / FPS, `f${String(f).padStart(5, '0')}.jpg`]);
  if (a.step) jobs = jobs.filter((_, i) => i % +a.step === 0);
  if (!a.times) jobs = jobs.filter(j => !fs.existsSync(path.join(out, j[1]))); const T0 = Date.now(); let done = 0; const tot = jobs.length;
  await Promise.all([...Array(N)].map(async () => { const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage({ viewport: { width: 800, height: 450 } });
    p.on('console', m => { const s = m.text(); if (!/GPU stall|GroupMarker/.test(s)) console.log('·', s.slice(0, 1500)); }); p.on('pageerror', e => console.log('ERR', e.message)); await p.goto(`http://localhost:${port}/index.html?w=${W}&h=${H}&k=${K}`); await p.waitForFunction('window.READY', null, { timeout: 60000 });
    while (jobs.length) { const [t, n] = jobs.shift(); const s = Date.now(); await p.evaluate(([t, u]) => window.shoot(t, u), [t, '/' + n]); done++; if (a.times || done % 50 === 0) console.log(n, Date.now() - s + 'ms', `${done}/${tot}`, ((Date.now() - T0) / done / 1000).toFixed(2) + 's/f'); } await b.close(); }));
  srv.close(); });
