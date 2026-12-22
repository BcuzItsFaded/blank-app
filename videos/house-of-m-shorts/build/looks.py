"""Contact sheets.  looks.py short1 PREFIX [a1:.4,.85 ...]  (default: every shot at .45 and .9), 3 browsers in parallel, 12 frames a sheet."""
import json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
B = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); n, pre = sys.argv[1:3]; R = f"{B}/{n}"; S = "/tmp/claude-0/s/718547039315/scratchpad"
rep = {r["id"]: r for r in json.load(open(R + "/build/report.json"))}; ts = []
for a in sys.argv[3:] or [k + ":.45,.9" for k in rep]:
    i, _, f = a.partition(":"); ts += [(round(rep[i]["start"] + rep[i]["dur"]*float(q), 2), f"{i} {q}") for q in (f or ".45,.9").split(",")]
W = int(os.environ.get("BR", 2)); ps = []
for k in range(W):
    d = f"{S}/lv{n}{k}"; subprocess.run(["rm", "-rf", d]); part = ts[k::W]
    if part: ps.append(subprocess.Popen(["npx", "hyperframes", "snapshot", "--no-end", "--keep", "--out", d, "--at", ",".join(str(t) for t, _ in part)], cwd=R, stdout=subprocess.PIPE, stderr=subprocess.STDOUT))
for p in ps:
    o = p.communicate()[0].decode()
    if p.returncode: print(o[-1200:])
F = ImageFont.load_default(24)
for s in range(0, len(ts), 12):
    sh = Image.new("RGB", (6*324, 2*576))
    for i, (t, lab) in enumerate(ts[s:s+12]):
        f = f"{S}/lv{n}{(s+i)%W}/at-{t:g}s.png"
        if not os.path.exists(f): print("missing", f); continue
        im = Image.open(f).convert("RGB").resize((324, 576)); d = ImageDraw.Draw(im); d.rectangle((0, 0, 120, 28), fill="black"); d.text((4, 0), lab, fill="yellow", font=F); sh.paste(im, ((i%6)*324, (i//6)*576))
    o = f"{S}/{pre}-{s//12+1}.jpg"; sh.save(o, quality=88); print(o)
