#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
: "${SDK:?Android SDK platform-35 ve build tools 35 dizini}"
: "${OUT:?APK çıktı dizini}"
: "${KEYSTORE:?Yerel deneme imzası}"
: "${PASS:?Anahtar parolası}"
BT="${BT:-$SDK/android-15}"
PLATFORM="${PLATFORM:-$SDK/android-35/android.jar}"
T=$(mktemp -d)
mkdir -p "$T"/{classes,res/drawable-nodpi,assets/pandalingo2,dex} "$OUT"
cp icons/icon-192.png "$T/res/drawable-nodpi/panda.png"
cp -R index.html app.css js icons art fonts ears audio manifest.webmanifest math "$T/assets/pandalingo2/"
if command -v javac >/dev/null; then
 javac -encoding UTF-8 -source 8 -target 8 -bootclasspath "$PLATFORM:$BT/core-lambda-stubs.jar" -d "$T/classes" android/MainActivity.java
else
 java -jar "$SDK/ecj.jar" -1.8 -proc:none -encoding UTF-8 -bootclasspath "$PLATFORM:$BT/core-lambda-stubs.jar" -d "$T/classes" android/MainActivity.java
fi
"$BT/d8" --min-api 26 --lib "$PLATFORM" --output "$T/dex" $(find "$T/classes" -name '*.class')
"$BT/aapt2" compile --dir "$T/res" -o "$T/res.zip"
"$BT/aapt2" link -I "$PLATFORM" --manifest android/AndroidManifest.xml -A "$T/assets" -R "$T/res.zip" --auto-add-overlay -o "$T/base.apk"
(cd "$T/dex"; zip -q -0 "$T/base.apk" classes.dex)
"$BT/zipalign" -p 4 "$T/base.apk" "$T/aligned.apk"
if ! test -f "$KEYSTORE"; then
 keytool -genkeypair -alias panda -keyalg RSA -keysize 3072 -validity 3650 -storepass:env PASS -keystore "$KEYSTORE" -dname "CN=PandaLingo Local Test"
fi
apk="$OUT/PandaLingo-20.1-Deneme.apk"
"$BT/apksigner" sign --ks "$KEYSTORE" --ks-pass env:PASS --v4-signing-enabled false --out "$apk" "$T/aligned.apk"
"$BT/apksigner" verify --verbose "$apk"
"$BT/aapt" dump badging "$apk" | head -9 || true
