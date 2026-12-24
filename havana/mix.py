"""Synthesize ambience/music and mix it under the narration.  usage: python3 mix.py DIR  (reads narration.wav, timing.json)"""
import json, sys
import numpy as np, soundfile as sf

d = sys.argv[1]; SR = 24000; DUR = 120; N = SR * DUR
rng = np.random.default_rng(7)
tm = json.load(open(f"{d}/timing.json")); cuts = tm["cuts"]
names = [n for n, _ in tm["shots"]]; starts = [t0 for _, t0 in tm["shots"]] + [DUR]
span = {n: (starts[i], starts[i + 1]) for i, n in enumerate(names)}
last = tm["cues"][-1]["end"]
voice, _ = sf.read(f"{d}/narration.wav", dtype="float32")
t = np.arange(N) / SR
mix = np.zeros((N, 2))
TAU = 2 * np.pi

def env(a, b, fade=2.0):
    return np.clip((t - a) / fade + 0.5, 0, 1) * np.clip((b - t) / fade + 0.5, 0, 1)
def band(x, lo, hi):
    f = np.fft.rfft(x); fr = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(f / (1 + (lo / np.maximum(fr, 1)) ** 4) / (1 + (fr / hi) ** 4), len(x))
def noise(lo, hi):
    x = band(rng.standard_normal(N), lo, hi); return x / (np.abs(x).std() + 1e-9)
def add(x, gain=1.0, pan=0.0):
    mix[:, 0] += x * gain * (1 - pan); mix[:, 1] += x * gain * (1 + pan)
def hit(at, sound, gain, pan=0.0):
    i = int(at * SR); n = min(len(sound), N - i)
    if i >= 0 and n > 0: mix[i:i+n, 0] += sound[:n] * gain * (1 - pan); mix[i:i+n, 1] += sound[:n] * gain * (1 + pan)
def burst(dur, lo, hi):
    n = int(SR * dur); x = band(rng.standard_normal(n), lo, hi); return x / (np.abs(x).max() + 1e-9) * np.hanning(n)
def note(f, dur, decay, partials=((1, 1),)):
    u = np.arange(int(SR * dur)) / SR
    return sum(a * np.sin(TAU * f * r * u) for r, a in partials) * np.exp(-u * decay) * np.minimum(1, u * 200)
BELL = ((.5, .5), (1, 1), (1.19, .5), (2.0, .4), (2.76, .3), (5.4, .12))

def echo(x, wet=.35, gap=.19, n=5):                      # simple room tail
    out = np.concatenate([x, np.zeros(int(SR * gap * n))]).copy()
    for k in range(1, n + 1): i = int(SR * gap * k * (1 + .03 * k)); m = min(len(x), len(out) - i); out[i:i+m] += x[:m] * wet ** k
    return out
def pluck(f, dur=4.0, bright=.55):                        # Karplus-Strong string, vectorised one period at a time
    p = int(round(SR / f)); n = int(SR * dur); buf = band(rng.uniform(-1, 1, p * 4), 80, 3000 + 5000 * bright)[:p]; buf /= np.abs(buf).max()
    out = []
    for _ in range(n // p + 1): out.append(buf); buf = .996 * (.5 * buf + .5 * np.roll(buf, 1))
    x = np.concatenate(out)[:n]; x = band(x, 90, 6500); x *= np.minimum(1, (n - np.arange(n)) / (SR * .4)); return x / np.abs(x).max()
def tres(at, f, g, dur=4.0):                              # the tres has doubled strings, slightly apart in time and tuning
    hit(at, echo(pluck(f, dur)), g, -.25); hit(at + .012, echo(pluck(f * 1.004, dur, .8)), g * .7, .25); hit(at + .006, echo(pluck(f * 2, dur * .7, .7)), g * .35, .1)
A2, C3, D3, E3, F3, G3, A3, B3, C4, D4, E4, F4, A4 = 110, 130.81, 146.83, 164.81, 174.61, 196, 220, 246.94, 261.63, 293.66, 329.63, 349.23, 440

# ---- weather and place ----
a, b = span["storm"]
drops = noise(1800, 9000) * .5 + noise(300, 1400) * .35
add(drops * (env(-1, a + 3.0, 1.6) + .9 * env(a, a + 1.9, .6)), .026)            # rain on stone
for _ in range(150): hit(rng.uniform(0, a + 1.5), burst(.02, 1500, 7000), rng.uniform(.01, .05), rng.uniform(-.8, .8))
add(noise(120, 700) * (.6 + .4 * np.sin(TAU * .9 * t)) * env(a, a + 1.8, .8), .04)    # hurricane wind
u = np.arange(int(SR * 3.4)) / SR
thunder = band(rng.standard_normal(len(u)), 25, 190); thunder = thunder / np.abs(thunder).max() * np.minimum(1, u * 12) * np.exp(-u * 1.3)
hit(a + .7, thunder, .34)
for i in range(4): hit(a + 1.75 + i * .24, burst(.5, 40, 420), .30, -.4 + i * .2)      # cannons
for k in range(7): hit(a + 2.7 + k * .22, note(74, .5, 9, ((1, 1), (1.6, .5))), .20, .2 * (-1) ** k)   # marching drum

# ---- music ----
def tone(f, harm, vib=0.0):
    ph = TAU * f * t + vib * np.sin(TAU * 5.1 * t)
    return sum(np.sin(ph * k) / k ** 1.3 for k in range(1, harm + 1))
tres(.5, A3, .20); tres(1.15, E4, .10)                    # one lonely note, then the cello
cello = tone(55 * 2, 9, .7) + tone(110.5, 9, .5) + .7 * tone(82.41, 7, .8)
add(cello * (.8 + .2 * np.sin(TAU * .09 * t)) * (env(3.5, cuts[1], 5) + .55 * env(cuts[1], last, 5)), .012)
a, b = span["courtyard"]                                  # sunlit, warmer figure
for i, f in enumerate([A3, C4, E4, C4, D4, F4, A4, F4, E4]): tres(a + .2 + i * .5, f, .055, 2.0)
a, _ = span["sketch"]
for i, f in enumerate([E3, A3, C4, B3, A3, G3]): tres(a + .3 + i * 1.35, f, .05, 3.0)
a, b = span["skyline"][0], span["wedding"][1]             # slow strings, rising through the third section
for i, f in enumerate([A3, C4, D4, E4, F4]): add(tone(f, 5, .9) * env(cuts[2] + i * 3.4, span["wedding"][1] - .6, 5) * (.7 + .3 * np.sin(TAU * (.11 + .02 * i) * t + i)), .0038, (-1) ** i * .35)
trem = .55 + .45 * np.sin(TAU * 7 * t)
add((tone(E4, 5, .5) + tone(F4, 5, .5) * .7) * trem * env(span["alley"][0], span["wedding"][0] + 2.0, 3), .0048)
a, b = span["caballero"]                                  # a gentle walking son for the Caballero
for i in range(26):
    f = [A2 * 2, E3, C4, E3, D3 * 1, A3, D4, A3][i % 8]; x = a + .2 + i * .46
    if x < span["statue"][1] - 1.4: tres(x, f, .048 if i % 4 else .066, 1.6)
    if x < b: hit(x, note(1900 if i % 2 else 2300, .06, 60), .035, .4)               # claves
for i, f in enumerate([E4, D4, C4, A3]): tres(span["malecon"][0] + .5 + i * 1.8, f, .05, 3.5)

# ---- sounds that follow the pictures ----
a, b = span["street"]                                     # footsteps in the wet
for x in np.arange(a + 2.2, b, .52): hit(x, burst(.08, 250, 2400), .045, rng.uniform(-.4, .4))
a, b = span["courtyard"]
add(noise(900, 5000) * env(a, span["night"][1], 1), .011)                               # fountain
for _ in range(16): hit(a + .4 + rng.uniform(0, 1.6), burst(.07, 500, 3000), .06, rng.uniform(-.7, .7))   # pigeons take off
for x in (a + 1.5, a + 3.0): hit(x, burst(.03, 2500, 9000), .06, -.3); hit(x + .05, burst(.03, 2000, 8000), .045, -.3)
CHAIN = ((1, 1), (1.47, .7), (2.09, .6), (2.56, .4), (3.8, .3))
a, b = span["night"]
for x in np.arange(a + .4, b - .4, .85):                  # dragging chains
    hit(x, burst(.55, 700, 4200), .05, .5 - (x - a) * .15)
    for _ in range(9): hit(x + rng.uniform(0, .5), echo(note(rng.uniform(900, 2100), .16, 30, CHAIN), .4, .11, 3), rng.uniform(.012, .034), .5 - (x - a) * .15)
hit(a + 1.7, note(55, 2.4, 1.6, ((1, 1), (1.06, .7), (1.5, .4))), .15)
a, b = span["plaza"]; add(noise(300, 1100) * (.6 + .4 * np.sin(TAU * .3 * t)) * env(a, b, 1.5), .014)
for i in range(5): hit(a + .3 + i * .45, note([440, 523, 415, 622, 466][i], 2.6, 1.3, ((1, 1), (2.01, .2))), .024, -.6 + i * .3)
a, b = span["sketch"]
for x in np.arange(a + .2, a + 2.4, .19): hit(x, burst(.15, 2500, 8000), .032, .2)      # pen on paper
for i in range(3): hit(cuts[1] + .3 + i * 2.3, echo(note(220, 4.5, .9, BELL), .4), .085 - i * .012, -.3)          # distant church bells
a, b = span["postoffice"]
for x in np.arange(a + .1, a + 4.2, .23): hit(x, burst(.17, 2500, 8000), .026, .1)
for i in range(3): hit(a + i * .5 + .1, burst(.3, 700, 5000), .06, [-.5, .5, -.5][i])
hit(a + 2.13, burst(.2, 40, 500), .32); hit(a + 2.13, note(80, .4, 12), .2)             # the seal
a, b = span["corridor"]
for i, x in enumerate(np.arange(a + .3, b - .2, .78)): hit(x, echo(burst(.055, 180, 1900), .5, .17, 5), .14, .2 * (-1) ** i)     # steps on marble
for i in range(8): hit(a + .6 + i * .55, note(rng.choice([2093, 2637, 3136, 3520]), 1.1, 4), .010, rng.uniform(-.6, .6))   # chandelier crystals
a, b = span["skyline"]; add(noise(60, 260) * env(a, b, 2), .02)
a, b = span["mansion"]; add(noise(250, 1100) * (.5 + .5 * np.sin(TAU * .45 * t)) * env(a, b, 1.4), .018); hit(a + 2.0, thunder, .26)
u2 = np.arange(int(SR * 1.3)) / SR                        # a shutter creaks
hit(a + .7, np.sin(TAU * np.cumsum(340 + 120 * np.sin(TAU * .7 * u2) + 26 * np.sin(TAU * 31 * u2)) / SR) * np.hanning(len(u2)) * (.6 + .4 * np.sin(TAU * 31 * u2)), .035, .5)
a, b = span["cemetery"]
add(noise(2200, 7500) * np.maximum(0, np.sin(TAU * .31 * t)) ** 2 * (env(a, span["angel"][1], 2) + env(cuts[2], span["dama"][1], 2)), .013, .3)      # palm fronds
a, b = span["angel"]                                      # stone grinding as the head turns
gr = band(rng.standard_normal(int(SR * 1.6)), 60, 520) * (.4 + .6 * np.abs(np.sin(np.arange(int(SR * 1.6)) / SR * TAU * 13))) * np.hanning(int(SR * 1.6)); hit(a + 1.3, gr / np.abs(gr).max(), .26)
hit(a + 2.8, note(65.4, 3.0, 1.1, ((1, 1), (1.06, .8), (2.12, .4))), .17)
a, b = span["gate"]
u3 = np.arange(int(SR * 2.4)) / SR                        # iron hinge
hit(a + 2.7, np.sin(TAU * np.cumsum(230 + 90 * u3 + 18 * np.sin(TAU * 23 * u3)) / SR) * np.hanning(len(u3)) * (.5 + .5 * np.sin(TAU * 23 * u3) ** 2), .032, -.3)
for _ in range(130):                                      # whispers through the third section
    n = int(SR * rng.uniform(.1, .32)); seg = band(rng.standard_normal(n), 900, 3400) * np.hanning(n)
    hit(rng.uniform(cuts[2] + .4, span["wedding"][0]), seg, .036, rng.uniform(-.85, .85))
surf = np.maximum(0, np.sin(TAU * .17 * t)) ** 3 + .6 * np.maximum(0, np.sin(TAU * .11 * t + 2)) ** 4
sea = noise(150, 1500)
add(sea * surf * env(a, b + 4, 3), .022, -.3)
a, b = span["wedding"]
for i, f in enumerate([523, 659, 784, 659]): hit(a + .1 + i * .3, note(f, 1.4, 3, ((1, 1), (3, .3))), .045, -.3 + i * .2)      # music box, cut off
hit(a + 1.45, burst(.35, 1500, 9000), .10); hit(a + 1.7, note(49, 2.6, 1.6, ((1, 1), (1.06, .8), (1.41, .5))), .30)
for k in range(4): hit(a + 3.15 + k * .14, note(2850 + k * 90, .9, 6, ((1, 1), (2.4, .4))), .045 / (1 + k * .5), .2)          # the ring lands
a, b = span["caballero"]
u4 = np.arange(int(SR * 3.4)) / SR; near = np.exp(-((u4 - 1.5) / .7) ** 2)
car = (np.sin(TAU * np.cumsum(88 - 12 * (u4 > 1.5)) / SR) * .5 + burst(3.4, 80, 900)) * near; hit(a + 1.3, car, .12)
for x in np.arange(a + .3, b, .68): hit(x, burst(.07, 200, 1500), .05)
a, b = span["statue"]; hit(a + .3, echo(note(196, 4.5, .8, BELL), .4), .07, .3)
a, b = span["capitolio"]                                  # midnight
for i in range(4): hit(a + .5 + i * 1.45, echo(note(147, 4.0, .9, BELL), .4), .075, -.4)
add(noise(300, 1000) * (.5 + .5 * np.sin(TAU * .4 * t)) * env(a, b, 2), .013)
a, _ = span["mirror"]
hit(a + 2.5, note(1480, 1.8, 2.2, ((1, 1), (1.03, .8))), .03)              # she moves a second late
for i, f in enumerate([A3, C4, E4]): hit(a + .5 + i * .75, note(f, 3.2, 1.0, ((1, 1), (2.01, .3))), .045, -.4 + i * .4)

# ---- the sea takes over, one last minor chord ----
a, b = span["malecon"]
swell = .35 + .65 * np.maximum(0, np.sin(TAU * .24 * (t - a))) ** 2
add(sea * swell * env(a, 119.2, 2.5), .032); add(noise(1200, 6000) * swell ** 2 * env(a, 119.2, 2.5), .007, .3)
for x in (a + .1, a + 2.1, a + 4.3): hit(x, burst(1.7, 200, 5000), .11, -.5)
u5 = np.arange(int(SR * 2.8)) / SR
car2 = (np.sin(TAU * np.cumsum(96 - 12 * (u5 > 1.3)) / SR) * .5 + burst(2.8, 80, 900)) * np.exp(-((u5 - 1.3) / .6) ** 2); hit(a + 1.2, car2, .07)
for i, f in enumerate([A2, E3, A3, C4, E4]): tres(last + .55 + i * .055, f, .15, 6.0)

mix *= np.clip((119.8 - t) / 2.6, 0, 1)[:, None]
talk = (np.abs(voice) > .02).astype(float)                # duck the bed while the narrator speaks
win = int(SR * .5); talk = np.minimum(1, np.convolve(talk, np.ones(win) / win, "same") * 3)
mix *= (1 - .45 * talk)[:, None]
q = tm["cues"][9]["end"]; blow = q + .55                                   # hush, then hands on the glass
mix *= (1 - .92 * np.clip((t - q) / .15, 0, 1) * np.clip((blow + .5 - t) / .5, 0, 1))[:, None]
rng = np.random.default_rng(11)
hit(blow - .28, burst(.3, 300, 3000), .12); hit(blow, band(rng.standard_normal(SR), 35, 420) * np.exp(-np.arange(SR) / SR * 7), 1.25)
hit(blow, burst(.2, 1800, 10000), .5)
for f in (466, 494, 523, 740, 784): hit(blow, note(f, 1.8, 2.0), .10, rng.uniform(-.5, .5))
for _ in range(34): hit(blow + .04 + rng.exponential(.28), note(rng.uniform(2400, 6800), .2, 24, ((1, 1), (1.53, .6))), rng.uniform(.015, .05), rng.uniform(-.6, .6))
mix += (voice * .85 / np.abs(voice).max())[:, None]
peak = np.abs(mix).max()
if peak > .97: mix *= .97 / peak
sf.write(f"{d}/mix.wav", mix.astype(np.float32), SR)
print("peak before limit", round(float(peak), 2))
