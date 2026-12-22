"""Original score, synthesized from scratch with numpy and timed to timeline.json.  Follows the script's audio cues scene by scene."""
import json, os, numpy as np, soundfile as sf
from numpy.fft import rfft, irfft
from concurrent.futures import ThreadPoolExecutor
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
T = json.load(open(f"{R}/build/timeline.json")); SR = 44100; N = 360 * SR
st = [s["start"] for s in T] + [360.0]
line = lambda i, j: T[i-1]["start"] + T[i-1]["lines"][j]["t"]
end = lambda i, j: line(i, j) + T[i-1]["lines"][j]["dur"]
dry, wet = np.zeros((2, N)), np.zeros((2, N)); rng = np.random.default_rng(5)
A4 = 440.0
def hz(n):
    k = {"C":0,"D":2,"E":4,"F":5,"G":7,"A":9,"B":11}[n[0]]; i = 1
    if n[1] in "#b": k += 1 if n[1] == "#" else -1; i = 2
    return A4 * 2 ** ((k + 12 * (int(n[i:]) + 1) - 69) / 12)
def put(x, t, amp, pan=0., send=.4):
    a = int(t * SR); x = x[:max(0, N - a)]
    if a < 0 or not len(x): return
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    for c, g in ((0, l), (1, r)): dry[c, a:a+len(x)] += x * amp * g; wet[c, a:a+len(x)] += x * amp * g * send
tt = lambda d: np.arange(int(d * SR)) / SR
def env(d, a, r):
    t = tt(d); return np.clip(t / max(a, 1e-3), 0, 1) ** 1.5 * np.clip((d - t) / max(r, 1e-3), 0, 1) ** 1.5
def lp(x, fc):
    X = rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return irfft(X / (1 + (f / fc) ** 4), len(x))
def bp(x, lo, hi):
    X = rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X[(f < lo) | (f > hi)] = 0; return irfft(X, len(x))
def piano(n, t, amp=.2, d=4., pan=0., send=.55):
    f, x = hz(n), tt(d); s = sum(np.sin(2*np.pi*f*h*(1+.0004*h*h)*x) * np.exp(-x*(.8+.55*h)) / h**1.6 for h in range(1, 8))
    s += .02 * rng.standard_normal(len(x)) * np.exp(-x * 90); put(s * env(d, .004, .4), t, amp, pan, send)
def strings(ns, t, d, amp=.06, a=1.2, r=1.5, fc=1500, trem=0., send=.6):
    for k, n in enumerate(ns):
        x = tt(d); s = 0
        for v, det in enumerate((-.0035, 0, .004)):
            ph = 2*np.pi*hz(n)*(1+det)*x + .012*hz(n)/5*np.sin(2*np.pi*(4.8+v*.3)*x + v + k)/1.
            s = s + sum(np.sin(h*ph + v*h) / h for h in range(1, 9))
        if trem: s = s * (.6 + .4 * np.sign(np.sin(2*np.pi*trem*x)))
        put(lp(s, fc) * env(d, a, r), t, amp, (k / max(1, len(ns)-1) - .5) * .9, send)
def brass(ns, t, d, amp=.09, fc=1900):
    for k, n in enumerate(ns):
        x = tt(d); ph = 2*np.pi*hz(n)*x; s = sum(np.sin(h*ph+.3*h)/h**.9 for h in range(1, 11)); put(lp(s, fc)*env(d, .06, .35), t, amp, (k-1)*.3, .5)
def drone(n, t, d, amp=.12, a=2, r=2):
    x = tt(d); f = hz(n); s = np.sin(2*np.pi*f*x)+.5*np.sin(2*np.pi*f*1.004*x)+.35*np.sin(4*np.pi*f*x+.6*np.sin(.7*x))+.2*np.sin(6*np.pi*f*x); put(s*env(d,a,r)*(.85+.15*np.sin(2*np.pi*.17*x)), t, amp, 0, .2)
def taiko(t, amp=.5, f=62, pan=0.):
    x = tt(1.1); s = np.sin(2*np.pi*(f*x + 26*(1-np.exp(-x*22))/22*2))*np.exp(-x*5.5) + .25*lp(rng.standard_normal(len(x)), 1200)*np.exp(-x*28); put(s, t, amp, pan, .35)
def tick(t, amp=.12, pan=0., f=3200):
    x = tt(.09); put((bp(rng.standard_normal(len(x)), f*.7, f*1.6)*2 + .4*np.sin(2*np.pi*f*.4*x))*np.exp(-x*70), t, amp, pan, .35)
def heart(t, amp=.5):
    for dt, g in ((0, 1), (.24, .7)):
        x = tt(.35); put(np.tanh(1.8*np.sin(2*np.pi*(46*x+3*(1-np.exp(-x*30))))*np.exp(-x*13)), t+dt, amp*g, 0, .12)
def metal(t, amp=.12, f=190, pan=0.):
    x = tt(2.2); put(sum(np.sin(2*np.pi*f*m*x+m)*np.exp(-x*(1.8+m*.7))/(1+.25*m) for m in (1, 1.48, 2.09, 2.56, 3.39, 4.08, 5.43)), t, amp, pan, .6)
def noise(t, d, lo, hi, amp, a, r, pan=0., am=0):
    x = tt(d); s = bp(rng.standard_normal(len(x)), lo, hi); s /= np.abs(s).max()
    if am: s *= .55 + .45*np.sign(np.sin(2*np.pi*am*x + 5*np.sin(2*np.pi*.7*x)))
    put(s*env(d, a, r), t, amp, pan, .4)
def alarm(t, amp=.035):
    x = tt(.9); put(np.sin(2*np.pi*(620*x + 60*np.sin(2*np.pi*1.1*x)/(2*np.pi*1.1)))*env(.9, .05, .3), t, amp, .4, .7)
def boom(t, amp=.8):
    x = tt(3.); put(np.sin(2*np.pi*(30*x + 60*(1-np.exp(-x*7))/7))*np.exp(-x*1.7)+.3*lp(rng.standard_normal(len(x)), 500)*np.exp(-x*5), t, amp, 0, .3)
def giggle(t, amp=.05):   # children's laughter as distant music-box bells
    for k, n in enumerate(("E6","G6","A6","G6","C7","A6")): x = tt(1.2); f = hz(n); put((np.sin(2*np.pi*f*x)+.4*np.sin(2*np.pi*f*2.76*x))*np.exp(-x*6), t+k*.13, amp*(1-k*.08), -.4+k*.15, .9)

# 1 cold open: distorted heartbeat, low tension building, impact, silence
W1 = line(1, 5); t = .3
while t < W1 + .4: heart(t, .42 + .25*t/W1); t += 1.15 - .35*t/W1
drone("D1", 0, W1+1.4, .13, 3, .2); drone("A1", 7, W1-5.6, .07, 4, .2)
strings(["D3","F3","A3"], 7.5, 7, .022, 3, 2, 900); strings(["D3","G#3","C4"], 14, W1-13.4, .032, 3, .25, 1300, 7)
B1 = W1 + .95; boom(B1, .9); metal(B1, .13, 120)
# 2 melancholic piano, laughter fading
s, e = st[1], st[2]; mel = [("A4",0),("E4",.9),("C5",1.8),("B4",3.0),("G4",4.2),("A4",5.4),("D4",6.6),("F4",7.4),("E4",8.6)]; bass = [("A2",0),("F2",3),("C3",5.4),("G2",8.4)]
giggle(s+.5, .06); giggle(s+3.6, .045); giggle(s+7.2, .028); giggle(s+10.8, .014)
for rep in range(3):
    o = s + .5 + rep*10.2
    for n, d in mel:
        if o+d < e-1.5: piano(n, o+d, .17, 4, .15)
    for n, d in bass:
        if o+d < e-1.5: piano(n, o+d, .17, 5, -.2)
strings(["A2","E3","C4"], s+10, 9, .02, 3, 3, 900); strings(["D3","G#3","B3","F4"], line(2, 4), e-line(2, 4), .032, 4, .5, 1300, 6)
for k in range(5): taiko(line(2, 4)+3+k*.9, .28)
# 3 slow ominous pulse
s, e = st[2], st[3]; t = s+.3; k = 0
while t < e-.5: taiko(t, .36, 48); (tick(t+.6, .05, .5) if k % 2 else None); t += 1.2; k += 1
drone("C2", s, e-s, .1); strings(["C3","Eb3","F#3"], s+4, 11, .024, 4, 3, 900); strings(["C3","Eb3","Ab3"], s+15, 6, .026, 2, 2, 1000)
for k in range(56):
    tk = line(3, 5) + k*.15
    if tk < e-.4: tick(tk, .05+.03*(k % 4 == 0), (-1)**k*.5, 2600)
strings(["Ab2","C3","F#3"], line(3, 5), e-line(3, 5), .032, 2, .3, 1300, 8)
# 4 rising electrical distortion -> burst -> triumphant orchestra
s, e = st[3], st[4]; C4 = line(4, 1) + .9; noise(s+.3, C4-s-.3, 700, 6000, .11, C4-s-.8, .05, 0, 23); x = tt(C4-s); put(np.tanh(3*np.sin(2*np.pi*(55*x+ (90/(2*(C4-s)))*x*x)))*(x/x[-1])**2, s, .09, 0, .3)
boom(C4, .8); prog = [["D3","A3","D4","F#4"],["Bb2","F3","Bb3","D4"],["C3","G3","C4","E4"],["D3","A3","D4","F#4"]]; t = C4+.4; k = 0
while t < e-1:
    d = min(2.4, e-t); brass(prog[k % 4][1:], t, d, .042); strings(prog[k % 4], t, d+.5, .03, .3, .6, 2200)
    for dt in (0, 1.2, 1.8): (taiko(t+dt, .34) if t+dt < e-.8 else None)
    for q, n in enumerate(("D5","F#5","A5","F#5") if k % 2 == 0 else ("C5","E5","G5","E5")): (piano(n, t+q*.6, .05, 1.5, .4) if t+q*.6 < e-.6 else None)
    t += 2.4; k += 1
# 5 warm, increasingly unsettling
s, e = st[4], st[5]; wp = [["F3","A3","C4","E4"],["C3","G3","B3","E4"],["D3","A3","C4","F4"],["Bb2","F3","A3","D4"]]; t = s+.2; k = 0; L5 = line(5, 5)
while t < L5-.5:
    strings(wp[k % 4], t, 4.2, .027, 1, 1.4, 1500)
    for q, n in enumerate((wp[k % 4]*2)[:7]): piano(n[:-1]+str(int(n[-1])+1), t+q*.5, .07, 2.4, .3-.1*q)
    t += 3.6; k += 1
drone("B1", s+8, e-s-8, .05, 9, .4); strings(["F4","F#4"], s+10, L5-s-9, .006, 8, 1, 2500)
strings(["B2","F3","A#3","E4"], L5, line(5, 7)-L5+.3, .035, 3, .1, 1400, 9); boom(line(5, 7)+.3, .75); brass(["D3","A3","D4"], line(5, 7)+.32, 1.0, .06)
# 6 alarms, fragmented voices, accelerating heartbeat
s, e = st[5], st[6]
for k in range(6): alarm(s+1.6+k*1.7, .03 if k < 4 else .015)
for k in range(9): noise(s+3+k*2.4, .5, 350+k*60, 1500+k*90, .035, .05, .2, (-1)**k*.7, 9+k)
t = s+.3
while t < e-.6: u = (t-s)/(e-s); heart(t, .34+.14*u); t += 1.1-.62*u
drone("E2", s, e-s, .09); strings(["E3","G3","B3"], s+8, 9, .024, 3, 3, 1000); strings(["E3","Bb3","D4"], line(6, 5), e-line(6, 5), .034, 3, .2, 1500, 8); brass(["E2","B2","E3"], line(6, 6)+4.5, 1.2, .06)
# 7 suspense percussion + repeating motif
s, e = st[6], st[7]; L7 = line(7, 5); t = s+.3; k = 0; motif = ["E5","B4","C5","F#4"]
while t < L7-.3:
    if k % 8 == 0: taiko(t, .32)
    if k % 8 in (3, 6): taiko(t, .17, 90, .3)
    tick(t, .06+.05*(k % 4 == 0), (-1)**k*.4); 
    if k % 2 == 0: piano(motif[(k//2) % 4], t, .085, 2.2, -.3, .8)
    t += .28; k += 1
drone("E2", s, L7-s, .07); strings(["E3","B3","F#4"], line(7, 2), 9, .02, 3, 3, 1300)
strings(["A2","E3","A3","C4"], L7, 5, .03, 1.5, 2, 1000); strings(["F2","C3","A3","C4"], L7+4.2, e-L7-4.2, .03, 1.5, .8, 1000)
for k, n in enumerate(("C5","B4","A4","E4","F4","E4","D4")): (piano(n, L7+.6+k*1.3, .13, 3.5) if L7+.6+k*1.3 < e-.8 else None)
# 8 battle, then the garden, then the truth
s, e = st[7], st[8]; G8 = line(8, 6); t = s+.3; k = 0
while t < G8-.1:
    hot = t > line(8, 5)-.1; pat = (1,0,0,1,0,0,1,0) if not hot else (1,0,1,1,0,1,1,1)
    if pat[k % 8]: taiko(t, .4 if hot else .27, 62 if k % 8 == 0 else 78, (-1)**k*.25)
    if hot and k % 2: tick(t, .09, .3)
    if k % 8 == 0: brass([["D3","F3","A3"],["Bb2","D3","F3"],["G2","Bb2","D3"],["A2","C#3","E3"]][(k//8) % 4], t, 1.0, .045 if hot else .026); strings(["D3","A3","D4"], t, 1.7, .02, .1, .4, 1700, 7)
    t += .2; k += 1
for q in range(5): metal(line(8, 5)+.6+q*.85, .06, 170+q*37, (-1)**q*.6)
strings(["F3","A3","C4"], G8, line(8, 8)-G8, .022, 1.2, .5, 1200)
for q, n in enumerate(("C5","A4","F4","A4","C5","E5","D5","A4","Bb4","G4","E4","F#4")): (piano(n, G8+.3+q*.72, .09, 2.5, .2) if G8+.3+q*.72 < line(8, 8)-.3 else None)
boom(line(8, 8)+.5, .6); strings(["D3","G#3","C#4"], line(8, 8), e-line(8, 8)+1, .036, .3, 1, 1500, 8)
# 9 one sustained note
s, e = st[8], st[9]; strings(["A4"], s, e-s, .02, 3, 1.5, 2600, 0, .9); drone("A1", s, e-s, .045, 4, 2); boom(line(9, 2)+.1, .6)
for q, n in enumerate(("A3","C4","E4","B3")): piano(n, line(9, 3)+1+q*3.1, .09, 5, 0, .9)
strings(["A2","E3","Bb3"], line(9, 6), e-line(9, 6), .026, 1.5, .3, 1200, 6)
# 10 magnetic distortion, metal
s, e = st[9], st[10]; K = line(10, 3) + .55
x = tt(K-s); put(np.tanh(4*np.sin(2*np.pi*(49*x+2.5*np.sin(2*np.pi*.8*x))))*np.clip(x/3, 0, 1)*(.6+.4*np.sin(2*np.pi*6*x)), s, .06, 0, .3); noise(s+1, K-s-1, 200, 1800, .04, 4, .1, 0, 13)
for q in range(9): (metal(s+1.8+q*1.25, .07+.006*q, 110+(q*47) % 130, (-1)**q*.5), taiko(s+1.8+q*1.25, .32))
boom(K, .95); metal(K, .16, 84); piano("A2", K+.5, .16, 5)
R1 = line(10, 4); strings(["F3","A3","C4","F4"], R1, 3.4, .034, 1, .8, 1700); strings(["D3","A3","C4","F#4"], line(10, 5), e-line(10, 5), .034, 2, .6, 1500, 6)
for q in range(8): taiko(line(10, 5)+.4+q*1.15, .3)
# 11 music gone, low heartbeat; surge; two seconds of silence; loss
s, e = st[10], st[11]; W2 = line(11, 2); t = s+.8
while t < W2+.3: heart(t, .42); t += 1.25
S2 = W2 + .95; noise(W2-.3, 1.35, 80, 5000, .16, 1.2, .1, 0, 0); boom(S2, .9)
O = line(11, 3)-.1; strings(["A2","E3","C4"], O, 7, .03, 1.5, 2.5, 1000); strings(["F2","C3","A3"], O+5.6, 5, .03, 1.5, 2, 1000); boom(line(11, 5)+2.1, .55); strings(["D2","A2","F3","G#3"], line(11, 5)+1.8, e-line(11, 5)-1.8, .034, .8, .5, 1100)
for q, n in enumerate(("E4","C4","B3","A3","C4","A3")): (piano(n, O+.6+q*1.6, .11, 4) if O+.6+q*1.6 < e-1 else None)
# 12 slow, sorrowful strings; final piano note; fade to silence
s, F = st[11], line(12, 11); ch = [["A2","E3","A3","C4"],["F2","C3","A3","C4"],["C3","G3","C4","E4"],["G2","D3","B3","D4"],["D3","A3","D4","F4"],["A2","E3","C4","E4"],["E2","B2","G#3","D4"]]
t = s+.2; k = 0
while t < F-1.6: strings(ch[k % 7], t, min(5.6, F-.3-t+.6), .03+.0012*k, 1.6, 1.6, 1150); t += 4.6; k += 1
for q, n in enumerate(("E4","C5","B4","A4","G4","E4","F4","A4","G4","D4","E4","C5","B4","E4")): (piano(n, s+1.2+q*2.3, .1, 4.5, .1) if s+1.2+q*2.3 < F-1.5 else None)
piano("A2", F+.75, .3, 3.0, -.1, .9); piano("A4", F+.75, .22, 3.0, .1, .9)

# room
L = int(2.6*SR); ir = rng.standard_normal((2, L))*np.exp(-np.arange(L)/SR*2.6); ir = np.stack([lp(c, 4200) for c in ir]); ir /= np.sqrt((ir**2).sum(1, keepdims=True))
M = 1 << int(np.ceil(np.log2(N+L)))
with ThreadPoolExecutor(2) as ex: rv = list(ex.map(lambda c: irfft(rfft(wet[c], M)*rfft(ir[c], M), M)[:N], (0, 1)))
mix = dry + .55*np.stack(rv)
# hard silences called for in the script
g = np.ones(N); 
def mute(a, b, fi=.35): 
    i, j, f = int(a*SR), int(b*SR), int(fi*SR); g[i:i+f] *= np.linspace(1, 0, f); g[i+f:j] = 0
mute(B1+.5, st[1]); mute(S2+.75, O-.05)
f = int(1.3*SR); g[-f:] *= np.linspace(1, 0, f)**1.5
# sit under the voice
duck = np.ones(N)
for sc in T:
    for l in sc["lines"]: duck[int((sc["start"]+l["t"]-.12)*SR):int((sc["start"]+l["t"]+l["dur"]+.1)*SR)] = .36
w = int(.22*SR); cs = np.cumsum(np.r_[np.zeros(w), duck, np.ones(w)*duck[-1]]); duck = ((cs[2*w:] - cs[:-2*w]) / (2*w))[:N]
mix = mix*g*duck; mix = .42*np.tanh(mix*1.15)/1.15
print("peak", np.abs(mix).max().round(3), "rms dB per scene", [round(20*np.log10(np.sqrt((mix[:, int(a*SR):int(b*SR)]**2).mean())+1e-9), 1) for a, b in zip(st, st[1:])])
os.makedirs(f"{R}/assets/score", exist_ok=True); sf.write("/tmp/claude-0/s/718547039315/scratchpad/score.wav", mix.T, SR)
