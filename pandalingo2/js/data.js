/* PandaLingo — ders içeriği.
   MEB 2. sınıf İngilizce (Türkiye Yüzyılı Maarif Modeli) 6 temasına göre düzenlenmiştir.
   Resim kodları: 'vocab5' → art/vocab.webp 5. kare · '@pets-1' → tek resim
   'n:7' sayı · 'c:red' renk · 'd:Mon' takvim · 'z:big:touch9' büyük/küçük çifti
   'x:3:schoolkit4' aynı nesneden üç tane · 'x:2:vocab5:0' çift, 0. olan aynalı (göz, kol)
   'i:home4:family0' oturma odasında anne · 'i:home4:@pets-1:5' oturma odasında beş kedi
   Resim sözle çelişmemeli (sayı, renk, yer): denetim tools/test/resim.cjs */
const WORDS = {};
const w = (en, tr, img, extra) => { WORDS[en] = { en, tr, img, ...extra }; return en; };
const L = (en, tr, words, sentences, dialogs = []) => ({ en, tr, words, sentences, dialogs });
// cümle: [İngilizce, Türkçe, resim]   ·   diyalog: [soru, sorunun Türkçesi, doğru yanıt, yanıtın Türkçesi, yanlış yanıt, makul ama yanlış yanıt]
const ask = (img, ...d) => Object.assign(d, { img }); // resimli diyalog: aynı sorunun doğru yanıtı resme göre değişir, çocuk resme bakmadan bilemez
// Kalıp dersi: bütün kelimeleri eski, yalnızca cümleleri yeni (akışı lesson.js → Make.pattern). İlk diyalog ilk iki cümleyle, ötekiler hepsiyle çözülebilmeli

const UNITS = [
{ id: 'u1', en: 'School Life', tr: 'Okul Hayatı', hue: 'leaf', deco: 'school', host: 'cat', lessons: [
  L('Hello!', 'Selamlaşma', [
    w('Hello', 'Merhaba', 'vocab0'), w('Good morning', 'Günaydın', 'vocab1'), w('Goodbye', 'Hoşça kal', 'vocab2'), w('Welcome', 'Hoş geldin', 'family11')],
    [['Hello, Panda!', 'Merhaba, Panda!'], ['Good morning, Mrs Kaya!', 'Günaydın, Bayan Kaya!']],
    [['Good morning!', 'Günaydın!', 'Good morning!', 'Günaydın!', 'Goodbye!']]),
  L('My name is…', 'Tanışma', [
    w('name', 'isim', '@intro-0'), w('boy', 'erkek çocuk', '@school-4'), w('girl', 'kız çocuk', '@school-5'), w('friend', 'arkadaş', '@school-2')],
    [['What is your name?', 'Senin adın ne?'], ['My name is Panda.', 'Benim adım Panda.'], ['Nice to meet you.', 'Tanıştığımıza memnun oldum.']],
    [['What is your name?', 'Senin adın ne?', 'My name is Panda.', 'Benim adım Panda.', 'Nice to meet you.', 'Good morning!']]),
  L('How are you?', 'Nasılsın?', [
    w('fine', 'iyi', '@intro-3'), w('thank you', 'teşekkür ederim', '@intro-4'), w('Hi', 'Selam', 'touch14')],
    [['How are you?', 'Nasılsın?'], ['I am fine, thank you.', 'İyiyim, teşekkür ederim.']],
    [['How are you?', 'Nasılsın?', 'I am fine, thank you.', 'İyiyim, teşekkür ederim.', 'My name is Panda.', 'Nice to meet you.']]),
  L('People at School', 'Okulda kim var?', [
    w('teacher', 'öğretmen', '@school-0'), w('pupil', 'öğrenci', '@school-1'), w('headmaster', 'müdür', '@headmaster'), 'friend'],
    [['She is my teacher.', 'O benim öğretmenim.', '@school-0'], ['I am a pupil.', 'Ben bir öğrenciyim.', '@school-1'], ['He is my friend.', 'O benim arkadaşım.', '@school-2']]),
  L('My School', 'Okulum', [
    w('school', 'okul', '@school-3'), w('classroom', 'sınıf', 'supplies0'), w('library', 'kütüphane', '@room-0'), w('garden', 'bahçe', '@room-3')],
    [['This is my school.', 'Bu benim okulum.', '@school-3'], ['I am in the library.', 'Ben kütüphanedeyim.', '@room-0']],
    [['Where are you?', 'Neredesin?', 'I am in the library.', 'Ben kütüphanedeyim.', 'I am fine, thank you.', 'I am a pupil.']]),
  L('Around the School', 'Okulda gezelim', [
    w('canteen', 'kantin', '@room-1'), w('playground', 'oyun alanı', '@room-2'), w('sports hall', 'spor salonu', '@room-4'), w("teachers' room", 'öğretmenler odası', 'supplies2')],
    [['I am in the canteen.', 'Ben kantindeyim.', '@room-1'], ['She is in the playground.', 'O, oyun alanında.', '@room-2']],
    [['Where is she?', 'O nerede?', 'She is in the playground.', 'O, oyun alanında.', 'She is my teacher.', 'I am in the library.']]),
  L('Days 1', 'Günler 1', [
    w('Monday', 'pazartesi', 'd:Mon'), w('Tuesday', 'salı', 'd:Tue'), w('Wednesday', 'çarşamba', 'd:Wed'), w('Thursday', 'perşembe', 'd:Thu')],
    [['Today is Monday.', 'Bugün pazartesi.', 'd:Mon'], ['Today is Thursday.', 'Bugün perşembe.', 'd:Thu']],
    [ask('d:Mon', 'What day is it today?', 'Bugün günlerden ne?', 'Today is Monday.', 'Bugün pazartesi.', 'Today is Thursday.', 'I am in the library.')]),
  L('Days 2', 'Günler 2', [
    w('Friday', 'cuma', 'd:Fri'), w('Saturday', 'cumartesi', 'd:Sat'), w('Sunday', 'pazar', 'd:Sun')],
    [['Today is Friday.', 'Bugün cuma.', 'd:Fri'], ['Goodbye! See you on Monday.', 'Hoşça kal! Pazartesi görüşürüz.']],
    [ask('d:Fri', 'What day is it today?', 'Bugün günlerden ne?', 'Today is Friday.', 'Bugün cuma.', 'Today is Monday.', 'I am in the library.')]),
  { ...L('Kids at School', 'Okulda çocuklar', [
    w('kid', 'çocuk', 'moves9'), w('lunch hall', 'yemekhane', 'supplies1'), w('read a book', 'kitap okumak', 'moves6'), w('write', 'yazmak', 'moves7')],
    [['The kids are in the lunch hall.', 'Çocuklar yemekhanede.', 'moves15'], ['I can read a book.', 'Ben kitap okuyabilirim.', 'moves6'], ['I can write my name.', 'Ben adımı yazabilirim.', 'moves7']],
    [['Where are the kids?', 'Çocuklar nerede?', 'The kids are in the lunch hall.', 'Çocuklar yemekhanede.', 'She is in the playground.', 'I am in the library.']]), no: 10 }, // 9 numara kaldırılan bir dersindi; eski kayıtlarda bitmiş görünür
  { ...L('Who Is This?', 'Bu kim?', ['pupil', 'teacher', 'headmaster', 'friend'],
    [['This is Mrs Kaya.', 'Bu, Bayan Kaya.', '@school-0'], ['She is a teacher.', 'O bir öğretmen.', '@school-0'], ['This is Mr Kaya.', 'Bu, Bay Kaya.', '@headmaster'], ['He is a pupil.', 'O bir öğrenci.', '@school-1']],
    [ask('@school-0', 'Who is she?', 'O kim?', 'She is a teacher.', 'O bir öğretmen.', 'She is in the playground.', 'I am a pupil.'), ask('@school-0', 'Who is this?', 'Bu kim?', 'This is Mrs Kaya.', 'Bu, Bayan Kaya.', 'This is my school.', 'This is Mr Kaya.'),
      ask('@school-1', 'Who is he?', 'O kim?', 'He is a pupil.', 'O bir öğrenci.', 'He is a teacher.', 'This is my school.'), ask('@headmaster', 'Who is this?', 'Bu kim?', 'This is Mr Kaya.', 'Bu, Bay Kaya.', 'This is my school.', 'This is Mrs Kaya.')]), no: 11 },
  { ...L('Come Here!', 'Buraya gel!', ['friend', 'fine', 'thank you', 'Good morning'],
    [['I am fine. And you?', 'İyiyim. Ya sen?', '@intro-3'], ['Come here, please.', 'Buraya gel, lütfen.', 'family11'], ['I am fine, thank you. And you?', 'İyiyim, teşekkür ederim. Ya sen?', '@intro-3'], ['Come here, Panda!', 'Buraya gel, Panda!', 'family11']],
    [['How are you?', 'Nasılsın?', 'I am fine. And you?', 'İyiyim. Ya sen?', 'Nice to meet you.', 'My name is Panda.'], ['Come here, please.', 'Buraya gel, lütfen.', 'Here I am!', 'İşte geldim!', 'I am fine, thank you.', 'Goodbye!'],
      ['I am fine. And you?', 'İyiyim. Ya sen?', 'I am fine, thank you.', 'İyiyim, teşekkür ederim.', 'My name is Panda.', 'Goodbye!']]), no: 12 },
], story: { en: 'The New Friend', tr: 'Yeni Arkadaş', cast: ['rabbit', 'fox'], lines: [
    ['rabbit', 'Hello! Good morning!', 'Merhaba! Günaydın!'],
    ['?', 'Good morning!', 'Günaydın!', 'Goodbye!', 'Thank you!'],
    ['rabbit', 'My name is Pamuk. What is your name?', 'Benim adım Pamuk. Senin adın ne?'],
    ['fox', 'My name is Tarçın. Nice to meet you.', 'Benim adım Tarçın. Tanıştığımıza memnun oldum.'],
    ['rabbit', 'How are you?', 'Nasılsın?'],
    ['?', 'I am fine, thank you.', 'İyiyim, teşekkür ederim.', 'I am in the library.', 'My name is Panda.'],
    ['fox', 'Look! This is our classroom.', 'Bak! Bu bizim sınıfımız.'],
    ['rabbit', 'And she is our teacher!', 'Ve o bizim öğretmenimiz!'],
    ['q', 'Pamuk ve Tarçın nerede?', 'Okulda', 'Kantinde yemekte', 'Evde'] ] } },

{ id: 'u2', en: 'Classroom Life', tr: 'Sınıf Hayatı', hue: 'sky', deco: 'pencil', host: 'fox', lessons: [
  L('School Things', 'Okul eşyaları', [
    w('pencil', 'kurşun kalem', 'schoolkit4'), w('bag', 'çanta', 'schoolkit5'), w('book', 'kitap', 'schoolkit6'), w('chair', 'sandalye', 'schoolkit7')],
    [['This is a pencil.', 'Bu bir kurşun kalem.', 'schoolkit4'], ['This is my bag.', 'Bu benim çantam.', 'schoolkit5']],
    [ask('schoolkit4', 'What is this?', 'Bu nedir?', 'This is a pencil.', 'Bu bir kurşun kalem.', 'This is a book.', 'This is my bag.')]),
  L('On My Desk', 'Sıramın üstünde', [
    w('rubber', 'silgi', 'schoolkit8'), w('desk', 'sıra', 'schoolkit9'), w('ruler', 'cetvel', 'schoolkit10'), w('board', 'tahta', 'schoolkit11')],
    [['I have a ruler.', 'Benim bir cetvelim var.', 'schoolkit10'], ['This is my desk.', 'Bu benim sıram.', 'schoolkit9']],
    [ask('schoolkit10', 'What is this?', 'Bu nedir?', 'This is a ruler.', 'Bu bir cetvel.', 'This is a pencil.', 'This is my desk.')]),
  L('Colours 1', 'Renkler 1', [
    w('red', 'kırmızı', 'c:red'), w('blue', 'mavi', 'c:blue'), w('yellow', 'sarı', 'c:yellow'), w('green', 'yeşil', 'c:green')],
    [['The book is red.', 'Kitap kırmızı.', 'schoolkit6'], ['The bag is blue.', 'Çanta mavi.', 'schoolkit5']],
    [ask('schoolkit6', 'What colour is the book?', 'Kitap ne renk?', 'The book is red.', 'Kitap kırmızı.', 'The bag is blue.', 'This is a book.')]),
  L('Colours 2', 'Renkler 2', [
    w('pink', 'pembe', 'c:pink'), w('orange', 'turuncu', 'c:orange'), w('purple', 'mor', 'c:purple'), w('brown', 'kahverengi', 'c:brown')],
    [['The rubber is pink.', 'Silgi pembe.', 'schoolkit8'], ['I like purple.', 'Ben moru severim.', 'c:purple']],
    [['What colour is the rubber?', 'Silgi ne renk?', 'The rubber is pink.', 'Silgi pembe.', 'I have a ruler.', 'The book is red.']]),
  L('Listen and Do!', 'Dinle ve yap', [
    w('stand up', 'ayağa kalk', 'feel13'), w('sit down', 'otur', 'feel12'), w('listen', 'dinle', 'feel14'), w('look', 'bak', 'feel15')],
    [['Stand up, please.', 'Ayağa kalk, lütfen.', 'feel13'], ['Listen to the teacher.', 'Öğretmeni dinle.', 'feel14']]),
  L('Open and Close', 'Aç ve kapat', [
    w('open', 'aç', 'feel10'), w('close', 'kapat', 'feel11'), w('door', 'kapı', 'schoolkit12'), w('window', 'pencere', 'schoolkit13')],
    [['Open the book.', 'Kitabı aç.', 'feel10'], ['Close the door, please.', 'Kapıyı kapat, lütfen.', 'schoolkit12'], ['Open the window.', 'Pencereyi aç.', 'schoolkit13']]),
  L('Numbers 1–5', 'Sayılar 1–5', [
    w('one', 'bir', 'n:1'), w('two', 'iki', 'n:2'), w('three', 'üç', 'n:3'), w('four', 'dört', 'n:4'), w('five', 'beş', 'n:5')],
    [['I have two books.', 'Benim iki kitabım var.', 'x:2:schoolkit6'], ['I see three pencils.', 'Üç kurşun kalem görüyorum.', 'x:3:schoolkit4']]),
  L('Numbers 6–10', 'Sayılar 6–10', [
    w('six', 'altı', 'n:6'), w('seven', 'yedi', 'n:7'), w('eight', 'sekiz', 'n:8'), w('nine', 'dokuz', 'n:9'), w('ten', 'on', 'n:10')],
    [['I am seven years old.', 'Ben yedi yaşındayım.', 'n:7'], ['I have ten pencils.', 'Benim on kurşun kalemim var.', 'x:10:schoolkit4']],
    [['How old are you?', 'Kaç yaşındasın?', 'I am seven years old.', 'Ben yedi yaşındayım.', 'I have ten pencils.', 'I am fine, thank you.']]),
  L('Numbers 11–15', 'Sayılar 11–15', [
    w('eleven', 'on bir', 'n:11'), w('twelve', 'on iki', 'n:12'), w('thirteen', 'on üç', 'n:13'), w('fourteen', 'on dört', 'n:14'), w('fifteen', 'on beş', 'n:15')],
    [['I see twelve chairs.', 'On iki sandalye görüyorum.', 'x:12:schoolkit7'], ['The number is fifteen.', 'Sayı on beş.', 'n:15']]),
  L('Numbers 16–20', 'Sayılar 16–20', [
    w('sixteen', 'on altı', 'n:16'), w('seventeen', 'on yedi', 'n:17'), w('eighteen', 'on sekiz', 'n:18'), w('nineteen', 'on dokuz', 'n:19'), w('twenty', 'yirmi', 'n:20')],
    [['I have twenty crayons.', 'Benim yirmi pastel boyam var.', 'x:20:supplies8'], ['The number is sixteen.', 'Sayı on altı.', 'n:16']]),
  L('My Pencil Case', 'Kalem kutum', [
    w('notebook', 'defter', 'supplies7'), w('crayon', 'pastel boya', 'supplies8'), w('pencil case', 'kalem kutusu', 'supplies9'), w('sharpener', 'kalemtıraş', 'supplies10')],
    [['This is my notebook.', 'Bu benim defterim.', 'supplies7'], ['The pencil case is blue.', 'Kalem kutusu mavi.', 'supplies9']]),
  L('Art Class', 'Resim dersi', [
    w('scissors', 'makas', 'supplies13'), w('glue', 'yapıştırıcı', 'supplies12'), w('computer', 'bilgisayar', 'schoolkit14'), w('tablet', 'tablet', 'schoolkit15')],
    [['Can I have the glue, please?', 'Yapıştırıcıyı alabilir miyim, lütfen?', 'supplies12'], ['The scissors are blue.', 'Makas mavi.', 'supplies13']],
    [['Can I have the glue, please?', 'Yapıştırıcıyı alabilir miyim, lütfen?', 'Yes, here you are.', 'Evet, buyur.', 'Thank you!', 'I have a ruler.']]),
  L('Look Around!', 'Sınıfa bakalım', [
    w('smart board', 'akıllı tahta', 'supplies3'), w('bookcase', 'kitaplık', 'supplies4'), w('clock', 'saat', 'home15'), w('wall', 'duvar', 'supplies5')],
    [['The clock is on the wall.', 'Saat duvarda.', 'moves14'], ['This is a bookcase.', 'Bu bir kitaplık.', 'supplies4'], ['Look at the smart board.', 'Akıllı tahtaya bak.', 'supplies3']],
    [['Where is the clock?', 'Saat nerede?', 'The clock is on the wall.', 'Saat duvarda.', 'This is a bookcase.', 'I am in the library.']]),
  L("Let's Draw!", 'Hadi resim çizelim', [
    w('coloured pencils', 'boya kalemleri', 'supplies6'), w('chalk', 'tebeşir', 'supplies11'), w('black', 'siyah', 'c:black'), w('white', 'beyaz', 'c:white'), w('draw', 'çizmek', 'moves8')],
    [["Let's draw!", 'Hadi çizelim!', 'moves8'], ['The chalk is white.', 'Tebeşir beyaz.', 'supplies11'], ['I have coloured pencils.', 'Benim boya kalemlerim var.', 'supplies6']],
    [["Let's draw!", 'Hadi çizelim!', 'Great idea!', 'Harika fikir!', 'Yes, here you are.', 'Good morning!']]),
  L('What Colour Is It?', 'O ne renk?', ['yellow', 'pencil', 'rubber', 'pink'],
    [["It's a pencil.", 'O bir kurşun kalem.', 'schoolkit4'], ["It's yellow.", 'O sarı.', 'schoolkit4'], ['What colour is it?', 'O ne renk?', 'schoolkit4'], ["It's a rubber.", 'O bir silgi.', 'schoolkit8']],
    [ask('schoolkit4', 'What is it?', 'O nedir?', "It's a pencil.", 'O bir kurşun kalem.', "It's a book.", "It's yellow."), ask('schoolkit4', 'What colour is it?', 'O ne renk?', "It's yellow.", 'O sarı.', "It's blue.", "It's a pencil."),
      ask('schoolkit8', 'What is it?', 'O nedir?', "It's a rubber.", 'O bir silgi.', "It's a pencil.", "It's pink."), ask('schoolkit8', 'What colour is it?', 'O ne renk?', "It's pink.", 'O pembe.', "It's yellow.", "It's a rubber.")]),
  L('Can I Go?', 'Gidebilir miyim?', ['garden', 'library', 'canteen', 'playground'],
    [['Can I go to the garden?', 'Bahçeye gidebilir miyim?', '@room-3'], ['Yes, you can.', 'Evet, olur.'], ['Can I go to the bathroom, please?', 'Tuvalete gidebilir miyim, lütfen?', 'home3'], ['Can I go to the library?', 'Kütüphaneye gidebilir miyim?', '@room-0']],
    [ask('@room-3', 'Can I go to the garden?', 'Bahçeye gidebilir miyim?', 'Yes, you can.', 'Evet, olur.', 'Yes, here you are.', 'I am in the library.'), ask('home3', 'Yes, Panda?', 'Evet, Panda?', 'Can I go to the bathroom, please?', 'Tuvalete gidebilir miyim, lütfen?', 'Can I go to the garden?', 'Can I go to the library?'),
      ask('@room-0', 'Can I go to the library?', 'Kütüphaneye gidebilir miyim?', 'Yes, you can.', 'Evet, olur.', 'Yes, here you are.', 'Yes, I can.'), ask('@room-0', 'Yes, Panda?', 'Evet, Panda?', 'Can I go to the library?', 'Kütüphaneye gidebilir miyim?', 'Can I go to the bathroom, please?', 'Can I go to the garden?')]),
], story: { en: 'The Lost Pencil', tr: 'Kayıp Kalem', cast: ['fox', 'cat'], lines: [
    ['cat', 'Good morning! Open the book, please.', 'Günaydın! Kitabı aç, lütfen.'],
    ['fox', 'Oh no! My pencil!', 'Olamaz! Kalemim!'],
    ['cat', 'What colour is the pencil?', 'Kalem ne renk?'],
    ['?', 'It is yellow.', 'O sarı.', 'It is Monday.', "It's a pencil."],
    ['fox', 'One, two, three… Three red pencils.', 'Bir, iki, üç… Üç kırmızı kalem.'],
    ['cat', 'Look! What is this?', 'Bak! Bu nedir?'],
    ['?', 'This is my pencil!', 'Bu benim kalemim!', 'This is my bag.', 'It is yellow.'],
    ['fox', 'Thank you!', 'Teşekkür ederim!'],
    ['q', 'Tarçın neyi kaybetti?', 'Kalemini', 'Çantasını', 'Kitabını'] ] } },

{ id: 'u3', en: 'Personal Life', tr: 'Kişisel Yaşam', hue: 'berry', deco: 'heart', host: 'rabbit', lessons: [
  L('My Face', 'Yüzüm', [
    w('eye', 'göz', 'vocab5'), w('nose', 'burun', 'vocab6'), w('ear', 'kulak', 'vocab7'), w('mouth', 'ağız', 'vocab8')],
    [['I have two eyes.', 'Benim iki gözüm var.', 'x:2:vocab5:0'], ['This is my nose.', 'Bu benim burnum.', 'touch1']]),
  L('My Body', 'Vücudum', [
    w('hand', 'el', 'vocab9'), w('foot', 'ayak', 'vocab10'), w('arm', 'kol', 'closet2'), w('leg', 'bacak', 'closet1')],
    [['This is my hand.', 'Bu benim elim.', 'vocab9'], ['I have two arms.', 'Benim iki kolum var.', 'x:2:closet2:1']]),
  L('Head to Toe', 'Baştan ayağa', [
    w('head', 'baş', 'closet3'), w('hair', 'saç', 'closet5'), w('face', 'yüz', 'closet4'), w('body', 'vücut', 'closet0')],
    [['Wash your face.', 'Yüzünü yıka.', 'closet4'], ['My hair is brown.', 'Saçım kahverengi.', 'closet5']]),
  L('Touch Your Nose!', 'Dokun bakalım!', [w('touch', 'dokun', 'touch1'), 'head', 'ear', 'mouth'],
    [['Touch your nose.', 'Burnuna dokun.', 'touch1'], ['Touch your head.', 'Başına dokun.', 'touch0'], ['Touch your ear.', 'Kulağına dokun.', 'touch2'], ['Touch your mouth.', 'Ağzına dokun.', 'touch4']]),
  L('My Clothes', 'Giysilerim', [
    w('T-shirt', 'tişört', 'closet6'), w('trousers', 'pantolon', 'closet7'), w('shoes', 'ayakkabı', 'play8'), w('hat', 'şapka', 'play11')],
    [['My T-shirt is yellow.', 'Tişörtüm sarı.', 'closet6'], ['I have a hat.', 'Benim bir şapkam var.', 'play11']],
    [['What colour is your T-shirt?', 'Tişörtün ne renk?', 'My T-shirt is yellow.', 'Tişörtüm sarı.', 'I have a hat.', 'The book is red.']]),
  L('Get Dressed', 'Giyinelim', [
    w('dress', 'elbise', 'play7'), w('socks', 'çorap', 'play9'), w('coat', 'mont', 'play10'), w('scarf', 'atkı', 'closet8')],
    [['Put on your coat.', 'Montunu giy.', 'play10'], ['The dress is pink.', 'Elbise pembe.', 'play7']]),
  L('Ready to Go', 'Çıkmaya hazırım', [
    w('glasses', 'gözlük', 'closet9'), w('gloves', 'eldiven', 'closet10'), w('umbrella', 'şemsiye', 'closet11')],
    [['Where is my umbrella?', 'Şemsiyem nerede?', 'closet11'], ['The gloves are red.', 'Eldivenler kırmızı.', 'closet10']]),
  L('How Do You Feel? 1', 'Duygular 1', [
    w('happy', 'mutlu', 'feel0'), w('sad', 'üzgün', 'feel1'), w('tired', 'yorgun', 'feel2'), w('hungry', 'aç (karnı aç)', 'feel3')],
    [['I am happy.', 'Ben mutluyum.', 'feel0'], ['He is hungry.', 'Onun karnı aç.', 'feel3']],
    [['How do you feel?', 'Nasıl hissediyorsun?', 'I am happy.', 'Ben mutluyum.', 'I am in the library.', 'I am seven years old.']]),
  L('How Do You Feel? 2', 'Duygular 2', [
    w('sleepy', 'uykulu', 'feel4'), w('angry', 'kızgın', 'feel5'), w('surprised', 'şaşkın', 'feel6')],
    [['The cat is angry.', 'Kedi kızgın.', 'feel9'], ['I am sleepy.', 'Uykum var.', 'feel4']],
    [['Are you angry?', 'Kızgın mısın?', 'No, I am happy.', 'Hayır, mutluyum.', 'Yes, here you are.', 'Yes, it is red.']]),
  // yeni dersler hep bölümün SONUNA eklenir: ders numarası ilerleme kaydının anahtarıdır
  L("I've Got…", 'Nelerim var?', ['nose', 'ear', 'eye', 'trousers'],
    [["I've got a nose.", 'Benim bir burnum var.', 'touch1'], ["I've got two ears.", 'Benim iki kulağım var.', 'x:2:vocab7:0'], ["I've got blue trousers.", 'Benim mavi pantolonum var.', 'closet7']],
    [['What have you got?', 'Neyin var?', "I've got a nose.", 'Benim bir burnum var.', 'My T-shirt is yellow.', 'I am happy.'], ['How many ears have you got?', 'Kaç kulağın var?', "I've got two ears.", 'Benim iki kulağım var.', 'I am seven years old.', "I've got a nose."]]),
  L("How's the Weather?", 'Hava durumu', [
    w('hot', 'sıcak', 'family12'), w('cold', 'soğuk', 'family13'), w("It's raining", 'yağmur yağıyor', 'out4'), w("It's snowing", 'kar yağıyor', 'family15')],
    [["It's hot.", 'Hava sıcak.', 'family12'], ["It's cold. Put on your coat.", 'Hava soğuk. Montunu giy.', 'family13'], ["It's raining. Where is my umbrella?", 'Yağmur yağıyor. Şemsiyem nerede?', 'out4']],
    [ask('family13', "How's the weather?", 'Hava nasıl?', "It's cold.", 'Hava soğuk.', "It's hot.", 'I am fine, thank you.')]),
  L("Let's Move!", 'Hareket zamanı', [
    w('run', 'koşmak', 'moves0'), w('jump', 'zıplamak', 'moves1'), w('swim', 'yüzmek', 'moves2'), w('play', 'oynamak', 'moves4')],
    [['I can run.', 'Ben koşabilirim.', 'moves0'], ['I can jump.', 'Ben zıplayabilirim.', 'moves1'], ["Let's play!", 'Hadi oynayalım!', 'moves4']],
    [['Can you swim?', 'Yüzebilir misin?', 'Yes, I can.', 'Evet, yapabilirim.', 'Yes, you can.', 'Yes, it is.']]),
  L('Is He Happy?', 'O mutlu mu?', ['sad', 'happy', 'angry', 'hungry'],
    [['Is he happy?', 'O mutlu mu?', 'feel0'], ['Yes, he is.', 'Evet, öyle.', 'feel0'], ['Is she sad?', 'O üzgün mü?', '@school-5'], ["No, she isn't.", 'Hayır, değil.', '@school-5']],
    [ask('feel0', 'Is he happy?', 'O mutlu mu?', 'Yes, he is.', 'Evet, öyle.', "No, he isn't.", 'Yes, I can.'), ask('@school-5', 'Is she sad?', 'O üzgün mü?', "No, she isn't.", 'Hayır, değil.', 'No, I am happy.', 'Yes, she is.'),
      ask('feel1', 'Is he happy?', 'O mutlu mu?', "No, he isn't.", 'Hayır, değil.', 'No, I am happy.', 'Yes, he is.'), ask('feel5', 'Is he angry?', 'O kızgın mı?', 'Yes, he is.', 'Evet, öyle.', 'No, I am happy.', "No, he isn't.")]),
], story: { en: 'A Snowy Day', tr: 'Karlı Bir Gün', cast: ['rabbit', 'turtle'], lines: [
    ['turtle', 'Hello, Pamuk! How are you?', 'Merhaba Pamuk! Nasılsın?'],
    ['rabbit', 'I am sad. Where is my hat?', 'Üzgünüm. Şapkam nerede?'],
    ['turtle', 'Is it a red hat?', 'Kırmızı bir şapka mı?'],
    ['?', 'Yes, it is red.', 'Evet, o kırmızı.', 'Yes, I am happy!', 'Yes, I can.'],
    ['turtle', 'Touch your head!', 'Başına dokun!'],
    ['rabbit', 'Oh! My hat is on my head!', 'Aa! Şapkam başımda!'],
    ['turtle', 'Are you happy now?', 'Şimdi mutlu musun?'],
    ['?', 'Yes, I am happy!', 'Evet, mutluyum!', 'Yes, you can.', 'Yes, it is red.'],
    ['q', 'Pamuk’un şapkası neredeydi?', 'Başında', 'Çantasında', 'Okulda'] ] } },

{ id: 'u4', en: 'Family Life', tr: 'Aile Hayatı', hue: 'sun', deco: 'home', host: 'turtle', lessons: [
  L('My Family', 'Ailem', [
    w('mother', 'anne', 'family0'), w('father', 'baba', 'family1'), w('sister', 'kız kardeş', 'family2'), w('brother', 'erkek kardeş', 'family3')],
    [['This is my mother.', 'Bu benim annem.', 'family0'], ['This is my brother.', 'Bu benim erkek kardeşim.', 'family3']],
    [ask('family0', 'Who is she?', 'O kim?', 'She is my mother.', 'O benim annem.', 'He is my brother.', 'She is in the playground.')]),
  L('Big Family', 'Büyük aile', [
    w('grandmother', 'büyükanne', 'family5'), w('grandfather', 'büyükbaba', 'family6'), w('baby', 'bebek', 'family4'), w('family', 'aile', 'family7')],
    [['I love my family.', 'Ailemi seviyorum.', 'family7'], ['He is my grandfather.', 'O benim büyükbabam.', 'family6']],
    [ask('family6', 'Who is he?', 'O kim?', 'He is my grandfather.', 'O benim büyükbabam.', 'He is hungry.', 'She is my mother.')]),
  L('Big and Small', 'Büyük, küçük', [
    w('big', 'büyük', 'z:big:touch9'), w('small', 'küçük', 'z:small:touch9'), w('tall', 'uzun (boylu)', '@tall'), w('short', 'kısa (boylu)', '@short')],
    [['The ball is big.', 'Top büyük.', 'z:big:touch9'], ['My father is tall.', 'Babam uzun boylu.', '@tall']]),
  L('What Do They Look Like?', 'Dış görünüş', [
    w('long hair', 'uzun saç', 'neighbors13'), w('short hair', 'kısa saç', 'neighbors12'), 'glasses', 'tall'],
    [['She has long hair.', 'Onun uzun saçı var.', 'neighbors13'], ['He has short hair.', 'Onun kısa saçı var.', 'neighbors12'], ['She has glasses.', 'Onun gözlüğü var.', 'family5']]),
  L('My Toys', 'Oyuncaklarım', [
    w('teddy bear', 'oyuncak ayı', 'play0'), w('train', 'tren', '@train'), w('kite', 'uçurtma', 'play2'), w('robot', 'robot', 'play3')],
    [['I have a teddy bear.', 'Benim bir oyuncak ayım var.', 'play0'], ['The train is red.', 'Tren kırmızı.', '@train']],
    [ask('play3', 'What is this?', 'Bu nedir?', 'This is my robot.', 'Bu benim robotum.', 'This is my bag.', 'The train is red.')]),
  L('Family Party', 'Aile kutlaması', [
    w('balloon', 'balon', 'play4'), w('cake', 'pasta', 'play13'), w('gift', 'hediye', 'play12'), w('puzzle', 'yapboz', 'play5')],
    [['Happy birthday!', 'Doğum günün kutlu olsun!', 'play13'], ['This gift is for you.', 'Bu hediye senin için.', 'play12']],
    [['This gift is for you.', 'Bu hediye senin için.', 'Thank you!', 'Teşekkür ederim!', 'Happy birthday!', 'Yes, here you are.'], ask('play13', 'Is it your birthday?', 'Senin doğum günün mü?', 'Yes, it is.', 'Evet, öyle.', 'Yes, I can.', "No, it isn't.")]),
  L('Dad, Son, Daughter', 'Baba, oğul, kız', [
    w('dad', 'baba', 'moves10'), w('son', 'oğul', 'closet14'), w('daughter', 'kız evlat', 'closet15')],
    [['I love my dad.', 'Babamı seviyorum.', 'moves10'], ['He is my son.', 'O benim oğlum.', 'closet14'], ['She is my daughter.', 'O benim kızım.', 'closet15']],
    [['Who is she?', 'O kim?', 'She is my daughter.', 'O benim kızım.', 'She has long hair.', 'He is my son.'], ['Who is he?', 'O kim?', 'He is my son.', 'O benim oğlum.', 'He has short hair.', 'She is my daughter.']]),
  L('Blond or Dark?', 'Sarı mı, koyu mu?', [
    w('blond hair', 'sarı saç', 'moves12'), w('dark hair', 'koyu saç', 'moves13'), w('handsome', 'yakışıklı', 'moves11')],
    [['She has blond hair.', 'Onun sarı saçı var.', 'moves12'], ['She has dark hair.', 'Onun koyu saçı var.', 'moves13'], ['He is handsome.', 'O yakışıklı.', 'moves11']]),
  L('What Colour Are Her Eyes?', 'Gözleri ne renk?', ['eye', 'blue', 'brown', 'mother'],
    [['She has got blue eyes.', 'Onun mavi gözleri var.', 'moves12'], ['My mother has got brown eyes.', 'Annemin kahverengi gözleri var.', 'family0'], ['The cat has got green eyes.', 'Kedinin yeşil gözleri var.', '@pets-1']],
    [ask('moves12', 'What colour are her eyes?', 'Onun gözleri ne renk?', 'She has got blue eyes.', 'Onun mavi gözleri var.', 'She has blond hair.', 'She has got brown eyes.'), ask('neighbors12', 'What colour are his eyes?', 'Onun gözleri ne renk?', 'He has got blue eyes.', 'Onun mavi gözleri var.', 'He has short hair.', 'He has got brown eyes.'),
      ask('family0', 'What colour are her eyes?', 'Onun gözleri ne renk?', 'She has got brown eyes.', 'Onun kahverengi gözleri var.', 'She has long hair.', 'She has got blue eyes.'), ask('@short', 'Is he tall?', 'O uzun boylu mu?', "No, he isn't.", 'Hayır, değil.', 'I am tall.', 'Yes, he is.')]),
], story: { en: 'Birthday Surprise', tr: 'Doğum Günü Sürprizi', cast: ['turtle', 'rabbit'], lines: [
    ['rabbit', 'Look! Who is she?', 'Bak! O kim?'],
    ['turtle', 'She is my grandmother.', 'O benim büyükannem.'],
    ['rabbit', 'Is it her birthday?', 'Onun doğum günü mü?'],
    ['?', 'Yes! Happy birthday!', 'Evet! Doğum günün kutlu olsun!', 'Yes, I can.', 'She is my mother.'],
    ['turtle', 'I have a big cake.', 'Benim büyük bir pastam var.'],
    ['rabbit', 'And I have a red balloon.', 'Benim de kırmızı bir balonum var.'],
    ['turtle', 'This gift is for you, Grandma!', 'Bu hediye senin için, büyükanne!'],
    ['?', 'Thank you! I love my family.', 'Teşekkür ederim! Ailemi seviyorum.', 'Yes, here you are.', 'Happy birthday!'],
    ['q', 'Kimin doğum günü?', 'Büyükannenin', 'Pamuk’un', 'Öğretmenin'] ] } },

{ id: 'u5', en: 'Homes, Houses & Neighbourhoods', tr: 'Evler ve Mahalleler', hue: 'plum', deco: 'house', host: 'rabbit', lessons: [
  L('My House', 'Evim', [
    w('house', 'ev', 'home0'), w('bedroom', 'yatak odası', 'home2'), w('bathroom', 'banyo', 'home3'), w('kitchen', 'mutfak', '@room-5')],
    [['This is my house.', 'Bu benim evim.', 'home0'], ['I am in the kitchen.', 'Ben mutfaktayım.', '@room-5']],
    [ask('@room-5', 'Where are you?', 'Neredesin?', 'I am in the kitchen.', 'Ben mutfaktayım.', 'I am in the library.', 'I am happy.')]),
  L('More Rooms', 'Diğer odalar', [
    w('sitting room', 'oturma odası', 'home4'), w('dining room', 'yemek odası', 'neighbors0'), w('balcony', 'balkon', 'neighbors1')],
    [['My mother is in the sitting room.', 'Annem oturma odasında.', 'i:home4:family0'], ['The balcony is beautiful.', 'Balkon çok güzel.', 'neighbors1']]),
  L('Furniture', 'Ev eşyaları', [
    w('bed', 'yatak', 'home5'), w('table', 'masa', 'home6'), w('sofa', 'koltuk', 'home7'), w('lamp', 'lamba', 'home8')],
    [['The sofa is purple.', 'Koltuk mor.', 'home7'], ['There is a lamp in my room.', 'Odamda bir lamba var.', 'home8']],
    [['What colour is the sofa?', 'Koltuk ne renk?', 'The sofa is purple.', 'Koltuk mor.', 'I am in the kitchen.', 'The book is red.']]),
  L('Pets 1', 'Evcil hayvanlar 1', [
    w('cat', 'kedi', '@pets-1'), w('dog', 'köpek', '@pets-0'), w('bird', 'kuş', '@pets-2'), w('fish', 'balık', '@pets-3')],
    [['I have a dog.', 'Benim bir köpeğim var.', '@pets-0'], ['The bird is blue.', 'Kuş mavi.', '@pets-2']],
    [['Do you have a pet?', 'Evcil hayvanın var mı?', 'Yes, I have a dog.', 'Evet, bir köpeğim var.', 'Yes, it is.', 'Yes, I can.']]),
  L('Pets 2', 'Evcil hayvanlar 2', [
    w('rabbit', 'tavşan', '@pets-4'), w('turtle', 'kaplumbağa', '@pets-5'), w('goldfish', 'Japon balığı', 'neighbors6'), w('pet', 'evcil hayvan', 'neighbors5')],
    [['The rabbit is white.', 'Tavşan beyaz.', '@pets-4'], ['The turtle is green.', 'Kaplumbağa yeşil.', '@pets-5']]),
  L('Paws and Tails', 'Pati ve kuyruk', [
    w('tail', 'kuyruk', 'neighbors7'), w('paw', 'pati', 'neighbors10'), w('beak', 'gaga', '@beak'), w('whiskers', 'hayvan bıyığı', 'neighbors8')],
    [['The cat has a long tail.', 'Kedinin uzun bir kuyruğu var.', 'neighbors7'], ['The bird has a yellow beak.', 'Kuşun sarı bir gagası var.', '@beak']]),
  L('In and On', 'İçinde, üstünde', [w('on the bed', 'yatağın üstünde', 'home10'), w('in the bowl', 'kâsenin içinde', 'home11'), w('in the tree', 'ağaçta', 'home12'), w('in the bag', 'çantanın içinde', 'home14')],
    [['The cat is on the bed.', 'Kedi yatağın üstünde.', 'home10'], ['The fish is in the bowl.', 'Balık kâsenin içinde.', 'home11'], ['The ball is on the table.', 'Top masanın üstünde.', 'home13'], ['The book is in the bag.', 'Kitap çantanın içinde.', 'home14']],
    [['Where is the cat?', 'Kedi nerede?', 'The cat is on the bed.', 'Kedi yatağın üstünde.', 'The cat is angry.', 'I am in the kitchen.']]),
  L('At the Door', 'Kapıda ve odada', [
    w('doorbell', 'kapı zili', 'neighbors2'), w('dollhouse', 'oyuncak ev', 'neighbors3'), w('coffee table', 'sehpa', 'neighbors4'), w('claw', 'pençe', 'neighbors9')],
    [['The coffee table is in the sitting room.', 'Sehpa oturma odasında.', 'neighbors4'], ['I love my dollhouse.', 'Oyuncak evimi seviyorum.', 'neighbors3'], ['The bird has big claws.', 'Kuşun büyük pençeleri var.', 'neighbors9']]),
  L("Let's Dance!", 'Hadi dans edelim', [w('dance', 'dans etmek', 'moves3'), w('sing', 'şarkı söylemek', 'moves5'), 'jump', 'play'],
    [["Let's dance!", 'Hadi dans edelim!', 'moves3'], ['I can sing.', 'Ben şarkı söyleyebilirim.', 'moves5']],
    [['Can you dance?', 'Dans edebilir misin?', 'Yes, I can.', 'Evet, yapabilirim.', 'Yes, it is.', 'Yes, I have a dog.']]),
  L("We've Got a House", 'Bizim evimiz var', ['garden', 'house', 'cat', 'pet'],
    [["We've got a house.", 'Bizim bir evimiz var.', 'home0'], ["We've got two cats.", 'Bizim iki kedimiz var.', 'x:2:@pets-1'], ["We've got a big garden.", 'Bizim büyük bir bahçemiz var.', '@room-3']],
    [ask('x:2:@pets-1', 'How many cats have you got?', 'Kaç kediniz var?', "We've got two cats.", 'Bizim iki kedimiz var.', "We've got a house.", "We've got five cats."), ask('x:2:@pets-1', 'Do you have a pet?', 'Evcil hayvanın var mı?', "Yes, we've got two cats.", 'Evet, iki kedimiz var.', "Yes, we've got a big garden.", 'Yes, I can.'),
      ask('@room-3', 'Do you have a garden?', 'Bahçeniz var mı?', "Yes, we've got a big garden.", 'Evet, büyük bir bahçemiz var.', 'Yes, it is.', "Yes, we've got two cats."), ask('x:5:@pets-1', 'How many cats have you got?', 'Kaç kediniz var?', "We've got five cats.", 'Bizim beş kedimiz var.', "We've got a big garden.", "We've got two cats.")]),
  L('How Many Cats?', 'Kaç kedi var?', ['bird', 'cat', 'dog', 'sitting room'],
    [['There are five cats in the sitting room.', 'Oturma odasında beş kedi var.', 'i:home4:@pets-1:5'], ['There are two birds in the tree.', 'Ağaçta iki kuş var.', 'i:touch10:@pets-2:2'], ['There is a dog in the garden.', 'Bahçede bir köpek var.', 'i:@room-3:@pets-0']],
    [ask('i:home4:@pets-1:5', 'How many cats are there?', 'Kaç kedi var?', 'There are five cats.', 'Beş kedi var.', 'The cat is on the bed.', 'There are two cats.'), ask('i:touch10:@pets-2:2', 'How many birds are there?', 'Kaç kuş var?', 'There are two birds.', 'İki kuş var.', 'The bird is blue.', 'There are five birds.'),
      ask('i:@room-3:@pets-0', 'How many dogs are there?', 'Kaç köpek var?', 'There is one dog.', 'Bir köpek var.', 'I have a dog.', 'There are two dogs.'), ask('i:home4:@pets-1:3', 'How many cats are there?', 'Kaç kedi var?', 'There are three cats.', 'Üç kedi var.', 'There are five cats.', 'There are two cats.')]),
], story: { en: 'Where Is the Cat?', tr: 'Kedi Nerede?', cast: ['fox', 'rabbit'], lines: [
    ['fox', 'Oh no! Where is my cat?', 'Olamaz! Kedim nerede?'],
    ['rabbit', 'Is it in the kitchen?', 'Mutfakta mı?'],
    ['fox', 'No, it is not.', 'Hayır, değil.'],
    ['rabbit', 'Is it in the sitting room?', 'Oturma odasında mı?'],
    ['?', 'Look on the sofa!', 'Koltuğun üstüne bak!', 'I am in the kitchen.', 'Yes, I have a dog.'],
    ['fox', 'No… Listen! Meow!', 'Hayır… Dinle! Miyav!'],
    ['rabbit', 'It is in the bedroom!', 'O, yatak odasında!'],
    ['?', 'The cat is on the bed!', 'Kedi yatağın üstünde!', 'The cat is on the sofa!', 'The sofa is purple.'],
    ['q', 'Kedi neredeydi?', 'Yatağın üstünde', 'Mutfakta', 'Koltuğun üstünde'] ] } },

{ id: 'u6', en: 'Life in the City & the World', tr: 'Şehirde ve Dünyada Yaşam', hue: 'sea', deco: 'globe', host: 'fox', lessons: [
  L('Fruit 1', 'Meyveler 1', [
    w('apple', 'elma', 'vocab11'), w('banana', 'muz', 'vocab12'), w('oranges', 'portakallar', 'market4'), w('strawberry', 'çilek', 'food0')],
    [['The apple is red.', 'Elma kırmızı.', 'vocab11'], ['I like bananas.', 'Ben muz severim.', 'vocab12']],
    [['Do you like bananas?', 'Muz sever misin?', 'Yes, I like bananas.', 'Evet, muz severim.', 'The apple is red.', 'Yes, I have a dog.']]),
  L('Fruit 2', 'Meyveler 2', [
    w('pear', 'armut', 'food1'), w('grapes', 'üzüm', 'food2'), w('watermelon', 'karpuz', 'food3'), w('cherry', 'kiraz', 'food4')],
    [['The watermelon is big.', 'Karpuz büyük.', 'food3'], ['I like grapes.', 'Ben üzüm severim.', 'food2']]),
  L('Vegetables', 'Sebzeler', [
    w('carrot', 'havuç', 'food6'), w('potato', 'patates', 'food7'), w('tomato', 'domates', 'market3'), w('cucumber', 'salatalık', 'food10')],
    [['The carrot is orange.', 'Havuç turuncu.', 'food6'], ["I don't like potatoes.", 'Ben patates sevmem.', 'food7']],
    [['Do you like potatoes?', 'Patates sever misin?', "No, I don't like potatoes.", 'Hayır, patates sevmem.', "No, it isn't.", 'Yes, I like bananas.']]),
  L('Drinks', 'İçecekler', [
    w('water', 'su', 'vocab14'), w('milk', 'süt', 'vocab13'), w('tea', 'çay', 'market1')],
    [['Water, please.', 'Su, lütfen.', 'vocab14'], ['I drink milk.', 'Ben süt içerim.', 'schoolkit3']],
    [['Tea or milk?', 'Çay mı süt mü?', 'Milk, please.', 'Süt, lütfen.', 'Yes, it is.', 'Yes, I like bananas.']]),
  L('Food', 'Yiyecekler', [
    w('bread', 'ekmek', 'food11'), w('egg', 'yumurta', 'food14'), w('chicken', 'tavuk', 'food12'), w('meat', 'et', 'food15')],
    [["I've got an egg.", 'Benim bir yumurtam var.', 'food14'], ['I eat eggs.', 'Ben yumurta yerim.', 'food14'], ['Bread, please.', 'Ekmek, lütfen.', 'food11']]),
  L('Meals', 'Öğünler', [
    w('breakfast', 'kahvaltı', 'schoolkit0'), w('lunch', 'öğle yemeği', 'schoolkit1'), w('dinner', 'akşam yemeği', 'schoolkit2')],
    [['I have breakfast.', 'Ben kahvaltı yaparım.', 'schoolkit0'], ['Dinner is ready!', 'Akşam yemeği hazır!', 'schoolkit2'], ['Enjoy your meal!', 'Afiyet olsun!']],
    [['Dinner is ready!', 'Akşam yemeği hazır!', 'Thank you, Mum!', 'Teşekkürler, anne!', 'Good morning!', 'Happy birthday!']]),
  L('In the City', 'Şehirde', [
    w('car', 'araba', 'out10'), w('bus', 'otobüs', 'out11'), w('bike', 'bisiklet', 'out12'), w('park', 'park', 'out13')],
    [['The bus is yellow.', 'Otobüs sarı.', 'out11'], ["Let's go to the park!", 'Hadi parka gidelim!', 'out15']],
    [["Let's go to the park!", 'Hadi parka gidelim!', 'Great idea!', 'Harika fikir!', 'Yes, here you are.', 'Yes, I like bananas.']]),
  L('Wild Animals', 'Yabani hayvanlar', [
    w('lion', 'aslan', 'out5'), w('elephant', 'fil', 'out6'), w('monkey', 'maymun', 'out7'), w('zoo', 'hayvanat bahçesi', 'out14')],
    [['The elephant is big.', 'Fil büyük.', 'out6'], ['There is a lion in the zoo.', 'Hayvanat bahçesinde bir aslan var.', 'out5']],
    [['Do you like monkeys?', 'Maymunları sever misin?', 'Yes, I like monkeys.', 'Evet, maymunları severim.', 'The elephant is big.', 'Yes, I like bananas.']]),
  L('Our World', 'Dünyamız', [
    w('sun', 'güneş', 'out0'), w('tree', 'ağaç', 'touch10'), w('flower', 'çiçek', 'out2'), w('cloud', 'bulut', 'out3'), w('butterfly', 'kelebek', 'out9')],
    [['The flower is pink.', 'Çiçek pembe.', 'out2'], ['I see a butterfly.', 'Bir kelebek görüyorum.', 'out9'], ['The sun is yellow.', 'Güneş sarı.', 'out0']]),
  L("Yes, I Do! No, I Don't!", 'Sever misin?', [w('thirsty', 'susamış', '@thirsty'), w('yummy', 'nefis', 'food5'), 'bread', 'chicken'],
    [["I'm thirsty!", 'Susadım!', '@thirsty'], ["I've got some milk.", 'Biraz sütüm var.', 'vocab13'], ["Yummy! It's delicious!", 'Nefis! Çok lezzetli!', 'food5']],
    [['Do you like bread?', 'Ekmek sever misin?', 'Yes, I do.', 'Evet, severim.', 'Yes, it is.', 'Yes, I can.'], ['Do you like chicken?', 'Tavuk sever misin?', "No, I don't.", 'Hayır, sevmem.', "No, it isn't.", 'No, I am happy.']]),
  L('At the Market', 'Pazarda', [
    w('pepper', 'biber', 'market6'), w('beans', 'fasulye', 'market5'), w('lettuce', 'marul', 'market7'), w('coffee', 'kahve', 'market2')],
    [['The pepper is red.', 'Biber kırmızı.', 'market6'], ["I've got some beans.", 'Biraz fasulyem var.', 'market5'], ['Coffee, please.', 'Kahve, lütfen.', 'market2']],
    [['Tea or coffee?', 'Çay mı kahve mi?', 'Tea, please.', 'Çay, lütfen.', 'Yes, it is.', 'Yes, I do.']]),
  L('More Vegetables', 'Daha çok sebze', [
    w('spinach', 'ıspanak', 'market8'), w('broccoli', 'brokoli', 'food8'), w('garlic', 'sarımsak', 'food9'), w('cauliflower', 'karnabahar', 'market9'), w('courgette', 'kabak', 'market10')],
    [['The broccoli is green.', 'Brokoli yeşil.', 'food8'], ["I've got some spinach.", 'Biraz ıspanağım var.', 'market8'], ['The cauliflower is white.', 'Karnabahar beyaz.', 'market9']],
    [['Do you like broccoli?', 'Brokoli sever misin?', 'Yes, I do.', 'Evet, severim.', 'Yes, it is.', 'Yes, I can.']]),
  L('Is There a Banana?', 'Bir muz var mı?', ['elephant', 'banana', 'kitchen', 'lion'],
    [['Is there a banana in the kitchen?', 'Mutfakta bir muz var mı?', 'i:@room-5:vocab12'], ['Yes, there is.', 'Evet, var.', 'i:@room-5:vocab12'], ['Is there an elephant in the kitchen?', 'Mutfakta bir fil var mı?', 'i:@room-5:out6'], ["No, there isn't.", 'Hayır, yok.', '@room-5']],
    [ask('i:@room-5:vocab12', 'Is there a banana in the kitchen?', 'Mutfakta bir muz var mı?', 'Yes, there is.', 'Evet, var.', "No, there isn't.", 'Yes, I do.'), ask('i:@room-5:vocab12', 'Is there an elephant in the kitchen?', 'Mutfakta bir fil var mı?', "No, there isn't.", 'Hayır, yok.', "No, I don't.", 'Yes, there is.'),
      ask('@room-5', 'Is there a banana in the kitchen?', 'Mutfakta bir muz var mı?', "No, there isn't.", 'Hayır, yok.', 'Yes, I like bananas.', 'Yes, there is.'), ask('i:@room-5:out6', 'Is there an elephant in the kitchen?', 'Mutfakta bir fil var mı?', 'Yes, there is.', 'Evet, var.', "No, I don't.", "No, there isn't.")]),
  L('Are There Any Bananas?', 'Hiç muz var mı?', ['monkey', 'banana', 'kitchen', 'zoo'],
    [['Are there any bananas in the kitchen?', 'Mutfakta hiç muz var mı?', 'i:@room-5:vocab12:3'], ['Yes, there are.', 'Evet, var.', 'i:@room-5:vocab12:3'], ['Are there any monkeys in the kitchen?', 'Mutfakta hiç maymun var mı?', 'i:@room-5:out7:2'], ["No, there aren't.", 'Hayır, yok.', '@room-5']],
    [ask('i:@room-5:vocab12:3', 'Are there any bananas in the kitchen?', 'Mutfakta hiç muz var mı?', 'Yes, there are.', 'Evet, var.', "No, there aren't.", 'Yes, I do.'), ask('i:@room-5:vocab12:3', 'Are there any monkeys in the kitchen?', 'Mutfakta hiç maymun var mı?', "No, there aren't.", 'Hayır, yok.', 'Yes, I like monkeys.', 'Yes, there are.'),
      ask('i:@room-5:out7:2', 'Are there any bananas in the kitchen?', 'Mutfakta hiç muz var mı?', "No, there aren't.", 'Hayır, yok.', 'Yes, I like bananas.', 'Yes, there are.'), ask('i:@room-5:out7:2', 'Are there any monkeys in the kitchen?', 'Mutfakta hiç maymun var mı?', 'Yes, there are.', 'Evet, var.', "No, I don't.", "No, there aren't.")]),
  L('Can I Have Bread?', 'Ekmek alabilir miyim?', ['milk', 'bread', 'coffee', 'water'],
    [['Can I have bread?', 'Ekmek alabilir miyim?', 'food11'], ['Can I have milk?', 'Süt alabilir miyim?', 'vocab13'], ['Can I have coffee?', 'Kahve alabilir miyim?', 'market2'], ["No, you can't.", 'Hayır, olmaz.', 'market2']],
    [ask('food11', 'Can I have bread?', 'Ekmek alabilir miyim?', 'Yes, you can.', 'Evet, olur.', 'Yes, it is.', 'Yes, I do.'), ask('market2', 'Can I have coffee?', 'Kahve alabilir miyim?', "No, you can't.", 'Hayır, olmaz.', "No, it isn't.", "No, I don't."),
      ask('vocab13', 'Can I have milk?', 'Süt alabilir miyim?', 'Yes, you can.', 'Evet, olur.', 'Yes, I do.', 'Yes, I can.'), ask('vocab13', 'Yes, Panda?', 'Evet, Panda?', 'Can I have milk?', 'Süt alabilir miyim?', 'Can I have bread?', 'Can I have coffee?')]),
], story: { en: 'At the Picnic', tr: 'Piknikte', cast: ['turtle', 'fox'], lines: [
    ['turtle', "Let's go to the park!", 'Hadi parka gidelim!'],
    ['fox', 'Great idea! I am hungry.', 'Harika fikir! Karnım aç.'],
    ['turtle', 'Do you like strawberries?', 'Çilek sever misin?'],
    ['?', 'Yes, I like strawberries.', 'Evet, çilek severim.', 'Yes, I can.', 'Yes, I like monkeys.'],
    ['fox', 'Milk or water?', 'Süt mü su mu?'],
    ['?', 'Water, please.', 'Su, lütfen.', 'Yes, it is.', 'Yes, I can.'],
    ['turtle', 'Look! A butterfly on the flower!', 'Bak! Çiçeğin üstünde bir kelebek!'],
    ['fox', 'It is beautiful! Enjoy your meal!', 'Çok güzel! Afiyet olsun!'],
    ['q', 'Tosbi ile Tarçın nereye gitti?', 'Parka', 'Okula', 'Hayvanat bahçesine'] ] } },
];

/* ---------- Günlük sözler ---------- */
/** Söz dersi: bir durumda bütün olarak söylenen sözler. İlk satır: tema | İngilizce adı | Türkçe adı | sohbet (soru ~ cevap ~ yanlış ~ yanlış)
    Öteki satırlar: söyleyen | söz | Türkçesi | hangi durumda | takım | resmi.
    Aynı takımdan iki söz aynı soruda seçenek olmaz: ikisi de doğru sayılabilirdi. Takım, sözün durumuna uyan bütün takımları yazar. */
const SOZLER = `u1|Can I Come In?|Sınıfa girerken|Sorry!~That's OK!~Good morning, everybody!~Can I come in?
cat|Good morning, everybody!|Herkese günaydın!|Sabah sınıfa girdin. Arkadaşlarına selam veriyorsun.|selam|supplies0
fox|Can I come in?|Girebilir miyim?|Sınıfın kapısını çaldın. İçeri girmek için izin istiyorsun.|izin kapı|schoolkit12
rabbit|Sorry!|Pardon!|Koridorda yanlışlıkla arkadaşına çarptın.|özür bekle moral şaşkın
turtle|That's OK!|Sorun değil!|Arkadaşın senden özür diledi. Ona kızmadın.|tamam övgü moral|@intro-3
rabbit|Can I sit here?|Buraya oturabilir miyim?|Boş bir sandalye gördün. Oturmak için izin istiyorsun.|izin|schoolkit7
fox|Thanks!|Teşekkürler!|Arkadaşın sana kalemini verdi.|teşekkür övgü|schoolkit4

u1|See You Tomorrow!|Yardım ve veda|Can I sit here?~Sure!~Well done!~See you tomorrow!
turtle|Excuse me!|Affedersiniz!|Öğretmenine bir şey soracaksın. Önce kibarca sesleniyorsun.|özür bak selam izin kapı ver topla sıra|@school-0
cat|Do you need help?|Yardıma ihtiyacın var mı?|Arkadaşın ağır çantasını taşıyamıyor. Ona yardım etmek istiyorsun.|yardım moral acele|schoolkit5
fox|Sure!|Tabii!|Arkadaşın “Silgini alabilir miyim?” dedi. Seve seve veriyorsun.|tamam övgü ver|schoolkit8
cat|Well done!|Aferin!|Arkadaşın zor soruyu doğru bildi. Onu kutluyorsun.|övgü tamam
rabbit|Bye!|Hoşça kal!|Okul bitti, evine gidiyorsun. Arkadaşına el sallıyorsun.|veda|vocab2
cat|See you tomorrow!|Yarın görüşürüz!|Okul bitti. Arkadaşınla yarın yine buluşacaksınız.|veda|@school-3

u2|Raise Your Hand!|Öğretmencilik|Good job!~Thanks!~Sorry!~Can I come in?
cat|Look at me!|Bana bak!|Öğretmen sensin. Öğrencin pencereden dışarı bakıyor, sana baksın istiyorsun.|bak dikkat|feel15
cat|Be quiet, please!|Sessiz ol, lütfen!|Öğretmen sensin. Öğrencin çok gürültü yapıyor.|dikkat|supplies0
cat|Repeat, please!|Tekrar et, lütfen!|Öğretmen sensin. Öğrencin söylediğin sözü bir daha söylesin istiyorsun.|dikkat
cat|Raise your hand!|Elini kaldır!|Öğretmen sensin. Cevabı bilen, konuşmadan önce söz istesin.|dikkat|vocab9
cat|Come to the board!|Tahtaya gel!|Öğretmen sensin. Öğrencin soruyu önde, herkesin görebileceği yerde çözecek.|gel|schoolkit11
cat|Good job!|İyi iş çıkardın!|Öğretmen sensin. Öğrencin ödevini çok güzel yapmış.|övgü tamam|supplies7

u2|Pass the Book, Please!|Sınıfta yardımlaşma|Do you need help?~Can you pass the glue?~Good job!~See you tomorrow!
cat|Open the door!|Kapıyı aç!|Ellerin dolu, sınıftan çıkamıyorsun. Kapının yanındaki arkadaşına söylüyorsun.|kapı yardım|schoolkit12
cat|Point to the window!|Pencereyi göster!|Öğretmen sensin. Öğrencin parmağıyla camı göstersin istiyorsun.|bak|schoolkit13
turtle|Pass the book, please!|Kitabı uzat, lütfen!|Kitap arkadaşının önünde. Okumak istiyorsun ama uzanamıyorsun.|ver yardım|schoolkit6
rabbit|Can you pass the glue?|Yapıştırıcıyı uzatır mısın?|Kâğıdı yapıştıracaksın. Yapıştırıcı arkadaşının önünde.|ver yardım|supplies12
cat|Put your book in your bag!|Kitabını çantana koy!|Ders bitti. Arkadaşının kitabı masada kalmış, unutmasın istiyorsun.|topla dikkat|home14
panda|Good!|Güzel!|Arkadaşın sana yazısını gösterdi. Yazısını beğendin.|övgü tamam|moves7

u2|Let's Start!|Haydi resim yapalım|Are you ready?~Sure!~Thanks!~See you tomorrow!
cat|Are you ready?|Hazır mısın?|Yarış birazdan başlayacak. Arkadaşına hazırlandı mı diye soruyorsun.|hazır|out12
cat|Let's start!|Haydi başlayalım!|Herkes yerini aldı. Artık oyuna başlamak istiyorsun.|hazır acele sevinç|moves4
cat|Draw it!|Onu çiz!|Arkadaşının önünde boş bir kâğıt var. Aklındaki evi kâğıda geçirsin istiyorsun.|resim|moves8
cat|Colour it!|Onu boya!|Arkadaşının çizdiği ev bembeyaz kalmış. Renkli olsun istiyorsun.|resim|supplies8
cat|Show your picture!|Resmini göster!|Arkadaşın çizdiği resmi arkasına sakladı. Sen de görmek istiyorsun.|resim bak
rabbit|That looks great!|Harika görünüyor!|Arkadaşın sana yaptığı resmi gösterdi. Çok beğendin.|övgü tamam

u3|You Look Great!|Güzel sözler|You look great!~Thanks!~Can I come in?~Are you ready?
rabbit|Nice hair!|Saçın ne güzel!|Arkadaşın saçını yeni taramış. Saçını çok beğendin.|övgü|closet5
fox|You look great!|Harika görünüyorsun!|Arkadaşın yeni elbisesini giymiş. Ona çok yakışmış.|övgü|play7
rabbit|Really?|Gerçekten mi?|Arkadaşın “Evimizde bir aslan var!” dedi. İnanamadın.|şaşkın övgü|out5
turtle|It's very lovely!|O çok hoş!|Arkadaşın yavru kedisini gösterdi. Çok sevimli buldun.|övgü tamam|@pets-1
panda|Thanks for the gift!|Hediye için teşekkürler!|Doğum gününde arkadaşın sana bir paket verdi.|teşekkür övgü|play12
cat|Say hello!|Merhaba de!|Eve misafir geldi. Küçük kardeşin ona selam versin istiyorsun.|selam|vocab0

u3|It's Break Time!|Ders ve teneffüs|You're right!~Thanks!~Sorry!~Raise your hand!
cat|Let's look at the picture!|Haydi resme bakalım!|Kitapta güzel bir resim var. Arkadaşınla birlikte incelemek istiyorsun.|bak|moves6
fox|Look here!|Buraya bak!|Çimende bir uğur böceği buldun. Arkadaşına olduğun yeri gösteriyorsun.|bak dikkat gel
turtle|You're right!|Haklısın!|Arkadaşın “İki, iki daha dört eder.” dedi. Sen de öyle düşünüyorsun.|övgü tamam
rabbit|That's great!|Bu harika!|Arkadaşın “Yarın pikniğe gidiyoruz!” dedi. Çok sevindin.|övgü tamam
cat|It's break time!|Teneffüs zamanı!|Zil çaldı. Herkes oynamak için bahçeye çıkıyor.|zaman acele sevinç|@room-3
cat|Time is up!|Süre doldu!|Yarışmada saat durdu. Artık kimse cevap yazamaz.|zaman bekle|home15

u4|It's My Turn!|Oyun oynarken|Are you ready?~Not yet!~Thanks!~Good job!
fox|It's my turn!|Sıra bende!|Arkadaşın zarı attı. Şimdi zarı sen atacaksın.|sıra hazır
rabbit|What's next?|Sırada ne var?|Oyun bitti. Şimdi ne yapacağınızı merak ediyorsun.|sıra hazır
turtle|Not yet!|Henüz değil!|Arkadaşın “Resmin bitti mi?” dedi. Daha bitirmedin.|bekle|moves8
panda|Good luck!|Bol şans!|Arkadaşın yarışa giriyor. Kazansın istiyorsun.|dilek hazır|moves0
rabbit|Hurray!|Yaşasın!|Takımın maçı kazandı. Sevinçten zıplıyorsun.|sevinç övgü dilek|moves1
panda|What about me?|Ya ben?|Herkese pasta verildi. Bir tek sana verilmedi.|sıra|play13

u4|Cheer Up, Panda!|Arkadaşına moral ver|I'm sorry!~It's all right!~Good luck!~What's next?
rabbit|Cheer up, Panda!|Neşelen, Panda!|Panda çok üzgün. Yüzü gülsün istiyorsun.|moral dilek
fox|I'm sorry!|Özür dilerim!|Arkadaşının oyuncağını yanlışlıkla kırdın.|özür bekle moral|play3
turtle|It's all right!|Önemli değil!|Arkadaşın yanlışlıkla suyunu döktü, çok üzüldü. Onu rahatlatıyorsun.|tamam moral övgü|vocab14
fox|Come on!|Haydi!|Birlikte koşuyorsunuz. Arkadaşın yoruldu, durdu. Devam etsin istiyorsun.|acele moral dilek gel hazır bak sevinç|moves0
panda|Great!|Harika!|Arkadaşın “Haydi top oynayalım!” dedi. Çok sevindin.|övgü tamam sevinç
turtle|Listen to music!|Müzik dinle!|Kardeşin sıkıldı. Güzel şarkılar açmasını söylüyorsun.|müzik moral|feel14

u5|Come and See!|Gezerken|Can you pass the glue?~Of course!~Cheer up, Panda!~Hurray!
fox|Come and see!|Gel de gör!|Bahçede yavru kediler buldun. Evdeki arkadaşını yanına çağırıyorsun.|gel bak|@pets-1
fox|Look around!|Etrafına bak!|Arkadaşın kaybolan topunu arıyor. Çevresini incelesin istiyorsun.|bak yardım
turtle|Over there!|Şurada!|Arkadaşın “Park nerede?” dedi. Parmağınla uzağı gösteriyorsun.|yer bak|out13
cat|Hold on!|Bekle biraz!|Arkadaşın yola çıkıyor ama sen daha ayakkabını giyiyorsun.|bekle yardım topla veda|play8
rabbit|Wow!|Vay canına!|Gökyüzünde kocaman bir gökkuşağı gördün. Çok şaşırdın.|şaşkın övgü sevinç bak
turtle|Of course!|Elbette!|Arkadaşın “Benimle oynar mısın?” dedi. Sen de çok istiyorsun.|tamam övgü sevinç ver|moves4

u6|It's Lunchtime!|Sofrada|Here is an apple!~Thanks!~Hurry up!~See you tomorrow!
turtle|It's lunchtime!|Öğle yemeği vakti!|Öğlen oldu, sınıf yemekhaneye gidiyor. Arkadaşına haber veriyorsun.|zaman acele|supplies1
cat|Time for lunch!|Haydi öğle yemeğine!|Öğlen oldu, sofra hazır. Kardeşini yemeğe çağırıyorsun.|zaman acele gel|schoolkit1
rabbit|Here is an apple!|İşte bir elma!|Arkadaşının canı meyve istedi. Ona meyve veriyorsun.|ver|vocab11
panda|Nice!|Ne güzel!|Annen sofraya çiçek koymuş. Sofrayı çok beğendin.|övgü tamam|out2
turtle|That's fine!|Böyle iyi!|Baban “Süt kalmadı, su ister misin?” dedi. Su da sana uyar.|tamam övgü|vocab14
fox|Hurry up!|Acele et!|Okul servisi kapıda bekliyor. Kardeşin hâlâ ayakkabısını bağlıyor.|acele bekle dilek hazır|out11`;
SOZLER.split('\n\n').forEach(b => {
  const [bas, ...satir] = b.split('\n').map(r => r.split('|')), [u, en, tr, s] = bas, U = UNITS.find(x => x.id === u), l = L(en, tr, [], []);
  l.soz = satir.map(([who, en, tr, durum, takim, img = '']) => ({ who, en, tr, durum, takim: takim.split(' '), img })); l.sohbet = s.split('~'); l.no = Math.max(...U.lessons.map((x, i) => x.no || i + 1)) + 1; U.lessons.push(l);
});

// kelime → tema (tekrar ve albüm için)
UNITS.forEach(u => u.lessons.forEach((l, i) => { l.id = u.id + 'l' + (l.no || i + 1); l.unit = u.id; l.words.forEach(x => { WORDS[x].unit ||= u.id; WORDS[x].lesson ||= l.id; }); }));
/** Günlük söz → söz + { ders, unit } */
const SOZ = new Map(UNITS.flatMap(u => u.lessons.flatMap(l => (l.soz || []).map(z => [z.en, Object.assign(z, { ders: l.id, unit: u.id })]))));

/* Panda'nın Türkçe sözleri. Kaydı olan okunur; kaydı olmayan yalnızca yazılır (Sound.has) */
const SAY = {
  hello: 'Merhaba! Ben Panda! Hadi birlikte İngilizce öğrenelim!',
  back: 'Yaşasın, geldin! Seni özledim!',
  intro: 'Yeni kelime!', pick: 'Doğru resme dokun.', hear: 'Dinle ve doğru resme dokun.',
  build: 'Cümleyi çevir.', dictate: 'Duyduğun kelimeleri sırayla diz.', pairs: 'Eşleşen çiftlere dokun.',
  speak: 'Şimdi sıra sende. Tekrar et!', sira: 'Şimdi sıra sende.', recall: 'Resme bak, İngilizcesini söyle!', spell: 'Harfleri sırayla diz.', first: 'Hangi harfle başlıyor?',
  yesno: 'Resim ile kelime aynı mı?', name: 'Bu resmin İngilizcesi hangisi?', move: 'Kalk bakalım! Dinle ve yap!', chat: 'Ne cevap verirsin?', blank: 'Boşluğu doldur.',
  ses: 'Aynı sesle başlayanı bul.', fark: 'Farklı sesle başlayanı bul.', resim: 'Bu resmi İngilizce anlat!', sev: 'Neleri seversin? İngilizce söyle!', var: 'Nelerin var? İngilizce söyle!',
  half: 'Yarısına geldin! Çok iyi gidiyorsun!', combo5: 'Beşte beş! İnanılmazsın!', combo10: 'On tane üst üste! Sen bir yıldızsın!',
  retry: 'Hadi, takıldıklarımıza bir daha bakalım.', done: 'Ders bitti! Seninle gurur duyuyorum!', perfect: 'Hiç hata yapmadın! Mükemmel!',
  chest: 'Bir hediye sandığı! Hadi aç!', heard: 'Seni duydum, çok güzel!', again: 'Bir daha deneyelim mi?', okay: 'Hiç sorun değil, sonra yine deneriz.',
  kart: 'Kart zamanı! Türkçe görünce İngilizcesini, İngilizce görünce Türkçesini söyle.', unit: 'Bir bölümü bitirdin! Harikasın!', story: 'Hikâye zamanı!', dress: 'Vay, çok yakıştı!',
};
const PRAISE = ['Harika!', 'Aferin!', 'Süper!', 'Bravo!', 'Çok iyi!', 'Muhteşem!'];
const OOPS = ['Olsun, birlikte öğreniyoruz!', 'Neredeyse oldu!', 'Üzülme, bir dahaki sefere!'];

/* Panda Market: reyon başına müşteri istekleri [İngilizce, Türkçe, { ürün: adet }]. Yalnızca ürünlerini ve sayısını öğrendiği istekler sorulur. */
const SHOPS = [
  { goods: ['pencil', 'book', 'rubber', 'ruler', 'bag', 'notebook', 'crayon', 'glue', 'scissors', 'sharpener'], orders: [
    ['A pencil, please.', 'Bir kurşun kalem, lütfen.', { pencil: 1 }], ['A book, please.', 'Bir kitap, lütfen.', { book: 1 }], ['A rubber, please.', 'Bir silgi, lütfen.', { rubber: 1 }], ['A ruler, please.', 'Bir cetvel, lütfen.', { ruler: 1 }], ['A bag, please.', 'Bir çanta, lütfen.', { bag: 1 }], ['A notebook, please.', 'Bir defter, lütfen.', { notebook: 1 }], ['Can I have the glue, please?', 'Yapıştırıcıyı alabilir miyim, lütfen?', { glue: 1 }],
    ['Two pencils, please.', 'İki kurşun kalem, lütfen.', { pencil: 2 }], ['Three books, please.', 'Üç kitap, lütfen.', { book: 3 }], ['Two rubbers, please.', 'İki silgi, lütfen.', { rubber: 2 }], ['Four crayons, please.', 'Dört pastel boya, lütfen.', { crayon: 4 }], ['Five pencils, please.', 'Beş kurşun kalem, lütfen.', { pencil: 5 }], ['Three notebooks, please.', 'Üç defter, lütfen.', { notebook: 3 }],
    ['A book and a pencil, please.', 'Bir kitap ve bir kurşun kalem, lütfen.', { book: 1, pencil: 1 }], ['A rubber and a ruler, please.', 'Bir silgi ve bir cetvel, lütfen.', { rubber: 1, ruler: 1 }], ['Two crayons and a notebook, please.', 'İki pastel boya ve bir defter, lütfen.', { crayon: 2, notebook: 1 }]] },
  { goods: ['T-shirt', 'hat', 'coat', 'scarf', 'umbrella', 'dress', 'shoes', 'socks', 'gloves', 'glasses', 'trousers'], orders: [
    ['A hat, please.', 'Bir şapka, lütfen.', { hat: 1 }], ['A scarf, please.', 'Bir atkı, lütfen.', { scarf: 1 }], ['A T-shirt, please.', 'Bir tişört, lütfen.', { 'T-shirt': 1 }], ['A coat, please.', 'Bir mont, lütfen.', { coat: 1 }], ['An umbrella, please.', 'Bir şemsiye, lütfen.', { umbrella: 1 }], ['A dress, please.', 'Bir elbise, lütfen.', { dress: 1 }],
    ['Can I have the shoes, please?', 'Ayakkabıları alabilir miyim, lütfen?', { shoes: 1 }], ['Can I have the gloves, please?', 'Eldivenleri alabilir miyim, lütfen?', { gloves: 1 }], ['Can I have the glasses, please?', 'Gözlüğü alabilir miyim, lütfen?', { glasses: 1 }],
    ['Two hats, please.', 'İki şapka, lütfen.', { hat: 2 }], ['Three T-shirts, please.', 'Üç tişört, lütfen.', { 'T-shirt': 3 }], ['Two umbrellas, please.', 'İki şemsiye, lütfen.', { umbrella: 2 }],
    ['A hat and a scarf, please.', 'Bir şapka ve bir atkı, lütfen.', { hat: 1, scarf: 1 }], ['A T-shirt and a hat, please.', 'Bir tişört ve bir şapka, lütfen.', { 'T-shirt': 1, hat: 1 }], ['An umbrella and a coat, please.', 'Bir şemsiye ve bir mont, lütfen.', { umbrella: 1, coat: 1 }]] },
  { goods: ['robot', 'kite', 'train', 'teddy bear', 'puzzle', 'cake', 'balloon', 'gift'], orders: [
    ['A robot, please.', 'Bir robot, lütfen.', { robot: 1 }], ['A kite, please.', 'Bir uçurtma, lütfen.', { kite: 1 }], ['A train, please.', 'Bir tren, lütfen.', { train: 1 }], ['A teddy bear, please.', 'Bir oyuncak ayı, lütfen.', { 'teddy bear': 1 }], ['A puzzle, please.', 'Bir yapboz, lütfen.', { puzzle: 1 }], ['A cake, please.', 'Bir pasta, lütfen.', { cake: 1 }],
    ['Three balloons, please.', 'Üç balon, lütfen.', { balloon: 3 }], ['Two robots, please.', 'İki robot, lütfen.', { robot: 2 }], ['Five balloons, please.', 'Beş balon, lütfen.', { balloon: 5 }], ['Two kites, please.', 'İki uçurtma, lütfen.', { kite: 2 }], ['Four gifts, please.', 'Dört hediye, lütfen.', { gift: 4 }],
    ['A train and a robot, please.', 'Bir tren ve bir robot, lütfen.', { train: 1, robot: 1 }], ['A cake and a balloon, please.', 'Bir pasta ve bir balon, lütfen.', { cake: 1, balloon: 1 }], ['A kite and two balloons, please.', 'Bir uçurtma ve iki balon, lütfen.', { kite: 1, balloon: 2 }]] },
  { goods: ['apple', 'banana', 'pear', 'strawberry', 'carrot', 'tomato', 'cucumber', 'egg', 'bread', 'milk', 'water', 'grapes', 'watermelon', 'potato', 'pepper', 'lettuce', 'broccoli', 'coffee'], orders: [
    ['An apple, please.', 'Bir elma, lütfen.', { apple: 1 }], ['A banana, please.', 'Bir muz, lütfen.', { banana: 1 }], ['An egg, please.', 'Bir yumurta, lütfen.', { egg: 1 }], ['Water, please.', 'Su, lütfen.', { water: 1 }], ['Bread, please.', 'Ekmek, lütfen.', { bread: 1 }], ['Grapes, please.', 'Üzüm, lütfen.', { grapes: 1 }],
    ['Three apples, please.', 'Üç elma, lütfen.', { apple: 3 }], ['Two bananas, please.', 'İki muz, lütfen.', { banana: 2 }], ['Four tomatoes, please.', 'Dört domates, lütfen.', { tomato: 4 }], ['Five strawberries, please.', 'Beş çilek, lütfen.', { strawberry: 5 }], ['Two pears, please.', 'İki armut, lütfen.', { pear: 2 }], ['Three carrots, please.', 'Üç havuç, lütfen.', { carrot: 3 }], ['Two eggs, please.', 'İki yumurta, lütfen.', { egg: 2 }], ['Lettuce, please.', 'Marul, lütfen.', { lettuce: 1 }], ['Three peppers, please.', 'Üç biber, lütfen.', { pepper: 3 }],
    ['Milk and bread, please.', 'Süt ve ekmek, lütfen.', { milk: 1, bread: 1 }], ['Two eggs and milk, please.', 'İki yumurta ve süt, lütfen.', { egg: 2, milk: 1 }], ['An apple and a banana, please.', 'Bir elma ve bir muz, lütfen.', { apple: 1, banana: 1 }], ['Three carrots and a cucumber, please.', 'Üç havuç ve bir salatalık, lütfen.', { carrot: 3, cucumber: 1 }], ['Broccoli and lettuce, please.', 'Brokoli ve marul, lütfen.', { broccoli: 1, lettuce: 1 }], ['Coffee and bread, please.', 'Kahve ve ekmek, lütfen.', { coffee: 1, bread: 1 }]] },
];
const NUM = ['', 'one', 'two', 'three', 'four', 'five'];
const PLAY = { shop: 'Panda Market’e hoş geldin! Müşteriyi dinle, istediklerini sepete koy.', catch: 'Dinle ve doğru balona dokun!', again: 'Biraz farklı. Bir daha dinleyelim.', badge: 'Yeni bir rozet kazandın!' };

/* Oyuncu kadrosu */
const CAST = {
  panda: { name: 'Panda' }, fox: { name: 'Tarçın' }, rabbit: { name: 'Pamuk' }, turtle: { name: 'Tosbi' }, cat: { name: 'Boncuk Öğretmen' },
};
const FRIENDS = ['fox', 'rabbit', 'turtle', 'cat'];
const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
/** Kelimeyi/cümleyi hangi arkadaş söylesin? (kayıtlar da buna göre üretilir) */
const speakerOf = en => FRIENDS[hash(en) % 4];

/** Seslendirilecek her şey: [paket, konuşan, dil, metin, yavaş] */
function allClips() {
  const out = [], seen = new Set();
  const add = (pack, who, lang, text, slow = 0) => { const k = clipKey(who, lang, text, slow); if (!seen.has(k)) { seen.add(k); out.push([pack, who, lang, text, slow]); } };
  Object.values(SAY).forEach(t => add('ui', 'panda', 'tr', t)); [...PRAISE, ...OOPS].forEach(t => add('ui', 'panda', 'tr', t));
  UNITS.forEach(u => {
    u.lessons.forEach(l => {
      l.words.forEach(x => { const p = WORDS[x].unit; add(p, 'panda', 'en', x); add(p, speakerOf(x), 'en', x); add(p, speakerOf(x), 'en', x, 1); });
      l.sentences.forEach(([en]) => { add(u.id, speakerOf(en), 'en', en); add(u.id, speakerOf(en), 'en', en, 1); });
      l.dialogs.forEach(([q, , a, , ...b]) => { add(u.id, u.host, 'en', q); [a, ...b].forEach(x => add(u.id, 'panda', 'en', x)); });
      (l.soz || []).forEach(z => add(u.id, z.who, 'en', z.en));
    });
    u.story.lines.forEach(([c, en, , ...bad]) => { if (c === 'q') return; add(u.id, c === '?' ? 'panda' : c, 'en', en); if (c === '?') bad.forEach(x => add(u.id, 'panda', 'en', x)); });
  });
  Object.values(PLAY).forEach(x => add('play', 'panda', 'tr', x)); FRIENDS.forEach(f => add('play', f, 'en', 'Thank you!')); SHOPS.forEach(s => s.orders.forEach(([en]) => add('play', speakerOf(en), 'en', en)));
  return out;
}
const clipKey = (who, lang, text, slow) => `${who}|${lang}|${text}${slow ? '|s' : ''}`;
if (typeof module !== 'undefined') module.exports = { UNITS, WORDS, SOZ, allClips, clipKey };
