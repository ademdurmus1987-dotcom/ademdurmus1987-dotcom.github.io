/* PandaLingo Matematik: dersin motoru.
   Ders = en çok 2 rehberli ekran + 10 puanlı soru (math/plan.js). İlk seferde yanlış ya da ipuçlu biten her soru,
   10 sorudan sonra yeni sayılarla geri gelir; düzelmeden ders bitmez. Geçme yalnızca ilk denemelere bakar. */
const MathSchool = (() => {
  'use strict';
  const camp = 'MAT.2.3.1', picnic = 'MAT.2.2.4', REV = 3, EASY = 3; // EASY: bu turdan sonra yardım baştan açıktır
  const catalog = () => window.MathWorlds;
  const lessons = (code, seed = 0) => window.MathPlan(code, seed);
  const data = () => D.math ||= { version: 1, records: {}, runs: {}, seconds: 0, last: camp };
  const lookup = code => catalog().find(x => x.code === code);
  const host = () => $('#mx') || $('#app').appendChild(h('<section id="mx" aria-label="Matematik"></section>'));
  let clean = [], started = null, turn = 0, rig;
  /* Bakış yalnızca gözleri oynatsın: yüz kayarken ağız yerinde kalır. */
  class Face extends Rig { draw() { super.draw(); const m = this.n.mouth, p = this.p; m?.setAttribute('transform', `${this.at ??= m.getAttribute('transform') || ''} translate(${(-p.lx * 3).toFixed(2)} ${(-p.ly * 2).toFixed(2)})`); } }
  const onCleanup = f => clean.push(f);
  function after(fn, ms) { const id = setTimeout(fn, ms); onCleanup(() => clearTimeout(id)); }
  /* Matematik süresi ayrı tutulur; İngilizce raporundaki çalışma süresine karışmaz. */
  function account() {
    if (started === null) return;
    const s = Math.min(1800, Math.max(0, (Store.clock() - started) / 1000)), d = Store.today();
    started = Store.clock(); data().seconds += s; d.mathSecs = (d.mathSecs || 0) + s;
  }
  function close() {
    turn++; account(); started = null; Store.save();
    for (const f of clean.splice(0)) f();
    Sound.stop(); Mic.stop(true); rig?.destroy(); rig = null;
    $('#mx')?.remove(); document.body.classList.remove('mx-playing');
  }
  for (const ev of ['pagehide', 'visibilitychange']) (ev === 'visibilitychange' ? document : window).addEventListener(ev, () => {
    if (started === null) return;
    account(); Store.save();
  });
  // Matematik sessiz de oynanır: ses inmemişse “Sesler gelmiyor” penceresi sorunun üstüne açılmaz (js/app.js).
  addEventListener('sesyok', e => { if ($('#mx')) e.stopImmediatePropagation(); });
  function draw(html) {
    close(); document.body.classList.add('mx-playing'); const el = host(); el.innerHTML = html;
    const panda = $('.mx-panda', el); if (panda) { rig = new Face(panda, 'panda', D.wear); if ($('.choose,.mx-world', el)) rig.play('wave', 2); }
    return el;
  }
  function speak(text, fallback) {
    if (!D.set.narrate && D.set.narrate !== undefined) return;
    const number = { '2': 'iki', '3': 'üç', '5': 'beş', '10': 'on', '12': 'on iki', '15': 'on beş', '16': 'on altı', '20': 'yirmi' };
    const line = number[text] || (window.MathClips?.[text] ? text : fallback);
    if (line) return Sound.say('panda', 'tr', line, { rig });
  }
  // Haritadaki öneri ile matematik kartının gösterdiği başlık aynı kalır.
  function focus(d = D.math) {
    const all = catalog(), last = lookup(d?.last), rec = d?.records || {};
    return (last && d.runs[last.code] && last) || all.find(m => rec[m.code]?.due <= Store.day()) || all.find(m => !rec[m.code]) || last || all[0];
  }
  const map = () => window.MathMap();

  /* ---------- yarım kalan ders ---------- */
  const blank = i => ({ i, attempts: 0, helped: false, state: {}, value: null, correct: false });
  /** Geri gelen soru: sonraki turların sayılarıyla; cevabı da bir öncekinden farklı olsun ki ezberden yazılmasın */
  function again(code, r) {
    const q = r.redo[0], at = k => lessons(code, r.seed + k).find(s => s.id === q.id); if (!q) return;
    let last = JSON.stringify(at(0)?.solution), n = 0, s;
    for (let k = 1; k < 12; k++) { s = at(k); const v = JSON.stringify(s?.solution); if (v !== last) { if (n++ === q.turn) return s; last = v; } }
    return s;
  }
  /** Kayıt (yedekten de gelebilir) bu sürümün dersine uyuyor mu? */
  function validRun(code, r) {
    if (!lookup(code) || r?.rev !== REV || !Number.isSafeInteger(r.seed) || r.seed < 0 || !Array.isArray(r.answers) || !Array.isArray(r.redo) || !r.step || !Number.isInteger(r.step.i) || r.step.i < 0 || !r.step.state || typeof r.step.state !== 'object') return false;
    const steps = lessons(code, r.seed), done = r.step.i + Number(!!(r.step.correct || r.step.shown) && r.step.i < steps.length);
    if (r.step.i > steps.length || r.answers.length !== Math.min(done, steps.length)) return false;
    if (!r.answers.every((a, i) => a?.id === steps[i].id && !!a.test === (steps[i].assessed !== false) && (a.shown || steps[i].check(a.answer).ok))) return false;
    if (!r.redo.every(q => steps.some(s => s.id === q?.id && s.assessed !== false) && Number.isInteger(q.turn) && q.turn >= 0 && q.turn < 1000)) return false;
    const now = steps[r.step.i] || again(code, r);
    return !r.step.correct || !!now && now.check(r.step.value).ok;
  }
  const fresh = (code, d = data()) => ({ rev: REV, seed: d.practice?.[code]?.count ?? d.records[code]?.count ?? 0, step: blank(0), answers: [], redo: [], fixed: 0, combo: 0 });
  const right = a => a.test && a.independent;
  const completed = (good, total) => total >= 5 && good * 5 >= total * 3; // 10’da 6

  function start(code, at) {
    const d = data(), meta = lookup(code); if (!meta) return map();
    if (!d.records[code] && typeof full === 'function' && full()) {
      return sheet('<h2>Bugünlük yeter!</h2><p>Eski etkinliklerini tekrar oynayabilirsin.</p>', [
        ['Bir ders daha (büyüğünle)', 'go', () => gate(() => { const t = Store.today(); t.free = (t.free || 0) + 1; Store.save(); setTimeout(() => start(code), 250); })], ['Kapat', 'link']]);
    }
    if (!validRun(code, d.runs[code])) d.runs[code] = fresh(code); // eski sürümden yarım kalan ders baştan başlar, biten dersler durur
    const r = d.runs[code], steps = lessons(code, r.seed); d.last = code;
    if (Number.isInteger(at) && steps[at]) { r.step = blank(at); r.answers = r.answers.slice(0, at); }
    go(meta, steps, r);
  }
  /** Sıradaki ekran: 10 soru → düzeltme turu → bitiş */
  function go(meta, steps, r) {
    if (steps[r.step.i]) return play(meta, steps, r, steps[r.step.i]);
    const a = r.answers.filter(x => x.test);
    if (!completed(a.filter(right).length, a.length)) return practise(meta, r);
    const s = again(meta.code, r); if (s) return play(meta, steps, r, s);
    finish(meta, r);
  }
  const truth = s => s.truth || (s.label && !Array.isArray(s.solution) && s.label(s.solution) ? `Doğrusu ${s.label(s.solution)}. ` : /^(number|string)$/.test(typeof s.solution) && (s.choices || typeof s.solution === 'number') ? `Doğrusu ${s.solution}. ` : 'Doğrusu şöyle. ') + (s.success || s.demo || '');

  function play(meta, steps, r, s) {
    const step = r.step, redo = step.i >= steps.length, q = redo ? r.redo[0] : null, easy = redo && q.turn >= EASY - 1;
    const total = redo ? r.fixed + r.redo.length : steps.length, no = redo ? r.fixed + 1 : step.i + 1, quick = !!s.kind;
    step.id = s.id;
    const label = redo ? 'Bir daha deneyelim' : s.assessed === false ? 'Birlikte yapalım' : '';
    const el = draw(`<div class="mx-frame${quick ? ' mx-quick' : ''}">
      <header class="mx-top"><button aria-label="Dersten çık" class="mx-icon" data-exit>${ICON.x}</button>
        <div class="mx-meter"><div><b>${esc(redo ? 'Düzeltme turu' : meta.name)}</b><span>${no} / ${total}</span></div>
        <div class="mx-track${redo ? ' mx-redo' : ''}" role="progressbar" aria-label="Ders" aria-valuenow="${no}" aria-valuemin="0" aria-valuemax="${total}"><i style="width:${no * 100 / total}%"></i></div></div></header>
      <div class="mx-play"><aside><div class="mx-panda"></div><div class="mx-talk">${label ? '<b>' + label + '</b>' : ''}<h2>${esc(s.prompt)}</h2></div></aside>
      <div class="mx-zone">${s.story && !quick ? '<p class="mq-story">' + MathQuick.lines(s.story) + '</p>' : ''}<div class="mx-work"></div></div></div>
      <footer class="mx-foot"><div class="mx-feedback" role="status" hidden></div><div class="mx-actions">
      <button data-help>İpucu</button><button class="btn go" data-check disabled>Kontrol et</button></div></footer></div>`);
    started = Store.clock();
    const my = turn, live = () => my === turn, zone = $('.mx-work', el), btn = $('[data-check]', el), help = $('[data-help]', el), panel = $('.mx-feedback', el);
    const save = () => { if (live()) { account(); Store.save(); } };
    let last = 0, blocked = 0, response;
    const message = (txt, type) => { panel.hidden = false; panel.className = 'mx-feedback ' + type; panel.innerHTML = (type === 'won' ? ICON.ok : ICON.target) + '<span>' + esc(txt) + '</span>'; };
    const over = () => step.correct || step.shown;
    const select = value => {
      if (!live() || over()) return;
      step.value = value; btn.disabled = value === null || value === undefined || value === '';
      if (!btn.disabled && step.attempts) panel.hidden = true;
      save();
    };
    const tick = () => { if (live() && performance.now() - last > 80) { last = performance.now(); sfx('tick'); Haptic('tick'); } };
    const api = { assist() { if (live() && !over()) { step.helped = true; save(); } }, root: zone, state: step.state, save, select, get value() { return step.value; }, get attempts() { return step.attempts; },
      say: text => live() && speak(text), tick, after: (fn, ms) => after(() => live() && fn(), ms), onCleanup };
    btn.disabled = step.value == null || step.value === '';
    response = s.mount(api) || {};
    if (!calm.matches) zone.animate([{ opacity: .3, translate: '30px 0' }, { opacity: 1, translate: '0 0' }], { duration: 240, easing: out });
    zone.addEventListener('pointerdown', e => rig?.look((e.clientX / innerWidth - .5) * 2, (e.clientY / innerHeight - .5) * 2));
    const updateBar = () => $('.mx-track', el).classList.toggle('hot', r.combo >= 3);
    updateBar();
    /** İpucu: önce kısa ipucu, ikinci dokunuşta çözüm yolu ve resim */
    function hint(n) {
      if (over()) return;
      step.helped = true; step.level = n; response.help?.(n);
      const msg = (n > 1 ? s.demo : s.hint) || s.hint || s.prompt; message(msg, 'help'); speak(msg, 'Olsun, birlikte öğreniyoruz!'); save();
    }
    help.onclick = () => hint(Math.min(2, (step.level || 0) + 1));
    $('[data-exit]', el).onclick = () => { Sound.stop(); sheet('<h2>Ara verelim mi?</h2><p>Buradan devam edebilirsin.</p>', [
      ['Devam et', 'go'], ['Haritaya dön', 'sun', map], ...(window.Subjects ? [['Ders değiştir', 'link', () => Subjects.home()]] : [])]); };
    function done() { zone.inert = true; help.hidden = true; btn.disabled = false; btn.textContent = 'Devam et'; message(step.message || s.success || 'Birlikte başardık!', step.shown ? 'help' : 'won'); updateBar(); }
    const record = () => {
      const near = estimate(s, step.errors?.[0]?.value ?? step.value), independent = !step.attempts && !step.helped && step.correct;
      const a = { id: s.id, rep: s.rep, transfer: !!s.transfer, test: s.assessed !== false, independent, attempts: step.attempts, help: step.helped, shown: !!step.shown, errors: step.errors || [], answer: step.shown ? null : step.value, detail: step.message, ...(near ? { estimates: [near] } : {}) };
      if (redo) {
        r.redo.shift();
        if (step.correct && (easy || independent)) r.fixed++; else r.redo.push({ id: q.id, turn: q.turn + 1 });
      } else { r.answers.push(a); if (a.test && !independent) r.redo.push({ id: s.id, turn: 0 }); }
      r.combo = independent ? r.combo + 1 : 0;
    };
    function next() { r.step = blank(redo ? steps.length : step.i + 1); save(); go(meta, steps, r); }
    function check() {
      if (!live() || btn.disabled || performance.now() < blocked) return;
      blocked = performance.now() + 270;
      if (over()) { if (redo) record(); return next(); }
      Sound.stop();
      const result = s.check(step.value);
      if (!result.ok) {
        step.attempts++; step.helped = true; r.combo = 0; (step.errors ||= []).push({ value: step.value, hint: result.hint || s.hint });
        rig?.play('think', 1.35); sfx('wrong', 1, .55); Haptic('bad');
        // Kolay turda cevap görünür; çocuk doğruyu kendisi girene kadar ekran kapanmaz.
        if (step.attempts < 2 || easy) {
          step.message = easy ? truth(s) : result.hint || s.hint || 'Bir daha deneyelim mi?';
          response.wrong?.(step.value, step.attempts); if (easy) response.help?.(2);
          message(step.message, 'help'); speak(step.message, 'Neredeyse oldu!');
        } else {
          step.shown = true; step.message = truth(s);
          if (response.reveal) response.reveal(); else { response.wrong?.(step.value, 2); response.help?.(2); }
          if (!redo) record();
          done(); speak(step.message, 'Olsun, birlikte öğreniyoruz!');
        }
      } else {
        step.correct = true; step.message = result.success || s.success;
        const first = !step.attempts && !step.helped; if (!redo) record();
        response.correct?.(step.value); done(); rig?.play('thumbs', 1.35); sfx('correct', 1, .68); Haptic('ok');
        if (!calm.matches) FX.burst(...center($('.mx-track', el)), 10, { v: 100, s: 4 });
        speak(step.message, !first ? 'Birlikte başardık!' : r.combo === 3 ? 'Çok iyi!' : null);
      }
      save();
    }
    btn.onclick = check;
    if (step.correct) { response.correct?.(step.value); done(); }
    else if (step.shown) { if (response.reveal) response.reveal(); else response.help?.(2); done(); }
    else if (easy) { response.help?.(2); step.helped = true; message(truth(s), 'help'); }
    else if (step.message) message(step.message, 'help');
    else if (step.level) hint(step.level);
    else if (redo && !r.fixed && !q.turn && !r.said) { r.said = 1; speak('', 'Hadi, takıldıklarımıza bir daha bakalım.'); }
    save();
  }
  /** Tahmin sorularında veli raporu için ilk tahmin ve gerçek sonuç */
  function estimate(s, v) {
    if (s.actual == null || !Number.isFinite(v)) return null;
    return { guess: v, actual: s.actual, near: !!s.check(v).ok };
  }

  const rule = Object.freeze({ min: 5, share: .8, reps: 2 }); // “kendi başına öğrendi” ölçüsü geçmeden daha sıkıdır
  function practise(meta, r) {
    const d = data(); (d.practice ||= {})[meta.code] = { count: r.seed + 1, answers: r.answers };
    delete d.runs[meta.code]; Store.save();
    const el = draw(`<div class="mx-end"><div class="mx-panda"></div><h1>Birlikte çalışalım</h1>
      <p>${esc(meta.name)} için yeni sorular seni bekliyor.</p>
      <button class="btn go" data-retry>Yeniden dene</button><button class="btn link" data-map>Haritaya dön</button></div>`);
    speak('', 'Olsun, birlikte öğreniyoruz!');
    $('[data-retry]', el).onclick = () => start(meta.code); $('[data-map]', el).onclick = map;
  }
  function finish(meta, r) {
    const d = data();
    if (!validRun(meta.code, r)) { delete d.runs[meta.code]; Store.save(); map(); toast('Kayıt tamamlanmadı. Etkinliği yeniden deneyelim.'); return; }
    const old = d.records[meta.code], a = r.answers.filter(x => x.test), good = a.filter(right);
    if (d.practice) delete d.practice[meta.code];
    const meets = a.length >= rule.min && good.length >= a.length * rule.share && new Set(good.map(x => x.rep)).size >= rule.reps && good.some(x => x.transfer);
    const day = Store.day(), learned = old?.learned || !!(meets && old?.passed && old.passed < day && r.seed > 0);
    const plan = !meets || !old?.plan ? [1, 3, 7].map(n => Store.day(n)) : old.plan.filter(t => t > day);
    d.records[meta.code] = { count: r.seed + 1, day, independent: good.length, total: a.length, learned, passed: old?.passed || (meets ? day : null), plan, due: plan[0] || Store.day(14), answers: r.answers };
    if (!old) { D.bamboo += 15; const t = Store.today(); t.mathN = (t.mathN || 0) + 1; }
    delete d.runs[meta.code]; Store.save();
    const fixed = r.fixed;
    const el = draw(`<div class="mx-end"><div class="mx-panda"></div><h1>Ders bitti!</h1><h2>${esc(meta.name)}</h2>
      <div class="mx-score"><b>${good.length} / ${a.length}</b><span>ilk denemede doğru</span></div>
      ${fixed ? `<p>${fixed} soruyu da sonradan düzelttin. Aferin!</p>` : '<p>Hepsini kendi başına yaptın. Harika!</p>'}
      <div class="mx-reward">${old ? 'Tekrar tamamlandı' : ICON.bamboo + ' +15 bambu'}</div>
      <p class="mx-home"><b>Evde dene</b><br>${esc(meta.home)}</p><button class="btn go" data-map>Haritaya dön</button></div>`);
    rig?.play('cheer', 2); sfx('fanfare', 1, .5); Haptic('win');
    after(() => speak('', good.length === a.length ? 'Hiç hata yapmadın! Mükemmel!' : 'Ders bitti! Seninle gurur duyuyorum!'), 350);
    $('[data-map]', el).onclick = map;
  }
  return { start, close, draw, map, data, lookup, lessons, catalog, speak, focus, validRun, completed, truth, again };
})();
