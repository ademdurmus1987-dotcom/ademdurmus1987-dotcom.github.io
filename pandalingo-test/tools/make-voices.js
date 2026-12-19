/**
 * PandaLingo — ders karakterlerinin (Ece, Can) seslerini üretir (Google Cloud Text-to-Speech).
 * Panda konuşmaları make-audio.js + panda-voice.py ile ayrıca üretilir.
 *
 * Kullanım (pandalingo klasöründe, oyun http://localhost:8765 adresinde açıkken):
 *   node tools/make-voices.js          # eksikleri üret
 *   node tools/make-voices.js --list   # sadece say
 * Metinler oyundaki voiceTexts() listesinden gelir: [karakter, dil, metin].
 * Çıktı: audio/voice/<karakter>/*.mp3 ve audio/voices.json
 * API anahtarı koda yazılmaz: GOOGLE_TTS_KEY ortam değişkeni ya da ağ katmanındaki gizli anahtar.
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const ROOT = path.join(__dirname, '..');
const URL_GAME = process.env.GAME_URL || 'http://localhost:8765/';
const KEY = process.env.GOOGLE_TTS_KEY || 'injected-by-proxy';
const CAST = {
  ece: { en: ['en-US-Chirp3-HD-Aoede', 0.85], tr: ['tr-TR-Chirp3-HD-Kore', 0.95] },
  can: { en: ['en-US-Chirp3-HD-Puck', 0.88], tr: ['tr-TR-Chirp3-HD-Puck', 1.0] },
};

async function collect() {
  const { chromium } = require('playwright');
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto(URL_GAME);
  const items = await p.evaluate(() => typeof voiceTexts === 'function' ? voiceTexts() : []);
  await b.close();
  const seen = new Set();
  return items.filter(([c, l, t]) => { const k = c + '|' + l + '|' + t; if (seen.has(k) || !t) return false; seen.add(k); return true; });
}
async function synth(lang, text, [voice, rate]) {
  const body = {
    input: { text: /[.!?,…]$/.test(text) ? text : text + '.' },
    voice: { languageCode: lang === 'tr' ? 'tr-TR' : 'en-US', name: voice },
    audioConfig: { audioEncoding: 'MP3', speakingRate: rate, sampleRateHertz: 24000 },
  };
  for (let attempt = 1; attempt <= 4; attempt++) {
    const r = await fetch('https://texttospeech.googleapis.com/v1/text:synthesize', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': KEY }, body: JSON.stringify(body),
    });
    if (r.ok) return Buffer.from((await r.json()).audioContent, 'base64');
    const msg = await r.text();
    if (r.status === 429 || r.status >= 500) { await new Promise(s => setTimeout(s, 1500 * attempt)); continue; }
    throw new Error(`${r.status} ${msg.slice(0, 300)}`);
  }
  throw new Error('çok fazla yeniden deneme');
}
(async () => {
  const items = await collect();
  const manPath = path.join(ROOT, 'audio', 'voices.json');
  const manifest = fs.existsSync(manPath) ? JSON.parse(fs.readFileSync(manPath, 'utf8')) : {};
  const plan = items.map(([c, lang, text]) => {
    const cfg = CAST[c] && CAST[c][lang];
    const name = crypto.createHash('sha1').update(`${cfg}|${c}|${lang}|${text}`).digest('hex').slice(0, 12) + '.mp3';
    return { key: `${c}|${lang}|${text}`, c, lang, text, cfg, rel: `audio/voice/${c}/${name}` };
  }).filter(x => x.cfg);
  const usable = r => fs.statSync(path.join(ROOT, r), { throwIfNoEntry: false })?.size;
  const missing = plan.filter(x => !usable(x.rel));
  console.log(`${plan.length} replik, eksik ${missing.length}`);
  if (process.argv.includes('--list')) { missing.forEach(x => console.log(x.key)); return; }
  let made = 0, failed = 0;
  for (const x of plan) {
    if (usable(x.rel)) { manifest[x.key] = x.rel; continue; }
    try {
      const bytes = await synth(x.lang, x.text, x.cfg);
      if (!bytes.length) throw new Error('Boş ses kaydı');
      fs.mkdirSync(path.dirname(path.join(ROOT, x.rel)), { recursive: true });
      fs.writeFileSync(path.join(ROOT, x.rel), bytes);
      manifest[x.key] = x.rel; made++;
    } catch (e) { failed++; console.error('HATA', x.key, e.message); if (failed >= 3 && !made) process.exit(1); }
  }
  const keep = new Set(plan.map(x => x.key));
  for (const k of Object.keys(manifest)) if (!keep.has(k)) delete manifest[k];
  fs.writeFileSync(manPath, JSON.stringify(manifest, null, 1));
  if (failed) process.exitCode = 1;
  console.log(`bitti: ${made} yeni, ${failed} hata, listede ${Object.keys(manifest).length}`);
})();
