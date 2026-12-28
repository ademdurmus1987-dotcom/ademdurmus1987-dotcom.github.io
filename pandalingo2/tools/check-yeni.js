/** Yeni cümleler gerçekten yeni mi, her sözü o derse kadar öğretilmiş mi, Panda'nın kaydı var mı, parçaları örtüşüyor mu?  node tools/check-yeni.js
    Hedef: her temada en az 8 yeni cümle, eksik kayıt 0, öğretilmemiş söz 0 */
const fs = require('fs'), vm = require('vm'), D = __dirname + '/../js/', c = vm.createContext({});
vm.runInContext(['data.js', 'parts.js', 'teach.js', 'yeni.js'].map(f => fs.readFileSync(D + f, 'utf8')).join('\n') + ';this.X={UNITS,WORDS,PARTS,PART_SAY,partKey,mean,YENI,OWN,PIECES,speakerOf,clipKey,allClips,partClips,ALT}', c); const { ALT, UNITS, WORDS, PARTS, PART_SAY, partKey, mean, YENI, OWN, PIECES, clipKey, allClips, partClips } = c.X;
const ix = JSON.parse(fs.readFileSync(__dirname + '/../audio/index.json')), have = new Set(Object.values(ix).flatMap(p => Object.keys(p))), ses = t => have.has(clipKey('panda', 'en', WORDS[t] ? t : PART_SAY[partKey(t)] || t, 0));
let bad = 0; const no = (...a) => { bad++; console.log('SORUN', ...a); }, tok = t => partKey(t).split(' '), srt = s => tok(s).map(x => x.toLocaleLowerCase('tr')).sort().join(' ');
const sira = UNITS.flatMap(u => u.lessons.map(l => l.id)), bil = {}, gor = new Set(), acc = new Set(); // bil[ders]: o derse kadar geçen bütün sözcükler
UNITS.forEach(u => { u.lessons.forEach(l => { [...l.words, ...l.sentences.map(s => s[0]), ...l.dialogs.flatMap(d => [d[0], d[2]])].forEach(t => tok(t).forEach(w => acc.add(w))); bil[l.id] = new Set(acc); l.sentences.forEach(s => gor.add(partKey(s[0]))); l.dialogs.forEach(d => { gor.add(partKey(d[0])); gor.add(partKey(d[2])); }); }); u.story.lines.forEach(x => x[0] !== 'q' && gor.add(partKey(x[1]))); });
const say = {}, once = new Set(); for (const y of YENI) {
  const k = partKey(y.en), P = PARTS[k]; if (!sira.includes(y.ders)) no('ders yok', y.ders, y.en); if (gor.has(k)) no('yeni değil, oyunda öğretiliyor:', y.en); if (once.has(k)) no('iki kez yazılmış:', y.en); once.add(k); say[y.u] = (say[y.u] || 0) + 1;
  if (partKey(P.map(p => p[0]).join(' ')) !== k) no('parçaları İngilizcesiyle örtüşmüyor:', y.en); if (srt(P.map(p => p[1]).join(' ')) !== srt(y.tr)) no('parçaları Türkçesiyle örtüşmüyor:', y.en, '|', y.tr);
  tok(y.en).forEach(w => bil[y.ders]?.has(w) || no(`${y.ders} dersine kadar öğretilmemiş söz “${w}”:`, y.en));
  P.forEach(([en]) => { const S = PIECES(en); if (S.length > 2 || S.some(x => /^an?$/i.test(x))) no('parça bütün okunamıyor:', en, S); S.forEach(x => ses(x) || no('kaydı yok:', x, '|', y.en)); });
}
// “lütfen” ya da yer bildiren söz başa da gelebilir: iki doğru sıra js/teach.js ALT listesinde durmalı
for (const y of YENI) if ((/please\.?\??$/i.test(y.en) || /^There (is|are) .* in the /.test(y.en)) && !ALT.en[partKey(y.en)]) no('öteki doğru sırası ALT listesinde yok:', y.en);
for (const u of UNITS) if ((say[u.id] || 0) < 8) no(u.id, 'temasında yalnızca', say[u.id] || 0, 'yeni cümle');
for (const o of OWN) { const u = UNITS.find(u => u.id === o.ders.slice(0, 2)), en = t => ['cat', 'fox', 'rabbit', 'turtle', 'panda'].some(w => have.has(clipKey(w, 'en', t, 0))); if (!have.has(clipKey(u.host, 'en', o.q, 0))) no('sorunun kaydı yok:', o.q); if (!mean(o.q)) no('sorunun anlamı yok:', o.q);
  [...o.a, ...(o.bad ? [o.bad] : [])].forEach(a => { if (!mean(a)) no('cevabın anlamı yok:', a); const P = PARTS[partKey(a)]; if (!have.has(clipKey('panda', 'en', a, 0)) && !(P && P.every(([x]) => PIECES(x).every(ses)))) no('cevabın kaydı yok:', a); tok(a).forEach(w => bil[o.ders]?.has(w) || no(`${o.ders} dersine kadar öğretilmemiş söz “${w}”:`, a)); }); }
// Her sözü oyunda söyleyen (whoSays), onu gerçekten kaydeden karakter olmalı (Adem, 2026-12-28: “karakterin sabit sesi olsun”). Bir kez bozulunca 78 cümlede tilki ya da kedi dururken Panda'nın sesi çıkıyordu
const kim = vm.runInContext('whoSays', c), birles = vm.runInContext('joinOf', c), metin = new Set(UNITS.flatMap(u => [...u.lessons.flatMap(l => [...l.words, ...l.sentences.map(s => s[0]), ...l.dialogs.flatMap(d => [d[0], d[2], d[4], d[5]])]), ...YENI.map(y => y.en)]).filter(Boolean));
for (const t of metin) { const w = kim(t); if (!have.has(clipKey(w, 'en', t, 0)) && !(w === 'panda' && birles(t).length && birles(t).every(x => have.has(clipKey('panda', 'en', x, 0))))) no('söyleyen karakterin kendi kaydı yok:', w, '|', t); }
const eksik = [...allClips(), ...partClips()].filter((x, i, A) => !have.has(clipKey(...x.slice(1))) && A.findIndex(y => clipKey(...y.slice(1)) === clipKey(...x.slice(1))) === i /* iki pakette istenen kayıt bir kez üretilir */); if (eksik.length) no('yeni cümleler', eksik.length, 'yeni kayıt istiyor:', eksik.slice(0, 5).map(x => x[3]).join(' / '));
console.log(YENI.length, 'yeni cümle', JSON.stringify(say), '|', OWN.length, 'kendi cevabı |', bad, 'sorun'); process.exit(bad ? 1 : 0);
