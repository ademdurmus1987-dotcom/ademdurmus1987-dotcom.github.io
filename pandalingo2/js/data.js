/* PandaLingo — ders içeriği.
   MEB 2. sınıf İngilizce (Türkiye Yüzyılı Maarif Modeli) 6 temasına göre düzenlenmiştir.
   Resim kodları: 'vocab5' → art/vocab.webp 5. kare · '@pets-1' → tek resim
   'n:7' sayı · 'c:red' renk · 'd:Mon' takvim · 'z:big:touch9' büyük/küçük çifti
   'x:3:schoolkit4' aynı nesneden üç tane · 'x:2:vocab5:0' çift, 0. olan aynalı (göz, kol)
   Resim sözle çelişmemeli (sayı, renk, yer): denetim tools/test/resim.cjs */
const WORDS = {};
const w = (en, tr, img, extra) => { WORDS[en] = { en, tr, img, ...extra }; return en; };
const L = (en, tr, words, sentences, dialogs = []) => ({ en, tr, words, sentences, dialogs });
// cümle: [İngilizce, Türkçe, resim]   ·   diyalog: [soru, sorunun Türkçesi, doğru yanıt, yanıtın Türkçesi, yanlış yanıt, makul ama yanlış yanıt]

const UNITS = [
{ id: 'u1', en: 'School Life', tr: 'Okul Hayatı', hue: 'leaf', deco: 'school', host: 'cat', lessons: [
  L('Hello!', 'Selamlaşma', [
    w('Hello', 'Merhaba', 'vocab0'), w('Good morning', 'Günaydın', 'vocab1'), w('Goodbye', 'Hoşça kal', 'vocab2'), w('Welcome', 'Hoş geldin', 'family11')],
    [['Hello, Panda!', 'Merhaba, Panda!'], ['Good morning, teacher!', 'Günaydın, öğretmenim!']],
    [['Good morning!', 'Günaydın!', 'Good morning!', 'Günaydın!', 'Goodbye!']]),
  L('My name is…', 'Tanışma', [
    w('name', 'isim', '@intro-0'), w('boy', 'erkek çocuk', '@school-4'), w('girl', 'kız çocuk', '@school-5'), w('friend', 'arkadaş', '@school-2')],
    [['What is your name?', 'Senin adın ne?'], ['My name is Panda.', 'Benim adım Panda.'], ['Nice to meet you.', 'Tanıştığımıza memnun oldum.']],
    [['What is your name?', 'Senin adın ne?', 'My name is Panda.', 'Benim adım Panda.', 'Goodbye!', 'Good morning!']]),
  L('How are you?', 'Nasılsın?', [
    w('fine', 'iyi', '@intro-3'), w('thank you', 'teşekkür ederim', '@intro-4'), w('Hi', 'Selam', 'touch14')],
    [['How are you?', 'Nasılsın?'], ['I am fine, thank you.', 'İyiyim, teşekkür ederim.']],
    [['How are you?', 'Nasılsın?', 'I am fine, thank you.', 'İyiyim, teşekkür ederim.', 'My name is Panda.', 'Goodbye!']]),
  L('People at School', 'Okulda kim var?', [
    w('teacher', 'öğretmen', '@school-0'), w('student', 'öğrenci', '@school-1'), w('principal', 'müdür', 'closet13'), 'friend'],
    [['She is my teacher.', 'O benim öğretmenim.', '@school-0'], ['I am a student.', 'Ben bir öğrenciyim.', '@school-1'], ['He is my friend.', 'O benim arkadaşım.', '@school-2']]),
  L('My School', 'Okulum', [
    w('school', 'okul', '@school-3'), w('classroom', 'sınıf', 'supplies0'), w('library', 'kütüphane', '@room-0'), w('garden', 'bahçe', '@room-3')],
    [['This is my school.', 'Bu benim okulum.', '@school-3'], ['I am in the library.', 'Ben kütüphanedeyim.', '@room-0']],
    [['Where are you?', 'Neredesin?', 'I am in the library.', 'Ben kütüphanedeyim.', 'I am fine, thank you.', 'I am a student.']]),
  L('Around the School', 'Okulda gezelim', [
    w('canteen', 'kantin', '@room-1'), w('playground', 'oyun alanı', '@room-2'), w('gym', 'spor salonu', '@room-4'), w("teachers' room", 'öğretmenler odası', 'supplies2')],
    [['I am in the canteen.', 'Ben kantindeyim.', '@room-1'], ['She is in the playground.', 'O, oyun alanında.', '@room-2']],
    [['Where is she?', 'O nerede?', 'She is in the playground.', 'O, oyun alanında.', 'She is my teacher.', 'I am in the library.']]),
  L('Days 1', 'Günler 1', [
    w('Monday', 'pazartesi', 'd:Mon'), w('Tuesday', 'salı', 'd:Tue'), w('Wednesday', 'çarşamba', 'd:Wed'), w('Thursday', 'perşembe', 'd:Thu')],
    [['Today is Monday.', 'Bugün pazartesi.', 'd:Mon'], ['Today is Thursday.', 'Bugün perşembe.', 'd:Thu']],
    [['What day is it today?', 'Bugün günlerden ne?', 'Today is Monday.', 'Bugün pazartesi.', 'I am a student.', 'This is my school.']]),
  L('Days 2', 'Günler 2', [
    w('Friday', 'cuma', 'd:Fri'), w('Saturday', 'cumartesi', 'd:Sat'), w('Sunday', 'pazar', 'd:Sun')],
    [['Today is Friday.', 'Bugün cuma.', 'd:Fri'], ['Goodbye! See you on Monday.', 'Hoşça kal! Pazartesi görüşürüz.']],
    [['What day is it today?', 'Bugün günlerden ne?', 'Today is Friday.', 'Bugün cuma.', 'This is my school.', 'I am in the library.']]),
  { ...L('Kids at School', 'Okulda çocuklar', [
    w('kid', 'çocuk', 'moves9'), w('lunch hall', 'yemekhane', 'supplies1'), w('read a book', 'kitap okumak', 'moves6'), w('write', 'yazmak', 'moves7')],
    [['The kids are in the lunch hall.', 'Çocuklar yemekhanede.', 'moves15'], ['I read a book.', 'Ben kitap okurum.', 'moves6'], ['I write my name.', 'Ben adımı yazarım.', 'moves7']],
    [['Where are the kids?', 'Çocuklar nerede?', 'The kids are in the lunch hall.', 'Çocuklar yemekhanede.', 'I am fine, thank you.', 'She is my teacher.']]), no: 10 }, // 9 numara kaldırılan bir dersindi; eski kayıtlarda bitmiş görünür
], story: { en: 'The New Friend', tr: 'Yeni Arkadaş', cast: ['rabbit', 'fox'], lines: [
    ['rabbit', 'Hello! Good morning!', 'Merhaba! Günaydın!'],
    ['?', 'Good morning!', 'Günaydın!', 'Goodbye!', 'She is my teacher.'],
    ['rabbit', 'My name is Pamuk. What is your name?', 'Benim adım Pamuk. Senin adın ne?'],
    ['fox', 'My name is Tarçın. Nice to meet you.', 'Benim adım Tarçın. Tanıştığımıza memnun oldum.'],
    ['rabbit', 'How are you?', 'Nasılsın?'],
    ['?', 'I am fine, thank you.', 'İyiyim, teşekkür ederim.', 'I am a teacher.', 'My name is Panda.'],
    ['fox', 'Look! This is our classroom.', 'Bak! Bu bizim sınıfımız.'],
    ['rabbit', 'And she is our teacher!', 'Ve o bizim öğretmenimiz!'],
    ['q', 'Pamuk ve Tarçın nerede?', 'Okulda', 'Kantinde yemekte', 'Evde'] ] } },

{ id: 'u2', en: 'Classroom Life', tr: 'Sınıf Hayatı', hue: 'sky', deco: 'pencil', host: 'fox', lessons: [
  L('School Things', 'Okul eşyaları', [
    w('pencil', 'kurşun kalem', 'schoolkit4'), w('bag', 'çanta', 'schoolkit5'), w('book', 'kitap', 'schoolkit6'), w('chair', 'sandalye', 'schoolkit7')],
    [['This is a pencil.', 'Bu bir kurşun kalem.', 'schoolkit4'], ['This is my bag.', 'Bu benim çantam.', 'schoolkit5']],
    [['What is this?', 'Bu nedir?', 'This is a pencil.', 'Bu bir kurşun kalem.', 'I am fine, thank you.', 'She is my teacher.']]),
  L('On My Desk', 'Sıramın üstünde', [
    w('eraser', 'silgi', 'schoolkit8'), w('desk', 'sıra', 'schoolkit9'), w('ruler', 'cetvel', 'schoolkit10'), w('board', 'tahta', 'schoolkit11')],
    [['I have a ruler.', 'Benim bir cetvelim var.', 'schoolkit10'], ['This is my desk.', 'Bu benim sıram.', 'schoolkit9']],
    [['What is this?', 'Bu nedir?', 'This is a ruler.', 'Bu bir cetvel.', 'Today is Friday.', 'I am a student.']]),
  L('Colours 1', 'Renkler 1', [
    w('red', 'kırmızı', 'c:red'), w('blue', 'mavi', 'c:blue'), w('yellow', 'sarı', 'c:yellow'), w('green', 'yeşil', 'c:green')],
    [['The book is red.', 'Kitap kırmızı.', 'schoolkit6'], ['The bag is blue.', 'Çanta mavi.', 'schoolkit5']],
    [['What colour is the book?', 'Kitap ne renk?', 'The book is red.', 'Kitap kırmızı.', 'This is my desk.', 'This is a pencil.']]),
  L('Colours 2', 'Renkler 2', [
    w('pink', 'pembe', 'c:pink'), w('orange', 'turuncu', 'c:orange'), w('purple', 'mor', 'c:purple'), w('brown', 'kahverengi', 'c:brown')],
    [['The eraser is pink.', 'Silgi pembe.', 'schoolkit8'], ['I like purple.', 'Ben moru severim.', 'c:purple']],
    [['What colour is the eraser?', 'Silgi ne renk?', 'The eraser is pink.', 'Silgi pembe.', 'I have a ruler.', 'The book is red.']]),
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
    [['How old are you?', 'Kaç yaşındasın?', 'I am seven years old.', 'Ben yedi yaşındayım.', 'The book is red.', 'I am fine, thank you.']]),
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
    [['Can I have the glue, please?', 'Yapıştırıcıyı alabilir miyim, lütfen?', 'Yes, here you are.', 'Evet, buyur.', 'I am seven years old.', 'This is a pencil.']]),
  L('Look Around!', 'Sınıfa bakalım', [
    w('smart board', 'akıllı tahta', 'supplies3'), w('bookcase', 'kitaplık', 'supplies4'), w('clock', 'saat', 'home15'), w('wall', 'duvar', 'supplies5')],
    [['The clock is on the wall.', 'Saat duvarda.', 'moves14'], ['This is a bookcase.', 'Bu bir kitaplık.', 'supplies4'], ['Look at the smart board.', 'Akıllı tahtaya bak.', 'supplies3']],
    [['Where is the clock?', 'Saat nerede?', 'The clock is on the wall.', 'Saat duvarda.', 'I am seven years old.', 'The eraser is pink.']]),
  L("Let's Draw!", 'Hadi resim çizelim', [
    w('coloured pencils', 'boya kalemleri', 'supplies6'), w('chalk', 'tebeşir', 'supplies11'), w('black', 'siyah', 'c:black'), w('white', 'beyaz', 'c:white'), w('draw', 'çizmek', 'moves8')],
    [["Let's draw!", 'Hadi çizelim!', 'moves8'], ['The chalk is white.', 'Tebeşir beyaz.', 'supplies11'], ['I have coloured pencils.', 'Benim boya kalemlerim var.', 'supplies6']],
    [["Let's draw!", 'Hadi çizelim!', 'Great idea!', 'Harika fikir!', 'I am fifteen.', 'The clock is on the wall.']]),
], story: { en: 'The Lost Pencil', tr: 'Kayıp Kalem', cast: ['fox', 'cat'], lines: [
    ['cat', 'Good morning! Open the book, please.', 'Günaydın! Kitabı aç, lütfen.'],
    ['fox', 'Oh no! My pencil!', 'Olamaz! Kalemim!'],
    ['cat', 'What colour is the pencil?', 'Kalem ne renk?'],
    ['?', 'It is yellow.', 'O sarı.', 'It is Monday.', 'This is my desk.'],
    ['fox', 'One, two, three… Three red pencils.', 'Bir, iki, üç… Üç kırmızı kalem.'],
    ['cat', 'Look! What is this?', 'Bak! Bu nedir?'],
    ['?', 'This is my pencil!', 'Bu benim kalemim!', 'This is my school!', 'I am seven years old.'],
    ['fox', 'Thank you, teacher!', 'Teşekkür ederim, öğretmenim!'],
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
    [['What colour is your T-shirt?', 'Tişörtün ne renk?', 'My T-shirt is yellow.', 'Tişörtüm sarı.', 'This is my nose.', 'The book is red.']]),
  L('Get Dressed', 'Giyinelim', [
    w('dress', 'elbise', 'play7'), w('socks', 'çorap', 'play9'), w('coat', 'mont', 'play10'), w('scarf', 'atkı', 'closet8')],
    [['Put on your coat.', 'Montunu giy.', 'play10'], ['The dress is pink.', 'Elbise pembe.', 'play7']]),
  L('Ready to Go', 'Çıkmaya hazırım', [
    w('glasses', 'gözlük', 'closet9'), w('gloves', 'eldiven', 'closet10'), w('umbrella', 'şemsiye', 'closet11')],
    [['Where is my umbrella?', 'Şemsiyem nerede?', 'closet11'], ['The gloves are red.', 'Eldivenler kırmızı.', 'closet10']]),
  L('How Do You Feel? 1', 'Duygular 1', [
    w('happy', 'mutlu', 'feel0'), w('sad', 'üzgün', 'feel1'), w('tired', 'yorgun', 'feel2'), w('hungry', 'aç (karnı aç)', 'feel3')],
    [['I am happy.', 'Ben mutluyum.', 'feel0'], ['He is hungry.', 'Onun karnı aç.', 'feel3']],
    [['How do you feel?', 'Nasıl hissediyorsun?', 'I am happy.', 'Ben mutluyum.', 'The dress is pink.', 'I am seven years old.']]),
  L('How Do You Feel? 2', 'Duygular 2', [
    w('sleepy', 'uykulu', 'feel4'), w('angry', 'kızgın', 'feel5'), w('surprised', 'şaşkın', 'feel6')],
    [['The cat is angry.', 'Kedi kızgın.', 'feel9'], ['I am sleepy.', 'Uykum var.', 'feel4']],
    [['Are you angry?', 'Kızgın mısın?', 'No, I am happy.', 'Hayır, mutluyum.', 'Yes, here you are.', 'Yes, it is red.']]),
  // yeni dersler hep bölümün SONUNA eklenir: ders numarası ilerleme kaydının anahtarıdır
  L("I've Got…", 'Nelerim var?', ['nose', 'ear', 'eye', 'trousers'],
    [["I've got a nose.", 'Benim bir burnum var.', 'touch1'], ["I've got two ears.", 'Benim iki kulağım var.', 'x:2:vocab7:0'], ["I've got blue trousers.", 'Benim mavi pantolonum var.', 'closet7']],
    [['What have you got?', 'Neyin var?', "I've got a nose.", 'Benim bir burnum var.', 'Today is Monday.', 'I am happy.'], ['How many ears have you got?', 'Kaç kulağın var?', "I've got two ears.", 'Benim iki kulağım var.', 'I am happy.', "I've got a nose."]]),
  L("How's the Weather?", 'Hava durumu', [
    w('hot', 'sıcak', 'family12'), w('cold', 'soğuk', 'family13'), w("It's raining", 'yağmur yağıyor', 'out4'), w("It's snowing", 'kar yağıyor', 'family15')],
    [["It's hot.", 'Hava sıcak.', 'family12'], ["It's cold. Put on your coat.", 'Hava soğuk. Montunu giy.', 'family13'], ["It's raining. Where is my umbrella?", 'Yağmur yağıyor. Şemsiyem nerede?', 'out4']],
    [["How's the weather?", 'Hava nasıl?', "It's cold.", 'Hava soğuk.', 'My T-shirt is yellow.', 'I am fine, thank you.']]),
  L("Let's Move!", 'Hareket zamanı', [
    w('run', 'koşmak', 'moves0'), w('jump', 'zıplamak', 'moves1'), w('swim', 'yüzmek', 'moves2'), w('play', 'oynamak', 'moves4')],
    [['I can run.', 'Ben koşabilirim.', 'moves0'], ['I can jump.', 'Ben zıplayabilirim.', 'moves1'], ["Let's play!", 'Hadi oynayalım!', 'moves4']],
    [['Can you swim?', 'Yüzebilir misin?', 'Yes, I can.', 'Evet, yapabilirim.', 'Yes, I am a hat!', 'Yes, it is red.']]),
], story: { en: 'A Snowy Day', tr: 'Karlı Bir Gün', cast: ['rabbit', 'turtle'], lines: [
    ['turtle', 'Hello, Pamuk! How are you?', 'Merhaba Pamuk! Nasılsın?'],
    ['rabbit', 'I am sad. Where is my hat?', 'Üzgünüm. Şapkam nerede?'],
    ['turtle', 'Is it a red hat?', 'Kırmızı bir şapka mı?'],
    ['?', 'Yes, it is red.', 'Evet, o kırmızı.', 'No, I am seven.', 'Yes, I can.'],
    ['turtle', 'Touch your head!', 'Başına dokun!'],
    ['rabbit', 'Oh! My hat is on my head!', 'Aa! Şapkam başımda!'],
    ['turtle', 'Are you happy now?', 'Şimdi mutlu musun?'],
    ['?', 'Yes, I am happy!', 'Evet, mutluyum!', 'Yes, I am a hat!', 'Yes, it is red.'],
    ['q', 'Pamuk’un şapkası neredeydi?', 'Başında', 'Çantasında', 'Okulda'] ] } },

{ id: 'u4', en: 'Family Life', tr: 'Aile Hayatı', hue: 'sun', deco: 'home', host: 'turtle', lessons: [
  L('My Family', 'Ailem', [
    w('mother', 'anne', 'family0'), w('father', 'baba', 'family1'), w('sister', 'kız kardeş', 'family2'), w('brother', 'erkek kardeş', 'family3')],
    [['This is my mother.', 'Bu benim annem.', 'family0'], ['This is my brother.', 'Bu benim erkek kardeşim.', 'family3']],
    [['Who is she?', 'O kim?', 'She is my mother.', 'O benim annem.', 'I am sleepy.', 'She is in the playground.']]),
  L('Big Family', 'Büyük aile', [
    w('grandmother', 'büyükanne', 'family5'), w('grandfather', 'büyükbaba', 'family6'), w('baby', 'bebek', 'family4'), w('family', 'aile', 'family7')],
    [['I love my family.', 'Ailemi seviyorum.', 'family7'], ['He is my grandfather.', 'O benim büyükbabam.', 'family6']],
    [['Who is he?', 'O kim?', 'He is my grandfather.', 'O benim büyükbabam.', 'The gloves are red.', 'She is my mother.']]),
  L('Big and Small', 'Büyük, küçük', [
    w('big', 'büyük', 'z:big:touch9'), w('small', 'küçük', 'z:small:touch9'), w('tall', 'uzun (boylu)', '@tall'), w('short', 'kısa (boylu)', '@short')],
    [['The ball is big.', 'Top büyük.', 'z:big:touch9'], ['My father is tall.', 'Babam uzun boylu.', '@tall']]),
  L('What Do They Look Like?', 'Dış görünüş', [
    w('long hair', 'uzun saç', 'neighbors13'), w('short hair', 'kısa saç', 'neighbors12'), 'glasses', 'tall'],
    [['She has long hair.', 'Onun uzun saçı var.', 'neighbors13'], ['He has short hair.', 'Onun kısa saçı var.', 'neighbors12'], ['She has glasses.', 'Onun gözlüğü var.', 'family5']]),
  L('My Toys', 'Oyuncaklarım', [
    w('teddy bear', 'oyuncak ayı', 'play0'), w('train', 'tren', '@train'), w('kite', 'uçurtma', 'play2'), w('robot', 'robot', 'play3')],
    [['I have a teddy bear.', 'Benim bir oyuncak ayım var.', 'play0'], ['The train is red.', 'Tren kırmızı.', '@train']],
    [['What is this?', 'Bu nedir?', 'This is my robot.', 'Bu benim robotum.', 'She is my mother.', "I've got two ears."]]),
  L('Family Party', 'Aile kutlaması', [
    w('balloon', 'balon', 'play4'), w('cake', 'pasta', 'play13'), w('gift', 'hediye', 'play12'), w('puzzle', 'yapboz', 'play5')],
    [['Happy birthday!', 'Doğum günün kutlu olsun!', 'play13'], ['This gift is for you.', 'Bu hediye senin için.', 'play12']],
    [['This gift is for you.', 'Bu hediye senin için.', 'Thank you!', 'Teşekkür ederim!', 'I am tall.', 'Yes, here you are.']]),
  L('Dad, Son, Daughter', 'Baba, oğul, kız', [
    w('dad', 'baba', 'moves10'), w('son', 'oğul', 'closet14'), w('daughter', 'kız evlat', 'closet15')],
    [['I love my dad.', 'Babamı seviyorum.', 'moves10'], ['He is my son.', 'O benim oğlum.', 'closet14'], ['She is my daughter.', 'O benim kızım.', 'closet15']],
    [['Who is she?', 'O kim?', 'She is my daughter.', 'O benim kızım.', 'I am sleepy.', 'He is my son.'], ['Who is he?', 'O kim?', 'He is my son.', 'O benim oğlum.', 'The gloves are red.', 'She is my daughter.']]),
  L('Blond or Dark?', 'Sarı mı, koyu mu?', [
    w('blond hair', 'sarı saç', 'moves12'), w('dark hair', 'koyu saç', 'moves13'), w('handsome', 'yakışıklı', 'moves11')],
    [['She has blond hair.', 'Onun sarı saçı var.', 'moves12'], ['She has dark hair.', 'Onun koyu saçı var.', 'moves13'], ['He is handsome.', 'O yakışıklı.', 'moves11']]),
], story: { en: 'Birthday Surprise', tr: 'Doğum Günü Sürprizi', cast: ['turtle', 'rabbit'], lines: [
    ['rabbit', 'Look! Who is she?', 'Bak! O kim?'],
    ['turtle', 'She is my grandmother.', 'O benim büyükannem.'],
    ['rabbit', 'Is it her birthday?', 'Onun doğum günü mü?'],
    ['?', 'Yes! Happy birthday!', 'Evet! Doğum günün kutlu olsun!', 'Yes! Good morning, book!', 'This is my robot.'],
    ['turtle', 'I have a big cake.', 'Benim büyük bir pastam var.'],
    ['rabbit', 'And I have a red balloon.', 'Benim de kırmızı bir balonum var.'],
    ['turtle', 'This gift is for you, Grandma!', 'Bu hediye senin için, büyükanne!'],
    ['?', 'I love my family.', 'Ailemi seviyorum.', 'I am a robot.', 'I am sleepy.'],
    ['q', 'Kimin doğum günü?', 'Büyükannenin', 'Pamuk’un', 'Öğretmenin'] ] } },

{ id: 'u5', en: 'Homes, Houses & Neighbourhoods', tr: 'Evler ve Mahalleler', hue: 'plum', deco: 'house', host: 'rabbit', lessons: [
  L('My House', 'Evim', [
    w('house', 'ev', 'home0'), w('bedroom', 'yatak odası', 'home2'), w('bathroom', 'banyo', 'home3'), w('kitchen', 'mutfak', '@room-5')],
    [['This is my house.', 'Bu benim evim.', 'home0'], ['I am in the kitchen.', 'Ben mutfaktayım.', '@room-5']],
    [['Where are you?', 'Neredesin?', 'I am in the kitchen.', 'Ben mutfaktayım.', 'Happy birthday!', 'I am happy.']]),
  L('More Rooms', 'Diğer odalar', [
    w('living room', 'oturma odası', 'home4'), w('dining room', 'yemek odası', 'neighbors0'), w('balcony', 'balkon', 'neighbors1')],
    [['My mother is in the living room.', 'Annem oturma odasında.', 'i:home4:family0'], ['The balcony is beautiful.', 'Balkon çok güzel.', 'neighbors1']]),
  L('Furniture', 'Ev eşyaları', [
    w('bed', 'yatak', 'home5'), w('table', 'masa', 'home6'), w('sofa', 'koltuk', 'home7'), w('lamp', 'lamba', 'home8')],
    [['The sofa is purple.', 'Koltuk mor.', 'home7'], ['There is a lamp in my room.', 'Odamda bir lamba var.', 'home8']],
    [['What colour is the sofa?', 'Koltuk ne renk?', 'The sofa is purple.', 'Koltuk mor.', 'I am in the kitchen.', 'The book is red.']]),
  L('Pets 1', 'Evcil hayvanlar 1', [
    w('cat', 'kedi', '@pets-1'), w('dog', 'köpek', '@pets-0'), w('bird', 'kuş', '@pets-2'), w('fish', 'balık', '@pets-3')],
    [['I have a dog.', 'Benim bir köpeğim var.', '@pets-0'], ['The bird is blue.', 'Kuş mavi.', '@pets-2']],
    [['Do you have a pet?', 'Evcil hayvanın var mı?', 'Yes, I have a dog.', 'Evet, bir köpeğim var.', 'Yes, I am a sofa.', 'Yes, I can.']]),
  L('Pets 2', 'Evcil hayvanlar 2', [
    w('rabbit', 'tavşan', '@pets-4'), w('turtle', 'kaplumbağa', '@pets-5'), w('goldfish', 'Japon balığı', 'neighbors6'), w('pet', 'evcil hayvan', 'neighbors5')],
    [['The rabbit is white.', 'Tavşan beyaz.', '@pets-4'], ['The turtle is green.', 'Kaplumbağa yeşil.', '@pets-5']]),
  L('Paws and Tails', 'Pati ve kuyruk', [
    w('tail', 'kuyruk', 'neighbors7'), w('paw', 'pati', 'neighbors10'), w('beak', 'gaga', '@beak'), w('whiskers', 'hayvan bıyığı', 'neighbors8')],
    [['The cat has a long tail.', 'Kedinin uzun bir kuyruğu var.', 'neighbors7'], ['The bird has a yellow beak.', 'Kuşun sarı bir gagası var.', '@beak']]),
  L('In and On', 'İçinde, üstünde', [w('on the bed', 'yatağın üstünde', 'home10'), w('in the bowl', 'kâsenin içinde', 'home11'), w('on the tree', 'ağacın üstünde', 'home12'), w('in the bag', 'çantanın içinde', 'home14')],
    [['The cat is on the bed.', 'Kedi yatağın üstünde.', 'home10'], ['The fish is in the bowl.', 'Balık kâsenin içinde.', 'home11'], ['The ball is on the table.', 'Top masanın üstünde.', 'home13'], ['The book is in the bag.', 'Kitap çantanın içinde.', 'home14']],
    [['Where is the cat?', 'Kedi nerede?', 'The cat is on the bed.', 'Kedi yatağın üstünde.', 'The sofa is purple.', 'I am in the kitchen.']]),
  L('At the Door', 'Kapıda ve odada', [
    w('doorbell', 'kapı zili', 'neighbors2'), w('dollhouse', 'oyuncak ev', 'neighbors3'), w('coffee table', 'sehpa', 'neighbors4'), w('claw', 'pençe', 'neighbors9')],
    [['The coffee table is in the living room.', 'Sehpa oturma odasında.', 'neighbors4'], ['I love my dollhouse.', 'Oyuncak evimi seviyorum.', 'neighbors3'], ['The bird has big claws.', 'Kuşun büyük pençeleri var.', 'neighbors9']]),
  L("Let's Dance!", 'Hadi dans edelim', [w('dance', 'dans etmek', 'moves3'), w('sing', 'şarkı söylemek', 'moves5'), 'jump', 'play'],
    [["Let's dance!", 'Hadi dans edelim!', 'moves3'], ['I can sing.', 'Ben şarkı söyleyebilirim.', 'moves5']],
    [['Can you dance?', 'Dans edebilir misin?', 'Yes, I can.', 'Evet, yapabilirim.', 'Yes, I am a sofa.', 'Yes, I have a dog.']]),
], story: { en: 'Where Is the Cat?', tr: 'Kedi Nerede?', cast: ['fox', 'rabbit'], lines: [
    ['fox', 'Oh no! Where is my cat?', 'Olamaz! Kedim nerede?'],
    ['rabbit', 'Is it in the kitchen?', 'Mutfakta mı?'],
    ['fox', 'No, it is not.', 'Hayır, değil.'],
    ['rabbit', 'Is it in the living room?', 'Oturma odasında mı?'],
    ['?', 'Look on the sofa!', 'Koltuğun üstüne bak!', 'Happy birthday, sofa!', 'Yes, I have a dog.'],
    ['fox', 'No… Listen! Meow!', 'Hayır… Dinle! Miyav!'],
    ['rabbit', 'It is in the bedroom!', 'O, yatak odasında!'],
    ['?', 'The cat is on the bed!', 'Kedi yatağın üstünde!', 'The cat is a teacher!', 'I am in the kitchen.'],
    ['q', 'Kedi neredeydi?', 'Yatağın üstünde', 'Mutfakta', 'Koltuğun üstünde'] ] } },

{ id: 'u6', en: 'Life in the City & the World', tr: 'Şehirde ve Dünyada Yaşam', hue: 'sea', deco: 'globe', host: 'fox', lessons: [
  L('Fruit 1', 'Meyveler 1', [
    w('apple', 'elma', 'vocab11'), w('banana', 'muz', 'vocab12'), w('oranges', 'portakallar', 'market4'), w('strawberry', 'çilek', 'food0')],
    [['The apple is red.', 'Elma kırmızı.', 'vocab11'], ['I like bananas.', 'Ben muz severim.', 'vocab12']],
    [['Do you like bananas?', 'Muz sever misin?', 'Yes, I like bananas.', 'Evet, muz severim.', 'Yes, I am a banana.', 'Yes, I have a dog.']]),
  L('Fruit 2', 'Meyveler 2', [
    w('pear', 'armut', 'food1'), w('grapes', 'üzüm', 'food2'), w('watermelon', 'karpuz', 'food3'), w('cherry', 'kiraz', 'food4')],
    [['The watermelon is big.', 'Karpuz büyük.', 'food3'], ['I like grapes.', 'Ben üzüm severim.', 'food2']]),
  L('Vegetables', 'Sebzeler', [
    w('carrot', 'havuç', 'food6'), w('potato', 'patates', 'food7'), w('tomato', 'domates', 'market3'), w('cucumber', 'salatalık', 'food10')],
    [['The carrot is orange.', 'Havuç turuncu.', 'food6'], ["I don't like potatoes.", 'Ben patates sevmem.', 'food7']],
    [['Do you like potatoes?', 'Patates sever misin?', "No, I don't like potatoes.", 'Hayır, patates sevmem.', 'No, I am in the kitchen.', 'Yes, I like bananas.']]),
  L('Drinks', 'İçecekler', [
    w('water', 'su', 'vocab14'), w('milk', 'süt', 'vocab13'), w('tea', 'çay', 'market1')],
    [['Water, please.', 'Su, lütfen.', 'vocab14'], ['I drink milk.', 'Ben süt içerim.', 'schoolkit3']],
    [['Tea or milk?', 'Çay mı süt mü?', 'Milk, please.', 'Süt, lütfen.', 'Goodbye, milk!', 'Yes, I like bananas.']]),
  L('Food', 'Yiyecekler', [
    w('bread', 'ekmek', 'food11'), w('egg', 'yumurta', 'food14'), w('chicken', 'tavuk', 'food12'), w('meat', 'et', 'food15')],
    [['I eat an egg.', 'Ben bir yumurta yerim.', 'food14'], ['Bread, please.', 'Ekmek, lütfen.', 'food11']]),
  L('Meals', 'Öğünler', [
    w('breakfast', 'kahvaltı', 'schoolkit0'), w('lunch', 'öğle yemeği', 'schoolkit1'), w('dinner', 'akşam yemeği', 'schoolkit2')],
    [['I have breakfast.', 'Ben kahvaltı yaparım.', 'schoolkit0'], ['Dinner is ready!', 'Akşam yemeği hazır!', 'schoolkit2'], ['Enjoy your meal!', 'Afiyet olsun!']],
    [['Dinner is ready!', 'Akşam yemeği hazır!', 'Thank you, Mum!', 'Teşekkürler, anne!', 'I am a train.', 'Today is Monday.']]),
  L('In the City', 'Şehirde', [
    w('car', 'araba', 'out10'), w('bus', 'otobüs', 'out11'), w('bike', 'bisiklet', 'out12'), w('park', 'park', 'out13')],
    [['The bus is yellow.', 'Otobüs sarı.', 'out11'], ["Let's go to the park!", 'Hadi parka gidelim!', 'out15']],
    [["Let's go to the park!", 'Hadi parka gidelim!', 'Great idea!', 'Harika fikir!', 'I eat an egg.', 'Yes, I like bananas.']]),
  L('Wild Animals', 'Yabani hayvanlar', [
    w('lion', 'aslan', 'out5'), w('elephant', 'fil', 'out6'), w('monkey', 'maymun', 'out7'), w('zoo', 'hayvanat bahçesi', 'out14')],
    [['The elephant is big.', 'Fil büyük.', 'out6'], ['There is a lion in the zoo.', 'Hayvanat bahçesinde bir aslan var.', 'out5']],
    [['Do you like monkeys?', 'Maymunları sever misin?', 'Yes, I like monkeys.', 'Evet, maymunları severim.', 'Yes, I am a lamp.', 'Yes, I like bananas.']]),
  L('Our World', 'Dünyamız', [
    w('sun', 'güneş', 'out0'), w('tree', 'ağaç', 'touch10'), w('flower', 'çiçek', 'out2'), w('cloud', 'bulut', 'out3'), w('butterfly', 'kelebek', 'out9')],
    [['The flower is pink.', 'Çiçek pembe.', 'out2'], ['I see a butterfly.', 'Bir kelebek görüyorum.', 'out9'], ['The sun is yellow.', 'Güneş sarı.', 'out0']]),
  L("Yes, I Do! No, I Don't!", 'Sever misin?', [w('thirsty', 'susamış', '@thirsty'), w('yummy', 'nefis', 'food5'), 'bread', 'chicken'],
    [["I'm thirsty!", 'Susadım!', '@thirsty'], ["I've got some milk.", 'Biraz sütüm var.', 'vocab13'], ["Yummy! It's delicious!", 'Nefis! Çok lezzetli!', 'food5']],
    [['Do you like bread?', 'Ekmek sever misin?', 'Yes, I do.', 'Evet, severim.', 'Yes, I am a bus.', 'Yes, I can.'], ['Do you like chicken?', 'Tavuk sever misin?', "No, I don't.", 'Hayır, sevmem.', 'No, I am in the kitchen.', 'No, I am happy.']]),
  L('At the Market', 'Pazarda', [
    w('pepper', 'biber', 'market6'), w('beans', 'fasulye', 'market5'), w('lettuce', 'marul', 'market7'), w('coffee', 'kahve', 'market2')],
    [['The pepper is red.', 'Biber kırmızı.', 'market6'], ["I've got some beans.", 'Biraz fasulyem var.', 'market5'], ['Coffee, please.', 'Kahve, lütfen.', 'market2']],
    [['Tea or coffee?', 'Çay mı kahve mi?', 'Tea, please.', 'Çay, lütfen.', 'Goodbye, milk!', 'Yes, I do.']]),
  L('More Vegetables', 'Daha çok sebze', [
    w('spinach', 'ıspanak', 'market8'), w('broccoli', 'brokoli', 'food8'), w('garlic', 'sarımsak', 'food9'), w('cauliflower', 'karnabahar', 'market9'), w('courgette', 'kabak', 'market10')],
    [['The broccoli is green.', 'Brokoli yeşil.', 'food8'], ["I've got some spinach.", 'Biraz ıspanağım var.', 'market8'], ['The cauliflower is white.', 'Karnabahar beyaz.', 'market9']],
    [['Do you like broccoli?', 'Brokoli sever misin?', 'Yes, I do.', 'Evet, severim.', 'Yes, I am a lamp.', 'Yes, I can.']]),
], story: { en: 'At the Picnic', tr: 'Piknikte', cast: ['turtle', 'fox'], lines: [
    ['turtle', "Let's go to the park!", 'Hadi parka gidelim!'],
    ['fox', 'Great idea! I am hungry.', 'Harika fikir! Karnım aç.'],
    ['turtle', 'Do you like strawberries?', 'Çilek sever misin?'],
    ['?', 'Yes, I like strawberries.', 'Evet, çilek severim.', 'Yes, I am a bus.', 'Yes, I like monkeys.'],
    ['fox', 'Milk or water?', 'Süt mü su mu?'],
    ['?', 'Water, please.', 'Su, lütfen.', 'Goodbye, please.', 'Yes, I can.'],
    ['turtle', 'Look! A butterfly on the flower!', 'Bak! Çiçeğin üstünde bir kelebek!'],
    ['fox', 'It is beautiful! Enjoy your meal!', 'Çok güzel! Afiyet olsun!'],
    ['q', 'Tosbi ile Tarçın nereye gitti?', 'Parka', 'Okula', 'Hayvanat bahçesine'] ] } },
];

// kelime → tema (tekrar ve albüm için)
UNITS.forEach(u => u.lessons.forEach((l, i) => { l.id = u.id + 'l' + (l.no || i + 1); l.unit = u.id; l.words.forEach(x => { WORDS[x].unit ||= u.id; WORDS[x].lesson ||= l.id; }); }));

/* Panda'nın Türkçe sözleri. Kaydı olan okunur; kaydı olmayan yalnızca yazılır (Sound.has) */
const SAY = {
  hello: 'Merhaba! Ben Panda! Hadi birlikte İngilizce öğrenelim!',
  back: 'Yaşasın, geldin! Seni özledim!',
  intro: 'Yeni kelime!', pick: 'Doğru resme dokun.', hear: 'Dinle ve doğru resme dokun.',
  build: 'Cümleyi çevir.', dictate: 'Duyduğun kelimeleri sırayla diz.', pairs: 'Eşleşen çiftlere dokun.',
  speak: 'Şimdi sıra sende. Tekrar et!', recall: 'Resme bak, İngilizcesini söyle!', spell: 'Harfleri sırayla diz.', first: 'Hangi harfle başlıyor?',
  yesno: 'Resim ile kelime aynı mı?', name: 'Bu resmin İngilizcesi hangisi?', move: 'Kalk bakalım! Dinle ve yap!', chat: 'Ne cevap verirsin?', blank: 'Boşluğu doldur.',
  half: 'Yarısına geldin! Çok iyi gidiyorsun!', combo5: 'Beşte beş! İnanılmazsın!', combo10: 'On tane üst üste! Sen bir yıldızsın!',
  retry: 'Hadi, takıldıklarımıza bir daha bakalım.', done: 'Ders bitti! Seninle gurur duyuyorum!', perfect: 'Hiç hata yapmadın! Mükemmel!',
  chest: 'Bir hediye sandığı! Hadi aç!', heard: 'Seni duydum, çok güzel!', again: 'Bir daha deneyelim mi?', okay: 'Hiç sorun değil, sonra yine deneriz.',
  unit: 'Bir bölümü bitirdin! Harikasın!', story: 'Hikâye zamanı!', dress: 'Vay, çok yakıştı!',
};
const PRAISE = ['Harika!', 'Aferin!', 'Süper!', 'Bravo!', 'Çok iyi!', 'Muhteşem!'];
const OOPS = ['Olsun, birlikte öğreniyoruz!', 'Neredeyse oldu!', 'Üzülme, bir dahaki sefere!'];

/* Panda Market: reyon başına müşteri istekleri [İngilizce, Türkçe, { ürün: adet }]. Yalnızca ürünlerini ve sayısını öğrendiği istekler sorulur. */
const SHOPS = [
  { goods: ['pencil', 'book', 'eraser', 'ruler', 'bag', 'notebook', 'crayon', 'glue', 'scissors', 'sharpener'], orders: [
    ['A pencil, please.', 'Bir kurşun kalem, lütfen.', { pencil: 1 }], ['A book, please.', 'Bir kitap, lütfen.', { book: 1 }], ['An eraser, please.', 'Bir silgi, lütfen.', { eraser: 1 }], ['A ruler, please.', 'Bir cetvel, lütfen.', { ruler: 1 }], ['A bag, please.', 'Bir çanta, lütfen.', { bag: 1 }], ['A notebook, please.', 'Bir defter, lütfen.', { notebook: 1 }], ['Can I have the glue, please?', 'Yapıştırıcıyı alabilir miyim, lütfen?', { glue: 1 }],
    ['Two pencils, please.', 'İki kurşun kalem, lütfen.', { pencil: 2 }], ['Three books, please.', 'Üç kitap, lütfen.', { book: 3 }], ['Two erasers, please.', 'İki silgi, lütfen.', { eraser: 2 }], ['Four crayons, please.', 'Dört pastel boya, lütfen.', { crayon: 4 }], ['Five pencils, please.', 'Beş kurşun kalem, lütfen.', { pencil: 5 }], ['Three notebooks, please.', 'Üç defter, lütfen.', { notebook: 3 }],
    ['A book and a pencil, please.', 'Bir kitap ve bir kurşun kalem, lütfen.', { book: 1, pencil: 1 }], ['An eraser and a ruler, please.', 'Bir silgi ve bir cetvel, lütfen.', { eraser: 1, ruler: 1 }], ['Two crayons and a notebook, please.', 'İki pastel boya ve bir defter, lütfen.', { crayon: 2, notebook: 1 }]] },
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
    });
    u.story.lines.forEach(([c, en, , ...bad]) => { if (c === 'q') return; add(u.id, c === '?' ? 'panda' : c, 'en', en); if (c === '?') bad.forEach(x => add(u.id, 'panda', 'en', x)); });
  });
  Object.values(PLAY).forEach(x => add('play', 'panda', 'tr', x)); FRIENDS.forEach(f => add('play', f, 'en', 'Thank you!')); SHOPS.forEach(s => s.orders.forEach(([en]) => add('play', speakerOf(en), 'en', en)));
  return out;
}
const clipKey = (who, lang, text, slow) => `${who}|${lang}|${text}${slow ? '|s' : ''}`;
if (typeof module !== 'undefined') module.exports = { UNITS, WORDS, allClips, clipKey };
