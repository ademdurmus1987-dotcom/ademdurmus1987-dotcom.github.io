// Öğretmen Panda: her soru türünü bilerek yanlış cevaplar, basamakların ekranını alır.  node coach.cjs [genişlik yükseklik tema ad]
// INAT=1 → parlayana değil hep yanlışa dokunur (sonsuz döngü denetimi)
const { chromium } = require('playwright'); const [, , W = '392', H = '760', th = 'dark', tag = 'c'] = process.argv, OUT = process.env.OUT || '.', INAT = !!process.env.INAT;
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage({ viewport: { width: +W, height: +H }, colorScheme: th }); p.setDefaultTimeout(5000);
  const errs = [], T = n => p.waitForTimeout(n); p.on('pageerror', e => errs.push(e.stack.slice(0, 250)));
  await p.addInitScript(() => { const t = { hi: 1, help: 9 }; 'intro meet pick hear build dictate pairs speak spell first ses fark resim sev var yesno chat blank oku yeni sen dikte'.split(' ').forEach(k => t[k] = 2); const w = {}; ['pencil case', 'glue', 'scissors'].forEach(k => w[k] = { b: 1, ok: 1, no: 0, t: 1 }); localStorage.pandalingo2 = JSON.stringify({ v: 1, tips: t, w }); });
  await p.goto('http://localhost:8765/pandalingo2/'); await T(500);
  await p.evaluate(() => {
    Sound.boot(); window.said = []; const o = Sound.say; Sound.say = (w, l, t, x) => { said.push(l + ':' + t); return o(w, l, t, x); };
    const all = UNITS.flatMap(u => u.lessons.flatMap(l => l.sentences.map(s => [s, l]))), F = k => all.find(([s]) => partKey(s[0]).startsWith(k)), B = (k, dir, words, o) => Make.build(F(k)[0], dir, words, o);
    window.STEPS = {
      pick: () => ({ type: 'pick', w: 'cat', audio: false, opts: ['dog', 'cat', 'bird', 'fish'] }), hear: () => ({ type: 'pick', w: 'cat', audio: true, opts: ['dog', 'cat', 'bird', 'fish'] }),
      blank: () => Make.blank(F('the book is red')[0], F('the book is red')[1].words), first: () => ({ type: 'first', w: 'cat' }), spell: () => ({ type: 'spell', w: 'cat' }), spelllong: () => ({ type: 'spell', w: 'Wednesday' }),
      build: () => B('the pencil case', 'en', ['glue', 'scissors'], { whole: false, extra: 1 }), buildtr: () => B('the pencil case', 'tr', ['glue', 'scissors'], { whole: false, extra: 1 }), parts: () => B('i have twenty', 'en', ['glue'], { whole: true, extra: 0 }),
      dictate: () => ({ ...B('the pencil case', 'en', [], { whole: false, extra: 0 }), type: 'dictate' }), yesno: () => ({ type: 'yesno', w: 'cat', show: 'dog', yes: false }), chat: () => ({ type: 'chat', d: UNITS[0].lessons[0].dialogs[0], who: UNITS[0].host }),
      chatresim: () => { const u = UNITS[5]; return Make.talk(u.lessons.flatMap(l => l.dialogs).find(d => d.img), u); }, duy: () => Make.soru('Sorry!', 'duy'), sec: () => Make.soru('Can I come in?', 'sec'), yeni: () => Make.yeni(YENI.find(y => y.en === 'She is in the library.')), oku: () => ({ ...Make.oku('cat'), opts: ['dog', 'cat', 'bird', 'fish'] }), sen: () => Make.sen(OWN.find(o => /feel/.test(o.q))), dikte: () => ({ type: 'spell', w: 'cat', dikte: true }), ses: () => ({ type: 'ses', ses: 'b', bas: 'book', dogru: 'bird', opts: ['cat', 'bird', 'fish', 'turtle'] }), fark: () => ({ type: 'ses', fark: true, ses: 'b', dogru: 'fish', opts: ['book', 'bird', 'fish', 'boy'] }), kalip: () => Make.build(F('are there any bananas')[0], 'en', F('are there any bananas')[1].words, { from: F('are there any bananas')[1].sentences }) };
  });
  const q = '.step:not(.leaving) ', only = process.env.TUR && process.env.TUR.split(',');
  for (const k of await p.evaluate(() => Object.keys(STEPS))) {
    if (only && !only.includes(k)) continue;
    await p.evaluate(k => { document.querySelector('section.lesson')?.remove(); said.length = 0; window.LL = new Lesson({ steps: [STEPS[k]()], unit: UNITS[0], onEnd() {} }); LL.halfDone = true; }, k); await T(900);
    const log = []; let st = 0;
    for (let n = 1; n < 16; n++) {
      const I = await p.evaluate(() => ({ dead: LL.dead, tries: LL.tries, s: LL.s })); if (I.dead) break; const s = I.s, glow = !INAT && await p.$(q + '.glow');
      const free = { pick: '.card', blank: '.opt', first: '.key', ses: '.card', yesno: '.opt', chat: '.opt', duy: '.opt', sec: '.opt' }[s.type];
      if (free) {
        if (glow) await p.click(q + '.glow');
        else { const i = await p.evaluate(([sel, s]) => { const E = [...document.querySelectorAll(sel)]; return E.findIndex((e, i) => { if (e.classList.contains('gone')) return false; const t = e.textContent; return s.type === 'duy' ? t !== SOZ.get(s.en).tr : s.type === 'sec' ? t !== s.en : s.type === 'ses' ? s.opts[i] !== s.dogru : s.type === 'pick' ? s.opts[i] !== s.w : s.type === 'yesno' ? /EVET/.test(t) !== s.yes : s.sen ? !s.sen.some(x => t.startsWith(x)) : s.type === 'chat' ? !t.startsWith(s.d[2]) : t !== (s.type === 'first' ? s.w[0] : s.w); }); }, [q + free, s]); await p.click(i < 0 ? (s.sen ? q + free + ':not(.gone)' : q + '.glow') : q + free + ` >> nth=${i}`); }
      } else if (glow || (s.type === 'spell' && await p.$(q + '.glow'))) { while (await p.$(q + '.glow')) { await p.click(q + '.glow'); await T(300); } }
      else if (s.type === 'spell') { const m = await p.evaluate(() => [document.querySelectorAll('.step:not(.leaving) .slot:not(.full)').length]); for (let g = 0; g < m[0]; g++) { const c = await p.locator(q + '.key:not(.used)').count(); if (!c) break; await p.locator(q + '.key:not(.used)').nth(c - 1).click(); await T(300); } }
      else {
        const all = await p.$$eval(q + '.bank .tile', e => e.map(x => x.textContent)); let want = [...all].reverse();
        if (k === 'build' && !I.tries && !s.again) want = ['The', 'is', 'pencil', 'case', 'blue']; else if (k === 'dictate' && !I.tries && !s.again) want = ['blue', 'is', 'case', 'pencil', 'The']; else if (s.dir === 'tr') want = all.slice(0, I.tries ? 1 : 2); else if (k === 'parts' && !I.tries && !s.again) want = ['twenty', 'crayons'];
        if (INAT && !(await p.$(q + '.glow')) && want.join(' ') === s.ans.join(' ')) want = [...all];
        for (const w of want) { const i = await p.$$eval(q + '.bank .tile', (e, w) => e.findIndex(x => x.textContent === w), w); if (i >= 0) { await p.locator(q + '.bank .tile').nth(i).click(); await T(300); } }
        if (INAT) while (await p.$(q + '.tile.glow')) { await p.click(q + '.tile.glow'); await T(300); }
      }
      await T(150); if (!(await p.evaluate(() => LL.locked))) await p.click('.go'); await T(1300);
      const r = await p.evaluate(() => { const t = LL.panel.getBoundingClientRect().top, m = document.querySelector('.msg'), g = LL.go.getBoundingClientRect(); return { cls: LL.el.className.replace('lesson', '').trim(), msg: m.innerText.replace(/\n+/g, ' | '), go: LL.go.textContent, ov: m.scrollWidth - m.clientWidth > 1 || g.bottom > innerHeight || t < 0, hid: [...LL.main.lastElementChild.querySelectorAll('.good,.bad')].filter(e => e.getBoundingClientRect().bottom > t + 4).length }; });
      await p.screenshot({ path: `${OUT}/${tag}-${k}-${++st}.png` }); await T(process.env.HIZLI ? 200 : 4500);
      log.push(`   ${s.again ? '[BİR DAHA ' + s.type + '] ' : ''}${r.cls} «${r.msg}» [${r.go}] ses: ${(await p.evaluate(() => said.splice(0))).join(' / ')}${r.ov ? ' TAŞMA' : ''}${r.hid ? ' ÖRTÜLÜ:' + r.hid : ''}`);
      await p.click('.go'); await T(600);
      if (/res-soft/.test(r.cls)) await p.screenshot({ path: `${OUT}/${tag}-${k}-${st}r.png` }); else { await p.waitForFunction(() => LL.dead || (!LL.locked && document.querySelector('.step:not(.leaving)')), { timeout: 14000 }).catch(() => errs.push(k + ' takıldı')); await T(700); }
    }
    const end = await p.evaluate(() => ({ dead: LL.dead, i: LL.i, r: LL.right, w: LL.wrong, d: LL.done + '/' + LL.total })); if (!end.dead) errs.push(k + ' BİTMEDİ'); console.log(k, 'bitti:', end.dead, 'soru', end.i, 'doğru', end.r, 'yanlış', end.w, 'ilerleme', end.d); console.log(log.join('\n'));
  }
  console.log('hatalar', errs.length ? errs : 'yok'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
