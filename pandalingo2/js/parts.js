/* Cümlelerin anlamlı parçaları: 'İngilizce~Türkçe|…'  ( … = araya başka parça girer )
   Çocuk her cümleyi önce bu parçalarla tanır; alıştırmalarda söze dokununca buradaki anlam çıkar.
   Türkçe parçalar cümlenin Türkçesiyle birebir örtüşür — denetim: node tools/check-parts.js */
const PARTS = {}, PART_SAY = {};
const partKey = s => s.replace(/[.,!?…“”"]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
`Hello~Merhaba|Panda~Panda
Good morning~Günaydın|teacher~öğretmenim
What is~ne|your name~Senin adın
My name is~Benim adım|Panda~Panda
Nice~memnun oldum|to meet you~Tanıştığımıza
How are you~Nasılsın
I am fine~İyiyim|thank you~teşekkür ederim
She is~O|my teacher~benim öğretmenim
I am~Ben|a student~bir öğrenciyim
He is~O|my friend~benim arkadaşım
This is~Bu|my school~benim okulum
I am~Ben|in the library~kütüphanedeyim
Where are you~Neredesin
I am~Ben|in the canteen~kantindeyim
She is~O|in the playground~oyun alanında
Where is~nerede|she~O
Today is~Bugün|Monday~pazartesi
Today is~Bugün|Thursday~perşembe
What day is it~günlerden ne|today~Bugün
Today is~Bugün|Friday~cuma
Goodbye~Hoşça kal|See you~görüşürüz|on Monday~Pazartesi
This is~Bu|a pencil~bir kurşun kalem
This is~Bu|my bag~benim çantam
What is~nedir|this~Bu
I have~Benim … var|a ruler~bir cetvelim
This is~Bu|my desk~benim sıram
This is~Bu|a ruler~bir cetvel
The book~Kitap|is red~kırmızı
The bag~Çanta|is blue~mavi
What colour~ne renk|is the book~Kitap
The eraser~Silgi|is pink~pembe
I like~Ben … severim|purple~moru
What colour~ne renk|is the eraser~Silgi
Stand up~Ayağa kalk|please~lütfen
Listen~dinle|to the teacher~Öğretmeni
Open~aç|the book~Kitabı
Close~kapat|the door~Kapıyı|please~lütfen
Open~aç|the window~Pencereyi
I have~Benim … var|two~iki|books~kitabım
I see~görüyorum|three~Üç|pencils~kurşun kalem
I am~Ben|seven years old~yedi yaşındayım
I have~Benim … var|ten~on|pencils~kurşun kalemim
How old are you~Kaç yaşındasın
I see~görüyorum|twelve~On iki|chairs~sandalye
The number is~Sayı|fifteen~on beş
I have~Benim … var|twenty~yirmi|crayons~pastel boyam
The number is~Sayı|sixteen~on altı
This is~Bu|my notebook~benim defterim
The pencil case~Kalem kutusu|is blue~mavi
Can I have~alabilir miyim|the glue~Yapıştırıcıyı|please~lütfen
The scissors~Makas|are blue~mavi
Yes~Evet|here you are~buyur
I have~Benim … var|two~iki|eyes~gözüm
This is~Bu|my nose~benim burnum
This is~Bu|my hand~benim elim
I have~Benim … var|two~iki|arms~kolum
Wash~yıka|your face~Yüzünü
My hair~Saçım|is brown~kahverengi
Touch~dokun|your nose~Burnuna
Touch~dokun|your head~Başına
Touch~dokun|your ear~Kulağına
Touch~dokun|your mouth~Ağzına
My T-shirt~Tişörtüm|is yellow~sarı
I have~Benim … var|a hat~bir şapkam
What colour~ne renk|is your T-shirt~Tişörtün
Put on~giy|your coat~Montunu
The dress~Elbise|is pink~pembe
Where is~nerede|my umbrella~Şemsiyem
The gloves~Eldivenler|are red~kırmızı
I am~Ben|happy~mutluyum
He is~Onun|hungry~karnı aç
How~Nasıl|do you feel~hissediyorsun
The cat~Kedi|is angry~kızgın
I am sleepy~Uykum var
Are you~mısın|angry~Kızgın
No~Hayır|I am happy~mutluyum
I've got~Benim … var|a nose~bir burnum
I've got~Benim … var|two~iki|ears~kulağım
I've got~Benim … var|blue~mavi|trousers~pantolonum
What have you got~Neyin var
How many~Kaç|ears~kulağın|have you got~var
It's hot~Hava sıcak
It's cold~Hava soğuk
It's cold~Hava soğuk|Put on~giy|your coat~Montunu
It's raining~Yağmur yağıyor|Where is~nerede|my umbrella~Şemsiyem
How's~nasıl|the weather~Hava
This is~Bu|my mother~benim annem
This is~Bu|my brother~benim erkek kardeşim
Who is~kim|she~O
She is~O|my mother~benim annem
I love~seviyorum|my family~Ailemi
He is~O|my grandfather~benim büyükbabam
Who is~kim|he~O
The ball~Top|is big~büyük
My father~Babam|is tall~uzun boylu
She has~Onun … var|long hair~uzun saçı
He has~Onun … var|short hair~kısa saçı
She has~Onun … var|glasses~gözlüğü
I have~Benim … var|a teddy bear~bir oyuncak ayım
The train~Tren|is red~kırmızı
This is~Bu|my robot~benim robotum
Happy~kutlu olsun|birthday~Doğum günün
Is it~mü|your birthday~Senin doğum günün
Yes~Evet|it is~öyle
This gift~Bu hediye|is for you~senin için
Thank you~Teşekkür ederim
This is~Bu|my house~benim evim
I am~Ben|in the kitchen~mutfaktayım
My mother~Annem|is in the living room~oturma odasında
The balcony~Balkon|is beautiful~çok güzel
The sofa~Koltuk|is purple~mor
There is~var|a lamp~bir lamba|in my room~Odamda
What colour~ne renk|is the sofa~Koltuk
I have~Benim … var|a dog~bir köpeğim
The bird~Kuş|is blue~mavi
Do you have~var mı|a pet~Evcil hayvanın
Yes~Evet|I have~var|a dog~bir köpeğim
The rabbit~Tavşan|is white~beyaz
The turtle~Kaplumbağa|is green~yeşil
The cat has~Kedinin … var|a long tail~uzun bir kuyruğu
The bird has~Kuşun … var|a yellow beak~sarı bir gagası
The cat~Kedi|is on the bed~yatağın üstünde
The fish~Balık|is in the bowl~kâsenin içinde
The ball~Top|is on the table~masanın üstünde
The book~Kitap|is in the bag~çantanın içinde
Where is~nerede|the cat~Kedi
The apple~Elma|is red~kırmızı
I like~Ben … severim|bananas~muz
Do you like~sever misin|bananas~Muz
Yes~Evet|I like~severim|bananas~muz
The watermelon~Karpuz|is big~büyük
I like~Ben … severim|grapes~üzüm
The carrot~Havuç|is orange~turuncu
I don't like~Ben … sevmem|potatoes~patates
Do you like~sever misin|potatoes~Patates
No~Hayır|I don't like~sevmem|potatoes~patates
Water~Su|please~lütfen
I drink~Ben … içerim|milk~süt
Tea or milk~Çay mı süt mü
Milk~Süt|please~lütfen
I eat~Ben … yerim|an egg~bir yumurta
Bread~Ekmek|please~lütfen
I have~Ben … yaparım|breakfast~kahvaltı
Dinner~Akşam yemeği|is ready~hazır
Enjoy your meal~Afiyet olsun
Thank you~Teşekkürler|Mum~anne
The bus~Otobüs|is yellow~sarı
Let's go~Hadi … gidelim|to the park~parka
Great idea~Harika fikir
The elephant~Fil|is big~büyük
There is~var|a lion~bir aslan|in the zoo~Hayvanat bahçesinde
Do you like~sever misin|monkeys~Maymunları
Yes~Evet|I like~severim|monkeys~maymunları
The flower~Çiçek|is pink~pembe
I see~görüyorum|a butterfly~Bir kelebek
The sun~Güneş|is yellow~sarı
I'm thirsty~Susadım
I've got~var|some~Biraz|milk~sütüm
Yummy~Nefis|It's delicious~Çok lezzetli
Do you like~sever misin|bread~Ekmek
Do you like~sever misin|chicken~Tavuk
Yes~Evet|I do~severim
No~Hayır|I don't~sevmem
The kids~Çocuklar|are in the lunch hall~yemekhanede
Where are~nerede|the kids~Çocuklar
I read~Ben … okurum|a book~kitap
I write~Ben … yazarım|my name~adımı
The clock~Saat|is on the wall~duvarda
Where is~nerede|the clock~Saat
This is~Bu|a bookcase~bir kitaplık
Look at~bak|the smart board~Akıllı tahtaya
Let's~Hadi|draw~çizelim
The chalk~Tebeşir|is white~beyaz
I have~Benim … var|coloured pencils~boya kalemlerim
I can~Ben|run~koşabilirim
I can~Ben|jump~zıplayabilirim
Let's~Hadi|play~oynayalım
Can you~misin|swim~Yüzebilir
Yes~Evet|I can~yapabilirim
I love~seviyorum|my dad~Babamı
He is~O|my son~benim oğlum
She is~O|my daughter~benim kızım
She has~Onun … var|blond hair~sarı saçı
She has~Onun … var|dark hair~koyu saçı
He is~O|handsome~yakışıklı
The coffee table~Sehpa|is in the living room~oturma odasında
I love~seviyorum|my dollhouse~Oyuncak evimi
The bird has~Kuşun … var|big claws~büyük pençeleri
Let's~Hadi|dance~dans edelim
I can~Ben|sing~şarkı söyleyebilirim
Can you~misin|dance~Dans edebilir
The pepper~Biber|is red~kırmızı
I've got~var|some~Biraz|beans~fasulyem
Coffee~Kahve|please~lütfen
Tea or coffee~Çay mı kahve mi
Tea~Çay|please~lütfen
The broccoli~Brokoli|is green~yeşil
I've got~var|some~Biraz|spinach~ıspanağım
The cauliflower~Karnabahar|is white~beyaz
Do you like~sever misin|broccoli~Brokoli
This is~Bu|Mrs Hopkins~Bayan Hopkins
This is~Bu|Mr Hopkins~Bay Hopkins
She is~O|a teacher~bir öğretmen
He is~O|a student~bir öğrenci
Who is~kim|this~Bu
I am fine~İyiyim|And you~Ya sen
I am fine~İyiyim|thank you~teşekkür ederim|And you~Ya sen
Come here~Buraya gel|please~lütfen
Come here~Buraya gel|Panda~Panda
Yes~Evet|teacher~öğretmenim
What is~nedir|it~O
What colour~ne renk|is it~O
It's~O|a pencil~bir kurşun kalem
It's~O|an eraser~bir silgi
It's~O|yellow~sarı
It's~O|pink~pembe
Can I go~gidebilir miyim|to the garden~Bahçeye
Can I go~gidebilir miyim|to the library~Kütüphaneye
Can I go~gidebilir miyim|to the bathroom~Tuvalete|please~lütfen
Yes~Evet|you can~olur
No~Hayır|you can't~olmaz
Yes~Evet|Panda~Panda
Is he~O … mu|happy~mutlu
Is he~O … mı|angry~kızgın
Is he~O … mu|tall~uzun boylu
Is she~O … mü|sad~üzgün
Yes~Evet|he is~öyle
No~Hayır|he isn't~değil
No~Hayır|she isn't~değil
She has got~Onun … var|blue eyes~mavi gözleri
She has got~Onun … var|brown eyes~kahverengi gözleri
He has got~Onun … var|blue eyes~mavi gözleri
My mother has got~Annemin … var|brown eyes~kahverengi gözleri
The cat has got~Kedinin … var|green eyes~yeşil gözleri
What colour are~ne renk|her eyes~Onun gözleri
What colour are~ne renk|his eyes~Onun gözleri
We've got~Bizim … var|a house~bir evimiz
We've got~Bizim … var|a big garden~büyük bir bahçemiz
We've got~Bizim … var|two~iki|cats~kedimiz
We've got~Bizim … var|five~beş|cats~kedimiz
Yes~Evet|we've got~var|two~iki|cats~kedimiz
Yes~Evet|we've got~var|a big garden~büyük bir bahçemiz
How many~Kaç|cats~kediniz|have you got~var
Do you have~var mı|a garden~Bahçeniz
There are~var|five~beş|cats~kedi|in the living room~Oturma odasında
There are~var|two~iki|birds~kuş|in the tree~Ağaçta
There is~var|a dog~bir köpek|in the garden~Bahçede
There are~var|five~Beş|cats~kedi
There are~var|three~Üç|cats~kedi
There are~var|two~İki|birds~kuş
There is~var|one dog~Bir köpek
How many~Kaç|cats~kedi|are there~var
How many~Kaç|birds~kuş|are there~var
How many~Kaç|dogs~köpek|are there~var
Is there~var mı|a banana~bir muz|in the kitchen~Mutfakta
Is there~var mı|an elephant~bir fil|in the kitchen~Mutfakta
Are there any~hiç … var mı|bananas~muz|in the kitchen~Mutfakta
Are there any~hiç … var mı|monkeys~maymun|in the kitchen~Mutfakta
Yes~Evet|there is~var
Yes~Evet|there are~var
No~Hayır|there isn't~yok
No~Hayır|there aren't~yok
Can I have~alabilir miyim|bread~Ekmek
Can I have~alabilir miyim|milk~Süt
Can I have~alabilir miyim|coffee~Kahve`.split('\n').forEach(r => { const p = r.split('|').map(x => x.split('~')); PARTS[partKey(p.map(x => x[0]).join(' '))] = p; });
// Taşa/parçaya dokununca söylenecek sözler ('a' ve 'an' tek başına yanlış okunduğu için sessiz)
for (const p of Object.values(PARTS)) for (const [en] of p) for (const t of [en, ...en.split(' ')]) if (!/^an?$/i.test(t)) PART_SAY[partKey(t)] ||= t;
/* Cevap seçeneklerinin anlamları (şaşırtma cevaplar dahil) */
const MEAN = {}; UNITS.forEach(u => { u.lessons.forEach(l => { l.sentences.forEach(s => MEAN[partKey(s[0])] = s[1]); l.dialogs.forEach(d => { MEAN[partKey(d[0])] ||= d[1]; MEAN[partKey(d[2])] ||= d[3]; }); }); u.story.lines.forEach(l => { if (l[0] !== 'q') MEAN[partKey(l[1])] ||= l[2]; }); });
Object.entries({ 'Goodbye': 'Hoşça kal!', 'I am tall': 'Ben uzun boyluyum.', 'Yes I am a sofa': 'Evet, ben bir koltuğum.', 'Yes I am a banana': 'Evet, ben bir muzum.', 'No I am in the kitchen': 'Hayır, ben mutfaktayım.', 'Goodbye milk': 'Hoşça kal, süt!', 'I am a train': 'Ben bir trenim.', 'Yes I am a lamp': 'Evet, ben bir lambayım.', 'I am a teacher': 'Ben bir öğretmenim.', 'It is Monday': 'Bugün pazartesi.', 'No I am seven': 'Hayır, ben yedi yaşındayım.', 'Yes I am a hat': 'Evet, ben bir şapkayım!', 'Yes Good morning book': 'Evet! Günaydın, kitap!', 'I am a robot': 'Ben bir robotum.', 'I am fifteen': 'Ben on beş yaşındayım.', 'Happy birthday sofa': 'Doğum günün kutlu olsun, koltuk!', 'The cat is a teacher': 'Kedi bir öğretmen!', 'Yes I am a bus': 'Evet, ben bir otobüsüm.', 'Goodbye please': 'Hoşça kal, lütfen.',
  "It's a book": 'O bir kitap.', "It's blue": 'O mavi.', 'Yes she is': 'Evet, öyle.', "No it isn't": 'Hayır, değil.', 'Yes I am a garden': 'Evet, ben bir bahçeyim.', 'He has got brown eyes': 'Onun kahverengi gözleri var.', 'There are two cats': 'İki kedi var.', 'There are five birds': 'Beş kuş var.', 'There are two dogs': 'İki köpek var.' }).forEach(([k, v]) => MEAN[partKey(k)] ||= v);
for (const z of SOZ.values()) MEAN[partKey(z.en)] ||= z.tr;
const mean = en => SOZ.get(en)?.tr || MEAN[partKey(en)] || '';
const GUIDE = { meet: 'Yeni bir cümle! Parçalara dokun, ne demek öğren.', help: 'Bilmediğin söze dokun, sana anlamını göstereyim.' };
Object.assign(SAY, GUIDE);
/* Öğretmen Panda'nın sözleri */
const TEACH = {
  split: 'Çok yaklaştın! Bu kelimeler ayrılmaz, yan yana durur.',
  extra: 'Bir kelime fazla olmuş. Hepsini kullanmak zorunda değilsin.',
  missing: 'Güzel gidiyorsun! Ama bir parça eksik kaldı.',
  first: 'Önce kimi ya da neyi anlattığımızı söyleyelim.',
  order: 'Kelimeler doğru, sıraları karışmış. Yeşil olanlar yerinde.',
  mixed: 'Kelimeler doğru ama sıraları karışmış. Baştan bir daha dene.',
  glow: 'Bak, doğrusu bu. Parlayana dokun.',
  show: 'Şimdi birlikte bakalım. Renkleri izle.',
  together: 'Hadi, bunu birlikte kuralım. Parlayana dokun.',
  other: 'Bu, başka bir kelimeydi. Bir daha dene.',
  sound: 'Bu harf değil. Kelimenin başını dikkatle dinle.',
  letters: 'Yeşil harfler yerinde. Gerisini bir daha dene.',
  look: 'Kelimeye iyi bak, sonra sen yaz.',
  won: 'Birlikte başardık!',
  same: 'İkisi de aynı şeyi anlatır.',
  limit: 'Bugün çok güzel çalıştın! Yeni kelimeler yarını beklesin. İstersen öğrendiklerimizle oynayalım.',
};
/** Parçanın anlamı: cümle başı büyük harfi düzeltilmiş */
const gloss = p => /^(Panda|Bay|Bayan)\b/.test(p[1]) ? p[1] : p[1][0].toLocaleLowerCase('tr') + p[1].slice(1);
const PART_TR = new Set(Object.values(PARTS).flat().filter(p => !p[1].includes('…') && p[0] !== p[1]).map(gloss));
const partClips = () => [...Object.values(TEACH).map(t => ['teach', 'panda', 'tr', t, 0]), ...[...PART_TR].map(t => ['teach', 'panda', 'tr', t, 0]), ...Object.values(GUIDE).map(t => ['parts', 'panda', 'tr', t, 0]), ...Object.values(PART_SAY).map(t => ['parts', 'panda', 'en', t, 0])];
