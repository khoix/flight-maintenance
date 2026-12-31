#!/bin/sh
# Compiles the game and puts it inside the page, index.html, with the jets. Icons, fonts, the manifest and sw.js sit beside it.
set -eu
cd "$(dirname "$0")"
mkdir -p dist
blood build prosuper --target wasm32-unknown-unknown --emit cdylib -o dist/prosuper.wasm
python3 - <<'P'
import base64
page = open('web/page.html').read()
wasm = base64.b64encode(open('dist/prosuper.wasm','rb').read()).decode()
jets = base64.b64encode(open('web/jets.webp','rb').read()).decode()
assert page.count('/*WASM*/') == 1 and page.count('/*JETS*/') == 1
open('index.html','w').write(page.replace('/*WASM*/', wasm).replace('/*JETS*/', jets))
P
ls -l index.html
