"""Synthesised score, foley and final mix (no samples; voices from audio/voice)."""
import numpy as np, soundfile as sf, os, sys
from scipy.signal import butter, sosfilt, fftconvolve
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."); SR = 48000; DUR = 36.2; N = int(SR * DUR); r = np.random.default_rng(1)
VOICE = {"n1": .9, "c1": 10.3, "p1": 14.75, "p2": 15.9, "c2a": 18.25, "c2b": 19.75, "p3": 22.45}; TAPS = [7.95, 8.45, 8.95]; FLASH = [.40, 29.35]; YANK = 32.55; LAMP_OUT = 33.85; PX = 1
def bp(x, lo, hi, o=2):
    if lo: x = sosfilt(butter(o, lo, 'high', fs=SR, output='sos'), x)
    return sosfilt(butter(o, hi, 'low', fs=SR, output='sos'), x) if hi else x
def env(t, *k): return np.interp(t, [a for a, _ in k], [b for _, b in k])
T = np.arange(N) / SR; dry = np.zeros((N, 2)); wet = np.zeros((N, 2))
def put(x, t, g=1., pan=0., rv=.25):
    i = int(t * SR); x = x[:max(0, N - i)]; s = np.stack([x * np.sqrt((1 - pan) / 2), x * np.sqrt((1 + pan) / 2)], 1) * g * 1.41; dry[i:i + len(x)] += s; wet[i:i + len(x)] += s * rv
def modal(fs, ds, d=.4, click=.3):       # struck wood / metal
    t = np.arange(int(SR * d)) / SR; y = sum(np.sin(6.283 * f * t + r.uniform(0, 6)) * np.exp(-t / q) / (1 + .4 * i) for i, (f, q) in enumerate(zip(fs, ds))); n = r.normal(size=len(t)) * np.exp(-t / .003) * click; return (y + n) * np.minimum(t / .0006, 1) * .4
def wood(f, k=1): return modal([f, f * 2.31, f * 3.87, f * 5.2], [.030 * k, .018 * k, .010 * k, .006 * k])
def creak(d, f0, f1):                    # stick-slip hinge
    t = np.arange(int(SR * d)) / SR; ph = np.cumsum((f0 + (f1 - f0) * t / d) * (1 + .15 * np.sin(6.283 * 3.1 * t))) / SR; imp = np.diff(np.floor(ph), prepend=0) * (1 + .4 * r.normal(size=len(t))); h = modal([420, 910, 1530, 2400], [.010, .007, .004, .003], .06, 0); return bp(fftconvolve(imp, h)[:len(t)], 200, 5000) * np.sin(np.pi * t / d) ** .5 * .35
def bell(f, d=2.6, g=1):                 # music box tine
    t = np.arange(int(SR * d)) / SR; return g * (np.sin(6.283 * f * t) * np.exp(-t / .75) + .38 * np.sin(6.283 * f * 2.756 * t) * np.exp(-t / .16) + .15 * np.sin(6.283 * f * 5.4 * t) * np.exp(-t / .05)) * np.minimum(t / .001, 1) * .25
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
# --- weather: outside then muffled through the wall
nz = np.stack([r.normal(size=N), r.normal(size=N)], 1); rain = np.stack([bp(nz[:, i], 900, 9000) for i in (0, 1)], 1); muf = np.stack([bp(nz[:, i], 120, 750) for i in (0, 1)], 1)
o = env(T, (0, 0), (.5, 1), (4.15, 1), (4.3, 0), (40, 0)); i_ = env(T, (4.15, 0), (4.3, 1), (31, 1), (32.5, .4), (33.9, .4), (34.1, .0), (40, 0)); dry += rain * o[:, None] * .040 + muf * (o * .10 + i_ * .055)[:, None]
for _ in range(260): t = r.uniform(.1, 4.1); put(modal([r.uniform(1800, 4200)], [.004], .03, .1), t, r.uniform(.02, .10), r.uniform(-.9, .9), .1)
for f, g in zip(FLASH, (.55, 1.0)):
    d = 4.2; t = np.arange(int(SR * d)) / SR; th = bp(r.normal(size=len(t)), 28, 170, 2) * np.exp(-t / 1.2) * (1 + .8 * np.sin(t * 9 + np.sin(t * 5))) * np.minimum(t / .02, 1) * 2.4 + bp(r.normal(size=len(t)), 300, 3500) * np.exp(-t / .10) * .30; put(th, f + .10, g * .55, 0, .5)
# --- footsteps from the same walk maths as the picture
q = np.linspace(-.0, 3.2, 3200); x = np.interp(q, (0, 2.45, 2.7, 2.95, 3.2), (.10, 1.33, 1.43, 1.48, 1.50)); ph = x / .36
for k in np.where(np.diff(np.floor(ph + .5)) > 0)[0]: put(wood(150, 1.6) + .5 * wood(420), 4.2 + q[k], .50, -.5 + q[k] * .22, .35); put(wood(900, .6), 4.2 + q[k] + .05, .10, -.4 + q[k] * .2)
for k in range(9): put(modal([2600 + 90 * k, 4100], [.03, .02], .15, .02), 4.4 + k * .33, .035, -.3 + k * .06)   # lantern bail
put(creak(.8, 30, 55), 4.5, .20, -.4); put(creak(.5, 45, 30), 6.6, .16, -.1)
for h in TAPS: put(wood(620, 1.2) + .6 * wood(1450, .7), h, .85, .05, .35); put(modal([3100, 5200], [.03, .02], .12, 0), h, .06)
for k in range(14): put(wood(r.uniform(1800, 3600), .4), TAPS[k % 3] + r.uniform(.25, .7), .05, r.uniform(-.3, .5))
put(bp(r.normal(size=int(SR * .5)), 700, 5000) * np.hanning(int(SR * .5)), 9.35, .05)
# --- joints & eyelids
for t, d, a, b, g in [(11.1, .5, 40, 70, .16), (13.75, .55, 35, 80, .26), (15.7, .3, 60, 40, .16), (20.0, .4, 50, 70, .12), (22.15, .55, 45, 95, .24), (23.8, .6, 60, 40, .14), (26.1, 1.3, 25, 55, .30), (28.2, 2.2, 14, 26, .30), (32.5, .4, 40, 110, .40), (33.05, .4, 40, 120, .38)]: put(creak(d, a, b), t, g, .1, .4)
for t in (13.4, 13.62, 13.95, 14.5, 15.45, 17.05, 25.5, 25.58, 21.6, 10.95): put(wood(1900, .5), t, .16, .1)
for t in (YANK + .10, YANK + .66): put(wood(260, 1.5) + wood(700), t, .7, 0, .6); put(modal([196, 294, 588], [.5, .3, .15], 1.6, .1), t, .20, 0, .6)
put(bp(r.normal(size=int(SR * .35)), 300, 2600) * np.exp(-np.arange(int(SR * .35)) / SR / .08), LAMP_OUT, .30, .2, .5)
# --- score: music box in A minor, cellos, then dread
mel = [(0.5, 69), (1.0, 72), (1.5, 76), (2.25, 74), (2.75, 72), (3.25, 71), (4.0, 69), (4.5, 64), (5.0, 69), (5.5, 72), (6.0, 71), (6.75, 67), (7.25, 64), (10.0, 65), (11.0, 69), (12.0, 72), (12.75, 71),
       (13.5, 76), (13.75, 79), (14.0, 81), (15.4, 76), (16.6, 77), (17.6, 76), (18.2, 72), (18.6, 74), (19.0, 76), (19.4, 72), (21.0, 69), (22.0, 68), (23.4, 65), (24.6, 64), (25.3, 63)]
for t, m in mel: put(bell(hz(m + 12)), t, .19 if t < 25 else .13, r.uniform(-.25, .25), .7)
for t, m in ((34.75, 81), (35.05, 80)): put(bell(hz(m + 12), 1.4), t, .12, 0, .9)
def pad(notes, a, b, g, br=700):
    n = int((b - a) * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for m in notes:
        for dt in (-.06, .05): f = hz(m + dt); p = 6.283 * f * t + .25 * np.sin(6.283 * 4.6 * t + m); y += sum(np.sin(k * p) / k ** 1.3 for k in range(1, 9))
    put(bp(y, 50, br) * np.minimum(1, t / .9) * np.minimum(1, (b - a - t) / .7) / len(notes), a, g, 0, .5)
pad([45, 52, 57], .3, 4.6, .075); pad([41, 48, 57], 4.0, 8.0, .065); pad([40, 47, 56], 7.4, 10.4, .05); pad([41, 48, 53, 60], 9.8, 13.6, .06); pad([45, 52, 60, 64], 13.2, 18.4, .06); pad([41, 48, 57], 18.0, 22.2, .055); pad([40, 47, 53], 21.8, 25.6, .06)
pad([33, 34, 45], 24.9, 34.2, .17, 420); pad([57, 58, 63], 26.4, 34.0, .05, 1500); pad([28, 35], 29.2, 34.05, .22, 300)
n = int(4.6 * SR); t = np.arange(n) / SR; sw = bp(r.normal(size=n), 200, 2600) * (t / 4.6) ** 3; put(sw, 24.75, .10, 0, .5)       # riser to the flash
for b_ in np.arange(29.6, 32.5, .72): tt = np.arange(int(SR * .5)) / SR; put(np.sin(6.283 * (52 * tt + 4 * np.exp(-tt * 18))) * np.exp(-tt / .13), b_, .50, 0, .2)
# --- voices (bed ducks underneath them)
duck = np.ones(N); V = np.zeros(N)
for k, t in VOICE.items():
    d = sf.info(f"{ROOT}/audio/voice/{k}.wav").duration; duck = np.minimum(duck, env(T, (t - .30, 1), (t - .05, .36), (t + d + .05, .36), (t + d + .55, 1)))
dry *= duck[:, None]; wet *= duck[:, None]
for k, t in VOICE.items():
    a, _ = sf.read(f"{ROOT}/audio/voice/{k}.wav"); a = a / np.sqrt(np.mean(a[np.abs(a) > .02] ** 2)) * .115
    if k[0] == "p": a = a + .18 * bp(a, 700, 1500)                       # small hollow body
    if k[0] == "c": a = a + .15 * bp(a, 180, 420)
    put(a, t, 1.0, {"n": 0, "c": -.12, "p": .12}[k[0]], .10 if k[0] == "n" else .22); i = int(t * SR); V[i:i + len(a)] = np.abs(a)
L = int(1.5 * SR); ir = np.stack([bp(r.normal(size=L), 180, 5200) * np.exp(-np.arange(L) / SR / .32) for _ in (0, 1)], 1); ir /= np.sqrt((ir ** 2).sum(0)); rev = np.stack([fftconvolve(wet[:, i], ir[:, i])[:N] for i in (0, 1)], 1)
y = dry + rev * .55; y *= env(T, (0, 0), (.25, 1), (35.7, 1), (36.15, 0))[:, None]; y = np.tanh(y * 1.5) / 1.5; y *= .89 / np.abs(y).max(); sf.write(f"{ROOT}/audio/mix.wav", y, SR, subtype='PCM_16'); print("mix ok", y.shape, np.abs(y).max())
