// Matematik içeriği, tarayıcısız: her dersin her turundaki sorular kurallara uyuyor mu?
//   node tools/test/matematik.cjs [TUR sayısı, varsayılan 24]
const vm = require('vm'), fs = require('fs'), R = __dirname + '/../../', N = +process.argv[2] || 24;
const c = { console, document: {}, calm: { matches: true }, Store: { d: { set: {} } }, D: { set: {} }, ICON: {}, matchMedia: () => ({ matches: true }) }; c.window = c; vm.createContext(c);
for (const f of ['camp', 'picnic', 'geo', 'numbers', 'ops', 'quick', 'plan', 'plan2', 'worlds']) vm.runInContext(fs.readFileSync(R + 'math/' + f + '.js', 'utf8'), c, { filename: f });
const J = JSON.stringify, bad = [], not = (...a) => bad.push(a.join(' ')), plan = c.MathPlan, W = c.MathWorlds;
const kelime = s => String(s).replace(/[+−×÷=→←↑↓]/g, ' ').split(/\s+/).filter(x => /[\p{L}\p{N}]/u.test(x)).length, cumle = s => String(s).split(/[.?!](?:\s|$)/).filter(x => x.trim()).length;
const comb = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r = r * (n - i) / (i + 1); return r; }, fact = n => n < 2 ? 1 : n * fact(n - 1);
/** Hiç bilmeden, ekrana uygun bir cevap veren çocuğun tutturma olasılığı (bilinmeyen yerde çocuk lehine yuvarlanır) */
function sans(x) {
  if (x.choices) return 1 / x.choices.length;
  if (x.kind === 'line') return 1 / x.count; // başlangıç noktası dışındaki çizgiler
  if (x.kind === 'type') return String(x.solution).length === 1 ? 1 / 9 : 1 / 50;
  if (x.kind === 'build' || x.kind === 'trail') { const k = x.solution.length, l = x.tiles, all = []; (function go(a) { if (a.length === k) return all.push(a.map(i => l[i])); l.forEach((_, i) => a.includes(i) || go([...a, i])); })([]); return all.filter(v => x.check(v).ok).length / all.length; }
  const id = x.id.replace(/-\d+$/, ''), v = x.solution;
  if (x.items?.length) return Array.isArray(v) ? 1 / comb(x.items.length, v.length) : 1 / x.items.length;
  if (id === 'kamp-evim') return .2; if (id === 'mozaik') return 1 / 125; if (id.startsWith('ayna')) return 1 / comb(6, v.length);
  if (x.rep === 'sıra') return 1 / fact(v.length); if (x.rep === 'bağ') return 1 / 4; if (x.rep === 'sıvı ölçme') return 1 / 8; if (id === 'op1-oyku') return .25;
  if (id === 'pik-donus') return 1 / 6; if (id.startsWith('n7')) return 1 / 4; if (x.rep === 'saat') return 1 / 16; if (id === 'pik-pay') return 1 / 10;
  return 1 / 10; // yazma, ölçme, ödeme, yol, araştırma tablosu
}
const enAz = (p, k) => { let d = [1]; for (const q of p) { const n = Array(d.length + 1).fill(0); d.forEach((a, i) => { n[i] += a * (1 - q); n[i + 1] += a * q; }); d = n; } return d.slice(k).reduce((a, b) => a + b, 0); };
const carpma = new Set, bolme = new Set, ritim = new Set; let soru = 0, enSans = [0], ders = 0;
for (const m of W) {
  const ids = {}, ans = {}, last = {}, tur = {}; ders++;
  for (let s = 0; s < N; s++) {
    let a; try { a = plan(m.code, s); } catch (e) { not(m.code, s, e.message); break; }
    const p = a.filter(x => x.assessed !== false), k = a.map(x => x.id).join(), seen = {}; ids.k ??= k;
    if (ids.k !== k) not(m.code, s, 'soru kimlikleri turdan tura değişiyor'); if (new Set(a.map(x => x.id)).size !== a.length) not(m.code, 'aynı kimlik iki kez');
    if (p.length !== 10 || a.length > 12) not(m.code, a.length, 'ekran,', p.length, 'puanlı soru (10 puanlı, en çok 12 ekran olmalı)');
    const yol = new Set(a.map(x => x.kind || (x.choices ? 'pick' : 'old-' + x.rep))); if (yol.size < 3) not(m.code, s, 'yalnızca', yol.size, 'cevap yolu');
    const z = enAz(p.map(sans), 6); if (z > enSans[0]) enSans = [z, m.code, s]; if (z > .02) not(m.code, s, 'rastgele geçme', (z * 100).toFixed(2) + '%');
    if (!p.some(x => x.transfer) || new Set(p.map(x => x.rep)).size < 2) not(m.code, s, 'yeni durum sorusu ya da ikinci gösterim yok');
    for (const x of a) {
      soru++; const w = [m.code, s, x.id];
      if (!x.check(x.solution).ok) not(...w, 'çözüm kabul edilmiyor', J(x.solution)); if (x.check(null).ok) not(...w, 'boş cevap kabul');
      if (kelime(x.prompt) > 10 || cumle(x.prompt) > 2) not(...w, 'uzun yönerge', x.prompt); if (x.story && (kelime(x.story) > 10 || cumle(x.story) > 2)) not(...w, 'uzun problem', x.story);
      if (/^MAT\.2\.(1\.[45]|2\.[1235])$/.test(m.code) && x.kind && kelime(x.prompt) > 4) not(...w, 'yönerge 4 kelimeyi geçiyor', x.prompt);
      if (x.choices) {
        if (x.assessed !== false && x.choices.length < 4 || new Set(x.choices.map(String)).size !== x.choices.length) not(...w, 'şıklar', J(x.choices));
        if (!x.choices.some(y => J(y) === J(x.solution))) not(...w, 'cevap şıklarda yok'); for (const y of x.choices) if (J(y) !== J(x.solution) && x.check(y).ok) not(...w, 'iki doğru şık', y);
      }
      const T = [x.prompt, x.story, x.hint, x.because, x.success, x.demo, x.truth].filter(Boolean).join(' ');
      for (const f of ['hint', 'because', 'success', 'demo', 'aid', 'why', 'pic', 'truth', 'story', 'prompt']) { const t = String(x[f] ?? ''); if (/undefined|NaN|\[object|null/.test(t)) not(...w, f, 'bozuk metin'); }
      if (/(^|\s)(\d+) \2 (say|ayır|ilerle)/.test(T)) not(...w, 'üleştirme sayısı rakamla', T.match(/\d+ \d+ \S+/)[0]);
      if (/satın|reklam|abone|enerji|can hakk|premium/i.test(T)) not(...w, 'satış ya da baskı dili');
      if (x.kind === 'build' || x.kind === 'trail') { // kartlarla gerçekten kurulabiliyor mu? (6 + 6 için iki tane 6 gerekir)
        const kalan = [...x.tiles]; for (const y of x.solution) { const i = kalan.indexOf(y); if (i < 0) { not(...w, 'kartlarla kurulamıyor', J(x.solution), J(x.tiles)); break; } kalan.splice(i, 1); }
        if (x.ask && x.ask.filter(y => y === null).length !== x.solution.length) not(...w, 'boş yer sayısı'); if (x.assessed !== false && !kalan.length && x.kind === 'build') not(...w, 'fazladan kart yok');
      }
      if (x.kind === 'line') { const i = (x.solution - x.from) / x.step; if (!Number.isInteger(i) || i < 0 || i > x.count) not(...w, 'cevap doğrunun dışında'); (tur[x.id] ??= []).push(i / x.count); }
      if (x.kind === 'type' && !(x.solution >= 0 && x.solution <= 100)) not(...w, '100 sınırı', x.solution);
      for (const [t, sol, sag] of T.matchAll(/(?<![\d+−×÷] ?)(\d+(?: [+−×÷] \d+)+) = (\d+)(?! [+−×÷])/g)) { const g = eval(sol.replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/')); if (g !== +sag) not(...w, 'yanlış işlem', t); if (Math.max(...t.match(/\d+/g)) > 100) not(...w, '100 aşıldı', t); }
      for (const t of [T, (x.ask || []).map(y => y ?? x.solution).join(' '), x.kind === 'pick' && String(x.solution)]) { for (const [, A, B] of String(t).matchAll(/(\d+) × (\d+)/g)) carpma.add([+A, +B].sort((a, b) => a - b).join('×')); for (const [, A, B] of String(t).matchAll(/(\d+) ÷ (\d+)/g)) bolme.add(A + '÷' + B); }
      const key = J([x.prompt, x.story, x.ask, x.table, x.solution, typeof x.pic === 'string' ? x.pic.length : 0]); if (x.assessed !== false && x.kind) { if (seen[key]) (tur.ayni ??= new Set).add(`${m.code} aynı soru iki kez: ${seen[key]} = ${x.id}`); seen[key] = x.id; }
      const tam = J([x.prompt, x.story, x.ask, x.table, x.solution, x.pic, x.tiles, x.from, x.marks, x.choices && x.choices.map(String).sort()]); if (x.kind && x.assessed !== false && last[x.id + '='] === tam) not(...w, 'bir sonraki turda birebir aynı soru'); last[x.id + '='] = tam;
      if (s < 8) (ans[x.id] ??= new Set).add(J(x.solution)); last[x.id] = x;
      if (m.code === 'MAT.2.1.4') { const d = [...String(x.success + x.because + x.pic + x.why).matchAll(/>([+−])(\d+)</g)].map(y => y[1] + y[2]); if (x.assessed !== false) ritim.add(x.rep); if (x.kind) { const v = [x.solution].flat().filter(Number.isFinite), st = new Set(d.map(y => +y.slice(1))); for (const y of st) for (const n of v) if (n > ({ 2: 20, 3: 30, 4: 40, 5: 100, 10: 100 }[y] ?? 100)) not(...w, y + 'er sayma sınırı aşıldı', n); } }
    }
  }
  tur.ayni?.forEach(x => not(x));
  for (const [id, x] of Object.entries(last)) if (x.id && x.assessed !== false && ans[id].size < 3) not(m.code, id, '8 turda yalnızca', ans[id].size, 'farklı cevap');
  for (const [id, l] of Object.entries(tur)) if (Array.isArray(l) && l.length > 5 && (l.every(x => x < .5) || l.every(x => x > .5) || new Set(l).size < 3)) not(m.code, id, 'sayı doğrusunda cevap hep aynı tarafta');
}
for (const d of ['ikişer', 'üçer', 'dörder', 'beşer', 'onar']) for (const y of ['ileri', 'geri']) if (!ritim.has(`${d} ${y} sayma`)) not('ritmik sayma yok:', d, y);
const yok = []; for (let b = 2; b <= 5; b++) { for (let a = b; a <= 10; a++) if (!carpma.has(b + '×' + a)) yok.push(b + '×' + a); for (let t = 2 * b; t <= 20; t += b) if (!bolme.has(t + '÷' + b)) yok.push(t + '÷' + b); }
if (yok.length) not('hiç geçmeyen çarpma ve bölme:', yok.join(' '));
const bilen = enAz(Array(10).fill(.8), 6); if (bilen < .95) not('%80 bilen çocuk geçme', bilen);
const say = f => W.length && f; if (W.length !== 25 || new Set(W.map(x => x.code)).size !== 25) not('25 ders olmalı', W.length); if (W.some(x => !x.topic)) not('haritada konu yazısı eksik');
for (const [a, op, b, want] of [[0, '+', 2, true], [47, '+', 53, true], [32, '−', 8, true], [20, '÷', 5, true], [63, '+', 48, false], [17, '÷', 3, false], [9, '÷', 0, false], [2, '−', 3, false]]) if (c.MathAllowed(a, op, b) !== want) not('sınır kuralı', a, op, b);
console.log(`${ders} ders, ${N} tur, ${soru} soru · çarpma ${carpma.size}, bölme ${bolme.size} çeşit · %80 bilen çocuk geçer: %${(bilen * 100).toFixed(1)} · rastgele en yüksek: %${(enSans[0] * 100).toFixed(2)} (${enSans.slice(1).join(' tur ')})`);
[...new Set(bad)].slice(0, 40).forEach(x => console.log('  SORUN', x)); console.log(bad.length ? 'SORUN ' + bad.length : 'TAMAM'); process.exit(bad.length ? 1 : 0);
