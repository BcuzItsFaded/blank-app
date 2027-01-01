"""Soundtrack for FLOOR 13; timings come from src/floor/cuts.json."""
import json, os, sys
C = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../src/floor/cuts.json'))); T, n = {}, 0
for k, d in C: T[k] = n / 30; n += round(d * 30)
os.environ['DUR'] = str(n / 30)
from synth import *
def at(k, s): return T[k] + s
t = tm(D)
def ding(p, g=.3, f=1046): [put(p + i * .02, note(f * m, 1.4, 1, .002), g / (i + 1), 0, .8) for i, m in enumerate((1, 2.01))]
def shriek(d):
    x = tm(d); o = 0
    for f, w in ((300, 1), (322, .8), (455, .6)):
        y = f * (1 + .6 * np.minimum(1, x * 7) - .25 * x / d) * (1 + .05 * np.sin(2 * np.pi * 33 * x)); ph = 2 * np.pi * np.cumsum(y) / SR; o = o + w * np.tanh(3 * sum(np.sin(k * ph) / k for k in range(1, 9)))
    return (bp(o, 600, 1400) + .8 * bp(o, 2200, 4000) + .25 * o + .8 * bp(nz(d), 900, 6000)) * env(d, .004, .12)
def boom(p, g=1): x = tm(2.0); put(p, np.sin(2 * np.pi * (30 * x + 14 * (1 - np.exp(-x * 5)))) * np.exp(-x * 2.3) + .4 * lp(nz(2.0), 160) * np.exp(-x * 4), g, 0, .5)
def scare(p, d, g=.6): put(p, shriek(d), g, 0, .3); put(p, sting(d + .2), .36, 0, .4); boom(p, 1.6)
def beat(p, g): put(p, thud(48, .3, .05), g, 0, .1); put(p + .15, thud(42, .28, .03), g * .7, 0, .1)
def grind(p, d, g): x = tm(d); put(p, (bp(nz(d), 90, 700) + .3 * np.sin(2 * np.pi * 58 * x)) * env(d, .06, .15), g, 0, .3)
lv = curve(t, [(0, .35), (2, .6), (at('open13', 1), 1.1), (at('shut', 3), 1.2), (at('mirror', 0), .3), (at('hatch', 4), .9), (at('morning', 0), .35), (D, 0)])
put(0, sum(a * np.sin(2 * np.pi * f * t + 1.4 * np.sin(2 * np.pi * q * t)) for f, a, q in ((36.7, .5, .06), (38.9, .4, .08), (55, .25, .05), (73.4, .2, .09), (110, .05, .1), (117, .05, .12))) * lv, .24, 0, .4)
put(0, bp(nz(D), 120, 480) * lv, .08, 0, .3)
grind(at('hook', .1), 1.2, .5); put(at('hook', .5), creak(.5, 150), .45, 0, .5); scare(at('hook', 1.0), .48)
for k in range(5): put(at('lobby', .2 + k * .42), thud(110, .14, .8), .18, -.5 + k * .1, .4)
put(at('lobby', 2.5), link(), .3); ding(at('lobby', 3.4)); grind(at('lobby', 3.6), .8, .4); grind(at('lobby', 6.4), .6, .4); put(at('lobby', 7.0), thud(70, .4, 1.5), .6, 0, .4)
x = tm(4.4); put(at('ride', 0), (np.sin(2 * np.pi * 47 * x) + .5 * np.sin(2 * np.pi * 94.4 * x) + .3 * lp(nz(4.4), 300)) * env(4.4, .4, .05), .2)
for k in range(1, 4): ding(at('ride', k), .14, 880 - k * 40)
ding(at('ride', 4), .4, 523); boom(at('ride', 4.4), 1.0); put(at('ride', 4.4), creak(1.2, 90), .5, 0, .6); put(at('ride', 4.5), buzz(.6), .14); put(at('ride', 5.1), breath(.6, 400, 2400), .3)
grind(at('open13', .3), 1.3, .45); put(at('open13', 2.0), crack(), .4, 0, .8); put(at('open13', 2.6), buzz(.25), .15)
for k, f in enumerate((523, 494, 440, 392, 370)): put(at('open13', 3.0 + k * .42), box(f, 1.8, .012), .13, .2, 1.3)
bone(at('open13', 5.2), 7, .6); put(at('open13', 5.25), sting(1.3), .34, 0, .9); boom(at('open13', 5.25), .8)
for k in range(8): beat(at('face1', .1 + k * .38), .55)
put(at('face1', .9), breath(.7, 500, 2600), .35)
for k in range(5):
    p = at('closer', k * 1.15); put(p, buzz(.12), .14); bone(p + .06, 3 + k, .4 + k * .1); boom(p, .4 + k * .18); put(p + .05, sting(.6), .08 + k * .06, 0, .7); put(p + .85, thud(210, .08, 2), .45)
    if k: [beat(p + j * .3, .45) for j in range(3)]
for k in range(7): put(at('mash', .1 + k * .242), link(), .4, .3, .1); put(at('mash', .1 + k * .242), thud(160, .08, 2), .5)
put(at('mash', .2), breath(.5, 500, 2600), .35); put(at('mash', 1.0), breath(.5, 500, 2600), .35)
grind(at('shut', 0), 1.5, .55); put(at('shut', .6), rise(.9), .25); scare(at('shut', 1.5), 1.1); grind(at('shut', 1.75), .9, .4); put(at('shut', 2.9), thud(60, .9, 1.4), 1.3, 0, .6); boom(at('shut', 2.9), 1.2)
x = tm(7.0); put(at('mirror', .2), np.sin(2 * np.pi * 47 * x) * env(7.0, .5, .3), .08)
for k, f in enumerate((440, 392, 349, 330)): put(at('mirror', .8 + k * .7), box(f * (1 - .012 * k), 1.8, .012), .16, -.2, 1.2)
put(at('mirror', 3.6), creak(1.0, 110), .4, .3, .6); put(at('mirror', 4.2), sting(1.6), .22, 0, 1); bone(at('mirror', 5.0), 5, .4); put(at('mirror', 5.0), moan(1.8, 76), .35, .3, 1)
put(at('hatch', .5), creak(.8, 190), .5, .4, .6); bone(at('hatch', 1.2), 9, .5, .3); put(at('hatch', 1.6), moan(1.6, 92), .25, .4, .9)
for k in range(6): beat(at('hatch', 1.8 + k * (.5 - k * .04)), .6)
put(at('hatch', 3.0), breath(.9, 90, 480), .6, -.4, .4); put(at('hatch', 3.6), rise(.65), .35); scare(at('hatch', 4.32), .85, .7)
for k in range(9): z = tm(.13); put(at('morning', .2 + k * .27), np.sin(2 * np.pi * np.cumsum(2900 + 300 * (k % 3) + 900 * np.sin(2 * np.pi * 14 * z)) / SR) * env(.13, .02, .06), .02, (k % 3 - 1) * .6, 1.4)
ding(at('morning', .45)); grind(at('morning', .5), .9, .3)
for k in range(7): put(at('morning', 3.3 + k * .35), thud(240 - k * 5, .12, 1.4), .55 + k * .05, .1, .5)
put(at('morning', 3.4), lp(shriek(1.8), 500), .25, 0, .8); grind(at('morning', 5.4), .6, .4); ding(at('morning', 5.9), .35, 523); boom(at('morning', 5.9), .9); put(at('morning', 6.4), rise(1.0), .3)
finish(sys.argv[1] if len(sys.argv) > 1 else 'public/floor.mp3', mute=[(at('shut', 1.2), at('shut', 1.48)), (at('hatch', 4.05), at('hatch', 4.3))])
