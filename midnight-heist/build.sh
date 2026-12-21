#!/bin/sh
# One command: «Midnight Heist» (Shadow Heroes, episode 1), 47.5 s, with narration.   Set LIB to the Lemo-Opuscar library folder; OUT is where the film goes.
LIB=${LIB:-$HOME/lemo-opuscar}
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
OUT=${OUT:-$HERE}; WORK=${WORK:-$OUT/.work}
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the library folder"; exit 1; }
PY="$LIB/.venv/bin/python"; WORKERS=${WORKERS:-3}
mkdir -p "$OUT" "$WORK"; cd "$LIB"
[ -f "$HERE/voice/n1.wav" ] || "$PY" core/tts/tts.py "$HERE/voice/lines.json" "$HERE/voice"
node core/render/events.mjs "$HERE" --out "$WORK/events.json"; cp "$WORK/events.json" "$HERE/events.json"
node core/render/video.mjs "$HERE" --fps 30 --workers "$WORKERS" --out "$WORK/video.mp4"
LIB="$LIB" "$PY" "$HERE/mix.py"; mv "$HERE/out/mix.wav" "$WORK/mix.wav"; rmdir "$HERE/out" 2>/dev/null || true
sh core/render/mux.sh "$WORK/video.mp4" "$WORK/mix.wav" "$OUT/midnight-heist.mp4" 30 2
ffmpeg -y -loglevel error -ss 24.6 -i "$OUT/midnight-heist.mp4" -frames:v 1 -q:v 2 "$OUT/midnight-heist.jpg"
node core/render/readcheck.mjs "$HERE" > "$WORK/readcheck.txt" && echo "readcheck ok"
rm -f "$HERE/events.json"
