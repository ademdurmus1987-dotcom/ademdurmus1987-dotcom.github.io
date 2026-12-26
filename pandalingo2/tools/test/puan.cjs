// Yerel sunucuda v15 puan hataları için regresyon testi: node tools/test/puan.cjs
// URL ile test adresi, OUT ile isteğe bağlı ekran görüntüsü klasörü verilebilir.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const URL = process.env.URL || 'http://localhost:8765/pandalingo2/';
const OUT = process.env.OUT;

(async () => {
  const browser = await chromium.launch();
  const errors = [];
  let count = 0;
  function check(title, got, expected) {
    assert.deepEqual(got, expected, title);
    console.log('TAMAM', title);
    count++;
  }
  async function open(speak = true, width = 392, height = 760) {
    const p = await browser.newPage({ viewport: { width, height }, hasTouch: true, serviceWorkers: 'block' });
    p.setDefaultTimeout(10000);
    p.on('pageerror', e => errors.push(e.message));
    await p.addInitScript(speak => {
      if (!localStorage.pandalingo2) localStorage.pandalingo2 = JSON.stringify({
        v: 1, bamboo: 80, xp: 25, tips: { hi: 1 }, set: { speak }, done: { u1l1: { n: 1, best: 91, t: 1 } },
      });
    }, speak);
    await p.goto(URL);
    await p.evaluate(() => {
      // Sadece ses kaynağını taklit et. Puanlama, düğmeler ve kayıtlar oyunun kendi akışında.
      Mic.warm = () => {};
      Sound.say = async () => {};
      window.startTest = (steps, need = 0) => {
        window.testLesson = new Lesson({ steps, need, unit: UNITS[0], onEnd: ended });
      };
      window.snapshot = () => {
        const t = Store.today(), w = Report.week();
        return [D.bamboo, D.xp, D.spoken, D.streak, t.l, t.perfect, t.best, w.ok, w.no, D.done.u1l1.best, Object.keys(D.badge).length];
      };
    });
    return p;
  }
  const go = async p => {
    await p.waitForTimeout(410);
    await p.locator('.lesson [data-go]').tap();
  };
  const finish = async p => p.locator('.lesson [data-go]').filter({ hasText: /BAMBULARI AL|GERİ DÖN/ }).waitFor();
  const pair = async (p, left, right) => {
    await p.locator('.pair.p0[data-w="' + left + '"]').tap();
    await p.locator('.pair.p1[data-w="' + right + '"]').tap();
  };
  try {
    for (const mode of ['tr', 'audio']) {
      const p = await open(false);
      await p.evaluate(mode => {
        const steps = Array.from({ length: 14 }, () => ({ type: 'yesno', w: 'Hello', show: 'Hello', yes: true }));
        steps.push({ type: 'pairs', ws: ['Hello', 'Goodbye', 'Welcome', 'Good morning'], mode });
        startTest(steps);
        testLesson.halfDone = true;
      }, mode);
      // İlk 14 doğruyu hızlandır, son eşleştirmeyi gerçek dokunuşlarla yap.
      await p.evaluate(async () => {
        for (let i = 0; i < 14; i++) {
          await testLesson.result({ ok: true });
          await testLesson.next();
        }
      });
      await pair(p, 'Hello', 'Goodbye');
      await pair(p, 'Welcome', 'Goodbye');
      for (const w of ['Hello', 'Goodbye', 'Welcome', 'Good morning']) await pair(p, w, w);
      await p.locator('.res-ok .msg').waitFor();
      check(mode + ' iki yanlış çift tek ilk deneme hatası', await p.evaluate(() => [testLesson.one, testLesson.combo, testLesson.best, testLesson.wrong, D.w.Goodbye.no]), [{ ok: 14, no: 1 }, 0, 14, 1, 1]);
      check(mode + ' düzeltme teşvik edilir', await p.locator('.msg').innerText(), 'Hepsini eşledin!');
      await go(p);
      await finish(p);
      check(mode + ' ilk deneme, ders ve veli aynı', await p.evaluate(() => [
        document.querySelector('.s2 span').textContent, Store.today().perfect,
        Report.week().ok, Report.week().no, VIEW.sum().includes('İlk denemede doğru</span><b>%93</b>'),
        document.querySelector('.end').innerText.includes('Hiç hata yapmadın'),
      ]), ['%93', 0, 14, 1, true, false]);
      if (OUT) await p.screenshot({ path: OUT + '/puan-' + mode + '.png' });
      await p.close();
    }
    const initial = [80, 25, 0, 0, 0, 0, 0, 0, 0, 91, 0];
    for (const mode of ['kapalı', 'atla', 'izin yok', 'ses yok']) {
      const p = await open(mode !== 'kapalı', 320, 568);
      await p.evaluate(() => {
        for (const w of UNITS[0].lessons[0].words) Store.word(w, true, 'see');
        // Tanıtımı henüz görülmemiş cümleler de sıraya girebilir.
        Store.save();
        go('again');
      });
      await p.locator('[data-m=say]').tap();
      if (mode === 'atla') await p.locator('.skip').tap();
      if (mode === 'izin yok' || mode === 'ses yok') {
        await p.evaluate(silent => {
          Mic.hear = async () => silent ? { silent: true, heard: [] } : { error: 'not-allowed', heard: [] };
        }, mode === 'ses yok');
        for (let i = 0; i < (mode === 'ses yok' ? 3 : 1); i++) {
          await p.locator('.mic').tap();
          await p.waitForTimeout(450);
        }
      }
      if (mode !== 'kapalı') {
        await p.locator('.res-soft').waitFor();
        await go(p);
      }
      await finish(p);
      check(mode + ' boş oturumda puan, ders ve seri değişmez', await p.evaluate(() => snapshot()), initial);
      await p.locator('section.lesson').evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)));
      check(mode + ' yüzde ve ödül yok, dönüş düğmesi görünür', await p.evaluate(() =>
        !document.querySelector('.end .stats') && !document.querySelector('.end').innerText.includes('%') &&
        document.querySelector('[data-go]').getBoundingClientRect().bottom <= innerHeight + 1), true);
      if (OUT && mode === 'kapalı') await p.screenshot({ path: OUT + '/puan-kapali.png' });
      await go(p);
      await p.locator('section.lesson').waitFor({ state: 'detached' });
      check(mode + ' çıkışta rozet yok ve eski başarı korunur', await p.evaluate(() => snapshot()), initial);
      await p.close();
    }
    {
      const p = await open();
      await p.evaluate(() => {
        startTest(['Hello', 'Welcome', 'Goodbye'].map(en => ({ type: 'speak', en, tr: WORDS[en].tr })));
        Mic.hear = async () => ({ ok: true, heard: ['Hello'] });
      });
      await p.locator('.mic').tap();
      await p.locator('.res-ok').waitFor();
      await go(p);
      await p.locator('.step:not(.leaving) .skip').tap();
      await p.locator('.res-soft').waitFor();
      await go(p);
      await finish(p);
      check('kısmi oturumda yalnız bir yanıt, kusursuz başarısı yok', await p.evaluate(() => [
        testLesson.one, D.spoken, Store.today().l, Store.today().perfect, Report.week().say, Report.week().ok, Report.week().no,
      ]), [{ ok: 1, no: 0 }, 1, 1, 0, 1, 1, 0]);
      await p.close();
    }
    // Çocuk söyledi ama kulak anlamadı: emek boş oturum sayılmaz, hata da sayılmaz.
    for (const heard of [0, 2]) {
      const p = await open(true, 320, 568);
      await p.evaluate(heard => {
        startTest(['Hello', 'Welcome', 'Goodbye', 'Good morning'].map(en => ({ type: 'speak', en, tr: WORDS[en].tr })));
        Mic.hear = async en => testLesson.i < heard ? { ok: true, heard: [en] } : { heard: ['banana house'] };
      }, heard);
      for (let i = 0; i < 4; i++) {
        for (let k = 0; k < (i < heard ? 1 : 3); k++) {
          await p.locator('.step:not(.leaving) .mic:not(.on)').tap();
          await p.waitForTimeout(650);
        }
        await p.locator(i < heard ? '.res-ok' : '.res-soft').waitFor();
        await go(p);
      }
      await finish(p);
      check(heard + '/4 anlaşılan konuşma ders sayılır, kusursuz ve yanlış sayılmaz', await p.evaluate(() => [
        testLesson.tried, D.spoken, Store.today().l, Store.today().perfect, Report.week().ok, Report.week().no, D.bamboo > 80,
        [...document.querySelectorAll('.stat:not([hidden]) span')].slice(1).map(x => x.textContent), document.querySelector('.end').innerText.includes('Hiç hata yapmadın'),
      ]), [4 - heard, heard, 1, 0, heard, 0, true, heard ? ['4', '2'] : ['4'], false]);
      check(heard + '/4 bitiş ekranı sığar', await p.evaluate(() => [...document.querySelectorAll('.end h1,.end p,.stat:not([hidden]),[data-go]')].every(e => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1; })), true);
      if (OUT) await p.screenshot({ path: OUT + '/puan-konus-' + heard + '.png' });
      await p.close();
    }
    {
      const p = await open(false);
      await p.evaluate(async () => {
        startTest([{ type: 'yesno', w: 'Hello', show: 'Hello', yes: true }]);
        testLesson.retryNote = true;
        await testLesson.result({ ok: false });
        await testLesson.next();
        await testLesson.result({ ok: true });
        await testLesson.next();
      });
      await finish(p);
      check('telafi ilk deneme yüzdesini yükseltmez', await p.evaluate(() => [
        testLesson.one, Store.today().rok, Report.week().ok, Report.week().no, document.querySelector('.s2 span').textContent,
      ]), [{ ok: 0, no: 1 }, 1, 0, 1, '1']); // yarıdan azını bildiyse yüzde yerine denediği soru sayısı yazar
      check('düşük sonuçta yüzde gösterilmiyor', await p.locator('.s2 small').textContent(), 'DENEDİĞİN');
      await p.close();
    }
    {
      const p = await open(false, 820, 1180);
      const states = await p.evaluate(() => {
        for (let i = 0; i < 4; i++) Store.word('Hello', true, 'see');
        Store.save();
        return [Report.level(D.w.Hello), D.w.Hello.g, Report.level({ b: 5, ok: 8, no: 0, t: 1 })];
      });
      check('aynı gün dört doğru pekişiyor, eski kayıt korunuyor', states, ['mid', 1, 'good']);
      await p.reload();
      check('gün sayısı olmayan eski kayıt doğru cevapla gerilemez', await p.evaluate(() => {
        D.w.Welcome = { b: 5, ok: 9, no: 0, t: 1 };
        const before = Report.level(D.w.Welcome);
        Store.word('Welcome', true, 'see');
        Store.word('Goodbye', true, 'see');
        return [before, Report.level(D.w.Welcome), D.w.Goodbye.g];
      }), ['good', 'good', 1]);
      check('yeniden açılışta aynı gün', await p.evaluate(() => Report.level(D.w.Hello)), 'mid');
      check('ikinci ayrı günde doğru', await p.evaluate(() => {
        D.w.Hello.firstDay = D.w.Hello.qd = Store.day(-1);
        Store.word('Hello', true, 'hear', true);
        return [D.w.Hello.g, Report.level(D.w.Hello)];
      }), [2, 'good']);
      await p.close();
    }
    {
      const p = await open(true, 320, 568);
      const result = await p.evaluate(async () => {
        D.w.Hello = { b: 3, ok: 3, no: 0, t: Date.now() };
        startTest([{ type: 'pick', w: 'Hello', audio: true, opts: ['Hello', 'name', 'boy', 'friend'] },
          { type: 'speak', en: 'Hello, Panda!', tr: 'Merhaba, Panda!' }]);
        await testLesson.result({ ok: true });
        await testLesson.next();
        await testLesson.result({ soft: true, miss: true });
        await testLesson.next();
        return [Store.today().perfect, D.bamboo, Report.week().ok, Report.week().no,
          document.querySelector('.end').innerText.includes('1 sözü anlayamadım'),
          /Hiç hata yapmadın|Mükemmel/.test(document.querySelector('.end').innerText), D.w.Hello.g, Report.level(D.w.Hello)];
      });
      check('karma derste anlaşılmayan söz ödülü azaltmaz ama söylenir, eski kayıtta aynı gün iki sayılmaz',
        result, [1, 100, 1, 0, true, false, 1, 'mid']);
      await p.close();
    }
    check('tarayıcı hatası yok', errors, []);
    console.log(count + ' kontrol geçti.');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
