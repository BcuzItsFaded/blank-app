#!/usr/bin/env bash
# Render a scene to widescreen + vertical MP4 with sound.
# Usage: render.sh <scene.html> <seconds> <cues.json> <outBase> <workDir>
#   -> <outBase>.mp4 (1600x900, letterboxed) and <outBase>_vertical.mp4 (1080x1920)
set -euo pipefail
HTML=$1; SECS=$2; CUES=$3; OUT=$4; WORK=$5
HERE=$(cd "$(dirname "$0")" && pwd)
rm -rf "$WORK/h" "$WORK/v"; mkdir -p "$WORK"
node "$HERE/capture.js" "$HTML" "$WORK/h" "$SECS" "" &
node "$HERE/capture.js" "$HTML" "$WORK/v" "$SECS" "w=3200&vertical"
wait
python3 "$HERE/sfx.py" "$CUES" "$WORK/sfx.wav"
ffmpeg -y -loglevel error -framerate 30 -i "$WORK/h/f%04d.jpg" -i "$WORK/sfx.wav" \
  -c:v libx264 -pix_fmt yuv420p -crf 18 -c:a aac -b:a 160k -shortest -movflags +faststart "$OUT.mp4"
ffmpeg -y -loglevel error -framerate 30 -i "$WORK/v/f%04d.jpg" -i "$WORK/sfx.wav" \
  -vf "crop=1012:1800:(iw-1012)/2:0,scale=1080:1920:flags=lanczos" \
  -c:v libx264 -pix_fmt yuv420p -crf 19 -c:a aac -b:a 160k -shortest -movflags +faststart "${OUT}_vertical.mp4"
echo "done: $OUT.mp4 ${OUT}_vertical.mp4"
