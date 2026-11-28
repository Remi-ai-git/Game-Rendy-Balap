#!/bin/sh
# Gabungkan src/*.js menjadi game.js (urutan file penting)
cd "$(dirname "$0")"
{ echo "/* RENDY MOTO X — tampilan, kontrol, menu, garasi, suara (dibangun dari src/) */"; echo "(function () {"; echo "'use strict';"
  for f in 00 01 02 03 04 05 06 06b 06c 06d 07 08 09 10 10b 10c 10d 11 12; do cat src/$f.js; echo; done; echo "})();"; } > game.js
node -e "new Function(require('fs').readFileSync('game.js','utf8'))" && echo "game.js OK"
