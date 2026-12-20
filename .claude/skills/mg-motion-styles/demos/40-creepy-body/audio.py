"""40-creepy-body soundtrack (118 s): subtle suspense. Low dark pad and a slow tick pulse, sparse high marimba 'creep' notes,
comedic stingers (slide whistle / pop) on the jokes, paper slaps on scene changes, stamps on the punchlines, a glow shimmer
in the dark scene. Reads cues.json."""
import sys, os, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'lib', 'audio'))
import mgaudio as mg
from mgaudio import sfx, drums, samples, synth, pluck
HERE = os.path.dirname(os.path.abspath(__file__))
C = json.load(open(os.path.join(HERE, 'cues.json'))); DUR = C['duration']; W = C['wipe']
m = mg.Mix(duration=DUR, bpm=C['bpm'], anchor=0.0); m.group('music').level = -20; m.sfx_duck = 3.0
MAR = samples.inst('marimba'); PNO = samples.inst('piano')
mar = lambda n, v=0.5, d=0.4: MAR.play(n, dur=d, vel=v, release=0.3)
piano = lambda ns, v=0.8, d=3.0: mg.layer([(PNO.play(n, dur=d, vel=v, release=0.6), 0.006 * i, 0, 0) for i, n in enumerate(ns)])
tpad = m.track('pad', level=-26, sends={'hall': -9}); tm = m.track('marimba', level=-25, sends={'room': -10, 'plate': -14}); tp = m.track('piano', level=-25, sends={'hall': -12}); tt = m.track('tick', level=-28)
B = 60 / C['bpm']
tpad.add(synth.pad(['A1', 'E2', 'C3'], 20.0, 0.35, 'dark'), 0.0)
tpad.add(synth.pad(['A1', 'E2', 'Bb2', 'C3'], 40.0, 0.4, 'dark'), W[0])
tpad.add(synth.pad(['F1', 'C2', 'Ab2', 'Db3'], 36.0, 0.4, 'dark'), W[2])
tpad.add(synth.pad(['A1', 'E2', 'C3', 'E3'], DUR - W[4] - 2, 0.4, 'warm'), W[4] + 2)
creep = ['A4', 'C5', 'E5', 'Eb5', 'C5', 'A4']
t = 2.0; i = 0
while t < DUR - 3:
    tm.add(mar(creep[i % len(creep)], 0.45), t); i += 1; t += 2 * B * (1.0 if i % 3 else 1.5)
t = 1.0
while t < DUR - 4:
    tt.add(drums.taiko('dagu', 0.18), t); t += B
for w in W:
    m.sfx(sfx.paper('slide', 0.35, seed=int(w * 10)), at=w + 0.1, gain=-6); m.sfx(sfx.sticker_slap(), at=w + 0.45, gain=-3); tp.add(piano(['A1', 'E2']), w + 0.45)
m.sfx(sfx.stamp('rubber'), at=C['real'], gain=-3)
m.sfx(sfx.pop('soft', 1.0), at=C['demodex'], gain=-8)
m.sfx(sfx.slide_whistle(False, 0.8, 900, 400), at=C['sweet'] + 0.5, gain=-8)
m.sfx(sfx.stamp('rubber'), at=C['sweet'] + 0.2, gain=-3)
m.sfx(sfx.sparkle(1.5, 18, key='A', mode='minor_pentatonic', seed=3), at=C['fills'], gain=-9)
m.sfx(sfx.shimmer_hit('A5'), at=C['ultra'], gain=-8) if hasattr(sfx, 'shimmer_hit') else None
m.sfx(sfx.sparkle(3.0, 22, key='A', mode='minor_pentatonic', seed=7), at=C['ultra'] + 0.3, gain=-9)
m.sfx(sfx.slide_whistle(False, 0.9, 700, 250), at=C['battery'] + 0.6, gain=-8)
m.sfx(sfx.impact('thud', 0.8), at=C['fail'], gain=-5)
m.sfx(sfx.riser(2.0, 'hybrid'), at=C['behind'] - 1.6, gain=-9); m.sfx(sfx.impact('cinematic', 0.9), at=C['behind'] + 0.2, gain=-4)
m.sfx(sfx.stamp('rubber'), at=C['what'] + 0.1, gain=-1); m.sfx(sfx.impact('cinematic', 1.0), at=C['what'] + 0.1, gain=-3); tp.add(piano(['A1', 'E2', 'A2', 'C3'], 0.95, 4.0), C['what'] + 0.1)
for p in C['pages']: m.sfx(sfx.paper('rustle', 0.2, seed=int(p['t'] * 10)), at=p['t'], gain=-18)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
res = m.export(os.path.join(HERE, 'out/audio.wav'), tp=-1.6)
print({k: res[k] for k in ('duration', 'lufs', 'true_peak') if k in res}, res.get('warnings'))
