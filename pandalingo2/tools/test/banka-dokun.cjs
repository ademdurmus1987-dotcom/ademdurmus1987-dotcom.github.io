// Soru bankası: internet kapalıyken her seviye yalnızca dokunarak çözülür; bazı sorularda bilerek yanlış yapılır.
// node tools/test/banka-dokun.cjs [parça=0] [parçaSayısı=1] · HAREKET=1: geçişler açık · PAKET=1 URL=…: paketten çıkan dosyalar
const assert = require('assert/strict'), { ac, soru, izle, el } = require('./banka-el.cjs');
(async () => {
  const [parca = 0, kac = 1] = process.argv.slice(2).map(Number), { b, p, errors } = await ac({ motion: process.env.HAREKET ? 'no-preference' : 'reduce', set: { narrate: false } }); if (!process.env.PAKET) { await p.evaluate(() => navigator.serviceWorker.ready); await p.reload(); await p.waitForSelector('[data-subject=math]'); await p.context().setOffline(true); await p.reload(); await p.waitForSelector('[data-subject=math]'); } await p.evaluate(() => Subjects.maths()); await izle(p); const E = el(p); // hepsi internetsiz
  const L = (await p.evaluate(() => Object.keys(MathBank.SEV))).filter((_, i) => i % kac === parca); let soruS = 0, yanlisS = 0, yer = '';
  try {
    for (const [no, id] of L.entries()) {
      await p.evaluate(id => { D.math.bank && (D.math.bank.y = []); Store.today().free = 99; document.querySelector('section.lesson')?.remove(); MathPractice.basla(id); }, id); const once = await p.evaluate(() => D.bamboo), hata = [1, 4, 8].slice(0, no % 4); let ilk = 0;
      for (let i = 0; ; i++) {
        await E.bekle(i); if (await p.evaluate(() => window.__T.dead)) break; const q = await soru(p); yer = `${id} ${i + 1}. soru ${q.k}`; soruS++;
        const yan = !q.n ? hata.includes(i) : q.n === 1 && no % 4 === 3 && i === 10; if (!q.n && !yan) ilk++;
        await E.gir(q, yan ? E.yanlis(q) : q.solution); await E.git(); await p.waitForFunction(() => window.__T.onGo);
        assert.equal(await p.evaluate(() => window.__T.panel.dataset.k), yan ? 'no' : 'ok', 'panel'); const yazi = await p.locator('.mat .msg').textContent(); assert.equal(/Doğrusu/.test(yazi), yan, 'doğru cevap yazısı'); if (yan) yanlisS++; assert.ok(!/undefined|NaN|null|\[object/.test(yazi), yazi);
        await p.waitForTimeout(270); await E.git(); assert.ok(i < 40, 'bitmiyor');
      }
      yer = id + ' bitiş'; const r = await p.evaluate(id => ({ k: D.math.bank.lv[id], y: D.math.bank.y.length, h: D.math.bank.h, b: D.bamboo }), id); const yildiz = ilk === 10 ? 3 : ilk >= 8 ? 2 : 1;
      assert.deepEqual(r.k, { n: 1, y: yildiz }); assert.equal(r.y, hata.length, 'yanlışlar listesi'); assert.equal(r.h, undefined); assert.equal(r.b - once, yildiz === 3 ? 20 : 15, 'bambu');
      await p.waitForFunction(() => !window.__T.go.hidden && window.__T.onGo); await E.git(); await p.waitForSelector('section.lesson', { state: 'detached' }); assert.ok(await p.locator(`[data-t="${id}"]`).count(), 'konu sayfasına dönmedi');
    }
    assert.deepEqual(errors, []); console.log(`parça ${parca}/${kac}: ${L.length} seviye, ${soruS} soru, ${yanlisS} bilerek yanlış TAMAM`);
  } catch (e) { console.log('HATA', yer, e.message, errors); await p.screenshot({ path: `${process.env.CIK || '/tmp'}/banka-dokun-${parca}.png` }); process.exitCode = 1; }
  await b.close();
})();
