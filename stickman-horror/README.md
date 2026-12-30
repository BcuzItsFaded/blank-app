# Distorted Stickman Horror (Remotion)

Everything is drawn in code: no image, video or audio assets.

```bash
npm install
npm run studio        # preview and scrub
npm run render:16x9   # 1920x1080, 30 fps
npm run render:9x16   # 1080x1920, 30 fps
```

Set `CHROME=/path/to/chrome-headless-shell` to use an existing browser.
Review sheet: `npm run stills -- 16x9 26 38 12 4 640` (format, start s, end s, frames, columns, thumb width).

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
| `src/scenes/*` | Blocking, camera and light cues per scene |

Walk, run and crawl cycles are driven by distance travelled, so planted feet do not slide.
Camera values written as `V(g, horizontal, vertical)` frame each format separately.
Remotion is free for individuals and small companies; larger companies need a licence (remotion.dev/license).
