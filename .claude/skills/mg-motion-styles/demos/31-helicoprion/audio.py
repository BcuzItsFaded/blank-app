"""31-helicoprion soundtrack (30 s): deep underwater drone, a rising tick train for the spiral, a rasp-like riser for the
buzz saw, low stabs for the prey and a closing stamp. Reads cues.json."""
import sys, os, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'lib', 'audio'))
import mgaudio as mg
from mgaudio import sfx, drums, fm, samples, synth

HERE = os.path.dirname(os.path.abspath(__file__))
C = json.load(open(os.path.join(HERE, 'cues.json'))); DUR = C['duration']; B = 60 / C['bpm']
m = mg.Mix(duration=DUR, bpm=C['bpm'], anchor=0.0); m.group('music').level = -20; m.sfx_duck = 3.0
PNO = samples.inst('piano')
piano = lambda ns, v=0.8, d=2.0: mg.layer([(PNO.play(n, dur=d, vel=v, release=0.5), 0.006 * i, 0, 0) for i, n in enumerate(ns)])
ttk = m.track('taiko', level=-24, sends={'hall': -14}); tpno = m.track('piano', level=-24, sends={'hall': -12}); tpad = m.track('pad', level=-27, sends={'hall': -10})
tpad.add(synth.pad(['D1', 'A1', 'Eb2'], 30.0, 0.4, 'dark'), 0.0)
# spiral: a tick per tooth, rising
for i in range(12): m.sfx(sfx.click('wood'), at=11.4 + i * 0.25, gain=-10 + i * 0.4)
# scene changes
for w in C['wipe']:
    m.sfx(sfx.paper('slide', 0.35, seed=int(w * 10)), at=w + 0.1, gain=-6); m.sfx(sfx.sticker_slap(), at=w + 0.45, gain=-3); ttk.add(drums.taiko('taiko', 0.8), w + 0.45)
# the hook: deep stab
m.sfx(sfx.impact('thud', 1.0), at=0.4, gain=-2); tpno.add(piano(['D1', 'D2']), 0.4)
# the era timeline: a slow sine rise
m.sfx(sfx.riser(1.8, 'tonal'), at=C['wipe'][0] + 0.8, gain=-12)
# the prey: a squelch and a stab
m.sfx(sfx.squelch(0.8), at=C['wipe'][2] + 1.0, gain=-8); m.sfx(sfx.impact('soft', 0.8), at=C['wipe'][2] + 1.6, gain=-4)
# buzz saw: rasping riser, then a hit on the title card
m.sfx(sfx.riser(1.8, 'noise'), at=C['reveal'] - 1.8, gain=-8)
m.sfx(sfx.impact('cinematic', 1.0), at=C['reveal'], gain=-1); tpno.add(piano(['D1', 'A1', 'Eb2', 'D3'], 0.95, 2.4), C['reveal'])
m.sfx(sfx.heartbeat(60), at=C['reveal'] + 0.6, gain=-8)
# the time-line stab and the closing stamp
m.sfx(sfx.pop('soft', 1.0), at=25.0, gain=-8)
m.sfx(sfx.stamp('rubber'), at=C['stamp'], gain=-2); ttk.add(drums.taiko('taiko', 0.9), C['stamp']); tpno.add(piano(['D1', 'D2', 'A2'], 0.85, 3.2), C['stamp'] + 0.2)
for p in C['pages']: m.sfx(sfx.paper('rustle', 0.2, seed=int(p['t'] * 10)), at=p['t'], gain=-16)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
res = m.export(os.path.join(HERE, 'out/audio.wav'), tp=-1.6, spectrogram=os.path.join(HERE, 'out/audio_spec.png'))
print({k: res[k] for k in ('duration', 'lufs', 'true_peak') if k in res}, res.get('warnings'))
