"""Builds assets/sound.wav. Times match the scenes in index.html.
Needs numpy, soundfile, kokoro-onnx, ffmpeg and the Kokoro model that `hyperframes tts` downloads.
Kokoro only voices the gasp, the scream and the rhythm of a noise whisper: no words are generated."""
import json, os, re, subprocess, tempfile
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

SR = 44100; DUR = 60; N = DUR * SR
rng = np.random.default_rng(11)
mix = np.zeros((N, 2))
t = np.arange(N) / SR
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
    w = 1 / (1 + (lo / (fr + 1e-3)) ** 6) / (1 + (fr / hi) ** 6)
    return np.fft.irfft(f * w, len(a))
def noise(d, lo, hi): return norm(band(rng.standard_normal(int(d * SR)), lo, hi))
def fade(a, i=0.01, o=0.05):
    a = a.copy(); ni, no = max(1, int(i * SR)), max(1, int(o * SR))
    a[:ni] *= np.linspace(0, 1, ni); a[-no:] *= np.linspace(1, 0, no); return a
def swell(d): return np.sin(np.pi * secs(d) / d) ** 2
def echo(a, gap=0.12, k=0.45, n=5):
    g = int(gap * SR); out = np.zeros(len(a) + g * n)
    for j in range(n + 1): out[j*g:j*g+len(a)] += a * k ** j
    return out

# ---- instruments
def click(at, gain=0.5, pan=0.0):
    x = secs(0.07)
    put(norm(noise(0.07, 1200, 7000) * np.exp(-x / 0.006) + 0.7 * np.sin(2*np.pi*1750*x) * np.exp(-x / 0.012)), at, gain, pan)
def tink(at, gain=0.2, pan=0.2):
    x = secs(1.1)
    put(norm(sum(np.sin(2*np.pi*f*x) * np.exp(-x / d) for f, d in ((1568, .35), (2349, .22), (3136, .12)))), at, gain, pan)
def note(at, f, gain, d=1.3, pan=0.0):
    x = secs(d)
    put(fade(norm(np.sin(2*np.pi*f*x) * np.exp(-x/.45) + .35*np.sin(2*np.pi*f*3.01*x) * np.exp(-x/.16)), .004, .1), at, gain, pan)
def strings(at, d, freqs, gain, a=0.05, r=0.6, pan=0.0):
    x = secs(d); out = np.zeros_like(x)
    for f in freqs:
        for det in (0.996, 1.004):
            ph = 2*np.pi*f*det*x + 3.0*np.sin(2*np.pi*5.3*x + f) * f / 900
            out += sum(np.sin(h*ph) / h for h in range(1, 7))
    put(fade(norm(out), a, r), at, gain, pan)
def creak(at, d, gain, pan=0.0):
    x = secs(d); f = np.linspace(95, 170, len(x)) * (1 + .12*np.sin(2*np.pi*3.1*x))
    saw = (np.cumsum(f) / SR) % 1 - .5
    put(fade(norm(band(saw * (0.6 + 0.4*np.sin(2*np.pi*23*x)), 350, 2600)) * swell(d), .01, .05), at, gain, pan)
def breath(at, d, gain, lo=350, hi=1800, pan=0.0):
    put(noise(d, lo, hi) * swell(d), at, gain, pan)
def rustle(at, d, gain, pan=0.3):
    put(noise(d, 900, 5000) * swell(d), at, gain, pan)
def boom(at, gain):
    x = secs(1.6); f = 45 + 90*np.exp(-x/.12)
    put(fade(norm(np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-x/.5) + .5*noise(1.6, 120, 1500)*np.exp(-x/.18)), .002, .2), at, gain)
def voice(ipa, name, speed=1.0):
    a, r = kokoro.create(ipa, voice=name, speed=speed, is_phonemes=True, trim=True)
    a = a.astype(float)
    return norm(np.interp(np.arange(0, len(a)-1, r/SR), np.arange(len(a)), a))
def pitch(a, k): return np.interp(np.arange(0, len(a)-1, k), np.arange(len(a)), a)
def whisperise(a):  # keep only the loudness shape, replace the voice with air
    win = int(.09 * SR); env = np.convolve(np.abs(a), np.ones(win)/win, "same")
    return norm(env * noise(len(a)/SR + .001, 1500, 6500)[:len(a)])

# ---- bed: room air and a drone with enough harmonics to be heard on a phone
air = norm(band(rng.standard_normal(N), 180, 2500))
level = np.interp(t, [0, 9, 16, 24, 33, 45, 52, 53.4, 57.5, 59.35], [.018, .018, .022, .022, .03, .03, .012, .035, .05, .06])
drone = sum(a*np.sin(2*np.pi*f*t + p) for f, a, p in ((55, .5, 0), (110, .8, 1), (110.7, .6, 2), (165.3, .45, 3), (220.9, .3, 4), (277, .18, 5)))
dlev = np.interp(t, [0, 9, 16, 24, 29.5, 33, 45, 52, 53.3, 53.4, 57.5, 59.35], [.004, .006, .022, .02, .03, .04, .038, .05, .008, .05, .09, .1])
for c, shift in ((0, 0), (1, int(.011*SR))):
    mix[:, c] += np.roll(air, shift*7) * level + np.roll(norm(drone), shift) * dlev

# ---- 0-16 safe: music box, lamp, night light, a week of sleep
tune = [659, 784, 880, 784, 659, 587, 523, 587, 659, 523]
for j, at in enumerate(np.arange(0.4, 9.2, 0.72)): note(at, tune[j % 10], .12, pan=-.25 + .5*(j % 2))
rustle(1.0, 0.8, .07); click(2.9, .35, .3); click(4.6, .7, .3)
tink(5.2); tink(8.1)
for start, end in ((5.0, 7.15), (7.95, 9.0)):
    for at in np.arange(start, end, np.pi/11): rustle(at, .22, .06, .45)
click(7.3, .25, .3)
for j, f in enumerate([330, 392, 440, 392, 330, 294, 262, 294, 330, 262]):  # hummed lullaby
    x = secs(.62); ph = 2*np.pi*f*x + .9*np.sin(2*np.pi*5*x)
    put(fade(norm(np.sin(ph) + .5*np.sin(2*ph) + .18*np.sin(3*ph)), .09, .18), 9.5 + j*.58, .11, -.15)
for at in (10.0, 13.3): breath(at, 1.4, .07, pan=-.35); breath(at+1.7, 1.2, .045, pan=-.35)

# ---- 16-24 the hallway
for at in range(16, 24): click(at, .2, -.55); put(noise(.04, 2000, 4000)*np.exp(-secs(.04)/.008), at+.5, .07, -.55)
tink(17.2, .1, 0)
creak(18.3, .9, .07); creak(20.1, .7, .06)
strings(19.0, 4.6, [147, 156], .09, a=3.0, r=.6)
rustle(19.2, 1.0, .05, .5); rustle(21.0, .9, .05, .2)
click(23.2, .3); creak(23.4, .8, .16)

# ---- 24-33 she is perfectly still
creak(24.3, 1.5, .15, .3)
for at in (25.6, 28.0): breath(at, 1.1, .09, pan=-.3)
strings(26.0, 3.5, [220, 233], .07, a=2.5, r=.05)
click(29.5, .8, .2)
strings(30.2, 2.6, [110, 117], .09, a=1.5, r=.8)
creak(31.6, 1.3, .13, .4); boom(32.9, .22)

# ---- 33-45 the light finds it
for at, fr, pan in ((34.2, [220, 233, 311], -.6), (37.6, [247, 262, 349], 0), (41.0, [277, 294, 392, 415], .15)):
    click(at, .55, .2); tink(at, .14); strings(at+.05, 2.8, fr, .2, a=.02, r=1.4, pan=pan); boom(at+.05, .2)
for at, pan in ((35.2, -.6), (36.3, -.55), (38.7, 0), (39.9, .05), (42.0, 0), (43.4, .15), (44.2, .2)):
    creak(at, .45, .09, pan)
    for k in range(3): click(at + .12*k + rng.random()*.05, .08, pan)
for at in (41.6, 43.4): breath(at, 1.5, .13, 150, 900, .1)

# ---- 45-52 the whisper (mouth moves 46.0-47.6)
whisper = whisperise(voice("ʃːə hːə ʃːːə hːə", "af_sky", .7))
put(echo(whisper[::-1], .09, .4, 3), 45.1, .1)
put(echo(fade(whisper, .03, .2), .17, .42, 4), 46.0, .34, -.2)
strings(47.8, 3.0, [330, 349], .09, a=1.6, r=.5)
rustle(47.9, 1.1, .09, -.2)
breath(50.3, 1.3, .13)
strings(51.0, 2.3, [82, 87], .14, a=2.0, r=.05)

# ---- 52-60 behind him
click(53.4, 1.0, .5); tink(53.4, .2, .5); boom(53.45, .3)
strings(53.5, 4.05, [311, 330, 622], .13, a=1.2, r=.02)
for at in np.arange(54.2, 57.4, .27): click(at + rng.random()*.14, .1 + .05*rng.random(), rng.uniform(-.1, .6))
for at in (54.7, 56.0): breath(at, 1.2, .2, 150, 1100, .35)
put(echo(voice("hˈɑ", "am_michael", .85), .07, .25, 2), 56.55, .35, -.15)
x = secs(.95); put(fade(np.sin(2*np.pi*np.cumsum(np.linspace(220, 1900, len(x)))/SR) * (x/.95)**2 + .6*noise(.95, 2000, 9000)*(x/.95)**3, .05, .005), 56.6, .28)
i, j = int(57.56*SR), int(57.72*SR); mix[i:j] = 0  # silence under the black flash
cry = voice("ˈɑːːːː", "af_sky", .6)
for k, pan in ((1.55, -.5), (1.12, .5), (.7, 0)):
    put(fade(np.tanh(3.5*pitch(cry, k)), .01, .05), 57.73, .3, pan)
boom(57.73, .9)
strings(57.73, 1.62, [587, 622, 932], .28, a=.01, r=.01)
put(noise(1.62, 800, 8000) * np.linspace(.3, 1, int(1.62*SR)), 57.73, .25)

# ---- master
end = int(59.35*SR); k = int(.008*SR)
mix[end-k:end] *= np.linspace(1, 0, k)[:, None]; mix[end:] = 0
mix[:, 0] = band(mix[:, 0], 40, 15000); mix[:, 1] = band(mix[:, 1], 40, 15000)
mix[end:] = 0
mix *= np.clip(t / .4, 0, 1)[:, None]
mix = np.tanh(1.5 * mix / np.percentile(np.abs(mix), 99.7)) * .7
os.makedirs(f"{ROOT}/assets", exist_ok=True)
with tempfile.TemporaryDirectory() as tmp:
    raw = f"{tmp}/raw.wav"; sf.write(raw, mix, SR, subtype="FLOAT")
    target = "loudnorm=I=-16:TP=-1.5:LRA=14"
    err = subprocess.run(["ffmpeg", "-hide_banner", "-i", raw, "-af", target + ":print_format=json", "-f", "null", "-"], capture_output=True, text=True, check=True).stderr
    m = json.loads(re.search(r"\{[^{}]*\}", err[err.rindex("Parsed_loudnorm"):]).group(0))
    second = f"{target}:linear=true:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", second, "-ar", str(SR), "-c:a", "pcm_s16le", f"{ROOT}/assets/sound.wav"], check=True)
