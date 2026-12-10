# Style presets (code themes)

`SCS.setStyle(key)` switches the figure drawing grammar; `SCS.bg(kind)` draws the matching world. Switch per clip —
a style change is a *global* change, so confirm it with the user before rendering.

| Key | Style | Figure grammar | Default background | Best for |
|---|---|---|---|---|
| `s1light` | 1 Classic Light | hollow circle head, no face, black line body, no fill | flat pure white | explainers, concepts, diagrams |
| `s1dark` | 1 Classic Dark | same, white line on pure black | flat black | tech, mystery, night topics |
| `s2a` | 2A Studio Tech | red beanie + yellow shirt, dot eyes | white studio + faint perspective grid (`bg('studio')`) | product, UI, science-tech |
| `s2b` | 2B Cinematic | same character, full-colour scene | `night` skyline / any cinematic scene | stories, motivation, wonder |
| `s3` | 3 Prehistoric | white filled head, expressive eyes/brows, hide tunic | `prehistoric` earth tones | dark comedy, analogies |
| `s4` | 4 Cozy Storytelling | white head + white slim torso, dark limbs, expressive | `cozy` pastel room (change location per segment) | life stories, growth, education |
| `s5` | 5 Historical | white head + short neck, robe, mitten palms | `historical` colonnade | history explainers |

## Rules carried over from the Director skill (keep when coding)
- **Frozen character:** never change proportions, line weight or costume inside one video. `fig()` reads the style once.
- **Style 1:** monochrome figure; ≤3 accent colours, only on props/effects. Keep the head hollow, no fills on the body.
- **Style 2:** keep the beanie *smooth, no pom-pom*; Style 2A stays clean/minimal (no circuit textures, no clutter).
- **Style 3/5:** story-specific cast + props; separate historical fact from invented comic scenes.
- **Style 4:** each ~10 s segment gets a different recognizable location (`bg()` kind or your own); keep character/props/direction.
- **Palette:** name colours in ordinary words in the plan; use hex only in code.
- **No visible text in the *art*** unless asked; captions are a separate overlay layer (`captions()`), props use icon-only symbols.
- **Continuity:** end every clip on a pose/prop/direction the next clip opens with, and write that connection in the plan.

## Adding a style
Add an entry to `STYLES` in `scripts/engine.js` (`bg, ink, line, head, headFill, torso, shirt, beanie, neck, mitten, face, accents`),
add a background branch in `bg()` if needed, and render a contact sheet before using it.
