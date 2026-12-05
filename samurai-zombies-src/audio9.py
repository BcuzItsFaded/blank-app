"""Procedural score + SFX + Kokoro narration mix for 'The Last Launch' (all times are seconds on the animation timeline)."""
import json, sys
import numpy as np, soundfile as sf
from scipy import signal

SR = 44100
DUR = 151.0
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
import json as _j
TM=_j.load(open('vo9/timing.json')); Ls=TM['l']; Ds=TM['d']; SS=TM['s']
SFX, MUS, VOX = bus(), bus(), bus()
L=lambda k: Ls[k]; D=lambda k: Ds[k]; E_=lambda k: Ls[k]+Ds[k]
def S(t,x,g=1.0,p=0.0): place(SFX,x,t,g,p)
def put(x,t,g=1.0,p=0.0): place(MUS,x,t,g,p)
def drone(t0,t1,freqs,g=.2,cut=700,fi=2,fo=2):
    i0,i1=int(t0*SR),int(t1*SR); tt=T[i0:i1]; seg=np.zeros(len(tt))
    for f in freqs:
        for dt in (-.004,0,.004): seg+=signal.sawtooth(2*np.pi*f*(1+dt)*tt)*.4
    seg=lp(seg/len(freqs),cut,2); e=np.interp(tt,[t0,t0+fi,t1-fo,t1],[0,1,1,0]); MUS[i0:i1,0]+=seg*e*g; MUS[i0:i1,1]+=seg*e*g
def taiko(g=1.): d=.7; return (gsine(95,45,d,.4)*env(d,.002,.22)+lp(noise(d),400,2)*env(d,.001,.05)*.6)*g
def rim(g=1.): return (hp(noise(.05),2000)*env(.05,.0005,.01)+sine(900,.05)*env(.05,.0005,.015)*.5)*g
def koto(f,d=1.2,g=1.):
    t=tarr(d); x=np.sin(2*np.pi*f*t)+.5*np.sin(4*np.pi*f*t)+.25*np.sin(6*np.pi*f*t); x*=np.exp(-t/.35)*np.minimum(1,t/.002)
    return lp(x+hp(noise(d),3000)*np.exp(-t/.01)*.3,4000,1)*g
SCALE=[146.8,155.6,196,220,233.1,293.7,311.1,392]
def kseq(t0,t1,step,pat,g):
    t=t0;i=0
    while t<t1:
        n=pat[i%len(pat)]
        if n is not None: put(koto(SCALE[n]),t,g,rng.uniform(-.3,.3))
        t+=step;i+=1
def drums(t0,t1,bpm,g):
    sp=60/bpm;t=t0;i=0
    while t<t1:
        if i%4 in(0,3): put(taiko(1),t,g)
        if i%2==1: put(rim(1),t,g*.5)
        t+=sp/2*2 if False else sp/2; i+=1
def conch(d=2.6,g=1.):
    t=tarr(d); f=110+18*np.minimum(1,t/.4)-8*(t/d); ph=2*np.pi*np.cumsum(f)/SR
    x=signal.sawtooth(ph)*.6+np.sin(ph*2)*.3; x=bp(np.tanh(x*2),150,2200)*np.interp(t,[0,.25,d-.6,d],[0,1,.9,0])*(1+.05*np.sin(2*np.pi*5*t)); return x*g
def ting(g=1.): return (bell(2600,.6)+bell(3700,.6)*.5)*g
def crash(g=1.): d=1.0; return (hp(noise(d),600)*env(d,.002,.25)+thud(1,1.0)*.8)*g
def splash(g=1.): d=.9; return bp(noise(d),400,6000)*env(d,.005,.25)*g
def rainn(t0,t1,g):
    d=t1-t0; x=bp(noise(d),800,9000)*np.interp(tarr(d),[0,1,d-1,d],[0,1,1,0]); place(SFX,x,t0,g,-.2); place(SFX,np.roll(x,9000),t0,g,.2)
def tick(g=1.): return (hp(noise(.03),3000)*env(.03,.0005,.008)+sine(1500,.03)*env(.03,.0005,.01)*.3)*g
def steps(t0,n,dt,g=.5,heavy=True):
    for i in range(n): S(t0+i*dt,footstep(1)+(np.pad(clunk(.4),(0,0)) [:len(footstep(1))] if heavy else 0),g,rng.uniform(-.3,.3))
# music
drone(0,150,[36.7,55],.11,400,3,4)
drums(SS[0]+.2,SS[1]-.5,96,.32); kseq(SS[0]+.2,SS[1]-.5,.625,[0,None,2,3,None,4,3,None,2,None,0,None],.16)
drums(SS[1],SS[2]-.6,112,.36); kseq(SS[1],SS[2]-.6,.536,[5,4,3,None,2,3,None,0,None,2,None,None],.14)
kseq(SS[2],SS[3]-.6,.75,[0,None,None,1,None,None,3,None,None,2,None,None],.15)
drums(SS[3],SS[4]-.6,100,.3); kseq(SS[3],SS[4]-.6,.6,[3,4,5,None,4,3,2,None],.13)
kseq(SS[4],SS[5]-.6,.8,[2,None,1,None,0,None,None,None],.14)
drums(SS[5],L('6d')-.5,90,.28); drone(L('6d'),150,[49,51.9,73.4],.18,700,1.5,2)
# sfx
for i in range(10): S(L('1c')+i*.32,mixn(footstep(1),clunk(.3)),.55,.2)
kT=E_('1c')-2.6; S(kT+.35,ting(1),.6)
for i in range(22): S(L('2b')+i*.2,footstep(1),.5,.3)
for i in range(30): S(L('2b')+i*.25,clunk(.35),.25,-.2)
swT=L('2c')+2.3; S(swT+.18,clang(1.,1.8),.7); S(swT,whoosh(.25,800,3000),.4)
bT=L('3b')+1.5; S(bT,crash(1),.9); S(bT,impact(1,.8,90,40),.6)
S(L('3c')+.3,rattle(1.6,.4),.5); S(L('3c')+.3,lp(noise(1.6),200)*.5,.5)
for i,(dt,x) in enumerate([(0,clunk(1)),(1.4,rattle(.5)),(2.8,lp(noise(.3),900)*env(.3,.01,.1))]): S(L('3e')+.3+dt,x,.7,.4)
S(L('4a')+.8,whoosh(.3,600,2000),.4)
S(L('4b')+.8,ting(1),.7); S(L('4b')+.6,whoosh(.25,900,3000),.4)
for i in range(5): S(L('4b')+2.4+i*.7,tick(1),.9)
for k in ['4d','4e','4f']: S(L(k),whoosh(.35,500,2500),.4)
rainn(SS[4]-.3,SS[5]+.8,.06)
slT=E_('5b')-2; S(slT,whoosh(.4,300,1500),.4); S(slT+.4,splash(1),.9); S(slT+.4,thud(1,.5),.7)
S(L('5d')+.2,impact(1,.6,120,50),.4)
for t in [L('6b')]: S(t,lp(noise(5),1500)*np.interp(tarr(5),[0,.5,4,5],[0,1,1,0]),.15)
for i in range(4): S(L('6d')+.3+i*.0,conch(2.8),.6 if i==0 else 0)
S(L('6e')-.2,hp(noise(.4),1500)*np.linspace(0,1,int(.4*SR)),.4)
for i in range(12): S(L('6f')+i*.15,mixn(footstep(1),clunk(.35)),.5,(-1)**i*.6)
S(E_('6f')+.8,impact(1,1.6,70,25),.7)
# vox
for k in Ls:
    x,sr=sf.read(f'vo9/{k}.wav'); x=signal.resample(x,int(len(x)*SR/sr)); place(VOX,x,Ls[k],1.0,0)
MUSr=reverb(MUS,.28,2.4,3500); SFXr=reverb(SFX,.15,1.4,5000); VOXr=reverb(VOX,.08,1.0,5000)
venv=lp(np.abs(VOX).max(axis=1),6,1); venv=np.clip(venv/(venv.max()+1e-9)*2.2,0,1); venv=lp(venv,8,1)
out=MUSr*(1-.55*venv)[:,None]+SFXr*(1-.3*venv)[:,None]+VOXr*1.5
out=np.tanh(out*1.1); out*=.89/np.abs(out).max()
sf.write('mix9.wav',out[:int(150.2*SR)],SR,subtype='PCM_16'); print('ok')
