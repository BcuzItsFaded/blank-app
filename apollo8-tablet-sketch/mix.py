"""Pencil on paper driven by every mark on the page + control-room hum, radio hiss, engine, sea + narration + score -> out/mix.wav. From the burn until the signal returns there is only the voice."""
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
hiss = lambda n: bp(rng.standard_normal(n), 500, 3200) * (.75 + .25 * np.sin(np.arange(n) / SR * 5) * lp(rng.standard_normal(n), 4, 1) * 60).clip(.3, 1.4)
hum = lambda n: .8 * np.sin(2 * np.pi * 60 * np.arange(n) / SR) + .4 * np.sin(2 * np.pi * 120.4 * np.arange(n) / SR) + lp(rng.standard_normal(n), 300) * 2.2
def beep(t, f=2525, g=.03): n = int(.25 * SR); x = np.arange(n) / SR; put(np.sin(2 * np.pi * f * x) * np.minimum(1, np.minimum(x, x[::-1]) / .008), t, g)     # the short tone heard around each call in those days
R0 = V['e6'][0] - .45                               # the signal is back
bed(0, V['a2'][0] - .3, hum, .016); bed(V['a5'][0] - .3, V['b1'][0], hum, .014); bed(V['b4'][0] + 5.2, V['c1'][0] - .3, hum, .013); bed(V['e7'][0] + 2.4, V['f1'][0] - .2, hum, .014)
bed(V['a3'][0] + 2.2, V['a5'][0] + .4, hiss, .017, .12); beep(V['a4'][0] - .34); beep(V['a4'][1] + .08, 2475); bed(V['d2'][0], V['d3'][0] + 3, hiss, .006); bed(R0, V['e7'][0] + 2, hiss, .017, .06); beep(R0 + .05)
bed(V['b1'][1] - 1.7, V['b2'][0] + .6, lambda n: lp(rng.standard_normal(n), 140) * 5, .05, .6, 1.2)                      # the launch
for a, b in ((V['a2'][0], V['a2'][1] - 1), (V['e2'][0] + .9, V['e3'][0] - .1)): bed(a, b, lambda n: lp(rng.standard_normal(n), 90) * 6, .045, .3, .5)   # the engine, as felt from inside; cut before the silence
n = int(.09 * SR); x = np.arange(n) / SR; put(hp(rng.standard_normal(n), 1500) * (np.exp(-x / .006) + .7 * np.exp(-np.abs(x - .055) / .005)), V['c3'][0] + .15, .16)         # the shutter
bed(V['f1'][0] + .8, V['f2'][0] - .1, lambda n: lp(rng.standard_normal(n), 900) * (.6 + .4 * np.sin(np.arange(n) / SR * 2.2)), .05, .15, .5)                               # the sea
MUTE = (V['e3'][0] - .05, R0 - .02)
vo, duck = np.zeros((N, 2)), np.zeros(N)
for e in get('vo'):
    y, sr = sf.read(os.path.join(HERE, 'voice', e['id'] + '.wav')); y = resample_poly(y, SR // 1000, sr // 1000); y = hp(y, 80); y = y / np.sqrt(np.mean(y ** 2)) * .11; y = compress(y, thr=.2, ratio=3, att=.004, rel=.1); i = int(e['t'] * SR); add(vo, y, e['t']); duck[max(0, i - int(.2 * SR)):i + len(y) + int(.25 * SR)] = 1
D = smooth(duck, 250); m, _ = sf.read(os.path.join(O, 'score.wav')); m = m[:N]; mid = np.stack([bp(m[:, c], 300, 4000) for c in (0, 1)], 1); m = m * (1 - .3 * D)[:, None] - mid * (.3 * D)[:, None]; sfx *= (1 - .8 * D)[:, None]; fire *= (1 - .45 * D)[:, None]
db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9); mv = D > .9; m *= 10 ** ((db(vo[mv]) - 13 - db(m[mv])) / 20); room = lp(rng.standard_normal((N, 2)).T, 500).T * .0016
i0, i1 = [int(q * SR) for q in MUTE]; sfx[i0:i1] = 0; fire[i0:i1] = 0; room[i0:i1] *= .5; mix = m + vo + sfx + fire + room; f = int(.5 * SR); mix[-f:] *= np.linspace(1, 0, f)[:, None]
for c in (0, 1): mix[:, c] = limit(mix[:, c], .9)
sf.write(os.path.join(O, 'mix.wav'), mix.astype(np.float32), SR); q = D < .05; print('under voice: vo %.1f music %.1f pencil %.1f | between: music %.1f pencil %.1f' % (db(vo[mv]), db(m[mv]), db(sfx[mv]), db(m[q]), db(sfx[q])))
a, b = V['e5'][1] + .25, R0 - .1; print('silence %.1f–%.1f: %.1f dB' % (a, b, db(mix[int(a * SR):int(b * SR)])))
