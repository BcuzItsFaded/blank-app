"""River, insects, frogs, rumbles, splashes and the creature.  Synthesize thunder, whispers, scratching, chewing, the telephone and the rest under the voices.  usage: python3 mix.py DIR"""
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

C = [c["t"] for c in cue]; ROAR = at["roar"]; END = at["disclaimer"]; HELP = C[30]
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

SILENT = (C[8] - .1, C[11] - .1)                            # insects, frogs, then the river itself stop
dr = sum(np.sin(TAU * f * t + p) * a for f, a, p in ((41.2, 1, 0), (41.9, .85, 1), (61.7, .45, 2), (82.4, .3, .5), (87.3, .22, 3))) * (.75 + .25 * np.sin(TAU * .057 * t))
add(np.tanh(dr) * env(0, ROAR, .15) * (1 - .75 * env(SILENT[0], SILENT[1], .5)) * (1 - .7 * env(at["flood"], at["tracks"], 1.0)) * (1 + .7 * env(46, 76, 3) + .5 * env(106, 120, 3)), .045)
for i, when in enumerate((2.0, 12.4, 46.4, 63.0, 106.0)): hit(when, note(55, 3.5, 1.1, ((1, 1), (1.5, .55), (2.02, .3))), .13)
water = noise(500, 3400) * (.6 + .25 * np.sin(TAU * .7 * t) * np.sin(TAU * 1.9 * t) + .2 * np.sin(TAU * 2.9 * t)); add(water * (env(0, 16.3, .3) + env(31.4, C[10] - .1, .3) + env(C[11] - .1, 75.5, .3) + env(105.6, HELP - .4, .3) * .7), .012, .2)
crick = noise(4200, 5200) * (np.sin(TAU * 27 * t) > .2) * (np.sin(TAU * 1.7 * t) > -.1); add(crick * (env(16.3, 31.4, .5) * .5 + env(31.4, C[8] + .25, .15) + env(75.6, 82, .4) + env(105.6, HELP - .6, .4) * .4), .0045, .45)
for x in np.arange(31.6, C[9] + .2, .47): frog(x + rng.uniform(0, .15), .035, rng.uniform(-.7, .7))
for x in np.arange(.6, 16, 2.3): frog(x, .012, rng.uniform(-.7, .7))
# 1
a = at["horns"]; rumble(a + .2, 3.6, .2); splash(a + 1.0, .1); roar(a + 4.5, 1.3, .06, 90); stroke(at["fisher"] + .5, .06, .2); stroke(at["fisher"] + 2.1, .06, -.1)
# 2
for x in (16.6, 17.3, 18.0, 18.7): hit(x, burst(.12, 150, 1800), .05, -.3)
hit(at["warn"] + .1, note(58, 2.4, 1.3, ((1, 1), (1.414, .5))), .16)
# 3
stroke(at["dusk"] + .4, .08, .2); stroke(at["dusk"] + 1.7, .05, .2)
creak(C[10] + .8, 1.0, .1, 150); [heart(x, .2 + (x - 39) * .03) for x in np.arange(39.6, SILENT[1] - .2, .9)]
b = at["bump"] + .75; swell(b, 1.0, .1); slam(b, .26); rumble(b, 2.8, .34); creak(b + .1, 1.5, .24, 120); splash(b + .05, .14, -.5)
# 4
a = at["beam"]; clink(a + .15, 2400, .08); rumble(a + .8, 2.0, .12)
a = at["eyes"]; swell(a + .75, .9, .12); sting(a + .75, .2, 240); [heart(x, .25) for x in np.arange(a + 1.4, at["rise"], .66)]
a = at["rise"]; rumble(a, 4.0, .3); splash(a + .6, .16); [splash(x, .07, rng.uniform(-.6, .6)) for x in (a + 1.7, a + 2.8)]; hiss(a + 2.6, 1.0, .06); roar(a + 3.7, 1.9, .17)
a = at["drop"]; [clink(a + .1 + i * .42, 900 - i * 90, .04) for i in range(3)]; splash(a + .05, .08); thud(a + 2.3, .08, 80); [heart(x, .3) for x in np.arange(a + 1.6, at["paddle"], .55)]
# 5
a = at["paddle"]; [stroke(x, .13, .3 if i % 2 else -.3) for i, x in enumerate(np.arange(a + .1, at["coil"], .69))]; rumble(a, 3.8, .2, -.4); hiss(a + 2.0, 1.2, .06, -.5); [heart(x, .25) for x in np.arange(a, 75.4, .5)]
a = at["coil"]; creak(a + .4, 1.9, .3, 140); creak(a + 1.2, 1.2, .2, 230); roar(a + .1, 1.4, .12, 85, -.3)
for x in (a + 2.2, a + 2.7): slam(x, .3); [wood(x + rng.uniform(0, .3), .09, rng.uniform(-.6, .6)) for _ in range(6)]; splash(x + .05, .16, rng.uniform(-.4, .4))
a = at["shore"]; splash(a + .7, .24); [splash(x, .06, -.2) for x in (a + 1.4, a + 1.9)]; roar(a + 2.1, 1.6, .13, 68, -.4); steps(a + 1.5, a + 4.0, .3, .09, .3, 100, 1400)
# 6
a = at["forest"]; steps(a, at["locked"], .27, .09, 0, 150, 2600); [heart(x, .25) for x in np.arange(a + .2, at["locked"], .52)]
for x in np.arange(a + .3, at["locked"], .8): hit(x, burst(.25, 1500, 6000), .03, rng.uniform(-.6, .6))
a = at["locked"]; slam(a + .25, .3); clink(a + .9, 1700, .07); thud(a + 1.9, .2, 60)
a = at["drip"]; [drip(x, .09, rng.uniform(-.2, .2)) for x in np.arange(a + .25, at["breath"] + 3, .41)]
a = at["puddle"]; u = secs(3.0); hit(a, band(rng.standard_normal(len(u)), 200, 1500) * np.sin(np.pi * u / 3), .012); creak(a + 1.2, 1.3, .1, 110)
for x in np.arange(at["breath"] - .1, at["flood"] - .5, 1.25):               # slow wet breathing behind the door
    for dt, dur, lo, hi, g in ((0, .55, 200, 1100, .09), (.6, .6, 90, 600, .13)): u = secs(dur); y = band(rng.standard_normal(len(u)), lo, hi); hit(x + dt, y / np.abs(y).max() * np.sin(np.pi * u / dur) ** 1.6, g)
rumble(at["breath"] + 1.0, 1.6, .16); hit(at["breath"] + 1.1, note(46, 1.6, 2, ((1, 1), (1.5, .7))), .2)
# 7: a low heartbeat
[heart(x, .3) for x in np.arange(at["flood"] + .3, at["drift"] - .4, 1.15)]; [drip(x, .045, rng.uniform(-.6, .6)) for x in np.arange(at["flood"] + .2, at["drift"], .9)]
rumble(at["tracks"] + .3, 3.8, .09); creak(at["flood"] + 1.0, 1.0, .08)
# 8
a = at["drift"]; creak(a + .8, 1.2, .1, 170, .4); stroke(a + .6, .06, -.4); stroke(a + 2.3, .06, -.4)
creak(at["approach"] + 1.0, 1.0, .1, 180); [heart(x, .2 + (x - 110) * .03) for x in np.arange(at["approach"] + .2, HELP - .3, .8)]
[drip(x, .03, rng.uniform(-.5, .5)) for x in np.arange(at["voice"], at["horns2"], .5)]
a = at["horns2"]; rumble(a, 3.6, .24); splash(a + .5, .06)
swell(ROAR, 1.0, .18); roar(ROAR, 1.15, .42, 80); sting(ROAR, .3, 250); splash(ROAR, .25)

talk = (np.abs(voice) > .02).astype(float); w = int(SR * .5); c = np.cumsum(np.pad(talk, (w // 2 + 1, w - w // 2))); talk = np.minimum(1, (c[w:w + N] - c[:N]) / w * 3); mix *= (1.2 * (1 - .42 * talk))[:, None]
mix *= (1 - .65 * env(C[16] - .05, C[16] + 1.05, .1) - .65 * env(HELP - .05, HELP + 1.4, .1))[:, None]           # room for the two character lines
mix *= (1 - np.clip((t - (END - .08)) / .08, 0, 1))[:, None]                                                     # cut to black: silence
for i, f in enumerate((98, 116.5, 146.8)): add(np.sin(TAU * f * t + i) * env(END + .8, DUR - .8, 1.0), .008, (i - 1) * .4)
mix *= np.clip((DUR - .05 - t) / .8, 0, 1)[:, None]; mix += (voice * .85 / np.abs(voice).max())[:, None]
peak = np.abs(mix).max(); mix *= min(1, .97 / peak); sf.write(f"{d}/mix.wav", mix.astype(np.float32), SR); print("peak before limit", round(float(peak), 2))
