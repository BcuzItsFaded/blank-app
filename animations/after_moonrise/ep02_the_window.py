"""Episode 2: The Window. Same requirements as episode 1."""
import math
import random
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

sys.path.insert(0, str(Path(__file__).parent.parent / "werewolf"))
import render as wolf  # noqa: E402  (shared stage)
import show  # noqa: E402
import sound  # noqa: E402
from show import H, W, smooth, window  # noqa: E402

SECONDS = 22.0
SKY, LAKE, END = 9.0, 13.2, 19.3  # scene starts
LINES = [
    (0.8, "The neighbor saw\neverything."),
    (6.0, "Some secrets\nchange you too."),
    (10.0, "By midnight,\nthe window was empty."),
    (14.4, "But one feather\nfound the lake."),
]
INK = wolf.INK
vignette = wolf.radial(2400, .5).crop((660, 240, 1740, 2160))
black = Image.new("RGB", (W, H), (0, 0, 0))
fog = wolf.fog_layer()


def raven(d, x, y, size, phase, heading=0.0, fill=INK):
    """A raven seen from below, flying along heading; phase drives the wingbeat."""
    ca, sa = math.cos(heading), math.sin(heading)
    at = lambda u, v: (x + (u * ca - v * sa) * size, y + (u * sa + v * ca) * size)
    lift = math.sin(phase)
    span = 1.0 - .25 * abs(lift)
    for s in (-1, 1):
        d.polygon([at(.22, 0), at(.12 + .1 * lift, s * .55 * span), at(-.15 + .35 * lift, s * 1.15 * span),
                   at(-.22 + .2 * lift, s * .8 * span), at(-.38 + .15 * lift, s * .72 * span),
                   at(-.28, s * .45 * span), at(-.3, 0)], fill=fill)
    d.polygon([at(.62, 0), at(.4, -.1), at(.15, -.14), at(-.35, -.08), at(-.75, -.2),
               at(-.66, 0), at(-.75, .2), at(-.35, .08), at(.15, .14), at(.4, .1)], fill=fill)


# Where each raven breaks away from the body (pane coordinates) and when.
rnd = random.Random(8)
BIRDS = []
while len(BIRDS) < 46:
    x, y = rnd.uniform(40, 520), rnd.uniform(300, 790)
    head = ((x - 280) / 90) ** 2 + ((y - 400) / 105) ** 2 < 1
    body = y > 530 and abs(x - 280) < 90 + (y - 530) * 1.2
    if head or body:
        start = 4.6 + (y - 300) / 490 * 2.4 + rnd.uniform(0, .5)
        BIRDS.append((x + 260, y + 500, start, rnd.uniform(-1, 1), rnd.uniform(0, 6.3), rnd.uniform(52, 92)))


def house(t):
    img = Image.new("RGB", (W, H), (10, 7, 16))
    d = ImageDraw.Draw(img)
    for y in range(0, H, 74):
        d.line([(0, y), (W, y)], fill=(17, 12, 24), width=5)
    cool = smooth(5.0, 8.0, t)  # the lamp dies as they leave
    warm = tuple(map(int, wolf.lerp((232, 160, 66), (60, 74, 120), cool)))
    core = tuple(map(int, wolf.lerp((255, 214, 130), (120, 145, 195), cool)))
    img.paste(warm, (-360, 0), wolf.radial(1800, 1.5).point(lambda v: int(v * .45)))
    d.rectangle([236, 476, 844, 1324], fill=(5, 3, 8))
    pane = Image.new("RGB", (560, 800), warm)
    pane.paste(core, (280 - 420, 300 - 420), wolf.radial(840, 1.3))

    # The watcher: trembles, sprouts feathers, then breaks apart bird by bird.
    body = Image.new("L", (560, 800), 0)
    p = ImageDraw.Draw(body)
    shake = window(t, 2.2, 6.0) * math.sin(t * 41) * 7
    cx, cy = 280 + shake, 390
    p.ellipse([cx - 88, cy - 112, cx + 88, cy + 99], fill=255)
    p.polygon([(cx - 45, 440), (cx + 45, 440), (cx + 58, 535), (cx + 213, 600), (cx + 258, 800),
               (cx - 258, 800), (cx - 213, 600), (cx - 58, 535)], fill=255)
    sprout = smooth(2.4, 4.8, t)
    if sprout:
        r = random.Random(4)
        for i in range(34):
            s = 1 if i % 2 else -1
            u = (i // 2) / 17
            fx, fy = cx + s * (50 + 190 * u), 520 + 130 * u + r.uniform(-20, 30)
            length = r.uniform(50, 140) * sprout
            a = -math.pi / 2 + s * (.5 + .7 * u)
            p.polygon([(fx - 20, fy + 30), (fx + math.cos(a) * length, fy + math.sin(a) * length),
                       (fx + 20, fy + 30)], fill=255)
    for bx, by, start, *_ in BIRDS:  # holes where birds have left
        gone = smooth(start, start + .5, t)
        if gone:
            r = 100 * gone
            p.ellipse([bx - 260 - r, by - 500 - r, bx - 260 + r, by - 500 + r], fill=0)
    body = body.point(lambda v: int(v * (1 - smooth(7.2, 7.8, t))))
    pane.paste(INK, (0, 0), body)
    p = ImageDraw.Draw(pane)
    eyes = 1 - smooth(5.0, 5.4, t)
    if eyes > .1:
        colour = tuple(map(int, wolf.lerp((255, 250, 215), (255, 60, 40), smooth(2.2, 3.6, t))))
        for x in (cx - 32, cx + 32):
            p.ellipse([x - 10, cy - 18 * 1 - 7 * eyes, x + 10, cy - 18 + 7 * eyes], fill=colour)
    for side in (0, 560):
        sign = 1 if side == 0 else -1
        flutter = sign * 26 * math.sin(t * 9 + side) * window(t, 4.6, 8.6, .8)
        p.polygon([(side, 0), (side + sign * 120, 0), (side + sign * 58 + flutter, 430),
                   (side + sign * 92 - flutter, 800), (side, 800)], fill=(84, 22, 30))
    img.paste(pane, (260, 500))
    d.rectangle([528, 500, 552, 1300], fill=(5, 3, 8))
    d.rectangle([260, 760, 820, 780], fill=(5, 3, 8))
    d.rectangle([200, 1320, 880, 1370], fill=(3, 2, 5))

    for bx, by, start, side, phase, size in BIRDS:
        a = t - start
        if a <= 0:
            continue
        x = bx + side * 330 * a + 60 * a * a
        y = by - 120 * a - 260 * a * a + 30 * math.sin(a * 5 + phase)
        if -200 < x < W + 200 and y > -200:
            heading = math.atan2(-120 - 520 * a, side * 330 + 120 * a)
            raven(d, x, y, size * (.4 + .6 * min(a, 1.4)), t * 17 + phase, heading, (2, 1, 5))
    return show.camera(img, 1 + .16 * smooth(0, 8, t), cy=920)


sky = wolf.backdrop(.18)
FLOCK = [(rnd.uniform(0, 1), rnd.gauss(0, 120), rnd.uniform(0, 6.3), rnd.uniform(24, 62)) for _ in range(70)]


def flight(t):
    """The flock crosses the moon. t is seconds since the scene start."""
    img = sky.copy()
    d = ImageDraw.Draw(img)
    for lag, spread, phase, size in FLOCK:
        u = t / 3.0 - lag * .75 + .12
        x = -150 + 1400 * u + spread * .5
        y = 1250 - 750 * u + spread + 140 * math.sin(u * 4 + phase * .3)
        raven(d, x, y, size, t * 15 + phase, -.45 + .2 * math.cos(u * 4 + phase * .3))
    return show.camera(img, 1.06, cy=960)


def lake(t):
    """One feather lands, and someone is still in the water."""
    horizon = 1000
    img = wolf.backdrop(0).crop((0, 300, W, 300 + H))
    far = ImageDraw.Draw(img)
    far.rectangle([0, horizon, W, H], fill=(8, 12, 26))
    r = random.Random(13)
    for x in range(-20, W + 40, 34):  # far shore
        h = r.uniform(50, 160)
        far.polygon([(x - 30, horizon), (x, horizon - h), (x + 30, horizon)], fill=(5, 6, 14))
    # Rippling reflection of everything above the horizon.
    mirror = img.crop((0, horizon - 800, W, horizon)).transpose(Image.FLIP_TOP_BOTTOM)
    water = Image.new("RGB", (W, 800))
    for y in range(0, 800, 6):
        dx = int(math.sin(y * .09 + t * 2.4) * (3 + y * .035))
        water.paste(mirror.crop((0, y, W, y + 6)), (dx, y))
    water = Image.blend(water, Image.new("RGB", water.size, (4, 8, 20)), .45)
    img.paste(water, (0, horizon))
    d = ImageDraw.Draw(img)

    land = 2.6
    u = smooth(0, land, t)
    fx = 470 + 170 * math.sin((1 - u) * 7) * (1 - u)
    fy = 240 + 1180 * u
    if t > land:
        fy += math.sin(t * 3) * 5
        for i in range(4):  # ripples
            a = t - land - i * .55
            if 0 < a < 2.4:
                shade = int(190 * (1 - a / 2.4))
                d.ellipse([fx - 40 - 210 * a, fy - 8 - 42 * a, fx + 40 + 210 * a, fy + 8 + 42 * a],
                          outline=(shade // 2 + 20, shade // 2 + 34, shade // 2 + 70), width=4)
    a = .15 + math.sin((1 - u) * 9) * .9 * (1 - u)
    ux, uy = math.cos(a), math.sin(a)
    d.polygon([(fx - ux * 80, fy - uy * 80), (fx - uy * 24, fy + ux * 24),
               (fx + ux * 80, fy + uy * 80), (fx + uy * 17, fy - ux * 17)],
              fill=(10, 7, 20), outline=(178, 165, 215), width=5)
    d.line([(fx - ux * 105, fy - uy * 105), (fx + ux * 75, fy + uy * 75)], fill=(178, 165, 215), width=4)

    # A swimmer surfaces behind the feather.
    rise = smooth(3.4, 5.0, t)
    if rise:
        sx, line = 760, 1270
        swimmer = Image.new("L", (W, H), 0)
        s = ImageDraw.Draw(swimmer)
        top = line - 130 * rise
        s.ellipse([sx - 62, top, sx + 62, top + 150], fill=255)
        s.ellipse([sx - 150, line + 80 - 100 * rise, sx + 150, line + 260 - 100 * rise], fill=255)
        s.rectangle([0, line, W, H], fill=0)
        img.paste(INK, (0, 0), swimmer)
        for i, wd in enumerate((170, 220, 130)):
            y = line + 6 + i * 22
            d.line([(sx - wd * rise, y), (sx + wd * rise, y)], fill=(70, 100, 150), width=4)
        glow = smooth(4.8, 5.3, t)
        if glow:  # not entirely human
            for x in (sx - 24, sx + 24):
                d.ellipse([x - 9, top + 62, x + 9, top + 62 + 12 * glow], fill=(120, 255, 205))
    img.paste((90, 110, 150), (0, 930), fog.crop((int(t * 25) % W, 0, int(t * 25) % W + W, 520))
              .point(lambda v: int(v * .4)))
    return show.camera(img, 1 + .14 * smooth(0, 6, t), cy=1100)


def frame(t):
    if t >= END:
        return show.end_card(t - END, 2, "Low Tide")
    if t < SKY:
        img, start, end = house(t), 0, SKY
    elif t < LAKE:
        img, start, end = flight(t - SKY), SKY, LAKE
    else:
        img, start, end = lake(t - LAKE), LAKE, END
    img = Image.composite(img, black, ImageChops.lighter(vignette, Image.new("L", (W, H), 60)))
    img = Image.blend(black, img, smooth(start, start + .5, t) * (1 - smooth(end - .4, end, t)))
    show.title_card(img, t, 2, "The Window")
    show.captions(img, t, LINES, DURATIONS)
    return img


def soundtrack():
    mix = sound.Mix(SECONDS)
    mix.add(sound.wind(LAKE), 0, .14)
    mix.add(sound.drone(8), 1, .13)
    for at in (2.4, 3.2, 3.9, 4.5):
        mix.add(sound.heartbeat(), at, .5)
    mix.add(sound.growl(2.0), 3.0, .12)
    r = random.Random(2)
    for i in range(130):  # wings
        at = r.uniform(4.6, 12.6)
        mix.add(sound.flap(), at, r.uniform(.08, .26))
    for at, pitch in ((5.1, 640), (5.6, 560), (7.4, 700), (9.3, 600), (11.8, 530), (12.2, 610)):
        mix.add(sound.caw(pitch), at, .2)
    mix.add(sound.water(END - LAKE), LAKE, .14)
    mix.add(sound.drip(), LAKE + 2.6, .45)
    mix.add(sound.drip(), LAKE + 4.9, .25)
    mix.add(sound.drone(SECONDS - END), END, .3)
    return mix, show.narration(mix, LINES)


if __name__ == "__main__":
    mix, DURATIONS = soundtrack()
    print("narration seconds:", [round(x, 2) for x in DURATIONS])
    show.export(Path(__file__).with_name("ep02_the_window.mp4"), SECONDS, frame, mix)
