---
name: stickman-animation-studio
description: Animation studio for the hooded steel-mask stickman in a golden gothic throne-room style. Writes a beat sheet, builds a code-drawn canvas scene, and renders widescreen and vertical 9:16 MP4s with synthesized sound effects. Use when the user wants a new animation, episode, short or scene with this character or in this style.
---

# Stickman Animation Studio

Every scene is one self-contained HTML file. It draws each frame from a time `t` with `window.renderFrame(t)`, so Playwright captures it frame by frame and ffmpeg encodes it. No image generators are needed and the results are deterministic.

- `templates/scene.html`: the reference scene, a 22s throne-room episode. **Always start a new scene by copying it.**
- `templates/cues.json`: the sound cue sheet for that scene.
- `templates/episode_vertical.html`: a full 3-minute 9:16 explainer (18 scenes, captions, sfx cues) built on the v2 character rig. **Start explainers and any scene with many characters from this file.**
- `templates/rig.js`: the v2 character rig on its own (jointed arms and legs, walk cycles, faces, costumes, props). Paste it into a scene to reuse it.
- `scripts/capture.js`: renders frames, or spot-check stills.
- `scripts/sfx.py`: builds a WAV from a cue sheet (offline, free).
- `scripts/render.sh`: produces the final `<name>.mp4` (16:9) and `<name>_vertical.mp4` (9:16) with sound.

## Workflow

1. **Beat sheet first.** Confirm a short timeline with the user: length, beats with timestamps, setting, and format. The default is both 16:9 and 9:16. Keep a beat to at least 0.6s and leave about 1.5s at the end for a fade or a pose.
2. **Copy the template** to `animation/<name>.html`. Change only what the story needs:
   - `LOOP`: total seconds.
   - `TL(t)`: the timeline. Each beat is an `ease((t - start)/dur) - ease((t - end)/dur)` envelope from 0 to 1. Add new fields here and read them in the draw code.
   - `drawStickman`: poses come from blending arm angles (`lerp(rest, target, k)`), the walk from `T.dy`/`T.lift`, and the glow from `eg`.
   - `drawBG`: the static set. For a new location, replace the set pieces but keep the palette, hatching, grain and lighting passes.
   - Effects in `renderFrame`, drawn in camera space: orb, projectile, burst, green wash.
3. **Spot-check before the full render:** `node scripts/capture.js animation/<name>.html <work>/t 0 "" "1,5,9,13"`. Tile the stills into a grid with PIL and look at them. Check that the pose reads clearly, that nothing important is cut off, and that the effects don't wash out the frame. Fix problems, then check again.
4. **Write the cue sheet:** copy `templates/cues.json` and line each cue up with a beat in `TL`.
5. **Render:** `bash scripts/render.sh animation/<name>.html <secs> <cues.json> animation/<name> <scratch dir>`. Run it in the background, because a 20s scene takes several minutes. Then pull one frame from the vertical video to check the framing.
6. **Deliver:** send the MP4s with SendUserFile and commit them. Tell the user plainly which parts you checked as stills and that you couldn't listen to the audio.

## Style rules (keep these consistent)

- **Character:** thick black ink outlines (`INK #1a1209`, 6–7px). The green hood (`#4b8a35`→`#244c1a`) has fold lines and a rim highlight. The steel mask has a gradient (`#d4d4d4`→`#6c6c6c`), a center seam, a brow band, rivets with highlights, slanted black eye slits and a barred mouth grille. Gold clasps and a chain sit at the neck. The body, arms and legs are thin black sticks with gray ball hands and small black oval feet. The green cape shows a dark inner lining and always moves, with more wind during action.
- **Powers are green:** eye glow, orb, bursts and fire takeovers all use `rgba(120,255,100)` tones drawn with the `lighter` blend mode.
- **World:** warm gold and brown stone with hatching, gothic arches, green-and-gold banners with fleurs-de-lis, braziers, starry night windows, and god rays from above.
- **Finish:** a slow camera push and drift, a warm soft-light grade, a vignette, cross-hatching at the edges, boiling film grain, and black bars in 16:9 only (`?vertical` turns them off). Keep the character near frame center so the 9:16 crop works.
- **Motion:** every looping wave uses `wv(t, cycles)` with whole-number cycles, so loops stay seamless. Use `ease` for every move, never linear snaps. Give big moments camera shake and a held beat.

## Episode ideas in this style

- A new location: crypt, library, battlements, forge.
- Duels: a mirrored rival with a different color of power.
- Abilities: shield bubble, summoning, teleport smoke.
- Dialogue beats: add a caption box layer in `renderFrame`.

Ask before using paid generators, such as ElevenLabs voice or SFX. The built-in `sfx.py` is the free default.


## Character rig v2 (in `templates/rig.js` and `episode_vertical.html`)

`fig(c, t, opts)` draws one character each frame. Useful options:

- **Placement:** `x, y` (feet), `s` scale, `flip`, `alpha`, `rot` (rotates about the hip, good for falls and knockbacks).
- **Look:** `head` picks the face (`doom`, `emperor`, `steve`, `thor`, `tony`, `loki`, `hulk`, and more). The costume follows the head unless you set `outfit`. Add heads in `HEADS` and costumes in `OUT`.
- **Face:** `mood` (`angry`, `sad`, `scared`, `happy`, `smirk`), `talk: true` for a talking mouth, `look` for where the eyes point. Blinking is automatic.
- **Walking:** pass `walk: x / (30 * s)` so the walk phase follows distance travelled and the feet stay planted. `walkAmt` (0 to 1) blends between idle and walking. `walkTo(lt, a, b, x0, x1, s)` returns all of it, including `flip`.
- **Arms:** give an angle with `la/ra`, or an exact hand target with `lT/rT` (figure space, up is negative y). Arms bend with 2-bone IK. `stretch` makes Reed-style long arms.
- **Body:** `crouch`, `lean`, `tilt`, `hipX`, `stance`, `cape: [light, dark]`, `wind`, `drag`.
- **Props:** `acc: (c, leftHand, rightHand) => ...` draws something in the hands (`shield`, `hammer`, `spear`, a guitar).
- **Choreography helpers:** `kf(t, [[time, value], ...])` eases between keyframes, `pulse(lt, a, b)` gives a 0 to 1 envelope, and `SHAKES` lists camera shakes by time.

Keep the Doom character faithful: a thin black stick body, gray ball hands, the steel mask and the green hood and cape. Costumed characters use tube limbs. When you move figures, keep their feet above the caption zone (about y = 1500 in a 1080x1920 frame).
