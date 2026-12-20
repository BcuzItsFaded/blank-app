"""32-deinosuchus soundtrack (30 s): slow river drone, a low splash-and-rise under the croc, a dull tap on each bite,
a wind-chime shimmer for the hidden eyes, taiko on each scene change, a stamp on the source card. Reads cues.json."""
import sys, os, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'lib', 'audio'))
import mgaudio as mg
from mgaudio import sfx, drums, fm, samples, synth

HERE = os.path.dirname(os.path.abspath(__file__))
C = json.load(open(os.path.join(HERE, 'cues.json'))); DUR = C['duration']; B = 60 / C['bpm']
m = mg.Mix(duration=DUR, bpm=C['bpm'], anchor=0.0); m.group('music').level = -20; m.sfx_duck = 3.0
PNO = samples.inst('piano'); GLK = samples.inst('glock')
piano = lambda ns, v=0.8, d=2.0: mg.layer([(PNO.play(n, dur=d, vel=v, release=0.5), 0.006 * i, 0, 0) for i, n in enumerate(ns)])
ttk = m.track('taiko', level=-24, sends={'hall': -14}); tpno = m.track('piano', level=-24, sends={'hall': -12}); tpad = m.track('pad', level=-27, sends={'hall': -10})
tpad.add(synth.pad(['D1', 'A1', 'Eb2'], 30.0, 0.4, 'dark'), 0.0)
m.sfx(sfx.splash(0.8), at=C['rise'][0] + 1.2, gain=-4)
m.sfx(sfx.bubbles(2.4, 10), at=C['rise'][0] + 0.5, gain=-10)
m.sfx(sfx.riser(1.0, 'noise'), at=C['rise'][0], gain=-12)
for i in range(3): m.sfx(sfx.pop('bubble', 0.8 + 0.2 * i), at=10.8 + i * 0.4, gain=-10)
for w in C['wipe']:
    m.sfx(sfx.paper('slide', 0.35, seed=int(w * 10)), at=w + 0.1, gain=-6); m.sfx(sfx.sticker_slap(), at=w + 0.45, gain=-3); ttk.add(drums.taiko('taiko', 0.8), w + 0.45)
for k in (C['bite_close'][0], C['bite_close'][0] + 0.35, C['bite_close'][0] + 0.7):
    m.sfx(sfx.impact('thud', 0.9), at=k, gain=-2); m.sfx(sfx.click('wood'), at=k, gain=-6)
for i in range(3): m.sfx(sfx.bubble('x') if False else sfx.pop('bubble', 1.0 + 0.1 * i), at=C['eyes'][0] + 0.5 + i * 0.6, gain=-12)
m.sfx(sfx.stretch(0.8, up=False), at=C['eyes'][0], gain=-10)
for i, n in enumerate(['D6', 'F6', 'A6']): m.sfx(sfx.heartbeat(54) if i == 0 else sfx.pop('soft', 0.8), at=C['eyes'][0] + 0.2 + i * 0.6, gain=-12)
tpno.add(piano(['D1', 'A1', 'Eb2', 'D3'], 0.95, 2.4), C['eyes'][1])
m.sfx(sfx.stamp('rubber'), at=C['stamp'], gain=-2); ttk.add(drums.taiko('taiko', 0.9), C['stamp'])
for p in C['pages']: m.sfx(sfx.paper('rustle', 0.2, seed=int(p['t'] * 10)), at=p['t'], gain=-16)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
res = m.export(os.path.join(HERE, 'out/audio.wav'), tp=-1.6, spectrogram=os.path.join(HERE, 'out/audio_spec.png'))
print({k: res[k] for k in ('duration', 'lufs', 'true_peak') if k in res}, res.get('warnings'))
