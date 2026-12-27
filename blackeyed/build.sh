#!/bin/sh
# usage: ./build.sh MODEL_DIR WORK_DIR   (needs kokoro-onnx, soundfile, numpy, playwright, ffmpeg)
set -e
HERE=$(cd "$(dirname "$0")" && pwd); W=$2; mkdir -p "$W/parts"
[ -n "$SKIP_AUDIO" ] || { python3 "$HERE/narrate.py" "$1" "$W"; python3 "$HERE/mix.py" "$W"; }
DUR=$(python3 -c "import json;print(json.load(open('$W/timing.json'))['dur'])")
python3 - "$DUR" > "$W/jobs.txt" <<PY
import sys
d = float(sys.argv[1]); n = 20
for i in range(n): print(f"{i:02d}", round(round(d * 30 * i / n) / 30, 5), round(round(d * 30 * (i + 1) / n) / 30, 5))
PY
xargs -P 4 -L 1 sh -c 'node "$0/render.js" "$1/timing.json" "$1/parts/$2.mp4" "$3" "$4"' "$HERE" "$W" < "$W/jobs.txt"
awk '{print "file \x27parts/" $1 ".mp4\x27"}' "$W/jobs.txt" > "$W/list.txt"
ffmpeg -y -loglevel error -f concat -safe 0 -i "$W/list.txt" -i "$W/mix.wav" -c:v copy -af loudnorm=I=-15:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 160k -t "$DUR" -movflags +faststart "$W/black-eyed-children.mp4"
PAGE=thumb.html node "$HERE/render.js" "$W/timing.json" "$W" --stills 1,2,3; mv "$W/t3.jpg" "$W/never-let-them-in-instagram.jpg"; mv "$W/t1.jpg" "$W/never-let-them-in-9x16.jpg"; mv "$W/t2.jpg" "$W/never-let-them-in-16x9.jpg"
