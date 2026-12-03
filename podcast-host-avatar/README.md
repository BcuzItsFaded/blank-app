# Podcast host avatar (faceless podcast)

The badge character is rigged from the single flat image `public/brand/host.png`:
**lip-sync** (mouth re-posed from the voice level: closed / small / mid / wide), **blinks**, breathing/sway/talk-bounce,
a voice-reactive red glow + radial level bars, word-highlighted captions, show title card.
Two layouts of the same episode: `PodcastWide` (1920×1080) and `PodcastTall` (1080×1920 Shorts/Reels).

## New episode
1. Edit `src/episode.json` (show, episode, topic, voice, `lines` = the script).
2. `npm run audio` – Kokoro voice (`am_michael`, needs `../.kokoro` models) → `public/audio/voice.wav` + `src/timing.json`.
   Or use your own recording: `python3 scripts/make_episode.py --voice-file my.wav` (captions are spread evenly; tweak `timing.json` for exact sync).
3. `npm run studio` to preview, `node scripts/render.mjs PodcastWide` / `PodcastTall` → `out/*.mp4`.

Tuning lives in `src/Host.tsx` (mouth thresholds in `mouthState`, blink timing in `BLINKS`, motion in `Host`).
