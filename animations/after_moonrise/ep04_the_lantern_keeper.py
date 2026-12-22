"""Episode 4: The Lantern Keeper. Same requirements as episode 1."""
import math
import random
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw

import ep03_low_tide as low  # shore, moths and drawing helpers
import show
import sound
from show import H, W, smooth, window

SECONDS = 21.8
FLY, TOWN, END = 9.6, 13.4, 19.2
LINES = [
    (0.8, "Every night,\nthe keeper lit a lantern."),
    (5.4, "Tonight, the keeper\nbecame what it calls."),
    (10.0, "Moths follow\nthe brightest light."),
    (14.6, "And the town\nwas still awake."),
]
INK, lerp, wolf = low.INK, low.lerp, low.wolf
tapered, glow, moth = low.tapered, low.glow, low.moth
vignette, black = low.vignette, low.black
RIM = (44, 34, 46)


def wing(d, root, side, size, lift, fill=INK):
    """An upper and lower moth wing on one side; lift raises the tips."""
    x, y = root
    pt = lambda u, v: (x + side * u * size, y + (v - lift * u * .55) * size)
    d.polygon([pt(0, -.05), pt(.35, -.62), pt(.82, -.86), pt(1.08, -.72), pt(1.0, -.38),
               pt(1.04, -.12), pt(.8, -.04), pt(.72, .12), pt(.4, .08), pt(0, .12)], fill=fill)
    d.polygon([pt(0, .08), pt(.46, .14), pt(.72, .34), pt(.66, .6), pt(.48, .62), pt(.42, .88),
               pt(.3, .7), pt(.08, .52)], fill=fill)
    return pt(.66, -.46)  # eyespot


def lantern(img, x, y, power, tilt=0):
    glow(img, (x, y), (255, 170, 60), 1400, .85 * power)
    d = ImageDraw.Draw(img)
    ca, sa = math.cos(tilt), math.sin(tilt)
    at = lambda u, v: (x + u * ca - v * sa, y + u * sa + v * ca)
    box = lambda u0, v0, u1, v1, c: d.polygon([at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)], fill=c)
    d.line([at(-52, -66), at(0, -116), at(52, -66)], fill=INK, width=9)
    box(-52, -66, 52, 70, low.rgb((34, 22, 18), (255, 196, 90), power))
    if power > .2:
        box(-16, -34, 16, 40, (255, 245, 205))
    for u in (-52, 0, 52):
        d.line([at(u, -66), at(u, 70)], fill=INK, width=9)
    box(-66, -86, 66, -66, INK)
    box(-60, 68, 60, 90, INK)


def change(t):
    """The keeper on the shore grows wings."""
    img = low.lake(t, 1050)
    grow = smooth(3.6, 7.2, t)
    drop = smooth(5.6, 6.3, t)
    flicker = .88 + .08 * math.sin(t * 13) + .04 * math.sin(t * 31)
    out = window(t, 3.0, 3.4, .1) * .5 + window(t, 4.4, 4.7, .1) * .6 + smooth(6.5, 7.0, t)
    power = max(flicker * (1 - out), 0)
    shake = window(t, 2.6, 6.8) * math.sin(t * 40) * 8
    stand = smooth(3.2, 5.6, t)
    x, rise = 540 + shake, 70 * stand + 60 * smooth(7.4, 9.6, t)

    d = ImageDraw.Draw(img)
    if grow:
        beat = math.sin(t * 5) * .22 * smooth(6.6, 7.6, t)
        root = (x, 1060 - rise)
        for side in (-1, 1):
            size = 80 + 420 * grow
            wing(d, (root[0] + side * 6, root[1] - 8), side, size * 1.04, .5 + beat, RIM)
            spot = wing(d, root, side, size, .5 + beat)
            r = 46 * grow
            eyes = smooth(6.8, 7.6, t)
            if eyes:
                colour = low.rgb((0, 0, 0), (255, 120, 50), eyes)
                d.ellipse([spot[0] - r, spot[1] - r, spot[0] + r, spot[1] + r], outline=colour, width=7)
                d.ellipse([spot[0] - r * .4, spot[1] - r * .4, spot[0] + r * .4, spot[1] + r * .4], fill=colour)

    d.polygon([(0, 1600), (230, 1520), (560, 1470), (W, 1500), (W, H), (0, H)], fill=INK)
    hunch = 1 - stand
    neck = (x + 24 * hunch, 940 + 40 * hunch - rise)
    hips = (x - 10 * hunch, 1240 - rise * .5)
    tapered(d, [neck, (x, 1070 - rise), hips], [46, 76, 58], INK)
    coat = 1 - smooth(4.2, 5.8, t)  # the coat becomes a furred abdomen
    d.polygon([(x - 62, 1010 - rise), (x + 62, 1010 - rise), (x + 40 + 70 * coat, 1400 - rise * .4),
               (x - 40 - 70 * coat, 1400 - rise * .4)], fill=INK)
    for s in (-1, 1):
        dangle = 40 * smooth(7.4, 8.6, t)
        tapered(d, [(x + s * 24, hips[1]), (x + s * 48, 1390 - rise * .7), (x + s * 42, 1500 - rise + dangle)],
                [34, 22, 14], INK)
    hx, hy = neck[0] + 6 * hunch, neck[1] - 66
    d.ellipse([hx - 60, hy - 64, hx + 60, hy + 62], fill=INK)
    fur = smooth(3.8, 6.0, t)
    if fur:
        r = random.Random(12)
        for _ in range(90):
            a = r.uniform(-math.pi, 0)
            cx, cy = x + 72 * math.cos(a), 1040 - rise + 60 * math.sin(a) * r.uniform(.2, 1.3)
            ln = r.uniform(20, 56) * fur
            d.polygon([(cx - 9, cy + 12), (cx + math.cos(a) * ln, cy + math.sin(a) * ln + 8),
                       (cx + 9, cy + 12)], fill=INK)
    antennae = smooth(4.6, 6.6, t)
    for s in (-1, 1):
        if antennae:
            pts = [(hx + s * (20 + 190 * u * antennae), hy - 50 - 230 * math.sin(u * 2) * antennae)
                   for u in (i / 10 for i in range(11))]
            d.line(pts, fill=INK, width=9)
            for px, py in pts[2:]:
                d.line([(px, py), (px + s * 8, py + 34 * antennae)], fill=INK, width=5)
    hat = smooth(4.0, 5.2, t)  # the hat tumbles off
    bx, by, a = hx - 260 * hat, hy - 46 + 640 * hat * hat, -2.6 * hat
    ca, sa = math.cos(a), math.sin(a)
    d.polygon([(bx + u * ca - v * sa, by + u * sa + v * ca) for u, v in
               ((-92, 8), (92, -8), (44, -30), (36, -96), (-32, -90), (-42, -30))], fill=INK)

    lx = lerp(x + 210, x + 250, drop)
    ly = lerp(1140 - rise * .3, 1450, drop * drop)
    hand = (lerp(lx, x + 150, drop), lerp(ly - 114, 1180 - rise, drop))
    tapered(d, [(x + 30, 1000 - rise), (x + 115, 1090 - rise), hand], [30, 20, 14], INK)
    tapered(d, [(x - 30, 1000 - rise), (x - 105, 1110 - rise), (x - 140, 1190 - rise)], [30, 20, 14], INK)
    lantern(img, lx, ly, power, 1.35 * drop)
    d = ImageDraw.Draw(img)
    eyes = smooth(6.2, 6.8, t)
    if eyes:
        for s in (-1, 1):
            glow(img, (hx + s * 27, hy - 4), (255, 90, 40), 120, eyes)
            d.ellipse([hx + s * 27 - 17, hy - 4 - 20 * eyes, hx + s * 27 + 17, hy - 4 + 20 * eyes],
                      fill=(255, 170, 90))
    r = random.Random(41)
    for i in range(34):
        a = t * r.uniform(1.4, 3.4) * (1 if i % 2 else -1) + i
        rad = r.uniform(120, 460) * (1.6 - smooth(0, 5, t) * .6)
        if t > i * .12:
            moth(d, x + rad * math.cos(a), 1080 + rad * .7 * math.sin(a * 1.3), r.uniform(12, 36), t + i * .17)
    k = window(t, 6.6, 8.2)
    return show.camera(img, 1 + .10 * smooth(0, 7, t) - .08 * smooth(7, 9, t),
                       math.sin(t * 60) * 7 * k, 0, cy=1060)


sky = wolf.backdrop(.3)


def flight(t):
    """Past the moon, with the swarm behind."""
    img = sky.copy()
    d = ImageDraw.Draw(img)
    u = t / 3.8
    x, y = -250 + 1500 * u, 1150 - 520 * u + 50 * math.sin(t * 5)
    beat = math.sin(t * 8)
    for side in (-1, 1):
        wing(d, (x, y), side, 300, .45 + .4 * beat)
    tapered(d, [(x, y - 70), (x, y + 20), (x - 12, y + 170)], [34, 46, 12], INK)
    for s in (-1, 1):
        d.line([(x + s * 12, y - 90), (x + s * 95, y - 210)], fill=INK, width=8)
    r = random.Random(9)
    for i in range(90):
        lag, spread = r.uniform(.04, .9), r.gauss(0, 140)
        v = u - lag * .7
        moth(d, -150 + 1400 * v, 1200 - 520 * v + spread + 60 * math.sin(t * 6 + i), r.uniform(10, 34), t + i * .11)
    return show.camera(img, 1.05)


def make_town():
    img = wolf.backdrop(0).crop((0, 200, W, 200 + H))
    d = ImageDraw.Draw(img)
    r = random.Random(29)
    windows = []
    x = -20
    while x < W:
        wd, top = r.randint(140, 230), r.randint(860, 1180)
        d.rectangle([x, top, x + wd, 1500], fill=INK)
        d.polygon([(x - 12, top), (x + wd / 2, top - r.randint(60, 150)), (x + wd + 12, top)], fill=INK)
        for wy in range(top + 40, 1330, 110):
            for wx in range(x + 24, x + wd - 50, 76):
                if r.random() < .65:
                    windows.append((wx, wy, r.uniform(.9, 5.2)))
        x += wd + 6
    d.rectangle([0, 1500, W, H], fill=(9, 8, 16))
    d.line([(0, 1506), (W, 1506)], fill=(40, 40, 62), width=5)
    return img, windows


town_base, WINDOWS = make_town()


def town(t):
    """Windows go dark one by one; then the last bus pulls in."""
    img = town_base.copy()
    d = ImageDraw.Draw(img)
    for x, y, dark in WINDOWS:
        if t < dark:
            d.rectangle([x, y, x + 42, y + 62], fill=(255, 190, 90))
            d.line([(x + 21, y), (x + 21, y + 62)], fill=INK, width=4)
    r = random.Random(15)
    for i in range(110):
        x0, y0 = r.uniform(-900, -60), r.uniform(150, 1350)
        x = x0 + t * r.uniform(230, 420)
        moth(d, x, y0 + 70 * math.sin(t * 3 + i), r.uniform(10, 30), t + i * .13)

    arrive = smooth(1.8, 4.4, t)
    if arrive:
        bx, by = W - 700 * arrive, 1300  # front of the bus faces left
        glow(img, (bx - 30, by + 210), (255, 220, 150), 800, .7 * arrive)
        d = ImageDraw.Draw(img)
        d.rounded_rectangle([bx, by, bx + 820, by + 290], radius=48, fill=(5, 4, 9), outline=RIM, width=5)
        for i in range(5):
            wx = bx + 40 + i * 150
            d.rectangle([wx, by + 40, wx + 118, by + 150], fill=(196, 214, 170))
        # The driver: a figure we met in episode 1.
        d.ellipse([bx + 68, by + 62, bx + 128, by + 126], fill=INK)
        d.polygon([(bx + 50, by + 150), (bx + 70, by + 118), (bx + 130, by + 118), (bx + 152, by + 150)], fill=INK)
        if t > 4.6:
            for x in (bx + 86, bx + 112):
                d.ellipse([x - 7, by + 88, x + 7, by + 98], fill=(255, 200, 40))
        d.ellipse([bx + 8, by + 190, bx + 48, by + 230], fill=(255, 240, 200))
        for x in (bx + 160, bx + 640):
            d.ellipse([x - 66, by + 224, x + 66, by + 356], fill=(2, 2, 5), outline=RIM, width=6)
    return show.camera(img, 1 + .10 * smooth(0, 6, t), cy=1200)


def frame(t):
    if t >= END:
        return show.end_card(t - END, 4, "Last Bus")
    if t < FLY:
        img, start, end = change(t), 0, FLY
    elif t < TOWN:
        img, start, end = flight(t - FLY), FLY, TOWN
    else:
        img, start, end = town(t - TOWN), TOWN, END
    img = Image.composite(img, black, ImageChops.lighter(vignette, Image.new("L", (W, H), 60)))
    img = Image.blend(black, img, smooth(start, start + .4, t) * (1 - smooth(end - .35, end, t)))
    show.title_card(img, t, 4, "The Lantern Keeper")
    show.captions(img, t, LINES, DURATIONS, y=1760)
    return img


def soundtrack():
    mix = sound.Mix(SECONDS)
    mix.add(sound.wind(TOWN), 0, .14)
    mix.add(sound.drone(TOWN - 1), 1, .14)
    r = random.Random(3)
    for _ in range(260):  # wings, building up
        at = r.triangular(.2, 17.5, 9.5)
        mix.add(sound.flap(), at, r.uniform(.03, .14))
    for at in (3.0, 4.4, 6.5):  # the lantern stutters
        mix.add(sound.crack(), at, .25)
    for at in (3.4, 4.2, 4.9, 5.5, 6.0):
        mix.add(sound.heartbeat(), at, .5)
    mix.add(sound.knock(), 6.3, .5)
    mix.add(sound.deep_call(2.2), 7.0, .25)
    mix.add(sound.howl(2.4)[::-1], TOWN - 1.6, .06)
    mix.add(sound.drone(END - TOWN), TOWN, .1)
    mix.add(sound.growl(3.0), TOWN + 1.9, .16)  # engine
    mix.add(sound.drone(SECONDS - END), END, .3)
    return mix, show.narration(mix, LINES)


if __name__ == "__main__":
    mix, DURATIONS = soundtrack()
    print("narration seconds:", [round(x, 2) for x in DURATIONS])
    show.export(Path(__file__).with_name("ep04_the_lantern_keeper.mp4"), SECONDS, frame, mix)
