"""Generates index.html and compositions/*.html for the Avengers: Doomsday paper-cutout explainer.
Run from the project root:  python3 build/gen.py
Re-running overwrites the generated files.
"""
import json, math, random, re, os, html

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ALIGN = json.load(open(os.path.join(ROOT, "build", "align.json")))

W, H = 1080, 1920
N = len(ALIGN)
VO_LEAD = [0.15] + [0.32] * (N - 1)      # VO start inside each scene
TAIL = [0.42] * (N - 1) + [1.9]           # hold after VO ends
WIPE = 0.32

HEADLINES = [
    "DOOM WON",
    "ONE LAST TWIST",
    "WHERE IT STARTED",
    "THE ACCIDENT",
    "12 YEARS OF REVENGE",
    "THE WORLD HEART",
    "THREE WORLDS LEFT",
    "IT'S A TRAP",
    "THE X-MEN FALL",
    "THOR SAW HIS FACE",
    "FROZEN HEROES",
    "BATTLEWORLD BORN",
    "GOD EMPEROR DOOM",
    "BACK IN BLACK",
    "AFTER THE CREDITS",
    "SECRET WARS 2027",
]

# spoken phrase -> on-screen caption (the voice reads numbers and names phonetically)
DISPLAY = [
    ("Robert Downey Junior's", "RDJ's"),
    ("Earth eight twenty-eight", "Earth-828"),
    ("Earth ten thousand five", "Earth-10005"),
    ("Earth six sixteen", "Earth-616"),
    ("T.V.A.,", "TVA,"), ("T.V.A.", "TVA."),
    ("Malakai", "Malachi"),
    ("twelve years", "12 years"),
    ("December seventeenth, twenty twenty-seven.", "Dec. 17, 2027."),
]

# ---------------------------------------------------------------- timing
scenes = []
t = 0.0
for k, a in enumerate(ALIGN):
    dur = round(VO_LEAD[k] + a["dur"] + TAIL[k], 2)
    scenes.append({"i": k + 1, "start": round(t, 2), "dur": dur, "vo": a})
    t += dur
TOTAL = round(t, 2)


def tokens(text):
    """Display words with a spoken-length weight each."""
    marks = {}
    for n, (spoken, shown) in enumerate(DISPLAY):
        if spoken in text:
            key = f"@@{n}@@"
            text = text.replace(spoken, key)
            marks[key] = (shown, spoken)
    out = []
    for w in text.split():
        for key, (shown, spoken) in marks.items():
            if key in w:
                w2 = w.replace(key, shown)
                out.append((w2, len(spoken) + 1.5))
                break
        else:
            out.append((w, len(re.sub(r"[^A-Za-z0-9]", "", w)) + 1.5))
    return out


def word_times(a, lead):
    """Spread words over the detected speech segments by spoken length; break at sentence/comma ends."""
    toks = tokens(a["text"])
    segs = a["segs"]
    S = sum(e - s for s, e in segs)
    tot = sum(wt for _, wt in toks)

    def at(f):
        x = f * S
        for s, e in segs:
            if x <= e - s:
                return s + x
            x -= e - s
        return segs[-1][1]
    out, cur, acc = [], [], 0.0
    for w, wt in toks:
        t0, t1 = at(acc / tot), at((acc + wt) / tot)
        acc += wt
        cur.append((w, round(t0 + lead, 3), round(t1 + lead, 3)))
        if re.search(r"[.,?!:]$", w):
            out.append(cur); cur = []
    if cur:
        out.append(cur)
    return out


def chunk(words, maxw=3):
    n = len(words)
    k = math.ceil(n / maxw)
    size = math.ceil(n / k)
    return [words[i:i + size] for i in range(0, n, size)]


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
    parts.append(f'<g class="{cp}-armL"><rect {f} x="34" y="132" width="26" height="108" fill="{arm}"/><rect {f} x="32" y="222" width="30" height="26" fill="{glove}"/></g>')
    parts.append(f'<g class="{cp}-armR"><rect {f} x="140" y="132" width="26" height="108" fill="{arm}"/><rect {f} x="138" y="222" width="30" height="26" fill="{glove}"/></g>')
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


# ---------------------------------------------------------------- scene shell
SHARED_CSS = """
#root{position:absolute;inset:0;overflow:hidden;background:var(--bg);font-family:'Archivo Black',sans-serif}
.layer{position:absolute;inset:0}
.act{position:absolute}
.act .b{position:absolute;inset:0}
.paper{position:absolute;inset:0;z-index:6;filter:drop-shadow(0 7px 0 rgba(0,0,0,.28))}
.grain{position:absolute;inset:0;pointer-events:none;mix-blend-mode:multiply;opacity:.35;z-index:40;
 background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400'><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' seed='3'/><feColorMatrix values='0 0 0 0 0.35  0 0 0 0 0.3  0 0 0 0 0.25  0 0 0 0.55 0'/></filter><rect width='400' height='400' filter='url(%23g)'/></svg>");}
.fibers{position:absolute;inset:0;pointer-events:none;opacity:.18;z-index:41;
 background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='600' height='600'><filter id='f'><feTurbulence type='turbulence' baseFrequency='0.012 0.09' numOctaves='2' seed='9'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1.4 -0.7'/></filter><rect width='600' height='600' filter='url(%23f)'/></svg>");}
.vign{position:absolute;inset:0;z-index:42;pointer-events:none;background:radial-gradient(ellipse at 50% 45%,rgba(0,0,0,0) 55%,rgba(0,0,0,.45) 100%)}
.banner{position:absolute;left:90px;width:800px;top:268px;height:128px;z-index:30}
.banner .strip{position:absolute;inset:0;display:flex;align-items:center;justify-content:center}
.banner .strip span{font-family:'Archivo Black',sans-serif;font-size:56px;line-height:1;color:#141210;letter-spacing:-.5px;text-align:center;padding:0 40px}
.banner .tape{position:absolute;width:110px;height:50px;background:rgba(214,196,140,.92);top:-18px;box-shadow:0 2px 0 rgba(0,0,0,.12)}
.cap{position:absolute;left:175px;width:650px;top:950px;height:220px;z-index:31}
.chunk{position:absolute;inset:0;display:flex;flex-wrap:wrap;align-content:flex-end;justify-content:center;gap:8px 12px;padding-bottom:10px}
.w{display:inline-block;position:relative}
.w .wp{display:block;color:#fbeedd;font-family:'Playfair Display',serif;font-weight:900;font-size:66px;line-height:1;
 padding:12px 22px 20px;text-shadow:0 3px 0 rgba(60,20,8,.55)}
.w.hot .wp{color:#a81f26;text-shadow:none}
.wipe{position:absolute;left:-40px;width:1160px;top:0;height:2200px;z-index:60;background:#2a2320}
.wipe .edge{position:absolute;left:0;width:100%;height:70px}
"""


def banner(p, text, seed):
    tp = torn_bg(seed, "#efe3c8", jag=0.07, n=22)
    return f"""<div id="{p}-banner" class="banner"><div class="{p}-bannerin" style="position:absolute;inset:0">
<div class="strip" style="{tp}"><span>{esc(text)}</span></div>
<div class="tape" style="left:-30px;transform:rotate(-24deg)"></div>
<div class="tape" style="right:-30px;transform:rotate(22deg)"></div>
</div></div>"""


HOT = {"Doom", "Doom.", "Doom's", "won.", "Battleworld.", "Battleworld", "Iron", "Man", "twist", "Wars.", "Steve", "Loki", "James.", "explosion", "revenge.", "sorcery,", "World", "Heart", "three", "trap.", "collide.", "Sentinels", "kill", "Beast", "Nightcrawler.", "Hulk,", "Captain", "Marvel", "Cyclops", "Thor", "Tony", "Stark's", "kills", "stasis.", "Scarlet", "Witch,", "innocent.", "God", "Emperor.", "Emperor", "brainwashed.", "Nomad.", "Stark", "Back", "Black.", "Red", "Hulks", "T-Rexes", "Planet", "Hulk,", "2027.", "Odinforce,", "Mjolnir"}


def captions(p, a, lead, scene_dur):
    clauses = word_times(a, lead)
    raw = []
    for cw in clauses:
        parts = chunk(cw, 4)
        for ch in parts:
            # tuck a short clause into the previous chunk when it still fits
            if raw and len(raw[-1]) + len(ch) <= 4 and len(ch) <= 2:
                raw[-1] = raw[-1] + ch
            else:
                raw.append(ch)
    # shift words so each chunk's last word stays up >= 0.55 s and each chunk >= 0.9 s
    chunks = []
    prev_last, prev_start = -9, -9
    for ch in raw:
        start = min(max(ch[0][1], prev_last + 0.45, prev_start + 0.8), ch[0][1] + 0.35)
        shift = start - ch[0][1]
        nch = [(w, round(t0 + shift, 3), round(t1 + shift, 3)) for (w, t0, t1) in ch]
        chunks.append(nch)
        prev_last, prev_start = nch[-1][1], nch[0][1]
    html_parts, js = [], []
    for n, ch in enumerate(chunks):
        s = max(0.0, ch[0][1] - 0.06)
        e = chunks[n + 1][0][1] - 0.06 if n + 1 < len(chunks) else min(scene_dur - 0.05, max(ch[-1][2] + 1.6, ch[-1][1] + 0.8))
        # if the gap to the next chunk is long, still hold through it (reading time)
        words = []
        for m, (w, w0, w1) in enumerate(ch):
            w0 = max(s + 0.06, min(w0, e - 0.62 - (len(ch) - 1 - m) * 0.08))
            wid = f"{p}-c{n}w{m}"
            hot = " hot" if w in HOT else ""
            clip = torn_bg(sum(map(ord, p)) * 131 + n * 17 + m, "#f3e7c9" if hot else "#b9481f", jag=0.09, n=8)
            rot = (((sum(map(ord, p)) * 7 + n * 13 + m * 29) % 100) / 100 - 0.5) * 5
            words.append(f'<span class="w{hot}" id="{wid}"><span class="wp" style="{clip};transform:rotate({rot:.1f}deg)">{esc(w)}</span></span>')
            js.append(f'tl.fromTo("#{wid}",{{opacity:0,scale:.55,y:24}},{{opacity:1,scale:1,y:0,duration:.16,ease:"back.out(2.2)"}},{w0:.3f});')
        html_parts.append(f'<div id="{p}-c{n}" class="chunk clip" data-start="{s:.3f}" data-duration="{e - s:.3f}" data-track-index="5">{"".join(words)}</div>')
    return "\n".join(html_parts), "\n".join(js), chunks


def boil_js(p):
    return f"""
  (function(){{
    var els = document.querySelectorAll('.{p}-b');
    var seed = {sum(map(ord, p)) * 97};
    function rnd(){{ seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296 - 0.5; }}
    var steps = Math.ceil(D * 12);
    els.forEach(function(el){{
      for (var k = 0; k <= steps; k++) {{
        tl.set(el, {{x: rnd()*2.6, y: rnd()*2.6, rotation: rnd()*0.9}}, k/12);
      }}
    }});
    var fl = document.querySelectorAll('.{p}-flame');
    fl.forEach(function(el){{
      for (var k = 0; k <= steps; k++) {{
        tl.set(el, {{scaleY: 1 + rnd()*0.14, scaleX: 1 + rnd()*0.08, skewX: rnd()*6}}, k/12);
      }}
    }});
  }})();"""


def wipe_html(p, first, last):
    out = []
    if not first:
        out.append(f'<div id="{p}-wipein" class="wipe"><div class="edge" style="bottom:-30px;{torn_bg(12, '#e2673a', jag=0.4, n=30)}"></div></div>')
    if not last:
        out.append(f'<div id="{p}-wipeout" class="wipe"><div class="edge" style="top:-30px;{torn_bg(14, '#e2673a', jag=0.4, n=30)}"></div></div>')
    return "\n".join(out)


def wipe_js(p, first, last, D):
    js = []
    if not first:
        js.append(f'tl.fromTo("#{p}-wipein",{{y:0}},{{y:-2300,duration:{WIPE},ease:"power3.out"}},0);')
    if not last:
        js.append(f'tl.fromTo("#{p}-wipeout",{{y:2000}},{{y:-120,duration:{WIPE},ease:"power3.in"}},{D - WIPE:.3f});')
    return "\n".join(js)


def banner_js(p, first):
    if first:
        return f'tl.fromTo(".{p}-bannerin",{{rotation:-1.5,scale:1.02}},{{rotation:-1,scale:1,duration:.6,ease:"power2.out"}},0);'
    return f'tl.fromTo(".{p}-bannerin",{{y:-260,rotation:-7}},{{y:0,rotation:-1,duration:.55,ease:"back.out(1.6)"}},0.12);'


def scene_file(sc, bg, body, act_js, noidle=()):
    p = f"s{sc['i']}"
    D = sc["dur"]
    first, last = sc["i"] == 1, sc["i"] == len(scenes)
    lead = VO_LEAD[sc["i"] - 1]
    cap_html, cap_js, chunks = captions(p, sc["vo"], lead, D)
    sc["chunks"] = chunks
    return f"""<template>
<style>
{SHARED_CSS}
#root{{--bg:{bg}}}
</style>
<div id="root" data-composition-id="{p}" data-width="{W}" data-height="{H}" data-layout-allow-overflow data-layout-allow-overlap>
{defs(p)}
<div id="{p}-cam" class="layer" style="z-index:1">
{body.replace("FARCLS", p + "-far").replace("FGCLS", p + "-fg")}
</div>
{banner(p, HEADLINES[sc['i']-1], sc['i']*31)}
<div class="cap" id="{p}-cap">
{cap_html}
</div>
<div class="grain"></div><div class="fibers"></div><div class="vign"></div>
{wipe_html(p, first, last)}
</div>
<script>
(function(){{
  var D = {D};
  var tl = gsap.timeline({{paused:true}});
  var CAM = "#{p}-cam", NOIDLE = {json.dumps(list(noidle))};
  {LIFE_JS.replace("PFX", p)}
  {banner_js(p, first)}
  {act_js}
  {cap_js}
  {wipe_js(p, first, last, D)}
  {boil_js(p)}
  {PTS_JS.replace("PFX", p)}
  window.__timelines["{p}"] = tl;
}})();
</script>
</template>
"""


# ---------------------------------------------------------------- backgrounds
def bricks(p, color, mortar, y0=380, y1=1500, seed=1):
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


def floor(p, color, y=1330, seed=2):
    return f'<div class="layer" style="top:{y}px;{torn_bg(seed, color, jag=0.02, n=20)}"></div>'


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


# ---------------------------------------------------------------- sound map (scene-local times)
SFX = {
    1: [("impact-bass-1", 0.6, 0.9), ("whoosh-cinematic", 4.6, 0.6), ("impact-bass-2", 4.6, 0.8)],
    2: [("whoosh", 2.4, 0.7), ("impact-bass-1", 2.6, 0.7), ("pop", 9.35, 0.7)],
    3: [("sparkle", 3.3, 0.5), ("whoosh-short", 4.9, 0.4), ("pop", 7.6, 0.6)],
    4: [("riser", 5.8, 0.6), ("impact-bass-2", 5.8, 1.0)],
    5: [("sparkle", 6.0, 0.5), ("impact-bass-1", 7.6, 0.8)],
    6: [("whoosh-short", 0.75, 0.5), ("sparkle", 3.3, 0.5), ("impact-bass-2", 7.3, 0.8)],
    7: [("pop", 4.3, 0.6), ("pop", 6.9, 0.6), ("pop", 9.25, 0.6)],
    8: [("impact-bass-1", 6.2, 0.8), ("impact-bass-2", 9.6, 0.7)],
    9: [("whoosh-short", 1.8, 0.5), ("impact-bass-2", 6.3, 0.8), ("impact-bass-1", 8.1, 0.6), ("whoosh-short", 9.5, 0.6), ("whoosh", 11.3, 0.5)],
    10: [("impact-bass-1", 1.5, 0.7), ("whoosh-short", 4.4, 0.6), ("impact-bass-2", 8.05, 0.9)],
    11: [("sparkle", 3.15, 0.35), ("sparkle", 6.5, 0.35), ("sparkle", 9.9, 0.35), ("whoosh-cinematic", 12.9, 0.5)],
    12: [("riser", 12.7, 0.7), ("impact-bass-2", 12.7, 1.0), ("sparkle", 12.75, 0.5)],
    13: [("impact-bass-1", 1.5, 0.6), ("whoosh", 8.6, 0.5), ("pop", 11.8, 0.7)],
    14: [("whoosh-cinematic", 3.6, 0.6), ("impact-bass-2", 3.6, 1.0), ("pop", 9.2, 0.7)],
    15: [("impact-bass-1", 4.9, 0.6), ("whoosh", 6.1, 0.6)],
    16: [("impact-bass-1", 4.45, 0.7), ("impact-bass-2", 6.65, 0.7), ("pop", 8.6, 0.7)],
}
PEAK = {"impact-bass-1": 0.07, "impact-bass-2": 0.37, "pop": 0.12, "riser": 3.97, "sparkle": 0.03,
        "whoosh-cinematic": 2.55, "whoosh-short": 0.16, "whoosh": 0.16}


exec(open(os.path.join(ROOT, "build", "v2.py")).read())
exec(open(os.path.join(ROOT, "build", "scenes3.py")).read())

import subprocess
def adur(path):
    return round(float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",os.path.join(ROOT,path)]).decode()),3)


def main():
    bodies = build3()
    os.makedirs(os.path.join(ROOT, "compositions"), exist_ok=True)
    hosts, audio = [], []
    for sc in scenes:
        bg, body, js, noidle = bodies[sc["i"]]
        open(os.path.join(ROOT, "compositions", f"s{sc['i']}.html"), "w").write(scene_file(sc, bg, body, js, noidle))
        hosts.append(f'<div id="s{sc["i"]}" data-composition-id="s{sc["i"]}" data-composition-src="compositions/s{sc["i"]}.html" data-start="{sc["start"]}" data-duration="{sc["dur"]}" data-track-index="1" data-track-kind="graphics" data-width="{W}" data-height="{H}"></div>')
        vstart = round(sc["start"] + VO_LEAD[sc["i"] - 1], 3)
        audio.append(f'<audio id="vo{sc["i"]}" class="clip" src="assets/vo/p{sc["i"]}.wav" data-start="{vstart}" data-duration="{adur(f'assets/vo/p{sc["i"]}.wav')}" data-track-index="2" data-volume="1"></audio>')
        # whoosh on every seam (peak on the cut), rotating takes
        if sc["i"] > 1:
            take = ["whoosh", "whoosh-short"][sc["i"] % 2]
            st = round(sc["start"] - PEAK[take] + 0.03, 3)
            audio.append(f'<audio id="seam{sc["i"]}" class="clip" src="assets/sfx/{take}.mp3" data-start="{st}" data-duration="{adur(f'assets/sfx/{take}.mp3')}" data-track-index="3" data-volume="0.45"></audio>')
        for n, (name, t_local, vol) in enumerate(SFX.get(sc["i"], [])):
            st = round(sc["start"] + t_local - PEAK[name] + 0.033, 3)
            audio.append(f'<audio id="fx{sc["i"]}_{n}" class="clip" src="assets/sfx/{name}.mp3" data-start="{max(0, st)}" data-duration="{min(adur(f'assets/sfx/{name}.mp3'), round(TOTAL-max(0,st),3))}" data-track-index="4" data-volume="{vol}"></audio>')
    index = f"""<!doctype html>
<html lang="en" data-resolution="portrait">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width={W}, height={H}" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ margin: 0; width: {W}px; height: {H}px; overflow: hidden; background: #1c1416; }}
      #root {{ position: relative; width: 100%; height: 100%; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{TOTAL}" data-width="{W}" data-height="{H}">
      {chr(10).join('      ' + h for h in hosts)}
      {chr(10).join('      ' + a for a in audio)}
    </div>
    <script>
      window.__timelines = window.__timelines || {{}};
      window.__timelines["main"] = gsap.timeline({{ paused: true }});
    </script>
  </body>
</html>
"""
    open(os.path.join(ROOT, "index.html"), "w").write(index)
    json.dump([{"i": s["i"], "start": s["start"], "dur": s["dur"], "chunks": s["chunks"]} for s in scenes],
              open(os.path.join(ROOT, "build", "timing.json"), "w"), indent=1)
    print("total", TOTAL, [(s["i"], s["start"], s["dur"]) for s in scenes])


main()
