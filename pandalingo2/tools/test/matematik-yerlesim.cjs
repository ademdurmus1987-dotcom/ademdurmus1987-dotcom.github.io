// Her dersin her ekranı, üç hâliyle (soru, yanlıştan sonraki ipucu, doğru cevabın gösterilmesi): taşma, üst üste binme, dokunma alanı, küçük yazı, kesik yazı.
//   node tools/test/matematik-yerlesim.cjs [390x844,844x390,…] [ders kodları] · TUR=0,1 · KOYU=1
const { ac } = require('./matematik-el.cjs');
const BOY = (process.argv[2] || '844x390,360x800,390x844,1180x820,820x1180,1024x768,320x568,360x640,740x360').split(','), ONLY = process.argv[3]?.split(','), TUR = (process.env.TUR || '0,1').split(',').map(Number);
(async () => {
  let bad = 0;
  await Promise.all(BOY.map(async boy => {
    const [width, height] = boy.split('x').map(Number), { b, p, errors, all } = await ac({ width, height, dark: !!process.env.KOYU }); let ekran = 0; const l = [];
    for (const { code } of all) { if (ONLY && !ONLY.includes(code.slice(6))) continue; const r = await p.evaluate(([code, turlar]) => {
      const out = []; let n = 0; const W = innerWidth, H = innerHeight, d = MathSchool.data(), kes = x => x.trim().replace(/\s+/g, ' ').slice(0, 34);
      const gor = e => { const c = getComputedStyle(e); return c.visibility !== 'hidden' && c.display !== 'none' && +c.opacity > .05 && e.getClientRects().length > 0; };
      function olc(ad) {
        n++; const F = document.querySelector('.mx-frame'), not = x => out.push(ad + ' ' + x); if (!F) return not('ekran yok');
        const R = e => e.getBoundingClientRect(), ust = R(F.querySelector('.mx-foot')).top, dugme = [...F.querySelectorAll('button')].filter(gor), kutu = [...F.querySelectorAll('.mq-story,.mq-ask,.mq-table,.mq-pad,.mq-opts,.mq-tiles,.mq-line,.mq-pic:not([hidden]),.mx-feedback,.mx-talk h2,.pn-badge,.op-head,.gx-scene:not([hidden])')].filter(gor);
        for (const e of [...dugme, ...kutu]) { const r = R(e); if (r.left < -.5 || r.right > W + .5 || r.top < -.5 || r.bottom > H + .5) not(`taşıyor: ${e.className || e.dataset.q || e.dataset.gx || e.dataset.pn || e.dataset.op || e.dataset.pik} “${kes(e.textContent)}” ${[r.left, r.top, r.right, r.bottom].map(Math.round)}`); }
        for (const e of dugme) { const r = R(e); if (r.width < 43.5 || r.height < 43.5) not(`küçük düğme “${kes(e.textContent || e.ariaLabel || '')}” ${Math.round(r.width)}×${Math.round(r.height)}`); if (e.scrollWidth > e.clientWidth + 2 && !e.querySelector('svg,canvas')) not(`düğmede yazı sığmıyor “${kes(e.textContent)}”`); }
        const z = F.querySelector('.mx-zone,.mx-work'); for (const e of dugme.filter(x => x.closest('.mx-zone'))) if (R(e).bottom > ust + 3) not(`alt düğmelerin altında kalıyor “${kes(e.textContent || e.ariaLabel || '')}” ${Math.round(R(e).bottom)} > ${Math.round(ust)}`);
        const ayri = [...dugme, ...kutu.filter(e => e.matches('.mq-story,.mq-ask,.mq-table,.mx-feedback,.mq-pic,.mx-talk h2'))].filter(e => !e.disabled); for (let i = 0; i < ayri.length; i++) for (let j = i + 1; j < ayri.length; j++) { const a = ayri[i], c = ayri[j]; if (a.contains(c) || c.contains(a)) continue; const q = R(a), w = R(c), x = Math.min(q.right, w.right) - Math.max(q.left, w.left), y = Math.min(q.bottom, w.bottom) - Math.max(q.top, w.top); if (x > 3 && y > 5) not(`üst üste: “${kes(a.textContent || a.className)}” / “${kes(c.textContent || c.className)}” ${Math.round(x)}×${Math.round(y)}`); }
        const it = document.createTreeWalker(F, NodeFilter.SHOW_TEXT); for (let t; t = it.nextNode();) { if (!/[\p{L}\p{N}]/u.test(t.data)) continue; const e = t.parentElement; if (e.closest('svg') || !gor(e)) continue; const f = parseFloat(getComputedStyle(e).fontSize); if (f < 12.9) not(`küçük yazı “${kes(t.data)}” ${f}px`); const g = document.createRange(); g.selectNodeContents(t); const w = t.data.trim().split(/\s+/); if (e.closest('button') && w.length === 1 && !/^[\d.,?]+$/.test(w[0]) && g.getClientRects().length > 1) not(`kelime bölünüyor “${kes(t.data)}”`); }
        for (const s of F.querySelectorAll('.mq-pic:not([hidden])>svg,.mq-art button>svg,.gx-scene svg')) { if (!gor(s)) continue; const r = R(s); if (r.width < 40 || r.height < 24) not(`resim çok küçük ${Math.round(r.width)}×${Math.round(r.height)}`); }
      }
      for (const tur of turlar) MathSchool.lessons(code, tur).forEach((s, i, steps) => {
        const ilk = steps.slice(0, i).map(x => ({ id: x.id, rep: x.rep, test: x.assessed !== false, independent: true, attempts: 0, errors: [], answer: x.solution })), ad = `${code.slice(6)} t${tur} ${i + 1}:${s.id}`;
        const kur = (hal, x) => { d.runs[code] = { rev: 3, seed: tur, answers: [...ilk], redo: [], fixed: 0, combo: 0, step: { i, attempts: 0, helped: false, state: {}, value: null, correct: false, ...x } }; if (x?.shown) d.runs[code].answers.push({ id: s.id, rep: s.rep, test: s.assessed !== false, shown: true, answer: null, attempts: 2, errors: [] }); MathSchool.start(code); if (JSON.stringify(d.runs[code]?.step.i) !== String(i)) out.push(ad + ' kayıt açılmadı ' + hal); document.getAnimations().forEach(a => { try { a.finish(); } catch (_) {} }); olc(ad + ' ' + hal); };
        kur('soru'); kur('ipucu', { attempts: 1, helped: true, level: 1, message: s.hint }); kur('cevap', { attempts: 2, helped: true, shown: true, message: MathSchool.truth(s) });
      });
      delete d.runs[code]; Store.save(); return { n, out };
    }, [code, TUR]); ekran += r.n; l.push(...r.out); }
    const once = new Map(); for (const x of l) { const k = x.replace(/ t\d+/, '').replace(/ \d+,.*$| \d+×\d+$/, ''); once.has(k) || once.set(k, x); }
    console.log(l.length || errors.length ? 'SORUN' : 'TAMAM', boy, ekran, 'ekran', l.length, 'bulgu', errors.slice(0, 3).join(' | ')); [...once.values()].slice(0, +process.env.LIST || 14).forEach(x => console.log('   ', x)); bad += l.length + errors.length; await b.close();
  }));
  console.log('sorun', bad); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
