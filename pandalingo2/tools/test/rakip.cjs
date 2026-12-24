// Karışan kelimeler: doğru söylenen kabul, rakibi söylenen ret ediliyor mu? Oyunun kendi kulağı kayıtları dinler.
// node rakip.cjs dogru|yanlis|cumle|cumleyanlis [parça toplam]   (dogru: kelimeler, normal ve ince sesle · yanlis: her rakip çift · cumle: sesli sorulan bütün cümleler · cumleyanlis: aynı kalıpta tek kelimesi farklı cümleler)
const { chromium } = require('playwright'), [, , mode = 'dogru', i = 0, n = 1] = process.argv;
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage(); await p.addInitScript(() => { localStorage.pandalingo2 = JSON.stringify({ v: 1, tips: { hi: 1 } }); }); await p.goto((process.env.URL || 'http://localhost:8765') + '/pandalingo2/'); await p.waitForTimeout(400);
  if (!await p.evaluate(() => { Sound.boot(); return Ears.load(); })) { console.log('SORUN kulak açılmadı'); process.exit(1); }
  const J = await p.evaluate(async mode => {
    window.ix = await fetch('audio/index.json').then(r => r.json()); window.bins = {}; const all = Object.entries(ix).flatMap(([q, o]) => Object.keys(o).map(k => [q, k])).filter(([, k]) => k.split('|')[1] === 'en'), by = {}; all.forEach(x => (by[Ears.plain(x[1].split('|')[2])] ||= []).push(x));
    const SOR = new Set([...Object.keys(WORDS), ...UNITS.flatMap(u => u.lessons.flatMap(l => l.sentences.map(x => x[0])))]); // yalnızca sesli sorulanlar (market siparişleri yalnızca dinletilir)
    if (mode === 'cumle') return all.filter(([, k]) => k.split('|')[2].includes(' ') && SOR.has(k.split('|')[2])).map(([q, k]) => [q, k, k.split('|')[2], 1]);
    if (mode === 'cumleyanlis') { const S = [...SOR].filter(t => t.includes(' ')), w = S.map(soundWords); return S.flatMap((x, a) => S.flatMap((y, c) => { const k = a !== c && w[a].length === w[c].length && w[a].filter((q, j) => q !== w[c][j]).length === 1 && all.find(z => z[1].split('|')[2] === x && !z[1].endsWith('|s')); return k ? [[...k, y, 1]] : []; })); }
    if (mode === 'dogru') return Object.keys(WORDS).map(w => Ears.plain(w)).filter(w => !w.includes(' ')).flatMap(w => (by[w] || []).flatMap(([q, k]) => [[q, k, w, 1], [q, k, w, 1.2]]));
    return Object.entries(Ears.RIVAL).flatMap(([w, r]) => r.flatMap(s => (by[s] || []).filter(x => !x[1].endsWith('|s')).slice(0, 1).map(([q, k]) => [q, k, w, 1])));
  }, mode);
  const L = J.filter((_, k) => k % n == i), bad = [];
  for (let k = 0; k < L.length; k += 25) bad.push(...await p.evaluate(async ([P, want]) => { const out = []; for (const [q, key, exp, hiz] of P) { const B = await (bins[q] ||= fetch(`audio/${q}.bin`).then(r => r.arrayBuffer())), [o, l] = ix[q][key], a = await Sound.ctx.decodeAudioData(B.slice(o, o + l)), r = await Ears.check(a.getChannelData(0), Math.round(a.sampleRate * hiz), exp); if (!!r.ok !== want) out.push(`${key}${hiz > 1 ? ' (ince)' : ''} → beklenen "${exp}", duyulan "${r.heard.join(' / ')}"`); } return out; }, [L.slice(k, k + 25), !mode.endsWith('yanlis')]));
  console.log(mode, `${i}/${n}:`, L.length - bad.length + '/' + L.length, mode.endsWith('yanlis') ? 'yanlış söz reddedildi' : 'doğru söz kabul edildi'); bad.forEach(x => console.log('  ', x)); await b.close();
})();
