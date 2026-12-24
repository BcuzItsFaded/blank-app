"""Two parts that share a page. The town: nylon guitar in G, with vibraphone and shaker while people live there. The fire: a plucked double bass that repeats
one low E, enters when the coal catches, and never changes. The guitar loses notes as the houses go; the last thing heard is the bass. 92 bpm."""
import sys, os, json, numpy as np, soundfile as sf
LIB = os.environ.get('LIB') or os.path.expanduser('~/lemo-opuscar'); sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR, add
HERE = os.path.dirname(os.path.abspath(__file__)); E = json.load(open(os.path.join(HERE, '..', 'out', 'events.json'))); DUR = E['dur'] + 1
V = {e['id']: (e['t'], e['t'] + e['dur']) for e in E['ev'] if e['type'] == 'vo'}; S.seed(21); rng = np.random.default_rng(9); BPM = 92; B = 60 / BPM
buf = np.zeros((int(DUR * SR), 2), np.float32); cache = {}
def play(inst, p, t, d, v, g, pan):
    if t < 0 or t > DUR - .3: return
    k = (inst, p, round(d, 1), round(v, 1)); cache.setdefault(k, None)
    if cache[k] is None: cache[k] = S.note(inst, p, round(d, 1), vel=round(v, 1))
    add(buf, cache[k], t + rng.normal(0, .006), g, pan)
CH = {'G': ('G2', ['G3', 'B3', 'D4', 'G4']), 'C': ('C2', ['G3', 'C4', 'E4', 'G4']), 'D': ('D2', ['A3', 'D4', 'F#4', 'A4']), 'Em': ('E2', ['G3', 'B3', 'E4', 'G4']), 'Am': ('A1', ['A3', 'C4', 'E4', 'A4']), 'B7': ('B1', ['A3', 'B3', 'D#4', 'F#4']), 'F': ('F2', ['A3', 'C4', 'F4', 'A4'])}
PAT = {'waltz': [(0, 0), (1, 1), (1.5, 3), (2, 2)], 'pick': [(0, 0), (.5, 2), (1, 3), (1.5, 2), (2, 1), (2.5, 2)], 'thin': [(0, 0), (2, 2)], 'one': [(0, 3)]}   # three beats to the bar
def town(a, b, chords, pat, bass=0, shake=0, vib=(), v=.5):
    bar = 0; t = a
    while t < b - .3:
        root, up = CH[chords[bar % len(chords)]]
        for bt, i in PAT[pat]:
            q = t + bt * B
            if q < b - .15: play('guitar_nylon', up[i], q, min(2.4, b + .3 - q), v * (1.1 if bt == 0 else .85 + .1 * rng.random()), .8, -.18)
        if bass and t < b - .3: play('jazz_bass', root, t, 1.6, .55, .55, .06)
        for h in range(6 if shake else 0):
            q = t + h * .5 * B
            if q < b - .1: add(buf, SH[h % 2], q, .09 * shake * (1.2 if h == 2 else .7), .3)
        for bt, p, at in vib:
            if at == bar % len(chords): play('vibraphone', p, t + bt * B, 2.5, .42, .34, .25)
        t += 3 * B; bar += 1
def fire(a, b, v=.5):                      # the coal: E, E, (rest), F: the same three notes from the first scene to the last
    t = a; k = 0
    while t < b - .1: play('jazz_bass', ['E1', 'E1', 'F1'][k % 3], t, .9, v * (1 if k % 3 == 0 else .8), .75, .06); t += (B, 2 * B, 3 * B)[k % 3]; k += 1
SH = [S.hit('shaker', 'down', vel=.5), S.hit('shaker', 'up', vel=.5)]
s = lambda i: V[i][0]; e = lambda i: V[i][1]
fire(.6, s('a3') - .2, .6); town(s('a2'), s('a3') - .1, ['Em', 'Am'], 'thin', v=.45); town(s('a3'), s('a4') - .5, ['B7'], 'one', v=.5)
play('jazz_bass', 'E1', s('a4'), 1.4, .75, .85, 0); play('guitar_nylon', 'E4', s('a4'), 1.6, .5, .7, -.1); play('guitar_nylon', 'F4', s('a4') + .03, 1.6, .4, .6, .1)
town(s('b1'), s('b3') - .1, ['G', 'C', 'G', 'D', 'Em', 'C'], 'pick', 1, 1, vib=[(0, 'D5', 0), (2, 'B4', 1), (0, 'A4', 3), (0, 'G4', 4)], v=.55)
town(s('b3'), e('b4') + .2, ['Em', 'Am', 'F'], 'thin', 0, v=.45); fire(s('b4') + 2, e('b4') + .2, .45)
town(s('c1'), s('c3') - .1, ['G', 'Em', 'C', 'D'], 'waltz', 1, .6, vib=[(0, 'B4', 1)], v=.48)
fire(s('c3'), s('d1'), .62); town(s('c3') + 1.5, s('d1') - .3, ['Em', 'F', 'Am'], 'thin', v=.42)
town(s('d1'), s('d4') - .1, ['Em', 'C', 'Am', 'B7'], 'pick', 1, .6, vib=[(0, 'E5', 0), (0, 'D#5', 3)], v=.48); fire(s('d4'), s('e1'), .66)
town(s('e1'), s('e3') - .1, ['Am', 'Em'], 'thin', 1, v=.42); town(s('e3'), s('f1') - .1, ['C', 'Am', 'B7'], 'waltz', 1, .5, v=.46)
town(s('f1'), s('f2') - .1, ['G', 'D', 'C'], 'pick', 1, .8, vib=[(0, 'D5', 0)], v=.5)
town(s('f2'), s('f2') + 2.4, ['G'], 'pick', 1, v=.48); town(s('f2') + 2.4 + .1, s('f2') + 4.6, ['Em'], 'waltz', v=.45); town(s('f2') + 4.7, s('f3') - .2, ['C'], 'thin', v=.42)       # houses go, notes go
town(s('f3'), s('f4') - .1, ['Am'], 'one', v=.4); town(s('f4') + .5, e('f4') + .5, ['G'], 'one', v=.4)
fire(s('g1'), s('g2'), .66); town(s('g1') + 1.5, s('g2') - .2, ['Em', 'F'], 'thin', v=.42); town(s('g2'), s('g3') - .1, ['Am', 'Em', 'B7'], 'waltz', 1, .5, v=.46)
town(s('g3'), s('g4') - .1, ['G', 'C', 'G', 'D'], 'pick', 1, .8, vib=[(0, 'D5', 0), (2, 'B4', 1), (0, 'A4', 3)], v=.52); town(s('g4'), e('g4') - .4, ['Em'], 'one', v=.4)
fire(s('g5'), e('g6') + .1, .55); town(s('g5'), s('g7') - .1, ['Em', 'C'], 'waltz', v=.45); town(s('g7'), e('g7') - .2, ['G', 'D'], 'pick', 1, 1, vib=[(0, 'D5', 0)], v=.55)
for i, p in enumerate(['G2', 'B3', 'D4', 'G4']): play('jazz_bass' if i == 0 else 'guitar_nylon', p, e('g7') - .05 + i * .04, 1.6, .55, .75, 0)
for i, p in enumerate(['E1', 'E1']): play('jazz_bass', p, e('g7') + .85 + i * B * .5, .8, .6, .8, 0)
mix = S.room(buf, size=.4, mix=.16); g = np.ones(len(mix), np.float32); i0, i1 = int((e('g4') + .15) * SR), int((s('g5') - .02) * SR); f = int(.3 * SR); g[i0:i1] = 0; g[i0 - f:i0] = np.linspace(1, 0, f)
mix *= g[:, None]; mix = mix / np.abs(mix).max() * .8; sf.write(os.path.join(HERE, '..', 'out', 'score.wav'), mix, SR)
open(os.path.join(HERE, 'credits.txt'), 'w').write('\n'.join(S.credits(['guitar_nylon', 'jazz_bass', 'vibraphone', 'shaker']))); print('score', round(len(mix) / SR, 1))
