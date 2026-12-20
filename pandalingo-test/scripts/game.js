
'use strict';
/* =====================================================================
   ★ YAPILANDIRMA — kendi görsellerini ve kelime paketlerini buradan ekle
   ===================================================================== */

const PANDA_IMAGES = {
  idle: 'img/neo-idle.webp',
  happy: 'img/neo-happy.webp',
  thinking: 'img/neo-thinking.webp',
  listen: 'img/neo-listen.webp',
  encourage: 'img/neo-encourage.webp',
  speak: 'img/neo-speak.webp',
};

const SETTINGS = {
  lang: 'en-US',
  rate: 0.82,          // çocuk hızı
  pitch: 1.17,
  findOptions: 3,      // "Dinle ve Bul" aşamasında seçenek sayısı (3-4)
  speakTries: 2,       // telaffuzda deneme hakkı
  showTurkish: true,   // Keşif ve Telaffuz'da Türkçe anlamı göster
  guideTurkish: true,  // pandanın yönlendirme/övgü cümleleri Türkçe (öğrenilen kelimeler hep İngilizce)
  sayTurkish: true,    // Keşif'te ilk dokunuşta İngilizceden sonra Türkçe anlamı da seslendir (tr-TR ses varsa)
};

/** ?debug=1 ile ekranda ses/mikrofon günlüğü (iPad sorunlarını görmek için). Kayıt yalnızca bu sekmede tutulur. */
const Debug = {
  on: /[?&]debug=1\b/.test(location.search), lines: [], box: null,
  log(...parts) {
    if (!this.on) return;
    const t = new Date(), stamp = t.toTimeString().slice(0, 8) + '.' + String(t.getMilliseconds()).padStart(3, '0');
    this.lines.push(stamp + ' ' + parts.filter(p => p !== undefined).join(' '));
    if (this.lines.length > 40) this.lines.shift();
    if (!this.box) {
      this.box = document.createElement('pre');
      this.box.style.cssText = 'position:fixed;left:4px;bottom:4px;z-index:99999;max-width:70vw;max-height:40vh;overflow:auto;margin:0;padding:6px;font:11px/1.3 monospace;background:rgba(0,0,0,.75);color:#9f9;border-radius:6px;pointer-events:none;white-space:pre-wrap';
      document.body.appendChild(this.box);
    }
    this.box.textContent = this.lines.join('\n');
    this.box.scrollTop = this.box.scrollHeight;
  },
};
if (Debug.on) {
  addEventListener('error', e => Debug.log('HATA', e.message));
  addEventListener('unhandledrejection', e => Debug.log('HATA', e.reason && (e.reason.message || e.reason)));
  // Donmaları yakala: ana iş parçacığı 700 ms'den uzun kilitlenirse yaz
  let tick = performance.now();
  setInterval(() => { const now = performance.now(); if (now - tick > 1200 && !document.hidden) Debug.log('DONMA', Math.round(now - tick - 500) + ' ms'); tick = now; }, 500);
}

/** iPad ses oturumu: mikrofon kapandıktan sonra ses kulaklık/ahize moduna takılı kalmasın */
const AudioSession = {
  set(type) {
    try { if (navigator.audioSession && navigator.audioSession.type !== type) { navigator.audioSession.type = type; Debug.log('oturum', type); } } catch (_) {}
  },
};

/** Renk paleti (çizimler için) */
const C = {
  red: '#e53935', blue: '#2f8fe6', yellow: '#ffc107', green: '#43b649', orange: '#ff8a1f',
  pink: '#ff6fa8', purple: '#8e5bd6', black: '#34353a', white: '#f4f4f4', brown: '#9c6b43',
};
/** Kelime kısayolu: W('Blue Bag', 'bag', { color: C.blue })
 *  art    : yerleşik çizim adı (aşağıdaki ART listesi) ya da emoji ('🐈', birden fazla da olur: '😋🍎')
 *  color  : çizim rengi        count : adet ("Three Pencils" → 3)
 *  size   : 'big' | 'small' | 'tall' | 'short'
 *  scene  : { type:'on'|'in', at:'top', base:{art}, item:{art} }  ("The cat is on the bed.")
 *  spell  : harf aşamasındaki kelime (cümlede geçmeli; varsayılan son kelime)
 *  missing: eksik harfin sırası (varsayılan: otomatik)   choices: yanlış harf seçenekleri
 *  sounds : çocuk telaffuzu için ek kabul edilen söylenişler
 *  tr     : Türkçe anlamı (varsayılan: TR sözlüğünden) */
/** Türkçe anlamlar (bir kelimede tr:'...' verilirse o kullanılır) */
const TR = { "Hello!": "Merhaba!", "Hi!": "Selam!", "Good morning!": "Günaydın!", "Goodbye!": "Hoşça kal!", "Bye bye!": "Güle güle!", "My Teacher": "Öğretmenim", "Good Student": "İyi öğrenci", "Best Friend": "En iyi arkadaş", "Big School": "Büyük okul", "Little Boy": "Küçük erkek çocuk", "Little Girl": "Küçük kız", "What is your name?": "Senin adın ne?", "My name is Panda.": "Benim adım Panda.", "How are you?": "Nasılsın?", "I am fine.": "İyiyim.", "Nice to meet you.": "Tanıştığıma memnun oldum.", "Red Pencil": "Kırmızı kalem", "Blue Bag": "Mavi çanta", "Yellow Book": "Sarı kitap", "Green Chair": "Yeşil sandalye", "Pink Eraser": "Pembe silgi", "Brown Desk": "Kahverengi sıra", "Orange Ruler": "Turuncu cetvel", "Green Board": "Yeşil tahta", "Red Door": "Kırmızı kapı", "Big Window": "Büyük pencere", "Purple Ball": "Mor top", "Black Ball": "Siyah top", "White Ball": "Beyaz top", "Orange Ball": "Turuncu top", "Pink Ball": "Pembe top", "Blue Ball": "Mavi top", "One Bag": "Bir çanta", "Two Books": "İki kitap", "Three Pencils": "Üç kalem", "Four Chairs": "Dört sandalye", "Five Erasers": "Beş silgi", "Six Balls": "Altı top", "Seven Books": "Yedi kitap", "Eight Pencils": "Sekiz kalem", "Nine Apples": "Dokuz elma", "Ten Rulers": "On cetvel", "Open the book.": "Kitabı aç.", "Close the book.": "Kitabı kapat.", "Sit down.": "Otur.", "Stand up.": "Ayağa kalk.", "Listen!": "Dinle!", "Look!": "Bak!", "I am happy.": "Mutluyum.", "I am sad.": "Üzgünüm.", "I am tired.": "Yorgunum.", "I am hungry.": "Açım.", "I am sleepy.": "Uykum var.", "I am angry.": "Kızgınım.", "I am surprised.": "Şaşırdım.", "Happy Cat": "Mutlu kedi", "Sad Cat": "Üzgün kedi", "Angry Cat": "Kızgın kedi", "Big Eyes": "Büyük gözler", "Small Nose": "Küçük burun", "Big Ears": "Büyük kulaklar", "Small Mouth": "Küçük ağız", "Two Hands": "İki el", "Big Foot": "Büyük ayak", "Touch your head.": "Başına dokun.", "Touch your nose.": "Burnuna dokun.", "Touch your ear.": "Kulağına dokun.", "Touch your eye.": "Gözüne dokun.", "Touch your mouth.": "Ağzına dokun.", "Touch your hand.": "Eline dokun.", "Big Ball": "Büyük top", "Small Ball": "Küçük top", "Tall Tree": "Uzun ağaç", "Short Tree": "Kısa ağaç", "Big Dog": "Büyük köpek", "Small Cat": "Küçük kedi", "My Mom": "Annem", "My Dad": "Babam", "My Sister": "Kız kardeşim", "My Brother": "Erkek kardeşim", "Cute Baby": "Tatlı bebek", "My Grandmother": "Büyükannem", "My Grandfather": "Büyükbabam", "This is my mom.": "Bu benim annem.", "This is my dad.": "Bu benim babam.", "My Family": "Ailem", "I love my family.": "Ailemi seviyorum.", "Big House": "Büyük ev", "My Room": "Odam", "The Kitchen": "Mutfak", "My Bedroom": "Yatak odam", "The Bathroom": "Banyo", "Living Room": "Oturma odası", "Big Bed": "Büyük yatak", "Brown Table": "Kahverengi masa", "Red Sofa": "Kırmızı kanepe", "Yellow Lamp": "Sarı lamba", "Blue Chair": "Mavi sandalye", "Cute Dog": "Tatlı köpek", "Black Cat": "Siyah kedi", "Blue Bird": "Mavi kuş", "Little Fish": "Küçük balık", "White Rabbit": "Beyaz tavşan", "Green Turtle": "Yeşil kaplumbağa", "The cat is on the bed.": "Kedi yatağın üstünde.", "The fish is in the bowl.": "Balık fanusun içinde.", "The bird is on the tree.": "Kuş ağacın üstünde.", "The ball is on the table.": "Top masanın üstünde.", "The book is in the bag.": "Kitap çantanın içinde.", "Yellow Sun": "Sarı güneş", "Green Tree": "Yeşil ağaç", "Pink Flower": "Pembe çiçek", "White Cloud": "Beyaz bulut", "Look, rain!": "Bak, yağmur!", "Yellow Lion": "Sarı aslan", "Big Elephant": "Büyük fil", "Brown Monkey": "Kahverengi maymun", "Green Frog": "Yeşil kurbağa", "Blue Butterfly": "Mavi kelebek", "Red Apple": "Kırmızı elma", "Yellow Banana": "Sarı muz", "White Milk": "Beyaz süt", "Cold Water": "Soğuk su", "I like apples.": "Elmaları severim.", "Blue Car": "Mavi araba", "Yellow Bus": "Sarı otobüs", "Red Bike": "Kırmızı bisiklet", "Big Park": "Büyük park", "The Zoo": "Hayvanat bahçesi", "Let's go to the park!": "Hadi parka gidelim!", "Teddy Bear": "Oyuncak ayı", "Toy Train": "Oyuncak tren", "Yellow Kite": "Sarı uçurtma", "Little Robot": "Küçük robot", "Red Balloon": "Kırmızı balon", "My Puzzle": "Yapbozum", "My Shirt": "Gömleğim", "My Dress": "Elbisem", "My Shoes": "Ayakkabılarım", "My Socks": "Çoraplarım", "My Coat": "Montum", "My Hat": "Şapkam", "Red Strawberry": "Kırmızı çilek", "Green Pear": "Yeşil armut", "Sweet Grapes": "Tatlı üzüm", "Big Watermelon": "Büyük karpuz", "Red Cherry": "Kırmızı kiraz", "I like oranges.": "Portakalları severim." };
const W = (text, art, o = {}) => ({ text, art, tr: TR[text] || '', ...o });

/** MEB 2. sınıf — Türkiye Yüzyılı Maarif Modeli, 6 tema.
 *  Her tema 5-6 kelimelik görevlere bölünmüştür. sil:false → "Dinle ve Bul"da siluet gösterilmez
 *  (yüzler/insanlar gibi siluetleri birbirine benzeyen görevler). */
const LEVELS = [
  {
    id: 't1', icon: '🏫', title: 'School Life', titleTr: 'Okul Hayatı',
    missions: [
      { id: 't1-hello', title: 'Hello!', titleTr: 'Selamlaşma', words: [
        W('Hello!', '🙋', { missing: 0, choices: ['m', 'b'], sounds: ['helo', 'halo', 'hallo', 'hello'] }),
        W('Hi!', '😃', { missing: 0, choices: ['m', 'b'], sounds: ['hi', 'high', 'hey', 'hay', 'hai'] }),
        W('Good morning!', '🌅', { spell: 'good', missing: 3, choices: ['t', 'b'], sounds: ['gud', 'mornin', 'morning'] }),
        W('Goodbye!', '👋', { missing: 4, choices: ['d', 'p'], sounds: ['gudbay', 'goodbye', 'bye'] }),
        W('Bye bye!', '🏃', { missing: 0, choices: ['d', 'p'], sounds: ['bay', 'bai', 'by'] }),
      ]},
      { id: 't1-school', title: 'At School', titleTr: 'Okulda', sil: false, words: [
        W('My Teacher', '🧑‍🏫', { missing: 0, choices: ['p', 'd'], sounds: ['ticher', 'tiçır', 'teacher'] }),
        W('Good Student', '🧑‍🎓', { sounds: ['studint', 'stüdent', 'student'] }),
        W('Best Friend', '🧑‍🤝‍🧑', { sounds: ['frend', 'firend', 'friend'] }),
        W('Big School', '🏫', { sounds: ['skul', 'iskul', 'school'] }),
        W('Little Boy', '👦', { missing: 0, choices: ['t', 'p'], sounds: ['boy', 'boi'] }),
        W('Little Girl', '👧', { missing: 0, choices: ['d', 'p'], sounds: ['görl', 'gırl', 'girl', 'gerl'] }),
      ]},
      { id: 't1-name', title: 'Nice to Meet You', titleTr: 'Tanışma', words: [
        W('What is your name?', '❓', { spell: 'name', sounds: ['neym', 'neim', 'name'] }),
        W('My name is Panda.', '🐼', { spell: 'name', sounds: ['panda', 'neym'] }),
        W('How are you?', '🤔', { spell: 'how', missing: 0, choices: ['n', 'w'], sounds: ['hav', 'hau', 'how'] }),
        W('I am fine.', '👍', { spell: 'fine', missing: 0, choices: ['v', 'p'], sounds: ['fayn', 'fain', 'fine'] }),
        W('Nice to meet you.', '🤝', { spell: 'meet', sounds: ['nays', 'nais', 'mit', 'meet'] }),
      ]},
    ],
  },
  {
    id: 't2', icon: '✏️', title: 'Classroom Life', titleTr: 'Sınıf Hayatı',
    missions: [
      { id: 't2-things', title: 'School Things', titleTr: 'Okul Eşyaları', words: [
        W('Red Pencil', 'pencil', { color: C.red, sounds: ['pensil', 'pencil'] }),
        W('Blue Bag', 'bag', { color: C.blue, sounds: ['beg', 'bek', 'bag'] }),
        W('Yellow Book', 'book', { color: C.yellow, sounds: ['buk', 'book'] }),
        W('Green Chair', 'chair', { color: C.green, sounds: ['çeır', 'çer', 'cher', 'chair'] }),
        W('Pink Eraser', 'eraser', { color: C.pink, sounds: ['ireyzır', 'ireyser', 'eraser'] }),
      ]},
      { id: 't2-room', title: 'In the Classroom', titleTr: 'Sınıfta', words: [
        W('Brown Desk', 'desk', { color: C.brown, sounds: ['desk', 'disk'] }),
        W('Orange Ruler', 'ruler', { color: C.orange, sounds: ['rulır', 'ruler'] }),
        W('Green Board', 'board', { color: '#2e7d4f', sounds: ['bord', 'board'] }),
        W('Red Door', 'door', { color: C.red, sounds: ['dor', 'door'] }),
        W('Big Window', '🪟', { sounds: ['vindov', 'window'] }),
      ]},
      { id: 't2-colors', title: 'Colors', titleTr: 'Renkler', words: [
        W('Purple Ball', 'ball', { color: C.purple, spell: 'purple', sounds: ['pörpıl', 'purpıl', 'purple'] }),
        W('Black Ball', 'ball', { color: C.black, spell: 'black', sounds: ['blek', 'blak', 'black'] }),
        W('White Ball', 'ball', { color: C.white, spell: 'white', sounds: ['vayt', 'wait', 'white'] }),
        W('Orange Ball', 'ball', { color: C.orange, spell: 'orange', sounds: ['orınc', 'orenç', 'orange'] }),
        W('Pink Ball', 'ball', { color: C.pink, spell: 'pink', sounds: ['pink', 'pinc'] }),
        W('Blue Ball', 'ball', { color: C.blue, spell: 'blue', sounds: ['blu', 'bilu', 'blue'] }),
      ]},
      { id: 't2-num1', title: 'Numbers 1-5', titleTr: 'Sayılar 1-5', words: [
        W('One Bag', 'bag', { color: C.blue, spell: 'one', missing: 1, choices: ['m', 'r'], sounds: ['van', 'one', 'won'] }),
        W('Two Books', 'book', { color: C.red, count: 2, spell: 'two', missing: 0, choices: ['d', 'f'], sounds: ['tu', 'two', 'too'] }),
        W('Three Pencils', 'pencil', { color: C.yellow, count: 3, spell: 'three', missing: 2, choices: ['l', 'n'], sounds: ['tri', 'free', 'three'] }),
        W('Four Chairs', 'chair', { color: C.green, count: 4, spell: 'four', missing: 0, choices: ['v', 'p'], sounds: ['for', 'four'] }),
        W('Five Erasers', 'eraser', { color: C.pink, count: 5, spell: 'five', missing: 2, choices: ['b', 'f'], sounds: ['fayv', 'faiv', 'five'] }),
      ]},
      { id: 't2-num2', title: 'Numbers 6-10', titleTr: 'Sayılar 6-10', words: [
        W('Six Balls', 'ball', { color: C.orange, count: 6, spell: 'six', missing: 0, choices: ['f', 'm'], sounds: ['siks', 'six'] }),
        W('Seven Books', 'book', { color: C.yellow, count: 7, spell: 'seven', missing: 2, choices: ['f', 'b'], sounds: ['sevın', 'seven'] }),
        W('Eight Pencils', 'pencil', { color: C.red, count: 8, spell: 'eight', missing: 4, choices: ['d', 'k'], sounds: ['eyt', 'eit', 'eight', 'ate'] }),
        W('Nine Apples', 'apple', { color: C.red, count: 9, spell: 'nine', missing: 0, choices: ['m', 'l'], sounds: ['nayn', 'nain', 'nine'] }),
        W('Ten Rulers', 'ruler', { color: C.blue, count: 10, spell: 'ten', missing: 0, choices: ['d', 'p'], sounds: ['ten', 'tin'] }),
      ]},
      { id: 't2-cmd', title: 'Classroom Commands', titleTr: 'Sınıf Komutları', words: [
        W('Open the book.', '📖', { spell: 'open', missing: 1, choices: ['b', 'd'], sounds: ['opın', 'open'] }),
        W('Close the book.', '📕', { spell: 'close', missing: 1, choices: ['r', 'n'], sounds: ['kloz', 'klos', 'close'] }),
        W('Sit down.', '🪑', { spell: 'sit', missing: 0, choices: ['z', 'f'], sounds: ['sit', 'set', 'daun'] }),
        W('Stand up.', '🧍', { spell: 'stand', missing: 1, choices: ['d', 'p'], sounds: ['stend', 'istend', 'stand'] }),
        W('Listen!', '👂', { missing: 0, choices: ['r', 'm'], sounds: ['lisın', 'lisen', 'listen'] }),
        W('Look!', '👀', { missing: 0, choices: ['b', 'r'], sounds: ['luk', 'look'] }),
      ]},
    ],
  },
  {
    id: 't3', icon: '😊', title: 'Personal Life', titleTr: 'Kişisel Yaşam',
    missions: [
      { id: 't3-feel1', title: 'Feelings', titleTr: 'Duygular', sil: false, words: [
        W('I am happy.', '😀', { spell: 'happy', missing: 0, choices: ['p', 'n'], sounds: ['hepi', 'heppi', 'happy'] }),
        W('I am sad.', '😢', { spell: 'sad', missing: 2, choices: ['t', 'b'], sounds: ['sed', 'sad'] }),
        W('I am tired.', '😫', { spell: 'tired', missing: 0, choices: ['d', 'f'], sounds: ['tayırd', 'tayert', 'tired'] }),
        W('I am hungry.', '🤤', { spell: 'hungry', missing: 2, choices: ['m', 'l'], sounds: ['hangri', 'hungry'] }),
        W('I am sleepy.', '😴', { spell: 'sleepy', missing: 4, choices: ['b', 't'], sounds: ['slipi', 'sleepy'] }),
      ]},
      { id: 't3-feel2', title: 'More Feelings', titleTr: 'Daha Fazla Duygu', sil: false, words: [
        W('I am angry.', '😠', { spell: 'angry', sounds: ['engri', 'angry'] }),
        W('I am surprised.', '😲', { spell: 'surprised', sounds: ['sörpraizd', 'sürprayzd', 'surprised'] }),
        W('Happy Cat', '😸', { spell: 'happy', missing: 0, choices: ['p', 'n'], sounds: ['hepi', 'happy', 'ket'] }),
        W('Sad Cat', '😿', { spell: 'sad', missing: 0, choices: ['z', 'f'], sounds: ['sed', 'sad', 'ket'] }),
        W('Angry Cat', '😾', { spell: 'cat', missing: 0, choices: ['g', 'b'], sounds: ['engri', 'ket', 'kat'] }),
      ]},
      { id: 't3-body', title: 'My Body', titleTr: 'Vücudum', words: [
        W('Big Eyes', '👀', { spell: 'eyes', sounds: ['ayz', 'ays', 'eyes'] }),
        W('Small Nose', '👃', { size: 'small', spell: 'nose', missing: 0, choices: ['m', 'r'], sounds: ['noz', 'nouz', 'nose'] }),
        W('Big Ears', '👂', { spell: 'ears', missing: 2, choices: ['l', 'n'], sounds: ['iırz', 'irs', 'ears'] }),
        W('Small Mouth', '👄', { size: 'small', spell: 'mouth', missing: 0, choices: ['n', 'w'], sounds: ['maut', 'mauth', 'mouth'] }),
        W('Two Hands', '👐', { spell: 'hands', missing: 2, choices: ['m', 'r'], sounds: ['hends', 'hands'] }),
        W('Big Foot', '🦶', { spell: 'foot', missing: 0, choices: ['v', 'b'], sounds: ['fut', 'foot'] }),
      ]},
      { id: 't3-touch', title: 'Touch!', titleTr: 'Dokun!', words: [
        W('Touch your head.', '🙆', { spell: 'head', missing: 0, choices: ['b', 'r'], sounds: ['hed', 'head', 'taç'] }),
        W('Touch your nose.', '👃', { spell: 'nose', missing: 0, choices: ['m', 'r'], sounds: ['noz', 'nouz', 'nose'] }),
        W('Touch your ear.', '👂', { spell: 'ear', missing: 2, choices: ['l', 'n'], sounds: ['iır', 'ir', 'ear'] }),
        W('Touch your eye.', '👁️', { spell: 'eye', missing: 1, choices: ['a', 'o'], sounds: ['ay', 'ai', 'eye'] }),
        W('Touch your mouth.', '👄', { spell: 'mouth', missing: 0, choices: ['n', 'w'], sounds: ['maut', 'mauth', 'mouth'] }),
        W('Touch your hand.', '✋', { spell: 'hand', missing: 2, choices: ['m', 'r'], sounds: ['hend', 'hand'] }),
      ]},
      { id: 't3-size', title: 'Big & Small', titleTr: 'Büyük ve Küçük', words: [
        W('Big Ball', 'ball', { color: C.red, size: 'big', spell: 'big', missing: 0, choices: ['d', 'p'], sounds: ['bik', 'big'] }),
        W('Small Ball', 'ball', { color: C.red, size: 'small', spell: 'small', missing: 2, choices: ['n', 'r'], sounds: ['smol', 'ismol', 'small'] }),
        W('Tall Tree', '🌳', { size: 'tall', spell: 'tall', missing: 0, choices: ['d', 'k'], sounds: ['tol', 'tall'] }),
        W('Short Tree', '🌳', { size: 'short', spell: 'short', missing: 4, choices: ['d', 'p'], sounds: ['şort', 'short'] }),
        W('Big Dog', 'dog', { color: C.brown, spell: 'big', missing: 2, choices: ['d', 'k'], sounds: ['bik', 'big', 'dog'] }),
        W('Small Cat', '🐈', { size: 'small', spell: 'small', missing: 2, choices: ['n', 'r'], sounds: ['smol', 'small', 'ket'] }),
      ]},
    ],
  },
  {
    id: 't4', icon: '👨‍👩‍👧', title: 'Family Life', titleTr: 'Aile Hayatı',
    missions: [
      { id: 't4-fam1', title: 'My Family', titleTr: 'Ailem', sil: false, words: [
        W('My Mom', '👩', { missing: 0, choices: ['n', 'w'], sounds: ['mam', 'mum', 'mom', 'mother', 'mazır'] }),
        W('My Dad', '👨', { missing: 0, choices: ['b', 't'], sounds: ['ded', 'dad', 'daddy', 'father'] }),
        W('My Sister', '👧', { missing: 0, choices: ['z', 'f'], sounds: ['sistır', 'sister'] }),
        W('My Brother', '👦', { missing: 0, choices: ['d', 'p'], sounds: ['bradır', 'brother'] }),
        W('Cute Baby', '👶', { missing: 2, choices: ['d', 'p'], sounds: ['beybi', 'baby'] }),
      ]},
      { id: 't4-fam2', title: 'This Is My Family', titleTr: 'Bu Benim Ailem', sil: false, words: [
        W('My Grandmother', '👵', { sounds: ['grenmadır', 'grandma', 'granny', 'grandmother'] }),
        W('My Grandfather', '👴', { sounds: ['grenfadır', 'grandpa', 'grandfather'] }),
        W('This is my mom.', '👩‍👧', { spell: 'mom', missing: 0, choices: ['n', 'w'], sounds: ['mam', 'mom', 'mom'] }),
        W('This is my dad.', '👨‍👦', { spell: 'dad', missing: 0, choices: ['b', 't'], sounds: ['ded', 'dad'] }),
        W('My Family', '👨‍👩‍👧‍👦', { sounds: ['femili', 'family'] }),
        W('I love my family.', '😊', { spell: 'love', missing: 0, choices: ['m', 'r'], sounds: ['lav', 'lov', 'love', 'femili'] }),
      ]},
      { id: 't4-toys', title: 'My Toys', titleTr: 'Oyuncaklarım', words: [
        W('Teddy Bear', '🧸', { missing: 0, choices: ['p', 'd'], sounds: ['tedi', 'teddy', 'bear', 'beır', 'ber'] }),
        W('Toy Train', '🚂', { missing: 1, choices: ['l', 'w'], sounds: ['treyn', 'trein', 'train'] }),
        W('Yellow Kite', '🪁', { missing: 0, choices: ['b', 'g'], sounds: ['kayt', 'kait', 'kite'] }),
        W('Little Robot', '🤖', { missing: 0, choices: ['l', 'b'], sounds: ['robot', 'rabot', 'robat', 'rovot'] }),
        W('Red Balloon', '🎈', { missing: 0, choices: ['p', 'd'], sounds: ['balun', 'baloon', 'balloon', 'bılun'] }),
        W('My Puzzle', '🧩', { missing: 0, choices: ['b', 't'], sounds: ['pazıl', 'pazl', 'puzzle', 'pazel'] }),
      ]},
      { id: 't4-clothes', title: 'My Clothes', titleTr: 'Giysilerim', words: [
        W('My Shirt', '👕', { missing: 3, choices: ['l', 'n'], sounds: ['şört', 'şırt', 'shirt', 'şörd'] }),
        W('My Dress', '👗', { missing: 0, choices: ['b', 't'], sounds: ['dres', 'dress', 'drez'] }),
        W('My Shoes', '👟', { missing: 0, choices: ['c', 'z'], sounds: ['şuz', 'şus', 'shoes', 'shoe'] }),
        W('My Socks', '🧦', { missing: 0, choices: ['z', 'f'], sounds: ['soks', 'saks', 'socks', 'sox'] }),
        W('My Coat', '🧥', { missing: 0, choices: ['g', 'k'], sounds: ['kot', 'kout', 'coat', 'koat'] }),
        W('My Hat', '👒', { missing: 0, choices: ['k', 'b'], sounds: ['het', 'hat', 'hed'] }),
      ]},
    ],
  },
  {
    id: 't5', icon: '🏠', title: 'Homes, Houses & Neighbourhoods', titleTr: 'Evler ve Mahalleler',
    missions: [
      { id: 't5-rooms', title: 'My House', titleTr: 'Evim', words: [
        W('Big House', '🏠', { sounds: ['haus', 'house'] }),
        W('My Room', '🚪', { missing: 0, choices: ['b', 'l'], sounds: ['rum', 'room'] }),
        W('The Kitchen', '🍳', { sounds: ['kiçın', 'kitchen'] }),
        W('My Bedroom', '🛏️', { sounds: ['bedrum', 'bedroom'] }),
        W('The Bathroom', '🛁', { sounds: ['batrum', 'bathroom'] }),
        W('Living Room', '🛋️', { spell: 'living', sounds: ['livin', 'living'] }),
      ]},
      { id: 't5-things', title: 'Things at Home', titleTr: 'Evdeki Eşyalar', words: [
        W('Big Bed', '🛏️', { missing: 0, choices: ['d', 'p'], sounds: ['bed', 'bet'] }),
        W('Brown Table', 'table', { color: C.brown, sounds: ['teybıl', 'table'] }),
        W('Red Sofa', 'sofa', { color: C.red, sounds: ['sofa', 'sova'] }),
        W('Yellow Lamp', 'lamp', { color: C.yellow, sounds: ['lemp', 'lamp'] }),
        W('Blue Chair', 'chair', { color: C.blue, sounds: ['çer', 'chair'] }),
      ]},
      { id: 't5-pets', title: 'Pets', titleTr: 'Evcil Hayvanlar', words: [
        W('Cute Dog', 'dog', { color: C.brown, sounds: ['dag', 'dok', 'dog'] }),
        W('Black Cat', '🐈‍⬛', { missing: 0, choices: ['b', 'g'], sounds: ['ket', 'kat', 'cat'] }),
        W('Blue Bird', '🐦', { sounds: ['börd', 'bird'] }),
        W('Little Fish', '🐟', { missing: 0, choices: ['v', 'p'], sounds: ['fiş', 'fish'] }),
        W('White Rabbit', '🐇', { sounds: ['rebit', 'rabbit'] }),
        W('Green Turtle', '🐢', { sounds: ['törtıl', 'turtle'] }),
      ]},
      { id: 't5-inon', title: 'In & On', titleTr: 'İçinde ve Üstünde', words: [
        W('The cat is on the bed.', null, { scene: { type: 'on', base: { art: '🛏️' }, item: { art: '🐈' } }, spell: 'on', missing: 0, choices: ['i', 'a'], sounds: ['ket', 'bed'] }),
        W('The fish is in the bowl.', null, { scene: { type: 'in', base: { art: 'bowl' }, item: { art: '🐟' } }, spell: 'in', missing: 0, choices: ['o', 'a'], sounds: ['fiş', 'bowl', 'bol'] }),
        W('The bird is on the tree.', null, { scene: { type: 'on', base: { art: '🌳' }, item: { art: '🐦' } }, spell: 'on', missing: 0, choices: ['i', 'a'], sounds: ['börd', 'tri'] }),
        W('The ball is on the table.', null, { scene: { type: 'on', base: { art: 'table', color: C.brown }, item: { art: 'ball', color: C.red } }, spell: 'on', missing: 0, choices: ['i', 'a'], sounds: ['bol', 'teybıl'] }),
        W('The book is in the bag.', null, { scene: { type: 'in', at: 'top', base: { art: 'bag', color: C.blue }, item: { art: 'book', color: C.yellow } }, spell: 'in', missing: 0, choices: ['o', 'a'], sounds: ['buk', 'beg'] }),
      ]},
    ],
  },
  {
    id: 't6', icon: '🌍', title: 'Life in the City & the World', titleTr: 'Şehirde ve Dünyada Yaşam',
    missions: [
      { id: 't6-nature', title: 'Nature', titleTr: 'Doğa', words: [
        W('Yellow Sun', 'sun', { color: C.yellow, missing: 0, choices: ['z', 'f'], sounds: ['san', 'son', 'sun'] }),
        W('Green Tree', '🌳', { missing: 0, choices: ['d', 'f'], sounds: ['tri', 'tiri', 'tree'] }),
        W('Pink Flower', '🌸', { missing: 0, choices: ['v', 'b'], sounds: ['flavır', 'flaver', 'flower'] }),
        W('White Cloud', '☁️', { sounds: ['klaud', 'klavd', 'cloud'] }),
        W('Look, rain!', '🌧️', { spell: 'rain', missing: 0, choices: ['l', 'n'], sounds: ['reyn', 'rein', 'rain'] }),
      ]},
      { id: 't6-animals', title: 'Wild Animals', titleTr: 'Hayvanlar', words: [
        W('Yellow Lion', '🦁', { missing: 0, choices: ['r', 'n'], sounds: ['layın', 'layon', 'lion'] }),
        W('Big Elephant', '🐘', { sounds: ['elifınt', 'elefant', 'elephant'] }),
        W('Brown Monkey', '🐒', { sounds: ['manki', 'monki', 'monkey'] }),
        W('Green Frog', 'frog', { color: C.green, sounds: ['frok', 'frag', 'fırog', 'frog'] }),
        W('Blue Butterfly', '🦋', { sounds: ['batırflay', 'baterflay', 'butterfly'] }),
      ]},
      { id: 't6-food', title: 'Food & Drinks', titleTr: 'Yiyecek ve İçecekler', words: [
        W('Red Apple', 'apple', { color: C.red, sounds: ['epıl', 'epil', 'aple', 'apple'] }),
        W('Yellow Banana', '🍌', { sounds: ['banana', 'bınana'] }),
        W('White Milk', '🥛', { missing: 2, choices: ['r', 'n'], sounds: ['milk', 'milg'] }),
        W('Cold Water', '💧', { sounds: ['vatır', 'votır', 'water'] }),
        W('I like apples.', '😋🍎', { spell: 'like', missing: 0, choices: ['r', 'm'], sounds: ['layk', 'laik', 'like', 'epıls'] }),
      ]},
      { id: 't6-city', title: 'In the City', titleTr: 'Şehirde', words: [
        W('Blue Car', 'car', { color: C.blue, missing: 0, choices: ['g', 'b'], sounds: ['kar', 'kaa', 'car'] }),
        W('Yellow Bus', 'bus', { color: C.yellow, missing: 0, choices: ['p', 'd'], sounds: ['bas', 'bus', 'bös'] }),
        W('Red Bike', '🚲', { missing: 0, choices: ['p', 'd'], sounds: ['bayk', 'baik', 'bike'] }),
        W('Big Park', '🏞️', { sounds: ['park', 'pak'] }),
        W('The Zoo', '🦒', { missing: 0, choices: ['s', 'j'], sounds: ['zu', 'zoo'] }),
        W("Let's go to the park!", '🏃🏞️', { spell: 'park', sounds: ['lets go', 'park', 'pak'] }),
      ]},
      { id: 't6-fruit', title: 'Fruits', titleTr: 'Meyveler', words: [
        W('Red Strawberry', '🍓', { sounds: ['stroberi', 'strobery', 'strawberry'] }),
        W('Green Pear', '🍐', { missing: 0, choices: ['b', 't'], sounds: ['per', 'peır', 'pear', 'pir'] }),
        W('Sweet Grapes', '🍇', { missing: 0, choices: ['k', 'd'], sounds: ['greyps', 'greips', 'grapes', 'grape'] }),
        W('Big Watermelon', '🍉', { sounds: ['votırmelın', 'vatırmelın', 'watermelon', 'melon'] }),
        W('Red Cherry', '🍒', { missing: 0, choices: ['s', 'g'], sounds: ['çeri', 'cheri', 'cherry', 'çerry'] }),
        W('I like oranges.', '😋🍊', { spell: 'like', missing: 0, choices: ['r', 'm'], sounds: ['layk', 'like', 'orınc', 'orinc', 'oranges', 'orange'] }),
      ]},
    ],
  },
];


// Görev kimlikleri eski yıldız ve tekrar kayıtlarıyla uyumlu kalır.
const bonus = {id:'extra', icon:'🎒', title:'Extra Practice', titleTr:'Ek alıştırmalar', missions:[]};
function moveLesson(id, target) {
  const source = LEVELS.find(th => th.missions.some(m => m.id === id)).missions;
  target.missions.push(...source.splice(source.findIndex(m => m.id === id), 1));
}
moveLesson('t4-clothes', LEVELS[2]);
for (const id of ['t3-feel1','t3-feel2','t4-toys','t6-nature','t6-animals','t6-city']) moveLesson(id, bonus);
LEVELS.push(bonus);
function lesson(theme, key, title, titleTr, rows) {
  LEVELS[theme-1].missions.push({
    id:'t'+theme+'-'+key, title, titleTr, sil:false,
    words:rows.map(([text,tr,art,spell]) => W(text,art,{tr,spell}))
  });
}
lesson(1,'places','At My School','Okulun bölümleri',[
  ['Library','Kütüphane','📚'],['Canteen','Kantin','🥪'],['Playground','Oyun alanı','🛝'],['Garden','Bahçe','🌳'],['Sports Hall','Spor salonu','🏀']
]);
lesson(1,'week','Days of the Week','Haftanın günleri',
  ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'].map((day,i) =>
    [day,['Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi','Pazar'][i],'day'+i]));
lesson(1,'days','Special Days','Bayramlar',[
  ["Children’s Day",'23 Nisan Çocuk Bayramı','23 Nis','day'],['Republic Day','29 Ekim Cumhuriyet Bayramı','29 Eki','republic'],
  ['Victory Day','30 Ağustos Zafer Bayramı','30 Ağu','victory'],['Youth Day','19 Mayıs Gençlik ve Spor Bayramı','19 May','youth']
]);
lesson(2,'devices','In Our Class','Sınıf araçları',[
  ['Computer','Bilgisayar','🖥️'],['Tablet','Tablet','📱'],['Clock','Saat','🕒'],['Chair','Sandalye','🪑']
]);
const teens = ['Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen','Twenty'];
const teenTr = ['On bir','On iki','On üç','On dört','On beş','On altı','On yedi','On sekiz','On dokuz','Yirmi'];
for (const i of [0,5]) lesson(2,'num'+(3+i/5),'Numbers '+(11+i)+'–'+(15+i),'Sayılar '+(11+i)+'–'+(15+i),
  teens.slice(i,i+5).map((word,k)=>[word,teenTr[i+k],String(11+i+k)]));
lesson(3,'weather','Weather','Hava durumu',[
  ['It is hot.','Hava sıcak.','🥵'],['It is cold.','Hava soğuk.','🥶'],['It is raining.','Yağmur yağıyor.','🌧️'],['It is snowing.','Kar yağıyor.','🌨️']
]);
lesson(3,'birthday','My Birthday','Doğum günüm',[
  ['I am seven.','Yedi yaşındayım.','7️⃣'],['I am eight.','Sekiz yaşındayım.','8️⃣'],['A Gift','Bir hediye','🎁'],['Happy birthday!','İyi ki doğdun!','🎂']
]);
lesson(4,'looks','Family Portrait','Ailemi tanıtıyorum',[
  ['Dad is tall.','Babam uzun boylu.','👨📏'],['My Blond Sister','Sarı saçlı kız kardeşim','👱‍♀️','blond'],
  ['My Baby Brother','Bebek erkek kardeşim','👶','baby'],['She is my mother.','Bu benim annem.','👩🌷','mother']
]);
lesson(6,'veg','Vegetables','Sebzeler',[
  ['Carrots','Havuçlar','🥕🥕'],['Potatoes','Patatesler','🥔🥔'],['Broccoli','Brokoli','🥦'],['Garlic','Sarımsak','🧄'],['Cucumbers','Salatalıklar','🥒🥒']
]);
lesson(6,'table','At the Table','Sofrada',[
  ['Bread','Ekmek','🍞'],['Chicken','Tavuk eti','🍗'],['Fish','Balık','🐟'],['Eggs','Yumurtalar','🥚🥚'],['Meat','Et','🥩']
]);
lesson(6,'meals','Meal Time','Öğünler',[
  ['Breakfast','Kahvaltı','🌅🍳'],['Lunch','Öğle yemeği','☀️🥪'],['Dinner','Akşam yemeği','🌙🍽️'],['I like milk.','Sütü severim.','😋🥛']
]);

/** Pandanın yönlendirme cümleleri: [İngilizce, Türkçe]. SETTINGS.guideTurkish ile dil seçilir. */
lesson(2,'morecolors','More Colors','Diğer renkler',[
  ['Red','Kırmızı','ball'],['Green','Yeşil','ball'],['Yellow','Sarı','ball'],['Brown','Kahverengi','ball']
]);
// V22: add new missions after the original ones without changing existing IDs or scores.
function illustratedLesson(t,key,en,tr,sheet,rows){
  lesson(t,key,en,tr,rows.map(([name,label,n,spell])=>[name,label,sheet+n,spell]));
  const m=LEVELS[t-1].missions.at(-1);
  m.words.forEach((w,i)=>{w.tile=[sheet,rows[i][2]];});
}
illustratedLesson(1,'campus','Around School','Okulda yerler','supplies',[
 ['Classroom','Sınıf',0],['Lunch hall','Yemekhane',1],["Teachers’ room",'Öğretmenler odası',2]
]);
illustratedLesson(1,'people','People at School','Okulda kimler var?','closet',[
 ['Pupil','Öğrenci',12],['Principal','Okul müdürü',13],['Kid','Çocuk',0]
]);
lesson(1,'festivals','Special Occasions','Özel günler ve bayramlar',[
 ['15 July','15 Temmuz Demokrasi ve Millî Birlik Günü','15 Tem','july'],
 ['Eid al-Fitr','Ramazan Bayramı','market12','eid'],['Eid al-Adha','Kurban Bayramı','market13','eid']
]);
const occasions=LEVELS[0].missions.at(-1).words;
occasions[0].date=true;occasions[1].tile=['market',12];occasions[2].tile=['market',13];
illustratedLesson(2,'writing','Writing Tools','Yazı araçları','supplies',[
 ['Coloured pencil','Boyama kalemi',6,'pencil'],['Notebook','Defter',7],['Crayon','Pastel boya',8],['Pencil case','Kalem kutusu',9],['Sharpener','Kalemtıraş',10]
]);
illustratedLesson(2,'craft','Art Class','Resim dersi','supplies',[
 ['Chalk','Tebeşir',11],['Glue','Yapıştırıcı',12],['Scissors','Makas',13]
]);
illustratedLesson(2,'boards','Our Classroom','Sınıfımız','supplies',[
 ['Smart board','Akıllı tahta',3],['Bookcase','Kitaplık',4],['Wall','Duvar',5],['Blackboard','Kara tahta',14],['Whiteboard','Beyaz tahta',15]
]);
illustratedLesson(3,'body2','My Body 2','Vücudum 2','closet',[
 ['Body','Vücut',0],['Leg','Bacak',1],['Arm','Kol',2],['Head','Baş',3],['Face','Yüz',4],['Hair','Saç',5]
]);
illustratedLesson(3,'wear','What to Wear','Giysi ve aksesuarlar','closet',[
 ['T-shirt','Tişört',6,'shirt'],['Trousers','Pantolon',7],['Scarf','Atkı',8],['Glasses','Gözlük',9],['Gloves','Eldiven',10],['Umbrella','Şemsiye',11]
]);
illustratedLesson(4,'relatives','Family Album','Aile albümü','closet',[
 ['Son','Erkek evlat',14],['Daughter','Kız evlat',15],['Mother','Anne',14],['Father','Baba',15]
]);
LEVELS[3].missions.at(-1).words[2].tile=['family',0];
LEVELS[3].missions.at(-1).words[3].tile=['family',1];
illustratedLesson(4,'features','Describing People','İnsanları tanıtalım','neighbors',[
 ['Short blond hair','Kısa sarı saç',12,'short'],['Long dark hair','Uzun koyu saç',13,'long'],['He is my father.','Bu benim babam.',14,'father'],['Nice','Nazik',15]
]);
illustratedLesson(5,'around','Around the House','Evde gezelim','neighbors',[
 ['Dining room','Yemek odası',0],['Balcony','Balkon',1],['Doorbell','Kapı zili',2],['Dollhouse','Oyuncak ev',3],['Coffee table','Sehpa',4]
]);
illustratedLesson(5,'petparts','My Pet','Evcil hayvanım','neighbors',[
 ['Pet','Evcil hayvan',5],['Goldfish','Japon balığı',6],['Tail','Kuyruk',7],['Whiskers','Hayvan bıyıkları',8],['Claw','Pençe',9],['Paw','Pati',10],['Beak','Gaga',11]
]);
illustratedLesson(6,'drinks','Drinks','İçecekler','market',[
 ['Ayran','Ayran',0],['Tea','Çay',1],['Coffee','Kahve',2]
]);
illustratedLesson(6,'market','At the Market','Pazarda','market',[
 ['Tomato','Domates',3],['Oranges','Portakallar',4],['Beans','Fasulye',5],['Pepper','Biber',6]
]);
illustratedLesson(6,'greens','Vegetable Basket','Sebze sepeti','market',[
 ['Lettuce','Marul',7],['Spinach','Ispanak',8],['Cauliflower','Karnabahar',9],['Courgette','Kabak',10]
]);

prepareCards(LEVELS);
const GUIDE = {
  hello:   ["Welcome, Alya Deniz! Your dad made this app to help you learn English. I'm PandaLingo! Let's learn together!", 'Hoş geldin Alya Deniz! Bu uygulamayı baban, senin İngilizce öğrenmen için yaptı. Ben PandaLingo! Hadi birlikte öğrenelim!'],
  choose:  ['Choose a game!', 'Bir oyun seç!'],
  tap:     ['Tap and listen!', 'Resimlere dokun ve dinle!'],
  play:    ["Let's play!", 'Hadi oynayalım!'],
  again:   ["Let's try again!", 'Bir daha deneyelim!'],
  turn:    ['Your turn!', 'Şimdi sıra sende, sen söyle!'],
  sayBtn:  ['Say it out loud, then tap the green button!', 'Yüksek sesle söyle, sonra yeşil düğmeye dokun!'],
  listenA: ['Good try! Listen again.', 'İyi denedin! Bir daha dinle.'],
  later:   ["Let's try this one again later!", 'Bunu birazdan yine deneyeceğiz!'],
  okNext:  ["That's okay! We'll practice it again.", 'Sorun değil! Bunu yine çalışırız.'],
  hooray:  ['Hooray! You did it! Great job!', 'Yaşasın! Başardın! Aferin sana!'],
  explore: ["Let's explore!", 'Hadi keşfedelim!'],
  find:    ['Listen and find!', 'Dinle ve bul!'],
  speak:   ['Listen and say it!', 'Dinle ve sen de söyle!'],
  letters: ['Find the missing letter!', 'Eksik harfi bul!'],
  review:  ["Let's practice the tricky words!", 'Hadi zor kelimeleri tekrar edelim!'],
  memory:  ['Find the pairs!', 'Eşlerini bul!'],
};
const PRAISE = {
  en: ['Great job!', 'Yes! You got it!', 'Awesome!', 'Super!', 'Well done!', 'Wow, amazing!'],
  tr: ['Süper!', 'Aferin sana!', 'Harikasın!', 'Bravo!', 'Müthiş!', 'Evet, buldun!'],
};
/** Türkçe yönlendirme açık ve cihazda Türkçe ses varsa true */
const guideTr = () => SETTINGS.guideTurkish && !!(Clips.langs.has('tr') || TTS.trVoice || !TTS.ok);

/* =====================================================================
   YARDIMCILAR
   ===================================================================== */
const $ = s => document.querySelector(s);
const wait = ms => new Promise(r => setTimeout(r, ms));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.random() * a.length | 0];
function shade(hex, p) {
  const n = parseInt(hex.slice(1), 16), ch = [n >> 16, n >> 8 & 255, n & 255];
  return '#' + ch.map(v => Math.round(p < 0 ? v * (1 + p) : v + (255 - v) * p)).map(v => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('');
}
const cleanWord = t => t.toLowerCase().replace(/[^a-z']/g, '');
/** Harf aşamasında yazılacak kelime */
const spellOf = w => (w.spell || cleanWord(w.text.split(' ').pop())).toLowerCase();
/** Eksik harf: verilmemişse ortadaki, okunuşu düzenli bir ünsüz seçilir */
function missingOf(w, sp) {
  if (w.missing != null) return Math.min(w.missing, sp.length - 1);
  const ok = 'bdfgklmnprstvz'; let best = -1, bd = 99;
  [...sp].forEach((ch, i) => {
    if (!ok.includes(ch) || sp[i - 1] === ch || sp[i + 1] === ch) return;
    const d = Math.abs(i - (sp.length - 1) / 2);
    if (d < bd) { bd = d; best = i; }
  });
  return best >= 0 ? best : Math.floor(sp.length / 2);
}

/* =====================================================================
   NESNE ÇİZİMLERİ (inline SVG)
   ===================================================================== */
const lum = hex => { const n = parseInt(hex.slice(1), 16); return .3 * (n >> 16) + .59 * (n >> 8 & 255) + .11 * (n & 255); };
const ART = {
  pencil: c => `<g transform="rotate(-38 50 50)">
    <rect x="16" y="40" width="58" height="20" fill="${c}"/><rect x="16" y="40" width="58" height="6" fill="#fff" opacity=".3"/>
    <path d="M74 40L93 50L74 60Z" fill="#f3d2a2"/><path d="M87 46.8L93 50L87 53.2Z" fill="#333"/>
    <rect x="9" y="40" width="9" height="20" rx="3" fill="#ff9eb5"/><rect x="16" y="40" width="5" height="20" fill="#bdbdbd"/></g>`,
  book: c => `
    <rect x="25" y="17" width="58" height="71" rx="4" fill="#f5eedc" stroke="#d9cfb6"/>
    <rect x="19" y="13" width="58" height="71" rx="5" fill="${c}"/>
    <rect x="19" y="13" width="11" height="71" rx="4" fill="${shade(c, -.25)}"/>
    <rect x="38" y="28" width="30" height="11" rx="3" fill="#fff" opacity=".65"/>`,
  bag: c => `
    <path d="M37 27Q37 9 50 9Q63 9 63 27" stroke="${shade(c, -.35)}" stroke-width="5" fill="none"/>
    <rect x="21" y="23" width="58" height="66" rx="15" fill="${c}"/>
    <rect x="31" y="54" width="38" height="27" rx="8" fill="${shade(c, -.2)}"/>
    <rect x="43" y="59" width="14" height="4" rx="2" fill="#fff" opacity=".75"/>
    <rect x="27" y="30" width="7" height="22" rx="3.5" fill="#fff" opacity=".25"/>`,
  chair: c => { const d = shade(c, -.3); return `
    <rect x="25" y="10" width="20" height="44" rx="7" fill="${c}"/>
    <rect x="25" y="50" width="54" height="11" rx="5" fill="${c}"/>
    <rect x="28" y="54" width="7" height="38" rx="3" fill="${d}"/><rect x="69" y="58" width="7" height="34" rx="3" fill="${d}"/>`; },
  eraser: c => `<g transform="rotate(-14 50 55)">
    <rect x="16" y="38" width="68" height="30" rx="7" fill="${c}"/>
    <rect x="16" y="38" width="30" height="30" rx="7" fill="#5aaee8"/><rect x="38" y="38" width="8" height="30" fill="#5aaee8"/>
    <rect x="20" y="41" width="60" height="5" rx="2.5" fill="#fff" opacity=".35"/></g>`,
  desk: c => { const d = shade(c, -.3); return `
    <rect x="8" y="36" width="84" height="12" rx="4" fill="${c}"/>
    <rect x="14" y="48" width="8" height="42" rx="3" fill="${d}"/><rect x="78" y="48" width="8" height="42" rx="3" fill="${d}"/>
    <rect x="48" y="48" width="32" height="20" rx="3" fill="${shade(c, -.12)}"/><rect x="59" y="56" width="10" height="3" rx="1.5" fill="#fff" opacity=".7"/>
    <rect x="22" y="27" width="22" height="9" rx="2" fill="#5aaee8"/>`; },
  table: c => { const d = shade(c, -.3); return `
    <rect x="6" y="40" width="88" height="11" rx="5" fill="${c}"/>
    <rect x="15" y="50" width="8" height="40" rx="3" fill="${d}"/><rect x="77" y="50" width="8" height="40" rx="3" fill="${d}"/>
    <rect x="23" y="62" width="54" height="5" rx="2" fill="${d}"/>`; },
  ruler: c => { let t = ''; for (let i = 0; i <= 10; i++) t += `<line x1="${13 + i * 7.4}" y1="38" x2="${13 + i * 7.4}" y2="${i % 5 ? 46 : 52}"/>`;
    return `<g transform="rotate(-20 50 50)"><rect x="6" y="38" width="88" height="24" rx="3" fill="${c}"/>
      <g stroke="${shade(c, -.45)}" stroke-width="1.6">${t}</g></g>`; },
  board: c => `
    <rect x="20" y="70" width="6" height="22" fill="#8d5a2b"/><rect x="74" y="70" width="6" height="22" fill="#8d5a2b"/>
    <rect x="6" y="14" width="88" height="60" rx="4" fill="#a0683a"/>
    <rect x="11" y="19" width="78" height="50" rx="2" fill="${c}"/>
    <text x="50" y="52" text-anchor="middle" font-size="19" font-weight="600" fill="#fff" font-family="Fredoka,sans-serif">A B C</text>
    <rect x="62" y="69" width="16" height="4" rx="2" fill="#fff"/>`,
  door: c => `
    <rect x="24" y="6" width="52" height="88" rx="5" fill="${c}"/>
    <rect x="31" y="14" width="38" height="30" rx="3" fill="${shade(c, -.2)}"/><rect x="31" y="52" width="38" height="34" rx="3" fill="${shade(c, -.2)}"/>
    <circle cx="66" cy="50" r="4" fill="#ffd54f"/>`,
  ball: c => { const st = lum(c) > 200 ? '#90a4ae' : '#fff'; return `
    <circle cx="50" cy="54" r="35" fill="${c}" stroke="${lum(c) > 200 ? '#cfd8dc' : 'none'}" stroke-width="2"/>
    <path d="M15 54Q50 72 85 54" stroke="${st}" stroke-width="5" fill="none" opacity=".85"/>
    <path d="M50 19Q34 54 50 89" stroke="${st}" stroke-width="5" fill="none" opacity=".85"/>
    <ellipse cx="36" cy="38" rx="7" ry="5" fill="#fff" opacity=".45" transform="rotate(-30 36 38)"/>`; },
  sofa: c => { const d = shade(c, -.25); return `
    <rect x="13" y="30" width="74" height="34" rx="11" fill="${d}"/>
    <rect x="17" y="52" width="66" height="22" rx="7" fill="${c}"/>
    <rect x="5" y="44" width="18" height="34" rx="8" fill="${c}"/><rect x="77" y="44" width="18" height="34" rx="8" fill="${c}"/>
    <rect x="12" y="78" width="6" height="10" rx="2" fill="#6d4c41"/><rect x="82" y="78" width="6" height="10" rx="2" fill="#6d4c41"/>
    <line x1="50" y1="54" x2="50" y2="72" stroke="${d}" stroke-width="2"/>`; },
  lamp: c => `
    <ellipse cx="50" cy="56" rx="22" ry="10" fill="#fff59d" opacity=".55"/>
    <rect x="47" y="48" width="6" height="38" fill="#8d6e63"/><ellipse cx="50" cy="88" rx="19" ry="5" fill="#6d4c41"/>
    <path d="M34 14L66 14L80 50L20 50Z" fill="${c}"/><path d="M34 14L66 14L68 20L32 20Z" fill="#fff" opacity=".3"/>`,
  bowl: () => `
    <ellipse cx="50" cy="58" rx="40" ry="35" fill="#bfe9ff" opacity=".55" stroke="#7fc6ea" stroke-width="3"/>
    <path d="M14 46Q50 54 86 46" stroke="#7fc6ea" stroke-width="2" fill="none" opacity=".8"/>
    <ellipse cx="50" cy="25" rx="22" ry="5" fill="none" stroke="#7fc6ea" stroke-width="3"/>
    <ellipse cx="30" cy="56" rx="4" ry="10" fill="#fff" opacity=".6"/>
    <path d="M40 92Q50 86 60 92" stroke="#4caf50" stroke-width="3" fill="none"/>`,
  bus: c => { const d = shade(c, -.3); return `
    <rect x="6" y="20" width="88" height="56" rx="11" fill="${c}"/>
    <rect x="13" y="28" width="15" height="17" rx="3" fill="#d6f1ff"/><rect x="32" y="28" width="15" height="17" rx="3" fill="#d6f1ff"/>
    <rect x="51" y="28" width="15" height="17" rx="3" fill="#d6f1ff"/><rect x="72" y="28" width="15" height="30" rx="3" fill="#d6f1ff"/>
    <rect x="6" y="54" width="62" height="5" fill="${d}"/>
    <circle cx="25" cy="77" r="9.5" fill="#333"/><circle cx="25" cy="77" r="4" fill="#c9c9c9"/>
    <circle cx="73" cy="77" r="9.5" fill="#333"/><circle cx="73" cy="77" r="4" fill="#c9c9c9"/>
    <circle cx="90" cy="66" r="3" fill="#ffe082"/>`; },
  apple: c => `
    <path d="M50 30C30 17 9 30 14 56C18 82 38 95 50 86C62 95 82 82 86 56C91 30 70 17 50 30Z" fill="${c}"/>
    <path d="M50 31Q51 17 58 9" stroke="#7a4b2a" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M55 22Q70 7 82 17Q67 31 55 22Z" fill="#4caf50"/>
    <ellipse cx="30" cy="48" rx="6" ry="12" fill="#fff" opacity=".45" transform="rotate(20 30 48)"/>`,
  car: c => `
    <path d="M8 62Q8 50 20 48L31 46L41 30Q45 25 52 25L70 25Q77 25 81 32L89 46Q96 48 96 58L96 66Q96 71 91 71L13 71Q8 71 8 66Z" fill="${c}"/>
    <path d="M47 31L45 46L61 46L61 31Z" fill="#d6f1ff"/><path d="M65 31L65 46L84 46L77 33Q75 31 72 31Z" fill="#d6f1ff"/>
    <rect x="44" y="52" width="9" height="3" rx="1.5" fill="${shade(c,-.3)}"/>
    <circle cx="29" cy="71" r="11" fill="#333"/><circle cx="29" cy="71" r="4.5" fill="#c9c9c9"/>
    <circle cx="76" cy="71" r="11" fill="#333"/><circle cx="76" cy="71" r="4.5" fill="#c9c9c9"/>
    <circle cx="92" cy="56" r="3" fill="#ffe082"/>
    <path d="M18 52Q26 49 34 50" stroke="#fff" stroke-width="3" opacity=".5" fill="none" stroke-linecap="round"/>`,
  sun: c => {
    let rays = '';
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; rays += `<line x1="${50 + Math.cos(a) * 34}" y1="${50 + Math.sin(a) * 34}" x2="${50 + Math.cos(a) * 46}" y2="${50 + Math.sin(a) * 46}"/>`; }
    return `<g stroke="${c}" stroke-width="6" stroke-linecap="round">${rays}</g>
      <circle cx="50" cy="50" r="28" fill="${c}"/>
      <circle cx="41" cy="46" r="3.3" fill="#6b4316"/><circle cx="59" cy="46" r="3.3" fill="#6b4316"/>
      <path d="M40 56Q50 66 60 56" stroke="#6b4316" stroke-width="3" fill="none" stroke-linecap="round"/>
      <circle cx="35" cy="55" r="4" fill="#ff8a65" opacity=".6"/><circle cx="65" cy="55" r="4" fill="#ff8a65" opacity=".6"/>`;
  },
  frog: c => { const d = shade(c, -.32), l = shade(c, .5); return `
    <ellipse cx="22" cy="87" rx="13" ry="6" fill="${d}"/><ellipse cx="78" cy="87" rx="13" ry="6" fill="${d}"/>
    <ellipse cx="50" cy="64" rx="38" ry="26" fill="${c}"/>
    <circle cx="31" cy="38" r="14" fill="${c}"/><circle cx="69" cy="38" r="14" fill="${c}"/>
    <circle cx="31" cy="37" r="9" fill="#fff"/><circle cx="69" cy="37" r="9" fill="#fff"/>
    <circle cx="33" cy="38" r="5" fill="#1d1d1d"/><circle cx="67" cy="38" r="5" fill="#1d1d1d"/>
    <circle cx="35" cy="36" r="1.8" fill="#fff"/><circle cx="69" cy="36" r="1.8" fill="#fff"/>
    <ellipse cx="50" cy="73" rx="22" ry="13" fill="${l}"/>
    <path d="M34 57Q50 69 66 57" stroke="${d}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <circle cx="23" cy="59" r="4.5" fill="#ff8fa3" opacity=".6"/><circle cx="77" cy="59" r="4.5" fill="#ff8fa3" opacity=".6"/>`; },
  dog: c => { const d = shade(c, -.3), l = shade(c, .6); return `
    <path d="M74 70Q92 62 87 46" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round"/>
    <ellipse cx="50" cy="74" rx="28" ry="19" fill="${c}"/>
    <rect x="29" y="80" width="13" height="17" rx="6.5" fill="${d}"/><rect x="58" y="80" width="13" height="17" rx="6.5" fill="${d}"/>
    <ellipse cx="50" cy="79" rx="14" ry="10" fill="${l}"/>
    <circle cx="50" cy="38" r="23" fill="${c}"/>
    <ellipse cx="26" cy="39" rx="9" ry="17" fill="${d}" transform="rotate(18 26 39)"/>
    <ellipse cx="74" cy="39" rx="9" ry="17" fill="${d}" transform="rotate(-18 74 39)"/>
    <ellipse cx="50" cy="49" rx="12.5" ry="9" fill="${l}"/>
    <ellipse cx="50" cy="44" rx="5.2" ry="3.7" fill="#2a1d14"/>
    <path d="M45 51Q50 55 55 51" stroke="#2a1d14" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M48 53Q50 61 52 53Z" fill="#ff7a8a"/>
    <circle cx="42" cy="34" r="3.5" fill="#2a1d14"/><circle cx="58" cy="34" r="3.5" fill="#2a1d14"/>
    <circle cx="43.2" cy="32.8" r="1.2" fill="#fff"/><circle cx="59.2" cy="32.8" r="1.2" fill="#fff"/>`; },
};
function graphemes(t) {
  try { return [...new Intl.Segmenter().segment(t)].length; } catch (_) { return Math.max(1, Math.round([...t].length / 1.5)); }
}
/** Tek bir çizim: yerleşik SVG ya da emoji */
// Dersin her aşamasında aynı görsel kullanılır. Mekânları tek nesneyle temsil etme.
function lessonScenes(){
  const R=(x,y,w,h,c,r=2)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
  const C=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const P=(d,c='none',s='none',w=2)=>`<path d="${d}" fill="${c}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const E=(x,y,n,t)=>`<text x="${x}" y="${y}" font-size="${n}" text-anchor="middle" font-family="Apple Color Emoji,Segoe UI Emoji,Noto Color Emoji,sans-serif">${t}</text>`;
  const rows=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const navy='#37547b',white='#fffdf4',red='#ef475a',blue='#2597e5',green='#20aa78',gold='#ffbc35',wood='#aa562f';
  const floor=R(2,9,96,83,'#ffd58c',12)+R(2,8,96,57,'#9be1f6',10)+R(2,50,96,15,'#9be1f6',0)+R(2,62,96,4,white);
  const windowAt=x=>R(x,15,27,24,white,3)+R(x+3,18,21,18,'#45b5ec')+P('M'+(x+13)+' 18v18m-10-9h20','none',white);
  const shelf=(x,y)=>R(x,y,35,55,wood,3)+rows(3,j=>R(x+3,y+4+j*17,29,14,'#673e35')+rows(5,k=>{
    const h=10+(k+j)%4;return R(x+4+k*5.5,y+18+j*17-h,4.7,h,[red,gold,blue,green,'#ad78ed'][(j+k)%5],.7)+R(x+4+k*5.5,y+15+j*17,4.7,1.4,white,0);
  }));
  const table=(x,y,w)=>R(x+4,y+3,5,16,wood)+R(x+w-9,y+3,5,16,wood)+R(x,y,w,7,'#db7841')+R(x,y,w,4,gold);
  const chair=(x,y,c)=>R(x,y,17,17,c,4)+R(x,y+13,18,5,navy)+R(x+2,y+16,3,10,navy)+R(x+13,y+16,3,10,navy);
  const sky=R(2,7,96,85,'#91e0ff',14)+C(78,22,10,'#ffe258')+R(2,51,96,41,'#78ce4e',11)+R(2,59,96,6,'#4aba53');
  const tree=(x,y)=>R(x-3,y,6,25,wood)+C(x,y,14,'#16895d')+C(x-6,y-3,10,'#37b653')+C(x+4,y-6,10,'#62d452');
  const bench=R(34,52,35,14,wood)+R(31,65,41,6,'#ffad45')+R(36,71,4,9,wood)+R(63,71,4,9,wood);
  const garden=sky+tree(20,37)+rows(7,i=>R(37+i*8,39,5,25,white))+R(35,46,63,4,white)+R(35,55,63,4,white)+P('M52 60L63 60L77 92H37Z','#ffe1a0')+rows(6,i=>{
    const x=[12,24,37,73,87,18][i],y=[66,73,63,64,73,55][i];
    return R(x-1,y,3,13,'#167049')+C(x,y,6,[red,'#a64ae6',white][i%3])+C(x,y,2.4,gold);
  });
  const park=sky+tree(18,39)+tree(81,44)+bench+P('M5 85 Q48 76 94 86','none','#ffe19b',7);
  const gym=floor+R(2,49,96,15,blue)+rows(3,i=>R(9+i*33,14,16,19,white)+R(11+i*33,16,12,15,'#65c7ff'))+
    P('M9 87L24 65H76L91 87Z M50 65V87','none',white,2)+
    '<ellipse cx="50" cy="76" rx="12" ry="5" fill="none" stroke="white" stroke-width="2"/>'+
    R(30,19,40,25,navy)+R(33,22,34,19,white)+R(42,30,16,11,red)+R(44,32,12,7,white)+
    P('M39 42L43 55H57L61 42M45 42L50 55L55 42','none',white,2.5)+R(36,39,28,5,'#fb5124')+E(78,89,23,'🏀');
  const kitchen=floor+windowAt(36)+R(6,12,23,61,white,4)+R(7,32,21,2,navy)+R(22,38,3,10,navy)+R(67,12,27,23,wood)+R(69,14,11,18,'#ffac47')+R(82,14,10,18,'#ffac47')+
    R(30,47,64,28,green)+R(29,44,66,6,white)+R(59,50,31,25,navy)+R(62,57,25,14,'#7397ab')+C(66,53,1.6,red)+C(73,53,1.6,gold)+E(73,46,23,'🍲')+R(36,50,2,25,white)+E(32,90,24,'🥣');
  const scenes={
    Library:floor+shelf(6,13)+shelf(59,13)+R(43,14,14,42,white)+C(50,24,6,blue)+P('M50 20v4l3 1','none',white,1.4)+chair(14,57,green)+chair(69,57,green)+table(24,67,52)+E(50,70,29,'📖'),
    Canteen:floor+R(9,16,82,44,'#476080')+R(14,22,72,32,'#ffebba')+E(28,47,21,'🥪')+E(50,46,20,'🍎')+E(72,47,21,'🥛')+rows(8,i=>R(6+i*11,13,11,16,i%2?white:red,3))+R(7,49,86,17,green)+R(5,48,90,5,white)+chair(8,64,red)+chair(74,64,red)+table(25,71,49)+E(50,73,20,'🍽️'),
    Playground:sky+P('M8 77L20 32H46L52 76M20 32L32 77','none',navy,4)+P('M25 34V59M40 34V59','none',wood)+R(22,58,21,6,red)+R(53,31,6,49,blue)+R(73,31,6,49,blue)+P('M46 32L65 15L86 32Z',red)+R(50,46,31,6,gold)+P('M66 51C65 65 52 82 34 82','none','#df5423',11)+P('M66 49C65 63 52 80 34 80','none','#ffbc26',7)+rows(4,i=>R(76,52+7*i,13,3,blue))+R(88,48,3,33,blue),
    Garden:garden,'Sports Hall':gym,
    'My Room':floor+windowAt(52)+shelf(7,14)+table(44,57,49)+E(60,57,22,'📖')+E(81,54,20,'💡')+chair(56,59,red)+E(21,87,25,'🧸'),
    'The Kitchen':kitchen,
    'My Bedroom':floor+windowAt(59)+R(9,30,59,41,wood,5)+R(11,40,55,28,white,6)+R(14,42,23,10,'#ffe8ad',4)+R(40,42,23,10,'#ffe8ad',4)+R(8,53,61,28,'#635add',6)+R(8,52,61,9,'#b3a8ff',4)+R(73,58,21,21,wood)+E(83,59,24,'💡')+C(36,70,5,gold),
    'The Bathroom':floor+rows(5,i=>P('M'+(11+i*19)+' 10V61','none',white,1))+rows(3,i=>R(3,20+i*15,94,1,white))+
      P('M17 60V26Q17 12 33 23','none',navy,4)+P('M25 29Q34 14 43 29Z',navy)+P('M29 33l-3 9M35 33v10M41 33l3 9','none',blue,3)+C(76,30,15,white)+C(76,30,12,'#6cc4df')+R(14,55,72,26,white,12)+R(9,52,82,8,'#d8f9ff',4)+C(47,49,6,white)+C(57,51,8,white)+E(34,54,17,'🦆'),
    'Living Room':floor+R(26,13,48,26,navy)+R(30,16,40,19,'#5173ad')+R(47,38,6,8,navy)+R(16,44,68,31,red,8)+R(12,58,76,16,'#fc7a62',6)+R(8,53,12,20,red,5)+R(80,53,12,20,red,5)+R(24,48,13,13,gold,4)+R(64,48,13,13,gold,4)+table(31,71,38),
    'Big Park':park,"Let's go to the park!":park+E(35,83,48,'🏃')+P('M53 38h22m-9-8 9 8-9 8','none',red,5),
    'The Zoo':sky+R(8,24,8,58,wood)+R(84,24,8,58,wood)+R(5,10,90,23,wood,7)+'<text x="50" y="28" font-family="sans-serif" font-size="20" font-weight="900" text-anchor="middle" fill="#fff4bc">ZOO</text>'+E(31,73,34,'🦁')+E(66,71,39,'🦒')+rows(9,i=>R(6+i*10,66,5,21,'#edb366'))+R(5,71,90,5,wood),
    'Red Bike':C(23,65,18,navy)+C(23,65,14,white)+C(78,65,18,navy)+C(78,65,14,white)+P('M23 65L39 38H69L47 65ZM47 65L36 30M78 65L65 23H76','none','#ec273a',5)+P('M29 29h14M72 23h7','none',navy,5)+C(47,65,5,'#b71431'),
    'Yellow Kite':P('M51 58Q72 69 48 78T63 94','none',navy)+P('M50 5L82 30L50 66L18 30Z','#ffe333','#e6940a',3)+P('M50 6V66M19 30H81','none','#ee9c0c')+P('M44 71l17 9v-9l-17 9Z',red),
    'Blue Bird':P('M31 53L4 43L21 68Z','#1272d0')+C(49,56,30,blue)+C(67,35,22,'#3aaeff')+P('M86 32L99 39L85 44Z',gold)+C(74,30,5,navy)+C(75,28,2,white)+P('M17 54Q68 30 55 66Q34 79 17 54Z','#1663cf')+P('M44 85v6M60 85v6','none',gold,4),
    'Cold Water':P('M23 16H77L70 87H30Z','#dbfbff','#3795bf',4)+P('M29 34Q47 44 72 33L66 82H34Z','#4bc8ff')+E(50,54,36,'🧊'),
    'Sit down.':chair(31,50,blue)+P('M42 42V63H63V83H73','none',navy,9)+R(32,37,20,25,red,7)+C(42,26,12,'#ffc28f')+P('M71 15v28m-9-9 9 9 9-9','none',green,6),
    'Stand up.':E(38,85,77,'🧍')+P('M76 64V24m-9 9 9-9 9 9','none',green,6)
  };
  const duo=(a,b)=>E(35,72,51,a)+E(73,59,37,b);
  for(const [text,a,b] of [
    ['Hi!','😃','👋'],['Bye bye!','🚶','👋'],['Good morning!','🌅','🙋'],['Good Student','🧒','⭐'],
    ['What is your name?','🪪','❓'],['My name is Panda.','🐼','🪪'],['How are you?','🤔','❓'],
    ['I am fine.','😊','👍'],
    ['I am seven.','🧒','7️⃣'],['I am eight.','🧒','8️⃣'],
    ['Look, rain!','🌧️','👀'],['Sweet Grapes','🍇','😋'],
    ['Listen!','👂','🎵']
  ]) scenes[text]=duo(a,b);
  scenes['Big Ears']=E(25,67,44,'👂')+'<g transform="translate(100 0) scale(-1 1)">'+E(25,67,44,'👂')+'</g>';
  scenes['My Shoes']=E(34,53,49,'👟')+E(62,79,49,'👟');
  scenes['Dad is tall.']=E(34,87,78,'🧍‍♂️')+E(76,87,37,'🧍')+P('M68 12h20M78 12v31m-6-6 6 6 6-6','none',blue,3);
  for(const [part,picture] of Object.entries({head:'🧒',nose:'👃',ear:'👂',eye:'👁️',mouth:'👄',hand:'✋'})){
    scenes['Touch your '+part+'.']=E(43,67,65,picture)+E(73,90,43,'👈')+C(54,67,4,red);
  }
  scenes['Touch your head.']=E(45,86,64,'🧒')+E(66,36,36,'👇')+C(60,35,3,red);
  scenes['The cat is on the bed.']=R(5,29,9,59,wood)+R(85,56,9,32,wood)+R(10,59,78,19,wood)+R(12,53,74,16,'#65cbff',5)+R(14,48,24,9,white,4)+E(56,56,50,'🐈');
  scenes['The ball is on the table.']=R(14,59,10,33,wood)+R(76,59,10,33,wood)+R(5,55,90,13,'#9b5934',4)+R(5,54,90,7,'#eba159',3)+C(50,32,22,red)+P('M29 25Q46 39 70 26M55 11Q40 23 56 53','none',white,3);
  scenes['The book is in the bag.']=R(12,25,76,63,'#1c68ba',14)+R(18,29,64,40,'#103563',10)+R(31,7,40,55,'#dd5921',4)+R(32,6,40,52,gold,4)+R(37,8,33,5,white)+R(38,17,4,31,'#df771a')+R(45,21,21,9,white)+R(12,44,76,47,'#229ef4',10)+R(24,56,52,25,'#1452a8',7)+R(32,61,36,3,white);
  scenes['The fish is in the bowl.']=P('M28 20Q-10 53 26 88H74Q110 53 72 20Z','#cef0ff','#4fa4cd',4)+P('M18 42Q49 34 82 42Q93 63 72 84H28Q7 65 18 42','#66cffa')+R(21,14,58,9,'#439ecd',4)+C(27,44,3,white)+C(32,32,4,white)+E(50,74,39,'🐠');
  scenes['The bird is on the tree.']=R(39,43,12,49,wood)+P('M45 71L22 53M48 62L79 44','none',wood,8)+C(26,43,23,green)+C(47,30,25,'#37b959')+C(60,53,17,'#8dd53b')+P('M46 64Q72 52 92 54','none',wood,5)+E(76,55,35,'🐦');
  scenes['Little Fish']=E(50,66,45,'🐟');
  scenes['Little Robot']=E(50,72,51,'🤖');
  scenes['Big Watermelon']=C(48,46,39,'#098d52')+P('M29 14Q5 46 31 79M45 10Q30 48 46 82M59 11Q79 46 61 82','none','#87ce59',6)+E(70,88,46,'🍉');
  scenes['My Shirt']=P('M34 10L12 18L3 44L21 52L27 39V91H73V39L79 52L97 44L88 18L66 10Z','#5ac3ff',navy,3)+P('M34 10L50 23L66 10L71 23L60 34L50 23L40 34L29 23Z',white,navy,2)+P('M50 24V89','none',navy)+rows(4,i=>C(55,39+i*13,2,white));
  scenes['My Puzzle']=R(10,10,80,80,'#faaf37',7)+R(10,10,40,40,blue,4)+R(50,50,40,40,green,4)+R(10,50,40,40,red,4)+C(50,29,8,blue)+C(30,50,8,red)+C(50,72,8,green)+C(70,50,8,gold);
  scenes.Tablet=R(6,14,88,72,navy,8)+R(11,19,78,58,'#68d6ff',4)+C(50,81,3,white)+rows(8,i=>R(16+18*(i%4),25+20*Math.floor(i/4),13,13,[red,green,gold,blue,white,'#ad66ec',red,green][i],3))+R(25,67,50,4,white);
  scenes.Fish=C(50,50,45,'#94d2ed')+C(50,50,40,white)+C(50,50,34,'#d7eafa')+P('M13 51Q38 19 69 47L82 37V65L69 56Q38 81 13 51Z','#cc7439',wood)+C(25,49,2,navy)+P('M39 41L34 56M50 42L45 58M60 45L56 58','none','#ffe7ab',3)+E(63,37,21,'🍋');
  scenes['Short Tree']=R(44,63,12,26,wood)+C(50,55,26,'#30af5b')+C(34,58,17,'#4dc568')+C(63,56,17,'#67cd4b');
  scenes['Tall Tree']=R(46,36,9,55,wood)+C(50,29,24,'#30af5b')+C(34,36,17,'#4dc568')+C(63,34,17,'#67cd4b');
  scenes['One Bag']=E(43,77,61,'🎒')+C(77,22,16,blue)+P('M71 20l7-6v16','none',white,4);
  scenes['Look!']=E(41,60,57,'👀')+E(76,72,21,'⭐')+P('M42 64L60 69','none',blue,3);
  const family=E(28,47,42,'👩')+E(70,47,42,'👨')+E(32,84,35,'👧')+E(66,84,35,'👦');
  scenes['My Family']=family;
  scenes['I love my family.']=family;
  scenes['This is my mom.']=E(33,68,54,'👩')+E(75,77,34,'🧒')+E(31,27,24,'👇');
  scenes['This is my dad.']=E(33,68,54,'👨')+E(75,77,34,'🧒')+E(31,27,24,'👇');
  scenes['My Brother']=E(33,72,52,'👦')+E(76,78,34,'👧')+E(33,30,26,'👇');
  scenes['My Sister']=E(33,72,52,'👧')+E(76,78,34,'👦')+E(33,30,26,'👇');
  scenes['My Baby Brother']=E(33,72,51,'👶')+E(76,78,34,'👧')+E(33,30,26,'👇');
  scenes['My Blond Sister']=E(33,72,51,'👱‍♀️')+E(76,78,34,'👦')+E(33,30,26,'👇');
  scenes['She is my mother.']=E(43,77,62,'👩')+E(74,35,34,'🌷');
  scenes['My Mom']=E(48,77,61,'👩');
  scenes['My Dad']=E(48,77,61,'👨');
  scenes['I am hungry.']=E(36,67,52,'😋')+E(75,79,36,'🍽️');
  scenes['I am tired.']=E(44,75,58,'😩')+E(79,44,25,'🪫');
  scenes['Toy Train']=E(35,63,42,'🚂')+E(75,63,38,'🚃')+P('M8 71H92M16 78H85','none',wood,4);
  scenes['Big Dog']=E(50,84,78,'🐕');
  return scenes;
}
const SCENES=lessonScenes();

function innerArt(a) {
  if (SCENES[a.text]) return `<svg viewBox="0 0 100 100" aria-hidden="true">${SCENES[a.text]}</svg>`;
  if (/^day[0-6]$/.test(a.art)) {
    const i = +a.art[3];
    return '<span class="dayTile">'+['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'][i]+'<em>'+Array.from({length:7},(_,k)=>'<i class="'+(i===k?'today':'')+'"></i>').join('')+'</em></span>';
  }
  if (/^\d{2}( |$)/.test(a.art)) {
    const [n,month] = a.art.split(' ');
    return '<span class="dayTile">'+n+(month?'<small>'+month+'</small>':'')+'</span>';
  }
  if (ART[a.art]) return `<svg viewBox="0 0 100 100" aria-hidden="true">${ART[a.art](a.color || '#999')}</svg>`;
  const e = a.art || '❓', n = graphemes(e);
  return `<span class="emoji" style="font-size:${Math.round(78 / n)}cqmin">${e}</span>`;
}
function artBody(w) {
  if (SCENES[w.text]) return innerArt(w);
  if (w.scene) {
    const sc = w.scene;
    return `<div class="scene ${sc.type} ${sc.at || ''}"><div class="sc-base">${innerArt(sc.base)}</div><div class="sc-item">${innerArt(sc.item)}</div></div>`;
  }
  if (w.count > 1) {
    const one = `<div class="ci">${innerArt(w)}</div>`;
    return `<div class="count" style="--cols:${Math.ceil(Math.sqrt(w.count))}">${one.repeat(w.count)}</div>`;
  }
  if (w.size) return `<div class="sz ${w.size}">${innerArt(w)}</div>`;
  return innerArt(w);
}
function artHTML(w, sil = false) {
  const visual=studioArt(w);
  return `<div class="art illustrated${sil ? ' sil' : ''}">${visual || artBody(w)}</div>`;
}
/** Siluet karşılaştırması için şekil anahtarı */
const shapeKey = w => SCENES[w.text] ? w.text : w.scene ? `scene:${w.scene.base.art}:${w.scene.item.art}` : `${w.art}:${w.count || 1}`;

/* =====================================================================
   PANDA — video desteği yoksa aynı kliplerden üretilen WebP pozları
   ===================================================================== */
const Panda = {
  set(node, pose) {
    if (!node) return;
    node.dataset.pose = pose;
    if (!Access.p.motion && PV.ok && node.closest('.screen.on')) { PV.attach(node, pose); return; }
    node.classList.remove('vid');
    const key=Access.p.motion?"idle":PV.talking && pose!=='listen'?'speak':pose;
    const src=PANDA_IMAGES[key] || PANDA_IMAGES.idle;
    let img=node.querySelector('img');
    if(!img){
      img=new Image();img.alt='PandaLingo';img.draggable=false;
      img.onerror=()=>{img.onerror=null;img.src=PANDA_IMAGES.idle;};
      node.replaceChildren(img);
    }
    if(img.getAttribute('src')!==src)img.src=src;
    // animasyonu yeniden başlat
    [...node.children].forEach(c => { c.style.animation = 'none'; void c.offsetWidth; c.style.animation = ''; });
  },
};

/* =====================================================================
   PANDA VİDEOLARI — yeşili önceden silinmiş klipler (tools/make-video.py):
   üst yarı renk, alt yarı saydamlık; WebGL birleştirir. Yüklenemezse PNG pozlar kalır.
   ===================================================================== */
const PV = {
  ok: false, meta: null, urls: {}, node: null, base: 'idle', want: null,
  vids: [], cur: null, nxt: null, mix: 1, mixStart: 0, talkOff: null, raf: 0,
  init() {
    const v = document.createElement('video');
    if (!window.WebGLRenderingContext || !v.canPlayType('video/mp4')) return;
    this.ready = (async () => {
      try {
        const r = await fetch('vid/pl-meta.json'); if (!r.ok) return;
        this.meta = await r.json();
        // Show the first clip without waiting for the full pack.
        const first=document.querySelector('#start.on')?'hello':'idle';
        await this.loadClip(first);
        if (!this.setupGL()) return;
        this.ok = true;
        const n = document.querySelector('.screen.on .panda'); if (n) Panda.set(n, n.dataset.pose || 'idle');
        for(const k of ['talk','idle','listen']){
          if (Access.p.motion || navigator.connection?.saveData || document.hidden || !this.ok) break;
          await this.loadClip(k).catch(()=>{});
          if(k==='talk')PV.startSpeech?.();
        }
      } catch (e) { this.ok = false; }
    })();
  },
  pending: new Map(),
  async loadClip(name){
    if(this.urls[name]) return this.urls[name];
    if(this.pending.has(name)) return this.pending.get(name);
    const task=(async()=>{
      const q=await fetch(this.meta.clips[name].src);
      if(!q.ok) throw new Error(name);
      return this.urls[name]=URL.createObjectURL(await q.blob());
    })();
    this.pending.set(name,task);
    try{return await task;}finally{this.pending.delete(name);}
  },
  setupGL() {
    const c = this.canvas = document.createElement('canvas');
    c.width = this.meta.w; c.height = this.meta.h;
    const gl = this.gl = c.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) return false;
    const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); return o; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 uv;void main(){uv=vec2((p.x+1.)*.5,(1.-p.y)*.5);gl_Position=vec4(p,0.,1.);}'));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `precision mediump float;varying vec2 uv;uniform sampler2D t0,t1;uniform float m;
      vec4 px(sampler2D t){
        // Feet in the 640px matte end at rows 592–596. Put them at 97% height.
        float y=max(0.,uv.y-.042);
        vec3 c=texture2D(t,vec2(uv.x,y*.5)).rgb;
        float a=texture2D(t,vec2(uv.x,.5+y*.5)).r;
        a=clamp((a-.03)/.94,0.,1.);return vec4(c*a,a);}
      void main(){
        vec4 panda=mix(px(t0),px(t1),m);
        vec2 d=vec2(abs(uv.x-.5),uv.y-.966);
        float soft=1.-smoothstep(.0,1.,length(d/vec2(.335,.032)));
        float foot=1.-smoothstep(.35,1.,length((d-vec2(.115,.001))/vec2(.112,.014)));
        float shade=(.28*soft+.36*foot)*(1.-panda.a);
        gl_FragColor=panda+vec4(vec3(.07,.16,.12)*shade,shade);
      }`));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return false;
    gl.useProgram(pr);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    this.tex = [0, 1].map(i => {
      const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t);
      [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));
      [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR));
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
      return t;
    });
    gl.uniform1i(gl.getUniformLocation(pr, 't0'), 0); gl.uniform1i(gl.getUniformLocation(pr, 't1'), 1);
    this.uMix = gl.getUniformLocation(pr, 'm');
    this.vids = [0, 1].map(() => {
      const v = document.createElement('video');
      v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('muted', ''); v.preload = 'auto';
      return v;
    });
    return true;
  },
  /** poz → klip: bitiş ekranında kutlama, girişte el sallama */
  clipFor(node, pose) {
    if (node.id === 'donePanda') return pose==='encourage'?'encourage':'celebrate';
    if (node.id === 'startPanda') return this.talking ? 'idle' : 'hello';
    return ['happy','thinking','encourage','listen','celebrate','dance','hello'].includes(pose)?pose:'idle';
  },
  attach(node, pose) {
    this.lastSig = null;
    if (this.node !== node || this.canvas.parentNode !== node) {
      node.querySelectorAll(':scope > img, :scope > svg').forEach(e => e.remove());
      node.prepend(this.canvas); this.node = node;
    }
    node.classList.add('vid');
    this.base = this.clipFor(node, pose);
    this.update();
    this.loop();
  },
  /** konuşma: ses çalarken 'talk' klibi (dinleme dışında tüm pozlarda) */
  talk(on,rate=1) {
    const face=document.querySelector('#talk .talkPanda');
    if(face && !Access.p.motion && (on || face.getAttribute('src')===PANDA_IMAGES.speak))
      face.src=PANDA_IMAGES[on?'speak':'idle'];
    if(on){
      this.talkRate=rate;
      for(const item of [this.cur,this.nxt]) if(item?.name==='talk')item.v.playbackRate=rate;
    }
    clearTimeout(this.talkOff);
    if (on) { this.talking = true; this.update(); }
    else this.talkOff = setTimeout(() => { this.talking = false; this.update(); }, 85); // kelime araları titremesin
  },
  update() {
    if(Access.p.motion || document.hidden) return;
    if (!this.ok) {
      const visible=document.querySelector('.screen.on .panda');
      if(visible) Panda.set(visible,visible.dataset.pose || 'idle');
      return;
    }
    if (!this.node || !this.node.closest('.screen.on')) return;
    const name = this.talking && this.base !== 'listen' ? 'talk' : this.base;
    if (name === this.want) return;
    if(!this.urls[name]){
      this.loadClip(name).then(()=>this.update()).catch(()=>{
        if(name==='talk'){this.talking=false;this.update();return;}
        if(this.base===name && name!=='idle'){this.base='idle';this.update();}
      });
      return;
    }
    this.want = name;
    if (this.nxt) { this.cur.v.pause(); this.cur = this.nxt; this.nxt = null; }
    const free = this.vids.find(v => v !== (this.cur && this.cur.v) && v !== (this.nxt && this.nxt.v)) || this.vids[1];
    const v = free, entry = { name, v };
    const ticket = this.ticket = Symbol(name);
    v.loop = !!this.meta.clips[name].loop;
    v.src = this.urls[name]; v.currentTime = 0;
    v.playbackRate=name==='talk' ? this.talkRate||1 : 1;
    const fail = () => {
      if (ticket !== this.ticket || this.want !== name || !this.ok || !this.node) return;
      this.ok = false;
      this.pause();
      Panda.set(this.node, this.node.dataset.pose || 'idle');
    };
    v.onended=()=>{
      if(this.ticket!==ticket || v.loop || !this.node?.closest('.screen.on'))return;
      this.base=({celebrate:'dance',dance:'bye'})[name] || 'idle';
      this.update();
    };
    v.onerror = fail;
    const go = () => {
      if (!this.ok || this.want !== name || this.ticket !== ticket || document.hidden || Access.p.motion) { v.pause(); return; }
      if (!this.cur) { this.cur = entry; this.mix = 1; return; }
      this.nxt = entry; this.mixStart = performance.now();
    };
    v.onplaying = () => { v.onplaying = null; go(); };
    v.play().catch(e => { if (e.name !== 'AbortError') fail(); });
  },
  loop() {
    if (this.raf) return;
    const step = now => {
      this.raf = 0;
      if (Access.p.motion || !this.ok || !this.node || !this.node.closest('.screen.on') || document.hidden) return;
      this.draw(now);
      this.raf = requestAnimationFrame(step);
    };
    this.raf = requestAnimationFrame(step);
  },
  draw(now) {
    const gl = this.gl; if (!this.cur) return;
    let m = 0;
    if (this.nxt) {
      m = Math.min(1, Math.max(0,now - this.mixStart) / (this.nxt.name==='talk' ? 55 : 130));
      if (m >= 1) { this.cur.v.pause(); this.cur = this.nxt; this.nxt = null; m = 0; }
    }
    // Video 24 kare/sn; iPad ekranı 120 Hz olabilir. Yalnızca yeni kare geldiğinde yükle ve çiz (donmayı önler).
    const sig = this.cur.name + '|' + Math.floor(this.cur.v.currentTime * 24) + '|' + (this.nxt ? this.nxt.v.currentTime + '|' + m.toFixed(2) : '');
    if (sig === this.lastSig) return;
    this.lastSig = sig;
    const up = (i, v) => { if (v.readyState >= 2) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, this.tex[i]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, v); } };
    up(0, this.cur.v);
    if (this.nxt) up(1, this.nxt.v);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(this.uMix, m);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  },
  pause() {
    cancelAnimationFrame(this.raf);this.raf=0;
    this.vids.forEach(v=>v.pause());
  },
  resume() {
    if(Access.p.motion || !this.ok || !this.node?.closest('.screen.on'))return;
    if(!this.cur || (this.want!==this.cur.name && !this.nxt))this.want=null;
    this.update();
    for(const item of [this.cur,this.nxt]) if(item) item.v.play().catch(()=>{});
    this.loop();
  },
};
const gamePanda = () => $('#gamePanda');
const setPose = p => Panda.set(gamePanda(), p);

/* =====================================================================
   EFEKTLER — TTS ve konuşma kayıtlarından bağımsız Web Audio kanalı
   ===================================================================== */
const Sfx = {
  ctx:null, bus:null, voices:new Set(), lastPop:-1, step:0,
  muted(){ return !!Store.get().sfxOff; },
  init(){
    const C=window.AudioContext || window.webkitAudioContext;
    if(!C) return;
    if(!this.ctx){
      const c=this.ctx=new C();
      this.bus=c.createGain(); this.bus.gain.value=.54*Access.p.effects/100;
      const limiter=c.createDynamicsCompressor();
      limiter.threshold.value=-15; limiter.ratio.value=5;
      this.bus.connect(limiter); limiter.connect(c.destination);
    }
    if(this.ctx.state!=='running') this.ctx.resume().catch(()=>{});
  },
  stop(){
    for(const v of this.voices) { try{v.stop()}catch(_){} }
    this.voices.clear();
  },
  note(hz,end,dur,gain,wave='sine',delay=0){
    const c=this.ctx;
    if(!c || !this.bus || this.muted() || document.hidden || this.voices.size>=32) return;
    const t=c.currentTime+delay, env=c.createGain();
    let src;
    if(wave==='puff'){
      const buf=c.createBuffer(1,Math.ceil(c.sampleRate*dur),c.sampleRate);
      const data=buf.getChannelData(0);
      let v=0;
      for(let i=0;i<data.length;i++) data[i]=v=v*.72+(Math.random()-.5)*.48;
      src=c.createBufferSource(); src.buffer=buf;
    }else{
      src=c.createOscillator(); src.type=wave;
      src.frequency.setValueAtTime(hz,t);
      src.frequency.exponentialRampToValueAtTime(end,t+dur*.74);
    }
    env.gain.setValueAtTime(.0001,t);
    env.gain.exponentialRampToValueAtTime(gain,t+.004);
    env.gain.exponentialRampToValueAtTime(.0001,t+dur);
    src.connect(env);env.connect(this.bus);
    this.voices.add(src);
    src.onended=()=>{this.voices.delete(src);src.disconnect();env.disconnect()};
    src.start(t);src.stop(t+dur+.004);
  },
  mallet(f,time,level,len){
    this.note(f*1.008,f,len,level,'sine',time);
    this.note(f*2.68,f*2.64,len*.32,level*.17,'sine',time);
    this.note(f*.5,f*.5,len*.6,level*.34,'triangle',time);
  },
  playTap(){this.note(425,118,.051,.37);this.note(258,130,.045,.14,'triangle')},
  playCardPop(i,level=.17){
    const now=performance.now();
    if(now-this.lastPop>900) this.step=0;
    this.lastPop=now;
    const scale=[330,392,440,494,523,587,659,740,784,880];
    this.mallet(scale[(i??this.step++)%scale.length],0,level,.16);
  },
  playSuccess(){[523.25,659.25,784,1046.5].forEach((f,i)=>this.mallet(f,i*.082,.21,.32))},
  playCoin(){this.note(1319,1319,.22,.13);this.note(1983,1976,.13,.055,'sine',.025)},
  playFanfare(){
    [392,523.25,659.25,784].forEach((f,i)=>this.mallet(f,.08*i,.24,.34));
    [523.25,659.25,784,1046.5].forEach(f=>this.mallet(f,.36,.16,.68));
    this.note(1,1,.27,.36,'puff',.34);
  },
  playTryAgain(){this.note(245,138,.13,.21);this.note(160,273,.21,.16,'sine',.075)}
};
function setMute(off) {
  Store.set({ sfxOff: off }); if(off) Sfx.stop();
  document.querySelectorAll('.mute-btn').forEach(b => { b.textContent = off ? '🔕' : '🔔'; b.classList.toggle('off', off); b.setAttribute('aria-pressed', off); });
}

/* =====================================================================
   SES: Konuşma sentezi (TTS)
   ===================================================================== */
/** Hazır ses kayıtları: audio/manifest.json → { "en|Red Apple": "audio/en/xxxx.mp3", "tr|Süper!": ... }
 *  Dosya yoksa ya da çalınamazsa cihazın kendi sesine (speechSynthesis) düşülür. */
// Pitch-shift short mono speech grains, aligning overlaps to preserve duration.
const PandaVoice = {
  cache:new Map(),
  shape(ctx,input){
    const x=input.getChannelData(0), n=x.length, rate=input.sampleRate;
    const out=ctx.createBuffer(1,n,rate), y=out.getChannelData(0);
    const hop=Math.round(rate*.024), blend=Math.round(rate*.012);
    const radius=Math.round(rate*.005), stride=Math.max(1,Math.round(rate/12000));
    for(let i=0;i<n;i+=hop){
      const ratio=1.155+.024*Math.sin(2*Math.PI*i/(rate*.68))+.036*Math.sin(Math.PI*i/n);
      let start=i, best=-Infinity;
      if(i && i+blend*ratio+radius<n){
        for(let k=i-radius;k<=i+radius;k+=stride){
          let xy=0,xx=1e-8;
          for(let j=0;j<blend;j+=stride*2){
            const a=x[k+Math.floor(j*ratio)];
            xy+=a*y[i+j];xx+=a*a;
          }
          const score=xy/Math.sqrt(xx)-.0003*Math.abs(k-i)/radius;
          if(score>best){best=score;start=k;}
        }
      }
      for(let j=0;j<hop+blend && i+j<n;j++){
        const pos=start+j*ratio, k=Math.floor(pos);
        const v=k+1<n?x[k]+(x[k+1]-x[k])*(pos-k):0;
        const fade=i && j<blend ? .5-.5*Math.cos(Math.PI*j/blend):1;
        y[i+j]+=fade*(v-y[i+j]);
      }
    }
    return out;
  },
  async play(src,current){
    const ctx=Sfx.ctx;
    if(ctx?.state!=='running')return null;
    let buf=this.cache.get(src);
    if(!buf){
      const response=await fetch(src,{signal:AbortSignal.timeout(2500)});
      if(!response.ok || !current())return null;
      const raw=await ctx.decodeAudioData(await response.arrayBuffer());
      if(!current() || raw.duration>15)return null;
      buf=this.shape(ctx,raw);
      if(this.cache.size>=16)this.cache.delete(this.cache.keys().next().value);
      this.cache.set(src,buf);
    }
    if(!current() || ctx.state!=='running')return null;
    return new Promise(resolve=>{
      const node=ctx.createBufferSource(), warmth=ctx.createBiquadFilter();
      node.buffer=buf;warmth.type='highshelf';warmth.frequency.value=5300;warmth.gain.value=-2;
      const level=ctx.createGain();level.gain.value=Access.p.voice/100;
      node.connect(warmth);warmth.connect(level);level.connect(ctx.destination);
      const stop=()=>{
        if(this.stop!==stop)return;
        this.stop=null;node.onended=null;clearTimeout(timer);
        try{node.stop()}catch{}
        node.disconnect();warmth.disconnect();level.disconnect();PV.talk(false);resolve(current());
      };
      const timer=setTimeout(stop,buf.duration*1000+1200);
      node.onended=stop;node.start();this.stop=stop;PV.talk(true);
    });
  }
};

const Clips = {
  map: {}, el: null, langs: new Set(),
  ready: fetch('audio/manifest.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : {}).catch(() => ({}))
    .then(m => { Clips.map = m || {}; Object.keys(Clips.map).forEach(k => Clips.langs.add(k.split('|')[0])); }),
  key: (text, tr) => (tr ? 'tr|' : 'en|') + String(text).trim(),
  has(text, tr) { return !!this.map[this.key(text, tr)]; },
  mk() {
    if (this.el) return this.el;
    const el = this.el = new Audio(); el.preload = 'auto';
    el.addEventListener('playing', () => {
      if(this.pend && !el.muted && !el.paused) PV.talk(true,el.playbackRate);
    });
    for(const type of ['waiting','pause']) el.addEventListener(type,()=>{
      if(this.pend && (el.paused || el.readyState<3)) PV.talk(false);
    });

    return el;
  },
  unlock() { // iOS: ilk dokunuşta ses öğesini aç
    this.mk();
    this.el.muted = false;
    this.el.src = 'data:audio/wav;base64,UklGRiwAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQgAAACAgICAgICAgA==';
    this.el.play().catch(() => {});
  },
  stop() { if (this.pend) this.pend(); if (this.el) { try { this.el.pause(); } catch (_) {} } },
  /** Görevin seslerini arka planda indir: ilk dokunuşta bekleme olmasın */
  warming:null,
  stopWarm(){this.warming?.abort();this.warming=null;},
  warm(list){
    this.stopWarm();
    if(!Access.p.voice || document.hidden || navigator.connection?.saveData)return;
    const controller=this.warming=new AbortController();
    const queue=[...new Set(list.map(([t,tr])=>this.map[this.key(t,tr)]).filter(Boolean))];
    const worker=async()=>{
      while(queue.length && !controller.signal.aborted){
        const src=queue.shift();
        try{
          const r=await fetch(src,{signal:controller.signal,priority:'low'});
          if(r.ok)await r.arrayBuffer();
        }catch{}
      }
    };
    return Promise.all([worker(),worker()]);
  },
  /** true: bitti, false: araya başka ses girdi, null: dosya yok/çalınamadı */
  play(text, tr, isCurrent, speed) {
    const src = this.map[this.key(text, tr)];
    if (!src) return Promise.resolve(null);
    const el = this.mk();
    if (this.pend) this.pend();   // yarıda kalan önceki çalma hemen bitsin (zamanlayıcısı bu sesin dinleyicilerini silmesin)
    return new Promise(res => {
      let done = false, started = false, last = -1, still = 0, kicks = 0, guard = 0;
      const fin = v => {
        if (done) return; done = true; clearTimeout(to); clearInterval(guard);
        if (this.pend === cancel) { PV.talk(false); this.pend = null; el.onended = el.onerror = el.onplaying = null; }
        Debug.log('clip', src.split('/').pop(), v === null ? 'yok' : started ? 'bitti' : 'durdu');
        res(v);
      };
      const cancel = () => fin(isCurrent());
      this.pend = cancel;
      el.onended = () => fin(isCurrent());
      // Çalmaya başlamış bir kayıt cihaz sesine düşmez: aynı cümle iki kez, iki farklı sesle söylenmesin.
      el.onerror = () => fin(started ? isCurrent() : null);
      // 5 sn içinde başlamazsa (yavaş ağ / iOS takılması) cihaz sesine düş
      const to = setTimeout(() => { if (!started) { try { el.pause(); } catch (_) {} fin(null); } }, 5000);
      el.onplaying = () => {
        el.onplaying = null; started = true;
        // Süre değil ilerleme izlenir: iPad ağdan beklerken ya da ses oturumu değişirken kaydı yarıda kesme.
        guard = setInterval(() => {
          if (done) return;
          if (el.ended) return fin(isCurrent());
          if (el.currentTime !== last) { last = el.currentTime; still = 0; return; }
          still += 500;
          if (el.paused && kicks < 2 && still >= 500) { kicks++; Debug.log('clip', 'durdu, sürdürülüyor'); el.play().catch(() => {}); }
          if (still >= 6000) { try { el.pause(); } catch (_) {} fin(false); }
        }, 500);
      };
      try {
        el.src = src; Access.audio(el); el.playbackRate=speed;
        el.play().catch(e => { Debug.log('clip', 'play hata', e && e.name); if (this.pend === cancel && !started) fin(null); });
      } catch (_) { fin(null); }
    });
  },
};

const TTS = {
  ok: !!(window.speechSynthesis && window.SpeechSynthesisUtterance),
  voice: null, trVoice: null, seq: 0,
  pickVoice() {
    if (!this.ok) return;
    const vs = speechSynthesis.getVoices();
    const trs = vs.filter(v => /^tr/i.test(v.lang));
    this.trVoice = trs.find(v => /Yelda|Google/i.test(v.name)) || trs.find(v => v.localService) || trs[0] || null;
    const us = vs.filter(v => /^en[-_]US/i.test(v.lang));
    const pref = ['Samantha', 'Google US English', 'Aria', 'Jenny', 'Ava', 'Allison', 'Nicky', 'Susan', 'Zira'];
    this.voice = pref.map(p => us.find(v => v.name.includes(p))).find(Boolean)
      || us.find(v => v.localService) || us[0] || vs.find(v => /^en/i.test(v.lang)) || null;
  },
  unlock() { // kullanıcı dokunuşu içinde çağrılmalı (iOS)
    if (!this.ok) return;
    this.pickVoice();
    const u = new SpeechSynthesisUtterance(' ');
    u.volume = 0; u.lang = SETTINGS.lang;
    speechSynthesis.speak(u);
  },
  stop() {
    this.seq++;
    PandaVoice.stop?.();
    Clips.stop();
    if (this.cancelSpeech) this.cancelSpeech();
    if (this.ok) { try { speechSynthesis.cancel(); } catch (_) { this.ok = false; } }
    PV.talk(false);
  },
  /** Konuşur; bittiğinde true (başka bir konuşma araya girdiyse false) döner. */
  async say(text, opt = {}) {
    this.stop();
    const id = this.seq;
    if(!Access.p.voice){ opt.onUnavailable?.(); await wait(650); return id===this.seq; }
    if (Clips.has(text, opt.tr)) {
      const src=Clips.map[Clips.key(text,opt.tr)];
      // audio/panda/ kayıtları zaten panda sesine dönüştürüldü; tarayıcıda yeniden inceltilmez
      const speed=opt.slow?0.7:Access.p.speed;
      const shaped=speed!==1 || src.startsWith('audio/panda/')?null:await PandaVoice.play(src,()=>id===this.seq).catch(()=>null);
      if(id!==this.seq)return false;
      if(shaped!==null)return shaped;
      const r = await Clips.play(text, opt.tr, () => id === this.seq,speed).catch(() => null);
      if (r !== null) return r;
      if (id !== this.seq) return false;
    }
    return this.speak(text, opt, id);
  },
  speak(text, opt, id) {
    return new Promise(res => {
      const rate = (opt.rate || SETTINGS.rate)*(opt.slow?0.7:Access.p.speed);
      const est = 900 + text.length * 95 / rate;
      if (!this.ok) { opt.onUnavailable?.(); return setTimeout(() => res(id === this.seq), Math.min(est, 1600)); }

      const u = new SpeechSynthesisUtterance(text);
      if (opt.tr) { u.lang = 'tr-TR'; if (this.trVoice) u.voice = this.trVoice; }
      else { u.lang = SETTINGS.lang; if (this.voice) u.voice = this.voice; }
      u.rate = rate; u.pitch = opt.pitch ?? SETTINGS.pitch; u.volume = Access.p.voice/100;
      let done = false;
      const fin = (failed = false) => {
        if (done) return;
        done = true; clearTimeout(to);
        this.cancelSpeech = null;
        if (id === this.seq) {
          PV.talk(false);
          if (failed) opt.onUnavailable?.();
        }
        res(id === this.seq);
      };
      this.cancelSpeech = () => fin();
      u.onstart = () => { if (!done && id === this.seq) PV.talk(true,opt.slow?0.7:Access.p.speed); };
      u.onend = () => fin();
      u.onerror = () => fin(true);
      const to = setTimeout(() => { fin(true); speechSynthesis.cancel(); }, est + 2500);
      try { speechSynthesis.speak(u); } catch (_) { fin(true); }
    });
  },
};
if (TTS.ok) speechSynthesis.onvoiceschanged = () => TTS.pickVoice();

/* =====================================================================
   MİKROFON: SpeechRecognition (sıfır API) + çevrimdışı yedek
   ===================================================================== */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const Mic = {
  blocked:false,
  permitted(){return Access.p.mic && !this.blocked && !document.hidden;},
  reason(){return !SR ? 'unsupported' : navigator.onLine === false ? 'offline' : '';},
  usable(){return !this.reason();},
  stop(){this.cancel?.();},
  // Tarayıcı konuşma tanımayı sunmadığında yalnızca yerel ses düzeyini ölç.
  // Ses depolanmaz, gönderilmez ve sözcük doğrulaması yerine sayılmaz.
  meter(button,icon){
    this.stop();
    if(!this.permitted())return Promise.resolve({err:"not-allowed",heard:[]});
    return new Promise(resolve=>{
      let stream,ctx,frame,timeout,closed=false,sound=false;
      const close=(err=null)=>{
        if(closed) return;
        closed=true; clearTimeout(timeout); cancelAnimationFrame(frame);
        stream?.getTracks().forEach(t=>t.stop());
        if(ctx) ctx.close().catch(()=>{});
        this.cancel=null;
        AudioSession.set('playback');
        if(err==='not-allowed')this.blocked=true;
        resolve({practice:!err,err,sound,heard:[]});
      };
      this.cancel=()=>close('aborted');
      timeout=setTimeout(()=>close('start-failed'),15000);
      try{
        if(!navigator.mediaDevices?.getUserMedia) return close('unsupported');
        AudioSession.set('play-and-record');
        ctx=new (window.AudioContext||window.webkitAudioContext)();
        ctx.resume().catch(()=>close('start-failed'));
        navigator.mediaDevices.getUserMedia({audio:true}).then(input=>{
          if(closed){input.getTracks().forEach(t=>t.stop());return;}
          stream=input;
          const analyser=ctx.createAnalyser();
          analyser.fftSize=512;
          ctx.createMediaStreamSource(stream).connect(analyser);
          const data=new Uint8Array(analyser.fftSize);
          button.innerHTML=icon+'<b class="meter"><i></i></b>';
          hint('Şimdi söyle! Sadece ses düzeyi ölçülüyor.');
          const sample=()=>{
            analyser.getByteTimeDomainData(data);
            const rms=Math.sqrt(data.reduce((sum,n)=>sum+(n-128)**2,0)/data.length);
            if(rms>4) sound=true;
            button.style.setProperty('--level',Math.min(1,rms/16));
            frame=requestAnimationFrame(sample);
          };
          sample(); clearTimeout(timeout); timeout=setTimeout(()=>close(),Access.p.listenMs);
        }).catch(e=>close(e.name==='NotAllowedError'?'not-allowed':'audio-capture'));
      }catch(_){close('start-failed');}
    });
  },
  listen(word,onReady){
    this.stop();
    return new Promise(resolve => {
      if(!this.permitted())return resolve({ok:false,err:'not-allowed',heard:[]});
      if (!this.usable()) return resolve({ok:false,err:this.reason(),heard:[]});
      let rec;
      try { rec = new SR(); } catch (e) { return resolve({ok:false,err:'start-failed',heard:[]}); }
      // Çocuk telaffuzu için yalnızca kesinleşmiş sonuçları değerlendir
      rec.lang = SETTINGS.lang; rec.interimResults = false;
      rec.maxAlternatives = 5; rec.continuous = false;
      AudioSession.set('play-and-record');
      let finished=false, timer, heard=[];
      const finish = (err=null, list=heard) => {
        if(finished) return;
        finished=true; clearTimeout(timer); this.cancel=null;
        rec.onstart=rec.onresult=rec.onend=rec.onerror=rec.onnomatch=null;
        try { rec.abort(); } catch (_) {}
        AudioSession.set('playback');
        if (Sfx.ctx && Sfx.ctx.state !== 'running') Sfx.ctx.resume().catch(()=>{});
        const ok = list.length>0 && isMatch(list,word);
        if(err==='not-allowed'||err==='service-not-allowed')this.blocked=true;
        Debug.log('mic',err||'sonuç',ok?'DOĞRU':'');
        resolve({ok,heard:list,err:ok?null:(list.length?null:err)});
      };
      this.cancel=()=>finish('aborted',[]);
      timer=setTimeout(()=>finish('start-failed'),8000);
      rec.onstart=()=>{
        Debug.log('mic','dinliyor');
        clearTimeout(timer); onReady?.();
        timer=setTimeout(()=>{
          timer=setTimeout(()=>finish('no-speech'),1800);
          try {rec.stop();} catch (_) {finish('no-speech');}
        },Access.p.listenMs);
      };
      rec.onresult=e=>{
        const parts=Array.from(e.results);
        if(!parts.length || parts.some(r=>r.isFinal===false)) return;
        const list=parts.length===1
          ? Array.from(parts[0],v=>v.transcript.trim()).filter(Boolean)
          : [parts.map(r=>r[0].transcript.trim()).join(' ')];
        if(!list.length)return;
        // Do not score uncertain recognition as a child's mistake.
        const confidence=parts[0][0]?.confidence;
        if((word.dialogMatch || !isMatch(list,word)) && confidence>0 && confidence<0.55)return finish('uncertain',[]);
        finish(null,list);
      };
      rec.onnomatch=()=>finish('uncertain',[]);
      rec.onerror=e=>finish(e.error);
      rec.onend=()=>finish('no-speech');
      try { rec.start(); } catch (e) { finish('start-failed'); }
    });
  },
};

// Say It is a repetition task. Preserve word order, negation and prepositions.
const DIGITS = ['zero','one','two','three','four','five','six','seven','eight','nine','ten',...teens.map(t=>t.toLowerCase())];
function spokenForm(value) {
  return String(value).toLowerCase().replace(/[’‘]/g,"'")
    .replace(/\b(20|1\d|\d)\b/g,(_,n)=>DIGITS[+n])
    .replace(/\btshirt\b/g,'t shirt')
    .replace(/\bjuly fifteenth\b|\bfifteenth of july\b/g,'fifteen july')
    .replace(/\bi'm\b/g,'i am')
    .replace(/\b(i|you|we|they)'ve\b/g,'$1 have')
    .replace(/\b(you|we|they)'re\b/g,'$1 are')
    .replace(/\bcolour(ed)?\b/g,'color$1')
    .replace(/\bblonde\b/g,'blond')
    .replace(/\bmum\b/g,'mom')
    .replace(/\b(it|what|that|where|who|he|she|name)'s\b/g,'$1 is')
    .replace(/\blet's\b/g,'let us')
    .replace(/\bbye[ -]?bye\b/g,'bye bye')
    .replace(/\bgood bye\b/g,'goodbye')
    .replace(/\bchildren'?s\b/g,'childrens')
    .replace(/[^\p{L}\p{N}']+/gu,' ').trim();
}
// Tanıyıcının sık karıştırdığı eş sesli sözcükler aynı sayılır (sözcük sırası yine korunur)
const SAME_SOUND = {to:'two',too:'two',for:'four',fore:'four',ate:'eight',won:'one',read:'red',sea:'see',pair:'pear',
  write:'right',know:'no',be:'bee',high:'hi',deer:'dear',sun:'son',meat:'meet',tale:'tail',flour:'flower',hour:'our',
  r:'are',u:'you',ya:'you',there:'their',hear:'here',wear:'where',whole:'hole',night:'knight',by:'bye',buy:'bye'};
const soundWords = value => spokenForm(value).split(' ').filter(Boolean).map(w => SAME_SOUND[w] || w);
// Çocuk telaffuzu esnek kontrol edilir: tanıyıcı "good" yerine "could", "hello" yerine "hallo"
// yazsa da sözcük sesçe yakınsa doğru sayılır. Olumsuzluk sözcükleri ise hep birebir aranır.
const STRICT_WORDS = new Set(['not','no','never','dont','doesnt','isnt','arent','cant','wont','didnt']);
const POLITE = new Set(['please','thanks','thank','you','panda','teacher','miss','sir']);
const ARTICLES = new Set(['a','an','the','um','uh','oh','ah','er','okay','ok','say','its']);
function editDistance(a,b){
  if(a===b)return 0;
  let prev=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){
    const cur=[i];
    for(let j=1;j<=b.length;j++)cur[j]=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));
    prev=cur;
  }
  return prev[b.length];
}
// Kabaca sesçil anahtar: ötümlü/ötümsüz ünsüzler birleşir, ünlüler (ilk harf hariç) düşer
function soundKey(w){
  // Baştaki h/w/y çoğu zaman tanıyıcının eklediği sestir: "here/year/hear" ≈ "ear", "hand" ≈ "and"
  let k=w.replace(/'/g,'').replace(/^[hwy](?=[aeiou])/,'').replace(/ph/g,'f').replace(/th/g,'t').replace(/ck|c|q/g,'k').replace(/x/g,'ks')
    .replace(/b/g,'p').replace(/d/g,'t').replace(/g/g,'k').replace(/v/g,'f').replace(/z/g,'s');
  k=k[0]+k.slice(1).replace(/[aeiouyhw]/g,'');
  return k.replace(/(.)\1+/g,'$1');
}
// Ses tanıyıcının kısa kelimeleri sık yazdığı biçimler (çocuk doğru söylese de bunlar çıkar)
const MISHEARD = {
  ear:['here','hear','year','ears','air','near','eer','yeah'], eye:['i','eyes','aye','ai','ay'],
  nose:['knows','nos','noes','noise','nosed'], mouth:['mouse','mount','mouf','mouths'],
  hand:['and','hands','end','hunt'], foot:['food','foods','put','fruit','foo'], head:['had','hid','add','ed'],
  egg:['ek','eck','ag','eggs','ache'], bag:['back','beg','bags','pack'], bed:['bad','bet','beds'],
  cat:['cut','kat','cats','caught','kit'], dog:['dark','duck','dogs','doc','dock'], sun:['son','some','sung'],
  pen:['pin','ben','pain'], book:['books','buck','look'], one:['won','when','wan'], two:['to','too','tu'],
  four:['for','far','fore'], eight:['ate','hate'], ten:['tan','then','den'], six:['sex','sax','sics'],
  red:['read','rid','rad'], blue:['blew','bloo','balloo'], pink:['pin','ping','bink'], milk:['melk','mill','milks'],
  bus:['boss','bass','buss'], car:['cars','kar','card'], zoo:['soo','sue','zu'], hat:['hot','hut','hats'],
  coat:['code','cot','goat','coats'], tree:['three','tea','tri'], rain:['ray','rein','ran'], fish:['fist','fresh','fishes'],
};
function closeWord(want,said){
  if(want===said)return true;
  if(MISHEARD[want]?.includes(said))return true;
  const plain=w=>w.replace(/'/g,'');
  if(plain(want)===plain(said))return true;
  if(STRICT_WORDS.has(plain(want))||STRICT_WORDS.has(plain(said)))return false;
  const a=soundKey(want), b=soundKey(said), d=editDistance(want,said);
  if(want.length>=4 && d<=1)return true;
  if(want.length>=7 && d<=2)return true;
  if(a===b && a.length>=2 && d<=Math.ceil(want.length/2))return true;
  if(want.length>=4 && a.length>=2 && b.length>=2 && editDistance(a,b)<=1 && d<=Math.ceil(want.length*.75))return true;
  return false;
}
// Beklenen sözcükleri sırasıyla söylenenlerde arar (birebir=2 puan, yakın=1 puan)
function alignWords(expected,got){
  const n=expected.length,m=got.length;
  const w=(i,j)=>expected[i]===got[j]||expected[i].replace(/'/g,'')===got[j].replace(/'/g,'')?2:closeWord(expected[i],got[j])?1:0;
  const T=Array.from({length:n+1},()=>new Array(m+1).fill(0));
  for(let i=1;i<=n;i++)for(let j=1;j<=m;j++){
    const k=w(i-1,j-1);
    T[i][j]=Math.max(T[i-1][j],T[i][j-1],k?T[i-1][j-1]+k:0);
  }
  const hit=new Array(n).fill(0), used=[];
  for(let i=n,j=m;i>0&&j>0;){
    const k=w(i-1,j-1);
    if(k&&T[i][j]===T[i-1][j-1]+k){hit[i-1]=k;used.unshift(j-1);i--;j--;}
    else if(T[i-1][j]>=T[i][j-1])i--; else j--;
  }
  // Eşleşen sözcüklerin arasına giren fazladan sözcükler ("how OLD are you") anlamı değiştirir
  const inside=used.length?used[used.length-1]-used[0]+1-used.length:0;
  // Fazladan sözcük yalnızca tekrar ("hello hello") ya da nezaket sözcüğü olabilir; başka sözcük anlamı değiştirir
  const odd=got.filter((g,j)=>!used.includes(j)&&!expected.includes(g)&&!POLITE.has(g)).length;
  return {hit,inside,odd,exact:hit.filter(h=>h===2).length,extraWords:m-used.length};
}
const strictIn=list=>list.filter(w=>STRICT_WORDS.has(w.replace(/'/g,''))).join(' ');
// Söylenen ifade bu hedefe uyuyor mu? Uyuyorsa ne kadar iyi (yüksek = daha iyi)
const bare=list=>{const r=list.filter(w=>!ARTICLES.has(w));return r.length?r:list;};
function fitScore(expected,got){
  expected=bare(expected); got=bare(got);
  if(strictIn(got)!==strictIn(expected))return 0;
  if(got.length>expected.length+3)return 0;
  const {hit,inside,odd,exact,extraWords}=alignWords(expected,got);
  const missed=hit.filter(h=>!h).length;
  if(expected.some((w,i)=>!hit[i]&&STRICT_WORDS.has(w.replace(/'/g,''))))return 0;
  const allowed=expected.length>=4?Math.floor(expected.length/4):0;
  if(missed>allowed||inside>missed||odd>missed)return 0;
  return 1+exact/expected.length-extraWords*.01;
}
let matchVocab=null;
function knownPhrases(word){
  if(!matchVocab){
    matchVocab=new Map();
    try{LEVELS.forEach(th=>th.missions.forEach(m=>m.words.forEach(w=>{const k=soundWords(w.text);if(k.length)matchVocab.set(k.join(' '),k);})));}catch(_){}
  }
  const list=[...matchVocab.values()];
  (word.vocab||[]).forEach(v=>{const k=soundWords(v);if(k.length)list.push(k);});
  return list;
}
function isMatch(transcripts,word) {
  if(word.dialogMatch)return !!word.dialogMatch(transcripts);
  const expected=soundWords(word.text);
  if (!expected.length) return false;
  const extra = expected.length === 1 ? (word.sounds || []).map(s => soundWords(s).join(' ')) : [];
  const target=expected.join(' ');
  return transcripts.some(t => {
    const got=soundWords(t);
    if(!got.length)return false;
    const said=got.join(' ');
    if(said===target || bare(got).join(' ')===bare(expected).join(' ') || extra.includes(said))return true;
    // "ear ear", "please ear" gibi tekrarlar kabul; başka sözcük içeren cümleler değil
    if(extra.length && got.every(w=>extra.includes(w)||POLITE.has(w)||ARTICLES.has(w)) && got.some(w=>extra.includes(w)))return true;
    const mine=fitScore(expected,got);
    if(!mine)return false;
    // Oyunda söylenen ifadeye DAHA iyi uyan başka bir kelime/cümle varsa ("blue ball" ≠ "blue bag") doğru sayma
    return !knownPhrases(word).some(k=>k.join(' ')!==target && fitScore(k,got)>mine);
  });
}

/* =====================================================================
   GÖRSEL EFEKTLER
   ===================================================================== */
const FX = $('#fx');
function confetti(x, y, n = 42) {
  if(Access.p.motion) return;
  const colors = ['#ff5d8f', '#ffd23f', '#3bceac', '#5aaee8', '#a06cd5', '#ff8c42'];
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i');
    p.className = 'cf';
    if (Math.random() < .3) { p.classList.add('st'); p.textContent = pick(['⭐', '✨', '🌟']); }
    else { p.style.background = pick(colors); if (Math.random() < .4) p.style.borderRadius = '50%'; }
    p.style.left = x + 'px'; p.style.top = y + 'px';
    FX.appendChild(p);
    const a = Math.random() * Math.PI * 2, sp = 120 + Math.random() * 280;
    const dx = Math.cos(a) * sp, dy = Math.sin(a) * sp - 160, r = (Math.random() - .5) * 720;
    const anim = p.animate([
      { transform: 'translate(-50%,-50%) translate(0,0) rotate(0deg)', opacity: 1 },
      { transform: `translate(-50%,-50%) translate(${dx}px,${dy}px) rotate(${r}deg)`, opacity: 1, offset: .5 },
      { transform: `translate(-50%,-50%) translate(${dx * 1.25}px,${dy + 300}px) rotate(${r * 2}deg)`, opacity: 0 },
    ], { duration: 1300 + Math.random() * 700, easing: 'cubic-bezier(.2,.7,.4,1)' });
    anim.onfinish = () => p.remove();
  }
}
/** küçük parıltı patlaması (doğru yuvaya oturunca) */
function sparkle(x, y, n = 12) {
  if(Access.p.motion) return;
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i'); p.className = 'spk';
    p.textContent = i % 3 ? '✨' : '⭐'; p.style.left = x + 'px'; p.style.top = y + 'px';
    p.style.fontSize = (2.4 + Math.random() * 2.2) + 'vmin'; FX.appendChild(p);
    const a = (i / n) * Math.PI * 2 + Math.random() * .4, d = 50 + Math.random() * 70;
    p.animate([
      { transform: 'translate(-50%,-50%) scale(.2)', opacity: 1 },
      { transform: `translate(-50%,-50%) translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) scale(1.1)`, opacity: 1, offset: .55 },
      { transform: `translate(-50%,-50%) translate(${Math.cos(a) * d * 1.2}px,${Math.sin(a) * d * 1.2 + 14}px) scale(.4)`, opacity: 0 },
    ], { duration: 700 + Math.random() * 250, easing: 'cubic-bezier(.2,.8,.3,1)' }).onfinish = () => p.remove();
  }
}
const centerOf = el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };

let runStars = 0;
function addStar(from) {
  const owner = RUN;
  const earned = ++runStars;
  const box = $('#starBox'), to = centerOf(box);
  const s = document.createElement('i'); s.className = 'fly'; s.textContent = '⭐';
  s.style.left = from.x + 'px'; s.style.top = from.y + 'px'; FX.appendChild(s);
  const dx=to.x-from.x, dy=to.y-from.y;
  const bend=Math.min(105,Math.max(0,from.y-30)*.26);
  const points=Array.from({length:21},(_,i)=>{
    const u=i/20, arc=4*u*(1-u);
    return {transform:`translate(-50%,-50%) translate(${dx*u-arc*34}px,${dy*u-arc*bend}px) rotate(${u*360}deg) scale(${.68+arc*.82})`};
  });
  s.animate(points,{duration:matchMedia('(prefers-reduced-motion: reduce)').matches?1:670,easing:'ease-in-out'}).onfinish=()=>{
    s.remove(); if (!alive(owner)) return;
    $('#starNum').textContent = Math.max(earned, Number($('#starNum').textContent));
    box.classList.remove('bump'); void box.offsetWidth; box.classList.add('bump'); Sfx.playCoin();
  };
}

/* =====================================================================
   PANDA KONUŞMASI + GERİ BİLDİRİM
   ===================================================================== */
const bubbleEl = $('#bubble');
function bubble(html, kind = 'speech') {
  bubbleEl.className = kind;
  bubbleEl.innerHTML = html;
  void bubbleEl.offsetWidth; bubbleEl.classList.add('show');
}
const hideBubble = () => bubbleEl.classList.remove('show');
const hint = t => { $('#hint').textContent = t || ''; };

let RUN = 0; // oyun oturumu kimliği (ana menüye dönülünce artar)
const alive = t => t === RUN;

async function pandaSay(text, pose = 'idle', opt = {}) {
  setPose(pose);
  if (opt.html !== false) bubble(opt.html || text, opt.kind);
  return TTS.say(opt.speak || text, opt.tr ? { tr: true, rate: 0.95, pitch: SETTINGS.pitch } : {slow:opt.slow});
}
/** Yönlendirme cümlesi söyle (GUIDE anahtarı ya da [en,tr]) */
function guide(key, pose = 'idle', opt = {}) {
  const [en, tr] = Array.isArray(key) ? key : GUIDE[key];
  const useTr = guideTr();
  return pandaSay(useTr ? tr : en, pose, { ...opt, tr: useTr });
}
/** Sadece ses (balon değişmeden) */
function guideVoice(key) {
  const [en, tr] = GUIDE[key]; const useTr = guideTr();
  return TTS.say(useTr ? tr : en, useTr ? { tr: true, rate: 0.95, pitch: SETTINGS.pitch } : {});
}

/** Doğru cevap: mutlu panda + konfeti + melodi + yıldız */
async function success(t, from) {
  const pc = centerOf(gamePanda());
  setPose('happy'); Haptics.play('success'); Sfx.playSuccess();
  confetti(from ? from.x : pc.x, from ? from.y : pc.y - 60);
  addStar(from || pc);
  const useTr = guideTr();
  await pandaSay(pick(useTr ? PRAISE.tr : PRAISE.en), 'happy', { tr: useTr });
  if (alive(t)) setPose('idle');
}
/** Yanlış cevap: CEZA YOK — nesne sallanır, adını söyler, panda nazikçe tekrar ister */
async function tryAgain(t, node, name, explanation) {
  Sfx.playTryAgain();
  if (node) { node.classList.remove('shake'); void node.offsetWidth; node.classList.add('shake'); }
  if (name) { setPose('thinking'); bubble(name); if (!(await TTS.say(name)) || !alive(t)) return false; }
  return (await guide('again', 'encourage', explanation ? {html:explanation} : {})) && alive(t);
}

/* =====================================================================
   SÜRÜKLE-BIRAK (Pointer Events, parmak dostu)
   ===================================================================== */
function inZone(pt, el, pad = 50) {
  const r = el.getBoundingClientRect();
  return pt.x > r.left - pad && pt.x < r.right + pad && pt.y > r.top - pad && pt.y < r.bottom + pad;
}
function makeDraggable(node, { zone, pad = 50, onTap, onDrop }) {
  node.classList.add('drag');
  const choice=node.matches('.opt,.bw');
  if(choice){
    node.tabIndex=0; node.setAttribute('role','button');
    node.addEventListener('click',e=>{
      if(e.detail===0 && !node.dataset.locked && onDrop()===true) Sfx.playTap();
    });
    node.onkeydown=e=>{
      if(!e.repeat && (e.key==='Enter'||e.key===' ')){e.preventDefault();node.click();}
    };
  }
  let id = null, sx = 0, sy = 0, moved = false;
  node.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0 || id !== null || node.dataset.locked) return;
    e.preventDefault();
    node.style.animation = 'none';   // açılış animasyonu transform'u ezmesin: nesne parmağı takip etsin
    id = e.pointerId; sx = e.clientX; sy = e.clientY; moved = false;
    try { node.setPointerCapture(id); } catch (_) {}
    node.classList.remove('back', 'shake'); node.classList.add('dragging'); Sfx.playCardPop();
    zone.classList.add('target');
  });
  node.addEventListener('pointermove', e => {
    if (e.pointerId !== id) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (!moved && Math.hypot(dx, dy) > 10) moved = true;
    node.style.transform = `translate(${dx}px,${dy}px) scale(1.12)`;
    zone.classList.toggle('hot', moved && inZone({ x: e.clientX, y: e.clientY }, zone, pad));
  });
  const end = e => {
    if (e.pointerId !== id) return;
    id = null; node.classList.remove('dragging'); zone.classList.remove('target', 'hot');
    const pt = { x: e.clientX, y: e.clientY };
    let kept = false;
    if (e.type === 'pointerup' && !moved && choice && Access.p.tap) kept=onDrop(pt)===true;
    else if (e.type === 'pointerup' && !moved) onTap && onTap();
    else if (e.type === 'pointerup' && inZone(pt, zone, pad)) kept = onDrop(pt) === true;
    if (kept) Sfx.playTap();
    else { node.classList.add('back'); node.style.transform = ''; }
  };
  node.addEventListener('pointerup', end);
  node.addEventListener('pointercancel', end);
  node.addEventListener('lostpointercapture', end);
}
function flyTo(node, target, scale = .2) {
  const a = centerOf(node), b = centerOf(target);
  const cur = new DOMMatrix(getComputedStyle(node).transform);
  node.dataset.locked = 1;
  node.style.transition = 'transform .45s cubic-bezier(.5,0,.5,1), opacity .45s';
  node.style.transform = `translate(${cur.m41 + b.x - a.x}px,${cur.m42 + b.y - a.y}px) scale(${scale})`;
  node.style.opacity = '0';
}

/* =====================================================================
   AŞAMALAR (4 adımlı pedagojik döngü)
   ===================================================================== */
const stageEl = $('#stage');
let LEVEL = null;

function setRounds(i, n) {
  $('#rounds').innerHTML = n ? Array.from({ length: n }, (_, k) => `<i class="${k < i ? 'done' : k === i ? 'now' : ''}"></i>`).join('') : '';
}
const nextButton = (label = '▶') => new Promise(res => {
  const b = document.createElement('button');
  b.className = 'next-btn'; b.textContent = label; b.setAttribute('aria-label', 'Devam et');
  b.onclick = () => { b.disabled = true; Sfx.playTap(); res(); };
  stageEl.appendChild(b);
  fitExplore();
});
/** Keşif kartlarını küçük ekranlarda (telefon) alana sığacak kadar küçültür */
function fitExplore() {
  const ex = stageEl.querySelector('.explore'); if (!ex || !stageEl.clientWidth) return;
  ex.style.removeProperty('--cw');
  const others = [...stageEl.children].filter(c => c !== ex).reduce((h, c) => h + c.offsetHeight + 16, 0);
  const avail = stageEl.clientHeight - others - 8;
  let w = ex.querySelector('.card').offsetWidth;
  if (innerHeight <= 560 && innerWidth > innerHeight) {
    const n = ex.children.length;
    const cols = n > 6 ? 4 : Math.ceil(n / 2);
    w = Math.floor((stageEl.clientWidth - (cols-1)*innerHeight*.02 - 2)/cols);
    ex.style.setProperty('--cw', w+'px');
  }
  for (let i = 0; i < 20 && ex.offsetHeight > avail && w > 48; i++) { w *= 0.93; ex.style.setProperty('--cw', w + 'px'); }
}
addEventListener('resize', () => fitExplore());

/* 1) KEŞİF — dokun, dinle, metni gör */
async function stageExplore(t) {
  const words = LEVEL.words;
  setRounds(0, 0);
  hint('');
  stageEl.innerHTML = `<div class="explore">${words.map((w, i) =>
    `<button class="card" data-i="${i}" style="--d:${i * 50}ms" aria-label="${w.text}">${artHTML(w)}<div class="label${w.text.length > 12 ? ' long' : ''}">${w.text}</div>${SETTINGS.showTurkish ? `<div class="tr">${w.tr}</div>` : ''}<span class="tick">✓</span></button>`).join('')}</div>`;
  fitExplore();
  guide('tap', 'idle');
  const seen = new Set();
  let lastCard, tap = 0;
  await new Promise(res => {
    stageEl.querySelectorAll('.card').forEach(card => card.addEventListener('click', async () => {
      const id = ++tap;
      const w = words[card.dataset.i];
      if (LEVEL.id==='t1-days') hint(({
        'Children’s Day':'23 Nisan Ulusal Egemenlik ve Çocuk Bayramı',
        'Youth Day':'19 Mayıs Atatürk’ü Anma, Gençlik ve Spor Bayramı'
      })[w.text] || w.tr);
      if (LEVEL.id==='t1-festivals') hint(w.date?w.tr:'Bu bayramın tarihi her yıl değişir.');
      Sfx.playCardPop(); lastCard=card; gold(card);
      card.classList.remove('boing'); void card.offsetWidth; card.classList.add('boing', 'seen');
      setPose('encourage'); bubble(w.text + (SETTINGS.showTurkish && w.tr ? `<small class="tr">${w.tr}</small>` : ''));
      const first = !seen.has(card.dataset.i); seen.add(card.dataset.i);
      let fin = await TTS.say(w.text);
      if (fin && first && SETTINGS.sayTurkish && w.tr && (TTS.ok || Clips.has(w.tr, true))) { await wait(250); if (id !== tap || !alive(t)) return; if (!document.hidden) fin = await TTS.say(w.tr, { tr: true, rate: 0.95, pitch: SETTINGS.pitch }); }
      if (!alive(t)) return;
      if (id === tap && seen.size === words.length) res(); // son ses yarıda kesilse de bir sonraki dokunuş bitirir
    }));
  });
  if (!alive(t)) return;
  await success(t, centerOf(lastCard));
  if (!alive(t)) return;
  guide('play');
  hint('');
  await nextButton('▶ Devam et');
}

/* 2) DİNLE VE BUL — doğru nesneyi pandaya sürükle */
async function stageFind(t,words=LEVEL.words) {
  hint(Access.p.tap?'Doğru resme dokun 👆':'Dinle ve doğru resmi pandaya sürükle 🐼');
  const order = shuffle(words);
  for (let r = 0; r < order.length; r++) {
    if (!alive(t)) return;
    setRounds(r, order.length);
    await roundFind(order[r], t);
  }
  setRounds(order.length, order.length);
}
function roundFind(w, t) {
  return new Promise(res => {
    const pool = LEVEL.review ? WORD_INDEX[targetKey(w)].m.words : LEVEL.words;
    const count=Focus.choiceCount(w,'listen',SETTINGS.findOptions)-1;
    const choices=shuffle(pool.filter(x=>x.text!==w.text));
    // Prefer words with words, sentences with sentences, and distinct pictures.
    const sentence=x=>/[.!?]$/.test(x.text);
    const image=x=>studioArt(x)||artBody(x);
    const seen=new Set([image(w)]);
    const distinct=choices.sort((a,b)=>Number(sentence(a)!==sentence(w))-Number(sentence(b)!==sentence(w)))
      .filter(x=>{const id=image(x);if(seen.has(id))return false;seen.add(id);return true;});
    const others=(distinct.length?distinct:choices).slice(0,count);
    const opts = shuffle([w, ...others]);
    stageEl.innerHTML = `<div class="opts">${opts.map((o, i) =>
      `<div class="opt" data-i="${i}" data-w="${LEVEL.words.indexOf(o)}" style="--d:${i * 50}ms">${artHTML(o)}</div>`).join('')}</div>`;
    // aynı şekilli seçenek varsa ("Red Ball" / "Blue Ball") ya da görev siluetsizse soru işareti göster
    const silOk = !w.digit && !w.date && !w.swatch && LEVEL.sil !== false && !opts.some(o => o !== w && shapeKey(o) === shapeKey(w));
    // Gölge ilk denemede gösterilmez (çocuk tahmin etmesin); bir yanlıştan sonra ipucu olur.
    let wrong = 0;
    const thought = (silent = false) => bubble(`${silent ? artHTML(w) : silOk && wrong > 0 ? artHTML(w, true) : '<div class="qmark">👂</div>'}<button class="replay" aria-label="Listen again">🔊</button>`, 'thought');
    const ask = async () => {
      setPose('encourage'); thought();
      const replay = () => TTS.say(w.text, { onUnavailable() {
        if (!alive(t) || finished || !stageEl.querySelector('.opts')) return;
        thought(true); bind();
      } });
      const bind = () => { bubbleEl.querySelector('.replay').onclick = () => { Sfx.playTap(); replay(); }; };
      bind(); await replay();
    };
    let finished = false;
    stageEl.querySelectorAll('.opt').forEach(node => {
      const o = opts[node.dataset.i];
      node.setAttribute('aria-label',o.text);
      makeDraggable(node, {
        zone: $('#pandaZone'), pad: 30,
        onTap: () => { Sfx.playTap(); node.classList.remove('boing'); void node.offsetWidth; node.classList.add('boing'); TTS.say(o.text); },
        onDrop: () => {
          if (finished) return false;
          if (o === w) {
            finished = true;
            Learning.record(w,'listen',wrong?'recovered':'first');

            stageEl.querySelectorAll('.opt').forEach(n => n.dataset.locked = 1);
            const start=centerOf(node); gold(node); flyTo(node, gamePanda());
            setTimeout(() => { if (alive(t)) { const c = centerOf(gamePanda()); sparkle(c.x, c.y - 40); } }, 430);
            bubble(w.text + (SETTINGS.showTurkish && w.tr ? `<small class="tr">${w.tr}</small>` : ''));
            success(t,start).then(() => alive(t) && res());
            return true;
          }
          if (++wrong === 1) { Learning.record(w,'listen','miss'); }
          const contrast=SETTINGS.showTurkish && o.tr && w.tr && o.text.length+w.text.length<29
            ? o.text+' · '+o.tr+'<small class="tr">Aradığımız: '+w.text+' · '+w.tr+'</small>'
            : o.text+' → '+w.text;
          tryAgain(t, node, o.text,contrast).then(go => go && !finished && ask());
          return false;
        },
      });
    });
    ask();
  });
}

/* 3) SÖYLE — mikrofon (SpeechRecognition) ya da "Dinle ve Tekrar Et" yedeği */
async function stageSpeak(t,words=LEVEL.words) {
  const queue = words.map(w => ({ w, retry: false }));
  for (let r = 0; r < queue.length; r++) {
    if (!alive(t)) return;
    setRounds(r, queue.length);
    const ok = await roundSpeak(queue[r].w, t, queue[r].retry);
    if (!alive(t)) return;
    // söyleyemediği kelime aşamanın sonunda bir kez daha gelir
    if (ok === false && !queue[r].retry) queue.push({ w: queue[r].w, retry: true });
  }
  setRounds(queue.length, queue.length);
}
function roundSpeak(w, t, isRetry = false) {
  return new Promise(async res => {
    stageEl.innerHTML = `<div class="speak">
      <div class="hero" role="button" tabindex="0" aria-label="Listen">${artHTML(w)}</div>
      <div class="word${w.text.length > 14 ? ' long' : ''}">${w.text}</div>${SETTINGS.showTurkish && w.tr ? `<div class="tr">${w.tr}</div>` : ''}
      <div class="tries">${'<i></i>'.repeat(SETTINGS.speakTries)}</div>
      <div class="ctrls">
        <button class="ear" aria-label="Tekrar dinle"><svg aria-hidden="true" width="60%" viewBox="0 0 32 32"><path fill="white" d="M3 11h6l8-7v24l-8-7H3z"/><path d="M21 10q6 6 0 12M25 6q10 10 0 20" stroke="white" fill="none" stroke-width="3" stroke-linecap="round"/></svg></button>
        <button class="ear slowListen" aria-label="Yavaş dinle" title="Yavaş dinle"><svg aria-hidden="true" width="76%" viewBox="0 0 48 40"><g fill="#246645"><ellipse cx="11" cy="32" rx="5" ry="4"/><ellipse cx="28" cy="32" rx="5" ry="4"/><circle cx="38" cy="19" r="8"/><path d="M29 23l8-6 5 6-11 8z"/></g><circle cx="40" cy="17" r="2" fill="white"/><path d="M3 28a16 18 0 0 1 32 0Z" fill="#177448" stroke="#114733" stroke-width="2"/><path d="M12 13l7 6 7-6m-7 6v9M4 28h30" fill="none" stroke="#ffe387" stroke-width="3" stroke-linecap="round"/></svg></button>
        <button class="mic" aria-label="Mikrofona dokun ve söyle">🎤 Söyle</button>
      </div></div>`;
    const mic = stageEl.querySelector('.mic'), ear = stageEl.querySelector('.ear');
    let tries = 0, busy = true, finished = false;

    const skip = document.createElement('button');
    skip.className = 'skipVoice'; skip.hidden = true; skip.textContent = 'Atla';
    mic.after(skip);
    const errors = {
      uncertain:'Net duyamadım. Tekrar söyle, hakkın duruyor.',
      unsupported:'Sadece ses düzeyi ölçülebilir. İstersen atla.',
      offline:'Çevrimdışı ses denemesi • Otomatik kontrol kapalı.',
      'not-allowed':'Mikrofon iznini aç ve tekrar dokun.',
      'service-not-allowed':'Konuşma tanıma kapalı. Tarayıcı izinlerini kontrol et.',
      'audio-capture':'Mikrofon kullanılamıyor. Diğer sesli uygulamaları kapat.',
      network:'Ses tanıma servisine ulaşılamadı. Tekrar dene.',
      'language-not-supported':'İngilizce konuşma tanıma desteklenmiyor.',
      'start-failed':'Mikrofon açılamadı. Tekrar dokun.',
      aborted:'Dinleme durdu. Tekrar dokun.',
      silent:'Sesini duyamadım. Tekrar dokun ve söyle.'
    };
    const micIcon = '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="10" y="1" width="12" height="19" rx="6" fill="white"/><path d="M5 13a11 11 0 0 0 22 0M16 24v6M10 30h12" fill="none" stroke="white" stroke-width="3" stroke-linecap="round"/></svg>';
    const paint = (error='') => {
      mic.innerHTML = micIcon + '<span>' + (error ? 'Dene' : 'Söyle') + '</span>';
      mic.setAttribute('aria-label','Mikrofona dokun ve söyle');
      skip.hidden = false;
      if(Mic.blocked && Access.p.mic){
        mic.hidden=true;skip.textContent='Devam et';
        hint('Mikrofon kapalı. İzin verdikten sonra Ayarlar’dan tekrar aç.');
        return;
      }
      if(!Mic.usable())mic.setAttribute('aria-label','Yalnızca ses düzeyini ölç');
      if(!Access.p.mic){
        mic.hidden=true; stageEl.querySelector('.tries').hidden=true;
        skip.textContent='Devam et';
        hint('Kendin tekrar et. Hazır olunca devam et.');
        return;
      }
      hint(error ? errors[error] || errors['start-failed'] : '🎤 Dokun ve İngilizcesini söyle');
    };
    skip.onclick = () => {
      if (finished || skip.hidden || mic.classList.contains('listening')) return;
      finished = true; TTS.stop(); Sfx.playTap();
      skippedVoice.add(w.text);
      Learning.record(w,'speak','skip');
      res('skipped');
    };
    const prompt = async () => {
      busy = true; mic.classList.remove('glow');
      const complete = await pandaSay(w.text, 'encourage');
      if (!alive(t) || finished || mic.classList.contains('listening')) return;
      if (!Access.p.mic || !complete) { busy=false; return; }
      if (Mic.usable() && !Mic.blocked) {
        // Yönerge başladığında dokunulabilir. TTS, dinlemeden önce durur.
        busy = false; mic.classList.add('glow');
        guide('turn', 'encourage', { html: `${w.text} 🗣️` });
      } else {
        paint(Mic.reason()); busy = false;
      }
    };
    const replayWord = async slow => {
      if (finished || !alive(t) || mic.classList.contains('listening') || busy) return;
      Sfx.playTap(); await pandaSay(w.text,'encourage',{slow});
    };
    ear.onclick=()=>replayWord(false);
    stageEl.querySelector('.slowListen').onclick=()=>replayWord(true);
    const hero = stageEl.querySelector('.hero');
    hero.onclick = () => ear.onclick();
    hero.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') hero.click(); };
    mic.onclick = async () => {
      if(!Mic.permitted()) return;
      if (finished || !alive(t) || mic.classList.contains('listening') || (busy && tries)) return;
      busy = true; TTS.stop(); Sfx.stop(); skip.hidden = true;
      mic.classList.remove('glow'); mic.classList.add('listening');
      mic.innerHTML = '🎙️ <span>...</span>';
      hint('Mikrofon açılıyor…'); bubble('🎙️ …');
      const practice = !Mic.usable();
      setPose('listen');
      const r = await (practice ? Mic.meter(mic, micIcon) : Mic.listen(w, () => {
        if (alive(t)) { hint('Dinliyorum… Şimdi söyle!'); bubble('👂 …'); }
      })).catch(() => ({err:'start-failed',heard:[]}));
      if (!alive(t)) return;
      setPose('idle');
      mic.classList.remove('listening');
      if (r.ok) {
        Learning.record(w,'speak',tries||isRetry?'recovered':'first');

        finished = true;
        hint('Söylediğin ifadeyi tanıdım!'); gold(hero);
        await success(t, centerOf(hero));
        if (alive(t)) res(true);
        return;
      }
      if (r.practice) {
        paint('unsupported'); hint(r.sound ? 'Ses algılandı. Kelime kontrol edilemedi. Yıldız verilmedi.' : errors.silent);
        bubble(w.text); busy=false; return;
      }
      if (r.err || !r.heard.length) {
        paint(r.err === 'no-speech' || !r.err ? 'silent' : r.err);
        bubble(w.text); busy = false; return;
      }
      if (!tries && !isRetry) Learning.record(w,'speak','miss');
      tries++;
      hint('Duyduğum: ' + r.heard[0].slice(0,36));
      stageEl.querySelectorAll('.tries i').forEach((d, i) => d.classList.toggle('used', i < tries));
      if (tries >= SETTINGS.speakTries) {                     // 2 deneme bitti: yıldız YOK, moral bozmadan geç
        finished = true; 
        await guide('listenA', 'encourage', { html: `${w.text} 👂` });
        if (!alive(t)) return;
        await pandaSay(w.text, 'encourage');
        if (!alive(t)) return;
        await wait(200); if (!alive(t)) return;
        await guide(isRetry ? 'okNext' : 'later', 'encourage', { html: `${w.text} 💪` });
        if (alive(t)) { setPose('idle'); res(false); }
        return;
      }
      if (await tryAgain(t)) { paint(); prompt(); }
      else if (alive(t) && !finished) { mic.classList.add('glow'); busy = false; }
    };
    paint(Mic.reason());
    prompt();
  });
}

/* 4) HARF TAMAMLAMA — eksik harfi balondan boşluğa sürükle */
async function stageLetters(t,words=LEVEL.words) {
  hint(Access.p.tap?'Eksik harfe dokun 👆':'Eksik harfi boşluğa sürükle 🎈');
  for (let r = 0; r < words.length; r++) {
    if (!alive(t)) return;
    setRounds(r, words.length);
    await roundLetters(words[r], t);
  }
  setRounds(words.length, words.length);
}
function roundLetters(w, t) {
  return new Promise(res => {
    const sp = spellOf(w), mi = missingOf(w, sp), ans = sp[mi];
    let wrong = [...new Set(w.choices || [])].filter(c => c !== ans);
    const pool = shuffle('bdfgklmnprstaeiou'.split('').filter(c => c !== ans && !wrong.includes(c) && !sp.includes(c)));
    while (wrong.length < 2) wrong.push(pool.pop());
    const letters = shuffle([ans, ...wrong.slice(0, Focus.choiceCount(w,'spell',3)-1)]);
    const colors = ['#ff7aa2', '#5aaee8', '#ffb627', '#7bd389', '#a685e2'];
    const slots = `<span class="slotgroup" style="--n:${sp.length}">${[...sp].map((ch, i) =>
      i === mi ? `<span class="slot blank" aria-label="missing letter"></span>` : `<span class="slot">${ch}</span>`).join('')}</span>`;
    // kalıbı göster, hedef kelimenin yerine kutucukları koy
    let placed = false;
    const parts = w.text.split(' ').map(tok => {
      if (tok==='T-shirt' && sp==='shirt') {
        placed=true;
        return '<span class="pre">T-</span>'+slots;
      }
      if (!placed && cleanWord(tok) === sp) {
        placed = true;
        const punct = tok.match(/[.!?]+$/)?.[0] || "";
        return slots + (punct ? `<span class="pre">${punct}</span>` : '');
      }
      return `<span class="pre">${tok}</span>`;
    });
    const line = placed ? parts.join('') : `<span class="pre">${w.text}</span>${slots}`;
    stageEl.innerHTML = `<div class="letters">
      <div class="lw-top">${artHTML(w).replace(/<\/div>$/, '<span class="tap-hint">🔊</span></div>')}</div>
      <div class="slots${w.text.length > 14 ? ' long' : ''}">${line}</div>
      <div class="balloons">${letters.map((l, i) =>
        `<div class="bw" data-l="${l}"><div class="balloon" style="--c:${colors[(i + sp.length) % colors.length]};--d:-${i * .7}s">${l}</div><div class="string"></div></div>`).join('')}</div>
    </div>`;
    const blank = stageEl.querySelector('.blank');
    stageEl.querySelector('.lw-top .art').onclick = () => { Sfx.playTap(); TTS.say(w.text); };
    const gap = [...sp].map((c, i) => i === mi ? '_' : c).join('');
    const ask = () => pandaSay(w.text, 'encourage', { html: `${w.text}<small class="gap">${gap}</small>` });
    ask();
    let finished = false, wrongL = 0;
    stageEl.querySelectorAll('.bw').forEach(node => {
      const l = node.dataset.l;
      node.setAttribute('aria-label',l);
      makeDraggable(node, {
        zone: blank, pad: 70,
        onTap: () => { Sfx.playTap(); TTS.say(l); },
        onDrop: () => {
          if (finished) return false;
          if (l === ans) {
            finished = true;
            Learning.record(w,'spell',wrongL?'recovered':'first');

            stageEl.querySelectorAll('.bw').forEach(n => n.dataset.locked = 1);
            node.querySelector('.balloon').classList.add('pop-out');
            node.style.opacity = '0';
            blank.textContent = ans; blank.classList.remove('blank'); blank.classList.add('filled', 'settle');
            const from = centerOf(blank); gold(blank);
            (async () => {
              bubble(sp); await TTS.say(sp);
              if (!alive(t)) return;
              await success(t, from);
              if (alive(t)) res();
            })();
            return true;
          }
          if (++wrongL === 1) { Learning.record(w,'spell','miss'); }
          const clue=sp.slice(0,mi)+'<u>'+ans+'</u>'+sp.slice(mi+1);
          tryAgain(t, node.querySelector('.balloon'), l,clue+'<small class="tr">Eksik harf: '+ans+'</small>').then(go => go && !finished && ask());
          return false;
        },
      });
    });
  });
}

const STAGES = [
  { icon: '🔍', en: 'Explore',       tr: 'Keşfet',      line: 'explore', fn: stageExplore },
  { icon: '👂', en: 'Listen & Find', tr: 'Dinle ve Bul', line: 'find', fn: stageFind },
  { icon: '🎤', en: 'Say It',        tr: 'Söyle',       line: 'speak', fn: stageSpeak },
  { icon: '🔤', en: 'Letters',       tr: 'Harfler',     line: 'letters', fn: stageLetters },
];

/* =====================================================================
   EKRANLAR & AKIŞ
   ===================================================================== */
const Store = {
  key: 'pandalingo.v1',
  get() { try { const v = JSON.parse(localStorage.getItem(this.key)); return v?.best && typeof v.best === 'object' ? v : { best: {} }; } catch (_) { return { best: {} }; } },
  setBest(id, n) { const s = this.get(); s.goalDay=localDay(); s.best[id] = Math.max(s.best[id] || 0, n); this.save(s); },
  set(o) { this.save({ ...this.get(), ...o }); },
  save(s) { try { localStorage.setItem(this.key, JSON.stringify(s)); } catch (_) {} },
};
const maxStars = lvl => (lvl.review ? 0 : 1) + lvl.words.length * 3;
function starLabel(m,best){
  const possible=maxStars(m);
  if(Access.p.mic || best>possible-m.words.length)return best+' / '+possible;
  return best+' / '+(possible-m.words.length)+' · mikrofonsuz';
}

/** Tekrar havuzunda aynı ifade tek kez yer alır. */
const WORD_INDEX = {};
const targetKey=w=>w.reviewKey||w.text;
LEVELS.forEach(th=>th.missions.forEach(m=>m.words.forEach(w=>{
  // Keep the original key for pre-V46 scores. Separate later contexts without duplicating credit.
  if(WORD_INDEX[w.text]){
    w.reviewKey=m.id+'/'+w.text;
    w.context=m.titleTr;
    WORD_INDEX[w.text].w.context=WORD_INDEX[w.text].m.titleTr;
  }
  WORD_INDEX[targetKey(w)]={w,m};
})));
const oldTargets = new Map(LEVELS.flatMap(t=>t.missions.flatMap(m=>m.words.map(w=>[w.original,w.text]))));
// Store only counters by curriculum target, never audio or recognized speech.
const skippedVoice=new Set();
const Learning = {
  key:'pandalingo.skills.v1',
  session:{}, temporary:false,
  read(){
    if(!this.temporary) try{
      const data=JSON.parse(localStorage.getItem(this.key)||'{}');
      if(data && typeof data==='object' && !Array.isArray(data)) this.session=data;
    }catch{this.temporary=true;}
    return this.session;
  },
  record(w,skill,result,focused=false){
    if(skill!=='build') ReviewPlan.note(w,skill,result);
    const all=this.read(), item=all[targetKey(w)] ||= {};
    const row=item[skill] ||= {first:0,miss:0,recovered:0,skip:0};
    // Only the first scored encounter per skill on a later day counts as recall.
    if(result!=='skip' && (result!=='recovered'||skill==='build')){
      const day=studyDay();
      if(row.scoredDay!=null && day>row.scoredDay){
        row.recalls=(row.recalls||0)+1;
        if(result==='first')row.remembered=(row.remembered||0)+1;
      }
      row.scoredDay=day;
    }
    if(focused)row.focusDay=studyDay();
    row[result]++;
    row.last=result;
    row.at=Date.now();
    if(!this.temporary) try{localStorage.setItem(this.key,JSON.stringify(all));}
    catch{this.temporary=true;}
  },
  summary(row){
    if(!row)return '—';
    const n=row.first+row.miss;
    const label={first:'İlkinde doğru',miss:'Tekrar et',recovered:'Tekrarla doğru',skip:'Atlandı'}[row.last];
    return `<span class="outcome ${row.last}">${label}</span><small>${n?row.first+'/'+n:'—'}${row.skip?' · '+row.skip+' atlama':''}</small>`;
  },
  open(){
    const dlg=$('#skills'), all=this.read();
    const words=Object.values(WORD_INDEX).map(x=>x.w).filter(w=>all[targetKey(w)]||ReviewPlan.load()[targetKey(w)]);
    const latest=w=>Math.max(0,...Object.values(all[targetKey(w)]||{}).map(v=>v.at));
    const today=studyDay(), schedule=ReviewPlan.load();
    const priority=w=>Number(schedule[targetKey(w)]?.due<=today);
    const body=words.sort((a,b)=>priority(b)-priority(a)||latest(b)-latest(a)).map(w=>
      `<tr><th scope="row">${w.text}<small>${w.tr}${w.context?' · '+w.context:''}</small><small class="dueDate">${ReviewPlan.label(targetKey(w))}</small></th>${['listen','speak','spell'].map(skill=>'<td>'+this.summary(all[targetKey(w)]?.[skill])+'</td>').join('')}</tr>`).join('');
    dlg.querySelector('tbody').innerHTML=body||'<tr><td colspan="4">İlk dinleme sorusunu yanıtlayınca sonuçların burada görünecek.</td></tr>';
    dlg.querySelector('p').textContent=(this.temporary?'Kayıt kapalı. Bu oturumdaki sonuçlar gösteriliyor. ':'')+
      'İlk deneme ders sorularını, sonraki günler her becerinin o günkü ilk ölçümünü gösterir. Atlamalar sayılmaz.';
    const stars=LEVELS.reduce((sum,th)=>sum+themeStats(th).got,0);
    const badges=dlg.querySelector('.achievements');
    badges.replaceChildren();
    const skills=words.flatMap(w=>Object.values(all[targetKey(w)]||{}));
    const built=sentenceSets.flat().map(([, ,line])=>all['sentence/'+line]?.build).filter(Boolean);
    const sum=(rows,key)=>rows.reduce((n,r)=>n+(r[key]||0),0);
    const ratio=(a,b)=>b?a+' / '+b:'—';
    const first=sum(skills,'first'), sentences=sum(built,'first');
    const measured=skills.concat(built);
    const completed=LEVELS.flatMap(t=>t.missions).filter(m=>Store.get().best[m.id]).length;
    for(const label of [completed+' ders', 'İlk deneme '+ratio(first,first+sum(skills,'miss')),
      'Sonraki günlerde '+ratio(sum(measured,'remembered'),sum(measured,'recalls')),
      'Yardımsız cümle '+ratio(sentences,sentences+sum(built,'recovered')),'⭐ '+stars+' yıldız','📚 '+words.length+' ifade','🔁 '+words.filter(priority).length+' tekrar']){
      const chip=document.createElement('span');
      chip.textContent=label; badges.append(chip);
    }
    const retry=dlg.querySelector('#retryVoice');
    const pending=words.filter(w=>['miss','skip'].includes(all[targetKey(w)]?.speak?.last))
      .sort((a,b)=>all[targetKey(a)].speak.at-all[targetKey(b)].speak.at).slice(0,4);
    retry.hidden=!pending.length;
    retry.textContent='🎤 Tekrar söyle · '+pending.length;
    retry.onclick=()=>{
      dlg.close();Sfx.playTap();TTS.stop();
      runMission({id:'retryVoice',practice:true,voiceOnly:true,words:pending});
    };
    dlg.showModal();dlg.querySelector('.skillGrid').scrollTop=0;
  },
  mount(){
    const button=document.createElement('button');
    button.id='progressBtn';button.textContent='İlerlemem';
    $('#backBtn').before(button);
    button.onclick=()=>{Sfx.playTap();this.open();};
    document.body.insertAdjacentHTML('beforeend',`<dialog id="skills" aria-labelledby="skillHeading" lang="tr">
      <header><strong id="skillHeading">İlerlemem</strong><button type="button" id="retryVoice" hidden></button><button type="button" id="closeSkills">Kapat</button></header><div class="achievements"></div><p></p>
      <div class="skillGrid"><table><thead><tr><th>İfade</th><th>Dinleme</th><th>Söyleme</th><th>Harf</th></tr></thead><tbody></tbody></table></div></dialog>`);
    $('#closeSkills').onclick=()=>$('#skills').close();
  }
};

// Calendar days in the device's time zone, independent of DST and session length.
function studyDay(time=Date.now()){
  const d=new Date(time);
  return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000);
}
const ReviewPlan={
  key:'pandalingo.schedule.v1', gaps:[1,3,7,14,30],
  current:null, attempts:new Map(),
  save(){
    try{ localStorage.setItem(this.key,JSON.stringify(this.current)); }
    catch { Learning.temporary=true; }
  },
  load(){
    if(this.current)return this.current;
    let old={};
    try{
      const stored=JSON.parse(localStorage.getItem(this.key));
      if(stored && typeof stored==='object' && !Array.isArray(stored)){
        // Removed questions must not reappear in scheduled reviews.
        this.current=Object.fromEntries(Object.entries(stored).filter(([key])=>Object.hasOwn(WORD_INDEX,key)));
        return this.current;
      }
      old=JSON.parse(localStorage.getItem('pandalingo.weak'))||{};
    }catch{}
    this.current={};
    // Preserve the old list and V20 skill counters. Skips alone are not evidence.
    for(const [text,skills] of Object.entries(Learning.read())){
      if(!WORD_INDEX[text])continue;
      const measured=Object.values(skills).filter(r=>r?.at && r.last!=='skip');
      if(!measured.length)continue;
      const weak=measured.some(r=>r.last!=='first');
      const last=studyDay(Math.max(...measured.map(r=>r.at)));
      this.current[text]={step:0,due:last+(weak?0:1),weak,last};
    }
    for(const name of Object.keys(old)){
      const key=oldTargets.get(name)||name;
      if(WORD_INDEX[key]) this.current[key]={step:0,due:studyDay(old[name]?.at||Date.now()),weak:true,last:studyDay()};
    }
    this.save();return this.current;
  },
  note(w,skill,result){
    if(result==='skip')return;
    const attempts=this.attempts.get(targetKey(w))||{};
    attempts[skill]=attempts[skill]==='miss'?'miss':result;
    this.attempts.set(targetKey(w),attempts);
    if(result==='miss'){
      const day=studyDay();
      this.load()[targetKey(w)]={step:0,due:day,weak:true,last:day};
      this.save();
    }
  },
  complete(m,day=studyDay()){
    const rows=this.load();
    for(const w of m.words){
      const attempts=this.attempts.get(targetKey(w));
      if(!attempts)continue;
      const prev=rows[targetKey(w)];
      const weak=Object.values(attempts).some(r=>r!=='first');
      if(weak){
        rows[targetKey(w)]={step:0,due:day+(m.review?1:0),weak:true,last:day};
        continue;
      }
      // A quick replay must not advance the interval twice or delay a scheduled review.
      if(prev && prev.due>day)continue;
      const step=prev && prev.last<day && !prev.weak ? Math.min(prev.step+1,this.gaps.length-1):0;
      rows[targetKey(w)]={step,due:day+this.gaps[step],weak:false,last:day};
    }
    this.save();
  },
  label(text,day=studyDay()){
    const due=this.load()[text]?.due;
    if(!Number.isFinite(due))return '';
    if(due<=day)return 'Bugün tekrar';
    if(due===day+1)return 'Yarın tekrar';
    return new Date(due*86400000).toLocaleDateString('tr-TR',{timeZone:'UTC',day:'numeric',month:'long'})+' · tekrar';
  }
};
function reviewMission(day=studyDay(),theme=null){
  const scope=theme==null?null:new Set(LEVELS[theme].missions.flatMap(m=>m.words.map(targetKey)));
  const due=Object.entries(ReviewPlan.load()).filter(([text,r])=>WORD_INDEX[text] && (!scope || scope.has(text)) && r?.due<=day)
    .sort((a,b)=>Number(b[1].weak)-Number(a[1].weak)||a[1].due-b[1].due);
  const seen=new Set(), words=[];
  for(const [name] of due){
    const w=WORD_INDEX[name].w, image=studioArt(w)||artBody(w);
    if(seen.has(image))continue;
    seen.add(image);words.push(w);
    if(words.length===(scope?4:6))break;
  }
  if(!words.length)return null;
  return {id:'review',theme,review:true,title:'Review',titleTr:'Akıllı tekrar',sil:false,words,total:due.length};
}
function show(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id));
  if (id === 'map') { PV.pause(); PV.want=null; PV.ticket=null; PV.cur=PV.nxt=null; }
  const pn = document.querySelector(`#${id} .panda`);
  if (pn && PV.ok) { Panda.set(pn, pn.dataset.pose || 'idle'); PV.resume(); }
}
function themeStats(th) {
  const best = Store.get().best; let got = 0, max = 0, done = 0;
  th.missions.forEach(m => { got += best[m.id] || 0; max += maxStars(m); if (best[m.id]) done++; });
  return { got, max, done };
}
/** 1. ekran: 6 tema */
function localDay(d = new Date()) {
  return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-');
}
function nextLesson(state) {
  const order=LEVELS.flatMap((theme,ti)=>theme.missions.map((m,mi)=>({m,ti,mi})));
  const index=Math.max(0,order.findIndex(x=>x.m.id===state.lastLesson));
  const sequence=order.slice(index).concat(order.slice(0,index));
  return sequence.find(x=>!state.best[x.m.id]) || sequence[0];
}
function dailyPanel(){
  const state=Store.get(), today=state.goalDay===localDay();
  const {m,ti,mi}=nextLesson(state);
  const panel=$('#daily');
  panel.hidden=false;
  panel.classList.toggle('achieved',today);
  panel.querySelector('b').textContent=today?'Bugünkü hedef tamam!':'Bugünkü hedefin bir ders';
  panel.querySelector('small').textContent=m.titleTr;
  const action=panel.querySelector('button');
  action.textContent=state.lastLesson||Object.keys(state.best).length?'Devam et':'Başla';
  action.onclick=()=>{Sfx.playTap();TTS.stop();startLevel(ti,mi);};
}
const themeCovers=['School','Pencil','Shirt','Family','House','Apple','Teddy Bear'];
function coverFor(th,i){
  const words=th.missions.flatMap(m=>m.words);
  return artHTML(words.find(w=>w.text===themeCovers[i])||words[0]);
}

function renderThemes() {
  document.querySelector('#lessonActions')?.remove();
  dailyPanel();
  $('#map').dataset.day=studyDay();
  $('#mapTitle').innerHTML = 'Bir tema seç <small>2. sınıf İngilizce</small>';
  $('#backBtn').classList.add('hide');
  const rv = reviewMission();
  $('#map').classList.add('islands');
  const stats=LEVELS.map(themeStats);
  const total=stats.reduce((sum,x)=>sum+x.got,0);
  const {ti}=nextLesson(Store.get());
  $('#levels').innerHTML=`
    <div class="panda" id="islandPanda" data-pose="idle"></div>
    <div class="islandScore" aria-label="${total} yıldız">⭐ ${total}</div>
    ${LEVELS.map((th,i)=>{
      if(th===bonus)return '<button class="dock bonusDock" data-i="'+i+'">🎁 Bonus</button>';
      const {got,done}=stats[i], count=th.missions.length;
      return `<button data-theme="${i}" data-i="${i}" class="isle ${ti===i && done<count?'current':''}" aria-label="${th.titleTr}, ${th.title}, ${done} / ${count}, ${got} yıldız">
        <span class="isleLabel"><em>${i+1}</em><strong>${th.titleTr}</strong>
        ${done===count?'<span class="isleStars" aria-hidden="true">★<b>★</b>★</span>':done?'<small>'+done+' / '+count+'</small>':''}</span></button>`;
    }).join('')}
    <button class="dock" id="academyBtn">Akademi</button>
    <button class="dock repeatDock" id="reviewCard">⟳ Akıllı Tekrar${rv?' · '+rv.total:''}</button>`;
  $('#levels').querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{
    Sfx.playTap();renderMissions(+b.dataset.i);TTS.say(LEVELS[+b.dataset.i].title);
  });
  $('#reviewCard').onclick=()=>{
    Sfx.playTap();
    return startReview();
  };
  $('#levels').scrollTop = 0;
  show('map');
  if(!PV.ok)Panda.set($('#islandPanda'),'idle');
}
/** 2. ekran: temanın görevleri */
// Each turn has a visual cue, a question, and context-specific valid responses.
const conversations=[
 [
  ['I am happy.','How are you?','Nasılsın?',['I am fine.','I am happy.'],true],
  ['My name is Panda.','What is your name?','Adın ne?',['My name is Panda.','It is Monday.']],
  ['Monday','What day is it?','Bugün hangi gün?',['It is Monday.','It is Friday.']],
  ['Library','Where are you?','Neredesin?',['I am in the library.','I am in the garden.']]
 ],
 [
  ['Door','Can I come in?','İçeri girebilir miyim?',['Yes, you can.','I am seven.']],
  ['Blue','What colour is it?','Bu ne renk?',['It is blue.','It is green.']],
  ['Pencil','What is this?','Bu nedir?',['It is a pencil.','It is a ruler.']]
 ],
 [
  ['I am seven.','How old are you?','Kaç yaşındasın?',['I am seven.','I am eight.']],
  ['It is raining.','How is the weather?','Hava nasıl?',['It is raining.','It is hot.']],
  ['Hat','What is this?','Bu nedir?',['It is a hat.','It is a coat.']]
 ],
 [
  ['This is my mom.','Who is she?','O kim?',['She is my mother.','He is my father.']],
  ['This is my dad.','Who is he?','O kim?',['He is my father.','She is my sister.']],
  ['Short blond hair','What colour is his hair?','Saçları ne renk?',['It is blond.','It is dark.']]
 ],
 [
  ['The cat is on the bed.','Where is the cat?','Kedi nerede?',['On the bed.','In the bag.']],
  ['The fish is in the bowl.','Where is the fish?','Balık nerede?',['In the bowl.','On the table.']],
  ['The book is in the bag.','Where is the book?','Kitap nerede?',['In the bag.','On the bed.']]
 ],
 [
  ['Bread','Do you like bread?','Ekmeği sever misin?',['Yes, I do.','No, I don’t.'],true],
  ['Beans','What have you got?','Neyin var?',['I have got some beans.','I have got some milk.']],
  ['Milk','Do you like milk?','Sütü sever misin?',['Yes, I do.','No, I don’t.'],true]
 ]
];
// Accept only complete, curated replies. Never keep a child's transcript.
const talkForms={
  'I am fine.':['Fine','I am fine thank you','I am good','Good'],
  'I am happy.':['Happy'],
  'My name is Panda.':['Panda','I am Panda','You can call me Panda'],
  'It is Monday.':['Monday','Today is Monday','Today’s Monday'],
  'I am in the library.':['In the library','Library','The library','I am at the library'],
  'Yes, you can.':['Yes','Come in','Of course','Sure','Please come in','Yes please come in','Yes of course','Sure come in'],
  'It is blue.':['Blue','The color is blue'], 'It is a pencil.':['Pencil','A pencil','This is a pencil','That is a pencil'],
  'I am seven.':['Seven','I am seven years old','Seven years old','I am 7 years old today'],
  'It is raining.':['Raining','It is rainy','Rainy','The weather is rainy','It is raining today'],
  'It is a hat.':['Hat','A hat','This is a hat','That is a hat'],
  'She is my mother.':['My mother','My mom','Mom','Mother','She is my mom','This is my mom','This is my mother'],
  'He is my father.':['My father','My dad','Dad','Father','He is my dad','This is my dad','This is my father'],
  'It is blond.':['Blond','His hair is blond','He has blond hair','He has got blond hair'],
  'On the bed.':['The cat is on the bed','It is on the bed','The cat’s on the bed'],
  'In the bowl.':['The fish is in the bowl','It is in the bowl','The fish’s in the bowl'],
  'In the bag.':['The book is in the bag','It is in the bag','The book’s in the bag'],
  'Yes, I do.':['Yes','I do'], 'No, I don’t.':['No','I do not','No I do not',"I don't"],
  'I have got some beans.':['Beans','Some beans','I have beans','I have got beans','I have some beans']
};
function talkAnswer(heard,choices,free,image){
  // Only the leading transcript may decide polarity, object, age or location.
  const got=spokenForm(heard[0]||'').replace(/\b(?:dont|don't)\b/g,'do not');
  if(!got)return null;
  const [first,second]=choices;
  if(free && first==='Yes, I do.'){
    const item=spokenForm(image);
    if(['it',item].some(x=>
      ['i like ','yes i like ','i love ','yes i love ','i really like '].some(prefix=>got===prefix+x)))return first;
    if(['it',item].some(x=>['i do not like ','no i do not like '].some(prefix=>got===prefix+x)))return second;
  }
  if(free && first==='I am fine.'){
    const mood=got.replace(/ (thanks|thank you)( and you)?$/,'').replace(/^i am /,'').replace(/^very /,'');
    if(['fine','good','great','well','okay','ok','wonderful'].includes(mood))return first;
    if(['happy'].includes(mood))return second;
    // A feeling outside the two examples should never highlight a different one.
    if(['excited','sad','tired','hungry','thirsty','sleepy','sick','angry','not happy','not good'].includes(mood))return 'other';
  }
  const match=choices.find(c=>[c,...(talkForms[c]||[])].some(s=>
    spokenForm(s).replace(/\b(?:dont|don't)\b/g,'do not')===got));
  // Birebir uymadıysa çocuk telaffuzuna esnek bak; seçenekler birbiriyle yarışır (en yakın olan seçilir)
  const forms=choices.flatMap(c=>[c,...(talkForms[c]||[])]);
  const near=match||choices.find(c=>[c,...(talkForms[c]||[])].some(s=>isMatch([heard[0]],{text:s,vocab:forms})));
  return near&&(free||near===first)?near:null;
}
function openTalk(ti){
  if(document.getElementById('talk'))return;
  const d=document.createElement('dialog'), tasks=conversations[ti];
  d.id='talk';d.lang='tr';d.setAttribute('aria-label','Pandayla konuş');document.body.append(d);
  let i=0,seq=0,independent=0;
  const pose=name=>{
    const img=d.querySelector('.talkPanda');
    if(img)img.src=PANDA_IMAGES[Access.p.motion?'idle':name];
  };
  const stop=()=>{seq++;Mic.stop();TTS.stop();Sfx.stop();};
  const close=()=>{
    stop();Clips.stopWarm();document.removeEventListener('visibilitychange',visibility);
    d.close();d.remove();
  };
  const visibility=()=>{if(document.hidden){stop();d.resetInput?.();}};
  document.addEventListener('visibilitychange',visibility);
  d.oncancel=e=>{e.preventDefault();close();};
  const draw=()=>{
    stop();
    const [image,question,tr,choices,free]=tasks[i];
    const trained=Store.get().talkPractice?.[ti]?.ready;
    let done=false,assisted=false,listening=false;
    const canSpeak=()=>Mic.usable()&&Mic.permitted();
    const challenge=trained && canSpeak() && !Access.p.tap;
    const role=question==='What is your name?'?'Panda rolündesin.':question==='How old are you?'?'Resimdeki çocuğun yaşını söyle.':'';
    d.innerHTML=`<header>Pandayla konuş · ${i+1}/${tasks.length}<button class="leave">Kapat</button></header>
      <div class="exchange"><img class="talkPanda" alt="Panda">${image==='My name is Panda.'?'':artHTML(WORD_INDEX[image].w)}<div><button class="hear" lang="en">${question}</button><small>${tr}</small></div></div>
      <div class="replies"></div><p role="status"></p><div class="talkTools"><button class="record"></button><button class="reveal">Seçenekleri göster</button><button class="advance" hidden>${i===tasks.length-1?'Bitir':'Sıradaki'}</button></div>`;
    const el=s=>d.querySelector(s),ask=el('.hear'),next=el('.advance'),info=el('p'),
      mic=el('.record'),reveal=el('.reveal'),list=el('.replies');
    ask.setAttribute('aria-label','Soruyu tekrar dinle: '+question);
    el('.leave').onclick=close;
    list.hidden=!!challenge;reveal.hidden=!challenge;
    const showChoices=()=>{list.hidden=false;reveal.hidden=true;};
    const reset=()=>{
      listening=false;mic.textContent='🎙 Söyle';mic.hidden=done||!canSpeak();
      if(mic.hidden)showChoices();
      pose(done?'happy':'encourage');
    };
    d.resetInput=()=>{reset();if(!done)info.textContent='Soruyu tekrar dinleyebilirsin.';};
    const speak=async text=>{
      stop();reset();const id=seq;
      await TTS.say(text);
      if(seq===id)pose(done?'happy':'idle');
    };
    ask.onclick=()=>speak(question);
    reveal.onclick=()=>{stop();reset();showChoices();info.textContent='Bir cevap seç.';};
    const response=answer=>{
      if(question==='What is your name?')return 'Nice to meet you.';
      if(question==='How are you?')return answer==='other'?'Thank you.':'Great job!';
      if(question==='Do you like milk?' && answer===choices[0])return 'I like milk.';
      if(question==='Where is the cat?'||question==='Where is the fish?'||question==='Where is the book?')return image;
      return i%2?'Well done!':'Great job!';
    };
    const correct=(answer,voice)=>{
      if(done)return;
      done=true;showChoices();
      if(voice&&!assisted)independent++;
      for(const b of list.children){b.disabled=true;b.classList.toggle('picked',b.textContent===answer);}
      info.textContent=voice?response(answer):'Dinle ve sen de söyle.';
      next.hidden=false;Haptics.play('success');
      speak(voice?response(answer):answer);Sfx.playSuccess();
    };
    for(const answer of shuffle(choices)){
      const b=document.createElement('button');b.lang='en';b.textContent=answer;list.append(b);
      b.onclick=()=>{
        if(done)return;
        if(free||answer===choices[0])return correct(answer,false);
        assisted=true;info.textContent='Resme bak ve soruyu tekrar dinle.';speak(question);Sfx.playTryAgain();
      };
    }
    mic.onclick=async()=>{
      if(done)return;
      stop();
      if(listening||!canSpeak()){reset();showChoices();info.textContent='Dokunarak cevaplayabilirsin.';return;}
      const id=seq;
      listening=true;mic.textContent='Durdur';info.textContent='Mikrofon açılıyor…';pose('listen');
      const r=await Mic.listen({text:choices[0],dialogMatch:heard=>talkAnswer(heard,choices,free,image)},()=>{
        if(seq===id)info.textContent='Dinliyorum… Şimdi söyle!';
      }).catch(()=>({err:'start-failed',heard:[]}));
      if(id!==seq||done)return;
      reset();
      const answer=!r.err&&talkAnswer(r.heard,choices,free,image);
      if(answer)return correct(answer,true);
      showChoices();
      if(r.err||!r.heard.length){
        info.textContent=mic.hidden?'Mikrofon kullanılamıyor. Bir cevap seç.':'Net duyamadım. Tekrar söyle veya dokun.';
        return;
      }
      assisted=true;info.textContent=free?'Bir örnek dinle, sonra kendi cevabını söyle.':'Birlikte deneyelim. Dinle ve tekrar söyle.';
      speak(choices[0]);
    };
    next.onclick=()=>{
      if(!done)return;
      if(++i<tasks.length)return draw();
      const data=Store.get().talkPractice||{};
      if(independent>=Math.ceil(tasks.length*.75))Store.set({talkPractice:{...data,[ti]:{ready:true}}});
      close();
    };
    reset();info.textContent=role||(free?'Kendi cevabını ver.':challenge?'Önce kendi cevabını söyle.':mic.hidden?'Resme göre cevap seç.':'Söyle veya cevaba dokun.');
    speak(question);
    Clips.ready.then(()=>{if(d.open&&d.contains(ask))Clips.warm([...choices,...choices.map(response),...(tasks[i+1]?[tasks[i+1][1]]:[])].map(t=>[t]));});
  };
  d.showModal();draw();
}


// Optional listening games. Activity results are separate from the lesson star economy.
const sceneGames = {
  school:{theme:0,name:'Okul bahçesi',items:['Teacher','School','Library','Playground','Pupil','Principal'],ask:'Duyduğun kişiyi veya yeri seç.'},
  weather:{theme:2,name:'Çocuk odası',items:['Umbrella','Gloves','T-shirt','Coat'],ask:'Hava durumuna uygun eşyayı seç.',
    lines:{Umbrella:'It is raining.',Gloves:'It is snowing.','T-shirt':'It is hot.',Coat:'It is cold.'}},
  family:{theme:3,name:'Aile salonu',items:['Mom','Dad','Sister','Brother','Grandmother','Grandfather'],ask:'Duyduğun aile üyesini seç.'},
  home:{theme:4,name:'Evde',items:['Cat','Bird','Book','Big Ball'],tr:'doğru yere taşı',
    lines:{Cat:'The cat is on the bed.',Bird:'The bird is on the tree.',Book:'The book is in the bag.','Big Ball':'The ball is on the table.'},
    targets:{Cat:'Bed',Bird:'Tree',Book:'Bag','Big Ball':'Table'}},
  market:{theme:5,name:'Market',items:['Apple','Banana','Carrot','Bread','Pear','Strawberry'],dest:'in the basket',tr:'sepete koy'},

  kitchen:{theme:5,name:'Mutfak',items:['Apple','Banana','Carrot','Bread','Pear','Strawberry'],dest:'on the plate',tr:'tabağa koy'},
  classroom:{theme:1,name:'Sınıf',items:['Book','Pencil','Eraser','Ruler','Notebook','Crayon'],dest:'in the bag',tr:'çantaya koy'}
};
function sceneLine(game,item,give){
  if(game.lines)return game.lines[item];
  if(game.ask)return item;
  return give ? 'Give me the '+item.toLowerCase()+', please.' : 'Put the '+item.toLowerCase()+' '+game.dest+'.';
}
function openScene(key){
  const game=sceneGames[key], d=document.createElement('dialog');
  d.id='playScene';d.className=key;d.lang='tr';d.setAttribute('aria-label',game.name+' oyunu');
  d.innerHTML=`<header><button class="exitScene">‹ Çık</button><strong>${game.name}</strong><span class="sceneCount"></span></header>
    <div class="scenePanda panda"></div><div class="sceneGoal"></div>
    <div class="scenePrompt"><button lang="en" class="repeatLine"></button><button class="sceneHelp">İpucu</button></div>
    <div class="sceneChoices"></div><div class="sceneStatus" role="status"></div>`;
  document.body.append(d);d.showModal();
  const el=s=>d.querySelector('.'+s);
  const panda=el('scenePanda'),goal=el('sceneGoal'),rack=el('sceneChoices'),status=el('sceneStatus');
  let order,index,first,locked=false,timer,turn=0;
  const close=()=>{turn++;clearTimeout(timer);TTS.stop();Sfx.stop();d.close();d.remove();};
  el('exitScene').onclick=close;
  d.oncancel=e=>{e.preventDefault();close();};
  const saved=Store.get().activities?.[key]?.pending;
  const pending=new Set(game.items.filter(n=>Array.isArray(saved)&&saved.includes(n)));
  let reviewing=false;
  function saveScene(completed=false){
    const records=Store.get().activities||{};
    const record={...records[key],pending:[...pending]};
    if(completed && !reviewing){
      record.rounds=(record.rounds||0)+1;
      record.best=Math.max(record.best||0,first);
    }
    Store.set({activities:{...records,[key]:record}});
  }
  function finish(){
    TTS.stop();Haptics.play('finish'); Sfx.playFanfare();Panda.set(panda,'happy');
    saveScene(true);
    rack.replaceChildren();goal.hidden=true;panda.classList.remove('activeGoal');
    el('scenePrompt').innerHTML='<strong>Harika! Turu tamamladın.</strong><small>İlk denemede ipucusuz: '+first+' / '+order.length+'</small><div class="sceneActions"><button class="reviewScene">Pekiştir · '+pending.size+' kelime</button><button class="replayScene">Tam tur</button></div>';
    el('reviewScene').hidden=!pending.size;
    el('reviewScene').onclick=()=>restart(true);
    el('replayScene').onclick=()=>restart();
    status.textContent=pending.size?'Birlikte bir kez daha deneyelim!':'Hepsini ipucusuz başardın!';
  }
  function restart(review=false){
    reviewing=review;
    order=shuffle(review?[...pending]:game.items);index=0;first=0;
    el('sceneCount').textContent='';
    d.querySelector('header strong').textContent=review?'Pekiştir':game.name;
    el('scenePrompt').innerHTML='<button lang="en" class="repeatLine"></button><button class="sceneHelp">İpucu</button>';
    draw();
  }
  function draw(){
    if(index===order.length)return finish();
    const ticket=++turn,name=order[index], give=!!game.ask || (!game.lines && key!=='market' && index%3===2);
    const word=WORD_INDEX[name].w,line=sceneLine(game,name,give);
    const zone=give?panda:goal;
    let assisted=false;
    locked=false;Panda.set(panda,'idle');
    el('sceneCount').textContent=(index+1)+' / '+order.length;
    panda.classList.toggle('activeGoal',give);goal.hidden=give;
    const target=game.targets?.[name];
    goal.innerHTML=target?artHTML(WORD_INDEX[target].w):key==='market'?'<span class="basket"></span>':key==='classroom'?artHTML(WORD_INDEX.Bag.w):'<span class="plate"></span>';
    const repeat=el('repeatLine'),help=el('sceneHelp');
    const valid=()=>d.open && ticket===turn && !locked;
    function flag(){
      assisted=true;
      if(!pending.has(name)){pending.add(name);saveScene();}
    }
    let voice=0;
    async function speak(text){
      const seq=++voice;
      if(Access.p.voice)Panda.set(panda,'speak');
      await TTS.say(text,{onUnavailable:()=>{if(valid() && voice===seq && text!==name && Access.p.voice)speak(name);}});
      if(valid() && voice===seq)Panda.set(panda,'idle');
    }
    const clue=()=>{
      if(!valid())return;
      flag();
      status.textContent=word.tr+' → '+(give?'Panda':target?WORD_INDEX[target].w.tr:key==='market'?'Sepet':key==='classroom'?'Çanta':'Tabak');
      rack.querySelector('[aria-label="'+name+'"]').classList.add('cue');
      speak(name);
    };
    repeat.textContent='🔊 '+line;
    repeat.onclick=()=>{if(valid())speak(line);};
    help.onclick=clue;
    status.textContent=game.ask||'Nesneye dokun veya '+(give?'pandaya ver.':game.tr+'.');
    rack.replaceChildren();
    function select(b,item){
      if(!valid())return false;
      if(item!==name){
        flag();Sfx.playTryAgain();Panda.set(panda,'encourage');
        status.textContent='Bir daha dinle. İstersen ipucuna dokun.';repeat.onclick();return false;
      }
      locked=true;if(!assisted){first++;if(pending.delete(name))saveScene();}
      rack.querySelectorAll('button').forEach(n=>n.dataset.locked='1');
      TTS.stop();Haptics.play('success'); Sfx.playSuccess();Panda.set(panda,'happy');
      status.textContent='✓ '+name+' · '+word.tr;
      flyTo(b,zone,.35);
      timer=setTimeout(()=>{if(d.open && ticket===turn){index++;draw();}},950);
      return true;
    }
    // A coat and gloves both work in snow or cold.
    const exclude=key==='weather'?{Coat:'Gloves',Gloves:'Coat',Umbrella:'Coat'}[name]:null;
    const options=shuffle([name,...shuffle(game.items.filter(s=>s!==name && s!==exclude)).slice(0,2)]);
    for(const item of options){
      const b=document.createElement('button');b.className='sceneItem';b.setAttribute('aria-label',item);
      b.innerHTML=artHTML(WORD_INDEX[item].w);rack.append(b);
      makeDraggable(b,{zone,pad:12,onTap:()=>select(b,item),onDrop:()=>select(b,item)});
      b.onclick=e=>{if(e.detail===0)select(b,item);};
    }
    repeat.onclick();
  }
  if(pending.size){
    Panda.set(panda,'idle');goal.hidden=true;
    el('scenePrompt').innerHTML='<strong>Birlikte tekrar edelim mi?</strong><div class="sceneActions"><button class="reviewScene">Pekiştir · '+pending.size+' kelime</button><button class="replayScene">Tam tur</button></div>';
    el('sceneCount').textContent=game.items.length+' kelime';
    status.textContent='İstersen tüm kelimelerle de oynayabilirsin.';
    el('reviewScene').onclick=()=>restart(true);
    el('replayScene').onclick=()=>restart();
  }else restart();
}

function renderMissions(ti) {
  $('#map').classList.remove('islands');
  document.querySelector('#lessonActions')?.remove();
  if(conversations[ti]){
    const b=document.createElement('button');
    b.id='startTalk';b.textContent='Pandayla konuş';
    b.onclick=()=>openTalk(ti);
    // Preload the first question while the child chooses an activity.
    Clips.ready.then(()=>{
      if(b.isConnected && !document.querySelector('dialog[open]') && b.closest('.screen.on'))
        Clips.warm([[conversations[ti][0][1]]]);
    });
    const actions=document.createElement('div');
    actions.id='lessonActions';actions.append(b);
    const build=document.createElement('button');
    build.id='buildSentence';build.textContent='Cümle kur';
    build.onclick=()=>openSentences(ti);actions.append(build);
    const keys=Object.keys(sceneGames).filter(k=>sceneGames[k].theme===ti),key=keys[0];
    if(key){
      const play=document.createElement('button');
      play.id='sceneLaunch';play.textContent=keys.length>1?'Market / Mutfak':sceneGames[key].name;
      play.onclick=()=>{
        if(keys.length===1)return openScene(key);
        const picker=document.createElement('dialog');
        picker.id='scenePicker';picker.setAttribute('aria-label','Oyun seç');
        picker.onclose=()=>picker.remove();
        for(const k of [...keys,null]){
          const option=document.createElement('button');
          option.textContent=k?sceneGames[k].name:'Vazgeç';
          option.onclick=()=>{picker.close();if(k)openScene(k);};
          picker.append(option);
        }
        document.body.append(picker);picker.showModal();
      };
      actions.append(play);
    }
    const round=reviewMission(studyDay(),ti);
    if(round){
      const focus=document.createElement('button');
      focus.id='focusReview';
      focus.textContent='Pekiştir · '+round.words.length;
      focus.setAttribute('aria-label','Pekiştir · '+round.words.length+' ifade, toplam '+round.total+' tekrar bekliyor');
      focus.onclick=()=>{Sfx.playTap();runMission(round);};
      actions.append(focus);
    }
    $('#levels').before(actions);
    if(typeof Ders!=='undefined')Ders.dersButton(ti);
  }
  $('#daily').hidden=true;
  const suggested=nextLesson(Store.get()).m.id;
  const th = LEVELS[ti], best = Store.get().best;
  $('#map').dataset.theme=ti;
  $('#mapTitle').innerHTML = `${th.icon} ${th.title} <small>${th.titleTr}</small>`;
  $('#backBtn').classList.remove('hide');
  $('#levels').innerHTML = th.missions.map((m, mi) => `
    <button data-theme="${ti}" class="lvl${suggested===m.id?" suggested":""}${best[m.id] ? ' played' : ''}" data-i="${mi}" style="--d:${mi * 50}ms">
      <div class="prev" aria-hidden="true">${artHTML(m.words[0])}</div>
      <b>${m.title}</b><i>${m.titleTr}</i>
      <div class="best">⭐ ${starLabel(m,best[m.id]||0)}</div>
    </button>`).join('');
  $('#levels').querySelectorAll('.lvl').forEach(b => b.onclick = () => { Sfx.playTap(); startLevel(ti, +b.dataset.i); });
  $('#levels').scrollTop = 0;
  show('map');
  const recommended=$('#levels .suggested');
  if(recommended) recommended.scrollIntoView({block:'nearest'});
}
function goMap() {
  RUN++; Clips.stopWarm(); Mic.stop(); Sfx.stop(); TTS.stop(); hideBubble(); $('#stageCard').classList.remove('show'); stageEl.replaceChildren();
  const theme=LEVEL?.theme ?? LEVEL?._t;
  if (theme != null) renderMissions(theme); else renderThemes();
  guideVoice('choose');
}
/** Sıradaki görev: aynı temada bir sonraki, yoksa sonraki temanın ilki */
function nextOf(ti, mi) {
  if (mi + 1 < LEVELS[ti].missions.length) return [ti, mi + 1];
  if (ti + 1 < LEVELS.length && LEVELS[ti+1] !== bonus) return [ti + 1, 0];
  return null;
}
async function showStageCard(s, t) {
  const c = $('#stageCard');
  c.querySelector('.ic').textContent = s.icon;
  c.querySelector('b').textContent = s.en;
  c.querySelector('i').textContent = s.tr;
  c.classList.add('show');
  if(!Access.p.mic && s.line==='speak'){
    c.querySelector('i').textContent='Kendin tekrar et';
    await wait(850);
  } else if(Access.p.tap && ['find','letters'].includes(s.line)) await wait(850);
  else await guide(s.line);
  await wait(300);
  if (alive(t)) c.classList.remove('show');
}

function startLevel(ti, mi) {
  const m = LEVELS[ti].missions[mi]; m._t = ti; m._m = mi;
  Store.set({lastLesson:m.id});
  return runMission(m);
}
function startReview(){return Focus.open();}
async function runMission(mission) {
  TTS.stop();
  const t = ++RUN; ReviewPlan.load(); ReviewPlan.attempts.clear(); skippedVoice.clear();
  LEVEL = mission;
  $('#game').dataset.theme=mission._t ?? 'review';
  const stages = LEVEL.focus ? Focus.stages(LEVEL) : LEVEL.practice ? [STAGES[2]] : LEVEL.review ? STAGES.slice(1) : STAGES;   // tekrarda Keşif yok
  runStars = 0; $('#starNum').textContent = 0;
  stageEl.innerHTML = ''; hint(''); setRounds(0, 0); hideBubble();
  $('#stages').innerHTML = stages.map((s, i) => `<div class="pill" data-i="${i}"><span class="ic">${s.icon}</span><span class="lbl">${s.tr}</span></div>`).join('');
  show('game');
  setPose('idle');
  if (LEVEL.review) { bubble('🔁'); await guide('review', 'encourage'); if (!alive(t)) return; }
  Clips.ready.then(() => alive(t) && Clips.warm([
    ...LEVEL.words.map(w=>[w.text]),
    ...Object.values(GUIDE).map(([en,tr])=>guideTr()?[tr,true]:[en]),
    ...(SETTINGS.sayTurkish?LEVEL.words.map(w=>[w.tr,true]):[]),
    ...(guideTr()?PRAISE.tr.map(x=>[x,true]):PRAISE.en.map(x=>[x])),
    ...LEVEL.words.map(w=>[spellOf(w)]),
  ]));
  for (let i = 0; i < stages.length; i++) {
    if (!alive(t)) return;
    document.querySelectorAll('.pill').forEach((p, k) => { p.classList.toggle('on', k === i); p.classList.toggle('done', k < i); });
    stageEl.innerHTML = ''; setRounds(0, 0); hint('');
    await showStageCard(stages[i], t);
    if (!alive(t)) return;
    await stages[i].fn(t);
    if (!alive(t)) return;
    await wait(300);
  }
  if (alive(t)) finishLevel(t);
}
async function finishLevel(t) {
  await wait(900); // son yıldızın uçması için
  if (!alive(t)) return;
  if (!LEVEL.practice) ReviewPlan.complete(LEVEL);
  if (!LEVEL.review && !LEVEL.practice) Store.setBest(LEVEL.id, runStars);
  $('#doneStars').textContent = runStars;
  $('#done h2').textContent=LEVEL.voiceOnly?'Say It':'You did it!';
  $('#done .tr').textContent=skippedVoice.size
    ? (Access.p.mic?'Atlanan ifade: ':'Mikrofonsuz pratik: ')+skippedVoice.size+' · İlerlemem’den tekrar dene'
    : LEVEL.voiceOnly?'Tanınan ifade: '+runStars+' / '+LEVEL.words.length:'Harika iş çıkardın!';
  if(LEVEL.focus){
    $('#done h2').textContent='Sana özel';
    $('#done .tr').textContent=Focus.finish(LEVEL);
  }
  $('#nextLvlBtn').style.display = LEVEL._t != null && nextOf(LEVEL._t, LEVEL._m) ? '' : 'none';
  $('#memBtn').style.display = !LEVEL.focus && !LEVEL.voiceOnly && LEVEL.words.length >= 4 ? '' : 'none';
  Panda.set($('#donePanda'), 'happy');
  show('done');
  if((LEVEL.focus||LEVEL.voiceOnly) && !runStars){Panda.set($('#donePanda'),'encourage');return;}
  Haptics.play('finish'); Sfx.playFanfare();
  const burst = () => alive(t) && confetti(innerWidth * (.3 + Math.random() * .5), innerHeight * (.25 + Math.random() * .3), 50);
  burst(); setTimeout(burst, 450); setTimeout(burst, 900);
  guideVoice('hooray');
}

/* =====================================================================
   BONUS: HAFIZA OYUNU — resim kartını yazısıyla eşleştir (yıldız saymaz)
   ===================================================================== */
async function startMemory() {
  const t = ++RUN, words = shuffle(LEVEL.words).slice(0, 4);
  $('#stages').innerHTML = `<div class="pill on"><span class="ic">🃏</span><span class="lbl">Memory</span></div>`;
  hint('Resmi ve yazısını eşleştir 🃏'); setRounds(0, 0); hideBubble();
  const cards = shuffle(words.flatMap((w, i) => [{ i, pic: true }, { i, pic: false }]));
  stageEl.innerHTML = `<div class="memory">${cards.map((c, k) => `<button class="mcard" data-k="${k}" style="--d:${k * 50}ms" aria-label="card">
      <div class="back">🐼</div><div class="front">${c.pic ? artHTML(words[c.i]) : words[c.i].text}</div></button>`).join('')}</div>`;
  show('game'); setPose('encourage');
  guide('memory', 'encourage');
  let open = [], matched = 0, lock = false;
  await new Promise(res => stageEl.querySelectorAll('.mcard').forEach(node => node.addEventListener('click', async () => {
    if (lock || node.classList.contains('open') || !alive(t)) return;
    const c = cards[node.dataset.k];
    Sfx.playCardPop(); node.classList.add('open'); open.push(node); gold(node);
    TTS.say(words[c.i].text);
    if (open.length < 2) return;
    const [a, b] = open; open = [];
    if (cards[a.dataset.k].i === cards[b.dataset.k].i) {
      a.classList.add('matched'); b.classList.add('matched'); matched++; Haptics.play('success');
      setPose('happy'); confetti(centerOf(b).x, centerOf(b).y, 24); Sfx.playCoin();
      if (matched === words.length) { lock = true; await wait(900); res(); }
    } else {
      lock = true; setPose('thinking'); Sfx.playTryAgain();
      await wait(1100); if (!alive(t)) return;
      a.classList.remove('open'); b.classList.remove('open'); lock = false; setPose('encourage');
    }
  })));
  if (!alive(t)) return;
  hint(''); setPose('happy'); Haptics.play('success'); Sfx.playSuccess();
  await guide('hooray', 'happy');
  if (!alive(t)) return;
  $('#memBtn').style.display = 'none';
  show('done');
}

/* =====================================================================
   BAŞLAT
   ===================================================================== */

function gold(node) {
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const p=centerOf(node);
  sparkle(p.x,p.y,7);
  node.animate([{filter:'none'},{filter:'drop-shadow(0 0 12px #ffbe14) brightness(1.08)',offset:.35},{filter:'none'}],{duration:580});
}
const Haptics={
  enabled:true, until:0, priority:0,
  patterns:{tap:38,card:52,success:[48,50,65],finish:[55,55,60,55,90]},
  play(kind){
    if(!this.enabled||document.hidden||typeof navigator.vibrate!=='function')return;
    const priority=kind==='finish'?3:kind==='success'?2:1;
    const now=performance.now();
    if(now<this.until && priority<=this.priority)return;
    const pattern=this.patterns[kind];
    try{
      if(navigator.vibrate(pattern)){
        this.until=now+[].concat(pattern).reduce((a,b)=>a+b,0);
        this.priority=priority;
      }
    }catch{}
  },
  mount(){
    if(typeof navigator.vibrate!=='function')return;
    this.enabled=!Store.get().vibrationOff;
    const button=document.createElement('button');
    button.id='vibrateBtn';button.className='round-btn';
    button.setAttribute('aria-label','Titreşim');
    const paint=()=>{
      button.setAttribute('aria-pressed',String(this.enabled));
      button.textContent=this.enabled?'📳':'📴';
      button.title=this.enabled?'Titreşim açık':'Titreşim kapalı';
    };
    button.onclick=()=>{
      this.enabled=!this.enabled;Store.set({vibrationOff:!this.enabled});paint();
      this.until=0;
      if(this.enabled)this.play('card');
      else try{navigator.vibrate(0);}catch{}
    };
    paint();$('#map .mute-btn').before(button);
  }
};

function installTouchFeedback() {
  const held = new Map();
  const release=e=>{
    const el=held.get(e.pointerId);
    if(!el)return;
    const tilt=el.style.getPropertyValue('--lean');
    el.classList.remove('squish');
    if(tilt && el.isConnected && !Access.p.motion && !reduced.matches && el.animate){
      el.animate([{rotate:tilt},{rotate:'0deg'}],{duration:350,easing:'cubic-bezier(.25,1.7,.45,1)'});
    }
    held.delete(e.pointerId);
  };
  for (const kind of ['pointerup','pointercancel','lostpointercapture']) document.addEventListener(kind,release,true);
  window.addEventListener('blur',()=>{for(const el of held.values())el.classList.remove('squish');held.clear()});
  document.addEventListener('animationstart',e=>{
    if(e.animationName!=='popIn'||!e.target.matches('.lvl,.card,.mcard,.opt')||!e.target.closest('.screen.on')) return;
    const i=Number.parseFloat(e.target.style.getPropertyValue('--d'))/50 || 0;
    Sfx.playCardPop(i,.055);
  });
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  document.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    if(Sfx.ctx?.state==='suspended') Sfx.init();
    const el = e.target.closest('button,.drag,.speak .hero,.lw-top .art');
    if (!el || el.disabled || el.dataset.locked) return;
    if(el.id!=='vibrateBtn' && !el.matches('.mcard.open')){
      const kind=el.matches('.drag,.lvl,.card,.mcard,.speak .hero')?'card':'tap';
      if(navigator.userActivation?.hasBeenActive===false && e.pointerType==='touch'){
        el.addEventListener('click',()=>Haptics.play(kind),{once:true});
      }else Haptics.play(kind);
    }
    if(Access.p.motion || reduced.matches) return;
    if(!el.matches('.drag')){
      release(e);
      if(el.matches('.lvl,.card,.speak .hero')){
        const r=el.getBoundingClientRect();
        const x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;
        el.style.setProperty('--lean',[-y,x,x*.12,Math.min(7,Math.hypot(x,y)*12)+'deg'].join(' '));
      }
      held.set(e.pointerId,el);el.classList.add('squish');
    }
    const size = Math.min(76,el.clientHeight,el.clientWidth);
    const flash = document.createElement('span');
    flash.className = 'gelFlash';
    flash.style.cssText = 'width:'+size+'px;height:'+size+'px;left:'+(e.clientX-size/2)+'px;top:'+(e.clientY-size/2)+'px';
    (el.closest('dialog[open]')||document.body).append(flash);
    setTimeout(()=>flash.remove(),380);
  }, {passive:true});
}
installTouchFeedback();
// Opening narration belongs only to the start screen.
function startGreeting(){
  const screen=$('#start'), panda=$('#startPanda'), note=$('#start .note');
  const voice=new Audio();
  voice.preload='auto';
  voice.src=Clips.map[Clips.key(GUIDE.hello[1],true)] || 'audio/panda/tr/a0b4d5d163e4.mp3';
  Access.welcome=voice; Access.audio(voice);
  const original=note.textContent;
  let closed=false, attempted=false, pending=false, timer;
  const visible=()=>!closed && !document.hidden && screen.classList.contains('on');
  function blocked(){
    pending=false;
    if(visible()) note.textContent='🔊 Karşılamayı dinlemek için pandaya dokun.';
  }
  function play(){
    if(!Access.p.voice || !visible() || pending || !voice.paused)return;
    attempted=true; pending=true;
    try { voice.play().catch(blocked); } catch { blocked(); }
  }
  function auto(){
    if(!attempted)play();
  }
  voice.onplaying=()=>{
    pending=false;
    if(!visible()){voice.pause();return;}
    note.textContent=original;
    if(PV.node===panda)PV.base='idle';
    PV.talk(!voice.muted,voice.playbackRate);
  };
  voice.onwaiting=()=>{if(!closed)PV.talk(false);};
  voice.onpause=voice.onended=()=>{pending=false;if(!closed)PV.talk(false);};
  voice.onerror=()=>{if(!closed){PV.talk(false);blocked();}};
  panda.setAttribute('role','button');
  panda.setAttribute('aria-label','Karşılamayı dinle');
  panda.tabIndex=0;
  panda.onclick=play;
  panda.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();play();}};
  const hide=()=>{if(document.hidden)voice.pause();else auto();};
  document.addEventListener('visibilitychange',hide);
  PV.startSpeech=auto;
  timer=setTimeout(auto,2200);
  return ()=>{
    Access.welcome=null;closed=true;clearTimeout(timer);PV.startSpeech=null;
    document.removeEventListener('visibilitychange',hide);
    panda.onclick=panda.onkeydown=null;
    voice.onwaiting=voice.onplaying=voice.onpause=voice.onended=voice.onerror=null;
    voice.pause();voice.removeAttribute('src');voice.load();
    clearTimeout(PV.talkOff);PV.talking=false;PV.pause();
  };
}

function init() {
  Learning.mount();
  Haptics.mount();
  Access.mount();
  const refreshDay=()=>{
    const map=$('#map');
    if(map.classList.contains('on') && $('#backBtn').classList.contains('hide') &&
        !document.hidden && +map.dataset.day!==studyDay()) renderThemes();
  };
  document.addEventListener('visibilitychange',refreshDay);
  window.addEventListener('pageshow',refreshDay);
  document.fonts?.ready.then(fitExplore);
  $('.logo').innerHTML = [...'PandaLingo'].map((ch, i) =>
    `<span style="color:${['#2f3a4a', '#5aaee8', '#46c167', '#ff7aa2', '#ffb627'][i % 5]};animation-delay:${i * .08}s">${ch}</span>`).join('');
  Panda.set($('#startPanda'),'idle');
  Panda.set(gamePanda(),'idle');

  if (new URLSearchParams(location.search).get('practice') === 'places') {
    $('#playBtn').textContent = '🎤 Söyle';
    $('#playBtn').setAttribute('aria-label','Söyle');
    $('#start .note').textContent = 'Okulun bölümleri • Mikrofon denemesi';
  }
  const stopGreeting=startGreeting();
  $('#playBtn').onclick = () => {
    stopGreeting();
    // Safari ses kilitlerini dokunma sırasında aç. İzin penceresi menüyü bekletmez.
    AudioSession.set('playback');
    try { Sfx.init(); Sfx.playTap(); } catch (_) {}
    try { TTS.unlock(); } catch (_) { TTS.ok = false; }
    try { Clips.unlock(); } catch (_) {}
    $('#playBtn').disabled = true;

    const lesson = new URLSearchParams(location.search).get('lesson');
    const id = new Map([['school','t1-school'],['intro','t1-name'],['pets','t5-pets'],['places','t1-places']]).get(lesson) || lesson;
    const ti = LEVELS.findIndex(t=>t.missions.some(m=>m.id===id && id));
    const activity=new URLSearchParams(location.search).get('scene');
    if (Object.hasOwn(sceneGames,activity)) {
      renderMissions(sceneGames[activity].theme);openScene(activity);
    } else if (ti >= 0) {
      startLevel(ti, LEVELS[ti].missions.findIndex(m=>m.id===id));
    } else if (new URLSearchParams(location.search).get('practice') === 'places') {
      const m = LEVELS[0].missions.find(m=>m.id==='t1-places');
      runMission({...m, practice:true, _t:0, _m:LEVELS[0].missions.indexOf(m)});
    } else {
      renderThemes();

    }
    $('#playBtn').disabled = false;
  };
  $('#homeBtn').onclick = () => { Sfx.playTap(); goMap(); };
  setMute(!!Store.get().sfxOff);
  document.querySelectorAll('.mute-btn').forEach(b => b.onclick = () => { setMute(!Sfx.muted()); Sfx.playTap(); });
  document.addEventListener('touchstart', () => {}, { passive: true });   // iOS: :active basma efekti
  $('#mapBtn').onclick = () => { Sfx.playTap(); goMap(); };
  $('#backBtn').onclick = () => { Sfx.playTap(); renderThemes(); };
  $('#againBtn').onclick = () => { Sfx.playTap(); LEVEL.practice || LEVEL.review ? runMission(LEVEL) : startLevel(LEVEL._t, LEVEL._m); };
  $('#memBtn').onclick = () => { Sfx.playTap(); startMemory(); };
  $('#nextLvlBtn').onclick = () => { Sfx.playTap(); const n = nextOf(LEVEL._t, LEVEL._m); if (n) startLevel(...n); };

  // kaydırma / yakınlaştırma kilidi
  ['gesturestart', 'gesturechange', 'dblclick'].forEach(ev => document.addEventListener(ev, e => e.preventDefault(), { passive: false }));
  document.addEventListener('touchmove', e => { if (e.touches.length > 1 || !e.target.closest('.drag, .scroll')) e.preventDefault(); }, { passive: false });
  document.addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('visibilitychange', () => { if (document.hidden) { Clips.stopWarm(); Mic.stop(); Sfx.stop(); TTS.stop(); PV.pause(); } else PV.resume(); });
  PV.init();

  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js', {updateViaCache:'none'}).catch(() => {});
}
init();

// Telefonda döndürme kilitliyse ekran hiç yatay olmaz: Android'de tam ekran + yatay kilit ile aç
(() => {
  const btn = document.getElementById('rotateBtn');
  const el = document.documentElement;
  const canLock = btn && el.requestFullscreen && screen.orientation && screen.orientation.lock;
  // iPhone/iPad yön kilitlenemez: dikey kilidin nasıl kapatılacağını göster
  if (!canLock) { const tip = document.getElementById('lockTip'); if (tip) tip.hidden = false; return; }
  btn.hidden = false;
  const portrait = () => matchMedia('(orientation:portrait) and (max-width:1100px)').matches;
  const goLandscape = async () => {
    try {
      if (!document.fullscreenElement) await el.requestFullscreen({ navigationUI: 'hide' });
      await screen.orientation.lock('landscape');
      return true;
    } catch (_) { return false; }
  };
  btn.onclick = async () => { if (!await goLandscape()) btn.textContent = 'Ayarlardan otomatik döndürmeyi aç'; };
  // Dik tutulan telefonda ilk dokunuşta kendiliğinden yatay tam ekrana geç (döndürme kilidi açık olsa bile)
  addEventListener('pointerup', () => { if (portrait()) goLandscape(); }, { once: true, capture: true });
})();

