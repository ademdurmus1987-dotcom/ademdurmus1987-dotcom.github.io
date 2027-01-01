// Uygulama simgesi: dosyalar yerinde mi, boyu yazdığı gibi mi, sürümü güncel mi, yuvarlak kesimde kulak ve kitap içeride mi?   node tools/test/simge.cjs
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), { svg, CIK } = require('../simge/yap.cjs'), R = path.join(__dirname, '../../'); let bad = 0;
const de = (t, v, x = '') => { if (!v) bad++; console.log(v ? 'TAMAM' : 'SORUN', t, x); }, oku = f => fs.readFileSync(R + f), boy = f => { const b = oku(f); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
const M = JSON.parse(oku('manifest.webmanifest')), ix = String(oku('index.html')), L = [...M.icons.map(i => [i.src, i.sizes]), ...[...ix.matchAll(/<link rel="(?:icon|apple-touch-icon)"[^>]*href="([^"]+)"/g)].map(m => [m[1], m[1].replace(/.*-(\d+)\.png.*/, '$1x$1')])];
L.forEach(([src, s]) => { const f = src.split('?')[0]; de(src, fs.existsSync(R + f) && boy(f).join('x') === s, s); }); de('hepsi aynı sürümle isteniyor (yoksa kurulu cihazda eskisi kalır)', new Set(L.map(x => x[0].split('?')[1])).size === 1 && /\?\d+/.test(L[0][0]));
de('yuvarlak kesim için ayrı dosya', M.icons.some(i => i.purpose === 'maskable' && /maske/.test(i.src)) && M.icons.every(i => i.purpose !== 'maskable' || !/icon-512/.test(i.src)));
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  for (const [f, k, o] of CIK) { const ic = /maske/.test(f) ? .4 : /panda_on/.test(f) ? 33 / 108 : .5; await p.setContent(svg(1024, o));
    // kulakların en uç noktası ve A ile 1 güvenli daireden taşmasın (tam simgede daire = bütün kare)
    const d = await p.evaluate(() => { const G = document.querySelector('svg > g'), m = G.getCTM(), q = (x, y) => { const t = new DOMPoint(x, y).matrixTransform(m); return [t.x, t.y]; }, uz = ([x, y], r = 0) => Math.hypot(x - 512, y - 512) + r * m.a; return Math.max(uz(q(242, 262), 126), uz(q(782, 262), 126), uz(q(215, 869)), uz(q(799, 869))) / 1024; }); de(`${f}: kulaklar ve yazılar güvenli dairede`, d <= ic, `${d.toFixed(3)} / ${ic.toFixed(3)}`); }
  const px = f => p.evaluate(async s => { const i = new Image(); i.src = s; await i.decode(); const c = Object.assign(document.createElement('canvas'), { width: i.width, height: i.height }), x = c.getContext('2d'); x.drawImage(i, 0, 0); const a = (u, v) => x.getImageData(u, v, 1, 1).data[3]; return [a(0, 0), a(i.width - 1, i.height - 1), a(i.width / 2 | 0, i.height / 2 | 0)]; }, 'data:image/png;base64,' + oku(f).toString('base64'));
  for (const [f] of CIK) { const a = await px(f); de(`${f}: ${/panda_on/.test(f) ? 'zemini saydam' : 'köşesi dolu (iPhone saydamı siyah yapar)'}`, a[2] === 255 && (/panda_on/.test(f) ? a[0] === 0 : a[0] === 255 && a[1] === 255), a.join(' ')); }
  await b.close(); console.log('sorun', bad); process.exit(bad ? 1 : 0);
})();
