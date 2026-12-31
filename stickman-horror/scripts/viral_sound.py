"""Soundtrack for the viral cut. Cues are written in scene time and land wherever src/crow/viral.json puts them."""
import json, os
E = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../src/crow/viral.json'))); T, n0 = {}, 0
for n, _, a, b, v in E: T[n] = (n0 / 30, a, v); n0 += round((b - a) / v * 30)
os.environ['DUR'] = str(n0 / 30)
from synth import *
def at(n, s): q, a, v = T[n]; return q + (s - a) / v
t = tm(D)
def rustle(p, d, g, pan=0, lo=1400, hi=7500): q = np.arange(0, int(d * SR) + 900, 900); k = np.interp(np.arange(int(d * SR)), q, R.uniform(.1, 1, len(q))) ** 2; put(p, bp(nz(d), lo, hi) * k * env(d, min(.1, d * .3), d * .4), g, pan, .3)
def steps(a, b, dt, g): [(put(p, thud(95, .13, .7), g, .12 * (-1) ** k, .2), put(p, bp(nz(.12), 700, 4200) * env(.12, .01, .1), g * .5)) for k, p in enumerate(np.arange(a, b, dt))]
def pant(a, b, dt, g): [put(p, breath(dt * .45, 500, 2400), g) for p in np.arange(a, b, dt)]
def beat(p, g): put(p, thud(48, .3, .05), g, 0, .1); put(p + .15, thud(42, .28, .03), g * .7, 0, .1)
def boom(p, g=1): x = tm(2.2); put(p, np.sin(2 * np.pi * (30 * x + 14 * (1 - np.exp(-x * 5)))) * np.exp(-x * 2.2) + .4 * lp(nz(2.2), 160) * np.exp(-x * 4), g, 0, .5)
def shriek(d):  # a throat that is not built for it: rough, rising, two voices a bad interval apart
    x = tm(d); o = 0
    for f, w in ((410, 1), (437, .8), (618, .6)):
        y = f * (1 + .55 * np.minimum(1, x * 7) - .25 * x / d) * (1 + .05 * np.sin(2 * np.pi * 37 * x) + .03 * lp(R.standard_normal(len(x)), 60) * 12); ph = 2 * np.pi * np.cumsum(y) / SR; o = o + w * np.tanh(3 * sum(np.sin(k * ph) / k for k in range(1, 9)))
    return (bp(o, 700, 1500) + .8 * bp(o, 2300, 4200) + .25 * o + .8 * bp(nz(d), 900, 6000)) * (.7 + .3 * np.sign(np.sin(2 * np.pi * 53 * x))) * env(d, .004, .12)
def scare(p, d, g=.62): put(p, shriek(d), g, 0, .3); put(p, sting(d + .2), .4, 0, .4); boom(p, 1.7); put(p, thud(70, .4, 3), 1.2)
def whisper(p, g, pan): [put(p + k * .13, bp(nz(.11), lo, lo * 2.1) * env(.11, .02, .06), g, pan, .6) for k, lo in enumerate((1900, 3100, 2300, 4200))]
# --- bed: a low chord that never resolves, and wind
S = [0] + [at(*q) for q in (('near', 1.02), ('seat', 10.72), ('beams', 9.85), ('window', 7.75))]
lv = np.full(len(t), .75)
for s in S[1:]: lv *= 1 - .95 * ((t > s - .55) & (t < s))
lv *= curve(t, [(0, .3), (1.6, .3), (2.2, .7), (at('count', 6), .8), (at('count', 6.2), 1.2), (at('beams', 11), 1.3), (at('six', .4), .25), (at('window', 5.9), .7), (at('eyes', 0), .5), (at('eyes', 3), 1.2), (D, 0)])
put(0, sum(a * np.sin(2 * np.pi * f * t + 1.5 * np.sin(2 * np.pi * q * t)) for f, a, q in ((34.6, .55, .05), (36.7, .45, .07), (51.9, .3, .04), (69.3, .22, .09), (73.4, .2, .06), (110, .06, .11), (116.5, .06, .13))) * lv, .24, 0, .4)
put(0, (bp(nz(D), 140, 520) + .4 * bp(nz(D), 1500, 6000) * (.4 + .6 * np.sin(2 * np.pi * .11 * t)) ** 2) * lv, .1, 0, .3)
# --- hook: it is already looking
put(0, thud(210, .08, 2), .5); put(.02, breath(.4, 200, 900), .5); bone(.42, 6, .7); put(.42, creak(.3, 180), .5, 0, .5); put(.45, sting(.5), .22); put(.86, buzz(.12), .16); scare(1.0, .62)
put(1.73, np.sign(np.sin(2 * np.pi * np.cumsum(np.linspace(2600, 300, int(.34 * SR))) / SR)) * .3 * env(.34, .01, .03) + bp(nz(.34), 900, 8000) * .8, .22)
# --- breakdown, torch
a, z = at('breakdown', 1.2), at('breakdown', 4.2); d = z - a; x = tm(d); ok = np.interp(x / d, [0, .15, .2, .35, .4, .55, .62, .8, 1], [1, .3, 1, .15, .8, .1, .5, .05, 0]); ph = 2 * np.pi * np.cumsum(36 * (.4 + .6 * ok)) / SR; put(a, np.tanh(2.5 * (np.sin(ph) + .6 * np.sin(2 * ph + 1) + .4 * np.sin(3.02 * ph))) * ok * env(d, .05, .1), .26)
for p in (a + .3, a + .8, a + 1.4): put(p, thud(70, .25, 1.6), .5, .2, .4)
for s in (7.35, 7.55, 7.75): put(at('torch', s), link(), .2, .1, .2)
for k in range(5): put(at('torch', 9.05) + k * .035, creak(.35, R.uniform(200, 330)), .32, R.uniform(-.8, .8), .8)
bone(at('torch', 9.05), 5, .4); put(at('torch', 9.05), sting(1.2), .24, 0, .9); boom(at('torch', 9.05), .7)
# --- one, two, three, four, five
for k, s in enumerate((.45, 1.45, 2.4, 3.35, 4.35)): put(at('count', s), note([330, 311, 294, 277, 220][k], 2.6, .9, .004), .26, -.5 + k * .25, 1.2)
put(at('count', 6.62), thud(50, 1.2, .4), .9, .2, .8); boom(at('count', 6.62), 1.1); put(at('count', 6.62), sting(1.6), .3, .2, 1); put(at('count', 5.6), rise(.7), .16)
for k in range(9): beat(at('count', 6.7) + k * .56, .5)
whisper(at('face', 9.1), .22, -.8); put(at('face', 8.7), breath(.9, 90, 480), .5, -.7, .4); put(at('face', 9.3), creak(.35, 170), .3, -.6, .5)
# --- the corn; the hat; standing right there
q0, q1 = at('corn', 1), at('corn', 5.1)
for p in np.arange(q0, q1, .17): rustle(p, .3, .2 + .28 * (p - q0) / (q1 - q0), np.interp(p, [q0, q1], [.9, 0])); R.uniform() > .5 and put(p, crack(), .25, 0, .5)
bone(q1, 2, .9); put(q1 + .1, moan(.9, 74), .3, .1, 1); [beat(p, .55) for p in np.arange(q0 + .2, at('near', 0), .47)]
for k, s in enumerate((6.98, 7.73)): p = at('hat', s); put(p - .06, buzz(.2), .13); boom(p + .08, .6 + .3 * k); put(p + .08, sting(.7), .2 + .1 * k)
n = at('near', 0); put(n + .14, thud(210, .08, 2), .6); put(n + .3, breath(.55, 80, 420), .75, 0, .2); put(n + .42, creak(.5, 120), .5, 0, .3); scare(n + 1.02, .46, .68)
# --- car
p = at('lock', .3); put(p, thud(75, .4, 2), .9); put(at('lock', .7), thud(210, .08, 2), .7); put(at('lock', .7), link(), .3); pant(p + .2, at('seat', 10.1), .62, .2)
p = at('print', 5.0); boom(p, .7); put(p, thud(110, .3, 2), .9, -.2, .3); put(p, squeak(.4, 420, 520), .08, -.2, .3); put(p + .1, moan(.9, 88), .22, -.2, .8)
for k in range(5): put(at('print', 6.25 + k * .19), squeak(.17, 600 + 60 * (k % 2), 760), .06, .1, .2)
p = at('seat', 8.4); put(p, creak(1.2, 120), .42, -.3, .5); rustle(p, 1.3, .3, -.3); bone(at('seat', 9.2), 7, .4, -.2); put(at('seat', 9.6), breath(.6, 90, 480), .7, -.2, .3); scare(at('seat', 10.73), .8)
# --- run
for nme, s0, s1, e in (('run1', 1.5, 2.4, 3.6), ('run2', 4.6, 5.5, 6.95), ('run3', 8.0, 8.6, 10.15)):
    a, m, z = at(nme, s0), at(nme, s1), at(nme, e); steps(a, m, .16, .28); rustle(a, m - a, .4); k = int(nme[-1]); boom(m + .05, .6 + .2 * k); put(m + .05, sting(1.3), .13 + .08 * k, 0, .9); put(m + .3, creak(.8, 130), .24, .7 * (-1) ** (k + 1), .7); pant(a, z, .34, .17)
b = at('run1', 1.5)
while b < at('door', 1.6): beat(b, .6); b += np.interp(b, [at('run1', 1.5), at('door', 1.6)], [.5, .33])
# --- the farmhouse
[put(at('door', 1.98 + k * .419), thud(130, .22, 2.4), 1.0, 0, .5) for k in range(3)]; put(at('door', 3.2), creak(.7, 210, 1.6), .45, 0, .8)
for k, f in enumerate((523, 494, 440, 392, 440)): put(at('family', 6.6) + k * .33, box(f * (1 - .01 * k), 1.6, .01), .16, .3, 1.2)
p = at('family', 8.55)
for k in range(6): put(p + k * .02, creak(.4, R.uniform(180, 340)), .42, R.uniform(-.6, .8), .7)
bone(p, 8, .5); boom(p, 1.3); put(p, sting(1.4), .5, .2, .8); p = at('father', 10.0); put(p, moan(1.7, 82), .5, .3, 1); [put(p + .8 + k * .16, crack(), .5, .3, .4) for k in range(5)]; put(p + .6, rise(1.1), .22)
# --- stitches
for p in np.arange(at('sleeve', 3.1), at('sleeve', 5.2), .15): rustle(p, .18, .24, -.1, 2500, 9000); R.uniform() > .4 and put(p, crack(), .2, -.1, .3)
def thread(d): x = tm(d); return bp(nz(d), 2200, 6500) * (.4 + .6 * np.sign(np.sin(2 * np.pi * (60 + 50 * x / d) * x))) * env(d, .03, .06)
for k in range(9): p = at('thread', 5.9 + k * .222); put(p, thread(.13), .6, -.35 + k * .08, .25); put(p + .12, thud(190, .05, 1), .3)
a = at('thread', 5.7); q = at('beams', 9.2) - a; put(a, sum(strings(q, (lambda x, m=m: 155 * m * 2 ** (x / q * .9)), .6, 6 + m) for m in (1, 1.06, 1.42)) / 3 * curve(tm(q), [(0, 0), (q - .1, 1), (q, 0)]), .22, 0, .7)
whisper(at('thread', 7.6), .16, .8); bone(at('beams', 9.15), 5, .6); scare(at('beams', 9.86), 1.05)
# --- morning
for k in range(8): p = at('six', .5) + k * .3 + R.uniform(0, .2); z = tm(.13); put(p, np.sin(2 * np.pi * np.cumsum(R.uniform(2600, 3700) + 900 * np.sin(2 * np.pi * 14 * z)) / SR) * env(.13, .02, .06), .022, R.uniform(-.8, .8), 1.4)
p = at('alive', 3.0); boom(p, .9); put(p, moan(1.9, 150), .42, 0, .5); [put(p + .4 + k * .45, breath(.3, 300, 1500), .3) for k in range(3)]
p = at('window', 6.42); put(p, thud(60, .5, .3), .7); put(p, sting(.8), .26, .2, .8); put(p + .35, breath(.4, 400, 2600), .5); scare(at('window', 7.76), .95, .7); [put(at('window', 7.77) + k * .02, link(), .5, R.uniform(-.6, .6), .5) for k in range(9)]
# --- one, two, three, four, five ... and you
for k in range(5): p = at('eyes', .4 + k * .36); put(p, note([330, 311, 294, 277, 220][k], 1.8, .9, .006), .3, [-.6, .6, 0, -.7, .7][k], 1.0); put(p, crack(), .12, 0, .6)
put(at('eyes', 2.3), breath(.32, 120, 900), .8, 0, .1); p = at('eyes', 2.62); boom(p, 1.2); put(p, note(207, .7, 1.2, .01), .4); put(p, rise(.56), .5)
finish(sys.argv[1] if len(sys.argv) > 1 else 'public/viral.mp3', mute=[(s - .3, s - .015) for s in S[1:]] + [(at('eyes', 3.2), D)])
