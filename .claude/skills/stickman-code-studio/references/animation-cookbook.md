# Animation cookbook (all in `scripts/engine.js`)

Everything is a pure function of time `t`, so renders are deterministic and frame-accurate.
Pattern: `SCS.clip(start, dur, (t, u) => { bg(); /* world */ fig(...); /* props, fx */ })`. `u = t - start`.

## Stick-figure poses — `fig(x, groundY, {...POSE.name(t)})`
`idle · walk · run · jump(t, period) · wave · dance · cheer · point(t, dir) · think · coverEars · shrug · flip(t, period)`
- Options: `la/ra` (left/right arm `[upper, lower]` angles, 0 = down, π = up), `ll/rl` legs, `lean`, `lift`, `tilt`,
  `look:[x,y]`, `mouth` (0 flat, 1 smile, 2 open), `brow`, `sc` (scale), `flip` (−1 faces left).
- `fig()` returns `{lh, rh}` hand positions → attach props (bomb, baton, flask) to hands.
- Walking across: `x = lerp(x0, x1, seg(u, a, b))` and `POSE.walk(u)`; flips: wrap in `SCS.spin(x, y, angle, () => fig(...))`.
- Easing: `sm(seg(u,a,b))` smoothstep; squash/stretch via `sc`; anticipation = a 0.2 s lean opposite to the move.

## Effects — `FX.*`
`ball` bounce/squash · `spinner` · `blob` morph · `cube` 3D wireframe · `typewriter` · `wave` audio bars · `pulse` radar ·
`draw` SVG-style path reveal · `flipcard` · `glitch` text · `starburst` · `qmark` · `stagger` grid · `clock` · `trail` · `flash`

## Particles — `burst({t0,cx,cy,kind,n,r,life,g,cols,seed}, t)`
kinds: `ring · flower · heart · willow · peony`. Deterministic per seed. Use `r` for final radius, `g` for sag (willow ≈150).
For shells: draw a rising head + `FX.trail(points)`; sync the burst `t0` with a `pop`/`boom` SFX.

## Camera & transitions
`SCS.cam({zoom,x,y,shake,t}, () => {...})` — push-in, tilt (change `y`), pull-back, shake on impact.
Cut with a 3-frame darken (automatic at clip joins; disable with `window.SCS_JOIN=false`). Match-cut through shared pose/prop.
For 9:16 stage vertically (depth, rising reveals, stacked motion); for 16:9 stage left→right with lateral tracking.

## Pacing rules of thumb
- A visible change every 2–3 s; three beats per 10 s (set-up 0–3, escalate 3–7, climax/transition 7–10).
- Flash → delay → boom for light/sound physics; chimes on discrete changes; whoosh before reveals.
- Never leave the figure idle: breathing (`idle`) is the minimum; give each beat a concrete action.
- Captions: ≤3 words/chunk in 9:16, ≤6 in 16:9; they auto-fit and never overlap.
