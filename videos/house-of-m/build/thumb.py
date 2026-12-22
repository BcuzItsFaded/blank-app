"""Thumbnail stills (16:9 and 9:16) from the episode's paper-cutout parts.  python3 build/thumb.py"""
import json, os, shutil, subprocess, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, R + "/build")
from props import *
from PIL import Image

def strip(text, x, y, w, h, c, ink, size, rot=0, seed=1, z=30, serif=False):
    font = "'Playfair Display',serif;font-weight:900" if serif else "'Archivo Black',sans-serif"
    return f'<div style="position:absolute;left:{x}px;top:{y}px;width:{w}px;height:{h}px;z-index:{z};transform:rotate({rot}deg);filter:drop-shadow(0 10px 0 rgba(0,0,0,.4))"><div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;{torn_bg(seed, c, jag=.08, n=18)}"><span style="font-family:{font};font-size:{size}px;line-height:1;color:{ink};white-space:nowrap">{text}</span></div></div>'

def face(p, x, y, s):
    """Wanda close-up with burning eyes; y = feet (off frame)."""
    top = y - 380 * s; ex = lambda k: x + (k - 100) * s; ey = top + 75 * s
    glow = "".join(f'<circle cx="{ex(k):.0f}" cy="{ey:.0f}" r="{24*s:.0f}" fill="#ff1f45" opacity=".75" filter="url(#{p}-glow)"/>' for k in (83, 117))
    eyes = "".join(f'<rect x="{ex(k)-9*s:.0f}" y="{ey-6*s:.0f}" width="{18*s:.0f}" height="{12*s:.0f}" fill="#fff"/>' for k in (83, 117))
    return cast(actor(p, "w", WRAITH, x, y, s, aura="#ff3b5c"), z=10) + S(glow + eyes, 11)

def page(name, w, h, bg, body, p):
    css = open(R + "/build/gen.py").read().split('CSS = """')[1].split('"""')[0].split(".banner{")[0].replace("var(--bg)", bg).replace("z-index:29", "z-index:28")
    d = f"{R}/thumbs/{name}"; os.makedirs(d, exist_ok=True)
    open(d + "/index.html", "w").write(f'<!doctype html><html><head><meta charset="UTF-8"/><meta name="viewport" content="width={w}, height={h}"/><style>*{{margin:0;padding:0;box-sizing:border-box}}html,body{{width:{w}px;height:{h}px;overflow:hidden}}{css}</style></head><body><div id="root" data-composition-id="main" data-start="0" data-duration="1" data-width="{w}" data-height="{h}" data-no-timeline>{defs(p)}{body}<div class="grain"></div><div class="vign"></div></div></body></html>')
    for f in ("hyperframes.json", "package.json"): shutil.copy(f"{R}/{f}", d)
    json.dump({"id": "hom-" + name, "name": "hom-" + name}, open(d + "/meta.json", "w"))
    return subprocess.Popen(["npx", "hyperframes", "snapshot", "--no-end", "--at", "0.5", "--keep", "--out", f"/tmp/claude-0/s/718547039315/scratchpad/th-{name}"], cwd=d, stdout=subprocess.DEVNULL)

fade = lambda look, op: (look, op)
def mutants(p, xs, y, s, dy=0):
    return "".join(f'<div class="layer" style="z-index:7;opacity:{op}">{cast(A(p, f"m{k}", l, x, s, y=y), z=7)}</div>' for k, (x, l, op) in enumerate(xs))

p = "tl"
land = page("landscape", 1920, 1080, "#1a0610", f"""
{sky('#1a0610','#a81f3c')}{rays(p,1400,470,20,2300,'#ff5a78',.2)}
{fl(p,'#14060c',900)}{cracks('ck',1400,470,13,1500,'#ff8aa0',8,71,z=3)}
{face(p,1400,1640,3.9)}
{hexball(p,'hx1',960,700,120,z=12)}{hexball(p,'hx2',1810,640,110,z=12)}
{mutants(p,[(150,LOGAN,1),(350,CYC,.8),(545,STORM,.5),(730,COLOSSUS,.24)],1062,.95)}
{pts(p,'none',40,72,(500,1880,60,1040),sizes=(10,28),colors=('#ff3b5c','#ffd3dc','#c4213a'),z=13)}
{strip('NO MORE',30,60,1010,240,'#f3e7c9','#141210',172,-3,11)}
{strip('MUTANTS',30,310,1080,250,'#c4122f','#fff6e8',180,-3,12)}
{strip('HOUSE OF M EXPLAINED',60,572,880,100,'#141210','#f7c948',56,-1,13)}
""", p)
p = "tv"
port = page("vertical", 1080, 1920, "#1a0610", f"""
<div class="layer" style="background:linear-gradient(#1a0610,#a81f3c 85%)"></div>{rays(p,540,900,20,2300,'#ff5a78',.2)}
<div class="layer" style="top:1500px;z-index:2;{torn_bg(5,'#14060c',jag=.03,n=20)}"></div>
{face(p,540,2180,3.7)}
{hexball(p,'hx1',150,1210,115,z=12)}{hexball(p,'hx2',930,1210,115,z=12)}
{mutants(p,[(150,LOGAN,1),(400,CYC,.85),(650,STORM,.6),(900,COLOSSUS,.35)],1690,1.05).replace('z-index:7','z-index:14')}
{pts(p,'none',36,73,(40,1040,560,1650),sizes=(10,26),colors=('#ff3b5c','#ffd3dc','#c4213a'),z=13)}
{strip('NO MORE',70,190,940,220,'#f3e7c9','#141210',158,-3,11)}
{strip('MUTANTS',40,415,1000,230,'#c4122f','#fff6e8',164,-3,12)}
{strip('HOUSE OF M EXPLAINED',110,660,860,108,'#141210','#f7c948',55,-3,13)}
""", p)
os.makedirs(R + "/thumbs/out", exist_ok=True)
for name, pr, size in (("landscape", land, (1280, 720)), ("vertical", port, (1080, 1920))):
    pr.wait(); d = f"/tmp/claude-0/s/718547039315/scratchpad/th-{name}"; f = [x for x in os.listdir(d) if x.startswith("at-")][0]
    Image.open(f"{d}/{f}").convert("RGB").resize(size, Image.LANCZOS).save(f"{R}/thumbs/out/house-of-m-thumb-{name}.png", optimize=True)
