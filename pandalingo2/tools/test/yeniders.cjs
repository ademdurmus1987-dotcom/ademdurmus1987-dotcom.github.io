// v21'de her şeyi bitirmiş çocuk v22'nin yeni derslerini haritada buluyor mu? “YENİ DERS” yazısı ve cümleli ders kartı yedi ekran boyunda sığıyor mu?  node yeniders.cjs   (OUT=klasör verilirse resim de çeker)
const { chromium } = require('playwright'), YENI = 'u1l11 u1l12 u2l15 u2l16 u3l13 u4l9 u5l10 u5l11 u6l13 u6l14 u6l15'.split(' '), E = [[320, 568], [360, 640], [390, 844], [768, 1024], [1024, 768], [844, 390], [568, 320]]; let bad = 0; const ok = (t, v, x = '') => { if (!v) bad++; console.log(v ? 'TAMAM' : 'SORUN', t, x); };
// Yazı tema şeridinin altında, ekranın içinde görünene kadar bekler (yüklü makinede açılış uzun sürer). Hiç görünmezse alttaki ölçü kalır
const gor = p => p.waitForFunction(() => { const s = document.querySelector('.start'), n = document.querySelector('.now'); if (!s || !n) return false; const a = s.getBoundingClientRect(); return a.top > n.closest('.unit').querySelector('.ubar').getBoundingClientRect().bottom - 1 && a.bottom < innerHeight; }, null, { timeout: 9000 }).catch(() => 0);
(async () => {
  const b = await chromium.launch();
  await Promise.all(E.map(async ([w, h]) => {
    const c = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce', hasTouch: true, isMobile: w < 1000, colorScheme: 'light' }), p = await c.newPage(); p.on('pageerror', e => ok('sayfa hatası', 0, e.message));
    await p.goto('http://localhost:8765/pandalingo2/'); await p.waitForFunction(() => typeof Lesson !== 'undefined' && document.readyState === 'complete'); await p.waitForTimeout(300);
    await p.evaluate(YENI => { ALL.filter(n => !YENI.includes(n.id)).forEach(n => { D.done[n.id] = { n: 1, best: 90, t: Date.now() - 864e5 }; if (n.k === 'lesson') n.l.words.forEach(w => D.w[w] = { b: 2, ok: 3, no: 0, t: Date.now() - 864e5 }); }); D.set.daily = 0; D.tips.hi = 1; Store.save(); }, YENI);
    await p.reload(); await gor(p);
    const out = [], say = [];
    for (const _ of YENI) {
      const r = await p.evaluate(async () => {
        const n = currentNode(), y = document.querySelector('.start'), a = y.getBoundingClientRect(), u = document.querySelector('.now').closest('.unit').querySelector('.ubar').getBoundingClientRect(), o = { id: n.id, yazi: y.textContent, tasma: a.left < 0 || a.right > innerWidth, gorunur: a.top > u.bottom - 1 && a.bottom < innerHeight, kapi: frontier() ? frontier().id : '-' };
        openNode(n, document.body); const s = document.querySelector('.sheet'); await new Promise(r => setTimeout(r, 200)); await Promise.all(s.getAnimations({ subtree: true }).filter(x => x.effect.getComputedTiming().iterations < 9).map(x => x.finished.catch(() => 0))); const K = [...s.querySelectorAll('.stk')], box = K[0].closest('.sheet > *') || s, G = s.querySelector('.btn').getBoundingClientRect();
        o.kart = K.map(x => x.querySelector(':scope > b').textContent); o.cumle = n.l.sentences.map(x => x[0]); o.dar = K.filter(x => { const q = x.getBoundingClientRect(), t = x.querySelector(':scope > b'); return q.left < 0 || q.right > innerWidth || t.scrollWidth > t.clientWidth + 1 || q.height < 44; }).length; o.dugme = G.bottom <= innerHeight + 1 && G.top >= 0; o.kayar = [...s.querySelectorAll('*'), s].some(x => x.scrollHeight > x.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(x).overflowY)); o.ust = Math.round(s.querySelector('h2').getBoundingClientRect().top);
        document.querySelectorAll('.sheet').forEach(x => x.remove()); D.done[n.id] = { n: 1, best: 90, t: Date.now() }; Store.save(); render(); focusNow(); return o;
      });
      await gor(p); say.push(r.id); if (r.yazi !== 'YENİ DERS') out.push(r.id + ' yazı ' + r.yazi); if (r.tasma) out.push(r.id + ' yazı taşıyor'); if (!r.gorunur) out.push(r.id + ' yazı görünmüyor'); if (r.kart.join() !== r.cumle.join()) out.push(r.id + ' kart cümleleri yok ' + JSON.stringify([r.kart, r.cumle])); if (r.dar) out.push(r.id + ' dar ' + r.dar); if (!r.dugme && !r.kayar) out.push(r.id + ' düğme ekran dışında'); if (r.ust < 0 && !r.kayar) out.push(r.id + ' başlık kesik ' + r.ust);
    }
    ok(`${w}x${h}: 11 yeni ders sırayla öneriliyor, yazısı ve kartı sığıyor`, !out.length && say.join() === YENI.join(), out.join(' | ') || ''); await p.evaluate(() => { delete D.done.u2l15; Store.save(); render(); focusNow(); }); await p.waitForTimeout(300); if (process.env.OUT) { await p.screenshot({ path: `${process.env.OUT}/harita-${w}.png` }); await p.evaluate(() => openNode(ALL.find(n => n.id === 'u6l13'), document.body)); await p.waitForTimeout(700); await p.screenshot({ path: `${process.env.OUT}/kart-${w}.png` }); } await c.close();
  }));
  await b.close(); console.log('sorun', bad); process.exit(bad ? 1 : 0);
})();
