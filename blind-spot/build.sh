#!/bin/sh
# BLIND SPOT: full build. Needs the Lemo-Opuscar library with the voice tier (LIB=path), Node, ffmpeg 7+.
set -e
HERE=$(cd "$(dirname "$0")" && pwd); LIB=${LIB:-/home/user/lemomo-ai/lemo-opuscar}
cd "$LIB"
[ -f "$HERE/voices/v1.wav" ] || .venv/bin/python core/tts/tts.py "$HERE/lines.json" "$HERE/voices"
node core/render/events.mjs "$HERE"
.venv/bin/python "$HERE/mix.py"
node core/render/video.mjs "$HERE" --fps 24 --workers 4 --size 1080x1920 --out "$HERE/out/video.mp4"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/out/blind-spot.mp4" 24 2
# the tape grain makes the master huge (about 690 MB): compress it to a shareable size
ffmpeg -y -loglevel error -i "$HERE/out/blind-spot.mp4" -vf hqdn3d=2:2:7:7 -c:v libx264 -preset slow -tune animation -crf 23 -maxrate 3600k -bufsize 7200k -pix_fmt yuv420p -c:a copy -movflags +faststart "$HERE/out/share.mp4"
mv "$HERE/out/share.mp4" "$HERE/out/blind-spot.mp4"
