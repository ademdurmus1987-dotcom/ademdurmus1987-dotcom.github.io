// Türkçe cümlede söz sırası: yanlış sıra doğru sayılmıyor, doğru olan öteki sıra reddedilmiyor, ipucu doğru sözü gösteriyor.
// Yerel sunucu, depo kökü: python3 -m http.server 8765 ; node pandalingo2/tools/test/sira.cjs
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const url = process.env.URL || 'http://localhost:8765/pandalingo2/';
(async () => {
  const b = await chromium.launch(), errors = [];
  try {
    const p = await b.newPage({ serviceWorkers: 'block', hasTouch: true, reducedMotion: 'reduce', viewport: { width: 392, height: 760 } });
    p.on('pageerror', e => errors.push(e.message)); p.setDefaultTimeout(7000);
    await p.addInitScript(() => { const t = { hi: 1, help: 9 }; 'build dictate'.split(' ').forEach(k => t[k] = 2); localStorage.pandalingo2 = JSON.stringify({ v: 1, tips: t, set: { speak: false } }); });
    await p.goto(url);
    // sıra: taşların dizileceği sıra (doğru cevaptaki yerleriyle)
    const kur = async (en, sira) => {
      await p.evaluate(en => {
        window.ders && ders.close(); const s = UNITS.flatMap(u => u.lessons.flatMap(l => l.sentences)).find(x => x[0] === en);
        window.ders = new Lesson({ steps: [Make.build(s, 'tr', [], { whole: true, extra: 0 })], onEnd() {} });
      }, en);
      await p.waitForTimeout(450);
      const ans = await p.evaluate(() => ders.s.ans), dizi = sira(ans);
      for (const t of dizi) await p.locator('.step .bank .tile').filter({ hasText: new RegExp('^' + t.replace(/[?.]/g, '\\$&') + '$') }).first().tap();
      await p.locator('[data-go]').tap(); await p.waitForTimeout(250);
      return { dizi, sinif: await p.evaluate(() => $('section.lesson').className), yazi: await p.locator('.msg').innerText(), puan: await p.evaluate(() => [ders.one.ok, ders.one.no]) };
    };
    const ters = a => [...a].reverse(), duz = a => a;
    let r = await kur('My T-shirt is yellow.', ters);
    assert.deepEqual(r.dizi, ['sarı', 'Tişörtüm']); assert.match(r.sinif, /coaching/); assert.doesNotMatch(r.sinif, /res-ok/); assert.deepEqual(r.puan, [0, 1]); assert.match(r.yazi, /“Tişörtüm” ile başlar/);
    console.log('TAMAM “sarı Tişörtüm” kabul edilmiyor:', r.yazi.replace(/\n/g, ' '));
    await p.waitForTimeout(400); await p.locator('[data-go]').tap(); await p.waitForTimeout(150);
    for (const t of ['Tişörtüm', 'sarı']) await p.locator('.step .bank .tile').filter({ hasText: t }).tap();
    await p.locator('[data-go]').tap(); await p.locator('.res-ok').waitFor(); console.log('TAMAM ipucundan sonra doğru sıra kabul ediliyor');
    r = await kur('My T-shirt is yellow.', duz); assert.match(r.sinif, /res-ok/); assert.deepEqual(r.puan, [1, 0]); console.log('TAMAM doğru sıra ilk seferde kabul');
    r = await kur('Close the door, please.', a => [a.at(-1), ...a.slice(0, -1)]); assert.match(r.sinif, /res-ok/, r.yazi); console.log('TAMAM “lütfen” başta da kabul:', r.dizi.join(' '));
    r = await kur('I see three pencils.', ters); assert.match(r.sinif, /coaching/); assert.doesNotMatch(r.yazi, /I see/); console.log('TAMAM', r.dizi.join(' '), '→', r.yazi.replace(/\n/g, ' '));
    // bütün cümleler: teach.js listesindeki öteki doğru sıralar kabul, kalan her sıra ret (listenin kendisi aşağıda elle yazılmış örneklerle denenir)
    const hepsi = await p.evaluate(async () => {
      const say = { cumle: 0, dizi: 0, oteki: 0 }, kabul = [], bozuk = [], S = new Map(UNITS.flatMap(u => u.lessons.flatMap(l => l.sentences.map(s => [s[0], s]))));
      ders.close(); const perm = a => a.length < 2 ? [a] : a.flatMap((x, i) => perm([...a.slice(0, i), ...a.slice(i + 1)]).map(y => [x, ...y]));
      for (const s of S.values()) for (const whole of [true, false]) {
        const st = Make.build(s, 'tr', [], { whole, extra: 0 }); if (st.ans.length < 2 || st.ans.length > 5) continue; say.cumle++;
        const box = document.createElement('div'); box.className = 'step'; document.querySelector('#app').append(box); let cevap; const L = { s: st, canSpeak: false, rig: { play() {} }, ready: f => cevap = f, main: box };
        tileStep(L, st, box, false); const dogru = st.ans.map(x => x.toLocaleLowerCase('tr')).join(' '), iyi = new Set(Orders.of(s[0], s[1], false));
        for (const d of perm(st.ans.map((_, i) => i)).slice(0, 60)) {
          for (const t of [...box.querySelectorAll('.line .tile')]) t.onclick(); // taşları geri al
          for (const i of d) [...box.querySelectorAll('.bank .tile')].find(x => x.textContent === st.ans[i]).onclick();
          const y = [...box.querySelectorAll('.line .tile')].map(x => x.textContent.toLocaleLowerCase('tr')), c = cevap(); if (y.length !== st.ans.length) throw Error('dizilmedi ' + y);
          say.dizi++; const ayni = y.join(' ') === dogru, lut = !ayni && iyi.has(Orders.low(y.join(' ')));
          if (lut) say.oteki++; if (c.ok && !ayni && !lut) kabul.push(y.join(' ')); if (!c.ok && (ayni || lut)) bozuk.push(y.join(' '));
        }
        box.remove();
      }
      return { say, kabul: kabul.slice(0, 8), bozuk: bozuk.slice(0, 8) };
    });
    console.log(hepsi); assert.ok(hepsi.say.dizi > 500); assert.deepEqual([hepsi.kabul, hepsi.bozuk], [[], []]); console.log('TAMAM bütün cümlelerde yanlış sıra reddediliyor');
    const elle = await p.evaluate(L => L.map(([en, y, want]) => { const s = UNITS.flatMap(u => u.lessons.flatMap(l => l.sentences)).find(x => x[0] === en); return s ? Orders.of(s[0], s[1], false).includes(y) === want ? '' : `${en} ← ${y}` : 'cümle yok: ' + en; }).filter(Boolean), [
      ['Hello, Panda!', 'panda merhaba', true], ['What is your name?', 'adın ne senin', true], ['Touch your nose.', 'dokun burnuna', true], ['Close the door, please.', 'lütfen kapıyı kapat', true], ['Close the door, please.', 'kapıyı lütfen kapat', true], ['Can I have the glue, please?', 'lütfen yapıştırıcıyı alabilir miyim', true],
      ['My T-shirt is yellow.', 'sarı tişörtüm', false], ['Can I have the glue, please?', 'yapıştırıcıyı alabilir lütfen miyim', false], ['Can I have the glue, please?', 'alabilir yapıştırıcıyı miyim lütfen', false], ['I see three pencils.', 'kurşun üç kalem görüyorum', false], ['The cat is on the bed.', 'yatağın kedi üstünde', false]]);
    assert.deepEqual(elle, []); console.log('TAMAM elle yazılmış doğru ve yanlış sıralar listeyle uyuyor');
    assert.deepEqual(errors, []); console.log('TAMAM tarayıcı hatası yok.');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
