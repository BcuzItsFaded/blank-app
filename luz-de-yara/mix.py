"""Night wind, whispers, a taxi, radio noise, fire and screams.  Synthesize thunder, whispers, scratching, chewing, the telephone and the rest under the voices.  usage: python3 mix.py DIR"""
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

def whisper_(when, g, pan=0.0):                             # breathy syllables, no words
    for i in range(int(rng.integers(4, 7))):
        u = secs(.2); f = rng.uniform(900, 2400); y = band(rng.standard_normal(len(u)), f * .7, f * 1.4); hit(when + i * .19, echo(y / np.abs(y).max() * np.sin(np.pi * u / .2) ** 2, .4, .23, 4), g, pan)
def scream(when, dur, g, f=520, pan=0.0):
    u = secs(dur); fr = f * (1 + .6 * np.sin(np.pi * u / dur) + .04 * np.sin(TAU * 27 * u)); ph = np.cumsum(fr) / SR
    y = sum(np.sin(TAU * k * ph + k) / k ** .6 for k in range(1, 9)) + band(rng.standard_normal(len(u)), 500, 4500) * 8
    hit(when, echo(np.tanh(y * .8) * np.minimum(1, u * 12) * np.minimum(1, (dur - u) * 4), .35, .17, 4), g, pan)
def static(when, dur, g, pan=0.0):
    u = secs(dur); gate = np.repeat(rng.uniform(.1, 1, int(dur * 18) + 2), int(SR / 18) + 1)[:len(u)]; y = band(rng.standard_normal(len(u)), 600, 3600)
    hit(when, y / np.abs(y).max() * gate * np.minimum(1, (dur - u) * 20), g, pan); hit(when, np.sin(TAU * np.cumsum(1400 + 900 * np.sin(TAU * 2.3 * u)) / SR) * gate * .4, g * .5, pan)
def blaze(a, b, g):                                          # crackling fire
    u = secs(b - a); y = band(rng.standard_normal(len(u)), 100, 900); hit(a, y / np.abs(y).max() * np.minimum(1, u * 3) * np.minimum(1, (b - a - u) * 3), g * .5)
    for x in np.sort(rng.uniform(a, b - .1, int((b - a) * 14))): hit(x, burst(rng.uniform(.008, .03), 1500, 8000), g * rng.uniform(.2, 1), rng.uniform(-.7, .7))
def engine(a, b, g, f0=55, f1=55):
    u = secs(b - a); fr = f0 + (f1 - f0) * u / (b - a) + 1.5 * np.sin(TAU * 3.1 * u); ph = np.cumsum(fr) / SR
    y = sum(np.sin(TAU * k * ph) / k for k in range(1, 7)) * (1 + .4 * np.sin(TAU * ph * .5)) + band(rng.standard_normal(len(u)), 60, 500) * 2.5
    hit(a, y * np.minimum(1, u * 4) * np.minimum(1, (b - a - u) * 8), g)

GONE = at["gone"] + .5; DIE = at["dead"] + .8; POP = at["unlock"] + 1.6
wind = noise(180, 800) * (.6 + .4 * np.sin(TAU * .13 * t) * np.sin(TAU * .071 * t)); add(wind * (env(0, at["cold"], .5) + .4 * env(at["cold"], at["morning"], .5) + .5 * env(at["morning"], SCARE - .6, .5)), .016, -.2)
crick = noise(4200, 5200) * (np.sin(TAU * 27 * t) > .2) * (np.sin(TAU * 1.7 * t) > -.1); add(crick * (env(16, GONE, .4) + env(at["morning"], at["lastcall"], .6) * .5 + env(at["months"], at["it"], .5)), .0036, .45)
dr = sum(np.sin(TAU * f * t + p) * a for f, a, p in ((43.7, 1, 0), (44.3, .85, 1), (65.4, .45, 2), (87.3, .3, .5), (92.5, .22, 3))) * (.75 + .25 * np.sin(TAU * .057 * t))
add(np.tanh(dr) * env(0, SCARE - .6, .2) * (1 - .8 * env(GONE - .1, GONE + 2.0, .15)) * (1 - .6 * env(at["morning"], at["lastcall"], 1.0)) * (1 + .7 * env(39, 61, 3) + .5 * env(76, 91, 2) + .5 * env(116, 126, 2)), .042)
# 1
for x in (1.0, 5.2, 10.4, 15.2): whisper_(x, .035, rng.uniform(-.8, .8))
for x in (C[1], C[2]): hit(x - .2, note(52, 3.8, 1.0, ((1, 1), (1.5, .55), (2.02, .3))), .13)
for x in np.arange(at["hatuey"] + .2, at["never"] - .3, .92): thud(x, .12, 70); thud(x + .23, .07, 70)
blaze(at["hatuey"], at["never"], .03); swell(at["never"] + 2.6, 1.4, .09)
# 2
engine(at["road"], at["pull"] + 1.0, .03); swell(at["sees"] + 1.2, 1.0, .07); creak(at["pull"] + 1.4, .7, .09, 220); steps(at["pull"] + .3, at["pull"] + 2.2, .4, .08, .2, 150, 1600)
thud(GONE, .28, 55); hit(GONE, burst(.35, 2000, 7000), .05)
# 3
engine(at["drive"], at["mirror"], .032); engine(at["mirror"], at["chase"], .035, 58, 70); engine(at["chase"], at["radio"], .045, 75, 120)
swell(at["mirror"] + 1.6, 1.4, .1); [heart(x, .2 + (x - 36) * .03) for x in np.arange(36.5, 46, .66)]; rumble(at["chase"], 3.2, .2, -.5)
a = at["radio"]; static(a + .3, 3.0, .11); scream(a + 1.0, .9, .05, 640, .3); scream(a + 2.1, .8, .045, 480, -.3); sting(a + .3, .1, 280)
# 4
engine(at["cold"], at["brake"], .016); a = at["cold"]; hit(a + .4, band(rng.standard_normal(SR * 3), 2500, 8000) * np.sin(np.pi * secs(3) / 3), .006); [heart(x, .28) for x in np.arange(a + .5, at["who"], .85)]
hit(at["seat"] + .8, note(58, 3.0, 1.0, ((1, 1), (1.414, .6))), .18); sting(at["seat"] + .8, .14, 230); swell(at["figure"] + 1.5, 1.0, .08); whisper_(at["figure"] + .2, .05, .5); thud(at["home"], .3, 48); rumble(at["home"], 2.0, .12)
# 5
a = at["brake"]; u = secs(1.0); hit(a + .15, (np.sin(TAU * np.cumsum(1500 - 500 * u + 60 * np.sin(TAU * 37 * u)) / SR) + band(rng.standard_normal(len(u)), 1500, 4000) * 4) * np.minimum(1, u * 30) * np.minimum(1, (1 - u) * 3), .07); thud(a + 1.0, .3, 70)
a = at["loop"]; engine(a, at["phone"], .028, 70, 90); [clink(a + i * 1.2, 1500 - i * 110, .045) for i in range(5)]
a = at["phone"]; [hit(a + x, note(440, .18, 8), .05) for x in (.4, .75)]; hit(a + 1.6, note(180, .5, 5), .08)
a = at["lights"]; static(a + .4, 1.6, .03); [clink(a + x, 3400, .03) for x in (.45, .8, 1.3, 1.7, 2.3)]
# 6
a = at["expand"]; swell(a + 1.6, 1.6, .18); rumble(a + .2, 3.0, .2); blaze(a + 1.0, at["dead"] + .8, .06)
[thud(x, .13, 62) for x in np.arange(at["fire"] + .2, at["turn"], .8)]; [whisper_(at["fire"] + x, .04, rng.uniform(-.8, .8)) for x in (.6, 2.0, 3.2)]
a = at["turn"]; sting(a + .7, .22, 210); scream(a + .9, 2.0, .12, 210); slam(a + .7, .2)
a = at["dead"]; engine(a, DIE, .06, 55, 25); thud(DIE, .3, 45); [heart(x, .3) for x in np.arange(a + 1.6, at["morning"] - .3, .7)]
# 7
a = at["morning"]; [hit(a + x, np.sin(TAU * np.cumsum(2600 + 900 * np.sin(TAU * 9 * secs(.3))) / SR) * np.sin(np.pi * secs(.3) / .3), .012, rng.uniform(-.8, .8)) for x in (.4, .9, 2.1, 3.3)]
a = at["locked"]; [clink(a + x, 2200, .05) for x in (.3, 2.0, 2.25)]; thud(at["locked"] + 3.9, .1, 120); creak(at["missing"] + .6, 1.4, .07, 120)
static(at["lastcall"] + .2, 2.2, .025); C_R = [c["t"] for c in cue if c["who"] == "radio"][0]; static(C_R - .25, .25, .1); static(C_R + 1.5, .8, .08); swell(at["inside"] + 2.2, .9, .09)
# 8
a = at["months"]; engine(a, a + 4.8, .032, 70, 42); [heart(x, .22) for x in np.arange(at["it"], at["unlock"], .9)]; hit(at["it"] + .2, note(52, 3.0, 1.1, ((1, 1), (1.414, .6))), .16)
slam(POP, .22); clink(POP, 2800, .09); creak(POP + .4, 1.0, .1, 160)
rumble(at["eyes"] + .8, 2.6, .16); swell(at["eyes"] + 2.0, 1.2, .08); blaze(at["eyes"] + 1.4, SCARE - .5, .03)
swell(SCARE, .45, .16); scream(SCARE, 1.15, .4, 430); sting(SCARE, .3, 260); slam(SCARE, .24)

talk = (np.abs(voice) > .02).astype(float); w = int(SR * .5); c = np.cumsum(np.pad(talk, (w // 2 + 1, w - w // 2))); talk = np.minimum(1, (c[w:w + N] - c[:N]) / w * 3); mix *= (1.2 * (1 - .45 * talk))[:, None]
for x in cue:
    if x["who"] != "narrator": mix *= (1 - .6 * env(x["t"] - .05, x["end"] + .15, .1))[:, None]          # room for the character lines
mix *= (1 - env(cue[-1]["end"] + .15, SCARE - .04, .08))[:, None]                                        # sudden silence before the face
mix *= (1 - np.clip((t - (END - .1)) / .08, 0, 1) * (t < END + .1))[:, None]                             # abrupt cut to black
for i, f in enumerate((98, 116.5, 146.8)): add(np.sin(TAU * f * t + i) * env(END + .6, DUR - .6, .8), .008, (i - 1) * .4)
mix *= np.clip((DUR - .05 - t) / .8, 0, 1)[:, None]; mix += (voice * .85 / np.abs(voice).max())[:, None]
peak = np.abs(mix).max(); mix *= min(1, .97 / peak); sf.write(f"{d}/mix.wav", mix.astype(np.float32), SR); print("peak before limit", round(float(peak), 2))
