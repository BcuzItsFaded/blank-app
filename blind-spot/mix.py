"""BLIND SPOT: original synth score, foley and voice mix. All sound is synthesized here except the spoken lines (Kokoro TTS).
usage: python mix.py          reads events.json and voices/, writes out/mix.wav"""
import json, os, numpy as np, soundfile as sf, soxr
from scipy import signal
HERE = os.path.dirname(os.path.abspath(__file__)); SR = 48000
data = json.load(open(os.path.join(HERE, 'events.json'))); DUR = data['dur']; EV = data['ev']
N = int(SR * DUR); rng = np.random.default_rng(1987)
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

# ---------------- ambience ----------------
def room_hum(t0, t1, g, pulse=True):
    d = t1 - t0; t = T(d)
    x = (np.sin(2*np.pi*58*t) + .55*np.sin(2*np.pi*116.3*t) + .2*np.sin(2*np.pi*174*t) + .08*np.sin(2*np.pi*232*t))
    if pulse: x *= .82 + .18*np.sin(2*np.pi*.85*t)
    x = x*.5 + noise(d, 200, 2400)*.16
    add(amb, x*env(len(t), .8, .12), t0, g)
room_hum(0.5, 6.0, .05); room_hum(6.0, 78.2, .085)                      # then it cuts out: true silence
room_hum(80.6, 127.45, .075); room_hum(168.0, 192.6, .08)
def fluorescent(t0, t1, g):
    d = t1 - t0; t = T(d); x = np.sign(np.sin(2*np.pi*100*t))*.16 + np.sin(2*np.pi*200*t)*.2 + noise(d, 3000, 9000)*.18
    add(amb, filt(x, 90, 6500)*env(len(t), .02, .05), t0, g)
fluorescent(128.4, 160.9, .055); fluorescent(160.9, 164.2, .03); fluorescent(164.2, 168.0, .05)

# ---------------- score ----------------
# Night: D minor with a flat second. The motif (the "test tune") is four notes of a music box that goes wrong.
def motif(at, g=.09, down=0, step=.55):
    for i, m in enumerate((81, 84, 80, 76)): add(mus, bell(m - down), at + i*step, g, (-.5, .3, -.1, .5)[i])
add(mus, pad([38, 45, 50], 6.5, 2.0, 1.5, 700), .2, .20)
add(mus, sub(26, 1.6), 2.05, .28); motif(2.05, .15, 0, .42); add(mus, pad([62, 65, 69, 74], 3.6, .02, 1.6, 2400), 2.05, .13)
for t0, d, ch, g in ((6.0, 12.5, [38, 45, 53], .10), (18.0, 16.0, [38, 45, 52], .11), (33.6, 14.0, [37, 45, 52], .12), (47.0, 13.8, [38, 44, 51], .13), (60.5, 17.7, [36, 43, 51], .14),
                     (80.6, 10.0, [38, 45, 51], .11), (90.2, 16.8, [37, 44, 50], .16), (106.6, 9.0, [38, 45, 52], .12), (115.0, 12.45, [37, 43, 50], .2)):
    add(mus, pad(ch, d, min(3, d*.3), min(2, d*.25), 820), t0, g)
for at in (12.0, 24.4, 36.0, 52.5): motif(at, .055)
for i, at in enumerate(np.arange(63.6, 76.0, 1.55)): add(mus, bell(88 - i, 2.2, 1.4), at, .045, (-1)**i*.6)   # the arms: single notes stepping down
add(mus, cluster([75, 76, 81, 82], 2.4), 45.6, .08); add(mus, cluster([73, 74, 79], 3.0), 68.5, .07)
add(mus, cluster([61, 62, 66, 67, 73], 5.5), 90.6, .2)
def beats(t0, t1, bpm0, bpm1, g0, g1):
    at = t0
    while at < t1:
        u = (at - t0)/(t1 - t0); per = 60/(bpm0 + (bpm1 - bpm0)*u); g = g0 + (g1 - g0)*u
        add(fol, heart(), at, g); add(fol, heart(), at + per*.28, g*.65); at += per
beats(48.0, 56.0, 62, 66, .12, .16); beats(70.0, 77.4, 66, 84, .12, .24); beats(100.0, 108.4, 80, 80, .22, .22); beats(115.0, 127.4, 84, 148, .2, .5)
for i, at in enumerate(np.arange(118.0, 127.4, .9)): add(mus, bell(81 + i, 1.0, 3.0), at, .035 + i*.004, (-1)**i*.7)
add(mus, cluster([50, 51, 57, 62, 63, 69, 75], 6.4), 121.0, .34)
# Lights on: a too-cheerful waiting-room loop (false relief)
prog = [[60, 64, 67, 71], [57, 60, 64, 67], [62, 65, 69, 72], [55, 59, 62, 65]]; B = 60/92
at = 136.0; bar = 0
while at < 160.0:
    ch = prog[bar % 4]
    for i, k in enumerate((0, 1.5, 2.5)):
        for m in ch: add(mus, epiano(m, 1.3), at + k*B, .018, (m % 5 - 2)*.2)
    add(mus, sub(ch[0] - 24, B*1.4), at, .07); add(mus, sub(ch[2] - 24, B), at + 2.5*B, .05)
    add(mus, epiano(ch[3] + 12, .9), at + 3*B, .03, .3); at += 4*B; bar += 1
# The truth: low pedal, the motif an octave down, never resolving
add(mus, pad([26, 33, 38], 12.5, .4, 2.0, 500), 168.0, .26); add(mus, pad([37, 44, 50], 12.0, 2.5, 2.0, 800), 172.0, .13)
motif(169.4, .07, 12, .7); motif(176.6, .06, 12, .85)
add(mus, pad([38, 45, 51], 12.4, 1.0, .08, 800), 180.2, .17); motif(183.6, .045, 0, .9); add(mus, cluster([62, 63, 68], 4.0), 188.6, .09)
add(mus, reverb(bell(62, 3.0), 2.5, .8)[:, :], 194.02, .07)

# ---------------- events ----------------
for ev in EV:
    t, k, g = ev['t'], ev['type'], ev.get('g', 1.0)
    if k == 'power':
        add(fol, thud(48, .5, 9), t, .5); x = T(1.0); add(fol, np.sin(2*np.pi*np.cumsum(600 + 7000*np.minimum(1, x*2))/SR)*np.exp(-x*3.5), t, .035); add(fol, noise(.3, 2000)*np.exp(-T(.3)*14), t, .2)
    elif k == 'click': add(fol, reverb(click_snd(), .5, .35), t, .5*g, -.35)
    elif k == 'blip':
        pan = -.7 if abs(t - 31.2) < .1 else .7 if abs(t - 29.2) < .1 else 0
        add(fol, reverb(blip_snd(), .8, .4), t, .15, pan)
    elif k == 'title': add(fol, noise(1.4, 3000)*np.exp(-T(1.4)*2.5)*env(len(T(1.4)), .3, .1), t - .1, .07)
    elif k == 'tape': add(fol, noise(.36, 700, 6000)*env(len(T(.36)), .02, .1), t - .08, .16); x = T(.3); add(fol, np.sin(2*np.pi*np.cumsum(900 - 1800*x + 300*np.sin(2*np.pi*30*x))/SR)*env(len(x), .02, .1), t - .05, .06)
    elif k == 'slide': add(fol, reverb(scrape(1.25, 120, 1600), 1.2, .5), t, .28, .1); add(fol, thud(90, .2, 25), t + 1.2, .22)
    elif k == 'knuckle': add(fol, reverb(creaks(.55, 13, 300), 1.0, .5), t, .28, .15)
    elif k == 'sting': add(fol, reverb(cluster([86, 87, 92, 93], 1.6, False), 1.8, .6), t, .16*g)
    elif k == 'drip': x = T(.12); add(fol, reverb(np.sin(2*np.pi*np.cumsum(500 + 1700*x/.12)/SR)*np.exp(-x*40), .7, .5), t, .11, .1)
    elif k == 'arms': add(fol, reverb(scrape(6.0, 1800, 5200, 8), 1.5, .5), t, .045, -.3); add(fol, reverb(creaks(6.0, 3, 180), 1.6, .6), t + .8, .2, .4)
    elif k == 'creak': add(fol, creaks(1.6 if t < 80 else 2.4, 9, 900), t, .11, -.3)
    elif k == 'intercom':
        add(fol, noise(.11, 900, 3200)*env(len(T(.11)), .002, .01), t, .34); add(fol, noise(.9, 1200, 3000)*env(len(T(.9)), .05, .3), t + .1, .05)
    elif k == 'breathstop': add(fol, breath(.55, 900, 4200, 'in'), t + .2, .22)
    elif k == 'rise': add(fol, reverb(scrape(5.6, 70, 420, 6), 1.8, .5), t, .28); add(fol, breath(3.0, 250, 1100, 'both'), t + 2.2, .12)
    elif k == 'whimper': add(vox, reverb(voiced(.55, 430, 330, 9, ((600, 900), (2200, 3000)), .35), .6, .2), t, .07); add(fol, breath(.4, 1200, 5000, 'in'), t - .42, .16); add(fol, breath(.7, 600, 2800, 'out'), t + .6, .14)
    elif k == 'descend': x = T(6.0); add(fol, reverb(np.sin(2*np.pi*np.cumsum(240*np.exp(-x*.22))/SR)*env(len(x), 3.0, .5)*.5 + scrape(6.0, 90, 700, 5), 2.0, .6), t, .2)
    elif k == 'snap':
        add(fol, noise(.035, 800)*np.exp(-T(.035)*90), t, 1.3); add(fol, reverb(thud(52, .6, 8), 1.0, .3), t, .9); add(fol, click_snd(), t, 1.0)
    elif k == 'lights':
        add(fol, thud(120, .25, 22), t, .5); add(fol, reverb(noise(.08, 1500)*np.exp(-T(.08)*50), .7, .5), t, .35)
        for dt in (.06, .17, .23): add(fol, noise(.05, 2000, 7000)*env(len(T(.05)), .002, .01), t + dt, .12)
    elif k == 'gasp': add(fol, breath(.6, 700, 6000, 'in'), t - .05, .5); add(vox, voiced(.3, 300, 520, 3, ((700, 1000), (1800, 3200)), .9), t + .05, .05); add(fol, breath(.9, 500, 3000, 'out'), t + 1.0, .2); add(fol, breath(.7, 600, 3200, 'both'), t + 2.4, .16)
    elif k == 'cloth': add(fol, scrape(.5, 500, 4500, 40), t, .2); add(fol, thud(80, .2, 24), t + .1, .25)
    elif k == 'door': add(fol, reverb(click_snd(), .6, .4), t, .5, .5); add(fol, reverb(scrape(.8, 150, 900, 9), .8, .3), t + .08, .14, .5)
    elif k == 'printer':
        for i in range(22): x = T(.05); add(fol, (np.sign(np.sin(2*np.pi*(1180 + 90*(i % 3))*x))*.3 + noise(.05, 2500))*env(len(x), .003, .012), t + i*.07, .06, -.4)
    elif k == 'tear': add(fol, scrape(.34, 1500, 9000, 120), t, .5, -.3)
    elif k == 'laugh':
        for i, (dt, f0) in enumerate(((0, 390), (.22, 360), (.42, 320))): add(vox, voiced(.14, f0, f0*.86, 0, ((650, 1000), (1700, 2900)), 1.0), t + dt, .06)
        add(fol, breath(.5, 800, 4500, 'out'), t + .62, .24)
    elif k == 'paper': add(fol, scrape(.45, 2200, 9000, 60), t, .2)
    elif k == 'step': add(fol, reverb(thud(95, .16, 34) + np.pad(noise(.04, 700, 2600), (0, len(T(.16)) - len(T(.04)))), 1.3, .55), t, .34*max(.25, 1 - (t - 161.1)*.3), .1)
    elif k == 'latch': add(fol, reverb(thud(70, .5, 10), 1.2, .45), t, .75); add(fol, reverb(click_snd(), 1.0, .4), t + .06, .7)
    elif k == 'switch': add(fol, reverb(click_snd(), 1.0, .5), t - .05, 1.0); add(fol, thud(45, .8, 5), t, .55)
    elif k == 'reveal': add(fol, reverb(thud(40, 1.4, 3.4), 2.0, .4), t, .6); add(mus, reverb(cluster([49, 50, 55], 2.6, False), 2.0, .6), t, .14)
    elif k == 'exhale': add(fol, reverb(breath(2.0, 90, 900, 'out') + voiced(2.0, 74, 52, 2.5, ((60, 260), (400, 700)), .4)*.35, 1.6, .5), t, .55)
    elif k == 'handle': add(fol, creaks(.35, 22, 1300), t, .2, .6); add(fol, click_snd(), t + .35, .4, .6)
    elif k == 'cut': add(fol, thud(38, 1.2, 4), t, .7)

# ---------------- voices ----------------
def load(i):
    a, sr = sf.read(os.path.join(HERE, 'voices', i + '.wav')); a = soxr.resample(a, sr, SR); a = a / (np.abs(a).max() + 1e-9)
    a = np.tanh(a * 1.8) / np.tanh(1.8)                                    # soft compression
    return a * (.13 / (np.sqrt((a[np.abs(a) > .02] ** 2).mean()) + 1e-9))
duck = np.zeros(N)
for ev in EV:
    if ev['type'] != 'vo': continue
    i, t, who = ev['id'], ev['t'], ev['who']; a = load(i); n = len(a)
    if who == 'IC':
        y = filt(a, 380, 2800, 4); y = np.tanh(y * 4.0) * .22
        y += noise(n/SR, 500, 3400) * .010
        if i == 'v8':                                                       # whispered through static
            e = filt(np.abs(a), None, 40); breathy = noise(n/SR, 900, 5200)[:n] * e * 5.0
            y = y*.45 + filt(breathy, 600, 3600)*.9 + noise(n/SR, 1500, 6000)*.018*(.5 + np.abs(filt(rng.normal(size=n), None, 9))*8)
        add(vox, reverb(y * env(n, .01, .03), .9, .22), t, 1.0)
        for at, g in ((t - .09, .2), (t + n/SR + .02, .14)): add(fol, noise(.06, 900, 3200)*env(len(T(.06)), .002, .01), at, g)
    else:
        add(vox, reverb(a, .8 if who == 'DR' else .6, .12), t, 1.05, .05 if who == 'DR' else 0)
    j0, j1 = max(0, int((t - .25)*SR)), min(N, int((t + n/SR + .35)*SR)); duck[j0:j1] = 1
duck = filt(duck, None, 3, 1).clip(0, 1)

mus *= (1 - .55*duck)[:, None]; amb *= (1 - .35*duck)[:, None]
mix = vox*1.0 + mus*.9 + amb + fol*.85
# the two silences: everything holds its breath before the answer and before the snap
for a0, a1 in ((78.25, 80.35), (127.5, 128.17)):
    i0, i1 = int(a0*SR), int(a1*SR); g = np.ones(i1 - i0)*.02; f = int(.08*SR); g[:f] = np.linspace(1, .02, f); g[-int(.01*SR):] = np.linspace(.02, 1, int(.01*SR))
    mix[i0:i1] *= g[:, None]
i = int(192.62*SR); j = int(193.95*SR); mix[i+int(.5*SR):j] *= .03                  # cut to black
mix = filt(mix, 28, None)
mix /= max(1.0, np.percentile(np.abs(mix), 99.99) / .8); mix = np.tanh(mix)
mix *= env(N, .01, .6)[:, None]
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True); sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix, SR, subtype='PCM_24')
print('mix ok', round(DUR, 2), 's  peak', round(float(np.abs(mix).max()), 3))
