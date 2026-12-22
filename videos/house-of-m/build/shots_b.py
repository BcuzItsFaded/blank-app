"""Shots for scenes 7-12."""
from props import *
from shots import shot, RED

# ================================================================ SCENE 7
shot(7, 1, "#1d2228", lambda p: f"""
{sky('#141a22','#4a4238')}{city(p,800,301,['#262b33','#1f242c'],'#d98a3a',z=1,dens=.15)}{far(S(f'<rect filter="url(#{p}-rough)" x="-40" y="330" width="620" height="500" fill="#4a3a34"/><rect filter="url(#{p}-rough)" x="1380" y="290" width="620" height="540" fill="#43352f"/>'+"".join(f'<rect x="{x}" y="{y}" width="60" height="26" fill="#5a463e"/>' for x,y in ((60,400),(180,470),(330,420),(440,560),(120,620),(1450,380),(1600,460),(1740,400),(1500,600),(1690,680))),2))}
{fl(p,'#23262b')}{T('HUMAN RESISTANCE',420,225,560,'gr',p,bg='#23262b',color='#e6b53a',size=46,rot=-4,z=4)}
{torch(p,250,700,s=1.3)}{torch(p,1690,690,s=1.3)}
<svg class="layer" width="{W}" height="{H}" style="z-index:3"><g filter="url(#{p}-rough)"><path d="M870 830 L880 730 L1050 730 L1060 830 Z" fill="#59616e"/></g></svg>
{cast(A(p,'c1',CIV1,470,1.05),A(p,'c2',CIV2,650,1.02),A(p,'c3',CIV3,1290,1.05),A(p,'c4',CIV2,1470,1.0),z=5,cid=f'{p}-mob')}
{cast(A(p,'luke',LUKECAGE,960,1.5),z=7)}{G(cast(A(p,'lo',AGENT0,560,1.32)),8,f'{p}-lw')}
{T('LUKE CAGE',960,190,430,'lc',p,bg='#e6b53a',size=58,rot=-2)}
{pts(p,'rise',26,302,(150,1780,600,1000),sizes=(5,12),colors=FIRE,sp=(70,130),a=20,L=700,z=9)}{mist(p,820,'#8a8f9a',5,5,z=9,op=.12)}
""", """
fadeout('lw',0,.01); tl.set('#§-lw',{opacity:1},.1); slide('lw',.1,-760,0,.9); slide('mob',@[human]-.2,0,460,.6); slam('gr',@[resistance],7); hop(['#§-c1','#§-c2','#§-c3','#§-c4'],@[resistance],40,.08);
slide('luke',@[luke]-.35,0,640,.5); shake(@[luke]+.1,14,.35); slam('lc',@[luke]+.1,6); arm("luke","L",@[cage],60,.25); arm("luke","R",@[cage],-60,.25);
""", [("whoosh-short","@[human]",.4),("impact-bass-2","@[luke]+.1",.8)])

shot(7, 1, "#2a2438", lambda p: f"""
{sky('#1a1628','#54406a')}{pts(p,'twinkle',40,311,(0,W,0,700),sizes=(4,9),colors=('#f6efd8',),sp=(20,60),z=0)}{fl(p,'#1f1a2c')}
{grave(p,960,850,1.75,'HAWKEYE',f'{p}-gr',z=4)}{cracks(f'{p}-ck',960,600,9,210,'#1a1628',10,31,z=5)}
{G(cast(A(p,'hk',HAWKEYE,960,1.5),bow(1100,400,1.0)),7,f'{p}-hw')}{burst(f'{p}-bm',960,640,1000,'#e6d0ff','#8a4ad0',z=6,p=p)}
{T('DIED',1420,330,300,'dd',p,bg='#141210',color='#c9ced6',size=74,rot=6)}{T('ALIVE',480,330,340,'al',p,bg='#6a3a9a',color='#f4f1ea',size=74,rot=-6)}
{flash(f'{p}-fl','#e6d0ff')}{mist(p,780,'#b9a6e0',6,6,z=5,op=.2)}
{"".join(f'<div class="{p}-arw" style="position:absolute;left:0;top:{y}px;width:220px;height:20px;z-index:9"><svg width="220" height="20" viewBox="0 0 220 20"><rect x="10" y="8" width="190" height="5" fill="#6b4b2e"/><path d="M196 0 L220 10 L196 20 Z" fill="#c9ced6"/><path d="M0 0 L24 10 L0 20 Z" fill="#8a4ad0"/></svg></div>' for y in (300,470,620))}
""", """
tl.set('#§-hw',{opacity:0},0); slide('gr',.05,0,560,.5); slam('dd',@[died],8); var B=@[hawkeye];
draw('.§-ck',B-.3,.25); boom('bm',B); flash('fl',B,.7); shake(B,18,.5); tl.set('#§-hw',{opacity:1},B); tl.fromTo('#§-hk',{y:220},{y:0,duration:.4,ease:'back.out(1.8)'},B);
to('#§-gr',B+.05,{y:80,scaleY:.8,opacity:.5},.5); slam('al',B+.45,6); arm("hk","R",B+.5,-78,.3);
gsap.utils.toArray('.§-arw').forEach(function(el,i){ tl.fromTo(el,{x:-260},{x:2300,duration:.55,ease:'none'},B+.9+i*.28); });
to('#§-dd',@[reality]-.2,{opacity:.55,scale:.9},.4);
""", [("impact-bass-1","@[hawkeye]",.9),("whoosh-short","@[hawkeye]+.95",.5),("impact-bass-1","@[died]",.5)])

shot(7, 2, "#16242e", lambda p: f"""
{sky('#101c28','#2f6a6a')}{rays(p,960,560,20,1500,'#c9ffe9',.12)}{fl(p,'#122028')}
{spot(p,960,760,'#d6ffe6',.16,sid=f'{p}-sp')}
{S("".join(f'<circle class="{p}-ring" cx="960" cy="600" r="{r}" fill="none" stroke="#9fffd6" stroke-width="10"/>' for r in (200,200,200,200)),4)}
{cast(A(p,'lay',LAYLA,960,1.25),z=8)}
{T('LAYLA MILLER',960,190,560,'lm',p,bg='#4a8a6a',color='#f4f1ea',size=60,rot=-2)}
{G(cast(A(p,'luke',LUKECAGE,330,1.25),A(p,'lo',AGENT0,560,1.2)),6,f'{p}-l')}{G(cast(A(p,'hk',HAWKEYE,1380,1.2),A(p,'cyc',CYC,1610,1.25)),6,f'{p}-r')}
{"".join(photo(p,f'{p}-m{k}',x,y,190,200,inn,r,z=9,bg=c) for k,(x,y,inn,r,c) in enumerate([(330,250,mini(p,SPIDEY,70,16,.72,"a"),-6,'#7fb8e0'),(600,330,mini(p,STEVE,70,16,.72,"b"),6,'#9ac0e0'),(1330,330,mini(p,IRONMAN,70,16,.72,"c"),-5,'#e2b27a'),(1600,250,mini(p,LOGAN,70,16,.72,"d"),7,'#a0c0a0')]))}
{pts(p,'swirl',44,321,(930,990,560,620),sizes=(8,18),colors=('#9fffd6','#ffffff','#5dc8a8'),sp=(20,44),a=640,z=7)}{flash(f'{p}-fl','#d6ffe6')}
""", """
slide('l',.1,-760,0,.8); slide('r',.25,760,0,.8); tl.set('#§-sp',{opacity:0},0); fadein('sp',@[mysterious]-.1,.4); slide('lay',@[mysterious]-.1,0,560,.7); slam('lm',@[layla],6); spin('#§-rays',40,'960 560');
gsap.utils.toArray('.§-ring').forEach(function(el,i){ tl.set(el,{opacity:0},0); for(var k=0;@1+k*1.6+i*.4<D-1.2;k++) tl.fromTo(el,{scale:.4,opacity:.9,svgOrigin:'960 600'},{scale:4.6,opacity:0,svgOrigin:'960 600',duration:1.5,ease:'power1.out',immediateRender:false},@1+k*1.6+i*.4); });
arm("lay","L",@[ability],112,.5); arm("lay","R",@[ability],-112,.5); flash('fl',@[restore],.6); to('#§-lay',@[extraordinary],{y:-60},1.2,'sine.inOut');
['m0','m1','m2','m3'].forEach(function(m,i){ pop(m,@[memories]-.15+i*.17); }); hop(['#§-luke','#§-lo','#§-hk','#§-cyc'],@[original],36,.1);
""", [("sparkle","@[layla]",.6),("sparkle","@[restore]",.6),("pop","@[memories]",.5)])

shot(7, 1, "#26282e", lambda p: f"""
{sky('#1d1f26','#565a66')}{city(p,800,331,['#33363f','#2b2e36'],'#8a8f9a',z=1,dens=.25)}{fl(p,'#22242b')}
{G("".join(cast(A(p,f'g{k}',l,x,1.2)) for k,(x,l) in enumerate([(260,PETER),(540,dict(TONY)),(820,CYC),(1100,EMMA),(1380,THOR),(1660,AGENT0)])),5,f'{p}-gray',st='filter:grayscale(1) brightness(.62)')}
{"".join(G(cast(A(p,f'n{k}',l,x,1.28)),7,f'{p}-n{k}w') for k,(x,l) in enumerate([(260,SPIDEY),(540,IRONMAN),(820,CYC),(1100,EMMA),(1380,THOR),(1660,WOLVIE)]))}
{"".join(burst(f'{p}-b{k}',x,620,460,'#e6fff4','#5dffc0',z=8,p=p) for k,x in enumerate((260,540,820,1100,1380,1660)))}
{pts(p,'rise',40,332,(0,W,820,1060),sizes=(7,15),colors=('#9fffd6','#ffffff'),sp=(100,190),a=22,L=900,z=9)}{flash(f'{p}-fl','#d6ffe6')}
""", """
var t0=.35, st=(@[everything]-t0)/6; for(var k=0;k<6;k++){ var t=t0+k*st; tl.set('#§-n'+k+'w',{opacity:0},0); tl.set('#§-n'+k+'w',{opacity:1},t); tl.set('#§-g'+k,{opacity:0},t); boom('b'+k,t); hop('#§-n'+k,t,44); }
flash('fl',@[everything],.5); shake(@[everything],10,.4); hop(['#§-n0','#§-n1','#§-n2','#§-n3','#§-n4','#§-n5'],@[everything],50,.04);
""", [("pop",.35,.6),("pop","@[one#2]",.6),("pop","@[heroes]",.6),("pop","@[remembering]",.6),("impact-bass-1","@[everything]",.6)])

shot(7, 2, "#141a2e", lambda p: f"""
{sky('#0d1222','#33406a')}{city(p,800,341,['#121a30','#0e1528'],None,z=1)}{fl(p,'#0c1120')}{spot(p,960,620,'#9fb8f0',.14)}
{pts(p,'fall',70,342,(0,W,-900,0),sizes=(3,6),colors=('#7f9dd0',),sp=(900,1300),a=2,L=1900,shape='flake',z=9)}
{G(cast(A(p,'gwen',GWEN,590,1.3)),6,f'{p}-gw')}{G(cast(A(p,'ben',BEN_,1330,1.3)),6,f'{p}-bn')}
{cast(A(p,'spi',SPIDEY,960,1.4),z=7)}
{photo(p,f'{p}-pL',960,330,440,280,'<rect width="400" height="260" fill="#e2b27a"/>'+mini(p,GWEN,40,20,.6,"q1")+mini(p,PETER,140,16,.62,"q2")+mini(p,BEN_,250,20,.6,"q3"),0,z=11,vb='0 0 400 240')}
{T('GWEN',360,360,230,'t1',p,bg='#2f7a5a',color='#f4f1ea',size=44,rot=-5)}{T('UNCLE BEN',1560,360,330,'t2',p,bg='#8a6a4a',color='#f4f1ea',size=44,rot=5)}
{cracks(f'{p}-ck',960,320,9,220,'#0d1222',8,35,z=12)}
{pts(p,'rise',24,343,(480,700,500,880),sizes=(8,18),colors=('#f3d57a','#2f7a5a','#f4f1ea'),sp=(70,130),a=30,L=700,z=8)}{pts(p,'rise',24,344,(1220,1440,500,880),sizes=(8,18),colors=('#8a6a4a','#e4e1da'),sp=(70,130),a=30,L=700,z=8)}
""", """
tl.set('.§-pt',{},0); slide('pL',.05,0,-520,.6); arm("spi","L",.3,165,.4); arm("spi","R",.3,-165,.4); arm("spi","L",@[devastating],20,.4); arm("spi","R",@[devastating],-20,.4); cower('#§-spi',@[devastating]);
draw('.§-ck',@[devastating],.3); shake(@[devastating],14,.4); arm("gwen","R",@1,-70,.5); arm("ben","L",@1,70,.5); arm("spi","L",@[losing],82,.5); arm("spi","R",@[losing],-82,.5);
pop('t1',@[gwen]); pop('t2',@[uncle]); to('#§-gw',@[gwen]+.2,{opacity:0,x:-150,y:-60},1.7,'power1.in'); fadeout('t1',@[gwen]+1.2,.6); to('#§-bn',@[uncle]+.2,{opacity:0,x:150,y:-60},1.7,'power1.in'); fadeout('t2',@[uncle]+1.2,.6);
to('#§-pL',@[dreamed]-.1,{y:760,rotation:22,opacity:0},1.0,'power2.in'); fadeout('.§-ck',@[dreamed]-.1,.1); cower('#§-spi',@[dreamed]);
""".replace("tl.set('.§-pt',{},0); ",""), [("impact-bass-2","@[devastating]",.7),("whoosh-cinematic","@[uncle]+1",.35)])

# ================================================================ SCENE 8
shot(8, 2, "#4a3626", lambda p: f"""
{sky('#5a4230','#8a6a4a')}{S(f'<rect filter="url(#{p}-rough)" x="180" y="170" width="1560" height="650" fill="#b58a5a"/><rect x="180" y="170" width="1560" height="650" fill="none" stroke="#4a2f1e" stroke-width="26"/>',1)}{fl(p,'#3a281c',860)}
{S(f'<g stroke="#d1232a" stroke-width="7" fill="none"><path class="{p}-str" pathLength="1" d="M960 470 L420 330"/><path class="{p}-str" pathLength="1" d="M960 470 L400 660"/><path class="{p}-str" pathLength="1" d="M960 470 L1520 330"/><path class="{p}-str" pathLength="1" d="M960 470 L1530 660"/></g>',10)}
{photo(p,f'{p}-mag',960,480,360,400,mini(p,MAGNETO,36,10,.76,'m')+'',-2,z=9,bg='#7a3a4a',vb='0 0 220 260')}
{photo(p,f'{p}-e0',420,340,270,240,'<rect width="300" height="240" fill="#e2c98a"/>'+emblem(150,120,80,p=p),-6,z=8,vb='0 0 300 240')}
{photo(p,f'{p}-e1',400,660,270,240,earth(p,p+'-ee',0,0,1).split('<svg')[0]*0+'<rect width="300" height="240" fill="#1a1430"/><circle cx="150" cy="120" r="82" fill="#a81f2c"/><path d="M100 90 Q150 50 170 100 Q150 140 100 90 M160 140 Q210 120 200 170 Q170 190 160 140" fill="#d9a820"/>',5,z=8,vb='0 0 300 240')}
{photo(p,f'{p}-e2',1520,340,270,240,'<rect width="300" height="240" fill="#a07a4a"/>'+mini(p,CYC,40,40,.5,'a')+mini(p,EMMA,110,40,.5,'b')+mini(p,STORM,180,40,.5,'c'),6,z=8,vb='0 0 300 240')}
{photo(p,f'{p}-e3',1530,660,270,240,f'<rect width="300" height="240" fill="#5a1622"/><g transform="translate(96,20) scale(.27)"><path d="M60 640 L60 120 L130 30 L210 80 L290 30 L360 120 L360 640 Z" fill="#d9a820"/></g>',-5,z=8,vb='0 0 300 240')}
{T('SUSPECT #1',960,690,420,'su',p,bg='#a81f2c',color='#f4f1ea',size=54,rot=-4)}
{S(f'<circle id="{p}-circ" pathLength="1" cx="960" cy="455" r="150" fill="none" stroke="#ff2a2a" stroke-width="12"/>',11)}
""", """
slam('mag',.25,8); draw('circ',@[magneto],.45); slam('su',@[responsible],10);
['e0','e1','e2','e3'].forEach(function(e,i){ var t=@1+.1+i*.55; pop(e,t); }); draw('.§-str',@1+.4,.35,.55); punch(@[everything]-.1,1.06,.5);
""", [("impact-bass-1",.25,.6),("impact-bass-2","@[responsible]",.8),("pop","@1+.15",.5),("pop","@1+.7",.5),("pop","@1+1.25",.5),("pop","@1+1.8",.5)])

shot(8, 3, "#3a0a18", lambda p: f"""
{sky('#1f0610','#8a1f2a')}{rays(p,960,480,20,1500,'#d9a820',.12)}{fl(p,'#1a060c')}
{S(f'<g filter="url(#{p}-rough)"><rect x="640" y="780" width="640" height="70" fill="#8a7a5a"/><rect x="700" y="730" width="520" height="60" fill="#a8956a"/></g>',2)}
{cast(A(p,'mag',dict(dark(MAGNETO,'#b8a26a'),mask='magneto'),960,1.55,y=740),z=4)}
{T('MUTANT SUPREMACY',960,250,820,'t1',p,bg='#a81f2c',color='#f7e6b0',size=78,rot=-3)}{T('POLITICAL DOMINANCE',960,430,900,'t2',p,bg='#d9a820',size=76,rot=2)}{T('A POWERFUL DYNASTY',960,610,860,'t3',p,bg='#5f2c80',color='#f7e6b0',size=76,rot=-2)}
{cast(A(p,'wanda',WANDA,150,1.15),A(p,'pie',PIETRO,350,1.15),A(p,'pol',POLARIS,1690,1.15),z=7,cid=f'{p}-fam')}
{pts(p,'rise',34,361,(0,W,850,1080),sizes=(8,18),colors=('#f7c948','#ff6a3a'),sp=(90,170),a=22,L=900,z=8)}
""", """
spin('#§-rays',30,'960 480'); slam('t1',@0+.3,18); slam('t2',@1+.3,18); slam('t3',@[dynasty],18); slide('fam',@2+.1,0,520,.6); hop(['#§-wanda','#§-pie','#§-pol'],@[family],34,.08);
""", [("impact-bass-2","@0+.3",.8),("impact-bass-2","@1+.3",.8),("impact-bass-2","@[dynasty]",.8)])

shot(8, 1, "#1a1a3a", lambda p: f"""
{sky('#10122e','#6a2a4a')}{pts(p,'twinkle',30,371,(0,W,0,500),sizes=(4,9),colors=('#f6efd8',),sp=(20,60),z=0)}{palace(p,960,810,1.15)}{fl(p,'#3a2a3a')}
{"".join(burst(f'{p}-fw{k}',x,y,s,c1,c2,z=2,p=p) for k,(x,y,s,c1,c2) in enumerate(((330,300,340,'#f7c948','#ff3b5c'),(1580,280,380,'#9fd0ff','#c98aff'),(1300,200,260,'#fff0c9','#5dffa0'),(560,220,280,'#ffd3dc','#f08a24'))))}
{mbanner(p,150,130,150,330)}{mbanner(p,1770,130,150,330)}
{G(sentinel(p,f'{p}-s1',1560,900,.78,z=4)+sentinel(p,f'{p}-s2',1790,880,.66,z=3),4,f'{p}-sen')}
{cast(A(p,'mag',MAGNETO,1190,1.2),A(p,'gd',dict(dark(CIV1,'#7a1022'),mask='eyes',skin='#e9b48a'),1370,1.1),z=6,cid=f'{p}-def')}
{cast(A(p,'luke',LUKECAGE,170,1.15),A(p,'spi',SPIDEY,340,1.05),A(p,'iron',IRONMAN,520,1.15),A(p,'wol',WOLVIE,720,1.2),A(p,'hk',HAWKEYE,60,1.05),z=7,cid=f'{p}-atk')}
{beam(f'{p}-bm',590,630,640,-8,'#7fe0ff',26,z=8)}{beam(f'{p}-ey',1330,430,820,160,'#ffe04a',20,z=8)}
{burst(f'{p}-x0',1200,620,460,p=p)}{burst(f'{p}-x1',820,800,520,p=p)}{burst(f'{p}-x2',1560,560,620,p=p)}{burst(f'{p}-x3',400,820,480,p=p)}
{scrap(p,372,10,(700,1700,450,760),z=9)}{fire_row(p,1090,n=16,h=190,seed=6,z=9)}
{pts(p,'rise',36,373,(0,W,820,1080),sizes=(7,16),colors=FIRE,sp=(130,250),a=26,L=950,z=10)}{flash(f'{p}-fl','#ffe3a0')}
""", """
tl.set(['.§-bm-in','.§-ey-in'],{scaleX:0,transformOrigin:'0 50%'},0); tl.set('.§-scrap',{opacity:0},0);
for(var k=0;k<7;k++) boom('fw'+(k%4),.2+k*.6);
slide('atk',.05,-1300,0,.9); ['luke','spi','iron','wol','hk'].forEach(function(n,i){ bob(n,26,.22,.05+i*.05); }); slide('sen',.4,0,800,.9);
var A0=@[launches]+.1; to('#§-atk',A0,{x:150},.8,'power2.out'); arm("iron","R",A0-.1,-90,.2); tl.to('.§-bm-in',{scaleX:1,duration:.14},A0+.1); tl.to('.§-bm-in',{opacity:0,duration:.2},A0+.55); boom('x0',A0+.2); shake(A0+.2,16,.4); flash('fl',A0+.2,.5);
tl.fromTo('#§-mag',{x:0,rotation:0},{x:60,rotation:8,duration:.3},A0+.2); arm("mag","L",A0+.6,95,.3); arm("mag","R",A0+.6,-95,.3);
gsap.utils.toArray('.§-scrap').forEach(function(el,i){ tl.set(el,{opacity:1},A0+.7); tl.fromTo(el,{x:0,y:200},{x:-500-i*40,y:-60+i*20,rotation:300,duration:1.2,ease:'power1.in',immediateRender:false},A0+.7+i*.06); });
tl.to('.§-ey-in',{scaleX:1,duration:.12},@[genosha]); boom('x1',@[genosha]+.1); shake(@[genosha]+.1,18,.4); tl.to('.§-ey-in',{opacity:0,duration:.2},@[genosha]+.45);
boom('x2',@[royal]); boom('x3',@[celebration]); shake(@[celebration],16,.4); arm("wol","L",@[royal],70,.2); arm("wol","R",@[royal],-70,.2); hop('#§-wol',@[royal],150);
""", [("whoosh",.2,.5),("impact-bass-2","@[launches]+.3",.8),("impact-bass-1","@[genosha]+.1",.8),("impact-bass-2","@[royal]",.6),("impact-bass-1","@[celebration]",.8)])

shot(8, 3, "#8ab07a", lambda p: f"""
{sky('#f0a87a','#fbe3b0')}{S(f'<circle cx="1400" cy="470" r="170" fill="#ffe9a8" filter="url(#{p}-rough)"/>',0)}{palace(p,1500,810,.55,z=1)}{fl(p,'#7ab06a')}
{S(tree(p,140,830,1.25)+tree(p,1840,830,1.2)+tree(p,420,815,.7),2)}
{burst(f'{p}-d0',1560,520,200,p=p,z=2)}{burst(f'{p}-d1',1400,560,170,p=p,z=2)}
{portal(p,f'{p}-po',400,600,270,'#f7a234','#d9622a',z=3,inner='#3a1a0a')}
{G(cast(A(p,'str',STRANGE,400,1.42)),7,f'{p}-sw')}
{cast(A(p,'wanda',MOM,1240,1.35),z=7)}{G(cast(A(p,'billy',BILLY,1050,.82)),8,f'{p}-k1')}{G(cast(A(p,'tommy',TOMMY,1450,.82)),8,f'{p}-k2')}
{T('DOCTOR STRANGE',440,215,560,'ds',p,bg='#1f3c6b',color='#f7c948',size=50,rot=-3)}
<div id="{p}-ball" style="position:absolute;left:1070px;top:640px;width:56px;height:56px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#ff8a9a,#c4213a);z-index:9"></div>
{G(f'<div class="layer" style="background:linear-gradient(#10081ee0,#4a0a22d0)"></div>',4,f'{p}-dk')}
{big('?',760,250,260,'#f7c948',f'{p}-q',z=12)}{big('?',900,380,170,'#f3e7c9',f'{p}-q2',z=12)}
{cracks(f'{p}-ck',1240,560,12,900,'#ff3b5c',9,37,z=5)}{flash(f'{p}-fl','#ff9fb0')}
{hearts(p,8,(1080,1420,380,560),13,z=10,L=240)}
""", """
tl.set(['#§-dk'],{opacity:0},0); tl.set('#§-sw',{opacity:0},0); for(var k=0;k<5;k++) boom('d'+(k%2),.2+k*.55);
for(var k=0;k<9;k++){ tl.fromTo('#§-ball',{x:k%2?350:0},{x:k%2?0:350,duration:.55,ease:'none',immediateRender:k===0},.1+k*.6); tl.fromTo('#§-ball',{y:0},{y:-150,duration:.275,yoyo:true,repeat:1,ease:'power2.out',immediateRender:false},.1+k*.6); hop(k%2?'#§-tommy':'#§-billy',.02+k*.6,30); }
var P=@[doctor]-.35; tl.fromTo('#§-po',{scale:0,opacity:0},{scale:1,opacity:1,duration:.5,ease:'back.out(1.8)'},P); tl.fromTo('#§-po-spin',{rotation:0,svgOrigin:'0 0'},{rotation:420,duration:D,ease:'none'},0); tl.set('#§-sw',{opacity:1},P+.3); tl.fromTo('#§-str',{scale:.4},{scale:1,duration:.4,ease:'back.out(1.6)'},P+.3); slam('ds',@[strange]+.1,5); arm("str","R",@[discovers],-75,.35);
fadeout('ds',@1-.1,.3); pop('q',@[questioning]); pop('q2',@[questioning]+.35); to('#§-sw',@1,{x:260},.8); arm("wanda","L",@[really],30,.4); cower('#§-wanda',@[happened]); fadeout(['#§-q','#§-q2'].join(','),@2-.1,.2);
var C=@[truth]; fadein('dk',C,.3); draw('.§-ck',C+.1,.6); flash('fl',C,.6); shake(C,16,.6); [0,1,2,3,4,5].forEach(function(k){ tl.set(['#§-k1','#§-k2'],{opacity:k%2?1:.15},C+.1+k*.13); }); fadeout('ball',C,.1); to('#§-k1',@[changes],{opacity:.25},.3); to('#§-k2',@[changes],{opacity:.25},.3);
""".replace("['#§-q','#§-q2'].join(',')","'#§-q,#§-q2'"), [("sparkle","@[doctor]",.5),("pop","@[questioning]",.6),("impact-bass-2","@[truth]",.9)])

# ================================================================ SCENE 9
shot(9, 1, "#1a1420", lambda p: f"""
{sky('#0f0c16','#3a2a4a')}{fl(p,'#0c0a12')}{spot(p,960,700,'#e6d6ff',.18)}
{cast(A(p,'mag',MAGNETO,960,1.36),z=7)}
{T('MASTERMIND',960,190,560,'mm',p,bg='#a81f2c',color='#f4f1ea',size=64,rot=-3,z=9)}
{S(f'<g stroke="#ff2a2a" stroke-width="30"><path class="{p}-x" pathLength="1" d="M660 165 L1260 325"/><path class="{p}-x" pathLength="1" d="M1260 165 L660 325"/></g>',10)}
{big('NOT HIM',960,620,190,'#f3e7c9',f'{p}-nh',z=12)}
{pts(p,'twinkle',30,401,(100,1800,160,780),sizes=(4,9),colors=('#c9b8e6',),sp=(20,50),z=3)}
""", """
pop('mm',.2); draw('.§-x',@[never],.2,.16); shake(@[never],14,.35); slam('nh',@[reality]-.2,14); arm("mag","L",@[never],70,.4); arm("mag","R",@[never],-70,.4);
""", [("whoosh-short","@[never]",.5),("impact-bass-2","@[reality]-.2",.8)])

shot(9, 2, "#0a0c14", lambda p: f"""
{sky('#06070c','#1a2236')}{fl(p,'#080a10')}
{cast(A(p,'wanda',WANDA,560,1.3),z=5)}
{G(cast(A(p,'sil',dark(PIETRO,'#030408'),1080,1.55)),6,f'{p}-s1')}
{G(sky('#24466e','#7fa8d0')+rays(p,1080,520,22,1600,'#dff0ff',.2)+fl(p,'#1f3450')+cast(A(p,'pie',PIETRO,1080,1.65,y=900),z=7),5,f'{p}-rev')}
{G(cast(A(p,'wan2',WANDA,560,1.3)),8,f'{p}-w2')}
{big('?',1080,250,250,'#c9ced6',f'{p}-q',z=9)}
{T('HER OWN BROTHER',560,240,600,'br',p,bg='#141210',color='#f3e7c9',size=50,rot=-3,z=12)}
{big('QUICKSILVER',960,175,170,'#f4f7fb',f'{p}-nm',z=13,sh='#1f3450')}
{S(f'<path class="{p}-bolt" pathLength="1" d="M1500 -20 L1360 260 L1450 280 L1240 560 L1330 580 L1120 900" stroke="#dff0ff" stroke-width="22" fill="none"/><path class="{p}-bolt" pathLength="1" d="M640 -20 L760 240 L690 260 L880 520 L810 540 L1020 860" stroke="#dff0ff" stroke-width="16" fill="none"/>',10)}
{streaks(p,411,12,200,860,'#dff0ff',z=6)}{flash(f'{p}-fl','#dff0ff')}
""", """
tl.set(['#§-rev','#§-w2','.§-streak'],{opacity:0},0); pop('q',.4); slam('br',@[own]-.1,8);
var R=@1+.12; draw('.§-bolt',R-.12,.12,.04); tl.to('.§-bolt',{opacity:0,duration:.3},R+.2); flash('fl',R,.9); tl.set(['#§-rev','#§-w2'],{opacity:1},R); tl.set(['#§-s1','#§-q','#§-br'],{opacity:0},R); shake(R,26,.6); slam('nm',R+.08,8);
gsap.utils.toArray('.§-streak').forEach(function(el,i){ tl.set(el,{opacity:.7},R); tl.fromTo(el,{x:-1400},{x:2300,duration:.45,ease:'none'},R+i*.05); });
""", [("impact-bass-1","@[own]",.5),("impact-bass-2","@1+.12",1.0),("whoosh","@1+.2",.6)])

shot(9, 2, "#6a5a42", lambda p: f"""
{sky('#4a3e30','#b59a6a')}{S(f'<g filter="url(#{p}-rough)"><path d="M200 700 L200 380 L260 340 L300 400 L300 700 Z M1600 700 L1600 330 L1690 370 L1690 700 Z" fill="#5a4c38"/></g>',1,'FARCLS')}{fl(p,'#4a3e2c')}
{G(cast(A(p,'a1',dark(STEVE,'#1f1810'),150,1.05),A(p,'a2',dark(IRONMAN,'#1f1810'),320,1.05),A(p,'a3',dark(CYC,'#1f1810'),1600,1.05),A(p,'a4',dark(WOLVIE,'#1f1810'),1770,1.05)),4,f'{p}-thr')}
{cast(A(p,'wanda',MOM,860,1.3),A(p,'pie',PIETRO,1120,1.38),z=7)}
{bubble(p,f'{p}-bub',980,262,900,214,f'<g transform="translate(450,107) scale(.95)"><circle r="96" fill="#f7c948" opacity=".5"/><circle r="80" fill="#4a9ad9"/><path d="M-50 -30 Q-10 -66 14 -24 Q-10 10 -50 -30 M10 14 Q60 -6 56 44 Q20 60 10 14" fill="#5fae6a"/></g>'+mini(p,SPIDEY,120,28,.42,'b1')+mini(p,GWEN,200,28,.42,'b2')+mini(p,STEVE,620,28,.42,'b3')+mini(p,BILLY,700,64,.32,'b4')+mini(p,TOMMY,760,64,.32,'b5'),tail=1)}
{S(f'<ellipse id="{p}-dome" cx="990" cy="640" rx="430" ry="330" fill="#7fd0ff" fill-opacity=".16" stroke="#cfeaff" stroke-width="10"/>',8)}
{hearts(p,10,(760,1240,500,700),17,z=9,L=300)}{pts(p,'twinkle',30,421,(100,1800,160,780),sizes=(5,11),colors=('#fff0c9',),sp=(30,70),z=3)}
""", """
slide('thr',@[avengers]-.3,0,620,.7); arm("pie","L",@[pietro],72,.4); to('#§-pie',@[persuaded]-.1,{x:-60,rotation:-5},.5); cower('#§-wanda',@[kill],@[persuaded]);
pop('bub',@[create]-.1); hop('#§-bub',@[happy],16); to('#§-thr',@[happy],{y:140,opacity:.35},.8);
tl.fromTo('#§-dome',{scale:0,opacity:0,svgOrigin:'990 640'},{scale:1,opacity:1,svgOrigin:'990 640',duration:.6,ease:'back.out(1.5)'},@1+.2); fadeout('bub',@1,.25); arm("wanda","L",@[hurt],40,.5);
""", [("impact-bass-1","@[kill]",.6),("pop","@[create]",.6),("sparkle","@1+.2",.5)])

shot(9, 2, "#141a2c", lambda p: f"""
{sky('#0c1020','#3a4a7a')}{rays(p,960,240,16,1500,'#7fa3c9',.1)}{fl(p,'#0e1222')}
{G(cast(actor(p,'pie',PIETRO,960,850,1.8)),3,f'{p}-pw')}
{S("".join(f'<path class="{p}-st" pathLength="1" d="M{700 if x<960 else 1220} 292 L{x} {560}" stroke="#e6ecf4" stroke-width="4" fill="none"/>' for x in (250,470,690,1230,1450,1670)),6,sid=f'{p}-sts')}
{G("".join(cast(A(p,f'h{k}',l,x,.92)) for k,(x,l) in enumerate([(250,PETER),(470,GWEN),(690,OLDSTEVE),(1230,TONY),(1450,CYC),(1670,EMMA)])),7,f'{p}-pup')}
{"".join(giftbox(p,x,900,.8,c,z=8).replace(f'{p}-gift',f'{p}-gift') for x,c in ((360,'#c4213a'),(580,'#4a7ac9'),(1340,'#7a3a9a'),(1560,'#d9822a')))}
{T('GREATEST DESIRES',960,640,460,'gd',p,bg='#d9a820',size=38,rot=-2,z=9)}{T('MANIPULATED',960,620,620,'mp',p,bg='#a81f2c',color='#f4f1ea',size=76,rot=-3,z=12)}
{earth(p,f'{p}-e',960,560,150,z=5)}
""", """
tl.set(['#§-sts','#§-e'],{opacity:0},0); slide('pw',.05,0,-500,.8); arm("pie","L",@[giving],128,.5); arm("pie","R",@[giving],-128,.5); slide('pup',.3,0,460,.7); pop('.§-gift',@[desires]-.2,.09); pop('gd',@[greatest]); fadeout('gd',@[protect],.3); fadeout('.§-gift',@1,.2);
tl.set('#§-sts',{opacity:1},@1); draw('.§-st',@1,.3,.07); for(var k=0;k<6;k++){ tl.to('#§-h'+k,{y:-50-(k%3)*14,rotation:k%2?7:-7,duration:.45,yoyo:true,repeat:5,ease:'sine.inOut'},@1+.35+k*.05); tl.to(['.§-h'+k+'-armL'],{rotation:110,svgOrigin:'47 136',duration:.4},@1+.35); tl.to(['.§-h'+k+'-armR'],{rotation:-110,svgOrigin:'153 136',duration:.4},@1+.35); }
slam('mp',@[manipulated],14);
""", [("whoosh",.1,.4),("pop","@[greatest]",.5),("impact-bass-2","@[manipulated]",.9)], noidle=[f'h{k}' for k in range(6)])

# ================================================================ SCENE 10
shot(10, 2, "#2a0a12", lambda p: f"""
{sky('#1a0610','#8a1a22')}{S("".join(f'<g filter="url(#{p}-rough)"><rect x="{x}" y="100" width="90" height="720" fill="#8a6a3a"/><rect x="{x-16}" y="780" width="122" height="40" fill="#a8844a"/></g>' for x in (60,370,1460,1770)),1,'FARCLS')}{mbanner(p,960,110,230,470,z=1)}{fl(p,'#2a0a12')}
{G(cast(A(p,'mag',MAGNETO,620,1.65,aura='#ff2a2a')),7,f'{p}-mw')}{G(cast(A(p,'pie',PIETRO,1400,1.3)),6,f'{p}-pw')}
{scrap(p,501,22,(80,1800,190,760),z=5)}
{S("".join(f'<ellipse class="{p}-fld" cx="620" cy="560" rx="{r}" ry="{r*.7:.0f}" fill="none" stroke="#c98aff" stroke-width="9"/>' for r in (240,240,240)),4)}
{T('IN HIS NAME',960,630,500,'nm',p,bg='#141210',color='#ff6a5a',size=64,rot=-3,z=12)}
{S(f'<rect id="{p}-eg" x="560" y="0" width="10" height="10" fill="none"/>',1)}
{pts(p,'rise',34,502,(0,W,820,1060),sizes=(6,14),colors=('#ff6a3a','#c98aff'),sp=(110,220),a=22,L=900,z=9)}{flash(f'{p}-fl','#ff2a2a')}
""", """
slide('mw',.05,-600,0,.6); gsap.utils.toArray('.§-scrap').forEach(function(el,i){ tl.fromTo(el,{y:900-parseFloat(el.style.top),rotation:0},{y:0,rotation:(i%2?1:-1)*(40+i*9),duration:1.1,ease:'power2.out'},@[rage]-.7+(i%6)*.08); tl.to(el,{y:-36,duration:.9,yoyo:true,repeat:8,ease:'sine.inOut'},@[rage]+.9+(i%6)*.08); });
flash('fl',@[rage],.5); shake(@[rage],20,.6); gsap.utils.toArray('.§-fld').forEach(function(el,i){ tl.set(el,{opacity:0},0); for(var k=0;@[rage]+k*1.2+i*.4<D-1.2;k++) tl.fromTo(el,{scale:.5,opacity:.9,svgOrigin:'620 560'},{scale:3.4,opacity:0,svgOrigin:'620 560',duration:1.15,ease:'power1.out',immediateRender:false},@[rage]+k*1.2+i*.4); });
arm("mag","L",@[rage],80,.3); arm("mag","R",@[rage],-80,.3); slide('pw',@[pietro]-.35,700,0,.35); arm("mag","L",@1,20,.3); arm("mag","R",@[pietro],-88,.25);
to('#§-mw',@[furious],{x:150},.5); to('#§-pw',@[furious],{x:110,rotation:5},.4); arm("pie","L",@[furious],60,.3); arm("pie","R",@[furious],-60,.3); shake(@[furious],12,.4); to('#§-mw',@[enormous],{x:270},.5); to('#§-pw',@[enormous],{x:190,rotation:8},.4); cower('#§-pie',@[deception]); slam('nm',@[in]-.05,14);
""".replace("parseFloat(el.style.top)","parseFloat(el.style.top||0)"), [("riser","@[rage]",.4),("impact-bass-2","@[rage]",.9),("impact-bass-1","@[furious]",.6),("impact-bass-2","@[in]-.05",.8)])

shot(10, 2, "#0c0508", lambda p: f"""
{sky('#0a0408','#4a0a14')}{fl(p,'#080306')}{spot(p,1240,560,'#ff6a5a',.12)}
{G(cast(A(p,'mag',dark(MAGNETO,'#050204'),560,1.75,y=910)),7,f'{p}-mw')}
{S(f'<rect x="521" y="367" width="19" height="15" fill="#ff3b3b"/><rect x="581" y="367" width="19" height="15" fill="#ff3b3b"/>',8,sid=f'{p}-eyes')}
{G(cast(A(p,'pie',PIETRO,1240,1.3)),6,f'{p}-pw')}
{scrap(p,511,26,(700,1780,180,820),z=8,big_=(60,150))}
{flash(f'{p}-red','#a80f1a',z=24)}{G(f'<div class="layer" style="background:#080306"></div>'+S(f'<g id="{p}-bolt"><g id="{p}-bL"><path filter="url(#{p}-rough)" d="M1010 200 L830 480 L905 486 L860 545 L980 545 L1000 470 L930 466 L1040 200 Z" fill="#dfe8f2"/></g><g id="{p}-bR"><path filter="url(#{p}-rough)" d="M860 548 L770 790 L1000 520 L980 548 Z" fill="#9fb6d0"/></g></g>',2)+pts(p,'fall',24,512,(500,1420,-300,300),sizes=(8,18),colors=('#dfe8f2','#7fa3c9'),sp=(60,130),a=40,L=1000,z=3),26,f'{p}-end')}
""", """
tl.set('#§-end',{opacity:0},0); fadein('eyes',.2,.4); tl.fromTo('#§-mw',{x:-60},{x:0,duration:2.4,ease:'none'},0); arm("mag","R",@[horrifying]-.4,-92,.6); arm("pie","L",@[horrifying]-.2,80,.3); arm("pie","R",@[horrifying]-.2,-80,.3); to('#§-pw',@[horrifying],{x:60},.5);
gsap.utils.toArray('.§-scrap').forEach(function(el,i){ var x=parseFloat(el.style.left||0), y=parseFloat(el.style.top||0); tl.to(el,{y:'-=30',rotation:(i%2?60:-60),duration:.9,ease:'sine.inOut'},.3+(i%5)*.1); tl.to(el,{x:1210-x,y:600-y,rotation:(i%2?1:-1)*260,duration:.42,ease:'power4.in'},@1+.28+(i%4)*.02); });
var K=@[kills]+.32; flash('red',K,1,.7); shake(K,30,.6); tl.set('#§-end',{opacity:1},K+.06);
tl.fromTo('#§-bL',{y:0,rotation:0,svgOrigin:'930 480'},{y:-20,x:-40,rotation:-7,duration:.9,ease:'power2.out'},K+.15); tl.fromTo('#§-bR',{y:0,rotation:0,svgOrigin:'880 600'},{y:220,rotation:34,opacity:0,duration:1.1,ease:'power2.in'},K+.15); fadeout('bL',K+.6,.6);
""", [("impact-bass-1","@[horrifying]",.7),("riser","@[kills]+.32",.4),("impact-bass-2","@[kills]+.32",1.0),("impact-bass-1","@[kills]+.34",1.0)])

shot(10, 1, "#3a0a1c", lambda p: f"""
{sky('#1f0612','#8a1a3a')}{rays(p,1060,560,20,1500,'#ff9fb0',.12)}{fl(p,'#1a0610')}
{magic_circle(p,1060,850,300,70,'#ff3b5c',f'{p}-mc')}
{cast(A(p,'wanda',WRAITH,620,1.45,aura='#ff3b5c'),z=7)}
{G(cast(f'<div id="{p}-lie" style="position:absolute;left:0;top:0;width:{W}px;height:{H}px">{A(p,"pie",PIETRO,1060,1.3,y=870)}</div>'),6,f'{p}-pw')}
{S(f'<ellipse cx="1060" cy="560" rx="190" ry="330" fill="#ff3b5c" opacity=".5" filter="url(#{p}-glow)"/>',5,sid=f'{p}-gl')}
{hexball(p,f'{p}-h1',860,520,50)}
{pts(p,'swirl',60,521,(1040,1080,540,600),sizes=(8,20),colors=RED,sp=(30,60),a=480,z=8)}{flash(f'{p}-fl','#ffd3dc')}
""", """
tl.set('#§-gl',{opacity:0},0); fadein('.§-mc',@[uses]-.2,.3); arm("wanda","R",@[uses]-.2,-86,.3); arm("wanda","L",@[uses]-.2,40,.3); fadein('gl',@[powers],.6); pop('h1',@[powers]-.2); spin('#§-rays',50,'1060 560');
tl.fromTo('#§-lie',{rotation:90,transformOrigin:'1060px 800px',x:-190},{rotation:90,x:-190,duration:.01},0); to('#§-lie',@[powers],{y:-140},.8,'sine.out'); to('#§-lie',@[resurrect],{rotation:0,x:0,y:0},.55,'back.out(1.5)'); flash('fl',@[resurrect],.8); shake(@[resurrect],14,.4); arm("pie","L",@[brother]-.2,70,.3); arm("pie","R",@[brother]-.2,-70,.3); fadeout('gl',@[brother],.4);
""", [("sparkle","@[powers]",.5),("impact-bass-1","@[resurrect]",.8),("sparkle","@[resurrect]",.6)])

shot(10, 2, "#2a0a1c", lambda p: f"""
{sky('#14060e','#7a1430')}{rays(p,560,520,20,1700,'#ff3b5c',.13)}{fl(p,'#14060c')}{cracks(f'{p}-ck',560,870,13,1000,'#ff3b5c',9,53,z=3,y=.4)}
{G(cast(A(p,'wanda',WRAITH,560,1.6,aura='#ff3b5c')),7,f'{p}-ww')}{G(cast(A(p,'mag',MAGNETO,1420,1.45)),6,f'{p}-mw')}
{hexball(p,f'{p}-h1',330,430,64)}{hexball(p,f'{p}-h2',800,430,64)}{scrap(p,531,12,(700,1750,190,560),z=4)}
{S(f'<g filter="url(#{p}-rough)"><rect x="950" y="420" width="20" height="420" fill="#c9a24a"/><rect x="860" y="830" width="200" height="26" fill="#c9a24a"/></g><g id="{p}-beam"><rect filter="url(#{p}-rough)" x="700" y="410" width="520" height="20" fill="#e6c25a"/><g><path d="M720 430 L650 580 M720 430 L790 580 M1200 430 L1130 580 M1200 430 L1270 580" stroke="#e6c25a" stroke-width="5"/><path d="M630 580 Q720 660 810 580 Z M1110 580 Q1200 660 1290 580 Z" fill="#c9a24a" filter="url(#{p}-rough)"/>{emblem(1200,528,52,p=p)}<g transform="translate(676,476) scale(.27)">{figure(p,dict(PIETRO),p+"-z1")}</g><g transform="translate(712,476) scale(.27)">{figure(p,dict(WANDA),p+"-z2")}</g></g></g>',9,sid=f'{p}-scale')}
{T('HIS CHILDREN',640,680,320,'tc',p,bg='#7fa3c9',size=38,rot=-3,z=11)}{T('HIS CAUSE',1240,680,280,'ti',p,bg='#d9a820',size=38,rot=3,z=11)}
{pts(p,'swirl',44,532,(540,580,460,520),sizes=(8,20),colors=RED,sp=(30,60),a=620,z=8)}{flash(f'{p}-fl','#ff3b5c')}
""", """
tl.set('#§-scale',{opacity:0},0); spin('#§-rays',60,'560 520'); slide('mw',.05,500,0,.6); bob('.§-hex',30,.5,0); bob('.§-scrap',40,.8,0);
var B=@[breaking]; arm("wanda","L",@[pushes]-.1,125,.25); arm("wanda","R",@[pushes]-.1,-125,.25); draw('.§-ck',B,.5); flash('fl',B,.8); shake(B,28,.8); to('#§-mw',B,{x:110,rotation:7},.4,'expo.out'); punch(B,1.1,.5);
arm("wanda","L",@1,40,.35); arm("wanda","R",@1,-88,.35); to('#§-ww',@1,{x:-230},.6); to('#§-mw',@1,{x:170,rotation:0},.6); to('.§-hex',@1,{opacity:0},.3); fadein('scale',@[caring]-.2,.4); slide('scale',@[caring]-.2,0,320,.6);
pop('ti',@[ideology]-.1); pop('tc',@[children]); tl.to('#§-beam',{rotation:13,svgOrigin:'960 420',duration:.7,ease:'bounce.out'},@[ideology]); cower('#§-mag',@[children]);
""", [("impact-bass-2","@[breaking]",1.0),("impact-bass-1","@[ideology]",.6),("pop","@[children]",.6)])

# ================================================================ SCENE 11
shot(11, 1, "#1d1620", lambda p: f"""
{sky('#161018','#4a3a44')}{fl(p,'#120d14')}{spot(p,960,560,'#e6c9d6',.12)}
{cast(A(p,'wanda',WANDA,960,1.3),z=8)}
{photo(p,f'{p}-f0',330,350,390,340,f'<rect width="380" height="290" fill="#6a5a5a"/><rect y="230" width="380" height="60" fill="#3a3030"/>'+"".join(mini(p,l,x,110,.42,f'p{k}') for k,(x,l) in enumerate(((10,CIV1),(90,CIV3),(170,CIV2),(250,CIV1))))+'<g font-family="Archivo Black" font-size="30" text-anchor="middle"><rect x="40" y="34" width="130" height="64" fill="#efe3c8"/><text x="105" y="76" fill="#a81f2c">FEAR</text><rect x="210" y="24" width="140" height="64" fill="#efe3c8"/><text x="280" y="66" fill="#a81f2c">HATE</text><rect x="100" y="96" width="7" height="60" fill="#4a3424"/><rect x="276" y="86" width="7" height="66" fill="#4a3424"/></g>',-5,vb='0 0 380 290')}
{photo(p,f'{p}-f1',1590,350,390,340,f'<rect width="380" height="290" fill="#a8542a"/><g transform="translate(110,6) scale(.4)"><rect x="90" y="230" width="240" height="330" fill="#5a2a6a"/><rect x="20" y="240" width="70" height="290" fill="#4a1f5a"/><rect x="330" y="240" width="70" height="290" fill="#4a1f5a"/><rect x="120" y="40" width="180" height="190" rx="30" fill="#c9b8d6"/><rect x="110" y="30" width="200" height="50" fill="#7a3a8a"/><rect x="150" y="110" width="40" height="20" fill="#ffe04a"/><rect x="230" y="110" width="40" height="20" fill="#ffe04a"/></g>'+mini(p,CYC,30,150,.36,'q')+mini(p,EMMA,290,150,.36,'r'),5,vb='0 0 380 290')}
{photo(p,f'{p}-f2',480,680,390,300,f'<rect width="380" height="260" fill="#5a1622"/>'+emblem(270,120,84,p=p)+mini(p,MAGNETO,40,14,.62,'s'),4,vb='0 0 380 250')}
{photo(p,f'{p}-f3',1450,680,390,300,f'<rect width="380" height="260" fill="#3a4a5a"/>'+mini(p,dict(PIETRO),60,40,.52,'t')+mini(p,dict(WANDA),210,40,.52,'u')+'<path d="M190 0 L176 90 L204 130 L182 260" stroke="#161018" stroke-width="12" fill="none"/>',-4,vb='0 0 380 250')}
{pts(p,'fall',40,551,(0,W,-600,0),sizes=(5,11),colors=('#6a5a64','#8a7a84'),sp=(50,110),a=40,L=1700,shape='flake',z=10)}
""", """
slide('f3',@[family]-.2,700,0,.6); slide('f1',@[conflict]-.3,700,0,.6); slide('f0',@[prejudice]-.6,-700,0,.6); slide('f2',@[magneto's]-.2,-700,0,.6); shake(@[conflict],6,.25); shake(@[prejudice],6,.25); shake(@[obsession],8,.3);
arm("wanda","L",@[suffer],145,.6); arm("wanda","R",@[suffer],-145,.6); to(['#§-f0','#§-f1','#§-f2','#§-f3'].join(','),@[cause]-.1,{scale:1.06},.4);
""".replace("['#§-f0','#§-f1','#§-f2','#§-f3'].join(',')","'#§-f0,#§-f1,#§-f2,#§-f3'"), [("whoosh-short","@[family]-.1",.35),("whoosh-short","@[conflict]-.2",.35),("whoosh-short","@[prejudice]-.5",.35),("impact-bass-1","@[obsession]",.5)])

shot(11, 2, "#070308", lambda p: f"""
<div class="layer" style="inset:-50px;background:radial-gradient(circle at 50% 45%,#2a0814 0,#070308 60%)"></div>
{G(cast(actor(p,'wanda',WRAITH,960,1420,3.4)),5,f'{p}-face')}
{S(f'<g class="{p}-tr"><ellipse cx="905" cy="392" rx="13" ry="20" fill="#9fd0ff"/></g><g class="{p}-tr"><ellipse cx="1022" cy="392" rx="13" ry="20" fill="#9fd0ff"/></g>',6)}
{S(f'<circle cx="905" cy="386" r="70" fill="#ff2a4a" opacity=".7" filter="url(#{p}-glow)"/><circle cx="1020" cy="386" r="70" fill="#ff2a4a" opacity=".7" filter="url(#{p}-glow)"/><rect x="882" y="371" width="44" height="26" fill="#ffd3dc"/><rect x="998" y="371" width="44" height="26" fill="#ffd3dc"/>',7,sid=f'{p}-glo')}
{S(f'<circle class="{p}-hb" cx="960" cy="800" r="70" fill="#ff2a4a" opacity=".55" filter="url(#{p}-glow)"/>',7)}
{S("".join(f'<circle class="{p}-rg" cx="960" cy="480" r="200" fill="none" stroke="#ff3b5c" stroke-width="26"/>' for _ in range(4)),9)}
{G('<div class="layer" style="inset:-50px;background:#fff"></div>',33,f'{p}-wht')}
{pts(p,'rise',24,561,(300,1620,800,1080),sizes=(5,12),colors=RED,sp=(30,70),a=30,L=800,z=8)}
""", """
tl.set(['#§-glo','#§-wht'],{opacity:0},0); tl.set('.§-rg',{opacity:0},0); tl.fromTo('#§-face',{scale:.84,transformOrigin:'50% 40%'},{scale:1.08,duration:D-1.8,ease:'none'},0);
for(var k=0;k<7;k++){ var t=.4+k*.95; tl.fromTo('.§-hb',{scale:.7,opacity:.2,svgOrigin:'960 800'},{scale:1.4,opacity:.7,svgOrigin:'960 800',duration:.14,yoyo:true,repeat:3,ease:'sine.inOut',immediateRender:k===0},t); }
gsap.utils.toArray('.§-tr').forEach(function(el,i){ [1.2,3.6].forEach(function(t,k){ tl.fromTo(el,{y:0,opacity:0},{y:30,opacity:1,duration:.5,immediateRender:k===0},t+i*.5); tl.to(el,{y:520,opacity:0,duration:1.1,ease:'power2.in'},t+.5+i*.5); }); });
fadein('glo',@1-.8,.6); var S0=@[mutants]+.85; gsap.utils.toArray('.§-rg').forEach(function(el,i){ tl.fromTo(el,{scale:.1,opacity:1,svgOrigin:'960 480'},{scale:7,opacity:.4,svgOrigin:'960 480',duration:.6,ease:'power2.in',immediateRender:false},S0-.12+i*.09); tl.set(el,{opacity:0},S0+.9+i*.09); });
shake(S0-.05,30,.9); fadein('wht',S0+.15,.4);
""", [("impact-bass-2","@[mutants]+.85",1.0),("impact-bass-1","@[mutants]+.86",1.0)], nobanner=True)

shot(11, 2, "#0a0f1c", lambda p: f"""
{sky('#060914','#1f2a4a')}{pts(p,'twinkle',60,571,(0,W,0,1000),sizes=(4,9),colors=('#f6efd8',),sp=(20,60),z=0)}
{G(earth(p,f'{p}-e',960,460,270),3,f'{p}-ew')}
{"".join(f'<div class="{p}-dot" style="position:absolute;left:{960+r*math.cos(a)-9:.0f}px;top:{460+r*math.sin(a)-9:.0f}px;width:18px;height:18px;border-radius:50%;background:#ffe04a;box-shadow:0 0 18px 6px #ffb02a;z-index:4"></div>' for a,r in [(k*2.4,28+ (k*37)%225) for k in range(44)])}
{fl(p,'#0b1020',800)}
{"".join(G(cast(A(p,f'm{k}',l,x,1.12)),7) for k,(x,l) in enumerate([(230,CYC),(440,COLOSSUS),(650,KURT),(1270,STORM),(1480,EMMA),(1690,BEAST)]))}
{"".join(S(f'<circle cx="{x}" cy="650" r="130" fill="{c}" opacity=".55" filter="url(#{p}-glow)"/>',6,cls=f'{p}-pw') for x,c in ((230,'#ff3b3b'),(440,'#c9d6e8'),(650,'#8a7aff'),(1270,'#9fe0ff'),(1480,'#ffffff'),(1690,'#4a9aff')))}
{flash(f'{p}-fl','#fff',z=24)}
""", """
tl.to('#§-fl',{opacity:1,duration:.001},0); tl.to('#§-fl',{opacity:0,duration:1.1,ease:'power1.out'},.1); tl.fromTo('#§-ew',{scale:1.5,transformOrigin:'960px 460px'},{scale:1,duration:1.4,ease:'power2.out'},0);
var L=@[suddenly]; var dots=gsap.utils.toArray('.§-dot'); dots.forEach(function(el,i){ if(i%11===0) return; tl.to(el,{opacity:0,scale:.2,duration:.2},@[planet]+(@[powers]-@[planet])*(i/dots.length)); });
gsap.utils.toArray('.§-pw').forEach(function(el,i){ var t=L+i*.22; [0,1,2].forEach(function(k){ tl.set(el,{opacity:.2},t+k*.09); tl.set(el,{opacity:1},t+k*.09+.045); }); tl.set(el,{opacity:0},t+.3); cower('#§-m'+i,t+.3); });
tl.fromTo('.§-m0-visor',{fill:'#ff2a2a'},{fill:'#3a3f4a',duration:.2},L+.3); 
""", [("whoosh-cinematic","@[planet]+.3",.4),("impact-bass-1","@[suddenly]",.7),("impact-bass-1","@[powers]",.6)])

shot(11, 2, "#0c0a10", lambda p: f"""
{sky('#0c0a10','#4a1420')}{city(p,800,581,['#17131c','#120f17'],None,z=1)}{fl(p,'#0a080e')}
{big('M-DAY',960,190,330,'#f3e7c9',f'{p}-md',z=5,sh='#a81f2c')}
{"".join(G(cast(A(p,f'x{k}',dark(l,'#050407') if k not in (3,6) else l,130+k*184,1.0)),7,f'{p}-x{k}w') for k,l in enumerate([KURT,STORM,COLOSSUS,LOGAN,BEAST,HOPE,EMMA,MAGIK,CYC,POLARIS]))}
{pts(p,'fall',70,582,(0,W,-900,0),sizes=(5,12),colors=('#8a7a84','#5a4a54','#c9b8c0'),sp=(60,130),a=50,L=1900,shape='flake',z=9)}
{T('EXTINCTION',960,735,640,'ex',p,bg='#a81f2c',color='#f4f1ea',size=80,rot=-2,z=12)}
""", """
slam('md',@[m-day],22); punch(@[m-day]+.1,1.06,.5);
[0,9,1,8,2,7,4,5].forEach(function(k,i){ to('#§-x'+k+'w',@1+.15+i*.17,{opacity:0,y:40},.35,'none'); }); slam('ex',@[extinction.]+.1,16);
""".replace("@[extinction.]","@[extinction]"), [("impact-bass-2","@[m-day]",1.0),("impact-bass-2","@[extinction]+.1",.8)])

# ================================================================ SCENE 12
shot(12, 2, "#2a3040", lambda p: f"""
{sky('#232a3a','#7a7f8a')}{mountains(p,'#3f4656','#8a93a4',810,601,360)}{fl(p,'#4a4f5a')}
{G(cast(A(p,'wanda',WANDA,560,1.35)),7,f'{p}-ww')}{pts(p,'rise',36,602,(450,670,420,880),sizes=(8,20),colors=RED,sp=(60,130),a=50,L=760,z=8)}
{G(cast(wheelchair(p,1360,880,1.35)),7,f'{p}-ch')}{G(cast(xavier(p,1360,880,1.35)),8,f'{p}-xv')}
{T('MISSING',1360,330,380,'ms',p,bg='#f3e7c9',color='#a81f2c',size=70,rot=-4)}{mist(p,760,'#c9d0dc',7,8,z=9,op=.22)}
{pts(p,'fall',36,603,(0,W,-700,0),sizes=(5,10),colors=('#dfe4ec',),sp=(60,120),a=40,L=1800,shape='flake',z=9)}
""", """
to('#§-ww',@[disappears]-.35,{opacity:0,y:-50},.9,'power1.in'); to('#§-xv',@[missing]-.5,{opacity:0},.6); slam('ms',@[missing],6);
""", [("whoosh-cinematic","@[disappears]+.3",.4),("impact-bass-1","@[missing]",.5)])

shot(12, 1, "#0a0f1c", lambda p: f"""
{sky('#060914','#1a2444')}{pts(p,'twinkle',70,611,(0,W,0,1000),sizes=(4,9),colors=('#f6efd8',),sp=(20,60),z=0)}
{G(sky('#2a2140','#8a6aa0')+fl(p,'#241c34')+grave(p,1190,860,1.1,'HAWKEYE',z=4)+cast(A(p,'hk',HAWKEYE,820,1.5),bow(960,400,1.0),z=7)+mist(p,780,'#c9b8e6',5,9,z=8,op=.2),6,f'{p}-hw')}
{G(earth(p,f'{p}-e',500,1000,460),3,f'{p}-ew')}
{G(S(f'<circle cx="1340" cy="380" r="250" fill="#ff7a2a" opacity=".6" filter="url(#{p}-glow)"/>',1)+portal(p,f'{p}-po',1340,380,230,'#ffb02a','#e0402b',z=2,inner='#5a1206'),4,f'{p}-nrg')}
{pts(p,'swirl',90,612,(1320,1360,360,400),sizes=(8,22),colors=('#ffe04a','#ff7a2a','#ff3b5c','#9fe0ff'),sp=(16,40),a=820,z=5)}
{flash(f'{p}-fl','#fff0c9')}
""", """
slide('hk',.1,0,620,.6); hop('#§-hk',@[returned],40); arm("hk","R",.15,-78,.3); var N=@[and]-.05; fadeout('hw',N,.25);
tl.fromTo('#§-nrg',{scale:.1,transformOrigin:'1340px 380px'},{scale:1.15,duration:D-N,ease:'power1.out'},N); tl.fromTo('#§-po-spin',{rotation:0,svgOrigin:'0 0'},{rotation:300,duration:D,ease:'none'},0); tl.fromTo('#§-ew',{y:160},{y:0,duration:D-N,ease:'power1.out'},N); shake(@[energy],8,.6); flash('fl',@[energy],.35);
""", [("pop","@[hawkeye]",.5),("riser","@[energy]",.35),("impact-bass-1","@[energy]",.6)])

shot(12, 2, "#5a7a94", lambda p: f"""
{sky('#4a6a86','#c9d3d6')}{city(p,800,52,['#6f93b0','#5d82a2','#84a5bf'],'#dfeef6',z=1)}{fl(p,'#6a7a84')}
{cast(A(p,'spi',SPIDEY,270,1.1),A(p,'steve',STEVE,500,1.18),A(p,'iron',IRONMAN,730,1.18),A(p,'log',LOGAN,960,1.12),A(p,'cyc',CYC,1190,1.18),A(p,'emma',EMMA,1420,1.15),A(p,'luke',LUKECAGE,1650,1.2),z=6)}
{G('<div class="layer" style="inset:-50px;background:linear-gradient(#141a26e0,#3a1420b0)"></div>',5,f'{p}-dk')}{cracks(f'{p}-ck',960,260,13,1100,'#0c0e16',11,63,z=4)}
{pts(p,'fall',60,621,(0,W,-900,0),sizes=(3,6),colors=('#9fb4c9',),sp=(800,1200),a=2,L=1900,shape='flake',z=9)}
{T('THE DAMAGE REMAINS',960,185,760,'dr',p,bg='#141210',color='#f3e7c9',size=58,rot=-2)}
""", """
tl.set('#§-dk',{opacity:0},0); tl.set('.§-pt',{},0); hop(['#§-spi','#§-steve','#§-iron','#§-log','#§-cyc','#§-emma','#§-luke'],@[recovered],40,.07); fadein('dk',@1,.5); draw('.§-ck',@1+.1,.6); shake(@[damage],12,.4); slam('dr',@[damage]+.1,10); cower(['#§-spi','#§-steve','#§-iron','#§-log','#§-cyc','#§-emma','#§-luke'],@[remains]);
""".replace("tl.set('.§-pt',{},0); ",""), [("impact-bass-2","@[damage]+.1",.8)])

shot(12, 1, "#12080e", lambda p: f"""
{sky('#0e060c','#5a1024')}{rays(p,960,480,20,1500,'#d9a820',.1)}
<div id="{p}-cov" style="position:absolute;left:660px;top:170px;width:600px;height:700px;z-index:5"><div style="position:absolute;inset:0;transform:rotate(-2deg);background:#a81f2c;box-shadow:0 14px 0 rgba(0,0,0,.45);border:14px solid #f3e7c9"><svg viewBox="0 0 572 672" width="572" height="672">{emblem(286,390,210,p=p)}<g transform="translate(176,250) scale(1.08)">{figure(p,WANDA,p+"-cw")}</g><rect x="0" y="0" width="572" height="150" fill="#141210"/><text x="286" y="104" text-anchor="middle" font-family="Archivo Black" font-size="76" fill="#f7c948">HOUSE OF M</text></svg></div></div>
{T('2005',420,640,250,'yr',p,bg='#d9a820',size=64,rot=-6)}{T('TRAGEDY',1500,300,400,'tr',p,bg='#f3e7c9',color='#a81f2c',size=70,rot=6)}
{cracks(f'{p}-ck',960,520,12,620,'#0e060c',10,64,z=6)}{fire_row(p,1090,n=18,h=200,seed=9,z=8)}
{pts(p,'rise',40,631,(0,W,820,1080),sizes=(6,14),colors=FIRE,sp=(90,170),a=26,L=950,z=9)}
""", """
spin('#§-rays',24,'960 480'); slam('cov',.25,12); pop('yr',.7); slam('tr',@[tragedy],16); draw('.§-ck',@[tragedy],.5);
""", [("impact-bass-1",.25,.7),("impact-bass-2","@[tragedy]",.8)])

def panel(p, k, x, inner, bg): return f'<div id="{p}-p{k}" style="position:absolute;left:{x}px;top:170px;width:560px;height:700px;z-index:5;overflow:hidden;background:{bg};border:12px solid #f3e7c9;box-shadow:0 12px 0 rgba(0,0,0,.4)"><div style="position:absolute;left:{-x-12}px;top:-182px;width:{W}px;height:{H}px">{inner}</div></div>'
shot(12, 3, "#120c12", lambda p: f"""
{sky('#120c12','#3a2430')}
{panel(p,0,80,rays(p,360,520,14,900,'#dff0ff',.15,rid=p+'-r0')+fl(p,'#1f3450',780)+cast(A(p,'pie',PIETRO,300,1.25,y=840),A(p,'w1',WANDA,460,1.05,y=840))+S(f'<ellipse cx="380" cy="600" rx="230" ry="260" fill="#7fd0ff" fill-opacity=".15" stroke="#cfeaff" stroke-width="7"/>',8),'linear-gradient(#24466e,#7fa8d0)')}
{panel(p,1,680,fl(p,'#4a0f1c',780)+mbanner(p,780,190,130,290)+mbanner(p,1140,190,130,290)+cast(A(p,'mag',MAGNETO,960,1.45,y=850),A(p,'k1',CYC,790,.8,y=850),A(p,'k2',STORM,1130,.8,y=850)),'linear-gradient(#5a1020,#c4632f)')}
{panel(p,2,1280,S(f'<circle cx="1560" cy="480" r="190" fill="#ffe9a8"/>',0)+fl(p,'#7ab06a',780)+cast(A(p,'w2',MOM,1560,1.3,y=850),A(p,'b',BILLY,1400,.74,y=850),A(p,'t',TOMMY,1720,.74,y=850)),'linear-gradient(#f3a88a,#fbe3b0)')}
{T('PROTECT HER',360,195,370,'t0',p,bg='#7fa3c9',size=40,rot=-2)}{T('SAVE MUTANTKIND',960,195,470,'t1',p,bg='#d9a820',size=40,rot=2)}{T('HER CHILDREN',1560,195,400,'t2',p,bg='#e0405c',color='#f4f1ea',size=40,rot=-2)}
{pts(p,'twinkle',20,641,(100,1820,180,820),sizes=(5,10),colors=('#fff0c9',),sp=(30,60),z=9)}
""", """
slide('p0',.05,0,900,.6); slide('p1',@1-.05,0,900,.6); slide('p2',@2-.05,0,900,.6); pop('t0',@[protect]); pop('t1',@[secure]); pop('t2',@[children]-.1);
arm("pie","R",@[protect],-70,.4); arm("mag","L",@[secure],100,.4); arm("mag","R",@[secure],-100,.4); arm("w2","L",@[children]-.2,58,.4); arm("w2","R",@[children]-.2,-58,.4); hop(['#§-b','#§-t'],@[back],50,.1);
""", [("whoosh-short",.1,.4),("whoosh-short","@1",.4),("whoosh-short","@2",.4)])

def card(p, k, x, y, rot, suit): 
    c = {"M": "#a81f2c"}.get(suit, "#1d1d24")
    return f'<div class="{p}-card" style="position:absolute;left:{x-70}px;top:{y-190}px;width:140px;height:200px;z-index:{6+k%3}"><div style="position:absolute;inset:0;transform:rotate({rot}deg);background:#f7f0de;border-radius:12px;border:3px solid #cbbf9f;box-shadow:0 5px 0 rgba(0,0,0,.3)"><svg viewBox="0 0 140 200" width="134" height="194">{emblem(70,100,46,p=p)}<text x="16" y="38" font-family="Archivo Black" font-size="28" fill="{c}">M</text></svg></div></div>'
_cards = [(x + dx, y, r) for y, xs in ((870, (520, 740, 960, 1180, 1400)), (680, (630, 850, 1070, 1290)), (490, (740, 960, 1180)), (300 + 90, ())) for x in xs for dx, r in ((-46, 16), (46, -16))]
shot(12, 1, "#1a0c14", lambda p: f"""
{sky('#140810','#6a1a2c')}{spot(p,960,1300,'#ffd9a0',.1)}{fl(p,'#1a0a10',860)}
{"".join(card(p,k,x,y,r,'M') for k,(x,y,r) in enumerate(_cards))}
{G(cast(A(p,'w',WANDA,960,.4,y=312)),10,f'{p}-ww')}
{G(cast(A(p,'mag',MAGNETO,200,1.15),A(p,'pie',PIETRO,1720,1.15)),7,f'{p}-sides')}
{flash(f'{p}-fl','#ff9fb0')}{pts(p,'rise',26,651,(0,W,850,1080),sizes=(6,14),colors=FIRE,sp=(80,150),a=24,L=900,z=9)}
""", """
gsap.utils.toArray('.§-card').forEach(function(el,i){ tl.fromTo(el,{y:-1000,opacity:0},{y:0,opacity:1,duration:.35,ease:'power3.in'},.05+i*.07); });
arm("mag","R",@[protect],-80,.4); arm("pie","L",@[protect],80,.4);
tl.to('.§-card',{x:4,duration:.05,yoyo:true,repeat:11,ease:'none'},@[nearly]-.6); var C=@[destroyed]; flash('fl',C,.6); shake(C,24,.7);
gsap.utils.toArray('.§-card').forEach(function(el,i){ var d=(i%2?1:-1); tl.to(el,{x:d*(120+(i*53)%420),y:300+(i*37)%400,rotation:d*(120+(i*41)%260),duration:1.1,ease:'power2.in'},C+(i%6)*.03); }); to('#§-ww',C+.05,{y:560},.6,'power2.in'); to('#§-sides',C,{opacity:.4},.4);
""", [("impact-bass-2","@[destroyed]",.9)])

shot(12, 2, "#0b0d16", lambda p: f"""
{sky('#0a0c16','#2a2f4a')}{pts(p,'twinkle',70,661,(0,W,0,760),sizes=(3,8),colors=('#f6efd8',),sp=(15,45),z=0)}
{S(f'<circle cx="1480" cy="260" r="84" fill="#f3ead0" filter="url(#{p}-rough)"/><circle cx="1510" cy="240" r="72" fill="#12162400"/>',0)}{fl(p,'#0c0f1a')}
{S(tree(p,220,830,1.4,'#141a2a')+f'<g filter="url(#{p}-rough)" stroke="#2f3650" stroke-width="16" fill="none"><path d="M1290 840 L1380 440 L1470 840 M1690 840 L1780 440 L1870 840 M1380 446 L1780 446"/></g><g class="{p}-sw1"><path d="M1480 450 L1480 730 M1560 450 L1560 730" stroke="#8a8f9a" stroke-width="5"/><rect x="1466" y="726" width="108" height="16" fill="#a81f2c"/></g><g class="{p}-sw2"><path d="M1620 450 L1620 730 M1700 450 L1700 730" stroke="#8a8f9a" stroke-width="5"/><rect x="1606" y="726" width="108" height="16" fill="#2f7a4a"/></g>',3)}
{spot(p,820,560,'#c9d6ff',.12)}{cast(A(p,'wanda',WANDA,820,1.35),z=7)}
{G(cast(A(p,'g1',dict(dark(BILLY,'#aebfe0'),mask='eyes'),600,.74),A(p,'g2',dict(dark(TOMMY,'#aebfe0'),mask='eyes'),1040,.74)),6,f'{p}-gh',st='opacity:.5')}
{pts(p,'fall',50,662,(0,W,-900,0),sizes=(4,9),colors=('#dfe4ec',),sp=(40,80),a=50,L=1900,shape='flake',z=9)}
{T('THE END',960,470,520,'en',p,bg='#efe3c8',size=90,rot=-2,z=34)}{G('<div class="layer" style="inset:-50px;background:#000"></div>',33,f'{p}-blk')}
""", """
tl.set('#§-blk',{opacity:0},0); fadein('gh',.4,.9); arm("wanda","L",@[give],50,.6); arm("wanda","R",@[give],-50,.6); to('#§-gh',@[thing]-.1,{opacity:0,y:-70},1.3,'power1.in'); arm("wanda","L",@[needed],6,.8); arm("wanda","R",@[needed],-6,.8);
tl.fromTo('.§-sw1',{rotation:-9,svgOrigin:'1520 450'},{rotation:9,duration:1.5,yoyo:true,repeat:6,ease:'sine.inOut'},0); tl.fromTo('.§-sw2',{rotation:7,svgOrigin:'1660 450'},{rotation:-7,duration:1.7,yoyo:true,repeat:5,ease:'sine.inOut'},0);
fadein('blk',@1+1.0,.8); fadeout('bannerin',@1+1.0,.5); tl.fromTo('#§-en',{opacity:0,scale:.92},{opacity:1,scale:1,duration:.6,ease:'power2.out'},@1+1.7);
""", [])
