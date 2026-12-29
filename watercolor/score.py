"""Original score and sound for The Rain Whale: felt piano, pads, whale song, wind and rain. python score.py out.wav"""
import sys, wave, numpy as np
SR, DUR = 44100, 58.0
N = int(SR * DUR); dry = np.zeros((N, 2)); wet = np.zeros((N, 2)); rs = np.random.default_rng(5)
def put(sig, t, pan=0., g=1., send=.5):
    i = int(t * SR); sig = sig[:max(0, N - i)]; st = np.stack([sig * np.sqrt((1 - pan) / 2), sig * np.sqrt((1 + pan) / 2)], 1) * g
    dry[i:i + len(sig)] += st; wet[i:i + len(sig)] += st * send
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def piano(m, L=3.2, v=1.):
    t = np.arange(int(L * SR)) / SR; f = hz(m); s = 0
    for k, a in enumerate([1, .42, .2, .1, .05, .025], 1):
        s = s + a * v ** (k * .35) * np.sin(2 * np.pi * f * k * np.sqrt(1 + 3e-4 * k * k) * t) * np.exp(-t * (.9 + .5 * k) * (f / 330) ** .4)
    return s * np.minimum(1, t / .006) * np.minimum(1, (L - t) / .3) * v
def bell(m, L=2.5):
    t = np.arange(int(L * SR)) / SR; f = hz(m); return (np.sin(2*np.pi*f*t) + .3*np.sin(2*np.pi*f*3.98*t)*np.exp(-6*t)) * np.exp(-2.6*t) * np.minimum(1, t/.003)
def pad(m, L):
    t = np.arange(int(L * SR)) / SR; f = hz(m); e = np.clip(t / 1.1, 0, 1) * np.clip((L - t) / 1.4, 0, 1)
    return sum(np.sin(2*np.pi*f*d*t + p) + .28*np.sin(4*np.pi*f*d*t + p) + .1*np.sin(6*np.pi*f*d*t) for d, p in [(1, 0), (1.003, 1), (.997, 2.2)]) * e * e * (3 - 2*e) / 3
def noise(lo, hi):
    F = np.fft.rfft(rs.standard_normal((N, 2)), axis=0); f = np.fft.rfftfreq(N, 1/SR)[:, None]
    x = np.fft.irfft(F * (f/lo)/(1 + f/lo) / (1 + (f/hi)**2), N, axis=0); return x / x.std()
env = lambda P: np.interp(np.arange(N) / SR, *zip(*P))[:, None]

BAR, T0 = 2.5, 1.2; at = lambda b, q=0: T0 + BAR * b + q * BAR / 6
Q = {'D': (38, [62, 66, 69, 76]), 'Bm': (35, [59, 62, 66, 73]), 'G': (43, [59, 62, 67, 69]), 'Em': (40, [59, 64, 67, 71]), 'A': (45, [57, 62, 64, 69]), 'A7': (45, [61, 64, 67, 71]), 'F#': (42, [62, 66, 69, 74])}
prog = 'D G Bm G Bm Em A A7 D G A D Bm G F# A D G Bm A D G D'.split()
level = [.35,.4,.55,.55,.5,.35,.45,.65,.85,.9,.95,1,1,1,1,.8,.8,1,1,.95,.75,.55,.5]
for b, (c, v) in enumerate(zip(prog, level)):
    root, ch = Q[c]
    for i, m in enumerate(ch): put(pad(m - (12 if m > 70 else 0), BAR + 1.6), max(0, at(b) - .4), (i - 1.5) * .4, .050 * v * (1.35 if 8 <= b < 20 else 1))
    put(pad(root, BAR + 1.2), at(b), 0, .085 * v)
    if b == 22:
        for i, m in enumerate([50, 57, 62, 66, 69, 74, 81]): put(piano(m, 3), at(b) + i * .09, 0, .1)
        break
    put(piano(root + (12 if root < 40 else 0), 3.4, .8), at(b), -.2, .21 * v)
    pat = [0, 1, 2, 3, 2, 1] if b not in (0, 5, 21) else [0, None, 2, None, 1, None]
    for q, k in enumerate(pat):
        if k is not None and not (b == 5 and q > 2): put(piano(ch[k], 2.2, .55 + .2 * (q == 0)), at(b, q) + rs.normal() * .008, (q - 2.5) * .12, .13 * v)
# melody: (bar, eighth, midi)
mel = [(0,3,81),(1,0,78),(1,4,76),(2,0,74),(2,4,76),(3,0,78),(3,4,74),(4,0,73),(4,3,71),(5,0,71),(7,0,69),(7,2,71),(7,4,73),
 (8,0,81),(8,4,78),(9,0,79),(9,3,78),(9,4,74),(10,0,76),(10,3,78),(10,5,79),(11,0,81),(11,3,86),(12,0,85),(12,2,83),(12,4,78),(13,0,83),(13,3,81),(13,4,79),(14,0,78),(14,3,74),(15,0,76),
 (16,3,74),(16,4,76),(16,5,78),(17,0,83),(17,3,81),(17,5,79),(18,0,78),(18,2,81),(18,4,86),(19,0,85),(19,3,81),(19,5,79),(20,0,78),(20,4,74),(21,0,79),(21,4,78)]
for b, q, m in mel:
    put(piano(m, 3.4, .95), at(b, q), .12, .24 * (.6 if b < 8 or b > 19 else 1), .7)
    if b >= 11 and b < 20: put(bell(m + 12), at(b, q) + .01, .35, .035, .9)
# falling colour: pentatonic raindrops while the valley blooms
for i in range(90):
    t = 41.8 + 8.6 * rs.random() ** .9; put(bell(rs.choice([74, 76, 78, 81, 83, 86, 88, 90]) + 12, 1.4), t, rs.uniform(-.8, .8), rs.uniform(.006, .022), 1)
def drop(t, g, f0=520):  # water drop
    x = np.arange(int(.35 * SR)) / SR; put(np.sin(2*np.pi*(f0*x + 1500*x*x)) * np.exp(-17*x) * np.minimum(1, x/.002), t, 0, g, 1.3)
drop(1.14, .30, 380); drop(14.72, .20, 620); drop(41.75, .28, 520)
def song(t, L, f, g, pan=0):  # whale call: gliding hum with slow vibrato
    x = np.arange(int(L * SR)) / SR; fr = np.interp(x / L, *zip(*f)) * (1 + .012 * np.sin(2*np.pi*4.6*x)); p = 2*np.pi*np.cumsum(fr)/SR; e = np.sin(np.pi * np.clip(x / L, 0, 1)) ** .8
    put((np.sin(p) + .45*np.sin(2*p) + .16*np.sin(3*p) + .07*np.sin(5*p)) * e, t, pan, g, 1.6)
song(2.4, 2.6, [(0,147),(.4,220),(1,185)], .05); song(18.0, 2.4, [(0,110),(.6,165),(1,147)], .07, -.5); song(22.2, 3.4, [(0,147),(.35,294),(.7,220),(1,185)], .13, -.3)
song(36.4, 3.2, [(0,220),(.4,185),(.75,294),(1,294)], .11, .2); song(49.6, 3.0, [(0,220),(.5,330),(1,294)], .05, .5); song(54.4, 3.0, [(0,294),(.5,220),(1,147)], .035, .7)
wind = noise(180, 520) * env([(0,0),(6,.006),(14,.010),(16.2,.012),(17.6,.055),(20,.036),(26,.030),(30,.030),(38,.024),(41,.008),(58,0)]) * (1 + .4*np.sin(2*np.pi*.31*np.arange(N)/SR))[:, None]
rain = noise(1400, 6500) * env([(0,0),(36.8,0),(38.5,.012),(41.4,.040),(47,.036),(50.5,.006),(52,0),(58,0)])
# hall
L = int(2.8 * SR); ir = rs.standard_normal((L, 2)) * np.exp(-np.arange(L) / SR * 2.3)[:, None]; ir[:int(.012*SR)] = 0; F = 1 << 22
f = np.fft.rfftfreq(F, 1/SR)[:, None]; rev = np.fft.irfft(np.fft.rfft(wet, F, axis=0) * np.fft.rfft(ir, F, axis=0) / (1 + (f/3200)**2), F, axis=0)[:N]
rev *= .55 * np.sqrt((dry**2).mean() / (rev**2).mean())
mix = np.tanh((dry + rev + wind + rain) * 1.5) * env([(0,1),(56.6,1),(58,0)]); mix *= .86 / np.abs(mix).max()
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes()); w.close()
