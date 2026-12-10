#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
ANDROID_DIR="$ROOT_DIR/android"
BUILD_DIR="$ANDROID_DIR/build"
WWW_DIR="$ANDROID_DIR/assets/www"
DIST_DIR="$ROOT_DIR/dist"
SDK_ROOT="${ANDROID_SDK_ROOT:-${ANDROID_HOME:-/usr/lib/android-sdk}}"
ANDROID_JAR=""
for candidate in \
  "$SDK_ROOT/platforms/android-23/android.jar" \
  "$SDK_ROOT"/platforms/android-*/android.jar; do
  if [ -f "$candidate" ]; then
    ANDROID_JAR="$candidate"
    break
  fi
done
if [ -z "$ANDROID_JAR" ]; then
  echo "error: android.jar not found under $SDK_ROOT/platforms. Set ANDROID_HOME or install android-sdk." >&2
  exit 1
fi
DX_BIN=""
D8_BIN=""
if [ -x "$SDK_ROOT/build-tools/debian/dx" ]; then
  DX_BIN="$SDK_ROOT/build-tools/debian/dx"
else
  for candidate in "$SDK_ROOT"/build-tools/*/dx; do
    [ -x "$candidate" ] && DX_BIN="$candidate" && break
  done
  for candidate in "$SDK_ROOT"/build-tools/*/d8; do
    [ -x "$candidate" ] && D8_BIN="$candidate" && break
  done
fi
if [ -z "$DX_BIN" ] && [ -z "$D8_BIN" ]; then
  echo "error: neither dx nor d8 found under $SDK_ROOT/build-tools." >&2
  exit 1
fi
KEYSTORE="${SOFIA_KEYSTORE:-$ANDROID_DIR/sofia-release.jks}"
KEY_ALIAS="${SOFIA_KEY_ALIAS:-sofia}"
APK_OUT="$DIST_DIR/Sofia-AI-Android7plus.apk"

# --dev signs with a throwaway keystore that uses a public, well-known password,
# so anyone can build and test without owning the release key.
DEV_MODE=0
for arg in "$@"; do
  [ "$arg" = "--dev" ] && DEV_MODE=1
done
if [ "$DEV_MODE" = "1" ]; then
  KEYSTORE="$ANDROID_DIR/sofia-dev.jks"
  KEY_ALIAS="sofia-dev"
  SOFIA_KEYSTORE_PASS="sofia-dev-password"
  SOFIA_KEY_PASS="sofia-dev-password"
  echo "!! DEV BUILD: signing with the public test key. Do not distribute this APK."
fi

# Release signing credentials are never hardcoded, because this repository is public.
# Export them before building, e.g.:
#   export SOFIA_KEYSTORE_PASS='...'
#   export SOFIA_KEY_PASS='...'   # optional, defaults to SOFIA_KEYSTORE_PASS
if [ -z "${SOFIA_KEYSTORE_PASS:-}" ]; then
  echo "error: SOFIA_KEYSTORE_PASS is not set. Export it before building, or pass --dev for a local test build." >&2
  exit 1
fi
KEYSTORE_PASS="$SOFIA_KEYSTORE_PASS"
KEY_PASS="${SOFIA_KEY_PASS:-$SOFIA_KEYSTORE_PASS}"
export SOFIA_KEYSTORE_PASS="$KEYSTORE_PASS"
export SOFIA_KEY_PASS="$KEY_PASS"

echo "0. Building React UI bundle (script.js)..."
(cd "$ROOT_DIR" && npm run build >/dev/null)

echo "1. Syncing backend-less web assets into assets/www..."
rm -rf "$WWW_DIR" "$BUILD_DIR"
mkdir -p "$WWW_DIR/vendor/wllama" "$WWW_DIR/vendor/tts" "$WWW_DIR/models" "$BUILD_DIR/gen" "$BUILD_DIR/obj" "$DIST_DIR"

cp "$ROOT_DIR/index.html" "$WWW_DIR/"
cp "$ROOT_DIR/style.css" "$WWW_DIR/"
cp "$ROOT_DIR/script.js" "$WWW_DIR/"
cp "$ROOT_DIR/fer_inference.js" "$WWW_DIR/"
cp "$ROOT_DIR/local_ai.js" "$WWW_DIR/"
cp "$ROOT_DIR/local_tts.js" "$WWW_DIR/"
cp "$ROOT_DIR/sofia_avatar.jpg" "$WWW_DIR/sofia_avatar.jpg"
cp "$ROOT_DIR/vendor/"*.js "$WWW_DIR/vendor/"
cp "$ROOT_DIR/vendor/wllama/"* "$WWW_DIR/vendor/wllama/"
cp "$ROOT_DIR/vendor/tts/"* "$WWW_DIR/vendor/tts/"
if [ -f "$ROOT_DIR/models/fer_weights.json" ]; then
  cp "$ROOT_DIR/models/fer_weights.json" "$WWW_DIR/models/"
fi

echo "2. Compiling resources & generating R.java with aapt..."
aapt package -f -m \
  -J "$BUILD_DIR/gen" \
  -M "$ANDROID_DIR/AndroidManifest.xml" \
  -S "$ANDROID_DIR/res" \
  -A "$ANDROID_DIR/assets" \
  -I "$ANDROID_JAR" \
  -F "$BUILD_DIR/app-unsigned-unaligned.apk"

echo "3. Compiling Java sources (--release 8 for dx compatibility)..."
javac --release 8 -cp "$ANDROID_JAR" -d "$BUILD_DIR/obj" \
  "$BUILD_DIR/gen/com/sofia/companion/R.java" \
  "$ANDROID_DIR/src/com/sofia/companion/MainActivity.java"

echo "4. Converting classes to classes.dex..."
if [ -n "$DX_BIN" ]; then
  "$DX_BIN" --dex --output="$BUILD_DIR/classes.dex" "$BUILD_DIR/obj"
else
  "$D8_BIN" --min-api 24 --lib "$ANDROID_JAR" --output "$BUILD_DIR" $(find "$BUILD_DIR/obj" -name '*.class')
fi

echo "5. Adding classes.dex into APK..."
(cd "$BUILD_DIR" && aapt add app-unsigned-unaligned.apk classes.dex >/dev/null)

echo "6. Zipaligning APK..."
zipalign -f -p 4 "$BUILD_DIR/app-unsigned-unaligned.apk" "$BUILD_DIR/app-unsigned-aligned.apk"

if [ ! -f "$KEYSTORE" ]; then
  echo "7. Generating signing keystore..."
  keytool -genkeypair -v -keystore "$KEYSTORE" \
    -alias "$KEY_ALIAS" -keyalg RSA -keysize 2048 -validity 10000 \
    -storepass "$KEYSTORE_PASS" -keypass "$KEY_PASS" \
    -dname "CN=Sofia AI, OU=Companion, O=Sofia, L=Termux, ST=Android, C=US" >/dev/null 2>&1
fi

echo "8. Signing APK (v1 + v2 + v3 for Android 7.0+)..."
apksigner sign \
  --ks "$KEYSTORE" \
  --ks-key-alias "$KEY_ALIAS" \
  --ks-pass env:SOFIA_KEYSTORE_PASS \
  --key-pass env:SOFIA_KEY_PASS \
  --v1-signing-enabled true \
  --v2-signing-enabled true \
  --v3-signing-enabled true \
  --out "$APK_OUT" \
  "$BUILD_DIR/app-unsigned-aligned.apk"

echo "9. Verifying APK signature & manifest..."
apksigner verify --verbose --min-sdk-version 24 "$APK_OUT"
echo "Built APK: $APK_OUT ($(du -h "$APK_OUT" | cut -f1))"
