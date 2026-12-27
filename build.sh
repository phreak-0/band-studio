#!/bin/sh
# Builds out/band-studio.apk. Needs Java 17+, Python 3 and the Android SDK (platform 34, any build-tools).
# Sign with your own key: KEYSTORE=my.p12 KEYPASS=secret ./build.sh
set -e
cd "$(dirname "$0")"
: "${ANDROID_HOME:?Set ANDROID_HOME to your Android SDK}"
JAR="$ANDROID_HOME/platforms/android-34/android.jar"
BT=$(ls -d "$ANDROID_HOME"/build-tools/* | sort -V | tail -1)
rm -rf out && mkdir -p out/classes
python3 tools/page.py
javac --release 8 -nowarn -Xlint:-options -cp "$JAR" -d out/classes $(find src -name '*.java')
"$BT/d8" --min-api 26 --lib "$JAR" --output out $(find out/classes -name '*.class')
python3 tools/apk.py
if [ -n "$KEYSTORE" ]; then
  "$BT/apksigner" sign --ks "$KEYSTORE" --ks-pass env:KEYPASS --out out/band-studio.apk out/unsigned.apk
  echo "Done: out/band-studio.apk"
else
  echo "Done: out/unsigned.apk (set KEYSTORE and KEYPASS to sign it)"
fi
