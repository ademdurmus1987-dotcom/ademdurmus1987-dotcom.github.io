/* Soruların adil olması için el ile hazırlanan bilgiler. Denetim: tools/check-teach.js
   ALSO   Resmi başka bir söze de uyan kelimeler: aynı soruda yan yana çıkmaz
   FREE   Türkçede yer değiştirebilen öbekler: "Yatağın üstünde kedi" de doğrudur
   SWAP   İngilizcenin öteki doğru sıraları: "Please close the door" da doğrudur
   CAN    Ders bitince çocuğun yapabildiği şey: "Artık …sun!" ve veli panelinde "…"
   MOVES  Bedenle yapılan komutlar */

/* ---------- Resim ile söz ---------- */
const PIC = {
  kid: 'Hello,Good morning,Goodbye,Hi,name,boy,girl,friend,fine,thank you,student,kid,read a book,write,draw,stand up,sit down,listen,look,touch,head,face,body,happy,sad,tired,hungry,sleepy,angry,surprised,hot,cold,run,jump,swim,play,dance,sing,sister,brother,baby,family,tall,short,long hair,short hair,blond hair,dark hair,dad,son,daughter,thirsty,yummy',
  boy: 'Hello,Good morning,Hi,name,boy,friend,thank you,student,kid,read a book,write,draw,stand up,sit down,listen,look,touch,head,face,body,happy,sad,tired,hungry,sleepy,angry,surprised,hot,cold,run,jump,swim,play,dance,sing,brother,family,tall,short,short hair,dad,son,thirsty,yummy',
  girl: 'Goodbye,name,girl,fine,thank you,play,sister,family,long hair,blond hair,dark hair,daughter,friend',
  grown: 'Welcome,teacher,principal,mother,father,grandmother,grandfather,handsome,dad,tall,short,son,daughter,family',
  bag: 'Hello,Goodbye,Hi,fine,name,friend,thank you,student,stand up,listen,look,touch,happy,sad,tired,hungry,sleepy,angry,surprised,sister,brother,tall,short,in the bag',
  pet: 'cat,dog,bird,beak,fish,rabbit,turtle,goldfish,on the bed,in the bowl,on the tree,butterfly',
  beast: 'cat,dog,bird,fish,rabbit,turtle,goldfish,pet,on the bed,in the bowl,on the tree,lion,elephant,monkey',
  winter: 'cold,It\'s snowing,hat,scarf,coat,gloves',
  food: 'bread,egg,chicken,meat,cake,apple,banana,oranges,strawberry,pear,grapes,watermelon,cherry,breakfast,lunch,dinner,milk,water,tea,coffee,canteen,tomato,cucumber,potato,carrot,pepper,beans,lettuce,spinach,broccoli,garlic,cauliflower,courgette',
  green: 'garden,park,playground,on the tree,zoo,house,school,balcony',
};
PIC.all = [PIC.kid, PIC.grown].join();
/** Sorulan söz → resmi ona da uyduğu için seçenek olamayacak sözler (küme adı: @ad) */
const ALSO = Object.fromEntries(Object.entries({
  Hello: 'Hi,Goodbye,Welcome,kid,student,monkey,robot', Hi: 'Hello,Goodbye,Welcome,kid,student,monkey,robot', Goodbye: 'Hello,Hi,Welcome,kid,student,monkey,robot', Welcome: 'Hello,Hi,Goodbye,kid,mother,robot,monkey',
  'Good morning': 'sleepy,breakfast,sun,bedroom', name: 'friend,thank you', boy: '@boy', girl: '@girl', friend: 'name,thank you,play,family,son,daughter,dad', fine: 'happy,yummy,handsome,Welcome', 'thank you': 'friend,name,gift',
  teacher: 'principal,mother,grandmother,classroom', student: '@kid', principal: 'teacher,mother', school: 'house,classroom,library', classroom: 'teacher,student,board,desk,lunch hall,teachers\' room', library: 'bookcase,read a book,book,teachers\' room', garden: 'park,tree,flower,playground,balcony,zoo',
  canteen: 'lunch hall,lunch,dining room,kitchen,classroom', playground: 'park,garden,play', gym: 'playground,run', 'teachers\' room': 'living room,sofa,library', kid: '@kid', 'lunch hall': 'canteen,lunch,dining room,classroom', 'read a book': 'student,book,library,open', write: 'draw,student,notebook,pencil',
  pencil: 'coloured pencils,write,draw,crayon', bag: '@bag', book: 'open,close,read a book,library,bookcase,student,in the bag,write,principal,teacher,notebook', chair: 'sit down,student,write,draw,classroom,dining room,canteen,lunch hall,teachers\' room', desk: 'table,student,classroom,write,draw,coffee table,teachers\' room', board: 'classroom,teacher,smart board',
  'stand up': 'Hello,Hi,Goodbye,boy,girl,friend,kid,body,tall,short,sing,dance,jump,run,teacher,student,handsome', 'sit down': 'student,write,draw,read a book,chair,play', listen: 'ear,touch', look: 'eye,glasses', open: 'read a book,book,notebook', close: 'door,window,book,notebook,bag', door: 'house,school,balcony,dollhouse,classroom', window: 'house,school,living room,bedroom,dining room,classroom,library,balcony,Good morning,dollhouse,teachers\' room,lunch hall,canteen,gym,kitchen',
  notebook: 'book,open,close,write,student', crayon: 'coloured pencils,draw,pencil', computer: 'smart board,tablet', tablet: 'smart board,computer', 'smart board': 'board,computer,tablet,classroom', bookcase: 'library,teachers\' room,classroom,book,living room', clock: 'school,wall', wall: 'house,clock', 'coloured pencils': 'draw,pencil,crayon', chalk: 'board,white', white: 'chalk,cloud,egg,milk', draw: 'write,student,coloured pencils', orange: 'oranges', black: 'dark hair,handsome',
  eye: '@all,whiskers', nose: '@all,whiskers', ear: '@all', mouth: '@all,whiskers', hand: '@all,arm,gloves', foot: 'leg,body,shoes,@boy', arm: '@all', leg: '@all', head: '@all', hair: '@all', face: '@all', body: 'boy,girl,kid,friend,stand up,sit down,tall,short,run,jump,dance,sing,student,teacher,read a book,baby,swim,Goodbye,play,dad', touch: 'nose,listen,look,sleepy,hungry,thirsty,hand,hot',
  'T-shirt': '@boy', trousers: '@boy,@grown', shoes: '@kid,leg', hat: '@kid,It\'s snowing', dress: '@girl', socks: 'leg,shoes,@kid', coat: 'cold,body,It\'s raining,touch', scarf: 'cold,It\'s snowing', glasses: 'teacher,principal,grandmother,grandfather,dad,swim,look', gloves: 'cold,hand', umbrella: 'It\'s raining',
  tired: 'sleepy,hot', sleepy: 'tired,Good morning', hungry: 'thirsty,yummy', sad: 'tired,hot,cold', hot: 'sun,tired,sad', cold: '@winter,sad', 'It\'s raining': 'umbrella,coat,cloud,cold', 'It\'s snowing': '@winter', jump: 'dance,happy', play: 'dance,jump,friend,sister,brother,puzzle', dance: 'jump,happy', sing: 'happy,dance',
  mother: 'Welcome,family,son,teacher,principal,long hair,dark hair', father: 'dad,family,daughter,tall,short,handsome,short hair,teacher', sister: '@girl', brother: '@boy', baby: 'family', family: 'son,daughter,dad,tall,short,mother,father', big: 'tall,elephant,tree,house,school,bus', small: 'short,baby', tall: 'big,father,dad,long hair', short: 'small,short hair,baby',
  'long hair': '@girl,mother,Welcome,hair', 'short hair': '@boy,father,handsome,tall,hair,grandfather,grandmother,baby', 'blond hair': 'short hair,long hair,hair', 'dark hair': 'long hair,hair,handsome,girl,sister,daughter,mother,father,boy,brother,principal,teacher,Welcome,kid,fine,friend,name,thank you,happy,face,head,student,dad,son,family,tall,short,body', handsome: '@boy,father', dad: 'father,family,tall,short,daughter,son,handsome', son: '@boy', daughter: '@girl', puzzle: 'play',
  house: 'dollhouse,school', bedroom: 'bed,dollhouse,Good morning,on the bed', bathroom: 'dollhouse', kitchen: 'canteen,dollhouse,lunch hall', 'living room': 'sofa,dollhouse,coffee table,teachers\' room', 'dining room': 'table,lunch hall,canteen,dinner,dollhouse', bed: 'on the bed,bedroom,Good morning,dollhouse', table: 'coffee table,desk,dining room,draw,living room,lunch hall,canteen,teachers\' room', sofa: 'teachers\' room,living room,dollhouse', lamp: 'bedroom,living room,teachers\' room,dining room,dollhouse',
  cat: 'on the bed,whiskers,tail,paw', dog: 'pet', bird: 'on the tree,beak,claw', fish: 'goldfish,in the bowl', goldfish: 'fish,in the bowl', pet: '@pet', tail: '@beast,beak', paw: '@beast,claw,teddy bear', beak: 'bird,on the tree,claw', whiskers: '@beast', claw: 'paw,bird,beak,on the tree', 'on the bed': 'Good morning,bed,bedroom,cat', 'in the bowl': 'fish,goldfish', 'on the tree': 'tree,bird,park,garden', 'in the bag': 'bag,book', dollhouse: 'house', 'coffee table': 'table,living room,coffee,desk,teachers\' room',
  oranges: 'orange,yummy', strawberry: 'cherry', cucumber: 'courgette', courgette: 'cucumber', water: 'thirsty,It\'s raining', tea: 'coffee,coffee table', coffee: 'tea,coffee table,breakfast', bread: 'breakfast,lunch', egg: 'breakfast', chicken: 'dinner', meat: 'chicken,dinner', breakfast: 'egg,bread', lunch: 'canteen,lunch hall,bread', dinner: 'chicken,meat', park: 'garden,playground,tree,on the tree,zoo', zoo: 'park',
  sun: 'hot,Good morning,breakfast,lunch', tree: '@green', flower: '@green,dining room,living room', cloud: 'It\'s raining', thirsty: 'hungry,yummy,water,milk', yummy: '@food,hungry,happy,oranges', lettuce: 'spinach,cauliflower', spinach: 'lettuce', broccoli: 'cauliflower', cauliflower: 'broccoli,lettuce',
}).map(([w, x]) => [w, new Set(x.split(',').flatMap(y => y[0] === '@' ? PIC[y.slice(1)].split(',') : y).filter(y => y !== w))]));
/** Duygu sorulunca başka insan resmi gelmez: gülen her çocuk "mutlu"dur */
const FEEL = ['happy', 'sad', 'tired', 'hungry', 'sleepy', 'angry', 'surprised'];
FEEL.forEach(w => PIC.all.split(',').forEach(p => FEEL.includes(p) || (ALSO[w] ||= new Set()).add(p)));
/** Resmi neredeyse aynı olanlar: iki yönde de hiç yan yana gelmez */
const TWIN = `Hello,Hi,Goodbye,Welcome|fish,goldfish|pet,dog|big,tall|small,short|kid,boy|father,dad|dad,son|dad,daughter|long hair,blond hair|long hair,dark hair|short hair,blond hair|dark hair,handsome|cucumber,courgette|lunch hall,canteen|coffee,coffee table`.split('|').map(g => g.split(','));
/** Kolay karışanlar: yalnızca aynı dersin kelimesiyse yan yana gelir */
const CLASH = `student,boy,Hi,friend,girl,Hello,Goodbye,fine,thank you,name,listen,look,Welcome|pet,dog|goldfish,fish,in the bowl|board,classroom|head,face,touch,hair,boy,nose,mouth,ear,eye|mother,sister,family,grandmother,long hair,Welcome,principal,teacher|father,brother,short hair,boy|bag,in the bag|cat,on the bed,bed|tree,tall,short,on the tree,park|orange,oranges|open,close,book,notebook|bedroom,bed,house|glasses,grandmother,grandfather|big,small|sit down,stand up,chair|tail,cat,whiskers,paw|happy,tired,hungry,boy,surprised|lunch,breakfast,dinner,canteen|bird,on the tree,beak|hot,sun,tired,sad|cold,hat,coat,scarf,gloves|It's raining,umbrella,coat,cloud|It's snowing,cold,hat,scarf|thirsty,water,milk,hungry,yummy,mouth,boy|yummy,oranges,hungry,happy,boy|kid,boy,student,friend,Hi,Hello,Goodbye,happy,body,brother,son|lunch hall,canteen,lunch,classroom|read a book,book,student,library|write,draw,pencil,desk,student|draw,crayon,coloured pencils,table|coloured pencils,pencil,crayon|chalk,board,white|bookcase,book,library|smart board,board,computer,tablet|wall,house|run,jump,dance,sing,play,happy,boy,body|play,friend,puzzle,girl|dad,son,daughter,father,mother,family,brother,sister,boy,girl,teacher,baby,grandfather|handsome,father,dad,brother,short hair,happy,hair,teacher,principal|blond hair,dark hair,long hair,short hair,hair,girl,sister,face,head,mother|doorbell,door|dollhouse,house,bedroom|coffee table,table,coffee,living room,desk|claw,paw,bird,beak,tail|coffee,breakfast,tea|lettuce,spinach,broccoli|pepper,tomato|cauliflower,broccoli|black,dark hair`.split('|').map(g => g.split(','));
/** "asked" sorulurken "pic" resmi de doğru sayılır mı? */
const alsoRight = (asked, pic) => !!ALSO[asked]?.has(pic) || TWIN.some(g => g.includes(asked) && g.includes(pic));
/** İlk harf yalnızca söylendiği gibi yazılan sözlerde sorulur: "eye", "one" ya da "shoes" çocuğu yanıltır */
const FIRST_OK = w => /^[a-zA-Z]{3,9}$/.test(w) && ((/^[bcdfghjklmnprstwyz]/i.test(w) && !/^(ch|sh|th|wr|kn|wh|gy|ph)/i.test(w)) || ['egg', 'elephant', 'orange', 'oranges', 'arm', 'open'].includes(w));
/** Sesi aynı ya da çok yakın harfler aynı soruda bulunmaz ("cat" için k) */
const NEAR_LETTER = { c: 'ksqg', k: 'cqg', g: 'jck', j: 'gc', s: 'cz', z: 's', v: 'w', w: 'v', y: 'ie', e: 'aiou', o: 'aeiu', a: 'eiou' };

/* ---------- Öteki doğru sıralar ---------- */
const FREE = `Merhaba|Panda/Günaydın|öğretmenim/Senin adın|ne=Adın|ne senin=Adın|ne/Benim adım|Panda/Tanıştığımıza|memnun oldum/İyiyim|teşekkür ederim/Hoşça kal|Pazartesi görüşürüz=Hoşça kal|görüşürüz Pazartesi/Çocuklar|yemekhanede/Ben|adımı|yazarım
Ben|moru|severim/Öğretmeni|dinle/Kitabı|aç/Kapıyı|kapat lütfen=Kapıyı|kapat/Pencereyi|aç/Üç kurşun kalem|görüyorum/On iki sandalye|görüyorum/Yapıştırıcıyı|alabilir miyim lütfen=Yapıştırıcıyı|alabilir miyim/Saat|duvarda/Akıllı tahtaya|bak
Yüzünü|yıka/Burnuna|dokun/Başına|dokun/Kulağına|dokun/Ağzına|dokun/Montunu|giy/Şemsiyem|nerede/Hava soğuk|Montunu giy=Hava soğuk|giy Montunu/Yağmur yağıyor|Şemsiyem nerede=Yağmur yağıyor|nerede Şemsiyem
Ailemi|seviyorum/Doğum günün|kutlu olsun/Bu hediye|senin için/Babamı|seviyorum
Annem|oturma odasında/Balkon çok güzel=Balkon güzel/Odamda|bir lamba|var/Kedinin|uzun bir kuyruğu|var=Kedinin|bir uzun kuyruğu|var/Kuşun|sarı bir gagası|var=Kuşun|bir sarı gagası|var/Kedi|yatağın üstünde/Balık|kâsenin içinde/Top|masanın üstünde/Kitap|çantanın içinde/Sehpa|oturma odasında/Oyuncak evimi|seviyorum/Kuşun|büyük pençeleri|var
Ben|bir yumurta|yerim/Hadi|parka|gidelim/Hayvanat bahçesinde|bir aslan|var/Bir kelebek|görüyorum/Nefis|Çok lezzetli`;
const SWAP = {
  'hello panda': ['Panda Hello'], 'good morning teacher': ['teacher Good morning'], 'my name is panda': ['Panda is my name'], 'i am fine thank you': ['thank you I am fine'], 'goodbye see you on monday': ['See you on Monday Goodbye'],
  'stand up please': ['please Stand up'], 'close the door please': ['please Close the door'], 'can i have the glue please': ['please Can I have the glue', 'Can I please have the glue'], 'the number is fifteen': ['fifteen is The number'], 'the number is sixteen': ['sixteen is The number'],
  'put on your coat': ['Put your coat on'], "it's cold put on your coat": ["Put on your coat It's cold", "It's cold Put your coat on", "Put your coat on It's cold"], "it's raining where is my umbrella": ["Where is my umbrella It's raining"],
  'there is a lamp in my room': ['in my room There is a lamp'], 'there is a lion in the zoo': ['in the zoo There is a lion'], "yummy it's delicious": ["It's delicious Yummy"],
};
const Orders = {
  low: t => t.replace(/[.,!?…“”"]/g, '').toLocaleLowerCase('tr').split(/\s+/).filter(Boolean).join(' '),
  /** 'a|b=c' → [['a','b'],['c']] ; anahtar: düz cümle */
  T: null, table() { return this.T ||= new Map(FREE.split(/[\/\n]/).map(x => { const P = x.split('=').map(p => p.split('|').map(this.low)); return [P[0].join(' '), P]; })); },
  perms: a => a.length < 2 ? [a] : a.flatMap((x, i) => Orders.perms([...a.slice(0, i), ...a.slice(i + 1)]).map(r => [x, ...r])),
  /** Listede yoksa: "Bu|benim okulum", "Benim|iki kitabım|var", "Hadi|çizelim". Kalanlar tek sıralıdır ("Kırmızı kitap" başka anlama gelir) */
  parts(k) { const T = k.split(' '), a = T.length > 1 && /^(bu|o|ben|benim|onun|bugün|hadi)$/.test(T[0]) ? [T.shift()] : [], z = T.length > 1 && T.at(-1) === 'var' ? [T.pop()] : []; return [...a, T.join(' '), ...z]; },
  /** Türkçede söylenmese de olan sözler: "(Benim) iki kitabım var" */
  drop(k) { const T = k.split(' '), out = [k]; T.forEach((x, i) => { if (/^(ben|benim|onun|bir)$/.test(x) && T[i - 1] !== 'on' && T.length > 1) out.push(...this.drop([...T.slice(0, i), ...T.slice(i + 1)].join(' '))); }); return out; },
  /** Kabul edilen bütün dizilişler, küçük harfli */
  of(en, tr, toEn, exact) {
    if (toEn) return [this.low(en), ...(exact ? [] : (SWAP[partKey(en)] || []).map(this.low))];
    const k = this.low(tr), please = /(^| )lütfen( |$)/.test(k), bare = x => x.replace(/(^| )lütfen(?= |$)/, '').trim(), all = new Set();
    for (const P of this.table().get(k) || [this.parts(k)]) for (const p of this.perms(P)) for (const x of this.drop(p.join(' '))) {
      if (!please) { all.add(x); continue; }
      const T = bare(x).split(' '); for (let i = 0; i <= T.length; i++) if (!/^m[iıuü](yim)?$/.test(T[i] || '')) all.add([...T.slice(0, i), 'lütfen', ...T.slice(i)].join(' ')); // lütfen her yere gelir, "alabilir miyim"in arasına girmez
    }
    return [k, ...[...all].filter(x => x !== k)];
  },
};

/* ---------- Ne yapabiliyor? ---------- */
const CAN = {
  u1l1: 'İngilizce selam verip vedalaşabiliyor', u1l2: 'İngilizce kendini tanıtabiliyor', u1l3: 'İngilizce “Nasılsın?” sorusuna cevap verebiliyor', u1l4: 'okuldaki kişileri İngilizce söyleyebiliyor', u1l5: 'okulunu İngilizce tanıtabiliyor', u1l6: 'okulda nerede olduğunu İngilizce söyleyebiliyor', u1l7: 'pazartesiden perşembeye günleri İngilizce söyleyebiliyor', u1l8: 'haftanın yedi gününü İngilizce söyleyebiliyor', u1l10: 'okulda ne yaptığını İngilizce söyleyebiliyor',
  u2l1: '“Bu nedir?” sorusuna İngilizce cevap verebiliyor', u2l2: 'silgi, sıra, cetvel ve tahtayı İngilizce söyleyebiliyor', u2l3: 'kırmızı, mavi, sarı ve yeşili İngilizce söyleyebiliyor', u2l4: 'eşyaların rengini İngilizce söyleyebiliyor', u2l5: 'İngilizce “kalk, otur, dinle, bak” sözlerini anlayabiliyor', u2l6: 'İngilizce “aç” ve “kapat” diyebiliyor', u2l7: 'İngilizce beşe kadar sayabiliyor', u2l8: 'İngilizce ona kadar sayıp yaşını söyleyebiliyor', u2l9: 'İngilizce on beşe kadar sayabiliyor', u2l10: 'İngilizce yirmiye kadar sayabiliyor', u2l11: 'kalem kutusundakileri İngilizce söyleyebiliyor', u2l12: 'bir şeyi İngilizce, kibarca isteyebiliyor', u2l13: 'sınıftaki eşyaların yerini İngilizce söyleyebiliyor', u2l14: 'arkadaşına İngilizce “Hadi çizelim!” diyebiliyor',
  u3l1: 'gözünü, burnunu, kulağını ve ağzını İngilizce söyleyebiliyor', u3l2: 'elini, ayağını, kolunu ve bacağını İngilizce söyleyebiliyor', u3l3: 'başını, saçını ve yüzünü İngilizce söyleyebiliyor', u3l4: '“Burnuna dokun!” gibi İngilizce sözleri anlayabiliyor', u3l5: 'giysilerini İngilizce söyleyebiliyor', u3l6: '“Montunu giy!” gibi İngilizce sözleri anlayabiliyor', u3l7: 'İngilizce “Şemsiyem nerede?” diye sorabiliyor', u3l8: 'nasıl hissettiğini İngilizce söyleyebiliyor', u3l9: 'uykulu ya da kızgın olduğunu İngilizce söyleyebiliyor', u3l10: 'İngilizce “Neyin var?” sorusuna cevap verebiliyor', u3l11: 'havanın nasıl olduğunu İngilizce söyleyebiliyor', u3l12: 'neler yapabildiğini İngilizce söyleyebiliyor',
  u4l1: 'anne, baba ve kardeşleri İngilizce tanıtabiliyor', u4l2: 'büyükanne ve büyükbabayı İngilizce tanıtabiliyor', u4l3: 'büyük, küçük, uzun ve kısayı İngilizce söyleyebiliyor', u4l4: 'birinin saçını ve gözlüğünü İngilizce anlatabiliyor', u4l5: 'oyuncaklarını İngilizce söyleyebiliyor', u4l6: 'İngilizce doğum günü kutlayabiliyor', u4l7: '“O kim?” sorusuna İngilizce cevap verebiliyor', u4l8: 'birinin saç rengini İngilizce söyleyebiliyor',
  u5l1: 'evin odalarını İngilizce söyleyebiliyor', u5l2: 'birinin hangi odada olduğunu İngilizce söyleyebiliyor', u5l3: 'ev eşyalarını İngilizce söyleyebiliyor', u5l4: 'evcil hayvanını İngilizce anlatabiliyor', u5l5: 'hayvanların rengini İngilizce söyleyebiliyor', u5l6: 'kuyruk, pati ve gagayı İngilizce söyleyebiliyor', u5l7: 'bir şeyin nerede olduğunu İngilizce söyleyebiliyor', u5l8: 'neleri sevdiğini İngilizce söyleyebiliyor', u5l9: 'arkadaşını İngilizce dansa çağırabiliyor',
  u6l1: 'hangi meyveyi sevdiğini İngilizce söyleyebiliyor', u6l2: 'sekiz meyvenin İngilizcesini söyleyebiliyor', u6l3: 'neyi sevmediğini İngilizce söyleyebiliyor', u6l4: 'İngilizce su, süt ve çay isteyebiliyor', u6l5: 'yiyecekleri İngilizce söyleyebiliyor', u6l6: 'kahvaltı, öğle ve akşam yemeğini İngilizce söyleyebiliyor', u6l7: 'arkadaşını İngilizce parka çağırabiliyor', u6l8: 'yabani hayvanları İngilizce söyleyebiliyor', u6l9: 'doğada gördüklerini İngilizce söyleyebiliyor', u6l10: 'İngilizce “Sever misin?” sorusuna cevap verebiliyor', u6l11: 'pazarda istediğini İngilizce söyleyebiliyor', u6l12: 'on iki sebzenin İngilizcesini söyleyebiliyor',
};

/* ---------- Kalk ve yap ---------- */
/** [söz, Türkçesi, resim, Panda'nın hareketi]. Yalnızca öğrendikleri sorulur */
const MOVES = [
  ['stand up', 'Ayağa kalk', 'feel13', 'cheer'], ['sit down', 'Otur', 'feel12', 'idle'], ['listen', 'Dinle', 'feel14', 'listen'], ['look', 'Bak', 'feel15', 'think'], ['jump', 'Zıpla', 'moves1', 'happy'], ['run', 'Koş', 'moves0', 'happy'], ['dance', 'Dans et', 'moves3', 'dance'],
  ['Touch your nose.', 'Burnuna dokun', 'touch1', 'point'], ['Touch your head.', 'Başına dokun', 'touch0', 'point'], ['Touch your ear.', 'Kulağına dokun', 'touch2', 'point'], ['Touch your mouth.', 'Ağzına dokun', 'touch4', 'point'],
];
if (typeof module !== 'undefined') module.exports = { ALSO, TWIN, CLASH, FREE, SWAP, Orders, CAN, MOVES, FEEL };
