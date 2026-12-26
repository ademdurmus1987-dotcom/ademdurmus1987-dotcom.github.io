// Karışan kelimeler: doğru söylenen kabul, rakibi söylenen ret ediliyor mu? Oyunun kendi kulağı kayıtları dinler.
// node rakip.cjs dogru|hepsi|yanlis|cumle|cumleyanlis|eksik [parça toplam]   (dogru: kelimeler, normal ve ince sesle · hepsi: doğru söylenen bütün kelime ve cümleler, kulak rastgele 24 kelime yerine BÜTÜN öteki kelimeleri birden dinlerken; şansa bağlı reddi yakalar, çıkan çift Ears.KARISIR'a yazılır · yanlis: her rakip çift · cumle: sesli sorulan bütün cümleler · cumleyanlis: aynı kalıpta tek kelimesi farklı cümleler · eksik: anlamlı bir sözcüğü kayıttan kesilip çıkarılmış cümleler; en çok %10'u kabul edilebilir)
const { chromium } = require('playwright'), [, , mode = 'dogru', i = 0, n = 1] = process.argv;
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage(); await p.addInitScript(() => { localStorage.pandalingo2 = JSON.stringify({ v: 1, tips: { hi: 1 } }); }); await p.goto((process.env.URL || 'http://localhost:8765') + '/pandalingo2/'); await p.waitForTimeout(400);
  if (!await p.evaluate(() => { Sound.boot(); return Ears.load(); })) { console.log('SORUN kulak açılmadı'); process.exit(1); }
  if (mode === 'eksik') {
    const r = await p.evaluate(async ([i, n]) => {
      let seed = 91 + i; const rnd = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296; const ix = await fetch('audio/index.json').then(r => r.json()), C = Sound.ctx, R = C.sampleRate, bins = {}, bad = []; let top = 0;
      const S = [...new Set(UNITS.flatMap(u => u.lessons.flatMap(l => l.sentences.map(s => s[0]))))].filter(s => bare(soundWords(s)).length > 3).filter((_, k) => k % n === i);
      const pad = x => { const a = Math.round(.35 * R), y = new Float32Array(a * 2 + x.length); for (let k = 0; k < y.length; k++) y[k] = (rnd() * 2 - 1) * .0017; x.forEach((v, k) => y[a + k] += v); return y; };
      // sözcüklerin kayıttaki yeri: aynı kulak, yalnızca bu cümleyi bekleyerek
      const yer = async (x, en) => { const len = Math.floor(x.length * 16000 / R), oc = new OfflineAudioContext(1, len + 9600, 16000), bf = oc.createBuffer(1, x.length, R); bf.copyToChannel(x, 0); const s = oc.createBufferSource(); s.buffer = bf; s.connect(oc.destination); s.start(.2); const pcm = (await oc.startRendering()).getChannelData(0);
        return new Promise(ok => { const k = new Ears.model.KaldiRecognizer(16000, JSON.stringify([Ears.plain(en), '[unk]'])), W = []; let c = 0; k.setWords(true); const got = m => { if (m.result && m.result.result) W.push(...m.result.result); if (++c === 2) { k.remove(); ok(W.map(w => [w.start - .2, w.end - .2])); } }; k.on('result', got); k.on('partialresult', got); k.acceptWaveformFloat(pcm, 16000); k.retrieveFinalResult(); }); };
      for (const en of S) {
        let q, key; for (q in ix) if (key = Object.keys(ix[q]).find(k => k.split('|')[1] === 'en' && k.split('|')[2] === en && !k.endsWith('|s'))) break; if (!key) continue;
        const B = await (bins[q] ||= fetch(`audio/${q}.bin`).then(r => r.arrayBuffer())), [o, l] = ix[q][key], x = (await C.decodeAudioData(B.slice(o, o + l))).getChannelData(0), W = await yer(x, en), T = Ears.plain(en).split(' '); if (W.length !== T.length) continue;
        for (let j = 0; j < T.length; j++) { const son = j === T.length - 1; if (son ? T[j] === 'please' : SMALL.has(T[j]) || ARTICLES.has(T[j]) || T[j] === 'there' || T[j].length < 3) continue;
          const a = Math.round((j ? Math.max(W[j][0], W[j - 1][1]) : 0) * R), z = son ? x.length : Math.round(W[j][1] * R), y = new Float32Array(x.length - z + a); y.set(x.subarray(0, a)); y.set(x.subarray(z), a); top++; const c = await Ears.check(pad(y), R, en); if (c.ok) bad.push(`${en} (${T[j]} yok) → ${c.heard.join(' / ')}`); }
      } return { top, bad };
    }, [+i, +n]); console.log(`eksik ${i}/${n}:`, `${r.top - r.bad.length}/${r.top}`, 'eksik cümle reddedildi', r.bad.length <= r.top * .1 ? 'TAMAM' : 'SORUN'); r.bad.forEach(x => console.log('  ', x)); await b.close(); process.exit(r.top && r.bad.length <= r.top * .1 ? 0 : 1);
  }
  const J = await p.evaluate(async mode => {
    window.ix = await fetch('audio/index.json').then(r => r.json()); window.bins = {}; const all = Object.entries(ix).flatMap(([q, o]) => Object.keys(o).map(k => [q, k])).filter(([, k]) => k.split('|')[1] === 'en'), by = {}; all.forEach(x => (by[Ears.plain(x[1].split('|')[2])] ||= []).push(x));
    const SOR = new Set([...Object.keys(WORDS), ...UNITS.flatMap(u => u.lessons.flatMap(l => l.sentences.map(x => x[0])))]); // yalnızca sesli sorulanlar (market siparişleri yalnızca dinletilir)
    if (mode === 'cumleyanlis') { const S = [...SOR].filter(t => t.includes(' ')), w = S.map(soundWords); return S.flatMap((x, a) => S.flatMap((y, c) => { const k = a !== c && w[a].length === w[c].length && w[a].filter((q, j) => q !== w[c][j]).length === 1 && all.find(z => z[1].split('|')[2] === x && !z[1].endsWith('|s')); return k ? [[...k, y, 1]] : []; })); }
    if (mode === 'hepsi') { const asil = Ears.grammar; Ears.grammar = function (t) { const g = asil.call(this, t), one = this.plain(t).split(' '), far = Object.keys(WORDS).map(w => this.plain(w)).filter(x => x && !x.includes(' ') && !this.ALIAS[x] && !one.some(o => this.KARISIR[o]?.includes(x) || editDistance(o, x) < 3 || soundKey(o) === soundKey(x))); return [...new Set([...g.filter(w => w !== '[unk]'), ...far]), '[unk]']; }; }
    const kelime = () => Object.keys(WORDS).map(w => Ears.plain(w)).filter(w => !w.includes(' ')).flatMap(w => (by[w] || []).flatMap(([q, k]) => [[q, k, w, 1], [q, k, w, 1.2]])), cumle = () => all.filter(([, k]) => k.split('|')[2].includes(' ') && SOR.has(k.split('|')[2])).map(([q, k]) => [q, k, k.split('|')[2], 1]);
    if (mode === 'dogru') return kelime(); if (mode === 'cumle') return cumle(); if (mode === 'hepsi') return [...kelime(), ...cumle()];
    return Object.entries(Ears.RIVAL).flatMap(([w, r]) => r.flatMap(s => (by[s] || []).filter(x => !x[1].endsWith('|s')).slice(0, 1).map(([q, k]) => [q, k, w, 1])));
  }, mode);
  const L = J.filter((_, k) => k % n == i), bad = [];
  for (let k = 0; k < L.length; k += 25) bad.push(...await p.evaluate(async ([P, want]) => { const out = []; for (const [q, key, exp, hiz] of P) { const B = await (bins[q] ||= fetch(`audio/${q}.bin`).then(r => r.arrayBuffer())), [o, l] = ix[q][key], a = await Sound.ctx.decodeAudioData(B.slice(o, o + l)), r = await Ears.check(a.getChannelData(0), Math.round(a.sampleRate * hiz), exp); if (!!r.ok !== want) out.push(`${key}${hiz > 1 ? ' (ince)' : ''} → beklenen "${exp}", duyulan "${r.heard.join(' / ')}"`); } return out; }, [L.slice(k, k + 25), !mode.endsWith('yanlis')]));
  const ret = mode.endsWith('yanlis'), iyi = L.length && bad.length <= (ret ? Math.max(2, L.length * .02) : 0); // doğru söz bir kez bile reddedilmemeli; yanlışta en çok %2 (birkaç çift sesle ayrılmıyor: bed/bird)
  console.log(iyi ? 'TAMAM' : 'SORUN', mode, `${i}/${n}:`, L.length - bad.length + '/' + L.length, ret ? 'yanlış söz reddedildi' : 'doğru söz kabul edildi'); bad.forEach(x => console.log('  ', x)); await b.close(); process.exit(iyi ? 0 : 1);
})();
