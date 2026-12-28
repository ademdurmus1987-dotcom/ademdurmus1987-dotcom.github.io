// Çocuk denemesi: ayrı kayıt, eski/yeni akış farkı ve sayaç sayfası.  node deneme.cjs   URL=... EKRAN=klasör
const { chromium } = require('playwright'), U = process.env.URL || 'http://localhost:8765/pandalingo2/';
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 390, height: 780 }, hasTouch: true, serviceWorkers: 'block' }), p = await c.newPage(), errs = []; let bad = 0;
  p.on('pageerror', e => errs.push(e.message)); p.on('response', r => r.status() >= 400 && errs.push(r.url()));
  const ok = (t, v, x = '') => { if (!v) bad++; console.log(v ? 'TAMAM' : 'SORUN', t, x); };
  await p.goto(U); await p.evaluate(() => { D.bamboo = 321; D.done.u1l1 = 1; Store.save(); }); const asil = await p.evaluate(() => localStorage.pandalingo2);
  const plan = async f => { await p.goto(U + '?deneme=1' + f); return p.evaluate(() => {
    const L = UNITS.flatMap(u => u.lessons.map(l => [l, u])).find(x => x[0].id === 'u6l11'); const bos = !Object.keys(D.done).length, kilit = !!D.set.unlock;
    for (const w of [...L[0].words, 'bed', 'table']) { D.w[w] = { b: 1, ok: 1, no: 0, q: 1, g: 1, t: Date.now() - 864e5 }; const d = new Date(Date.now() - 864e5); D.w[w].firstDay = D.w[w].qd = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
    const M = UNITS[5].lessons[0], s = Make.lesson(M, UNITS[5], false); Store.save(); return { bos, kilit, bekleyen: Store.pending().length, adim: s.length }; }); };
  const g = await plan('g'), y = await plan('y'), e = await plan('e');
  ok('gözlem: boş kayıt, dersler sırayla', g.bos && !g.kilit); ok('yeni akış: dünkü 6 söz bekliyor, dersler açık', y.bos && y.kilit && y.bekleyen === 6, JSON.stringify(y));
  ok('eski akış: bekleyen yok, dersler açık', e.bos && e.kilit && e.bekleyen === 0, JSON.stringify(e)); ok('ders uzunluğu aynı', Math.abs(y.adim - e.adim) <= 1, y.adim + ' / ' + e.adim);
  ok('asıl kayıt değişmedi', await p.evaluate(() => localStorage.pandalingo2) === asil);
  await p.goto(U + '?deneme=12y'); ok('bozuk adres asıl kaydı açar', await p.evaluate(() => D.bamboo) === 321);
  // sayaç sayfası
  await p.goto(U + 'deneme/'); const say = p.locator('#say .ad'); await say.nth(0).tap(); await say.nth(0).tap(); await say.nth(3).tap(); await p.locator('#say [data-d="-1"]').nth(0).tap(); await p.locator('#devamB button').first().tap(); await p.reload();
  let t = await p.locator('#son').textContent(); ok('sayaç sayıyor, azaltıyor, saklıyor', /anlamadı: 1\n/.test(t) && /kabul etmedi: 1\n/.test(t) && /istedi: evet/.test(t));
  for (let i = 0; i < 3; i++) await say.nth(10).tap(); t = await p.locator('#son').textContent(); ok('mikrofonun kabul oranı', /doğru söylenen 4 sözün 3 tanesi kabul edildi \(%75\)\. Hedef en az %85, en az 20 söz gerekir\n/.test(t), t.replace(/\n/g, ' | '));
  const duzen = [];
  await p.locator('#is button').nth(1).tap();
  for (let k = 0; k < 5; k++) { await p.locator('#kim button').nth(k).tap(); duzen.push(await p.locator('#g1 .link').evaluateAll(a => a.map(x => new URL(x.href).search.slice(-2)).join())); }
  ok('sıra çocuktan çocuğa değişiyor', duzen.join(' ') === '1y,1e 2e,2y 3y,3e 4e,4y 5y,5e', duzen.join(' '));
  const n = await p.locator('#kel .kel').count(); ok('24 ayrı söz', n === 24 && new Set(await p.locator('#kel small').allTextContents()).size === 24);
  await p.locator('#kim button').first().tap(); await p.locator('[data-t=bil]').first().tap(); await p.locator('[data-t=hat]').nth(2).tap(); await p.locator('[data-t=hat]').nth(1).tap(); await p.locator('#devamD button').first().tap(); t = await p.locator('#son').textContent();
  ok('sonuç: bilinen söz düşüyor', /11 sözden 1 /.test(t) && /12 sözden 1 /.test(t) && /yeni akış$/.test(t), t.replace(/\n/g, ' | '));
  for (const w of [320, 390, 820]) { await p.setViewportSize({ width: w, height: 780 }); const o = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); ok('taşma yok ' + w, o <= 0, o); if (process.env.EKRAN) await p.screenshot({ path: `${process.env.EKRAN}/deneme-D-${w}.png`, fullPage: w === 390 }); }
  await p.setViewportSize({ width: 390, height: 780 }); await p.locator('#sil').tap(); ok('tek dokunuş silmiyor', /11 sözden/.test(await p.locator('#son').textContent())); await p.locator('#sil').tap();
  ok('sıfırlayınca yalnız bu çocuk gidiyor', /12 sözden 0/.test(await p.locator('#son').textContent()) && await p.evaluate(a => localStorage.pandalingo2 === a && !localStorage['pandalingo2-deneme-1y'] && !!localStorage['pandalingo2-deneme-1g'], asil));
  await p.locator('#is button').first().tap(); if (process.env.EKRAN) await p.screenshot({ path: process.env.EKRAN + '/deneme-B.png', fullPage: true });
  ok('hata yok', !errs.length, errs.join(' ')); await b.close(); process.exit(bad ? 1 : 0);
})();
