# Stickman Chronicles — Style Prompt

Made from a blank page; techniques from Halftone Dossier (halftone-dossier) in Lemo-Opuscar.
Default size: 1080×1920.

> A comic page that comes alive: round-head stickmen fight and gag inside a bordered poster, drawn in thick ink and printed on cream paper with purple and orange plates that never quite register, halftone dots, speed lines and WHAM!/POW! bursts. Smooth animation; every hit freezes for four frames.
> References (grammar only): vintage comic-book and pop-print posters (halftone shading, off-register colour plates, SFX bursts); stick-figure fight animations (expressive faces on minimal bodies). Copy no character, panel layout, lettering or artwork; never name them in the film.

## 1. Essence, and what it is not

- **A printed comic poster in motion.** One tall frame with a bordered title bar at the top; the page is paper, never glass or glow.
- **Ink first.** Every figure and object has a heavy black-violet key line; colour is printed behind it, offset.
- **Stickmen with big faces.** Bodies are single thick curves; all the acting is in the face (snarl, stare, daze) and the pose.
- **One hit per beat.** Anticipation, a four-frame freeze on contact, a stamped SFX word, a fall, a landing.
- **Not** Halftone Dossier (no case-file apparatus), not Stick-figure Explainer (faces and fighting, not a diagram), not Pop Art (onomatopoeia and acting characters are the point), not a smooth cel cartoon (the print always shows).

## 2. Materials & rendering

- **Canvas 2D, no WebGL.** `demo/index.html`, one rig drawn three times per figure: orange rim plate (offset +26, −14, line ×1.35), purple shadow plate (offset −30, +20, line ×1.5), both `multiply`, then the ink key (line 18 px at 1080 wide) with a paper-filled head.
- **Figure rig.** Neck → spine curve → hip; each arm and leg is one quadratic curve; hands are four fanned finger strokes; shoes are fat short strokes. Poses are keyframed dictionaries interpolated number by number.
- **Faces** (all ink on the paper head): *angry* — wedge brows, small hard eyes, frown lines, a wide D-shaped snarl with two rows of teeth; *shock* — flung brows, one big and one huge eye with tiny pupils looking up, open red mouth with tongue; *calm* — dot eyes, flat mouth; *dazed* — X eyes, wavy mouth, three stars circling.
- **Halftone**: rotated dot grids (step 13–22 px, never smaller) clipped to shapes: head shading on the shadow side, sky glow, buildings, rubble. Dots are drawn in page space; no gradients.
- **World**: dusty lavender sky with cream dots, lavender skyline with ink windows, tan ruined wall with cracks, cracked slab and rubble ground. Flat fills with ink edges.
- **Speed lines**: thin ink wedges converging on the action, lengths scaling with a 0–1 amount; drawn behind the figures.
- **SFX bursts**: a jagged starburst (two layers: cyan, yellow) with an ink edge, and the word in Bangers: red fill, ink stroke, yellow offset shadow.
- **Paper**: cream, fine grain specks multiplied over everything; a black frame line around the whole page.

## 3. Colour logic

- Paper `#eee3c8`, ink `#14101a`. Plates: purple `#6b3fa0`, orange `#f06a2a`. World: lavender `#b7a6c8`, tan `#c9b48f`.
- **Red `#e0432c`, yellow `#f2c844`/`#f2a62b`, cyan `#3fb0c8` only inside SFX bursts** (and the open mouth).
- Flat inks only; tone is dot size and overprint. At most these inks plus paper.

## 4. Type & subtitles

- **Title bar**: Anton 96 px, ink with a purple offset shadow (+7/+7, multiply), in a paper box with a thick ink border at the top.
- **SFX**: Bangers 150 px, tilted −8°…−10°, in a burst.
- **Caption pill**: Anton 80 px, paper on an ink rounded pill with a purple offset shadow, bottom centre; pops in with overshoot and holds ≥ 1.8 s. Used for end cards and story lines.
- No voice; the pill is the only text besides SFX.

## 5. Motion quality

- 24 fps, smooth eased motion (ease-in on attacks, ease-out on recoveries).
- **Freeze-and-slam**: on contact, animation time stops for 4 frames; the SFX word stamps in (2.6× → 1× in 0.1 s, then a damped bounce), a ≤ 0.5 flash for 3 frames, shake with quadratic decay (10–14 px) and a 4–6 % punch-in.
- Faces change at story beats (calm → shock → dazed).
- Everything enters with overshoot; nothing fades. No line boil.

## 6. Camera grammar

2D camera over a flat page: slow push-in (≈ +0.4 %/s), punch-in with a small tilt on each hit, shake. No glides, no dissolves. The title bar, caption pill, flash and frame stay fixed on screen.

## 7. Sound palette

- Foley: whoosh into attacks, kick + snare slam on contact, a falling slide while a figure flies, a landing thump, boings for daze.
- Score: a soft kick pulse on the run-up, brass-like stabs on hits and the end card, a crash tail. No voice.
- Mix: SFX ahead of the music, soft-clip master, −14 LUFS, true peak ≤ −1 dB.

## 8. Native moves

- **The freeze-and-slam** (signature): contact, 4-frame hold, SFX word slams, flash, shake. *Fits:* any impact, a punchline, a reveal.
- **Dot density = emotion**: halftone crowds the edges for tension, blooms for joy.
- **Face swap**: calm → shock → dazed on the beat of the hit.
- **Speed-line burst**: lines grow in on a run-up and explode out on contact.

## 9. Pitfalls of the medium

- **Fonts must load first** (Anton, Bangers) or the title and SFX measure wrong: preload both before `READY`.
- Dots smaller than ~13 px alias after encoding.
- A 100 % white flash reads as a dropped frame: cap at 0.5.
- Limbs from the same hip cross when poses interpolate far apart: keep neighbouring keyframes close in form, and keep a landing figure clear of the thrown one.
- Plates behind a figure must be drawn before its key line; SFX bursts go between the figures so the hit reads.
- Too many inks lose the print feel.

## 10. Engine

Everything lives in [`demo/index.html`](demo/index.html) (helpers, `dots`, `figure`/`face`, `sky`, `burst`/`sfx`, `track` pose interpolation, `render(t)`). `demo/music.py` synthesizes the foley and score; `demo/build.sh` renders and masters. Techniques: Halftone Dossier (`$LIB/styles/halftone-dossier/`), see [DEMO.md](DEMO.md).

## 11. Variation space

You decide the fighters (colours of their plates, one extra local colour), the world (ruined city, rooftop, dojo, playground), the gag or story, the number of beats and the ending. The look, rig, hit grammar and bursts stay.

- Structures: **a duel in three rounds** (each ends on a bigger SFX); **a chase** ending in a pile-up; **a training montage** where each failed move is stamped.
- Openings: **the title bar alone** on paper, the world prints in; **a close-up of one face** before the pull-out.
- Endings: **a caption pill gag** ("ROUND 2"), **the loser's stars** fade into the next title, **the hit lands on the frame** and cracks the border.

How the demo was made: [DEMO.md](DEMO.md). Read it after your treatment exists.
