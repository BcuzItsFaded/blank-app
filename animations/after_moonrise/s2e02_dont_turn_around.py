"""Season 2, Episode 2: Don't Turn Around. Same requirements as season 1."""
import math
import random
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

import s2e01_three_knocks as one  # Nora, the door, the candle and the voices
import show
import sound
from show import H, W, smooth, window

SECONDS = 60.0
CALL, VOICE, LOCK, MIRROR, EMPTY, OPEN, END = 8.0, 17.5, 28.5, 33.5, 45.5, 51.5, 57.0
SCENES = [0, CALL, VOICE, LOCK, MIRROR, EMPTY, OPEN, END]
VOICES = {"narrator": "bm_george", "nora": "bf_emma", "phone": "am_michael", "door": "am_michael",
          "thing": "am_onyx", "eli": "am_michael"}
LINES = [
    (1.0, "narrator", "Something is breathing\non Nora's neck."),
    (5.0, "phone", "\"Don't turn around.\""),
    (8.6, "phone", "\"If you see me like this,\nyou'll scream.\""),
    (12.4, "nora", "\"Then who is\nat the door?\""),
    (15.0, "phone", "\"Not me.\""),
    (18.2, "door", "\"It's lying, Nora.\nAsk me anything.\""),
    (21.8, "nora", "\"What did you say\nwhen you left?\""),
    (25.0, "door", "\"I said I'd be home\nbefore dark.\""),
    (29.0, "narrator", "Those were his\nexact words."),
    (34.3, "narrator", "Then she saw\nthe hall mirror."),
    (38.0, "narrator", "It did not show a monster.\nIt showed Eli."),
    (42.0, "eli", "\"I did come home.\nI just came home wrong.\""),
    (46.2, "narrator", "And at the door,\nthe mirror showed no one."),
    (52.2, "thing", "\"Open up, Nora.\""),
    (55.0, "eli", "\"Run.\""),
]
INK, rgb, glow, tapered = one.INK, one.rgb, one.glow, one.tapered
eyes, candle, nora, door_scene, room_base = one.eyes, one.candle, one.nora, one.door_scene, one.room_base
vignette, black = one.vignette, one.black
FUR = (16, 12, 26)


def beast(img, x, y, s, rise=1.0, look=1.0):
    """The wolf standing upright; (x, y) is the middle of its head."""
    d = ImageDraw.Draw(img)
    at = lambda u, v: (x + u * s, y + v * s)
    tapered(d, [at(0, 0), at(20, 220), at(10, 900)], [86 * s, 150 * s, 190 * s], FUR)
    for k in (-1, 1):
        d.polygon([at(k * 80, -20), at(k * 130, -230 * rise), at(k * 20, -75)], fill=FUR)
        tapered(d, [at(k * 120, 190), at(k * 270, 470), at(k * 210, 760)], [56 * s, 30 * s, 24 * s], FUR)
        for i in range(4):
            u = k * 210 + (i - 1.5) * 30
            d.polygon([at(u - 13, 760), at(u + (i - 1.5) * 16, 880), at(u + 13, 760)], fill=FUR)
    eyes(img, x, y - 5 * s, 34 * s, (255, 190, 30), round(16 * s), look)


def neck(t):
    """Very close: her face, and what is behind it."""
    img = room_base(.55)
    near = smooth(0, 7.5, t)
    breath = math.sin(t * 2.4)
    beast(img, 300 - 30 * (1 - near), 560 + 90 * near + 8 * breath, 1.35)
    candle(img, 960, 1250, t)
    d = ImageDraw.Draw(img)
    nora(d, 560, 1060, 2.0, turn=8)
    eyes(img, 684, 1030, 0, (255, 230, 180), 15, 1 - window(t, 3.3, 3.55, .1))
    puff = max(breath, 0)
    if puff > .1:  # breath clouds by her neck
        cloud = Image.new("L", (W, H), 0)
        c = ImageDraw.Draw(cloud)
        r = random.Random(int(t / 2.618))
        for _ in range(14):
            px, py, rad = 400 + r.uniform(-60, 90), 900 + r.uniform(-30, 110), r.uniform(20, 55)
            c.ellipse([px - rad, py - rad, px + rad, py + rad], fill=int(70 * puff))
        img.paste((170, 180, 200), (0, 0), cloud.filter(ImageFilter.GaussianBlur(22)))
    return show.camera(img, 1 + .18 * near, cy=880)


def call(t):
    img = room_base(.55)
    d = ImageDraw.Draw(img)
    d.rectangle([640, 380, 1000, 1450], fill=(3, 2, 6), outline=(46, 28, 36), width=18)
    beast(img, 330, 640 + 10 * math.sin(t * 2.4), 1.15)
    d = ImageDraw.Draw(img)
    nora(d, 640, 1010, 1.55, turn=8)
    glow(img, (615, 1020), (120, 220, 180), 260, .75)
    d = ImageDraw.Draw(img)
    tapered(d, [(900, 1700), (790, 1330), (650, 1110)], [90, 46, 28], INK)
    tapered(d, [(660, 1100), (618, 1055), (620, 970)], [32, 24, 32], (34, 60, 62))
    eyes(img, 737, 985, 0, (255, 230, 180), 12, 1)
    return show.camera(img, 1.02 + .14 * smooth(0, 9.5, t), cy=930)


def voice(t):
    """The door again, sounding sweet and looking almost right."""
    img = door_scene(t, hand=window(t, .6, 5.5, .8))
    flicker = window(t, 8.7, 9.0, .05)  # for a blink, it is too tall
    if flicker > .5:
        img = door_scene(t, wrong=1.0, hand=1.0)
    d = ImageDraw.Draw(img)
    d.rectangle([800, 955, 880, 990], fill=(150, 116, 60))
    return show.camera(img, 1 + .2 * smooth(0, 11, t), cy=780)


def lock(t):
    img = door_scene(t)
    d = ImageDraw.Draw(img)
    slide = smooth(2.6, 3.4, t)
    d.rectangle([800 + 40 * slide, 955, 880 + 40 * slide, 990], fill=(150, 116, 60))
    reach = smooth(0, 2.4, t)
    hx, hy = 1180 - 320 * reach, 1500 - 510 * reach
    tapered(d, [(1220, 1760), (hx + 80, hy + 110), (hx, hy)], [90, 46, 30], INK)
    for i, ln in enumerate((70, 92, 82)):
        d.line([(hx, hy - 16 + i * 20), (hx - ln, hy - 46 + i * 24)], fill=INK, width=19)
    claw = smooth(3.0, 3.5, t)  # something from behind stops her
    if claw:
        x, y = hx + 40, hy + 40
        tapered(d, [(-150, 1500), (300, 1330), (x - 60, y)], [130, 80, 54], FUR)
        for i in range(4):
            d.polygon([(x - 70, y - 50 + i * 30), (x + 40 + 90 * claw, y - 80 + i * 44),
                       (x - 60, y - 22 + i * 30)], fill=FUR)
    k = window(t, 3.0, 4.2)
    return show.camera(img, 1.08 + .1 * smooth(0, 5, t), math.sin(t * 70) * 12 * k, 0, cy=950)


def looking_glass(t, figure=True, porch=False):
    """The hall mirror: whatever it shows is true."""
    glass = Image.new("RGB", (W, H), (58, 72, 96))
    glow(glass, (540, 800), (170, 195, 225), 1500, .8)
    d = ImageDraw.Draw(glass)
    if porch:  # the open night where someone should be standing
        d.rectangle([260, 420, 820, 1500], fill=(30, 18, 20))
        d.rectangle([330, 500, 750, 1100], fill=(20, 38, 68))
        d.ellipse([610, 560, 710, 660], fill=(214, 232, 255))
        d.polygon([(330, 1100), (330, 940), (470, 990), (750, 930), (750, 1100)], fill=(8, 8, 18))
        for x in (330, 540, 750):
            d.line([(x, 500), (x, 1100)], fill=(16, 8, 10), width=16)
        for y in (500, 800, 1100):
            d.line([(330, y), (750, y)], fill=(16, 8, 10), width=16)
    else:
        show_eli = smooth(3.4, 5.2, t) if figure else 0
        if show_eli:  # Eli, a man, standing where the beast stands
            man = Image.new("L", (W, H), 0)
            m = ImageDraw.Draw(man)
            one_bow = 26 * smooth(8.0, 10.5, t)
            m.ellipse([610, 500 + one_bow, 790, 720 + one_bow], fill=255)
            m.polygon([(660, 690), (742, 690), (754, 790), (890, 870), (930, 1700), (480, 1700),
                       (520, 870), (646, 790)], fill=255)
            glass.paste((18, 18, 32), (0, 0), man.point(lambda v: int(v * show_eli)))
            eyes(glass, 700, 600 + one_bow, 34, (190, 220, 255), 11, show_eli)
        layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        nora(ImageDraw.Draw(layer), 660, 940, 1.55, turn=8)  # drawn, then mirrored
        flipped = layer.transpose(Image.FLIP_LEFT_RIGHT)
        glass.paste(INK, (0, 0), flipped.getchannel("A"))
        eyes(glass, W - 757, 915, 0, (255, 230, 180), 12, 1)
    img = room_base(.45)
    oval = Image.new("L", (W * 2, H * 2), 0)
    ImageDraw.Draw(oval).ellipse([200, 440, 1960, 3100], fill=255)
    img.paste(glass, (0, 0), oval.resize((W, H), Image.LANCZOS))
    d = ImageDraw.Draw(img)
    d.ellipse([92, 212, 988, 1558], outline=(96, 70, 40), width=34)
    d.ellipse([74, 194, 1006, 1576], outline=(48, 32, 20), width=16)
    d.line([(170, 560), (420, 300)], fill=(190, 210, 235), width=8)  # glint
    return img


def mirror(t):
    img = looking_glass(t)
    return show.camera(img, 1 + .2 * smooth(0, 12, t), cy=860)


def empty(t):
    """Mirror: empty porch. Then the real door: somebody."""
    if t < 3.9:
        return show.camera(looking_glass(t, porch=True), 1.05 + .12 * smooth(0, 4, t), cy=800)
    img = door_scene(t)
    return show.camera(img, 1.15, cy=760)


def opening(t):
    swing = smooth(1.0, 3.2, t)
    img = door_scene(t)
    d = ImageDraw.Draw(img)
    if swing:  # the door swings in on nothing but eyes
        gap = int(590 * swing)
        d.rectangle([300 - 110, 250, 300 - 110 + 700, 1640], fill=(1, 0, 3))
        r = random.Random(19)
        for i in range(9):
            x, y, s = r.uniform(260, 800), r.uniform(360, 1100), r.randint(5, 16)
            if t > 2.0 + i * .12:
                eyes(img, x, y + 6 * math.sin(t * 4 + i), s * 2.2, (255, 60, 50), s, 1)
        d = ImageDraw.Draw(img)
        edge = 890 - gap
        if edge > 200:
            d.polygon([(190, 250), (edge, 330), (edge, 1570), (190, 1640)], fill=(34, 18, 18))
    leap = smooth(3.0, 3.7, t)
    if leap:  # Eli puts himself in the way
        beast(img, 1400 - 900 * leap, 900 - 80 * math.sin(math.pi * leap), 1.3, look=0)
        d = ImageDraw.Draw(img)
    k = window(t, 1.0, 5.4)
    return show.camera(img, 1.05 + .1 * smooth(0, 5.5, t), math.sin(t * 73) * 14 * k, math.cos(t * 87) * 11 * k, cy=900)


def finale(t):
    img = Image.new("RGB", (W, H), (4, 2, 6))
    show.text(img, show.SERIES, 760, 76, smooth(.1, .5, t))
    show.text(img, "Next  ·  Season 2, Episode 3", 910, 44, smooth(.3, .8, t), show.ITALIC, (200, 120, 90))
    show.text(img, "What Wore His Voice", 1020, 70, smooth(.6, 1.2, t))
    return img


DRAW = [neck, call, voice, lock, mirror, empty, opening]


def frame(t):
    if t >= END:
        return finale(t - END)
    i = max(n for n, start in enumerate(SCENES[:-1]) if t >= start)
    start, end = SCENES[i], SCENES[i + 1]
    img = DRAW[i](t - start)
    img = Image.composite(img, black, ImageChops.lighter(vignette, Image.new("L", (W, H), 60)))
    cut = .04 if end == END else .2
    img = Image.blend(black, img, smooth(start, start + .2, t) * (1 - smooth(end - cut, end, t)))
    show.text(img, show.SERIES, 160, 70, window(t, .2, 4.4))
    show.text(img, "Season 2  ·  Episode 2  ·  Don't Turn Around", 250, 38, window(t, .2, 4.4), show.ITALIC)
    show.captions(img, t, [(at, words) for at, _, words in LINES], DURATIONS, y=1760)
    return img


def speak(who, words):
    said = words.replace("\n", " ").strip('"')
    a = sound.narrate(said, VOICES[who], .8 if who in ("door", "thing") else .9)
    if who == "phone":
        return one.band(a, 400, 3000), .72
    if who == "door":
        return one.band(a, 80, 2200), .8
    if who == "thing":  # two voices at once, one of them far too low
        slow = sound.narrate(said, VOICES["narrator"], .65)
        n = max(len(a), len(slow))
        both = sum(sound.np.pad(v, (0, n - len(v))) for v in (a, slow))
        return one.band(both, 60, 2500), .85
    return a, .75


def soundtrack():
    mix = sound.Mix(SECONDS)
    r = random.Random(12)
    mix.add(sound.wind(MIRROR), 0, .12)
    mix.add(sound.drone(END - 2), 1, .12)
    for at in sound.np.arange(.4, CALL, 2.618):  # breathing
        mix.add(sound.fade(sound.noise(1.5, 200, 1200), .6, .8), at, .2)
    for i in range(9):
        mix.add(sound.heartbeat(), 1.5 + i * .75, .4)
    mix.add(sound.growl(2.4), CALL + 2.2, .06)
    mix.add(sound.knock(), VOICE + .2, .5)
    mix.add(sound.crack(), VOICE + 8.7, .4)
    mix.add(one.creak(), LOCK + 2.5, .12)
    mix.add(sound.growl(2.0), LOCK + 3.0, .3)
    mix.add(one.stinger(), LOCK + 3.0, .3)
    mix.add(sound.water(8.0), MIRROR, .03)
    for at in (3.4, 4.0, 4.7):  # soft chimes as Eli appears
        mix.add(sound.drip(), MIRROR + at, .18)
    for i in range(3):
        mix.add(sound.knock(), EMPTY + 4.0 + i * .3, .9)
    mix.add(one.creak(), OPEN + 1.0, .35)
    mix.add(sound.wind(6.0), OPEN + 1.0, .3)
    mix.add(sound.growl(3.0), OPEN + 2.6, .3)
    mix.add(sound.howl(2.2), OPEN + 4.0, .14)
    mix.add(one.stinger(), OPEN + 3.0, .5)
    mix.add(one.stinger(), END - .3, .6)

    durations = []
    for at, who, words in LINES:
        a, gain = speak(who, words)
        mix.add(a, at, gain)
        durations.append(len(a) / sound.SR)
    return mix, durations


if __name__ == "__main__":
    mix, DURATIONS = soundtrack()
    for (at, who, words), n in zip(LINES, DURATIONS):
        print(f"{at:5.1f} -> {at + n:5.1f}  {who:8s} {words!r}")
    show.export(Path(__file__).with_name("s2e02_dont_turn_around.mp4"), SECONDS, frame, mix)
