// Gizlilik ve gerçek mikrofon akışı: tarayıcının ses tanıması hiç açılmıyor mu, kulak hazır değilken bekliyor/geçiyor mu, mikrofondan gelen söz ayırt ediliyor mu?
// node kulak.cjs [bekle|soyle]   (ffmpeg gerekir; kayıtlardan sahte mikrofon sesi yapar)
const { chromium } = require('playwright'), fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const URL_ = process.env.URL || 'http://localhost:8765/pandalingo2/', ONLY = process.argv[2], A = path.join(__dirname, '../../audio'), D = fs.mkdtempSync(path.join(os.tmpdir(), 'kulak-')); let bad = 0; const ok = (t, v, x = '') => { if (!v) bad++; console.log(v ? 'TAMAM' : 'SORUN', t, x); };
const wav = key => { const ix = JSON.parse(fs.readFileSync(A + '/index.json')), p = Object.keys(ix).find(q => ix[q][key]), [o, n] = ix[p][key], f = path.join(D, key.replace(/\W/g, '_')); fs.writeFileSync(f + '.mp3', fs.readFileSync(`${A}/${p}.bin`).subarray(o, o + n)); execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', f + '.mp3', '-af', 'adelay=900,apad=pad_dur=1.6', '-ac', '1', '-ar', '48000', f + '.wav']); return f + '.wav'; };
async function open(mic, before) {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', ...(mic ? ['--use-file-for-fake-audio-capture=' + mic] : [])] }), p = await b.newPage({ viewport: { width: 392, height: 760 } }), out = [], errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('request', r => { if (!/^(blob|data):/.test(r.url()) && (new URL(r.url()).origin !== new URL(URL_).origin || r.method() !== 'GET')) out.push(r.method() + ' ' + r.url()); }); p.on('websocket', w => out.push(w.url()));
  await p.addInitScript(() => { window.__sr = 0; window.SpeechRecognition = window.webkitSpeechRecognition = class { constructor() { window.__sr++; } start() {} abort() {} }; const t = { hi: 1 }; 'intro pick hear build dictate pairs speak spell first yesno chat blank'.split(' ').forEach(k => t[k] = 2); if (!localStorage.pandalingo2) localStorage.pandalingo2 = JSON.stringify({ v: 1, tips: t }); });
  if (before) await before(p); await p.goto(URL_); await p.waitForTimeout(500); return { b, p, out, errs };
}
const lesson = (p, en) => p.evaluate(en => { Sound.boot(); window.L1 = new Lesson({ steps: [{ type: 'speak', en, tr: 'x' }, { type: 'pick', w: 'Hello', opts: ['Hello', 'Goodbye'] }, { type: 'speak', en, tr: 'x' }], unit: UNITS[0], onEnd() {} }); }, en);
const hint = p => p.evaluate(() => document.querySelector('.step:not(.leaving) .michint')?.textContent), clean = async ({ p, out, errs }, ad) => { ok(ad + ': tarayıcının ses tanıması hiç açılmadı', await p.evaluate(() => window.__sr === 0)); ok(ad + ': dışarıya istek yok', !out.length, out.join()); ok(ad + ': hata yok', !errs.length, errs.join()); };
(async () => {
  if (!ONLY || ONLY === 'bekle') {
    // 1) Model yavaş iniyor: mikrofon bekler, "şimdi konuşamam" ile geçilir
    let x = await open(null, p => p.route('**/ears/model*', () => {})), p = x.p; await lesson(p, 'mother'); await p.waitForTimeout(900); await p.click('.mic'); await p.waitForTimeout(900);
    ok('hazır değilken bekliyor', /hazırlıyorum/.test(await hint(p)), await hint(p)); await p.click('.step:not(.leaving) .skip'); await p.waitForTimeout(400); ok('beklerken geçilebiliyor', await p.evaluate(() => L1.locked && !L1.canSpeak && L1.wrong === 0)); await clean(x, 'yavaş indirme'); await x.b.close();
    // 2) Model hiç inemiyor: soru yanlış sayılmadan geçilir, derste başka konuşma sorusu gelmez
    x = await open(null, p => p.route('**/ears/model*', r => r.abort())); p = x.p; await lesson(p, 'mother'); await p.waitForTimeout(900); await p.click('.mic'); await p.waitForFunction(() => L1.locked, { timeout: 40000 }).catch(() => {}); await p.waitForTimeout(700); // sonuç şeridi açılsın
    ok('inemezse soru geçiliyor', await p.evaluate(() => L1.locked && L1.wrong === 0 && /hazır değil/.test(document.querySelector('.msg').innerText)), await p.evaluate(() => document.querySelector('.msg').innerText.replace(/\n/g, ' '))); await p.click('.go'); await p.waitForTimeout(900); ok('sonraki soru konuşma değil', await p.evaluate(() => L1.s.type === 'pick' && !L1.queue.slice(L1.i).some(s => s.type === 'speak')));
    await clean(x, 'indirme yok'); await x.b.close();
    // 3) Mobil veri: ilk indirme kendiliğinden başlamaz; bir kez indiyse sonraki açılışta hazırlanır
    x = await open(null, p => p.addInitScript(() => Object.defineProperty(navigator, 'connection', { value: { type: 'cellular' } }))); p = x.p; await lesson(p, 'mother'); await p.waitForTimeout(500); ok('mobil veride kendiliğinden inmiyor', await p.evaluate(() => Ears.state === 'off')); ok('dokununca iniyor', await p.evaluate(() => Ears.load())); await p.reload(); await p.waitForTimeout(500); await lesson(p, 'mother'); ok('inmişse sonraki derste hazırlanıyor', await p.evaluate(() => Ears.state !== 'off')); await clean(x, 'mobil veri'); await x.b.close();
  }
  if (!ONLY || ONLY === 'soyle') await Promise.all([['mother', 'mother', 1], ['father', 'mother', 0], ['ear', 'ear', 1], ['hand', 'hand', 1]].map(async ([say, want, v]) => {
    const x = await open(wav('panda|en|' + say)), p = x.p; await lesson(p, want); await p.evaluate(() => Ears.load()); await p.waitForTimeout(700); await p.click('.mic'); await p.waitForFunction(() => L1.locked || /Bir daha|Duyamadım/.test(document.querySelector('.step:not(.leaving) .michint')?.textContent || ''), { timeout: 25000 }).catch(() => {}); await p.waitForTimeout(700);
    ok(`mikrofona "${say}" dendi, "${want}" bekleniyor → ${v ? 'kabul' : 'ret'}`, await p.evaluate(v => v ? L1.locked && /res-ok/.test(L1.el.className) : !L1.locked, v), await p.evaluate(() => document.querySelector('.michint')?.textContent + ' / ' + L1.el.className)); await clean(x, say); await x.b.close();
  }));
  fs.rmSync(D, { recursive: true, force: true }); console.log('sorun', bad); process.exit(bad ? 1 : 0);
})();
