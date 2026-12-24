#!/bin/sh
# Rebuild "The Watchers of the Riverbank": sh build.sh   (needs the lemo-opuscar library for Kokoro + sound helpers, Node + Playwright, ffmpeg)
set -e
LIB=${LIB:-/root/lemo-opuscar}
P="$(cd "$(dirname "$0")" && pwd)"; PY="$LIB/.venv/bin/python"; cd "$P"; mkdir -p out build/frames voices
(cd "$LIB" && $PY core/tts/tts.py "$P/lines.json" "$P/voices")     # 1. Kokoro narrator (bm_george)
python3 plan.py                                                     # 2. schedule: line times + scene starts + beats -> story.json / story.js
(cd "$LIB" && $PY "$P/mix.py")                                      # 3. foley + guitar + strings + narration -> mix.wav
rm -f build/frames/*.jpg; node render.js full 3                     # 4. frame-by-frame render (1080x1920, 24 fps, 3 workers)
ffmpeg -y -hide_banner -loglevel error -framerate 24 -i build/frames/f%05d.jpg -c:v libx264 -crf 23 -preset medium -pix_fmt yuv420p out/video24.mp4
sh master.sh out/video24.mp4 mix.wav the-watchers-of-the-riverbank.mp4   # 5. mux + -14 LUFS 
NOCAP=1 node render.js frames 24.7 && ffmpeg -y -loglevel error -i build/test_24.7.png -q:v 2 poster.jpg   # 6. poster
