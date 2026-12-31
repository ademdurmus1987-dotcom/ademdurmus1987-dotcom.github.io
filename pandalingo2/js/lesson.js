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
const partArt = en => { const goz = en.match(/^(blue|green) eyes$/); if (goz) return 'c:' + goz[1]; /* göz resmi kahverengi */ const T = en.replace(/^(is|are|a|an|the|my|your|to|in my|in the) /i, '').replace(/^(the|a|an) /i, ''); for (const x of [en, ...(en === 'Happy' ? [] : [en.toLowerCase()]), en.replace(/^is /, ''), T, T.replace(/^\S+ /, '')]) for (const k of [x, x.replace(/s$/, ''), x.replace(/es$/, ''), x.replace(/ies$/, 'y'), x + 's']) if (WORDS[k] && !['listen', 'look', 'name', 'open', 'close', 'touch'].includes(k)) return WORDS[k].img; return null; };
/** Dokununca anlamı çıkan sözler */
const hintWords = (text, en, lang) => { const p = split(text, en, lang); return p ? p.map(([w, i]) => `<button class="wd" data-en="${esc(en)}" data-p="${i}" data-l="${lang}">${w.map((x, k) => `<span>${esc(x)}${k < w.length - 1 ? ' ' : ''}</span>`).join('')}</button>`).join(' ') : bubbleWords(text); };
/** Söz baloncuğu: bilinmeyen parçanın karşılığı */
const Tip = { e: null, hide() { this.e && this.e.remove(); this.e = null; clearTimeout(this.t); },
  show(b) { this.hide(); if ($('.mic.on')) return; const p = PARTS[partKey(b.dataset.en)][b.dataset.p], e = this.e = h(`<div class="wtip" role="status"><b>${esc(b.dataset.l === 'en' ? gloss(p) : p[0])}</b></div>`), r = b.getBoundingClientRect(); document.body.append(e); const w = e.offsetWidth, x = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)); e.style.left = x + 'px'; e.style.top = r.top - e.offsetHeight - 10 + 'px'; e.style.setProperty('--a', r.left + r.width / 2 - x + 'px'); e.animate([{ opacity: 0, transform: 'translateY(8px) scale(.8)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: spring }); b.dataset.l === 'en' ? sayBoth(p, () => this.e === e) : sayPart(p[0]); this.t = setTimeout(() => this.hide(), 3600); } };
const sayPart = (t, o) => { const k = PART_SAY[partKey(t)]; if (WORDS[t]) return Sound.say('panda', 'en', t, o); return k || joinOf(t).length ? Sound.say('panda', 'en', k || t, o) : Promise.resolve(); };
/** İngilizcesi, ardından Türkçesi */
const sayBoth = async (p, still, o) => { await sayPart(p[0], o); await wait(140); const t = gloss(p); if (still() && !Sound.talking && PART_TR.has(t)) return Sound.say('panda', 'tr', t, o); };
addEventListener('click', e => { const b = e.target.closest('.wd'); b ? Tip.show(b) : Tip.hide(); });
addEventListener('scroll', () => Tip.hide(), { capture: true, passive: true });

/* ---------- Alıştırma üretimi ---------- */
const EVERY = UNITS.flatMap(u => u.lessons.flatMap(l => l.sentences));
const TINY = /^(ben|benim|bizim|onun|senin|bir|o|bu|var|çok|biraz|hiç|hadi|let's|m[uüıi])$/; // tek başına fazladan taş olmayacak küçük sözler
/** Kalıp dersi: kelimelerinin hepsi eski, yalnızca cümleleri yeni. Öğrenileni kelime değil cümledir */
const isPattern = l => !l.soz && l.words.every(w => WORDS[w].lesson !== l.id);
/** Derste öğrenilenler: kelimeler; kalıp dersinde cümleler, söz dersinde günlük sözler */
const learns = l => l.soz ? l.soz.map(z => z.en) : isPattern(l) ? l.sentences.map(s => s[0]) : l.words;
/** Kısa cevap mı? "Yes, he is." "No, there isn't." */
const isShort = en => SHORT.test((PARTS[partKey(en)] || [['']])[0][0]);
/** Dokununca okunan çıkartma: resmi ve İngilizcesi (ders bitişinde ve kalıp dersinin kartında) */
const sticker = (en, img) => `<button class="stk" data-w="${esc(en)}">${img ? art(img) : `<i class="art">${ICON.say}</i>`}<b lang="en">${esc(en)}</b></button>`;
const Make = {
  /** Çeldiriciler: önce aynı ders, sonra aynı takım. Sorulana da uyan resim seçilmez (js/teach.js).
      rev: resim gösterilir, seçenekler sözdür. 'both': iki yönde de karışmasın */
  others(en, n, pool, rev) {
    const W = WORDS[en], used = new Set([W.img, W.tr]), res = [], near = pool || [], u = Object.keys(WORDS).filter(k => k !== en), bad = new Set(CLASH.filter(g => g.includes(en)).flat());
    const kind = W.img[0] === '@' ? '' : W.img.split(':')[0].length === 1 ? W.img.split(':')[0] : '';
    let order = [...shuffle(near).filter(x => x !== en), ...(FEEL.includes(en) ? shuffle(FEEL).filter(x => x !== en) : []), ...shuffle(u.filter(k => kind ? WORDS[k].img.startsWith(kind + ':') : WORDS[k].unit === W.unit && !/^[a-z]:/.test(WORDS[k].img))), ...shuffle(u)];
    if (rev) order = [...order.filter(k => Store.d.w[k] || near.includes(k)), ...order]; // söz seçenekleri önce tanıştığı sözlerden
    const right = k => rev ? alsoRight(k, en) || (rev === 'both' && alsoRight(en, k)) : alsoRight(en, k);
    for (const k of order) { const w = WORDS[k]; if (res.length >= n) break; if (used.has(w.img) || used.has(w.tr) || res.includes(k) || right(k) || (bad.has(k) && !near.includes(k))) continue; used.add(w.img); used.add(w.tr); res.push(k); }
    return res;
  },
  /** Cümlenin taşları → [{ t: yazı, en, tr }] */
  cuts: {},
  cut(s, dir) { return this.cuts[dir + s[0] + s[1]] ||= this.slice(s, dir); }, // bir ders kurulurken aynı cümle onlarca kez bölünür: sonuç saklanır
  slice(s, dir) { const txt = dir === 'en' ? s[0] : s[1], P = split(txt, s[0], dir), K = PARTS[partKey(s[0])]; return P && P.length > 1 ? P.map(([w, i]) => ({ t: strip(w.join(' ')), en: K[i][0], tr: K[i][1] })) : toks(txt).map(t => ({ t, en: s[0], tr: s[1] })); },
  /** Fazladan taş olamayacaklar: cevaba katılınca ya da yerine konunca da doğru sayılabilecek sözler */
  foe(s, dir) {
    const low = Orders.low, words = t => low(t.replace(/…/g, ' ')).split(' '), me = this.cut(s, dir), W = { en: words(s[0]), tr: words(s[1]) }, SOFT = /^(please|hello|hi|goodbye|good morning|thank you|yummy|panda|teacher|great idea|today|lütfen|merhaba|selam|günaydın|öğretmenim|hoşça kal|teşekkür ederim|nefis|harika fikir|bugün)$/;
    const small = /^(ı|the|and|you|your|my|are|is|am|this|it|it's|in|on|at|to|for|has|have|got|can|see|some|two|var|bir|biraz|ben|benim|senin|onun|bu|o|ne|çok|üstünde|içinde)$/, soft = me.every(x => SOFT.test(low(x.t))), kin = (a, b) => !small.test(a) && (a === b || (a.length > 1 && b.startsWith(a)) || (b.length > 1 && a.startsWith(b)) || (a.length > 3 && b.length > 3 && a.slice(0, 4) === b.slice(0, 4))); // göz · gözüm, arm · arms
    const K = (PARTS[partKey(s[0])] || [[s[0]]]).map(p => p[0]), near = SAME.flatMap(([a, b]) => [K.some(k => a.test(k)) && b, K.some(k => b.test(k)) && a].filter(Boolean)), zit = x => CONTRAST.some(r => r.test(x.en) && K.some(k => r.test(k))), kisa = K.some(k => SHORT.test(k)); // "sevmem" yanına "severim" gelebilir: olumsuzu fark ettirir
    return x => { const t = low(x.t); return TINY.test(t) || (x.en === 'one' && W.en.some(a => a === 'a' || a === 'an')) || /* "bir cetvelim var" yanına "one" gelirse "one ruler" da doğru olur */ ` ${W[dir].join(' ')} `.includes(` ${t} `) || (!soft && SOFT.test(t)) || (!kisa && SHORT.test(x.en)) || near.some(r => r.test(x.en)) || me.some(m => low(m.t) === t || low(m.tr) === low(x.tr) || low(m.en) === low(x.en)) || (!zit(x) && (words(x.en).some(a => W.en.some(b => kin(a, b))) || words(x.tr).some(a => W.tr.some(b => kin(a, b))))); };
  },
  /** Fazladan parçalar başka cümlelerden gelir. İngilizcede yalnızca tanıştığı cümlelerden (from: bu derste daha önce geçenler), Türkçede hepsinden.
      Her biri cevaptaki bir taşa benzer: önce aynı tür ve aynı konu, sonra aynı tür, yoksa bu dersten bir parça */
  chunks(s, dir, n, from = []) {
    const zit = (x, m) => CONTRAST.some(r => r.test(x.en) && r.test(m.en)), no = this.foe(s, dir), out = [], src = [...shuffle(from), ...shuffle(EVERY.filter(q => (dir === 'tr' || Store.d.met[partKey(q[0])]) && !from.includes(q)))].filter(q => partKey(q[0]) !== partKey(s[0]) && (PARTS[partKey(q[0])] || []).length > 1);
    const twin = x => out.some(y => Orders.low(y.t) === Orders.low(x.t) || Orders.low(y.tr) === Orders.low(x.tr)), noun = k => k === 'kim' || k === 'şey', verb = k => /^(iş|emir|fiil)$/.test(k);
    const kind = x => ({ ...x, a: sortOf(x.en, dir), o: topicOf(x.en) }), like = (x, m) => { const k = x.a === m.a || (x.a === 'sayı' && m.a === 'yaş') ? 2 : (noun(x.a) && noun(m.a)) || (verb(x.a) && verb(m.a)) ? 1 : 0; return k && k + (zit(x, m) ? 2 : m.o >= 0 && m.o === x.o); };
    const pool = src.flatMap((q, i) => shuffle(this.cut(q, dir)).filter(x => !no(x)).map(x => ({ ...kind(x), i }))), all = this.cut(s, dir).map(kind), me = all.filter(x => !TINY.test(Orders.low(x.t)) && !/^(bugün|lütfen|please)$/i.test(x.t)); let left = [];
    while (out.length < n) { if (!left.length) left = shuffle(me.length ? me : all); const best = pool.filter(x => !twin(x)).flatMap(x => left.map(m => [like(x, m), x, m])).sort((a, b) => b[0] - a[0] || a[1].i - b[1].i)[0]; if (!best) break; out.push(best[1]); left = left.filter(m => m !== best[2]); }
    return out.map(x => x.t);
  },
  /** Fazladan tek sözcükler: YALNIZCA çocuğun öğrendiği kelimelerden. Önce cümledeki sözcüklerin konusundan, sonra bu dersten */
  noise(s, dir, n, words, have = []) {
    const no = this.foe(s, dir), res = [], own = new Set(words), used = new Set(have.map(Orders.low)), t = ` ${partKey(s[0])} `, set = new Set(t.split(' ').map(topicOf).filter(x => x >= 0)), rank = w => (set.has(topicOf(w)) ? 0 : 2) + !own.has(w);
    for (const w of [...shuffle(words), ...shuffle(Object.keys(Store.d.w).filter(w => WORDS[w] && !own.has(w)))].sort((a, b) => rank(a) - rank(b))) { const t = dir === 'en' ? w : WORDS[w].tr; if (res.length >= n) break; if (w.includes(' ') || /[()]/.test(t) || used.has(Orders.low(t)) || no({ t, en: w, tr: WORDS[w].tr })) continue; used.add(Orders.low(t)); res.push(t); }
    return res;
  },
  /** Basamak: önce anlamlı parçalar ('I see'), cümle oturunca tek tek kelimeler. Fazladan taş hep vardır: yoksa rastgele dizen de bilir.
      extra: fazladan taş sayısı · from: parçaları kullanılabilecek cümleler */
  build(s, dir, words, { whole = (Store.d.met[partKey(s[0])] || 0) < 3 || isShort(s[0]), extra, from } = {}) {
    const [en, tr, img] = s, parts = this.cut(s, dir).map(x => x.t), ans = whole ? parts : toks(dir === 'en' ? en : tr), n = extra ?? (parts.length < 2 ? 3 : dir === 'tr' ? 2 : Math.min(2, Math.max(1, 4 - parts.length)));
    const more = n ? this.chunks(s, dir, n, from) : []; if (more.length < n) more.push(...this.noise(s, dir, n - more.length, words, more));
    return { type: 'build', en, tr, img, dir, ans, tiles: shuffle([...ans, ...(whole ? more : this.noise(s, dir, extra ?? 2, words))]), more, easy: { ans: parts, tiles: parts } };
  },
  /** Yardımla çözülen bilgi ders sonunda bir kez, başka biçimde yeniden sorulur */
  again(s) {
    const x = { ...s, again: true }; if (s.type === 'ses') return { ...x, opts: shuffle(s.opts) }; if (s.dikte) return { type: 'spell', w: s.w, again: true }; if (x.ans) { x.ans = s.easy.ans; x.tiles = shuffle(x.ans.length < 2 ? s.tiles : [...x.ans, ...(s.more || [])]); if (x.ans.length > 1 && s.dir === 'en') x.type = s.type === 'build' ? 'dictate' : 'build'; }
    if (s.type === 'duy' || s.type === 'sec') return { ...this.soru(s.en, s.type === 'duy' ? 'sec' : 'duy'), again: true }; // duyduğunu karıştırdıysa bu kez durumdan sorulur
    if (s.type === 'pick') { x.audio = !s.audio; delete x.oku; delete x.soz; x.opts = shuffle(s.opts); } if (s.type === 'yesno' || s.type === 'name') return { type: 'pick', w: s.w, audio: true, opts: shuffle([s.w, ...this.others(s.w, 3)]), again: true };
    if (s.type === 'blank') return { ...this.build([s.en, s.tr, s.img], 'en', [], { whole: true }), again: true }; return x;
  },
  /** Hiçbir cümle öğretilmeden sorulmaz: ilk kullanımından hemen önce tanıtılır */
  teach(steps, fresh) { const seen = new Set(); return steps.flatMap(s => { const k = s.en && partKey(s.en); if (!k || !PARTS[k] || WORDS[s.en] || seen.has(k)) return [s]; seen.add(k); return !s.yeni && !s.soru && (fresh || !Store.d.met[k]) ? [{ type: 'meet', en: s.en, tr: s.tr, img: s.img }, s] : [s]; }); },
  /** Boşluk doldurma: cümlenin Türkçesi ekranda yazar, bu yüzden seçenekler resme göre değil anlama göre ayrılır.
      Tanıştığı sözlerden, önce aynı konu, sonra aynı tür: "Let's dance!" yanına "jump" ve "sing" */
  blank(s, words) {
    const T = s[0].split(' '), no = this.foe(s, 'en'), cap = x => /^[A-Z][a-z]/.test(x); let any = null; // "T-shirt" cümle başı sayılmaz
    for (const w of shuffle(words)) {
      const i = T.findIndex(t => same(t, w)); if (i < 0 || w.includes(' ')) continue;
      const rank = x => (words.includes(x) || Store.d.w[x] ? 0 : 8) + (topicOf(x) === topicOf(w) ? 0 : kindOf(x) === kindOf(w) ? 2 : 4) + !words.includes(x), o = shuffle(Object.keys(WORDS)).map(x => [rank(x), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
      const opts = []; for (const x of o) { if (opts.length > 1) break; if (x !== w && !x.includes(' ') && cap(x) === cap(w) && !no({ t: x, en: x, tr: WORDS[x].tr })) opts.push(x); }
      if (opts.length < 2) continue; const q = { type: 'blank', en: s[0], tr: s[1], img: s[2], at: i, w, opts: shuffle([w, ...opts]) }; if (opts.every(x => topicOf(x) === topicOf(w))) return q; any ||= q;
    }
    return any; // cümlede seçenekleri aynı konudan olan bir söz varsa o sorulur
  },
  /** Çocuğun hiç görmediği ama her sözünü bildiği cümleler (js/yeni.js). Sıra: önceki gün yapamadığı, bu dersinki, hiç sorulmayan, en eski */
  fresh(l = null, unit = null) {
    const bil = new Set([...Object.keys(Store.d.w), ...(l ? l.words : [])].flatMap(w => partKey(w).split(' '))), kalip = new Set(), H = Store.d.yeni, D = Store.day();
    for (const q of EVERY) if (Store.d.met[partKey(q[0])] || l?.sentences.includes(q)) { partKey(q[0]).split(' ').forEach(w => bil.add(w)); PARTS[partKey(q[0])].forEach(p => kalip.add(partKey(p[0]))); }
    const rank = y => { const x = H[partKey(y.en)]; return !x ? (l && y.ders === l.id ? 1 : 2) : x.t >= D ? 9 : !x.b ? 0 : 3; };
    return shuffle(YENI.filter(y => (!unit || y.u === unit.id) && partKey(y.en).split(' ').every(w => bil.has(w)) && PARTS[partKey(y.en)].some(p => kalip.has(partKey(p[0]))))).sort((a, b) => rank(a) - rank(b) || (H[partKey(a.en)]?.t || '').localeCompare(H[partKey(b.en)]?.t || ''));
  },
  /** Fazladan taş bulunamıyorsa soru kurulmaz (null): yoksa rastgele dizen de bilir */
  yeni(y) { const n = PARTS[partKey(y.en)].length, q = this.build([y.en, y.tr, y.img], 'en', [], { whole: true, extra: n < 3 ? 3 : 2 }); return q.tiles.length > q.ans.length ? { ...q, yeni: true, unit: y.u } : null; },
  firstNew(L) { for (const y of L) { const q = this.yeni(y); if (q) return q; } return null; },
  /** Cevabı çocuğa bağlı sorular: sorusunu daha önce bir derste görmüş olmalı */
  own2(unit = null) { return shuffle(OWN.filter(o => (!unit || o.u === unit) && Store.d.dialogs?.[partKey(o.q)])); },
  /** Kendi cevabını seçer: ilgisiz olandan başkası doğrudur */
  sen(o) { const ok = ownRight(o); return { type: 'chat', sen: ok, d: [o.q, mean(o.q), ok[0], mean(ok[0]), ...(o.k === 'gun' ? ['Monday', 'Friday'].map(g => `Today is ${g}.`).filter(x => x !== ok[0]).slice(0, 1) : []), o.bad], who: o.u.host, unit: o.u.id }; },
  /** Kendi cevabını söyler: şık yok, soruyu duyar ve konuşur */
  cevap(o) { const any = ownRight(o); return { type: 'speak', soru: o.q, sorutr: mean(o.q), who: o.u.host, any, kind: o.k, en: o.a[0], tr: mean(o.a[0]), unit: o.u.id }; },
  /** Resme bakıp soruya cevap verir: derste şıklarla bildiği soru-cevap bu kez konuşarak */
  resimli(d, u) { return { type: 'speak', soru: d[0], sorutr: d[1], who: u.host, any: [d[2]], kind: '', en: d[2], tr: d[3], img: d.img, unit: u.id }; },
  /** Konuşarak cevap sorusu. Bölüm verilirse yalnızca oradan */
  answer(unit = null) {
    const t = x => Store.d.sen[x.en]?.t || 0, A = this.own2(unit).map(o => this.cevap(o)), B = shuffle(UNITS.filter(u => !unit || u === unit).flatMap(u => u.lessons.flatMap(l => l.dialogs.filter(d => d.img && d.length > 5 && Store.d.dialogs?.[partKey(d[0])] && Store.d.met[partKey(d[2])]).map(d => this.resimli(d, u)))));
    const C = Serbest.sirada(unit); if (C.length && (Math.random() < .5 || !(A.length + B.length))) return C[0]; // yarısı serbest konuşma: şıksız, kendi cümlesiyle
    return [...A, ...B].sort((a, b) => t(a) - t(b))[0] || null;
  },
  /** Baş ses sorusu: aynı sesle başlayan ya da (fark) dört resimden farklı başlayan bulunur. Yalnızca tanıdığı sözlerden; önce bu dersin sözleri ve temanın MEB'deki hedef sesleri.
      Yanlış resimlerin sesi doğruya yakın değildir, harfi de aynı değildir. Yetecek söz yoksa null */
  ses(unit, yeni = [], fark = Math.random() < .35) {
    const bil = w => Store.d.w[w] || yeni.includes(w), hedef = (TEMA_SES[unit?.id] || '').split(' '), bas = w => sesHarf(w).toLowerCase(), ayri = (a, b) => WORDS[a].img !== WORDS[b].img && !a.split(' ').some(x => b.split(' ').includes(x));
    const puan = ([s, W]) => (hedef.includes(s) || (s === 'k' && hedef.includes('c')) ? 0 : 1) + (W.some(w => yeni.includes(w)) || !yeni.length ? 0 : 2);
    for (const [s, W] of shuffle(Object.entries(SESLER)).sort((a, b) => puan(a) - puan(b))) {
      const K = shuffle(W.filter(bil)).sort((a, b) => yeni.includes(b) - yeni.includes(a)), n = fark ? 3 : 2, A = []; for (const w of K) if (A.length < n && A.every(x => ayri(x, w))) A.push(w); if (A.length < n) continue;
      const H = new Set(A.map(bas)), D = []; for (const w of shuffle(Object.keys(SES).filter(w => bil(w) && !sesYakin(SES[w], s) && !H.has(bas(w))))) if (D.length < (fark ? 1 : 3) && [...A, ...D].every(x => ayri(x, w)) && D.every(x => SES[x] !== SES[w])) D.push(w); if (D.length < (fark ? 1 : 3)) continue;
      return fark ? { type: 'ses', fark: true, ses: s, dogru: D[0], opts: shuffle([...A, D[0]]) } : { type: 'ses', ses: s, bas: A[0], dogru: A[1], opts: shuffle([A[1], ...D]) };
    }
    return fark ? this.ses(unit, yeni, false) : null;
  },
  /** Sessiz okuma: söz ya da onun geçtiği tanıdık bir cümle yazıyla gelir, okunmaz */
  oku(w, pool) { const s = this.cumle(w); return { type: 'pick', oku: true, w, ...(s ? { soz: s[0], sozTr: s[1] } : {}), opts: shuffle([w, ...this.others(w, 3, pool)]) }; },
  cumle(w) { const k = partKey(w), r = new RegExp(`^(this is (my|a|an)|i have an?|i've got an?|we've got an?|i like|i don't like|i love my|i eat|i drink|i am in the|touch your|look at the|it's an?|i see an?|i can|he is|she is|i am) (${k})s?$`); return shuffle([...EVERY.filter(q => Store.d.met[partKey(q[0])]), ...YENI.filter(y => Store.d.yeni[partKey(y.en)]?.b).map(y => [y.en, y.tr])].filter(q => r.test(partKey(q[0]))))[0] || null; },
  /** Bakmadan yazma: en çok beş harfli, daha önce bakarak yazdığı söz. Söyleniş aynı olan sözler (son, sun) sorulmaz */
  canWrite(w) { const x = Store.d.w[w]; return !!x && this.spellable(w) && w.length < 6 && !/^(son|sun)$/.test(w) && ((x.s?.spell?.[0] || 0) > 0 || (x.s?.yaz?.[0] || 0) > 0 || (w.length < 4 && (x.st || 0) > 1)); },
  write(w) { return { type: 'spell', w, ...(this.canWrite(w) && Store.old(w) ? { dikte: true } : {}) }; },
  /** Konuşma borcu: önceki günlerde geçtiği sözler */
  owed(n, old = true) { return Store.debts(old).slice(0, n).map(en => { const q = LINES.get(en), y = YENI_EN.get(partKey(en)); return WORDS[en] ? { type: 'speak', en, tr: WORDS[en].tr, img: WORDS[en].img, review: true } : SOZ.has(en) ? { type: 'speak', en, tr: SOZ.get(en).tr, review: true, unit: SOZ.get(en).unit } : q || y ? { type: 'speak', en, tr: q ? q[0][1] : y.tr, img: q ? q[0][2] : y.img, review: true, unit: q ? q[1].id : y.u } : null; }).filter(Boolean); },
  /** Önceki bir gün yanlış kurduğu ve daha düzeltmediği cümle */
  weak(l) { const D = new Date().setHours(0, 0, 0, 0), e = Object.keys(Store.d.sen).filter(en => LINES.has(en) && !l.sentences.some(q => q[0] === en) && Store.d.sen[en].no && !Store.d.sen[en].b && Store.d.sen[en].t < D && Store.d.met[partKey(en)]).sort((a, b) => Store.d.sen[a].t - Store.d.sen[b].t)[0]; if (!e) return null; const [q, u] = LINES.get(e); return { ...this.build(q, 'en', []), review: true, unit: u.id }; },
  /** Derse giren ek sorular, en çok iki: bir yeni cümle; borç, konuşarak cevap ya da eski yanlış cümleden biri. Ders uzamaz, eğlencelik tekrarların yerine gelirler */
  slot(l) { const no = Number(l.id.split('l')[1]), y = l.soz ? null : this.firstNew(this.fresh(l)), can = Store.d.set.speak && Mic.canRecord, b = can ? this.owed(1)[0] : null, z = this.weak(l), g = no % 3 === 2 ? this.sozler()[0] : null, c = can && (no % 2 || !z) ? this.answer() : null; return { yeni: y, ek: b || (isPattern(l) || l.soz ? null : g ? { ...this.soru(g, 'sec'), review: true } : c && (c.any || c.serbest) && !l.dialogs.some(d => d[0] === c.soru) ? { ...c, review: true } : z) }; },
  spellable: w => /^[a-zA-Z]{3,9}$/.test(w),
  pick(w, audio, pool) { return { type: 'pick', w, audio, opts: shuffle([w, ...this.others(w, 3, pool)]) }; },
  /** Resimden söze: resmi görüp İngilizcesini bulmak, sözü duyup resmi bulmaktan zordur */
  name(w, pool) { return { type: 'name', w, opts: shuffle([w, ...this.others(w, 3, pool, true)]) }; },
  /** Söyletme: söz önce örneğin ardından tekrar edilir; başka bir gün hatırlanınca yalnızca resmi gösterilir, çocuk kendisi söyler.
      Kulağın anlayamadığı sözde yeniden örnekli söyletmeye dönülür. */
  own(w) { const x = Store.d.w[w] || {}, q = x.s?.say || [0, 0]; return (x.st || 0) > 1 && q[1] <= q[0] + 1; },
  /** Söz turuna giren eski sözler: biri en az üç gündür sorulmayanlardan, ötekiler tanıdığı ama daha kendisinin söylemediklerinden (yeni hatırlanan söz dile daha kolay gelir). Söylenmemiş söz birikmişse üç, yoksa iki */
  quiet(busy) { const W = Store.d.w, one = w => !Object.keys(WORDS).some(o => o !== w && WORDS[o].tr === WORDS[w].tr), ok = w => WORDS[w] && !busy.includes(w) && this.own(w) && one(w), less = (a, b) => (W[a].p || 0) - (W[b].p || 0), far = Store.later().filter(ok).sort(less)[0], rest = Object.keys(W).filter(w => w !== far && ok(w)).sort((a, b) => less(a, b) || W[b].t - W[a].t), most = rest.filter(w => !W[w].p).length > 1 ? 3 : 2; return { far, rest: [far, ...rest].filter(Boolean).slice(0, most) }; },
  tell(w) { return { type: 'speak', en: w, tr: WORDS[w].tr, img: WORDS[w].img, ...(this.own(w) ? { recall: true } : {}) }; },
  /** Balon turu: birkaç eski söz art arda sorulur, derste tek soruluk yer tutar */
  pop(words) { return { type: 'pop', ws: words, sets: words.map(w => shuffle([w, ...this.others(w, 3)])), review: true }; },
  /** Kalk ve yap: öğrendiği komutlardan üçü. Üçünü bilmiyorsa sorulmaz */
  move() { const ok = MOVES.filter(([x]) => WORDS[x] ? Store.d.w[x] : Store.d.met[partKey(x)]); return ok.length > 2 ? { type: 'move', go: shuffle(ok).slice(0, 3) } : null; },
  /** Başka bir gün hatırladığı söz artık resimden sorulur: aynı soru büyüyerek döner */
  review(words) { return words.map((w, i) => ({ ...(i % 2 ? this.oku(w) : (Store.d.w[w]?.st || 0) > 1 ? this.name(w) : this.pick(w, true)), review: true })); },
  /** Eski sözler: önce dünden kalanlar, sonra en çok bekleyenler. İkisi tek tek, kalanı balon turunda sorulur.
      Aynı içerikteki ek sorular onlara yer açar. Tanıtımlar ve hata yardımları korunur. */
  schedule(steps, l, again) {
    const outside = w => !l.words.includes(w), fresh = Store.pending().filter(outside);
    const old = [...new Set([...Store.later(), ...Store.due()])].filter(w => outside(w) && !fresh.includes(w)), Q = fresh.concat(old);
    const air = Q.length > 5 ? Q.slice(2, 7) : [], words = air.length ? Q.slice(0, 2) : fresh.slice(0, 5).concat(old.slice(0, Math.max(0, 2 - fresh.length)));
    const move = !again && Number(l.id.split('l')[1]) % 3 === 0 ? this.move() : null; // üç derste bir ayağa kalkılır
    let { yeni, ek } = this.slot(l); const room = Math.min(2, words.length); // ek sorular dersi uzatmaz: sınır onlar yokmuş gibi hesaplanır
    for (let k = (ek ? 1 : 0) + (yeni && isPattern(l) ? 1 : 0); k > 0 && words.length && !fresh.includes(words.at(-1)); k--) words.pop(); // ek soru, tek tek sorulan eski sözlerden birinin yerine gelir
    if (l.soz) words.splice(Math.max(fresh.length, 1)); // söz dersi zaten altı yeni söz taşır
    if (isPattern(l) && yeni && steps.length + words.length + !!air.length + !!move + !!ek > 26) yeni = null; // kalıp dersinin soruları eksilmez, yer kalmadıysa yeni cümle başka derste gelir
    let extra = !!yeni + !!ek + words.length + (air.length ? 1 : 0) + (move ? 1 : 0); const limit = Math.min(27, steps.length + room);
    // Derste yalnızca bir kez gelen türler. Sırayla çıkar; biri hep sona kalır ki
    // ders "doğru resme dokun" sorularından ibaret olmasın.
    const once = [
      s => s.type === 'pairs' && s.mode === 'audio' && !again,
      s => s.type === 'first' || s.type === 'ses',
      s => s.type === 'yesno',
    ].filter(f => steps.some(f));
    const turn = Number(l.id.split('l')[1]) % (once.length || 1);
    // Harf-ses sorusu varsa yer açmak için önce derslerde en bol olan sesli eşleştirme çıkar; harf-ses ile doğru mu yanlış mı, dersten derse sırayla korunur
    const sira = f => (Number(l.id.split('l')[1]) % 4 ? ['pairs', 'ses', 'yesno'] : ['pairs', 'yesno', 'ses']).findIndex(t => steps.some(s => s.type === t && f(s))), tur = steps.some(s => s.type === 'ses') ? [...once].sort((x, y) => sira(x) - sira(y)) : [...once.slice(turn), ...once.slice(0, turn)];
    const [a, b, ...last] = tur;
    const twice = s => s.type === 'build' && s.dir === 'en' && steps.some(x => x !== s && x.en === s.en && x.ans); // yeni cümle, ikinci kez kurulan cümlenin yerine gelir
    const echo = s => s.type === 'speak' && l.words.includes(s.en) && !s.recall; // konuşarak cevap, tek kelimeyi tekrar etmenin yerine gelir
    const order = [
      ...(yeni ? [twice] : []),
      ...(ek?.type === 'speak' ? [echo] : []),
      ...(once.length > 2 ? [a] : []),
      twice,
      ...(once.length > 2 ? [b] : [a]),
      s => s.type === 'blank' && steps.some(x => x.ans && x.en === s.en),
      echo,
      ...(once.length > 2 ? last : [b]),
    ].filter(Boolean);
    for (const optional of isPattern(l) || l.soz ? [] : order) { // kalıp ve söz dersinin soruları eksilmez
      if (steps.length + extra <= limit) break;
      const i = steps.findIndex((s, k) => optional(s) && steps[k - 1]?.type !== 'meet'); // tanıtımın hemen ardındaki soru kalır
      if (i >= 0) steps.splice(i, 1);
    }
    while (steps.length + extra > limit && words.length > 1 && !fresh.includes(words.at(-1))) { words.pop(); extra--; } // yer hâlâ yetmiyorsa bir eski söz sonraki derse kalır
    if (steps.length + extra > 27 && yeni) yeni = null;
    if (!again) this.older(steps, l, l.words.concat(words, air));
    const tell = steps.find(s => s.recall && WORDS[s.en]); if (tell) { const q = this.quiet(l.words.concat(steps.flatMap(s => s.ws || s.w || s.en || []), words, air)); if (q.rest.length) Object.assign(tell, q); }
    const R = this.review(words), repeat = [...R.slice(0, 1), ...(air.length ? [this.pop(air)] : []), ...(ek ? [ek] : []), ...(move ? [move] : []), ...R.slice(1)];
    for (let i = 0; i < repeat.length; i++) {
      // Tanıtım ve onu izleyen soru arasına tekrar sokma.
      let pos = Math.floor((i + 1) * steps.length / (repeat.length + 1));
      while (pos < steps.length && pos && ['intro', 'meet', 'tanis'].includes(steps[pos - 1].type)) pos++;
      steps.splice(pos, 0, repeat[i]);
    }
    if (yeni) { let at = steps.length - 1; while (at < steps.length && at && ['intro', 'meet'].includes(steps[at - 1].type)) at++; steps.splice(at, 0, yeni); } // bu dersin cümleleri oturduktan sonra
    return steps;
  },
  /** Kalan tek seferlik oyunlar eski sözlerle oynanır. Böylece ders uzamadan
      üç gün ve daha uzun arayla tekrar gelir. Yeni söz konuşma kapalıyken
      başka en az iki soruda geçmiyorsa oyun yeni sözde kalır. */
  older(steps, l, busy) {
    const W = Store.later().filter(w => !busy.includes(w));
    const take = ok => { const i = W.findIndex(ok); return i < 0 ? null : W.splice(i, 1)[0]; };
    const has = (s, w) => s.type !== 'intro' && s.type !== 'meet' && (s.ws ? s.ws.includes(w) : s.w ? s.w === w : s.en === w || (!!s.en && usedWords(s.en).includes(w)));
    const enough = s => l.words.every(w => !has(s, w) || steps.filter(x => x !== s && x.type !== 'speak' && has(x, w)).length >= 2);
    steps.forEach((s, i) => {
      if (!['first', 'yesno'].includes(s.type) && !(s.type === 'pairs' && s.mode === 'audio')) return;
      if (!enough(s)) return;
      if (s.type === 'pairs') {
        const ws = [];
        for (const w of W) if (ws.length < 4 && !ws.some(x => WORDS[x].tr === WORDS[w].tr || WORDS[x].img === WORDS[w].img)) ws.push(w);
        if (ws.length < 4) return;
        ws.forEach(w => take(x => x === w));
        steps[i] = { type: 'pairs', ws, mode: 'audio', review: true };
        return;
      }
      const y = s.type === 'first' && Number(l.id.split('l')[1]) % 2 && take(w => this.canWrite(w)); if (y) return void (steps[i] = { type: 'spell', w: y, dikte: true, review: true });
      const w = take(s.type === 'first' ? FIRST_OK : () => true);
      if (!w) return;
      steps[i] = s.type === 'first' ? { type: 'first', w, review: true }
        : { type: 'yesno', w, yes: s.yes, show: s.yes ? w : this.others(w, 1)[0], review: true };
    });
  },
  /** Kalıp dersi. Cümle önce tanıtılır, anlaşılır ve söylenir; sonra İngilizcesi kurulur, araya soru-cevap girer.
      Aynı sorunun doğru cevabı resme göre değişir: çocuk ezberden değil, okuyup resme bakarak cevap verir. Sonda iki cümleyi resme bakıp kendisi söyler */
  pattern(l, unit, again) {
    const S = l.sentences, n = S.length, D = l.dialogs.map(d => this.talk(d, unit)), chat = () => D.length ? [D.shift()] : [], line = (k, dir, met = n) => this.build(S[k], dir, l.words, { from: dir === 'tr' ? S : S.slice(0, met) });
    const hear = (k, met) => ({ ...line(k, 'en', met), type: 'dictate' }), say = (k, o) => ({ type: 'speak', en: S[k][0], tr: S[k][1], img: S[k][2], ...o }), before = shuffle(UNITS.flatMap(u => u.lessons.filter(x => x !== l && isPattern(x) && Store.d.done[x.id]).flatMap(x => x.dialogs.map(d => [d, u])))).slice(0, 1).map(([d, u]) => ({ ...(d.img && Number(l.id.split('l')[1]) % 2 && Store.d.set.speak && Mic.canRecord ? this.resimli(d, u) : this.talk(d, u)), review: true })); // önceki kalıplardan biri de geri gelir, iki dersten birinde şıksız: konuşarak
    const s = [this.pop(shuffle(l.words)), line(0, 'tr'), say(0), hear(1, 2), ...chat(), line(0, 'en', 2), ...before, line(2, 'tr'), say(2), ...(n > 3 ? [hear(3)] : []), ...chat(), line(1, 'en'), ...chat(), line(2, 'en'), ...chat(), ...(n > 3 ? [line(3, 'en')] : []), ...D, say(n - 2, { recall: true }), say(n - 1, { recall: true })];
    return this.schedule(this.teach(s, !again), l, again);
  },
  /** Günlük sözün yanlış şıkları: aynı takımdan olmayan, önce bu dersin sözleri, sonra tanıştıkları */
  rakip(en, n) {
    const z = SOZ.get(en), out = [], met = x => Store.d.met[partKey(x.en)], uzak = (a, b) => !a.takim.some(t => b.takim.includes(t)), Z = shuffle([...SOZ.values()]).filter(x => x !== z && uzak(x, z));
    for (const x of [...Z.filter(x => x.ders === z.ders), ...Z.filter(met), ...Z.filter(x => x.unit === z.unit), ...Z]) if (out.length < n && !out.includes(x) && out.every(y => uzak(x, y))) out.push(x); // iki yanlış da birbirine benzemez: eleyerek bulunmasın
    return out.map(x => x.en);
  },
  /** duy: sözü duyar, anlamını bulur · sec: durumu okur, sözü bulur */
  soru(en, type) { return { type, en, unit: SOZ.get(en).unit, opts: shuffle([en, ...this.rakip(en, 2)]) }; },
  /** Tanıştığı sözlerden tekrar zamanı gelenler, en çok geciken önce. Aralık doğru bildiği gün sayısıyla açılır */
  sozler(unit = null, hepsi = false) { const D = Store.day(), t = en => Store.d.sen[en], gun = en => t(en)?.t ? Store.gapOf(Store.day(0, new Date(t(en).t)), D) : 99, ara = en => t(en)?.b ? [1, 2, 5, 10, 20][Math.min(4, t(en).g || 0)] : 1; return shuffle([...SOZ.keys()]).filter(en => Store.d.met[partKey(en)] && (!unit || SOZ.get(en).unit === unit.id) && (hepsi || gun(en) >= ara(en))).sort((a, b) => gun(b) / ara(b) - gun(a) / ara(a)); },
  /** Söz dersi. Söz bir durumun içinde tanıtılır; sonra duyunca anlamı, durum okununca sözün kendisi bulunur. Sonda çocuk durumu okuyup sözü kendisi söyler. Söz hiç bölünmez */
  soz(l, unit, again) {
    const P = again ? shuffle(l.soz) : l.soz, left = Store.d.open?.[l.id], T = k => !again && (!Store.d.met[partKey(P[k].en)] || (left && !left.ok.includes(P[k].en))) ? [{ type: 'tanis', en: P[k].en }] : [], duy = k => this.soru(P[k].en, 'duy'), sec = k => this.soru(P[k].en, 'sec'), say = (k, o) => ({ type: 'speak', en: P[k].en, tr: P[k].tr, ...o }), kendi = k => say(k, { recall: true, durum: P[k].durum, img: P[k].img });
    const cift = []; for (const z of shuffle(P)) if (cift.length < 4 && !cift.some(x => x.takim.some(t => z.takim.includes(t)))) cift.push(z);
    const [q, a, ...kotu] = l.sohbet, sohbet = { type: 'chat', d: [q, SOZ.get(q).tr, a, SOZ.get(a).tr, ...kotu], who: SOZ.get(q).who, unit: unit.id };
    const s = [...T(0), ...T(1), duy(0), say(1), ...T(2), sec(0), duy(2), sec(1), ...T(3), ...T(4), duy(3), sec(2), say(4), ...(cift.length > 2 ? [{ type: 'pairs', soz: true, ws: cift.map(z => z.en), mode: 'tr' }] : []), ...T(5), sec(4), duy(5), sec(3), sohbet, sec(5), kendi(0), kendi(3)];
    return this.schedule(s, l, again);
  },
  /** Soru-cevap: soran, bölümün arkadaşıdır */
  talk: (d, u) => ({ type: 'chat', d, img: d.img, who: u.host, unit: u.id }),
  lesson(l, unit, again) {
    if (l.soz) return this.soz(l, unit, again); if (isPattern(l)) return this.pattern(l, unit, again);
    const row = l.words.every(w => /^[dn]:/.test(WORDS[w].img)), W = row ? [...l.words] : shuffle(l.words), S = l.sentences, s = [], half = Math.ceil(W.length / 2), no = Number(l.id.split('l')[1]), left = Store.d.open?.[l.id];
    const intro = w => { if (!again && (!Store.d.w[w] || (left && !left.ok.includes(w)))) s.push({ type: 'intro', w }); }; // yarım kalan derste oturmayan kelime yeniden tanıtılır
    const line = (k, dir) => this.build(S[k], dir, l.words, { from: dir === 'tr' ? S : S.slice(0, Math.max(2, k)) }), say = k => ({ type: 'speak', en: S[k][0], tr: S[k][1], img: S[k][2] });
    W.slice(0, half).forEach(intro); W.slice(0, half).forEach((w, i) => s.push(this.pick(w, i % 2, l.words)));
    if (W[0]) s.push({ type: 'speak', en: W[0], tr: WORDS[W[0]].tr, img: WORDS[W[0]].img });
    W.slice(half).forEach(intro); W.slice(half).forEach((w, i) => s.push(this.pick(w, i % 2 ^ 1, l.words)));
    // Kısa oyunların sırası dersten derse değişir ki her ders aynı kalıpta akmasın
    const sw = W.find(again ? this.spellable : FIRST_OK), sw2 = W.filter(x => this.spellable(x) && x !== sw)[0] || W.find(this.spellable), yn = W[1] || W[0], more = W[4] || W[2] || W[0], yes = Math.random() < .5;
    let free = [{ type: 'pairs', ws: W.slice(0, 4), mode: again ? 'audio' : 'tr' }, (!again && no % 2 === 0 && this.ses(unit, l.words)) || (sw ? { type: again ? 'spell' : 'first', w: sw } : this.name(yn, l.words)), no % 2 || again ? this.name(more, l.words) : { type: 'yesno', w: yn, show: yes ? yn : this.others(yn, 1, l.words)[0], yes }, sw2 && !again ? { type: 'spell', w: sw2 } : null].filter(Boolean);
    free = [...free.slice(no % free.length), ...free.slice(0, no % free.length)]; const play = () => { if (free.length) s.push(free.shift()); };
    play();
    if (S[0]) s.push(line(0, 'tr'), say(0));
    play(); play();
    if (S[1]) s.push({ ...line(1, 'en'), type: 'dictate' });
    if (l.dialogs[0]) s.push(this.talk(l.dialogs[0], unit));
    if (S[0]) s.push(line(0, 'en'));
    const b = S.map(x => this.blank(x, l.words)).find(Boolean); if (b) s.push(b);
    if (l.dialogs[1]) s.push(this.talk(l.dialogs[1], unit));
    play();
    if (S[2]) s.push(line(2, Math.random() < .5 ? 'tr' : 'en')); else if (S[1]) s.push(line(1, 'en'));
    if (S[3]) s.push({ ...line(3, 'en'), type: 'dictate' });
    const ad = OWN.find(o => o.k === 'ad' && o.ders === l.id); if (S[1]) s.push(ad ? this.cevap(ad) : say(1)); // “My name is …”: çocuk kendi adını söyler
    const rc = W[W.length - 1]; s.push({ type: 'speak', recall: true, en: rc, tr: WORDS[rc].tr, img: WORDS[rc].img }); // hatırlayarak söyleme
    if (l.words.length >= 4 && !again && S.length < 3) s.push({ type: 'pairs', ws: shuffle(l.words).slice(0, 4), mode: 'audio' });
    return this.schedule(this.teach(s, !again), l, again);
  },
  /** Tekrar ve bölüm sonu. talks: [sohbet, bölümü] */
  mixed(words, sents, n, kinds, talks = [], unit = null) {
    let yn, sn, bn, gn, gm, cn = 0; const s = [], W = shuffle(words), S = shuffle(sents), Q = shuffle(talks), from = sents.map(x => x[0]); let i = 0, j = 0, q = 0;
    const mk = { pick: () => this.pick(W[i++ % W.length], Math.random() < .6), listen: () => this.pick(W[i++ % W.length], true), name: () => this.name(W[i++ % W.length]), pop: () => { const ws = [...new Set([0, 1, 2, 3, 4].map(k => W[(i + k) % W.length]))]; i += 5; return this.pop(ws); }, blank: () => { const x = S[j++ % S.length]; return x && this.blank(x[0], words); },
      pairs: () => { const ws = []; for (let k = 0; k < W.length && ws.length < 4; k++) { const w = W[(i + k) % W.length]; if (!ws.some(x => WORDS[x].tr === WORDS[w].tr)) ws.push(w); } i += 4; return ws.length > 1 ? { type: 'pairs', ws, mode: Math.random() < .5 ? 'audio' : 'tr' } : null; },
      ses: () => this.ses(unit) || mk.name(), serbest: () => { gm ||= [...Serbest.sirada(unit), ...[1, 2, 3].map(() => Serbest.soru('resim', unit)).filter(Boolean)].filter((x, k, A) => A.findIndex(y => y.kind === x.kind && y.w0 === x.w0) === k); return gm.shift() || mk.say(); },
      spell: () => { const w = W.slice(i).concat(W).find(x => this.spellable(x)); i++; return w ? this.write(w) : null; }, dikte: () => { const w = W.slice(i).concat(W).find(x => this.canWrite(x) && Store.old(x)); i++; return w ? this.write(w) : this.pick(W[i % W.length], true); }, oku: () => this.oku(W[i++ % W.length]),
      yeni: () => { yn ||= this.fresh(null, unit); while (yn.length) { const q = this.yeni(yn.shift()); if (q) return q; } return mk.build(); }, sen: () => { const o = (sn ||= this.own2(unit).filter(o => o.bad)).shift(); return o ? this.sen(o) : mk.chat(); }, cevap: () => { const c = cn++ ? null : this.answer(unit); return c || mk.speak(); }, borc: () => (bn ||= this.owed(12, false)).shift() || mk.say(), soz: () => { const g = (gn ||= this.sozler(unit, !!unit)).shift(); return g ? { ...this.soru(g, unit || Math.random() < .6 ? 'sec' : 'duy'), review: !unit } : mk.pairs(); }, yesno: () => { const w = W[i++ % W.length], yes = Math.random() < .5; return { type: 'yesno', w, show: yes ? w : this.others(w, 1)[0], yes }; },
      build: () => { const x = S[j++ % S.length]; return x && this.build(x[0], Math.random() < .5 ? 'en' : 'tr', words, { from }); }, dictate: () => { const x = S[j++ % S.length]; return x && { ...this.build(x[0], 'en', words, { from }), type: 'dictate' }; }, speak: () => { const x = S[j++ % S.length]; return x && { type: 'speak', en: x[0][0], tr: x[0][1], img: x[0][2] }; }, say: () => this.tell(W[i++ % W.length]), chat: () => q < Q.length ? this.talk(...Q[q++]) : null };
    for (let k = 0; s.length < n && k < n * 3; k++) { const x = mk[kinds[k % kinds.length]](); if (x && !(x.serbest && s.some(y => y.serbest && y.kind === x.kind && y.w0 === x.w0)) && !(x.en && x.type === 'speak' && s.some(y => y.type === 'speak' && y.en === x.en))) s.push(x); } return this.teach(s);
  },
};

/* ---------- Oynatıcı ---------- */
const TITLE = { intro: 'Yeni kelime', meet: 'Cümleyi tanı', pick: 'Doğru resme dokun', hear: 'Dinle ve doğru resme dokun', build: 'Cümleyi çevir', dictate: 'Duyduğunu sırayla diz', pairs: 'Eşleşen çiftlere dokun', speak: 'Tekrar et', spell: 'Harfleri sırayla diz', first: 'Hangi harfle başlıyor?', yesno: 'Resim ile kelime aynı mı?', chat: 'Ne cevap verirsin?', blank: 'Boşluğu doldur', name: 'Bu resmin İngilizcesi hangisi?', pop: 'Dinle, doğru balona dokun', move: 'Dinle ve yap!', oku: 'Oku ve doğru resme dokun', yeni: 'Cümleyi çevir', sen: 'Sen ne cevap verirsin?', dikte: 'Dinle, harfleri sırayla diz', cevap: 'Soruya cevap ver', ad: 'Kendi adını söyle', yas: 'Kendi yaşını söyle', tanis: 'Sözü tanı', duy: 'Dinle, anlamını bul', sec: 'Oku, ne diyeceğini bul', kendin: 'Oku, İngilizcesini söyle', kart: 'Konuşma kartları', ses: 'Aynı sesle başlayanı bul', fark: 'Farklı sesle başlayanı bul', resim: 'Resmi sen anlat', sev: 'Kendi cümleni kur', var: 'Kendi cümleni kur' };
/** Aynı türün özel hâlleri: başlığı ve ölçtüğü beceri ayrıdır */
const halOf = s => s.fark ? 'fark' : s.oku ? 'oku' : s.yeni ? 'yeni' : s.sen ? 'sen' : s.dikte ? 'dikte' : s.soru ? TITLE[s.kind] ? s.kind : 'cevap' : s.durum ? 'kendin' : '';
/** Sorunun Türkçe seslendirmesi (kaydı olmayan türde boş) */
const YAKIN = { oku: 'pick', yeni: 'build', sen: 'chat', cevap: 'chat', ad: 'chat', yas: 'chat', dikte: 'spell', sec: 'sira', kendin: 'sira' }; // yeni türler, aynı anlama gelen kayıtlı yönergeyi okur
const TALK = k => { if (/^(resim|sev|var)$/.test(k)) return ''; /* baloncuk zaten okur */ if (k === 'kart' && !Kulak.inebilir()) return ''; /* bu cihazda yalnız İngilizcesi sorulacak */ const t = k === 'pop' ? PLAY.catch : k === 'duy' ? 'dinle' : SAY[YAKIN[k] || k]; return Sound.has(t) ? t : ''; };
/** Anlamı bildiğini gösteren sorular. Başka bir günün ilk denemesi "hatırladı" sayılır */
const PROBE = new Set(['pick', 'name', 'pop']);

/** Yarım derste saklanan alanlar */
const KEEP = ['queue', 'i', 'done', 'total', 'one', 'tried', 'combo', 'best', 'right', 'wrong', 'said', 'mine', 'own', 'know', 'round', 'extra', 'redos', 'firmN', 'firmAt', 'p', 'back', 'halfDone', 'retryNote', 'tries', 'mute', 'kart'];
class Lesson {
  /** need: geçmek için ilk seferde doğru yüzdesi (bölüm sonu) · learn: öğrenilmeden dersin bitmeyeceği kelimeler (kalıp dersinde cümleler)
      onSave: bitiş ekranı açılmadan sonucu kaydeder · id: yarım kalırsa bugün kaldığı yerden sürer · half: o yarım ders · got: önceki denemede öğrendikleri · borc: konuşma borcu dersi, denenen her söz borçtan düşer · kart: ders konuşma kartlarıyla biter, kelimeler: kartlara önce girecek ders kelimeleri */
  constructor({ steps, title, unit, onEnd, onSave, reward = 15, noSpeak = false, need = 0, learn = [], id = '', half = null, can = '', got = [], borc = false, kart = false, kelimeler = [] }) {
    Object.assign(this, { title, unit, onEnd, onSave, reward, need, learn, id, can, borc, kart, kelimeler, kartli: kart }); this.one = { ok: 0, no: 0 }; this.tried = 0; this.weak = new Set(); this.know = Object.fromEntries(got.map(w => [w, { run: 1, need: 1 }])); this.round = this.extra = this.redos = this.firmN = this.firmAt = this.p = 0; this.back = { ok: 0, of: 0 }; this.canSpeak = Store.d.set.speak && !noSpeak && Mic.canRecord;
    // Konuşma sahnesindeki cümle tanıtımları tek başına alıştırma sayılmaz.
    this.speechOnly = steps.some(s => s.type === 'speak') && steps.every(s => ['speak', 'meet', 'tanis'].includes(s.type));
    this.speechCount = this.speechOnly ? steps.filter(s => s.type === 'speak').length : 0;
    this.queue = steps.filter(s => this.canSpeak ? !(kart && s.rest) /* söz turunun yerini kartlar alır */ : s.type !== 'speak' && s.type !== 'kart'); this.total = this.queue.length; this.i = 0; this.done = 0; this.combo = 0; this.best = 0; this.right = 0; this.wrong = 0; this.said = this.mine = this.own = 0; this.t0 = Store.clock(); this.halfDone = this.total < 9; this.retryNote = false; this.dead = false; this.words = new Set(); if (half) this.wake(half);
    this.el = h(`<section class="lesson"><header><button class="ghost" data-x aria-label="Dersten çık">${ICON.x}</button><div class="barwrap"><b class="streak"></b><div class="bar" role="progressbar" aria-label="Ders ilerlemesi" aria-valuemin="0" aria-valuemax="100"><i><u></u></i></div></div><div class="purse">${ICON.bamboo}<b>${Store.d.bamboo}</b></div></header><main></main><footer><div class="panel"><svg class="crest" viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true"><g>${[14, 58, 104, 148, 196, 240, 290, 334, 380].map((x, i) => `<path style="--i:${i}" d="M${x} 44 Q${x - 26} ${16 - (i % 3) * 7} ${x + (i % 2 ? 14 : -10)} ${2 + (i % 3) * 5} Q${x + 28} 20 ${x} 44Z"/>`).join('')}</g></svg><div class="msg" aria-live="polite"></div></div><button class="btn go" data-go disabled>KONTROL ET</button></footer></section>`);
    $('#app').append(this.el); document.body.classList.add('in-lesson'); if (this.canSpeak) Mic.warm(); this.main = $('main', this.el); this.el.addEventListener('pointerdown', () => this.idle()); this.go = $('[data-go]', this.el); this.panel = $('.panel', this.el);
    $('[data-x]', this.el).onclick = () => this.quit(); this.go.onclick = () => this.onGo && this.onGo();
    this.key = e => { if (e.key === 'Enter' && !this.go.disabled && !e.repeat && !$('.sheet') && document.activeElement?.tagName !== 'BUTTON') this.go.click(); }; addEventListener('keydown', this.key);
    this.turned = () => requestAnimationFrame(() => { const b = $('.step:last-child', this.main); if (b) refit(b); }); addEventListener('resize', this.turned); // tablet döndürülünce soru yeniden sığar
    this.el.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: calm.matches ? 0 : 380, easing: out }); this.next();
  }
  /** Yeni kelimesi olan derste çubuk %92'de bekler: son sözü kapanış turu söyler. Çubuk hiç geri gitmez */
  bar() { const y = this.firmN ? 92 + 7 * (this.i - this.firmAt) / this.firmN : this.done / this.total * (this.learn.length ? 92 : 100), q = this.s, k = q?.type === 'kart', p = this.p = Math.max(this.p, Math.min(100, k ? 88 + 12 * (q.R?.length || 0) / (q.Q?.length || 10) : this.kartli && this.canSpeak ? y * .88 : y)); $('.bar i', this.el).style.width = Math.max(4, p) + '%'; $('.bar', this.el).ariaValueNow = Math.round(p); this.el.classList.toggle('hot', this.combo >= 5); const s = $('.streak', this.el); s.textContent = this.combo >= 2 ? `SERİ ×${this.combo}` : ''; s.style.left = Math.max(8, Math.min(86, p)) + '%'; if (this.combo >= 2) s.animate([{ transform: 'translateX(-50%) scale(.4)' }, { transform: 'translateX(-50%) scale(1)' }], { duration: 380, easing: spring }); }
  setGo(text, on, kind = '') { this.go.textContent = text; this.go.disabled = !on; this.go.className = 'btn go ' + kind; this.go.hidden = false; }
  /** Yarım ders. Uygulama kapansa, telefon çalsa da çocuk bugün kaldığı sorudan sürdürür */
  keep() {
    this.tick(); if (!this.id || this.res) return; const o = { id: this.id, day: Store.day(), v: SURUM, off: !this.canSpeak, weak: [...this.weak], words: [...this.words] };
    for (const k of KEEP) o[k] = this[k]; Store.d.half = JSON.parse(JSON.stringify(o));
  }
  wake(o) { const x = JSON.parse(JSON.stringify(o)); for (const k of KEEP) if (k in x) this[k] = x[k]; this.weak = new Set(x.weak); this.words = new Set(x.words); this.helped = this.tries; if (x.off) this.canSpeak = false; }
  /** Çalışma süresi soru soru yazılır: yarıda çıkılan dersin emeği de sayılır, açık unutulan ekran en çok 4 dakika sayılır */
  tick() { Store.spend(this.t0, 240); this.t0 = Store.clock(); }
  /** Sorusuz ekran (tanıtım, hareket) geçildi */
  pass() { this.onGo = null; this.i++; this.done++; this.locked = true; this.bar(); this.keep(); Store.save(); this.next(); }
  async next() {
    if (this.dead) return; Tip.hide(); Sound.stop(); Mic.stop(true); this.el.classList.remove('res-ok', 'res-no', 'res-soft'); $$('.combo', this.el).forEach(x => x.remove()); // seri yazısı yeni soruyu örtmesin
    if (this.speechOnly && !this.canSpeak) return this.finish();
    if (!this.canSpeak) this.queue = this.queue.filter((s, k) => k < this.i || !/^(speak|kart)$/.test(s.type) || (this.mute && s.en && this.owe(s), this.total--, false));
    if (this.kart && this.canSpeak && !this.tuttu && this.i > this.queue.length - 8 && Kulak.inebilir()) { this.tuttu = true; Kulak.tut(); } // Türkçe kulak kartlara yetişsin, bütün ders bellekte durmasın
    if (this.i >= this.queue.length && !this.firm() && !this.kartlar()) return this.finish();
    if (!this.halfDone && this.done >= this.total / 2) { this.halfDone = true; await this.cheer(); if (this.dead) return; }
    const s = this.s = this.queue[this.i]; if ((s.again || s.back) && !this.retryNote) { this.retryNote = true; await this.cheer('Takıldıklarımıza bir daha bakalım', 'retry', 'think'); if (this.dead) return; }
    this.locked = false; this.tries = this.helped || 0; this.helped = 0; const hal = halOf(s), tip = hal || (s.type === 'pick' && s.audio ? 'hear' : s.recall ? 'recall' : s.type), hush = !TALK(tip); const box = h(`<div class="step t-${s.type}"><h2><button class="qsay" aria-label="Soruyu dinle"><span>${esc(hal ? TITLE[hal] : s.type === 'pick' && s.audio ? TITLE.hear : s.type === 'build' ? (s.dir === 'en' ? 'İngilizceye çevir' : 'Türkçeye çevir') : TITLE[s.type])}</span>${hush ? '' : ICON.say}</button></h2></div>`);
    const yonerge = () => Sound.say('panda', 'tr', TALK(tip), { rig: face(this, 'panda') }); $('.qsay', box).onclick = () => { if (TALK(tip)) yonerge(); else if (s.serbest) this.voice?.(); };
    if (s.again || s.back) box.prepend(h(`<div class="badge again">${ICON.retry} BİR DAHA</div>`)); else if (s.yeni) box.prepend(h(`<div class="badge new">${ICON.star} YENİ CÜMLE</div>`)); else if (s.review) box.prepend(h(`<div class="badge">${ICON.retry} HATIRLA</div>`)); else if (['intro', 'meet', 'tanis'].includes(s.type)) box.prepend(h(`<div class="badge new">${ICON.star} YENİ</div>`));
    this.setGo('KONTROL ET', false); this.onGo = null; this.rig = null; this.voice = null; this.answer = null; this.box = box; $('.yan', this.panel)?.remove(); Step[s.type](this, s, box);
    if (!s.rest) offerTranslation(this, s, box); // söz turu her söz için kendisi sorar
    const old = this.main.lastElementChild; [...this.main.children].forEach(c => c !== old && c.remove()); this.main.append(box); fitStep(box); const D = calm.matches || !old ? 0 : 330; if (old) { sfx('slide'); old.classList.add('leaving'); old.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateX(-105%)', opacity: .2 }], { duration: D, easing: 'cubic-bezier(.5,0,.3,1)' }).onfinish = () => old.remove(); if (!D) old.remove(); box.animate([{ transform: 'translateX(105%)' }, { transform: 'none' }], { duration: D, easing: 'cubic-bezier(.4,0,.1,1)' }); }
    await wait(D + 60); if (this.s !== s || this.dead) return; const seen = Store.d.tips[tip] || 0;
    if (seen < 2 && TALK(tip)) { Store.d.tips[tip] = seen + 1; await yonerge(); if (this.s !== s || this.locked) return; } if (s.type !== 'kart') this.voice && this.voice(); /* kartlar kendi dinler */ this.idle();
  }
  /** Çocuk uzun süre dokunmazsa dokunabileceği yerler kıpırdar, ikincide soru bir kez daha okunur. Doğru cevabı göstermez */
  idle() {
    clearTimeout(this.idleT); const s = this.s; let k = 0; const again = () => { this.idleT = setTimeout(go, 12000); }, go = () => {
      if (this.s !== s || this.locked || this.dead) return; if (document.hidden || $('.sheet') || Sound.talking || Mic.cur) return again();
      const B = this.go.hidden || this.go.disabled ? $$('.step:last-child :is(.card,.opt,.key:not(.used),.bank .tile,.pair:not(.used),.kop:not(.gone),.part.next,.mic)', this.main) : [this.go]; if (!calm.matches) B.forEach((b, i) => b.animate([{ rotate: '0deg' }, { rotate: '-2.5deg', scale: 1.05 }, { rotate: '2.5deg', scale: 1.05 }, { rotate: '0deg' }], { duration: 420, delay: i * 70, easing: 'ease-in-out' }));
      if (k === 1 && this.voice && !/^(intro|meet|tanis|move|name|pairs|kart)$/.test(s.type)) this.voice(); if (++k < 3) again();
    }; again();
  }
  /** Kelimenin anlamını bildiğinin kanıtı: yardımsız cevap. Harf, telaffuz ve iki şıklı sorunun doğrusu anlam kanıtı sayılmaz.
      Kalıp dersinde kanıt, cümlenin İngilizcesini yardımsız kurmak ya da resme bakıp kendisi söylemektir */
  proof(w, ok) { if (!this.learn.includes(w)) return; const k = this.know[w] ||= { run: 0, need: 1 }; k.run = ok ? k.run + 1 : 0; k.best = Math.max(k.best || 0, k.run); }
  shaky() { return this.learn.filter(w => !((this.know[w] || { run: 0 }).run >= (this.know[w]?.need || 1))); }
  /** Ders, yeni kelimeler öğrenilince biter. Son yardımsız cevabı doğru olmayan kelime kapanış turunda döner:
      derste bir kez bildiyse tek soruyla, hiç bilemediyse yeniden gösterilip iki ayrı soruyla.
      İlk cevapların yarısından çoğu yanlışsa çocuk rastgele dokunmuş olabilir: bütün yeni kelimeler baştan gösterilir ve sorulur. Kalıp dersinde aynı kural cümleler içindir. */
  firm() {
    if (!this.learn.length) return false; const n = this.one.ok + this.one.no;
    if (!this.round && n && this.one.ok / n < .5) this.learn.forEach(w => this.know[w] = { run: 0, need: 2 });
    const left = this.shaky(), full = left.filter(w => !this.know[w]?.best), ask = (w, type) => SOZ.has(w) ? { ...Make.soru(w, type === 'pick' ? 'duy' : 'sec'), again: true } : WORDS[w] ? { type, w, ...(type === 'pick' ? { audio: true } : {}), opts: shuffle([w, ...Make.others(w, 3, this.learn, type === 'name')]), again: true }
      : { ...Make.build(LINES.get(w)[0], 'en', [], { whole: true }), ...(type === 'pick' ? { type: 'dictate' } : {}), again: true }, show = w => { const q = LINES.get(w)?.[0]; return { ...(SOZ.has(w) ? { type: 'tanis', en: w } : q ? { type: 'meet', en: w, tr: q[1], img: q[2] } : { type: 'intro', w }), back: true }; }; // cümle: önce duyduğunu dizer, sonra Türkçesinden kurar
    const S = [...shuffle(full).flatMap(w => [show(w), ask(w, 'pick')]), ...shuffle(left).map(w => ask(w, 'name'))];
    if (!left.length || this.round > 4 || this.extra + S.length > 18) return false;
    left.forEach(w => this.know[w] = { run: 0, need: full.includes(w) ? 2 : 1 });
    this.round++; this.extra += S.length; this.firmAt = this.i; this.firmN = S.length; this.queue.push(...S); this.total += S.length; return true;
  }
  /** Dersin son adımı: konuşma kartları. Takıldıkları ve kapanış turu da bitince gelir */
  kartlar() { if (!this.kart || !this.canSpeak || !Kartlar.open(true)) return false; this.kart = false; this.queue.push({ type: 'kart' }); this.total++; return true; }
  /** Söylenmeden geçilen söz borca yazılır. Kendi cevabı ve söz turunun ekleri yazılmaz */
  owe(s) { if (!s.soru) Store.owe(s.en); }
  /** Yanlış yapılan soru ders sonunda kolay hâliyle bir kez daha gelir. Çok zorlanan çocukta ders uzayıp gitmesin diye en çok on soru */
  redo(s) { if (s.again || ++this.redos > 10) return this.done++; this.queue.push(Make.again(s)); }
  /** Seçilen cevabı bağla */
  ready(fn, auto) { this.answer = fn; if (auto) return this.check(); this.setGo('KONTROL ET', !!fn); this.onGo = () => this.check(); }
  check() { if (this.locked || !this.answer) return; this.result(this.answer()); }
  /** r: { ok, show, tr, say, soft } */
  async result(r) {
    if (this.dead || this.locked) return; if (!r.ok && r.coach && this.tries < 3) return this.coach(r); this.locked = true; Sound.stop(); const s = this.s, key = r.tur ? null : s.w || (s.type === 'speak' && WORDS[s.en] ? s.en : null), kindOf = SKILL(s), helped = this.tries > 0; $$('button', this.main).forEach(b => b.disabled = true); this.go.disabled = true;
    if (s.type === 'chat' && r.ok) (Store.d.dialogs ||= {})[partKey(s.d[0])] = true;
    if (!helped && !s.again && !s.ws) { const b = !s.hint && BEC(s); if (b && (!r.soft || r.miss) && !r.tur) Store.bec(b, r.ok); if (s.yeni) Store.yeni(s.en, r.ok); } if (s.type === 'speak' && !this.borc && !(r.tur && s.did.length) && (r.skip || (r.soft && !r.off && !r.noise && !r.miss))) this.owe(s);
    if (key) {
      this.words.add(key);
      if (s.type !== 'intro' && !r.soft && !helped) { this.mind(key, r.ok); Store.word(key, r.ok, kindOf, PROBE.has(s.type) && !s.again && !s.hint); if (['pick', 'name', 'blank'].includes(s.type) || r.own || (s.type === 'yesno' && !r.ok)) this.proof(key, r.ok); }
    }
    if (s.ws) s.ws.forEach(w => { const ok = !r.missed || !r.missed.has(w); if (!s.again && BEC(s)) Store.bec(BEC(s), ok); this.words.add(w); if (s.type === 'pop') this.mind(w, ok); s.soz ? Store.line(w, ok, 'anla') : Store.word(w, ok, kindOf, PROBE.has(s.type)); this.proof(w, ok); }); if (s.ans && !helped) usedWords(s.en).forEach(w => Store.skill(w, 'use', r.ok)); if (!key && !helped && (s.ans ? s.dir === 'en' : r.own || isSoz(s))) this.proof(s.en, r.ok);
    // "Hepsini eşledin" tamamlamayı kutlar. İlk denemede karışan çiftler doğru sayılmaz.
    const clean = r.ok && !r.missed?.size;
    if (s.type === 'pop') s.ws.forEach(w => this.tally(!r.missed.has(w), new Set([w]))); // her balon ayrı bir soru
    else if (!helped && !r.soft && s.type !== 'kart') this.tally(clean, r.missed); // kartların her biri kendi sayılır
    this.tried += r.tur ? r.lost || 0 : r.miss ? 1 : 0; // söyledi ama anlaşılamadı: yanlış sayılmaz, emek boşa da gitmez
    if (r.miss && !r.tur && WORDS[s.en]) Store.skill(s.en, 'say', false); if (isLine(s) && !helped && (!r.soft || r.miss)) Store.line(s.en, r.ok, r.miss ? 'say' : lineWhy(s)); // veli paneli için
    if (r.ok && (s.ans || isSoz(s)) && !helped) Store.d.met[partKey(s.en)] = (Store.d.met[partKey(s.en)] || 0) + 1; Tip.hide(); let head, kind; await wait(r.ok ? 60 : 0);
    if (r.soft) { kind = 'soft'; head = r.head || 'Olsun!'; this.done++; sfx('back'); }
    else if (r.ok && helped) { kind = 'ok'; head = TEACH.won; this.redo(s); sfx('correct', 1, .8); Haptic('ok'); r.say = null; r.won = 1; }
    else if (r.ok) { kind = 'ok'; this.done++; if (s.type === 'speak') { const n = r.n || 1; this.said += n; this.mine += r.tur && !s.did[0] ? 0 : 1; this.own += r.tur ? s.did.filter(x => x > 1).length : r.own && !s.soru ? 1 : 0; /* mine: bu dersin sözü, own: resme bakıp ipucusuz */ Store.today().say += n; Store.d.spoken += n; } head = r.head || pick(PRAISE); sfx('correct', 1 + Math.min(8, this.combo) * .012); Haptic('ok'); $$('.good', this.main).forEach((e, i) => { e.animate([{ transform: 'none' }, { transform: 'translateY(-14px) scale(1.06)' }, { transform: 'none' }], { duration: 460, delay: i * 55, easing: spring }); }); }
    else { kind = 'no'; head = pick(OOPS); sfx('wrong'); Haptic('bad'); this.main.lastElementChild.animate([0, -9, 8, -5, 3, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 330 }); this.redo(s); }
    this.i++; this.bar(); if (this.rig) this.rig.play(kind === 'ok' ? pick(['thumbs', 'happy', 'clap']) : kind === 'no' ? 'oops' : 'wave', kind === 'ok' ? 2.2 : 1.8);
    $('.msg', this.panel).innerHTML = `<div class="mhead">${kind === 'no' ? ICON.no : r.off ? ICON.mic : ICON.ok}<b>${esc(head)}</b></div>${kind === 'no' && r.show ? `<p><small>Doğrusu:</small> ${esc(r.show)}</p>` : ''}${r.tr && !(kind === 'no' && r.tr === r.show) ? `<p class="mtr">${esc(r.tr)}</p>` : ''}`; this.panel.dataset.k = kind; // panel inerken de rengi değişmez
    const seri = kind === 'ok' && !r.won && !s.again && s.type !== 'kart' && this.combo && this.combo % 5 === 0, kim = r.won || r.off || (seri && this.combo <= 10) ? 'panda' : r.say && !seri ? r.who || 'panda' : ''; if (kim && this.rig?.kind !== kim) mini(this.yan(), kim); // sonucu söyleyen sahnede yoksa panelde görünür
    this.el.classList.add('res-' + kind); this.setGo(kind === 'no' ? 'ANLADIM' : 'DEVAM ET', true, kind === 'no' ? 'coral' : kind === 'soft' ? 'sun' : ''); let t = performance.now(); this.onGo = () => { if (performance.now() - t < 260) return; this.onGo = null; this.next(); };
    const d = s.ws ? 0 : this.lift(s.type === 'ses' ? '.card' : '.good'); if (d && kim && !$('.yan', this.panel) && this.rig.el.getBoundingClientRect().top - d < this.main.getBoundingClientRect().top - 10) mini(this.yan(), kim); // doğru cevap panelin altında kalmasın; ekran kayınca sahnedeki karakter yukarıda kalırsa panelde konuşur
    if (kind === 'ok') { const y = this.panel.getBoundingClientRect().top; FX.leaves(Math.min(y + 30, innerHeight - 120)); }
    this.keep(); Store.save(); if (r.won) { await wait(300); if (this.locked && this.s === s) Sound.say('panda', 'tr', TEACH.won, { rig: face(this, 'panda') }); } else if (r.off) { await wait(300); if (this.locked && this.s === s) Sound.say('panda', 'tr', SAY.okay, { rig: face(this, 'panda') }); } else if (seri) { this.bigCombo(); await wait(900); if (this.locked && this.s === s && this.combo <= 10) return Sound.say('panda', 'tr', this.combo === 5 ? SAY.combo5 : SAY.combo10, { rig: face(this, 'panda') }); }
    else if (r.say) { await wait(kind === 'ok' ? 480 : 520); if (this.locked && this.s === s) { const w = r.who || 'panda'; Sound.say(w, 'en', r.say, { rig: face(this, w) }); } }
  }
  lift(sel, gap = 44) { const st = this.main.lastElementChild, g = $$(sel, st).pop(); if (!g) return 0; const d = g.getBoundingClientRect().bottom - (innerHeight - this.panel.offsetHeight - gap); if (d > 0) { st.classList.add('up'); st.style.transition = 'translate .35s cubic-bezier(.3,1.2,.4,1)'; st.style.translate = `0 ${-d}px`; } return Math.max(0, d); }
  yan() { return $('.yan', this.panel) || $('.msg', this.panel).appendChild(h('<i class="yan"></i>')); }
  /** Öğretmen Panda: yanlışın nedenini gösterir, aynı soruda basamak basamak yardım eder (1 ipucu · 2 göster · 3 birlikte) */
  coach(r) {
    this.locked = true; Sound.stop(); Tip.hide(); const s = this.s, key = s.w, k = SKILL(s), n = ++this.tries, c = r.coach(n);
    if (n === 1) { this.tally(false); if (!s.again && !s.hint && BEC(s)) Store.bec(BEC(s), false); if (s.yeni) Store.yeni(s.en, false); if (key) { this.words.add(key); this.mind(key, false); this.proof(key, false); Store.word(key, false, k, PROBE.has(s.type) && !s.again && !s.hint); } if (s.ans) { usedWords(s.en).forEach(w => Store.skill(w, 'use', false)); if (s.dir === 'en') this.proof(s.en, false); } if (isSoz(s)) this.proof(s.en, false); if (isLine(s)) Store.line(s.en, false, lineWhy(s, c.k)); }
    (key ? [key] : s.en && !isSoz(s) ? usedWords(s.en) : []).forEach(Store.help); this.bar(); this.keep(); Store.save(); $$('button', this.main).forEach(b => b.disabled = true); sfx('wrong', 1, .6); Haptic('bad');
    this.main.lastElementChild.animate([0, -7, 6, -3, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 300 }); this.rig && this.rig.play('think', 1.6);
    const m = $('.msg', this.panel); m.innerHTML = `<div class="coach"><div class="tp"></div><div>${c.html}</div></div>`; const R = mini($('.tp', m), 'panda'); R.play('point', 1.4);
    this.panel.dataset.k = 'soft'; this.el.classList.add('res-soft', 'coaching'); this.lift('.glow, .bad', 14); this.setGo(n > 2 ? 'BİRLİKTE YAPALIM' : 'TEKRAR DENE', true, 'sun'); const t = performance.now(), on = () => this.s === s && this.locked && this.tries === n && !this.dead;
    this.onGo = () => { if (performance.now() - t < 350) return; Sound.stop(); $('.yan', this.panel)?.remove(); this.locked = false; this.answer = null; this.el.classList.remove('res-soft', 'coaching'); const st = this.main.lastElementChild; st.style.translate = ''; st.classList.remove('up'); this.setGo('KONTROL ET', false); $$('button', this.main).forEach(b => b.disabled = b.classList.contains('gone')); c.retry(); this.rig && this.rig.play('idle'); if (n < 3) this.voice && this.voice(); };
    (async () => { await wait(420); for (const x of c.voice) { if (!on()) return; if (typeof x === 'function') await x(R, on); else { const w = x[0] === 'en' && SOZ.get(x[1])?.who || 'panda'; await Sound.say(w, x[0], x[1], { rig: w === 'panda' ? R : this.rig?.kind === w ? this.rig : mini(this.yan(), w) }); } await wait(110); } })();
  }
  /** Önceki bir günden kalan söz bugün ilk kez soruluyor: hatırladı mı? Sayı ders sonunda çocuğa gösterilir */
  mind(w, ok) { const s = this.s; if (!PROBE.has(s.type) || s.again || s.hint || !Store.old(w)) return; this.back.of++; if (ok) this.back.ok++; }
  /** İlk seferde doğru mu? Yeniden sorulanlar, yeni kelime ekranları ve geçilen konuşmalar sayılmaz */
  tally(ok, missed) {
    const s = this.s;
    if (['intro', 'meet', 'tanis', 'move'].includes(s.type)) return;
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
      const weak = missed?.size ? [...missed] : s.w ? [s.w] : isSoz(s) ? [] : usedWords(s.en || '');
      weak.forEach(w => WORDS[w] && this.weak.add(w));
    }
  }
  bigCombo() { sfx('combo', 1 + (this.combo / 5 - 1) * .06); Haptic('combo'); FX.bamboo(this.combo); const w = h(`<div class="combo" aria-hidden="true">${[...`SERİ ×${this.combo}`].map((c, i) => `<b style="--i:${i}">${c === ' ' ? '&nbsp;' : c}</b>`).join('')}</div>`); this.el.append(w); setTimeout(() => w.remove(), 1900); }
  async cheer(text = 'Yarısına geldin!', say = 'half', act = 'dance') {
    const c = h(`<div class="cheer"><h2>${esc(text)}</h2><div class="rig-xl"></div></div>`); this.main.replaceChildren(c); this.go.hidden = true; const r = new Rig($('.rig-xl', c), 'panda', Store.d.wear); r.play(act); sfx(act === 'dance' ? 'star' : 'pop'); if (act === 'dance') FX.burst(innerWidth / 2, innerHeight * .4, 26, { k: ['leaf', 'star'], c: ['#8be36d', '#ffc93d', '#2fd3a0'] });
    c.animate([{ opacity: 0, transform: 'scale(.7)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: spring }); await Promise.race([this.soyle(SAY[say], { rig: r }), wait(4200)]); await wait(500);
  }
  soyle(t, o) { return Sound.say('panda', 'tr', t, o); }
  /** X ya da telefonun geri tuşu. Bitiş ekranında sormaz: sonuç zaten kayıtlı */
  quit() {
    Sound.stop(); Mic.stop(true); if (this.res || this.dead || !this.i) return this.close();
    sheet(`<div class="rig-l" data-rig="oops"></div><h2>Gitmek mi istiyorsun?</h2><p>${this.id ? 'Kaldığın yer bugün saklı kalır. İstersen sonra buradan devam edersin.' : 'Şimdi çıkarsan bu alıştırmayı baştan başlatman gerekir.'}</p>`, [['DERSE DEVAM', 'go', () => { if (this.voice && !this.locked) this.voice(); }], ['Çık', 'link coral-t', () => this.close()]]);
  }
  close(res = this.res) { if (this.shut) return; this.shut = this.dead = true; clearTimeout(this.idleT); if (!this.res && this.i) { this.keep(); Store.save(); } Sound.stop(); Mic.stop(true); removeEventListener('keydown', this.key); removeEventListener('resize', this.turned); if (this.tuttu) Kulak.birak(); document.body.classList.remove('in-lesson'); this.onEnd && this.onEnd(res); const e = this.el; e.animate([{ transform: 'none' }, { transform: 'translateY(100%)' }], { duration: calm.matches ? 0 : 300, easing: 'ease-in' }).onfinish = () => e.remove(); }
  /** Sonuç, bitiş ekranı açılmadan kaydedilir: çocuk o ekranda telefonu kapatsa da dersi, kupası ve bambusu durur */
  async finish() {
    if (this.dead) return; this.tick();
    this.dead = true; this.go.hidden = true; this.p = 100; this.bar(); const D = Store.d, T = Store.today(); if (this.id && D.half?.id === this.id) delete D.half;
    const one = this.one.ok + this.one.no, tried = this.speechOnly ? this.tried : 0;
    if (!one && !tried) {
      // Ölçülecek cevap yok. Gerçek bir bitiş gibi ilerleme, seri ya da rozet üretme.
      const title = this.need ? 'Kupa seni bekliyor!' : 'Sonra yine deneyelim!';
      const note = this.speechOnly && !Store.d.set.speak
        ? 'Konuşma alıştırmaları kapalı. Bir büyüğünle veli panelinden açabilirsin.'
        : 'Bu kez puan vermedim. Hazır olduğunda tekrar deneyebilirsin.';
      this.id = ''; Store.save(); this.el.classList.add('ending');
      this.main.replaceChildren(h(`<div class="end"><div class="rig-xl"></div><h1>${title}</h1><p>${note}</p></div>`));
      new Rig($('.rig-xl', this.main), 'panda', Store.d.wear).play('wave', 2);
      this.setGo('GERİ DÖN', true);
      this.onGo = () => { this.onGo = null; this.close(); };
      return;
    }
    const acc = one ? Math.round(this.one.ok / one * 100) : 0, min = Math.ceil(one * this.need / 100), left = this.shaky(), open = !!left.length, soz = SOZ.has(left[0]) ? 'söz' : WORDS[left[0]] ? 'kelime' : 'cümle';
    const fail = this.one.ok < min, partial = this.speechOnly && one + tried < this.speechCount;
    // Deneyip anlaşılamayan çocuk, konuşmayı atlayandan az kazanmaz; yalnızca "hiç hata yapmadın" denmez.
    const perfect = !this.one.no && !fail && !open && !partial && !tried, flawless = perfect && !this.tried;
    const gain = fail || open ? 5 : this.reward + (perfect ? 5 : 0) + Math.min(10, Math.floor(this.best / 5) * 2), first = !T.l;
    T.l++; T.xp += gain; if (perfect) T.perfect++; D.xp += gain; D.bamboo += gain; if (first) { D.streak = D.lastDay === Store.day(-1) ? D.streak + 1 : 1; D.lastDay = Store.day(); }
    const res = this.res = { gain, acc, perfect, fail, open, ok: this.one.ok, of: one, min, weak: [...this.weak], got: this.learn.filter(w => !left.includes(w)) }; this.onSave && this.onSave(res); Store.save();
    // Yarıdan azını bildiyse yüzde yerine denediği soru sayısı görünür
    const s2 = tried ? ['DENEDİĞİN', ICON.star, one + tried, ''] : acc < 50 ? ['DENEDİĞİN', ICON.star, one, ''] : [this.tried ? 'ÖLÇÜLEN' : 'İLK DENEME', ICON.target, acc, '%'];
    this.el.classList.add('ending'); this.main.replaceChildren(h(`<div class="end"><div class="rig-xl"></div><h1>${open ? 'Az kaldı!' : fail ? 'Kupa seni bekliyor!' : flawless ? 'Mükemmel ders!' : tried ? 'İyi denemeydi!' : acc >= 80 ? 'Harika iş!' : 'Ders tamam!'}</h1><p>${open ? `${left.length === 1 ? `“${esc(left[0])}” ${soz === 'söz' ? 'sözü' : soz + 'si'}` : `${left.length} ${soz}`} biraz daha pekişsin. Sonra bu dersi bir daha oynayalım.` : fail ? 'Takıldığın kelimelere bakalım, sonra yine deneyelim.' : tried ? (this.said ? `${one + tried} sözden ${this.said} tanesini anladım.` : 'Sesini duydum. Söyledikçe daha kolay olacak.') : this.tried ? `${one} soruda ${this.one.ok} doğru. ${this.tried} sözü anlayamadım.` : partial ? `${this.speechCount} sorudan ${one} tanesini yanıtladın.` : flawless ? 'Hiç hata yapmadın.' : `${one} sorudan ${this.one.ok} tanesini ilk seferde bildin.`}</p><div class="stats"><div class="stat s1"><small>BAMBU</small><b>${ICON.bamboo}<span>0</span></b></div><div class="stat s2"><small>${s2[0]}</small><b>${s2[1]}<span>${s2[3]}0</span></b></div><div class="stat s3"${tried && !this.said ? ' hidden' : ''}><small>${this.said ? 'KONUŞMA' : 'EN UZUN SERİ'}</small><b>${this.said ? ICON.mic : ICON.star}<span>0</span></b></div></div></div>`));
    const r = new Rig($('.rig-xl', this.main), 'panda', D.wear); if (fail || open) { r.play('wave', 2.4); sfx('star'); } else { r.play('cheer', 4.6, 'clap'); sfx('fanfare'); Haptic('win'); FX.rain(); } const st = $$('.stat', this.main); st.forEach(x => x.style.opacity = 0); await wait(1000);
    for (const [k, n, o] of [[0, gain, {}], [1, s2[2], s2[3] ? { pre: '%' } : {}], ...(tried && !this.said ? [] : [[2, this.said || this.best, {}]])]) { st[k].style.opacity = 1; st[k].animate([{ transform: 'scale(.3)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: spring }); sfx('pop', 1 + k * .12); await countUp($('span', st[k]), n, { ms: 520, ...o }); sfx('stat', 1 + k * .122); Haptic('drop'); FX.burst(...center(st[k]), 9, { k: ['star'], v: 170, c: ['#ffc93d', '#fff'] }); await wait(130); }
    Sound.say('panda', 'tr', fail || open ? SAY.retry : flawless ? SAY.perfect : SAY.done, { rig: r }); this.setGo('BAMBULARI AL', true); this.onGo = async () => { this.onGo = null; this.go.disabled = true; await flyBamboo($('.s1', this.main), $('.purse', this.el), gain); await wait(250); if (this.learn.length && !open) await this.gotScreen(); if (first) await this.sunScreen(); this.close(res); };
  }
  /** Çocuk ne öğrendiğini görür: yeni kelimeler (kalıp dersinde cümleler) çıkartma olur, altında artık yapabildiği şey yazar. Eski kelimeler yeni diye sayılmaz */
  gotScreen() {
    return new Promise(ok => {
      const line = !WORDS[this.learn[0]], W = line ? this.learn : this.learn.filter(w => WORDS[w].lesson === this.id), pic = w => SOZ.has(w) ? SOZ.get(w).img : line ? LINES.get(w)[0][2] : WORDS[w].img, b = this.back, box = h(`<div class="end got"><h1><i class="yan"></i><span>${W.length} yeni ${SOZ.has(W[0]) ? 'söz' : line ? 'cümle' : 'kelime'} öğrendin!</span></h1><div class="gstick ${line ? 'cumle' : ''}${SOZ.has(W[0]) ? ' sozler' : ''}">${W.map(w => sticker(w, pic(w))).join('')}</div>${this.can ? `<p class="can">${ICON.star}<span>${this.mine > 1 || /anlayabiliyor$/.test(this.can) ? `Artık ${esc(this.can)}sun!` : 'Şimdi bunları bir büyüğüne söyle!'}</span></p>` : ''}${this.own > 1 ? `<p class="mem">${ICON.mic}<span>${SOZ.has(W[0]) ? 'Bakmadan' : 'Resme bakıp'} ${this.own} sözü kendin söyledin!</span></p>` : ''}${b.of > 2 ? `<p class="mem">${ICON.retry}<span>${b.ok * 2 >= b.of ? `Önceki günlerden ${b.of} kelime sordum, ${b.ok === b.of ? 'hepsini' : b.ok + ' tanesini'} hatırladın!` : `Önceki günlerden ${b.of} kelime sordum. Unuttuklarını sana yine soracağım.`}</span></p>` : ''}</div>`), K = $$('.stk', box);
      let on = true; const kim = w => line ? whoSays(w) : 'panda', yuz = $('.yan', box), oku = w => Sound.say(kim(w), 'en', w, { rig: mini(yuz, kim(w)) }); mini(yuz, kim(W[0])); this.main.replaceChildren(box); K.forEach(k => { k.onclick = () => { on = false; oku(k.dataset.w); k.animate([{ transform: 'scale(.88)' }, { transform: 'scale(1.08)' }, { transform: 'none' }], { duration: 320, easing: spring }); }; if (!calm.matches) k.style.opacity = 0; });
      this.setGo('DEVAM ET', true); this.onGo = () => { on = false; this.onGo = null; Sound.stop(); ok(); };
      (async () => { for (const [i, k] of K.entries()) { k.style.opacity = ''; if (!on) continue; if (!calm.matches) k.animate([{ transform: 'scale(1.9) rotate(-14deg)', opacity: 0 }, { transform: 'scale(.94)', opacity: 1, offset: .7 }, { transform: 'none' }], { duration: 360, easing: 'ease-out' }); sfx('stat', 1 + i * .06); Haptic('drop'); await wait(160); if (on) await Promise.race([oku(k.dataset.w), wait(line ? 3400 : 1700)]); await wait(120); } })();
    });
  }
  sunScreen() { return new Promise(ok => { const n = Store.d.streak, now = (new Date().getDay() + 6) % 7; this.main.replaceChildren(h(`<div class="end sunny"><div class="bigsun">${ICON.sun}</div><h1><span>${n}</span> gün üst üste!</h1><p>Her gün bir ders yap, güneşin hep parlasın.</p><div class="week">${['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'].map((d, i) => `<div class="${now - i >= 0 && now - i < n ? 'on' : ''} ${i === now ? 'now' : ''}"><small>${d}</small><i>${ICON.sun}</i></div>`).join('')}</div></div>`)); sfx('chest'); Haptic('chest'); FX.burst(innerWidth / 2, innerHeight * .32, 30, { k: ['star', 'dot'], c: ['#ffc93d', '#ff9d2e', '#ffe58a'] }); this.setGo('DEVAM ET', true, 'sun'); this.onGo = () => { this.onGo = null; ok(); }; }); }
}
/** Bambular keseye uçar */
async function flyBamboo(from, to, n) { const [x0, y0] = center(from), [x1, y1] = center(to), b = $('b', to), start = Store.d.bamboo - n, k = Math.min(10, n); for (let i = 0; i < k; i++) { const e = h(`<i class="fly">${ICON.bamboo}</i>`); document.body.append(e); const dx = (Math.random() - .5) * 120; e.animate([{ transform: `translate(${x0}px,${y0}px) scale(.4)` }, { transform: `translate(${x0 + dx}px,${y0 - 50 - Math.random() * 50}px) scale(1.25)`, offset: .3, easing: 'ease-in' }, { transform: `translate(${x1}px,${y1}px) scale(.6)` }], { duration: 640, delay: i * 55, easing: 'ease-out', fill: 'backwards' }).onfinish = () => { e.remove(); sfx('coin', 1.025 ** i, .8); Haptic('tick'); b.textContent = Math.round(start + n * (i + 1) / k); to.animate([{ transform: 'scale(1.22)' }, { transform: 'none' }], { duration: 160 }); }; } await wait(700 + k * 55); }

/* ---------- Alıştırma ekranları ---------- */
function speaker(L, box, who, inner, { big = false } = {}) { const e = h(`<div class="scene ${big ? 'big' : ''}"><div class="who"></div><div class="bubble">${inner}</div></div>`); box.append(e); L.rig = new Rig($('.who', e), who, who === 'panda' ? Store.d.wear : {}); if (who !== 'panda') mini(yer(L), 'panda'); else if (L.box) $('.yan', L.box)?.remove(); return e; }
/** Küçük yüz: sahnedekinin yerine geçmeden konuşan. Başlığın yanında, sonuç panelinde, hikâyede ve gösteride aynıdır */
function mini(slot, who) { if (!slot) return null; const r = slot.rig; if (r && r.kind === who) return r; if (r) r.destroy(); slot.rig = new Rig(slot, who, who === 'panda' ? Store.d.wear : {}); if (r && !calm.matches) slot.animate([{ scale: .7 }, { scale: 1.12, offset: .6 }, { scale: 1 }], { duration: 240, easing: 'ease-out' }); return slot.rig; }
function yer(L) { const H = L.box && $('h2', L.box); let e = H && $('.yan', H); if (!e) { e = h('<i class="yan"></i>'); H && H.append(e); } return e; }
/** Duyulan ses hep ekrandaki bir ağızdan çıkar ve sahnedeki karakter soru boyunca değişmez: başkasının sözünü küçük yüz söyler */
function face(L, who) { const r = L.rig, p = L.locked && $('.yan', L.panel); if (p) return mini(p, who); if (r && r.kind === who || !r && who === 'panda') return r; return mini(yer(L), who); }
/** Balon: hoparlör + sözcükler; ses ilerledikçe sözcükler belirir */
function talkBtn(L, scene, who, en, slow) { const words = $$('.txt span', scene), b = $('.spk', scene); let first = true; const f = s => { b && b.classList.add('on'); const len = words.map(w => w.textContent.trim().length + 1), tot = len.reduce((a, x) => a + x, 0); let acc = 0; const at = len.map(l => (acc += l) - l); if (first) words.forEach(w => w.classList.add('dim')); first = false; return Sound.say(who, 'en', en, { rig: face(L, who), slow: s ? 1 : 0, onTick: k => { words.forEach((w, i) => { if (at[i] / tot <= k * 1.05) w.classList.remove('dim'); }); if (k >= 1) { b && b.classList.remove('on'); words.forEach(w => w.classList.remove('dim')); } } }); }; if (b) b.onclick = () => f(0); const sl = $('.slow', scene); if (sl) sl.onclick = () => f(1); return () => f(slow); }
const spkHTML = (en, extra = '') => `<button class="spk" aria-label="Dinle">${ICON.say}</button><span class="txt">${hintWords(en, en, 'en')}</span>${extra}`;
const onlyAudio = `<button class="spk xl" aria-label="Dinle">${ICON.say}</button><button class="slow" aria-label="Yavaş dinle">${ICON.slow}</button>`;
const SKILL = s => s.oku ? 'oku' : s.dikte ? 'yaz' : ({ pick: s.audio ? 'hear' : 'see', name: 'see', pop: 'hear', yesno: 'see', first: 'spell', ses: 'spell', spell: 'spell', speak: 'say', blank: 'use', pairs: s.mode === 'audio' ? 'hear' : 'tr' }[s.type] || 'use');
/** Veli panelindeki beceri: ilk deneme hangisine yazılır? */
const BEC = s => s.oku || s.type === 'name' || s.type === 'blank' || (s.type === 'build' && s.dir === 'tr') ? 'o' : s.type === 'pick' || s.type === 'pop' || s.type === 'ses' || s.type === 'dictate' || s.type === 'duy' || (s.type === 'pairs' && s.mode === 'audio') ? 'd' : s.type === 'speak' ? 'k' : s.type === 'spell' || s.type === 'first' ? 'y' : s.type === 'build' || s.type === 'chat' || s.type === 'sec' ? 'c' : '';
/** Cümlede geçen, çocuğun tanıştığı kelimeler */
const usedWords = en => { const k = ` ${partKey(en)} `; return Object.keys(Store.d.w).filter(w => WORDS[w] && (k.includes(` ${w.toLowerCase()} `) || k.includes(` ${w.toLowerCase()}s `))); };
/** Bütün bir cümlenin sorulduğu adım mı, yanlışın nedeni ne? */
const isLine = s => !!s.en && !WORDS[s.en] && ['build', 'dictate', 'blank', 'speak', 'duy', 'sec'].includes(s.type), lineWhy = (s, k) => s.type === 'blank' ? 'blank' : s.type === 'duy' ? 'anla' : s.type === 'sec' ? 'durum' : s.dir === 'tr' ? 'tr' : k || 'order';
/** Günlük sözün seçmeli soruları */
const isSoz = s => s.type === 'duy' || s.type === 'sec';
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
const FIT = [['.scene .who', 72], ['.ask .bpic', 104], ['.pic .bpic', 88], ['.picsay', 84], ['.ynpic .art', 64], ['.card .art', 72]];
const refit = box => { FIT.forEach(([q]) => $$(q, box).forEach(e => e.style.width = '')); fitStep(box); };
function fitStep(box) {
  if (/t-(pairs|intro|pop|move|kart)\b/.test(box.className)) return; box.classList.remove('tight', 'sigdi'); box.classList.add('still'); // geçişler sürerken eski boy ölçülmesin
  const shrink = () => { for (const [q, min] of FIT) {
    const els = $$(q, box), least = innerHeight < 350 ? Math.max(44, min * .6) : min; // yan çevrilmiş küçük telefon
    for (let i = 0; els.length && i < 40; i++) {
      const over = overflow(box), w = els[0].offsetWidth;
      if (over <= 0) return;
      if (w <= least) break;
      els.forEach(e => { e.style.transition = 'none'; e.style.width = Math.max(least, w - Math.max(4, over / 2)) + 'px'; }); // geçiş açıkken eski genişlik okunur
    }
  } };
  shrink(); if (overflow(box) > 0) { box.classList.add('tight'); if (overflow(box) > 0) shrink(); }
  if (overflow(box) <= 0 && box.scrollHeight > box.clientHeight) box.classList.add('sigdi'); // sığan soru birkaç piksel kaymasın: kayan sayfada çocuğun dokunuşu kaydırma sanılıp boşa gider
  overflow(box); box.classList.remove('still');
}
// İlk tanışmada Türkçe açık. Bilinen sözde seçim yapmak çeviriyi açmaz.
function offerTranslation(L, s, box, step = s) {
  if (s.again || s.dikte || !['chat', 'first', 'spell', 'blank', 'speak'].includes(s.type)) return;
  if ((s.type === 'blank' && !s.img) || (s.recall && !WORDS[s.en])) return; // "___, Panda!": resim de yoksa üç söz de uyar, Türkçesi sorunun parçası. Resimden cümle söylemede de öyle
  const known = s.type === 'chat'
    ? Store.d.dialogs?.[partKey(s.d[0])]
    : s.soru ? Store.d.dialogs?.[partKey(s.soru)] : (s.w || WORDS[s.en]) ? Store.d.w[s.w || s.en]?.recallDay : Store.d.met[partKey(s.en)] > 1;
  if (!known) return;
  const texts = $$('.bubble small, .spellpic small, .chat small', box);
  if (!texts.length) return;
  const btn = h('<button class="tr-hint" type="button" aria-label="Türkçesini göster">Türkçesi</button>');
  texts[0].before(btn);
  texts.forEach(t => t.hidden = true);
  btn.onclick = () => {
    if (L.locked || step !== L.s) return;
    step.hint = true;
    btn.remove();
    texts.forEach(t => t.hidden = false);
    box.classList.add('with-tr');
    fitStep(box);
    if (s.w || WORDS[s.en]) Store.help(s.w || s.en);
  };
}
/** Durum yazısı, varsa resmiyle */
const durumHTML = z => `<span class="durum">${z.img ? art(z.img) : ''}<span>${esc(z.durum)}</span></span>`;
const Step = {
  intro(L, s, box) {
    const w = WORDS[s.w]; const c = h(`<div class="introwrap"><button class="introcard" aria-label="${esc(s.w)} — dinle">${art(w.img)}<b>${esc(s.w)}</b><small>${esc(w.tr)}</small><i class="spkmini">${ICON.say}</i></button><div class="who mini"></div></div>`); box.append(c); L.rig = new Rig($('.who', c), 'panda', Store.d.wear); const card = $('.introcard', c);
    const say = () => { card.classList.add('on'); card.animate([{ transform: 'none' }, { transform: 'scale(1.045)' }, { transform: 'none' }], { duration: 420, easing: spring }); return Sound.say('panda', 'en', s.w, { rig: L.rig }).then(() => card.classList.remove('on')); }; card.onclick = say;
    L.voice = async () => { sfx('star', 1, .5); await say(); heard(); await wait(500); if (L.s === s && !L.locked) say(); }; L.words.add(s.w); L.rig.play('point', 1.5); // sözü duymadan geçilmez
    L.setGo('DEVAM ET', false); const heard = () => { if (L.s === s && !L.locked && L.go.disabled) L.setGo('DEVAM ET', true); }; setTimeout(heard, 3400); L.onGo = () => { Store.d.w[s.w] ||= { b: 0, ok: 0, no: 0, t: Date.now(), firstDay: Store.day() }; sfx('correct', 1.1, .5); Haptic('drop'); L.pass(); };
  },
  meet(L, s, box) { // cümleyi öğretir: her parçaya dokun → sesi ve anlamı; renkler İngilizce ile Türkçeyi eşler
    const P = PARTS[partKey(s.en)], I = (s.img || '').split(':'), many = I[0] === 'x' ? s.img : I[0] === 'i' && I[3] ? `x:${I[3]}:${I[2]}` : '' /* “cats” parçasında da cümledeki kadar kedi: -s takısının anlamı görünür */, partPic = en => { const a = partArt(en); return a && many.split(':')[2] === a ? many : a; }, who = whoSays(s.en), K = Store.d.part, line = split(s.tr, s.en, 'tr'); const sc = speaker(L, box, who, `<button class="spk" aria-label="Dinle">${ICON.say}</button><span class="txt">${split(s.en, s.en, 'en').map(([w, i]) => `<span class="pc c${i}">${esc(w.join(' '))}</span>`).join(' ')}</span>${s.img ? `<span class="bpic">${art(s.img)}</span>` : ''}`);
    const g = h(`<div class="meet"><div class="parts">${P.map(([en], i) => `<button class="part c${i}">${partPic(en) ? art(partPic(en)) : ''}<b>${esc(en)}</b><small>?</small></button>`).join('')}</div><p class="mean">${line.map(([w, i]) => `<span class="c${i}">${esc(w.join(' '))}</span>`).join(' ')}</p></div>`); box.append(g);
    // 'I have' bilen çocuğa bir kez: "I've got" aynı şeydir
    const twin = async () => { Store.d.tips.got = 1; const e = h(`<p class="twin"><b>I have</b><i>=</i><b>I've got</b></p>`), still = () => L.s === s && !L.locked && !L.dead; g.append(e); e.animate([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: spring }); for (let q = 0; q < 6;) { await wait(100); q = Sound.talking ? 0 : q + 1; if (!still()) return; } for (const t of ['I have', "I've got"]) { await sayPart(t, { rig: face(L, 'panda') }); await wait(180); if (!still()) return; } Sound.say('panda', 'tr', TEACH.same, { rig: L.rig }); };
    const B = $$('.part', g); let left = P.length, say;
    const open = (b, i, quiet) => { if (b.classList.contains('open')) return; b.classList.add('open'); $('small', b).textContent = gloss(P[i]); $(`.mean`, g).querySelectorAll('.c' + i).forEach(x => x.classList.add('on')); if (!quiet) { $('small', b).animate([{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: spring }); K[partKey(P[i][0])] = (K[partKey(P[i][0])] || 0) + 1; } if (!--left) { L.setGo('DEVAM ET', true); L.onGo = done; if (/^I've got/.test(s.en) && !Store.d.tips.got) twin(); } point(); };
    const point = () => { B.forEach(b => b.classList.remove('next')); const n = B.find(b => !b.classList.contains('open')); n && n.classList.add('next'); };
    const done = () => { L.onGo = null; const k = partKey(s.en); Store.d.met[k] ||= 1; sfx('correct', 1.1, .5); Haptic('drop'); L.pass(); };
    L.setGo('DEVAM ET', false); B.forEach((b, i) => { b.onclick = () => { open(b, i); const n = say = {}; sayBoth(P[i], () => say === n && L.s === s && !L.locked, { rig: face(L, 'panda') }); }; if ((K[partKey(P[i][0])] || 0) > 2 && P.length > 1 && i < P.length - 1) open(b, i, true); }); point(); L.voice = talkBtn(L, sc, who, s.en); L.rig.play('point', 1.5);
  },
  /** Günlük söz, söylendiği durumla birlikte tanıtılır */
  tanis(L, s, box) {
    const z = SOZ.get(s.en), sc = speaker(L, box, z.who, spkHTML(z.en), { big: true }); box.append(h(`<div class="durumk"><p class="anlam">${esc(z.tr)}</p>${durumHTML(z)}</div>`));
    const say = talkBtn(L, sc, z.who, z.en), heard = () => { if (L.s === s && !L.locked && L.go.disabled) L.setGo('DEVAM ET', true); }; L.voice = async () => { sfx('star', 1, .5); await say(); heard(); await wait(700); if (L.s === s && !L.locked) say(); }; L.rig.play('wave', 1.5);
    L.setGo('DEVAM ET', false); setTimeout(heard, 4200); L.onGo = () => { Store.d.met[partKey(z.en)] ||= 1; sfx('correct', 1.1, .5); Haptic('drop'); L.pass(); };
  },
  duy(L, s, box) {
    const z = SOZ.get(s.en), O = s.opts.map(o => SOZ.get(o)), sc = speaker(L, box, z.who, onlyAudio), g = h(`<div class="opts chat">${O.map(o => `<button class="opt">${esc(o.tr)}</button>`).join('')}</div>`); box.append(g);
    single(L, $$('.opt', g), i => O[i], o => o === z, () => ({ show: `${z.en} = ${z.tr}`, tr: `${z.en} = ${z.tr}`, say: z.en, who: z.who }), (v, n) => n > 1 ? [`<b>“${esc(z.en)}” = ${esc(z.tr)}</b><p>Parlayana dokun.</p>`, shown(z.en)] : [`<b>“${esc(v.en)}” = ${esc(v.tr)}</b><p>Sözü bir daha dinle.</p>`, [['en', v.en], ['tr', PLAY.again]]]); L.voice = talkBtn(L, sc, z.who, z.en);
  },
  sec(L, s, box) {
    const z = SOZ.get(s.en), O = s.opts.map(o => SOZ.get(o)), sc = speaker(L, box, 'panda', durumHTML(z)), g = h(`<div class="opts chat">${O.map(o => `<button class="opt" lang="en">${esc(o.en)}</button>`).join('')}</div>`); box.append(g); L.voice = () => L.rig.play('think', 1.6);
    $$('.opt', g).forEach((e, i) => e.addEventListener('click', () => { if (!L.locked) Sound.say(O[i].who, 'en', O[i].en, { rig: face(L, O[i].who) }); })); $('h2', box).classList.add('yanli'); // sözü kim söylüyorsa küçük yüz odur; yeri baştan ayrılır
    single(L, $$('.opt', g), i => O[i], o => o === z, () => ({ show: `${z.en} = ${z.tr}`, tr: `${z.en} = ${z.tr}`, say: z.en, who: z.who }), (v, n) => n > 1 ? [`<b>“${esc(z.en)}” = ${esc(z.tr)}</b><p>Bu durumda böyle deriz. Parlayana dokun.</p>`, shown(z.en)] : [`<b>“${esc(v.en)}” = ${esc(v.tr)}</b><p>Durumu bir daha oku.</p>`, [['en', v.en], ['tr', SAY.again]]]);
  },
  pick(L, s, box) {
    const who = s.oku ? 'panda' : whoSays(s.w), sc = speaker(L, box, who, s.oku ? `<span class="txt" lang="en">${esc(s.soz || s.w)}</span>` : s.audio ? onlyAudio : `<button class="spk" aria-label="Dinle">${ICON.say}</button><span class="txt">${bubbleWords(s.w)}</span>`); const g = h(`<div class="cards">${s.opts.map((o, i) => `<button class="card" aria-label="${s.audio ? 'Resim ' + (i + 1) : esc(WORDS[o].tr)}">${art(WORDS[o].img)}</button>`).join('')}</div>`); box.append(g);
    single(L, $$('.card', g), i => s.opts[i], o => o === s.w, () => ({ show: `${s.w} = ${WORDS[s.w].tr}`, tr: s.soz ? s.sozTr : `${s.w} = ${WORDS[s.w].tr}`, say: s.soz || s.w, who: s.soz ? whoSays(s.soz) : who }), (v, n) => [`<b>Bu “${esc(v)}”, yani ${esc(WORDS[v].tr)}.</b><p>${n > 1 ? `Biz “${esc(s.w)}” arıyoruz: ${esc(WORDS[s.w].tr)}.` : s.oku ? 'Yazıyı bir daha oku.' : 'Kelimeyi bir daha dinle.'}</p>`, n > 1 ? shown(s.w) : [['en', v], ['tr', TEACH.other]]]); if (s.oku) L.voice = () => L.rig.play('point', 1.6); else L.voice = talkBtn(L, sc, who, s.w);
  },
  name(L, s, box) { // resimden söze
    const w = WORDS[s.w], who = 'panda', sc = speaker(L, box, who, `<span class="bpic">${art(w.img)}</span>`, { big: true }), g = h(`<div class="opts name">${s.opts.map(o => `<button class="opt" lang="en">${esc(o)}</button>`).join('')}</div>`); box.append(g); sc.classList.add('ask'); L.voice = () => L.rig.play('think', 1.6);
    $$('.opt', g).forEach((e, i) => e.addEventListener('click', () => { if (!L.locked) Sound.say(who, 'en', s.opts[i], { rig: L.rig }); }));
    single(L, $$('.opt', g), i => s.opts[i], o => o === s.w, () => ({ show: `${s.w} = ${w.tr}`, tr: `${s.w} = ${w.tr}`, say: s.w, who }), (v, n) => n > 1 ? [`<b>Bu “${esc(s.w)}”, yani ${esc(w.tr)}.</b><p>Parlayana dokun.</p>`, shown(s.w)] : [`<b>“${esc(v)}” = ${esc(WORDS[v].tr)}</b><p>Resme bir daha bak.</p>`, [['en', v], ['tr', TEACH.other]]]);
  },
  pop(L, s, box) { // balon turu: söz okunur, çocuk resmine dokunur. Süre yok, yanlış balon adını söyleyip uçar gider
    const missed = new Set(), sc = speaker(L, box, 'panda', onlyAudio), air = h('<div class="popair"></div>'), dots = h(`<div class="dots" aria-hidden="true">${s.ws.map(() => '<i></i>').join('')}</div>`); box.append(air, dots); L.go.hidden = true; let k = 0, busy = true, bad = 0;
    const live = () => L.s === s && !L.dead && !L.locked, say = slow => { const w = s.ws[k]; L.rig.play('listen', 1.6); return Sound.say('panda', 'en', w, { slow: slow ? 1 : 0, rig: L.rig }); };
    $('.spk', sc).onclick = () => !busy && say(); $('.slow', sc).onclick = () => !busy && say(1);
    const round = () => { bad = 0; $$('i', dots).forEach((d, i) => d.classList.toggle('now', i === k)); air.replaceChildren(...s.sets[k].map((o, i) => { const e = h(`<button class="kop" style="--i:${i}" data-w="${esc(o)}" aria-label="Balon ${i + 1}">${art(WORDS[o].img)}</button>`); e.onclick = () => tap(e, o); return e; })); };
    const tap = async (e, o) => {
      if (busy || !live() || e.classList.contains('gone')) return; const w = s.ws[k]; busy = true; e.append(h(`<b lang="en">${esc(o)}</b>`));
      if (o === w) {
        sfx('match', 1 + k * .05); sfx('star', 1, .7, .08); Haptic('match'); e.classList.remove('glow'); e.classList.add('tuttu'); $$('.kop', air).forEach(x => x !== e && x.classList.add('sol')); FX.burst(...center(e), 16, { k: ['star', 'dot'], c: ['#ffc93d', '#fff', '#2fd3a0'] }); $$('i', dots)[k].className = missed.has(w) ? 'meh' : 'on'; L.rig.play('happy', 1.2);
        await wait(240); if (!live()) return; await Promise.race([Sound.say('panda', 'en', w, { rig: L.rig }), wait(1500)]); await wait(260); if (!live()) return;
        if (++k < s.ws.length) { round(); await wait(calm.matches ? 60 : 420); if (!live()) return; busy = false; say(); return; }
        return L.result({ ok: true, head: missed.size ? 'Bütün balonlar tamam!' : 'Hepsini hatırladın!', missed });
      }
      missed.add(w); bad++; sfx('wrong', 1.15, .5); Haptic('bad'); e.classList.add('yanlis'); L.rig.play('think', 1.4); await wait(200); if (!live()) return; await Promise.race([Sound.say('panda', 'en', o, { rig: L.rig }), wait(1500)]); await wait(220); if (!live()) return;
      e.classList.add('gone', 'sol'); e.disabled = true; sfx('pop', .9, .6); if (bad > 1) $$('.kop', air).find(x => x.dataset.w === w).classList.add('glow'); busy = false; say();
    };
    round(); L.voice = () => { busy = false; say(); };
  },
  move(L, s, box) { // kalk ve yap: söz okunur, çocuk bedeniyle yapar, sonra resmi görünür. Puanı yoktur
    let k = 0, sc = null; const stage = h('<div class="moves"></div>'), soru = () => h('<div class="mvpic"><i>?</i></div>'); box.append(stage);
    speaker(L, stage, 'panda', '<span class="txt">Kalk bakalım!</span>', { big: true }); stage.append(soru()); L.rig.play('wave', 2.4); // yönerge okunurken ekran boş kalmasın
    const run = async () => {
      const [en, tr, img, act] = s.go[k], who = WORDS[en] ? 'panda' : whoSays(en), live = () => L.s === s && !L.dead && !L.locked && s.go[k][0] === en; stage.replaceChildren(); sc = speaker(L, stage, who, `<button class="spk" aria-label="Dinle">${ICON.say}</button><span class="txt">${bubbleWords(en)}</span>`, { big: true }); const pic = soru(); stage.append(pic);
      const say = talkBtn(L, sc, who, en); L.setGo('YAPTIM!', false); await Promise.race([say(), wait(2600)]); if (!live()) return; L.rig.play(act, 3); await wait(1300); if (!live()) return;
      pic.replaceChildren(h(`<div>${art(img)}<small>${esc(tr)}</small></div>`)); if (!calm.matches) pic.firstElementChild.animate([{ transform: 'scale(.6)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: spring }); sfx('pop');
      L.setGo('YAPTIM!', true, 'sun'); L.onGo = () => { L.onGo = null; sfx('star', 1 + k * .12); Haptic('match'); FX.burst(...center(pic), 14, { k: ['star', 'leaf'], c: ['#ffc93d', '#8be36d', '#fff'] }); Sound.stop(); if (++k < s.go.length) run(); else L.pass(); };
    };
    L.setGo('YAPTIM!', false); L.voice = run;
  },
  build(L, s, box) { tileStep(L, s, box, false); },
  dictate(L, s, box) { tileStep(L, s, box, true); },
  pairs(L, s, box) {
    const A = shuffle(s.ws), B = shuffle(s.ws), missed = new Set(); let sel = null, left = s.ws.length; const pic = s.mode !== 'audio' && s.ws.every(w => true);
    const g = h(`<div class="pairs">${A.map((a, i) => `<button class="pair p0 ${s.mode === 'audio' ? 'aud' : ''}" data-w="${esc(a)}" data-c="0">${s.mode === 'audio' ? ICON.say + '<i class="wv"></i>' : esc(s.soz ? mean(a) : WORDS[a].tr)}</button><button class="pair p1" data-w="${esc(B[i])}" data-c="1">${s.mode === 'audio' ? art(WORDS[B[i]].img) + `<span>${esc(B[i])}</span>` : esc(B[i])}</button>`).join('')}</div>`); if (s.soz) { const e = h('<div class="scene pyuz"><div class="who"></div></div>'), w = whoSays(A[0]); box.append(e); L.rig = mini($('.who', e), w); } box.append(g); L.go.hidden = true;
    $$('.pair', g).forEach(b => b.onclick = async () => {
      if (b.classList.contains('used') || L.locked) return; const w = b.dataset.w, c = b.dataset.c; if (c === '1' || s.mode === 'audio') Sound.say(s.soz ? whoSays(w) : 'panda', 'en', w, s.soz ? { rig: L.rig = mini($('.pyuz .who', box), whoSays(w)) } : {});
      if (!sel || sel.dataset.c === c) { sel && sel.classList.remove('sel'); if (sel === b) { sel = null; return; } sel = b; b.classList.add('sel'); return; }
      const a = sel; sel = null; a.classList.remove('sel');
      if (a.dataset.w === w) { left--; sfx('match', [1, 1.122, 1.26, 1.335, 1.5][s.ws.length - left - 1] || 1.5); Haptic('match'); [a, b].forEach(x => { x.classList.add('used', 'good'); x.animate([{ transform: 'none' }, { transform: 'translateY(-10px) scale(1.05)' }, { transform: 'none' }], { duration: 420, easing: spring }); }); FX.burst(...center(b), 7, { k: ['star'], v: 160, c: ['#2fd3a0', '#8be36d', '#ffc93d'] }); setTimeout(() => [a, b].forEach(x => x.classList.remove('good')), 700); if (!left) { await wait(420); L.result({ ok: true, head: missed.size ? 'Hepsini eşledin!' : 'Kusursuz eşleme!', missed }); } }
      else { missed.add(w); missed.add(a.dataset.w); sfx('wrong', 1.2, .7); Haptic('bad'); [a, b].forEach(x => { x.classList.add('bad'); x.animate([0, -6, 6, -4, 0].map(v => ({ transform: `translateX(${v}px)` })), { duration: 280 }); setTimeout(() => x.classList.remove('bad'), 420); }); }
    });
  },
  /** Konuşma kartları: dersin son adımı. Önce kaç kelime öğrendiği görünür, BAŞLA'dan sonra kartlar kendiliğinden akar. Yarıda kalırsa kaldığı karttan sürer */
  kart(L, s, box) {
    const live = () => L.s === s && !L.locked && !L.dead, soft = head => { L.canSpeak = false; L.result({ soft: true, skip: true, off: true, head }); }, g = Kartlar.giris(s.Q ? s.Q.length - s.R.length : Kartlar.kac()); g.append(h('<button class="link skip">ŞİMDİ KONUŞAMAM</button>')); box.append(g);
    L.rig = new Rig($('.rig-xl', g), 'panda', Store.d.wear); L.rig.play('wave', 3); $('.skip', g).onclick = () => soft('Tamam, kartları sonra yaparız.'); L.setGo('KULAKLARIM HAZIRLANIYOR…', false); if (!L.tuttu && Kulak.inebilir()) { L.tuttu = true; Kulak.tut(); }
    /** Tur sonu: gelen kartlar ekranda kalır, dokununca okunur */
    const bitir = d => {
      const n = d.say('ses'), iyi = d.say('iyi'), son = h('<div class="end kson"><div class="rig-xl"></div></div>'), T = d.liste(() => L.rig); box.classList.remove('oyna'); d.masa.replaceWith(son); L.rig = new Rig($('.rig-xl', son), 'panda', Store.d.wear); son.append(T); L.voice = null;
      L.result({ ok: iyi > 0, soft: !iyi, head: d.baslik(), tr: n ? `${n} sözü iyi duyamadım, ${n > 1 ? 'onlar' : 'o'} yanlış sayılmaz.` : `Şimdiye kadar ${Kartlar.bilinen().length} kelime öğrendin.` }); $$('button', T).forEach(b => b.disabled = false);
    };
    const kartta = d => { const x = d.R.at(-1); L.words.add(x.w); if (x.y === 'iyi' && x.yon === 'en') { L.said++; L.own++; if (L.learn.includes(x.w)) L.mine++; } L.bar(); L.keep(); };
    const basla = tr => {
      if (!live()) return; Sound.boot(); Sound.stop(); L.go.hidden = true; if (!s.Q) { s.Q = Kartlar.sec(!tr, L.kelimeler); s.R = []; } box.replaceChildren($('h2', box)); box.classList.add('oyna');
      const d = new Deste(box, s.Q, { R: s.R, kisa: true, canli: live, bitti: bitir, kartta, yok: t => soft(`${t} Kartları sonra yaparız.`) }); L.rig = d.r; L.voice = () => wait(60).then(() => d.dinle()); // çıkış sorusundan dönünce aynı kart yeniden dinlenir
    };
    /* Türkçe kulak yetişmezse çocuk bekletilmez, o ders bütün kartlar İngilizce sorulur */
    Promise.all([Ears.load(), L.tuttu ? Promise.race([Kulak.load(), wait(9000).then(() => false)]) : false]).then(([en, tr]) => {
      if (!live() || !g.isConnected) return; if (!en) return soft('Kulaklarım daha hazır değil. Kartları sonra yaparız.');
      if (!tr) $('.kyon .tr', g).hidden = true; L.setGo('BAŞLA', true); L.onGo = () => { L.onGo = null; basla(tr); };
    });
  },
  /** Söyletme. rest: söz turu. Aynı ekranda birkaç söz sırayla gelir; yalnızca resmi görünür, çocuk İngilizcesini kendisi söyler */
  speak(L, s, box) {
    const Q = [s, ...(s.rest || []).map(w => ({ en: w, tr: WORDS[w].tr, img: WORDS[w].img, recall: true }))], tur = Q.length > 1, dots = tur && h(`<div class="dots" aria-hidden="true">${'<i></i>'.repeat(Q.length)}</div>`), live = () => L.s === s && !L.locked && !L.dead; L.go.hidden = true; s.k ||= 0; s.did ||= []; // yarıda kalırsa kaldığı sözden sürer
    if (tur) { $('h2', box).after(dots); s.did.forEach((x, i) => $$('i', dots)[i].className = x ? 'on' : 'meh'); }
    const turn = () => {
      const x = Q[s.k], at = s.k, who = x.soru ? s.who : whoSays(x.en), acik = x.serbest ? Serbest.acik(x.kind, x.w0) : x.kind === 'ad' ? 'My name is …' : x.kind === 'yas' ? 'I am … years old.' : '', any = x.serbest ? Serbest.hepsi(x.kind, x.w0).map(a => a[0]) : x.any; $$('.scene,.micwrap', box).forEach(e => e.remove()); if (tur) $$('i', dots)[at].className = 'now';
      const sc = speaker(L, box, who, (x.durum ? durumHTML(x) : x.recall || (x.soru && x.img) ? `<span class="bpic">${art(x.img)}</span>` : '') + (x.serbest ? `<button class="spk" aria-label="Soruyu dinle">${ICON.say}</button><span class="txt">${esc(x.soru)}</span>` : x.soru ? spkHTML(x.soru, `<small>${esc(x.sorutr)}</small>`) : spkHTML(x.en, `<small>${esc(x.tr)}</small>`)), { big: true }); sc.classList.toggle('pic', !x.durum && !!(x.recall || (x.soru && x.img))); if (s.rest) offerTranslation(L, { ...x, type: 'speak', w: null }, box, s); if (!x.soru) $('.qsay span', box).textContent = x.durum ? TITLE.kendin : x.recall ? 'Resme bak, İngilizcesini söyle' : `${CAST[who].name} ne diyor? Tekrar et`; let tries = 0, dead = 0, busy = false, yarimdi = false;
      const m = h(`<div class="micwrap"><button class="mic" aria-label="Konuşmak için dokun">${ICON.mic}<span class="bars">${'<i></i>'.repeat(9)}</span></button><p class="michint" aria-live="polite">Dokun ve söyle</p><button class="link skip">ŞİMDİ KONUŞAMAM</button></div>`); box.append(m); const yol = x.soru ? h(`<div class="yol">${acik ? `<p class="kalip" lang="en">${esc(acik)}</p>` : ''}<button class="tr-hint" type="button">İpucu</button></div>`) : null; if (yol) m.prepend(yol); const mic = $('.mic', m), hint = $('.michint', m), words = x.soru ? [] : $$('.txt span', sc); let ipucu = false;
      /** İpucu: cevap örnekleri açılır, dokununca Panda okur. İpuculu cevap “kendisi söyledi” sayılmaz */
      const ac = () => { if (!yol || ipucu) return; ipucu = true; const A = x.serbest ? Serbest.ornek(x.kind, x.w0).slice(0, innerHeight < 640 ? 2 : 4) /* kısa ekranda mikrofon altta kalmasın */ : x.kind ? [x.kind === 'gun' ? x.any[0] : x.en] : x.any.slice(0, 4); $('.tr-hint', yol).remove(); if (x.serbest) $('.kalip', yol)?.remove(); yol.append(h(`<div class="ornek">${A.map(a => `<button type="button" class="orn" lang="en">${ICON.say}<span>${esc(a)}</span></button>`).join('')}</div>`)); $$('.orn', yol).forEach((b, i) => b.onclick = () => { if (!busy && live()) Sound.say('panda', 'en', A[i], { rig: face(L, 'panda') }); }); fitStep(box); };
      if (yol) $('.tr-hint', yol).onclick = () => { if (!busy && live()) ac(); };
      const talk = x.serbest ? $('.spk', sc).onclick = () => { if (!busy && live()) return Sound.say('panda', 'tr', x.soru, { rig: face(L, 'panda') }); } : talkBtn(L, sc, who, x.soru || x.en), gone = () => !live() || s.k !== at; L.voice = talk;
      /** Söz bitti: tek sözse sonuç, söz turuysa sıradaki resim. Turda olmayan söz ceza değildir, örneği dinletilir ve geçilir */
      const end = async r => {
        if (x.serbest) { if (!r.off && !r.noise) Serbest.yaz(x.kind, r.ok && r.own ? r.which : ''); return L.result(r); } if (r.own) Store.said(x.en); if (r.ok || r.miss || (L.borc && !r.off)) Store.paid(x.en); if (!tur) return L.result(r); const d = $$('i', dots)[at]; busy = true; mic.disabled = true; L.words.add(x.en); s.did[at] = r.ok ? r.own ? 2 : 1 : 0; s.row = r.ok ? 0 : (s.row || 0) + 1; d.className = r.ok ? 'on' : 'meh';
        if (r.ok) { at && x.en !== s.far ? Store.skill(x.en, 'say', true) : Store.word(x.en, true, 'say'); /* sırası gelmemiş sözün tekrar günü değişmez */ if (r.own) L.proof(x.en, true); sfx('match', 1 + at * .06); sfx('star', 1, .7, .08); Haptic('match'); FX.burst(...center($('.bubble', sc)), 16, { k: ['star', 'dot'], c: ['#ffc93d', '#fff', '#2fd3a0'] }); L.rig.play('happy', 1.4); hint.textContent = r.head; }
        else { sc.classList.remove('mask'); hint.textContent = r.miss ? 'Olsun, bunu yine söyleriz' : r.head; if (r.miss) { Store.skill(x.en, 'say', false); s.lost = (s.lost || 0) + 1; } }
        if (r.off || r.noise || s.row > 1 || at + 1 >= Q.length) return last(r); // gürültüde ya da üst üste iki söz anlaşılmayınca tur uzatılmaz
        await wait(220); if (gone()) return; await Promise.race([Sound.say(who, 'en', x.en), wait(1700)]); await wait(260); if (gone()) return; s.k++; L.keep(); Store.save(); turn(); sfx('pop'); refit(box); L.idle();
      };
      const last = r => { const n = s.did.filter(Boolean).length; L.result(n ? { ok: true, tur, n, lost: s.lost, head: n < Q.length ? `${n} söz söyledin!` : s.did.every(x => x > 1) ? 'Hepsini kendin söyledin!' : 'Hepsini söyledin!' } : { soft: true, tur, skip: r.skip, lost: s.lost, miss: !!s.lost, head: r.off || r.noise ? r.head : 'İyi denemeydi! Sonra yine deneriz.' }); };
      if (x.recall) { const b = $('.spk', sc); sc.classList.add('mask'); L.voice = () => sfx('pop'); b.setAttribute('aria-label', 'İpucu: dinle'); b.onclick = () => { sc.classList.remove('mask'); L.voice = talk; b.onclick = talk; talk(); }; } // ipucu: hoparlöre dokununca kelime açılır
      $('.skip', m).onclick = () => { Mic.stop(true); L.canSpeak = false; L.mute = true; busy = true; const r = { soft: true, skip: true, off: true, head: 'Tamam, bu derste konuşma sormayacağım.' }; tur ? last(r) : L.result(r); };
      const again = h(`<button class="hearme" hidden>${ICON.say} Kendini dinle</button>`); hint.after(again); again.onclick = async () => { if (busy) return; busy = true; again.classList.add('on'); await Mic.replay(); again.classList.remove('on'); busy = false; if (!gone()) L.voice(); };
      const idle = t => { mic.classList.remove('on', 'live', 'wait'); hint.textContent = t; busy = false; const was = again.hidden; again.hidden = !Mic.last; if (was && Mic.last) refit(box); L.rig && L.rig.play('idle'); }; Mic.last = null;
      const bars = $$('.bars i', mic), level = v => bars.forEach((b, i) => b.style.transform = `scaleY(${.15 + v * (.5 + .5 * Math.abs(Math.sin(i * 1.7 + performance.now() / 90)))})`);
      const stage = x => { mic.classList.toggle('wait', x !== 'listen'); mic.classList.toggle('live', x === 'listen'); hint.textContent = { prepare: 'Kulaklarımı hazırlıyorum, birazcık bekle…', listen: 'Seni dinliyorum…', think: 'Hmm, bir bakayım…' }[x]; if (x === 'think') { sfx('micoff'); L.rig.play('think'); } if (x === 'prepare') L.rig.play('think'); };
      const noisy = () => Mic.info?.floor > .003 && Mic.info.top < Mic.info.floor * 20; // söz gürültüden az yüksekse duyulmaması çocuğun yanlışı sayılmaz
      const soft = (head, off, miss, noise) => { if (off) L.canSpeak = false; mic.classList.remove('on', 'live', 'wait'); end({ soft: true, off, noise, head, tr: x.tr, miss }); }, most = tur ? 2 : 3;
      mic.onclick = async () => {
        if (L.locked) return; if (busy) return Mic.stop(); busy = true; const no = Mic.n; again.hidden = true; Sound.stop(); await wait(30); mic.classList.add('on'); hint.textContent = 'Seni dinliyorum…'; L.rig.play('listen'); await wait(170); if (gone()) return; if (Mic.n !== no) return idle('Dokun ve söyle');
        const paint = all => { if (x.soru) return; const ok = heardWords(all, x.en); words.forEach((w, i) => w.classList.toggle('heard', ok[i])); }, r = await Mic.hear(x.soru ? { any, ad: x.kind === 'ad', serbest: x.serbest ? yarimdi ? 2 : 1 : 0 } : x.en, { onLevel: level, onStage: stage }); if (gone()) return;
        if (r.stopped && !r.heard.length) return idle('Dokun ve söyle');
        if (r.again) return idle('Kulaklarım hazır! Dokun ve söyle');
        if (r.error === 'not-allowed') return soft('Mikrofon kapalı. İzin verince konuşabiliriz.', true);
        if (r.error === 'wait') return soft('Kulaklarım daha hazır değil. Şimdilik geçelim, sonra yine konuşuruz.', true);
        if (r.error === 'none') return ++dead > 1 || !Mic.canRecord ? soft('Mikrofon açılamadı. Şimdilik geçelim.', true) : idle('Mikrofon açılamadı. Bir daha dokun'); // başka uygulama o an kullanıyor olabilir
        if (r.silent) return ++dead > 2 ? soft('Mikrofondan ses gelmiyor. Şimdilik geçelim.', true) : idle('Mikrofondan ses gelmedi. Bir daha dokun');
        if (x.soru && r.ok) { mic.classList.remove('on', 'live', 'wait'); hint.textContent = ''; $('.bubble', sc).classList.add('good'); if (x.serbest) return end({ ok: true, own: !ipucu, which: r.which, head: ipucu ? 'Güzel söyledin!' : 'Kendi cümleni kurdun!', tr: `${r.which} = ${Serbest.tr(x.kind, x.w0, r.which)}`.replace(/ = $/, '') }); return end({ ok: true, own: !ipucu, head: x.kind === 'ad' ? 'Memnun oldum!' : 'Güzel cevap!', tr: x.kind === 'ad' ? '“My name is …” = Benim adım …' : `${r.which} = ${mean(r.which)}`.replace(/ = $/, '') }); }
        if (!x.soru && (r.ok || isMatch(r.heard, x.en))) { const own = !!x.recall && sc.classList.contains('mask'); sc.classList.remove('mask'); words.forEach(w => { w.classList.add('heard'); w.classList.remove('miss'); }); mic.classList.remove('on', 'live', 'wait'); hint.textContent = ''; $('.bubble', sc).classList.add('good'); return end({ ok: true, own, head: tries ? 'İşte bu! Şimdi oldu!' : 'Çok güzel söyledin!', tr: x.tr }); }
        if (!r.heard.length && !Mic.last) { if (++tries > most) return soft('Olsun, sonra yine deneriz.'); return idle(noisy() ? 'Etraf gürültülü. Telefona yaklaş, bir daha söyle' : 'Duyamadım. Biraz daha yüksek söyle'); }
        yarimdi ||= !!r.half; paint(r.heard); if (++tries >= most) return noisy() ? soft('Etraf gürültülü, seni iyi duyamadım. Sonra yine deneriz.', false, false, true) : soft('İyi denemeydi! Sonra yine deneriz.', false, true);
        if (x.soru) { ac(); Haptic('drop'); idle(x.serbest ? r.half ? 'Sözü bildin! Şimdi tam cümle kur' : 'Örneklere bak, sen de böyle söyle' : r.half ? 'Çok iyi! Sonuna kendi adını da ekle' : x.kind === 'ad' ? 'Önce “My name is” de, sonra adını söyle' : 'Örneklere bak, sana uyanı söyle'); await wait(200); if (!gone() && !busy) Sound.say('panda', 'en', $('.orn span', yol).textContent, { rig: face(L, 'panda') }); return; }
        sc.classList.remove('mask'); L.voice = talk; Haptic('drop'); idle(mixedUp(r.heard, x.en) ? 'Kelimeler tamam, sıraları karışmış. Bir daha dinle' : words.some(w => w.classList.contains('heard')) && words.some(w => !w.classList.contains('heard')) ? 'Az kaldı! Solgun kelimeye dikkat et' : noisy() ? 'Etraf gürültülü. Telefona yaklaş, bir daha söyle' : 'Bir daha dinle ve söyle'); words.forEach(w => w.classList.toggle('miss', !w.classList.contains('heard'))); await wait(200); if (!gone() && !busy) talkBtn(L, sc, who, x.en, true)();
      };
    };
    turn();
  },
  spell(L, s, box) {
    const w = WORDS[s.w], T = [...s.w] /* gün adı büyük harfle yazılır: Monday */, extra = shuffle([...'abdeghilmnoprstu'].filter(c => !s.w.toLowerCase().includes(c))).slice(0, s.dikte ? Math.max(4, 9 - T.length) : 2), keys = shuffle([...T, ...extra]), slots = []; let guide = false;
    // Önce bak, sonra sen yaz: kelime açık gelir, ilk harfe dokununca kapanır; cevap yazarken ekranda durmaz.
    // Uzun kelimede ve ilk iki yazışta böyledir, yeniden bakmak da serbesttir. Sonra kapalı gelir, bakmak yardım sayılır
    const free = !s.dikte && (T.length > 6 || s.again || (Store.d.w[s.w]?.s?.spell?.[0] || 0) < 2), say = () => Sound.say('panda', 'en', s.w); let seen = false;
    box.append(h(`<div class="spellpic ${s.dikte ? 'dikte' : ''}"><button class="picsay" aria-label="Dinle">${s.dikte ? ICON.say : `${art(w.img)}<i class="spkmini">${ICON.say}</i>`}</button><button class="peek" type="button"></button><small${s.dikte ? ' hidden' : ''}>${esc(w.tr)}</small></div>`)); $('.picsay', box).onclick = say;
    const pk = $('.peek', box), look = on => { seen = on; pk.classList.toggle('open', on); pk.innerHTML = on ? `<b class="model" lang="en">${esc(T.join(''))}</b><i>İyi bak, yazmaya başlayınca kapanır</i>` : 'Kelimeyi göster'; }; look(free);
    pk.onclick = () => { if (L.locked || seen) return; if (!free) { s.hint = true; Store.help(s.w); } look(true); say(); };
    L.voice = async () => { const D = Store.d.tips; if (seen && (D.look || 0) < 2) { D.look = (D.look || 0) + 1; await Sound.say('panda', 'tr', TEACH.look); if (L.s !== s || L.locked) return; } say(); };
    const e = h(`<div class="spell"><div class="slots" style="--n:${T.length}">${T.map(() => '<button class="slot" aria-label="Boş harf"></button>').join('')}</div><div class="keys">${keys.map(k => `<button class="key">${k}</button>`).join('')}</div></div>`); box.append(e); const S = $$('.slot', e), K = $$('.key', e);
    const upd = () => { S.forEach((x, i) => { x.textContent = slots[i] == null ? '' : keys[slots[i]]; x.classList.toggle('full', slots[i] != null); x.classList.toggle('cur', i === slots.length); }); K.forEach((k, i) => k.classList.toggle('used', slots.includes(i))); if (slots.length === T.length) L.ready(() => { const ok = slots.map(i => keys[i]).join('') === T.join(''); S.forEach((x, i) => x.classList.add(x.textContent === T[i] ? 'good' : 'bad')); if (!ok) return { ok, coach: n => { let keep = 0; while (S[keep].textContent === T[keep]) keep++; return { html: n === 1 ? `<b>${keep ? 'Yeşil harfler yerinde.' : 'İlk harfi bir daha dinle.'}</b><p>Gerisini bir daha dene.</p>` : `<b class="bigw">${esc(s.w)}</b><p>${n > 2 ? 'Şimdi birlikte yazalım, parlayan harfe dokun.' : 'İyi bak, aklında tut, sonra sen yaz.'}</p>`,
      voice: [['tr', n === 1 ? (keep ? TEACH.letters : TEACH.sound) : n === 2 ? TEACH.look : TEACH.together], ['en', s.w]], retry() { S.forEach(x => x.classList.remove('good', 'bad')); slots.length = n > 1 ? 0 : keep; guide = n > 2; upd(); } }; } }; return { ok, show: s.w, tr: `${s.w} = ${w.tr}`, say: s.w }; }); else L.ready(null); K.forEach((k, i) => k.classList.toggle('glow', guide && slots.length < T.length && !slots.includes(i) && keys[i] === T[slots.length])); };
    K.forEach((k, i) => k.onclick = () => { if (L.locked || slots.includes(i) || slots.length >= T.length || (guide && keys[i] !== T[slots.length])) return; if (seen) look(false); slots.push(i); flip(k, S[slots.length - 1], upd); }); S.forEach((x, i) => x.onclick = () => { if (L.locked || guide || slots[i] == null) return; slots.splice(i, 1); upd(); }); upd(); L.words.add(s.w);
  },
  first(L, s, box) {
    const w = WORDS[s.w], a = s.w[0], C = 'bdfghklmnprst', near = { b: 'dp', c: 'tb', d: 'bt', g: 'db', p: 'bt', t: 'dp', s: 'tf', m: 'n', n: 'm', r: 'l', l: 'r', f: 't' }[a.toLowerCase()] || '', o = [...new Set([...near, ...shuffle([...C])])].filter(x => x !== a.toLowerCase() && !(NEAR_LETTER[a.toLowerCase()] || '').includes(x)).slice(0, 2), up = a !== a.toLowerCase(), opts = shuffle([a, ...o.map(x => up ? x.toUpperCase() : x)]);
    box.append(h(`<div class="spellpic"><button class="picsay" aria-label="Dinle">${art(w.img)}<i class="spkmini">${ICON.say}</i></button><div class="gapword"><b class="gap">?</b>${esc(s.w.slice(1))}</div><small>${esc(w.tr)}</small></div>`)); const say = () => Sound.say('panda', 'en', s.w); $('.picsay', box).onclick = say; L.voice = say; const g = h(`<div class="letters">${opts.map(x => `<button class="key big">${x}</button>`).join('')}</div>`); box.append(g);
    const gap = $('.gap', box); $$('.key', g).forEach((k, i) => k.addEventListener('click', () => { if (!L.locked) { gap.textContent = opts[i]; gap.classList.add('full'); gap.animate([{ transform: 'scale(1.5)' }, { transform: 'none' }], { duration: 300, easing: spring }); } })); single(L, $$('.key', g), i => opts[i], x => x === a, (v, ok) => (gap.textContent = a, { show: s.w, tr: `${s.w} = ${w.tr}`, say: s.w }), (v, n) => n > 1 ? [`<b class="bigw">${esc(s.w)}</b><p>“${esc(a)}” ile başlıyor. Parlayan harfe dokun.</p>`, shown(s.w)] : [`<b>“${esc(v)}” değil.</b><p>Kelimenin başındaki sesi dinle.</p>`, [['tr', TEACH.sound]]], () => { gap.textContent = '?'; gap.classList.remove('full'); });
  },
  /** Baş ses: karta dokununca sözü okunur, çocuk başındaki sesi dinleyerek karar verir. Yazı ve sesi yazan harf cevaptan sonra görünür */
  ses(L, s, box) {
    const harfli = w => { const n = sesHarf(w).length; return `<b class="bas">${esc(w.slice(0, n))}</b>${esc(w.slice(n))}`; }, live = () => L.s === s && !L.locked && !L.dead, say = w => Sound.say('panda', 'en', w, { rig: L.rig }); let tur = 0;
    const sc = speaker(L, box, 'panda', s.fark ? `<button class="spk" aria-label="Hepsini dinle">${ICON.say}</button><span class="txt">Biri farklı!</span>` : `<span class="bpic">${art(WORDS[s.bas].img)}</span><button class="spk" aria-label="Dinle">${ICON.say}</button><span class="txt" lang="en"><span>${harfli(s.bas)}</span></span>`), g = h(`<div class="cards seskart">${s.opts.map((o, i) => `<button class="card" aria-label="Resim ${i + 1}">${art(WORDS[o].img)}<small lang="en">${harfli(o)}</small></button>`).join('')}</div>`), C = $$('.card', g); box.append(g);
    const ac = o => C[s.opts.indexOf(o)].classList.add('acik'), sirayla = async () => { const n = ++tur; for (const [i, o] of s.opts.entries()) { if (n !== tur || !live()) return; if (C[i].classList.contains('gone')) continue; C[i].classList.add('calan'); await Promise.race([say(o), wait(2200)]); C[i].classList.remove('calan'); await wait(160); } };
    const cal = s.fark ? sirayla : () => { tur++; return say(s.bas); }; $('.spk', sc).onclick = () => live() && cal(); L.voice = cal;
    C.forEach((c, i) => c.addEventListener('click', () => { if (!live() || c.classList.contains('gone')) return; tur++; C.forEach(x => x.classList.remove('calan')); say(s.opts[i]); }));
    const oteki = s.opts.find(o => o !== s.dogru), neden = s.fark ? `“${s.dogru}” farklı, ötekiler aynı sesle başlar.` : `“${s.bas}” ve “${s.dogru}” aynı sesle başlar.`;
    single(L, C, i => s.opts[i], o => o === s.dogru, () => { tur++; s.opts.forEach(ac); return { show: s.dogru, tr: neden, say: s.dogru }; }, (v, n) => { tur++; ac(v); if (n > 1) s.opts.forEach(ac); const K = s.fark ? oteki === v ? s.opts.find(o => o !== s.dogru && o !== v) : oteki : s.bas; return n > 1 ? [`<b>${esc(neden)}</b><p>Parlayana dokun.</p>`, [['en', s.fark ? s.dogru : s.bas], ['tr', TEACH.glow]]] : [`<b>${s.fark ? `“${esc(v)}” ile “${esc(K)}” aynı sesle başlar.` : `“${esc(v)}” ile “${esc(K)}” aynı sesle başlamıyor.`}</b><p>Resimlere dokun, başlarını dinle.</p>`, [['en', v], ['en', K], ['tr', TEACH.bas]]]; });
  },
  yesno(L, s, box) {
    const who = whoSays(s.w), sc = speaker(L, box, who, spkHTML(s.w)); box.append(h(`<div class="ynpic">${art(WORDS[s.show].img)}</div>`)); const g = h(`<div class="yn"><button class="opt yes" aria-label="Evet, aynı">${ICON.ok}<span>EVET</span></button><button class="opt no" aria-label="Hayır, farklı">${ICON.no}<span>HAYIR</span></button></div>`); box.append(g);
    single(L, $$('.opt', g), i => !i, v => v === s.yes, () => ({ show: s.yes ? `Evet, bu “${s.w}”.` : `Hayır, bu “${s.show}”.`, tr: `${s.show} = ${WORDS[s.show].tr}`, say: s.show, who: s.yes ? who : 'panda' })); L.voice = talkBtn(L, sc, who, s.w);
  },
  chat(L, s, box) {
    const [q, qt, a, at, ...bad] = s.d, o = shuffle(s.sen ? [...s.sen, ...bad] : [a, ...bad]), dogru = x => s.sen ? s.sen.includes(x) : x === a, fresh = !Store.d.dialogs?.[partKey(q)], sc = speaker(L, box, s.who, (s.img ? `<span class="bpic">${art(s.img)}</span>` : '') + spkHTML(q, `<small>${esc(qt)}</small>`)); sc.classList.toggle('pic', !!s.img); const g = h(`<div class="opts chat${o.length > 4 ? ' bes' : ''}">${o.map(x => `<button class="opt">${esc(x)}<small hidden>${esc(mean(x))}</small></button>`).join('')}</div>`); box.append(g);
    // İlk karşılaşmada dokunduğu cevabın Türkçesi açılır; bildiği sohbette yalnızca “Türkçesi” düğmesiyle
    $$('.opt', g).forEach((e, i) => e.addEventListener('click', () => { if (L.locked) return; const z = SOZ.get(o[i]); const k = z ? z.who : 'panda'; Sound.say(k, 'en', o[i], { rig: face(L, k) }); if (fresh || s.again) $('small', e).hidden = false; }));
    single(L, $$('.opt', g), i => o[i], dogru, (v, ok) => ({ show: a, tr: s.sen && ok ? mean(v) : at, ...(s.sen && ok ? { head: 'Güzel cevap!' } : {}) }), (v, n) => n > 1 ? [`<b>“${esc(a)}”</b><p>${esc(at)} Parlayana dokun.</p>`, shown(a)] : [`<b>“${esc(v)}”</b><p>${esc(mean(v))} ${s.img ? 'Resme bir daha bak.' : 'Soruyu bir daha dinle.'}</p>`, [['tr', s.img ? SAY.again : PLAY.again]]]); L.voice = talkBtn(L, sc, s.who, q);
  },
  blank(L, s, box) {
    const who = whoSays(s.en), T = s.en.split(' '), tail = T[s.at].match(/[.,!?…]*$/)[0]; const sc = speaker(L, box, 'panda' /* şıkları Panda okur; cümlenin sahibi sonuçta görünür */, `<span class="txt">${T.map((t, i) => i === s.at ? `<b class="gap">&nbsp;</b>${tail}` : esc(t)).join(' ')}</span><small>${esc(s.tr)}</small>`); const gap = $('.gap', sc), g = h(`<div class="opts row ${s.opts.some(o => o.length > 8) ? 'long' : ''}">${s.opts.map(o => `<button class="opt">${esc(o)}</button>`).join('')}</div>`); if (s.img) box.append(h(`<div class="ynpic sm">${art(s.img)}</div>`)); box.append(g);
    $$('.opt', g).forEach((e, i) => e.addEventListener('click', () => { if (!L.locked) { gap.textContent = s.opts[i]; gap.classList.add('full'); Sound.say('panda', 'en', s.opts[i], { rig: L.rig }); } })); single(L, $$('.opt', g), i => s.opts[i], o => o === s.w, () => (gap.textContent = s.w, { show: s.en, tr: s.tr, say: s.en, who }), (v, n) => n > 1 ? [`<b>“${esc(s.w)}” = ${esc(WORDS[s.w].tr)}</b><p>Bu cümleye uyan söz bu. Parlayana dokun.</p>`, shown(s.w)] : [`<b>“${esc(v)}” = ${esc(WORDS[v].tr)}</b><p>${s.img ? 'Resme ve Türkçesine bak, hangisi uyuyor?' : 'Türkçesine bak, hangisi uyuyor?'}</p>`, [['tr', TEACH.other]]], () => { gap.innerHTML = '&nbsp;'; gap.classList.remove('full'); });
  },
};
/** Taşın uçma animasyonu: k (kaynak) → hedefe */
function flip(from, to, after) { if (calm.matches) return after(); const a = from.getBoundingClientRect(); after(); const b = to.getBoundingClientRect(); to.animate([{ transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top + a.height / 2 - b.top - b.height / 2}px) scale(1.08)`, zIndex: 5 }, { transform: 'none', zIndex: 5 }], { duration: 230, easing: 'cubic-bezier(.2,.9,.25,1.12)' }); }
/** Cümle kurma: taşlar satıra uçar, geri dokununca döner */
function tileStep(L, s, box, hear) {
  const toEn = s.dir === 'en', who = whoSays(s.en), sc = speaker(L, box, hear || !toEn ? who : 'panda', hear ? onlyAudio : toEn ? `<span class="txt">${hintWords(s.tr, s.en, 'tr')}</span>` : spkHTML(s.en)); if (hear || !toEn) L.voice = talkBtn(L, sc, who, s.en); if (!hear && s.img) $('.bubble', sc).append(h(`<span class="bpic">${art(s.img)}</span>`)); if (!hear && $('.wd', sc) && (Store.d.tips.help || 0) < 8) { Store.d.tips.help = (Store.d.tips.help || 0) + 1; sc.after(h(`<p class="helpline">Bilmediğin söze dokun, anlamını gör</p>`)); if (Store.d.tips.help < 3) { const v = L.voice; L.voice = async () => { await Sound.say('panda', 'tr', SAY.help, { rig: face(L, 'panda') }); if (L.s === s && !L.locked && v) v(); }; } }
  const e = h('<div class="build"><div class="line" aria-label="Cevabın"></div><div class="bank"></div></div>'); box.append(e); const line = $('.line', e), bank = $('.bank', e), P = PARTS[partKey(s.en)] || []; let T, ans, holes, tiles, guide;
  const cur = () => $$('.tile', line).map(x => T[x.dataset.i]);
  const move = (t, dest) => { const olds = new Map(tiles.map(x => [x, x.getBoundingClientRect()])); dest.append(t); if (!calm.matches) tiles.forEach(x => { const a = olds.get(x), b = x.getBoundingClientRect(), dx = a.left - b.left, dy = a.top - b.top; if (dx || dy) { x.style.zIndex = x === t ? 6 : 1; x.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: x === t ? 250 : 180, easing: x === t ? 'cubic-bezier(.2,.85,.25,1.1)' : out }).onfinish = () => x.style.zIndex = ''; } }); };
  const upd = () => { const c = cur(); holes.forEach((x, k) => x.classList.toggle('empty', tiles[k].parentNode === line)); tiles.forEach((t, i) => t.classList.toggle('glow', !!guide && t.parentNode !== line && T[i] === ans[c.length])); L.ready(!c.length || (guide && c.length < ans.length) ? null : check); };
  const mount = (t, a, g) => { T = t; ans = a; guide = g; line.replaceChildren(); bank.innerHTML = T.map((t, i) => `<span class="hole"><button class="tile" data-i="${i}">${esc(t)}</button></span>`).join(''); holes = $$('.hole', bank); tiles = $$('.tile', bank); requestAnimationFrame(() => holes.map(x => { const c = getComputedStyle(x); return [x, c.width, c.height]; }).forEach(([x, w, y]) => { x.style.width = w; x.style.height = y; })); /* tam sayıya yuvarlanırsa sınırdaki satır alta kayar */
    tiles.forEach((t, i) => t.onclick = () => { if (L.locked) return; const back = t.parentNode === line; if (guide && (back || T[i] !== ans[cur().length])) return; move(t, back ? holes[i] : line); if (!back && toEn) sayPart(T[i], { rig: face(L, 'panda') }); upd(); }); };
  const check = () => {
    const bag = t => t.split(' ').sort().join(' '), A = cur().map(Orders.low), said = A.join(' '), all = Orders.of(s.en, s.tr, toEn, hear), ok = all.includes(said), twin = all.filter(x => bag(x) === bag(said)), aim = twin.length ? twin : all; // sözler tamamsa yalnızca o sözlerin doğru sırasına bakılır
    let keep = 0; while (keep < A.length && aim.some(x => `${x} `.startsWith(A.slice(0, keep + 1).join(' ') + ' '))) keep++; $$('.tile', line).forEach((x, i) => x.classList.add(ok || i < keep ? 'good' : 'bad')); // yeşil: doğru sıranın başı
    // Renkli ipucu cevabın dilindeki sırayla gelir: Türkçe soruda "Üç · kurşun kalem · görüyorum"
    const cue = toEn ? P.map((p, i) => [p[0], gloss(p), i]) : (split(s.tr, s.en, 'tr') || []).map(([w, i]) => [strip(w.join(' ')), P[i][0], i]);
    if (!ok) return { ok, coach: n => ({ ...(n === 1 ? whyWrong(A, twin.length ? null : ans.map(Orders.low), s, toEn, keep, aim, T) : { html: `<b>${n > 2 ? 'Hadi birlikte kuralım!' : 'Renklere bak:'}</b><div class="cue">${cue.map(([a, b, i]) => `<span class="c${i}" data-p="${i}"><b>${esc(a)}</b><small>${esc(b)}</small></span>`).join('')}</div>`, voice: [['tr', n > 2 ? TEACH.together : TEACH.show], ...(n > 2 ? [] : [...new Set(cue.map(x => x[2]))].map(i => async (rig, on) => { $$('.cue span', L.panel).forEach(y => y.classList.toggle('on', +y.dataset.p === i)); await sayBoth(P[i], on, { rig }); })), ['en', null]].filter(x => x[1] !== null) }),
      retry() { if (n === 1) { $$('.tile', line).forEach((x, i) => { x.classList.remove('good', 'bad'); if (i >= keep) holes[x.dataset.i].append(x); }); upd(); } else { mount(shuffle(s.easy.ans.length > 1 ? s.easy.tiles : s.tiles), s.easy.ans, n > 2); upd(); } } }) };
    return { ok, show: toEn ? s.en : s.tr, tr: hear ? s.tr : said === all[0] ? null : `Şöyle de söylenir: “${toEn ? s.en : s.tr}”`, say: toEn ? s.en : null, who }; }; // öteki doğru söylenişte öğretilen cümle de görünür
  mount(s.tiles, s.ans, false);
}
/** Dizilen cümledeki yanlışın nedeni. Küçük harfli A: cevap, need: doğrusu (boşsa sözler tamam, yalnızca sıra yanlış), aim: aynı sözlerin doğru sıraları */
function whyWrong(A, need, s, toEn, keep, aim, tiles) {
  const green = keep > 0, low = Orders.low, raw = x => tiles.find(t => low(t) === x) || x;
  const say = (k, b, p = '') => ({ k, html: `<b>${b}</b>${p ? `<p>${p}</p>` : ''}`, voice: [['tr', TEACH[k]]] }), left = [...(need || A)], more = A.filter(x => { const i = left.indexOf(x); if (i < 0) return true; left.splice(i, 1); return false; });
  if (more.length) { const w = Object.keys(WORDS).find(k => (toEn ? k : WORDS[k].tr).toLocaleLowerCase('tr') === more[0]); return say('extra', `“${esc(raw(more[0]))}” bu cümlede yok.`, w ? `${esc(w)} = ${esc(WORDS[w].tr)}. Hepsini kullanmak zorunda değilsin.` : 'Hepsini kullanmak zorunda değilsin.'); }
  if (left.length) return say('missing', 'Bir parça eksik kaldı.', green ? 'Yeşil olanlar yerinde. Gerisini tamamla.' : 'Baştan başla, cümleyi tamamla.'); // “bütün parçaları kullan” denmez: taşların arasında cümlede olmayan da var
  // Sözler tamam, sıra yanlış. goal: çocuğun başladığı doğru söyleniş; seg: onun öbekleri sırasıyla [yazısı, parça no]. Çocuğun kullanmadığı "ben, bir" çıkarılır
  const P = PARTS[partKey(s.en)] || [], goal = aim.find(x => `${x} `.startsWith(A.slice(0, keep).join(' ') + ' ')) || aim[0], G = goal.split(' '), line = ` ${A.join(' ')} `, has = (l, t) => ` ${l} `.includes(` ${low(t)} `), at = t => G.indexOf(low(t).split(' ')[0]);
  let seg = (split(toEn ? s.en : s.tr, s.en, toEn ? 'en' : 'tr') || []).map(([w, i]) => [w.map(strip).filter(x => G.includes(low(x))).join(' '), i]).filter(x => x[0]).sort((a, b) => at(a[0]) - at(b[0])); if (seg.length < 2) seg = G.map(x => [raw(x), 0]);
  const cut = seg.find(([t]) => t.includes(' ') && !(toEn && /^(is|are) /i.test(t)) && !has(line, t) && aim.every(x => has(x, t)));
  if (cut) { const p = P[cut[1]], N = low(cut[0]).split(' ').map(x => A.indexOf(x)), near = Math.max(...N) - Math.min(...N) < N.length, r = say(near ? (green ? 'order' : 'mixed') : 'split', `“${esc(cut[0])}” = ${esc(toEn ? gloss(p) : p[0])}`, near ? 'Bu kelimelerin sırası böyledir.' : 'Bu kelimeler ayrılmaz, yan yana durur.'); r.voice.push((rig, on) => sayBoth(p, on, { rig })); return r; }
  const start = seg[0][0], end = seg.at(-1)[0], late = !green && !line.startsWith(` ${low(start)} `), begins = `Cümle “${esc(start)}” ile başlar.`, rest = green ? 'Yeşil olanlar yerinde.' : 'Cümleyi bir daha dinle ya da oku.';
  if (late && /^(hello|good morning)/i.test(s.en)) return say('mixed', begins, 'Önce selam verilir, sonra isim söylenir.');
  if (late && /[.!?] \S/.test(s.en)) return say('mixed', `Önce “${esc(start)}” gelir.`, 'Burada iki cümle var, yerleri değişmez.');
  if (late && /^(the|this|my|i|i've|i'm|she|he|today|dinner) /i.test(s.en) && !s.en.includes('?') && (toEn || gloss(P[0]).split(' ')[0] === low(start).split(' ')[0])) return say('first', begins, 'Önce kimi ya da neyi anlattığımızı söyleriz.');
  if (!toEn && low(end) !== 'lütfen' && !line.endsWith(` ${low(end)} `)) return say( /* "lütfen" başta da olur, sona geldiği söylenmez */ green ? 'order' : 'mixed', `“${esc(end)}” en sona gelir.`, green ? rest : 'Türkçede bu söz cümlenin sonunda durur.');
  if (toEn && late) { const r = say('mixed', begins, 'İngilizcede önce bu söylenir.'); r.voice.push((rig, on) => on() && sayPart(start, { rig })); return r; }
  const where = t => line.indexOf(` ${low(t)} `), i = seg.findIndex(([t], k) => k && where(t) < where(seg[k - 1][0])); // yan yana iki öbekten yeri değişen ilki
  return say(green ? 'order' : 'mixed', i > 0 ? `Önce “${esc(seg[i - 1][0])}”, sonra “${esc(seg[i][0])}” gelir.` : 'Kelimeler doğru, sıraları karışmış.', rest);
}
