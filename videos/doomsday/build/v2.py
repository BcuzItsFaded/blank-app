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
    tl.to(sel,{scaleY:.72,scaleX:1.12,duration:.18,ease:"power3.out"},t);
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
    return f'<svg class="layer" width="{W}" height="{H}" style="z-index:1;overflow:visible"><g id="{rid or p + "-rays"}" style="transform-origin:{cx}px {cy}px">{"".join(wedges)}</g></svg>'


def floor_props(p, y, seed, color="#00000033", n=9):
    r = rng(seed)
    out = []
    for k in range(n):
        x = r.randint(20, 1060)
        yy = y + r.randint(20, 330)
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
        x = -40 + k * (1160 / (n - 1)) + r.randint(-20, 20)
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
        x = r.randint(-60, 1140)
        w = r.randint(*big)
        hh = w * r.uniform(0.35, 0.55)
        yy = y + r.randint(0, 260)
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
        x = r.randint(-200, 900)
        w = r.randint(400, 700)
        out.append(f'<div class="{p}-pt" data-k="drift" data-sp="{r.uniform(40, 90):.1f}" data-ph="{r.uniform(0, 6):.2f}" data-a="30" style="position:absolute;left:{x}px;top:{y + r.randint(-60, 200)}px;width:{w}px;height:{w*0.28:.0f}px;border-radius:50%;background:{color};opacity:{op};z-index:{z}"></div>')
    return "".join(out)


def rooftop(p, y=1330, z=15):
    f = f'filter="url(#{p}-rough)"'
    bricks_ = "".join(f'<rect x="{x}" y="{y + 20 + (k % 2) * 36}" width="66" height="30" fill="#5a3a32"/>' for k, x in enumerate(range(-20, 1100, 72)))
    birds = "".join(f'<g class="{p}-pigeon" style="transform-origin:{x}px {y}px"><path {f} d="M{x-18} {y} Q {x} {y-34} {x+20} {y-8} L{x+30} {y-14} L{x+22} {y} Z" fill="#8a8f9e"/><rect x="{x+12}" y="{y-24}" width="5" height="5" fill="#111"/></g>' for x in (180, 300, 760, 880))
    return f'''<svg class="layer FGCLS" width="{W}" height="{H}" style="z-index:{z};overflow:visible">
<rect {f} x="-40" y="{y}" width="1160" height="{H - y + 40}" fill="#6b4438"/>{bricks_}<rect {f} x="-40" y="{y - 14}" width="1160" height="24" fill="#8a5a4a"/>
<g {f}><rect x="40" y="{y - 260}" width="16" height="250" fill="#3a2a2a"/><rect x="140" y="{y - 260}" width="16" height="250" fill="#3a2a2a"/><rect x="20" y="{y - 420}" width="160" height="170" rx="20" fill="#7a5a3a"/><path d="M10 {y-420} L100 {y-500} L190 {y-420} Z" fill="#4a3424"/></g>
<rect x="960" y="{y - 380}" width="8" height="370" fill="#2a2a30"/><rect x="930" y="{y - 330}" width="68" height="6" fill="#2a2a30"/><rect x="940" y="{y - 280}" width="48" height="6" fill="#2a2a30"/>
<circle id="{p}-antenna" cx="964" cy="{y - 386}" r="10" fill="#ff3030"/>
{birds}</svg>'''


def skyline(p, y, seed=9, z=15):
    r = rng(seed)
    parts, wins = [], []
    x = -30
    k = 0
    while x < 1100:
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
