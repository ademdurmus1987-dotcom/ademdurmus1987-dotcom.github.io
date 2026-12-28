// Adem'in telefon kaydında (v25) bulunan hatalar geri gelmesin:  node -r ./tools/test/ingilizce-ac.cjs tools/test/telefon.cjs   (URL=adres)
// 1 mikrofon pakette hiç açılmıyordu (izin eksik) · 2 sarı ve kırmızı panel inerken yeşile dönüyordu · 3 bitişte çubuk %92'de kalıyordu
// 4 yazı "kur" ya da "yaz" derken ses "çevir" ya da "diz" diyordu · 5 el sallayan çocuğa hem "Hi" hem "Good morning" şıkkı geliyordu
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), U = process.env.URL || 'http://localhost:8765/pandalingo2/'; let bad = 0; const ok = (t, v, x = '') => { if (!v) bad++; console.log(v ? 'TAMAM' : 'SORUN', t, x); };
(async () => {
  const M = fs.readFileSync(path.join(__dirname, '../../android/AndroidManifest.xml'), 'utf8'), izin = [...M.matchAll(/uses-permission android:name="android\.permission\.([A-Z_]+)"/g)].map(m => m[1]).sort().join();
  ok('pakette yalnız mikrofonun gerektirdiği iki izin var', izin === 'MODIFY_AUDIO_SETTINGS,RECORD_AUDIO', izin);
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), p = await (await b.newContext({ viewport: { width: 392, height: 780 }, serviceWorkers: 'block' })).newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(U + '?deneme=9y'); await p.waitForTimeout(600);
  const r = await p.evaluate(async () => {
    const out = {}, konus = [], bit = () => document.querySelectorAll('.welcome,.sheet,section.lesson').forEach(e => e.remove()); Sound.say = async (w, l, t) => { konus.push(t); }; Store.d.tips = Object.fromEntries('hi help pick hear build buildtr dictate pairs speak recall spell first yesno chat blank name pop move intro meet got look oku yeni sen cevap ad yas dikte'.split(' ').map(x => [x, 9])); Store.d.set.speak = true;
    const u = UNITS[0], l = u.lessons[2], ders = s => { bit(); return window.LL = new Lesson({ steps: [s, { type: 'pick', w: 'Hi', opts: ['Hi', 'fine', 'name', 'boy'] }], title: 'x', unit: u, id: 'deneme', onEnd() {} }); }, soz = { type: 'pick', w: 'fine', opts: ['Hi', 'fine', 'name', 'boy'] };
    // panelin rengi inerken değişmez
    out.renk = []; for (const [kind, res] of [['no', { ok: false, show: 'fine', tr: 'fine = iyi' }], ['soft', { soft: true, head: 'Olsun', tr: 'x' }], ['ok', { ok: true, tr: 'fine = iyi' }]]) { const L = ders(soz); await wait(500); L.result(res); await wait(500); const c = () => getComputedStyle(L.panel).backgroundColor, once = c(); L.next(); const R = []; for (let i = 0; i < 12; i++) { R.push(c()); await wait(16); } out.renk.push([kind, once, R.every(x => x === once)]); L.dead = true; }
    // koçun paneli de
    { const L = ders(soz); await wait(500); $$('.card', L.main)[0].click(); await wait(60); L.go.click(); await wait(500); const c = () => getComputedStyle(L.panel).backgroundColor, once = c(); out.koc = L.el.classList.contains('coaching'); L.go.click(); const R = []; for (let i = 0; i < 12; i++) { R.push(c()); await wait(16); } out.renk.push(['koç', once, R.every(x => x === once)]); L.dead = true; }
    // bitişte çubuk dolar
    { bit(); const L = new Lesson({ steps: [soz], title: 'x', unit: u, id: 'deneme', learn: ['fine'], onEnd() {} }); await wait(400); L.result({ ok: true }); await wait(400); L.firm = () => false; L.next(); await wait(900); out.cubuk = [$('.bar', L.el).ariaValueNow, $('.bar i', L.el).style.width]; L.dead = true; }
    // yazı ile sesin eylemi aynı: son söz çevir / diz / dokun / söyle…
    const son = t => t.replace(/[.!?]/g, '').trim().toLocaleLowerCase('tr').split(' ').pop(), ayri = { duy: 1, sec: 1, kendin: 1, ad: 1, yas: 1, cevap: 1, tanis: 1, intro: 1, meet: 1, kart: 1 }; // "Dinle…", "Şimdi sıra sende", kartların adı ("Konuşma kartları") ve soru biçimindekiler eylem çelişkisi taşımaz
    out.baslik = Object.keys(TITLE).filter(k => !ayri[k] && TALK(k) && son(TITLE[k]) !== son(TALK(k))).map(k => `${k}: “${TITLE[k]}” / “${TALK(k)}”`);
    // birden çok selam aynı resme uyar
    const S = ['Hello', 'Hi', 'Good morning', 'Goodbye', 'Welcome'].filter(w => WORDS[w]); out.selam = 0; for (let i = 0; i < 300; i++) for (const w of S) for (const rev of [false, 'both']) if (Make.others(w, 3, l.words, rev).some(o => S.includes(o))) out.selam++;
    // mikrofon açılamazsa: önce bir daha denenir, sonra söylenerek geçilir; veli panelinde gerçek neden görünür
    Object.defineProperty(Mic, 'canRecord', { get: () => true, configurable: true }); Mic.warm = () => {}; Ears.state = 'ready'; let kez = 0; navigator.mediaDevices.getUserMedia = async () => { kez++; throw new DOMException('Could not start audio source', 'NotReadableError'); };
    { const L = ders({ type: 'speak', en: 'How are you?', tr: 'Nasılsın?' }); L.canSpeak = true; await wait(500); const m = $('.mic', L.main); m.click(); await wait(500); out.mik1 = [$('.michint', L.main).textContent, L.locked]; m.click(); await wait(900); out.mik2 = [$('.mhead b', L.panel).textContent, L.locked, konus.at(-1), getComputedStyle($('.michint', L.main)).visibility, kez]; out.neden = (await Mic.hear('Hello', { onLevel() {}, onStage() {} })).neden; L.dead = true; }
    bit(); return out;
  });
  ok('panel inerken rengini koruyor', r.koc && r.renk.length === 4 && r.renk.every(x => x[2]) && new Set(r.renk.map(x => x[1])).size === 3, JSON.stringify(r.renk)); ok('bitişte ilerleme çubuğu dolu', r.cubuk[0] === '100' && r.cubuk[1] === '100%', r.cubuk.join());
  ok('başlıkta yazan eylem ile duyulan aynı', !r.baslik.length, r.baslik.join(' | ')); ok('bir selamın yanında başka selam sorulmuyor', !r.selam, r.selam);
  ok('mikrofon açılamayınca bir kez daha denetiyor', /Bir daha dokun/.test(r.mik1[0]) && !r.mik1[1], r.mik1.join(' · ')); ok('ikincide Panda söyleyerek geçiyor', /geçelim/.test(r.mik2[0]) && r.mik2[1] && /sonra yine/.test(r.mik2[2]) && r.mik2[3] === 'hidden' && r.mik2[4] >= 2, r.mik2.join(' · ')); ok('gerçek neden saklanıyor', r.neden === 'NotReadableError', r.neden);
  ok('sayfa hatası yok', !errs.length, errs.slice(0, 3).join(' | ')); await b.close(); process.exit(bad ? 1 : 0);
})();
