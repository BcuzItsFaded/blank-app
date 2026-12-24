"""Above ground: a small guitar tune in D. Below: low cellos and one hand chime, the lantern, that keeps its own slow time.
The chime sounds in every scene where his light is burning. When the light goes out it stops; it comes back once, when the reporter's words do. 76 bpm."""
import sys, os, json, numpy as np, soundfile as sf
LIB = os.environ.get('LIB') or os.path.expanduser('~/lemo-opuscar'); sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR, add
HERE = os.path.dirname(os.path.abspath(__file__)); E = json.load(open(os.path.join(HERE, '..', 'out', 'events.json'))); DUR = E['dur'] + 1
V = {e['id']: (e['t'], e['t'] + e['dur']) for e in E['ev'] if e['type'] == 'vo'}; S.seed(33); rng = np.random.default_rng(9); BPM = 76; B = 60 / BPM
buf = np.zeros((int(DUR * SR), 2), np.float32); cache = {}
def play(inst, p, t, d, v, g, pan):
    if t < 0 or t > DUR - .3: return
    k = (inst, p, round(d, 1), round(v, 1)); cache.setdefault(k, None)
    if cache[k] is None: cache[k] = S.note(inst, p, round(d, 1), vel=round(v, 1))
    add(buf, cache[k], t + rng.normal(0, .006), g, pan)
CH = {'Dm': ('D2', ['A3', 'D4', 'F4', 'A4']), 'G': ('G2', ['G3', 'B3', 'D4', 'G4']), 'C': ('C2', ['G3', 'C4', 'E4', 'G4']), 'Am': ('A1', ['A3', 'C4', 'E4', 'A4']), 'Bb': ('Bb1', ['F3', 'Bb3', 'D4', 'F4']), 'F': ('F2', ['A3', 'C4', 'F4', 'A4']), 'D': ('D2', ['A3', 'D4', 'F#4', 'A4'])}
PAT = {'walk': [(0, 0), (1, 2), (1.5, 1), (2, 3), (3, 2)], 'roll': [(0, 0), (.5, 1), (1, 2), (1.5, 3), (2, 2), (2.5, 1), (3, 2), (3.5, 1)], 'thin': [(0, 0), (2, 2)]}
s = lambda i: V[i][0]; e = lambda i: V[i][1]
def above(a, b, chords, pat, bass=1, v=.5):
    bar = 0; t = a
    while t < b - .3:
        root, up = CH[chords[bar % len(chords)]]
        for bt, i in PAT[pat]:
            q = t + bt * B
            if q < b - .15: play('guitar_nylon', up[i], q, min(2.6, b + .4 - q), v * (1.1 if bt == 0 else .85 + .1 * rng.random()), .8, -.18)
        for bt in ((0, 2) if bass else ()):
            if t + bt * B < b - .2: play('jazz_bass', root, t + bt * B, 1.4, .5, .5, .06)
        t += 4 * B; bar += 1
def below(a, b, roots, v=.42, g=.62):          # cellos: long, low, overlapping
    n = len(roots); L = (b - a) / n
    for i, (lo, hi) in enumerate(roots): play('cellos', lo, a + i * L, L + .5, v, g, -.1); play('cellos', hi, a + i * L + .05, L + .5, v * .85, g * .7, .15)
def lamp(a, b, every=2.6, v=.5):
    t = a; k = 0
    while t < b - .2: play('hand_chimes', ['A5', 'A5', 'D5'][k % 3], t, 2.6, v, .3, .22); t += every; k += 1
lamp(.3, s('b1') - 1.2); below(.2, s('a5'), [('D2', 'A2'), ('D2', 'A2'), ('Bb1', 'F2')]); below(s('a5'), e('a5') + .6, [('A1', 'E2')], .5)
above(s('b1'), s('c1') - .2, ['Dm', 'G', 'C', 'Dm', 'F', 'C', 'Am'], 'walk')
lamp(s('c1'), s('c3') - .3); below(s('c1') - .2, s('c3') - .1, [('D2', 'A2'), ('Bb1', 'F2')])
above(s('c3'), s('c4') - .1, ['Am'], 'thin', 0, .42); lamp(s('c4'), s('d1') - .3, 2.9); below(s('c4') - .1, s('d1') - .2, [('F2', 'C3'), ('D2', 'A2'), ('A1', 'E2')], .38)
above(s('d1'), s('d2') - .2, ['Dm', 'C'], 'walk', 1, .46); lamp(s('d2'), s('d4') - .3); below(s('d2') - .1, s('d4'), [('Bb1', 'F2'), ('A1', 'E2')], .45); below(s('d4'), e('d5') + .4, [('D2', 'G#2'), ('D2', 'A2')], .46)
above(s('e1'), s('e4') - .1, ['Dm', 'Bb', 'F', 'C'], 'roll', 1, .5); above(s('e4'), s('f1') - .1, ['D', 'G', 'D'], 'roll', 1, .55)
above(s('f1'), s('f3') - .1, ['Am', 'Dm'], 'thin', 1, .46); lamp(s('f3'), s('f4') - .2, 2.4); below(s('f3') - .1, s('f4'), [('Bb1', 'F2')], .38)
above(s('f4'), s('g1') - .1, ['Dm', 'Bb', 'C'], 'thin', 1, .44); below(s('f4') + 2, s('g1'), [('G1', 'D2'), ('A1', 'E2')], .46); below(s('g1'), e('g1') - .2, [('A1', 'E2')], .54)
below(s('g2'), s('g3') + .2, [('F2', 'C3')], .36); lamp(s('g2') + .4, s('g3') + .4, 2.8); below(s('g3'), e('g3') - .3, [('D2', 'A2')], .3)
below(s('g4'), s('g5') - .1, [('Bb1', 'F2')], .32); above(s('g5'), s('g6') - .3, ['F', 'C', 'G'], 'walk', 1, .44)
lamp(s('g6') - .2, s('g7') - .3, 2.5, .55); below(s('g6'), s('g7') - .1, [('G2', 'D3'), ('D2', 'A2')], .36); above(s('g7'), e('g7') - .2, ['D', 'G'], 'roll', 1, .52)
for i, (n, p) in enumerate([('jazz_bass', 'D2'), ('guitar_nylon', 'A3'), ('guitar_nylon', 'D4'), ('guitar_nylon', 'F#4')]): play(n, p, e('g7') - .05 + i * .05, 2, .5, .72, 0)
play('hand_chimes', 'A5', e('g7') + .75, 2, .55, .34, .2)
mix = S.room(buf, size=.55, mix=.2); g = np.ones(len(mix), np.float32); i0, i1 = int((e('g3') + .1) * SR), int((s('g4') - .02) * SR); f = int(.5 * SR); g[i0:i1] = 0; g[i0 - f:i0] = np.linspace(1, 0, f)
mix *= g[:, None]; mix = mix / np.abs(mix).max() * .8; sf.write(os.path.join(HERE, '..', 'out', 'score.wav'), mix, SR)
open(os.path.join(HERE, 'credits.txt'), 'w').write('\n'.join(S.credits(['guitar_nylon', 'jazz_bass', 'cellos', 'hand_chimes']))); print('score', round(len(mix) / SR, 1))
