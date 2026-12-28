# MEB 2. sınıf İngilizce programı ve PandaLingo

Kaynak: tymm.meb.gov.tr, 2. sınıf İngilizce, altı temanın “Öğrenme Çıktıları” ve “İçerik Çerçevesi” bölümleri (2026-12-25'te okundu).
Bu tablo oyunun kendi değerlendirmesidir, MEB onayı değildir. PandaLingo programı destekler, sınıftaki dersin yerini tutmaz.

## Sözler ve kalıplar
`node tools/check-meb.js` programdaki bütün listeyi sayar. Buradaki sayılar eskirse denetim hata verir.

- 180 söz: 174 ders kelimesi, 4 yalnızca cümlede, 2 yok. Cümlede geçenler: birthday, nice, beautiful, some. Olmayanlar: ayran (bilerek) ve alfabe şarkısı.
- 57 dil kalıbı: 57 var. Hepsi derslerde, öğretilen cümlede ya da soru-cevapta geçer; yalnızca hikâyede duyulan sayılmaz. Son 21'i v22'nin soru-cevap dersleriyle eklendi (aşağıdaki tablo).
- 53 günlük söz: 53 var. Eksik 41 söz v25'te on bir söz dersiyle eklendi: söz bir durumun içinde tanıtılır, duyulur, duruma göre seçilir ve söylenir. Öteki 12 söz kelime, cümle ya da hikâye satırı olarak geçer.
- 32 sınıf yönergesi: 32 var. Eksik 25 yönerge de aynı derslerde. Program bunları öğretmenin derste sürekli kullanacağı sözler olarak verir; oyunda çocuk onları hem anlar hem “öğretmen sensin” diyerek kendisi söyler.
- 240 ders kelimesinin 40 tanesi programda yok; oyunun ekidir (duygular, taşıtlar, oyuncaklar, vahşi hayvanlar, koşmak ve zıplamak gibi fiiller). Veli panelinde de yazar.

Sözlerin hepsi programdaki biçimiyle öğretilir. Eskiden Amerikan karşılığı geçen beş söz v25'te değişti: pupil, headmaster, rubber, sports hall, sitting room.
Millî ve dinî günler bilerek yok. Alfabe şarkısı yok; harf çalışması ilk harfi bulma, harf dizme ve baş ses sorularıdır.

## Temanın hedef sesleri
Program her temaya birkaç hedef ses verir. v25'te “aynı sesle başlayanı bul” ve “farklı başlayanı bul” soruları eklendi; önce temanın kendi sesleri seçilir, o sesle başlayan en az iki söz öğrenilmemişse başka ses gelir. `node tools/check-ses.js` sayar.

| Tema | Hedef sesler | Çalıştırılan |
|---|---|---|
| 1 | a b | – (bu temada yalnız “boy” var) |
| 2 | c d | c d |
| 3 | e f g h i j (programda yazılmamış, kalan harfler alındı) | f g h |
| 4 | o k l m n p | k l m n p |
| 5 | q r s t v w | r s t w |
| 6 | u w x y z | w y |

Çalıştırılmayan seslerle başlayan yeterli söz öğretilmiyor. Harfin tek başına sesi okunmaz; çocuk sesi kelimenin içinde duyar.

## Öğrenme çıktıları
Çıktı kodları altı temada aynıdır (ENG.2.1 … ENG.2.6); değişen yalnızca konudur.

| Çıktı | Oyundaki karşılığı | Durum |
|---|---|---|
| L1 Dinlemeye hazırlanma | Yeni sözü resmi ve sesiyle tanıtma | Kısmen: soruya hareketle cevap yok, Türkçe anlam gösteriliyor |
| L2 Ana fikri dinleme | Tema sonu hikâyesi, diyaloglar | Kısmen: hikâye satır satır ilerliyor, bütününü kesintisiz dinleyip konusunu bulma yok |
| L3 Ayrıntıyı dinleme | Duyduğunu resimde bulma, sesli eşleştirme, “aynı mı?”, dinleyip dizme | Kısmen: sözleri gruplara ayırma, karşılaştırma ve kendi hayatıyla ilişkilendirme yok |
| L4 Dinlediğini aktarma | Hikâye sonundaki soru | Kısmen: çocuk kendi düşüncesini söylemiyor |
| P1 Sesleri tanıma ve söyleme | Beş ayrı ses, yavaş dinleme, mikrofonla söyleme | Kısmen: baş ses soruları v25'te geldi, hedef seslerin 25'inden 16'sını çalıştırır (yukarıdaki tablo) |
| R1–R2 Okumaya hazırlanma, göz gezdirme | Resimli cümle ve hikâye | Kısmen |
| R3 Anlayarak okuma | Türkçeye çevirme, boşluk doldurma, diyalog tamamlama | Kısmen: cümle düzeyinde; metinden çıkarım yapma ve sınıflandırma yok |
| R4 Okuduğunu aktarma | Yok | Yok |
| V1 Sözcükleri kullanma | Tanıtma, resim, eşleştirme, söyleme, harfle dizme; başka bir gün ve günler sonra yeniden sorma | Var (yeni ortamda kendiliğinden kullanma hariç) |
| G1 Kalıpları kullanma | Kuralsız öğretme, cümle dizme, resme bakıp cevap verme, diyalog, market oyunu | Kısmen: programdaki kalıpların hepsi var, hareketle canlandırma yok |
| W1–W2 Yazmaya hazırlanma, örneğe bakarak yazma | Harf dizerek yazma, ilk harfi bulma | Kısmen: kalemle yazma yok |
| W3–W6 Kendi yazısını oluşturma ve paylaşma | Yok | Yok |
| S1–S2 Örneği taklit ederek söyleme | Dinleyip söyleme; resme bakıp eski ve yeni sözleri ipucusuz söyleme | Var |
| S3–S4 Yeni söz oluşturma | Diyalogda cevap verme; v25'te resme bakıp ya da “Neleri seversin?”, “Nelerin var?” sorusuna şıksız, kendi cümlesiyle cevap | Kısmen: öğrendiği kalıplarla kurduğu cümleler anlaşılır, serbest sohbet yok |
| S5–S6 Başka ortamda kullanma, paylaşma | “Ailene göster” yalnızca öğrenilen sözü bir büyüğe söyletir | Kısmen: kurduğu cümleler veli panelinde görünür, başkasına sunma ve sınıf çalışması yok |

## v22 soru-cevap derslerinin karşılığı
Bu derslerde yeni kelime yoktur: çocuk bildiği kelimelerle soru sormayı ve cevap vermeyi öğrenir.

| Tema | Ders | Kalıp |
|---|---|---|
| 1 Okul | Who Is This?, Come Here! | This is Mr / Mrs…, He is / She is a…, Come here, And you? |
| 2 Sınıf | What Colour Is It?, Can I Go? | It's a…, What colour is it? It's…, Can I go to…? Yes, you can. |
| 3 Kişisel | Is He Happy? | Is he / Is she…? Yes, he is. / No, she isn't. |
| 4 Aile | What Colour Are Her Eyes?, Family Party (yeni soru) | … has got … eyes, Is it your birthday? Yes, it is. |
| 5 Ev | We've Got a House, How Many Cats? | We've got…, How many…? There are… / There is… |
| 6 Şehir | Is There a Banana?, Are There Any Bananas?, Can I Have Bread? | Is there a…?, Are there any…?, Can I have…? Yes, you can. / No, you can't. |

## v19 derslerinin karşılığı
| Tema | Ders | Söz |
|---|---|---|
| 1 Okul | Kids at School | kid, lunch hall |
| 2 Sınıf | Look Around!, Let's Draw! | smart board, bookcase, clock, wall, coloured pencil, chalk, black, white |
| 3 Kişisel | Let's Move! | run, jump, swim, play (programda yok, oyunun eki) |
| 4 Aile | Dad, Son, Daughter; Blond or Dark? | dad, son, daughter, blond, dark, handsome |
| 5 Ev | At the Door; Let's Dance! | doorbell, dollhouse, coffee table, claw, dance |
| 6 Şehir | At the Market; More Vegetables | pepper, beans, lettuce, coffee, spinach, broccoli, garlic, cauliflower, courgette |
