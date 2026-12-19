# PandaLingo · Yatay ekran denetimi
17 Aralık 2026 · Başlangıç sürümü 0f92047 · Satır numaraları bu raporla birlikte kaydedilen sürüme aittir.

## Düzeltmeler ve doğrulama

| Önem | Dosya ve satırlar | Bulgu ve değişiklik |
| --- | --- | --- |
| Kritik | index.html 563–623, 1946–2005 | Mobil üst bar, balon, ilerleme noktaları, konuşma kontrolleri, alt bant ve Next için alan ayrıldı. Kart boyutları ekran ve kart sayısıyla hesaplanıyor. Önce 568×320'de 18 görevde keşif alanı taşıyordu. |
| Kritik | index.html 1825–1840, 2336–2450 | Yıldız animasyon bitişi yerine başarı anında işleniyor. Eski bölümün gecikmiş ekranı, kutlaması ve hafıza kartı geri dönüşü sınırlandı. |
| Kritik | index.html 1662–1707, 2105–2150, 2336–2341, 2466–2504 | Mikrofon izni menüyü bekletmiyor. Ana ekran ve sekme değişiminde dinleme iptal ediliyor. Zaman aşımı ve erişim hatası için sözlü tekrar seçeneği var. |
| Orta | index.html 751, 1009–1034, 1228–1241, 1974–2005 | Fanus çevirisi, sözcük gruplarında büyük harf, mom kullanımı ve çift emoji genişliği düzeltildi. İngilizce ve Türkçe etiketler dokunmadan da görünür. |
| Orta | index.html 1352–1484, 1534–1655, 1982–2044 | Yeni dokunuş eski sesi ve gecikmiş çeviriyi durdurur. Oynatma ve sentez hataları konuşma durumunu sonlandırır. Ses yoksa Dinle ve Bul görsel ipucu verir. Video başarısızsa resim veya SVG gösterilir. |
| Orta | index.html 1762–1782, 2257, 2276–2286 | Başka bir kartın tam adı yanlışlıkla kabul edilmiyor. Bir konuşma parçasının birden çok anahtar sözcüğü karşılaması sınırlandı. Tekrarda aynı görselin yinelenmesi önlendi. |
| Orta | index.html 1898–1930, 2078–2124, 2170–2206 | Sürükleme yalnız birincil işaretçi ile başlar. İptal ve yakalama kaybı cevap sayılmaz. İkinci hoparlör kaldırıldı. Uzun kelime ipucu tek satırda ve seçenekler benzersiz. |
| Orta | sw.js 2–49 | Sadece PandaLingo sürüm önbellekleri silinir. MP3 tam dosya olarak saklanır. Kısmi istekler için 206 cevabı ve çevrimdışı dönüş eklendi. Hata sayfaları depolanmaz. |
| Orta | tools/make-audio.js 32, 94–126 | Eksik kayıtlar --list ile ücretsiz listelenir. Boş dosya kabul edilmez. Üretim başarısızsa hata kodu döner. |
| Orta | tools/make-video.py 19, 35–41, 64–100 | Kişisel klasör yolu kaldırıldı. Kaynaklar 24 kare/sn ve beklenen boyuta getirilir. Kodlayıcı hatası yakalanır. Yalnız yedek görüntüler için gereken kareler saklanır. |
| Kozmetik | index.html 75–80, 104, 435–454, 510–520, 639–643, 1489–1529 | Çimdeki dört dekoratif nokta, yinelenen animasyonlar ve kullanılmayan stiller temizlendi. Tamamlanma rozeti kart içine alındı. Yanlış deneme efektinin seviyesi düşürüldü. |

## Test kapsamı

- Chromium, yatay görünüm. 1024×768, 1180×820, 844×390 ve 568×320. Başlangıç, harita, görevler, keşif, bulma, konuşma, harfler, hafıza ve bitiş ekranları incelendi. Haritadaki dikey kaydırma bilinçli olarak korundu. Boyut testleri animasyonlar kapalıyken, ayrıca ekran örnekleri normal hareketle kontrol edildi.
- 33 ana görev ve 6 ek görev, 204 kart. İngilizce, Türkçe ve görsel alanları dolu. Soru işareti, “What is your name?” kartının tanımlı simgesi. Sayı kartlarında iki dil de mevcut. Tüm kartlarda bir boşluk, üç farklı seçenek ve tek doğru harf. Aynı görev içindeki 40 yanlış metin eşleşmesi sıfıra indi.
- Hızlandırılmış görev testi ses ve bekleme sürelerini taklit eder. Gerçek oyun akışı, işaretçi olayları ve mikrofonsuz onay ile 39/39 bitiş, toplam 651/651 yıldız. Hatalar can veya kazanılmış yıldız düşürmüyor. Başka göreve geçildiğinde eski animasyon puan vermedi.
- 554 medya dosyasının Git kimliği kontrol edildi. 532 MP3, 9 WAV ve 6 MP4 kod çözme testinden geçti. 7 PNG doğrulandı. Bu test her sesin telaffuzunu veya video içeriğini insan kulağı ve gözüyle değerlendirmez.
- Yerel HTTP testinde gerçek MP3 kesme, AudioContext running, tam ses 200, ilk iki bayt 206 ve çevrimdışı ana sayfa, ses listesi, önceden alınan MP3 için 200. Mikrofon iptali ve sentez hatası taklit edildi. Google Fonts isteği yerel testte devre dışıydı.
- Fiziksel iPad Safari, gerçek mikrofon tanıma ve WebGL klip geçişleri ayrıca doğrulanmalı. Kaynak yeşil perde videoları depoda bulunmadığından dönüştürücü yeniden çalıştırılmadı. İçerik denetimi altı temadaki mevcut verileri kapsar, resmî müfredat uygunluk belgesi değildir.

## Hazır ses kapsamı

Google Cloud yalnız hazırlık aracında kullanılır. Uygulama önce MP3, sonra cihaz sesi dener. Cihazda ilgili ses yoksa sesli çalışma garanti edilmez. Google TTS erişimi olmadan yeni kayıt üretilmedi. Aşağıdaki listeye başlıklar, kart metinleri ve harf aşamasındaki ayrı sözcükler dahildir. Listeyi yenilemek için PandaLingo klasörünü localhost:8765 üzerinde sunup Playwright kurulu ortamda `node tools/make-audio.js --list` çalıştırın.

```text
705 metin, 6759 karakter (en: 477, tr: 228)
Eksik kayıt: 175
en At My School
en Library
en library
tr Kütüphane
en Canteen
en canteen
tr Kantin
en Playground
en playground
tr Oyun alanı
en Garden
en garden
tr Bahçe
en Sports Hall
en hall
tr Spor salonu
en Days of the Week
en Monday
en monday
tr Pazartesi
en Tuesday
en tuesday
tr Salı
en Wednesday
en wednesday
tr Çarşamba
en Thursday
en thursday
tr Perşembe
en Friday
en friday
tr Cuma
en Saturday
en saturday
tr Cumartesi
en Sunday
en sunday
tr Pazar
en Special Days
en Children’s Day
en day
tr 23 Nisan Çocuk Bayramı
en Republic Day
en republic
tr 29 Ekim Cumhuriyet Bayramı
en Victory Day
en victory
tr 30 Ağustos Zafer Bayramı
en Youth Day
en youth
tr 19 Mayıs Gençlik ve Spor Bayramı
en In Our Class
en Computer
en computer
tr Bilgisayar
en Tablet
en tablet
tr Tablet
en Clock
en clock
tr Saat
en Chair
tr Sandalye
en Numbers 11–15
en Eleven
en eleven
tr On bir
en Twelve
en twelve
tr On iki
en Thirteen
en thirteen
tr On üç
en Fourteen
en fourteen
tr On dört
en Fifteen
en fifteen
tr On beş
en Numbers 16–20
en Sixteen
en sixteen
tr On altı
en Seventeen
en seventeen
tr On yedi
en Eighteen
en eighteen
tr On sekiz
en Nineteen
en nineteen
tr On dokuz
en Twenty
en twenty
tr Yirmi
en Weather
en It is hot.
en hot
tr Hava sıcak.
en It is cold.
en cold
tr Hava soğuk.
en It is raining.
en raining
tr Yağmur yağıyor.
en It is snowing.
en snowing
tr Kar yağıyor.
en My Birthday
en I am seven.
tr Yedi yaşındayım.
en I am eight.
tr Sekiz yaşındayım.
en A Gift
en gift
tr Bir hediye
en Happy birthday!
en birthday
tr İyi ki doğdun!
en Family Portrait
en Dad is tall.
tr Babam uzun boylu.
en My Blond Sister
en blond
tr Sarı saçlı kız kardeşim
en My Baby Brother
tr Bebek erkek kardeşim
en My Beautiful Mom
tr Güzel annem
en Homes, Houses & Neighbourhoods
tr Balık fanusun içinde.
en Vegetables
en Carrots
en carrots
tr Havuçlar
en Potatoes
en potatoes
tr Patatesler
en Broccoli
en broccoli
tr Brokoli
en Garlic
en garlic
tr Sarımsak
en Cucumbers
en cucumbers
tr Salatalıklar
en At the Table
en Bread
en bread
tr Ekmek
en Chicken
en chicken
tr Tavuk eti
en Fish
tr Balık
en Eggs
en eggs
tr Yumurtalar
en Meat
en meat
tr Et
en Meal Time
en Breakfast
en breakfast
tr Kahvaltı
en Lunch
en lunch
tr Öğle yemeği
en Dinner
en dinner
tr Akşam yemeği
en I like milk.
tr Sütü severim.
en Extra Practice
```
