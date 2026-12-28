/** js/teach.js, sohbetlerin seçenekleri ve sesleri birbirini tutuyor mu?  node tools/check-teach.js  (--liste: kabul edilen sıraları yazar) */
const fs = require('fs'), vm = require('vm'), R = __dirname + '/../', D = R + 'js/', c = vm.createContext({});
vm.runInContext(['data.js', 'parts.js', 'teach.js', 'yeni.js'].map(f => fs.readFileSync(D + f, 'utf8')).join('\n') + ';this.X={UNITS,WORDS,SOZ,partKey,mean,ALSO,ALT,Orders,CAN,MOVES,FEEL,PIC,YENI,allClips,clipKey}', c);
const { YENI, UNITS, WORDS, SOZ, partKey, mean, ALSO, ALT, Orders, CAN, MOVES, FEEL, PIC, allClips, clipKey } = c.X, liste = process.argv.includes('--liste');
let bad = 0; const no = (...a) => { bad++; console.log('SORUN', ...a); }, bag = s => Orders.low(s).split(' ').sort().join(' ');
const S = UNITS.flatMap(u => u.lessons.flatMap(l => l.sentences)), clips = new Set(Object.values(JSON.parse(fs.readFileSync(R + 'audio/index.json', 'utf8')).pack || JSON.parse(fs.readFileSync(R + 'audio/index.json', 'utf8'))).flatMap(p => Object.keys(p)));

// 1. Resim çakışmaları: her ad gerçek bir kelime, her kelimeye en az üç çeldirici kalıyor
for (const [k, v] of Object.entries(PIC)) v.split(',').forEach(w => WORDS[w] || no('PIC.' + k, 'bilinmeyen kelime:', w));
for (const [w, x] of Object.entries(ALSO)) { if (!WORDS[w]) no('ALSO bilinmeyen kelime:', w); x.forEach(y => WORDS[y] || no('ALSO.' + w, 'bilinmeyen kelime:', y)); }
FEEL.forEach(w => { if (!WORDS[w]) no('FEEL', w); if (FEEL.filter(x => x !== w && !(ALSO[w] || new Set()).has(x)).length < 3) no('duyguya üç çeldirici kalmıyor:', w); });

// 2. Kelime sırası: ALT'taki her cümle gerçekten var ve yalnızca kendi sözcüklerini kullanıyor. Orada yazmayan hiçbir yer değişikliği kabul edilmiyor
const tr = new Map(S.map(s => [Orders.low(s[1]), s])), en = new Map([...S, ...YENI.map(y => [y.en, y.tr])].map(s => [partKey(s[0]), s])), bos = /^(ben|benim|onun|bizim|bir)$/;
for (const [k, L] of Object.entries(ALT.tr)) { if (!tr.has(k)) { no('ALT.tr kullanılmayan cümle:', k); continue; } L.forEach(x => { const left = k.split(' '); Orders.low(x).split(' ').forEach(w => { const i = left.indexOf(w); i < 0 ? no('ALT.tr fazladan söz:', k, '→', w) : left.splice(i, 1); }); }); }
for (const [k, L] of Object.entries(ALT.en)) { const s = en.get(k); if (!s) { no('ALT.en kullanılmayan cümle:', k); continue; } L.forEach(x => bag(x) === bag(s[0]) || no('ALT.en sözcükleri farklı (I ile i ayrı sayılır):', s[0], '→', x)); }
/** x, normal cümlenin kendisi mi? En çok "ben, benim, onun, bizim, bir" düşmüş olabilir; hiçbir söz yer değiştiremez */
const normal = (T, x) => { let i = 0; for (const w of x.split(' ')) { while (T[i] !== w) if (i >= T.length || !bos.test(T[i++])) return false; i++; } return T.slice(i).every(w => bos.test(w)); };
let yer = 0; for (const s of S) for (const toEn of [false, true]) { const k = Orders.low(toEn ? s[0] : s[1]), L = ((toEn ? ALT.en[partKey(s[0])] : ALT.tr[k]) || []).map(Orders.low), all = Orders.of(s[0], s[1], toEn); if (all[0] !== k) no('ilk sıra öğretilen cümle değil:', k); all.forEach(x => { if (toEn ? x === k : normal(k.split(' '), x)) return; L.includes(x) ? yer++ : no('normal olmayan sıra kabul ediliyor:', k, '←', x); }); }
if (liste) S.forEach(s => { const T = Orders.of(s[0], s[1], false), E = Orders.of(s[0], s[1], true); console.log(s[0].padEnd(40), T.join(' / '), E.length > 1 ? '\n' + ' '.repeat(41) + E.join(' / ') : ''); });

// 3. Ne yapabiliyor: her dersin sözü var ve "…sun" eklenebiliyor
UNITS.forEach(u => u.lessons.forEach(l => { const x = CAN[l.id]; if (!x) no('CAN eksik:', l.id); else if (!/[ea]biliyor$/.test(x)) no('CAN "…ebiliyor" ile bitmeli:', l.id, x); }));
Object.keys(CAN).forEach(k => UNITS.some(u => u.lessons.some(l => l.id === k)) || no('CAN fazla:', k));

// 4. Hareketler öğretilen sözlerden
MOVES.forEach(([x]) => WORDS[x] || en.has(partKey(x)) || no('MOVES öğretilmeyen söz:', x));

// 5. Sohbet: üç seçenek (doğrusu soruyla aynı söz olan ilk selam dışında), hepsi farklı, anlamı ve sesi var
let chat = 0; const opt = (where, L) => { chat++; if (new Set(L).size !== L.length) no('aynı seçenek iki kez:', where); L.forEach(x => { if (!mean(x)) no('anlamı yok:', x); if (!clips.has('panda|en|' + x)) no('sesi yok:', x); }); };
UNITS.forEach(u => { u.lessons.forEach(l => l.dialogs.forEach(d => { if (d.length !== 6 && l.id !== 'u1l1') no('üç seçenek değil:', l.id, d[0]); opt(l.id + ' ' + d[0], [d[2], ...d.slice(4)]); })); u.story.lines.forEach(x => { if (x[0] !== '?') return; if (x.length !== 5) no('üç seçenek değil: hikâye', u.id, x[1]); opt(u.id + ' ' + x[1], [x[1], ...x.slice(3)]); }); });
// 5b. Saçma şık olmaz: çocuk yanlışı anlamından bulmalı, “I am a banana” gibi gülünç olduğu için değil. İnsana eşya denmez, eşyaya selam verilmez
const INSAN = /^(teacher|pupil|headmaster|girl|boy|kid|baby|friend|sister|brother|mother|father|grandmother|grandfather|daughter|son|doctor)$/i, sacma = (yer, L) => L.filter(Boolean).forEach(t => { const m = t.match(/\b(?:I am|I'm|you are|he is|he's|she is|she's) (?:an?|the|my) ([\w-]+(?: [\w-]+)?)/i), v = t.match(/^(?:good morning|good night|goodbye|hello|hi|happy birthday|thank you|yes|no|welcome),? (?:good morning, )?([a-z-]+(?: [a-z-]+)?)[.!?]$/i); if (m && !m[1].split(' ').some(x => INSAN.test(x))) no('saçma şık (insan değil):', yer, t); if (v && Object.keys(WORDS).some(w => w === v[1] && WORDS[w].tr && !INSAN.test(w) && !/^(thank you|please|Hello|Goodbye)$/i.test(w))) no('saçma şık (eşyaya seslenme):', yer, t); });
UNITS.forEach(u => { u.lessons.forEach(l => l.dialogs.forEach(d => sacma(l.id, [d[2], ...d.slice(4)]))); u.story.lines.forEach(x => x[0] === '?' && sacma(u.id + ' hikâye', x.slice(1))); });
// 6. Temanın kaydı kendi paketinde, önceki bir temada ya da ortak pakette olmalı: mobil veride sonraki temanın paketi inmez, internetsiz açılan derste o söz susar
const IX = JSON.parse(fs.readFileSync(R + 'audio/index.json', 'utf8')), kac = p => +(/^u(\d)$/.exec(p) || [0, 0])[1];
allClips().forEach(([p, ...x]) => { const k = clipKey(...x), Q = Object.keys(IX).filter(q => q !== '#' && IX[q][k]); if (Q.length && Math.min(...Q.map(kac)) > kac(p)) no('kaydı yalnızca sonraki temanın paketinde:', p, k, '→', Q.join()); });
UNITS.forEach(u => u.lessons.forEach(l => l.words.forEach(w => { if (kac(WORDS[w].unit) > kac(u.id)) no('kelimesi sonraki temanın:', l.id || u.id, w); })));

// 7. Günlük sözler: sesi, anlamı, durumu var; anlamı başka sözle aynı değil; sorulduğunda en az üç yanlış şıkkı bu dersten ya da öncekilerden çıkıyor; sohbeti kendi sözlerinden
const Z = [...SOZ.values()], uzak = (a, b) => !a.takim.some(t => b.takim.includes(t)), sade = t => t.toLowerCase().replace(/[^a-z ]/g, '').trim(), resimler = new Set(Object.values(WORDS).map(w => w.img));
Z.forEach((z, i) => { if (!clips.has(`${z.who}|en|${z.en}`)) no('günlük sözün sesi yok:', z.en); if (!z.durum || !z.takim[0]) no('günlük sözün durumu ya da takımı yok:', z.en); if (sade(z.durum).includes(sade(z.en))) no('durum cevabı söylüyor:', z.en); if (z.img && !resimler.has(z.img)) no('günlük sözün resmi yok:', z.en, z.img);
  if (Z.some(x => x !== z && x.tr === z.tr)) no('iki günlük sözün anlamı aynı:', z.en); const n = Z.filter((x, k) => x !== z && (k < i || x.ders === z.ders) && uzak(x, z)).length; if (n < 3) no('günlük söze üç yanlış şık kalmıyor:', z.en, n); });
UNITS.forEach(u => u.lessons.forEach(l => { if (!l.soz) return; if (l.words.length || l.sentences.length || l.dialogs.length) no('söz dersinde kelime, cümle ya da sohbet olmaz:', l.id); if (l.soz.length !== 6) no('söz dersi altı sözlük olmalı:', l.id); const [q, a, ...b] = l.sohbet; if (b.length !== 2 || new Set(l.sohbet).size !== 4) no('söz dersinin sohbeti dört ayrı söz olmalı:', l.id); l.sohbet.forEach(x => { if (!SOZ.has(x)) no('sohbette günlük söz olmayan:', l.id, x); else if (Number(SOZ.get(x).unit[1]) > Number(l.unit[1])) no('sohbette sonraki temanın sözü:', l.id, x); }); chat++; }));
console.log(Object.keys(ALSO).length, 'kelimenin çakışması,', S.length, 'cümle,', yer, 'başka doğru sıra (hepsi ALT listesinde),', chat, 'sohbet,', Z.length, 'günlük söz,', bad, 'sorun'); process.exit(bad ? 1 : 0);
