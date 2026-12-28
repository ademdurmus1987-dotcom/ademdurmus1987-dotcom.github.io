/* Yeni cümleler: çocuk bunları hiçbir derste görmedi, ama her sözünü ve kalıbını öğrendi. Kurabiliyorsa ezberlememiş, öğrenmiştir.
   ders|resim|İngilizcesi|Türkçesi|parça~anlamı|…   (ders: bu ders bitince sorulabilir; resim yalnızca cümleyi doğru gösteriyorsa yazılır)
   Tanıtım ekranı yoktur ve cümlenin bütün kaydı da yoktur: Panda onu eldeki parçalarından okur (sayPart).
   Yeni kayıt gerektirmez, öğretilmemiş söz içermez — denetim: node tools/check-yeni.js */
const YENI = `u1l1||Hello, Mrs Hopkins!|Merhaba, Bayan Hopkins!|Hello~Merhaba|Mrs Hopkins~Bayan Hopkins
u1l1||Good morning, Panda!|Günaydın, Panda!|Good morning~Günaydın|Panda~Panda
u1l4|@school-2|She is my friend.|O benim arkadaşım.|She is~O|my friend~benim arkadaşım
u1l5|supplies0|This is my classroom.|Bu benim sınıfım.|This is~Bu|my classroom~benim sınıfım
u1l6|@room-0|She is in the library.|O, kütüphanede.|She is~O|in the library~kütüphanede
u1l6|@room-1|He is in the canteen.|O, kantinde.|He is~O|in the canteen~kantinde
u1l6|@room-2|I am in the playground.|Ben oyun alanındayım.|I am~Ben|in the playground~oyun alanındayım
u1l7|d:Tue|Today is Tuesday.|Bugün salı.|Today is~Bugün|Tuesday~salı
u1l7|d:Wed|Today is Wednesday.|Bugün çarşamba.|Today is~Bugün|Wednesday~çarşamba
u1l8|d:Sat|Today is Saturday.|Bugün cumartesi.|Today is~Bugün|Saturday~cumartesi
u1l8|d:Sun|Today is Sunday.|Bugün pazar.|Today is~Bugün|Sunday~pazar
u1l11||He is a teacher.|O bir öğretmen.|He is~O|a teacher~bir öğretmen
u1l11||She is a pupil.|O bir öğrenci.|She is~O|a pupil~bir öğrenci
u1l12||I am fine, Panda.|İyiyim, Panda.|I am fine~İyiyim|Panda~Panda
u2l2|schoolkit4|I have a pencil.|Benim bir kurşun kalemim var.|I have~Benim … var|a pencil~bir kurşun kalemim
u2l3||The book is blue.|Kitap mavi.|The book~Kitap|is blue~mavi
u2l3||The bag is red.|Çanta kırmızı.|The bag~Çanta|is red~kırmızı
u2l4||The rubber is blue.|Silgi mavi.|The rubber~Silgi|is blue~mavi
u2l4|c:blue|I like blue.|Ben maviyi severim.|I like~Ben … severim|blue~maviyi
u2l6|schoolkit13|Close the window.|Pencereyi kapat.|Close~kapat|the window~Pencereyi
u2l6|schoolkit12|Open the door, please.|Kapıyı aç, lütfen.|Open~aç|the door~Kapıyı|please~lütfen
u2l7|x:3:schoolkit6|I have three books.|Benim üç kitabım var.|I have~Benim … var|three~üç|books~kitabım
u2l7|x:2:schoolkit4|I see two pencils.|İki kurşun kalem görüyorum.|I see~görüyorum|two~İki|pencils~kurşun kalem
u2l9|n:9|The number is nine.|Sayı dokuz.|The number is~Sayı|nine~dokuz
u2l9|x:11:schoolkit7|I see eleven chairs.|On bir sandalye görüyorum.|I see~görüyorum|eleven~On bir|chairs~sandalye
u2l9|x:12:schoolkit4|I have twelve pencils.|Benim on iki kurşun kalemim var.|I have~Benim … var|twelve~on iki|pencils~kurşun kalemim
u2l10|x:18:supplies8|I see eighteen crayons.|On sekiz pastel boya görüyorum.|I see~görüyorum|eighteen~On sekiz|crayons~pastel boya
u2l11|supplies9|This is my pencil case.|Bu benim kalem kutum.|This is~Bu|my pencil case~benim kalem kutum
u2l12|supplies13|Can I have the scissors, please?|Makası alabilir miyim, lütfen?|Can I have~alabilir miyim|the scissors~Makası|please~lütfen
u2l13|home15|Look at the clock.|Saate bak.|Look at~bak|the clock~Saate
u2l14||The pencil case is white.|Kalem kutusu beyaz.|The pencil case~Kalem kutusu|is white~beyaz
u2l15|schoolkit10|It's a ruler.|O bir cetvel.|It's~O|a ruler~bir cetvel
u2l15|c:green|It's green.|O yeşil.|It's~O|green~yeşil
u3l2|closet2|This is my arm.|Bu benim kolum.|This is~Bu|my arm~benim kolum
u3l3||My hair is black.|Saçım siyah.|My hair~Saçım|is black~siyah
u3l4||Touch your face.|Yüzüne dokun.|Touch~dokun|your face~Yüzüne
u3l5||My T-shirt is blue.|Tişörtüm mavi.|My T-shirt~Tişörtüm|is blue~mavi
u3l6||The dress is blue.|Elbise mavi.|The dress~Elbise|is blue~mavi
u3l6||My coat is brown.|Montum kahverengi.|My coat~Montum|is brown~kahverengi
u3l7|play11|Where is my hat?|Şapkam nerede?|Where is~nerede|my hat~Şapkam
u3l7||The gloves are blue.|Eldivenler mavi.|The gloves~Eldivenler|are blue~mavi
u3l8|feel2|I am tired.|Ben yorgunum.|I am~Ben|tired~yorgunum
u3l8|feel1|I am sad.|Ben üzgünüm.|I am~Ben|sad~üzgünüm
u3l8|feel3|I am hungry.|Benim karnım aç.|I am~Benim|hungry~karnım aç
u3l8||He is sad.|O üzgün.|He is~O|sad~üzgün
u3l9||She is angry.|O kızgın.|She is~O|angry~kızgın
u3l10|play11|I've got a hat.|Benim bir şapkam var.|I've got~Benim … var|a hat~bir şapkam
u3l10|x:2:vocab5:0|I've got two eyes.|Benim iki gözüm var.|I've got~Benim … var|two~iki|eyes~gözüm
u3l11|out4|It's raining. Put on your coat.|Yağmur yağıyor. Montunu giy.|It's raining~Yağmur yağıyor|Put on~giy|your coat~Montunu
u3l12|moves2|I can swim.|Ben yüzebilirim.|I can~Ben|swim~yüzebilirim
u3l12|moves0|Let's run!|Hadi koşalım!|Let's~Hadi|run~koşalım
u3l13||Is she happy?|O mutlu mu?|Is she~O … mu|happy~mutlu
u3l13|feel2|Is he tired?|O yorgun mu?|Is he~O … mu|tired~yorgun
u4l1|family1|This is my father.|Bu benim babam.|This is~Bu|my father~benim babam
u4l1|family2|This is my sister.|Bu benim kız kardeşim.|This is~Bu|my sister~benim kız kardeşim
u4l2|family0|I love my mother.|Annemi seviyorum.|I love~seviyorum|my mother~Annemi
u4l2|family6|I love my grandfather.|Büyükbabamı seviyorum.|I love~seviyorum|my grandfather~Büyükbabamı
u4l3|z:small:touch9|The ball is small.|Top küçük.|The ball~Top|is small~küçük
u4l3||My mother is tall.|Annem uzun boylu.|My mother~Annem|is tall~uzun boylu
u4l4|family6|He has glasses.|Onun gözlüğü var.|He has~Onun … var|glasses~gözlüğü
u4l4||She has short hair.|Onun kısa saçı var.|She has~Onun … var|short hair~kısa saçı
u4l5||The train is blue.|Tren mavi.|The train~Tren|is blue~mavi
u4l5|play0|This is my teddy bear.|Bu benim oyuncak ayım.|This is~Bu|my teddy bear~benim oyuncak ayım
u4l6|play13|This cake is for you.|Bu pasta senin için.|This cake~Bu pasta|is for you~senin için
u4l7||My dad is tall.|Babam uzun boylu.|My dad~Babam|is tall~uzun boylu
u4l8||He has dark hair.|Onun koyu saçı var.|He has~Onun … var|dark hair~koyu saçı
u4l9||She has got green eyes.|Onun yeşil gözleri var.|She has got~Onun … var|green eyes~yeşil gözleri
u4l9||My mother has got blue eyes.|Annemin mavi gözleri var.|My mother has got~Annemin … var|blue eyes~mavi gözleri
u5l1|home2|This is my bedroom.|Bu benim yatak odam.|This is~Bu|my bedroom~benim yatak odam
u5l2|i:home4:family1|My father is in the sitting room.|Babam oturma odasında.|My father~Babam|is in the sitting room~oturma odasında
u5l3||The sofa is green.|Koltuk yeşil.|The sofa~Koltuk|is green~yeşil
u5l3||The lamp is yellow.|Lamba sarı.|The lamp~Lamba|is yellow~sarı
u5l4||The dog is brown.|Köpek kahverengi.|The dog~Köpek|is brown~kahverengi
u5l4||The bird is yellow.|Kuş sarı.|The bird~Kuş|is yellow~sarı
u5l5||The rabbit is brown.|Tavşan kahverengi.|The rabbit~Tavşan|is brown~kahverengi
u5l5|@pets-5|The turtle is small.|Kaplumbağa küçük.|The turtle~Kaplumbağa|is small~küçük
u5l7||The cat is on the table.|Kedi masanın üstünde.|The cat~Kedi|is on the table~masanın üstünde
u5l7||The ball is in the bag.|Top çantanın içinde.|The ball~Top|is in the bag~çantanın içinde
u5l7||The book is on the bed.|Kitap yatağın üstünde.|The book~Kitap|is on the bed~yatağın üstünde
u5l8|home0|I love my house.|Evimi seviyorum.|I love~seviyorum|my house~Evimi
u5l9|moves3|I can dance.|Ben dans edebilirim.|I can~Ben|dance~dans edebilirim
u5l9|moves5|Let's sing!|Hadi şarkı söyleyelim!|Let's~Hadi|sing~şarkı söyleyelim
u5l10|@pets-0|We've got a dog.|Bizim bir köpeğimiz var.|We've got~Bizim … var|a dog~bir köpeğimiz
u5l11|i:@room-3:@pets-0:2|There are two dogs in the garden.|Bahçede iki köpek var.|There are~var|two~iki|dogs~köpek|in the garden~Bahçede
u5l11|i:touch10:@pets-2:3|There are three birds in the tree.|Ağaçta üç kuş var.|There are~var|three~üç|birds~kuş|in the tree~Ağaçta
u5l11|@pets-0|I like dogs.|Ben köpekleri severim.|I like~Ben … severim|dogs~köpekleri
u6l1|vocab12|The banana is yellow.|Muz sarı.|The banana~Muz|is yellow~sarı
u6l1|market4|I like oranges.|Ben portakal severim.|I like~Ben … severim|oranges~portakal
u6l2||The apple is green.|Elma yeşil.|The apple~Elma|is green~yeşil
u6l3|vocab12|I don't like bananas.|Ben muz sevmem.|I don't like~Ben … sevmem|bananas~muz
u6l3|food7|I like potatoes.|Ben patates severim.|I like~Ben … severim|potatoes~patates
u6l4|vocab14|I drink water.|Ben su içerim.|I drink~Ben … içerim|water~su
u6l4|vocab13|I don't like milk.|Ben süt sevmem.|I don't like~Ben … sevmem|milk~süt
u6l5|vocab12|I eat bananas.|Ben muz yerim.|I eat~Ben … yerim|bananas~muz
u6l5|food11|I eat bread.|Ben ekmek yerim.|I eat~Ben … yerim|bread~ekmek
u6l6|schoolkit0|Breakfast is ready!|Kahvaltı hazır!|Breakfast~Kahvaltı|is ready~hazır
u6l6|schoolkit1|I have lunch.|Ben öğle yemeği yerim.|I have~Ben … yerim|lunch~öğle yemeği
u6l7||The car is blue.|Araba mavi.|The car~Araba|is blue~mavi
u6l7||The bus is red.|Otobüs kırmızı.|The bus~Otobüs|is red~kırmızı
u6l8|i:out14:out6|There is an elephant in the zoo.|Hayvanat bahçesinde bir fil var.|There is~var|an elephant~bir fil|in the zoo~Hayvanat bahçesinde
u6l8|out5|The lion is big.|Aslan büyük.|The lion~Aslan|is big~büyük
u6l9||The flower is red.|Çiçek kırmızı.|The flower~Çiçek|is red~kırmızı
u6l9|touch10|The tree is big.|Ağaç büyük.|The tree~Ağaç|is big~büyük
u6l10|food11|I've got some bread.|Biraz ekmeğim var.|I've got~var|some~Biraz|bread~ekmeğim
u6l11||The pepper is green.|Biber yeşil.|The pepper~Biber|is green~yeşil
u6l12|food8|I don't like broccoli.|Ben brokoli sevmem.|I don't like~Ben … sevmem|broccoli~brokoli
u6l13||Is there a lion in the zoo?|Hayvanat bahçesinde bir aslan var mı?|Is there~var mı|a lion~bir aslan|in the zoo~Hayvanat bahçesinde
u6l14||Are there any birds in the garden?|Bahçede hiç kuş var mı?|Are there any~hiç … var mı|birds~kuş|in the garden~Bahçede
u6l15|vocab14|Can I have water?|Su alabilir miyim?|Can I have~alabilir miyim|water~Su
u6l15|vocab12|Can I have a banana?|Bir muz alabilir miyim?|Can I have~alabilir miyim|a banana~Bir muz`.split('\n').map(r => { const [ders, img, en, tr, ...p] = r.split('|'), P = p.map(x => x.split('~')); PARTS[partKey(en)] = P; MEAN[partKey(en)] ||= tr; return { ders, img, en, tr, u: ders.slice(0, 2) }; });
const YENI_EN = new Map(YENI.map(y => [partKey(y.en), y]));
/** Cümleyi kim söyler? Yeni cümlelerin kaydı yalnızca Panda'nın parçalarında vardır, sahneye o çıkar */
/** Her sözün tek sahibi vardır ve hep o söyler: sohbette soruyu temanın ev sahibi, cevabı Panda kaydetmiştir. Ders cümlesiyse cümlenin kendi sahibi */
const SAHIP = new Map(); UNITS.forEach(u => u.lessons.forEach(l => l.dialogs.forEach(d => { SAHIP.set(d[0], u.host); [d[2], d[4], d[5]].forEach(x => x && SAHIP.set(x, 'panda')); }))); UNITS.forEach(u => u.lessons.forEach(l => { l.sentences.forEach(s => SAHIP.delete(s[0])); l.words.forEach(w => SAHIP.delete(w)); }));
const whoSays = en => SOZ.get(en)?.who || (YENI_EN.has(partKey(en)) ? 'panda' : SAHIP.get(en) || speakerOf(en));
/** Parçanın bütün kaydı yoksa eldeki sözlerden okunur: "my classroom" → "my" + "classroom" */
const PIECES = t => { if (WORDS[t] || PART_SAY[partKey(t)]) return [t]; const T = t.split(' '), out = []; for (let i = 0; i < T.length;) { let n = T.length - i; while (n > 1 && !WORDS[T.slice(i, i + n).join(' ')] && !PART_SAY[partKey(T.slice(i, i + n).join(' '))]) n--; out.push(T.slice(i, i + n).join(' ')); i += n; } return out; };
/** Cümlenin Panda'daki parça kayıtları, sırasıyla. Biri bile yoksa boş */
const joinOf = en => { const P = PARTS[partKey(en)], S = (P ? P.flatMap(p => PIECES(p[0])) : PIECES(en)).map(t => WORDS[t] ? t : PART_SAY[partKey(t)]); return S.every(Boolean) ? S : []; };
/* Cevabı çocuğa bağlı sorular: birden çok doğru cevap vardır, yanlış olan yalnızca soruyla ilgisi olmayandır.
   ders|soru|cevap / cevap / cevap|ilgisiz söz     Sorunun ve cevapların kaydı oyunda vardır (tools/check-yeni.js).
   gün: bugünün gerçek günü doğrudur · ad, yaş: yalnızca söyletilir; çocuğun adı ve yaşı hiçbir yere yazılmaz */
const OWN = `u1l2|What is your name?|ad
u1l12|How are you?|I am fine, thank you. / I am fine. And you?|Goodbye!
u1l8|What day is it today?|gün|This is my school.
u2l8|How old are you?|yaş
u3l8|How do you feel?|I am happy. / I am sad. / I am tired. / I am hungry.|The book is red.
u6l4|Tea or milk?|Tea, please. / Milk, please.|Goodbye!
u6l11|Tea or coffee?|Tea, please. / Coffee, please.|Yes, he is.
u6l10|Do you like bananas?|Yes, I do. / No, I don't.|Yes, I can.
u6l10|Do you like potatoes?|Yes, I do. / No, I don't.|Yes, you can.
u6l10|Do you like monkeys?|Yes, I do. / No, I don't.|Yes, there is.
u6l10|Do you like bread?|Yes, I do. / No, I don't.|Yes, he is.
u6l10|Do you like chicken?|Yes, I do. / No, I don't.|No, she isn't.
u6l12|Do you like broccoli?|Yes, I do. / No, I don't.|Yes, he is.`.split('\n').map(r => { const [ders, q, a, bad] = r.split('|'), k = { ad: 'ad', gün: 'gun', yaş: 'yas' }[a] || ''; return { ders, q, k, u: UNITS.find(u => u.id === ders.slice(0, 2)), a: { ad: ['My name is Panda.'], gun: ['Today is Monday.'], yas: ['I am seven years old.'] }[k] || a.split(' / '), bad }; });
Object.entries({ five: 'beş', six: 'altı', seven: 'yedi', eight: 'sekiz', nine: 'dokuz', ten: 'on', eleven: 'on bir', twelve: 'on iki' }).forEach(([n, t]) => { MEAN[partKey(`I am ${n} years old`)] ||= `Ben ${t} yaşındayım.`; MEAN[partKey(`I am ${n}`)] ||= `Ben ${t} yaşındayım.`; });
/** Sorunun bugünkü doğru cevapları. İlki kayda geçen örnektir */
const ownRight = o => o.k === 'gun' ? [`Today is ${['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][new Date().getDay()]}.`] : o.k === 'yas' ? [...o.a, ...['five', 'six', 'eight', 'nine', 'ten', 'eleven', 'twelve'].map(n => `I am ${n} years old.`), ...['five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'].map(n => `I am ${n}.`)] : o.a;
/* Serbest konuşma: şık yoktur, tek bir doğru cevap da yoktur. Çocuk sözünü kendi seçer; bildiği kalıplardan biriyle kurduğu her doğru cümle kabul edilir.
   resim: gösterilen şeyi anlatır · sev: sevdiği bir şeyi söyler · var: kendinde olan bir şeyi söyler. Yalnızca söz söylerse Panda cümle kurmasını ister.
   Dinleyen telefondaki kulaktır; bütün sözler kulağın sözlüğündedir (tools/check-ses.js) */
const Serbest = (() => {
  const S = t => t.split(' ').map(w => w.replace(/_/g, ' ')), M = t => Object.fromEntries(t.split('|').map(x => x.split(':').map(y => y.replace(/_/g, ' '))));
  const TANE = S('pencil bag book chair rubber desk ruler notebook crayon computer clock tablet hat T-shirt coat scarf dress umbrella robot kite train cake balloon puzzle teddy_bear cat dog bird rabbit turtle lamp sofa table bed apple banana pear strawberry carrot tomato potato egg cucumber lion elephant monkey car bus bike tree flower butterfly house'), COK = M('strawberry:strawberries|tomato:tomatoes|potato:potatoes|dress:dresses|bus:buses|scarf:|butterfly:'), cok = w => w in COK ? COK[w] : w + 's';
  const AZ = S('milk tea coffee water bread chicken meat fish broccoli spinach lettuce garlic grapes beans oranges'), KISI = S('brother sister pet garden friend'), BEDEN = { nose: 'a nose', mouth: 'a mouth', eye: 'two eyes', ear: 'two ears', hand: 'two hands', leg: 'two legs', arm: 'two arms' }, BENIM = M('family:ailemi|mother:annemi|father:babamı|school:okulumu|teacher:öğretmenimi|friend:arkadaşımı');
  /** Resimde açıkça görünen renk. İkisi de söylenebiliyorsa ikisi yazılır */
  const RENK = M('bag:blue|ruler:yellow|crayon:purple|clock:red|coat:yellow|balloon:red|teddy_bear:brown|apple:red|banana:yellow|pear:green|strawberry:red|carrot:orange|tomato:red|cucumber:green|cat:black|dog:brown|bird:blue|car:red|bus:yellow|bike:blue|tree:green|flower:pink|pencil:yellow|book:red|rubber:pink|T-shirt:yellow|dress:pink|monkey:brown|chair:orange,yellow,brown|desk:orange,brown');
  const RENKI = M('red:kırmızıyı|blue:maviyi|green:yeşili|yellow:sarıyı|pink:pembeyi|purple:moru|orange:turuncuyu|brown:kahverengiyi|black:siyahı|white:beyazı'), bir = w => (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w, buyuk = t => t[0].toLocaleUpperCase('tr') + t.slice(1), bil = w => !!Store.d.w[w];
  /** “kitap” → “kitabım”: “I have a book” Türkçede “Bir kitabım var” demektir */
  const IYE = M('su:suyum|armut:armudum|burun:burnum|ağız:ağzım|saat:saatim|portakallar:portakalım'), benim = t => { const A = t.split(' '), x = A.pop(), v = [...x].filter(c => 'aıoueiöü'.includes(c)).at(-1), ek = 'aı'.includes(v) ? 'ı' : 'ei'.includes(v) ? 'i' : 'ou'.includes(v) ? 'u' : 'ü'; return [...A, IYE[x] || (/[aıoueiöü]$/.test(x) ? x + 'm' : (x.length > 3 ? x.replace(/k$/, 'ğ').replace(/ç$/, 'c').replace(/p$/, 'b') : x) + ek + 'm')].join(' '); };
  /** Sevilen şeyler: [İngilizcesi, Türkçesi] */
  const SEV = () => [...TANE.filter(bil).map(w => [cok(w), WORDS[w].tr]).filter(x => x[0]), ...AZ.filter(bil).map(w => [w, WORDS[w].tr]), ...Object.keys(RENKI).filter(bil).map(w => [w, RENKI[w]]), ...Object.keys(BENIM).filter(bil).map(w => ['my ' + w, BENIM[w]])];
  const VAR = () => [...[...TANE, ...KISI].filter(bil).flatMap(w => [[bir(w), 'bir ' + benim(WORDS[w].tr)], ...(TANE.includes(w) && cok(w) ? [['two ' + cok(w), 'iki ' + benim(WORDS[w].tr)], ['three ' + cok(w), 'üç ' + benim(WORDS[w].tr)]] : [])]), ...Object.keys(BEDEN).filter(bil).map(w => [BEDEN[w], (/^two/.test(BEDEN[w]) ? 'iki ' : 'bir ') + benim(WORDS[w].tr)]), ...AZ.filter(bil).map(w => ['some ' + w, 'biraz ' + benim(WORDS[w].tr)])];
  /** Kabul edilen bütün cümleler → [İngilizcesi, Türkçesi] */
  const hepsi = (kind, w) => {
    if (kind === 'sev') return SEV().flatMap(([x, t]) => [[`I like ${x}.`, buyuk(t) + ' severim.'], [`I love ${x}.`, buyuk(t) + ' çok severim.'], [`I don't like ${x}.`, buyuk(t) + ' sevmem.']]);
    if (kind === 'var') return VAR().flatMap(([x, t]) => [`I have ${x}.`, `I've got ${x}.`].map(e => [e, `${buyuk(t)} var.`]));
    const t = WORDS[w].tr, C = (RENK[w] || '').split(',').filter(Boolean).map(c => [c, WORDS[c].tr]), a = bir(w), m = benim(t), CA = C.map(([c, r]) => [bir(c) + ' ' + w, r + ' bir ' + t, r + ' bir ' + m]);
    return [...[[a, 'bir ' + t, 'bir ' + m], ...CA].flatMap(([x, y, z]) => [[`It's ${x}.`, `Bu ${y}.`], [`It is ${x}.`, `Bu ${y}.`], [`This is ${x}.`, `Bu ${y}.`], [`I see ${x}.`, `${buyuk(y)} görüyorum.`], [`I have ${x}.`, `${buyuk(z)} var.`], [`I've got ${x}.`, `${buyuk(z)} var.`]]),
      ...C.flatMap(([c, r]) => [[`It's ${c}.`, `O ${r}.`], [`It is ${c}.`, `O ${r}.`], [`The ${w} is ${c}.`, `${buyuk(t)} ${r}.`], [`My ${w} is ${c}.`, `${buyuk(m)} ${r}.`]]), [`This is my ${w}.`, `Bu benim ${m}.`], ...(cok(w) ? [[`I like ${cok(w)}.`, `${buyuk(t)} severim.`]] : [])];
  };
  /** Panda'nın kendi kayıtlarından okuyabildiği örnekler. Resimde ayrı ayrı kalıplardan en çok dört, ötekilerde rastgele üç */
  const ornek = (kind, w) => { const okunur = e => joinOf(e).length; if (kind !== 'resim') return shuffle(hepsi(kind, w).map(x => x[0]).filter(e => /^I (like (?!my )|have )|^I've got /.test(e) && okunur(e))).slice(0, 3); const a = bir(w), c = (RENK[w] || '').split(',')[0]; return [`It's ${a}.`, `It's ${c}.`, `The ${w} is ${c}.`, `I see ${a}.`, `I have ${a}.`].filter(okunur).slice(0, 4); };
  const gor = re => Object.keys(Store.d.met).some(k => re.test(k)), KALIP = { resim: /^(it's|it is|this is) an? /, sev: /^i like /, var: /^(i have|i've got) an? / }, ACIK = { sev: 'I like …', var: 'I have …' };
  return { TANE, RENK, RENKI, KALIP, hepsi, ornek, acik: (k, w) => (Store.d.serbest[k]?.n || 0) < 2 ? k === 'resim' ? `It's ${bir(w).split(' ')[0]} …` : ACIK[k] : '', tr: (kind, w, en) => mean(en) || (hepsi(kind, w).find(x => x[0] === en) || [])[1] || '',
    /** Sorulabilecek hâli: kalıbını bir derste görmüş ve en az dört sözünü öğrenmiş olmalı. unit: yalnızca o temanın sözlerinden */
    soru(kind, unit = null) {
      if (!gor(KALIP[kind])) return null; const son = Store.d.serbest.resim?.son || [], U = w => !unit || WORDS[w].unit === unit.id; let w = '';
      if (kind === 'resim') { const A = shuffle(TANE.filter(x => bil(x) && RENK[x] && U(x) && ornek('resim', x).length > 1)); w = A.find(x => !son.some(e => partKey(e).split(' ').includes(x.toLowerCase()))) || A[0]; if (!w) return null; }
      else if ((kind === 'sev' ? SEV() : VAR()).length < 4 || !ornek(kind).length || (unit && ![...TANE, ...AZ].some(x => bil(x) && U(x)))) return null;
      return { type: 'speak', serbest: true, kind, w0: w, soru: SAY[kind], sorutr: '', who: 'panda', en: '', tr: '', ...(w ? { img: WORDS[w].img } : {}), ...(unit ? { unit: unit.id } : {}) };
    },
    /** En uzun süredir sorulmayan önce */
    sirada(unit = null) { return ['resim', 'sev', 'var'].map(k => this.soru(k, unit)).filter(Boolean).sort((a, b) => (Store.d.serbest[a.kind]?.t || 0) - (Store.d.serbest[b.kind]?.t || 0)); },
    /** Kendi kurduğu cümle (yalnızca bu cihazda durur, veli panelinde görünür) */
    yaz(kind, en) { const x = Store.d.serbest[kind] ||= { n: 0, t: 0, son: [] }; x.t = Date.now(); if (en) { x.n++; x.son = [en, ...x.son.filter(y => y !== en)].slice(0, 5); } },
  };
})();
// Örneklerde geçen “a cat, an apple…” Panda'nın parça kayıtlarına girer
Object.keys(Serbest.RENK).forEach(w => { const t = (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w; PART_SAY[partKey(t)] ||= t; });
