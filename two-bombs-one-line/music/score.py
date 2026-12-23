"""Solo cello: one melodic line, a phrase per scene, spread over the time that scene takes to draw. D minor until he starts to rebuild, D major after.
Pizzicato is the second colour (the hops, the clock, the rebuilding years); one hand chime on the last leaf. True silence at both circles."""
import sys, os, json, numpy as np, soundfile as sf
LIB = os.environ.get('LIB') or os.path.expanduser('~/lemo-opuscar'); sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR, add
HERE = os.path.dirname(os.path.abspath(__file__)); E = json.load(open(os.path.join(HERE, '..', 'out', 'events.json')))
DUR = E['dur'] + 1; seg = {e['id']: (max(0, e['t']), e['t1']) for e in E['ev'] if e['type'] == 'seg'}; stops = [(e['t'], e['t1']) for e in E['ev'] if e['type'] == 'stop']
S.seed(7); buf = np.zeros((int(DUR * SR), 2), np.float32)
PH = [('hook', 'D3 A3 F3', .5), ('home', 'G3 Bb3 A3', .46), ('three', '*D3 *F3 *A3 E3', .5), ('portrait', 'D4 C4 A3 Bb3 G3 A3', .5), ('years', 'A3 D4 F4 E4', .55),
  ('shipyard', 'D3 F3 A3 G3 F3 E3 D3', .46), ('hiroshima', 'A3 Bb3 C4 A3', .48), ('circle', 'Bb3 A3 G3 E3', .5),
  ('bandaged', 'D3 E3', .34), ('train', 'G3 D3 G3 D3 A3 D3 Bb3 D3', .42), ('arrival', 'Bb3 D4 C4 A3', .5), ('bandage', 'A3 G3', .4), ('works', 'F3 G3', .42), ('clock', '*A3 *A3 *A3 *A3 *A3', .42), ('circle2', 'Bb3 A3 F3 E3 C#3', .52),
  ('stand', 'D3 E3', .34), ('hands', 'F3 A3 D4', .46), ('illness', 'D3 C#3 C3 B2 A2', .42), ('stair', 'A2 C3 D3 E3 F3', .44),
  ('rebuild', '*D3 *F#3 *A3 *D4 *A3 *F#3 *A3 *D4', .55), ('interpret', '*B3 *D4 *G3 *B3', .55), ('teacher', '*A3 *B3 *C#4 *D4', .55), ('ship', 'A3 D4', .5), ('poem', 'F#4 E4 D4', .5), ('dove', 'A4 F#4 E4', .52),
  ('listen', 'D4 A3 B3 G3 F#3 A3 D4', .48), ('certificate', 'G3 B3 D4 F#4 E4 D4', .5), ('others', 'G3 B3 A3 G3 F#3', .46), ('testimony', 'E4 D4 B3 A3 B3 D4', .48), ('un', 'F#4 E4 D4 F#4 A4', .54),
  ('chair', 'D4 B3 A3 F#3', .42), ('crown', 'D3 A3 B3 D4 F#4 E4 D4 F#4 A4 B4 A4', .54), ('shoot', 'F#4 E4 D4', .46)]
notes = []
for id_, ph, v in PH:
    a, b = seg[id_]; ps = ph.split(); w = np.ones(len(ps)); w[-1] = 1.35; c = a + np.concatenate([[0], np.cumsum(w)[:-1]]) / w.sum() * (b - a)
    notes += [(t, p, v) for t, p in zip(c, ps)]
arco = [(t, p, v) for t, p, v in notes if p[0] != '*']; allt = [n[0] for n in notes] + [seg['shoot'][1] + 1.2]
for k, (t, p, v) in enumerate(notes):
    nx = allt[k + 1]; end = min([s for s, _ in stops if s > t] + [1e9]); 
    if p[0] == '*': add(buf, S.note('cellos_pizz', p[1:], 1.0, vel=v), t, .62, -.08); continue
    d = min(nx - t + .18, 6.5); x = S.note('cellos', p, max(.3, d), vel=v, attack=.14 if d < 1.2 else .3, release=.5); add(buf, x, t, 1.25, -.12)
sh = seg['shoot'][0]
for dt, p, v, g in [(.9, 'D6', .5, .8), (3.9, 'A5', .4, .55)]: add(buf, S.note('hand_chimes', p, 4.0, vel=v), sh + dt, g, .2)
t = seg['shoot'][1] + 1.0
for p in ('D3', 'A3', 'F#4'): add(buf, S.note('cellos', p, DUR - t - 1.4, vel=.4, attack=.7, release=1.2), t, .85, -.1)
mix = S.room(buf, size=.55, mix=.22); g = np.ones(len(mix), np.float32)
for a, b in stops + [(seg['chair'][1] + .1, seg['crown'][0] - .02)]:
    i0, i1 = int(a * SR), int(b * SR); f = int(.09 * SR); g[i0:i1] = 0; g[i0 - f:i0] = np.linspace(1, 0, f)
mix *= g[:, None]; mix = mix / (np.abs(mix).max() + 1e-9) * .8
sf.write(os.path.join(HERE, '..', 'out', 'score.wav'), mix, SR); open(os.path.join(HERE, 'credits.txt'), 'w').write('\n'.join(S.credits(['cellos', 'cellos_pizz', 'hand_chimes']))); print('score', len(mix) / SR)
