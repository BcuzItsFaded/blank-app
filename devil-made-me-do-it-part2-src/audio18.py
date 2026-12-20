"""(Part 2) Procedural score + SFX + Kokoro narration mix for 'The Last Launch' (all times are seconds on the animation timeline)."""
import json, sys
import numpy as np, soundfile as sf
from scipy import signal

SR = 44100
DUR = 135.5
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
TM=_j.load(open('vo18/timing.json')); Ls=TM['l']; Ds=TM['d']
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
def drum(g=1.0): return (sine(70,.5)*env(.5,.002,.18)*1.0+lp(noise(.5),400,2)*env(.5,.001,.1)*.5)*g
def moan(d=1.4,g=1.0):
    t=tarr(d); f=95+25*np.sin(2*np.pi*.9*t)+rng.standard_normal(len(t)).cumsum()/SR*40
    x=signal.sawtooth(2*np.pi*np.cumsum(f)/SR); return bp(x,180,1400)*np.interp(t,[0,.2,d-.3,d],[0,1,1,0])*g
def roar(d=1.8,g=1.0):
    t=tarr(d); f=55+20*np.sin(2*np.pi*3*t); x=signal.sawtooth(2*np.pi*np.cumsum(f)/SR)+noise(d)*.5
    return lp(x,900,2)*np.interp(t,[0,.1,d-.4,d],[0,1,1,0])*g
def choir(t0,t1,freqs,g=.15):
    i0,i1=int(t0*SR),int(t1*SR); tt=T[i0:i1]; seg=np.zeros(len(tt))
    for f in freqs:
        seg+=np.sin(2*np.pi*f*tt+.4*np.sin(2*np.pi*5*tt))+.4*np.sin(2*np.pi*2*f*tt)
    seg=lp(seg/len(freqs),1800,2); e=np.interp(tt,[t0,t0+2.5,t1-2,t1],[0,1,1,0]); MUS[i0:i1,0]+=seg*e*g; MUS[i0:i1,1]+=seg*e*g
def wind(t0,t1,g=.1):
    d=t1-t0; t=tarr(d); x=bp(noise(d),200,900)*(.6+.4*np.sin(2*np.pi*.17*t)); S(t0,x*np.interp(t,[0,2,d-2,d],[0,1,1,0]),g)
def drums(t0,t1,dt,g=.5):
    k=0
    while t0+k*dt<t1: S(t0+k*dt,drum(1),g*(1 if k%4 else 1.3),-.2); k+=1
L=Ls; TOT=TM['total']; Sc=TM['s']
def room(t0,t1,g=.05): 
    d=t1-t0; t=tarr(d); S(t0,(lp(noise(d),400,2)*.5+sine(60,d)*.3+sine(120,d)*.1)*np.interp(t,[0,2,d-2,d],[0,1,1,0]),g)
def chord(t,fs,g=.12,d=3.0):
    for i,f in enumerate(fs): S(t+i*.12,mnote(f,d,1.0),g,rng.uniform(-.3,.3))
def sstep(t,g=.5): S(t,footstep(1),g)

def beep(f=1760,d=.09,g=1.0): return sine(f,d)*env(d,.002,.05)*g
def flick(t0,n,g=.3):
    for i in range(n): S(t0+i*.13+rng.uniform(0,.05),click(1),g)
def lockc(t,g=.5): S(t,clunk(1),g,rng.uniform(-.5,.5)); S(t+.08,click(1),g*.7,rng.uniform(-.5,.5))
def whiteout(t,g=.6):
    S(t-1.4,swell_(1.4),g); S(t,impact(1,1.6,90,30),g*.6)
def swell_(d):
    t=tarr(d); return (bp(noise(d),300,5000)*(t/d)**2*.8+sine(220*(1+t/d*3),d)*(t/d)**2*.3)

def chomp(t,g=.7): S(t,thud(1),g); S(t+.02,clunk(1),g*.8); S(t+.04,hp(noise(.25),700)*env(.25,.002,.09),g*.5)
def powerdown(t,d=1.6,g=.6): S(t,gsaw(900,40,d,1.5)*env(d,.01,d*.6)*.4,g); S(t+.05,hiss(d,.6),g*.4)
def squelch(t,g=.4): S(t,bp(noise(.3),200,900)*env(.3,.01,.1),g)
def shriek(t,d=2.4,g=.5):
    for k in range(7): S(t+rng.uniform(0,.3),scream(d,1.0),g*.5,rng.uniform(-.8,.8))
    S(t,swell_(d),g*.4)
def ting(t,g=.4): S(t,bell(2093,.6),g); S(t+.15,bell(1760,.5),g*.6)

def scratch(t,d=1.6,g=.4):
    k=0
    while k*.11<d: S(t+k*.11+rng.uniform(0,.04),bp(noise(.09),1800,6000)*env(.09,.005,.05),g,rng.uniform(-.4,.4)); k+=1
def sting(t,g=1.0):
    S(t,impact(1,1.6,120,30),g); S(t,glass(.6,1.0),g*.3); S(t,scream(1.2,1.0),g*.6)
    for f in (233.1,246.9,329.6,349.2): S(t,gsaw(f,f*.98,1.4)*env(1.4,.002,.6)*.2,g*.6,rng.uniform(-.5,.5))
    S(t,hp(noise(.5),1500)*env(.5,.001,.2),g*.5)
def cracks(t,n=6,g=.5):
    for i in range(n): S(t+i*.09+rng.uniform(0,.04),click(1),g); S(t+i*.09,bp(noise(.05),300,2000)*env(.05,.001,.02),g*.8)
def tick(t0,t1,g=.06):
    k=0
    while t0+k<t1: S(t0+k,click(1),g); k+=1
def breath(t,g=.6): S(t,inhale(.7,1.0),g,.6); S(t+.75,lp(noise(.9),1200)*env(.9,.05,.5),g*.7,.6)

def shatter(t,g=.6):
    S(t,glass(.9,1.0),g); S(t,impact(1,.8,200,60),g*.5); S(t+.05,hp(noise(.4),2500)*env(.4,.001,.15),g*.5)
def laughfx(t,g=.3):
    for i in range(5): S(t+i*.25,bp(noise(.18),300,1500)*env(.18,.01,.08),g,rng.uniform(-.3,.3))
def drip(t,n,dt=.45,g=.2):
    for i in range(n): S(t+i*dt+rng.uniform(0,.1),sine(1300+rng.uniform(-200,200),.08)*env(.08,.001,.03),g,rng.uniform(-.4,.4))
def siren(t0,t1,g=.06):
    i0,i1=int(t0*SR),int(t1*SR); tt=T[i0:i1]; f=700+250*np.sin(2*np.pi*.5*tt); ph=np.cumsum(f)/SR; x=np.sin(2*np.pi*ph)
    x=lp(x,2000,1)*np.interp(tt,[t0,t0+1,t1-1,t1],[0,1,1,0])*g; SFX[i0:i1,0]+=x; SFX[i0:i1,1]+=x
room(0,TOT,.04); drone(0,TOT,[36.7,38.9],.07,220,3,3)
# S1 possession
S(L['ti'],impact(1,1.6,70,30),.4)
for i in range(5): shatter(L['n1']+1.2+i*.18,.35)
scratch(L['n2']+.3,2.4,.35); S(L['n3']+.4,squelch_:=bp(noise(1.6),150,700)*env(1.6,.2,.8),.25)
swell(L['d1']-.2,6,[49,52,73.4],.15); S(L['n4']+1.2,whoosh(.8,800,120,1.0),.5); sting(L['j1'],1.1)
# S2 mirror
S(L['n5']+.4,steps(0,0,0) if False else footstep(1),.4); S(L['n5']+.8,footstep(1),.4); S(L['n5']+1.4,thud(1),.4); S(L['n5']+1.6,clunk(1),.5)
drip(Sc[1]+1,int((Sc[2]-Sc[1]-2)/.45),.45,.12)
S(L['n7']+.1,swell_(1.0),.15); scratch(L['n8']+.4,2.4,.4); S(L['n8']+.5,bp(noise(2.2),200,900)*env(2.2,.1,1.2),.25)
S(L['n9']+.2,lp(noise(2.6),900,2)*env(2.6,.3,1.6),.2); swell(L['r1'],4,[46.2,49,69.3],.14)
S(L['n10']+2.2,impact(1,1.0,150,40),.6); S(L['n10']+2.2,glass(1.0,1.0),.5); S(L['gr'],lp(noise(1.6),600,2)*env(1.6,.05,.6),.4)
# S3 missing hours
S(Sc[2],inhale(.8,1.0),.6); drone(Sc[2],Sc[3],[41.2,43.7],.08,300,1,1)
S(L['n14']+.1,scream(1.0,1.0),.25)
heartbeat_t=L['n13']
for i in range(10): S(heartbeat_t+i*.8,heartbeat(1),.35)
sting(L['j2'],1.1)
# S4 interrogation
siren(Sc[3],Sc[3]+5,.05); hum(Sc[3]+2,Sc[4],.05)
S(L['n18']+1.0,beep(1200,.1),.15); S(Sc[3]+2.4,hiss(Sc[4]-Sc[3]-2.4,1.0),.02)
swell(L['n20'],5,[55,58.3,82.4],.15); S(L['n20']+1.0,whoosh(1.2,300,90,1.0),.3)
S(L['q1']-.3,thud(1),.3); swell(L['d2'],4,[49,52],.14)
# S5 final invitation
tick(Sc[4],L['bo'],.05); scratch(L['n24']+.3,3.0,.3)
cracks(L['n25']+2.0,8,.55); S(L['n26']+.2,swell_(1.2),.25)
for i in range(6): S(L['n27']+.3+i*.45,thud(1),.25); S(L['n27']+.5+i*.45,knock(1),.1)
swell(L['d3'],4,[46.2,49,69.3],.16)
S(L['bo'],powerdown_ if False else gsaw(900,40,.8,1.5)*env(.8,.01,.5)*.4,.5)
for k in range(5): S(L['bo']+.1+rng.uniform(0,.8),scream(1.4,1.0),.3,rng.uniform(-.7,.7))
cracks(L['bo']+.6,10,.6); S(L['bo']+.9,impact(1,1.2,110,30),.5)
S(L['em'],rumble(2.8,1.0),.35); swell(L['em'],4,[41.2,43.7,61.7],.16)
sting(L['j3'],1.3); S(L['j3']+.3,scream(1.8,1.0),.7)
import os
def demon(x):
    t=np.arange(len(x))/SR; rm=x*np.sin(2*np.pi*38*t)
    e=lp(np.abs(x),20,1); gr=lp(rng.standard_normal(len(x)),400,2)*e*2.0
    y=np.tanh((x*.6+rm*.9+gr)*2.2)*.5; return lp(y,4500,2)
for name in L:
    if not os.path.exists(f'vo18/{name}.wav'): continue
    x,sr=sf.read(f'vo18/{name}.wav')
    if x.ndim>1: x=x[:,0]
    x=signal.resample(x,int(len(x)*SR/sr))
    pan=0
    if name in ('d1','d3','d4'): x=demon(x)*1.3
    if name in ('r1','d2','la'): x=demon(x)*.8+x*.6
    if name=='c1': x=demon(x)*.6+x*.7
    if name=='q1': x=bp(x,250,4500)*1.1
    place(VOX,x,L[name],1.0,pan)
MUSr=reverb(MUS,.35,3.0,2600); SFXr=reverb(SFX,.2,1.6,4000); VOXr=reverb(VOX,.12,1.3,5000)
venv=lp(np.abs(VOX).max(axis=1),6,1); venv=np.clip(venv/(venv.max()+1e-9)*2.2,0,1); venv=lp(venv,8,1)
out=MUSr*(1-.5*venv)[:,None]+SFXr*(1-.25*venv)[:,None]+VOXr*1.6
out=np.tanh(out*1.1); out*=.89/np.abs(out).max()
sf.write('mix18.wav',out[:int(TOT*SR)],SR,subtype='PCM_16'); print('ok',TOT)
