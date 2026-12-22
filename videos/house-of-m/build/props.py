"""House of M cast, sets and props."""
from art import *

# ---------------------------------------------------------------- cast
BOLT = '<path FILT d="M150 124 L112 178 L128 180 L60 250 L92 192 L76 190 L118 124 Z" fill="#f4f7fb"/>'
PIETRO = dict(suit="#7fa3c9", accent="#f4f7fb", mask="eyes", hair="short", hairc="#eef1f6", legs="#7fa3c9", boots="#f4f7fb", glove="#f4f7fb", belt=False, chest=BOLT)
MAGNETO = dict(suit="#a81f2c", accent="#7a3a9a", mask="magneto", legs="#a81f2c", boots="#7a3a9a", glove="#7a3a9a", cape="#5f2c80")
BAREMAG = dict(MAGNETO, mask="eyes", hair="short", hairc="#eef1f6")
KING = dict(suit="#f1ece0", accent="#d9a820", mask="magneto", legs="#f1ece0", boots="#a81f2c", glove="#a81f2c", cape="#a81f2c")
VISION = dict(suit="#1f7a4a", accent="#f2c230", mask="vision", skin="#c4303a", legs="#1f7a4a", boots="#f2c230", glove="#f2c230", cape="#f2c230")
BILLY = dict(suit="#7a3a9a", accent="#d9dde6", mask="eyes", hair="short", hairc="#2a1d16", legs="#2b2d36", boots="#a81f2c")
TOMMY = dict(suit="#2f7a4a", accent="#d9dde6", mask="eyes", hair="short", hairc="#e9edf3", legs="#2b2d36", boots="#a81f2c")
MOM = dict(suit="#b8455a", accent="#f1d9b0", mask="eyes", hair="long", hairc="#7b2d1e", legs="#7a1022", boots="#5a3a22")
WRAITH = dict(suit="#7a1022", accent="#c4213a", mask="eyes", hair="long", hairc="#7b2d1e", headgear="wanda", legs="#7a1022", boots="#4a0a16", glove="#c4213a", cape="#c4213a")
POLARIS = dict(suit="#1f7a5a", accent="#d9a820", mask="eyes", hair="long", hairc="#3fae5a", legs="#1f7a5a", boots="#d9a820", cape="#d9a820")
PETER = dict(suit="#3a5d8a", accent="#c9a24a", mask="eyes", hair="short", hairc="#5a3420", legs="#4a4038", boots="#2a1d16", glove="#e9b48a", straps=False)
GWEN = dict(suit="#2f7a5a", accent="#f4f1ea", mask="eyes", hair="long", hairc="#f3d57a", legs="#4a2a5a", boots="#2b2b33", glove="#f1cfae", skin="#f1cfae",
            chest='<path FILT d="M60 32 L140 32 L140 42 L60 42 Z" fill="#1d1d24"/>')
BEN_ = dict(suit="#8a6a4a", accent="#5a3a22", mask="eyes", hair="short", hairc="#e4e1da", legs="#5a5f6e", boots="#3a2a1e", glove="#e9b48a", glasses=True)
OLDSTEVE = dict(suit="#7a8aa0", accent="#3a4a6a", mask="eyes", hair="short", hairc="#e9e6de", legs="#5a5248", boots="#3a2a1e", glove="#e0ab85", skin="#e0ab85", glasses=True)
AGENT = dict(suit="#1f2a3f", accent="#6b7a94", mask="eyes", hair="short", hairc="#1d1512", legs="#1a2233", boots="#0f1520", glove="#e2a878", skin="#e2a878", straps=True, claws=True,
             chest='<path FILT d="M60 78 L70 78 L74 112 L126 112 L130 78 L140 78 L136 120 L64 120 Z" fill="#1d1512"/>')
AGENT0 = dict(AGENT, claws=False)
WOLVIE = dict(LOGAN, claws=True)
LUKECAGE = dict(suit="#e6b53a", accent="#3a3f4a", mask="eyes", hair=None, skin="#6b3f26", legs="#2a4a6a", boots="#2b2d36", arm="#6b3f26", glove="#c9ced6", goatee=False)
HAWKEYE = dict(suit="#6a3a9a", accent="#3a1f5a", mask="domino", maskc="#6a3a9a", hair="short", hairc="#d9b45a", legs="#3a1f5a", boots="#6a3a9a", glove="#3a1f5a")
LAYLA = dict(suit="#4a8a6a", accent="#f4f1ea", mask="eyes", hair="long", hairc="#e0b060", legs="#3a4a7a", boots="#d1545a", glove="#f1cfae", skin="#f1cfae")
STORM = dict(suit="#1d1d24", accent="#d9dde6", mask="eyes", hair="long", hairc="#f4f7fb", skin="#6b3f26", legs="#1d1d24", boots="#d9dde6", cape="#3a3f4a")
CIV1 = dict(suit="#7a7468", accent="#4a463e", mask="eyes", hair="short", hairc="#5a4a3a", legs="#4a463e", boots="#2b2822", glove="#e9b48a")
CIV2 = dict(suit="#6a7480", accent="#3f4650", mask="eyes", hair="bob", hairc="#3a2a1e", legs="#3f4650", boots="#2b2822", glove="#c98f68", skin="#c98f68")
CIV3 = dict(suit="#84705e", accent="#4f4238", mask="eyes", hair="short", hairc="#1d1512", legs="#4f4238", boots="#2b2822", glove="#7a4a2e", skin="#7a4a2e")
dark = lambda look, c="#17121c": {**{k: c for k in ("suit", "legs", "boots", "accent", "arm", "glove", "skin")}, "mask": "none", "mouth": False, "belt": False, "hair": look.get("hair"), "hairc": c,
                                 **({"cape": c} if look.get("cape") else {}), **({"claws": True} if look.get("claws") else {})}


def A(p, name, look, x, s=1.25, y=880, z=6, **k): return actor(p, name, look, x, y, s, z=z, **k)
def cast(*a, z=6, extra="", cid=""):
    i = f' id="{cid}"' if cid else ""
    return f'<div class="paper"{i} style="z-index:{z};{extra}">{"".join(a)}</div>'
def S(inner, z=3, cls="", sid="", st=""):
    i = f' id="{sid}"' if sid else ""
    return f'<svg class="layer {cls}"{i} width="{W}" height="{H}" viewBox="0 0 {W} {H}" style="z-index:{z};overflow:visible;{st}">{inner}</svg>'
def G(inner, z=3, gid="", st="", cls=""):
    i = f' id="{gid}"' if gid else ""
    return f'<div class="layer {cls}"{i} style="z-index:{z};{st}">{inner}</div>'
def sky(c1, c2, z=0): return f'<div class="layer" style="inset:-50px;background:linear-gradient({c1},{c2} 80%);z-index:{z}"></div>'
def fl(p, c, y=800, seed=2, z=2): return f'<div class="layer" style="z-index:{z}">{floor(p, c, y, seed)}</div>'
def T(text, x, y, w, i=None, p=None, **k): return tag(text, x, y, w, tid=(f"{p}-{i}" if i else None), **k)
def big(text, x, y, size, color="#f3e7c9", i="", z=13, sh="#1a0a10", rot=0):
    ii = f' id="{i}"' if i else ""
    return f'<div{ii} style="position:absolute;left:{x-900}px;top:{y}px;width:1800px;text-align:center;z-index:{z};font-size:{size}px;line-height:1;color:{color};text-shadow:0 {max(4, size//22)}px 0 {sh};white-space:nowrap"><span style="display:inline-block;transform:rotate({rot}deg)">{text}</span></div>'


def city(p, y, seed, cols, win="#f7c948", hmin=160, hmax=430, z=1, dens=.55, spires=False):
    r = rng(seed); x = -40; o = []
    f = f'filter="url(#{p}-rough)"'
    while x < W + 30:
        w, h = r.randint(100, 190), r.randint(hmin, hmax)
        c = r.choice(cols)
        top = f'<path {f} d="M{x} {y-h+2} L{x+w/2} {y-h-r.randint(60,150)} L{x+w} {y-h+2} Z" fill="{c}"/>' if spires and r.random() < .6 else ""
        o.append(f'{top}<rect {f} x="{x}" y="{y-h}" width="{w}" height="{h+60}" fill="{c}"/>')
        if win:
            for i in range((w - 24) // 34):
                for j in range((h - 20) // 50):
                    if r.random() < dens: o.append(f'<rect x="{x+18+i*34}" y="{y-h+24+j*50}" width="16" height="24" fill="{win}" opacity=".85"/>')
        x += w + r.randint(-4, 22)
    return S("".join(o), z, "FARCLS")


def emblem(cx, cy, r, c="#d9a820", bg="#a81f2c", p="a1", gid=""):
    """House of M crest: an M on a disc."""
    i = f' id="{gid}"' if gid else ""
    s = r / 100
    return f'<g{i} transform="translate({cx},{cy})"><g transform="scale({s})"><circle r="104" fill="{c}" filter="url(#{p}-rough)"/><circle r="90" fill="{bg}"/><path d="M-56 52 L-56 -52 L-26 -52 L0 -8 L26 -52 L56 -52 L56 52 L30 52 L30 -10 L0 34 L-30 -10 L-30 52 Z" fill="{c}" filter="url(#{p}-rough)"/></g></g>'


def mbanner(p, x, y, w=190, h=430, z=2, bg="#a81f2c", c="#d9a820"):
    return f'''<div style="position:absolute;left:{x-w/2:.0f}px;top:{y}px;width:{w}px;height:{h}px;z-index:{z}"><div class="b {p}-b" style="position:absolute;inset:0"><svg viewBox="0 0 {w} {h}" width="{w}" height="{h}" style="overflow:visible">
<rect x="-10" y="0" width="{w+20}" height="14" fill="{c}"/><path filter="url(#{p}-rough)" d="M0 10 L{w} 10 L{w} {h} L{w/2} {h-54} L0 {h} Z" fill="{bg}"/><path d="M12 14 L12 {h-22} M{w-12} 14 L{w-12} {h-22}" stroke="{c}" stroke-width="6"/>{emblem(w/2, h*.4, w*.36, c, bg, p)}</svg></div></div>'''


def cracks(cls, cx, cy, n=9, L=700, color="#ffffff", w=7, seed=3, z=15, sid="", y=1.0):
    r = rng(seed); o = []
    for k in range(n):
        a = k * 2 * math.pi / n + r.uniform(-.2, .2); x, yy = cx, cy; d = f"M{x} {yy}"; ln = 0
        while ln < L * r.uniform(.75, 1.1):
            st = r.uniform(50, 120); a2 = a + r.uniform(-.55, .55); x += st * math.cos(a2); yy += st * math.sin(a2) * y; d += f" L{x:.0f} {yy:.0f}"; ln += st
            if r.random() < .35:
                b = a2 + r.choice([-.9, .9]); o.append(f'<path class="{cls}" pathLength="1" d="M{x:.0f} {yy:.0f} L{x+90*math.cos(b):.0f} {yy+90*math.sin(b):.0f}" stroke="{color}" stroke-width="{w*.6:.0f}" fill="none"/>')
        o.append(f'<path class="{cls}" pathLength="1" d="{d}" stroke="{color}" stroke-width="{w}" fill="none" stroke-linejoin="round"/>')
    return S("".join(o), z, sid=sid)


def hexball(p, bid, x, y, r=70, c="#ff3b5c", z=9):
    return f'''<div id="{bid}" class="{p}-hex" style="position:absolute;left:{x-r}px;top:{y-r}px;width:{2*r}px;height:{2*r}px;z-index:{z}"><svg viewBox="-100 -100 200 200" width="{2*r}" height="{2*r}" style="overflow:visible"><circle r="92" fill="{c}" opacity=".55" filter="url(#{p}-glow)"/>
<path d="{hex_path(0,0,78)}" fill="none" stroke="{c}" stroke-width="9"/><circle r="40" fill="#ffd3dc"/><circle r="22" fill="#fff"/></svg></div>'''


def bubble(p, bid, x, y, w, h, inner, z=11, tail=-1, bg="#f7f0de"):
    """Thought bubble, cut paper; tail dots go down-left (-1) or down-right (1)."""
    r = rng(int(x + y)); f = f'filter="url(#{p}-rough)"'
    puffs = "".join(f'<ellipse cx="{w/2 + w*.4*math.cos(a*math.pi/5):.0f}" cy="{h/2 + h*.36*math.sin(a*math.pi/5):.0f}" rx="{w*.19:.0f}" ry="{h*.24:.0f}" fill="{bg}"/>' for a in range(10))
    dots = f'<circle cx="{w/2 + tail*w*.3:.0f}" cy="{h+26}" r="20" fill="{bg}"/><circle cx="{w/2 + tail*w*.4:.0f}" cy="{h+66}" r="12" fill="{bg}"/>'
    return f'<div id="{bid}" style="position:absolute;left:{x-w/2:.0f}px;top:{y-h/2:.0f}px;width:{w}px;height:{h}px;z-index:{z}"><svg viewBox="0 0 {w} {h}" width="{w}" height="{h}" style="overflow:visible;position:absolute;filter:drop-shadow(0 7px 0 rgba(0,0,0,.28))"><g {f}><ellipse cx="{w/2}" cy="{h/2}" rx="{w*.44:.0f}" ry="{h*.42:.0f}" fill="{bg}"/>{puffs}{dots}</g>{inner}</svg></div>'


HEART = "M0 30 C -50 -6, -30 -44, 0 -18 C 30 -44, 50 -6, 0 30 Z"
def hearts(p, n, box, seed=1, c="#e0405c", z=12, L=300):
    r = rng(seed); x0, x1, y0, y1 = box
    return "".join(f'<div class="{p}-pt" data-k="rise" data-sp="{r.uniform(60,110):.0f}" data-ph="{r.uniform(0,L):.0f}" data-a="16" data-l="{L}" data-r="0" style="position:absolute;left:{r.uniform(x0,x1):.0f}px;top:{r.uniform(y0,y1):.0f}px;z-index:{z}"><svg width="44" height="44" viewBox="-50 -50 100 100"><g transform="scale(1.2)"><path d="{HEART}" fill="{c}"/></g></svg></div>' for _ in range(n)).replace("+t*90", "")


def house_svg(p, x, y, s=1, wall="#e2c25a", roof="#b8232a"):
    return f'<g transform="translate({x},{y}) scale({s})" filter="url(#{p}-rough)"><rect x="-60" y="0" width="120" height="86" fill="{wall}"/><path d="M-82 6 L0 -62 L82 6 Z" fill="{roof}"/><rect x="-14" y="36" width="28" height="50" fill="#6b4b2e"/><rect x="24" y="18" width="24" height="22" fill="#f7f0d8"/><rect x="-48" y="18" width="24" height="22" fill="#f7f0d8"/></g>'


def photo(p, pid, x, y, w, h, inner, rot=0, z=9, vb="0 0 300 300", bg="#cfe0ea", frame="#f3ead6"):
    return f'''<div id="{pid}" class="{p}-photo" style="position:absolute;left:{x-w/2:.0f}px;top:{y-h/2:.0f}px;width:{w}px;height:{h}px;z-index:{z}"><div style="position:absolute;inset:0;transform:rotate({rot}deg);background:{frame};box-shadow:0 8px 0 rgba(0,0,0,.3)">
<svg viewBox="{vb}" width="{w-28}" height="{h-50}" style="position:absolute;left:14px;top:14px;background:{bg};overflow:hidden" preserveAspectRatio="xMidYMid slice">{inner}</svg></div></div>'''
def mini(p, look, x, y, s=.6, tid="m"): return f'<g transform="translate({x},{y}) scale({s})">{figure(p, look, f"{p}-{tid}")}</g>'


def grave(p, x, y, s=1, text="R.I.P.", gid="", z=5, c="#8a8f9a"):
    i = f' id="{gid}"' if gid else ""
    return f'''<div{i} style="position:absolute;left:{x-110*s:.0f}px;top:{y-280*s:.0f}px;width:{220*s:.0f}px;height:{280*s:.0f}px;z-index:{z}"><svg viewBox="0 0 220 280" width="{220*s:.0f}" height="{280*s:.0f}" style="overflow:visible"><g filter="url(#{p}-rough)"><path d="M20 280 L20 90 Q110 -40 200 90 L200 280 Z" fill="{c}"/><path d="M38 270 L38 98 Q110 -8 182 98 L182 270 Z" fill="#6c717d"/></g>
<text x="110" y="140" text-anchor="middle" font-family="Archivo Black" font-size="{44 if len(text) < 7 else 25}" fill="#e6e2d6">{text}</text><rect x="70" y="168" width="80" height="7" fill="#e6e2d6"/><rect x="82" y="188" width="56" height="7" fill="#e6e2d6"/></svg></div>'''


def palace(p, cx, y, s=1, c="#c9b48a", c2="#a88f62", roof="#a81f2c", z=2, pid=""):
    f = f'filter="url(#{p}-rough)"'
    t = lambda x, h, w=90: f'<rect {f} x="{x-w/2}" y="{-h}" width="{w}" height="{h}" fill="{c}"/><path {f} d="M{x-w/2-10} {-h} L{x} {-h-120} L{x+w/2+10} {-h} Z" fill="{roof}"/><rect x="{x-12}" y="{-h+40}" width="24" height="50" rx="12" fill="#4a3a2a"/>'
    return S(f'<g transform="translate({cx},{y}) scale({s})">{t(-360,300)}{t(360,300)}{t(-210,390)}{t(210,390)}<rect {f} x="-320" y="-240" width="640" height="240" fill="{c2}"/><rect {f} x="-130" y="-430" width="260" height="430" fill="{c}"/><path {f} d="M-150 -430 Q0 -640 150 -430 Z" fill="{roof}"/><path {f} d="M-60 0 L-60 -120 Q0 -200 60 -120 L60 0 Z" fill="#4a2a1e"/>{emblem(0,-300,64,p=p)}</g>', z, "FARCLS", pid)


def wheelchair(p, x, y=880, s=1.2, z=7, wid=""):
    i = f' id="{wid}"' if wid else ""
    return f'''<div{i} style="position:absolute;left:{x-150*s:.0f}px;top:{y-250*s:.0f}px;width:{300*s:.0f}px;height:{250*s:.0f}px;z-index:{z}"><svg viewBox="0 0 300 250" width="{300*s:.0f}" height="{250*s:.0f}" style="overflow:visible"><g filter="url(#{p}-rough)"><rect x="60" y="10" width="180" height="150" rx="16" fill="#b58a3a"/><rect x="76" y="26" width="148" height="112" rx="10" fill="#7a5a24"/><rect x="50" y="110" width="200" height="60" rx="12" fill="#d0a24a"/><circle cx="82" cy="196" r="52" fill="none" stroke="#3a3f4a" stroke-width="13"/><circle cx="218" cy="196" r="52" fill="none" stroke="#3a3f4a" stroke-width="13"/><circle cx="82" cy="196" r="12" fill="#c9ced6"/><circle cx="218" cy="196" r="12" fill="#c9ced6"/></g></svg></div>'''
def xavier(p, x, y=880, s=1.2, z=7, name="xav"):
    """Seated: legs hidden by the chair, lap blanket in front."""
    return wheelchair(p, x, y, s, z=1) + f'<div class="layer" style="z-index:2;clip-path:inset(0 0 {H - y + 8:.0f}px 0)">{A(p, name, XAVIER, x, s, y=y - 10 + 60 * s, z=2)}</div>' + f'<svg style="position:absolute;left:{x-150*s:.0f}px;top:{y-130*s:.0f}px;z-index:3;overflow:visible" width="{300*s:.0f}" height="{140*s:.0f}" viewBox="0 0 300 140"><g filter="url(#{p}-rough)"><rect x="70" y="0" width="160" height="150" fill="#5a3a2a"/><rect x="70" y="16" width="160" height="10" fill="#c9a24a"/><rect x="70" y="60" width="160" height="10" fill="#c9a24a"/><circle cx="66" cy="78" r="50" fill="none" stroke="#3a3f4a" stroke-width="13"/><circle cx="234" cy="78" r="50" fill="none" stroke="#3a3f4a" stroke-width="13"/></g></svg>'


def heli(p, x, y, s=1, hid="", z=4):
    i = f' id="{hid}"' if hid else ""; f = f'filter="url(#{p}-rough)"'
    fan = lambda cx, cy, k: f'<ellipse {f} cx="{cx}" cy="{cy}" rx="96" ry="26" fill="#2b2f38"/><ellipse class="{p}-fan" cx="{cx}" cy="{cy}" rx="78" ry="17" fill="#8fb4cf"/>'
    return f'''<div{i} style="position:absolute;left:{x-500*s:.0f}px;top:{y-200*s:.0f}px;width:{1000*s:.0f}px;height:{400*s:.0f}px;z-index:{z}"><svg viewBox="0 0 1000 400" width="{1000*s:.0f}" height="{400*s:.0f}" style="overflow:visible"><path {f} d="M60 190 L940 160 L990 200 L900 280 L180 300 Z" fill="#59616e"/><path {f} d="M60 190 L940 160 L950 184 L70 214 Z" fill="#8a94a4"/>
<rect {f} x="600" y="60" width="150" height="112" fill="#6b7584"/><rect {f} x="640" y="16" width="60" height="60" fill="#59616e"/><rect x="616" y="86" width="118" height="16" fill="#f7c948"/>{fan(180,296,0)}{fan(420,300,1)}{fan(660,292,2)}{fan(870,270,3)}
<text x="300" y="262" font-family="Archivo Black" font-size="44" fill="#d8dde6">S.H.I.E.L.D.</text></svg></div>'''


def stage_shield(p, x, y, r, z=6, sid=""):
    i = f' id="{sid}"' if sid else ""
    star = star_path(26)
    return f'<div{i} style="position:absolute;left:{x-r}px;top:{y-r}px;width:{2*r}px;height:{2*r}px;z-index:{z}"><svg viewBox="-100 -100 200 200" width="{2*r}" height="{2*r}" style="overflow:visible"><g filter="url(#{p}-rough)"><circle r="96" fill="#b8232a"/><circle r="76" fill="#e8e4da"/><circle r="56" fill="#b8232a"/><circle r="38" fill="#2a4a8a"/></g><path d="{star}" fill="#f4f1ea"/></svg></div>'


def scrap(p, seed, n, box, z=10, big_=(50, 130), cols=("#6b707c", "#4a4f5a", "#8a94a4", "#7a5a4a"), cls="scrap"):
    r = rng(seed); x0, x1, y0, y1 = box; o = []
    for k in range(n):
        x, y, w = r.uniform(x0, x1), r.uniform(y0, y1), r.randint(*big_); h = w * r.uniform(.3, .9)
        o.append(f'<div class="{p}-{cls}" style="position:absolute;left:{x:.0f}px;top:{y:.0f}px;width:{w}px;height:{h:.0f}px;z-index:{z}"><svg viewBox="0 0 100 100" preserveAspectRatio="none" width="{w}" height="{h:.0f}" style="overflow:visible"><path filter="url(#{p}-rough)" d="M{r.randint(0,18)} {r.randint(0,20)} L{r.randint(60,96)} {r.randint(0,26)} L100 {r.randint(50,90)} L{r.randint(40,70)} 100 L0 {r.randint(60,96)} Z" fill="{r.choice(cols)}"/><circle cx="28" cy="40" r="6" fill="#00000055"/><circle cx="70" cy="60" r="6" fill="#00000055"/></svg></div>')
    return "".join(o)


def streaks(p, seed, n, y0, y1, c="#bfe0ff", z=5, cls="streak"):
    r = rng(seed)
    return "".join(f'<div class="{p}-{cls}" style="position:absolute;left:0;top:{r.uniform(y0,y1):.0f}px;width:{r.randint(300,1100)}px;height:{r.randint(5,16)}px;background:{c};opacity:{r.uniform(.4,.9):.2f};z-index:{z}"></div>' for _ in range(n))


def spot(p, x, w=560, c="#fff2c9", op=.22, z=3, sid=""):
    return S(f'<path d="M{x-60} -20 L{x+60} -20 L{x+w/2} 900 L{x-w/2} 900 Z" fill="{c}" opacity="{op}"/><ellipse cx="{x}" cy="890" rx="{w/2}" ry="46" fill="{c}" opacity="{op+.12}"/>', z, sid=sid)


def quinjet(p, jid, x, y, s=1, z=5):
    f = f'filter="url(#{p}-rough)"'
    return f'''<div id="{jid}" style="position:absolute;left:{x-260*s:.0f}px;top:{y-110*s:.0f}px;width:{520*s:.0f}px;height:{220*s:.0f}px;z-index:{z}"><svg viewBox="0 0 520 220" width="{520*s:.0f}" height="{220*s:.0f}" style="overflow:visible"><path {f} d="M10 120 L110 70 L350 60 L510 120 L350 160 L90 160 Z" fill="#4a5a74"/><path {f} d="M120 74 L20 10 L70 10 L220 66 Z" fill="#33405a"/><path {f} d="M150 150 L60 212 L180 212 L300 156 Z" fill="#33405a"/><path {f} d="M360 72 L450 104 L360 116 Z" fill="#9fd8ff"/><circle cx="210" cy="112" r="24" fill="#e8e4da"/><text x="210" y="124" text-anchor="middle" font-family="Archivo Black" font-size="32" fill="#2a4a8a">A</text></svg></div>'''


def sign(p, x, y, lines, w=260, bg="#a81f2c", c="#f3e7c9", z=4, sid="", size=34):
    i = f' id="{sid}"' if sid else ""; h = 40 + len(lines) * size * 1.15
    tx = "".join(f'<text x="{w/2}" y="{20+size*(k+.85)*1.12:.0f}" text-anchor="middle" font-family="Archivo Black" font-size="{size}" fill="{c}">{l}</text>' for k, l in enumerate(lines))
    return f'<div{i} style="position:absolute;left:{x-w/2:.0f}px;top:{y-h-170:.0f}px;width:{w}px;height:{h+170:.0f}px;z-index:{z}"><svg viewBox="0 0 {w} {h+170:.0f}" width="{w}" height="{h+170:.0f}" style="overflow:visible"><rect x="{w/2-9}" y="{h-10:.0f}" width="18" height="180" fill="#3a2a22"/><rect filter="url(#{p}-rough)" x="0" y="0" width="{w}" height="{h:.0f}" fill="{bg}"/><rect x="10" y="10" width="{w-20}" height="{h-20:.0f}" fill="none" stroke="{c}" stroke-width="4"/>{tx}</svg></div>'


def giftbox(p, x, y, s, c, r="#f7e6b0", z=6):
    return f'<div class="{p}-gift" style="position:absolute;left:{x-60*s:.0f}px;top:{y-120*s:.0f}px;width:{120*s:.0f}px;height:{120*s:.0f}px;z-index:{z}"><svg viewBox="0 0 120 120" width="{120*s:.0f}" height="{120*s:.0f}" style="overflow:visible"><g filter="url(#{p}-rough)"><rect x="8" y="40" width="104" height="80" fill="{c}"/><rect x="0" y="26" width="120" height="24" fill="{c}"/><rect x="50" y="26" width="20" height="94" fill="{r}"/><path d="M60 26 C 20 -10, 10 26, 60 26 C 110 26, 100 -10, 60 26 Z" fill="{r}"/></g></svg></div>'


def bow(x, y, s=1): return f'<svg style="position:absolute;left:{x}px;top:{y}px;z-index:7;overflow:visible" width="{120*s:.0f}" height="{320*s:.0f}" viewBox="0 0 120 320"><path d="M20 10 Q110 160 20 310" stroke="#3a1f5a" stroke-width="14" fill="none"/><path d="M20 10 L20 310" stroke="#e8e4da" stroke-width="3"/></svg>'


def tree(p, x, y, s=1, c="#3f7a5a"):
    return f'<g transform="translate({x},{y}) scale({s})" filter="url(#{p}-rough)"><rect x="-14" y="-60" width="28" height="66" fill="#4a3424"/>' + "".join(f'<path d="M0 {-330+k*75} L{60+k*22} {-190+k*75} L{-60-k*22} {-190+k*75} Z" fill="{c}"/>' for k in range(3)) + '</g>'
