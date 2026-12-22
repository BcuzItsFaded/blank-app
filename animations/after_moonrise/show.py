"""Reusable look of the series: titles, captions, camera, end card and export."""
import math
import subprocess
import tempfile
import wave
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

import sound

W, H, FPS = 1080, 1920, 30
SERIES = "AFTER MOONRISE"
FONTS = Path("/usr/share/fonts/truetype")
BOLD = FONTS / "dejavu/DejaVuSerif-Bold.ttf"
ITALIC = FONTS / "liberation/LiberationSerif-Italic.ttf"


def smooth(a, b, t):
    x = min(max((t - a) / (b - a), 0.0), 1.0)
    return x * x * (3 - 2 * x)


def window(t, start, end, ramp=0.4):
    return smooth(start, start + ramp, t) * (1 - smooth(end - ramp, end, t))


def text(img, words, y, size, alpha, font=BOLD, colour=(236, 228, 214)):
    if alpha <= 0:
        return
    layer = Image.new("L", (W, H), 0)
    ImageDraw.Draw(layer).text((W / 2, y), words, font=ImageFont.truetype(str(font), size),
                               fill=int(255 * alpha), anchor="mm", align="center",
                               stroke_width=0, spacing=18)
    shadow = layer.point(lambda v: int(v * 0.8))
    img.paste((0, 0, 0), (4, 5), shadow)
    img.paste(colour, (0, 0), layer)


def camera(img, zoom, dx=0.0, dy=0.0, cy=960):
    cw, ch = W / zoom, H / zoom
    x = min(max((W - cw) / 2 + dx, 0), W - cw)
    y = min(max(cy - ch / 2 + dy, 0), H - ch)
    return img.resize((W, H), Image.BILINEAR, box=(x, y, x + cw, y + ch))


def title_card(img, t, number, name):
    a = window(t, 0.2, 3.0)
    text(img, SERIES, 250, 76, a)
    text(img, f"Episode {number}  ·  {name}", 350, 46, a, ITALIC)


def end_card(t, number, next_name):
    img = Image.new("RGB", (W, H), (4, 2, 6))
    a = smooth(0.2, 0.9, t)
    text(img, SERIES, 780, 76, a)
    text(img, f"Next  ·  Episode {number + 1}", 930, 44, a, ITALIC, (200, 120, 90))
    text(img, next_name, 1030, 72, a)
    return img


def export(out, seconds, frame, mix):
    """frame(t) returns one RGB image; mix is a sound.Mix of the same length."""
    with tempfile.TemporaryDirectory() as tmp:
        wav = str(Path(tmp) / "mix.wav")
        with wave.open(wav, "wb") as f:
            f.setnchannels(1)
            f.setsampwidth(2)
            f.setframerate(sound.SR)
            f.writeframes(mix.pcm())
        ff = subprocess.Popen(
            ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
             "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-i", wav,
             "-c:v", "libx264", "-crf", "20", "-pix_fmt", "yuv420p",
             "-af", "loudnorm=I=-16:TP=-1.5", "-ar", "48000", "-c:a", "aac", "-b:a", "192k",
             "-shortest", "-movflags", "+faststart", str(out)], stdin=subprocess.PIPE)
        for n in range(int(FPS * seconds)):
            ff.stdin.write(frame(n / FPS).tobytes())
        ff.stdin.close()
        if ff.wait():
            raise SystemExit("ffmpeg failed")
    print(out)


def captions(img, t, lines, durations, y=1700):
    """lines is [(start, words)]; durations is the spoken length of each."""
    for (at, words), length in zip(lines, durations):
        text(img, words, y, 54, window(t, at - .1, at + length + .5, .25), ITALIC)


def narration(mix, lines, gain=0.7):
    """Speak every line into the mix and return how long each one lasts."""
    durations = []
    for at, words in lines:
        voice = sound.narrate(words.replace("\n", " "))
        mix.add(voice, at, gain)
        durations.append(len(voice) / sound.SR)
    return durations
