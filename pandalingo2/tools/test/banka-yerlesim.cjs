// Soru bankası: her seviyenin her soru biçimi farklı ekranlarda sığıyor mu? node tools/test/banka-yerlesim.cjs en boy [koyu] [test=6]
const { ac, izle } = require('./banka-el.cjs');
(async () => {
  const [w = 390, h = 844, koyu = 0, kac = 6] = process.argv.slice(2).map(Number), { b, p, errors } = await ac({ width: w, height: h, dark: !!koyu, set: { narrate: false } }); await izle(p);
  const r = await p.evaluate(async kac => {
    const out = [], W = innerWidth, H = innerHeight, bek = () => new Promise(r => requestAnimationFrame(r)), R = e => e.getBoundingClientRect(), gor = e => { const r = R(e); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; }; let n = 0, ad = '';
    const not = x => out.push(ad + ' ' + x), don = (a, b) => Math.min(R(a).right, R(b).right) - Math.max(R(a).left, R(b).left) > 3 && Math.min(R(a).bottom, R(b).bottom) - Math.max(R(a).top, R(b).top) > 3;
    const sayfa = async s => { ad = s; await bek(); if (document.documentElement.scrollWidth > W) not('sayfa yana kayıyor'); const f = document.querySelector('.mx-field'); if (f && f.scrollWidth > f.clientWidth + 1) not('alan yana taşıyor'); if (f && R(f).width < W - 1) not('alan ekranı doldurmuyor'); for (const e of document.querySelectorAll('#view button,#view b,#view small')) { if (!gor(e)) continue; const r = R(e); if (r.left < -1 || r.right > W + 1) not('kenardan taşıyor ' + e.textContent.slice(0, 30)); if (e.matches('button') && (r.width < 43.5 || r.height < 43.5)) not('küçük düğme ' + (e.textContent || e.ariaLabel).slice(0, 30)); if (e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).overflow === 'hidden') not('kesik yazı ' + e.textContent.slice(0, 30)); } };
    Subjects.maths(); await sayfa('konular'); for (const k of MathBank.KONU) { MathPractice.konu(k.id); await sayfa('konu ' + k.id); }
    MathPractice.basla('top.1'); await bek(); const T = window.__T, F = T.el; T.halfDone = T.retryNote = true;
    for (const id of Object.keys(MathBank.SEV)) {
      const gorulen = new Map(); for (let t = 0; t < kac; t++) for (const k of MathBank.test(id, t * 7919 + 3)) { const c = k.split('~')[1], q = MathBank.kur(k), g = c + (q.story ? Math.ceil(q.story.length / 24) : '') + (q.pic ? 'r' : ''); if (!gorulen.has(g)) gorulen.set(g, k); }
      for (const k of gorulen.values()) {
        n++; ad = k; T.queue = [{ type: 'mat', k, src: k, n: 0 }, { type: 'mat', k, src: k, n: 0 }]; T.i = 0; T.done = 0; T.locked = false; T.panel.dataset.k = ''; await T.next(); await bek(); const box = T.box, alt = R(T.go).top;
        const dugme = [...box.querySelectorAll('button')].filter(gor), kutu = [...box.querySelectorAll('h2 span,.moyku,.mresim,.mdenk,.mtablo,.mdogru')].filter(gor);
        for (const e of [...dugme, ...kutu]) { const r = R(e), s = (e.textContent || e.className).trim().slice(0, 30); if (r.left < -.5 || r.right > W + .5) not('yandan taşıyor: ' + s); if (r.bottom > alt + 1) not('alt düğmenin altında: ' + s); if (r.top < 0) not('üstten taşıyor: ' + s); }
        for (const e of dugme) { const r = R(e); if ((r.width < 43.5 || r.height < 43.5) && !e.matches('.myuva')) not(`küçük düğme ${e.textContent} ${Math.round(r.width)}×${Math.round(r.height)}`); if (e.scrollWidth > e.clientWidth + 2 && e.textContent) not('düğme yazısı sığmıyor: ' + e.textContent); }
        const ayri = [...box.querySelectorAll('h2 span,.mipucu,.moyku,.mresim,.mdenk,.mtablo,.opt,.key,.tile,.mdogru')].filter(gor); for (let i = 0; i < ayri.length; i++) for (let j = i + 1; j < ayri.length; j++) if (!ayri[i].contains(ayri[j]) && !ayri[j].contains(ayri[i]) && don(ayri[i], ayri[j])) not(`üst üste: ${ayri[i].className || ayri[i].textContent} / ${ayri[j].className || ayri[j].textContent}`);
        for (const s of box.querySelectorAll('.mgor .mresim svg,.opt svg')) { const r = R(s); if (r.width < 44 || r.height < 30) not(`resim küçük ${Math.round(r.width)}×${Math.round(r.height)}`); }
        for (const s of box.querySelectorAll('.moyku')) { const px = parseFloat(getComputedStyle(s).fontSize); if (px < 15) not('yazı küçük ' + px); }
        const et = [...box.querySelectorAll('.mray b')]; for (let i = 1; i < et.length; i++) if (R(et[i]).left < R(et[i - 1]).right) not(`doğru etiketleri çakışıyor ${et[i - 1].textContent} ${et[i].textContent}`);
        // yanlış cevap paneli: ekrana sığmalı, doğru cevap panelin altında kalmamalı
        const q = T.s.q, v = q.kind === 'pick' ? q.choices.find(x => !q.check(x).ok) : q.kind === 'type' ? (q.solution === 1 ? 2 : 1) : q.kind === 'line' ? q.from : [...q.solution].reverse(); await T.result(v); T.panel.getAnimations({ subtree: true }).forEach(a => a.finish()); await bek(); const pr = R(T.panel); if (pr.top < 0 || pr.bottom > H + 1) not(`panel taşıyor ${Math.round(pr.top)}–${Math.round(pr.bottom)}`); const m = T.panel.querySelector('.msg'); if (m.scrollWidth > m.clientWidth + 1 || R(m).bottom > R(T.go).top + 2 && R(m).right > R(T.go).left + 2) not('panel yazısı sığmıyor'); T.onGo = null; F.classList.remove('res-no', 'res-ok'); 
      }
    }
    return { n, out };
  }, kac); const say = {}; for (const x of r.out) { const a = x.replace(/^\S+ /, '').replace(/[\d.]+/g, '#').slice(0, 60); (say[a] ||= []).push(x); }
  console.log(`${w}x${h}${koyu ? ' koyu' : ''}: ${r.n} ekran, ${r.out.length} sorun`, errors.length ? errors : ''); for (const l of Object.values(say).slice(0, 14)) console.log('  ', l.length + '×', l[0]);
  if (r.out.length || errors.length || r.n < 100) process.exitCode = 1; await b.close();
})().catch(e => { console.log(e.message); process.exit(1); });
