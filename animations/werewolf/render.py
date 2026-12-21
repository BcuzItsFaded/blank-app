"""Shadow silhouette animation: a human slowly turns into a werewolf.

Usage: python render.py   (needs Pillow and ffmpeg)
"""
import math
import random
import subprocess
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

W, H, FPS, SECONDS = 1080, 1920, 30, 10
SS = 2  # supersampling for smooth edges
INK = (6, 4, 10)
OUT = Path(__file__).with_name("werewolf.mp4")


def smooth(a, b, t):
    x = min(max((t - a) / (b - a), 0.0), 1.0)
    return x * x * (3 - 2 * x)


def lerp(a, b, t):
    if isinstance(a, (tuple, list)):
        return [lerp(x, y, t) for x, y in zip(a, b)]
    return a + (b - a) * t


# Side view facing right. Each joint is (x, y, radius).
HUMAN = dict(
    neck=(540, 850, 30), chest=(535, 960, 70), waist=(530, 1100, 52), hip=(528, 1200, 62),
    sh=(530, 920, 48), elbow_f=(565, 1070, 26), hand_f=(580, 1210, 17),
    elbow_b=(495, 1070, 26), hand_b=(485, 1205, 17),
    knee_f=(560, 1390, 34), ankle_f=(565, 1585, 19), toe_f=(625, 1600, 14),
    knee_b=(505, 1390, 34), ankle_b=(480, 1585, 19), toe_b=(535, 1600, 14),
)
# Halfway: doubled over in pain.
HUNCH = dict(
    neck=(665, 985, 40), chest=(560, 1015, 100), waist=(480, 1130, 62), hip=(445, 1240, 72),
    sh=(585, 1010, 66), elbow_f=(690, 1140, 34), hand_f=(640, 1285, 24),
    elbow_b=(470, 1175, 34), hand_b=(550, 1290, 24),
    knee_f=(600, 1370, 45), ankle_f=(520, 1530, 24), toe_f=(620, 1600, 18),
    knee_b=(510, 1400, 45), ankle_b=(395, 1525, 24), toe_b=(480, 1600, 18),
)
# Full beast: huge chest, digitigrade legs, head thrown back.
WOLF = dict(
    neck=(625, 790, 68), chest=(545, 905, 140), waist=(465, 1085, 66), hip=(435, 1200, 90),
    sh=(560, 885, 92), elbow_f=(710, 1040, 48), hand_f=(775, 1220, 34),
    elbow_b=(385, 1010, 48), hand_b=(315, 1185, 34),
    knee_f=(610, 1340, 60), ankle_f=(495, 1490, 27), toe_f=(625, 1600, 23),
    knee_b=(485, 1360, 60), ankle_b=(320, 1475, 27), toe_b=(415, 1600, 23),
)

# Head outlines relative to the skull centre; same point count so they morph.
HEAD_HUMAN = [(-46, 30), (-56, -5), (-48, -40), (-30, -58), (-8, -64), (10, -62), (28, -54),
              (42, -40), (50, -18), (54, -4), (66, 12), (54, 18), (52, 30), (48, 36),
              (50, 46), (40, 58), (14, 56), (-14, 46)]
HEAD_WOLF = [(-72, 45), (-80, -5), (-92, -135), (-40, -70), (-18, -66), (-18, -150), (20, -62),
             (48, -46), (90, -36), (150, -34), (182, -28), (178, -4), (100, 0), (92, 10),
             (150, 34), (135, 54), (50, 52), (-10, 68)]


def pose(t):
    a, b = smooth(2.0, 4.6, t), smooth(4.6, 7.4, t)
    p = {k: lerp(lerp(HUMAN[k], HUNCH[k], a), WOLF[k], b) for k in HUMAN}
    # Convulsions while changing, slow breathing otherwise.
    shake = smooth(1.8, 3.0, t) * (1 - smooth(6.6, 7.4, t))
    breath = math.sin(t * 2.6) * 5
    for i, (k, j) in enumerate(p.items()):
        if k.startswith(("ankle", "toe")):
            continue
        j[0] += math.sin(t * 37 + i * 1.7) * 7 * shake
        j[1] += math.cos(t * 31 + i * 2.3) * 5 * shake - breath * (0.3 if "knee" in k else 1)
    return p


def S(pts):
    return [(x * SS, y * SS) for x, y in pts]


def disc(d, c, r):
    d.ellipse([(c[0] - r) * SS, (c[1] - r) * SS, (c[0] + r) * SS, (c[1] + r) * SS], fill=255)


def limb(d, a, b):
    dx, dy = b[0] - a[0], b[1] - a[1]
    n = math.hypot(dx, dy) or 1
    nx, ny = -dy / n, dx / n
    d.polygon(S([(a[0] + nx * a[2], a[1] + ny * a[2]), (b[0] + nx * b[2], b[1] + ny * b[2]),
                 (b[0] - nx * b[2], b[1] - ny * b[2]), (a[0] - nx * a[2], a[1] - ny * a[2])]), fill=255)
    disc(d, a, a[2])
    disc(d, b, b[2])


def spike(d, base, angle, length, width):
    ux, uy = math.cos(angle), math.sin(angle)
    x, y = base
    d.polygon(S([(x - uy * width, y + ux * width), (x + ux * length, y + uy * length),
                 (x + uy * width, y - ux * width)]), fill=255)


def creature(t):
    """Return the silhouette mask and the eye position."""
    p = pose(t)
    m = Image.new("L", (W * SS, H * SS), 0)
    d = ImageDraw.Draw(m)
    for side in ("b", "f"):
        for a, b in (("hip", "knee"), ("knee", "ankle"), ("ankle", "toe")):
            limb(d, p[a] if a == "hip" else p[f"{a}_{side}"], p[f"{b}_{side}"])
        limb(d, p["sh"], p[f"elbow_{side}"])
        limb(d, p[f"elbow_{side}"], p[f"hand_{side}"])
    for a, b in (("neck", "chest"), ("chest", "waist"), ("waist", "hip"), ("sh", "chest")):
        limb(d, p[a], p[b])

    # Head: lifts to howl near the end.
    w = smooth(3.6, 6.6, t)
    howl = smooth(7.7, 8.5, t)
    nx, ny = p["neck"][:2]
    cx = nx + lerp(8, 55, w) - 20 * howl
    cy = ny + lerp(-75, -55, w) - 25 * howl
    tilt = math.radians(lerp(12 * smooth(2, 3.5, t) * (1 - w), -48, howl))
    ca, sa = math.cos(tilt), math.sin(tilt)
    place = lambda x, y: (cx + x * ca - y * sa, cy + x * sa + y * ca)
    head = [place(*lerp(h, v, w)) for h, v in zip(HEAD_HUMAN, HEAD_WOLF)]
    d.polygon(S(head), fill=255)
    limb(d, p["neck"], (cx, cy, lerp(24, 55, w)))

    # Claws.
    claw = smooth(3.8, 6.4, t)
    if claw:
        for side in ("f", "b"):
            hx, hy, hr = p[f"hand_{side}"]
            ex, ey, _ = p[f"elbow_{side}"]
            base = math.atan2(hy - ey, hx - ex)
            for i in range(-2, 2):
                a = base + i * 0.38
                spike(d, (hx + math.cos(a) * hr * .6, hy + math.sin(a) * hr * .6), a, 72 * claw, 9 * claw)
            tx, ty, _ = p[f"toe_{side}"]
            for i in range(3):
                spike(d, (tx, ty - i * 6), 0.35 - i * 0.2, 45 * claw, 8 * claw)

    # Tail.
    tail = smooth(4.8, 7.4, t)
    if tail:
        x, y = p["hip"][0] - 50, p["hip"][1] - 20
        for i in range(24):
            u = i / 23
            px = x - 260 * u * tail
            py = y + (150 * math.sin(u * 2.4) - 40 * u) * tail + math.sin(t * 3 - u * 3) * 18 * u
            r = (22 + 34 * math.sin(math.pi * u * .9)) * tail * (1 - u * .5)
            disc(d, (px, py), r)
            if i % 2 == 0:
                spike(d, (px, py), math.pi * .8 + math.sin(i) * .3, r * 1.8, r * .6)

    # Fur bristling along back, mane and forearms.
    fur = smooth(4.2, 7.0, t)
    if fur:
        rng = random.Random(7)
        runs = [("neck", "chest", math.pi * 1.12, 26), ("chest", "waist", math.pi * .98, 18),
                ("waist", "hip", math.pi * .95, 10), ("elbow_b", "hand_b", math.pi * .85, 9),
                ("elbow_f", "hand_f", math.pi * .25, 8), ("hip", "knee_b", math.pi * .9, 9)]
        for a, b, ang, n in runs:
            for i in range(n):
                u = i / n
                x, y, r = lerp(p[a], p[b], u)
                an = ang + rng.uniform(-.25, .25) + math.sin(t * 4 + i) * .05
                base = (x + math.cos(an) * r * .8, y + math.sin(an) * r * .8)
                spike(d, base, an + .35, rng.uniform(30, 68) * fur, 14 * fur)
        for i in range(9):  # cheek and chin ruff
            spike(d, place(-55 + i * 9, 35 + i * 3), tilt + math.pi * (.82 - i * .04), 70 * fur, 15 * fur)

    eye = place(*lerp((34, -10), (55, -22), w))
    return m.resize((W, H), Image.LANCZOS), eye


def radial(size, inner):
    g = Image.radial_gradient("L").resize((size, size))
    return g.point(lambda v: int(max(0, 1 - v / 128) ** inner * 255))


def backdrop(mood):
    """Sky, moon, hills and trees. mood: 0 = cold blue night, 1 = blood moon."""
    top = lerp((5, 8, 24), (20, 3, 10), mood)
    bottom = lerp((34, 62, 100), (120, 24, 22), mood)
    ramp = Image.linear_gradient("L").resize((W, H))
    img = Image.composite(Image.new("RGB", (W, H), tuple(map(int, bottom))),
                          Image.new("RGB", (W, H), tuple(map(int, top))), ramp)
    moon = tuple(map(int, lerp((200, 228, 255), (255, 128, 72), mood)))
    mx, my = 540, 820
    for size, k in ((1900, .45), (1000, .65)):
        g = radial(size, 1.6).point(lambda v: int(v * k))
        img.paste(moon, (mx - size // 2, my - size // 2), g)
    disk = Image.new("L", (W * SS, H * SS), 0)
    disc(ImageDraw.Draw(disk), (mx, my), 370)
    img.paste(moon, (0, 0), disk.resize((W, H), Image.LANCZOS))
    craters = Image.new("L", (W, H), 0)
    cd = ImageDraw.Draw(craters)
    for x, y, r in ((400, 650, 70), (660, 700, 45), (690, 940, 90), (420, 960, 40), (540, 590, 30)):
        cd.ellipse([x - r, y - r, x + r, y + r], fill=38)
    shade = tuple(int(c * .55) for c in moon)
    img.paste(shade, (0, 0), craters.filter(ImageFilter.GaussianBlur(14)))

    d = ImageDraw.Draw(img)
    rng = random.Random(3)
    hill = [(x, 1500 + 45 * math.sin(x / 170)) for x in range(0, W + 40, 40)]
    d.polygon(hill + [(W, H), (0, H)], fill=(14, 9, 20))
    for x0, x1 in ((-40, 250), (850, 1120)):
        for _ in range(9):
            x, h = rng.uniform(x0, x1), rng.uniform(420, 900)
            base = 1600
            d.rectangle([x - 6, base - h * .3, x + 6, base], fill=(9, 6, 14))
            for i in range(9):
                y = base - h + i * h * .09
                wd = 14 + i * 11
                d.polygon([(x, y - 60), (x - wd, y + 55), (x + wd, y + 55)], fill=(9, 6, 14))
    ground = [(0, 1615), (200, 1598), (540, 1602), (820, 1594), (W, 1620), (W, H), (0, H)]
    d.polygon(ground, fill=INK)
    for _ in range(420):
        x = rng.uniform(0, W)
        d.polygon([(x - 4, 1620), (x + rng.uniform(-10, 10), 1600 - rng.uniform(5, 34)), (x + 4, 1620)], fill=INK)
    return img


def fog_layer():
    rng = random.Random(11)
    f = Image.new("L", (W * 2, 520), 0)
    d = ImageDraw.Draw(f)
    for _ in range(70):
        x, y, r = rng.uniform(0, W), rng.uniform(160, 380), rng.uniform(60, 180)
        for ox in (0, W):  # tile horizontally
            d.ellipse([x + ox - r * 1.8, y - r * .4, x + ox + r * 1.8, y + r * .4], fill=rng.randint(35, 85))
    return f.filter(ImageFilter.GaussianBlur(40))


def main():
    cold, blood = backdrop(0), backdrop(1)
    fog = fog_layer()
    vignette = radial(2400, .5).crop((660, 240, 1740, 2160))
    black = Image.new("RGB", (W, H), (0, 0, 0))
    ff = subprocess.Popen(
        ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
         "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-crf", "20",
         "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(OUT)], stdin=subprocess.PIPE)
    for n in range(FPS * SECONDS):
        t = n / FPS
        img = Image.blend(cold, blood, smooth(2.0, 7.5, t))
        mask, eye = creature(t)
        # Backlight halo around the figure.
        halo = mask.resize((W // 4, H // 4)).filter(ImageFilter.GaussianBlur(7)).resize((W, H))
        tint = tuple(map(int, lerp((150, 200, 255), (255, 110, 60), smooth(2, 7.5, t))))
        img.paste(tint, (0, 0), halo.point(lambda v: int(v * .55)))
        img.paste(INK, (0, 0), mask)

        glow = smooth(5.4, 6.2, t)
        if glow:
            g = radial(110, 1.8).point(lambda v: int(v * glow))
            img.paste((255, 190, 30), (int(eye[0]) - 55, int(eye[1]) - 55), g)
            ImageDraw.Draw(img).ellipse([eye[0] - 10, eye[1] - 5, eye[0] + 10, eye[1] + 5],
                                        fill=tuple(map(int, lerp(INK, (255, 244, 170), glow))))
        for y, speed, col in ((1330, 22, (130, 130, 165)), (1500, -35, (100, 90, 125))):
            off = int(t * speed) % W
            img.paste(col, (0, y), fog.crop((off, 0, off + W, 520)).point(lambda v: int(v * .65)))

        # Howl shudders the frame.
        k = smooth(8.1, 8.5, t) * (1 - smooth(9.0, 9.6, t))
        if k:
            z = 1 + .035 * k
            dx, dy = math.sin(t * 70) * 6 * k, math.cos(t * 83) * 6 * k
            cw, ch = W / z, H / z
            x0, y0 = (W - cw) / 2 + dx, (H - ch) / 2 + dy
            img = img.resize((W, H), Image.BILINEAR, box=(max(x0, 0), max(y0, 0), min(x0 + cw, W), min(y0 + ch, H)))
        img = Image.composite(img, black, ImageChops.lighter(vignette, Image.new("L", (W, H), 60)))
        fade = smooth(0, .8, t) * (1 - smooth(9.5, 10, t))
        if fade < 1:
            img = Image.blend(black, img, fade)
        ff.stdin.write(img.tobytes())
    ff.stdin.close()
    if ff.wait():
        raise SystemExit("ffmpeg failed")
    print(OUT)


if __name__ == "__main__":
    main()
