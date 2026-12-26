// Bütün cümlelerin tanıtım ekranı ("Cümleyi tanı"): parçalar kapalıyken ve açılınca sığıyor mu, yazı taşıyor mu, her parçanın anlamı ve DEVAM ET açılıyor mu?
// Kelimeyle kurulan cümlede (whole: false) doğru taşların hepsi var mı, ekran sığıyor mu?   node meet.cjs [en,boy] [light|dark]   (boy verilmezse beş ekran birden)
// Not: hoparlörün görünmeyen dokunma payı scrollWidth'i büyütür; taşma bu yüzden yazının kendi yerinden ölçülür.
const { chromium } = require('playwright'), [, , BOY = '', TEMA = 'light'] = process.argv;
(async () => {
  const b = await chromium.launch(); let bad = 0, toplam = 0;
  await Promise.all((BOY ? [BOY.split(',').map(Number)] : [[320, 568], [360, 600], [390, 844], [820, 1180], [844, 390]]).map(async ([w, h]) => {
    const c = await b.newContext({ viewport: { width: w, height: h }, colorScheme: TEMA, reducedMotion: 'reduce', hasTouch: true, serviceWorkers: 'block' }), p = await c.newPage(); p.on('pageerror', e => { bad++; console.log('HATA', e.message); });
    await p.addInitScript(() => { const t = { hi: 1, help: 9, got: 9 }; 'meet build dictate buildtr'.split(' ').forEach(k => { t[k] = 9; }); localStorage.pandalingo2 = JSON.stringify({ v: 1, tips: t, set: { speak: false } }); });
    await p.goto('http://localhost:8765/pandalingo2/'); await p.waitForTimeout(500);
    const r = await p.evaluate(async () => {
      Sound.say = async () => {}; const out = [], S = [...new Map(UNITS.flatMap(u => u.lessons.flatMap(l => l.sentences.map(s => [s[0], [s, l, u]])))).values()]; let n = 0, ders;
      /** Yazısı kutusundan taşan, ekrandan ya da düğmenin altına çıkan, birbirine binen parçalar */
      const bak = ad => {
        const st = $$('.step').at(-1), go = $('[data-go]').getBoundingClientRect(), kot = []; n++;
        for (const e of $$('button:not(.qsay),.mean,.bubble,.part', st)) { const r = e.getBoundingClientRect(); if (!r.width) continue; if (r.left < -1 || r.right > innerWidth + 1) kot.push(e.className + ' ekrandan taşıyor'); if (r.bottom > go.top + 1 && r.right > go.left && r.left < go.right) kot.push(e.className + ' düğmenin altında'); const y = document.createRange(); y.selectNodeContents(e); for (const q of y.getClientRects()) if (q.width > 1 && (q.right > r.right + 1 || q.left < r.left - 1 || q.bottom > r.bottom + 2)) { kot.push(e.className + ' yazısı taşıyor'); break; } }
        const P = $$('.part', st).map(e => e.getBoundingClientRect()), B = $('.bubble', st)?.getBoundingClientRect(); P.forEach((a, i) => { P.slice(i + 1).forEach(b => { if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) kot.push('parçalar üst üste'); }); if (B && a.top < B.bottom - 1 && a.bottom > B.top && a.left < B.right && a.right > B.left) kot.push('parça balona biniyor'); });
        const tas = Math.max(...[...st.children].map(e => e.offsetTop + e.offsetHeight)) - st.clientHeight; if (tas > 0) kot.push('içerik sığmıyor ' + tas + 'px'); if (kot.length) out.push(`${ad}: ${[...new Set(kot)].join(', ')}`);
      };
      const ac = async (st, u, sec) => { if (ders) ders.close(); ders = new Lesson({ steps: [st, st], unit: u, onEnd() {} }); await wait(6); for (let k = 0; k < 50 && !$$(sec).length; k++) await wait(30); };
      for (const [s, l, u] of S) {
        await ac({ type: 'meet', en: s[0], tr: s[1], img: s[2] }, u, '.step .part'); bak('tanı ' + s[0]); $$('.step .part').forEach(x => x.click()); await wait(6); bak('tanı açık ' + s[0]);
        if (ders.go.disabled) out.push('DEVAM ET açılmadı ' + s[0]); if ($$('.step .mean span').some(x => !x.classList.contains('on'))) out.push('anlamı açılmayan parça var ' + s[0]);
        const st = Make.build(s, 'en', l.words, { whole: false }), T = [...st.tiles]; if (st.ans) { st.ans.forEach(a => { const i = T.indexOf(a); if (i < 0) out.push('taş eksik ' + s[0]); else T.splice(i, 1); }); if (st.tiles.length < 2) out.push('tek taş ' + s[0]); } if (st.tiles.some(y => y.includes('…'))) out.push('… taşı ' + s[0]);
        await ac(st, u, '.step .bank .tile'); bak('kelimeyle kur ' + s[0]);
      }
      ders.close(); return { n, out };
    });
    const sinir = h < 400 ? Math.ceil(r.n * .02) : 0, iyi = r.n > 500 && r.out.length <= sinir; if (!iyi) bad++; toplam += r.n; console.log(iyi ? 'TAMAM' : 'SORUN', `${w}x${h}: ${r.n} ekran sığıyor, parçalar açılıyor, taşlar tam`, `(kusur ${r.out.length}${sinir ? ', yan telefonda en çok ' + sinir : ''})`, r.out.slice(0, 12).join(' | ')); await c.close();
  }));
  console.log('denetlenen', toplam, '| sorun', bad); await b.close(); process.exit(bad ? 1 : 0);
})();
