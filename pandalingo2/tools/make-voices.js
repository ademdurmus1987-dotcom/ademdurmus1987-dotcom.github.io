/** Karakter seslerini üretir (Google Cloud TTS, Chirp3-HD) ve bölüm bölüm tek dosyada paketler.
 *  GOOGLE_TTS_KEY="$KEY" node tools/make-voices.js   — anahtar hiçbir dosyaya yazılmaz.
 *  Ham kayıtlar CACHE klasöründe tutulur; yalnızca eksikler istenir.
 *  SAY=1 node tools/make-voices.js — hiçbir şey istemeden eksik kayıt ve harf sayısını yazar (üretim para harcar, önce onay al).
 *  SINIR=<harf> zorunlu: Adem'in onayladığı harf sayısı. Her istek (yinelenen de) CACHE/harf.txt'ye yazılır, sınır aşılacaksa durur.
 *  HAM=1 OKUMA=3 → her söz en az 3 kez okutulur, hepsi CACHE/okunus/ içinde kalır, paketlenmez. Sonra tools/kimlik-voices.py karakterin sesine en yakınını seçer; HAM'sız ikinci koşu hiçbir şey istemeden paketler.
 *  Çıktı: audio/<paket>.bin (art arda MP3) + audio/index.json { paket: { anahtar: [başlangıç, uzunluk] } } */
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { spawnSync, spawn } = require('child_process');
const vm = require('vm'), box = vm.createContext({}); vm.runInContext(['data', 'parts', 'teach', 'yeni'].map(f => fs.readFileSync(path.join(__dirname, `../js/${f}.js`), 'utf8')).join('\n') + ';this.X={allClips,partClips,clipKey}', box);
const { allClips, partClips, clipKey } = box.X, ONLY = process.env.ONLY; // ONLY=parts → yalnızca o paket üretilir, diğerlerine dokunulmaz
const EKLE = !!process.env.EKLE; // ONLY ile birlikte: eldeki kayıtlar kalır, yalnızca eksikler üretilir; pakete level-voices.py (aynı ONLY ve EKLE ile) ekler
const SAY = !!process.env.SAY, KEY = process.env.GOOGLE_TTS_KEY, CACHE = process.env.CACHE || '/tmp/pl2-voices', OUT = path.join(__dirname, '../audio');
// [İngilizce ses, Türkçe ses, hız, perde] — perde: çizgi film karakteri tınısı
const VOICE = {
  panda:  ['Leda', 'Leda', .92, 1.10],
  fox:    ['Puck', 'Puck', .92, 1.10],
  rabbit: ['Zephyr', 'Zephyr', .90, 1.16],
  turtle: ['Algieba', 'Algieba', .92, .97],
  cat:    ['Aoede', 'Aoede', .90, 1.02],
};
fs.mkdirSync(CACHE + '/okunus', { recursive: true });
const HAM = !!process.env.HAM, OKUMA = +process.env.OKUMA || 1, SINIR = +process.env.SINIR || 0, DEFTER = CACHE + '/harf.txt'; let harcanan = fs.existsSync(DEFTER) ? +fs.readFileSync(DEFTER, 'utf8') : 0;
const DAHA = new Set(process.env.DAHA ? JSON.parse(fs.readFileSync(process.env.DAHA)) : []); // HAM ile: yalnızca bu anahtarlar OKUMA kez daha okutulur
const harca = n => { if (harcanan + n > SINIR) { console.error(`DURDU: onaylanan sınır ${SINIR} harf, harcanan ${harcanan}`); process.exit(3); } harcanan += n; fs.writeFileSync(DEFTER, String(harcanan)); };
const metin = t => /[.!?…]$/.test(t) ? t : t + '.'; // Google'a giden söz
const id = s => crypto.createHash('sha1').update(s).digest('hex').slice(0, 16);
const redo = new Set(fs.existsSync(CACHE + '/redo.json') ? JSON.parse(fs.readFileSync(CACHE + '/redo.json')) : []);
/** Google bazen sözü son sesi bitmeden keser: son 30 ms'nin en gür âna oranı (büyükse kesik) */
function cutTail(wav) { const n = 240, a = new Int16Array(wav.buffer.slice(wav.byteOffset + 44, wav.byteOffset + 44 + ((wav.length - 44) >> 1 << 1))), r = []; for (let i = 0; i + n <= a.length; i += n) { let e = 0; for (let j = 0; j < n; j++) e += a[i + j] ** 2; r.push(Math.sqrt(e / n)); } const top = Math.max(0, ...r); return top < 400 ? 8 : Math.max(...r.slice(-3)) / top; } // 8: Google bazen boş kayıt gönderiyor
async function one([pack, who, lang, text, slow]) {
  const [en, tr, rate, pitch] = VOICE[who], key = clipKey(who, lang, text, slow), base = path.join(CACHE, id(key + VOICE[who]));
  if (redo.has(key)) for (const x of ['.wav', '.mp3']) fs.rmSync(base + x, { force: true });
  if (HAM || !fs.existsSync(base + '.wav')) {
    const body = { input: { text: metin(text) }, voice: { languageCode: lang === 'tr' ? 'tr-TR' : 'en-US', name: `${lang === 'tr' ? 'tr-TR' : 'en-US'}-Chirp3-HD-${lang === 'tr' ? tr : en}` },
      audioConfig: { audioEncoding: 'LINEAR16', sampleRateHertz: 24000, speakingRate: slow ? rate * .68 : lang === 'tr' ? 1 : rate } };
    const OK = `${CACHE}/okunus/${id(key + VOICE[who])}`, once = fs.existsSync(OK + '.json') ? JSON.parse(fs.readFileSync(OK + '.json')).kesik : []; if (HAM && once.length && !DAHA.has(key)) return null;
    let best = null, bt = 9, got = once.length, i0 = got; const okunus = [...once];
    if (DAHA.has(key) && once.length && lang === 'en') body.input.text = body.input.text.replace(/!/g, '.'); // ünlem sesi inceltip karakterden uzaklaştırabiliyor; söz aynı kalır
    const hiz = body.audioConfig.speakingRate; // aynı metne hep aynı kayıt gelebiliyor: 3. denemeden sonra hız çok az oynatılır
    for (let i = 1; ; i++) {
      if (got > 3 && bt > 7) body.input.text = text + '!'; // hep boş geliyorsa ünlemle iste
      body.audioConfig.speakingRate = +(hiz * [1, 1, 1, .97, 1.03, .985, 1.015, .96, 1.045, .95, 1.06, .94][Math.min(11, got)]).toFixed(3);
      harca(body.input.text.length); const r = await fetch('https://texttospeech.googleapis.com/v1/text:synthesize', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': KEY }, body: JSON.stringify(body) }).catch(e => ({ ok: false, status: 599, text: () => e.message }));
      if (r.ok) { const w = Buffer.from((await r.json()).audioContent, 'base64'), t = cutTail(w); if (t < bt) { best = w; bt = t; } okunus.push(t); fs.writeFileSync(`${OK}-${got}.wav`, w); if (++got < i0 + (bt > .05 ? Math.max(8 - i0, OKUMA) : OKUMA)) continue; if (HAM) { fs.writeFileSync(OK + '.json', JSON.stringify({ key, pack, kesik: okunus })); return null; } if (bt > .1) console.log('sonu kesik kaldı', key, bt.toFixed(2)); fs.writeFileSync(base + '.wav', best); break; }
      if (i > 14 || (r.status < 500 && r.status !== 429)) throw new Error(r.status + ' ' + String(await r.text()).slice(0, 200));
      await new Promise(s => setTimeout(s, r.status === 429 ? 9000 + Math.random() * 9000 : 1500 * i));
    }
  }
  if (!fs.existsSync(base + '.mp3') || fs.statSync(base + '.mp3').mtimeMs < fs.statSync(base + '.wav').mtimeMs /* sonradan başka okunuş seçilmiş */) await new Promise((ok, no) => {
    const trim = 'silenceremove=start_periods=1:start_threshold=-46dB:start_silence=0.03';
    const af = `${trim},areverse,${trim.replace('0.03', '0.10')},areverse,asetrate=${24000 * pitch},aresample=44100,atempo=${1 / pitch},highpass=f=70,treble=g=2:f=5000,dynaudnorm=f=200:g=5:p=0.9:m=8,alimiter=limit=0.92,afade=t=in:d=0.008`;
    spawn('ffmpeg', ['-v', 'error', '-y', '-i', base + '.wav', '-af', af, '-ac', '1', '-ar', '44100', '-b:a', '72k', '-write_xing', '0', '-id3v2_version', '0', base + '.mp3'], { stdio: 'inherit' }).on('close', c => c || !fs.statSync(base + '.mp3').size ? (fs.rmSync(base + '.mp3', { force: true }), no(new Error('boş ya da bozuk ses ' + key))) : ok());
  });
  return [pack, key, base + '.mp3', base + '.wav'];
}
(async () => {
  const old = ONLY || SAY || EKLE ? JSON.parse(fs.readFileSync(OUT + '/index.json')) : {}, all = [...allClips(), ...partClips()], seen = new Set(), clips = all.filter(c => { const k = clipKey(...c.slice(1)); return !seen.has(k) && seen.add(k); }).filter(c => !ONLY || c[0] === ONLY).filter(c => (HAM && DAHA.size) ? DAHA.has(clipKey(...c.slice(1))) : !(EKLE || SAY) || !old[c[0]]?.[clipKey(...c.slice(1))]), done = []; let n = 0, bad = 0;
  if (!SAY && !SINIR) return console.error('SINIR=<Adem\'in onayladığı harf> verilmedi; hiçbir şey istenmedi');
  if (SAY) { const harf = L => L.reduce((a, c) => a + metin(c[3]).length, 0); for (const p of new Set(clips.map(c => c[0]))) { const L = clips.filter(c => c[0] === p); console.log(p, L.length, 'kayıt,', harf(L), 'harf'); } return console.log('toplam', clips.length, 'kayıt,', harf(clips), 'harf; hiçbir şey istenmedi'); }
  await Promise.all(Array.from({ length: 5 }, async () => { while (n < clips.length) { const i = n++; try { done[i] = await one(clips[i]); } catch (e) { bad++; console.error('HATA', clips[i].slice(1, 4), e.message); if (bad > 10) process.exit(1); } } }));
  const index = old, bufs = {};
  for (const d of done) { if (!d || EKLE) continue; const [p, k, f] = d, b = fs.readFileSync(f); if (!bufs[p]) { bufs[p] = []; index[p] = {}; } index[p] ||= {}; const off = bufs[p].reduce((a, x) => a + x.length, 0); index[p][k] = [off, b.length]; bufs[p].push(b); }
  fs.mkdirSync(OUT, { recursive: true });
  for (const p in bufs) fs.writeFileSync(`${OUT}/${p}.bin`, Buffer.concat(bufs[p]));
  if (!EKLE) fs.writeFileSync(OUT + '/index.json', JSON.stringify(index));
  fs.writeFileSync(CACHE + '/map.json', JSON.stringify(done.filter(Boolean)));
  console.log('bitti', done.filter(Boolean).length, 'hata', bad, '| harcanan harf', harcanan, '/', SINIR);
})();
