"""Builds a Short's HyperFrames project with the episode's generator, adapted to 1080x1920.  make.py short1|short2"""
import json, os, shutil, sys, importlib
from stage import *
B = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); name = sys.argv[1]; R = f"{B}/{name}"; E = f"{B}/../house-of-m"
importlib.import_module(name); TLX = json.load(open(R + "/build/timeline.json")); TOT = round(TLX[-1]["start"] + TLX[-1]["dur"], 2)
shutil.copytree(E + "/assets/sfx", R + "/assets/sfx", dirs_exist_ok=True)
for f in ("package.json", "hyperframes.json", "meta.json", ".gitignore"): open(f"{R}/{f}", "w").write(open(f"{E}/{f}").read().replace("house-of-m", f"house-of-m-{name}"))
s = open(E + "/build/gen.py").read(); s = s[:s.rstrip().rfind("main()")]
def r(a, b):
    global s
    assert a in s, a; s = s.replace(a, b)
r("ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))", f"ROOT = {R!r}"); r("from art import *\nimport art\nfrom shots import SHOTS\n", "")
r("TOTAL = 360.0", f"TOTAL = {TOT}"); r("esc(HEAD[i-1])", "esc(sc['head'])"); r("last and i < 12", "last and i < len(TL)")
r(".banner{position:absolute;left:460px;width:1000px;top:40px;height:104px", ".banner{position:absolute;left:170px;width:740px;top:160px;height:100px"); r("font-size:50px;line-height:1;color:#141210", "font-size:46px;line-height:1;color:#141210")
r(".cap{position:absolute;left:180px;width:1560px;top:890px;height:150px", ".cap{position:absolute;left:90px;width:900px;top:1385px;height:210px"); r("font-weight:900;font-size:62px", "font-weight:900;font-size:72px")
r("width:2000px;top:0;height:1240px", "width:1160px;top:0;height:2100px"); r("{{y:-1340,", "{{y:-2200,"); r("{{y:1200}},{{y:-60,", "{{y:2060}},{{y:-60,"); r("{y:-220,rotation:-5}", "{y:-420,rotation:-5}") if "{y:-220,rotation:-5}" in s else r("{{y:-220,rotation:-5}}", "{{y:-420,rotation:-5}}")
r("len(c) / 6), math.ceil(ln(c) / 35)", "len(c) / 4), math.ceil(ln(c) / 26)"); r("len(out[-1]) + len(ch) <= 6 and ln(out[-1]) + ln(ch) <= 35", "len(out[-1]) + len(ch) <= 5 and ln(out[-1]) + ln(ch) <= 28")
r('data-resolution="landscape"', 'data-resolution="portrait"'); r('BIG = {("a4"', 'BIG = set() and {("a4"')
r("m-day extinction", "m-day powers avengers x-men magneto's lost broke doomed wrong son extinction")
r('<div id="{p}-cam" class="layer" style="z-index:1">\n{body}\n</div>', '<div id="{p}-cam" class="layer" style="z-index:1"><div class="layer" style="transform:scale(1.07);transform-origin:50% 0">\n{body}\n</div></div>')
g = dict(globals()); g["SHOTS"] = SHOTS[name]; g["__file__"] = __file__; exec(s, g); g["main"]()
