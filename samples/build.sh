#!/bin/sh
# usage: ./build.sh MODEL_DIR WORK_DIR   -> styles-reel.mp4 and animations-reel.mp4 (needs kokoro-onnx, soundfile, numpy, playwright, ffmpeg)
set -e
HERE=$(cd "$(dirname "$0")" && pwd); W=$2; mkdir -p "$W"
[ -f "$W/samples.json" ] || python3 "$HERE/audio.py" "$1" "$W"
python3 -c "
import json
for n, a, d in json.load(open('$W/samples.json'))['segs']: print(n, a, a + d)" > "$W/segs.txt"
xargs -P 4 -L 1 sh -c 'node "$0/render.js" "$1/samples.json" "$1/$2.mp4" "$3" "$4"' "$HERE" "$W" < "$W/segs.txt"
reel(){ ffmpeg -y -loglevel error -f concat -safe 0 -i "$W/$1.txt" -i "$W/$2.wav" -c:v copy -af loudnorm=I=-15:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 160k -movflags +faststart "$W/$1.mp4"; }
awk 'NR<=6{print "file \047" $1 ".mp4\047"}' "$W/segs.txt" > "$W/styles-reel.txt"; awk 'NR>6{print "file \047" $1 ".mp4\047"}' "$W/segs.txt" > "$W/animations-reel.txt"
reel styles-reel styles; reel animations-reel moves
