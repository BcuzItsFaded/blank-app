"""Synthesize knocks, whispers, drones, heartbeat and effects under the narration.  usage: python3 mix.py DIR"""
import json, sys
import numpy as np, soundfile as sf
d = sys.argv[1]; SR = 24000; tm = json.load(open(f"{d}/timing.json")); DUR = tm["dur"]; N = int(SR * DUR); cue = tm["cues"]
rng = np.random.default_rng(13); t = np.arange(N) / SR; TAU = 2 * np.pi; mix = np.zeros((N, 2))
starts = [a for _, a in tm["shots"]] + [DUR]; span = {n: (starts[i], starts[i + 1]) for i, (n, _) in enumerate(tm["shots"])}
voice, _ = sf.read(f"{d}/narration.wav", dtype="float32"); voice = voice[:N]
OPEN, EYES, FLASH = 16.75, 58.05, 123.85; KNOCKS = [2.95, 3.55, 4.15]; SLOW = [110.35, 111.15, 111.95]; TAPS = [51.3, 52.2, 53.1]     # as in shots.js
QUIET, ASK = cue[-2]["end"] + .05, cue[-1]["t"]                                                                                    # silence before the question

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
def knock(at, g):                                          # a fist on a wooden door, in a quiet hall
    u = np.arange(int(SR * .5)) / SR; x = (np.sin(TAU * 92 * u) + .6 * np.sin(TAU * 176 * u) + .3 * np.sin(TAU * 410 * u)) * np.exp(-u * 24); x[:int(SR * .03)] += burst(.03, 500, 3500) * .9
    hit(at, echo(x, .34, .09, 5), g)
def heart(at, g): [hit(at + o, note(52, .34, 13, ((1, 1), (1.9, .35))), g * a) for o, a in ((0, 1), (.21, .65))]
def whisperize(x):                                         # keep the shape of speech, swap the voice for breath
    n, h = 512, 128; w = np.hanning(n); x = np.pad(x, (n, n)); out = np.zeros(len(x))
    for i in range(0, len(x) - n, h):
        f = np.fft.rfft(x[i:i+n] * w); mag = np.convolve(np.abs(f), np.ones(7) / 7, "same"); out[i:i+n] += np.fft.irfft(mag * np.exp(1j * rng.uniform(0, TAU, len(f)))) * w
    out = band(out, 700, 7000); return out / (np.abs(out).max() + 1e-9)
W = [whisperize(sf.read(f"{d}/whisper{i}.wav")[0]) for i in range(5)]
def whisper(at, i, g, pan=0.0): hit(at, echo(W[i], .3, .13, 4), g, pan)
def sting(at, g, f=290):
    u = np.arange(int(SR * 2.2)) / SR; x = 0
    for j, q in enumerate((1, 1.06, 1.414, 1.5, 2.03)): x = x + np.sin(TAU * f * q * u + 5 * np.sin(TAU * (5 + j) * u))
    hit(at, np.tanh(x * .8) * np.exp(-u * 2.1) * np.minimum(1, u * 90), g * .55); hit(at, band(rng.standard_normal(SR), 30, 300) * np.exp(-np.arange(SR) / SR * 5), g * 1.6); hit(at, burst(.22, 1800, 9000), g * .7)
def swell(end, dur, g):                                    # air rushing in before something happens
    u = np.arange(int(SR * dur)) / SR; hit(end - dur, band(rng.standard_normal(len(u)), 200, 3500) * (u / dur) ** 3 * np.minimum(1, (dur - u) * 40), g)

# low drones and night air all the way through
dr = sum(np.sin(TAU * f * t + p) * a for f, a, p in ((43.7, 1, 0), (44.3, .85, 1), (65.4, .45, 2), (87.3, .3, .5), (92.5, .2, 3))) * (.75 + .25 * np.sin(TAU * .061 * t)); add(np.tanh(dr) * env(0, QUIET, 1.5) * (1 + .6 * env(46, 65, 6) + .5 * env(91, 120, 5)), .045)
add(noise(150, 700) * (.5 + .3 * np.sin(TAU * .09 * t) + .2 * np.sin(TAU * .23 * t + 1)) * env(0, QUIET, 1.0), .010, -.15)
for i, a in enumerate((20.3, 46.4, 70.6, 91.9, 109.4)): hit(a, note(55, 3.5, 1.1, ((1, 1), (1.5, .5), (2.02, .3))), .10); add((np.sin(TAU * (440 * 2 ** ((i - 2) / 12)) * t) + .8 * np.sin(TAU * (466 * 2 ** ((i - 2) / 12)) * t)) * env(a + 9, a + 21, 7), .005, .25 * (-1) ** i)

# hook
for x in np.arange(.5, 2.7, .42): hit(x, burst(.12, 200, 2500), .035, .2)
for k in KNOCKS: knock(k, .50)
whisper(6.0, 0, .10, -.6); whisper(9.3, 1, .09, .6)
for x in (12.3, 13.4, 14.4, 15.35, 16.15): heart(x, .16 + (x - 12) * .03)
swell(OPEN, 1.6, .16); sting(OPEN, .30); whisper(18.0, 0, .11, .5)
# origins
a, b = span["abilene"]; u = np.arange(int((b - a + 10) * SR)) / SR; hit(a, np.sin(TAU * 1.0) * u * 0 + band(rng.standard_normal(len(u)), 3800, 4600) * (np.sin(TAU * 17 * u) > .3) * (.5 + .5 * np.sin(TAU * 1.3 * u)), .004, .5)
a, b = span["monitor"]; hit(a, note(1000, .09, 20), .03)
for x in np.arange(a + .2, a + 2.6, .085): hit(x + rng.uniform(0, .03), burst(.02, 1500, 6000), .05, rng.uniform(-.3, .3))
a, b = span["lot"]; [hit(x, burst(.13, 150, 2000), .05, -.5) for x in np.arange(a + .3, b, .5)]
a, b = span["approach"]; [hit(x, burst(.13, 150, 2400), .08, -.2) for x in np.arange(a + .1, a + 2.4, .42)]
knock(span["window"][0] + .2, .12); whisper(41.6, 0, .08, -.5)
a, b = span["wrong"]; [heart(x, .22) for x in np.arange(a, b, .91)]; swell(b, 1.4, .08)
# encounter: the heartbeat climbs until the eyes
x, gap = 46.4, .92
while x < 56.6: heart(x, .26 + (x - 46) * .012); x += gap; gap = max(.46, gap * .945)
for k in TAPS: knock(k, .30)
knock(4.45, .07); [hit(4.42 + i * .07, burst(.025, 1500, 5000), .05, .3) for i in range(5)]                   # the handle turns
whisper(51.9, 1, .11, -.55); whisper(54.4, 0, .12, .55)
swell(EYES, 1.3, .17); sting(EYES, .28, 330)
for x in (59.6, 61.0, 63.1): hit(x, note(46, 1.2, 3.2, ((1, 1), (2.01, .3))), .26)
x = 59.4
while x < 63.4: heart(x, .3); x += .62
a, b = span["flee"]; u = np.arange(int(SR * 2.7)) / SR; f = 60 + 130 * np.clip(u / 1.8, 0, 1); eng = np.tanh(sum(np.sin(TAU * np.cumsum(f) / SR * k) / k for k in range(1, 9)) * 1.5); hit(a + .15, band(eng, 40, 1400) * np.minimum(1, u * 6) * np.minimum(1, (2.7 - u) * 1.2), .15); u = np.arange(int(SR * .8)) / SR; hit(a + .2, np.sin(TAU * np.cumsum(1500 - 500 * u + 90 * np.sin(TAU * 31 * u)) / SR) * np.hanning(len(u)), .035, .3)
a, b = span["mirror"]; whisper(a + 1.2, 1, .09); hit(a + 1.6, note(880, 1.6, 1.6, ((1, 1), (1.06, .8))), .022)
# the legend spreads
a, b = span["forums"]; [hit(a + .15 + i * .5, note(1250 + 130 * (i % 3), .12, 30, ((1, 1), (2, .3))), .035, rng.uniform(-.6, .6)) for i in range(13)]
rain = noise(900, 7000); add(rain * env(span["phone"][0], span["cold"][0], .25), .012); [hit(span["phone"][0] + .15 + i * .05, note(1400 if i % 2 else 1750, .09, 10), .03, .4) for i in range(14)]
add(noise(300, 1500) * env(span["cold"][0], span["parents"][0], .25) * (.7 + .3 * np.sin(TAU * 1.7 * t)), .045); hit(span["cold"][0], burst(1.3, 500, 3000), .05)
a, b = span["parents"]; u = np.arange(int(SR * 1.6)) / SR; hit(a + .1, band(rng.standard_normal(len(u)), 60, 700) * np.sin(np.pi * u / 1.6) ** 3, .10)
whisper(78.0, 3, .07, -.4); whisper(80.0, 2, .08, .45)
a, b = span["detail"]; hit(a + .1, note(2200, .4, 9, ((1, 1), (1.6, .4))), .03); [heart(x, .2) for x in np.arange(a + 1, b - .5, .95)]; hit(a + 3.5, note(61, 2.0, 1.8), .2); hit(a + 4.1, note(58, 2.0, 1.8), .2)
a, b = span["threshold"]; hit(a + 2.3, burst(.5, 1200, 8000), .16); hit(a + 2.3, note(70, 1.4, 3, ((1, 1), (1.5, .6))), .25); [hit(a + 2.3 + rng.exponential(.12), note(rng.uniform(1800, 4200), .15, 26), .02, rng.uniform(-.5, .5)) for _ in range(24)]; whisper(a + .2, 4, .09, -.3)
# what are they
a, b = span["demons"]; u = np.arange(int(SR * 2.3)) / SR; g = np.tanh(sum(np.sin(TAU * np.cumsum(48 + 6 * np.sin(TAU * 21 * u)) / SR * k) / k ** .8 for k in range(1, 12))); hit(a, band(g, 40, 900) * np.sin(np.pi * u / 2.3) ** .6, .12)
a, b = span["ghosts"]; u = np.arange(int(SR * 1.5)) / SR; hit(a, np.sin(TAU * np.cumsum(520 + 90 * np.sin(TAU * 1.1 * u)) / SR) * np.hanning(len(u)), .035, -.3)
a, b = span["aliens"]; u = np.arange(int(SR * 1.45)) / SR; hit(a, np.sin(TAU * np.cumsum(700 + 260 * np.sin(TAU * 2.2 * u)) / SR + 2 * np.sin(TAU * 7 * u)) * np.minimum(1, u * 8) * np.minimum(1, (1.45 - u) * 8), .04, .3)
a, b = span["mask"]; [hit(a + .25 + i * .12, burst(.07, 700, 5000), .10 * (1 - i * .05), rng.uniform(-.4, .4)) for i in range(11)]; hit(a + 1.1, note(50, 1.4, 2.4), .25)
a, b = span["skeptic"]; [hit(x, burst(.22, 1500, 6000), .045, -.4) for x in np.arange(a + .5, b - .5, .8)]; [hit(x, burst(.35, 2000, 7000), .03, .3) for x in (a + .3, a + 2.1, a + 3.9)]
for x in np.arange(a, b, 1.0): hit(x, note(1900, .04, 80), .035, -.4)
a, b = span["evidence"]; [hit(a + .12 + i * .17, burst(.09, 200, 2500), .09) for i in range(4)]; hit(a + 1.6, burst(.25, 60, 2500), .40); hit(a + 1.6, note(75, .7, 7), .3)
# the ending
a, b = span["bed"]
for k in SLOW: knock(k, .60)
hit(a + 2.0, burst(.9, 200, 1800), .05)
a, b = span["curtains"]; hit(a + .4, burst(1.3, 600, 4500), .08); sting(a + 2.2, .09, 250)
for i, x in enumerate(np.arange(113.0, QUIET - .2, .74)): heart(x, .2 + i * .02)
whisper(114.6, 1, .07, -.7); whisper(115.7, 0, .06, .7)
whisper(cue[-2]["t"], 4, .10)                              # a child's voice under the narrator's quote

talk = (np.abs(voice) > .02).astype(float); w = int(SR * .5); c = np.cumsum(np.pad(talk, (w // 2 + 1, w - w // 2))); talk = np.minimum(1, (c[w:w + N] - c[:N]) / w * 3); mix *= (1.2 * (1 - .4 * talk))[:, None]
mix *= (1 - np.clip((t - QUIET) / .1, 0, 1) * np.clip((FLASH - t) / .02, 0, 1))[:, None]        # silence, through the question
knock(ASK - .55, .10)                                                                          # ...but for one faint knock
sting(FLASH, .48, 310); whisper(FLASH + .1, 4, .3)
mix *= np.clip((DUR - .05 - t) / .5, 0, 1)[:, None]; mix += (voice * .85 / np.abs(voice).max())[:, None]
peak = np.abs(mix).max(); mix *= min(1, .97 / peak); sf.write(f"{d}/mix.wav", mix.astype(np.float32), SR); print("peak before limit", round(float(peak), 2))
