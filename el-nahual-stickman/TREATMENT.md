# EL NAHUAL — NEVER FOLLOW IT INTO THE DARK
**Format:** 2:17 (137 s), vertical 9:16 (1080×1920), 24 fps · **Style:** dark animated stickman horror, v2 "dressed" — stick-style figures with round heads and thin limbs, now in real clothes (sombreros, plaid shirts, hoodies, rebozo shawls, embroidered skirts, aprons, boots), with expressive faces, blinking, breathing, bent-knee walk and run cycles, and speech-synced mouths on the grandmother; moonlit/lamplit grading and rim-light per figure, adobe villages with a church, papel picado and marigolds, an ofrenda altar indoors, bloom, slow camera pushes, grain and vignette; yellow eyes remain the only supernatural accent · **Voice:** Kokoro (narrator `bm_george`; grandmother `af_nicole` whispered; the voice at the window `af_bella` dropped and layered with a low copy; the father `am_onyx` heard through a door) · **Score:** cello-section drones and hits, risers into impacts, heartbeat, stingers.

The pasted script is voiced word for word. The father's plea ("Please… let me in… Daniel… please…") and the closing laugh are the only lines added; both are described in the script as sounds ("begging to come inside", "distorted laughter").

## Beats (as built; times from `story.json`)
| Time | Scene | Picture | Sound |
|---|---|---|---|
| 0:00 | The warning | Moon, hill, village; a far figure drops to all fours; eyes in the grass; then doorways with long shadows — one shadow is a dog | wind, distant growls, bone crack, sting |
| 0:15 | The arrival | Dusk; a family reaches grandmother's house; shutters closed one by one; lamplight whisper; Daniel laughs, she does not | footsteps, latches, whisper, sting |
| 0:33 | The animal | Midnight bedroom; scratches appear on the glass; a black dog fills the window; its mouth opens | scratching, riser → impact, the voice |
| 0:51 | The transformation | Through the glass: legs twist, spine stretches, it stands; close-up on a human smile | bone cracks, creak, bass hit |
| 1:06 | The secret | Grandmother rushes in with a candle and pulls him away; "it steals the voices"; three knocks; two feet in the light under the door | whisper, heartbeat, knocks, father's voice, handle |
| 1:28 | Inside the house | Silence; something crawls across the ceiling; the candle drops; black; a scream; she is gone | silence, scrabbling, scream, abrupt silence |
| 1:41 | The escape | Daniel runs into the square; villagers step out, eyes glow, bodies twist into animals and close in | creaks, growls, cracks, riser |
| 1:58 | The final twist | Pale morning; neighbours watch; Daniel will not speak; night, dogs in every window; the last window; the face | birds, heartbeat, riser, impact, scream, laugh, cut to black |

## What changed in v2 (visual upgrade)
- `kit.js`: figure engine (outfits, auto-planted feet, `gait()` walk/run cycles, idle sway, blink, brows, hats/hair, per-figure lighting and rim) and set dressing (adobe houses, church, cobbles, papel picado, agave, cactus, lamps, motes, ofrenda, furniture).
- `scenes.js`: the eight scenes rebuilt on that kit, same beats and timings.
- Fur-edged creature faces with fangs; spiked beast spines; bloom and per-scene camera drift in `scene.html`.

## Notes
- Runtime is 2:17 rather than 2:00: the narration alone is 1:52 at natural pace, and the sound beats (knocks, silences, the scream) need their own room.
- Nothing graphic is shown: transformations are silhouettes, the disappearance is a blackout, the scream is only sound.
- Fictional story; Nahuales are part of traditional Mesoamerican belief and are not universally considered evil (see the caption note).
- Rebuild: `sh build.sh` (needs the lemo-opuscar library, Playwright, ffmpeg).
