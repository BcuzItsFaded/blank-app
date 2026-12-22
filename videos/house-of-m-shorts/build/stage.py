"""Vertical 1080x1920 stage for the House of M cutout parts.  Feet at y=1250, banner on top, captions below the feet, clear of the app buttons."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "house-of-m", "build"))
import art
art.W, art.H = 1080, 1920
from props import *
import props
FEET, RED = 1250, ('#ff3b5c', '#ffd3dc', '#c4213a')
def P(p, name, look, x, s=1.6, y=FEET, **k): return A(p, name, look, x, s, y=y, **k)
def F(p, c, y=1180): return fl(p, c, y)
def light(p, x, w=620, c="#fff2c9", op=.2, y=1250): return S(f'<path d="M{x-60} -20 L{x+60} -20 L{x+w/2} {y} L{x-w/2} {y} Z" fill="{c}" opacity="{op}"/><ellipse cx="{x}" cy="{y-6}" rx="{w/2}" ry="46" fill="{c}" opacity="{op+.12}"/>', 3)
def fade2(p, gid, looks, y=FEET, s=1.0, z=7, c="#3d3846"):
    """The same row twice: in colour (gid) and powerless grey (gid + 'g')."""
    row = lambda n, f: cast(*[P(p, f"{gid}{n}{k}", f(l), x, s, y=y) for k, (x, l) in enumerate(looks)], z=z)
    return G(row("g", lambda l: dict(dark(l, c), claws=False, cape=None)), z, f"{p}-{gid}g", "opacity:0") + G(row("c", lambda l: l), z, f"{p}-{gid}")
def closeup(p, y=1990, s=3.6, x=540):
    """Wanda's face with eyes that light up (group 'eyes')."""
    top = y - 380*s; ey = top + 75*s; xs = [x + (k-100)*s for k in (83, 117)]
    glow = "".join(f'<circle cx="{k:.0f}" cy="{ey:.0f}" r="{25*s:.0f}" fill="#ff1f45" opacity=".75" filter="url(#{p}-glow)"/>' for k in xs) + "".join(f'<rect x="{k-9*s:.0f}" y="{ey-6*s:.0f}" width="{18*s:.0f}" height="{12*s:.0f}" fill="#fff"/>' for k in xs)
    return G(cast(P(p, "w", WRAITH, x, s, y=y, aura="#ff3b5c"), z=10) + S(glow, 11, sid=f"{p}-eyes", st="opacity:0"), 10, f"{p}-face")
def bolt(p, cx=540, cy=790, s=1.0, c="#dfe9f5"):
    d = '<path d="M80 -330 L-110 40 L5 40 L-90 360 L150 -40 L20 -40 L160 -330 Z" fill="%s" filter="url(#%s-rough)"/>' % (c, p)
    half = lambda n, poly: f'<div id="{p}-{n}" class="layer" style="z-index:8;clip-path:polygon({poly})">{S(f"<g transform=\"translate({cx},{cy}) scale({s})\">{d}</g>", 8)}</div>'
    return half("b1", f"0 0,100% 0,100% {cy-60}px,55% {cy+30}px,48% {cy-40}px,0 {cy+50}px") + half("b2", f"0 {cy+50}px,48% {cy-40}px,55% {cy+30}px,100% {cy-60}px,100% 100%,0 100%")
def king(p, x=540, y=1250, s=1.75):
    return throne(p, x, y, 1.5, "#5a1420", "#d9a820", z=4) + cast(P(p, "king", KING, x, s, y=y-20), z=7)
def crown(p, x, y, s=1): return G(f'<svg style="position:absolute;left:{x-90*s:.0f}px;top:{y-60*s:.0f}px;overflow:visible" width="{180*s:.0f}" height="{120*s:.0f}" viewBox="-90 -60 180 120"><path filter="url(#{p}-rough)" d="M-80 50 L-86 -30 L-40 10 L0 -52 L40 10 L86 -30 L80 50 Z" fill="#f2c230"/><circle cx="0" cy="28" r="12" fill="#c4213a"/><circle cx="-46" cy="30" r="8" fill="#7a3a9a"/><circle cx="46" cy="30" r="8" fill="#7a3a9a"/></svg>', 12, f"{p}-crown")
def halfcity(p, y=1180): return city(p, y, 61, ['#31507a', '#26406a', '#3d6190'], win='#f7e7a8', hmin=260, hmax=560)
def redcity(p, y=1180): return city(p, y, 61, ['#a83424', '#8a2420', '#c4552e'], win='#ffe08a', hmin=260, hmax=560, spires=True)
SHOTS = {"short1": [], "short2": []}
def shot(short, scene, n, bg, body, js, sfx=(), **k): SHOTS[short].append(dict(scene=scene, n=n, bg=bg, body=body, js=js, sfx=list(sfx), **k))
def no_more(short, scene):
    shot(short, scene, 1, "#0a0408", lambda p: f"""{sky('#0a0408','#2a0614')}{rays(p,540,980,18,1700,'#ff3b5c',.1)}{closeup(p)}{pts(p,'rise',40,71,(40,1040,500,1500),sizes=(8,20),colors=RED,sp=(60,150),a=20,L=900,z=12)}
{cracks(f'{p}-ck',540,980,13,1300,'#ff8aa0',9,72,z=13)}{G('<div class="layer" style="background:#fff"></div>',20,f'{p}-white','opacity:0')}{G('<div class="layer" style="background:#000"></div>',21,f'{p}-blk','opacity:0')}""", """
tl.set('.§-ck',{strokeDasharray:1,strokeDashoffset:1},0); tl.fromTo('#§-face',{scale:1,transformOrigin:'50% 51%'},{scale:1.22,duration:D,ease:'power1.in'},0); fadein('eyes',@[no]-.1,.35); shake(@[more],8,.4);
draw('.§-ck',@[mutants]+.35,.35,.01); to('white',@[mutants]+.7,{opacity:1},.12,'none'); to('blk',@[mutants]+1.1,{opacity:1},.45,'none');
""", [("riser","@[mutants]+.6",.5),("impact-bass-2","@[mutants]+.7",2.0),("impact-bass-1","@[mutants]+.71",2.0)], nobanner=True)
