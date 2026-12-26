// İnternet kesilince açılıyor mu, birinci temanın sesi cihazda mı?  (Ayrıntılısı: internetsiz.cjs)
const { chromium } = require('playwright'); (async () => {
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 392, height: 760 } }), p = await c.newPage();
  await p.goto('http://localhost:8765/pandalingo2/'); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(500); await p.reload();
  for (let i = 0; i < 60 && await p.evaluate(() => Offline.lacks('u1')); i++) await p.waitForTimeout(500); // ses paketleri arka planda iner
  await c.setOffline(true); await p.reload(); await p.waitForTimeout(900);
  const r = await p.evaluate(async () => { const v = (await Sound.index())['#']['audio/u1.bin']; const x = await fetch('audio/u1.bin?' + v[0]); return [!!document.querySelector('.welcome,.path'), x.status, (await x.arrayBuffer()).byteLength === v[1]]; });
  console.log('çevrimdışı açılıyor:', r); await b.close(); if (!r[0] || r[1] !== 200 || !r[2]) process.exit(1);
})();
