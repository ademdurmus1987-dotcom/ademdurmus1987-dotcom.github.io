# PandaLingo · Matematik denemesi

27 Aralık 2026 · v19 tabanlı ayrı geliştirme dalı · Android 20.1-deneme · Web v20-m1

Bu sürüm matematiği denemek içindir. İngilizce kopyası 89ff802 anındaki haliyle bırakıldı. Canlı v21 ve üzerinde çalışılan v22 birleştirilmedi. Bu kopyayı canlı sitenin üstüne kurmayın. Deneme ortamını canlı alan adından ayrı tutun.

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

Aynı bilgisayarda [deneme adresini](http://127.0.0.1:8765/pandalingo2/) açın. HTML dosyasına çift tıklamak, çevrimdışı çalışma ve medya istekleri için yeterli olmaz. Web sürümünde ilk indirmeyi bağlantı varken tamamlayın. Her yeni paketi boş bir test profilinde deneyin. Bu dalın hizmet çalışanı aynı v20-m1 önbellek adını korur.

## Android

PandaLingo-20.1-Deneme.apk Android 8 ve üzeri için derlenmiştir. Güncel Android System WebView gerekir. Uygulama kimliği tr.pandalingo.ikiders.deneme ve imza denemeye özeldir. Yüklü mağaza uygulamasını ya da tarayıcı kaydını kendiliğinden güncellemez. Ağ izni yoktur. Uygulamanın yerel sesleri ve modelleri pakete dahildir. Mikrofon izni yalnızca konuşma özelliği içindir.

Kaynak koddan yeniden derleme için Linux, Java, zip, Android platform 35 ve Build Tools 35 kullanılır. Android klasöründeki betiğe SDK, BT, PLATFORM, OUT, KEYSTORE ve PASS ortam değişkenlerini verin. BT dizini aapt2 ve apksigner içerir. PLATFORM android.jar yoludur. KEYSTORE mevcut bir deneme anahtarına veya yeni oluşturulacak dosyaya işaret eder. Parolayı kendi ortamınızda saklayın. Java derleyicisi yoksa betik SDK altında ecj.jar arar. Ardından `bash android/build.sh` çalıştırın. İmza anahtarı pakete dahil edilmez.

## iPad

Web arşivindeki pandalingo2 klasörünün özel bir HTTPS test sunucusundan açılması gerekir. Bu teslimde bir site yayımlanmadı. Safari’de test adresini açıp Paylaş menüsünden Ana Ekrana Ekle’yi seçin. İlk açılışı ana ekran simgesinden yapın. Veli panelinde Ayarlar bölümünden çevrimdışı paketi hazırlayıp hazır bilgisini bekleyin. Sonra uçak modunda yeniden açın. Arşiv doğrudan iPad'e kurulan bir IPA değildir. Linux ortamında Xcode projesi veya imzalı iOS paketi üretilmedi.

## Testler ve sınırlar

Sunucu çalışırken ikinci terminalde pandalingo2 dizinine geçin. İlk test yalnızca Node.js gerektirir. İki tarayıcı testi Playwright ve Chromium kurulu ortamda çalışır. Farklı Chromium yolu için CHROMIUM, ekran görüntüsü dizini için OUT değişkeni verilebilir.

```sh
node tools/test/matematik.cjs
node tools/test/matematik-ekran.cjs
node tools/test/matematik-oyun.cjs
```

| Kontrol | Sonuç |
|---|---|
| Node.js ile 100 başlangıç değeri | 184 temel adım için toplam 18.400 doğru örnek ve boş cevap denetimi geçti. Bunlar benzersiz soru sayısı değildir. |
| Sınırlar | 0 + 2, □ + 2 = 2, 47 + 53, 32 − 8, 20 ÷ 5 kabul edildi. 63 + 48, 8 × 8, 17 ÷ 3 ve 24 ÷ 4 havuz dışında kaldı. Farklı geçerli yollar ve para dizileri de kabul edildi. |
| Chromium 158 yerleşim | 1180×820, 1024×768, 820×1180, 844×390, 390×844 ve 360×800. Her boyutta 184 ilk adım görünümündeki 1.602 görünür düğmede 48×48 altında hedef veya ekran dışına taşma bulunmadı. Test bütün animasyon anlarını içermez. |
| Chromium 158 çevrimdışı oyun | Paket indirilip ağ kapatıldı. Kamp Çantası ve Piknik Sepetleri baştan sona oynandı. Yeniden açma, düzeltme, 30 bambu, 36 hafta, yedek alma ve geri yükleme geçti. Açılış ve matematik mikrofon istemedi. |
| Ek tarayıcı denemesi | Altı hızlı kontrol dokunuşunda bir yanıt kaydedildi. Benzer görev, erteleme, ipucuyla dönüş, yön değişimi ve eksik kaydın reddi geçti. |
| Önceki geçiş denemesi | 89ff802 ve önceki aşamada örnek v19 profiliyle kaldığı yere dönme ve ödül korunması Chromium’da kontrol edildi. Son matematik değişikliklerinden sonra İngilizce testleri yeniden çalıştırılmadı. |
| Android | APK imzası v2 ve v3 doğrulandı. İçindeki 95 uygulama dosyası kaynağın karşılıklarıyla bire bir aynı. Fiziksel cihaza kurulmadı. |
| Video | 42,56 saniye, 1024×768, H.264 ve AAC. Gerçek tarayıcı kaydı matematik akışını gösteriyor. |

Yönergelerin tamamına özel panda kayıtları eksik. Dinleme düğmesi bazı durumlarda genel destek sözünü oynatır. Bazı sayılar ve efektler yerel paketlerden gelir. Ses-Eksikleri.tsv dosyası 100 başlangıç değerinden çıkarılmış 1.051 farklı örnek metni listeler. Dinamik cümlelerin bütün olasılıklarını kapsamaz ve üretim maliyeti hesabı değildir. Yeni müzik eklenmedi. Ses hizmeti kullanılmadı.

Diğer 23 etkinliğin tüm yolları elle bitirilmedi. Kalıcılık için farklı günlerde çocukla uygulama, gerçek Android WebView, Safari, iPad ana ekranı, donanım titreşimi, kilit açma, ses niteliği ve 60 kare/sn performansı doğrulanmadı. Sınıf içi başarı veya resmî uygunluk iddiası yoktur.
