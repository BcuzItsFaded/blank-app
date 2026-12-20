# Avengers: Doomsday — 16 paper-cutout scenes (spliced into gen.py's namespace).
# Each entry: (background colour, body html, scene js, names of figures whose arms are hand-animated)
# Scene-local times below follow the VO word timings printed by the timing helper.


def tag(text, x, y, w, rot=-2, bg="#efe3c8", color="#141210", size=40, tid=None, z=12, seed=7, extra=""):
    tid_attr = f' id="{tid}"' if tid else ""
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


def portal(p, pid, cx, cy, r, c1="#5dffa0", c2="#1f9e5a", z=3):
    rings = "".join(f'<circle r="{r - k*r*0.16:.0f}" fill="none" stroke="{[c1, c2][k % 2]}" stroke-width="{14 - k*2}" stroke-dasharray="{60 - k*8} {24 + k*4}"/>' for k in range(5))
    return f'''<div id="{pid}" style="position:absolute;left:{cx - r*1.2:.0f}px;top:{cy - r*1.2:.0f}px;width:{r*2.4:.0f}px;height:{r*2.4:.0f}px;z-index:{z}">
<svg viewBox="{-r*1.2:.0f} {-r*1.2:.0f} {r*2.4:.0f} {r*2.4:.0f}" width="{r*2.4:.0f}" height="{r*2.4:.0f}" style="overflow:visible">
<circle r="{r*1.05:.0f}" fill="{c1}" opacity=".45" filter="url(#{p}-glow)"/><circle r="{r:.0f}" fill="#0f2a1e"/>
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


def build3():
    B = {}

    # 1 HOOK — Doom on his throne; three Earths collide behind him and become Battleworld
    p = "s1"
    B[1] = ("#1c1230", f"""
{pts(p, 'twinkle', 50, 11, (0, 1080, 170, 1300), sizes=(5, 11), colors=('#f6efd8',), sp=(20, 60), z=0)}
{rays(p, 540, 660, 16, 1200, '#5dffa0', 0.12)}
{earth(p, 's1-e1', 200, 520, 120, sea='#5a3a8a', land='#a07ad0')}{earth(p, 's1-e2', 880, 520, 120, sea='#2a8a8a', land='#e2c25a')}{earth(p, 's1-e3', 540, 860, 120)}
{patchwork(p, 's1-bw', 540, 640, 250, z=3)}
{flash('s1-flash', '#fff6e0')}
{throne(p, 540, 1520, 1.25)}
<div class="paper">{actor(p, 'doom', DOOM, 540, 1440, 1.55, z=6, aura='#5dffa0')}</div>
{rocks(p, 1560, 12, '#140c22', n=7)}
{fire_row(p, 1470, ('#1f9e5a', '#5dffa0', '#d6ffe6'), n=12, h=200, seed=1)}
{pts(p, 'rise', 22, 101, (0, 1080, 1350, 1500), sizes=(8, 16), colors=('#5dffa0', '#d6ffe6'), sp=(90, 160), a=25, L=700, z=17)}
""", """
tl.set("#s1-bw",{opacity:0,scale:.3},0);
tl.fromTo("#s1-doom",{y:40},{y:0,duration:.6,ease:"expo.out"},0.1);
punch(0.6,1.1,0.8); shake(0.7,10,0.3);
tl.fromTo("#s1-e1",{x:-300},{x:200,y:120,duration:2.6,ease:"power2.in"},2.0);
tl.fromTo("#s1-e2",{x:300},{x:-200,y:120,duration:2.6,ease:"power2.in"},2.0);
tl.fromTo("#s1-e3",{y:300},{y:-100,duration:2.6,ease:"power2.in"},2.0);
tl.to(["#s1-e1","#s1-e2","#s1-e3"],{opacity:0,scale:.4,duration:.15},4.6);
tl.to("#s1-flash",{opacity:.95,duration:.06},4.6); tl.to("#s1-flash",{opacity:0,duration:.6},4.7);
shake(4.6,18,0.5);
tl.to("#s1-bw",{opacity:1,scale:1,duration:.8,ease:"back.out(1.6)"},5.0);
tl.fromTo("#s1-bw-spin",{rotation:0,svgOrigin:"0 0"},{rotation:60,duration:4,ease:"none"},5.0);
tl.fromTo("#s1-rays",{rotation:0,svgOrigin:"540 660"},{rotation:30,duration:D,ease:"none"},0);
punch(7.8,1.06,0.6);
""", [])

    # 2 — Iron Man flies in; "SECRET WARS" stamp
    p = "s2"
    qs = "".join(f'<div class="s2-q" style="position:absolute;left:{x}px;top:{y}px;z-index:9;font-family:\'Archivo Black\';font-size:{sz}px;color:#f7c948;transform:rotate({r}deg);text-shadow:0 5px 0 #7a1f12">?</div>' for x, y, sz, r in [(120, 560, 140, -14), (880, 520, 120, 12), (170, 1250, 100, 8), (860, 1230, 130, -10)])
    B[2] = ("#7a1622", f"""
{rays(p, 540, 820, 18, 1300, '#f7c948', 0.16)}
{pts(p, 'rise', 24, 202, (60, 1020, 700, 1500), sizes=(8, 16), colors=('#f7c948', '#f08a24'), sp=(60, 120), a=25, L=900, z=3)}
<div id="s2-fly" style="position:absolute;inset:0;z-index:6">
 <div class="paper">{actor(p, 'iron', IRONMAN, 540, 1380, 1.6, z=6)}</div>
</div>
{qs}
{tag('SECRET WARS', 540, 450, 560, rot=-4, bg='#141210', color='#f7c948', size=72, tid='s2-sw', z=20, seed=23)}
{rocks(p, 1600, 21, '#3a0d12', n=6)}
""", """
tl.set("#s2-sw",{opacity:0},0);
tl.fromTo("#s2-fly",{y:-1400,x:300,rotation:20},{y:0,x:0,rotation:0,duration:1.0,ease:"expo.out"},1.6);
shake(2.5,12,0.3);
tl.fromTo(".s2-iron-visor",{fill:"#dff6ff"},{fill:"#5dc8ff",duration:.12,yoyo:true,repeat:5,ease:"none"},2.8);
tl.fromTo(".s2-iron-armR",{rotation:0,svgOrigin:"153 136"},{rotation:-100,duration:.35,ease:"back.out(2)"},3.2);
tl.to(".s2-iron-armR",{rotation:0,duration:.5,ease:"power2.inOut"},5.0);
punch(2.9,1.1,0.8);
gsap.utils.toArray(".s2-q").forEach(function(el,i){
  tl.fromTo(el,{scale:0,opacity:0},{scale:1,opacity:1,duration:.3,ease:"back.out(3)"},5.6+i*0.25);
  tl.to(el,{y:-30,duration:.8,ease:"sine.inOut",yoyo:true,repeat:3},5.9+i*0.25);
});
tl.fromTo("#s2-sw",{scale:2.4,opacity:0,rotation:-14},{scale:1,opacity:1,rotation:0,duration:.3,ease:"power4.out"},9.35);
shake(9.45,12,0.3);
tl.fromTo("#s2-rays",{rotation:0,svgOrigin:"540 820"},{rotation:-30,duration:D,ease:"none"},0);
""", ["s2-iron"])

    # 3 — Loki opens a door; Steve, Peggy and James step through to Earth-828
    p = "s3"
    clocks = "".join(f'<div class="s3-clock" style="position:absolute;left:{x}px;top:{y}px;width:90px;height:90px;z-index:9"><svg viewBox="0 0 90 90" width="90" height="90"><circle cx="45" cy="45" r="40" fill="#e2873a" stroke="#6b3a1a" stroke-width="6" filter="url(#s3-rough)"/><rect x="42" y="16" width="6" height="32" fill="#3a1a0a"/><rect x="42" y="42" width="22" height="6" fill="#3a1a0a"/></svg></div>' for x, y in [(-120, 460), (-260, 560), (-400, 480)])
    house = '<g filter="url(#s3-rough)"><rect x="-60" y="10" width="120" height="80" fill="#e2c25a"/><path d="M-80 14 L0 -50 L80 14 Z" fill="#b8232a"/><rect x="-14" y="44" width="28" height="46" fill="#6b4b2e"/><rect x="24" y="30" width="22" height="20" fill="#f7f0d8"/></g>'
    B[3] = ("#1d2a3a", f"""
{pts(p, 'twinkle', 40, 31, (0, 1080, 170, 1200), sizes=(5, 10), colors=('#f6efd8',), sp=(20, 60), z=0)}
{portal(p, 's3-portal', 640, 740, 250)}
<div id="s3-home" style="position:absolute;left:640px;top:760px;width:0;height:0;z-index:4"><svg width="300" height="300" viewBox="-150 -150 300 300" style="position:absolute;left:-150px;top:-150px;overflow:visible">{house}</svg></div>
{tag('EARTH-828', 640, 440, 300, rot=3, bg='#2a8a8a', color='#f4f1ea', size=40, tid='s3-lbl', z=12, seed=33)}
{floor(p, '#1a2230', 1380, 5)}
<div class="paper">{actor(p, 'loki', LOKI, 200, 1440, 1.15, z=6)}</div>
<div id="s3-fam" style="position:absolute;inset:0;z-index:7">
 <div class="paper">{actor(p, 'steve', STEVE, 520, 1460, 1.15, z=7)}</div>
 <div class="paper">{actor(p, 'peggy', PEGGY, 800, 1460, 1.1, z=7)}</div>
 <div class="paper">{actor(p, 'kid', KID, 670, 1460, 0.6, z=8)}</div>
</div>
{clocks}
{tag('TVA', 140, 600, 140, rot=-6, bg='#e2873a', color='#3a1a0a', size=40, tid='s3-tva', z=10, seed=34)}
{rocks(p, 1580, 33, '#121a24', n=6)}
{pts(p, 'swirl', 20, 303, (630, 650, 730, 750), sizes=(8, 16), colors=('#5dffa0', '#d6ffe6'), sp=(25, 45), a=300, z=5)}
""", """
tl.set(["#s3-portal","#s3-lbl","#s3-home"],{opacity:0},0);
tl.fromTo("#s3-steve",{x:-500},{x:0,duration:.7,ease:"expo.out"},1.1);
tl.fromTo(".s3-loki-armR",{rotation:0,svgOrigin:"153 136"},{rotation:-110,duration:.35,ease:"back.out(2)"},3.1);
tl.fromTo("#s3-portal",{opacity:0,scale:0},{opacity:1,scale:1,duration:.6,ease:"back.out(1.6)"},3.3);
tl.fromTo("#s3-portal-spin",{rotation:0,svgOrigin:"0 0"},{rotation:300,duration:D,ease:"none"},0);
tl.fromTo("#s3-peggy",{x:400},{x:0,duration:.6,ease:"expo.out"},4.3);
tl.fromTo("#s3-kid",{x:300,opacity:0},{x:0,opacity:1,duration:.6,ease:"expo.out"},4.5);
gsap.utils.toArray(".s3-clock").forEach(function(el,i){
  tl.fromTo(el,{x:0},{x:1500,rotation:360,duration:2.0,ease:"none"},4.9+i*0.15);
});
tl.fromTo("#s3-tva",{scale:0,opacity:0},{scale:1,opacity:1,duration:.25,ease:"back.out(3)"},5.4);
tl.to("#s3-tva",{opacity:0,y:-40,duration:.4},7.0);
tl.to("#s3-fam",{x:120,y:-560,scale:.25,opacity:0,transformOrigin:"640px 1400px",duration:1.4,ease:"power2.in"},6.2);
tl.fromTo("#s3-lbl",{scale:2,opacity:0,rotation:-10},{scale:1,opacity:1,rotation:3,duration:.3,ease:"power4.out"},7.6);
tl.fromTo("#s3-home",{scale:0,opacity:0},{scale:1.3,opacity:1,duration:.5,ease:"back.out(2)"},10.4);
punch(7.6,1.07,0.9);
""", ["s3-loki"])

    # 4 — the lab accident: energy hits Victor's machine, it explodes, Victor becomes Doom
    p = "s4"
    B[4] = ("#20252e", f"""
{far(bricks(p, '#3a4250', '#1a1f28', seed=4))}
<svg class="layer" width="{W}" height="{H}" style="z-index:2"><g filter="url(#s4-rough)">
<rect x="40" y="520" width="200" height="140" fill="#1a2a3a"/><rect x="58" y="540" width="164" height="100" fill="#2f6fa3"/><path d="M70 600 L110 570 L150 610 L200 560" stroke="#5dffa0" stroke-width="6" fill="none"/></g></svg>
<div id="s4-mach" style="position:absolute;left:600px;top:560px;width:360px;height:820px;z-index:4"><div class="b s4-b"><svg viewBox="0 0 360 820" width="360" height="820"><g filter="url(#s4-rough)">
<rect x="60" y="120" width="240" height="560" rx="30" fill="#6b707c"/><rect x="90" y="160" width="180" height="300" rx="20" fill="#2a3a4a"/>
<circle id="s4-core" cx="180" cy="310" r="80" fill="#5dc8ff"/><rect x="30" y="660" width="300" height="80" fill="#3a3f4a"/><rect x="150" y="0" width="60" height="130" fill="#4a4f5a"/>
<circle cx="110" cy="560" r="20" fill="#f7c948"/><circle cx="180" cy="560" r="20" fill="#e0402b"/><circle cx="250" cy="560" r="20" fill="#5dffa0"/></g></svg></div></div>
{floor(p, '#151a22', 1380, 7)}
<div class="paper">{actor(p, 'vic', VICTOR, 330, 1440, 1.25, z=6)}</div>
<div class="paper">{actor(p, 'doom', DOOM, 330, 1440, 1.25, z=7)}</div>
<div id="s4-zap" style="position:absolute;left:0;top:0;width:{W}px;height:{H}px;z-index:8"><svg width="{W}" height="{H}"><path d="M1080 300 L960 420 L1010 450 L860 600 L900 620 L780 760" stroke="#5dffa0" stroke-width="16" fill="none" filter="url(#s4-glow)"/><path d="M1080 300 L960 420 L1010 450 L860 600 L900 620 L780 760" stroke="#e8fff0" stroke-width="6" fill="none"/></svg></div>
{burst('s4-boom', 780, 870, 700, p=p)}
{flash('s4-flash', '#fff3d6')}
<div id="s4-photos" style="position:absolute;inset:0;z-index:15">
 <div id="s4-ph1" style="position:absolute;left:150px;top:440px;width:200px;height:240px;background:#efe3c8;transform:rotate(-6deg);box-shadow:0 6px 0 rgba(0,0,0,.3)"><div style="position:absolute;left:16px;top:16px;right:16px;bottom:46px;background:#8aa0b8"><svg viewBox="0 0 168 178" width="168" height="178"><circle cx="84" cy="70" r="34" fill="#3a4250"/><path d="M30 178 Q84 100 138 178 Z" fill="#3a4250"/><path d="M50 70 Q84 10 118 70 L120 120 L48 120 Z" fill="#3a4250"/></svg></div><div style="position:absolute;bottom:8px;width:100%;text-align:center;font-family:'Archivo Black';font-size:28px;color:#141210">VALERIA</div></div>
 <div id="s4-ph2" style="position:absolute;left:730px;top:450px;width:200px;height:240px;background:#efe3c8;transform:rotate(5deg);box-shadow:0 6px 0 rgba(0,0,0,.3)"><div style="position:absolute;left:16px;top:16px;right:16px;bottom:46px;background:#8aa0b8"><svg viewBox="0 0 168 178" width="168" height="178"><circle cx="84" cy="92" r="26" fill="#3a4250"/><path d="M44 178 Q84 116 124 178 Z" fill="#3a4250"/></svg></div><div style="position:absolute;bottom:8px;width:100%;text-align:center;font-family:'Archivo Black';font-size:28px;color:#141210">MALACHI</div></div>
</div>
{rocks(p, 1580, 44, '#10141a', n=6)}
{pts(p, 'rise', 20, 404, (500, 1060, 700, 1300), sizes=(6, 14), colors=('#5dc8ff', '#dff6ff'), sp=(40, 90), a=20, L=700, z=9)}
""", """
tl.set("#s4-doom",{opacity:0},0); tl.set("#s4-zap",{opacity:0},0); tl.set("#s4-photos",{opacity:0},0);
tl.fromTo("#s4-zap",{opacity:0},{opacity:1,duration:.05,ease:"none",yoyo:true,repeat:7},1.4);
tl.fromTo("#s4-mach",{x:0},{x:8,duration:.06,ease:"none",yoyo:true,repeat:Math.max(1,Math.floor(3.6/.06))},2.1);
tl.fromTo("#s4-core",{fill:"#5dc8ff"},{fill:"#e0402b",duration:2.4,ease:"power1.in"},2.6);
tl.fromTo(".s4-vic-armR",{rotation:0,svgOrigin:"153 136"},{rotation:-90,duration:.3,ease:"back.out(2)"},3.5);
tl.fromTo("#s4-boom",{opacity:0,scale:.2},{opacity:1,scale:1.15,duration:.3,ease:"expo.out"},5.8);
tl.to("#s4-boom",{opacity:0,scale:1.5,duration:.6,ease:"power2.in"},6.3);
tl.to("#s4-mach",{opacity:0,duration:.2},5.9);
tl.to("#s4-flash",{opacity:.95,duration:.05},5.8); tl.to("#s4-flash",{opacity:0,duration:.7},5.9);
shake(5.8,22,0.7); punch(5.8,1.12,0.8);
tl.to("#s4-vic",{opacity:0,duration:.25},6.3);
tl.fromTo("#s4-doom",{opacity:0,scale:.9},{opacity:1,scale:1,duration:.4,ease:"back.out(2)"},6.3);
tl.to("#s4-photos",{opacity:1,duration:.3},7.3);
tl.fromTo("#s4-ph1",{y:-500},{y:0,duration:.5,ease:"back.out(1.4)"},7.8);
tl.fromTo("#s4-ph2",{y:-500},{y:0,duration:.5,ease:"back.out(1.4)"},8.9);
tl.to(["#s4-ph1","#s4-ph2"],{filter:"grayscale(1) brightness(.6)",duration:.8},9.6);
""", ["s4-vic"])

    # 5 — twelve years: calendar flips, dark sorcery, the TVA crumbles
    p = "s5"
    tva_bits = "".join(f'<rect class="s5-bit" x="{x}" y="{y}" width="{w}" height="{h}" fill="{c}" filter="url(#s5-rough)"/>' for x, y, w, h, c in [(700, 620, 160, 120, '#e2873a'), (860, 620, 160, 120, '#c9702a'), (700, 740, 160, 120, '#c9702a'), (860, 740, 160, 120, '#e2873a'), (700, 860, 160, 120, '#e2873a'), (860, 860, 160, 120, '#c9702a'), (720, 540, 280, 80, '#6b3a1a')])
    B[5] = ("#18261c", f"""
{far(bricks(p, '#24382a', '#101a12', seed=5))}
<div id="s5-cal" style="position:absolute;left:150px;top:440px;width:260px;height:250px;z-index:10;transform:rotate(-5deg)">
 <div style="position:absolute;inset:0;background:#efe3c8;box-shadow:0 6px 0 rgba(0,0,0,.3)"></div><div style="position:absolute;left:0;right:0;top:0;height:60px;background:#b8232a"></div>
 <div style="position:absolute;top:8px;width:100%;text-align:center;font-family:'Archivo Black';font-size:34px;color:#fff">YEAR</div>
 {''.join(f'<div class="s5-num" style="position:absolute;top:66px;width:100%;text-align:center;font-family:Archivo Black;font-size:140px;line-height:1;color:#141210">{n}</div>' for n in range(1, 13))}</div>
<svg id="s5-tva" class="layer" width="{W}" height="{H}" style="z-index:3">{tva_bits}<rect x="760" y="560" width="160" height="44" fill="#f7c948"/><text x="840" y="596" font-family="Archivo Black" font-size="36" text-anchor="middle" fill="#3a1a0a" class="s5-bit">TVA</text></svg>
{floor(p, '#0e1810', 1380, 8)}
{magic_circle(p, 420, 1420, 360, 80, '#5dffa0', 's5-mc')}
<div class="paper">{actor(p, 'doom', DOOM, 420, 1430, 1.5, z=6, aura='#1f9e5a')}</div>
<div id="s5-book" style="position:absolute;left:560px;top:900px;width:150px;height:110px;z-index:9"><svg viewBox="0 0 150 110" width="150" height="110"><path filter="url(#s5-rough)" d="M0 10 L72 20 L72 110 L0 100 Z" fill="#3a2a1a"/><path filter="url(#s5-rough)" d="M150 10 L78 20 L78 110 L150 100 Z" fill="#3a2a1a"/><path d="M8 20 L66 28 L66 100 L8 92 Z" fill="#d6ffe6"/><path d="M142 20 L84 28 L84 100 L142 92 Z" fill="#d6ffe6"/></svg></div>
{pts(p, 'swirl', 24, 505, (630, 640, 950, 960), sizes=(8, 16), colors=('#5dffa0', '#d6ffe6'), sp=(30, 50), a=260, z=8)}
{rocks(p, 1580, 55, '#0a120c', n=6)}
{mist(p, 1360, '#5dffa0', n=5, seed=5, op=0.14)}
""", """
var nums = gsap.utils.toArray(".s5-num");
nums.forEach(function(el,i){ tl.set(el,{opacity:i===0?1:0},0); if (i>0){ tl.set(nums[i-1],{opacity:0},0.5+i*0.13); tl.fromTo(el,{opacity:1,y:-10},{y:0,duration:.06},0.5+i*0.13); } });
tl.fromTo("#s5-cal",{scale:.6,opacity:0},{scale:1,opacity:1,duration:.3,ease:"back.out(2)"},0.3);
tl.to("#s5-cal",{scale:1.15,duration:.25,ease:"back.out(3)"},2.0);
tl.set("#s5-book",{opacity:0},0);
tl.fromTo("#s5-book",{opacity:0,y:60,scale:.5},{opacity:1,y:0,scale:1,duration:.5,ease:"back.out(2)"},6.0);
tl.to("#s5-book",{y:-20,duration:.6,ease:"sine.inOut",yoyo:true,repeat:3},6.5);
tl.fromTo(".s5-doom-armR",{rotation:0,svgOrigin:"153 136"},{rotation:-70,duration:.3,ease:"back.out(2)"},6.1);
tl.fromTo(".s5-mc",{opacity:.2},{opacity:1,duration:.3},6.6);
gsap.utils.toArray(".s5-bit").forEach(function(el,i){
  tl.to(el,{y:900+i*40,rotation:(i%2?1:-1)*(30+i*8),x:(i%3-1)*80,duration:1.1,ease:"power2.in",svgOrigin:"860 800"},7.6+i*0.06);
});
shake(7.6,14,0.6); punch(7.6,1.08,0.8);
""", ["s5-doom"])

    # 6 — End of Time: Loki falls, the World Heart is torn out, Earths start crashing
    p = "s6"
    ticks = "".join(f'<rect x="537" y="370" width="6" height="40" fill="#3a2a1a" transform="rotate({k*30} 540 760)"/>' for k in range(12))
    threads = "".join(f'<path class="s6-thread" d="M540 720 Q {540 + (x-540)*0.5:.0f} {720 + (y-720)*0.2:.0f} {x} {y}" stroke="{c}" stroke-width="8" fill="none"/>' for x, y, c in [(0, 480, '#5dffa0'), (1080, 520, '#7fb8e6'), (0, 980, '#f7c948'), (1080, 940, '#e0402b'), (200, 1300, '#c08aff'), (880, 1300, '#5dc8ff')])
    pairs = "".join(earth(p, f's6-i{k}', x, y, 60, z=2) for k, (x, y) in enumerate([(150, 520), (930, 560), (160, 1100), (920, 1120)]))
    B[6] = ("#2a2016", f"""
<svg class="layer" width="{W}" height="{H}" style="z-index:1"><circle cx="540" cy="760" r="400" fill="#efe3c8" filter="url(#s6-rough)"/><circle cx="540" cy="760" r="360" fill="none" stroke="#3a2a1a" stroke-width="8"/>{ticks}
<g id="s6-hh"><rect x="532" y="520" width="16" height="250" fill="#3a2a1a"/></g><g id="s6-mh"><rect x="535" y="430" width="10" height="340" fill="#6b4b2e"/></g></svg>
{pairs}
<svg id="s6-threads" class="layer" width="{W}" height="{H}" style="z-index:4">{threads}</svg>
<div id="s6-heart" style="position:absolute;left:440px;top:620px;width:200px;height:200px;z-index:5"><svg viewBox="0 0 200 200" width="200" height="200" style="overflow:visible"><circle cx="100" cy="100" r="90" fill="#f7c948" filter="url(#s6-glow)"/><path filter="url(#s6-rough)" d="M100 170 C 20 110, 30 40, 70 40 C 88 40, 100 56, 100 66 C 100 56, 112 40, 130 40 C 170 40, 180 110, 100 170 Z" fill="#e0402b"/><path d="M100 140 C 60 110, 60 66, 78 64 C 90 64, 100 80, 100 86 Z" fill="#f7a234"/></svg></div>
{floor(p, '#1a140e', 1400, 9)}
<div class="paper">{actor(p, 'loki', LOKI, 250, 1460, 1.15, z=6)}</div>
<div class="paper">{actor(p, 'doom', DOOM, 820, 1460, 1.3, z=6)}</div>
{beam('s6-bolt', 700, 1060, 440, 180, color='#5dffa0', thick=22)}
{flash('s6-flash', '#e0402b', blend='mix-blend-mode:screen')}
{rocks(p, 1580, 66, '#120c08', n=6)}
""", """
tl.fromTo("#s6-hh",{rotation:0,svgOrigin:"540 760"},{rotation:720,duration:D,ease:"none"},0);
tl.fromTo("#s6-mh",{rotation:0,svgOrigin:"540 760"},{rotation:-2160,duration:D,ease:"none"},0);
tl.set(".s6-bolt-in",{scaleX:0,transformOrigin:"0 50%"},0);
tl.set("#s6-heart",{opacity:0},0);
tl.fromTo(".s6-doom-armR",{rotation:0,svgOrigin:"153 136"},{rotation:-90,duration:.25,ease:"back.out(2)"},0.6);
tl.to(".s6-bolt-in",{scaleX:1,duration:.12,ease:"expo.out"},0.75);
tl.to(".s6-bolt-in",{scaleY:0,duration:.3,ease:"power2.in"},1.1);
tl.to("#s6-loki",{rotation:-80,y:120,x:-60,opacity:0,transformOrigin:"50% 100%",duration:.9,ease:"power2.in"},1.1);
shake(0.8,12,0.3);
tl.fromTo("#s6-heart",{opacity:0,scale:0,y:200},{opacity:1,scale:1,y:0,duration:.6,ease:"back.out(2)"},3.3);
tl.to("#s6-heart",{scale:1.12,duration:.25,ease:"sine.inOut",yoyo:true,repeat:5},3.9);
tl.fromTo(".s6-thread",{opacity:1},{opacity:0,duration:.12,stagger:.15},4.6);
tl.to("#s6-heart",{x:280,y:420,scale:.5,duration:.7,ease:"power2.in"},5.4);
[["#s6-i0","#s6-i1"],["#s6-i2","#s6-i3"]].forEach(function(pr,k){
  tl.fromTo(pr[0],{opacity:0},{opacity:1,duration:.2},6.1+k*0.4);
  tl.fromTo(pr[1],{opacity:0},{opacity:1,duration:.2},6.1+k*0.4);
  tl.to(pr[0],{x:330,duration:1.0,ease:"power3.in"},6.3+k*0.4);
  tl.to(pr[1],{x:-330,duration:1.0,ease:"power3.in"},6.3+k*0.4);
  tl.to([pr[0],pr[1]],{opacity:0,scale:1.6,duration:.2},7.3+k*0.4);
});
tl.to("#s6-flash",{opacity:.6,duration:.05},7.3); tl.to("#s6-flash",{opacity:0,duration:.3},7.35);
tl.to("#s6-flash",{opacity:.6,duration:.05},7.7); tl.to("#s6-flash",{opacity:0,duration:.4},7.75);
shake(7.3,16,0.8); punch(7.4,1.08,0.7);
""", ["s6-doom"])

    # 7 — three worlds remain
    p = "s7"
    B[7] = ("#120f22", f"""
{pts(p, 'twinkle', 60, 71, (0, 1080, 170, 1500), sizes=(5, 11), colors=('#f6efd8',), sp=(20, 60), z=0)}
{earth(p, 's7-x', 230, 600, 105, sea='#4a2a7a', land='#c08aff', glow='#c08aff')}
{earth(p, 's7-f', 540, 600, 105, sea='#1f7a8a', land='#f2c230', glow='#5dc8ff')}
{earth(p, 's7-a', 850, 600, 105)}
{tag('EARTH-10005', 270, 740, 250, rot=-3, bg='#c08aff', color='#1d1430', size=30, tid='s7-lx', seed=71)}
{tag('EARTH-828', 540, 800, 220, rot=2, bg='#f2c230', color='#1d1430', size=30, tid='s7-lf', seed=72)}
{tag('EARTH-616', 815, 740, 220, rot=3, bg='#7fb8e6', color='#1d1430', size=30, tid='s7-la', seed=73)}
<div id="s7-x-icon" style="position:absolute;left:180px;top:550px;width:100px;height:100px;z-index:6"><svg viewBox="0 0 100 100" width="100" height="100"><circle cx="50" cy="50" r="44" fill="#1d1430" stroke="#f2c230" stroke-width="8"/><path d="M24 24 L76 76 M76 24 L24 76" stroke="#f2c230" stroke-width="14"/></svg></div>
<div id="s7-f-icon" style="position:absolute;left:490px;top:550px;width:100px;height:100px;z-index:6"><svg viewBox="0 0 100 100" width="100" height="100"><circle cx="50" cy="50" r="44" fill="#f4f1ea" stroke="#1f3c8f" stroke-width="8"/><path d="M58 18 L58 82 M26 62 L72 62 M28 62 L58 18" stroke="#1f3c8f" stroke-width="12" fill="none"/></svg></div>
<div id="s7-a-icon" style="position:absolute;left:800px;top:550px;width:100px;height:100px;z-index:6"><svg viewBox="0 0 100 100" width="100" height="100"><circle cx="50" cy="50" r="44" fill="#141210" stroke="#d1232a" stroke-width="8"/><path d="M50 16 L22 84 L36 84 L50 48 L64 84 L78 84 Z M38 64 L62 64" stroke="#d1232a" stroke-width="6" fill="#d1232a"/></svg></div>
<svg id="s7-void" class="layer" width="{W}" height="{H}" style="z-index:1"><g stroke="#e0402b" stroke-width="5" fill="none" opacity=".7" filter="url(#s7-rough)"><path d="M0 900 L180 960 L300 920 L420 1000"/><path d="M1080 940 L900 1000 L780 960 L680 1040"/><path d="M540 380 L500 300 L560 200"/></g></svg>
""", """
["#s7-x","#s7-f","#s7-a","#s7-x-icon","#s7-f-icon","#s7-a-icon"].forEach(function(id){ tl.set(id,{opacity:0},0); });
["#s7-lx","#s7-lf","#s7-la"].forEach(function(id){ tl.set(id,{opacity:0},0); });
["#s7-x","#s7-f","#s7-a"].forEach(function(id,i){ tl.fromTo(id,{opacity:0,scale:0},{opacity:.5,scale:.85,duration:.5,ease:"back.out(2)"},2.1+i*0.15); });
[["#s7-x","#s7-lx","#s7-x-icon",4.3],["#s7-f","#s7-lf","#s7-f-icon",6.9],["#s7-a","#s7-la","#s7-a-icon",9.25]].forEach(function(r){
  tl.to(r[0],{opacity:1,scale:1.05,duration:.35,ease:"back.out(3)"},r[3]);
  tl.fromTo(r[1],{opacity:0,scale:2,rotation:-12},{opacity:1,scale:1,rotation:0,duration:.28,ease:"power4.out"},r[3]+0.05);
  tl.fromTo(r[2],{opacity:0,scale:0},{opacity:1,scale:1,duration:.3,ease:"back.out(3)"},r[3]+0.15);
  punch(r[3],1.05,0.5);
});
tl.fromTo("#s7-void",{opacity:.3},{opacity:1,duration:.4,yoyo:true,repeat:Math.max(1,Math.floor(D/.4)-1),ease:"sine.inOut"},0);
""", [])

    # 8 — Reed and Doom build the cannons; it's a trap
    p = "s8"
    B[8] = ("#1a2440", f"""
{pts(p, 'twinkle', 40, 81, (0, 1080, 170, 900), sizes=(5, 10), colors=('#f6efd8',), sp=(20, 60), z=0)}
{earth(p, 's8-e1', 380, 560, 110, sea='#4a2a7a', land='#c08aff', glow='#c08aff')}{earth(p, 's8-e2', 700, 560, 110, sea='#1f7a8a', land='#f2c230', glow='#5dc8ff')}
{floor(p, '#141a2c', 1300, 10)}
{cannon(p, 's8-can1', 170, 1340, 0.9, rot=20)}{cannon(p, 's8-can2', 910, 1340, 0.9, rot=-20)}
{magic_circle(p, 760, 1470, 300, 70, '#5dffa0', 's8-mc')}
<div class="paper">{actor(p, 'reed', REED, 340, 1480, 1.2, z=6)}</div>
<div class="paper">{actor(p, 'doom', DOOM, 740, 1480, 1.3, z=6)}</div>
{tag('IT&#39;S A TRAP', 540, 460, 420, rot=-5, bg='#b8232a', color='#f4f1ea', size=56, tid='s8-trap', z=20, seed=82)}
{flash('s8-flash', '#fff6e0')}
{rocks(p, 1580, 88, '#0c1020', n=6)}
""", """
tl.set("#s8-trap",{opacity:0},0);
tl.fromTo("#s8-reed",{x:-400},{x:0,duration:.6,ease:"expo.out"},0.3);
tl.fromTo(".s8-reed-armR",{rotation:0,svgOrigin:"153 136"},{rotation:-75,duration:.35,ease:"back.out(2)"},1.8);
tl.fromTo(".s8-doom-armL",{rotation:0,svgOrigin:"47 136"},{rotation:75,duration:.35,ease:"back.out(2)"},1.9);
tl.to(".s8-reed-armR",{rotation:-60,duration:.15,yoyo:true,repeat:3},2.2);
tl.to(".s8-reed-armR",{rotation:0,duration:.4},3.0); tl.to(".s8-doom-armL",{rotation:0,duration:.4},3.0);
tl.fromTo(["#s8-can1","#s8-can2"],{y:500},{y:0,duration:.7,ease:"back.out(1.4)",stagger:.15},2.8);
tl.to("#s8-e1",{x:-140,duration:1.4,ease:"power2.out"},4.4);
tl.to("#s8-e2",{x:140,duration:1.4,ease:"power2.out"},4.4);
tl.fromTo("#s8-trap",{opacity:0,scale:2.4,rotation:-14},{opacity:1,scale:1,rotation:-5,duration:.3,ease:"power4.out"},6.2);
punch(6.2,1.1,0.8); shake(6.25,12,0.3);
tl.fromTo("#s8-doom .s8-eye",{fill:"#151a14"},{fill:"#5dffa0",duration:.2},6.4);
tl.fromTo(".s8-mc",{opacity:.0},{opacity:1,duration:.4},7.3);
tl.to(".s8-can1-barrel",{rotation:-30,svgOrigin:"150 220",duration:.6,ease:"power2.inOut"},7.6);
tl.to(".s8-can2-barrel",{rotation:30,svgOrigin:"150 220",duration:.6,ease:"power2.inOut"},7.6);
tl.to("#s8-e1",{x:120,duration:1.2,ease:"power3.in"},8.4);
tl.to("#s8-e2",{x:-120,duration:1.2,ease:"power3.in"},8.4);
tl.to("#s8-flash",{opacity:.85,duration:.05},9.6); tl.to("#s8-flash",{opacity:0,duration:.5},9.65);
shake(9.6,16,0.5);
tl.to("#s8-reed",{scaleY:.9,scaleX:1.05,duration:.2,transformOrigin:"50% 100%"},6.3);
""", ["s8-reed", "s8-doom"])

    # 9 — the X-Men's world falls: Ant-Man, the Sentinel, Cyclops holds the line
    p = "s9"
    B[9] = ("#1a1226", f"""
{pts(p, 'twinkle', 30, 91, (0, 1080, 170, 800), sizes=(5, 10), colors=('#f6efd8',), sp=(20, 60), z=0)}
{earth(p, 's9-xw', 300, 560, 150, sea='#4a2a7a', land='#c08aff', glow='#c08aff', z=2)}
{cannon(p, 's9-can', 860, 820, 1.0, rot=-50, z=4)}
{beam('s9-shot', 780, 700, 420, 200, color='#5dc8ff', thick=30, z=3)}
{burst('s9-canboom', 860, 680, 460, p=p)}
{floor(p, '#141020', 1380, 11)}
{sentinel(p, 's9-sent', 230, 1460, 1.15, z=5)}
<div class="paper">{actor(p, 'beast', BEAST, 560, 1460, 1.05, z=6)}</div>
<div class="paper">{actor(p, 'kurt', KURT, 700, 1460, 0.95, z=6)}</div>
<div class="paper">{actor(p, 'doom', DOOM, 390, 1470, 1.1, z=7, aura='#5dffa0')}</div>
{beam('s9-dbolt', 420, 1180, 150, 0, color='#5dffa0', thick=24, z=9)}
<div class="paper">{actor(p, 'cyc', CYC, 880, 1460, 1.2, z=7)}</div>
<div class="paper">{actor(p, 'ant', ANT, 900, 760, 0.45, z=9)}</div>
{beam('s9-optic', 865, 1060, 560, 200, color='#ff2a2a', thick=28, z=9)}
{portal(p, 's9-exit', 640, 1250, 120, c1='#7fb8e6', c2='#2f6fa3', z=5)}
{flash('s9-flash', '#ffffff')}
{rocks(p, 1580, 99, '#0e0a16', n=7)}
{fire_row(p, 1500, FIRE, n=10, h=150, seed=9)}
""", """
tl.set(".s9-shot-in",{scaleX:0,transformOrigin:"0 50%"},0); tl.set(".s9-optic-in",{scaleX:0,transformOrigin:"0 50%"},0);
tl.set("#s9-sent",{y:900},0); tl.set("#s9-exit",{opacity:0,scale:0},0);
tl.to(".s9-shot-in",{scaleX:1,duration:.2,ease:"expo.out"},1.8);
tl.to(".s9-shot-in",{scaleY:.2,duration:.4,ease:"sine.inOut",yoyo:true,repeat:5},2.0);
tl.to(".s9-shot-in",{scaleX:0,duration:.2},6.2);
tl.to("#s9-xw",{x:6,duration:.05,yoyo:true,repeat:Math.max(1,Math.floor(4/.05)),ease:"none"},2.0);
tl.fromTo("#s9-ant",{x:-300,y:300,scale:1},{x:0,y:0,scale:1,duration:.6,ease:"expo.out"},4.0);
tl.to("#s9-ant",{scale:.05,opacity:0,duration:.4,ease:"power3.in",transformOrigin:"50% 50%"},5.3);
tl.fromTo("#s9-canboom",{opacity:0,scale:.2},{opacity:1,scale:1.1,duration:.25,ease:"expo.out"},6.3);
tl.to("#s9-canboom",{opacity:0,scale:1.4,duration:.5},6.65);
tl.to("#s9-can",{y:600,rotation:40,opacity:0,duration:.8,ease:"power2.in"},6.35);
shake(6.3,16,0.5);
tl.set("#s9-doom",{opacity:0},0); tl.set(".s9-dbolt-in",{scaleX:0,transformOrigin:"0 50%"},0);
tl.to("#s9-sent",{y:0,duration:.9,ease:"power3.out"},6.8);
tl.fromTo(".s9-sent-eyes",{fill:"#ffe04a"},{fill:"#ffffff",duration:.1,yoyo:true,repeat:5},7.7);
tl.to("#s9-kurt",{opacity:0,scale:.3,transformOrigin:"50% 100%",duration:.25},8.1);
tl.fromTo("#s9-flash",{opacity:0},{opacity:.4,duration:.05},8.1); tl.to("#s9-flash",{opacity:0,duration:.3},8.15);
tl.fromTo("#s9-doom",{opacity:0,scale:.8},{opacity:1,scale:1,duration:.4,ease:"back.out(2)"},8.7);
punch(8.75,1.06,0.6);
tl.fromTo(".s9-doom-armR",{rotation:0,svgOrigin:"153 136"},{rotation:-90,duration:.25,ease:"back.out(2)"},9.3);
tl.to(".s9-dbolt-in",{scaleX:1,duration:.12,ease:"expo.out"},9.5);
tl.to(".s9-dbolt-in",{scaleY:0,duration:.3},9.85);
tl.to("#s9-beast",{rotation:70,x:120,y:80,opacity:0,transformOrigin:"50% 100%",duration:.7,ease:"power2.in"},9.6);
shake(9.55,12,0.4);
tl.fromTo(".s9-cyc-visor",{fill:"#ff2a2a"},{fill:"#ffd0c0",duration:.1,yoyo:true,repeat:7},11.2);
tl.to(".s9-optic-in",{scaleX:1,duration:.15,ease:"expo.out"},11.3);
tl.to(".s9-optic-in",{scaleY:.4,duration:.2,yoyo:true,repeat:5},11.5);
tl.to("#s9-sent",{x:-40,duration:.1,yoyo:true,repeat:9},11.4);
tl.to("#s9-exit",{opacity:1,scale:1,duration:.4,ease:"back.out(2)"},12.6);
tl.to("#s9-xw",{opacity:0,scale:.2,duration:.6,ease:"power3.in"},13.2);
punch(11.3,1.08,0.8);
""", [])

    # 10 — Thor vs Doom: the Odinforce, the mask comes off, Thor freezes
    p = "s10"
    bolts = "".join(f'<path class="s10-bolt" d="M{x} 380 L{x-30} 560 L{x+20} 580 L{x-40} 820 L{x+10} 840 L{x-50} {1040}" stroke="#dff6ff" stroke-width="10" fill="none" filter="url(#s10-glow)"/><path class="s10-bolt" d="M{x} 380 L{x-30} 560 L{x+20} 580 L{x-40} 820 L{x+10} 840 L{x-50} 1040" stroke="#ffffff" stroke-width="4" fill="none"/>' for x in (180, 420))
    unmasked = dict(DOOM, mask="eyes", goatee=True, hair="short", hairc="#2a1d16", headgear="hood")
    B[10] = ("#1c2433", f"""
{far(bricks(p, '#2a3446', '#141a26', seed=10))}
<svg id="s10-bolts" class="layer" width="{W}" height="{H}" style="z-index:3">{bolts}</svg>
{floor(p, '#10141e', 1400, 12)}
<div class="paper">{actor(p, 'thor', THOR, 300, 1460, 1.3, z=6, aura='#7fd0ff')}</div>
<div class="paper">{actor(p, 'doom', DOOM, 790, 1460, 1.3, z=6)}</div>
<div class="paper">{actor(p, 'face', unmasked, 790, 1460, 1.3, z=7)}</div>
<div id="s10-mask" style="position:absolute;left:719px;top:1020px;width:100px;height:110px;z-index:9"><svg viewBox="0 0 76 82" width="100" height="108"><rect filter="url(#s10-rough)" x="2" y="2" width="72" height="78" rx="8" fill="#a7aeb8"/><rect x="12" y="26" width="18" height="7" fill="#151a14"/><rect x="44" y="26" width="18" height="7" fill="#151a14"/><rect x="36" y="16" width="4" height="40" fill="#7d8590"/></svg></div>
<div id="s10-shock" style="position:absolute;left:200px;top:640px;width:200px;z-index:12;font-family:'Archivo Black';font-size:150px;color:#f7c948;text-shadow:0 6px 0 #7a1f12;text-align:center">?!</div>
{beam('s10-blast', 740, 1060, 420, 180, color='#5dffa0', thick=34, z=10)}
{flash('s10-flash', '#dff6ff')}
{rocks(p, 1580, 101, '#0a0e16', n=6)}
{pts(p, 'rise', 20, 1001, (100, 600, 900, 1400), sizes=(6, 12), colors=('#dff6ff', '#7fd0ff'), sp=(60, 120), a=20, L=700, z=8)}
""", """
tl.set("#s10-face",{opacity:0},0); tl.set("#s10-shock",{opacity:0},0); tl.set("#s10-bolts",{opacity:0},0);
tl.set(".s10-blast-in",{scaleX:0,transformOrigin:"0 50%"},0);
tl.fromTo("#s10-thor",{x:-400},{x:0,duration:.6,ease:"expo.out"},0.2);
tl.to("#s10-bolts",{opacity:1,duration:.04,yoyo:true,repeat:9,ease:"none"},1.4);
tl.to("#s10-flash",{opacity:.6,duration:.05},1.5); tl.to("#s10-flash",{opacity:0,duration:.4},1.55);
tl.fromTo(".s10-thor-armL",{rotation:0,svgOrigin:"47 136"},{rotation:160,duration:.3,ease:"back.out(2)"},1.5);
tl.fromTo(".s10-thor-armR",{rotation:0,svgOrigin:"153 136"},{rotation:-160,duration:.3,ease:"back.out(2)"},1.55);
shake(1.5,14,0.5); punch(1.5,1.08,0.8);
tl.to(".s10-thor-armR",{rotation:-60,duration:.25},2.5);
tl.to("#s10-thor",{x:240,duration:.35,ease:"power3.in"},2.5);
tl.to(["#s10-doom","#s10-mask"],{x:120,rotation:8,duration:.3,ease:"power2.out"},2.85);
tl.to(".s10-thor-armR",{rotation:-110,duration:.3,ease:"back.out(2)"},4.1);
tl.to("#s10-mask",{x:-200,y:-300,rotation:-260,duration:.7,ease:"power2.out"},4.4);
tl.to("#s10-mask",{y:600,duration:.8,ease:"power2.in"},5.1);
tl.set("#s10-doom",{opacity:0},4.45);
tl.set("#s10-face",{opacity:1,x:120,rotation:8},4.45);
tl.to("#s10-face",{rotation:0,duration:.4},4.6);
tl.fromTo("#s10-shock",{opacity:0,scale:2},{opacity:1,scale:1,duration:.25,ease:"back.out(3)"},5.6);
tl.to("#s10-shock",{y:-20,duration:.3,yoyo:true,repeat:3},5.9);
punch(6.8,1.12,1.0);
tl.fromTo(".s10-face-armR",{rotation:0,svgOrigin:"153 136"},{rotation:-80,duration:.25,ease:"back.out(2)"},7.8);
tl.to(".s10-blast-in",{scaleX:1,duration:.12,ease:"expo.out"},8.0);
tl.to(".s10-blast-in",{scaleY:0,duration:.35},8.4);
tl.to("#s10-flash",{opacity:.8,duration:.05},8.05); tl.to("#s10-flash",{opacity:0,duration:.5},8.1);
tl.to("#s10-shock",{opacity:0,duration:.1},8.05);
tl.to("#s10-thor",{rotation:-85,y:120,opacity:.0,transformOrigin:"50% 100%",duration:.7,ease:"power2.in"},8.15);
shake(8.05,18,0.5);
""", ["s10-thor", "s10-face"])

    # 11 — stasis capsules, one per hero; Wanda's magic powers the spell
    p = "s11"
    heroes = [(FALCON, "SAM"), (SHURI, "SHURI"), (MBAKU, "M&#39;BAKU"), (HULK, "HULK"), (PEGGY, "PEGGY"), (STRANGE, "STRANGE"),
              (MONICA, "MONICA"), (DEADPOOL, "DEADPOOL"), (LOGAN, "WOLVERINE"), (SPIDEY, "SPIDER-MAN"), (WANDA, "WANDA")]
    pos = [(145, 440), (303, 440), (461, 440), (619, 440), (777, 440), (935, 440), (150, 1240), (345, 1240), (540, 1240), (735, 1240), (930, 1240)]
    caps = "".join(capsule(p, k, x, y, lk, lb, color=("#ff4a6a" if k == 10 else "#7fe0ff")) for k, ((lk, lb), (x, y)) in enumerate(zip(heroes, pos)))
    B[11] = ("#101a26", f"""
{far(bricks(p, '#1e2a3a', '#0c121c', seed=11))}
{magic_circle(p, 540, 870, 300, 120, '#ff4a6a', 's11-mc')}
<div class="paper">{actor(p, 'doom', DOOM, 540, 1380, 1.5, z=5, aura='#7fe0ff')}</div>
{caps}
{floor(p, '#0a0e16', 1560, 13)}
<div style="position:absolute;left:930px;top:1300px;width:0;height:0;z-index:12">{pts(p, 'rise', 18, 1101, (-60, 60, -40, 40), sizes=(10, 18), colors=('#ff4a6a', '#ff8aa0', '#c4213a'), sp=(80, 140), a=60, L=600, z=12)}</div>
{pts(p, 'twinkle', 30, 1111, (0, 1080, 170, 1700), sizes=(5, 10), colors=('#7fe0ff',), sp=(20, 60), z=1)}
""", """
var caps = gsap.utils.toArray(".s11-capsule");
caps.forEach(function(el){ tl.set(el,{opacity:0},0); });
tl.fromTo("#s11-doom",{y:40,opacity:0},{y:0,opacity:1,duration:.5,ease:"expo.out"},0.3);
tl.fromTo(".s11-doom-armL",{rotation:0,svgOrigin:"47 136"},{rotation:120,duration:.35,ease:"back.out(2)"},0.8);
tl.fromTo(".s11-doom-armR",{rotation:0,svgOrigin:"153 136"},{rotation:-120,duration:.35,ease:"back.out(2)"},0.85);
punch(2.7,1.06,0.6);
tl.to("#s11-doom",{opacity:.25,scale:.85,transformOrigin:"50% 100%",duration:.6},3.4);
[3.15,4.2,4.8,5.3,5.6,6.5,7.4,9.3,9.9,10.6,11.4].forEach(function(t,i){
  tl.fromTo(caps[i],{opacity:0,y:-80,scale:.6},{opacity:1,y:0,scale:1,duration:.3,ease:"back.out(2.4)"},t);
  tl.fromTo(caps[i].querySelector(".s11-glass"),{opacity:0},{opacity:1,duration:.15},t+0.25);
});
tl.fromTo(".s11-mc",{opacity:0,scale:.3,transformOrigin:"540px 870px"},{opacity:1,scale:1,duration:.5,ease:"back.out(2)"},12.9);
tl.to(caps[10],{scale:1.12,duration:.2,yoyo:true,repeat:5},13.0);
tl.to("#s11-doom",{opacity:1,scale:1,duration:.5},13.5);
punch(13.1,1.07,0.8);
""", ["s11-doom"])

    # 12 — the ritual: Mjolnir won't move, James is taken into the light, Battleworld is forged
    p = "s12"
    B[12] = ("#1b1430", f"""
{pts(p, 'twinkle', 40, 121, (0, 1080, 170, 900), sizes=(5, 10), colors=('#f6efd8',), sp=(20, 60), z=0)}
{earth(p, 's12-e1', 230, 540, 95, z=3)}{earth(p, 's12-e2', 850, 540, 95, sea='#1f7a8a', land='#f2c230', glow='#5dc8ff', z=3)}
{patchwork(p, 's12-bw', 540, 560, 210, z=3)}
<div id="s12-heart" style="position:absolute;left:480px;top:480px;width:120px;height:120px;z-index:4"><svg viewBox="0 0 200 200" width="120" height="120" style="overflow:visible"><circle cx="100" cy="100" r="90" fill="#f7c948" filter="url(#s12-glow)"/><path filter="url(#s12-rough)" d="M100 170 C 20 110, 30 40, 70 40 C 88 40, 100 56, 100 66 C 100 56, 112 40, 130 40 C 170 40, 180 110, 100 170 Z" fill="#e0402b"/></svg></div>
<svg class="layer" width="{W}" height="{H}" style="z-index:3"><g filter="url(#s12-rough)"><path d="M380 900 L700 900 L760 980 L320 980 Z" fill="#3a2a4a"/><rect x="340" y="980" width="400" height="40" fill="#2a1d36"/></g></svg>
<div id="s12-glow" style="position:absolute;left:400px;top:600px;width:280px;height:320px;z-index:4;border-radius:50%;background:radial-gradient(#fff6d6,#f7c94888 50%,#f7c94800 70%);opacity:0"></div>
<div class="paper">{actor(p, 'kid', KID, 540, 900, 0.62, z=5)}</div>
<div class="paper">{actor(p, 'doom', DOOM, 860, 1000, 0.95, z=4, aura='#5dffa0')}</div>
{magic_circle(p, 540, 970, 300, 60, '#5dffa0', 's12-mc')}
{floor(p, '#120c20', 1400, 14)}
<div class="paper">{actor(p, 'steve', STEVE, 260, 1480, 1.25, z=7)}</div>
{hammer(p, 's12-ham', 470, 1500, 0.9, z=8)}
{flash('s12-flash', '#fff6e0', z=22)}
{rocks(p, 1590, 121, '#0c0816', n=6)}
""", """
tl.set("#s12-bw",{opacity:0,scale:.3},0); tl.set("#s12-heart",{opacity:0},0); tl.set("#s12-kid",{opacity:0},0);
tl.fromTo(".s12-steve-armR",{rotation:0,svgOrigin:"153 136"},{rotation:-40,duration:.3},1.3);
for (var k=0;k<8;k++){ tl.to("#s12-ham",{rotation:(k%2?-3:3),duration:.07,ease:"none"},1.7+k*0.08); }
tl.to("#s12-ham",{rotation:0,duration:.1},2.4);
tl.to("#s12-steve",{rotation:6,x:20,transformOrigin:"50% 100%",duration:.25,yoyo:true,repeat:3},1.7);
tl.to(".s12-steve-armR",{rotation:0,duration:.4},2.9);
tl.fromTo(".s12-mc",{opacity:0},{opacity:1,duration:.5},3.0);
tl.fromTo(".s12-doom-armL",{rotation:0,svgOrigin:"47 136"},{rotation:130,duration:.35,ease:"back.out(2)"},3.9);
tl.fromTo(".s12-doom-armR",{rotation:0,svgOrigin:"153 136"},{rotation:-130,duration:.35,ease:"back.out(2)"},3.95);
tl.fromTo("#s12-kid",{opacity:0,y:40},{opacity:1,y:0,duration:.4},8.4);
tl.fromTo("#s12-glow",{opacity:0,scale:.5},{opacity:1,scale:1,duration:.6},8.6);
tl.fromTo(".s12-steve-armL",{rotation:0,svgOrigin:"47 136"},{rotation:100,duration:.3,ease:"back.out(2)"},8.5);
tl.to("#s12-steve",{x:60,duration:.5,ease:"power2.out"},8.5);
tl.fromTo("#s12-heart",{opacity:0,scale:0},{opacity:1,scale:1,duration:.5,ease:"back.out(2)"},10.9);
tl.to("#s12-e1",{x:310,y:20,duration:1.8,ease:"power3.in"},10.9);
tl.to("#s12-e2",{x:-310,y:20,duration:1.8,ease:"power3.in"},10.9);
tl.to("#s12-flash",{opacity:1,duration:.12},12.7);
tl.set(["#s12-e1","#s12-e2","#s12-heart","#s12-kid","#s12-glow"],{opacity:0},12.85);
tl.set("#s12-bw",{opacity:1,scale:1},12.85);
tl.to("#s12-flash",{opacity:0,duration:.9},12.9);
tl.fromTo("#s12-bw-spin",{rotation:0,svgOrigin:"0 0"},{rotation:30,duration:1.5,ease:"none"},12.85);
shake(12.7,18,0.6); punch(12.9,1.08,0.8);
""", ["s12-steve", "s12-doom"])

    # 13 — God Emperor Doom; the brainwashed Fantastic Four; Steve becomes Nomad
    p = "s13"
    ff = "".join(f'<div class="paper">{actor(p, n, FFX[n], x, 1180, 0.8, z=6)}</div>' for n, x in [("reed", 130), ("sue", 290), ("johnny", 790), ("ben", 950)])
    swirls = "".join(f'<div class="s13-sw" style="position:absolute;left:{x-30}px;top:{872}px;width:60px;height:60px;z-index:8"><svg viewBox="0 0 60 60" width="60" height="60"><path d="M30 30 m0 -4 a4 4 0 1 1 -4 4 a8 8 0 1 1 8 8 a12 12 0 1 1 -12 -12 a16 16 0 1 1 16 16" stroke="#c08aff" stroke-width="4" fill="none"/></svg></div>' for x in (130, 290, 790, 950))
    arena = f'''<div id="s13-arena" style="position:absolute;left:0;top:1260px;width:{W}px;height:700px;z-index:10">
<svg width="{W}" height="700" style="position:absolute;inset:0"><g filter="url(#s13-rough)"><rect x="-20" y="0" width="1120" height="700" fill="#b8874a"/>
{''.join(f'<rect x="{x}" y="0" width="70" height="140" fill="#8a5a2a"/>' for x in range(-10, 1100, 110))}<rect x="-20" y="140" width="1120" height="30" fill="#6b4320"/>
{''.join(f'<circle cx="{x}" cy="{60 + (x*7)%40}" r="18" fill="{c}"/>' for x, c in zip(range(30, 1080, 55), ['#e9b48a', '#7a4a2e', '#c4572a', '#f1cfae', '#5a3420'] * 5))}
<rect x="-20" y="420" width="1120" height="300" fill="#d9b47a"/></g></svg>
<div class="paper" style="z-index:3">{actor(p, 'nomad', NOMAD, 540, 560, 1.05, z=3)}</div></div>'''
    B[13] = ("#f0e6cf", f"""
{rays(p, 540, 640, 18, 1300, '#e6b53a', 0.22)}
<svg class="layer" width="{W}" height="{H}" style="z-index:2"><g filter="url(#s13-rough)">{''.join(f'<rect x="{x}" y="420" width="70" height="820" fill="#e2dccd"/><rect x="{x-10}" y="410" width="90" height="30" fill="#c9a24a"/>' for x in (40, 970))}</g></svg>
{throne(p, 540, 1150, 1.15, color='#f6f1e6', trim='#e6b53a')}
<div class="paper">{actor(p, 'god', dict(GODDOOM, headgear='crown'), 540, 1080, 1.35, z=5, aura='#f7c948')}</div>
{ff}{swirls}
{floor(p, '#e2d6b8', 1180, 15)}
{arena}
{tag('NOMAD', 540, 1340, 300, rot=-3, bg='#141210', color='#c9a24a', size=64, tid='s13-name', z=20, seed=131)}
""", """
tl.set("#s13-arena",{y:800},0); tl.set("#s13-name",{opacity:0},0);
gsap.utils.toArray(".s13-sw").forEach(function(el,i){ tl.set(el,{opacity:0},0); tl.to(el,{opacity:1,duration:.2},4.1+i*0.08);
  tl.fromTo(el,{rotation:0},{rotation:720,duration:3,ease:"none"},4.1); });
tl.fromTo("#s13-god",{y:60,opacity:0},{y:0,opacity:1,duration:.6,ease:"expo.out"},0.3);
punch(1.5,1.07,0.6);
["#s13-reed","#s13-sue","#s13-johnny","#s13-ben"].forEach(function(id,i){ tl.fromTo(id,{y:500},{y:0,duration:.5,ease:"back.out(1.6)"},2.2+i*0.12); });
tl.fromTo("#s13-rays",{rotation:0,svgOrigin:"540 640"},{rotation:25,duration:D,ease:"none"},0);
tl.to("#s13-arena",{y:0,duration:.8,ease:"power3.out"},8.6);
tl.fromTo("#s13-nomad",{x:-600},{x:0,duration:.6,ease:"expo.out"},10.6);
tl.fromTo(".s13-nomad-armR",{rotation:0,svgOrigin:"153 136"},{rotation:-150,duration:.3,ease:"back.out(2)"},11.2);
tl.fromTo("#s13-name",{opacity:0,scale:2.4,rotation:-14},{opacity:1,scale:1,rotation:-3,duration:.3,ease:"power4.out"},11.8);
shake(11.85,10,0.3);
""", ["s13-nomad"])

    # 14 — the Stark Solutions pod crash-lands; Tony steps out; Back in Black
    p = "s14"
    notes = "".join(note(x, y, c, s, "s14-note") for x, y, c, s in [(120, 760, '#f7c948', 1.1), (880, 700, '#f4f1ea', 1.3), (220, 1180, '#f4f1ea', 0.9), (860, 1160, '#f7c948', 1.0), (520, 640, '#f4f1ea', 0.8)])
    B[14] = ("#d9772a", f"""
<svg class="layer FARCLS" width="{W}" height="{H}"><circle cx="760" cy="560" r="170" fill="#f7c948" opacity=".8" filter="url(#s14-rough)"/></svg>
<svg class="layer" width="{W}" height="{H}" style="z-index:1"><g filter="url(#s14-rough)">
<path d="M-40 1100 L200 940 L380 1040 L560 900 L760 1020 L940 920 L1120 1000 L1120 1400 L-40 1400 Z" fill="#8a3a2a"/>
<path d="M-40 1180 L260 1080 L520 1160 L800 1060 L1120 1140 L1120 1400 L-40 1400 Z" fill="#4f7a4a"/></g></svg>
{floor(p, '#b8874a', 1360, 16)}
<div id="s14-pod" style="position:absolute;left:370px;top:1020px;width:340px;height:440px;z-index:6">
 <div id="s14-trail" style="position:absolute;left:120px;top:-560px;width:100px;height:580px;background:linear-gradient(#f7c94800,#f08a24 60%,#e0402b);border-radius:50px;transform:rotate(-28deg);transform-origin:50% 100%"></div>
 <svg viewBox="0 0 340 440" width="340" height="440" style="position:absolute;inset:0;overflow:visible"><g filter="url(#s14-rough)">
 <path d="M30 420 L30 160 Q170 -20 310 160 L310 420 Z" fill="#c9ced6"/><rect x="30" y="380" width="280" height="40" fill="#6b707c"/>
 <rect x="10" y="246" width="320" height="48" fill="#b8232a"/></g>
 <text x="170" y="279" text-anchor="middle" font-family="Archivo Black" font-size="30" fill="#f4f1ea">STARK SOLUTIONS</text>
 <g id="s14-door"><path filter="url(#s14-rough)" d="M110 380 L110 140 Q170 70 230 140 L230 380 Z" fill="#9aa0ab"/><circle cx="170" cy="160" r="26" fill="#5dc8ff"/></g></svg></div>
<div class="paper">{actor(p, 'tony', TONY, 790, 1430, 1.05, z=7)}</div>
{burst('s14-boom', 540, 1300, 620, c1='#f7f0d8', c2='#f08a24', z=9, p=p)}
<div id="s14-dust" style="position:absolute;left:140px;top:1220px;width:800px;height:260px;z-index:10;opacity:0"><svg viewBox="0 0 800 260" width="800" height="260"><g filter="url(#s14-rough)" fill="#e2c59a"><circle cx="120" cy="170" r="90"/><circle cx="300" cy="140" r="120"/><circle cx="500" cy="150" r="110"/><circle cx="680" cy="170" r="90"/></g></svg></div>
{notes}
{tag('BACK IN BLACK', 540, 450, 620, rot=-3, bg='#141210', color='#f7c948', size=64, tid='s14-bib', z=20, seed=141)}
{rocks(p, 1580, 141, '#6b3a1a', n=6)}
""", """
tl.set("#s14-tony",{opacity:0},0); tl.set("#s14-bib",{opacity:0},0);
gsap.utils.toArray(".s14-note").forEach(function(el){ tl.set(el,{opacity:0},0); });
tl.fromTo("#s14-pod",{x:800,y:-1500,rotation:28},{x:0,y:0,rotation:0,duration:2.6,ease:"power2.in"},1.0);
tl.to("#s14-trail",{opacity:0,duration:.2},3.6);
tl.fromTo("#s14-boom",{opacity:0,scale:.2},{opacity:1,scale:1,duration:.25,ease:"expo.out"},3.6);
tl.to("#s14-boom",{opacity:0,scale:1.4,duration:.5},3.9);
tl.fromTo("#s14-dust",{opacity:0,scale:.5},{opacity:.95,scale:1,duration:.4,ease:"expo.out"},3.65);
tl.to("#s14-dust",{opacity:0,duration:1.0},4.4);
shake(3.6,24,0.7); punch(3.6,1.12,0.8);
tl.to("#s14-door",{x:-220,y:260,rotation:-70,opacity:0,svgOrigin:"170 380",duration:.6,ease:"power2.in"},4.4);
tl.fromTo("#s14-tony",{opacity:0,x:-80,y:-40},{opacity:1,x:0,y:0,duration:.5,ease:"back.out(1.6)"},5.4);
tl.fromTo(".s14-tony-armR",{rotation:0,svgOrigin:"153 136"},{rotation:-140,duration:.3,ease:"back.out(2)"},6.8);
tl.fromTo("#s14-bib",{opacity:0,scale:2.4,rotation:-14},{opacity:1,scale:1,rotation:-3,duration:.3,ease:"power4.out"},9.2);
punch(9.25,1.08,0.7);
for (var k=0;k<4;k++){ tl.to("#s14-tony",{y:-14,duration:.13,ease:"power2.out"},9.3+k*0.3); tl.to("#s14-tony",{y:0,duration:.15,ease:"power2.in"},9.43+k*0.3); }
gsap.utils.toArray(".s14-note").forEach(function(el,i){
  tl.fromTo(el,{opacity:0,y:40,scale:.4},{opacity:1,y:0,scale:1,duration:.3,ease:"back.out(3)"},8.6+i*0.15);
  tl.to(el,{y:-60,rotation:(i%2?14:-14),duration:.6,ease:"sine.inOut",yoyo:true,repeat:1},8.9+i*0.15);
});
""", ["s14-tony"])

    # 15 — post-credits: the title card, then Red Hulks on red T-Rexes
    p = "s15"
    card = '''<div id="s15-card" style="position:absolute;left:100px;top:470px;width:880px;height:420px;z-index:12;background:#0c0a0a;border:8px solid #c9a24a;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;font-family:'Archivo Black';color:#f4f1ea;text-align:center">
<div class="s15-ln" style="font-size:54px;color:#c9a24a">GOD EMPEROR DOOM</div><div class="s15-ln" style="font-size:40px">WILL RETURN IN</div><div class="s15-ln" style="font-size:64px;color:#e0402b">AVENGERS: SECRET WARS</div></div>'''
    B[15] = ("#0c0a0a", f"""
<div id="s15-waste" class="layer" style="z-index:1">
<svg class="layer" width="{W}" height="{H}"><rect width="{W}" height="{H}" fill="#e2873a"/><circle cx="300" cy="620" r="160" fill="#f7c948" opacity=".8" filter="url(#s15-rough)"/>
<g filter="url(#s15-rough)"><path d="M-40 1000 L160 880 L340 960 L560 840 L780 960 L980 860 L1120 940 L1120 1300 L-40 1300 Z" fill="#b8572a"/><path d="M-40 1100 L1120 1060 L1120 1400 L-40 1400 Z" fill="#8a3a1a"/></g></svg>
{floor(p, '#c9702a', 1350, 17)}
<div id="s15-herd" style="position:absolute;inset:0;z-index:6">{trex_rider(p, 's15-r1', 520, 1420, 1.05)}{trex_rider(p, 's15-r2', 980, 1300, 0.7, z=5)}{trex_rider(p, 's15-r3', 1340, 1480, 0.9, z=7)}</div>
<div id="s15-dust" style="position:absolute;inset:0;z-index:8">{pts(p, 'drift', 8, 151, (200, 1300, 1250, 1500), sizes=(40, 70), colors=('#e2c59a',), sp=(60, 120), a=20, shape='cloud', z=8)}</div>
{rocks(p, 1580, 151, '#6b2a12', n=6)}
</div>
{card}
{pts(p, 'twinkle', 30, 152, (0, 1080, 170, 1700), sizes=(4, 8), colors=('#c9a24a',), sp=(20, 60), z=2)}
""", """
tl.set("#s15-waste",{opacity:0},0);
var lns = gsap.utils.toArray(".s15-ln");
lns.forEach(function(el){ tl.set(el,{opacity:0},0); });
tl.fromTo("#s15-card",{scale:.85,opacity:0},{scale:1,opacity:1,duration:.5,ease:"power2.out"},0.3);
[2.3,3.6,4.9].forEach(function(t,i){ tl.fromTo(lns[i],{opacity:0,y:20},{opacity:1,y:0,duration:.35,ease:"power2.out"},t); });
punch(4.9,1.06,0.8);
tl.to("#s15-card",{y:-1300,rotation:-6,duration:.6,ease:"power3.in"},6.1);
tl.to("#s15-waste",{opacity:1,duration:.3},6.3);
tl.fromTo("#s15-herd",{x:500},{x:-900,duration:3.7,ease:"none"},6.3);
gsap.utils.toArray(".s15-rider").forEach(function(el,i){
  tl.fromTo(el,{y:0},{y:-24,duration:.18,ease:"sine.inOut",yoyo:true,repeat:19},6.3+i*0.07);
});
["s15-r1","s15-r2","s15-r3"].forEach(function(id){
  tl.fromTo("."+id+"-legA",{rotation:-20,svgOrigin:"250 320"},{rotation:20,duration:.18,ease:"sine.inOut",yoyo:true,repeat:19},6.3);
  tl.fromTo("."+id+"-legB",{rotation:20,svgOrigin:"320 320"},{rotation:-20,duration:.18,ease:"sine.inOut",yoyo:true,repeat:19},6.3);
});
shake(6.4,8,2.0);
""", [])

    # 16 — Planet Hulk arena, Nomad; Secret Wars title + date; channel stamp
    p = "s16"
    crowd = "".join(f'<circle cx="{x}" cy="{y}" r="22" fill="{c}" class="s16-fan"/>' for x, y, c in [(x, 560 + (x * 13) % 60 + row * 70, ['#e9b48a', '#7a4a2e', '#3a8a4a', '#f1cfae', '#5a3420', '#c22a22'][(x // 40 + row) % 6]) for row in range(3) for x in range(30, 1080, 62)])
    B[16] = ("#3a2a1e", f"""
<svg class="layer FARCLS" width="{W}" height="{H}"><g filter="url(#s16-rough)"><rect x="-40" y="480" width="1160" height="300" fill="#6b4320"/>{crowd}
<rect x="-40" y="760" width="1160" height="50" fill="#4a2a14"/>{''.join(f'<rect x="{x}" y="420" width="60" height="390" fill="#8a5a2a"/>' for x in range(-20, 1100, 180))}</g></svg>
{floor(p, '#c9a26a', 900, 18)}
{floor_props(p, 960, 161, color='#a07a4a')}
<div class="paper">{actor(p, 'nomad', NOMAD, 540, 1440, 1.45, z=6)}</div>
<div class="paper">{actor(p, 'hulk', dict(BEN, skin="#3f8a3a", arm="#3f8a3a", glove="#3f8a3a", legs="#5a3a2a", suit="#5a3a2a", boots="#3a2a1a", chest=None, belt=True), 900, 1300, 1.1, z=5)}</div>
{tag('AVENGERS: SECRET WARS', 540, 560, 700, rot=-3, bg='#141210', color='#e0402b', size=42, tid='s16-title', z=21, seed=161)}
{tag('DEC. 17, 2027', 540, 700, 580, rot=2, bg='#f7c948', color='#141210', size=64, tid='s16-date', z=22, seed=162)}
<div id="s16-stamp" style="position:absolute;left:300px;top:440px;width:480px;z-index:32;display:flex;justify-content:center">
 <div style="background:#141210;color:#efe3c8;font-family:'Archivo Black';font-size:34px;padding:12px 26px">PlotTwistWith R&amp;A</div></div>
{rocks(p, 1600, 161, '#2a1a0e', n=6)}
{pts(p, 'rise', 20, 1616, (0, 1080, 1300, 1600), sizes=(8, 14), colors=('#e2c59a',), sp=(40, 80), a=40, L=500, z=16)}
""", """
tl.set(["#s16-title","#s16-date","#s16-stamp"],{opacity:0},0);
tl.fromTo("#s16-nomad",{x:-500},{x:0,duration:.6,ease:"expo.out"},0.3);
tl.fromTo("#s16-hulk",{x:500},{x:0,duration:.6,ease:"expo.out"},1.0);
gsap.utils.toArray(".s16-fan").forEach(function(el,i){ tl.fromTo(el,{y:0},{y:-12,duration:.25,ease:"sine.inOut",yoyo:true,repeat:Math.max(1,Math.floor((D-1)/.25)-1)},(i%7)*0.06); });
tl.fromTo(".s16-nomad-armR",{rotation:0,svgOrigin:"153 136"},{rotation:-150,duration:.3,ease:"back.out(2)"},2.5);
tl.fromTo("#s16-title",{opacity:0,scale:2.4,rotation:-14},{opacity:1,scale:1,rotation:-3,duration:.3,ease:"power4.out"},4.4);
punch(4.45,1.07,0.8); shake(4.45,10,0.3);
tl.fromTo("#s16-date",{opacity:0,scale:2.4,rotation:12},{opacity:1,scale:1,rotation:2,duration:.3,ease:"power4.out"},6.65);
shake(6.7,12,0.3);
tl.fromTo("#s16-stamp",{scale:2.2,opacity:0,rotation:-12},{scale:1,opacity:1,rotation:-4,duration:.3,ease:"power4.out"},8.6);
""", ["s16-nomad"])
    return B
