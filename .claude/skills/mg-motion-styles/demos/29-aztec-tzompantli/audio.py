"""29-aztec-tzompantli soundtrack (30 s): low drone, a slow wooden rhythm for the tower build (sharp taps per row),
taiko on each scene change, a heartbeat and low piano under the question, a stamp for TRUE FACT. Reads cues.json."""
import sys, os, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'lib', 'audio'))
import mgaudio as mg
from mgaudio import sfx, drums, fm, samples, synth

HERE = os.path.dirname(os.path.abspath(__file__))
C = json.load(open(os.path.join(HERE, 'cues.json'))); DUR = C['duration']; B = 60 / C['bpm']
m = mg.Mix(duration=DUR, bpm=C['bpm'], anchor=0.0); m.group('music').level = -20; m.sfx_duck = 3.0
GLK, PNO = samples.inst('glock'), samples.inst('piano')
box = lambda n, v=0.5: mg.layer([(GLK.play(n, vel=v), 0, 0, 0), (fm.bell(n, 0.9, v * 0.7, 'celesta'), 0, -6, 0)])
piano = lambda ns, v=0.8, d=2.0: mg.layer([(PNO.play(n, dur=d, vel=v, release=0.5), 0.006 * i, 0, 0) for i, n in enumerate(ns)])
tbox = m.track('musicbox', level=-27, sends={'hall': -8, 'plate': -14}, pan=0.1)
tpad = m.track('pad', level=-27, sends={'hall': -10}); tpno = m.track('piano', level=-24, sends={'hall': -12}); ttk = m.track('taiko', level=-24, sends={'hall': -14})
tpad.add(synth.pad(['D1', 'A1', 'Eb2'], 30.0, 0.4, 'dark'), 0.0)
theme = ['D5', 'F5', 'A5', 'G5', 'F5', 'Eb5', 'D5', 'C5']
for i, n in enumerate(theme): tbox.add(box(n, 0.4), 6.2 + i * B)
for i, n in enumerate(['D5', 'F5', 'A5', 'G5']): tbox.add(box(n, 0.35), 19.6 + i * B)
# ocean-side ambience and the first knock of the wind
m.sfx(sfx.whoosh(1.4, 'soft', direction=1, peak=0.35), at=0.3, gain=-12)
# scene changes: taiko + paper slide
for w in C['wipe']:
    m.sfx(sfx.paper('slide', 0.35, seed=int(w * 10)), at=w + 0.1, gain=-6); m.sfx(sfx.sticker_slap(), at=w + 0.45, gain=-3); ttk.add(drums.taiko('taiko', 0.8), w + 0.45)
# tower build: one dry tap per row, rising
for r in range(9): m.sfx(sfx.click('wood'), at=C['tower_in'] + 0.3 + r * (2.8 / 9), gain=-7 + r * 0.3)
# excavation: scrape and soft thuds
m.sfx(sfx.scissors(), at=C['dig'][0] + 0.2, gain=-10)
for i in range(6): m.sfx(sfx.impact('thud', 0.45), at=C['dig'][0] + 0.8 + i * 0.5, gain=-10)
m.sfx(sfx.riser(1.2, 'noise'), at=C['dig'][1] - 0.3, gain=-10)
# the question: heartbeat, low piano
m.sfx(sfx.impact('cinematic', 1.0), at=C['question'], gain=-1); tpno.add(piano(['D1', 'A1', 'Eb2', 'D3'], 0.95, 2.4), C['question'])
m.sfx(sfx.heartbeat(60), at=C['question'] + 0.6, gain=-8)
# the source stamp
m.sfx(sfx.stamp('rubber'), at=C['stamp'], gain=-2); ttk.add(drums.taiko('taiko', 0.9), C['stamp']); tpno.add(piano(['D1', 'D2', 'A2'], 0.85, 3.2), C['stamp'] + 0.2)
for p in C['pages']: m.sfx(sfx.paper('rustle', 0.2, seed=int(p['t'] * 10)), at=p['t'], gain=-16)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
res = m.export(os.path.join(HERE, 'out/audio.wav'), tp=-1.6, spectrogram=os.path.join(HERE, 'out/audio_spec.png'))
print({k: res[k] for k in ('duration', 'lufs', 'true_peak') if k in res}, res.get('warnings'))
