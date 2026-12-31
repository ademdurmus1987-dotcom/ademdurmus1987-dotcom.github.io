// Soru bankası testlerinin ortak eli: açık soruyu yalnızca dokunarak yanıtlar.
const { ac } = require('./matematik-el.cjs');
/** Açık soru (sonuç paneli açıkken null değil, over: true) */
const soru = p => p.evaluate(() => { const b = document.querySelector('.mat .step:last-child .msoru'); if (!b || !window.__T) return null; const T = window.__T, s = T.s; return s && s.q && !T.dead ? { ...JSON.parse(JSON.stringify(s.q)), k: s.k, src: s.src, n: s.n, i: T.i, toplam: T.queue.length, over: T.locked } : null; });
/** Test nesnesine dışarıdan bakabilmek için */
const izle = p => p.evaluate(() => { const f = Lesson.prototype.setGo; Lesson.prototype.setGo = function (...a) { window.__T = this; return f.apply(this, a); }; });
function el(p) {
  const S = '.mat .step:last-child ', tap = async (l, ad) => { const k = await l.boundingBox(); if (!k || !await l.isEnabled()) throw Error('Dokunulamıyor: ' + ad); const x = k.x + k.width / 2, y = k.y + k.height / 2; const ust = await l.evaluate((e, [x, y]) => { const t = document.elementFromPoint(x, y); return !!t && (e.contains(t) || t.contains(e)); }, [x, y]); if (!ust) throw Error('Üstü örtülü: ' + ad); await p.touchscreen.tap(x, y); };
  async function gir(q, v = q.solution) {
    if (q.kind === 'pick') return tap(p.locator(S + '.opt').nth(q.choices.indexOf(v)), 'seçenek ' + v);
    if (q.kind === 'type') { for (const x of String(v)) await tap(p.locator(S + '.mtus .key').filter({ hasText: x }), 'tuş ' + x); return; }
    if (q.kind === 'line') { const r = await p.locator(S + '.mray').boundingBox(); return p.touchscreen.tap(r.x + r.width * (v - q.from) / q.step / q.count, r.y + r.height / 2); }
    const used = []; for (const x of v) { const i = q.tiles.findIndex((y, j) => y === x && !used.includes(j)); used.push(i); await tap(p.locator(S + '.tile').nth(i), 'taş ' + x); }
  }
  /** Bilerek yanlış bir cevap */
  function yanlis(q) {
    if (q.kind === 'pick') return q.choices.find(x => x !== q.solution); if (q.kind === 'type') return q.solution === 1 ? 2 : 1; if (q.kind === 'line') return q.from + q.step * (q.solution === q.from + q.step ? 2 : 1);
    if (q.kind === 'trail') return [...q.solution].reverse(); const v = [...q.solution], op = v.findIndex(x => /^[+−×÷]$/.test(x)), o = q.tiles.find(x => op >= 0 && /^[+−×÷]$/.test(x) && x !== v[op]); if (o) { v[op] = o; return v; } const f = q.tiles.find(x => !v.includes(x)); v[0] = f; return v;
  }
  const git = () => tap(p.locator('.mat .btn.go'), 'alt düğme'), bekle = i => p.waitForFunction(i => { const T = window.__T; return T && (T.dead && !T.go.hidden || (!T.locked && T.i === i && T.main.children.length === 1 && T.main.querySelector('.msoru') && ![T.el, T.box].some(e => e.getAnimations().some(a => a.playState === 'running')) && getComputedStyle(T.panel).visibility === 'hidden')); }, i, { timeout: 15000 });
  /** Soruyu yanıtla ve sıradakine geç */
  async function coz(q, v = q.solution) { await gir(q, v); await git(); await p.waitForFunction(() => window.__T.locked && window.__T.onGo && !window.__T.go.disabled); await p.waitForTimeout(280); await git(); await bekle(q.i + 1); }
  return { tap, gir, yanlis, git, bekle, coz };
}
module.exports = { ac, soru, izle, el };
