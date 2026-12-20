"""35-goughs-cave soundtrack (60 s): low cave drone, bone taps on the evidence cards, a hollow wooden tock for each skull cup,
a scratch for the engraving, a soft fire crackle and a closing low chord. Reads cues.json."""
import sys, os, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'lib', 'audio'))
import mgaudio as mg
from mgaudio import sfx, drums, fm, samples, synth

HERE = os.path.dirname(os.path.abspath(__file__))
C = json.load(open(os.path.join(HERE, 'cues.json'))); DUR = C['duration']; W = C['wipe']
m = mg.Mix(duration=DUR, bpm=C['bpm'], anchor=0.0); m.group('music').level = -20; m.sfx_duck = 3.0
PNO = samples.inst('piano'); GLK = samples.inst('glock')
piano = lambda ns, v=0.8, d=2.6: mg.layer([(PNO.play(n, dur=d, vel=v, release=0.6), 0.006 * i, 0, 0) for i, n in enumerate(ns)])
box = lambda n, v=0.4: mg.layer([(GLK.play(n, vel=v), 0, 0, 0), (fm.bell(n, 0.9, v * 0.7, 'celesta'), 0, -6, 0)])
tpad = m.track('pad', level=-27, sends={'hall': -10}); tpno = m.track('piano', level=-25, sends={'hall': -12}); ttk = m.track('taiko', level=-25, sends={'hall': -14}); tbox = m.track('musicbox', level=-27, sends={'hall': -8, 'plate': -14})
tpad.add(synth.pad(['D1', 'A1', 'Eb2'], 60.0, 0.4, 'dark'), 0.0)
for i, n in enumerate(['A4', 'D5', 'F5', 'E5', 'D5', 'A4', 'Bb4', 'A4']): tbox.add(box(n, 0.35), 1.0 + i * 0.7)
m.sfx(sfx.scissors(), at=2.2, gain=-8); m.sfx(sfx.impact('thud', 0.8), at=4.0, gain=-4); tpno.add(piano(['D1', 'D2']), 4.0)
for w in W:
    m.sfx(sfx.paper('slide', 0.35, seed=int(w * 10)), at=w + 0.1, gain=-6); m.sfx(sfx.sticker_slap(), at=w + 0.45, gain=-3); ttk.add(drums.taiko('taiko', 0.75), w + 0.45)
for k in range(3): m.sfx(sfx.click('wood'), at=W[1] + 0.9 + k * 1.6, gain=-4); m.sfx(sfx.impact('thud', 0.6), at=W[1] + 0.9 + k * 1.6, gain=-8)
m.sfx(sfx.impact('cinematic', 1.0), at=W[1] + 5.6, gain=-3); tpno.add(piano(['D1', 'A1', 'Eb2', 'D3'], 0.95, 2.4), W[1] + 5.6)
for k in range(3): m.sfx(sfx.click('wood'), at=W[2] + 0.6 + k * 0.5, gain=-3); m.sfx(sfx.impact('soft', 0.7), at=W[2] + 0.6 + k * 0.5, gain=-8)
m.sfx(sfx.riser(2.0, 'noise'), at=W[3] - 2.0, gain=-12)
m.sfx(sfx.stamp('wood'), at=W[3] + 3.2, gain=-3); m.sfx(sfx.whoosh(0.4, 'swish', direction=1, peak=0.5), at=W[3] + 3.0, gain=-8)
m.sfx(sfx.whoosh(6.0, 'fire', direction=0, peak=0.3), at=W[3] + 8.2, gain=-14)
m.sfx(sfx.pen('pencil', 3.6, seed=5), at=W[4] + 0.8, gain=-4)
m.sfx(sfx.heartbeat(56), at=W[4] + 5.2, gain=-8); tpno.add(piano(['D1', 'A1', 'Eb2']), W[4] + 5.2)
m.sfx(sfx.whoosh(8.0, 'fire', direction=0, peak=0.3), at=W[5] + 0.2, gain=-14)
m.sfx(sfx.stamp('rubber'), at=W[5] + 7.0, gain=-2); ttk.add(drums.taiko('taiko', 0.9), W[5] + 7.0); tpno.add(piano(['D1', 'A1', 'D2', 'F2'], 0.9, 4.0), W[5] + 7.1)
for p in C['pages']: m.sfx(sfx.paper('rustle', 0.2, seed=int(p['t'] * 10)), at=p['t'], gain=-18)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
res = m.export(os.path.join(HERE, 'out/audio.wav'), tp=-1.6, spectrogram=os.path.join(HERE, 'out/audio_spec.png'))
print({k: res[k] for k in ('duration', 'lufs', 'true_peak') if k in res}, res.get('warnings'))
