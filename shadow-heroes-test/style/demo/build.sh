#!/bin/sh
# One command: «Last Light» (Shadow Heroes demo), 29 s.
#   sh build.sh      events, picture (30 fps), score, master, poster
# Run from anywhere. Set LIB to the Lemo-Opuscar library folder; OUT is where the files go (default: ../ next to the demo folder).
LIB=${LIB:-$HOME/lemo-opuscar}
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
OUT=${OUT:-$(cd "$HERE/.." && pwd)}
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the library folder"; exit 1; }
PY="$LIB/.venv/bin/python"; WORKERS=${WORKERS:-3}; WORK=${WORK:-$OUT/.work}
mkdir -p "$OUT" "$WORK"; cd "$LIB"
node core/render/events.mjs "$HERE" --out "$WORK/events.json"
cp "$WORK/events.json" "$HERE/events.json"
node core/render/video.mjs "$HERE" --fps 30 --workers "$WORKERS" --out "$WORK/video.mp4"
LIB="$LIB" "$PY" "$HERE/mix.py"; mv "$HERE/out/mix.wav" "$WORK/mix.wav"; rmdir "$HERE/out" 2>/dev/null || true
sh core/render/mux.sh "$WORK/video.mp4" "$WORK/mix.wav" "$OUT/test.mp4" 30 2
ffmpeg -y -loglevel error -ss 7.6 -i "$OUT/test.mp4" -frames:v 1 -q:v 2 "$OUT/test.jpg"
node core/render/readcheck.mjs "$HERE" > "$WORK/readcheck.txt" && echo "readcheck ok"
rm -f "$HERE/events.json"
