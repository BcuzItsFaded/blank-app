"""Pencil on paper driven by every mark on the page + printer clicks, sliding strips, chalk, data tones at the true 8 1/3 bits a second + narration + score -> out/mix.wav. The effects go quiet before the last line."""
import os, sys, json, numpy as np, soundfile as sf
from scipy.signal import resample_poly
LIB = os.environ.get('LIB') or os.path.expanduser('~/lemo-opuscar'); sys.path.insert(0, LIB)
from core.audio.sfx import SR, add, bp, lp, hp, compress, limit
HERE = os.path.dirname(os.path.abspath(__file__)); O = os.path.join(HERE, 'out'); E = json.load(open(os.path.join(O, 'events.json'))); ev = E['ev']; N = int(E['dur'] * SR); rng = np.random.default_rng(3); get = lambda k: [e for e in ev if e['type'] == k]
def smooth(x, ms):
    n = max(1, int(SR * ms / 1000)); c = np.cumsum(np.concatenate([np.zeros(1), x])); i = np.arange(len(x)); a, b = np.maximum(0, i - n // 2), np.minimum(len(x), i + n // 2 + 1); return (c[b] - c[a]) / (b - a)
def track(kind, lo, hi, tooth, rate, gain):      # noise through paper tooth, with the slow rhythm of a hand, on while such a mark is being made
    a, pan = np.zeros(N), np.zeros(N)
    for e in get('mark'):
        if e['kind'] != kind: continue
        i0, i1 = max(0, int(e['t'] * SR)), min(N, int((e['t'] + max(e['dur'], .03)) * SR)); a[i0:i1] = 1; pan[i0:i1] = np.clip((e['x'] - .5) * 1.1, -.7, .7)
    a, pan = smooth(a, 12), smooth(pan, 40); g = lp(np.abs(rng.standard_normal(N)), tooth, 1); g = np.clip(g / np.percentile(g, 95), 0, 2.2); ph = np.cumsum(rate * (1 + .5 * smooth(rng.standard_normal(N), 300) * 40) / SR) * 2 * np.pi
    x = bp(rng.standard_normal(N), lo, hi) * (.15 + .85 * g) * (.4 + .6 * np.abs(np.sin(ph))) * a * gain; th = (pan + 1) * np.pi / 4; return np.stack([x * np.cos(th), x * np.sin(th)], 1)
sfx = track('pencil', 700, 4200, 380, 5, .30) + track('light', 1400, 5200, 500, 7, .13) + track('write', 900, 4800, 450, 10, .30) + track('color', 320, 2600, 220, 6.5, .26)
last = -1
for e in get('mark'):                             # the lead touching down after a lift
    if e['kind'] in ('pencil', 'write') and e['t'] - last > .16 and e['t'] >= 0: n = int(.02 * SR); add(sfx, hp(rng.standard_normal(n), 1800) * np.exp(-np.arange(n) / SR / .003) * .05, e['t']); last = e['t']
for e in get('cam'):                              # the sheet sliding under two fingers
    n = int(min(1.4, e['dur']) * SR); add(sfx, lp(hp(rng.standard_normal(n), 150), 1300) * np.sin(np.pi * np.linspace(0, 1, n) ** .6) ** 1.5 * .035, max(0, e['t']))
V = {e['id']: (e['t'], e['t'] + e['dur']) for e in get('vo')}; fire = np.zeros((N, 2))
def put(x, t, g=1, pan=0.): add(fire, x * g, t, 1, pan)
def bed(a, b, x, g, fa=.35, fb=.35):
    i0, i1 = int(a * SR), min(N, int(b * SR)); n = i1 - i0; w = np.minimum(1, np.minimum(np.arange(n) / (fa * SR), np.arange(n)[::-1] / (fb * SR))); fire[i0:i1] += (x(n) * w * g)[:, None]
ph = lambda i, k: [c for c in get('cap') if c['id'] == i][k]['t']; decay = lambda ms, d: np.exp(-np.arange(int(SR * ms / 1000)) / SR / d)
def click(t, g=.05, pan=0.):                      # one key of the printer: a tick, and the body of the machine
    n = int(.05 * SR); x = np.arange(n) / SR; f = rng.uniform(1700, 2500); put(hp(rng.standard_normal(n), 1800) * np.exp(-x / .0022) + .5 * np.sin(2 * np.pi * f * x) * np.exp(-x / .006) + .7 * np.sin(2 * np.pi * 190 * x) * np.exp(-x / .012), t, g, pan)
def thump(t, g=.2): n = int(.2 * SR); x = np.arange(n) / SR; put(np.sin(2 * np.pi * 105 * x * np.exp(-x * 3)) * np.exp(-x / .035) + .5 * bp(rng.standard_normal(n), 500, 3500) * np.exp(-x / .018), t, g)      # a print laid on the table
def swish(t, d=.35, g=.05, lo=900, hi=5000, pan=0.): n = int(d * SR); put(bp(rng.standard_normal(n), lo, hi) * np.sin(np.pi * np.linspace(0, 1, n) ** .7) ** 2, t, g, pan)
def pastel(a, b, g=.05):                         # soft chalk, back and forth across paper
    t = a
    while t < b: d = rng.uniform(.16, .3); swish(t, d, g * rng.uniform(.7, 1.1), 350, 2300, rng.uniform(-.3, .3)); t += d * rng.uniform(.75, 1.05)
thump(V['a4'][0] + .62); thump(V['e5'][0] + .32, .16)
bed(V['b1'][1] - 1.3, V['b2'][0] + 1.2, lambda n: lp(rng.standard_normal(n), 140) * 5, .05, .6, 1.2)          # the launch
t = V['b4'][0] + .3
while t < V['b5'][1]: n = int(.05 * SR); x = np.arange(n) / SR; put(np.sin(2 * np.pi * (1180 if rng.random() > .5 else 880) * x) * np.sin(np.pi * x / x[-1]) ** .5, t, .009, .2); t += 1 / 8.333       # data, one bit at a time, at the true speed
t = V['c4'][0] + .4
while t < V['c5'][0] + 1: n = int(.05 * SR); x = np.arange(n) / SR; put(np.sin(2 * np.pi * (1180 if rng.random() > .5 else 880) * x) * np.sin(np.pi * x / x[-1]) ** .5, t, .011, -.1); t += 1 / 8.333
t = V['d1'][0] + .5
while t < V['d2'][0] + 2:                        # the machine prints: three digits, then the paper moves up
    for j in range(3): click(t + j * .075, .04 * (.8 if t > V['d2'][0] else 1), -.25)
    swish(t + .27, .09, .02, 1500, 6000, -.25); t += .48
for i in range(34):                              # the strips land
    if i % 2 == 0: swish(V['d2'][0] + .9 + (V['d2'][1] + .3 - V['d2'][0] - .9) * i / 34 + .1, .16, .03, 1200, 6500, i / 34 * .8 - .4)
pastel(V['d4'][0] + .3, V['d4'][1] + .3); pastel(V['d5'][0] + .2, V['d5'][1] + .2); pastel(V['d6'][0] + .1, V['d6'][1] + .4, .04)
for a in (ph('f1', 1) + .6, ph('f1', 2) + .4, V['f2'][0] + 1.6, V['f3'][0] + .2, ph('f3', 1), ph('f3', 1) + .9): swish(a + .1, .42, .035, 700, 4200)
QUIET = V['f6'][0] - .1                          # from here to the end no effects, only the voice and the music
vo, duck = np.zeros((N, 2)), np.zeros(N)
for e in get('vo'):
    y, sr = sf.read(os.path.join(HERE, 'voice', e['id'] + '.wav')); y = resample_poly(y, SR // 1000, sr // 1000); y = hp(y, 80); y = y / np.sqrt(np.mean(y ** 2)) * .11; y = compress(y, thr=.2, ratio=3, att=.004, rel=.1); i = int(e['t'] * SR); add(vo, y, e['t']); duck[max(0, i - int(.2 * SR)):i + len(y) + int(.25 * SR)] = 1
D = smooth(duck, 250); m, _ = sf.read(os.path.join(O, 'score.wav')); m = m[:N]; mid = np.stack([bp(m[:, c], 300, 4000) for c in (0, 1)], 1); m = m * (1 - .3 * D)[:, None] - mid * (.3 * D)[:, None]; sfx *= (1 - .8 * D)[:, None]; fire *= (1 - .45 * D)[:, None]
db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9); mv = D > .9; m *= 10 ** ((db(vo[mv]) - 13 - db(m[mv])) / 20); room = lp(rng.standard_normal((N, 2)).T, 500).T * .0016
i0 = int(QUIET * SR); w = np.linspace(1, 0, int(.4 * SR))[:, None]
for q in (sfx, fire): q[i0:i0 + len(w)] *= w; q[i0 + len(w):] *= .12
mix = m + vo + sfx + fire + room; f = int(.5 * SR); mix[-f:] *= np.linspace(1, 0, f)[:, None]
for c in (0, 1): mix[:, c] = limit(mix[:, c], .9)
sf.write(os.path.join(O, 'mix.wav'), mix.astype(np.float32), SR); q = D < .05; print('under voice: vo %.1f music %.1f pencil %.1f | between: music %.1f pencil %.1f' % (db(vo[mv]), db(m[mv]), db(sfx[mv]), db(m[q]), db(sfx[q])))
print('effects after the cut %.1f dB, before %.1f dB' % (db((sfx + fire)[i0 + SR:]), db((sfx + fire)[:i0])))
