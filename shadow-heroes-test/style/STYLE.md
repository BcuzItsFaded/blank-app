# Shadow Heroes — Style Prompt

Made from a blank page; techniques from Stick-figure Explainer (stick-explainer) in Lemo-Opuscar.

> Jet-black round-headed stick people with glowing eyes and one costume piece each, rim-lit in the colour of their side: cold blue and violet for the heroes, crimson for the villains. They stand on rubble in front of a night city under a sky split in two. The camera sits low; powers flash, and on the big impact the world freezes for a beat while the sky keeps moving.
> References (grammar only): a hero-versus-villain group portrait in stick-figure comics (black bodies, white glowing eyes, neon rim light, a split blue/red sky); fighting-game character-select art; neon-sign glow. Copy none of their characters, layouts, typefaces or music; never name them in the film.

## 1. Essence, and what it is not

- **The figure is a black shape with lit eyes.** A round head and even-weight limbs, solid black, no mouth, no nose, no inner detail. The only things that read on the face are two slanted, glowing eyes.
- **One costume piece says who they are.** Hood, crown, goggles, flames, skull mask, cape, lab coat or a vial: one big idea per character, never a full outfit.
- **Light is the outline.** Every figure and rock is edged in a glowing rim of its camp's colour; the rim is how you tell sides apart in a crowd.
- **Two camps, one world.** Heroes live in blue and violet, villains in crimson. The sky, moon, city haze and rock edges blend from one to the other across the middle of the frame.
- **Power is a coloured glow in the hand.** Orbs, flames, beams and sparks are additive light in the character's own colour, never a texture.
- **The hit-frame.** On the big impact, figures, beams and debris stop dead for about 0.3 s, a white flash and a shake land, and only the sky, clouds and embers keep moving.

Not Stick-figure Explainer (no paper, no one accent, no hand-holding logic; these figures act and fight), not Silhouette Rhythm (many colours of rim light, faces with eyes, no beat-locked sunset), not Neon Tubes (solid black bodies, a world with ground and sky, not only light lines), not a painted comic (it is flat shapes and light, not brush texture).

## 2. Materials & rendering

- **Canvas 2D, all in code.** No images, no WebGL. Deterministic: `render(t)` draws any second.
- **Figure** (technique from Stick-figure Explainer): a skeleton (hip, curved spine, two-bone arms, two-bone IK legs on fixed feet, a head that turns about the neck) drives one quadratic curve per limb with the joint as control point (k ≈ .8). One line weight: limbs ≈ 0.052 of the figure's height, torso ≈ 0.065. The head is a solid disc, radius ≈ 0.17 of the height, so heads are big.
- **Rim light**: each body stroke is drawn twice, first in the camp colour at about 1.34× width with a shadow blur of ≈ 20 px (scaled with zoom), then in near-black (#07060C) at full width. Head disc: black fill, a 1.4 %-of-height rim ring with glow.
- **Eyes**: two ellipses, tilted ±0.36 rad so the inner ends sit lower (angry), pale tint of the camp colour with a white core and a coloured glow. Unlit eyes are a faint thin line. Ignition pops: overshoot, then settle.
- **Costume pieces**: flat fills with a thin rim line; cloaks and coats are a gradient from the cloth colour to near-black at a torn zig-zag hem; hoods are a dome behind a black face disc; the crown is five silver spikes with a red gem; goggles are two lens rings on a strap, the lenses carrying the glow; the skull is a pale mask with glowing red sockets; flames are additive tongues in layers.
- **Powers**: additive ('lighter') radial glow with a white core and a ring of jagged, noise-driven arcs; beams are three passes (wide soft, coloured, white core) along a jittered polyline.
- **World** (back to front): sky gradient and stars; a moon per camp (pale blue left, blood red right) with a soft halo and craters; two drifting cloud layers (dark blobs with a lit top edge); a far skyline with a tower in the middle; a near skyline; the ground plane; back rocks; the figures; small rocks in front of their feet; far-foreground boulders that move faster than the camera. Windows are small warm, pink and cyan squares; haze rises from the skyline base in the camp colour.
- **Two skies**: the blue camp and the red camp are each drawn in full and blended with a horizontal soft mask (about 720 px wide) whose centre follows the camera, so each shot has the sky of the side in focus.
- **Rocks**: dark flat polygons (#14121C) with a light top gradient, one hard crack line, and a glowing rim along the upper edge in the colour of the side they stand on (blue at x < 0, red at x > 0, a mix near the middle).
- **Embers** drift upward as additive dots in the colour of the side they are on. A soft vignette (≈ 45 % at the corners) and nothing else in post.

## 3. Colour logic

- **Ground**: near-black. Figures #07060C, rocks #14121C, ground fading to #06050A.
- **Heroes' camp**: blue rim #4AA8FF, cloak #1D5AE6, violet rim #B46CFF, violet cloak #5B2BB8. Sky from #050A24 over #1A3A8C to a violet horizon.
- **Villains' camp**: crimson rim #FF2E45, cape #8E0F1F, skull rim #FF5A6A. Sky from #1C040C over #7E1230 to a rose horizon.
- **One power colour per character**: fire orange #FF8A1F, goggle yellow #FFD23A, toxic green #7DFF3A, plus the camp colours above. A power, rim light and eyes of one character share that colour; two colours never mix on one figure.
- **Whites** are only for eye cores, beam cores and flashes; never a large white area except the impact flash.
- The brightest values belong to eyes, power glows and the impact; everything else stays dark so the glow reads.

## 4. Type & subtitles

- **One face**: Lilita One (OFL, in `core/fonts/`) for the title and any caption; Fredoka for small lines; a rounded CJK sans (≥ 34 px) for Chinese when the film needs it.
- **Title**: all caps, 140–170 px, centred on the end card, a gradient from the hero blue through near-white to the villain red, with a soft violet glow, and a thin blue-to-red rule under it. This is the one centred text in the style.
- **Captions and subtitles**: bottom-left, 40–52 px Lilita One in cream (#F2ECE4) with a thin dark stroke, one line, no box, never over a face. Hold ≥ max(1.8 s, speech + 0.6 s).
- Arrival: the title fades in over ~0.5 s with a small rise; nothing flies in, wipes or spins.

## 5. Motion quality

- Render at 30 fps or higher, deterministic. Every pose change goes through damped springs (hip fast, upper arm medium, forearm slower, head loosest) integrated at a fixed 1/240 s step from t = 0, so forearms arrive late and overshoot slightly.
- **Pose, hold, snap.** Characters hold a pose and change it on an action beat; between beats they breathe (a ±0.4 % height bob). Never constant fidgeting.
- **Eyes ignite** with a short overshoot flash; they flare again when their owner uses a power.
- **Powers charge** over 0.7–1.2 s (the orb grows with an ease), hold, then release; a beam grows from the hand along its path.
- **The hit-frame**: at the impact, the animation clock holds for ≈ 0.3 s while the real clock runs: figures, beams, debris and the shock ring pause; clouds, stars and embers keep drifting. Then a camera punch (≈ +11 % zoom, 0.28 s decay), a shake (≈ 26 px, 0.35 s decay), a white flash (≈ 0.45 s decay) and a shock ring with debris.
- After the hit, characters stagger (lean back, arms swing), then rise through springs.
- What never moves: the title, once it has settled.

## 6. Camera grammar

| Move | What it expresses | Can serve |
|---|---|---|
| Wide standoff, slow push | two sides, tension | an opening; a face-off before a fight |
| Low-angle close on one figure, slow push | a character's moment of power | an introduction; a charge; a threat |
| Slow pan across a team | who stands together | a team gathering their powers |
| Wide clash, small push, then the punch | the two forces meeting | a collision; a decision |
| Held close on the survivor | what remains | an ending; a quiet after |

Keep the horizon low: the ground sits in the lower fifth of the frame and heads fill the upper two thirds, with foreground boulders overlapping the feet. Cut on a beat or a hit; no wipes, spins or zoom-blurs. Layers move at different speeds (sky slowest, rocks in front fastest) so a push-in reads as depth.

## 7. Sound palette

- **Bed**: a D-minor drone (D1 with its octave, A1 and F2) that swells with the story and drops out entirely on the hit-frame.
- **Heroes**: cold, glassy: high sine shimmer on D5–F6, a bell for each eye ignition, bright rising whooshes for charges.
- **Villains**: heavy, low and distorted: a saturated 50–100 Hz growl, a low thud for each eye ignition, charges that climb from sub-bass.
- **Taiko** on every cut; a taiko roll that accelerates into the clash; a riser (noise swept upward) before each big power.
- **The hit-frame**: nearly all sound cuts to near-silence for the freeze, leaving only a thin high ring and a breath of air; then one huge sub boom with crash and a rumbling tail, and small debris ticks.
- Foley: a soft crackle bed for flames, a rising sine sweep for a beam, short noisy zaps for the goggles, a glassy blip for the vial.
- Voice, if the film has one: a low, calm narrator, compressed, ≈ 10 dB above the music, with the music ducked under it. −14 LUFS, true peak ≤ −1 dB.

## 8. Native moves

- **Eyes on.** In the dark, one pair of eyes lights up, then the next, side by side along each camp. *Fits content like:* an introduction of a cast; a gathering; a roll call.
- **The charge.** A hand pulls back and an orb of the character's colour grows in the palm, arcs crawling around it, the eyes flaring. *Fits content like:* a hero's moment; a threat; a decision made.
- **The standoff.** Two camps face each other across the frame, the sky split between them. *Fits content like:* any conflict; a rivalry; a choice between two sides.
- **The hit-frame.** Beams meet; the whole picture freezes for 0.3 s with a white flash, the sky still moving; then the shock. *Fits content like:* a collision; a turning point; a reveal.
- **The one still standing.** After the shock, a single figure is left in the dust, the camera pushing in. *Fits content like:* an ending; a cost; a promise.

Our demo uses *eyes on* for the opening, *the standoff* as its first wide shot, *the charge* for each camp's leader, *the hit-frame* at the clash, and *the one still standing* for the close. A new film spends them in its own order: for instance, a mystery can open on one pair of eyes in the dark, and a tragedy can end on the empty space where a hero stood.

## 9. Pitfalls of the medium

- **Floating shoulders.** The shoulder sits on the spine near its top (≈ 86 % of the way up), never above the neck, or arms grow out of the head.
- **Polyline limbs.** Use one curve per limb with the joint as control point; straight segments read as broken sticks.
- **Detached heads.** The head only rotates about the neck; it never slides off.
- **A second colour on a figure.** If a character's rim, eyes and power drift into two hues, the two-camp read is lost.
- **Washed-out eyes.** Vignette, bloom or overlays over the eyes grey them. Keep the vignette light and the eye cores pure white.
- **Flat flame boxes.** Flame tongues that all start on one line add into a white rectangle. Narrow the tongues, keep their base alpha low, and draw head flames behind the head disc.
- **Too many glows at once.** More than about three powers at full strength turn the frame to mush. Stagger them; let one charge at a time unless it is the clash.
- **A dead hit.** If the freeze does not also cut the sound, the impact feels like a lag. Cut the sound with the picture.
- **Fake painting.** Do not paste textures to imitate illustration; keep shapes flat and let light do the work.
- **Cast overload.** More than seven figures on screen and the frame reads as a crowd; give a shot one or two heroes in focus.

## 10. Engine

- `demo/index.html`: the whole engine in one file. `CAST` (who is on stage, their camp colour and costume piece), `POSES` and the `TL` timeline (per-figure pose changes), `simulate` (springs at a fixed step), `joints` and `ik` (the rig), `drawFigure` with `drawCloak`, `drawHood`, `drawCrown`, `drawCapeBack`, `drawEyes`, `drawGoggles`, `drawSkull` (the look), `orb`, `flames`, `beam` and `drawFx` (powers and the clash), `drawSide` with `buildSkyline` and `buildClouds` (the two skies), `rock` (rocks), `cam` and `tA` (camera and the hit-frame clock), `frame` (the layer order).
- `demo/mix.py`: the score and foley, all synthesised with `core/audio/sfx.py`.
- Technique base: [Stick-figure Explainer]($LIB/styles/stick-explainer/STYLE.md) for the rig; rim light from Silhouette Rhythm and glow from Neon Tubes.
- Minimal example of something not in the demo: add a character `{id:'scout', x:-100, S:.7, gy:790, face:1, rim:'#4AFFD0', eye:'#EFFFFA', piece:'goggles', ph:.5, on:2}`, give it a `TL` timeline, and an `orb` or `flames` call in `drawFx` keyed by its id.

## 11. Variation space

The agent decides the story, who the characters are and what each one's power means, the structure, the camera path and the pacing. Keep the black bodies with glowing eyes, the camp colours with rim light, one costume piece per character, and the hit-frame as the single biggest beat.

- **Three structures**: a rivalry that builds to one clash; a heist where a single hero sneaks past a sleeping villain camp and trips the alarm (the hit-frame is the alarm); a countdown of five heroes joining one by one, ending in the standoff.
- **Three openings**: one pair of eyes in the dark, then the others light along the line; a wide standoff already in place; a close on a villain's crown before the camera pulls back to the whole camp.
- **Three endings**: the survivor in the dust; both camps lowering their powers and lit by the same sky; a single power orb floating up into a sky that has turned the other camp's colour.

---

How our demo was made (story, shots, score, build): [DEMO.md](DEMO.md).
