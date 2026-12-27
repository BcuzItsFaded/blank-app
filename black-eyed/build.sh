#!/bin/sh
# THE BLACK-EYED CHILDREN: full build. Needs the Lemo-Opuscar library with the voice tier (LIB=path), Node, ffmpeg 7+.
set -e
HERE=$(cd "$(dirname "$0")" && pwd); LIB=${LIB:-/home/user/lemomo-ai/lemo-opuscar}
mkdir -p "$HERE/out"; cd "$LIB"
[ -f "$HERE/voices/n1.wav" ] || .venv/bin/python core/tts/tts.py "$HERE/lines.json" "$HERE/voices"
(cd "$HERE" && "$LIB/.venv/bin/python" cues.py)
node core/render/events.mjs "$HERE"
.venv/bin/python "$HERE/mix.py"
node core/render/video.mjs "$HERE" --fps 24 --workers 4 --size 1080x1920 --out "$HERE/out/video.mp4"
sh "$HERE/finish.sh"
