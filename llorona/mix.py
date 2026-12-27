"""Synthesize thunder, whispers, scratching, chewing, the telephone and the rest under the voices.  usage: python3 mix.py DIR"""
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
W = [whisperize(sf.read(f"{d}/whisper{i}.wav")[0]) for i in range(2)]
def whisper(when, i, g, pan=0.0): hit(when, echo(W[i], .3, .13, 4), g, pan)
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

FORGET = cue[-1]["t"]; STING = at["sting"]; END = at["forgotten"]
def sob(when, g, pan=0.0, far=0.0):                        # a woman crying: falling, breaking notes in a wide echo
    for i, (f, dur, gap) in enumerate(((620, .7, 0), (560, .55, .75), (500, 1.2, 1.35))):
        u = secs(dur); fr = f * (1 - .18 * u / dur) * (1 + .03 * np.sin(TAU * 6.5 * u)); ph = np.cumsum(fr) / SR
        x = (np.sin(TAU * ph) + .4 * np.sin(2 * TAU * ph) + .15 * np.sin(3 * TAU * ph)) * np.sin(np.pi * u / dur) ** 1.5 * (1 - .35 * (np.sin(TAU * 9 * u) > .6))
        x = x + band(rng.standard_normal(len(u)), 500, 2500) * .25 * np.sin(np.pi * u / dur)
        hit(when + gap, echo(band(x, 250, 3000 - 2000 * far), .5, .23, 6), g, pan)

# a low drone, wind, the river and night insects
dr = sum(np.sin(TAU * f * t + p) * a for f, a, p in ((43.7, 1, 0), (44.3, .85, 1), (65.4, .45, 2), (87.3, .3, .5), (92.5, .2, 3))) * (.75 + .25 * np.sin(TAU * .061 * t)); add(np.tanh(dr) * env(0, STING, .15) * (1 + .7 * env(69.5, 83, 2) + .6 * env(96, 110, 4)) * (1 - .8 * env(93.4, 96.6, .6)), .045)
hush = 1 - .9 * env(54.6, 57.3, .3) - .9 * env(93.3, 96.6, .4)
add(noise(150, 700) * (.55 + .3 * np.sin(TAU * .09 * t) + .25 * np.sin(TAU * .23 * t + 1)) * env(0, STING, .2) * hush, .013, -.15)
water = noise(600, 3800) * (.6 + .25 * np.sin(TAU * .7 * t) * np.sin(TAU * 1.9 * t) + .2 * np.sin(TAU * 3.1 * t)); add(water * (env(0, 54.6, .4) + env(57.4, 69.5, .3) * .7) * hush, .0085, .2)
crick = noise(4200, 5200) * (np.sin(TAU * 27 * t) > .2) * (np.sin(TAU * 1.7 * t) > -.1); add(crick * (env(34.6, 54.4, .6) + env(83, 93, .6)), .0032, .45)

sob(2.6, .06, .5, .6); sob(8.0, .09, -.3); sob(11.6, .06, .4, .3)
a = at["legend"]; sob(a + 4.4, .06, .4, .4); hit(a, note(55, 3.5, 1.1, ((1, 1), (1.5, .5), (2.02, .3))), .12)
a = at["lost"]; TUNE = (659, 587, 523, 587, 659, 523, 440)                     # half a lullaby
for i, f in enumerate(TUNE): hit(a + .5 + i * .62, note(f, 1.5, 2.6, ((1, 1), (3, .15), (5.1, .06))), .045, .2)
[hit(x, burst(.3, 400, 2600), .03, .3) for x in (a + 1.0, a + 3.4, a + 5.6)]
sob(at["search"] + 1.0, .09, 0)
steps(at["walk"] + .1, at["hears"], .56, .06, -.2); [clink(x, 1300, .012, .3) for x in np.arange(at["walk"] + .4, at["hears"], 1.12)]
sob(at["hears"] - .2, .10, .7); sob(at["white"] + 1.8, .07, .3); sob(46.0, .05, .3); steps(at["call"] + 2.6, 54.0, .58, .05, -.3)
hit(at["stopped"] + .05, note(58, 2.2, 1.6, ((1, 1), (1.414, .6))), .14); [heart(x, .2) for x in np.arange(55.4, 57.4, .85)]
whisper(at["mother"] + .6, 0, .04, .5); [heart(x, .22 + (x - 61) * .012) for x in np.arange(61.2, 63.9, .75)]
sob(61.0, .022, .7, 1.0)                                                       # far away...
sting(63.45, .08, 260); swell(63.55, 1.2, .12); whisper(65.3, 1, .14, .6); [heart(x, .28) for x in np.arange(64.6, 69.4, .66)]
a = at["run"]; steps(a + .05, at["house"], .27, .10, 0, 150, 2600); [heart(x, .25) for x in np.arange(a + .2, 82.8, .52)]
for x, g, far in ((70.6, .12, 0), (75.2, .07, .4), (78.9, .04, .8), (81.0, .022, 1.0)): sob(x, g, -.5, far)
for x in np.arange(a + .3, at["house"], .9): hit(x, burst(.25, 1500, 6000), .03, rng.uniform(-.6, .6))     # leaves whipping past
steps(at["house"] + .1, at["house"] + 2.6, .3, .07, -.3); creak(at["house"] + 1.6, .7, .14)
a = at["lock"]; slam(a + .25, .34); clink(a + 1.15, 1700, .09); thud(a + 1.35, .12, 180); [heart(x, .24 - (x - a) * .04) for x in np.arange(a + .5, a + 3.6, .7)]
hit(at["silence"] + .2, np.sin(TAU * 6200 * secs(2.6)) * np.sin(np.pi * secs(2.6) / 2.6), .004)
a = at["prints"]; [(hit(x, burst(.09, 200, 1600), .09), hit(x + .03, burst(.05, 1500, 5000), .05), clink(x + .2, 2600, .015)) for x in (a + .2 + i * .5 for i in range(9))]
creak(at["bedroom"] + .2, 1.2, .14, 170); sob(at["bedroom"] + .5, .05, 0, .2); [heart(x, .2 + (x - 104.6) * .03) for x in np.arange(104.8, 106.4, .7)]; swell(106.5, 1.4, .1); hit(106.45, note(46, 2.5, 1.4, ((1, 1), (1.5, .7))), .22)
swell(STING, 1.0, .2); sting(STING, .5, 350); thunder(STING, .24); sob(STING + .05, .2)
sob(END + 2.8, .035, .4, .9)

talk = (np.abs(voice) > .02).astype(float); w = int(SR * .5); c = np.cumsum(np.pad(talk, (w // 2 + 1, w - w // 2))); talk = np.minimum(1, (c[w:w + N] - c[:N]) / w * 3); mix *= (1.2 * (1 - .4 * talk))[:, None]
mix *= (1 - .7 * env(63.9, 65.3, .15) - .7 * env(77.4, 78.85, .15))[:, None]                    # room for the quietest lines
mix *= (1 - np.clip((t - (END - .08)) / .08, 0, 1) * np.clip((FORGET + .05 - t) / .05, 0, 1))[:, None]   # cut to black: silence
for i, f in enumerate((110, 130.8, 164.8)): add(np.sin(TAU * f * t + i) * env(FORGET + 2.0, DUR - 1.0, 2.0), .008, (i - 1) * .4)
mix *= np.clip((DUR - .05 - t) / .8, 0, 1)[:, None]; mix += (voice * .85 / np.abs(voice).max())[:, None]
peak = np.abs(mix).max(); mix *= min(1, .97 / peak); sf.write(f"{d}/mix.wav", mix.astype(np.float32), SR); print("peak before limit", round(float(peak), 2))
