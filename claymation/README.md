# One Biscuit: a clay stop-motion short

A 45-second vertical film made entirely from code: Blender (Cycles) driven by
Python, puppets re-sculpted for every pose, and a soundtrack synthesised locally.

## Script

> **Narrator:** Every night, at midnight, somebody stole one biscuit from Otto's bakery.
> **Otto:** Not tonight.
> **Otto:** Aha!
> **Pip:** It's for my mum.
> **Otto:** Your mum? And how big is your mum?
> **Otto:** …Take the plate.
> **Narrator:** After that, Otto always baked extra.

## Visual reference guide

| Who | Look | Rules that never change |
|---|---|---|
| **Otto**, baker | Round, pear-shaped, big pink nose, white walrus moustache and brows, floppy hat | Shirt `#a9402f`, apron `#efe3c8`, trousers `#3f4a5c`, skin `#e8a783`. Brows carry the emotion. |
| **Pip**, thief | Mossy egg with stubby horns, amber eyes, two baby teeth, a flower on top | Body `#7d9a45`, belly `#cfd08c`, tufts `#5f7f36`. The flower droops or perks with mood. |
| **Mum**, a hill | Pip's design at hill size, with trees for hair | Visible asleep behind the bakery in shot 1. Same amber eyes as Pip. |

Light: blue moon against amber lantern at night, peach and lilac at dawn.

## Shots

| # | Length | Framing | Action |
|---|---|---|---|
| 1 | 6.0 s | Crane down, wide | Moon to sleeping bakery; the hill breathes |
| 2 | 4.75 s | Tracking wide to medium | Otto marches in, sets the bait. "Not tonight." |
| 3 | 4.0 s | Close on clock, pan to Otto | Midnight; eyes over the counter |
| 4 | 4.5 s | Close, rack focus | The hand feels its way to a biscuit; Otto sees |
| 5 | 1.75 s | Push-in close-up | "Aha!" |
| 6 | 4.0 s | Over the counter | Pip caught. "It's for my mum." |
| 7 | 4.25 s | Over Pip's shoulder | "And how big is your mum?" |
| 8 | 5.0 s | Low wide, push to window | Rumble; the hill opens an eye |
| 9 | 4.25 s | Close-up, eye behind | "…Take the plate." |
| 10 | 6.5 s | Dawn wide, pull back | A biscuit big enough for Mum |

## How it works

- `clay/sculpt.py`: sculpting engine. Blobs joined by smooth-minimum and meshed by marching cubes. Limbs blend at every pose, and texture coordinates stay stuck to the limb.
- `clay/studio.py`: clay material (dents, fingerprints, uneven colour), lights, camera, depth of field, render settings.
- `clay/cast.py`: the puppets: two-bone reach for arms and legs, hands that curl, replacement mouths, lids, brows, squash and stretch.
- `clay/sets.py`: bakery interior, exterior (night and dawn), and props.
- `film/shots.py`: all ten shots, acted on twelves with small repeatable hand errors.
- `audio/`: voices (Kokoro), phoneme alignment (pocketsphinx), foley, score and mix.

## Build

```sh
pip install bpy scikit-image scipy pillow soundfile pocketsphinx kokoro-onnx
# Kokoro model files: github.com/thewh1teagle/kokoro-onnx, release model-files-v1.0
python audio/make_voices.py <kokoro_dir> build/voices
python audio/align.py build/voices film/visemes.json
python audio/mix.py build/voices build/mix.wav
python render.py --shots all --out build/frames           # resumable
python assemble.py build/frames build/mix.wav one_biscuit.mp4
```

For horizontal, use `--size 1280x720` in `render.py` and `--size 1920x1080` in
`assemble.py`; the camera adjusts its lens to suit. Characters hold 12 poses a
second inside a 30 FPS file.

To make another film with the same cast and sets, change the lines in
`audio/make_voices.py` and the shots in `film/shots.py`.
