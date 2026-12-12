"""Procedural score + SFX + Kokoro narration mix for 'The Last Launch' (all times are seconds on the animation timeline)."""
import json, sys
import numpy as np, soundfile as sf
from scipy import signal

SR = 44100
DUR = 150.0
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
TM=_j.load(open('vo5/timing.json')); Ls=TM['l']; Ds=TM['d']; SC=TM['s']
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

def note(m): return 440*2**((m-69)/12)
def mpluck(m,d=.3,g=1.0,cut=2400): return pluck(note(m),d,cut,g)
def blip(m,d=.18,g=1.0): 
    t=tarr(d); return (signal.square(2*np.pi*note(m)*t)*.4+np.sin(2*np.pi*note(m)*t)*.6)*env(d,.003,d/2.5)*g
def put(x,t,g=1.0,pan=0.0): place(MUS,x,t,g,pan)
def seq(t0,t1,bpm,notes,fn,g,step=.5,pan=0.0):
    sp=60/bpm*step; t=t0; i=0
    while t<t1:
        m=notes[i%len(notes)]
        if m is not None: put(fn(m),t,g,pan)
        t+=sp; i+=1
def drums(t0,t1,bpm,g=.35):
    sp=60/bpm; t=t0; i=0
    while t<t1:
        if i%2==0: put(kick(.8),t,g)
        else: put(snare(.5),t,g)
        put(hat(.5),t+sp/2,g*.7); t+=sp; i+=1
def slide(f0,f1,d=.8,g=.5):
    t=tarr(d); f=f0*(f1/f0)**(t/d); ph=2*np.pi*np.cumsum(f)/SR
    return np.sin(ph)*np.minimum(1,t/.02)*np.minimum(1,(d-t)/.05)*g
def wah(d=.5,f=230,g=.5):
    t=tarr(d); fr=f*(1-.35*t/d); ph=2*np.pi*np.cumsum(fr)/SR
    x=signal.sawtooth(ph); x=lp(x,700,2); return x*np.minimum(1,t/.02)*np.minimum(1,(d-t)/.08)*g
def duck_sq(d=.25,g=.6):
    t=tarr(d); f=1800+900*(t/d); ph=2*np.pi*np.cumsum(f)/SR
    return np.sin(ph)*np.exp(-t/(d*.6))*np.minimum(1,t/.005)*g
def yawn(d=1.0,g=.4):
    t=tarr(d); f=300*(1+.5*np.sin(np.pi*t/d)); ph=2*np.pi*np.cumsum(f)/SR
    return bp(signal.sawtooth(ph),250,1800)*np.sin(np.pi*t/d)*g
def crowd(d,g=.4):
    x=np.zeros(int(d*SR))
    for k in range(int(d*14)):
        t0=rng.uniform(0,max(.01,d-.6)); dd=min(rng.uniform(.3,.6),d); f=rng.uniform(500,900)
        tt=tarr(dd); fr=f*(1+.3*np.sin(np.pi*tt/dd)); ph=2*np.pi*np.cumsum(fr)/SR
        i=int(t0*SR); seg=bp(np.sin(ph)+.5*np.sin(2*ph),400,2800)*np.sin(np.pi*tt/dd)*rng.uniform(.3,1); x[i:i+len(seg)]+=seg
    return (x+hp(noise(d),2500)*.04)*g
def clap(d,g=.3): 
    x=np.zeros(int(d*SR))
    for k in range(int(d*30)):
        i=int(rng.uniform(0,d-.1)*SR); c=hp(noise(.04),1500)*env(.04,.0005,.01)*rng.uniform(.3,1); x[i:i+len(c)]+=c
    return x*g
def swoosh_up(d=.5,g=.4): return slide(300,1600,d,g)
def bell_door(g=.5): return mixn(bell(1760,1.2,g),bell(2349,1.2,g*.8))
SFX, MUS, VOX = bus(), bus(), bus()
fl=lambda t,g=1: None
# ---------------- music ----------------
def burp(d=1.2,g=.8):
    t=tarr(d); f=70*(1-.55*t/d); ph=2*np.pi*np.cumsum(f)/SR
    x=np.tanh(signal.sawtooth(ph)*2)*(.6+.4*np.sin(2*np.pi*28*t)); return lp(x,700,2)*np.minimum(1,t/.03)*np.exp(-t/(d*.6))*g
def engine2(d,f0,f1,g=.5): return engine(d,f0,f1,g)
def pop(g=.6): return (hp(noise(.03),1200)*env(.03,.0005,.006)+sine(400,.03)*env(.03,.0005,.01)*.3)*g
# S1 happy zoo -> tense after sirens
tS=L('1b')
seq(0.2,tS,112,[60,None,67,None,64,None,67,None],mpluck,.5,1)
seq(0.7,tS,112,[72,76,79,76,74,77,81,77],lambda m:blip(m,.14,1),.13,.5,.3)
seq(tS,SC[1],120,[45,None,45,48,45,None,45,51],mpluck,.6,.5)
seq(tS+.3,SC[1],120,[69,None,72,None,71,None,68,None],lambda m:blip(m,.2,1),.14,.5,-.3)
for t in np.arange(tS+.2,SC[1],.5): put(thump(.3),t,.14)
# S2 chase
drums(SC[1]+.2,SC[2],150,.42)
seq(SC[1]+.4,SC[2],150,[40,40,52,40,43,43,55,43,45,45,57,45,47,47,59,47],mpluck,.58,.5)
seq(SC[1]+.4,SC[2],150,[72,76,79,76,74,77,81,77],lambda m:blip(m,.15,1),.15,.5,.3)
# S3 tense then funny dance
tD=L('3c')+2.2
seq(SC[2],tD,90,[40,None,None,None,41,None,None,None],mpluck,.55,1)
for k in range(5): put(thump(.35),SC[2]+1+k*1.1,.18)
drums(tD,SC[3],118,.4)
seq(tD,SC[3],118,[48,55,52,55,53,57,55,50],mpluck,.55,.5)
seq(tD,SC[3],118,[72,74,76,79,76,74,72,67,69,72,74,76,72,None,76,79],lambda m:blip(m,.18,1),.17,.5,.3)
# S4 urgent -> whimsical
tR=L('4a')+3.0
seq(SC[3],tR,140,[43,43,46,43,48,48,46,43],mpluck,.55,.5); drums(SC[3]+.2,tR,140,.35)
seq(tR,SC[4],124,[60,64,67,72,67,64,62,65,69,74,69,65],lambda m:blip(m,.2,1),.17,.5,.3); seq(tR,SC[4],124,[48,None,55,None,53,None,55,None],mpluck,.5,.5)
# S5 spooky-bouncy hippos
seq(SC[4],SC[5],118,[45,None,52,None,50,None,52,None],mpluck,.55,.5)
seq(SC[4]+.5,SC[5],118,[69,72,76,72,71,74,77,74],lambda m:blip(m,.16,1),.14,.5,.3)
drums(L('5a')+3.2,SC[5],118,.33)
# S6 sneaky -> caper
seq(SC[5],L('6b'),100,[48,None,51,None,50,None,51,None],mpluck,.5,1)
drums(L('6b'),SC[6],132,.38); seq(L('6b'),SC[6],132,[41,41,53,41,44,44,56,44],mpluck,.58,.5)
seq(L('6b'),SC[6],132,[72,None,76,79,77,None,74,None],lambda m:blip(m,.14,1),.15,.5,.3)
# S7 chase
drums(SC[6]+.2,SC[7],160,.42); seq(SC[6]+.2,SC[7],160,[40,40,52,40,43,43,55,43,45,45,57,45,43,43,55,43],mpluck,.58,.5)
seq(SC[6]+.4,SC[7],160,[76,79,84,79,77,81,86,81],lambda m:blip(m,.14,1),.15,.5,.3)
# S8 warm, then burp sting and silly end
tB=L('8g')+.3
seq(SC[7],L('8c'),104,[48,None,55,None,53,None,55,None],mpluck,.45,1); seq(SC[7]+.5,L('8c'),104,[72,None,76,None,79,None,76,None],lambda m:blip(m,.2,1),.14,1,.3)
seq(L('8c'),tB,80,[44,None,None,None],mpluck,.5,1)
tF=E('8g')+.2
put(slide(2400,150,.7,.8),tF-.1,.5)
for i,(f,dd) in enumerate([(247,.45),(233,.45),(220,.45),(196,1.4)]): put(wah(dd,f,.8),tF+.5+i*.5,.55)
for i,m in enumerate([72,76,79,84,79,76,72,67,72,76,79,84]): put(blip(m,.16,1),tF+2.7+i*.14,.25)
put(blip(60,.6,1),tF+4.5,.3); put(blip(72,.6,1),tF+4.5,.3); put(blip(76,.6,1),tF+4.5,.25)
# ---------------- SFX ----------------
# S1
for t in np.arange(1,tS,2.3): S(t,crowd(1.2,.15),.3)
S(tS,siren(7,.28)); S(tS+.1,hiss(.4,.1))
S(tS+4.2,glass(.6,.3,10)); 
for k in range(3): S(tS+4.2+k*.35,scream(.5,.25,900,1700),-.6+.6*k)
for t in np.arange(tS+1.4,tS+5.6,.28): S(t,footstep(.4),.3)
S(L('1e')+.1,slide(500,900,.2,.25)); S(L('1f')+.5,whoosh(.4,500,2400,.35)); S(L('1f')+.5,scream(.5,.3,1000,1900)); S(L('1g')-.1,thud(.5))
# S2
for t in np.arange(SC[1]+.3,L('2c')-.3,.2): S(t,footstep(.35))
for t in np.arange(SC[1]+1.5,L('2c'),.6): S(t,duck_sq(.15,.3),.5)
S(L('2b')+.3,slide(900,200,1.2,.3),.4)
S(L('2c')+.2,clunk(.9)); S(L('2c')+.4,rattle(3,.3)); S(L('2c')+.6,whoosh(4,300,1500,.4,.7))
tC=L('2e')+.5
S(tC,impact(1,1,150,40)); S(tC,glass(.5,.3,40))
for k in range(30): S(tC+.1+k*.05,pop(.4),rng.random()*2-1)
S(tC+1,rattle(2,.25))
# S3
S(L('3a')+.3,growl(1.8,.9,55)); S(L('3a')+.3,impact(.8,1.4,100,30)); S(L('3a')+.3,scream(.5,.15,200,500))
for t in np.arange(SC[2]+.4,L('3a'),.35): S(t,footstep(.3))
tT=L('3c')+.3
S(tT,whoosh(.8,300,1500,.35)); S(tT+.85,thud(.6)); S(tT+1.2,pop(.8)); S(tT+1.3,lp(noise(1.0),900,1)*env(1.0,.01,.3)*.2)
for k in range(10): S(tT+2.3+k*.6,thump(.25))
S(L('3e'),slide(700,1100,.25,.25))
# S4
for t in np.arange(SC[3]+.3,tR,.3): S(t,footstep(.35),-.3)
for k in range(4): S(SC[3]+.5+k*.8,growl(.8,.35,60+k*5),-.8+.5*k)
S(tR,bell(1500,.8,.3)); S(L('4b')-.1,swoosh_up(.4,.35)); S(L('4b'),yay(.9,.4))
for t in np.arange(tR+1,SC[4],.7): S(t,thud(.25))
# S5
for t in np.arange(L('5a')+3.2,L('5a')+5,.35): S(t,hp(noise(.3),1500)*env(.3,.01,.1)*.3)
for k in range(3): S(L('5a')+3.3+k*.35,impact(.5,.6,120,50),-.5+.5*k); S(L('5a')+3.9+k*.5,thud(.5),-.5+.5*k)
S(L('5b')+1.2,whoosh(.5,300,900,.3)); S(L('5b')+1.7,engine(5,60,80,.2))
S(L('5c')-1,hiss(1,.15))
# S6
for t in np.arange(SC[5]+.5,L('6b'),.4): S(t,footstep(.2))
for k in range(8): S(L('6b')+.3+k*.45,duck_sq(.25,.5),-.5+.15*k)
S(L('6b')+.2,engine(2.6,80,140,.3))
for t in np.arange(SC[5]+1,L('6b'),.45): S(t,tick(.15))
tK=L('6d')+.2
S(tK,explosion(.5)); S(tK,glass(.5,.3,50))
for k in range(60): S(tK+.2+k*.06,pop(.3),rng.random()*2-1)
S(L('6c')+.5,engine(1.6,200,500,.35))
for k in range(3): S(tK+1.2+k*.3,slide(500,700,.3,.2))
# S7
for t in np.arange(SC[6]+.2,L('7a')+3,.18): S(t,footstep(.3))
S(L('7a')+3,engine(3,90,200,.4)); S(L('7a')+3.4,engine(14,200,420,.35))
for t in np.arange(L('7a')+3,SC[7],.2): S(t,footstep(.2),-.6)
tH=L('7b')+3.8
S(tH,impact(.8,1,160,50)); S(tH,hp(noise(.6),1200)*env(.6,.005,.2)*.4)
for k in range(4): S(L('7b')+k*1.2,duck_sq(.3,.35),-.6)
S(L('7d')+1.6,clang(.8)); S(L('7d')+1.7,clang(.5))
# S8
S(SC[7],bell_door(.35),.3)
tS2=L('8c')+.6
for k in range(7): S(tS2+k*.4,rattle(.3,.2))
S(tS2+2.6,pop(1)); S(tS2+2.6,slide(300,900,.3,.4))
S(L('8e'),scream(.7,.4,500,900)); S(L('8f')-.2,yay(.4,.2))
S(tB,burp(1.4,.9)); S(tB,growl(1.2,.3,50))
for i in range(4): S(tB+.8+i*.1,scream(1.0,.35,700+i*200,1800),-.6+.4*i)
S(tF,slide(1500,100,.6,.4)); S(tF+.1,clap(3,.4)); S(tF+.1,crowd(3,.3))
# ---------------- voices ----------------
meta=_j.load(open('vo5/meta.json'))
for name,mm in meta.items():
    x,sr=sf.read(f'vo5/{name}.wav')
    if x.ndim>1: x=x.mean(1)
    if sr!=SR: x=signal.resample_poly(x,SR,sr)
    v=mm['voice']; g=1.0; pan=0.0
    if v=='bm_lewis':
        x=signal.resample_poly(x,9,10)
        x=np.tanh(lp(x,4200,1)*1.6)*.8; pan=.15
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
sf.write('mix5.wav',out[:int(tail*SR)],SR,subtype='PCM_16'); print('ok',tail,np.abs(out).max())
