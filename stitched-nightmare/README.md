# Loose Thread: a stitched nightmare

A silent stop-motion-style horror short, about 33 seconds, built with Remotion, React, three.js, Canvas and SVG. The story is in [SCRIPT.md](SCRIPT.md).
24 fps composition, with every puppet, thread, camera and transition moving "on twos" (12 poses a second).

    npm install
    npm run studio          # preview and scrub
    npm run render          # 1080x1920  -> out/stitched-nightmare-9x16.mp4
    npm run render:wide     # 1920x1080  -> out/stitched-nightmare-16x9.mp4
    npm run sheet -- out/sheet.jpg 0.4 v 20 90 166    # contact sheet at these steps (v = 9:16, w = 16:9)

Finished shots are kept in `.cache/`. To redo only some of them:
`node scripts/render.mjs StitchedNightmare-9x16 out/film.mp4 run,chest`. `JOBS=3` renders three shots at once. Set `CHROME` to
use a particular browser and `GL=angle` to use a GPU.

| Where | What |
| --- | --- |
| `src/timeline.ts` | Shot order |
| `src/shots/` | One file per scene: blocking, acting keys, lights and both camera framings |
| `src/rigs/Girl.ts` | The doll. Every control is a field of `GirlPose` (hands, feet, blink, gaze, button spin, mouth, brow, skirt, unravel) |
| `src/rigs/Mender.ts` | The creature, wound from 64 strands; `build` assembles it and `open` splits its face |
| `src/rigs/Limb.ts` | Stuffed limb: bending, joint wrinkles, sewn seam, unravelling |
| `src/rigs/Bedroom.ts`, `Corridor.ts` | Miniature sets, portraits, the crawling hand |
| `src/engine/textiles.ts` | Procedural burlap, cotton, felt, patchwork, cardboard and yarn |
| `src/engine/geo.ts` | Re-posable tubes, stitches, buttons, stray fibres, thread physics |
| `src/engine/post.ts` | Depth of field, contact shadows, grade, grain |
| `src/overlay/Transitions.tsx` | SVG transitions: unravelling knit, torn felt, sewn cloth |

No audio track, text or external assets are used; everything is generated in code.
