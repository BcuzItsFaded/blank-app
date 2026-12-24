"""Nylon guitar, double bass, a little vibraphone and shaker. Each section starts its own bar grid on the scene it belongs to (84 bpm).
D minor until the house is built, D major after it. Nothing at all while the two cities are blank, and after the empty chair."""
import sys, os, json, numpy as np, soundfile as sf
LIB = os.environ.get('LIB') or os.path.expanduser('~/lemo-opuscar'); sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR, add
HERE = os.path.dirname(os.path.abspath(__file__)); E = json.load(open(os.path.join(HERE, '..', 'out', 'events.json'))); DUR = E['dur'] + 1
V = {e['id']: (e['t'], e['t'] + e['dur']) for e in E['ev'] if e['type'] == 'vo'}; S.seed(12); rng = np.random.default_rng(4); BPM = 84; B = 60 / BPM
buf = np.zeros((int(DUR * SR), 2), np.float32); cache = {}
def play(inst, p, t, d, v, g, pan):
    if t < 0 or t > DUR - .3: return
    k = (inst, p, round(d, 1), round(v, 1)); cache.setdefault(k, None)
    if cache[k] is None: cache[k] = S.note(inst, p, round(d, 1), vel=round(v, 1))
    add(buf, cache[k], t + rng.normal(0, .006), g, pan)
CH = {'Dm': ('D2', ['A3', 'D4', 'F4', 'A4']), 'Bb': ('Bb1', ['F3', 'Bb3', 'D4', 'F4']), 'F': ('F2', ['C4', 'F4', 'A4', 'C5']), 'C': ('C2', ['G3', 'C4', 'E4', 'G4']), 'Gm': ('G2', ['G3', 'Bb3', 'D4', 'G4']), 'A': ('A1', ['A3', 'C#4', 'E4', 'A4']),
      'D': ('D2', ['A3', 'D4', 'F#4', 'A4']), 'Bm': ('B1', ['F#3', 'B3', 'D4', 'F#4']), 'G': ('G2', ['G3', 'B3', 'D4', 'G4']), 'A7': ('A1', ['G3', 'C#4', 'E4', 'A4']), 'Em': ('E2', ['G3', 'B3', 'E4', 'G4'])}
PAT = {'sparse': [(0, 0), (1.5, 2), (2.5, 1)], 'walk': [(0, 0), (1, 2), (1.5, 3), (2.5, 1), (3, 2)], 'move': [(0, 0), (.5, 1), (1, 2), (1.5, 3), (2, 1), (2.5, 2), (3, 3), (3.5, 2)]}
def section(a, b, chords, pat, bass=0, shake=0, vib=(), v=.55, stop=None):
    bar = 0; t = a
    while t < b - .25:
        c = chords[bar % len(chords)]; root, up = CH[c]; end = stop or b
        for bt, i in PAT[pat]:
            q = t + bt * B
            if q < b - .15: play('guitar_nylon', up[i], q, min(2.6, end - q), v * (1.1 if bt == 0 else .85 + .1 * rng.random()), .8, -.18)
        if bass:
            for bt, k in ((0, 0), (2, 0)) if bass == 1 else ((0, 0), (1.5, 0), (2, 0), (3.5, 0)):
                q = t + bt * B
                if q < b - .2: play('jazz_bass', root, q, min(1.5 if bass == 1 else 1.0, end - q), .6, .62, .06)
        if shake:
            for h in range(8):
                q = t + h * .5 * B
                if q < b - .1: add(buf, SH[h % 2], q, .1 * shake * (1 if h % 2 else .65), .3)
        for bt, p, at in vib:
            if at == bar % max(1, len(chords)): play('vibraphone', p, t + bt * B, 2.5, .45, .34, .25)
        t += 4 * B; bar += 1
SH = [S.hit('shaker', 'down', vel=.5), S.hit('shaker', 'up', vel=.5)]
sb1, sb2 = V['b3'][1] + .1, V['d1'][1] + .1
section(V['a1'][0] - .5, V['a4'][0], ['Dm', 'Bb'], 'sparse', 0)
section(V['a4'][0], V['b1'][0] - .1, ['F', 'C', 'Dm'], 'walk', 1, vib=[(0, 'A4', 0), (2, 'D5', 2)])
section(V['b1'][0], V['b3'][0], ['Dm', 'F', 'Gm', 'Dm', 'Bb'], 'walk', 1, v=.5)
section(V['b3'][0], sb1, ['Gm', 'A'], 'sparse', 1, v=.5, stop=sb1)
section(V['b4'][0], V['c1'][0], ['Dm'], 'sparse', 0, v=.4)
section(V['c1'][0], V['c3'][0], ['Bb', 'F', 'C', 'Dm'], 'walk', 1, vib=[(0, 'F5', 2)])
for i in range(6): play('guitar_nylon', 'A3', V['c3'][0] + i * B, .5, .45, .6, -.1)      # the clock
section(V['d1'][0], sb2, ['Bb', 'Gm', 'A'], 'sparse', 1, v=.5, stop=sb2)
section(V['d2'][0], V['d4'][0], ['Dm', 'F'], 'sparse', 0, v=.42, vib=[(3, 'C5', 1)])
section(V['d4'][0], V['d5'][0], ['Dm', 'Gm'], 'sparse', 1, v=.4)
section(V['d5'][0], V['e1'][0], ['Bb', 'A7'], 'walk', 1)
section(V['e1'][0], V['e4'][0], ['D', 'G', 'Bm', 'A7'], 'move', 2, 1, vib=[(0, 'F#5', 0), (2, 'A5', 0), (0, 'D5', 2)])
section(V['e4'][0], V['f1'][0], ['G', 'D', 'Em', 'A7'], 'walk', 1, .6, vib=[(1, 'B4', 0)])
section(V['f1'][0], V['f4'][1] + .2, ['D', 'Bm', 'G', 'A7'], 'move', 2, .9, vib=[(0, 'A4', 0), (2, 'D5', 0), (0, 'B4', 2)])
section(V['g1'][0], V['g1'][1] - .4, ['Bm', 'G'], 'sparse', 0, v=.4, stop=V['g1'][1] + .7)
section(V['g2'][0] - .1, V['g3'][0], ['G', 'A7'], 'move', 1, .8, vib=[(0, 'D5', 0), (2, 'E5', 1)])
section(V['g3'][0], V['g4'][0] - .1, ['D', 'G', 'A7'], 'move', 2, 1, vib=[(0, 'F#5', 0), (2, 'D5', 0), (0, 'B4', 1), (0, 'E5', 2)])
section(V['g4'][0], V['g6'][0], ['Bm'], 'sparse', 1, vib=[(0, 'F#4', 0)])
section(V['g6'][0], V['g7'][0], ['G'], 'walk', 1); section(V['g7'][0], V['g7'][1] - .3, ['D', 'A7'], 'move', 2, 1, vib=[(0, 'A4', 0)])
t = V['g7'][1] - .05
for i, (n, p) in enumerate([('jazz_bass', 'D2'), ('guitar_nylon', 'A3'), ('guitar_nylon', 'D4'), ('guitar_nylon', 'F#4'), ('guitar_nylon', 'A4'), ('vibraphone', 'D5')]): play(n, p, t + i * .035, 2.4, .6, .75, 0)
mix = S.room(buf, size=.4, mix=.16); g = np.ones(len(mix), np.float32)
for a, b in ((sb1, V['b4'][0] - .02), (sb2, V['d2'][0] - .02), (V['g1'][1] + .7, V['g2'][0] - .15)):
    i0, i1 = int(a * SR), int(b * SR); f = int(.12 * SR); g[i0:i1] = 0; g[i0 - f:i0] = np.linspace(1, 0, f)
mix *= g[:, None]; mix = mix / np.abs(mix).max() * .8; sf.write(os.path.join(HERE, '..', 'out', 'score.wav'), mix, SR)
open(os.path.join(HERE, 'credits.txt'), 'w').write('\n'.join(S.credits(['guitar_nylon', 'jazz_bass', 'vibraphone', 'shaker']))); print('score', round(len(mix) / SR, 1))
