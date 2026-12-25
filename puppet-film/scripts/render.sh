#!/usr/bin/env bash
# Segmented render: scripts/render.sh Sample-Vertical|Sample-Horizontal [concurrency]
# Each segment runs in a fresh browser, so long films stay within memory, and finished segments are kept if one fails.
set -euo pipefail
cd "$(dirname "$0")/.."
ID=$1; N=${2:-3}; STEP=117; SEG=out/seg-$ID; mkdir -p "$SEG"
FRAMES=$(npx remotion compositions src/index.ts 2>/dev/null | awk -v id="$ID" '$1==id {print $4}')
[ -n "$FRAMES" ] || { echo "Unknown composition $ID" >&2; exit 1; }
: > "$SEG/list.txt"
for ((a = 0; a < FRAMES; a += STEP)); do
  b=$((a + STEP - 1)); ((b < FRAMES)) || b=$((FRAMES - 1))
  f=$(printf 'p%05d.mp4' "$a"); echo "file '$f'" >> "$SEG/list.txt"
  [ -s "$SEG/$f" ] && continue
  for try in 1 2 3; do
    npx remotion render src/index.ts "$ID" "$SEG/tmp.mp4" --frames="$a-$b" --muted --concurrency="$N" --log=error && break
    [ "$try" -lt 3 ] || exit 1
  done
  mv "$SEG/tmp.mp4" "$SEG/$f"; echo "done $b/$FRAMES"
done
npx remotion render src/index.ts "$ID" "$SEG/audio.wav" --codec=wav --log=error
OUT=out/$(echo "$ID" | tr 'A-Z' 'a-z').mp4
ffmpeg -v error -y -f concat -i "$SEG/list.txt" -i "$SEG/audio.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart -shortest "$OUT"
rm -r "$SEG"; echo "wrote $OUT"
