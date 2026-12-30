#!/usr/bin/env bash
# Build one film: ./make.sh <film> [out.mp4]
# film = 1, 2, 3, or <name> for src/shots_<name>.js + soundtrack_<name>.py (pass it as _<name>)
set -euo pipefail
cd "$(dirname "$0")"
ep=$1
out=${2:-keep-it-lit-$ep.mp4}
case $ep in 1) score=soundtrack.py;; *) score=soundtrack$ep.py;; esac
[ -f "$score" ] || { echo "missing $score" >&2; exit 1; }
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
pids=()
for i in 0 1 2 3; do EP=$ep node render.mjs frames "$tmp/f" $i 4 & pids+=($!); done
for p in "${pids[@]}"; do wait "$p"; done
python3 "$score" "$tmp/score.wav"
case $ep in *916) pad=;; *) pad=,pad=1920:1080:0:132;; esac
ffmpeg -v error -y -framerate 24 -i "$tmp/f/f_%05d.jpg" -i "$tmp/score.wav" \
  -vf "scale=out_color_matrix=bt709:out_range=tv$pad" \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -c:v libx264 -crf 23 -preset medium -pix_fmt yuv420p -c:a aac -b:a 224k -shortest -movflags +faststart "$out"
echo "wrote $out"
