"""Builds narration (espeak-ng), synthesized music + SFX, and mixes audio.wav + vo.json."""
import numpy as np, subprocess, wave, json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "build"); os.makedirs(OUT, exist_ok=True)
SR = 44100; T = 60.0; N = int(SR * T); rng = np.random.default_rng(7)
LINES = [
 "Why does a firework explode into a perfect flower, instead of a messy blast? And how does it know which color to be?",
 "Most people think a firework is one big bang. It isn't. It's two explosions, seconds apart, doing completely different jobs.",
 "First, a small charge at the bottom launches the shell skyward, lighting a slow-burning fuse. Inside, packed paper layers hold tiny pellets called stars.",
 "At the top, the fuse reaches the main charge. It bursts the shell and ignites every star, flinging them outward in exactly the pattern they were packed.",
 "Color comes from metal salts. Strontium burns red, copper blue, barium green, sodium gold. Chemistry, painted across the sky.",
 "That's why you see the flower first and hear the boom later. A firework is chemistry, timing and geometry. Which burst is your favorite: ring, willow, or heart?",
]
def tts(text, path, speed):
    subprocess.run(["espeak-ng","-v","en-us+m3","-s",str(speed),"-p","28","-g","3","-w",path,text],check=True)
    w = wave.open(path); n = w.getnframes(); sr = w.getframerate()
    x = np.frombuffer(w.readframes(n), dtype=np.int16).astype(np.float32)/32768; w.close()
    return np.interp(np.arange(0, len(x)*SR/sr), np.arange(len(x))*SR/sr, x)
voice = np.zeros(N, np.float32); vo = []
for k, text in enumerate(LINES):
    sp = 150
    while True:
        x = tts(text, os.path.join(OUT, f"vo{k}.wav"), sp)
        if len(x)/SR <= 9.1 or sp >= 195: break
        sp += 6
    s = int((k*10 + 0.45)*SR); voice[s:s+len(x)] += x[:N-s]
    vo.append({"start": k*10+0.45, "dur": len(x)/SR, "text": text, "speed": sp})
    print(k+1, f"{len(x)/SR:.2f}s", "speed", sp)
json.dump(vo, open(os.path.join(OUT, "vo.json"), "w"))
voice *= 0.85/ max(1e-6, np.abs(voice).max())

t = np.arange(N)/SR
def add(sig, start, buf, g=1.0):
    s = int(start*SR); e = min(N, s+len(buf))
    if s < N: sig[s:e] += buf[:e-s]*g
def fnoise(n, lo, hi):
    X = np.fft.rfft(rng.standard_normal(n)); f = np.fft.rfftfreq(n, 1/SR)
    X[(f<lo)|(f>hi)] = 0; y = np.fft.irfft(X, n); return y/ (np.abs(y).max()+1e-9)
def tt(d): return np.arange(int(d*SR))/SR
def whoosh(d):
    x = tt(d); env = (x/d)**1.5*np.exp(-2*(x/d)**3)*3
    return fnoise(len(x),300,5000)*env*0.6 + np.sin(2*np.pi*(250+1800*(x/d)**2)*x)*env*0.12
def boom(d=1.6):
    x = tt(d); return (np.sin(2*np.pi*(38+60*np.exp(-6*x))*x)*np.exp(-3*x) + fnoise(len(x),40,900)*np.exp(-5*x)*0.8)
def pop():
    x = tt(0.4); return fnoise(len(x),1500,9000)*np.exp(-28*x)*0.9 + np.sin(2*np.pi*180*x)*np.exp(-20*x)*0.5
def crackle(d, dens=60):
    b = np.zeros(int(d*SR))
    for _ in range(int(d*dens)):
        p = rng.random()**1.6; i = int(p*(len(b)-900)); L = 600
        b[i:i+L] += fnoise(L,2500,12000)*np.exp(-np.arange(L)/90)*rng.uniform(.2,.7)*(1-p*.7)
    return b
def chime(f, d=1.3):
    x = tt(d); return (np.sin(2*np.pi*f*x)+0.3*np.sin(2*np.pi*2*f*x)+0.1*np.sin(2*np.pi*3*f*x))*np.exp(-3.5*x)*0.5
def tick():
    x = tt(0.08); return np.sin(2*np.pi*1500*x)*np.exp(-70*x)*0.6
def stinger():
    x = tt(0.7); f = 700*np.exp(-1.6*x); ph = 2*np.pi*np.cumsum(f)/SR
    return np.sign(np.sin(ph))*0.25*np.exp(-4*x)+np.sin(ph*0.5)*0.4*np.exp(-3*x)
def whistle(d):
    x = tt(d); f = 500+1900*(x/d); ph = 2*np.pi*np.cumsum(f)/SR; return np.sin(ph)*0.18*np.exp(-0.5*x)*(1-(x/d)**4)
def sparkle(d):
    b = np.zeros(int(d*SR))
    for _ in range(int(d*14)):
        i = int(rng.random()*(len(b)-4000)); x = tt(0.09); b[i:i+len(x)] += np.sin(2*np.pi*rng.uniform(2500,6000)*x)*np.exp(-40*x)*0.25
    return b

sfx = np.zeros(N, np.float32)
add(sfx, 3.0, whoosh(1.3), .7); add(sfx, 4.2, pop(), .9); add(sfx, 4.2, boom(1.2), .5); add(sfx, 4.3, crackle(2.8, 55), .5)
add(sfx, 13.5, stinger(), .8)
for i in range(7): add(sfx, 17.0+i*0.5, tick(), .6)
add(sfx, 21.5, boom(.9), .55); add(sfx, 21.6, whoosh(.9), .5)
add(sfx, 22.0, whistle(4.4), .6); add(sfx, 25.5, crackle(3.5, 30), .4)
add(sfx, 30.0, whoosh(1.2), .5); add(sfx, 32.6, boom(2.0), .9); add(sfx, 32.6, pop(), .8); add(sfx, 32.7, crackle(3.2, 70), .55)
add(sfx, 36.2, boom(2.0), .8); add(sfx, 36.2, pop(), .7); add(sfx, 36.3, crackle(3.2, 60), .5)
for tm, f in [(43.3,1046.5),(44.7,1318.5),(46.1,1568),(47.5,2093)]: add(sfx, tm, chime(f), .5)
add(sfx, 48.4, whoosh(.7), .7); add(sfx, 49.0, pop(), .8); add(sfx, 49.0, boom(1.2), .45); add(sfx, 49.1, crackle(2.6, 55), .5)
add(sfx, 50.3, pop(), 1.0); add(sfx, 50.3, boom(.9), .35)
add(sfx, 53.3, boom(2.6), 1.2); add(sfx, 53.3, crackle(2, 40), .4)
for tm in (54.5,55.5,56.4): add(sfx, tm, pop(), .7); add(sfx, tm, boom(1.0), .4); add(sfx, tm+.1, crackle(2.6, 55), .45)
add(sfx, 57.5, sparkle(2.5), .7)

chords = [[110,164.8,220,261.6],[87.3,130.8,174.6,220],[130.8,196,261.6,329.6],[98,146.8,196,246.9]]
pad = np.zeros(N, np.float32)
for ci in range(8):
    cs, ce = ci*7.5, (ci+1)*7.5; ch = chords[ci%4]
    env = np.clip((t-cs+1.2)/1.8,0,1)*np.clip((ce+1.2-t)/1.8,0,1)
    for f in ch: pad += (np.sin(2*np.pi*f*t)+0.25*np.sin(2*np.pi*2.003*f*t)+0.15*np.sin(2*np.pi*f*1.004*t))*env*0.05
pulse = np.sin(2*np.pi*55*t)*(0.5+0.5*np.sin(2*np.pi*1.0*t))**3*0.05
swell = np.ones(N)
for tm in (4.2,32.6,36.2,49.0,53.3,56.4): swell += np.exp(-((t-tm-0.4)/1.2)**2)*0.9
music = (pad+pulse)*swell
music[t<3.0] *= 0.7
venv = np.convolve(np.abs(voice), np.ones(4410)/4410, mode='same'); venv = np.clip(venv*8,0,1)
bed = (music*0.5 + sfx*0.55)*(1-0.4*venv)
mix = voice + bed; mix /= max(1e-6, np.abs(mix).max())/0.95
fade = np.clip(np.minimum(t, T-t)/0.6, 0, 1); mix *= fade
st = np.stack([mix, mix], 1)
w = wave.open(os.path.join(OUT,"audio.wav"),"wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((st*32767).astype(np.int16).tobytes()); w.close(); print("audio done")
