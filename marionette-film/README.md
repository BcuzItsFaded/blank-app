# Marionette film kit

A Blender (Python) pipeline for handcrafted wooden-marionette films, plus a finished ~35 s sample, *Who Holds Yours?*
(`out/who-holds-yours_1080x1920.mp4`, script in `SCRIPT.md`).

    pip install "bpy>=5.1" numpy scipy scikit-image opencv-python-headless soundfile edge-tts
    ./render.sh            # PY=/path/to/python PCT=67 SPP=8 are the sample's settings; resumable

| file | what it does |
|---|---|
| `src/sculpt.py` | SDF carving kit: organic parts, chisel facets, planks, lathe-turned pieces |
| `src/materials.py` | procedural wood grain, worn paint, metals, eyes, fog |
| `src/puppet.py` | the two characters, hinge joints, faces, strings, pose API and arm IK |
| `src/sets.py` | workshop, rainy lane, giant hand, props |
| `src/shots.py` | shot list, acting, camera, lighting cues, lip-sync from the voice files |
| `src/voices.py`, `src/audio.py` | neural voices; synthesised score, foley and mix |
| `src/finish.py` | upscale, bloom, grade, grain, 30 fps MP4 |
| `src/sheet.py` | character reference sheet |

Animation is posed 15 times a second and held on twos in a 30 fps file. `shots.py --wide` and `finish.py --wide`
render 1920x1080. Sample frames are path-traced at 67 % and upscaled to 1080x1920; use `PCT=100` for native.
