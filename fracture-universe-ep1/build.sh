#!/bin/sh
# One command: «The Fracture Universe, Episode 1: Riftborn» (2:00, 1080×1920 vertical).
#   sh build.sh  → voice (if missing), events, picture (30 fps), score + narration, master, poster
# Set LIB to the Lemo-Opuscar library folder; OUT is where the film goes (default: this folder).
LIB=${LIB:-$HOME/lemo-opuscar}
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
OUT=${OUT:-$HERE}; WORK=${WORK:-$OUT/.work}
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the library folder"; exit 1; }
PY="$LIB/.venv/bin/python"; WORKERS=${WORKERS:-3}
mkdir -p "$OUT" "$WORK"; cd "$LIB"
[ -f "$HERE/voice/n1.wav" ] || "$PY" core/tts/tts.py "$HERE/voice/lines.json" "$HERE/voice"
node core/render/events.mjs "$HERE" --size 1080x1920 --out "$WORK/events.json" >/dev/null 2>&1 || true
node core/render/video.mjs "$HERE" --size 1080x1920 --fps 30 --workers "$WORKERS" --out "$WORK/video.mp4"
LIB="$LIB" "$PY" "$HERE/mix.py"; mv "$HERE/out/mix.wav" "$WORK/mix.wav"; rmdir "$HERE/out" 2>/dev/null || true
sh core/render/mux.sh "$WORK/video.mp4" "$WORK/mix.wav" "$OUT/fracture-universe-ep1.mp4" 30 2
ffmpeg -y -loglevel error -ss 31 -i "$OUT/fracture-universe-ep1.mp4" -frames:v 1 -q:v 2 "$OUT/fracture-universe-ep1.jpg"
node core/render/readcheck.mjs "$HERE" --size 1080x1920 > "$WORK/readcheck.txt" 2>&1 && echo "readcheck ok" || echo "readcheck: see $WORK/readcheck.txt"
