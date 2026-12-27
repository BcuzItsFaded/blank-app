"""Music made out of the picture. The marimba plays the brightness numbers of the first photograph of Mars, row by row: bright is high, dark is low.
Plucked cellos and double bass walk under it, a clarinet sings when the picture appears, and a harp marks the reveals. 104 bpm."""
import sys, os, json, numpy as np, soundfile as sf
LIB = os.environ.get('LIB') or os.path.expanduser('~/lemo-opuscar'); sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR, add
HERE = os.path.dirname(os.path.abspath(__file__)); E = json.load(open(os.path.join(HERE, '..', 'out', 'events.json'))); DUR = E['dur'] + 1
V = {e['id']: (e['t'], e['t'] + e['dur']) for e in E['ev'] if e['type'] == 'vo'}; S.seed(12); rng = np.random.default_rng(9); BPM = 104; B = 60 / BPM
buf = np.zeros((int(DUR * SR), 2), np.float32); cache = {}
def play(inst, p, t, d, v, g, pan):
    if t < 0 or t > DUR - .3: return
    k = (inst, p, round(d, 1), round(v, 1)); cache.setdefault(k, None)
    if cache[k] is None: cache[k] = S.note(inst, p, round(d, 1), vel=round(v, 1))
    add(buf, cache[k], t + rng.normal(0, .006), g, pan)
DATA = json.load(open(os.path.join(HERE, '..', 'photo', 'data.json')))['strips']; s = lambda i: V[i][0]; e = lambda i: V[i][1]
SC = ['D3', 'F3', 'G3', 'A3', 'C4', 'D4', 'F4', 'G4', 'A4', 'C5', 'D5', 'F5']      # the notes a brightness can be
CH = {'Dm': ('D2', ['F3', 'A3', 'D4']), 'Bb': ('A#1', ['F3', 'A#3', 'D4']), 'F': ('F2', ['F3', 'A3', 'C4']), 'C': ('C2', ['G3', 'C4', 'E4']), 'Gm': ('G1', ['G3', 'A#3', 'D4']), 'Am': ('A1', ['A3', 'C4', 'E4'])}
FIT = {'Dm': 'DFA', 'Bb': 'DF', 'F': 'FAC', 'C': 'CG', 'Gm': 'GD', 'Am': 'AC'}; row = [0]
def numbers(a, b, ch, step=.5, v=.46, g=.62, bass=1, dens=1., inst='marimba'):
    t, k = a, 0
    while t < b - .12:
        c = ch[int(k * step // 4) % len(ch)]; R = DATA[row[0] // 34 % 22]; val = R[row[0] % 34]; row[0] += 5; i = min(11, int(val / 199 * 12)); beat = (k * step) % 1 == 0
        if beat:                                          # on the beat the note bends to the chord
            while SC[i][0] not in FIT[c]: i = i + 1 if i < 5 else i - 1
        if beat or rng.random() < dens: play(inst, SC[i], t, .9, v * (1.12 if beat else .8), g, (row[0] % 34) / 34 * .7 - .35)
        if bass and (k * step) % 2 == 0: play('cellos_pizz' if (k * step) % 4 else 'contrabass_pizz', CH[c][0] if (k * step) % 4 == 0 else CH[c][1][0], t, .9, .5, .7, .05)
        t += step * B; k += 1
def harp(t, c, v=.5): [play('harp', p, t + i * .055, 2.6, v, .55, .2) for i, p in enumerate([CH[c][0]] + CH[c][1] + [CH[c][1][0][:-1] + '4'])]
def warm(a, b, ch, v=.36, g=.42):
    L = (b - a) / len(ch)
    for i, c in enumerate(ch): play('cellos', CH[c][1][0], a + i * L, L + .5, v, g, -.12); play('violas', CH[c][1][2], a + i * L + .06, L + .5, v * .9, g * .8, .16)
def sing(a, notes, v=.42, g=.42):
    t = a
    for p, d in notes: play('clarinet', p, t, d * B + .15, v, g, .22); t += d * B
# 1: a few numbers, thin, then the picture
numbers(s('a1') - .3, s('a1') + 1.0, ['Dm'], .5, .36, .5, 0, .5); harp(s('a1') + 1.1, 'Dm', .42); warm(s('a1') + 1.1, s('a3') - .2, ['Dm', 'Bb', 'F'], .36); numbers(s('a2'), s('a3') - .2, ['Bb', 'F'], .5, .4, .5, 1, .55)
numbers(s('a3'), s('a4') - .1, ['Gm', 'Am'], .5, .44, .56, 1, .7); harp(s('a4') + .5, 'F', .56); warm(s('a4') + .5, s('b1') - .2, ['F', 'C'], .36)
numbers(s('b1'), s('b3') - .1, ['Dm', 'F', 'Bb', 'C'], .5, .46); numbers(s('b3'), s('b4') - .2, ['Gm', 'Am'], 1, .4, .56, 1); warm(s('b2'), s('b4'), ['Bb', 'F', 'Gm', 'C'], .3, .34)
numbers(s('b4'), s('c1') - .2, ['Dm', 'C', 'Bb'], .25, .34, .42, 1, .6)
numbers(s('c1'), s('c4') - .1, ['Dm', 'F', 'Gm', 'C'], .5, .44, .56, 1, .8)
t = s('c4'); numbers(t, s('d1') - .4, ['Dm', 'Bb', 'Gm', 'Am'], 1, .4, .56, 1)             # eight bits a second: everything slows down
numbers(s('d1'), s('d3') - .1, ['Dm', 'F'], .25, .38, .44, 1, .75); numbers(s('d3'), s('d6') - .1, ['Bb', 'C'], .5, .44, .56, 1, .8)
harp(s('d6'), 'F', .5); numbers(s('d6'), s('d7') - .2, ['F', 'C', 'Bb'], .25, .4, .46, 1, .85); warm(s('d6'), s('e1') - .2, ['F', 'C', 'Bb', 'F'], .4, .46); sing(s('d6') + .2, [('A4', 1.5), ('C5', .5), ('D5', 2), ('C5', 1), ('A4', 1), ('G4', 2), ('F4', 2)])
numbers(s('d7'), s('e1') - .2, ['Bb', 'F'], .5, .44, .56)
harp(s('e1') + .1, 'Dm', .5); numbers(s('e1'), s('e3') - .1, ['Dm', 'Bb', 'F'], .5, .42, .54, 1, .7); warm(s('e3'), s('e5'), ['Gm', 'C', 'F'], .36, .4); numbers(s('e3'), s('e5') - .1, ['Gm', 'C'], .5, .42, .54, 1, .7)
numbers(s('e5'), s('f1') - .5, ['Dm', 'Am', 'Bb', 'C'], .5, .42, .54, 1, .6); sing(s('e6'), [('D4', 2), ('F4', 1), ('G4', 1), ('A4', 3), ('G4', 1), ('F4', 2)], .36, .36)
numbers(s('f1'), s('f4') - .1, ['F', 'C', 'Dm'], .5, .46, .58, 1, .9)
warm(s('f4'), s('f6') + .5, ['Bb', 'F', 'Gm', 'C', 'Dm'], .4, .48); numbers(s('f4'), s('f6') - .1, ['Bb', 'F', 'Gm', 'C'], .5, .4, .5, 1, .6); sing(ph0 := s('f5') + 5.2, [('A4', 1.5), ('C5', .5), ('D5', 2), ('C5', 2), ('A4', 3)])
harp(s('f6'), 'Bb', .44); warm(s('f6') + .3, s('f7'), ['Bb', 'C'], .34, .4); numbers(s('f7'), e('f7') - .1, ['F', 'C'], .5, .44, .56, 1, .8); t = e('f7') + .02
for i, (n, p) in enumerate([('contrabass_pizz', 'F2'), ('marimba', 'A3'), ('marimba', 'C4'), ('harp', 'F4'), ('harp', 'A4'), ('marimba', 'F5')]): play(n, p, t + i * .07, 2.2, .5, .7, 0)
mix = S.room(buf, size=.4, mix=.15); g = np.ones(len(mix), np.float32)
mix *= g[:, None]; mix = mix / np.abs(mix).max() * .8; sf.write(os.path.join(HERE, '..', 'out', 'score.wav'), mix, SR)
open(os.path.join(HERE, 'credits.txt'), 'w').write('\n'.join(S.credits(['marimba', 'harp', 'clarinet', 'cellos', 'violas', 'cellos_pizz', 'contrabass_pizz']))); print('score', round(len(mix) / SR, 1))
