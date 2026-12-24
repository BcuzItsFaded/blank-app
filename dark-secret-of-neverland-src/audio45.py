"""(Part 2) Procedural score + SFX + Kokoro narration mix for 'The Last Launch' (all times are seconds on the animation timeline)."""
import json, sys
import numpy as np, soundfile as sf
from scipy import signal

SR = 44100
DUR = 334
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
TM=_j.load(open('vo45/timing.json')); Ls=TM['l']; Ds=TM['d']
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
    x=sf.read('vo45/laugh.wav')[0]; S(t,x/np.abs(x).max()*.5,g)
def bong(t,g=.6): S(t,church_bell(1),g)
# cat sounds
def purr(d,g=1.0):
    t=tarr(d); f=23+2.5*np.sin(2*np.pi*.45*t); ph=2*np.pi*np.cumsum(f)/SR
    x=(lp(noise(d),520,2)*2.2+.5*bp(noise(d),90,240))*(np.maximum(0,np.sin(ph))**1.6)*(.65+.35*np.sin(2*np.pi*.45*t)); x+=.25*np.sin(ph*3)*np.maximum(0,np.sin(ph))
    return x*np.interp(t,[0,min(.5,d/3),d-min(.4,d/3),d],[0,1,1,0])*g
def chiss(d,g=1.0):
    t=tarr(d); return bp(noise(d),2200,8500)*np.interp(t,[0,.05,.25*d,d],[0,1,.8,0])*(.8+.2*np.sin(2*np.pi*31*t))*g

S0=TM['s']
def waves(t0,t1,g,per=4.2):
    d=t1-t0; t=tarr(d)
    for k,(lo_,hi_,p) in enumerate([(120,900,-.4),(300,2200,.4)]):
        x=bp(noise(d),lo_,hi_)*(.35+.65*(.5+.5*np.sin(2*np.pi*t/(per+k*.9)+k*2))**2); S(t0,x*np.interp(t,[0,.6,d-.6,d],[0,1,1,0]),g*(1,.55)[k],p)
def tk(t0,t1,g0,g1,dt=.5):
    n=int((t1-t0)/dt)
    for i in range(n):
        g=g0+(g1-g0)*i/max(1,n-1); S(t0+i*dt,click(1),g); S(t0+i*dt,bell(1900 if i%2 else 1500,.09,1),g*.35); S(t0+i*dt,knock(.6),g*.5)
# the lullaby: Peter's tune, a slow waltz in D minor; det bends it out of tune
PT=[587,0,698,880,0,831,698,0,587,554,0,440, 466,0,587,698,0,659,554,0,440,587,0,0]
def tune(t0,n,dt=.42,g=.2,det=.0,pan=0,start=0): mbox(t0,(PT*4)[start:start+n],dt,g,pan,det)
def strings(t0,d,fr,g):
    t=tarr(d); x=np.zeros(len(t))
    for f in fr:
        for q in (-.005,0,.005): x+=signal.sawtooth(2*np.pi*f*(1+q)*t+rng.uniform(0,6))
    x=lp(x/len(fr)/3,1400,2)*np.interp(t,[0,min(1.2,d/3),d-min(1,d/3),d],[0,1,1,0])*(1+.12*np.sin(2*np.pi*4.6*t)); place(MUS,x,t0,g,0)
def dlaugh(t0,g=.5,rate=1.0):
    x=load_l(); y=signal.resample(x,int(len(x)/rate)); y=y*(1+.35*np.sin(2*np.pi*27*np.arange(len(y))/SR)); n=len(y); dl=int(.13*SR); z=np.zeros(n+dl*3)
    for k in range(4): z[dl*k:dl*k+n]+=y*.45**k
    S(t0,np.tanh(z*2)*.6,g)
def birds(t0,t1,g=.1):
    q=t0
    while q<t1: S(q,gsine(3200,4300,.09)*env(.09,.01,.04),g,rng.uniform(-.7,.7)); S(q+.12,gsine(4100,3300,.08)*env(.08,.01,.04),g*.9); q+=rng.uniform(.5,1.3)
def load_l():
    x,sr=sf.read('vo45/laugh.wav'); x=x if x.ndim==1 else x.mean(axis=1); x=signal.resample(x,int(len(x)*SR/sr)); return x/np.abs(x).max()*.6
for z in [(0,25.6,[36.7,55,73.4],.16,520),(25.4,48.3,[41.2,49,61.7],.14,500),(48.1,74.7,[43.6,51.9,65.4],.14,480),(74.5,103,[38.9,46.2,58.3],.17,560),(115.4,130.3,[36.7,43.6,55],.14,560),(130.1,159.6,[38.9,49,58.3],.13,500),(159.5,183.7,[34.6,41.2,51.9],.17,640),(205.4,218.1,[34.6,38.9,51.9],.17,600),(217.9,240.9,[36.7,46.2,55],.14,560),(242.9,269.7,[34.6,41.2,51.9],.18,640),(269.5,283.5,[36.7,55,73.4],.15,620)]: drone(*z)
def rv_(x): return x[::-1].copy()
def wj(t,g=.5,p=0,r=1.0):
    x,sr=sf.read('vo45/wj.wav'); x=x if x.ndim==1 else x.mean(axis=1); x=signal.resample(x,int(len(x)*SR/sr/r)); f,tt,Z=signal.stft(x,SR,nperseg=1024,noverlap=768); M=np.abs(Z); M=signal.convolve(M,np.ones((7,1))/7,'same')*np.interp(f,[0,250,700,9000],[0,.15,1,1.6])[:,None]
    y=signal.istft(M*np.exp(1j*rng.uniform(0,6.283,M.shape)),SR,nperseg=1024,noverlap=768)[1]; S(t,y/np.abs(y).max()*.6,g,p)
def piano(t0,ns,dt,g=.2,oct_=1.0):
    for i,f in enumerate(ns):
        if f:
            d=2.6; t=tarr(d); x=sum(a*np.sin(2*np.pi*f*oct_*m*t*(1+.0004*m*m))*np.exp(-t*(1.1+.55*m)) for m,a in ((1,1),(2,.5),(3,.24),(4,.13),(5,.07)))
            x*=np.minimum(1,t/.004); x[:int(.01*SR)]+=lp(noise(.01),1800)*.12; place(MUS,x,t0+i*dt,g,(i%5-2)*.08)
def padM(t0,d,chs,g):      # chord progression on soft strings
    n=len(chs); q=d/n
    for i,c in enumerate(chs): strings(t0+i*q-.25,q+1.0,c,g)
Dm,Bb,F_,C_,Gm,A_=[146.8,174.6,220],[116.5,146.8,174.6],[130.8,174.6,220],[130.8,164.8,196],[98,146.8,196],[110,138.6,164.8]
D_,G_,Am=[146.8,185,220],[98,146.8,196,246.9],[110,146.8,185]
# 1 prologue
waves(0,25.6,.32); wind(0,25.6,.1); tk(.6,25,.06,.16,.5); tune(.6,14,.46,.2); padM(.5,22.5,[Dm,Bb,Gm,A_,Dm],.13); laugh(5.4,.16); laugh(13.2,.2); [S(1.0+q,creak(1,1),.28,p) for q,p in ((2.2,-.4),(7.0,.3))]; S(11.4,rumble(2.4,1),.4)
[S(15.1+i*.75+j*.05,bell(f,1.0,1),.1) for i in range(4) for j,f in enumerate((1397,1175,988))]; S(23.2,impact(1.7,2.6,58,18),.95); S(23.25,church_bell(1),.7); choir(23.1,2.6,[146.8,220,293.7],.22); swell(21.6,1.6,[73.4,110,146.8],.35)
# 2 cabin
waves(25.7,48.2,.14); [S(t,creak(1.1,1),.28,p) for t,p in ((26.6,-.5),(33.0,.4),(39.9,-.3),(47.0,.3))]; steps(25.7,6,.24,.35); padM(27,12,[Dm,Bb,Gm],.09); page(36.95,.7); stitch(37.3,16,.13,.22); piano(39.7,[587,0,440,0,349,0,293.7],.42,.2); violin(40,3,294,.05); wind(43,48.2,.2); S(43.5,whisper(3,1),.3); violin(43.3,3.4,311,.07); swell(45.4,1.4,[69.3,73.4,103.8],.3); S(46.75,impact(1.4,2,62,18),.6)
# 3 forest
[S(48.3+i*.37,bell(rng.uniform(1800,2600),.5,1),.035,rng.uniform(-.7,.7)) for i in range(20)]; tune(48.4,14,.46,.2,.006); wind(48.2,58.8,.08); S(55.0,swell and bell(880,1.2,1),.1); kill(59.05,60.3); hb(60.4,4,.85,.45); violin(60.3,2.4,311,.06)
S(65.2,ripple(1.6,1),.3); [S(65.3+i*.16,bell(f,1.2,1),.13) for i,f in enumerate((587,698,880,1047,1175,1397,1760))]; choir(65.2,4.0,[146.8,174.6,220],.13); S(68.55,church_bell(1),.5); tune(69.4,6,.46,.17,.01)
for q,g in ((72.3,.6),(72.36,.45),(72.42,.4)): laugh(q,g)
S(73.6,whisper(1,1),.2)
# 4 crocodile
waves(74.6,103,.4); tk(74.7,92.6,.4,.5,.5); S(76.3,groan(1.8,1),.4); [S(74.7+i*.5,impact(.5,.5,80,34),.25) for i in range(35)]; steps(74.8,7,.28,.3); padM(76,16,[Dm,Gm,Bb,A_],.09); S(83.2,whoosh(1.4,200,4000,1),.4); choir(83.3,3.6,[146.8,220,293.7],.14)
S(92.7,whoosh(2.1,200,900,1),.5); S(92.9,whisper(2,1),.3); laugh(94.0,.25); S(95.0,impact(1.4,2,62,18),.7); taiko(97.1,99.3,.2,.4); steps(97.1,14,.15,.5); [S(99.85+i*.42,church_bell(1),.75) for i in range(3)]; S(100.95,whoosh(1.4,200,6000,1),.7); S(101.1,ripple(2,1),.5); choir(101,4.4,[220,293.7,370],.24); swell(103,2.5,[73.4,110,146.8,220],.45)
# 5 false escape
birds(106,111,.07); piano(106.0,[587,740,880,740,587,740,880,988],.42,.17); S(108.6,bell(1175,1.4,1),.15); [ (S(t,knock(1),1.1),S(t,thud(1,.4),.6)) for t in (111.35,111.8,112.25)]; S(112.8,impact(1.5,2.2,60,18),.7); violin(112.8,2.7,311,.07); tune(113,6,.46,.12,.02)
steps(115.5,13,.15,.42); wind(115.4,122,.22); buzz_=buzz(6,100,1,0); S(115.6,buzz_,.025); S(118.2,church_bell(1),.75); S(118.25,impact(1,1.6,66,20),.4); S(120.2,whoosh(.5,300,1500,1),.35); S(120.65,impact(1.6,2.2,60,16),.9); violin(120.65,1.4,440,.08); kill(122.1,122.42)
J=122.45; K=124.05; S(J,scream(1.1,1),.35); S(J,impact(2,2.4,58,16),1.3); S(J,bang_glass(1),1.2); dlaugh(J+.15,.8,.8); [violin(J,1.5,f,.12) for f in (440,466,494)]; hb(124.2,3,.85,.5); choir(126.8,3.4,[146.8,174.6,207.7],.13); S(126.9,whoosh(1.4,1500,150,1),.45); S(127.2,whisper(2.4,1),.25)
# 6 bookstore
S(130.3,bell(1568,1.2,1),.18); steps(130.9,13,.17,.38); [page(133.25+i*.34,.75) for i in range(4)]; [S(133.35+i*.34,thud(1,.3),.3) for i in range(4)]; piano(133.6,[293.7,0,349,0,440,0,415,0,349,0,293.7,0,277,0,220,0]*3,.46,.17); padM(135.9,17,[Dm,Bb,Gm,A_,Dm],.1); tk(138.2,141,.15,.25,.5); page(145.3,.8); S(145.5,whoosh(1.3,200,1200,1),.4); page(148.5,.8); S(149.8,ripple(1.6,1),.25)
S(153.1,ripple(2.4,1),.4); waves(153.1,159.6,.35); [S(153.3+i*.1,bell(f,1.4,1),.15) for i,f in enumerate((880,1047,1245))]; choir(153.3,6,[220,261.6,329.6],.13); S(158.0,whoosh(1.5,250,6000,1),.7); swell(157.6,1.9,[73.4,110,146.8,220],.45); S(158.1,ripple(1.4,1),.5)
# 7 return
S(159.6,impact(1.4,2,62,18),.6); waves(159.6,183.6,.3); steps(159.9,5,.22,.35); S(161.3,impact(1.7,2.2,66,20),.95); [S(161.3+i*.08,bell(f,1.6,1),.18) for i,f in enumerate((587,740,880,1175,1480))]; taiko(163.0,173.2,.6,.26); padM(163,10,[Dm,Bb,Gm,A_],.13); [S(t,creak(1,1),.3,p) for t,p in ((163.6,-.4),(170.7,.3))]
S(173.4,rumble(3,1),.5); S(173.6,whisper(2.9,1),.35,.4); choir(173.4,3.3,[138.6,164.8,196],.13); S(176.9,impact(1.2,1.4,80,24),.6); tune(177,10,.46,.13,.016); kill(181.75,181.85); S(181.85,impact(1.8,2.4,58,16),.95); hb(182.0,2,.8,.6)
# 8 the past
S(183.6,whoosh(.8,300,5000,1),.4); waves(183.8,193.2,.24); birds(184.5,193,.05); piano(184.2,[440,0,587,0,698,0,587,0,440,0,349,0,392,0,466,0,440],.48,.17); padM(184,21.5,[Dm,Bb,F_,C_,Gm,Dm],.11); tk(193.3,196.3,.12,.2,.5); S(194.9,church_bell(1),.4); laugh(196.8,.22); laugh(198.0,.18); steps(196.2,8,.18,.22); S(200.35,impact(1.4,2,62,18),.65); violin(200.4,2,294,.06)
S(205.75,rumble(2.9,1),.8); S(205.8,groan(1.6,1),.4); swell(205.7,2.7,[69.3,73.4,103.8],.45); tk(205.7,208.5,.35,.7,.25); [S(209.0+i*.13,bell(1600-i*70,.9,1),.1) for i in range(12)]; S(208.6,ripple(2.8,1),.3); violin(208.6,3.0,220,.07); S(211.7,impact(1.3,2,60,18),.6); padM(214,4,[Gm,Dm],.13)
# 9 inside the tower
S(218.0,creak(1.4,1),.45); steps(218.1,7,.24,.4); tk(218,235.9,.22,.4,.5); [S(218+i*1.0,clunk(.6),.18,(-1)**i*.4) for i in range(18)]; choir(219,8.4,[220,293.7,349.2],.12); [S(224.0+i*.28,bell(f,1.5,1),.09,(i%3-1)*.4) for i,f in enumerate((880,1047,1175,1397,1175,1047,880,784,698,880,1047))]; laugh(225.4,.08); S(227.5,whoosh(2.8,150,500,1),.5); S(227.6,whisper(3,1),.35); piano(230.8,[587,0,740,0,880,0,740,0,587,0],.46,.18); padM(230.8,5,[D_,G_],.12)
tk(235.9,238.1,.6,.8,.22); [S(236+i*.2,rattle(.18,1),.22) for i in range(9)]; S(237.9,church_bell(1),.7); [S(238.55+i*.3,bell(f,1.6,1),.2) for i,f in enumerate((587,740,880,1175))]; strings(238.1,2.3,D_,.14); [S(t,zap(.08,1),.7) for t in (240.35,240.43,240.55)]; kill(240.62,241.0); S(241.05,rumble(1.2,1),.3); S(L('9d')-.05,impact(1.8,2.2,60,16),1.0); violin(241.7,1.6,466,.09); violin(241.7,1.6,440,.09)
# 10 his fear
taiko(243.4,254.4,.45,.34); tk(243.4,259.5,.3,.45,.45); swell(243.5,1.3,[69.3,73.4,103.8],.35); S(249.9,rumble(2.2,1),.5); [ (S(t,bell(f,2.0,1),.28),S(t,bell(f*1.5,1.6,1),.16)) for t,f in ((254.55,587),(256.2,698),(257.8,880))]; padM(254.5,5,[Dm,F_],.14)
S(259.5,rumble(5.2,1),1.0); [S(259.8+i*.16,thud(1,.4),.5,rng.uniform(-.7,.7)) for i in range(8)]; tk(259.5,264.4,.6,1.0,.18); swell(261.2,2.9,[69.3,73.4,103.8,155.6],.6); choir(261.2,3.0,[138.6,146.8,207.7],.22); S(261.6,groan(2.2,1),.6); dlaugh(262.3,.55,.7); S(262.85,impact(1.8,2.4,56,16),.95); kill(264.35,264.95); piano(265.2,[587,0,440,0,349,0,293.7],.62,.15); violin(267.4,2.2,294,.06)
# 11 last adventure
padM(269.6,14,[Dm,Bb,F_,C_],.14); page(270.1,.7); [S(271.4+i*.1,bell(f,1.2,1),.11) for i,f in enumerate((587,698,880,1047,1175,1397,1568,1760)*2)]; waves(273.4,276,.35); S(273.6,groan(1.5,1),.35); tk(273.4,276.9,.55,.8,.5); [S(276.95+i*.45,church_bell(1),.95) for i in range(3)]; S(278.3,rv_(rumble(2,1)),.7); S(278.4,whoosh(1.7,3000,200,1),.6); S(280.1,bell(587,2.4,1),.25)
S(280.9,whoosh(2,300,6000,1),.55); [S(280.9+i*.07,bell(rng.choice([587,740,880,1175,1480,1760]),1.4,1),.1,rng.uniform(-.7,.7)) for i in range(32)]; padM(280.8,20.8,[D_,G_,D_,Am,Bb,F_,G_,D_],.17); choir(280.9,5.5,[293.7,370,440],.17); laugh(287.4,.14); steps(286.4,10,.22,.22); piano(291.4,[587,0,740,0,880,0,1175,0,988,0,880,0,740,0,880,0,1175],.4,.17); S(297.0,bell(1175,2.4,1),.25); swell(296.2,2.2,[146.8,185,220,293.7],.35); choir(298.2,3.8,[293.7,370,440,587],.3); [S(298.6+i*.1,bell(rng.choice([880,1175,1480,1760]),1.2,1),.08,rng.uniform(-.7,.7)) for i in range(26)]
# 12 goodbye
birds(302.2,322,.07); PN=[587,740,880,740,988,880,740,659, 587,740,880,1175,988,880,740,0]; piano(302.6,PN*3,.52,.15); piano(302.6,[146.8,0,220,0,98,0,146.8,0,146.8,0,220,0,110,0,164.8,0]*3,.52,.13); padM(303,20.5,[D_,G_,D_,Am,G_,D_],.08); [S(t,church_bell(1),g) for t,g in ((308.2,.4),(309.4,.4),(310.95,.8))]; S(308,ripple(2.6,1),.2); steps(319.8,11,.28,.18); laugh(306.4,.08)
waves(322.7,328.4,.34); tk(322.9,327.4,.2,.01,.5); piano(323.6,[880,0,740,0,587,0,440,0,587],.5,.15); S(328.0,bell(587,3,1),.2); piano(328.1,[293.7,440,587],.12,.13)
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
    x=load_mono(f'vo45/{name}.wav')
    x=hp(x,75,2); x=peq(x,3000,3.0,.9); x=peq(x,220,1.5,.8); x=lp(x,9500,2)
    w=TM['w'][name]
    if w=='P' and name in ('3c','8d','9d','10a','10c'):
        n=len(x); d=int(.021*SR); x=x+.22*np.pad(x,(d,0))[:n]*np.sin(2*np.pi*31*np.arange(n)/SR)    # papery double
    if name in ('2e','7d'):
        f,tt,Z=signal.stft(x,SR,nperseg=1024,noverlap=768); M=np.abs(Z); M=signal.convolve(M,np.ones((7,1))/7,'same'); M*=np.interp(f,[0,250,700,9000],[0,.15,1,1.6])[:,None]
        _,y=signal.istft(M*np.exp(1j*rng.uniform(0,6.283,M.shape)),SR,nperseg=1024,noverlap=768); y=y[:len(x)] if len(y)>=len(x) else np.pad(y,(0,len(x)-len(y))); x=norm_rms(y,.08)+norm_rms(x,.045); q=int(.19*SR); x=x+.5*np.pad(x,(q,0))[:len(x)]
    x=comp(norm_rms(x,.089),-24,2.6)
    return norm_rms(x,.097 if w in 'HL' else .092)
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
VOXs=bus(); [place(VOXs,voice_line(k),Ls[k],1.0,0) for k in Ls if TM['w'][k]=='P']
VOXr=reverb(VOXd,.05,.7,7000)+(reverb(VOXs,.45,1.8,4200)-VOXs*.775)*.45     # cold room on the visitor only
MUSr=reverb(MUS,.3,2.4,3000); SFXr=reverb(SFX,.22,1.6,4500)
# voice envelope for ducking
HOP=512; nfr=N//HOP
vm=np.abs(VOXr[:nfr*HOP].mean(axis=1)).reshape(nfr,HOP)
vdb=dbf(np.sqrt((vm**2).mean(axis=1)))
BG=MUSr*.7+SFXr*.8
bm=BG[:nfr*HOP].mean(axis=1).reshape(nfr,HOP); bdb=dbf(np.sqrt((bm**2).mean(axis=1)))
tfr=np.arange(nfr)*HOP/SR
margin=np.full(nfr,15.0); margin[(tfr>300)]=13.0
want=np.where(vdb>-52,np.minimum(0,vdb-margin-bdb),0.0)
STING=[23.2,46.75,59,68.55,72.3,95.0,99.85,100.27,100.69,111.35,111.8,112.25,112.8,118.2,120.65,161.3,176.9,181.85,200.35,211.7,237.9,241.65,262.85,276.95,277.4,277.85,298.4,299.5,310.95]
#[.4,2.4,20.0,20.55,21.1,31.05,41.4,E('2f')+.55,56.6,59.16,L('4h')-.6,J1,J1+1.07,E('6a')+1.95,156.3,E('7c')+.85,200.3,L('9e')-.05,E('9g')+1.34,270.8,271.35,271.9,278.65,E('11b')+1.51,j,302.6,303.15,303.7]
ceil=np.full(nfr,-27.0)
for t in STING: m=(tfr>=t-.05)&(tfr<t+1.2); ceil[m]=-17.0
ceil[(tfr>=J-.02)&(tfr<K)]=-10.0; ceil[(tfr>=281)&(tfr<301.8)]=-23.0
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
i0=int(330.9*SR); out[i0:]=0
out*=.9/np.abs(out).max()
rv=lambda B,a,b: dbf(np.sqrt((B[int(a*SR):int(b*SR)]**2).mean()))
lo=[(k,round(rv(VOXr,Ls[k],Ls[k]+Ds[k])-rv(BGd,Ls[k],Ls[k]+Ds[k]),1)) for k in Ls]
print('voice minus bg dB, lowest:',sorted(lo,key=lambda x:x[1])[:6]); print('gap level',round(rv(BGd,65,69),1),round(rv(BGd,280.9,283.8),1),'peak',np.abs(out).max())
sf.write('mix45.wav',out[:int(TM['total']*SR)],SR,subtype='PCM_16'); print('ok')
