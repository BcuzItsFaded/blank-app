"""28-bella-funeral soundtrack (30 s): sparse and cold. Slow music box in D minor over a low drone, a flat monitor tone,
three-then-more wooden knocks locked to the picture, gasps, siren pass, heartbeat, soil and paper foley. Reads cues.json."""
import sys, os, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'lib', 'audio'))
import mgaudio as mg
from mgaudio import sfx, drums, fm, samples, synth

HERE = os.path.dirname(os.path.abspath(__file__))
C = json.load(open(os.path.join(HERE, 'cues.json'))); DUR = C['duration']; B = 60 / C['bpm']
m = mg.Mix(duration=DUR, bpm=C['bpm'], anchor=0.0); m.group('music').level = -20; m.sfx_duck = 3.0
GLK, PNO = samples.inst('glock'), samples.inst('piano')
box = lambda n, v=0.5: mg.layer([(GLK.play(n, vel=v), 0, 0, 0), (fm.bell(n, 0.9, v * 0.7, 'celesta'), 0, -6, 0)])
piano = lambda ns, v=0.8, d=1.8: mg.layer([(PNO.play(n, dur=d, vel=v, release=0.5), 0.006 * i, 0, 0) for i, n in enumerate(ns)])
tbox = m.track('musicbox', level=-26, sends={'hall': -8, 'plate': -14}, pan=0.1)
tpad = m.track('pad', level=-27, sends={'hall': -10}); tpno = m.track('piano', level=-24, sends={'hall': -12}); ttk = m.track('taiko', level=-25, sends={'hall': -14})
theme = ['A5', 'D6', 'F6', 'E6', 'D6', 'A5', 'Bb5', 'A5']
def phrase(t0, notes=theme, v=0.45, step=B / 2):
    for i, n in enumerate(notes): tbox.add(box(n, v * (0.9 + 0.1 * (i % 2 == 0))), t0 + i * step)
tpad.add(synth.pad(['D2', 'A2', 'F3'], 9.4, 0.4, 'dark'), 0.0); tpad.add(synth.pad(['Bb1', 'F2', 'D3'], 8.0, 0.4, 'dark'), 9.5); tpad.add(synth.pad(['D1', 'A1', 'Eb2'], 12.0, 0.5, 'dark'), 17.9)
phrase(0.2, theme, 0.4); phrase(3.9, ['A5', 'D6', 'F6', 'E6', 'D6', 'C#6', 'D6', 'A5'], 0.35); phrase(18.4, theme, 0.35); phrase(26.9, theme, 0.35)
# hospital: flat monitor tone, sheet breath, doctor stamp
m.sfx(sfx.crt_whine(3.4), at=0.0, gain=-14)
m.sfx(sfx.whoosh(0.6, 'soft', direction=0, peak=0.5), at=C['breath_sheet'], gain=-12)
m.sfx(sfx.heartbeat(48), at=C['breath_sheet'] + 0.2, gain=-8)
m.sfx(sfx.stamp('rubber'), at=C['stamp'], gain=-1); m.sfx(sfx.impact('thud', 1.0), at=C['stamp'], gain=-3); tpno.add(piano(['D1', 'D2', 'Eb2']), C['stamp'])
for w in C['wipe']:
    m.sfx(sfx.paper('slide', 0.35, seed=int(w * 10)), at=w + 0.1, gain=-6); m.sfx(sfx.sticker_slap(), at=w + 0.45, gain=-3); ttk.add(drums.taiko('taiko', 0.75), w + 0.45)
# the knocking: dry wooden, spaced, getting insistent
for i, k in enumerate(C['knocks']):
    m.sfx(sfx.impact('thud', 0.7 + 0.1 * i), at=k, gain=-1); m.sfx(sfx.click('wood'), at=k, gain=-3 + i)
m.sfx(sfx.heartbeat(70), at=C['knocks'][-1] + 0.3, gain=-6)
# lid opens, first breath, gasping, siren
m.sfx(sfx.paper('slide', 0.5, seed=7), at=C['open'][0], gain=-5); m.sfx(sfx.whoosh(0.5, 'heavy', direction=1, peak=0.4), at=C['open'][0] + 0.1, gain=-7)
m.sfx(sfx.impact('cinematic', 1.0), at=C['breath'], gain=-1); tpno.add(piano(['D1', 'A1', 'Eb2', 'D3'], 0.95, 2.4), C['breath'])
for i in range(7): m.sfx(sfx.whoosh(0.45, 'air', direction=1 if i % 2 else -1, peak=0.5), at=C['breath'] + 0.3 + i * 0.4, gain=-9 + min(i, 3))
m.sfx(sfx.slide_whistle(True, 0.7, 700, 1500), at=C['siren'], gain=-8); m.sfx(sfx.slide_whistle(False, 0.7, 1500, 700), at=C['siren'] + 0.7, gain=-8)
# ambulance pass
m.sfx(sfx.whoosh(1.4, 'heavy', direction=1, peak=0.5), at=C['ambulance'][0] + 0.7, gain=-5)
for i in range(3): m.sfx(sfx.slide_whistle(i % 2 == 0, 0.45, 800, 1400), at=C['ambulance'][0] + 0.1 + i * 0.5, gain=-10)
# seven days: one scratch per crossed-out day, final low note
for i in range(7): m.sfx(sfx.pen('marker', 0.2, seed=40 + i), at=C['days'][0] + i * C['days'][1], gain=-6)
m.sfx(sfx.downlifter(1.5), at=C['days'][0] + 6 * C['days'][1] + 0.2, gain=-8); tpno.add(piano(['D1', 'A1', 'F2']), 21.3)
# the question and the burial
m.sfx(sfx.riser(1.4, 'noise'), at=C['wipe'][3] + 0.1, gain=-10); m.sfx(sfx.heartbeat(60), at=C['wipe'][3] + 0.8, gain=-7)
f0, f1 = C['fill']
for i in range(10): m.sfx(sfx.paper('crumple', 0.3, seed=60 + i), at=f0 + i * 0.28, gain=-9); m.sfx(sfx.impact('soft', 0.6), at=f0 + 0.1 + i * 0.28, gain=-9)
for k in C['knock_under']: m.sfx(sfx.impact('thud', 0.8), at=k, gain=-5 + (k - C['knock_under'][0]) * 1.5 * -1); m.sfx(sfx.click('wood'), at=k + 0.02, gain=-8)
m.sfx(sfx.sub_drop(), at=C['cross'], gain=-4); m.sfx(sfx.impact('cinematic', 1.0), at=C['cross'], gain=-1); tpno.add(piano(['D1', 'A1', 'D2', 'F2']), C['cross'])
# the card: tape, paper, held low chord
m.sfx(sfx.tape_rip(0.4), at=C['card'] - 0.1, gain=-8); m.sfx(sfx.typewriter(), at=C['card'] + 0.5, gain=-12)
m.sfx(sfx.stamp('rubber'), at=C['source'], gain=-4); tpno.add(piano(['D1', 'A1', 'D2', 'F2', 'A2'], 0.85, 3.4), C['source'] + 0.3)
for p in C['pages']: m.sfx(sfx.paper('rustle', 0.2, seed=int(p['t'] * 10)), at=p['t'], gain=-16)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
res = m.export(os.path.join(HERE, 'out/audio.wav'), tp=-1.6, spectrogram=os.path.join(HERE, 'out/audio_spec.png'))
print({k: res[k] for k in ('duration', 'lufs', 'true_peak') if k in res}, res.get('warnings'))
