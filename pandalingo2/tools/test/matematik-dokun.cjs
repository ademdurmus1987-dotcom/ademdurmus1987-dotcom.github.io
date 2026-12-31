// 25 dersin hepsini, internet kapalıyken, yalnızca ekrana dokunarak baştan sona bitirir.
//   URL=… node tools/test/matematik-dokun.cjs [tur] [parça/toplam]    örnek: 0 1/4
// PAKET=1: Android paketinin içindeki dosyalar (sw.js yok, NativePanda köprüsü var)
// YANLIS=1: üç soruyu ikişer kez yanlış yapar; ders düzeltme turu bitmeden kapanmamalı.
const { ac, soru, el } = require('./matematik-el.cjs'), assert = require('node:assert/strict');
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
/** Bu soruya yanlış ama verilebilir bir cevap (yoksa null: eski çizim etkinlikleri) */
function yanlis(q, k = 0) {
  if (q.choices) return q.choices.filter(x => !same(x, q.solution))[k];
  if (q.kind === 'type') return q.actual ? 1 : q.solution === 9 + k ? 7 : 9 + k;
  if (q.kind === 'line') return q.from + ((q.solution - q.from) / q.step + 1 + k) % (q.count + 1) * q.step;
  return null;
}
module.exports = { yanlis };
if (require.main === module) (async () => {
  const tur = +process.argv[2] || 0, [part, of] = (process.argv[3] || '1/1').split('/').map(Number), W = !!process.env.YANLIS;
  const { b, c, p, errors, all } = await ac(), E = el(p), list = all.filter((_, i) => i % of === part - 1); let rounds = 0, back = 0, where = '';
  try {
    if (!process.env.PAKET) {
    await p.evaluate(() => navigator.serviceWorker.ready); await p.reload(); await p.waitForSelector('[data-subject=math]'); // kabuk indi
    await c.setOffline(true); await p.reload(); await p.waitForSelector('[data-subject=math]'); // internetsiz açılış
    }
    await p.evaluate(t => { MathSchool.data().practice = Object.fromEntries(MathWorlds.map(m => [m.code, { count: t, answers: [] }])); Store.save(); }, tur);
    await p.evaluate(() => { Subjects.maths(); MathSchool.map(); }); // eski harita artık ekrandan açılmıyor, motoru duruyor
    for (const m of list) {
      const once = await p.evaluate(() => D.bamboo); await p.locator(`[data-world="${m.wi}"]`).tap(); await p.locator(`[data-math-code="${m.code}"]`).tap();
      let bad = 0, puan = 0, redo = 0, seen = {};
      for (let i = 0; i < 60; i++) {
        const q = await soru(p); if (!q) break; where = `${m.code} ${q.index} ${q.id} ${q.redo ? 'düzeltme' : ''}`; rounds++;
        if (!q.redo && q.assessed) puan++; if (q.redo) { redo++; assert.ok(bad, 'yanlış yokken düzeltme turu'); assert.ok(seen[q.id], 'başka soru geldi'); if (q.id !== 'n9-year') assert.notEqual(JSON.stringify(q.solution), seen[q.id], 'aynı cevapla geri geldi'); } // n9-year: bir yıl hep 12 ay
        assert.equal(await p.locator('[data-check]').isEnabled(), false, 'cevap verilmeden Kontrol et açık');
        const w = W && !q.redo && q.assessed && bad < 3 ? yanlis(q) : null;
        if (w != null) { bad++; seen[q.id] = JSON.stringify(q.solution); for (let k = 0; k < 2; k++) { await E.gir(q, yanlis(q, k)); await E.bas(); assert.equal((await soru(p)).over, k > 0); } assert.match(await p.locator('.mx-feedback').innerText(), /Doğrusu/); }
        else { await E.gir(q); await E.bas(); const o = await soru(p); assert.ok(o?.over && o.index === q.index, 'doğru cevap kabul edilmedi: ' + JSON.stringify(q.solution)); }
        assert.equal(await p.locator('[data-check]').innerText(), 'Devam et'); await E.bas();
      }
      where = m.code + ' bitiş'; assert.ok(await p.locator('.mx-reward').count(), 'ders bitmedi'); assert.equal(puan, 10); assert.equal(redo, bad); back += redo;
      const r = await p.evaluate(k => D.math.records[k], m.code); assert.equal(r.independent, 10 - bad); assert.equal(r.total, 10); assert.equal(await p.evaluate(() => D.bamboo), once + 15); await E.tap('[data-map]');
    }
    assert.deepEqual(errors, []); assert.equal(await p.evaluate(() => Object.keys(D.math.runs).length), 0);
    console.log(`TAMAM tur ${tur} · ${list.length} ders, ${rounds} soru, ${back} düzeltme, ${E.taps} dokunuş, ${process.env.PAKET ? 'Android paketi' : 'internet kapalı'}`);
  } catch (e) { console.error('SORUN', where, e.message.split('\n')[0], errors); process.exitCode = 1; await p.screenshot({ path: (process.env.TMPDIR || '/tmp') + '/dokun-hata.png' }).catch(() => {}); }
  finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
