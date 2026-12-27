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
W = [whisperize(sf.read(f"{d}/whisper{i}.wav")[0]) for i in range(4)]
def whisper(when, i, g, pan=0.0): hit(when, echo(W[i], .3, .13, 4), g, pan)
def sting(at, g, f=290):
    u = np.arange(int(SR * 2.2)) / SR; x = 0
    for j, q in enumerate((1, 1.06, 1.414, 1.5, 2.03)): x = x + np.sin(TAU * f * q * u + 5 * np.sin(TAU * (5 + j) * u))
    hit(at, np.tanh(x * .8) * np.exp(-u * 2.1) * np.minimum(1, u * 90), g * .55); hit(at, band(rng.standard_normal(SR), 30, 300) * np.exp(-np.arange(SR) / SR * 5), g * 1.6); hit(at, burst(.22, 1800, 9000), g * .7)
def swell(end, dur, g):                                    # air rushing in before something happens
    u = np.arange(int(SR * dur)) / SR; hit(end - dur, band(rng.standard_normal(len(u)), 200, 3500) * (u / dur) ** 3 * np.minimum(1, (dur - u) * 40), g)

def clip(name): c = sf.read(f"{d}/{name}.wav")[0]; return c / (np.abs(c).max() + 1e-9)
def secs(dur): return np.arange(int(SR * dur)) / SR
def giggle(when, g, pan=0.0): hit(when, echo(clip("giggle"), .42, .15, 5), g, pan)
def laugh(when, g, pan=0.0, low=True):                     # two voices an octave apart, pushed into distortion
    c = clip("laugh"); x = c.copy()
    if low: deep = np.interp(np.arange(0, len(c), .55), np.arange(len(c)), c); x = deep.copy(); x[:len(c)] += c * .7
    hit(when, echo(np.tanh(x * 2.4), .4, .19, 4)[:int(SR * 2.6)] * np.minimum(1, (2.6 - secs(2.6)) * 3)[:len(echo(np.tanh(x * 2.4), .4, .19, 4)[:int(SR * 2.6)])], g * .7, pan)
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

FORGET = cue[-1]["t"]; STING = at["sting"]; DAY = (at["morning"], at["mother"])
# a low drone and the night air, thinning out for daylight, gone after the sting
night = 1 - .75 * env(DAY[0], at["second"] - .5, 1.2) - .75 * env(at["sold"], DAY[1], 1.2)
dr = sum(np.sin(TAU * f * t + p) * a for f, a, p in ((41.2, 1, 0), (41.9, .85, 1), (61.7, .45, 2), (82.4, .3, .5), (87.3, .22, 3))) * (.75 + .25 * np.sin(TAU * .057 * t)); add(np.tanh(dr) * env(0, STING, .15) * night * (1 + .5 * env(30, 60, 6) + .7 * env(64, 91, 5)), .045)
add(noise(150, 700) * (.5 + .3 * np.sin(TAU * .09 * t) + .2 * np.sin(TAU * .23 * t + 1)) * env(0, STING, .2) * night, .010, -.15)
crick = noise(4200, 5200) * (np.sin(TAU * 27 * t) > .2) * (np.sin(TAU * 1.7 * t) > -.1); add(crick * (env(0, 14.5, 1) + env(30.4, 64, 1) + env(at["name"], STING, .3)), .0032, .45)

# 1: the warning - whispering voices and distant thunder
for w_t, i, g, p in ((.3, 0, .11, -.7), (3.6, 1, .09, .7), (6.2, 2, .10, -.5), (9.7, 3, .09, .6), (12.4, 0, .11, .4)): whisper(w_t, i, g, p)
thunder(1.55, .30, -.3); thunder(at["refuse"] + 1.15, .24, .3); thunder(at["refuse"] + 3.45, .34)
clink(at["serve"] + .15, 700, .03); hit(at["refuse"] + 2.2, note(55, 3.0, 1.2, ((1, 1), (1.5, .6), (2.03, .4))), .20); creak(at["refuse"] + 3.1, 1.3, .12)
# 2: the discovery
a = at["cleaning"]; steps(a + .1, a + 2.1, .5, .05, -.4)
for x in np.arange(a + 2.3, at["cabinet"] - .2, .45): hit(x, burst(.3, 1500, 6500), .025, .2)
a = at["cabinet"]; clink(a + .4, 1900, .07); thud(a + .85, .14, 130); creak(a + .85, 1.0, .16, 190); hit(a + 1.2, note(65, 1.8, 2.0, ((1, 1), (1.5, .5))), .14)
a = at["note"]; hit(a + .05, burst(.45, 1200, 7000), .06); hit(a + .25, burst(.3, 1500, 7000), .04); hit(a + 4.2, note(58, 2.4, 1.3, ((1, 1), (1.414, .5))), .16)
a = at["laugh"]; hit(a - .05, clip("chuckle")[:int(SR * .9)], .07, -.2); steps(a + 2.5, a + 3.5, .4, .06, -.5); thud(a + 1.9, .12, 120, .3); creak(a + 2.9, .5, .15, 330, .3)
# 3: something moving - scratching, then a child's giggle
a = at["bed"]; [scratch(a + h, .13 + i * .03, -.3) for i, h in enumerate((1.3, 1.9, 2.5, 3.0))]; giggle(a + 3.6, .15, .5)
clink(at["light"] + .45, 2400, .07); thud(at["light"] + .45, .06, 200); [creak(at["light"] + .8, .9, .07, 150)]
a = at["counter"]; [thud(a + .6 + i * .22, .07, 160 - i * 4, .5 - i * .12) for i in range(9)]
a = at["doorway"]; hit(a + .9, note(52, 3.0, 1.1, ((1, 1), (1.5, .6))), .22); creak(a + 1.8, .6, .12, 260); giggle(a + 2.55, .2, -.1); [heart(x, .2) for x in np.arange(a + .4, a + 3.2, .86)]
# 4: the offering
a = at["bread"]; hit(a + 2.0, burst(.12, 100, 900), .12, -.3); hit(a + 4.45, note(233, 1.4, 2.4, ((1, 1), (1.06, .9))), .04)
a = at["midnight"]
for i in range(3): hit(a + .4 + i * .8, echo(note(196, 1.6, 2.6, ((1, 1), (2.4, .45), (3.9, .2))), .3, .2, 3), .13)
chew(a + 1.25, 56.4, .09); [heart(x, .2 + (x - 54) * .02) for x in np.arange(54.0, 57.2, .8)]; creak(56.35, .7, .12, 170)
swell(57.66, 1.5, .15); sting(57.73, .2, 220)
# 5: the grandmother
a = at["well"]; steps(a + .05, a + 1.3, .26, .09, -.5); hit(a + 1.4, clip("chuckle") * 0, 0); u = secs(.7); hit(a + 2.15, band(rng.standard_normal(len(u)), 300, 2500) * np.sin(np.pi * u / .7) ** 2, .06, .2)
hit(a + 3.3, echo(burst(.55, 200, 2600), .5, .21, 6), .22, .3); thud(a + 3.3, .14, 75, .3); giggle(a + 4.0, .07, .4)
a = at["phone"]; ringing(a + .2, .8, .055); ringing(a + 1.45, .8, .06); clink(a + 4.15, 1500, .06); thud(a + 4.15, .05, 250)
a = at["granny"]; static = noise(1800, 5200) * (.6 + .4 * np.sin(TAU * 7.3 * t)) * env(a, at["behind"], .08); add(static, .008); add(np.sin(TAU * 400 * t) * env(a, at["behind"], .08), .006); sting(a, .13, 260)
a = at["behind"]; laugh(a + .25, .13, -.5); [heart(x, .2) for x in np.arange(a + .2, 73.6, .62)]; hit(75.2, note(46, 1.6, 2.2, ((1, 1), (1.5, .7))), .3)
# 6: the escape
a = at["slam"]; [slam(a + h, .34, p) for h, p in ((.35, -.7), (.85, .7), (1.3, 0))]; clink(a + 2.0, 3600, .09); hit(a + 2.0, burst(.3, 1500, 8000), .14); thud(a + 2.02, .2, 50)
[heart(x, .3) for x in np.arange(a + 2.3, at["ceiling"], .5)]
a = at["ceiling"]
for x in np.arange(a + .1, a + 5.0, .17): hit(x + rng.uniform(0, .05), burst(.035, 500, 3800), .06 * rng.uniform(.6, 1), -.8 + 1.5 * (x - a) / 5.0)
whisper(a + 1.0, 2, .10, -.7); whisper(a + 3.2, 3, .10, .7); laugh(a + 5.55, .09, .4)
a = at["window"]; steps(a + .15, a + 1.2, .24, .11); swell(a + 1.25, .9, .08); glass(a + 1.25, .30); laugh(a + 2.3, .12, .3); steps(a + 2.0, a + 3.8, .25, .045, .4, 200, 1500); giggle(a + 3.6, .1, -.6)
# 7: the empty house
for when in (90.8, 91.5, 92.9, 93.4, 94.7, at["sold"] + .3, at["sold"] + .9, at["sold"] + 2.4, at["sold"] + 2.9, at["girl"] + .6): [chirp(when + i * .13, .02, -.5 if int(when * 10) % 2 else .5) for i in range(3)]
steps(at["morning"] + .1, at["morning"] + 2.3, .46, .045); creak(at["morning"] + 1.4, 1.0, .11)
creak(at["found"] + .2, 1.0, .13, 180); hit(at["found"] + 1.1, note(65, 2.0, 1.8), .14)
a = at["second"]; [heart(x, .2 + (x - a) * .02) for x in np.arange(a + .4, a + 4.6, .92)]; creak(a + 2.6, .5, .09, 300); hit(a + 3.5, note(233, 1.8, 1.5, ((1, 1), (1.06, .9), (1.5, .4))), .10)
# 8: the final warning
steps(at["sold"] + .1, at["sold"] + 2.7, .38, .05, -.3); thud(at["sold"] + 3.0, .07, 110, -.3)
TUNE = (659, 784, 740, 659, 622, 659, 494, 0, 523, 659, 622, 523, 494)                             # a music box, slightly wrong
for i, f in enumerate(TUNE):
    if f: hit(at["girl"] + .5 + i * .34, note(f * (1.012 if i % 5 == 3 else 1), 1.3, 3.2, ((1, 1), (3, .18), (5.1, .08))), .05, .2)
thud(at["girl"] + 3.3, .07, 180, .3); creak(at["girl"] + 3.5, .6, .09, 280, .3)
[heart(x, .18 + (x - at["mother"]) * .045) for x in np.arange(at["mother"] + .2, STING - .3, .7)]; whisper(at["mother"] + 1.7, 1, .09, .6); creak(at["name"] + .05, .8, .08, 160, .4)
swell(STING, .9, .2); sting(STING, .5, 330); giggle(STING + .05, .22); thunder(STING, .22)

talk = (np.abs(voice) > .02).astype(float); w = int(SR * .5); c = np.cumsum(np.pad(talk, (w // 2 + 1, w - w // 2))); talk = np.minimum(1, (c[w:w + N] - c[:N]) / w * 3); mix *= (1.2 * (1 - .4 * talk))[:, None]
mix *= (1 - .75 * env(74.45, 75.2, .12))[:, None]                                    # room for the creature to say his name
mix *= (1 - np.clip((t - (at["forgotten"] - .08)) / .08, 0, 1) * np.clip((FORGET + .05 - t) / .05, 0, 1))[:, None]   # cut to black: silence
for i, f in enumerate((110, 130.8, 164.8)): add(np.sin(TAU * f * t + i) * env(FORGET + 1.2, DUR - 1.2, 2.0), .008, (i - 1) * .4)          # a last low chord under the note
mix *= np.clip((DUR - .05 - t) / .8, 0, 1)[:, None]; mix += (voice * .85 / np.abs(voice).max())[:, None]
peak = np.abs(mix).max(); mix *= min(1, .97 / peak); sf.write(f"{d}/mix.wav", mix.astype(np.float32), SR); print("peak before limit", round(float(peak), 2))
