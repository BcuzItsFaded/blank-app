"""(Part 2) Procedural score + SFX + Kokoro narration mix for 'The Last Launch' (all times are seconds on the animation timeline)."""
import json, sys
import numpy as np, soundfile as sf
from scipy import signal

SR = 44100
DUR = 174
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
TM=_j.load(open('vo40/timing.json')); Ls=TM['l']; Ds=TM['d']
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
    x=sf.read('vo40/laugh.wav')[0]; S(t,x/np.abs(x).max()*.5,g)
def bong(t,g=.6): S(t,church_bell(1),g)
drone(0,21,[49,58.3],.13,480,1,1); drone(20,45,[46.2,55],.15,520); drone(44,65,[41.2,43.6,61.7],.2,560); drone(64,82,[43.6,51.9,65.4],.18,600); drone(81,107,[38.9,46.2,55],.17,550); drone(106.5,127,[36.7,43.6,55],.22,650); drone(131,134.6,[55,82.4],.08,500); drone(152,166.2,[36.7,38.9,58.3],.25,700)
rain(0,33.4,.06); rain(33.4,45,.02)
# 1
S(.35,thunder(3.5,1),.9); S(.3,impact(1.6,2,70,18),.7); box(1.0,7,.42,.2); S(2.5,thunder(2.5,1),.5)
for t in (5.0,5.55,6.1): knk(t,1.1)
S(4.5,thunder(2,1),.3); steps(7.25,4,.25,.4); S(8.4,creak(1.0,1),.6); S(9.2,thunder(3,1),.7); wind(8.6,12.4,.12); hb(10.6,3,.6,.5)
S(12.4,zap(.1,1),.5); S(12.7,zap(.08,1),.5); S(13.25,impact(1.6,2.4,68,18),1.0); violin(13.25,1.2,311,.12); box(15.0,10,.5,.15,.02); hb(18.6,3,.7,.45); box(20.9,3,.4,.2,.03)
# 2
a=E('2a')+.35; b=E('2b')+.4; c=b+4.1; e=c+3.6; g=L('2c')-1.9
S(a+.5,whoosh(1,300,1500,1),.35); S(a+1.5,thud(1,.4),.9); S(a+1.55,bell(740,1.2,1),.3)
S(b+.35,clunk(1),.6); S(b+.4,creak(1,1),.6); swell(b+1.2,2.8,[55,58.3,82.4],.35); violin(b+1.3,2.4,370,.1)
S(c+1.1,whoosh(.9,3000,120,1),.55); hb(c+1.4,4,.55,.55); S(c+1.8,rumble(1.8,1),.3)
S(e+.5,creak(1.6,1),.5); S(e+.5,scrape(1.2,1),.25); [S(e+2+i*.17,squelch(1),.4) for i in range(6)]; ghost(e+1.8,2.6,.3); box(e+.6,8,.4,.18,.03)
for i in range(3): S(g+.15+i*.32,squelch(1),.7); S(g+.2+i*.32,pluck([330,277,392][i],.5),.4)
S(E('2c')+.05,bell(415,1.6,1),.3)
# 3
t=S1[2]; S(t+.35,clunk(1),.9); S(t+.35,impact(1.2,1.8,75,20),.7); a=E('3a')+.3; steps(a,17,.15,.6); steps(a+.08,15,.17,.5); b=a+2.6; taiko(a,b+.6,.3,.35)
S(b+1.1,creak(.8,1),.4); S(b+1.85,clunk(1),.6); c=b+2.6; tick(b+.3,E('3e')+.2,.5,.25); g0=E('3e')+.35
[S(c+i*.25,squelch(.6),.35) for i in range(int((g0-c)/.25))]; [S(c+.95+i*.9,drip(1),.5) for i in range(5)]; violin(c,g0-c,277,.08)
kill(g0+.1,g0+1.6); hb(g0+1.7,5,.62,.75); t1=L('3c')-.55; S(t1-1.2,inhale(1.1,1),.35); violin(t1,1.5,466,.13); violin(t1,1.5,494,.12); S(t1,impact(1.5,1.8,72,20),.85)
# 4
t=S1[3]; slam(t+.05,1.4); S(t+.05,scream(.5,1),.2); steps(t+.95,5,.15,.6); S(t+1.9,creak(.5,1),.6); S(t+2.0,whoosh(.5,500,3000,1),.35); page(t+2.2,.4); page(t+3.0,.3); ghost(t+2.2,1.8,.25)
b=t+4.1; [S(b+i*.8,drip(1),.6) for i in range(9)]; bang=L('4a'); S(bang,bang_glass(1),.7); S(bang+.45,bang_glass(1),.7); S(bang-.4,bang_glass(1),.4)
c=E('4a')+.4; S(c+.9,ripple(1.2,1),.4); hb(c+.6,3,.5,.6); S(c+1.75,impact(1.4,1.8,70,20),.9); violin(c+1.75,1.5,440,.13); violin(c+1.75,1.5,466,.11); swell(c+3.3,3,[43.6,46.2,65.4],.3); box(c+4.4,8,.45,.12,.03)
# 5
t=S1[4]; S(t+.15,squelch(1),.6); S(t+.1,whoosh(1.2,2500,90,1),.6); a=t+1.5; tick(a,a+1.0,.25,.45); tick(a+1.0,a+1.85,.12,.5); S(a+.2,rumble(1.8,1),.35); bong(a+1.9,.9); S(a+1.9,impact(1.3,2,70,20),.7); kill(a+1.5,a+1.86)
b=a+3.2; steps(b,6,.26,.35); S(b+.2,creak(.8,1),.3); c=b+3.4; ghost(c-1.2,3,.22); p0=c+2; p3=L('5a')-.5; dt=(p3-p0)/3; page(c+.1,.6)
for i in range(3): page(p0+i*dt,.8)
page(p3,.6); box(c+.3,13,.52,.14,.008); swell(p0+2*dt,dt,[41.2,49,61.7],.25)
stitch(L('5a'),26,.15,.12); f1=E('5a')+.35
for i in range(18): page(f1+.15+(i*3%11)*.16,.4)
swell(f1,3,[38.9,41.2,58.3],.4); S(L('5b')-.15,impact(1.4,1.8,70,18),.8)
# 6
t=S1[5]; steps(t+.05,7,.28,.4); S(t+.35,zap(.08,1),.4); S(t+.9,zap(.08,1),.4); box(t+1.2,8,.5,.16,.03); hb(E('6a')+.2,3,.6,.45); page(L('6b')-.4,.6); choir(L('6b'),D('6b'),[220,277.2,329.6],.12)
n=E('6b')+.25; S(n+.7,whoosh(.4,1500,120,1),.5); S(n+.72,impact(1.2,1.5,62,18),.7); [S(n+1.0+i*.2,rattle(.18,1),.2) for i in range(9)]; swell(L('6d')-.4,2.8,[73.4,87.3,110],.4)
# 7
t=S1[6]; slam(t+.45,1.2); S(t+.45,bell(880,2,1),.3); a=t+1.0; page(a+.4,.9)
for i in range(8): page(a+.55+abs(i-3.5)*.16+.3,.8); S(a+.7+abs(i-3.5)*.2+i*.03,bp(noise(.25),500,4000)*env(.25,.01,.1),.4)
S(a+.4,whoosh(2.4,200,5000,1),.7); S(a+1.0,groan(1.6,1),.5); S(a+.6,rumble(2.4,1),.5); S(a+2.5,whoosh(.8,5000,200,1),.5)
b=a+3.7; S(b+.65,whoosh(.7,400,6000,1),.5); mbox(b+.7,[523,659,784,1046],.12,.3); [page(b+.7+i*.12,.35) for i in range(7)]
c=b+3.5; choir(c-.4,5,[261.6,329.6,392],.2); mbox(c+.3,[784,659,880,784],.45,.18); tick(c+.8,L('7b')-.3,.5,.28); S(c+1.5,creak(.8,1),.35)
for q in (c+1.0,c+1.3,c+2.6,c+2.9,E('7a')+1.0,E('7a')+1.25,E('7b')+1.0): S(q,gsine(3200,4300,.09)*env(.09,.01,.04),.10); S(q+.12,gsine(4100,3300,.08)*env(.08,.01,.04),.09)
# 8
t=S1[7]; steps(t+.05,8,.24,.4); tick(t,t+5.3,.5,.3); S(t+2.5,creak(.4,1),.35); S(t+2.93,clunk(1),.9); a=t+3.4; box(a+1.7,8,.5,.16,.03); swell(a+1.8,3.7,[49,51.9,73.4],.4); violin(a+3.0,2.5,311,.1)
b=t+8.9; S(b+1.1,thud(1,.4),1.0); S(b+1.1,impact(1.2,1.6,70,20),.7); laugh(b+1.5,.35); c=b+2.9; S(c+.4,creak(2,1),.55); S(c+.4,scrape(1.6,1),.25); ghost(c+1.8,2.5,.3); hb(c+2.4,3,.6,.6)
j=E('8a')+.55; kill(j-.32,j-.02); S(j,impact(2.4,2,72,18),1.5); S(j,scream(.95,1),.55); S(j,clang(1,1),.5); violin(j,.9,622,.25); violin(j,.9,659,.25); violin(j,.9,880,.2); laugh(j+.05,.5); k=j+.95; kill(k,k+.35)
mbox(k+.5,[587,698,880,831,698],.45,.34,0,.01)
# cat sounds
def purr(d,g=1.0):
    t=tarr(d); f=23+2.5*np.sin(2*np.pi*.45*t); ph=2*np.pi*np.cumsum(f)/SR
    x=(lp(noise(d),520,2)*2.2+.5*bp(noise(d),90,240))*(np.maximum(0,np.sin(ph))**1.6)*(.65+.35*np.sin(2*np.pi*.45*t)); x+=.25*np.sin(ph*3)*np.maximum(0,np.sin(ph))
    return x*np.interp(t,[0,min(.5,d/3),d-min(.4,d/3),d],[0,1,1,0])*g
def chiss(d,g=1.0):
    t=tarr(d); return bp(noise(d),2200,8500)*np.interp(t,[0,.05,.25*d,d],[0,1,.8,0])*(.8+.2*np.sin(2*np.pi*31*t))*g
S(13.5,purr(1.1),.6); S(E('1b')+.3,purr(1.7),.6); S(E('2a')+.4,purr(1.7),.5); S(E('2c')+.1,purr(1.6),.6); S(S1[2]+.5,purr(1.2),.5)
S(L('3c')-2.0,purr(1.7),.8); S(L('4b')-1.6,purr(1.5),.55); S(L('5b')-1.0,purr(.9),.5); S(S1[5]+1.6,purr(3.2),.6); S(L('6c')-1.0,chiss(.75),.45); S(S1[7]+6.6,purr(2.0),.5); S(j,chiss(.9),.8)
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
    x=load_mono(f'vo40/{name}.wav')
    x=hp(x,75,2); x=peq(x,3000,3.0,.9); x=peq(x,220,1.5,.8); x=lp(x,9500,2)
    w=TM['w'][name]
    if w=='V':
        n=len(x); d=int(.021*SR); x=x+.22*np.pad(x,(d,0))[:n]*np.sin(2*np.pi*31*np.arange(n)/SR)    # papery double
    if name in ('3c','8a'):
        f,tt,Z=signal.stft(x,SR,nperseg=1024,noverlap=768); M=np.abs(Z); M=signal.convolve(M,np.ones((7,1))/7,'same'); M*=np.interp(f,[0,250,700,9000],[0,.15,1,1.6])[:,None]
        _,y=signal.istft(M*np.exp(1j*rng.uniform(0,6.283,M.shape)),SR,nperseg=1024,noverlap=768); y=y[:len(x)] if len(y)>=len(x) else np.pad(y,(0,len(x)-len(y))); x=norm_rms(y,.09)+norm_rms(x,.03)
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
STING=[.3,2.5,5.0,5.55,6.1,9.2,13.25,S1[2]+.35,Ls['3c']-.55,S1[3]+.05,E('4a')+2.15,S1[4]+3.4,E('6b')+.95,S1[6]+.45,S1[7]+10,j]
ceil=np.full(nfr,-27.0)
for t in STING: m=(tfr>=t-.05)&(tfr<t+1.2); ceil[m]=-17.0
ceil[(tfr>=j-.02)&(tfr<k)]=-10.0; ceil[(tfr>=k+.4)]=-22.0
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
i0=int((j+3.7)*SR); out[i0:]=0
out*=.9/np.abs(out).max()
rv=lambda B,a,b: dbf(np.sqrt((B[int(a*SR):int(b*SR)]**2).mean()))
lo=[(k,round(rv(VOXr,Ls[k],Ls[k]+Ds[k])-rv(BGd,Ls[k],Ls[k]+Ds[k]),1)) for k in Ls]
print('voice minus bg dB, lowest:',sorted(lo,key=lambda x:x[1])[:6]); print('gap level',round(rv(BGd,2,3.8),1),round(rv(BGd,147.7,149),1),'peak',np.abs(out).max())
sf.write('mix41.wav',out[:int(TM['total']*SR)],SR,subtype='PCM_16'); print('ok')
