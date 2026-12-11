"""39-five-minutes-to-tuesday soundtrack (92 s): bouncy pizzicato/marimba sit-com loop that repeats (the time loop), a warm pad,
static-crack zaps on each CRACK, paper slaps on scene changes, a question blip on the lottery numbers, a fade tail. Reads cues.json."""
import sys, os, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'lib', 'audio'))
import mgaudio as mg
from mgaudio import sfx, drums, samples, synth, pluck
HERE = os.path.dirname(os.path.abspath(__file__))
C = json.load(open(os.path.join(HERE, 'cues.json'))); DUR = C['duration']; W = C['wipe']
m = mg.Mix(duration=DUR, bpm=C['bpm'], anchor=0.0); m.group('music').level = -20; m.sfx_duck = 3.0
MAR = samples.inst('marimba'); PNO = samples.inst('piano')
mar = lambda n, v=0.55, d=0.3: MAR.play(n, dur=d, vel=v, release=0.2)
tpad = m.track('pad', level=-27, sends={'hall': -10}); tm = m.track('marimba', level=-24, sends={'room': -10, 'plate': -16}); tz = m.track('pizz', level=-25, sends={'room': -12}); tk = m.track('kick', level=-26)
B = 60 / C['bpm']
tpad.add(synth.pad(['C2', 'G2', 'E3'], 90.0, 0.3, 'warm'), 0.0)
loop = ['C4', 'E4', 'G4', 'E4', 'A4', 'G4', 'E4', 'D4']   # the same 8-note figure over and over: the loop
t = 0.0
while t < C['wait'] + 1.0:
    for i, n in enumerate(loop):
        tm.add(mar(n, 0.5 if i % 4 else 0.62), t + i * B * 0.5)
    for i in (0, 4): tz.add(pluck.pizz(['C2', 'G2'][i // 4], 0.15, 0.7), t + i * B * 0.5)
    t += 4 * B
for w in W:
    m.sfx(sfx.paper('slide', 0.35, seed=int(w * 10)), at=w + 0.1, gain=-6); m.sfx(sfx.sticker_slap(), at=w + 0.45, gain=-3)
for c in (C['crack1'], C['crack2']):
    m.sfx(sfx.zap(0.5) if hasattr(sfx, 'zap') else sfx.impact('metal', 0.9), at=c, gain=-3); m.sfx(sfx.impact('cinematic', 0.9), at=c + 0.05, gain=-5)
m.sfx(sfx.stamp('rubber'), at=C['loop'], gain=-3); m.sfx(sfx.sparkle(1.2, 14, key='C', mode='major_pentatonic', seed=3), at=C['tomorrow'], gain=-9)
m.sfx(sfx.slide_whistle(False, 0.8, 900, 400), at=C['numbers'] + 0.3, gain=-8)
m.sfx(sfx.pop('soft', 1.0), at=C['classic'] + 0.2, gain=-8)
m.sfx(sfx.stamp('rubber'), at=C['mug'] + 0.5, gain=-2)
for p in C['pages']: m.sfx(sfx.paper('rustle', 0.2, seed=int(p['t'] * 10)), at=p['t'], gain=-18)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
res = m.export(os.path.join(HERE, 'out/audio.wav'), tp=-1.6)
print({k: res[k] for k in ('duration', 'lufs', 'true_peak') if k in res}, res.get('warnings'))
