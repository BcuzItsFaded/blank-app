#!/usr/bin/env python3
"""Synthesises the soundtrack for survival.html (sound effects + score), timed to the scene.

    kit/.venv/bin/python audio.py            # writes audio/mix.wav
    kit/.venv/bin/python audio.py --mux      # also muxes it into survival.ps1.mp4 -> survival-sound.mp4 and survival-share.mp4

Everything is generated procedurally with numpy/scipy, no samples.
"""
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np
from scipy import signal

HERE = Path(__file__).resolve().parent
SR, DUR = 44100, 60.0
N = int(SR * DUR)
rng = np.random.default_rng(11)

# ---------------------------------------------------------------- timeline (mirrors survival.html)
CHOPS = [.561 + 1.122 * n for n in range(5)]
PILE = [1.72, 2.82, 3.94, 5.06]
FIRE_LOGS = [8.1, 8.8, 9.5]
IGNITE = 10.2
WALKS = [(5.2, 8.0), (49.5, 52.0)]
HITS = [  # (time, kind): kill = decapitation, hit = stagger, torch = brute set on fire
    (19.2, 'kill'), (20.1, 'kill'), (21.0, 'kill'), (21.9, 'kill'),
    (28.0, 'kill'), (28.8, 'kill'), (29.6, 'kill'), (30.4, 'kill'), (31.2, 'kill'),
    (35.6, 'torch'), (37.0, 'hit'), (38.6, 'hit'), (40.2, 'bruteKill'),
    (45.0, 'kill'), (45.9, 'kill'), (45.9, 'kill'), (46.8, 'kill'),
]
DAMAGE = [29.0, 30.8, 45.6]
GROANS = [12.2, 13.3, 14.2, 15.1, 16.4, 17.6]
SCREAMS = [24.0, 24.4, 24.9, 25.4, 26.0, 41.5, 42.0, 42.2, 42.4]


# ---------------------------------------------------------------- dsp helpers
def tt(n):
    return np.arange(n) / SR


def noise(d):
    return rng.standard_normal(int(d * SR))


def sos(kind, fc):
    return signal.butter(2, fc, kind, fs=SR, output='sos')


def lp(x, fc):
    return signal.sosfilt(sos('low', min(fc, SR / 2 - 100)), x)


def hp(x, fc):
    return signal.sosfilt(sos('high', fc), x)


def bp(x, lo, hi):
    return signal.sosfilt(signal.butter(2, [lo, min(hi, SR / 2 - 100)], 'band', fs=SR, output='sos'), x)


def formant(x, fc, q=8.0):
    b, a = signal.iirpeak(fc, q, fs=SR)
    return signal.lfilter(b, a, x)


def sm(a, b, x):
    k = np.clip((x - a) / (b - a), 0, 1)
    return k * k * (3 - 2 * k)


class Bus:
    def __init__(self):
        self.l = np.zeros(N)
        self.r = np.zeros(N)

    def put(self, t, x, gain=1.0, pan=0.0):
        i = int(t * SR)
        if i >= N or i + len(x) <= 0:
            return
        if i < 0:
            x, i = x[-i:], 0
        x = x[:N - i]
        a = (pan + 1) * np.pi / 4
        self.l[i:i + len(x)] += x * gain * np.cos(a)
        self.r[i:i + len(x)] += x * gain * np.sin(a)


def reverb(bus, seconds=1.8, wet=1.0):
    n = int(seconds * SR)
    t = tt(n)
    out = Bus()
    for src, dst, seed in ((bus.l, out.l, 1), (bus.r, out.r, 2)):
        ir = np.random.default_rng(seed).standard_normal(n) * np.exp(-t / (seconds / 4.5))
        ir = lp(ir, 5000)
        ir /= np.sqrt(np.sum(ir ** 2))
        dst += signal.fftconvolve(src, ir)[:N] * wet
    return out


# ---------------------------------------------------------------- sound effects
def ad(a, b):
    n = max(len(a), len(b))
    out = np.zeros(n)
    out[:len(a)] += a
    out[:len(b)] += b
    return out


def thud(f0=90, d=.3, grit=.3):
    n = int(d * SR); t = tt(n)
    f = f0 * (1 + 1.6 * np.exp(-t * 28))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / (d / 4))
    x += lp(noise(d), 380) * np.exp(-t / .05) * grit * 3
    return x


def chop():
    t = tt(int(.2 * SR))
    return ad(thud(160, .2, .4), bp(noise(.2), 1500, 6000) * np.exp(-t / .012) * .7)


def swish(d=.3, rising=True):
    n = int(d * SR); t = tt(n); k = t / d
    a, b = bp(noise(d), 500, 1800), bp(noise(d), 2500, 8000)
    k = k if rising else 1 - k
    return (a * (1 - k) + b * k) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 2


def slice_():
    t = tt(int(.5 * SR))
    x = bp(noise(.5), 2000, 9000) * np.exp(-t / .035)
    x += lp(noise(.5), 900) * np.exp(-t / .14) * (1 + .6 * np.sin(2 * np.pi * 38 * t)) * .9
    return ad(x, thud(55, .4, .2) * .5)


def spurt(d=.7):
    n = int(d * SR); t = tt(n)
    am = (.5 + .5 * np.sin(2 * np.pi * 6.5 * t - 1.2)) ** 2 * np.exp(-t / .3)
    return lp(noise(d), 1500) * am + hp(noise(d), 3000) * am * .15


def bodyfall():
    t = tt(int(.6 * SR))
    return ad(thud(52, .5, .5), lp(noise(.6), 600) * np.exp(-t / .2) * .5)


def footstep():
    t = tt(int(.2 * SR))
    return ad(thud(75, .16, .35) * .8, bp(noise(.2), 700, 3200) * np.exp(-t / .035) * .35)


def claw():
    t = tt(int(.4 * SR))
    return ad(thud(85, .3, .5), bp(noise(.4), 400, 3500) * np.exp(-t / .07) * .8)


def whoosh(d=1.2, peak=.4, low=300, high=3500):
    n = int(d * SR); t = tt(n); u = t / d
    env = np.where(u < peak, (u / peak) ** 2, ((1 - u) / (1 - peak)) ** 1.5)
    k = np.clip(u / peak, 0, 1)
    return (lp(noise(d), low * 3) * (1 - k) + bp(noise(d), 800, high) * k) * env


def voice(f0, d, glide, formants, rasp=.25, drive=2.0, vib=5.0, vib_depth=.03, atk=.06):
    n = int(d * SR); t = tt(n)
    f = f0 * (1 + glide * t / d) * (1 + vib_depth * np.sin(2 * np.pi * vib * t))
    ph = np.cumsum(f) / SR
    x = signal.sawtooth(2 * np.pi * ph) + .5 * signal.square(2 * np.pi * ph * 2)
    x += rasp * lp(noise(d), 4000)
    y = sum(formant(x, fc, q) for fc, q in formants)
    y = np.tanh(y * drive / (np.std(y) + 1e-9) * .5)
    env = (1 - np.exp(-t / atk)) * np.exp(-((t / d) ** 2) * 2.2)
    return y * env


def groan(f0=95, d=1.5):
    return voice(f0, d, -.3, [(650, 6), (1100, 6), (2400, 4)], vib=4.5)


def scream(f0=300, d=.9):
    return voice(f0, d, .25, [(900, 8), (1700, 7), (3000, 5)], rasp=.5, drive=3.5, vib=9, vib_depth=.05, atk=.03)


def roar(d=2.4):
    x = voice(62, d, -.35, [(320, 5), (720, 5), (1500, 4)], rasp=.7, drive=4.0, vib=18, vib_depth=.08, atk=.12)
    return ad(x, lp(noise(d), 700) * np.exp(-((tt(int(d * SR)) / d) ** 2) * 2) * .5)


def chirp_cricket():
    out = np.zeros(int(.5 * SR))
    f = rng.uniform(4200, 5200)
    for k in range(5):
        i = int(k * .035 * SR); n = int(.018 * SR)
        out[i:i + n] += np.sin(2 * np.pi * f * tt(n)) * np.hanning(n)
    return out


def bird():
    notes = rng.integers(3, 6)
    out = np.zeros(int(.7 * SR)); pos = 0
    base = rng.uniform(2400, 3600)
    for _ in range(notes):
        n = int(rng.uniform(.05, .09) * SR); t = tt(n)
        f = base * (1 + rng.uniform(-.4, .5) * t / (n / SR)) * (1 + .02 * np.sin(2 * np.pi * 30 * t))
        out[pos:pos + n] += np.sin(2 * np.pi * np.cumsum(f) / SR) * np.hanning(n)
        pos += n + int(rng.uniform(.02, .06) * SR)
        if pos > len(out) - int(.1 * SR):
            break
    return out


# ---------------------------------------------------------------- music instruments
def midi(n):
    return 440 * 2 ** ((n - 69) / 12)


def pad(notes, d, bright=900, atk=1.2, rel=1.5, det=.004):
    n = int(d * SR); t = tt(n); x = np.zeros(n)
    for m in notes:
        for dd in (-1, 0, 1):
            x += signal.sawtooth(2 * np.pi * midi(m) * (1 + dd * det) * t + rng.uniform(0, 6))
    x = lp(x, bright) / (len(notes) * 3)
    return x * np.minimum(1, t / atk) * np.minimum(1, np.maximum(0, d - t) / rel)


def bass(m, d=.3):
    n = int(d * SR); t = tt(n)
    x = lp(signal.sawtooth(2 * np.pi * midi(m) * t) + .6 * np.sin(2 * np.pi * midi(m) * t), 500)
    return x * np.exp(-t / (d * .6)) * np.minimum(1, t / .005)


def stab(notes, d=.7):
    n = int(d * SR); t = tt(n); x = np.zeros(n)
    for m in notes:
        x += signal.sawtooth(2 * np.pi * midi(m) * t) + signal.sawtooth(2 * np.pi * midi(m) * 1.004 * t)
    return lp(x, 3200) / (len(notes) * 2) * np.exp(-t / .3) * np.minimum(1, t / .01)


def pluck(m, d=1.2, bright=2500):
    n = int(d * SR); t = tt(n)
    x = signal.sawtooth(2 * np.pi * midi(m) * t, .5) + .5 * np.sin(2 * np.pi * midi(m) * 2 * t)
    return lp(x, bright) * np.exp(-t / .45) * np.minimum(1, t / .004) * .6


def kick():
    n = int(.4 * SR); t = tt(n)
    f = 45 + 110 * np.exp(-t * 28)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .13) * 1.2


def tom(f0=95, d=.55):
    n = int(d * SR); t = tt(n)
    f = f0 * (1 + .9 * np.exp(-t * 18))
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) + .15 * lp(noise(d), 800)) * np.exp(-t / .22)


def hat(d=.05):
    return hp(noise(d), 7000) * np.exp(-tt(int(d * SR)) / .012) * .5


def clap():
    t = tt(int(.3 * SR))
    return bp(noise(.3), 1200, 6000) * (np.exp(-t / .07) + .5 * np.exp(-((t - .02) ** 2) / .00005))


def crash(d=2.5):
    t = tt(int(d * SR))
    return hp(noise(d), 3500) * np.exp(-t / .8) * .6


def riser(d, lo=300, hi=6000):
    n = int(d * SR); u = tt(n) / d
    x = noise(d)
    return (lp(x, lo * 3) * (1 - u) + bp(x, lo, hi) * u) * u ** 2


# ---------------------------------------------------------------- build the mix
def build():
    sfx, vox, mus = Bus(), Bus(), Bus()

    # ambience: wind all the way through, crickets in the quiet opening, birds at dawn
    wind = lp(noise(DUR), 420)
    lfo = lp(rng.standard_normal(N), 0.4); lfo = (lfo / np.abs(lfo).max()) * .5 + .6
    wind = wind * lfo * 0.35 + hp(lp(noise(DUR), 2200), 600) * lfo * .03
    sfx.l += wind * (1 - .5 * sm(40, 52, tt(N)) * 0); sfx.r += np.roll(wind, 2000)
    t_all = tt(N)
    quiet = 1 - sm(10, 13.5, t_all)
    for k in range(60):
        t0 = rng.uniform(.3, 12.5)
        c = chirp_cricket() * 0.05 * (1 - sm(10, 13.5, t0))
        for r in range(3):
            sfx.put(t0 + r * .5, c, 1.0, rng.uniform(-.9, .9))
    for k in range(26):
        t0 = rng.uniform(50.2, 59.0)
        sfx.put(t0, bird() * .22 * sm(50, 53, t0), 1.0, rng.uniform(-.9, .9))

    # wood chopping and logs
    for t0 in CHOPS:
        sfx.put(t0, chop(), .9, -.2)
    for t0 in PILE:
        sfx.put(t0 + .03, thud(100, .25, .4), .5, -.5)
    # walking
    for a, b in WALKS:
        k = 0
        while a + k * .349 < b:
            sfx.put(a + k * .349, footstep(), .45 * (1 if k % 2 else .85), .15 * (1 if k % 2 else -1))
            k += 1
    # building the fire
    for t0 in FIRE_LOGS:
        sfx.put(t0 + .3, thud(110, .3, .5), .8, 0)
    sfx.put(IGNITE - .2, whoosh(1.6, .3, 250, 3500), .8, 0)
    sfx.put(IGNITE, bp(noise(.4), 2500, 9000) * np.exp(-tt(int(.4 * SR)) / .06), .5, 0)     # match scratch
    # fire crackle over its lit envelope
    lit = sm(10, 12, t_all) * (1 - .7 * sm(50, 57, t_all))
    clicks = np.zeros(N)
    rate = 55 * lit
    idx = np.nonzero(rng.random(N) < rate / SR)[0]
    clicks[idx] = rng.random(len(idx)) ** 3 * rng.choice([-1, 1], len(idx))
    ker = np.exp(-tt(int(.006 * SR)) / .0015)
    crack = hp(signal.fftconvolve(clicks, ker)[:N], 900) * 2.2
    rumble = lp(noise(DUR), 220) * lit * .5 * (1 + .3 * lp(rng.standard_normal(N), 6))
    hiss = hp(lp(noise(DUR), 7000), 3000) * lit * .05
    sfx.l += (crack + rumble + hiss) * .35; sfx.r += (np.roll(crack, 700) + np.roll(rumble, 300) + hiss) * .35

    # zombies arriving
    for i, t0 in enumerate(GROANS):
        vox.put(t0, groan(rng.uniform(80, 115), rng.uniform(1.3, 1.9)), .55, rng.uniform(-.9, .9))
    for i, t0 in enumerate(SCREAMS):
        vox.put(t0, scream(rng.uniform(230, 380)), .35, rng.uniform(-.9, .9))
    vox.put(29.9, roar(2.6), .85, -.15)                      # brute arrives
    vox.put(35.7, roar(2.0), 1.0, 0.1)                       # brute set on fire
    vox.put(40.2, roar(2.4), .9, 0.0)
    # torch
    sfx.put(32.6, whoosh(1.0, .35, 300, 4000), .7, .3)
    tclk = np.zeros(N)
    ti = np.nonzero(rng.random(N) < (60 * ((t_all > 32.8) & (t_all < 41.2))) / SR)[0]
    tclk[ti] = rng.random(len(ti)) ** 3
    sfx.l += hp(signal.fftconvolve(tclk, ker)[:N], 800) * .6 * .3 + lp(noise(DUR), 500) * ((t_all > 32.8) & (t_all < 41.2)) * .04
    sfx.r += hp(signal.fftconvolve(tclk, ker)[:N], 800) * .6 * .3

    # combat
    for t0, kind in HITS:
        pan = rng.uniform(-.5, .5)
        sfx.put(t0 - .22, swish(.3, True), .8, pan)
        if kind == 'torch':
            sfx.put(t0, whoosh(1.4, .12, 400, 5000), 1.0, 0)
            sfx.put(t0, thud(70, .4, .6), .9, 0)
            continue
        sfx.put(t0, slice_(), 1.0 if kind != 'hit' else .8, pan)
        if kind == 'hit':
            sfx.put(t0 + .05, thud(60, .35, .6), .8, pan)
            continue
        sfx.put(t0 + .05, spurt(.8), .8, pan)
        sfx.put(t0 + .4, bodyfall(), .9, pan)
        sfx.put(t0 + .66, thud(125, .2, .3), .55, pan)        # head lands
        sfx.put(t0 + 1.0, thud(135, .15, .2), .3, pan)        # head bounces
        if kind == 'bruteKill':
            sfx.put(t0 + .4, thud(38, .9, .7), 1.0, 0)
            sfx.put(t0, whoosh(1.0, .1, 200, 2500), .6, 0)
    # the survivor getting hurt
    for t0 in DAMAGE:
        sfx.put(t0, claw(), 1.0, 0)
        vox.put(t0 + .05, voice(120, .4, -.2, [(500, 6), (1000, 5)], rasp=.3, drive=1.5), .5, 0)
    # two-kill spin slash
    sfx.put(45.4, swish(.5, True), .6, 0)

    # ------------------------------------------------------------ score
    A, E = 33, 40          # A1, E2
    # drone through the night
    mus.put(0, pad([33, 40, 45], 12.5, 500, 3, 2), .5)
    mus.put(10.5, pad([45, 48, 52, 57], 8.0, 900, 3, 2), .35)
    for i, (t0, m) in enumerate([(1.0, 57), (3.4, 60), (5.8, 64), (8.2, 59)]):
        mus.put(t0, pluck(m, 2.0, 1800), .3, -.3 if i % 2 else .3)
    # heartbeat building into the first wave
    t0 = 11.0
    while t0 < 17.0:
        k = tom(52, .35)
        mus.put(t0, k, .45 * (.6 + sm(11, 17, t0) * .6))
        mus.put(t0 + .22, k, .3 * (.6 + sm(11, 17, t0) * .6))
        t0 += .9 - .25 * sm(11, 17, t0)
    mus.put(14.0, riser(3.5), .35)
    # act one: drums and bass, A minor
    beat = .6
    prog = [(45, 48, 52), (41, 45, 48), (48, 52, 55), (43, 47, 50)]
    def action(t_start, t_end, intensity):
        t0 = t_start; bar = 0
        while t0 < t_end - .01:
            ch = prog[bar % 4]
            mus.put(t0, pad([ch[0] - 12, ch[1] - 12, ch[2] - 12, ch[0]], beat * 4, 700, .2, .3), .3 * intensity)
            if bar % 2 == 0:
                mus.put(t0, stab([c + 12 for c in ch], .9), .22 * intensity)
            for b in range(4):
                tb = t0 + b * beat
                if tb >= t_end:
                    break
                mus.put(tb, kick(), .8 * intensity)
                if b in (1, 3):
                    mus.put(tb, tom(80, .5), .5 * intensity, .2)
                for e in range(2):
                    te = tb + e * beat / 2
                    root = [33, 33, 36, 33, 40, 36, 33, 31][((b * 2 + e) + bar * 8) % 8]
                    mus.put(te, bass(root, .26), .45 * intensity)
                    if intensity > 1:
                        mus.put(te + beat / 4, hat(), .35 * intensity, .4)
            t0 += beat * 4; bar += 1
    action(17.0, 23.5, .9)
    # breath before the second wave
    mus.put(23.5, riser(4.2, 400, 7000), .45)
    for k in range(3):
        mus.put(23.6 + k * 1.3, tom(60, .6), .5)
    action(27.6, 32.4, 1.1)
    # the brute
    mus.put(32.2, pad([33, 40, 45, 52], 9.4, 600, 1.0, 1.5), .55)
    for t0 in np.arange(32.4, 41.4, beat):
        mus.put(t0, tom(48, .7), .75)
        mus.put(t0 + beat / 2, tom(70, .5), .4, .3)
    for t0 in (35.6, 37.0, 38.6, 40.2):
        mus.put(t0, crash(2.0), .45)
    mus.put(40.2, thud(40, 1.2, .4), 1.2)
    # the last wave
    action(41.5, 47.4, 1.2)
    mus.put(46.8, crash(3.5), .9)
    # silence, then dawn
    mus.put(46.9, pad([33, 45], 3.2, 400, .2, 1.8), .4)
    chords = [(57, 61, 64), (54, 57, 61), (50, 54, 57), (52, 56, 59)]
    for i, ch in enumerate(chords):
        mus.put(49.3 + i * 2.8, pad([c for c in ch] + [ch[0] - 12], 3.6, 1600, 1.2, 1.6), 1.1)
    for k in range(34):
        ch = chords[min(3, int((k * .3) // 2.8))]
        mus.put(50.2 + k * .33, pluck(ch[k % 3] + 12, 1.3, 3500), .6, -.4 + .8 * (k % 2))

    # ------------------------------------------------------------ mix
    rv_v = reverb(vox, 1.6, .55)
    rv_m = reverb(mus, 2.4, .5)
    L = sfx.l * 1.0 + vox.l * .7 + rv_v.l * .7 + mus.l * .75 + rv_m.l * .5
    R = sfx.r * 1.0 + vox.r * .7 + rv_v.r * .7 + mus.r * .75 + rv_m.r * .5
    fade = np.minimum(1, (DUR - t_all) / 2.0) * np.minimum(1, t_all / .4)
    L, R = L * fade, R * fade
    peak = max(np.abs(L).max(), np.abs(R).max())
    g = .9 / peak
    L, R = np.tanh(L * g * 1.15) / np.tanh(1.15), np.tanh(R * g * 1.15) / np.tanh(1.15)
    return L * .9, R * .9


def write_wav(path, L, R):
    path.parent.mkdir(exist_ok=True)
    data = (np.stack([L, R], 1) * 32767).astype('<i2')
    with wave.open(str(path), 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(data.tobytes())


if __name__ == '__main__':
    L, R = build()
    raw = HERE / 'audio' / 'mix_raw.wav'
    out = HERE / 'audio' / 'mix.wav'
    write_wav(raw, L, R)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', raw, '-af',
                    'highpass=f=28,acompressor=threshold=-26dB:ratio=3.5:attack=8:release=140:makeup=4,loudnorm=I=-15:TP=-1.5:LRA=11',
                    '-ar', str(SR), out], check=True)
    print('wrote', out)
    if '--mux' in sys.argv:
        src = HERE / 'survival.ps1.mp4'
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', src, '-i', out, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k',
                        '-shortest', '-movflags', '+faststart', HERE / 'survival-sound.mp4'], check=True)
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', src, '-i', out, '-c:v', 'libx264', '-crf', '31', '-preset', 'medium',
                        '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-shortest', '-movflags', '+faststart',
                        HERE / 'survival-share.mp4'], check=True)
        print('muxed survival-sound.mp4 and survival-share.mp4')
