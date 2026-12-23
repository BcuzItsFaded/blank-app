"""Builds assets/sound.wav. Times match index.html.
Needs numpy, soundfile, kokoro-onnx, ffmpeg and the Kokoro model that `hyperframes tts` downloads.
Kokoro only voices single open vowels (a gasp and a cry behind the wall): no words are generated."""
import json, os, re, subprocess, tempfile
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

SR = 44100; DUR = 60; N = DUR * SR
rng = np.random.default_rng(23)
mix = np.zeros((N, 2)); t = np.arange(N) / SR
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
CACHE = os.path.expanduser("~/.cache/hyperframes/tts")
kokoro = Kokoro(f"{CACHE}/models/kokoro-v1.0.onnx", f"{CACHE}/voices/voices-v1.0.bin")

def norm(a): return a / (np.abs(a).max() + 1e-9)
def secs(d): return np.arange(int(d * SR)) / SR
def put(a, at, gain=1.0, pan=0.0):
    i = int(at * SR); n = min(len(a), N - i)
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    mix[i:i+n, 0] += a[:n] * gain * l * 1.414; mix[i:i+n, 1] += a[:n] * gain * r * 1.414
def band(a, lo, hi):
    f = np.fft.rfft(a); fr = np.fft.rfftfreq(len(a), 1 / SR)
    return np.fft.irfft(f / (1 + (lo / (fr + 1e-3)) ** 6) / (1 + (fr / hi) ** 6), len(a))
def noise(d, lo, hi): return norm(band(rng.standard_normal(int(d * SR)), lo, hi))
def fade(a, i=0.01, o=0.05):
    a = a.copy(); ni, no = max(1, int(i * SR)), max(1, int(o * SR))
    a[:ni] *= np.linspace(0, 1, ni); a[-no:] *= np.linspace(1, 0, no); return a
def swell(d): return np.sin(np.pi * secs(d) / d) ** 2
def muffled(a): return norm(band(a, 90, 650))  # "behind the wall"

def note(at, f, gain, pan=0.0, d=1.4, dull=False):
    x = secs(d)
    a = norm(sum(np.sin(2*np.pi*f*h*x) * np.exp(-x*(2.4+1.6*h)) / h**1.3 for h in range(1, 6)))
    put(fade(muffled(a) if dull else a, .004, .15), at, gain, pan)
def clink(at, gain=.2, pan=.35, dull=False):
    x = secs(.5)
    a = norm(sum(np.sin(2*np.pi*f*x) * np.exp(-x/d) for f, d in ((2093, .09), (3322, .06), (4186, .04))))
    put(muffled(a + .6*np.sin(2*np.pi*420*x)*np.exp(-x/.03)) if dull else a, at, gain, pan)
def tick(at, gain=.16, pan=.6, dull=False):
    x = secs(.05); a = norm(noise(.05, 1500, 6000)*np.exp(-x/.004) + np.sin(2*np.pi*880*x)*np.exp(-x/.01))
    put(muffled(a) if dull else a, at, gain, pan)
def crack(at, gain=.3, pan=-.3):
    x = secs(.09); put(norm(noise(.09, 600, 4500)*np.exp(-x/.008)), at, gain, pan)
def thud(at, gain, pan=-.45):
    x = secs(.5); put(fade(norm(np.sin(2*np.pi*np.cumsum(120+110*np.exp(-x/.03))/SR)*np.exp(-x/.09) + .5*noise(.5, 150, 700)*np.exp(-x/.04)), .002, .05), at, gain, pan)
def boom(at, gain):
    x = secs(1.6); put(fade(norm(np.sin(2*np.pi*np.cumsum(45+90*np.exp(-x/.12))/SR)*np.exp(-x/.5) + .5*noise(1.6, 120, 1500)*np.exp(-x/.18)), .002, .2), at, gain)
def rustle(at, d, gain, pan=.2): put(noise(d, 900, 5000)*swell(d), at, gain, pan)
def breath(at, d, gain, pan=.2): put(noise(d, 400, 2200)*swell(d), at, gain, pan)
def creak(at, d, gain, pan=.2, lo=100, hi=180):
    x = secs(d); f = np.linspace(lo, hi, len(x)) * (1 + .12*np.sin(2*np.pi*3.3*x))
    saw = (np.cumsum(f)/SR) % 1 - .5
    put(fade(norm(band(saw*(.6 + .4*np.sin(2*np.pi*21*x)), 350, 2600))*swell(d), .01, .05), at, gain, pan)
def strings(at, d, freqs, gain, a=.05, r=.6, pan=0.0, rise=1.0):
    x = secs(d); out = np.zeros_like(x); bend = np.linspace(1, rise, len(x))
    for f in freqs:
        for det in (.996, 1.004):
            ph = 2*np.pi*np.cumsum(f*det*bend)/SR + 3*np.sin(2*np.pi*5.3*x + f)*f/900
            out += sum(np.sin(h*ph)/h for h in range(1, 7))
    put(fade(norm(out), a, r), at, gain, pan)
def voice(ipa, name, speed):
    a, r = kokoro.create(ipa, voice=name, speed=speed, is_phonemes=True, trim=True)
    a = a.astype(float)
    return norm(np.interp(np.arange(0, len(a)-1, r/SR), np.arange(len(a)), a))

# ---- room air and a drone with enough harmonics to be heard on a phone
air = norm(band(rng.standard_normal(N), 180, 2500))
drone = norm(sum(a*np.sin(2*np.pi*f*t + p) for f, a, p in ((55, .4, 0), (110, .8, 1), (110.8, .6, 2), (164.8, .45, 3), (233, .3, 4), (311, .15, 5))))
alev = np.interp(t, [0, 28, 44, 44.3, 47.5, 60], [.016, .022, .022, .008, .014, .02])
dlev = np.interp(t, [0, 11, 16, 27, 28, 31, 43.8, 44, 47.8, 48.5, 52, 56, 58.8], [.003, .004, .016, .026, .03, .032, .048, .004, .004, .018, .03, .05, .07])
for c, shift in ((0, 0), (1, int(.011*SR))):
    mix[:, c] += np.roll(air, shift*7)*alev + np.roll(drone, shift)*dlev

# ---- a small waltz; from 11.5 a second copy trails it, like the shadow does
F = dict(D3=146.8, A3=220, G3=196, F4=349.2, G4=392, A4=440, Bb4=466.2, C5=523.3, D5=587.3, E5=659.3, F5=698.5)
beat = .5
tune = "D5 . A4 F5 . E5 D5 . Bb4 A4 . . G4 . Bb4 A4 . F4 G4 . E5 D5 . .".split()
for bar in range(int(18.5/(beat*3)) + 1):
    at = .3 + bar*beat*3; lag = 1.2*np.clip((at-11.5)/1.3, 0, 1); own = np.interp(at, [11.5, 18], [1, 0])
    if own > 0: note(at, F["D3"] if bar % 2 == 0 else F["G3"], .1*own, -.1)
    for k in range(3):
        n = tune[(bar*3 + k) % len(tune)]
        if k and own > 0: note(at + k*beat, F["A3"], .035*own, -.1, .7)
        if n == ".": continue
        if own > 0: note(at + k*beat, F[n], .14*own, .15)
        if at > 11.5: note(at + k*beat + lag, F[n]*.97, .12*np.interp(at, [11.5, 14, 19], [.4, 1, 0]), -.6, 1.6, True)

# ---- clock: stops dead when the shadow stands. From 12s the wall ticks back, late.
for at in np.arange(1.0, 28.5, 1.0):
    tick(at)
    if at >= 12: tick(at + min(.5, .1 + (at-12)*.04), .14, -.6, True)

# ---- 0-18 her evening
clink(1.55, .08); rustle(1.5, .9, .05); clink(4.78, .24); rustle(6.0, 1.3, .09); breath(6.6, 1.7, .08); rustle(9.7, .8, .07)
clink(12.2, .1); clink(17.0, .26); clink(18.1, .3, -.6, True)          # hers, then the wall's
creak(14.6, .9, .14)
# ---- 18-28 it stops copying her
strings(15.5, 12.0, [147, 155.6], .08, a=7, r=.3, pan=-.3)
rustle(20.5, 1.2, .08); rustle(23.5, .7, .09, -.55)
for at in (24.2, 24.5, 24.8, 25.1): rustle(at, .28, .09, -.55)
for at in (25.7, 26.0, 26.22, 26.4, 26.55, 26.7): crack(at, .22)
x = secs(2.2)
put(fade(norm(sum(np.sin(2*np.pi*f*x) for f in (1661, 1760, 2489, 2637)) * np.exp(-x/.8)), .02, .2), 26.9, .16, -.3); boom(26.95, .4)
creak(28.0, 1.0, .2, .25, 120, 260)
put(voice("hˈɑ", "af_sky", .8), 28.35, .36, .25)
# ---- 28-44 it stands up
strings(28.5, 2.8, [110, 116.5, 164.8], .2, a=2.2, r=.3, pan=-.2, rise=1.5)
for at in (28.7, 29.2, 29.6, 30.1, 30.7): crack(at, .3, rng.uniform(-.6, 0))
strings(31.0, 12.8, [220, 233, 440], .12, a=2, r=.05, pan=-.3, rise=1.06)
at = 31.0
while at < 43.6:                                                        # her heart, speeding up
    g = np.interp(at, [31, 43], [.2, .42]); thud(at, g, .1); thud(at + .2, g*.65, .1); at += np.interp(at, [31, 43], [1.0, .48])
for at in (31.6, 32.4, 33.1, 34.4, 35.2, 36.3): creak(at, .55, .1, -.5, 200, 340)
boom(33.6, .35); strings(33.6, 2.4, [311, 330, 466], .14, a=.02, r=1.2, pan=-.3)
for at in (34.0, 37.2): breath(at, 2.0, .13, .25)
strings(38.0, 5.8, [277, 294, 392], .16, a=4.5, r=.03, rise=1.8)
for at in np.arange(39.0, 43.4, .41): crack(at + rng.random()*.15, .12, np.interp(at, [39, 43.4], [-.6, .5]))
put(fade(noise(.45, 2500, 9000)*np.exp(-secs(.45)/.12), .003, .1), 43.75, .6, .4)  # the flame is pinched
mix[int(44.02*SR):int(44.4*SR)] *= .05
# ---- 44-48 dark
for at in (44.4, 45.0, 45.55): breath(at, .5, .2, .3)
rustle(45.4, .7, .2, .3); creak(45.9, .8, .2, .1); put(muffled(voice("hˈɑ", "af_sky", .9)), 46.3, .3, -.2)
creak(46.8, .5, .12, .3)
for at, g in ((47.62, .25), (47.95, .45)):
    put(fade(noise(.14, 1800, 9000), .005, .06), at, g, .3)
put(fade(noise(.9, 500, 6000)*np.exp(-secs(.9)/.28), .01, .2), 48.02, .42, .3)
# ---- 48-59 the match
crackle = np.zeros(int(10.7*SR))
for i in rng.integers(0, len(crackle)-200, 420): crackle[i:i+120] += rng.standard_normal(120)*np.exp(-np.arange(120)/25)*rng.random()
put(fade(norm(band(crackle, 900, 8000)) + .12*noise(10.7, 200, 1400), .1, .05), 48.1, .09, .3)
strings(49.8, 5.4, [147, 155.6], .09, a=3, r=.4, pan=-.3)
for k in range(5):                                                      # fists on the wall
    at = 52.3 + (np.pi/2 + 2*np.pi*k)/9
    if at < 56.0: thud(at, .7, -.5)
cry = voice("ˈɑːːː", "af_sky", .7)
put(muffled(cry), 52.6, .32, -.5); put(muffled(np.interp(np.arange(0, len(cry)-1, 1.12), np.arange(len(cry)), cry)), 54.3, .3, -.5)
strings(54.6, 4.2, [330, 349, 494], .1, a=2.2, r=.03, pan=.2)
x = secs(1.4)
put(fade(norm(sum(np.sin(2*np.pi*f*x) for f in (1661, 1760, 2489)) * np.exp(-x/.5)), .02, .2), 55.5, .13, .3); boom(55.55, .3)
for n, at in zip("D5 . A4 F5".split(), (56.0, 56.4, 56.8, 57.2)):       # the waltz, hers no longer
    if n != ".": note(at, F[n]*.94, .2, .2)
clink(57.0, .24)
x = secs(.34); put(fade(noise(.34, 500, 5000)*np.sin(np.pi*x/.34)**.6, .03, .04), 58.55, .75, .2)
mix[int(58.9*SR):] = 0
tick(59.4, .5, 0)                                                       # the clock starts again

# ---- master
mix[:, 0] = band(mix[:, 0], 40, 15000); mix[:, 1] = band(mix[:, 1], 40, 15000)
mix[int(58.9*SR):int(59.39*SR)] = 0; mix[int(59.6*SR):] = 0
mix *= np.clip(t/.4, 0, 1)[:, None]
mix = np.tanh(1.5*mix/np.percentile(np.abs(mix), 99.7))*.7
with tempfile.TemporaryDirectory() as tmp:
    raw = f"{tmp}/raw.wav"; sf.write(raw, mix, SR, subtype="FLOAT")
    target = "loudnorm=I=-16:TP=-1.5:LRA=14"
    err = subprocess.run(["ffmpeg", "-hide_banner", "-i", raw, "-af", target + ":print_format=json", "-f", "null", "-"], capture_output=True, text=True, check=True).stderr
    m = json.loads(re.search(r"\{[^{}]*\}", err[err.rindex("Parsed_loudnorm"):]).group(0))
    second = f"{target}:linear=true:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", second, "-ar", str(SR), "-c:a", "pcm_s16le", f"{ROOT}/assets/sound.wav"], check=True)
