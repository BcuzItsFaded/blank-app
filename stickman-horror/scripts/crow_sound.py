"""Soundtrack for THE SCARECROW COUNTS. Cue times match src/crow/scenes.ts."""
from synth import *
t = tm(D)
def rustle(d, g, at, pan=0, lo=1400, hi=7500): k = np.interp(np.arange(int(d * SR)), np.arange(0, int(d * SR) + 900, 900), R.uniform(.1, 1, len(np.arange(0, int(d * SR) + 900, 900)))) ** 2; put(at, bp(nz(d), lo, hi) * k * env(d, min(.1, d * .3), d * .4), g, pan, .3)
def thread(d): x = tm(d); return bp(nz(d), 2200, 6500) * (.4 + .6 * np.sign(np.sin(2 * np.pi * (60 + 50 * x / d) * x))) * env(d, .04, .08)
def steps(a, b, dt, g, f=95): 
    for k, at in enumerate(np.arange(a, b, dt)): put(at, thud(f, .13, .7), g, .12 * (-1) ** k, .2); put(at, bp(nz(.12), 700, 4200) * env(.12, .01, .1), g * .5)
def pant(a, b, dt, g): [put(at, breath(dt * .45, 500, 2400), g) for at in np.arange(a, b, dt)]
def scare(at, d=1.0, f=640): s = sum(strings(d, lambda x, m=m: f * m * (1 + .4 * np.minimum(1, x * 9)) * (1 + .03 * np.sin(2 * np.pi * 31 * x)), 1.2) for m in (1, 1.06, 1.5, 2.13)) / 4; put(at, (s + .9 * bp(nz(d), 700, 5200)) * env(d, .004, .2), .9, 0, .3); put(at, thud(36, 1.6, 1.6), 1.7, 0, .4)
# ---- wind through dead corn, and the low bed
w = bp(nz(D), 140, 520) * (.5 + .5 * np.sin(2 * np.pi * .08 * t)) + .5 * bp(nz(D), 1500, 6000) * (.4 + .6 * np.sin(2 * np.pi * .11 * t + 2)) ** 2; put(0, w * curve(t, [(0, .3), (4, .8), (14.8, 1), (15.7, .15), (18, .1), (20, .6), (31.9, .9), (32.1, .22), (43.9, .2), (44.1, 1), (56, .8), (60, .4), (68, .12), (80, .08), (80.4, .6), (90, 0)]), .17, 0, .3)
lv = curve(t, [(0, .1), (9, .25), (9.2, .6), (14, .6), (15.7, 1.0), (20, .7), (25, 1.0), (32, .8), (41, 1.2), (43.7, .4), (44, .8), (54, 1.1), (56, .5), (64, .8), (64.6, 1.3), (68, 1), (77, 1.35), (79, .2), (80, .06), (85, .4), (87.6, .5), (88.9, 0), (90, 0)])
put(0, sum(a * np.sin(2 * np.pi * f * t + 1.5 * np.sin(2 * np.pi * q * t)) for f, a, q in ((34.6, .55, .05), (36.7, .4, .07), (51.9, .3, .04), (69.3, .2, .09), (73.4, .18, .06))) * lv, .2, 0, .4)
# ---- crickets: they stop when it does
for v, (f, p, ph) in enumerate(((4150, -.6, 0), (4420, .5, .31), (3900, .1, .57))):
    n = ph + .1
    while n < 15.72:
        for j in range(3): x = tm(.032); put(n + j * .046, np.sin(2 * np.pi * f * x) * np.sin(np.pi * x / .032), .028 * min(1, .4 + n / 4), p, .5)
        n += R.uniform(.5, .72)
# ---- 1: the engine gives up
d = 4.2; x = tm(d); ok = np.interp(x, [0, 1, 1.15, 1.4, 1.55, 1.9, 2.05, 2.5, 2.7, 3.2, 3.5, 4.2], [1, 1, .3, 1, .2, .9, .15, .7, .1, .45, 0, 0]); rv = 38 * (.35 + .65 * np.interp(x, [0, 3], [1, .35])); ph = 2 * np.pi * np.cumsum(rv * (.6 + .4 * ok)) / SR
put(0, np.tanh(2.5 * (np.sin(ph) + .6 * np.sin(2 * ph + 1) + .4 * np.sin(3.02 * ph)) + .8 * lp(nz(d), 500)) * ok * env(d, .6, .1), .28, -.1, .2)
for at in (1.12, 1.5, 2.0, 2.62, 3.1): put(at, thud(70, .25, 1.6), .5, .2, .4)
put(2.0, bp(nz(6), 2500, 9000) * curve(tm(6), [(0, 0), (1.5, 1), (6, 0)]), .05, .4, .2); put(4.45, thud(120, .2, 1.5), .4, -.1, .3); put(4.4, creak(.5, 300), .14); steps(4.7, 6.6, .42, .1)
for at in (7.35, 7.55, 7.75): put(at, link(), .16, .1, .2)
for k in range(4): put(9.08 + k * .04, creak(.35, R.uniform(200, 330)), .26, R.uniform(-.8, .8), .8)
put(9.1, sting(1.4), .14, 0, .9)
# ---- 2: one, two, three, four, five
for k, at in enumerate((10.45, 11.45, 12.4, 13.35, 14.35)): put(at, note([330, 311, 294, 277, 220][k], 2.6, .9, .003), .17, -.5 + k * .25, 1.2); put(at - .25, bp(nz(.3), 400, 1800) * env(.3, .12, .15), .05)
put(14.9, creak(.7, 190), .14, .4, .8); put(15.75, thud(60, .5, .1), .3); put(16.62, thud(50, 1.2, .4), .8, .2, .8); put(16.65, sting(1.5), .16, .2, 1.0); put(17.1, creak(.8, 150, .8), .1, .5, 1.2); pant(18.4, 20, .5, .14)
b = 16.8
while b < 20: put(b, thud(48, .3, .05), .45, 0, .1); put(b + .16, thud(42, .28, .03), .32, 0, .1); b += .78
# ---- 3: something in the corn
for a in np.arange(20.4, 25.1, .23): p = np.interp(a, [20.4, 25], [.9, .1]); rustle(.34, .2 + .16 * (a - 20.4) / 4.7, a, p); R.uniform() > .6 and put(a, crack(), .2, p, .5)
bone(25.12, 1, .75, .1); put(25.12, crack(), .9, .1, .9); put(25.3, moan(1.4, 74), .16, .1, 1.2)
for k, at in enumerate((26.98, 27.73, 28.43)): put(at - .1, buzz(.2), .07, 0, .3); rustle(.35, .35, at + .02); put(at + .1, sting(.9), .12 + .09 * k, 0, .7); put(at + .1, thud(55, .8, .5), .5 + .15 * k, 0, .6)
bone(27.85, 5, .3); steps(29.35, 31, .19, .22); pant(29.4, 31.9, .36, .15); rustle(2.2, .3, 29.4, .5); put(31.4, creak(.35, 280), .16)
# ---- 4: in the car
put(32.05, thud(75, .4, 2), .8, 0, .1); put(32.72, thud(210, .08, 2), .6, .3, .1); put(32.74, link(), .25, .3, .1); [put(at, breath(.62, 250, 1500), .24, 0, .15) for at in np.arange(33.2, 42.2, 1.21)]
put(37.0, bp(nz(.5), 500, 2600) * env(.5, .1, .3), .16, -.1, .2); put(37.02, squeak(.5, 420, 520), .05, -.1, .3); put(37.05, moan(1.0, 88), .12, -.2, .8)
for k in range(5): put(38.25 + k * .19, squeak(.2, 600 + 60 * (k % 2), 760), .055, .1, .2)
put(40.4, creak(1.4, 120), .24, -.3, .5); rustle(1.5, .18, 40.4, -.3); [put(at, crack(), .22, -.1, .4) for at in (41.2, 41.36, 41.5, 41.7, 41.88)]; put(41.4, breath(1.1, 90, 480), .5, -.2, .4); put(41.9, rise(.8), .22); scare(42.73, .85, 560)
# ---- 5: run
for a, z in ((44.0, 46.4), (47.7, 49.5), (51.1, 52.6), (54.85, 56.0)): steps(a, z, .19, .24); rustle(z - a, .34, a)
pant(44.1, 55.9, .4, .14); b = 44.0
while b < 55.8: put(b, thud(50, .32, .05), curve(b, [(44, .45), (55, 1)]), 0, .1); put(b + .14, thud(43, .3, .03), curve(b, [(44, .3), (55, .7)]), 0, .1); b += curve(b, [(44, .6), (55, .36)])
for k, at in enumerate((46.45, 49.55, 52.65)): put(at, thud(52, 1.1, .5), .8, 0, .7); put(at, sting(1.3), .1 + .06 * k, 0, .9); put(at + .1, creak(.9, 160), .15, 0, .8)
put(54.4, note(392, 3, .8), .12, .5, 1.4); put(54.9, note(494, 3, .8), .1, .5, 1.4)
# ---- 6: the farmhouse
steps(56, 57.5, .2, .18); [put(57.98 + k * .419, thud(130, .22, 2.2), .8, 0, .5) for k in range(3)]; put(59.2, creak(1.1, 210, 1.6), .34, 0, .8); [put(at, squeak(.42, 520 + 40 * np.sin(at), 610), .025, .1, .7) for at in np.arange(60.4, 68, 1.5)]
mel = (523, 494, 440, 392, 440, 494, 523, 392, 415, 392)
for k in range(10): put(60.6 + k * .4, box(mel[k] * (1 - .004 * k), 1.8, .008), .1, .3, 1.2)
for k in range(5): put(64.55 + k * .025, creak(.4, R.uniform(180, 340)), .36, R.uniform(-.2, .8), .7)
put(64.6, thud(44, 1.3, .8), 1.0, 0, .5); put(64.6, sting(1.7), .36, .2, .8); put(64.5, buzz(.35), .08, .2, .3); rustle(1.6, .16, 65.6, .3); [put(at, thread(.12), .3, .4, .4) for at in (66.8, 67.0, 67.15, 67.35)]; put(66.6, moan(1.35, 82), .28, .4, 1.0)
# ---- 7: stitches
pant(68.1, 73.6, .44, .15); steps(68.1, 69.5, .4, .12); 
for at in np.arange(69.8, 73.3, .21): rustle(.2, .14 + .04 * (at - 69.8), at, -.1, 2500, 9000); R.uniform() > .5 and put(at, crack(), .12, -.1, .3)
put(71.1, sting(1.2), .14, 0, .8)
for k in range(9): at = 73.9 + k * .222; put(at, thread(.17), .42, -.35 + k * .08, .25); put(at + .16, thud(190, .05, 1), .2)
q = 3.4; put(73.7, sum(strings(q, (lambda x, m=m: 155 * m * 2 ** (x / q * .7)), .6, 6 + m) for m in (1, 1.06, 1.42)) / 3 * curve(tm(q), [(0, 0), (3, 1), (3.4, 0)]), .13, 0, .7)
put(76.0, breath(.8, 200, 900), .2); rustle(1.1, .2, 75.9, 0, 3000, 9500); bone(77.15, 9, .4); put(77.2, creak(.6, 110), .3, 0, .9); scare(77.86, 1.1, 600); put(77.86, thud(30, 1.8, 3), 1.6, 0, .6)
# ---- 8: morning, birds, another car
for k in range(13): at = 80.3 + k * .4 + R.uniform(0, .3); z = tm(.13); put(at, np.sin(2 * np.pi * np.cumsum(R.uniform(2600, 3700) + 900 * np.sin(2 * np.pi * 14 * z)) / SR) * env(.13, .02, .06), .016, R.uniform(-.8, .8), 1.4)
d = 3.0; x = tm(d); ph = 2 * np.pi * np.cumsum(np.interp(x, [0, 2, 3], [46, 24, 22])) / SR; put(80, np.tanh(2 * (np.sin(ph) + .5 * np.sin(2 * ph))) * curve(x, [(0, .1), (1.6, 1), (2.6, .5), (2.7, 0), (3, 0)]), .13, -.1, .2)
put(82.9, thud(48, 1.2, .3), .6, 0, .6); put(82.95, moan(2.2, 150), .3, 0, .5); [put(at, breath(.3, 300, 1500), .24, 0, .2) for at in (83.5, 84.1, 84.6, 85.0)]; put(83.7, creak(.4, 260), .12); put(84.6, note(277, 2.5, .8, .004), .12, 0, 1.3)
put(86.42, thud(60, .5, .3), .5); put(86.45, sting(1.0), .17, .2, .8); put(86.8, breath(.4, 400, 2600), .4)
scare(87.76, 1.05, 700); [put(87.77 + k * .02, link(), .4, R.uniform(-.6, .6), .5) for k in range(9)]
finish(sys.argv[1] if len(sys.argv) > 1 else 'public/crow.mp3', mute=[(43.58, 44.0), (78.98, 79.98), (87.3, 87.74)])
