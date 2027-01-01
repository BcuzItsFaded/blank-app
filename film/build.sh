#!/bin/sh
# Renders the whole film to lantern-and-tide.mp4. Needs node + playwright (Chromium), ffmpeg, python3 + numpy.
set -e
cd "$(dirname "$0")"
python3 audio.py
node render.js video "${1:-4}"
ffmpeg -y -loglevel error -i out/picture.mp4 -i out/score.wav -c:v libx264 -preset slow -crf 25 -pix_fmt yuv420p -af loudnorm=I=-16:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart lantern-and-tide.mp4
echo "wrote $(pwd)/lantern-and-tide.mp4"
