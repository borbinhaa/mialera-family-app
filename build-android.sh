#!/bin/bash
# Gera o APK release (assinado com a chave de debug do template) para teste no aparelho.
set -e
export JAVA_HOME=~/.local/toolchains/jdk17
export ANDROID_HOME=~/Android/Sdk
export PATH=$JAVA_HOME/bin:$ANDROID_HOME/platform-tools:$PATH
cd "$(dirname "$0")"
[ -d android ] || CI=1 npx expo prebuild -p android --no-install
cd android
./gradlew assembleRelease --no-daemon --max-workers=2 -Porg.gradle.parallel=false -PreactNativeArchitectures=arm64-v8a
ls -la app/build/outputs/apk/release/
echo BUILD_DONE
