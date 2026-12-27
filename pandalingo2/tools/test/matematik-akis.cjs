// Dersin gidişi: geçme, düzeltme turu, yarıda bırakma, yardım, konuşma, animasyon ve harita.
//   URL=… node tools/test/matematik-akis.cjs [gecme|yarim|yardim|ses|harita]   (parçalar aynı anda çalışabilir)
const { ac, soru, el } = require('./matematik-el.cjs'), { yanlis } = require('./matematik-dokun.cjs'); let bad = 0;
const var_ = x => !process.argv[2] || process.argv[2] === x, ok = (t, v, x = '') => { if (!v) bad++; console.log(v ? '  tamam ' : '  SORUN ', t, v ? '' : typeof x === 'string' ? x : JSON.stringify(x)); };
/** code dersini, ilk n sorusu çözülmüş hâlde aç. yanlis: ilk denemede yanlış sayılan puanlı soru sayısı */
const ac_ = (p, code, n, wrong = 0) => p.evaluate(([code, n, wrong]) => {
  const M = MathSchool; delete D.math?.runs[code]; M.start(code); const r = D.math.runs[code], s = M.lessons(code, r.seed); if (n < 0) n += s.length;
  for (const x of s.slice(0, n)) { const t = x.assessed !== false, k = t && wrong-- > 0; r.answers.push({ id: x.id, rep: x.rep, transfer: !!x.transfer, test: t, independent: t && !k, shown: k, answer: k ? null : x.solution }); if (k) r.redo.push({ id: x.id, turn: 0 }); }
  r.step = { i: n, attempts: 0, helped: false, state: {}, value: null, correct: false }; Store.save(); M.start(code);
}, [code, n, wrong]);
const yaz = p => p.locator('#mx').innerText(), geri = p => p.locator('.mx-feedback').innerText(), KOD = 'MAT.2.2.5';
const coz = async (p, E, v) => { const q = await soru(p); await E.gir(q, v ?? q.solution); await E.bas(); return q; };
const yanlisYap = async (p, E) => { const q = await soru(p); for (let k = 0; k < 2; k++) { await E.gir(q, yanlis(q, k)); await E.bas(); } return q; };
(async () => {
  const parts = {
    async gecme() {
      const { b, p, errors } = await ac(), E = el(p);
      await ac_(p, KOD, -1, 5); let q = await yanlisYap(p, E); await E.bas(); let t = await yaz(p);
      ok('10’da 4 ilk doğru: ders geçilmiyor, yeni sorular geliyor', /Birlikte çalışalım/.test(t) && await p.evaluate(k => !D.math.records[k] && !D.math.runs[k] && !D.bamboo, KOD), t);
      const eski = await p.evaluate(k => MathSchool.lessons(k, 0).map(s => s.story + s.prompt + s.solution).join('|'), KOD); await E.tap('[data-retry]');
      ok('“Yeniden dene” başka sayılarla başlıyor', await p.evaluate(([k, e]) => { const r = D.math.runs[k]; return r.seed === 1 && r.step.i === 0 && MathSchool.lessons(k, r.seed).map(s => s.story + s.prompt + s.solution).join('|') !== e; }, [KOD, eski]));
      await ac_(p, KOD, -1, 3); q = await yanlisYap(p, E); ok('iki yanlıştan sonra doğru cevap ve nedeni birlikte', /^Doğrusu/.test(await geri(p)) && await p.locator('.mq-ok').count() > 0 && await p.locator('.mq-pic svg').count() > 0, await geri(p)); await E.bas();
      let n = 0, hep = []; while ((q = await soru(p)) && n < 12) { hep.push(q.redo); if (!n) { ok('başlık “Düzeltme turu”', /Düzeltme turu/i.test(await yaz(p))); const w = yanlis(q, 0); if (w != null) { await E.gir(q, w); await E.bas(); ok('düzeltme turunda bir yanlış ipucu getiriyor', !(await soru(p)).over && (await geri(p)).length > 3); } } await coz(p, E); await E.bas(); n++; }
      ok('düzelmeyen soru bir daha geldi, ders ancak hepsi düzelince bitti', n === 5 && hep.every(Boolean) && await p.locator('.mx-reward').count(), n);
      t = await yaz(p); ok('puan ilk denemelerden: 6 / 10', /6 \/ 10/.test(t) && /4 soruyu da sonradan düzelttin/.test(t), t); ok('bambu bir kez', await p.evaluate(() => D.bamboo) === 15);
      // Hiç öğrenemeyen çocuk da takılıp kalmasın: üçüncü dönüşten sonra yardım açık gelir
      await p.evaluate(k => { delete D.math.records[k]; }, KOD); await ac_(p, KOD, -1, 1); await coz(p, E); await E.bas(); n = 0;
      while ((q = await soru(p)) && n < 9) { const open = await p.locator('.mx-feedback').isVisible() && /Doğrusu/.test(await geri(p)); if (open) { ok('üçüncü dönüşte cevap ve resim baştan açık', n === 2); await coz(p, E); } else await yanlisYap(p, E); await E.bas(); n++; }
      ok('sürekli yanlış yapan çocuk da dersi bitirebiliyor', n === 3 && await p.locator('.mx-reward').count(), n);
      await E.tap('[data-map]'); await ac_(p, KOD, -1, 0); await coz(p, E); await E.bas(); ok('biten ders yeniden bitince bambu artmıyor', await p.evaluate(() => D.bamboo) === 30 && /Tekrar tamamlandı/.test(await yaz(p)), await p.evaluate(() => D.bamboo));
      ok('hata yok', !errors.length, errors); await b.close();
    },
    async yarim() {
      const { b, p, errors } = await ac(), E = el(p), don = async k => { await p.reload(); await p.waitForSelector('[data-subject=math]'); await p.evaluate(c => MathSchool.start(c), k); };
      await ac_(p, KOD, 2); let q = await soru(p); await E.gir(q, 7); await don(KOD); ok('yazılmış sayı yenilemeden sonra duruyor', (await soru(p)).index === 2 && /7/.test(await p.locator('.mq-ask').innerText()) && await p.locator('[data-check]').isEnabled());
      await E.tap('[data-q="del"]').catch(() => {}); await ac_(p, KOD, 2); q = await soru(p); await E.gir(q, yanlis(q)); await E.bas(); const h = await geri(p); await don(KOD); ok('yanlıştan sonraki ipucu duruyor', await geri(p) === h && await p.evaluate(k => D.math.runs[k].step.attempts, KOD) === 1);
      await E.gir(await soru(p), yanlis(q, 1)); await E.bas(); const g = await geri(p); await don(KOD); ok('gösterilen çözüm duruyor, soru yeniden sorulmuyor', (await soru(p)).over && await geri(p) === g && await p.locator('.mq-ok').count() > 0); await E.bas(); ok('sonra sıradaki soruya geçiyor', (await soru(p)).index === 3);
      await coz(p, E); await don(KOD); ok('doğru cevap duruyor', (await soru(p)).over && await p.locator('[data-check]').innerText() === 'Devam et'); await E.bas(); ok('iki kez sayılmıyor', await p.evaluate(k => D.math.runs[k].answers.length, KOD) === 4);
      await ac_(p, KOD, -1, 2); await coz(p, E); await E.bas(); q = await soru(p); await don(KOD); const q2 = await soru(p); ok('düzeltme turunda yarıda bırakma', q.redo && q2.redo && q.id === q2.id && JSON.stringify(q.solution) === JSON.stringify(q2.solution)); await coz(p, E); await don(KOD); await E.bas(); await coz(p, E); await E.bas(); ok('sonra ders bitiyor', await p.locator('.mx-reward').count() === 1);
      await ac_(p, KOD, 4); await E.tap('[data-exit]'); ok('çıkışta soruyor', /Ara verelim mi/.test(await p.locator('.sheet').innerText())); await p.getByText('Haritaya dön', { exact: true }).tap(); await p.waitForSelector('[data-math-code]'); await p.evaluate(k => MathSchool.start(k), KOD); ok('haritadan dönünce kaldığı yer', (await soru(p)).index === 4);
      // bozuk ya da eski kayıt çocuğu durdurmasın
      for (const [t, r] of [['eski sürümün yarım dersi', { rev: 2, seed: 0, answers: [], step: { state: {}, i: 1 } }], ['boş kayıt', {}], ['bozuk sıra', { rev: 3, seed: 0, answers: [], redo: [], step: { state: {}, i: 99 } }], ['uydurma düzeltme', { rev: 3, seed: 0, answers: [], redo: [{ id: 'yok', turn: 0 }], step: { state: {}, i: 0 } }]]) { await p.evaluate(([k, r]) => { D.math.runs[k] = r; Store.save(); MathSchool.start(k); }, [KOD, r]); ok(t + ' baştan başlıyor', (await soru(p))?.index === 0); }
      const biten = await p.evaluate(() => { D.math.records['MAT.2.1.1'] = { count: 2, day: Store.day(), independent: 5, total: 5, answers: [] }; Store.save(); return Object.keys(D.math.records).length; }); await p.reload(); await p.waitForSelector('[data-subject=math]'); ok('biten dersler silinmiyor', await p.evaluate(() => Object.keys(D.math.records).length) === biten);
      ok('hata yok', !errors.length, errors); await b.close();
    },
    async yardim() {
      const { b, p, errors } = await ac(), E = el(p);
      await ac_(p, KOD, 2); await E.tap('[data-help]'); const a = await geri(p); await E.tap('[data-help]'); ok('İpucu yazı ve resim getiriyor', a.length > 3 && await p.locator('.mq-pic svg').count() > 0); await coz(p, E); await E.bas();
      const r = await p.evaluate(k => { const r = D.math.runs[k]; return [r.answers.at(-1).independent, r.redo.length]; }, KOD); ok('ipuçlu doğru, ilk denemede doğru sayılmıyor ve geri geliyor', r[0] === false && r[1] === 1, r);
      await ac_(p, KOD, 2); const q = await soru(p); await E.gir(q); const k = await p.locator('[data-check]').boundingBox(); for (let i = 0; i < 2; i++) await p.touchscreen.tap(k.x + 50, k.y + 20); await p.waitForTimeout(80); ok('çift dokunma soruyu atlatmıyor', (await soru(p)).index === 2 && (await soru(p)).over);
      // Tahmin: hazır sayı yok, soru işaretiyle başlar, yakın sayı kabul edilir
      let say = 0, soruisareti = 0, yakin = 0, uzak = 0; for (const code of ['MAT.2.1.6', 'MAT.2.1.11']) for (const [i, s] of (await p.evaluate(c => MathSchool.lessons(c, 0).map(s => [s.id, s.actual, s.kind]), code)).entries()) if (s[1] != null) { say++; await ac_(p, code, i); soruisareti += await p.locator('.mq-slot').innerText() === '?' && !await p.locator('[data-check]').isEnabled(); await coz(p, E, s[1] + 1); yakin += (await soru(p)).over; await ac_(p, code, i); await coz(p, E, 99); uzak += !(await soru(p)).over; }
      ok(`tahminlerin hepsi “?” ile başlıyor, yakını kabul, uzağı ret (${say})`, say >= 5 && soruisareti === say && yakin === say && uzak === say, [say, soruisareti, yakin, uzak]);
      // Piknik Hazırlığı öyküsü: kontrolden sonra Sen ile Hedef aynı sonucu göstermeli
      const i = await p.evaluate(() => MathSchool.lessons('MAT.2.2.1', 0).findIndex(s => s.id === 'op1-oyku')); await ac_(p, 'MAT.2.2.1', i); await coz(p, E); const t = (await yaz(p)).replace(/\s+/g, ' '), m = t.match(/Sen .*?= (\d+) Hedef (\d+)/); ok('öykü sorusunda “Sen” ile “Hedef” aynı', m && m[1] === m[2], t);
      ok('hata yok', !errors.length, errors); await b.close();
    },
    async ses() {
      const { b, p, errors } = await ac({ motion: 'no-preference', set: { narrate: true } }), E = el(p);
      await p.evaluate(() => { window.mik = 0; const g = navigator.mediaDevices; if (g) g.getUserMedia = async () => { mik++; throw Error('yok'); }; const o = requestAnimationFrame; window.kare = [0, 0]; window.requestAnimationFrame = f => o(t => { kare[0]++; f(t); }); (function say() { kare[1]++; o(say); })(); });
      const oran = async () => { await p.waitForTimeout(500); await p.evaluate(() => { kare[0] = kare[1] = 0; }); await p.waitForTimeout(900); return p.evaluate(() => kare[0] / kare[1]); };
      await E.tap('[data-subject=math]'); await ac_(p, 'MAT.2.3.2', 0); const bir = await oran();
      for (let i = 0; i < 14; i++) await p.evaluate(() => { MathSchool.map(); MathSchool.start('MAT.2.3.2'); }); const cok = await oran(); ok(`ekran değiştikçe animasyon çoğalmıyor (${bir.toFixed(1)} → ${cok.toFixed(1)} işlem/kare)`, cok < bir + .6 && cok < 4);
      const agiz = async (x, y) => { const k = await p.locator('.mx-zone').boundingBox(); await p.touchscreen.tap(k.x + k.width * x, k.y + k.height * y); await p.waitForTimeout(600); return p.evaluate(() => { const q = s => document.querySelector('.mx-panda ' + s), m = q('[data-headg],[data-head]').getCTM().inverse().multiply(q('[data-mouth]').getCTM()), e = q('[data-pupil]').getCTM(), g = q('[data-eye]').getCTM().inverse().multiply(e); return [m.e, m.f, g.e, g.f]; }); };
      const sol = await agiz(.02, .02), sag = await agiz(.98, .98); ok(`bakınca ağız yerinde (${Math.abs(sag[0] - sol[0]).toFixed(2)} birim), göz oynuyor`, Math.hypot(sag[0] - sol[0], sag[1] - sol[1]) < .8 && Math.hypot(sag[2] - sol[2], sag[3] - sol[3]) > .5, [sol, sag]);
      const klip = await p.evaluate(async () => { await Sound.index(); const o = { 'uydurma söz': !Sound.has('uydurma söz') }; for (const t of ['Ders bitti! Seninle gurur duyuyorum!', 'Hiç hata yapmadın! Mükemmel!', 'Hadi, takıldıklarımıza bir daha bakalım.', 'Birlikte başardık!', 'Olsun, birlikte öğreniyoruz!', 'Neredeyse oldu!']) o[t] = Sound.has(t); return Object.entries(o).filter(x => !x[1]).map(x => x[0]); }); ok('kullanılan konuşmaların hepsi kayıtlı', !klip.length, klip);
      for (const [w, soz] of [[1, 'Ders bitti! Seninle gurur duyuyorum!'], [0, 'Hiç hata yapmadın! Mükemmel!']]) {
        await p.evaluate(() => { D.math.records = {}; window.soz = []; const s = window.__say ||= Sound.say; Sound.say = (a, l, t, o) => { window.soz.push(t); return s(a, l, t, o); }; }); await ac_(p, 'MAT.2.3.2', -1, w); let q; while (q = await soru(p)) { await coz(p, E); await E.bas(); }
        let konustu = false; for (let i = 0; i < 30 && !konustu; i++) { await p.waitForTimeout(80); konustu = await p.evaluate(() => Sound.talking && Sound.ctx?.state === 'running'); } ok(`Kamp Evim bitişinde Panda konuşuyor: “${soz}”`, konustu && await p.evaluate(s => soz.at(-1) === s, soz), await p.evaluate(() => [soz, Sound.ctx?.state]));
      }
      ok('mikrofon hiç istenmedi', await p.evaluate(() => mik) === 0); ok('hata yok', !errors.length, errors); await b.close();
    },
    async harita() {
      const { b, p, errors, all } = await ac({ width: 360, height: 740 }), E = el(p); await E.tap('[data-subject=math]'); let konu = 0, tas = [];
      for (const m of all) { await p.evaluate(i => MathMap(i), m.wi); const k = await p.evaluate(c => { const e = document.querySelector(`[data-math-code="${c}"]`), t = MathWorlds.find(x => x.code === c).topic; return [e.innerText.includes(t), [...e.querySelectorAll('*')].some(x => x.scrollWidth > x.clientWidth + 1 && getComputedStyle(x).display !== 'inline' && x.clientWidth)]; }, m.code); konu += k[0]; if (k[1]) tas.push(m.name); }
      ok('25 durağın hepsinde konu yazıyor', konu === 25, konu); ok('yazılar taşmıyor', !tas.length, tas);
      const adlar = await p.evaluate(() => MathWorlds.filter(m => /2\.2\.1|2\.2\.2/.test(m.code)).map(m => m.topic)); ok('toplama ve çıkarma haritada yazıyor: ' + adlar.join(' | '), /[Tt]oplama/.test(adlar.join()) && /çıkarma/.test(adlar.join()));
      const s = (await p.locator('body').innerText()) + (await p.evaluate(() => MathWorlds.map(m => m.home).join(' '))); ok('satış, reklam, can yok', !/satın|reklam|premium|abone|\bcan\b/i.test(s));
      ok('hata yok', !errors.length, errors); await b.close();
    }
  };
  for (const [k, f] of Object.entries(parts)) if (var_(k)) { console.log(k); try { await f(); } catch (e) { ok(k + ' yarıda kaldı', false, e.message.split('\n')[0]); process.exit(1); } }
  console.log(bad ? 'SORUN ' + bad : 'TAMAM'); process.exit(bad ? 1 : 0);
})();
