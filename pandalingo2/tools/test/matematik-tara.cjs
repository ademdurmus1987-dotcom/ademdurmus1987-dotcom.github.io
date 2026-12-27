// Her soru, her turda, yalnızca dokunarak doğru cevaplanabiliyor mu? (soruya doğrudan gider, dersi baştan oynamaz)
//   URL=… node tools/test/matematik-tara.cjs [ilk tur-son tur] [parça/toplam]    örnek: 4-11 1/8
const { ac, soru, el } = require('./matematik-el.cjs');
(async () => {
  const [a, z = a] = (process.argv[2] || '0-3').split('-').map(Number), [part, of] = (process.argv[3] || '1/1').split('/').map(Number), { b, p, errors, all } = await ac(), E = el(p), bad = []; let n = 0; p.setDefaultTimeout(2500);
  await p.evaluate(() => { Subjects.maths(); }); const isler = []; for (let t = a; t <= z; t++) for (const m of all) isler.push([m.code, t]);
  for (const [code, t] of isler.filter((_, i) => i % of === part - 1)) {
    const say = await p.evaluate(([c, t]) => { D.math.runs = {}; D.math.records = {}; D.math.practice = { [c]: { count: t, answers: [] } }; MathSchool.start(c); return MathSchool.lessons(c, t).length; }, [code, t]);
    for (let i = 0; i < say; i++) {
      await p.evaluate(([c, i]) => { const M = MathSchool, r = D.math.runs[c], s = M.lessons(c, r.seed); r.answers = s.slice(0, i).map(x => ({ id: x.id, rep: x.rep, test: x.assessed !== false, independent: true, answer: x.solution })); r.redo = []; r.step = { i, attempts: 0, helped: false, state: {}, value: null, correct: false }; M.start(c); }, [code, i]);
      const q = await soru(p); n++;
      try { await E.gir(q); const ok = await p.evaluate(c => { const r = D.math.runs[c], s = MathSchool.lessons(c, r.seed)[r.step.i]; return [s.check(r.step.value).ok, !document.querySelector('[data-check]').disabled, r.step.value]; }, code); if (!ok[0] || !ok[1]) bad.push([code, t, q.id, 'girilen kabul edilmedi', JSON.stringify(ok[2])]); }
      catch (e) { bad.push([code, t, q.id, e.message.split('\n')[0]]); }
    }
  }
  bad.slice(0, 20).forEach(x => console.log('  SORUN', x.join(' '))); console.log(bad.length || errors.length ? `SORUN ${bad.length} ${errors.slice(0, 3)}` : 'TAMAM', `tur ${a}-${z} parça ${part}/${of}: ${n} soru, ${E.taps} dokunuş`); await b.close(); process.exit(bad.length || errors.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
