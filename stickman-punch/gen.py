import random, math, json
rng = random.Random(11)
GY = 1180
def f(v): return f"{v:.1f}"

def jag(p0, p1, segs, amp, r=rng):
    (x0,y0),(x1,y1) = p0,p1
    dx,dy = x1-x0,y1-y0
    L = math.hypot(dx,dy) or 1
    nx,ny = -dy/L, dx/L
    pts=[(x0,y0)]
    for i in range(1,segs):
        t=i/segs
        o=(r.random()*2-1)*amp
        pts.append((x0+dx*t+nx*o, y0+dy*t+ny*o))
    pts.append((x1,y1))
    return "M"+" L".join(f"{f(x)} {f(y)}" for x,y in pts)

def bolt(id, d, w=6, glow="#3fd8ff", core="#ffffff", op=0):
    return (f'<g id="{id}" opacity="{op}" class="bolt"><path d="{d}" stroke="{glow}" stroke-width="{w*3.2}" stroke-opacity=".55"/>'
            f'<path d="{d}" stroke="{core}" stroke-width="{w}"/></g>')

def fig(P):
    A = []
    A.append(f'<g id="{P}-sh"><ellipse cx="0" cy="{GY+16}" rx="130" ry="17" fill="#000" opacity=".55"/><ellipse id="{P}-gl" cx="0" cy="{GY+16}" rx="190" ry="30" fill="url(#glowC)" opacity="0"/></g>')
    A.append(f'<g id="{P}">')
    # back leg
    A.append(f'<g id="{P}-legB"><line class="ln" x1="0" y1="0" x2="0" y2="120"/><g id="{P}-shinB"><line class="ln" x1="0" y1="0" x2="0" y2="120"/><line class="ln" x1="0" y1="120" x2="30" y2="120"/></g></g>')
    # torso
    A.append(f'<g id="{P}-torso">')
    A.append(f'<g id="{P}-armB"><line class="ln" x1="0" y1="0" x2="0" y2="90"/><g id="{P}-foreB"><line class="ln" x1="0" y1="0" x2="0" y2="85"/><circle class="fl" cx="0" cy="85" r="15"/></g></g>')
    A.append('<line class="ln" x1="0" y1="0" x2="0" y2="-140"/>')
    A.append(f'<g id="{P}-head"><circle class="ln hd" cx="0" cy="-42" r="40"/><circle id="{P}-eye" class="fl" cx="19" cy="-48" r="5"/>'
             f'<path id="{P}-xeye" class="ln" d="M12 -58 L28 -42 M28 -58 L12 -42" stroke-width="5" opacity="0"/></g>')
    # front arm + bolts
    ab = "".join(bolt(f"{P}-ab{i}", jag((0,0),(0,90),6,18), 4) for i in range(3))
    fb = "".join(bolt(f"{P}-fb{i}", jag((0,0),(0,85),5,15), 4) for i in range(3))
    fist=[]
    for i in range(4):
        d=""
        for k in range(3):
            a=rng.random()*math.tau; L=rng.uniform(70,140)
            d+=jag((0,85),(math.cos(a)*L,85+math.sin(a)*L),4,16)+" "
        fist.append(bolt(f"{P}-xb{i}", d, 4))
    A.append(f'<g id="{P}-armF"><line class="ln" x1="0" y1="0" x2="0" y2="90"/>{ab}<g id="{P}-foreF"><line class="ln" x1="0" y1="0" x2="0" y2="85"/>{fb}'
             f'<g id="{P}-glowW" opacity="0"><circle cx="0" cy="0" r="46" fill="url(#glowC)"/></g><circle class="fl" cx="0" cy="85" r="15"/>{"".join(fist)}</g></g>')
    A.append('</g>')
    A.append(f'<g id="{P}-legF"><line class="ln" x1="0" y1="0" x2="0" y2="120"/><g id="{P}-shinF"><line class="ln" x1="0" y1="0" x2="0" y2="120"/><line class="ln" x1="0" y1="120" x2="30" y2="120"/></g></g>')
    if P=="B":
        bb=""
        for i in range(4):
            d=""
            for k in range(4):
                sy=rng.uniform(-220,200); sx=rng.uniform(-14,14)
                a=rng.choice([-1,1])*rng.uniform(0.2,1.3)+ (0 if rng.random()<.5 else math.pi)
                L=rng.uniform(80,170)
                d+=jag((sx,sy),(sx+math.cos(a)*L,sy+math.sin(a)*L),4,16)+" "
            bb+=bolt(f"B-bb{i}",d,4)
        A.append(bb)
    A.append('</g>')
    return "\n".join(A)

# ---------- background ----------
bld=[]
x=-80
while x<1200:
    w=rng.randint(90,190); h=rng.randint(260,720)
    bld.append(f'<rect x="{x}" y="{GY-h}" width="{w}" height="{h+4}" fill="{rng.choice(["#0c0c24","#101030","#0a0a1e"])}"/>')
    for _ in range(rng.randint(2,7)):
        wx=x+rng.randint(10,w-26); wy=GY-h+rng.randint(20,h-60)
        if rng.random()<.5: bld.append(f'<rect x="{wx}" y="{wy}" width="12" height="18" fill="#ffb86b" opacity="{rng.choice([.35,.5,.2])}"/>')
    x+=w+rng.randint(-10,12)
rain=[]
for k in range(5):
    for i in range(55):
        x0=rng.uniform(-60,1160); y0=rng.uniform(-480,0)+480*k; L=rng.uniform(40,90)
        rain.append(f'M{f(x0)} {f(y0)} l{f(-L*.12)} {f(L)}')
rain_d=" ".join(rain)
sky_bolt_far=jag((300,-100),(380,640),9,50)

# ---------- fx bolts ----------
H=(572,822)   # hit point
def sky(id,end,w=16):
    d=jag((end[0]+rng.uniform(-60,60),-300),end,12,60)
    br=""
    for _ in range(4):
        sx=rng.uniform(end[0]-90,end[0]+90); sy=rng.uniform(0,end[1]-100)
        br+=" "+jag((sx,sy),(sx+rng.uniform(-220,220),sy+rng.uniform(150,380)),5,24)
    return bolt(id,d+br,w)
sky1="".join(sky(f"sk1{i}",H,16) for i in range(2))
sky2="".join(sky(f"sk2{i}",(722,490),13) for i in range(2))
gb=""
for i in range(3):
    d=""
    for sgn in (-1,1):
        d+=jag((610,1205),(610+sgn*rng.uniform(260,430),1205+rng.uniform(-10,50)),6,20)+" "
    for _ in range(3):
        a=rng.uniform(-2.6,-0.5); L=rng.uniform(70,170)
        d+=jag((610+rng.uniform(-80,80),1200),(610+math.cos(a)*L,1200+math.sin(a)*L),4,12)+" "
    gb+=bolt(f"gb{i}",d,6)

# cracks
cr=[]
for i in range(11):
    a=rng.uniform(0,math.tau)
    L=rng.uniform(150,420)
    p1=(610+math.cos(a)*L, 1215+math.sin(a)*L*.24)
    cr.append(jag((610,1215),p1,6,16))
crack_d=" ".join(cr)

# starburst for impact frames (screen space)
def burst(cx,cy,n=46):
    out=[]
    for i in range(n):
        a=rng.uniform(0,math.tau); w=rng.uniform(0.012,0.05); R=2400
        out.append(f"M{f(cx)} {f(cy)} L{f(cx+R*math.cos(a-w))} {f(cy+R*math.sin(a-w))} L{f(cx+R*math.cos(a+w))} {f(cy+R*math.sin(a+w))} Z")
    return " ".join(out)
burst_d=burst(735,835)
# pop star (world)
def star(n=14,r1=210,r2=80):
    pts=[]
    for i in range(n*2):
        a=math.pi*i/n+rng.uniform(-.06,.06); r=(r1*rng.uniform(.7,1.15)) if i%2==0 else r2
        pts.append(f"{f(r*math.cos(a))},{f(r*math.sin(a))}")
    return " ".join(pts)
star_o=star(); star_i=star(14,120,50)

# ---------- debris ----------
def poly(r, n=None):
    n=n or rng.randint(4,6)
    pts=[]
    for i in range(n):
        a=math.tau*i/n+rng.uniform(-.3,.3); rr=r*rng.uniform(.55,1.05)
        pts.append(f"{f(rr*math.cos(a))},{f(rr*math.sin(a))}")
    return " ".join(pts)
deb_html=[]; deb=[]
def add(kind, r, fill, stroke, x0,y0, dx,h,yend, dur,delay, spin, s0=1, s1=1, fade=False, front=False):
    i=len(deb)
    deb_html.append(f'<g id="d{i}" class="deb" opacity="0"><polygon points="{poly(r)}" fill="{fill}" stroke="{stroke}" stroke-width="3" stroke-linejoin="round"/></g>' if kind!="spark" else
                    f'<g id="d{i}" class="deb" opacity="0"><polygon points="0,-{r*2.2} {r*.5},0 0,{r*.6} -{r*.5},0" fill="{fill}"/></g>')
    deb.append(dict(i=i,x0=x0,y0=y0,dx=dx,h=h,ye=yend,dur=dur,delay=delay,spin=spin,s0=s0,s1=s1,fade=fade,front=front))
# wave 1: ground rocks from under B
TC=56/30; T0=TC+3/30
for _ in range(26):
    r=rng.uniform(8,26)
    add("rock",r,rng.choice(["#4a4860","#34334a","#6a667e","#5a4a52"]),"#1a1a2a",
        610+rng.uniform(-90,90),1195+rng.uniform(-10,20),
        rng.uniform(-330,360),rng.uniform(180,560),GY+rng.uniform(15,120),
        rng.uniform(1.7,2.5),T0+rng.uniform(0,.1),rng.uniform(-500,500))
# sparks from the hit point
for _ in range(20):
    a=rng.uniform(0,math.tau); sp=rng.uniform(120,420)
    add("spark",rng.uniform(4,8),rng.choice(["#fff6b0","#9be8ff","#ffffff"]),"",
        H[0],H[1],math.cos(a)*sp,rng.uniform(40,200)+max(0,-math.sin(a))*100,H[1]+math.sin(a)*sp*.6+rng.uniform(60,220),
        rng.uniform(.8,1.5),T0,rng.uniform(-400,400),fade=True)
# foreground chunks (big, in front of figures)
for _ in range(6):
    add("rock",rng.uniform(34,64),rng.choice(["#2b2a3e","#3a3650"]),"#0b0b18",
        610+rng.uniform(-120,120),1210,rng.uniform(-520,620),rng.uniform(380,720),GY+rng.uniform(190,320),
        rng.uniform(1.8,2.4),T0+rng.uniform(0,.1),rng.uniform(-260,260),s0=.7,s1=1.6,front=True)
# landing wave
for _ in range(14):
    add("rock",rng.uniform(8,22),rng.choice(["#4a4860","#34334a","#6a667e"]),"#1a1a2a",
        790+rng.uniform(-80,80),1195,rng.uniform(-300,300),rng.uniform(90,320),GY+rng.uniform(20,110),
        rng.uniform(.8,1.3),4.05,rng.uniform(-300,300))
# dust puffs
dust=[]
for i in range(9):
    dust.append(f'<g id="du{i}" opacity="0"><circle r="{rng.randint(40,80)}" fill="#8a88a8"/></g>')

font="'Archivo Black'"
html=f'''<!doctype html>
<html lang="en" data-resolution="portrait">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=1080, height=1920"/>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>
*{{margin:0;padding:0;box-sizing:border-box}}
html,body{{width:1080px;height:1920px;overflow:hidden;background:#05050f}}
#root{{position:relative;width:1080px;height:1920px;overflow:hidden;background:#05050f}}
svg{{position:absolute;left:0;top:0}}
.ln{{fill:none;stroke-width:16;stroke-linecap:round;stroke-linejoin:round}}
#A .ln{{stroke:#d4f7ff}} #A .fl{{fill:#d4f7ff}}
#B .ln{{stroke:#ff9a5c}} #B .fl{{fill:#ff9a5c}}
#A .hd,#B .hd{{fill:#0c0c22}}
.bolt path{{fill:none;stroke-linecap:round;stroke-linejoin:round}}
.t{{font-family:{font},sans-serif;text-anchor:middle}}
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="5" data-width="1080" data-height="1920">
<svg width="1080" height="1920" viewBox="0 0 1080 1920">
<defs>
 <radialGradient id="glowC"><stop offset="0" stop-color="#e9fdff" stop-opacity="1"/><stop offset=".35" stop-color="#3fd8ff" stop-opacity=".7"/><stop offset="1" stop-color="#3fd8ff" stop-opacity="0"/></radialGradient>
 <radialGradient id="vig" cx=".5" cy=".5" r=".75"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".85"/></radialGradient>
 <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070a26"/><stop offset=".6" stop-color="#2a1458"/><stop offset="1" stop-color="#5a2a6e"/></linearGradient>
 <linearGradient id="gnd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#26244a"/><stop offset=".25" stop-color="#14132c"/><stop offset="1" stop-color="#06060f"/></linearGradient>
</defs>
<!-- screen-space impact backdrop -->
<g id="ib" opacity="0"><rect id="ib-rect" x="-10" y="-10" width="1100" height="1940" fill="#000"/><path id="ib-burst" d="{burst_d}" fill="#fff"/></g>
<g id="cam">
<g id="shake">
 <g id="camBg">
  <rect x="-500" y="-700" width="2080" height="{GY+700}" fill="url(#sky)"/>
  <path d="{sky_bolt_far}" id="farBolt" stroke="#cfe0ff" stroke-width="6" fill="none" opacity="0"/>
  <rect id="skyFlash" x="-500" y="-700" width="2080" height="{GY+700}" fill="#b9d2ff" opacity="0"/>
  {"".join(bld)}
  <rect x="-500" y="{GY}" width="2080" height="1400" fill="url(#gnd)"/>
  <rect x="-500" y="{GY-2}" width="2080" height="5" fill="#6d5aa8" opacity=".6"/>
  <g id="rain" opacity=".33"><path d="{rain_d}" stroke="#bcd0ff" stroke-width="2.5" fill="none"/></g>
  <rect id="bgDim" x="-500" y="-700" width="2080" height="2600" fill="#000" opacity="0"/>
 </g>
 <g id="camFx">
  <g id="crackG" opacity="0"><path id="crackGlow" d="{crack_d}" stroke="#3fd8ff" stroke-width="12" stroke-opacity=".6" fill="none" stroke-linecap="butt" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/><path id="crack" d="{crack_d}" stroke="#05050f" stroke-width="4" fill="none" stroke-linecap="butt" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></g>
  <g id="ringW"><ellipse id="ring1" cx="0" cy="0" rx="60" ry="14" fill="none" stroke="#d9faff" stroke-width="9" opacity="0"/></g>
  <g id="ringW2"><ellipse id="ring2" cx="0" cy="0" rx="60" ry="14" fill="none" stroke="#3fd8ff" stroke-width="6" opacity="0"/></g>
  <g id="dashL" opacity="0" stroke="#aef0ff" stroke-width="5" stroke-linecap="round"><line x1="120" y1="800" x2="360" y2="800"/><line x1="90" y1="860" x2="380" y2="860"/><line x1="130" y1="920" x2="340" y2="920"/><line x1="100" y1="980" x2="360" y2="980"/><line x1="150" y1="1040" x2="330" y2="1040"/><line x1="110" y1="1100" x2="350" y2="1100"/></g>
 </g>
 <g id="actors">
 {fig("A")}
 {fig("B")}
 </g>
 <g id="camFx2">
  {gb}
  {sky1}
  {sky2}
  <g id="popW" opacity="0"><polygon points="{star_o}" fill="#ffe36b"/><polygon points="{star_i}" fill="#ffffff"/></g>
  {"".join(dust)}
  {"".join(deb_html)}
 </g>
</g>
</g>
<rect id="vigR" x="0" y="0" width="1080" height="1920" fill="url(#vig)" opacity=".25"/>
<rect id="flash" x="-10" y="-10" width="1100" height="1940" fill="#fff" opacity="0"/>
<g id="title"><text class="t" x="0" y="0" font-size="112" fill="#fff" stroke="#3fd8ff" stroke-width="5" paint-order="stroke">THUNDER FIST</text></g>
<g id="ko" opacity="0"><text class="t" x="0" y="0" font-size="300" fill="#fff" stroke="#ff9a1a" stroke-width="14" paint-order="stroke">K.O.</text></g>
</svg>
</div>
<script>
const DEB={json.dumps(deb)};
const TC=56/30, F=1/30, GY={GY};
const tl=gsap.timeline({{paused:true}});
let seed=7; const rnd=()=>{{seed=(seed*1664525+1013904223)>>>0; return seed/4294967296;}};
const ID=(p,k)=>"#"+p+"-"+k;
const JT=["torso","head","armF","foreF","armB","foreB","legF","shinF","legB","shinB"];
function setPose(P,p){{ gsap.set("#"+P,{{x:p.x,y:p.y}}); gsap.set("#"+P+"-sh",{{x:p.x}}); JT.forEach(k=>gsap.set(ID(P,k),{{rotation:p[k]}})); }}
function pose(P,p,t,d,ease){{
  const o={{duration:d,ease:ease||"power2.inOut"}};
  const m={{}}; if(p.x!==undefined)m.x=p.x; if(p.y!==undefined)m.y=p.y;
  if(Object.keys(m).length) tl.to("#"+P,Object.assign({{}},m,o),t);
  if(p.x!==undefined) tl.to("#"+P+"-sh",Object.assign({{x:p.x}},o),t);
  JT.forEach(k=>{{ if(p[k]!==undefined) tl.to(ID(P,k),Object.assign({{rotation:p[k]}},o),t); }});
}}
gsap.set("svg g,svg ellipse,svg circle",{{svgOrigin:"0 0"}});
gsap.set("#popW,#ko,#ring1,#ring2,#crackG,#dashL,#A-glowW,#A-gl,#B-gl,#B-xeye,[id^=du],g.deb",{{opacity:0}});
// static joint placement
["A","B"].forEach(P=>{{
  gsap.set(ID(P,"shinF"),{{y:120}}); gsap.set(ID(P,"shinB"),{{y:120}});
  gsap.set(ID(P,"foreF"),{{y:90}}); gsap.set(ID(P,"foreB"),{{y:90}});
  gsap.set(ID(P,"armF"),{{y:-120}}); gsap.set(ID(P,"armB"),{{y:-120}});
  gsap.set(ID(P,"head"),{{y:-142}});
  gsap.set(ID(P,"glowW"),{{y:85}});
  gsap.set(".bolt",{{opacity:0}});
}});
gsap.set("#B",{{scaleX:-1}});
const IDLE_A={{x:170,y:950,torso:-3,head:0,legF:-22,shinF:30,legB:24,shinB:-24,armF:-40,foreF:-95,armB:-30,foreB:-110}};
const IDLE_B={{x:585,y:950,torso:3,head:-3,legF:-18,shinF:24,legB:20,shinB:-18,armF:-15,foreF:-40,armB:-10,foreB:-30}};
const COIL_A={{x:140,y:972,torso:-15,head:5,legF:-30,shinF:55,legB:45,shinB:-50,armF:62,foreF:25,armB:-70,foreB:-80}};
const ANT_B={{x:600,y:955,torso:6,head:-5,legF:-22,shinF:28,legB:24,shinB:-20,armF:-35,foreF:-80,armB:-30,foreB:-90}};
const STRIKE_A={{x:386,y:980,torso:18,head:-10,legF:-55,shinF:40,legB:40,shinB:-5,armF:-75,foreF:-60,armB:60,foreB:50}};
const HIT_B={{x:632,y:940,torso:-22,head:-40,legF:-5,shinF:20,legB:15,shinB:-25,armF:95,foreF:40,armB:80,foreB:30}};
const FOLLOW_A={{x:405,y:925,torso:10,head:-6,legF:-28,shinF:34,legB:30,shinB:-10,armF:-128,foreF:-22,armB:70,foreB:30}};
const LAND_B={{torso:0,head:20,legF:25,shinF:12,legB:45,shinB:-12,armF:105,foreF:25,armB:60,foreB:15}};
setPose("A",IDLE_A); setPose("B",IDLE_B);
gsap.set("#A",{{filter:"drop-shadow(0px 0px 0px rgba(63,216,255,0))"}});
function camTo(px,py,s){{ return {{x:-s*(px-540),y:-s*(py-960),scale:s}}; }}
gsap.set("#cam",{{svgOrigin:"540 960"}}); gsap.set("#cam",camTo(450,960,1));
gsap.set("#shake",{{svgOrigin:"540 960"}});
gsap.set("#title",{{x:540,y:330}}); gsap.set("#ko",{{x:540,y:560}});
gsap.set("#popW",{{x:{H[0]},y:{H[1]}}});
gsap.set("#ringW",{{x:610,y:1212}}); gsap.set("#ringW2",{{x:610,y:1212}});
for(let i=0;i<9;i++) gsap.set("#du"+i,{{x:610+(rnd()-.5)*260,y:1195-rnd()*30}});

// flicker helper: groups = array of selectors, p = probability something shows
function flicker(sels,t0,t1,step,p0,p1){{
  const all=sels.join(",");
  for(let t=t0;t<t1;t+=step){{
    const p=p0+(p1-p0)*((t-t0)/(t1-t0));
    tl.set(all,{{opacity:0}},t);
    if(rnd()<p) tl.set(sels[Math.floor(rnd()*sels.length)],{{opacity:1}},t);
  }}
  tl.set(all,{{opacity:0}},t1);
}}
function shake(t0,d,amp){{
  const n=Math.round(d/F);
  for(let i=0;i<n;i++){{ const k=1-i/n; tl.set("#shake",{{x:(rnd()*2-1)*amp*k,y:(rnd()*2-1)*amp*k}},t0+i*F); }}
  tl.set("#shake",{{x:0,y:0}},t0+n*F);
}}
const AB=["#A-ab0","#A-ab1","#A-ab2","#A-fb0","#A-fb1","#A-fb2"];
const AX=["#A-xb0","#A-xb1","#A-xb2","#A-xb3"];

/* ---- 0 → 1.1 idle, storm brewing ---- */
tl.to("#A",{{y:958,duration:.275,ease:"sine.inOut",repeat:3,yoyo:true}},0);
tl.to("#B",{{y:942,duration:.275,ease:"sine.inOut",repeat:3,yoyo:true}},0);
tl.to("#rain",{{y:480,duration:.3,ease:"none",repeat:6}},0);
tl.fromTo("#rain",{{y:0}},{{y:480,duration:1.45,ease:"none",repeat:1}},2.1);
flicker(AX,0,1.1,F*2,.3,.5);
flicker(["#A-fb0","#A-fb1"],0,1.1,F*3,.25,.4);
[0.32,0.9,1.38,1.62].forEach((t,i)=>{{ tl.set("#skyFlash",{{opacity:i==2?.5:.28}},t); tl.set("#skyFlash",{{opacity:0}},t+F*2); tl.set("#skyFlash",{{opacity:.15}},t+F*3); tl.set("#skyFlash",{{opacity:0}},t+F*4);}});
tl.set("#farBolt",{{opacity:1}},0.9); tl.set("#farBolt",{{opacity:0}},0.9+F*3);
tl.to("#title",{{x:"+=0",y:326,duration:.06,repeat:12,yoyo:true,ease:"none"}},0.1);
tl.to("#title",{{opacity:0,duration:.12}},1.05);

/* ---- 1.1 → 1.75 anticipation ---- */
pose("A",COIL_A,1.1,.55,"power2.out");
pose("B",ANT_B,1.15,.5,"power1.out");
tl.to("#cam",Object.assign({{duration:.65,ease:"power1.inOut"}},camTo(400,930,1.12)),1.1);
tl.to("#bgDim",{{opacity:.5,duration:.65}},1.1);
tl.to("#A",{{filter:"drop-shadow(0px 0px 16px rgba(63,216,255,.95))",duration:.65,ease:"power1.in"}},1.1);
tl.to("#A-gl",{{opacity:1,duration:.65}},1.1);
tl.to("#A-glowW",{{opacity:1,duration:.65}},1.1);
tl.fromTo("#A-glowW",{{scale:.4,immediateRender:false}},{{scale:2.1,duration:.65,ease:"power2.in"}},1.1);
flicker(AX.concat(AB),1.1,1.75,F,.55,1);
tl.to("#vigR",{{opacity:.45,duration:.65}},1.1);
// B notices
tl.to("#B-head",{{rotation:-12,duration:.1}},1.15);

/* ---- 1.75 → TC strike (uppercut) ---- */
pose("A",STRIKE_A,1.75,TC-1.75,"power3.in");
pose("B",{{armF:-70,foreF:-100,armB:-50,foreB:-95,torso:2}},1.78,TC-1.78,"power1.out");
tl.set("#dashL",{{opacity:.9}},1.76); tl.to("#dashL",{{opacity:0,duration:.25}},TC);
tl.to("#A-glowW",{{scale:3.2,duration:TC-1.75,ease:"none",overwrite:"auto"}},1.75);
flicker(AX.concat(AB),1.75,TC,F,1,1);
tl.to("#cam",Object.assign({{duration:TC-1.75,ease:"power2.in"}},camTo(450,920,1.2)),1.75);
// ground cracks under A during the dash
tl.set("#A-gl",{{opacity:1}},1.75);

/* ---- IMPACT FRAMES ---- */
const ALLLN=".ln", ALLFL=".fl";
tl.set("#flash",{{opacity:1}},TC);
tl.set("#flash",{{opacity:0}},TC+F);
tl.set("#ib",{{opacity:1}},TC+F);
tl.set("#camBg",{{opacity:0}},TC+F); tl.set("#camFx,#camFx2",{{opacity:0}},TC+F);
tl.set(".ln",{{stroke:"#fff"}},TC+F); tl.set(".fl",{{fill:"#fff"}},TC+F); tl.set(".hd",{{fill:"#000"}},TC+F);
tl.set("#ib-rect",{{fill:"#fff"}},TC+2*F); tl.set("#ib-burst",{{fill:"#000"}},TC+2*F);
tl.set(".ln",{{stroke:"#000"}},TC+2*F); tl.set(".fl",{{fill:"#000"}},TC+2*F); tl.set(".hd",{{fill:"#fff"}},TC+2*F);
tl.set("#ib",{{opacity:0}},TC+3*F);
tl.set("#ib-rect",{{fill:"#000"}},TC+3*F); tl.set("#ib-burst",{{fill:"#fff"}},TC+3*F);
tl.set("#camBg",{{opacity:1}},TC+3*F); tl.set("#camFx,#camFx2",{{opacity:1}},TC+3*F);
tl.set("#A .ln",{{stroke:"#d4f7ff"}},TC+3*F); tl.set("#A .fl",{{fill:"#d4f7ff"}},TC+3*F);
tl.set("#B .ln",{{stroke:"#fff7b0"}},TC+3*F); tl.set("#B .fl",{{fill:"#fff7b0"}},TC+3*F);
tl.set(".hd",{{fill:"#0c0c22"}},TC+3*F);
tl.set("#B-eye",{{opacity:0}},TC+3*F); tl.set("#B-xeye",{{opacity:1}},TC+3*F);
tl.set("#B-xeye",{{stroke:"#000"}},TC+3*F);
// the hit
pose("B",HIT_B,TC+2*F,.06,"power4.out");
tl.set("#flash",{{opacity:.85}},TC+3*F);
tl.to("#flash",{{opacity:0,duration:.3,ease:"power2.out"}},TC+3*F);
tl.set("#sk10",{{opacity:1}},TC+3*F); tl.set("#sk10",{{opacity:0}},TC+5*F);
tl.set("#sk11",{{opacity:1}},TC+5*F); tl.set("#sk11",{{opacity:0}},TC+7*F);
tl.set("#sk10",{{opacity:1}},TC+8*F); tl.set("#sk10",{{opacity:0}},TC+9*F);
tl.fromTo("#popW",{{opacity:1,scale:.2,immediateRender:false}},{{opacity:1,scale:1.5,duration:.2,ease:"power3.out"}},TC+3*F);
tl.to("#popW",{{opacity:0,duration:.1}},TC+3*F+.2);
tl.fromTo("#shake",{{scale:1.12,immediateRender:false}},{{scale:1,duration:.5,ease:"power3.out"}},TC+3*F);
shake(TC+3*F,.4,18);
tl.to("#A-glowW",{{scale:1.2,opacity:.5,duration:.4}},TC+3*F);
// ground blast
tl.set("#crackG",{{opacity:1}},TC+3*F);
tl.to("#crack,#crackGlow",{{strokeDashoffset:0,duration:.5,ease:"power2.out"}},TC+3*F);
tl.fromTo("#ring1",{{opacity:.95,scale:.2,immediateRender:false}},{{opacity:0,scale:9,duration:1.1,ease:"power2.out"}},TC+3*F);
tl.fromTo("#ring2",{{opacity:.8,scale:.1,immediateRender:false}},{{opacity:0,scale:6,duration:1.5,ease:"power2.out"}},TC+3*F+.08);
for(let i=0;i<9;i++){{
  const dx=(rnd()-.5)*520;
  tl.fromTo("#du"+i,{{opacity:.5,scale:.3,immediateRender:false}},{{opacity:0,scale:1.8,duration:1.6+rnd()*.7,ease:"power2.out"}},TC+3*F+rnd()*.1);
  tl.to("#du"+i,{{x:"+="+dx,y:"-="+(40+rnd()*110),duration:2,ease:"power1.out"}},TC+3*F);
}}
flicker(["#gb0","#gb1","#gb2"],TC+4*F,TC+0.9,F*2,.8,.2);
flicker(AX.concat(AB),TC+4*F,2.6,F*2,.8,.1);
// slow-mo grade
tl.to("#vigR",{{opacity:.7,duration:.3}},TC+.2);
tl.to("#bgDim",{{opacity:.62,duration:.4}},TC+.2);

/* ---- debris ---- */
DEB.forEach(d=>{{
  const e="#d"+d.i, t0=d.delay;
  tl.set(e,{{opacity:1,x:d.x0,y:d.y0,rotation:0,scale:d.s0}},t0);
  tl.to(e,{{x:d.x0+d.dx,duration:d.dur,ease:"power1.out"}},t0);
  tl.to(e,{{y:d.y0-d.h,duration:d.dur*.42,ease:"power2.out"}},t0);
  tl.to(e,{{y:d.ye,duration:d.dur*.58,ease:"power2.in"}},t0+d.dur*.42);
  tl.to(e,{{rotation:d.spin,duration:d.dur,ease:"none"}},t0);
  if(d.s1!==d.s0) tl.to(e,{{scale:d.s1,duration:d.dur,ease:"none"}},t0);
  if(d.fade) tl.to(e,{{opacity:0,duration:d.dur*.4}},t0+d.dur*.6);
}});

/* ---- slow motion: launch, tumble, lightning strike ---- */
pose("A",FOLLOW_A,2.0,.9,"power2.out");
tl.to("#A-gl",{{opacity:.35,duration:1}},2.2);
tl.to("#A",{{filter:"drop-shadow(0px 0px 6px rgba(63,216,255,.6))",duration:1}},2.3);
// B flight
tl.to("#B",{{x:735,duration:1.08,ease:"none"}},2.12);
tl.to("#B",{{y:470,duration:1.08,ease:"power2.out"}},2.12);
tl.to("#B",{{x:790,duration:.85,ease:"none"}},3.2);
tl.to("#B",{{y:1166,duration:.85,ease:"power2.in"}},3.2);
tl.to("#B",{{rotation:450,duration:1.93,ease:"none"}},2.12);
tl.to("#B-sh",{{x:735,scaleX:.35,opacity:.25,duration:1.08,ease:"none"}},2.12);
tl.to("#B-sh",{{x:790,scaleX:1,opacity:1,duration:.85,ease:"none"}},3.2);
tl.fromTo("#B-armF",{{rotation:95}},{{rotation:170,duration:.475,ease:"sine.inOut",repeat:3,yoyo:true}},2.12);
tl.fromTo("#B-foreF",{{rotation:40}},{{rotation:-10,duration:.475,ease:"sine.inOut",repeat:3,yoyo:true}},2.12);
tl.fromTo("#B-armB",{{rotation:80}},{{rotation:150,duration:.475,ease:"sine.inOut",repeat:3,yoyo:true}},2.12);
tl.fromTo("#B-foreB",{{rotation:30}},{{rotation:60,duration:.475,ease:"sine.inOut",repeat:3,yoyo:true}},2.12);
tl.fromTo("#B-legF",{{rotation:-5}},{{rotation:55,duration:.475,ease:"sine.inOut",repeat:3,yoyo:true}},2.12);
tl.fromTo("#B-legB",{{rotation:15}},{{rotation:-25,duration:.475,ease:"sine.inOut",repeat:3,yoyo:true}},2.12);
tl.fromTo("#B-shinF",{{rotation:20}},{{rotation:60,duration:.475,ease:"sine.inOut",repeat:3,yoyo:true}},2.12);
tl.fromTo("#B-head",{{rotation:-40}},{{rotation:-5,duration:.475,ease:"sine.inOut",repeat:3,yoyo:true}},2.12);
tl.to("#B-torso",{{rotation:-8,duration:.8}},2.12);
// B cooling from white-hot to orange
tl.to("#B .ln",{{stroke:"#ff9a5c",duration:.8}},TC+.3);
tl.to("#B .fl",{{fill:"#ff9a5c",duration:.8}},TC+.3);
flicker(["#B-bb0","#B-bb1","#B-bb2","#B-bb3"],2.12,3.5,F*2,.45,.45);
// second lightning bolt strikes B at apex
tl.set("#sk20",{{opacity:1}},3.0); tl.set("#sk20",{{opacity:0}},3.0+2*F);
tl.set("#sk21",{{opacity:1}},3.0+3*F); tl.set("#sk21",{{opacity:0}},3.0+5*F);
tl.set("#sk20",{{opacity:1}},3.0+6*F); tl.set("#sk20",{{opacity:0}},3.0+7*F);
tl.set("#flash",{{opacity:.15}},3.0); tl.to("#flash",{{opacity:0,duration:.25}},3.0+F);
tl.set("#B .ln",{{stroke:"#fff"}},3.0); tl.set("#B .fl",{{fill:"#fff"}},3.0);
tl.to("#B .ln",{{stroke:"#ff9a5c",duration:.6}},3.0+4*F);
tl.to("#B .fl",{{fill:"#ff9a5c",duration:.6}},3.0+4*F);
flicker(["#B-bb0","#B-bb1","#B-bb2","#B-bb3"],3.0,3.45,F,1,1);
shake(3.0,.2,9);
// camera follows
tl.to("#cam",Object.assign({{duration:.95,ease:"power2.inOut"}},camTo(640,760,.95)),2.12);
tl.to("#cam",Object.assign({{duration:.9,ease:"power2.inOut"}},camTo(740,980,1.1)),3.1);

/* ---- landing ---- */
tl.to("#B",{{y:1140,duration:.1,ease:"power2.out"}},4.05);
tl.to("#B",{{y:1172,duration:.13,ease:"power2.in"}},4.15);
tl.to("#B",{{rotation:442,duration:.14}},4.15);
pose("B",LAND_B,4.05,.15,"power2.out");
tl.set("#flash",{{opacity:.2}},4.05); tl.to("#flash",{{opacity:0,duration:.2}},4.06);
shake(4.05,.3,14);
tl.fromTo("#ring1",{{opacity:.8,scale:.2,x:0}},{{opacity:0,scale:6,duration:.7,ease:"power2.out",immediateRender:false}},4.05);
for(let i=0;i<9;i++) tl.fromTo("#du"+i,{{opacity:.45,scale:.3,x:790+(rnd()-.5)*200,y:1190,immediateRender:false}},{{opacity:0,scale:1.5,x:"+="+((rnd()-.5)*300),y:"-="+(30+rnd()*90),duration:1+rnd()*.5,ease:"power2.out"}},4.06);
tl.to("#vigR",{{opacity:.4,duration:.3}},4.05);
tl.to("#bgDim",{{opacity:.35,duration:.3}},4.05);
flicker(["#B-bb0","#B-bb1","#B-bb2"],4.1,4.5,F*2,.5,.1);
// K.O.
tl.fromTo("#ko",{{opacity:0,scale:2.6,immediateRender:false}},{{opacity:1,scale:1,duration:.16,ease:"power4.out"}},4.22);
shake(4.22,.2,10);
tl.to("#cam",Object.assign({{duration:.8,ease:"power1.out"}},camTo(700,980,1.18)),4.2);
// A cools down
tl.to("#A",{{filter:"drop-shadow(0px 0px 0px rgba(63,216,255,0))",duration:.8}},4.1);
tl.to("#A-glowW",{{opacity:0,duration:.5}},2.4);
pose("A",{{armF:-140,foreF:-10,torso:4}},4.3,.6,"sine.inOut");
window.__timelines=window.__timelines||{{}};
window.__timelines["main"]=tl;
tl.seek(0);
</script>
</body>
</html>'''
open("/home/user/blank-app/stickman-punch/index.html","w").write(html)
print(len(html))
