"""Episode 5: Last Bus, the 60 second season finale. Same requirements as episode 1."""
import math
import random
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

import ep02_the_window as e2  # ravens
import ep04_the_lantern_keeper as e4  # moth wings and the town
import show
import sound
from show import H, W, smooth, window

SECONDS = 60.0
INSIDE, NEIGHBOR, SWIMMER, KEEPER, RIDER, DRIVER, BRIDGE, END = 8.5, 15.5, 22.5, 29.5, 36.0, 42.0, 51.0, 56.0
SCENES = [0, INSIDE, NEIGHBOR, SWIMMER, KEEPER, RIDER, DRIVER, BRIDGE, END]
LINES = [
    (0.9, "Midnight.\nThe last bus in town."),
    (4.8, "One rider was still waiting."),
    (9.3, "There was one seat left."),
    (12.0, "The others looked familiar."),
    (16.2, "A neighbor who saw too much."),
    (23.2, "A swimmer who stayed too long."),
    (30.2, "A keeper who lit the way."),
    (36.6, "\"Where are we going?\"\nasked the rider."),
    (42.7, "\"Home,\" said the driver."),
    (45.8, "He said he'd be there\nbefore dark."),
    (51.6, "Some riders\nnever get off."),
]
wolf, INK, lerp, low = e4.wolf, e4.INK, e4.lerp, e4.low
tapered, glow, moth, wing, raven = e4.tapered, e4.glow, e4.moth, e4.wing, e2.raven
vignette, black, rgb = e4.vignette, e4.black, low.rgb


def eyes(img, x, y, gap, colour, size, strength):
    if strength <= .05:
        return
    for s in (-1, 1):
        glow(img, (x + s * gap, y), colour, size * 8, strength * .8)
    d = ImageDraw.Draw(img)
    core = rgb(colour, (255, 255, 235), .55)
    for s in (-1, 1):
        d.ellipse([x + s * gap - size, y - size * .6 * strength, x + s * gap + size,
                   y + size * .6 * strength], fill=core)


# ---- inside the bus -------------------------------------------------------

def scenery(t, mood, speed=420):
    """What rolls past the windows."""
    img = Image.new("RGB", (W, H), rgb((20, 34, 62), (84, 20, 26), mood))
    d = ImageDraw.Draw(img)
    moon = rgb((200, 222, 250), (255, 130, 76), mood)
    glow(img, (760, 560), moon, 900, .6)
    d.ellipse([650, 450, 870, 670], fill=moon)
    for layer, (rate, base, colour) in enumerate(((.35, 1080, (14, 16, 32)), (1.0, 1180, (5, 4, 11)))):
        r = random.Random(50 + layer)
        for i in range(40):
            x = (r.uniform(0, W + 500) - t * speed * rate) % (W + 500) - 250
            h = r.uniform(150, 420) * (.6 + .4 * layer)
            d.polygon([(x - 70, base), (x, base - h), (x + 70, base)], fill=colour)
        d.rectangle([0, base - 2, W, H], fill=colour)
    return img


def cabin(t, mood, lamp=1.0):
    img = scenery(t, mood)
    d = ImageDraw.Draw(img)
    wall = (16, 12, 24)
    d.rectangle([0, 0, W, 360], fill=wall)
    d.rectangle([0, 1200, W, H], fill=wall)
    for x in (-40, 500, 1040):
        d.rectangle([x, 340, x + 80, 1210], fill=wall)
    for y in (355, 1190):
        d.rectangle([0, y, W, y + 16], fill=(52, 44, 66))
    d.line([(0, 250), (W, 250)], fill=(70, 62, 84), width=14)
    for i in range(5):
        x = 90 + i * 225 + 14 * math.sin(t * 2.6 + i)
        d.line([(x, 250), (x, 320)], fill=(52, 44, 66), width=8)
        d.ellipse([x - 24, 315, x + 24, 370], outline=(70, 62, 84), width=9)
    flick = lamp * (1 - .7 * window(t % 5.3, 3.0, 3.18, .05))
    for x in (270, 810):
        glow(img, (x, 120), (190, 210, 150), 700, .45 * flick)
        ImageDraw.Draw(img).rounded_rectangle([x - 130, 100, x + 130, 140], radius=18,
                                              fill=rgb((40, 40, 36), (215, 228, 180), flick))
    return img


def bust(d, x, y, s, fill=INK):
    """A seated figure facing us; (x, y) is the middle of the head."""
    at = lambda u, v: (x + u * s, y + v * s)
    d.ellipse([at(-90, -112), at(90, 100)], fill=fill)
    d.polygon([at(-48, 60), at(48, 60), at(62, 150), at(215, 215), at(265, 520), at(-265, 520),
               at(-215, 215), at(-62, 150)], fill=fill)


def seat(d, x, y, s):
    d.rounded_rectangle([x - 260 * s, y + 130 * s, x + 260 * s, y + 900 * s], radius=int(60 * s),
                        fill=(44, 20, 34), outline=(92, 44, 64), width=6)


def aisle(t):
    """The rider climbs aboard and finds three passengers waiting."""
    img = cabin(t, smooth(1, 7, t) * .35)
    d = ImageDraw.Draw(img)
    for i, x in enumerate((180, 520, 860)):
        y = 800 + 6 * math.sin(t * 5 + i)
        seat(d, x, y, .62)
        bust(d, x, y, .62)
        if i == 2:  # the keeper's hat
            d.polygon([(x - 90, y - 46), (x + 90, y - 56), (x + 46, y - 76), (x + 36, y - 130),
                       (x - 34, y - 126), (x - 44, y - 74)], fill=INK)
    for i, x in enumerate((180, 520, 860)):
        eyes(img, x, 792, 20, (255, 220, 150), 8, smooth(3.6 + i * .6, 4.1 + i * .6, t))
    d = ImageDraw.Draw(img)
    step = smooth(0, 3.4, t)
    x = -260 + 560 * step
    y = 1130 - 30 * abs(math.sin(step * 14)) * (1 - step * .7)
    glow(img, (x, y + 120), (170, 200, 150), 900, .75)
    d = ImageDraw.Draw(img)
    bust(d, x, y, 1.15)
    d.rounded_rectangle([x + 190, y + 330, x + 400, y + 520], radius=20, fill=(58, 40, 34),
                        outline=INK, width=10)  # suitcase
    return show.camera(img, 1 + .12 * smooth(0, 7, t), 0, 0, cy=920)


def neighbor(t):
    img = cabin(t + 7, .45)
    d = ImageDraw.Draw(img)
    x, y = 540 + math.sin(t * 39) * 8 * window(t, 1.0, 3.6), 760
    seat(d, 540, y, 1.2)
    gone = smooth(3.4, 5.6, t)
    mask = Image.new("L", (W, H), 0)
    m = ImageDraw.Draw(mask)
    bust(m, x, y, 1.3, 255)
    sprout = smooth(1.2, 3.4, t)
    r = random.Random(4)
    for i in range(36):
        s = 1 if i % 2 else -1
        u = (i // 2) / 18
        fx, fy = x + s * (60 + 280 * u), 940 + 180 * u + r.uniform(-20, 40)
        ln = r.uniform(70, 200) * sprout
        a = -math.pi / 2 + s * (.5 + .7 * u)
        if sprout:
            m.polygon([(fx - 26, fy + 40), (fx + math.cos(a) * ln, fy + math.sin(a) * ln),
                       (fx + 26, fy + 40)], fill=255)
    birds = [(r.uniform(x - 250, x + 250), r.uniform(y - 80, 1350), r.uniform(3.2, 4.8),
              r.uniform(-1, 1), r.uniform(0, 6.3), r.uniform(60, 130)) for _ in range(55)]
    for bx, by, start, *_ in birds:
        g = smooth(start, start + .5, t)
        if g:
            m.ellipse([bx - 170 * g, by - 170 * g, bx + 170 * g, by + 170 * g], fill=0)
    img.paste(INK, (0, 0), mask.point(lambda v: int(v * (1 - smooth(5.0, 5.6, t)))))
    eyes(img, x, y - 14, 40, (255, 70, 40) if t > 1.2 else (255, 220, 150), 13, 1 - smooth(3.6, 4.0, t))
    d = ImageDraw.Draw(img)
    for bx, by, start, side, phase, size in birds:
        a = t - start
        if a > 0:
            px = bx + side * 420 * a + 80 * a * a
            py = by - 200 * a - 180 * a * a + 40 * math.sin(a * 5 + phase)
            if -250 < px < W + 250 and py > -250:
                raven(d, px, py, size * (.5 + .6 * min(a, 1.3)), t * 17 + phase,
                      math.atan2(-200 - 360 * a, side * 420 + 160 * a))
    return show.camera(img, 1 + .12 * smooth(0, 7, t) + .02 * gone, cy=860)


def swimmer(t):
    img = cabin(t + 14, .15)
    fill = smooth(1.0, 6.5, t)
    d = ImageDraw.Draw(img)
    x, y = 540 + math.sin(t * 37) * 7 * window(t, 1.2, 4.0), 800
    seat(d, 540, y, 1.2)
    m = smooth(1.6, 4.4, t)
    for s in (-1, 1):  # ear fins and spines
        if m:
            web = [(x + s * 80, y - 70), (x + s * (90 + 220 * m), y - 70 - 190 * m), (x + s * (100 + 120 * m), y - 30),
                   (x + s * (100 + 240 * m), y + 30 - 20 * m), (x + s * (100 + 110 * m), y + 40),
                   (x + s * (90 + 190 * m), y + 130), (x + s * 80, y + 70)]
            d.polygon(web, fill=INK)
            for i in range(5):
                bx, by = x + s * (150 + i * 45), y + 290 + i * 40
                d.polygon([(bx - 40, by + 40), (bx + s * 90 * m, by - 130 * m), (bx + 40, by + 40)], fill=INK)
    d.polygon([(x - 20, y - 108), (x + 10, y - 108 - 200 * m), (x + 30, y - 100)], fill=INK)
    bust(d, x, y, 1.3)
    if m > .2:  # a wide mouth full of teeth
        gape = 70 * smooth(3.6, 4.6, t)
        d.polygon([(x - 80, y + 40), (x + 80, y + 40), (x + 50, y + 44 + gape), (x - 50, y + 44 + gape)],
                  fill=(20, 90, 84))
        for i in range(7):
            tx = x - 68 + i * 22
            d.polygon([(tx - 10, y + 40), (tx, y + 40 + gape * .6), (tx + 10, y + 40)], fill=INK)
    eyes(img, x, y - 30, 42, (80, 255, 190), 17, smooth(1.4, 2.0, t))
    lure = smooth(3.0, 4.6, t)
    if lure:
        d = ImageDraw.Draw(img)
        pts = [(x + 260 * u * lure, y - 130 - 260 * math.sin(u * 2.4) * lure) for u in (i / 12 for i in range(13))]
        d.line(pts, fill=INK, width=12)
        glow(img, pts[-1], (120, 255, 200), 340, .8 + .2 * math.sin(t * 6))
        ImageDraw.Draw(img).ellipse([pts[-1][0] - 18, pts[-1][1] - 18, pts[-1][0] + 18, pts[-1][1] + 18],
                                    fill=(215, 255, 235))
    level = int(H - 620 * fill)  # the lake follows them on board
    surface = [(i, level + 14 * math.sin(i * .02 + t * 4)) for i in range(0, W + 30, 30)]
    wash = Image.new("L", (W, H), 0)
    ImageDraw.Draw(wash).polygon(surface + [(W, H), (0, H)], fill=145)
    img.paste((10, 90, 110), (0, 0), wash)
    d = ImageDraw.Draw(img)
    d.line(surface, fill=(120, 210, 215), width=5)
    r = random.Random(8)
    for _ in range(45):
        bx, rad, v = r.uniform(0, W), r.uniform(4, 16), r.uniform(80, 220)
        by = H - (r.uniform(0, 700) + t * v) % max(H - level, 1)
        d.ellipse([bx - rad, by - rad, bx + rad, by + rad], outline=(130, 210, 215), width=3)
    return show.camera(img, 1 + .13 * smooth(0, 7, t), cy=860)


def keeper(t):
    out = window(t, 1.4, 1.7, .08) * .6 + smooth(4.4, 4.9, t)
    img = cabin(t + 21, .3, lamp=max(1 - out, .12))
    d = ImageDraw.Draw(img)
    x, y = 540 + math.sin(t * 41) * 7 * window(t, 1.0, 3.8), 760 - 60 * smooth(3.0, 5.5, t)
    grow = smooth(1.6, 4.4, t)
    if grow:
        beat = math.sin(t * 5) * .2 * smooth(4.0, 5.0, t)
        for s in (-1, 1):
            wing(d, (x + s * 8, y + 232), s, (120 + 410 * grow) * 1.04, .5 + beat, e4.RIM)
            spot = wing(d, (x, y + 240), s, 120 + 410 * grow, .5 + beat)
            e = smooth(3.8, 4.6, t)
            if e:
                c = rgb((0, 0, 0), (255, 120, 50), e)
                d.ellipse([spot[0] - 50, spot[1] - 50, spot[0] + 50, spot[1] + 50], outline=c, width=8)
                d.ellipse([spot[0] - 20, spot[1] - 20, spot[0] + 20, spot[1] + 20], fill=c)
    seat(d, 540, 760, 1.2)
    bust(d, x, y, 1.3)
    hat = smooth(2.2, 3.4, t)
    hx, hy = x - 460 * hat, y - 90 + 900 * hat * hat
    d.polygon([(hx - 125, hy), (hx + 125, hy - 20), (hx + 62, hy - 50), (hx + 50, hy - 140),
               (hx - 46, hy - 132), (hx - 60, hy - 46)], fill=INK)
    ant = smooth(2.4, 4.0, t)
    for s in (-1, 1):
        if ant:
            pts = [(x + s * (30 + 260 * u * ant), y - 110 - 300 * math.sin(u * 2) * ant)
                   for u in (i / 10 for i in range(11))]
            d.line(pts, fill=INK, width=12)
            for px, py in pts[2:]:
                d.line([(px, py), (px + s * 10, py + 46 * ant)], fill=INK, width=7)
    eyes(img, x, y - 14, 40, (255, 110, 40), 24, smooth(3.4, 4.0, t))
    d = ImageDraw.Draw(img)
    r = random.Random(61)
    for i in range(60):
        a = t * r.uniform(1.4, 3.2) * (1 if i % 2 else -1) + i
        rad, size = r.uniform(230, 620), r.uniform(14, 46)
        if t > 1.5 + i * .06:
            moth(d, x + rad * math.cos(a), 850 + rad * .9 * math.sin(a * 1.3), size, t + i * .17)
    return show.camera(img, 1 + .11 * smooth(0, 6.5, t), cy=860)


def rider(t):
    """Close on the rider, who still looks ordinary."""
    img = cabin(t + 28, .6 + .4 * smooth(3, 6, t))
    d = ImageDraw.Draw(img)
    turn = 24 * math.sin(t * 1.6) * (1 - smooth(3.5, 4.5, t))
    seat(d, 540, 840, 1.35)
    bust(d, 540 + turn, 840, 1.55)
    eyes(img, 540 + turn, 820, 48, (255, 255, 255), 12, window(t, .4, 6.4) * (1 - window(t, 2.0, 2.2, .08)))
    return show.camera(img, 1.02 + .3 * smooth(0, 6, t), cy=850)


# ---- the driver -----------------------------------------------------------

def driver(t):
    """Seen from the side at the wheel: the figure from episode 1 changes again."""
    mood = smooth(2.0, 6.0, t)
    img = scenery(t, mood, 800)
    d = ImageDraw.Draw(img)
    for x0, x1 in ((0, 60), (1010, W)):
        d.rectangle([x0, 0, x1, H], fill=(16, 12, 24))
    d.rectangle([0, 0, W, 420], fill=(16, 12, 24))
    d.rectangle([0, 420, W, 440], fill=(52, 44, 66))
    mirror = [340, 190, 740, 360]
    d.rounded_rectangle(mirror, radius=40, fill=rgb((30, 34, 52), (70, 20, 20), mood),
                        outline=(80, 70, 96), width=10)
    c = min(max((t - .8) * 1.5, 0), 9.6)  # creature clock, faster than episode 1
    mask, eye = wolf.creature(c)
    halo = mask.resize((W // 4, H // 4)).filter(ImageFilter.GaussianBlur(7)).resize((W, H))
    img.paste(rgb((150, 200, 255), (255, 110, 60), mood), (0, 0), halo.point(lambda v: int(v * .6)))
    img.paste(INK, (0, 0), mask)
    eyes(img, 540, 275, 70, (255, 190, 30), 22, smooth(1.0, 1.5, t))
    d = ImageDraw.Draw(img)
    d.polygon([(0, 1500), (650, 1470), (800, 1320), (W, 1290), (W, H), (0, H)], fill=(10, 7, 16))
    d.line([(0, 1500), (650, 1470), (800, 1320), (W, 1290)], fill=(70, 62, 84), width=8)
    turn = .25 * math.sin(t * 1.8)
    cx, cy = 860, 1250
    d.ellipse([cx - 90, cy - 230, cx + 90, cy + 230], outline=(60, 52, 76), width=30)
    for a in (turn, turn + 2.1, turn + 4.2):
        d.line([(cx, cy), (cx + 80 * math.cos(a), cy + 215 * math.sin(a))], fill=(60, 52, 76), width=18)
    k = window(t, 6.0, 8.4)
    return show.camera(img, 1.02 + .1 * smooth(0, 8, t) + .05 * k, math.sin(t * 70) * 10 * k,
                       math.cos(t * 83) * 10 * k, cy=1000)


# ---- street scenes --------------------------------------------------------

def bus(img, x, y, t, lit):
    """Side view, front facing left, (x, y) is the top front corner."""
    glow(img, (x - 30, y + 210), (255, 220, 150), 800, .7)
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([x, y, x + 860, y + 290], radius=48, fill=(5, 4, 9), outline=e4.RIM, width=5)
    for i in range(5):
        wx = x + 40 + i * 160
        d.rectangle([wx, y + 40, wx + 126, y + 150], fill=lit)
    d.ellipse([x + 8, y + 190, x + 48, y + 230], fill=(255, 240, 200))
    for wx in (x + 170, x + 670):
        d.ellipse([wx - 66, y + 224, wx + 66, y + 356], fill=(2, 2, 5), outline=e4.RIM, width=6)
        for a in (0, 1.57, 3.14, 4.71):
            d.line([(wx, y + 290), (wx + 46 * math.cos(a - t * 9), y + 290 + 46 * math.sin(a - t * 9))],
                   fill=e4.RIM, width=7)
    return d


def head(d, x, y):
    d.ellipse([x - 32, y - 38, x + 32, y + 30], fill=INK)
    d.polygon([(x - 52, y + 56), (x - 30, y + 18), (x + 30, y + 18), (x + 52, y + 56)], fill=INK)


def stop(t):
    img = e4.town_base.copy()
    d = ImageDraw.Draw(img)
    for x, y, dark in e4.WINDOWS:
        if t < dark * .9:
            d.rectangle([x, y, x + 42, y + 62], fill=(255, 190, 90))
    d.line([(170, 1150), (170, 1620)], fill=INK, width=16)  # stop sign
    d.ellipse([110, 1060, 230, 1180], fill=(150, 40, 40), outline=INK, width=10)
    d.line([(470, 960), (470, 1620)], fill=INK, width=14)  # street lamp
    glow(img, (360, 1400), (255, 196, 110), 760, .95)
    glow(img, (470, 960), (255, 220, 150), 260, 1.0)
    d = ImageDraw.Draw(img)
    d.ellipse([442, 934, 498, 986], fill=(255, 236, 190))
    tapered(d, [(330, 1350), (330, 1480)], [46, 40], INK)
    for s in (-1, 1):
        tapered(d, [(330, 1470), (330 + s * 30, 1610)], [28, 14], INK)
        tapered(d, [(330, 1350), (330 + s * 70, 1470)], [18, 10], INK)
    d.ellipse([292, 1228, 368, 1310], fill=INK)
    d.rounded_rectangle([395, 1470, 480, 1555], radius=10, fill=INK)
    arrive = smooth(2.6, 6.8, t)
    if arrive:
        x = W + 40 - 590 * arrive
        d = bus(img, x, 1330, min(t, 6.8), (196, 214, 170))
        head(d, x + 103, 1420)
        if t > 6.2:
            eyes(img, x + 103, 1416, 13, (255, 190, 30), 6, smooth(6.2, 6.6, t))
    d = ImageDraw.Draw(img)
    r = random.Random(15)
    for i in range(30):
        px = (r.uniform(0, W) + t * r.uniform(40, 120)) % (W + 100) - 50
        moth(d, px, r.uniform(250, 1000) + 50 * math.sin(t * 2 + i), r.uniform(8, 20), t + i * .2)
    return show.camera(img, 1 + .12 * smooth(0, 8.5, t), cy=1250)


night = [wolf.backdrop(.25), wolf.backdrop(1)]


def bridge(t):
    img = Image.blend(night[0], night[1], smooth(0, 2.5, t)).copy()
    d = ImageDraw.Draw(img)
    d.rectangle([0, 1500, W, H], fill=(14, 5, 10))
    for i in range(14):
        y = 1620 + i * i * 2.2
        half = 260 - i * 14 + 30 * math.sin(t * 3 + i)
        d.line([(540 - half, y), (540 + half, y)], fill=(130, 46, 40), width=5)
    for x in range(-60, W + 260, 260):
        d.arc([x - 130, 1450, x + 130, 1760], 180, 360, fill=INK, width=30)
    d.rectangle([0, 1420, W, 1465], fill=INK)
    x, y = 900 - 210 * t, 1062 + 5 * math.sin(t * 17)
    d = bus(img, x, y, t, (255, 176, 90))
    for i in range(5):
        hx, hy = x + 103 + i * 160, y + 92
        head(d, hx, hy)
    r = random.Random(77)
    for i, colour in enumerate(((255, 190, 30), (255, 70, 40), (80, 255, 190), (255, 120, 50), (255, 190, 30))):
        eyes(img, x + 103 + i * 160, y + 88, 13, colour, 6,
             smooth(1.6, 2.2, t) if i == 4 else 1)  # the rider's turn comes last
    d = ImageDraw.Draw(img)
    for s in (-1, 1):
        wing(d, (x + 640, y - 30), s, 190, .5 + .35 * math.sin(t * 8))
    for i in range(26):
        raven(d, x + r.uniform(100, 1100) + 40 * t, y - r.uniform(60, 640) + 30 * math.sin(t * 4 + i),
              r.uniform(24, 58), t * 15 + i, math.pi + .1)
    for i in range(30):
        moth(d, x + r.uniform(300, 1200), y - r.uniform(20, 420) + 25 * math.sin(t * 6 + i),
             r.uniform(8, 24), t + i * .2)
    hop = (t * .55) % 1  # the lake creature keeps pace
    fx, fy = 930 - 760 * hop, 1640 - 250 * math.sin(math.pi * hop)
    tapered(d, [(fx - 80, fy), (fx + 20, fy - 6), (fx + 140, fy + 30)], [56, 40, 8], INK)
    d.polygon([(fx + 110, fy + 24), (fx + 220, fy - 40), (fx + 200, fy + 90)], fill=INK)
    d.polygon([(fx - 40, fy - 40), (fx + 30, fy - 130), (fx + 60, fy - 30)], fill=INK)
    return show.camera(img, 1.02 + .09 * smooth(0, 5, t), cy=1050)


def finale(t):
    img = Image.new("RGB", (W, H), (4, 2, 6))
    show.text(img, show.SERIES, 600, 76, smooth(.1, .6, t))
    show.text(img, "End of Season One", 730, 50, smooth(.3, .9, t), show.ITALIC, (200, 120, 90))
    show.text(img, "Which would\nyou become?", 1010, 92, smooth(.8, 1.5, t))
    show.text(img, "Wolf  ·  Raven\nDeep One  ·  Moth", 1300, 52, smooth(1.4, 2.1, t), show.ITALIC)
    return img


DRAW = [stop, aisle, neighbor, swimmer, keeper, rider, driver, bridge]


def frame(t):
    if t >= END:
        return finale(t - END)
    i = max(n for n, start in enumerate(SCENES[:-1]) if t >= start)
    start, end = SCENES[i], SCENES[i + 1]
    img = DRAW[i](t - start)
    img = Image.composite(img, black, ImageChops.lighter(vignette, Image.new("L", (W, H), 60)))
    img = Image.blend(black, img, smooth(start, start + .3, t) * (1 - smooth(end - .25, end, t)))
    show.title_card(img, t, 5, "Last Bus")
    show.captions(img, t, LINES, DURATIONS, y=1760)
    return img


def soundtrack():
    mix = sound.Mix(SECONDS)
    r = random.Random(5)
    mix.add(sound.wind(INSIDE), 0, .14)
    mix.add(sound.growl(5.0), 2.8, .08)  # engine arriving
    mix.add(sound.growl(BRIDGE - INSIDE), INSIDE, .07)  # engine under everything
    mix.add(sound.drone(END - 1), 1, .12)
    for at in (9.0, 9.6, 10.2, 10.8):  # footsteps
        mix.add(sound.knock(), at, .22)
    for start in (NEIGHBOR, SWIMMER, KEEPER):
        for at in (1.0, 1.9, 2.7, 3.4):
            mix.add(sound.heartbeat(), start + at, .5)
        for at in (1.5, 2.4, 3.1):
            mix.add(sound.crack(), start + at, .25)
    for _ in range(100):
        mix.add(sound.flap(), NEIGHBOR + r.uniform(3.2, 6.4), r.uniform(.08, .22))
    for at, p in ((3.5, 640), (4.2, 560), (5.1, 690)):
        mix.add(sound.caw(p), NEIGHBOR + at, .2)
    mix.add(sound.water(6.8), SWIMMER, .22)
    for _ in range(30):
        mix.add(sound.drip(), SWIMMER + r.uniform(1, 6.4), r.uniform(.04, .1))
    mix.add(sound.deep_call(2.4), SWIMMER + 3.8, .3)
    for _ in range(160):
        mix.add(sound.flap(), KEEPER + r.uniform(1.5, 6.3), r.uniform(.03, .12))
    for i in range(9):  # slowing heart
        mix.add(sound.heartbeat(), RIDER + .3 + i * .62, .3 + i * .03)
    for at in (1.6, 2.4, 3.1, 3.7, 4.4):
        mix.add(sound.crack(), DRIVER + at, .28)
    mix.add(sound.growl(3.2), DRIVER + 3.0, .25)
    mix.add(sound.howl(3.0), DRIVER + 6.0, .42)
    mix.add(sound.howl(3.6), BRIDGE + 1.0, .3)
    mix.add(sound.deep_call(3.0), BRIDGE + 2.0, .18)
    for _ in range(90):
        mix.add(sound.flap(), BRIDGE + r.uniform(0, 4.6), r.uniform(.04, .14))
    for at, p in ((.6, 600), (2.1, 680), (3.4, 540)):
        mix.add(sound.caw(p), BRIDGE + at, .14)
    mix.add(sound.drone(SECONDS - END), END, .3)
    mix.add(sound.knock(), END + .8, .4)
    return mix, show.narration(mix, LINES, gain=.75)


if __name__ == "__main__":
    mix, DURATIONS = soundtrack()
    for (at, words), n in zip(LINES, DURATIONS):
        print(f"{at:5.1f} -> {at + n:5.1f}  {words!r}")
    show.export(Path(__file__).with_name("ep05_last_bus.mp4"), SECONDS, frame, mix)
