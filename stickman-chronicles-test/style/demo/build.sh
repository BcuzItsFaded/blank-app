#!/bin/sh
# One command: Stickman Chronicles demo.  LIB=<lemo-opuscar library> [OUT=<dir>] sh build.sh
# Writes test.mp4 and test.jpg to $OUT (default: the style folder). Needs node, playwright-core, ffmpeg+ffprobe, the library's .venv.
set -e
LIB=${LIB:-$HOME/lemo-opuscar}
HERE=$(cd "$(dirname "$0")" && pwd); STYLE=$(cd "$HERE/.." && pwd)
OUT=${OUT:-$STYLE}; TMP=${TMPDIR:-/tmp}/stickman-chronicles-build; mkdir -p "$OUT" "$TMP"
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the library folder"; exit 1; }
[ -f "$HERE/fonts.css" ] || (cd "$HERE" && node fetch_fonts.mjs)
"$LIB/.venv/bin/python" "$HERE/music.py" "$TMP/mix.wav"
node "$LIB/core/render/video.mjs" "$HERE" --fps 24 --workers 3 --size 1080x1920 --out "$TMP/video.mp4"
sh "$LIB/core/render/mux.sh" "$TMP/video.mp4" "$TMP/mix.wav" "$OUT/test.mp4" 24 1
ffmpeg -v error -y -ss 1.25 -i "$OUT/test.mp4" -frames:v 1 "$OUT/test.jpg"
echo "done: $OUT/test.mp4"
