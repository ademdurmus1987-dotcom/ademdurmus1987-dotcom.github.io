# Kaynaklar ve lisanslar
- Karakterler (js/rig.js), simgeler, efekt sesleri (tools/make-sfx.py): bu proje için sıfırdan üretildi.
- Kelime resimleri (art/): önceki PandaLingo sürümünden. train, beak, tall ve short bu resimlerden türetildi (tools/make-art.py).
- Konuşmalar: Google Cloud Text-to-Speech (Chirp 3 HD) ile üretildi, tools/make-voices.js ile paketlendi.
- Yazı tipleri: Fredoka ve Nunito, SIL Open Font License 1.1 (https://openfontlicense.org). `panda-tr-*.woff2`, Fredoka'da olmayan ş ğ İ harfleri için ondan türetildi (tools/make-tr-glyphs.py), aynı lisansla.
- Konuşma tanıma (ears/): `vosk.js` = vosk-browser 0.0.8 (Apache License 2.0, https://github.com/ccoreilly/vosk-browser); `model.tar.gz` = vosk-model-small-en-us-0.15 (Apache License 2.0, https://alphacephei.com/vosk/models), dil ağı yalnızca bu uygulamanın sözcüklerine küçültüldü (tools/make-ears.py). Lisans metni: https://www.apache.org/licenses/LICENSE-2.0
