// Matematik testlerinin ortak eli: açık soruyu yalnızca dokunarak yanıtlar.
const { chromium } = require('playwright');
const URL_ = process.env.URL || 'http://localhost:8765/pandalingo2/';
/** Yeni profil, matematik haritası açık */
async function ac({ width = 390, height = 844, dark = false, motion = 'reduce', set = {} } = {}) {
  const b = await chromium.launch({ args: ['--no-sandbox'] }), c = await b.newContext({ viewport: { width, height }, hasTouch: true, reducedMotion: motion, locale: 'tr-TR', colorScheme: dark ? 'dark' : 'light', deviceScaleFactor: +process.env.DSF || 1 });
  const p = await c.newPage(), errors = []; p.setDefaultTimeout(6000); p.on('pageerror', e => errors.push(e.message));
  if (process.env.PAKET) await p.addInitScript(() => { window.NativePanda = { touch() { window.__titre = (window.__titre || 0) + 1; }, backup(t) { window.__yedek = t; } }; });
  await p.goto(URL_); await p.waitForSelector('[data-subject=math]');
  const all = await p.evaluate(s => { D.set.daily = 0; Object.assign(D.set, s); D.tips.hi = 1; Store.save(); return MathSchool.catalog().map(({ code, wi, name }) => ({ code, wi, name })); }, set);
  return { b, c, p, errors, all };
}
/** Açık sorunun verisi (şimdiki tur ve düzeltme turu dahil) */
const soru = p => p.evaluate(() => {
  const code = D.math.last, r = D.math.runs[code]; if (!r || !document.querySelector('.mx-frame')) return null;
  const steps = MathSchool.lessons(code, r.seed), redo = r.step.i >= steps.length, q = redo ? r.redo[0] : null, s = redo ? MathSchool.again(code, r) : steps[r.step.i];
  return { ...JSON.parse(JSON.stringify(s)), code, redo, index: r.step.i, total: steps.length, over: !!(r.step.correct || r.step.shown) };
});
function el(p) {
  let taps = 0;
  const tap = async sel => { const e = p.locator(sel).first(), k = await e.boundingBox(); if (!k || !await e.isEnabled()) throw Error('Dokunulamıyor: ' + sel); await p.touchscreen.tap(k.x + k.width / 2, k.y + k.height / 2); taps++; };
  /** q sorusunu v cevabıyla doldur (Kontrol et’e basmaz) */
  async function gir(q, v = q.solution) {
    const Q = x => tap(`[data-q="${x}"]`), g = x => tap(`[data-gx="${x}"]`), n = x => tap(`[data-pn="${x}"]`), o = x => tap(`[data-op="${x}"]`), k = x => tap(`[data-pik="${x}"]`), id = q.id.replace(/-\d+$/, '');
    if (q.kind === 'pick') return Q(q.choices.indexOf(v));
    if (q.kind === 'type') { for (const x of String(v)) await Q(x); return; }
    if (q.kind === 'build') { const used = []; for (const x of v) { const i = q.tiles.findIndex((y, j) => y === x && !used.includes(j)); used.push(i); await Q('t' + i); } return; }
    if (q.kind === 'line') { const r = await p.locator('.mq-rail').boundingBox(); taps++; return p.touchscreen.tap(r.x + r.width * (v - q.from) / q.step / q.count, r.y + r.height / 2); }
    if (q.kind === 'trail') { const now = await p.$$eval('.mq-trail .mq-slot', l => l.filter(x => /\d/.test(x.textContent)).length); for (const x of v.slice(now)) await Q(q.tiles.indexOf(x)); return; }
    if (q.code === 'MAT.2.3.1') { for (const x of [v].flat()) await tap(`[data-camp-item="${x}"]`); if (q.basket) await tap('[data-camp-basket]'); return; }
    if (q.code === 'MAT.2.2.4') {
      if (id === 'pik-sicra') { for (let j = 0; j < v; j++) await tap(`[data-group="${j}"]`); return; }
      if (id === 'pik-azalt') { for (let j = 0; j < v; j++) await k('more'); return; }
      if (id === 'pik-pay') { for (let j = 0; j < v.length; j++) for (let h = 0; h < v[j]; h++) await k('add' + j); return; }
      if (q.choices) return k(q.choices.indexOf(v));
      for (const x of Array.isArray(v) ? v : String(v)) await k(x); return;
    }
    if (id.startsWith('op')) {
      const act = { 'op1-elde': 'go', 'op1-boz': 'go', 'op3-model': 'play', 'op5-model': 'play' }[id]; if (act) { await o(act); return o(act); }
      if (id === 'op2-kopru') return o('move');
      if (id === 'op1-oyku') { for (const [i, w] of v.entries()) await tap(`[data-op^=s${i}]:text-is("${w}")`); return; }
      return o(v);
    }
    if (q.code.startsWith('MAT.2.1.')) {
      if (q.choices) return n('pick' + q.choices.indexOf(v));
      if (q.rep === 'saat') { for (let j = 0; j < 40 && await p.evaluate(() => D.math.runs[D.math.last].step.value) !== v; j++) await n(j > 12 ? 'hour' : 'plus'); return; }
      if (q.rep === 'sıra') { for (const x of v) await tap(`[data-pn^=sort][aria-label="${x}"]`); return; }
      if (q.rep === 'bağ') { if (!v) return n('undo'); for (let j = 0; j < v; j++) await n('tie'); return; }
      if (/^(lira|kuruş)$/.test(q.rep)) { for (const x of v) await n('add' + x); return; }
      if (await p.locator('[data-pn=plus]').count()) { for (let j = 0; j < (q.rep === 'doğru' ? v % 10 : v); j++) await n('plus'); return; }
      for (const x of String(v)) await n('k' + x); return;
    }
    if (q.total != null && q.rep === 'sıvı ölçme') { while (await p.locator('[data-gx=pour]').count()) await g('pour'); return g('n' + v); }
    if (id === 'mozaik') { for (let j = 0; j < 3; j++) { await g(v[j]); await g(j); } return; }
    if (q.code.endsWith('.3.6') && Array.isArray(v)) { for (const x of v.slice(1)) await g('p' + x); return; }
    if (id.startsWith('ayna')) { for (const x of v) await g('p' + x); return; }
    if (['tally', 'freq', 'chart'].includes(id)) { for (let j = 0; j < 2; j++) for (let h = 0; h < v[j]; h++) await g('p' + j); return; }
    for (const x of [v].flat()) await g(x);
  }
  const bas = async () => { await tap('[data-check]'); await p.waitForTimeout(340); }; // motor 270 ms içindeki ikinci dokunuşu saymaz
  return { tap, gir, bas, get taps() { return taps; } };
}
module.exports = { ac, soru, el, URL_ };
