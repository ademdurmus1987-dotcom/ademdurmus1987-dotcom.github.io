# PandaLab 54

Yetişkin geliştirici denemesidir. Çocuk ekranına bağlanmaz. Sabit altı örnek dışında kullanıcı girdisi, mikrofon, sohbet kaydı veya ağ üzerinden çıkarım yoktur. Modelin serbest yanıtları çocuğa sunulmaz.

## iPad üzerinde ölçüm

1. Xcode ve CMake 3.25+ bulunan Mac üzerinde bu dizinde aşağıdaki komutları çalıştırın. İlk yapılandırma llama.cpp b5046 kaynaklarını indirir.
2. Xcode içinde PandaLab hedefi için kendi takımınızı ve benzersiz paket kimliğinizi seçin. Gerçek iPad üzerinde Release yapılandırmasını kullanın.
3. [Qwen2.5 1.5B Instruct Q4_K_M](https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF/blob/main/qwen2.5-1.5b-instruct-q4_k_m.gguf) dosyasını iPad’imde klasörüne ayrı kaydedin. Uygulama dosyayı yerinde açar ve SHA-256 değerini kontrol eder. Bulut klasörü yerine yerel dosya kullanın.
4. CPU ve Metal için birer ilk çalışma ve üçer tekrar yapın. Xcode konsolunda Metal katmanlarının gerçekten devredildiğini kontrol edin. İnternet kapalıyken tekrar deneyin.

```sh
cmake -S . -B build-ios -G Xcode -DCMAKE_SYSTEM_NAME=iOS -DCMAKE_OSX_SYSROOT=iphoneos -DCMAKE_OSX_ARCHITECTURES=arm64 -DCMAKE_OSX_DEPLOYMENT_TARGET=16.0
open build-ios/PandaLab.xcodeproj
```

## Karar ölçütleri

Her çalışmada iPadOS sürümünü, bellek uyarılarını, doğrulama ve yükleme sürelerini, ilk parça gecikmesini, toplam yanıt süresini ve örneklenen en yüksek bellek kullanımını kaydedin. Dosya özeti kontrolü disk önbelleğini ısıtabilir. 200 ms aralıklı ölçüm kısa bellek sıçramalarını kaçırabilir. Instruments ile doğrulayın. İlk parça zamanına her soru için yeni bağlam kurulumu dahildir. -1 boş yanıttır. Durdurma işlemi devam eden bir model açma veya hesaplama çağrısı döndüğünde etkili olur.

İlk hedef, yükleme sonrası ortanca ilk parça süresinin 2 saniyenin altında kalması ve cihazda bellek uyarısı görülmemesidir. Bu hedef ölçülmüş sonuç değildir. Altı yanıtı Türkçe anlama, olumsuzluk, konum, doğruluk, yaş düzeyi ve güvenlik açısından elle inceleyin. Anahtar sözcük tek başına başarı ölçütü değildir. Uygulamaya bağlantı öncesinde daha geniş güvenlik testleri ve kontrollü yanıt seçimi gerekir.

## Masaüstü kontrolü

```sh
cmake -S . -B build -DCMAKE_BUILD_TYPE=Release
cmake --build build --target PandaLab -j 4
./build/PandaLab /path/to/verified-model.gguf
```

Komut satırı sürümünde yalnızca önceden doğrulanmış yerel model kullanın. Beklenen SHA-256 değeri `6a1a2eb6d15622bf3c96857206351ba97e1af16c30d7a74ee38970e434e9407e`. Dağıtım öncesi [llama.cpp](https://github.com/ggml-org/llama.cpp/tree/b5046) ve [modelin](https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF) lisans bildirimlerini paketleyin.
