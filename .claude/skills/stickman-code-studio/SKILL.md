---
name: stickman-code-studio
description: "Make finished stickman videos entirely in code, with no video-generation service. Pick any of seven styles (Classic Light/Dark, Studio Tech, Cinematic, Prehistoric, Cozy Storytelling, Historical), plan a 5-stage hook-to-discussion script, then render a narrated, captioned MP4 from a deterministic canvas engine with a stick-figure pose library, fireworks and particle bursts, 3D, text and loader effects, camera moves and synthesized music and sound effects. Use when the user wants a stickman video, an animated explainer or an animation showcase made here, locally, from a topic, script or article."
---

# Stickman Code Studio

Topic → script → **code-rendered** stickman video (MP4) with narration, captions, music and SFX.
Everything runs locally: headless Chromium draws each frame, `ffmpeg` encodes, `numpy` synthesizes the sound,
`espeak-ng` speaks. Proven by a 60 s, 9:16 explainer ("How Fireworks Work", see `examples/fireworks/`).

Related skill: `directing-stickman-videos` writes storyboards/prompts for *generative* video models (Gemini Omni Flash).
This skill is the **code route** — use it when the user says "do it here", "with code", "no external tools", or generation hosts are blocked.
It reuses that skill's styles, 5-stage script engine and continuity rules.

## 1. Setup gate (ask once, in one message, then stop)
Collect what is missing; never pick silently, never re-ask what was given.
- **Source/topic** (or script/article)
- **Aspect ratio:** `9:16` (720×1280) or `16:9` (1280×720)
- **Style:** `s1light · s1dark · s2a · s2b · s3 · s4 · s5` — see [styles](references/styles.md)
- **Duration:** multiples of 10 s; default 60 s (6 clips)
- Optional: voice (default male espeak), sound (music on/off), CTA/ending question
A style, ratio or duration change after approval = redo the plan and re-approve.

## 2. Plan (show it, then wait for approval)
Write the proposal like Director's Phase A, shortened:
- Title, core message, hook. English VO ≈ 20–25 words per 10 s (≈ 140–150 for 60 s; espeak speeds up to fit 9.1 s/clip).
- **5-stage arc:** Golden Hook → Disrupt Assumptions → Unveil Insider Secrets → Ultimate Truth → Elevation + comment-driving question
  (Style 3/5 may end on an ironic payoff instead of a question).
- One table row per 10 s clip: purpose · scene · three beats (0–3 / 3–7 / 7–10 s, ≥4 devices: action, environment change,
  diagram/icon, particles/light, camera move, prop interaction) · VO line · SFX/music · **ending state that the next clip opens with**.
- Facts only from the source or well-established knowledge; flag what to double-check.
Do not code until approved.

## 3. Build (project folder)
```
cp -r <skill>/templates/project  my_video/        # project.json + clips.js
```
1. **`project.json`:** title, ratio, fps, duration, style, `lines[]` (VO with start times), `sfx[]` (`{t,type,gain,…}`), `music` (chords, swellAt).
   SFX types: `whoosh boom pop crackle chime tick stinger whistle sparkle boing thud swish click ding laugh_pop`.
2. **`clips.js`:** one `SCS.clip(start, dur, (t,u)=>{…})` per beat using the engine — poses, FX, bursts, camera.
   API cheat-sheet and recipes: [animation cookbook](references/animation-cookbook.md). Advanced reference: `examples/fireworks/scene.html`.
3. Sync visuals to audio: put `burst.t0`, flashes and prop hits on the same timestamps as the `sfx[]` entries.

## 4. Render & QA
```
python3 <skill>/scripts/make_audio.py my_video          # needs numpy + espeak-ng (apt-get install -y espeak-ng)
node    <skill>/scripts/render.js   my_video frames 2 12 25 41 58   # still frames → build/test_*.png
python3 <skill>/scripts/contact_sheet.py my_video      # build/sheet.png — LOOK at it (Read the image)
node    <skill>/scripts/render.js   my_video full      # → my_video/out/<title>.mp4  (24 fps; ~2 min per minute of video)
```
Always render a contact sheet of key frames **before** the full render and fix: clipped/overlapping elements, figure too small,
captions covering action, caption overlap, bursts off-screen, clip joins that don't connect. Run `full` in the background for long videos
(`run_in_background`), then verify with `ffprobe` (duration, streams). Report honestly what you looked at (stills, not every frame).
`playwright` and `ffmpeg` are pre-installed in cloud sessions; if `espeak-ng` is missing run `apt-get update && apt-get install -y espeak-ng`;
without it the video still renders with captions only.

## 5. Deliver
Tell the user the file path (`out/*.mp4`), length, ratio/style, what is synthesized (robotic espeak voice, generated music/SFX),
and what you did not verify. Offer: better narration (external TTS if the user supplies a key/host), a different style
(restyle = new approval), more clips, a vertical/horizontal re-cut, or publishing a preview page.

## Hard rules
- Deterministic: every visual is a pure function of `t`; no `Math.random()` (use `SCS.rng(seed)`).
- Frozen character & palette per video (see styles.md); one voice profile per video.
- No unsupported facts, statistics or quotations; separate real history/science from invented comedy.
- Keep generated art free of stray text; use icon-only props. Captions are the only on-screen words unless the user asks.
- Don't commit build output (`build/`, `out/`) unless asked; keep scripts in the project and never run untrusted downloaded code.

## Files
- `scripts/engine.js` — styles, backgrounds, figure + poses, bursts, FX, camera, captions, clip registry
- `scripts/make_audio.py`, `scripts/render.js`, `scripts/contact_sheet.py` — audio, frames→MP4, QA sheet
- `templates/project/` — runnable 14 s style-gallery starter (all seven styles)
- `references/styles.md`, `references/animation-cookbook.md`
- `examples/fireworks/` — the 60 s explainer implementation (advanced scene techniques)
