#!/bin/bash
# Deneme APK'sı. İki araç takımıyla da çalışır:
#  1) Android SDK: SDK=… (build tools 35 → $SDK/android-15, platform → $SDK/android-35/android.jar)
#  2) Google'ın sunucusu kapalıysa: apt-get install aapt apksigner zipalign dalvik-exchange libandroid-23-java
#     PLATFORM = Maven Central org.robolectric:android-all:15-robolectric-… (Android 15 çerçevesi)
#     RES = /usr/lib/android-sdk/platforms/android-23/android.jar
# Kod lambda kullanmaz: dalvik-exchange onları çeviremez.
set -euo pipefail
cd "$(dirname "$0")/.."
: "${OUT:?APK çıktı dizini}"
: "${KEYSTORE:?Yerel deneme imzası}"
: "${PASS:?Anahtar parolası}"
BT="${BT:-${SDK:+$SDK/android-15}}"
PLATFORM="${PLATFORM:-${SDK:+$SDK/android-35/android.jar}}"
RES="${RES:-$PLATFORM}" # kaynak tablosu; android-all'ınki eski aapt2 ile okunmaz, o zaman libandroid-23-java paketinin android.jar'ı verilir
test -f "$PLATFORM" || { echo "PLATFORM bulunamadı"; exit 1; }
tool() { if test -n "$BT" && test -x "$BT/$1"; then echo "$BT/$1"; else command -v "$1" || { echo "$1 yok" >&2; exit 1; }; fi; }
AAPT2=$(tool aapt2) ZIPALIGN=$(tool zipalign) SIGNER=$(tool apksigner)
SURUM=$(sed -n "s/^const V *= *'pandalingo2-v\([0-9]*\)'.*/\1/p" sw.js)
grep -q "android:versionName=\"$SURUM-deneme\"" android/AndroidManifest.xml || { echo "AndroidManifest.xml sürümü sw.js ile aynı değil: $SURUM"; exit 1; }
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
mkdir -p "$T"/{classes,res/drawable-nodpi,assets/pandalingo2,dex} "$OUT"
cp icons/icon-192.png "$T/res/drawable-nodpi/panda.png"
cp -R index.html gizlilik.html app.css js icons art fonts ears audio manifest.webmanifest math "$T/assets/pandalingo2/"
javac -nowarn -encoding UTF-8 --release 8 -cp "$PLATFORM" -d "$T/classes" android/MainActivity.java
if test -n "$BT" && test -x "$BT/d8"; then "$BT/d8" --min-api 26 --lib "$PLATFORM" --output "$T/dex" $(find "$T/classes" -name '*.class')
else dalvik-exchange --dex --min-sdk-version=26 --output="$T/dex/classes.dex" "$T/classes"; fi
"$AAPT2" compile --dir "$T/res" -o "$T/res.zip"
"$AAPT2" link -I "$RES" --manifest android/AndroidManifest.xml -A "$T/assets" -R "$T/res.zip" --auto-add-overlay -o "$T/base.apk"
(cd "$T/dex"; zip -q -0 "$T/base.apk" classes.dex)
"$ZIPALIGN" -p 4 "$T/base.apk" "$T/aligned.apk"
if ! test -f "$KEYSTORE"; then
 keytool -genkeypair -alias panda -keyalg RSA -keysize 3072 -validity 3650 -storepass:env PASS -keystore "$KEYSTORE" -dname "CN=PandaLingo Local Test"
fi
apk="$OUT/PandaLingo-$SURUM-Deneme.apk"
"$SIGNER" sign --ks "$KEYSTORE" --ks-pass env:PASS --v4-signing-enabled false --out "$apk" "$T/aligned.apk"
"$SIGNER" verify --verbose "$apk"
"$AAPT2" dump badging "$apk" | head -12 || true
