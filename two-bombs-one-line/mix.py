"""Pen on paper (from the nib's real speed) + narration + solo cello → out/mix.wav. At both circles the sound goes to nothing; the pen is the first thing heard again."""
import os, sys, json, numpy as np, soundfile as sf
from scipy.signal import resample_poly
LIB = os.environ.get('LIB') or os.path.expanduser('~/lemo-opuscar'); sys.path.insert(0, LIB)
from core.audio.sfx import SR, add, bp, lp, hp, compress, limit
HERE = os.path.dirname(os.path.abspath(__file__)); O = os.path.join(HERE, 'out'); E = json.load(open(os.path.join(O, 'events.json'))); ev = E['ev']; N = int(E['dur'] * SR); rng = np.random.default_rng(11)
get = lambda k: [e for e in ev if e['type'] == k]; tr = np.array(get('track')[0]['data'], float); T = np.arange(N) / SR
V, PX, DRY = (np.interp(T, tr[:, 0], tr[:, i]) for i in (1, 2, 3))
def smooth(x, ms):
    n = max(1, int(SR * ms / 1000)); c = np.cumsum(np.concatenate([np.zeros(1), x])); i = np.arange(len(x)); a, b = np.maximum(0, i - n // 2), np.minimum(len(x), i + n // 2 + 1); return (c[b] - c[a]) / (b - a)
amp = smooth(np.clip(V / 520, 0, 1.5) ** .5, 30); grain = np.zeros(N); idx = np.nonzero(rng.random(N) < (np.clip(V / 520, 0, 2) * 90 + (V > 5) * 25) / SR)[0]; grain[idx] = rng.standard_normal(len(idx)) * (.5 + rng.random(len(idx)))
w = rng.standard_normal(N); br = np.clip(V / 700, 0, 1); scr = amp * ((.55 + .45 * br) * bp(w, 2200, 7500) + (1 - br) * .8 * bp(w, 700, 2400)) + amp * 1.6 * bp(grain, 2500, 9000)
gate = smooth((rng.random(N) < 12 / SR).astype(float), 40) > .0002; scr *= 1 - np.clip(DRY, 0, 1) * .8 * gate                      # the line breaks up where the ink does
scr = lp(scr, 9000) * .28; pan = np.clip((PX - .5) * 1.1, -.9, .9); pen = np.stack([scr * np.sqrt(.5 - pan / 2), scr * np.sqrt(.5 + pan / 2)], 1); sfx = pen.copy()
for e in get('stop'):                                                                                                       # the pen stops: a small tap, a faint wet spread of ink, nothing else
    d = int(.25 * SR); t = np.arange(d) / SR; add(sfx, (np.sin(2 * np.pi * 120 * t) * np.exp(-t / .035) * .5 + bp(rng.standard_normal(d), 1500, 6000) * np.exp(-t / .006) * .3) * .3, e['t'])
    d = int(1.6 * SR); t = np.arange(d) / SR; add(sfx, lp(rng.standard_normal(d), 900) * np.sin(np.pi * t / 1.6) ** 2 * .012, e['t'] + .5)
vo = np.zeros((N, 2)); duck = np.zeros(N)
for e in get('vo'):
    y, sr = sf.read(os.path.join(HERE, 'voice', e['id'] + '.wav')); y = resample_poly(y, SR // 1000, sr // 1000); y = hp(y, 80); y = y / np.sqrt(np.mean(y ** 2)) * .11; y = compress(y, thr=.2, ratio=3, att=.004, rel=.1)
    add(vo, y, e['t']); a, b = int(e['t'] * SR), int(e['t'] * SR) + len(y); duck[max(0, a - int(.2 * SR)):b + int(.25 * SR)] = 1
duck = smooth(duck, 250); m, _ = sf.read(os.path.join(O, 'score.wav')); m = m[:N] * (1 - .5 * duck)[:, None]; sfx *= (1 - .84 * duck)[:, None]
db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9); mv = duck > .9
m *= 10 ** ((db(vo[mv]) - 14 - db(m[mv])) / 20); mix = m + vo + sfx; f = int(.8 * SR); mix[-f:] *= np.linspace(1, 0, f)[:, None]
for c in (0, 1): mix[:, c] = limit(mix[:, c], .9)
sf.write(os.path.join(O, 'mix.wav'), mix.astype(np.float32), SR)
print('under voice: vo %.1f music %.1f pen %.1f dB | between: music %.1f pen %.1f' % (db(vo[mv]), db(m[mv]), db(sfx[mv]), db(m[duck < .05]), db(sfx[duck < .05])))
for e in get('stop'): i = slice(int((e['t'] + .5) * SR), int((e['t1'] - .1) * SR)); print('silence at %.1f: %.1f dB' % (e['t'], db(mix[i])))
