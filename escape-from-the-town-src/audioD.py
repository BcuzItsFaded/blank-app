"""(Part 2) Procedural score + SFX + Kokoro narration mix for 'The Last Launch' (all times are seconds on the animation timeline)."""
import json, sys
import numpy as np, soundfile as sf
from scipy import signal

SR = 44100
DUR = 184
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
TM=_j.load(open('../dz/tm.json')); Ls=TM['l']; Ds=TM['d']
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
SC_=[0]*20; L=lambda k: Ls[k]
def groan(d=1.6,g=1.): t=tarr(d); f=90+25*np.sin(2*np.pi*1.3*t); x=signal.sawtooth(2*np.pi*np.cumsum(f)/SR); return bp(x,120,900)*np.interp(t,[0,.3,d-.5,d],[0,1,1,0])*g
def caw(g=1.):
    d=.38; t=tarr(d); f=720-320*t/d+40*np.sin(2*np.pi*18*t); x=signal.sawtooth(2*np.pi*np.cumsum(f)/SR); return bp(x,450,2800)*env(d,.01,.3)*g
def squelch(g=1.): return mixn(lp(noise(.3),1100,2)*env(.3,.004,.2),sine(70,.3)*env(.3,.002,.12)*.8,hp(noise(.12),2500)*env(.12,.001,.05)*.3)*g
def drip(g=1.): return mixn(sine(1400,.08)*env(.08,.001,.04),sine(900,.1)*env(.1,.002,.06)*.5)*g
def chain(g=1.): return mixn(hp(noise(.35),3000)*env(.35,.001,.12)*.6,bp(noise(.3),1500,4000)*env(.3,.002,.1))*g
def scratchq(g=1.): return bp(noise(.1),2500,7000)*env(.1,.003,.06)*g
def bone(g=1.): return (hp(noise(.08),1500)*env(.08,.0005,.03)+sine(300,.08)*env(.08,.001,.04)*.5)*g

SC_=[0]; D=lambda k: Ds[k]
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


E=E_; S1=[0]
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

S0=[0]*20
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
def piano(t0,ns,dt,g=.2,oct_=1.0):
    for i,f in enumerate(ns):
        if f:
            d=2.6; t=tarr(d); x=sum(a*np.sin(2*np.pi*f*oct_*m*t*(1+.0004*m*m))*np.exp(-t*(1.1+.55*m)) for m,a in ((1,1),(2,.5),(3,.24),(4,.13),(5,.07)))
            x*=np.minimum(1,t/.004); x[:int(.01*SR)]+=lp(noise(.01),1800)*.12; place(MUS,x,t0+i*dt,g,(i%5-2)*.08)
def padM(t0,d,chs,g):      # chord progression on soft strings
    n=len(chs); q=d/n
    for i,c in enumerate(chs): strings(t0+i*q-.25,q+1.0,c,g)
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
WH={k:v[0] for k,v in _j.load(open('voD/raw.json')).items()}
TM=_j.load(open('../dz/tm.json')); Q=TM['m']; At=lambda n,o=0.: Q[n]+o
def rp(): return rng.uniform(-.6,.6)
def crk(t,g=.4,d=1.1): S(t,creak(d,1),g,rp())
A3,B3,C4,D4,E4,F4,Gs4,A4,B4,C5,D5,Ds5,E5,F5,Gs5,A5=220,246.9,261.6,293.7,329.6,349.2,415.3,440,493.9,523.3,587.3,622.3,659.3,698.5,830.6,880
G3,G4,F3,G5,E3=196,392,174.6,784,164.8
MEL=[(G4,E5,D5),(C5,0,G4),(A4,F5,E5),(D5,0,0),(B4,D5,F5),(E5,C5,G4),(A4,B4,D5),(C5,0,0),(E5,G5,E5),(F5,D5,0),(D5,F5,D5),(E5,C5,0),(A4,C5,F5),(E5,D5,B4),(C5,G4,E5),(C5,0,0)]
CH_=[(130.8,E4,G4),(130.8,E4,G4),(F3,A3,C4),(G3,B3,D4),(G3,B3,F4),(130.8,E4,G4),(G3,B3,F4),(130.8,E4,G4)]*2
def pipe(f,d,det=0):
    t=tarr(d); w=1+.006*np.sin(2*np.pi*5.2*t+rng.uniform(0,6))+det*np.sin(2*np.pi*.7*t); ph=2*np.pi*np.cumsum(f*w)/SR
    x=np.sin(ph)+.38*np.sin(2*ph)+.2*np.sin(3*ph)+.07*np.sin(5*ph)+.05*bp(noise(d),1500,5000); return x*np.interp(t,[0,.02,d*.75,d],[0,1,.8,0])*.35
def waltz(t0,t1,beat=.36,g=.2,det=.004,start=0,bus_=None):
    n=0; t=t0
    while t<t1-.05:
        b=(start+n//3)%16; k=n%3; f=MEL[b][k]; B=MUS if bus_ is None else bus_
        if f: place(B,pipe(f,beat*(1.8 if k==1 and MEL[b][2]==0 else 1.0),det),t,g,.15); place(B,bell(f*2,.7,1),t,g*.22,.3)
        c=CH_[b]
        if k==0: place(B,pipe(c[0]*2 if c[0]<90 else c[0],beat*.9,det)+0,t,g*.8,-.2)
        else: [place(B,pipe(q,beat*.5,det),t,g*.3,-.25) for q in c[1:]]
        n+=1; t+=beat
def lights(t,g=.5): S(t,clunk(1),g); S(t+.03,buzz(.5,100,1,0)*env(.5,.01,.3),g*.4)
def kids(t0,d,g=.3,cut=True):
    x=np.zeros(int((d+1.2)*SR)); u=0.
    while u<d:
        n=rng.integers(4,8); base=rng.uniform(620,980)
        for i in range(n):
            dd=.13; t=tarr(dd); f=base*(1.18-.05*i)*(1+.12*np.sin(np.pi*t/dd)); ph=2*np.pi*np.cumsum(f)/SR; y=signal.sawtooth(ph)*.7+.3*np.sin(ph); y=bp(y,700,1500)+.6*bp(y,2200,3600)+.15*hp(noise(dd),3000); y*=env(dd,.012,.06)
            j=int((u+i*.17)*SR)
            if j+len(y)<len(x): x[j:j+len(y)]+=y
        u+=rng.uniform(.28,.6)
    x=x[:int(d*SR)]; x[-300:]*=np.linspace(1,0,300); S(t0,x,g)

def knock(t,g=.8): S(t,impact(.6,.35,150,60),g); S(t,clunk(1),g*.8)
def pourS(t0,d,g=.3):
    u=0
    while u<d: S(t0+u,hp(noise(.03),2500)*env(.03,.001,.02)+.4*click(1)[:int(.03*SR)] if len(click(1))>=int(.03*SR) else hp(noise(.03),2500)*env(.03,.001,.02),g*rng.uniform(.5,1),rng.uniform(-.25,.25)); u+=rng.uniform(.012,.04)
    x=bp(noise(d),1800,7000); x*=np.interp(np.arange(len(x))/SR,[0,.15,d-.2,d],[0,1,1,0]); S(t0,x,g*.12)
def ding(t,g=.4): S(t,bell(659.3,1.6,1),g); S(t+.42,bell(523.3,2.0,1),g)

def roarS(d,g=1.):   # stone warden: grinding rock + deep horn
    t=tarr(d); f=np.interp(t/d,[0,.18,.6,1],[52,96,82,40])*(1+.03*np.sin(2*np.pi*7*t)); p=2*np.pi*np.cumsum(f)/SR
    x=lp(signal.sawtooth(p)+.7*signal.sawtooth(p*1.503)+.5*np.sin(p*.5),900)+.8*bp(noise(d),90,700)*(1+.8*signal.square(2*np.pi*23*t))*.6
    x+=.5*bp(signal.sawtooth(p*4.02),500,1900); return np.tanh(x*1.3)*np.interp(t/d,[0,.12,.7,1],[0,1,.75,0])*g
def roarX(d,g=1.):   # the other one: glassy descending wail
    t=tarr(d); f=np.interp(t/d,[0,.15,.5,1],[340,620,410,150])*(1+.05*np.sin(2*np.pi*11*t)); p=2*np.pi*np.cumsum(f)/SR
    x=np.sin(p+2.2*np.sin(p*1.414))+.6*np.sin(p*.25+1.5*np.sin(p*.5))+.25*bp(noise(d),700,2600); return np.tanh(x)*np.interp(t/d,[0,.2,.6,1],[0,1,.7,0])*g
def stomp(t,g=.8): S(t,impact(1,2.0,58,18),g); S(t,lp(noise(.9),260)*env(.9,.004,.35),g*.6); S(t+.05,rattle(.7,1),g*.14)
def caral(t,n,f1,f2,p,g=.1):
    for i in range(n): S(t+i*.34,bp(signal.square(2*np.pi*(f1 if i%2 else f2)*tarr(.3)),400,2600)*fade(np.ones(int(.3*SR)),.01,.03),g,p)
def ringp(t,g=.16):
    for i in range(3): S(t+i*.16,bell(1318 if i%2 else 1046,.35,1),g)
def bark(t,f=420,g=.35,p=0): d=.17; q=tarr(d); S(t,np.tanh(3*bp(signal.sawtooth(2*np.pi*np.cumsum(np.interp(q/d,[0,.3,1],[f,f*1.5,f*.7]))/SR)+.7*noise(d),300,2200))*env(d,.008,.07),g,p)

def roarD(d,g=1.):   # spiked dinosaur: gravel growl under a tearing scream
    t=tarr(d); f=np.interp(t/d,[0,.12,.45,1],[70,150,118,48])*(1+.04*np.sin(2*np.pi*13*t)); p=2*np.pi*np.cumsum(f)/SR
    x=np.tanh(2.2*lp(signal.sawtooth(p)+.8*signal.sawtooth(p*.497),1300))*(1+.55*signal.square(2*np.pi*31*t))+.9*bp(noise(d),140,1100)
    x+=.55*np.interp(t/d,[0,.1,.5,1],[0,1,.7,0])*bp(signal.sawtooth(p*5.98)+.8*noise(d),900,3000); return np.tanh(x)*np.interp(t/d,[0,.08,.7,1],[0,1,.7,0])*g
def fireB(t,d,g=.8): S(t,np.tanh(2*(lp(noise(d),500)+.5*bp(noise(d),500,2400)+.4*np.sin(2*np.pi*46*tarr(d))))*np.interp(tarr(d),[0,.15,d-.4,d],[0,1,.85,0]),g); S(t,impact(1.4,2.4,70,18),g)
def charge(t,d,g=.3): q=tarr(d); S(t,(np.sin(2*np.pi*np.cumsum(np.interp(q/d,[0,1],[70,620]))/SR)+.5*signal.sawtooth(2*np.pi*np.cumsum(np.interp(q/d,[0,1],[35,310]))/SR))*(q/d)**1.6,g)
def crash(t,d=2.4,g=.7): S(t,lp(noise(d),900)*np.interp(tarr(d),[0,.2,d*.5,d],[0,1,.6,0]),g); S(t,rumble(d,1),g*.7); [S(t+rng.uniform(0,d*.7),impact(.7,.7,rng.uniform(90,190),40),g*.3,rp()) for _ in range(9)]; [S(t+rng.uniform(0,d*.7),glass(.4,1),g*.10,rp()) for _ in range(3)]
def sirn(t,d,g=.06,p=0): q=tarr(d); f=560+220*np.sin(2*np.pi*.28*q-1.5); S(t,bp(signal.sawtooth(2*np.pi*np.cumsum(f)/SR),350,1700)*np.interp(q,[0,.6,d-.6,d],[0,1,1,0]),g,p)
for z in [(At('shake'),At('rise'),[34.6,51.9,55],.12,460),(At('rise'),At('ramp'),[36.7,38.9,55],.14,520),(At('ramp'),At('exit'),[34.6,51.9,55],.11,440),(At('exit'),At('ctrl'),[32.7,34.6,49],.14,500),(At('ctrl'),At('abov'),[36.7,43.7,55],.13,520),(At('abov'),At('brid'),[34.6,36.7,51.9],.14,540),(At('brid'),At('dawn'),[36.7,55,65.4],.13,500),(At('sigs'),At('end'),[32.7,34.6,49],.15,540)]: drone(*z)
# 1
padM(0,1.9,[(130.8,164.8,196)],.06); [S(o,bell(2300+o*90,.2,1),.04) for o in (.4,.9,1.4)]; S(At('dinner',1.9),clunk(1),.7); S(At('dinner',1.9),buzz(.3,60,1,0),.3)
S(At('shake'),rumble(2.2,1),.7); S(At('shake'),rattle(1.9,1),.35); stomp(At('shake',.2),.7); S(At('boom',.5),impact(1.8,2.8,60,15),1.); S(At('boom',.5),thunder(2.4,1),.6); sirn(At('boom',1),9.5,.045,-.3)
[S(At('phal',o),np.sin(2*np.pi*853*tarr(.13))+np.sin(2*np.pi*960*tarr(.13)),.09) for o in (.0,.15)]; stomp(At('look',.7),.7); [stomp(At('rise',o),.95) for o in (.9,2.3)]; [S(At('rise',o),zap(.14,1),.5) for o in (1.6,1.9,2.1,2.4)]; S(At('rise',2.0),roarD(1.6),.75); choir(At('rise'),3.2,[73.4,77.8,110],.13)
S(At('foot',.2),whoosh(.6,900,90,1),.5); stomp(At('foot',.78),1.2); S(At('foot',.78),clang(1,1.4),.5); S(At('foot',.8),glass(.6,1),.3); taiko(At('keys'),At('flee'),.5,.35)
# 2
taiko(At('flee'),At('chrg'),.36,.32); crowd(At('flee'),At('tail'),8,.12); sirn(At('flee'),6,.05,.3); S(At('tail',.5),whoosh(1.6,120,700,1),.8); crash(At('tail',1.05),2,.8); stomp(At('tail',1.05),.9); crash(At('coll',.3),2.6,.85); S(At('block'),engine(2.3,50,54,1),.06); horn(At('block',1.95),.3,370,.08)
charge(At('chrg'),2.4,.32); [S(At('chrg',o),impact(1,1.2,80,24),.5) for o in (.35,.75,1.15,1.55)]; charge(At('duck'),1.6,.2); fireB(At('beam',.38),2.5,1.); crash(At('beam',1.2),2,.45); [S(At('black',.3+i*.2),clunk(1),.65) for i in range(6)]; S(At('black',1.4),impact(1.2,2.2,58,18),.5)
# 3
steps(At('ramp'),9,.24,.4); wind(At('ramp'),At('ug'),.14); stomp(At('ug',1.3),.65); [stomp(At('stomp',o),.9) for o in (.3,1.3)]; S(At('stomp',.3),rattle(1.4,1),.25); [S(At('tabl',.2+i*.5),beep(1),.05) for i in range(6)]; swell(At('reyf'),3,[55,58.3,82.4],.35)
# 4
steps(At('exit'),8,.26,.4); stomp(At('exit',1.2),.8); S(At('crack',.2),rumble(1.8,1),.6); [S(At('crack',o),bone(1),.8) for o in (.2,.5,.8,1.05,1.3)]; crk(At('crack',.4),.5,1.4); S(At('eyeh',.2),impact(1.3,2.6,60,17),.85); violin(At('eyeh',.3),3.2,311,.05)
[S(At('eyeh',o),lp(noise(1.5),420)*np.interp(tarr(1.5),[0,.6,1.5],[0,1,0]),.4) for o in (.5,2.0)]; hb(At('frz'),3,.6,.45); caral(At('alrm'),4,880,660,.2,.15); S(At('roar',.08),roarD(2.4),1.2); S(At('roar',.08),impact(1.5,2.4,64,18),.9); taiko(At('move'),At('ctrl'),.27,.5); S(At('move'),rumble(2,1),.5); crash(At('corr'),2.4,.5); steps(At('corr'),10,.24,.35); crash(At('pcol',.3),2.3,.95); stomp(At('pcol',1.2),1.)
# 5
S(At('ctrl'),buzz(18,120,1,0),.010); [S(At('ctrl',o),beep(1),.05) for o in (.3,.8,1.2,1.9)]; [S(At('core',2.4+i*.35),beep(1),.09) for i in range(5)]; tick(At('core'),At('mon'),.5,.2); [S(At('map',1+i*.33),bell(880+i*70,.3,1),.05) for i in range(6)]; stomp(At('mon',1.2),.8); S(At('mon'),staticN(.25,1),.08)
# 6
taiko(At('abov'),At('open'),.33,.4); stomp(At('abov',.5),1.); S(At('abov',.9),roarD(1.4)*.6,.4); [S(At('plt',.2+i*.3),impact(1,1,84+i*6,26),.55) for i in range(7)]; charge(At('plt'),2.6,.2); sirn(At('comp'),5.6,.04); [S(At('comp',i*.5),beep(1),.06) for i in range(11)]
charge(At('open',.3),2.5+1.9,.40); swell(At('open'),4.6,[69.3,73.4,103.8,110],.5); S(At('wind'),rumble(1.8,1),.7); steps(At('pasg'),6,.22,.4); S(At('pasg',.9),scrape(.7,1),.4); S(At('pasg',1.58),clang(1,1.6),.6); S(At('pasg',1.58),impact(1,1.6,64,20),.7)
S(At('xmit',.4),ripple(1.5,1),.4); [S(At('xmit',.4+i*.5),bell(587,1.4,1),.16) for i in range(4)]; S(At('shut',.2),whoosh(.9,1400,90,1),.6); S(At('shut',.7),impact(1.1,1.8,60,19),.6); crk(At('shut',1.2),.4,1.2); S(At('shut',1.2),roarD(1.2)*.4,.25)
# 7
S(At('brid'),engine(2.8,48,50,1),.08); steps(At('brid'),10,.27,.35); wind(At('brid'),At('dawn'),.13); [stomp(At('pass',o),1.-.1*i) for i,o in enumerate((.7,2.0))]; S(At('pass'),rumble(2.8,1),.4); padM(At('home'),8.5,[(73.4,87.3,110),(65.4,98,130.8)],.10); waves(At('gone'),At('dawn',.5),.12); S(At('gone',.8),roarD(1.7)*.5,.22); stomp(At('gone',.6),.4)
# 8
birds(At('dawn',.6),At('tv',1),.05); padM(At('dawn',.3),7,[(130.8,164.8,196),(110,130.8,164.8)],.07); S(At('rlk',.7),beep(1),.10); hb(At('imp'),3,.6,.4); [S(At('sigs',o),beep(1),.13) for o in (.05,.6,1.1)]; [S(At('sigs',1.6+i*.08),beep(1),.07) for i in range(18)]; swell(At('sigs',.4),2.8,[69.3,73.4,103.8],.5)
# 9
S(At('cama'),staticN(.85,1),.15); choir(At('eggs'),3.4,[103.8,110,155.6],.15); S(At('eggs',.3),impact(1.2,2.4,56,17),.6); hb(At('eggs'),8,.72,.35); [S(At('crk',o),bone(1),1.) for o in (.5,.62,1.4,1.5,1.65)]; S(At('crk',.5),glass(.4,1),.15); S(At('crk',1.4),glass(.5,1),.2); S(At('crk',1.5),squelch(1),.35)
violin(At('sig'),5.2,277,.045); S(At('wak'),impact(1,2,58,18),.4); waves(At('tbk'),At('undr'),.14); S(At('tbk',1.7),impact(1.2,2,60,18),.6); S(At('tbk',1.9),roarD(1.2),.55); S(At('undr',.2),rumble(2.6,1),.9); crash(At('undr',.2),2.2,.6); S(At('undr',.5),roarX(2.1),1.1); S(At('undr',.5),roarX(1.8)*.7,.4); S(At('undr',.5),impact(1.5,2.4,62,17),.8); taiko(At('leav'),At('end'),.3,.35)
def cut(B,a,b): i,j=int(a*SR),int(b*SR); B[i-500:i]*=np.linspace(1,0,500)[:,None]; B[i:j]=0
cut(MUS,At('end'),184); cut(SFX,At('end'),184)
S(At('end',.0),impact(1.4,2.4,60,17),.5); S(At('end',.5),roarX(2.0)*.5,.3)
def vline(k):
    x=load_mono(f'voD/{k}.wav'); w=WH[k]; x=lp(peq(peq(hp(x,75,2),3000,3,.9),220,1.5,.8),9500,2); n=len(x)
    if w in 'BRC': x=np.tanh(bp(x,300 if w=='B' else 180,3600 if w=='B' else 6500)*(1.6 if w=='B' else 1.2))*.6
    return norm_rms(comp(norm_rms(x,.089),-24,2.6),{'C':.098,'B':.100,'R':.098}.get(w,.095))
VD,VS=bus(),bus()
for k in Ls: place(VS if WH[k] in 'C' else VD,vline(k),Ls[k])
VOXr=reverb(VD,.045,.5,7000)+reverb(VS,.16,1.6,4500)
BG=reverb(MUS,.28,2.0,3800)*.75+reverb(SFX,.2,1.4,4800)*.8; cut(BG,At('end'),At('end',.12))
S0=np.zeros(1); HOP=512; nfr=N//HOP
E2=lambda B: dbf(np.sqrt((np.abs(B[:nfr*HOP].mean(axis=1)).reshape(nfr,HOP)**2).mean(axis=1))); vdb,bdb=E2(VOXr),E2(BG); tfr=np.arange(nfr)*HOP/SR
want=np.where(vdb>-50,np.minimum(0,vdb-16-bdb),0.); ceil=np.full(nfr,-24.5)
for t in (At('boom',.45),At('rise',.85),At('rise',2.0),At('foot',.72),At('tail',1.0),At('coll',.8),At('stomp',.25),At('stomp',1.25),At('ug',1.25),At('eyeh',.15),At('mon',1.15),At('pasg',1.5),At('xmit',.4),At('pass',.65),At('pass',1.95),At('crk',1.35),At('tbk',1.65),At('end',0)): ceil[(tfr>=t-.05)&(tfr<t+1.1)]=-18
for a,b in ((At('flee'),At('block')),(At('corr'),At('ctrl')),(At('plt'),At('comp')),(At('crack'),At('eyeh'))): ceil[(tfr>=a)&(tfr<b)]=-20
ceil[((tfr>=At('roar'))&(tfr<At('move')))|((tfr>=At('beam',.35))&(tfr<At('black')))|((tfr>=At('open',1))&(tfr<At('pasg')))]=-15
ceil[(tfr>=At('undr',.15))&(tfr<At('leav'))]=-12
want=np.minimum(want,np.minimum(0,ceil-10*np.log10(np.convolve(10**(bdb/10),np.ones(24)/24,'same')+1e-9)))
g=np.zeros(nfr); c=0.
for i in range(nfr):
    c+=(want[i]-c)*(.55 if want[i]<c or abs(tfr[i]-At('undr'))<.06 else .035); g[i]=c
BGd=BG*(10**(np.interp(np.arange(N)/SR,tfr,g)/20))[:,None]; o=np.tanh((BGd+VOXr)/.8)*.8; o=np.stack([hp(o[:,c],25,1) for c in (0,1)],1); o=o[:int(TM['total']*SR)]; o[-6000:]*=np.linspace(1,0,6000)[:,None]; o*=.9/np.abs(o).max()
rv=lambda B,a,b: dbf(np.sqrt((B[int(a*SR):int(b*SR)]**2).mean()))
print('margins',sorted([(k,round(float(rv(VOXr,Ls[k],E_(k))-rv(BGd,Ls[k],E_(k))),1)) for k in Ls],key=lambda x:x[1])[:6]); print({k:round(float(rv(o,Ls[k],E_(k))),1) for k in Ls}); print('undr',rv(o,At('undr'),At('leav')),'laugh',rv(o,At('end',.2),At('end',1.8)),'after',rv(o,At('end',2.0),At('end',3.5)))
sf.write('mixD.wav',o,SR,subtype='PCM_16')
