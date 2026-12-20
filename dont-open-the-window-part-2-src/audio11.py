"""(Part 2) Procedural score + SFX + Kokoro narration mix for 'The Last Launch' (all times are seconds on the animation timeline)."""
import json, sys
import numpy as np, soundfile as sf
from scipy import signal

SR = 44100
DUR = 123.0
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
TM=_j.load(open('vo11/timing.json')); Ls=TM['l']; Ds=TM['d']
SFX, MUS, VOX = bus(), bus(), bus()
E_=lambda k: Ls[k]+Ds[k]
def S(t,x,g=1.0,p=0.0): place(SFX,x,t,g,p)
def drone(t0,t1,freqs,g=.2,cut=700,fi=2,fo=2):
    i0,i1=int(t0*SR),int(t1*SR); tt=T[i0:i1]; seg=np.zeros(len(tt))
    for f in freqs:
        for dt in (-.004,0,.004): seg+=signal.sawtooth(2*np.pi*f*(1+dt)*tt)*.4
    seg=lp(seg/len(freqs),cut,2); e=np.interp(tt,[t0,t0+fi,t1-fo,t1],[0,1,1,0]); MUS[i0:i1,0]+=seg*e*g; MUS[i0:i1,1]+=seg*e*g
def hum(t0,t1,g):
    d=t1-t0; t=tarr(d); x=(np.sin(2*np.pi*60*t)+.5*np.sin(2*np.pi*120*t)+.2*signal.sawtooth(2*np.pi*180*t))*(1+.3*np.sin(2*np.pi*.7*t))
    x=x*np.interp(t,[0,1.5,d-1.5,d],[0,1,1,0]); S(t0,x,g)
def creak(d=1.2,g=1.):
    t=tarr(d); f=180+120*np.sin(2*np.pi*.8*t)+60*rng.standard_normal(len(t)).cumsum()/SR
    x=signal.sawtooth(2*np.pi*np.cumsum(f)/SR)*(rng.random(len(t))>.3); return bp(x,300,2500)*np.interp(t,[0,.1,d-.2,d],[0,1,1,0])*g
def knock(g=1.): return (lp(noise(.12),900,2)*env(.12,.001,.03)+sine(140,.12)*env(.12,.001,.04))*g
def scrape(d,g=1.):
    t=tarr(d); x=bp(noise(d),1800,6000); jit=(np.sin(2*np.pi*9*t)>-.2)*(.6+.4*np.sin(2*np.pi*.5*t)); return x*jit*np.interp(t,[0,.3,d-.4,d],[0,1,1,0])*g
def inhale(d=.6,g=1.): t=tarr(d); return bp(noise(d),900,4500)*(t/d)**1.5*g
def swell(t0,d,freqs,g):
    x=np.zeros(int(d*SR)); t=tarr(d)
    for f in freqs: x+=signal.sawtooth(2*np.pi*f*t)
    x=lp(x/len(freqs),1500,2)*(t/d)**2; put_=place(MUS,x,t0,g)
def hiss(d,g=1.0): return hp(noise(d),3000)*env(d,.01,d*.4)*g
def steps(t0,n,dt,g=.5):
    for i in range(n): S(t0+i*dt,footstep(1),g,rng.uniform(-.3,.3))

def giggle(n=6,g=1.0):
    out=np.zeros(int(SR*(n*.19+.4)))
    for i in range(n):
        d=.14; f=rng.uniform(520,760)*(1+.08*(i%2)); t=tarr(d)
        x=signal.sawtooth(2*np.pi*np.cumsum(f*(1+.06*np.sin(2*np.pi*9*t)))/SR)
        x=bp(x,500,3200)*env(d,.01,.07)
        j=int(i*.19*SR); out[j:j+len(x)]+=x
    return np.tanh(out*2.2)*.5*g
def scream(d=1.5,g=1.0):
    t=tarr(d); f=900+1400*(t/d)**.8+120*np.sin(2*np.pi*11*t)
    x=signal.sawtooth(2*np.pi*np.cumsum(f)/SR)+.7*signal.sawtooth(2*np.pi*np.cumsum(f*1.51)/SR)+.5*noise(d)
    x=np.tanh(bp(x,600,6000)*3.0)*np.interp(t,[0,.08,d*.7,d],[0,1,.8,0])
    return x*.5*g
def rumble(d,g=1.0):
    t=tarr(d); x=lp(noise(d),90,2)*(1+.6*np.sin(2*np.pi*7*t))+sine(34,d)*.8+sine(46,d)*.4
    return x*np.interp(t,[0,1.2,d-1.5,d],[0,1,1,0])*g
def mnote(f,d=1.4,g=1.0):
    t=tarr(d); x=np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*f*3*t)*np.exp(-t*6)+.2*np.sin(2*np.pi*f*5*t)*np.exp(-t*9)
    return x*np.exp(-t*3.2)*g
def drag(d,g=1.0): return lp(noise(d),1800,1)*env(d,.02,d*.5)*g
# --- 1 the grab
hum(0,19,.07); drone(0,19.5,[55,82.4],.13,500,.5,2)
for i in range(9): S(.4+i*.35,knock(1),.5,.2)
steps(1.9,6,.18,.5); steps(4.3,7,.2,.55)
for i in range(9): S(3.3+i*.33,thud(1,.3),.35,-.2)
S(5.95,whoosh(.4,500,3000,1,.8),.5); S(6.28,impact(1,.9,120,40),1.1); S(6.3,glass(.7,.7),.45); S(6.9,click(1),.8,.6)
S(7.05,scream(1.6,1.0),.55,.5); S(7.1,scream(1.2,.7),.25,-.4)
steps(8.0,7,.2,.5)
for k in range(int((19-9.5)/.9)): S(9.5+k*.9,heartbeat(1),.5); S(9.5+k*.9+.22,heartbeat(.8,True),.38)
for i in range(3): S(13.3+i*.9,impact(1,.7,90,35),.7)
swell(13.0,3.2,[110,116.5,164.8],.12)
# --- 2 the rules
drone(20.5,44.5,[41.2,55,82.4],.1,400,2,2)
S(20.4,whoosh(.8,200,900,1,.5),.5); S(21.2,thud(1,.4),.7)
swell(37.8,2.6,[110,116.5,233],.14)
S(36.2,impact(1,1.4,80,30),.7); S(36.2,bell(1046,2.2),.12)
S(39.7,whoosh(1.0,300,2400,1,.6),.35); S(40.5,pluck(660,.8,2500),.12)
for k in range(int((45-22)/1.1)): S(22+k*1.1,heartbeat(1),.22)
# --- 3 the other julian
drone(45,69.5,[49,73.4,77.8],.12,600,2,2)
for i in range(3): S(46.0+i*.7,knock(1),.75,.6)
for i in range(4): S(48.5+i*.15,knock(1),.5,.6)
for i in range(5): S(52.6+i*.14,knock(1),.55,.6)
swell(54.5,5,[220,233.1,329.6],.1)
for k in range(int((69-55)/.7)): S(55+k*.7,heartbeat(1),.5+k*.01); S(55+k*.7+.18,heartbeat(.8,True),.38)
S(61.68,impact(1,.7,160,70),.95); S(61.7,bp(noise(.5),2600,6000)*env(.5,.01,.2),.3)
S(62.4,bp(noise(1.6),3000,5200)*env(1.6,.2,.9),.12,.3)
for i in range(3): S(63+i*.9,hiss(.7),.1)
S(64.2,bell(2093,2),.1)
# --- 4 the stone
S(70.7,rumble(8.8,1.0),.9); S(72.05,impact(1,1.8,70,22),1.2); S(72.1,glass(1.2,.8,90),.4)
drone(70,79.5,[41.2,43.7,61.7],.15,500,.5,1)
S(73.3,whoosh(.4,300,2500),.5)
steps(73.4,5,.2,.6); steps(74.4,13,.22,.5,)
steps(74.0,13,.21,.45)
# --- 5 window of smiles
drone(80,94.5,[46.2,69.3,73.4],.15,800,1,1)
for i in range(34): S(81.8+i*.09,click(1),.16+i*.004,rng.uniform(-.8,.8))
swell(81.5,6.5,[311,329.6,349.2],.1)
S(82.0,bp(noise(6),700,3000)*np.interp(tarr(6),[0,3,6],[0,1,.2])*.5,.2,.4)
S(87.4,scrape(2.3,1.0),.55,.5); S(89.7,thud(1,.6),.8)
steps(91.5,10,.22,.5)
for k in range(int((95-83)/.8)): S(83+k*.8,heartbeat(1),.35)
# --- 6 the escape
drone(95,109.5,[43.7,65.4,87.3],.14,700,.5,.5)
S(95.2,click(1),.9)
for i in range(int(8.0/.28)): S(95.2+i*.28,drag(.22,1.0),.22,rng.uniform(-.3,.3)); S(95.2+i*.28+.14,drag(.2,.8),.16,rng.uniform(-.3,.3))
for i,t in enumerate([96.4,98.0,99.6,101.2]): S(t,knock(1),.65,rng.uniform(-.7,.7)); S(t+.08,knock(1),.4,rng.uniform(-.7,.7))
S(96.8,hiss(1.3),.14,.4); S(99.4,giggle(5,1.0),.25,-.6); S(101.4,giggle(4,1.0),.18,.6)
S(98.2,bell(3136,1.2),.22)
S(100.4,whoosh(1.0,200,3000,1,.8),.4); hum(100.4,109.4,.12); swell(100.4,3.0,[392,523.3,659.3,784],.12)
for k in range(int((110-106.4)/.5)): S(106.4+k*.5,heartbeat(1),.6); S(106.4+k*.5+.14,heartbeat(.8,True),.45)
S(106.6,impact(1,.7,110,45),.6)
# --- 7 already home
notes=[(110.4,392),(110.9,466.2),(111.4,523.3),(112.1,466.2),(112.6,392),(113.1,349.2),(113.8,392),(114.5,311.1),(115.0,233.1)]
for t,f in notes: S(t,mnote(f,1.8,1.0),.18,.3)
drone(113.5,118,[46.2,55,69.3],.14,600,1.5,.5)
steps(111.0,6,.23,.35); steps(111.8,6,.2,.35)
swell(114.8,2.7,[110,116.5,185],.18)
S(117.4,whoosh(.35,2500,200,1,.9),.6); S(117.62,impact(1,1.4,150,40),1.1); S(117.62,zap(.12,1.0),.5)
for t in [118.0,118.2,118.35,118.6]: S(t,click(1),.7,-.4); S(t,buzz(.07,120,.6),.3,-.4)
S(119.15,giggle(7,1.0),.5,.2)
S(120.2,impact(1,2.4,70,22),.9); drone(120.2,123,[36.7,38.9],.2,300,.2,2.2)
# --- voices
meta={'1a':'j','1b':'k','1c':'m','1d':'k','1e':'m','2a':'k','2b':'m','2c':'k','2d':'m','2e':'k','2f':'m','3a':'o','3b':'o','3c':'k','3d':'o','4a':'m','4b':'j','4c':'k','4d':'m','6a':'j','6b':'k','6c':'m','7a':'w','7b':'x'}
for name,who in meta.items():
    x,sr=sf.read(f'vo11/{name}.wav')
    x=signal.resample(x,int(len(x)*SR/sr))
    g=1.0; pan=0
    if who=='m': x=lp(x,3200,1); g=.95; pan=.3
    if who=='w': x=lp(x,5000,1); g=.85; pan=-.3
    if who=='o': x=lp(x,2600,1); g=.8; pan=.55
    if name in('3c','4b'): g=.9
    place(VOX,x,Ls[name],g,pan)
    if who=='x':
        y=signal.resample(x,int(len(x)*1.1)); place(VOX,y,Ls[name]+.02,.55,0); 
        y2=signal.resample(x,int(len(x)*1.28)); place(VOX,y2,Ls[name]+.04,.35,0)
    if who=='o':
        y=signal.resample(x,int(len(x)*1.06)); place(VOX,lp(y,2000,1),Ls[name]+.03,.3,.55)
MUSr=reverb(MUS,.3,2.5,3000); SFXr=reverb(SFX,.2,1.8,4000); VOXr=reverb(VOX,.16,1.3,5000)
venv=lp(np.abs(VOX).max(axis=1),6,1); venv=np.clip(venv/(venv.max()+1e-9)*2.2,0,1); venv=lp(venv,8,1)
out=MUSr*(1-.5*venv)[:,None]+SFXr*(1-.3*venv)[:,None]+VOXr*1.5
out=np.tanh(out*1.1); out*=.89/np.abs(out).max()
sf.write('mix11.wav',out[:int(123.2*SR)],SR,subtype='PCM_16'); print('ok')
