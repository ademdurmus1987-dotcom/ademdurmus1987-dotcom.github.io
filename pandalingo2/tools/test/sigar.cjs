// Cümle dizme: her cümle, iki dilde, dar telefonlarda bütün taşlarıyla ekrana sığmalı. node sigar.cjs [adres]
const { chromium } = require('playwright'), assert = require('assert/strict');
const url = process.argv[2] || 'http://localhost:8765/pandalingo2/', errors = [];
(async () => {
  const b = await chromium.launch();
  try {
    await Promise.all([[320, 568, 0], [360, 640, 0], [780, 360, 0], [568, 320, .02]].map(async ([width, height, pay]) => {
      const c = await b.newContext({ serviceWorkers: 'block', hasTouch: true, reducedMotion: 'reduce', viewport: { width, height } }), p = await c.newPage(); p.on('pageerror', e => errors.push(e.message));
      await p.addInitScript(() => { const t = { hi: 1, help: 9 }; 'build dictate buildtr'.split(' ').forEach(k => t[k] = 2); localStorage.pandalingo2 = JSON.stringify({ v: 1, tips: t, set: { speak: false } }); });
      await p.goto(url); await p.waitForTimeout(400);
      const r = await p.evaluate(async () => {
        const T = [...new Map(UNITS.flatMap(u => u.lessons.flatMap(l => l.sentences.map(s => [s[0], [s, l]])))).values()], tasan = []; let bakilan = 0; Store.d.cards = 1;
        for (const [s] of T) D.met[partKey(s[0])] = 1; for (const w of Object.keys(WORDS)) D.w[w] = { b: 2, ok: 2, no: 0, t: Date.now(), g: 2 };
        for (const [s, l] of T) for (const dir of ['tr', 'en']) {
          window.ders && ders.close(); const st = Make.build(s, dir, l.words, { whole: true }); window.ders = new Lesson({ steps: [st], onEnd() {} }); await new Promise(q => setTimeout(q, 8)); for (let k = 0; k < 60 && !$('.step .bank .tile'); k++) await new Promise(q => setTimeout(q, 40));
          const step = $$('.step').at(-1), go = $('[data-go]').getBoundingClientRect().top, taslar = $$('.bank .tile', step).map(x => x.getBoundingClientRect()); bakilan++; // son taş düğmenin altına girmez, sağdan taşmaz, soru kaymaz
          if (taslar.some(x => x.bottom > go || x.right > innerWidth + 1) || Math.max(...[...step.children].map(c => c.offsetTop + c.offsetHeight)) > step.clientHeight) tasan.push(`${s[0]} (${dir}): ${st.tiles.join(' · ')}`);
        }
        return { bakilan, tasan };
      });
      assert.ok(r.bakilan > 250, `bakılan ${r.bakilan}`); assert.ok(r.tasan.length <= r.bakilan * pay, `${width}x${height}: ${r.tasan.length} taşan\n${r.tasan.slice(0, 8).join('\n')}`); console.log('TAMAM', `${width}x${height}`, r.bakilan, 'cümle ekranı, taşan', r.tasan.length); await c.close();
    }));
    assert.deepEqual(errors, []); console.log('TAMAM tarayıcı hatası yok.');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
