"""Finishing: upscale, bloom, grade, vignette, grain, gate weave, fades, mux -> MP4 (30 fps, each pose held on twos)."""
import sys, os, subprocess, numpy as np, cv2
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
src, out = sys.argv[1], sys.argv[2]; W, H = (1920, 1080) if "--wide" in sys.argv else (1080, 1920); every = int(sys.argv[sys.argv.index("--every") + 1]) if "--every" in sys.argv else 1
opt = lambda k, d: type(d)(sys.argv[sys.argv.index(k) + 1]) if k in sys.argv else d; FPS, POSE = 30, 15; END, DUR, FIN, FOUT, MIX = opt("--end", 34.6), opt("--dur", 36.0), opt("--fadein", .5), opt("--fadeout", 34.0), opt("--mix", f"{ROOT}/audio/mix.wav"); r = np.random.default_rng(4)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); vig = 1 - .34 * np.clip(((xx / W - .5) ** 2 * 1.5 + (yy / H - .5) ** 2 * 1.25) * 2.0, 0, 1) ** 1.2; vig = vig[..., None]
grain = [cv2.GaussianBlur(r.normal(0, 1, (H, W)).astype(np.float32), (0, 0), .75)[..., None] for _ in range(12)]
def look(im, f):
    x = cv2.resize(im, (W, H), interpolation=cv2.INTER_LANCZOS4).astype(np.float32) / 255
    x = np.clip(x + .55 * (x - cv2.GaussianBlur(x, (0, 0), 1.5)), 0, 1)
    s = cv2.resize(x, (W // 4, H // 4), interpolation=cv2.INTER_AREA); hi = np.clip(s - .62, 0, 1) * 1.6; b = cv2.GaussianBlur(hi, (0, 0), 7) * .55 + cv2.GaussianBlur(hi, (0, 0), 28) * .55
    x = 1 - (1 - x) * (1 - np.clip(cv2.resize(b, (W, H)), 0, 1) * .75)
    l = x.mean(-1, keepdims=True); x = x + (1 - l) ** 3 * np.array([.012, .004, -.004], np.float32) + l * (1 - l) * np.array([-.035, .0, .035], np.float32)      # BGR split-tone
    x = l + (x - l) * 1.06; x = x * 1.06; q = np.random.default_rng(f // 2); M = np.float32([[1.004, 0, -.002 * W + q.normal(0, .35)], [0, 1.004, -.002 * H + q.normal(0, .35)]])
    return cv2.warpAffine(x, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT) * vig
ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-i", MIX, "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-maxrate", "14M", "-bufsize", "28M", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-af", "volume=-1.5dB", "-c:a", "aac", "-b:a", "192k", "-t", str(DUR), "-movflags", "+faststart", out], stdin=subprocess.PIPE)
last = None; base = None
for f in range(int(DUR * FPS)):
    t = f / FPS; p = int(t * POSE); p -= p % every
    if t >= END: x = np.zeros((H, W, 3), np.float32)
    else:
        if p != last:
            im = cv2.imread(f"{src}/f{p:04d}.png"); base = look(im, f) if im is not None else base; last = p
        x = base * min(1, t / FIN) * (1 if t < FOUT else max(0, 1 - (t - FOUT) / (END - FOUT)))
    l = x.mean(-1, keepdims=True); x = x + grain[f % 12] * (.010 + .022 * np.sqrt(np.clip(l, 0, 1)) * (1 - .5 * l)) * (1 if t < END else .25)
    ff.stdin.write((np.clip(x, 0, 1) * 255 + .5).astype(np.uint8).tobytes())
ff.stdin.close(); ff.wait(); print("wrote", out)
