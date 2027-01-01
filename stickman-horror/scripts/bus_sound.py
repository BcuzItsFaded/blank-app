"""Soundtrack for THE LAST BUS; timings come from src/bus/cuts.json."""
import json, os, sys
C = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../src/bus/cuts.json'))); T, n = {}, 0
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
def rain(a, b, g): d = b - a; put(a, (bp(nz(d), 1500, 9000) * .6 + bp(nz(d), 200, 900) * .4) * env(d, .3, .3), g, 0, .2)
def engine(a, b, g, f=44): d = b - a; x = tm(d); put(a, (np.sin(2 * np.pi * f * x + np.sin(2 * np.pi * 9 * x)) + .5 * np.sin(4 * np.pi * f * x) + .4 * lp(nz(d), 220)) * env(d, .4, .3), g, 0, .2)
def hiss(p, d=.6, g=.25): put(p, bp(nz(d), 2500, 9000) * env(d, .02, d * .8), g)
lv = curve(t, [(0, .35), (10, .5), (at('turning', 0), .9), (at('turning', 5), 1.2), (at('window1', 0), .5), (at('driver', 4), 1.1), (at('morning', 0), .25), (D, 0)])
put(0, sum(a * np.sin(2 * np.pi * f * t + 1.4 * np.sin(2 * np.pi * q * t)) for f, a, q in ((36.7, .45, .06), (38.9, .35, .08), (55, .2, .05), (110, .05, .1), (117, .05, .12))) * lv, .24, 0, .4)
put(at('hook', .6), thud(80, .6, 2), 1.1, 0, .5); scare(at('hook', .62), .8, .45)
rain(at('waiting', 0), at('aboard', 0), .09); engine(at('waiting', 3.4), at('arrive', 2.6), .14); put(at('arrive', 2.2), creak(.7, 380, 1.2), .25, 0, .5); hiss(at('arrive', 2.9), .8)
for k in range(5): put(at('arrive', 4.0 + k * .34), thud(120, .12, .9), .3, .1, .3)
engine(at('aboard', 0), at('driver', 4.5), .12); hiss(at('aboard', .1), .5, .18); put(at('aboard', 4.6), buzz(.3), .14)
for i, n in enumerate([7, 4, 6, 1, 3, 5, 0, 2]): p = at('turning', .5 + n * .43); bone(p, 2, .45, (-.5, .5)[i % 2]); put(p, crack(), .25, (-.5, .5)[i % 2], .5)
put(at('turning', 4.0), sting(1.9), .26, 0, .9); put(at('turning', 4.6), moan(1.4, 120), .3, 0, 1); boom(at('turning', 4.6), .8)
for k in range(8): beat(at('face1', .1 + k * .38), .55)
put(at('face1', .8), breath(.7, 500, 2600), .35)
rain(at('window1', 0), at('cord', 0), .05)
for k, f in enumerate((523, 494, 440, 392, 370, 330)): put(at('window1', 1.6 + k * .55), box(f, 1.8, .012), .15, -.2, 1.3)
for k in range(8): ding(at('cord', .1 + k * .24), .22, 880); put(at('cord', .1 + k * .24), link(), .3, .2, .1)
put(at('driver', .4), creak(1.6, 110), .4, .5, .6)
for k in range(9): bone(at('driver', 1.0 + k * .4), 2, .35 + k * .04, .6 - k * .13)
put(at('driver', 2.6), moan(1.8, 80), .3, .3, 1); put(at('driver', 3.8), rise(.75), .35); scare(at('driver', 4.62), .95, .7)
rain(at('morning', 0), D, .05); hiss(at('morning', 2.9), .6); engine(at('morning', 3.4), D, .13); put(at('morning', 5.2), box(330, 1.6, .012), .2, 0, 1.2)
finish(sys.argv[1] if len(sys.argv) > 1 else 'public/bus.mp3', mute=[(at('driver', 4.35), at('driver', 4.6))])
