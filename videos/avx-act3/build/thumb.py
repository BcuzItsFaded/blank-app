"""Builds two still thumbnail projects (portrait + landscape) from the video's paper-cutout parts.
Run from the project root:  python3 build/thumb.py
"""
import os, shutil, json

HERE = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(HERE, "gen.py")).read()
src = src[: src.rstrip().rfind("main()")]  # load helpers without rebuilding the video
g = {"__file__": os.path.join(HERE, "gen.py")}
exec(src, g)
globals().update({k: v for k, v in g.items() if not k.startswith("__")})

PROJ = os.path.dirname(HERE)

CSS = """
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:WPXpx;height:HPXpx;overflow:hidden;background:#1c1416}
#root{position:relative;width:100%;height:100%;overflow:hidden;font-family:'Archivo Black',sans-serif}
.layer{position:absolute;inset:0}
.act{position:absolute}
.act .b{position:absolute;inset:0}
.paper{position:absolute;inset:0;filter:drop-shadow(0 10px 0 rgba(0,0,0,.35))}
.strip{position:absolute;display:flex;align-items:center;justify-content:center;text-align:center}
.grain{position:absolute;inset:0;mix-blend-mode:multiply;opacity:.35;z-index:40;
 background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400'><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' seed='3'/><feColorMatrix values='0 0 0 0 0.35  0 0 0 0 0.3  0 0 0 0 0.25  0 0 0 0.55 0'/></filter><rect width='400' height='400' filter='url(%23g)'/></svg>");}
.vign{position:absolute;inset:0;z-index:42;background:radial-gradient(ellipse at 50% 45%,rgba(0,0,0,0) 50%,rgba(0,0,0,.55) 100%)}
.tape{position:absolute;background:rgba(214,196,140,.95);box-shadow:0 2px 0 rgba(0,0,0,.15)}
"""


def strip(text, x, y, w, h, color, ink, size, font="'Archivo Black'", rot=0, seed=1, z=30, weight=400):
    return f'''<div class="strip" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;{torn_bg(seed, color, jag=0.08, n=16)};transform:rotate({rot}deg);z-index:{z}">
<span style="font-family:{font};font-weight:{weight};font-size:{size}px;line-height:1.02;color:{ink};padding:0 26px;white-space:nowrap">{text}</span></div>'''


def embers(n, seed, box, z=12):
    r = rng(seed)
    x0, x1, y0, y1 = box
    return "".join(f'<div style="position:absolute;left:{r.randint(x0, x1)}px;top:{r.randint(y0, y1)}px;width:{s}px;height:{s}px;background:{r.choice(["#f08a24", "#f7c948", "#e0402b"])};transform:rotate(45deg);z-index:{z}"></div>' for s in [r.randint(8, 20) for _ in range(n)])


def tipped_chair(p, x, y, s=1.0, z=7):
    f = f'filter="url(#{p}-rough)"'
    return f'''<div style="position:absolute;left:{x}px;top:{y}px;width:{300*s:.0f}px;height:{300*s:.0f}px;z-index:{z};transform:rotate(-24deg)">
<svg viewBox="0 0 300 300" width="{300*s:.0f}" height="{300*s:.0f}"><g {f}>
<circle cx="150" cy="200" r="80" fill="none" stroke="#9aa0ab" stroke-width="16"/><circle cx="150" cy="200" r="10" fill="#9aa0ab"/>
<rect x="40" y="110" width="170" height="24" fill="#6b707c"/><rect x="190" y="10" width="22" height="124" fill="#6b707c"/></g></svg></div>'''


def page(p, Wp, Hp, bg, body):
    return f"""<!doctype html>
<html lang="en"><head><meta charset="UTF-8"/><meta name="viewport" content="width={Wp}, height={Hp}"/>
<style>{CSS.replace('WPX', str(Wp)).replace('HPX', str(Hp))}</style></head>
<body><div id="root" data-composition-id="main" data-start="0" data-duration="1" data-width="{Wp}" data-height="{Hp}" data-no-timeline style="background:{bg}">
{defs(p)}
{body}
<div class="grain"></div><div class="vign"></div>
</div></body></html>"""


def project(name, html):
    d = os.path.join(PROJ, "thumbs", name)
    os.makedirs(d, exist_ok=True)
    open(os.path.join(d, "index.html"), "w").write(html)
    for fn in ("hyperframes.json", "package.json"):
        shutil.copy(os.path.join(PROJ, fn), d)
    json.dump({"id": f"avx-{name}", "name": f"avx-{name}"}, open(os.path.join(d, "meta.json"), "w"))
    return d


# ------------------------------------------------------------ portrait (Shorts / Reels / TikTok cover)
p = "tv"
Wv, Hv = 1080, 1920
glow = '<div class="layer" style="background:radial-gradient(circle at 50% 46%,#ff3b1f88 0,#ff3b1f00 46%)"></div>'
body_v = f"""
{bricks(p, '#4a1c2a', '#1d0a12', y0=300, y1=1700, seed=3)}
{glow}
{torch(p, 120, 760)}{torch(p, 960, 760)}
<div class="layer" style="top:1360px;{torn_bg(5, '#160709', jag=0.03, n=20)}"></div>
{magic_circle(p, 540, 1380, 430, 100, '#ff5a2a')}
<div class="paper" style="z-index:6">{actor(p, 'cyc', DARKCYC, 520, 1380, 2.45, wings=DARKFIRE, aura='#ff2a1a')}</div>
<div style="position:absolute;left:0;top:602px;width:1080px;height:46px;z-index:8;background:#ff2a2a;box-shadow:0 0 70px 10px #ff2a2a;opacity:.85"></div>
<div style="position:absolute;left:0;top:618px;width:1080px;height:14px;z-index:9;background:#fff3ee"></div>
{tipped_chair(p, 700, 1150, 0.95)}
{embers(40, 7, (0, 1080, 380, 1500))}
<div style="position:absolute;inset:0;z-index:16">{fire_row(p, 1700, DARKFIRE, n=12, h=300, seed=2)}</div>
<div style="position:absolute;left:60px;top:200px;width:960px;height:300px;z-index:30;transform:rotate(-2deg)">
  {strip('HE KILLED<br>HIS MENTOR', 0, 0, 960, 300, '#efe3c8', '#141210', 112, rot=0, seed=11)}
  <div class="tape" style="left:-30px;top:-20px;width:150px;height:64px;transform:rotate(-24deg)"></div>
  <div class="tape" style="right:-30px;top:-20px;width:150px;height:64px;transform:rotate(22deg)"></div>
</div>
{strip('AVENGERS vs X-MEN', 150, 1040, 780, 120, '#b9481f', '#fbeedd', 70, font="'Playfair Display'", weight=900, rot=-3, seed=21)}
{strip('ENDING EXPLAINED', 190, 1170, 700, 100, '#f3e7c9', '#a81f26', 56, font="'Playfair Display'", weight=900, rot=2, seed=22)}
<div style="position:absolute;left:340px;top:1285px;z-index:32;transform:rotate(-4deg);background:#141210;color:#efe3c8;font-size:34px;padding:12px 26px">PlotTwistWith R&amp;A</div>
"""
dv = project("vertical", page(p, Wv, Hv, "#2a0d14", body_v))

# ------------------------------------------------------------ landscape (YouTube 16:9)
p = "th"
Wh, Hh = 1280, 720
glow_h = '<div class="layer" style="background:radial-gradient(circle at 74% 50%,#ff3b1f99 0,#ff3b1f00 42%)"></div>'
body_h = f"""
{bricks(p, '#4a1c2a', '#1d0a12', y0=-20, y1=740, seed=4)}
{glow_h}
<div class="layer" style="top:600px;{torn_bg(6, '#160709', jag=0.05, n=20)}"></div>
<div class="paper" style="z-index:6">{actor(p, 'cyc', DARKCYC, 930, 660, 1.45, wings=DARKFIRE, aura='#ff2a1a')}</div>
<div style="position:absolute;left:640px;top:200px;width:640px;height:26px;z-index:8;background:#ff2a2a;box-shadow:0 0 50px 8px #ff2a2a;opacity:.85"></div>
<div style="position:absolute;left:640px;top:209px;width:640px;height:8px;z-index:9;background:#fff3ee"></div>
{tipped_chair(p, 1050, 470, 0.6)}
{embers(30, 9, (560, 1280, 60, 600))}
<div style="position:absolute;inset:0;z-index:16">{fire_row(p, 760, DARKFIRE, n=14, h=160, seed=3)}</div>
<div style="position:absolute;left:40px;top:60px;width:640px;height:300px;z-index:30;transform:rotate(-2deg)">
  {strip('HE KILLED<br>HIS MENTOR', 0, 0, 640, 300, '#efe3c8', '#141210', 76, seed=31)}
  <div class="tape" style="left:-24px;top:-16px;width:110px;height:48px;transform:rotate(-24deg)"></div>
  <div class="tape" style="right:-24px;top:-16px;width:110px;height:48px;transform:rotate(22deg)"></div>
</div>
{strip('AVENGERS vs X-MEN', 40, 400, 620, 100, '#b9481f', '#fbeedd', 50, font="'Playfair Display'", weight=900, rot=-3, seed=41)}
{strip('ENDING EXPLAINED', 90, 510, 540, 86, '#f3e7c9', '#a81f26', 44, font="'Playfair Display'", weight=900, rot=2, seed=42)}
"""
dh = project("landscape", page(p, Wh, Hh, "#2a0d14", body_h))
print(dv, dh)
