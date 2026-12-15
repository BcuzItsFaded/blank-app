"""(Part 2) Procedural score + SFX + Kokoro narration mix for 'The Last Launch' (all times are seconds on the animation timeline)."""
import json, sys
import numpy as np, soundfile as sf
from scipy import signal

SR = 44100
DUR = 128.0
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
TM=_j.load(open('vo26/timing.json')); Ls=TM['l']; Ds=TM['d']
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
L=Ls
def clicks(n=10,g=1.0):
    out=np.zeros(int(SR*(n*.07+.2)))
    for i in range(n):
        x=bp(noise(.02),1500,5000)*env(.02,.0005,.006); j=int(i*rng.uniform(.05,.09)*SR); out[j:j+len(x)]+=x
    return out*g
def church_bell(g=1.0):
    d=4.0; t=tarr(d); x=np.zeros(len(t))
    for f,a,dec in [(220,1,2.6),(440,.6,1.6),(523,.35,1.2),(660,.3,.9),(110,.5,3.2),(880,.2,.6)]: x+=a*np.sin(2*np.pi*f*t)*np.exp(-t/dec)
    return x*np.minimum(1,t/.003)*.4*g
def ripple(d,g=1.0):
    t=tarr(d); x=bp(noise(d),200,1400)*(1+.8*np.sin(2*np.pi*3*t))+.5*np.sin(2*np.pi*np.cumsum(300+120*np.sin(2*np.pi*1.5*t))/SR)
    return x*np.interp(t,[0,.4,d-.5,d],[0,1,1,0])*g
def bang_glass(g=1.0): return mixn(lp(noise(.18),1500,2)*env(.18,.001,.05),bp(noise(.3),2000,6000)*env(.3,.001,.08)*.4,sine(110,.2)*env(.2,.001,.06))*g
def kill(t0,t1):
    i0,i1=int(t0*SR),int(t1*SR)
    for B in (MUS,SFX): B[i0:i1]*=0
def ring(g=1.0):
    d=1.0; t=tarr(d); x=(np.sin(2*np.pi*480*t)+np.sin(2*np.pi*620*t))*(np.sin(2*np.pi*20*t)>0)*np.interp(t,[0,.02,.85,1],[0,1,1,0]); return x*.4*g
def thunder(d=3.5,g=1.0):
    t=tarr(d); x=lp(noise(d),180,2)*np.exp(-t/1.2)*(1+.5*np.sin(2*np.pi*3*t))+hp(noise(d),800)*np.exp(-t/.15)*.4; return x*g
def rain(t0,t1,g):
    d=t1-t0; x=bp(noise(d),1500,8000); S(t0,x*np.interp(tarr(d),[0,1,d-1,d],[0,1,1,0]),g)
def violin(t0,d,f,g):
    t=tarr(d); fm=f*(1+.012*np.sin(2*np.pi*5.5*t))*(1+.06*t/d); x=signal.sawtooth(2*np.pi*np.cumsum(fm)/SR)
    x=bp(x,300,4000)*np.interp(t,[0,.4,d-.6,d],[0,1,1,0]); place(MUS,x,t0,g,0)
def drill(d,g=1.0):
    t=tarr(d); f=1800+400*np.sin(2*np.pi*3*t); x=signal.square(2*np.pi*np.cumsum(f)/SR)*.4+signal.sawtooth(2*np.pi*np.cumsum(f*.5)/SR)*.3+hp(noise(d),3000)*.2
    return lp(np.tanh(x*2),6000,1)*np.interp(t,[0,.05,d-.1,d],[0,1,1,0])*g
def beep(g=1.0): return sine(1000,.12)*env(.12,.003,.08)*g
def staticN(d,g=1.0): return hp(noise(d),500)*g
SC_=TM['s']; L=lambda k: Ls[k]
def groan(d=1.6,g=1.): t=tarr(d); f=90+25*np.sin(2*np.pi*1.3*t); x=signal.sawtooth(2*np.pi*np.cumsum(f)/SR); return bp(x,120,900)*np.interp(t,[0,.3,d-.5,d],[0,1,1,0])*g
def caw(g=1.):
    d=.38; t=tarr(d); f=720-320*t/d+40*np.sin(2*np.pi*18*t); x=signal.sawtooth(2*np.pi*np.cumsum(f)/SR); return bp(x,450,2800)*env(d,.01,.3)*g
def squelch(g=1.): return mixn(lp(noise(.3),1100,2)*env(.3,.004,.2),sine(70,.3)*env(.3,.002,.12)*.8,hp(noise(.12),2500)*env(.12,.001,.05)*.3)*g
def drip(g=1.): return mixn(sine(1400,.08)*env(.08,.001,.04),sine(900,.1)*env(.1,.002,.06)*.5)*g
def chain(g=1.): return mixn(hp(noise(.35),3000)*env(.35,.001,.12)*.6,bp(noise(.3),1500,4000)*env(.3,.002,.1))*g
def scratchq(g=1.): return bp(noise(.1),2500,7000)*env(.1,.003,.06)*g
def bone(g=1.): return (hp(noise(.08),1500)*env(.08,.0005,.03)+sine(300,.08)*env(.08,.001,.04)*.5)*g
# music
drone(0,SC_[1]+1,[49,58.3],.18,600,2,2); drone(SC_[1]-1,SC_[2]+1,[55,65.4,82.4],.2,800); drone(SC_[2]-1,SC_[3]+1,[46.2,55],.2,700)
drone(SC_[3]-1,SC_[4]+1,[52,61.7,77.8],.2,800); drone(SC_[4]-1,L('5d')-.5,[41.2,49,58.3],.24,900,2,.5); drone(L('5d')-.3,TM['total'],[65.4,98,130.8],.12,1200,2,3)
for k in range(int((SC_[2]-SC_[1])/.55)): S(SC_[1]+k*.55,snare(1),.045 if k%2 else .03)
for k in range(int((SC_[3]-SC_[2])/.6)): S(SC_[2]+k*.6,kick(1),.1)
# 1 cellar
for i in range(10): S(1+i*1.7,drip(1),.12,.3)
for t in (3.0,6.5,10.0): S(t,chain(1),.12,rng.uniform(-.7,.7))
S(L('1b'),squelch(1),.5); swell(L('1b')+.3,3.6,[55,58.3,82.4],.28); S(L('1b')+2.5,groan(2,1),.15)
S(L('1c')+.2,scrape(3.2,1),.2); S(L('1d')+.3,scrape(5.5,1),.16); swell(L('1d')+1,4,[49,55,73.4],.3)
for t in (L('1d')+.5,): S(t,zap(.25,1),.25); S(t+.12,rumble(3.2,1),.4)
# 2 palace
tD=lambda i: L('2b')+.5+i*.9
for i in range(4):
    t=tD(i); S(t-.12,whoosh(.2,4000,900,1),.5); S(t-.05,clang(1,.8),.35); S(t+.02,squelch(1),.6); S(t+.8,thud(1),.4); S(t+.6,squelch(1),.5,rng.uniform(-.4,.4))
    for k in range(5): S(t+.15+k*.18,squelch(1),.12,rng.uniform(-.5,.5))
for i in range(4): S(S_:=SC_[1]+1+i*2.2,groan(1.8,1),.2,rng.uniform(-.6,.6))
for i in range(7):
    t=L('2d')+.3+i*.5; S(t,squelch(1),.55,rng.uniform(-.5,.5)); S(t,thud(1),.4)
    S(t+.05,hp(noise(.5),1500)*env(.5,.01,.3)*(np.sin(2*np.pi*(700+rng.uniform(0,400))*tarr(.5))*.3+.2),.18)
S(L('2d')+.2,rumble(3.5,1),.35)
for t in (L('2b')-.3,L('2c')+.5): S(t,zap(.25,1),.25); S(t+.12,rumble(3.0,1),.4)
for i in range(5): S(L('2d')+4.4+i*1.2,groan(2.0,1),.2,rng.uniform(-.7,.7))
# 3 rule + catacombs
sT=E_('3a')-1.5
S(sT,scratchq(1),.5); S(sT+.35,zap(.3,1),.6); S(sT+.35,impact(1,1.2,150,40),.7); S(sT+1.0,thud(1.2),.6); S(sT+1.1,squelch(1),.3)
for i in range(34): S(L('3c')-.3+i*.22,footstep(1),.32,rng.uniform(-.5,.5))
for t in (L('3c')+3.6,L('3c')+5.2): S(t,bone(1),.6)
for i in range(12): S(L('3c')+i*.7,bone(1),.15,rng.uniform(-.8,.8))
for i in range(6): S(L('3c')+i*1.4,groan(1.6,1),.22,rng.uniform(-.7,.7))
for i in range(12): S(L('3d')+i*.28,footstep(1),.38+i*.02,rng.uniform(-.6,.6))
S(L('3d'),rumble(5,1),.35); S(L('3d')+3,impact(1.4,1.8,100,30),.5); S(L('3d')+.3,zap(.25,1),.25)
# 4 ledger room
for i in range(22): S(L('4a')+.4+i*.3,scratchq(1),.28,rng.uniform(-.3,.3)); 
for t in [L('4a')+2.4+x for x in (0,1.0,1.6,3.0,3.6)]: S(t,impact(1,1.0,160,50),.7); S(t,glass(.6,1),.3)
S(L('4a')+2.4,rumble(5,1),.3)
for i in range(14): S(L('4b')+i*.75,heartbeat(1,True),.38)
S(L('4b'),scrape(4,1),.18)
for i in range(8): S(L('4d')+i*.9,heartbeat(1,True),.35)
S(L('4a')+2.4,zap(.25,1),.2); S(L('4a')+2.5,rumble(3,1),.35)
# 5 last name
for i in range(14): S(L('5a')+1+i*.35,drip(1),.12,rng.uniform(-.4,.4))
S(L('5b')+.8,scrape(2.6,1),.22); swell(L('5a'),6,[41.2,49,61.7],.3)
bt=E_('5b')+.6
for i in range(6): S(bt+i*.22,squelch(1),.65,rng.uniform(-.5,.5)); S(bt+i*.22,thud(1),.5)
S(E_('5b')-.4,impact(1.6,2.2,90,25),.8); S(E_('5b')-.3,whoosh(.4,300,3500,1),.5)
for i in range(10): S(E_('5b')-.4+i*.18,groan(1.6,1),.3,rng.uniform(-.8,.8))
S(E_('5b')+.5,rumble(3,1),.45)
for t in (L('5b')+2.6,E_('5b')+.5): S(t,zap(.25,1),.25); S(t+.12,rumble(3.2,1),.4)
for t in (L('5d')+1,L('5d')+4): S(t+1.2,caw(1),.16,-.4); S(t+1.6,caw(.8),.12,.4)
for i in range(30): S(L('5d')-.2+i*.5,footstep(1),.15,rng.uniform(-.2,.2))
for i in range(12): S(L('5e')+i*.8,heartbeat(1,True),.22)
S(E_('5e')+1.2,bell(55,5),.4); S(E_('5e')+1.2,impact(1,3,60,20),.5)
for k in range(1,5): S(SC_[k]-.5,whoosh(.6,300,2500,1),.3)
# voices
for name in Ls:
    x,sr=sf.read(f'vo26/{name}.wav')
    if x.ndim>1: x=x.mean(axis=1)
    x=signal.resample(x,int(len(x)*SR/sr)); t=Ls[name]
    if name=='2b': place(VOX,lp(x,5000,1),t,.95,.1); continue
    if name=='5c': place(VOX,np.tanh(x*2.5)*.7,t,1.0,0); place(VOX,hp(x,2500)*.5,t+.02,.5,.3); continue
    if name=='1c': place(VOX,bp(x,250,4000)*.95,t,.9,.1); continue
    place(VOX,x,t,1.0,0)
MUSr=reverb(MUS,.3,2.5,3000); SFXr=reverb(SFX,.22,1.8,4000); VOXr=reverb(VOX,.14,1.2,5000)
venv=lp(np.abs(VOX).max(axis=1),6,1); venv=np.clip(venv/(venv.max()+1e-9)*2.2,0,1); venv=lp(venv,8,1)
out=MUSr*(1-.5*venv)[:,None]+SFXr*(1-.3*venv)[:,None]+VOXr*1.6
out=np.tanh(out*1.1); out*=.89/np.abs(out).max()
sf.write('mix26.wav',out[:int(TM['total']*SR)],SR,subtype='PCM_16'); print('ok')
