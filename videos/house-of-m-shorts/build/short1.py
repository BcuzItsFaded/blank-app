"""Short 1: No more mutants (Wanda's story)."""
from stage import *
N = "short1"; MUT = [(140, LOGAN), (400, CYC), (670, STORM), (935, COLOSSUS)]
# 1 hook
shot(N, 1, 1, "#170a1c", lambda p: f"""{sky('#170a1c','#a81f3c')}{rays(p,540,820,20,1900,'#ff5a78',.16)}{F(p,'#1a0812')}
{G(cast(P(p,'giant',dark(WRAITH,'#2a0614'),540,2.1,y=1310,aura='#ff3b5c'),z=4)+S(f'<rect x="488" y="659" width="32" height="20" fill="#ffd3dc"/><rect x="560" y="659" width="32" height="20" fill="#ffd3dc"/>',5),4,f'{p}-g')}
{fade2(p,'mu',MUT,y=1262,s=1.12)}{big('3 WORDS',540,290,172,'#f7c948',f'{p}-t',rot=-3)}{pts(p,'rise',36,11,(0,1080,500,1500),sizes=(8,20),colors=RED,sp=(60,140),a=20,L=900)}{flash(f'{p}-fl','#ff3b5c')}""", """
slam('t',.42,16); slide('mu',.05,0,500,.5); hop(['#§-muc0','#§-muc1','#§-muc2','#§-muc3'],.65,36,.07); flash('fl',@[powers],.8,.5); shake(@[powers],16,.45); fadeout('mu',@[powers]+.05,.25); fadein('mug',@[powers],.15);
cower(['#§-mug0','#§-mug1','#§-mug2','#§-mug3'],@[powers]+.25); spin('rays',30,'540 820');
""", [("impact-bass-1","0.42",.8),("impact-bass-2","@[powers]",.9)])
shot(N, 1, 1, "#0d1626", lambda p: f"""{sky('#0d1626','#3a2a4e')}{F(p,'#0c1020')}{light(p,540,760,'#c9b0f0',.16)}{pts(p,'fall',60,22,(0,1080,-900,0),sizes=(3,7),colors=('#8f8db5',),sp=(700,1100),a=2,L=2300,shape='flake',z=9)}
{cast(P(p,'mom',MOM,540,2.0),z=7)}{photo(p,f'{p}-f1',255,560,330,340,mini(p,BILLY,55,50,.6,'b')+mini(p,TOMMY,155,50,.6,'t'),-7,bg='#e2a96a')}{grave(p,900,1240,.95,'R.I.P.',f'{p}-gr',z=4)}""", """
slide('f1',.12,-600,0,.5); slide('gr',@[grieving]-.1,0,500,.45); arm("mom","L",.5,70,.5); punch(@[mother],1.12,.6); to('mom',@[mother],{y:10,rotation:-3},.5);
""", [("whoosh-short","0.12",.5),("impact-bass-1","@[mother]",.6)])
# 2 sons
shot(N, 2, 1, "#4a1a2e", lambda p: f"""{sky('#6a2440','#e8a06a')}{rays(p,540,900,16,1700,'#ffd9a0',.18)}{F(p,'#5a2a30')}
{cast(P(p,'wan',WANDA,540,1.85,aura='#ff3b5c'),z=7)}{hexball(p,f'{p}-h1',190,1010,105)}{hexball(p,f'{p}-h2',890,1010,105)}{cast(P(p,'bil',BILLY,190,1.15),cid=f'{p}-kb',z=8)}{cast(P(p,'tom',TOMMY,890,1.15),cid=f'{p}-kt',z=8)}
{T('BILLY',190,690,240,'n1',p,bg='#7a3a9a',color='#fff',size=54,rot=-4)}{T('TOMMY',890,690,240,'n2',p,bg='#2f7a4a',color='#fff',size=54,rot=4)}{big('SCARLET WITCH',540,330,104,'#f3e7c9',f'{p}-t')}{pts(p,'swirl',30,31,(500,580,850,950),sizes=(8,18),colors=RED,sp=(20,40),a=420,z=6)}""", """
slam('t',@[scarlet],8); arm("wan","L",@[magic]-.2,115,.4); arm("wan","R",@[magic]-.2,-115,.4); pop('.§-hex',@[create]-.1,.12); fadeout('.§-hex',@[sons]+.25,.4);
fadein('kb',@[two],.15); fadein('kt',@[sons],.15); hop('#§-bil',@[billy],50); hop('#§-tom',@[tommy],50); slam('n1',@[billy],6); slam('n2',@[tommy],6);
""", [("sparkle","@[create]",.6),("pop","@[billy]",.7),("pop","@[tommy]",.7)])
shot(N, 2, 1, "#0e1424", lambda p: f"""{sky('#0e1424','#2e3a5a')}{F(p,'#0c1020')}{light(p,540,600,'#8fb0e0',.16)}{cast(P(p,'wan',MOM,540,1.85),z=7)}{G(cast(P(p,'bil',dark(BILLY,'#8fb0e0'),190,1.15),P(p,'tom',dark(TOMMY,'#8fb0e0'),890,1.15),z=8),8,f'{p}-kids')}
{pts(p,'rise',46,41,(80,1000,700,1400),sizes=(8,20),colors=('#8fb0e0','#bfd4f0'),sp=(120,220),a=20,L=800)}""", """
arm("wan","L",.05,85,.35); arm("wan","R",.05,-85,.35); to('kids',@[lost]-.15,{opacity:0,y:-160},.75,'power1.in'); cower('#§-wan',@[them]); shake(@[lost],8,.3);
""", [("whoosh","@[lost]",.6)])
def torn(p, half):
    clip = "0 0,47% 0,54% 22%,44% 45%,56% 68%,48% 100%,0 100%" if half == 1 else "47% 0,100% 0,100% 100%,48% 100%,56% 68%,44% 45%,54% 22%"
    look = [(60, STEVE), (190, IRONMAN), (320, HULK), (450, THOR)]
    return f'<div id="{p}-t{half}" style="position:absolute;left:130px;top:330px;width:820px;height:520px;z-index:8;clip-path:polygon({clip})"><svg viewBox="0 0 820 520" width="820" height="520"><rect width="820" height="520" fill="#f3ead6"/><rect x="22" y="22" width="776" height="420" fill="#8fb4cf"/>' + "".join(mini(p, l, 70+k*180, 80, .86, f"{half}a{k}") for k, (_, l) in enumerate(look)) + f'<rect x="22" y="400" width="776" height="42" fill="#4a5a74"/><text x="410" y="497" text-anchor="middle" font-family="Archivo Black" font-size="50" fill="#1d2230">THE AVENGERS</text></svg></div>'
shot(N, 2, 1, "#1a0612", lambda p: f"""{sky('#1a0612','#7a1430')}{rays(p,540,900,16,1700,'#ff3b5c',.14)}{F(p,'#160510')}{torn(p,1)}{torn(p,2)}
{cast(P(p,'wan',WRAITH,540,1.02,y=1262,aura='#ff3b5c'),z=9)}{scrap(p,52,14,(100,980,500,950),z=10)}{cracks(f'{p}-ck',540,590,9,620,'#ff8aa0',8,51,z=11)}{flash(f'{p}-fl','#ff3b5c')}""", """
slide('t1',.05,-900,0,.5); slide('t2',.05,-900,0,.5); tl.set('.§-ck',{strokeDasharray:1,strokeDashoffset:1},0); tl.set('.§-scrap',{opacity:0},0);
to('#§-wan',@[grief]-.2,{scale:1.18,transformOrigin:'50% 100%'},.5); arm("wan","L",@[grief],125,.35); arm("wan","R",@[grief],-125,.35); draw('.§-ck',@[tore]-.2,.4,.02); flash('fl',@[apart],.8,.5); shake(@[apart],20,.5);
to('t1',@[apart],{x:-330,y:120,rotation:-20},.8,'power3.out'); to('t2',@[apart],{x:330,y:120,rotation:20},.8,'power3.out'); fadeout('.§-ck',@[apart],.15); tl.set('.§-scrap',{opacity:1},@[apart]); gsap.utils.toArray('.§-scrap').forEach(function(e,i){ tl.fromTo(e,{x:0,y:0,rotation:0},{x:(i%2?1:-1)*(120+i*22),y:500+i*20,rotation:i*50,duration:1.3,ease:'power1.in'},@[apart]); });
""", [("whoosh-short","0.05",.5),("riser","@[apart]",.4),("impact-bass-2","@[apart]",1.0)])
# 3 new reality
shot(N, 3, 1, "#170a1c", lambda p: f"""{sky('#10142a','#3a1a3e')}{pts(p,'twinkle',50,61,(0,1080,200,1500),sizes=(4,10),colors=('#f6efd8',),sp=(20,60),z=0)}{rays(p,540,820,20,1900,'#ff5a78',.12)}
{earth(p,f'{p}-e1',540,820,280)}{G(earth(p,f'{p}-e2',540,820,280,sea='#a81f2c',land='#d9a820',glow='#ff5a78'),5,f'{p}-red','opacity:0')}{big('HOUSE OF M',540,300,128,'#f7c948',f'{p}-t')}{cracks(f'{p}-ck',540,820,12,1100,'#ffd3dc',8,62,z=8)}
{cast(P(p,'wan',WRAITH,540,.8,y=1290,aura='#ff3b5c'),z=9)}{flash(f'{p}-fl')}""", """
tl.set('.§-ck',{strokeDasharray:1,strokeDashoffset:1},0); slam('t',@[house],10); arm("wan","L",@[she],140,.3); arm("wan","R",@[she],-140,.3); draw('.§-ck',@[rewrote]-.1,.4,.01); flash('fl',@[reality],1,.6); shake(@[reality],18,.5); tl.set('#§-red',{opacity:1},@[reality]+.04); fadeout('.§-ck',@[reality]+.1,.3); spin('rays',40,'540 820'); tl.fromTo('#§-e2',{scale:1.25},{scale:1,duration:.6,ease:'back.out(2)'},@[reality]+.04);
""", [("riser","@[reality]",.5),("impact-bass-2","@[reality]",1.0)])
shot(N, 3, 2, "#4a0f1c", lambda p: f"""{sky('#3a0a18','#a8432a')}{rays(p,540,700,18,1700,'#f7c948',.16)}{mbanner(p,130,300,190,520)}{mbanner(p,950,300,190,520)}{F(p,'#2a0a14')}{king(p)}{crown(p,540,560,1.25)}
{cast(P(p,'l',LOGAN,185,1.0),P(p,'e',EMMA,900,1.0),z=8,cid=f'{p}-gd')}{T('MUTANTS RULE',540,320,620,'t',p,bg='#f2c230',size=66)}{pts(p,'fall',40,63,(0,1080,-900,0),sizes=(8,16),colors=('#f2c230','#f7e6b0','#ff5a78'),sp=(200,380),a=30,L=2300)}""", """
slam('t',@[ruled],9); hop(['#§-l','#§-e'],@[world],36,.1); tl.set('#§-crown',{opacity:0},0); tl.set('#§-crown',{opacity:1},@[crown]-.45); tl.fromTo('#§-crown',{y:-520,rotation:-14},{y:0,rotation:0,duration:.45,ease:'bounce.out'},@[crown]-.45); arm("king","L",@[magneto],110,.35); arm("king","R",@[magneto],-110,.35); shake(@[crown],8,.3);
""", [("impact-bass-1","@[ruled]",.7),("sparkle","@[crown]",.7)])
shot(N, 3, 1, "#7aa85a", lambda p: f"""{sky('#f2a86a','#f7dc9a')}{S('<circle cx="800" cy="520" r="130" fill="#fff0b8"/>',1)}{palace(p,300,1185,.7)}{S(tree(p,950,1190,1.15)+tree(p,60,1190,1.0),2)}{F(p,'#5f9a4a')}
{cast(P(p,'wan',MOM,540,1.7),z=7)}{cast(P(p,'bil',BILLY,235,1.1),P(p,'tom',TOMMY,845,1.1),z=8,cid=f'{p}-kids')}{hearts(p,12,(250,830,500,1100),64)}""", """
slide('bil',.05,-420,0,.55); slide('tom',.05,420,0,.55); arm("wan","L",@[had],75,.35); arm("wan","R",@[had],-75,.35); hop(['#§-bil','#§-tom'],@[boys],60,.1); hop('#§-wan',@[back],26);
""", [("sparkle","@[boys]",.6)])
shot(N, 3, 1, "#1a1020", lambda p: f"""{sky('#1a1020','#a8432a')}{earth(p,f'{p}-e2',540,560,230,sea='#a81f2c',land='#d9a820',glow='#ff5a78',z=3)}{G(earth(p,f'{p}-e1',540,560,230,z=4),4,f'{p}-blue','opacity:0')}{redcity(p)}{F(p,'#1c0d18')}
{cast(P(p,'lo',WOLVIE,540,1.6),z=8)}{cast(P(p,'sp',SPIDEY,215,1.35),P(p,'st',STEVE,865,1.35),z=7)}{cracks(f'{p}-ck',540,560,12,1100,'#ffffff',9,66,z=9)}{scrap(p,67,16,(60,1020,300,900),z=11,cols=('#a81f2c','#d9a820','#7a1420'))}{flash(f'{p}-fl')}""", """
tl.set('.§-ck',{strokeDasharray:1,strokeDashoffset:1},0); tl.set('.§-scrap',{opacity:0},0); hop(['#§-sp','#§-lo','#§-st'],@[heroes],44,.1); fadein('blue',@[truth],.2); punch(@[truth],1.1,.5); draw('.§-ck',@[dream],.4,.02); flash('fl',@[apart],.8,.5); shake(@[apart],18,.5); fadeout('.§-ck',@[apart]+.2,.3);
tl.set('.§-scrap',{opacity:1},@[apart]); gsap.utils.toArray('.§-scrap').forEach(function(e,i){ tl.fromTo(e,{x:0,y:0,rotation:0},{x:(i%2?1:-1)*(60+i*18),y:700+i*20,rotation:i*50,duration:1.2,ease:'power1.in'},@[apart]); });
""", [("whoosh","@[truth]",.5),("impact-bass-1","@[apart]",.9)])
# 4 breaking point
shot(N, 4, 1, "#12060c", lambda p: f"""{sky('#12060c','#5a1020')}{F(p,'#0e050a')}{bolt(p,540,760,.95)}{G(cast(P(p,'mag',dark(MAGNETO,'#050305'),215,1.75),z=6)+S('<rect x="172" y="706" width="26" height="20" fill="#ff3b3b"/><rect x="232" y="706" width="26" height="20" fill="#ff3b3b"/>',7),6,f'{p}-m')}
{hexball(p,f'{p}-hx',330,990,230,z=9)}{cast(P(p,'pie',PIETRO,330,1.6),z=10,cid=f'{p}-pw')}{cast(P(p,'wan',WRAITH,760,1.7,aura='#ff3b5c'),z=10,cid=f'{p}-ww')}{scrap(p,81,16,(380,1040,350,1000),z=9)}{flash(f'{p}-fl','#ff3b3b')}""", """
tl.set(['#§-pw','#§-hx','#§-ww'],{opacity:0},0); arm("mag","R",@[magneto],-88,.25); shake(@[rage],10,.4); gsap.utils.toArray('.§-scrap').forEach(function(e,i){ tl.fromTo(e,{x:-500,y:i*9,rotation:0},{x:500,rotation:i*40,duration:1.3,ease:'power2.in'},@[killed]-1.05+i*.02); tl.to(e,{opacity:0,duration:.3},@[killed]+.4); });
flash('fl',@[killed],.9,.5); shake(@[killed],22,.5); to('b1',@[killed],{x:-60,y:-50,rotation:-12},.5,'power3.out'); to('b2',@[killed],{x:70,y:130,rotation:16,opacity:.35},.9,'power2.in'); fadeout('b1',@[wanda],.3); fadeout('b2',@[wanda],.3); fadeout('m',@[wanda]-.1,.3);
tl.set('#§-ww',{opacity:1},@[wanda]); slide('ww',@[wanda],420,0,.4); arm("wan","L",@[brought]-.1,95,.3); tl.fromTo('#§-hx',{opacity:0,scale:.2},{opacity:1,scale:1,duration:.4,ease:'back.out(2)'},@[brought]); fadein('pw',@[back]-.1,.25); fadeout('hx',@[back]+.15,.5);
""", [("riser","@[killed]",.4),("impact-bass-2","@[killed]",1.0),("sparkle","@[back]",.6)])
shot(N, 4, 1, "#0a0408", lambda p: f"""{sky('#0a0408','#3a0a1c')}{F(p,'#080306')}{light(p,540,700,'#ff8aa0',.14)}{cast(P(p,'wan',WRAITH,540,2.1),z=7)}{cracks(f'{p}-ck',540,830,8,520,'#ff5a78',8,83,z=9)}{pts(p,'rise',30,84,(100,980,700,1500),sizes=(8,18),colors=RED,sp=(60,140),a=20,L=800)}""", """
tl.set('.§-ck',{strokeDasharray:1,strokeDashoffset:1},0); tl.fromTo('#§-wan',{scale:1,transformOrigin:'50% 40%'},{scale:1.15,duration:D},0); draw('.§-ck',@[broke]-.15,.4,.03); shake(@[broke],12,.4);
""", [("impact-bass-1","@[broke]",.7)])
no_more(N, 4)
# 5 M-Day
GRID = [LOGAN, STORM, CYC, COLOSSUS, KURT, EMMA, MAGIK, BEAST, POLARIS]
shot(N, 5, 2, "#1d2a44", lambda p: f"""{sky('#1a2440','#6a7aa0')}{G(earth(p,f'{p}-e1',540,760,300),4,f'{p}-ew')}{F(p,'#141a2c')}
<div id="{p}-grid" class="layer" style="z-index:8">{"".join(photo(p,f'{p}-g{k}',230+(k%3)*310,420+(k//3)*300,280,285,mini(p,l,70,30,.8,f'g{k}')+f'<g class="{p}-off" opacity="0"><rect width="300" height="300" fill="#23232c"/>{mini(p,dict(dark(l,"#4a4a58"),claws=False),70,30,.8,f"d{k}")}</g>',(-3,2,-1)[k%3],bg=('#d9a86a','#8fb4cf','#c98a9a')[k%3]) for k,l in enumerate(GRID))}</div>{flash(f'{p}-fl')}""", """
flash('fl',.02,1,.7); tl.fromTo('#§-ew',{scale:.7},{scale:1.05,duration:1.3,ease:'power2.out'},0); fadeout('ew',@1-.1,.25); tl.set('.§-photo',{opacity:0},0); pop('.§-photo',@[across]-.1,.07);
gsap.utils.toArray('.§-off').forEach(function(e,i){ tl.to(e,{opacity:1,duration:.12},@[millions]+[4,0,7,2,8,5,1,6,3][i]*.2); }); shake(@[powers],10,.4); to('grid',@[millions],{scale:.96},1.6,'none');
""", [("whoosh","0.05",.5),("pop","@[millions]",.6),("pop","@[mutants]",.6),("impact-bass-1","@[powers]",.8)])
shot(N, 5, 1, "#1a0a12", lambda p: f"""{sky('#1a0a12','#5a1a2a')}{rays(p,540,760,16,1700,'#c4213a',.14)}{city(p,1180,91,['#1d1420','#150e18'],win=None,hmin=260,hmax=560)}{F(p,'#100810')}{big('M-DAY',540,530,245,'#f3e7c9',f'{p}-t',sh='#a81f2c',rot=-3)}{T('MUTANTS LOST THEIR POWERS',540,800,820,'s',p,bg='#a81f2c',color='#fff',size=42)}
{cast(P(p,'c',dark(CYC,'#3d3846'),300,.95),P(p,'s',dark(STORM,'#3d3846'),540,.95),P(p,'k',dark(KURT,'#3d3846'),780,.95),z=7)}""", """
slam('t',@[m-day],22); slide('s',@[m-day]+.12,-900,0,.3); spin('rays',25,'540 760');
""", [("impact-bass-2","@[m-day]",1.0)])
shot(N, 5, 2, "#0d1220", lambda p: f"""{sky('#0d1220','#33304e')}{F(p,'#0b0e1a')}{light(p,540,640,'#c9b0f0',.18)}{cast(P(p,'wan',WANDA,540,1.8),z=7,cid=f'{p}-ww')}{photo(p,f'{p}-ph',540,930,520,520,mini(p,BILLY,22,75,.6,'b')+mini(p,MOM,85,20,.8,'w')+mini(p,TOMMY,178,75,.6,'t'),-4,bg='#e2a96a')}
{pts(p,'rise',60,92,(300,780,600,1300),sizes=(8,22),colors=RED,sp=(120,240),a=30,L=700,z=9)}{G('<div class="layer" style="background:#05060c"></div>',19,f'{p}-blk','opacity:0')}""", """
tl.set('#§-ph',{opacity:0},0); tl.set('.§-pt',{opacity:0},0); fadein('.§-pt',@[disappeared]-.3,.2); fadeout('.§-pt',@1+.2,.6); to('ww',@[disappeared]-.05,{opacity:0,y:-90},.8,'power1.in'); tl.fromTo('#§-ph',{y:-1000,rotation:-20},{y:0,rotation:0,duration:.8,ease:'power2.out'},@1-.05); tl.set('#§-ph',{opacity:1},@1-.05); to('#§-ph',@[children],{scale:1.1},1.6,'sine.inOut'); to('blk',D-.75,{opacity:.85},.7,'none');
""", [("whoosh","@[disappeared]",.6)])
