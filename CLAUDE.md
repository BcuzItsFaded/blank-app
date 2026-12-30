# Silhouette horror shorts (`keep-it-lit/`)

The owner wants this engine kept for more short films like the existing ones: the same kind of monster, a different scary story each time.

- Start a film from `keep-it-lit/src/shots_template.js` and `keep-it-lit/soundtrack_template.py`; build with `keep-it-lit/make.sh`.
- Keep the look: black silhouettes, backlight, fog, a limited palette (one main colour family and one accent per film).
- Keep the monster: `creature()` in `src/puppets.js` (long many-jointed limbs, branches growing from it, eyes and mouth as holes the light shines through). It moves in holds and snaps (`jerk()`); people move smoothly.
- Each film is its own story. Don't continue the Keep It Lit plot unless asked.
- Check still frames before a full render: `EP=_<name> node render.mjs stills out 1 3 5`.
