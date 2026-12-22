"""Contact sheets for review. looks.py OUT_PREFIX a1:.4,.85 a2 12.5 ...  (shot ids with fractions, or seconds).  3 browsers in parallel, 9 frames a sheet."""
import json, os, re, subprocess, sys, glob
from PIL import Image, ImageDraw, ImageFont
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); S = "/tmp/claude-0/s/718547039315/scratchpad"
rep = {r["id"]: r for r in json.load(open(f"{R}/build/report.json"))}
ts = []
for a in sys.argv[2:]:
    m = re.match(r"(a\d+)(?::(.*))?$", a)
    if m:
        r = rep[m[1]]
        for f in (m[2] or ".4,.85").split(","): ts.append((round(r["start"] + r["dur"] * float(f), 2), f"{m[1]} {float(f):.2f}"))
    else: ts.append((float(a), ""))
def run(k):
    part = ts[k::3]
    if not part: return None
    d = f"{S}/lk{k}"
    return subprocess.Popen(["npx", "hyperframes", "snapshot", "--no-end", "--keep", "--out", d, "--at", ",".join(str(t) for t, _ in part)], cwd=R, stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
for k in range(3): subprocess.run(["rm", "-rf", f"{S}/lk{k}"])
for k, p in [(k, run(k)) for k in range(3)]:
    if p:
        o = p.communicate()[0].decode()
        if p.returncode: print(o[-1500:])
f = ImageFont.load_default(26); out = []
for s in range(0, len(ts), 9):
    sheet = Image.new("RGB", (1920, 1080))
    for i, (t, lab) in enumerate(ts[s:s+9]):
        k = (s + i) % 3; name = f"{S}/lk{k}/at-{t:g}s.png"
        if not os.path.exists(name): print("missing", name); continue
        im = Image.open(name).convert("RGB").resize((640, 360)); d = ImageDraw.Draw(im); d.rectangle((0, 0, 200, 32), fill="black"); d.text((6, 0), f"{lab} {t:g}", fill="yellow", font=f)
        sheet.paste(im, ((i % 3) * 640, (i // 3) * 360))
    o = f"{S}/{sys.argv[1]}-{s//9+1}.jpg"; sheet.save(o, quality=88); out.append(o)
print("\n".join(out))
