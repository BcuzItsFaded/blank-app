"""Worn-VHS pass over a finished film (picture and sound).
  python3 scripts/vhs.py IN.mp4 OUT.mp4 [cue,cue,...]   cues (seconds) = where the tape tears
  python3 scripts/vhs.py IN.png OUT.png                 a cover
  python3 scripts/vhs.py IN.mp4 OUT.jpg cues --at 9.5,42.8   test frames side by side
"""
import os, subprocess, sys
import cv2, numpy as np
cv2.setNumThreads(1)
W, H, FW, FH, FPS = 540, 960, 1080, 1920, 30
ROW = np.arange(H, dtype=np.float32); COL = np.arange(W, dtype=np.float32)
SCAN = np.where(np.arange(FH) % 4 < 2, 1.03, .93).astype(np.float32)[:, None, None]

def tear(t, cues):
    """0..1: how badly the tape is tracking at time t."""
    k = max(0, 1 - t / float(os.environ.get('VHS_START', .7)))                                        # the tape settling after PLAY
    for c in cues: k = max(k, 1 - abs(t - c - .06) / .22)
    return float(np.clip(k, 0, 1))

def shift(img, dx, dy=0): return cv2.remap(img, COL[None] - dx[:, None].astype(np.float32), np.repeat((ROW + dy)[:, None], W, 1).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)

def frame(bgr, f, cues=(), calm=False):
    r = np.random.default_rng(f * 7919 + 11); t = f / FPS; k = 0 if calm else tear(t, cues)
    a = cv2.cvtColor(cv2.resize(bgr, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255, cv2.COLOR_BGR2YCrCb)
    y, c = a[..., 0], a[..., 1:]
    # luma: soft sideways with the bright ringing edge a VCR adds. colour: smeared and late
    y = cv2.GaussianBlur(y, (0, 0), sigmaX=.9, sigmaY=.35); y = y + .55 * (y - cv2.GaussianBlur(y, (0, 0), sigmaX=2.6, sigmaY=.1))
    c = cv2.GaussianBlur(c, (0, 0), sigmaX=3.6, sigmaY=1.0)
    # line wobble, a slow band drifting up the picture, and the torn strip at the bottom edge
    dx = .35 * r.standard_normal(H) + .8 * np.sin(ROW / 70 + t * 2.1) + .5 * np.sin(ROW / 23 - t * 5)
    pos = H * (1.15 - (t % 9) / 5.5); band = np.exp(-((ROW - pos) / 16) ** 2) * (0 if calm else 1)
    dx += band * (5 + 4 * r.standard_normal(H))
    head = np.clip((ROW - (H - 15)) / 15, 0, 1); dx += head * (26 + 10 * np.sin(t * 9)) + (head > 0) * r.normal(0, 3, H)
    if k:
        n = cv2.GaussianBlur(r.standard_normal((H, 1)).astype(np.float32), (0, 0), 14)[:, 0]; n /= np.abs(n).max()
        dx += k * (34 * n * (np.abs(n) > .35) + r.normal(0, .9, H))
    dy = k * 26 * r.uniform(-1, 1) + .35 * np.sin(t * 6)
    y = shift(y, dx, dy); c = shift(c, dx * 1.05 + 2.6 + 6 * k, dy - 1.5)
    # tape grain, blotchy colour noise, noise in the bad strips, white dropouts
    y = y + .032 * cv2.GaussianBlur(r.standard_normal((H, W)).astype(np.float32), (0, 0), sigmaX=1.1, sigmaY=.4) * 1.5
    c = c + .014 * cv2.GaussianBlur(cv2.resize(r.standard_normal((H // 4, W // 12, 2)).astype(np.float32), (W, H)), (0, 0), 3)
    bad = np.clip(.5 * band + .8 * head + .3 * k * (r.uniform(size=H) > .55), 0, 1).astype(np.float32)[:, None]
    y = y + bad * np.clip(cv2.GaussianBlur(r.standard_normal((H, W)).astype(np.float32), (0, 0), sigmaX=5, sigmaY=.4) * 3 - .3, 0, 1) * .5
    for _ in range(0 if calm else r.poisson(.5 + 9 * k)):
        Y, X, L = r.integers(0, H - 1), r.integers(0, W - 30), r.integers(14, 90); e = min(W, X + L); y[Y, X:e] += np.linspace(.6, .05, e - X)
    # faded stock: milky blacks, rolled-off whites, thin colour with a cool-green cast
    y = np.clip(y, 0, None) * (1.16 + .025 * np.sin(t * 13) * np.sin(t * 3.7)); y = .05 + .93 * y / (1 + .1 * y * y)
    c = (c - .5) * .98 + .5 + np.array([-.006, .004], np.float32)
    o = cv2.cvtColor(np.dstack([y, c]).astype(np.float32), cv2.COLOR_YCrCb2BGR)
    return (np.clip(cv2.resize(o, (FW, FH), interpolation=cv2.INTER_CUBIC) * SCAN, 0, 1) * 255).astype(np.uint8)

def reader(src, a, n): return subprocess.Popen(['ffmpeg', '-v', 'error', '-ss', f'{a / FPS:.5f}', '-i', src, '-frames:v', str(n), '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], stdout=subprocess.PIPE)
def grab(p): b = p.stdout.read(FW * FH * 3); return np.frombuffer(b, np.uint8).reshape(FH, FW, 3) if len(b) == FW * FH * 3 else None

def sound(src, out, cues):
    SR = 44100; x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-af', 'highpass=f=75,lowpass=f=6800,equalizer=f=1800:t=q:w=1:g=2', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], stdout=subprocess.PIPE, check=True).stdout, np.float32).reshape(-1, 2)
    n = len(x); t = np.arange(n) / SR; r = np.random.default_rng(5); w = .0016 * np.sin(2 * np.pi * .55 * t) + .0005 * np.sin(2 * np.pi * 1.7 * t + 1) + .00005 * np.sin(2 * np.pi * 9 * t)  # wow and flutter, seconds
    for c in cues: w -= .012 * np.exp(-((t - c - .1) / .12) ** 2)       # the pitch dips when it tears
    m = np.stack([np.interp(t + w, t, x[:, i]) for i in (0, 1)], 1); mid = m.mean(1, keepdims=True); m = mid + .45 * (m - mid)
    m = np.tanh(1.35 * m) / np.tanh(1.35)
    h = np.diff(r.standard_normal(n + 1)) * .5 + .5 * r.standard_normal(n); h *= .0065 * (1 + .25 * np.sin(2 * np.pi * .3 * t)); h += .003 * np.sin(2 * np.pi * 60 * t) + .0015 * np.sin(2 * np.pi * 180 * t)
    z = r.standard_normal(n)
    for c in (0, *cues): h += z * .035 * np.exp(-((t - c - .1) / .12) ** 2)
    click = lambda at: np.where(t > at, np.exp(-np.clip(t - at, 0, 1) * 60) * np.sin(2 * np.pi * 140 * (t - at)), 0) * .35
    m = (m + (h + click(.03) + click(t[-1] - .12))[:, None]) * .93
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', '-af', f"alimiter=limit={os.environ.get('VHS_PEAK', '0.82')}:level=0", out], input=m.astype(np.float32).tobytes(), check=True)

def part(src, out, a, n, cues):
    p = reader(src, a, n); e = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{FW}x{FH}', '-r', str(FPS), '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'fast', '-crf', '20', '-maxrate', '6500k', '-bufsize', '13M', '-threads', '1', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', out], stdin=subprocess.PIPE)
    for i in range(n):
        g = grab(p); assert g is not None, f'missing frame {a + i}'; e.stdin.write(frame(g, a + i, cues).tobytes())
    e.stdin.close(); assert e.wait() == 0; p.wait()

if __name__ == '__main__':
    src, out = sys.argv[1:3]; cues = [float(v) for v in sys.argv[3].split(',')] if len(sys.argv) > 3 else []
    if src.endswith('.png'): cv2.imwrite(out, frame(cv2.resize(cv2.imread(src), (FW, FH)), 40, calm=True)); sys.exit()
    if '--at' in sys.argv:
        fs = [round(float(v) * FPS) for v in sys.argv[-1].split(',')]; im = [cv2.resize(frame(grab(reader(src, f, 1)), f, cues), (540, 960), interpolation=cv2.INTER_AREA) for f in fs]; cv2.imwrite(out, np.hstack(im)); sys.exit()
    n = int(subprocess.run(['ffprobe', '-v', 'error', '-count_packets', '-select_streams', 'v', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', src], capture_output=True, text=True).stdout.strip().strip(','))
    J = max(1, (os.cpu_count() or 2)); size = -(-n // J); parts = [(f'{out}.{i}.mp4', a, min(size, n - a)) for i, a in enumerate(range(0, n, size))]
    ps = [subprocess.Popen([sys.executable, '-c', f'import sys; sys.path.insert(0, {os.path.dirname(os.path.abspath(__file__))!r}); import vhs; vhs.part({src!r}, {o!r}, {a}, {m}, {cues!r})']) for o, a, m in parts]
    sound(src, out + '.wav', cues); assert not any([p.wait() for p in ps])
    open(out + '.txt', 'w').write(''.join(f"file '{os.path.abspath(o)}'\n" for o, _, _ in parts))
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', out + '.txt', '-i', out + '.wav', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out], check=True)
    for o in [p[0] for p in parts] + [out + '.wav', out + '.txt']: os.remove(o)
