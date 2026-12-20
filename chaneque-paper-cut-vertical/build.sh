#!/bin/sh
# Rebuild the film from scratch: sh build.sh   (needs the lemo-opuscar library: LIB below, with its core + voice + music tiers installed)
set -e
LIB=${LIB:-/root/lemo-opuscar}
P="$(cd "$(dirname "$0")" && pwd)"; PY="$LIB/.venv/bin/python"; cd "$P"; mkdir -p out stills
cat base.js part_kit.js part_forest.js part_chars.js part_scenes.js part_end.js > main.js            # 0. assemble the page script
cd "$LIB"
$PY core/tts/tts.py "$P/lines.json" "$P/voices"                        # 1. Kokoro narration (bm_george, 0.98)
node core/render/events.mjs "$P"                                       # 2. sound events from the timeline -> events.json
$PY "$P/mix.py"                                                        # 3. foley + guitar/cello score + narration -> mix.wav
node "$P/subs.mjs" "$P" && $PY core/render/srt.py "$P/out/cues.json" "$P/subtitles_en.srt"   # 4. subtitles
node core/render/video.mjs "$P" --fps 24 --workers 3 --size 1080x1920 --out "$P/out/video24.mp4"             # 5. frame-by-frame render
cd "$P" && sh master.sh out/video24.mp4 mix.wav the-guardians-of-the-woods-vertical.mp4                      # 6. mux + -14 LUFS (ffmpeg 6 compatible)
cd "$LIB" && node core/render/still.mjs "$P" 3 --size 1080x1920 --q 'nosub=1' --prefix P_ --out "$P/out/t" && cp "$P/out/t/P_3.jpg" "$P/poster.jpg"   # 7. poster
