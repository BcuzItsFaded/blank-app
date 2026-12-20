"""33-capgras soundtrack (2 min): cold drone, a warm music box in the hook that thins out as the faces go blank, heartbeat
under the brain scenes, a scissors snip and a drop to near-silence at the cut, an unsettled low pulse for the contradiction,
a phone ring, then a warm resolving chord on 'Different wire.' Reads cues.json."""
import sys, os, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'lib', 'audio'))
import mgaudio as mg
from mgaudio import sfx, drums, fm, samples, synth

HERE = os.path.dirname(os.path.abspath(__file__))
C = json.load(open(os.path.join(HERE, 'cues.json'))); DUR = C['duration']; B = 60 / C['bpm']
m = mg.Mix(duration=DUR, bpm=C['bpm'], anchor=0.0); m.group('music').level = -20; m.sfx_duck = 3.0
GLK, PNO = samples.inst('glock'), samples.inst('piano')
box = lambda n, v=0.5: mg.layer([(GLK.play(n, vel=v), 0, 0, 0), (fm.bell(n, 0.9, v * 0.7, 'celesta'), 0, -6, 0)])
piano = lambda ns, v=0.8, d=2.4: mg.layer([(PNO.play(n, dur=d, vel=v, release=0.6), 0.006 * i, 0, 0) for i, n in enumerate(ns)])
tbox = m.track('musicbox', level=-26, sends={'hall': -8, 'plate': -14}, pan=0.1); tpad = m.track('pad', level=-27, sends={'hall': -10})
tpno = m.track('piano', level=-25, sends={'hall': -12}); ttk = m.track('taiko', level=-25, sends={'hall': -14})
# bed: cold pad throughout, warm chord at the end
tpad.add(synth.pad(['D2', 'A2', 'F3'], 30.0, 0.4, 'warm'), 0.0)
tpad.add(synth.pad(['D1', 'A1', 'Eb2'], 40.0, 0.4, 'dark'), 15.0)
tpad.add(synth.pad(['Bb1', 'F2', 'Db3'], 30.0, 0.35, 'dark'), 55.0); tpad.add(synth.pad(['Bb1', 'F2', 'Db3'], 20.0, 0.35, 'dark'), 84.5)
tpad.add(synth.pad(['D2', 'A2', 'F#3', 'C#4'], 18.0, 0.45, 'warm'), 102.0)
# hook: music box that thins as the faces go blank
theme = ['A5', 'D6', 'F6', 'E6', 'D6', 'A5', 'Bb5', 'A5']
for i in range(18):
    v = 0.45 * (1 - 0.8 * min(1, max(0, (i * B / 2 - 6) / 9)))
    if v > 0.05: tbox.add(box(theme[i % 8], v), 0.4 + i * B / 2)
m.sfx(sfx.downlifter(2.0), at=C['blank'][1] - 1.6, gain=-8)
# scene changes
for w in C['wipe']:
    m.sfx(sfx.paper('slide', 0.35, seed=int(w * 10)), at=w + 0.1, gain=-6); m.sfx(sfx.sticker_slap(), at=w + 0.45, gain=-3); ttk.add(drums.taiko('taiko', 0.75), w + 0.45)
# the condition + imposter
m.sfx(sfx.impact('cinematic', 1.0), at=C['imposter'], gain=-2); tpno.add(piano(['D1', 'A1', 'Eb2']), C['imposter'])
# the working brain: heartbeat and soft beads
for k in range(int((C['flow'][1] - C['flow'][0]) / 1.0)): m.sfx(sfx.heartbeat(60), at=C['flow'][0] + k * 1.0, gain=-10)
for i, n in enumerate(['D5', 'F5', 'A5', 'D6']): tbox.add(box(n, 0.35), C['fusiform'] + i * 0.3)
m.sfx(sfx.shimmer_hit('D6'), at=C['amygdala'], gain=-8)
# the cut: snip, then near-silence
m.sfx(sfx.riser(3.0, 'tonal'), at=C['snip'][0], gain=-12)
m.sfx(sfx.scissors(), at=C['snip'][1] - 0.15, gain=-1); m.sfx(sfx.impact('thud', 1.0), at=C['snip'][1], gain=-3)
m.tape_stop(C['snip'][1] + 0.05, 0.5, resume=True) if False else None
tpno.add(piano(['D1', 'D2']), C['snip'][1] + 0.1)
# contradiction and the invented explanation: unsettled low pulse
for k in range(12): ttk.add(drums.taiko('dagu', 0.3 + 0.03 * k), C['bubble1'] - 1.0 + k * 1.2)
m.sfx(sfx.pop('soft', 1.0), at=C['bubble1'], gain=-6); m.sfx(sfx.pop('soft', 0.8), at=C['bubble2'], gain=-6)
m.sfx(sfx.impact('cinematic', 1.0), at=C['bubble2'] + 1.0, gain=-2)
# impact cards
for t0 in C['cards']: m.sfx(sfx.stamp('wood'), at=t0, gain=-3); tpno.add(piano(['D1', 'A1']), t0)
# phone: ring, then warmth
for k in range(4): m.sfx(sfx.ding('A5'), at=C['ring'][0] + k * 0.9, gain=-5)
m.sfx(sfx.sparkle(1.4, 14, key='D', mode='major_pentatonic', seed=3), at=C['voice'], gain=-8)
for i, n in enumerate(['D5', 'F#5', 'A5', 'D6', 'F#6']): tbox.add(box(n, 0.5), C['voice'] + i * 0.35)
m.sfx(sfx.heartbeat(72), at=C['voice'] + 0.4, gain=-6)
m.sfx(sfx.stamp('rubber'), at=C['wire_line'], gain=-3); tpno.add(piano(['D2', 'A2', 'D3', 'F#3'], 0.85, 4.0), C['wire_line'] + 0.1)
for p in C['pages']: m.sfx(sfx.paper('rustle', 0.2, seed=int(p['t'] * 10)), at=p['t'], gain=-18)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
res = m.export(os.path.join(HERE, 'out/audio.wav'), tp=-1.6, spectrogram=os.path.join(HERE, 'out/audio_spec.png'))
print({k: res[k] for k in ('duration', 'lufs', 'true_peak') if k in res}, res.get('warnings'))
