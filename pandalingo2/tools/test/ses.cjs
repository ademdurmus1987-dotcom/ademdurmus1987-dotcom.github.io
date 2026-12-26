// Oyunda söylenen her sözün kaydı var mı?  node ses.cjs [parça] [toplam]   (TOHUM=sayı → başka rastgele kurulum)
// Her kelime, cümle ve sohbet kendi soru türlerinde açılır: hoparlörlere, altı çizili sözlere, taşlara ve şıklara dokunulur, yanlış ve doğru cevaplanır.
// Saat hızlandırılır ve ses çalınmaz; yalnızca hangi kaydın istendiği yazılır. Kaydı olmayan İngilizce sözü telefonun robot sesi okur, Türkçe söz ise sessiz kalır.
const { chromium } = require('playwright'), PART = +process.argv[2] || 0, PARTS_N = +process.argv[3] || 1, TOHUM = +process.env.TOHUM || 1;
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 392, height: 760 }, reducedMotion: 'reduce' }), errs = []; p.on('pageerror', e => errs.push('HATA ' + e.message));
  await p.addInitScript(seed => {
    const T = window.__T = window.setTimeout.bind(window), P = performance.now.bind(performance); window.setTimeout = (f, t = 0, ...a) => T(f, Math.min(t / 40, 60), ...a); performance.now = () => P() * 40; // 40 kat hızlı
    let x = seed; Math.random = () => { x = x + 0x6D2B79F5 | 0; let t = Math.imul(x ^ x >>> 15, 1 | x); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const t = { hi: 1, got: 1, help: 9, look: 2 }; 'intro meet pick hear build dictate pairs speak spell first yesno chat blank name pop move recall'.split(' ').forEach(k => t[k] = 2); localStorage.pandalingo2 = JSON.stringify({ v: 1, tips: t, set: { sfx: false, haptic: false, speak: true, theme: 'auto', unlock: true } });
  }, TOHUM * 1000 + PART);
  await p.goto('http://localhost:8765/pandalingo2/'); await p.waitForTimeout(600);
  const r = await p.evaluate(async ([PART, N]) => {
    const T = window.__T, tik = (ms = 6) => new Promise(r => T(r, ms)), ses = new Map(), sessiz = new Map(), takildi = [], tur = {}; let yer = '', say = 0;
    Sound.say = (w, l, t, o = {}) => { say++; const k = clipKey(w, l, t, o.slow ? 1 : 0); if (!ses.has(k)) ses.set(k, yer); o.onTick && o.onTick(1); return Promise.resolve(); };
    Sound.preload = () => {}; Mic.warm = () => {}; Mic.replay = async () => {}; let dogru = true; Mic.hear = async (t, { onStage }) => { onStage('listen'); await wait(200); onStage('think'); Mic.last = 1; const T = t.split(' '), h = dogru ? t : T.length > 1 ? T.slice(0, -1).join(' ') : 'banana'; return { heard: [h], ok: dogru && isMatch([h], t) }; };
    const dur = async (n = 2) => { let c = -1, k = 0, m = 0; while (k < n && m++ < 60) { await tik(); if (say === c) k++; else { k = 0; c = say; } } }, Q = s => $$('.step:not(.leaving) ' + s).filter(e => !e.disabled && !e.classList.contains('gone')), pick1 = a => a[Math.random() * a.length | 0];
    const dokun = async (e, sesli) => { const o = say; e.click(); if (sesli && say === o) { await tik(); const y = e.textContent.trim(); if (say === o && !/^an?$/i.test(y)) sessiz.set(y, yer); /* “a” ve “an” tek başına yanlış okunduğu için bilerek sessiz (parts.js) */ } else await tik(4); };
    /** Bir soruyu açar, `kac` kez yanlış sonra doğru cevaplar */
    const oyna = async (s, u, kac) => {
      const L = new Lesson({ steps: [s], unit: u, onEnd() {} }); L.halfDone = true; L.canSpeak = true; tur[s.type] = (tur[s.type] || 0) + 1; await dur();
      for (const e of Q('.qsay,.spk,.slow,.picsay,.introcard,.peek:not(.open)')) await dokun(e, true); for (const e of Q('.wd')) await dokun(e, true);
      for (let k = 0; k < 40 && !L.dead && L.i === 0; k++) {
        const t = s.type, bad = kac > L.tries, G = Q('.glow'), go = async () => { for (let i = 0; i < 40 && L.go.disabled && !L.locked; i++) await tik(); L.go.click(); await dur(); };
        if (t === 'intro') { await go(); continue; }
        if (t === 'meet') { for (const e of Q('.part')) { await dokun(e, true); await dur(); } await go(); continue; }
        if (t === 'move') { await go(); continue; }
        if (t === 'pop') { await dur(3); const w = s.ws[$$('.step:not(.leaving) .dots i').findIndex(x => x.classList.contains('now'))], K = Q('.kop'), y = K.filter(x => x.dataset.w !== w); if (kac-- > 0 && y.length) await dokun(pick1(y), false); else { const e = K.find(x => x.dataset.w === w); e && await dokun(e, false); } await dur(4); continue; }
        if (t === 'pairs') { const A = Q('.p0:not(.used)'), B = Q('.p1:not(.used)'); if (!A.length) { await dur(6); continue; } const a = pick1(A), e = kac-- > 0 && B.length > 1 ? pick1(B.filter(x => x.dataset.w !== a.dataset.w)) : B.find(x => x.dataset.w === a.dataset.w); await dokun(a, s.mode === 'audio'); await dokun(e, true); await dur(); continue; }
        if (t === 'speak') { dogru = kac-- <= 0; const m = Q('.mic')[0]; if (m) { m.click(); await dur(6); const h = Q('.hearme:not([hidden])')[0]; if (h) { h.click(); await dur(); } } continue; }
        const tek = { pick: '.card', name: '.opt', blank: '.opt', chat: '.opt', yesno: '.opt', first: '.key' }[t], olur = e => { const x = e.textContent; return t === 'pick' ? s.opts[$$('.step:not(.leaving) .card').indexOf(e)] === s.w : t === 'yesno' ? e.classList.contains('yes') === s.yes : t === 'chat' ? x.startsWith(s.d[2]) : t === 'first' ? x === s.w[0] : x === s.w; };
        if (tek) { const E = Q(tek), y = E.filter(e => !olur(e)); await dokun(bad && y.length ? pick1(y) : E.find(olur), ['name', 'blank', 'chat'].includes(t)); }
        else if (t === 'spell') { if (G.length) while (Q('.glow').length) await dokun(Q('.glow')[0]); else { const bos = $$('.step:not(.leaving) .slot:not(.full)').length, tam = $$('.step:not(.leaving) .slot').length; for (let i = tam - bos; i < tam; i++) { const K = Q('.key:not(.used)'), e = !bad && K.find(x => x.textContent === s.w[i]) || K.at(-1); await dokun(e); await dur(1); } } }
        else { // taşlar
          if (G.length) while (Q('.glow').length) await dokun(Q('.glow')[0], s.dir === 'en');
          else { const B = () => Q('.bank .tile'), all = B().map(x => x.textContent), kolay = s.easy && [...s.easy.ans].sort().join() !== [...s.ans].sort().join() && s.easy.ans.every(x => all.includes(x)) && L.tries > 1, ans = kolay ? s.easy.ans : s.ans, bas = $$('.step:not(.leaving) .line .tile').length;
            if (bad) for (const x of shuffle(B()).slice(0, 1 + Math.random() * all.length | 0)) await dokun(x, s.dir === 'en'); else for (const w of ans.slice(bas)) { const e = B().find(x => x.textContent === w); if (e) await dokun(e, s.dir === 'en'); } }
        }
        if (!L.locked) { L.go.click(); await dur(3); } if (L.el.classList.contains('coaching')) { await dur(8); L.go.click(); await dur(2); }
      }
      await dur(3); if (L.i === 0 && !L.dead) takildi.push(yer); Sound.stop(); L.dead = true; clearTimeout(L.idleT); L.el.remove(); document.body.classList.remove('in-lesson'); $$('.sheet,.wtip,.combo').forEach(e => e.remove());
    };
    const words = Object.keys(WORDS), birim = w => UNITS.find(u => u.id === WORDS[w].unit), D = UNITS.flatMap(u => u.lessons.flatMap(l => l.dialogs.map(d => [d, u]))), S = UNITS.flatMap(u => u.lessons.flatMap(l => l.sentences.map(s => [s, l, u]))), isler = [];
    const kel = { pick: w => Make.pick(w, false), hear: w => Make.pick(w, true), name: w => Make.name(w), spell: w => ({ type: 'spell', w }), first: w => ({ type: 'first', w }), yesno: w => ({ type: 'yesno', w, show: Make.others(w, 1)[0], yes: false }), speak: w => ({ type: 'speak', en: w, tr: WORDS[w].tr, img: WORDS[w].img, recall: true }), intro: w => ({ type: 'intro', w }) };
    words.forEach((w, i) => { const K = Object.keys(kel); [0, 3].forEach(a => { const k = K[(i + a) % K.length]; isler.push([`${w} ${k}`, () => kel[k](w), birim(w), i % 4]); }); if (i % 4 === 0) { const ws = [w, ...Make.others(w, 3)]; isler.push([`${w} balon`, () => Make.pop(ws), birim(w), 2]); isler.push([`${w} eşleme`, () => ({ type: 'pairs', ws, mode: i % 8 ? 'audio' : 'tr' }), birim(w), 1]); } });
    S.forEach(([s, l, u], i) => { const k = { meet: () => ({ type: 'meet', en: s[0], tr: s[1], img: s[2] }), en: () => Make.build(s, 'en', l.words, i % 2 ? { whole: false } : {}), tr: () => Make.build(s, 'tr', l.words), dictate: () => ({ ...Make.build(s, 'en', l.words), type: 'dictate' }), blank: () => Make.blank(s, l.words), speak: () => ({ type: 'speak', en: s[0], tr: s[1], img: s[2], recall: i % 2 === 0 }) }; (PARTS[partKey(s[0])] ? ['meet', 'en', ['tr', 'dictate', 'blank', 'speak'][i % 4]] : ['en', ['tr', 'dictate', 'blank', 'speak'][i % 4]]).forEach((t, a) => isler.push([`${s[0]} ${t}`, k[t], u, (i + a) % 4])); });
    D.forEach(([d, u], i) => isler.push([`${d[0]} sohbet`, () => Make.talk ? Make.talk(d, u) : { type: 'chat', d, who: u.host }, u, i % 4])); MOVES.forEach((m, i) => i % 3 === 0 && isler.push([`${m[0]} hareket`, () => ({ type: 'move', go: MOVES.slice(i, i + 3) }), UNITS[0], 0]));
    let n = 0; for (const [ad, kur, u, kac] of isler.filter((_, i) => i % N === PART)) { yer = ad; const s = kur(); if (!s) continue; n++; await oyna(s, u, kac); }
    // derslerin kartındaki sözler, hikâyeler
    for (const [i, x] of ALL.entries()) { if (i % N !== PART) continue; yer = x.id + ' kart'; if (x.k === 'lesson') { openNode(x, document.body); await tik(12); for (const e of $$('.sheet [data-w]')) await dokun(e, true); $$('.sheet').forEach(e => e.remove()); }
      if (x.k === 'story') { yer = x.id + ' hikâye'; let bitti = 0; const H = new Story(x.u, () => bitti = 1, () => {}); for (let k = 0; k < 400 && !bitti; k++) { await tik(); const o = $$('.sask .opt', H.el).filter(e => !e.disabled && !e.classList.contains('good')); if (o.length && !H.b.onclick?.done) for (const e of o) { e.click(); await tik(16); } $$('.sline:last-child .spk', H.el).forEach(e => e.click()); if (!H.b.disabled) H.b.click(); } if (!bitti) takildi.push(yer); H.el.remove(); document.body.classList.remove('in-lesson'); } }
    const ix = await fetch('audio/index.json', { cache: 'no-store' }).then(r => r.json()), var_ = new Set(Object.entries(ix).flatMap(([p, v]) => p === '#' ? [] : Object.keys(v)));
    return { n, tur, istenen: ses.size, yok: [...ses].filter(([k]) => !var_.has(k)), sessiz: [...sessiz], takildi, okunmayan: [...new Set(Object.values(PARTS).flat().map(x => x[0]).filter(t => !WORDS[t] && !PART_SAY[partKey(t)]))] };
  }, [PART, PARTS_N]);
  r.yok.forEach(([k, y]) => errs.push(`KAYIT YOK ${k} (${y})`)); r.sessiz.forEach(([t, y]) => errs.push(`SESSİZ dokunuş “${t}” (${y})`)); r.takildi.forEach(y => errs.push('takıldı: ' + y)); r.okunmayan.forEach(t => errs.push('parçanın sesi yok: ' + t));
  console.log(errs.length ? 'SORUN' : 'TAMAM', `parça ${PART}/${PARTS_N}`, r.n, 'soru', JSON.stringify(r.tur), 'istenen kayıt', r.istenen); errs.slice(0, 40).forEach(x => console.log(' -', x)); await b.close(); process.exit(errs.length ? 1 : 0);
})();
