# PandaLingo · Matematik denemesi

27 Aralık 2026 · v19 tabanlı ayrı geliştirme dalı · Web v20-m2

Bu sürüm matematiği denemek içindir. İngilizce kopyası 89ff802 anındaki haliyle bırakıldı. v21 ve v22 ile birleştirme yapılmadı. Bu kopyayı canlı sitenin üstüne kurmayın. Deneme ortamını canlı alan adından ayrı tutun.

## Nereden başlanır?

1. Matematik kartına ve Kamp Çantası durağına dokunun. Yanlış bir nesne seçin. İpucunu aldıktan sonra uygulamayı kapatıp yeniden açın. Aynı duraktan devam edebilirsiniz.
2. Piknik için 3. dünyayı ve Piknik Sepetleri durağını seçin. İlk soruda 15 yazınca sayılmayan sepeti bulun. 9 yanıtında grup ve grup başına miktar ayrı gösterilir. Aynı örneği yardımla düzeltmekle yeni soruyu bağımsız çözmek ayrı kaydedilir.
3. Veli paneline haritadaki ayarlardan ulaşılır. Yetişkin sorusunu yanıtlayın. Matematik sekmesinde haftayı seçin. Ayarlar sekmesinde yedek alabilir ve web sürümünün çevrimdışı paketini hazırlayabilirsiniz.

## Değişiklikler

- Altı dünya ve 25 etkinlik eklendi. Sayılar, işlemler, şekiller, ölçme, yol, simetri ve veriler için etkileşimli modeller hazırlandı. Ders sırasıyla adım kimlikleri MEB-Matematik.md içinde bulunur.
- Harita, matematik kartı, devam eden çalışma ve tekrar önerileri aynı ders seçimini kullanır. İlk tamamlamada 15 bambu verilir. Matematik günlük yeni ders sınırına dahildir.
- Değerlendirme ilk denemeyi, düzeltmeyi, yardımı ve ertelemeyi ayırır. Matematik yedeğinde cevabı eksik bir bitiş kaydı reddedilir. Kamp ve piknik bitişleri son uygulama örneğini gösterir.
- Son düzenlemeler yalnızca matematik modülü, kendi testleri ve belgelerindedir. Yeni bir İngilizce sürümü, yayın ya da canlı veri taşıması yapılmadı.

## Yerelde çalıştırma

Kaynak arşivini açın. İçinde pandalingo2 klasörü olan üst dizinden çalıştırın.

```sh
python -m http.server 8765 --bind 127.0.0.1
```

Aynı bilgisayarda [deneme adresini](http://127.0.0.1:8765/pandalingo2/) açın. HTML dosyasına çift tıklamak, çevrimdışı çalışma ve medya istekleri için yeterli olmaz. Web sürümünde ilk indirmeyi bağlantı varken tamamlayın. Her yeni paketi boş bir test profilinde deneyin. Bu dalın yeni önbelleği `pandalingo2-v20-m2` adını kullanır.

## Android

Bu düzeltmeler için APK üretilmedi. Önceki PandaLingo-20.1-Deneme.apk Android 8 ve üzeri için derlenmiştir. Güncel Android System WebView gerekir. Uygulama kimliği tr.pandalingo.ikiders.deneme ve imza denemeye özeldir. Yüklü mağaza uygulamasını ya da tarayıcı kaydını kendiliğinden güncellemez. Ağ izni yoktur. Uygulamanın yerel sesleri ve modelleri pakete dahildir. Mikrofon izni yalnızca konuşma özelliği içindir.

Kaynak koddan yeniden derleme için Linux, Java, zip, Android platform 35 ve Build Tools 35 kullanılır. Android klasöründeki betiğe SDK, BT, PLATFORM, OUT, KEYSTORE ve PASS ortam değişkenlerini verin. BT dizini aapt2 ve apksigner içerir. PLATFORM android.jar yoludur. KEYSTORE mevcut bir deneme anahtarına veya yeni oluşturulacak dosyaya işaret eder. Parolayı kendi ortamınızda saklayın. Java derleyicisi yoksa betik SDK altında ecj.jar arar. Ardından `bash android/build.sh` çalıştırın. İmza anahtarı pakete dahil edilmez.

## iPad

Web arşivindeki pandalingo2 klasörünün özel bir HTTPS test sunucusundan açılması gerekir. Bu teslimde bir site yayımlanmadı. Safari’de test adresini açıp Paylaş menüsünden Ana Ekrana Ekle’yi seçin. İlk açılışı ana ekran simgesinden yapın. Veli panelinde Ayarlar bölümünden çevrimdışı paketi hazırlayıp hazır bilgisini bekleyin. Sonra uçak modunda yeniden açın. Arşiv doğrudan iPad'e kurulan bir IPA değildir. Linux ortamında Xcode projesi veya imzalı iOS paketi üretilmedi.

## Testler ve sınırlar

Sunucu çalışırken ikinci terminalde pandalingo2 dizinine geçin. İlk test yalnızca Node.js gerektirir. Altı tarayıcı testi Playwright ve Chromium kurulu ortamda çalışır. Farklı Chromium yolu için CHROMIUM, ekran görüntüsü dizini için OUT değişkeni verilebilir.

```sh
node tools/test/matematik.cjs
node tools/test/matematik-ekran.cjs
node tools/test/matematik-oyun.cjs
node tools/test/matematik-inceleme.cjs
node tools/test/matematik-rastgele.cjs
node tools/test/matematik-yerlesim.cjs
node tools/test/matematik-dokun.cjs
```

| Kontrol | Sonuç |
|---|---|
| Node.js ile 100 başlangıç değeri | 184 temel adım için toplam 18.400 doğru örnek ve boş cevap denetimi geçti. Bunlar benzersiz soru sayısı değildir. |
| Sınırlar | 0 + 2, □ + 2 = 2, 47 + 53, 32 − 8, 20 ÷ 5 kabul edildi. 63 + 48, 8 × 8, 17 ÷ 3 ve 24 ÷ 4 havuz dışında kaldı. Farklı geçerli yollar ve para dizileri de kabul edildi. |
| Chromium 158 yerleşim | 1180×820, 1024×768, 820×1180, 844×390, 390×844 ve 360×800. İlk görünümlerde boyut başına 1.638 düğme. Genişletilmiş taramada boyut başına 552 görünüm ve 4.788 düğme. Taşma, örtüşen hedef, 48×48 altı düğme yok. |
| Çevrimdışı akış | Playwright dokunma olaylarıyla 25 ders, 184 adım, 258 yanıt, 375 bambu. İlk yanlış ve iki örneğin arası dahil iki kez çevrimdışı açılış. Eski oyun testi ayrıca yedek, 36 hafta, iki bitiş ve mikrofon kullanımını denetler. |
| Bitiş | 0/5 ve 2/5 yeni onay veya bambu getirmedi. 3/5 ilk bitişte 15 bambu getirdi. Başarısız tekrar eski bitişi korudu. Değişen eski bir sorunun tamamlanmış yanıtı saklandı. |
| Geçiş | Ders kodları ve adım kimlikleri aynı. Eski oturumda tamamlanan adımlar tutulur. Yarım kalan soru yeni modelle aynı adımdan açılır. Eski seçimin yeni şıklarla karışmaması için yarım seçim yeniden istenebilir. |

### 385026f ile aynı yöntemle karşılaştırma

`matematik-inceleme.cjs` ve `matematik-rastgele.cjs` eski sürümde 1, yeni sürümde 0 ile çıktı. İlk üç test ise iki sürümde de geçti. Karşılaştırma için aynı testlere `URL` ile istenen yerel sürümü verin.

| Kontrol | 385026f | v20-m2 |
|---|---:|---:|
| Terazide erken ipucu | 6/6 | 0/6 |
| Aynada doğru yerleri gösteren katlama | 3/3 | 0/3 |
| Yardım olarak kaydedilen katlama | 0/5 | 5/5 |
| Küpün ön yüzü ve kilim dikdörtgeninin oranı | 62×74 ve 1,13 | 62×62 ve 1,93 |
| Çarpma ve bölme kapsamı | 7/30 ve 10/25 | 30/30 ve 25/25 |
| Seçmeden ölçme veya çözme | 16 | 0 |
| Uzunluk ve kütlede karşılaştırma örneği | 0/4 | 4/4 |
| 8 turda değişmeyen / 4 içeriğin altında kalan puanlı adım | 65 / 84 | 0 / 0 |
| Beşli grup gereken anket | 0/8 | 8/8 |
| Kelebek dışında iki hâli olan şekil | 0 | 4 |
| Banknot tanıma ve sıralama | 0/5 | 5/5 |
| Veli panelinde yabancı etiket | 3 | 0 |
| Rastgele pekiştirme başarısı, Kamp Evim | %12,063 | %0,031 |
| Rastgele pekiştirme başarısı, Şekil Atölyesi | %10,844 | %0 |
| En yüksek rastgele ders bitişi | Koşulsuz | %1,625 |

İnceleme notu 67 sabit adım bildirmişti. Bu sayım ilk görünümün şekillerini ve sayılarını, yönergeyi, modeli ve yanıtı karşılaştırır. Renk ve seçenek dizilişi hesaba katılmaz. Örneğin boş tabakların sayısı değiştiğinde çarpma modeli değişir. Eski anda 65 sabit adım ölçüldü. Kumbara’da kalem ve defter çelişkisi giderildi. Pizzada kaç eş parçaya kesildiği sorulur.

Rastgele test, ders başına 8 başlangıç × 400 turda gerçek seçenekleri ve cevap denetimini kullanır. Sayı, yol ve benzeri açık girişler için olası ilk yanıtları örnekler. Çocuğun yanlışları sonunda düzelttiğini varsayar. İlk rapordaki 400 denemenin seçim dağılımı verilmedi. Sonuçlar aynı testle yeniden ölçüldü. 80.000 benzetim fiziksel dokunuş veya öğrenme kanıtı değildir. Bitiş ve daha sıkı pekiştirme ölçütü ayrı raporlanır.

### Ses ve doğrulanmayanlar

184 adımın özel soru kaydı yok. Soru işareti mevcut soruyu yazıyla açar. İlk örneklerde 165 benzersiz yönerge ve 5.421 harf var. Çeşitler dahil 423 yönerge, 15.282 harf, boşluk ve rakamlar dahil 19.739 karakter var. Soru, ipucu, gösterim ve başarı metinleri birlikte 1.364 benzersiz metin ve 44.791 harf. Bunlar metin alanlarının sayımıdır. Serbest yanıtlarla oluşan geri bildirimler dahil değildir. Harfler Unicode harf sınıfıyla sayıldı. Yeni ses veya ücretli hizmet kullanılmadı.

Gerçek Android WebView, iPad, Safari, çocukla deneme, bütün olası hareket ve hata dizileri, donanım titreşimi ve ses kalitesi denenmedi. İngilizce değiştirilmedi ve İngilizce testleri çalıştırılmadı. Mağaza paketi, birleştirme ve yayın yapılmadı.
