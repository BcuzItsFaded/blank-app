"""Score, foley and mix for SIGN HERE; everything but the Kokoro voices is synthesized here.
Usage: python audio.py VOICE_DIR OUT.wav"""
import json, sys, subprocess
from pathlib import Path
import numpy as np, soundfile as sf
from scipy import signal
SR = 48000; root = Path(__file__).parent; T = json.load(open(root/"timeline.json")); LEN = T["length"]; N = int(LEN*SR)
vd, out = Path(sys.argv[1]), sys.argv[2]; LN = {l["id"]: l for l in json.load(open(vd/"lines.json"))}; rng = np.random.default_rng(13)
t_ = lambda d: np.arange(int(d*SR))/SR
nz = lambda d: rng.standard_normal(int(d*SR))
def flt(a, k, f, o=2): return signal.sosfilt(signal.butter(o, f, k, fs=SR, output="sos"), a)
def rev(a, wet=.25, tail=1.5, tone=5000):
    ir = flt(nz(tail)*np.exp(-t_(tail)*6/tail), "lowpass", tone); ir /= np.sqrt((ir**2).sum()); w = signal.fftconvolve(a, ir); d = np.zeros_like(w); d[:len(a)] = a; return d*(1-wet*.6)+w*wet
class Bus:
    def __init__(s): s.b = np.zeros((N, 2))
    def put(s, a, at, g=1., pan=0.):
        i = int(at*SR); 
        if i < 0: a = a[-i:]; i = 0
        n = min(len(a), N-i)
        if n > 0: s.b[i:i+n, 0] += a[:n]*g*np.cos((pan+1)*np.pi/4)*1.2; s.b[i:i+n, 1] += a[:n]*g*np.sin((pan+1)*np.pi/4)*1.2
V, F, M = Bus(), Bus(), Bus()
f0 = lambda m: 440*2**((m-69)/12)
# ---------- instruments ----------
def kick(): t = t_(.35); return np.sin(2*np.pi*(48*t+ (150-48)*(1-np.exp(-t*38))/38))*np.exp(-t*11)+.25*flt(nz(.35),"lowpass",3000)*np.exp(-t*220)
def snare(): t = t_(.25); return .55*np.sin(2*np.pi*190*t)*np.exp(-t*26)+.6*flt(nz(.25),"highpass",1400)*np.exp(-t*19)
def hat(d=.05): return flt(nz(.16),"highpass",7500)*np.exp(-t_(.16)/d)*.35
def bass(m, d): t = t_(d); f = f0(m); s = signal.sawtooth(2*np.pi*f*t)*.5+np.sin(2*np.pi*f*t); e = np.minimum(t/.006, 1)*np.exp(-t*2.2)*np.minimum((d-t)/.02, 1); return flt(np.tanh(s*1.4), "lowpass", 620)*e
def ep(m, d=2.2): t = t_(d); f = f0(m); return np.sin(2*np.pi*f*t+1.3*np.exp(-t*5)*np.sin(2*np.pi*f*2*t)+.25*np.exp(-t*18)*np.sin(2*np.pi*f*14*t))*np.exp(-t*1.7)*np.minimum(t/.004, 1)*np.minimum((d-t)/.05, 1)
def pluck(m, d=.4): t = t_(d); f = f0(m); return (signal.sawtooth(2*np.pi*f*t, .5)*.8+np.sin(4*np.pi*f*t)*.3)*np.exp(-t*13)*np.minimum(t/.002, 1)
def bell(m, d=2.4): t = t_(d); f = f0(m); return sum(a*np.sin(2*np.pi*f*k*t)*np.exp(-t*r) for k, a, r in [(1,1,2),(2.76,.4,4),(5.4,.2,8)])
def pad(ms, d, cut=1200): t = t_(d); s = sum(signal.sawtooth(2*np.pi*f0(m)*dt*t+rng.random()*6) for m in ms for dt in (.996, 1.004)); return flt(s, "lowpass", cut)*np.minimum(t/(d*.25), 1)*np.minimum((d-t)/(d*.3), 1)/len(ms)*.4
def brass(ms, d): t = t_(d); s = sum(signal.sawtooth(2*np.pi*f0(m)*x*t) for m in ms for x in (.997, 1, 1.004)); return flt(np.tanh(s/len(ms)*.9), "lowpass", 2600)*np.exp(-t*2.5)*np.minimum(t/.01, 1)
K, Sn = kick(), snare()
def groove(a, b, bpm, notes, g=1., swing=.12, dnb=False):
    s = 60/bpm/4; i = 0
    while a+i*s < b-.02:
        at = a+i*s+(swing*s if i % 2 else 0); k = i % 16
        if k in ((0, 10) if dnb else (0, 7, 10)): M.put(K, at, .75*g)
        if k in (4, 12) or (dnb and k in (7, 9, 15) and i % 32 > 12): M.put(Sn, at, (.5 if k in (4, 12) else .16)*g, .05)
        if dnb or k % 2 == 0: M.put(hat(.09 if k % 8 == 6 else .035), at, (.28 if k % 4 == 2 else .17)*g, .3)
        n = notes[(i//16) % len(notes)][k]
        if n: M.put(bass(n, s*2.4), at, .42*g)
        i += 1
_ = 0
A1 = [[33,_,_,33,_,_,36,_,_,33,_,_,40,_,38,_],[29,_,_,29,_,_,33,_,_,36,_,_,35,_,31,_]]
C1 = [[33,_,33,_,_,33,_,33,_,33,36,_,33,_,31,_],[29,_,29,_,_,29,_,29,_,29,33,_,31,_,32,_]]
# opening sprint, title, dispatch
groove(.0, 2.70, 172, C1, .85, 0, True); M.put(brass([45,57,60,64,69], 1.8), 2.75, .5); M.put(brass([45,57,60,64,69], .5), 3.08, .4)
groove(3.75, 13.4, 96, A1, .62); beat = 60/96
for b in range(4):
    for ms, o in [((57,60,64,67),0),((53,57,60,64),4)]:
        at = 3.75+(b*8+o)*beat/1.0
        if at < 13: [M.put(ep(m), at+j*.012, .10, (j-1.5)*.25) for j, m in enumerate(ms)]; [M.put(ep(m), at+1.5*beat, .06, .2) for m in ms[1:]]
# the shadow
M.put(pad([33,34,40], 3.4, 500), 13.35, .85); r = t_(3.0); M.put(flt(np.sin(2*np.pi*(36*r+5*r*r))*(r/3)**1.5, "lowpass", 240), 13.6, .55); M.put(brass([39,45,46,51,58], 1.6), 16.5, .55)
for i in range(4): M.put(K*.9, 16.95+i*.85, .5); M.put(K*.9, 17.17+i*.85, .32)
M.put(pad([45,46], 3.6, 900), 16.7, .22)
# chase
r = t_(.5); M.put(flt(nz(.5), "highpass", 2500)*(r/.5)**2, 20.02, .22); groove(20.5, 26.5, 172, C1, 1.0, 0, True); s16 = 60/172/4
for i in range(int((26.4-20.5)/s16)):
    if i % 32 in (0, 6, 12, 16, 22): M.put(brass([57,60,64] if i % 64 < 32 else [53,57,60], .22), 20.5+i*s16, .20, -.2)
    m = [69,72,76,72,81,76,72,76][i % 8]; M.put(pluck(m, .15), 20.5+i*s16, .07, .45*(-1)**i)
# time stretches
d = 3.75; r = t_(d); M.put(pad([45,52,57,59,64], d, 1500), 26.5, .8); 
for i, m in enumerate([76,72,69,64,71,69,64,60]): M.put(rev(bell(m), .5, 2.5), 26.75+i*.42, .07, (-1)**i*.5)
M.put(flt(nz(1.0), "bandpass", [500, 5000])*(t_(1.0))**3, 29.35, .25)
# cornered
M.put(brass([33,45,51], 1.2), 30.35, .4); M.put(pad([33,39,45], 3.2, 700), 30.9, .7); r = t_(1.0); M.put(flt(np.sin(2*np.pi*(34*r+4*r*r)), "lowpass", 200)*r, 32.2, .6)
for i in range(5): at = 33.3+i*.86; M.put(K, at, .5); M.put(K, at+.21, .3)
M.put(pad([57,58], 2.5, 1600), 35.3, .16)
# oh. he's nice
for i in range(int((48.2-38.0)/.3125)):
    k = i % 16; at = 38.0+i*.3125; m = [45,_,57,60,_,57,52,_,41,_,53,57,_,53,55,_][k]
    if m and not 39.4 < at < 40.5: M.put(rev(pluck(m+12, .45), .2, .8), at, .16, -.2+.4*(i % 2))
    if k in (4, 12) and at > 40.6: M.put(flt(Sn, "highpass", 1500), at, .10)
    if k % 8 == 0 and at > 40.6: M.put(bass(m, .5), at, .22)
# the ledge
for at, ms in [(48.6,(53,60,64,69)),(50.9,(52,59,62,67)),(53.2,(50,57,60,65)),(55.5,(49,56,59,64))]:
    for j, m in enumerate(ms): M.put(rev(ep(m, 2.8), .35, 2), at+j*.07, .17, (j-1.5)*.3)
    M.put(pad(ms, 3.0, 700), at, .22)
# light
for i in range(26):
    m = [65,69,72,76,79,81,84,88][i % 8]; M.put(rev(bell(m, 2.0), .5, 2.5), 58.42+i*.105, .055*(1-i/40), np.sin(i*1.3)*.7)
for at, ms in [(58.4,(41,53,57,60,64,67)),(61.0,(43,55,59,62,65)),(63.6,(40,52,55,59,64)),(66.2,(45,57,60,64,67)),(68.7,(41,53,57,60,64,69))]: 
    M.put(pad(ms, 3.0 if at < 68 else 2.4, 1900), at, .42); [M.put(rev(ep(m, 2.6), .3, 2), at+j*.03, .13, (j-2.5)*.25) for j, m in enumerate(ms)]
B2 = [[41,_,_,41,_,_,48,_,_,45,_,_,43,_,_,_],[45,_,_,45,_,_,52,_,_,48,_,_,43,_,40,_]]; groove(61.0, 68.6, 92, B2, .42); M.put(K, 68.7, .7)
# ---------- foley ----------
def step(): t = t_(.12); return flt(nz(.12), "bandpass", [180, 1900])*np.exp(-t*55)+.5*np.sin(2*np.pi*95*t)*np.exp(-t*45)
def whoosh(d, lo=400, hi=4000): x = nz(d); t = t_(d)/d; a = flt(x, "bandpass", [lo, lo*2.2]); b = flt(x, "bandpass", [hi*.5, hi]); return (a*(1-t)+b*t)*np.sin(np.pi*t)**2
def boom(d=1.4, f=42): t = t_(d); return np.tanh(1.6*np.sin(2*np.pi*(f*t+70*(1-np.exp(-t*22))/22))*np.exp(-t*4.2)+.5*flt(nz(d), "lowpass", 900)*np.exp(-t*9))
def growl(d): t = t_(d); s = signal.sawtooth(2*np.pi*(46*t+1.4*np.sin(2*np.pi*3*t)/3))*(1+.7*np.sin(2*np.pi*23*t)); return flt(np.tanh(s*1.5)+.4*nz(d), "bandpass", [70, 620])*np.sin(np.pi*np.clip(t/d, 0, 1))**.7
def sfx(k):
    if k in ("land",): return rev(boom(1.2, 50), .2, .8)*.95
    if k == "slam": return rev(boom(1.6, 36)+.5*np.pad(flt(nz(.5), "bandpass", [900, 5000])*np.exp(-t_(.5)*11), (0, int(1.1*SR))), .25, 1.4)
    if k == "title": return rev(boom(.9, 60), .3, 1.2)*.7
    if k == "vault": return whoosh(.55, 500, 5000)*1.3
    if k == "whoosh": return whoosh(.4, 700, 7000)*1.2
    if k == "dash": return whoosh(.5, 300, 6000)*1.5
    if k == "panel": return whoosh(.22, 900, 6000)*.8+np.pad(step()*.9, (int(.10*SR), 0))[:int(.22*SR)]
    if k == "rustle": return flt(nz(.5), "highpass", 3000)*np.abs(np.sin(t_(.5)*38))*np.sin(np.pi*t_(.5)/.5)*.16
    if k == "eyes": t = t_(1.3); return rev((np.sin(2*np.pi*880*t)+np.sin(2*np.pi*932*t))*np.minimum(t/.03, 1)*np.exp(-t*3), .5, 2)*.20
    if k == "rise": return rev(growl(2.2), .3, 1.6)*.42
    if k == "roar": return rev(growl(1.5), .3, 1.6)*.65
    if k == "sting": return rev(boom(.8, 44), .4, 2)*.8
    if k == "plant": return step()*2.2+np.pad(flt(nz(.08), "highpass", 2500)*np.exp(-t_(.08)*60), (0, int(.04*SR)))[:int(.12*SR)]
    if k == "snap": return rev(flt(nz(.25), "bandpass", [700, 6500])*np.exp(-t_(.25)*30)*1.6, .4, 1.2)
    if k == "slow": t = t_(1.6); return np.sin(2*np.pi*(30*t+60*(1-np.exp(-t*2.6))))*np.exp(-t*1.6)*.7
    if k == "skid": t = t_(.85); return flt(nz(.85), "bandpass", [1100, 3400])*np.exp(-t*2.6)*(.7+.3*np.sin(2*np.pi*34*t))*.75
    if k == "vertigo": return whoosh(.95, 180, 1500)*1.7
    if k == "claw": t = t_(1.9); return (flt(nz(1.9), "bandpass", [90, 380])*.6+.3*growl(1.9))*(t/1.9)**.6*np.minimum((1.9-t)/.2, 1)*.5
    if k == "pen": return rev(bell(100, .8)*.5, .4, 1.5)*.42
    if k == "pop": t = t_(.12); return np.sin(2*np.pi*(420*t+2600*t*t))*np.exp(-t*26)*.45
    if k == "point": return whoosh(.35, 300, 2200)*.8
    if k == "slap": return flt(nz(.12), "bandpass", [500, 4200])*np.exp(-t_(.12)*50)*.8
    if k == "wipe": return whoosh(.6, 300, 3500)*.8
    if k == "lid": return np.concatenate([step()*.5, flt(nz(.25), "bandpass", [1200, 4200])*np.exp(-t_(.25)*14)*.18])
    if k == "click": a = flt(nz(.03), "highpass", 1800)*np.exp(-t_(.03)*180); return rev(np.concatenate([a, np.zeros(int(.045*SR)), a*.7]), .2, .5)*1.1
    if k == "bloom": t = t_(2.6); return rev(flt(nz(2.6), "highpass", 4500)*(np.sin(np.pi*t/2.6)**2)*.10+np.sin(2*np.pi*(110*t+20*t*t))*np.sin(np.pi*t/2.6)**2*.18, .5, 2.5)
    if k == "shimmer": return sum(np.pad(rev(bell(rng.integers(88, 104), 1.0), .5, 2), (int(rng.random()*1.6*SR), 0))[:int(3*SR)] if False else np.resize(np.concatenate([np.zeros(int(q*SR)), bell(int(m), 1.0)]), int(2.8*SR))*(np.arange(int(2.8*SR)) < (q+1.0)*SR) for q, m in zip(rng.random(9)*1.7, rng.integers(88, 104, 9)))*.035
    if k == "radio": return flt(nz(.16), "bandpass", [900, 3800])*np.exp(-t_(.16)*9)*.22
    if k == "scribble": t = t_(1.5); return flt(nz(1.5), "bandpass", [1800, 5200])*np.abs(np.sin(2*np.pi*4.5*t))**1.5*(t < 1.45)*.22
    if k == "stamp": return rev(boom(.7, 60), .3, 1.4)*.6
for k, at in T["sfx"]: F.put(sfx(k), at, .62, 0)
for a, b, r, g in [(0, 1.62, 2.9, .5), (20.85, 22.3, 3.1, .5), (22.3, 24.02, 3.1, .5), (24.02, 25.9, 3.1, .5)]:
    for i in range(int((b-a)*r*2)): F.put(step(), a+i/(r*2), g, .15*(-1)**i)
for at in (21.0, 21.65, 22.9, 23.5): F.put(boom(.5, 40), at, .22, -.1)
c = flt(nz(LEN), "bandpass", [90, 520])*.022; c *= 1+.3*np.sin(np.arange(N)/SR*.7); F.put(c, 0, 1); F.put(flt(nz(LEN), "bandpass", [2500, 5200])*.0035, 0, 1, .4)
for at in (7.6, 41.8, 55.2): t = t_(2.4); F.put(flt(signal.sawtooth(2*np.pi*(310*t+1.0*np.sin(2*np.pi*1.1*t)*30)), "lowpass", 700)*np.sin(np.pi*t/2.4)**2, at, .010, .7)
# ---------- voices ----------
for k, at in T["lines"].items():
    a, _sr = sf.read(vd/f"{k}.wav"); w = LN[k]["who"]
    if w == "bea": a = np.tanh(flt(flt(a, "highpass", 380, 4), "lowpass", 3600, 4)*2.6)*.52; F.put(sfx("radio"), at-.10, .6); g = .95
    elif w == "gloom":
        scary = at < 34; low = signal.resample_poly(a, 5, 4)[:len(a)]; body = flt(a, "lowpass", 5200); sub = flt(np.interp(np.arange(len(a)), np.arange(len(a)), a)*np.sign(np.sin(2*np.pi*52*np.arange(len(a))/SR)), "lowpass", 320)
        a = rev(body+(.55 if scary else .22)*sub, .42 if scary else .16, 2.0 if scary else .9, 3600); g = 1.05 if scary else 1.1
    else: a = rev(flt(a, "highpass", 110), .10 if at < 28 or at > 31 else .25, .7); g = 1.0
    V.put(a, at, g*.92)
# ---------- mix: music steps back under dialogue ----------
bed = F.b*.8+M.b*.72
voc = lambda b, a, z: 20*np.log10(np.sqrt((flt(b[int(a*SR):int(z*SR)].mean(1), "highpass", 200)**2).mean())+1e-9)   # level in the speech range
duck = np.ones(N)
for k, at in T["lines"].items():   # pull the bed down just enough that every line clears it by 11 dB
    z = at+LN[k]["dur"]; g = min(.7, 10**((voc(V.b, at, z)-voc(bed, at, z)-11)/20)); i, j = int((at-.10)*SR), int((z+.05)*SR); duck[max(i, 0):j] = np.minimum(duck[max(i, 0):j], g)
w = signal.windows.hann(int(.16*SR)); duck = np.convolve(np.pad(duck, len(w), mode="edge"), w/w.sum(), "same")[len(w):-len(w)][:, None]; bed = bed*duck
mix = V.b+bed; end = np.ones(N); q = int(.9*SR); end[-q:] = np.linspace(1, 0, q)**1.5; mix *= end[:, None]; mix = np.tanh(mix*1.05); mix /= np.abs(mix).max()/.95
tmp = out+".raw.wav"; sf.write(tmp, mix, SR); subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", tmp, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.82:level=false", "-ar", "48000", out], check=True); Path(tmp).unlink()
print("speech over bed, dB:", {k: round(float(voc(V.b, at, at+LN[k]["dur"])-voc(bed, at, at+LN[k]["dur"])), 1) for k, at in T["lines"].items()})
