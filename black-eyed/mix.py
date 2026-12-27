"""THE BLACK-EYED CHILDREN: original synth score, foley and voice mix. All sound is synthesized here except the spoken lines (Kokoro TTS).
usage: python mix.py          reads events.json and voices/, writes out/mix.wav"""
import json, os, numpy as np, soundfile as sf, soxr
from scipy import signal
HERE = os.path.dirname(os.path.abspath(__file__)); SR = 48000
data = json.load(open(os.path.join(HERE, 'events.json'))); DUR = data['dur']; EV = data['ev']
N = int(SR * DUR); rng = np.random.default_rng(1998)
amb, mus, fol, vox = (np.zeros((N, 2)) for _ in range(4))

T = lambda d: np.arange(int(SR * d)) / SR
def filt(x, lo=None, hi=None, order=2):
    if lo and hi: sos = signal.butter(order, [lo, hi], 'bandpass', fs=SR, output='sos')
    elif lo: sos = signal.butter(order, lo, 'highpass', fs=SR, output='sos')
    else: sos = signal.butter(order, hi, 'lowpass', fs=SR, output='sos')
    return signal.sosfilt(sos, x, axis=0)
def noise(d, lo=None, hi=None): x = rng.normal(size=int(SR * d)) * .35; return filt(x, lo, hi) if lo or hi else x
def env(n, a=.005, r=.05):
    e = np.ones(n); na, nr = min(n, int(a * SR)), min(n, int(r * SR))
    if na: e[:na] *= np.linspace(0, 1, na)
    if nr: e[-nr:] *= np.linspace(1, 0, nr)
    return e
def add(bus, snd, at, gain=1.0, pan=0.0):
    i = int(at * SR); n = min(len(snd), N - i)
    if n <= 0 or i < 0: return
    s = snd[:n] * gain
    if s.ndim == 1: bus[i:i+n, 0] += s * np.cos((pan + 1) * np.pi / 4) * 1.41; bus[i:i+n, 1] += s * np.sin((pan + 1) * np.pi / 4) * 1.41
    else: bus[i:i+n] += s
def reverb(x, sec=1.4, wet=.25, seed=3):
    r = np.random.default_rng(seed); n = int(sec * SR); ir = r.normal(size=(n, 2)) * np.exp(-np.arange(n) / SR * 5.5 / sec)[:, None]
    ir = filt(ir, 180, 5200); ir /= np.sqrt((ir ** 2).sum(axis=0)) + 1e-9
    y = x.copy() if x.ndim == 2 else np.stack([x, x], 1)
    w = np.stack([signal.fftconvolve(y[:, c], ir[:, c])[:len(y)] for c in (0, 1)], 1)
    return y + w * wet
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

# ---------------- instruments ----------------
def pad(midis, d, a=1.5, r=2.0, bright=900):
    t = T(d); out = np.zeros((len(t), 2))
    for m in midis:
        for c, det in enumerate((-.07, .07)):
            f = hz(m + det); ph = (f * t + rng.random()) % 1
            out[:, c] += (2 * ph - 1) * .5 + np.sin(2 * np.pi * f * t) * .5
    out = filt(out, None, bright)
    return out * env(len(t), a, r)[:, None] / len(midis)
def bell(m, d=2.5, idx=2.2):                        # FM bell: the little clinic motif
    t = T(d); f = hz(m)
    return np.sin(2*np.pi*f*t + idx*np.exp(-t*3)*np.sin(2*np.pi*f*3.5*t)) * np.exp(-t*2.1) * env(len(t), .002, .05)
def epiano(m, d=1.2):
    t = T(d); f = hz(m)
    x = np.sin(2*np.pi*f*t + 1.3*np.exp(-t*4)*np.sin(2*np.pi*f*t)) * np.exp(-t*2.4) + .12*np.sin(2*np.pi*f*14*t) * np.exp(-t*30)
    return x * env(len(t), .004, .08)
def sub(m, d, a=.02, r=.2): t = T(d); f = hz(m); return (np.sin(2*np.pi*f*t) + .25*np.sin(4*np.pi*f*t)) * env(len(t), a, r)
def heart(g=1.0):
    t = T(.34); b = np.sin(2*np.pi*np.cumsum(38 + 55*np.exp(-t*26))/SR) * np.exp(-t*13)
    return b * g
def cluster(midis, d, swell=True):
    t = T(d); x = sum(np.sin(2*np.pi*hz(m)*t*(1+.002*np.sin(2*np.pi*(4+i*.7)*t))) for i, m in enumerate(midis)) / len(midis)
    return x * ((t/d)**2 if swell else np.exp(-t*2)) * env(len(t), .01, .02)

# ---------------- foley ----------------
def click_snd():                                    # the plastic clicker: two tiny transients
    n = int(.09 * SR); x = np.zeros(n)
    for at, g, f in ((0, 1.0, 2600), (.045, .6, 1900)):
        i = int(at*SR); t = T(.02); x[i:i+len(t)] += (np.sin(2*np.pi*f*t)*.7 + noise(.02, 1500, 9000)*1.5) * np.exp(-t*380) * g
    return x
def blip_snd(): t = T(.22); return (np.sin(2*np.pi*1568*t) + .25*np.sin(2*np.pi*3136*t)) * np.exp(-t*16) * env(len(t), .002, .02)
def thud(f=60, d=.4, k=12): t = T(d); return np.sin(2*np.pi*np.cumsum(f*(1+1.6*np.exp(-t*30)))/SR) * np.exp(-t*k)
def scrape(d, lo, hi, rough=28):
    n = noise(d, lo, hi); t = T(d); am = filt(np.abs(rng.normal(size=len(t))), None, rough); am /= am.max()
    return n * am * env(len(t), .06, .12) * 2.2
def creaks(d, rate=14, f=420):
    n = int(d*SR); x = np.zeros(n); at = 0.0
    while at < d - .06:
        t = T(.04); ff = f*(.7 + rng.random()*.9); x[int(at*SR):int(at*SR)+len(t)] += np.sin(2*np.pi*ff*t) * np.exp(-t*160) * (.4 + rng.random()*.6); at += (.4 + rng.random()*1.2)/rate
    return x
def breath(d, lo, hi, shape='out'):
    t = T(d); u = t/d
    e = np.sin(np.pi*u)**1.2 if shape == 'both' else (u**.35*(1-u)**1.6*2.6 if shape == 'out' else u**1.8*np.minimum(1, (1-u)*14))
    return noise(d, lo, hi) * e * 2.0
def voiced(d, f0, f1, vib=6.0, formants=((700, 1100), (1900, 2700)), breathy=.5):
    t = T(d); f = f0*(f1/f0)**(t/d) * (1 + .03*np.sin(2*np.pi*vib*t)); ph = np.cumsum(f)/SR
    src = (2*(ph % 1) - 1)*.5 + noise(d)*breathy
    y = sum(filt(src, lo, hi) for lo, hi in formants)
    return y * np.sin(np.pi*np.minimum(1, t/d))**.8


def lfo_noise(d, rate): x = np.abs(filt(rng.normal(size=int(SR*d)), None, rate)); return x / (x.max() + 1e-9)
def gate(bus, t0, t1, g, f=.05):                    # turn a bus down between t0 and t1
    i0, i1 = int(t0*SR), min(N, int(t1*SR)); k = np.full(i1 - i0, g); n = int(f*SR); k[:n] = np.linspace(1, g, n); k[-n:] = np.linspace(g, 1, n); bus[i0:i1] *= k[:, None]
def tinny(x): return np.tanh(filt(x, 420, 3400, 3) * 2.2) * .5
def metal(f, d, k=5, inh=(1, 1.52, 2.31, 3.07, 4.43)): t = T(d); return sum(np.sin(2*np.pi*f*r*t + r) * np.exp(-t*k*(1 + i*.55)) / (1 + i*.6) for i, r in enumerate(inh)) * env(len(t), .001, .03)
def groan(d, f0=62, f1=44):                         # stressed steel: a slow saw through moving resonances
    t = T(d); f = f0 + (f1 - f0)*(t/d) + 5*np.sin(2*np.pi*.9*t) + 3*filt(rng.normal(size=len(t)), None, 6)*20; ph = np.cumsum(f)/SR
    s = (2*(ph % 1) - 1); y = filt(s, 90, 260) + .55*filt(s, 420, 640) + .3*filt(s, 1100, 1500); return y * (.55 + .45*lfo_noise(d, 11)) * np.sin(np.pi*np.minimum(1, t/d))**.7


def load(i, lv=.14):
    a, sr = sf.read(os.path.join(HERE, 'voices', i + '.wav')); a = soxr.resample(a, sr, SR); a = a / (np.abs(a).max() + 1e-9); a = np.tanh(a*1.7) / np.tanh(1.7)
    return a * (lv / (np.sqrt((a[np.abs(a) > .02] ** 2).mean()) + 1e-9))
def ghostly(x): e = filt(np.abs(x), None, 45); return filt(noise(len(x)/SR + .01, 900, 6500)[:len(x)]*e*7, 1100, 6500)       # speech turned to pure breath
wh = load('c1'); wl = len(wh)
def whispers(t, g=.5):                               # overlapping, half heard, no clear words
    for j in range(5): k = int(rng.integers(0, wl//2)); s = ghostly(wh[k:k + int(SR*(.7 + rng.random()*.9))]); s = s[::-1].copy() if j % 2 else s; add(fol, reverb(s*env(len(s), .08, .15), 2.2, .8), t + j*.27, g*(.5 + rng.random()*.5), (-1)**j*(.4 + .5*rng.random()))
def knock(g=1): x = thud(118, .32, 17) + .6*np.pad(noise(.03, 300, 2600)*np.exp(-T(.03)*110), (0, len(T(.32)) - len(T(.03)))) + .3*np.pad(metal(210, .2, 26), (0, len(T(.32)) - len(T(.2)))); return reverb(x, 1.6, .4)*g
def room(t0, t1, lo, hi, g): d = t1 - t0; add(amb, noise(d, lo, hi)*(.6 + .4*lfo_noise(d, .7)[:int(d*SR)])*env(int(d*SR), .6, .6), t0, g)
# ---- beds
room(.4, 21.2, 120, 700, .08); room(31, 70, 90, 800, .08); room(74.3, 92, 150, 1100, .08); room(104.6, 107.2, 150, 1100, .1); room(110, 126.9, 100, 600, .07)
for t0, t1 in ((31.0, 46.0), (6.0, 11.9), (67.0, 70.2), (74.3, 82.0)):                    # crickets
    at = t0 + .4
    while at < t1 - .5:
        for j in range(3): x = T(.045); add(amb, np.sin(2*np.pi*4300*x)*env(len(x), .008, .02), at + j*.07, .012, .5)
        at += .62
for t0, d, c, g in ((.2, 6.4, [26, 38, 45], .24), (6.0, 9.8, [38, 39, 45], .15), (15.6, 6.0, [26, 32, 38, 44], .34), (21.2, 10.2, [33, 40, 45, 52], .13), (31.0, 12.4, [31, 38, 46], .14), (43.0, 7.4, [30, 37, 43, 49], .19), (50.0, 9.0, [29, 36, 42, 48], .19), (58.8, 4.4, [26, 27, 33, 39], .32), (62.8, 7.6, [31, 38, 43, 46], .2), (70.2, 12.2, [33, 40, 47, 52], .13), (82.0, 10.0, [32, 39, 44, 45], .19), (91.8, 7.4, [28, 35, 41, 47], .19), (98.9, 11.2, [33, 40, 45, 48], .11), (110.0, 7.6, [26, 38, 39], .2), (117.0, 10.1, [25, 32, 38, 44], .27)):
    add(mus, pad(c, d, min(2.5, d*.3), min(1.4, d*.2) if t0 != 117.0 else .02, 800), t0, g)
def motif(at, g=.07, dn=0, step=.5):                 # a nursery tune with one note wrong
    for j, m in enumerate((76, 79, 76, 72, 74, 71)): add(mus, reverb(bell(m - dn, 2.4, 1.5), 1.8, .5), at + j*step, g, (-.5, .4, -.2, .5, 0, -.4)[j])
motif(6.3); motif(18.7, .12, 0, .32); motif(37.8, .05); motif(67.3, .08, 0, .45); motif(82.3, .05, 12); motif(99.2, .045); motif(110.4, .06, 0, .56); motif(121.0, .05, 12, .8)
def beats(t0, t1, b0, b1, g0, g1):
    at = t0
    while at < t1: u = (at - t0)/(t1 - t0); per = 60/(b0 + (b1 - b0)*u); g = g0 + (g1 - g0)*u; add(fol, heart(), at, g); add(fol, heart(), at + per*.28, g*.65); at += per
beats(11.9, 18.3, 66, 100, .14, .42); beats(46.0, 62.6, 74, 142, .2, .55); beats(87.4, 91.6, 70, 88, .14, .28); beats(110.4, 126.9, 60, 150, .12, .62)
def pulse(t0, t1, m, step, g):
    at, k = t0, 0
    while at < t1: add(mus, filt(np.sign(np.sin(2*np.pi*hz(m + (0, 0, 1, 0)[k % 4])*T(.16)))*np.exp(-T(.16)*14), None, 520), at, g, (-1)**k*.3); at += step; k += 1
pulse(22.0, 30.8, 33, .5, .09); pulse(62.9, 67.2, 31, .25, .2); pulse(70.4, 74.2, 33, .375, .13); pulse(92.0, 98.8, 28, .4, .15)
add(mus, cluster([62, 63, 68, 69, 75], 3.6), 12.0, .26); add(mus, cluster([60, 61, 66, 67, 73], 2.8), 56.0, .3); add(mus, cluster([50, 56, 57, 63], 3.9), 58.9, .3); add(mus, cluster([58, 59, 64, 65, 71], 4.9), 122.0, .34)
for ev in EV:
    t, k, g = ev['t'], ev['type'], ev.get('g', 1.0)
    if k == 'power': add(fol, thud(48, .4, 9), t, .3); add(fol, noise(.3, 2000)*np.exp(-T(.3)*14), t, .14)
    elif k == 'knock': add(fol, knock(), t, 1.0*g)
    elif k == 'whisper': whispers(t, .5)
    elif k == 'rise': add(fol, reverb(scrape(1.4, 200, 1500, 9), 1.5, .5), t, .16)
    elif k == 'sting': add(fol, reverb(cluster([86, 87, 92, 93], 1.8, False), 2, .6), t, .24*g); add(fol, reverb(thud(42, 1.2, 4), 1.8, .5), t, 1.1*g); add(fol, noise(.06, 700)*np.exp(-T(.06)*60), t, .5*g)
    elif k == 'title': add(fol, reverb(thud(44, 1.2, 4), 1.6, .4), t, .9); add(fol, reverb(metal(147, 1.6, 3), 1.8, .5), t, .22)
    elif k == 'hit': add(fol, reverb(thud(52, .8, 6), 1.6, .4), t, .65); add(fol, reverb(metal(196, 1.0, 5), 1.6, .4), t, .12)
    elif k == 'crt': add(fol, thud(90, .15, 30), t, .3); add(fol, filt(noise(3.0), 5000, 9000)*env(len(T(3.0)), .3, 1.5), t, .02); [add(fol, noise(.02, 1500, 5000)*np.exp(-T(.02)*200), t + .5 + j*.13 + rng.random()*.05, .16, .2) for j in range(14)]
    elif k == 'step': add(fol, reverb(thud(92, .16, 32) + np.pad(noise(.04, 700, 2600), (0, len(T(.16)) - len(T(.04)))), 1.2, .4), t, .4, .3)
    elif k == 'glass': add(fol, reverb(thud(170, .14, 34) + .4*np.pad(metal(900, .1, 40), (0, len(T(.14)) - len(T(.1)))), .7, .3), t, .6, .2)
    elif k == 'car': d = 4.0; x = T(d); f = 58 + 60*np.minimum(1, x/1.3) - 14*(x > 1.4)*np.minimum(1, x - 1.4); add(fol, filt(np.sign(np.sin(2*np.pi*np.cumsum(f)/SR)), 50, 420)*np.exp(-x*.75)*env(len(x), .08, .5), t, .42); add(fol, filt(noise(1.1), 1300, 2600)*env(len(T(1.1)), .02, .7), t + .1, .28); y = T(1.0); add(fol, np.sin(2*np.pi*(1150 + 60*np.sin(2*np.pi*9*y))*y)*np.exp(-y*2.5), t + .1, .05)
    elif k == 'ring': x = T(1.1); add(fol, reverb((np.sin(2*np.pi*1180*x) + np.sin(2*np.pi*1420*x))*(np.sin(2*np.pi*20*x) > 0)*env(len(x), .01, .2), 1.0, .35), t, .085, .4)
    elif k == 'wind': d = 1.6; add(fol, noise(d, 300, 1300)*env(int(d*SR), .2, .6), t, .3)
    elif k == 'ticks': [add(fol, reverb(click_snd(), .4, .2), t + j*.33, .25) for j in range(5)]
    elif k == 'page': add(fol, scrape(.5, 1800, 9000, 50), t, .24)
    elif k == 'stamp': add(fol, reverb(thud(74, .35, 14), .8, .3), t, 1.0)
    elif k == 'curtain': add(fol, scrape(.9, 700, 6000, 30), t, .35); [add(fol, metal(2300 + j*60, .08, 50), t + j*.09, .05) for j in range(9)]
    elif k == 'cut': add(fol, reverb(thud(40, 1.0, 5), 1.4, .4), t, .9)
duck = np.zeros(N); rep = []
for ev in EV:
    if ev['type'] != 'vo': continue
    i, t = ev['id'], ev['t']; a = load(i); n = len(a)
    if i == 'c1': w = a*.55 + ghostly(a)*.6; add(vox, reverb(w, 1.4, .3), t, 1.25); add(vox, reverb(ghostly(a), 2.0, .8), t + .11, .3, -.7); add(vox, reverb(ghostly(a), 2.0, .8), t + .17, .3, .7)
    else: b2 = a + .22*filt(a, 80, 220); add(vox, reverb(b2, .5, .06 if i != 'z5' else .02), t, 1.1)
    duck[max(0, int((t - .2)*SR)):min(N, int((t + n/SR + .3)*SR))] = 1; rep.append((i, t, n/SR))
duck = filt(duck, None, 3, 1).clip(0, 1)[:, None]
bed = mus*.9*(1 - .64*duck) + amb*(1 - .35*duck) + fol*.85*(1 - .55*duck)
gate(bed, 126.95, 131.28, .004, .04)                 # sudden silence, then only the question
gate(bed, 15.25, 15.58, .03, .04); gate(bed, 131.95, 132.36, .01, .04)
mix = filt(vox + bed, 28, None); mix /= max(1.0, np.percentile(np.abs(mix), 99.99)/.8); mix = np.tanh(mix)*env(N, .01, .5)[:, None]
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True); sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix, SR, subtype='PCM_24')
R = lambda b, x, y: 20*np.log10(np.sqrt((b[int(x*SR):int(y*SR)]**2).mean()) + 1e-9)
print('mix ok; voice minus bed, dB:', {i: round(float(R(vox, t, t + d) - R(bed, t, t + d)), 1) for i, t, d in rep}); print('silence', round(R(mix, 127.4, 128.9), 1))
