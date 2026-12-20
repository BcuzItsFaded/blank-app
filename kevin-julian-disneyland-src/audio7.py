"""Procedural score + SFX + Kokoro narration mix for 'The Last Launch' (all times are seconds on the animation timeline)."""
import json, sys
import numpy as np, soundfile as sf
from scipy import signal

SR = 44100
DUR = 124.0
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


import json as _j
TM=_j.load(open('vo7/timing.json')); Ls=TM['l']; Ds=TM['d']; SC=TM['s']
SFX, MUS, VOX = bus(), bus(), bus()
def L(k): return Ls[k]
def E(k): return Ls[k]+Ds[k]
def D(k): return Ds[k]
def S(t0,x,g=1.0,pan=0.0): place(SFX,x,t0,g,pan)
def fit(a,n): return np.pad(a,(0,max(0,n-len(a))))[:n]
def beep(f,d=.09,g=1.0): return sine(f,d)*env(d,.003,d/2)*g
def tick(g=1.0): return (hp(noise(.03),3000)*env(.03,.0005,.008)+sine(1500,.03)*env(.03,.0005,.01)*.3)*g
def charge(d,f0,f1,g=1.0): return gsine(f0,f1,d,2.0)*np.linspace(.2,1,int(d*SR))*g
def explosion(g=1.0):
    d=3.0; x=gsine(90,25,d,.3)*env(d,.002,.9)+lp(noise(d),900,2)*env(d,.001,.5)*.9
    tr=hp(noise(.08),1500)*env(.08,.001,.02); x[:len(tr)]+=tr; return x*g
def siren(d,g=1.0):
    t=tarr(d); f=650+250*np.sin(2*np.pi*.55*t); ph=2*np.pi*np.cumsum(f)/SR
    x=signal.sawtooth(ph)*.5+np.sin(ph)*.5; return lp(np.tanh(x*1.3),2500,2)*g
def scream(d=1.2,g=1.0,f0=700,f1=1500):
    t=tarr(d); f=gsine(f0,f1,d,.6)*0+ (f0+(f1-f0)*(t/d)**.6)*(1+.03*np.sin(2*np.pi*7*t)); ph=2*np.pi*np.cumsum(f)/SR
    x=signal.sawtooth(ph)*.6+bp(noise(d),1500,3500)*.3; x=bp(x,500,3800)*env(d,.04,d*.5)
    return x*g
def growl(d=1.4,g=1.0,f=70):
    t=tarr(d); ff=f*(1+.25*np.sin(2*np.pi*5*t)); ph=2*np.pi*np.cumsum(ff)/SR
    x=signal.sawtooth(ph)+.5*signal.square(ph*2.01); x=np.tanh(x*1.8)*(.6+.4*np.sin(2*np.pi*13*t)**2)
    x=bp(x,120,1400)+lp(noise(d),600,2)*.4; return x*np.minimum(1,t/.1)*np.exp(-t/(d*.8))*g
def gun(g=1.0):
    d=.18; return (hp(noise(d),400)*env(d,.0008,.03)+sine(110,d)*env(d,.001,.03)*.6)*g
def rocket(d,g=1.0,rise=True):
    n=noise(d); x=lp(n,700,2)*1.2+bp(n,1200,5000)*.35
    e=np.linspace(.2,1,int(d*SR))**1.5 if rise else np.ones(int(d*SR)); x=x*e
    cr=(hp(noise(d),2500)*(rng.random(int(d*SR))>.995))*.6; return (x+cr)*g
def hiss(d,g=1.0): return hp(noise(d),3000)*env(d,.01,d*.4)*g
def servo(d,f0,f1,g=1.0): return (gsine(f0,f1,d,1)+.3*gsaw(f0,f1,d,1))*np.minimum(1,tarr(d)/.1)*np.minimum(1,(d-tarr(d))/.1)*g
def yay(d=.7,g=1.0):
    t=tarr(d); f=700+300*np.sin(np.pi*t/d)+20*np.sin(2*np.pi*9*t); x=np.sin(2*np.pi*np.cumsum(f)/SR)+.4*np.sin(4*np.pi*np.cumsum(f)/SR); return bp(x,500,3000)*env(d,.03,d*.7)*g
def staticb(d,g=1.0):
    x=hp(noise(d),500)*(0.5+rng.random(int(d*SR))); gate=(rng.random(int(d*SR)//800+1)>.35).repeat(800)[:len(x)]; return x*gate*g
def thump(g=1.0): return gsine(80,30,.5,.4)*env(.5,.002,.15)*g
fl=lambda t,g=1: None

# ---------------- music (drones + motifs) ----------------
def drone(t0,t1,freqs,g=.2,cut=700,fi=2,fo=2):
    seg=np.zeros(N)
    for f in freqs:
        for dt in (-.004,0,.004): seg+=signal.sawtooth(2*np.pi*f*(1+dt)*T)*.4
    seg=lp(seg/len(freqs),cut,2); e=np.interp(T,[t0,t0+fi,t1-fo,t1],[0,1,1,0]); return seg*e*g

def note(m): return 440*2**((m-69)/12)
def mpluck(m,d=.3,g=1.0,cut=2400): return pluck(note(m),d,cut,g)
def blip(m,d=.18,g=1.0): 
    t=tarr(d); return (signal.square(2*np.pi*note(m)*t)*.4+np.sin(2*np.pi*note(m)*t)*.6)*env(d,.003,d/2.5)*g
def put(x,t,g=1.0,pan=0.0): place(MUS,x,t,g,pan)
def seq(t0,t1,bpm,notes,fn,g,step=.5,pan=0.0):
    sp=60/bpm*step; t=t0; i=0
    while t<t1:
        m=notes[i%len(notes)]
        if m is not None: put(fn(m),t,g,pan)
        t+=sp; i+=1
def drums(t0,t1,bpm,g=.35):
    sp=60/bpm; t=t0; i=0
    while t<t1:
        if i%2==0: put(kick(.8),t,g)
        else: put(snare(.5),t,g)
        put(hat(.5),t+sp/2,g*.7); t+=sp; i+=1
def slide(f0,f1,d=.8,g=.5):
    t=tarr(d); f=f0*(f1/f0)**(t/d); ph=2*np.pi*np.cumsum(f)/SR
    return np.sin(ph)*np.minimum(1,t/.02)*np.minimum(1,(d-t)/.05)*g
def wah(d=.5,f=230,g=.5):
    t=tarr(d); fr=f*(1-.35*t/d); ph=2*np.pi*np.cumsum(fr)/SR
    x=signal.sawtooth(ph); x=lp(x,700,2); return x*np.minimum(1,t/.02)*np.minimum(1,(d-t)/.08)*g
def duck_sq(d=.25,g=.6):
    t=tarr(d); f=1800+900*(t/d); ph=2*np.pi*np.cumsum(f)/SR
    return np.sin(ph)*np.exp(-t/(d*.6))*np.minimum(1,t/.005)*g
def yawn(d=1.0,g=.4):
    t=tarr(d); f=300*(1+.5*np.sin(np.pi*t/d)); ph=2*np.pi*np.cumsum(f)/SR
    return bp(signal.sawtooth(ph),250,1800)*np.sin(np.pi*t/d)*g
def crowd(d,g=.4):
    x=np.zeros(int(d*SR))
    for k in range(int(d*14)):
        t0=rng.uniform(0,max(.01,d-.6)); dd=min(rng.uniform(.3,.6),d); f=rng.uniform(500,900)
        tt=tarr(dd); fr=f*(1+.3*np.sin(np.pi*tt/dd)); ph=2*np.pi*np.cumsum(fr)/SR
        i=int(t0*SR); seg=bp(np.sin(ph)+.5*np.sin(2*ph),400,2800)*np.sin(np.pi*tt/dd)*rng.uniform(.3,1); x[i:i+len(seg)]+=seg
    return (x+hp(noise(d),2500)*.04)*g
def clap(d,g=.3): 
    x=np.zeros(int(d*SR))
    for k in range(int(d*30)):
        i=int(rng.uniform(0,d-.1)*SR); c=hp(noise(.04),1500)*env(.04,.0005,.01)*rng.uniform(.3,1); x[i:i+len(c)]+=c
    return x*g
def swoosh_up(d=.5,g=.4): return slide(300,1600,d,g)
def bell_door(g=.5): return mixn(bell(1760,1.2,g),bell(2349,1.2,g*.8))
SFX, MUS, VOX = bus(), bus(), bus()
fl=lambda t,g=1: None
# ---------------- Disneyland After Dark: music & SFX ----------------
def addm(arr,g=1.0): MUS[:,0]+=arr*g; MUS[:,1]+=arr*g
def tom(g=1.0,f=110): return gsine(f,70,.35,.5)*env(.35,.002,.12)*g
def splash(g=1.0): d=.7; return (bp(noise(d),500,7000)*env(d,.003,.25)*.9+lp(noise(d),900,2)*env(d,.002,.3)*.5)*g
def groan(d=1.6,g=1.0,f=95):
    t=tarr(d); ff=f*(1+.18*np.sin(2*np.pi*2.2*t))*(1-.2*t/d); ph=2*np.pi*np.cumsum(ff)/SR
    x=signal.sawtooth(ph)+.4*np.sin(ph*.5); x=bp(np.tanh(x*1.4),150,1100); return x*np.minimum(1,t/.15)*np.exp(-t/(d*.9))*g
def creak(d=1.2,g=1.0):
    t=tarr(d); f=300+120*np.sin(2*np.pi*3.1*t)+60*np.sin(2*np.pi*11*t); ph=2*np.pi*np.cumsum(f)/SR
    return bp(signal.sawtooth(ph),250,2200)*env(d,.05,d*.6)*g*.6
def crack(g=1.0):
    d=.5; x=hp(noise(d),1200)*env(d,.0005,.06)+sine(70,d)*env(d,.001,.1)*.7; return x*g
def pa_hum(d,g=1.0): t=tarr(d); return (np.sin(2*np.pi*120*t)*.5+np.sin(2*np.pi*240*t)*.25+lp(noise(d),3000,1)*.15)*np.minimum(1,t/.1)*np.minimum(1,(d-t)/.1)*g
def pa_pop(g=1.0): d=.08; return hp(noise(d),500)*env(d,.0005,.03)*g
def carousel(t0,t1,bpm,g,det=0.0,low=0):
    sp=60/bpm
    mel=[72,76,79,76,74,77,81,77,72,79,76,74]
    t=t0;i=0
    while t<t1:
        m=mel[i%len(mel)]+low
        d=.18; tt=tarr(d); f=note(m)*(1+det*(1 if i%2 else -1))
        x=(signal.square(2*np.pi*f*tt)*.35+np.sin(2*np.pi*f*tt)*.6)*env(d,.003,d/2.4)
        put(x,t,g)
        if i%4==0: put(mpluck(48+low,.4,1500,1.0),t,g*.9)
        t+=sp/2*(1+ (0.0)); i+=1
# S1 happy carousel, dies at 3.8
carousel(0,3.8,138,.34); put(kick(.7),0,.2)
for t in np.arange(0,3.8,.435): put(hat(.5),t,.1)
put(slide(520,38,1.1,.55),3.8,.7); S(3.8,zap(.12,.8),.4); S(3.85,whoosh(.8,2000,80,.35),0.0); S(3.95,staticb(.9,.35),-.2)
for t in [4.2,4.5,5.0]: S(t,pa_pop(.8),.3)
addm(drone(4.1,15,[55,58.3],.22,500,3,1.5))
S(L('1a')-.1,whoosh(.5,500,1800,.25),.3)
for t in np.arange(L('1a')-.1,L('1a')+2.4,.15): S(t,footstep(.35),.2)
S(L('1b')-.4,pa_pop(1.0),0); S(L('1b')-.3,pa_hum(D('1b')+.9,.18),0)
for t in [L('1b')+1.0,L('1b')+2.2,L('1b')+3.3,E('1b')+.2]: S(t,staticb(.18,.3),.1)
for t in np.arange(L('1b')+1.5,L('1b')+5.5,.8): put(groan(1.3,1.0,80),t+1.0,.12)
# S2 eerie parade
s2=SC[1]
addm(drone(s2,s2+15,[41,43.7,61.6],.24,600,2,2))
seq(s2,s2+14,84,[84,None,81,None,79,None,76,None],lambda m:bell(note(m)*1.003,1.2,1.0),.06,2)
for t in np.arange(s2,s2+12,.62): put(thump(.5),t,.12)
for k in range(10): S(s2+1.3+k*1.1,groan(1.4+ (k%3)*.3,.8,70+(k*13)%40),(-.7+ (k*.37)%1.4))
S(s2+.2,engine(11,40,52,.28,.7),0)
for t in np.arange(s2+.5,s2+12,.32): S(t,footstep(.12),-.6+((t*3)%1.2))
S(L('2a')-.9,heartbeat(.9),0); S(L('2a')-.4,heartbeat(.9,True),0)
S(L('2b')-.9,thud(.45),.5); S(L('2b')-.8,hp(noise(.3),2500)*env(.3,.002,.1)*.5,.5)
for t in np.arange(E('2b')+.1,E('2b')+4.4,.12): S(t,footstep(.35),.4)
# S3 pirate cave
s3=SC[2]
addm(drone(s3,s3+15,[43.7,49,65.4],.2,500,2,2))
seq(s3,s3+14.5,100,[57,None,60,57,64,None,60,57,62,None,59,55],lambda m:mpluck(m,.4,1900,1.0),.2,1)
seq(s3+.2,s3+14.5,100,[69,None,None,67,None,None,65,None],lambda m:blip(m,.3,.8),.07,1,.3)
for t in np.arange(s3,s3+14.5,.6): put(tom(.5,95),t,.1)
S(s3,hiss(14,.07),0)
for k in range(8): S(s3+.6+k*1.7,splash(.18),-.8+ (k*.5)%1.6)
for t in np.arange(s3+.2,s3+2.5,.14): S(t,footstep(.3),-.3)
S(s3+2.1,splash(.8),0); S(s3+2.65,thud(.5),0)
for k in range(5): S(s3+6.2+k*.5,servo(.4,200+k*20,260+k*30,.14),.5)
S(s3+6.4,creak(1.5,.8),.5); S(s3+6.9,creak(1.2,.7),-.5)
S(L('3a')-2.3,groan(2.0,.9,85),-.4)
for t in np.arange(L('3a')-2.2,L('3a')+.4,.3): S(t,footstep(.2),-.5)
S(L('3a')-.6,heartbeat(.9),0)
S(E('3a')+1.05,whoosh(.35,300,1600,.3),.2); S(E('3a')+1.2,whoosh(.7,1500,300,.25),-.3)
hitT=E('3a')+1.95; S(hitT,thud(1.0),-.3); S(hitT,clunk(.8),-.3); S(hitT+.05,bell(1100,.6,.4),-.3)
S(hitT+.8,splash(1.0),-.6); S(hitT+.5,scream(.7,.3,500,1100),-.5)
# S4 haunted hall
s4=SC[3]
addm(drone(s4,s4+15,[41.2,49.3,58.3,69.3],.28,420,2,1.5))
for t,m in [(s4,52),(s4+2.2,53),(s4+4.4,51),(s4+6.6,50)]: put(pluck(note(m)/2,2.0,700,1.0),t,.28)
seq(s4+.5,s4+8,66,[88,None,87,None,None,None,83,None],lambda m:bell(note(m),1.6,1.0),.05,2,.6)
S(s4+3.0,impact(1.0,1.0,100,32),0); S(s4+3.0,creak(1.0,.6),.5)
S(L('4a')-.4,staticb(.5,.12),0)
S(L('4b')-.6,heartbeat(1.0),0)
for t in np.arange(L('4b')-.6,s4+15,.5): S(t,heartbeat(.9 if (t*2)%2<1 else .7,(t*2)%2>=1),0)
for t,x in [(s4+9.9,-.4),(s4+11.2,.4),(s4+3.0,0)]: S(t+.05,impact(1.0,.9,95,30),x); S(t+.04,clunk(.8),x)
for k in range(6): S(s4+1.8+k*2.1,creak(.9,.5),-.6+(k*.5)%1.2)
for t in np.arange(s4+2.2,s4+4,.15): S(t,footstep(.3),-.3)
sp4=s4+9.4
for t in np.arange(rT:=L('4a')+D('4a')+.6,rT+1.6,.12): S(t,footstep(.3),.2)
for t in np.arange(L('4b')-.1,L('4b')+1.9,.12): S(t,footstep(.35),0)
for t in np.arange(sp4,sp4+5.6,.1): S(t,footstep(.4),.1*np.sin(t))
S(s4+7.8,growl(2.4,.6,48),-.3); S(s4+7.9,whoosh(1.2,100,700,.3),-.4)
for k in range(5): S(sp4+k*1.0,rattle(.6,.2),0)
drm=lambda t0,t1,bpm,g:drums(t0,t1,bpm,g)
drm(s4+9.4,s4+15,150,.34)
seq(s4+9.4,s4+15,150,[40,40,43,40,45,40,43,38],lambda m:mpluck(m,.2,1500,1.0),.4,.5)
# S5 runaway rocket
s5=SC[4]
addm(drone(s5,s5+7,[55,82.4],.14,1200,1,1))
seq(s5,s5+6.5,128,[69,72,76,72,81,76,72,67],lambda m:blip(m,.14,1.0),.13,.5,.3)
seq(s5,s5+6.5,128,[45,45,52,45,43,43,50,43],lambda m:mpluck(m,.24,1100,1.0),.4,.5)
drm(s5+.2,s5+6.5,128,.34)
S(s5+2.0,siren(3.0,.12),.6)
for t in np.arange(s5+1.1,s5+6.3,.5): S(t,groan(1.0,.5,80),((t*5)%2)-1)
for t in np.arange(s5+.3,s5+2.0,.14): S(t,footstep(.3),-.2)
S(s5+4.0,whoosh(.5,300,1300,.2),0); S(s5+4.6,thud(.5),0)
lT=s5+6.6
S(lT-.8,charge(1.1,100,700,.35),0); S(lT,rocket(2.0,.45,True),0); S(lT,whoosh(1.2,300,3500,.55),.2); S(lT+.4,impact(.9,1.3,110,38),0)
for t in np.arange(lT+1.0,lT+8.4,.18): S(t,click(.5)*.9,-.1+((t*7)%.2))
S(lT+1.0,rocket(7.4,.22,False),0)
for k in range(10): S(lT+1.6+k*.65,whoosh(.5,500,2500,.26),-.7+(k*.37)%1.4)
for k in range(8): S(lT+1.4+k*.9,groan(.9,.6,110),-.8+(k*.41)%1.6)
for k in range(5): S(lT+1.4+k*1.4,scream(.9,.35,500,1100),.2*(k%2*2-1))
S(L('5b')-.4,yay(.6,.5),.3)
seq(lT+1.0,s5+15,164,[64,67,71,67,69,72,76,72],lambda m:blip(m,.12,1.0),.12,.5,.3)
drm(lT+1.0,s5+15,164,.4)
# S6 castle secret
s6=SC[5]
addm(drone(s6,s6+8.5,[36.7,55,73.4],.3,500,2,.4))
for t in np.arange(s6,s6+8.4,.6): put(thump(.8),t,.22+ .12*((t-s6)/8.4))
S(s6,servo(8.4,70,90,.16),0); S(s6+.2,buzz(8,55,.12),0)
S(s6+3.0,heartbeat(.9),0)
for t in np.arange(s6+.3,s6+2.4,.14): S(t,footstep(.3),-.2)
for t in np.arange(s6+6.2,s6+7.4,.24): S(t,footstep(.2),.2)
kT=s6+8.4; cT=kT+.22
S(kT-.05,whoosh(.25,400,1800,.3),.3)
S(cT,crack(1.0),0); S(cT,glass(1.0,.9),0); S(cT+.05,explosion(.85),0); S(cT+.1,impact(1.0,2.2,80,22),0)
S(cT+.15,whoosh(1.4,2500,60,.5),0)
S(cT+.5,thump(1.0),0); S(cT+1.2,thump(.7),0)
S(cT+1.0,siren(4.2,.1),.5)
for t in [cT+.9,cT+1.3,cT+1.6]: S(t,zap(.08,.6),0)
# S7 escape
s7=SC[6]
drm(s7,s7+8.4,152,.42)
seq(s7,s7+8.4,152,[40,40,52,40,43,43,55,43,45,45,57,45,47,47,59,47],lambda m:mpluck(m,.2,1500,1.0),.48,.5)
seq(s7+.2,s7+8.4,152,[76,79,83,79,81,84,88,84],lambda m:blip(m,.13,1.0),.13,.5,.3)
for i,t in enumerate([s7+.2+k*.95 for k in range(9)]): S(t,explosion(.35 if i%2 else .28),-.6+ (i*.31)%1.2); S(t+.25,hp(noise(.8),2500)*env(.8,.01,.4)*.18,0)
for t in np.arange(s7+.8,s7+8.3,.11): S(t,footstep(.35),0)
for t in np.arange(s7+.4,s7+8.4,.55): S(t,groan(1.0,.5,80),-.7)
gT=s7+8.35
S(gT,whoosh(.5,200,900,.3),.3); S(gT+.4,clang(1.0),0); S(gT+.42,impact(1.0,.9,120,40),0)
for t in [gT+.6,gT+.9,gT+1.2,gT+1.6]: S(t,thud(.7),-.4)
S(gT+.5,siren(5.0,.08),.6)
for k,(t,m) in enumerate([(E('7a')-.1,72),(E('7a')+.15,76),(E('7a')+.4,79),(E('7a')+.65,84)]): put(bell(note(m),1.6,.7),t,.16)
for t in np.arange(gT+.8,s7+15,.9): put(mpluck(48,.4,1200,1.0),t,.12)
put(blip(79,.3,1.0),L('7c')+.2,.1)
S(L('7c')+D('7c')+.2,groan(1.0,.3,150),0)
# S8 the souvenir
s8=SC[7]
lull=[76,74,72,74,76,76,76,74,74,74,76,79,79]
t=s8
for i,m in enumerate(lull*2):
    if t>s8+8: break
    put(bell(note(m)*(1+.004*(i%2)),1.6,.55),t,.12); t+=.58
addm(drone(s8,s8+12,[43.7,46.2],.16,450,2,1.5))
S(s8+.2,hiss(11,.05),0)
eT=s8+4.0
S(eT,servo(8,70,140,.1),0); S(eT+.1,staticb(.4,.12),0)
for k in range(8): put(bell(note(96)*(1+.01*k),1.2,.4),eT+.5+k*.9,.07+.01*k)
S(L('8a')-.9,whoosh(.5,300,900,.12),0); S(L('8a')-.8,creak(1.0,.5),.3)
S(L('8b')-.8,hiss(.6,.2),.3)
S(L('8b')-.7,heartbeat(1.0),0)
sT=s8+11.4
S(sT-.3,heartbeat(1.0),0); S(sT-.05,whoosh(.2,200,1200,.3),-.5); S(sT+.05,impact(1.0,1.2,95,28),0); S(sT+.05,clunk(1.0),-.4); S(sT+.07,glass(.6,.5),0)
# distorted carousel over the black
bT=s8+12.0
carousel(bT+.3,TM['total']-.3,76,.33,.012,-12)
S(bT+.3,whoosh(.8,100,900,.2),0)
for k in range(10): S(bT+.4+k*.28,staticb(.12,.18),(k%2)*2-1)
S(bT+.2,slide(660,110,2.4,.18),0)
# ---------------- voices ----------------
meta=_j.load(open('vo7/meta.json'))
GH=bus()
for name,mm in meta.items():
    x,sr=sf.read(f'vo7/{name}.wav')
    if x.ndim>1: x=x.mean(1)
    if sr!=SR: x=signal.resample_poly(x,SR,sr)
    g=1.0; pan=0.0; dest=VOX
    if name=='1b':      # PA announcer
        x=bp(x,380,3400)*1.7; x=np.tanh(x*1.6)*.8; x=x+fit(staticb(len(x)/SR+.05,.1),len(x))*np.abs(x).max()*.7; gate=(rng.random(len(x)//1800+1)>.12).repeat(1800)[:len(x)]; x=x*gate
        place(VOX,x*.35,Ls[name]+.13,1.0,.2); g=.9; pan=-.1
    elif name=='4a':    # ghost whisper
        x=np.tanh(x*2.0)*.7; x=lp(x,4800,1)+hp(noise(len(x)/SR),4000)[:len(x)]*np.abs(x)*.35; g=1.2; dest=GH
    elif name=='8b':
        g=1.15; dest=GH
    place(dest,x,Ls[name],g,pan)
GHr=reverb(GH,.6,3.2,4000)
VOXr=reverb(VOX,.12,1.2,5000)
venv=lp(np.abs(VOX).max(axis=1)+np.abs(GH).max(axis=1)*.6,6,1); venv=np.clip(venv/(venv.max()+1e-9)*2.2,0,1); venv=lp(venv,8,1)
duck_m=(1-.55*venv)[:,None]; duck_s=(1-.4*venv)[:,None]
MUSr=reverb(MUS,.2,2.4,3500)
out=MUSr*duck_m+SFX*duck_s+VOXr*1.4+GHr*1.1
tail=TM['total']
out*=np.clip((tail-.1-T)/.6,0,1)[:,None]
out=np.tanh(out*1.1); out*=.89/np.abs(out).max()
sf.write('mix7.wav',out[:int(tail*SR)],SR,subtype='PCM_16'); print('ok',tail,np.abs(out).max())
