"""(Part 2) Procedural score + SFX + Kokoro narration mix for 'The Last Launch' (all times are seconds on the animation timeline)."""
import json, sys
import numpy as np, soundfile as sf
from scipy import signal

SR = 44100
DUR = 186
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
TM=_j.load(open('../sg/tm.json')); Ls=TM['l']; Ds=TM['d']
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
WH={k:v[0] for k,v in _j.load(open('voS/raw.json')).items()}
def rp(): return rng.uniform(-.6,.6)
def bg_(t,g): S(t,lp(church_bell(1),2200),g)
def chim(t,g=.1): [S(t+i*.07,bell(f,1.2,1),g,rp()) for i,f in enumerate((1175,1397,1760,2093))]
def shim(t0,t1,g=.04): [S(t,bell(rng.uniform(1600,3200),.6,1),g,rp()) for t in np.arange(t0,t1,.33)]
TH=[659,0,784,740,0,587,622,0,494,0,587,523,0,440,466,0]
def theme(t,n,dt=.42,g=.2,det=.0,st=0): mbox(t,(TH*4)[st:st+n],dt,g,.1,det)
Em,Cm,Am_,B_=[164.8,196,246.9],[130.8,164.8,196],[110,130.8,164.8],[123.5,155.6,185]
Gj,Dj,Cj=[98,146.8,196,246.9],[146.8,185,220],[130.8,164.8,196,261.6]
for z in [(0,20.3,[41.2,61.7,82.4],.12,480),(20.1,39,[36.7,55,58.3],.16,520),(39,58.1,[41.2,49,61.7],.13,480),(62,77.1,[38.9,46.2,58.3],.14,480),(76.9,95.1,[36.7,43.6,55],.16,540),(109.6,121,[41.2,43.7,61.7],.14,520),(120.8,137.6,[41.2,61.7,82.4],.14,620),(155.8,179.6,[34.6,36.7,51.9],.17,560)]: drone(*z)
wind(0,9,.2); theme(.5,34,.42,.2); steps(3.9,3,.3,.3); S(3.95,thud(1,.4),.5); bg_(1.2,.2); padM(.5,8,[Em,Cm,Am_,B_],.08)
S(9.2,ripple(1.2,1),.3); chim(9.3); S(10.4,whisper(1.8,1),.3); swell(10.6,1.6,[73.4,77.8,110],.35); S(12.4,impact(1.2,1.6,70,22),.5); hb(12.5,2,.8,.35)
S(16.6,scrape(2,1),.13); shim(16.6,18.8,.04); S(18.8,impact(1.3,2,62,18),.6); violin(18.9,1.3,311,.06)
[S(20.3+i*.5,click(1),.45) for i in range(2)]; S(21.4,clunk(1),.5); [mbox(21.5+i*.72,[784,659],.3,.3,0,0) for i in range(3)]; [bg_(21.5+i*.8,.45) for i in range(3)]
S(24.5,creak(1.3,1),.5); wind(24.4,39,.3); S(24.7,whoosh(1.6,200,1400,1),.45); S(25.6,impact(1.5,2.4,56,17),.75); S(30.4,whisper(1.6,1),.2); violin(31,3,294,.05); swell(34,1.7,[69.3,73.4,103.8],.32)
for i in range(5): S(36.35+i*.38,hiss(.35,1),.3,rp())
S(38.4,impact(1.6,2,58,17),.8)
S(39,ripple(1.8,1),.4); chim(39.1); theme(39.6,28,.46,.17,.008); padM(43,8,[Am_,Em],.08); S(49.5,whisper(2,1),.2); S(53.6,creak(.8,1),.35); violin(53.6,3,311,.06); S(55.8,rumble(2.2,1),.6); S(55.9,whoosh(2,300,3000,1),.4)
padM(58,4.2,[Gj,Cj],.13); theme(58.1,9,.4,.2); shim(58,62,.03); crowd(58.1,62.2,14,.06)
S(62.1,impact(1,1.6,70,22),.35); wind(65.6,77,.2); swell(66.4,1.8,[69.3,73.4,103.8],.35); hb(66.4,4,.7,.4); S(72.2,whoosh(2.5,900,200,1),.3); S(72.4,whisper(2.4,1),.25)
[S(78+j*.3,bell(1900-j*90,.8,1),.06,rp()) for j in range(12)]; [S(83+i*.5,click(1),.4) for i in range(15)]; padM(83,7.6,[Em,B_],.08); [S(91+i*.32,scratchq(1),.25,rp()) for i in range(8)]; [S(91.1+i*.32,bell(1000-i*70,.9,1),.08) for i in range(8)]; swell(93,2,[69.3,73.4,103.8],.35)
wind(95,98.2,.25); padM(97.6,12.4,[Gj,Em,Cj,Dj],.12); piano(98.2,[494,587,784,740,0,659,587,494],1.1,.16)
[S(109.9+i*.4,buzz(.12,60,1,0),.1) for i in range(8)]; S(113.5,impact(1.2,2,60,18),.5); choir(113.6,4,[164.8,196,246.9],.12); S(115.4,whoosh(2,200,6000,1),.45); swell(115.6,1.8,[164.8,196,246.9,329.6],.3)
S(118.4,inhale(.6,1),.5); [S(117.6+i*.4,click(1),.5) for i in range(8)]; hb(118.6,5,.45,.4)
steps(120.95,17,.21,.5); wind(120.8,124.8,.35); taiko(120.9,124.6,.42,.35); strings(120.9,3.8,[164.8,196,246.9],.12)
knock_n(124.75,3,.17,.6); padM(125.2,11,[Em,Cj,Gj,Dj],.13); S(128.9,creak(.7,1),.35)
[chim(132.1+i*.55,.09) for i in range(5)]; piano(132,[784,740,659,587,494,587],.6,.17); [S(136+i*.32,click(1),.45) for i in range(5)]; S(137.62,bell(1568,2.4,1),.25); choir(137.7,5.5,[196,246.9,293.7],.13)
[S(142.5+i*.06,page_ if False else bp(noise(.2),1500,8000)*env(.2,.02,.08),.2,rp()) for i in range(16)]; S(142.5,whoosh(1.1,300,4000,1),.3)
padM(143.8,11,[Gj,Cj,Dj,Gj],.15); theme(144,16,.42,.18); crowd(143.8,150.4,16,.06); [bg_(143.8+i*1.4,.25) for i in range(4)]; page(150.9,.8); violin(154,2.2,294,.05)
S(157,ripple(1,1),.35); chim(157.05,.08); theme(158.2,18,.5,.16,.022); S(160,whisper(2.4,1),.35); hb(163.5,4,.75,.5); S(163.7,whoosh(.5,300,1200,1),.3); S(167.2,creak(1.4,1),.35); swell(167,1.9,[69.3,73.4,103.8,110],.45); S(168.8,impact(1.6,2.4,56,17),.9)
S(171.7,rumble(4,1),.5); [S(171.9+i*.17,bell(rng.uniform(900,2400),.7,1),.05,rp()) for i in range(26)]; choir(171.7,4.8,[155.6,164.8,220,233],.16); S(172,whisper(4,1),.4)
S(176.9,clunk(1),.5); [mbox(176.95+i*.62,[622,494],.28,.28,0,.03) for i in range(4)]; [bg_(177+i*.8,.5) for i in range(3)]
J=179.6; END=180.55
i0,i1=int((J-.4)*SR),int((J-.02)*SR); MUS[i0:i1]*=0; SFX[i0:i1]*=0
MUS[i1:]*=0; SFX[i1:]*=0
d=.95; t_=tarr(d); sc=sum(signal.sawtooth(2*np.pi*f*t_*(1+.02*np.sin(2*np.pi*11*t_))) for f in (311,466,622,933,1245))/5
S(J,(np.tanh(sc*2)*.6+bp(noise(d),500,5000)*.5)*np.interp(t_,[0,.01,.85,d],[0,1,.9,0]),1.3); S(J,lp(impact(2,.95,80,20),4000),1.2); bg_(181.7,.7)
def vline(k):
    x=load_mono(f'voS/{k}.wav'); w=WH[k]; x=lp(peq(peq(hp(x,75,2),3000,3,.9),220,1.5,.8),9500,2); n=len(x)
    if w=='U': q=int(.021*SR); x=x*.8+.32*np.pad(x,(q,0))[:n]+.12*np.pad(x,(int(.13*SR),0))[:n]
    return norm_rms(comp(norm_rms(x,.089),-24,2.6),.099 if w=='U' else .092)
VD,VS=bus(),bus()
for k in Ls: place(VS if WH[k]=='U' else VD,vline(k),Ls[k])
VOXr=reverb(VD,.05,.6,7000)+reverb(VS,.2,1.9,4500)
BG=reverb(MUS,.3,2.4,3000)*.7+reverb(SFX,.22,1.6,4500)*.8; HOP=512; nfr=N//HOP
E2=lambda B: dbf(np.sqrt((np.abs(B[:nfr*HOP].mean(axis=1)).reshape(nfr,HOP)**2).mean(axis=1))); vdb,bdb=E2(VOXr),E2(BG); tfr=np.arange(nfr)*HOP/SR
want=np.where(vdb>-50,np.minimum(0,vdb-16-bdb),0.); ceil=np.full(nfr,-26.)
for t in (18.8,21.4,25.6,38.4,137.6,168.8,177): ceil[(tfr>=t-.05)&(tfr<t+1.1)]=-18
ceil[(tfr>=J-.03)&(tfr<END+.05)]=-15
want=np.minimum(want,np.minimum(0,ceil-10*np.log10(np.convolve(10**(bdb/10),np.ones(24)/24,'same')+1e-9))); i=int((J-.05)*SR/HOP); want[i:i+90]=np.minimum(0,-15-bdb[i:i+90])
g=np.zeros(nfr); c=0.
for i in range(nfr): c+=(want[i]-c)*(.55 if want[i]<c or tfr[i]>J-.05 else .035); g[i]=c
BGd=BG*(10**(np.interp(np.arange(N)/SR,tfr,g)/20))[:,None]; o=np.tanh((BGd+VOXr)/.8)*.8; o=np.stack([hp(o[:,c],25,1) for c in (0,1)],1); o=o[:int(184.5*SR)]; o[-6000:]*=np.linspace(1,0,6000)[:,None]; o*=.9/np.abs(o).max()
rv=lambda B,a,b: dbf(np.sqrt((B[int(a*SR):int(b*SR)]**2).mean()))
print(sorted([(k,round(float(rv(VOXr,Ls[k],E_(k))-rv(BGd,Ls[k],E_(k))),1)) for k in Ls],key=lambda x:x[1])[:6],'jump',round(rv(o,J,END),1),'voice',round(rv(o,98.9,104),1),'gap',round(rv(o,79.5+2,83),1))
sf.write('mixS.wav',o,SR,subtype='PCM_16')
