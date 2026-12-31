/* PandaLingo Matematik: soru bankasının ekranları.
   Konular → konunun testleri → on soruluk test. Soruları math/bank.js verir, ders ekranının iskeleti İngilizceyle ortaktır (js/lesson.js).
   Tek cevap hakkı vardır; yanlış yapılan soru testin sonunda yeniden gelir. Süre ve can yoktur, bütün testler baştan açıktır. */
window.MathPractice = (() => {
  'use strict';
  const B = MathBank, Q = MathQuick, OP = /^[+−×÷]$/, ODUL = 15, TEKRAR = 5, SANDIK = 30, EN_COK = 40, SON = 50, TUR = 3;
  const ok_ = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4 7 12l8 8" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const SIL = '<svg viewBox="0 0 37 24" aria-hidden="true"><path d="M2 12 11 3h22v18H11ZM16 8l8 8m-8 0 8-8" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" fill="none"/></svg>';
  const rastgele = () => 1 + Math.floor(Math.random() * 99998);
  /** Konunun simgesi: renkli zeminde beyaz çizim */
  const simge = id => {
    const y = (t, x = 32, b = 47, n = 42) => `<text x="${x}" y="${b}" font-size="${n}">${t}</text>`, c = d => `<path d="${d}" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
    const S = { top: c('M32 14v36M14 32h36'), cik: c('M14 32h36'), car: c('M18 18l28 28M46 18 18 46'), bol: c('M14 32h36') + '<circle cx="32" cy="16" r="5"/><circle cx="32" cy="48" r="5"/>', sdo: c('M6 42h52M14 34v16M32 34v16M50 34v16') + '<path d="M32 28l-8-14a9.300 9.300 0 1 1 16 0Z"/>', prb: y('?', 32, 49, 48), dor: y('+', 19, 30, 30) + y('−', 46, 30, 30) + y('×', 19, 56, 30) + y('÷', 46, 56, 30), say: y('123', 32, 42, 29), rit: c('M8 46q8-26 16 0q8-26 16 0q8-26 16 0'), kes: '<circle cx="32" cy="32" r="23" opacity=".45"/><path d="M32 32V9a23 23 0 0 1 0 46Z"/>', zam: '<circle cx="32" cy="32" r="22" fill="none" stroke="#fff" stroke-width="6"/>' + c('M32 20v12l8 6'), par: '<circle cx="32" cy="32" r="24"/><text x="32" y="44" font-size="34" style="fill:var(--h2)">₺</text>', olc: '<rect x="6" y="20" width="52" height="24" rx="5"/><path d="M15 20v10m8.500-10v7m8.500-7v10m8.500-10v7m8.500-7v10" stroke="var(--h2)" stroke-width="3.500"/>', sek: '<path d="M22 8 39 36H5Z"/><circle cx="43" cy="42" r="15" opacity=".7"/>', gra: '<rect x="9" y="32" width="12" height="22" rx="3"/><rect x="26" y="12" width="12" height="42" rx="3"/><rect x="43" y="24" width="12" height="30" rx="3"/>' };
    return `<svg class="msim" viewBox="0 0 64 64" aria-hidden="true">${S[id] || S.top}</svg>`;
  };

  /* ---------- kayıt ---------- */
  const nesne = x => x && typeof x === 'object' && !Array.isArray(x), tam = x => Number.isSafeInteger(x) && x >= 0 ? x : 0;
  /** lv: seviye → { n: kaç kez bitti, y: yıldız } · son: konu → son 50 ilk cevap ('1101') · y: yanlış künyeleri · h: yarım test · s: açılan sandıklar · g: bugünkü ödüllü tekrar */
  function veri() {
    const d = MathSchool.data(); if (!nesne(d.bank)) d.bank = {}; const b = d.bank; b.v = 1;
    for (const k of ['lv', 'son', 's', 'g']) if (!nesne(b[k])) b[k] = {}; if (!Array.isArray(b.y)) b.y = []; return b;
  }
  const kayit = id => { const x = veri().lv[id]; return { n: tam(x?.n), y: Math.min(3, tam(x?.y)) }; };
  const bitti = id => kayit(id).n > 0, siradaki = k => k.lv.find(l => !bitti(l.id)), hepsi = k => !siradaki(k);
  const yanlislar = () => veri().y.filter(k => typeof k === 'string' && B.ac(k));
  /** Yarım kalan test hâlâ açılabiliyor mu? Bozuk ya da eski kayıt yok sayılır */
  function yarim() {
    const h = veri().h; if (!nesne(h) || !Array.isArray(h.q) || !h.q.length || h.q.length > 60 || typeof h.r !== 'string' || !/^[01]{0,10}$/.test(h.r) || !baslik(h.id)) return null;
    if (!h.q.every(x => Array.isArray(x) && B.ac(x[0]) && B.ac(x[1]) && Number.isInteger(x[2]) && x[2] >= 0 && x[2] <= TUR)) return null; const ilk = h.q.filter(x => !x[2]).length;
    return ilk && ilk <= B.TEST && Number.isInteger(h.i) && h.i > 0 && h.i < h.q.length && h.r.length === Math.min(h.i, ilk) ? h : null;
  }
  const konuOf = id => B.konu(id), baslik = id => id === 'karma' ? 'Karışık test' : id === 'yanlis' ? 'Yanlışlarım' : B.SEV[id]?.ad || (/\.k$/.test(id) && konuOf(id) ? konuOf(id).ad + ' tekrarı' : '');
  const oran = id => { const s = veri().son[id]; return typeof s === 'string' && /^[01]+$/.test(s) ? { n: s.length, p: Math.round([...s].filter(x => x === '1').length / s.length * 100) } : null; };
  /** Karışık test yalnızca çalıştığı testlerden sorar */
  const bilinen = () => { const l = Object.keys(B.SEV).filter(bitti); return l.length > 1 ? l : ['top.1', 'cik.1']; };

  /* ---------- konular ---------- */
  let yer = null, kaydir = 0;
  const yildiz = (n, of = 3) => `<i class="myil" aria-label="${n} yıldız">${Array.from({ length: of }, (_, i) => `<span${i < n ? ' class="on"' : ''}>${ICON.star}</span>`).join('')}</i>`;
  const nav = sol => `<nav>${sol}<b>${ICON.bamboo}<span>${D.bamboo}</span></b><button class="mx-icon" data-options aria-label="Ayarlar ve veli paneli">${ICON.gear}</button></nav>`;
  function ev() {
    yer = null; const h = yarim(), y = yanlislar().length, K = B.KONU, toplam = k => k.lv.filter(l => bitti(l.id)).length;
    const el = MathSchool.draw(`<div class="mx-world mbanka">${nav('<button class="mx-switch" data-subject-switch>Ders değiştir</button>')}
      <div class="mx-field"><div class="mev">
        <div class="mbas"><div class="mx-panda"></div><h1>Hangi konuyu çalışalım?</h1></div>
        ${h ? `<button class="mser mdevam" data-devam><span class="msi">${ICON.retry}</span><span><b>Kaldığın yerden devam et</b><small>${esc(baslik(h.id))}</small></span></button>` : ''}
        <div class="mikili"><button class="mser hue-plum" data-karma><span class="msi">${ICON.star}</span><span><b>Karışık test</b><small>10 soru</small></span></button>
        <button class="mser hue-berry" data-yanlis><span class="msi">${ICON.target}</span><span><b>Yanlışlarım</b><small>${y + ' soru'}</small></span></button></div>
        ${B.GRUP.map((g, i) => `<h2>${g}</h2><div class="mkonular">${K.filter(k => k.grup === i).map(k => { const n = toplam(k); return `<button class="mkonu hue-${k.hue}" data-konu="${k.id}" aria-label="${k.ad}, ${k.lv.length} testten ${n} tanesi bitti"><span class="msi">${simge(k.id)}</span><b>${k.ad}</b><span class="mdol"><i style="width:${n / k.lv.length * 100}%"></i></span><small>${n} / ${k.lv.length}</small></button>`; }).join('')}</div>`).join('')}
      </div></div></div>`);
    ortak(el); $('[data-subject-switch]', el).onclick = Subjects.home; const f = $('.mx-field', el); f.scrollTop = kaydir; f.onscroll = () => kaydir = f.scrollTop;
    $('[data-devam]', el)?.addEventListener('click', devam); $('[data-karma]', el).onclick = () => basla('karma');
    $('[data-yanlis]', el).onclick = () => yanlislar().length ? basla('yanlis') : toast('Yanlış yaptığın sorular burada birikir.');
    $$('[data-konu]', el).forEach(b => b.onclick = () => konu(b.dataset.konu));
  }
  const ortak = el => { $('[data-options]', el).onclick = settings; };
  /** Konunun testleri: yuvarlak duraklar, sonunda sandık ve konu tekrarı */
  function konu(id, yeni) {
    const k = B.KONU.find(k => k.id === id); if (!k) return ev(); yer = id; const s = siradaki(k), acik = hepsi(k), alindi = !!veri().s[id], simdi = s?.id || (alindi ? '' : 'sandik'), X = [0, .62, .3, -.45, -.62, -.1, .5, .2];
    const durak = (i, cls, icon, ad, yz, d) => `<div class="nwrap" style="--x:${X[i % 8]}"><button class="node ${cls}" data-t="${d}" aria-label="${esc(ad)}${yz == null ? '' : `, ${yz} yıldız`}"><span class="face">${icon}</span>${cls.includes('now') ? `<span class="ring"></span><span class="start">${d === 'sandik' ? 'AÇ' : 'BAŞLA'}</span>` : ''}</button><span class="mad"><b>${esc(ad)}</b>${yz == null ? '' : yildiz(yz)}</span></div>`;
    const el = MathSchool.draw(`<div class="mx-world mbanka hue-${k.hue}">${nav(`<button class="mx-icon" data-map aria-label="Konulara dön">${ok_}</button>`)}
      <div class="mx-field"><div class="unit mkon"><div class="ubar"><span><small>${k.lv.filter(l => bitti(l.id)).length} / ${k.lv.length} TEST</small><b>${k.ad}</b></span><span class="msi">${simge(id)}</span></div>
      <div class="trail">${k.lv.map((l, i) => { const r = kayit(l.id); return durak(i, (r.n ? 'done' : '') + (simdi === l.id ? ' now' : ''), r.n ? ICON.ok : `<b class="mno">${i + 1}</b>`, l.kisa, r.y, l.id); }).join('')}
      ${durak(k.lv.length, 'chest' + (alindi ? ' done' : acik ? ' now' : ' lock'), ICON.chest, 'Sandık', null, 'sandik')}${durak(k.lv.length + 1, 'exam' + (bitti(id + '.k') ? ' done' : ''), ICON.cup, 'Konu tekrarı', kayit(id + '.k').y, id + '.k')}</div></div></div></div>`);
    ortak(el); $('[data-map]', el).onclick = ev;
    $$('[data-t]', el).forEach(b => b.onclick = () => { const t = b.dataset.t; if (t !== 'sandik') return basla(t); if (alindi) return toast('Bu sandığı açtın!'); if (!acik) return toast(`Sandık için ${k.lv.filter(l => !bitti(l.id)).length} test daha bitir.`); sandik(k); });
    const f = $('.mx-field', el), n = $(yeni ? `[data-t="${yeni}"]` : '.now', el); if (n) { const a = n.getBoundingClientRect(), b = f.getBoundingClientRect(); if (a.bottom + 60 > b.bottom) f.scrollTop = a.top - b.top - b.height * .45; }
    if (yeni && n && !calm.matches) $$('.on', n.parentNode).forEach((e, i) => e.animate([{ transform: 'scale(0) rotate(-90deg)' }, { transform: 'scale(1.5)' }, { transform: 'none' }], { duration: 520, delay: 250 + i * 160, easing: spring, fill: 'backwards' }));
  }
  const sandik = k => openChest({ id: k.id, gain: SANDIK, kayit: () => { veri().s[k.id] = 1; }, son: () => konu(k.id) });

  /* ---------- test ---------- */
  function basla(id) {
    const lv = B.SEV[id], tek = konuOf(id); if (!baslik(id)) return ev();
    const h = yarim(); if (h?.id === id) return devam();
    if (lv && !bitti(id) && full()) { konus(TEACH.limit); return sheet('<div class="rig-l" data-rig="happy"></div><h2>Bugünlük yeter!</h2><p>Bitirdiğin testleri ve yanlışlarını yine çalışabilirsin.</p>', [['Bir test daha (büyüğünle)', 'go', () => gate(() => { const t = Store.today(); t.free = (t.free || 0) + 1; Store.save(); setTimeout(() => basla(id), 250); })], ['Kapat', 'link']]); }
    const t = rastgele(), K = lv ? B.test(id, t) : id === 'karma' ? B.karma(bilinen(), t) : id === 'yanlis' ? yanlislar().slice(0, B.TEST) : B.karma(tek.lv.map(l => l.id), t);
    ac(id, { q: K.map(k => [id === 'yanlis' ? B.yine(k, 2) || k : k, k, 0]) });
  }
  const devam = () => { const h = yarim(); h ? ac(h.id, h) : ev(); };
  const ac = (id, h) => { const k = konuOf(id); if (k) yer = k.id; if ($('section.lesson')) return; new Test(id, h); };
  const konus = (t, o) => D.set.narrate === false ? wait(900) : Sound.say('panda', 'tr', t, o);
  /** Test bitince ya da bırakılınca: geldiği sayfa */
  const ciz = yeni => yer ? konu(yer, yeni) : ev();

  class Test extends Lesson {
    constructor(id, h) {
      super({ steps: [], title: baslik(id), noSpeak: true, onEnd: r => ciz(r && r.id) });
      this.M = id; this.el.classList.add('mat', 'hue-' + (konuOf(id)?.hue || (id === 'yanlis' ? 'berry' : 'plum')));
      this.queue = h.q.map(([k, src, n]) => ({ type: 'mat', k, src, n })); this.i = tam(h.i); this.r = h.r || ''; this.combo = tam(h.c); this.best = Math.max(this.combo, tam(h.b)); this.duzelen = tam(h.d);
      this.ilk = this.queue.filter(s => !s.n).length; this.total = this.ilk; this.done = this.say(); this.halfDone = this.done >= this.total / 2; this.retryNote = this.i > this.ilk;
      this.basildi = e => { if (this.tus && !this.locked && !$('.sheet') && !e.ctrlKey && !e.metaKey && !e.altKey) this.tus(e); }; addEventListener('keydown', this.basildi);
      this.bar(); this.next();
    }
    /** Kapanan soru: doğru bilinen ya da üç kez denenen. Geri dönecek olanlar çubukta bekler */
    say() { return this.i - this.queue.slice(0, this.i).filter(s => this.donecek(s)).length; }
    donecek(s) { return this.queue.some(x => x.src === s.src && x.n === s.n + 1); }
    tick() { const s = Math.max(0, Math.min(240, (Store.clock() - this.t0) / 1000)), t = Store.today(); this.t0 = Store.clock(); MathSchool.data().seconds = (MathSchool.data().seconds || 0) + s; t.mathSecs = (t.mathSecs || 0) + s; }
    keep() { if (!this.M || this.res) return; this.tick(); if (this.i > 0 && this.i < this.queue.length) veri().h = { id: this.M, q: this.queue.map(s => [s.k, s.src, s.n]), i: this.i, r: this.r, c: this.combo, b: this.best, d: this.duzelen }; else if (this.i) delete veri().h; }
    soyle(t, o) { return konus(t, o); }
    async next() {
      if (!this.M || this.dead) return; Sound.stop(); this.el.classList.remove('res-ok', 'res-no', 'res-soft'); $$('.combo', this.el).forEach(x => x.remove()); this.tus = null;
      if (this.i >= this.queue.length) return this.finish();
      const s = this.queue[this.i];
      if (!s.n && !this.halfDone && this.done >= this.total / 2) { this.halfDone = true; await this.cheer(); if (this.dead) return; }
      if (s.n && !this.retryNote) { this.retryNote = true; await this.cheer('Yanlışlarımızı düzeltelim', 'retry', 'think'); if (this.dead) return; }
      this.s = s; this.locked = false; this.helped = false; this.rig = this.answer = this.onGo = null; const q = s.q = B.kur(s.k), old = this.main.lastElementChild;
      const box = this.box = h(`<div class="step t-mat m-${q.kind}">${s.n ? `<div class="badge again">${ICON.retry} BİR DAHA</div>` : ''}<h2><span>${esc(q.prompt)}</span><button class="mipucu" type="button">İpucu</button></h2><div class="msoru"><div class="mgor">${q.story ? `<p class="moyku${/\p{L}/u.test(q.story) ? '' : ' mislem'}">${Q.lines(q.story)}${q.sor ? ` <b class="msor">${esc(q.sor)}</b>` : ''}</p>` : ''}${q.ust ? tablo(q.ust) : ''}${q.pic ? `<div class="mresim" style="--o:${enboy(q.pic)}">${q.pic}</div>` : ''}</div><div class="mis"></div></div></div>`);
      $('.mipucu', box).onclick = () => { if (this.locked) return; this.helped = true; sheet(`<h2>İpucu</h2><p>${esc(q.hint)}</p>${q.aid ? `<div class="mresim" style="--o:${enboy(q.aid)}">${q.aid}</div>` : ''}`, [['TAMAM', 'go']]); };
      this.setGo('KONTROL ET', false); this.goster = CEVAP[q.kind](this, q, $('.mis', box), $('.mgor', box)); [...this.main.children].forEach(c => c !== old && c.remove()); this.main.append(box); sigdir(box);
      const T = calm.matches || !old ? 0 : 330; if (old) { sfx('slide'); old.classList.add('leaving'); if (T) { old.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateX(-105%)', opacity: .2 }], { duration: T, easing: 'cubic-bezier(.5,0,.3,1)' }).onfinish = () => old.remove(); box.animate([{ transform: 'translateX(105%)' }, { transform: 'none' }], { duration: T, easing: 'cubic-bezier(.4,0,.1,1)' }); } else old.remove(); }
      this.idle();
    }
    async result(v) {
      if (this.dead || this.locked) return; this.locked = true; clearTimeout(this.idleT); Sound.stop(); const s = this.s, q = s.q, ok = q.check(v).ok, b = veri(), temiz = ok && !this.helped; $$('button', this.main).forEach(x => x.disabled = true);
      if (!s.n) {
        this.r += temiz ? 1 : 0; const k = q.konu; b.son[k] = ((typeof b.son[k] === 'string' ? b.son[k] : '') + (temiz ? 1 : 0)).slice(-SON);
        if (!ok) b.y = [...b.y.filter(x => x !== s.src), s.src].slice(-EN_COK); else if (temiz && this.M === 'yanlis') b.y = b.y.filter(x => x !== s.src);
      } else if (ok) this.duzelen++;
      if (temiz) { this.combo++; this.best = Math.max(this.best, this.combo); } else if (!ok) this.combo = 0;
      const geri = !ok && s.n < TUR; if (geri) this.queue.push({ type: 'mat', k: B.yine(s.src, s.n + 1) || s.src, src: s.src, n: s.n + 1 }); else this.done++; this.i++; this.bar(); this.keep(); Store.save();
      this.goster(ok, v); const seri = temiz && this.combo % 5 === 0, box = this.box;
      if (ok) { sfx('correct', 1 + Math.min(8, this.combo) * .012); Haptic('ok'); if (!calm.matches) $$('.good', box).forEach((e, i) => e.animate([{ transform: 'none' }, { transform: 'translateY(-12px) scale(1.05)' }, { transform: 'none' }], { duration: 460, delay: i * 55, easing: spring })); }
      else { sfx('wrong'); Haptic('bad'); if (!calm.matches) box.animate([0, -9, 8, -5, 3, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 330 }); }
      const dogru = q.full || (q.kind === 'build' ? denklem(q, q.solution) : ''), kisa = q.because.replace(/[.\s]/g, '') === dogru.replace(/[.\s]/g, ''); // aynı işlem alt alta iki kez yazmasın
      $('.msg', this.panel).innerHTML = `<div class="mhead">${ok ? ICON.ok : ICON.no}<b>${esc(pick(ok ? PRAISE : OOPS))}</b></div>${ok ? '' : `<p><small>Doğrusu:</small> <b>${esc(dogru)}</b></p>${kisa ? '' : `<p class="mneden">${esc(q.because)}</p>`}${q.why && innerHeight > 640 && !q.show ? `<div class="mresim" style="--o:${enboy(q.why)}">${q.why}</div>` : ''}`}`;
      this.panel.dataset.k = ok ? 'ok' : 'no'; this.el.classList.add(ok ? 'res-ok' : 'res-no'); this.setGo(ok ? 'DEVAM ET' : 'ANLADIM', true, ok ? '' : 'coral'); const t = performance.now(); this.onGo = () => { if (performance.now() - t < 260) return; this.onGo = null; this.next(); };
      this.lift(q.kind === 'line' ? '.mdogru' : '.good, .bad', 14); if (ok) FX.leaves(Math.min(this.panel.getBoundingClientRect().top + 30, innerHeight - 120));
      if (seri) { this.bigCombo(); await wait(900); if (this.locked && this.s === s && this.combo <= 10) konus(this.combo === 5 ? SAY.combo5 : SAY.combo10, { rig: face(this, 'panda') }); }
    }
    quit() {
      Sound.stop(); if (this.res || this.dead || !this.i) return this.close();
      sheet('<div class="rig-l" data-rig="oops"></div><h2>Gitmek mi istiyorsun?</h2><p>Kaldığın yer saklı kalır. Sonra buradan devam edersin.</p>', [['TESTE DEVAM', 'go'], ['Çık', 'link coral-t', () => this.close()]]);
    }
    close(r = this.res) { removeEventListener('keydown', this.basildi); super.close(r); }
    /** Sonuç ekran açılmadan kaydedilir */
    async finish() {
      if (this.dead) return; this.tick(); this.dead = true; this.go.hidden = true; this.p = 100; this.bar(); const b = veri(), T = Store.today(), id = this.M, n = this.ilk, iyi = [...this.r].filter(x => x === '1').length, lv = !!konuOf(id), e = kayit(id), ilk = !!B.SEV[id] && !e.n, y = iyi === n ? 3 : iyi * 10 >= n * 8 ? 2 : 1;
      delete b.h; if (b.g.d !== Store.day()) b.g = { d: Store.day(), n: 0 }; const gain = ilk ? ODUL + (y === 3 ? 5 : 0) : tam(b.g.n) < 3 ? TEKRAR : 1; if (!ilk) b.g.n = tam(b.g.n) + 1; else T.mathN = (T.mathN || 0) + 1;
      if (lv) b.lv[id] = { n: e.n + 1, y: Math.max(e.y, y) }; D.bamboo += gain; this.res = { id: lv ? id : '', gain, iyi, n, y }; Store.save();
      const duz = this.duzelen, hata = [...this.r].filter(x => x === '0').length; this.el.classList.add('ending');
      this.main.replaceChildren(h(`<div class="end msonuc"><div class="rig-xl"></div>${lv ? yildiz(y) : ''}<h1>${y === 3 ? 'Mükemmel!' : y === 2 ? 'Harika iş!' : 'Test bitti!'}</h1><p>${y === 3 ? 'Hiç hata yapmadın.' : `${n} sorudan ${iyi} tanesini ilk seferde bildin.${duz ? ` ${duz} yanlışını düzelttin.` : ''}`}</p><div class="stats"><div class="stat s1"><small>BAMBU</small><b>${ICON.bamboo}<span>0</span></b></div><div class="stat s2"><small>İLK DENEME</small><b>${ICON.target}<span>0</span></b></div><div class="stat s3"><small>EN UZUN SERİ</small><b>${ICON.star}<span>0</span></b></div></div></div>`));
      const r = new Rig($('.rig-xl', this.main), 'panda', D.wear); r.play(y > 1 ? 'cheer' : 'happy', 4.6, 'clap'); sfx('fanfare'); Haptic('win'); if (y > 1) FX.rain(); const st = $$('.stat', this.main); st.forEach(x => x.style.opacity = 0);
      if (!calm.matches) $$('.myil .on', this.main).forEach((x, i) => { x.animate([{ transform: 'scale(0) rotate(-120deg)' }, { transform: 'scale(1.6)' }, { transform: 'none' }], { duration: 560, delay: 300 + i * 220, easing: spring, fill: 'backwards' }); setTimeout(() => sfx('star', 1 + i * .12), 300 + i * 220); }); await wait(calm.matches ? 200 : 1000);
      for (const [k, v, o] of [[0, gain, {}], [1, iyi, { post: ' / ' + n }], [2, this.best, {}]]) { st[k].style.opacity = 1; if (!calm.matches) st[k].animate([{ transform: 'scale(.3)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: spring }); sfx('pop', 1 + k * .12); await countUp($('span', st[k]), v, { ms: 420, ...o }); sfx('stat', 1 + k * .122); Haptic('drop'); await wait(100); }
      konus(y === 3 ? SAY.perfect : hata && !duz ? SAY.retry : SAY.done, { rig: r }); this.setGo('BAMBULARI AL', true); this.onGo = async () => { this.onGo = null; this.go.disabled = true; await flyBamboo($('.s1', this.main), $('.purse', this.el), gain); await wait(200); this.close(this.res); };
    }
  }
  const enboy = svg => { const m = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg); return m ? (m[1] / m[2]).toFixed(3) : 2; };
  const denklem = (q, v) => { let k = 0; return q.ask.map(x => x === null ? v[k++] : x).join(' '); };
  /** Soru ekrana sığana kadar önce resim, sonra tuşlar küçülür */
  function sigdir(box) {
    const m = $('.msoru', box), cok = () => { if (m.scrollHeight - m.clientHeight > 1 || box.scrollHeight - box.clientHeight > 1) return true; const a = m.getBoundingClientRect(); return $$('.mgor>*,.mis>*', m).some(e => { const b = e.getBoundingClientRect(); return b.height && (b.top < a.top - 1 || b.bottom > a.bottom + 1 || b.right > innerWidth); }); }; if (!m) return; // ortalanan içeriğin üstten taşması scrollHeight'a yansımaz
    box.classList.add('olc'); // hareketi azaltınca her özellik 0,01 sn geçişli; geçiş sürerken ölçü eski boyu verir
    for (const c of [[], ['tight'], ['tight', 'dar']]) { box.classList.remove('tight', 'dar'); box.classList.add(...c); for (let f = 1; f > [.86, .5, .3][c.length]; f -= .06) { m.style.setProperty('--f', f.toFixed(2)); if (!cok()) return box.classList.remove('olc'); } }
    box.classList.remove('olc');
  }

  /* ---------- cevap yolları ---------- */
  const yaz_ = x => esc(x).replace(/−/g, '<span class="eksi">−</span>'); // Fredoka'da eksi yok, yedek yazı ince kalıyor
  const isaret = { '+': 'art', '−': 'eks', '×': 'car', '÷': 'bol' }, goz = (x, bos) => x === null ? bos() : `<span class="${OP.test(x) ? 'mop o-' + isaret[x] : x === '=' ? 'mop' : typeof x === 'number' || /^\d/.test(x) ? 'mrak' : 'msoz'}">${yaz_(x)}</span>`;
  const kur = (l, bos, dizi) => `<div class="mdenk${dizi ? ' mdizi' : ''}${l.length > 6 ? ' uzun' : ''}">${l.map(x => goz(x, bos)).join('')}</div>`;
  /** İçinde işaret olmayan sayı sırası: her sayı kendi kutusunda durur, yoksa 2 4 6 8 yan yana 2468 okunur */
  const dizimi = q => !!q.ask && q.ask.length > 2 && typeof q.solution === 'number' && q.ask.every(x => x === null || typeof x === 'number');
  const tablo = (t, bos = () => '') => `<table class="mtablo">${t.map(r => `<tr><th scope="row">${esc(r[0])}</th>${r.slice(1).map(x => `<td>${x === null ? bos() : esc(x)}</td>`).join('')}</tr>`).join('')}</table>`;
  const YUVA = () => '<output class="myuva" aria-live="polite" aria-label="Cevabın"></output>', tikla = (L, b, f) => { b.type = 'button'; b.onclick = () => { if (L.locked || b.disabled) return; f(); }; };
  const isle = (e, iyi) => { e.classList.remove('sel'); e.classList.add(iyi ? 'good' : 'bad'); };
  /** Her cevap yolu ekranı kurar ve “sonucu göster” işlevini döndürür */
  const CEVAP = {
    pick(L, q, is, gor) {
      if (q.ask) gor.insertAdjacentHTML('beforeend', kur(q.ask, YUVA, dizimi(q))); if (q.table) gor.insertAdjacentHTML('beforeend', tablo(q.table, YUVA));
      const uzun = q.choices.some(c => String(c).length > 14), buyuk = q.buyuk; is.innerHTML = `<div class="opts mopt${q.show ? ' mkart' : ''}${q.choices.length > 3 ? ' dort' : ''}${uzun ? ' muz' : ''}${buyuk ? ' uclu' : ''}">${q.choices.map(c => `<button class="opt"${q.show ? ` aria-label="${esc(q.label?.(c) || c)}"` : ''}>${q.show ? q.show(c) : yaz_(c)}</button>`).join('')}</div>`;
      const O = $$('.opt', is), yuva = $('.myuva', gor); O.forEach((b, i) => { b.setAttribute('aria-pressed', 'false'); tikla(L, b, () => { O.forEach(x => { x.classList.toggle('sel', x === b); x.setAttribute('aria-pressed', x === b); }); sfx('tap'); Haptic('tap'); L.ready(() => q.choices[i]); }); });
      return (ok, v) => { O.forEach((b, i) => { if (q.check(q.choices[i]).ok) isle(b, true); else if (q.choices[i] === v) isle(b, false); }); if (yuva) { yuva.textContent = v; isle(yuva, ok); } };
    },
    type(L, q, is, gor) {
      const cok = q.solution >= 100 ? 3 : 2; gor.insertAdjacentHTML('beforeend', q.table ? tablo(q.table, YUVA) : kur(q.ask || [null, ...(q.unit ? [q.unit] : [])], YUVA, dizimi(q)));
      is.innerHTML = `<div class="mtus">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button class="key">${n}</button>`).join('')}<i></i><button class="key">0</button><button class="key msil" aria-label="Sil">${SIL}</button></div>`;
      const y = $('.myuva', gor), K = $$('.key', is); let d = ''; y.classList.add('cur');
      const yaz = k => { if (k === 'sil') d = d.slice(0, -1); else if (d === '0') d = k; else if (d.length < cok) d += k; else return; y.textContent = d; y.classList.toggle('full', !!d); sfx(k === 'sil' ? 'back' : 'tap'); Haptic('tap'); d ? L.ready(() => +d) : L.setGo('KONTROL ET', false); };
      K.forEach(b => tikla(L, b, () => yaz(b.classList.contains('msil') ? 'sil' : b.textContent))); L.tus = e => { if (/^\d$/.test(e.key)) yaz(e.key); else if (e.key === 'Backspace') { e.preventDefault(); yaz('sil'); } };
      return ok => { y.classList.remove('cur'); isle(y, ok); };
    },
    build: (L, q, is, gor) => taslar(L, q, is, gor, q.ask),
    trail: (L, q, is, gor) => taslar(L, q, is, gor, q.solution.map(() => null), true),
    line(L, q, is, gor) {
      if (q.ask) gor.insertAdjacentHTML('beforeend', kur(q.ask, YUVA)); const n = q.count, val = i => q.from + i * q.step, etiket = i => q.labels === 'all' || (Array.isArray(q.labels) ? q.labels.includes(val(i)) : i === 0 || i === n), bas = q.marks?.length ? Math.round((q.marks[0] - q.from) / q.step) : 0;
      is.innerHTML = `<div class="mdogru${n > 5 ? ' sik' : ''}" role="slider" tabindex="0" aria-label="Sayı doğrusu" aria-valuemin="${val(0)}" aria-valuemax="${val(n)}"><div class="mray">${Array.from({ length: n + 1 }, (_, i) => `<i style="left:${100 * i / n}%"${etiket(i) ? ' class="et"' : ''}>${etiket(i) ? `<b>${val(i)}</b>` : ''}</i>`).join('')}<span class="mdolu"></span><span class="mpin"></span></div></div>`;
      const box = $('.mdogru', is), ray = $('.mray', is), pin = $('.mpin', is), dolu = $('.mdolu', is), yuva = $('.myuva', gor); let at = bas, tut = null;
      const boya = () => { pin.style.left = 100 * at / n + '%'; dolu.style.left = 100 * Math.min(at, bas) / n + '%'; dolu.style.width = 100 * Math.abs(at - bas) / n + '%'; box.setAttribute('aria-valuenow', val(at)); };
      const git = i => { if (L.locked) return; i = Math.max(0, Math.min(n, i)); const ayni = i === at; at = i; boya(); if (!ayni) { sfx('tick'); Haptic('tick'); } L.ready(() => val(at)); }, surukle = e => { const r = ray.getBoundingClientRect(); git(Math.round((e.clientX - r.left) / r.width * n)); };
      box.onpointerdown = e => { if (tut !== null || e.button || L.locked) return; tut = e.pointerId; try { box.setPointerCapture(tut); } catch (_) {} pin.classList.add('tut'); surukle(e); }; box.onpointermove = e => { if (e.pointerId === tut) surukle(e); }; box.onpointerup = box.onpointercancel = box.onlostpointercapture = e => { if (e.pointerId === tut) { tut = null; pin.classList.remove('tut'); } };
      box.onkeydown = e => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); git(at + d); } }; boya();
      return ok => { isle(pin, ok); const c = Math.round((q.solution - q.from) / q.step), I = $$('i', ray); if (!$('b', I[c])) I[c].innerHTML = `<b>${q.solution}</b>`; I[c].classList.add('et', 'dogrusu'); I.forEach((e, i) => { if (n > 5 && i !== c && Math.abs(i - c) < 2) $('b', e)?.remove(); }); if (yuva) { yuva.textContent = val(at); isle(yuva, ok); } };
    }
  };
  /** Taş dizme: dokunulan taş sıradaki uygun boşluğa gider, boşluktaki taşa dokununca geri döner. İşaret taşı işaret boşluğuna gider */
  function taslar(L, q, is, gor, ask, sira) {
    const op = q.solution.map(x => OP.test(x)), Y = q.solution.map(() => null); let k = 0;
    gor.insertAdjacentHTML('beforeend', kur(ask, () => `<button class="myuva${op[k] ? ' yis' : ''}" aria-label="${++k}. boşluk${op[k - 1] ? ', işaret' : ''}"></button>`, sira)); is.innerHTML = `<div class="bank mbank">${q.tiles.map((x, i) => `${i && q.tiles.length > 5 && OP.test(x) && !OP.test(q.tiles[i - 1]) ? '<i class="kir"></i>' : ''}<button class="tile${OP.test(x) ? ' mop o-' + isaret[x] : ''}">${yaz_(x)}</button>`).join('')}</div>`;
    const S = $$('.myuva', gor), Ts = $$('.tile', is), boya = () => { S.forEach((e, i) => { const t = Y[i]; e.innerHTML = t === null ? '' : yaz_(q.tiles[t]); e.className = 'myuva' + (op[i] ? ' yis' : '') + (t === null ? '' : ' full' + (OP.test(q.tiles[t]) ? ' mop o-' + isaret[q.tiles[t]] : '')); }); Ts.forEach((e, i) => { const gitti = Y.includes(i); e.classList.toggle('gone', gitti); e.disabled = gitti; }); Y.includes(null) ? L.setGo('KONTROL ET', false) : L.ready(() => Y.map(i => q.tiles[i])); };
    S.forEach((e, i) => tikla(L, e, () => { if (Y[i] === null) return; Y[i] = null; sfx('back'); boya(); }));
    Ts.forEach((e, i) => tikla(L, e, () => { const o = OP.test(q.tiles[i]); let j = Y.findIndex((x, n) => x === null && op[n] === o); if (j < 0 && o && op.includes(true)) j = op.indexOf(true); /* öteki işaret seçilince yer değiştirir */ if (j < 0) { sfx('back', .8); return; } Y[j] = i; sfx('tap'); Haptic('drop'); boya(); }));
    return ok => S.forEach(e => isle(e, ok));
  }
  addEventListener('resize', () => { const b = $('.mat .step:last-child'); if (b) requestAnimationFrame(() => sigdir(b)); });

  /* ---------- dışarıya ---------- */
  /** Veli paneli bir test ya da okul konusu ister */
  const ac_ = k => { if (B.KONU.some(x => x.id === k)) return konu(k); const l = B.SEV[k] ? k : (B.KAZANIM[k] || []).find(x => !bitti(x)) || B.KAZANIM[k]?.[0]; if (!l) return ev(); yer = B.SEV[l].konu; konu(yer); basla(l); };
  /** Ders seçim kartının yazısı */
  const ozet = () => { const h = yarim(), n = Object.keys(B.SEV).filter(bitti).length; return { topic: h ? baslik(h.id) : 'Toplama, çıkarma, problemler', devam: !!h || n > 0 }; };
  return { ev, konu, basla, ciz, ac: ac_, ozet, kayit, oran, yanlislar, veri, yarim, get yer() { return yer; } };
})();
