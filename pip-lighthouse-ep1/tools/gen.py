"""The Tiny Lighthouse Escape: 60-second chibi cartoon, vertical 1080x1920.
Pip is an original chibi fox. Run from the project folder: python3 tools/gen.py"""
import json, os, re, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
LIB = open(os.path.join(HERE, "fox.js")).read()
INK = "#1b1a18"
LEAD, TAIL = 0.2, 0.3
SLOTS = [8, 10, 12, 12, 11, 7]  # the script's timings
LINES = [l.strip() for l in open(os.path.join(HERE, "vo.txt"), encoding="utf-8") if l.strip()]


def dur(f):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).decode())


def word_times(text, f):
    out = subprocess.run(["ffmpeg", "-i", f, "-af", "silencedetect=n=-38dB:d=0.12", "-f", "null", "-"], capture_output=True, text=True).stderr
    D = dur(f)
    st = [float(x) for x in re.findall(r"silence_start: ([0-9.]+)", out)]
    en = [float(x) for x in re.findall(r"silence_end: ([0-9.]+)", out)]
    on = en[0] if st and st[0] < 0.02 and en else 0.0
    off = st[-1] if st and st[-1] > D - 0.6 else D
    pauses = [(a, b) for a, b in zip(st, en) if a > on + 0.05 and b < off - 0.05]
    words = text.replace("...", "… ").split()
    w = [max(2, len(re.sub(r"[^\w']", "", x))) + 1 for x in words]
    brk = [i for i, x in enumerate(words) if re.search(r"[,.…?!—]$", x)][: len(pauses)]
    segs, pi, pt = [], 0, on
    for i, (ps, pe) in zip(brk, pauses):
        segs.append((pi, i + 1, pt, ps))
        pi, pt = i + 1, pe
    segs.append((pi, len(words), pt, off))
    times = [0.0] * len(words)
    for a, b, t0, t1 in segs:
        tot = sum(w[a:b]) or 1
        t = t0
        for k in range(a, b):
            times[k] = round(t, 3)
            t += (t1 - t0) * w[k] / tot
    return words, times, D


def chunks(words, maxw=5):
    out, cur = [], []
    for i, x in enumerate(words):
        cur.append(i)
        if len(cur) >= maxw or (re.search(r"[.?!…—]$", x) and len(cur) >= 3) or (x.endswith(",") and len(cur) >= 3):
            out.append(cur)
            cur = []
    if cur:
        if out and len(cur) < 3:
            out[-1] += cur
        else:
            out.append(cur)
    return out


def r0(v):
    return int(round(v))


def box(css, id_=None):
    idp = ('id="@%s" ' % id_) if id_ else ""
    return '<div %sclass="abs" style="%s"></div>' % (idp, css)


def tbox(css, text, id_=None):
    idp = ('id="@%s" ' % id_) if id_ else ""
    return '<div %sclass="abs" style="%s">%s</div>' % (idp, css, text)


def svg(id_, x, y, w, h, vb, body, extra=""):
    idp = ('id="@%s" ' % id_) if id_ else ""
    return ('<svg %sclass="abs" viewBox="%s" style="left:%dpx;top:%dpx;width:%dpx;height:%dpx;overflow:visible;%s">%s</svg>'
            % (idp, vb, x, y, w, h, extra, body))


def fox_div(id_, cx, bottom, W):
    H = W * 340 / 300
    return '<div id="@%s" class="abs" style="left:%dpx;top:%dpx;width:%dpx;height:%dpx"></div>' % (id_, r0(cx - W / 2), r0(bottom - H), r0(W), r0(H))


def fox_js(id_, opts):
    return 'foxInit("@%s", %s);' % (id_, json.dumps(opts))


def bg(col):
    return box("left:0;top:0;width:1080px;height:1920px;background:" + col)


def sea(top):
    arcs = "".join('<path d="M%d 40 q30 -26 60 0" fill="none" stroke="#cfe9f2" stroke-width="7" stroke-linecap="round" opacity="0.6"/>' % x
                   for x in range(-120, 1260, 60))
    return (box("left:0;top:%dpx;width:1080px;height:%dpx;background:#2a6f8a" % (top, 1920 - top), "sea")
            + svg("waves", -120, top + 10, 1440, 120, "0 0 1440 120", arcs))


def lighthouse():
    def L(y):
        return 798 - 28 * (y - 600) / 800.0

    def R(y):
        return 862 + 28 * (y - 600) / 800.0
    body = ('<polygon points="770,1400 890,1400 862,600 798,600" fill="#f4f1ea" stroke="%s" stroke-width="8" stroke-linejoin="round"/>' % INK)
    for y1, y2 in [(760, 830), (960, 1030)]:
        body += ('<polygon points="%.0f,%d %.0f,%d %.0f,%d %.0f,%d" fill="#c8262b"/>'
                 % (L(y1), y1, R(y1), y1, R(y2), y2, L(y2), y2))
    body += ('<rect x="800" y="470" width="60" height="130" fill="#ffe9a8" stroke="%s" stroke-width="6"/>' % INK
             + '<polygon points="790,470 830,400 870,470" fill="#3a2e2a" stroke="%s" stroke-width="6"/>' % INK)
    return svg("lh", 0, 0, 1080, 1920, "0 0 1080 1920", body)


def rock(top_pts="0,1520 230,1430 520,1480 780,1420 1080,1510 1080,1920 0,1920", id_="rock"):
    return svg(id_, 0, 0, 1080, 1920, "0 0 1080 1920", '<polygon points="%s" fill="#6b5a4e" stroke="%s" stroke-width="6" stroke-linejoin="round"/>' % (top_pts, INK))


def crate(left, top):
    body = ('<rect x="-70" y="-60" width="140" height="120" rx="8" fill="#b07a4a" stroke="%s" stroke-width="7"/>' % INK
            + '<path d="M-35 -60 L-35 60 M35 -60 L35 60" stroke="#8a5a30" stroke-width="8"/>'
            + '<rect x="-20" y="-16" width="40" height="28" rx="4" fill="#f6c744" stroke="%s" stroke-width="4"/>' % INK
            + '<g id="@it0"><circle cx="-50" cy="-120" r="20" fill="none" stroke="#c9a227" stroke-width="8"/></g>'
            + '<g id="@it1"><rect x="-6" y="-134" width="46" height="18" rx="4" fill="#2a2a30" stroke="%s" stroke-width="4"/></g>' % INK
            + '<g id="@it2"><polygon points="40,-100 82,-100 61,-134" fill="#f2c46a" stroke="%s" stroke-width="5"/></g>' % INK)
    return svg("crate", left - 35, top - 40, 240, 264, "-100 -150 200 220", body)


def boat(left, top, w, h):
    body = ('<svg viewBox="0 0 340 120" style="width:100%%;height:100%%;overflow:visible">'
            '<path d="M0 40 L340 40 L300 100 L40 100 Z" fill="#e8e0d0" stroke="%s" stroke-width="6" stroke-linejoin="round"/>'
            '<rect x="30" y="62" width="280" height="12" fill="#c8262b"/>'
            '<rect x="120" y="4" width="90" height="36" rx="6" fill="#f4f1ea" stroke="%s" stroke-width="5"/>'
            '<line x1="170" y1="4" x2="170" y2="-30" stroke="%s" stroke-width="5"/>'
            '<path d="M170 -30 L200 -22 L170 -14 Z" fill="#c8262b"/></svg>' % (INK, INK, INK))
    return ('<div id="@boat" class="abs" style="left:%dpx;top:%dpx;width:%dpx;height:%dpx">%s</div>' % (left, top, w, h, body))


def caption_card_cell(text):
    return text


SC = []


def scene(title, hi, enter, parts, js, css=""):
    SC.append(dict(title=title, hi=hi, enter=enter, parts=parts, js=js, css=css))


SKY = bg("#9fc4d2")
CLOUDS = svg("clouds", 0, 0, 1080, 700, "0 0 1080 700",
             "".join('<ellipse cx="%d" cy="%d" rx="%d" ry="%d" fill="#5a6a78"/>' % e
                     for e in [(200, 200, 320, 120), (620, 140, 360, 130), (960, 260, 260, 110), (60, 420, 280, 100)]))

# 1 — storm's over
scene("STORM'S OVER", ["stranded", "great", "boat", "gone"], "dip",
      [SKY, CLOUDS, lighthouse(), sea(1100), rock(), fox_div("pip", 420, 1470, 300),
       tbox("left:40px;top:40px;width:1000px;text-align:center;font-family:'Archivo Black',sans-serif;font-size:46px;color:#1b1a18;background:#f4ede0;border:6px solid %s;border-radius:16px;padding:10px 0" % INK,
            "THE TINY LIGHTHOUSE ESCAPE", "ttl")],
      fox_js("pip", {}) + r'''
  tl.to("#@clouds", { opacity: 0.1, duration: 6, ease: "sine.inOut" }, 0);
  tl.fromTo("#@waves", { x: 0 }, { x: -60, duration: 0.9, repeat: Math.ceil(D / 0.9), ease: "none" }, 0);
  tl.fromTo("#@ttl", { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0.2);
  tl.to("#@ttl", { opacity: 0, duration: 0.5 }, 7.2);
  foxBlink(tl, "@pip", 2.8);
  tl.fromTo("#@pip .head", { rotation: -6 }, { rotation: 6, duration: 1.2, yoyo: true, repeat: 3, ease: "sine.inOut" }, 1.0);
  tl.fromTo("#@world", { scale: 1 }, { scale: 1.04, duration: D, ease: "sine.inOut", transformOrigin: "50% 60%" }, 0);
''')

# 2 — supply drop: the crate drifts in, Pip grabs it
scene("SUPPLY DROP", ["food", "rope", "flashlight", "sandwich"], "cut",
      [SKY, lighthouse(), sea(1100), rock(), fox_div("pip", 420, 1470, 300),
       crate(640, 1100)],
      fox_js("pip", {}) + r'''
  gsap.set(["#@it0", "#@it1", "#@it2"], { scale: 0 });
  gsap.set("#@it0", { svgOrigin: "-50 -120" });
  gsap.set("#@it1", { svgOrigin: "17 -125" });
  gsap.set("#@it2", { svgOrigin: "61 -117" });
  tl.to("#@crate", { y: -12, duration: 0.6, yoyo: true, repeat: Math.ceil(D / 0.6), ease: "sine.inOut" }, 0);
  tl.to("#@crate", { x: -230, duration: 6.5, ease: "power1.out" }, 8.5);
  tl.to("#@pip", { x: 100, duration: 2.0, ease: "power1.inOut" }, 9.2);
  tl.to("#@pip", { y: -40, duration: 0.3, yoyo: true, repeat: 3, ease: "power2.out" }, 9.2);
  tl.to("#@pip .armR", { rotation: -120, duration: 0.4, ease: "back.out(2)" }, 13.0);
  ["#@it0", "#@it1", "#@it2"].forEach(function (s, k) {
    tl.to(s, { scale: 1, duration: 0.3, ease: "back.out(2)" }, 13.8 + k * 0.3);
  });
  foxBlink(tl, "@pip", 4.0);
  tl.fromTo("#@world", { scale: 1 }, { scale: 1.05, duration: D, ease: "sine.inOut", transformOrigin: "50% 60%" }, 0);
''')

# 3 — up is safer: the tide rises, Pip climbs, a loose stair falls
stairs = svg("stairs", 0, 0, 1080, 1920, "0 0 1080 1920",
             '<rect x="878" y="1240" width="70" height="22" fill="#c8b89a" stroke="%s" stroke-width="5"/>' % INK
             + '<rect id="@stair1" x="868" y="1160" width="70" height="22" fill="#c8b89a" stroke="%s" stroke-width="5"/>' % INK
             + '<rect x="858" y="1080" width="70" height="22" fill="#c8b89a" stroke="%s" stroke-width="5"/>' % INK)
scene("UP IS SAFER", ["up", "safer", "probably", "mostly"], "cut",
      [SKY, lighthouse(), stairs, sea(1100), rock(), fox_div("pip", 520, 1470, 300), crate(410, 1100)],
      fox_js("pip", {}) + r'''
  gsap.set("#@stair1", { svgOrigin: "903 1171" });
  tl.to("#@sea", { y: -160, duration: D, ease: "sine.inOut" }, 0);
  tl.to("#@waves", { y: -160, duration: D, ease: "sine.inOut" }, 0);
  tl.to("#@rock", { y: -90, duration: D, ease: "sine.inOut" }, 0);
  tl.to("#@pip", { x: 230, y: -180, duration: 3.0, ease: "power1.inOut" }, 4.0);
  tl.to("#@pip", { x: 260, y: -420, duration: 3.5, ease: "power1.inOut" }, 7.5);
  tl.to("#@pip", { x: 270, y: -620, duration: 3.0, ease: "power1.inOut" }, 11.0);
  tl.to("#@crate", { x: 260, y: -330, duration: 9, ease: "sine.inOut" }, 4.0);
  tl.to("#@stair1", { y: 300, rotation: 40, duration: 1.0, ease: "power2.in" }, 6.5);
  foxBlink(tl, "@pip", 9.0);
  tl.fromTo("#@world", { scale: 1 }, { scale: 1.04, duration: D, ease: "sine.inOut", transformOrigin: "50% 50%" }, 0);
''')

# 4 — signal: Pip reaches the lamp and aims the beam at the distant coast
beam_poly = '<polygon points="830,500 1300,240 1300,760" fill="#fff3b0" opacity="0.28"/>'
coast = '<polygon points="960,1000 1080,960 1080,1120 900,1080" fill="#4a6a40"/>'
scene("SIGNAL", ["lamp", "coast", "snacks", "anyone"], "cut",
      [bg("#2a3550"), svg(None, 0, 0, 1080, 1920, "0 0 1080 1920", coast), lighthouse(),
       svg("beam", 0, 0, 1080, 1920, "0 0 1080 1920", '<g id="@beamg">' + beam_poly + '</g>'),
       sea(940), box("left:760px;top:600px;width:140px;height:14px;background:#3a2e2a;border-radius:4px"),
       fox_div("pip", 790, 600, 300)],
      fox_js("pip", {"mouth": "open"}) + r'''
  gsap.set("#@beamg", { svgOrigin: "830 500" });
  tl.fromTo("#@world", { scale: 1 }, { scale: 1.35, duration: 3, ease: "power2.inOut", transformOrigin: "790px 480px" }, 0);
  tl.fromTo("#@beamg", { rotation: -16 }, { rotation: 22, duration: 5, yoyo: true, repeat: 1, ease: "sine.inOut" }, 1.0);
  tl.to("#@pip .armR", { rotation: -150, duration: 0.4, ease: "back.out(2)" }, 5.5);
  tl.to("#@pip .armR", { rotation: -120, duration: 0.25, yoyo: true, repeat: 5, ease: "sine.inOut" }, 6.0);
  foxBlink(tl, "@pip", 3.0);
''')

# 5 — the rescue: Pip slides down a rope to a ledge and signals the boat
rope = svg("rope", 0, 0, 1080, 1920, "0 0 1080 1920", '<line x1="800" y1="612" x2="612" y2="1000" stroke="#c9a227" stroke-width="10" stroke-linecap="round"/>')
ledge = svg("ledge", 0, 0, 1080, 1920, "0 0 1080 1920", '<polygon points="500,1000 720,1000 740,1040 480,1040" fill="#6b5a4e" stroke="%s" stroke-width="5"/>' % INK)
lbeam = svg("lbeam", 0, 0, 1080, 1920, "0 0 1080 1920", '<polygon id="@lb" points="734,946 960,1030 975,1090 760,1000" fill="#fff3b0" opacity="0.3"/>')
scene("THE RESCUE", ["rescue", "rocks", "sharp", "paws"], "cut",
      [SKY, lighthouse(), sea(1040), rope, ledge, boat(1250, 980, 340, 120), lbeam, fox_div("pip", 790, 600, 300)],
      fox_js("pip", {"flash": True}) + r'''
  tl.to("#@pip", { x: -180, y: 400, duration: 3.5, ease: "power2.in" }, 0.8);
  tl.to("#@boat", { x: -530, duration: 4, ease: "power2.out" }, 2.0);
  tl.to("#@pip .armR", { rotation: -100, duration: 0.4, ease: "back.out(2)" }, 4.6);
  tl.to("#@pip .armR", { rotation: -80, duration: 0.25, yoyo: true, repeat: 7, ease: "sine.inOut" }, 5.0);
  tl.fromTo("#@lb", { opacity: 0.1 }, { opacity: 0.45, duration: 0.3, yoyo: true, repeat: 11, ease: "steps(1)" }, 5.0);
  tl.fromTo("#@world", { scale: 1 }, { scale: 1.04, duration: D, ease: "sine.inOut", transformOrigin: "50% 50%" }, 0);
''')

# 6 — safe: on the boat, eating the soggy sandwich
scene("SAFE", ["survived", "escaped", "eating"], "flash",
      [bg("#f6c77a"), svg("sun", 0, 0, 1080, 1920, "0 0 1080 1920",
                          '<circle cx="820" cy="720" r="220" fill="#ffe08a" opacity="0.3"/><circle cx="820" cy="720" r="140" fill="#ffe08a"/>'),
       sea(1000), fox_div("pip", 540, 1080, 300), boat(290, 1010, 500, 176),
       tbox("left:80px;top:290px;width:920px;text-align:center;font-family:'Archivo Black',sans-serif;font-size:64px;color:#1b1a18;background:#f4ede0;border:8px solid %s;border-radius:20px;padding:22px 0;opacity:0" % INK,
            "STAY CALM. FIND A WAY.", "ttl6")],
      fox_js("pip", {"sandwich": True, "mouth": "open"}) + r'''
  tl.fromTo("#@ttl6", { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2)" }, 3.6);
  tl.fromTo("#@sun", { y: 260 }, { y: 0, duration: 6, ease: "sine.inOut" }, 0);
  tl.to("#@pip .armR", { rotation: 110, duration: 0.8, ease: "power2.out" }, 1.0);
  tl.to("#@pip .head", { rotation: 5, duration: 0.25, yoyo: true, repeat: 5, ease: "sine.inOut" }, 1.8);
  tl.fromTo("#@world", { scale: 1.05 }, { scale: 1.0, duration: D, ease: "sine.inOut", transformOrigin: "50% 50%" }, 0);
''')

ENTER = {
    "dip": 'tl.fromTo(P + "dip", { opacity: 1 }, { opacity: 0, duration: 0.4, ease: "power2.out" }, 0);',
    "flash": 'tl.fromTo(P + "flash", { opacity: 0.9 }, { opacity: 0, duration: 0.4, ease: "power2.out" }, 0);',
    "cut": "",
}

TPL = r'''<template>
  <style>
    #root { position: absolute; inset: 0; overflow: hidden; background: #05070c; }
    #@world { position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; overflow: hidden; }
    #@root .abs { position: absolute; }
    #@root svg { overflow: visible; }
    #@root .abs > svg { width: 100%; height: 100%; }
    #@root div[id] > svg { width: 100%; height: 100%; overflow: visible; }
    #@card { position: absolute; left: 50%; top: 110px; width: max-content; max-width: 920px; padding: 16px 28px; background: #f4ede0; border: 5px solid #1b1a18; border-radius: 20px; z-index: 20; text-align: center; }
    #@chip { display: inline-block; font-family: "Archivo Black", sans-serif; font-size: 26px; line-height: 1; color: #fff; background: #c8262b; padding: 8px 12px 6px; border-radius: 10px; margin-right: 12px; vertical-align: 6px; }
    #@ttl { display: inline; font-family: "Archivo Black", sans-serif; font-size: 38px; line-height: 1.15; color: #1b1a18; }
    #@cap { position: absolute; left: 0; top: 1500px; width: 1080px; height: 300px; z-index: 20; }
    #@cap .chunk { position: absolute; left: 50%; top: 0; width: max-content; max-width: 960px; padding: 16px 34px 20px; background: #f4ede0; border: 5px solid #1b1a18; border-radius: 22px; text-align: center; font-family: "Inter", sans-serif; font-weight: 800; font-size: 58px; line-height: 1.12; color: #1b1a18; opacity: 0; }
    #@cap .w { display: inline-block; margin: 0 0.12em; opacity: 0.3; }
    #@cap .hl { color: #c9653f; }
    #@flash { position: absolute; inset: 0; background: #fff7ea; opacity: 0; z-index: 30; }
    #@dip { position: absolute; inset: 0; background: #05070c; opacity: 0; z-index: 30; }
  </style>
  <div id="root" data-composition-id="__SID__" data-width="1080" data-height="1920" data-layout-allow-overflow data-layout-allow-overlap>
    <span id="@root" style="display:contents">
    <div id="@world">
      __BODY__
    </div>
    <div id="@card"><span id="@chip">SCENE __N__</span><span id="@ttl">__TITLE__</span></div>
    <div id="@cap">__CHUNKS__</div>
    <div id="@flash"></div>
    <div id="@dip"></div>
    </span>
  </div>
  <script>
    (function () {
__LIB__
      var P = "#@", D = __D__;
      var CH = __CH__;
      var tl = gsap.timeline({ paused: true });
      gsap.set(P + "cap .chunk", { xPercent: -50 });
      gsap.set(P + "card", { xPercent: -50 });
      __ENTER__
      tl.fromTo(P + "card", { opacity: 0, y: -30, rotation: -3, xPercent: -50 }, { opacity: 1, y: 0, rotation: 0, duration: 0.4, ease: "back.out(1.8)" }, 0.08);
      CH.forEach(function (c) {
        var el = document.getElementById("@c" + c.i), ws = el.querySelectorAll(".w");
        tl.fromTo(el, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.16, ease: "power3.out" }, Math.max(0, c.t0 + 0.02));
        c.words.forEach(function (tt, k) { tl.fromTo(ws[k], { opacity: 0.3 }, { opacity: 1, duration: 0.08 }, tt); });
        tl.to(el, { opacity: 0, duration: 0.06 }, c.t1 - 0.06);
      });
__JS__
      window.__timelines["__SID__"] = tl;
    })();
  </script>
</template>
'''

hosts, auds, starts, Ds, t = [], [], [], [], 0.0
assert len(SC) == len(LINES) == len(SLOTS) == 6, (len(SC), len(LINES))
for n, s in enumerate(SC, 1):
    sid = "s%d" % n
    words, times, vd = word_times(LINES[n - 1], os.path.join(ROOT, "assets", "vo", "l%d.wav" % n))
    D = float(SLOTS[n - 1])
    if LEAD + vd + TAIL > D:
        print("WARNING: voice longer than slot", n, round(vd, 2), D)
    hi = [re.sub(r"[^a-z]", "", h.lower()) for h in s["hi"]]
    groups = chunks(words)
    hc, cc = [], []
    for ci, idx in enumerate(groups):
        spans = "".join('<span class="w%s">%s</span>' % (" hl" if re.sub(r"[^a-z]", "", words[i].lower()) in hi else "", words[i]) for i in idx)
        hc.append('<div class="chunk" id="@c%d">%s</div>' % (ci, spans))
        nxt = groups[ci + 1][0] if ci + 1 < len(groups) else None
        cc.append(dict(i=ci, t0=round(LEAD + times[idx[0]] - 0.08, 3),
                       t1=round(LEAD + times[nxt] - 0.08, 3) if nxt is not None else round(D - 0.2, 3),
                       words=[round(LEAD + times[i], 3) for i in idx]))
    html = (TPL.replace("__SID__", sid).replace("__BODY__", "\n      ".join(s["parts"]))
            .replace("__N__", str(n)).replace("__TITLE__", s["title"]).replace("__CHUNKS__", "".join(hc))
            .replace("__LIB__", LIB).replace("__D__", str(D)).replace("__CH__", json.dumps(cc))
            .replace("__ENTER__", ENTER[s["enter"]]).replace("__JS__", s["js"]).replace("@", sid + "-"))
    open(os.path.join(ROOT, "compositions", sid + ".html"), "w", encoding="utf-8").write(html)
    hosts.append('      <div id="%s" data-composition-id="%s" data-composition-src="compositions/%s.html" data-start="%.2f" data-duration="%s" data-track-index="1" data-track-kind="graphics" data-width="1080" data-height="1920"></div>' % (sid, sid, sid, t, D))
    auds.append('      <audio id="vo-%d" class="clip" src="assets/vo/l%d.wav" data-start="%.2f" data-duration="%.2f" data-volume="1" data-track-index="%d"></audio>' % (n, n, t + LEAD, vd, 30 + n % 2))
    print("scene %d start %5.2f  D %5.2f  voice %5.2f  %s" % (n, t, D, vd, s["title"]))
    starts.append(t)
    Ds.append(D)
    t += D

TOTAL = round(t, 2)


def S(n, o=0.0):
    return round(starts[n - 1] + o, 3)


sfx = [
    ("a1", "whoosh", S(1, 0.1), 0.6, 0.3),
    ("a2", "impact-bass-1", S(2, 6.5 + 8.5 - 8.5), 2.0, 0.3), ("a2p", "pop", S(2, 13.8), 0.5, 0.25),
    ("a3", "whoosh-short", S(3, 0.2), 0.5, 0.2), ("a3b", "pop", S(3, 6.5), 0.5, 0.2),
    ("a4", "chime", S(4, 1.0), 2.0, 0.2),
    ("a5", "whoosh", S(5, 2.0), 0.6, 0.3), ("a5b", "pop", S(5, 4.6), 0.5, 0.25),
    ("a6", "chime", S(6, 3.6), 2.0, 0.25),
]
auds += ['      <audio id="%s" class="clip" src="assets/sfx/%s.mp3" data-start="%.2f" data-duration="%s" data-volume="%s" data-track-index="%d"></audio>'
         % (a, f, max(0, s_), d, v, 40 + k) for k, (a, f, s_, d, v) in enumerate(sfx)]

open(os.path.join(ROOT, "index.html"), "w", encoding="utf-8").write("""<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { margin: 0; width: 1080px; height: 1920px; overflow: hidden; background: #05070c; }
      #root { position: relative; width: 100%; height: 100%; overflow: hidden; background: #05070c; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="__TOTAL__" data-width="1080" data-height="1920">
__HOSTS__
__AUDS__
    </div>
    <script>
      window.__timelines = window.__timelines || {};
      window.__timelines["main"] = gsap.timeline({ paused: true });
    </script>
  </body>
</html>
""".replace("__TOTAL__", str(TOTAL)).replace("__HOSTS__", "\n".join(hosts)).replace("__AUDS__", "\n".join(auds)))
print("total", TOTAL)
