"""Procedural score + SFX + Kokoro narration mix for 'The Last Launch' (all times are seconds on the animation timeline)."""
import json, sys
import numpy as np, soundfile as sf
from scipy import signal

SR = 44100
DUR = 100.0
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
TM=_j.load(open('vo4/timing.json')); Ls=TM['l']; Ds=TM['d']; SC=TM['s']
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
# S1-2 sneaky minor pluck
seq(SC[0]+4,SC[2],104,[45,None,52,None,48,None,52,None],mpluck,.55,1)
seq(SC[1],SC[2],104,[69,None,72,None,71,None,67,None],lambda m:blip(m,.2,1),.14,1,.3)
put(mpluck(57,1.5,.5),0.3); put(mpluck(60,1.5,.4),0.35)
# S3 tiptoe (staccato, quieter)
seq(SC[2],SC[3],96,[43,None,46,None,43,None,48,None],mpluck,.5,1)
seq(SC[2],SC[3],96,[67,None,None,70,None,None,72,None],lambda m:blip(m,.14,1),.12,1,-.3)
# S4-5 chase
drums(SC[3]+.2,SC[5],152,.4)
seq(SC[3]+.5,SC[5],152,[40,40,52,40,43,43,55,43,45,45,57,45,43,43,55,43],mpluck,.55,.5)
seq(SC[4],SC[5],152,[72,76,79,76,74,77,81,77],lambda m:blip(m,.15,1),.16,.5,.3)
# S6 suspense then fanfare
seq(SC[5],L('6d')+.6,92,[48,None,None,None,49,None,None,None],mpluck,.5,1)
for k in range(8): put(thump(.4),SC[5]+1+k*.9,.2)
tf=L('6e')
for i,m in enumerate([60,64,67,72]): put(blip(m,.5,1),tf+i*.14,.3); put(mpluck(m-12,.6,.5),tf+i*.14,.4)
put(blip(76,1.2,1),tf+.6,.3); put(blip(79,1.2,1),tf+.6,.25)
# S7 cheerful major
drums(SC[6]+.2,SC[7],128,.35)
seq(SC[6],SC[7],128,[48,55,52,55,53,57,55,57],mpluck,.5,.5)
seq(SC[6]+.5,SC[7],128,[72,74,76,79,76,74,72,67,69,72,74,76,72,None,None,None],lambda m:blip(m,.2,1),.18,.5,.3)
# S8 light, then silly end
seq(SC[7],L('8b')+1.0,112,[48,None,55,None,53,None,55,None],mpluck,.45,1)
seq(SC[7]+.5,L('8b')+1.0,112,[76,None,72,None,79,None,72,None],lambda m:blip(m,.2,1),.14,1,.3)
tZ=L('8b')+1.0
put(slide(900,80,.6,.7),tZ+.55,.5)
seq(tZ+1.2,L('8d')-.2,80,[44,None,None,None],mpluck,.5,1)
tF=E('8d')+.5
put(slide(2400,150,.7,.8),tF-.1,.5)
for i,(f,dd) in enumerate([(247,.45),(233,.45),(220,.45),(196,1.4)]): put(wah(dd,f,.8),tF+.5+i*.5,.55)
for i,m in enumerate([72,76,79,84,79,76,72,67,72,76,79,84]): put(blip(m,.16,1),tF+2.7+i*.14,.25)
put(blip(60,.6,1),tF+4.5,.3); put(blip(72,.6,1),tF+4.5,.3); put(blip(76,.6,1),tF+4.5,.25)
# ---------------- SFX ----------------
# S1: waking

S(L('1b')+.4,yawn(1.0,.35),-.3); S(L('1b')+.9,yawn(1.0,.35),.3)
S(L('1c')-.1,slide(400,700,.25,.3)); S(L('1d')+.5,swoosh_up(.3,.3))
for t in np.arange(1,SC[1],1.7): S(t,thud(.15),.0)
for t in [3,6,9.3,11]: S(t,bell(1100,.5,.12),.3)   # drips
# S2: snore, key jingle, door
for t in np.arange(SC[1]+.5,SC[2]-1,2.3):
    S(t,(lp(noise(.9),500,2)*np.sin(np.pi*tarr(.9))*.28),.4); S(t+.9,(lp(noise(.9),300,2)*np.sin(np.pi*tarr(.9))*.2),.4)
S(L('2b')+1.5,mixn(bell(3000,.6,.15),bell(3600,.5,.1)),.4)
for t in np.arange(L('2d')+.5,L('2e')-.3,.4): S(t,footstep(.2),.0)
S(L('2e')+.2,slide(150,90,1.1,.4)); S(L('2e')+.3,rattle(.9,.15))
for t in np.arange(L('2e')+1.1,SC[2],.4): S(t,footstep(.25))
# S3
for t in np.arange(SC[2]+.5,L('3d')+2.8,.55): S(t,footstep(.25))
S(L('3b')+1.2,rattle(1.0,.0)); S(L('3b')+1.5,slide(600,300,.3,.2))
S(L('3d')+3.0,duck_sq(.25,.9)); S(L('3d')+3.12,duck_sq(.25,.5))
# S4
S(L('4a')+.1,slide(500,900,.2,.4))
S(L('4b')-.05,duck_sq(.35,1.0)); S(L('4b')-.05,duck_sq(.35,.8)); S(L('4b'),impact(.4,.6,200,60))
for i in range(4): S(L('4b')+.6+i*.2,yawn(.8,.3),-.6+.4*i)
S(L('4c')+.2,swoosh_up(.3,.3))
for t in np.arange(L('4d')+.3,SC[4],.16): S(t,footstep(.35))
# S5
for t in np.arange(SC[4],L('5b')+1.2,.2): S(t,footstep(.3))
for i in range(5):
    t0=L('5b')+.9+i*.32; S(t0,slide(900,200,.35,.45),-.7+.35*i); S(t0+.25,thud(.6),-.7+.35*i); S(t0+.3,blip(70-i*3,.15,.2))
S(L('5b')+.3,slide(1500,500,.3,.4))
S(L('5c')+.2,clap(1.3,.1))
# S6
for t in np.arange(SC[5]+.5,L('6b')-.3,.5): S(t,footstep(.2))
S(L('6c')-.1,beep(1200,.12,.3)); 
tP=L('6d')+.3
S(tP+.3,click(.9)); S(tP+.3,beep(1500,.15,.35)); S(tP+.45,beep(2000,.25,.35))
S(tP+.8,slide(70,110,3.0,.5)); S(tP+.8,lp(noise(3.0),400,2)*np.sin(np.pi*tarr(3.0))*.4)
S(tP+.8,rattle(2.5,.2)); S(tP+1.5,hiss(1.5,.2))

# S7
S(SC[6]+.1,whoosh(1.5,300,1200,.3))
for t in np.arange(SC[6]+.5,L('7b')+.3,.2): S(t,footstep(.25),-.2)
S(SC[6]+.5,crowd(5,.3)); S(SC[6]+.5,clap(6,.35))
S(L('7b'),yay(1.0,.35)); S(L('7b')+.05,yay(.9,.3),.4); S(L('7c')+.3,crowd(2.5,.35)); S(L('7c')+.3,clap(3,.35))
for i in range(5): S(SC[6]+1+i*.4,blip(72+i*2,.1,.15))
# S8
S(SC[7]-.2,bell_door(.4),.3)
for t in np.arange(SC[7]+.8,tZ,1.4): S(t,lp(noise(.18),1200,1)*env(.18,.005,.07)*.25)   # licks
S(tZ+.05,slide(200,900,.4,.5)); S(tZ+.1,thud(.5))
S(tZ+.3,duck_sq(.3,.5))
S(L('8c')-.1,yawn(.6,.3),.3)
S(L('8d')-.2,yay(.5,.3),-.3)
S(tF,slide(1500,100,.6,.4)); S(tF,hp(noise(.5),1500)*env(.5,.001,.2)*.3)
S(tF+.15,yay(.6,.3)); S(tF+.1,clap(3,.4)); S(tF+.1,crowd(3,.25))
# ---------------- voices ----------------
meta=_j.load(open('vo4/meta.json'))
for name,mm in meta.items():
    x,sr=sf.read(f'vo4/{name}.wav')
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
sf.write('mix4.wav',out[:int(tail*SR)],SR,subtype='PCM_16'); print('ok',tail,np.abs(out).max())
