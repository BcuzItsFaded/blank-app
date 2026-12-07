"""36-ai-toys soundtrack (60 s): a cosy music box that goes slightly wrong, paper stamps for each REMOVED listing,
a typing burst for real-time AI text, a sinking low drone for the findings, a mic hiss for the recording scene,
approval ticks, and an unresolved question chord. Reads cues.json."""
import sys, os, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'lib', 'audio'))
import mgaudio as mg
from mgaudio import sfx, drums, fm, samples, synth

HERE = os.path.dirname(os.path.abspath(__file__))
C = json.load(open(os.path.join(HERE, 'cues.json'))); DUR = C['duration']; W = C['wipe']
m = mg.Mix(duration=DUR, bpm=C['bpm'], anchor=0.0); m.group('music').level = -20; m.sfx_duck = 3.0
PNO = samples.inst('piano'); GLK = samples.inst('glock')
piano = lambda ns, v=0.8, d=2.6: mg.layer([(PNO.play(n, dur=d, vel=v, release=0.6), 0.006 * i, 0, 0) for i, n in enumerate(ns)])
box = lambda n, v=0.45: mg.layer([(GLK.play(n, vel=v), 0, 0, 0), (fm.bell(n, 0.9, v * 0.7, 'celesta'), 0, -6, 0)])
tbox = m.track('musicbox', level=-26, sends={'hall': -8, 'plate': -14}, pan=0.1); tpad = m.track('pad', level=-27, sends={'hall': -10})
tpno = m.track('piano', level=-25, sends={'hall': -12}); ttk = m.track('taiko', level=-25, sends={'hall': -14})
tpad.add(synth.pad(['C2', 'G2', 'E3'], 20.0, 0.35, 'warm'), 0.0); tpad.add(synth.pad(['C2', 'Eb2', 'Gb2'], 40.0, 0.45, 'dark'), 18.0)
# cosy carol-ish music box that bends out of tune
carol = ['E5', 'E5', 'E5', 'C5', 'D5', 'E5', 'F5', 'E5']
for i, n in enumerate(carol): tbox.add(box(n, 0.5), 0.4 + i * 0.5)
for i, n in enumerate(['E5', 'Eb5', 'E5', 'Db5']): tbox.add(box(n, 0.4), C['eyes'] + i * 0.4)
m.sfx(sfx.impact('cinematic', 1.0), at=C['eyes'], gain=-3); tpno.add(piano(['C1', 'Gb1', 'C2']), C['eyes'])
for w in W:
    m.sfx(sfx.paper('slide', 0.35, seed=int(w * 10)), at=w + 0.1, gain=-6); m.sfx(sfx.sticker_slap(), at=w + 0.45, gain=-3); ttk.add(drums.taiko('taiko', 0.75), w + 0.45)
for i in range(9): m.sfx(sfx.stamp('rubber'), at=W[0] + 1.0 + i * 0.28, gain=-6)
m.sfx(sfx.typing(14, 8, 'soft', False) if hasattr(sfx, 'typing') else sfx.click('soft'), at=W[1] + 1.0, gain=-6)
m.sfx(sfx.riser(2.0, 'noise'), at=W[2] - 2.0, gain=-12)
for t0 in (C['explicit'], C['violence']): m.sfx(sfx.pop('soft', 0.8), at=t0, gain=-6); m.sfx(sfx.impact('thud', 0.7), at=t0 + 0.3, gain=-6)
m.sfx(sfx.impact('cinematic', 1.0), at=C['objects'], gain=-2); tpno.add(piano(['C1', 'Gb1', 'B1']), C['objects'])
m.sfx(sfx.static(5.0, 'radio'), at=W[4] - 4.6, gain=-14)
m.sfx(sfx.heartbeat(64), at=C['record'], gain=-8)
for k in range(3): m.sfx(sfx.ding('E6'), at=C['filters'] + k * 0.7 - 0.5, gain=-6)
m.sfx(sfx.stamp('wood'), at=C['calif'], gain=-3); ttk.add(drums.taiko('taiko', 0.85), C['calif'])
for i in range(4): m.sfx(sfx.stamp('rubber'), at=C['jan'] + i * 0.75, gain=-7)
for i, n in enumerate(['E5', 'G5', 'C6']): tbox.add(box(n, 0.4), C['friend'] + i * 0.5)
m.sfx(sfx.slide_whistle(False, 0.8, 900, 500), at=C['trust'], gain=-8); tpno.add(piano(['C2', 'G2', 'Db3', 'F#3'], 0.9, 4.0), C['trust'])
for p in C['pages']: m.sfx(sfx.paper('rustle', 0.2, seed=int(p['t'] * 10)), at=p['t'], gain=-18)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
res = m.export(os.path.join(HERE, 'out/audio.wav'), tp=-1.6, spectrogram=os.path.join(HERE, 'out/audio_spec.png'))
print({k: res[k] for k in ('duration', 'lufs', 'true_peak') if k in res}, res.get('warnings'))
