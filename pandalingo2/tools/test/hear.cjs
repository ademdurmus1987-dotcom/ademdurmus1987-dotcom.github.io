// Panda'nın kulağı kayıtları dinler: söz doğru anlaşılıyor mu?  node hear.cjs liste.json parça toplam   (liste: [[paket, anahtar], …])
const { chromium } = require('playwright'), L = JSON.parse(require('fs').readFileSync(process.argv[2])), [i, n] = [+process.argv[3] || 0, +process.argv[4] || 1];
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] }), p = await b.newPage(); await p.addInitScript(() => { localStorage.pandalingo2 = JSON.stringify({ v: 1, tips: { hi: 1 } }); }); await p.goto('http://localhost:8765/pandalingo2/'); await p.waitForTimeout(500);
  console.log('kulak', await p.evaluate(() => { Sound.boot(); return Ears.load(); }));
  const l = L.filter((_, k) => k % n === i && L[k][1].includes('|en|')); let ok = 0;
  for (const [pack, key] of l) {
    const r = await p.evaluate(async ([pack, key]) => { const ix = await (window.__ix ||= fetch('audio/index.json', { cache: 'no-store' }).then(r => r.json())), B = await ((window.__b ||= {})[pack] ||= fetch(`audio/${pack}.bin`, { cache: 'no-store' }).then(r => r.arrayBuffer())), [o, len] = ix[pack][key], a = await Sound.ctx.decodeAudioData(B.slice(o, o + len)); return Ears.check(a.getChannelData(0), a.sampleRate, key.split('|')[2]); }, [pack, key]).catch(e => ({ heard: [e.message] }));
    if (r.ok) ok++; else console.log('ANLAŞILMADI', pack, key, '→', r.heard.join(' / '));
  }
  console.log(ok === l.length ? 'TAMAM' : 'SORUN', 'parça', i, 'anlaşılan', ok + '/' + l.length); await b.close(); process.exit(ok === l.length ? 0 : 1);
})();
