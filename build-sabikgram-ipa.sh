#!/usr/bin/env bash
# Сборка неподписанного IPA «Сабик Грам» на macOS (Xcode + XcodeGen).
set -euo pipefail

cd "$(dirname "$0")"

xcodegen generate --spec project-sabikgram.yml

xcodebuild \
  -project SabikGram.xcodeproj \
  -scheme SabikGram \
  -configuration Release \
  -sdk iphoneos \
  -derivedDataPath build \
  CODE_SIGNING_ALLOWED=NO \
  CODE_SIGNING_REQUIRED=NO \
  CODE_SIGN_IDENTITY="" \
  DEVELOPMENT_TEAM="" \
  build

APP="build/Build/Products/Release-iphoneos/SabikGram.app"
test -d "$APP"
test -f "$APP/SabikGramTheme/sabikgram.js"

rm -rf Payload SabikGram-unsigned.ipa
mkdir Payload
cp -R "$APP" Payload/
zip -qry SabikGram-unsigned.ipa Payload
rm -rf Payload

echo "Готово: SabikGram-unsigned.ipa"
ls -lh SabikGram-unsigned.ipa
