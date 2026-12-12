"""Procedural score + SFX + Kokoro narration mix for 'The Last Launch' (all times are seconds on the animation timeline)."""
import json, sys
import numpy as np, soundfile as sf
from scipy import signal

SR = 44100
DUR = 226.0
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
TM=_j.load(open('vo3/timing.json')); Ls=TM['l']; Ds=TM['d']; SC=TM['s']
SFX, MUS, VOX = bus(), bus(), bus()
def L(k): return Ls[k]
def E(k): return Ls[k]+Ds[k]
def D(k): return Ds[k]
def S(t0,x,g=1.0,pan=0.0): place(SFX,x,t0,g,pan)
def fit(a,n): return np.pad(a,(0,max(0,n-len(a))))[:n]
def beep(f,d=.09,g=1.0): return sine(f,d)*env(d,.003,d/2)*g
def tick(g=1.0): return (hp(noise(.03),3000)*env(.03,.0005,.008)+sine(1500,.03)*env(.03,.0005,.01)*.3)*g
def charge(d,f0,f1,g=1.0): return gsine(f0,f1,d,2.0)*np.linspace(.2,1,int(d*SR))*g
def explosion(g=1.0):
    d=3.0; x=gsine(90,25,d,.3)*env(d,.002,.9)+lp(noise(d),900,2)*env(d,.001,.5)*.9
    tr=hp(noise(.08),1500)*env(.08,.001,.02); x[:len(tr)]+=tr; return x*g
def siren(d,g=1.0):
    t=tarr(d); f=650+250*np.sin(2*np.pi*.55*t); ph=2*np.pi*np.cumsum(f)/SR
    x=signal.sawtooth(ph)*.5+np.sin(ph)*.5; return lp(np.tanh(x*1.3),2500,2)*g
def scream(d=1.2,g=1.0,f0=700,f1=1500):
    t=tarr(d); f=gsine(f0,f1,d,.6)*0+ (f0+(f1-f0)*(t/d)**.6)*(1+.03*np.sin(2*np.pi*7*t)); ph=2*np.pi*np.cumsum(f)/SR
    x=signal.sawtooth(ph)*.6+bp(noise(d),1500,3500)*.3; x=bp(x,500,3800)*env(d,.04,d*.5)
    return x*g
def growl(d=1.4,g=1.0,f=70):
    t=tarr(d); ff=f*(1+.25*np.sin(2*np.pi*5*t)); ph=2*np.pi*np.cumsum(ff)/SR
    x=signal.sawtooth(ph)+.5*signal.square(ph*2.01); x=np.tanh(x*1.8)*(.6+.4*np.sin(2*np.pi*13*t)**2)
    x=bp(x,120,1400)+lp(noise(d),600,2)*.4; return x*np.minimum(1,t/.1)*np.exp(-t/(d*.8))*g
def gun(g=1.0):
    d=.18; return (hp(noise(d),400)*env(d,.0008,.03)+sine(110,d)*env(d,.001,.03)*.6)*g
def rocket(d,g=1.0,rise=True):
    n=noise(d); x=lp(n,700,2)*1.2+bp(n,1200,5000)*.35
    e=np.linspace(.2,1,int(d*SR))**1.5 if rise else np.ones(int(d*SR)); x=x*e
    cr=(hp(noise(d),2500)*(rng.random(int(d*SR))>.995))*.6; return (x+cr)*g
def hiss(d,g=1.0): return hp(noise(d),3000)*env(d,.01,d*.4)*g
def servo(d,f0,f1,g=1.0): return (gsine(f0,f1,d,1)+.3*gsaw(f0,f1,d,1))*np.minimum(1,tarr(d)/.1)*np.minimum(1,(d-tarr(d))/.1)*g
def yay(d=.7,g=1.0):
    t=tarr(d); f=700+300*np.sin(np.pi*t/d)+20*np.sin(2*np.pi*9*t); x=np.sin(2*np.pi*np.cumsum(f)/SR)+.4*np.sin(4*np.pi*np.cumsum(f)/SR); return bp(x,500,3000)*env(d,.03,d*.7)*g
def staticb(d,g=1.0):
    x=hp(noise(d),500)*(0.5+rng.random(int(d*SR))); gate=(rng.random(int(d*SR)//800+1)>.35).repeat(800)[:len(x)]; return x*gate*g
def thump(g=1.0): return gsine(80,30,.5,.4)*env(.5,.002,.15)*g
fl=lambda t,g=1: None

# ---------------- music (drones + motifs) ----------------
def drone(t0,t1,freqs,g=.2,cut=700,fi=2,fo=2):
    seg=np.zeros(N)
    for f in freqs:
        for dt in (-.004,0,.004): seg+=signal.sawtooth(2*np.pi*f*(1+dt)*T)*.4
    seg=lp(seg/len(freqs),cut,2); e=np.interp(T,[t0,t0+fi,t1-fo,t1],[0,1,1,0]); return seg*e*g
mu=np.zeros(N)
mu+=drone(0,SC[1]+1,[55,82.4,110,116.5],.26,600,3,1.5)       # 1 ominous Am-ish
mu+=drone(SC[1]-1,SC[3]+1,[49,73.4,98,116.5],.28,800,1.5,1.5) # 2-3 tension
mu+=drone(SC[3]-1,SC[4]+1,[65.4,98,130.8,164.8],.24,1500,1.5,2)  # 4 rising hope (C major-ish)
mu+=drone(SC[4]-1,SC[5]+2,[130.8,196,261.6,329.6],.2,2200,2.5,2.5)  # 5 hopeful
mu+=drone(SC[5]-.5,SC[8]+1,[55,58.3,87.3,110],.30,900,2.5,1.5)  # 6-8 dread (minor 2nd)
mu+=drone(SC[8]-.5,SC[10]+1,[49,51.9,73.4,98],.28,800,2,1.5)    # 9 + 10 doom under cheer
mu+=drone(SC[10]-.5,L('12c')+1,[41.2,43.7,61.7,82.4],.32,700,2,3)
# pulsing arps
for t0,t1,s in [(SC[1],SC[3],.35),(SC[5],SC[8],.4),(SC[8],SC[9],.5)]:
    k=0
    for t in np.arange(t0+1,t1-1,.5 if t0!=SC[8] else .33):
        f=[110,130.8,164.8,130.8][k%4]*(.5 if (k//16)%2 else 1); k+=1; place(MUS,pluck(f,.28,1100,s*.45),t,1,pan=np.sin(k)*.5)
# hopeful bell motif in scene 4d / 5
for i,(dt,f) in enumerate([(0,523),(.4,659),(.8,784),(1.2,1046)]): place(MUS,bell(f,2.2,.22),L('4d')+dt,1,pan=-.3+.2*i)
for i,(dt,f) in enumerate([(0,392),(.5,523),(1.0,659)]): place(MUS,bell(f,2.5,.18),L('5b')+dt,1,pan=.3-.2*i)
# heartbeat in scenes 6-7 and 12
for t in np.arange(SC[5]+4,L('7d')+1,.9): place(MUS,heartbeat(.8),t,1); place(MUS,heartbeat(.5,True),t+.28,1)
for t in np.arange(L('12a'),L('12d')+.5,1.1): place(MUS,heartbeat(.7),t,1); place(MUS,heartbeat(.45,True),t+.3,1)
# risers
for t0,d in [(L('3a')-.0,2),(L('4b')-2.5,2.5),(L('8c')+1,6),(L('9b'),6),(L('11c'),3)]:
    place(MUS,lp(noise(d),4000)*np.linspace(0,1,int(d*SR))**2*.35,t0,.5)
# silence before the reveal, final stinger
quiet=np.interp(T,[L('12c')+1.5,L('12c')+3,L('12d')+.6,L('12d')+.85],[1,.12,.12,1]); MUSb=MUS
mu*=np.interp(T,[L('12c')+1.5,L('12c')+3,L('12d')+.6,L('12d')+.85],[1,.1,.1,1])
MUS[:,0]+=mu; MUS[:,1]+=mu
MUS*=np.interp(T,[L('12c')+1.5,L('12c')+3,L('12d')+.6,L('12d')+.85,L('12d')+2],[1,.15,.15,1,1])[:,None]*0+1

# ---------------- SFX by scene ----------------
S(0,rocket(6,.05,False)); S(1,hum:=sine(48,10)*.0)
for k,t in enumerate([3.0,6.5,10.2,13.5,17.0]): S(t,scream(1.1,.12,600+80*k,1200+100*k),pan=-.6+.3*k)
for k in range(5): S(2+k*3.1,explosion(.4) if False else lp(noise(2.4),500,2)*env(2.4,.01,.8)*.4, pan=-.5+.25*k)
S(L('1b')+.0,hum:=sine(55,8)*.0)
for i in range(5): S(L('1b')+1+i*1.6,thud(.35),pan=.1*i)
S(L('1c')+.1,siren(8,.22)); S(L('1c')+.4,impact(1.0,1.8,120,30)); S(L('1c')+.4,glass(1.0,.4))
for i in range(4): S(L('1c')+1+i*.5,growl(1.5,.4,60+i*10),pan=-.8+.4*i)
# scene 2
S(SC[1]+.2,siren(22,.2),0)
for t in np.arange(SC[1]+1,E('2b')+2,.17):
    if rng.random()>.35: S(t,gun(.55),pan=-.6+rng.random()*.3)
for k in range(6): S(SC[1]+2+k*3.4,impact(.5,.9,100,35))
for k in range(8): S(SC[1]+3.5+k*2.3,scream(.9,.1+.05*(k%3),700+50*k,1300+80*k),pan=rng.random()*2-1)
for i in range(4): S(L('2b')+.6+i*.9,growl(1.2,.35,65+i*8),pan=-.8)
for t in np.arange(L('2b')+1.5,L('2b')+11,.28): S(t,footstep(.5),pan=-.4+((t*3)%1)*.8)
for i in range(7): S(L('2c')+2.6+i*1.0,beep(1500,.12,.3))
S(L('2c')+2.6,sine(300,.5)*env(.5,.01,.3)*.2)
# scene 3
for t in np.arange(SC[2]+.5,SC[3],.22): S(t,footstep(.55),pan=-.5+((t*5)%1))
S(L('3b')+.0,impact(1.1,2.0,130,32)); S(L('3b')+.05,clang(.5)); S(L('3b'),glass(.8,.3))
for i in range(5): S(L('3b')+.6+i*.4,growl(1.5,.4,62+i*7),pan=-.9+.2*i)
S(L('3c')+1.4,sine(70,2)*np.linspace(0,1,int(2*SR))*.4); S(L('3c')+1.6,heartbeat(1)); S(L('3c')+1.9,heartbeat(.7,True)); S(L('3c')+2.5,heartbeat(1)); S(L('3c')+2.8,heartbeat(.7,True))
# scene 4
for t in np.arange(SC[3]+.2,SC[3]+3.2,.22): S(t,footstep(.5),pan=-.5+((t*5)%1)*.5)
for i in range(4): S(L('4a')+2.6+i*.5,growl(1.0,.35,60+i*8),pan=-.8)
S(L('4a')+D('4a')-1.8 if False else L('4a')+3.9,clunk(1)); S(L('4a')+4.0,hiss(.8,.35)); 
for i in range(5): S(L('4a')+4.3+i*.14,thud(.5))
S(L('4b')-.8,charge(1.0,60,250,.4)); S(L('4b'),rocket(10,.9)); S(L('4b'),impact(1.0,2.5,90,28))
S(L('4b')+1,rocket(9,.5,False)); S(L('4c')-.6,whoosh(2.5,300,3000,.35))
for k in range(5): S(L('4c')+.2+k*1.3,hum:=bell(300+k*60,1.5,.0))
S(L('4c'),rocket(7,.25,False)); S(L('4d'),hiss(1.2,.2))
# scene 5
S(SC[4],hum:=servo(5,70,90,.12)); S(L('5b'),beep(1200,.1,.2)); S(L('5b')+.5,beep(1500,.1,.2)); S(L('5b')+1,beep(1800,.15,.25))
for i in range(int(D('5c')+3)): S(L('5c')+i*1.0,tick(.4))
# scene 6
S(SC[5]+.5,servo(10,45,55,.1))
for k in range(6): S(L('6a')+.5+k*1.1,thump(.1))
S(L('6b')+1.7,hiss(.5,.25)); S(L('6b')+2.2,thud(.6)); S(L('6b')+2.4,sine(55,1.5)*np.linspace(0,1,int(1.5*SR))*.5)
S(L('6b')+3,staticb(1.0,.12))
# scene 7
S(L('7a')+.8,click(.8)); S(L('7a')+D('7a')-1.4,heartbeat(1)); S(L('7a')+D('7a')-.6,heartbeat(.5,True)); S(L('7a')+D('7a')+.4,sine(50,3)*env(3,.3,1.2)*.35)
S(L('7c')+1.0,rattle(2.0,.25)); S(L('7c')+.9,click(.5))
S(L('7c')+D('7c')*.82,growl(1.8,.55,48)); S(L('7c')+D('7c')*.82-.05,impact(1,1.2,70,25))
S(L('7d')+.5,impact(1.2,1.6,140,30)); S(L('7d')+.55,scream(1.8,.5,700,1800),0.2); S(L('7d')+.5,growl(1.5,.5,60)); S(L('7d')+.5,glass(.4,.2,10))
S(L('7d')+.5,lp(noise(.5),1200,2)*env(.5,.002,.12)*.5)
# scene 8
S(SC[7],siren(8,.25)); S(L('8a'),scream(1.6,.35,800,1700),-.3); S(L('8a')+.8,growl(1.4,.5,62),.4)
S(L('8b')+.6,clunk(1)); S(L('8b')+.9,zap(.3,.6)); S(L('8b')+1.0,servo(2.5,500,60,.35)); S(L('8b')+1.0,whoosh(3,200,800,.35))
for i in range(10): S(L('8b')+2.2+i*.55,clunk(.18),pan=rng.random()*2-1)
for i in range(6): S(L('8c')+1+i*1.4,growl(1.3,.4,55+i*6),pan=-.8+.3*i)
for i in range(5): S(L('8c')+1.2+i*1.2,thud(.35),pan=-.5+.25*i)
for i in range(4): S(L('8d')+i*.5,scream(1.0,.3+.05*i,900,1900),pan=.6-.3*i)
# scene 9
S(SC[8],hum:=servo(5,100,120,.0)); S(SC[8]+.5,beep(900,.1,.2))
for t in np.arange(SC[8]+1,L('9b')+2,1.5): S(t,beep(700,.08,.15))
tD=L('9b')+2.2
S(tD,impact(1.0,1.6,120,30)); S(tD,zap(.5,.9)); S(tD+.1,glass(.9,.45)); 
for i in range(6): S(tD+.2+i*.17,spark(.5) if False else zap(.15,.5))
for t in np.arange(tD+.5,E('9d')+3,.5): S(t,beep(1000,.18,.35))
S(L('9m')-.2,staticb(D('9m')+.4,.18)); S(L('9d'),staticb(D('9d')+1,.4)); S(L('9d')+.1,sine(60,5)*np.linspace(0,1,int(5*SR))*.3)
# scene 10
S(SC[9],hum:=servo(5,70,80,.1))
for i in range(12): S(L('10b')+i*.35,yay(.7,.22),pan=-.5+.1*i)
S(L('10b'),yay(.9,.25))
for k in range(5): S(L('10d')+k*.6,beep(700+k*100,.1,.2))
S(E('10d')+.4,servo(2.5,200,60,.3)); S(E('10d')+2,clunk(.8)); S(E('10d')+2.1,hiss(1.2,.35)) 
# scene 11
S(SC[10],staticb(D('11a')+.5,.2)); S(L('11m')-.5,siren(4,.12))
for t in np.arange(L('11m'),L('11b'),.7): S(t,beep(1400,.15,.25))
for t in np.arange(L('11b')+.4,E('11c')+.5,.24): S(t,footstep(.55))
S(E('11c')+.1,beep(1200,.4,.35)); S(E('11c')+.1,bell(1400,2,.3)); S(E('11c')+.1,hiss(.6,.2))
S(L('11d')+.1,delay(beep(900,.15,.3),.2,.4,3))
# scene 12
S(SC[11]+.1,sine(45,8)*env(8,.5,3)*.3)
S(L('12a')+.1,servo(2.7,90,200,.35)); S(L('12a')+.1,hiss(1.5,.35)); S(L('12a')+1.2,clunk(1)); S(L('12a')+2.4,thud(.9)); S(L('12a')+2.5,hiss(1.6,.4))
S(L('12b'),sine(38,6)*env(6,.5,2.5)*.35)
for t in np.arange(L('12b')-1.5,L('12c')+D('12c')+3,.62): S(t,footstep(.5),pan=-.5)
tE=L('12d')+.8
S(tE-.9,sine(120,1.0)*np.linspace(0,1,int(1.0*SR))*.15)
S(tE,growl(2.2,.8,50)); S(tE,impact(1.3,2.5,90,24)); S(tE,scream(1.2,.35,900,2200)); S(tE,hp(noise(.5),1500)*env(.5,.001,.1)*.6)
# ---------------- voices ----------------
meta=_j.load(open('vo3/meta.json'))
for name,mm in meta.items():
    x,sr=sf.read(f'vo3/{name}.wav')
    if x.ndim>1: x=x.mean(1)
    if sr!=SR: x=signal.resample_poly(x,SR,sr)
    v=mm['voice']; g=1.0; pan=0.0
    if name=='6m':   # weak whisper
        x=lp(x,5000,1)*.8; g=.95
    elif name=='9m': # radio
        x=bp(x,350,3200)*1.6; x=np.tanh(x*1.5); x=x+fit(staticb(len(x)/SR+.05,.1),len(x))*np.abs(x).max(); g=.85; pan=.1
    elif name=='11m': # corrupted transmission
        x=bp(x,400,3000)*1.5; gate=(rng.random(len(x)//2200+1)>.4).repeat(2200)[:len(x)]; x=x*gate+fit(staticb(len(x)/SR+.05,.25),len(x))*.3; g=.9
    else: g=1.0
    place(VOX,x,Ls[name],g,pan)
VOXr=reverb(VOX,.12,1.2,5000)
venv=lp(np.abs(VOX).max(axis=1),6,1); venv=np.clip(venv/(venv.max()+1e-9)*2.2,0,1); venv=lp(venv,8,1)
duck_m=(1-.6*venv)[:,None]; duck_s=(1-.45*venv)[:,None]
MUSr=reverb(MUS,.2,2.4,3500)
out=MUSr*duck_m+SFX*duck_s+VOXr*1.4
tail=TM['total']
out*=np.clip((tail-.5-T)/2.0,0,1)[:,None]
out=np.tanh(out*1.1); out*=.89/np.abs(out).max()
sf.write('mix3.wav',out[:int(tail*SR)],SR,subtype='PCM_16'); print('ok',tail,np.abs(out).max())
