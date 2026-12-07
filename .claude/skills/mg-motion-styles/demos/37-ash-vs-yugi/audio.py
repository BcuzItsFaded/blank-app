"""37-ash-vs-yugi soundtrack (2 min): a tense two-sided score. Bright staccato pizzicato for Ash's side, a low modal choir-pad
and gong for Yugi's, then a drum-driven battle with zaps, fire whooshes and impacts, a rising light swell for the summon,
a stinger for the verdict and table ticks. Reads cues.json."""
import sys, os, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'lib', 'audio'))
import mgaudio as mg
from mgaudio import sfx, drums, fm, samples, synth, pluck

HERE = os.path.dirname(os.path.abspath(__file__))
C = json.load(open(os.path.join(HERE, 'cues.json'))); DUR = C['duration']; W = C['wipe']
m = mg.Mix(duration=DUR, bpm=C['bpm'], anchor=0.0); m.group('music').level = -20; m.sfx_duck = 3.0
PNO = samples.inst('piano'); MAR = samples.inst('marimba'); GLK = samples.inst('glock')
piano = lambda ns, v=0.85, d=2.6: mg.layer([(PNO.play(n, dur=d, vel=v, release=0.6), 0.006 * i, 0, 0) for i, n in enumerate(ns)])
mar = lambda n, v=0.6, d=0.4: MAR.play(n, dur=d, vel=v, release=0.2)
tpad = m.track('pad', level=-26, sends={'hall': -10}); tpno = m.track('piano', level=-25, sends={'hall': -12}); ttk = m.track('taiko', level=-23, sends={'hall': -14})
tm = m.track('marimba', level=-25, sends={'room': -10, 'plate': -16}); tz = m.track('pizz', level=-26, sends={'room': -12})
B = 60 / C['bpm']
tpad.add(synth.pad(['D2', 'A2', 'F3'], 36.0, 0.35, 'warm'), 0.0)
tpad.add(synth.pad(['D2', 'A2', 'C3', 'F3'], 30.0, 0.4, 'dark'), W[1])
tpad.add(synth.pad(['D1', 'A1', 'Eb2'], 40.0, 0.45, 'dark'), W[2])
tpad.add(synth.pad(['D2', 'A2', 'F#3', 'C#4'], 17.0, 0.5, 'warm'), W[3])
# intro hit and a pulse under the VS card
m.sfx(sfx.impact('cinematic', 1.0), at=1.0, gain=-2); ttk.add(drums.taiko('taiko', 1.0), 1.0)
for i in range(8): ttk.add(drums.taiko('dagu', 0.35 + 0.05 * i), 3.0 + i * B)
# Ash's side: bright staccato notes as badges pop in
for i in range(6): tz.add(pluck.pizz(['D4', 'F4', 'A4', 'D5', 'A4', 'F4'][i], 0.12, 0.7), C['roster'] + i * 0.5); m.sfx(sfx.pop('soft', 1.0 + 0.1 * i), at=C['roster'] + i * 0.5, gain=-8)
m.sfx(sfx.zap(0.4) if hasattr(sfx, 'zap') else sfx.click('hard'), at=C['roster'] + 0.05, gain=-6)
m.sfx(sfx.sparkle(1.2, 16, key='D', mode='major_pentatonic', seed=3), at=C['mega'], gain=-8)
# Yugi's side: gong for the pendant, choir pad swells, a hit per card
m.sfx(sfx.impact('metal', 1.0), at=C['puzzle'], gain=-4); m.sfx(sfx.shimmer_hit('D6'), at=C['puzzle'] + 0.1, gain=-8)
for t0 in (C['magician'], C['gods']): m.sfx(sfx.paper('flip', 0.25, seed=int(t0)), at=t0, gain=-4); tpno.add(piano(['D2', 'A2']), t0)
for i in range(3): m.sfx(sfx.stamp('wood'), at=C['gods'] + i * 0.9, gain=-5)
m.sfx(sfx.riser(3.0, 'hybrid'), at=C['holactie'] - 2.4, gain=-9); m.sfx(sfx.shimmer_hit('A5'), at=C['holactie'] + 0.6, gain=-4); m.sfx(sfx.sparkle(2.0, 24, key='D', mode='major_pentatonic', seed=9), at=C['holactie'] + 0.6, gain=-7)
m.sfx(sfx.impact('cinematic', 1.0), at=C['zorc'], gain=-2); tpno.add(piano(['D1', 'A1', 'Eb2', 'D3']), C['zorc'])
# scene changes
for w in W:
    m.sfx(sfx.paper('slide', 0.35, seed=int(w * 10)), at=w + 0.1, gain=-6); m.sfx(sfx.sticker_slap(), at=w + 0.45, gain=-3); ttk.add(drums.taiko('taiko', 0.8), w + 0.45)
# the battle
for i in range(20): ttk.add(drums.taiko('taiko' if i % 4 == 0 else 'dagu', 0.5 + 0.02 * i), W[2] + 1.0 + i * (B / 1.0 * 0.75))
m.sfx(sfx.whoosh(1.0, 'swish', direction=1, peak=0.6), at=C['b_pika'], gain=-4); m.sfx(sfx.laser('zap') if hasattr(sfx, 'laser') else sfx.click('hard'), at=C['b_pika'] + 0.6, gain=-6); m.sfx(sfx.impact('punch', 0.9), at=C['b_pika'] + 1.4, gain=-4)
m.sfx(sfx.whoosh(2.0, 'fire', direction=0, peak=0.4), at=C['b_char'], gain=-6)
for k in range(3): m.sfx(sfx.impact('punch', 0.8), at=C['b_char'] + 0.6 + k * 0.9, gain=-6)
m.sfx(sfx.impact('thud', 1.0), at=C['b_lucario'] + 1.6, gain=-2); m.sfx(sfx.boom(1.5, 44), at=C['b_lucario'] + 1.6, gain=-6)
for k in range(5): m.sfx(sfx.whoosh(0.4, 'swish', direction=1 if k % 2 else -1, peak=0.5), at=C['b_dom'] + k * 0.5, gain=-8)
m.sfx(sfx.hud_alert() if hasattr(sfx, 'hud_alert') else sfx.click('hard'), at=C['b_traps'], gain=-8); m.sfx(sfx.paper('flip', 0.3, seed=7), at=C['b_traps'] + 0.4, gain=-4)
m.sfx(sfx.riser(2.4, 'hybrid'), at=C['b_hol'] - 1.0, gain=-7); m.sfx(sfx.impact('cinematic', 1.0), at=C['b_hol'] + 1.4, gain=-1); m.sfx(sfx.sparkle(3.0, 26, key='D', mode='major_pentatonic', seed=12), at=C['b_hol'] + 1.4, gain=-7)
m.sfx(sfx.slide_whistle(False, 0.8, 900, 400), at=C['b_arc'] + 0.4, gain=-9)
for k in range(10): m.sfx(sfx.tick('clock'), at=C['b_chance'] + k * 0.9, gain=-9)
# verdict
m.sfx(sfx.stamp('rubber'), at=C['verdict'] + 0.6, gain=-1); m.sfx(sfx.impact('cinematic', 1.1), at=C['verdict'] + 0.6, gain=-1); tpno.add(piano(['D1', 'A1', 'D2', 'F#2', 'A2'], 0.95, 4.0), C['verdict'] + 0.6)
m.sfx(sfx.sparkle(2.5, 22, key='D', mode='major_pentatonic', seed=15), at=C['verdict'] + 0.8, gain=-8)
# stats table ticks
for i in range(7): m.sfx(sfx.pop('soft', 1.0 + 0.05 * i), at=W[4] + 0.3 + i * 0.55, gain=-8); tm.add(mar(['D4', 'F4', 'A4', 'D5', 'F5', 'A5', 'D6'][i]), W[4] + 0.3 + i * 0.55)
for p in C['pages']: m.sfx(sfx.paper('rustle', 0.2, seed=int(p['t'] * 10)), at=p['t'], gain=-18)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
res = m.export(os.path.join(HERE, 'out/audio.wav'), tp=-1.6, spectrogram=os.path.join(HERE, 'out/audio_spec.png'))
print({k: res[k] for k in ('duration', 'lufs', 'true_peak') if k in res}, res.get('warnings'))
