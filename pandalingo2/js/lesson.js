/* Ders motoru: alıştırma üretimi, alıştırma ekranları, sonuç paneli, seri, ders sonu */
const strip = s => s.replace(/[.,!?…“”"]/g, '').trim();
const toks = s => s.split(/\s+/).map(strip).filter(Boolean);
const same = (a, b) => strip(a).toLocaleLowerCase('tr') === strip(b).toLocaleLowerCase('tr');
const bubbleWords = t => t.split(' ').map(x => `<span>${esc(x)}</span>`).join(' ');
const pieces = tr => tr.split('…').map(x => x.trim()).filter(Boolean); // 'Benim … var' → iki parça
/** Cümlenin sözcüklerini parçalarına ayırır: [sözcük grubu, parça no]. lang: 'en' | 'tr' */
function split(text, en, lang) {
  const P = PARTS[partKey(en)], T = text.split(' '); if (!P) return null; const low = x => strip(x).toLocaleLowerCase(lang), out = [];
  const segs = P.flatMap((p, i) => (lang === 'en' ? [p[0]] : pieces(p[1])).map(x => [x.split(' ').map(low), i])).sort((a, b) => b[0].length - a[0].length); let at = 0;
  while (at < T.length) { const k = segs.findIndex(([s]) => s.every((x, j) => at + j < T.length && low(T[at + j]) === x)); if (k < 0) return null; const [s, i] = segs.splice(k, 1)[0]; out.push([T.slice(at, at + s.length), i]); at += s.length; }
  return out;
}
/** Parçada resmi olan bir kelime varsa onu bul: 'a yellow beak' → beak */
const partArt = en => { const T = en.replace(/^(is|are|a|an|the|my|your|to|in my|in the) /i, '').replace(/^(the|a|an) /i, ''); for (const x of [en, ...(en === 'Happy' ? [] : [en.toLowerCase()]), en.replace(/^is /, ''), T, T.replace(/^\S+ /, '')]) for (const k of [x, x.replace(/s$/, ''), x.replace(/es$/, ''), x.replace(/ies$/, 'y'), x + 's']) if (WORDS[k] && !['listen', 'look', 'name', 'open', 'close', 'touch'].includes(k)) return WORDS[k].img; return null; };
/** Dokununca anlamı çıkan sözler */
const hintWords = (text, en, lang) => { const p = split(text, en, lang); return p ? p.map(([w, i]) => `<button class="wd" data-en="${esc(en)}" data-p="${i}" data-l="${lang}">${w.map(x => `<span>${esc(x)}</span>`).join(' ')}</button>`).join(' ') : bubbleWords(text); };
/** Söz baloncuğu: bilinmeyen parçanın karşılığı */
const Tip = { e: null, hide() { this.e && this.e.remove(); this.e = null; clearTimeout(this.t); },
  show(b) { this.hide(); if ($('.mic.on')) return; const p = PARTS[partKey(b.dataset.en)][b.dataset.p], e = this.e = h(`<div class="wtip" role="status"><b>${esc(b.dataset.l === 'en' ? gloss(p) : p[0])}</b></div>`), r = b.getBoundingClientRect(); document.body.append(e); const w = e.offsetWidth, x = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)); e.style.left = x + 'px'; e.style.top = r.top - e.offsetHeight - 10 + 'px'; e.style.setProperty('--a', r.left + r.width / 2 - x + 'px'); e.animate([{ opacity: 0, transform: 'translateY(8px) scale(.8)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: spring }); b.dataset.l === 'en' ? sayBoth(p, () => this.e === e) : sayPart(p[0]); this.t = setTimeout(() => this.hide(), 3600); } };
const sayPart = (t, o) => { const k = PART_SAY[partKey(t)]; if (WORDS[t]) return Sound.say('panda', 'en', t, o); return k ? Sound.say('panda', 'en', k, o) : Promise.resolve(); };
/** İngilizcesi, ardından Türkçesi */
const sayBoth = async (p, still, o) => { await sayPart(p[0], o); await wait(140); const t = gloss(p); if (still() && !Sound.talking && PART_TR.has(t)) return Sound.say('panda', 'tr', t, o); };
addEventListener('click', e => { const b = e.target.closest('.wd'); b ? Tip.show(b) : Tip.hide(); });
addEventListener('scroll', () => Tip.hide(), { capture: true, passive: true });

/* ---------- Alıştırma üretimi ---------- */
const Make = {
  others(en, n, pool) { // görsel olarak ayırt edilebilir çeldiriciler: önce aynı bölüm
    const W = WORDS[en], used = new Set([W.img, W.tr]), res = []; const u = Object.keys(WORDS).filter(k => k !== en);
    const kind = W.img[0] === '@' ? '' : W.img.split(':')[0].length === 1 ? W.img.split(':')[0] : '';
    const order = [...shuffle(pool || []).filter(x => x !== en), ...shuffle(u.filter(k => kind ? WORDS[k].img.startsWith(kind + ':') : WORDS[k].unit === W.unit && !/^[a-z]:/.test(WORDS[k].img))), ...shuffle(u)];
    const clash = [['student', 'boy', 'Hi', 'friend', 'girl', 'Hello', 'Goodbye', 'fine', 'thank you', 'name', 'listen', 'look', 'Welcome'], ['pet', 'dog'], ['goldfish', 'fish', 'in the bowl'], ['board', 'classroom'], ['head', 'face', 'touch', 'hair', 'boy', 'nose', 'mouth', 'ear', 'eye'], ['mother', 'sister', 'family', 'grandmother', 'long hair', 'Welcome', 'principal', 'teacher'], ['father', 'brother', 'short hair', 'boy'], ['bag', 'in the bag'], ['cat', 'on the bed', 'bed'], ['tree', 'tall', 'short', 'on the tree', 'park'], ['orange', 'oranges'], ['open', 'close', 'book', 'notebook'], ['bedroom', 'bed', 'house'], ['glasses', 'grandmother', 'grandfather'], ['big', 'small'], ['sit down', 'stand up', 'chair'], ['tail', 'cat', 'whiskers', 'paw'], ['happy', 'tired', 'hungry', 'boy', 'surprised'], ['cat', 'kitten'], ['lunch', 'breakfast', 'dinner', 'canteen'], ['bird', 'on the tree', 'beak'], ['hot', 'sun', 'tired', 'sad'], ['cold', 'hat', 'coat', 'scarf', 'gloves'], ["It's raining", 'umbrella', 'coat', 'cloud'], ["It's snowing", 'cold', 'hat', 'scarf'], ['thirsty', 'water', 'milk', 'hungry', 'yummy', 'mouth', 'boy'], ['yummy', 'oranges', 'hungry', 'happy', 'boy'], ['kid', 'boy', 'student', 'friend', 'Hi', 'Hello', 'Goodbye', 'happy', 'body', 'brother', 'son'], ['lunch hall', 'canteen', 'lunch', 'classroom'], ['read a book', 'book', 'student', 'library'], ['write', 'draw', 'pencil', 'desk', 'student'], ['draw', 'crayon', 'coloured pencils', 'table'], ['coloured pencils', 'pencil', 'crayon'], ['chalk', 'board', 'white'], ['bookcase', 'book', 'library'], ['smart board', 'board', 'computer', 'tablet'], ['wall', 'house'], ['run', 'jump', 'dance', 'sing', 'play', 'happy', 'boy', 'body'], ['play', 'friend', 'puzzle', 'girl'], ['dad', 'son', 'daughter', 'father', 'mother', 'family', 'brother', 'sister', 'boy', 'girl', 'teacher', 'baby', 'grandfather'], ['handsome', 'father', 'dad', 'brother', 'short hair', 'happy', 'hair', 'teacher', 'principal'], ['blond hair', 'dark hair', 'long hair', 'short hair', 'hair', 'girl', 'sister', 'face', 'head', 'mother'], ['doorbell', 'door'], ['dollhouse', 'house', 'bedroom'], ['coffee table', 'table', 'coffee', 'living room', 'desk'], ['claw', 'paw', 'bird', 'beak', 'tail'], ['coffee', 'breakfast', 'tea'], ['lettuce', 'spinach', 'broccoli'], ['pepper', 'tomato'], ['cauliflower', 'broccoli'], ['black', 'dark hair']];
    const bad = new Set(clash.filter(g => g.includes(en)).flat()), same = new Set([['Hello', 'Hi', 'Goodbye', 'Welcome'], ['fish', 'goldfish'], ['pet', 'dog'], ['big', 'tall'], ['small', 'short'], ['kid', 'boy'], ['father', 'dad'], ['dad', 'son'], ['dad', 'daughter'], ['long hair', 'blond hair'], ['long hair', 'dark hair'], ['short hair', 'blond hair'], ['dark hair', 'handsome'], ['cucumber', 'courgette'], ['lunch hall', 'canteen'], ['coffee', 'coffee table']].filter(g => g.includes(en)).flat()); // same: resmi neredeyse aynı; aynı dersin kelimesi olsa bile yan yana gelmez
    for (const k of order) { const w = WORDS[k]; if (res.length >= n) break; if (used.has(w.img) || used.has(w.tr) || res.includes(k)) continue; if (same.has(k) || (bad.has(k) && !(pool || []).includes(k))) continue; used.add(w.img); used.add(w.tr); res.push(k); }
    return res;
  },
  noise(ans, lang, n, words) { // fazladan sözcükler: YALNIZCA çocuğun öğrendiği kelimelerden
    const low = t => t.toLocaleLowerCase('tr'), have = ans.flatMap(x => low(x).split(' ')), own = new Set(words), res = [];
    const pool = [...shuffle(words), ...shuffle(Object.keys(Store.d.w).filter(w => WORDS[w] && !own.has(w)))].filter(w => !w.includes(' ')).map(w => lang === 'en' ? w : WORDS[w].tr).filter(t => !/[()]/.test(t));
    for (const t of pool) { if (res.length >= n) break; const k = low(t), stem = k.slice(0, 3); if (!res.includes(t) && !have.some(x => x.startsWith(stem) || k.startsWith(x))) res.push(t); } return res;
  },
  /** Basamak: önce anlamlı parçalar ('I see'), cümle oturunca tek tek kelimeler */
  build(s, dir, words, { whole = (Store.d.met[partKey(s[0])] || 0) < 3, extra = whole ? 0 : 1 } = {}) {
    const [en, tr, img] = s, txt = dir === 'en' ? en : tr, P = split(txt, en, dir), parts = P && P.length > 1 ? P.map(([w]) => strip(w.join(' '))) : toks(txt), ans = whole ? parts : toks(txt);
    const mk = (a, n) => ({ ans: a, tiles: shuffle([...a, ...this.noise(a, dir, a.length < 2 ? 2 : n, words)]) }); return { type: 'build', en, tr, img, dir, ...mk(ans, extra), easy: { ans: parts, tiles: parts } };
  },
  /** Yardımla çözülen bilgi ders sonunda bir kez, başka biçimde yeniden sorulur */
  again(s) {
    const x = { ...s, again: true }; if (x.ans) { x.ans = s.easy.ans; x.tiles = shuffle(s.easy.tiles); if (x.ans.length < 2) x.tiles = shuffle(s.tiles); else if (s.dir === 'en') x.type = s.type === 'build' ? 'dictate' : 'build'; }
    if (s.type === 'pick') { x.audio = !s.audio; x.opts = shuffle(s.opts); } if (s.type === 'yesno') return { type: 'pick', w: s.w, audio: true, opts: shuffle([s.w, ...this.others(s.w, 3)]), again: true };
    if (s.type === 'blank') return { ...this.build([s.en, s.tr, s.img], 'en', [], { whole: true, extra: 0 }), again: true }; return x;
  },
  /** Hiçbir cümle öğretilmeden sorulmaz: ilk kullanımından hemen önce tanıtılır */
  teach(steps, fresh) { const seen = new Set(); return steps.flatMap(s => { const k = s.en && partKey(s.en); if (!k || !PARTS[k] || WORDS[s.en] || seen.has(k)) return [s]; seen.add(k); return fresh || !Store.d.met[k] ? [{ type: 'meet', en: s.en, tr: s.tr, img: s.img }, s] : [s]; }); },
  blank(s, words) { const T = s[0].split(' '); for (const w of shuffle(words)) { const i = T.findIndex(t => same(t, w)); if (i >= 0 && !w.includes(' ')) { const cap = x => /^[A-Z]/.test(x), grp = x => (WORDS[x].img.match(/^@?[a-z]+/) || [''])[0], fit = x => !x.includes(' ') && x !== w && cap(x) === cap(w); // çeldirici aynı türden olsun: önce aynı ders, sonra aynı resim takımı
      const near = this.others(w, 12, words).filter(fit), more = shuffle(Object.keys(WORDS).filter(x => fit(x) && WORDS[x].unit === WORDS[w].unit)), o = [...new Set([...near.filter(x => words.includes(x)), ...more.filter(x => grp(x) === grp(w)), ...near, ...more, ...this.others(w, 9, words).filter(x => !x.includes(' '))])].sort((a, b) => (words.includes(b) || !!Store.d.w[b]) - (words.includes(a) || !!Store.d.w[a])).slice(0, 2); return { type: 'blank', en: s[0], tr: s[1], img: s[2], at: i, w, opts: shuffle([w, ...o]) }; } } return null; },
  spellable: w => /^[a-zA-Z]{3,9}$/.test(w),
  review(words) {
    return words.map((w, i) => ({ type: 'pick', w, audio: i % 2 === 0, review: true, opts: shuffle([w, ...this.others(w, 3)]) }));
  },
  /** Önceki günün en fazla beş yeni sözü. İki eski tekrar yeri ve aynı
      içerikteki ek sorular kullanılır. Tanıtımlar ve hata yardımları korunur. */
  schedule(steps, l, again) {
    const outside = w => !l.words.includes(w);
    const pending = Store.pending().filter(outside).slice(0, 5);
    const fallback = [...new Set([...Store.later(), ...Store.due()])].filter(w => outside(w) && !pending.includes(w));
    const words = pending.concat(fallback.slice(0, Math.max(0, 2 - pending.length)));
    const limit = Math.min(27, steps.length + Math.min(2, words.length));
    // Derste yalnızca bir kez gelen türler. Sırayla çıkar; biri hep sona kalır ki
    // ders "doğru resme dokun" sorularından ibaret olmasın.
    const once = [
      s => s.type === 'pairs' && s.mode === 'audio' && !again,
      s => s.type === 'first',
      s => s.type === 'yesno',
    ].filter(f => steps.some(f));
    const turn = Number(l.id.split('l')[1]) % (once.length || 1);
    const [a, b, ...last] = [...once.slice(turn), ...once.slice(0, turn)];
    const order = [
      ...(once.length > 2 ? [a] : []),
      s => s.type === 'build' && s.dir === 'en' && steps.some(x => x !== s && x.en === s.en && x.ans),
      ...(once.length > 2 ? [b] : [a]),
      s => s.type === 'blank' && steps.some(x => x.ans && x.en === s.en),
      s => s.type === 'speak' && l.words.includes(s.en) && !s.recall,
      ...(once.length > 2 ? last : [b]),
    ].filter(Boolean);
    for (const optional of order) {
      if (steps.length + words.length <= limit) break;
      const i = steps.findIndex((s, k) => optional(s) && steps[k - 1]?.type !== 'meet'); // tanıtımın hemen ardındaki soru kalır
      if (i >= 0) steps.splice(i, 1);
    }
    if (!again) this.older(steps, l, l.words.concat(words));
    const repeat = this.review(words);
    for (let i = 0; i < repeat.length; i++) {
      // Tanıtım ve onu izleyen soru arasına tekrar sokma.
      let pos = Math.floor((i + 1) * steps.length / (repeat.length + 1));
      while (pos < steps.length && pos && ['intro', 'meet'].includes(steps[pos - 1].type)) pos++;
      steps.splice(pos, 0, repeat[i]);
    }
    return steps;
  },
  /** Kalan tek seferlik oyunlar eski sözlerle oynanır. Böylece ders uzamadan
      üç gün ve daha uzun arayla tekrar gelir. Yeni söz konuşma kapalıyken
      başka en az iki soruda geçmiyorsa oyun yeni sözde kalır. */
  older(steps, l, busy) {
    const W = Store.later().filter(w => !busy.includes(w)), say = Number(l.id.split('l')[1]) % 2;
    const take = ok => { const i = W.findIndex(ok); return i < 0 ? null : W.splice(i, 1)[0]; };
    const has = (s, w) => s.type !== 'intro' && s.type !== 'meet' && (s.ws ? s.ws.includes(w) : s.w ? s.w === w : s.en === w || (!!s.en && usedWords(s.en).includes(w)));
    const enough = s => l.words.every(w => !has(s, w) || steps.filter(x => x !== s && x.type !== 'speak' && has(x, w)).length >= 2);
    steps.forEach((s, i) => {
      if (!['first', 'yesno'].includes(s.type) && !(s.type === 'pairs' && s.mode === 'audio') && !(s.recall && say)) return;
      if (!enough(s)) return;
      if (s.type === 'pairs') {
        const ws = [];
        for (const w of W) if (ws.length < 4 && !ws.some(x => WORDS[x].tr === WORDS[w].tr || WORDS[x].img === WORDS[w].img)) ws.push(w);
        if (ws.length < 4) return;
        ws.forEach(w => take(x => x === w));
        steps[i] = { type: 'pairs', ws, mode: 'audio', review: true };
        return;
      }
      const w = take(s.type === 'first' ? this.spellable : () => true);
      if (!w) return;
      steps[i] = s.type === 'first' ? { type: 'first', w, review: true }
        : s.type === 'yesno' ? { type: 'yesno', w, yes: s.yes, show: s.yes ? w : this.others(w, 1)[0], review: true }
        : { ...s, en: w, tr: WORDS[w].tr, img: WORDS[w].img, review: true }; // resme bakıp eski sözü söyler
    });
  },
  lesson(l, unit, again) {
    const row = l.words.every(w => /^[dn]:/.test(WORDS[w].img)), W = row ? [...l.words] : shuffle(l.words), S = l.sentences, s = [], half = Math.ceil(W.length / 2); let sp = 0;
    const pickOf = (w, audio) => ({ type: 'pick', w, audio, opts: shuffle([w, ...this.others(w, 3, l.words)]) });
    const intro = w => { if (!again && !Store.d.w[w]) s.push({ type: 'intro', w }); };
    W.slice(0, half).forEach(intro); W.slice(0, half).forEach((w, i) => s.push(pickOf(w, i % 2)));
    if (W[0]) s.push({ type: 'speak', en: W[0], tr: WORDS[W[0]].tr, img: WORDS[W[0]].img });
    W.slice(half).forEach(intro); W.slice(half).forEach((w, i) => s.push(pickOf(w, i % 2 ^ 1)));
    s.push({ type: 'pairs', ws: W.slice(0, 4), mode: again ? 'audio' : 'tr' });
    if (S[0]) { s.push(this.build(S[0], 'tr', l.words, { extra: 0 })); s.push({ type: 'speak', en: S[0][0], tr: S[0][1], img: S[0][2] }); }
    const sw = W.find(x => this.spellable(x)); if (sw) s.push({ type: again ? 'spell' : 'first', w: sw });
    const yn = W[1] || W[0], yes = Math.random() < .5; s.push({ type: 'yesno', w: yn, show: yes ? yn : this.others(yn, 1, l.words)[0], yes });
    if (S[1]) s.push({ ...this.build(S[1], 'en', l.words, { extra: 0 }), type: 'dictate' });
    if (l.dialogs[0]) s.push({ type: 'chat', d: l.dialogs[0], who: unit.host });
    if (S[0]) s.push(this.build(S[0], 'en', l.words));
    const b = S.map(x => this.blank(x, l.words)).find(Boolean); if (b) s.push(b);
    if (l.dialogs[1]) s.push({ type: 'chat', d: l.dialogs[1], who: unit.host });
    const sw2 = W.filter(x => this.spellable(x))[1] || sw; if (sw2 && !again) s.push({ type: 'spell', w: sw2 });
    if (S[2]) s.push(this.build(S[2], Math.random() < .5 ? 'tr' : 'en', l.words)); else if (S[1]) s.push(this.build(S[1], 'en', l.words));
    if (S[3]) s.push({ ...this.build(S[3], 'en', l.words), type: 'dictate' });
    if (S[1]) s.push({ type: 'speak', en: S[1][0], tr: S[1][1], img: S[1][2] });
    const rc = W[W.length - 1]; s.push({ type: 'speak', recall: true, en: rc, tr: WORDS[rc].tr, img: WORDS[rc].img }); // hatırlayarak söyleme
    if (l.words.length >= 4 && !again && S.length < 3) s.push({ type: 'pairs', ws: shuffle(l.words).slice(0, 4), mode: 'audio' });
    return this.schedule(this.teach(s, !again), l, again);
  },
  mixed(words, sents, n, kinds) { // tekrar ve bölüm sonu
    const s = [], W = shuffle(words), S = shuffle(sents); let i = 0, j = 0; const uOf = w => UNITS.find(u => u.id === WORDS[w].unit);
    const mk = { pick: () => { const w = W[i++ % W.length]; return { type: 'pick', w, audio: Math.random() < .6, opts: shuffle([w, ...this.others(w, 3)]) }; }, listen: () => { const w = W[i++ % W.length]; return { type: 'pick', w, audio: true, opts: shuffle([w, ...this.others(w, 3)]) }; },
      pairs: () => { const ws = []; for (let k = 0; k < W.length && ws.length < 4; k++) { const w = W[(i + k) % W.length]; if (!ws.some(x => WORDS[x].tr === WORDS[w].tr)) ws.push(w); } i += 4; return ws.length > 1 ? { type: 'pairs', ws, mode: Math.random() < .5 ? 'audio' : 'tr' } : null; },
      spell: () => { const w = W.slice(i).concat(W).find(x => this.spellable(x)); i++; return w ? { type: 'spell', w } : null; }, yesno: () => { const w = W[i++ % W.length], yes = Math.random() < .5; return { type: 'yesno', w, show: yes ? w : this.others(w, 1)[0], yes }; },
      build: () => { const x = S[j++ % S.length]; return x && this.build(x[0], Math.random() < .5 ? 'en' : 'tr', words); }, dictate: () => { const x = S[j++ % S.length]; return x && { ...this.build(x[0], 'en', words), type: 'dictate' }; }, speak: () => { const x = S[j++ % S.length]; return x && { type: 'speak', en: x[0][0], tr: x[0][1], img: x[0][2] }; }, say: () => { const w = W[i++ % W.length]; return { type: 'speak', en: w, tr: WORDS[w].tr, img: WORDS[w].img }; } };
    for (let k = 0; s.length < n && k < n * 3; k++) { const x = mk[kinds[k % kinds.length]](); if (x) s.push(x); } return this.teach(s);
  },
};

/* ---------- Oynatıcı ---------- */
const TITLE = { intro: 'Yeni kelime', meet: 'Cümleyi tanı', pick: 'Doğru resme dokun', hear: 'Dinle ve doğru resme dokun', build: 'Cümleyi çevir', dictate: 'Duyduğunu sırayla diz', pairs: 'Eşleşen çiftlere dokun', speak: 'Tekrar et', spell: 'Harfleri sırayla diz', first: 'Hangi harfle başlıyor?', yesno: 'Resim ile kelime aynı mı?', chat: 'Ne cevap verirsin?', blank: 'Boşluğu doldur' };

class Lesson {
  /** need: geçmek için ilk seferde doğru yüzdesi (bölüm sonu) */
  constructor({ steps, saveId, resume, title, unit, onEnd, reward = 15, noSpeak = false, need = 0 }) {
    Object.assign(this, { title, unit, onEnd, reward, need }); this.one = { ok: 0, no: 0 }; this.tried = 0; this.weak = new Set(); this.canSpeak = Store.d.set.speak && !noSpeak && Mic.canRecord;
    // Konuşma sahnesindeki cümle tanıtımları tek başına alıştırma sayılmaz.
    this.speechOnly = steps.some(s => s.type === 'speak') && steps.every(s => s.type === 'speak' || s.type === 'meet');
    this.speechCount = this.speechOnly ? steps.filter(s => s.type === 'speak').length : 0;
    this.queue = steps.filter(s => this.canSpeak || s.type !== 'speak'); this.total = this.queue.length; this.i = 0; this.done = 0; this.combo = 0; this.best = 0; this.right = 0; this.wrong = 0; this.said = 0; this.t0 = Store.clock(); this.halfDone = this.total < 9; this.retryNote = false; this.dead = false; this.words = new Set();
    this.saveId=saveId;
    if (saveId && resume) {
      for(const k of ['i','total','done','one','tried','combo','best','right','wrong','said','halfDone','retryNote']) this[k]=resume[k];
      this.words=new Set(resume.words);this.weak=new Set(resume.weak);
    }
    this.el = h(`<section class="lesson"><header><button class="ghost" data-x aria-label="Dersten çık">${ICON.x}</button><div class="barwrap"><b class="streak"></b><div class="bar" role="progressbar" aria-label="Ders ilerlemesi" aria-valuemin="0" aria-valuemax="100"><i><u></u></i></div></div><div class="purse">${ICON.bamboo}<b>${Store.d.bamboo}</b></div></header><main></main><footer><div class="panel"><svg class="crest" viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true"><g>${[14, 58, 104, 148, 196, 240, 290, 334, 380].map((x, i) => `<path style="--i:${i}" d="M${x} 44 Q${x - 26} ${16 - (i % 3) * 7} ${x + (i % 2 ? 14 : -10)} ${2 + (i % 3) * 5} Q${x + 28} 20 ${x} 44Z"/>`).join('')}</g></svg><div class="msg" aria-live="polite"></div></div><button class="btn go" data-go disabled>KONTROL ET</button></footer></section>`);
    $('#app').append(this.el); document.body.classList.add('in-lesson'); if (this.canSpeak) Mic.warm(); this.main = $('main', this.el); this.go = $('[data-go]', this.el); this.panel = $('.panel', this.el);
    $('[data-x]', this.el).onclick = () => this.quit(); this.go.onclick = () => this.onGo && this.onGo();
    this.key = e => { if (e.key === 'Enter' && !this.go.disabled && !e.repeat && !$('.sheet') && document.activeElement?.tagName !== 'BUTTON') this.go.click(); }; addEventListener('keydown', this.key);
    this.turned = () => requestAnimationFrame(() => { const b = $('.step:last-child', this.main); if (b) refit(b); }); addEventListener('resize', this.turned); // tablet döndürülünce soru yeniden sığar
    this.el.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: calm.matches ? 0 : 380, easing: out }); this.next();
  }
  checkpoint() {
    if(!this.saveId || this.dead)return;
    const r={words:[...this.words],weak:[...this.weak],queue:this.queue};
    for(const k of ['i','total','done','one','tried','combo','best','right','wrong','said','halfDone','retryNote'])r[k]=this[k];
    Store.d.englishRuns[this.saveId]=r;
    Store.save();
  }
  bar() { const p = Math.min(100, this.done / this.total * 100); $('.bar i', this.el).style.width = Math.max(4, p) + '%'; $('.bar', this.el).ariaValueNow = Math.round(p); this.el.classList.toggle('hot', this.combo >= 5); const s = $('.streak', this.el); s.textContent = this.combo >= 2 ? `SERİ ×${this.combo}` : ''; s.style.left = Math.max(8, Math.min(86, p)) + '%'; if (this.combo >= 2) s.animate([{ transform: 'translateX(-50%) scale(.4)' }, { transform: 'translateX(-50%) scale(1)' }], { duration: 380, easing: spring }); }
  setGo(text, on, kind = '') { this.go.textContent = text; this.go.disabled = !on; this.go.className = 'btn go ' + kind; this.go.hidden = false; }
  async next() {
    if (this.dead) return; Tip.hide(); Sound.stop(); Mic.stop(true); this.el.classList.remove('res-ok', 'res-no', 'res-soft');
    if (this.speechOnly && !this.canSpeak) return this.finish();
    if (!this.canSpeak) this.queue = this.queue.filter((s, k) => k < this.i || s.type !== 'speak' || (this.total--, false));
    if (this.i >= this.queue.length) return this.finish();
    if (!this.halfDone && this.done >= this.total / 2) { this.halfDone = true; await this.cheer(); if (this.dead) return; }
    this.checkpoint(); if(this.saveId)this.bar();
    const s = this.s = this.queue[this.i]; if (s.again && !this.retryNote) { this.retryNote = true; await this.cheer('Takıldıklarımıza bir daha bakalım', 'retry', 'think'); if (this.dead) return; }
    this.locked = false; this.tries = 0; const box = h(`<div class="step t-${s.type}"><h2><button class="qsay" aria-label="Soruyu dinle">${esc(s.type === 'pick' && s.audio ? TITLE.hear : s.type === 'build' ? (s.dir === 'en' ? 'İngilizceye çevir' : 'Türkçeye çevir') : TITLE[s.type])}</button></h2></div>`);
    const tip = s.type === 'pick' && s.audio ? 'hear' : s.recall ? 'recall' : s.type; $('.qsay', box).onclick = () => Sound.say('panda', 'tr', SAY[tip]);
    if (s.again) box.prepend(h(`<div class="badge again">${ICON.retry} BİR DAHA</div>`)); else if (s.review) box.prepend(h(`<div class="badge">${ICON.retry} HATIRLA</div>`)); else if (s.type === 'intro' || s.type === 'meet') box.prepend(h(`<div class="badge new">${ICON.star} YENİ</div>`));
    this.setGo('KONTROL ET', false); this.onGo = null; this.rig = null; this.voice = null; this.answer = null; Step[s.type](this, s, box);
    offerTranslation(this, s, box);
    const old = this.main.lastElementChild; [...this.main.children].forEach(c => c !== old && c.remove()); this.main.append(box); fitStep(box); const D = calm.matches || !old ? 0 : 330; if (old) { sfx('slide'); old.classList.add('leaving'); old.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateX(-105%)', opacity: .2 }], { duration: D, easing: 'cubic-bezier(.5,0,.3,1)' }).onfinish = () => old.remove(); if (!D) old.remove(); box.animate([{ transform: 'translateX(105%)' }, { transform: 'none' }], { duration: D, easing: 'cubic-bezier(.4,0,.1,1)' }); }
    await wait(D + 60); if (this.s !== s || this.dead) return; const seen = Store.d.tips[tip] || 0;
    if (seen < 2) { Store.d.tips[tip] = seen + 1; await Sound.say('panda', 'tr', SAY[tip]); if (this.s !== s || this.locked || this.dead) return; } this.voice && this.voice();
  }
  /** Seçilen cevabı bağla */
  ready(fn, auto) { this.answer = fn; if (auto) return this.check(); this.setGo('KONTROL ET', !!fn); this.onGo = () => this.check(); }
  check() { if (this.locked || !this.answer) return; this.result(this.answer()); }
  /** r: { ok, show, tr, say, soft } */
  async result(r) {
    if (this.dead || this.locked) return; if (!r.ok && r.coach && this.tries < 3) return this.coach(r); this.locked = true; Sound.stop(); const s = this.s, key = s.w || (s.type === 'speak' && WORDS[s.en] ? s.en : null), kindOf = SKILL(s), helped = this.tries > 0; $$('button', this.main).forEach(b => b.disabled = true); this.go.disabled = true;
    if (s.type === 'chat' && r.ok) (Store.d.dialogs ||= {})[partKey(s.d[0])] = true;
    if (key) {
      this.words.add(key);
      if (s.type !== 'intro' && !r.soft && !helped) Store.word(key, r.ok, kindOf, s.type === 'pick' && !s.again && !s.hint);
    }
    if (s.ws) s.ws.forEach(w => { this.words.add(w); Store.word(w, !r.missed || !r.missed.has(w), kindOf); }); if (s.ans && !helped) usedWords(s.en).forEach(w => Store.skill(w, 'use', r.ok));
    // "Hepsini eşledin" tamamlamayı kutlar. İlk denemede karışan çiftler doğru sayılmaz.
    const clean = r.ok && !r.missed?.size;
    if (!helped && !r.soft) this.tally(clean, r.missed);
    if (r.miss) this.tried++; // söyledi ama anlaşılamadı: yanlış sayılmaz, emek boşa da gitmez
    if (r.miss && WORDS[s.en]) Store.skill(s.en, 'say', false); if (isLine(s) && !helped && (!r.soft || r.miss)) Store.line(s.en, r.ok, r.miss ? 'say' : lineWhy(s)); // veli paneli için
    if (r.ok && s.ans && !helped) Store.d.met[partKey(s.en)] = (Store.d.met[partKey(s.en)] || 0) + 1; Tip.hide(); let head, kind; await wait(r.ok ? 60 : 0);
    if (r.soft) { kind = 'soft'; head = r.head || 'Olsun!'; this.done++; sfx('back'); }
    else if (r.ok && helped) { kind = 'ok'; head = TEACH.won; if (s.again) this.done++; else this.queue.push(Make.again(s)); sfx('correct', 1, .8); Haptic('ok'); r.say = null; r.won = 1; }
    else if (r.ok) { kind = 'ok'; this.done++; if (s.type === 'speak') { this.said++; Store.today().say++; Store.d.spoken++; } head = r.head || pick(PRAISE); sfx('correct', 1 + Math.min(8, this.combo) * .012); Haptic('ok'); $$('.good', this.main).forEach((e, i) => { e.animate([{ transform: 'none' }, { transform: 'translateY(-14px) scale(1.06)' }, { transform: 'none' }], { duration: 460, delay: i * 55, easing: spring }); }); }
    else { kind = 'no'; head = pick(OOPS); sfx('wrong'); Haptic('bad'); this.main.lastElementChild.animate([0, -9, 8, -5, 3, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 330 }); if (s.again) this.done++; else this.queue.push(Make.again(s)); }
    this.i++; this.checkpoint(); this.bar(); if (this.rig) this.rig.play(kind === 'ok' ? pick(['thumbs', 'happy', 'clap']) : kind === 'no' ? 'oops' : 'wave', kind === 'ok' ? 2.2 : 1.8);
    $('.msg', this.panel).innerHTML = `<div class="mhead">${kind === 'no' ? ICON.no : ICON.ok}<b>${esc(head)}</b></div>${kind === 'no' && r.show ? `<p><small>Doğrusu:</small> ${esc(r.show)}</p>` : ''}${r.tr && !(kind === 'no' && r.tr === r.show) ? `<p class="mtr">${esc(r.tr)}</p>` : ''}`;
    this.el.classList.add('res-' + kind); this.setGo(kind === 'no' ? 'ANLADIM' : 'DEVAM ET', true, kind === 'no' ? 'coral' : kind === 'soft' ? 'sun' : ''); let t = performance.now(); this.onGo = () => { if (performance.now() - t < 260) return; this.onGo = null; this.next(); };
    if (!s.ws) this.lift('.good'); // doğru cevap panelin altında kalmasın
    if (kind === 'ok') { const y = this.panel.getBoundingClientRect().top; FX.leaves(Math.min(y + 30, innerHeight - 120)); }
    Store.save(); if (r.won) { await wait(300); if (this.locked && this.s === s) Sound.say('panda', 'tr', TEACH.won, { rig: this.rig }); } else if (kind === 'ok' && !s.again && this.combo && this.combo % 5 === 0) { this.bigCombo(); await wait(900); if (this.locked && this.s === s && this.combo <= 10) return Sound.say('panda', 'tr', this.combo === 5 ? SAY.combo5 : SAY.combo10, { rig: this.rig }); }
    else if (r.say) { await wait(kind === 'ok' ? 480 : 520); if (this.locked && this.s === s) Sound.say(r.who || 'panda', 'en', r.say, { rig: this.rig }); }
  }
  lift(sel, gap = 44) { const st = this.main.lastElementChild, g = $$(sel, st).pop(); if (!g) return; const d = g.getBoundingClientRect().bottom - (innerHeight - this.panel.offsetHeight - gap); if (d > 0) { st.classList.add('up'); st.style.transition = 'translate .35s cubic-bezier(.3,1.2,.4,1)'; st.style.translate = `0 ${-d}px`; } }
  /** Öğretmen Panda: yanlışın nedenini gösterir, aynı soruda basamak basamak yardım eder (1 ipucu · 2 göster · 3 birlikte) */
  coach(r) {
    this.locked = true; Sound.stop(); Tip.hide(); const s = this.s, key = s.w, k = SKILL(s), n = ++this.tries, c = r.coach(n);
    if (n === 1) { this.tally(false); if (key) { this.words.add(key); Store.word(key, false, k, s.type === 'pick' && !s.again && !s.hint); } if (s.ans) usedWords(s.en).forEach(w => Store.skill(w, 'use', false)); if (isLine(s)) Store.line(s.en, false, lineWhy(s, c.k)); }
    (key ? [key] : s.en ? usedWords(s.en) : []).forEach(Store.help); this.bar(); Store.save(); $$('button', this.main).forEach(b => b.disabled = true); sfx('wrong', 1, .6); Haptic('bad');
    this.main.lastElementChild.animate([0, -7, 6, -3, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 300 }); this.rig && this.rig.play('think', 1.6);
    const m = $('.msg', this.panel); m.innerHTML = `<div class="coach"><div class="tp"></div><div>${c.html}</div></div>`; const R = new Rig($('.tp', m), 'panda', Store.d.wear); R.play('point', 1.4);
    this.el.classList.add('res-soft', 'coaching'); this.lift('.glow, .bad', 14); this.setGo(n > 2 ? 'BİRLİKTE YAPALIM' : 'TEKRAR DENE', true, 'sun'); const t = performance.now(), on = () => this.s === s && this.locked && this.tries === n && !this.dead;
    this.onGo = () => { if (performance.now() - t < 350) return; Sound.stop(); this.locked = false; this.answer = null; this.el.classList.remove('res-soft', 'coaching'); const st = this.main.lastElementChild; st.style.translate = ''; st.classList.remove('up'); this.setGo('KONTROL ET', false); $$('button', this.main).forEach(b => b.disabled = b.classList.contains('gone')); c.retry(); this.rig && this.rig.play('idle'); if (n < 3) this.voice && this.voice(); };
    (async () => { await wait(420); for (const x of c.voice) { if (!on()) return; if (typeof x === 'function') await x(R, on); else await Sound.say('panda', x[0], x[1], { rig: R }); await wait(110); } })();
  }
  /** İlk seferde doğru mu? Yeniden sorulanlar, yeni kelime ekranları ve geçilen konuşmalar sayılmaz */
  tally(ok, missed) {
    const s = this.s;
    if (s.type === 'intro' || s.type === 'meet') return;
    const T = Store.today(), field = ok ? 'ok' : 'no';
    T[field]++;
    if (ok) this.right++;
    else { this.wrong++; this.combo = 0; }
    // Tekrarlar görevlerde sayılır. Veli paneli bunları haftalık ilk denemelerden çıkarır.
    if (s.again) {
      const retry = ok ? 'rok' : 'rno';
      T[retry] = (T[retry] || 0) + 1;
      return;
    }
    this.one[field]++;
    if (ok) {
      this.combo++;
      this.best = Math.max(this.best, this.combo);
      T.best = Math.max(T.best, this.combo);
    } else {
      const weak = missed?.size ? [...missed] : s.w ? [s.w] : usedWords(s.en || '');
      weak.forEach(w => WORDS[w] && this.weak.add(w));
    }
  }
  bigCombo() { sfx('combo', 1 + (this.combo / 5 - 1) * .06); Haptic('combo'); FX.bamboo(this.combo); const w = h(`<div class="combo" aria-hidden="true">${[...`SERİ ×${this.combo}`].map((c, i) => `<b style="--i:${i}">${c === ' ' ? '&nbsp;' : c}</b>`).join('')}</div>`); this.el.append(w); setTimeout(() => w.remove(), 1900); }
  async cheer(text = 'Yarısına geldin!', say = 'half', act = 'dance') {
    const c = h(`<div class="cheer"><h2>${esc(text)}</h2><div class="rig-xl"></div></div>`); this.main.replaceChildren(c); this.go.hidden = true; const r = new Rig($('.rig-xl', c), 'panda', Store.d.wear); r.play(act); sfx(act === 'dance' ? 'star' : 'pop'); if (act === 'dance') FX.burst(innerWidth / 2, innerHeight * .4, 26, { k: ['leaf', 'star'], c: ['#8be36d', '#ffc93d', '#2fd3a0'] });
    c.animate([{ opacity: 0, transform: 'scale(.7)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: spring }); await Promise.race([Sound.say('panda', 'tr', SAY[say], { rig: r }), wait(4200)]); await wait(500);
  }
  quit() { Sound.stop(); Mic.stop(true); if (!this.i) return this.close(); sheet(`<div class="rig-l" data-rig="oops"></div><h2>Gitmek mi istiyorsun?</h2><p>${this.saveId?'Kaldığın adımı kaydettim.':'Şimdi çıkarsan bu dersi baştan başlatman gerekir.'}</p>`, [['DERSE DEVAM', 'go', () => this.voice && !this.locked && this.voice()], ['Çık', 'link coral-t', () => this.close()]]); }
  close(res) { if(this.saveId && !this.dead){Store.spend(this.t0);this.checkpoint();} this.dead = true; this.s=null; this.locked=true; Sound.stop(); Mic.stop(true); removeEventListener('keydown', this.key); removeEventListener('resize', this.turned); document.body.classList.remove('in-lesson'); this.onEnd && this.onEnd(res); const e = this.el; e.animate([{ transform: 'none' }, { transform: 'translateY(100%)' }], { duration: calm.matches ? 0 : 300, easing: 'ease-in' }).onfinish = () => e.remove(); }
  async finish() {
    if (this.dead) return;
    if(this.saveId){delete Store.d.englishRuns[this.saveId]; if(Store.d.lastEnglish===this.saveId)delete Store.d.lastEnglish;}
    this.dead = true; this.go.hidden = true;
    const one = this.one.ok + this.one.no, tried = this.speechOnly ? this.tried : 0;
    if (!one && !tried) {
      // Ölçülecek cevap yok. Gerçek bir bitiş gibi ilerleme, seri ya da rozet üretme.
      const title = this.need ? 'Kupa seni bekliyor!' : 'Sonra yine deneyelim!';
      const note = this.speechOnly && !Store.d.set.speak
        ? 'Konuşma alıştırmaları kapalı. Bir büyüğünle veli panelinden açabilirsin.'
        : 'Bu kez puan vermedim. Hazır olduğunda tekrar deneyebilirsin.';
      this.el.classList.add('ending');
      this.main.replaceChildren(h(`<div class="end"><div class="rig-xl"></div><h1>${title}</h1><p>${note}</p></div>`));
      new Rig($('.rig-xl', this.main), 'panda', Store.d.wear).play('wave', 2);
      this.setGo('GERİ DÖN', true);
      this.onGo = () => { this.onGo = null; this.close(); };
      return;
    }
    const acc = one ? Math.round(this.one.ok / one * 100) : 0, min = Math.ceil(one * this.need / 100);
    const fail = this.one.ok < min, partial = this.speechOnly && one + tried < this.speechCount;
    // Deneyip anlaşılamayan çocuk, konuşmayı atlayandan az kazanmaz; yalnızca "hiç hata yapmadın" denmez.
    const perfect = !this.one.no && !fail && !partial && !tried, flawless = perfect && !this.tried;
    const gain = fail ? 5 : this.reward + (perfect ? 5 : 0) + Math.min(10, Math.floor(this.best / 5) * 2), T = Store.today(), D = Store.d;
    const first = !T.l; T.l++; T.xp += gain; if (perfect) T.perfect++; D.xp += gain; D.bamboo += gain; Store.spend(this.t0); if (first) { D.streak = D.lastDay === Store.day(-1) ? D.streak + 1 : 1; D.lastDay = Store.day(); } Store.save();
    this.el.classList.add('ending'); this.main.replaceChildren(h(`<div class="end"><div class="rig-xl"></div><h1>${fail ? 'Kupa seni bekliyor!' : flawless ? 'Mükemmel ders!' : tried ? 'İyi denemeydi!' : acc >= 80 ? 'Harika iş!' : 'Ders tamam!'}</h1><p>${fail ? 'Takıldığın kelimelere bakalım, sonra yine deneyelim.' : tried ? (this.said ? `${one + tried} sözden ${this.said} tanesini anladım.` : 'Sesini duydum. Söyledikçe daha kolay olacak.') : this.tried ? `${one} soruda ${this.one.ok} doğru. ${this.tried} sözü anlayamadım.` : partial ? `${this.speechCount} sorudan ${one} tanesini yanıtladın.` : flawless ? 'Hiç hata yapmadın.' : `${one} sorudan ${this.one.ok} tanesini ilk seferde bildin.`}</p><div class="stats"><div class="stat s1"><small>BAMBU</small><b>${ICON.bamboo}<span>0</span></b></div><div class="stat s2"><small>${tried ? 'DENEDİĞİN' : this.tried ? 'ÖLÇÜLEN' : 'İLK DENEME'}</small><b>${tried ? ICON.star : ICON.target}<span>${tried ? 0 : '%0'}</span></b></div><div class="stat s3"${tried && !this.said ? ' hidden' : ''}><small>${this.said ? 'KONUŞMA' : 'EN UZUN SERİ'}</small><b>${this.said ? ICON.mic : ICON.star}<span>0</span></b></div></div></div>`));
    const r = new Rig($('.rig-xl', this.main), 'panda', D.wear); if (fail) { r.play('wave', 2.4); sfx('star'); } else { r.play('cheer', 4.6, 'clap'); sfx('fanfare'); Haptic('win'); FX.rain(); } const st = $$('.stat', this.main); st.forEach(x => x.style.opacity = 0); await wait(1000);
    for (const [k, n, o] of [[0, gain, {}], tried ? [1, one + tried, {}] : [1, acc, { pre: '%' }], ...(tried && !this.said ? [] : [[2, this.said || this.best, {}]])]) { st[k].style.opacity = 1; st[k].animate([{ transform: 'scale(.3)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: spring }); sfx('pop', 1 + k * .12); await countUp($('span', st[k]), n, { ms: 520, ...o }); sfx('stat', 1 + k * .122); Haptic('drop'); FX.burst(...center(st[k]), 9, { k: ['star'], v: 170, c: ['#ffc93d', '#fff'] }); await wait(130); }
    Sound.say('panda', 'tr', fail ? SAY.retry : flawless ? SAY.perfect : SAY.done, { rig: r }); this.setGo('BAMBULARI AL', true); this.onGo = async () => { this.onGo = null; this.go.disabled = true; await flyBamboo($('.s1', this.main), $('.purse', this.el), gain); await wait(250); if (first) await this.sunScreen(); this.close({ gain, acc, perfect, fail, ok: this.one.ok, of: one, min, weak: [...this.weak] }); };
  }
  sunScreen() { return new Promise(ok => { const n = Store.d.streak, now = (new Date().getDay() + 6) % 7; this.main.replaceChildren(h(`<div class="end sunny"><div class="bigsun">${ICON.sun}</div><h1><span>${n}</span> gün üst üste!</h1><p>Her gün bir ders yap, güneşin hep parlasın.</p><div class="week">${['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'].map((d, i) => `<div class="${now - i >= 0 && now - i < n ? 'on' : ''} ${i === now ? 'now' : ''}"><small>${d}</small><i>${ICON.sun}</i></div>`).join('')}</div></div>`)); sfx('chest'); Haptic('chest'); FX.burst(innerWidth / 2, innerHeight * .32, 30, { k: ['star', 'dot'], c: ['#ffc93d', '#ff9d2e', '#ffe58a'] }); this.setGo('DEVAM ET', true, 'sun'); this.onGo = () => { this.onGo = null; ok(); }; }); }
}
/** Bambular keseye uçar */
async function flyBamboo(from, to, n) { const [x0, y0] = center(from), [x1, y1] = center(to), b = $('b', to), start = Store.d.bamboo - n, k = Math.min(10, n); for (let i = 0; i < k; i++) { const e = h(`<i class="fly">${ICON.bamboo}</i>`); document.body.append(e); const dx = (Math.random() - .5) * 120; e.animate([{ transform: `translate(${x0}px,${y0}px) scale(.4)` }, { transform: `translate(${x0 + dx}px,${y0 - 50 - Math.random() * 50}px) scale(1.25)`, offset: .3, easing: 'ease-in' }, { transform: `translate(${x1}px,${y1}px) scale(.6)` }], { duration: 640, delay: i * 55, easing: 'ease-out', fill: 'backwards' }).onfinish = () => { e.remove(); sfx('coin', 1.025 ** i, .8); Haptic('tick'); b.textContent = Math.round(start + n * (i + 1) / k); to.animate([{ transform: 'scale(1.22)' }, { transform: 'none' }], { duration: 160 }); }; } await wait(700 + k * 55); }

/* ---------- Alıştırma ekranları ---------- */
function speaker(L, box, who, inner, { big = false } = {}) { const e = h(`<div class="scene ${big ? 'big' : ''}"><div class="who"></div><div class="bubble">${inner}</div></div>`); box.append(e); L.rig = new Rig($('.who', e), who, who === 'panda' ? Store.d.wear : {}); return e; }
/** Balon: hoparlör + sözcükler; ses ilerledikçe sözcükler belirir */
function talkBtn(L, scene, who, en, slow) { const words = $$('.txt span', scene), b = $('.spk', scene); let first = true; const f = s => { b && b.classList.add('on'); const len = words.map(w => w.textContent.length + 1), tot = len.reduce((a, x) => a + x, 0); let acc = 0; const at = len.map(l => (acc += l) - l); if (first) words.forEach(w => w.classList.add('dim')); first = false; return Sound.say(who, 'en', en, { rig: L.rig, slow: s ? 1 : 0, onTick: k => { words.forEach((w, i) => { if (at[i] / tot <= k * 1.05) w.classList.remove('dim'); }); if (k >= 1) { b && b.classList.remove('on'); words.forEach(w => w.classList.remove('dim')); } } }); }; if (b) b.onclick = () => f(0); const sl = $('.slow', scene); if (sl) sl.onclick = () => f(1); return () => f(slow); }
const spkHTML = (en, extra = '') => `<button class="spk" aria-label="Dinle">${ICON.say}</button><span class="txt">${hintWords(en, en, 'en')}</span>${extra}`;
const onlyAudio = `<button class="spk xl" aria-label="Dinle">${ICON.say}</button><button class="slow" aria-label="Yavaş dinle">${ICON.slow}</button>`;
const SKILL = s => ({ pick: s.audio ? 'hear' : 'see', yesno: 'see', first: 'spell', spell: 'spell', speak: 'say', blank: 'use', pairs: s.mode === 'audio' ? 'hear' : 'tr' }[s.type] || 'use');
/** Cümlede geçen, çocuğun tanıştığı kelimeler */
const usedWords = en => { const k = ` ${partKey(en)} `; return Object.keys(Store.d.w).filter(w => WORDS[w] && (k.includes(` ${w.toLowerCase()} `) || k.includes(` ${w.toLowerCase()}s `))); };
/** Bütün bir cümlenin sorulduğu adım mı, yanlışın nedeni ne? */
const isLine = s => !!s.en && !WORDS[s.en] && ['build', 'dictate', 'blank', 'speak'].includes(s.type), lineWhy = (s, k) => s.type === 'blank' ? 'blank' : s.dir === 'tr' ? 'tr' : k || 'order';
/** İkinci yanlışta: doğru söz okunur, parlayan seçenek gösterilir */
const shown = w => [['en', w], ['tr', TEACH.glow]];
/** Tek doğru seçim. why(v): seçilen yanlışın açıklaması → [yazı, seslendirme]; üç ve daha çok seçenekte Panda yardım eder: 1 neden yanlış · 2 doğrusunu gösterir, parlatır */
function single(L, els, val, right, res, why, undo) {
  let sel = null; const free = () => els.filter(e => !e.classList.contains('gone'));
  els.forEach((e, i) => { e.setAttribute('aria-pressed', 'false'); e.addEventListener('click', () => { if (L.locked || e.classList.contains('gone')) return; els.forEach(x => { x.classList.toggle('sel', x === e); x.setAttribute('aria-pressed', x === e); }); sel = i; L.ready(() => {
    const ok = right(val(i)), help = !ok && why && els.length > 2 && free().length > 1; els[i].classList.add(ok ? 'good' : 'bad'); if (!ok && !help) els.forEach((x, k) => right(val(k)) && x.classList.add('good'));
    return { ok, ...(help ? { coach: n => { const [html, voice] = why(val(i), n); if (n > 1) els.forEach((x, k) => right(val(k)) && x.classList.add('glow')); return { html, voice, retry() { els[i].classList.remove('bad', 'sel'); els[i].classList.add('gone'); els[i].disabled = true; undo && undo(); } }; } } : res(val(i), ok)) }; }); }); });
}
/** Son satırın ekranın altına taşan payı. Karakterin hareketi hesaba girmez. */
const overflow = box => Math.max(...[...box.children].map(c => c.offsetTop + c.offsetHeight)) + 6 - box.clientHeight;
/** Soru ekrana sığmıyorsa önce karakter, sonra resimler küçülür. Son satır ve düğmeler kesilmesin. */
const FIT = [['.scene .who', 72], ['.picsay', 96], ['.ynpic .art', 64], ['.card .art', 72]];
// still: geçişler sürerken eski boy ölçülmesin
const refit = box => { box.classList.add('still'); FIT.forEach(([q]) => $$(q, box).forEach(e => e.style.width = '')); fitStep(box); overflow(box); box.classList.remove('still'); };
function fitStep(box) {
  if (!/t-(pick|speak|spell|first|blank|chat|yesno)\b/.test(box.className)) return;
  for (const [q, least] of FIT) {
    const els = $$(q, box);
    for (let i = 0; els.length && i < 40; i++) {
      const over = overflow(box), w = els[0].offsetWidth;
      if (over <= 0) return;
      if (w <= least) break;
      els.forEach(e => { e.style.transition = 'none'; e.style.width = Math.max(least, w - Math.max(4, over / 2)) + 'px'; }); // geçiş açıkken eski genişlik okunur
    }
  }
}
// İlk tanışmada Türkçe açık. Bilinen sözde seçim yapmak çeviriyi açmaz.
function offerTranslation(L, s, box) {
  if (s.again || !['chat', 'first', 'spell', 'blank', 'speak'].includes(s.type)) return;
  if (s.type === 'blank' && !s.img) return; // "___, Panda!": resim de yoksa üç söz de uyar, Türkçesi sorunun parçası
  const known = s.type === 'chat'
    ? Store.d.dialogs?.[partKey(s.d[0])]
    : (s.w || WORDS[s.en]) ? Store.d.w[s.w || s.en]?.recallDay : Store.d.met[partKey(s.en)] > 1;
  if (!known) return;
  const texts = $$('.bubble small, .spellpic small, .chat small', box);
  if (!texts.length) return;
  const btn = h('<button class="tr-hint" type="button" aria-label="Türkçesini göster">Türkçesi</button>');
  texts[0].before(btn);
  texts.forEach(t => t.hidden = true);
  btn.onclick = () => {
    if (L.locked || s !== L.s) return;
    s.hint = true;
    btn.remove();
    texts.forEach(t => t.hidden = false);
    box.classList.add('with-tr');
    fitStep(box);
    if (s.w || WORDS[s.en]) Store.help(s.w || s.en);
  };
}
const Step = {
  intro(L, s, box) {
    const w = WORDS[s.w]; const c = h(`<div class="introwrap"><button class="introcard" aria-label="${esc(s.w)} — dinle">${art(w.img)}<b>${esc(s.w)}</b><small>${esc(w.tr)}</small><i class="spkmini">${ICON.say}</i></button><div class="who mini"></div></div>`); box.append(c); L.rig = new Rig($('.who', c), 'panda', Store.d.wear); const card = $('.introcard', c);
    const say = () => { card.classList.add('on'); card.animate([{ transform: 'none' }, { transform: 'scale(1.045)' }, { transform: 'none' }], { duration: 420, easing: spring }); return Sound.say('panda', 'en', s.w, { rig: L.rig }).then(() => card.classList.remove('on')); }; card.onclick = say;
    L.voice = async () => { sfx('star', 1, .5); await say(); await wait(500); if (!L.dead && L.s === s && !L.locked) say(); }; L.words.add(s.w); L.rig.play('point', 1.5);
    L.setGo('DEVAM ET', true); L.onGo = () => { L.onGo = null; Store.d.w[s.w] ||= { b: 0, ok: 0, no: 0, t: Date.now(), firstDay: Store.day() }; sfx('correct', 1.1, .5); Haptic('drop'); L.i++; L.done++; L.locked = true; L.bar(); Store.save(); L.next(); };
  },
  meet(L, s, box) { // cümleyi öğretir: her parçaya dokun → sesi ve anlamı; renkler İngilizce ile Türkçeyi eşler
    const P = PARTS[partKey(s.en)], many = /^x:/.test(s.img || '') ? s.img : '', partPic = en => { const a = partArt(en); return a && many.split(':')[2] === a ? many : a; }, who = speakerOf(s.en), K = Store.d.part, line = split(s.tr, s.en, 'tr'); const sc = speaker(L, box, who, `<button class="spk" aria-label="Dinle">${ICON.say}</button><span class="txt">${split(s.en, s.en, 'en').map(([w, i]) => `<span class="pc c${i}">${esc(w.join(' '))}</span>`).join(' ')}</span>${s.img ? `<span class="bpic">${art(s.img)}</span>` : ''}`);
    const g = h(`<div class="meet"><div class="parts">${P.map(([en], i) => `<button class="part c${i}">${partPic(en) ? art(partPic(en)) : ''}<b>${esc(en)}</b><small>?</small></button>`).join('')}</div><p class="mean">${line.map(([w, i]) => `<span class="c${i}">${esc(w.join(' '))}</span>`).join(' ')}</p></div>`); box.append(g);
    // 'I have' bilen çocuğa bir kez: "I've got" aynı şeydir
    const twin = async () => { Store.d.tips.got = 1; const e = h(`<p class="twin"><b>I have</b><i>=</i><b>I've got</b></p>`), still = () => L.s === s && !L.locked && !L.dead; g.append(e); e.animate([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: spring }); for (let q = 0; q < 6;) { await wait(100); q = Sound.talking ? 0 : q + 1; if (!still()) return; } for (const t of ['I have', "I've got"]) { await sayPart(t, { rig: L.rig }); await wait(180); if (!still()) return; } Sound.say('panda', 'tr', TEACH.same, { rig: L.rig }); };
    const B = $$('.part', g); let left = P.length, say;
    const open = (b, i, quiet) => { if (b.classList.contains('open')) return; b.classList.add('open'); $('small', b).textContent = gloss(P[i]); $(`.mean`, g).querySelectorAll('.c' + i).forEach(x => x.classList.add('on')); if (!quiet) { $('small', b).animate([{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: spring }); K[partKey(P[i][0])] = (K[partKey(P[i][0])] || 0) + 1; } if (!--left) { L.setGo('DEVAM ET', true); L.onGo = done; if (/^I've got/.test(s.en) && !Store.d.tips.got) twin(); } point(); };
    const point = () => { B.forEach(b => b.classList.remove('next')); const n = B.find(b => !b.classList.contains('open')); n && n.classList.add('next'); };
    const done = () => { L.onGo = null; const k = partKey(s.en); Store.d.met[k] ||= 1; sfx('correct', 1.1, .5); Haptic('drop'); L.i++; L.done++; L.locked = true; L.bar(); Store.save(); L.next(); };
    L.setGo('DEVAM ET', false); B.forEach((b, i) => { b.onclick = () => { open(b, i); const n = say = {}; sayBoth(P[i], () => say === n && L.s === s && !L.locked, { rig: L.rig }); }; if ((K[partKey(P[i][0])] || 0) > 2 && P.length > 1 && i < P.length - 1) open(b, i, true); }); point(); L.voice = talkBtn(L, sc, who, s.en); L.rig.play('point', 1.5);
  },
  pick(L, s, box) {
    const who = speakerOf(s.w), sc = speaker(L, box, who, s.audio ? onlyAudio : `<button class="spk" aria-label="Dinle">${ICON.say}</button><span class="txt">${bubbleWords(s.w)}</span>`); const g = h(`<div class="cards">${s.opts.map((o, i) => `<button class="card" aria-label="${s.audio ? 'Resim ' + (i + 1) : esc(WORDS[o].tr)}">${art(WORDS[o].img)}</button>`).join('')}</div>`); box.append(g);
    single(L, $$('.card', g), i => s.opts[i], o => o === s.w, () => ({ show: `${s.w} = ${WORDS[s.w].tr}`, tr: `${s.w} = ${WORDS[s.w].tr}`, say: s.w, who }), (v, n) => [`<b>Bu “${esc(v)}”, yani ${esc(WORDS[v].tr)}.</b><p>${n > 1 ? `Biz “${esc(s.w)}” arıyoruz: ${esc(WORDS[s.w].tr)}.` : 'Kelimeyi bir daha dinle.'}</p>`, n > 1 ? shown(s.w) : [['en', v], ['tr', TEACH.other]]]); L.voice = talkBtn(L, sc, who, s.w);
  },
  build(L, s, box) { tileStep(L, s, box, false); },
  dictate(L, s, box) { tileStep(L, s, box, true); },
  pairs(L, s, box) {
    const A = shuffle(s.ws), B = shuffle(s.ws), missed = new Set(); let sel = null, left = s.ws.length; const pic = s.mode !== 'audio' && s.ws.every(w => true);
    const g = h(`<div class="pairs">${A.map((a, i) => `<button class="pair p0 ${s.mode === 'audio' ? 'aud' : ''}" data-w="${esc(a)}" data-c="0">${s.mode === 'audio' ? ICON.say + '<i class="wv"></i>' : esc(WORDS[a].tr)}</button><button class="pair p1" data-w="${esc(B[i])}" data-c="1">${s.mode === 'audio' ? art(WORDS[B[i]].img) + `<span>${esc(B[i])}</span>` : esc(B[i])}</button>`).join('')}</div>`); box.append(g); L.go.hidden = true;
    $$('.pair', g).forEach(b => b.onclick = async () => {
      if (b.classList.contains('used') || L.locked) return; const w = b.dataset.w, c = b.dataset.c; if (c === '1' || s.mode === 'audio') Sound.say(speakerOf(w), 'en', w);
      if (!sel || sel.dataset.c === c) { sel && sel.classList.remove('sel'); if (sel === b) { sel = null; return; } sel = b; b.classList.add('sel'); return; }
      const a = sel; sel = null; a.classList.remove('sel');
      if (a.dataset.w === w) { left--; sfx('match', [1, 1.122, 1.26, 1.335, 1.5][s.ws.length - left - 1] || 1.5); Haptic('match'); [a, b].forEach(x => { x.classList.add('used', 'good'); x.animate([{ transform: 'none' }, { transform: 'translateY(-10px) scale(1.05)' }, { transform: 'none' }], { duration: 420, easing: spring }); }); FX.burst(...center(b), 7, { k: ['star'], v: 160, c: ['#2fd3a0', '#8be36d', '#ffc93d'] }); setTimeout(() => [a, b].forEach(x => x.classList.remove('good')), 700); if (!left) { await wait(420); L.result({ ok: true, head: missed.size ? 'Hepsini eşledin!' : 'Kusursuz eşleme!', missed }); } }
      else { missed.add(w); missed.add(a.dataset.w); sfx('wrong', 1.2, .7); Haptic('bad'); [a, b].forEach(x => { x.classList.add('bad'); x.animate([0, -6, 6, -4, 0].map(v => ({ transform: `translateX(${v}px)` })), { duration: 280 }); setTimeout(() => x.classList.remove('bad'), 420); }); }
    });
  },
  speak(L, s, box) {
    const who = speakerOf(s.en), sc = speaker(L, box, who, (s.recall ? `<span class="bpic">${art(s.img)}</span>` : '') + spkHTML(s.en, `<small>${esc(s.tr)}</small>`), { big: true }); $('h2 button', box).textContent = s.recall ? 'Resme bak, İngilizcesini söyle' : `${CAST[who].name} ne diyor? Tekrar et`; let tries = 0, dead = 0, busy = false; L.go.hidden = true;
    const m = h(`<div class="micwrap"><button class="mic" aria-label="Konuşmak için dokun">${ICON.mic}<span class="bars">${'<i></i>'.repeat(9)}</span></button><p class="michint" aria-live="polite">Dokun ve söyle</p><button class="link skip">ŞİMDİ KONUŞAMAM</button></div>`); box.append(m); const mic = $('.mic', m), hint = $('.michint', m), words = $$('.txt span', sc);
    const talk = talkBtn(L, sc, who, s.en); L.voice = talk;
    if (s.recall) { const b = $('.spk', sc), hide = () => sc.classList.add('mask'); hide(); L.voice = () => sfx('pop'); b.setAttribute('aria-label', 'İpucu: dinle'); b.onclick = () => { sc.classList.remove('mask'); L.voice = talk; b.onclick = talk; talk(); }; } // ipucu: hoparlöre dokununca kelime açılır
    $('.skip', m).onclick = () => { Mic.stop(true); L.canSpeak = false; busy = true; L.result({ soft: true, head: 'Tamam, bu derste konuşma sormayacağım.' }); };
    const again = h(`<button class="hearme" hidden>${ICON.say} Kendini dinle</button>`); hint.after(again); again.onclick = async () => { if (busy) return; busy = true; again.classList.add('on'); await Mic.replay(); again.classList.remove('on'); busy = false; if (!L.dead && L.s === s && !L.locked) L.voice(); };
    const idle = t => { mic.classList.remove('on', 'live', 'wait'); hint.textContent = t; busy = false; again.hidden = !Mic.last; L.rig && L.rig.play('idle'); }, gone = () => L.s !== s || L.locked || L.dead; Mic.last = null;
    const bars = $$('.bars i', mic), level = v => bars.forEach((b, i) => b.style.transform = `scaleY(${.15 + v * (.5 + .5 * Math.abs(Math.sin(i * 1.7 + performance.now() / 90)))})`);
    const stage = x => { mic.classList.toggle('wait', x !== 'listen'); mic.classList.toggle('live', x === 'listen'); hint.textContent = { prepare: 'Kulaklarımı hazırlıyorum, birazcık bekle…', listen: 'Seni dinliyorum…', think: 'Hmm, bir bakayım…' }[x]; if (x === 'think') { sfx('micoff'); L.rig.play('think'); } if (x === 'prepare') L.rig.play('think'); };
    const soft = (head, off, miss) => { if (off) L.canSpeak = false; L.result({ soft: true, head, tr: s.tr, miss }); };
    mic.onclick = async () => {
      if (L.locked) return; if (busy) return Mic.stop(); busy = true; const no = Mic.n; again.hidden = true; Sound.stop(); await wait(30); mic.classList.add('on'); hint.textContent = 'Seni dinliyorum…'; L.rig.play('listen'); await wait(170); if (gone()) return; if (Mic.n !== no) return idle('Dokun ve söyle');
      const paint = all => { const ok = heardWords(all, s.en); words.forEach((w, i) => ok[i] && w.classList.add('heard')); }, r = await Mic.hear(s.en, { onLevel: level, onStage: stage }); if (gone()) return;
      if (r.stopped && !r.heard.length) return idle('Dokun ve söyle');
      if (r.again) return idle('Kulaklarım hazır! Dokun ve söyle');
      if (r.error === 'not-allowed') return soft('Mikrofon kapalı. İzin verince konuşabiliriz.', true);
      if (r.error === 'wait') return soft('Kulaklarım daha hazır değil. Şimdilik geçelim, sonra yine konuşuruz.', true);
      if (r.error === 'none') return soft('Bu cihazda seni duyamıyorum. Sen yine de yüksek sesle söyle!', true);
      if (r.silent) return ++dead > 2 ? soft('Mikrofondan ses gelmiyor. Şimdilik geçelim.', true) : idle('Mikrofondan ses gelmedi. Bir daha dokun');
      if (r.ok || isMatch(r.heard, s.en)) { sc.classList.remove('mask'); words.forEach(w => { w.classList.add('heard'); w.classList.remove('miss'); }); mic.classList.remove('on', 'live', 'wait'); hint.textContent = ''; $('.bubble', sc).classList.add('good'); return L.result({ ok: true, head: tries ? 'İşte bu! Şimdi oldu!' : 'Çok güzel söyledin!', tr: s.tr }); }
      if (!r.heard.length && !Mic.last) { if (++tries >= 4) return soft('Olsun, sonra yine deneriz.'); return idle('Duyamadım. Biraz daha yüksek söyle'); }
      paint(r.heard); if (++tries >= 3) return soft('İyi denemeydi! Sonra yine deneriz.', false, true);
      sc.classList.remove('mask'); L.voice = talk; Haptic('drop'); idle(words.some(w => w.classList.contains('heard')) && words.length > 1 ? 'Az kaldı! Solgun kelimeye dikkat et' : 'Bir daha dinle ve söyle'); words.forEach(w => w.classList.toggle('miss', !w.classList.contains('heard'))); await wait(200); if (!L.locked && !busy) talkBtn(L, sc, who, s.en, true)();
    };
  },
  spell(L, s, box) {
    const w = WORDS[s.w], T = [...s.w.toLowerCase()], extra = shuffle([...'abdeghilmnoprstu'].filter(c => !T.includes(c))).slice(0, 2), keys = shuffle([...T, ...extra]), slots = []; let guide = false;
    box.append(h(`<div class="spellpic"><button class="picsay" aria-label="Dinle">${art(w.img)}<i class="spkmini">${ICON.say}</i></button><small>${esc(w.tr)}</small></div>`)); const say = () => Sound.say(speakerOf(s.w), 'en', s.w); $('.picsay', box).onclick = say; L.voice = say;
    const e = h(`<div class="spell"><div class="slots" style="--n:${T.length}">${T.map(() => '<button class="slot" aria-label="Boş harf"></button>').join('')}</div><div class="keys">${keys.map(k => `<button class="key">${k}</button>`).join('')}</div></div>`); box.append(e); const S = $$('.slot', e), K = $$('.key', e);
    const upd = () => { S.forEach((x, i) => { x.textContent = slots[i] == null ? '' : keys[slots[i]]; x.classList.toggle('full', slots[i] != null); x.classList.toggle('cur', i === slots.length); }); K.forEach((k, i) => k.classList.toggle('used', slots.includes(i))); if (slots.length === T.length) L.ready(() => { const ok = slots.map(i => keys[i]).join('') === T.join(''); S.forEach((x, i) => x.classList.add(x.textContent === T[i] ? 'good' : 'bad')); if (!ok) return { ok, coach: n => { let keep = 0; while (S[keep].textContent === T[keep]) keep++; return { html: n === 1 ? `<b>${keep ? 'Yeşil harfler yerinde.' : 'İlk harfi bir daha dinle.'}</b><p>Gerisini bir daha dene.</p>` : `<b class="bigw">${esc(s.w)}</b><p>${n > 2 ? 'Şimdi birlikte yazalım, parlayan harfe dokun.' : 'İyi bak, aklında tut, sonra sen yaz.'}</p>`,
      voice: [['tr', n === 1 ? (keep ? TEACH.letters : TEACH.sound) : n === 2 ? TEACH.look : TEACH.together], ['en', s.w]], retry() { S.forEach(x => x.classList.remove('good', 'bad')); slots.length = n > 1 ? 0 : keep; guide = n > 2; upd(); } }; } }; return { ok, show: s.w, tr: `${s.w} = ${w.tr}`, say: s.w, who: speakerOf(s.w) }; }); else L.ready(null); K.forEach((k, i) => k.classList.toggle('glow', guide && slots.length < T.length && !slots.includes(i) && keys[i] === T[slots.length])); };
    K.forEach((k, i) => k.onclick = () => { if (L.locked || slots.includes(i) || slots.length >= T.length || (guide && keys[i] !== T[slots.length])) return; slots.push(i); flip(k, S[slots.length - 1], upd); }); S.forEach((x, i) => x.onclick = () => { if (L.locked || guide || slots[i] == null) return; slots.splice(i, 1); upd(); }); upd(); L.words.add(s.w);
  },
  first(L, s, box) {
    const w = WORDS[s.w], a = s.w[0], C = 'bcdfghklmnprstwaeou', near = { b: 'dp', c: 'gt', d: 'bt', e: 'ai', g: 'kc', p: 'bd', t: 'dk', s: 'zc', m: 'n', n: 'm', r: 'l', l: 'r', f: 'v', h: 'k' }[a.toLowerCase()] || '', o = [...new Set([...near, ...shuffle([...C])])].filter(x => x !== a.toLowerCase()).slice(0, 2), up = a !== a.toLowerCase(), opts = shuffle([a, ...o.map(x => up ? x.toUpperCase() : x)]);
    box.append(h(`<div class="spellpic"><button class="picsay" aria-label="Dinle">${art(w.img)}<i class="spkmini">${ICON.say}</i></button><div class="gapword"><b class="gap">?</b>${esc(s.w.slice(1))}</div><small>${esc(w.tr)}</small></div>`)); const say = () => Sound.say(speakerOf(s.w), 'en', s.w); $('.picsay', box).onclick = say; L.voice = say; const g = h(`<div class="letters">${opts.map(x => `<button class="key big">${x}</button>`).join('')}</div>`); box.append(g);
    const gap = $('.gap', box); $$('.key', g).forEach((k, i) => k.addEventListener('click', () => { if (!L.locked) { gap.textContent = opts[i]; gap.classList.add('full'); gap.animate([{ transform: 'scale(1.5)' }, { transform: 'none' }], { duration: 300, easing: spring }); } })); single(L, $$('.key', g), i => opts[i], x => x === a, (v, ok) => (gap.textContent = a, { show: s.w, tr: `${s.w} = ${w.tr}`, say: s.w, who: speakerOf(s.w) }), (v, n) => n > 1 ? [`<b class="bigw">${esc(s.w)}</b><p>“${esc(a)}” ile başlıyor. Parlayan harfe dokun.</p>`, shown(s.w)] : [`<b>“${esc(v)}” değil.</b><p>Kelimenin başındaki sesi dinle.</p>`, [['tr', TEACH.sound]]], () => { gap.textContent = '?'; gap.classList.remove('full'); });
  },
  yesno(L, s, box) {
    const who = speakerOf(s.w), sc = speaker(L, box, who, spkHTML(s.w)); box.append(h(`<div class="ynpic">${art(WORDS[s.show].img)}</div>`)); const g = h(`<div class="yn"><button class="opt yes" aria-label="Evet, aynı">${ICON.ok}<span>EVET</span></button><button class="opt no" aria-label="Hayır, farklı">${ICON.no}<span>HAYIR</span></button></div>`); box.append(g);
    single(L, $$('.opt', g), i => !i, v => v === s.yes, () => ({ show: s.yes ? `Evet, bu “${s.w}”.` : `Hayır, bu “${s.show}”.`, tr: `${s.show} = ${WORDS[s.show].tr}`, say: s.show, who: speakerOf(s.show) })); L.voice = talkBtn(L, sc, who, s.w);
  },
  chat(L, s, box) {
    const [q, qt, a, at, b] = s.d, o = shuffle([a, b]), sc = speaker(L, box, s.who, spkHTML(q, `<small>${esc(qt)}</small>`)); const g = h(`<div class="opts chat">${o.map(x => `<button class="opt">${esc(x)}<small>${esc(mean(x))}</small></button>`).join('')}</div>`); box.append(g);
    $$('.opt', g).forEach((e, i) => e.addEventListener('click', () => !L.locked && Sound.say('panda', 'en', o[i]))); single(L, $$('.opt', g), i => o[i], x => x === a, () => ({ show: a, tr: at })); L.voice = talkBtn(L, sc, s.who, q);
  },
  blank(L, s, box) {
    const who = speakerOf(s.en), T = s.en.split(' '), tail = T[s.at].match(/[.,!?…]*$/)[0]; const sc = speaker(L, box, who, `<span class="txt">${T.map((t, i) => i === s.at ? `<b class="gap">&nbsp;</b>${tail}` : esc(t)).join(' ')}</span><small>${esc(s.tr)}</small>`); const gap = $('.gap', sc), g = h(`<div class="opts row ${s.opts.some(o => o.length > 8) ? 'long' : ''}">${s.opts.map(o => `<button class="opt">${esc(o)}</button>`).join('')}</div>`); if (s.img) box.append(h(`<div class="ynpic sm">${art(s.img)}</div>`)); box.append(g);
    $$('.opt', g).forEach((e, i) => e.addEventListener('click', () => { if (!L.locked) { gap.textContent = s.opts[i]; gap.classList.add('full'); Sound.say(speakerOf(s.opts[i]), 'en', s.opts[i]); } })); single(L, $$('.opt', g), i => s.opts[i], o => o === s.w, () => (gap.textContent = s.w, { show: s.en, tr: s.tr, say: s.en, who }), (v, n) => n > 1 ? [`<b>“${esc(s.w)}” = ${esc(WORDS[s.w].tr)}</b><p>Bu cümleye uyan söz bu. Parlayana dokun.</p>`, shown(s.w)] : [`<b>“${esc(v)}” = ${esc(WORDS[v].tr)}</b><p>${s.img ? 'Resme ve Türkçesine bak, hangisi uyuyor?' : 'Türkçesine bak, hangisi uyuyor?'}</p>`, [['tr', TEACH.other]]], () => { gap.innerHTML = '&nbsp;'; gap.classList.remove('full'); });
  },
};
/** Taşın uçma animasyonu: k (kaynak) → hedefe */
function flip(from, to, after) { if (calm.matches) return after(); const a = from.getBoundingClientRect(); after(); const b = to.getBoundingClientRect(); to.animate([{ transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top + a.height / 2 - b.top - b.height / 2}px) scale(1.08)`, zIndex: 5 }, { transform: 'none', zIndex: 5 }], { duration: 230, easing: 'cubic-bezier(.2,.9,.25,1.12)' }); }
/** Cümle kurma: taşlar satıra uçar, geri dokununca döner */
function tileStep(L, s, box, hear) {
  const toEn = s.dir === 'en', who = speakerOf(s.en), sc = speaker(L, box, hear || !toEn ? who : 'panda', hear ? onlyAudio : toEn ? `<span class="txt">${hintWords(s.tr, s.en, 'tr')}</span>` : spkHTML(s.en)); if (hear || !toEn) L.voice = talkBtn(L, sc, who, s.en); if (!hear && s.img) $('.bubble', sc).append(h(`<span class="bpic">${art(s.img)}</span>`)); if (!hear && $('.wd', sc) && (Store.d.tips.help || 0) < 8) { Store.d.tips.help = (Store.d.tips.help || 0) + 1; sc.after(h(`<p class="helpline">Bilmediğin söze dokun, anlamını gör</p>`)); if (Store.d.tips.help < 3) { const v = L.voice; L.voice = async () => { await Sound.say('panda', 'tr', SAY.help); if (L.s === s && !L.locked && v) v(); }; } }
  const e = h('<div class="build"><div class="line" aria-label="Cevabın"></div><div class="bank"></div></div>'); box.append(e); const line = $('.line', e), bank = $('.bank', e), P = PARTS[partKey(s.en)] || []; let T, ans, holes, tiles, guide;
  const cur = () => $$('.tile', line).map(x => T[x.dataset.i]), low = a => a.map(x => x.toLocaleLowerCase('tr'));
  const move = (t, dest) => { const olds = new Map(tiles.map(x => [x, x.getBoundingClientRect()])); dest.append(t); if (!calm.matches) tiles.forEach(x => { const a = olds.get(x), b = x.getBoundingClientRect(), dx = a.left - b.left, dy = a.top - b.top; if (dx || dy) { x.style.zIndex = x === t ? 6 : 1; x.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: x === t ? 250 : 180, easing: x === t ? 'cubic-bezier(.2,.85,.25,1.1)' : out }).onfinish = () => x.style.zIndex = ''; } }); };
  const upd = () => { const c = cur(); holes.forEach((x, k) => x.classList.toggle('empty', tiles[k].parentNode === line)); tiles.forEach((t, i) => t.classList.toggle('glow', !!guide && t.parentNode !== line && T[i] === ans[c.length])); L.ready(!c.length || (guide && c.length < ans.length) ? null : check); };
  const mount = (t, a, g) => { T = t; ans = a; guide = g; line.replaceChildren(); bank.innerHTML = T.map((t, i) => `<span class="hole"><button class="tile" data-i="${i}">${esc(t)}</button></span>`).join(''); holes = $$('.hole', bank); tiles = $$('.tile', bank); requestAnimationFrame(() => holes.forEach(x => { x.style.width = x.offsetWidth + 'px'; x.style.height = x.offsetHeight + 'px'; }));
    tiles.forEach((t, i) => t.onclick = () => { if (L.locked) return; const back = t.parentNode === line; if (guide && (back || T[i] !== ans[cur().length])) return; move(t, back ? holes[i] : line); if (!back && toEn) sayPart(T[i]); upd(); }); };
  const check = () => { const A = low(cur()), B = low(ans), exact = A.join(' ') === B.join(' '), bare = a => a.filter(x => x !== 'lütfen').join(' '), ok = exact || (!toEn && A.length === B.length && B.includes('lütfen') && A.includes('lütfen') && bare(A) === bare(B)); /* “Lütfen kapıyı kapat” da doğru Türkçe */ let keep = 0; while (keep < A.length && A[keep] === B[keep]) keep++; $$('.tile', line).forEach((x, i) => x.classList.add(ok || i < keep ? 'good' : 'bad'));
    if (!ok) return { ok, coach: n => ({ ...(n === 1 ? whyWrong(A, B, s, toEn) : { html: `<b>${n > 2 ? 'Hadi birlikte kuralım!' : 'Renklere bak:'}</b><div class="cue">${P.map((p, i) => `<span class="c${i}"><b>${esc(p[0])}</b><small>${esc(gloss(p))}</small></span>`).join('')}</div>`, voice: [['tr', n > 2 ? TEACH.together : TEACH.show], ...(n > 2 ? [] : P.map((p, i) => async (rig, on) => { const x = $$('.cue span', L.panel); x.forEach((y, k) => y.classList.toggle('on', k === i)); await sayBoth(p, on, { rig }); })), ['en', null]].filter(x => x[1] !== null) }),
      retry() { if (n === 1) { $$('.tile', line).forEach((x, i) => { x.classList.remove('good', 'bad'); if (i >= keep) holes[x.dataset.i].append(x); }); upd(); } else { mount(shuffle(s.easy.ans.length > 1 ? s.easy.tiles : s.tiles), s.easy.ans, n > 2); upd(); } } }) };
    return { ok, show: toEn ? s.en : s.tr, tr: hear ? s.tr : null, say: toEn ? s.en : null, who }; };
  mount(s.tiles, s.ans, false);
}
/** Dizilen cümledeki yanlışın nedeni (küçük harfli A: cevap, B: doğrusu) */
function whyWrong(A, B, s, toEn) {
  const green = A[0] === B[0];
  const say = (k, b, p = '') => ({ k, html: `<b>${b}</b>${p ? `<p>${p}</p>` : ''}`, voice: [['tr', TEACH[k]]] }), left = [...B], more = A.filter(x => { const i = left.indexOf(x); if (i < 0) return true; left.splice(i, 1); return false; });
  if (more.length) { const w = Object.keys(WORDS).find(k => (toEn ? k : WORDS[k].tr).toLocaleLowerCase('tr') === more[0]); return say('extra', `“${esc(more[0])}” bu cümlede yok.`, w ? `${esc(w)} = ${esc(WORDS[w].tr)}. Hepsini kullanmak zorunda değilsin.` : 'Hepsini kullanmak zorunda değilsin.'); }
  if (left.length) return say('missing', 'Bir parça eksik kaldı.', green ? 'Yeşil olanlar yerinde. Gerisini tamamla.' : 'Baştan başla, bütün parçaları kullan.');
  const line = ` ${A.join(' ')} `, cut = toEn && (PARTS[partKey(s.en)] || []).find(p => p[0].includes(' ') && !/^(is|are) /i.test(p[0]) && !line.includes(` ${p[0].toLocaleLowerCase('tr')} `));
  if (cut) { const r = say('split', `“${esc(cut[0])}” = ${esc(gloss(cut))}`, 'Bu kelimeler ayrılmaz, yan yana durur.'); r.voice.push((rig, on) => sayBoth(cut, on, { rig })); return r; }
  const P0 = (PARTS[partKey(s.en)] || [])[0], start = toEn ? (P0 ? P0[0] : B[0]) : B[0][0].toLocaleUpperCase('tr') + B[0].slice(1); // Türkçede baştaki söz İngilizcedekiyle aynı değilse (“I see” → “Üç kurşun kalem”) genel ipucu verilir
  if (!green && /^(the|this|my|i|she|he|today) /i.test(s.en) && !s.en.includes('?') && (toEn || (P0 && gloss(P0).toLocaleLowerCase('tr').split(' ')[0] === B[0].split(' ')[0]))) return say('first', `Cümle “${esc(start)}” ile başlar.`, 'Önce kimden ya da neden söz ettiğimizi söyleriz.');
  return say(green ? 'order' : 'mixed', 'Kelimeler doğru, sıraları karışmış.', green ? 'Yeşil olanlar yerinde.' : 'Cümleyi bir daha dinle ya da oku.');
}
