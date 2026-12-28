/* Soruların adil olması için el ile hazırlanan bilgiler. Denetim: tools/check-teach.js
   ALSO   Resmi başka bir söze de uyan kelimeler: aynı soruda yan yana çıkmaz
   ALT    Normal sıradan başka, öğretmenin de doğru sayacağı söylenişler: "Lütfen kapıyı kapat", "Please close the door"
   SORTS  Cümle parçalarının türü, TOPICS konusu: fazladan taş cevaptaki taşa benzer
   CAN    Ders bitince çocuğun yapabildiği şey: "Artık …sun!" ve veli panelinde "…"
   MOVES  Bedenle yapılan komutlar */

/* ---------- Resim ile söz ---------- */
const PIC = {
  kid: 'Hello,Good morning,Goodbye,Hi,name,boy,girl,friend,fine,thank you,pupil,kid,read a book,write,draw,stand up,sit down,listen,look,touch,head,face,body,happy,sad,tired,hungry,sleepy,angry,surprised,hot,cold,run,jump,swim,play,dance,sing,sister,brother,baby,family,tall,short,long hair,short hair,blond hair,dark hair,dad,son,daughter,thirsty,yummy',
  boy: 'Hello,Good morning,Hi,name,boy,friend,thank you,pupil,kid,read a book,write,draw,stand up,sit down,listen,look,touch,head,face,body,happy,sad,tired,hungry,sleepy,angry,surprised,hot,cold,run,jump,swim,play,dance,sing,brother,family,tall,short,short hair,dad,son,thirsty,yummy',
  girl: 'Goodbye,name,girl,fine,thank you,play,sister,family,long hair,blond hair,dark hair,daughter,friend',
  grown: 'Welcome,teacher,headmaster,mother,father,grandmother,grandfather,handsome,dad,tall,short,son,daughter,family',
  bag: 'Hello,Goodbye,Hi,fine,name,friend,thank you,pupil,stand up,listen,look,touch,happy,sad,tired,hungry,sleepy,angry,surprised,sister,brother,tall,short,in the bag',
  pet: 'cat,dog,bird,beak,fish,rabbit,turtle,goldfish,on the bed,in the bowl,in the tree,butterfly',
  beast: 'cat,dog,bird,fish,rabbit,turtle,goldfish,pet,on the bed,in the bowl,in the tree,lion,elephant,monkey',
  winter: 'cold,It\'s snowing,hat,scarf,coat,gloves',
  food: 'bread,egg,chicken,meat,cake,apple,banana,oranges,strawberry,pear,grapes,watermelon,cherry,breakfast,lunch,dinner,milk,water,tea,coffee,canteen,tomato,cucumber,potato,carrot,pepper,beans,lettuce,spinach,broccoli,garlic,cauliflower,courgette',
  green: 'garden,park,playground,in the tree,zoo,house,school,balcony',
};
PIC.all = [PIC.kid, PIC.grown].join();
/** Sorulan söz → resmi ona da uyduğu için seçenek olamayacak sözler (küme adı: @ad) */
const ALSO = Object.fromEntries(Object.entries({
  Hello: 'Hi,Goodbye,Welcome,kid,pupil,monkey,robot', Hi: 'Hello,Goodbye,Welcome,kid,pupil,monkey,robot', Goodbye: 'Hello,Hi,Welcome,kid,pupil,monkey,robot', Welcome: 'Hello,Hi,Goodbye,kid,mother,robot,monkey',
  'Good morning': 'sleepy,breakfast,sun,bedroom', name: 'friend,thank you', boy: '@boy', girl: '@girl', friend: 'name,thank you,play,family,son,daughter,dad', fine: 'happy,yummy,handsome,Welcome', 'thank you': 'friend,name,gift',
  teacher: 'headmaster,mother,grandmother,classroom', pupil: '@kid', headmaster: 'teacher,father,dad,handsome,short hair', school: 'house,classroom,library', classroom: 'teacher,pupil,board,desk,lunch hall,teachers\' room', library: 'bookcase,read a book,book,teachers\' room', garden: 'park,tree,flower,playground,balcony,zoo',
  canteen: 'lunch hall,lunch,dining room,kitchen,classroom', playground: 'park,garden,play', 'sports hall': 'playground,run', 'teachers\' room': 'sitting room,sofa,library', kid: '@kid', 'lunch hall': 'canteen,lunch,dining room,classroom', 'read a book': 'pupil,book,library,open', write: 'draw,pupil,notebook,pencil',
  pencil: 'coloured pencils,write,draw,crayon', bag: '@bag', book: 'open,close,read a book,library,bookcase,pupil,in the bag,write,teacher,notebook', chair: 'sit down,pupil,write,draw,classroom,dining room,canteen,lunch hall,teachers\' room', desk: 'table,pupil,classroom,write,draw,coffee table,teachers\' room', board: 'classroom,teacher,smart board',
  'stand up': 'Hello,Hi,Goodbye,boy,girl,friend,kid,body,tall,short,sing,dance,jump,run,teacher,pupil,handsome', 'sit down': 'pupil,write,draw,read a book,chair,play', listen: 'ear,touch', look: 'eye,glasses', open: 'read a book,book,notebook', close: 'door,window,book,notebook,bag', door: 'house,school,balcony,dollhouse,classroom', window: 'house,school,sitting room,bedroom,dining room,classroom,library,balcony,Good morning,dollhouse,teachers\' room,lunch hall,canteen,sports hall,kitchen',
  notebook: 'book,open,close,write,pupil', crayon: 'coloured pencils,draw,pencil', computer: 'smart board,tablet', tablet: 'smart board,computer', 'smart board': 'board,computer,tablet,classroom', bookcase: 'library,teachers\' room,classroom,book,sitting room', clock: 'school,wall', wall: 'house,clock', 'coloured pencils': 'draw,pencil,crayon', chalk: 'board,white', white: 'chalk,cloud,egg,milk', draw: 'write,pupil,coloured pencils', orange: 'oranges', black: 'dark hair,handsome',
  eye: '@all,whiskers', nose: '@all,whiskers', ear: '@all', mouth: '@all,whiskers', hand: '@all,arm,gloves', foot: 'leg,body,shoes,@boy', arm: '@all', leg: '@all', head: '@all', hair: '@all', face: '@all', body: 'boy,girl,kid,friend,stand up,sit down,tall,short,run,jump,dance,sing,pupil,teacher,read a book,baby,swim,Goodbye,play,dad', touch: 'nose,listen,look,sleepy,hungry,thirsty,hand,hot',
  'T-shirt': '@boy', trousers: '@boy,@grown', shoes: '@kid,leg', hat: '@kid,It\'s snowing', dress: '@girl', socks: 'leg,shoes,@kid', coat: 'cold,body,It\'s raining,touch', scarf: 'cold,It\'s snowing', glasses: 'teacher,grandmother,grandfather,dad,swim,look', gloves: 'cold,hand', umbrella: 'It\'s raining',
  tired: 'sleepy,hot', sleepy: 'tired,Good morning', hungry: 'thirsty,yummy', sad: 'tired,hot,cold', hot: 'sun,tired,sad', cold: '@winter,sad', 'It\'s raining': 'umbrella,coat,cloud,cold', 'It\'s snowing': '@winter', jump: 'dance,happy', play: 'dance,jump,friend,sister,brother,puzzle', dance: 'jump,happy', sing: 'happy,dance',
  mother: 'Welcome,family,son,teacher,long hair,dark hair', father: 'headmaster,dad,family,daughter,tall,short,handsome,short hair,teacher', sister: '@girl', brother: '@boy', baby: 'family', family: 'son,daughter,dad,tall,short,mother,father', big: 'tall,elephant,tree,house,school,bus', small: 'short,baby', tall: 'big,father,dad,long hair', short: 'small,short hair,baby',
  'long hair': '@girl,mother,Welcome,hair', 'short hair': '@boy,father,headmaster,handsome,tall,hair,grandfather,grandmother,baby', 'blond hair': 'short hair,long hair,hair', 'dark hair': 'long hair,hair,handsome,girl,sister,daughter,mother,father,boy,brother,headmaster,teacher,Welcome,kid,fine,friend,name,thank you,happy,face,head,pupil,dad,son,family,tall,short,body', handsome: '@boy,father,headmaster', dad: 'headmaster,father,family,tall,short,daughter,son,handsome', son: '@boy', daughter: '@girl', puzzle: 'play',
  house: 'dollhouse,school', bedroom: 'bed,dollhouse,Good morning,on the bed', bathroom: 'dollhouse', kitchen: 'canteen,dollhouse,lunch hall', 'sitting room': 'sofa,dollhouse,coffee table,teachers\' room', 'dining room': 'table,lunch hall,canteen,dinner,dollhouse', bed: 'on the bed,bedroom,Good morning,dollhouse', table: 'coffee table,desk,dining room,draw,sitting room,lunch hall,canteen,teachers\' room', sofa: 'teachers\' room,sitting room,dollhouse', lamp: 'bedroom,sitting room,teachers\' room,dining room,dollhouse',
  cat: 'on the bed,whiskers,tail,paw', dog: 'pet', bird: 'in the tree,beak,claw', fish: 'goldfish,in the bowl', goldfish: 'fish,in the bowl', pet: '@pet', tail: '@beast,beak', paw: '@beast,claw,teddy bear', beak: 'bird,in the tree,claw', whiskers: '@beast', claw: 'paw,bird,beak,in the tree', 'on the bed': 'Good morning,bed,bedroom,cat', 'in the bowl': 'fish,goldfish', 'in the tree': 'tree,bird,park,garden', 'in the bag': 'bag,book', dollhouse: 'house', 'coffee table': 'table,sitting room,coffee,desk,teachers\' room',
  oranges: 'orange,yummy', strawberry: 'cherry', cucumber: 'courgette', courgette: 'cucumber', water: 'thirsty,It\'s raining', tea: 'coffee,coffee table', coffee: 'tea,coffee table,breakfast', bread: 'breakfast,lunch', egg: 'breakfast', chicken: 'dinner', meat: 'chicken,dinner', breakfast: 'egg,bread', lunch: 'canteen,lunch hall,bread', dinner: 'chicken,meat', park: 'garden,playground,tree,in the tree,zoo', zoo: 'park',
  sun: 'hot,Good morning,breakfast,lunch', tree: '@green', flower: '@green,dining room,sitting room', cloud: 'It\'s raining', thirsty: 'hungry,yummy,water,milk', yummy: '@food,hungry,happy,oranges', lettuce: 'spinach,cauliflower', spinach: 'lettuce', broccoli: 'cauliflower', cauliflower: 'broccoli,lettuce',
}).map(([w, x]) => [w, new Set(x.split(',').flatMap(y => y[0] === '@' ? PIC[y.slice(1)].split(',') : y).filter(y => y !== w))]));
/** Duygu sorulunca başka insan resmi gelmez: gülen her çocuk "mutlu"dur */
const FEEL = ['happy', 'sad', 'tired', 'hungry', 'sleepy', 'angry', 'surprised'];
FEEL.forEach(w => PIC.all.split(',').forEach(p => FEEL.includes(p) || (ALSO[w] ||= new Set()).add(p)));
/** Resmi neredeyse aynı olanlar: iki yönde de hiç yan yana gelmez */
const TWIN = `Hello,Hi,Good morning,Goodbye,Welcome|fish,goldfish|pet,dog|big,tall|small,short|kid,boy|father,dad|dad,son|dad,daughter|long hair,blond hair|long hair,dark hair|short hair,blond hair|dark hair,handsome|cucumber,courgette|lunch hall,canteen|coffee,coffee table`.split('|').map(g => g.split(','));
/** Kolay karışanlar: yalnızca aynı dersin kelimesiyse yan yana gelir */
const CLASH = `pupil,boy,Hi,friend,girl,Hello,Goodbye,fine,thank you,name,listen,look,Welcome|pet,dog|goldfish,fish,in the bowl|board,classroom|head,face,touch,hair,boy,nose,mouth,ear,eye|mother,sister,family,grandmother,long hair,Welcome,teacher|father,headmaster,brother,short hair,boy|bag,in the bag|cat,on the bed,bed|tree,tall,short,in the tree,park|orange,oranges|open,close,book,notebook|bedroom,bed,house|glasses,grandmother,grandfather|big,small|sit down,stand up,chair|tail,cat,whiskers,paw|happy,tired,hungry,boy,surprised|lunch,breakfast,dinner,canteen|bird,in the tree,beak|hot,sun,tired,sad|cold,hat,coat,scarf,gloves|It's raining,umbrella,coat,cloud|It's snowing,cold,hat,scarf|thirsty,water,milk,hungry,yummy,mouth,boy|yummy,oranges,hungry,happy,boy|kid,boy,pupil,friend,Hi,Hello,Goodbye,happy,body,brother,son|lunch hall,canteen,lunch,classroom|read a book,book,pupil,library|write,draw,pencil,desk,pupil|draw,crayon,coloured pencils,table|coloured pencils,pencil,crayon|chalk,board,white|bookcase,book,library|smart board,board,computer,tablet|wall,house|run,jump,dance,sing,play,happy,boy,body|play,friend,puzzle,girl|dad,son,daughter,father,mother,family,brother,sister,boy,girl,teacher,baby,grandfather|handsome,father,dad,brother,short hair,happy,hair,teacher,headmaster|blond hair,dark hair,long hair,short hair,hair,girl,sister,face,head,mother|doorbell,door|dollhouse,house,bedroom|coffee table,table,coffee,sitting room,desk|claw,paw,bird,beak,tail|coffee,breakfast,tea|lettuce,spinach,broccoli|pepper,tomato|cauliflower,broccoli|black,dark hair`.split('|').map(g => g.split(','));
/** "asked" sorulurken "pic" resmi de doğru sayılır mı? */
const alsoRight = (asked, pic) => !!ALSO[asked]?.has(pic) || TWIN.some(g => g.includes(asked) && g.includes(pic));
/** İlk harf yalnızca söylendiği gibi yazılan sözlerde sorulur: "eye", "one" ya da "shoes" çocuğu yanıltır */
const FIRST_OK = w => /^[a-zA-Z]{3,9}$/.test(w) && ((/^[bcdfghjklmnprstwyz]/i.test(w) && !/^(ch|sh|th|wr|kn|wh|gy|ph)/i.test(w)) || ['egg', 'elephant', 'orange', 'oranges', 'arm', 'open'].includes(w));
/** Sesi aynı ya da çok yakın harfler aynı soruda bulunmaz ("cat" için k) */
const NEAR_LETTER = { c: 'ksqg', k: 'cqg', g: 'jck', j: 'gc', s: 'cz', z: 's', v: 'w', w: 'v', y: 'ie', e: 'aiou', o: 'aeiu', a: 'eiou' };
/** Kelimenin BAŞ SESİ (harfi değil): “kite” ile “cat” aynı sesle, “chair” ile “cat” ayrı sesle başlar. ses:kelimeler
    Yalnızca baş sesi pürüzsüz duyulan sözler yazılır: “train, tree, dress” (tr, dr), “Tuesday”, “eleven”, “one” bilerek dışarıda.
    MEB'in hedef seslerinden o, v, x, z ile a, u burada yoktur: oyunda bu sesle başlayan iki uygun söz ya hiç yok ya da aynı temada değil (tools/check-ses.js sayar) */
const SES = {}, SESLER = {}; `b:boy bag book board blue brown bookcase black body brother baby big balloon bedroom bathroom balcony bed bird beak banana bread breakfast bus bike butterfly beans broccoli
k:classroom canteen kid close crayon computer clock coloured_pencils coat cold cake kite cat coffee_table claw kitchen carrot cucumber car cloud coffee cauliflower
d:desk door dad daughter dining_room dog doorbell dollhouse dance dinner
f:friend fine Friday four five fourteen fifteen foot face father family fish flower
g:girl garden green glue glasses gloves grandmother grandfather gift goldfish grapes garlic
h:Hello Hi headmaster hand head hair hat happy hungry hot handsome house
l:library lunch_hall listen look leg long_hair lamp lunch lion lettuce
m:Monday mouth mother milk meat monkey
n:name nine nineteen notebook nose
p:pupil playground pencil pink purple pencil_case play puzzle pet paw pear potato park pepper
r:read_a_book rubber ruler red run robot rabbit
s:school sports_hall Saturday Sunday stand_up sit_down six seven sixteen seventeen scissors smart_board socks scarf sad sleepy surprised swim sister small son sitting_room sofa sing strawberry sun spinach
sh:sharpener shoes short short_hair
t:teacher two ten twelve twenty tablet touch T-shirt tired tall teddy_bear table turtle tail tomato tea
ch:chair chalk cherry chicken
th:thank_you Thursday three thirteen thirsty
w:Welcome Wednesday window wall white whiskers watermelon water
y:yellow yummy
e:egg elephant
a:apple angry`.split('\n').forEach(r => { const [s, l] = r.split(':'); SESLER[s] = l.split(' ').map(w => w.replace(/_/g, ' ')); SESLER[s].forEach(w => SES[w] = s); });
/** Kelimede bu sesi yazan harfler: “chair” → ch, “cat” → c, “kite” → k, “white” → wh */
const sesHarf = w => (w.match(/^(sh|ch|th|wh)/i) || [w[0]])[0];
/** Aynı soruda yan yana gelmeyecek sesler: Türkçe kulağa yakındır ya da biri ötekinin yerine söylenir */
const SES_YAKIN = 'b p|t d th|k g|s sh ch th|m n|a e|f th|t ch|w h'.split('|').map(x => x.split(' '));
const sesYakin = (a, b) => a === b || SES_YAKIN.some(g => g.includes(a) && g.includes(b));
/** MEB 2. sınıf İngilizce programında temaların hedef sesleri. 3. temanınki programda basılı değildir; ötekilerden artan harfler yazıldı */
const TEMA_SES = { u1: 'a b', u2: 'c d', u3: 'e f g h i j', u4: 'o k l m n p', u5: 'q r s t v w', u6: 'u w x y z' };

/* ---------- Kelime sırası ---------- */
/** Çeviride yalnızca normal sıra doğrudur. "Yemekhanede çocuklar", "Panda merhaba", "Görüyorum üç kalem" ve "Teacher good morning" yanlıştır.
    Burada yalnızca iki söylenişi de normal olan cümleler durur; listede olmayan her sıra yanlış sayılır. Ayrı iki cümlenin yeri de değişmez. */
const ALT = {
  tr: { 'senin adın ne': ['Adın ne'], 'iyiyim teşekkür ederim': ['Teşekkür ederim iyiyim'], 'ayağa kalk lütfen': ['Lütfen ayağa kalk'], 'kapıyı kapat lütfen': ['Lütfen kapıyı kapat', 'Kapıyı lütfen kapat'], 'yapıştırıcıyı alabilir miyim lütfen': ['Lütfen yapıştırıcıyı alabilir miyim', 'Yapıştırıcıyı lütfen alabilir miyim'], 'balkon çok güzel': ['Balkon güzel'],
    'buraya gel lütfen': ['Lütfen buraya gel'], 'buraya gel panda': ['Panda buraya gel'], 'iyiyim teşekkür ederim ya sen': ['Teşekkür ederim iyiyim Ya sen'], 'tuvalete gidebilir miyim lütfen': ['Lütfen tuvalete gidebilir miyim'], 'mutfakta hiç muz var mı': ['Mutfakta muz var mı'], 'mutfakta hiç maymun var mı': ['Mutfakta maymun var mı'] },
  en: { 'stand up please': ['Please stand up'], 'close the door please': ['Please close the door'], 'can i have the glue please': ['Please can I have the glue', 'Can I please have the glue'], 'put on your coat': ['Put your coat on'], "it's cold put on your coat": ["It's cold Put your coat on"], 'there is a lamp in my room': ['in my room there is a lamp'], 'there is a lion in the zoo': ['in the zoo there is a lion'],
    'come here please': ['Please come here'], 'come here panda': ['Panda come here'], 'can i go to the bathroom please': ['Please can I go to the bathroom', 'Can I please go to the bathroom'], 'there are five cats in the sitting room': ['in the sitting room there are five cats'], 'there are two birds in the tree': ['in the tree there are two birds'], 'there is a dog in the garden': ['in the garden there is a dog'],
    // yeni cümleler (js/yeni.js)
    'open the door please': ['Please open the door'], 'can i have the scissors please': ['Please can I have the scissors', 'Can I please have the scissors'], "it's raining put on your coat": ["It's raining Put your coat on"], 'there are two dogs in the garden': ['in the garden there are two dogs'], 'there are three birds in the tree': ['in the tree there are three birds'], 'there is an elephant in the zoo': ['in the zoo there is an elephant'] },
};
const Orders = {
  low: (seen => t => { let x = seen.get(t); if (x === undefined) seen.set(t, x = t.replace(/[.,!?…“”"]/g, '').toLocaleLowerCase('tr').split(/\s+/).filter(Boolean).join(' ')); return x; })(new Map()), // Türkçe küçültme yavaş: sonuç saklanır
  /** Türkçede söylenmese de olan sözler: "(Benim) iki kitabım var", "(Bizim) iki kedimiz var", "Ben (bir) öğrenciyim". Kalanların sırası değişmez */
  drop(k) { const T = k.split(' '), out = [k]; T.forEach((x, i) => { if (/^(ben|benim|onun|bizim|bir)$/.test(x) && T[i - 1] !== 'on' && T.length > 1) out.push(...this.drop([...T.slice(0, i), ...T.slice(i + 1)].join(' '))); }); return out; },
  /** Kabul edilen bütün dizilişler, küçük harfli. İlki cümlenin öğretilen hâlidir. exact: duyduğunu yazma, yalnızca duyduğu sıra */
  of(en, tr, toEn, exact) { const k = this.low(toEn ? en : tr), all = [k, ...(exact ? [] : (toEn ? ALT.en[partKey(en)] : ALT.tr[k]) || []).map(this.low)]; return [...new Set(toEn ? all : all.flatMap(x => this.drop(x)))]; },
};

/* ---------- Fazladan taşların türü ---------- */
/** Fazladan taş, cevaptaki taşla aynı türden seçilir: "yemekhanede" yanına "oyun alanında" gelirse çocuk cümleyi okumak zorunda kalır, "yazarım" gelirse bakmadan eler */
const SORTS = {
  yer: /^(is |are )?(in|on) (the|my) |^to the (park|garden|bathroom|library)$/, gün: /^(on )?(Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day$/, yaş: /years old$/, sayı: /^(two|three|five|ten|twelve|fifteen|sixteen|twenty|some)$/,
  nasıl: /^(is |are )?(red|blue|pink|white|brown|yellow|green|orange|purple|big|tall|angry|happy|sad|hungry|beautiful|handsome|ready)$/, iş: /^(draw|run|jump|play|dance|sing)$/,
  emir: /^(Open|Close|Touch|Wash|Listen|Look at|Put on|Stand up|Come here)$/, soru: /^(What is|What colour|Where is|Can I (have|go)|Is (he|she|there)|Are there any)$/,
  cevap: /^(Yes|No|(he|she|there|you) (is|are|can)(n't|'t)?)$/, selam: /^(And you|Hello|Good morning|Goodbye|See you|Nice|to meet you|How are you|I am fine|thank you|Happy|Enjoy your meal)$/,
  hava: /^It's (raining|cold|hot|delicious)$/, fiil: /^I (see|like|love|read|write|drink|eat|don't like)$/, kalıp: /^(I|I'm|I've got|We've got|She|He|It's|There|Let's|Today|This is|My name|The number)\b/, kim: /^(The|My|This) /,
};
/** Birbirinin yerine konunca da doğru olabilecek sözler: soldaki cevapta varsa sağdaki fazladan taş olmaz (tersi de) */
const SAME = [...[/^(I have|I've got)$/, /^(I like|I love)$/, /^Is (he|she)$/].map(r => [r, r]), [/^(I have|I've got|We've got)$/, /^There (is|are)$/], [/^And you$/, /^How are you$/], [/^I have$/, /^I (eat|drink)$/], [/^I am$/, /^I'm$/], [/^(Today is|The number is|This is|He is|She is)$/, /^It's$/],
  [/^Hello$/, /^Hi$/], [/^(is )?beautiful$/, /^handsome$/], [/^(my )?son$/, /^(boy|kid)$/], [/^(my )?daughter$/, /^(girl|kid)$/], [/^(meal|Enjoy your meal)$/, /^(breakfast|lunch|dinner)$/i]];
/** Bilerek yan yana gelen karşıtlar: ortak sözcükleri olsa da biri ötekinin yerine geçmez, çocuk cümleyi okumak zorunda kalır. Türkçesi aynı olanlar ("he is" ile "she is") yine gelmez */
const CONTRAST = [/^I (don't )?like$/, /^Mrs? Hopkins$/, /^(blue|brown|green) eyes$/, /^((he|she|there) (is|are)(n't)?|you can('t)?)$/];
/** Kısa cevap: "Yes, he is." Hep iki parçayla kurulur, tek tek sözcüğe bölünmez */
const SHORT = /^(Yes|No)$/;
/** Türkçede "görüyorum" ayrı bir taştır, İngilizcede "I see" cümleyi açan kalıplardan biridir */
const sortOf = (en, dir) => { const x = en.replace(/[.,!?]+$/, ''), k = Object.keys(SORTS).find(k => SORTS[k].test(x)) || 'şey'; return dir === 'en' ? (k === 'fiil' ? 'kalıp' : k) : k === 'kalıp' ? 'kim' : k; };
/** Konu, parçanın son sözünden bulunur: 'a yellow beak' → vücut. Her kelimenin ve cümlenin konusu olmalı: yoksa fazladan taşlar ilgisiz gelir (soru.cjs denetler) */
const TOPICS = ['mother father sister brother grandmother grandfather baby family dad son daughter teacher friend pupil headmaster boy girl kid hopkins', 'eye nose ear mouth hand foot arm leg head hair face body tail beak claw paw whiskers', 't-shirt trousers shoe hat dress sock coat scarf glasses glove umbrella',
  'pencil bag book chair rubber desk ruler board notebook crayon case sharpener scissors glue computer tablet bookcase chalk clock', 'ball train bear kite robot balloon gift puzzle dollhouse cake', 'house sofa lamp table bed balcony door doorbell window wall bowl', 'cat dog bird fish rabbit turtle goldfish pet lion elephant monkey butterfly', 'school classroom library garden canteen playground hall kitchen bathroom bedroom room park zoo', 'car bus bike', 'sun flower tree cloud raining snowing',
  'apple banana oranges strawberry pear grape watermelon cherry carrot potato tomato cucumber water milk tea coffee bread egg chicken meat breakfast lunch dinner meal pepper bean lettuce spinach broccoli garlic cauliflower courgette yummy delicious', 'red blue yellow green pink orange purple brown black white colour', 'big small tall short beautiful handsome ready', 'run jump swim play dance sing draw write read', 'happy sad tired hungry sleepy angry surprised thirsty hot cold',
  'monday tuesday wednesday thursday friday saturday sunday', 'one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty', 'listen look open close touch wash stand sit come', 'hello hi goodbye welcome name fine how nice meet morning thank and', 'yes no'].map(x => x.split(' '));
const topicOf = (seen => en => { if (seen.has(en)) return seen.get(en); let r = -1; for (const w of en.toLowerCase().replace(/[.,!?]/g, '').split(' ').reverse()) { r = TOPICS.findIndex(T => [w, w.replace(/s$/, ''), w.replace(/es$/, '')].some(x => T.includes(x))); if (r >= 0) break; } seen.set(en, r); return r; })(new Map());
/** Konunun sözcük türü: fiilin yanına fiil, sıfatın yanına sıfat gelsin. Anahtar, konunun ilk sözüdür */
const KINDS = { red: 'sıfat', big: 'sıfat', happy: 'sıfat', run: 'fiil', listen: 'fiil', monday: 'gün', one: 'sayı', hello: 'selam' }, kindOf = w => KINDS[TOPICS[topicOf(w)]?.[0]] || 'ad';

/* ---------- Ne yapabiliyor? ---------- */
const CAN = {
  u1l1: 'İngilizce selam verip vedalaşabiliyor', u1l2: 'İngilizce kendini tanıtabiliyor', u1l3: 'İngilizce “Nasılsın?” sorusuna cevap verebiliyor', u1l4: 'okuldaki kişileri İngilizce söyleyebiliyor', u1l5: 'okulunu İngilizce tanıtabiliyor', u1l6: 'okulda nerede olduğunu İngilizce söyleyebiliyor', u1l7: 'pazartesiden perşembeye günleri İngilizce söyleyebiliyor', u1l8: 'haftanın yedi gününü İngilizce söyleyebiliyor', u1l10: 'kitap okuyup adını yazabildiğini İngilizce söyleyebiliyor', u1l11: 'birinin kim olduğunu İngilizce söyleyebiliyor', u1l12: 'İngilizce “Buraya gel!” ve “Ya sen?” diyebiliyor', u1l13: 'sınıfa girerken İngilizce izin isteyebiliyor', u1l14: 'İngilizce yardım önerip vedalaşabiliyor',
  u2l1: '“Bu nedir?” sorusuna İngilizce cevap verebiliyor', u2l2: 'silgi, sıra, cetvel ve tahtayı İngilizce söyleyebiliyor', u2l3: 'kırmızı, mavi, sarı ve yeşili İngilizce söyleyebiliyor', u2l4: 'eşyaların rengini İngilizce söyleyebiliyor', u2l5: 'İngilizce “kalk, otur, dinle, bak” sözlerini anlayabiliyor', u2l6: 'İngilizce “aç” ve “kapat” diyebiliyor', u2l7: 'İngilizce beşe kadar sayabiliyor', u2l8: 'İngilizce ona kadar sayıp yaşını söyleyebiliyor', u2l9: 'İngilizce on beşe kadar sayabiliyor', u2l10: 'İngilizce yirmiye kadar sayabiliyor', u2l11: 'kalem kutusundakileri İngilizce söyleyebiliyor', u2l12: 'bir şeyi İngilizce, kibarca isteyebiliyor', u2l13: 'sınıftaki eşyaların yerini İngilizce söyleyebiliyor', u2l14: 'arkadaşına İngilizce “Hadi çizelim!” diyebiliyor', u2l15: 'bir eşyanın ne renk olduğunu İngilizce sorabiliyor', u2l16: 'İngilizce “Bahçeye gidebilir miyim?” diye sorabiliyor', u2l17: 'İngilizce öğretmencilik oynayabiliyor', u2l18: 'arkadaşından İngilizce bir şey isteyebiliyor', u2l19: 'resim yaparken İngilizce konuşabiliyor',
  u3l1: 'gözünü, burnunu, kulağını ve ağzını İngilizce söyleyebiliyor', u3l2: 'elini, ayağını, kolunu ve bacağını İngilizce söyleyebiliyor', u3l3: 'başını, saçını ve yüzünü İngilizce söyleyebiliyor', u3l4: '“Burnuna dokun!” gibi İngilizce sözleri anlayabiliyor', u3l5: 'giysilerini İngilizce söyleyebiliyor', u3l6: '“Montunu giy!” gibi İngilizce sözleri anlayabiliyor', u3l7: 'İngilizce “Şemsiyem nerede?” diye sorabiliyor', u3l8: 'nasıl hissettiğini İngilizce söyleyebiliyor', u3l9: 'uykulu ya da kızgın olduğunu İngilizce söyleyebiliyor', u3l10: 'İngilizce “Neyin var?” sorusuna cevap verebiliyor', u3l11: 'havanın nasıl olduğunu İngilizce söyleyebiliyor', u3l12: 'neler yapabildiğini İngilizce söyleyebiliyor', u3l13: '“O mutlu mu?” sorusuna İngilizce cevap verebiliyor', u3l14: 'arkadaşına İngilizce güzel sözler söyleyebiliyor', u3l15: 'İngilizce “Haklısın!” ve “Teneffüs zamanı!” diyebiliyor',
  u4l1: 'anne, baba ve kardeşleri İngilizce tanıtabiliyor', u4l2: 'büyükanne ve büyükbabayı İngilizce tanıtabiliyor', u4l3: 'büyük, küçük, uzun ve kısayı İngilizce söyleyebiliyor', u4l4: 'birinin saçını ve gözlüğünü İngilizce anlatabiliyor', u4l5: 'oyuncaklarını İngilizce söyleyebiliyor', u4l6: 'İngilizce doğum günü kutlayabiliyor', u4l7: '“O kim?” sorusuna İngilizce cevap verebiliyor', u4l8: 'birinin saç rengini İngilizce söyleyebiliyor', u4l9: 'birinin göz rengini İngilizce söyleyebiliyor', u4l10: 'oyun oynarken İngilizce “Sıra bende!” diyebiliyor', u4l11: 'İngilizce özür dileyip arkadaşına moral verebiliyor',
  u5l1: 'evin odalarını İngilizce söyleyebiliyor', u5l2: 'birinin hangi odada olduğunu İngilizce söyleyebiliyor', u5l3: 'ev eşyalarını İngilizce söyleyebiliyor', u5l4: 'evcil hayvanını İngilizce anlatabiliyor', u5l5: 'hayvanların rengini İngilizce söyleyebiliyor', u5l6: 'kuyruk, pati ve gagayı İngilizce söyleyebiliyor', u5l7: 'bir şeyin nerede olduğunu İngilizce söyleyebiliyor', u5l8: 'neleri sevdiğini İngilizce söyleyebiliyor', u5l9: 'arkadaşını İngilizce dansa çağırabiliyor', u5l10: 'İngilizce “Bizim iki kedimiz var” diyebiliyor', u5l11: 'bir yerde kaç tane olduğunu İngilizce söyleyebiliyor', u5l12: 'gezerken arkadaşını İngilizce çağırabiliyor',
  u6l1: 'hangi meyveyi sevdiğini İngilizce söyleyebiliyor', u6l2: 'sekiz meyvenin İngilizcesini söyleyebiliyor', u6l3: 'neyi sevmediğini İngilizce söyleyebiliyor', u6l4: 'İngilizce su, süt ve çay isteyebiliyor', u6l5: 'yiyecekleri İngilizce söyleyebiliyor', u6l6: 'kahvaltı, öğle ve akşam yemeğini İngilizce söyleyebiliyor', u6l7: 'arkadaşını İngilizce parka çağırabiliyor', u6l8: 'yabani hayvanları İngilizce söyleyebiliyor', u6l9: 'doğada gördüklerini İngilizce söyleyebiliyor', u6l10: 'İngilizce “Sever misin?” sorusuna cevap verebiliyor', u6l11: 'pazarda istediğini İngilizce söyleyebiliyor', u6l12: 'on iki sebzenin İngilizcesini söyleyebiliyor', u6l13: '“Mutfakta muz var mı?” sorusuna İngilizce cevap verebiliyor', u6l14: 'İngilizce “Mutfakta hiç muz var mı?” diye sorabiliyor', u6l15: 'İngilizce “Ekmek alabilir miyim?” diye sorabiliyor', u6l16: 'ailesini İngilizce sofraya çağırabiliyor',
};

/* ---------- Kalk ve yap ---------- */
/** [söz, Türkçesi, resim, Panda'nın hareketi]. Yalnızca öğrendikleri sorulur */
const MOVES = [
  ['stand up', 'Ayağa kalk', 'feel13', 'cheer'], ['sit down', 'Otur', 'feel12', 'idle'], ['listen', 'Dinle', 'feel14', 'listen'], ['look', 'Bak', 'feel15', 'think'], ['jump', 'Zıpla', 'moves1', 'happy'], ['run', 'Koş', 'moves0', 'happy'], ['dance', 'Dans et', 'moves3', 'dance'],
  ['Touch your nose.', 'Burnuna dokun', 'touch1', 'point'], ['Touch your head.', 'Başına dokun', 'touch0', 'point'], ['Touch your ear.', 'Kulağına dokun', 'touch2', 'point'], ['Touch your mouth.', 'Ağzına dokun', 'touch4', 'point'],
];
if (typeof module !== 'undefined') module.exports = { ALSO, TWIN, CLASH, ALT, Orders, SORTS, SAME, CONTRAST, SHORT, sortOf, TOPICS, topicOf, kindOf, CAN, MOVES, FEEL };
