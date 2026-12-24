"""OVERLOAD: original synth score, foley and voice mix. All sound is synthesized here except the spoken lines (Kokoro TTS).
usage: python mix.py          reads events.json and voices/, writes out/mix.wav"""
import json, os, numpy as np, soundfile as sf, soxr
from scipy import signal
HERE = os.path.dirname(os.path.abspath(__file__)); SR = 48000
data = json.load(open(os.path.join(HERE, 'events.json'))); DUR = data['dur']; EV = data['ev']
N = int(SR * DUR); rng = np.random.default_rng(2207)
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

# ---------------- ambience: the car ----------------
def car(t0, t1, g, speed=1.0, moving=True):
    d = t1 - t0; t = T(d); x = .5*np.sin(2*np.pi*49*t) + .3*np.sin(2*np.pi*98.4*t) + .1*np.sin(2*np.pi*147*t)
    if moving: x = x*(.85 + .15*np.sin(2*np.pi*2.1*speed*t)) + noise(d, 60, 420)*.9 + noise(d, 900, 2600)*.05
    else: x = x*.6 + noise(d, 80, 300)*.3
    add(amb, x*env(len(t), .5, .35), t0, g)
def tube(t0, t1, g): d = t1 - t0; t = T(d); add(amb, filt(np.sign(np.sin(2*np.pi*100*t))*.2 + np.sin(2*np.pi*200*t)*.25 + noise(d, 3000, 8000)*.2, 90, 6000)*env(len(t), .01, .03), t0, g, .1)
car(.4, 4.5, .07, moving=False); car(4.4, 11.4, .07, moving=False); car(11.4, 24.7, .15); car(24.4, 37.2, .055, moving=False); car(37.0, 55.95, .1, .5); car(56.0, 65.2, .1, .3); car(65.0, 135.0, .05, moving=False); car(138.6, 147.0, .15); car(147.0, 181.4, .045, moving=False)
tube(4.4, 55.9, .05); tube(56.3, 65.6, .05); tube(136.3, 150.6, .045); tube(170.0, 181.4, .055)
add(amb, filt(noise(31.5), 180, 900)*.2*env(int(31.5*SR), .5, .5), 148.0, .2)                  # lobby air

# ---------------- elevator music: a cheerful little bossa, written for a cheap speaker ----------------
def muzak(d, warm=False):
    out = np.zeros(int(SR*(d + 3))); B = 60/112
    ch = [[53, 57, 60, 64], [50, 53, 57, 60], [55, 58, 62, 65], [48, 52, 58, 62]]; mel = [(0, 81), (.75, 79), (1.5, 76), (2.5, 77), (3.5, 74), (4, 76), (5.5, 72), (6.5, 74), (8, 77), (8.75, 76), (9.5, 74), (10.5, 70), (11.5, 72), (12, 74), (13.5, 70), (14.5, 67)]
    def put(s, at, g): i = int(at*SR); n = min(len(s), len(out) - i); out[i:i+n] += s[:n]*g if n > 0 else 0
    at = 0.0; bar = 0
    while at < d:
        c = ch[bar % 4]
        for k in (0, 1.5, 3): [put(epiano(m, .9), at + k*B, .05) for m in c]
        put(sub(c[0] - 12, B*1.3, .01, .1), at, .16); put(sub(c[2] - 12, B*.9, .01, .1), at + 2*B, .13)
        for k in range(8): put(noise(.04, 6000)*np.exp(-T(.04)*90), at + k*B/2, .05 if k % 2 else .03)
        for k in (0, 1.5, 3): put(noise(.02, 1800, 4200)*np.exp(-T(.02)*160), at + k*B, .14)
        if bar % 4 == 0: [put(bell(m, 1.1, .8), at + k*B, .085) for k, m in mel if at + k*B < d]
        at += 4*B; bar += 1
    return out[:int(SR*d)]
mz = muzak(53.0)
i = int(51.45*SR); u = np.linspace(0, 1, int(1.1*SR)); pos = i + np.cumsum(1 - .92*u)                # 55.9: the floor drops and the tape dies
warp = np.interp(pos, np.arange(len(mz)), mz)*(1 - u**3); a = np.concatenate([mz[:i], warp])
add(mus, tinny(a)*env(len(a), .4, .02), 4.45, .34, .25); gate(mus, 26.0, 37.4, .45, .5)
m2 = muzak(20.0); add(mus, tinny(m2)*env(len(m2), 2.0, .1), 139.6, .16, .25); gate(mus, 147.6, 160.2, .0, .5)
wm = muzak(18.9); add(mus, reverb(filt(wm, 70, 6000), 1.6, .4)*env(len(wm), .8, 1.2)[:, None], 147.6, .24)
gh = muzak(9.0); gp = np.arange(0, len(gh) - 2, .5); g3 = np.interp(gp*(1 + .004*np.sin(2*np.pi*.7*gp/SR)), np.arange(len(gh)), gh)[:int(11.9*SR)]; add(mus, reverb(tinny(g3), 2.0, .5)*env(len(g3), 2.5, .02)[:, None], 169.5, .3)     # the same tune at half speed

# ---------------- score ----------------
add(mus, pad([26, 38, 39], 4.6, 1.2, 1.2, 500), .2, .34); add(mus, reverb(cluster([38, 45, 50, 57, 62], 2.6, False), 2, .5), 2.0, .4); add(mus, sub(26, 2.2), 2.0, .5)
for t0, d, c, g in ((26.0, 11.2, [35, 41, 47], .15), (38.4, 9.4, [35, 42, 47], .1), (46.8, 9.4, [36, 42, 48], .13), (57.0, 9.0, [33, 39, 45], .2), (65.6, 18.0, [33, 40, 46], .15), (83.4, 14.0, [34, 40, 46], .17), (97.2, 11.4, [35, 36, 42], .2), (108.0, 11.2, [32, 33, 39], .26), (119.0, 8.6, [33, 39, 40], .2), (127.6, 7.6, [35, 41, 47], .18)):
    add(mus, pad(c, d, min(3, d*.3), min(2, d*.25), 760), t0, g)
add(mus, cluster([74, 75, 80, 81], 2.2), 28.0, .06); add(mus, cluster([62, 63, 68, 69, 74], 4.6), 104.0, .2); add(mus, cluster([56, 57, 62, 63], 5.6), 111.5, .24); add(mus, cluster([58, 59, 64, 70], 2.6), 62.8, .18)
def pulse(t0, t1, m, step, g0, g1):                 # low machine pulse: the score's motor
    at, k = t0, 0
    while at < t1: u = (at - t0)/(t1 - t0); add(mus, filt(np.sign(np.sin(2*np.pi*hz(m + (0, 0, 1, 0)[k % 4])*T(.16)))*np.exp(-T(.16)*14), None, 300 + 700*u), at, g0 + (g1 - g0)*u, (-1)**k*.25); at += step; k += 1
pulse(57.0, 65.5, 33, .385, .1, .22); pulse(66.2, 83.4, 33, .3846, .2, .24); pulse(86.4, 97.0, 34, .3846, .2, .3)
def beats(t0, t1, b0, b1, g0, g1):
    at = t0
    while at < t1: u = (at - t0)/(t1 - t0); per = 60/(b0 + (b1 - b0)*u); g = g0 + (g1 - g0)*u; add(fol, heart(), at, g); add(fol, heart(), at + per*.28, g*.65); at += per
beats(98.0, 117.0, 84, 116, .16, .36); beats(119.6, 134.8, 126, 84, .36, .14)
for i, at in enumerate((166.5, 167.9, 169.3)): add(mus, bell(74 - i, 2.6, 1.6), at, .05, (-.4, .4, 0)[i])
add(mus, pad([26, 33, 38], 11.6, 3.0, .04, 480), 169.8, .28); add(mus, cluster([61, 62, 67, 68], 4.4), 172.0, .16); add(mus, reverb(cluster([73, 74, 79, 85], 2.6, False), 2.2, .7), 176.2, .2); add(mus, cluster([49, 50, 56, 62, 63], 4.9), 176.5, .3)

# ---------------- the overload buzzer, in step with the lamp ----------------
at = 65.6
while at < 134.95:
    d = min(.40, 135.0 - at); t = T(d); b = filt(np.sign(np.sin(2*np.pi*466*t)) + .7*np.sign(np.sin(2*np.pi*587*t)), 380, 3000)*.4*env(len(t), .006, .02)
    lv = .24 if at < 69.2 else .075 if at < 96.9 else .035 if at < 108 else .022 if at < 119 else .045; add(fol, b, at, lv, .1); at += 1/1.3

# ---------------- events ----------------
def ding(g=1.0, at=0): x = metal(1318, 1.9, 2.6, (1, 2.0, 3.01, 4.1)) + .5*metal(1046, 1.9, 2.6, (1, 2.0, 3.01)); return x*.3*g
def beep(): t = T(.24); return (np.sign(np.sin(2*np.pi*988*t))*.4 + np.sin(2*np.pi*988*t)*.6)*env(len(t), .003, .02)
def wet_scrape(d): return scrape(d, 90, 900, 7)*1.0 + scrape(d, 1400, 4200, 24)*.35 + groan(d, 90, 70)*.35
for ev in EV:
    t, k, g = ev['t'], ev['type'], ev.get('g', 1.0)
    if k == 'power': add(fol, thud(48, .5, 9), t, .5); x = T(1.0); add(fol, np.sin(2*np.pi*np.cumsum(600 + 7000*np.minimum(1, x*2))/SR)*np.exp(-x*3.5), t, .035); add(fol, noise(.3, 2000)*np.exp(-T(.3)*14), t, .2)
    elif k == 'beep': add(fol, reverb(filt(beep(), 300, 5000), .7, .35), t, .2 if not 65.5 < t < 131 else .26)
    elif k == 'title': add(fol, reverb(thud(44, 1.2, 4), 1.6, .4), t, .9); add(fol, reverb(metal(110, 1.6, 3), 1.6, .4), t, .28)
    elif k == 'button': add(fol, reverb(click_snd(), .5, .3), t, .6, .4); add(fol, thud(150, .08, 50), t, .2, .4)
    elif k in ('dooropen', 'doorclose'): d = 1.7 if k == 'dooropen' else 1.65; add(fol, reverb(noise(d, 70, 480)*env(int(d*SR), .1, .15)*(.7 + .3*lfo_noise(d, 18)[:int(d*SR)]) + groan(d, 70, 92)*.4*g, 1.2, .35), t, .38); add(fol, thud(70, .3, 18), t, .3)
    elif k == 'doorthud': add(fol, reverb(thud(58, .5, 10) + np.pad(metal(180, .4, 12)*.35, (0, max(0, len(T(.5)) - len(T(.4)))))[:len(T(.5))], 1.4, .45), t, .8)
    elif k == 'yawn': add(vox, voiced(1.35, 150, 104, 3, ((500, 800), (1100, 1700)), .7), t, .055); add(fol, breath(1.3, 400, 2600, 'both'), t, .16)
    elif k == 'ding': add(fol, reverb(ding(), 1.6, .4), t, .5*g)
    elif k == 'pass': add(fol, reverb(breath(1.1, 120, 700, 'both'), 2.0, .8), t, .22, -.3)
    elif k == 'groan': add(fol, reverb(groan(2.4), 2.0, .5), t, .55*min(g, 1.4)); add(fol, reverb(metal(94, 1.4, 4), 1.8, .5), t + .2, .14*g)
    elif k == 'tick': add(fol, noise(.02, 2500)*np.exp(-T(.02)*200), t, .16)
    elif k == 'cloth': add(fol, scrape(.55, 500, 4500, 40), t, .24*g); add(fol, scrape(.4, 700, 5000, 34), t + .6, .18*g)
    elif k == 'dip': add(fol, reverb(thud(40, 1.0, 5), 1.6, .4), t, 1.2); add(fol, reverb(metal(82, 1.4, 4), 1.8, .5), t, .6); add(fol, breath(.4, 800, 5000, 'in'), t + .06, .34)
    elif k == 'phone':
        for dt, a in ((0, 1), (.33, .5), (.55, .28), (.68, .16)): add(fol, reverb(noise(.03, 900, 6000)*np.exp(-T(.03)*130) + np.sin(2*np.pi*620*T(.03))*np.exp(-T(.03)*120)*.5, .6, .35), t + dt, .75*a, .1)
        for j in range(7): add(fol, metal(3200 + 500*j, .12, 40)*.2, t + .02 + j*.018, .16)
    elif k == 'shudder':
        for j in range(16): add(fol, reverb(thud(52 + 8*(j % 3), .22, 20), .9, .3), t + j*.4, .3 + .012*j, (-1)**j*.3); add(fol, metal(140 + 22*(j % 4), .25, 18), t + j*.4 + .03, .07)
    elif k == 'overload': add(fol, reverb(metal(233, .9, 5), 1.0, .4), t, .4); [add(fol, noise(.07, 2000, 7000)*env(len(T(.07)), .002, .02), t + dt, .16) for dt in (0, .4, .8, 1.3)]
    elif k == 'gasp': add(fol, breath(.55, 700, 6000, 'in'), t, .4); add(fol, breath(.7, 500, 3000, 'out'), t + .8, .2); add(fol, breath(.5, 700, 5000, 'in'), t + 1.6, .24)
    elif k == 'slam': add(fol, reverb(thud(85, .35, 14), .8, .3), t, 1.0, .3); add(fol, reverb(metal(260, .5, 10), .8, .3), t, .35, .3); add(fol, click_snd(), t, .5, .3)
    elif k == 'radio': add(fol, noise(.12, 900, 3200)*env(len(T(.12)), .002, .01), t, .34, .2); add(fol, filt(noise(2.4), 1300, 3000)*env(len(T(2.4)), .05, .4), t + .1, .075, .2)
    elif k == 'boxdrop': add(fol, reverb(thud(78, .35, 14) + np.pad(noise(.1, 200, 1800)*np.exp(-T(.1)*40), (0, len(T(.35)) - len(T(.1)))), 1.0, .3), t, .8, .3)
    elif k == 'jacket': add(fol, reverb(thud(95, .2, 24), .8, .3), t, .4, -.5); add(fol, scrape(.35, 300, 3000, 30), t, .4, -.5)
    elif k == 'breathstop': add(fol, breath(.55, 900, 4200, 'in'), t, .3)
    elif k == 'scrape': add(fol, reverb(wet_scrape(4.0), 1.8, .5), t, .62, -.15); add(fol, reverb(thud(50, .4, 9), 1.4, .5), t, .4)
    elif k == 'scrapeback': add(fol, reverb(wet_scrape(2.9), 2.0, .6), t, .5, .2); add(fol, reverb(thud(46, .5, 8), 1.6, .5), t + 3.0, .4)
    elif k == 'dust': add(fol, noise(6.5, 5000)*lfo_noise(6.5, 30)*env(int(6.5*SR), 1, 1), t, .07)
    elif k == 'thump': add(fol, reverb(thud(46, 1.2, 4), 1.8, .5), t, 1.7); add(fol, reverb(metal(150, 1.6, 4), 1.8, .5), t, .85); add(fol, noise(.05, 600)*np.exp(-T(.05)*70), t, 1.0); add(fol, noise(1.2, 4000)*np.exp(-T(1.2)*3), t + .08, .12)
    elif k == 'whimper':
        for dt, f in ((0, 210), (1.15, 190), (2.2, 178)): add(vox, reverb(filt(voiced(.5, f, f*.8, 9, ((400, 800), (1300, 2000)), .5), None, 1500), .6, .2), t + dt, .06); add(fol, filt(breath(.4, 700, 3600, 'in'), None, 2600), t + dt + .55, .22)
    elif k == 'radiodie': d = 1.25; add(fol, noise(d, 500, 5000)*(.5 + .5*lfo_noise(d, 22))*env(int(d*SR), .01, .01), t, .42, .2); add(fol, click_snd(), t + d, .7, .2)
    elif k == 'strobeoff': add(fol, reverb(thud(60, .5, 9), 1.4, .4), t, .5)
    elif k == 'tubeon': [add(fol, metal(2100, .15, 30) + noise(.15, 2500, 7000)*np.exp(-T(.15)*40), t + dt, a) for dt, a in ((-.7, .07), (-.45, .07), (0, .14))]
    elif k == 'slidedown': add(fol, scrape(1.2, 250, 2600, 14), t, .3); add(fol, thud(72, .3, 14), t + 1.15, .55)
    elif k == 'pant':
        for j in range(9): a = .34*(1 - j*.075); add(fol, breath(.42, 700, 5200, 'in'), t + j*.86, a); add(fol, breath(.46, 450, 2800, 'out'), t + j*.86 + .4, a)
    elif k == 'run': [add(fol, reverb(thud(88, .16, 30), 1.4, .5), t + j*.2, .5) for j in range(5)]
    elif k == 'fall': add(fol, reverb(thud(64, .4, 12), 1.6, .5), t, .9); add(fol, reverb(thud(90, .3, 18), 1.6, .5), t + .22, .5); add(fol, breath(.5, 600, 4200, 'out'), t + .1, .3)
    elif k == 'laugh': [add(vox, voiced(.13, f, f*.86, 0, ((550, 900), (1400, 2300)), 1.0), t + dt, .07) for dt, f in ((0, 230), (.18, 215), (.36, 196), (.54, 180))]; add(fol, breath(.5, 800, 4500, 'in'), t + .72, .24)
    elif k == 'step': add(fol, reverb(thud(92, .16, 32) + np.pad(noise(.04, 700, 2600), (0, len(T(.16)) - len(T(.04)))), 1.5, .5), t, .45)
    elif k == 'drain': add(fol, breath(.7, 600, 4000, 'in'), t + .2, .3); add(mus, cluster([80, 81, 86, 87], 2.0), t, .15)
    elif k == 'hatchdrop': add(fol, reverb(creaks(2.2, 9, 240) + scrape(2.2, 120, 900, 9)*.4, 1.8, .6), t, .3)
    elif k == 'eyes': add(fol, reverb(breath(1.6, 200, 900, 'out'), 1.8, .6), t + .5, .2)
    elif k == 'cut': add(fol, reverb(thud(40, 1.0, 5), 1.4, .4), t, 1.0)

# ---------------- voices ----------------
def load(i):
    a, sr = sf.read(os.path.join(HERE, 'voices', i + '.wav')); a = soxr.resample(a, sr, SR); a = a / (np.abs(a).max() + 1e-9); a = np.tanh(a * 1.8) / np.tanh(1.8)
    return a * (.14 / (np.sqrt((a[np.abs(a) > .02] ** 2).mean()) + 1e-9))
duck = np.zeros(N)
for ev in EV:
    if ev['type'] != 'vo': continue
    i, t, who = ev['id'], ev['t'], ev['who']; a = load(i); n = len(a)
    if who == 'DI':                                 # through a brass grille
        y = np.tanh(filt(a, 420, 3000, 4)*4.2)*.23 + noise(n/SR, 700, 3400)[:n]*.012; add(vox, reverb(y*env(n, .01, .03), .7, .25), t, 1.6, .15)
        for at2, g in ((t - .08, .16), (t + n/SR + .02, .12)): add(fol, noise(.05, 900, 3200)*env(len(T(.05)), .002, .01), at2, g, .15)
    elif i == 'm4':                                 # whispered into his hands
        e = filt(np.abs(a), None, 40); w = filt(noise(n/SR + .01, 700, 5200)[:n]*e*6, 500, 4200); add(vox, reverb(filt(a, 140, 3200)*.42 + w*.75, .6, .15), t, 1.35)
    elif i == 'm1': add(vox, reverb(a, .5, .2), t, .8)
    else: add(vox, reverb(a, 1.3 if t > 147 else .5, .16 if t > 147 else .22), t, 1.12, .06 if who == 'GU' else 0)
    duck[max(0, int((t - .2)*SR)):min(N, int((t + n/SR + .3)*SR))] = 1
duck = filt(duck, None, 3, 1).clip(0, 1)[:, None]
mix = vox + mus*.9*(1 - .55*duck) + amb*(1 - .35*duck) + fol*.85*(1 - .3*duck)
# the held breaths: before the thump, after the strobe dies, before the last ding
for a0, a1, g in ((116.35, 117.19, .06), (135.35, 135.55, .3), (182.0, 182.68, .02)): gate(mix, a0, a1, g, .04)
mix = filt(mix, 28, None); mix /= max(1.0, np.percentile(np.abs(mix), 99.99) / .8); mix = np.tanh(mix) * env(N, .01, .4)[:, None]
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True); sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix, SR, subtype='PCM_24')
R = lambda b, x, y: round(20*np.log10(np.sqrt((b[int(x*SR):int(y*SR)]**2).mean()) + 1e-9), 1)
print('mix ok', DUR, 's peak', round(float(np.abs(mix).max()), 3))
for ev in EV:
    if ev['type'] == 'vo': t, d = ev['t'], ev['d']; print(ev['id'], 'voice', R(vox, t, t + d), 'rest', R(mix - vox if False else (mus*.9*(1 - .55*duck) + amb + fol*.85*(1 - .3*duck)), t, t + d))
for a0 in range(0, DUR, 10): print(a0, R(mix, a0, min(DUR, a0 + 10)), end='  ')
