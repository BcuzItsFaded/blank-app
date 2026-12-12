"""Procedural score + SFX + Kokoro narration mix for 'The Visitor' (all times are seconds on the animation timeline)."""
import json, sys
import numpy as np, soundfile as sf
from scipy import signal

SR = 44100
DUR = 180.0
N = int(SR * DUR)
rng = np.random.default_rng(7)
T = np.arange(N) / SR

# ------------------------------------------------------------------ primitives
def tarr(d): return np.arange(int(d * SR)) / SR
def noise(d): return rng.standard_normal(int(d * SR))
def sine(f, d): return np.sin(2 * np.pi * f * tarr(d))
def gsine(f0, f1, d, curve=1.0):
    t = tarr(d); u = (t / d) ** curve; f = f0 + (f1 - f0) * u
    return np.sin(2 * np.pi * np.cumsum(f) / SR)
def gsaw(f0, f1, d, curve=1.0):
    t = tarr(d); u = (t / d) ** curve; f = f0 + (f1 - f0) * u
    return signal.sawtooth(2 * np.pi * np.cumsum(f) / SR)
def lp(x, fc, o=2): return signal.sosfilt(signal.butter(o, min(fc, SR * .45), 'low', fs=SR, output='sos'), x)
def hp(x, fc, o=2): return signal.sosfilt(signal.butter(o, fc, 'high', fs=SR, output='sos'), x)
def bp(x, f0, f1, o=2): return signal.sosfilt(signal.butter(o, [f0, min(f1, SR * .45)], 'band', fs=SR, output='sos'), x)
def env(d, a=.005, dec=.2, curve=1.0):
    t = tarr(d); e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / dec)
    return e
def fade(x, a=.005, b=.01):
    n = len(x); e = np.ones(n); na, nb = int(a * SR), int(b * SR)
    if na: e[:na] = np.linspace(0, 1, na)
    if nb: e[-nb:] *= np.linspace(1, 0, nb)
    return x * e
def ramp(x, g0, g1): return x * np.linspace(g0, g1, len(x))

def mixn(*xs):
    n = max(len(x) for x in xs); o = np.zeros(n)
    for x in xs: o[:len(x)] += x
    return o

def bus(): return np.zeros((N, 2))
def place(b, x, t, g=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N or i < 0: return
    x = x[: N - i]
    th = (pan + 1) * np.pi / 4
    b[i:i + len(x), 0] += x * g * np.cos(th)
    b[i:i + len(x), 1] += x * g * np.sin(th)
def place_pan(b, x, t, g, p0, p1):
    """place a mono sound whose pan moves from p0 to p1"""
    i = int(t * SR)
    if i >= N: return
    x = x[: N - i]; p = np.linspace(p0, p1, len(x)); th = (p + 1) * np.pi / 4
    b[i:i + len(x), 0] += x * g * np.cos(th); b[i:i + len(x), 1] += x * g * np.sin(th)

def reverb(b, wet=.25, rt=2.2, damp=3500):
    n = int(rt * SR); t = np.arange(n) / SR
    out = np.zeros_like(b)
    for ch in range(2):
        ir = rng.standard_normal(n) * np.exp(-t * 6.9 / rt)
        ir = lp(ir, damp, 1); ir[0] = 0
        ir /= np.sqrt(np.sum(ir ** 2))
        out[:, ch] = signal.fftconvolve(b[:, ch], ir)[:N]
    return b * (1 - wet * .5) + out * wet

# ------------------------------------------------------------------ SFX voices
def footstep(g=1.0):
    d = .09; x = lp(noise(d), 700, 2) * env(d, .002, .025) + sine(95, d) * env(d, .002, .03) * .6
    return x * g
def whoosh(d, f0, f1, g=1.0, peak=.45):
    x = noise(d); t = tarr(d); u = t / d
    fc = f0 * (f1 / f0) ** u
    out = np.zeros_like(x); step = 512
    for i in range(0, len(x), step):
        c = fc[min(i, len(fc) - 1)]
        seg = x[i:i + step + 64]
        out[i:i + step] = signal.sosfilt(signal.butter(2, [max(60, c * .6), min(c * 1.5, SR * .45)], 'band', fs=SR, output='sos'), seg)[:min(step, len(out) - i)]
    e = np.where(u < peak, (u / peak) ** 1.5, ((1 - u) / (1 - peak)) ** 1.5)
    return out * e * g
def impact(g=1.0, d=1.2, f0=130, f1=32):
    x = gsine(f0, f1, d, .35) * env(d, .002, d / 4) + lp(noise(d), 500, 2) * env(d, .001, d / 6) * .7
    tr = hp(noise(.05), 2000) * env(.05, .001, .01) * .5; x[:len(tr)] += tr
    return x * g
def clang(g=1.0, d=2.2):
    t = tarr(d); x = np.zeros_like(t)
    for f, a, dec in [(310, 1, .9), (562, .8, .7), (873, .7, .55), (1310, .5, .4), (1960, .4, .3), (2740, .25, .2), (3900, .15, .14)]:
        x += a * np.sin(2 * np.pi * f * t * (1 + .002 * np.sin(5 * t))) * np.exp(-t / dec)
    k = int(.08 * SR); x[:k] += hp(noise(.08), 1200) * np.exp(-tarr(.08) / .02) * 1.2
    return x / 2.6 * g
def thud(g=1.0, d=.5):
    return (lp(noise(d), 260, 2) * env(d, .002, .09) + sine(62, d) * env(d, .002, .14)) * g
def click(g=1.0):
    d = .03; return hp(noise(d), 2500) * env(d, .0005, .006) * g
def clunk(g=1.0):
    t = thud(1.0, .25); c = np.pad(click(.9), (0, len(t) - int(.03 * SR)))
    return (t + c) * g
def zap(d=.06, g=1.0):
    return hp(noise(d), 1500) * env(d, .0005, d / 3) * g
def buzz(d, f=50, g=1.0, flick=0):
    t = tarr(d); x = signal.sawtooth(2 * np.pi * f * t) * .6 + signal.square(2 * np.pi * f * 2 * t) * .3 + hp(noise(d), 1500) * .05
    x = np.tanh(x * 1.6)
    if flick: x *= 1 - .6 * (np.sin(2 * np.pi * flick * t) > 0.2)
    return lp(x, 3500, 1) * g
def engine(d, f0, f1, g=1.0, curve=.7):
    t = tarr(d); base = gsaw(f0, f1, d, curve)
    x = base + .6 * gsaw(f0 * 2.01, f1 * 2.01, d, curve) + .3 * gsaw(f0 * 3.02, f1 * 3.02, d, curve)
    x *= (1 + .35 * np.sin(2 * np.pi * (14 + f0 / 6) * t))      # firing roughness
    x = lp(np.tanh(x * 1.4), 1100, 2) + lp(noise(d), 300, 2) * .25
    return x * g
def rattle(d, g=1.0):
    x = np.zeros(int(d * SR))
    for k in range(int(d * 22)):
        t0 = rng.uniform(0, d - .06); n = int(.06 * SR)
        f = rng.uniform(900, 3200)
        x[int(t0 * SR):int(t0 * SR) + n] += (np.sin(2 * np.pi * f * tarr(.06)) * .5 + hp(noise(.06), 1800) * .5) * env(.06, .001, .018) * rng.uniform(.3, 1)
    return x * g
def glass(d, g=1.0, density=70):
    x = np.zeros(int(d * SR)) + hp(noise(d), 4000) * env(d, .002, d / 5) * .25
    for k in range(int(d * density)):
        t0 = rng.uniform(0, d * .85) ** 1 * (rng.uniform(.2, 1)); f = rng.uniform(2500, 9000); dd = rng.uniform(.04, .18)
        n = int(dd * SR); i = int(t0 * SR)
        if i + n > len(x): continue
        x[i:i + n] += np.sin(2 * np.pi * f * tarr(dd)) * env(dd, .0005, dd / 4) * rng.uniform(.1, .5) * np.exp(-t0 / (d * .5))
    return x * g
def heartbeat(g=1.0, dub=False):
    d = .38; x = gsine(62 if not dub else 54, 38, d, .5) * env(d, .004, .11) + lp(noise(d), 160, 2) * env(d, .002, .05) * .5
    return x * g
def bell(f, d=1.8, g=1.0):
    t = tarr(d); x = np.zeros_like(t)
    for m, a, dec in [(1, 1, 1.1), (2.76, .35, .5), (5.4, .15, .25), (8.9, .06, .12)]:
        x += a * np.sin(2 * np.pi * f * m * t) * np.exp(-t / dec)
    return x * np.minimum(1, t / .004) * g
def pluck(f, d=.5, cutoff=1400, g=1.0):
    x = signal.sawtooth(2 * np.pi * f * tarr(d)) + .5 * signal.sawtooth(2 * np.pi * f * 1.005 * tarr(d))
    return lp(x, cutoff, 2) * env(d, .004, d / 3.2) * g
def delay(x, t=.375, fb=.38, taps=5):
    out = x.copy()
    for k in range(1, taps + 1):
        s = int(t * k * SR); amp = fb ** k
        out = np.pad(out, (0, max(0, s + len(x) - len(out))))
        out[s:s + len(x)] += x * amp
    return out
def kick(g=1.0):
    x = gsine(120, 42, .35, .3) * env(.35, .001, .1); tr = lp(noise(.02), 3000) * env(.02, .0005, .004) * .4; x[:len(tr)] += tr
    return x * g
def snare(g=1.0): return (hp(noise(.22), 1200) * env(.22, .001, .06) * .8 + sine(190, .22) * env(.22, .001, .05) * .5) * g
def hat(g=1.0): return hp(noise(.07), 7000) * env(.07, .0005, .018) * g


SFX, MUS, VOX = bus(), bus(), bus()
def curve(pts):
    tt=[p[0] for p in pts]; vv=[p[1] for p in pts]
    return np.interp(T, tt, vv)
def pad(freqs, cutoff=900, g=1.0, detune=.004):
    x=np.zeros(N)
    for f in freqs:
        for dt in (-detune, 0, detune):
            x += signal.sawtooth(2*np.pi*f*(1+dt)*T)*.5
    return lp(x/len(freqs), cutoff, 2)*g
def S(t0,x,g=1.0,pan=0.0): place(SFX,x,t0,g,pan)
def beep(f,d=.09,g=1.0): return sine(f,d)*env(d,.003,d/2)*g
def tick(g=1.0): return (hp(noise(.03),3000)*env(.03,.0005,.008)+sine(1500,.03)*env(.03,.0005,.01)*.3)*g
def knock(g=1.0): return (lp(noise(.12),900,2)*env(.12,.002,.03)+sine(140,.12)*env(.12,.002,.04)*.8)*g
def hum(d,f,g=1.0):
    t=tarr(d); x=np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*2.01*t)*(1+.3*np.sin(2*np.pi*5*t)); return x*g
def explosion(g=1.0):
    d=3.0; x=gsine(90,25,d,.3)*env(d,.002,.9)+lp(noise(d),900,2)*env(d,.001,.5)*.9
    tr=hp(noise(.08),1500)*env(.08,.001,.02); x[:len(tr)]+=tr; return x*g
def charge(d,f0,f1,g=1.0): return gsine(f0,f1,d,2.0)*np.linspace(.2,1,int(d*SR))*g
def spark(g=1.0): return hp(noise(.05),3500)*env(.05,.0005,.012)*g
def doorbreak(g=1.0): return (impact(1.0,.9,160,40)+glass(.5,.2,40)[:int(.9*SR)].copy().__class__(0)*0 if False else impact(1.0,.9,160,40))*g

# ---- music: dark pulsing bed with scene-dependent harmony
mu = np.zeros(N)
roots = [(0,55.0),(21,49.0),(44,55.0),(65.5,46.2),(86.5,43.65),(110.5,55.0),(136.5,49.0),(155.5,41.2)]
for i,(t0,r) in enumerate(roots):
    t1 = roots[i+1][0] if i+1<len(roots) else 180
    seg = pad([r, r*1.5, r*2, r*2.378], cutoff=700+i*40)
    e = curve([(t0-.01,0),(t0+2.5,1),(t1-1,1),(t1+1.5,0)])
    mu += seg*e
mu *= .22
# pulsing sub heartbeat building toward the end
for t in np.arange(0,180,1.3 if False else 1.5):
    lvl = .25 + .5*min(1,t/180)
    place(MUS, gsine(58,40,.35,.5)*env(.35,.004,.12)*lvl, t, .5)
# arpeggio pluck motif in tense scenes
mot=[220,261.6,329.6,261.6]
for t0,t1,s in [(65.5,86.5,.5),(110.5,136.5,.45),(155.5,178,.5)]:
    k=0
    for t in np.arange(t0+1,t1-1,.375):
        f=mot[k%4]*(1 if (k//16)%2==0 else .75); k+=1
        place(MUS, pluck(f,.3,1200,s*.5), t, 1, pan=np.sin(k)*.5)
# riser into scene 5 reveal & scene 7 launch & scene 8 end
for t0,d in [(100,4.5),(133,3.5),(171,5)]:
    place(MUS, ramp(hp(noise(d),500)*.0+lp(noise(d),3000)*.35,0,1)*np.linspace(0,1,int(d*SR))**2, t0, .5)
MUS[:,0]+=mu; MUS[:,1]+=mu
# tick-tock for countdown scenes
for t in np.arange(111,135,1.0): S(t, tick(.18))
for t in np.arange(173,178.2,1.0): S(t, mixn(tick(.6),beep(880,.06,.2)))

# ---- SFX by scene (absolute times)
S(2.2, hum(14,60,.05))
S(1.2, sine(900,.4)*env(.4,.001,.2)*.0)
S(4.4, explosion(1.1),0)
S(4.6, glass(1.5,.5)[:int(1.5*SR)],0, 0)
S(5.9+0, whoosh(1.5,300,2000,.2))
for k in range(8): S(5.9+k*.2, footstep(.5), pan=-.3+.08*k)
for k in range(10): S(7.0+k*.2, footstep(.5), pan=-.5+.1*k)
S(12.1, impact(.4,.6,90,40)); S(7,whoosh(6,200,800,.05))
S(15.2, delay(beep(1200,.08,.35)*1.0)[:int(.6*SR)]); S(15.4, rattle(1.5,.3),.3)
# scene 2
for t in (22.0,): S(t, hum(9,55,.07))
S(22.0, clunk(.9)); S(22.0, sine(300,.8)*env(.8,.01,.4)*.0)
S(22.8, whoosh(.8,2500,500,.3)); S(23.0, impact(.5,.5,160,50),.3)
for k in range(4): S(23.8+k*1.1, thud(.45)); S(24.2+k*1.1, thud(.25))
for t in np.arange(32.6,36.3,.45): S(t, beep(1400+int(t*50)%400,.07,.18))
S(33.2, gsine(500,1500,.5,.5)*env(.5,.01,.3)*.2)
for i in range(3): S(37.2+i*.5, bell(1100+i*220,1.2,.18))
# scene 3
for k in range(9): S(44.5+k*.7, footstep(.45), pan=-.6+.15*k)
S(48.0, knock(.0)); S(47.8, clunk(.4)); S(49.2, thud(.4)); S(52.1, clunk(.5)); S(54.0, click(.8))
S(55.5, delay(beep(1700,.1,.35),.12,.3,3)); S(55.6, beep(1500,.07,.3)); S(56.2, beep(1300,.07,.2))
S(57.4, clang(.55)); S(58.3, thud(.5)); S(58.4, glass(.3,.1,10)[:100])
# scene 4
S(66.2, gsine(200,800,.5,.6)*env(.5,.01,.4)*.2); S(66.4, hum(11,110,.04))
for t in np.arange(67,71.5,.5): S(t, beep(2200,.04,.12))
S(68.8, charge(1.5,300,1200,.3)); S(71, impact(.6,1.0,200,60)); S(71.5, glass(1.2,.4))
for t in np.arange(72.5,78,1.0): S(t, beep(1050,.12,.35))
for t in np.arange(79,90,.85): S(t, beep(660,.15,.25)*(1+0*t))
# scene 5
S(87.0, engine(3,260,70,.45), -.5); S(87.4, engine(3.2,240,65,.4), 0); S(87.9, engine(3.2,250,60,.38), .5)
for i in range(3): S(90.8+i*.2, clunk(.55), pan=-.4+.4*i)
for k in range(9): S(91.2+k*.4, footstep(.6), pan=-.2+.05*k); 
S(95.3, knock(.85)); S(95.75, knock(.85)); S(96.2, knock(.85)); S(96.6, click(.5))
S(96.3, whoosh(1.0,600,200,.1)); S(96.3, hum(10,48,.06))
S(104, charge(1.2,200,900,.35)); S(104.0, glass(.6,.3,40)[:int(.6*SR)],0.2)
for t in (104.0,104.3,104.6): S(t, hp(noise(.12),800)*env(.12,.002,.04)*.5)
S(104.3, impact(.9,1.4,100,30)); S(104.3, gsaw(900,120,1.2,.5)*env(1.2,.01,.5)*.25)
# scene 6
for k in range(14): S(111.2+k*.5, footstep(.4), pan=-.5+.08*k)
for t,d in [(112.7,.5),(114.7,.5),(116.5,.5),(118.3,.5)]: S(t+d, clunk(.55)); S(t+d+1, click(.5))
for k in range(6): 
    for j in range(5): S(113.7+k*2.1+j*.1, spark(.45+.1*(j%2)))
    S(113.7+k*2.1, buzz(.5,120,.12))
for k in range(8): S(120.3+k*.8, footstep(.2), pan=.6)
S(120.3, hum(8,70,.04)); 
for i in range(5): S(124.5+i*.1, beep(500+i*140,.08,.28))
S(124.5, charge(8,100,500,.22)); S(124.5, hum(12,110,.04))
# scene 7
S(137.0, charge(3.5,80,400,.35)); S(137.2, hum(12,120,.08))
for i in range(5): S(137.3+i*.12, beep(700+i*150,.07,.25))
for t in np.arange(137.5,143,.55): S(t, bell(1500,.6,.1))
S(143.2, doorbreak(.9)); S(143.2, glass(.7,.35,40)[:int(.7*SR)]); S(143.4, thud(.8))
for k in range(10): S(143.5+k*.2, footstep(.6), pan=-.8+.1*k); S(143.5+k*.2+.1, footstep(.5), pan=-.7+.1*k)
S(146.0, whoosh(.7,2000,500,.25)); S(146.2, clunk(.45))
S(148.8, charge(2.2,200,2200,.3)); S(149.0, delay(bell(1400,1.5,.25))[:int(2*SR)])
S(149.0, impact(1.0,2.2,90,28)); S(149.0, whoosh(2.4,300,5000,.7,.3)); S(149.1, hp(noise(1.8),3500)*env(1.8,.02,.6)*.2)
S(149.2, gsaw(180,3000,2.2,2)*env(2.2,.02,1.0)*.18)
# scene 8
S(155.5, sine(440,.6)*env(.6,.01,.3)*.0); S(156.2, delay(beep(1200,.12,.3),.2,.3,2))
for t in np.arange(157,162,1.0): S(t, footstep(.0))
S(159.3, hum(30,200,.012)); S(161.7, hp(noise(.3),3000)*env(.3,.01,.1)*.25)
for t in np.arange(161.7,167,.5): S(t, tick(.25))
for i in range(4): S(166.8+i*.3, bell(1600+i*200,2.5,.14),pan=(-.5+.3*i))
S(167.0, hum(8,90,.1)); S(167.0, charge(4,70,300,.3))
S(170.0, delay(beep(1900,.2,.3),.16,.4,4)); S(173.5, sine(60,5)*np.linspace(1,0,int(5*SR))*.35)
S(177.0, impact(1.0,2.5,70,22)); S(177.0, hp(noise(.3),2000)*env(.3,.01,.1)*.3)

# ---- voices
meta = json.load(open('vo2/meta.json'))
PLACE = {'n1a':1.0,'n1b':8.5,'n1c':15.0,'n2a':21.8,'n2b':29.2,'n2c':32.6,'a2':37.2,
 'n3a':44.8,'n3b':52.6,'n3c':56.4,'n4a':66.3,'n4b':72.5,'n4c':74.7,'n5a':87.3,'m5':96.8,'a5':102.0,
 'n6a':111.3,'n6b':120.3,'n7a':137.3,'a7':145.5,'n7b':149.8,'n8a':156.3,'tv8':161.7,'n8b':166.9,'a8a':170.5,'a8b':173.5}
for name,t in PLACE.items():
    x,sr = sf.read(f'vo2/{name}.wav'); 
    if x.ndim>1: x=x.mean(1)
    if sr!=SR: x = signal.resample_poly(x, SR, sr)
    v = meta[name]['voice']; g=1.0; pan=0.0
    if v=='af_sky':   # translator: subtle comb + ring shimmer
        shim = x*np.sin(2*np.pi*95*np.arange(len(x))/SR)
        x = .85*x + .22*shim; x = x + .25*np.pad(x,(int(.014*SR),0))[:len(x)]; g=.95; pan=.05
    elif v=='af_nicole': g=.8
    elif v=='am_adam': x=bp(x,150,4200)*1.2; g=.95; pan=-.15
    elif v=='bf_emma': x=bp(x,350,3800)*1.3; g=.9; pan=.5
    place(VOX, x, t, g, pan)
def vrev(b):
    return reverb(b, .1, 1.1, 5000)
VOXr = vrev(VOX)
venv = lp(np.abs(VOX).max(axis=1), 6, 1); venv = np.clip(venv/(venv.max()+1e-9)*2.2,0,1); venv = lp(venv,8,1)
duck_m=(1-.6*venv)[:,None]; duck_s=(1-.3*venv)[:,None]
MUSr = reverb(MUS,.22,2.5,3500)
out = MUSr*duck_m + SFX*duck_s*1.0 + VOXr*1.35
# end fade
out *= np.clip((179.0-T)/2.0,0,1)[:,None]
out = np.tanh(out*1.1); out *= .89/np.abs(out).max()
sf.write('mix2.wav', out[:int(179.5*SR)], SR, subtype='PCM_16')
print('ok', out.shape, np.abs(out).max())
