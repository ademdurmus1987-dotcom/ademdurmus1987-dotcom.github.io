// Günlük yeni ders sınırı, veli onayı, eski kayıtla açılış.  node limit.cjs   (OUT=klasör → ekran görüntüleri)
const { chromium } = require('playwright'), OUT = process.env.OUT || '.'; let bad = 0; const ok = (t, v, x = '') => { if (!v) bad++; console.log(v ? 'TAMAM' : 'SORUN', t, x); };
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), errs = [];
  const open = async (save, vp = { width: 392, height: 760 }) => { const c = await b.newContext({ viewport: vp }), p = await c.newPage(); p.setDefaultTimeout(4000); p.on('pageerror', e => errs.push(e.message)); await p.addInitScript(s => { if (!localStorage.pandalingo2) localStorage.pandalingo2 = JSON.stringify(s); }, save); await p.goto('http://localhost:8765/pandalingo2/'); await p.waitForTimeout(700); return p; };
  const gate = async (p, right) => { const t = await p.locator('.sheet').last().innerText(), [, x, y] = t.match(/(\d+) × (\d+)/); await p.locator('.sheet input.inp').fill(String(right ? x * y : x * y + 1)); await p.locator('.sheet').last().getByText('ONAYLA').click(); await p.waitForTimeout(500); };
  // 1) Sınır ayarı olmayan eski sürümün kaydı: hiçbir şey kaybolmuyor
  const day = await (await open({ v: 1, tips: { hi: 1 } })).evaluate(() => Store.day());
  const OLD = { v: 1, name: 'Deneme', bamboo: 442, xp: 510, streak: 4, lastDay: day, days: { [day]: { l: 2, xp: 40, ok: 30, no: 3, say: 4, best: 9, perfect: 1 } }, done: { u1l1: { n: 2, best: 96, t: 1 }, u1l2: { n: 1, best: 88, t: 1 }, u1l3: 1 }, chests: {}, w: { cat: { b: 3, ok: 5, no: 1, t: 1 }, Hello: { b: 5, ok: 8, no: 0, t: 1 } }, wear: { hat: 'none', specs: 'none', scarf: '#16b8a6' }, own: ['h:none', 's:none', 'c:#16b8a6'], quests: {}, goal: 3, set: { sfx: true, haptic: true, speak: true, theme: 'auto', unlock: false }, tips: { hi: 1 }, spoken: 12, secs: 900 };
  let p = await open(OLD); await p.screenshot({ path: OUT + '/eski.png' });
  ok('eski kayıt duruyor', await p.evaluate(() => D.bamboo === 442 && D.streak === 4 && Object.keys(D.done).length === 3 && D.w.cat.b === 3 && D.w.Hello.ok === 8 && D.spoken === 12)); ok('sınır varsayılanı 3', await p.evaluate(() => D.set.daily === 3 && !full()));
  ok('eski kelimeye yeni alanlar bozmadan ekleniyor', await p.evaluate(() => { Store.word('cat', true, 'hear'); Store.help('cat'); const x = D.w.cat; return x.b === 4 && x.ok === 6 && x.s.hear[0] === 1 && x.h === 1; }));
  ok('eski kayıtla tekrar dersi kuruluyor', await p.evaluate(() => Make.lesson(ALL[0].l, ALL[0].u, true).length > 10));
  for (const t of ['quest', 'wear', 'album', 'again', 'path']) await p.evaluate(t => go(t), t); await p.evaluate(() => parent()); await p.waitForTimeout(400); await p.reload(); await p.waitForTimeout(600); ok('yeniden açılışta kayıt aynı', await p.evaluate(() => D.bamboo === 442 && !!D.done.u1l3));
  // 2) Üç ders bitince sınır
  const next = () => p.evaluate(() => { const n = ALL.find(n => n.k === 'lesson' && !isDone(n)); D.set.unlock = true; openNode(n, document.body); }), txt = async () => (await p.waitForTimeout(450), p.locator('.sheet').last().innerText()), shut = () => p.evaluate(() => document.querySelectorAll('.sheet').forEach(x => x.parentNode && x.remove())).then(() => p.waitForTimeout(100));
  await p.evaluate(() => { Store.today().n = 2; }); await next(); ok('2 dersten sonra ders açılıyor', /BAŞLA/.test(await txt())); await shut();
  await p.evaluate(() => { Store.today().n = 3; Store.save(); }); await next(); let t = await txt(); ok('3 dersten sonra sınır', /Bugünlük yeter/.test(t) && /3 yeni ders/.test(t)); await p.screenshot({ path: OUT + '/sinir.png' });
  await p.locator('.sheet').last().getByText('TEKRAR OYNA').click(); await p.waitForTimeout(500); ok('Tekrar oyna → tekrar sekmesi', await p.evaluate(() => tab === 'again'));
  await p.evaluate(() => { go('path'); openNode(ALL.find(n => n.k === 'lesson' && isDone(n)), document.body); }); ok('biten ders sınırda da açık', /TEKRAR YAP/.test(await txt())); await shut();
  await p.evaluate(() => { openNode(ALL.find(n => n.k === 'story'), document.body); }); ok('hikâye sınırda açık', /DİNLEMEYE BAŞLA/.test(await txt())); await shut();
  // 3) Büyük onayı
  await next(); await txt(); await p.locator('.sheet').last().getByText('Bir ders daha').click(); await p.waitForTimeout(500); await p.screenshot({ path: OUT + '/onay.png' }); await gate(p, false); ok('yanlış cevap geçirmiyor', await p.evaluate(() => !Store.today().free)); await gate(p, true); await p.waitForTimeout(400); ok('doğru cevap bir ders açıyor', /BAŞLA/.test(await txt()) && await p.evaluate(() => Store.today().free === 1 && !full())); await shut();
  await p.evaluate(() => { Store.today().n = 4; }); await next(); ok('ek dersten sonra yine sınır', /Bugünlük yeter/.test(await txt())); await shut();
  await p.evaluate(() => { const k = Store.day(), y = Store.day(-1); D.days[y] = D.days[k]; delete D.days[k]; }); await next(); ok('ertesi gün sıfırlanıyor', /BAŞLA/.test(await txt())); await shut();
  // 4) Veli köşesi ayarı
  await p.evaluate(() => parent()); await p.waitForTimeout(400); await p.locator('[data-day="2"]').click(); ok('azaltmak onaysız', await p.evaluate(() => D.set.daily === 2)); await p.locator('[data-day="2"]').scrollIntoViewIfNeeded(); await p.screenshot({ path: OUT + '/veli.png' });
  await p.locator('[data-day="0"]').click(); await p.waitForTimeout(400); ok('sınırsız onay istiyor', await p.evaluate(() => D.set.daily === 2)); await gate(p, true); ok('onayla sınırsız', await p.evaluate(() => { Store.today().n = 9; return D.set.daily === 0 && !full(); })); await p.reload(); await p.waitForTimeout(500); ok('ayar kalıcı', await p.evaluate(() => D.set.daily === 0));
  // 5) Sayaç yalnızca biten YENİ derste artıyor
  p = await open({ v: 1, tips: { hi: 1 } }); const say = await p.evaluate(async () => { const O = Lesson.prototype.next, R = []; let cur; Lesson.prototype.next = function () { cur = this; return O.call(this); }; for (const r of [undefined, { gain: 1, acc: 90 }, { gain: 1, acc: 95 }]) { startLesson(ALL[0]); cur.close(r); await wait(400); R.push(Store.today().n || 0); } return R.join(); });
  ok('yarım bırakılan ve tekrar edilen ders sayılmıyor (0,1,1)', say === '0,1,1', say);
  console.log('hatalar', errs.length ? errs : 'yok', '| sorun', bad); await b.close();
})();
