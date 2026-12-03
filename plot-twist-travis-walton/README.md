# Plot Twist with A&R — "The Travis Walton Abduction" (≈4 min, 16:9)

Faceless-podcast episode with the animated host (lip-sync + blinks + voice-reactive ring), 41 code-drawn illustrated
scenes behind him, on-screen fact tags (DOCUMENTED / REPORTED / DISPUTED / CLAIM), word-highlighted captions,
an original synthesized dark score + SFX ducked under a young Kokoro voice (`am_eric`), and a thumbnail.

    python3 scripts/make_episode.py      # voice + score + mix + timing (needs ../.kokoro models; SPEED=1.05 used)
    node scripts/thumb.mjs               # out/thumbnail.png / .jpg (1280×720)
    node scripts/render_twos.mjs         # resumable render → out/plot-twist-travis-walton.mp4  (add --ones for full 30 fps)
    npm run studio                       # live preview

Script: `src/script.json` (verbatim; `pre` = dramatic pause). Scene ↔ line mapping: `SHOTS` in `src/shots.tsx`.
Host rig: `src/Host.tsx`. Generated audio (`public/audio/*.wav`) is git-ignored; re-run make_episode.py.
