"""Soundtrack for THE EMPTY SWING. Cue times match src/swing/scenes.ts."""
from synth import *
import sys
t = tm(D)
# ---- wind and the low bed
w = bp(nz(D), 140, 520) * (.5 + .5 * np.sin(2 * np.pi * .09 * t + 1)) + .35 * bp(nz(D), 700, 1500) * (.5 + .5 * np.sin(2 * np.pi * .13 * t)); put(0, w * curve(t, [(0, 0), (1.5, 1), (20, .7), (30, .5), (54, .8), (66, .4), (77.9, .2), (78, .5), (90, 0)]), .22, 0, .3)
lv = curve(t, [(0, .1), (10, .35), (17, .7), (20, .4), (27, 1), (30, .7), (41, 1.1), (42.2, .5), (50, 1.1), (53.9, 1.2), (54.9, .5), (60, .8), (66, .9), (76.5, 1.3), (77.6, .4), (78, .06), (83.4, .2), (84.9, .5), (87.1, .8), (87.6, .05), (88.8, 0), (90, 0)])
dr = sum(a * np.sin(2 * np.pi * f * t + 1.5 * np.sin(2 * np.pi * q * t)) for f, a, q in ((36.7, .55, .05), (38.9, .4, .07), (55, .3, .04), (73.4, .2, .09), (77.8, .18, .06))); put(0, dr * lv, .2, 0, .4)
# ---- the swing: squeaks at each end of its arc (zero crossings of velocity)
def swing(a, b, w, ph, g, pan, off=0.0):
    k = np.ceil((w * (a - off) + ph - np.pi / 2) / np.pi)
    while True:
        at = ((k + .5) * np.pi - ph) / w + off; k += 1
        if at > b: break
        f = 1250 if int(k) % 2 else 940; put(at - .28, squeak(.5, f * R.uniform(.95, 1.05), f * 1.32), g * R.uniform(.8, 1.1), pan, .7); put(at, link(), g * .35, pan, .5)
swing(.6, 20, 1.9, 0, .055, .2); swing(20, 27.2, 1.9, 38, .025, .2, 20); swing(78.3, 83.5, 1.9, 0, .05, -.2, 78); swing(78.3, 83.5, 1.9, 2.4, .05, .25, 78); swing(85.0, 86.9, 1.9, 0, .03, -.2, 78)
for k, at in enumerate(np.arange(.5, 6.6, .66)): put(at, bp(nz(.16), 500, 3200) * env(.16, .02, .12), .05 + .008 * k, -.7 + k * .05, .25)  # footsteps
# ---- 2: light and piano
for at, d in ((10.5, 1.25), (15.7, .8)): put(at, buzz(d) * (R.uniform(0, 1, int(d * 20) + 1).repeat(SR // 20)[:int(d * SR)] > .35), .06, .4, .4)
for at in (11.55, 16.3): put(at, thud(95, .3, 1), .3, .4, .4)
put(11.7, moan(1.8, 128), .12, 0, 1.4); put(11.8, sting(1.4), .10, 0, .8)
for at, f in ((12.0, 659), (12.75, 622), (13.4, 659), (14.0, 466), (14.9, 330), (15.05, 349), (16.9, 659), (17.6, 622), (18.6, 311), (19.3, 233)): put(at, note(f, 3, 1.1, .003), .13, R.uniform(-.2, .3), 1.2)
bone(15.02, 6, .25)
# ---- 3: the doll
put(22.3, bp(nz(.35), 600, 3000) * env(.35, .1, .2), .1); put(23.8, breath(1.5, 260, 900), .16, -.6, .6); put(24.2, moan(1.3, 96), .09, -.6, 1.4)
def porc(at, g): 
    for k in range(5): x = tm(.09); put(at + k * R.uniform(.015, .05), (np.sin(2 * np.pi * R.uniform(2600, 5200) * x) + bp(nz(.09), 3000, 9000)) * np.exp(-x * 70), g * R.uniform(.4, 1), R.uniform(-.2, .2), .6)
for at, g in ((25.72, .2), (26.05, .14), (26.38, .3), (26.75, .16), (27.0, .3)): porc(at, g); put(at, creak(.22, 330), .12)
put(27.12, sting(1.9), .55, 0, .7); put(27.12, thud(44, 1.2), .8, 0, .5); put(28.15, breath(.4, 400, 2600), .4); put(28.55, thud(150, .15, 1), .35); porc(28.56, .3)
# ---- 4: heart, feet, chains
b = 30.0
while b < 41.9: put(b, thud(50, .32, .05), curve(b, [(30, .5), (42, 1)]), 0, .1); put(b + .15, thud(43, .3, .03), curve(b, [(30, .35), (42, .7)]), 0, .1); b += curve(b, [(30, .62), (42, .36)])
for a, z in ((30.0, 34.7), (35.95, 39.4)):
    for at in np.arange(a, z, .375 / 1.0): put(at, thud(110, .14, .7), .22, 0, .2); put(at, bp(nz(.12), 600, 3500) * env(.12, .01, .1), .09)
for at in np.arange(30.3, 41.8, .72): put(at, breath(.3, 500, 2400), .13)
for at in (33.1, 37.95): put(at - .5, rise(.55), .22); put(at + .02, thud(58, .9, .6), .7, 0, .7); put(at, moan(.9, 70), .14, 0, 1.2)
n = 38.5
while n < 41.95: k = (n - 38.5) / 3.4; put(n, link(), .06 + .16 * k, R.uniform(-.8, .8), .4); n += R.uniform(.03, .16 - .09 * k)
for at in np.arange(38.8, 41.8, .31): put(at, squeak(.36, R.uniform(800, 1300), R.uniform(1300, 1900)), .06, R.uniform(-.7, .7), .5)
# ---- 5: the grave
put(42, lp(nz(12), 70, 4) * curve(tm(12), [(0, .2), (6, .8), (8.6, 1.4), (9.6, .8), (12, 1.2)]), 1.4, 0, .4)
for at, f in ((45.5, 330), (46.6, 311), (47.8, 247), (49.0, 233)): put(at, note(f, 3, .8, .004), .13, 0, 1.4)
put(47.8, breath(2.6, 200, 800), .28, .4, .4); put(49.2, moan(1.4, 88), .14, .3, 1.4); put(50.75, sting(1.3), .4, 0, .6); put(50.75, breath(.4, 300, 2500), .5)
bone(51.75, 8, .28); put(52.0, sting(1.9), .4, 0, .8); put(52.0, thud(40, 1.4), .9, 0, .4); put(53.0, moan(.95, 150), .3, 0, 1.0); put(53.1, rise(.85), .3)
# ---- 6: the others, and their music box
put(54, buzz(.95) * (R.uniform(0, 1, 40).repeat(SR // 40)[:int(.95 * SR)] > .4), .08, .3, .4); put(54.95, thud(70, .8, 1.2), .8, 0, .7); put(55.95, thud(120, .3, 1), .4, .3, .5); put(55.95, buzz(.5), .05, .3, .4)
mel = (659, 784, 988, 880, 784, 659, 740, 587, 659, 784, 988, 1175, 988, 880, 932, 622)
for k in range(30): at = 56.4 + k * .4 * (1 + .012 * k); put(at, box(mel[k % 16] * (1 - .0075 * k) * R.uniform(.994, 1.006), 1.9, .004 + .0007 * k), .15 if at < 66 else .07, .15 * np.sin(k), 1.1)
for at in np.sort(R.uniform(58.2, 60.6, 26)): put(at, crack(), R.uniform(.06, .2), R.uniform(-.9, .9), .8)
put(60.9, moan(1.6, 118), .12, -.2, 1.4); [put(a, thud(75, .3, 1), .35, 0, .6) for a in (64.3, 65.1)]
# ---- 7: the ride
put(66.2, breath(1.3, 80, 520), .5, 0, .6); put(66.4, bp(nz(1.2), 300, 1800) * env(1.2, .6, .1), .16); put(67.7, thud(80, .4, 1), .7)
for at in np.arange(68.65, 69.9, .075): put(at, link(), .2, R.uniform(-.3, .3), .3)
phs = lambda x: np.interp(x, [67.75, 70, 73, 76.55, 78], [0, 4.2, 14, 32, 36.5]); xs = np.linspace(67.75, 77.4, 9000); ph = phs(xs)
for k in range(1, 12): at = xs[np.searchsorted(ph, k * np.pi)] if k * np.pi < ph[-1] else 99; amp = min(1, k / 9); at < 77.5 and (put(at - .25, bp(nz(.55), 250, 1500 + 1200 * amp) * np.sin(np.pi * tm(.55) / .55) ** 2, .1 + .4 * amp, .4 * (-1) ** k, .3), put(at + .12, squeak(.4, 900, 1500), .06 + .05 * amp, 0, .6))
n = 70.0
while n < 77.3: k = (n - 70) / 7; put(n, link(), .07 + .15 * k, R.uniform(-.6, .6), .4); n += R.uniform(.03, .2 - .13 * k)
q = 8.8; v = sum(strings(q, (lambda x, m=m: 146.8 * m * 2 ** (x / q * 1.7)), .8, 6 + m) for m in (1, 1.06, 1.5, 2.12)) / 4; put(67.75, v * curve(tm(q), [(0, 0), (3, .3), (7, .9), (8.75, 1.4), (8.8, 0)]), .24, 0, .7)
b = 69.0
while b < 76.5: put(b, thud(46, .5, .2), curve(b, [(69, .3), (76.5, .95)]), 0, .3); b += curve(b, [(69, .85), (76.5, .27)])
put(75.2, buzz(1.35) * curve(tm(1.35), [(0, 0), (1.3, 1), (1.35, 0)]), .12, .4, .3); put(76.55, thud(40, 1.4, 2), 1.6, .2, .6); put(76.55, bp(nz(.7), 1800, 11000) * np.exp(-tm(.7) * 9), .8, .3, .7)
for at in np.sort(R.uniform(76.65, 77.7, 26)): put(at, link(), .08, R.uniform(-.2, .8), .6)
# ---- 8: morning
for k in range(9): at = 78.7 + k * .55 + R.uniform(0, .3); z = tm(.13); put(at, np.sin(2 * np.pi * np.cumsum(R.uniform(2600, 3600) + 900 * np.sin(2 * np.pi * 14 * z)) / SR) * env(.13, .02, .06), .012, R.uniform(-.8, .8), 1.6)
for at in np.arange(78.1, 81.2, .3): put(at, bp(nz(.13), 500, 3000) * env(.13, .01, .1), .09, -.4, .2)
put(83.45, sting(1.2), .2, 0, 1.0); put(83.5, moan(1.5, 92), .24, 0, 1.4)
for k, f in enumerate((659, 784, 988, 880)): put(83.7 + k * .36, box(f * .94, 1.6, .02), .13, 0, 1.4)
put(85.7, breath(.5, 400, 2600), .4); put(86.0, rise(1.0), .16)
d = 1.1; q = tm(d); scr = sum(strings(d, lambda x, m=m: 680 * m * (1 + .4 * np.minimum(1, x * 9)) * (1 + .03 * np.sin(2 * np.pi * 33 * x)), 1.2) for m in (1, 1.06, 1.5, 2.13)) / 4
put(87.76, (scr + .8 * bp(nz(d), 700, 5200)) * env(d, .004, .2), .9, 0, .3); put(87.76, thud(36, 1.6, 1.6), 1.7, 0, .4)
finish(sys.argv[1] if len(sys.argv) > 1 else 'public/swing.mp3', mute=[(77.75, 78.0), (87.15, 87.74)])
