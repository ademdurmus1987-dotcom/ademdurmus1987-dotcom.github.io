/* Ayarlar (çocuğa açık) ve veli paneli (çarpma sorusuyla açılır). Bilgiler yalnızca bu cihazdaki kayıttan okunur. */

/** Evde birlikte: [ders, ne yapılacağı, oyundaki cümleler]. Yalnızca bitirilen derslerden önerilir; Türkçeleri ve sesleri oyundan gelir */
const HOME = [
  ['u1l1', 'Sabah uyanınca İngilizce selamlaşın. Önce siz söyleyin.', ['Good morning!']],
  ['u1l2', 'Sırayla adınızı sorun. Panda yerine kendi adını söylesin.', ['What is your name?', 'My name is Panda.']],
  ['u1l3', 'Okuldan gelince hâlini sorun. Sonra o size sorsun.', ['How are you?', 'I am fine, thank you.']],
  ['u1l7', 'Kahvaltıda takvime birlikte bakın. Bugünün adını İngilizce söylesin.', ['What day is it today?', 'Today is Monday.']],
  ['u1l12', 'Evin iki ucunda durun, birbirinizi İngilizce çağırın.', ['Come here, please.']],
  ['u1l14', 'Akşam odasına giderken İngilizce vedalaşın.', ['See you tomorrow!', 'Bye!']],
  ['u2l1', 'Çantasından bir eşya çıkarıp sorun.', ['What is this?', 'This is a pencil.']],
  ['u2l5', 'Öğretmencilik oynayın. Siz söyleyin, o yapsın. Sonra yer değiştirin.', ['Stand up, please.']],
  ['u2l6', 'Siz söyleyin, o yapsın. Sonra o söylesin, siz yapın.', ['Open the book.', 'Close the door, please.']],
  ['u2l8', 'Yaşını sorun. Cevabı bütün cümleyle versin.', ['How old are you?', 'I am seven years old.']],
  ['u2l12', 'Birlikte resim yaparken yapıştırıcıyı sizden İngilizce istesin.', ['Can I have the glue, please?', 'Yes, here you are.']],
  ['u2l15', 'Boya kalemlerinden birini gösterip sorun. Sonra o size sorsun.', ['What colour is it?', "It's yellow."]],
  ['u2l16', 'Öğretmencilik oynayın. Öğretmen siz olun, sizden İngilizce izin istesin.', ['Can I go to the bathroom, please?', 'Yes, you can.']],
  ['u2l19', 'Birlikte resim yaparken söyleyin.', ['Are you ready?', "Let's start!"]],
  ['u3l3', 'Elini yüzünü yıkama zamanı gelince İngilizce söyleyin.', ['Wash your face.']],
  ['u3l4', 'Dokunma oyunu oynayın. Hızlı hızlı söyleyin, şaşıran gülsün.', ['Touch your nose.', 'Touch your ear.']],
  ['u3l6', 'Dışarı çıkarken montunu uzatıp söyleyin.', ['Put on your coat.']],
  ['u3l8', 'Akşam günün nasıl geçtiğini konuşurken sorun.', ['How do you feel?', 'I am happy.']],
  ['u3l11', 'Pencereden birlikte bakıp sorun. Cevabı havaya göre değiştirsin.', ["How's the weather?", "It's cold."]],
  ['u3l13', 'Kitaptaki bir çocuğun yüzünü gösterip sorun.', ['Is he happy?', 'Yes, he is.']],
  ['u3l14', 'Yeni bir şey giydiğinde siz söyleyin, o şaşırsın.', ['You look great!', 'Really?']],
  ['u4l1', 'Bir aile fotoğrafına birlikte bakın, birini gösterip sorun.', ['Who is she?', 'She is my mother.']],
  ['u4l2', 'Yatmadan önce birbirinize söyleyin.', ['I love my family.']],
  ['u4l5', 'Sevdiği bir oyuncağı gösterip sorun. Robot yerine onun adını söyleyebilir.', ['What is this?', 'This is my robot.']],
  ['u4l6', 'Birbirinize küçük bir resim hazırlayıp verirken söyleyin.', ['This gift is for you.', 'Thank you!']],
  ['u4l10', 'Kutu oyunu oynarken sırası gelen İngilizce söylesin.', ["It's my turn!", 'Good luck!']],
  ['u5l1', 'Evde saklambaç oynayın. Siz sorun, o saklandığı odayı söylesin.', ['Where are you?', 'I am in the kitchen.']],
  ['u5l3', 'Evdeki bir eşyayı gösterip rengini sorun.', ['What colour is the sofa?', 'The sofa is purple.']],
  ['u5l4', 'Evcil hayvanlardan konuşun. Hayvanı yoksa hayalindekini söyleyebilir.', ['Do you have a pet?', 'Yes, I have a dog.']],
  ['u5l7', 'Bir topu masaya, bir kitabı çantaya koyun. Nerede olduklarını söylesin.', ['The ball is on the table.', 'The book is in the bag.']],
  ['u5l11', 'Kitaptaki hayvanları birlikte sayın. Önce siz sorun, sonra o sorsun.', ['How many cats are there?', 'There are five cats.']],
  ['u6l1', 'Meyve yerken sorun. Muz yerine başka meyve de söyleyebilirsiniz.', ['Do you like bananas?', 'Yes, I like bananas.']],
  ['u6l4', 'Kahvaltıda iki içecek gösterin, İngilizce seçsin.', ['Tea or milk?', 'Milk, please.']],
  ['u6l6', 'Akşam sofraya otururken söyleyin.', ['Dinner is ready!', 'Enjoy your meal!']],
  ['u6l7', 'Dışarı çıkarken siz teklif edin, o cevap versin.', ["Let's go to the park!", 'Great idea!']],
  ['u6l10', 'Sofrada ekmeği gösterip sorun. Cevabı kendisi seçsin.', ['Do you like bread?', 'Yes, I do.', "No, I don't."]],
  ['u6l13', 'Mutfağa girince sorun. Sonra o size başka bir şey sorsun.', ['Is there an elephant in the kitchen?', "No, there isn't."]],
  ['u6l15', 'Sofrada istediğini sizden İngilizce istesin.', ['Can I have bread?', 'Yes, you can.']],
  ['u6l16', 'Sofra hazır olunca evdekileri o çağırsın.', ["It's lunchtime!", 'Hurry up!']],
];
/** Oyundaki bütün cümleler → [İngilizce, Türkçe, resim], bölümü */
const LINES = new Map(UNITS.flatMap(u => u.lessons.flatMap(l => l.sentences.map(s => [s[0], [s, u]]))));
const lineTr = en => LINES.get(en)?.[0][1] || SOZ.get(en)?.tr || UNITS.flatMap(u => u.lessons).flatMap(l => l.dialogs).flatMap(d => [[d[0], d[1]], [d[2], d[3]]]).find(x => x[0] === en)?.[1] || '';

/* ---------- Kayıttan özet ---------- */
const Report = {
  /** k: 0 bu hafta, -1 geçen hafta. Hafta pazartesi başlar. */
  week(k = 0) { const now = (new Date().getDay() + 6) % 7, days = Array.from({ length: 7 }, (_, i) => ({ o: i - now + k * 7, ...D.days[Store.day(i - now + k * 7)] })), sum = f => days.reduce((a, x) => a + (x[f] || 0), 0); return { days, n: days.filter(x => x.l).length, l: sum('l'), say: sum('say'), ok: sum('ok') - sum('rok'), no: sum('no') - sum('rno'), /* rok/rno: ders sonunda yeniden sorulanlar, ilk deneme sayılmaz */ secs: sum('secs'), part: days.some(x => x.l && x.secs == null) }; },
  /** 'good' iyi biliyor, 'mid' pekişiyor, 'hard' zorlanıyor: yakın zamanda yanıldı ve henüz toparlamadı ya da söylerken anlaşılamadı */
  level(x) {
    const s = x.s?.say || [0, 0];
    if ((x.no && x.b < 3) || (s[1] > 1 && s[1] > s[0])) return 'hard';
    // Yeni kayıtta ikinci gün yalnızca telafiyle kazanılan yıldızlar yeterli olmaz.
    const old = x.legacyGood || (!x.firstDay && (x.g == null || x.g >= 2));
    return x.b > 3 && (old || (x.g >= 2 && x.recallDay > x.firstDay)) ? 'good' : 'mid';
  },
  words() { const r = { good: [], mid: [], hard: [] }; Object.keys(D.w).filter(w => WORDS[w]).forEach(w => r[this.level(D.w[w])].push(w)); const p = w => { const x = D.w[w]; return x.no * 2 + (x.s?.say?.[1] || 0) + (x.h || 0) * .3 - x.ok * .4; }; r.hard.sort((a, b) => p(b) - p(a) || D.w[b].t - D.w[a].t); return r; },
  why(w) { // en çok yanıldığı beceri; eski kayıtlarda bu bilgi olmayabilir
    const s = D.w[w].s || {}, k = Object.keys(s).filter(k => s[k][1]).sort((a, b) => s[b][1] - s[a][1] || s[a][0] - s[b][0] || (a === 'use') - (b === 'use'))[0], hears = k !== 'hear' && s.hear && s.hear[0] && !s.hear[1];
    const t = { hear: 'duyunca tanımakta zorlanıyor.', see: 'resmini bulurken karıştırıyor.', tr: 'Türkçesiyle eşlerken karıştırıyor.', oku: 'yazısını okuyunca karıştırıyor.', yaz: 'duyduğunu yazarken zorlanıyor.', spell: 'harflerini dizerken karıştırıyor.', use: 'cümle içinde kullanırken zorlanıyor.', say: 'söylerken zorlanıyor.' }[k]; return !t ? '' : hears ? 'Duyunca tanıyor, ' + t : t[0].toLocaleUpperCase('tr') + t.slice(1);
  },
  lines() { return Object.keys(D.sen).filter(e => (LINES.has(e) || SOZ.has(e)) && D.sen[e].no && D.sen[e].b < 2).sort((a, b) => D.sen[b].no - D.sen[a].no || D.sen[b].t - D.sen[a].t); },
  whyLine(e) { const x = D.sen[e], k = Object.keys(x.k).sort((a, b) => x.k[b] - x.k[a])[0]; return { missing: 'Bir parçasını unutuyor.', extra: 'Araya başka kelime karıştırıyor.', tr: 'Türkçesini kurarken zorlanıyor.', blank: 'Boşluğa uyan kelimeyi karıştırıyor.', say: 'Söylerken zorlanıyor.', anla: 'Duyunca anlamını karıştırıyor.', durum: 'Hangi durumda söyleneceğini karıştırıyor.' }[k] || 'Kelimelerin sırasını karıştırıyor.'; },
  /** Son bitirilen derslerin önerilerinden her gün biri */
  home() { const a = HOME.filter(x => D.done[x[0]]).slice(-5); return a.length ? a[Math.round(new Date(Store.day() + 'T12:00') / 864e5) % a.length] : null; },
  /** Günler sonra, ipucu vermeden ilk sorulduğunda hatırladıkları (son 28 gün) → [bildi, soruldu]. near: 1-2 gün sonra · far: en az 3 gün sonra */
  memory() { const s = k => { let a = 0; for (let i = 0; i < 28; i++) a += D.days[Store.day(-i)]?.[k] || 0; return a; }, h = s('hok'), u = s('uok'); return { near: [h, h + s('hno')], far: [u, u + s('uno')] }; },
  /** Son 28 günün ilk denemeleri, beceri beceri → { d: [doğru, soru], … } */
  skills() { const r = {}; for (const k of 'dokyc') { r[k] = [0, 0]; for (let i = 0; i < 28; i++) { const x = D.days[Store.day(-i)]?.bec?.[k]; if (x) { r[k][0] += x[0]; r[k][1] += x[0] + x[1]; } } } return r; },
  /** Serbest konuşmada ipucusuz kurduğu cümleler → [kaç kez, son cümleleri] */
  serbest() { const A = Object.values(D.serbest); return [A.reduce((n, x) => n + (x.n || 0), 0), A.flatMap(x => (x.son || []).slice(0, 2))]; },
  /** Derste hiç görmediği cümleler → [yardımsız kurduğu, sorulan] */
  yeni() { const A = Object.values(D.yeni); return [A.filter(x => x.b).length, A.length]; },
  /** Bu hafta ilk kez karşılaşıp en az bir kez doğru bildiği kelimeler */
  fresh() { const a = Store.day(-((new Date().getDay() + 6) % 7)); return Object.keys(D.w).filter(w => WORDS[w] && D.w[w].ok > 0 && (D.w[w].firstDay || '') >= a); },
  /** Bitirdiği derslerden, en yeni başta. does: "söyleyebiliyor" demeye kanıt var (kelimelerinin çoğunu resme bakıp kendisi söyledi; anlama derslerinde başka gün hatırladı) · sure: çoğunu başka bir gün de bildi.
      Kalıp dersinde kelimeler eskidir: kanıt cümlelerden aranır, en az ikisini kendisi söylemiş olmalı */
  can() { return UNITS.flatMap(u => u.lessons.map(l => ({ l, u }))).filter(x => D.done[x.l.id] && CAN[x.l.id]).map(x => { const S = x.l.sentences, P = isPattern(x.l) || !!x.l.soz, W = learns(x.l), K = P ? D.sen : D.w, most = f => W.filter(w => K[w] && f(K[w])).length >= W.length * .6, t = CAN[x.l.id], sure = most(y => (P ? y.g : y.st) > 1), said = (x.l.soz ? W : S.map(s => s[0])).filter(e => D.sen[e]?.p).length, own = P ? said > 1 : most(y => y.p) || said > 0; return { t, tr: x.l.tr, ws: W, img: x.l.soz ? x.l.soz.find(z => z.img).img : P ? S[0][2] : WORDS[W[0]].img, hue: x.u.hue, sure, own, does: /anlayabiliyor$/.test(t) ? sure : own }; }).reverse(); },
  /** Resme bakıp, ipucu almadan kendisinin söylediği kelimeler */
  said() { return Object.keys(D.w).filter(w => WORDS[w] && D.w[w].p).length; },
  time(s) { const m = Math.round(s / 60); return !s ? '–' : m < 1 ? '1 dakikadan az' : m < 60 ? `${m} dakika` : `${m / 60 | 0} saat${m % 60 ? ` ${m % 60} dakika` : ''}`; },
};

/* ---------- Ortak ayar parçaları ---------- */
const setRow = (k, t, d) => `<label class="sw"><span><b>${t}</b><small>${d}</small></span><input type="checkbox" data-set="${k}" ${D.set[k] ? 'checked' : ''}><i></i></label>`;
const setSound = () => setRow('sfx', 'Ses efektleri', 'Düğme ve ödül sesleri') + setRow('haptic', 'Titreşim', 'Android’de tam, iPhone’da sınırlı') + setRow('narrate', 'Panda sesi', 'Matematikte sesli destek') + setRow('lessMotion', 'Hareketi azalt', 'Kayma ve kutlama hareketleri azalır');
const setTheme = () => `<div class="seg th" role="group" aria-label="Görünüm">${[['auto', 'Otomatik'], ['light', 'Gündüz'], ['dark', 'Gece']].map(([k, t]) => `<button data-th="${k}" aria-pressed="${D.set.theme === k}" aria-selected="${D.set.theme === k}">${t}</button>`).join('')}</div>`;
const setMevsim = () => `<div class="seg mv" role="group" aria-label="Mevsim süsleri">${Object.entries(Mevsim.AD).map(([k, t]) => `<button data-mv="${k}" aria-pressed="${D.set.mevsim === k}" aria-selected="${D.set.mevsim === k}">${t}</button>`).join('')}</div>`;
function bindSet(e) {
  $$('[data-set]', e).forEach(c => c.onchange = () => { D.set[c.dataset.set] = c.checked; document.documentElement.dataset.calm = !!D.set.lessMotion; if (!D.set.narrate && Subjects.mode === 'math') Sound.stop(); Store.save(); sfx('lift'); Haptic('tap'); });
  const seg = (q, now) => $$(q, e).forEach((b, i, all) => b.onclick = () => { now(b); Store.save(); all.forEach(x => { x.ariaSelected = x === b; x.ariaPressed = x === b; }); }); seg('[data-th]', b => { D.set.theme = b.dataset.th; applyTheme(); }); seg('[data-mv]', b => { D.set.mevsim = b.dataset.mv; applyTheme(); }); seg('[data-day]', b => { D.set.daily = +b.dataset.day; });
}
/** Dişli düğmesi: çocuğun da değiştirebileceği ayarlar */
function settings() { bindSet(sheet(`<h2>Ayarlar</h2><div class="scrolly"><div class="setrow">${setSound()}</div>${setTheme()}</div>`, [['VELİ PANELİ', 'go', () => gate(() => parentPanel(), 'Veli paneli büyükler içindir. ')], ['Kapat', 'link']])); }

/* ---------- Yedek ve ana ekran ---------- */
const Evde = { ask: null, app: !!navigator.standalone || matchMedia('(display-mode: standalone)').matches, get risk() { return Mic.apple && !this.app; } }; // risk: iPhone, Safari'de açılan sitelerin kaydını bir hafta girilmezse silebiliyor
addEventListener('beforeinstallprompt', e => { e.preventDefault(); Evde.ask = e; dispatchEvent(new Event('indi')); });
const Backup = {
  /** Yedeği dosya olarak verir. iPhone ve iPad'de paylaşma penceresi açılır ("Dosyalar'a Kaydet") */
  async out() {
    Store.save(); const name = `pandalingo-yedek-${Store.day()}.txt`, f = new File([Store.pack()], name, { type: 'text/plain' }), done = () => { D.bk = Store.day(); Store.save(); dispatchEvent(new Event('indi')); toast('Yedek hazır'); };
    if (Mic.apple && navigator.canShare?.({ files: [f] })) try { await navigator.share({ files: [f] }); return done(); } catch (e) { if (e.name === 'AbortError') return; }
    const a = document.createElement('a'); a.download = name; a.href = URL.createObjectURL(f); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); done();
  },
  in() { const i = h('<input type="file" accept=".txt,.json,text/plain,application/json" hidden>'); document.body.append(i); i.onchange = async () => { const f = i.files[0]; i.remove(); if (f) this.ask(f.size < 4e6 ? await f.text().catch(() => '') : ''); }; i.click(); },
  /** Önce dosyada ne olduğunu gösterir, sonra sorar */
  ask(text) {
    let o; try { o = JSON.parse(text); } catch (_) {} const n = x => Object.keys(x && typeof x === 'object' ? x : {}).length; if (o?.oyun !== 'pandalingo2' || !o.kayit) return sheet('<h2>Bu dosya yedek değil</h2><p>“pandalingo-yedek” ile başlayan dosyayı seçin. Oyundaki ilerlemeye dokunulmadı.</p>', [['TAMAM', 'go']]);
    const d = /^\d{4}-\d\d-\d\d$/.test(o.gun) ? new Date(o.gun + 'T12:00').toLocaleDateString('tr') : ''; sheet(`<h2>Bu yedek yüklensin mi?</h2><p>${d ? `${d} tarihli. ` : ''}${Object.keys(o.kayit.done || {}).filter(k => /l\d+$/.test(k)).length} ders, ${n(o.kayit.w)} kelime.</p><p>Bu cihazdaki ilerlemenin yerine geçer (${Object.keys(D.done).filter(k => /l\d+$/.test(k)).length} ders, ${n(D.w)} kelime).</p>`, [['YEDEKTEN YÜKLE', 'go', () => { if (Store.unpack(text)) location.reload(); else sheet('<h2>Yedek yüklenemedi</h2><p>Dosya bozuk görünüyor.</p>', [['TAMAM', 'go']]); }], ['Vazgeç', 'link']]);
  },
};
const HOMESTEPS = `<ol><li>Önce <b>Yedek al</b>’a basın, dosyayı kaydedin.</li><li>Safari’de <b>Paylaş</b> düğmesine, sonra <b>Ana Ekrana Ekle</b>’ye basın.</li><li>Oyunu ana ekrandan açın. Veli panelinin Ayarlar bölümünde <b>Yedekten yükle</b>’ye basın.</li></ol>`;
/** İnternetsiz kullanımın durumu; indirme sürerken yerinde yenilenir */
async function offlineRow(box) {
  if (!box) return; if (!Offline.can) return box.innerHTML = '<p>Bu tarayıcı oyunu internetsiz açamıyor.</p>'; let L, M; try { L = await Offline.list(); M = await Offline.missing(); } catch (_) { return box.innerHTML = '<p>Şu an bakılamadı. İnternete bağlanınca yeniden deneyin.</p>'; } if (!box.isConnected) return;
  const mb = a => a.reduce((s, x) => s + x.n, 0) / 1048576, y = Math.floor((1 - mb(M) / (mb(L) || 1)) * 100), kulak = (Store.d.ears === Ears.FILE ? 0 : 32) + (Store.d.kulak === Kulak.FILE ? 0 : 22);
  box.innerHTML = !L.length ? '<p>Şu an bakılamadı.</p>' : !M.length ? `<p>${ICON.ok} Bütün dersler bu cihazda. İnternet olmadan da oynanır.${!kulak || !Mic.canRecord ? '' : ` Konuşma soruları için bir kez daha internet gerekir (${kulak} MB).`}</p>` : `<div class="bar" role="progressbar" aria-valuenow="${y}" aria-valuemin="0" aria-valuemax="100"><i style="width:${y}%"></i></div><p>${Offline.err === 'yer' ? 'Cihazda yer kalmadı. Yer açıp yeniden deneyin.' : Offline.err && !Offline.on ? 'İnternet kesildi. Bağlanınca kaldığı yerden sürer.' : Offline.on ? `İniyor… ${Math.ceil(mb(M))} MB kaldı.` : `Şu anki ve bir sonraki tema kendiliğinden iner. Hepsi için ${Math.ceil(mb(M))} MB daha gerekir.`}</p>${Offline.on && Offline.want.size === UNITS.length ? '' : '<button class="btn" data-indir>HEPSİNİ İNDİR</button>'}`;
}

/* ---------- Veli paneli ---------- */
function parentPanel(at = 'sum') {
  const behind = ['#top', '#view', '#tabs'].map(q => $(q)), e = h(`<section class="vp" role="dialog" aria-modal="true" aria-label="Veli paneli" tabindex="-1"><header><button class="ghost" data-x aria-label="Paneli kapat">${ICON.x}</button><b>Veli paneli</b></header><div class="seg" role="tablist">${[['sum', 'İngilizce'], ['words', 'Kelimeler'], ['math', 'Matematik'], ['set', 'Ayarlar']].map(([k, t]) => `<button role="tab" data-p="${k}">${t}</button>`).join('')}</div><main></main></section>`), m = $('main', e);
  const live = () => { offlineRow($('.indir', m)); const y = $('.sonyedek', m); if (y) y.textContent = lastBackup(); }; addEventListener('indi', live); Offline.hold();
  const close = () => { removeEventListener('keydown', key); removeEventListener('indi', live); behind.forEach(x => x.inert = false); Sound.stop(); e.remove(); if (Subjects.mode === 'math') MathPractice.ciz(); else render(); }, key = x => { if (x.key === 'Escape' && !$('.sheet')) close(); }; addEventListener('keydown', key);
  const show = k => { Sound.stop(); $$('[data-p]', e).forEach(b => b.ariaSelected = b.dataset.p === k); m.innerHTML = k === 'math' ? MathParent.view() : VIEW[k](); m.scrollTop = 0; bindSet(m); MathParent.bind(m); live(); };
  $('[data-x]', e).onclick = close; $$('[data-p]', e).forEach(b => b.onclick = () => show(b.dataset.p));
  m.onclick = async x => { const b = x.target.closest('button'); if (!b) return; if (b.dataset.school) { close(); Subjects.maths(); MathPractice.ac(b.dataset.school); return; } if (Subjects.mode !== 'english' && ('work' in b.dataset || 'show' in b.dataset)) { close(); Subjects.english(); return b.dataset.work != null ? hardLesson() : void new Show(ended, true); } if (b.dataset.en) { const en = b.dataset.en; b.classList.add('on'); await Sound.say(await Sound.voiceOf(en), 'en', en); b.classList.remove('on'); } else if ('work' in b.dataset) { close(); hardLesson(); } else if ('show' in b.dataset) { close(); new Show(ended, true); } else if ('yedek' in b.dataset) Backup.out(); else if ('yukle' in b.dataset) Backup.in(); else if ('indir' in b.dataset) { Offline.get(UNITS.map(u => u.id)); if (D.set.speak && Mic.canRecord) Ears.load().then(() => dispatchEvent(new Event('indi'))); } else if ('ekle' in b.dataset) { const a = Evde.ask; Evde.ask = null; b.remove(); a?.prompt?.(); } else if ('warn' in b.dataset) { delete D.warn; Store.save(); show('sum'); } else if ('all' in b.dataset) { $$('.yap[hidden]', b.parentElement).forEach(x => x.hidden = false); b.remove(); } else if ('reset' in b.dataset) gate(() => { Store.reset(); location.reload(); }, 'Bütün ilerleme silinecek. '); };
  behind.forEach(x => x.inert = true); $('#app').append(e); show(at); e.focus({ preventScroll: true }); if (!calm.matches) e.animate([{ transform: 'translateY(40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 240, easing: out }); return e;
}
const heard = en => `<button class="ses" data-en="${esc(en)}" aria-label="Dinle: ${esc(en)}">${ICON.say}</button>`;
const lastBackup = () => { const n = D.bk ? Store.gapOf(D.bk, Store.day()) : -1; return n < 0 ? 'Henüz yedek alınmadı.' : `Son yedek: ${n ? n + ' gün önce' : 'bugün'}.`; };
/** Kayıtla ilgili bir sorun ya da risk varsa panelin en üstünde yazar */
const warnCard = () => Store.note === 'dolu' ? '<section class="uyari"><h3>İlerleme kaydedilemiyor</h3><p>Cihazda yer kalmamış olabilir. Yer açın, yoksa bugün yaptıkları silinir.</p></section>'
  : D.warn ? `<section class="uyari"><h3>${D.warn === 'yedek' ? 'Kayıt onarıldı' : 'Kayıt okunamadı'}</h3><p>${D.warn === 'yedek' ? 'Kayıt bozulmuştu. Oyun son sağlam günden sürüyor, o günden sonrası eksik olabilir.' : 'Oyun baştan başladı. Yedek dosyanız varsa Ayarlar bölümünden yükleyebilirsiniz.'}</p><button class="btn ak" data-warn>TAMAM</button></section>`
  : Evde.risk ? `<section class="uyari"><h3>Oyunu ana ekrana ekleyin</h3><p>iPhone ve iPad, Safari’de açılan oyunun ilerlemesini bir hafta girilmezse silebilir. Ana ekrandan açılınca bu olmaz.</p>${HOMESTEPS}<button class="btn ak" data-yedek>YEDEK AL</button></section>` : '';
/** Beş beceri ayrı ayrı. Az sorulmuş beceride oran yazılmaz */
function beceriCard() {
  const S = Report.skills(), [bil, sor] = Report.yeni(), [ser, son] = Report.serbest(), n = Store.debts().length, konus = D.set.speak && Mic.canRecord;
  const row = (k, t) => { const [a, q] = S[k]; return `<div class="hafiza"><span>${t}</span><b>${k === 'k' && !konus ? 'Kapalı' : q < 5 ? 'Daha az soruldu' : `${q} sorudan ${a} doğru`}</b>${q < 5 || (k === 'k' && !konus) ? '' : `<div class="bar" aria-hidden="true"><i style="width:${a / q * 100}%"></i></div>`}</div>`; };
  return `<section class="kanit beceri"><h3>Hangi beceride nerede?</h3>${row('d', 'Dinleme')}${row('k', 'Konuşma')}${row('o', 'Okuma')}${row('c', 'Cümle kurma')}${row('y', 'Yazma')}<p class="sub kck">Son dört haftada, yardım almadan verdiği ilk cevaplar. Yazma bu yaşta kısa kelimelerle sınırlıdır.</p>${sor ? `<p><b>Hiç görmediği ${sor} cümleden ${bil} tanesini kendisi kurdu.</b> Ezber değil, öğrendiğini kullanma ölçüsüdür.</p>` : ''}${ser ? `<p><b>${ser} kez şık ve ipucu olmadan kendi cümlesini söyledi.</b> Son cümleleri: ${son.map(x => `<span lang="en">“${esc(x)}”</span>`).join(' ')}</p>` : ''}${Object.keys(D.kart).length ? `<p><b>Konuşma kartlarında ${Kartlar.ikidil()} kelimenin hem İngilizcesini hem Türkçesini söyledi.</b> ${Object.keys(D.kart).filter(w => WORDS[w]).length} kelimeyi en az bir yönde söyledi.</p>` : ''}${n && konus ? `<p>Söylemeyi sonraya bıraktığı ${n} söz var. Oyun bunları başka günlerde yeniden sorar, tema sonunda söylemesini bekler.</p>` : ''}</section>`;
}
const VIEW = {
  sum() {
    const w = Report.week(), p = Report.week(-1), top = Math.min(5, Math.max(3, ...w.days.map(x => x.l || 0))), G = ['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'], tip = Report.home(), cur = currentNode(), row = (a, b) => `<div class="satir"><span>${a}</span><b>${b}</b></div>`;
    const before = Object.keys(D.days).some(d => d < Store.day(w.days[0].o) && D.days[d].l), nodes = cur && NODES.get(cur.u);
    const R = Report.words(), good = R.good.length, met = good + R.mid.length + R.hard.length, yeni = Report.fresh().length, { near, far } = Report.memory(), asked = near[1] + far[1], knew = near[0] + far[0], pct = asked ? knew / asked : 0, last = D.shows.at(-1), gun = last ? Store.gapOf(last.d, Store.day()) : 0;
    const bar = (t, [a, n]) => n ? `<div class="hafiza"><span>${t}</span><b>${n} sorudan ${a} doğru</b><div class="bar" aria-hidden="true"><i style="width:${a / n * 100}%"></i></div></div>` : '';
    return `${warnCard()}<h2>${good ? `${good} İngilizce kelimeyi iyi biliyor` : met ? `${met} İngilizce kelimeyle tanıştı` : 'İngilizce öğrenmeye hazır'}</h2><p class="sub">${met ? `${yeni ? `Bu hafta ${yeni} yeni kelime öğrendi. ` : ''}${good ? `Toplam ${met} kelimeyle tanıştı.` : 'Aynı kelimeleri başka günlerde de bilince “iyi biliyor” deriz.'}` : 'İlk dersten sonra ne öğrendiği burada görünür.'}</p>
      ${met ? `<section class="kanit"><h3>Öğrendikleri aklında kalıyor mu?</h3>${asked ? `${bar('1-2 gün sonra', near)}${bar('3 gün ve daha sonra', far)}<p class="sub kck">Oyun, öğrendiği kelimeleri günler sonra ipucu vermeden yeniden sorar. Sayılar son dört haftanın ilk cevaplarıdır.</p>${asked > 7 && pct < .6 ? '<p><b>Çoğunu unutuyor.</b> Bu hafta yeni ders yerine Tekrar sekmesini açmanızı öneririz.</p>' : ''}` : '<p>Henüz belli değil. Oyun, kelimeleri birkaç gün sonra ipucu vermeden yeniden soracak. Sonucu burada göreceksiniz.</p>'}</section>` : ''}
      ${met ? beceriCard() : ''}
      ${Show.ready() ? `<section class="ev duy"><h3>Kendi kulağınızla duyun</h3>${Report.said() ? `<p><b>Şimdiye kadar ${Report.said()} kelimeyi resme bakıp kendisi söyledi.</b></p>` : ''}<p>Panda beş soru sorar, çocuğunuz İngilizcesini size söyler. Şık ve ipucu yoktur. İki dakika sürer.</p>${last ? `<p><b>${gun ? gun + ' gün önce' : 'Bugün'} ${last.v ? `size ${last.n} sözden ${last.ok} tanesini söyledi.` : `“Ailene göster” oynadı: ${last.n} sözden ${last.ok} tanesi.`}</b></p>` : ''}<button class="btn sun" data-show>ŞİMDİ DENEYİN</button></section>` : ''}
      <h3>${w.n ? `Bu hafta ${w.n} gün çalıştı` : 'Bu hafta henüz çalışmadı'}</h3><p class="sub">${w.l ? `Toplam ${w.l} ders. ` : ''}${p.l ? `Geçen hafta ${p.n} gün, ${p.l} ders yaptı.` : before ? 'Geçen hafta çalışmadı.' : ''}</p>
      <div class="gun" role="img" aria-label="${w.days.map((x, i) => `${G[i]}: ${x.l || 0} ders`).join(', ')}" style="--n:${top}">${w.days.map((x, i) => `<div class="${x.o ? x.o > 0 ? 'gelecek' : '' : 'bugun'}"><span class="kut">${x.l ? '<i></i>'.repeat(Math.min(x.l, 5)) + (x.l > 5 ? `<b>${x.l}</b>` : '') : '<i class="bos"></i>'}</span><small>${x.o ? G[i] : 'Bugün'}</small></div>`).join('')}</div><p class="sub kck">Her kutu bir ders, tekrar ya da hikâye.</p>
      <div class="satirlar">${row('Çalışma süresi', Report.time(w.secs))}${row('İngilizce konuşma', w.say ? `${w.say} kez` : '–')}${row('İlk denemede doğru', w.ok + w.no ? `%${Math.round(w.ok / (w.ok + w.no) * 100)}` : '–')}</div>${w.part ? '<p class="sub kck">Süre günlere göre yeni sayılıyor, bu hafta eksik görünebilir.</p>' : ''}
      <section class="ev"><h3>Bugün evde birlikte</h3>${tip ? `<p>${esc(tip[1])}</p>${tip[2].map(en => `<div class="soz">${heard(en)}<span><b lang="en">${esc(en)}</b><small>${esc(lineTr(en))}</small></span></div>`).join('')}` : '<p>İlk ders bitince burada birlikte yapabileceğiniz kısa bir öneri çıkacak.</p>'}</section>
      <h3>Şu an nerede?</h3>${cur ? `<div class="yer hue-${cur.u.hue}">${lessonPic(cur.l || cur.u.lessons[0])}<div><b>${cur.u.id[1]}. tema: ${esc(cur.u.tr)}</b><small>Sırada: ${esc(cur.k === 'lesson' ? cur.l.tr : { chest: 'Hediye sandığı', story: 'Hikâye, ' + cur.u.story.tr, exam: 'Bölüm sonu' }[cur.k])}</small><div class="bar"><i style="width:${nodes.filter(isDone).length / nodes.length * 100}%"></i></div></div></div>` : '<p>Bütün temaları bitirdi. Tekrar sekmesiyle pekiştirebilir.</p>'}`;
  },
  words() {
    const Y = Report.can(), r = Report.words(), S = Report.lines(), n = r.good.length + r.mid.length + r.hard.length, K = [['good', 'İyi biliyor'], ['mid', 'Pekişiyor'], ['hard', 'Zorlanıyor']], list = (h, A, f, note) => A.length ? `<div class="yaplar"><h3>${h}</h3>${A.map((x, i) => `<div class="yap hue-${x.hue}" ${i > 3 ? 'hidden' : ''}>${art(x.img)}${f(x)}</div>`).join('')}${A.length > 4 ? `<button class="link" data-all>Hepsini göster (${A.length})</button>` : ''}<p class="sub kck">${note}</p></div>` : ''; if (!n) return '<h2>Henüz kelime yok</h2><p class="sub">İlk ders bitince öğrendiği kelimeler burada görünür.</p>';
    return `<h2>${n} kelimeyle tanıştı</h2><div class="uc" aria-hidden="true">${K.map(([k]) => r[k].length ? `<i class="k-${k}" style="flex:${r[k].length}"></i>` : '').join('')}</div><div class="lej">${K.map(([k, t]) => `<span class="k-${k}">${t} <b>${r[k].length}</b></span>`).join('')}</div>
      <p class="sub kck">Yeni kelimelerde “İyi biliyor” için en az iki farklı günde doğru cevap ve sonraki bir günde ipucusuz ilk seçim gerekir.</p>
      ${list('Artık şunları yapabiliyor', Y.filter(x => x.does), x => `<span>${esc(x.t[0].toLocaleUpperCase('tr') + x.t.slice(1))}</span><em class="ok">${x.own ? 'Söyledi' : 'Hatırladı'}</em>`, '“Söyledi”: sözlerinin çoğunu resme bakıp, ipucu almadan kendisi söyledi.')}
      ${list('Bunları tanıyor', Y.filter(x => !x.does), x => `<span>${esc(x.tr)}<small lang="en">${esc(x.ws.join(/[.!?]$/.test(x.ws[0]) ? ' ' : ', '))}</small></span><em class="${x.sure ? 'ok' : ''}">${x.sure ? 'Hatırladı' : 'Yeni'}</em>`, 'Duyunca ya da görünce biliyor. “Hatırladı”: çoğunu başka bir gün de bildi. Söylemesi için birlikte “Ailene göster” oynayın.')}
      <h3>En çok zorlandığı kelimeler</h3>${r.hard.length ? r.hard.slice(0, 6).map(w => { const y = Report.why(w); return `<div class="zor">${art(WORDS[w].img)}<div><b lang="en">${esc(w)}</b> <em>${esc(WORDS[w].tr)}</em>${y ? `<p>${y}</p>` : ''}</div>${heard(w)}</div>`; }).join('') : '<p class="sub">Şu an zorlandığı bir kelime görünmüyor.</p>'}
      <h3>Zorlandığı cümle ve sözler</h3>${S.length ? S.slice(0, 4).map(en => `<div class="zor c"><div><b lang="en">${esc(en)}</b><br><em>${esc(lineTr(en))}</em><p>${Report.whyLine(en)}</p></div>${heard(en)}</div>`).join('') : `<p class="sub">${Object.keys(D.sen).length ? 'Şu an zorlandığı bir cümle görünmüyor.' : 'Cümleler yeni sayılmaya başladı, birkaç ders sonra burada görünür.'}</p>`}
      ${n > 3 && (r.hard.length || S.length) ? '<button class="btn go" data-work>BUNLARLA 5 DAKİKA ÇALIŞ</button>' : ''}`;
  },
  set() {
    return `<h3>Günde kaç yeni ders?</h3><div class="seg" role="group" aria-label="Günde kaç yeni ders">${[[2, '2'], [3, '3'], [5, '5'], [0, 'Sınırsız']].map(([k, t]) => `<button data-day="${k}" aria-pressed="${D.set.daily === k}" aria-selected="${D.set.daily === k}">${t}</button>`).join('')}</div><p class="sub kck">Sınır dolunca Panda tekrar oynamayı önerir. Bitirilen dersler her zaman açıktır.</p>
      <h3>Oyun</h3><div class="setrow">${setSound()}${setRow('speak', 'Konuşma alıştırmaları', 'Mikrofon gerekir')}${setRow('unlock', 'Bütün dersleri aç', 'Okulda işlenen konuya atlamak için')}</div><div class="mikdene"><button class="btn" data-mik>${ICON.mic} MİKROFONU DENE</button><p class="sub kck" aria-live="polite">Dokun, “Hello” de. Duyup duymadığını burada gör.</p></div><h3>Görünüm</h3>${setTheme()}<h3>Mevsim süsleri</h3>${setMevsim()}<p class="sub kck">Haritada kışın kar, sonbaharda yaprak… “Kendiliğinden” seçilirse cihazın tarihine bakar. Derslerde görünmez.</p>
      <h3>İnternetsiz kullanım</h3><div class="indir" aria-live="polite"><p>Bakılıyor…</p></div>
      <h3>İlerlemeyi koruma</h3><p class="sub">İlerleme yalnızca bu cihazda durur. Cihaz değişince ya da tarayıcı verileri silinince kaybolur. Ara sıra yedek alın. <span class="sonyedek">${lastBackup()}</span></p><div class="ikili"><button class="btn ak" data-yedek>YEDEK AL</button><button class="btn ak" data-yukle>YEDEKTEN YÜKLE</button></div>${Evde.ask ? '<button class="btn" data-ekle>ANA EKRANA EKLE</button>' : ''}
      <h3>MEB 2. sınıf temaları</h3>${UNITS.map(u => { const n = NODES.get(u), y = Math.floor(n.filter(isDone).length / n.length * 100); return `<div class="tema hue-${u.hue}"><span>${esc(u.tr)}</span><div class="bar"><i style="width:${y}%"></i></div><em>%${y}</em></div>`; }).join('')}<p class="sub kck">240 sözün 200 tanesi programdan, kalanı oyunun eki (duygular, taşıtlar, oyuncaklar gibi). Programdaki 57 cümle kalıbının hepsi derslerde geçer. Oyun okuldaki dersi destekler; MEB onayı almış değildir.</p>
      <p class="fine">Bilgiler yalnızca bu cihazda durur, hiçbir yere gönderilmez. Telefon ve tablet ayrı ayrı sayar. Konuşmayı Panda’nın kulağı cihazın içinde dinler, çocuğunuzun sesi hiçbir yere gönderilmez. Bunun için bir kez 54 MB indirilir (İngilizce 32, konuşma kartlarının Türkçesi 22). İndirme bitene kadar konuşma soruları bekler ya da geçilir. <a href="gizlilik.html">Gizlilik sayfası</a></p><button class="link coral-t" data-reset>İlerlemeyi sıfırla</button>`;
  },
};
addEventListener('click', e => { const b = e.target.closest('[data-mik]'); if (b) tryMic(b); });
const SURUM = 'v26'; // sw.js içindeki V ile aynı olmalı (cihaz.cjs denetler)
/** Veli mikrofonu dener; sorun olursa alttaki küçük satır nedenini gösterir (cihazdan dışarı çıkmaz) */
async function tryMic(b) {
  const p = b.nextElementSibling, say = (t, i = '') => { if (p.isConnected) p.innerHTML = esc(t) + (i ? `<br><small>${esc(i)}</small>` : ''); }; if (b.disabled) return; b.disabled = true; Sound.boot(); Sound.stop(); Mic.info = null; const T0 = Mic.last;
  try { if (Ears.state !== 'ready') { say('Panda’nın kulağı hazırlanıyor…'); if (!await Ears.load()) return say('Panda’nın kulağı inemedi. İnternete bağlanıp yeniden dene.'); }
    await wait(200); let r = await Mic.hear('Hello', { onLevel() {}, onStage: x => say(x === 'listen' ? 'Dinliyorum, “Hello” de…' : 'Bir bakayım…') }); const i = Mic.info, y = v => (v * 100).toFixed(2).replace('.', ',');
    const inf = i ? `${SURUM} · yol ${i.way} · ${Math.round(i.rate / 1000)} kHz · ${i.state} · en yüksek ${y(i.top)} · sessizlik ${y(i.floor)} · söz ${i.spoke} ms / ${i.secs.toFixed(1)} sn${i.tepki ? ` · tepki ${(i.tepki / 1000).toFixed(1).replace('.', ',')} sn` : ''}${r.heard && r.heard.length ? ' · duyulan: ' + r.heard.at(-1) : ''}` : SURUM + ' · ' + (r.error ? r.neden || r.error : 'durduruldu');
    say(r.error === 'not-allowed' ? 'Mikrofon izni kapalı. Cihazın ayarlarından PandaLingo için mikrofona izin ver.' : r.error ? 'Mikrofon açılamadı.' : r.ok ? 'Mikrofon çalışıyor, “Hello” duyuldu!' : r.silent ? 'Mikrofon açıldı ama hiç ses gelmedi.' : r.heard.length ? 'Ses geliyor ama başka bir şey duyuldu. Bir daha dene.' : i && i.spoke > 160 ? 'Ses geliyor ama kelime anlaşılmadı. Bir daha dene.' : 'Ses çok kısık geldi. Mikrofona yaklaşıp bir daha dene.', inf);
  } catch (e) { say('Mikrofon denenemedi.', SURUM + ' · ' + (e.name || e)); } finally { Mic.last = T0; b.disabled = false; }
}
/** Zorlandığı kelime ve cümlelerle kısa tekrar; dörtten az kelime varsa sırası gelenlerle tamamlanır */
function hardLesson() {
  const ws = Report.words().hard.slice(0, 8), ls = new Set(); for (const w of Store.due()) { if (ws.length > 5) break; if (!ws.includes(w)) ws.push(w); } ws.forEach(w => ls.add(WORDS[w].lesson));
  let ss = Report.lines().filter(e => LINES.has(e)).slice(0, 5).map(e => LINES.get(e)); if (!ss.length) ss = UNITS.flatMap(u => u.lessons.filter(l => ls.has(l.id) && D.done[l.id]).flatMap(l => l.sentences.map(s => [s, u]))); [...new Set([...ws.map(w => WORDS[w].unit), ...ss.map(x => x[1].id)])].forEach(Sound.preload);
  const zor = Report.lines().filter(e => SOZ.has(e)).slice(0, 2).map(e => ({ ...Make.soru(e, 'sec'), review: true })); zor.forEach(x => Sound.preload(x.unit)); // zorlandığı günlük sözler
  new Lesson({ steps: [...zor, ...Make.mixed(ws, ss, 10 - zor.length, ['listen', 'build', 'name', 'spell', 'say', 'pairs', 'dictate', 'pick', 'speak'])], reward: 10, onEnd: ended });
}
