'use strict';
/* =====================================================================
   PANDA DERSİ — konuşan karakterlerle adım adım ders
   Kart söyleme, cümle kurma, boşluk doldurma, Ece ile sohbet, kombo,
   önceki hataların tekrarı ve ders sonu özeti.
   Panda: panda sesi ve video klipleri. Ece: Google kayıtlarının özgün hali.
   ===================================================================== */
const DERS_LINES = {
  speak:  'Kelimenin İngilizcesini söyle!',
  pick:   'Doğru olanı seç!',
  build:  'Ece ne diyor? İngilizcesini kur!',
  fill:   'Boşluğa doğru kelimeyi koy!',
  chat:   'Ece soruyor. Cevabı tamamla!',
  review: 'Yanlışlar öğrenmenin bir parçası! Hadi onları bir daha deneyelim!',
  end:    'Bugün harika çalıştın! Yıldızlarını topla!',
  combo:  'Mükemmel! Kombo yaptın!',
  wrong:  'Sorun değil! Doğrusu bu.',
  hi:     'Merhaba! Ben Ece. Hadi birlikte çalışalım!',
};
/** make-audio.js bu listeden seslendirir */
function dersTexts() {
  const out = Object.values(DERS_LINES).map(t => ['tr', t]);
  for (const set of sentenceSets) for (const [, tr, en] of set) { out.push(['tr', tr]); out.push(['en', en]); }
  return out;
}

const ECE_SVG = `<svg viewBox="0 0 200 300" aria-hidden="true">
  <ellipse class="eShadow" cx="100" cy="290" rx="58" ry="8"/>
  <g class="eAll">
    <g class="eLegs"><rect x="72" y="214" width="22" height="62" rx="10" fill="#34508f"/><rect x="106" y="214" width="22" height="62" rx="10" fill="#34508f"/>
      <ellipse cx="80" cy="278" rx="18" ry="9" fill="#e8434f"/><ellipse cx="120" cy="278" rx="18" ry="9" fill="#e8434f"/></g>
    <g class="eArmL"><rect x="40" y="150" width="22" height="64" rx="11" fill="#f39a2c"/><circle cx="51" cy="216" r="11" fill="#b9805a"/></g>
    <g class="eArmR"><rect x="138" y="150" width="22" height="64" rx="11" fill="#f39a2c"/><circle cx="149" cy="216" r="11" fill="#b9805a"/></g>
    <path class="eBody" d="M58 156 Q100 136 142 156 L150 226 Q100 240 50 226Z" fill="#ffad3b"/>
    <path d="M55 192 Q100 204 145 192" stroke="#fff3c9" stroke-width="9" fill="none" stroke-linecap="round"/>
    <g class="eHead">
      <circle cx="58" cy="52" r="22" fill="#3b2216"/><circle cx="142" cy="52" r="22" fill="#3b2216"/>
      <path d="M44 108 Q40 44 100 38 Q160 44 156 108 Q158 132 146 140 L54 140 Q42 132 44 108Z" fill="#3b2216"/>
      <ellipse cx="100" cy="100" rx="48" ry="50" fill="#b9805a"/>
      <path d="M54 86 Q66 52 100 54 Q136 52 148 88 Q126 70 100 74 Q78 68 54 86Z" fill="#3b2216"/>
      <ellipse cx="70" cy="118" rx="9" ry="5.5" fill="#ff8f8f" opacity=".75"/><ellipse cx="130" cy="118" rx="9" ry="5.5" fill="#ff8f8f" opacity=".75"/>
      <g class="eEyes">
        <ellipse cx="80" cy="100" rx="11" ry="13" fill="#fff"/><ellipse cx="120" cy="100" rx="11" ry="13" fill="#fff"/>
        <circle class="ePupil" cx="82" cy="102" r="6.5" fill="#2b1a12"/><circle class="ePupil" cx="122" cy="102" r="6.5" fill="#2b1a12"/>
        <circle cx="84" cy="99" r="2.2" fill="#fff"/><circle cx="124" cy="99" r="2.2" fill="#fff"/>
        <rect class="eLid" x="68" y="86" width="24" height="28" rx="11" fill="#b9805a"/><rect class="eLid" x="108" y="86" width="24" height="28" rx="11" fill="#b9805a"/>
      </g>
      <path class="eBrow" d="M70 82 Q80 77 90 81M110 81 Q120 77 130 82" stroke="#3b2216" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <path class="eSmile" d="M88 126 Q100 136 112 126" stroke="#5a2a1c" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path class="eFrown" d="M90 132 Q100 125 110 132" stroke="#5a2a1c" stroke-width="4" fill="none" stroke-linecap="round"/>
      <g class="eMouth"><ellipse cx="100" cy="129" rx="10" ry="8" fill="#7a2230"/><ellipse cx="100" cy="133" rx="6" ry="3" fill="#ff7b8a"/></g>
    </g>
  </g>
</svg>`;

const Ders = (() => {
  const $d = s => document.querySelector('#ders ' + s);
  const norm = s => String(s).toLowerCase().replace(/[’‘]/g, "'").replace(/[^\p{L}\p{N}' ]+/gu, ' ').replace(/\s+/g, ' ').trim();
  const SMALL = new Set(['the', 'a', 'an', 'is', 'am', 'are', 'i', 'it', 'my', 'in', 'on', 'of', 'to', 'some']);
  let L = null, seq = 0, speaker = 'panda';

  /* ---------- konuşma ---------- */
  // PV.talk konuşan karakteri bilmez: Ece konuşurken ağzı Ece'de oynasın, panda susmuş kalsın
  const baseTalk = PV.talk.bind(PV);
  PV.talk = (on, rate) => {
    if (speaker === 'ece') { document.querySelector('#ders .ece')?.classList.toggle('talking', !!on); return; }
    return baseTalk(on, rate);
  };
  const alive = id => L && L.id === id;
  function stop() { seq++; TTS.stop(); speaker = 'panda'; document.querySelector('#ders .ece')?.classList.remove('talking'); }
  async function panda(text, tr = true, pose) {
    stop(); speaker = 'panda';
    if (pose) setPose(pose);
    return TTS.say(text, { tr });
  }
  async function ece(text, tr) {
    stop(); speaker = 'ece';
    if (!Access.p.voice) { await new Promise(r => setTimeout(r, 650)); speaker = 'panda'; return true; }
    const id = seq, key = Clips.key(text, tr), own = Clips.map[key];
    let r = null;
    if (own) {
      Clips.map[key] = own.replace('audio/panda/', 'audio/');   // Ece: aynı cümlenin özgün Google kaydı
      const pr = Clips.play(text, tr, () => id === seq, Access.p.speed || 1);
      Clips.map[key] = own;
      r = await pr.catch(() => null);
    }
    if (r === null && id === seq) r = await TTS.speak(text, { tr, rate: tr ? 1 : SETTINGS.rate }, TTS.seq);
    if (id === seq) { speaker = 'panda'; document.querySelector('#ders .ece')?.classList.remove('talking'); }
    return r;
  }
  function setPose(p) { const n = $d('.panda'); if (n) Panda.set(n, p); }
  function eceMood(m) {
    const e = $d('.ece'); if (!e) return;
    e.classList.remove('happy', 'sad'); void e.offsetWidth;
    if (m) e.classList.add(m);
  }

  /* ---------- ders içeriği ---------- */
  function build(ti) {
    const theme = LEVELS[ti];
    const words = theme.missions.flatMap(m => m.words || [])
      .filter(w => w.tr && w.text.split(' ').length <= 2 && Clips.has(w.text));
    const uniq = [...new Map(words.map(w => [norm(w.text), w])).values()];
    const cards = shuffle(uniq).slice(0, 4).map(w => ({ type: 'card', w, pool: uniq }));
    const sents = shuffle(sentenceSets[ti] || []);
    const builds = sents.slice(0, 2).map(s => ({ type: 'build', s, others: sents }));
    const fills = sents.slice(2, 3).map(s => ({ type: 'fill', s, others: sentenceSets.flat() }));
    const chats = shuffle(conversations[ti] || []).slice(0, 2).map(c => ({ type: 'chat', c }));
    // karışık sıra: söyleme kartları arada, cümleler aralarında
    const order = [], parts = [cards, builds, chats, fills];
    while (parts.some(p => p.length)) for (const p of parts) if (p.length) order.push(p.shift());
    return order;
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
        <div class="dCast"><div class="panda" id="dersPanda" data-pose="idle"></div><div class="ece" hidden>${ECE_SVG}</div></div>
        <div class="dWork"></div>
      </div>
      <div class="dBurst" hidden></div>
      <div class="dSheet" hidden></div>`;
    document.getElementById('game').after(s);
    s.querySelector('.dClose').onclick = () => close();
    return s;
  }
  function cast(who) {
    $d('.dCast').dataset.who = who;
    $d('.ece').hidden = who !== 'ece';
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

  /* alt şerit: doğru/yanlış + DEVAM ET */
  function sheet(ok, answer = '') {
    const sh = $d('.dSheet');
    const praise = pick(PRAISE.tr);
    sh.className = 'dSheet ' + (ok ? 'ok' : 'no');
    sh.innerHTML = ok
      ? `<div class="dMsg"><span class="dIco">✔</span><b>${praise}</b></div><button class="dGo">DEVAM ET</button>`
      : `<div class="dMsg"><span class="dIco">✖</span><div><b>Doğru cevap:</b><span lang="en">${answer}</span></div></div><button class="dGo">DEVAM ET</button>`;
    sh.hidden = false;
    const id = L.id;
    if (ok) { Sfx.playSuccess(); panda(L.combo && L.combo % 3 === 0 ? DERS_LINES.combo : praise, true, 'happy'); }
    else { Sfx.playTryAgain(); panda(DERS_LINES.wrong, true, 'encourage').then(r => r && alive(id) && answer && panda(answer, false)); }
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
  function result(ok, item) {
    if (ok) {
      L.combo++; L.right++;
      L.stars += 1;
      if (L.combo % 3 === 0) { L.stars += 2; burst(); }
    } else {
      L.combo = 0; L.wrong++;
      if (!item.retry) L.misses.push({ ...item, retry: true });
    }
    bar();
  }

  /* tıklanabilir kelime kutucukları */
  function tiles(parent, words, onPick) {
    const bank = document.createElement('div');
    bank.className = 'dBank'; bank.lang = 'en';
    words.forEach((w, i) => {
      const b = document.createElement('button');
      b.className = 'dTile'; b.textContent = w; b.dataset.i = i;
      b.onclick = () => { if (b.classList.contains('used')) return; Sfx.playTap(); onPick(b, w, i); };
      bank.append(b);
    });
    parent.append(bank);
    return bank;
  }
  const checkBtn = (parent, label = 'KONTROL ET') => {
    const b = document.createElement('button');
    b.className = 'dCheck'; b.textContent = label; b.disabled = true; parent.append(b); return b;
  };
  const tag = item => item.retry ? '<div class="dRetry">↻ ÖNCEKİ HATA</div>' : '';

  /* ---------- 1) kartı İngilizce söyle ---------- */
  async function exCard(item) {
    const { w } = item, id = L.id;
    if (L.noMic || !Access.p.mic || !Mic.usable()) return exPick(item);
    cast('panda');
    const area = work(`${tag(item)}<h2 class="dAsk">Kelimenin İngilizcesini söyle</h2>
      <div class="dCard"><div class="dFace front"><span class="dArt">${artHTML(w)}</span><b>${w.tr}</b></div>
        <div class="dFace back" lang="en"><span class="dArt">${artHTML(w)}</span><b>${w.text}</b></div></div>
      <div class="dMicRow"><button class="dMic" aria-label="Mikrofona dokun ve söyle"><span>🎤</span></button>
        <button class="dHelp" aria-label="İpucu: İngilizcesini dinle">🔊</button></div>
      <div class="dHeard" role="status"></div>
      <button class="dLater">ŞİMDİ KONUŞAMAM</button>`);
    const mic = area.querySelector('.dMic'), heard = area.querySelector('.dHeard');
    panda(DERS_LINES.speak, true, 'encourage');
    return new Promise(res => {
      let tries = 0, busy = false;
      area.querySelector('.dHelp').onclick = () => { if (busy) return; Sfx.playTap(); panda(w.text, false, 'idle'); };
      area.querySelector('.dLater').onclick = () => {
        if (busy) return;
        L.noMic = true; Sfx.playTap(); stop();
        exPick(item).then(res);
      };
      mic.onclick = async () => {
        if (busy) return;
        busy = true; stop(); setPose('listen');
        mic.classList.add('on'); mic.innerHTML = '<span class="dots"><i></i><i></i><i></i><i></i><i></i></span>';
        heard.textContent = 'Mikrofon açılıyor…';
        const r = await Mic.listen({ text: w.text, sounds: w.sounds }, () => { if (alive(id)) heard.textContent = 'Dinliyorum… Şimdi söyle!'; })
          .catch(() => ({ ok: false, heard: [], err: 'start-failed' }));
        if (!alive(id)) return;
        mic.classList.remove('on'); mic.innerHTML = '<span>🎤</span>';
        if (r.ok) {
          L.spoken++;
          area.querySelector('.dCard').classList.add('flip');
          heard.textContent = '';
          result(true, item);
          await panda(w.text, false, 'happy');
          if (!alive(id)) return;
          await sheet(true);
          return res();
        }
        busy = false; setPose('encourage');
        if (!r.heard.length) { heard.textContent = r.err === 'not-allowed' ? 'Mikrofon iznini aç ve tekrar dokun.' : 'Sesini duyamadım. Tekrar dokun ve söyle.'; return; }
        tries++;
        heard.textContent = 'Duyduğum: ' + r.heard[0].slice(0, 40);
        area.querySelector('.dCard').classList.add('shake');
        setTimeout(() => area.querySelector('.dCard')?.classList.remove('shake'), 500);
        if (tries >= 2) {
          busy = true;
          area.querySelector('.dCard').classList.add('flip');
          result(false, item);
          await sheet(false, w.text);
          return res();
        }
        Sfx.playTryAgain();
        panda(DERS_LINES.speak, true, 'encourage');
      };
    });
  }

  /* ---------- 1b) mikrofon yoksa: doğru İngilizceyi seç ---------- */
  async function exPick(item) {
    const { w, pool } = item, id = L.id;
    cast('panda');
    const opts = shuffle([w, ...shuffle(pool.filter(x => norm(x.text) !== norm(w.text))).slice(0, 2)]);
    const area = work(`${tag(item)}<h2 class="dAsk">Doğru olanı seç</h2>
      <div class="dCard small"><div class="dFace front"><span class="dArt">${artHTML(w)}</span><b>${w.tr}</b></div></div>
      <div class="dOpts" lang="en"></div>`);
    const box = area.querySelector('.dOpts');
    panda(DERS_LINES.pick, true, 'encourage');
    return new Promise(res => {
      let done = false;
      for (const o of opts) {
        const b = document.createElement('button');
        b.className = 'dTile big'; b.textContent = o.text;
        b.onclick = async () => {
          if (done) return;
          done = true; stop();
          const ok = o === w;
          b.classList.add(ok ? 'good' : 'bad');
          if (!ok) box.querySelectorAll('.dTile').forEach(x => { if (x.textContent === w.text) x.classList.add('good'); });
          result(ok, item);
          if (ok) await panda(w.text, false, 'happy');
          if (!alive(id)) return;
          await sheet(ok, w.text);
          res();
        };
        box.append(b);
      }
    });
  }

  /* ---------- 2) Ece'nin cümlesini İngilizce kur ---------- */
  async function exBuild(item) {
    const [, tr, en] = item.s, id = L.id;
    cast('ece');
    const target = en.replace(/[.!?]$/, '').split(' ');
    const extra = shuffle([...new Set(item.others.flatMap(x => x[2].replace(/[.!?]$/, '').split(' ')))]
      .filter(x => !target.some(t => norm(t) === norm(x)))).slice(0, 2);
    let bank = shuffle([...target, ...extra]);
    const area = work(`${tag(item)}<h2 class="dAsk">Cümleyi İngilizce kur</h2>
      <button class="dBubble" aria-label="Ece'yi tekrar dinle"><span class="dSpk">🔊</span>${tr}</button>
      <div class="dLine" lang="en"></div>`);
    const line = area.querySelector('.dLine');
    let picked = [];
    const bankEl = tiles(area, bank, (b, word) => {
      b.classList.add('used');
      const t = document.createElement('button');
      t.className = 'dTile'; t.textContent = word;
      t.onclick = () => { if (done) return; Sfx.playTap(); t.remove(); b.classList.remove('used'); picked = picked.filter(p => p.t !== t); check.disabled = !picked.length; };
      line.append(t); picked.push({ t, word }); check.disabled = false;
    });
    const check = checkBtn(area);
    let done = false;
    area.querySelector('.dBubble').onclick = () => { Sfx.playTap(); ece(tr, true); };
    panda(DERS_LINES.build, true).then(r => r && alive(id) && ece(tr, true));
    return new Promise(res => {
      check.onclick = async () => {
        if (done || !picked.length) return;
        done = true; stop();
        const ok = norm(picked.map(p => p.word).join(' ')) === norm(en);
        line.classList.add(ok ? 'good' : 'bad');
        bankEl.querySelectorAll('button').forEach(b => b.disabled = true);
        eceMood(ok ? 'happy' : 'sad');
        result(ok, item);
        if (ok) await panda(en, false, 'happy');
        if (!alive(id)) return;
        await sheet(ok, en);
        res();
      };
    });
  }

  /* ---------- 3) boşluk doldurma ---------- */
  function blankOf(words) {
    const cands = words.map((w, i) => ({ i, w: norm(w) })).filter(x => !SMALL.has(x.w) && x.w.length > 1);
    return (cands.length ? pick(cands) : { i: words.length - 1 }).i;
  }
  async function exFill(item, opt = {}) {
    const id = L.id;
    const en = opt.en || item.s[2], tr = opt.tr ?? item.s[1];
    const words = en.replace(/[.!?]$/, '').split(' ');
    const bi = blankOf(words), answer = words[bi];
    const pool = [...new Set((opt.pool || item.others.flatMap(x => x[2].replace(/[.!?]$/, '').split(' '))).map(x => x.replace(/[.,!?]/g, '')))]
      .filter(x => norm(x) !== norm(answer) && !SMALL.has(norm(x)));
    const choices = shuffle([answer.replace(/[.,!?]/g, ''), ...shuffle(pool).slice(0, 2)]);
    cast('ece');
    const area = work(`${tag(item)}<h2 class="dAsk">${opt.title || 'Boşluğu doldur'}</h2>
      <button class="dBubble" aria-label="Ece'yi tekrar dinle"><span class="dSpk">🔊</span>${opt.q || tr}${opt.q && tr ? `<small>${tr}</small>` : ''}</button>
      <div class="dSentence" lang="en">${words.map((w, i) => i === bi ? '<span class="dGap"></span>' : `<span>${w}</span>`).join(' ')}</div>`);
    const gap = area.querySelector('.dGap');
    let chosen = null, done = false;
    const bankEl = tiles(area, choices, (b, word) => {
      bankEl.querySelectorAll('.dTile').forEach(x => x.classList.remove('used'));
      b.classList.add('used'); chosen = word; gap.textContent = word; gap.classList.add('filled'); check.disabled = false;
    });
    gap.onclick = () => { if (done || !chosen) return; chosen = null; gap.textContent = ''; gap.classList.remove('filled'); bankEl.querySelectorAll('.dTile').forEach(x => x.classList.remove('used')); check.disabled = true; };
    const check = checkBtn(area);
    const say = () => opt.q ? ece(opt.q, false) : ece(tr, true);
    area.querySelector('.dBubble').onclick = () => { Sfx.playTap(); say(); };
    panda(opt.line || DERS_LINES.fill, true).then(r => r && alive(id) && say());
    return new Promise(res => {
      check.onclick = async () => {
        if (done || !chosen) return;
        done = true; stop();
        const ok = norm(chosen) === norm(answer);
        gap.classList.add(ok ? 'good' : 'bad');
        bankEl.querySelectorAll('button').forEach(b => b.disabled = true);
        eceMood(ok ? 'happy' : 'sad');
        result(ok, item);
        if (ok) await panda(en, false, 'happy');
        if (!alive(id)) return;
        await sheet(ok, en);
        res();
      };
    });
  }

  /* ---------- 4) Ece soruyor, cevabı tamamla ---------- */
  function exChat(item) {
    const [, q, qtr, answers] = item.c;
    // çeldiriciler başka bir doğru cevap olmasın: diğer seçeneklerin ve özel adların kelimeleri çıkarılır
    const ban = new Set(answers.flatMap(a => a.replace(/[.!?]$/, '').split(' ').map(norm)));
    const pool = conversations.flat().flatMap(c => c[3][0].replace(/[.!?]$/, '').split(' ').slice(1))
      .filter(w => !ban.has(norm(w)) && !/^[A-Z]/.test(w));
    return exFill(item, { en: answers[0], tr: qtr, q, pool, title: 'Ece’ye cevap ver', line: DERS_LINES.chat });
  }

  /* ---------- önceki hatalar arası ekran ---------- */
  async function interlude() {
    const id = L.id;
    cast('panda');
    const area = work(`<div class="dTalk"><p>${DERS_LINES.review}</p></div><button class="dCheck go">HAZIRIM!</button>`);
    setPose('encourage');
    panda(DERS_LINES.review, true, 'encourage');
    await new Promise(r => area.querySelector('.dCheck').onclick = () => { Sfx.playTap(); stop(); r(); });
    return alive(id);
  }

  /* ---------- ders sonu ---------- */
  async function finish() {
    const id = L.id;
    cast('panda');
    $d('.dMain').classList.add('end');
    const total = L.right + L.wrong, acc = total ? Math.round(100 * L.right / total) : 100;
    const area = work(`<h2 class="dWow">Harikasın!</h2><p class="dSub">Bugün bir ders daha bitirdin.</p>
      <div class="dStats">
        <div class="st y"><small>TOPLAM YILDIZ</small><b>⭐ ${L.stars}</b></div>
        <div class="st g"><small>DOĞRULUK</small><b>🎯 %${acc}</b></div>
        <div class="st b"><small>SÖYLENEN KELİME</small><b>🗣️ ${L.spoken}</b></div>
      </div>
      <button class="dCheck go">YILDIZLARI AL</button>`);
    area.querySelectorAll('.st').forEach((s, i) => s.style.setProperty('--d', (i * 0.25) + 's'));
    setPose('celebrate');
    Sfx.playFanfare?.();
    if (typeof confetti === 'function') confetti(innerWidth / 2, innerHeight / 3, 60);
    panda(DERS_LINES.end, true, 'celebrate');
    const state = Store.get(), best = state.ders || {};
    best[L.ti] = Math.max(best[L.ti] || 0, L.stars);
    Store.set({ ders: best, dersTotal: (state.dersTotal || 0) + L.stars });
    await new Promise(r => area.querySelector('.dCheck').onclick = () => { Sfx.playCoin?.(); r(); });
    if (alive(id)) close();
  }

  /* ---------- akış ---------- */
  async function open(ti) {
    await Clips.ready;
    mount();
    L = { id: Symbol('ders'), ti, queue: build(ti), done: 0, misses: [], combo: 0, stars: 0, right: 0, wrong: 0, spoken: 0, noMic: false };
    $d('.dMain').classList.remove('end');
    $d('.dSheet').hidden = true; $d('.dBurst').hidden = true;
    Clips.warm(L.queue.flatMap(it => it.type === 'card' ? [[it.w.tr, true], [it.w.text]] : it.type === 'chat' ? [[it.c[1]]] : [[it.s[1], true], [it.s[2]]]));
    show('ders');
    bar();
    const id = L.id;
    // Ece kendini tanıtır
    cast('ece');
    work(`<button class="dBubble big"><span class="dSpk">🔊</span>${DERS_LINES.hi}</button>`);
    eceMood('happy');
    await ece(DERS_LINES.hi, true);
    if (!alive(id)) return;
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
      const item = L.queue.shift();
      eceMood(null);
      if (item.type === 'card') await exCard(item);
      else if (item.type === 'build') await exBuild(item);
      else if (item.type === 'fill') await exFill(item);
      else await exChat(item);
      if (!alive(id)) return;
      L.done++; bar();
    }
    if (alive(id)) await finish();
  }
  function close() {
    stop(); Mic.stop();
    const ti = L?.ti; L = null;
    show('map');
    if (ti != null && typeof renderMissions === 'function' && document.querySelector('#lessonActions')) dersButton(ti);
  }
  /** harita: tema görevlerinin yanına "Panda Dersi" düğmesi */
  function dersButton(ti) {
    const bar = document.querySelector('#lessonActions');
    if (!bar || !sentenceSets[ti]) return;
    let b = document.getElementById('dersBtn');
    if (!b) { b = document.createElement('button'); b.id = 'dersBtn'; bar.prepend(b); }
    const best = (Store.get().ders || {})[ti];
    b.innerHTML = '🐼 Panda Dersi' + (best ? ` <small>⭐ ${best}</small>` : '');
    b.onclick = () => { Sfx.playTap(); open(ti); };
  }
  return { open, close, dersButton, get active() { return !!L; } };
})();
