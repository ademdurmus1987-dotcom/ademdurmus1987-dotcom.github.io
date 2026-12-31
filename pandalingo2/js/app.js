/* Ana uygulama: yol haritası, sekmeler, dolap, albüm, görevler */
const D = Store.d; let tab = 'path', rigs = [];
const applyTheme = () => { const t = D.set.theme; document.documentElement.dataset.theme = t === 'auto' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : t; const yeniMevsim = Mevsim.kur(); $('meta[name=theme-color]').content = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim(); if ($('.place')) { const y = $('#view').scrollTop; render(); $('#view').scrollTop = y; } else if ($('.mx-field')) { const y = $('.mx-field').scrollTop; MathPractice.ciz(); $('.mx-field').scrollTop = y; } else if (yeniMevsim && $('.choose') && !$('.sheet')) Subjects.home(); else if ($('.page.wear')) render(); }; // manzaranın gündüzü ve gecesi ayrı çizilir
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', applyTheme);

/* iPad'de ana ekrandan açılınca sayfa durum çubuğu kadar kısa kalır ve altta zaten boşluk olur; ana ekran çizgisi için bir de pay bırakma */
const fit = () => { const fx = $('#fx'); if (!fx) return; /* dosyası inmeyen açılışta sayfanın yerini uyarı ekranı alır (index.html) */ const S = [screen.width, screen.height].sort((a, b) => a - b), r = fx.getBoundingClientRect(), dik = r.height > r.width, gap = (dik ? S[1] : S[0]) - r.height, on = Mic.apple && (navigator.standalone || matchMedia('(display-mode: standalone)').matches) && Math.round(r.width) === (dik ? S[0] : S[1]) && gap >= 16 && gap <= 60; if (on) document.documentElement.style.setProperty('--sb', '0px'); else document.documentElement.style.removeProperty('--sb'); };
new ResizeObserver(fit).observe($('#fx')); fit();
/* Dokunuş hissi: her düğme aynı sesi verir, titreşir; basınca küçülür, bırakınca yaylanarak büyür */
const Press = { b: null, a: null, t: 0,
  down(b) { this.up(); if (calm.matches) return; this.b = b; this.t = performance.now(); this.k = b.offsetWidth > 200 ? .94 : .87; this.a = b.animate([{ scale: 1 }, { scale: this.k }], { duration: 80, easing: 'ease-out', fill: 'forwards' }); },
  twin(b) { // dokununca ekran yeniden çizildiyse aynı düğmenin yenisini bul
    if (b.isConnected) return b; const k = ['k', 'v', 'w', 'i'].find(x => b.dataset[x]); return k ? $$(`button[data-${k}]`).find(x => x.dataset[k] === b.dataset[k]) : null; },
  up() { const { b, a, k, t } = this; if (!b) return; this.b = null; const big = 1 + (1 - k) * .75, small = 1 - (1 - k) * .22; // çok kısa dokunuşta da küçülme görünsün
    setTimeout(() => { const n = this.twin(b); if (n) n.animate([{ scale: k }, { scale: big, offset: .4 }, { scale: small, offset: .7 }, { scale: 1 }], { duration: 340, easing: 'ease-out' }); a.cancel(); }, Math.max(24, 80 - (performance.now() - t))); } };
addEventListener('pointerdown', e => { Sound.boot(); const b = e.target.closest('button'); if (!b || b.disabled) return; sfx('lift'); Haptic('tap'); Press.down(b); }, { capture: true, passive: true });
for (const x of ['pointerup', 'pointercancel', 'blur']) addEventListener(x, () => Press.up(), { capture: true, passive: true });
addEventListener('keydown', () => Sound.boot(), { capture: true });
document.addEventListener('visibilitychange', () => { if (document.hidden) { Sound.stop(); Mic.stop(true); } else if (Sound.ctx) Sound.ctx.resume(); });
document.addEventListener('contextmenu', e => { if (!e.target.closest('input')) e.preventDefault(); });

/* Alttan açılan pencere */
function sheet(html, buttons = [], { onClose } = {}) {
  const prev = document.activeElement, s = h(`<div class="sheet"><div class="sbox" role="dialog" aria-modal="true" tabindex="-1"><i class="grab"></i>${html}<div class="sbtns"></div></div></div>`), box = $('.sbox', s), close = () => { s.classList.add('bye'); setTimeout(() => s.remove(), 220); removeEventListener('keydown', key); prev && prev.isConnected && prev.focus({ preventScroll: true }); };
  const key = e => { if (e.key === 'Escape') { close(); onClose && onClose(); } if (e.key === 'Tab') { const f = $$('button:not(:disabled),input', box); if (!f.length) return; if (e.shiftKey && document.activeElement === f[0]) { f.at(-1).focus(); e.preventDefault(); } else if (!e.shiftKey && document.activeElement === f.at(-1)) { f[0].focus(); e.preventDefault(); } } }; addEventListener('keydown', key);
  buttons.forEach(([t, c, f]) => { const b = h(`<button class="${c.startsWith('link') ? c : 'btn ' + c}">${t}</button>`); b.onclick = () => { if (f && f(s) === false) return; close(); }; $('.sbtns', s).append(b); });
  s.addEventListener('click', e => { if (e.target === s) { close(); onClose && onClose(); } }); $('#app').append(s); $$('[data-rig]', s).forEach(x => new Rig(x, x.dataset.who || 'panda', x.dataset.who ? {} : D.wear).play(x.dataset.rig)); box.focus({ preventScroll: true }); s.close = close; return s;
}
const toast = t => { const e = h(`<div class="toast" role="status">${esc(t)}</div>`); $('#app').append(e); setTimeout(() => e.remove(), 2300); };

/* ---------- Yol ---------- */
/** Bölümün durakları: dersler, aralarda sandık, hikâye, bölüm sonu */
function nodesOf(u) { const n = []; u.lessons.forEach((l, i) => { n.push({ k: 'lesson', id: l.id, l, u }); if (i % 3 === 2 && i < u.lessons.length - 1) n.push({ k: 'chest', id: u.id + 'c' + i, u }); }); n.push({ k: 'story', id: u.id + 's', u }, { k: 'exam', id: u.id + 'x', u }); return n; }
const NODES = new Map(UNITS.map(u => [u, nodesOf(u)])), ALL = [...NODES.values()].flat(); const isDone = n => !!D.done[n.id];
const currentNode = () => ALL.find(n => !isDone(n));
/** En ileride bitirilen duraktan sonraki durak. Bitmiş temaya yeni ders eklenince önce o ders önerilir ama çocuğun kaldığı yer de açık kalır */
const frontier = () => ALL[ALL.map(isDone).lastIndexOf(true) + 1];
const unlocked = n => D.set.unlock || isDone(n) || n === currentNode() || n === frontier();
const X = [0, .52, .8, .52, 0, -.52, -.8, -.52];

function header() { $('#top').innerHTML = `<button class="stat-b" data-t="sun" aria-label="Güneşli günler: ${Store.streak()}">${ICON.sun}<b>${Store.streak()}</b></button><button class="stat-b" data-t="wear" aria-label="Bambu: ${D.bamboo}">${ICON.bamboo}<b>${D.bamboo}</b></button><button class="stat-b" data-t="album" aria-label="Öğrenilen kelime">${ICON.star}<b>${Object.keys(D.w).filter(k => WORDS[k]).length}</b></button><button class="stat-b gear" data-t="gear" aria-label="Ayarlar ve veli paneli">${ICON.gear}</button>`;
  $$('#top button').forEach(b => b.onclick = () => ({ sun: () => go('quest'), wear: () => go('wear'), album: () => go('album'), gear: settings }[b.dataset.t]())); }
const TABS = [['path', 'Yol', ICON.tabPath], ['again', 'Tekrar', ICON.tabRepeat], ['quest', 'Görev', ICON.tabQuest], ['album', 'Albüm', ICON.tabAlbum], ['wear', 'Dolap', ICON.tabWear]];
function tabs() { const due = Store.due().length > 5, q = quests().some(x => x.n >= x.of && !x.got); $('#tabs').innerHTML = TABS.map(([k, t, i]) => `<button data-k="${k}" class="${k === tab ? 'on' : ''}" ${k === tab ? 'aria-current="page"' : ''}>${i}<span>${t}</span>${(k === 'quest' && q) || (k === 'again' && due && !Store.today().l) ? '<em></em>' : ''}</button>`).join(''); $$('#tabs button').forEach(b => b.onclick = () => { go(b.dataset.k); }); }
function go(k) { const ch = k !== tab; tab = k; render(); if (ch) { const v = $('#view'); v.scrollTop = 0; v.firstElementChild?.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: out }); if (k === 'path') focusNow(); } }
function render() { if (Subjects.mode !== 'english') return; /* matematik ve ders seçimi kendi ekranını çizer */ rigs.forEach(r => r.destroy()); rigs = []; header(); tabs(); const v = $('#view'); v.replaceChildren(({ path: pathView, again: againView, quest: questView, album: albumView, wear: wearView })[tab]()); if (tab === 'path') Scene.mount($('.path'), UNITS); Subjects.bind(); }

// Son dersin kelimeleri için yeni bir ders veya sınav beklenmez.
// Yarım kalırsa yalnızca cevabı henüz alınmamış olanlar yeniden sunulur.
function returnReview(root, after) {
  const ws = Store.pending().slice(0, 15);
  if (!ws.length) return;
  const b = h(`<button class="return-review">${ICON.retry} ${ws.length} kelimeyi hatırla</button>`);
  b.onclick = () => {
    if ($('section.lesson')) return;
    const words = Store.pending().slice(0, 15);
    if (!words.length) return render();
    [...new Set(words.map(w => WORDS[w].unit))].forEach(Sound.preload);
    new Lesson({ steps: Make.review(words), reward: 10, onEnd: ended });
  };
  after ? after.after(b) : root.prepend(b);
}
/** Dersin yoldaki resmi: ilk yeni kelimesi; söz dersinde konuşma balonu */
const lessonPic = l => l.soz ? ICON.balon : art(WORDS[l.words.find(w => WORDS[w].lesson === l.id) || l.words[0]].img);
function pathView(pop) {
  const cur = currentNode(), root = h('<div class="path"></div>'); let gi = 0;
  if (UNITS.every(u => u.lessons.every(l => D.done[l.id]))) returnReview(root);
  UNITS.forEach((u, ui) => {
    const ns = NODES.get(u), dn = ns.filter(isDone).length, sec = h(`<section class="unit hue-${u.hue}" id="${u.id}"><div class="ubar"><div><small>${ui + 1}. TEMA · ${trUp(u.tr)}</small><b>${esc(u.en)}</b></div><span class="uprog" style="--p:${dn / ns.length}"><i>${dn}/${ns.length}</i></span></div><div class="trail"></div></section>`), tr = $('.trail', sec), pts = [];
    ns.forEach((n, i) => {
      const x = X[(i + ui * 3) % 8], st = isDone(n) ? 'done' : unlocked(n) ? 'open' : 'lock', now = n === cur; pts.push(x);
      const inner = n.k === 'lesson' ? lessonPic(n.l) : n.k === 'story' ? ICON.book : n.k === 'chest' ? ICON.chest : ICON.cup;
      const e = h(`<div class="nwrap" style="--x:${x}"><button class="node ${n.k} ${st} ${now ? 'now' : ''}" data-id="${n.id}" aria-label="${esc(n.k === 'lesson' ? n.l.tr : { story: 'Hikâye: ' + u.story.tr, chest: 'Hediye sandığı', exam: 'Bölüm sonu' }[n.k])}${st === 'lock' ? ', kilitli' : st === 'done' ? ', bitti' : ''}">${now ? '<i class="ring"></i>' : ''}<span class="face">${inner}</span>${st === 'done' && n.k !== 'chest' ? `<i class="tick">${ICON.ok}</i>` : st === 'lock' ? `<i class="tick lk">${ICON.lock}</i>` : ''}</button>${now ? `<div class="start">${n.k === 'chest' ? 'AÇ!' : halfOf(n) ? 'DEVAM' : n.k === 'lesson' && n !== frontier() ? 'YENİ DERS' /* bitmiş temaya sonradan eklendi */ : 'BAŞLA'}</div>` : ''}</div>`);
      $('button', e).onclick = ev => openNode(n, ev.currentTarget); tr.append(e);
      if (Math.abs(x) === .8 || (i === ns.length - 1 && ns.length < 9)) { const who = x > 0 ? u.host : pick(['panda', ...FRIENDS.filter(f => f !== u.host)]); const d = h(`<button class="deco" style="--s:${x > 0 ? -1 : 1}" aria-label="${CAST[who].name}"></button>`); e.append(d); lazyRig(d, who); d.onclick = () => { d.rig && d.rig.play(pick(['happy', 'wave', 'dance', 'clap']), 2); }; }
    }); Scene.build(sec, u, UNITS[ui - 1]); root.append(sec);
  });
  root.append(h(`<p class="fin">6 temanın sonu. Yeni macera için Tekrar sekmesine bak!</p>`)); return root;
}
const io = new IntersectionObserver(es => es.forEach(e => { const d = e.target; if (e.isIntersecting && !d.rig) { d.rig = new Rig(d, d.who, d.who === 'panda' ? D.wear : {}); rigs.push(d.rig); } else if (!e.isIntersecting && d.rig) { d.rig.destroy(); d.rig = null; } }), { rootMargin: '80px' });
const lazyRig = (d, who) => { d.who = who; io.observe(d); };
function focusNow(smooth) {
  // Son hikâye veya sınav hâlâ bekliyorsa çocuğu ilk temaya geri gönderme.
  if (!currentNode() && $('.path > .return-review')) { $('#view').scrollTop = 0; return; }
  const n = $('.node.now'); if (n) { const v = $('#view'), top = n.getBoundingClientRect().top, pay = $('.ubar', n.closest('.unit')).offsetHeight + top - $('.start', n.parentElement).getBoundingClientRect().top + 12, y = top - v.getBoundingClientRect().top + v.scrollTop - Math.max(v.clientHeight * .42, pay); /* yan tutulan küçük telefonda “BAŞLA” yazısı tema şeridinin altında kalmasın */ v.scrollTo({ top: y, behavior: smooth && !calm.matches ? 'smooth' : 'instant' }); } }

/** Yarım kalan ders bugün kaldığı sorudan sürer. Ertesi gün ya da yeni sürümde baştan başlar */
const halfOf = n => { const o = D.half; return o && o.id === n.id && o.day === Store.day() && o.v === SURUM && o.i > 0 && (o.i < o.queue.length || o.kart) ? o : null; };
/** Sonuç bitiş ekranı açılırken yazılır: çocuk o ekranda uygulamayı kapatsa da dersi, hikâyesi ve kupası durur */
function mark(n, r) {
  if (!r || r.fail) return; const p = D.done[n.id] || {}, T = Store.today();
  // Yeni kelimeler oturmadıysa ders bitmiş sayılmaz. Soruların çoğunu bildiyse öğrendikleri bir dahaki denemeye taşınır
  if (r.open) { const o = (D.open ||= {})[n.id] ||= { n: 0, ok: [] }; o.n++; if (r.acc >= 50) o.ok = [...new Set([...o.ok, ...r.got])]; return Store.save(); }
  if (!isDone(n) && n.k === 'lesson') T.n = (T.n || 0) + 1;
  D.done[n.id] = { n: (p.n || 0) + 1, best: Math.max(p.best || 0, r.acc || 0), t: Date.now() }; if (D.open) delete D.open[n.id]; Store.save();
}
/** İnternet yok ve temanın sesleri daha inmemiş: robot sesle ya da sessiz ders açılmaz */
const noNet = u => sheet(`<div class="rig-l" data-rig="think"></div><h2>İnternet yok</h2><p>“${esc(u.tr)}” temasının sesleri daha inmedi. İnternete bağlanınca açılır. Şimdi öğrendiklerini tekrar edebilirsin.</p>`, [['TEKRAR OYNA', 'go', () => go('again')], ['Tamam', 'link']]);
/** Ders ortasında ses inemedi (en çok yirmi saniyede bir sorulur) */
let lostAt = -1e9; addEventListener('sesyok', () => { if (performance.now() - lostAt < 2e4 || $('.sheet')) return; lostAt = performance.now(); const x = $$('section.lesson [data-x]').at(-1); sheet('<div class="rig-l" data-rig="think"></div><h2>Sesler gelmiyor</h2><p>İnternet kesilmiş olabilir. Bağlanınca Panda yeniden konuşur.</p>', [['TEKRAR DENE', 'go', () => { lostAt = -1e9; const b = $$('section.lesson .spk').at(-1); b && b.click(); }], x ? ['Çık', 'link', () => { wait(260).then(() => x.click()); }] : ['Tamam', 'link']]); });
/** Yarım ders varsa önce onu sürdürmeyi önerir */
const goOn = (n, label, kind, start) => { const o = halfOf(n); return o ? [['KALDIĞIN YERDEN DEVAM', kind, () => start(n, o)], ['Baştan başla', 'link', () => start(n)]] : [[label, kind, () => start(n)]]; };
function openNode(n, el) {
  if (!unlocked(n)) { el.animate([0, -5, 5, -3, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 260 }); return toast('Önce önceki durakları bitir!'); }
  const u = n.u, via = f => (...a) => navigator.onLine ? f(...a) : Offline.lacks(u.id).then(x => x ? noNet(u) : f(...a)); Sound.preload(u.id);
  if (n.k === 'chest') return isDone(n) ? toast('Bu sandığı açtın!') : openChest(n);
  if (n.k === 'lesson' && !isDone(n) && full()) { Sound.say('panda', 'tr', TEACH.limit); return sheet(`<div class="rig-l" data-rig="happy"></div><h2>Bugünlük yeter!</h2><p>Bugün ${(Store.today().n || 0) + (Store.today().mathN || 0)} yeni ders bitirdin. Yeni kelimeler yarını beklesin, öğrendiklerin iyice yerleşsin.</p>`, [['TEKRAR OYNA', 'go', () => go('again')], ['Bir ders daha (büyüğünle)', 'link', () => { gate(() => { Store.today().free = (Store.today().free || 0) + 1; Store.save(); wait(320).then(() => openNode(n, el)); }); }]]); }
  if (n.k === 'lesson') { const ok = isDone(n), tries = D.open?.[n.id]?.n || 0; return sheet(`<div class="hue-${u.hue}"><small class="cap">${u.id[1]}. TEMA · DERS ${u.lessons.indexOf(n.l) + 1}</small><h2>${esc(n.l.tr)}</h2><p class="en">${esc(n.l.en)}</p>${n.l.soz ? `<div class="gstick cumle sozler">${n.l.soz.map(z => sticker(z.en, z.img)).join('')}</div>` : isPattern(n.l) ? `<div class="gstick cumle">${n.l.sentences.map(s => sticker(s[0], s[2])).join('')}</div>` /* kelimeleri eski: kartta yeni cümleleri durur */ : `<div class="chips">${n.l.words.map(w => `<button class="chip" data-w="${esc(w)}">${art(WORDS[w].img)}<span>${esc(w)}</span></button>`).join('')}</div>`}</div>`, [...goOn(n, ok ? 'TEKRAR YAP  +10 ' + ICON.bamboo : (tries ? 'BİR DAHA DENE  +15 ' : 'BAŞLA  +15 ') + ICON.bamboo, 'go', via(startLesson)),
    ...(!ok && tries > 2 ? [['Büyüğüm yanımda, bu dersi geçelim', 'link', () => { gate(() => { mark(n, { acc: 0 }); wait(320).then(() => after(n, { acc: 0 })); }, 'Ders bitmiş sayılacak. Oturmayan kelimeleri Panda sonra yeniden sorar. '); }]] : [])]).addEventListener('click', e => { const c = e.target.closest('[data-w]'); if (c) Sound.say(isPattern(n.l) || n.l.soz ? whoSays(c.dataset.w) : 'panda', 'en', c.dataset.w); }); }
  if (n.k === 'story') return sheet(`<div class="duoRig"><div data-rig="wave" data-who="${u.story.cast[0]}"></div><div data-rig="happy" data-who="${u.story.cast[1]}"></div></div><small class="cap">HİKÂYE</small><h2>${esc(u.story.tr)}</h2><p class="en">${esc(u.story.en)}</p>`, [['DİNLEMEYE BAŞLA', 'go', () => { via(() => { const was = isDone(n); new Story(u, r => after(n, r, was), r => mark(n, r)); })(); }]]);
  // Konuşma borcu: atladığı sözleri söylemeden kupa yarışı açılmaz. Mikrofonu olmayan cihazda sorulmaz, büyüğü dinlediyse geçilir
  const B = isDone(n) || !D.set.speak || !Mic.canRecord || halfOf(n) ? [] : Store.debts();
  if (B.length) return sheet(`<div class="rig-l" data-rig="listen"></div><small class="cap">BÖLÜM SONU</small><h2>Önce biraz konuşalım</h2><p>${B.length === 1 ? 'Bir sözü' : `${B.length} sözü`} sonraya bırakmıştın. Şimdi söyle, kupa yarışı açılsın.</p>`, [['SÖYLEMEYE BAŞLA', 'go', via(() => new Lesson({ steps: Make.owed(6, false), unit: u, reward: 10, borc: true, onEnd: r => { render(); if (r) { Badges.check(); wait(420).then(() => tab === 'path' && openNode(n, document.body)); } } }))],
    ['Büyüğüm dinledi', 'link', () => { gate(() => { B.forEach(Store.paid); Store.save(); wait(320).then(() => openNode(n, el)); }, `Çocuğunuz şu sözleri size söylediyse devam edin: ${B.map(esc).join(' · ')}. `); }]]);
  return sheet(`<div class="rig-l" data-rig="cheer"></div><small class="cap">BÖLÜM SONU</small><h2>${esc(u.tr)}</h2><p>Bu temada öğrendiklerini göster, kupayı kazan! ${isDone(n) ? '' : 'Soruların çoğunu ilk seferde bilmelisin.'}</p>`, goOn(n, 'KUPAYA KOŞ  +30 ' + ICON.bamboo, 'sun', via(startExam)));
}
/** Günlük yeni ders sınırı doldu mu? (veli panelinden ayarlanır, 0 = sınırsız) */
const full = () => D.set.daily && (Store.today().n || 0) + (Store.today().mathN || 0) >= D.set.daily + (Store.today().free || 0);
const startLesson = (n, half) => { const again = isDone(n), steps = half ? half.queue : Make.lesson(n.l, n.u, again); [...new Set(steps.filter(s => s.review || s.yeni).flatMap(s => s.unit || (s.ws || [s.w || s.en]).map(w => WORDS[w].unit)))].forEach(Sound.preload); new Lesson({ steps, title: n.l.tr, unit: n.u, reward: again ? 10 : 15, id: n.id, half, learn: again ? [] : learns(n.l), got: D.open?.[n.id]?.ok, can: CAN[n.id], kart: true, kelimeler: n.l.words, onSave: r => mark(n, r), onEnd: r => after(n, r, again) }); };
/** Derslerde en az bir kez doğru cevapladığı soru-cevaplar: [sohbet, bölümü]. İki şıklı ilk sohbet girmez: yazı tura atan da bilir */
const knownTalks = L => L.flatMap(([l, u]) => l.dialogs.filter(d => d.length > 5 && D.dialogs?.[partKey(d[0])]).map(d => [d, u]));
/** Bölüm sonu: kelimeyi, cümleyi, okumayı, yazmayı, konuşmayı ayrı ayrı sorar; ikisi hiç görmediği cümledir. Bakarak yazma ve iki şıklı soru burada yok, onlar bilmeden de geçilir */
const startExam = (n, half) => { const u = n.u, was = isDone(n), ws = [...new Set(u.lessons.flatMap(l => l.words))], ss = u.lessons.flatMap(l => l.sentences.map(s => [s, u])); new Lesson({ steps: half ? half.queue : Make.mixed(ws, ss, 16, ['pick', 'build', 'pairs', 'dictate', 'name', 'speak', 'blank', 'chat', 'oku', 'yeni', 'soz', 'dikte', 'ses', 'cevap', 'yeni', 'sen'], knownTalks(u.lessons.map(l => [l, u])), u), unit: u, reward: 30, need: was ? 0 : PASS, id: n.id, half, onSave: r => mark(n, r), onEnd: r => after(n, r, was) }); };
/** Bölüm sonunu geçmek ve sonraki temayı açmak için ilk seferde doğru yüzdesi. Daha önce geçenlerin ilerlemesine dokunulmaz */
const PASS = 60;
/** Bölüm sonunda takılınan kelimelerle kısa alıştırma; dörtten azsa temanın öteki kelimeleriyle tamamlanır */
function practise(n, weak) {
  const u = n.u, all = [...new Set(u.lessons.flatMap(l => l.words))], ws = [...new Set([...weak.filter(w => all.includes(w)), ...shuffle(all)])].slice(0, Math.max(4, Math.min(10, weak.length))), ss = u.lessons.flatMap(l => l.sentences.filter(s => usedWords(s[0]).some(w => ws.includes(w))).map(s => [s, u]));
  new Lesson({ steps: Make.mixed(ws, ss.length ? ss : u.lessons.flatMap(l => l.sentences.map(s => [s, u])), 8, ['pick', 'listen', 'pairs', 'build', 'spell']), unit: u, reward: 10, onEnd: async r => { render(); if (!r) return; await Badges.check(); await wait(420); if (tab === 'path') openNode(n, document.body); } });
}
/** Yola dönüş. was: durak daha önce bitmişti (kutlama yok) */
async function after(n, r, was = false) {
  if (r && r.fail) { render(); await Badges.check(); if (tab === 'path') { focusNow(true); sheet(`<div class="rig-l" data-rig="think"></div><h2>Kupa seni bekliyor!</h2><p>${r.ok ? `Bu kez ${r.of} sorudan ${r.ok} tanesini ilk seferde bildin. Kupa için ${r.min} tane gerekiyor.` : `Bu kez olmadı, üzülme. Biraz çalışalım, sonra yine dene. Kupa için ${r.of} sorudan ${r.min} tanesini ilk seferde bilmelisin.`}</p>`, [['TAKILDIKLARIMA BAK', 'go', () => practise(n, r.weak)], ['Sonra denerim', 'link']]); } return; }
  if (r && r.open) was = true; // ders bitmedi: sıradaki durak açılmaz
  const y = $('#view').scrollTop; render(); $('#view').scrollTop = y; if (r) { Offline.auto(); Offline.hold(); await Badges.check(); } if (!r || was || tab !== 'path') return;
  await wait(420); focusNow(true); await wait(500); const e = $('.node.now'); if (e) { sfx('unlock'); Haptic('drop'); e.animate([{ transform: 'scale(.6)' }, { transform: 'scale(1.18)' }, { transform: 'none' }], { duration: 600, easing: spring }); FX.burst(...center(e), 16, { k: ['star', 'leaf'], c: ['#ffc93d', '#8be36d', '#fff'] }); }
  // iPhone ve iPad, Safari'de açılan oyunun kaydını silebilir: ikinci dersten sonra bir kez büyüğe gösterilir
  if (Evde.risk && !D.tips.ev && n.k === 'lesson' && Object.keys(D.done).filter(k => /l\d+$/.test(k)).length > 1) { D.tips.ev = 1; Store.save(); return sheet(`<h2>Bir büyüğünü çağır!</h2><p>iPhone ve iPad, Safari’de açılan oyunun ilerlemesini bir hafta girilmezse silebilir. Ana ekrana eklenince bu olmaz.</p>${HOMESTEPS}`, [['YEDEK AL', 'go', () => { Backup.out(); return false; }], ['Sonra', 'link']]); }
  if (n.k === 'exam') { Sound.say('panda', 'tr', SAY.unit); const i = UNITS.indexOf(n.u); sheet(`<div class="rig-l" data-rig="cheer"></div><h2>${esc(n.u.tr)} tamam!</h2><p>${UNITS[i + 1] ? `Sıradaki tema: <b>${esc(UNITS[i + 1].tr)}</b>` : 'Bütün temaları bitirdin. Sen bir İngilizce yıldızısın!'}</p>`, [['YAŞASIN!', 'go'], ...(Show.ready() ? [['Ailene göster', 'link', () => { wait(260).then(() => new Show(ended)); }]] : [])]); FX.rain(160); }
}
function openChest(n) {
  const gain = n.gain || 20 + (Math.random() * 4 | 0) * 5, o = h(`<div class="chestview"><h2>Hediye sandığı!</h2><button class="bigchest" aria-label="Sandığı aç">${ICON.chest}</button><p>Sandığa dokun</p></div>`); $('#app').append(o); Sound.say('panda', 'tr', SAY.chest); let k = 0; const c = $('.bigchest', o);
  c.onclick = async () => { if (k > 2) return; k++; if (k < 3) { sfx('rattle', 1 + k * .08); Haptic('match'); c.animate([0, -9, 9, -7, 7, 0].map(d => ({ transform: `rotate(${d}deg) scale(${1 + k * .06})` })), { duration: 380 }); return; }
    c.classList.add('open'); sfx('chest'); Haptic('chest'); FX.burst(...center(c), 60, { v: 560, k: ['star', 'leaf', 'conf'] }); $('p', o).innerHTML = `<b class="gain">${ICON.bamboo}<span>0</span></b>`; await countUp($('.gain span', o), gain, { ms: 800, pre: '+' }); D.bamboo += gain; n.kayit ? n.kayit() : D.done[n.id] = { n: 1, t: Date.now() }; Store.save();
    const b = h('<button class="btn go">HARİKA!</button>'); o.append(b); b.onclick = () => { o.remove(); n.son ? n.son() : after(n, { acc: 100 }); }; /* matematik sandığı kendi kaydını yazar: math/practice.js */ };
}

/* ---------- Hikâye ---------- */
class Story {
  constructor(u, onEnd, onSave) {
    Object.assign(this, { u, onEnd, onSave, i: 0, miss: 0, asked: 0, first: 0, redo: [], t0: Store.clock() }); Sound.preload(u.id); this.el = h(`<section class="lesson story hue-${u.hue}"><header><button class="ghost" data-x aria-label="Hikâyeden çık">${ICON.x}</button><div class="barwrap"><div class="bar"><i><u></u></i></div></div><button class="ghost" data-tr aria-pressed="true" aria-label="Türkçe altyazı">TR</button></header><div class="cast"><div></div><div></div></div><main><div class="lines"></div></main><footer><button class="btn go" disabled>DEVAM ET</button></footer></section>`); $('#app').append(this.el); document.body.classList.add('in-lesson');
    this.rig = {}; $$('.cast div', this.el).forEach((d, k) => this.rig[u.story.cast[k]] = new Rig(d, u.story.cast[k])); this.L = $('.lines', this.el); this.b = $('.btn', this.el); $('[data-x]', this.el).onclick = () => this.quit(); const t = $('[data-tr]', this.el); t.onclick = () => t.setAttribute('aria-pressed', !this.el.classList.toggle('notr'));
    this.el.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: calm.matches ? 0 : 380, easing: out }); this.L.append(h(`<h2 class="sttl"><i class="yan"></i>${esc(u.story.en)}<small>${esc(u.story.tr)}</small></h2>`)); wait(500).then(async () => { await Promise.race([Sound.say('panda', 'tr', SAY.story, { rig: mini($('.sttl .yan', this.el), 'panda') }), wait(2500)]); this.step(); });
  }
  quit() {
    if (this.res || this.i < 2) return this.close(this.res); Sound.stop();
    sheet('<div class="rig-l" data-rig="oops"></div><h2>Hikâye daha bitmedi</h2><p>Şimdi çıkarsan bir dahaki sefere baştan dinleriz.</p>', [['DİNLEMEYE DEVAM', 'go', () => this.say && this.say()], ['Çık', 'link coral-t', () => this.close()]]);
  }
  close(r) { if (this.dead) return; this.dead = true; Sound.stop(); document.body.classList.remove('in-lesson'); this.onEnd(r); this.el.animate([{ transform: 'none' }, { transform: 'translateY(100%)' }], { duration: 300, easing: 'ease-in' }).onfinish = () => this.el.remove(); }
  add(e) { this.L.append(e); e.animate([{ opacity: 0, transform: 'translateY(26px) scale(.9)' }, { opacity: 1, transform: 'none' }], { duration: 340, easing: spring }); const m = $('main', this.el); m.scrollTo({ top: m.scrollHeight, behavior: calm.matches ? 'instant' : 'smooth' }); }
  async step() {
    if (this.dead) return; const N = this.u.story.lines, l = N[this.i]; $('.bar i', this.el).style.width = Math.max(4, this.i / N.length * 100) + '%'; this.b.disabled = true; if (!l) return this.redo.length ? this.again() : this.end(); this.i++; const [c, en, tr] = l;
    if (c === '?' || c === 'q') return this.ask(l); sfx('pop', .8, .6); const right = this.u.story.cast.indexOf(c); const e = h(`<div class="sline ${right ? 'r' : ''}"><small class="nm">${CAST[c].name}</small><div class="bubble"><button class="spk" aria-label="Dinle">${ICON.say}</button><span class="txt">${bubbleWords(en)}</span><small hidden>${esc(tr)}</small></div></div>`); this.add(e); const show = () => $('.bubble small', e).hidden = false, say = this.say = () => Sound.say(c, 'en', en, { rig: this.rig[c], onTick: k => { const w = $$('.txt span', e); w.forEach((x, i) => x.classList.toggle('dim', i / w.length > k)); } }); $('.spk', e).onclick = say;
    const o = this.u.story.cast.find(x => x !== c); this.rig[o].look(right ? 1 : -1, 0); say().then(show); wait(5000).then(show); await wait(650); // önce İngilizcesi duyulur, Türkçesi ardından gelir
    if (this.dead) return; this.b.disabled = false; this.b.onclick = () => { this.b.disabled = true; show(); this.step(); };
  }
  /** Yanıldığı sorular hikâyenin sonunda bir kez daha gelir; puan ilk cevaplardan hesaplanır */
  async again() { const l = this.redo.shift(); if (!this.son) { this.son = 1; const t = h('<div class="sask"><i class="yan"></i><h2>Takıldıklarımıza bir daha bakalım</h2></div>'); this.add(t); await Promise.race([Sound.say('panda', 'tr', SAY.retry, { rig: mini($('.yan', t), 'panda') }), wait(4200)]); if (this.dead) return; } this.ask(l); }
  ask(l) { const [c, a, at, bad, bad2] = l; // '?' : [_, doğru, Türkçesi, yanlış, yanlış]   'q' : [_, soru, doğru, yanlış, yanlış]
    const q = c === 'q', good = q ? at : a, o = shuffle([good, bad, bad2]), e = h(`<div class="sask">${q ? '' : '<i class="yan"></i>'}<b>${q ? esc(a) : 'Ne dersin?'}</b><div class="opts">${o.map(x => `<button class="opt">${esc(x)}${q ? '' : `<small hidden>${esc(mean(x))}</small>`}</button>`).join('')}</div></div>`); this.add(e); this.say = null; const oku = t => Sound.say('panda', 'en', t, { rig: mini($('.yan', e), 'panda') }); if (!q) mini($('.yan', e), 'panda'); sfx('micon', 1, .5);
    $$('.opt', e).forEach((b, i) => b.onclick = async () => { if (e.done) return; if (!q) $('small', b).hidden = false; if (o[i] !== good) { if (!q) oku(o[i]); this.miss++; e.miss = 1; b.classList.add('bad'); b.disabled = true; sfx('wrong'); Haptic('bad'); Object.values(this.rig).forEach(r => r.play('think', 1.4)); return; } e.done = 1; if (!this.son) { this.asked++; Store.bec('d', !e.miss); if (e.miss) this.redo.push(l); else this.first++; } b.classList.add('good'); $$('.opt', e).forEach(x => x !== b && x.remove()); sfx('correct'); Haptic('ok'); FX.burst(...center(b), 12, { k: ['star', 'leaf'], c: ['#ffc93d', '#8be36d'] }); Object.values(this.rig).forEach(r => r.play('happy', 1.8)); if (!q) { await wait(420); if (!this.dead) await oku(a); } else await wait(900); this.step(); });
  }
  async end() { const T = Store.today(), first = !T.l, gain = 20; Store.spend(this.t0); T.l++; T.xp += gain; D.xp += gain; D.bamboo += gain; if (first) { D.streak = D.lastDay === Store.day(-1) ? D.streak + 1 : 1; D.lastDay = Store.day(); } this.res = { acc: this.asked ? Math.round(this.first / this.asked * 100) : 100 }; this.onSave && this.onSave(this.res); Store.save(); Object.values(this.rig).forEach(r => r.play('cheer')); sfx('fanfare'); Haptic('win'); FX.rain(); $('.bar i', this.el).style.width = '100%'; this.add(h(`<div class="sask"><h2>Hikâye bitti!</h2>${this.asked ? `<p>${this.first === this.asked ? 'Bütün soruları ilk seferde bildin!' : `${this.asked} sorudan ${this.first} tanesini ilk seferde bildin.`}</p>` : ''}<b class="gain">${ICON.bamboo}+${gain}</b></div>`)); this.b.textContent = 'BİTİR'; this.b.disabled = false; this.b.onclick = () => this.close(this.res); }
}

/* ---------- Tekrar ---------- */
/** Tekrar ya da oyun bitti: ekranı tazele, yeni rozet varsa kutla */
const ended = r => { render(); if (r) Badges.check(); };
function againView() {
  const known = Store.due(), v = h(`<div class="page"><h1>Tekrar</h1><p class="lead">${known.length < 4 ? 'Önce birkaç ders yap, sonra burada pekiştirelim.' : 'Bugün tekrar etmen gereken kelimeleri senin için seçtim.'}</p><div class="hero"><div class="who"></div><div><b>Akıllı tekrar</b><p>${known.length < 4 ? 'Henüz yeterli kelime yok' : `${Math.min(12, known.length)} kelime hazır`}</p><button class="btn go" data-m="smart">BAŞLA</button></div></div><div class="modes">${[['listen', 'Kulak ustası', 'Dinle ve bul', ICON.say, 'sky'], ['say', 'Konuşma sahnesi', 'Kendi cümleni söyle', ICON.mic, 'berry'], ['pairs', 'Eş bulmaca', 'Çiftleri yakala', ICON.star, 'sun'], ['spell', 'Harf ustası', 'Sesi bul, kelimeyi kur', 'Aa', 'plum']].map(([k, t, d, i, c]) => `<button class="mode hue-${c}" data-m="${k}"><i>${i}</i><b>${t}</b><small>${d}</small></button>`).join('')}</div></div>`);
  returnReview(v, $('.lead', v)); if (Show.ready()) { const s = h(`<button class="goster"><i>${ICON.star}</i><span><b>Ailene göster</b><small>Bildiğin kelimeleri bir büyüğüne söyle, seni alkışlasın!</small></span></button>`); s.onclick = () => new Show(ended); $('.hero', v).after(s); }
  rigs.push(new Rig($('.who', v), 'panda', D.wear).play('think', 3)); $$('[data-m]', v).forEach(b => { b.disabled = known.length < 4; b.onclick = () => { const ws = known.slice(0, 12), les = new Set(ws.map(w => WORDS[w].lesson)), ls = UNITS.flatMap(u => u.lessons.filter(l => les.has(l.id) || (isPattern(l) && D.done[l.id])).map(l => [l, u])), when = x => D.sen[x[0][0]]?.t || 0, ss = shuffle(ls.flatMap(([l, u]) => l.sentences.map(s => [s, u]))).sort((a, b) => when(a) - when(b)).slice(0, 12), m = b.dataset.m; /* cümlelerden en uzun süredir sorulmayanlar */ if (m === 'say' && !Mic.canRecord) return toast('Bu cihazda mikrofon kullanılamıyor.'); [...new Set(ws.map(w => WORDS[w].unit))].forEach(Sound.preload); new Lesson({ steps: Make.mixed(ws, ss, m === 'pairs' ? 5 : 10, { smart: ['oku', 'name', 'yeni', 'pop', 'borc', 'dictate', 'sen', 'soz', 'spell', 'cevap', 'say'], listen: ['listen', 'dictate', 'listen'], say: ['borc', 'serbest', 'say', 'cevap', 'serbest', 'speak'], pairs: ['pairs'], spell: ['spell', 'ses'] }[m], knownTalks(ls)), reward: 10, onEnd: ended }); }; }); $('.modes', v).before(gameCards(ended)); $('.modes', v).before(h('<h2>Alıştırmalar</h2>')); return v;
}
/* ---------- Görevler ---------- */
function quests() { const T = Store.today(), got = D.quests.day === Store.day() ? D.quests.got : [], n = +Store.day().replace(/-/g, ''), P = [['say', '3 kez İngilizce konuş', T.say, 3, ICON.mic], ['best', '5’li seri yap', T.best, 5, ICON.star], ['perfect', 'Bir dersi hatasız bitir', T.perfect, 1, ICON.cup], ['ok', '25 doğru cevap ver', T.ok, 25, ICON.target]].filter(q => q[0] !== 'say' || (D.set.speak && Mic.canRecord)); return [['l', `${D.goal} ders bitir`, T.l, D.goal, ICON.book], P[n % P.length], P[(n + 1) % P.length]].map(([k, t, x, of, ic]) => ({ k, t, n: Math.min(x, of), of, ic, got: got.includes(k) })); }
function questView() {
  const Q = quests(), now = (new Date().getDay() + 6) % 7, v = h(`<div class="page"><div class="sunhead"><div class="bigsun">${ICON.sun}</div><div><h1>${Store.streak()} gün</h1><p>${Store.today().l ? 'Bugünkü güneşini yaktın!' : 'Bugün bir ders yap, güneşin parlasın.'}</p></div></div><div class="week">${['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'].map((d, i) => `<div class="${D.days[Store.day(i - now)]?.l ? 'on' : ''} ${i === now ? 'now' : ''}"><small>${d}</small><i>${ICON.sun}</i></div>`).join('')}</div><h2>Bugünün görevleri</h2><div class="quests">${Q.map((q, i) => `<div class="quest"><i>${q.ic}</i><div><b>${q.t}</b><div class="bar"><i style="width:${q.n / q.of * 100}%"></i><span>${q.n} / ${q.of}</span></div></div><button class="qget" data-i="${i}" ${q.n < q.of || q.got ? 'disabled' : ''} aria-label="Ödülü al">${q.got ? ICON.ok : ICON.bamboo + '<b>10</b>'}</button></div>`).join('')}</div></div>`);
  $$('.qget', v).forEach(b => b.onclick = async () => { if (D.quests.day !== Store.day()) D.quests = { day: Store.day(), got: [] }; const q = Q[b.dataset.i]; if (D.quests.got.includes(q.k)) return; D.quests.got.push(q.k); D.bamboo += 10; Store.save(); b.disabled = true; sfx('star'); FX.burst(...center(b), 14); await flyBamboo(b, $('#top [data-t=wear]'), 10); render(); }); v.append(Badges.view()); return v;
}
/* ---------- Albüm ---------- */
/** Çıkartma yıldızları: 1 bildi, 2 başka bir gün hatırladı, 3 günler sonra hatırladı (Store.word) */
const lv = n => `<span class="lv" aria-label="${n} yıldız">${[1, 2, 3].map(k => `<i class="${n >= k ? 'on' : ''}"></i>`).join('')}</span>`;
function albumView() {
  const v = h(`<div class="page"><h1>Kelime albümü</h1><p class="lead">Öğrendiğin her kelime bir çıkartma olur. Dokun ve dinle!</p>${Object.keys(D.w).some(w => WORDS[w]) ? `<div class="yildiz">${[['Bildin', 1], ['Başka gün hatırladın', 2], ['Günler sonra da hatırladın', 3]].map(([t, n]) => `<span>${lv(n)}${t}</span>`).join('')}</div>` : ''}</div>`);
  UNITS.forEach(u => { const ws = [...new Set(u.lessons.flatMap(l => l.words))].filter(w => WORDS[w].unit === u.id), n = ws.filter(w => D.w[w]).length; const s = h(`<section class="alb hue-${u.hue}"><h2>${esc(u.tr)} <span>${n}/${ws.length}</span></h2><div class="stick">${ws.map(w => D.w[w] ? `<button class="stk ${D.w[w].st > 2 ? 'altin' : ''}" data-w="${esc(w)}">${art(WORDS[w].img)}<b lang="en">${esc(w)}</b>${lv(D.w[w].st || 0)}</button>` : `<div class="stk off"><i class="art">?</i></div>`).join('')}</div></section>`); v.append(s); });
  v.addEventListener('click', e => { const b = e.target.closest('.stk[data-w]'); if (!b) return; const w = WORDS[b.dataset.w]; b.animate([{ transform: 'scale(.85) rotate(-4deg)' }, { transform: 'scale(1.1) rotate(3deg)' }, { transform: 'none' }], { duration: 420, easing: spring }); Sound.say('panda', 'en', w.en); toast(`${w.en} = ${w.tr}`); }); return v;
}
/* ---------- Dolap ---------- */
const SHOP = {
  hat: [['none', 'Mevsimlik', 0], ['bos', 'Şapkasız', 0], ['party', 'Parti şapkası', 30], ['flower', 'Çiçek', 40], ['straw', 'Hasır şapka', 50], ['cap', 'Yıldızlı kep', 60], ['beret', 'Ressam beresi', 60], ['beanie', 'Kışlık bere', 80], ['chef', 'Aşçı şapkası', 90], ['phones', 'Kulaklık', 110], ['pirate', 'Korsan', 120], ['frog', 'Kurbağa bere', 130], ['kavuk', 'Hoca kavuğu', 150], ['grad', 'Mezun kepi', 160], ['crown', 'Taç', 250], ['astro', 'Uzay başlığı', 300]],
  specs: [['none', 'Gözlüksüz', 0], ['round', 'Yuvarlak', 40], ['cool', 'Havalı', 70], ['heart', 'Kalpli', 80], ['star', 'Yıldız', 100], ['hero', 'Kahraman', 120]],
  scarf: [['#16b8a6', 'Deniz', 0], ['#ff5d73', 'Mercan', 20], ['#6a5af0', 'Gece', 20], ['#ffb52e', 'Güneş', 20], ['#ff7ac0', 'Şeker', 30], ['#2f80ff', 'Gökyüzü', 30], ['stripe', 'Çizgili', 40], ['dots', 'Puantiyeli', 40], ['rainbow', 'Gökkuşağı', 60]],
  back: [['none', 'Boş', 0], ['bag', 'Okul çantası', 90], ['shell', 'Kabuk', 120], ['cape', 'Pelerin', 140], ['wings', 'Kelebek', 180], ['rocket', 'Roket', 320]],
};
/** Raftaki küçük resim */
const shopPic = (sh, k) => {
  if (sh === 'scarf') { const p = Rig.SCARFS[k]; return `<svg viewBox="-60 -20 120 80">${p ? `<defs>${Rig.weave(p, 'sc' + k)}</defs>` : ''}<path d="M-40 -5 Q0 21 40 -5 Q47 5 40 15 Q0 39 -40 15 Q-47 5 -40 -5Z M-33 18 L-15 20 L-18 56 L-27 51 L-37 55Z" fill="${p ? `url(#sc${k})` : k}"/></svg>`; }
  if (k === 'bos' || (k === 'none' && (sh !== 'hat' || !Rig.giysi.sapka()))) return ICON.x; const box = { astro: '-104 -106 212 206', phones: '-88 -92 176 130' }[k] || { hat: '-88 -116 176 130', specs: '-66 -40 132 80', back: '-112 100 224 156' }[sh];
  return Clay.paint(`<svg viewBox="${box}">${sh === 'back' ? Rig.BACKS[k][0] + (k === 'rocket' ? Rig.BACKS[k][1] : '') : k === 'none' ? Rig.giysi.sapka() : (sh === 'hat' ? Rig.HATS : Rig.SPECS)[k]}</svg>`, 'sh' + sh + k);
};
let shelf = 'hat';
function wearView() {
  const v = h(`<div class="page wear"><h1>Panda’nın dolabı</h1><div class="podium"><button class="who" aria-label="Panda"></button></div><div class="seg" role="tablist">${[['hat', 'Şapka'], ['specs', 'Gözlük'], ['scarf', 'Atkı'], ['back', 'Sırt']].map(([k, t]) => `<button role="tab" data-k="${k}" aria-selected="${k === shelf}">${t}</button>`).join('')}</div><div class="shop"></div></div>`), r = new Rig($('.who', v), 'panda', D.wear); rigs.push(r); $('.who', v).onclick = () => r.play(pick(['dance', 'happy', 'wave']), 2.5);
  const draw = () => { $$('[data-k]', v).forEach(b => b.ariaSelected = b.dataset.k === shelf); $('.shop', v).innerHTML = SHOP[shelf].filter(x => x[0] !== 'bos' || Rig.giysi.sapka()).map(([k, t, c]) => { if (k === 'none' && shelf === 'hat' && !Rig.giysi.sapka()) t = 'Şapkasız'; const own = D.own.includes(shelf[0] + ':' + k) || (shelf === 'scarf' && D.own.includes('c:' + k)) || !c, on = (D.wear[shelf] || 'none') === k; const pic = shopPic(shelf, k); return `<button class="item ${on ? 'on' : ''} ${own ? '' : 'buy'} ${pic === ICON.x ? 'cik' : ''}" data-v="${k}" aria-label="${t}${own ? '' : `, ${c} bambu`}">${pic}<b>${t}</b><small>${on ? 'Giyili' : own ? 'Giy' : ICON.bamboo + c}</small></button>`; }).join('');
    $$('.item', v).forEach(b => b.onclick = () => { const k = b.dataset.v, it = SHOP[shelf].find(x => x[0] === k), id = (shelf === 'scarf' ? 'c' : shelf[0]) + ':' + k; if (it[2] && !D.own.includes(id)) { if (D.bamboo < it[2]) { r.play('oops', 1.4); return toast(`${it[2] - D.bamboo} bambu daha toplamalısın.`); } D.bamboo -= it[2]; D.own.push(id); sfx('coin'); sfx('star', 1, 1, .12); FX.burst(...center($('.who', v)), 30, { k: ['star', 'conf'] }); Haptic('match'); header(); Sound.say('panda', 'tr', SAY.dress, { rig: r }); } D.wear[shelf] = k; Store.save(); r.dress(D.wear); r.play('happy', 1.8); draw(); }); };
  $$('[data-k]', v).forEach(b => b.onclick = () => { shelf = b.dataset.k; draw(); }); draw(); return v;
}
/* ---------- Büyük onayı ---------- */
function gate(yes, t = '') { const a = 6 + (Math.random() * 4 | 0), b = 12 + (Math.random() * 7 | 0); const s = sheet(`<h2>Bir büyüğüne sor</h2><p>${t}Devam etmek için cevabı yaz: <b>${a} × ${b}</b></p><input class="inp" inputmode="numeric" autocomplete="off" aria-label="Cevap">`, [['ONAYLA', 'go', x => { if (+$('input', x).value === a * b) yes(); else { sfx('wrong'); return false; } }], ['Vazgeç', 'link']]); $('input', s).focus(); }

/* ---------- Açılış ---------- */
function welcome() {
  const o = h(`<div class="welcome"><div class="logo" aria-label="PandaLingo">${[...'PandaLingo'].map((c, i) => `<b style="--i:${i}">${c}</b>`).join('')}</div><div class="crew"><div data-c="fox"></div><div data-c="panda"></div><div data-c="rabbit"></div></div><p>İngilizceyi oyun gibi öğren!</p><button class="btn go">HADİ BAŞLAYALIM</button></div>`); $('#app').append(o); const R = {}; $$('[data-c]', o).forEach(d => { R[d.dataset.c] = new Rig(d, d.dataset.c); R[d.dataset.c].play('wave', 4); });
  $('button', o).onclick = async () => { const b = $('button', o); b.disabled = true; for (let i = 0; i < 20 && !(Sound.ctx && Sound.ctx.state === 'running'); i++) await wait(50); R.panda.play('wave', 1.6); await Promise.race([Sound.say('panda', 'tr', SAY.hello, { rig: R.panda }), wait(7000)]); D.tips.hi = 1; Store.save(); o.animate([{ opacity: 1 }, { opacity: 0 }], 260).onfinish = () => { o.remove(); Object.values(R).forEach(r => r.destroy()); focusNow(); openNode(ALL[0], $('.node')); }; };
}
// iPad ana ekranından açık bırakılmış uygulama ertesi gün yeniden yüklenmeyebilir.
let pathDay = Store.day();
document.addEventListener('visibilitychange', () => {
  if (document.hidden || pathDay === Store.day() || $('section.lesson,.sheet,.welcome,.vp,.game')) return;
  if (tab === 'path' || tab === 'again') { pathDay = Store.day(); render(); if (tab === 'path') focusNow(); }
});
// Oyun iki sekmede açıksa ötekinin yaptığı burada da görünür; hiçbiri ötekinin kaydını silmez
const fresh = () => { if (Store.sync() && !$('section.lesson,.sheet,.welcome,.vp,.chestview,.kazan')) { const y = $('#view').scrollTop; render(); $('#view').scrollTop = y; } };
addEventListener('storage', e => { if (e.key === Store.KEY) fresh(); }); document.addEventListener('visibilitychange', () => { if (!document.hidden) fresh(); });
if (Store.note === 'yedek' || Store.note === 'bozuk') { D.warn = Store.note; Store.note = ''; Store.save(); } // veli panelinde yazar
addEventListener('kayityok', () => toast('İlerleme kaydedilemiyor! Bir büyüğün veli paneline baksın.'));

/* ---------- Geri tuşu ---------- */
/** Telefonun geri tuşu önce açık pencereyi kapatır, derste sorar, yolda iki kez basılınca çıkar.
    Bunun için geçmişte hep bir nöbetçi kayıt durur. Tarayıcı dokunuş olmadan eklenen kaydı atlayabilir, o yüzden her dokunuşta da yenilenir. */
const Back = {
  on: !!history.state?.panda,
  arm() { if (!this.on) try { history.pushState({ panda: 1 }, ''); this.on = true; } catch (_) {} },
  press() {
    const top = q => $$(q).at(-1), s = top('.sheet:not(.bye)'); if (s) return s.click();
    const k = top('.kazan .btn,.chestview .btn'); if (k) return k.click(); if ($('.chestview,.welcome')) return;
    const x = top('section.lesson [data-x]') || $('.vp [data-x]') || $('#mx [data-exit],#mx [data-map]'); if (x) return x.click();
    if (Subjects.mode === 'math') return Subjects.home(); if (Subjects.mode === 'home') { toast('Çıkmak için bir daha geri bas'); return false; }
    if (tab !== 'path') return go('path'); toast('Çıkmak için bir daha geri bas'); return false;
  },
};
addEventListener('click', () => Back.arm(), true);
addEventListener('popstate', e => { if (e.state?.panda) { Back.on = true; return; } Back.on = false; if (Back.press() !== false) Back.arm(); });

Mevsim.basla(); applyTheme(); /[?&]deneme=\d[gye](?![a-z0-9])/.test(location.search) ? Subjects.english() : Subjects.home(); // çocuk denemesi yalnızca İngilizceyi ölçer
document.fonts?.ready.then(() => document.documentElement.classList.add('fonts'));
