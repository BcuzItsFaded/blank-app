"""27-tongue-louse soundtrack (30 s): eerie music box over a dark drone, wet squelch/gloop foley for the parasite,
paper slaps for the collage cuts, heartbeat under the reveal. Every hit reads cues.json."""
import sys, os, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'lib', 'audio'))
import mgaudio as mg
from mgaudio import sfx, drums, fm, samples, synth

HERE = os.path.dirname(os.path.abspath(__file__))
C = json.load(open(os.path.join(HERE, 'cues.json')))
DUR = C['duration']; B = 60 / C['bpm']
m = mg.Mix(duration=DUR, bpm=C['bpm'], anchor=0.0)
m.group('music').level = -20; m.sfx_duck = 2.5
GLK, PNO = samples.inst('glock'), samples.inst('piano')
box = lambda n, v=0.55: mg.layer([(GLK.play(n, vel=v), 0, 0, 0), (fm.bell(n, 0.9, v * 0.7, 'celesta'), 0, -6, 0)])
piano = lambda ns, v=0.8, d=1.6: mg.layer([(PNO.play(n, dur=d, vel=v, release=0.4), 0.005 * i, 0, 0) for i, n in enumerate(ns)])
tbox = m.track('musicbox', level=-25, sends={'hall': -8, 'plate': -14}, pan=0.1)
tpad = m.track('pad', level=-27, sends={'hall': -10})
tpno = m.track('piano', level=-24, sends={'hall': -12})
ttk = m.track('taiko', level=-24, sends={'hall': -14})

theme = ['A5', 'D6', 'F6', 'E6', 'D6', 'A5', 'Bb5', 'A5']
def phrase(t0, notes=theme, v=0.5, step=B / 2):
    for i, n in enumerate(notes): tbox.add(box(n, v * (0.9 + 0.1 * (i % 2 == 0))), t0 + i * step)
tpad.add(synth.pad(['D2', 'A2', 'F3'], 10.0, 0.45, 'dark'), 0.0)
tpad.add(synth.pad(['Bb1', 'F2', 'D3'], 9.0, 0.45, 'dark'), 10.3)
tpad.add(synth.pad(['D1', 'A1', 'Eb2'], 10.0, 0.5, 'dark'), 19.4)
phrase(0.1); phrase(2.9, ['A5', 'D6', 'F6', 'E6', 'D6', 'C#6', 'D6', 'A5'], 0.45); phrase(10.9, theme, 0.4); phrase(19.8, theme, 0.4); phrase(25.3, ['A5', 'D6', 'F6', 'E6', 'D6', 'A5', 'Bb5', 'A5'], 0.4)

# scene 1: crawl in, tongue dies
m.sfx(sfx.squelch(0.5), at=C['louse_in'][0] + 0.2, gain=-8)
for i in range(6): m.sfx(sfx.tick('wood'), at=C['louse_in'][0] + 0.1 + i * 0.3, gain=-14)
m.sfx(sfx.gloop(0.9, 0.5), at=C['louse_in'][1] - 0.2, gain=-6)
m.sfx(sfx.downlifter(1.6), at=C['wither_a'][0] + 1.2, gain=-8)
m.sfx(sfx.impact('thud', 1.0), at=C['wither_a'][0], gain=-2); tpno.add(piano(['D1', 'D2', 'Eb2']), C['wither_a'][0])
m.sfx(sfx.morph(1.6, False), at=C['wither_a'][0], gain=-8)
# wipes
for w in C['wipe']:
    m.sfx(sfx.paper('slide', 0.35, seed=int(w * 10)), at=w + 0.15, gain=-6); m.sfx(sfx.sticker_slap(), at=w + 0.3, gain=-2)
    ttk.add(drums.taiko('taiko', 0.8), w + 0.3)
# ocean
m.sfx(sfx.bubbles(2.5, 14), at=C['pass'][0] + 0.2, gain=-10); m.sfx(sfx.whoosh(1.2, 'soft', direction=1, peak=0.5), at=C['pass'][0] + 0.8, gain=-12)
m.sfx(sfx.splash(0.6), at=C['pass'][0] + 0.3, gain=-10)
for t in (7.2, 8.6): m.sfx(sfx.paper('flip', 0.2, seed=int(t * 10)), at=t, gain=-10)
# anatomy
g0, g1 = C['gill_path']
m.sfx(sfx.squelch(0.8), at=g0 + 0.5, gain=-8); m.sfx(sfx.gloop(0.8, 0.5), at=g0 + 1.2, gain=-8)
m.sfx(sfx.heartbeat(70), at=g1 - 0.5, gain=-6)
m.sfx(sfx.impact('soft', 1.0), at=g1, gain=-3); tpno.add(piano(['C#1', 'D1', 'G#1']), g1)
m.sfx(sfx.morph(1.4, False), at=C['wither_b'][0], gain=-8); m.sfx(sfx.sparkle(0.8, 10, key='D', mode='minor_pentatonic', seed=4), at=C['wither_b'][1] - 0.3, gain=-16)
# replacement + question
m.sfx(sfx.stamp('wood'), at=15.5, gain=-3); ttk.add(drums.taiko('taiko', 0.9), 15.5)
m.sfx(sfx.riser(1.3, 'noise'), at=C['question'], gain=-10); m.sfx(sfx.impact('cinematic', 1.1), at=C['question'], gain=0); tpno.add(piano(['D1', 'A1', 'Eb2', 'D3'], 0.95, 2.4), C['question'])
m.sfx(sfx.heartbeat(80), at=C['question'] + 0.6, gain=-8)
# alive
for i in range(5): m.sfx(sfx.pop('bubble', 0.9 + 0.1 * i), at=19.9 + i * 0.5, gain=-14, pan=-0.5 + 0.25 * i)
for st, g in ((C['stamp1'], -2), (C['stamp2'], -2)): m.sfx(sfx.stamp('rubber'), at=st, gain=g); ttk.add(drums.taiko('taiko', 0.95), st)
m.sfx(sfx.impact('punch', 1.0), at=C['stamp2'], gain=-3)
# specimen card
m.sfx(sfx.tape_rip(0.4), at=C['card'] - 0.1, gain=-8)
for i in range(4): m.sfx(sfx.click('hard'), at=C['card'] + 0.3 + i * 0.12, gain=-12)
m.sfx(sfx.typewriter(), at=C['card'] + 1.1, gain=-12)
m.sfx(sfx.stamp('rubber'), at=C['source'], gain=-4)
tpno.add(piano(['D1', 'A1', 'D2', 'F2', 'A2'], 0.85, 3.5), C['source'] + 0.4)
for p in C['pages']: m.sfx(sfx.paper('rustle', 0.2, seed=int(p['t'] * 10)), at=p['t'], gain=-16)

os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
res = m.export(os.path.join(HERE, 'out/audio.wav'), tp=-1.6, spectrogram=os.path.join(HERE, 'out/audio_spec.png'))
print({k: res[k] for k in ('duration', 'lufs', 'true_peak') if k in res}, res.get('warnings'))
