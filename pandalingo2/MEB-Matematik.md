# PandaLingo · İkinci sınıf matematik ve MEB programı

27 Aralık 2026 · v24 · 6 dünya, 25 öğrenme çıktısı, 25 ders. Her derste 10 puanlı soru ve en çok 2 rehberli ekran var (toplam 295 ekran). Sorular her oynayışta yeni sayılarla gelir.

**v26 denemesi:** ekranda artık soru bankası var. Çıktıların hangi teste düştüğü `math/bank.js` içindeki `KAZANIM` tablosundadır; sayı sınırları aynıdır ve `tools/test/banka.cjs` denetler. Aşağıdaki tablo eski 25 dersi anlatır.

Bu eşleştirme uygulamadaki etkinlikleri gösterir. MEB onayı değildir ve çocuğun öğrendiğini kanıtlamaz.

## Kaynaklar

[Öğretim programı, basılı sayfa 10](https://tymm.meb.gov.tr/upload/program/2024programmat1234Onayli.pdf#page=10) ve [2026–2027 taslak çerçeve planları](https://tymm.meb.gov.tr/taslak-cerceve-planlari/temel-egitim). Veli paneli taslak haftaları kullanır; okulun takvimi değişebilir. Kod bağlantıları ilgili temaya gider.

Program sınıfta Kamp Atölyesi için 25, Bambu Ormanı 41, Piknik Vadisi 55, Panda Pazarı 30, Göl Yolu 11, Araştırma İstasyonu 10 ders saati ayırır. Uygulamadaki soru sayısı bu ağırlıkları yansıtmaz; her çıktıya bir ders düşer.

## Hangi derste ne var?

Tablo `math/plan.js` ve `math/plan2.js` içindeki soru türlerinden çıkarıldı. Sınırları `tools/test/matematik.cjs` her değişiklikte denetler.

| Çıktı | Ders · hafta | Puanlı sorular | Evde ya da sınıfta kalan |
|---|---|---|---|
| [MAT.2.3.1](https://tymm.meb.gov.tr/ilkokul-matematik-dersi/unite/165) | Kamp Çantası · 1. hafta | Geometrik cisimler: gruplama, nesneden-modele, modelden-nesneye, cisim adı, cisim özelliği | Evde cisimleri adlandırma |
| [MAT.2.3.2](https://tymm.meb.gov.tr/ilkokul-matematik-dersi/unite/165) | Kamp Evim · 2. hafta | Cisimlerle yapı: parçalama, yapı, yapıdaki parçalar, inşa | Kutularla yapı kurma |
| [MAT.2.3.3](https://tymm.meb.gov.tr/ilkokul-matematik-dersi/unite/165) | Şekil Atölyesi · 3. hafta | Geometrik şekiller: köşe sayma, özellik, kenar sayma, desen, şekil adı, şekil özelliği, çizim | Kâğıtta şekil üretme |
| [MAT.2.3.4](https://tymm.meb.gov.tr/ilkokul-matematik-dersi/unite/165) | Dönen Şekiller · 4. hafta | Değişmeyen özellikler: şekil, değişmeyen özellik, cisim | Neden aynı kaldığını anlatma |
| [MAT.2.3.5](https://tymm.meb.gov.tr/ilkokul-matematik-dersi/unite/165) | Kaç Bardak? · 5. hafta | Sıvı ölçme: tahmin, sıvı ölçme, bardak büyüklüğü, sıvı karşılaştırma, tahmini karşılaştırma, sıvı problemi | Taşırmadan gerçek sıvı ölçme |
| [MAT.2.1.1](https://tymm.meb.gov.tr/ilkokul-matematik-dersi/unite/116) | Sayı Avı · 6–7. hafta | 100’e kadar sayılar: nesne, okuma, onluk ve birlik, okunuşu, sayıyı yazma, sayı sırası, günlük hayat problemi. **Sınır:** 100’e kadar | Sesli okuma ve elle yazma |
| [MAT.2.1.2](https://tymm.meb.gov.tr/ilkokul-matematik-dersi/unite/116) | Onluk Bağları · 7–8. hafta | Onluk ve birlik: bağ, rakam, sayıyı ayırma, değer, onluk ve birlik, basamak değeri, basamak tablosu, onluk bozma, günlük hayat problemi | Gerçek çubuklarla bozma |
| [MAT.2.1.3](https://tymm.meb.gov.tr/ilkokul-matematik-dersi/unite/116) | Sayı Yolu · 9–10. hafta | Sıralama ve yuvarlama: sıra, sayı doğrusu, sayı sırası, en yakın onluk, sayı karşılaştırma, yuvarlama, onluğa uzaklık | Yuvarlama gerekçesi |
| [MAT.2.1.4](https://tymm.meb.gov.tr/ilkokul-matematik-dersi/unite/116) | Ritmik Adımlar · 10–11. hafta | Ritmik sayma: ikişer ileri sayma, onar ileri sayma, beşer ileri sayma, ikişer geri sayma, üçer ileri sayma, onar geri sayma, üçer geri sayma, dörder ileri sayma, beşer geri sayma, dörder geri sayma. **Sınır:** İkişer 20, üçer 30, dörder 40, beşer ve onar 100 içinde; ileri ve geri | İleri ve geri sözlü sayma |
| [MAT.2.1.5](https://tymm.meb.gov.tr/ilkokul-matematik-dersi/unite/116) | Örüntü Ustası · 12–13. hafta | Örüntüler: şekil örüntüsü, artan örüntü, azalan örüntü, kural bulma, tabloda örüntü, kural uygulama, eksik sayı, sayı doğrusunda örüntü, aynı kural | Kendi örüntüsünü kurma |
| [MAT.2.1.6](https://tymm.meb.gov.tr/ilkokul-matematik-dersi/unite/116) | Tahmin Kutusu · 13–14. hafta | Tahmin etme: tahmin, gruplayıp sayma, tahmini karşılaştırma | Yöntemi sözlü anlatma |
| [MAT.2.2.1](https://tymm.meb.gov.tr/ilkokul-matematik-dersi/unite/164) | Piknik Hazırlığı · 14–16. hafta | Toplama ve çıkarma: toplama, toplama kurma, çıkarma, deste ve düzine, eldeli toplama, iki adımlı problem, onluk bozarak çıkarma, üç sayıyı toplama, öykü. **Sınır:** Sonuç en çok 100 | Kendi problemini anlatma |
| [MAT.2.2.2](https://tymm.meb.gov.tr/ilkokul-matematik-dersi/unite/164) | Akıldan Hesap · 17–18. hafta | Zihinden toplama, çıkarma: onlukları toplama, toplamı tahmin, zihinden toplama, tahmini karşılaştırma, onluğa tamamlama, farkı tahmin, zihinden çıkarma, yer değiştirme, fazlasını ekleyip geri alma, zihinden problem | Zihinden strateji açıklama |
| [MAT.2.2.3](https://tymm.meb.gov.tr/ilkokul-matematik-dersi/unite/164) | Tersine Yolculuk · 19–20. hafta | Ters işlem: ters işlem, işlem ailesi, eksik toplanan, başlangıcı bulma, eksik sayı, sonucu kontrol, kuralı ters çevirme, baştaki sayı | Neden ters olduklarını anlatma |
| [MAT.2.2.4](https://tymm.meb.gov.tr/ilkokul-matematik-dersi/unite/164) | Piknik Sepetleri · 20–21. hafta | Çarpmaya başlangıç: nesne, çarpma anlamı, paylaşım, toplama, çıkararak bölme, sıfırla çarpma, çarpma kurma, sembol | Gerçek nesneleri eşit paylaştırma |
| [MAT.2.2.5](https://tymm.meb.gov.tr/ilkokul-matematik-dersi/unite/164) | Eşit Gruplar · 22–23. hafta | Çarpma ve bölme: çarpma, çarpma anlamı, paylaştırma, çarpma kurma, çarpma tablosu, tekrarlı toplama, sayı doğrusunda çarpma, gruplama, çarpma ve bölme, çarpma problemi. **Sınır:** 10 × 5’e kadar çarpma, 20’ye kadar kalansız bölme | Zihinden yöntem açıklama |
| [MAT.2.2.6](https://tymm.meb.gov.tr/ilkokul-matematik-dersi/unite/164) | Denge Terazisi · 24–26. hafta | Eşitlik: eşitlik, iki işlem, eşitlik kurma, iki taraflı eşitlik | Eşitliğin iki yönünü anlatma |
| [MAT.2.1.7](https://tymm.meb.gov.tr/ilkokul-matematik-dersi/unite/125) | Bütün ve Parçalar · 26–27. hafta | Yarım ve çeyrek: eşlik, pizza, yarım ve çeyrek adları, çeyrek ve bütün, çikolata, bütünden ayırma | Gerçek kâğıdı katlama |
| [MAT.2.1.8](https://tymm.meb.gov.tr/ilkokul-matematik-dersi/unite/125) | Kumbara · 27–28. hafta | Paralarımız: banknot, para toplama, kuruş, eşit para, lira, sıra, para karşılaştırma, eksik para, bütçe. **Sınır:** Kuruş, 200 TL’ye kadar banknot | Günlük alışveriş canlandırması |
| [MAT.2.1.9](https://tymm.meb.gov.tr/ilkokul-matematik-dersi/unite/125) | Saat ve Takvim · 28–29. hafta | Zaman ölçme: saat, okuma, saat okuma, zaman birimleri, süre, takvim, gün ve saat, yıl | Günlük zaman planı |
| [MAT.2.1.10](https://tymm.meb.gov.tr/ilkokul-matematik-dersi/unite/125) | Ölçü Aletleri · 30. hafta | Ölçme birimleri: ölçüm, birim sayma, ölçme aracı, kütle, birim ve sayı ilişkisi, birim seçme, ortak birim, ölçümü karşılaştırma | Gerçek ölçüm araçlarını kullanma |
| [MAT.2.1.11](https://tymm.meb.gov.tr/ilkokul-matematik-dersi/unite/125) | Tahmin ve Ölçüm · 31–32. hafta | Uzunluk ve tartma: tahmin, uzunluk ölçme, tahmini karşılaştırma, birim seçme, kütle ölçme, birimi tanıma, cetvel okuma | Cetvel ve terazi kullanma |
| [MAT.2.3.6](https://tymm.meb.gov.tr/ilkokul-matematik-dersi/unite/166) | Rota Bulmaca · 32–33. hafta | Yön ve yol: yön, adım sayma, uğrak, yol tarifi | Evde iki rotayı tarif etme |
| [MAT.2.3.7](https://tymm.meb.gov.tr/ilkokul-matematik-dersi/unite/166) | Ayna Oyunu · 33–34. hafta | Simetri: katlama, yansıma, simetri | Kâğıt katlama ve gerekçe |
| [MAT.2.4.1](https://tymm.meb.gov.tr/ilkokul-matematik-dersi/unite/240) | Meyve Araştırması · 35–36. hafta | Veri ve grafik: çetele tutma, çetele okuma, sıklık tablosu, grafik okuma, şekil grafiği, veri karşılaştırma, veri toplama, karar verme | Ailede gerçek araştırma yürütme |

## Dersin kuralları

- **Dil:** Soru en çok 10 kelime ve 2 cümle. Örüntü, ritmik sayma ve işlem derslerinde yönerge en çok 4 kelime; problem cümlesi ayrı kutuda.
- **Tek iş:** Tahmin et, çöz ve karşılaştır ayrı ekranlardır. Tahmin “?” ile başlar, hazır sayı yoktur. Gerçek sayıdan en çok %40 uzak tahmin kabul edilir (en az 2).
- **Cevap yolu:** Her derste en az üç: seçme, yazma, kart yerleştirme, sayı doğrusuna dokunma, sırayla sayma ya da şekille yapma.
- **Yanlış:** İlk yanlışta ipucu ve resim, ikinci yanlışta doğru cevap ile nedeni birlikte gelir.
- **Düzeltme turu:** İlk denemede yanlış ya da ipuçlu biten her soru dersin sonunda başka sayılarla ve başka cevapla geri gelir. Hepsi düzelmeden ders bitmez. Aynı soru üçüncü kez gelirse yardım baştan açıktır; çocuk takılıp kalmaz.
- **Geçme:** 10 sorunun 6’sı ilk denemede yardımsız doğru olmalıdır. Altında kalan ders yeni sorularla baştan başlar. Her soruyu %80 olasılıkla bilen çocuk %96,7 olasılıkla geçer; rastgele dokunan en çok %1,43 (hesap, gerçek çocuk ölçümü değildir).
- **Kendi başına öğrendi:** 10’da en az 8, en az iki gösterim, bir yeni durum sorusu ve bunun başka bir günde tekrarı gerekir. Tekrar 1, 3 ve 7 gün sonra önerilir.
- Can, enerji, reklam ve satın alma yoktur. İlk bitiş 15 bambu verir, tekrar vermez.

## Uygulamanın yapamadığı

Sesli akıl yürütmeyi, elle rakam yazmayı, gerçek cetvel ve teraziyle ölçmeyi, serbest problem kurmayı ve sınıftaki performansı ölçmez. Ekrandaki birimler karşılaştırma örneğidir, fiziksel cetvel değildir. Matematik sorularının sesli okunuşu yoktur; Panda yalnızca kısa övgü ve bitiş sözlerini söyler.
