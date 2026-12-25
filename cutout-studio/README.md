# Cutout Studio

A paper-cutout sitcom engine: Remotion, React, TypeScript and SVG puppets. All characters, sets and sound effects are original.

The included episode, `src/episodes/demo`, is a short sample called "Little Off The Top".

## Run it

```
npm install
npm run studio      # preview and scrub in the browser
npm run render      # both MP4s into out/ (needs ffmpeg)
SCALE=0.4 node tools/render.mjs Wide      # fast draft
```

## Where things live

| Path | What it does |
| --- | --- |
| `src/rig/Character.tsx` | The puppet: moods, eyes, blinking, mouths, head turns, arms, waddle |
| `src/rig/Paper.tsx` | One piece of cut paper: colour, grain, edge, shadow |
| `src/sets/` | Backgrounds and their moving parts |
| `src/engine/timeline.ts` | Lays out shots; dialogue shots take their length from the audio |
| `src/episodes/demo/script.json` | Dialogue |
| `src/episodes/demo/beats.ts` | Shot list, with separate 16:9 and 9:16 framing, and sound cues |
| `src/episodes/demo/direction.ts` | Acting, shot by shot |

## Bleep a word

Put it in brackets in `script.json`: `"Give me the [forking] mirror."` The word is replaced by a tone and the mouth is covered with paper squares. For a real recording, add the start and end times in seconds to `bleeps.json`, for example `"07_walter": [[1.2, 1.6]]`.

## Use real voiceovers

1. Put each recording in `public/demo/vo/`, named after its line id (for example `01_walter.wav`), and delete the temporary `.mp3` for that line.
2. Run `python3 tools/analyze_audio.py demo` (needs numpy and ffmpeg).

That rebuilds the mouth movement, evens out the volume and re-times the shots. The temporary voices come from `tools/make_voices.py`, which uses Microsoft Edge text-to-speech; replace them before publishing.
