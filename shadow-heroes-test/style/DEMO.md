# «Last Light»: how the demo was made

One example among many. Don't reuse its story, arc, shots, props or timings.

A 29-second film at 1920×1080 and 30 fps. Seven characters, two camps, one clash.

## Story

At night, in a ruined city, two camps face each other across a split sky: four heroes (a blue hooded leader, a violet hooded mage, a yellow-goggled technician, an orange fire-head) and three villains (a crowned king in a crimson cape, a skull-masked reaper, a green-goggled chemist with a vial). Eyes light one pair at a time. The leaders each charge a power, the camps raise theirs, and when the two beams meet the picture freezes for a beat. After the shock, the hero is left standing.

## Shots

| Time | Shot | What shows |
|---|---|---|
| 0.0–6.0 | wide standoff, slow push | both camps in place; eyes ignite one by one (0.9 s to 2.9 s); the fire-head's head flames build; the sky split between blue and red |
| 6.0–10.5 | hero, low angle, push | the blue hero charges an orb (7.0 s), flares, raises it (8.9 s) |
| 10.5–15.0 | the king, low angle, push | the king points, raises a red orb (12 s); the reaper casts; the chemist lifts a glowing vial |
| 15.0–19.0 | the team, slow pan | the mage casts violet, the fire-head raises a burning fist, the technician zaps yellow |
| 19.0–23.6 | wide clash | drum roll, both leaders hurl beams; at 20.6 s the hit-frame: freeze, white flash, shock ring, then stagger and rise |
| 23.6–29.0 | the one still standing, push | the hero in the dust; fade to the title SHADOW HEROES |

## Palette, type, score

Heroes: rim #4AA8FF, cloak #1D5AE6, violet #B46CFF; villains: rim #FF2E45, cape #8E0F1F; powers: fire #FF8A1F, goggles #FFD23A, toxic #7DFF3A. Title in Lilita One (160 px). The score is synthesised in `mix.py`: a D-minor drone, taiko on every cut, a roll into the clash, bells and growls for each camp's eyes, a riser before each big power, a near-silent hole for the freeze, then a sub boom.

## Build notes

- `demo/index.html` draws every frame with `render(t)` (Canvas 2D, no images). `window.EV` lists the sound cues (cuts, eyes, charges, beams, the hit); `events.mjs` exports them to `events.json`.
- The pose timeline `TL` and the spring simulation run from t = 0 at a fixed step, so renders repeat exactly. The hit-frame is a second clock: `tA(t)` holds at 20.6 s for 0.30 s while `t` runs on, so the sky, clouds, embers and the flash keep moving.
- `demo/build.sh` renders events, 870 frames at 30 fps (3 workers), the mix, the master (−14 LUFS) and the poster, then runs the reading-time check on the title.
- Which file draws what: the rig and look: `index.html` (`joints`, `drawFigure`, costume functions); powers: `orb`, `flames`, `beam`, `drawFx`; world: `drawSide`, `buildSkyline`, `buildClouds`, `rock`; sound: `mix.py`.
