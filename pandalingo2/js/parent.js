/* Ayarlar (çocuğa açık) ve veli paneli (çarpma sorusuyla açılır). Bilgiler yalnızca bu cihazdaki kayıttan okunur. */

/** Evde birlikte: [ders, ne yapılacağı, oyundaki cümleler]. Yalnızca bitirilen derslerden önerilir; Türkçeleri ve sesleri oyundan gelir */
const HOME = [
  ['u1l1', 'Sabah uyanınca İngilizce selamlaşın. Önce siz söyleyin.', ['Good morning!']],
  ['u1l2', 'Sırayla adınızı sorun. Panda yerine kendi adını söylesin.', ['What is your name?', 'My name is Panda.']],
  ['u1l3', 'Okuldan gelince hâlini sorun. Sonra o size sorsun.', ['How are you?', 'I am fine, thank you.']],
  ['u1l7', 'Kahvaltıda takvime birlikte bakın. Bugünün adını İngilizce söylesin.', ['What day is it today?', 'Today is Monday.']],
  ['u2l1', 'Çantasından bir eşya çıkarıp sorun.', ['What is this?', 'This is a pencil.']],
  ['u2l5', 'Öğretmencilik oynayın. Siz söyleyin, o yapsın. Sonra yer değiştirin.', ['Stand up, please.']],
  ['u2l6', 'Siz söyleyin, o yapsın. Sonra o söylesin, siz yapın.', ['Open the book.', 'Close the door, please.']],
  ['u2l8', 'Yaşını sorun. Cevabı bütün cümleyle versin.', ['How old are you?', 'I am seven years old.']],
  ['u2l12', 'Birlikte resim yaparken yapıştırıcıyı sizden İngilizce istesin.', ['Can I have the glue, please?', 'Yes, here you are.']],
  ['u3l3', 'Elini yüzünü yıkama zamanı gelince İngilizce söyleyin.', ['Wash your face.']],
  ['u3l4', 'Dokunma oyunu oynayın. Hızlı hızlı söyleyin, şaşıran gülsün.', ['Touch your nose.', 'Touch your ear.']],
  ['u3l6', 'Dışarı çıkarken montunu uzatıp söyleyin.', ['Put on your coat.']],
  ['u3l8', 'Akşam günün nasıl geçtiğini konuşurken sorun.', ['How do you feel?', 'I am happy.']],
  ['u3l11', 'Pencereden birlikte bakıp sorun. Cevabı havaya göre değiştirsin.', ["How's the weather?", "It's cold."]],
  ['u4l1', 'Bir aile fotoğrafına birlikte bakın, birini gösterip sorun.', ['Who is she?', 'She is my mother.']],
  ['u4l2', 'Yatmadan önce birbirinize söyleyin.', ['I love my family.']],
  ['u4l5', 'Sevdiği bir oyuncağı gösterip sorun. Robot yerine onun adını söyleyebilir.', ['What is this?', 'This is my robot.']],
  ['u4l6', 'Birbirinize küçük bir resim hazırlayıp verirken söyleyin.', ['This gift is for you.', 'Thank you!']],
  ['u5l1', 'Evde saklambaç oynayın. Siz sorun, o saklandığı odayı söylesin.', ['Where are you?', 'I am in the kitchen.']],
  ['u5l3', 'Evdeki bir eşyayı gösterip rengini sorun.', ['What colour is the sofa?', 'The sofa is purple.']],
  ['u5l4', 'Evcil hayvanlardan konuşun. Hayvanı yoksa hayalindekini söyleyebilir.', ['Do you have a pet?', 'Yes, I have a dog.']],
  ['u5l7', 'Bir topu masaya, bir kitabı çantaya koyun. Nerede olduklarını söylesin.', ['The ball is on the table.', 'The book is in the bag.']],
  ['u6l1', 'Meyve yerken sorun. Muz yerine başka meyve de söyleyebilirsiniz.', ['Do you like bananas?', 'Yes, I like bananas.']],
  ['u6l4', 'Kahvaltıda iki içecek gösterin, İngilizce seçsin.', ['Tea or milk?', 'Milk, please.']],
  ['u6l6', 'Akşam sofraya otururken söyleyin.', ['Dinner is ready!', 'Enjoy your meal!']],
  ['u6l7', 'Dışarı çıkarken siz teklif edin, o cevap versin.', ["Let's go to the park!", 'Great idea!']],
  ['u6l10', 'Sofrada ekmeği gösterip sorun. Cevabı kendisi seçsin.', ['Do you like bread?', 'Yes, I do.', "No, I don't."]],
];
/** Oyundaki bütün cümleler → [İngilizce, Türkçe, resim], bölümü */
const LINES = new Map(UNITS.flatMap(u => u.lessons.flatMap(l => l.sentences.map(s => [s[0], [s, u]]))));
const lineTr = en => LINES.get(en)?.[0][1] || UNITS.flatMap(u => u.lessons).flatMap(l => l.dialogs).flatMap(d => [[d[0], d[1]], [d[2], d[3]]]).find(x => x[0] === en)?.[1] || '';

/* ---------- Kayıttan özet ---------- */
const Report = {
  /** k: 0 bu hafta, -1 geçen hafta. Hafta pazartesi başlar. */
  week(k = 0) { const now = (new Date().getDay() + 6) % 7, days = Array.from({ length: 7 }, (_, i) => ({ o: i - now + k * 7, ...D.days[Store.day(i - now + k * 7)] })), sum = f => days.reduce((a, x) => a + (x[f] || 0), 0); return { days, n: days.filter(x => x.l).length, l: sum('l'), say: sum('say'), ok: sum('ok') - sum('rok'), no: sum('no') - sum('rno'), /* rok/rno: ders sonunda yeniden sorulanlar, ilk deneme sayılmaz */ secs: Math.max(0,sum('secs')-sum('mathSecs')), part: days.some(x => x.l && x.secs == null) }; },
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
    const t = { hear: 'duyunca tanımakta zorlanıyor.', see: 'resmini bulurken karıştırıyor.', tr: 'Türkçesiyle eşlerken karıştırıyor.', spell: 'harflerini dizerken karıştırıyor.', use: 'cümle içinde kullanırken zorlanıyor.', say: 'söylerken zorlanıyor.' }[k]; return !t ? '' : hears ? 'Duyunca tanıyor, ' + t : t[0].toLocaleUpperCase('tr') + t.slice(1);
  },
  lines() { return Object.keys(D.sen).filter(e => LINES.has(e) && D.sen[e].no && D.sen[e].b < 2).sort((a, b) => D.sen[b].no - D.sen[a].no || D.sen[b].t - D.sen[a].t); },
  whyLine(e) { const x = D.sen[e], k = Object.keys(x.k).sort((a, b) => x.k[b] - x.k[a])[0]; return { missing: 'Bir parçasını unutuyor.', extra: 'Araya başka kelime karıştırıyor.', tr: 'Türkçesini kurarken zorlanıyor.', blank: 'Boşluğa uyan kelimeyi karıştırıyor.', say: 'Söylerken zorlanıyor.' }[k] || 'Kelimelerin sırasını karıştırıyor.'; },
  /** Son bitirilen derslerin önerilerinden her gün biri */
  home() { const a = HOME.filter(x => D.done[x[0]]).slice(-5); return a.length ? a[Math.round(new Date(Store.day() + 'T12:00') / 864e5) % a.length] : null; },
  time(s) { const m = Math.round(s / 60); return !s ? '–' : m < 1 ? '1 dakikadan az' : m < 60 ? `${m} dakika` : `${m / 60 | 0} saat${m % 60 ? ` ${m % 60} dakika` : ''}`; },
};

/* ---------- Ortak ayar parçaları ---------- */
const setRow = (k, t, d) => `<label class="sw"><span><b>${t}</b><small>${d}</small></span><input type="checkbox" data-set="${k}" ${D.set[k] ? 'checked' : ''}><i></i></label>`;
const setSound = () => setRow('sfx', 'Ses efektleri', 'Düğme ve ödül sesleri') + (navigator.vibrate||window.NativePanda?setRow('haptic','Titreşim','Dokunurken hafif geri bildirim'):'')+setRow('narrate','Panda sesi','Matematikte sesli destek')+setRow('lessMotion','Hareketi azalt','Kayma ve kutlama efektlerini azaltır');
const setTheme = () => `<div class="seg th" role="group" aria-label="Görünüm">${[['auto', 'Otomatik'], ['light', 'Gündüz'], ['dark', 'Gece']].map(([k, t]) => `<button data-th="${k}" aria-pressed="${D.set.theme === k}" aria-selected="${D.set.theme === k}">${t}</button>`).join('')}</div>`;
function bindSet(e) {
  $$('[data-set]', e).forEach(c => c.onchange = () => { D.set[c.dataset.set] = c.checked; document.documentElement.dataset.calm=String(!!D.set.lessMotion); if(!D.set.narrate)Sound.stop(); Store.save(); sfx('lift'); Haptic('tap'); });
  const seg = (q, now) => $$(q, e).forEach((b, i, all) => b.onclick = () => { now(b); Store.save(); all.forEach(x => { x.ariaSelected = x === b; x.ariaPressed = x === b; }); }); seg('[data-th]', b => { D.set.theme = b.dataset.th; applyTheme(); }); seg('[data-day]', b => { D.set.daily = +b.dataset.day; });
}
/** Dişli düğmesi: çocuğun da değiştirebileceği ayarlar */
function settings() { bindSet(sheet(`<h2>Ayarlar</h2><div class="scrolly"><div class="setrow">${setSound()}</div>${setTheme()}</div>`, [['VELİ PANELİ', 'go', () => gate(() => parentPanel(), 'Veli paneli büyükler içindir. ')], ['Kapat', 'link']])); }

/* ---------- Veli paneli ---------- */
function parentPanel(at = 'sum') {
  const behind = ['#top', '#view', '#tabs'].map(q => $(q)), e = h(`<section class="vp" role="dialog" aria-modal="true" aria-label="Veli paneli" tabindex="-1"><header><button class="ghost" data-x aria-label="Paneli kapat">${ICON.x}</button><b>Veli paneli</b></header><div class="seg" role="tablist">${[['sum', 'İngilizce'], ['words', 'Kelimeler'], ['math','Matematik'], ['set', 'Ayarlar']].map(([k, t]) => `<button role="tab" data-p="${k}">${t}</button>`).join('')}</div><main></main></section>`), m = $('main', e);
  const close = () => { removeEventListener('keydown', key); behind.forEach(x => x.inert = false); Sound.stop(); e.remove(); if(Subjects.mode==='math')MathSchool.map();else render(); }, key = x => { if (x.key === 'Escape' && !$('.sheet')) close(); }; addEventListener('keydown', key);
  const show = k => { Sound.stop(); $$('[data-p]', e).forEach(b => b.ariaSelected = b.dataset.p === k); m.innerHTML = (k==='sum'||k==='math'?MathParent.summary():'')+(k==='math'?MathParent.view():VIEW[k]())+(k==='set'?MathParent.transfer():''); m.scrollTop=0;bindSet(m);MathParent.bind(m,close); };
  $('[data-x]', e).onclick = close; $$('[data-p]', e).forEach(b => b.onclick = () => show(b.dataset.p));
  m.onclick = async x => { const b = x.target.closest('button'); if (!b) return; if(b.dataset.school){close();Subjects.maths();MathSchool.start(b.dataset.school);return;} if (b.dataset.en) { const en = b.dataset.en; b.classList.add('on'); await Sound.say(await Sound.voiceOf(en), 'en', en); b.classList.remove('on'); } else if ('work' in b.dataset) { close(); if(Subjects.mode==='math')Subjects.english(); hardLesson(); } else if ('reset' in b.dataset) gate(() => { Store.reset(); location.reload(); }, 'Bütün ilerleme silinecek. '); };
  behind.forEach(x => x.inert = true); $('#app').append(e); show(at); e.focus({ preventScroll: true }); if (!calm.matches) e.animate([{ transform: 'translateY(40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 240, easing: out }); return e;
}
const heard = en => `<button class="ses" data-en="${esc(en)}" aria-label="Dinle: ${esc(en)}">${ICON.say}</button>`;
const VIEW = {
  sum() {
    const w = Report.week(), p = Report.week(-1), top = Math.min(5, Math.max(3, ...w.days.map(x => x.l || 0))), G = ['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'], tip = Report.home(), cur = currentNode(), row = (a, b) => `<div class="satir"><span>${a}</span><b>${b}</b></div>`;
    const before = Object.keys(D.days).some(d => d < Store.day(w.days[0].o) && D.days[d].l), nodes = cur && NODES.get(cur.u);
    return `<h2>${w.n ? `Bu hafta ${w.n} gün çalıştı` : 'Bu hafta henüz çalışmadı'}</h2><p class="sub">${w.l ? `Toplam ${w.l} ders. ` : ''}${p.l ? `Geçen hafta ${p.n} gün, ${p.l} ders yaptı.` : before ? 'Geçen hafta çalışmadı.' : ''}</p>
      <div class="gun" role="img" aria-label="${w.days.map((x, i) => `${G[i]}: ${x.l || 0} ders`).join(', ')}" style="--n:${top}">${w.days.map((x, i) => `<div class="${x.o ? x.o > 0 ? 'gelecek' : '' : 'bugun'}"><span class="kut">${x.l ? '<i></i>'.repeat(Math.min(x.l, 5)) + (x.l > 5 ? `<b>${x.l}</b>` : '') : '<i class="bos"></i>'}</span><small>${x.o ? G[i] : 'Bugün'}</small></div>`).join('')}</div><p class="sub kck">Her kutu bir ders, tekrar ya da hikâye.</p>
      <div class="satirlar">${row('Çalışma süresi', Report.time(w.secs))}${row('İngilizce konuşma', w.say ? `${w.say} kez` : '–')}${row('İlk denemede doğru', w.ok + w.no ? `%${Math.round(w.ok / (w.ok + w.no) * 100)}` : '–')}</div>${w.part ? '<p class="sub kck">Süre günlere göre yeni sayılıyor, bu hafta eksik görünebilir.</p>' : ''}
      <section class="ev"><h3>Bugün evde birlikte</h3>${tip ? `<p>${esc(tip[1])}</p>${tip[2].map(en => `<div class="soz">${heard(en)}<span><b lang="en">${esc(en)}</b><small>${esc(lineTr(en))}</small></span></div>`).join('')}` : '<p>İlk ders bitince burada birlikte yapabileceğiniz kısa bir öneri çıkacak.</p>'}</section>
      <h3>Şu an nerede?</h3>${cur ? `<div class="yer hue-${cur.u.hue}">${art(WORDS[(cur.l || cur.u.lessons.at(-1)).words[0]].img)}<div><b>${cur.u.id[1]}. tema: ${esc(cur.u.tr)}</b><small>Sırada: ${esc(cur.k === 'lesson' ? cur.l.tr : { chest: 'Hediye sandığı', story: 'Hikâye, ' + cur.u.story.tr, exam: 'Bölüm sonu' }[cur.k])}</small><div class="bar"><i style="width:${nodes.filter(isDone).length / nodes.length * 100}%"></i></div></div></div>` : '<p>Bütün temaları bitirdi. Tekrar sekmesiyle pekiştirebilir.</p>'}`;
  },
  words() {
    const r = Report.words(), S = Report.lines(), n = r.good.length + r.mid.length + r.hard.length, K = [['good', 'İyi biliyor'], ['mid', 'Pekişiyor'], ['hard', 'Zorlanıyor']]; if (!n) return '<h2>Henüz kelime yok</h2><p class="sub">İlk ders bitince öğrendiği kelimeler burada görünür.</p>';
    return `<h2>${n} kelimeyle tanıştı</h2><div class="uc" aria-hidden="true">${K.map(([k]) => r[k].length ? `<i class="k-${k}" style="flex:${r[k].length}"></i>` : '').join('')}</div><div class="lej">${K.map(([k, t]) => `<span class="k-${k}">${t} <b>${r[k].length}</b></span>`).join('')}</div>
      <p class="sub kck">Yeni kelimelerde “İyi biliyor” için en az iki farklı günde doğru cevap ve sonraki bir günde ipucusuz ilk seçim gerekir.</p>
      <h3>En çok zorlandığı kelimeler</h3>${r.hard.length ? r.hard.slice(0, 6).map(w => { const y = Report.why(w); return `<div class="zor">${art(WORDS[w].img)}<div><b lang="en">${esc(w)}</b> <em>${esc(WORDS[w].tr)}</em>${y ? `<p>${y}</p>` : ''}</div>${heard(w)}</div>`; }).join('') : '<p class="sub">Şu an zorlandığı bir kelime görünmüyor.</p>'}
      <h3>Zorlandığı cümleler</h3>${S.length ? S.slice(0, 4).map(en => `<div class="zor c"><div><b lang="en">${esc(en)}</b><br><em>${esc(lineTr(en))}</em><p>${Report.whyLine(en)}</p></div>${heard(en)}</div>`).join('') : `<p class="sub">${Object.keys(D.sen).length ? 'Şu an zorlandığı bir cümle görünmüyor.' : 'Cümleler yeni sayılmaya başladı, birkaç ders sonra burada görünür.'}</p>`}
      ${n > 3 && (r.hard.length || S.length) ? '<button class="btn go" data-work>BUNLARLA 5 DAKİKA ÇALIŞ</button>' : ''}`;
  },
  set() {
    return `<h3>Günde kaç yeni ders?</h3><div class="seg" role="group" aria-label="Günde kaç yeni ders">${[[2, '2'], [3, '3'], [5, '5'], [0, 'Sınırsız']].map(([k, t]) => `<button data-day="${k}" aria-pressed="${D.set.daily === k}" aria-selected="${D.set.daily === k}">${t}</button>`).join('')}</div><p class="sub kck">Sınır dolunca Panda tekrar oynamayı önerir. Bitirilen dersler her zaman açıktır.</p>
      <h3>Oyun</h3><div class="setrow">${setSound()}${setRow('speak', 'Konuşma alıştırmaları', 'Mikrofon gerekir')}${setRow('unlock', 'Bütün dersleri aç', 'Okulda işlenen konuya atlamak için')}</div><div class="mikdene"><button class="btn" data-mik>${ICON.mic} MİKROFONU DENE</button><p class="sub kck" aria-live="polite">Dokun, “Hello” de. Duyup duymadığını burada gör.</p></div><h3>Görünüm</h3>${setTheme()}
      <h3>MEB 2. sınıf temaları</h3>${UNITS.map(u => { const n = NODES.get(u), y = Math.floor(n.filter(isDone).length / n.length * 100); return `<div class="tema hue-${u.hue}"><span>${esc(u.tr)}</span><div class="bar"><i style="width:${y}%"></i></div><em>%${y}</em></div>`; }).join('')}
      <p class="fine">Bilgiler yalnızca bu cihazda durur, hiçbir yere gönderilmez. Telefon ve tablet ayrı ayrı sayar. Konuşmayı Panda’nın kulağı cihazın içinde dinler, çocuğunuzun sesi hiçbir yere gönderilmez. Bunun için bir kez 32 MB indirilir. İndirme bitene kadar konuşma soruları bekler ya da geçilir.</p><button class="link coral-t" data-reset>İlerlemeyi sıfırla</button>`;
  },
};
addEventListener('click', e => { const b = e.target.closest('[data-mik]'); if (b) tryMic(b); });
const SURUM = 'v20-m1'; // sw.js içindeki V ile aynı olmalı (cihaz.cjs denetler)
/** Veli mikrofonu dener; sorun olursa alttaki küçük satır nedenini gösterir (cihazdan dışarı çıkmaz) */
async function tryMic(b) {
  const p = b.nextElementSibling, say = (t, i = '') => { if (p.isConnected) p.innerHTML = esc(t) + (i ? `<br><small>${esc(i)}</small>` : ''); }; if (b.disabled) return; b.disabled = true; Sound.boot(); Sound.stop(); Mic.info = null; const T0 = Mic.last;
  try { if (Ears.state !== 'ready') { say('Panda’nın kulağı hazırlanıyor…'); if (!await Ears.load()) return say('Panda’nın kulağı inemedi. İnternete bağlanıp yeniden dene.'); }
    await wait(200); let r = await Mic.hear('Hello', { onLevel() {}, onStage: x => say(x === 'listen' ? 'Dinliyorum, “Hello” de…' : 'Bir bakayım…') }); const i = Mic.info, y = v => (v * 100).toFixed(2).replace('.', ',');
    const inf = i ? `${SURUM} · yol ${i.way} · ${Math.round(i.rate / 1000)} kHz · ${i.state} · en yüksek ${y(i.top)} · sessizlik ${y(i.floor)} · söz ${i.spoke} ms / ${i.secs.toFixed(1)} sn${i.tepki ? ` · tepki ${(i.tepki / 1000).toFixed(1).replace('.', ',')} sn` : ''}${r.heard && r.heard.length ? ' · duyulan: ' + r.heard.at(-1) : ''}` : SURUM + ' · ' + (r.error || 'durduruldu');
    say(r.error === 'not-allowed' ? 'Mikrofon izni kapalı. Cihazın ayarlarından PandaLingo için mikrofona izin ver.' : r.error ? 'Mikrofon açılamadı.' : r.ok ? 'Mikrofon çalışıyor, “Hello” duyuldu!' : r.silent ? 'Mikrofon açıldı ama hiç ses gelmedi.' : r.heard.length ? 'Ses geliyor ama başka bir şey duyuldu. Bir daha dene.' : i && i.spoke > 160 ? 'Ses geliyor ama kelime anlaşılmadı. Bir daha dene.' : 'Ses çok kısık geldi. Mikrofona yaklaşıp bir daha dene.', inf);
  } catch (e) { say('Mikrofon denenemedi.', SURUM + ' · ' + (e.name || e)); } finally { Mic.last = T0; b.disabled = false; }
}
/** Zorlandığı kelime ve cümlelerle kısa tekrar; dörtten az kelime varsa sırası gelenlerle tamamlanır */
function hardLesson() {
  const ws = Report.words().hard.slice(0, 8), ls = new Set(); for (const w of Store.due()) { if (ws.length > 5) break; if (!ws.includes(w)) ws.push(w); } ws.forEach(w => ls.add(WORDS[w].lesson));
  let ss = Report.lines().slice(0, 5).map(e => LINES.get(e)); if (!ss.length) ss = UNITS.flatMap(u => u.lessons.filter(l => ls.has(l.id) && D.done[l.id]).flatMap(l => l.sentences.map(s => [s, u]))); [...new Set([...ws.map(w => WORDS[w].unit), ...ss.map(x => x[1].id)])].forEach(Sound.preload);
  new Lesson({ steps: Make.mixed(ws, ss, 10, ['listen', 'build', 'spell', 'say', 'pairs', 'dictate', 'pick', 'speak']), reward: 10, onEnd: ended });
}
