"""(Part 2) Procedural score + SFX + Kokoro narration mix for 'The Last Launch' (all times are seconds on the animation timeline)."""
import json, sys
import numpy as np, soundfile as sf
from scipy import signal

SR = 44100
DUR = 178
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
TM=_j.load(open('../mm/tm.json')); Ls=TM['l']; Ds=TM['d']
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
WH={k:v[0] for k,v in _j.load(open('voM/raw.json')).items()}
TM=_j.load(open('../mm/tm.json')); Q=TM['m']; At=lambda n,o=0.: Q[n]+o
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
for z in [(At('boxc'),At('look'),[55,58.3,82.4],.09,460),(At('look'),At('alert'),[36.7,43.7,55],.12,500),(At('news1'),At('jing'),[36.7,38.9,55],.11,500),(At('jing',2),At('oldc'),[34.6,36.7,51.9],.12,480),(At('see'),At('door'),[36.7,43.7,55],.13,520),(At('door'),At('aisle'),[36.7,55,73.4],.13,540),(At('aisle'),At('tear',1.4),[32.7,34.6,49],.15,560),(At('deliv'),At('scare'),[34.6,36.7,51.9],.12,480)]: drone(*z)
# 1
pourS(.3,2.2,.5); waltz(0,At('boxc'),.3,.10,.003); S(At('kitch'),buzz(3.2,60,1,0),.012); pourS(At('kitch'),1.2,.2); mbox(At('boxc',.2),[G5,E5,C5,0,Gs5,E5,C5,0],.32,.09,.2,.02); S(At('boxc',.1),swell and whisper(2.2,1),.12)
[knock(At('knock',o),.85) for o in (.35,.75,1.15)]; S(At('knock',1.7),scrape(1.6,1),.2); violin(At('knock',1.4),2.4,311,.05); S(At('turn'),impact(1,1.4,60,20),.4); hb(At('turn'),6,.75,.35)
# 2
wind(At('look'),At('curt'),.16); [S(At('lamp',o),buzz(.3,100,1,0),.22) for o in (.7,2.2)]; S(At('lamp'),impact(1.2,2.2,58,18),.6); S(At('lamp',.3),buzz(3.6,120,1,0),.02); waltz(At('lamp',.4),At('costume'),.5,.05,.02,0)
crk(At('turnh',.5),.5,1.5); swell(At('turnh',.6),2.4,[69.3,73.4,103.8],.35); [S(At('dark',o),clunk(1),.8) for o in (.4,.9,1.5)]; [S(At('dark',o),impact(1,1.2,76,26),.45) for o in (.4,.9,1.5)]; S(At('dark',1.8),whisper(1.6,1),.2)
S(At('lawn',.6),clunk(1),.9); S(At('lawn',.6),impact(1.5,2.2,60,18),.85); choir(At('lawn',.7),2.6,[146.8,155.6,207.7],.1); S(At('curt',.4),whoosh(.6,300,2500,1),.5); S(At('curt',.45),scrape(.5,1),.3)
# 3
S(At('alert'),staticN(.8,1),.2); [S(At('alert',.8+i*.4),np.sin(2*np.pi*(853 if i%2 else 960)*tarr(.34))*env(.34,.01,.05),.09) for i in range(4)]; S(At('news1'),buzz(4,60,1,0),.015)
[S(At('news2',o),staticN(.22,1),.13) for o in (.5,1.5)]; swell(At('news2',1.2),2.6,[69.3,73.4,103.8],.4); S(At('news2',3.1),staticN(.75,1),.22); S(At('black'),clunk(1),.7); S(At('black',.02),ripple(.7,1),.3)
waltz(At('jing'),At('clock'),.27,.2,.035); S(At('jing'),hp(noise(3.4),2500),.012); [S(At('clock',.0+i*.5),click(1),.5) for i in range(2)]; S(At('clock',.7),buzz(.3,100,1,0),.3); S(At('clock',1.0),clunk(1),.9); S(At('clock',1.0),impact(1.2,2,60,18),.6)
# 4
[S(At('phone',.45+i*.22),bell(1175-i*60,.4,1),.1) for i in range(6)]; swell(At('phone',.6),2.6,[65.4,69.3,98],.35); S(At('camw'),impact(1,1.6,62,20),.4); mbox(At('camw',.2),[G4,E5,D5,C5,0,G4],.36,.1,.1,.03); S(At('cams'),staticN(.5,1),.16); S(At('cams',.05),impact(1.3,2,58,18),.6)
wind(At('out'),At('oldc'),.2); choir(At('out',.2),3.6,[110,130.8,155.6],.1); S(At('out',.5),whisper(3,1),.2); hb(At('whyl'),5,.7,.4); S(At('grin',1.2),bone(1),.9); S(At('grin',1.2),impact(1.4,2.2,60,18),.85); violin(At('grin',1.2),1.6,330,.07)
# 5
waltz(At('oldc'),At('see'),.3,.2,.012,8); waltz(At('see'),At('unplug',.8),.32,.08,.02,4); S(At('unplug',.8),clunk(1),1.); [S(At('unplug',.8+i*.09),buzz(.07,100,1,0),.5) for i in range(4)]; waltz(At('unplug',1.3),At('getout'),.4,.15,.05,2); S(At('still',.9),impact(1,1.8,60,19),.5); hb(At('getout'),3,.6,.4)
pourS(At('cereal',.5),2.4,.5); S(At('cereal',1.4),impact(1.1,2,58,18),.55); S(At('cereal',1.5),whisper(1.5,1),.22)
# 6
S(At('door'),clunk(1),.8); steps(At('door',.1),11,.2,.45); taiko(At('door'),At('circ'),.32,.28); [S(At('drive'),engine(At('radio')-At('drive'),52,60,1),.11)]; S(At('drive'),clunk(1),.6); [S(At('drive',o),whoosh(.7,200,1300,1),.2,(-1)**i*.5) for i,o in enumerate((.3,.9,1.5,2.1,2.7))]; S(At('same',1.4),whoosh(.9,200,1300,1),.3)
S(At('radio'),staticN(.65,1),.16); S(At('radio'),hp(noise(3.4),2500),.014); waltz(At('radio',.6),At('aisle'),.42,.07,.05,0); S(At('radio',.6),ripple(1,1),.2)
S(At('aisle'),engine(2.6,56,34,1),.12); swell(At('aisle',.4),2,[65.4,69.3,98],.45); S(At('aisle',1.4),impact(1.4,2.6,54,16),.7); S(At('aisle',1.4),buzz(At('tear',1.4)-At('aisle',1.4),120,1,0),.018); waltz(At('aisle',2),At('remem',2),.5,.06,.03,0)
# 7
S(At('remem',.5),ripple(1.2,1),.2); S(At('back',.2),impact(1,1.6,62,20),.45); page(At('photo',.03),.5); violin(At('photo',.4),3,277,.05); S(At('photo',1.2),bell(880,1.4,1),.12); page(At('fold',.3),.6); S(At('fold',.85),clunk(1),.6); [S(At('fold',o),buzz(.2,100,1,0),.3) for o in (1.0,1.5)]
S(At('far'),impact(1.3,2.4,56,17),.65); crk(At('far',.4),.5,1.2); choir(At('far',.5),3.3,[103.8,110,155.6],.1); taiko(At('rush'),At('tear',1),.25,.5); swell(At('rush'),2.4,[69.3,73.4,103.8,110],.5); S(At('rush',.2),whoosh(1.4,150,2400,1),.5)
S(At('tear',.9),bp(noise(.5),900,6500)*np.interp(tarr(.5),[0,.05,.2,.35,.5],[0,1,.5,1,0]),.6); S(At('tear',.9),clunk(1),.5)
# 8
for i in range(9): S(At('morn',.9+i*.33+rng.uniform(0,.12)),np.sin(2*np.pi*np.cumsum(np.linspace(3200,2500+rng.uniform(-300,900),int(.11*SR)))/SR)*env(.11,.01,.05),.05,rp())
padM(At('morn',.8),6.5,[(130.8,164.8,196),(174.6,220,261.6)],.07); mbox(At('okn',.1),[G4,E5,D5,C5],.45,.05,.2,.003); S(At('cab',.3),creak(.6,1),.35); padM(At('relax'),2,[(130.8,164.8,196)],.06); ding(At('relax',1.75),.5)
S(At('deliv',.1),impact(1,1.6,60,20),.45); S(At('deliv',.2),whisper(1.8,1),.12)
# 9
S(At('open',.4),scrape(.8,1),.3); page(At('open',.5),.4); mbox(At('newb',.2),[G4,E5,D5,C5,0,G4,A4,F5,E5,D5],.4,.1,.2,.035); swell(At('newb',1.6),2.4,[69.3,73.4,103.8],.4); hb(At('lw'),7,.8,.45); S(At('refl',.3),ripple(1.2,1),.25); S(At('refl',.4),impact(1.2,2.2,58,18),.6); violin(At('refl',.6),2.4,311,.05); swell(At('refl',3.1),1.35,[65.4,69.3,98,103.8],.5)
S(At('scare'),impact(1.6,.8,90,24),1.0); S(At('scare'),scream(.8,1),.55); S(At('scare'),signal.sawtooth(2*np.pi*(466+60*tarr(.8))*tarr(.8))*.3+signal.sawtooth(2*np.pi*(494+60*tarr(.8))*tarr(.8))*.3,.35)
def cut(B,a,b): i,j=int(a*SR),int(b*SR); B[i-500:i]*=np.linspace(1,0,500)[:,None]; B[i:j]=0
cut(MUS,At('end'),178); cut(SFX,At('end'),178)
# dying commercial jingle
jg=np.zeros((N,2)); waltz(0,3.4,.3,.5,.05,0,jg); n=int(3.4*SR); pos=np.cumsum(np.linspace(1,.45,n)); y=np.stack([np.interp(pos,np.arange(n),jg[:n,c]) for c in (0,1)],1); y=np.stack([bp(y[:,c],300,3600) for c in (0,1)],1)*np.linspace(1,0,n)[:,None]**1.2; i=int(At('end',.25)*SR); MUS[i:i+n]+=y*1.6
def vline(k):
    x=load_mono(f'voM/{k}.wav'); w=WH[k]; x=lp(peq(peq(hp(x,75,2),3000,3,.9),220,1.5,.8),9500,2); n=len(x); tt=np.arange(n)/SR
    if w=='N': q=int(.017*SR); x=x*(1+.3*np.sin(2*np.pi*9.5*tt))+.32*np.pad(x,(q,0))[:n]; x=np.tanh(x*1.4)*.7
    if k in ('3a','3b','5a','6b'): x=np.tanh(bp(x,300,4200)*(1.6 if k=='3a' else 2.6))*.6
    return norm_rms(comp(norm_rms(x,.089),-24,2.6),{'N':.104,'R':.098}.get(w,.094))
VD,VS=bus(),bus()
for k in Ls: place(VS if WH[k] in 'N' else VD,vline(k),Ls[k])
VOXr=reverb(VD,.045,.5,7000)+reverb(VS,.16,1.6,4500)
BG=reverb(MUS,.28,2.0,3800)*.75+reverb(SFX,.2,1.4,4800)*.8; cut(BG,At('end'),At('end',.12))
S0=np.zeros(1); HOP=512; nfr=N//HOP
E2=lambda B: dbf(np.sqrt((np.abs(B[:nfr*HOP].mean(axis=1)).reshape(nfr,HOP)**2).mean(axis=1))); vdb,bdb=E2(VOXr),E2(BG); tfr=np.arange(nfr)*HOP/SR
want=np.where(vdb>-50,np.minimum(0,vdb-16-bdb),0.); ceil=np.full(nfr,-24.5)
for t in (At('knock',.3),At('knock',.7),At('knock',1.1),At('lamp'),At('dark',1.5),At('lawn',.55),At('clock',.95),At('cams'),At('grin',1.15),At('unplug',.75),At('aisle',1.4),At('far'),At('tear',.85),At('refl',.35),At('relax',1.7),At('end',.2)): ceil[(tfr>=t-.05)&(tfr<t+1.1)]=-18
for a,b in ((At('door'),At('circ')),(At('rush'),At('tear',1)),(At('jing'),At('jing',1.1)),(At('oldc'),At('oldc',1.1))): ceil[(tfr>=a)&(tfr<b)]=-20
ceil[(tfr>=At('scare')-.03)&(tfr<At('end'))]=-10
want=np.minimum(want,np.minimum(0,ceil-10*np.log10(np.convolve(10**(bdb/10),np.ones(24)/24,'same')+1e-9)))
g=np.zeros(nfr); c=0.
for i in range(nfr):
    c+=(want[i]-c)*(.55 if want[i]<c or abs(tfr[i]-At('scare'))<.06 else .035); g[i]=c
BGd=BG*(10**(np.interp(np.arange(N)/SR,tfr,g)/20))[:,None]; o=np.tanh((BGd+VOXr)/.8)*.8; o=np.stack([hp(o[:,c],25,1) for c in (0,1)],1); o=o[:int(TM['total']*SR)]; o[-6000:]*=np.linspace(1,0,6000)[:,None]; o*=.9/np.abs(o).max()
rv=lambda B,a,b: dbf(np.sqrt((B[int(a*SR):int(b*SR)]**2).mean()))
print('margins',sorted([(k,round(float(rv(VOXr,Ls[k],E_(k))-rv(BGd,Ls[k],E_(k))),1)) for k in Ls],key=lambda x:x[1])[:6]); print({k:round(float(rv(o,Ls[k],E_(k))),1) for k in Ls}); print('scare',rv(o,At('scare'),At('end')),'laugh',rv(o,At('end',.2),At('end',1.8)),'after',rv(o,At('end',2.0),At('end',3.5)))
sf.write('mixM.wav',o,SR,subtype='PCM_16')
