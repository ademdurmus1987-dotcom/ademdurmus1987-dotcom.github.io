// Harf dizme: önce bak, sonra sen yaz. Kelime yazarken ekranda durmaz; yeniden bakmak ilk yazışlarda serbest, sonra yardımdır; gün adı büyük harfle yazılır.
// Yerel sunucu, depo kökü: python3 -m http.server 8765 ; node pandalingo2/tools/test/harf.cjs   (OUT=görüntü klasörü)
const { chromium } = require('playwright'), assert = require('node:assert/strict'), url = process.env.URL || 'http://localhost:8765/pandalingo2/', OUT = process.env.OUT;
(async () => {
  const b = await chromium.launch(), errors = [];
  try {
    await Promise.all([[360, 702], [320, 568], [780, 360], [820, 1180], [1180, 820]].map(async ([width, height]) => {
      const c = await b.newContext({ serviceWorkers: 'block', hasTouch: true, reducedMotion: 'reduce', viewport: { width, height } }), p = await c.newPage(), ad = `${width}x${height}`; p.on('pageerror', e => errors.push(e.message)); p.setDefaultTimeout(8000);
      await p.addInitScript(() => { const t = { hi: 1, help: 9, spell: 2, look: 9 }; localStorage.pandalingo2 = JSON.stringify({ v: 1, tips: t, set: { speak: false } }); }); await p.goto(url); await p.waitForTimeout(300);
      const ac = (w, bilir) => p.evaluate(([w, bilir]) => { window.ders && ders.close(); Store.d.w = bilir ? { [w]: { b: 2, ok: 5, no: 0, t: Date.now(), s: { spell: [2, 0] } } } : {}; window.ders = new Lesson({ steps: [{ type: 'spell', w }], onEnd() {} }); }, [w, bilir]).then(() => p.waitForTimeout(350));
      const bak = w => p.evaluate(w => { const s = $('.step:not(.leaving)'), m = $('main', $('section.lesson')).firstElementChild, k = $$('.key', s).at(-1).getBoundingClientRect(), go = $('[data-go]').getBoundingClientRect(); return { yazili: s.innerText.toLowerCase().replace(/\s/g, ' ').includes(w.toLowerCase()), dugme: $('.peek', s).innerText.trim(), yer: Math.round($('.slots', s).getBoundingClientRect().top), sigar: k.bottom <= go.top + 1, kayar: m.scrollHeight > m.clientHeight + 1, yardim: !!ders.s.hint }; }, w);
      const harf = async ch => { await p.locator('.step .key:not(.used)').getByText(ch, { exact: true }).first().tap(); await p.waitForTimeout(60); };
      for (const w of ['friend', 'Wednesday', 'cat']) {
        await ac(w); const a = await bak(w); assert.ok(a.yazili, `${ad} ${w}: kelime başta görünmeli`); assert.ok(a.sigar && !a.kayar, `${ad} ${w}: harfler düğmenin altında kalıyor`); if (OUT) await p.screenshot({ path: `${OUT}/harf-${ad}-${w}-1.png` });
        await harf(w[0]); const y = await bak(w); assert.ok(!y.yazili, `${ad} ${w}: yazarken cevap ekranda`); assert.equal(y.dugme, 'Kelimeyi göster'); assert.equal(y.yer, a.yer, `${ad} ${w}: ekran kaydı`); if (OUT) await p.screenshot({ path: `${OUT}/harf-${ad}-${w}-2.png` });
        await p.locator('.step .peek').tap(); const d = await bak(w); assert.ok(d.yazili && !d.yardim, 'ilk yazışta yeniden bakmak serbest'); await harf(w[1]); assert.ok(!(await bak(w)).yazili, 'yazınca yine kapanır');
        for (const ch of w.slice(2)) await harf(ch); assert.ok(!(await bak(w)).yazili); await p.locator('[data-go]').tap(); await p.locator('.res-ok .msg').filter({ hasText: w }).waitFor(); await p.waitForTimeout(250);
      }
      await ac('friend', true); let r = await bak('friend'); assert.ok(!r.yazili && !r.yardim, 'iki kez yazdığı kelime kapalı gelir'); await p.locator('.step .peek').tap(); r = await bak('friend'); assert.ok(r.yazili && r.yardim, 'bakmak yardım sayılır');
      await ac('friend'); for (const ch of 'dneirf') await harf(ch); await p.locator('[data-go]').tap(); await p.waitForTimeout(200); assert.ok(await p.evaluate(() => $('section.lesson').classList.contains('coaching') && !$('.res-ok')), 'ters yazım reddedilir');
      console.log('TAMAM', ad, 'kelime yazarken kapanıyor, ekran kaymıyor, Wednesday büyük W ile yazılıyor');
    }));
    // En dolu hâl: bilinen kelimede "Türkçesi" düğmesi de çıkar. Bütün kelimeler en dar ekranlarda sığmalı
    await Promise.all([[320, 568], [568, 320], [360, 640], [844, 390]].map(async ([width, height]) => {
      const c = await b.newContext({ serviceWorkers: 'block', reducedMotion: 'reduce', viewport: { width, height } }), p = await c.newPage(); p.on('pageerror', e => errors.push(e.message)); await p.addInitScript(() => { localStorage.pandalingo2 = JSON.stringify({ v: 1, tips: { hi: 1, help: 9, spell: 2, look: 9 }, set: { speak: false } }); }); await p.goto(url); await p.waitForTimeout(300);
      const r = await p.evaluate(async () => { const tasan = []; let bakilan = 0; for (const w of Object.keys(WORDS).filter(Make.spellable)) for (const bilinen of [false, true]) { window.ders && ders.close(); D.w = bilinen ? { [w]: { b: 2, ok: 2, no: 0, t: Date.now(), g: 2, firstDay: '2020-01-01', recallDay: '2020-01-02' } } : {}; window.ders = new Lesson({ steps: [{ type: 'spell', w }], onEnd() {} }); await new Promise(q => setTimeout(q, 12)); const s = $$('.step').at(-1); bakilan++; if (bilinen !== !!$('.tr-hint', s)) tasan.push(w + ' Türkçesi düğmesi beklenmedik'); if (Math.max(...[...s.children].map(c => c.offsetTop + c.offsetHeight)) > s.clientHeight || $$('.key', s).some(k => k.getBoundingClientRect().bottom > $('[data-go]').getBoundingClientRect().top + 1)) tasan.push(w); } return { bakilan, tasan: tasan.slice(0, 8) }; });
      assert.deepEqual(r.tasan, [], `${width}x${height}`); assert.ok(r.bakilan > 300); console.log('TAMAM', `${width}x${height}`, r.bakilan, 'harf ekranı sığıyor');
    }));
    const p = await b.newPage({ serviceWorkers: 'block' }); await p.goto(url); await p.waitForTimeout(300);
    const kel = await p.evaluate(() => { const box = document.createElement('div'), L = { ready() {}, words: new Set(), rig: { play() {} } }; return Object.keys(WORDS).filter(Make.spellable).filter(w => { box.replaceChildren(); L.s = { w }; Step.spell(L, L.s, box); const K = $$('.key', box).map(x => x.textContent); return ![...w].every(ch => { const i = K.indexOf(ch); if (i >= 0) K.splice(i, 1); return i >= 0; }) || K.length !== 2; }); });
    assert.deepEqual(kel, []); console.log('TAMAM bütün kelimelerin harfleri, büyük harfiyle, taşlarda var');
    assert.deepEqual(errors, []); console.log('TAMAM tarayıcı hatası yok.');
  } finally { await b.close(); }
})().catch(e => { console.error('SORUN', e); process.exitCode = 1; });
