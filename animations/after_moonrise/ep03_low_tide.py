"""Episode 3: Low Tide. Same requirements as episode 1."""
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

SECONDS = 23.0
SURFACE, SHORE, END = 10.0, 14.2, 20.3
LINES = [
    (0.8, "The swimmer only meant\nto stay a minute."),
    (5.2, "But the water keeps\nwhat it touches."),
    (10.6, "Now it comes up\nto feed."),
    (15.2, "So someone on the shore\nkeeps a light on."),
]
INK, lerp = wolf.INK, wolf.lerp
vignette = wolf.radial(2400, .5).crop((660, 240, 1740, 2160))
black = Image.new("RGB", (W, H), (0, 0, 0))
rnd = random.Random(31)


def rgb(a, b, t):
    return tuple(map(int, lerp(a, b, t)))


def tapered(d, points, radii, fill=255):
    """A smooth body: overlapping discs and quads along a chain of points."""
    for (a, ra), (b, rb) in zip(zip(points, radii), zip(points[1:], radii[1:])):
        dx, dy = b[0] - a[0], b[1] - a[1]
        n = math.hypot(dx, dy) or 1
        nx, ny = -dy / n, dx / n
        d.polygon([(a[0] + nx * ra, a[1] + ny * ra), (b[0] + nx * rb, b[1] + ny * rb),
                   (b[0] - nx * rb, b[1] - ny * rb), (a[0] - nx * ra, a[1] - ny * ra)], fill=fill)
        d.ellipse([a[0] - ra, a[1] - ra, a[0] + ra, a[1] + ra], fill=fill)
        d.ellipse([b[0] - rb, b[1] - rb, b[0] + rb, b[1] + rb], fill=fill)


def creature(t):
    """Side view facing right. Returns (mask, eye, lure); t in seconds."""
    m = smooth(2.6, 7.6, t)  # 0 = swimmer, 1 = beast
    fins = smooth(3.4, 6.8, t)
    shake = window(t, 2.4, 7.4) * 8
    speed = lerp(5.5, 3.2, m)
    mask = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(mask)
    cx = 560 - 130 * m + math.sin(t * .8) * 25
    cy = 900 + math.sin(t * 1.3) * 30
    wave = lambda u: math.sin(t * speed - u * 4.5) * (8 + 70 * m * u * u)
    jitter = lambda i: math.sin(t * 39 + i * 2.1) * shake

    # Spine from skull (u=0) to hips/tail tip (u=1).
    length = lerp(250, 760, m)
    front = cx + lerp(120, 250, m)
    radii_h = [48, 28, 62, 56, 46, 40, 44, 46, 34, 20]
    radii_w = [96, 100, 128, 118, 92, 68, 50, 34, 22, 12]
    spine = [(front - length * i / 9, cy + wave(i / 9) + jitter(i)) for i in range(10)]
    radii = lerp(radii_h, radii_w, m)

    # Legs shrink away as the tail takes over.
    keep = 1 - smooth(3.0, 6.2, t)
    hx, hy = spine[-1]
    for s in (-1, 1):
        kick = math.sin(t * 7 + s * 1.6) * 34
        knee = (hx - 150 * keep, hy + (s * 22 + kick * .5) * keep)
        foot = (hx - 310 * keep, hy + (s * 34 + kick) * keep)
        if keep > .02:
            tapered(d, [(hx, hy), knee, foot], [34 * keep + 10, 24 * keep, 13 * keep])
            tapered(d, [foot, (foot[0] - 45 * keep, foot[1] + 16 * keep)], [13 * keep, 6 * keep])

    # Arms stroke, then spread into ragged fins.
    sx, sy = spine[2]
    for s in (-1, 1):
        a = t * 3.2 + (0 if s < 0 else math.pi)
        elbow = lerp((sx + 90 * math.cos(a), sy + 105 * math.sin(a)), (sx - 60, sy + s * 170), fins)
        hand = lerp((elbow[0] + 120 * math.cos(a * 1.0 - .6), elbow[1] + 90 * math.sin(a - .6)),
                    (sx - 190, sy + s * (290 + 26 * math.sin(t * 3))), fins)
        if fins:
            web = [(sx + 40, sy), tuple(elbow), tuple(hand)]
            for i in range(1, 5):
                u = i / 5
                px, py = hand[0] + (sx - 130 - hand[0]) * u, hand[1] + (sy - hand[1]) * u
                web += [(px + 30 * fins, py - s * 30 * fins), (px - 45 * fins, py + s * 30 * fins)]
            web.append((sx - 110, sy))
            d.polygon([lerp((sx, sy), p, fins) for p in web], fill=255)
        tapered(d, [(sx, sy), tuple(elbow), tuple(hand)], [30, 19, 10])

    tapered(d, spine, radii)

    # Fluke and back spines.
    if m > .05:
        tx, ty = spine[-1]
        flap = math.sin(t * speed - 5.6) * 40
        d.polygon([(tx + 40, ty), (tx - 190 * m, ty - 190 * m + flap), (tx - 110 * m, ty + flap * .5),
                   (tx - 190 * m, ty + 190 * m + flap)], fill=255)
    for i in range(1, 8):
        x, y = spine[i]
        h = (150 - 13 * i) * fins
        if h > 4:
            r = radii[i]
            d.polygon([(x + 38, y - r * .8), (x - 70, y - r - h), (x - 46, y - r * .7)], fill=255)

    # Head with a gaping jaw and teeth.
    nx, ny = spine[0]
    gape = 26 + 46 * window(t, 7.4, 9.4)
    jaw = smooth(4.0, 7.0, t)
    if jaw:
        for s in (-1, 1):
            tip = (nx + 210 * jaw, ny + s * (gape if s > 0 else gape * .5) * jaw)
            d.polygon([(nx, ny + s * radii[0] * .95), tip, (nx - 20, ny + s * 8)], fill=255)
            for i in range(1, 6):
                u = i / 6
                bx, by = nx + (tip[0] - nx) * u, ny + s * 8 + (tip[1] - ny - s * 8) * u
                d.polygon([(bx - 9, by), (bx + 3, by - s * 34 * jaw), (bx + 11, by)], fill=255)

    lure = None
    grow = smooth(5.0, 7.4, t)
    if grow:
        pts = []
        for i in range(12):
            u = i / 11 * grow
            pts.append((nx - 20 + 330 * u + 10 * math.sin(t * 2), ny - radii[0] * .7 - 230 * math.sin(u * 2.5)))
        tapered(d, pts, [11 - i * .6 for i in range(12)])
        lure = pts[-1]
    eye = lerp((nx + 14, ny - 8), (nx + 30, ny - 42), m)
    return mask, eye, lure


def glow(img, pos, colour, size, strength):
    if strength > .01:
        g = wolf.radial(size, 1.8).point(lambda v: int(v * strength))
        img.paste(colour, (int(pos[0]) - size // 2, int(pos[1]) - size // 2), g)


ramp = Image.linear_gradient("L").resize((W, H))
BUBBLES = [(rnd.uniform(0, W), rnd.uniform(0, H), rnd.uniform(3, 14), rnd.uniform(60, 200)) for _ in range(90)]


def under(t):
    dark = smooth(2.5, 8.0, t)
    img = Image.composite(Image.new("RGB", (W, H), rgb((3, 16, 26), (2, 5, 12), dark)),
                          Image.new("RGB", (W, H), rgb((62, 150, 160), (16, 70, 96), dark)), ramp)
    rays = Image.new("L", (W // 4, H // 4), 0)
    r = ImageDraw.Draw(rays)
    for i in range(6):
        x = 30 + i * 44 + 14 * math.sin(t * .6 + i * 2)
        r.polygon([(x, -10), (x + 12, -10), (x + 70, 330), (x + 18, 330)], fill=int(60 + 25 * math.sin(t + i)))
    rays = rays.filter(ImageFilter.GaussianBlur(6)).resize((W, H))
    img.paste((170, 230, 220), (0, 0), rays.point(lambda v: int(v * (1 - .7 * dark))))
    glow(img, (540, 930), (110, 210, 200), 1500, .42)

    mask, eye, lure = creature(t)
    img.paste(INK, (0, 0), mask)
    d = ImageDraw.Draw(img)
    for x, y, rad, v in BUBBLES:
        by = (y - t * v) % H
        bx = x + math.sin(t * 2 + y) * 12
        d.ellipse([bx - rad, by - rad, bx + rad, by + rad], outline=(96, 170, 176), width=2)
    lit = smooth(6.4, 7.2, t)
    glow(img, eye, (80, 255, 190), 120, lit)
    if lit:
        d.ellipse([eye[0] - 13, eye[1] - 8 * lit, eye[0] + 13, eye[1] + 8 * lit], fill=(205, 255, 235))
    if lure:
        pulse = .75 + .25 * math.sin(t * 6)
        glow(img, lure, (120, 255, 200), 260, pulse * smooth(6.0, 7.4, t))
        d.ellipse([lure[0] - 14, lure[1] - 14, lure[0] + 14, lure[1] + 14], fill=(215, 255, 235))
    k = window(t, 7.6, 9.4)
    return show.camera(img, 1 + .08 * smooth(0, 9, t) + .03 * k, math.sin(t * 70) * 7 * k,
                       math.cos(t * 83) * 7 * k, cy=930)


night = wolf.backdrop(0).crop((0, 300, W, 300 + H))


def lake(t, horizon=1050):
    img = night.copy()
    d = ImageDraw.Draw(img)
    d.rectangle([0, horizon, W, H], fill=(6, 12, 24))
    for i in range(34):
        y = horizon + 8 + i * i * .75
        half = 300 * (1 - i / 45) + 40 * math.sin(t * 2 + i)
        x = 540 + 30 * math.sin(t * 1.4 + i * .9)
        d.line([(x - half, y), (x + half, y)], fill=rgb((120, 150, 185), (18, 30, 52), i / 33), width=3 + i // 8)
    return img


def surfacing(t):
    """It breaks the surface beside a tiny rowing boat. t is scene time."""
    line = 1230
    img = lake(t)
    rise = smooth(.5, 2.0, t)
    mask = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(mask)
    y = line + 620 - 760 * rise + math.sin(t * 2) * 12
    spine = [(700, y), (620, y + 200), (600, y + 480), (640, y + 760)]
    tapered(d, spine, [150, 190, 230, 240])
    for s in (-1, 1):  # jaws open skyward
        d.polygon([(700 + s * 150, y + 20), (690 + s * (60 + 90 * rise), y - 330), (700 + s * 6, y - 20)], fill=255)
        for i in range(1, 6):
            u = i / 6
            x = 700 + s * 6 + (s * (54 + 90 * rise) - 10) * u
            d.polygon([(x, y - 20 - 300 * u + 24), (x - s * 46, y - 20 - 300 * u), (x, y - 20 - 300 * u - 24)], fill=255)
    for i in range(6):
        sx, sy = 520 - i * 18, y + 90 + i * 95
        d.polygon([(sx, sy), (sx - 170 + i * 12, sy - 90), (sx + 10, sy + 80)], fill=255)
    d.rectangle([0, line, W, H], fill=0)
    img.paste(INK, (0, 0), mask)
    d = ImageDraw.Draw(img)
    if rise > .3 and y + 62 < line:
        for x in (640, 770):
            glow(img, (x, y + 55), (80, 255, 190), 110, rise)
            d.ellipse([x - 14, y + 48, x + 14, y + 62], fill=(205, 255, 235))
    bob = math.sin(t * 3) * 14 + 26 * window(t, .9, 3.0)
    bx, by = 200, line - 6 + bob
    d.polygon([(bx - 110, by - 26), (bx + 110, by - 40), (bx + 72, by + 22), (bx - 76, by + 26)], fill=INK)
    d.ellipse([bx - 24, by - 122, bx + 14, by - 82], fill=INK)
    d.polygon([(bx - 34, by - 30), (bx - 20, by - 88), (bx + 16, by - 84), (bx + 24, by - 30)], fill=INK)
    d.line([(bx + 4, by - 66), (bx + 96, by + 30)], fill=INK, width=9)
    for i in range(7):
        ly = line + 4 + i * 26
        half = (210 + i * 18) * rise
        d.line([(690 - half, ly), (690 + half, ly)], fill=(84, 116, 158), width=4)
    r = random.Random(17)
    for _ in range(150):  # spray
        start = r.uniform(.6, 1.6)
        a = t - start
        x0, vx, vy, rad = r.uniform(480, 920), r.uniform(-260, 260), r.uniform(-900, -250), r.uniform(2, 8)
        py = line + vy * a + 900 * a * a
        if 0 < a < 1.4 and py < line + 20:
            d.ellipse([x0 + vx * a - rad, py - rad, x0 + vx * a + rad, py + rad], fill=(160, 195, 225))
    k = window(t, .8, 2.6)
    return show.camera(img, 1 + .09 * smooth(0, 4, t) + .03 * k, math.sin(t * 60) * 9 * k, 0, cy=1100)


def moth(d, x, y, size, t):
    open_ = .35 + .65 * abs(math.sin(t * 14))
    for s in (-1, 1):
        d.polygon([(x, y), (x + s * size * open_, y - size * .8), (x + s * size * 1.1 * open_, y - size * .1),
                   (x + s * size * .65 * open_, y + size * .55)], fill=INK)
    d.ellipse([x - size * .1, y - size * .45, x + size * .1, y + size * .45], fill=INK)


def shore(t):
    """A keeper waits with a lantern; moths lead to episode 4."""
    img = lake(t, 950)
    lx, ly = 650 + 8 * math.sin(t * 1.7), 1120
    flicker = .88 + .08 * math.sin(t * 13) + .04 * math.sin(t * 31)
    glow(img, (lx, ly), (255, 170, 60), 1300, .8 * flicker)
    d = ImageDraw.Draw(img)
    for x in (170, 290):  # still watching from the water
        if t < 3.6:
            glow(img, (x, 1055), (80, 255, 190), 80, smooth(.6, 1.4, t))
            d.ellipse([x - 10, 1050, x + 10, 1060], fill=(205, 255, 235))
    d.polygon([(0, 1560), (260, 1470), (600, 1420), (W, 1360), (W, H), (0, H)], fill=INK)
    tapered(d, [(880, 960), (875, 1090), (870, 1250)], [50, 74, 62], INK)  # stooped keeper
    d.polygon([(815, 1000), (960, 1040), (985, 1410), (790, 1420)], fill=INK)
    d.ellipse([820, 850, 930, 970], fill=INK)
    d.polygon([(790, 905), (962, 885), (905, 855), (898, 800), (842, 806), (832, 868)], fill=INK)
    for x in (840, 910):
        tapered(d, [(875, 1290), (x, 1405)], [34, 22], INK)
    tapered(d, [(850, 1030), (760, 1070), (lx, ly - 95)], [30, 20, 14], INK)
    d.line([(lx - 46, ly - 55), (lx, ly - 98), (lx + 46, ly - 55)], fill=INK, width=8)
    d.rectangle([lx - 46, ly - 55, lx + 46, ly + 60], fill=(255, int(196 * flicker), 90))
    d.ellipse([lx - 16, ly - 30, lx + 16, ly + 36], fill=(255, 245, 205))
    for x in (lx - 46, lx, lx + 46):
        d.line([(x, ly - 55), (x, ly + 60)], fill=INK, width=8)
    for y, half in ((ly - 58, 58), (ly + 64, 54)):
        d.rectangle([lx - half, y - 9, lx + half, y + 9], fill=INK)
    r = random.Random(23)
    for i in range(14):
        joins = smooth(1.0 + i * .22, 2.2 + i * .22, t)
        if joins:
            a = t * r.uniform(1.5, 3.2) * (1 if i % 2 else -1) + i
            rad, size = r.uniform(100, 300), r.uniform(20, 46)
            sx, sy = (-80 if i % 2 else W + 80), r.uniform(500, 1100)
            moth(d, sx + (lx + rad * math.cos(a) - sx) * joins,
                 sy + (ly + rad * .65 * math.sin(a * 1.3) - sy) * joins, size, t + i * .13)
    return show.camera(img, 1 + .16 * smooth(0, 6, t), cy=1080)


def frame(t):
    if t >= END:
        return show.end_card(t - END, 3, "The Lantern Keeper")
    if t < SURFACE:
        img, start, end = under(t), 0, SURFACE
    elif t < SHORE:
        img, start, end = surfacing(t - SURFACE), SURFACE, SHORE
    else:
        img, start, end = shore(t - SHORE), SHORE, END
    img = Image.composite(img, black, ImageChops.lighter(vignette, Image.new("L", (W, H), 60)))
    img = Image.blend(black, img, smooth(start, start + .4, t) * (1 - smooth(end - .35, end, t)))
    show.title_card(img, t, 3, "Low Tide")
    show.captions(img, t, LINES, DURATIONS)
    return img


def soundtrack():
    mix = sound.Mix(SECONDS)
    mix.add(sound.water(SHORE), 0, .2)
    mix.add(sound.drone(SHORE - 1), 1, .14)
    r = random.Random(6)
    for _ in range(45):  # bubbles
        mix.add(sound.drip(), r.uniform(.2, 9.2), r.uniform(.03, .1))
    for at in (2.8, 3.7, 4.5, 5.2, 5.8, 6.3):
        mix.add(sound.heartbeat(), at, .5)
    for at in (3.4, 4.1, 4.3, 5.5, 6.0):
        mix.add(sound.crack(), at, .2)
    mix.add(sound.deep_call(2.6), 7.4, .5)
    mix.add(sound.splash(), SURFACE + .7, .55)
    mix.add(sound.growl(2.0), SURFACE + 1.3, .2)
    mix.add(sound.wind(END - SHORE), SHORE, .14)
    for i in range(90):  # moth wings
        mix.add(sound.flap(), SHORE + r.uniform(1.4, 5.8), r.uniform(.02, .07))
    mix.add(sound.deep_call(2.4), SHORE + 2.6, .12)
    mix.add(sound.drone(SECONDS - END), END, .3)
    return mix, show.narration(mix, LINES)


if __name__ == "__main__":
    mix, DURATIONS = soundtrack()
    print("narration seconds:", [round(x, 2) for x in DURATIONS])
    show.export(Path(__file__).with_name("ep03_low_tide.mp4"), SECONDS, frame, mix)
