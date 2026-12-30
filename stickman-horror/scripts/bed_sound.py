"""Soundtrack for DON'T LOOK UNDER THE BED. Every sound is synthesised here; cue times match src/bed/*.ts."""
import numpy as np, subprocess, sys, wave
from scipy.signal import butter, sosfilt, fftconvolve
SR, D = 48000, 90.0; N = int(SR * D); R = np.random.default_rng(7)
dry, wet = np.zeros((N, 2)), np.zeros((N, 2))
tm = lambda d: np.arange(int(d * SR)) / SR
nz = lambda d: R.standard_normal(int(d * SR))
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def env(d, a, r): t = tm(d); return np.minimum(1, t / max(a, 1e-4)) * np.minimum(1, (d - t) / max(r, 1e-4))
def curve(t, pts): return np.interp(t, *zip(*pts))
def put(at, x, g=1.0, pan=0.0, rv=0.25):
    i = int(at * SR); x = x[:max(0, N - i)]; l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    for b, k in ((dry, 1), (wet, rv)): b[i:i + len(x), 0] += x * g * l * k; b[i:i + len(x), 1] += x * g * r * k
def thud(f=60, d=0.6, click=0.3): t = tm(d); return np.sin(2 * np.pi * (f * t + f * 0.12 * (1 - np.exp(-t * 18)))) * np.exp(-t * 9) + click * lp(nz(d), 900) * np.exp(-t * 45)
def creak(d, f=170, up=1.25):
    # stick-slip: irregular pulse train ringing a wooden body
    t = tm(d); rate = f * 0.22 * (1 + (up - 1) * t / d) * (1 + 0.25 * np.sin(2 * np.pi * 1.7 * t + 1)); ph = np.cumsum(rate) / SR; p = np.diff(np.floor(ph), prepend=0) * R.uniform(0.5, 1, len(t))
    return (bp(p, f * 1.6, f * 3.2) * 7 + bp(p, f * 5, f * 8) * 3) * env(d, d * 0.25, d * 0.35)
def scratch(d, n): 
    o = np.zeros(int(d * SR))
    for k in range(n):
        l = R.uniform(0.07, 0.2); s = bp(nz(l), 1800, 6200) * env(l, 0.015, l * 0.7) * (0.55 + 0.45 * np.sign(np.sin(2 * np.pi * R.uniform(35, 70) * tm(l)))); i = int((k + R.uniform(0, 0.6)) / n * (len(o) - len(s) - 1)); o[i:i + len(s)] += s * R.uniform(0.5, 1)
    return o
def crack(): t = tm(0.09); return bp(nz(0.09), 700, 4200) * np.exp(-t * 90) + 0.6 * np.sin(2 * np.pi * 310 * t) * np.exp(-t * 80)
def breath(d, lo, hi): return bp(nz(d), lo, hi) * np.sin(np.pi * np.linspace(0, 1, int(d * SR))) ** 1.6
def strings(d, f0, dist=0.0, vib=5.5):
    t = tm(d); f = f0(t) if callable(f0) else np.full(len(t), f0); f = f * (1 + 0.006 * np.sin(2 * np.pi * vib * t + R.uniform(0, 6)) + 0.002 * lp(R.standard_normal(len(t)), 9) * 40)
    ph = 2 * np.pi * np.cumsum(f) / SR; x = sum(np.sin(k * ph) / k ** 0.95 for k in range(1, 13)); x += 0.35 * bp(R.standard_normal(len(t)), 1500, 5000)
    x = x * (1 + 0.25 * lp(R.standard_normal(len(t)), 30) * 25 * 0.3); return np.tanh(x * (1 + 6 * dist)) / (1 + dist)
def sting(d=2.6): return sum(strings(d, f, 0.5, R.uniform(5, 8)) for f in (554, 587, 831, 880, 1245, 1319)) / 6 * np.exp(-tm(d) * 1.5)

# ---- music: a low bed that is always slightly out of tune with itself
t = tm(D); lvl = curve(t, [(0, 0), (2, .5), (10, .55), (18, .9), (20, .5), (25, .7), (27, .9), (30, .5), (39, 1.05), (44.6, .9), (45, .45), (52, .5), (64, .9), (69, 1.1), (73.2, 1.2), (73.3, 0), (78, 0), (80, .45), (84, .6), (87.1, 1), (87.45, .1), (87.6, .1), (87.62, 0), (90, 0)])
dr = sum(a * np.sin(2 * np.pi * f * t + 1.5 * np.sin(2 * np.pi * q * t)) for f, a, q in ((41.2, .5, .05), (43.6, .35, .07), (61.9, .3, .04), (82.6, .18, .09), (87.3, .16, .06), (123.8, .07, .11)))
air = bp(nz(D), 180, 700) * (0.5 + 0.5 * np.sin(2 * np.pi * .07 * t)) * .25; put(0, (dr + air) * lvl, .17, 0, .5)
for at, d, f in ((2.5, 6, 311), (12, 7, 294), (31, 5, 277), (53, 6, 262), (79.2, 7, 311)):
    for df in (1, 1.059): put(at, bp(strings(d, f * df, 0, 4), 200, 2400) * env(d, d * .5, d * .45), .016, R.uniform(-.6, .6), 1.6)

# ---- clock: stops dead with the impact, runs again the next night
for k in range(int(D * 2)):
    s = k / 2
    if 73 <= s < 78 or s > 87: continue
    g = curve(s, [(0, .3), (9, .3), (12, .16), (20, .2), (24, .06), (30, .15), (36, .07), (52, .07), (64, .05), (69, .03), (78, .22), (87, .13)]); q = tm(.05); put(s, (np.sin(2 * np.pi * (2100 if k % 2 else 1650) * q) + .8 * bp(nz(.05), 2500, 7000)) * np.exp(-q * 130), g, -.3, .5)
# ---- 1: something beneath
put(1.2, scratch(1.2, 6), .10, .1); put(4.1, scratch(2.6, 13), .15, .05); put(7.48, breath(.28, 500, 3000), .5); put(7.55, thud(52, .9), .55, 0, .5); put(8.1, creak(.7, 210), .10, -.2); put(8.5, breath(.5, 700, 2600), .14, -.2)
# ---- 2: the ceiling
put(10.3, creak(1, 190), .14, -.2); put(15.05, creak(.8, 200, .8), .12, -.2); q = tm(9); put(11, lp(nz(9), 75, 4) * curve(q, [(0, 0), (3, .3), (6.5, 1), (8.4, .9), (9, 0)]), 1.5, 0, .3)
for k, at in enumerate(np.concatenate([np.arange(15.5, 17.6, .36), np.arange(18.15, 19.8, .34)])): p = np.interp(at, [15.5, 17.6, 19.8], [.8, 0, -.8]); put(at, creak(.32, R.uniform(120, 170)), .15, p, .7); put(at + .05, crack(), .05, p, .6)
put(17.62, crack(), .3, 0, .8); put(17.75, crack(), .22, 0, .8)
# ---- 3: the photograph
q = tm(5.1); st = bp(nz(5.1), 900, 7000) * (np.abs(lp(nz(5.1), 14)) * 30 + .12) + .25 * np.sign(np.sin(2 * np.pi * 97 * q)) * (lp(nz(5.1), 8) > .004); put(22.02, np.tanh(st) * curve(q, [(0, .15), (1, .3), (1.1, 1), (1.5, .3), (2.4, .35), (3.6, .8), (5, 1), (5.1, 0)]), .13, 0, .15)
put(23.05, thud(80, .3), .3); put(25.72, sting(1.6), .5, 0, .7); put(25.72, thud(45, 1.2), .6, 0, .5); put(27.15, breath(.35, 300, 2400), .55, .2, .6); put(27.25, creak(.4, 230), .12); 
for k in range(4): put(27.7 + k * .55, breath(.4, 600 + 200 * (k % 2), 2600), .13, -.2)
# ---- 4 and into 5: the heart, faster and louder
b = 30.8
while b < 44.7: g = curve(b, [(30.8, .22), (36, .5), (40, .8), (44.7, .95)]); put(b, thud(50, .32, .05), g, 0, .1); put(b + .17, thud(43, .3, .03), g * .7, 0, .1); b += curve(b, [(30.8, 1.0), (36, .74), (40, .55), (44.7, .42)])
put(30.4, scratch(1.6, 8), .10, .3); put(30.5, creak(1.3, 140), .10, .3); put(38.7, scratch(1.1, 6), .09, .3); put(33.4, breath(1.1, 2500, 7500), .10, .1, .8)
for at in np.arange(36.3, 41.6, .27): put(at + R.uniform(0, .1), crack(), R.uniform(.08, .26), R.uniform(-.3, .3), .8)
put(36.2, creak(3.4, 95, 1.5), .22, 0, .8); q = tm(3.6); put(36.4, strings(3.6, lambda x: 220 + 90 * (x / 3.6) ** 2, .4) * env(3.6, 3.2, .3), .06, 0, .9)
for at in (41.2, 41.7): put(at, thud(90, .25), .3, -.1)
for at in np.arange(42.05, 43.9, .23): put(at, thud(120, .16, .6), .13, .1); put(at, bp(nz(.18), 400, 1800) * env(.18, .05, .1), .09)
# ---- 5: the feet
for k, at in enumerate((45.0, 46.3, 47.0, 47.7, 48.4, 49.7, 50.4, 51.2)): p = np.interp(k, [0, 4, 7], [-.4, .7, 0]); put(at, thud(48 if k == 0 else 62, .8, .5), .95 if k == 0 else .45, p, .45); put(at + .07, creak(.62, R.uniform(120, 165), R.uniform(.8, 1.3)), .22, p, .6)
for k in range(5): put(45.7 + k * 1.3, breath(.55, 500, 1900), .13, -.3, .1); put(46.3 + k * 1.3, breath(.6, 350, 1300), .15, -.3, .1)
for at in (47.2, 49.0): put(at, breath(1.5, 70, 420) * (1 + .6 * np.sin(2 * np.pi * 27 * tm(1.5))), .7, .5, .6)
# ---- 6 and 7: the violin
q = 17.25; g6 = lambda m: (lambda x: 293.7 * m * 2 ** (curve(x, [(0, 0), (5, .25), (9, .7), (12.4, 1.3), (17.25, 2.2)])))
v = sum(strings(q, g6(m), .7, 6 + i) for i, m in enumerate((1, 1.06, 1.41))) / 3; put(52.2, bp(v, 200, 7000) * curve(tm(q), [(0, 0), (3, .16), (8, .4), (12.4, .8), (13, .55), (17, 1.2), (17.2, 1.3), (17.25, 0)]), .15, 0, .8)
for at in (55.15, 55.95, 56.95, 57.95): put(at, bp(nz(.32), 2500, 9000) * env(.32, .04, .25) * (np.abs(lp(nz(.32), 60)) * 14), .20, R.uniform(-.3, .3), .2)
put(59.2, lp(nz(1.9), 160, 3) * env(1.9, 1.7, .1), .8); put(61, thud(50, .8), .5, 0, .5)
put(66.0, breath(1.2, 80, 500), .6, 0, .8)
for at in np.linspace(66.8, 69, 11): put(at, crack(), .15, R.uniform(-.2, .2), .7)
put(68.42, crack(), .6, 0, .8); put(69.3, sting(1.6), .42, 0, .6); put(69.3, thud(44, 1), .8, 0, .4)
for at in np.arange(69.4, 71, .17): put(at, thud(115, .15, .7), .22, np.interp(at, [69.4, 71], [0, .5]))
q = 3.0; put(70.2, scratch(q, 60), .22, .1, .3)
for at in R.uniform(70.2, 73.1, 46): put(at, thud(R.uniform(100, 190), .13, .9), .13, R.uniform(-.5, .5), .2)
put(71.4, bp(nz(1.85), 200, 1500) * curve(tm(1.85), [(0, .3), (1.8, 1), (1.85, 0)]) * (1 + .5 * np.sign(np.sin(2 * np.pi * 21 * tm(1.85)))), .30, .1); put(70.6, sum(strings(2.65, lambda x, m=m: 200 * m * 2 ** (x / 1.6), .8) for m in (1, 1.06, 1.5)) / 3 * env(2.65, 2.5, .02), .2, 0, .4)
for at, g in ((71.75, .5), (72.2, .28)): put(at, crack() , g, .4); put(at, thud(210, .12, .8), g, .4)
put(73.27, thud(38, .55, 1.4), 1.9, 0, 0); put(73.27, lp(nz(.4), 500) * np.exp(-tm(.4) * 14), 1.4, 0, 0)
# ---- 8: the next night
put(78.35, creak(.85, 260, 1.4), .15, .7, .6); put(80.25, thud(85, .4, .8), .3, .7, .6)
for k, at in enumerate(np.arange(78.95, 80.95, .36)): put(at, thud(95, .22, .7), .22, .7 - k * .16, .4)
put(81.2, creak(.7, 200, .8), .15, -.1); put(82, creak(.6, 180), .10, -.2); put(82.7, scratch(1.6, 9), .15, .05); put(84.5, scratch(2, 10), .13, -.3); q = tm(3)
put(84.4, sum(strings(3, lambda x, m=m: 247 * m * 2 ** (x / 5), .3) for m in (1, 1.06, 1.414)) / 3 * curve(q, [(0, 0), (2.7, 1), (2.95, 0), (3, 0)]), .13, 0, .9); put(85.4, crack(), .3, .3, .7); put(86.1, breath(1.2, 80, 500), .5, .3, .8)
d = 1.15; q = tm(d); scr = sum(strings(d, lambda x, m=m: 620 * m * (1 + .35 * np.minimum(1, x * 9)) * (1 + .03 * np.sin(2 * np.pi * 31 * x)), 1.2) for m in (1, 1.07, 1.49, 2.13)) / 4
put(87.6, (scr + .8 * bp(nz(d), 700, 5000)) * env(d, .004, .2), .85, 0, .35); put(87.6, thud(36, 1.6, 1.5), 1.7, 0, .4)

# ---- what only the audience hears
def moan(d, f): t = tm(d); g = f * (1 - .16 * t / d) * (1 + .012 * np.sin(2 * np.pi * 4.3 * t)); ph = 2 * np.pi * np.cumsum(g) / SR; x = sum(np.sin(k * ph) / k for k in range(1, 9)) + 1.4 * R.standard_normal(len(t)); return (bp(x, 320, 620) + .6 * bp(x, 900, 1300)) * env(d, d * .45, d * .5)
def rise(d): return bp(nz(d), 300, 5200) * (tm(d) / d) ** 3
def bone(at, n, g, pan=0): [put(at + k * R.uniform(.03, .07), crack(), g * R.uniform(.4, 1), pan, .8) for k in range(n)]
sub = np.sin(2 * np.pi * 31 * t + 2 * np.sin(2 * np.pi * .11 * t)) * (.6 + .4 * np.sin(2 * np.pi * .23 * t)); put(0, sub * curve(t, [(0, .5), (10, .7), (20, .6), (30, .8), (44, 1), (52, .6), (65, 1.1), (73.2, 1.2), (73.3, 0), (78, 0), (79, .6), (87, 1), (87.4, 0), (90, 0)]), .13, 0, .1)
put(.9, moan(2.2, 118), .10, .6, 1.4); put(1.5, bp(nz(.7), 1500, 4200) * env(.7, .3, .3), .04, .7, .8)  # the window
put(12.4, breath(1.3, 260, 900), .22, .6, .3); put(13.9, breath(1.2, 220, 800), .2, .6, .3)  # her, by the lens
bone(17.6, 6, .3); put(17.85, moan(1.0, 92), .14, 0, 1.4)  # its head turns
put(28.6, moan(1.6, 104), .16, -.6, 1.6)  # the shadow lets go of the wall
put(35.8, moan(3.6, 74), .2, 0, 1.4); bone(37.4, 9, .22)
bone(48.5, 7, .3, .3); put(48.62, moan(.75, 82), .34, .25, .8); put(48.62, thud(41, .7), .5, 0, .3)  # it bends down to look
put(59.8, moan(1.2, 131), .13, 0, 1.6)  # the photograph
for k, at in enumerate((81.0, 82.2)): put(at, moan(1.1, 88 - 6 * k), .1, -.2, 1.5)
put(86.7, rise(.88), .5, 0, .2); put(87.7, sum(strings(.95, f, 1.4, 9) for f in (98, 104, 139)) / 3 * env(.95, .004, .15), .7, 0, .3)

ir = R.standard_normal((int(2.4 * SR), 2)) * np.exp(-tm(2.4) * 3)[:, None]; ir = np.stack([lp(ir[:, i], 3200) for i in (0, 1)], 1); ir /= np.sqrt((ir ** 2).sum(0))
rev = np.stack([fftconvolve(wet[:, i], ir[:, i])[:N] for i in (0, 1)], 1)
gate = curve(tm(D), [(0, 1), (73.27, 1), (73.55, .5), (73.8, 0), (78, 0), (78.05, 1), (90, 1)])
# tails must not ring on into the silence after the impact, nor out of it
rev[int(73.27 * SR):int(78 * SR)] = 0; mix = (dry + rev * .55) * gate[:, None]; mix[int(73.8 * SR):int(78 * SR)] = 0
mix = np.stack([sosfilt(butter(2, 28, 'high', fs=SR, output='sos'), mix[:, i]) for i in (0, 1)], 1); mix[int(73.8 * SR):int(78 * SR)] = 0
mix = np.tanh(mix * 1.7) * .89; mix[-int(.3 * SR):] *= np.linspace(1, 0, int(.3 * SR))[:, None]
out = sys.argv[1] if len(sys.argv) > 1 else 'public/bed.mp3'; tmp = out + '.wav'
with wave.open(tmp, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp, '-b:a', '256k', out], check=True); import os; os.remove(tmp)
for s in range(0, 90, 2): seg = mix[s * SR:(s + 2) * SR]; print(s, 'rms %.1f pk %.2f' % (20 * np.log10(np.sqrt((seg ** 2).mean()) + 1e-9), np.abs(seg).max()), end=' | ')
