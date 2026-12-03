#!/bin/bash
# Builds dist/pandemic-html5.zip for itch.io (index.html at the root of the zip).
set -e
cd "$(dirname "$0")/.."
rm -rf dist && mkdir -p dist/pandemic
cp -r index.html css js assets dist/pandemic/
(cd dist/pandemic && zip -qr ../pandemic-html5.zip .)
unzip -l dist/pandemic-html5.zip | tail -1
