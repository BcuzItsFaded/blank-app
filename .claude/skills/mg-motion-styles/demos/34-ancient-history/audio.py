"""34-ancient-history soundtrack (2 min): four short chapters, each with its own colour. Sumer: marimba taps for each clay mark,
a warm pad. Luoyang: gong at the quake, bronze plink when the ball drops. Otzi: icy wind and a cold pad, scan beeps.
Timeline and Caligula: a rising marimba line and a playful chime. Reads cues.json."""
import sys, os, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'lib', 'audio'))
import mgaudio as mg
from mgaudio import sfx, drums, fm, samples, synth

HERE = os.path.dirname(os.path.abspath(__file__))
C = json.load(open(os.path.join(HERE, 'cues.json'))); DUR = C['duration']; B = 60 / C['bpm']
m = mg.Mix(duration=DUR, bpm=C['bpm'], anchor=0.0); m.group('music').level = -20; m.sfx_duck = 3.0
MAR, PNO, GLK = samples.inst('marimba'), samples.inst('piano'), samples.inst('glock')
mar = lambda n, v=0.6, d=0.5: MAR.play(n, dur=d, vel=v, release=0.2)
piano = lambda ns, v=0.8, d=2.4: mg.layer([(PNO.play(n, dur=d, vel=v, release=0.6), 0.006 * i, 0, 0) for i, n in enumerate(ns)])
tm = m.track('marimba', level=-24, sends={'room': -10, 'plate': -16}); tpad = m.track('pad', level=-27, sends={'hall': -10})
tpno = m.track('piano', level=-25, sends={'hall': -12}); ttk = m.track('taiko', level=-25, sends={'hall': -14}); tg = m.track('glock', level=-28, sends={'plate': -12})
# chapter pads
tpad.add(synth.pad(['D2', 'A2', 'F3'], 26.0, 0.4, 'warm'), 0.0)
tpad.add(synth.pad(['G1', 'D2', 'Bb2'], 31.0, 0.4, 'dark'), 25.0)
tpad.add(synth.pad(['E1', 'B1', 'G2'], 32.0, 0.4, 'dark'), 54.0)
tpad.add(synth.pad(['C2', 'G2', 'E3'], 36.0, 0.4, 'warm'), 84.0)
# chapter 1: a marimba tap per clay mark, a plinky line for the jug and Ninkasi
for i in range(30): tm.add(mar(['D4', 'F4', 'A4', 'G4'][i % 4], 0.5), C['tab'][0] + i * (C['tab'][1] - C['tab'][0]) / 30)
for i, n in enumerate(['A4', 'D5', 'F5', 'E5']): tm.add(mar(n, 0.6), C['jug'] + i * 0.4)
for i, n in enumerate(['D5', 'F5', 'A5', 'D6']): tg.add(GLK.play(n, vel=0.5), C['nink'] + i * 0.35)
# chapter changes
for w in C['wipe']:
    m.sfx(sfx.paper('slide', 0.35, seed=int(w * 10)), at=w + 0.1, gain=-6); m.sfx(sfx.sticker_slap(), at=w + 0.45, gain=-3); ttk.add(drums.taiko('taiko', 0.75), w + 0.45)
# chapter 2: bronze urn, tremor, gong, ball drop
m.sfx(sfx.impact('metal', 0.8), at=C['urn'], gain=-6)
m.sfx(sfx.rumble(2.0) if hasattr(sfx, 'rumble') else sfx.boom(2.0, 40), at=C['quake'][0], gain=-6)
for k in range(8): m.sfx(sfx.impact('thud', 0.5), at=C['quake'][0] + k * 0.2, gain=-10)
ttk.add(drums.gong('chinese'), C['quake'][0]) if hasattr(drums, 'gong') else None
m.sfx(sfx.ding('A5'), at=C['drop'] + 0.9, gain=-3); m.sfx(sfx.impact('metal', 0.5), at=C['drop'] + 1.0, gain=-6)
m.sfx(sfx.riser(2.0, 'tonal'), at=C['miles'] - 1.6, gain=-12)
# chapter 3: icy wind, scan beeps, a low stab on the arrowhead, a heartbeat at the artery
m.sfx(sfx.whoosh(3.0, 'air', direction=0, peak=0.5), at=C['ice'] + 0.2, gain=-10); m.sfx(sfx.whoosh(3.0, 'air', direction=0, peak=0.5), at=C['storm'] + 1.5, gain=-12)
m.sfx(sfx.hud_scan(2.0, 1), at=C['ct'], gain=-9); m.sfx(sfx.hud_beep('E6'), at=C['ct'] + 2.2, gain=-8)
m.sfx(sfx.impact('cinematic', 1.0), at=C['arrow'], gain=-2); tpno.add(piano(['E1', 'B1', 'G2']), C['arrow'])
m.sfx(sfx.heartbeat(60), at=C['artery'], gain=-6); m.sfx(sfx.heartbeat(48), at=C['blood'], gain=-8)
# chapter 4: rising marimba steps for the timeline, a chime per marker, then a playful march
for t0, n in ((C['pyr'], 'D4'), (C['cle'], 'F4'), (C['phn'], 'A4')): m.sfx(sfx.pop('soft', 1.0), at=t0, gain=-6); tm.add(mar(n, 0.7), t0)
for i in range(8): ttk.add(drums.taiko('dagu', 0.4), C['wipe'][3] + 1.0 + i * 0.5)
for i, n in enumerate(['C5', 'E5', 'G5', 'E5', 'C5', 'G4']): tm.add(mar(n, 0.55), C['shells'] + i * 0.45)
m.sfx(sfx.whoosh(1.2, 'soft', direction=1, peak=0.4), at=C['shells'], gain=-10)
m.sfx(sfx.riser(2.5, 'noise'), at=C['light'] - 1.0, gain=-14); m.sfx(sfx.ding('G5'), at=C['light'] + 3.2, gain=-4)
tpno.add(piano(['C2', 'G2', 'E3', 'C4'], 0.85, 5.0), 116.0)
for p in C['pages']: m.sfx(sfx.paper('rustle', 0.2, seed=int(p['t'] * 10)), at=p['t'], gain=-18)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
res = m.export(os.path.join(HERE, 'out/audio.wav'), tp=-1.6, spectrogram=os.path.join(HERE, 'out/audio_spec.png'))
print({k: res[k] for k in ('duration', 'lufs', 'true_peak') if k in res}, res.get('warnings'))
