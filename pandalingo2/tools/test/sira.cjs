// Kelime sırası: yalnızca normal sıra doğru. Türkçe, İngilizce ve konuşma birlikte denenir; ipucu nedenini söyler, öğretilen cümle görünür.
// Yerel sunucu, depo kökü: python3 -m http.server 8765 ; node pandalingo2/tools/test/sira.cjs
const { chromium } = require('playwright'), assert = require('node:assert/strict'), url = process.env.URL || 'http://localhost:8765/pandalingo2/';
/** Başka sırayla da doğru olan bütün cümleler. Oyunun listesinden (js/teach.js, ALT) ayrı, elle yazılmıştır: liste gevşerse bu test düşer */
const BASKA = {
  tr: { 'I am fine, thank you.': ['teşekkür ederim iyiyim'], 'Stand up, please.': ['lütfen ayağa kalk'], 'Close the door, please.': ['lütfen kapıyı kapat', 'kapıyı lütfen kapat'], 'Can I have the glue, please?': ['lütfen yapıştırıcıyı alabilir miyim', 'yapıştırıcıyı lütfen alabilir miyim'],
    'I am fine, thank you. And you?': ['teşekkür ederim iyiyim ya sen'], 'Come here, please.': ['lütfen buraya gel'], 'Come here, Panda!': ['panda buraya gel'], 'Can I go to the bathroom, please?': ['lütfen tuvalete gidebilir miyim'] },
  en: { 'Stand up, please.': ['please stand up'], 'Close the door, please.': ['please close the door'], 'Can I have the glue, please?': ['please can I have the glue', 'can I please have the glue'], 'Put on your coat.': ['put your coat on'], "It's cold. Put on your coat.": ["It's cold put your coat on"], 'There is a lamp in my room.': ['in my room there is a lamp'], 'There is a lion in the zoo.': ['in the zoo there is a lion'],
    'Come here, please.': ['please come here'], 'Come here, Panda!': ['panda come here'], 'Can I go to the bathroom, please?': ['please can I go to the bathroom', 'can I please go to the bathroom'], 'There are five cats in the sitting room.': ['in the sitting room there are five cats'], 'There are two birds in the tree.': ['in the tree there are two birds'], 'There is a dog in the garden.': ['in the garden there is a dog'] },
};
(async () => {
  const b = await chromium.launch(), errors = [];
  try {
    const p = await b.newPage({ serviceWorkers: 'block', hasTouch: true, reducedMotion: 'reduce', viewport: { width: 360, height: 702 } });
    p.on('pageerror', e => errors.push(e.message)); p.setDefaultTimeout(7000);
    await p.addInitScript(() => { const t = { hi: 1, help: 9 }; 'build dictate buildtr'.split(' ').forEach(k => t[k] = 2); localStorage.pandalingo2 = JSON.stringify({ v: 1, tips: t, set: { speak: false } }); });
    await p.goto(url);
    const dizdir = async dizi => { for (const t of dizi) await p.locator('.step .bank .tile').getByText(t, { exact: true }).first().tap(); await p.locator('[data-go]').tap(); await p.waitForTimeout(200); };
    const kur = async (en, dir, dizi) => {
      await p.evaluate(([en, dir]) => { window.ders && ders.close(); const s = EVERY.find(x => x[0] === en); window.ders = new Lesson({ steps: [Make.build(s, dir, [], { whole: true, extra: 0 })], onEnd() {} }); }, [en, dir]);
      await p.waitForTimeout(400); await dizdir(dizi);
      return { ok: await p.evaluate(() => $('section.lesson').classList.contains('res-ok')), yazi: (await p.locator('.msg').innerText()).replace(/\s*\n\s*/g, ' '), puan: await p.evaluate(() => [ders.one.ok, ders.one.no]) };
    };
    // Telefonda görülen üç yanlış ve benzerleri: dokunarak dizilir, reddedilir, ipucu ne yapacağını söyler
    for (const [en, dir, dizi, ipucu] of [
      ['The kids are in the lunch hall.', 'tr', ['yemekhanede', 'Çocuklar'], /“Çocuklar” ile başlar/], ['Hello, Panda!', 'tr', ['Panda', 'Merhaba'], /“Merhaba” ile başlar/], ['Good morning, Mrs Hopkins!', 'en', ['Mrs Hopkins', 'Good morning'], /“Good morning” ile başlar/],
      ['My T-shirt is yellow.', 'tr', ['sarı', 'Tişörtüm'], /“Tişörtüm” ile başlar/], ['Touch your nose.', 'tr', ['dokun', 'Burnuna'], /“dokun” en sona gelir/], ['I see three pencils.', 'tr', ['görüyorum', 'kurşun kalem', 'Üç'], /“görüyorum” en sona gelir/],
      ['Goodbye! See you on Monday.', 'tr', ['Pazartesi', 'görüşürüz', 'Hoşça kal'], /“Hoşça kal” gelir.*iki cümle/], ['The book is red.', 'en', ['is red', 'The book'], /“The book” ile başlar/], ['Close the door, please.', 'tr', ['kapat', 'lütfen', 'Kapıyı'], /Önce “Kapıyı”, sonra “kapat” gelir/],
    ]) { const r = await kur(en, dir, dizi); assert.equal(r.ok, false, dizi + ' kabul edildi'); assert.deepEqual(r.puan, [0, 1]); assert.match(r.yazi, ipucu); console.log('TAMAM ret:', dizi.join(' '), '→', r.yazi); }
    await kur('The kids are in the lunch hall.', 'tr', ['yemekhanede', 'Çocuklar']); await p.waitForTimeout(400); await p.locator('[data-go]').tap(); await p.waitForTimeout(150); await dizdir(['Çocuklar', 'yemekhanede']); await p.locator('.res-ok').waitFor(); console.log('TAMAM ipucundan sonra doğru sıra kabul ediliyor');
    let r = await kur('The kids are in the lunch hall.', 'tr', ['Çocuklar', 'yemekhanede']); assert.ok(r.ok); assert.deepEqual(r.puan, [1, 0]); console.log('TAMAM doğru sıra ilk seferde kabul');
    for (const [en, dir, dizi, ogretilen] of [['Close the door, please.', 'tr', ['lütfen', 'Kapıyı', 'kapat'], /Şöyle de söylenir: “Kapıyı kapat, lütfen\.”/], ['Stand up, please.', 'en', ['please', 'Stand up'], /Şöyle de söylenir: “Stand up, please\.”/]]) { r = await kur(en, dir, dizi); assert.ok(r.ok, r.yazi); assert.match(r.yazi, ogretilen); console.log('TAMAM kabul:', dizi.join(' '), '→', r.yazi); }
    // İkinci yanlışta renkli ipucu cevabın dilindeki sırayla gelir
    for (const [dir, dizi, sira] of [['tr', ['görüyorum', 'Üç', 'kurşun kalem'], ['Üç', 'kurşun kalem', 'görüyorum']], ['en', ['pencils', 'I see', 'three'], ['I see', 'three', 'pencils']]]) {
      await kur('I see three pencils.', dir, dizi); await p.waitForTimeout(400); await p.locator('[data-go]').tap(); await p.waitForTimeout(150); const kalan = await p.locator('.step .line .tile').allInnerTexts(); await dizdir(dizi.filter(x => !kalan.includes(x)));
      const cue = await p.locator('.msg .cue span b').allInnerTexts(); assert.deepEqual(cue, sira); console.log('TAMAM renkli ipucu sırası:', cue.join(' · '));
    }
    // Bütün cümleler, iki dil, öbek öbek ve kelime kelime: normal sıra ile elle yazılmış listeden başka hiçbir diziliş kabul edilmez
    const hepsi = await p.evaluate(BASKA => {
      const say = { cumle: 0, dizi: 0, kabul: 0, baska: 0 }, kotu = [], ret = [], K = t => t.replace(/[.,!?…]/g, '').toLocaleLowerCase('tr').replace(/\s+/g, ' ').trim(), perm = a => a.length < 2 ? [a] : a.flatMap((x, i) => perm([...a.slice(0, i), ...a.slice(i + 1)]).map(y => [x, ...y]));
      ders.close(); for (const s of EVERY) for (const dir of ['tr', 'en']) for (const whole of [true, false]) {
        const st = Make.build(s, dir, [], { whole, extra: 0 }); if (st.ans.length < 2) continue; say.cumle++; const box = document.createElement('div'); document.body.append(box); let cevap; const L = { s: st, rig: { play() {} }, ready: f => cevap = f, main: box, words: new Set() }; Step.build(L, st, box);
        const line = $('.line', box), T = $$('.bank .tile', box), H = $$('.hole', box), dogru = K(dir === 'tr' ? s[1] : s[0]), iyi = new Set([dogru, ...(BASKA[dir][s[0]] || []).map(K)]); let P = perm(st.ans.map((_, i) => i)); if (P.length > 160) P = P.filter((d, i) => i % Math.ceil(P.length / 150) === 0 || iyi.has(K(d.map(i => T[i].textContent).join(' '))));
        for (const d of P) {
          line.replaceChildren(...d.slice(0, -1).map(i => T[i])); H[d.at(-1)].append(T[d.at(-1)]); T[d.at(-1)].onclick(); const y = K(d.map(i => T[i].textContent).join(' ')), ok = cevap().ok; say.dizi++;
          if (ok) { say.kabul++; if (y !== dogru) say.baska++; if (!iyi.has(y)) kotu.push(y); } else if (iyi.has(y)) ret.push(y); d.forEach(i => H[i].append(T[i]));
        }
        box.remove();
      }
      return { say, kotu: [...new Set(kotu)].slice(0, 12), ret: [...new Set(ret)].slice(0, 12) };
    }, BASKA);
    console.log(hepsi); assert.ok(hepsi.say.dizi > 5000); assert.deepEqual([hepsi.kotu, hepsi.ret], [[], []]); console.log('TAMAM bütün cümlelerde yalnızca doğru sıra kabul ediliyor');
    // Söylenmese de olan sözler ve elle yazılmış örnekler
    const elle = await p.evaluate(L => L.map(([en, dir, y, want]) => { const s = EVERY.find(x => x[0] === en); return s ? Orders.of(s[0], s[1], dir === 'en').includes(y) === want ? '' : `${en} ← ${y}` : 'cümle yok: ' + en; }).filter(Boolean), [
      ['I have two books.', 'tr', 'iki kitabım var', true], ['What is your name?', 'tr', 'adın ne', true], ['I am a pupil.', 'tr', 'ben öğrenciyim', true], ['She is my teacher.', 'tr', 'o öğretmenim', true],
      ['Hello, Panda!', 'tr', 'panda merhaba', false], ['Good morning, Mrs Hopkins!', 'tr', 'bayan hopkins günaydın', false], ['What is your name?', 'tr', 'adın ne senin', false], ['Touch your nose.', 'tr', 'dokun burnuna', false], ['The kids are in the lunch hall.', 'tr', 'yemekhanede çocuklar', false], ['I have two books.', 'tr', 'iki kitabım var benim', false], ['She is my teacher.', 'tr', 'benim öğretmenim o', false], ['I like bananas.', 'tr', 'severim ben muz', false], ['The cat is on the bed.', 'tr', 'yatağın kedi üstünde', false],
      ['Good morning, Mrs Hopkins!', 'en', 'mrs hopkins good morning', false], ['Hello, Panda!', 'en', 'panda hello', false], ['Today is Monday.', 'en', 'monday is today', false], ['The clock is on the wall.', 'en', 'on the wall is the clock', false],
      // soru-cevap kalıpları: soru sırası düz cümle sırası değildir
      ['Are there any bananas in the kitchen?', 'tr', 'mutfakta muz var mı', true], ["We've got a house.", 'tr', 'bir evimiz var', true], ["We've got two cats.", 'tr', 'iki kedimiz var', true], ['Is he happy?', 'tr', 'mutlu mu', false], ['Is he happy?', 'tr', 'o mu mutlu', false], ['Is he happy?', 'tr', 'mutlu mu o', false], ['What colour is it?', 'tr', 'ne renk o', false], ['Is there a banana in the kitchen?', 'tr', 'bir muz mutfakta var mı', false], ['She has got blue eyes.', 'tr', 'mavi gözleri var onun', false], ['There are five cats in the sitting room.', 'tr', 'beş kedi var oturma odasında', false],
      ['Is he happy?', 'en', 'he is happy', false], ['Yes, he is.', 'en', 'he is yes', false], ['What colour is it?', 'en', 'what colour it is', false], ['Can I have bread?', 'en', 'I can have bread', false], ['Are there any bananas in the kitchen?', 'en', 'there are any bananas in the kitchen', false], ['Is there a banana in the kitchen?', 'en', 'there is a banana in the kitchen', false], ['There are five cats in the sitting room.', 'en', 'five cats there are in the sitting room', false], ["No, there isn't.", 'en', "there isn't no", false]]);
    assert.deepEqual(elle, []); console.log('TAMAM elle yazılmış doğru ve yanlış sıralar listeyle uyuyor');
    // Konuşma: "My name Panda is" Türkçe düşünen çocuğun sırasıdır, İngilizcesi değildir
    const soz = await p.evaluate(L => L.filter(([en, y, want]) => isMatch([y], en) !== want).map(x => x.join(' ← ')), [
      ['My name is Panda.', 'my name is panda', true], ['My name is Panda.', 'my name panda is', false], ['I have two books.', 'i have two books', true], ['I have two books.', 'i two books have', false], ['I love my family.', 'i my family love', false], ['She has long hair.', 'she long hair has', false], ['I am in the library.', 'i am in library', true], ['I am in the library.', 'i the library in am', false], ['This is my bag.', 'this my bag', true], ['This is my bag.', 'this my bag is', false], ['Hello, Panda!', 'panda hello', false], ['Good morning, Mrs Hopkins!', 'mrs hopkins good morning', false],
      ['Is he happy?', 'is he happy', true], ['Is he happy?', 'he is happy', false], ['What colour is it?', 'what colour is it', true], ['What colour is it?', 'what colour it is', false], ['Can I have milk?', 'can i have milk', true], ['Can I have milk?', 'i can have milk', false], ['Is there a banana in the kitchen?', 'is there a banana in the kitchen', true], ['Is there a banana in the kitchen?', 'there is a banana in the kitchen', false], ['Are there any monkeys in the kitchen?', 'there are any monkeys in the kitchen', false], ['There are two birds in the tree.', 'there are two birds in the tree', true], ['Yes, he is.', 'yes he is', true], ["No, there isn't.", 'yes there is', false],
      // “there” yutulamaz (dersin konusu); yerinde başka bir söz duyulduysa söylenmiştir: Türkçe ağızla “der iz e dog” kulakta “dad is a dog”
      ['There is a dog in the garden.', 'is a dog in the garden', false], ['There is a dog in the garden.', 'dad is a dog in the garden', true], ['There is a dog in the garden.', 'the is a dog in the garden', true], ['There is a dog in the garden.', 'it is a dog in the garden', false], ['There is a dog in the garden.', 'there a dog in the garden', true], ['Is there a banana in the kitchen?', 'is a banana in the kitchen', false], ['Is there a banana in the kitchen?', 'is dad a banana in the kitchen', true], ['There are five cats in the sitting room.', 'are five cats in the sitting room', false], ['How many cats are there?', 'how many cats are', false]]);
    assert.deepEqual(soz, []); console.log('TAMAM konuşmada da sıra önemli, küçük bir sözcüğü duyulmayan doğru cümle yine kabul');
    // Eksik söyleyince yalnızca söylenmeyen kelime solgun kalır; yoksa “Solgun kelimeye dikkat et” ipucu boşa düşer
    const solgun = await p.evaluate(() => { const S = [...new Set(UNITS.flatMap(u => u.lessons.flatMap(l => [...l.sentences.map(s => s[0]), ...l.dialogs.map(d => d[2])])))].filter(s => s.includes(' ') && !/[çğıöşüÇĞİÖŞÜ]/.test(s)), bad = []; let n = 0;
      for (const s of S) s.split(' ').forEach((w, i, W) => { const k = Ears.plain(W.filter((_, j) => j !== i).join(' ')); if (!k || isMatch([k], s)) return; n++; const o = heardWords([k], s); if (!o.every((x, j) => x === (j !== i))) bad.push(s + ' ← ' + k); });
      const sol = (y, s) => s.split(' ').filter((_, j) => !heardWords([y], s)[j]).join(' '); for (const [y, s, want] of [['it is a dog in the garden', 'There is a dog in the garden.', 'There'], ['dad is a dog in the two', 'There is a dog in the garden.', 'garden.'], ['she is happy', 'He is happy.', 'He'], ['panda my name is', 'My name is Panda.', '']]) if (sol(y, s) !== want) bad.push(s + ' ← ' + y + ' → ' + sol(y, s)); return { n, bad }; });
    assert.ok(solgun.n > 400); assert.deepEqual(solgun.bad, []); console.log(`TAMAM eksik söylenen cümlede yalnızca söylenmeyen kelime solgun kalıyor (${solgun.n} yarım söz)`);
    assert.deepEqual(errors, []); console.log('TAMAM tarayıcı hatası yok.');
  } finally { await b.close(); }
})().catch(e => { console.error('SORUN', e); process.exitCode = 1; });
