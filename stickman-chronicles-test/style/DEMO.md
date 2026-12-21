# Demo: "The Kick" (6.2 s)

One example among many. Don't reuse its story, arc, shots, props or timings.

**Story.** A calm stickman stands in a ruined street. An angry one runs in from the left and kicks him; WHAM! The victim flies back and lands hard; POW!. He sits dazed with stars; a pill says TO BE CONTINUED...

**Timeline.** 0–1.2 s run-up (speed lines grow, whoosh, soft kick pulse) · 1.2 s contact, 4-frame hold, WHAM!, flash, shake, face calm → shock · 1.3–2.4 s victim flies (falling slide) · 2.4 s landing, POW!, thump · 2.9 s dazed face, stars, boings · 4.4 s caption pill and brass stinger.

**Palette and type.** As in STYLE.md §3–4. **Poses** are keyframes (`A0`, `A1`, hit `A`, landing `AL`; `V0`, `V1`, flung `V`) interpolated by `track()`.

**Files.** `demo/index.html` draws everything (page contract: `READY`, `DUR`, `render(t)`); `demo/music.py` writes `mix.wav`; `demo/build.sh` fetches fonts, renders the video (24 fps, 1080×1920), masters it with `core/render/mux.sh` and writes `test.mp4`, `test.jpg`.

**Notes.** Render takes about 15 s on software graphics (2D canvas only). The last pose after the hit keeps the thrown figure left of the landing one so limbs don't cross.
