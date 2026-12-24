#!/bin/sh
# usage: ./build.sh MODEL_DIR WORK_DIR   (needs kokoro-onnx, soundfile, numpy, playwright, ffmpeg)
set -e
HERE=$(cd "$(dirname "$0")" && pwd); W=$2; mkdir -p "$W"
python3 "$HERE/narrate.py" "$1" "$W"
python3 "$HERE/mix.py" "$W"
for i in 0 1 2 3; do node "$HERE/render.js" "$W/timing.json" "$W/part$i.mp4" $((i*30)) $((i*30+30)) & eval P$i=$!; done
wait $P0; wait $P1; wait $P2; wait $P3
printf "file 'part%s.mp4'\n" 0 1 2 3 > "$W/list.txt"
ffmpeg -y -loglevel error -f concat -safe 0 -i "$W/list.txt" -i "$W/mix.wav" -c:v copy -af loudnorm=I=-15:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 160k -t 120 -movflags +faststart "$W/house-of-mirrors-havana.mp4"
