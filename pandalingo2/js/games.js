/* Mini oyunlar: Panda Market, Dinle ve Yakala. Yalnızca öğrenilen kelimelerle oynanır; can ya da puan kaybı yoktur. */
const Games = {
  PAID: 3, // günde bambu veren oyun sayısı
  known: w => !!D.w[w] && !!WORDS[w],
  /** Ürünlerini ve sayısını öğrendiği müşteri istekleri, reyon reyon */
  orders() { return SHOPS.map(s => ({ s, list: s.orders.filter(o => Object.entries(o[2]).every(([w, n]) => this.known(w) && (n < 2 || this.known(NUM[n])))) })); },
  shopOpen() { return this.orders().reduce((a, x) => a + x.list.length, 0) > 4; },
  /** Yakalanacak kelimeler: önce zorlandıkları, sonra tekrar sırası gelenler */
  words(n = 10) { const all = Store.due(), hard = Report.words().hard.slice(0, 4), W = [...new Set([...hard, ...all.slice(0, n + 4)])].slice(0, n); return shuffle(W); },
  catchOpen() { return Object.keys(D.w).filter(w => WORDS[w]).length > 7; },
  paid() { return (Store.today().g || 0) < this.PAID; },
};

/** Ortak kabuk: üst çubuk, çıkış, bitiş ekranı */
class Game {
  constructor(kind, rounds, onEnd) {
    Object.assign(this, { kind, onEnd, n: 0, of: rounds, first: 0, t0: Store.clock(), rigs: [] });
    this.el = h(`<section class="lesson game g-${kind}"><header><button class="ghost" data-x aria-label="Oyundan çık">${ICON.x}</button><div class="barwrap"><div class="bar" role="progressbar" aria-label="Oyun ilerlemesi" aria-valuemin="0" aria-valuemax="${rounds}"><i><u></u></i></div></div><div class="purse">${ICON.bamboo}<b>${D.bamboo}</b></div></header><main></main></section>`);
    $('#app').append(this.el); document.body.classList.add('in-lesson'); this.main = $('main', this.el); this.bar(); $('[data-x]', this.el).onclick = () => this.quit();
    this.el.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: calm.matches ? 0 : 380, easing: out });
  }
  bar() { const b = $('.bar', this.el); $('i', b).style.width = Math.max(4, this.n / this.of * 100) + '%'; b.ariaValueNow = this.n; }
  rig(el, who) { const r = new Rig(el, who, who === 'panda' ? D.wear : {}); this.rigs.push(r); return r; }
  /** Bir tur bitti: sayaçlar ve kelime hafızası. bad: ilk denemede karıştırılan kelimeler. Balondaki ilk deneme de hatırlama sayılır */
  score(words, bad) { const T = Store.today(); if (bad.size) T.no++; else { T.ok++; this.first++; } words.forEach(w => Games.known(w) && Store.word(w, !bad.has(w), 'hear', this.kind === 'catch')); const G = D.games ||= {}; G[this.kind] = (G[this.kind] || 0) + 1; this.n++; Store.save(); this.bar(); }
  async finish(title, text) {
    if (this.dead) return; const T = Store.today(), gain = Games.paid() ? 10 : 0; T.g = (T.g || 0) + 1; D.bamboo += gain; T.xp += gain; D.xp += gain; Store.spend(this.t0); Store.save(); this.over = true; this.rigs.forEach(r => r.destroy()); this.rigs = [];
    this.main.replaceChildren(h(`<div class="end"><div class="rig-xl"></div><h1>${title}</h1><p>${text}</p>${gain ? `<b class="gain">${ICON.bamboo}<span>+${gain}</span></b>` : '<p>Bugünkü oyun bambularını topladın. Şimdi yalnızca eğlence!</p>'}</div>`)); this.el.append(h(`<footer><button class="btn go">${gain ? 'BAMBULARI AL' : 'TAMAM'}</button></footer>`));
    this.rig($('.rig-xl', this.main), 'panda').play('cheer', 4.6, 'clap'); sfx('fanfare'); Haptic('win'); FX.rain(); const b = $('footer .btn', this.el); b.onclick = async () => { b.disabled = true; if (gain) { await flyBamboo($('.gain', this.main), $('.purse', this.el), gain); await wait(250); } this.close(true); };
  }
  quit() { if (this.over || !this.n) return this.close(this.over); Sound.stop(); sheet(`<div class="rig-l" data-rig="oops"></div><h2>Oyunu bırakıyor musun?</h2><p>${this.of - this.n} tur kaldı. Sonuna gelince bambuları alırsın.</p>`, [['OYUNA DEVAM', 'go', () => this.say && !this.busy && this.say()], ['Çık', 'link coral-t', () => this.close()]]); }
  close(done) { if (this.dead) return; this.dead = true; Sound.stop(); document.body.classList.remove('in-lesson'); this.onEnd && this.onEnd(done); this.el.animate([{ transform: 'none' }, { transform: 'translateY(100%)' }], { duration: calm.matches ? 0 : 300, easing: 'ease-in' }).onfinish = () => { this.rigs.forEach(r => r.destroy()); this.el.remove(); }; }
}

/* ---------- Panda Market ---------- */
class Shop extends Game {
  constructor(onEnd) {
    const open = Games.orders().filter(x => x.list.length > 2), S = pick(open.length ? open : Games.orders().filter(x => x.list.length)), size = o => Object.values(o[2]).reduce((a, b) => a + b, 0) + Object.keys(o[2]).length, five = shuffle(S.list).slice(0, 5); while (five.length < 5) five.push(pick(S.list));
    super('shop', 5, onEnd); this.S = S.s; this.Q = five.sort((a, b) => size(a) - size(b)); // kolaydan zora
    this.main.innerHTML = `<div class="dukkan"><div class="tente"><svg viewBox="0 0 400 74" preserveAspectRatio="none" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => `<path d="M${i * 40} 0H${i * 40 + 40}V52a20 20 0 0 1-40 0Z" fill="${i % 2 ? '#fff6e3' : '#ff6b7d'}"/>`).join('')}</svg></div><div class="tabela"><i class="yan"></i>Panda Market</div><div class="musteri"></div><div class="balon" aria-live="polite"></div><div class="tezgah"></div><div class="sepet"><svg viewBox="0 0 168 106" aria-hidden="true"><path d="M34 50Q84 -28 134 50" fill="none" stroke="#8f5a2c" stroke-width="7"/></svg><div class="ic"></div><svg class="on" viewBox="0 0 168 106" aria-hidden="true"><path d="M10 48H158L144 98Q142 104 135 104H33Q26 104 24 98Z" fill="#e0a45e"/><path d="M16 66H152M20 84H148M48 50L54 102M84 50V102M120 50L114 102" stroke="#b9783a" stroke-width="4"/><rect x="5" y="42" width="158" height="13" rx="6.5" fill="#c4854a"/></svg></div></div><div class="alt"><div class="raflar"></div><div class="ver"><button class="btn go" disabled>HAZIR!</button></div></div>`;
    this.go = $('.ver .btn', this.el); this.go.onclick = () => this.check(); $('.sepet', this.el).onclick = e => this.back(e); this.panda(); this.next(true);
  }
  /** Marketin sahibi tabelada durur: müşteri başka karakterken ürünleri ve yönergeyi o okur */
  panda() { return mini($('.tabela .yan', this.el), 'panda'); }
  async next(hello) {
    if (this.dead) return; if (this.n >= this.of) return this.finish(this.first === 5 ? 'Süper marketçi!' : 'Market kapandı!', this.first === 5 ? 'Beş müşterinin de isteğini ilk seferde anladın.' : 'Beş müşteriye yardım ettin, aferin!');
    const [en, tr, want] = this.o = this.Q[this.n], who = speakerOf(en); this.miss = 0; this.bad = new Set(); this.basket = []; this.busy = true; this.draw(); this.go.disabled = true;
    const need = Object.keys(want), rest = this.S.goods.filter(g => !need.includes(g)), G = [...need, ...shuffle(rest.filter(Games.known)), ...shuffle(rest.filter(g => !Games.known(g)))].slice(0, 6); // önce öğrendikleri
    $('.raflar', this.el).replaceChildren(...shuffle(G).flatMap((w, i) => [h(`<button class="urun" data-w="${esc(w)}" aria-label="${esc(w)}">${art(WORDS[w].img)}</button>`), ...(i % 3 === 2 ? [h('<i class="raf"></i>')] : [])])); $$('.urun', this.el).forEach(b => b.onclick = () => this.put(b));
    const m = $('.musteri', this.el), B = $('.balon', this.el); if (this.r) { this.r.destroy(); this.rigs = this.rigs.filter(r => r !== this.r); } this.r = this.rig(m, who); this.r.play('wave', 1.2); B.classList.add('yok');
    if (!calm.matches) m.animate([{ transform: 'translateX(-130%)' }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.2,.9,.3,1.1)' }); await wait(hello ? 700 : 480); if (this.dead) return;
    if (hello) { await Promise.race([Sound.say('panda', 'tr', PLAY.shop, { rig: this.panda() }), wait(6500)]); if (this.dead) return; }
    B.innerHTML = `<button class="ses" aria-label="Müşteriyi dinle">${ICON.say}</button><span><b lang="en">${bubbleWords(en)}</b><small hidden>${esc(tr)}</small></span>`; B.classList.remove('yok'); $('.ses', B).onclick = () => this.say(); if (!calm.matches) B.animate([{ transform: 'scale(.6)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: spring }); this.busy = false; this.say();
  }
  say() { const [en] = this.o, who = speakerOf(en), w = $$('.balon b span', this.el); return Sound.say(who, 'en', en, { rig: this.r, onTick: k => w.forEach((x, i) => x.classList.toggle('dim', i / w.length > k)) }); }
  draw() { const a = this.basket, box = $('.ic', this.el); box.replaceChildren(...a.map((w, i) => h(`<button data-i="${i}" aria-label="${esc(w)}, sepetten çıkar" style="--r:${i / 3 | 0};--c:${i % 3 - (Math.min(3, a.length - (i / 3 | 0) * 3) - 1) / 2}">${art(WORDS[w].img)}</button>`))); this.go.disabled = !a.length || !!this.busy; }
  put(b) {
    if (this.busy) return; const w = b.dataset.w; if (this.basket.length >= 6) { sfx('boing'); return toast('Sepet doldu. Fazlasını sepete dokunup çıkar.'); }
    this.basket.push(w); this.draw(); const to = $('.ic', this.el).lastElementChild, a = b.getBoundingClientRect(), c = to.getBoundingClientRect(); sfx('drop'); Haptic('drop'); Sound.say('panda', 'en', w, { rig: this.panda() }); b.classList.remove('glow'); if (this.miss > 1) this.hint();
    if (!calm.matches) to.animate([{ transform: `translate(${a.left + a.width / 2 - c.left - c.width / 2}px,${a.top + a.height / 2 - c.top - c.height / 2}px) scale(1.3)` }, { transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.3,.8,.3,1.15)' });
  }
  /** Sepete dokununca o ürün (ya da son konan) rafa döner */
  back(e) { if (this.busy || !this.basket.length) return; const b = e.target.closest('.ic button'), i = b ? +b.dataset.i : this.basket.length - 1; this.basket.splice(i, 1); sfx('back'); Haptic('tap'); this.draw(); if (this.miss > 1) this.hint(); }
  count() { const c = {}; this.basket.forEach(w => c[w] = (c[w] || 0) + 1); return c; }
  /** İkinci yanlıştan sonra eksik ürünler parlar */
  hint() { const c = this.count(), want = this.o[2]; $$('.urun', this.el).forEach(b => b.classList.toggle('glow', (want[b.dataset.w] || 0) > (c[b.dataset.w] || 0))); }
  async check() {
    if (this.busy) return; this.busy = true; this.go.disabled = true; const want = this.o[2], c = this.count(), K = [...new Set([...Object.keys(want), ...Object.keys(c)])], ok = K.every(w => (want[w] || 0) === (c[w] || 0));
    if (ok) {
      const N = Object.values(want).filter(n => n > 1).map(n => NUM[n]); this.score([...Object.keys(want), ...N], this.bad); sfx('correct'); Haptic('ok'); this.r.play('happy', 2.2); FX.burst(...center($('.sepet', this.el)), 22, { k: ['star', 'leaf'], c: ['#ffc93d', '#8be36d', '#2fd3a0'] }); $$('.glow', this.el).forEach(x => x.classList.remove('glow'));
      const B = $('.balon b', this.el); $('.balon small', this.el).hidden = false; await wait(420); if (this.dead) return; B.innerHTML = bubbleWords('Thank you!'); $('.balon small', this.el).textContent = 'Teşekkür ederim!'; await Promise.race([Sound.say(speakerOf(this.o[0]), 'en', 'Thank you!', { rig: this.r }), wait(2600)]); await wait(350); return this.next();
    }
    if (++this.miss === 1) for (const w of K) { const a = want[w] || 0, b = c[w] || 0; if (a === b) continue; if (a && b) this.bad.add(a > 1 ? NUM[a] : ''); else if (a) this.bad.add(w); } if (!this.bad.size) this.bad.add('');
    sfx('wrong', 1, .6); Haptic('bad'); this.r.play('think', 1.8); $('.sepet', this.el).animate([0, -8, 7, -4, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 320 });
    if (this.miss > 1) { // Türkçesi görünür, fazlalar rafa döner, eksikler parlar
      $('.balon small', this.el).hidden = false; const left = { ...want }; this.basket = this.basket.filter(w => left[w]-- > 0); this.draw(); this.hint(); this.go.disabled = true;
    }
    await wait(380); if (this.dead) return; await Promise.race([Sound.say('panda', 'tr', PLAY.again, { rig: this.panda() }), wait(4200)]); if (this.dead) return; this.busy = false; this.go.disabled = !this.basket.length; this.say();
  }
}

/* ---------- Dinle ve Yakala ---------- */
class Catch extends Game {
  constructor(onEnd) {
    const Q = Games.words(); super('catch', Q.length, onEnd); this.Q = Q; Q.forEach(w => Sound.preload(WORDS[w].unit));
    this.main.innerHTML = `<div class="gok"><svg class="tepe" viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden="true"><path d="M0 120Q90 40 200 110T400 80V300H0Z" fill="#9fe0a8"/><path d="M0 190Q120 110 240 180T400 160V300H0Z" fill="#6fcf86"/><path d="M0 250Q160 190 400 245V300H0Z" fill="#4db96c"/></svg><div class="pan"></div><div class="hava"></div><div class="emir" aria-live="polite"><button class="ses" aria-label="Kelimeyi dinle">${ICON.say}</button><b>Dinle ve yakala!</b></div></div>`;
    this.air = $('.hava', this.el); this.r = this.rig($('.pan', this.el), 'panda'); $('.emir .ses', this.el).onclick = () => this.word && !this.busy && this.say(); this.raf = requestAnimationFrame(t => this.move(t)); this.next(true);
  }
  close(d) { cancelAnimationFrame(this.raf); super.close(d); }
  say() { this.r.play('listen', 1.6); return Sound.say('panda', 'en', this.word, { rig: this.r }); }
  /** Balonların evi; çevresinde yavaşça gezinirler, birbirlerine değmezler */
  home(i) { const W = this.air.clientWidth, H = this.air.clientHeight, wide = W > H * 1.25, P = wide ? [[11, 62], [30, 36], [50, 66], [70, 36], [89, 62]] : [[21, 29], [79, 26], [50, 46], [19, 65], [81, 63]]; this.size = Math.min(wide ? H * .34 : H * .165, wide ? W * .16 : W * .27); return [P[i][0] / 100 * W, P[i][1] / 100 * H]; }
  move(t) {
    if (this.dead) return; this.raf = requestAnimationFrame(x => this.move(x)); if (!this.B) return; const dt = Math.min(50, t - (this.last || t)) / 1000; this.last = t; const v = calm.matches ? 0 : 1 + this.n * .09, W = this.air.clientWidth;
    this.B.forEach(b => { if (b.gone) return; b.ph += dt * v; b.up = Math.max(0, b.up - dt * 1.5); const [x, y] = this.home(b.i), s = this.size, ax = Math.min(s * .2, W * .05), ay = s * .17, e = b.up * b.up * b.up; b.e.style.width = b.e.style.height = s + 'px'; b.e.style.transform = `translate(${x + (calm.matches ? 0 : Math.sin(b.ph * .8 + b.i * 2) * ax) - s / 2}px,${y + (calm.matches ? 0 : Math.cos(b.ph * 1.1 + b.i) * ay) - s / 2 + e * this.air.clientHeight}px)`; });
  }
  async next(hello) {
    if (this.dead) return; if (this.n >= this.of) return this.finish(this.first === this.of ? 'Keskin kulak!' : 'Hepsini yakaladın!', this.first === this.of ? 'Bütün kelimeleri ilk seferde duydun.' : `${this.first} kelimeyi ilk seferde yakaladın.`);
    const w = this.Q[this.n], other = Make.others(w, 300), O = shuffle([w, ...[...other.filter(Games.known), ...other.filter(x => !Games.known(x))].slice(0, 4)]); this.word = null; this.miss = 0; this.bad = new Set(); this.busy = true; $('.emir b', this.el).textContent = 'Dinle ve yakala!';
    this.B = O.map((x, i) => { const e = h(`<button class="kop" data-w="${esc(x)}" aria-label="Balon ${i + 1}">${art(WORDS[x].img)}</button>`), b = { e, i, w: x, ph: Math.random() * 6, up: calm.matches ? 0 : 1 + i * .12 }; e.onclick = () => this.tap(b); return b; }); this.air.replaceChildren(...this.B.map(b => b.e));
    if (hello) { await wait(500); if (this.dead) return; await Promise.race([Sound.say('panda', 'tr', PLAY.catch, { rig: this.r }), wait(4500)]); } else await wait(750); if (this.dead) return; this.word = w; this.busy = false; this.say();
  }
  async tap(b) {
    if (this.busy || !this.word || b.gone) return; const w = this.word;
    if (b.w === w) {
      this.busy = true; b.gone = 1; const [x, y] = center(b.e); this.score([w], this.bad); sfx('match', 1 + this.n * .03); sfx('star', 1, .7, .08); Haptic('match'); FX.burst(x, y, 20, { k: ['star', 'dot'], c: ['#ffc93d', '#fff', '#ff9d2e'] }); this.r.play('happy', 1.6); b.e.classList.remove('glow'); b.e.classList.add('tuttu'); b.e.append(h(`<b lang="en">${esc(w)}</b>`)); this.B.forEach(o => o !== b && o.e.classList.add('sol'));
      $('.emir b', this.el).textContent = `${w} = ${WORDS[w].tr}`; await wait(260); if (this.dead) return; await Promise.race([Sound.say('panda', 'en', w, { rig: this.r }), wait(1800)]); await wait(500); return this.next();
    }
    this.busy = true; this.miss++; this.bad.add(w); sfx('wrong', 1.15, .5); Haptic('bad'); b.e.append(h(`<b lang="en">${esc(b.w)}</b>`)); b.e.classList.add('yanlis'); this.r.play('think', 1.4); await wait(200); if (this.dead) return; await Promise.race([Sound.say('panda', 'en', b.w, { rig: this.r }), wait(1800)]); await wait(250); if (this.dead) return; // kendi adını söyler, sonra uçar gider
    b.gone = 1; b.e.classList.add('sol'); b.e.disabled = true; sfx('pop', .9, .6); if (this.miss > 1) { $('.emir b', this.el).textContent = w; this.B.find(o => o.w === w).e.classList.add('glow'); } this.busy = false; this.say();
  }
}

/** Tekrar sekmesindeki oyun kartları */
function gameCards(again) {
  const paid = Games.paid(), card = (c, on, pic, t, d, lock) => `<button class="okart ${c}" data-g="${c}" ${on ? '' : 'disabled'}><div class="rs">${pic}</div><div><b>${t}</b><small>${on ? d : lock}</small>${on && paid ? `<em>${ICON.bamboo}+10</em>` : ''}</div></button>`;
  const e = h(`<section><h2>Oyunlar</h2><div class="kartlar">${card('kart', Kartlar.open() && D.set.speak && Mic.canRecord, `<i class="kk">Aa</i><i class="kk">${ICON.mic}</i>`, 'Konuşma Kartları', '10 kart, seri söyle: Türkçe görünce İngilizcesi, İngilizce görünce Türkçesi', !Mic.canRecord ? 'Bu cihazda mikrofon kullanılamıyor' : !D.set.speak ? 'Veli panelinde konuşma kapalı' : '4 kelime öğrenince açılır')}${card('shop', Games.shopOpen(), '<span class="mu"></span>', 'Panda Market', 'Müşterinin istediğini sepete koy', 'Sınıf Hayatı temasında açılır')}${card('catch', Games.catchOpen(), ['butterfly', 'apple', 'cat'].map(w => `<i class="kop">${art(WORDS[w].img)}</i>`).join(''), 'Dinle ve Yakala', 'Duyduğun resmi yakala', '8 kelime öğrenince açılır')}</div></section>`);
  rigs.push(new Rig($('.mu', e), 'rabbit').play('wave', 3)); $$('[data-g]', e).forEach(b => b.onclick = () => new ({ kart: Kartlar, shop: Shop, catch: Catch }[b.dataset.g])(again)); return e;
}

/* ---------- Rozetler ---------- */
const Badges = {
  LIST: [
    ['first', 'İlk Ders', 'İlk dersini bitir', 'leaf', '@bag', 1, () => Object.keys(D.done).some(k => /l\d+$/.test(k)) ? 1 : 0, 'İlk dersini bitirdin.'],
    ['days7', '7 Gün', '7 gün üst üste çalış', 'sun', 'sun', 7, () => Badges.run(), 'Tam 7 gün üst üste çalıştın.'],
    ['w50', '50 Kelime', '50 kelimeyle tanış', 'sky', '@book', 50, () => Badges.words(), 'Tam 50 İngilizce kelimeyle tanıştın.'],
    ['unit', 'Tema Kupası', 'Bir temayı bitir', 'plum', 'cup', 1, () => Badges.units(), 'Bir temanın kupasını kazandın.'],
    ['perfect', 'Kusursuz', '5 dersi hatasız bitir', 'berry', 'target', 5, () => Badges.sum('perfect'), 'Beş dersi hiç hata yapmadan bitirdin.'],
    ['w100', '100 Kelime', '100 kelimeyle tanış', 'sea', '@notebook', 100, () => Badges.words(), 'Tam 100 İngilizce kelimeyle tanıştın.'],
    ['speak', 'Konuşkan', '100 kez İngilizce konuş', 'berry', '@mouth', 100, () => D.spoken, 'Tam 100 kez İngilizce konuştun.'],
    ['story', 'Hikâye Kurdu', '6 hikâyeyi dinle', 'plum', 'book', 6, () => UNITS.filter(u => D.done[u.id + 's']).length, 'Bütün hikâyeleri dinledin.'],
    ['shop', 'Market Ustası', '20 müşteriye yardım et', 'sun', '@oranges', 20, () => D.games?.shop || 0, 'Markette 20 müşteriye yardım ettin.'],
    ['catch', 'Keskin Kulak', '100 resim yakala', 'sky', '@ear', 100, () => D.games?.catch || 0, 'Tam 100 resim yakaladın.'],
    ['days30', '30 Gün', '30 gün çalış', 'leaf', '@sun', 30, () => Object.values(D.days).filter(x => x.l).length, 'Tam 30 gün İngilizce çalıştın.'],
    ['world', 'Dünya Gezgini', '6 temayı bitir', 'sea', '@bus', 6, () => Badges.units(), 'Altı temanın altısını da bitirdin.'],
  ].map(([id, t, how, hue, pic, of, val, won]) => ({ id, t, how, hue, pic, of, val, won })),
  words: () => Object.keys(D.w).filter(w => WORDS[w]).length, units: () => UNITS.filter(u => D.done[u.id + 'x']).length, sum: f => Object.values(D.days).reduce((a, x) => a + (x[f] || 0), 0),
  /** En uzun üst üste gün sayısı */
  run() { let best = D.streak || 0, n = 0, last = 0; for (const k of Object.keys(D.days).filter(k => D.days[k].l).sort()) { const t = Math.round(new Date(k + 'T12:00') / 864e5); n = t - last === 1 ? n + 1 : 1; last = t; best = Math.max(best, n); } return best; },
  has: b => !!D.badge?.[b.id] || b.val() >= b.of,
  medal(b) { const p = Array.from({ length: 12 }, (_, i) => `<circle cx="${(50 + 38 * Math.cos(i * Math.PI / 6)).toFixed(1)}" cy="${(50 + 38 * Math.sin(i * Math.PI / 6)).toFixed(1)}" r="11"/>`).join(''); return `<div class="madalya hue-${b.hue}"><svg viewBox="0 0 100 100" aria-hidden="true"><g fill="var(--h2)">${p}<circle cx="50" cy="50" r="38"/></g><circle cx="50" cy="50" r="37" fill="var(--h)"/><circle cx="50" cy="50" r="31" fill="#fff" opacity=".24"/></svg><div class="ikon">${b.pic[0] === '@' ? art(WORDS[b.pic.slice(1)].img) : ICON[b.pic]}</div></div>`; },
  /** Görev sekmesindeki bölüm */
  view() {
    const L = this.LIST, open = L.filter(b => !this.has(b)), n = L.length - open.length, top = [...open].sort((a, b) => b.val() / b.of - a.val() / a.of)[0], bar = b => `<div class="mbar"><i style="width:${Math.min(100, b.val() / b.of * 100)}%"></i></div>`;
    return h(`<section class="rozetler"><h2>Rozetler</h2><p class="sub">${!open.length ? 'Bütün rozetleri topladın!' : n ? `${n} rozetin var, ${open.length} tanesi seni bekliyor.` : `${L.length} rozet seni bekliyor.`}</p>${top ? `<div class="hedef">${this.medal(top)}<div><b>Sıradaki: ${top.t}</b><small>${top.how} · ${top.val()} / ${top.of}</small>${bar(top)}</div></div>` : ''}<div class="rz">${L.map(b => { const y = this.has(b); return `<div class="${y ? '' : 'kapali'}">${this.medal(b)}<b>${b.t}</b><small>${b.how}</small>${y ? '' : `${bar(b)}<small>${Math.min(b.val(), b.of)} / ${b.of}</small>`}</div>`; }).join('')}</div></section>`);
  },
  /** Yeni kazanılanları kaydeder ve kutlar; eski çalışmalardan gelenler tek ekranda toplanır */
  async check() {
    const N = this.LIST.filter(b => !D.badge?.[b.id] && b.val() >= b.of); if (!N.length) return; D.badge ||= {}; N.forEach(b => D.badge[b.id] = Date.now()); Store.save(); const one = N.length === 1, b = N[0];
    const e = h(`<section class="kazan" role="dialog" aria-modal="true" tabindex="-1"><svg class="isik" viewBox="-140 -140 280 280" aria-hidden="true">${Array.from({ length: 14 }, (_, i) => `<path d="M0 0L-10 -140H10Z" transform="rotate(${i * 360 / 14})" fill="#fff"/>`).join('')}</svg><div class="coklu n${Math.min(N.length, 9)}">${N.map(x => this.medal(x)).join('')}</div><h1>${one ? `Yeni rozet: ${b.t}!` : `${N.length} yeni rozet!`}</h1><p>${one ? b.won : 'Bugüne kadarki çalışmalarınla kazandın.'}</p><div class="cocuk"></div><button class="btn sun">YAŞASIN!</button></section>`);
    $('#app').append(e); e.focus({ preventScroll: true }); const r = new Rig($('.cocuk', e), 'panda', D.wear); r.play('cheer', 5, 'happy'); sfx('chest'); Haptic('chest'); FX.rain(); if (!calm.matches) $$('.madalya', e).forEach((m, i) => m.animate([{ transform: 'scale(0) rotate(-40deg)' }, { transform: 'scale(1.12) rotate(6deg)', offset: .7 }, { transform: 'none' }], { duration: 620, delay: i * 110, easing: 'ease-out', fill: 'backwards' })); wait(700).then(() => e.isConnected && Sound.say('panda', 'tr', PLAY.badge, { rig: r }));
    await new Promise(ok => $('.btn', e).onclick = ok); Sound.stop(); r.destroy(); e.remove(); if (tab === 'quest') render();
  },
};
