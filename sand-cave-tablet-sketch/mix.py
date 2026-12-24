"""Pencil on paper driven by every mark on the page + the cave (drips, two falls of rock, picks on the crew's own swings, rain) + narration + score -> out/mix.wav. The effects stop at the breakthrough."""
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
C = [e for e in get('cap')]; capt = lambda i, k: [c for c in C if c['id'] == i][k]['t']; thru = capt('g1', 1) + 1.0
def put(x, t, g=1, pan=0.): add(fire, x * g, t, 1, pan)
drip = lambda f: (lambda n: np.sin(2 * np.pi * np.cumsum(f * (1 + .9 * np.exp(-np.arange(n) / SR / .008))) / SR) * np.exp(-np.arange(n) / SR / .035))(int(.25 * SR))
for a, b in ((.4, V['a5'][0] + .6), (V['c1'][0], V['c3'][0] - .3), (V['c4'][0], V['d1'][0] - .2), (V['d1'][0] + 3.5, V['d4'][0]), (V['f3'][0], V['f4'][0]), (V['g6'][0], V['g7'][0])):   # water, somewhere in the cave
    t = a
    while t < b: f = rng.uniform(900, 1700); pn = rng.uniform(-.6, .6); [put(drip(f), t + k * .17, .055 * .42 ** k, pn * (1 - k * .3)) for k in range(4)]; t += rng.uniform(1.1, 2.4)
def crumble(t):
    n = int(2.6 * SR); x = np.arange(n) / SR; put(lp(rng.standard_normal(n), 110) * np.exp(-x / .55) * np.minimum(1, x / .03), t, 1.9)
    for _ in range(46): q = t + rng.exponential(.38); m_ = int(rng.uniform(.02, .09) * SR); f = rng.uniform(180, 900); put(bp(rng.standard_normal(m_ + 600), f, f * 2.5)[:m_] * np.exp(-np.arange(m_) / m_ * 4), q, .5 * np.exp(-(q - t) / 1.2) * rng.random(), rng.uniform(-.5, .5))
crumble(V['a5'][0] + .95); crumble(capt('d4', 1) + .5)
def pick(t, g, pn):
    n = int(.12 * SR); x = np.arange(n) / SR; put((sum(np.sin(2 * np.pi * f * x) * np.exp(-x / d) * w for f, d, w in ((2350, .02, .5), (3890, .012, .3), (310, .03, .7))) + bp(rng.standard_normal(n), 500, 3000) * np.exp(-x / .012)) * .13, t, g * rng.uniform(.7, 1), pn)
for a, b in ((V['e1'][0] + .8, V['e4'][0]), (V['f4'][0], thru - .1)):                      # on the crew's own swings
    for k in range(int(a * 1.25) - 1, int(b * 1.25) + 2):
        for ph, pn in ((.7, -.25), (1.2, .25)):
            t = (k + ph) / 1.25
            if a < t < b: pick(t, 1, pn)
a, b = V['e3'][0] - .1, V['e4'][1] - .6; i0, i1 = int(a * SR), int(b * SR); w = np.minimum(1, np.minimum(np.arange(i1 - i0), np.arange(i1 - i0)[::-1]) / (.5 * SR)); fire[i0:i1] += (hp(rng.standard_normal(i1 - i0), 1500) * w * .012)[:, None]   # rain
vo, duck = np.zeros((N, 2)), np.zeros(N)
for e in get('vo'):
    y, sr = sf.read(os.path.join(HERE, 'voice', e['id'] + '.wav')); y = resample_poly(y, SR // 1000, sr // 1000); y = hp(y, 80); y = y / np.sqrt(np.mean(y ** 2)) * .11; y = compress(y, thr=.2, ratio=3, att=.004, rel=.1); i = int(e['t'] * SR); add(vo, y, e['t']); duck[max(0, i - int(.2 * SR)):i + len(y) + int(.25 * SR)] = 1
D = smooth(duck, 250); m, _ = sf.read(os.path.join(O, 'score.wav')); m = m[:N]; mid = np.stack([bp(m[:, c], 300, 4000) for c in (0, 1)], 1); m = m * (1 - .3 * D)[:, None] - mid * (.3 * D)[:, None]; sfx *= (1 - .8 * D)[:, None]; fire *= (1 - .45 * D)[:, None]
db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9); mv = D > .9; m *= 10 ** ((db(vo[mv]) - 13 - db(m[mv])) / 20); room = lp(rng.standard_normal((N, 2)).T, 500).T * .0016
mix = m + vo + sfx + fire + room; f = int(.5 * SR); mix[-f:] *= np.linspace(1, 0, f)[:, None]
for c in (0, 1): mix[:, c] = limit(mix[:, c], .9)
sf.write(os.path.join(O, 'mix.wav'), mix.astype(np.float32), SR); q = D < .05; print('under voice: vo %.1f music %.1f pencil %.1f | between: music %.1f pencil %.1f' % (db(vo[mv]), db(m[mv]), db(sfx[mv]), db(m[q]), db(sfx[q])))
a, b = V['g3'][1] + .5, V['g4'][0] - .1; print('silence %.1f–%.1f: %.1f dB' % (a, b, db(mix[int(a * SR):int(b * SR)])))
