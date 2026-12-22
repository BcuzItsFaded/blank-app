"""Paper-cutout drawing helpers (16:9). Loaded by gen.py."""
import json, math, random, re, os, html
W, H = 1920, 1080

# ---------------------------------------------------------------- helpers
def rng(seed):
    r = random.Random(seed)
    return r


def torn_poly(seed, jag=0.035, n=14):
    """clip-path polygon with ragged top/bottom edges (percent coords)."""
    r = rng(seed)
    top = [(i / n * 100, r.uniform(0, jag * 100)) for i in range(n + 1)]
    bot = [(100 - i / n * 100, 100 - r.uniform(0, jag * 100)) for i in range(n + 1)]
    left_mid = (r.uniform(0, 2.5), 50)
    right_mid = (100 - r.uniform(0, 2.5), 50)
    pts = top + [right_mid] + bot + [left_mid]
    return "polygon(" + ",".join(f"{x:.1f}% {y:.1f}%" for x, y in pts) + ")"


def torn_bg(seed, color, jag=0.035, n=14):
    """Ragged paper shape painted as an SVG background (cheaper than clip-path)."""
    r = rng(seed)
    top = [(i / n * 100, r.uniform(0, jag * 100)) for i in range(n + 1)]
    bot = [(100 - i / n * 100, 100 - r.uniform(0, jag * 100)) for i in range(n + 1)]
    pts = top + [(100 - r.uniform(0, 2), 50)] + bot + [(r.uniform(0, 2), 50)]
    poly = " ".join(f"{x:.1f},{y:.1f}" for x, y in pts)
    c = color.replace("#", "%23")
    return f"background:url(&quot;data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'%3E%3Cpolygon points='{poly}' fill='{c}'/%3E%3C/svg%3E&quot;) center/100% 100% no-repeat"


def esc(s):
    return html.escape(s, quote=True)


# rough-edge filter: every paper piece goes through it
def defs(p):
    return f"""<svg width="0" height="0" style="position:absolute">
  <defs>
    <filter id="{p}-rough" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="{len(p)*7}" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    <filter id="{p}-glow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="14"/>
    </filter>
  </defs>
</svg>"""


# ---------------------------------------------------------------- characters
# Each figure is drawn in a 200 x 380 box, feet at y=370.
def figure(p, look, cp=None):
    cp = cp or p
    f = f'filter="url(#{p}-rough)"'
    skin = look.get("skin", "#e9b48a")
    suit = look["suit"]
    legs = look.get("legs", suit)
    boots = look.get("boots", "#2b2b33")
    acc = look.get("accent", "#f2c230")
    hair = look.get("hair")
    parts = []
    cape = look.get("cape")
    if cape:
        parts.append(f'<path {f} d="M52 130 L148 130 L176 352 L24 352 Z" fill="{cape}"/>')
    # legs
    parts.append(f'<rect {f} x="66" y="250" width="30" height="110" fill="{legs}"/>')
    parts.append(f'<rect {f} x="104" y="250" width="30" height="110" fill="{legs}"/>')
    parts.append(f'<rect {f} x="60" y="334" width="40" height="30" fill="{boots}"/>')
    parts.append(f'<rect {f} x="100" y="334" width="40" height="30" fill="{boots}"/>')
    # arms (separate groups so they can act)
    arm = look.get("arm", suit)
    glove = look.get("glove", arm)
    cl = lambda x: "".join(f'<path d="M{x+k*9} 244 L{x+4+k*9} 304 L{x+7+k*9} 244 Z" fill="#e8eef4" stroke="#7d8794" stroke-width="1"/>' for k in range(3)) if look.get("claws") else ""
    parts.append(f'<g class="{cp}-armL">{cl(33)}<rect {f} x="34" y="132" width="26" height="108" fill="{arm}"/><rect {f} x="32" y="222" width="30" height="26" fill="{glove}"/></g>')
    parts.append(f'<g class="{cp}-armR">{cl(139)}<rect {f} x="140" y="132" width="26" height="108" fill="{arm}"/><rect {f} x="138" y="222" width="30" height="26" fill="{glove}"/></g>')
    # torso
    parts.append(f'<rect {f} x="56" y="124" width="88" height="136" fill="{suit}"/>')
    if look.get("straps"):
        parts.append(f'<path {f} d="M58 130 L142 216 L142 230 L58 146 Z" fill="{acc}"/>')
        parts.append(f'<path {f} d="M142 130 L58 216 L58 230 L142 146 Z" fill="{acc}"/>')
    if look.get("belt", True):
        parts.append(f'<rect {f} x="56" y="236" width="88" height="16" fill="{acc}"/>')
    if look.get("chest"):
        parts.append(look["chest"].replace("FILT", f))
    if look.get("metal"):
        for y in (160, 196, 230):
            parts.append(f'<rect x="58" y="{y}" width="84" height="4" fill="#7d8794"/>')
    # head
    hy = 40
    if hair == "long":
        parts.append(f'<path {f} d="M50 34 Q100 4 150 34 L162 196 L38 196 Z" fill="{look["hairc"]}"/>')
    if look.get("headgear") == "wanda":
        parts.append(f'<path {f} d="M60 50 L100 6 L140 50 Z" fill="#c4213a"/>')
    if look.get("headgear") == "hood":
        parts.append(f'<path {f} d="M44 132 L44 54 Q100 -14 156 54 L156 132 Z" fill="{look.get("hoodc", "#2f6b3a")}"/>')
    if look.get("headgear") == "horns":
        parts.append(f'<path {f} d="M70 50 Q52 20 40 -20 Q66 6 82 40 Z" fill="#d9a820"/><path {f} d="M130 50 Q148 20 160 -20 Q134 6 118 40 Z" fill="#d9a820"/>')
    parts.append(f'<rect {f} x="62" y="{hy}" width="76" height="80" rx="10" fill="{skin}"/>')
    if hair in ("short", "long", "bob"):
        hc = look["hairc"]
        if hair == "bob":
            parts.append(f'<path {f} d="M56 34 L144 34 L150 112 L134 112 L132 58 L68 58 L66 112 L50 112 Z" fill="{hc}"/>')
        else:
            parts.append(f'<rect {f} x="58" y="30" width="84" height="26" fill="{hc}"/>')
    if look.get("headgear") == "wanda":
        parts.append(f'<path {f} d="M70 58 L100 30 L130 58 L120 62 L100 46 L80 62 Z" fill="#c4213a"/>')
    mask = look.get("mask", "eyes")
    if mask == "visor":
        parts.append(f'<rect {f} x="56" y="62" width="88" height="22" fill="#1d2b52"/>')
        parts.append(f'<rect class="{cp}-visor" x="64" y="66" width="72" height="13" fill="#ff2a2a"/>')
    elif mask == "spider":
        parts.append(f'<rect {f} x="62" y="40" width="76" height="80" rx="10" fill="#d1232a"/>')
        parts.append(f'<path {f} d="M70 64 L96 70 L92 90 L74 84 Z" fill="#fff"/><path {f} d="M130 64 L104 70 L108 90 L126 84 Z" fill="#fff"/>')
    elif mask == "domino":
        parts.append(f'<rect {f} x="60" y="62" width="80" height="18" fill="{look.get("maskc", "#f2c230")}"/>')
        parts.append(f'<rect class="{p}-eye" x="74" y="67" width="14" height="7" fill="#fff"/><rect class="{p}-eye" x="112" y="67" width="14" height="7" fill="#fff"/>')
    elif mask == "metal":
        parts.append(f'<rect class="{p}-eye" x="78" y="70" width="10" height="8" fill="#2a2f3a"/><rect class="{p}-eye" x="112" y="70" width="10" height="8" fill="#2a2f3a"/>')
        parts.append('<rect x="88" y="100" width="24" height="5" fill="#59616e"/>')
    else:
        parts.append(f'<rect class="{p}-eye" x="78" y="70" width="10" height="10" fill="#2a2228"/><rect class="{p}-eye" x="112" y="70" width="10" height="10" fill="#2a2228"/>')
        if look.get("mouth", True):
            parts.append('<rect x="90" y="100" width="20" height="5" fill="#8a3b33"/>')
    if look.get("goatee"):
        parts.append(f'<path {f} d="M84 96 L116 96 L112 118 L100 124 L88 118 Z" fill="#2a1d16"/><rect x="92" y="100" width="16" height="4" fill="{skin}"/>')
    if mask == "doom":
        parts.append(f'<rect {f} x="64" y="42" width="72" height="78" rx="8" fill="#a7aeb8"/>')
        parts.append(f'<rect class="{p}-eye" x="76" y="68" width="18" height="7" fill="#151a14"/><rect class="{p}-eye" x="106" y="68" width="18" height="7" fill="#151a14"/>')
        parts.append('<rect x="98" y="58" width="4" height="40" fill="#7d8590"/>' + "".join(f'<rect x="{84+k*8}" y="100" width="4" height="14" fill="#5d6570"/>' for k in range(5)))
    if mask == "iron":
        parts.append(f'<rect {f} x="60" y="36" width="80" height="86" rx="12" fill="#b8232a"/><path {f} d="M68 52 L132 52 L128 114 L100 120 L72 114 Z" fill="#e6b53a"/>')
        parts.append(f'<rect class="{cp}-visor" x="74" y="68" width="20" height="7" fill="#dff6ff"/><rect class="{cp}-visor" x="106" y="68" width="20" height="7" fill="#dff6ff"/>')
    if mask == "magneto":
        parts.append(f'<path {f} d="M56 122 L56 50 Q100 8 144 50 L144 122 L122 122 L122 88 L130 66 L104 66 L104 78 L96 78 L96 66 L70 66 L78 88 L78 122 Z" fill="#b8232a"/><path {f} d="M60 54 Q100 18 140 54 L132 62 Q100 34 68 62 Z" fill="#7a3a9a"/>')
    if mask == "vision":
        parts.append(f'<path {f} d="M58 122 L58 46 Q100 14 142 46 L142 122 L130 122 L130 62 L70 62 L70 122 Z" fill="#1f7a4a"/><circle cx="100" cy="54" r="7" fill="#f7c948"/>')
    if look.get("glasses"):
        parts.append('<g fill="none" stroke="#2a2228" stroke-width="4"><rect x="70" y="64" width="24" height="20"/><rect x="106" y="64" width="24" height="20"/><path d="M94 72 L106 72"/></g>')
    if mask == "ant":
        parts.append(f'<rect {f} x="58" y="36" width="84" height="86" rx="30" fill="#b8232a"/><rect x="66" y="60" width="68" height="24" rx="10" fill="#7fd0ff"/><rect {f} x="74" y="92" width="52" height="24" rx="6" fill="#c9ced6"/>')
        parts.append('<rect x="70" y="10" width="5" height="30" fill="#c9ced6" transform="rotate(-20 72 40)"/><rect x="125" y="10" width="5" height="30" fill="#c9ced6" transform="rotate(20 128 40)"/>')
    if look.get("headgear") == "hood":
        parts.append(f'<path {f} d="M52 70 Q100 10 148 70 L148 44 Q100 -6 52 44 Z" fill="{look.get("hoodc", "#2f6b3a")}"/>')
    if look.get("headgear") == "crown":
        parts.append(f'<path {f} d="M60 40 L60 10 L76 26 L90 2 L100 22 L110 2 L124 26 L140 10 L140 40 Z" fill="#e6b53a"/>')
    if look.get("sword"):
        parts.append(f'<g class="{cp}-sword"><rect {f} x="162" y="70" width="14" height="170" fill="#e8f6ff"/><rect x="154" y="226" width="30" height="10" fill="#6b4b2e"/><rect x="162" y="236" width="14" height="30" fill="#3d2a1a"/></g>')
    return "\n".join(parts)


CYC = dict(suit="#22336b", accent="#f2c230", straps=True, mask="visor", hair="short", hairc="#5a3a22", boots="#1a1f33", glove="#f2c230")
DARKCYC = dict(suit="#1b1214", accent="#e0402b", straps=True, mask="visor", hair="short", hairc="#2d1e14", boots="#0d0a0a", glove="#e0402b")
EMMA = dict(suit="#f4f1ea", accent="#d9dde6", mask="eyes", hair="long", hairc="#f3d57a", boots="#e9e6df", skin="#f1cfae", cape="#ffffff")
HOPE = dict(suit="#2d6a3e", accent="#151515", mask="eyes", hair="long", hairc="#e2412b", legs="#1d1d24", boots="#151515", arm="#1d1d24")
IRONFIST = dict(suit="#2f8a4a", accent="#f2c230", mask="domino", hair="short", hairc="#e0b85a", legs="#2f8a4a", boots="#f2c230", glove="#f2c230",
                chest='<path FILT d="M86 140 L100 128 L114 140 L100 156 Z" fill="#111"/>')
COLOSSUS = dict(suit="#b9c2cc", skin="#c4ccd6", accent="#d1232a", mask="metal", hair="short", hairc="#20232a", legs="#a4aeb9", boots="#d1232a", arm="#b9c2cc", metal=True, belt=True)
MAGIK = dict(suit="#1f1f24", accent="#8a8f99", mask="eyes", hair="bob", hairc="#f3d57a", boots="#1f1f24", skin="#f1cfae", sword=True)
SPIDEY = dict(suit="#d1232a", accent="#1f3c8f", mask="spider", legs="#1f3c8f", boots="#d1232a", arm="#1f3c8f", glove="#d1232a", belt=False)
WANDA = dict(suit="#c4213a", accent="#7a1022", mask="eyes", hair="long", hairc="#7b2d1e", headgear="wanda", cape="#9c1630", boots="#7a1022")
NAMOR = dict(suit="#e9b48a", accent="#2f8a4a", legs="#2f8a4a", boots="#e9b48a", mask="eyes", hair="short", hairc="#121212", belt=True)
XAVIER = dict(suit="#2b2d36", accent="#4a4d5c", mask="eyes", hair=None, legs="#2b2d36", boots="#121212", belt=False,
              chest='<path FILT d="M92 124 L108 124 L104 170 L96 170 Z" fill="#b8232a"/>')


DOOM = dict(suit="#59616e", accent="#2f6b3a", mask="doom", headgear="hood", hoodc="#2f6b3a", cape="#2f6b3a", legs="#4a515c", boots="#2b3036", arm="#7d8590", glove="#a7aeb8", belt=True, metal=True)
GODDOOM = dict(suit="#f1ece0", accent="#e6b53a", mask="doom", headgear="hood", hoodc="#f6f1e6", cape="#ffffff", legs="#e2dccd", boots="#e6b53a", arm="#f1ece0", glove="#a7aeb8")
VICTOR = dict(suit="#3a5d8a", accent="#d9dde6", mask="eyes", hair="short", hairc="#2a1d16", legs="#2b2d36", boots="#151515", belt=False, goatee=True,
              chest='<rect FILT x="62" y="128" width="76" height="120" fill="#f2f2ee"/>')
TONY = dict(suit="#b8232a", accent="#e6b53a", mask="eyes", hair="short", hairc="#2a1d16", legs="#b8232a", boots="#e6b53a", arm="#b8232a", glove="#e6b53a", goatee=True,
            chest='<circle cx="100" cy="160" r="15" fill="#dff6ff"/><circle cx="100" cy="160" r="22" fill="none" stroke="#e6b53a" stroke-width="6"/>')
IRONMAN = dict(TONY, mask="iron", goatee=False, hair=None)
STEVE = dict(suit="#2a4a8a", accent="#d1232a", mask="eyes", hair="short", hairc="#d9b45a", legs="#2a4a8a", boots="#7a1f22", glove="#7a1f22",
             chest='<path FILT d="M100 140 L106 158 L126 158 L110 170 L116 190 L100 178 L84 190 L90 170 L74 158 L94 158 Z" fill="#f4f1ea"/>')
NOMAD = dict(STEVE, suit="#1d2230", legs="#1d2230", accent="#c9a24a", boots="#3a2a1e", glove="#3a2a1e", cape="#2a3550",
             chest='<path FILT d="M100 140 L106 158 L126 158 L110 170 L116 190 L100 178 L84 190 L90 170 L74 158 L94 158 Z" fill="none" stroke="#c9a24a" stroke-width="5"/>')
PEGGY = dict(suit="#9c1f2a", accent="#2b2d36", mask="eyes", hair="bob", hairc="#5a3a22", legs="#2b2d36", boots="#151515", skin="#f1cfae")
KID = dict(suit="#e2a23a", accent="#2a4a8a", mask="eyes", hair="short", hairc="#d9b45a", legs="#2a4a8a", boots="#3a2a1e", belt=False)
LOKI = dict(suit="#1f5a3a", accent="#d9a820", mask="eyes", hair="long", hairc="#141414", headgear="horns", cape="#163f2a", legs="#141414", boots="#141414", skin="#ecd2b8")
THOR = dict(suit="#3a3f4a", accent="#9aa0ab", mask="eyes", hair="long", hairc="#e0b85a", cape="#b8232a", legs="#2b2d36", boots="#2b2d36", arm="#e9b48a", metal=True,
            chest='<circle cx="80" cy="150" r="9" fill="#c9ced6"/><circle cx="120" cy="150" r="9" fill="#c9ced6"/>')
ANT = dict(suit="#b8232a", accent="#1d1d24", mask="ant", legs="#1d1d24", boots="#b8232a", arm="#1d1d24", glove="#b8232a", straps=True)
BEAST = dict(suit="#2a4fb0", skin="#3a62c4", accent="#1d1d24", mask="eyes", hair="short", hairc="#24408f", legs="#2a4fb0", boots="#2a4fb0", arm="#3a62c4", glove="#3a62c4")
KURT = dict(suit="#1d1d24", skin="#36406e", accent="#b8232a", mask="eyes", hair="short", hairc="#1b1e3a", legs="#1d1d24", boots="#b8232a", glove="#f4f1ea", arm="#36406e")
REED = dict(suit="#2a5cb8", accent="#f4f1ea", mask="eyes", hair="short", hairc="#5a4a3a", legs="#2a5cb8", boots="#151515", glove="#151515",
            chest='<circle cx="100" cy="166" r="20" fill="#f4f1ea"/><path d="M104 152 L104 182 M90 172 L112 172 M92 172 L104 152" stroke="#2a5cb8" stroke-width="5" fill="none"/>')
SUE = dict(REED, hair="long", hairc="#f3d57a", skin="#f1cfae")
JOHNNY = dict(REED, hairc="#f2c230")
BEN = dict(REED, skin="#d9772a", arm="#d9772a", glove="#d9772a", hair=None, legs="#d9772a", metal=False)
FFX = {"reed": REED, "sue": SUE, "johnny": JOHNNY, "ben": BEN}


def actor(p, name, look, x, y, s=1.0, extra_cls="", z=5, wings=None, aura=None):
    """A positioned figure. Outer div = motion; .b = boil; svg = drawing."""
    wing = ""
    if wings:
        wing = flames(p, f"{p}-{name}-wing", wings)
    aur = ""
    if aura:
        aur = f'<circle cx="100" cy="200" r="120" fill="{aura}" filter="url(#{p}-glow)" opacity="0.8"/>'
    w, h = 200 * s, 380 * s
    return f"""<div id="{p}-{name}" class="act {extra_cls}" style="left:{x - w/2:.0f}px;top:{y - h:.0f}px;width:{w:.0f}px;height:{h:.0f}px;z-index:{z}">
  <div class="b {p}-b"><svg viewBox="-60 -40 320 420" style="position:absolute;left:{-60*s:.0f}px;top:{-40*s:.0f}px;width:{320*s:.0f}px;height:{420*s:.0f}px;overflow:visible">{aur}{wing}<g class="{p}-{name}-body">{figure(p, look, f'{p}-{name}')}</g></svg></div>
</div>"""


def flames(p, cls, colors):
    """Paper fire wings behind a figure, centred on its shoulders."""
    c1, c2, c3 = colors
    f = f'filter="url(#{p}-rough)"'
    return f"""<g class="{cls} {p}-flame" style="transform-origin:100px 160px">
<path {f} d="M100 150 C 40 60, -40 40, -60 -30 C -10 10, 20 -10, 30 -60 C 50 0, 70 30, 100 120 Z" fill="{c1}"/>
<path {f} d="M100 150 C 160 60, 240 40, 260 -30 C 210 10, 180 -10, 170 -60 C 150 0, 130 30, 100 120 Z" fill="{c1}"/>
<path {f} d="M100 160 C 50 90, -10 80, -30 20 C 10 40, 40 30, 50 -10 C 66 40, 80 70, 100 130 Z" fill="{c2}"/>
<path {f} d="M100 160 C 150 90, 210 80, 230 20 C 190 40, 160 30, 150 -10 C 134 40, 120 70, 100 130 Z" fill="{c2}"/>
<path {f} d="M100 170 C 70 120, 40 110, 30 70 C 60 90, 80 80, 100 140 C 120 80, 140 90, 170 70 C 160 110, 130 120, 100 170 Z" fill="{c3}"/>
</g>"""


FIRE = ("#e0402b", "#f08a24", "#f7c948")
WHITEFIRE = ("#c9d6e8", "#eef3fa", "#ffffff")
DARKFIRE = ("#7a0f12", "#d1232a", "#f08a24")


def phoenix_bird(p, name, x, y, s, z=3):
    f = f'filter="url(#{p}-rough)"'
    w, h = 600 * s, 520 * s
    return f"""<div id="{p}-{name}" class="act" style="left:{x-w/2:.0f}px;top:{y-h/2:.0f}px;width:{w:.0f}px;height:{h:.0f}px;z-index:{z}">
<div class="b {p}-b"><svg viewBox="0 0 600 520" width="{w:.0f}" height="{h:.0f}" style="overflow:visible">
<circle cx="300" cy="250" r="190" fill="#f7a234" filter="url(#{p}-glow)" opacity="0.7"/>
<g class="{p}-wingL" style="transform-origin:300px 250px">
<path {f} d="M300 250 C 220 120, 80 120, 10 20 C 60 160, 30 220, 0 300 C 90 250, 180 300, 300 290 Z" fill="#e0402b"/>
<path {f} d="M300 260 C 230 170, 140 170, 80 110 C 110 200, 90 240, 70 290 C 140 260, 210 300, 300 290 Z" fill="#f08a24"/>
</g>
<g class="{p}-wingR" style="transform-origin:300px 250px">
<path {f} d="M300 250 C 380 120, 520 120, 590 20 C 540 160, 570 220, 600 300 C 510 250, 420 300, 300 290 Z" fill="#e0402b"/>
<path {f} d="M300 260 C 370 170, 460 170, 520 110 C 490 200, 510 240, 530 290 C 460 260, 390 300, 300 290 Z" fill="#f08a24"/>
</g>
<path {f} d="M300 150 C 340 170, 350 230, 330 300 L 360 470 L 300 420 L 240 470 L 270 300 C 250 230, 260 170, 300 150 Z" fill="#f7c948"/>
<path {f} d="M300 120 C 325 120, 335 150, 322 170 L 300 190 L 278 170 C 265 150, 275 120, 300 120 Z" fill="#f08a24"/>
<rect x="290" y="140" width="8" height="8" fill="#3a1206"/>
</svg></div></div>"""


# ---------------------------------------------------------------- backgrounds
def bricks(p, color, mortar, y0=-20, y1=900, seed=1):
    r = rng(seed)
    rows = []
    y = y0
    row = 0
    f = f'filter="url(#{p}-rough)"'
    while y < y1:
        x = -60 if row % 2 else -120
        while x < W + 60:
            w = r.randint(130, 170)
            shade = r.uniform(-0.06, 0.06)
            rows.append(f'<rect {f} x="{x}" y="{y}" width="{w-8}" height="62" fill="{color}" opacity="{0.85+shade:.2f}"/>')
            x += w
        y += 70
        row += 1
    return f'<svg class="layer" width="{W}" height="{H}" style="background:{mortar}">{"".join(rows)}</svg>'


def gothic_window(p, x, y, w=150, h=330):
    f = f'filter="url(#{p}-rough)"'
    return f"""<svg class="layer" width="{W}" height="{H}" style="pointer-events:none"><g transform="translate({x},{y})">
<path {f} d="M0 {h} L0 {w*0.55} Q{w/2} -30 {w} {w*0.55} L{w} {h} Z" fill="#1c1a2a"/>
<path {f} d="M14 {h-14} L14 {w*0.58} Q{w/2} -6 {w-14} {w*0.58} L{w-14} {h-14} Z" fill="#5b6b86"/>
<rect x="{w/2-4}" y="20" width="8" height="{h-30}" fill="#1c1a2a"/><rect x="14" y="{h*0.55}" width="{w-28}" height="8" fill="#1c1a2a"/>
</g></svg>"""


def floor(p, color, y=800, seed=2):
    return f'<div class="layer" style="left:-80px;right:-80px;bottom:-50px;top:{y}px;{torn_bg(seed, color, jag=0.02, n=20)}"></div>'


def stars(p, n=40, seed=5, y1=1300):
    r = rng(seed)
    pts = "".join(f'<rect x="{r.randint(0, W)}" y="{r.randint(170, y1)}" width="{s}" height="{s}" fill="#f6efd8" transform="rotate(45 0 0)" opacity="{r.uniform(.4, .9):.2f}"/>' for s in [r.choice([5, 7, 9]) for _ in range(n)])
    return f'<svg class="layer" width="{W}" height="{H}">{pts}</svg>'


def magic_circle(p, cx, cy, rx, ry, color, cls=""):
    return f"""<svg class="layer {cls}" width="{W}" height="{H}" style="overflow:visible"><g transform="translate({cx},{cy}) scale(1,{ry/rx:.3f})">
<circle r="{rx}" fill="none" stroke="{color}" stroke-width="10" filter="url(#{p}-glow)" opacity=".8"/>
<circle r="{rx}" fill="none" stroke="{color}" stroke-width="6"/>
<circle r="{rx*0.8:.0f}" fill="none" stroke="{color}" stroke-width="3"/>
<path d="{star_path(rx*0.78)}" fill="none" stroke="{color}" stroke-width="3"/>
</g></svg>"""


def star_path(r):
    pts = [(r * math.sin(i * 4 * math.pi / 5), -r * math.cos(i * 4 * math.pi / 5)) for i in range(5)]
    return "M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in pts) + " Z"


def mountains(p, color, snow, y, seed, h=420):
    r = rng(seed)
    f = f'filter="url(#{p}-rough)"'
    out = []
    x = -200
    while x < W + 200:
        w = r.randint(360, 520)
        hh = r.randint(int(h * 0.7), h)
        out.append(f'<path {f} d="M{x} {y} L{x+w/2} {y-hh} L{x+w} {y} Z" fill="{color}"/>')
        out.append(f'<path {f} d="M{x+w/2-w*0.13} {y-hh*0.74} L{x+w/2} {y-hh} L{x+w/2+w*0.13} {y-hh*0.74} L{x+w/2+30} {y-hh*0.68} L{x+w/2} {y-hh*0.78} L{x+w/2-30} {y-hh*0.68} Z" fill="{snow}"/>')
        x += w * 0.62
    return f'<svg class="layer" width="{W}" height="{H}">{"".join(out)}</svg>'


def spark_field(p, name, n, seed, cx, cy, spread, colors=("#f7c948", "#f08a24", "#e0402b"), z=8):
    r = rng(seed)
    out = []
    for k in range(n):
        x = cx + r.uniform(-spread, spread) * 0.1
        y = cy + r.uniform(-spread, spread) * 0.1
        s = r.randint(14, 30)
        out.append(f'<div class="{p}-{name}" style="position:absolute;left:{x:.0f}px;top:{y:.0f}px;width:{s}px;height:{s}px;background:{r.choice(colors)};box-shadow:0 4px 0 rgba(0,0,0,.25);z-index:{z}"></div>')
    return "".join(out)


def burst_path(cx, cy, r1, r2, n):
    pts = []
    for k in range(n * 2):
        a = k * math.pi / n
        r = r1 if k % 2 == 0 else r2
        pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return "M" + " L".join(f"{x:.0f} {y:.0f}" for x, y in pts) + " Z"


def hex_path(cx, cy, r):
    pts = [(cx + r * math.cos(k * math.pi / 3), cy + r * math.sin(k * math.pi / 3)) for k in range(6)]
    pts2 = [(cx + r * math.cos(k * math.pi / 3 + math.pi / 6), cy + r * math.sin(k * math.pi / 3 + math.pi / 6)) for k in range(6)]
    a = "M" + " L".join(f"{x:.0f} {y:.0f}" for x, y in [pts[0], pts[2], pts[4]]) + " Z"
    b = "M" + " L".join(f"{x:.0f} {y:.0f}" for x, y in [pts[1], pts[3], pts[5]]) + " Z"
    return a + " " + b


# Extra visuals and motion systems for the AvX Short (spliced into gen.py's namespace).
# Everything here is static markup plus timeline-driven motion: every frame is a function of t.


def far(svg_or_div):
    """Mark a background layer for slow parallax drift."""
    return svg_or_div.replace('class="layer', 'class="layer FARCLS', 1)


# ------------------------------------------------------------ paper critters (reel homage)
HATS = ["miner", "cap", "note", "miner", "goggles", "cap", "chef"]


def critter_svg(p, hat, sign=None, body="#e2673a", legs="#c9542b"):
    f = f'filter="url(#{p}-rough)"'
    s = []
    if sign:
        col = "#f2c230" if sign == "hero" else "#c4213a"
        s.append(f'<rect x="56" y="-60" width="8" height="110" fill="#7a5230" {f}/>')
        s.append(f'<rect x="10" y="-118" width="100" height="64" fill="{col}" {f}/>')
        if sign == "hero":
            s.append('<ellipse cx="60" cy="-86" rx="28" ry="10" fill="none" stroke="#fff8d0" stroke-width="7"/>')
        else:
            s.append('<path d="M36 -66 L46 -108 L56 -70 Z" fill="#1a1210"/><path d="M64 -70 L74 -108 L84 -66 Z" fill="#1a1210"/>')
    s.append('<ellipse cx="60" cy="134" rx="48" ry="7" fill="rgba(0,0,0,.3)"/>')
    for x in (22, 42, 66, 86):
        s.append(f'<rect x="{x}" y="96" width="12" height="36" fill="{legs}" {f}/>')
    s.append(f'<rect x="12" y="40" width="96" height="64" fill="{body}" {f}/>')
    if hat == "goggles":
        s.append('<circle cx="41" cy="64" r="14" fill="#9fd3f0" stroke="#2b2b33" stroke-width="5"/><circle cx="79" cy="64" r="14" fill="#9fd3f0" stroke="#2b2b33" stroke-width="5"/>')
    s.append(f'<g class="{p}-ceyes"><rect class="{p}-eye" x="36" y="58" width="10" height="14" fill="#1a1210"/><rect class="{p}-eye" x="74" y="58" width="10" height="14" fill="#1a1210"/></g>')
    if hat == "miner":
        s.append(f'<path {f} d="M26 42 Q60 0 94 42 Z" fill="#f2c230"/><rect x="20" y="36" width="80" height="9" fill="#d9a820"/><circle cx="60" cy="24" r="9" fill="#fff8d8" stroke="#6b5a2a" stroke-width="3"/>')
    elif hat == "cap":
        s.append(f'<rect {f} x="26" y="22" width="68" height="20" fill="#2e5fae"/><rect x="60" y="36" width="46" height="8" fill="#244c8c"/>')
    elif hat == "note":
        s.append(f'<g transform="rotate(-7 60 24)"><rect {f} x="32" y="4" width="56" height="38" fill="#f6f1e4"/><rect x="38" y="12" width="40" height="4" fill="#9a9aa6"/><rect x="38" y="22" width="44" height="4" fill="#9a9aa6"/><rect x="38" y="32" width="30" height="4" fill="#9a9aa6"/></g>')
    elif hat == "chef":
        s.append(f'<rect {f} x="34" y="16" width="52" height="28" fill="#ffffff"/><circle cx="42" cy="14" r="13" fill="#fff"/><circle cx="60" cy="8" r="15" fill="#fff"/><circle cx="78" cy="14" r="13" fill="#fff"/>')
    return "".join(s)


def critters(p, y=1420, n=7, seed=1, s=1.0, signs=None, sp=7.0, amp=5, z=20, xs=None):
    r = rng(seed * 13 + 5)
    out = []
    xs = xs or [60 + k * (900 / (n - 1)) for k in range(n)]
    for k, x in enumerate(xs):
        hat = HATS[(k + seed) % len(HATS)]
        sign = signs[k] if signs else None
        yy = y + r.randint(-14, 14)
        w, h = 120 * s, 140 * s
        out.append(f'''<div class="{p}-crit {p}-pt" data-k="march" data-sp="{sp + r.uniform(-1, 1):.2f}" data-ph="{r.uniform(0, 6):.2f}" data-a="{amp}" style="position:absolute;left:{x - w/2:.0f}px;top:{yy - h:.0f}px;width:{w:.0f}px;height:{h:.0f}px;z-index:{z}">
<div class="{p}-critr" style="position:absolute;inset:0;transform-origin:50% 100%"><div class="b {p}-b" style="position:absolute;inset:0">
<svg viewBox="0 -130 120 270" style="position:absolute;left:0;top:{-130*s:.0f}px;width:{w:.0f}px;height:{270*s:.0f}px;overflow:visible">{critter_svg(p, hat, sign)}</svg></div></div></div>''')
    return "\n".join(out)


# ------------------------------------------------------------ particles (driven by one proxy tween)
def pts(p, kind, n, seed, box, sizes=(10, 20), colors=("#f7c948",), sp=(40, 90), a=20, L=900, shape="diamond", z=12, rot=45):
    r = rng(seed)
    x0, x1, y0, y1 = box
    out = []
    for k in range(n):
        x, y = r.uniform(x0, x1), r.uniform(y0, y1)
        sz = r.randint(*sizes)
        c = r.choice(colors)
        if shape == "diamond":
            inner = f'<div style="width:{sz}px;height:{sz}px;background:{c};box-shadow:0 3px 0 rgba(0,0,0,.25)"></div>'
            w = h = sz
        elif shape == "flake":
            inner = f'<div style="width:{sz}px;height:{sz}px;background:{c};border-radius:50%"></div>'
            w = h = sz
        elif shape == "feather":
            w, h = sz, sz * 2.4
            inner = f'<svg viewBox="0 0 20 48" width="{w:.0f}" height="{h:.0f}"><path d="M10 0 C 20 14, 18 34, 10 48 C 2 34, 0 14, 10 0 Z" fill="{c}"/><rect x="9" y="8" width="2" height="40" fill="rgba(80,20,0,.5)"/></svg>'
        elif shape == "cloud":
            w, h = sz * 3, sz * 1.4
            inner = f'<svg viewBox="0 0 150 70" width="{w:.0f}" height="{h:.0f}"><g filter="url(#{p}-rough)" fill="{c}"><circle cx="40" cy="44" r="24"/><circle cx="74" cy="32" r="30"/><circle cx="108" cy="44" r="24"/><rect x="30" y="44" width="90" height="24"/></g></svg>'
        elif shape == "bird":
            w, h = sz * 2, sz
            inner = f'<svg viewBox="0 0 40 20" width="{w:.0f}" height="{h:.0f}"><path d="M0 4 L20 16 L40 4 L34 4 L20 11 L6 4 Z" fill="{c}"/></svg>'
        elif shape == "sat":
            w, h = sz * 3, sz
            inner = f'<svg viewBox="0 0 60 20" width="{w:.0f}" height="{h:.0f}"><rect x="0" y="5" width="20" height="10" fill="#7fa6d6"/><rect x="22" y="2" width="16" height="16" fill="#d8dde6"/><rect x="40" y="5" width="20" height="10" fill="#7fa6d6"/></svg>'
        out.append(f'<div class="{p}-pt" data-k="{kind}" data-sp="{r.uniform(*sp):.2f}" data-ph="{r.uniform(0, L if kind in ("rise", "fall") else 6.28):.2f}" data-a="{a}" data-l="{L}" data-r="{rot if shape == "diamond" else 0}" style="position:absolute;left:{x - w/2:.0f}px;top:{y - h/2:.0f}px;z-index:{z};pointer-events:none">{inner}</div>')
    return "".join(out)


PTS_JS = """
  (function(){
    var els = Array.prototype.slice.call(document.querySelectorAll('.PFX-pt'));
    var ds = els.map(function(el){ var d = el.dataset; return {el:el, k:d.k, sp:+d.sp||1, ph:+d.ph||0, a:+d.a||0, L:+d.l||1000, r:+d.r||0}; });
    function draw(t){
      ds.forEach(function(o){
        var x=0, y=0, rot=o.r, op=null, sc=1, t2=t*o.sp+o.ph, m;
        if (o.k==='rise'){ m=((t2%o.L)+o.L)%o.L; y=-m; x=Math.sin(t*1.7+o.ph)*o.a; op=Math.max(0,1-m/o.L)*Math.min(1,m/40); rot+=t*90; }
        else if (o.k==='fall'){ m=((t2%o.L)+o.L)%o.L; y=m; x=Math.sin(t*1.3+o.ph)*o.a; rot+=Math.sin(t*2+o.ph)*35; op=Math.min(1,m/40)*Math.min(1,(o.L-m)/60); }
        else if (o.k==='twinkle'){ op=0.25+0.75*Math.abs(Math.sin(t*o.sp*0.05+o.ph)); }
        else if (o.k==='drift'){ x=t*o.sp*0.4; y=Math.sin(t*0.8+o.ph)*o.a*0.2; }
        else if (o.k==='orbit'){ var an=t*o.sp*0.02+o.ph; x=Math.cos(an)*o.a; y=Math.sin(an)*o.a*0.3; op=Math.sin(an)>-0.15?1:0.2; }
        else if (o.k==='swirl'){ var f=(((t*o.sp*0.01+o.ph/6.28)%1)+1)%1; var rr=o.a*(1-f); var an2=o.ph+f*7; x=Math.cos(an2)*rr; y=Math.sin(an2)*rr*0.7; op=Math.min(1,f*5)*(1-f*0.4); sc=0.5+f*0.9; rot+=f*360; }
        else if (o.k==='march'){ y=-Math.abs(Math.sin(t*o.sp*0.5+o.ph))*o.a; }
        o.el.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) rotate('+rot.toFixed(1)+'deg) scale('+sc.toFixed(3)+')';
        if (op!==null) o.el.style.opacity=op.toFixed(3);
      });
    }
    var proxy={t:0};
    tl.fromTo(proxy,{t:0},{t:D,duration:D,ease:"none",onUpdate:function(){ draw(proxy.t); }},0);
    draw(0);
  })();
"""

LIFE_JS = """
  (function(){
    // blinks: eyes come in pairs, each pair on its own rhythm
    var eyes = Array.prototype.slice.call(document.querySelectorAll('.PFX-eye'));
    eyes.forEach(function(el,i){
      var pair = Math.floor(i/2);
      for (var bt = 0.7 + (pair*0.61)%2.3; bt < D-0.25; bt += 2.3 + (pair%3)*0.45){
        tl.set(el,{scaleY:0.12,transformOrigin:"50% 50%"},bt);
        tl.set(el,{scaleY:1},bt+0.11);
      }
    });
    // idle arm sway, offset per figure
    var arms = Array.prototype.slice.call(document.querySelectorAll('g[class$="-armL"],g[class$="-armR"]')).filter(function(el){
      var c = el.getAttribute('class'); return c.indexOf('PFX-')===0 && NOIDLE.indexOf(c.replace(/-arm[LR]$/,''))<0;
    });
    arms.forEach(function(el,i){
      var L = /armL$/.test(el.getAttribute('class'));
      var per = 1.1 + (i%3)*0.25, amp = 3 + (i%2)*2;
      tl.fromTo(el,{rotation:L?amp:-amp, svgOrigin:L?"47 136":"153 136"},{rotation:L?-amp:amp,duration:per,ease:"sine.inOut",yoyo:true,repeat:Math.max(1,Math.floor(D/per)-1)},(i%4)*0.17);
    });
    // camera
    tl.set(CAM,{scale:1,x:0,y:0,transformOrigin:"50% 48%"},0);
    if (document.querySelectorAll('.PFX-far').length) tl.fromTo('.PFX-far',{x:-16},{x:16,duration:D,ease:"none"},0);
    if (document.querySelectorAll('.PFX-fg').length) tl.fromTo('.PFX-fg',{x:26},{x:-26,duration:D,ease:"none"},0);
  })();
  var __seed = 11;
  function shake(t,amp,dur){
    var n=Math.round(dur*30);
    for (var k=0;k<n;k++){ __seed=(__seed*16807)%2147483647; var a=amp*(1-k/n);
      tl.set(CAM,{x:((__seed%1000)/500-1)*a, y:((Math.floor(__seed/1000)%1000)/500-1)*a},t+k/30); }
    tl.set(CAM,{x:0,y:0},t+n/30);
  }
  function punch(t,sc,hold){
    tl.to(CAM,{scale:sc,duration:.22,ease:"expo.out"},t);
    tl.to(CAM,{scale:1,duration:.8,ease:"power2.inOut"},t+(hold||0.7));
  }
  function hop(sel,t,h,stagger){
    gsap.utils.toArray(sel).forEach(function(el,i){
      var tt=t+i*(stagger||0.06);
      tl.to(el,{y:-h,scaleY:1.08,duration:.18,ease:"power2.out"},tt);
      tl.to(el,{y:0,scaleY:1,duration:.22,ease:"bounce.out"},tt+0.18);
    });
  }
  function cower(sel,t,back){
    tl.to(sel,{scaleY:.76,scaleX:1.08,transformOrigin:'50% 97%',duration:.18,ease:"power3.out"},t);
    if (back) tl.to(sel,{scaleY:1,scaleX:1,duration:.5,ease:"back.out(2)"},back);
  }
  function look(sel,t,dx,dur){ tl.to(sel,{x:dx,duration:dur||.25,ease:"power2.inOut"},t); }
"""


# ------------------------------------------------------------ set dressing
def torch(p, x, y, color="orange", s=1.0):
    cols = {"orange": ("#e0402b", "#f08a24", "#f7c948", "#f7a234"), "green": ("#1f9e5a", "#5dffa0", "#d6ffe6", "#5dffa0")}[color]
    f = f'filter="url(#{p}-rough)"'
    return f'''<div style="position:absolute;left:{x-40*s:.0f}px;top:{y-100*s:.0f}px;width:{80*s:.0f}px;height:{220*s:.0f}px;z-index:3">
<svg viewBox="0 0 80 220" width="{80*s:.0f}" height="{220*s:.0f}" style="overflow:visible">
<circle cx="40" cy="70" r="60" fill="{cols[3]}" filter="url(#{p}-glow)" opacity=".55"/>
<rect {f} x="34" y="100" width="12" height="90" fill="#3a2a1e"/><rect {f} x="22" y="180" width="36" height="14" fill="#2a2a30"/>
<g class="{p}-flame" style="transform-origin:40px 104px"><path {f} d="M40 20 C 62 52, 66 80, 40 104 C 14 80, 18 52, 40 20 Z" fill="{cols[0]}"/>
<path d="M40 48 C 54 66, 54 86, 40 100 C 26 86, 26 66, 40 48 Z" fill="{cols[1]}"/><path d="M40 70 C 47 80, 47 92, 40 98 C 33 92, 33 80, 40 70 Z" fill="{cols[2]}"/></g>
</svg></div>'''


def pennant(p, x, y, color, emblem, w=120, h=300, accent="#f2c230"):
    f = f'filter="url(#{p}-rough)"'
    em = ""
    cx, cy = w / 2, h * 0.36
    if emblem == "sun":
        rays = "".join(f'<rect x="{cx-3}" y="{cy-34}" width="6" height="68" fill="{accent}" transform="rotate({a} {cx} {cy})"/>' for a in range(0, 180, 30))
        em = rays + f'<circle cx="{cx}" cy="{cy}" r="12" fill="{accent}"/>'
    elif emblem == "x":
        em = f'<circle cx="{cx}" cy="{cy}" r="34" fill="none" stroke="{accent}" stroke-width="7"/><path d="M{cx-22} {cy-22} L{cx+22} {cy+22} M{cx+22} {cy-22} L{cx-22} {cy+22}" stroke="{accent}" stroke-width="9"/>'
    elif emblem == "bird":
        em = f'<path d="M{cx} {cy-26} C {cx+40} {cy-10}, {cx+30} {cy+10}, {cx} {cy+30} C {cx-30} {cy+10}, {cx-40} {cy-10}, {cx} {cy-26} Z" fill="{accent}"/>'
    return f'''<div style="position:absolute;left:{x-w/2:.0f}px;top:{y:.0f}px;width:{w}px;height:{h}px;z-index:2"><div class="b {p}-b" style="position:absolute;inset:0;transform-origin:50% 0">
<svg viewBox="0 0 {w} {h}" width="{w}" height="{h}"><rect x="-6" y="0" width="{w+12}" height="12" fill="{accent}" {f}/>
<path {f} d="M0 8 L{w} 8 L{w} {h} L{w/2} {h-44} L0 {h} Z" fill="{color}"/>{em}</svg></div></div>'''


def rays(p, cx, cy, n=12, length=900, color="#f7c948", op=0.25, rid=None):
    import math as _m
    wedges = []
    for k in range(n):
        a0 = k * 2 * _m.pi / n
        a1 = a0 + _m.pi / n * 0.6
        wedges.append(f'<path d="M{cx} {cy} L{cx + length*_m.cos(a0):.0f} {cy + length*_m.sin(a0):.0f} L{cx + length*_m.cos(a1):.0f} {cy + length*_m.sin(a1):.0f} Z" fill="{color}" opacity="{op}"/>')
    return f'<svg class="layer" width="{W}" height="{H}" style="z-index:1;overflow:visible"><g id="{rid or p + "-rays"}" style="">{"".join(wedges)}</g></svg>'


def floor_props(p, y, seed, color="#00000033", n=9):
    r = rng(seed)
    out = []
    for k in range(n):
        x = r.randint(20, W - 20)
        yy = y + r.randint(15, 190)
        w = r.randint(40, 120)
        out.append(f'<ellipse cx="{x}" cy="{yy}" rx="{w/2}" ry="{w/6:.0f}" fill="{color}" filter="url(#{p}-rough)"/>')
    return f'<svg class="layer" width="{W}" height="{H}" style="z-index:1">{"".join(out)}</svg>'


def beam(bid, x, y, length, angle, color="#ff2a2a", thick=26, z=9):
    return f'''<div id="{bid}" style="position:absolute;left:{x}px;top:{y - thick/2:.0f}px;width:{length}px;height:{thick}px;z-index:{z};transform-origin:0 50%;transform:rotate({angle}deg)">
<div class="{bid}-in" style="position:absolute;inset:0;background:{color};box-shadow:0 0 30px {color}"><div style="position:absolute;left:0;right:0;top:35%;height:30%;background:#fff6f0"></div></div></div>'''


# ------------------------------------------------------------ foreground set pieces (bottom of frame)
def fg(html):
    return html.replace('class="layer', 'class="layer FGCLS', 1)


def fire_row(p, y, colors=("#e0402b", "#f08a24", "#f7c948"), n=14, h=170, seed=1, z=16):
    r = rng(seed * 7 + 3)
    out = []
    for k in range(n):
        x = -40 + k * ((W + 80) / (n - 1)) + r.randint(-20, 20)
        hh = h * r.uniform(0.6, 1.15)
        w = hh * 0.6
        c1, c2, c3 = colors
        out.append(f'''<div class="{p}-flame" style="position:absolute;left:{x - w/2:.0f}px;top:{y - hh:.0f}px;width:{w:.0f}px;height:{hh:.0f}px;z-index:{z};transform-origin:50% 100%">
<svg viewBox="0 0 60 100" width="{w:.0f}" height="{hh:.0f}" preserveAspectRatio="none"><path filter="url(#{p}-rough)" d="M30 0 C 52 34, 62 64, 30 100 C -2 64, 8 34, 30 0 Z" fill="{c1}"/>
<path d="M30 30 C 44 52, 48 72, 30 98 C 12 72, 16 52, 30 30 Z" fill="{c2}"/><path d="M30 58 C 38 70, 40 84, 30 98 C 20 84, 22 70, 30 58 Z" fill="{c3}"/></svg></div>''')
    base = f'<div class="layer" style="top:{y-20}px;z-index:{z};background:linear-gradient(#e0402b00,{colors[0]}88 30%,#1a0a0a 70%)"></div>'
    return "".join(out) + base


def rocks(p, y, seed, color="#4a4642", n=6, z=15, big=(120, 260)):
    r = rng(seed)
    parts = []
    for k in range(n):
        x = r.randint(-60, W + 60)
        w = r.randint(*big)
        hh = w * r.uniform(0.35, 0.55)
        yy = y + r.randint(0, 110)
        parts.append(f'<path d="M{x-w/2:.0f} {yy:.0f} Q {x-w*0.4:.0f} {yy-hh:.0f} {x:.0f} {yy-hh:.0f} Q {x+w*0.45:.0f} {yy-hh*0.9:.0f} {x+w/2:.0f} {yy:.0f} Z" fill="{color}" filter="url(#{p}-rough)"/>')
        parts.append(f'<path d="M{x-w*0.25:.0f} {yy-hh*0.85:.0f} Q {x:.0f} {yy-hh*1.0:.0f} {x+w*0.2:.0f} {yy-hh*0.8:.0f}" stroke="#ffffff22" stroke-width="8" fill="none"/>')
    return f'<svg class="layer FGCLS" width="{W}" height="{H}" style="z-index:{z};overflow:visible">{"".join(parts)}</svg>'


def pines(p, y, xs, snow=True, color="#2f5a4a", z=15):
    parts = []
    for x, s in xs:
        th = 300 * s
        for k in range(3):
            w = (180 - k * 40) * s
            top = y - th + k * 70 * s
            parts.append(f'<path d="M{x} {top:.0f} L{x + w/2:.0f} {top + 130*s:.0f} L{x - w/2:.0f} {top + 130*s:.0f} Z" fill="{color}" filter="url(#{p}-rough)"/>')
            if snow:
                parts.append(f'<path d="M{x} {top:.0f} L{x + w*0.18:.0f} {top + 46*s:.0f} L{x + 4:.0f} {top + 38*s:.0f} L{x - w*0.18:.0f} {top + 46*s:.0f} Z" fill="#ffffff"/>')
        parts.append(f'<rect x="{x - 14*s:.0f}" y="{y - 70*s + 130*s:.0f}" width="{28*s:.0f}" height="{80*s:.0f}" fill="#4a3424" filter="url(#{p}-rough)"/>')
    drift = f'<path d="M-40 {y+150} Q 260 {y+60} 540 {y+130} T 1120 {y+90} L1120 {H} L-40 {H} Z" fill="#ffffff" filter="url(#{p}-rough)"/>'
    return f'<svg class="layer FGCLS" width="{W}" height="{H}" style="z-index:{z};overflow:visible">{"".join(parts)}{drift}</svg>'


def mist(p, y, color, n=5, seed=1, z=14, op=0.35):
    r = rng(seed)
    out = []
    for k in range(n):
        x = r.randint(-200, W - 200)
        w = r.randint(400, 700)
        out.append(f'<div class="{p}-pt" data-k="drift" data-sp="{r.uniform(40, 90):.1f}" data-ph="{r.uniform(0, 6):.2f}" data-a="30" style="position:absolute;left:{x}px;top:{y + r.randint(-60, 200)}px;width:{w}px;height:{w*0.28:.0f}px;border-radius:50%;background:{color};opacity:{op};z-index:{z}"></div>')
    return "".join(out)


def rooftop(p, y=1330, z=15):
    f = f'filter="url(#{p}-rough)"'
    bricks_ = "".join(f'<rect x="{x}" y="{y + 20 + (k % 2) * 36}" width="66" height="30" fill="#5a3a32"/>' for k, x in enumerate(range(-20, W + 20, 72)))
    birds = "".join(f'<g class="{p}-pigeon" style="transform-origin:{x}px {y}px"><path {f} d="M{x-18} {y} Q {x} {y-34} {x+20} {y-8} L{x+30} {y-14} L{x+22} {y} Z" fill="#8a8f9e"/><rect x="{x+12}" y="{y-24}" width="5" height="5" fill="#111"/></g>' for x in (180, 300, 760, 880))
    return f'''<svg class="layer FGCLS" width="{W}" height="{H}" style="z-index:{z};overflow:visible">
<rect {f} x="-40" y="{y}" width="{W + 80}" height="{H - y + 40}" fill="#6b4438"/>{bricks_}<rect {f} x="-40" y="{y - 14}" width="{W + 80}" height="24" fill="#8a5a4a"/>
<g {f}><rect x="40" y="{y - 260}" width="16" height="250" fill="#3a2a2a"/><rect x="140" y="{y - 260}" width="16" height="250" fill="#3a2a2a"/><rect x="20" y="{y - 420}" width="160" height="170" rx="20" fill="#7a5a3a"/><path d="M10 {y-420} L100 {y-500} L190 {y-420} Z" fill="#4a3424"/></g>
<rect x="960" y="{y - 380}" width="8" height="370" fill="#2a2a30"/><rect x="930" y="{y - 330}" width="68" height="6" fill="#2a2a30"/><rect x="940" y="{y - 280}" width="48" height="6" fill="#2a2a30"/>
<circle id="{p}-antenna" cx="964" cy="{y - 386}" r="10" fill="#ff3030"/>
{birds}</svg>'''


def skyline(p, y, seed=9, z=15):
    r = rng(seed)
    parts, wins = [], []
    x = -30
    k = 0
    while x < W + 20:
        w = r.randint(90, 170)
        h = r.randint(160, 360)
        parts.append(f'<rect x="{x}" y="{y - h}" width="{w}" height="{H}" fill="{r.choice(["#0e1830", "#13203c", "#0b1428"])}" filter="url(#{p}-rough)"/>')
        for i in range(int((w - 20) // 30)):
            for j in range(int(h // 44)):
                wins.append(f'<rect class="{p}-win" data-o="{k}" x="{x + 14 + i*30}" y="{y - h + 20 + j*44}" width="14" height="20" fill="#f7c948" opacity="0"/>')
                k += 1
        x += w + r.randint(0, 20)
    return f'<svg class="layer FGCLS" width="{W}" height="{H}" style="z-index:{z}">{"".join(parts)}{"".join(wins)}</svg>'


def justice_scale(p, cx=540, y=1420, z=16):
    f = f'filter="url(#{p}-rough)"'
    return f'''<div id="{p}-scale" style="position:absolute;left:0;top:0;width:{W}px;height:{H}px;z-index:{z};pointer-events:none">
<svg width="{W}" height="{H}" style="position:absolute;inset:0;overflow:visible">
<rect {f} x="{cx-14}" y="{y-120}" width="28" height="330" fill="#8a6a2a"/><path {f} d="M{cx-120} {y+230} L{cx+120} {y+230} L{cx+60} {y+190} L{cx-60} {y+190} Z" fill="#6b4f1e"/>
<circle cx="{cx}" cy="{y-130}" r="22" fill="#d9a23a"/>
<g id="{p}-beam" style="transform-origin:{cx}px {y-130}px">
 <rect {f} x="{cx-330}" y="{y-140}" width="660" height="20" fill="#d9a23a"/>
 <g id="{p}-panL"><line x1="{cx-310}" y1="{y-130}" x2="{cx-380}" y2="{y-10}" stroke="#d9a23a" stroke-width="4"/><line x1="{cx-310}" y1="{y-130}" x2="{cx-240}" y2="{y-10}" stroke="#d9a23a" stroke-width="4"/>
  <path {f} d="M{cx-400} {y-10} L{cx-220} {y-10} Q {cx-310} {y+60} {cx-400} {y-10} Z" fill="#d9a23a"/>
  <ellipse cx="{cx-310}" cy="{y-60}" rx="54" ry="18" fill="none" stroke="#fff3c4" stroke-width="10"/></g>
 <g id="{p}-panR"><line x1="{cx+310}" y1="{y-130}" x2="{cx+240}" y2="{y-10}" stroke="#d9a23a" stroke-width="4"/><line x1="{cx+310}" y1="{y-130}" x2="{cx+380}" y2="{y-10}" stroke="#d9a23a" stroke-width="4"/>
  <path {f} d="M{cx+220} {y-10} L{cx+400} {y-10} Q {cx+310} {y+60} {cx+220} {y-10} Z" fill="#d9a23a"/>
  <path d="M{cx+270} {y-30} L{cx+284} {y-90} L{cx+300} {y-36} Z M{cx+320} {y-36} L{cx+336} {y-90} L{cx+350} {y-30} Z" fill="#7a0f12"/></g>
</g></svg></div>'''


def tag(text, x, y, w, rot=-2, bg="#efe3c8", color="#141210", size=40, tid=None, z=12, seed=7, extra=""):
    tid_attr = f' id="{tid}"' if tid else ""
    w = max(w, round(len(text) * size * .73 + 70))
    return f'''<div{tid_attr} style="position:absolute;left:{x - w/2:.0f}px;top:{y:.0f}px;width:{w}px;z-index:{z};{extra}">
<div style="{torn_bg(seed, bg, jag=0.08, n=12)};transform:rotate({rot}deg);padding:14px 18px 18px;text-align:center;font-family:'Archivo Black';font-size:{size}px;line-height:1.05;color:{color};white-space:nowrap;filter:drop-shadow(0 5px 0 rgba(0,0,0,.3))">{text}</div></div>'''


def earth(p, eid, cx, cy, r, sea="#2f6fa3", land="#4f9a5a", z=4, glow="#7fb8e6", extra=""):
    f = f'filter="url(#{p}-rough)"'
    s = r / 100
    blobs = (f'<path {f} d="M-60 -50 C -30 -80, 20 -70, 10 -30 C 0 0, -40 10, -62 -16 Z" fill="{land}"/>'
             f'<path {f} d="M20 10 C 60 -10, 90 30, 70 60 C 50 90, 10 80, 14 44 Z" fill="{land}"/>'
             f'<path {f} d="M-70 30 C -50 20, -30 50, -40 70 C -60 80, -80 60, -70 30 Z" fill="{land}"/>')
    return f'''<div id="{eid}" style="position:absolute;left:{cx - r*1.3:.0f}px;top:{cy - r*1.3:.0f}px;width:{r*2.6:.0f}px;height:{r*2.6:.0f}px;z-index:{z};{extra}">
<svg viewBox="-130 -130 260 260" width="{r*2.6:.0f}" height="{r*2.6:.0f}" style="overflow:visible"><circle r="112" fill="{glow}" opacity=".35" filter="url(#{p}-glow)"/>
<circle r="100" fill="{sea}" {f}/><g class="{eid}-land">{blobs}</g><path d="M-70 -60 Q -40 -88 0 -94" stroke="#ffffff66" stroke-width="10" fill="none"/></svg></div>'''


def patchwork(p, pid, cx, cy, r, z=4, extra=""):
    """Battleworld: a planet stitched together from mismatched pieces."""
    f = f'filter="url(#{p}-rough)"'
    cols = ["#c4572a", "#4f9a5a", "#7a5aa8", "#d9a23a", "#2f6fa3", "#8a3a2a", "#3f7a6a", "#c9b48a"]
    pieces = []
    for k in range(8):
        a0, a1 = k * math.pi / 4, (k + 1) * math.pi / 4
        rr = 100
        pieces.append(f'<path {f} d="M0 0 L{rr*math.cos(a0):.0f} {rr*math.sin(a0):.0f} A{rr} {rr} 0 0 1 {rr*math.cos(a1):.0f} {rr*math.sin(a1):.0f} Z" fill="{cols[k]}"/>')
    seams = "".join(f'<path d="M0 0 L{100*math.cos(k*math.pi/4):.0f} {100*math.sin(k*math.pi/4):.0f}" stroke="#1d1410" stroke-width="5" stroke-dasharray="9 7"/>' for k in range(8))
    return f'''<div id="{pid}" style="position:absolute;left:{cx - r*1.3:.0f}px;top:{cy - r*1.3:.0f}px;width:{r*2.6:.0f}px;height:{r*2.6:.0f}px;z-index:{z};{extra}">
<svg viewBox="-130 -130 260 260" width="{r*2.6:.0f}" height="{r*2.6:.0f}" style="overflow:visible"><circle r="116" fill="#f7a234" opacity=".45" filter="url(#{p}-glow)"/>
<g id="{pid}-spin">{"".join(pieces)}{seams}<circle cx="-30" cy="-20" r="22" fill="#3f7a6a"/><circle cx="40" cy="36" r="16" fill="#c4572a"/></g>
<circle r="100" fill="none" stroke="#1d1410" stroke-width="6"/></svg></div>'''


def throne(p, x, y, s=1.0, color="#3a4a3a", trim="#c9a24a", z=4):
    f = f'filter="url(#{p}-rough)"'
    w, h = 420 * s, 640 * s
    return f'''<div style="position:absolute;left:{x - w/2:.0f}px;top:{y - h:.0f}px;width:{w:.0f}px;height:{h:.0f}px;z-index:{z}"><svg viewBox="0 0 420 640" width="{w:.0f}" height="{h:.0f}">
<path {f} d="M60 640 L60 120 L130 30 L210 80 L290 30 L360 120 L360 640 Z" fill="{color}"/>
<path {f} d="M90 640 L90 140 L140 80 L210 120 L280 80 L330 140 L330 640 Z" fill="none" stroke="{trim}" stroke-width="10"/>
<rect {f} x="20" y="420" width="380" height="60" fill="{trim}"/><rect {f} x="10" y="600" width="400" height="40" fill="#1d1d24"/>
<circle cx="210" cy="150" r="26" fill="{trim}"/></svg></div>'''


def portal(p, pid, cx, cy, r, c1="#5dffa0", c2="#1f9e5a", z=3, inner="#0f2a1e"):
    rings = "".join(f'<circle r="{r - k*r*0.16:.0f}" fill="none" stroke="{[c1, c2][k % 2]}" stroke-width="{14 - k*2}" stroke-dasharray="{60 - k*8} {24 + k*4}"/>' for k in range(5))
    return f'''<div id="{pid}" style="position:absolute;left:{cx - r*1.2:.0f}px;top:{cy - r*1.2:.0f}px;width:{r*2.4:.0f}px;height:{r*2.4:.0f}px;z-index:{z}">
<svg viewBox="{-r*1.2:.0f} {-r*1.2:.0f} {r*2.4:.0f} {r*2.4:.0f}" width="{r*2.4:.0f}" height="{r*2.4:.0f}" style="overflow:visible">
<circle r="{r*1.05:.0f}" fill="{c1}" opacity=".45" filter="url(#{p}-glow)"/><circle r="{r:.0f}" fill="{inner}"/>
<g id="{pid}-spin">{rings}</g></svg></div>'''


def burst(bid, x, y, size, c1="#f7f0d8", c2="#f7c948", z=14, p="s1"):
    return f'''<div id="{bid}" style="position:absolute;left:{x - size/2:.0f}px;top:{y - size/2:.0f}px;width:{size}px;height:{size}px;z-index:{z};opacity:0"><svg viewBox="0 0 400 400" width="{size}" height="{size}">
<path filter="url(#{p}-rough)" d="{burst_path(200,200,190,90,14)}" fill="{c1}"/><path filter="url(#{p}-rough)" d="{burst_path(200,200,130,60,12)}" fill="{c2}"/></svg></div>'''


def flash(fid, color="#ffffff", z=20, blend=""):
    return f'<div id="{fid}" class="layer" style="background:{color};opacity:0;z-index:{z};{blend}"></div>'


def cannon(p, cid, x, y, s=1.0, rot=-30, z=5):
    f = f'filter="url(#{p}-rough)"'
    w, h = 300 * s, 300 * s
    return f'''<div id="{cid}" style="position:absolute;left:{x - w/2:.0f}px;top:{y - h:.0f}px;width:{w:.0f}px;height:{h:.0f}px;z-index:{z}"><svg viewBox="0 0 300 300" width="{w:.0f}" height="{h:.0f}" style="overflow:visible">
<g class="{cid}-barrel" style="transform-origin:150px 220px;transform:rotate({rot}deg)"><rect {f} x="120" y="20" width="60" height="200" fill="#6b707c"/><rect {f} x="110" y="20" width="80" height="30" fill="#3a3f4a"/>
<rect x="128" y="60" width="44" height="8" fill="#5dc8ff"/><rect x="128" y="100" width="44" height="8" fill="#5dc8ff"/><rect x="128" y="140" width="44" height="8" fill="#5dc8ff"/></g>
<path {f} d="M60 300 L90 200 L210 200 L240 300 Z" fill="#4a4f5a"/><circle cx="150" cy="220" r="40" fill="#2b2f38"/><circle cx="150" cy="220" r="16" fill="#5dc8ff"/></svg></div>'''


def sentinel(p, sid, x, y, s=1.0, z=5):
    f = f'filter="url(#{p}-rough)"'
    w, h = 420 * s, 760 * s
    return f'''<div id="{sid}" style="position:absolute;left:{x - w/2:.0f}px;top:{y - h:.0f}px;width:{w:.0f}px;height:{h:.0f}px;z-index:{z}"><div class="b {p}-b"><svg viewBox="0 0 420 760" width="{w:.0f}" height="{h:.0f}">
<rect {f} x="90" y="230" width="240" height="330" fill="#7a3a8a"/><rect {f} x="110" y="560" width="80" height="200" fill="#5a2a6a"/><rect {f} x="230" y="560" width="80" height="200" fill="#5a2a6a"/>
<rect {f} x="20" y="240" width="70" height="290" fill="#5a2a6a"/><rect {f} x="330" y="240" width="70" height="290" fill="#5a2a6a"/>
<rect {f} x="120" y="40" width="180" height="190" rx="30" fill="#c9b8d6"/><rect {f} x="110" y="30" width="200" height="50" fill="#7a3a8a"/>
<rect class="{sid}-eyes" x="150" y="110" width="40" height="20" fill="#ffe04a"/><rect class="{sid}-eyes" x="230" y="110" width="40" height="20" fill="#ffe04a"/>
<rect x="170" y="170" width="80" height="12" fill="#5a2a6a"/><circle cx="210" cy="330" r="40" fill="#ffe04a" opacity=".9"/></svg></div></div>'''


def trex_rider(p, rid, x, y, s=1.0, z=8):
    f = f'filter="url(#{p}-rough)"'
    w, h = 520 * s, 440 * s
    return f'''<div id="{rid}" class="{p}-rider" style="position:absolute;left:{x - w/2:.0f}px;top:{y - h:.0f}px;width:{w:.0f}px;height:{h:.0f}px;z-index:{z}"><div class="b {p}-b"><svg viewBox="0 0 520 440" width="{w:.0f}" height="{h:.0f}" style="overflow:visible">
<path {f} d="M520 250 Q420 220 330 230 L300 330 L200 330 L170 250 Q120 240 90 200 L20 210 L10 160 L60 120 L150 110 Q200 170 300 160 Q420 160 520 250 Z" fill="#b8232a"/>
<g class="{rid}-legA" style="transform-origin:250px 320px"><rect {f} x="230" y="300" width="44" height="120" fill="#8a1a1e"/><rect x="220" y="410" width="64" height="20" fill="#5a0f12"/></g>
<g class="{rid}-legB" style="transform-origin:320px 320px"><rect {f} x="300" y="300" width="44" height="120" fill="#a01d22"/><rect x="290" y="410" width="64" height="20" fill="#5a0f12"/></g>
<path {f} d="M10 160 L60 120 L150 110 L120 150 L70 150 L40 175 Z" fill="#8a1a1e"/><rect x="60" y="128" width="12" height="10" fill="#ffe04a"/>
<path d="M30 176 L40 190 L50 176 L60 190 L70 176" stroke="#f4f1ea" stroke-width="5" fill="none"/>
<rect {f} x="150" y="170" width="20" height="40" fill="#8a1a1e"/>
<g transform="translate(250 -40)"><rect {f} x="10" y="80" width="90" height="110" fill="#c22a22"/><rect {f} x="-14" y="86" width="30" height="80" fill="#c22a22"/><rect {f} x="94" y="86" width="30" height="80" fill="#c22a22"/>
<rect {f} x="22" y="20" width="66" height="64" rx="10" fill="#c22a22"/><rect x="22" y="20" width="66" height="16" fill="#1d1414"/><rect x="34" y="50" width="12" height="8" fill="#ffe04a"/><rect x="64" y="50" width="12" height="8" fill="#ffe04a"/>
<rect x="40" y="68" width="30" height="6" fill="#4a0a0a"/><rect x="10" y="180" width="90" height="20" fill="#1d1414"/></g>
</svg></div></div>'''


def capsule(p, k, x, y, look, label, color="#7fe0ff"):
    inner = actor(p, f"cap{k}", look, 75, 236, 0.5, z=1)
    return f'''<div id="{p}-cap{k}w" class="{p}-capsule" style="position:absolute;left:{x - 75}px;top:{y}px;width:150px;height:290px;z-index:8">
<div class="paper" style="position:absolute;inset:0;z-index:1">{inner}</div>
<div class="{p}-glass" style="position:absolute;left:5px;top:10px;width:140px;height:234px;border-radius:64px 64px 16px 16px;background:{color}55;border:6px solid {color};box-shadow:0 0 30px {color};z-index:2"></div>
<div style="position:absolute;left:0;top:238px;width:150px;height:32px;background:#3a3f4a;z-index:3"></div>
<div style="position:absolute;left:-30px;top:240px;width:210px;text-align:center;font-family:'Archivo Black';font-size:28px;color:#f4f1ea;z-index:4;white-space:nowrap">{label}</div></div>'''


def hammer(p, hid, x, y, s=1.0, z=7):
    f = f'filter="url(#{p}-rough)"'
    return f'''<div id="{hid}" style="position:absolute;left:{x - 90*s:.0f}px;top:{y - 200*s:.0f}px;width:{180*s:.0f}px;height:{200*s:.0f}px;z-index:{z};transform-origin:50% 100%"><svg viewBox="0 0 180 200" width="{180*s:.0f}" height="{200*s:.0f}">
<rect {f} x="10" y="120" width="160" height="80" rx="8" fill="#9aa0ab"/><rect x="20" y="132" width="140" height="10" fill="#c9ced6"/><rect {f} x="78" y="0" width="24" height="124" fill="#6b4b2e"/><rect x="74" y="0" width="32" height="14" fill="#3a2a1a"/></svg></div>'''


def note(x, y, c="#f4f1ea", s=1.0, cls=""):
    return f'<div class="{cls}" style="position:absolute;left:{x}px;top:{y}px;width:{60*s:.0f}px;height:{80*s:.0f}px;z-index:18"><svg viewBox="0 0 60 80" width="{60*s:.0f}" height="{80*s:.0f}"><rect x="40" y="4" width="8" height="58" fill="{c}"/><rect x="40" y="4" width="20" height="14" fill="{c}"/><ellipse cx="30" cy="62" rx="18" ry="13" fill="{c}"/></svg></div>'


FALCON = dict(suit="#8a8f9e", accent="#b8232a", mask="eyes", hair="short", hairc="#141414", skin="#7a4a2e", legs="#5a5f6e", boots="#2b2d36", straps=True, cape="#c9ced6")
SHURI = dict(suit="#1d1d24", accent="#8a5ad6", mask="eyes", hair="short", hairc="#141414", skin="#6b3f26", legs="#1d1d24", boots="#8a5ad6", glove="#8a5ad6")
MBAKU = dict(suit="#f1ece0", accent="#6b4b2e", mask="eyes", hair="short", hairc="#141414", skin="#5a3420", legs="#6b4b2e", boots="#3a2a1e", arm="#5a3420")
STRANGE = dict(suit="#1f3c6b", accent="#d9a820", mask="eyes", hair="short", hairc="#3a2a1e", cape="#b8232a", legs="#1d2230", boots="#1d1d24")
DEADPOOL = dict(suit="#b8232a", accent="#1d1d24", mask="spider", legs="#b8232a", boots="#1d1d24", arm="#1d1d24", glove="#b8232a", straps=True)
HULK = dict(suit="#5a3a2a", skin="#3f8a3a", accent="#3a2a1a", mask="eyes", hair="short", hairc="#141414", legs="#5a3a2a", boots="#3f8a3a", arm="#3f8a3a", glove="#3f8a3a", belt=True)
MONICA = dict(suit="#141414", accent="#f4f1ea", mask="eyes", hair="short", hairc="#141414", skin="#6b3f26", legs="#141414", boots="#f4f1ea", glove="#f4f1ea",
              chest='<path FILT d="M100 136 L108 160 L132 164 L112 176 L118 200 L100 186 L82 200 L88 176 L68 164 L92 160 Z" fill="#f4f1ea"/>')
LOGAN = dict(suit="#f2c230", accent="#1f3c8f", mask="domino", maskc="#1f3c8f", hair="short", hairc="#1f3c8f", legs="#1f3c8f", boots="#f2c230", arm="#f2c230", glove="#1f3c8f")


