"""Shot list. Each shot covers n consecutive script lines. In js/sfx: @k = start of the shot's k-th line, @[word] = when a word is spoken, § = shot id."""
from props import *
SHOTS = []
def shot(scene, n, bg, body, js, sfx=(), **k): SHOTS.append(dict(scene=scene, n=n, bg=bg, body=body, js=js, sfx=list(sfx), **k))
RED = ('#ff3b5c', '#ffd3dc', '#c4213a')

# ================================================================ SCENE 1
# rewrite history / resurrect the dead / transform civilization
shot(1, 1, "#170a1c", lambda p: f"""
{sky('#170a1c', '#5a1230')}{pts(p,'twinkle',60,11,(0,W,0,700),sizes=(4,10),colors=('#f6efd8',),sp=(20,60),z=0)}
{rays(p,960,480,18,1500,'#ff3b5c',.1)}
{fl(p,'#2a0f22')}
<div id="{p}-hist" class="layer" style="z-index:4">{photo(p,f'{p}-h1',330,330,300,250,f'<rect width="300" height="200" fill="#d9b98a"/>{house_svg(p,150,120,.9,"#a8794a","#6b3a1e")}',-6)}{photo(p,f'{p}-h2',400,590,300,250,f'<rect width="300" height="200" fill="#b98a8a"/><path d="M40 170 L100 70 L160 170 Z M140 170 L210 50 L280 170 Z" fill="#7a4a3a"/>',5)}
{T('HISTORY',360,730,300,'th',p,rot=-3,size=44)}</div>
{grave(p,1210,840,1.0,'R.I.P.',f'{p}-gr')}
<div id="{p}-ghost" class="layer" style="z-index:4">{cast(A(p,'gh',dict(dark(CIV1,'#d8e6f2'),mask='eyes'),1210,.8,y=800))}</div>
<div id="{p}-c1" class="layer" style="z-index:3"><div style="position:absolute;left:1390px;top:290px;width:460px;height:470px;overflow:hidden"><svg viewBox="0 0 460 470" width="460" height="470"><g filter="url(#{p}-rough)" fill="#4a5a74"><rect x="10" y="230" width="90" height="240"/><rect x="110" y="140" width="110" height="330"/><rect x="230" y="200" width="90" height="270"/><rect x="330" y="110" width="110" height="360"/></g></svg></div></div>
<div id="{p}-c2" class="layer" style="z-index:4"><div style="position:absolute;left:1390px;top:190px;width:460px;height:570px"><svg viewBox="0 0 460 570" width="460" height="570" style="overflow:visible"><g filter="url(#{p}-rough)" fill="#d9a820"><path d="M10 330 L55 210 L100 330 L100 570 L10 570 Z"/><path d="M110 240 L165 90 L220 240 L220 570 L110 570 Z" fill="#c4213a"/><path d="M230 300 L275 180 L320 300 L320 570 L230 570 Z"/><path d="M330 210 L385 60 L440 210 L440 570 L330 570 Z" fill="#c4213a"/></g></svg></div></div>
{cast(A(p,'wanda',WRAITH,820,1.5,aura='#ff3b5c'),cid=f'{p}-wrap',z=7)}
{hexball(p,f'{p}-hx1',620,420,64)}{hexball(p,f'{p}-hx2',1020,420,64)}
{pts(p,'swirl',34,12,(800,840,480,540),sizes=(8,18),colors=RED,sp=(20,40),a=520,z=6)}
{rocks(p,1010,13,'#160812',n=9)}
""", """
to('#§-wrap',0,{y:-34},4,'sine.inOut'); to('#§-wrap',4,{y:0},4,'sine.inOut');
arm("wanda","L",.3,118,.8); arm("wanda","R",.3,-118,.8);
pop('.§-hex',.7,.15); bob('.§-hex',26,.9,1.2); spin('§-rays'.replace(/^/,'#'),50,'960 480');
slide('hist',@[rewrite]-.2,-760,0,.8); to('#§-h1',@[history],{rotation:8,y:-20},.5); to('#§-h2',@[history],{rotation:-12,y:14},.5);
slide('gr',@[resurrect]-.25,0,420,.6); fadein('ghost',@[dead]-.1,.35); tl.fromTo('#§-ghost',{y:170},{y:-150,duration:2.6,ease:'power2.out'},@[dead]-.1);
fadein('c1',@[completely]-.3,.4); tl.fromTo('#§-c2',{opacity:0,scaleY:.2,transformOrigin:'50% 760px'},{opacity:1,scaleY:1,duration:.6,ease:'back.out(1.8)'},@[civilization]); fadeout('c1',@[civilization],.2);
shake(@[civilization],10,.4); punch(@[thought.]-.05,1.08,.5);
""".replace("@[thought.]", "@[thought]"), [("whoosh-short","@[rewrite]",.5),("impact-bass-1","@[resurrect]",.6),("sparkle","@[civilization]",.4)])

shot(1, 1, "#0d1626", lambda p: f"""
{sky('#0d1626','#26344e')}{city(p,800,21,['#101b30','#0c1526'],win=None)}
{fl(p,'#0c1420')}{pts(p,'fall',70,22,(0,W,-900,0),sizes=(3,6),colors=('#6f8db5',),sp=(900,1300),a=2,L=1900,shape='flake',z=9)}
{spot(p,960,700,'#8fb0e0',.14)}
{photo(p,f'{p}-f1',380,360,330,330,mini(p,VISION,20,20,.62,'v')+mini(p,MOM,140,30,.6,'w'),-8,bg='#8a5a4a')}
{photo(p,f'{p}-f2',1540,350,330,330,mini(p,BILLY,30,60,.55,'b')+mini(p,TOMMY,150,60,.55,'t'),7,bg='#c98a4a')}
{grave(p,560,850,.62,z=3)}{grave(p,1390,860,.7,z=3)}{grave(p,1680,840,.5,z=3)}{grave(p,250,840,.5,z=3)}
{cast(A(p,'wanda',MOM,960,1.4),z=7)}
<svg class="layer" width="{W}" height="{H}" style="z-index:8">{"".join(f'<ellipse class="{p}-tear" cx="{x}" cy="520" rx="7" ry="11" fill="#9fd0ff"/>' for x in (938,985))}</svg>
{cracks(f'{p}-ck',380,350,7,230,'#0d1626',7,5,z=10)}{cracks(f'{p}-ck2',1540,340,7,230,'#0d1626',7,6,z=10)}
""", """
cower('#§-wanda',@[power]-.4); arm("wanda","L",@[power],38,.8); arm("wanda","R",@[power],-38,.8);
slide('f1',.1,-700,0,.9); slide('f2',.4,700,0,.9);
draw('.§-ck',@[consumed]-.1,.35); draw('.§-ck2',@[tragedy]-.1,.35); shake(@[consumed],6,.25); shake(@[tragedy],10,.35);
to('#§-f1',@[consumed]+.3,{y:760,rotation:-30},1.1,'power2.in'); fadeout('.§-ck',@[consumed]+.3,.05); to('#§-f2',@[tragedy]+.3,{y:760,rotation:30},1.1,'power2.in'); fadeout('.§-ck2',@[tragedy]+.3,.05);
gsap.utils.toArray('.§-tear').forEach(function(el,i){ for(var k=0;k<6;k++) tl.fromTo(el,{y:0,opacity:1},{y:300,opacity:.2,duration:.8,ease:'power2.in',immediateRender:k===0},.6+k*1.05+i*.35); });
""", [("impact-bass-2","@[consumed]",.5),("impact-bass-1","@[tragedy]",.7)])

shot(1, 1, "#7a1022", lambda p: f"""
{sky('#3a0a1a','#a81f2c')}{rays(p,960,540,20,1500,'#f7c948',.13)}
{earth(p,f'{p}-e1',960,540,290,z=3)}{earth(p,f'{p}-e2',960,540,290,sea='#7a1022',land='#ff6a3a',glow='#ff3b5c',z=4)}
{cracks(f'{p}-ck',960,540,12,560,'#ffe3a0',9,8,z=5)}
{big('2005',960,200,250,'#f7c948',f'{p}-yr',z=9,sh='#3a0a1a')}
{cast(A(p,'w1',dark(WRAITH,'#1a0610'),960,1.55,y=930),z=7,cid=f'{p}-sil')}
{flash(f'{p}-fl','#ff9fb0')}
{pts(p,'rise',30,33,(0,W,900,1080),sizes=(8,18),colors=('#f7c948','#ff6a3a'),sp=(90,170),a=25,L=900,z=8)}
""", """
fadein('e2',@[changed]-.05,.12); slam('yr',@0+.25); fadeout('yr',@[changed]-.2,.18);
slide('sil',@[scarlet]-.05,0,620,.55); arm("w1","L",@[changed]-.3,125,.4); arm("w1","R",@[changed]-.3,-125,.4);
flash('fl',@[changed],.8); draw('.§-ck',@[changed],.5); shake(@[changed],20,.6); punch(@[forever]-.1,1.1,.4); spin('#§-rays',40,'960 540');
""", [("impact-bass-2","@0+.25",.9),("impact-bass-1","@[changed]",.9)])

shot(1, 3, "#050308", lambda p: f"""
<div class="layer" style="background:radial-gradient(circle at 50% 48%,#3a0a1c 0,#050308 62%)"></div>
<div id="{p}-face" class="layer" style="z-index:5">{cast(actor(p,'wanda',WRAITH,960,1500,3.7))}</div>
<svg class="layer" width="{W}" height="{H}" style="z-index:6"><g class="{p}-glo"><circle cx="903" cy="356" r="60" fill="#ff2a4a" opacity=".7" filter="url(#{p}-glow)"/><circle cx="1029" cy="356" r="60" fill="#ff2a4a" opacity=".7" filter="url(#{p}-glow)"/><rect x="876" y="342" width="48" height="26" fill="#ffd3dc"/><rect x="1004" y="342" width="48" height="26" fill="#ffd3dc"/></g></svg>
{pts(p,'rise',26,44,(200,1720,800,1080),sizes=(5,12),colors=RED,sp=(40,90),a=30,L=800,z=7)}
{G(f'<div class="layer" style="background:#fff"></div>'+cracks(f'{p}-ck',960,480,16,1250,'#a81f2c',14,9,z=2),34,f'{p}-shat')}
<div id="{p}-blk" class="layer" style="background:#000;z-index:35"></div>
""", """
tl.set(['#§-shat','#§-blk'],{opacity:0},0); fadein('face',.1,.9); tl.fromTo('#§-face',{scale:.86,transformOrigin:'50% 40%'},{scale:1.12,duration:D-.4,ease:'none'},0);
fadein('.§-glo',@[no]-.7,.5);
var B=@[mutants]+.75; tl.set('#§-shat',{opacity:1},B); draw('.§-ck',B,.22); shake(B,34,.55); tl.to('#§-shat',{scale:1.25,duration:.5,ease:'power2.out'},B);
tl.set('#§-blk',{opacity:1},B+.55);
""", [("riser","@[mutants]+.72",.45),("impact-bass-2","@[mutants]+.75",1.0),("impact-bass-1","@[mutants]+.76",1.0)], nobanner=True)

# ================================================================ SCENE 2
shot(2, 1, "#2f5f8a", lambda p: f"""
{sky('#4a86b8','#cfe3ee')}{pts(p,'drift',6,51,(0,W,170,420),sizes=(70,120),colors=('#f4f7fb',),sp=(20,50),a=20,shape='cloud',z=1)}
{city(p,800,52,['#6f93b0','#5d82a2','#84a5bf'],'#dfeef6',z=1)}{fl(p,'#7a8a96')}{floor_props(p,810,3)}
{cast(A(p,'thor',THOR,360,1.15),A(p,'iron',IRONMAN,610,1.15),A(p,'steve',STEVE,1330,1.15),A(p,'hawk',HAWKEYE,1590,1.12),z=5,cid=f'{p}-team')}
{stage_shield(p,1420,650,72,7,f'{p}-sh')}
{T('AVENGERS',960,200,520,'av',p,bg='#2a4a8a',color='#f4f1ea',size=64,rot=-2)}
{cast(A(p,'wanda',WANDA,960,1.45),z=8)}
{bubble(p,f'{p}-bub',1360,330,620,330,house_svg(p,190,150,1.35)+f'<g transform="translate(440,120) scale(1.8)"><path d="{HEART}" fill="#e0405c"/></g>'+mini(p,MOM,300,150,.32,'q1')+mini(p,BILLY,366,190,.22,'q2')+mini(p,TOMMY,412,190,.22,'q3'),tail=-1)}
{hearts(p,8,(1150,1560,300,420),5,z=12,L=220)}
""", """
slide('team',.05,0,560,.7); slide('wanda',.35,0,620,.7); slam('av',@[avenger]); fadeout('av',@[desperately]-.1,.3);
pop('bub',@[desperately]); arm("wanda","L",@[desperately],62,.5); arm("wanda","R",@[desperately],-62,.5);
to('#§-team',@[family]-.4,{y:30,opacity:.35},.6); tl.set('.§-pt',{},0);
""", [("impact-bass-1","@[avenger]",.5),("pop","@[desperately]",.6),("sparkle","@[family]",.4)])

shot(2, 1, "#4a2a4a", lambda p: f"""
{sky('#7a4a6a','#d99a7a')}
<svg class="layer" width="{W}" height="{H}" style="z-index:1"><g filter="url(#{p}-rough)"><rect x="150" y="210" width="330" height="330" fill="#f3e7c9"/><rect x="172" y="232" width="286" height="286" fill="#2a3a6a"/><circle cx="380" cy="300" r="34" fill="#f7e6b0"/><rect x="308" y="232" width="14" height="286" fill="#f3e7c9"/><rect x="172" y="368" width="286" height="14" fill="#f3e7c9"/><rect x="1470" y="240" width="300" height="14" fill="#7a4a2e"/><rect x="1490" y="180" width="40" height="60" fill="#c4213a"/><rect x="1536" y="170" width="34" height="70" fill="#2f7a4a"/><rect x="1580" y="190" width="46" height="50" fill="#d9a820"/><circle cx="1690" cy="206" r="34" fill="#8a5a3a"/><circle cx="1666" cy="178" r="13" fill="#8a5a3a"/><circle cx="1714" cy="178" r="13" fill="#8a5a3a"/></g></svg>
{fl(p,'#8a5a4a')}
<svg class="layer" width="{W}" height="{H}" style="z-index:2"><ellipse cx="960" cy="900" rx="640" ry="80" fill="#c4705a" filter="url(#{p}-rough)"/></svg>
{cast(A(p,'vis',VISION,1420,1.4),A(p,'wanda',WANDA,520,1.4),z=6)}
{magic_circle(p,960,850,230,60,'#ff3b5c',f'{p}-mc')}
{G(cast(A(p,'billy',BILLY,840,.78)),7,f'{p}-k1')}{G(cast(A(p,'tommy',TOMMY,1080,.78)),7,f'{p}-k2')}
{burst(f'{p}-b1',840,730,420,'#ffd3dc','#ff3b5c',p=p)}{burst(f'{p}-b2',1080,730,420,'#ffd3dc','#ff3b5c',p=p)}
{T('BILLY',840,470,230,'t1',p,bg='#7a3a9a',color='#f4f1ea',size=46,rot=-4)}{T('TOMMY',1080,470,230,'t2',p,bg='#2f7a4a',color='#f4f1ea',size=46,rot=4)}
{pts(p,'swirl',34,56,(930,990,700,760),sizes=(8,18),colors=RED,sp=(25,45),a=420,z=8)}
{hearts(p,10,(700,1220,480,640),7,z=11,L=260)}
""", """
arm("wanda","R",@[extraordinary]-.2,-85,.5); arm("wanda","L",@[extraordinary]-.2,40,.5); slide('vis',@[children],620,0,.8);
fadein('.§-mc',@[powers]-.2,.5); arm("vis","L",@[vision],70,.4);
boom('b1',@[created]-.05); pop('k1',@[created]); boom('b2',@[two]); pop('k2',@[two]+.05); tl.set(['#§-k1','#§-k2'],{transformOrigin:'50% 800px'},0);
pop('t1',@[billy]); pop('t2',@[tommy]); hop(['#§-billy','#§-tommy'],@[billy]+.15,60,.45); hop(['#§-billy','#§-tommy'],@[tommy]+.6,50,.2);
""", [("sparkle","@[created]",.6),("sparkle","@[two]",.5),("pop","@[billy]",.6),("pop","@[tommy]",.6)])

shot(2, 2, "#1a1626", lambda p: f"""
{sky('#1a1626','#3a2c4a')}{fl(p,'#120e1c')}
{spot(p,520,520,'#b9a6e0',.13)}
{cast(A(p,'wanda',MOM,520,1.4),z=7)}
{G(cast(A(p,'billy',dict(dark(BILLY,'#cfe0f2'),mask='eyes'),760,.72),A(p,'tommy',dict(dark(TOMMY,'#cfe0f2'),mask='eyes'),910,.72)),6,f'{p}-kids')}
<div id="{p}-chest" style="position:absolute;left:1200px;top:520px;width:460px;height:360px;z-index:8"><svg viewBox="0 0 460 360" width="460" height="360" style="overflow:visible"><g filter="url(#{p}-rough)"><rect x="20" y="150" width="420" height="210" fill="#6b3f26"/><rect x="60" y="150" width="30" height="210" fill="#c9a24a"/><rect x="370" y="150" width="30" height="210" fill="#c9a24a"/></g><g id="{p}-lid"><path filter="url(#{p}-rough)" d="M10 160 L10 90 Q230 -20 450 90 L450 160 Z" fill="#7a4a2e"/><rect x="60" y="66" width="30" height="94" fill="#c9a24a"/><rect x="370" y="66" width="30" height="94" fill="#c9a24a"/></g><g id="{p}-lock"><rect x="190" y="140" width="80" height="80" rx="8" fill="#d9a820" filter="url(#{p}-rough)"/><path d="M206 142 L206 116 Q230 84 254 116 L254 142" stroke="#c9ced6" stroke-width="12" fill="none"/><circle cx="230" cy="176" r="11" fill="#3a2a1e"/></g></svg></div>
{T('MEMORIES',1430,790,300,'lb',p,size=38,rot=-2,z=9)}
{"".join(photo(p,f'{p}-m{k}',x,y,240,240,mini(p,l,60,20,.62,f'm{k}'),r,z=10,bg=c) for k,(x,y,l,r,c) in enumerate([(980,300,BILLY,-9,'#e2b27a'),(1260,260,TOMMY,6,'#9ac0a0'),(1560,300,VISION,-5,'#e2a0a0'),(1760,460,BILLY,10,'#a0b8e2')]))}
{burst(f'{p}-bm',1430,620,760,'#fff0c9','#ff3b5c',z=9,p=p)}{flash(f'{p}-fl','#ff9fb0')}
{pts(p,'rise',22,61,(300,740,600,900),sizes=(8,16),colors=RED,sp=(80,150),a=20,L=600,z=8)}
""", """
to('#§-kids',@[losing]-.1,{x:120,y:-40,opacity:0},1.4,'power1.in'); arm("wanda","R",@[losing]-.2,-88,.5); arm("wanda","R",@[memories]-.1,0,.6);
tl.fromTo('#§-lid',{rotation:42,svgOrigin:'450 160'},{rotation:0,duration:.35,ease:'power4.in',immediateRender:true},@[suppressed]-.25);
tl.fromTo('#§-lock',{scale:0,transformOrigin:'50% 50%'},{scale:1,duration:.25,ease:'back.out(3)'},@[suppressed]+.12); shake(@[suppressed]+.08,9,.3);
tl.to('#§-chest',{x:5,duration:.05,yoyo:true,repeat:19,ease:'none'},@[when]+.1);
var R=@[resurfaced]; tl.to('#§-lid',{rotation:112,svgOrigin:'450 160',duration:.25,ease:'expo.out'},R); fadeout('lock',R,.05); fadeout('lb',R,.1); boom('bm',R); flash('fl',R,.6); shake(R,16,.5);
['m0','m1','m2','m3'].forEach(function(m,i){ var el='#§-'+m, dx=[450,170,-130,-330][i], dy=[320,360,320,160][i]; tl.fromTo(el,{x:dx,y:dy,scale:0},{x:0,y:0,scale:1,duration:.7,ease:'back.out(1.4)'},R+.05+i*.07); });
cower('#§-wanda',@[grief]); arm("wanda","L",@[grief],150,.3); tl.to('.§-wanda-armR',{rotation:-150,svgOrigin:'153 136',duration:.3},@[grief]+.02); shake(@[overwhelming],10,.6);
""", [("impact-bass-1","@[suppressed]",.6),("impact-bass-2","@[resurfaced]",.8),("whoosh","@[resurfaced]+.2",.5)])

shot(2, 1, "#3a0f12", lambda p: f"""
{sky('#2a0a14','#c4441f')}{city(p,800,71,['#2a1420','#1f0f1a'],'#f08a24',z=1,dens=.3)}{fl(p,'#1f1216')}
<div id="{p}-man" class="layer" style="z-index:3"><svg class="layer" width="{W}" height="{H}"><g filter="url(#{p}-rough)"><rect x="560" y="440" width="800" height="380" fill="#8a7a6a"/><rect x="520" y="410" width="880" height="44" fill="#6a5a4c"/><rect x="830" y="300" width="260" height="520" fill="#9a8a78"/><path d="M810 306 L960 200 L1110 306 Z" fill="#5a4a3e"/>{"".join(f'<rect x="{x}" y="{y}" width="56" height="78" fill="#f7c948"/>' for x in (610,720,1150,1260) for y in (490,620))}<path d="M900 820 L900 690 Q960 630 1020 690 L1020 820 Z" fill="#3a2a22"/></g><circle cx="960" cy="420" r="58" fill="#2a4a8a"/><path d="M930 456 L960 380 L990 456 M940 434 L984 434" stroke="#f4f1ea" stroke-width="13" fill="none"/></svg></div>
{cracks(f'{p}-ck',960,520,11,480,'#1a0a0a',12,14,z=4)}
{burst(f'{p}-x1',700,560,620,p=p)}{burst(f'{p}-x2',1250,520,700,p=p)}{burst(f'{p}-x3',960,600,1100,'#fff0c9','#f08a24',p=p)}
{fire_row(p,980,n=18,h=250,seed=4,z=8)}
{G("".join(grave(p,x,860,.7,'HERO',f'{p}-g{k}',z=5) for k,x in enumerate((360,1560,1760))),9)}
{stage_shield(p,520,800,86,10,f'{p}-sh')}
{G(cast(A(p,'wanda',WRAITH,960,.95,y=560,aura='#ff3b5c')),12,f'{p}-fly')}
{hexball(p,f'{p}-x9',830,330,46,z=13)}{hexball(p,f'{p}-x8',1090,330,46,z=13)}
{T('AVENGERS DISASSEMBLED',960,190,860,'ad',p,bg='#141210',color='#f7c948',size=60,rot=-2,z=15)}
{pts(p,'rise',40,72,(0,W,800,1080),sizes=(7,16),colors=FIRE,sp=(120,240),a=30,L=950,z=14)}{flash(f'{p}-fl','#ffe3a0')}
""", """
slam('ad',@[avengers]); fadeout('ad',@[wanda]-.1,.35);
slide('fly',@[wanda]-.1,0,-620,.7); bob('.§-hex',18,.7,2); arm("wanda","L",@[unleashed]-.2,128,.3); arm("wanda","R",@[unleashed]-.2,-128,.3);
boom('x1',@[unleashed]); boom('x2',@[attacks]); boom('x1',@[left]); shake(@[unleashed],16,.5); shake(@[attacks],16,.4); flash('fl',@[unleashed],.6); draw('.§-ck',@[attacks],.4);
['g0','g1','g2'].forEach(function(g,i){ slide(g,@[heroes]+i*.22,0,460,.45); });
boom('x3',@[destroyed]); flash('fl',@[destroyed],.9); shake(@[destroyed],26,.8);
to('#§-man',@[destroyed]+.05,{y:330,rotation:-5,scaleY:.7,transformOrigin:'50% 80%'},1.6,'power2.in'); fadeout('.§-ck',@[destroyed]+.1,.1);
tl.set('#§-sh',{opacity:0},0); tl.set('#§-sh',{opacity:1},@[destroyed]+.1); tl.fromTo('#§-sh',{x:560,y:-420,rotation:0},{x:0,y:0,rotation:-740,duration:1.1,ease:'bounce.out'},@[destroyed]+.1);
""", [("impact-bass-2","@[avengers]",.7),("impact-bass-1","@[unleashed]",.8),("impact-bass-2","@[attacks]",.7),("impact-bass-1","@[left]",.6),("impact-bass-2","@[destroyed]",1.0)])

shot(2, 1, "#2a0a1c", lambda p: f"""
{sky('#12060f','#5a1230')}{rays(p,960,500,22,1500,'#ff3b5c',.14)}{fl(p,'#1a0812')}
{G(portal(p,f'{p}-po',960,500,350,'#ff3b5c','#7a1022',z=2,inner='#2a0614'),2)}
{cast(A(p,'wanda',WRAITH,960,1.45,aura='#ff3b5c'),z=7)}
{"".join(hexball(p,f'{p}-h{k}',x,y,r,z=8) for k,(x,y,r) in enumerate([(430,380,70),(1490,360,80),(300,650,54),(1640,660,60),(640,240,46),(1290,230,50)]))}
{scrap(p,81,14,(100,1760,200,760),z=6)}
{cracks(f'{p}-ck',960,870,12,900,'#ff3b5c',8,17,z=4,y=.35)}
{pts(p,'swirl',50,82,(940,980,480,520),sizes=(8,20),colors=RED,sp=(30,60),a=800,z=9)}{flash(f'{p}-fl','#ff3b5c')}
""", """
arm("wanda","L",.1,100,.3); arm("wanda","R",.1,-100,.3); pop('.§-hex',.05,.1); bob('.§-hex',40,.42,.7); bob('.§-scrap',50,.6,0);
spin('#§-rays',120,'960 500'); spin('#§-po-spin',-360,'0 0'); draw('.§-ck',@[increasingly]-.1,.6);
shake(@[increasingly],8,.5); shake(@[difficult],14,.5); shake(@[control],24,.7); flash('fl',@[control],.7); punch(@[control],1.18,.4); cower('#§-wanda',@[control]);
""", [("riser","@[control]",.5),("impact-bass-2","@[control]",.8)])

# ================================================================ SCENE 3
shot(3, 2, "#3a4a5a", lambda p: f"""
{sky('#2a3a4c','#8a9aa4')}
{S(f'<g filter="url(#{p}-rough)"><path d="M-40 830 L160 560 L420 640 L620 500 L900 640 L1180 520 L1400 640 L1640 540 L1960 700 L1960 860 Z" fill="#55636e"/><path d="M200 700 L200 420 L260 380 L300 440 L300 700 Z M520 700 L520 360 L600 330 L640 470 L640 700 Z M1300 700 L1300 390 L1390 430 L1390 700 Z M1560 700 L1560 330 L1620 300 L1680 420 L1680 700 Z" fill="#3f4b56"/></g>',1,'FARCLS')}
{fl(p,'#4a5258')}{mist(p,700,'#c9d6de',6,4,z=3,op=.25)}
{T('GENOSHA',960,190,420,'gn',p,bg='#141210',color='#f3e7c9',size=60,rot=-2)}
<svg class="layer" width="{W}" height="{H}" style="z-index:4"><g filter="url(#{p}-rough)"><rect x="710" y="780" width="500" height="80" fill="#6a5a6a"/><rect x="730" y="730" width="460" height="60" fill="#e8dfe6"/><rect x="740" y="700" width="120" height="50" fill="#f7f2f4"/><rect x="700" y="640" width="24" height="230" fill="#4a3a4a"/><rect x="1196" y="700" width="24" height="170" fill="#4a3a4a"/></g></svg>
{G(cast(f'<div style="position:absolute;left:0;top:0;width:{W}px;height:{H}px;transform:rotate(-90deg);transform-origin:960px 690px">{A(p,"wanda",WANDA,960,1.05,y=890)}</div>'),6,f'{p}-lev')}
{cast(A(p,'mag',MAGNETO,370,1.4),xavier(p,1530,880,1.25),z=7)}
<svg class="layer" width="{W}" height="{H}" style="z-index:9">{"".join(f'<path class="{p}-wave" d="M{1400-k*95} {430+k*18} Q{1360-k*95} {540+k*10} {1410-k*95} {650-k*4}" stroke="#7fd0ff" stroke-width="{13-k}" fill="none" stroke-linecap="round"/>' for k in range(5))}</svg>
{burst(f'{p}-bm',960,640,900,'#ffd3dc','#ff3b5c',p=p)}{flash(f'{p}-fl','#ff3b5c')}
{hexball(p,f'{p}-h1',800,560,44)}{hexball(p,f'{p}-h2',1130,540,50)}
{pts(p,'swirl',40,91,(930,990,640,680),sizes=(8,18),colors=RED,sp=(20,44),a=360,z=8)}
""", """
slam('gn',@[genosha]); fadeout('gn',@[magneto]-.1,.3); bob('lev',24,1.2,0);
slide('mag',@[magneto]-.2,-620,0,.7); slide('xav',@[professor]-.2,0,0,.1); arm("mag","R",@[help]-.2,-80,.4);
tl.set('.§-hex',{opacity:0},0); fadein('.§-hex',@[but],.3,.2); bob('.§-hex',26,.6,@[but]+.6);
arm("xav","L",@1,140,.4);
gsap.utils.toArray('.§-wave').forEach(function(el,i){ tl.fromTo(el,{opacity:0},{opacity:1,duration:.18,yoyo:true,repeat:7,repeatDelay:.12,ease:'none'},@[telepaths]-.9+i*.14); });
var B=@[contain]; boom('bm',B); flash('fl',B,.6); shake(B,22,.7); tl.to('.§-wave',{opacity:0,x:200,duration:.2},B+.02);
to('#§-mag',B,{x:-110,rotation:-9},.35,'expo.out'); to('#§-xav',B,{x:60,rotation:5},.35,'expo.out');
""", [("impact-bass-1","@[genosha]",.6),("sparkle","@[telepaths]",.35),("impact-bass-2","@[contain]",.9)])

shot(3, 3, "#33261f", lambda p: f"""
{sky('#3a2a22','#7a5a42')}{S("".join(f'<rect filter="url(#{p}-rough)" x="{x}" y="120" width="150" height="700" fill="#4a352a"/>' for x in range(-20,W,240)),1,'FARCLS')}
{pennant(p,300,0,'#2a4a8a','',150,330)}{pennant(p,1620,0,'#d9a820','x',150,330,accent='#1d1d24')}
{fl(p,'#4a342a')}
{cast(A(p,'steve',STEVE,230,1.12,y=850),A(p,'iron',IRONMAN,420,1.12,y=850),A(p,'hulk',HULK,610,1.25,y=850),A(p,'cyc',CYC,1310,1.12,y=850),A(p,'emma',EMMA,1500,1.12,y=850),A(p,'log',LOGAN,1690,1.05,y=850),z=4)}
{cast(xavier(p,960,800,1.05),z=5)}
{S(f'<g filter="url(#{p}-rough)"><path d="M180 860 Q960 700 1740 860 L1840 960 L80 960 Z" fill="#7a4a2e"/><path d="M80 950 L1840 950 L1840 1090 L80 1090 Z" fill="#5a3420"/></g><circle cx="960" cy="850" r="46" fill="#c4213a" opacity=".8"/><path d="{hex_path(960,850,38)}" stroke="#ffd3dc" stroke-width="5" fill="none"/>',6)}
{G(f'<div class="layer" style="background:#1d3a5a;opacity:.45;width:960px"></div>',3,f'{p}-lt')}{G(f'<div class="layer" style="background:#7a1022;opacity:.5;left:960px;width:960px"></div>',3,f'{p}-rt')}
{T('SAVE HER',420,300,430,'sv',p,bg='#2f7a5a',color='#f4f1ea',size=60,rot=-4,z=12)}{T('TOO DANGEROUS',1500,300,600,'td',p,bg='#a81f2c',color='#f4f1ea',size=56,rot=4,z=12)}
{G(photo(p,f'{p}-ph',960,330,300,320,mini(p,WANDA,75,20,.72,'w'),-2,z=8,bg='#d99aa4'),8)}
""", """
slide('steve',.05,-700,0,.6); slide('iron',.15,-700,0,.6); slide('hulk',.25,-700,0,.6); slide('cyc',.3,700,0,.6); slide('emma',.4,700,0,.6); slide('log',.5,700,0,.6);
tl.set(['#§-lt','#§-rt'],{opacity:0},0); pop('ph',@[discuss]-.1);
fadein('lt',@1,.25); slam('sv',@[saved]); hop(['#§-steve','#§-iron','#§-hulk'],@1+.2,30,.1); arm("steve","R",@1+.1,-120,.35);
fadein('rt',@2,.25); slam('td',@[dangerous],16); hop(['#§-cyc','#§-emma','#§-log'],@2+.2,30,.1); arm("log","L",@2+.1,120,.35);
draw('.§-none',0); to('#§-ph',@[saved],{x:-46,rotation:-6},.35); to('#§-ph',@[dangerous],{x:46,rotation:7},.35); tl.to('#§-ph',{x:0,rotation:0,duration:.8},@[alive]);
""".replace("draw('.§-none',0); ",""), [("whoosh-short",.2,.4),("pop","@[saved]",.7),("impact-bass-2","@[dangerous]",.8)])

shot(3, 2, "#152238", lambda p: f"""
{sky('#111c30','#2f4a72')}{streaks(p,101,20,170,860,'#9fd0ff',z=2)}{fl(p,'#0f1828')}
{G(cast(A(p,'pie',PIETRO,620,1.5)),7,f'{p}-pw')}
{T('QUICKSILVER',620,190,520,'qs',p,bg='#7fa3c9',color='#141210',size=56,rot=-3)}
{bubble(p,f'{p}-bub',1360,420,860,520,f'<rect x="120" y="90" width="620" height="350" fill="#3a0f16" opacity=".92" rx="20"/>'+mini(p,WANDA,350,130,.76,'w')+f'<g stroke="#ff2a2a" stroke-width="9" fill="none" id="{p}-aim"><circle cx="426" cy="236" r="96"/><path d="M426 110 L426 180 M426 292 L426 362 M300 236 L370 236 M482 236 L552 236"/></g>'+f'<g fill="#0c0608"><g transform="translate(130,190) scale(.62)">{figure(p,dark(STEVE,"#0c0608"),p+"-d1")}</g><g transform="translate(600,190) scale(.62)">{figure(p,dark(CYC,"#0c0608"),p+"-d2")}</g></g>',tail=-1,bg='#dfe6ee')}
{G(cast(A(p,'wsis',WANDA,1380,1.35)),6,f'{p}-sis')}
{T('NO.',600,340,340,'no',p,bg='#a81f2c',color='#f4f1ea',size=130,rot=-5,z=14)}
{pts(p,'twinkle',26,102,(100,1800,180,800),sizes=(5,12),colors=('#cfe6ff',),sp=(40,90),z=3)}{flash(f'{p}-fl','#cfe6ff')}
""", """
gsap.utils.toArray('.§-streak').forEach(function(el,i){ for(var k=0;k*1.1+i*.05<D-.6;k++) tl.fromTo(el,{x:-1400},{x:2300,duration:.5+(i%4)*.12,ease:'none',immediateRender:k===0},k*1.1+i*.055); });
tl.fromTo('#§-pw',{x:-1500},{x:0,duration:.35,ease:'expo.out'},@[pietro]-.5); flash('fl',@[pietro]-.35,.4); slam('qs',@[quicksilver]);
pop('bub',@[convinced]-.15); tl.fromTo('#§-aim',{scale:2.2,opacity:0,transformOrigin:'50% 50%'},{scale:1,opacity:1,duration:.4,ease:'power3.out'},@[execute]); shake(@[execute],12,.35);
arm("pie","L",@[convinced],150,.3); arm("pie","R",@[convinced]+.05,-150,.3); arm("pie","L",@1,30,.3); arm("pie","R",@1,-70,.3);
tl.set('#§-sis',{opacity:0},0); fadeout('bub',@1-.15,.2); fadeout('qs',@1-.15,.2); tl.set('#§-sis',{opacity:1},@1);
tl.to('#§-pw',{x:430,duration:.22,ease:'power4.inOut'},@[refuses]-.1); flash('fl',@[refuses],.5); slam('no',@[refuses]+.1); punch(@[happen]-.1,1.08,.6);
""", [("whoosh","@[pietro]-.4",.6),("impact-bass-1","@[execute]",.8),("whoosh-short","@[refuses]",.6),("impact-bass-2","@[refuses]+.1",.8)])

# ================================================================ SCENE 4
shot(4, 2, "#5a6a7a", lambda p: f"""
{sky('#4a5a6e','#c9b8a8')}{city(p,800,111,['#5a6672','#4d5964'],None,hmin=120,hmax=330,z=1)}{fl(p,'#59605f')}
{S(f'<g filter="url(#{p}-rough)"><path d="M1400 810 L1440 250 L1560 190 L1680 250 L1720 810 Z" fill="#3f3a4a"/><path d="M1500 810 L1500 700 Q1560 630 1620 700 L1620 810 Z" fill="#1a1422"/></g><circle cx="1560" cy="360" r="110" fill="#ff3b5c" opacity=".7" filter="url(#{p}-glow)"/><rect x="1520" y="310" width="80" height="100" rx="40" fill="#ffd3dc"/>',2)}
{quinjet(p,f'{p}-jet',430,330,1.1)}
{cast(A(p,'spi',SPIDEY,250,1.02),A(p,'steve',STEVE,440,1.12),A(p,'iron',IRONMAN,640,1.12),A(p,'log',LOGAN,830,1.05),A(p,'cyc',CYC,1020,1.12),A(p,'emma',EMMA,1210,1.1),z=6,cid=f'{p}-team')}
<div id="{p}-wh" style="position:absolute;left:1360px;top:160px;width:400px;height:400px;border-radius:50%;background:#fff;z-index:20"></div>
{G(f'<div class="layer" style="background:#fff"></div>'+earth(p,f'{p}-e1',960,480,300,z=3)+earth(p,f'{p}-e2',960,480,300,sea='#a81f2c',land='#d9a820',glow='#ff3b5c',z=4)+S(emblem(960,480,130,p=p),6,sid=f'{p}-em')+pts(p,'swirl',60,113,(940,980,460,500),sizes=(10,24),colors=('#ff3b5c','#d9a820','#a81f2c'),sp=(30,60),a=900,z=5),22,f'{p}-warp')}
""", """
tl.fromTo('#§-jet',{x:-900,y:-260},{x:0,y:0,duration:1.5,ease:'power3.out'},.1); to('#§-jet',1.8,{y:-24},1.6,'sine.inOut');
slide('team',.5,-1300,0,1.3); bob(['spi','steve','iron','log','cyc','emma'].map(function(n){return '#§-'+n}).join(','),16,.28,.5);
var W0=@[extraordinary]-.3; tl.fromTo('#§-wh',{scale:0,opacity:0},{scale:.5,opacity:1,duration:.8,ease:'power2.in'},W0-.5); tl.to('#§-wh',{scale:14,duration:1.1,ease:'power3.in'},W0+.35); shake(W0,10,1.3);
tl.set('#§-warp',{opacity:0},0); fadein('warp',@1-.25,.15);
tl.fromTo('#§-e1',{rotation:0,scale:1.1},{rotation:200,scale:.85,duration:1.1,ease:'power2.in'},@1-.25);
tl.set('#§-e2',{opacity:0},0); tl.set('#§-em',{opacity:0},0); var C=@[changes]; tl.set('#§-e2',{opacity:1},C); tl.fromTo('#§-e2',{scale:.8,rotation:-120},{scale:1.15,rotation:0,duration:.6,ease:'back.out(1.8)'},C); fadeout('e1',C,.05); fadein('em',C+.15,.15); shake(C,22,.5);
""".replace("bob(['spi','steve','iron','log','cyc','emma'].map(function(n){return '#§-'+n}).join(','),16,.28,.5);","['spi','steve','iron','log','cyc','emma'].forEach(function(n,i){ bob(n,16,.28,.5+i*.09); });"),
[("whoosh-cinematic",.8,.4),("riser","@[changes]",.6),("impact-bass-2","@[changes]",1.0)])

shot(4, 1, "#c98a3a", lambda p: f"""
{sky('#d99a4a','#f3dca8')}{city(p,800,121,['#b5552f','#a3452a','#c9743a'],'#ffe9b0',spires=True,z=1)}
{mbanner(p,240,150)}{mbanner(p,1680,150)}
{fl(p,'#a88a5a')}
{S(f'<g filter="url(#{p}-rough)"><rect x="420" y="690" width="1080" height="80" fill="#d9c08a"/><rect x="380" y="710" width="1160" height="110" fill="#b89a60"/></g>',3)}
{cast(A(p,'storm',STORM,560,1.05,y=700),A(p,'cyc',CYC,760,1.08,y=700),A(p,'emma',EMMA,960,1.1,y=700),A(p,'kurt',KURT,1160,1.05,y=700),A(p,'col',COLOSSUS,1360,1.15,y=700),z=4,cid=f'{p}-top')}
{G(cast(A(p,'c1',CIV1,330,.86,y=900),A(p,'c2',CIV2,560,.86,y=900),A(p,'c3',CIV3,790,.86,y=900),A(p,'c4',CIV2,1130,.86,y=900),A(p,'c5',CIV1,1360,.86,y=900),A(p,'c6',CIV3,1590,.86,y=900)),7,f'{p}-low')}
{S("".join(f'<rect x="{x}" y="730" width="14" height="180" fill="#3a3f4a"/>' for x in range(230,1720,74))+f'<rect x="210" y="750" width="1500" height="12" fill="#3a3f4a"/><rect x="210" y="870" width="1500" height="12" fill="#3a3f4a"/>',9,sid=f'{p}-fence')}
{T('MUTANTS',960,158,470,'mt',p,bg='#a81f2c',color='#f7e6b0',size=68,rot=-2,z=12)}
{T('HUMANS: SECOND CLASS',960,590,760,'hs',p,bg='#4a463e',color='#e6e2d6',size=52,rot=2,z=12)}
{pts(p,'fall',36,122,(0,W,-700,0),sizes=(9,18),colors=('#d9a820','#a81f2c','#fff0c9'),sp=(90,170),a=40,L=1500,z=5)}
""", """
slide('top',.05,0,-760,.6); slam('mt',@[mutants]); hop(['#§-storm','#§-cyc','#§-emma','#§-kurt','#§-col'],@[dominant],46,.09); hop(['#§-storm','#§-cyc','#§-emma','#§-kurt','#§-col'],@[population],36,.09);
slide('low',@[ordinary]-.45,0,520,.6); slide('fence',@[treated]-.2,0,460,.35); shake(@[treated]+.1,10,.3); slam('hs',@[second-class]);
cower(['#§-c1','#§-c2','#§-c3','#§-c4','#§-c5','#§-c6'],@[second-class]);
""", [("impact-bass-1","@[mutants]",.7),("impact-bass-2","@[second-class]",.8)])

shot(4, 1, "#4a0f1c", lambda p: f"""
{sky('#3a0a18','#8a2230')}{S("".join(f'<g filter="url(#{p}-rough)"><rect x="{x}" y="100" width="90" height="720" fill="#c9a24a"/><rect x="{x-16}" y="90" width="122" height="40" fill="#e6c25a"/><rect x="{x-16}" y="780" width="122" height="40" fill="#e6c25a"/></g>' for x in (60,370,1460,1770)),1,'FARCLS')}
{mbanner(p,262,140,170,390)}{mbanner(p,1660,140,170,390)}{fl(p,'#5a1622')}
{S(f'<g filter="url(#{p}-rough)"><path d="M760 800 L1160 800 L1400 1090 L520 1090 Z" fill="#c4213a"/><rect x="660" y="790" width="600" height="50" fill="#d9a820"/></g>',2)}
{throne(p,960,820,.98,'#7a1022','#e6b53a',z=3)}
{cast(A(p,'king',KING,960,1.35,y=830),z=6)}
{cast(A(p,'wanda',dict(WANDA,cape='#f1ece0',accent='#d9a820'),470,1.18),A(p,'pie',dict(PIETRO,cape='#f1ece0',accent='#d9a820'),690,1.18),A(p,'pol',POLARIS,1290,1.18),z=7)}
{G(cast(A(p,'g1',CIV1,1560,.8),A(p,'g2',CIV3,1740,.8)),7,f'{p}-serv')}
<div id="{p}-crown" style="position:absolute;left:880px;top:220px;width:160px;height:110px;z-index:9"><svg viewBox="0 0 160 110" width="160" height="110" style="overflow:visible"><path filter="url(#{p}-rough)" d="M10 100 L0 30 L40 60 L80 0 L120 60 L160 30 L150 100 Z" fill="#f2c230"/><circle cx="80" cy="76" r="10" fill="#c4213a"/><circle cx="40" cy="80" r="7" fill="#2a6ab8"/><circle cx="120" cy="80" r="7" fill="#2a6ab8"/></svg></div>
{T('WEALTH',400,240,310,'t1',p,bg='#d9a820',size=52,rot=-4,z=12)}{T('INFLUENCE',960,170,400,'t2',p,bg='#d9a820',size=52,rot=0,z=12)}{T('ROYALTY',1520,240,340,'t3',p,bg='#d9a820',size=52,rot=4,z=12)}
{pts(p,'fall',46,131,(0,W,-900,0),sizes=(12,24),colors=('#f2c230','#e6b53a'),sp=(200,340),a=20,L=1800,shape='flake',z=8)}
{pts(p,'twinkle',30,132,(100,1800,160,800),sizes=(6,14),colors=('#fff0c9',),sp=(40,90),z=8)}
""", """
slide('king',.05,0,-900,.7); shake(.5,10,.3); tl.fromTo('#§-crown',{y:-420,rotation:-30},{y:0,rotation:0,duration:.6,ease:'bounce.out'},@[powerful]-.3); arm("king","L",@[figures]-.2,110,.4); arm("king","R",@[figures]-.2,-110,.4); punch(@[earth],1.07,.4);
slide('wanda',@[family]-.4,-800,0,.6); slide('pie',@[family]-.25,-900,0,.4); slide('pol',@[family]-.1,900,0,.6);
tl.set('#§-serv',{opacity:0},0); tl.set('#§-serv',{opacity:1},@[enjoys]); slide('serv',@[enjoys],500,0,.6); cower(['#§-g1','#§-g2'],@[extraordinary]);
slam('t1',@[wealth],6); slam('t2',@[influence],6); slam('t3',@[royal],8); hop(['#§-wanda','#§-pie','#§-pol'],@[status],36,.08);
""", [("impact-bass-1",.5,.7),("sparkle","@[powerful]",.5),("pop","@[wealth]",.6),("pop","@[influence]",.6),("pop","@[royal]",.7)])

shot(4, 2, "#1a0610", lambda p: f"""
{sky('#1a0610','#7a1022')}{rays(p,960,440,24,1500,'#d9a820',.16)}
{S(emblem(960,440,250,p=p,gid=f'{p}-emb'),3,sid=f'{p}-ew')}{fl(p,'#24080f')}
{cast(A(p,'wanda',dark(dict(WANDA,cape=1),'#0d0408'),420,1.3),A(p,'mag',dark(MAGNETO,'#0d0408'),700,1.4),A(p,'pie',dark(PIETRO,'#0d0408'),1230,1.3),A(p,'pol',dark(POLARIS,'#0d0408'),1500,1.3),z=6,cid=f'{p}-fam')}
{big('HOUSE OF MAGNUS',960,690,120,'#f3e7c9',f'{p}-t1',z=9)}{big('HOUSE OF M',960,650,200,'#f7c948',f'{p}-t2',z=10)}
{flash(f'{p}-fl','#fff0c9')}{pts(p,'rise',40,141,(0,W,850,1080),sizes=(8,18),colors=('#f7c948','#d9a820'),sp=(90,170),a=26,L=900,z=8)}
""", """
spin('#§-rays',45,'960 440'); tl.fromTo('#§-ew',{scale:.2,opacity:0,transformOrigin:'960px 440px'},{scale:1,opacity:1,duration:.6,ease:'back.out(1.6)'},.15); slide('fam',.3,0,560,.8);
slam('t1',@[house]+.1); fadeout('t1',@1-.12,.1); slam('t2',@1+.22,20); flash('fl',@1+.22,.7); punch(@1+.3,1.08,.5);
""", [("impact-bass-1","@[house]+.1",.7),("impact-bass-2","@1+.22",1.0)])

shot(4, 1, "#2a2436", lambda p: f"""
{sky('#d99a4a','#f3dca8')}{city(p,800,121,['#b5552f','#a3452a','#c9743a'],'#ffe9b0',spires=True,z=1)}{fl(p,'#a88a5a')}
{earth(p,f'{p}-e',960,400,230,z=2)}
{cast(A(p,'spi',PETER,330,1.12),A(p,'c1',CIV2,560,1.08),A(p,'cyc',CYC,790,1.12),A(p,'iron',TONY,1120,1.12),A(p,'emma',EMMA,1350,1.1),A(p,'luke',LUKECAGE,1580,1.14),z=6)}
{"".join(f'<div class="{p}-qm" style="position:absolute;left:{x-40}px;top:{y}px;width:80px;text-align:center;font-size:110px;color:#a81f2c;text-shadow:0 6px 0 #fff0c9;z-index:9">?</div>' for x,y in ((330,300),(560,320),(790,300),(1120,300),(1350,310),(1580,300)))}
{pts(p,'rise',40,151,(700,1220,200,600),sizes=(8,20),colors=('#7fb8e6','#4f9a5a','#d8ecf8'),sp=(80,160),a=60,L=500,z=5)}
""", """
to('#§-e',.3,{scale:.2,opacity:0,y:-160,rotation:120},3.0,'power1.in'); pop('.§-qm',@[forgotten],.09); bob('.§-qm',18,.7,@[forgotten]+.9);
['spi','c1','cyc','iron','emma','luke'].forEach(function(n,i){ to('#§-'+n,@[everyone]+i*.07,{rotation:i%2?5:-5},.4); to('#§-'+n,@[original]+i*.05,{rotation:0},.4); });
""", [("whoosh-cinematic","@[world]",.35),("pop","@[forgotten]",.5)])

# ================================================================ SCENE 5
shot(5, 1, "#6fb8e0", lambda p: f"""
{sky('#6fb8e0','#fbe9c0')}{rays(p,1560,240,18,2200,'#fff3c4',.3)}
{S(f'<circle cx="1560" cy="240" r="110" fill="#f7c948" filter="url(#{p}-rough)"/>',1)}{pts(p,'drift',6,161,(0,W,150,380),sizes=(70,130),colors=('#ffffff',),sp=(20,60),a=20,shape='cloud',z=1)}
{city(p,800,162,['#e29a6a','#d9b46a','#7fb8a0','#c98aa0'],'#fff6d8',z=1)}{fl(p,'#8ac07a')}
{cast(A(p,'pet',PETER,300,1.15),A(p,'gwen',GWEN,520,1.12),A(p,'tony',TONY,750,1.15),A(p,'car',dict(SUE,suit='#b8232a',legs='#2a4a8a',boots='#b8232a',accent='#f2c230',arm='#2a4a8a',glove='#b8232a'),980,1.12),A(p,'cyc',CYC,1210,1.15),A(p,'emma',EMMA,1420,1.12),A(p,'str',STRANGE,1640,1.15),z=6)}
{pts(p,'fall',50,163,(0,W,-800,0),sizes=(10,20),colors=('#e0405c','#f7c948','#4a9ad9','#5fae6a','#ffffff'),sp=(110,200),a=40,L=1700,z=8)}
<div id="{p}-shade" class="layer" style="background:linear-gradient(#2a0a3acc,#5a0a2a99);z-index:9"></div>{cracks(f'{p}-ck',1560,240,10,620,'#3a0a2a',9,19,z=10)}
""", """
tl.set('#§-shade',{opacity:0},0); fadein('shade',@[disturbing]-.05,.25); draw('.§-ck',@[disturbing],.35); shake(@[disturbing],8,.3); fadeout('shade',@[universe],.4); fadeout('.§-ck',@[universe],.4); 
['pet','gwen','tony','car','cyc','emma','str'].forEach(function(n,i){ hop('#§-'+n,@[happy]+i*.07,70); hop('#§-'+n,@[heroes]+i*.07,50); arm(n,"L",@[happy]+i*.07,140,.3); arm(n,"R",@[happy]+i*.07,-140,.3); });
spin('#§-rays',20,'1560 240');
""", [("impact-bass-1","@[disturbing]",.5),("sparkle","@[happy]",.6)], noidle=['pet','gwen','tony','car','cyc','emma','str'])

shot(5, 1, "#2a3a6a", lambda p: f"""
{sky('#2a3a6a','#c98ab0')}{city(p,800,171,['#3a3a6a','#4a3a72','#2f3460'],'#ffe9a0',z=1,dens=.7)}{fl(p,'#4a2a4a')}
{S(f'<path filter="url(#{p}-rough)" d="M660 800 L1260 800 L1560 1090 L360 1090 Z" fill="#c4213a"/><g fill="#d9a820">{"".join(f"<circle cx={chr(34)}{x}{chr(34)} cy={chr(34)}{y}{chr(34)} r={chr(34)}13{chr(34)}/>" for x,y in ((640,800),(560,880),(1280,800),(1360,880)))}</g>',2)}
{T('PETER PARKER',960,185,600,'pp',p,bg='#f7c948',size=64,rot=-2)}
{cast(A(p,'pet',PETER,860,1.4),z=7)}{G(cast(A(p,'gwen',GWEN,1110,1.35)),7,f'{p}-gw')}{G(cast(A(p,'ben',BEN_,1410,1.35)),6,f'{p}-bn')}
{T('GWEN',1110,300,220,'t1',p,bg='#2f7a5a',color='#f4f1ea',size=42,rot=3)}{T('UNCLE BEN',1430,300,310,'t2',p,bg='#8a6a4a',color='#f4f1ea',size=42,rot=-3)}
{cast(A(p,'f1',dark(CIV1,'#1a1430'),190,1.1,y=960),A(p,'f2',dark(CIV2,'#1a1430'),400,1.05,y=970),A(p,'f3',dark(CIV3,'#1a1430'),1740,1.1,y=960),z=9)}
{"".join(burst(f'{p}-c{k}x',x,y,260,'#ffffff','#fff6d8',z=10,p=p) for k,(x,y) in enumerate(((230,560),(430,600),(1700,560))))}
{hearts(p,14,(840,1160,380,560),9,z=12,L=280)}
""", """
slide('pet',.05,0,700,.6); slam('pp',@[peter]+.15,6); arm("pet","L",@[celebrated],140,.3); arm("pet","L",@[married],0,.4);
for(var k=0;k<11;k++) boom('c'+(k%3)+'x',.35+k*.5); tl.set('.§-pt',{},0);
slide('gw',@[married]-.1,800,0,.6); pop('t1',@[gwen]); arm("gwen","L",@[gwen]+.2,72,.4); arm("pet","R",@[gwen]+.2,-72,.4);
slide('bn',@[alongside]-.1,800,0,.6); pop('t2',@[uncle]); hop('#§-ben',@[ben]+.3,46); arm("ben","R",@[ben]+.3,-140,.3);
""", [("pop","@[peter]",.5),("sparkle","@[married]",.5),("pop","@[gwen]",.6),("pop","@[uncle]",.6)])

shot(5, 1, "#6a4a32", lambda p: f"""
{sky('#7a5638','#d9b080')}{S("".join(f'<rect x="{x}" y="0" width="34" height="810" fill="#00000012"/>' for x in range(0,W,90)),1)}{fl(p,'#5a3a26')}
{S(f'<g filter="url(#{p}-rough)"><rect x="1010" y="440" width="380" height="380" fill="#8a3a2e"/><rect x="960" y="560" width="90" height="280" fill="#7a2e24"/><rect x="1350" y="560" width="90" height="280" fill="#7a2e24"/></g>',3)}
{cast(A(p,'old',OLDSTEVE,1200,1.42),z=7)}{S(f'<path d="M1346 640 Q1350 596 1386 600 Q1412 610 1396 640 M1376 604 L1376 884" stroke="#3a2418" stroke-width="15" fill="none"/>',8)}
{G(cast(A(p,'yng',STEVE,1200,1.42)),8,f'{p}-yw')}
{stage_shield(p,1660,330,110,4,f'{p}-sh')}
{photo(p,f'{p}-p1',290,330,270,290,mini(p,PEGGY,60,20,.7,'g')+'',-6,bg='#c9a88a')}{photo(p,f'{p}-p2',300,650,250,260,house_svg(p,130,110,1),5,bg='#a8c4a0')}
<div id="{p}-cal" style="position:absolute;left:500px;top:300px;width:380px;height:340px;z-index:9"><svg viewBox="0 0 380 340" width="380" height="340" style="overflow:visible"><rect filter="url(#{p}-rough)" width="380" height="340" fill="#f7f0de"/><rect width="380" height="80" fill="#a81f2c"/><rect x="70" y="-18" width="16" height="50" fill="#3a3f4a"/><rect x="294" y="-18" width="16" height="50" fill="#3a3f4a"/></svg>{"".join(f'<div class="{p}-yr" style="position:absolute;left:0;top:130px;width:380px;text-align:center;font-size:122px;line-height:1;color:#2b2228">{y}</div>' for y in range(1945,2006,5))}</div>
{flash(f'{p}-fl','#fff0c9')}{pts(p,'twinkle',24,181,(200,1700,160,760),sizes=(5,10),colors=('#fff0c9',),sp=(30,70),z=10)}
""", """
slide('cal',.1,0,-760,.6); var ys=gsap.utils.toArray('.§-yr'), Y0=.7, Y1=@[decades]+.2; tl.set(ys,{opacity:0},0); ys.forEach(function(el,i){ var t=i?Y0+(Y1-Y0)*i/(ys.length-1):0; tl.set(el,{opacity:1},t); if(i) tl.set(ys[i-1],{opacity:0},t); });
fadeout('yw',@[old]-.05,.3); flash('fl',@[old]-.05,.5); arm("old","R",.2,-14,.2); arm("old","L",@[living],110,.5); arm("old","L",@[lost],0,.6);
slide('p1',@[decades]-.3,-600,0,.6); slide('p2',@[decades],-600,0,.6); tl.fromTo('#§-sh',{rotation:0},{rotation:12,duration:1,yoyo:true,repeat:3,ease:'sine.inOut'},0);
""", [("whoosh-short",.3,.4),("sparkle","@[old]",.5)])

shot(5, 2, "#f0b48a", lambda p: f"""
{sky('#f3a88a','#fbe3b0')}{S(f'<circle cx="960" cy="560" r="240" fill="#ffe9a8" filter="url(#{p}-rough)"/>',0)}{mountains(p,'#8ab08a','#cfe3c0',810,191,300)}
{fl(p,'#7ab06a')}{S(tree(p,140,830,1.1)+tree(p,1800,830,1.2)+tree(p,330,815,.7)+tree(p,1600,812,.65),2)}
{cast(A(p,'wanda',MOM,960,1.4),A(p,'billy',BILLY,730,.82),A(p,'tommy',TOMMY,1190,.82),z=7)}
{S("".join(f'<g transform="translate({x},{y})"><rect x="-3" y="0" width="6" height="34" fill="#3f7a4a"/><circle r="15" fill="{c}"/><circle r="6" fill="#f7c948"/></g>' for x,y,c in ((200,880,'#e0405c'),(330,930,'#fff'),(480,890,'#e0405c'),(1450,900,'#fff'),(1600,880,'#e0405c'),(1740,930,'#fff'))),5)}
{hearts(p,14,(720,1200,420,640),11,z=11,L=300)}
{"".join(giftbox(p,x,870,s,c,z=8) for x,s,c in ((330,1.5,'#4a7ac9'),(540,1.2,'#c4213a'),(1400,1.2,'#7a3a9a'),(1610,1.5,'#d9822a')))}
{S("".join(f'<g class="{p}-star"><path d="M0 -44 L12 -14 L44 -12 L19 8 L28 40 L0 22 L-28 40 L-19 8 L-44 -12 L-12 -14 Z" fill="#f7c948" transform="translate({x},{y}) scale({s})" filter="url(#{p}-rough)"/></g>' for x,y,s in ((330,480,1.7),(540,350,1.3),(1400,350,1.3),(1610,480,1.7),(960,230,1.5))),10)}
""", """
arm("wanda","L",@[children]-.3,60,.4); arm("wanda","R",@[children]-.3,-60,.4); slide('billy',@[children]-.4,-900,0,.6); slide('tommy',@[children]-.3,900,0,.6); hop(['#§-billy','#§-tommy'],@[back],70,.12);
pop('.§-gift',@1,.1); gsap.utils.toArray('.§-star').forEach(function(el,i){ tl.fromTo(el,{y:380,opacity:0},{y:0,opacity:1,duration:.8,ease:'back.out(1.3)'},@[received]-.1+i*.13); }); hop('.§-gift',@[received]-.15,50,.13); bob('.§-star',20,.7,@[received]+1.4);
hop(['#§-billy','#§-tommy'],@[wanted],50,.1);
""", [("sparkle","@[children]",.5),("pop","@1",.5),("sparkle","@[received]",.5)])

shot(5, 3, "#2a1a2e", lambda p: f"""
{sky('#c98a5a','#f3dca8')}{city(p,800,162,['#b5784a','#a8885a','#6a9078'],'#fff6d8',z=1)}{fl(p,'#8a7a4a')}
<div id="{p}-dk" class="layer" style="background:linear-gradient(#0a0612ee,#3a0a1ae6);z-index:3"></div>
{cracks(f'{p}-ck',960,420,13,1000,'#ffe3a0',10,23,z=4)}
{G(cast(A(p,'sil',dark(WOLVIE,'#07040a'),960,1.7,y=930)),6,f'{p}-s1')}{G(cast(A(p,'wol',WOLVIE,960,1.7,y=930)),7,f'{p}-s2')}
{S(f'<g id="{p}-ey"><rect x="916" y="398" width="26" height="12" fill="#fff"/><rect x="980" y="398" width="26" height="12" fill="#fff"/></g>',8)}
{big('WOLVERINE',960,190,170,'#f2c230',f'{p}-nm',z=12,sh='#1f3c8f')}
{S("".join(f'<path class="{p}-sl" pathLength="1" d="M{1500-k*110} 150 L{1120-k*110} 1000" stroke="#f4f7fb" stroke-width="16" fill="none"/>' for k in range(3)),14)}
{flash(f'{p}-fl','#fff')}{pts(p,'rise',30,196,(0,W,800,1080),sizes=(6,14),colors=('#f7c948','#ff6a3a'),sp=(80,150),a=20,L=900,z=9)}
""", """
tl.set(['#§-dk','#§-s1','#§-s2','#§-ey'],{opacity:0},0); fadein('dk',@[threatens]-.6,.5); draw('.§-ck',@[threatens],.7); shake(@[threatens],12,.5); punch(@[illusion]-.1,1.07,.4);
fadein('s1',@1-.1,.3); tl.set('#§-ey',{opacity:1},@1+.35); 
var C=@2+.3; draw('.§-sl',C-.12,.12,.03); tl.to('.§-sl',{opacity:0,duration:.25},C+.15); flash('fl',C,.8); tl.set('#§-s2',{opacity:1},C); tl.set('#§-ey',{opacity:0},C); shake(C,20,.5); slam('nm',C+.1,10); arm("wol","L",C,55,.2); arm("wol","R",C,-55,.2);
""", [("impact-bass-1","@[threatens]",.7),("whoosh-short","@2+.25",.8),("impact-bass-2","@2+.35",1.0)])

# ================================================================ SCENE 6
shot(6, 1, "#1a2430", lambda p: f"""
{sky('#7fb0d0','#dfeaf0')}
{G(pts(p,'drift',9,201,(-100,W,150,1000),sizes=(90,170),colors=('#ffffff',),sp=(80,200),a=30,shape='cloud',z=1)+heli(p,960,520,1.45,f'{p}-hc',z=4),4,f'{p}-ext')}
{G(f'<div class="layer" style="background:#2a3444"></div>'+S("".join(f'<rect filter="url(#{p}-rough)" x="{x}" y="0" width="300" height="820" fill="#354154"/>' for x in range(-10,W,320))+f'<g filter="url(#{p}-rough)"><rect x="120" y="230" width="380" height="280" rx="40" fill="#1a2230"/><rect x="146" y="256" width="328" height="228" rx="28" fill="#9cc8e2"/></g><path d="M170 440 L300 330 L460 440 Z" fill="#fff" opacity=".7"/>',1)+fl(p,'#1a222e',800,3)+S(f'<g filter="url(#{p}-rough)"><rect x="640" y="770" width="660" height="60" fill="#8a94a4"/><rect x="640" y="720" width="660" height="60" fill="#cfd6e0"/><rect x="650" y="830" width="30" height="60" fill="#4a5464"/><rect x="1260" y="830" width="30" height="60" fill="#4a5464"/></g>',4)+"".join(f'<div class="{p}-al" style="position:absolute;left:{x-60}px;top:150px;width:120px;height:60px;background:#ff2a2a;border-radius:60px 60px 0 0;box-shadow:0 0 90px 40px #ff2a2aaa;z-index:5"></div>' for x in (700,1700))+f'<div id="{p}-red" class="layer" style="background:#ff2a2a;opacity:0;z-index:12"></div>'+cast(f'<div id="{p}-lie" style="position:absolute;left:0;top:0;width:{W}px;height:{H}px"><div style="position:absolute;inset:0;transform:rotate(-90deg);transform-origin:960px 700px">{A(p,"lo1",AGENT0,960,1.15,y=918)}</div></div>',A(p,'lo2',AGENT0,970,1.4),z=7)+big('!',1180,300,230,'#ff3b3b',f'{p}-ex',z=11)+T('WRONG?',1520,420,340,'wr',p,bg='#a81f2c',color='#f4f1ea',size=62,rot=5),6,f'{p}-int')}
""", """
gsap.utils.toArray('.§-fan').forEach(function(el,i){ tl.fromTo(el,{scaleX:1},{scaleX:.3,duration:.07,yoyo:true,repeat:60,ease:'none',transformOrigin:'50% 50%'},0); });
tl.set('#§-int',{opacity:0},0); tl.fromTo('#§-hc',{x:-420,y:40,scale:.8},{x:120,y:-10,scale:1.15,duration:@[immediately],ease:'none'},0); 
var I=@[helicarrier]-1.55; tl.set('#§-int',{opacity:0},0);
var E=@[immediately]-.1; tl.set('#§-int',{opacity:1},E); tl.set('#§-lo2',{opacity:0},0); tl.set('#§-lie',{opacity:0},E+.32); tl.set('#§-lo2',{opacity:1},E+.32); tl.fromTo('#§-lo2',{y:120,scaleY:.8},{y:0,scaleY:1,duration:.35,ease:'back.out(2)'},E+.32);
for(var k=0;E+k*.5<D-.5;k++){ tl.to('#§-red',{opacity:.24,duration:.2,ease:'sine.inOut'},E+k*.5); tl.to('#§-red',{opacity:0,duration:.25,ease:'sine.inOut'},E+k*.5+.22); }
pop('ex',E+.4); slam('wr',@[wrong],10); arm("lo2","L",@[realizes],130,.3); arm("lo2","R",@[wrong],-60,.3); tl.set('#§-wr',{},0);
""".replace("var I=@[helicarrier]-1.55; tl.set('#§-int',{opacity:0},0);\n",""), [("impact-bass-1","@[immediately]",.7),("pop","@[wrong]",.7)])

shot(6, 2, "#1a1420", lambda p: f"""
<div class="layer" style="z-index:1;clip-path:polygon(0 0,54% 0,46% 100%,0 100%)">{sky('#1d3a5a','#5a86a8')}{city(p,800,211,['#2a4a6a','#1f3a58'],'#cfe6ff',z=1)}{fl(p,'#24384c')}{earth(p,f'{p}-e1',420,360,150)}{cast(A(p,'s1',SPIDEY,300,.95),A(p,'s2',STEVE,520,1.0),z=5)}</div>
<div class="layer" style="z-index:1;clip-path:polygon(54% 0,100% 0,100% 100%,46% 100%)">{sky('#7a1022','#d98a3a')}{city(p,800,212,['#a3452a','#8a2a2a'],'#ffe9b0',spires=True,z=1)}{fl(p,'#5a2a1e')}{earth(p,f'{p}-e2',1500,360,150,sea='#a81f2c',land='#d9a820',glow='#ff3b5c')}{cast(A(p,'s3',PETER,1400,.95),A(p,'s4',KING,1620,1.0),z=5)}</div>
{S(f'<path id="{p}-zz" pathLength="1" d="M1037 0 L990 170 L1040 300 L950 480 L1000 640 L900 800 L930 920 L883 1080" stroke="#fff" stroke-width="14" fill="none"/>',6)}
{cast(A(p,'lo',AGENT0,960,1.55,y=900),z=8)}
{G("".join(f'<div class="{p}-q" style="position:absolute;left:{x}px;top:{y}px;font-size:{s}px;color:#f7c948;text-shadow:0 8px 0 #1a0a10;line-height:1">?</div>' for x,y,s in ((640,220,220),(1190,210,220),(180,420,150),(1660,420,150))),12)}
{pts(p,'swirl',30,213,(930,990,420,470),sizes=(8,16),colors=('#9fd0ff','#ff6a3a'),sp=(26,50),a=480,z=7)}
""", """
draw('zz',.05,.4); shake(.15,14,.4); arm("lo","L",@0,150,.35); arm("lo","R",@0,-150,.35); spin('#§-lo-none',0,'0 0');
tl.fromTo('#§-e1',{scale:.6},{scale:1.15,duration:.5,ease:'back.out(2)'},@[both]-.05); tl.fromTo('#§-e2',{scale:.6},{scale:1.15,duration:.5,ease:'back.out(2)'},@[both]+.15);
pop('.§-q',@1+.05,.12); arm("lo","L",@1,40,.3); arm("lo","R",@1,-40,.3); shake(@1+.1,8,.3);
""".replace(" spin('#§-lo-none',0,'0 0');",""), [("impact-bass-1",.15,.7),("pop","@1+.05",.7)])

shot(6, 2, "#1d1a2a", lambda p: f"""
{sky('#141222','#3f3458')}{pts(p,'twinkle',50,221,(0,W,0,760),sizes=(4,10),colors=('#f6efd8',),sp=(20,60),z=0)}{fl(p,'#12101c')}
{spot(p,960,620,'#e0d0ff',.13)}{cast(A(p,'lo',AGENT0,960,1.5),z=7)}
{"".join(photo(p,f'{p}-m{k}',x,y,250,270,inn,r,z=8,bg=c) for k,(x,y,inn,r,c) in enumerate([
 (260,360,'<rect width="300" height="300" fill="#4a5a4a"/><path d="M0 220 L300 180 L300 300 L0 300 Z" fill="#6a5a3a"/><path d="M90 60 L90 210 M60 110 L120 110" stroke="#2a1d16" stroke-width="14"/>',-7,'#4a5a4a'),
 (430,640,'<rect width="300" height="300" fill="#2a4a5a"/><rect x="90" y="30" width="120" height="230" rx="50" fill="#5dffa0" opacity=".5"/><rect x="120" y="80" width="60" height="150" fill="#1a2a2a"/>',5,'#2a4a5a'),
 (1660,360,'<rect width="300" height="300" fill="#c98a5a"/><circle cx="150" cy="110" r="70" fill="#e0402b"/><path d="M0 220 Q150 160 300 220 L300 300 L0 300 Z" fill="#7a3a2a"/>',7,'#c98a5a'),
 (1490,640,mini(p,dict(CIV1,suit="#4a3a2a"),50,10,.74,"y"),-5,'#a8b8c4')]))}
{T('WEAPON X',430,790,270,'wx',p,bg='#1d1d24',color='#5dffa0',size=40,rot=-3,z=9)}
{G("".join(f'<div class="{p}-q" style="position:absolute;left:{x}px;top:{y}px;font-size:100px;color:#8a7ab0;line-height:1">?</div>' for x,y in ((840,190),(1020,170),(930,120))),6)}
{S(f'<g id="{p}-star"><circle cx="960" cy="230" r="90" fill="#f7c948" opacity=".6" filter="url(#{p}-glow)"/><path d="M0 -44 L12 -14 L44 -12 L19 8 L28 40 L0 22 L-28 40 L-19 8 L-44 -12 L-12 -14 Z" fill="#fff0c9" transform="translate(960,230) scale(2)"/></g>',10)}
{flash(f'{p}-fl','#fff0c9')}{pts(p,'swirl',40,222,(930,990,380,430),sizes=(8,16),colors=('#f7c948','#fff0c9'),sp=(20,44),a=600,z=6)}
""", """
['m0','m1','m2','m3'].forEach(function(m,i){ fadein(m,@[recover]-.2+i*.3,.4); tl.to('#§-'+m,{y:i%2?16:-16,duration:1.1,yoyo:true,repeat:2,ease:'sine.inOut'},@[recover]+.3+i*.3); });
fadein('wx',@[mysterious]-.1,.3); pop('.§-q',.2,.15); fadeout('.§-q',@1-.1,.3);
tl.fromTo('#§-star',{opacity:0,y:-260},{opacity:1,y:0,duration:.8,ease:'power2.out'},@[wishes]-1.1); fadeout('wx',@[finally]-.1,.2);
var R=@[receives]; ['m0','m1','m2','m3'].forEach(function(m,i){ tl.to('#§-'+m,{x:[700,530,-700,-530][i],y:[40,-240,40,-240][i],scale:.05,opacity:0,duration:.55,ease:'power3.in'},R-.45+i*.08); }); flash('fl',R+.3,.8); shake(R+.3,12,.4); fadeout('star',R+.3,.2);
arm("lo","L",R-.3,100,.4); arm("lo","R",R-.3,-100,.4);
""", [("pop","@[recover]",.4),("sparkle","@[wishes]",.5),("whoosh","@[receives]",.5),("impact-bass-1","@[receives]+.3",.8)])

shot(6, 1, "#0a0f1c", lambda p: f"""
{sky('#0a0f1c','#2a1430')}{pts(p,'twinkle',60,231,(0,W,0,900),sizes=(4,10),colors=('#f6efd8',),sp=(20,60),z=0)}
{G(earth(p,f'{p}-e',960,470,300),4,f'{p}-ew')}{cracks(f'{p}-ck',960,470,12,330,'#0a0f1c',13,25,z=6)}
{T('THE REAL WORLD',960,190,620,'rw',p,bg='#2f6fa3',color='#f4f1ea',size=56,rot=-2)}
{G(cast(A(p,'h1',WANDA,1500,1.3,aura='#ff3b5c')),7,f'{p}-ww')}{G(cast(A(p,'lo',AGENT0,420,1.4)),7,f'{p}-lw')}
{G(f'<div style="position:absolute;left:560px;top:230px;width:800px;height:480px;{torn_bg(9,"#a81f2c",jag=.06)}"></div>',8,f'{p}-era')}
{pts(p,'swirl',40,232,(930,990,440,500),sizes=(8,18),colors=RED,sp=(26,50),a=500,z=7)}
""", """
slide('lw',.05,-600,0,.6); tl.set('#§-era',{opacity:0},0); slam('rw',@[world]-.1,6); arm("lo","R",.4,-80,.4);
draw('.§-ck',@[erased]-.35,.35); arm("h1","L",@[erased]-.5,86,.35); shake(@[erased],14,.4); to('#§-ew',@[erased],{opacity:.12,scale:.85,transformOrigin:'960px 470px'},.7);
fadein('ww',@[wanda]-.2,.25); fadeout('.§-ck',@[erased]+.1,.6);
""", [("impact-bass-2","@[erased]",.7)])

shot(6, 1, "#3a0a18", lambda p: f"""
{sky('#5a1020','#c4632f')}{rays(p,960,480,22,1500,'#f7c948',.12)}
{mbanner(p,300,110,220,560)}{mbanner(p,1620,110,220,560)}{S(emblem(960,400,250,p=p),2,sid=f'{p}-em')}{fl(p,'#2a0a12')}
{cracks(f'{p}-ck',960,400,16,1000,'#1a060c',14,27,z=4)}
{cast(A(p,'wol',WOLVIE,960,1.55,y=900),z=8)}
{S("".join(f'<path class="{p}-sl" pathLength="1" d="M{420+k*110} 150 L{900+k*110} 1000" stroke="#f4f7fb" stroke-width="16" fill="none"/>' for k in range(3)),14)}
{flash(f'{p}-fl','#fff')}{scrap(p,234,12,(300,1500,200,500),z=9,cols=('#a81f2c','#d9a820','#7a1022'))}
{pts(p,'rise',36,235,(0,W,850,1080),sizes=(7,16),colors=FIRE,sp=(110,200),a=24,L=950,z=10)}
""", """
slide('wol',.05,0,760,.6); spin('#§-rays',40,'960 480'); tl.set('.§-scrap',{opacity:0},0); arm("wol","L",@[one],62,.25); arm("wol","R",@[one],-62,.25);
var C=@[bringing]; draw('.§-sl',C-.1,.12,.03); tl.to('.§-sl',{opacity:0,duration:.25},C+.18); flash('fl',C,.6); draw('.§-ck',C+.05,.4); shake(C,22,.6);
gsap.utils.toArray('.§-scrap').forEach(function(el,i){ tl.set(el,{opacity:1},C+.1); tl.to(el,{y:900,rotation:(i%2?1:-1)*220,duration:1.2,ease:'power2.in'},C+.1+(i%5)*.07); });
to('#§-em',C+.25,{rotation:14,y:60,transformOrigin:'960px 400px'},.8,'bounce.out');
""", [("whoosh-short","@[one]",.5),("whoosh-short","@[bringing]",.8),("impact-bass-2","@[bringing]+.1",1.0)])

from shots_b import *
