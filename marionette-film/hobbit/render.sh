#!/bin/bash
# Full build of the Hobbit film. PY = python with bpy, numpy, scipy, soundfile, opencv, scikit-image. Safe to re-run: finished frames are skipped.
set -e; cd "$(dirname "$0")/.."; PY=${PY:-python3}; F=build/hobbit
if [ ! -d build/cast ]; then mkdir -p build/cast; for g in a b c d e f; do $PY hobbit/build_cast.py $g build/cast/$g.blend; done; fi
if [ ! -d build/set ]; then mkdir -p build/set; for s in shire bagend cave hall mountain forest river laketown sky tent mordor; do $PY hobbit/worlds.py $s build/set/$s.blend; done; fi
worker() { for g in "$@"; do $PY hobbit/render.py set:$g --out $F; done; }
worker shire cave mountain sky tent mordor & worker hall laketown forest river bagend & wait
$PY hobbit/audio.py; mkdir -p out
$PY src/finish.py $F out/the-hobbit_1080x1920.mp4 --end 161.9 --dur 162.1 --fadein .2 --fadeout 160.9 --mix hobbit/audio/mix.wav
