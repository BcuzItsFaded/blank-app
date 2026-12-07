"""Procedural score + SFX + Kokoro narration mix for 'The Last Launch' (all times are seconds on the animation timeline)."""
import json, sys
import numpy as np, soundfile as sf
from scipy import signal

SR = 44100
DUR = 169.0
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
TM=_j.load(open('vo10/timing.json')); Ls=TM['l']; Ds=TM['d']; SS=TM['s']
SFX, MUS, VOX = bus(), bus(), bus()
L=lambda k: Ls[k]; D=lambda k: Ds[k]; E_=lambda k: Ls[k]+Ds[k]
def S(t,x,g=1.0,p=0.0): place(SFX,x,t,g,p)
def put(x,t,g=1.0,p=0.0): place(MUS,x,t,g,p)
def drone(t0,t1,freqs,g=.2,cut=700,fi=2,fo=2):
    i0,i1=int(t0*SR),int(t1*SR); tt=T[i0:i1]; seg=np.zeros(len(tt))
    for f in freqs:
        for dt in (-.004,0,.004): seg+=signal.sawtooth(2*np.pi*f*(1+dt)*tt)*.4
    seg=lp(seg/len(freqs),cut,2); e=np.interp(tt,[t0,t0+fi,t1-fo,t1],[0,1,1,0]); MUS[i0:i1,0]+=seg*e*g; MUS[i0:i1,1]+=seg*e*g
def creak(d=.9,g=1.0):
    t=tarr(d); f=150+160*(t/d)**.6; x=signal.sawtooth(2*np.pi*np.cumsum(f)/SR)*(.5+.5*np.sin(2*np.pi*17*t))
    return lp(x,1100,2)*np.interp(t,[0,.1,d-.2,d],[0,1,.8,0])*g*.7
def tick(g=1.): return (hp(noise(.03),3000)*env(.03,.0005,.008)+sine(1500,.03)*env(.03,.0005,.01)*.3)*g
def splash(g=1.): d=.9; return bp(noise(d),400,6000)*env(d,.005,.25)*g
def crash(g=1.): d=1.0; return (hp(noise(d),600)*env(d,.002,.25)+thud(1,1.0)*.8)*g
def riser(d,g=1.0,f0=200,f1=4000):
    return whoosh(d,f0,f1,g,.97)
def mbox(f,d=1.2,g=1.0):
    t=tarr(d); return (np.sin(2*np.pi*f*t)+.3*np.sin(4*np.pi*f*t))*np.exp(-t/.5)*np.minimum(1,t/.002)*g*.5
def crackle(d,g=1.0):
    x=np.zeros(int(d*SR))
    for k in range(int(d*40)):
        t0=rng.uniform(0,d-.03); n=int(.03*SR); x[int(t0*SR):int(t0*SR)+n]+=hp(noise(.03),1500)*env(.03,.0005,.01)*rng.uniform(.2,1)
    return x*g
def pad(t0,t1,freqs,g=.1):
    i0,i1=int(t0*SR),int(t1*SR); tt=T[i0:i1]; seg=sum(np.sin(2*np.pi*f*tt)+.3*np.sin(4*np.pi*f*tt) for f in freqs)/len(freqs)
    e=np.interp(tt,[t0,t0+1.2,t1-1,t1],[0,1,1,0]); MUS[i0:i1,0]+=seg*e*g; MUS[i0:i1,1]+=seg*e*g
# ---- music
drone(0,168,[55,82.4],.13,420,3,4)
pad(SS[2],SS[3]-.4,[110,116.5],.05)
for i,f in enumerate([392,349,311,293,261,233]): put(bell(f,2.4)*.5,.6+i*2.2,.16,(-1)**i*.4)
pad(SS[3],SS[4]-.4,[98,103.8,146.8],.06)
pad(SS[5],SS[6]-.3,[82.4,87.3,123.5],.08)
pad(SS[6],SS[7]-.3,[110,116.5,164.8],.10)
pad(L('7f')+1.4,L('7g')+.9,[392,493.9,587.3,784],.16)
put(riser(1.6,1.0,300,6000)*1.0,L('7g')-.2,.5)
# calm then wrong
for i,f in enumerate([261.6,329.6,392,329.6,261.6]): put(mbox(f,1.4),SS[7]+.2+i*.7,.25)
for i,f in enumerate([523,659,784,1046]): put(bell(f,2.0),SS[8]+.3+i*.5,.13)
for i,f in enumerate([311,330,440,311,233]): put(bell(f,2.6),L('9g')+2.4+i*.45,.14)
pad(L('9g')+1,E_('9g')+1.6,[55,58.3,87],.12)
# heartbeat + clock under the timer
T0=L('5d')+2.4; t=T0; iv=1.0
while t<E_('7f')+.3:
    S(t,heartbeat(1.0),.5); S(t+.2,heartbeat(.7,True),.35); t+=iv; iv=max(.38,iv-.022)
tt_=T0
while tt_<E_('7f'): S(tt_,tick(1),.28); tt_+=.5
# ---- sfx
S(L('1c')+.2,engine(4.8,95,38,1.0,.6),.55)
S(L('1c')+1.2,buzz(9,60,1,flick=9),.05)
for i in range(9): S(SS[1]+.2+i*.3,footstep(1),.55,.1)
S(L('2a')+.8,whoosh(.8,500,2400),.4); S(L('2a')+1.7,mixn(bell(2600,1.2),bell(3900,1.2)*.5),.5)
for i in range(3):
    t=L('3a')+1.15+i*.62; S(t,thud(1,.3),.9); S(t+.1,thud(1,.3),.8); S(t+.2,thud(1,.3),.7)
for i in range(5): S(L('3a')+2.25+i*.3,footstep(1),.5,.2)
S(L('3b')+.45,creak(.9),.7)
S(L('3d')-.1,buzz(1.4,100,1,flick=14),.2); S(L('3d')-.1,riser(1.8,1,150,2500),.5)
for k in range(22): S(L('3e')+.1+k*.07,click(1),.4,rng.uniform(-.7,.7))
S(L('3e'),lp(noise(3.4),180)*np.interp(tarr(3.4),[0,1,3,3.4],[0,1,1,0]),.35)
def room_open(t): S(t,creak(.9),.6); S(t+.25,whoosh(.5,300,1400),.25)
room_open(L('4a')+.7); room_open(L('4c')+.35); room_open(L('4e')+.25); room_open(L('5a')+.85)
for i,f in enumerate([523,659,784,988,1046]): S(L('4a')+1.5+i*.28,bell(f,1.2),.35)
S(L('4b')+.5,hp(noise(5),3000)*np.interp(tarr(5),[0,.3,4.5,5],[0,1,1,0]),.04)
S(L('4c')+.4,clang(1,2.0),.55); 
for i in range(3): S(L('4d')+.6+i*1.1,clunk(.6),.3,-.3)
for i,f in enumerate([523,587,659,523,659,784,659]): S(L('4e')+.5+i*.55,mbox(f,1.0),.4)
S(L('4e')+.4,bp(noise(4),1500,4200)*np.interp(tarr(4),[0,1,3,4],[0,1,1,0])*np.sin(2*np.pi*5*tarr(4))**2,.12)
for i in range(4): S(L('5a')+1.0+i*1.9,bell(98,3.0),.45)
S(L('5c')+.15,mixn(impact(1,1.0,110,40),clunk(1.0)),.9); S(L('5c')+.2,crash(.6),.4)
S(L('5d')-.6,crackle(.8,1),.5); S(L('5d')-.6,impact(1,.5,160,60),.25)
for i in range(4): S(L('5d')+1.8+i*.45,bell(880,.7),.0)
S(L('5d')+2.4,riser(.6,1,400,2500),.3)
for i in range(11): S(L('6a')+.2+i*.24,mixn(footstep(1),clunk(.3)),.55,.1)
for k in range(12): S(L('6b')+.15+(k%5)*.1+(k//5)*.05,zap(.06,1),.5,rng.uniform(-.5,.5))
S(L('6c')+.1,creak(.7),.6)
room_open(L('6c')+.5); S(L("6d")+.3, lp(sine(73.4,3.4)+sine(77.8,3.4),400)*np.interp(tarr(3.4),[0,.4,3,3.4],[0,1,1,0]),.18)
room_open(L('6e')); 
for i,f in enumerate([392,440,349,415,311]): S(L('6e')+.6+i*.55,mbox(f*(1.03 if i>2 else 1),1.0),.4)
room_open(L('6f')+.05)
for i in range(16): S(L('6f')+.5+i*.36,thud(1,.4),.55,rng.uniform(-.2,.2))
for i in range(3): room_open(L('7b')+.4+i*.55)
for i in range(30): S(L('7b')+.8+i*.12,footstep(1),.3,rng.uniform(-.8,.8))
S(L('7c'),riser(2.0,1,150,3500),.4)
t=L('7d')
while t<E_('7f')+1.6:
    S(t,mixn(footstep(1),clunk(.3)),.5,.1); S(t+.06,footstep(1),.35,-.6); S(t+.11,footstep(1),.3,-.8); S(t+.15,footstep(1),.3,.5); t+=.23
S(L('7d'),lp(noise(8),500)*np.interp(tarr(8),[0,1,7,8],[0,1,1,0]),.25)
S(L('7e'),buzz(3,70,1,flick=7),.12)
S(L('7g')+.15,creak(.6),.5); S(L('7g')+.4,riser(.9,1,300,7000),.55)
# bedroom
S(L('8d')+.2,thud(1,.4),.7); S(L('8d')+1.05,mixn(impact(1,1.0,100,35),clunk(1.0)),.9)
for i in range(4): S(L('8d')+1.45+i*.55,lp(thud(1,.4),300),.6,-.6)
S(L('8e')+.3,lp(noise(1.6),1200)*np.interp(tarr(1.6),[0,.5,1.6],[0,1,0]),.18)
S(L('8f'),buzz(1.2,100,1,flick=11),.15); S(L('8f')+.7,impact(1,1.6,90,30),.6)
S(L('9b')+.05,mixn(impact(1,1.2,130,45),glass(1.0,1,40)),.55)
for t in [L('9d')+.9,L('9f')+.2]: S(t,impact(1,1.0,100,38),.6)
S(L('9g')+2.5,lp(noise(2),900)*np.interp(tarr(2),[0,.6,2],[0,1,0]),.15)
S(E_('9g')+.6,impact(1,2.0,70,24),.7)
# ---- vox
for k in Ls:
    x,sr=sf.read(f'vo10/{k}.wav'); x=signal.resample(x,int(len(x)*SR/sr))
    if k=='5d':
        x=bp(x,380,3400,2); x=np.tanh(x*3)*.6+crackle(len(x)/SR,.25)[:len(x)]
    place(VOX,x,Ls[k],1.0,0)
MUSr=reverb(MUS,.3,2.6,3200); SFXr=reverb(SFX,.16,1.4,5000); VOXr=reverb(VOX,.09,1.0,5000)
venv=lp(np.abs(VOX).max(axis=1),6,1); venv=np.clip(venv/(venv.max()+1e-9)*2.2,0,1); venv=lp(venv,8,1)
out=MUSr*(1-.55*venv)[:,None]+SFXr*(1-.3*venv)[:,None]+VOXr*1.5
out=np.tanh(out*1.1); out*=.89/np.abs(out).max()
sf.write('mix10.wav',out[:int(168.3*SR)],SR,subtype='PCM_16'); print('ok')
