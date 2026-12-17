/**
 * PandaLingo — hazır ses dosyalarını üretir (Google Cloud Text-to-Speech).
 *
 * Kullanım (pandalingo klasöründe, oyun http://localhost:8765 adresinde açıkken):
 *   node tools/make-audio.js                 # eksik sesleri üret
 *   node tools/make-audio.js --list          # sadece seslendirilecek metinleri say
 *   node tools/make-audio.js --sample        # ses denemesi: audio/_samples/ altına birkaç örnek
 *   Sonra: python tools/panda-voice.py   # yeni kayıtları panda sesine çevir (audio/panda/)
 *   VOICE_EN=en-US-Chirp3-HD-Aoede VOICE_TR=tr-TR-Chirp3-HD-Kore node tools/make-audio.js   # varsayılan sesler (yayındaki dosyalar bunlarla üretildi)
 *
 * API anahtarı koda yazılmaz: istek X-Goog-Api-Key başlığıyla gider, değeri ortam sağlar
 * (GOOGLE_TTS_KEY ortam değişkeni ya da ağ katmanındaki gizli anahtar).
 * Çıktı: audio/en/*.mp3, audio/tr/*.mp3 ve audio/manifest.json
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'audio');
const URL_GAME = process.env.GAME_URL || 'http://localhost:8765/';
const VOICE = {
  en: process.env.VOICE_EN || 'en-US-Chirp3-HD-Aoede',
  tr: process.env.VOICE_TR || 'tr-TR-Chirp3-HD-Kore',
};
const RATE = { en: +(process.env.RATE_EN || 0.85), tr: +(process.env.RATE_TR || 0.95) };
// Selamlama, övgü ve kutlama cümleleri daha canlı (hızlı) okunur; tools/panda-voice.py bunlara ek neşe verir
const RATE_EXCITED = { en: 0.95, tr: 1.05 };
const EXCITED_PATH = path.join(ROOT, 'tools', 'panda-voice-excited.json');
let EXCITED = new Set();
const rateOf = (lang, text) => EXCITED.has(`${lang}|${text}`) ? RATE_EXCITED[lang] : RATE[lang];
const KEY = process.env.GOOGLE_TTS_KEY || 'injected-by-proxy';
const args = new Set(process.argv.slice(2));

/** Oyunun söyleyebileceği tüm metinleri oyunun kendisinden topla */
async function collect() {
  const { chromium } = require('playwright');
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  const p = await b.newPage();
  await p.goto(URL_GAME);
  const items = await p.evaluate(() => {
    const out = [];
    const add = (lang, text) => { if (text && String(text).trim()) out.push([lang, String(text).trim()]); };
    for (const th of LEVELS) {
      add('en', th.title);
      for (const m of th.missions) {
        add('en', m.title);
        for (const w of m.words) { add('en', w.text); add('en', spellOf(w)); add('tr', w.tr); }
      }
    }
    for (const game of Object.values(sceneGames)) {
      for (const item of game.items) for(const give of [true,false]) add('en',sceneLine(game,item,give));
    }
    for (const [,question,,answers] of conversations.flat()) {
      add('en', question);
      answers.forEach(answer => add('en', answer));
    }
    for (const [en, tr] of Object.values(GUIDE)) { add('en', en); add('tr', tr); }
    PRAISE.en.forEach(x => add('en', x)); PRAISE.tr.forEach(x => add('tr', x));
    'abcdefghijklmnopqrstuvwxyz'.split('').forEach(l => add('en', l));
    const excited = [];
    for (const k of ['hello', 'play', 'explore', 'hooray']) if (GUIDE[k]) { excited.push('en|' + GUIDE[k][0], 'tr|' + GUIDE[k][1]); }
    PRAISE.en.forEach(x => excited.push('en|' + x)); PRAISE.tr.forEach(x => excited.push('tr|' + x));
    return { out, excited };
  });
  await b.close();
  const seen = new Set();
  EXCITED = new Set(items.excited);
  fs.writeFileSync(EXCITED_PATH, JSON.stringify([...EXCITED], null, 1));
  return items.out.filter(([l, t]) => { const k = l + '|' + t; if (seen.has(k)) return false; seen.add(k); return true; });
}

async function synth(lang, text, voice) {
  const isLetter = /^[a-z]$/.test(text);
  const body = {
    // noktalamasız tek kelimeyi Google bazen boş okur ("Bir", "Et"): sonuna nokta ekle
    input: { text: isLetter ? text.toUpperCase() + '.' : /[.!?,…]$/.test(text) ? text : text + '.' },
    voice: { languageCode: lang === 'tr' ? 'tr-TR' : 'en-US', name: voice },
    audioConfig: { audioEncoding: 'MP3', speakingRate: rateOf(lang, text), sampleRateHertz: 24000 },
  };
  for (let attempt = 1; attempt <= 4; attempt++) {
    const r = await fetch('https://texttospeech.googleapis.com/v1/text:synthesize', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': KEY },
      body: JSON.stringify(body),
    });
    if (r.ok) return Buffer.from((await r.json()).audioContent, 'base64');
    const msg = await r.text();
    if (r.status === 429 || r.status >= 500) { await new Promise(s => setTimeout(s, 1500 * attempt)); continue; }
    throw new Error(`${r.status} ${msg.slice(0, 300)}`);
  }
  throw new Error('çok fazla yeniden deneme');
}

(async () => {
  if (args.has('--sample')) {
    const dir = path.join(OUT, '_samples'); fs.mkdirSync(dir, { recursive: true });
    const voices = (process.env.SAMPLE_VOICES || 'en-US-Chirp3-HD-Leda,en-US-Chirp3-HD-Puck,tr-TR-Chirp3-HD-Leda,tr-TR-Chirp3-HD-Puck').split(',');
    for (const v of voices) {
      const lang = v.startsWith('tr') ? 'tr' : 'en';
      const text = lang === 'tr' ? 'Süper! Şimdi sıra sende, sen söyle!' : 'Red Apple. Three Pencils. The cat is on the bed.';
      fs.writeFileSync(path.join(dir, v + '.mp3'), await synth(lang, text, v));
      console.log('örnek', v);
    }
    return;
  }
  const items = await collect();
  const chars = items.reduce((n, [, t]) => n + t.length, 0);
  console.log(`${items.length} metin, ${chars} karakter (en: ${items.filter(i => i[0] === 'en').length}, tr: ${items.filter(i => i[0] === 'tr').length})`);


  const manPath = path.join(OUT, 'manifest.json');
  const manifest = fs.existsSync(manPath) ? JSON.parse(fs.readFileSync(manPath, 'utf8')) : {};
  if (args.has('--list')) {
    const missing = items.filter(([lang,text]) => {
      const rel = manifest[lang + '|' + text];
      return !rel || !fs.statSync(path.join(ROOT, rel), {throwIfNoEntry:false})?.size;
    });
    console.log('Eksik kayıt:', missing.length);
    missing.forEach(([lang,text]) => console.log(lang, text));
    return;
  }
  let made = 0, failed = 0;
  for (const [lang, text] of items) {
    const key = `${lang}|${text}`;
    const name = crypto.createHash('sha1').update(`${VOICE[lang]}|${rateOf(lang, text)}|${key}`).digest('hex').slice(0, 12) + '.mp3';
    const rel = `audio/${lang}/${name}`;
    const abs = path.join(ROOT, rel);
    // Panda sesine dönüştürülmüş kopya varsa (tools/panda-voice.py) oyun onu çalar
    const panda = `audio/panda/${lang}/${name}`;
    const usable = r => fs.statSync(path.join(ROOT, r), {throwIfNoEntry:false})?.size;
    if (usable(rel)) { manifest[key] = usable(panda) ? panda : rel; continue; }
    try {
      fs.mkdirSync(path.dirname(abs), { recursive: true });
      const bytes = await synth(lang, text, VOICE[lang]);
      if (!bytes.length) throw new Error('Boş ses kaydı');
      fs.writeFileSync(abs + '.tmp', bytes);
      fs.renameSync(abs + '.tmp', abs);
      manifest[key] = rel; made++;
      if (made % 20 === 0) { fs.writeFileSync(manPath, JSON.stringify(manifest, null, 1)); console.log(`… ${made}`); }
    } catch (e) { failed++; console.error('HATA', key, e.message); if (failed >= 3 && !made) process.exit(1); }
  }
  // artık kullanılmayan dosyaları manifestten çıkar
  const keep = new Set(items.map(([l, t]) => `${l}|${t}`));
  for (const k of Object.keys(manifest)) if (!keep.has(k)) delete manifest[k];
  fs.writeFileSync(manPath, JSON.stringify(manifest, null, 1));
  if (failed) process.exitCode = 1;
  console.log(`bitti: ${made} yeni, ${failed} hata, manifestte ${Object.keys(manifest).length}`);
})();
