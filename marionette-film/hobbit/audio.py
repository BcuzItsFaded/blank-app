"""Original synthesised score + foley for The Hobbit film, cut to the shots (cuts.json) and ducked under the narration."""
import numpy as np, soundfile as sf, os, json
from scipy.signal import butter, sosfilt, fftconvolve
H = os.path.dirname(os.path.abspath(__file__)); TL = json.load(open(f"{H}/timeline.json")); C = {k.split("_")[0]: v for k, v in json.load(open(f"{H}/cuts.json")).items()}; LN = TL["lines"]; LN = {l["id"]: l for l in LN} if isinstance(LN, list) else LN
SR = 48000; END = TL["end"]; DUR = END + .3; N = int(SR * DUR); r = np.random.default_rng(1); dry = np.zeros((N, 2)); wet = np.zeros((N, 2)); hz = lambda m: 440 * 2 ** ((m - 69) / 12); tt = lambda d: np.arange(int(SR * d)) / SR
def bp(x, lo, hi, o=2):
    if lo: x = sosfilt(butter(o, lo, 'high', fs=SR, output='sos'), x)
    return sosfilt(butter(o, hi, 'low', fs=SR, output='sos'), x) if hi else x
def put(x, t, g=1., pan=0., rv=.25):
    i = int(t * SR)
    if i < 0: x = x[-i:]; i = 0
    x = x[:max(0, N - i)]; s = np.stack([x * np.sqrt((1 - pan) / 2), x * np.sqrt((1 + pan) / 2)], 1) * g * 1.41; dry[i:i + len(x)] += s; wet[i:i + len(x)] += s * rv
def env(t, *k): return np.interp(t, [a for a, _ in k], [b for _, b in k])
nz = lambda d: r.normal(size=int(SR * d))
# ---------------------------------------------------------------- foley
def modal(fs, ds, d=.4, click=.3): t = tt(d); y = sum(np.sin(6.283 * f * t + r.uniform(0, 6)) * np.exp(-t / q) / (1 + .4 * i) for i, (f, q) in enumerate(zip(fs, ds))); return (y + r.normal(size=len(t)) * np.exp(-t / .003) * click) * np.minimum(t / .0006, 1)
def wood(f, k=1): return modal([f, f * 2.31, f * 3.87, f * 5.2], [.030 * k, .018 * k, .010 * k, .006 * k])
def creak(d, f0, f1): t = tt(d); ph = np.cumsum((f0 + (f1 - f0) * t / d) * (1 + .15 * np.sin(6.283 * 3.1 * t))) / SR; imp = np.diff(np.floor(ph), prepend=0) * (1 + .4 * r.normal(size=len(t))); return fftconvolve(imp, modal([420, 910, 1530, 2400], [.010, .007, .005, .003], .06, .1))[:len(t)] * np.hanning(len(t)) ** .4
def whoosh(d, lo=200, hi=2600, p=.5): t = tt(d); x = t / d; return bp(nz(d), lo, hi) * np.where(x < p, (x / p) ** 2.2, ((1 - x) / (1 - p)) ** 1.5)
def coin(): f = r.uniform(3200, 7600); return modal([f, f * 1.47, f * 2.09], [.09, .06, .03], .3, .05)
def coins(t0, d, n, g): [put(coin(), t0 + d * r.beta(1.2, 1.6), g * r.uniform(.3, 1), r.uniform(-.7, .7), .4) for _ in range(n)]
def drip(t, g=.10): f = r.uniform(900, 1700); x = tt(.16); put(np.sin(6.283 * (f * x + 900 * x * x)) * np.exp(-x / .03), t, g, r.uniform(-.7, .7), 1.6)
def fire(t0, d, g, roar=False): e = np.minimum(1, tt(d) / .35) * np.minimum(1, (d - tt(d)) / .5); put(bp(nz(d), 60 if roar else 120, 900 if roar else 480) * e * (1 + .4 * np.sin(tt(d) * 23 + np.sin(tt(d) * 9))), t0, g, 0, .3); [put(modal([r.uniform(900, 3000)], [.004], .03, .6), t0 + r.uniform(0, d), g * r.uniform(.3, 1.2), r.uniform(-.6, .6), .3) for _ in range(int(d * 12))]
def growl(d, f=48, g0=1.0, up=0): t = tt(d); p = 6.283 * np.cumsum(f * (1 + .25 * up * np.sin(3.14 * t / d)) * (1 + .05 * np.sin(6.283 * 5 * t) + .03 * bp(nz(d), None, 20) * 8)) / SR; x = np.tanh(3 * sum(np.sin(k * p) / k for k in range(1, 12))) * (1 + .8 * np.sin(6.283 * 27 * t)); return (bp(x, 60, 700 + 900 * up) + .35 * bp(nz(d), 200, 1800) * (.3 + up)) * np.sin(3.14 * np.minimum(1, t / d)) ** .6 * g0 * .5
def roar(d): return growl(d, 86, 1.3, 1.0) + .6 * growl(d, 57, 1.0, .6)
def flap(t, g=.3, pan=0): put(bp(nz(.42), 60, 700) * np.hanning(int(SR * .42)) ** 1.5, t, g, pan, .3)
def drum(f=58, d=.9, k=1.0): t = tt(d); return (np.sin(6.283 * (f * t + 5 * (1 - np.exp(-t * 22)))) * np.exp(-t / .22) + .25 * bp(nz(d), 100, 900) * np.exp(-t / .025)) * k
def amb(t0, t1, lo, hi, g, lfo=.25):
    d = t1 - t0; t = tt(d)
    for s in (-1, 1): put(bp(nz(d), lo, hi) * np.minimum(1, t / .25) * np.minimum(1, (d - t) / .25) * (1 + .45 * np.sin(6.283 * lfo * t + s)), t0, g, .8 * s, .2)
def bird(t, g=.05): f = r.uniform(2600, 4200); pan = r.uniform(-.8, .8); [put(np.sin(6.283 * (f * (1 + .12 * k) * tt(.08) + r.choice([-1, 1]) * 5000 * tt(.08) ** 2)) * np.hanning(int(SR * .08)), t + .11 * k, g, pan, .8) for k in range(r.integers(2, 5))]
def steps(t0, d, rate=2.2, f=300, g=.22, n=1): [put(wood(f * r.uniform(.85, 1.2), 1.3), t0 + (i + r.uniform(-.06, .06) + k * .37) / rate, g * r.uniform(.6, 1), r.uniform(-.4, .4), .3) for k in range(n) for i in range(int(d * rate)) if (i + k * .37) / rate < d]
def clacks(t0, d, n, g=.12, f=1400): [put(wood(f * r.uniform(.6, 1.7), .7), t0 + r.uniform(0, d), g * r.uniform(.4, 1), r.uniform(-.6, .6), .35) for _ in range(n)]
# ---------------------------------------------------------------- instruments
def lute(m, d=1.6): t = tt(d); f = hz(m); return sum(np.sin(6.283 * f * k * t * (1 + .00012 * k * k)) * np.exp(-t * (1.7 + .75 * k)) * abs(np.sin(k * .62)) / k ** .7 for k in range(1, 11)) * np.minimum(1, t / .002) * .5
def flute(m, d): t = tt(d); f = hz(m); v = .008 * np.minimum(1, t / .35) * np.sin(6.283 * 5.1 * t); p = 6.283 * f * np.cumsum(1 + v) / SR; e = np.minimum(1, t / .05) * np.minimum(1, (d - t) / .09); return (np.sin(p) + .22 * np.sin(2 * p) + .10 * np.sin(3 * p) + .05 * bp(nz(d), 1500, 6000)) * e * .5
def bell(f, d=2.6): t = tt(d); return (np.sin(6.283 * f * t) * np.exp(-t / .75) + .38 * np.sin(6.283 * f * 2.756 * t) * np.exp(-t / .16) + .15 * np.sin(6.283 * f * 5.4 * t) * np.exp(-t / .05)) * np.minimum(t / .001, 1) * .25
def pad(notes, a, b, g, br=800, at=.7, rl=.8, trem=0):
    d = b - a; t = tt(d); L = np.zeros(len(t)); R_ = np.zeros(len(t))
    for m in notes:
        for dt, tgt in ((-.07, L), (.05, R_), (.0, L), (.03, R_)): p = 6.283 * hz(m + dt) * t + .22 * np.sin(6.283 * 4.7 * t + m) + r.uniform(0, 6); tgt += sum(np.sin(k * p) / k ** 1.25 for k in range(1, 9))
    e = np.minimum(1, t / at) * np.minimum(1, (d - t) / rl) / len(notes) ** .8 * (1 - trem * .5 * (1 + np.sin(6.283 * 11 * t)))
    put(bp(L, 45, br) * e, a, g, -.55, .5); put(bp(R_, 45, br) * e, a, g, .55, .5)
def horn(m, a, d, g): t = tt(d); p = 6.283 * hz(m) * t + .12 * np.sin(6.283 * 4.8 * t); e = np.minimum(1, t / .09) * np.minimum(1, (d - t) / .22); y = sum(np.sin(k * p) * np.exp(-.22 * k * (1.5 - .8 * e)) for k in range(1, 12)); put(bp(y, 80, 1900) * e, a, g, -.1, .6)
def choir(notes, a, b, g): d = b - a; t = tt(d); y = np.zeros(len(t)); [y.__iadd__(sum(np.sin(k * (6.283 * hz(m + dt) * t + .35 * np.sin(6.283 * 5.2 * t + m + dt * 40))) / k for k in range(1, 14))) for m in notes for dt in (-.08, .06)]; y = bp(y, 500, 900) + .5 * bp(y, 1000, 1300) + .3 * bp(y, 150, 400); put(y * np.minimum(1, t / .9) * np.minimum(1, (d - t) / .9) / len(notes), a, g, 0, .9)
def tune(t0, beat, notes, f, g, tr=0, pan=0, leg=.95):
    t = t0
    for m, b in notes:
        if m: put(f(m + tr, b * beat * leg) if f is flute else f(m + tr), t, g, pan, .5)
        t += b * beat
    return t
def arp(t0, t1, beat, chords, g, tr=0):
    i = 0; t = t0
    while t < t1 - .1: ch = chords[(i // 8) % len(chords)]; put(lute(ch[(0, 2, 1, 3, 2, 1, 3, 2)[i % 8] % len(ch)] + tr + (12 if i % 8 in (3, 6) else 0)), t, g * (1.25 if i % 4 == 0 else .85), -.35 + .7 * (i % 2), .45); t += beat / 2; i += 1
HOME = [(74, 1), (76, .5), (78, .5), (81, 1.5), (78, .5), (76, 1), (74, 1), (71, 2), (74, 1), (76, .5), (78, .5), (76, 1.5), (74, .5), (69, 2), (71, 1), (74, 1), (76, 3)]      # original folk tune, D major
Dm, G_, A_, Bm = (50, 57, 62, 66), (43, 55, 59, 62), (45, 52, 57, 61), (47, 54, 59, 62); c = lambda k: C[k]
span = lambda a, b: (C[a][0], C[b][1])
# ---------------------------------------------------------------- 1 hook
a, b = span("s01", "s05"); pad((38, 45, 50), a, b + .5, .30, 500); pad((50, 53, 57), a + .3, c("s02")[1], .11, 1100); pad((50, 56, 62), c("s03")[0], b, .12, 1300, .5, .3, .5); amb(*c("s01"), 60, 420, .16); [put(drum(46, 1.2), c(k)[0], .85, 0, .6) for k in ("s01", "s02", "s03", "s04", "s05")]; steps(a + .2, 2.4, 2.4, 170, .20); put(bell(hz(86), 3.5), c("s02")[0] + 1.6, .30, .1, 1.2); put(bell(hz(81), 3), c("s02")[0] + 1.62, .16, -.1, 1.2); clacks(c("s03")[0] + .1, .9, 18, .22); put(growl(1.5, 44), c("s04")[0] + .15, .50, 0, .7); put(wood(240, 2), c("s04")[0] + .3, .3); coins(c("s05")[0], 1.8, 60, .10); put(whoosh(1.5, 300, 5000, .93), b - 1.4, .18, 0, .4)
a, b = c("s06"); put(whoosh(1.5, 150, 1800, .4), a + .15, .28, 0, .3); put(creak(1.0, 30, 60), a + .15, .20, .4); put(creak(1.0, 34, 66), a + .2, .20, -.4); put(drum(70, .8), a + .02, .4, 0, .4); [put(bell(hz(m)), a + .3 + i * .11, .17, -.6 + i * .15, .8) for i, m in enumerate((62, 66, 69, 74, 78, 81, 86, 90))]
# 2 journey
a, b = c("s07")[0], c("s08")[1]; arp(a - 1.0, b - .1, .42, (Dm, G_, Dm, A_), .115); tune(a - .1, .42, HOME, flute, .105, 0, .15); pad((50, 57, 62), a, b, .05); amb(c("s06")[0], b, 1200, 6000, .010); [bird(t, .035) for t in np.arange(c("s06")[0] + .5, b, .9)]; put(bp(nz(.5), 600, 3000) * np.hanning(int(.5 * SR)), a + 1.1, .06); steps(c("s08")[0], 1.4, 2.0, 220, .24); [put(wood(120, 2), c("s08")[0] + .2 + .66 * i, .22) for i in range(3)]; clacks(c("s08")[0] + 1.2, 2.6, 34, .14, 900); horn(62, c("s08")[1] - 1.5, .5, .10); horn(69, c("s08")[1] - 1.0, .95, .11)
a, b = c("s09"); pad((43, 50, 55, 58), a, b + .2, .19, 900); horn(62, a + .2, .9, .10); horn(65, a + 1.1, .5, .10); horn(67, a + 1.6, 1.0, .11); horn(70, a + 2.6, 1.1, .11); amb(a, c("s10")[1], 150, 900, .055)
a, b = c("s10"); pad((38, 44, 50), a, b, .30, 700, .15, .3, .4); put(drum(42, 1.4), a, .9, 0, .6); [flap(a + .15 + .59 * i, .42, .3 - .15 * i) for i in range(5)]; put(roar(1.3), a + .45, .50, .1, .8); fire(a + .75, b - a - .7, .75, True)
a, b = c("s11"); [put(lute(m, .5), a + .1 + i * .26, .17, -.3 + .6 * (i % 2), .3) for i, m in enumerate((50, 57, 62, 57, 53, 57, 62, 65, 45, 52, 57, 61, 45, 52, 57, 64, 50, 57, 62, 57)) if a + .1 + i * .26 < b - .1]; fire(a, b - a, .10); pad((50, 53, 57), a, b, .05); put(creak(.6, 40, 70), a + .3, .18, -.4); k = a + 5.2 * .5; [put(wood(2100, .5), k + .3 + i * .085, .12, 0, .2) for i in range(14)]
a, b = c("s12"); pad((36, 42, 48), a, b, .24, 500); [put(drum(52, .8), a + t, .7, 0, .4) for t in (0, .28, .44, .60, 1.6, 2.6)]; put(growl(.9, 62), a + .4, .35, -.4, .5); put(growl(1.0, 55), a + 1.2, .35, .4, .5); fire(a, b - a, .22); [put(wood(2400, .4), a + .6 + i * .07, .08) for i in range(20)]
a, b = c("s13"); pad((38, 44, 47), a, b, .22, 900, .2, .2, .6); [put(drum(74 if i % 3 else 54, .5), a + i * .233, .55 if i % 3 else .8, 0, .4) for i in range(int((b - a) / .233))]; clacks(a, b - a - .1, 40, .20, 800); [put(growl(.45, r.uniform(150, 260), 1, .8), a + r.uniform(0, b - a - .5), .14, r.uniform(-.7, .7), .7) for _ in range(10)]
# 3 the ring
a, b = span("s14", "s20"); [drip(t) for t in np.sort(r.uniform(a, b, 26))]; amb(a, b, 60, 260, .10, .13)
a, b = c("s14"); [put(drum(60, .5), a + i * .25, .5 * (1 - i / 14), 0, .4) for i in range(12)]; steps(a, 2.4, 4.2, 260, .26, 2); put(whoosh(.5), a + 3.0, .15); put(wood(140, 2.4) + wood(520), a + 3.35, .65, .1, .9); put(creak(1.0, 24, 40), a + 4.0, .2); pad((38, 41, 45), a, b, .14, 500)
a, b = c("s15"); pad((57, 62, 66, 68), a, b + .3, .09, 1500); choir((69, 74), a, b + .4, .10); [put(bell(hz(m), 3), a + .25 + i * .42, .20, 0, 1.1) for i, m in enumerate((86, 85, 81, 80, 74))]
a, b = c("s16")[0], c("s17")[1]; pad((40, 47, 51), a, b, .15, 700); [put(bell(hz(m), 2), a + .3 + i * .62, .12, (-1) ** i * .4, 1.2) for i, m in enumerate((76, 75, 71, 70, 76, 79, 75))]; [put(bp(nz(.5), 200, 1400) * np.hanning(int(.5 * SR)) ** 2, a + .2 + i * .95, .14, .1, .6) for i in range(3)]; put(growl(.5, 170, .8, .5), c("s17")[0] + .5, .10, .3, .8); put(growl(.4, 150, .8, .5), c("s17")[0] + 1.5, .10, .3, .8)
a, b = c("s18"); pad((39, 45, 51), a, b, .25, 900, 1.2, .1, .6); put(whoosh(2.2, 300, 4000, .95), a + .2, .14); put(growl(1.6, 190, 1, 1), a + 2.15, .32, 0, .8); put(drum(44, 1.3), a + 2.15, .8, 0, .6)
a, b = c("s19"); va = LN["ring3"]["start"]; put(bell(hz(98), 3.5), a + 1.45, .30, 0, 1.4); put(whoosh(1.2, 1500, 9000, .3), a + 1.4, .14, 0, 1.2); pad((62, 63, 69), a + 1.3, b, .07, 2200); steps(b - 1.2, 1.2, 4.5, 330, .14)
a, b = c("s20"); pad((45, 52, 57, 60), a, b + .3, .13, 1000); put(modal([2900, 4300, 6100], [.4, .3, .2], 1.2, .02), a + .1, .07, -.2, .9); flt = [(69, 1), (72, 1), (71, 2)]; tune(a + .3, .42, flt, flute, .08)
a, b = c("s21"); arp(a, b, .48, ((50, 57, 60, 65), (46, 53, 58, 62), (43, 55, 58, 62), (45, 52, 57, 61)), .10); tune(a + .1, .48, [(69, 1), (72, .5), (74, .5), (77, 2), (76, 1), (74, 1), (73, 3)], flute, .085); [bird(t, .02) for t in (a + .6, a + 2.0)]; put(bell(hz(86), 3), b - 1.5, .20, 0, 1.2); pad((38, 45), b - 1.8, b + .1, .18, 400)
# 4 the road
a, b = c("s22"); pad((50, 57, 62, 66, 69), a, b + .1, .20, 1700, .3); horn(62, a + .1, .5, .12); horn(69, a + .6, 1.0, .14); horn(74, a + 1.6, .5, .13); horn(73, a + 2.1, .4, .13); horn(69, a + 2.5, .8, .13); amb(a, b, 250, 2200, .085, .5); [flap(a + .3 + i * .64, .32, -.5 + .25 * i) for i in range(5)]; f = hz(98); [put(np.sin(6.283 * (2500 * tt(.6) - 900 * tt(.6) ** 2) + 3 * np.sin(6.283 * 38 * tt(.6))) * np.hanning(int(.6 * SR)), t, .06, p_, 1.2) for t, p_ in ((a + .5, -.4), (a + 2.1, .5))]
a, b = c("s23")[0], c("s24")[1]; pad((38, 44, 50, 51), a, b, .20, 600, 1.0); amb(a, c("s25")[1], 120, 700, .05); steps(a, 3.2, 3.0, 210, .14, 2); [put(np.sin(6.283 * f_ * tt(.7) * (1 - .06 * tt(.7))) * np.hanning(int(.7 * SR)), t, .09, p_, 1.4) for t, f_, p_ in ((a + .9, 410, .6), (a + 2.4, 385, -.6))]
a, b = c("s24"); put(whoosh(1.0, 200, 3000, .9), a, .16); put(modal([140, 233, 371], [.6, .4, .3], 1.6), a + .95, .28, 0, .8); [put(wood(r.uniform(1800, 3400), .35), a + r.uniform(0, b - a), .11, r.uniform(-.8, .8), .5) for _ in range(46)]
a, b = c("s25"); [put(drum(62 if i % 4 else 48, .5), a + i * .20, .45 if i % 4 else .75, 0, .4) for i in range(int((b - a) / .20))]; pad((45, 48, 52, 57), a, b, .17, 1500, .1, .2, .5)
for h in (.75, 1.75): put(whoosh(.3, 800, 7000, .7), a + h - .2, .25, 0, .4); put(modal([1700, 2900, 4500], [.18, .12, .08], .6, .3), a + h, .22, .1, .7); put(growl(.4, 300, 1, 1), a + h + .03, .14, .4, .5)
[put(wood(r.uniform(1800, 3400), .35), a + r.uniform(0, b - a), .09, r.uniform(-.8, .8), .5) for _ in range(30)]
a, b = c("s26"); amb(a, b, 250, 2400, .12, .7); arp(a, b, .30, (Dm, G_, A_, Dm), .12); tune(a, .30, [(78, .5), (79, .5), (81, 1), (74, 1), (78, 1), (76, .5), (78, .5), (79, 1), (71, 1), (76, 1), (74, .5), (76, .5), (78, 1), (69, 1), (73, 1), (74, 2)], flute, .10); [put(wood(r.uniform(110, 170), 2.2), a + t, .32, p_, .4) for t, p_ in ((.4, -.4), (1.1, .5), (1.9, -.1), (2.7, .4), (3.4, -.5), (4.2, .2))]; [put(whoosh(.35, 500, 5000, .2), a + t, .14, 0, .3) for t in (.6, 1.8, 3.0, 4.1)]
a, b = c("s27"); pad((43, 50, 55, 59), a, a + 2.5, .15, 1200); pad((38, 45, 50, 53), a + 2.2, b + .2, .20, 1000); horn(67, a + .2, .9, .09); horn(66, a + 1.1, .4, .09); horn(62, a + 1.5, .9, .09); horn(65, a + 2.6, 1.8, .11); amb(a, b, 200, 1200, .05, .3); steps(a, 3.0, 3.2, 180, .20, 3); put(bell(hz(62), 3), a + .5, .10, .5, 1)
# 5 the dragon
a, b = span("s28", "s30"); pad((33, 40, 45), a, b, .33, 330); pad((57, 58, 64), c("s28")[0] + 1.2, b, .06, 1500, 1.5, .5, .4); [coins(c(k)[0], 2.0, 22, .07) for k in ("s28", "s29", "s30")]; t0 = c("s28")[0]; steps(t0, 1.0, 2.4, 1500, .06); put(growl(2.2, 40), t0 + 1.3, .55, 0, .9); coins(t0 + 1.2, 1.4, 60, .10); put(growl(.9, 58, 1, .4), c("s29")[0] + .2, .34, .2, .9); put(growl(.9, 52, 1, .4), c("s29")[0] + 1.2, .34, .2, .9); a = c("s30")[0]; [put(np.pad(drum(50, .4), (0, 0)) * 1, a + .3 + i * .72 + j * .19, .5 - .15 * j, 0, .3) for i in range(4) for j in (0, 1)]; put(bell(hz(81), 2.5), a + .85, .16, 0, 1)
a, b = c("s31"); pad((38, 45, 50, 53), a, b, .26, 1500, .1, .2, .3); [put(drum(48 if i % 4 == 0 else 66, .7), a + i * .29, .95 if i % 4 == 0 else .5, 0, .5) for i in range(int((b - a) / .29))]; horn(62, a + .1, .5, .16); horn(63, a + .7, .5, .16); horn(62, a + 1.3, .4, .16); horn(57, a + 1.7, 1.1, .17); horn(65, a + 3.0, 1.4, .15); put(roar(1.4), a + .1, .55, -.4, .8); fire(a + .6, b - a - .5, .85, True); [flap(a + .2 + i * .59, .40, -.4 + .1 * i) for i in range(8)]; [put(bell(hz(74), 1.4), a + .3 + i * .5, .11, .6, 1) for i in range(8)]
a, b = c("s32"); pad((45, 52), a, b, .17, 600); fire(a, b - a, .20); [flap(a + .15 + i * .09, .10, .4) for i in range(8)]; [bird(a + t, .10) for t in (1.0, 1.7, 2.3)]; pad((57, 64, 69), a + 1.4, c("s33")[1], .10, 1800, 1.5, .1, .6)
a, b = c("s33"); rel = a + max(.3, min(b - a - .28, 9)); put(creak(.6, 45, 90), a, .35, 0, .2); put(modal([98, 196, 311], [.22, .12, .07], .8, .8), rel, .55, 0, .4); put(whoosh(.7, 900, 8000, .25), rel, .32, .2, .5)
a, b = c("s34"); put(whoosh(.62, 900, 8000, .9), a, .22, 0, .3); put(drum(40, 1.6) + modal([330, 710], [.05, .03], 1.6), a + .62, 1.0, 0, .7); put(roar(1.5)[::-1] * .6 + roar(1.5) * .8, a + .66, .65, 0, 1.0); choir((62, 65, 69), a + .55, b + 1.1, .16); put(bp(nz(2.0), 80, 2500) * np.exp(-tt(2.0) / .5), b - .02, .34, 0, .6); put(drum(34, 2.0), b - .02, .8, 0, .7)
a, b = c("s35"); pad((50, 57, 62, 66), a + .3, b + .2, .16, 1300, 1.0); [put(bell(hz(m), 3), a + .7 + i * .24, .15, -.5 + .14 * i, 1) for i, m in enumerate((74, 78, 81, 86, 85, 81, 78, 81))]; coins(a, 3.0, 34, .06)
# 6 the battle
a, b = c("s36"); pad((38, 45, 49), a, b, .23, 600); pad((57, 62, 68), a + 1.2, b, .07, 1500, 1.4, .3, .4); coins(a, 2, 26, .07); put(wood(300, 2), LN["battle0"]["start"] + 2.4, .22); [put(lute(m, 1.2), a + .3 + i * .62, .11, 0, .5) for i, m in enumerate((50, 49, 50, 53, 49, 45, 50))]
a, b = c("s37"); pad((52, 59, 64, 67), a, b, .13, 1200); [put(bell(hz(m), 3.2), a + .5 + i * .55, .13, (-1) ** i * .3, 1.2) for i, m in enumerate((88, 83, 91, 86, 83, 79, 84, 83))]; amb(a, b, 100, 600, .035); choir((71, 76), a + 2.6, b, .09)
a, b = c("s38"); [put(drum(46 if i % 4 == 0 else 62, .8), a + i * .30, (.55 + .5 * i / 16) * (1 if i % 4 == 0 else .55), 0, .5) for i in range(int((b - a) / .30))]; pad((38, 39, 45), a, b, .27, 800, 1.0, .1, .3); horn(50, a + .4, 1.2, .18); horn(51, a + 1.9, 1.2, .18); horn(56, a + 3.4, 1.2, .18); clacks(a, b - a, 90, .13, 600); [put(growl(.6, r.uniform(90, 230), 1, .8), a + r.uniform(0, b - a - .6), .17, r.uniform(-.8, .8), .7) for _ in range(18)]; t = tt(1.3); [put(np.sin(6.283 * np.cumsum(f_ * (1 + .35 * np.sin(3.14 * np.minimum(1, t / 1.1)))) / SR) * np.hanning(len(t)) ** .6, a + o_, .07, p_, 1.4) for f_, o_, p_ in ((330, .5, -.6), (290, 2.3, .6))]
a, b = c("s39")[0], c("s40")[1]; [put(drum(50 if i % 4 == 0 else 70, .7), a + i * .25, .95 if i % 4 == 0 else .5, 0, .5) for i in range(int((b - a) / .25))]; pad((50, 57, 62, 65), a, c("s39")[1], .22, 1800, .1, .2); pad((46, 53, 58, 62, 65), c("s40")[0], b, .24, 1900, .1, .2); [horn(m, a + s_, d_, .16) for m, s_, d_ in ((62, .05, .45), (65, .5, .22), (69, .75, .95), (67, 1.75, .45), (65, 2.25, .45), (62, 2.75, .5), (70, 3.35, .7), (74, 4.1, 1.0), (72, 5.1, .4), (69, 5.5, .5))]; clacks(a, b - a, 80, .15, 700); [put(modal([r.uniform(1500, 2600), r.uniform(2900, 5200)], [.15, .09], .5, .3), a + r.uniform(0, b - a - .2), .10, r.uniform(-.8, .8), .5) for _ in range(20)]; k = c("s40")[0]; put(roar(1.2), k + .75, .45, 0, .7); put(growl(1.0, 70, 1, .8), k + .75, .4); [flap(k + i * .5, .3, (-1) ** i * .5) for i in range(5)]; put(drum(40, 1.4), k, .9, 0, .6)
a, b = c("s41"); pad((45, 52, 57, 60), a, a + 2.4, .15, 900); pad((41, 53, 57, 60), a + 2.2, b + .3, .15, 900); tune(a + .3, .62, [(69, 1), (72, 1), (71, 1), (67, 1), (69, 2.5)], flute, .10); put(drum(44, 1.4), a, .35, 0, .7)
# 7 the ending
a, b = c("s42"); arp(a, b - .1, .46, (Dm, G_, Bm, A_), .11); tune(a + .1, .46, HOME, flute, .10, 0, .1); [bird(t, .03) for t in np.arange(a + .4, b, 1.1)]; steps(a, 4.4, 2.1, 240, .20); coins(a, 4.4, 22, .05)
a, b = c("s43"); fire(a, b - a, .15); pad((50, 57, 62, 66), a, b, .10, 900); [put(lute(m, 2), a + .2 + i * .46, .14, 0, .5) for i, m in enumerate((62, 66, 69, 74, 71, 69, 66, 64))]
a, b = c("s44"); pad((38, 45, 50, 54, 57), a, b, .26, 1500, .8, .3); put(growl(1.6, 42), a + 1.0, .32, 0, .8); [horn(m, a + s_, d_, .13) for m, s_, d_ in ((57, .1, .5), (62, .6, .5), (66, 1.1, .5), (69, 1.6, 1.5))]; put(modal([2900, 4300, 6100], [.5, .3, .2], 1.2, .02), a + .75, .08, -.1, 1); put(drum(42, 1.5), a, .7, 0, .6)
a, b = c("s45"); pad((50, 57, 62), a, b, .10, 700); put(modal([2600, 4100, 6300], [.35, .25, .1], 1.0, .1), a + 1.15, .13, 0, 1.0); [put(bell(hz(m), 3), a + .2 + i * .52, .12, 0, 1) for i, m in enumerate((74, 78, 76, 69))]; fire(a, b - a, .09)
a, b = c("s46")[0], c("s47")[1]; pad((34, 41, 46), a, b, .33, 420, 1.2, .5); pad((58, 59, 65), a + .2, b, .08, 1700, 1.6, .5, .5); amb(a, b, 50, 300, .15, .4); [put(np.sin(6.283 * 52 * tt(.5)) * np.exp(-tt(.5) / .13), a + i * .9 + j * .22, .5, 0, .3) for i in range(6) for j in (0, 1)]; choir((58, 62, 65), c("s47")[0], b, .15); put(bell(hz(86), 4), c("s47")[0] + .1, .24, 0, 1.4); put(whoosh(2.6, 200, 2500, .97), c("s47")[0] + .4, .17); [horn(m, c("s47")[0] + s_, d_, .13) for m, s_, d_ in ((58, .3, 1.0), (62, 1.3, .6), (61, 1.9, 1.2))]
a = c("s48")[0]; put(whoosh(1.4, 150, 1800, .5), a + .1, .24); put(creak(1.0, 60, 32), a + .3, .16); put(drum(60, .8), a + 1.45, .45, 0, .4); arp(a, a + 3.6, .40, (Dm, G_, A_), .12); tune(a, .40, [(81, 1), (79, .5), (78, .5), (76, 1), (78, .5), (79, .5), (78, 1), (76, 1), (73, 1), (74, 2)], flute, .11); [put(lute(m, 2.4), a + 3.65 + i * .03, .15, -.3 + .1 * i, .7) for i, m in enumerate((38, 50, 57, 62, 66, 74))]; pad((50, 57, 62, 66), a, END - .3, .08, 900, .5, 1.5); put(bell(hz(86), 3), a + 3.7, .14, 0, 1); put(creak(.5, 40, 70), a + 3.1, .2); put(wood(500) + wood(1300), a + 3.6, .18)
# soft cut accents: a wooden "tock" of the stage machinery on selected scene changes
[put(wood(180, 2) + .5 * wood(700), c(k)[0], .26, 0, .5) for k in ("s11", "s14", "s21", "s23", "s27", "s36", "s37", "s42", "s43", "s45")]
# ---------------------------------------------------------------- narration on top
T = np.arange(N) / SR; duck = np.ones(N); V = []
for k, l in LN.items():
    v, sr = sf.read(f"{H}/audio/voice/{k}.wav"); v = v if v.ndim == 1 else v.mean(1); assert sr == SR, sr
    on = np.where(np.abs(v) > .02)[0]; s0 = l.get("clip", l["start"]); V.append((v, s0)); duck = np.minimum(duck, env(T, (s0 + on[0] / SR - .25, 1), (s0 + on[0] / SR - .02, .40), (s0 + on[-1] / SR + .05, .40), (s0 + on[-1] / SR + .5, 1)))
ir_n = int(1.9 * SR); ir = np.stack([bp(r.normal(size=ir_n), 180, 5600) * np.exp(-np.arange(ir_n) / SR / .42) for _ in (0, 1)], 1); ir /= np.sqrt((ir ** 2).sum(0)); rev = np.stack([fftconvolve(wet[:, i], ir[:, i])[:N] for i in (0, 1)], 1); bed = (dry + rev * .5); bed = np.tanh(bed * 1.1) / 1.1 * duck[:, None]
vox = np.zeros((N, 2))
for v, s0 in V: g = .125 / np.sqrt(np.mean(v[np.abs(v) > .02] ** 2)); v = bp(v, 75, None) * g; v = v + .10 * bp(v, 2500, 6500); i = int(s0 * SR); v = v[:N - i]; vox[i:i + len(v)] += v[:, None]
seg = lambda x, a, b: 20 * np.log10(np.sqrt(np.mean(x[int(a * SR):int(b * SR)] ** 2)) + 1e-9)
sp = np.minimum(1, sum(((T > l["start"] - .1) & (T < l["start"] + l["dur"] + .15)).astype(float) for l in LN.values())); lp = lambda x, f: np.maximum(sosfilt(butter(1, f, fs=SR, output='sos'), x[::-1])[::-1], 0); lp2 = lambda x, f: lp(np.maximum(sosfilt(butter(1, f, fs=SR, output='sos'), x), 0), f)
lev = np.sqrt(lp2((bed ** 2).mean(1), 1.2) + 1e-12); tgt = np.where(sp > 0, 10 ** (-29.5 / 20), 10 ** (-19 / 20)); gk = lp2(np.minimum(1.25, tgt / lev), 2.5); bed *= gk[:, None]      # the score sits ~9 dB under the voice, and swells between lines
y = np.tanh((vox + bed) * 1.35) / 1.35; y *= env(T, (0, 0), (.15, 1), (END - .9, 1), (END, 0))[:, None]; y *= .89 / np.abs(y).max(); sf.write(f"{H}/audio/mix.wav", y, SR, subtype='PCM_16')
for k, l in LN.items(): a = l["start"]; b = a + l["dur"]; print(k, "voice %.1f bed %.1f diff %.1f" % (seg(vox, a, b), seg(bed, a, b), seg(vox, a, b) - seg(bed, a, b)))
