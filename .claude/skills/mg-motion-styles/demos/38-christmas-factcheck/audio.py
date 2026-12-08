"""38-christmas-factcheck soundtrack (1 min): calm, curious score. Warm pad and soft marimba, paper sounds on scene changes,
stamp hits on verdicts, a low note when the baseless claim is rejected. Reads cues.json."""
import sys, os, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'lib', 'audio'))
import mgaudio as mg
from mgaudio import sfx, drums, samples, synth, pluck
HERE = os.path.dirname(os.path.abspath(__file__))
C = json.load(open(os.path.join(HERE, 'cues.json'))); DUR = C['duration']; W = C['wipe']
m = mg.Mix(duration=DUR, bpm=C['bpm'], anchor=0.0); m.group('music').level = -20; m.sfx_duck = 3.0
MAR = samples.inst('marimba'); PNO = samples.inst('piano')
mar = lambda n, v=0.6, d=0.4: MAR.play(n, dur=d, vel=v, release=0.2)
piano = lambda ns, v=0.8, d=3.0: mg.layer([(PNO.play(n, dur=d, vel=v, release=0.6), 0.006 * i, 0, 0) for i, n in enumerate(ns)])
tpad = m.track('pad', level=-26, sends={'hall': -10}); tm = m.track('marimba', level=-25, sends={'room': -10, 'plate': -16}); tp = m.track('piano', level=-25, sends={'hall': -12})
tpad.add(synth.pad(['C2', 'G2', 'E3'], 42.0, 0.35, 'warm'), 0.0)
tpad.add(synth.pad(['A1', 'E2', 'C3', 'G3'], 18.5, 0.4, 'dark'), W[3])
scale = ['C4', 'E4', 'G4', 'A4', 'C5', 'E5', 'G5']
for i, n in enumerate(scale * 6): tm.add(mar(n, 0.5), 1.0 + i * 1.3)
for w in W:
    m.sfx(sfx.paper('slide', 0.35, seed=int(w * 10)), at=w + 0.1, gain=-6); m.sfx(sfx.sticker_slap(), at=w + 0.45, gain=-3)
m.sfx(sfx.stamp('rubber'), at=7.9, gain=-3); m.sfx(sfx.stamp('rubber'), at=C['noevid'] + 0.2, gain=-2)
m.sfx(sfx.sparkle(1.2, 14, key='C', mode='major_pentatonic', seed=3), at=C['sun'], gain=-9)
m.sfx(sfx.impact('cinematic', 0.9), at=W[3] + 0.8, gain=-3); tp.add(piano(['C2', 'G2', 'Eb3']), W[3] + 0.8)
m.sfx(sfx.stamp('rubber'), at=C['share'], gain=-2); tp.add(piano(['C2', 'G2', 'C3', 'E3', 'G3'], 0.9, 4.0), C['share'])
for p in C['pages']: m.sfx(sfx.paper('rustle', 0.2, seed=int(p['t'] * 10)), at=p['t'], gain=-18)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
res = m.export(os.path.join(HERE, 'out/audio.wav'), tp=-1.6)
print({k: res[k] for k in ('duration', 'lufs', 'true_peak') if k in res}, res.get('warnings'))
