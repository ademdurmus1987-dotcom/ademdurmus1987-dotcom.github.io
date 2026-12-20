'use strict';
/* =====================================================================
   PANDA DERSİ — konu bazlı, konuşan karakterlerle adım adım ders
   Bir ders tek bir küçük konu üzerine kurulur: 6–7 kelime, kolaydan zora
   ~15 alıştırma (seç → eşleştir → dinle → kur → doldur → söyle),
   kombo, ara kutlamalar, önceki hataların tekrarı ve ders sonu özeti.
   Panda: panda sesi ve video klipleri. Ece ve Can: kendi Google sesleri.
   ===================================================================== */
const DERS_LINES = {
  pick:   'Doğru çeviriyi seç!',
  pickTr: 'Türkçesini seç!',
  build:  'Kelimelere dokunarak cümleyi kur!',
  match:  'Eşleşen çiftlere dokun!',
  listen: 'Dinle ve duyduğunu seç!',
  repeat: 'Duyduğunu tekrar et!',
  fill:   'Boşluğa doğru kelimeyi koy!',
  speak:  'Kelimenin İngilizcesini söyle!',
  review: 'Yanlışlar öğrenmenin bir parçası! Hadi onları bir daha deneyelim!',
  wow5:   'Muhteşem!',
  wow10:  'İnanılmaz!',
  perfect:'Mükemmel ders!',
  great:  'Harika ders!',
  end:    'Bugün harika çalıştın! Yıldızlarını topla!',
  combo:  'Mükemmel! Kombo yaptın!',
  wrong:  'Sorun değil! Doğrusu bu.',
  noMic:  'Tamam! Konuşmayı bu derste duraklatalım.',
};

/* ---------- konu bazlı dersler (tema sırasına göre) ---------- */
const UNITS = {
  0: [{
    title: 'Okulda selamlaşma',
    intro: [['can', 'tr', 'Merhaba! Ben Can. Bugün okulda selamlaşmayı öğreniyoruz!'], ['ece', 'tr', 'Ben de Ece! Hadi başlayalım!']],
    steps: [
      { t: 'pick',   who: 'ece', say: 'Merhaba!', lang: 'tr', answer: 'Hello!', options: ['Hello!', 'Goodbye!'] },
      { t: 'pick',   who: 'can', say: 'Hi!', lang: 'en', answer: 'Selam!', options: ['Selam!', 'Güle güle!', 'Günaydın!'] },
      { t: 'build',  who: 'ece', say: 'Günaydın!', lang: 'tr', answer: 'Good morning!', bank: ['Good', 'morning', 'bye', 'Hi'] },
      { t: 'match',  pairs: [['Merhaba', 'Hello'], ['Selam', 'Hi'], ['Günaydın', 'Good morning'], ['Hoşça kal', 'Goodbye']] },
      { t: 'listen', who: 'can', say: 'Good morning!', answer: 'Good morning!', options: ['Good morning!', 'Goodbye!', 'Hello!'], tr: 'Günaydın!' },
      { t: 'repeat', who: 'ece', say: 'Hello!', tr: 'Merhaba!' },
      { t: 'build',  who: 'can', say: 'Goodbye!', lang: 'en', answer: 'Hoşça kal!', bank: ['Hoşça', 'kal', 'Güle', 'Merhaba'] },
      { t: 'fill',   who: 'ece', say: 'How are you?', lang: 'en', sub: 'Nasılsın?', sentence: 'I am ___.', answer: 'fine', choices: ['fine', 'morning', 'bye'], tr: 'İyiyim.' },
      { t: 'build',  who: 'can', say: 'İyiyim.', lang: 'tr', answer: 'I am fine.', bank: ['I', 'am', 'fine', 'Hi', 'morning'] },
      { t: 'match',  pairs: [['Güle güle', 'Bye bye'], ['Nasılsın?', 'How are you?'], ['İyiyim', 'I am fine'], ['Selam', 'Hi']] },
      { t: 'listen', who: 'ece', say: 'How are you?', answer: 'How are you?', options: ['How are you?', 'I am fine.', 'Good morning!'], tr: 'Nasılsın?' },
      { t: 'cards',  words: [['Merhaba!', 'Hello!'], ['Günaydın!', 'Good morning!'], ['Güle güle!', 'Bye bye!']] },
      { t: 'fill',   who: 'can', say: 'Güle güle!', lang: 'tr', sentence: 'Bye ___!', answer: 'bye', choices: ['bye', 'good', 'hi'], tr: 'Güle güle!' },
      { t: 'repeat', who: 'can', say: 'How are you?', tr: 'Nasılsın?' },
      { t: 'build',  who: 'ece', say: 'Günaydın! Nasılsın?', lang: 'tr', answer: 'Good morning! How are you?', bank: ['Good', 'morning', 'How', 'are', 'you', 'fine', 'bye'] },
    ],
  }],
};
const unitSteps = () => Object.values(UNITS).flat().flatMap(u => u.steps);

/** make-audio.js: pandanın söylediği her şey (panda sesine çevrilir) */
function dersTexts() {
  const out = Object.values(DERS_LINES).map(t => ['tr', t]);
  for (const set of sentenceSets) for (const [, tr, en] of set) { out.push(['tr', tr]); out.push(['en', en]); }
  const isTr = s => /[çğıöşüÇĞİÖŞÜ]|^(Merhaba|Selam|Günaydın|Hoşça|Güle|Nasılsın|İyiyim)/.test(s);
  for (const s of unitSteps()) {
    if (s.answer && s.t !== 'fill') out.push([isTr(s.answer) ? 'tr' : 'en', s.answer]);
    if (s.t === 'fill') out.push(['en', s.sentence.replace('___', s.answer).replace(/^./, c => c.toUpperCase())]);
    if (s.t === 'match') s.pairs.forEach(([, en]) => out.push(['en', en]));
    if (s.t === 'cards') s.words.forEach(([, en]) => out.push(['en', en]));
    if (s.t === 'repeat') out.push(['en', s.say]);
  }
  return out;
}
/** make-voices.js: Ece ve Can'ın replikleri */
function voiceTexts() {
  const out = [['ece', 'tr', 'Merhaba! Ben Ece. Hadi birlikte çalışalım!']];
  for (const u of Object.values(UNITS).flat()) {
    u.intro.forEach(x => out.push(x));
    for (const s of u.steps) if (s.who && s.who !== 'panda') out.push([s.who, s.lang || 'en', s.say]);
  }
  for (const set of sentenceSets) for (const [, tr] of set) out.push(['ece', 'tr', tr]);
  for (const c of conversations.flat()) out.push(['ece', 'en', c[1]]);
  return out;
}

/* ---------- karakterler: aynı çizim, farklı saç ve kıyafet ---------- */
function kidSVG(o) {
  const hair = o.buns
    ? `<circle cx="58" cy="52" r="22" fill="${o.hair}"/><circle cx="142" cy="52" r="22" fill="${o.hair}"/>
       <path d="M44 108 Q40 44 100 38 Q160 44 156 108 Q158 132 146 140 L54 140 Q42 132 44 108Z" fill="${o.hair}"/>`
    : `<path d="M50 96 Q46 50 100 44 Q154 50 150 96 Q140 74 100 72 Q60 74 50 96Z" fill="${o.hair}"/>`;
  const fringe = o.buns
    ? `<path d="M54 86 Q66 52 100 54 Q136 52 148 88 Q126 70 100 74 Q78 68 54 86Z" fill="${o.hair}"/>`
    : `<path d="M52 90 Q58 50 100 50 Q146 50 150 90 Q132 66 112 72 L118 58 Q100 70 84 66 Q70 74 52 90Z" fill="${o.hair}"/><path d="M98 50 Q106 34 118 38 Q108 42 106 52Z" fill="${o.hair}"/>`;
  return `<svg viewBox="0 0 200 300" aria-hidden="true">
  <ellipse class="eShadow" cx="100" cy="290" rx="58" ry="8"/>
  <g class="eAll">
    <g><rect x="72" y="214" width="22" height="62" rx="10" fill="${o.pants}"/><rect x="106" y="214" width="22" height="62" rx="10" fill="${o.pants}"/>
      <ellipse cx="80" cy="278" rx="18" ry="9" fill="${o.shoes}"/><ellipse cx="120" cy="278" rx="18" ry="9" fill="${o.shoes}"/></g>
    <g class="eArmL"><rect x="40" y="150" width="22" height="64" rx="11" fill="${o.sleeve}"/><circle cx="51" cy="216" r="11" fill="${o.skin}"/></g>
    <g class="eArmR"><rect x="138" y="150" width="22" height="64" rx="11" fill="${o.sleeve}"/><circle cx="149" cy="216" r="11" fill="${o.skin}"/></g>
    <path d="M58 156 Q100 136 142 156 L150 226 Q100 240 50 226Z" fill="${o.top}"/>
    <path d="M55 192 Q100 204 145 192" stroke="${o.stripe}" stroke-width="9" fill="none" stroke-linecap="round"/>
    <g class="eHead">
      ${hair}
      <ellipse cx="100" cy="100" rx="48" ry="50" fill="${o.skin}"/>
      ${fringe}
      <ellipse cx="70" cy="118" rx="9" ry="5.5" fill="#ff8f8f" opacity=".7"/><ellipse cx="130" cy="118" rx="9" ry="5.5" fill="#ff8f8f" opacity=".7"/>
      <g>
        <ellipse cx="80" cy="100" rx="11" ry="13" fill="#fff"/><ellipse cx="120" cy="100" rx="11" ry="13" fill="#fff"/>
        <circle cx="82" cy="102" r="6.5" fill="#2b1a12"/><circle cx="122" cy="102" r="6.5" fill="#2b1a12"/>
        <circle cx="84" cy="99" r="2.2" fill="#fff"/><circle cx="124" cy="99" r="2.2" fill="#fff"/>
        <rect class="eLid" x="68" y="86" width="24" height="28" rx="11" fill="${o.skin}"/><rect class="eLid" x="108" y="86" width="24" height="28" rx="11" fill="${o.skin}"/>
      </g>
      <path d="M70 82 Q80 77 90 81M110 81 Q120 77 130 82" stroke="${o.hair}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <path class="eSmile" d="M88 126 Q100 136 112 126" stroke="#5a2a1c" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path class="eFrown" d="M90 132 Q100 125 110 132" stroke="#5a2a1c" stroke-width="4" fill="none" stroke-linecap="round"/>
      <g class="eMouth"><ellipse cx="100" cy="129" rx="10" ry="8" fill="#7a2230"/><ellipse cx="100" cy="133" rx="6" ry="3" fill="#ff7b8a"/></g>
    </g>
  </g>
</svg>`;
}
const KIDS = {
  ece: { name: 'Ece', svg: kidSVG({ buns: true, skin: '#b9805a', hair: '#3b2216', top: '#ffad3b', sleeve: '#f39a2c', stripe: '#fff3c9', pants: '#34508f', shoes: '#e8434f' }) },
  can: { name: 'Can', svg: kidSVG({ buns: false, skin: '#f1c7a0', hair: '#6b3e1f', top: '#3c8de0', sleeve: '#2f78c4', stripe: '#d8ecff', pants: '#2d3a4f', shoes: '#2fbf71' }) },
};

const Ders = (() => {
  const $d = s => document.querySelector('#ders ' + s);
  const norm = s => String(s).toLowerCase().replace(/[’‘]/g, "'").replace(/[^\p{L}\p{N}' ]+/gu, ' ').replace(/\s+/g, ' ').trim();
  const SMALL = new Set(['the', 'a', 'an', 'is', 'am', 'are', 'i', 'it', 'my', 'in', 'on', 'of', 'to', 'some']);
  const isTrText = s => /[çğıöşüÇĞİÖŞÜ]/.test(s) || /^(Merhaba|Selam|Günaydın|Hoşça|Güle|Nasılsın|İyiyim|Bu |O |Ben)/.test(s);
  let L = null, seq = 0, speaker = 'panda', cur = null;
  const voices = fetch('audio/voices.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : {}).catch(() => ({}));

  /* ---------- konuşma ---------- */
  // PV.talk konuşanı bilmez: çocuk karakter konuşurken ağzı onda oynasın, panda sussun
  const baseTalk = PV.talk.bind(PV);
  PV.talk = (on, rate) => {
    if (speaker !== 'panda') { document.querySelector(`#ders .kid[data-who="${speaker}"]`)?.classList.toggle('talking', !!on); return; }
    return baseTalk(on, rate);
  };
  const alive = id => L && L.id === id;
  const hush = () => document.querySelectorAll('#ders .kid.talking').forEach(k => k.classList.remove('talking'));
  function stop() { seq++; TTS.stop(); speaker = 'panda'; hush(); }
  async function panda(text, tr = true, pose) {
    stop();
    if (pose) setPose(pose);
    return TTS.say(text, { tr });
  }
  /** karakter konuşur: kendi kaydı → (Ece için) aynı cümlenin Google kaydı → cihaz sesi */
  async function talk(who, text, lang, slow = false) {
    if (who === 'panda') return TTS.say(text, { tr: lang === 'tr', slow });
    stop(); speaker = who;
    const id = seq, tr = lang === 'tr';
    if (!Access.p.voice) { await wait(650); if (id === seq) speaker = 'panda'; return true; }
    const own = (await voices)[`${who}|${lang}|${text}`];
    const key = Clips.key(text, tr), base = Clips.map[key];
    const src = own || (who === 'ece' && base ? base.replace('audio/panda/', 'audio/') : null);
    let r = null;
    if (src && id === seq) {
      Clips.map[key] = src;
      const pr = Clips.play(text, tr, () => id === seq, slow ? 0.7 : (Access.p.speed || 1));
      if (base) Clips.map[key] = base; else delete Clips.map[key];
      r = await pr.catch(() => null);
    }
    if (r === null && id === seq) r = await TTS.speak(text, { tr, rate: (tr ? 1 : SETTINGS.rate) * (slow ? 0.7 : 1) }, TTS.seq);
    if (id === seq) { speaker = 'panda'; hush(); }
    return r;
  }
  function setPose(p) { const n = $d('.dCast .panda'); if (n) Panda.set(n, p); }
  function mood(m) {
    const e = $d('.kid:not([hidden])'); if (!e) return;
    e.classList.remove('happy', 'sad'); void e.offsetWidth;
    if (m) e.classList.add(m);
  }
  /** her alıştırma türünün yönergesini ders içinde yalnızca ilk kez söyle */
  function instruct(key) {
    if (L.told.has(key)) return Promise.resolve(true);
    L.told.add(key);
    return panda(DERS_LINES[key], true);
  }

  /* ---------- ders içeriği ---------- */
  function generated(ti) {
    const words = LEVELS[ti].missions.flatMap(m => m.words || [])
      .filter(w => w.tr && w.text.split(' ').length <= 2 && Clips.has(w.text));
    const uniq = shuffle([...new Map(words.map(w => [norm(w.text), w])).values()]);
    const sents = shuffle(sentenceSets[ti] || []);
    const tilesOf = s => s.replace(/[.!?]$/, '').split(' ');
    const extra = (ans, from) => shuffle([...new Set(from.flatMap(x => tilesOf(x[2])))].filter(x => !tilesOf(ans).some(t => norm(t) === norm(x)))).slice(0, 2);
    const steps = [];
    const p = uniq.slice(0, 2);
    p.forEach(w => steps.push({ t: 'pick', who: 'ece', say: w.tr, lang: 'tr', answer: w.text, options: shuffle([w.text, ...shuffle(uniq.filter(x => x !== w)).slice(0, 2).map(x => x.text)]) }));
    if (uniq.length >= 4) steps.push({ t: 'match', pairs: uniq.slice(0, 4).map(w => [w.tr.replace(/[.!?]$/, ''), w.text.replace(/[.!?]$/, '')]) });
    sents.slice(0, 2).forEach(s => steps.push({ t: 'build', who: 'ece', say: s[1], lang: 'tr', answer: s[2], bank: shuffle([...tilesOf(s[2]), ...extra(s[2], sents)]) }));
    const c = shuffle(conversations[ti] || [])[0];
    if (c) {
      const ws = tilesOf(c[3][0]), bi = Math.max(0, ws.findIndex(w => !SMALL.has(norm(w))));
      const ban = new Set(c[3].flatMap(a => tilesOf(a).map(norm)));
      const pool = shuffle(conversations.flat().flatMap(x => tilesOf(x[3][0]).slice(1)).filter(w => !ban.has(norm(w)) && !/^[A-Z]/.test(w)));
      steps.push({ t: 'fill', who: 'ece', say: c[1], lang: 'en', sub: c[2], sentence: ws.map((w, i) => i === bi ? '___' : w).join(' ') + '.', answer: ws[bi], choices: shuffle([ws[bi], ...[...new Set(pool)].slice(0, 2)]) });
    }
    if (uniq.length >= 5) steps.push({ t: 'cards', words: uniq.slice(2, 5).map(w => [w.tr, w.text]) });
    return { title: LEVELS[ti].titleTr, intro: [['ece', 'tr', 'Merhaba! Ben Ece. Hadi birlikte çalışalım!']], steps };
  }

  /* ---------- ekran ---------- */
  function mount() {
    let s = document.getElementById('ders');
    if (s) return s;
    s = document.createElement('section');
    s.id = 'ders'; s.className = 'screen'; s.lang = 'tr';
    s.innerHTML = `<header class="dTop">
        <button class="dClose" aria-label="Dersi kapat">✕</button>
        <div class="dBarWrap"><span class="dCombo" hidden></span><div class="dBar"><i></i></div></div>
        <div class="dStars"><span aria-hidden="true">⭐</span><b>0</b></div>
      </header>
      <div class="dMain">
        <div class="dCast"><div class="panda" id="dersPanda" data-pose="idle"></div>
          ${Object.entries(KIDS).map(([k, v]) => `<div class="kid" data-who="${k}" hidden>${v.svg}</div>`).join('')}</div>
        <div class="dWork"></div>
      </div>
      <div class="dBurst" hidden></div>
      <div class="dWow" hidden></div>
      <div class="dSheet" hidden></div>`;
    document.getElementById('game').after(s);
    s.querySelector('.dClose').onclick = () => close();
    return s;
  }
  function cast(who) {
    $d('.dCast').dataset.who = who;
    document.querySelectorAll('#ders .kid').forEach(k => { k.hidden = k.dataset.who !== who; k.classList.remove('happy', 'sad'); });
    $d('.panda').hidden = who !== 'panda';
    if (who === 'panda') setPose('idle');
  }
  function bar() {
    const all = L.queue.length + L.done;
    $d('.dBar i').style.width = Math.round(100 * L.done / Math.max(1, all)) + '%';
    $d('.dBar').classList.toggle('gold', L.combo >= 3);
    const c = $d('.dCombo');
    c.hidden = L.combo < 2; c.textContent = 'KOMBO x' + L.combo;
    $d('.dStars b').textContent = L.stars;
  }
  const work = html => { const w = $d('.dWork'); w.innerHTML = html; w.scrollTop = 0; return w; };
  const tag = item => item.retry ? '<div class="dRetry">↻ ÖNCEKİ HATA</div>' : '';
  const bubble = (step, { hide = false, slowBtn = false } = {}) => {
    const sub = step.sub ? `<small>${step.sub}</small>` : '';
    return `<div class="dSay"><button class="dBubble${hide ? ' audio' : ''}" aria-label="${KIDS[step.who]?.name || 'Panda'}'yı tekrar dinle"><span class="dSpk">🔊</span>${hide ? '' : `<span lang="${step.lang || 'en'}">${step.say}</span>${sub}`}</button>${slowBtn ? '<button class="dSlow" aria-label="Yavaş dinle">🐢</button>' : ''}</div>`;
  };
  function wireBubble(area, step) {
    area.querySelector('.dBubble')?.addEventListener('click', () => { Sfx.playTap(); talk(step.who, step.say, step.lang || 'en'); });
    area.querySelector('.dSlow')?.addEventListener('click', () => { Sfx.playTap(); talk(step.who, step.say, step.lang || 'en', true); });
  }

  /* alt şerit: doğru/yanlış + çeviri + DEVAM ET */
  function sheet(kind, { answer = '', trans = '' } = {}) {
    const sh = $d('.dSheet');
    const praise = pick(PRAISE.tr);
    sh.className = 'dSheet ' + kind;
    const tr = trans ? `<small>Çevirisi: <i>${trans}</i></small>` : '';
    sh.innerHTML = kind === 'ok'
      ? `<div class="dMsg"><span class="dIco">✔</span><div><b>${praise}</b>${tr}</div></div><button class="dGo">DEVAM ET</button>`
      : kind === 'no'
        ? `<div class="dMsg"><span class="dIco">✖</span><div><b>Doğru cevap:</b><span lang="${isTrText(answer) ? 'tr' : 'en'}">${answer}</span>${tr}</div></div><button class="dGo">DEVAM ET</button>`
        : `<div class="dMsg"><span class="dIco">🎙️</span><div><b>${DERS_LINES.noMic}</b></div></div><button class="dGo">DEVAM ET</button>`;
    sh.hidden = false;
    const id = L.id;
    if (kind === 'ok') { Sfx.playSuccess(); panda(L.combo && L.combo % 3 === 0 ? DERS_LINES.combo : praise, true, 'happy'); }
    else if (kind === 'no') { Sfx.playTryAgain(); panda(DERS_LINES.wrong, true, 'encourage').then(r => r && alive(id) && answer && panda(answer, isTrText(answer) ? true : false)); }
    else panda(DERS_LINES.noMic, true, 'encourage');
    return new Promise(res => {
      sh.querySelector('.dGo').onclick = () => { Sfx.playTap(); stop(); sh.hidden = true; res(); };
      sh.querySelector('.dGo').focus({ preventScroll: true });
    });
  }
  function burst() {
    const b = $d('.dBurst');
    b.innerHTML = `<b>MÜKEMMEL!</b><span>+2 ⭐</span>`;
    b.hidden = false; b.classList.remove('go'); void b.offsetWidth; b.classList.add('go');
    Sfx.playFanfare?.();
    if (typeof confetti === 'function') { const r = b.getBoundingClientRect(); confetti(r.left + r.width / 2, r.top + r.height / 2, 30); }
    setTimeout(() => { b.hidden = true; }, 1900);
  }
  /** kombo 5 ve 10'da tam ekran kutlama (dokununca ya da 2,4 sn sonra geçer) */
  async function wow() {
    const key = L.combo >= 10 && !L.wowed.has(10) ? 10 : L.combo >= 5 && !L.wowed.has(5) ? 5 : 0;
    if (!key) return;
    L.wowed.add(key); L.stars += 3; bar();
    const w = $d('.dWow');
    w.innerHTML = `<b>${key === 10 ? DERS_LINES.wow10 : DERS_LINES.wow5}</b><div class="dWowPanda panda" data-pose="happy"></div><span>+3 ⭐</span>`;
    w.hidden = false;
    const pn = w.querySelector('.panda'); Panda.set(pn, 'happy');
    Sfx.playFanfare?.();
    if (typeof confetti === 'function') confetti(innerWidth / 2, innerHeight / 2, 50);
    panda(key === 10 ? DERS_LINES.wow10 : DERS_LINES.wow5, true);
    await new Promise(r => { const t = setTimeout(r, 2400); w.onclick = () => { clearTimeout(t); r(); }; });
    w.hidden = true; stop();
    if (!$d('.dCast .panda').hidden) setPose('idle');   // video panda tek tuval: geri al
  }
  function result(ok, item, { miss = true } = {}) {
    if (ok) {
      L.combo++; L.right++; L.stars += 1;
      if (L.combo % 3 === 0 && L.combo % 5) { L.stars += 2; burst(); }
    } else {
      L.combo = 0;
      if (miss) { L.wrong++; if (!item.retry) L.misses.push({ ...item, retry: true }); }
    }
    bar();
  }
  function tiles(parent, words, onPick, cls = '') {
    const bank = document.createElement('div');
    bank.className = 'dBank ' + cls;
    words.forEach((w, i) => {
      const b = document.createElement('button');
      b.className = 'dTile'; b.textContent = w; b.dataset.i = i; b.lang = isTrText(w) ? 'tr' : 'en';
      b.onclick = () => { if (b.classList.contains('used') || b.disabled) return; Sfx.playTap(); onPick(b, w, i); };
      bank.append(b);
    });
    parent.append(bank);
    return bank;
  }
  const checkBtn = (parent, label = 'KONTROL ET') => {
    const b = document.createElement('button');
    b.className = 'dCheck'; b.textContent = label; b.disabled = true; parent.append(b); return b;
  };
  const mic = () => !L.noMic && Access.p.mic && Mic.usable();

  /* ---------- 1) çeviriyi seç (Türkçe→İngilizce ya da tersi) ---------- */
  function exPick(item, listen = false) {
    const id = L.id;
    cast(item.who);
    const toTr = !listen && item.lang === 'en';
    const title = listen ? 'Dinle ve duyduğunu seç' : toTr ? 'Türkçesini seç' : 'Doğru çeviriyi seç';
    const area = work(`${tag(item)}<h2 class="dAsk">${title}</h2>${bubble(item, { hide: listen, slowBtn: listen })}`);
    wireBubble(area, item);
    let chosen = null, done = false;
    const bank = tiles(area, shuffle(item.options), (b, w) => {
      if (done) return;
      bank.querySelectorAll('.dTile').forEach(x => x.classList.remove('sel'));
      b.classList.add('sel'); chosen = w; check.disabled = false;
      if (!isTrText(w)) panda(w, false);
    }, 'col');
    const check = checkBtn(area);
    instruct(listen ? 'listen' : toTr ? 'pickTr' : 'pick').then(r => r && alive(id) && !done && talk(item.who, item.say, item.lang || 'en'));
    return new Promise(res => {
      check.onclick = async () => {
        if (done || !chosen) return;
        done = true; stop();
        const ok = norm(chosen) === norm(item.answer);
        bank.querySelectorAll('.dTile').forEach(x => {
          x.disabled = true;
          if (norm(x.textContent) === norm(item.answer)) x.classList.add('good');
          else if (x.classList.contains('sel')) x.classList.add('bad');
        });
        mood(ok ? 'happy' : 'sad');
        result(ok, item);
        await sheet(ok ? 'ok' : 'no', { answer: item.answer, trans: listen ? item.tr : '' });
        res();
      };
    });
  }

  /* ---------- 2) kelimelerle cümle kur ---------- */
  function exBuild(item) {
    const id = L.id;
    cast(item.who);
    const area = work(`${tag(item)}<h2 class="dAsk">Bu cümleyi ${isTrText(item.answer) ? 'Türkçeye' : 'İngilizceye'} çevir</h2>${bubble(item)}<div class="dLine"></div>`);
    wireBubble(area, item);
    const line = area.querySelector('.dLine');
    let picked = [], done = false;
    const bank = tiles(area, shuffle(item.bank), (b, word) => {
      if (done) return;
      b.classList.add('used');
      const t = document.createElement('button');
      t.className = 'dTile'; t.textContent = word;
      t.onclick = () => { if (done) return; Sfx.playTap(); t.remove(); b.classList.remove('used'); picked = picked.filter(p => p.t !== t); check.disabled = !picked.length; };
      line.append(t); picked.push({ t, word }); check.disabled = false;
    });
    const check = checkBtn(area);
    instruct('build').then(r => r && alive(id) && !done && talk(item.who, item.say, item.lang));
    return new Promise(res => {
      check.onclick = async () => {
        if (done || !picked.length) return;
        done = true; stop();
        const ok = norm(picked.map(p => p.word).join(' ')) === norm(item.answer);
        line.classList.add(ok ? 'good' : 'bad');
        bank.querySelectorAll('button').forEach(b => b.disabled = true);
        mood(ok ? 'happy' : 'sad');
        result(ok, item);
        if (ok) await panda(item.answer, isTrText(item.answer), 'happy');
        if (!alive(id)) return;
        await sheet(ok ? 'ok' : 'no', { answer: item.answer, trans: ok ? item.say : '' });
        res();
      };
    });
  }

  /* ---------- 3) boşluk doldur ---------- */
  function exFill(item) {
    const id = L.id;
    cast(item.who);
    const parts = item.sentence.split('___');
    const full = (parts[0] + item.answer + parts[1]).replace(/^./, c => c.toUpperCase());
    const area = work(`${tag(item)}<h2 class="dAsk">Boşluğu doldur</h2>${bubble(item)}
      <div class="dSentence" lang="en"><span>${parts[0]}</span><span class="dGap"></span><span>${parts[1]}</span></div>`);
    wireBubble(area, item);
    const gap = area.querySelector('.dGap');
    let chosen = null, done = false;
    const bank = tiles(area, shuffle(item.choices), (b, word) => {
      if (done) return;
      bank.querySelectorAll('.dTile').forEach(x => x.classList.remove('used'));
      b.classList.add('used'); chosen = word; gap.textContent = word; gap.classList.add('filled'); check.disabled = false;
    });
    gap.onclick = () => { if (done || !chosen) return; chosen = null; gap.textContent = ''; gap.classList.remove('filled'); bank.querySelectorAll('.dTile').forEach(x => x.classList.remove('used')); check.disabled = true; };
    const check = checkBtn(area);
    instruct('fill').then(r => r && alive(id) && !done && talk(item.who, item.say, item.lang));
    return new Promise(res => {
      check.onclick = async () => {
        if (done || !chosen) return;
        done = true; stop();
        const ok = norm(chosen) === norm(item.answer);
        gap.classList.add(ok ? 'good' : 'bad');
        bank.querySelectorAll('button').forEach(b => b.disabled = true);
        mood(ok ? 'happy' : 'sad');
        result(ok, item);
        if (ok) await panda(full, false, 'happy');
        if (!alive(id)) return;
        await sheet(ok ? 'ok' : 'no', { answer: full, trans: item.tr || '' });
        res();
      };
    });
  }

  /* ---------- 4) eşleşen çiftler ---------- */
  function exMatch(item) {
    const id = L.id;
    cast('panda');
    const area = work(`${tag(item)}<h2 class="dAsk">Eşleşen çiftlere dokun</h2><div class="dPairs"><div class="col"></div><div class="col"></div></div>`);
    const [left, right] = area.querySelectorAll('.dPairs .col');
    let sel = null, mistakes = 0, matched = 0;
    instruct('match');
    return new Promise(res => {
      const mk = (col, text, side, key) => {
        const b = document.createElement('button');
        b.className = 'dTile pair'; b.textContent = text; b.dataset.key = key; b.dataset.side = side; b.lang = side === 'en' ? 'en' : 'tr';
        b.onclick = async () => {
          if (b.disabled || !alive(id)) return;
          Sfx.playTap();
          if (side === 'en') panda(text, false);
          if (sel && sel.dataset.side === side) sel.classList.remove('sel');
          if (!sel || sel.dataset.side === side) { sel = b; b.classList.add('sel'); return; }
          const a = sel; sel = null; a.classList.remove('sel');
          if (a.dataset.key === b.dataset.key) {
            [a, b].forEach(x => { x.classList.add('good'); x.disabled = true; });
            setTimeout(() => [a, b].forEach(x => x.classList.add('gone')), 450);
            if (++matched === item.pairs.length) {
              await wait(600);
              if (!alive(id)) return;
              if (!mistakes) result(true, item); else { L.combo = 0; bar(); }
              await sheet('ok');
              res();
            }
          } else {
            mistakes++; Sfx.playTryAgain();
            [a, b].forEach(x => { x.classList.add('bad'); setTimeout(() => x.classList.remove('bad'), 500); });
          }
        };
        col.append(b);
      };
      shuffle(item.pairs.map((p, i) => [p[0], i])).forEach(([t, i]) => mk(left, t, 'tr', i));
      shuffle(item.pairs.map((p, i) => [p[1], i])).forEach(([t, i]) => mk(right, t, 'en', i));
    });
  }

  /* ---------- 5) karakterin söylediğini tekrar et ---------- */
  function exRepeat(item) {
    const id = L.id;
    if (!mic()) return Promise.resolve();      // konuşma bu derste kapalı: atla
    cast(item.who);
    const area = work(`${tag(item)}<h2 class="dAsk">${KIDS[item.who].name}'${item.who === 'can' ? 'ın' : 'nin'} söylediğini tekrar et</h2>${bubble(item)}
      <div class="dMicRow"><button class="dMic" aria-label="Mikrofona dokun ve söyle"><span>🎤</span></button></div>
      <div class="dHeard" role="status"></div><button class="dLater">ŞİMDİ KONUŞAMAM</button>`);
    wireBubble(area, item);
    instruct('repeat').then(r => r && alive(id) && talk(item.who, item.say, 'en'));
    return speakLoop(area, item, { text: item.say, vocab: enVocab() }, async ok => {
      mood(ok ? 'happy' : 'sad');
      result(ok, item);
      if (ok) await panda(item.say, false, 'happy');
      if (alive(id)) await sheet(ok ? 'ok' : 'no', { answer: item.say, trans: item.tr });
    });
  }
  /** dersteki İngilizce ifadeler: tanıyıcı benzer bir ifade duyduğunda hangisine daha yakın olduğuna bakılır */
  function enVocab() {
    const out = new Set();
    const en = x => x && !isTrText(x) && out.add(x);
    (L?.unit?.steps || []).forEach(s => {
      if (s.lang !== 'tr') en(s.say);
      en(s.answer); (s.options || []).forEach(en);
      (s.pairs || []).forEach(p => en(p[1])); (s.words || []).forEach(w => en(w[1]));
    });
    return [...out];
  }
  /** mikrofon döngüsü: 2 deneme; "Şimdi konuşamam" → konuşma bu derste kapanır */
  function speakLoop(area, item, word, after) {
    const id = L.id, btn = area.querySelector('.dMic'), heard = area.querySelector('.dHeard');
    return new Promise(res => {
      let tries = 0, busy = false;
      area.querySelector('.dLater').onclick = async () => {
        if (busy) return;
        L.noMic = true; Sfx.playTap(); stop();
        await sheet('pause');
        res('skip');
      };
      btn.onclick = async () => {
        if (busy) return;
        busy = true; stop(); setPose('listen');
        btn.classList.add('on'); btn.innerHTML = '<span class="dots"><i></i><i></i><i></i><i></i><i></i></span>';
        heard.textContent = 'Mikrofon açılıyor…';
        const r = await Mic.listen(word, () => { if (alive(id)) heard.textContent = 'Dinliyorum… Şimdi söyle!'; })
          .catch(() => ({ ok: false, heard: [], err: 'start-failed' }));
        if (!alive(id)) return;
        btn.classList.remove('on'); btn.innerHTML = '<span>🎤</span>';
        if (r.ok) { L.spoken++; heard.textContent = ''; await after(true); return res(true); }
        busy = false; setPose('encourage');
        if (!r.heard.length) { heard.textContent = r.err === 'not-allowed' ? 'Mikrofon iznini aç ve tekrar dokun.' : 'Sesini duyamadım. Tekrar dokun ve söyle.'; return; }
        tries++;
        heard.textContent = 'Duyduğum: ' + r.heard[0].slice(0, 40);
        if (tries >= 2) { busy = true; await after(false); return res(false); }
        Sfx.playTryAgain();
      };
    });
  }

  /* ---------- 6) kart destesi: kelimelerin İngilizcesini söyle ---------- */
  async function exCards(item) {
    const id = L.id;
    if (!mic()) {      // mikrofon yoksa her kart bir "doğru çeviriyi seç" olur
      const all = item.words.map(w => w[1]);
      for (const [tr, en] of item.words) {
        if (!alive(id)) return;
        await exPick({ t: 'pick', who: 'panda', say: tr, lang: 'tr', answer: en, options: shuffle([en, ...shuffle(all.filter(x => x !== en)).slice(0, 2)]), retry: item.retry });
      }
      return;
    }
    cast('panda');
    let i = 0, missed = [];
    for (const [tr, en] of item.words) {
      if (!alive(id)) return;
      const left = item.words.length - i++;
      const area = work(`${tag(item)}<h2 class="dAsk">Kelimelerin İngilizcesini söyle</h2>
        <div class="dCard deck" style="--left:${left}"><div class="dFace front"><b>${tr}</b></div><div class="dFace back" lang="en"><b>${en}</b></div></div>
        <div class="dMicRow"><button class="dMic" aria-label="Mikrofona dokun ve söyle"><span>🎤</span></button>
          <button class="dHelp" aria-label="İpucu: İngilizcesini dinle">🔊</button></div>
        <div class="dHeard" role="status"></div><button class="dLater">ŞİMDİ KONUŞAMAM</button>`);
      area.querySelector('.dHelp').onclick = () => { Sfx.playTap(); panda(en, false); };
      instruct('speak');
      const card = area.querySelector('.dCard');
      const r = await speakLoop(area, item, { text: en, vocab: enVocab() }, async ok => {
        card.classList.add('flip', ok ? 'good' : 'bad');
        if (ok) { L.combo++; L.right++; L.stars++; bar(); setPose('happy'); await panda(en, false, 'happy'); }
        else { L.combo = 0; L.wrong++; missed.push([tr, en]); bar(); await panda(en, false, 'encourage'); }
        await wait(350);
      });
      if (r === 'skip') {
        const rest = item.words.slice(i - 1);
        return exCards({ ...item, words: rest });
      }
    }
    if (!alive(id)) return;
    if (missed.length && !item.retry) L.misses.push({ t: 'cards', words: missed, retry: true });
    await sheet(missed.length ? 'no' : 'ok', { answer: missed.map(m => m[1]).join(' · ') });
  }

  /* ---------- tekrar arası, ders sonu ---------- */
  async function interlude() {
    const id = L.id;
    cast('panda');
    const area = work(`<div class="dTalk"><p>${DERS_LINES.review}</p></div><button class="dCheck go">HAZIRIM!</button>`);
    panda(DERS_LINES.review, true, 'encourage');
    await new Promise(r => area.querySelector('.dCheck').onclick = () => { Sfx.playTap(); stop(); r(); });
    return alive(id);
  }
  async function finish() {
    const id = L.id;
    cast('panda');
    $d('.dMain').classList.add('end');
    const total = L.right + L.wrong, acc = total ? Math.round(100 * L.right / total) : 100;
    const title = acc === 100 ? DERS_LINES.perfect : DERS_LINES.great;
    const area = work(`<h2 class="dWin">${title}</h2><p class="dSub">${L.unit.title} dersini bitirdin.</p>
      <div class="dCount">⭐ <b>0</b></div>
      <div class="dStats" hidden>
        <div class="st y"><small>TOPLAM YILDIZ</small><b>⭐ ${L.stars}</b></div>
        <div class="st g"><small>DOĞRULUK</small><b>🎯 %${acc}</b></div>
        <div class="st b"><small>SÖYLENEN KELİME</small><b>🗣️ ${L.spoken}</b></div>
      </div>
      <button class="dCheck go" disabled>YILDIZLARI AL</button>`);
    setPose('celebrate');
    Sfx.playFanfare?.();
    if (typeof confetti === 'function') confetti(innerWidth / 2, innerHeight / 3, 60);
    panda(title, true, 'celebrate').then(r => r && alive(id) && panda(DERS_LINES.end, true));
    // yıldız sayacı 0'dan yukarı sayar, sonra kartlar gelir
    const n = area.querySelector('.dCount b');
    for (let k = 1; k <= L.stars; k++) { await wait(Math.max(25, 600 / L.stars)); if (!alive(id)) return; n.textContent = k; if (k % 3 === 0) Sfx.playTap(); }
    await wait(400);
    area.querySelector('.dCount').hidden = true;
    area.querySelector('.dStats').hidden = false;
    area.querySelectorAll('.st').forEach((s, i) => s.style.setProperty('--d', (i * 0.25) + 's'));
    const btn = area.querySelector('.dCheck'); btn.disabled = false;
    const state = Store.get(), best = state.ders || {};
    best[L.ti] = Math.max(best[L.ti] || 0, L.stars);
    Store.set({ ders: best, dersTotal: (state.dersTotal || 0) + L.stars });
    await new Promise(r => btn.onclick = () => { Sfx.playCoin?.(); r(); });
    if (alive(id)) close();
  }

  /* ---------- akış ---------- */
  const RUN = { pick: i => exPick(i), listen: i => exPick(i, true), build: exBuild, fill: exFill, match: exMatch, repeat: exRepeat, cards: exCards };
  async function open(ti) {
    await Clips.ready;
    mount();
    const unit = UNITS[ti]?.[0] || generated(ti);
    L = { id: Symbol('ders'), ti, unit, queue: unit.steps.map(s => ({ ...s })), done: 0, misses: [], combo: 0, stars: 0,
      right: 0, wrong: 0, spoken: 0, noMic: false, told: new Set(), wowed: new Set() };
    $d('.dMain').classList.remove('end');
    $d('.dSheet').hidden = true; $d('.dBurst').hidden = true; $d('.dWow').hidden = true;
    Clips.warm(L.queue.flatMap(s => s.answer ? [[s.answer, isTrText(s.answer)]] : []));
    voices.then(v => { const srcs = L ? L.queue.map(s => v[`${s.who}|${s.lang || 'en'}|${s.say}`]).filter(Boolean) : []; srcs.forEach(s => fetch(s).catch(() => {})); });
    show('ders');
    bar();
    const id = L.id;
    // karakterler kendilerini tanıtır
    for (const [who, lang, text] of unit.intro) {
      cast(who);
      work(`<h2 class="dAsk">${unit.title}</h2><div class="dSay"><button class="dBubble big"><span class="dSpk">🔊</span>${text}</button></div>
        <button class="dCheck go dSkipIntro">BAŞLA</button>`);
      mood('happy');
      const skip = new Promise(r => $d('.dSkipIntro').onclick = () => { Sfx.playTap(); stop(); r('skip'); });
      const r = await Promise.race([talk(who, text, lang), skip]);
      if (!alive(id)) return;
      if (r === 'skip') break;
      await wait(250);
    }
    let reviewed = false;
    while (alive(id)) {
      if (!L.queue.length) {
        if (L.misses.length && !reviewed) {
          reviewed = true;
          L.queue = L.misses.splice(0); bar();
          if (!await interlude()) return;
          continue;
        }
        break;
      }
      const item = cur = L.queue.shift();
      await (RUN[item.t] || (() => Promise.resolve()))(item);
      if (!alive(id)) return;
      L.done++; bar();
      await wow();
    }
    if (alive(id)) await finish();
  }
  function close() {
    stop(); Mic.stop();
    const ti = L?.ti; L = null;
    show('map');
    if (ti != null && document.querySelector('#lessonActions')) dersButton(ti);
  }
  /** harita: tema görevlerinin yanına "Panda Dersi" düğmesi */
  function dersButton(ti) {
    const bar = document.querySelector('#lessonActions');
    if (!bar || !(UNITS[ti] || sentenceSets[ti])) return;
    let b = document.getElementById('dersBtn');
    if (!b) { b = document.createElement('button'); b.id = 'dersBtn'; bar.prepend(b); }
    const best = (Store.get().ders || {})[ti];
    b.innerHTML = '🐼 Panda Dersi' + (best ? ` <small>⭐ ${best}</small>` : '');
    b.onclick = () => { Sfx.playTap(); open(ti); };
  }
  return { open, close, dersButton, get active() { return !!L; }, get step() { return cur; } };
})();
