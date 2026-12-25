#!/bin/bash
# Full build: sets -> frames (resumable) -> soundtrack -> MP4.   PY=python with bpy, etc.
cd "$(dirname "$0")"; PY=${PY:-python3}; mkdir -p build out
for s in workshop lane; do [ -f build/$s.blend ] || $PY src/build.py $s build/$s.blend; done
$PY src/shots.py ${SHOTS:-s04,s05,s07,s10,s08,s09,s06,s03,s02,s01} --pct ${PCT:-67} --samples ${SPP:-8}
$PY src/audio.py && $PY src/finish.py build/frames out/who-holds-yours_1080x1920.mp4
