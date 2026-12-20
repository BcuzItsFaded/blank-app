#!/bin/sh
# Rebuild the film from scratch: sh build.sh   (needs the lemo-opuscar library: LIB below, with its core + voice + music tiers installed)
set -e
LIB=${LIB:-/root/lemo-opuscar}
P="$(cd "$(dirname "$0")" && pwd)"; PY="$LIB/.venv/bin/python"; cd "$P"; mkdir -p out stills
(cd "$P" && cat base.js part_kit.js part_helpers.js part_scenes.js part_end.js > main.js)
cd "$LIB"
$PY core/tts/tts.py "$P/lines.json" "$P/voices"                        # 1. Kokoro voices (Elena af_nicole / af_nova, Mateo am_onyx)
node core/render/events.mjs "$P"                                       # 2. sound events from the timeline -> events.json
$PY "$P/mix.py"                                                        # 3. foley + sparse score + narration -> mix.wav
node "$P/subs.mjs" "$P" && $PY core/render/srt.py "$P/out/cues.json" "$P/subtitles_en.srt"   # 4. subtitles
node core/render/video.mjs "$P" --fps 24 --workers 3 --size 1080x1920 --out "$P/out/video24.mp4"             # 5. frame-by-frame render
cd "$P" && sh master.sh out/video24.mp4 mix.wav the-goat-sucker.mp4                      # 6. mux + -14 LUFS (ffmpeg 6 compatible)
cd "$LIB" && node core/render/still.mjs "$P" 3.2 --size 1080x1920 --q 'nosub=1' --prefix P_ --out "$P/out/t" && cp "$P/out/t/P_3.2.jpg" "$P/poster.jpg"   # 7. poster
