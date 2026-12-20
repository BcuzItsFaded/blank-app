"""(Part 2) Procedural score + SFX + Kokoro narration mix for 'The Last Launch' (all times are seconds on the animation timeline)."""
import json, sys
import numpy as np, soundfile as sf
from scipy import signal

SR = 44100
DUR = 293.0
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
TM=_j.load(open('vo20/timing.json')); Ls=TM['l']; Ds=TM['d']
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
def three_knocks(t,g=1.0,pan=.3):
    for i in range(3): S(t+i*.55,knock(1),g,pan); S(t+i*.55,thud(1,.25),g*.5,pan)
def portal_hum(t0,t1,g):
    d=t1-t0; t=tarr(d); x=np.zeros(len(t))
    for f in (82.4,123.5,164.8,247): x+=np.sin(2*np.pi*f*t*(1+.003*np.sin(2*np.pi*.3*t)))
    x=x/4*(1+.4*np.sin(2*np.pi*4*t))+bp(noise(d),300,1200)*.2
    S(t0,x*np.interp(t,[0,1.5,d-1.5,d],[0,1,1,0]),g)
def birds(t0,d,g):
    for k in range(int(d*2.2)):
        tt=t0+rng.uniform(0,d); n=rng.integers(2,5)
        for j in range(n):
            dd=.07; f0=rng.uniform(2600,4200); S(tt+j*.1,gsine(f0,f0*rng.uniform(1.1,1.4),dd)*env(dd,.005,.03),g,rng.uniform(-.8,.8))
def wind(t0,t1,g):
    d=t1-t0; t=tarr(d); x=bp(noise(d),250,900)*(1+.6*np.sin(2*np.pi*.17*t+1))
    S(t0,x*np.interp(t,[0,2,d-2,d],[0,1,1,0]),g)
def pad(t0,t1,freqs,g=.15,cut=1600):
    i0,i1=int(t0*SR),int(t1*SR); tt=T[i0:i1]; seg=np.zeros(len(tt))
    for f in freqs:
        for dt in (-.003,0,.003): seg+=np.sin(2*np.pi*f*(1+dt)*tt)+.3*np.sin(2*np.pi*f*2*(1+dt)*tt)
    seg=lp(seg/len(freqs),cut,2); e=np.interp(tt,[t0,t0+2,t1-2.5,t1],[0,1,1,0]); MUS[i0:i1]+= (seg*e*g)[:,None]
def kill(t0,t1):
    """hard silence on music/sfx buses (the post-explosion beat)"""
    i0,i1=int(t0*SR),int(t1*SR)
    for B in (MUS,SFX):
        B[i0:i1]*=0; k=int(.6*SR); B[i1:i1+k]*=np.linspace(0,1,k)[:,None]
Sc=TM['s']
# ---------------- 1 the empty house (0-24.6)
drone(0,24.6,[36.7,55,58.3],.18,420,1.5,1); wind(0,24.6,.1)
three_knocks(1.0,.55,.4)
S(11.39,impact(1,1.0,110,40),.55); S(11.39,glass(.8,1,50),.3,.3); S(11.84,click(1),.5,-.3)
S(18.39,footstep(1),.4,.3); S(19.09,footstep(1),.4,.5)
for t in (21.83,22.05,22.27,22.49,22.71,22.93): S(t,clicks(3,1),.5,rng.uniform(-.6,.6))
for k in range(8): S(16.6+k*.7,heartbeat(1),.4)
swell(22.6,2.0,[55,58.3,82.4],.45)
# ---------------- 2 the man's plan (24.6-56.8)
drone(24.6,56.8,[49,73.4,98],.11,600,2,2); hum(26,55,.04)
for i in range(4): S(40+i*3.3,mnote([98,110,98,87.3][i],2.4,1),.13)
# ---------------- 3 the flashback (56.8-99)
drone(56.8,99,[41.2,61.7,82.4],.14,500,2,1.5)
S(57.3,whoosh(1.0,200,1500),.45); S(62.22,scream(1.6,1),.08,-.2); S(62.2,ripple(4,1),.25)
S(72.7,thud(1,.6),.75); S(73.7,thud(1,.6),.75)
for i,f in enumerate([110,103.8,98,92.5]): S(84+i*2.6,mnote(f,2.4,1),.14)
swell(95.5,3.0,[41.2,43.7,61.7],.5)
# ---------------- 4 parents trapped (99-128)
S(99.2,impact(1,1.4,80,28),.6); S(99.54,inhale(.8,1),.2)
for t in (104.59,105.04,105.49): S(t,bang_glass(1),.8,.2); S(t,impact(1,.5,120,50),.35)
drone(100,128,[55,65.4,82.4],.12,600,2,2)
pad(111,128,[220,261.6,329.6],.05)
# ---------------- 5 other Kevin (128-150.7)
S(128.41,creak(2.2,1),.45,.3); drone(128.5,150.7,[36.7,38.9,55],.17,450,1,1)
S(141.17,click(1),.6,.4); S(142.17,glass(.9,1,60),.35,.4); S(142.17,impact(1,.6,140,60),.35); S(142.77,giggle(6,1),.4,.5)
S(144.68,engine(1.6,40,90,1),.4); S(144.68,whoosh(1.0,300,1800),.45)
for k in range(10): S(145.8+k*.45,heartbeat(1),.5)
steps(147,10,.25,.4)
# ---------------- 6 the garage (150.7-177.3)
S(150.7,clunk(1),.6); S(151.0,rattle(2.2,1),.35); S(152.29,engine(1.8,60,45,1),.3)
buzz_=buzz(20,60,1,3); S(153,buzz_*np.interp(tarr(20),[0,1,18,20],[0,1,1,0]),.04)
drone(152,177.3,[49,51.9,73.4],.13,520,2,1)
for k in range(int(10/.55)): S(165+k*.55,heartbeat(1),.38+k*.01)
S(174.4,impact(1,1.1,90,30),.55); swell(172.5,2.0,[49,51.9,73.4],.45)
# ---------------- 7 the chase (177.3-197.3)
drone(177.3,197.3,[55,58.3,82.4],.15,800,.5,1)
for k in range(int(19/.36)): S(177.5+k*.36,kick(1),.35)
steps(178,24,.2,.35)
S(186.5,whoosh(.6,400,2000),.4); S(187.2,thud(1,.6),.6)
S(189.55,scream(1.8,1),.22,-.3); S(189.55,impact(1,1.6,70,25),.65); S(189.6,glass(1.4,1,90),.25)
portal_hum(189,197.3,.12); S(193.25,scream(.5,1),.15)
# ---------------- 8 the portal (197.3-220.7)
portal_hum(197.3,220.7,.14); drone(197.3,220.7,[41.2,61.7,82.4],.12,600,.5,1.5)
S(198.28,scream(.7,1),.12,.2); S(199.97,whoosh(.5,300,1500),.35)
S(201.29,whoosh(.5,800,200),.45); S(201.4,thud(1,.5),.65)
S(203.1,ripple(3,1),.2)
pad(206,220.7,[146.8,174.6,220],.07,1200)
for i,f in enumerate([220,196,174.6,164.8]): S(212.9+i*1.6,mnote(f,2.0,1),.12)
# ---------------- 9 the last doorway (220.7-241.9)
portal_hum(220.7,235.5,.18); drone(220.7,235.5,[36.7,55,73.4],.2,700,.5,.1)
rumble_=rumble(14.8,1); S(220.7,rumble_,.35)
S(226.52,impact(1,.7,90,35),.7); S(227.02,impact(1,.7,90,35),.7)
S(228.6,scream(2.4,1),.2); S(232.67,scream(2.8,1),.18,.2)
for k in range(int(12/.42)): S(223.5+k*.42*(1-k/70),heartbeat(1),.45+k*.012)
for k in range(int(4/.18)): S(231.5+k*.18,snare(1),.12+k*.008)
swell(233.3,2.25,[36.7,38.9,55,73.4],.7)
S(235.55,impact(1,3.0,90,20),1.0); S(235.55,clang(1,2.5),.5); S(235.55,glass(2.0,1,120),.55); S(235.55,whoosh(2.0,4000,200),.5)
kill(236.3,240.0)
S(236.3,lp(noise(3.6),3000,1)*np.interp(tarr(3.6),[0,.5,3.6],[0,1,0]),.0)  # placeholder (true silence)
# ring after the blast: thin high tone
S(236.1,sine(6000,3.5)*np.interp(tarr(3.5),[0,.3,3.5],[0,1,0]),.025)
# ---------------- 10 the morning after (241.9-261.3)
birds(241.9,19,.07); pad(241.9,261.3,[261.6,329.6,392,523.3],.09,2200)
for i,f in enumerate([523.3,587.3,659.3,784,659.3,587.3,523.3,440,523.3]): S(246+i*1.7,bell(f,1.6,1),.07,rng.uniform(-.4,.4))
# ---------------- 11 three weeks later (261.3-end)
pad(261.3,270.5,[196,246.9,293.7],.06,1400)
S(265.7,click(1),.6); S(268.3,click(1),.55,.4)
drone(270,291.9,[36.7,38.9,55],.17,450,1,2.5)
three_knocks(271.3,.75,.4)
S(275,creak(1.2,1),.3,.3); swell(277.2,1.7,[36.7,38.9,55],.5)
S(278.95,impact(1,1.2,70,28),.75); S(278.95,clunk(1),.8)
for i,t in enumerate([281.25,282.85,284.35]): S(t,mnote([73.4,69.3,65.4][i],2.5,1),.2)
three_knocks(289.3,.85,.5)
# --- voices
spk={}
import re
src=open('tts20.py').read()
for m in re.finditer(r"\('(\w+)',(\w+),",src): spk[m.group(1)]=m.group(2)
for name in Ls:
    who=spk.get(name,'K'); x,sr=sf.read(f'vo20/{name}.wav')
    if x.ndim>1: x=x.mean(axis=1)
    x=signal.resample(x,int(len(x)*SR/sr)); g=1.0; pan=0
    if who in('M','MW','MS'): x=lp(x,3600,1); g=.95; pan=.2
    if who=='MW': g=.82
    if who=='MO': x=lp(x,4500,1); g=.9
    if who=='DAD': x=lp(x,4000,1); g=.92
    if who=='W':
        g=.85; pan=.3; y=signal.resample(x,int(len(x)*1.08)); place(VOX,lp(y,2000,1),Ls[name]+.03,.35,.3)
    if who in('OM','OK'):
        g=.85; y=signal.resample(x,int(len(x)*1.07)); place(VOX,lp(y,1800,1),Ls[name]+.035,.32,0)
    if who=='CR':
        for k,(r,gg,p) in enumerate([(1.0,.8,0),(1.12,.5,-.6),(.88,.55,.6),(1.25,.35,-.3),(.8,.4,.3)]):
            y=signal.resample(x,int(len(x)*r)); place(VOX,y,Ls[name]+k*.025,gg,p)
        continue
    place(VOX,x,Ls[name],g,pan)
MUSr=reverb(MUS,.3,2.5,3000); SFXr=reverb(SFX,.2,1.8,4000); VOXr=reverb(VOX,.16,1.3,5000)
venv=lp(np.abs(VOX).max(axis=1),6,1); venv=np.clip(venv/(venv.max()+1e-9)*2.2,0,1); venv=lp(venv,8,1)
out=MUSr*(1-.5*venv)[:,None]+SFXr*(1-.3*venv)[:,None]+VOXr*1.5
out=np.tanh(out*1.1); out*=.89/np.abs(out).max()
sf.write('mix20.wav',out[:int(TM['total']*SR)],SR,subtype='PCM_16'); print('ok',TM['total'])
