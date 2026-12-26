# Don't Tell Mom!

An original animated horror-comedy sitcom for kids aged 8 to 12. Four neighborhood friends run into supernatural mysteries, ridiculous monsters and embarrassing childhood problems.

- **Format:** vertical 9:16, 2 to 3 minutes per episode, four seasons
- **Tone:** spooky, silly, sarcastic, family-friendly. No profanity, no graphic violence
- **Voices:** Kokoro (runs offline). Voice settings are in `shared/voices.py`
- **Acting:** each line is directed in the episode's `script.py` under `ACT` (pace, pitch, liveliness, a pause before the punchline). `TAKES` says which of six takes is used, `CLIP` and `HUSH` trim a stray breath from the start or end of a line

Writing a new episode? Paste `Writers Guide.md` into a new session.

## Cast

| Character | Who they are | How to spot them |
|---|---|---|
| Milo | Overconfident troublemaker | Spiky brown hair, red jacket with a lightning bolt he made himself |
| Benny | Nervous, believes every urban legend | Blue bike helmet he never takes off, orange safety vest |
| Sofia | Smartest and bravest | Side ponytail, headlamp, teal jacket with pockets |
| Gus | Always hungry | Fluffy blond hair, picnic-cloth bib, a new food in nearly every scene |
| The principal | Tired. Has seen everything | Tall gray hair with a pencil in it, plum suit, whistle |
| Miss Vesper | The vampire babysitter. Four hundred years old and exhausted | Very tall, huge eye bags, tan cardigan, a bat for a hair clip |

## Look

- Hand-cut paper: crooked edges, thin uneven ink, a hard paper shadow, dull walls so the kids stand out
- Every head has its own shape
- Stiff puppet movement on twos, mouth flaps, hard cuts, no drifting camera
- The show title is something the kids wrote inside the scene (chalk on the ground, pen on a stall door), never a title sequence. No theme song, no music: only sounds from the scene
- Stage it like a conversation: two or three kids in frame, looking at whoever is talking, seen over a shoulder, with something close to the camera (`shot`, `bgz`, `cutlist` in `shared/home.js`). Avoid one kid alone in the middle of the picture for every line
- Pauses between lines of the same exchange are 0.2 to 0.6 seconds. Longer gaps need a joke in them
- `WOB` in `shared/look.js` sets how crooked the cut edges are. Episodes 4 and 5 use 6 so walls and faces stay crisp
- Milo's house is a shared set in `shared/home.js` (living room, front door, kitchen, windows with something outside). Everyday sounds are in `shared/sounds.py`
- Hide the episode's monster in the backgrounds before the twist

## Seasons

| Season | Theme |
|---|---|
| 1 | Haunted neighborhood and playground legends |
| 2 | Supernatural school adventures |
| 3 | Monsters invade summer vacation |
| 4 | The secret beneath their hometown |

## Episodes

| Episode | Folder | Runtime |
|---|---|---|
| S1 E1 The Kiss Curse | `s01e01-the-kiss-curse/` | 2:40 |
| S1 E2 The Haunted Toilet | `s01e02-the-haunted-toilet/` | 2:30 |
| S1 E3 The Curse of the Stinky Socks | `s01e03-the-curse-of-the-stinky-socks/` | 2:30 |
| S1 E4 Santa's Missing Cookies (Christmas special) | `s01e04-santas-missing-cookies/` | 1:53 |
| S1 E5 The Vampire Babysitter | `s01e05-the-vampire-babysitter/` | 2:00 |

## Making an episode

From the episode folder (`script.py`, `scenes.js`, `audio.py`):

```
python ../shared/voices.py <kokoro_model_dir> <voices_dir>                      # the chosen takes
python ../shared/voices.py <kokoro_model_dir> x <takes_dir> 0/1          # every take, to compare
python audio.py <voices_dir> <out_dir>
node ../shared/render.js <out_dir>/timeline.json <frames_dir> <frame numbers, comma separated>
```

Frames are 12 per second; ffmpeg doubles them to 24 and adds `mix.wav`.
