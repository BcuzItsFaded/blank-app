"""Episode 1: The Walk Home.

Needs: pip install kokoro-onnx pillow numpy, ffmpeg, and the Kokoro model files
(kokoro-v1.0.onnx, voices-v1.0.bin) in ./models or in $KOKORO_DIR.
"""
import math
import random
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

sys.path.insert(0, str(Path(__file__).parent.parent / "werewolf"))
import render as wolf  # noqa: E402  (stage and creature)
import show  # noqa: E402
import sound  # noqa: E402
from show import H, W, smooth, window  # noqa: E402

SECONDS = 20.5
START, CUT, END = 2.5, 13.2, 17.8  # creature clock offset, window scene, end card
LINES = [  # (starts at, spoken and captioned text)
    (0.7, "He said he'd be home\nbefore dark."),
    (14.3, "He didn't know\nsomeone was watching."),
]

cold, blood, fog = wolf.backdrop(0), wolf.backdrop(1), wolf.fog_layer()
vignette = wolf.radial(2400, .5).crop((660, 240, 1740, 2160))
black = Image.new("RGB", (W, H), (0, 0, 0))


def cloud_layer():
    r = random.Random(21)
    c = Image.new("L", (W * 2, 700), 0)
    d = ImageDraw.Draw(c)
    for _ in range(16):
        x, y, s = r.uniform(0, W), r.uniform(200, 500), r.uniform(80, 220)
        for ox in (0, W):
            d.ellipse([x + ox - s * 2, y - s * .22, x + ox + s * 2, y + s * .22], fill=r.randint(50, 110))
    return c.filter(ImageFilter.GaussianBlur(30))


clouds = cloud_layer()


def forest(t):
    c = min(max(t - START, 0), 10.5)  # creature clock
    img = Image.blend(cold, blood, smooth(2.0, 7.5, c))
    off = int(t * 28) % W
    img.paste((12, 10, 24), (0, 420), clouds.crop((off, 0, off + W, 700)))
    mask, eye = wolf.creature(c)
    halo = mask.resize((W // 4, H // 4)).filter(ImageFilter.GaussianBlur(7)).resize((W, H))
    tint = tuple(map(int, wolf.lerp((150, 200, 255), (255, 110, 60), smooth(2, 7.5, c))))
    img.paste(tint, (0, 0), halo.point(lambda v: int(v * .55)))
    img.paste(wolf.INK, (0, 0), mask)

    blink = 1 - window(c, 7.0, 7.3, .12)
    glow = smooth(5.4, 6.2, c) * blink
    if glow > 0.05:
        g = wolf.radial(110, 1.8).point(lambda v: int(v * glow))
        img.paste((255, 190, 30), (int(eye[0]) - 55, int(eye[1]) - 55), g)
        ImageDraw.Draw(img).ellipse([eye[0] - 10, eye[1] - 5 * blink, eye[0] + 10, eye[1] + 5 * blink],
                                    fill=(255, 244, 170))
    for y, speed, col in ((1400, 22, (130, 130, 165)), (1540, -35, (100, 90, 125))):
        o = int(t * speed) % W
        img.paste(col, (0, y), fog.crop((o, 0, o + W, 520)).point(lambda v: int(v * .5)))

    k = window(c, 8.1, 9.6)
    zoom = 1 + .10 * smooth(2.5, 10, t) + .035 * k
    return show.camera(img, zoom, math.sin(t * 70) * 6 * k, math.cos(t * 83) * 6 * k, cy=1060)


def house(t):
    """The sting: a neighbour at a lit window. t is seconds since the cut."""
    img = Image.new("RGB", (W, H), (10, 7, 16))
    d = ImageDraw.Draw(img)
    for y in range(0, H, 74):
        d.line([(0, y), (W, y)], fill=(17, 12, 24), width=5)
    spill = wolf.radial(1800, 1.5).point(lambda v: int(v * .5))
    img.paste((230, 140, 50), (540 - 900, 900 - 900), spill)
    d.rectangle([236, 476, 844, 1324], fill=(5, 3, 8))
    pane = Image.new("RGB", (560, 800), (232, 160, 66))
    pane.paste((255, 214, 130), (280 - 420, 300 - 420), wolf.radial(840, 1.3))
    p = ImageDraw.Draw(pane)
    # Watcher: leans closer, then lifts a hand to the glass.
    lean, hand = smooth(0.3, 2.0, t), smooth(1.6, 2.6, t)
    cx, cy, s = 280, 420 - 30 * lean, 1 + .12 * lean
    p.ellipse([cx - 78 * s, cy - 100 * s, cx + 78 * s, cy + 88 * s], fill=wolf.INK)
    p.polygon([(cx - 40, cy + 50), (cx + 40, cy + 50), (cx + 52 * s, cy + 140),
               (cx + 190 * s, cy + 200), (cx + 230 * s, 800), (cx - 230 * s, 800),
               (cx - 190 * s, cy + 200), (cx - 52 * s, cy + 140)], fill=wolf.INK)
    hx, hy = 455, 780 - 270 * hand
    p.line([(470, 800), (hx, hy)], fill=wolf.INK, width=62)
    p.ellipse([hx - 40, hy - 48, hx + 40, hy + 40], fill=wolf.INK)
    for i, length in enumerate((66, 84, 80, 62)):
        x = hx - 30 + i * 20
        p.line([(x, hy - 20), (x + (i - 1.5) * 9, hy - 20 - length)], fill=wolf.INK, width=17)
    blink = 1 - window(t, 2.8, 3.05, .1)
    if t > 2.2 and blink > .2:  # eyes catch the light
        for x in (cx - 30, cx + 30):
            p.ellipse([x - 9, cy - 12 - 6 * blink, x + 9, cy - 12 + 6 * blink], fill=(255, 250, 215))
    for side in (0, 560):  # curtains
        sign = 1 if side == 0 else -1
        p.polygon([(side, 0), (side + sign * 120, 0), (side + sign * 58, 430),
                   (side + sign * 92, 800), (side, 800)], fill=(84, 22, 30))
    img.paste(pane, (260, 500))
    d.rectangle([528, 500, 552, 1300], fill=(5, 3, 8))
    d.rectangle([260, 760, 820, 780], fill=(5, 3, 8))
    d.rectangle([200, 1320, 880, 1370], fill=(3, 2, 5))
    img.paste(pane, (260, 500))
    d.rectangle([528, 500, 552, 1300], fill=(5, 3, 8))
    d.rectangle([260, 760, 820, 780], fill=(5, 3, 8))
    d.rectangle([200, 1320, 880, 1370], fill=(3, 2, 5))
    # A black feather drifts past: the thread into episode 2.
    u = smooth(1.2, 4.6, t)
    if u:
        fx, fy = 800 - 420 * u + 90 * math.sin(u * 9), 200 + 1250 * u
        a = math.sin(u * 9 + 1) * .9 + .5
        ux, uy = math.cos(a), math.sin(a)
        d.polygon([(fx - ux * 75, fy - uy * 75), (fx - uy * 22, fy + ux * 22),
                   (fx + ux * 75, fy + uy * 75), (fx + uy * 16, fy - ux * 16)], fill=(1, 0, 3))
        d.line([(fx - ux * 100, fy - uy * 100), (fx + ux * 70, fy + uy * 70)], fill=(60, 50, 80), width=4)
    return show.camera(img, 1 + .14 * smooth(0, 4.6, t), cy=900)


def frame(t):
    if t >= END:
        return show.end_card(t - END, 1, "The Window")
    img = forest(t) if t < CUT else house(t - CUT)
    img = Image.composite(img, black, ImageChops.lighter(vignette, Image.new("L", (W, H), 60)))
    level = smooth(0, 1.0, t) * (1 - window(t, CUT - .35, CUT + .35, .35)) * (1 - smooth(END - .5, END, t))
    img = Image.blend(black, img, level)
    show.title_card(img, t, 1, "The Walk Home")
    for (at, words), length in zip(LINES, DURATIONS):
        show.text(img, words, 1700, 54, window(t, at - .1, at + length + .5, .25), show.ITALIC)
    return img


def soundtrack():
    mix = sound.Mix(SECONDS)
    mix.add(sound.wind(SECONDS), 0, .16)
    mix.add(sound.drone(CUT - 1), 1, .12)
    for at in (4.2, 5.2, 6.1, 6.9, 7.6, 8.2, 8.75):
        mix.add(sound.heartbeat(), at, .55)
    for at in (5.0, 5.5, 6.3, 6.5, 7.2, 7.8, 7.95, 8.6):
        mix.add(sound.crack(), at, .32)
    mix.add(sound.growl(2.8), 7.6, .28)
    mix.add(sound.howl(), START + 8.0, .5)
    for at in (CUT + 2.55, CUT + 2.9):
        mix.add(sound.knock(), at, .3)
    mix.add(sound.drone(SECONDS - END), END, .3)
    voices = [sound.narrate(words.replace("\n", " ")) for _, words in LINES]
    for (at, _), v in zip(LINES, voices):
        mix.add(v, at, .7)
    return mix, [len(v) / sound.SR for v in voices]


if __name__ == "__main__":
    mix, DURATIONS = soundtrack()
    print("narration seconds:", [round(x, 2) for x in DURATIONS])
    show.export(Path(__file__).with_name("ep01_the_walk_home.mp4"), SECONDS, frame, mix)
