"""Procedural, seamlessly tiling paper and cardboard textures -> public/tex/*.png"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT = Path(__file__).resolve().parent.parent / "public/tex"; OUT.mkdir(parents=True, exist_ok=True)
N = 512
rng = np.random.default_rng(4)

def noise(sigma):                      # periodic gaussian noise, unit variance
    f = np.fft.fftfreq(N); k = np.exp(-2 * (np.pi * sigma) ** 2 * (f[:, None] ** 2 + f[None] ** 2))
    x = np.fft.ifft2(np.fft.fft2(rng.normal(size=(N, N))) * k).real
    return x / x.std()

def fibres(count, length, lo=60, hi=160):
    im = Image.new("L", (N, N), 0); d = ImageDraw.Draw(im)
    for _ in range(count):
        x, y = rng.uniform(0, N, 2); a = rng.uniform(0, 2 * np.pi); pts = [(x, y)]
        for _ in range(6):
            a += rng.normal() * .5; x += np.cos(a) * length / 6; y += np.sin(a) * length / 6; pts.append((x, y))
        c = int(rng.uniform(lo, hi))
        for ox in (-N, 0, N):
            for oy in (-N, 0, N): d.line([(px + ox, py + oy) for px, py in pts], fill=c, width=1)
    return np.asarray(im.filter(ImageFilter.GaussianBlur(.5)), float) / 255

grain = noise(.7) * .022 + noise(2.2) * .016 + noise(18) * .02 + noise(50) * .018
light, dark = fibres(420, 34), fibres(300, 26)

def save(name, rgb): Image.fromarray(np.clip(rgb * 255, 0, 255).astype("uint8")).save(OUT / f"{name}.png", optimize=True)
def hexrgb(h): return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255

PAPER = dict(navy="#34507c", navydk="#26395c", sky="#2a3c66", skyfar="#3a5080", red="#b8443a", mustard="#d99a34", teal="#3f8a84",
             plum="#77446a", cream="#efe1c2", white="#f4f1ea", grey="#b9b4b0", slate="#5c6577", brick="#a75b43", brickdk="#7d4236",
             green="#3f6249", black="#2a2627", pink="#dc8f80", glow="#ffd27a", stone="#8a8a96", brown="#6b4630", maroon="#5a1f24", umber="#54392c")
for n, h in PAPER.items():
    m = 1 + grain + light * .13 - dark * .13
    save(n, hexrgb(h) * m[..., None])

# kraft cardboard: flutes telegraphing through the liner, plus darker flecks
x = np.arange(N)
flute = np.sin(2 * np.pi * x / 16)[None] * .022 + np.sin(2 * np.pi * x / 16 + .6 + noise(30) * .5) * .014
fleck = fibres(900, 14, 90, 220)
for n, h in dict(kraft="#c69a68", skinA="#d8a878", skinB="#e6bd94", kraftdk="#a87c4e").items():
    m = 1 + grain * 1.2 + flute - fleck * .17 + light * .1
    save(n, hexrgb(h) * m[..., None])

# raw corrugated edge: two liners and a wave, 32px period, 24px tall
W, H = 512, 24; yy, xx = np.mgrid[0:H, 0:W]
im = np.full((H, W), .30)
im[(yy < 4) | (yy >= H - 4)] = .80
wave = H / 2 + 6.5 * np.sin(2 * np.pi * xx / 32); im = np.maximum(im, .88 * np.exp(-((yy - wave) / 2.1) ** 2))
im *= 1 + rng.normal(size=im.shape) * .05
save("edge", im[..., None] * np.array([.86, .67, .45]))

# film grain, neutral grey
g = rng.normal(size=(N, N, 1)) * .10 + .5; save("grain", np.repeat(g, 3, 2))
