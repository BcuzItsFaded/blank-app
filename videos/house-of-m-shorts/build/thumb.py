"""Cover images (1080x1920) for the two Shorts.  python3 build/thumb.py   Text stays inside the middle 3:4 area that profile grids show."""
import json, os, shutil, subprocess
from stage import *
from PIL import Image
B = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); S_ = "/tmp/claude-0/s/718547039315/scratchpad"
src = open(B + "/../house-of-m/build/thumb.py").read(); exec("def strip(" + src.split("def strip(")[1].split("\ndef ")[0])
CSS = open(B + "/../house-of-m/build/gen.py").read().split('CSS = """')[1].split('"""')[0].split(".banner{")[0]
def page(name, bg, body, p):
    d = f"{B}/thumbs/{name}"; os.makedirs(d, exist_ok=True)
    open(d + "/index.html", "w").write(f'<!doctype html><html><head><meta charset="UTF-8"/><meta name="viewport" content="width=1080, height=1920"/><style>*{{margin:0;padding:0;box-sizing:border-box}}html,body{{width:1080px;height:1920px;overflow:hidden}}{CSS.replace("var(--bg)", bg)}</style></head><body><div id="root" data-composition-id="main" data-start="0" data-duration="1" data-width="1080" data-height="1920" data-no-timeline>{defs(p)}{body}<div class="grain"></div><div class="vign"></div></div></body></html>')
    for f in ("hyperframes.json", "package.json"): shutil.copy(f"{B}/short1/{f}", d)
    json.dump({"id": "hom-" + name, "name": "hom-" + name}, open(d + "/meta.json", "w"))
    subprocess.run(["rm", "-rf", f"{S_}/tc-{name}"]); return name, subprocess.Popen(["npx", "hyperframes", "snapshot", "--no-end", "--at", "0.5", "--keep", "--out", f"{S_}/tc-{name}"], cwd=d, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
p = "ca"; grey = lambda l: dict(dark(l, "#3d3846"), claws=False, cape=None)
a = page("short1-cover", "#170a1c", f"""{sky('#170a1c','#b8203f')}{rays(p,540,1010,20,2000,'#ff5a78',.2)}{F(p,'#14060c',1470)}
{closeup(p,y=2060,s=3.3).replace('opacity:0','opacity:1')}{hexball(p,'h1',135,1130,110,z=12)}{hexball(p,'h2',945,1130,110,z=12)}
{G(cast(P(p,'m1',LOGAN,160,1.2,y=1660),P(p,'m2',STORM,410,1.2,y=1660),P(p,'m3',grey(CYC),670,1.2,y=1660),P(p,'m4',grey(COLOSSUS),920,1.2,y=1660),z=14),14)}
{pts(p,'none',40,73,(40,1040,640,1680),sizes=(10,26),colors=RED,z=13)}
{strip('3 WORDS',50,265,980,260,'#f7c948','#141210',172,-3,11)}{strip('NEARLY ENDED MUTANTS',65,535,950,130,'#c4122f','#fff6e8',60,-3,12)}""", p)
p = "cb"
b = page("short2-cover", "#1a0c14", f"""{sky('#1a0c14','#8a2030')}{rays(p,540,980,20,2000,'#ff8a4a',.18)}{F(p,'#12070c',1470)}{light(p,330,620,'#ffd0b0',.12,1610)}
{G(cast(P(p,'sh',dict(dark(CIV1,'#050408'),hair=None),800,2.35,y=1600),z=6)+big('?',800,770,250,'#7fd0ff',z=9),6)}{cast(P(p,'mag',MAGNETO,325,2.1,y=1600),z=8)}
{S('<path d="M90 960 L570 1440 M570 960 L90 1440" stroke="#1a0a10" stroke-width="66" opacity=".35" transform="translate(0,10)"/><path d="M90 960 L570 1440 M570 960 L90 1440" stroke="#ff2a2a" stroke-width="52"/>',12)}
{pts(p,'none',30,74,(40,1040,640,1650),sizes=(10,24),colors=('#f7c948','#ff5a4a','#7fd0ff'),z=5)}
{strip('WRONG',90,265,900,250,'#c4122f','#fff6e8',196,-3,21)}{strip('VILLAIN',90,525,900,220,'#f3e7c9','#141210',166,-3,22)}{strip('HOUSE OF M TWIST',185,1590,710,105,'#141210','#f7c948',58,-2,23)}""", p)
os.makedirs(B + "/thumbs/out", exist_ok=True)
for name, pr in (a, b):
    pr.wait(); d = f"{S_}/tc-{name}"; f = [x for x in os.listdir(d) if x.startswith("at-")][0]
    Image.open(f"{d}/{f}").convert("RGB").resize((1080, 1920), Image.LANCZOS).save(f"{B}/thumbs/out/house-of-m-{name}.png", optimize=True)
