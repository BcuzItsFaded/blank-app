# Distorted Stickman Horror (Remotion)

Four films. Everything is drawn in code, and the sound is synthesised in code.

- **The Last Light On** (silent, 16:9 and 9:16): `SCRIPT.md`
- **Don't Look Under the Bed** (90 s, 9:16, with sound): `SCRIPT-BED.md`
- **The Empty Swing** (90 s, 9:16, with sound): `SCRIPT-SWING.md`
- **The Scarecrow Counts** (90 s, 9:16, with sound): `SCRIPT-SCARECROW.md`

```bash
npm install
npm run studio        # preview and scrub
npm run render:16x9   # 1920x1080, 30 fps
npm run render:9x16   # 1080x1920, 30 fps
npm run render:bed    # Don't Look Under the Bed, 1080x1920 with sound
npm run sound:bed     # rebuild public/bed.mp3 (needs numpy and scipy)
npm run render:swing  # The Empty Swing, 1080x1920 with sound
npm run sound:swing   # rebuild public/swing.mp3
npm run cover:swing   # the thumbnail
npm run render:crow   # The Scarecrow Counts (also sound:crow, cover:crow)
npm run sound:meal && npm run render:meal && npm run vhs:meal   # THE LAST MEAL; its edit is src/meal/cuts.json
npm run sound:bus && npm run render:bus && npm run vhs:bus   # THE LAST BUS; its edit is src/bus/cuts.json
npm run sound:floor && npm run render:floor && npm run vhs:floor   # FLOOR 13; its edit is src/floor/cuts.json
npm run sound:viral && npm run render:viral && npm run vhs:viral   # the 57 s viral cut; its edit is src/crow/viral.json
npm run vhs:crow      # the worn-VHS version of it (scripts/vhs.py; needs opencv-python-headless)
```

Set `CHROME=/path/to/chrome-headless-shell` to use an existing browser.
Review sheet: `npm run stills -- 16x9 26 38 12 4 640` or `npm run stills -- Bed-9x16 0 90 24 8 270` (format, start s, end s, frames, columns, thumb width).

| File | What it holds |
|---|---|
| `SCRIPT.md` | The story, scene by scene |
| `src/Film.tsx` | `CUTS`: scene order and lengths; grain and vignette |
| `src/lib/ik.ts` | Two-bone IK, multi-joint FABRIK limbs, inked limb and hand drawing |
| `src/lib/human.ts` | Human rig; `walk`, `run`, `crawl`, `idle`, `cower`; scarf; cast shadow. `mut` 0 to 1 transforms him |
| `src/lib/creature.ts` | Four-limbed crawler (floor or ceiling), reaching limbs, staccato timing |
| `src/lib/head.ts` | Faces: turn, gaze, blink, fear, mouth, jaw, mutation |
| `src/lib/stage.ts` | Camera, parallax, shake, light map, fog, dust, soft shadows |
| `src/lib/paint.ts` | House, facades, trees, cobbles, windows, boards |
| `src/Bed.tsx` | Scene order and lengths for Don't Look Under the Bed |
| `src/bed/cast.ts` | Daniel, the woman, the tenant, the phone, pale arms and feet |
| `src/bed/set.ts` | The one bedroom, and the view from beneath the bed |
| `src/bed/first.ts`, `second.ts` | Scenes 1-4 and 5-8 |
| `src/Swing.tsx` | Scene order, lengths and grade for The Empty Swing, plus its thumbnail |
| `src/swing/cast.ts` | The man, the girl, the doll, the other children, the jogger |
| `src/Crow.tsx`, `src/crow/` | The Scarecrow Counts: scenes, the scarecrows and the driver, the field, car, maze and farmhouse |
| `src/swing/set.ts` | The playground, the swings and the memorial |
| `src/swing/scenes.ts` | Scenes 1-8 and the thumbnail shot |
| `scripts/synth.py`, `swing_sound.py` | Shared sound kit, and the cues for The Empty Swing |
| `scripts/bed_sound.py` | Every sound cue, timed to the scenes; move a cue here if you retime a scene |
| `src/scenes/*` | Blocking, camera and light cues per scene |

Walk, run and crawl cycles are driven by distance travelled, so planted feet do not slide.
Camera values written as `V(g, horizontal, vertical)` frame each format separately.
Remotion is free for individuals and small companies; larger companies need a licence (remotion.dev/license).
