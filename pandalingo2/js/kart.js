/* Konuşma kartları: öğrendiği kelimelerden 10 kart, seri. Kartta Türkçe varsa çocuk İngilizcesini, İngilizce varsa Türkçesini söyler. Düğmeye basmaz: kart gelince mikrofon açılır, bilince sıradaki kart gelir.
   Her dersin sonunda (Step.kart) ve Tekrar sekmesinde ayrı oyun olarak vardır. Üç yığın: bildikleri, tekrar edilecekler, Panda'nın duyamadıkları. Duyulmayan söz çocuğun yanlışı sayılmaz. */
class Deste {
  /** yer: kartların çizileceği kutu · Q: [{ w, yon }] · R: yarıda kalan turda gelmiş kartlar · canli(): ekran hâlâ bu mu · kartta(): her karttan sonra · bitti(): son karttan sonra · yok(söz): mikrofon çalışmıyor · kisa: dersin içinde, zorlanan çocukta tur erken biter */
  constructor(yer, Q, { R = [], canli, kartta, bitti, yok, kisa = false }) {
    Object.assign(this, { yer, Q, R, canli, kartta, bitince: bitti, yokSa: yok, kisa, n: R.length, of: Q.length, first: 0, olu: 0, ust: 0 }); Q.forEach(q => Sound.preload(WORDS[q.w].unit));
    yer.append(this.masa = h(`<div class="kmasa"><div class="kyigin"><span class="iyi" aria-label="Bildiklerin">${ICON.star}<b>${this.say('iyi')}</b></span><span class="tek" aria-label="Tekrar edilecekler">${ICON.retry}<b>${this.n - this.say('iyi')}</b></span></div><div class="kpanda"></div><div class="kyer"></div><div class="micwrap"><button class="mic" aria-label="Konuşmak için dokun">${ICON.mic}<span class="bars">${'<i></i>'.repeat(9)}</span></button><p class="michint" aria-live="polite"></p><button class="link kpas">BİLMİYORUM</button></div></div>`));
    this.r = new Rig($('.kpanda', this.masa), 'panda', D.wear); this.mic = $('.mic', this.masa); this.hint = $('.michint', this.masa); this.bars = $$('.bars i', this.mic); this.mic.onclick = () => { if (this.acik || this.k?.matches('.okunan')) return; this.not = ''; this.bas = performance.now(); this.dinle(); }; $('.kpas', this.masa).onclick = () => this.pas(); this.basla();
  }
  /** İlk kart mikrofon açılınca gelir: çocuk kartı görür görmez söyleyebilir */
  async basla() { await Promise.race([Mic.ac(), wait(1500)]); this.sira(); }
  get dead() { return !this.canli(); }
  say(y) { return this.R.filter(x => x.y === y).length; }
  /** Sıradaki kart sağdan gelir */
  async sira() {
    if (this.dead) return; if (this.n >= this.of || (this.kisa && this.ust > 3)) { this.q = null; this.over = true; Mic.kapat(); return this.bitince(this); } const q = this.q = this.Q[this.n], W = WORDS[q.w], en = q.yon === 'en'; Object.assign(this, { deneme: 0, sessiz: 0, duyulan: false, bitti: false, not: '', bas: performance.now() + 250 }); /* 250 ms: kartın geliş sesi */ Mic.ac(); $('.kpas', this.masa).disabled = false;
    const uz = t => t.length > 13 ? 'uzun' : t.length > 8 ? 'orta' : '', on = en ? `<div class="kresim">${art(W.img)}</div><b class="${uz(W.tr)}">${esc(W.tr)}</b>` : `<b class="buyuk ${uz(q.w)}" lang="en">${esc(q.w)}</b><button class="spk" aria-label="Dinle">${ICON.say}</button>`;
    const k = this.k = h(`<div class="kkart ${q.yon}${en ? '' : ' okunan'}"><div class="ic"><div class="on"><small class="yon">${en ? 'İngilizcesini söyle' : 'Dinle'}</small>${on}</div><div class="arka"><div class="kresim">${art(W.img)}</div><b class="${uz(q.w)}" lang="en">${esc(q.w)}</b><span>${esc(W.tr)}</span></div></div></div>`); $('.kyer', this.masa).append(k); sfx('pop', en ? 1 : .85, .6);
    if (!en) $('.spk', k).onclick = () => { if (!this.bitti && !this.acik) this.oku(); }; if (!calm.matches) k.animate([{ transform: 'translateX(120%) rotate(9deg)' }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.2,.9,.3,1.08)' }); this.dugme('');
    /* Yazı, Panda sözü bitirince görünür. Yoksa çocuk yazıyı okuyup Panda'nın sözünün üstüne konuşuyor, mikrofon onu duymuyordu */
    if (!en) { await this.oku(); if (this.q !== q || this.dead || this.bitti) return; k.classList.remove('okunan'); $('.yon', k).textContent = 'Türkçesini söyle'; this.bas = performance.now() + 150; /* Panda'nın sesinin kuyruğu */ } this.dinle();
  }
  oku() { return Promise.race([Sound.say('panda', 'en', this.q.w, { rig: this.r }), wait(2200)]); }
  dugme(c, t = '') { this.mic.classList.remove('on', 'live', 'wait'); if (c) this.mic.classList.add('on', c); this.hint.textContent = t; }
  /** Bir kez dinler. bas: söz bu andan sonra aranır. Yanlışta ya da sessizlikte ara vermeden bir kez daha dinler (Panda düşünürken söylenen de duyulur); sonra çocuğun dokunması beklenir, mikrofon bosuna açık kalmaz */
  async dinle() {
    const q = this.q; while (this.acik) await wait(50); /* geçilen kartın dinlemesi kapanıyor */ if (this.bitti || this.dead || !q || this.q !== q) return; if ($('.sheet:not(.bye)') || document.hidden) return this.dugme('', 'Dokun ve söyle'); const en = q.yon === 'en', W = WORDS[q.w], emir = en ? 'İngilizcesini söyle' : 'Türkçesini söyle', D0 = Kartlar.dogru(q.w); this.acik = true; Sound.stop(); Mic.last = null; this.r.play('listen');
    const no = Mic.n, hat = await Mic.ac(); if (this.dead || this.q !== q || this.bitti || Mic.n !== no) { this.acik = false; if (!this.dead && this.q === q && !this.bitti) this.dugme('', 'Dokun ve söyle'); return; }
    const r = await Mic.hear(en ? (D0.length > 1 ? { any: D0 } : q.w) : { tr: W.tr }, { hat, bas: this.bas, onLevel: v => this.bars.forEach((b, i) => b.style.transform = `scaleY(${.15 + v * (.5 + .5 * Math.abs(Math.sin(i * 1.7 + performance.now() / 90)))})`), onStage: x => { if (this.q === q && !this.dead) this.dugme(x === 'listen' ? 'live' : 'wait', { prepare: 'Kulaklarımı hazırlıyorum…', listen: this.not || `Dinliyorum: ${emir}`, think: 'Hmm…' }[x]); } });
    this.acik = false; if (this.dead || this.q !== q || this.bitti) return; this.bas = Mic.son || 0; if (r.silent) Mic.kapat(); /* hat ölmüşse yeniden açılır */ const bekle = t => { Mic.kapat(); this.dugme('', t); this.r.play('idle'); }, yine = t => { this.not = t; this.dinle(); }, yok = t => { Mic.kapat(); this.bitti = true; this.r.play('oops', 2); this.yokSa(t); };
    if (r.again) { this.bas = performance.now(); return this.dinle(); } if (r.error) return yok({ 'not-allowed': 'Mikrofon kapalı. İzin verince konuşabiliriz.', wait: 'Kulaklarım daha hazır değil.', none: 'Mikrofon açılamadı.' }[r.error]);
    if (r.ok) return this.koy('iyi'); if (r.stopped) return bekle('Dokun ve söyle');
    if (!Mic.last) { if (r.silent && ++this.olu > 2) return yok('Mikrofondan ses gelmiyor.'); return ++this.sessiz > 1 ? bekle('Hazır olunca dokun ve söyle') : yine('Duyamadım, bir daha söyle'); }
    if (r.heard.length) this.duyulan = true; Haptic('drop'); if (++this.deneme > 1) return this.koy(this.duyulan ? 'tek' : 'ses');
    if (!calm.matches) this.k.animate([0, -9, 8, -5, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 300 }); yine(r.heard.length ? `Bir daha dene: ${emir}` : `Anlayamadım, bir daha söyle`);
  }
  pas() { if (this.bitti || !this.q) return; Mic.stop(true); this.koy('tek', true); }
  /** Kart çevrilir, İngilizcesi okunur ve yığınına gider. iyi: söyledi · tek: tekrar edilecek · ses: Panda anlayamadı.
      Kulak yanılabilir: kelime ancak çocuk BİLMİYORUM derse unutulmuş sayılır. Sırası gelmemiş kelimenin tekrar günü değişmez */
  async koy(y, pas) {
    const q = this.q, en = q.yon === 'en', k = this.k, T = Store.today(), dal = en ? 'say' : 'hear'; this.bitti = true; Mic.kapat(); $('.kpas', this.masa).disabled = true; this.R.push({ ...q, y });
    if (y === 'iyi') {
      T.ok++; this.ust = 0; if (!this.deneme) this.first++; Store.vakti(q.w) ? Store.word(q.w, true, dal) : Store.skill(q.w, dal, true); (D.kart[q.w] ||= {})[q.yon] = (D.kart[q.w][q.yon] || 0) + 1; if (en) { Store.said(q.w); Store.paid(q.w); T.say++; D.spoken++; }
      sfx('match', 1 + this.n * .06); sfx('star', 1, .7, .08); Haptic('match'); FX.burst(...center(k), 20, { k: ['star', 'dot'], c: ['#ffc93d', '#fff', '#2fd3a0'] }); this.r.play('happy', 1.4); this.dugme('', pick(['Süper!', 'İşte bu!', 'Aferin!', 'Harika!']));
    } else { this.ust++; if (pas) { T.no++; Store.word(q.w, false, dal); } else if (y === 'tek') Store.skill(q.w, dal, false); sfx('pop', .8); this.r.play(y === 'ses' ? 'think' : 'oops', 1.4); this.dugme('', y === 'ses' ? 'İyi duyamadım, bunu sonra yine sorarım' : pas ? 'Olsun, birlikte bakalım' : 'Doğrusu buymuş. Yine soracağım'); }
    const G = D.games ||= {}; G.kart = (G.kart || 0) + 1; this.n++; this.kartta(this); Store.save(); k.classList.add('ters', y === 'iyi' ? 'iyi' : 'tek'); await wait(y === 'iyi' ? 160 : 260); if (this.dead) return; await this.oku(); if (this.dead) return; if (this.n < this.of) Mic.ac(); await wait(y === 'iyi' ? 180 : 1100); if (this.dead) return;
    const s = $(y === 'iyi' ? '.kyigin .iyi' : '.kyigin .tek', this.masa), a = center(k), c = center(s), g = () => { $('b', s).textContent = y === 'iyi' ? this.say('iyi') : this.R.length - this.say('iyi'); s.animate([{ transform: 'scale(1.35)' }, { transform: 'none' }], { duration: 260, easing: spring }); k.remove(); };
    if (calm.matches) g(); else { k.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${c[0] - a[0]}px,${c[1] - a[1]}px) scale(.12)`, opacity: .5 }], { duration: 260, easing: 'ease-in', fill: 'forwards' }).onfinish = g; await wait(150); } this.sira();
  }
  /** Tur sonu: gelen kartlar, dokununca okunur */
  liste(rig) { const e = h(`<div class="kliste">${this.R.map(x => `<button class="${x.y === 'ses' ? 'sus' : x.y}" data-w="${esc(x.w)}" aria-label="${esc(x.w)}, ${{ iyi: 'söyledin', tek: 'tekrar edeceğiz', ses: 'duyamadım' }[x.y]}">${art(WORDS[x.w].img)}<b lang="en">${esc(x.w)}</b><span>${x.y === 'iyi' ? ICON.star : x.y === 'tek' ? ICON.retry : ICON.say}</span></button>`).join('')}</div>`); $$('button', e).forEach(b => b.onclick = () => Sound.say('panda', 'en', b.dataset.w, { rig: rig() })); return e; }
  baslik() { const n = this.R.length, iyi = this.say('iyi'); return n && iyi === n ? 'Hepsini söyledin!' : iyi ? `${n} karttan ${iyi} tane bildin!` : 'Güzel denemeydi!'; }
}

class Kartlar extends Game {
  /** Öğrendikleri: en az bir kez doğru bildiği kelimeler */
  static bilinen() { return Object.keys(D.w).filter(w => WORDS[w] && D.w[w].ok > 0); }
  /** İki dilde de aynı yazılan söz (tablet, robot, park) kart olmaz: cevabı üstünde yazar */
  static kartlik() { return this.bilinen().filter(w => WORDS[w].tr.toLowerCase() !== w.toLowerCase()); }
  /** Ayrı oyun dört kelimeyle açılır; ders sonunda iki kelime yeter (veli kilitleri açıp ileriden başlatmış olabilir) */
  static open(derste) { return this.kartlik().length > (derste ? 1 : 3); }
  /** Kartlarda hem İngilizcesini hem Türkçesini söylediği kelime sayısı */
  static ikidil() { return Object.keys(D.kart).filter(w => WORDS[w] && D.kart[w].en && D.kart[w].tr).length; }
  static dogru(w) { return [w, ...Object.keys(WORDS).filter(x => x !== w && WORDS[x].tr === WORDS[w].tr), ...(this.ES[w] || [])]; }
  /** Türkçesi sorulmayanlar: “aç” çok kısa. Kulak onu doğru söyleyeni dört sesin üçünde reddetti, “uzun saç” diyeni kabul etti. Kulak.SAGIR sözlerini ise çoğu kez hiç duyamıyor. İkisinin de İngilizcesi sorulur */
  static yalnizEn(w) { const t = WORDS[w].tr; return /^aç( |$)/.test(t) || Kulak.SAGIR.has(t); }
  /** once: dersin kelimeleri, en çok altısı kesin gelir. Kalanı kartlarda az çıkanlar ve tekrar günü gelenler. Her kelimede az çalışılan yön sorulur, iki yön yarı yarıya karışır. On kelimesi yoksa kelimeler öbür yönden bir kez daha gelir */
  static sec(yalnizEn, once = []) {
    const S = Store.due(), kac = w => (D.kart[w]?.en || 0) + (D.kart[w]?.tr || 0), K = this.kartlik().sort((a, b) => this.son.includes(a) - this.son.includes(b) || kac(a) - kac(b) || S.indexOf(a) - S.indexOf(b)), ilk = K.filter(w => once.includes(w)).slice(0, 6), bos = this.N - ilk.length, W = shuffle([...ilk, ...shuffle(K.filter(w => !once.includes(w)).slice(0, bos + 4)).slice(0, bos)]); this.son = W;
    const fark = w => this.yalnizEn(w) ? 99 : (D.kart[w]?.tr || 0) - (D.kart[w]?.en || 0), sira = [...W].sort((a, b) => fark(b) - fark(a)), en = new Set(yalnizEn ? W : sira.slice(0, Math.ceil(W.length / 2))), A = W.filter(w => en.has(w)), B = W.filter(w => !en.has(w)), Q = [];
    while (A.length || B.length) { const l = Q.slice(-2), ayni = l.length > 1 && l[0].yon === l[1].yon && l[0].yon, y = !B.length || (A.length && ayni !== 'en' && (ayni === 'tr' || Math.random() < A.length / (A.length + B.length))) ? 'en' : 'tr'; Q.push({ w: (y === 'en' ? A : B).shift(), yon: y }); }
    return yalnizEn ? Q : Q.concat(Q.slice(0, Math.max(0, this.N - Q.length)).map(q => ({ w: q.w, yon: q.yon === 'en' ? 'tr' : 'en' }))).map(q => this.yalnizEn(q.w) ? { w: q.w, yon: 'en' } : q);
  }
  /** Tur açılışı: kaç kelime öğrendi, kaç kart geliyor, ne yapacak */
  static giris(kac) { const n = this.bilinen().length, iki = this.ikidil(); return h(`<div class="end kgiris"><div class="rig-xl"></div><h1>${n} kelime öğrendin!</h1><p>${kac} kart geliyor, sırayla söyle.</p><div class="kyon"><span class="en">${ICON.mic}<b>Türkçe</b> görünce <b>İngilizcesini</b> söyle</span><span class="tr">${ICON.mic}<b>İngilizce</b> görünce <b>Türkçesini</b> söyle</span></div>${iki ? `<p class="kiki">${ICON.star} ${iki} kelimeyi iki dilde de söyledin</p>` : ''}</div>`); }
  static kac() { return Math.min(this.N, this.kartlik().length * 2); }
  constructor(onEnd) {
    super('kart', Kartlar.kac(), onEnd); this.main.replaceChildren(Kartlar.giris(this.of)); this.tuttu = Kulak.inebilir();
    this.el.append(h('<footer><button class="btn go" disabled>KULAKLARIM HAZIRLANIYOR…</button></footer>')); this.rig($('.rig-xl', this.main), 'panda').play('wave', 3); const b = $('footer .btn', this.el);
    Promise.all([Ears.load(), this.tuttu && Kulak.tut()]).then(([en, tr]) => { if (this.dead) return; if (!en) { b.disabled = false; b.textContent = 'TAMAM'; b.onclick = () => this.close(); $('.kyon', this.main).replaceWith(h('<p>Panda’nın kulakları inemedi. İnternete bağlanıp yeniden dene.</p>')); return; }
      this.yalnizEn = !tr; if (!tr) { $('.kyon .tr', this.main).remove(); $('.kyon', this.main).after(h('<p class="kck">Türkçe kulağım henüz inmedi. Bu tur bütün kartların İngilizcesini söyle.</p>')); } if (tr) Sound.say('panda', 'tr', SAY.kart, { rig: this.rigs[0] }); b.disabled = false; b.textContent = 'BAŞLA'; b.onclick = () => { b.disabled = true; Sound.boot(); Sound.stop(); this.kur(); }; });
  }
  kur() {
    const Q = Kartlar.sec(this.yalnizEn); this.of = Q.length; $('.bar', this.el).ariaValueMax = this.of; this.t0 = Store.clock(); $('footer', this.el).remove(); this.rigs.forEach(r => r.destroy()); this.main.replaceChildren();
    /* Mikrofon yoksa kart oyunu sürmez, uydurma sonuç verilmez */
    this.deste = new Deste(this.main, Q, { canli: () => !this.dead, kartta: d => { this.n = d.n; this.bar(); }, bitti: () => this.bitir(), yok: t => sheet(`<div class="rig-l" data-rig="think"></div><h2>${t}</h2><p>Kartları konuşarak oynuyoruz. Bir büyüğün mikrofona izin versin, sonra yine gel.</p>`, [['TAMAM', 'go', () => this.close(this.over)]]) }); this.rigs = [this.deste.r];
  }
  /** Çıkışa basınca mikrofon kapanır; oyuna dönünce aynı kart yeniden dinlenir */
  say() { wait(60).then(() => this.deste?.dinle()); }
  quit() { Mic.stop(true); super.quit(); }
  close(d) { if (this.dead) return; Mic.stop(true); if (this.tuttu) Kulak.birak(); super.close(d); }
  async bitir() {
    const d = this.deste, n = this.of, ses = d.say('ses'), iki = Kartlar.ikidil(); this.first = d.first;
    await this.finish(d.baslik(), d.say('iyi') === n ? `${n} kartı sırayla söyledin.` : ses ? `${ses} sözü iyi duyamadım, ${ses > 1 ? 'onlar' : 'o'} yanlış sayılmaz.` : 'Kalanları bir dahaki turda yine soracağım.'); if (this.dead) return; const E = $('.end', this.main); E.classList.add('kson');
    $('p', E).after(d.liste(() => this.rigs[0]), ...(iki ? [h(`<p class="kiki">${ICON.star} Bugüne kadar ${iki} kelimeyi iki dilde de söyledin</p>`)] : []));
    const f = $('footer', this.el); f.append(h('<button class="link kyeni">10 KART DAHA</button>')); $('.kyeni', f).onclick = () => { if (this.dead) return; const o = this.onEnd; this.close(true); if (!$('.kazan')) new Kartlar(o); };
  }
}
Object.assign(Kartlar, { N: 10, son: [], // son: bir önceki turun kelimeleri
  /** Aynı anlama gelen İngilizce sözler de doğrudur: “baba” kartında father da dad de */
  ES: { pupil: ['student'], rubber: ['eraser'], headmaster: ['principal'], 'sports hall': ['gym'], 'sitting room': ['living room'], Hello: ['Hi'], Hi: ['Hello'], mother: ['mum'], trousers: ['pants'] } });
