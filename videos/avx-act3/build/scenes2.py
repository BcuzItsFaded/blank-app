# Upgraded scenes: more set dressing, particles, a critter crowd that reacts, camera punches.
# Each entry: (background colour, body html, scene js, names of figures whose arms are hand-animated)


def build2():
    B = {}

    # 1 HOOK — Dark Phoenix Cyclops; embers, torches, banners; visor flare + punch on "killed"
    p = "s1"
    B[1] = ("#3b2d55", f"""
{far(bricks(p, '#4a3a6b', '#2c2140', seed=1))}
{gothic_window(p, 60, 420)}{gothic_window(p, 870, 420)}
{pennant(p, 250, 380, '#5b2a7a', 'x', accent='#f2c230')}{pennant(p, 830, 380, '#5b2a7a', 'x', accent='#f2c230')}
{torch(p, 160, 860)}{torch(p, 920, 860)}
{floor(p, '#231a33', 1240, 3)}
{floor_props(p, 1250, 31)}
{magic_circle(p, 540, 1230, 380, 90, '#ff5a2a', 's1-circle')}
<div class="paper">{actor(p, 'cyc', DARKCYC, 540, 1210, 1.95, wings=DARKFIRE, aura='#ff3b1f')}</div>
<div id="s1-flare" style="position:absolute;left:-100px;top:612px;width:1280px;height:60px;z-index:15;opacity:0">
  <div style="position:absolute;inset:0;background:#ff2a2a;box-shadow:0 0 60px #ff2a2a"></div><div style="position:absolute;left:0;right:0;top:38%;height:24%;background:#fff3ee"></div></div>
{pts(p, 'rise', 26, 101, (80, 1000, 700, 1300), sizes=(8, 18), colors=('#f08a24', '#f7c948', '#e0402b'), sp=(70, 140), a=30, L=900)}
{rocks(p, 1520, 11, '#1e1626', n=7)}
{fire_row(p, 1440, DARKFIRE, n=12, h=210, seed=1)}
{pts(p, 'rise', 18, 111, (0, 1080, 1350, 1500), sizes=(8, 16), colors=('#f08a24', '#f7c948'), sp=(90, 160), a=25, L=700, z=17)}
""", """
tl.fromTo("#s1-cyc",{y:0},{y:-12,duration:2.6,ease:"sine.inOut"},0);
tl.to("#s1-cyc",{y:0,duration:2.4,ease:"sine.inOut"},2.6);
tl.fromTo(".s1-cyc-visor",{fill:"#ff2a2a"},{fill:"#ffd0c0",duration:.12,ease:"none",yoyo:true,repeat:5},3.0);
tl.fromTo(".s1-circle",{opacity:.55},{opacity:1,duration:.4,ease:"power2.out"},3.0);
tl.fromTo("#s1-flare",{opacity:0,scaleX:0},{opacity:1,scaleX:1,duration:.14,ease:"expo.out"},3.0);
tl.to("#s1-flare",{opacity:0,scaleY:.2,duration:.45,ease:"power2.in"},3.25);
punch(3.0,1.12,0.9); shake(3.0,14,0.45);
""", [])

    # 2 — on the Moon, Earth in the sky; Namor torn away, power flows to the four
    p = "s2"
    xs = [150, 345, 540, 735, 930]
    looks = [("namor", NAMOR), ("cyc", CYC), ("emma", EMMA), ("col", COLOSSUS), ("mag", MAGIK)]
    acts = "".join(f'<div class="paper">{actor(p, n, l, x, 1180, 0.92, wings=FIRE if n != "emma" else WHITEFIRE, z=5+i)}</div>' for i, ((n, l), x) in enumerate(zip(looks, xs)))
    craters = "".join(f'<ellipse cx="{x}" cy="{y}" rx="{r}" ry="{r*0.3:.0f}" fill="#77736f" filter="url(#{p}-rough)"/>' for x, y, r in [(120, 1270, 60), (420, 1330, 90), (800, 1290, 70), (980, 1420, 80), (260, 1480, 100), (640, 1560, 120)])
    B[2] = ("#1d2a44", f"""
{pts(p, 'twinkle', 46, 7, (0, 1080, 170, 1100), sizes=(5, 11), colors=('#f6efd8',), sp=(20, 60), z=1)}
<svg class="layer FARCLS" width="{W}" height="{H}"><g filter="url(#{p}-rough)"><circle cx="820" cy="520" r="110" fill="#2f6fa3"/>
<path d="M760 460 C 800 440, 840 470, 830 510 C 820 540, 780 550, 760 520 Z" fill="#4f9a5a"/><path d="M840 560 C 880 540, 910 570, 895 600 C 870 620, 840 600, 840 560 Z" fill="#4f9a5a"/></g>
<path d="M730 470 C 760 420, 860 420, 900 470" stroke="#e8f0ff" stroke-width="6" fill="none" opacity=".5"/></svg>
{floor(p, '#8e8a86', 1150, 4)}
<svg class="layer" width="{W}" height="{H}" style="z-index:1">{craters}</svg>
{acts}
{spark_field(p, 'shard', 14, 21, 150, 900, 300)}
{rocks(p, 1480, 22, '#5e5a56', n=6, big=(180, 340))}
{pts(p, 'rise', 16, 222, (0, 1080, 1250, 1500), sizes=(6, 12), colors=('#d8d2cc',), sp=(20, 40), a=40, L=500, z=16)}
<div id="s2-dust" style="position:absolute;left:40px;top:1120px;width:240px;height:120px;z-index:9;opacity:0"><svg viewBox="0 0 240 120" width="240" height="120"><g filter="url(#s2-rough)" fill="#cfcac4"><circle cx="60" cy="80" r="40"/><circle cx="120" cy="60" r="52"/><circle cx="180" cy="80" r="40"/></g></svg></div>
""", """
var tNamor = 4.6;
tl.fromTo("#s2-namor",{y:0,rotation:0},{y:-40,rotation:8,duration:.25,ease:"power2.out"},tNamor-0.25);
tl.to("#s2-namor",{y:900,rotation:-38,duration:.7,ease:"power3.in"},tNamor);
tl.fromTo("#s2-dust",{opacity:0,scale:.4},{opacity:.9,scale:1.2,duration:.35,ease:"expo.out"},tNamor+0.3);
tl.to("#s2-dust",{opacity:0,scale:1.6,duration:.8,ease:"power1.in"},tNamor+0.7);
gsap.utils.toArray(".s2-shard").forEach(function(el,i){
  var tx = [345,540,735,930][i%4] - 150;
  tl.fromTo(el,{x:0,y:0,opacity:0},{opacity:1,duration:.05},tNamor+0.05);
  tl.to(el,{x:tx + (i%3-1)*20,y:-60 - (i%5)*30,rotation:180,duration:.8,ease:"power2.inOut"},tNamor+0.1+i*0.03);
  tl.to(el,{opacity:0,duration:.15},tNamor+0.95+i*0.03);
});
["#s2-cyc","#s2-emma","#s2-col","#s2-mag"].forEach(function(id,i){
  tl.fromTo(id,{scale:1},{scale:1.12,duration:.5,ease:"back.out(2)"},tNamor+0.9+i*0.08);
});
punch(tNamor+0.85,1.08,1.2); shake(tNamor+0.3,8,0.3);
""", [])

    # 3 — K'un-Lun: snow, clouds, prayer flags, lanterns; Iron Fist kata
    p = "s3"
    orbit = "".join(f'<div class="s3-orb" style="position:absolute;left:510px;top:960px;width:60px;height:80px;z-index:9"><svg viewBox="0 0 60 80" width="60" height="80"><path filter="url(#s3-rough)" d="M30 0 C 50 30, 60 50, 30 80 C 0 50, 10 30, 30 0 Z" fill="{c}"/><path d="M30 30 C 40 45, 42 60, 30 74 C 18 60, 20 45, 30 30 Z" fill="#f7c948"/></svg></div>' for c in ["#e0402b", "#f08a24", "#e0402b", "#f08a24", "#e0402b", "#f08a24"])
    flags = "".join(f'<div class="b s3-b" style="position:absolute;left:{x}px;top:{600 + abs(x-540)*0.12:.0f}px;width:46px;height:56px;z-index:4;transform-origin:50% 0"><svg viewBox="0 0 46 56" width="46" height="56"><path filter="url(#s3-rough)" d="M0 0 L46 0 L46 56 L23 44 L0 56 Z" fill="{c}"/></svg></div>' for x, c in zip(range(150, 960, 70), ["#2e5fae", "#f4f7fb", "#b8232a", "#2f8a4a", "#f2c230"] * 3))
    lanterns = "".join(f'<div class="b s3-b" style="position:absolute;left:{x}px;top:840px;width:44px;height:70px;z-index:4;transform-origin:50% 0"><svg viewBox="0 0 44 70" width="44" height="70"><rect x="20" y="0" width="4" height="14" fill="#3a2a2a"/><rect filter="url(#s3-rough)" x="4" y="14" width="36" height="46" rx="14" fill="#f7a234"/><rect x="8" y="58" width="28" height="8" fill="#3a2a2a"/></svg></div>' for x in (300, 736))
    B[3] = ("#b9d3e4", f"""
{pts(p, 'drift', 4, 33, (-200, 900, 200, 520), sizes=(50, 80), colors=('#f4f7fb',), sp=(25, 55), a=20, shape='cloud', z=0)}
{far(mountains(p, '#7c93ab', '#f4f7fb', 1000, 3, 520))}
{mountains(p, '#9fb4c8', '#ffffff', 1080, 8, 380)}
<svg class="layer" width="{W}" height="{H}" style="z-index:3"><path d="M120 600 Q 540 700 960 600" stroke="#5a4a3a" stroke-width="4" fill="none"/>
<g filter="url(#s3-rough)">
<rect x="300" y="760" width="480" height="230" fill="#6e4a35"/><rect x="300" y="760" width="480" height="16" fill="#b8232a"/><path d="M240 780 L540 620 L840 780 Z" fill="#3a2a2a"/>
<path d="M300 690 L540 560 L780 690 Z" fill="#b8232a"/><rect x="480" y="850" width="120" height="140" fill="#2a1a1a"/>
<rect x="330" y="790" width="20" height="200" fill="#8a1a1e"/><rect x="730" y="790" width="20" height="200" fill="#8a1a1e"/>
</g></svg>
{flags}{lanterns}
{floor(p, '#f4f7fb', 1080, 5)}
{floor_props(p, 1090, 35, color='#cfdbe6')}
<div class="paper">{actor(p, 'iron', IRONFIST, 860, 1250, 1.05, z=6)}</div>
<div class="paper">{actor(p, 'hope', HOPE, 520, 1300, 1.25, z=7)}</div>
<div class="paper" id="s3-orbs" style="position:absolute;inset:0;z-index:9">{orbit}</div>
{pines(p, 1560, [(70, 1.15), (1020, 1.2), (230, 0.75), (870, 0.7)])}
{pts(p, 'fall', 50, 303, (0, 1080, 100, 300), sizes=(6, 14), colors=('#ffffff', '#eef4fa'), sp=(60, 120), a=30, L=1500, shape='flake', z=14)}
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
tl.fromTo("#s3-iron",{x:220},{x:0,duration:.9,ease:"expo.out"},0.9);
// Iron Fist kata: punch, punch, guard
[[2.0,"R"],[2.5,"L"],[5.6,"R"],[6.1,"L"]].forEach(function(k){
  var sel=".s3-iron-arm"+k[1], o=k[1]==="L"?"47 136":"153 136", a=k[1]==="L"?100:-100;
  tl.fromTo(sel,{rotation:0,svgOrigin:o},{rotation:a,duration:.12,ease:"power4.out"},k[0]);
  tl.to(sel,{rotation:0,duration:.3,ease:"power2.inOut"},k[0]+0.28);
});
tl.to("#s3-iron",{x:-12,duration:.12,yoyo:true,repeat:1},2.0);
tl.to("#s3-iron",{x:-12,duration:.12,yoyo:true,repeat:1},5.6);
punch(7.4,1.06,0.6);
""", ["s3-iron"])

    # 4 — AND IT HUNTS: green torches + sun pennants (the reel), scrying circle, crowd shivers
    p = "s4"
    hunters = "".join(f'<div class="s4-hunter" style="position:absolute;left:{x}px;top:{y}px;width:80px;height:120px;z-index:8"><svg viewBox="0 0 80 120" width="80" height="120"><path filter="url(#s4-rough)" d="M40 0 C 70 30, 80 60, 60 120 L20 120 C 0 60, 10 30, 40 0 Z" fill="#e0402b"/><path d="M40 30 C 55 50, 60 80, 48 110 L32 110 C 20 80, 25 50, 40 30 Z" fill="#f7c948"/></svg></div>' for x, y in [(240, 520), (760, 520), (240, 1020), (760, 1020)])
    B[4] = ("#3b2d55", f"""
{far(bricks(p, '#4a3a6b', '#2c2140', seed=4))}
{pennant(p, 110, 380, '#1f6b3e', 'sun')}{pennant(p, 970, 380, '#1f6b3e', 'sun')}
{torch(p, 110, 900, 'green')}{torch(p, 970, 900, 'green')}
{floor(p, '#231a33', 1250, 12)}
{magic_circle(p, 540, 1300, 360, 70, '#5dffa0', 's4-floorcircle')}
<div class="layer" style="z-index:4"><svg width="{W}" height="{H}">
<circle cx="540" cy="790" r="370" fill="#1d2b22" filter="url(#s4-rough)"/>
<circle cx="540" cy="790" r="370" fill="none" stroke="#5dffa0" stroke-width="22" filter="url(#s4-glow)" opacity=".85"/>
<circle cx="540" cy="790" r="370" fill="none" stroke="#9cffc4" stroke-width="8"/>
<g id="s4-ring" style="transform-origin:540px 790px"><circle cx="540" cy="790" r="330" fill="none" stroke="#9cffc4" stroke-width="3" stroke-dasharray="18 14"/></g>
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
{pts(p, 'rise', 22, 404, (100, 980, 900, 1300), sizes=(6, 12), colors=('#5dffa0', '#9cffc4'), sp=(30, 70), a=25, L=700, z=11)}
{rocks(p, 1520, 44, '#1a1426', n=6)}
{mist(p, 1300, '#5dffa0', n=6, seed=4, op=0.16)}
""", """
tl.fromTo("#s4-ring",{rotation:0,svgOrigin:"540 790"},{rotation:90,duration:D,ease:"none"},0);
tl.fromTo("#s4-target",{x:-260,y:-200,rotation:-20,scale:1.3},{x:200,y:-120,rotation:10,scale:1,duration:1.2,ease:"power2.inOut"},0.2);
tl.to("#s4-target",{x:-150,y:160,rotation:-6,duration:1.1,ease:"power2.inOut"},1.4);
tl.to("#s4-target",{x:0,y:20,rotation:0,scale:.82,duration:.6,ease:"expo.out"},2.6);
gsap.utils.toArray(".s4-hunter").forEach(function(el,i){
  var dx=[1,-1,1,-1][i], dy=[1,1,-1,-1][i];
  tl.fromTo(el,{x:-dx*180,y:-dy*120,opacity:0},{x:0,y:0,opacity:1,duration:.7,ease:"power3.out"},0.5+i*0.12);
  tl.to(el,{x:dx*90,y:dy*60,duration:1.6,ease:"power1.in"},3.0);
  tl.to(el,{scale:1.35,duration:.4,ease:"back.out(2.5)"},5.95+i*0.05);
});
punch(2.6,1.07,1.0); punch(5.95,1.1,0.6);
""", [])

    # 5 — rooftops at sunset; birds, lit windows, Spider-Man swings, speed lines at the collision
    p = "s5"
    bld = [(-20, 820, 220, '#4b4a5a'), (180, 700, 180, '#5c5b6c'), (360, 880, 200, '#4b4a5a'), (560, 760, 170, '#5c5b6c'), (730, 640, 200, '#4b4a5a'), (930, 860, 200, '#5c5b6c')]
    sky = ''.join(f'<rect x="{x}" y="{y}" width="{w}" height="{H}" fill="{c}" filter="url(#s5-rough)"/>' for x, y, w, c in bld)
    r = rng(55)
    wins = ''.join(f'<rect x="{x + 20 + i*40}" y="{y + 30 + j*60}" width="18" height="26" fill="{"#f7c948" if r.random() < 0.45 else "#3a3946"}"/>' for x, y, w, c in bld for i in range(int((w-30)//40)) for j in range(6))
    speed = "".join(f'<rect x="540" y="838" width="{r.randint(160, 300)}" height="6" fill="#fff8e0" transform="rotate({a} 540 840)"/>' for a in range(0, 360, 24))
    B[5] = ("#e9a25a", f"""
<svg class="layer FARCLS" width="{W}" height="{H}"><circle cx="540" cy="760" r="300" fill="#f7c948" opacity=".7" filter="url(#s5-rough)"/></svg>
<svg class="layer" width="{W}" height="{H}">{sky}{wins}</svg>
{pts(p, 'drift', 5, 505, (-100, 500, 380, 600), sizes=(14, 22), colors=('#3a2a2a',), sp=(60, 110), a=40, shape='bird', z=1)}
{floor(p, '#3a3946', 1200, 6)}
{floor_props(p, 1210, 56)}
<div class="paper">{actor(p, 'col', COLOSSUS, 300, 1260, 1.25, z=6)}</div>
<div class="paper">{actor(p, 'mag', MAGIK, 780, 1260, 1.15, z=6)}</div>
{rooftop(p, 1350)}
<div id="s5-speed" class="layer" style="z-index:7;opacity:0"><svg width="{W}" height="{H}">{speed}</svg></div>
<div id="s5-boom" style="position:absolute;left:340px;top:640px;width:400px;height:400px;z-index:8"><svg viewBox="0 0 400 400" width="400" height="400"><path filter="url(#s5-rough)" d="{burst_path(200,200,190,90,14)}" fill="#f7f0d8"/><path filter="url(#s5-rough)" d="{burst_path(200,200,130,60,12)}" fill="#f7c948"/></svg></div>
<div id="s5-spidey" style="position:absolute;left:0;top:0;width:{W}px;height:{H}px;z-index:9;pointer-events:none">
 <svg width="{W}" height="{H}" style="position:absolute;inset:0"><line id="s5-web" x1="540" y1="170" x2="540" y2="560" stroke="#f4f1ea" stroke-width="5"/></svg>
 <div id="s5-sp" class="paper" style="position:absolute;left:460px;top:480px;width:160px;height:304px">{actor(p, 'spi', SPIDEY, 80, 304, 0.8)}</div>
</div>
""", """
tl.fromTo("#s5-spidey",{rotation:-55,transformOrigin:"540px 170px"},{rotation:40,duration:2.4,ease:"sine.inOut"},0);
tl.to("#s5-spidey",{rotation:-70,y:-80,duration:1.6,ease:"power2.in"},4.4);
tl.fromTo("#s5-col",{x:-60},{x:110,duration:.6,ease:"power3.in"},2.6);
tl.fromTo("#s5-mag",{x:60},{x:-110,duration:.6,ease:"power3.in"},2.6);
tl.fromTo(".s5-mag-sword",{rotation:0,svgOrigin:"169 240"},{rotation:-60,duration:.3,ease:"power3.out"},2.7);
tl.fromTo("#s5-speed",{opacity:0,scale:.6,transformOrigin:"540px 840px"},{opacity:1,scale:1.15,duration:.2,ease:"expo.out"},3.2);
tl.to("#s5-speed",{opacity:0,duration:.35},3.5);
tl.fromTo("#s5-boom",{scale:0,opacity:0,rotation:-20},{scale:1,opacity:1,rotation:0,duration:.25,ease:"back.out(2)"},3.2);
tl.to("#s5-boom",{scale:1.25,opacity:0,duration:.4,ease:"power2.in"},3.75);
tl.to("#s5-col",{rotation:-80,x:-40,y:120,duration:.55,ease:"power2.in"},4.35);
tl.to("#s5-mag",{rotation:80,x:40,y:120,duration:.55,ease:"power2.in"},4.42);
punch(3.2,1.12,0.7); shake(3.2,16,0.4); shake(4.9,8,0.25);
gsap.utils.toArray(".s5-pigeon").forEach(function(el,i){
  var dir = i<2?-1:1;
  tl.to(el,{y:-18,duration:.12,ease:"power2.out",yoyo:true,repeat:1},1.2+i*0.4);
  tl.to(el,{x:dir*(520+i*60), y:-760-i*60, rotation:dir*25, duration:1.3, ease:"power2.in"},3.25+i*0.07);
});
tl.fromTo("#s5-antenna",{opacity:1},{opacity:.15,duration:.45,ease:"steps(1)",yoyo:true,repeat:Math.max(1,Math.floor(D/0.45)-1)},0);
""", [])

    # 6 — Cyclops takes Emma's power, becomes Dark Phoenix, kills Xavier with an optic blast
    p = "s6"
    B[6] = ("#2a0d10", f"""
{far(bricks(p, '#4a1c20', '#1d0a0c', seed=6))}
{pennant(p, 120, 380, '#3a0d12', 'bird', accent='#e0402b')}{pennant(p, 960, 380, '#3a0d12', 'bird', accent='#e0402b')}
{torch(p, 540, 640)}
{floor(p, '#160709', 1240, 7)}
<svg id="s6-cracks" class="layer" width="{W}" height="{H}" style="z-index:2;opacity:0"><g stroke="#ff5a2a" stroke-width="6" fill="none" filter="url(#s6-rough)">
<path d="M540 1280 L470 1330 L420 1320 L340 1390"/><path d="M540 1280 L610 1350 L700 1340 L790 1420"/><path d="M540 1280 L545 1380 L500 1460"/></g></svg>
<div class="paper">{actor(p, 'emma', EMMA, 860, 1200, 1.0, z=5, wings=WHITEFIRE)}</div>
<div class="paper">{actor(p, 'cyc', CYC, 330, 1240, 1.45, z=6, wings=FIRE)}</div>
<div class="paper">{actor(p, 'dark', DARKCYC, 330, 1240, 1.45, z=7, wings=DARKFIRE, aura='#ff2a1a')}</div>
{beam('s6-beam', 345, 795, 430, 14)}
<div id="s6-xav" class="paper" style="position:absolute;left:640px;top:880px;width:300px;height:360px;z-index:8">
  <svg viewBox="0 0 300 360" width="300" height="360" style="position:absolute;inset:0"><g filter="url(#s6-rough)">
  <circle id="s6-wheel" cx="170" cy="280" r="70" fill="none" stroke="#9aa0ab" stroke-width="14"/><rect x="60" y="180" width="160" height="22" fill="#6b707c"/><rect x="200" y="80" width="20" height="120" fill="#6b707c"/></g></svg>
  <div id="s6-xbody" style="position:absolute;left:20px;top:-40px;width:200px;height:300px">{actor(p, 'x', XAVIER, 100, 300, 0.8)}</div>
</div>
<div id="s6-flash" class="layer" style="background:#ff3b1f;opacity:0;z-index:20;mix-blend-mode:screen"></div>
{spark_field(p, 'ribbon', 16, 61, 860, 900, 200, colors=('#ffffff', '#e8eef7', '#cfd9ea'))}
{rocks(p, 1520, 66, '#2a0d10', n=7)}
{fire_row(p, 1450, DARKFIRE, n=11, h=160, seed=6)}
{pts(p, 'rise', 24, 606, (60, 1020, 800, 1300), sizes=(7, 16), colors=('#e0402b', '#f08a24', '#7a0f12'), sp=(60, 120), a=30, L=850)}
""", """
tl.set("#s6-dark",{opacity:0},0);
tl.set("#s6-xav",{opacity:0},0);
tl.set("#s6-flash",{opacity:0},0);
tl.set(".s6-beam-in",{scaleX:0,transformOrigin:"0 50%"},0);
gsap.utils.toArray(".s6-ribbon").forEach(function(el,i){
  tl.fromTo(el,{x:0,y:0,opacity:0},{opacity:1,duration:.05},1.2+i*0.05);
  tl.to(el,{x:-530+(i%4)*15,y:-60+(i%5)*20,rotation:200,duration:.7,ease:"power2.in"},1.25+i*0.05);
  tl.to(el,{opacity:0,duration:.1},1.95+i*0.05);
});
tl.fromTo(".s6-cyc-armR",{rotation:0,svgOrigin:"153 136"},{rotation:-150,duration:.4,ease:"back.out(2)"},1.0);
tl.fromTo("#s6-emma",{y:0,rotation:0,opacity:1},{y:60,rotation:12,opacity:.55,duration:.8,ease:"power2.in"},1.6);
tl.to(".s6-emma-wing",{opacity:0,duration:.6},1.5);
tl.to("#s6-cyc",{opacity:0,duration:.2},3.85);
tl.fromTo("#s6-dark",{opacity:0,scale:.95},{opacity:1,scale:1.06,duration:.35,ease:"back.out(2)"},3.85);
tl.to("#s6-flash",{opacity:.7,duration:.06},3.85);
tl.to("#s6-flash",{opacity:0,duration:.4},3.95);
tl.to("#s6-emma",{opacity:0,duration:.4},4.0);
tl.fromTo("#s6-xav",{opacity:0,x:120},{opacity:1,x:0,duration:.5,ease:"expo.out"},4.3);
tl.to(".s6-beam-in",{scaleX:1,duration:.12,ease:"expo.out"},5.2);
tl.to(".s6-beam-in",{scaleY:0,duration:.35,ease:"power2.in"},5.6);
tl.to("#s6-flash",{opacity:.9,duration:.05},5.3);
tl.to("#s6-flash",{opacity:0,duration:.6},5.4);
tl.fromTo("#s6-cracks",{opacity:0},{opacity:1,duration:.15},5.3);
tl.to("#s6-xbody",{rotation:-90,x:-40,y:190,duration:.5,ease:"power3.in",transformOrigin:"50% 100%"},5.32);
tl.to("#s6-wheel",{x:200,rotation:360,transformOrigin:"170px 280px",duration:1.3,ease:"power2.out"},5.42);
punch(3.85,1.08,0.5); punch(5.3,1.14,0.9); shake(5.3,18,0.6);
""", ["s6-cyc"])

    # 7 — Hope and Wanda; red hex magic from the left, orange fire from the right, swirling in
    p = "s7"
    B[7] = ("#26182e", f"""
<div class="layer" style="background:#7a1630;clip-path:polygon(0 0,52% 0,48% 100%,0 100%)"></div>
<div class="layer" style="background:#b8521f;clip-path:polygon(52% 0,100% 0,100% 100%,48% 100%)"></div>
{floor(p, '#1b1220', 1250, 8)}
{floor_props(p, 1260, 78)}
<div class="layer" style="z-index:4"><svg width="{W}" height="{H}">
<g id="s7-hex" style="transform-origin:540px 760px"><path d="{hex_path(540,760,210)}" fill="none" stroke="#ff4a6a" stroke-width="10" filter="url(#s7-rough)"/><path d="{hex_path(540,760,150)}" fill="none" stroke="#ff8aa0" stroke-width="5"/></g>
<g id="s7-ring" style="transform-origin:540px 760px"><circle cx="540" cy="760" r="250" fill="none" stroke="#f7a234" stroke-width="12" stroke-dasharray="60 30" filter="url(#s7-rough)"/></g>
<circle id="s7-core" cx="540" cy="760" r="90" fill="#ffd27a" filter="url(#s7-glow)"/>
</svg></div>
<div style="position:absolute;left:540px;top:760px;width:0;height:0;z-index:5">{pts(p, 'swirl', 30, 707, (-10, 10, -10, 10), sizes=(10, 20), colors=('#ff4a6a', '#f7a234', '#ffd27a', '#ff8aa0'), sp=(30, 50), a=380, z=5)}</div>
{magic_circle(p, 540, 1400, 440, 90, '#ff8aa0', 's7-floorc')}
{mist(p, 1330, '#ff8aa0', n=5, seed=7, op=0.14)}
{pts(p, 'fall', 26, 717, (0, 1080, 150, 400), sizes=(10, 16), colors=('#c4213a', '#ff4a6a', '#f7a234'), sp=(50, 100), a=40, L=1500, shape='feather', z=15)}
<div class="paper">{actor(p, 'hope', HOPE, 330, 1290, 1.3, z=6)}</div>
<div class="paper">{actor(p, 'wanda', WANDA, 750, 1290, 1.3, z=6)}</div>
""", """
tl.fromTo("#s7-hope",{x:-520},{x:0,duration:.7,ease:"expo.out"},0.35);
tl.fromTo("#s7-wanda",{x:520},{x:0,duration:.7,ease:"expo.out"},3.3);
tl.fromTo("#s7-hex",{scale:0,rotation:-60,opacity:0,svgOrigin:"540 760"},{scale:1,rotation:0,opacity:1,duration:.8,ease:"back.out(1.8)"},3.6);
tl.fromTo("#s7-ring",{scale:0,opacity:0,svgOrigin:"540 760"},{scale:1,opacity:1,duration:.8,ease:"back.out(1.8)"},1.5);
tl.to("#s7-ring",{rotation:120,duration:D,ease:"none"},0);
tl.to("#s7-hex",{rotation:-90,duration:D-4.45,ease:"none"},4.45);
tl.fromTo("#s7-core",{scale:0},{scale:1,duration:.6,ease:"back.out(2)"},7.2);
tl.fromTo(".s7-hope-armR",{rotation:0,svgOrigin:"153 136"},{rotation:-120,duration:.4,ease:"back.out(2)"},7.1);
tl.fromTo(".s7-wanda-armL",{rotation:0,svgOrigin:"47 136"},{rotation:120,duration:.4,ease:"back.out(2)"},7.15);
punch(7.2,1.08,0.8);
tl.fromTo(".s7-floorc",{opacity:.3},{opacity:1,duration:.4},7.2);
""", ["s7-hope", "s7-wanda"])

    # 8 — NO MORE PHOENIX: rays behind the bird, feathers, bird absorbed, big burst
    p = "s8"
    B[8] = ("#141a33", f"""
{pts(p, 'twinkle', 50, 813, (0, 1080, 170, 1150), sizes=(5, 10), colors=('#f6efd8',), sp=(20, 60), z=0)}
{rays(p, 540, 640, 14, 1100, '#f7c948', 0.18)}
{floor(p, '#0e1226', 1250, 9)}
{floor_props(p, 1260, 88, color='#1d2448')}
{phoenix_bird(p, 'bird', 540, 640, 1.45, z=4)}
<div class="paper">{actor(p, 'hope', HOPE, 540, 1300, 1.35, z=6, aura='#f7a234')}</div>
{pts(p, 'fall', 16, 818, (100, 980, 400, 700), sizes=(14, 22), colors=('#f08a24', '#e0402b', '#f7c948'), sp=(50, 90), a=60, L=900, shape='feather', z=7)}
{spark_field(p, 'sp', 46, 81, 540, 640, 400)}
<div id="s8-fireline" class="layer" style="z-index:16">{fire_row(p, 1460, FIRE, n=14, h=240, seed=8)}</div>
{pts(p, 'rise', 22, 828, (0, 1080, 1350, 1500), sizes=(8, 16), colors=('#f7c948', '#f08a24'), sp=(100, 180), a=30, L=900, z=17)}
<div id="s8-flash" class="layer" style="background:#fff3d6;opacity:0;z-index:20"></div>
""", """
tl.fromTo("#s8-rays",{rotation:0,opacity:.6,svgOrigin:"540 640"},{rotation:40,opacity:1,duration:D,ease:"none"},0);
tl.fromTo("#s8-bird",{y:-300,scale:.7,opacity:0},{y:0,scale:1,opacity:1,duration:1.0,ease:"power3.out"},0.3);
for (var k=0;k<14;k++){
  tl.to(".s8-wingL",{rotation:(k%2? -6: 10),duration:.25,ease:"sine.inOut"},0.3+k*0.25);
  tl.to(".s8-wingR",{rotation:(k%2? 6: -10),duration:.25,ease:"sine.inOut"},0.3+k*0.25);
}
tl.to("#s8-bird",{y:400,scale:.35,duration:1.6,ease:"power2.in"},2.3);
tl.fromTo(".s8-hope-armL",{rotation:0,svgOrigin:"47 136"},{rotation:150,duration:.5,ease:"back.out(2)"},5.95);
tl.fromTo(".s8-hope-armR",{rotation:0,svgOrigin:"153 136"},{rotation:-150,duration:.5,ease:"back.out(2)"},5.97);
tl.to("#s8-bird",{opacity:0,scale:.2,duration:.15},6.6);
tl.fromTo("#s8-flash",{opacity:0},{opacity:.85,duration:.05},6.6);
tl.to("#s8-flash",{opacity:0,duration:.5},6.68);
gsap.utils.toArray(".s8-sp").forEach(function(el,i){
  var a = i*2.399, r = 260 + (i%7)*90;
  tl.fromTo(el,{x:0,y:400,opacity:0,scale:.4},{opacity:1,duration:.02},6.6);
  tl.to(el,{x:Math.cos(a)*r, y:400+Math.sin(a)*r*1.4 - 300, scale:1.2, rotation:180+i*20, duration:1.0, ease:"expo.out"},6.6);
});
punch(3.6,1.06,0.8); punch(6.6,1.15,0.6); shake(6.6,20,0.6);
tl.fromTo("#s8-fireline",{y:160},{y:40,duration:2.0,ease:"power2.inOut"},2.4);
tl.to("#s8-fireline",{y:-60,duration:.3,ease:"expo.out"},6.6);
""", ["s8-hope"])

    # 9 — the world: rotating continents, satellites, sparks land, new mutants light up; critters dance
    p = "s9"
    people = []
    for k, (x, y) in enumerate([(300, 820), (420, 690), (560, 640), (700, 720), (760, 880), (620, 900), (440, 960), (350, 600)]):
        people.append(f'<div class="s9-mut" style="position:absolute;left:{x-18}px;top:{y-40}px;width:36px;height:52px;z-index:7"><svg viewBox="0 0 36 52" width="36" height="52"><circle cx="18" cy="26" r="26" fill="#f7c948" class="s9-halo" filter="url(#s9-glow)" opacity="0"/><rect x="8" y="14" width="20" height="30" fill="#e2673a" filter="url(#s9-rough)"/><rect x="11" y="0" width="14" height="14" fill="#e9b48a" filter="url(#s9-rough)"/></svg></div>')
    land = '<path d="M60 -190 C 120 -230, 200 -190, 180 -110 C 160 -50, 80 -30, 40 -70 Z" fill="#4f9a5a"/><path d="M260 -70 C 360 -110, 460 -50, 440 50 C 420 150, 300 170, 280 90 Z" fill="#4f9a5a"/><path d="M30 70 C 80 50, 140 110, 120 170 C 80 200, 20 160, 30 70 Z" fill="#4f9a5a"/>'
    B[9] = ("#16243e", f"""
{pts(p, 'twinkle', 50, 17, (0, 1080, 170, 1200), sizes=(5, 11), colors=('#f6efd8',), sp=(20, 60), z=0)}
<svg class="layer" width="{W}" height="{H}" style="z-index:2"><defs><clipPath id="s9-globe"><circle cx="540" cy="790" r="300"/></clipPath></defs>
<circle cx="540" cy="790" r="318" fill="#7fb8e6" opacity=".35" filter="url(#s9-glow)"/>
<circle cx="540" cy="790" r="300" fill="#2f6fa3" filter="url(#s9-rough)"/>
<g clip-path="url(#s9-globe)"><g id="s9-land" filter="url(#s9-rough)"><g transform="translate(240 790)">{land}</g><g transform="translate(-360 790)">{land}</g><g transform="translate(840 790)">{land}</g></g></g>
<ellipse cx="540" cy="790" rx="420" ry="110" fill="none" stroke="#cfe0f5" stroke-width="3" stroke-dasharray="10 12" opacity=".6"/></svg>
<div style="position:absolute;left:540px;top:790px;width:0;height:0;z-index:6">{pts(p, 'orbit', 2, 909, (-5, 5, -5, 5), sizes=(16, 18), colors=('#fff',), sp=(30, 40), a=420, shape='sat', z=6)}</div>
{''.join(people)}
{spark_field(p, 'fall', 30, 99, 540, 200, 700)}
{skyline(p, 1660)}
{floor(p, '#101a2e', 1300, 19)}
<div id="s9-cell" style="position:absolute;left:740px;top:1000px;width:300px;height:300px;z-index:9">
  <div class="paper" style="position:absolute;inset:0">{actor(p, 'cyc', CYC, 150, 300, 0.75)}</div>
  <svg viewBox="0 0 300 300" width="300" height="300" style="position:absolute;inset:0"><g filter="url(#s9-rough)" fill="#3d4250">
  <rect x="20" y="10" width="260" height="20"/><rect x="40" y="10" width="16" height="290"/><rect x="100" y="10" width="16" height="290"/><rect x="170" y="10" width="16" height="290"/><rect x="236" y="10" width="16" height="290"/></g></svg>
</div>
""", """
tl.fromTo("#s9-land",{x:0},{x:-600,duration:D,ease:"none"},0);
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
punch(5.35,1.06,0.8);
(function(){ var w = gsap.utils.toArray(".s9-win"), n = w.length;
  w.forEach(function(el,i){ var o = (i*37)%n; tl.fromTo(el,{opacity:0},{opacity:.95,duration:.12},1.4 + (o/n)*5.5); }); })();
""", [])

    # 10 — the question; spotlight sways; the crowd votes with HERO / VILLAIN signs
    p = "s10"
    signs = ["hero", "villain", "hero", "villain", "villain", "hero", "villain"]
    B[10] = ("#1c1416", f"""
<div class="layer" style="background:#d9a23a;clip-path:polygon(0 0,55% 0,45% 100%,0 100%)"></div>
<div class="layer" style="background:#9c1a22;clip-path:polygon(55% 0,100% 0,100% 100%,45% 100%)"></div>
<svg class="layer" width="{W}" height="{H}" style="z-index:2;overflow:visible"><g id="s10-spot" style="transform-origin:540px 120px"><path d="M480 120 L600 120 L860 1300 L220 1300 Z" fill="#fff6dc" opacity=".22"/></g></svg>
{floor(p, '#1c1416', 1260, 10)}
{floor_props(p, 1270, 101, color='#2c2224')}
<div class="paper">{actor(p, 'cyc', CYC, 540, 1260, 1.9, z=5)}</div>
<div id="s10-bars" class="layer" style="z-index:7"><svg width="{W}" height="{H}"><g filter="url(#s10-rough)" fill="#30333d">
<rect x="180" y="420" width="720" height="34"/><rect x="180" y="1220" width="720" height="34"/>
<rect x="220" y="420" width="26" height="830"/><rect x="380" y="420" width="26" height="830"/><rect x="540" y="420" width="26" height="830"/><rect x="700" y="420" width="26" height="830"/><rect x="850" y="420" width="26" height="830"/></g></svg></div>
{pts(p, 'rise', 18, 1010, (300, 780, 600, 1250), sizes=(4, 8), colors=('#fff6dc',), sp=(15, 35), a=20, L=600, z=3)}
{justice_scale(p, 540, 1480)}
{mist(p, 1350, '#fff6dc', n=4, seed=10, op=0.08)}
<div id="s10-stamp" style="position:absolute;left:300px;top:420px;width:480px;z-index:32;display:flex;justify-content:center">
 <div style="background:#141210;color:#efe3c8;font-family:'Archivo Black';font-size:34px;padding:12px 26px">PlotTwistWith R&amp;A</div></div>
""", """
tl.fromTo("#s10-spot",{rotation:-8,svgOrigin:"540 120"},{rotation:8,duration:2.2,ease:"sine.inOut",yoyo:true,repeat:2},0);
tl.fromTo("#s10-bars",{y:-1300},{y:0,duration:.6,ease:"bounce.out"},0.9);
tl.fromTo(".s10-cyc-visor",{fill:"#ff2a2a"},{fill:"#ffb0a0",duration:.3,yoyo:true,repeat:3,ease:"sine.inOut"},3.6);
shake(0.95+0.5,10,0.3);
tl.fromTo("#s10-scale",{y:520},{y:0,duration:.7,ease:"back.out(1.4)"},1.7);
tl.fromTo("#s10-beam",{rotation:0,svgOrigin:"540 1350"},{rotation:-9,duration:.55,ease:"power2.inOut"},2.4);
tl.to("#s10-beam",{rotation:9,duration:.55,ease:"power2.inOut"},3.4);
tl.to("#s10-beam",{rotation:-6,duration:.5,ease:"power2.inOut"},4.4);
tl.to("#s10-beam",{rotation:4,duration:.5,ease:"power2.inOut"},5.2);
tl.to("#s10-beam",{rotation:0,duration:.8,ease:"elastic.out(1,0.4)"},6.0);
tl.fromTo("#s10-stamp",{scale:2.2,opacity:0,rotation:-12},{scale:1,opacity:1,rotation:-4,duration:.3,ease:"power4.out"},5.9);
punch(4.4,1.05,1.0);
""", [])
    return B
