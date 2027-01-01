"""Soundtrack for THE LAST MEAL; timings come from src/meal/cuts.json."""
import json, os, sys
C = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../src/meal/cuts.json'))); T, n = {}, 0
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
def thunder(p, g=.7): d = 2.6; put(p, lp(nz(d), 160) * env(d, .02, 2.2) * 5, g * .35, 0, .8); put(p, thud(45, 1.4, 1.5), g, 0, .6)
def bell(p, g=.25): ding(p, g, 1660); ding(p + .14, g * .8, 2090); ding(p + .3, g * .5, 1660)
def buzzing(p, d, g=.2): x = tm(d); put(p, np.sign(np.sin(2 * np.pi * (118 + 14 * np.sin(2 * np.pi * 9 * x)) * x)) * .4 * env(d, .02, .08) + bp(nz(d), 3000, 8000) * .5 * env(d, .02, .08), g, 0, .3)
def clink(p, g=.2, pan=0, f=2100): ding(p, g * .6, f); put(p, bp(nz(.05), 3000, 9000) * env(.05, .002, .04), g, pan, .3)
def glass(p, g=.5):
    put(p, bp(nz(.5), 2500, 11000) * env(.5, .002, .45), g, 0, .5)
    for i in range(9): ding(p + .02 + i * .045, g * .16, 2400 + (i * 977) % 2600)
def slam(p, g=1.0): put(p, thud(70, .9, 2.2), g, 0, .6); clink(p, g * .6, 0, 620); ding(p + .01, g * .35, 390)
def music(a, b, g, warp=0.0):
    """a tired jukebox waltz; warp detunes it"""
    mel = (392, 494, 587, 523, 440, 523, 494, 392, 330, 370, 440, 392); i = 0; p = a
    while p < b:
        w = 1 + warp * .06 * np.sin(p * 2.3); put(p, box(mel[i % 12] * w, 1.1, .006 + warp * .03), g, .15, .8)
        if i % 3 == 0: put(p, box(mel[i % 12] / 4 * w, 1.3, .004), g * .9, -.2, .6)
        p += .42 * (1 + warp * .5 * abs(np.sin(i * 1.7))); i += 1
N = lambda n, s=0.0: at(n, s)
lv = curve(t, [(0, .3), (N('stare'), .55), (N('serve', 5.5), .9), (N('photos', 4), 1.2), (N('dead'), 1.0), (N('door', 4), 1.3), (N('reveal', 4), 1.4), (N('traveller'), .3), (N('turnOn', 2), 1.4), (D, 0)])
put(0, sum(a * np.sin(2 * np.pi * f * x + 1.4 * np.sin(2 * np.pi * q * x)) for x in (t,) for f, a, q in ((36.7, .45, .06), (38.9, .35, .08), (55, .2, .05), (110, .05, .1), (117, .05, .12))) * lv, .22, 0, .4)
rain(0, N('enter'), .16); thunder(N('road', 1.4), .8); thunder(N('arrive', .6), .6)
x = tm(3.6); put(0, (np.sin(2 * np.pi * 48 * x + np.sin(2 * np.pi * 11 * x)) + .4 * lp(nz(3.6), 220)) * env(3.6, .3, .8), .2, -.3, .2)
for k in range(5): put(N('arrive', .35 + k * .36), thud(110, .12, .9), .25, -.2, .3)
bell(N('arrive', 2.2)); rain(N('enter'), N('door'), .03)
music(N('enter', .4), N('forkDrop'), .14)
for k in range(9): clink(N('diners', .35 + k * .44), .12, (-.5, .5, .2)[k % 3], 1900 + (k % 3) * 260)
clink(N('forkDrop', .35), .8, 0, 1500); clink(N('forkDrop', .55), .45, .1, 1700); clink(N('forkDrop', .72), .25, 0, 1600)
for i in range(6): p = N('stare', .9 + i * .42); put(p, creak(.45, 150 + i * 14, 1.1), .16, (-.5, .5)[i % 2], .5)
put(N('stare', 2.6), rise(1.8), .16)
music(N('serve'), N('serve', 5.8), .1); put(N('serve', 1.35), thud(160, .2, 1), .3); put(N('serve', 2.4), creak(.9, 900, .8), .08); clink(N('serve', 2.5), .25)
for k in range(6): put(N('serve', 4.3 + k * .45), bp(nz(.24), 500, 2400) * env(.24, .08, .14), .14)
buzzing(N('serve', 6.0), .75, .34); buzzing(N('serve', 7.05), .12, .3); sting_ = sting(.9); put(N('serve', 6.0), sting_, .18, 0, .6)
for k in range(5): beat(N('react', .1 + k * .38), .6)
put(N('react', .3), breath(.7, 500, 2600), .3)
for k in range(7): put(N('kitchen', .2 + k * .38), thud(100, .12, .9), .18, -.3, .3)
for k in range(13): beat(N('kitchen', .6 + k * .85), .6)
for k in range(11): put(N('kitchen', .8 + k * .45), creak(.25, 1300 + (k % 4) * 240, 1), .07, .4, .7); clink(N('kitchen', 1.0 + k * .45), .08, .5, 1200)
put(N('photos', 2.4), rise(2.2), .25); scare(N('photos', 4.6), .6, .4)
music(N('dead'), N('door'), .16, 1.0)
for k in range(30): clink(N('dead', 1.2 + k * .22), .05 + .0024 * k, np.sin(k * 2.7) * .7, 1500 + (k * 613) % 1400)
boom(N('dead', 1.2), .8); put(N('dead', 1.25), sting(1.2), .22, 0, .8)
for k in range(3): bone(N('point', .35 + k * .3), 2, .3, .4)
put(N('point', 1.6), moan(1.6, 100), .2, .3, 1)
for k in range(12): put(N('flee', .2 + k * .27), thud(95, .14, 1.1), .35, -.4 + k * .07, .3)
put(N('flee'), breath(1.4, 500, 2800), .25); put(N('flee', 1.6), breath(1.4, 500, 2800), .3)
for k in range(11): p = N('door', .2 + k * .42); put(p, thud(130, .18, 1), .4, .1, .3); clink(p + .05, .18, .1, 900)
rain(N('door'), N('decay'), .06); put(N('door', 2.0), moan(3.6, 70), .2, 0, 1); boom(N('decay'), .8)
x = tm(9); put(N('decay'), (lp(nz(9), 90) * 4 + np.sin(2 * np.pi * 31 * x)) * env(9, 2.0, .5), .25, 0, .4)
for s_ in (1.2, 2.6, 3.9): glass(N('decay', s_), .5)
for k in range(9): put(N('decay', .6 + k * .55), creak(.6, 120 + (k * 37) % 190, 1.3), .15, (-.6, .6)[k % 2], .6)
put(N('drag'), bp(nz(2.6), 150, 1400) * env(2.6, .2, .2), .35, 0, .3); put(N('drag', .2), sting(2.4), .14, 0, .6); put(N('drag', 2.5), thud(70, .6, 1.8), .8, 0, .5)
put(N('reveal', 1.15), thud(160, .2, 1), .35); put(N('reveal', 2.2), creak(1.0, 900, .8), .1)
for k in range(18): put(N('reveal', 3.0 + k * .17), thud(420, .08, .8), .18 + .008 * k, .1 * (-1) ** k, .5); clink(N('reveal', 3.0 + k * .17), .07, 0, 1300)
put(N('reveal', 2.6), rise(3.3), .34); slam(N('reveal', 6.1), 1.0)
put(N('scream'), rise(1.9), .4); put(N('scream', .1), moan(1.7, 190), .25, 0, 1); slam(N('scream', 1.9), 1.1)
music(N('traveller', .3), N('turnOn'), .13); rain(N('traveller'), D, .025); bell(N('traveller', .6), .22)
for k in range(6): put(N('traveller', .9 + k * .38), thud(110, .12, .9), .2, .3, .3)
for k in range(8): clink(N('among', .2 + k * .36), .13, -.3, 2000)
for k in range(5): beat(N('turnOn', .2 + k * .36), .6)
put(N('turnOn', .2), creak(1.6, 100), .3, 0, .6); scare(N('turnOn', 2.05), 1.0, 1.0); put(N('turnOn', 2.1), moan(1.25, 85), .4, 0, 1)
finish(sys.argv[1] if len(sys.argv) > 1 else 'public/meal.mp3', mute=[(N('turnOn', 1.8), N('turnOn', 2.05)), (N('turnOn', 3.4), D)])
