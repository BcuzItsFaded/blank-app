"""A small night waltz: nylon guitar and vibraphone, with double bass and cellos under it. It stops dead when the engine is lit behind the Moon, and
nothing plays until the signal comes back. During the reading and the good-night, the vibraphone plays "Silent Night" (F. X. Gruber, 1818, public domain). 84 bpm, three in a bar."""
import sys, os, json, numpy as np, soundfile as sf
LIB = os.environ.get('LIB') or os.path.expanduser('~/lemo-opuscar'); sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR, add
HERE = os.path.dirname(os.path.abspath(__file__)); E = json.load(open(os.path.join(HERE, '..', 'out', 'events.json'))); DUR = E['dur'] + 1
V = {e['id']: (e['t'], e['t'] + e['dur']) for e in E['ev'] if e['type'] == 'vo'}; S.seed(8); rng = np.random.default_rng(9); BPM = 84; B = 60 / BPM
buf = np.zeros((int(DUR * SR), 2), np.float32); cache = {}
def play(inst, p, t, d, v, g, pan):
    if t < 0 or t > DUR - .3: return
    k = (inst, p, round(d, 1), round(v, 1)); cache.setdefault(k, None)
    if cache[k] is None: cache[k] = S.note(inst, p, round(d, 1), vel=round(v, 1))
    add(buf, cache[k], t + rng.normal(0, .006), g, pan)
CH = {'C': ('C2', ['G3', 'C4', 'E4', 'G4']), 'G': ('G2', ['G3', 'B3', 'D4', 'G4']), 'F': ('F2', ['A3', 'C4', 'F4', 'A4']), 'Am': ('A1', ['A3', 'C4', 'E4', 'A4']), 'Dm': ('D2', ['A3', 'D4', 'F4', 'A4']), 'Em': ('E2', ['G3', 'B3', 'E4', 'G4']), 'E': ('E2', ['G#3', 'B3', 'E4', 'G#4'])}
PAT = {'waltz': [(0, 0), (1, 1), (1.5, 2), (2, 3), (2.5, 2)], 'thin': [(0, 0), (1.5, 2)], 'soft': [(0, 0), (1, 2), (2, 1)]}
s = lambda i: V[i][0]; e = lambda i: V[i][1]
def tune(a, b, chords, pat, bass=1, v=.48, bells=()):
    bar = 0; t = a
    while t < b - .3:
        root, up = CH[chords[bar % len(chords)]]
        for bt, i in PAT[pat]:
            q = t + bt * B
            if q < b - .1: play('guitar_nylon', up[i], q, min(2.4, b + .3 - q), v * (1.1 if bt == 0 else .82 + .1 * rng.random()), .8, -.18)
        if bass: play('jazz_bass', root, t, 1.5, .5, .5, .06)
        for at, bt, p in bells:
            if at == bar % len(chords) and t + bt * B < b - .1: play('vibraphone', p, t + bt * B, 2.4, .42, .34, .25)
        t += 3 * B; bar += 1
def low(a, b, roots, v=.4, g=.6):
    L = (b - a) / len(roots)
    for i, (lo, hi) in enumerate(roots): play('cellos', lo, a + i * L, L + .5, v, g, -.1); play('cellos', hi, a + i * L + .05, L + .5, v * .85, g * .7, .15)
SN = [('G4', 1.5), ('A4', .5), ('G4', 1), ('E4', 3), ('G4', 1.5), ('A4', .5), ('G4', 1), ('E4', 3), ('D5', 2), ('D5', 1), ('B4', 3), ('C5', 2), ('C5', 1), ('G4', 3), ('A4', 2), ('A4', 1), ('C5', 1.5), ('B4', .5), ('A4', 1), ('G4', 1.5), ('A4', .5), ('G4', 1), ('E4', 3)]
def silent(t, n, bt, v=.5):
    for p, d in SN[:n]: play('vibraphone', p, t, d * bt + 1.2, v, .5, .2); t += d * bt
    return t
low(.2, s('a2') - .1, [('A1', 'E2'), ('D2', 'A2')], .36); tune(s('a1') + 1.2, s('a2') - .2, ['Am', 'Dm'], 'thin', 0, .4)
low(s('a2'), s('a3') + .5, [('A1', 'E2')], .42)
tune(s('a4') - .05, s('b1') - .2, ['C', 'F', 'G', 'C'], 'waltz', 1, .52, [(0, 0, 'E5'), (0, 1.5, 'G5'), (1, 0, 'A5'), (2, 0, 'G5'), (3, 0, 'C6')])
tune(s('b1'), s('b2') - .1, ['Am', 'F', 'C', 'G'], 'waltz', 1, .5); tune(s('b2'), s('b3') - .1, ['F', 'C', 'G'], 'waltz', 1, .52, [(0, 0, 'A4'), (1, 1, 'E5'), (2, 0, 'D5')])
low(s('b3'), s('b4') + 2, [('D2', 'A2'), ('A1', 'E2')], .4); tune(s('b4') + 2.2, s('c1') - .3, ['Am', 'F', 'C', 'G'], 'soft', 0, .42)
low(s('c1'), s('c2'), [('F2', 'C3')], .36); tune(s('c2'), s('c4') - .1, ['C', 'Em', 'F', 'C'], 'waltz', 1, .5, [(0, 0, 'G4'), (0, 2, 'C5'), (1, 0, 'E5'), (2, 0, 'A5'), (3, 0, 'G5')]); low(s('c2'), s('c4'), [('C2', 'G2'), ('F2', 'C3')], .36)
tune(s('c4'), s('c5') - .1, ['Am', 'Dm'], 'soft', 1, .44); tune(s('c5'), s('d1') - .3, ['F', 'C', 'G', 'C'], 'waltz', 1, .5, [(0, 0, 'C5'), (1, 0, 'E5'), (2, 0, 'D5'), (3, 0, 'G5')])
tune(s('d1'), s('d3') - .1, ['C', 'Am', 'F', 'G'], 'waltz', 1, .48)
bt = (e('d4') + .6 - s('d3')) / 21.; n_end = silent(s('d3'), 14, bt * 21 / 24.); low(s('d3'), e('d4') + .5, [('C2', 'G2'), ('C2', 'G2'), ('G1', 'D2'), ('C2', 'G2')], .34)
tune(s('d5'), s('e1') - .2, ['Am', 'E'], 'thin', 1, .42); low(s('e1'), s('e2') + .9, [('D2', 'A2'), ('A1', 'E2')], .46)
play('jazz_bass', 'A1', s('e2') + .9, 1.6, .7, .7, 0)
c_ = s('e6') - .3; [play('vibraphone', p, c_ + i * .09, 2.6, .5, .45, .2) for i, p in enumerate(['C5', 'E5', 'G5', 'C6'])]
tune(c_, s('f1') - .2, ['C', 'F', 'G', 'C'], 'waltz', 1, .54, [(1, 0, 'A5'), (2, 0, 'G5'), (3, 0, 'E5')]); low(c_, s('e7'), [('C2', 'G2')], .36)
tune(s('f1'), s('f3') - .1, ['F', 'C', 'Dm', 'G'], 'waltz', 1, .5); tune(s('f3'), s('f4') - .2, ['Am', 'F'], 'soft', 1, .44)
low(s('f4'), s('f5'), [('F2', 'C3'), ('G1', 'D2'), ('C2', 'G2')], .36); tune(s('f4'), s('f5') - .1, ['F', 'G', 'C'], 'waltz', 0, .46, [(0, 0, 'C5'), (1, 0, 'D5'), (2, 0, 'E5')])
tune(s('f5'), e('f5') - .2, ['C', 'G'], 'waltz', 1, .52)
t = e('f5') - .1
for i, (n, p) in enumerate([('jazz_bass', 'C2'), ('guitar_nylon', 'G3'), ('guitar_nylon', 'E4'), ('vibraphone', 'G4'), ('vibraphone', 'C5')]): play(n, p, t + i * .06, 2.2, .5, .7, 0)
mix = S.room(buf, size=.5, mix=.18); g = np.ones(len(mix), np.float32); i0, i1 = int((s('e3') - .1) * SR), int((c_ - .03) * SR); f = int(.9 * SR); g[i0:i1] = 0; g[i0 - f:i0] = np.linspace(1, 0, f)
mix *= g[:, None]; mix = mix / np.abs(mix).max() * .8; sf.write(os.path.join(HERE, '..', 'out', 'score.wav'), mix, SR)
open(os.path.join(HERE, 'credits.txt'), 'w').write('\n'.join(S.credits(['guitar_nylon', 'jazz_bass', 'cellos', 'vibraphone']))); print('score', round(len(mix) / SR, 1))
