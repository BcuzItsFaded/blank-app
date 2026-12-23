"""(Part 2) Procedural score + SFX + Kokoro narration mix for 'The Last Launch' (all times are seconds on the animation timeline)."""
import json, sys
import numpy as np, soundfile as sf
from scipy import signal

SR = 44100
DUR = 312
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
TM=_j.load(open('vo42/timing.json')); Ls=TM['l']; Ds=TM['d']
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

# ===================== HELLVILLE schedule =====================
def mbox(t0,notes,dt,g=.3,pan=0.0,det=0.0):
    for i,f in enumerate(notes):
        if f: S(t0+i*dt,mnote(f*(1+det*(i%3-1)),1.6,1),g,pan)
CAROL=[392,392,440,392,523,494,0,392,392,440,392,587,523,0]       # bent traditional-carol shape (minor-ized below)
CAROLm=[f*(0.944 if k%4==2 else 1) if f else 0 for k,f in enumerate(CAROL)]
def evil_carol(t0,reps,dt=.5,g=.28,det=.012):
    for r in range(reps): mbox(t0+r*len(CAROLm)*dt,CAROLm,dt,g,rng.uniform(-.4,.4),det*(r+1))
def jingle(t0,n,dt,g=.3):
    for i in range(n): S(t0+i*dt+rng.uniform(0,.04),bell(rng.uniform(2200,3200),.5,1),g*rng.uniform(.5,1),rng.uniform(-.8,.8))
def knock_n(t0,n,dt,g=.8):
    for i in range(n): S(t0+i*dt,knock(1),g)


E=E_; S1=TM['s']
def box(t0,n,dt=.46,g=.2,det=.012): mbox(t0,([587,698,880,831,698,554,587,0,466,554,698,659,554,440,466,0]*3)[:n],dt,g,0,det)
def knk(t,g=1.0): S(t,knock(1),g); S(t,thud(1,.4),g*.6)
def tick(t0,t1,dt=.5,g=.3):
    i=0
    while t0+i*dt<t1: S(t0+i*dt,click(1),g); S(t0+i*dt,bell(2100 if i%2 else 1700,.06,1),g*.25); i+=1
def ghost(t0,d,g=.3): choir(t0,d,[220,261.6,311.1],g*.5); S(t0,whisper(d,1),g)
def page(t,g=.5): S(t,bp(noise(.4),1200,8000)*np.interp(tarr(.4),[0,.12,.4],[0,1,0]),g)
def slam(t,g=1.0): S(t,thud(1,.5),g); S(t,impact(1,1.4,95,28),g*.8); S(t,clunk(1),g*.7)
def stitch(t0,n,dt,g=.35):
    for i in range(n): S(t0+i*dt,scratchq(1),g)
def laugh(t,g=.5):
    x=sf.read('vo42/laugh.wav')[0]; S(t,x/np.abs(x).max()*.5,g)
def bong(t,g=.6): S(t,church_bell(1),g)
# cat sounds
def purr(d,g=1.0):
    t=tarr(d); f=23+2.5*np.sin(2*np.pi*.45*t); ph=2*np.pi*np.cumsum(f)/SR
    x=(lp(noise(d),520,2)*2.2+.5*bp(noise(d),90,240))*(np.maximum(0,np.sin(ph))**1.6)*(.65+.35*np.sin(2*np.pi*.45*t)); x+=.25*np.sin(ph*3)*np.maximum(0,np.sin(ph))
    return x*np.interp(t,[0,min(.5,d/3),d-min(.4,d/3),d],[0,1,1,0])*g
def chiss(d,g=1.0):
    t=tarr(d); return bp(noise(d),2200,8500)*np.interp(t,[0,.05,.25*d,d],[0,1,.8,0])*(.8+.2*np.sin(2*np.pi*31*t))*g

for z in [(0,25,[49,58.3],.13,480),(24,45,[46.2,55],.15,520),(44,51,[36.7,43.6,55],.2,560),(50,76,[41.2,43.6,61.7],.17,560),(75,91.4,[43.6,51.9,65.4],.17,600),(94.4,108,[38.9,46.2,55],.17,550),(107,132.5,[46.2,49,69.3],.15,560),(132,164,[36.7,43.6,55],.17,600),(163,190.5,[41.2,49,61.7],.14,520),(190,211.5,[38.9,41.2,58.3],.19,620),(211,246,[36.7,38.9,58.3],.2,640),(269,273,[36.7,43.6],.14,480),(284,301,[36.7,38.9,55],.2,600)]: drone(*z,1,1)
rain(0,56,.055); rain(56,75,.018); rain(175.4,182.6,.05)
def birds(t0,t1,g=.1):
    q=t0
    while q<t1: S(q,gsine(3200,4300,.09)*env(.09,.01,.04),g,rng.uniform(-.7,.7)); S(q+.12,gsine(4100,3300,.08)*env(.08,.01,.04),g*.9); q+=rng.uniform(.5,1.3)
def tv(t0,d,g): S(t0,staticN(d,1)*np.interp(tarr(d),[0,.02,d-.02,d],[0,1,1,0]),g)
def carN(t0,t1,g): S(t0,lp(noise(t1-t0),190,2)*np.interp(tarr(t1-t0),[0,.4,t1-t0-.4,t1-t0],[0,1,1,0]),g)
S0=TM['s']
# 1 book + knocks
S(.4,thunder(3.5,1),.9); S(2.4,thunder(2.5,1),.55); S(5.4,thunder(2.4,1),.4); box(1.0,9,.5,.2); [S(3.7+i*.45,drag(.3,1),.3) for i in range(5)]; S(5.8,whoosh(.5,300,1200,1),.3)
S(E('1b')+.85,whoosh(1.1,900,3500,1),.45); page(16.5,.9); box(16.9,6,.45,.2,.02); violin(17.6,1.9,311,.09); kill(19.55,19.98)
for t in (20.0,20.55,21.1): knk(t,1.25)
hb(21.4,2,.4,.6); S(22.6,whoosh(1.3,2500,120,1),.6); [S(22.7+i*.17,squelch(.8),.45) for i in range(7)]; swell(22.4,2.4,[46.2,49,69.3],.35)
# 2
a=E('2a')+.4; steps(25.05,5,.25,.45); S(26.6,creak(.8,1),.5); wind(26.5,a+.6,.13); S(27.3,thunder(2.2,1),.4); hb(a,3,.6,.5)
S(31.05,impact(1.6,2.4,68,18),1.0); S(31.25,thunder(3,1),.6); violin(31.05,1.5,311,.12); violin(31.05,1.5,330,.1); S(31.4,purr(1.4),.6); S(E('2c')+.05,bell(415,1.4,1),.25)
S(38.2,purr(1.2),.55); S(41.4,thunder(3,1),1.0); S(41.75,thunder(2,1),.6); S(42.3,chiss(.4),.3); m=E('2f')+.5
S(m+.05,impact(2,2.6,66,18),1.2); S(m+.1,thunder(3.5,1),.8); choir(m+.2,4.6,[146.8,174.6,220],.25); box(m+1.0,8,.42,.3,.01); S(m+3,thunder(2,1),.5); violin(m+.5,3,440,.07)
# 3
S(50.25,chain(1),.6); S(50.7,chain(1),.4); [S(50.7+i*.12,chain(.7),.3) for i in range(4)]
a=E('3a')+.35; S(a+.35,clunk(1),.6); S(a+.5,creak(1,1),.6); swell(a+1.0,3,[55,58.3,82.4],.35); S(56.6,impact(1.3,1.8,70,20),.8); violin(56.6,2.1,370,.11); violin(56.6,2.1,392,.09); hb(56.8,3,.6,.6)
slam(58.7+.46,1.2); S(60.6,whoosh(.8,300,1200,1),.3); S(61.58,thud(1,.4),.9); S(61.6,bell(740,1.2,1),.3)
S(62.8,creak(1.2,1),.5); [S(63.7+i*.16,squelch(1),.45) for i in range(6)]; ghost(63.2,2.0,.28)
for i in range(2): S(65.0+i*.3,squelch(1),.8); S(65.05+i*.3,pluck([330,277][i],.5),.4)
S(E('3b')+.02,bell(415,1.3,1),.25); p=E('3d')+.2; S(p+.2,scrape(.8,1),.2); S(p+.55,scrape(.8,1),.2); S(p+.9,zap(.1,1),.6); S(p+1.12,zap(.08,1),.6); S(p+1.0,impact(1.2,1.8,72,20),.7)
# 4
a=E('4a')+.3; steps(a,17,.15,.6); steps(a+.08,15,.17,.5); taiko(a,80.3,.3,.35); steps(80.45,5,.16,.45); S(81.7,creak(.9,1),.45); S(82.5+.1,clunk(1),.5)
tick(78.5,91.3,.5,.26); steps(83.75,4,.15,.45); S(84.45,drag(.6,1),.5); [S(86.15+i*.2,squelch(.7),.45) for i in range(10)]; violin(86.1,2.1,277,.09); S(88.2,impact(1.2,1.6,70,20),.6); S(90.0,creak(.5,1),.3); hb(89.9,3,.55,.6)
kill(92.4,94.5); hb(94.7,6,.58,.75); S(96.5,purr(1.8),.9); S(97.2,inhale(1.0,1),.35); t1=L('4h')-.6; S(t1,impact(1.5,1.8,72,20),.85); violin(t1,1.8,466,.13); violin(t1,1.8,494,.12)
def jump(j):
    kill(j-.3,j-.02); S(j,impact(2.4,2,72,18),1.5); S(j,scream(.95,1),.55); S(j,clang(1,1),.5); [violin(j,.9,f,.23) for f in (622,659,880)]; S(j,chiss(.9),.8)
J1=E('4h')+.5; jump(J1); kill(J1+.95,J1+1.04); slam(J1+1.07,1.4); S(J1+1.5,zap(.1,1),.5); x=103.2; steps(x+.05,5,.15,.6); S(x+1.0,creak(.5,1),.6); S(x+1.1,whoosh(.5,500,3000,1),.35); page(x+1.4,.4); page(x+2.2,.3); ghost(x+1.4,2.0,.25)
# 5
steps(107.1,9,.27,.4); S(107.95,zap(.08,1),.5); 
for t in (110.15,112.25,114.35): S(t,whoosh(.6,2000,150,1),.4); S(t+.1,bell([415,392,370][int((t-110)//2.1)],1.8,1),.3)
box(109.8,13,.5,.2,.02); S(112.4,purr(1.3),.5); violin(114.4,1.6,330,.09)
S(116.68,clunk(1),.7); tv(116.7,1.8,.16); tv(118.5,.25,.25); mbox(118.7,[523,659,784,659,587,698,880,698,523],.5,.2,0,.004); tv(123.4,.2,.3); e=E('5c')+.3; S(123.45,impact(1.3,1.8,70,20),.8); violin(123.5,2.4,440,.11); tv(e-.2,.2,.3)
S(e+.05,gsine(2400,60,.3,.4)*env(.3,.002,.15),.5); S(e+.05,clunk(1),.7); kill(e+.45,e+1.0); hb(e+1.05,2,.5,.6); g=E('5d')+.3; steps(g,8,.27,.6); swell(g,132-g,[55,58.3,82.4],.35)
# 6
[S(132+i*.85,drip(1),.5) for i in range(9)]; b=L('6a'); S(b-.35,bang_glass(1),.6); S(b+.05,bang_glass(1),.7); S(b+.5,bang_glass(1),.7); c=E('6a')+.35; S(c+.8,ripple(1.0,1),.4); S(c+1.6,impact(1.4,1.8,70,20),.9); violin(c+1.6,1.3,440,.13); violin(c+1.6,1.3,466,.11)
S(139.2,ripple(1.2,1),.4); S(139.3,purr(1.5),.55); l=E('6d')+.35; hb(144.3,9,.62,.45); S(l+.7,whoosh(.9,400,1800,1),.35); S(l+1.7,bell(1046,2,1),.4); mbox(l+1.8,[784,1046],.2,.2)
m=150.3; S(m+.9,ripple(.6,1),.4); S(m+1.2,zap(.1,1),.6); S(m+1.4,zap(.08,1),.5); S(m+1.95,whoosh(.7,400,6000,1),.6); mbox(m+2.2,[523,659,784],.12,.3); [page(152.9+i*.12,.35) for i in range(6)]
u=155.2; S(u+.3,rattle(.8,1),.25); [S(u+.9+i*.15,squelch(1),.45) for i in range(6)]; S(u+1.1,impact(1.6,2.2,68,18),1.0); violin(u+1.1,1.4,466,.12); u=E('6e')+.4; S(u+.4,whoosh(1.8,2500,80,1),.65); S(u+.5,squelch(1),.6); S(u+1.4,squelch(1),.5); S(u+2.1,impact(1.4,2,66,18),.7)
# 7
steps(163.3,7,.24,.4); S(165.2,scrape(.7,1),.25); S(165.2,drag(.6,1),.45); S(166.3,creak(.8,1),.55); S(167.0,bell(880,1.6,1),.25); page(168.8,.7); [S(L('7a')+i*.16,scratchq(1),.10) for i in range(17)]; page(E('7a')+.5,.8); [S(L('7b')+i*.16,scratchq(1),.10) for i in range(10)]
e=E('7b')+.4; S(e-.1,whoosh(.8,4000,300,1),.5); mbox(e+.3,[392,523,494,440,392,349],.55,.2,0,.006); choir(e+.2,3.0,[196,233,293.7],.12); h=E('7c')+.3; S(h+.55,thud(1,.5),1.1); S(h+.55,impact(1.2,1.6,72,22),.7); S(h+.75,whoosh(.65,300,5000,1),.7); S(h+.6,chiss(.5),.4); S(h+1.36,bell(784,2,1),.35)
u=E('7e')+.3; swell(u-.4,2.2,[38.9,41.2,58.3],.4); [S(u+.1+i*.13,bp(noise(.25),500,4000)*env(.25,.01,.1),.4) for i in range(10)]; ghost(u,2.0,.25)
# 8
[page(190.35+(i*3%11)*.15,.42) for i in range(18)]; steps(193.6,19,.24,.45); steps(193.7,18,.25,.4); taiko(193.5,198.2,.32,.3); S(198.3,whoosh(2.0,200,4000,1),.7); swell(198.3,2.0,[55,58.3,82.4],.5); S(200.3,impact(1.6,2.2,68,18),.9)
def applause(t0,t1,g):
    n=int((t1-t0)*42)
    for i in range(n): q=rng.uniform(t0,t1); S(q,bp(noise(.05),900,4200)*env(.05,.001,.014),g*rng.uniform(.4,1)*min(1,(t1-q)/.8,(q-t0)/.4+.2),rng.uniform(-.9,.9))
applause(200.8,204.0,.5); applause(E('8c')+.1,E('8c')+1.6,.35); S(203.9,clunk(1),.8); S(203.92,buzz(.3,100,1),.12); mbox(E('8c')+.3,[587,698,880,1046],.16,.3); [horn(L('8c')-.25,1.0,f,.10) for f in (196,233,293.7)]
h=E('8c')+.5; page(h,.8); [S(h+.8+i*.25,squelch(.7),.4) for i in range(7)]; swell(h+.6,3.7,[41.2,43.6,61.7],.35); [S(h+2.6+i*.13,rattle(.12,1),.2) for i in range(7)]
# 9
hb(211.2,3,.7,.45); S(211.6,whoosh(.7,300,1500,1),.3); a=E('9a')+.4; [S(a+.3+i*.17,scratchq(1),.32) for i in range(20)]; violin(a+.3,3.8,294,.09); swell(a+2.4,2.4,[49,51.9,73.4],.35)
c=E('9b')+.3; S(c+.75,impact(1.3,1.8,62,18),.8); S(c+.8,chiss(.5),.35); e=E('9c')+.3; S(e+.9,whoosh(.7,300,1400,1),.35); S(e+1.7,clunk(1),.4); mbox(e+.6,[523,659,784],.3,.2)
[S(L('9d')+i*.15,scratchq(1),.12) for i in range(27)]; swell(226.2,5,[73.4,87.3,110],.25); h=L('9e')-.25; S(h+.2,zap(.1,1),.7); S(h+.42,zap(.08,1),.6); S(h+1.1,zap(.1,1),.7); S(h+.2,impact(1.6,2,66,18),1.0); S(h+.2,rumble(2.4,1),.45); S(h,chiss(.7),.5); S(E('9e')-.1,thunder(2,1),.4)
[S(L('9f')+i*.15,scratchq(1),.12) for i in range(26)]; choir(L('9f'),4.6,[220,277.2,329.6],.14); n=E('9f')+.25
for d in (.3,.7): S(n+d,whoosh(1.0,300,5000,1),.6); S(n+d+1.0,squelch(1),.7); S(n+d+1.05,pluck(440,.5),.3)
hb(240.9,5,.8,.45); p=E('9g')+.3; kill(p+.2,p+.55); slam(p+1.04,1.4); S(p+1.04,bell(880,2.4,1),.35); S(p+1.05,whoosh(1.4,300,7000,1),.6)
choir(246.2,5.5,[261.6,329.6,392],.2)
# 10
mbox(248.6,[784,659,880,784,659,523],.5,.18); birds(248.8,252.2,.09); birds(253.6,257.3,.10); birds(259.4,265,.08); tick(248.5,252,.5,.24); choir(253.6,4.0,[261.6,329.6,392],.14); S(253.9,creak(.7,1),.35); wind(254.2,257.4,.05)
e=E('10b')+.3; S(e+.9,bell(415,1.8,1),.3); steps(262.75,8,.24,.45); S(265.0,creak(.4,1),.35); S(265.4,clunk(1),.9); box(266.4,8,.52,.17,.03); swell(267.6,2.8,[49,51.9,73.4],.35); violin(268.0,2.0,311,.1); kill(270.2,270.75)
for t in (270.8,271.35,271.9): knk(t,.75)
# 11
carN(272.5,291.6,.5); carN(291.6,301.0,.6); birds(272.9,275.5,.06); mbox(272.8,[392,494,587,494,440,523],.5,.13); page(278.05,.6); S(278.65,impact(1.3,1.8,70,20),.7); violin(278.6,1.7,440,.11); S(278.7,purr(1.4),.5); hb(281.7,4,.55,.55)
S(284.65,squelch(1),.7); S(284.7,pluck(330,.5),.5); S(284.72,thud(1,.3),.7); S(285.0,bell(740,1.2,1),.25); h=L('11b')-.3; S(h,click(1),.8); tv(h+.03,.35,.32); k=E('11b')+.4
[S(k+.75+i*.12,clunk(1),.5) for i in range(3)]; S(k+1.11,church_bell(1),.8); S(k+1.11,impact(1.6,2.4,66,18),.9); S(k+1.2,whoosh(1.3,3000,90,1),.5); swell(291.5,3.4,[38.9,41.2,58.3],.4); hb(292.6,4,.6,.55)
# 12
hb(295.2,4,.52,.75); [S(297.35+i*.3,squelch(1),.6) for i in range(2)]; S(298.1,purr(1.6),.95); violin(297.2,2.6,311,.09); j=E('12a')+.45; jump(j); k=j+1.0; kill(k,k+.5)
for t in (302.6,303.15,303.7): knk(t,1.2)
mbox(E('12b')+.1,[587,698,880,831],.42,.34,0,.012)
# ============================ NEW VOICE + MIX CHAIN ============================
GR=[]
def dbf(x): return 20*np.log10(x+1e-9)
def peq(x,f0,g_db,Q=1.0):
    A=10**(g_db/40); w=2*np.pi*f0/SR; al=np.sin(w)/(2*Q); c=np.cos(w)
    b=[1+al*A,-2*c,1-al*A]; a=[1+al/A,-2*c,1-al/A]
    return signal.lfilter(np.array(b)/a[0],np.array(a)/a[0],x)
def comp(x,thr=-26,ratio=2.6,rel=.15):
    e=np.abs(x); e=signal.sosfilt(signal.butter(1,1/rel/2,'low',fs=SR,output='sos'),e)*1.6
    g=np.minimum(0,(thr-dbf(e))*(1-1/ratio)); g=signal.sosfilt(signal.butter(1,60,'low',fs=SR,output='sos'),g)
    return x*10**(g/20)
def norm_rms(x,target):
    act=np.abs(x)>np.abs(x).max()*.06
    r=np.sqrt(np.mean(x[act]**2)+1e-12); return x*target/r
def load_mono(path):
    x,sr=sf.read(path)
    if x.ndim>1: x=x.mean(axis=1)
    return signal.resample(x,int(len(x)*SR/sr))
def voice_line(name):
    x=load_mono(f'vo42/{name}.wav')
    x=hp(x,75,2); x=peq(x,3000,3.0,.9); x=peq(x,220,1.5,.8); x=lp(x,9500,2)
    w=TM['w'][name]
    if w=='V':
        n=len(x); d=int(.021*SR); x=x+.22*np.pad(x,(d,0))[:n]*np.sin(2*np.pi*31*np.arange(n)/SR)    # papery double
    if name in ('4h','12a','12b'):
        f,tt,Z=signal.stft(x,SR,nperseg=1024,noverlap=768); M=np.abs(Z); M=signal.convolve(M,np.ones((7,1))/7,'same'); M*=np.interp(f,[0,250,700,9000],[0,.15,1,1.6])[:,None]
        _,y=signal.istft(M*np.exp(1j*rng.uniform(0,6.283,M.shape)),SR,nperseg=1024,noverlap=768); y=y[:len(x)] if len(y)>=len(x) else np.pad(y,(0,len(x)-len(y))); x=norm_rms(y,.09)+norm_rms(x,.03)
    if name in ('5a','5b','5c','11b','11c'): x=bp(x,280,3900,2); x=np.tanh(x*5)/5; x=x+.004*bp(noise(len(x)/SR+.01),800,4000)[:len(x)]
    x=comp(norm_rms(x,.089),-24,2.6)
    return norm_rms(x,.097 if w in 'OAR' else .092)
def grinch_line(name):
    m=load_mono(f'vo35g/{name}_main.wav'); sb=load_mono(f'vo35g/{name}_sub.wav')
    n=min(len(m),len(sb)); m,sb=m[:n],sb[:n]
    t=np.arange(n)/SR
    m=hp(m,70,2); m=m*(1+.18*np.sin(2*np.pi*58*t))                      # throat rattle
    grow=np.tanh(bp(m,180,2400)*7)*.16                                 # gravel layer (low mix keeps words clear)
    sbd=np.pad(lp(sb,420,2),(int(.016*SR),0))[:n]*.5                   # sub-octave body
    x=m+grow+sbd; x=peq(x,2600,3.5,.9); x=peq(x,140,2.0,.8); x=lp(x,7500,2)
    x=comp(norm_rms(x,.1),-24,3.0); return norm_rms(x,.108)             # a hair louder than the others
VOXd=bus()
for name in Ls:
    x=grinch_line(name) if name in GR else voice_line(name)
    place(VOXd,x,Ls[name],1.0,0)
# little room on the Grinch only
VOXg=bus()
for name in GR: place(VOXg,grinch_line(name),Ls[name],1.0,0)
VOXgw=reverb(VOXg,.4,.9,3500)-VOXg*.8      # wet tail only
VOXs=bus(); [place(VOXs,voice_line(k),Ls[k],1.0,0) for k in Ls if TM['w'][k]=='V']
VOXr=reverb(VOXd,.05,.7,7000)+(reverb(VOXs,.45,1.8,4200)-VOXs*.775)*.45     # cold room on the visitor only
MUSr=reverb(MUS,.3,2.4,3000); SFXr=reverb(SFX,.22,1.6,4500)
# voice envelope for ducking
HOP=512; nfr=N//HOP
vm=np.abs(VOXr[:nfr*HOP].mean(axis=1)).reshape(nfr,HOP)
vdb=dbf(np.sqrt((vm**2).mean(axis=1)))
BG=MUSr*.7+SFXr*.8
bm=BG[:nfr*HOP].mean(axis=1).reshape(nfr,HOP); bdb=dbf(np.sqrt((bm**2).mean(axis=1)))
tfr=np.arange(nfr)*HOP/SR
margin=np.full(nfr,17.0)
want=np.where(vdb>-52,np.minimum(0,vdb-margin-bdb),0.0)
STING=[.4,2.4,20.0,20.55,21.1,31.05,41.4,E('2f')+.55,56.6,59.16,L('4h')-.6,J1,J1+1.07,E('6a')+1.95,156.3,E('7c')+.85,200.3,L('9e')-.05,E('9g')+1.34,270.8,271.35,271.9,278.65,E('11b')+1.51,j,302.6,303.15,303.7]
ceil=np.full(nfr,-27.0)
for t in STING: m=(tfr>=t-.05)&(tfr<t+1.2); ceil[m]=-17.0
ceil[(tfr>=j-.02)&(tfr<k)]=-10.0; ceil[(tfr>=J1-.02)&(tfr<J1+.95)]=-10.0; ceil[(tfr>=k+.4)]=-22.0
def sm(d,w): return 10*np.log10(np.convolve(10**(d/10),np.ones(w)/w,'same')+1e-9)
want=np.minimum(want,np.minimum(0,ceil-sm(bdb,24)))
g=np.zeros(nfr); cur=0.0
for i in range(nfr):                       # fast duck (~40ms), slow recover (~500ms)
    tgt=want[i]; k=.55 if tgt<cur else .035
    cur+=(tgt-cur)*k; g[i]=cur
gs=np.interp(np.arange(N)/SR,tfr+HOP/SR/2,g)
BGd=BG*(10**(gs/20))[:,None]
out=BGd+VOXr+VOXgw*.6
out=hp(out[:,0],25,1)[:,None]*np.array([[1,0]])+hp(out[:,1],25,1)[:,None]*np.array([[0,1]])
out=np.tanh(out/.8)*.8                      # only the loud stingers touch the limiter
i0=int(308.1*SR); out[i0:]=0
out*=.9/np.abs(out).max()
rv=lambda B,a,b: dbf(np.sqrt((B[int(a*SR):int(b*SR)]**2).mean()))
lo=[(k,round(rv(VOXr,Ls[k],Ls[k]+Ds[k])-rv(BGd,Ls[k],Ls[k]+Ds[k]),1)) for k in Ls]
print('voice minus bg dB, lowest:',sorted(lo,key=lambda x:x[1])[:6]); print('gap level',round(rv(BGd,3.8,7),1),round(rv(BGd,266,268),1),'peak',np.abs(out).max())
sf.write('mix42.wav',out[:int(TM['total']*SR)],SR,subtype='PCM_16'); print('ok')
