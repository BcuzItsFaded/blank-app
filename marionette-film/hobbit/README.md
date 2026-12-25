# The Hobbit, explained in under three minutes: marionette film

Vertical 1080x1920, 30 fps (15 poses a second, held on twos), about 2 min 42 s, 48 shots. No captions.
Character and set designs are original, drawn from the 1937 novel's descriptions rather than from any film.

| file | what it does |
| --- | --- |
| `script.py` | the narration, word for word as supplied |
| `voices.py`, `timeline.json` | narration takes and the time of every spoken word |
| `cast.py`, `beasts.py`, `build_cast.py` | carved puppets: Bilbo, Gandalf, 13 dwarves, elves, Bard, Gollum, goblins, trolls, Smaug, eagles, spiders, wolves, Beorn, thrush |
| `worlds.py` | eleven miniature sets |
| `stagecraft.py` | posing, strings, lights, fire, dust, crowds, camera |
| `shots_a.py`, `shots_b.py` | the 48 shots; each cut is tied to a spoken phrase |
| `render.py` | resumable renderer (`render.py s17 --pct 26 --n 3 --out /tmp/x` for quick checks) |
| `audio.py`, `cuts.json` | synthesised score and foley, kept about 9 dB under the voice |
| `render.sh` | the whole build |
