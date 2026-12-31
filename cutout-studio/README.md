# Cutout Studio

A paper-cutout sitcom engine: Remotion, React, TypeScript and SVG puppets. All characters, sets and sound effects are original.

- `src/show.ts`: the show's name, used by the shop sign, window and title screen.
- `src/episodes/pilot`: "Barely Barbers", episode 1, a full episode of about 3 minutes 15 seconds.
- `src/episodes/ep2`: "The New Guy", episode 2, about 2 minutes 10 seconds. Render with `node tools/render.mjs Ep2Wide` and `Ep2Tall`, then `node tools/extras.mjs ep2`.
- `src/episodes/ep3`: "Bcuz On Point", episode 3, about 2 minutes. Introduces Rasmid and his shop. Render with `node tools/render.mjs Ep3Wide` and `Ep3Tall`, then `node tools/extras.mjs ep3`.
- `src/episodes/ep4`: "The Newest Guy", episode 4, about 2 minutes. Rasmid's shop burns down and he joins Dez and Vince. Render with `node tools/render.mjs Ep4Wide` and `Ep4Tall`, then `node tools/extras.mjs ep4`.
- `src/episodes/ep5`: "Five Minutes to Close", episode 5. A dad wants "just a quick one" and brings his four kids. Sounds from `tools/make_closing.py`.
- `src/episodes/ep6`: "The One-Star Review", episode 6. The barbers turn detective. The interview room, phone and corkboard are in `src/sets/Precinct.tsx`.
- `src/episodes/ep7`: "The Naughty List", the Christmas special. Decorations, tree and sleigh are in `src/sets/Christmas.tsx`; music and sounds come from `tools/make_christmas.py`.
- `src/episodes/ep8`: "The Edgars Takeover". Published as episode 7, because folder `ep7` is the Christmas special.
- `src/episodes/ep9`: "The Torta Championship". Published as episode 8.
- `src/episodes/ep32`: "New Year, Same Idiots", the season finale (horizontal). `src/episodes/ep33` is its four vertical teasers.
- `src/episodes/ep31`: "The Side Chick Appointment", published as Episode 24.
- `src/episodes/ep30`: "We Ate Gus's Brownies", published as Episode 23.
- `src/episodes/ep29`: "The Side Job", published as Episode 22.
- `src/episodes/ep28`: "Meet Manny", a short character test, not a published episode.
- `src/episodes/ep27`: "The Legacy Client". Published as episode 21.
- `src/episodes/ep26`: "The Vegas Trip", horizontal. Published as episode 20.
- `src/episodes/ep25`: "The Vasectomy". Published as episode 19.
- `src/episodes/ep24`: "One More Mission" (GTA 6). Published as episode 18.
- `src/episodes/ep23`: "The Blue Pill". Published as episode 17.
- `src/episodes/ep22`: "The Carne Asada". Published as episode 16.
- `src/episodes/ep21`: "The Celebrity". Published as episode 15.
- `src/episodes/ep20`: "The Multiverse 2: Attack of the Bald". Shelved.
- `src/episodes/ep19`: "The Multiverse". Shelved.
- `src/episodes/ep18`: "The Last Chair", the five-minute horizontal film.
- `src/episodes/ep17`: "Ozempic vs. Reta". Published as episode 14.
- `src/episodes/ep16`: "The Pigeon Gets Famous". Published as episode 13.
- `src/episodes/ep15`: "The $5 Haircut". Published as episode 12.
- `src/episodes/ep14`: "Bring Back My Hairline". Published as episode 11.
- `src/episodes/ep13`: "The Cheating Barber". Published as episode 10.
- `src/episodes/ep12`: "Critics vs. Doom". Published as episode 9.
- `src/episodes/ep11`: "The Grand Reopening". The five-minute widescreen special.
- `src/episodes/ep10`: "The Cousin Discount". On hold, not published.
- `src/episodes/demo`: "Little Off The Top", the original haircut sketch, which the pilot reuses.

## Run it

```
npm install
npm run studio      # preview and scrub in the browser
npm run render      # both MP4s into out/ (needs ffmpeg)
npm run extras      # thumbnails and short clips, after rendering
SCALE=0.4 node tools/render.mjs PilotWide      # fast draft
```

## Where things live

| Path | What it does |
| --- | --- |
| `src/rig/Character.tsx` | The puppet: moods, eyes, blinking, mouths, head turns, arms, waddle |
| `src/rig/Paper.tsx` | One piece of cut paper: colour, grain, edge, shadow |
| `src/sets/` | Backgrounds and their moving parts |
| `src/engine/timeline.ts` | Lays out shots; dialogue shots take their length from the audio |
| `src/engine/Soundtrack.tsx` | Voices, sound cues and music |
| `src/episodes/*/script.json` | Dialogue |
| `src/episodes/*/beats.ts` | Shot list, with separate 16:9 and 9:16 framing, and sound cues |
| `src/episodes/pilot/scenes.tsx`, `src/episodes/demo/direction.ts` | Acting, shot by shot |
| `src/episodes/*/cast.tsx` | Character designs |
| `tools/render.mjs` | Rendering, plus the deep-color grade (`GRADE`) |
| `tools/make_music.py`, `tools/make_crowd.py` | Music, sound effects and laugh track |

## Bleep a word

Put it in brackets in `script.json`: `"Give me the [forking] mirror."` The word is replaced by a tone and the mouth is covered with paper squares. For a real recording, add the start and end times in seconds to `bleeps.json`, for example `"07_walter": [[1.2, 1.6]]`.

## Use real voiceovers

1. Put each recording in `public/demo/vo/`, named after its line id (for example `01_walter.wav`), and delete the temporary `.mp3` for that line.
2. Run `python3 tools/analyze_audio.py demo` (needs numpy and ffmpeg). For the pilot's own lines, use `public/pilot/vo/` and `pilot` instead.

That rebuilds the mouth movement, evens out the volume and re-times the shots. The temporary voices come from `tools/make_voices.py`, which uses Microsoft Edge text-to-speech; replace them before publishing.
