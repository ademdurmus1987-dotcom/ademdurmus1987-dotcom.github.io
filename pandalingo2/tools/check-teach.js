/** js/teach.js, sohbetlerin seçenekleri ve sesleri birbirini tutuyor mu?  node tools/check-teach.js  (--liste: kabul edilen sıraları yazar) */
const fs = require('fs'), vm = require('vm'), R = __dirname + '/../', D = R + 'js/', c = vm.createContext({});
vm.runInContext(['data.js', 'parts.js', 'teach.js'].map(f => fs.readFileSync(D + f, 'utf8')).join('\n') + ';this.X={UNITS,WORDS,partKey,mean,ALSO,FREE,SWAP,Orders,CAN,MOVES,FEEL,PIC}', c);
const { UNITS, WORDS, partKey, mean, ALSO, SWAP, Orders, CAN, MOVES, FEEL, PIC } = c.X, liste = process.argv.includes('--liste');
let bad = 0; const no = (...a) => { bad++; console.log('SORUN', ...a); }, bag = s => Orders.low(s).split(' ').sort().join(' ');
const S = UNITS.flatMap(u => u.lessons.flatMap(l => l.sentences)), clips = new Set(Object.values(JSON.parse(fs.readFileSync(R + 'audio/index.json', 'utf8')).pack || JSON.parse(fs.readFileSync(R + 'audio/index.json', 'utf8'))).flatMap(p => Object.keys(p)));

// 1. Resim çakışmaları: her ad gerçek bir kelime, her kelimeye en az üç çeldirici kalıyor
for (const [k, v] of Object.entries(PIC)) v.split(',').forEach(w => WORDS[w] || no('PIC.' + k, 'bilinmeyen kelime:', w));
for (const [w, x] of Object.entries(ALSO)) { if (!WORDS[w]) no('ALSO bilinmeyen kelime:', w); x.forEach(y => WORDS[y] || no('ALSO.' + w, 'bilinmeyen kelime:', y)); }
FEEL.forEach(w => { if (!WORDS[w]) no('FEEL', w); if (FEEL.filter(x => x !== w && !(ALSO[w] || new Set()).has(x)).length < 3) no('duyguya üç çeldirici kalmıyor:', w); });

// 2. Sıralar: listedeki her cümle gerçekten var; öteki sıra yalnızca o cümlenin sözcüklerini kullanıyor
const tr = new Map(S.map(s => [Orders.low(s[1]), s])), en = new Map(S.map(s => [partKey(s[0]), s]));
for (const [k, P] of Orders.table()) { if (!tr.has(k)) no('FREE kullanılmayan cümle:', k); const have = k.split(' '); P.forEach(p => { const left = [...have]; p.join(' ').split(' ').forEach(x => { const i = left.indexOf(x); i < 0 ? no('FREE fazladan söz:', k, '→', x) : left.splice(i, 1); }); }); }
for (const [k, L] of Object.entries(SWAP)) { const s = en.get(k); if (!s) { no('SWAP kullanılmayan cümle:', k); continue; } L.forEach(x => bag(x) === bag(s[0]) || no('SWAP sözcükleri farklı:', s[0], '→', x)); }
if (liste) S.forEach(s => console.log(s[0].padEnd(40), Orders.of(s[0], s[1], false).join(' / '), SWAP[partKey(s[0])] ? '\n' + ' '.repeat(41) + Orders.of(s[0], s[1], true).join(' / ') : ''));

// 3. Ne yapabiliyor: her dersin sözü var ve "…sun" eklenebiliyor
UNITS.forEach(u => u.lessons.forEach(l => { const x = CAN[l.id]; if (!x) no('CAN eksik:', l.id); else if (!/[ea]biliyor$/.test(x)) no('CAN "…ebiliyor" ile bitmeli:', l.id, x); }));
Object.keys(CAN).forEach(k => UNITS.some(u => u.lessons.some(l => l.id === k)) || no('CAN fazla:', k));

// 4. Hareketler öğretilen sözlerden
MOVES.forEach(([x]) => WORDS[x] || en.has(partKey(x)) || no('MOVES öğretilmeyen söz:', x));

// 5. Sohbet: üç seçenek (doğrusu soruyla aynı söz olan ilk selam dışında), hepsi farklı, anlamı ve sesi var
let chat = 0; const opt = (where, L) => { chat++; if (new Set(L).size !== L.length) no('aynı seçenek iki kez:', where); L.forEach(x => { if (!mean(x)) no('anlamı yok:', x); if (!clips.has('panda|en|' + x)) no('sesi yok:', x); }); };
UNITS.forEach(u => { u.lessons.forEach(l => l.dialogs.forEach(d => { if (d.length !== 6 && l.id !== 'u1l1') no('üç seçenek değil:', l.id, d[0]); opt(l.id + ' ' + d[0], [d[2], ...d.slice(4)]); })); u.story.lines.forEach(x => { if (x[0] !== '?') return; if (x.length !== 5) no('üç seçenek değil: hikâye', u.id, x[1]); opt(u.id + ' ' + x[1], [x[1], ...x.slice(3)]); }); });
console.log(Object.keys(ALSO).length, 'kelimenin çakışması,', S.length, 'cümle,', S.reduce((a, s) => a + Orders.of(s[0], s[1], false).length, 0), 'Türkçe sıra,', S.reduce((a, s) => a + Orders.of(s[0], s[1], true).length, 0), 'İngilizce sıra,', chat, 'sohbet,', bad, 'sorun'); process.exit(bad ? 1 : 0);
