"""Season 2, Episode 1: Three Knocks. Same requirements as season 1."""
import math
import random
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

import ep04_the_lantern_keeper as e4  # shared stage and drawing helpers
import show
import sound
from show import H, W, smooth, window

SECONDS = 60.0
ROOM, DOOR, PHONE, WRONG, BEHIND, END = 11.0, 21.5, 33.0, 43.0, 50.5, 57.0
SCENES = [0, ROOM, DOOR, PHONE, WRONG, BEHIND, END]
NARRATOR, ELI = "bm_george", "am_michael"
# (start, speaker, words). "door" is muffled by the wood, "phone" is thin.
LINES = [
    (1.0, "narrator", "Thirty nights ago,\nEli went for a walk."),
    (6.0, "narrator", "He never came home."),
    (11.6, "narrator", "Every night, Nora\nleft a candle burning."),
    (16.6, "narrator", "Tonight, at 3:03,\nsomeone knocked."),
    (22.6, "door", "\"Nora.\nIt's me.\""),
    (26.2, "door", "\"Please, let me in.\nIt's so cold.\""),
    (30.2, "narrator", "She reached for the lock."),
    (36.2, "phone", "\"Nora, listen to me.\""),
    (38.6, "phone", "\"Do not open that door.\""),
    (44.6, "door", "\"Nora...\nwho are you talking to?\""),
    (51.2, "phone", "\"And Nora...\nI'm not outside either.\""),
]
wolf, INK, lerp, low = e4.wolf, e4.INK, e4.lerp, e4.low
tapered, glow, moth, vignette, black, rgb = e4.tapered, e4.glow, e4.moth, e4.vignette, e4.black, low.rgb


def eyes(img, x, y, gap, colour, size, strength):
    if strength > .05:
        d = ImageDraw.Draw(img)
        for s in (-1, 1):
            glow(img, (x + s * gap, y), colour, size * 8, strength * .8)
        for s in (-1, 1):
            d.ellipse([x + s * gap - size, y - size * .6 * strength, x + s * gap + size,
                       y + size * .6 * strength], fill=rgb(colour, (255, 255, 235), .55))


def candle(img, x, y, t, power=1.0):
    d = ImageDraw.Draw(img)
    d.rectangle([x - 22, y, x + 22, y + 130], fill=(188, 170, 140))
    d.ellipse([x - 70, y + 118, x + 70, y + 150], fill=(40, 30, 36))
    if power > .05:
        flick = math.sin(t * 17) * 5 + math.sin(t * 29) * 3
        glow(img, (x, y - 30), (255, 170, 70), 1100, .55 * power + .02 * math.sin(t * 13))
        d = ImageDraw.Draw(img)
        d.polygon([(x, y - 80 * power + flick), (x - 20, y - 22), (x, y - 2), (x + 20, y - 22)], fill=(255, 190, 80))
        d.ellipse([x - 9, y - 36, x + 9, y - 6], fill=(255, 245, 205))


def nora(d, x, y, s, turn=0.0):
    """Head and shoulders in profile facing right, hair in a bun; (x, y) is mid-head."""
    at = lambda u, v: (x + u * s, y + v * s)
    d.polygon([at(u, v) for u, v in ((-30, -92), (20, -88), (58, -56), (66, -18), (92 - turn, 14), (64, 24),
                                     (70, 46), (58, 54), (60, 74), (36, 94), (12, 86), (20, 140),
                                     (110, 200), (150, 620), (-190, 620), (-165, 220), (-58, 150),
                                     (-44, 92), (-84, 40), (-90, -36), (-68, -74))], fill=INK)
    d.ellipse([at(-142, -96), at(-62, -16)], fill=INK)


# ---- scenes ---------------------------------------------------------------

sky = wolf.backdrop(0)


def outside(t):
    """The house, one window lit."""
    img = sky.copy()
    d = ImageDraw.Draw(img)
    d.polygon([(0, 1500), (540, 1330), (W, 1500), (W, H), (0, H)], fill=INK)
    d.rectangle([300, 960, 780, 1400], fill=INK)
    d.polygon([(260, 965), (540, 720), (820, 965)], fill=INK)
    d.rectangle([660, 750, 720, 900], fill=INK)
    flick = .9 + .1 * math.sin(t * 11)
    glow(img, (420, 1120), (255, 170, 70), 560, .5 * flick)
    d = ImageDraw.Draw(img)
    d.rectangle([370, 1060, 470, 1190], fill=rgb((120, 70, 30), (255, 196, 100), flick))
    d.ellipse([398, 1105, 438, 1150], fill=INK)  # someone waiting
    d.polygon([(385, 1190), (400, 1140), (436, 1140), (452, 1190)], fill=INK)
    d.line([(420, 1060), (420, 1190)], fill=INK, width=6)
    d.rectangle([600, 1200, 690, 1400], fill=(16, 10, 18))
    x = 130  # a bare tree
    for a, b, wd in (((x, 1560), (x + 20, 1100), 34), ((x + 14, 1250), (x + 140, 1060), 14),
                     ((x + 20, 1100), (x - 70, 930), 16), ((x + 20, 1100), (x + 90, 900), 14),
                     ((x + 90, 900), (x + 150, 860), 7), ((x - 70, 930), (x - 110, 850), 7)):
        d.line([a, b], fill=INK, width=wd)
    r = random.Random(4)
    for i in range(3):
        a = t * .5 + i * 2
        moth(d, 420 + 90 * math.cos(a), 1020 + 40 * math.sin(a * 2), r.uniform(9, 15), t + i)
    return show.camera(img, 1 + .45 * smooth(1, 11, t), -70 * smooth(1, 11, t), 0, cy=1060)


def room_base(lamp):
    img = Image.new("RGB", (W, H), rgb((8, 6, 14), (26, 17, 26), lamp))
    d = ImageDraw.Draw(img)
    for x in range(30, W, 110):
        d.line([(x, 0), (x, 1500)], fill=rgb((12, 9, 20), (34, 22, 32), lamp), width=22)
    d.rectangle([0, 1500, W, H], fill=(8, 5, 10))
    return img


def room(t):
    """Nora, the candle, thirty tally marks and the clock."""
    img = room_base(1)
    d = ImageDraw.Draw(img)
    d.rectangle([600, 420, 980, 1000], fill=(20, 40, 72), outline=INK, width=24)
    d.ellipse([810, 500, 910, 600], fill=(200, 222, 250))
    d.line([(790, 420), (790, 1000)], fill=INK, width=14)
    d.line([(600, 700), (980, 700)], fill=INK, width=14)
    d.rectangle([90, 330, 470, 680], fill=(176, 160, 134))  # tally sheet
    for i in range(30):
        g, k = divmod(i, 5)
        x, y = 125 + (g % 3) * 112, 370 + (g // 3) * 150
        if i < 29 or t > 2.0:
            if k < 4:
                d.line([(x + k * 20, y), (x + k * 20 - 4, y + 90)], fill=(60, 20, 24), width=8)
            else:
                d.line([(x - 14, y + 68), (x + 76, y + 18)], fill=(60, 20, 24), width=8)
    d.ellipse([430, 120, 660, 350], fill=(186, 172, 150), outline=INK, width=16)
    for a, ln, wd in ((0.0, 62, 14), (math.radians(18 + 1.2 * smooth(5, 5.6, t)), 92, 9)):
        hour = a == 0.0
        ang = math.radians(92) if hour else a
        d.line([(545, 235), (545 + ln * math.sin(ang), 235 - ln * math.cos(ang))], fill=INK, width=wd)
    d.rectangle([0, 1270, W, 1330], fill=(30, 17, 20))
    candle(img, 800, 1140, t)
    d = ImageDraw.Draw(img)
    lift = smooth(5.3, 5.8, t)  # she hears it
    nora(d, 300, 960 - 40 * lift, 1.25)
    eyes(img, 352, 940 - 40 * lift, 0, (255, 230, 180), 9, lift)
    k = sum(window(t, 5.0 + i * .7, 5.35 + i * .7, .08) for i in range(3))
    return show.camera(img, 1 + .12 * smooth(0, 10.5, t), math.sin(t * 90) * 8 * k, 0, cy=900)


def door_scene(t, wrong=0.0, hand=0.0, tilt=0.0):
    """The front door with frosted glass and whatever stands behind it."""
    img = room_base(.6)
    d = ImageDraw.Draw(img)
    d.rectangle([190, 250, 890, 1640], fill=(34, 18, 18), outline=(6, 3, 6), width=26)
    glass = Image.new("RGB", (480, 700), (92, 112, 138))
    glass.paste((180, 200, 220), (-160, -200), wolf.radial(800, 1.2))
    shape = Image.new("L", (480, 700), 0)
    s = ImageDraw.Draw(shape)
    grow = 1 + .28 * wrong
    cx, cy = 240 + 6 * math.sin(t * 1.4), 250 - 90 * wrong
    ang = math.radians(tilt * 62)
    ca, sa = math.cos(ang), math.sin(ang)
    neck = (cx, cy + 100)
    turn = lambda u, v: (neck[0] + u * ca - (v - 100) * sa, neck[1] + u * sa + (v - 100) * ca)
    head = [(math.cos(a) * 84 * grow, math.sin(a) * 100) for a in (i / 20 * math.tau for i in range(20))]
    s.polygon([turn(u, v) for u, v in head], fill=255)
    if wrong > .1:  # ears
        for side in (-1, 1):
            s.polygon([turn(side * 74, -40), turn(side * 108, -100 - 120 * wrong), turn(side * 20, -90)], fill=255)
    s.polygon([(cx - 40, cy + 70), (cx + 40, cy + 70), (cx + 190 * grow, cy + 190), (cx + 220 * grow, 700),
               (cx - 220 * grow, 700), (cx - 190 * grow, cy + 190)], fill=255)
    shape = shape.filter(ImageFilter.GaussianBlur(11 - 3 * wrong))
    glass.paste((10, 10, 20), (0, 0), shape)
    if hand:  # fingers press against the glass, so they stay sharp
        g = ImageDraw.Draw(glass)
        hx, hy = 385, 520 - 60 * hand
        g.ellipse([hx - 46, hy - 52, hx + 46, hy + 52], fill=(8, 6, 14))
        for i, ln in enumerate((95, 130, 122, 92)):
            x = hx - 36 + i * 24
            g.line([(x, hy - 20), (x + (i - 1.5) * 16, hy - 40 - ln * hand * (1 + .8 * wrong))],
                   fill=(8, 6, 14), width=17)
    r = random.Random(1)
    g = ImageDraw.Draw(glass)
    for _ in range(900):  # frost
        x, y = r.uniform(0, 480), r.uniform(0, 700)
        g.point((x, y), fill=(196, 212, 230))
    img.paste(glass, (300, 340))
    e = smooth(.75, 1.0, wrong)
    if e:
        eyes(img, 300 + neck[0] + 100 * sa, 340 + neck[1] - 112 * ca, 36, (255, 190, 30), 14, e)
    d = ImageDraw.Draw(img)
    for y in (340, 690, 1040):
        d.line([(300, y), (780, y)], fill=(16, 8, 10), width=16)
    for x in (300, 540, 780):
        d.line([(x, 340), (x, 1040)], fill=(16, 8, 10), width=16)
    d.rectangle([300, 1130, 780, 1540], outline=(16, 8, 10), width=18)
    d.ellipse([808, 1085, 858, 1135], fill=(150, 116, 60))
    return img


def knocking(t):
    reach = smooth(8.2, 10.8, t)
    img = door_scene(t, hand=window(t, 4.6, 8.4, .8))
    d = ImageDraw.Draw(img)
    d.rectangle([800, 955, 880, 990], fill=(150, 116, 60))  # bolt
    if reach:
        hx, hy = 1180 - 330 * reach, 1500 - 520 * reach
        tapered(d, [(1220, 1760), (hx + 80, hy + 110), (hx, hy)], [90, 46, 30], INK)
        for i, ln in enumerate((70, 92, 82)):
            d.line([(hx, hy - 16 + i * 20), (hx - ln, hy - 46 + i * 24)], fill=INK, width=19)
    k = window(t, .1, .9, .1)
    return show.camera(img, 1 + .14 * smooth(0, 11.5, t), math.sin(t * 80) * 9 * k, 0, cy=850)


def phone(t):
    """The call. She stands with the handset; the door waits behind her."""
    img = door_scene(t).filter(ImageFilter.GaussianBlur(7))
    img = Image.blend(img, black, .35)
    d = ImageDraw.Draw(img)
    ring = 1 - smooth(2.4, 2.9, t)
    if ring > .05:
        shake = math.sin(t * 95) * 9 * (1 if (t % 1.3) < .8 else 0)
        glow(img, (540, 1250), (120, 220, 180), 700, .8)
        d = ImageDraw.Draw(img)
        d.rounded_rectangle([400 + shake, 1100, 680 + shake, 1420], radius=40, fill=INK)
        d.arc([420 + shake, 1020, 660 + shake, 1170], 190, 350, fill=INK, width=44)
        for i in range(9):
            x, y = 470 + (i % 3) * 70 + shake, 1190 + (i // 3) * 64
            d.ellipse([x - 20, y - 20, x + 20, y + 20], fill=(150, 220, 190))
    else:
        pull = smooth(2.6, 3.4, t)
        nora(d, 470, 900 + 120 * (1 - pull), 1.7, turn=8)
        glow(img, (452, 915), (120, 220, 180), 280, .7)
        d = ImageDraw.Draw(img)
        tapered(d, [(720, 1600), (610, 1210), (480, 1010)], [90, 46, 28], INK)
        tapered(d, [(490, 1000), (450, 950), (452, 860)], [34, 26, 34], (34, 60, 62))
        eyes(img, 558, 868, 0, (255, 230, 180), 11, 1)
    return show.camera(img, 1 + .16 * smooth(0, 10, t), cy=1000)


def wrong_thing(t):
    wrong = smooth(2.6, 6.0, t)
    img = door_scene(t, wrong=wrong, hand=smooth(3.8, 5.2, t), tilt=smooth(.9, 2.2, t) * (1 - .6 * smooth(5, 6, t)))
    k = window(t, 5.2, 7.2)
    return show.camera(img, 1.04 + .22 * smooth(0, 7.5, t), math.sin(t * 70) * 10 * k, math.cos(t * 83) * 8 * k, cy=720)


def behind(t):
    """Something that was inside the whole time."""
    out = smooth(4.4, 4.7, t)
    img = room_base(max(.75 - out, 0.05))
    d = ImageDraw.Draw(img)
    d.rectangle([330, 300, 900, 1500], fill=(3, 2, 6), outline=(46, 28, 36), width=20)  # hallway
    rise = smooth(1.0, 4.2, t)
    if rise:
        y = 1330 - 700 * rise
        sway = 10 * math.sin(t * 2)
        shape = (16, 12, 26)
        tapered(d, [(640 + sway, y), (660, y + 220), (650, 1500)], [86, 150, 190], shape)
        for s in (-1, 1):
            d.polygon([(640 + sway + s * 80, y - 20), (640 + sway + s * 130, y - 230), (640 + sway + s * 20, y - 75)],
                      fill=shape)
            tapered(d, [(650 + s * 120, y + 190), (650 + s * 270, y + 470), (650 + s * 210, y + 760)], [56, 30, 24], shape)
            for i in range(4):
                x = 650 + s * 210 + (i - 1.5) * 30
                d.polygon([(x - 13, y + 760), (x + (i - 1.5) * 16, y + 880), (x + 13, y + 760)], fill=shape)
        eyes(img, 640 + sway, y - 5, 34, (255, 190, 30), 16, smooth(2.0, 2.6, t))
        d = ImageDraw.Draw(img)
    candle(img, 150, 1210, t, 1 - out)
    d = ImageDraw.Draw(img)
    nora(d, 250, 1100, 1.35, turn=8)
    tapered(d, [(330, 1420), (350, 1230), (300, 1100)], [60, 34, 24], INK)
    eyes(img, 312, 1080, 0, (255, 230, 180), 10, 1)
    return show.camera(img, 1 + .14 * smooth(0, 6.5, t), cy=920)


def finale(t):
    img = Image.new("RGB", (W, H), (4, 2, 6))
    show.text(img, show.SERIES, 760, 76, smooth(.1, .5, t))
    show.text(img, "Next  ·  Season 2, Episode 2", 910, 44, smooth(.3, .8, t), show.ITALIC, (200, 120, 90))
    show.text(img, "Don't Turn Around", 1020, 78, smooth(.6, 1.2, t))
    return img


DRAW = [outside, room, knocking, phone, wrong_thing, behind]


def frame(t):
    if t >= END:
        return finale(t - END)
    i = max(n for n, start in enumerate(SCENES[:-1]) if t >= start)
    start, end = SCENES[i], SCENES[i + 1]
    img = DRAW[i](t - start)
    img = Image.composite(img, black, ImageChops.lighter(vignette, Image.new("L", (W, H), 60)))
    cut = 0.04 if end == END else .25  # the last scene ends on a hard cut
    img = Image.blend(black, img, smooth(start, start + .25, t) * (1 - smooth(end - cut, end, t)))
    show.text(img, show.SERIES, 250, 76, window(t, .2, 4.6))
    show.text(img, "Season 2  ·  Episode 1  ·  Three Knocks", 350, 40, window(t, .2, 4.6), show.ITALIC)
    show.captions(img, t, [(at, words) for at, _, words in LINES], DURATIONS, y=1760)
    return img


def band(a, low_hz, high_hz):
    spec = np.fft.rfft(a)
    f = np.fft.rfftfreq(len(a), 1 / sound.SR)
    spec[(f < low_hz) | (f > high_hz)] = 0
    out = np.fft.irfft(spec, len(a))
    return out / np.abs(out).max() * .85


def ring():
    t = sound.times(.8)
    a = (np.sin(2 * np.pi * 440 * t) + np.sin(2 * np.pi * 480 * t)) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 20 * t)))
    return sound.fade(a / 2, .02, .05)


def creak():
    t = sound.times(1.1)
    f = 180 + 90 * t + 25 * np.sin(t * 23)
    a = np.sign(np.sin(2 * np.pi * np.cumsum(f) / sound.SR)) * (np.sin(2 * np.pi * 31 * t) > .2)
    return sound.fade(band(a, 200, 2400), .1, .3)


def stinger():
    t = sound.times(2.0)
    a = sum(np.sin(2 * np.pi * f * t) for f in (58, 61, 233, 247, 466)) / 5 + sound.noise(2.0, 500, 4000) * np.exp(-t * 5)
    return sound.fade(a / np.abs(a).max(), .005, 1.2)


def soundtrack():
    mix = sound.Mix(SECONDS)
    mix.add(sound.wind(PHONE), 0, .15)
    mix.add(sound.drone(END - 2), 1, .1)
    tick = sound.knock()[:2400]
    for at in np.arange(ROOM + .3, DOOR, 1.0):
        mix.add(tick, at, .1)
    for i in range(3):
        mix.add(sound.knock(), ROOM + 5.0 + i * .7, .95)
        mix.add(sound.knock(), DOOR + .15 + i * .28, .6)
    for i in range(14):  # heartbeat quickens toward the lock
        mix.add(sound.heartbeat(), DOOR + 4 + 7.4 * (i / 14) ** .8, .3 + i * .02)
    for at in (PHONE + .2, PHONE + 1.5):
        mix.add(ring(), at, .4)
    mix.add(sound.knock(), PHONE + 2.7, .2)  # pick up
    for at in (WRONG + 3.0, WRONG + 3.8, WRONG + 4.6):
        mix.add(sound.crack(), at, .3)
    mix.add(sound.growl(3.4), WRONG + 4.0, .22)
    for i in range(3):
        mix.add(sound.knock(), WRONG + 5.4 + i * .22, .9)
    mix.add(creak(), BEHIND + .7, .2)
    mix.add(sound.growl(2.6), BEHIND + 2.8, .18)
    mix.add(stinger(), END - .35, .75)

    durations = []
    for at, who, words in LINES:
        said = words.replace("\n", " ").strip('"')
        if who == "narrator":
            voice, gain = sound.narrate(said, NARRATOR), .75
        elif who == "door":
            voice, gain = band(sound.narrate(said, ELI, .8), 80, 1500), .8
        else:
            voice, gain = band(sound.narrate(said, ELI, .95), 400, 3000), .7
        mix.add(voice, at, gain)
        durations.append(len(voice) / sound.SR)
    return mix, durations


if __name__ == "__main__":
    mix, DURATIONS = soundtrack()
    for (at, who, words), n in zip(LINES, DURATIONS):
        print(f"{at:5.1f} -> {at + n:5.1f}  {who:8s} {words!r}")
    show.export(Path(__file__).with_name("s2e01_three_knocks.mp4"), SECONDS, frame, mix)
