#!/usr/bin/env bash
# Builds and signs the Android app:  KEYSTORE=key.jks KEYPASS=secret android/build.sh [output.apk]
# With ANDROID_HOME set it uses the newest installed Android SDK. Without it, it expects aapt2, zipalign,
# apksigner and dalvik-exchange on the PATH and ANDROID_JAR pointing to an android.jar.
# Optional: VERSION_NAME and VERSION_CODE. The code must go up with every release.
set -euo pipefail
OUT=$(realpath -m "${1:-axolotalk.apk}")
cd "$(dirname "$0")/.."
if [ -n "${ANDROID_HOME:-}" ]; then
  PATH="$ANDROID_HOME/build-tools/$(ls "$ANDROID_HOME/build-tools" | grep -E '^[0-9.]+$' | sort -V | tail -1):$PATH"
  ANDROID_JAR="$ANDROID_HOME/platforms/$(ls "$ANDROID_HOME/platforms" | grep -E '^android-[0-9.]+$' | sort -V | tail -1)/android.jar"
fi
O=$(mktemp -d)
aapt2 compile --dir android/res -o "$O/res.zip"
aapt2 link -I "$ANDROID_JAR" --manifest android/AndroidManifest.xml -A web --java "$O/gen" -o "$O/base.apk" \
  ${VERSION_NAME:+--replace-version --version-name "$VERSION_NAME"} ${VERSION_CODE:+--version-code "$VERSION_CODE"} "$O/res.zip"
mkdir "$O/cls"
javac -nowarn --release 8 -cp "$ANDROID_JAR" -d "$O/cls" $(find android/java "$O/gen" -name '*.java')
if command -v d8 >/dev/null; then
  d8 --release --min-api 24 --lib "$ANDROID_JAR" --output "$O" $(find "$O/cls" -name '*.class')
else
  dalvik-exchange --dex --min-sdk-version=24 --output="$O/classes.dex" "$O/cls"
fi
(cd "$O" && zip -qj base.apk classes.dex)
zipalign -f -p 4 "$O/base.apk" "$O/aligned.apk"
apksigner sign --ks "$KEYSTORE" --ks-pass env:KEYPASS --out "$OUT" "$O/aligned.apk"
