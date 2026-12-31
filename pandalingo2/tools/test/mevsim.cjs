// Mevsim süsleri ve mevsimlik giysiler (js/mevsim.js, js/giysi.js, js/scene.js).  node mevsim.cjs [tarih|ayar|durur|boy|giysi|dolap|hiz]   (URL=adres)
const { chromium } = require('playwright'), URL = process.env.URL || 'http://localhost:8765/pandalingo2/', ONLY = process.argv[2], M4 = ['kis', 'bahar', 'yaz', 'guz'];
let bad = 0; const ok = (t, v, x = '') => { if (!v) bad++; console.log(v ? 'TAMAM' : 'SORUN', t, x); };
(async () => {
  const b = await chromium.launch(), errs = [];
  /** set.mevsim verilmezse kayıt eski sürümünki gibi: ayar yok */
  const open = async (set = {}, { w = 392, h = 760, tema = 'light', gun, calm, ek = {} } = {}) => {
    const c = await b.newContext({ viewport: { width: w, height: h }, colorScheme: tema, reducedMotion: calm ? 'reduce' : 'no-preference', serviceWorkers: 'block' }), p = await c.newPage(); p.setDefaultTimeout(9000); p.on('pageerror', e => errs.push(e.message)); if (gun) await p.clock.install({ time: new Date(gun) });
    await p.addInitScript(s => { if (!localStorage.pandalingo2) localStorage.pandalingo2 = JSON.stringify(s); }, { v: 1, yl: 1, tips: { hi: 1 }, done: { u1l1: { n: 1, best: 90 } }, set, ...ek }); await p.goto(URL); await p.waitForSelector('.node'); if (gun) await p.clock.runFor(1500); else await p.waitForTimeout(900); return p;
  };
  const son = p => p.context().close(), hal = () => ({ m: document.documentElement.dataset.mevsim || '', n: Mevsim.parca });
  /** Tuvalde boyalı nokta sayısı; ust: yalnız en üst 60 piksel */
  const boya = ust => { const c = document.querySelector('#mev'), h = ust ? Math.round(60 * c.width / c.clientWidth) : c.height, d = c.getContext('2d').getImageData(0, 0, c.width, h).data; let n = 0; for (let i = 3; i < d.length; i += 4) n += d[i] > 8; return n; };
  const T = {
    async tarih() {
      const AY = ['kis', 'kis', 'bahar', 'bahar', 'bahar', 'yaz', 'yaz', 'yaz', 'guz', 'guz', 'guz', 'kis'], p = await open();
      const r = await p.evaluate(() => [...Array(12)].map((_, i) => [Mevsim.ay(new Date(2027, i, 1, 0, 0, 1)), Mevsim.ay(new Date(2027, i + 1, 0, 23, 59, 59))])); ok('her ayın ilk ve son saniyesi', r.every(([a, b], i) => a === AY[i] && b === AY[i]), r.map(x => x[0]).join()); await son(p);
      await Promise.all([['2027-01-15T10:00', 'kis'], ['2027-04-15T10:00', 'bahar'], ['2027-07-15T10:00', 'yaz'], ['2027-10-15T10:00', 'guz']].map(async ([g, m]) => { const p = await open({}, { gun: g }), r = await p.evaluate(hal); ok(`${g.slice(0, 10)} → ${m}, eski kayıtta da açık`, r.m === m && r.n > 5, JSON.stringify(r)); await son(p); }));
      const q = await open({}, { gun: '2027-11-30T23:59:40' }), a = await q.evaluate(() => [document.documentElement.dataset.mevsim, document.querySelector('.place').innerHTML.length]); await q.clock.runFor(40000); const c = await q.evaluate(() => [document.documentElement.dataset.mevsim, document.querySelector('.place').innerHTML.length]); ok('oyun açıkken ay dönünce harita da dönüyor', a[0] === 'guz' && c[0] === 'kis' && a[1] !== c[1], JSON.stringify([a, c])); await son(q);
    },
    async ayar() {
      const p = await open({ mevsim: 'kis' }); await p.evaluate(() => parentPanel('set')); ok('veli panelinde 6 seçenek', await p.locator('[data-mv]').count() === 6); const S = {};
      for (const k of [...M4, 'yok', 'oto']) { await p.click(`[data-mv=${k}]`); const r = await p.evaluate(() => ({ m: document.documentElement.dataset.mevsim || '', s: JSON.parse(localStorage.pandalingo2).set.mevsim, sec: document.querySelectorAll('[data-mv][aria-pressed=true]').length, serit: getComputedStyle(document.documentElement).getPropertyValue('--mevsim').length, yer: document.querySelector('.place').innerHTML, bugun: Mevsim.ay() })); S[k] = r.yer; ok(`${k} seçiliyor, kaydoluyor`, r.s === k && r.sec === 1 && r.m === (k === 'yok' ? '' : k === 'oto' ? r.bugun : k) && (r.serit > 50) === (k !== 'yok'), r.m); }
      ok('beş harita da birbirinden farklı', new Set([...M4, 'yok'].map(k => S[k])).size === 5); await p.click('[data-mv=yok]'); await p.click('.vp [data-x]'); await p.waitForTimeout(700);
      ok('kapalıyken hiçbir şey uçuşmuyor, giysi ve şerit yok', await p.evaluate(() => !Mevsim.parca && getComputedStyle(document.querySelector('#tabs'), '::before').content === 'none' && !Object.keys(Rig.giysi('cat', {})).length) && !await p.evaluate(boya)); await son(p);
      const q = await open({ mevsim: 'guz' }); await q.evaluate(() => Subjects.maths()); await q.waitForTimeout(500); const zemin = () => q.evaluate(() => document.documentElement.dataset.mevsim + document.querySelector('.mx-panda').innerHTML), g = await zemin(); await q.evaluate(() => parentPanel('set')); await q.click('[data-mv=kis]'); await q.click('.vp [data-x]'); await q.waitForTimeout(600); ok('matematik ana sayfası da değişiyor', g !== await zemin() && await q.evaluate(() => Mevsim.parca) > 5);
      await q.evaluate(() => { D.set.mevsim = 'bozuk'; applyTheme(); }); ok('bozuk ayar tarihe döner', await q.evaluate(() => document.documentElement.dataset.mevsim === Mevsim.ay())); await son(q);
    },
    async durur() {
      const p = await open({ mevsim: 'kis' }), n = async (ad, dur) => { await p.waitForTimeout(700); const r = [await p.evaluate(() => Mevsim.parca), await p.evaluate(boya)]; ok(ad, dur ? !r[0] && !r[1] : r[0] > 5 && r[1] > 100, r.join(' ')); };
      await n('haritada yağıyor'); await p.evaluate(() => { window.LL = new Lesson({ steps: [{ type: 'intro', w: 'cat' }], unit: UNITS[4], onEnd() {} }); }); await n('derste duruyor', 1); await p.evaluate(() => { document.querySelectorAll('section.lesson').forEach(e => e.remove()); document.body.classList.remove('in-lesson'); }); await n('dersten dönünce yeniden');
      await p.evaluate(() => { window.VP = parentPanel(); }); await n('veli panelinde duruyor', 1); await p.click('.vp [data-x]'); await n('panel kapanınca yeniden'); for (const k of ['again', 'quest', 'album', 'wear']) { await p.click(`#tabs [data-k=${k}]`); await n(`${k} sekmesinde yok`, 1); } await p.click('#tabs [data-k=path]'); await n('yol sekmesinde yeniden');
      await p.evaluate(() => Subjects.home()); await n('açılışta var'); ok('açılışta yazıların arkasında', await p.evaluate(() => document.querySelector('#mev').parentElement.matches('.choose') && getComputedStyle(document.querySelector('#mev')).zIndex === '-1')); await p.evaluate(() => Subjects.maths()); await n('matematik haritasında var'); await p.evaluate(() => MathSchool.start('MAT.2.3.1')); await n('matematik dersinde duruyor', 1); await p.evaluate(() => Subjects.english()); await n('İngilizceye dönünce yeniden');
      await p.evaluate(() => { D.set.lessMotion = true; document.documentElement.dataset.calm = true; }); await n('“Hareketi azalt” açılınca duruyor', 1); ok('harita yine mevsiminde', await p.evaluate(() => document.documentElement.dataset.mevsim === 'kis')); await son(p);
      const q = await open({ mevsim: 'guz' }, { calm: true }); ok('cihaz “hareketi azalt” diyorsa hiç başlamıyor', await q.evaluate(() => !Mevsim.parca)); await son(q);
      // Tema başlığının yazısı örtülmesin
      await Promise.all(M4.map(async m => { const p = await open({ mevsim: m }); let k = 0; for (let i = 0; i < 12; i++) { k += await p.evaluate(boya, true); await p.waitForTimeout(150); } ok(`${m}: tema başlığının üstü boş`, !k, k); await son(p); }));
    },
    async boy() {
      const B = [[320, 568, 'light'], [360, 600, 'dark'], [392, 760, 'light'], [780, 360, 'light'], [820, 1180, 'dark'], [1180, 820, 'light']], L = B.flatMap(b => M4.map(m => [...b, m]));
      const tek = async ([w, h, t, m]) => { const p = await open({ mevsim: m, unlock: true }, { w, h, tema: t }), r = await p.evaluate(async () => {
        const v = $('#view'), box = e => e.getBoundingClientRect(), c = box($('#mev')), a = box(v), o = { tasma: Math.max(innerWidth > 340 ? v.scrollWidth - v.clientWidth : 0, document.documentElement.scrollWidth - innerWidth), otur: Math.abs(c.top - a.top) + Math.abs(c.left - a.left) + Math.abs(c.width - v.clientWidth) + Math.abs(c.height - v.clientHeight), dokun: 0, sekme: 0 };
        for (const n of $$('.node')) { v.scrollTop = 0; v.scrollTop = box(n).top - box(v).top - v.clientHeight * .5; const q = box(n); if (document.elementFromPoint((q.left + q.right) / 2, (q.top + q.bottom) / 2)?.closest('.node') !== n) o.dokun++; }
        for (const n of $$('#tabs button')) { const q = box(n); if (document.elementFromPoint((q.left + q.right) / 2, q.top + 4)?.closest('button') !== n) o.sekme++; } o.serit = parseFloat(getComputedStyle($('#tabs'), '::before').height); return o; });
        ok(`${w}x${h} ${t} ${m}`, !r.tasma && r.otur < 2 && !r.dokun && !r.sekme && r.serit > 10 && r.serit < 25, JSON.stringify(r)); await son(p); };
      await Promise.all([0, 1, 2].map(async k => { for (let i = k; i < L.length; i += 3) await tek(L[i]); }));
      const p = await open({ mevsim: 'kis', unlock: true }), n = p.locator('.node.now'); await n.click(); await p.waitForTimeout(500); ok('kar yağarken durağa dokununca açılıyor', await p.evaluate(() => !!$('.sheet,.lesson,.vp,.pop'))); await son(p);
    },
    async giysi() {
      const p = await open({ mevsim: 'kis' }), r = await p.evaluate(() => {
        const o = {}, e = document.createElement('div'); document.body.append(e); const ciz = (w, d = {}) => { const r = new Rig(e, w, d), s = e.innerHTML; r.play('cheer', 1); r.step(.02); r.step(.02); r.destroy(); return s; };
        const ust = s => s.match(/data-top="">(.*?)<\/g><\/g>\s*<g>/s)?.[1] ?? s; const seed = s => s.replace(/r\d+(?=[a-z])/g, 'r'); D.set.mevsim = 'yok'; const Y = Object.fromEntries(['panda', 'fox', 'rabbit', 'turtle', 'cat'].map(w => [w, seed(ciz(w))]));
        o.bozuk = []; o.ayni = []; o.cocuk = []; o.bos = []; o.atki = [];
        for (const m of ['kis', 'bahar', 'yaz', 'guz']) { D.set.mevsim = m; const S = new Set(); for (const w in Y) { const s = ciz(w); if (/undefined|NaN|\[object/.test(s)) o.bozuk.push(m + w); if (seed(s) === Y[w]) o.ayni.push(m + w); S.add(seed(s)); } if (S.size !== 5) o.ayni.push(m);
          for (const [h, id] of [['crown', '#ffc93d'], ['astro', '#bfe8ff'], ['frog', '#5fcf6e']]) { ciz('panda'); const r = new Rig(e, 'panda', { hat: h }), t = e.querySelector('[data-top]').innerHTML, k = document.createElement('div'); k.innerHTML = '<svg><g>' + Rig.HATS[h] + '</g></svg>'; if (k.querySelectorAll('path,circle').length !== e.querySelectorAll('[data-top] path,[data-top] circle').length) o.cocuk.push(m + h); r.destroy(); }
          { const r = new Rig(e, 'panda', { hat: 'bos' }); if (e.querySelectorAll('[data-top] path').length !== 2) o.bos.push(m); r.destroy(); } { const r = new Rig(e, 'panda', { scarf: '#ff00aa' }); if (e.style.getPropertyValue('--scarf') !== '#ff00aa' || !e.innerHTML.includes('var(--scarf')) o.atki.push(m); r.destroy(); } { const r = new Rig(e, 'panda', { scarf: 'dots' }); if (!e.querySelector('pattern')) o.atki.push(m + 'desen'); r.destroy(); } }
        e.remove(); return o; });
      ok('20 giysi çiziliyor, bozuk yok', !r.bozuk.length, r.bozuk.join()); ok('her karakter her mevsimde farklı giyiniyor', !r.ayni.length, r.ayni.join()); ok('çocuğun seçtiği şapka öncelikli', !r.cocuk.length, r.cocuk.join()); ok('“Şapkasız” seçilirse şapka yok', !r.bos.length, r.bos.join()); ok('atkı rengi ve deseni her mevsimde çocuğunki', !r.atki.length, r.atki.join()); await son(p);
    },
    async dolap() {
      const p = await open({ mevsim: 'kis' }); await p.click('#tabs [data-k=wear]'); const s = () => p.evaluate(() => ({ ad: $$('.item b').slice(0, 2).map(x => x.textContent), on: $('.item.on').dataset.v, n: $$('.podium [data-top] path').length, k: JSON.parse(localStorage.pandalingo2).wear.hat }));
      const a = await s(); ok('kayıttaki çocuk mevsimlik giyiyor', a.on === 'none' && a.ad.join() === 'Mevsimlik,Şapkasız' && a.n > 2, JSON.stringify(a)); await p.click('.item[data-v=bos]'); const c = await s(); ok('Şapkasız seçiliyor', c.on === 'bos' && c.k === 'bos' && c.n === 2, JSON.stringify(c));
      await p.reload(); await p.waitForSelector('.node'); await p.click('#tabs [data-k=wear]'); ok('yeniden açınca duruyor', (await s()).on === 'bos'); await p.click('.item[data-v=none]'); ok('mevsimliğe dönüyor', (await s()).n > 2); await son(p);
      const q = await open({ mevsim: 'yok' }); await q.click('#tabs [data-k=wear]'); ok('süsler kapalıyken dolap eskisi gibi', await q.evaluate(() => $$('.item b')[0].textContent === 'Şapkasız' && !$('.item[data-v=bos]') && $('.item.on').dataset.v === 'none')); await son(q);
    },
    async hiz() { // node mevsim.cjs hiz kis : süssüz ile karşılaştırır, sırayla. 1x sayfanın iş yükü, 6x kare sayısı, 20x önlem. Bulutta ekran kartı yok, telefon bundan hızlıdır
      const olc = async (m, rate, bekle = 1200) => { const p = await open({ mevsim: m }), c = await p.context().newCDPSession(p); await c.send('Performance.enable'); await c.send('Emulation.setCPUThrottlingRate', { rate }); await p.waitForTimeout(bekle); const al = async () => { const x = (await c.send('Performance.getMetrics')).metrics, g = k => x.find(y => y.name === k).value; return [g('TaskDuration'), g('Timestamp')]; }; const a = await al(), f = await p.evaluate(() => new Promise(r => { let n = 0; const t = performance.now(), k = () => { n++; performance.now() - t < 3000 ? requestAnimationFrame(k) : r(n / 3); }; k(); })), z = await al(), e = await p.evaluate(() => [Mevsim.parca, Mevsim.kademe]); await son(p); return { yuk: Math.round((z[0] - a[0]) / (z[1] - a[1]) * 100), fps: Math.round(f), parca: e[0], kademe: e[1] }; };
      const m = process.argv[3] || 'kis', Y = await olc('yok', 1), A = await olc(m, 1); ok(`${m}: normal hızda ek yük en çok 8 puan`, A.yuk - Y.yuk <= 8 && A.fps >= 55 && !A.kademe, JSON.stringify([Y, A]));
      const Y6 = await olc('yok', 6), A6 = await olc(m, 6); ok(`${m}: 6 kat yavaş işlemcide akıcılığın en az %60’ı kalıyor`, A6.fps >= Y6.fps * .6, JSON.stringify([Y6, A6]));
      const A20 = await olc(m, 20, 14000); ok(`${m}: çok yavaş cihazda önlem devrede`, A20.kademe > 0, JSON.stringify(A20));
    },
  };
  for (const k of Object.keys(T)) if (!ONLY || ONLY === k) await T[k]();
  ok('hata yok', !errs.length, errs.join(' | ')); await b.close(); console.log(bad ? `${bad} SORUN` : 'HEPSİ TAMAM'); process.exit(bad ? 1 : 0);
})();
