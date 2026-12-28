// Yerel sunucu, depo kökü: python3 -m http.server 8765
// node pandalingo2/tools/test/hatirla.cjs   (N=40, URL=... ve OUT=... isteğe bağlı)
// Takvim testi ders üreticisini ve kelime kaydını kullanır. Çocuk başarısı ölçmez.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const url = process.env.URL || 'http://localhost:8765/pandalingo2/';
const runs = Number(process.env.N || 10);
(async () => {
  const b = await chromium.launch(), errors = [];
  try {
    const p = await b.newPage({ serviceWorkers: 'block', hasTouch: true, reducedMotion: 'reduce' });
    p.on('pageerror', e => errors.push(e.message));
    p.setDefaultTimeout(7000);
    await p.addInitScript(() => {
      if (!localStorage.pandalingo2) localStorage.pandalingo2 = JSON.stringify({ v: 1, tips: { hi: 1, hear: 2, chat: 2, pick: 2 }, set: { speak: false } });
      const Real = Date;
      window.testTime = +new Real(2027, 0, 4, 10);
      window.Date = class extends Real {
        constructor(...args) { super(...(args.length ? args : [testTime])); }
        static now() { return testTime; }
      };
    });
    await p.goto(url);
    const timeline = await p.evaluate(() => {
      const out = [], status = () => out.push([Report.level(D.w.Hello), Store.pending().length, D.w.Hello.g]);
      for (let i = 0; i < 5; i++) Store.word('Hello', true, 'see', true);
      status();
      testTime += 86400000;
      Store.word('Hello', true, 'tr'); // eşleştirme
      status();
      Store.word('Hello', false, 'hear', true);
      Store.word('Hello', true, 'hear'); // telafi
      Store.word('Hello', true, 'hear', true); // aynı gün
      status();
      testTime += 3 * 86400000;
      status();
      Store.word('Hello', true, 'hear', true);
      status();
      return out;
    });
    assert.deepEqual(timeline, [['mid',0,1],['mid',1,2],['mid',0,2],['mid',1,2],['good',0,3]]);
    console.log('TAMAM aynı gün, eşleştirme, telafi, ara verilen günler ve ipucusuz seçim');
    for (const daily of [1,3]) for (const accuracy of [1,.8]) {
      const stats = await p.evaluate(({daily,accuracy,runs}) => {
        const rand = a => () => { a = (Math.imul(1664525, a) + 1013904223) >>> 0; return a / 4294967296; };
        const keys = Object.keys(WORDS), oldRandom = Math.random, older = Make.older;
        // Eski sözler yeni sözü derste iki sorunun altına düşürmesin (konuşma kapalıyken de).
        const seen = (steps, w) => steps.filter(s => !['intro','meet','speak'].includes(s.type) && (s.ws ? s.ws.includes(w) : s.w ? s.w === w : !!s.en && usedWords(s.en).includes(w))).length;
        if (older) Make.older = function(steps, l, busy) {
          const before = l.words.map(w => seen(steps, w));
          older.call(this, steps, l, busy);
          l.words.forEach((w, i) => { const n = seen(steps, w); if (n < 2 && n < before[i]) thin++; });
        };
        let max = 0, sozlu = 0 /* yeni kelimesi olan dersler: çeşit ölçüsü onlardan */, count = 0, length = 0, late = 0, missing = 0, tail = 0, far = 0, week = 0, span = 0, thin = 0, round = 0; const kinds = {};
        for (let seed = 1; seed <= runs; seed++) {
          Math.random = rand(seed);
          const answer = rand(7109 * seed), taught = new Map(), asked = new Set(), last = new Map(), gap3 = new Set(), gap7 = new Set(), span7 = new Set();
          D.w = {}; D.met = {}; D.days = {};
          let n = 0, day = 0;
          function play(steps) {
            for (const s of steps) {
              if (s.type === 'intro') continue;
              if (s.type === 'meet' || s.ans) { D.met[partKey(s.en)] = 1; continue; }
              const ok = answer() < accuracy;
              const ws = s.ws || [s.w || (s.type === 'speak' && s.en)].filter(w => WORDS[w]);
              for (const w of ws) {
                const probe = PROBE.has(s.type) && !s.again; // resme dokun, resmin adı, balon turu
                if (probe && taught.get(w) < day) asked.add(w);
                if (day - (last.get(w) ?? day) >= 3) gap3.add(w);
                if (day - (last.get(w) ?? day) >= 7) gap7.add(w);
                if (day - (taught.get(w) ?? day) >= 7) span7.add(w); // ilk görülmesinden en az yedi gün sonra da soruldu
                Store.word(w, ok, SKILL(s), probe);
              }
              for (const w of ws) last.set(w, day);
            }
          }
          const unasked = () => [...taught].filter(([w, d]) => d < day && !asked.has(w));
          for (const u of UNITS) {
            for (const l of u.lessons) {
              day = Math.floor(n / daily);
              testTime = +new Date(2027, 0, 4 + day, 10, (n % daily) * 10);
              const steps = Make.lesson(l, u, false);
              max = Math.max(max, steps.length); length += steps.length; count++;
              if (!isPattern(l) && !l.soz) { sozlu++; new Set(steps.map(s => s.type === 'pairs' ? s.mode : s.oku ? 'oku' : s.dikte ? 'dikte' : s.yeni ? 'yeni' : s.type)).forEach(k => kinds[k] = (kinds[k] || 0) + 1); }
              for (const w of l.words) {
                if (!taught.has(w)) taught.set(w, day);
                if (!isPattern(l) && !steps.some(x => x.type === 'pick' && x.w === w)) throw Error('Eksik: ' + w); // kalıp dersinde kelimeler eskidir
              }
              for (const [i, s] of steps.entries()) {
                if (s.type === 'meet' && steps[i+1]?.en !== s.en) throw Error('Tanıtım kopuk: ' + s.en);
                if (s.review && ['pick','name'].includes(s.type) && (new Set(s.opts).size !== 4 || !s.opts.includes(s.w))) throw Error('Çeldirici: ' + s.w);
                if (s.type === 'chat') { if (s.review && (l.dialogs.includes(s.d) || !UNITS.some(v => v.lessons.some(m => m !== l && isPattern(m) && m.dialogs.includes(s.d))))) throw Error('Eski soru-cevap: ' + s.d[0]); } else if (s.type === 'pop' && s.review) { // balon turu: dünden kalanlar da girer, hepsi önceki derslerden ve birbirinden ayrı
                  if ((isPattern(l) && !i ? new Set(s.ws).size !== l.words.length || s.ws.some(w => !l.words.includes(w)) /* kalıp dersi kendi eski sözleriyle ısınır */ : new Set(s.ws).size !== 5 || s.ws.some(w => l.words.includes(w) || !taught.has(w))) || s.sets.some((o, k) => new Set(o).size !== 4 || !o.includes(s.ws[k]))) throw Error('Balon: ' + s.ws);
                } else if (s.review && !['pick','name'].includes(s.type)) { // uzun aralık: eski söz, son üç günde sorulmamış
                  const ws = s.ws || [s.w || s.en];
                  if (new Set(ws).size !== (s.ws ? 4 : 1) || ws.some(w => l.words.includes(w) || day - last.get(w) < 3)) throw Error('Erken tekrar: ' + ws);
                  if (s.type === 'yesno' && s.yes !== (s.show === s.w)) throw Error('Resim: ' + s.w);
                }
                if (s.rest) { // söz turu: önceki derslerin sözleri, bu derste başka yerde sorulmuyor. Konuşma kapalı da olabileceği için aşağıdaki tekrar sayılarına katılmaz
                  const other = steps.flatMap(x => x === s ? [] : x.ws || x.w || []); if (s.rest.length > 3 || new Set(s.rest).size !== s.rest.length || s.rest.some(w => l.words.includes(w) || !taught.has(w) || other.includes(w))) throw Error('Söz turu: ' + s.rest); if (!isPattern(l)) round++;
                }
              }
              play(steps);
              if (++n % daily === 0) late = Math.max(late, unasked().length);
            }
            const ws = [...new Set(u.lessons.flatMap(l => l.words))], ss = u.lessons.flatMap(l => l.sentences.map(x => [x,u]));
            play(Make.mixed(ws, ss, 16, ['pick','build','pairs','dictate','yesno','speak','spell','listen']));
          }
          day++; testTime += 86400000;
          const close = Make.review(Store.pending().slice(0, 15));
          tail = Math.max(tail, close.length);
          play(close);
          missing = Math.max(missing, keys.filter(w => !asked.has(w)).length);
          far += gap3.size / runs; week += gap7.size / runs; span += span7.size / runs;
        }
        Math.random = oldRandom; if (older) Make.older = older;
        return { daily, accuracy, runs, words: keys.length, count, avg:+(length/count).toFixed(2), max, late, tail, missing, far: Math.round(far), week: Math.round(week), span: Math.round(span), thin, round: +(round / sozlu).toFixed(2),
          yesno: +(kinds.yesno / sozlu).toFixed(2), name: +((kinds.name || 0) / sozlu).toFixed(2), pop: +((kinds.pop || 0) / sozlu).toFixed(2), first: +(kinds.first / sozlu).toFixed(2), ses: +((kinds.ses || 0) / sozlu).toFixed(2), audio: +(kinds.audio / sozlu).toFixed(2), yaz: +((kinds.dikte || 0) / sozlu).toFixed(2), oku: +((kinds.oku || 0) / sozlu).toFixed(2), yeni: +((kinds.yeni || 0) / sozlu).toFixed(2) };
      }, { daily, accuracy, runs });
      console.log(stats);
      assert.equal(stats.words, 240);
      assert.equal(stats.count, 86 * runs);
      assert.equal(stats.late, 0);
      assert.equal(stats.missing, 0);
      assert.ok(stats.max <= 27 && stats.avg <= 26.3); // v16: en çok 29, ortalama 26,2
      // Aynı ölçümle v16: 3+ gün arayla sorulan söz günde 1 dersle 111, 3 dersle 27; 7+ gün 32 ve 5. v17'de 63 ve 5'e düşmüştü.
      // v20: sözler daha sık döndüğü için iki soru arası 7+ gün boşluk azalabilir; asıl ölçü, ilk görülmesinden 7+ gün sonra da sorulması (span).
      // Canlı v19 aynı ölçümle (doğru %100 / %80): günde 1 ders far 187/143, span 165/115; günde 3 ders far 139/89, span 53/68.
      assert.ok(stats.far >= (daily === 1 ? 170 : 135) && stats.span >= (daily === 1 ? 150 : 75) && stats.week >= (daily === 1 ? 100 : 5), 'uzun aralıklı tekrar azaldı');
      assert.equal(stats.thin, 0, 'eski söz yeni sözün yerini aldı');
      // v25: ilk harf sorusunun bir bölümü yerini duyduğunu yazmaya bıraktı; ikisi birlikte sayılır. Sessiz okuma ve hiç görmediği cümle de derslerin çoğunda gelir.
      // Aynı sesle başlayan resim (ses) ilk harf sorusunun yerini büyük ölçüde aldı: ses gelmeden önce first .28 + yaz .23 = .51 idi, şimdi üçü birlikte .64 (ses .37).
      // Hatırlama soruları öteki oyunları dersten kovmasın (v16'da sesli eşleştirme derslerin %69'undaydı).
      assert.ok(stats.yesno >= .35 && stats.first + stats.ses + stats.yaz >= .6 && stats.ses >= .3 && stats.oku >= .6 && stats.yeni >= .8 && stats.audio >= .2 && stats.name >= .3 && stats.pop >= .8 && stats.round >= .8, 'soru çeşitliliği azaldı');
    }
    for (const [width, height] of [[320,568],[844,390],[820,1180],[1180,820]]) {
      await p.setViewportSize({ width, height });
      await p.evaluate(() => {
        D.w = {}; D.done = {}; D.dialogs = {}; D.met = {};
        testTime = +new Date(2027, 0, 4, 10);
        const d = UNITS[0].lessons[0].dialogs[0];
        D.dialogs[partKey(d[0])] = true;
        window.lesson = new Lesson({ steps: [{ type:'chat', d, who:UNITS[0].host }], onEnd: ended });
      });
      await p.locator('.chat .opt').first().tap();
      assert.equal(await p.locator('.step small:visible').count(), 0);
      await p.locator('.tr-hint').tap();
      assert.equal(await p.locator('.step small:visible').count(), 3);
      assert.equal(await p.evaluate(() => $$('.step button').some(x => x.getBoundingClientRect().right > innerWidth+1)), false);
      if (process.env.OUT) await p.screenshot({path:process.env.OUT+'/ipucu-'+width+'.png'});
      // Türkçesi düğmesi her soru türünde: sığmalı, başka düğmeye binmemeli, basılmadan çeviri görünmemeli.
      for (const kind of ['speak','recall','spell','first','blank','resimsiz','hatirla','eskiilk','eskies','eskiayni']) {
        await p.evaluate(kind => {
          lesson.close();
          D.set.speak = true;
          const word = 'headmaster', long = UNITS.flatMap(u => u.lessons.flatMap(l => l.sentences)).sort((a,b) => b[0].length - a[0].length)[0];
          for (const w of [word,'glue','Hello']) D.w[w] = {b:2,ok:2,no:0,t:testTime,g:2,firstDay:'2027-01-01',recallDay:'2027-01-02'};
          D.met[partKey(long[0])] = 3;
          const s = { speak:{type:'speak',en:long[0],tr:long[1],img:long[2]}, recall:{type:'speak',recall:true,en:word,tr:WORDS[word].tr,img:WORDS[word].img}, spell:{type:'spell',w:word}, first:{type:'first',w:word},
            blank:{type:'blank',en:'Can I have the glue, please?',tr:'Yapıştırıcıyı alabilir miyim, lütfen?',img:WORDS.glue.img,at:4,w:'glue',opts:['glue','tablet','scissors']}, resimsiz:{type:'blank',en:'Hello, Panda!',tr:'Merhaba, Panda!',at:0,w:'Hello',opts:['Hello','Welcome','Goodbye']}, hatirla:Make.review([word])[0],
            eskiilk:{type:'first',w:word,review:true}, eskies:{type:'pairs',ws:[word,'grandmother','What is your name?','Hello'].map(w => WORDS[w] ? w : 'grandfather'),mode:'audio',review:true}, eskiayni:{type:'yesno',w:word,show:'glue',yes:false,review:true} }[kind];
          window.lesson = new Lesson({ steps:[s], onEnd:ended });
          lesson.canSpeak = true;
        }, kind);
        await p.locator('.step.t-' + ({recall:'speak',resimsiz:'blank',hatirla:'pick',eskiilk:'first',eskies:'pairs',eskiayni:'yesno'}[kind] || kind)).last().waitFor(); // kapanan ekran kısa süre sayfada kalır
        await p.waitForTimeout(80);
        const look = await p.evaluate(() => {
          const step = $$('.step').at(-1), hint = $('.tr-hint', step), h = hint?.getBoundingClientRect();
          return { hint: !!hint, tr: $$('small', step).some(x => x.offsetParent), over: Math.max(...[...step.children].map(c => c.offsetTop + c.offsetHeight)) > step.clientHeight,
            hit: !!h && $$('button', step).some(x => { const r = x.getBoundingClientRect(); return x !== hint && r.width && Math.min(r.right,h.right) - Math.max(r.left,h.left) > 1 && Math.min(r.bottom,h.bottom) - Math.max(r.top,h.top) > 1; }) };
        });
        assert.deepEqual(look, { hint: !['resimsiz','hatirla','eskies','eskiayni'].includes(kind), tr: kind === 'resimsiz', over: false, hit: false }, kind + ' ' + width);
        assert.equal(await p.locator('.step .badge').filter({ hasText: 'HATIRLA' }).count() > 0, /^(hatirla|eski)/.test(kind), 'etiket ' + kind);
        // Tablet soru açıkken döndürülürse: yan çevrilince sığmalı, geri çevrilince eski boyuna dönmeli.
        if (width > 800 && height > 600) {
          const size = () => p.evaluate(() => { const step = $$('.step').at(-1); return { over: Math.max(...[...step.children].map(c => c.offsetTop + c.offsetHeight)) > step.clientHeight, w: $$('.scene .who,.picsay,.ynpic .art,.card .art', step).map(e => e.offsetWidth).join() }; });
          const once = await size();
          await p.setViewportSize({ width: height, height: width }); await p.waitForTimeout(160);
          assert.equal((await size()).over, false, 'döndürünce taşıyor: ' + kind);
          await p.setViewportSize({ width, height }); await p.waitForTimeout(160);
          assert.deepEqual(await size(), once, 'geri döndürünce boy değişti: ' + kind);
        }
      }
      await p.evaluate(() => {
        lesson.close(); D.w = {}; D.set.speak = false;
        for (const n of ALL) D.done[n.id] = {n:1,best:96};
        for (const w of ['Hello','Welcome','Goodbye','book']) Store.word(w, true, 'see', true);
        D.bamboo = 93; Store.save();
      });
      await p.reload();
      assert.equal(await p.locator('.return-review').count(), 0);
      await p.evaluate(() => {
        testTime += 86400000;
        document.dispatchEvent(new Event('visibilitychange'));
        const next = Lesson.prototype.next;
        Lesson.prototype.next = function() { window.lesson = this; return next.call(this); };
      });
      await p.locator('.return-review').waitFor();
      if (process.env.OUT) await p.screenshot({path:process.env.OUT+'/donus-'+width+'.png'});
      await p.locator('.return-review').tap();
      await p.locator('.card').nth(await p.evaluate(() => lesson.s.opts.indexOf(lesson.s.w))).tap();
      await p.locator('[data-go]').tap();
      await p.locator('.res-ok').waitFor();
      const state = await p.evaluate(() => [D.bamboo, Store.pending().length, D.done.u1l1.best, D.w[lesson.s.w].recallDay === Store.day()]);
      assert.deepEqual(state, [93,3,96,true]);
      await p.reload();
      await p.evaluate(() => { testTime += 86400000; document.dispatchEvent(new Event('visibilitychange')); });
      assert.equal(await p.locator('.return-review').innerText(), '3 kelimeyi hatırla');
      console.log('TAMAM ipucu, dönüş, yarıda bırakma ve eski ilerleme', width, height);
    }
    await p.evaluate(() => {
      delete D.done[ALL.at(-1).id];
      render();
      focusNow();
    });
    await p.waitForFunction(() => {
      const box = $('.node.now').getBoundingClientRect();
      return box.top > 0 && box.bottom < innerHeight;
    });
    console.log('TAMAM son sınav beklerken yol odağı korunuyor.');
    assert.deepEqual(errors, []);
    console.log('TAMAM tarayıcı hatası yok.');
  } finally { await b.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
