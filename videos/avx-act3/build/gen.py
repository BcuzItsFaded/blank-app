"""Generates index.html and compositions/*.html for the AvX Act Three paper-cutout Short.
Run from the project root:  python3 build/gen.py
Re-running overwrites the generated files.
"""
import json, math, random, re, os, html

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ALIGN = json.load(open(os.path.join(ROOT, "build", "align.json")))

W, H = 1080, 1920
VO_LEAD = [0.15] + [0.40] * 9      # VO start inside each scene
TAIL = [0.9] * 7 + [1.5, 0.9, 2.6]          # hold after VO ends
WIPE = 0.32

HEADLINES = [
    "HE GOT IT ALL",
    "ONLY FOUR LEFT",
    "THE HIDDEN CITY",
    "AND IT HUNTS",
    "DOWN TO TWO",
    "HE CROSSED THE LINE",
    "AN UNLIKELY TEAM",
    "NO MORE PHOENIX",
    "MUTANTS ARE BACK",
    "WAS HE RIGHT?",
]

# clause merges where the speaker ran two clauses together
MERGE = {8: [(1, 2)], 10: [(2, 3)]}

# ---------------------------------------------------------------- timing
scenes = []
t = 0.0
for k, a in enumerate(ALIGN):
    dur = round(VO_LEAD[k] + a["dur"] + TAIL[k], 2)
    scenes.append({"i": k + 1, "start": round(t, 2), "dur": dur, "vo": a})
    t += dur
TOTAL = round(t, 2)


def word_times(a, lead):
    clauses = list(a["clauses"])
    for (x, y) in reversed(MERGE.get(a["i"], [])):
        clauses[x:y + 1] = [" ".join(clauses[x:y + 1])]
    segs = a["segs"]
    assert len(clauses) == len(segs), (a["i"], clauses, segs)
    out = []  # list of clauses: list of (word, t0, t1)
    for c, (s0, s1) in zip(clauses, segs):
        words = c.split()
        weights = [len(re.sub(r"[^A-Za-z0-9]", "", w)) + 1.5 for w in words]
        tot = sum(weights)
        acc = s0
        cw = []
        for w, wt in zip(words, weights):
            d = (s1 - s0) * wt / tot
            cw.append((w, round(acc + lead, 3), round(acc + d + lead, 3)))
            acc += d
        out.append(cw)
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
.cap{position:absolute;left:125px;width:740px;top:950px;height:220px;z-index:31}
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


HOT = {"killed", "Phoenix", "Phoenix,", "Phoenix.", "four", "fire.", "stronger.", "two", "Dark", "X.", "hope", "Witch.", "mutants.", "villain?", "hero,", "prison,", "mutants", "Cyclops."}


def captions(p, a, lead, scene_dur):
    clauses = word_times(a, lead)
    raw = []
    for cw in clauses:
        for ch in chunk(cw, 4):
            raw.append(ch)
    # shift words so each chunk's last word stays up >= 0.55 s and each chunk >= 0.9 s
    chunks = []
    prev_last, prev_start = -9, -9
    for ch in raw:
        start = max(ch[0][1], prev_last + 0.55, prev_start + 0.9)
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
    first, last = sc["i"] == 1, sc["i"] == 10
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


# ---------------------------------------------------------------- scenes
def build():
    bodies = {}

    # 1 HOOK — Dark Phoenix Cyclops in a purple hall
    p = "s1"
    bodies[1] = ("#3b2d55", f"""
{bricks(p, '#4a3a6b', '#2c2140', seed=1)}
{gothic_window(p, 60, 420)}{gothic_window(p, 870, 420)}
{floor(p, '#231a33', 1240, 3)}
{magic_circle(p, 540, 1230, 380, 90, '#ff5a2a', 's1-circle')}
<div class="paper">{actor(p, 'cyc', DARKCYC, 540, 1210, 1.95, wings=DARKFIRE, aura='#ff3b1f')}</div>
""", """
tl.fromTo("#s1-cyc",{scale:1.0,y:0},{scale:1.04,y:-10,duration:4.4,ease:"sine.inOut"},0);
tl.fromTo(".s1-cyc-visor",{fill:"#ff2a2a"},{fill:"#ffd0c0",duration:.12,ease:"none",yoyo:true,repeat:5},3.0);
tl.fromTo(".s1-circle",{opacity:.55},{opacity:1,duration:.4,ease:"power2.out"},3.0);
""")

    # 2 — five hosts, Namor torn away, power flows to the four
    p = "s2"
    xs = [150, 345, 540, 735, 930]
    looks = [("namor", NAMOR), ("cyc", CYC), ("emma", EMMA), ("col", COLOSSUS), ("mag", MAGIK)]
    acts = "".join(f'<div class="paper">{actor(p, n, l, x, 1180, 0.92, wings=FIRE if n != "emma" else WHITEFIRE, z=5+i)}</div>' for i, ((n, l), x) in enumerate(zip(looks, xs)))
    bodies[2] = ("#1d2a44", f"""
{stars(p, 50, 7)}
<svg class="layer" width="{W}" height="{H}"><circle cx="820" cy="470" r="90" fill="#efe3c8" filter="url(#{p}-rough)"/><circle cx="790" cy="450" r="16" fill="#d7c9a8"/><circle cx="850" cy="500" r="11" fill="#d7c9a8"/></svg>
{floor(p, '#8e8a86', 1150, 4)}
{acts}
{spark_field(p, 'shard', 14, 21, 150, 900, 300)}
""", """
var tNamor = 4.6;
tl.fromTo("#s2-namor",{y:0,rotation:0,opacity:1},{y:900,rotation:-38,opacity:1,duration:.7,ease:"power3.in"},tNamor);
gsap.utils.toArray(".s2-shard").forEach(function(el,i){
  var tx = [345,540,735,930][i%4] - 150;
  tl.fromTo(el,{x:0,y:0,opacity:0},{opacity:1,duration:.05},tNamor+0.05);
  tl.to(el,{x:tx + (i%3-1)*20,y:-60 - (i%5)*30,duration:.8,ease:"power2.inOut"},tNamor+0.1+i*0.03);
  tl.to(el,{opacity:0,duration:.15},tNamor+0.95+i*0.03);
});
["#s2-cyc","#s2-emma","#s2-col","#s2-mag"].forEach(function(id,i){
  tl.fromTo(id,{scale:1},{scale:1.12,duration:.5,ease:"back.out(2)"},tNamor+0.9+i*0.08);
});
tl.fromTo(".s2-flame",{opacity:.85},{opacity:1,duration:.3},0);
""")

    # 3 — K'un-Lun: Hope meditates, flames circle, Iron Fist watches
    p = "s3"
    orbit = "".join(f'<div class="s3-orb" style="position:absolute;left:510px;top:960px;width:60px;height:80px;z-index:9"><svg viewBox="0 0 60 80" width="60" height="80"><path filter="url(#s3-rough)" d="M30 0 C 50 30, 60 50, 30 80 C 0 50, 10 30, 30 0 Z" fill="{c}"/><path d="M30 30 C 40 45, 42 60, 30 74 C 18 60, 20 45, 30 30 Z" fill="#f7c948"/></svg></div>' for c in ["#e0402b", "#f08a24", "#e0402b", "#f08a24", "#e0402b", "#f08a24"])
    bodies[3] = ("#b9d3e4", f"""
{mountains(p, '#7c93ab', '#f4f7fb', 1000, 3, 520)}
{mountains(p, '#9fb4c8', '#ffffff', 1080, 8, 380)}
<svg class="layer" width="{W}" height="{H}"><g filter="url(#s3-rough)">
<rect x="300" y="760" width="480" height="230" fill="#b8232a"/><path d="M240 780 L540 620 L840 780 Z" fill="#3a2a2a"/>
<path d="M300 690 L540 560 L780 690 Z" fill="#b8232a"/><rect x="480" y="850" width="120" height="140" fill="#2a1a1a"/>
</g></svg>
{floor(p, '#f4f7fb', 1080, 5)}
<div class="paper">{actor(p, 'iron', IRONFIST, 860, 1250, 1.05, z=6)}</div>
<div class="paper">{actor(p, 'hope', HOPE, 520, 1300, 1.25, z=7)}</div>
<div class="paper" id="s3-orbs" style="position:absolute;inset:0;z-index:9">{orbit}</div>
""", """
var orbs = gsap.utils.toArray(".s3-orb");
var steps = Math.ceil(D*30);
orbs.forEach(function(el,i){
  for (var k=0;k<=steps;k+=2){
    var t=k/30, a=t*1.6 + i*Math.PI/3, r=Math.min(1,t/1.2);
    tl.set(el,{x:Math.cos(a)*230*r, y:Math.sin(a)*70*r - 120, scale:0.7+0.4*r*(0.6+0.4*Math.sin(a)) , opacity:r},t);
  }
});
tl.fromTo("#s3-hope",{y:30},{y:0,duration:1.2,ease:"power2.out"},0.2);
tl.fromTo("#s3-iron",{x:200},{x:0,duration:.9,ease:"expo.out"},0.9);
""")

    # 4 — AND IT HUNTS: the reel homage, a scrying circle with a target over the map
    p = "s4"
    hunters = "".join(f'<div class="s4-hunter" style="position:absolute;left:{x}px;top:{y}px;width:80px;height:120px;z-index:8"><svg viewBox="0 0 80 120" width="80" height="120"><path filter="url(#s4-rough)" d="M40 0 C 70 30, 80 60, 60 120 L20 120 C 0 60, 10 30, 40 0 Z" fill="#e0402b"/><path d="M40 30 C 55 50, 60 80, 48 110 L32 110 C 20 80, 25 50, 40 30 Z" fill="#f7c948"/></svg></div>' for x, y in [(240, 520), (760, 520), (240, 1020), (760, 1020)])
    bodies[4] = ("#3b2d55", f"""
{bricks(p, '#4a3a6b', '#2c2140', seed=4)}
<div class="layer" style="z-index:4"><svg width="{W}" height="{H}">
<circle cx="540" cy="790" r="370" fill="#1d2b22" filter="url(#s4-rough)"/>
<circle cx="540" cy="790" r="370" fill="none" stroke="#5dffa0" stroke-width="22" filter="url(#s4-glow)" opacity=".85"/>
<circle cx="540" cy="790" r="370" fill="none" stroke="#9cffc4" stroke-width="8"/>
</svg></div>
<div class="layer" style="z-index:5;clip-path:circle(360px at 540px 790px)">
{mountains(p, '#3f5a4a', '#cfe9d8', 1000, 9, 330)}
<svg class="layer" width="{W}" height="{H}"><g filter="url(#s4-rough)"><rect x="500" y="770" width="80" height="60" fill="#b8232a"/><path d="M480 775 L540 735 L600 775 Z" fill="#3a2a2a"/></g></svg>
</div>
{hunters}
<div id="s4-target" style="position:absolute;left:390px;top:640px;width:300px;height:300px;z-index:10"><svg viewBox="0 0 300 300" width="300" height="300">
<circle cx="150" cy="150" r="110" fill="none" stroke="#e0242a" stroke-width="12" filter="url(#s4-rough)"/>
<rect x="144" y="0" width="12" height="90" fill="#e0242a"/><rect x="144" y="210" width="12" height="90" fill="#e0242a"/>
<rect x="0" y="144" width="90" height="12" fill="#e0242a"/><rect x="210" y="144" width="90" height="12" fill="#e0242a"/></svg></div>
""", """
tl.fromTo("#s4-target",{x:-260,y:-200,rotation:-20,scale:1.3},{x:200,y:-120,rotation:10,scale:1,duration:1.2,ease:"power2.inOut"},0.2);
tl.to("#s4-target",{x:-150,y:160,rotation:-6,duration:1.1,ease:"power2.inOut"},1.4);
tl.to("#s4-target",{x:0,y:20,rotation:0,scale:.82,duration:.6,ease:"expo.out"},2.6);
gsap.utils.toArray(".s4-hunter").forEach(function(el,i){
  var dx=[1,-1,1,-1][i], dy=[1,1,-1,-1][i];
  tl.fromTo(el,{x:-dx*180,y:-dy*120,opacity:0},{x:0,y:0,opacity:1,duration:.7,ease:"power3.out"},0.5+i*0.12);
  tl.to(el,{x:dx*90,y:dy*60,duration:1.6,ease:"power1.in"},3.0);
  tl.to(el,{scale:1.35,duration:.4,ease:"back.out(2.5)"},5.95+i*0.05);
});
""")

    # 5 — Spider-Man tricks Colossus and Magik
    p = "s5"
    sky = ''.join(f'<rect x="{x}" y="{y}" width="{w}" height="{H}" fill="{c}" filter="url(#s5-rough)"/>' for x, y, w, c in [(-20, 820, 220, '#4b4a5a'), (180, 700, 180, '#5c5b6c'), (360, 880, 200, '#4b4a5a'), (560, 760, 170, '#5c5b6c'), (730, 640, 200, '#4b4a5a'), (930, 860, 200, '#5c5b6c')])
    bodies[5] = ("#e9a25a", f"""
<svg class="layer" width="{W}" height="{H}"><circle cx="540" cy="760" r="300" fill="#f7c948" opacity=".7" filter="url(#s5-rough)"/>{sky}</svg>
{floor(p, '#3a3946', 1200, 6)}
<div class="paper">{actor(p, 'col', COLOSSUS, 300, 1260, 1.25, z=6)}</div>
<div class="paper">{actor(p, 'mag', MAGIK, 780, 1260, 1.15, z=6)}</div>
<div id="s5-boom" style="position:absolute;left:340px;top:640px;width:400px;height:400px;z-index:7"><svg viewBox="0 0 400 400" width="400" height="400"><path filter="url(#s5-rough)" d="{burst_path(200,200,190,90,14)}" fill="#f7f0d8"/><path filter="url(#s5-rough)" d="{burst_path(200,200,130,60,12)}" fill="#f7c948"/></svg></div>
<div id="s5-spidey" style="position:absolute;left:0;top:0;width:{W}px;height:{H}px;z-index:9;pointer-events:none">
 <svg width="{W}" height="{H}" style="position:absolute;inset:0"><line id="s5-web" x1="540" y1="170" x2="540" y2="560" stroke="#f4f1ea" stroke-width="5"/></svg>
 <div id="s5-sp" class="paper" style="position:absolute;left:460px;top:480px;width:160px;height:304px">{actor(p, 'spi', SPIDEY, 80, 304, 0.8)}</div>
</div>
""", """
tl.fromTo("#s5-spidey",{rotation:-55,transformOrigin:"540px 170px"},{rotation:40,duration:2.4,ease:"sine.inOut"},0);
tl.to("#s5-spidey",{rotation:-70,y:-80,duration:1.6,ease:"power2.in"},4.4);
tl.fromTo("#s5-col",{x:-60},{x:110,duration:.6,ease:"power3.in"},2.6);
tl.fromTo("#s5-mag",{x:60},{x:-110,duration:.6,ease:"power3.in"},2.6);
tl.fromTo("#s5-boom",{scale:0,opacity:0,rotation:-20},{scale:1,opacity:1,rotation:0,duration:.25,ease:"back.out(2)"},3.2);
tl.to("#s5-boom",{scale:1.25,opacity:0,duration:.4,ease:"power2.in"},3.75);
tl.to("#s5-col",{rotation:-80,x:-40,y:120,duration:.55,ease:"power2.in"},4.35);
tl.to("#s5-mag",{rotation:80,x:40,y:120,duration:.55,ease:"power2.in"},4.42);
""")

    # 6 — Cyclops takes Emma's power, kills Xavier (no gore: he falls, the chair rolls)
    p = "s6"
    bodies[6] = ("#2a0d10", f"""
{bricks(p, '#4a1c20', '#1d0a0c', seed=6)}
{floor(p, '#160709', 1240, 7)}
<div class="paper">{actor(p, 'emma', EMMA, 860, 1200, 1.0, z=5, wings=WHITEFIRE)}</div>
<div class="paper">{actor(p, 'cyc', CYC, 330, 1240, 1.45, z=6, wings=FIRE)}</div>
<div class="paper">{actor(p, 'dark', DARKCYC, 330, 1240, 1.45, z=7, wings=DARKFIRE, aura='#ff2a1a')}</div>
<div id="s6-xav" class="paper" style="position:absolute;left:640px;top:880px;width:300px;height:360px;z-index:8">
  <svg viewBox="0 0 300 360" width="300" height="360" style="position:absolute;inset:0"><g filter="url(#s6-rough)">
  <circle id="s6-wheel" cx="170" cy="280" r="70" fill="none" stroke="#9aa0ab" stroke-width="14"/><rect x="60" y="180" width="160" height="22" fill="#6b707c"/><rect x="200" y="80" width="20" height="120" fill="#6b707c"/></g></svg>
  <div id="s6-xbody" style="position:absolute;left:20px;top:-40px;width:200px;height:300px">{actor(p, 'x', XAVIER, 100, 300, 0.8)}</div>
</div>
<div id="s6-flash" class="layer" style="background:#ff3b1f;opacity:0;z-index:20;mix-blend-mode:screen"></div>
{spark_field(p, 'ribbon', 16, 61, 860, 900, 200, colors=('#ffffff', '#e8eef7', '#cfd9ea'))}
""", """
tl.set("#s6-dark",{opacity:0},0);
tl.set("#s6-xav",{opacity:0},0);
gsap.utils.toArray(".s6-ribbon").forEach(function(el,i){
  tl.fromTo(el,{x:0,y:0,opacity:0},{opacity:1,duration:.05},1.2+i*0.05);
  tl.to(el,{x:-530+(i%4)*15,y:-60+(i%5)*20,duration:.7,ease:"power2.in"},1.25+i*0.05);
  tl.to(el,{opacity:0,duration:.1},1.95+i*0.05);
});
tl.to("#s6-emma",{y:60,rotation:12,opacity:.55,duration:.8,ease:"power2.in"},1.6);
tl.to(".s6-emma-wing",{opacity:0,duration:.6},1.5);
tl.to("#s6-cyc",{opacity:0,duration:.2},3.85);
tl.fromTo("#s6-dark",{opacity:0,scale:.95},{opacity:1,scale:1.06,duration:.35,ease:"back.out(2)"},3.85);
tl.set("#s6-flash",{opacity:0},0);
tl.to("#s6-flash",{opacity:.7,duration:.06},3.85);
tl.to("#s6-flash",{opacity:0,duration:.4},3.95);
tl.to("#s6-emma",{opacity:0,duration:.4},4.0);
tl.fromTo("#s6-xav",{opacity:0,x:120},{opacity:1,x:0,duration:.5,ease:"expo.out"},4.3);
tl.to("#s6-flash",{opacity:.9,duration:.05},5.3);
tl.to("#s6-flash",{opacity:0,duration:.6},5.4);
tl.to("#s6-xbody",{rotation:-90,x:-40,y:190,duration:.5,ease:"power3.in",transformOrigin:"50% 100%"},5.32);
tl.to("#s6-wheel",{x:200,rotation:360,transformOrigin:"170px 280px",duration:1.3,ease:"power2.out"},5.42);
""")

    # 7 — Hope and Wanda, back to back, red magic meets orange fire
    p = "s7"
    bodies[7] = ("#26182e", f"""
<div class="layer" style="background:#7a1630;clip-path:polygon(0 0,52% 0,48% 100%,0 100%)"></div>
<div class="layer" style="background:#b8521f;clip-path:polygon(52% 0,100% 0,100% 100%,48% 100%)"></div>
{floor(p, '#1b1220', 1250, 8)}
<div class="layer" style="z-index:4"><svg width="{W}" height="{H}">
<g id="s7-hex" style="transform-origin:540px 760px"><path d="{hex_path(540,760,210)}" fill="none" stroke="#ff4a6a" stroke-width="10" filter="url(#s7-rough)"/><path d="{hex_path(540,760,150)}" fill="none" stroke="#ff8aa0" stroke-width="5"/></g>
<g id="s7-ring" style="transform-origin:540px 760px"><circle cx="540" cy="760" r="250" fill="none" stroke="#f7a234" stroke-width="12" stroke-dasharray="60 30" filter="url(#s7-rough)"/></g>
<circle id="s7-core" cx="540" cy="760" r="90" fill="#ffd27a" filter="url(#s7-glow)"/>
</svg></div>
<div class="paper">{actor(p, 'hope', HOPE, 330, 1290, 1.3, z=6)}</div>
<div class="paper">{actor(p, 'wanda', WANDA, 750, 1290, 1.3, z=6)}</div>
""", """
tl.fromTo("#s7-hope",{x:-520},{x:0,duration:.7,ease:"expo.out"},0.35);
tl.fromTo("#s7-wanda",{x:520},{x:0,duration:.7,ease:"expo.out"},3.3);
tl.fromTo("#s7-hex",{scale:0,rotation:-60,opacity:0},{scale:1,rotation:0,opacity:1,duration:.8,ease:"back.out(1.8)"},3.6);
tl.fromTo("#s7-ring",{scale:0,opacity:0},{scale:1,opacity:1,duration:.8,ease:"back.out(1.8)"},1.5);
tl.fromTo("#s7-ring",{rotation:0},{rotation:120,duration:D,ease:"none"},0);
tl.to("#s7-hex",{rotation:-90,duration:D-4.45,ease:"none"},4.45);
tl.fromTo("#s7-core",{scale:0},{scale:1,duration:.6,ease:"back.out(2)"},7.2);
tl.fromTo(".s7-hope-armR",{rotation:0},{rotation:-120,transformOrigin:"153px 136px",duration:.4,ease:"back.out(2)"},7.1);
tl.fromTo(".s7-wanda-armL",{rotation:0},{rotation:120,transformOrigin:"47px 136px",duration:.4,ease:"back.out(2)"},7.15);
""")

    # 8 — NO MORE PHOENIX (the payoff)
    p = "s8"
    bodies[8] = ("#141a33", f"""
{stars(p, 60, 13)}
{floor(p, '#0e1226', 1250, 9)}
{phoenix_bird(p, 'bird', 540, 640, 1.45, z=4)}
<div class="paper">{actor(p, 'hope', HOPE, 540, 1300, 1.35, z=6, aura='#f7a234')}</div>
{spark_field(p, 'sp', 46, 81, 540, 640, 400)}
<div id="s8-flash" class="layer" style="background:#fff3d6;opacity:0;z-index:20"></div>
""", """
tl.fromTo("#s8-bird",{y:-300,scale:.7,opacity:0},{y:0,scale:1,opacity:1,duration:1.0,ease:"power3.out"},0.3);
for (var k=0;k<14;k++){
  tl.to(".s8-wingL",{rotation:(k%2? -6: 10),duration:.25,ease:"sine.inOut"},0.3+k*0.25);
  tl.to(".s8-wingR",{rotation:(k%2? 6: -10),duration:.25,ease:"sine.inOut"},0.3+k*0.25);
}
tl.to("#s8-bird",{y:400,scale:.35,duration:1.6,ease:"power2.in"},2.3);
tl.fromTo(".s8-hope-armL",{rotation:0},{rotation:150,transformOrigin:"47px 136px",duration:.5,ease:"back.out(2)"},5.95);
tl.fromTo(".s8-hope-armR",{rotation:0},{rotation:-150,transformOrigin:"153px 136px",duration:.5,ease:"back.out(2)"},5.97);
tl.to("#s8-bird",{opacity:0,scale:.2,duration:.15},6.6);
tl.fromTo("#s8-flash",{opacity:0},{opacity:.85,duration:.05},6.6);
tl.to("#s8-flash",{opacity:0,duration:.5},6.68);
gsap.utils.toArray(".s8-sp").forEach(function(el,i){
  var a = i*2.399, r = 260 + (i%7)*90;
  tl.fromTo(el,{x:0,y:400,opacity:0,scale:.4},{opacity:1,duration:.02},6.6);
  tl.to(el,{x:Math.cos(a)*r, y:400+Math.sin(a)*r*1.4 - 300, scale:1.2, rotation:180+i*20, duration:1.0, ease:"expo.out"},6.6);
});
""")

    # 9 — sparks fall on the world; new mutants light up; Cyclops jailed
    p = "s9"
    people = []
    r = rng(91)
    for k, (x, y) in enumerate([(300, 820), (420, 690), (560, 640), (700, 720), (760, 880), (620, 900), (440, 960), (350, 600)]):
        people.append(f'<div class="s9-mut" style="position:absolute;left:{x-18}px;top:{y-40}px;width:36px;height:52px;z-index:7"><svg viewBox="0 0 36 52" width="36" height="52"><circle cx="18" cy="26" r="26" fill="#f7c948" class="s9-halo" filter="url(#s9-glow)" opacity="0"/><rect x="8" y="14" width="20" height="30" fill="#e2673a" filter="url(#s9-rough)"/><rect x="11" y="0" width="14" height="14" fill="#e9b48a" filter="url(#s9-rough)"/></svg></div>')
    bodies[9] = ("#16243e", f"""
{stars(p, 50, 17)}
<svg class="layer" width="{W}" height="{H}"><g filter="url(#s9-rough)">
<circle cx="540" cy="790" r="300" fill="#2f6fa3"/>
<path d="M360 600 C 420 560, 500 600, 480 680 C 460 740, 380 760, 340 720 Z" fill="#4f9a5a"/>
<path d="M560 720 C 660 680, 760 740, 740 840 C 720 940, 600 960, 580 880 Z" fill="#4f9a5a"/>
<path d="M330 860 C 380 840, 440 900, 420 960 C 380 990, 320 950, 330 860 Z" fill="#4f9a5a"/>
</g></svg>
{''.join(people)}
{spark_field(p, 'fall', 30, 99, 540, 200, 700)}
<div id="s9-cell" style="position:absolute;left:740px;top:1000px;width:300px;height:300px;z-index:9">
  <div class="paper" style="position:absolute;inset:0">{actor(p, 'cyc', CYC, 150, 300, 0.75)}</div>
  <svg viewBox="0 0 300 300" width="300" height="300" style="position:absolute;inset:0"><g filter="url(#s9-rough)" fill="#3d4250">
  <rect x="20" y="10" width="260" height="20"/><rect x="40" y="10" width="16" height="290"/><rect x="100" y="10" width="16" height="290"/><rect x="170" y="10" width="16" height="290"/><rect x="236" y="10" width="16" height="290"/></g></svg>
</div>
""", """
tl.fromTo("#s9-cell",{x:420},{x:0,duration:.7,ease:"expo.out"},5.3);
var muts = gsap.utils.toArray(".s9-mut");
gsap.utils.toArray(".s9-fall").forEach(function(el,i){
  var target = muts[i % muts.length];
  var tx = parseFloat(target.style.left) - 540 + 10 + (i%3)*6, ty = parseFloat(target.style.top) - 200;
  tl.fromTo(el,{x:(i*97%700)-350, y:-200, opacity:0},{opacity:1,duration:.05},0.2+i*0.09);
  tl.to(el,{x:tx, y:ty, rotation:360, duration:1.1, ease:"power2.in"},0.2+i*0.09);
  tl.to(el,{opacity:0, scale:2, duration:.2},1.3+i*0.09);
});
muts.forEach(function(el,i){
  tl.fromTo(el,{scale:0},{scale:1,duration:.35,ease:"back.out(2.5)"},1.4+i*0.25);
  tl.fromTo(el.querySelector('.s9-halo'),{opacity:0},{opacity:.9,duration:.3},1.4+i*0.25);
});
""")

    # 10 — closing question; Cyclops behind bars, split gold/red
    p = "s10"
    bodies[10] = ("#1c1416", f"""
<div class="layer" style="background:#d9a23a;clip-path:polygon(0 0,55% 0,45% 100%,0 100%)"></div>
<div class="layer" style="background:#9c1a22;clip-path:polygon(55% 0,100% 0,100% 100%,45% 100%)"></div>
{floor(p, '#1c1416', 1260, 10)}
<div class="paper">{actor(p, 'cyc', CYC, 540, 1260, 1.9, z=5)}</div>
<div id="s10-bars" class="layer" style="z-index:7"><svg width="{W}" height="{H}"><g filter="url(#s10-rough)" fill="#30333d">
<rect x="180" y="420" width="720" height="34"/><rect x="180" y="1220" width="720" height="34"/>
<rect x="220" y="420" width="26" height="830"/><rect x="380" y="420" width="26" height="830"/><rect x="540" y="420" width="26" height="830"/><rect x="700" y="420" width="26" height="830"/><rect x="850" y="420" width="26" height="830"/></g></svg></div>
<div id="s10-stamp" style="position:absolute;left:300px;top:380px;width:480px;z-index:32;display:flex;justify-content:center">
 <div style="background:#141210;color:#efe3c8;font-family:'Archivo Black';font-size:34px;padding:12px 26px">PlotTwistWith R&amp;A</div></div>
""", """
tl.fromTo("#s10-bars",{y:-1300},{y:0,duration:.6,ease:"bounce.out"},0.9);
tl.fromTo(".s10-cyc-visor",{fill:"#ff2a2a"},{fill:"#ffb0a0",duration:.3,yoyo:true,repeat:3,ease:"sine.inOut"},3.6);
tl.fromTo("#s10-stamp",{scale:2.2,opacity:0,rotation:-12},{scale:1,opacity:1,rotation:-4,duration:.3,ease:"power4.out"},5.9);
""")
    return bodies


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
    1: [("impact-bass-1", 3.0, 0.9)],                     # "killed"
    2: [("whoosh", 4.6, 0.7)],                            # Namor torn away
    3: [("whoosh-short", 2.0, 0.35), ("whoosh-short", 5.6, 0.35)],
    4: [("whoosh-short", 0.5, 0.6)],
    5: [("impact-bass-2", 3.2, 0.8)],                      # collision
    6: [("whoosh-cinematic", 2.2, 0.6), ("impact-bass-1", 5.3, 1.0)],
    7: [("whoosh-short", 1.2, 0.6), ("whoosh", 3.3, 0.6)],
    8: [("riser", 6.6, 0.7), ("impact-bass-2", 6.6, 1.0), ("sparkle", 6.65, 0.6)],  # the payoff, once
    9: [("sparkle", 3.4, 0.5)],
    10: [("impact-bass-1", 0.95, 0.7), ("pop", 5.9, 0.7)],
}
PEAK = {"impact-bass-1": 0.07, "impact-bass-2": 0.37, "pop": 0.12, "riser": 3.97, "sparkle": 0.03,
        "whoosh-cinematic": 2.55, "whoosh-short": 0.16, "whoosh": 0.16}


exec(open(os.path.join(ROOT, "build", "v2.py")).read())
exec(open(os.path.join(ROOT, "build", "scenes2.py")).read())

import subprocess
def adur(path):
    return round(float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",os.path.join(ROOT,path)]).decode()),3)


def main():
    bodies = build2()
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
