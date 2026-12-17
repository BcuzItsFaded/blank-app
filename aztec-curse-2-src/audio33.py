"""(Part 2) Procedural score + SFX + Kokoro narration mix for 'The Last Launch' (all times are seconds on the animation timeline)."""
import json, sys
import numpy as np, soundfile as sf
from scipy import signal

SR = 44100
DUR = 122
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
TM=_j.load(open('vo33/timing.json')); Ls=TM['l']; Ds=TM['d']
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

SC_=TM['s']; D=lambda k: Ds[k]
def alarm(d,g=1.):
    t=tarr(d); f=np.where((t*2.5)%1<.5,880,660); x=signal.square(2*np.pi*np.cumsum(f)/SR)*.5; return lp(x,3000,1)*np.interp(t,[0,.02,d-.05,d],[0,1,1,0])*g
def hb(t0,n,dt,g=.5):
    for i in range(n): S(t0+i*dt,heartbeat(1),g); S(t0+i*dt+.22,heartbeat(1,True),g*.8)
def howl(d=3.0,g=1.0):
    t=tarr(d); f=260+420*np.sin(np.pi*np.minimum(1,t/(d*.55))*.5)**1.2-180*np.clip((t-d*.6)/(d*.4),0,1)+14*np.sin(2*np.pi*6*t)
    x=signal.sawtooth(2*np.pi*np.cumsum(f)/SR)+.5*signal.sawtooth(2*np.pi*np.cumsum(f*2.003)/SR)+.15*noise(d)
    return bp(x,250,3800)*np.interp(t,[0,.25,d*.75,d],[0,1,.9,0])*.55*g
def wind(t0,t1,g):
    d=t1-t0; t=tarr(d); x=bp(noise(d),200,1600)*(1+.5*np.sin(2*np.pi*.4*t)); S(t0,x*np.interp(t,[0,1,d-1,d],[0,1,1,0]),g)
def keys(n,g=1.0):
    out=np.zeros(int(SR*(n*.09+.3)))
    for i in range(n):
        x=bp(noise(.12),2500,8000)*env(.12,.0005,.05)
        j=int(i*rng.uniform(.06,.12)*SR); out[j:j+len(x)]+=x[:len(out)-j]
    return out*g
def horn(t0,d,f,g):
    t=tarr(d); fm=f*(1+.01*np.sin(2*np.pi*5*t)); x=signal.sawtooth(2*np.pi*np.cumsum(fm)/SR)+.5*signal.sawtooth(2*np.pi*np.cumsum(fm*2.01)/SR)
    x=lp(x,1100,2)*np.interp(t,[0,.3,d-.5,d],[0,1,1,0]); place(MUS,x,t0,g,0)
def taiko(t0,t1,dt,g=.6,acc=4):
    for i in range(int((t1-t0)/dt)): S(t0+i*dt,impact(1,.7,110,34),g*(1.0 if i%acc==0 else .5),rng.uniform(-.2,.2))
def whisper(d,g=1.0):
    t=tarr(d); return bp(noise(d),1200,6500)*(1+.7*np.sin(2*np.pi*6.5*t))*np.interp(t,[0,.15*d,.85*d,d],[0,1,1,0])*g
def choir(t0,d,freqs,g):
    t=tarr(d); x=np.zeros(len(t))
    for f in freqs:
        for dt in (-.006,0,.006): x+=signal.sawtooth(2*np.pi*f*(1+dt)*t+rng.uniform(0,6))*.3
    x=bp(x,350,1800)*(1+.15*np.sin(2*np.pi*5*t)); x=x*np.interp(t,[0,d*.88,d*.97,d],[0,1,1,0])**1.6; place(MUS,x,t0,g,0)
def crowd(t0,t1,n,g):
    for i in range(n): S(rng.uniform(t0,t1),groan(rng.uniform(1.2,2.4),1),g*rng.uniform(.4,1),rng.uniform(-.9,.9))

def siren(t0,d,g):
    t=tarr(d); f=700+300*np.sin(2*np.pi*.5*t); x=signal.sawtooth(2*np.pi*np.cumsum(f)/SR)*.5; place(SFX,lp(x,2500,1)*np.interp(t,[0,.5,d-.5,d],[0,1,1,0]),t0,g,rng.uniform(-.6,.6))
def train(t0,d,g):
    t=tarr(d); x=lp(noise(d),400,2)*(1+.4*np.sin(2*np.pi*6*t))+bp(noise(d),2000,5000)*.15*(np.sin(2*np.pi*1.6*t)>.9); place(SFX,x*np.interp(t,[0,1,d-1,d],[0,1,1,0]),t0,g,0)
def flicker(t0,n,g):
    for i in range(n): S(t0+rng.uniform(0,n*.4),buzz(.15,100,1,1) if 'buzz' in globals() else zap(.06,1),g)
drone(0,16,[49,51.9,73.4],.2,800,1,1); drone(14,31,[46.2,49,69.3],.24,800); drone(29,46,[41.2,43.6,61.7],.26,900); drone(44,61,[43.6,65.4,98],.26,900)
drone(59,76,[36.7,38.9,55],.2,600); drone(74,91,[32.7,34.6,49],.32,700); drone(89,104,[41.2,61.7,82.4],.26,900); drone(108,119.3,[36.7,38.9,55],.22,600,2,1)
# hook
S(0.02,impact(1.0,1.6,90,24),.9); S(0.02,scream(1.2,1),.55); S(0.02,whoosh(.3,200,6000,1),.6)
# 1 lab
rain(1.6,30,.12)
for t in (2.5,5.2,6.0,9.8,12.0): S(t,zap(.06,1),.35)
for t in (3.0,13.5): S(t,thunder(3,1),.55)
steps(8.0,8,.42,.3); S(11.4,groan(2.0,1),.4); S(12.5,inhale(.6,1),.5); hb(11.5,4,.55,.5)
S(13.5,impact(1.4,1.6,90,24),.85); S(13.5,whoosh(.4,150,7000,1),.6); S(13.6,scream(1.0,1),.35)
# 2 attack
S(15.1,bang_glass(1),.8); S(15.1,glass(1.2,1),.7); taiko(15,30,.35,.55,4)
steps(15.5,10,.22,.45)
S(21.8,scream(1.3,1),.6); S(22.0,squelch(1),.8); S(22.1,bone(1),.6); S(22.3,impact(1,1,120,30),.6)
S(24.2,groan(2.2,1),.5); S(24.5,inhale(.8,1),.4)
S(27,whoosh(.5,200,5000,1),.4); steps(27,10,.22,.4)
# 3 metro
train(30,7,.6); S(31.5,clunk(1),.6); S(32.0,alarm(5,1),.25)
crowd(32,45,18,.4)
for t in (32.6,33.4,34.6,35.9,37.4,38.8,40.1): S(t,scream(1.1,1),.4,rng.uniform(-.9,.9))
for t in (34,35.2,36.4): S(t,squelch(1),.5)
taiko(30,45,.3,.6,4)
siren(40.5,5,.3); siren(42,3,.25); S(41,rumble(4,1),.5)
# 4 chase
steps(45,30,.18,.45); siren(45,8,.3); siren(52,7,.3)
for t in (46,47.3,51.5,53,55.2,57.1): S(t,scream(1.0,1),.35,rng.uniform(-.9,.9))
for t in (53.5,54.2,55,55.8): S(t,clang(1,.9),.45); S(t+.05,thud(1,.4),.5)
crowd(45,60,18,.45); violin(50,5,330,.2); violin(55,5,392,.22); taiko(52,60,.25,.6,4)
S(59.2,whoosh(.5,300,6000,1),.5); S(59.6,thud(1,.5),.6)
# 5 ruins ghost
rain(60,75,.08)
S(60.5,choir(0,0,[],0) if False else whisper(3,1),.25); swell(60.6,6,[110,164.8,220],.3)
for i in range(12): S(61+i*.5,hiss(.3,1),.05)
S(68,bell(220,2.5,1),.35); S(70.5,rumble(4,1),.5); crowd(70,75,6,.35)
# 6 zocalo sky
S(75.1,thunder(4,1),.9); S(75.3,rumble(14,1),.9); S(76,whoosh(2.5,60,4000,1),.6)
choir(76,7,[110,138.6,164.8],.45); choir(83,7,[98,123.5,147],.5)
for t in (79,84,87.5): S(t,thunder(3.2,1),.7)
crowd(76,90,24,.5); hb(85,6,.8,.55)
# 7 final
taiko(90,96.4,.3,.7,4); steps(92,12,.3,.35); S(93.8,scream(1.2,1),.5)
S(96.4,impact(2,2.6,70,18),1.0); S(96.4,glass(1.6,1),.8); S(96.5,whoosh(1.6,80,8000,1),.8); S(96.6,scream(2.5,1),.6); S(96.5,rumble(5,1),.8)
for i in range(16): S(101.2+i*.14,thud(1,.4),.35,rng.uniform(-.9,.9))
# 8 dawn
wind(105,113,.12)
S(111.2,mnote(110,2,1),.3); hb(112.5,4,.75,.5)
S(115.4,whisper(2,1),.5); S(115.6,groan(1.8,1),.4)
S(117.45,scream(1.6,1),.9); S(117.45,impact(2,2,70,18),1.0); S(117.45,whoosh(.4,100,8000,1),.8)
kill(119.4,120.5)
for name in Ls:
    x,sr=sf.read(f'vo33/{name}.wav')
    if x.ndim>1: x=x.mean(axis=1)
    x=signal.resample(x,int(len(x)*SR/sr)); place(VOX,x,Ls[name],1.0,0)
MUSr=reverb(MUS,.3,2.4,3000); SFXr=reverb(SFX,.22,1.6,4500); VOX=np.tanh(VOX*2.5)/np.tanh(2.5); VOXr=reverb(VOX,.06,.8,7000)
venv=lp(np.abs(VOX).max(axis=1),6,1); venv=np.clip(venv/(venv.max()+1e-9)*2.2,0,1); venv=lp(venv,8,1)
out=MUSr*.7*(1-.82*venv)[:,None]+SFXr*.8*(1-.6*venv)[:,None]+VOXr*3.0
out=np.tanh(out*1.1); out*=.89/np.abs(out).max()
sf.write('mix33.wav',out[:int(TM['total']*SR)],SR,subtype='PCM_16'); print('ok')
