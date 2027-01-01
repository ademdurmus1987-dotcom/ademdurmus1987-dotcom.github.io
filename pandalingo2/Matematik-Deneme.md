# PandaLingo · Matematik bölümünü deneme ve sınama

1 Ocak 2027 · v26, 2026-12-31’de canlıya kondu; v27 yalnızca yeni uygulama simgesidir. Adem hikâyeli haritayı beğenmedi; matematik soru bankasına dönüştü. İngilizcesi v25 ile aynıdır.

## Ne değişti?

- Ana sayfada 15 konu var: toplama, çıkarma, çarpma, bölme, sayı doğrusu, problem çözme, dört işlem, sayılar, ritmik sayma, kesirler, saat, para, ölçme, şekiller, grafik. Hepsi baştan açıktır.
- Her konuda seviye seviye testler (toplam 58), sonunda sandık ve konu tekrarı. Her test 10 sorudur ve her açılışta yeni sayılarla gelir.
- Tek cevap hakkı var. Yanlış soru testin sonunda başka sayılarla döner, en çok üç kez. Süre ve can yoktur.
- “Yanlışlarım” yanlış yapılan soruları toplar, ipuçsuz doğru bilince çıkarır. “Karışık test” çalışılan testlerden sorar.
- Veli panelinde konu konu ilk denemede doğru yüzdesi, zayıf konu için evde önerisi, okul haftasına uyan testler.
- Soru dili (26B): önce durum, altında eksiksiz soru cümlesi. Sayılar öyküye uygun aralıktan gelir. Yan yana sayılar ayrı kutuda durur. `banka.cjs` ve `banka-yerlesim.cjs` bunları denetler.
- Eski kayıtlar ve bambular durur.

## Nereden başlanır?

1. **Toplama → 1.** Bir soruyu bilerek yanlış yapın; doğrusu ve nedeni gelir, soru sonda geri döner.
2. **Sayı doğrusu.** Topu parmakla sürükleyin.
3. **Problem çözme → 2.** Taşlarla işlemi kurun.
4. Testi yarıda kapatıp yeniden açın; “Kaldığın yerden devam et” çıkar.

## Dosyalar

| Dosya | İş |
|---|---|
| `math/bank.js` | Konular, seviyeler, soru üretimi. Her soru kısa bir künyeyle (`seviye~biçim~işlem~tohum`) yeniden kurulabilir |
| `math/practice.js`, `practice.css` | Ana sayfa, konu sayfası, test ekranı, kayıt |
| `math/subjects.js` | Ders seçimi ve veli paneli |
| `math/plan.js, plan2.js, quick.js, camp.js, picnic.js, geo.js, numbers.js, ops.js` | Çizimler ve bankanın bir bölümünü aldığı eski sorular |
| `math/school.js, worlds.js` | Eski harita ve ders motoru. Ekrandan açılmaz; yeni bölüm onaylanınca ayıklanacak |

## Testler

`pandalingo2` klasöründe, üst dizinden `python3 -m http.server 8765` açıkken:

```sh
node tools/test/simge.cjs                # uygulama simgesi (çizim: tools/simge/yap.cjs)
node tools/test/banka.cjs                # içerik ve MEB sınırları (tarayıcısız)
node tools/test/banka-dokun.cjs 0 4      # her seviye, internetsiz, yalnızca dokunarak (parça, parça sayısı; HAREKET=1 geçişler açık)
node tools/test/banka-akis.cjs           # yarım test, düzeltme, ödül, bozuk kayıt, iki sayfa, veli paneli
node tools/test/banka-yerlesim.cjs 320 568 1   # taşma, küçük düğme, üst üste binme (en, boy, koyu)
node tools/test/matematik.cjs            # eski soruların içeriği (banka da kullanıyor)
```

Eski motorun testleri (`matematik-akis`, `matematik-dokun`, `matematik-tara`, `matematik-yerlesim`) motor ayıklanana dek çalışır.

İngilizce testleri uygulamayı doğrudan İngilizce yoluyla açar: `node -r ./tools/test/ingilizce-ac.cjs tools/test/kayit.cjs`.

## Android deneme paketi

`android/build.sh` Ubuntu paketleriyle derler: `aapt aapt2 apksigner zipalign dalvik-exchange libandroid-23-java` ve bir JDK. `OUT`, `KEYSTORE`, `PASS` ve `PLATFORM` (android.jar, SDK 35) ortam değişkenleri gerekir. İmza anahtarı ve parola depoya konmaz. Paket adı `tr.pandalingo.ikiders.deneme27a`: eski denemelerin yanına ayrı uygulama olarak kurulur ve onların kaydını görmez. Anahtar saklanmadığı için sonraki paket üstüne kurulamaz; önce veli panelinden yedek alınmalıdır. Ağ izni yoktur.

## Denenmeyen

26B gerçek telefonda, iPad ve Safari’de, gerçek çocukla denenmedi. Yerleşim ve akış yalnızca Chromium’da denendi. Adem 26A’yı kendi Android telefonunda denedi; geri bildirimi 26B’ye işlendi.
