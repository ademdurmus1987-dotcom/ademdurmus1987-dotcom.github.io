// Tema manzaraları ve dolabın yeni ürünleri.  node scene.cjs [boyut|tema|dolap|kayit|hiz]   (OUT=klasör → görüntüler, URL=adres)
const { chromium } = require('playwright'), OUT = process.env.OUT, URL = process.env.URL || 'http://localhost:8765/pandalingo2/', ONLY = process.argv[2];
let bad = 0; const ok = (t, v, x = '') => { if (!v) bad++; console.log(v ? 'TAMAM' : 'SORUN', t, x); };
(async () => {
  const b = await chromium.launch(), errs = [];
  const open = async (save = {}, w = 392, h = 760, tema = 'light') => {
    const c = await b.newContext({ viewport: { width: w, height: h }, colorScheme: tema, deviceScaleFactor: OUT ? 2 : 1 }), p = await c.newPage(); p.setDefaultTimeout(9000); p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(s => { if (!localStorage.pandalingo2) localStorage.pandalingo2 = JSON.stringify(s); }, { v: 1, tips: { hi: 1 }, ...save }); await p.goto(URL); await p.waitForTimeout(500); return p;
  };
  /* Sayfada çalışır: taşma, yolun duraklardan geçmesi, süslerin çakışması, duraklara dokunabilme */
  const look = () => {
    const v = $('#view'), box = e => e.getBoundingClientRect(), hit = (a, b, m) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > m && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > m;
    const art = e => { const s = [...e.querySelectorAll('svg *')].filter(x => x.getBBox && !x.closest('defs,clipPath')).map(box); return { left: Math.min(...s.map(x => x.left)), right: Math.max(...s.map(x => x.right)), top: Math.min(...s.map(x => x.top)), bottom: Math.max(...s.map(x => x.bottom)) }; };
    const out = { tasma: v.scrollWidth - v.clientWidth, yer: $$('.place').length, yol: $$('.road svg').length, sus: $$('.prop').length, cakisma: [], uzak: 0, bosluk: 0, dokun: 0 };
    UNITS.forEach(u => {
      const s = $('#' + u.id), pr = $$('.prop', s).map(art), no = $$('.node', s).map(box), de = $$('.deco', s).map(box), g = box($('.place svg > rect', s)), pl = box($('.place', s)); if (g.left > pl.left || g.right < pl.right) out.bosluk++;
      pr.forEach((a, i) => { if (no.some(x => hit(a, x, 2)) || de.some(x => hit(a, x, 14)) || pr.some((c, j) => j > i && hit(a, c, 6))) out.cakisma.push(u.id + ':' + i); });
      const road = $$('.road svg path, .road svg ellipse', s).flatMap(x => { if (x.tagName === 'ellipse') { const q = box(x); return [[(q.left + q.right) / 2, (q.top + q.bottom) / 2]]; } const L = x.getTotalLength(); if (L < 400) return []; const m = x.getScreenCTM(); return Array.from({ length: 300 }, (_, i) => { const q = x.getPointAtLength(L * i / 299).matrixTransform(m); return [q.x, q.y]; }); });
      no.forEach(x => { const cx = (x.left + x.right) / 2, cy = (x.top + x.bottom) / 2; if (!road.some(q => Math.hypot(q[0] - cx, q[1] - cy) < 45)) out.uzak++; });
    });
    for (const n of $$('.node')) { v.scrollTop = 0; v.scrollTop = box(n).top - box(v).top - v.clientHeight * .6; const q = box(n), e = document.elementFromPoint((q.left + q.right) / 2, (q.top + q.bottom) / 2); if (e?.closest('.node') !== n) out.dokun++; }
    return out;
  };
  const T = {
    async boyut() {
      await Promise.all([[360, 600, 'light'], [360, 780, 'light'], [392, 760, 'light'], [392, 760, 'dark'], [820, 1180, 'light'], [1180, 820, 'dark'], [780, 360, 'light'], [932, 430, 'dark']].map(async ([w, h, t]) => {
        const p = await open({}, w, h, t), r = await p.evaluate(look);
        ok(`${w}x${h} ${t}`, !r.tasma && r.yer === 6 && r.yol === 6 && r.sus > 50 && !r.cakisma.length && !r.uzak && !r.bosluk && !r.dokun, JSON.stringify(r));
        if (OUT) for (const i of [1, 5]) { await p.evaluate(i => { $('#view').scrollTop = $('#u' + i).offsetTop; }, i); await p.waitForTimeout(400); await p.screenshot({ path: `${OUT}/m-${w}x${h}-${t}-${i}.png` }); }
        await p.context().close();
      }));
      const p = await open(), o = () => p.evaluate(() => ({ w: $('#u3 .road svg').getAttribute('width'), t: $('#u3 .trail').clientWidth, n: $$('.road').length })), a = await o();
      await p.setViewportSize({ width: 760, height: 392 }); await p.waitForTimeout(400); const c = await o(); ok('ekran dönünce yol yenileniyor', a.w !== c.w && +c.w === c.t && c.n === 6, JSON.stringify([a, c])); await p.context().close();
    },
    async tema() {
      const p = await open(), o = () => p.evaluate(() => ({ z: $('#u1').style.background, y: Math.round($('#view').scrollTop), t: document.documentElement.dataset.theme }));
      await p.evaluate(() => { $('#view').scrollTop = 3000; }); const a = await o(); await p.click('.gear'); await p.click('[data-th=dark]'); await p.waitForTimeout(300); const c = await o();
      ok('gece seçilince manzara da gece, yer aynı', a.z !== c.z && c.t === 'dark' && Math.abs(a.y - c.y) < 2, JSON.stringify([a, c])); ok('ayar penceresi açık kaldı', await p.locator('.sheet [data-th=dark]').isVisible());
      await p.click('[data-th=auto]'); await p.emulateMedia({ colorScheme: 'dark' }); await p.waitForTimeout(300); ok('telefon geceye geçince manzara da geçiyor', (await o()).z === c.z);
      await p.emulateMedia({ colorScheme: 'light' }); await p.waitForTimeout(300); ok('gündüze dönüyor', (await o()).z === a.z); await p.context().close();
    },
    async dolap() {
      const NEW = { hat: ['straw', 'beret', 'chef', 'phones', 'frog', 'kavuk', 'astro'], specs: ['heart', 'hero'], scarf: ['stripe', 'dots', 'rainbow'], back: ['bag', 'shell', 'cape', 'wings', 'rocket'] };
      await Promise.all(Object.entries(NEW).map(async ([k, L]) => {
        const p = await open({ bamboo: 5000 }), raf = async () => { await p.click('#tabs [data-k=wear]'); await p.click(`.wear .seg [data-k=${k}]`); }; await raf();
        for (const x of L) {
          const price = await p.evaluate(([k, x]) => SHOP[k].find(i => i[0] === x)[2], [k, x]), was = await p.evaluate(() => D.bamboo); await p.click(`.item[data-v="${x}"]`);
          const r = await p.evaluate(([k, x]) => ({ b: D.bamboo, on: $(`.item[data-v="${x}"]`).classList.contains('on'), w: JSON.parse(localStorage.pandalingo2).wear[k] }), [k, x]); await p.click(`.item[data-v="${x}"]`);
          const again = await p.evaluate(() => D.bamboo); ok(`${k}/${x} alınıyor, ikinci kez ücret yok`, was - r.b === price && again === r.b && r.on && r.w === x, `${price} bambu`);
        }
        ok(`${k} Panda'nın üstünde`, await p.evaluate(k => k === 'scarf' ? !!$('.podium pattern') : $('.podium ' + { hat: '[data-top]', specs: '[data-specs]', back: '[data-back]' }[k]).innerHTML.length > 50, k)); if (OUT) await p.screenshot({ path: `${OUT}/dolap-${k}.png` });
        await p.reload(); await p.waitForTimeout(400); ok(`${k} yeniden açınca duruyor`, await p.evaluate(([k, x]) => D.wear[k] === x, [k, L.at(-1)]));
        await raf(); const first = k === 'scarf' ? '#16b8a6' : 'none'; await p.click(`.item[data-v="${first}"]`); ok(`${k} çıkarılıyor`, await p.evaluate(([k, f]) => D.wear[k] === f, [k, first])); await p.context().close();
      }));
      const p = await open({ bamboo: 100 }); await p.click('#tabs [data-k=wear]'); await p.click('.wear .seg [data-k=back]'); await p.click('.item[data-v=rocket]'); ok('bambu yetmezse alınmıyor', await p.evaluate(() => D.bamboo === 100 && D.wear.back === 'none' && !D.own.includes('b:rocket')));
      const ids = await p.evaluate(() => Object.entries(SHOP).flatMap(([k, l]) => l.map(i => (k === 'scarf' ? 'c' : k[0]) + ':' + i[0]))); ok('ürün adları çakışmıyor', new Set(ids).size === ids.length, ids.length); await p.context().close();
    },
    async kayit() { // eski sürümün kaydı aynen kalmalı
      const old = { bamboo: 777, xp: 900, done: { u1l1: { n: 2, best: 100 }, u1l2: { n: 1, best: 90 } }, wear: { hat: 'crown', specs: 'star', scarf: '#6a5af0' }, own: ['h:none', 's:none', 'c:#16b8a6', 'h:crown', 's:star', 'c:#6a5af0'], w: { hello: { b: 3, ok: 3, no: 0, t: 1 } } }, p = await open(old);
      const r = await p.evaluate(() => { Store.save(); return JSON.parse(localStorage.pandalingo2); }); ok('eski kayıt bozulmuyor', r.bamboo === 777 && r.xp === 900 && JSON.stringify(r.done) === JSON.stringify(old.done) && JSON.stringify(r.own) === JSON.stringify(old.own) && r.w.hello.b === 3 && r.wear.hat === 'crown' && r.wear.specs === 'star' && r.wear.scarf === '#6a5af0', JSON.stringify(r.wear));
      await p.click('#tabs [data-k=wear]'); ok('eski ürünler giyili', await p.locator('.item.on[data-v=crown]').count() === 1); await p.context().close();
    },
    async hiz() {
      const p = await open(), c = await p.context().newCDPSession(p); await c.send('Emulation.setCPUThrottlingRate', { rate: 6 });
      const r = await p.evaluate(async () => { const a = []; for (let i = 0; i < 7; i++) { const t = performance.now(); render(); $('#view').offsetHeight; a.push(performance.now() - t); await new Promise(q => setTimeout(q, 60)); } return a.sort((x, y) => x - y).map(Math.round); });
      ok('yol, 6 kat yavaş işlemcide (ms)', r[3] < 700, r.join(' ')); console.log('öğe sayısı', await p.evaluate(() => document.querySelectorAll('*').length)); await p.context().close();
    },
  };
  for (const k of Object.keys(T)) if (!ONLY || ONLY === k) await T[k]();
  ok('hata yok', !errs.length, errs.join(' | ')); await b.close(); console.log(bad ? `${bad} SORUN` : 'HEPSİ TAMAM'); process.exit(bad ? 1 : 0);
})();
