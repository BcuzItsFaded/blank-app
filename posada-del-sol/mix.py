"""City, corridors, creaking doors, music box and a distant laugh.  Synthesize thunder, whispers, scratching, chewing, the telephone and the rest under the voices.  usage: python3 mix.py DIR"""
import json, sys
import numpy as np, soundfile as sf
d = sys.argv[1]; SR = 24000; tm = json.load(open(f"{d}/timing.json")); DUR = tm["dur"]; N = int(SR * DUR); cue = tm["cues"]
rng = np.random.default_rng(29); t = np.arange(N) / SR; TAU = 2 * np.pi; mix = np.zeros((N, 2))
starts = [a for _, a in tm["shots"]] + [DUR]; at = {n: starts[i] for i, (n, _) in enumerate(tm["shots"])}
voice, _ = sf.read(f"{d}/narration.wav", dtype="float32"); voice = voice[:N]
def env(a, b, f=2.0): return np.clip((t - a) / f + .5, 0, 1) * np.clip((b - t) / f + .5, 0, 1)
def band(x, lo, hi):
    f = np.fft.rfft(x); q = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(f / (1 + (lo / np.maximum(q, 1)) ** 4) / (1 + (q / hi) ** 4), len(x))
def noise(lo, hi): x = band(rng.standard_normal(N), lo, hi); return x / (np.abs(x).std() + 1e-9)
def add(x, g=1.0, pan=0.0): mix[:, 0] += x * g * (1 - pan); mix[:, 1] += x * g * (1 + pan)
def hit(at, s, g, pan=0.0):
    i = int(at * SR); n = min(len(s), N - i)
    if i >= 0 and n > 0: mix[i:i+n, 0] += s[:n] * g * (1 - pan); mix[i:i+n, 1] += s[:n] * g * (1 + pan)
def burst(dur, lo, hi): n = int(SR * dur); x = band(rng.standard_normal(n), lo, hi); return x / (np.abs(x).max() + 1e-9) * np.hanning(n)
def note(f, dur, decay, partials=((1, 1),)): u = np.arange(int(SR * dur)) / SR; return sum(a * np.sin(TAU * f * r * u) for r, a in partials) * np.exp(-u * decay) * np.minimum(1, u * 200) * np.minimum(1, (dur - u) * 20)
def echo(x, wet=.4, gap=.17, n=6):
    out = np.concatenate([x, np.zeros(int(SR * gap * n * 1.2))]).copy()
    for k in range(1, n + 1): i = int(SR * gap * k * (1 + .03 * k)); m = min(len(x), len(out) - i); out[i:i+m] += x[:m] * wet ** k
    return out
def heart(at, g): [hit(at + o, note(52, .34, 13, ((1, 1), (1.9, .35))), g * a) for o, a in ((0, 1), (.21, .65))]
def whisperize(x):                                         # keep the shape of speech, swap the voice for breath
    n, h = 512, 128; w = np.hanning(n); x = np.pad(x, (n, n)); out = np.zeros(len(x))
    for i in range(0, len(x) - n, h):
        f = np.fft.rfft(x[i:i+n] * w); mag = np.convolve(np.abs(f), np.ones(7) / 7, "same"); out[i:i+n] += np.fft.irfft(mag * np.exp(1j * rng.uniform(0, TAU, len(f)))) * w
    out = band(out, 700, 7000); return out / (np.abs(out).max() + 1e-9)
def sting(at, g, f=290):
    u = np.arange(int(SR * 2.2)) / SR; x = 0
    for j, q in enumerate((1, 1.06, 1.414, 1.5, 2.03)): x = x + np.sin(TAU * f * q * u + 5 * np.sin(TAU * (5 + j) * u))
    hit(at, np.tanh(x * .8) * np.exp(-u * 2.1) * np.minimum(1, u * 90), g * .55); hit(at, band(rng.standard_normal(SR), 30, 300) * np.exp(-np.arange(SR) / SR * 5), g * 1.6); hit(at, burst(.22, 1800, 9000), g * .7)
def swell(end, dur, g):                                    # air rushing in before something happens
    u = np.arange(int(SR * dur)) / SR; hit(end - dur, band(rng.standard_normal(len(u)), 200, 3500) * (u / dur) ** 3 * np.minimum(1, (dur - u) * 40), g)

def secs(dur): return np.arange(int(SR * dur)) / SR
def thunder(when, g, pan=0.0):
    u = secs(3.2); x = band(rng.standard_normal(len(u)), 25, 190); x = x / np.abs(x).max() * np.exp(-u * 1.1) * np.minimum(1, u * 14) * (1 + .7 * np.sin(TAU * 5.3 * u) * np.exp(-u * 1.5)); hit(when, x, g, pan); hit(when, burst(.3, 600, 5000), g * .35, pan)
def creak(when, dur, g, f=210, pan=0.0):                   # a dry hinge: a slow train of clicks with a woody ring
    u = secs(dur); ph = np.cumsum(32 + 22 * np.sin(TAU * .9 * u / dur) + 9 * np.sin(TAU * 3.1 * u)) / SR; clicks = (np.diff(np.floor(ph), prepend=0) > 0).astype(float)
    ring = note(f * 4.1, .05, 90, ((1, 1), (1.7, .6), (2.9, .3))); x = np.convolve(clicks, ring)[:len(u)] * np.sin(np.pi * u / dur) ** .5; hit(when, x, g, pan)
def thud(when, g, f=70, pan=0.0): hit(when, note(f, .6, 9, ((1, 1), (1.6, .5))), g, pan); hit(when, burst(.12, 80, 1800), g * .9, pan)
def clink(when, f, g, pan=0.0): hit(when, note(f, .5, 9, ((1, 1), (2.76, .5), (5.4, .25))), g, pan)
def slam(when, g, pan=0.0): thud(when, g, 55, pan); hit(when, echo(burst(.09, 150, 4500), .45, .07, 6), g * .9, pan)
def scratch(when, g, pan=0.0):
    for i in range(3): u = secs(.34); x = band(rng.standard_normal(len(u)), 900, 5200); x = x / np.abs(x).max() * (.55 + .45 * np.sign(np.sin(TAU * (46 + 9 * i) * u))) * np.sin(np.pi * u / .34); hit(when + i * .1, x, g * (1 - .2 * i), pan)
def chew(a, b, g):
    x = a
    while x < b:
        for j in range(4): hit(x + j * .028 + rng.uniform(0, .012), burst(.03, 700, 4200), g * rng.uniform(.4, 1), rng.uniform(-.2, .2))
        hit(x + .14, burst(.09, 120, 900), g * .5); x += .35 + rng.uniform(-.03, .05)
def steps(a, b, gap, g, pan=0.0, lo=150, hi=2200):
    for x in np.arange(a, b, gap): hit(x, burst(.11, lo, hi), g * rng.uniform(.75, 1), pan + rng.uniform(-.15, .15))
def ringing(a, dur, g):                                    # an old bell telephone
    u = secs(dur); x = sum(np.sin(TAU * f * u) * w for f, w in ((940, 1), (1180, .8), (2350, .35), (3120, .2))) * (.55 + .45 * np.sin(TAU * 21 * u)) ** 2
    hit(a, x * np.minimum(1, u * 60) * np.minimum(1, (dur - u) * 30), g, .15); hit(a + dur, note(940, .5, 7, ((1, 1), (1.26, .8))), g * .9, .15)
def chirp(when, g, pan): u = secs(.11); hit(when, np.sin(TAU * np.cumsum(2900 + 1600 * np.sin(np.pi * u / .11) + rng.uniform(-300, 300)) / SR) * np.hanning(len(u)), g, pan)
def glass(when, g):
    hit(when, burst(.5, 1500, 9500), g * 1.5); thud(when, g, 90)
    for i in range(46): clink(when + .02 + rng.exponential(.22), rng.uniform(2100, 5600), g * rng.uniform(.04, .16), rng.uniform(-.7, .7))

C = [c["t"] for c in cue]; SCARE = at["scare"]; END = at["note"]
def rumble(when, dur, g, pan=0.0):                        # something very large moving under water
    u = secs(dur); x = band(rng.standard_normal(len(u)), 20, 110); x = x / np.abs(x).max() + .5 * np.sin(TAU * np.cumsum(38 + 7 * np.sin(TAU * .8 * u)) / SR); hit(when, x * np.sin(np.pi * u / dur) ** .8, g, pan)
def roar(when, dur, g, f=72, pan=0.0):
    u = secs(dur); fr = f * (1 + .5 * np.sin(np.pi * u / dur) + .03 * np.sin(TAU * 31 * u)); ph = np.cumsum(fr) / SR
    x = sum(np.sin(TAU * k * ph + k) / k ** .7 for k in range(1, 14)); x = x * (1 + .8 * band(rng.standard_normal(len(u)), 20, 90) / .2) + band(rng.standard_normal(len(u)), 250, 2600) * 9
    x = np.tanh(x * .5) * np.minimum(1, u * 14) * np.minimum(1, (dur - u) * 3); hit(when, echo(x, .35, .21, 4), g, pan)
def hiss(when, dur, g, pan=0.0): u = secs(dur); x = band(rng.standard_normal(len(u)), 3200, 9000); hit(when, x / np.abs(x).max() * np.sin(np.pi * u / dur) ** .7, g, pan)
def splash(when, g, pan=0.0):
    u = secs(1.3); x = band(rng.standard_normal(len(u)), 300, 6500); hit(when, x / np.abs(x).max() * np.exp(-u * 3.4) * np.minimum(1, u * 60), g, pan); thud(when, g * .7, 62, pan)
    for i in range(16): drip(when + .15 + rng.exponential(.3), g * .2, pan + rng.uniform(-.4, .4))
def drip(when, g, pan=0.0):
    u = secs(.16); f = rng.uniform(700, 1300); hit(when, echo(np.sin(TAU * np.cumsum(f * (1 + 2.2 * u / .16)) / SR) * np.exp(-u * 26) * np.minimum(1, u * 300), .35, .12, 3), g, pan)
def wood(when, g, pan=0.0): hit(when, note(210, .3, 16, ((1, 1), (2.3, .7), (3.9, .4))), g, pan); hit(when, burst(.09, 900, 5000), g * 1.2, pan)
def frog(when, g, pan=0.0):
    for i in range(2): u = secs(.17); f = 330 + rng.uniform(-60, 60); hit(when + i * .22, np.sin(TAU * f * u + 3 * np.sin(TAU * f * .5 * u)) * (.6 + .4 * np.sign(np.sin(TAU * 34 * u))) * np.sin(np.pi * u / .17), g, pan)
def stroke(when, g, pan=0.0): u = secs(.55); x = band(rng.standard_normal(len(u)), 300, 2400); hit(when, x / np.abs(x).max() * np.sin(np.pi * u / .55) ** 2, g, pan); drip(when + .5, g * .3, pan)

def box(when, g, notes, step=.42, pan=0.0):             # music box
    for i, n in enumerate(notes):
        if n: hit(when + i * step + rng.uniform(-.012, .012), echo(note(n, 1.4, 4.2, ((1, 1), (2.0, .25), (3.01, .35), (5.4, .08))), .3, .26, 3), g, pan)
TUNE = (1319, 1568, 1976, 1760, 1568, 0, 1319, 1175, 1319, 1568, 1480, 0, 1319, 988, 1175, 0)
def giggle(when, g, pan=0.0, n=6):                          # a far-off child's laugh: short voiced "ha"s falling in pitch
    f0 = rng.uniform(560, 640)
    for i in range(n):
        u = secs(.13); f = f0 * (1 - .045 * i) * (1 + .16 * np.sin(np.pi * u / .13)); ph = np.cumsum(f) / SR
        y = sum(np.sin(TAU * k * ph) * a for k, a in ((1, .7), (2, 1), (3, .5), (4, .3), (5, .15))) + band(rng.standard_normal(len(u)), 1500, 4500) * 1.5
        hit(when + i * .17, echo(y * np.sin(np.pi * u / .13) ** 1.4, .45, .19, 5), g * (1 - .08 * i), pan)

QUIET = C[9] + (cue[9]["end"] - C[9]) * .5                  # sudden silence before the laugh
dr = sum(np.sin(TAU * f * t + p) * a for f, a, p in ((49, 1, 0), (49.6, .8, 1), (73.4, .45, 2), (98, .25, .5), (103.8, .2, 3))) * (.75 + .25 * np.sin(TAU * .06 * t))
add(np.tanh(dr) * env(0, at["dare"] + 4, .2) * (1 - .9 * env(QUIET - .2, QUIET + 2.5, .15)) * (1 - .6 * env(at["gardens"], at["failed"], .8)) * (1 + .5 * env(46, 75, 3) + .6 * env(112, 122, 2)), .04)
add(noise(150, 900) * (.7 + .3 * np.sin(TAU * .09 * t)) * env(0, 15.6, .4) + noise(150, 900) * env(at["notorious"], at["evidence"], .5), .012, -.1)     # city
add(noise(300, 1200) * (.6 + .4 * np.sin(TAU * .23 * t) * np.sin(TAU * .11 * t)) * env(at["girl"], at["gift"], 1.0), .007, .2)                               # air in the corridors
for x in (1.6, 6.8, 12.6, at["notorious"] + 2.0): u = secs(.7); hit(x, (np.sin(TAU * 392 * u) + np.sin(TAU * 494 * u)) * np.sin(np.pi * u / .7) ** .3, .006, rng.uniform(-.8, .8))   # distant horns
for x in (C[1], at["failed"] + .6, at["girl"], at["passage"], at["dream"]): hit(x, note(58, 3.5, 1.1, ((1, 1), (1.5, .55), (2.02, .3))), .12)
box(.3, .05, TUNE[:5])
giggle(C[2] + 3.2, .022, .5)
# 2
box(at["gardens"] + .3, .032, (784, 988, 1175, 0, 1047, 880, 784, 0) * 2, .36, -.2); [drip(x, .02, rng.uniform(-.5, .5)) for x in np.arange(at["gardens"] + .2, at["theater"], .35)]
swell(at["theater"] + 2.0, 1.2, .07); hit(at["theater"] + 2.0, note(262, 3.0, 1.3, ((1, 1), (2, .6), (3, .3), (4.2, .2))), .07)
a = at["failed"]; creak(a + .8, 1.6, .14, 110); rumble(a + .8, 3.0, .12); thud(a + 2.4, .14, 60)
# 3
a = at["girl"]; box(a + .6, .04, TUNE[:8], .55); giggle(a + 3.6, .018, -.5, 4)
hit(at["unknown"] + .8, note(233, 2.0, 1.6, ((1, 1), (1.414, .7))), .08); creak(at["trapped"] + .2, 1.0, .08, 170)
a = at["trapped"]; u = secs(5); hit(a, band(rng.standard_normal(len(u)), 1500, 7000) * np.sin(np.pi * u / 5) ** .4, .007); thud(a + 1.9, .15, 90); thud(a + 2.5, .1, 90)
# 4
a = at["shadows"]; steps(a + .8, a + 4.2, .21, .05, -.6, 250, 2200); sting(a + 4.3, .09, 310)
steps(at["corridor"], QUIET - .3, .66, .12, 0, 90, 900); creak(at["corridor"] + 2.6, 1.1, .11, 130, .4)
giggle(at["laugh"] + .9, .085, .15, 7); creak(at["laugh"] + .5, 1.8, .16, 120); sting(at["laugh"] + 1.3, .1, 260); [heart(x, .25) for x in np.arange(at["laugh"] + 1.6, at["passage"], .62)]
# 5
a = at["passage"]; hit(a + .2, note(131, 5.0, .6, ((1, 1), (2, .7), (3, .4), (4, .25), (6, .12))), .06)
box(at["toys"] + .2, .05, TUNE, .46)
a = at["notdeco"]; creak(a + 1.2, 1.3, .09, 240); sting(a + 2.2, .08, 420)
a = at["offering"]; [hit(a + 1.9 + i * .08, burst(.05, 2000, 8000), .05, -.2) for i in range(4)]; swell(a + 2.9, .9, .09); giggle(a + 3.3, .04, .4, 4)
# 6
a = at["gift"]; box(a + .2, .065, TUNE, .4); box(a + 6.6, .05, TUNE[:8], .4); giggle(a + 2.2, .03, -.3, 5)
a = at["notorious"]; [clink(a + i * 2.3, 3000, .05) for i in range(1, 4)]; hit(a + 2.6, note(70, 2.0, 2, ((1, 1), (1.5, .7))), .14)
# 7
a = at["evidence"]; [hit(a + x, burst(.16, 1200, 6000), .06, -.2) for x in (.1, .9, 1.5)]; thud(a + 2.3, .28, 110)
[heart(x, .18) for x in np.arange(at["alive"] + .2, at["dream"], 1.0)]; box(at["alive"] + .3, .03, TUNE[:6], .5)
# 8
a = at["dream"]; swell(a + 3.6, 1.4, .1); box(a + .4, .03, (784, 988, 1175, 0, 1047, 880), .5)
box(at["waiting"] + .5, .035, TUNE[:6], .7, .3); giggle(at["waiting"] + 3.0, .02, .5, 4)
box(at["lonely"] + .3, .055, (1319, 1568, 1976, 0, 1760, 1568, 1319, 0, 1175), .62)        # winds down
a = at["dare"]; creak(a + .3, 2.3, .2, 100); [heart(x, .3) for x in np.arange(a + .5, a + 3.7, .7)]
swell(SCARE, .5, .12); giggle(SCARE + .05, .12, 0, 7); sting(SCARE, .32, 300); slam(SCARE, .2)

talk = (np.abs(voice) > .02).astype(float); w = int(SR * .5); c = np.cumsum(np.pad(talk, (w // 2 + 1, w - w // 2))); talk = np.minimum(1, (c[w:w + N] - c[:N]) / w * 3); mix *= (1.2 * (1 - .45 * talk))[:, None]
mix *= (1 - env(a + 3.85, SCARE - .03, .04))[:, None]                                        # sudden silence before the face
mix *= (1 - np.clip((t - (END - .08)) / .08, 0, 1))[:, None]
for i, f in enumerate((98, 116.5, 146.8)): add(np.sin(TAU * f * t + i) * env(END + .6, DUR - .6, .8), .008, (i - 1) * .4)
box(END + .6, .025, TUNE[:5], .55)
mix *= np.clip((DUR - .05 - t) / .8, 0, 1)[:, None]; mix += (voice * .85 / np.abs(voice).max())[:, None]
peak = np.abs(mix).max(); mix *= min(1, .97 / peak); sf.write(f"{d}/mix.wav", mix.astype(np.float32), SR); print("peak before limit", round(float(peak), 2))
