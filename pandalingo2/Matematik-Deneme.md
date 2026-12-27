# PandaLingo · Matematik bölümünü deneme ve sınama

27 Aralık 2026 · v24 · v22’nin üstüne kuruldu, Adem’in onayıyla 27 Aralık 2026’da canlı siteye kondu. İngilizcesi v22 ile aynıdır; ChatGPT’nin ayrı test ettiği İngilizce v23 (`codex/pandalingo2-ingilizce-v23`) içinde değildir. İkisi birleşirken `gizlilik.html`, `index.html`, `js/store.js` ve `sw.js` elle birleştirilecek.

## Nereden başlanır?

1. **Matematik → Kamp Çantası.** Bir soruyu bilerek iki kez yanlış yapın: önce ipucu, sonra doğru cevap ile nedeni gelir. Dersin sonunda o soru yeni sayılarla geri döner.
2. **3. dünya → Eşit Gruplar.** Her çarpma ve bölmede sayılabilir resim vardır.
3. **2. dünya → Ritmik Adımlar.** İleri ve geri sayma.
4. Dersi yarıda kapatıp yeniden açın; aynı sorudan devam eder.

## Dosyalar

| Dosya | İş |
|---|---|
| `math/plan.js`, `math/plan2.js` | 25 dersin soruları (`MathPlan(kod, tur)`) |
| `math/quick.js`, `quick.css` | Seçme, yazma, kart, sayı doğrusu ve sırayla sayma ekranları; çizimler |
| `math/school.js` | Dersin gidişi, puan, düzeltme turu, kayıt |
| `math/worlds.js`, `subjects.js` | Harita ve ders seçimi |
| `math/camp.js, picnic.js, geo.js, numbers.js, ops.js` | Eski el etkinlikleri; dersler bunlardan uygun olanları kullanır |

## Testler

`pandalingo2` klasöründe, üst dizinden `python3 -m http.server 8765` açıkken:

```sh
node tools/test/matematik.cjs            # içerik, sınırlar, geçme oranı (tarayıcısız)
node tools/test/matematik-dokun.cjs 0    # 25 ders, internetsiz, yalnızca dokunarak (0 = tur; "0 1/4" = parça)
YANLIS=1 node tools/test/matematik-dokun.cjs 1   # üç soruyu yanlış yapan çocuk
node tools/test/matematik-tara.cjs 4-17   # her turun her sorusu dokunarak cevaplanabiliyor mu
node tools/test/matematik-akis.cjs       # geçme, yarıda bırakma, yardım, ses, harita
node tools/test/matematik-yerlesim.cjs 320x568   # taşma, küçük düğme, küçük yazı (TUR=, KOYU=1)
```

İngilizce testleri uygulamayı doğrudan İngilizce yoluyla açar: `node -r ./tools/test/ingilizce-ac.cjs tools/test/kayit.cjs`.

## Android deneme paketi

`android/build.sh` Ubuntu paketleriyle derler: `aapt aapt2 apksigner zipalign dalvik-exchange libandroid-23-java` ve bir JDK. `OUT`, `KEYSTORE`, `PASS` ve `PLATFORM` (android.jar, SDK 35) ortam değişkenleri gerekir. İmza anahtarı ve parola depoya konmaz. Paket adı `tr.pandalingo.ikiders.deneme25c`: eski denemelerin yanına ayrı uygulama olarak kurulur ve onların kaydını görmez. Anahtar saklanmadığı için sonraki paket üstüne kurulamaz; önce veli panelinden yedek alınmalıdır. Ağ izni yoktur.

## Denenmeyen

Gerçek Android telefon, iPad, Safari ve gerçek çocuk. Yerleşim ve akış yalnızca Chromium’da denendi.
