// Soru başlığı (tek ya da iki satır) altındaki balona, karaktere ya da kartlara değiyor mu?  node baslik.cjs
// Bulunan hata: 320 piksellik telefonda "Boncuk Öğretmen ne diyor? Tekrar et" iki satıra inince balonun kenarına biniyordu.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); let bad = 0, n = 0;
  await Promise.all([[320, 568], [360, 640], [390, 780], [820, 1180]].map(async ([w, h]) => {
    const c = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce', serviceWorkers: 'block' }), p = await c.newPage(); p.on('pageerror', e => { bad++; console.log('HATA', e.message); });
    await p.goto((process.env.URL || 'http://localhost:8765/pandalingo2/') + '?deneme=9y'); await p.waitForTimeout(500);
    const r = await p.evaluate(async () => {
      Sound.say = async () => {}; Store.d.tips = Object.fromEntries('hi help pick hear build buildtr dictate pairs speak recall spell first yesno chat blank name pop move intro meet got oku yeni sen cevap ad yas dikte'.split(' ').map(x => [x, 9])); const out = []; let n = 0;
      for (const id of ['u1l11', 'u1l12', 'u4l9', 'u5l11', 'u2l1']) {
        const u = UNITS.find(u => u.lessons.some(l => l.id === id)), l = u.lessons.find(l => l.id === id);
        for (const s of Make.lesson(l, u, false)) {
          document.querySelectorAll('.welcome,.sheet,section.lesson').forEach(x => x.remove()); const L = new Lesson({ steps: [s, s], title: 'x', unit: u, id: 'deneme', onEnd() {} }); L.canSpeak = true; await wait(120);
          const st = $$('.step').at(-1), q = st && $('.qsay', st); if (!q) continue; n++;
          const yazi = $('span', q).getBoundingClientRect(), alt = [...st.children].filter(e => e.tagName !== 'H2' && !e.classList.contains('badge')).flatMap(e => [e, ...$$('.bubble,.card,.who', e)]).map(e => e.getBoundingClientRect()).filter(r => r.height && r.bottom > yazi.bottom && r.left < yazi.right && r.right > yazi.left), ust = Math.min(...alt.map(r => r.top)), tas = st.scrollHeight - st.clientHeight;
          if (ust < yazi.bottom - 1) out.push(`${id} ${s.type} çakışma ${Math.round(yazi.bottom - ust)}px: ${q.innerText.slice(0, 40)}`); if (tas > 1) out.push(`${id} ${s.type} taşma ${tas}px`);
        }
      }
      return { n, out };
    });
    n += r.n; bad += r.out.length; console.log(r.out.length ? 'SORUN' : 'TAMAM', `${w}x${h}: ${r.n} ekranda başlık balona değmiyor, içerik taşmıyor`, [...new Set(r.out)].slice(0, 8).join(' | ')); await c.close();
  }));
  console.log('denetlenen', n, '| sorun', bad); await b.close(); process.exit(bad || n < 300 ? 1 : 0);
})();
