// Matematik soru bankası, tarayıcısız: her seviyenin soruları kurallara uyuyor mu?
//   node tools/test/banka.cjs [test sayısı, varsayılan 40] [yalnızca bu konu, örnek: car]
const vm = require('vm'), fs = require('fs'), R = __dirname + '/../../', N_ = +process.argv[2] || 40, YAL = process.argv[3];
const c = { console, document: {}, calm: { matches: true }, Store: { d: { set: {} } }, D: { set: {} }, ICON: {}, matchMedia: () => ({ matches: true }) }; c.window = c; vm.createContext(c);
for (const f of ['camp', 'picnic', 'geo', 'numbers', 'ops', 'quick', 'plan', 'plan2', 'worlds', 'bank']) vm.runInContext(fs.readFileSync(R + 'math/' + f + '.js', 'utf8'), c, { filename: f });
const B = c.MathBank, J = JSON.stringify, bad = new Map, not = (...a) => { const k = a.map(x => String(x)).join(' '), g = k.replace(/\d+/g, '#'); bad.has(g) ? bad.get(g).n++ : bad.set(g, { k, n: 1 }); };
const kelime = s => String(s).replace(/[+−×÷=→←↑↓]/g, ' ').split(/\s+/).filter(x => /[\p{L}\p{N}]/u.test(x)).length;
const hesap = t => { let l = t.split(' ').map(x => /\d/.test(x) ? +x : x); for (const O of [/[×÷]/, /[+−]/]) for (let i = 1; i < l.length;) if (O.test(l[i])) l.splice(i - 1, 3, B.calc[l[i]](l[i - 1], l[i + 1])); else i += 2; return l[0]; };
// Dil kuralları (Adem'in 26A denemesi): önce öykü sonra soru, eksiksiz cümle, tek doğru birim, gerçekçi sayı, ne isteneceği belli boşluk
const EMIR = /(yaz|seç|göster|kur|diz|çöz|ayır|bul|kontrol et)$/, islemSay = x => /^\d+( [+−×÷] \d+)+$/.test(x) ? hesap(x) : null;
function dil(q, k, not) {
  const p = k.split('~')[1], isl = /^p:.*:isl$/.test(p), S = q.sor || '';
  if (!/\?$/.test(q.prompt) && !EMIR.test(q.prompt)) not('başlık ne soru ne istek', q.prompt); if (/[a-zçğıöşü] ?(say|git|ilerle)$/.test(q.prompt)) not('başlık yarım', q.prompt);
  if (q.story && !isl && /\?$/.test(q.prompt)) not('soru öyküden önce geliyor', q.prompt); if (q.story && !S && !['build', 'trail'].includes(q.kind)) not('öykü var, sorusu yok', q.story); if (S && (!/\?$/.test(S) || kelime(S) < 3 || kelime(S) > 9)) not('soru cümlesi', S);
  if (p.startsWith('p:') && (!S || !/[.]$/.test(q.story))) not('problem cümlesi', q.story, S); if (/^[a-zçğıöşü]/.test(S) || /^[a-zçğıöşü]/.test(q.story || '')) not('küçük harfle başlıyor', q.story, S);
  const M = (q.story || '') + ' ' + S + ' ' + q.prompt; if (/ (fazla|uzun|ağır|büyük|küçük)(dır|dur|sı)?\b/.test(M.replace(/[Ee]n \S+/g, '')) && /\d/.test(q.story || '') && !/[a-zçğıöşü’](den|dan|ten|tan) /.test(M)) not('kime göre belli değil', M);
  if (q.choices?.includes('Metre') && q.choices.includes('Santimetre') && q.solution === 'Metre') not('iki birim de doğru', M); if (q.choices?.includes('Gram') && q.choices.includes('Kilogram') && q.solution === 'Kilogram') not('iki birim de doğru', M);
  if (q.choices && !/kontrol|basa/.test(p)) { const c = islemSay(String(q.solution)); if (c !== null && q.choices.some(x => x !== q.solution && islemSay(String(x)) === c)) not('iki işlem de doğru', J(q.choices)); }
  if (q.kind === 'build' && !q.story && !q.ask.some(x => typeof x === 'number')) not('ne kurulacağı belli değil', J(q.ask));
  if (/^p:[+−]:/.test(p)) { const [f, no] = k.split('~')[2].split('#'), [a, b] = f.split(/[+−]/).map(Number), A = B.oykuler[p[2]][no][4]; if (!A || a < A[0] || a > A[1] || b < A[2] || b > A[3]) not('öyküye uymayan sayı', q.story); }
  for (const [, x] of M.matchAll(/[Kk]alem (\d+) santimetre/g)) if (+x > 20) not('gerçekçi değil', M);
}
let soru = 0, enUzun = 0; const cesit = {}, carpma = new Set, bolme = new Set, turler = {}, t0 = Date.now();
for (const s of Object.values(B.SEV)) {
  if (YAL && !s.id.startsWith(YAL)) continue; const hep = new Set, bicim = new Set;
  for (let n = 0; n < N_; n++) {
    let l; try { l = B.test(s.id, n); } catch (e) { not(s.id, 'test kurulamadı:', e.message); break; }
    if (l.length !== 10) not(s.id, 'testte', l.length, 'soru var'); if (J(l) !== J(B.test(s.id, n))) not(s.id, 'aynı tohum başka test verdi');
    const gor = new Set, isler = new Set;
    for (const k of l) {
      soru++; let q; try { q = B.kur(k); } catch (e) { not(k, 'açılmıyor:', e.message); continue; } const w = [s.id, k.split('~')[1]]; hep.add(B.iz(q)); bicim.add(q.kind); (turler[q.kind] ??= 0); turler[q.kind]++;
      if (k.length > 78 || /[<>&"`]/.test(k)) not(...w, 'künye yedekte silinir', k); // yedek okurken 80 harften uzun yazı atılır (js/store.js)
      if (gor.has(B.iz(q))) not(...w, 'aynı soru iki kez', k); gor.add(B.iz(q)); if (q.fact) { if (isler.has(q.fact)) isler.tekrar = 1; isler.add(q.fact); }
      if (!q.check(q.solution).ok) not(...w, 'doğru cevap kabul edilmiyor', J(q.solution), k); if (q.check(null).ok) not(...w, 'boş cevap kabul');
      dil(q, k, (...a) => not(...w, ...a)); if (!q.prompt || kelime(q.prompt) > 8) not(...w, 'yönerge', q.prompt); if (q.story && kelime(q.story) > 16) not(...w, 'uzun öykü', q.story); enUzun = Math.max(enUzun, kelime(q.story || ''));
      if (!q.hint) not(...w, 'ipucu yok'); if (!q.because) not(...w, 'çözüm yazısı yok'); if (!q.full && q.kind !== 'build') not(...w, 'doğrusu yazısı yok');
      const T = [q.prompt, q.story, q.hint, q.because, q.full, ...(q.table || []).flat(), ...(q.ust || []).flat(), ...(q.show ? [] : q.choices || [])].join(' | '); for (const f of ['prompt', 'story', 'hint', 'because', 'full', 'pic', 'aid', 'why']) if (/undefined|NaN|\[object|null|\{[abc]\}/.test(String(q[f] ?? ''))) not(...w, f, 'bozuk', String(q[f]).slice(0, 80));
      if (/satın|reklam|abone|premium|enerji/i.test(T)) not(...w, 'satış dili');
      for (const [, sol, sag] of T.matchAll(/(?<![\d+−×÷] ?)(\d+(?: [+−×÷] \d+)+) = (\d+)(?!\d| [+−×÷])/g)) if (hesap(sol) !== +sag) not(...w, 'yanlış işlem', sol, '=', sag);
      for (const x of (T + ' ' + (q.ask || []).join(' ')).match(/\d+/g) || []) if (+x > 200 || (+x > 100 && !/^(par)/.test(s.id))) not(...w, '100 aşıldı', x, T);
      for (const [, a, b] of T.matchAll(/(\d+) × (\d+)/g)) { carpma.add([+a, +b].sort((x, y) => x - y).join('×')); if (a * b > 50 && !/kes/.test(s.id)) not(...w, 'çarpma sınırı', a, b); } for (const [, a, b] of T.matchAll(/(\d+) ÷ (\d+)/g)) { bolme.add(a + '÷' + b); if (!c.MathAllowed(+a, '÷', +b)) not(...w, 'bölme sınırı', a, b); }
      if (q.fact && !q.story) { const f = q.fact.split(' '); let v = +f[0]; for (let i = 1; i < f.length; i += 2) { if (!c.MathAllowed(v, f[i], +f[i + 1]) && !(f[i] === '×' && c.MathAllowed(+f[i + 1], '×', v))) not(...w, 'sınır dışı işlem', q.fact); v = B.calc[f[i]](v, +f[i + 1]); } }
      if (q.choices) { const C = q.choices.map(String); if (new Set(C).size !== C.length || C.length < 2 || C.length > 4) not(...w, 'şıklar', J(q.choices)); if (q.choices.filter(x => q.check(x).ok).length !== 1) not(...w, 'tam bir doğru şık yok', J(q.choices), J(q.solution)); if (q.choices.some(x => x == null || x < 0)) not(...w, 'geçersiz şık', J(q.choices)); }
      if (q.kind === 'type' && !(Number.isInteger(q.solution) && q.solution >= 0 && q.solution <= 100)) not(...w, 'yazılacak sayı', q.solution); if (q.kind === 'type' && q.ask && q.ask.filter(x => x === null).length !== 1) not(...w, 'boş yer sayısı', J(q.ask));
      if (q.kind === 'line') { const i = (q.solution - q.from) / q.step, son = q.from + q.step * q.count; if (!Number.isInteger(i) || i < 0 || i > q.count) not(...w, 'cevap doğruda yok', J([q.solution, q.from, q.step, q.count])); if (i === 0 && q.from !== 0 && !q.marks) not(...w, 'cevap baştaki işaret'); if (son > 100) not(...w, 'sayı doğrusu 100’ü aşıyor', son); }
      if (q.kind === 'build' || q.kind === 'trail') { const kalan = [...q.tiles]; for (const y of q.solution) { const i = kalan.indexOf(y); if (i < 0) not(...w, 'taşlarla kurulamıyor', J(q.solution), J(q.tiles)); else kalan.splice(i, 1); } if (q.kind === 'build' && q.ask.filter(x => x === null).length !== q.solution.length) not(...w, 'boş yer');
        // Taşlarla kurulabilen her diziliş: kabul edilen gerçekten doğru mu, doğru olan reddediliyor mu?
        if (q.isle && !q.story) { const say = q.tiles.filter(x => typeof x === 'number'), op = q.tiles.filter(x => typeof x !== 'number'), n = q.solution.length; for (const [i, a] of say.entries()) for (const [j, b] of say.entries()) if (i !== j) for (const o of op) for (const [m, z] of n === 4 ? say.entries() : [[-1, 0]]) { if (m === i || m === j) continue; const v = n === 4 ? [a, o, b, z] : [a, o, b], gercek = c.MathAllowed(a, o, b) && B.calc[o](a, b) === (n === 4 ? z : q.ask.find(x => typeof x === 'number')); if (q.check(v).ok !== gercek) not(...w, 'kurma denetimi yanlış', J(v)); } } }
      for (const n2 of [1, 2]) { const y = B.yine(k, n2), z = B.ac(y); if (!z) not(...w, 'tekrar sorusu açılmıyor', y); else if (!z.check(z.solution).ok) not(...w, 'tekrar sorusu çözülmüyor', y); else if (n2 === 1 && B.iz(z) === B.iz(q)) not(...w, 'tekrar sorusu birebir aynı', k); }
    }
    if (isler.tekrar && !/^(car|bol|dor|sdo)/.test(s.id)) not(s.id, 'testte aynı işlem iki kez');
  }
  cesit[s.id] = hep.size; if (bicim.size < (/^(sdo\.5|prb\.5|sek\.2|kes|zam|par|olc|gra|sek|dor\.2|say\.3)/.test(s.id) ? 2 : 3)) not(s.id, 'yalnızca', bicim.size, 'cevap yolu');
}
if (!YAL) {
  const yok = []; for (let b = 2; b <= 5; b++) { for (let a = 1; a <= 10; a++) if (!carpma.has([a, b].sort((x, y) => x - y).join('×'))) yok.push(b + '×' + a); for (let t = b; t <= 20; t += b) if (!bolme.has(t + '÷' + b)) yok.push(t + '÷' + b); } if (yok.length) not('hiç geçmeyen:', yok.join(' '));
  const oy = Object.values(B.oykuler).flat(); if (oy.length < 60 || new Set(oy.map(x => x[0])).size !== oy.length) not('problem öyküsü', oy.length);
  const W = c.MathWorlds.map(x => x.code); if (W.some(k => !B.KAZANIM[k]?.length) || Object.values(B.KAZANIM).flat().some(x => !B.SEV[x])) not('okul konusu eşleşmesi eksik'); const kapsam = new Set(Object.values(B.KAZANIM).flat());
  for (const n of [1, 5]) { const k = B.karma(Object.keys(B.SEV), n); if (k.length !== 10 || k.some(x => !B.ac(x))) not('karışık test', k.length); }
  for (const k of ['', 'yok.1~yaz~2+3~1', 'top.1~yaz~2+3', 'top.1~g:yok~~3', 'top.1~e:MAT.9:x~~3', 'prb.1~p:+:yaz~2+3#99~1']) if (B.ac(k)) not('bozuk künye açıldı', k);
  console.log(`${Object.keys(B.SEV).length} seviye, ${B.KONU.length} konu, ${oy.length} problem öyküsü, çarpma ${carpma.size}, bölme ${bolme.size} çeşit`);
}
const az = Object.entries(cesit).filter(([, n]) => n < N_ * 1.2); console.log(`${soru} soru, ${((Date.now() - t0) / soru).toFixed(2)} ms/soru, en uzun öykü ${enUzun} kelime, türler ${J(turler)}`); console.log('en az çeşit:', Object.entries(cesit).sort((a, b) => a[1] - b[1]).slice(0, 6).map(x => x.join(' ')).join(', '));
[...bad.values()].slice(0, 40).forEach(x => console.log('  SORUN', x.n + '×', x.k.slice(0, 260))); console.log(bad.size ? 'SORUN ' + bad.size : 'TAMAM'); process.exit(bad.size ? 1 : 0);
