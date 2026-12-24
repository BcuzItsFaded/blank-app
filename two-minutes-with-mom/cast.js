/* The people. Units: neck base = (0,0), shoulders y~104, waist y~345, feet y~700. */
const WARM={rim:'rgba(255,222,165,.85)',lit:'255,205,140',sh:'60,30,50',sa:.34},LAB={rim:'rgba(150,225,255,.8)',lit:'120,200,255',sh:'6,16,46',sa:.6},NIGHT={rim:'rgba(255,190,120,.8)',lit:'255,180,110',sh:'20,14,50',sa:.5};
const curls=(n,f,c,w)=>{for(let i=0;i<n;i++){const [a,b,r]=f(i/(n-1),i);ell(a,b,r||w,(r||w)*.96,c)}};
const LOOK={
 maya:{skin:'#b97f5b',shade:'#965f44',hair:'#2e1b16',hl:'#5a382b',top:'#3b5f73',top2:'#325264',pants:'#27313f',lip:'#a04f47',seed:0,mole:true,
  hairBack(t,o){path('M-74 -70C-86 -150 -40 -182 2 -182C48 -182 88 -148 76 -62C80 -20 66 10 48 26L-46 26C-66 10 -78 -20 -74 -70Z',this.hair)},
  hairFront(t,o){path('M-70 -58C-84 -146 -40 -184 4 -184C50 -184 86 -146 72 -56C68 -88 58 -108 34 -124C10 -112 -34 -108 -52 -92C-62 -82 -66 -70 -70 -58Z',this.hair);path('M34 -126C6 -122 -36 -120 -58 -92M40 -128C60 -112 68 -92 71 -70M10 -178C-24 -168 -52 -146 -62 -112',null,this.hl,3)},
  over(t,o){braid(t,56,14,30,212,this.hair,this.hl,17)}, // her braid, worn forward
  chest(t,o,br){path(`M-52 ${46+br}L0 ${128+br}L52 ${46+br}L30 34L-30 34Z`,'#e9e2d4');path(`M-30 34L0 ${112+br}L30 34Z`,this.skin);path(`M-56 ${44+br}L-6 ${150+br}L-4 345M56 ${44+br}L6 ${150+br}L4 345`,null,'rgba(20,34,46,.5)',5);if(o.neck!==0)necklace(0,40,1,br)}},
 lucy:{skin:'#bd8460',shade:'#986147',hair:'#33201a',hl:'#61402f',top:'#c9a24e',top2:'#b8913f',pants:'#77818f',lip:'#9c4f48',seed:1.4,mole:true,tired:true,
  hairBack(t,o){at(10,-196+Math.sin(t*2)*1,1,0,()=>{ell(0,0,46,38,this.hair);for(let i=0;i<5;i++)path(`M${-30+i*15} ${-22-(i%3)*5}q${(i-2)*5} -16 ${(i-2)*9} ${-9-hash(i)*7}`,null,this.hair,3.4);path('M-28 -8C-10 -30 20 -28 32 -4M-22 12C0 -8 22 -6 30 12',null,this.hl,3)});path('M-73 -62C-84 -148 -40 -178 2 -178C46 -178 86 -146 74 -58C74 -36 66 -20 58 -10L-56 -10C-66 -20 -74 -40 -73 -62Z',this.hair)},
  hairFront(t,o){path('M-71 -62C-82 -146 -40 -182 2 -182C46 -182 84 -146 72 -60C66 -98 44 -122 4 -124C-40 -122 -62 -98 -71 -62Z',this.hair);path('M-60 -96C-46 -134 -18 -158 6 -170M60 -98C48 -134 26 -156 10 -170',null,this.hl,3);
   for(const [a,b,c2,d] of[[-66,-74,-82,-14],[-58,-96,-64,-34],[67,-74,80,-20],[-20,-124,-36,-92],[18,-124,34,-98]])path(`M${a} ${b}Q${c2+Math.sin(t*1.3+a)*3} ${(b+d)/2} ${mix(a,c2,.7)+Math.sin(t*1.6+b)*4} ${d}`,null,this.hair,4)},
  chest(t,o,br){path(`M-44 40Q0 ${92+br} 44 40L38 32L-38 32Z`,this.skin);path(`M-46 40Q0 ${98+br} 46 40`,null,'rgba(110,76,20,.55)',6);ell(-58,150+br,22,14,'rgba(255,248,225,.5)',.4);ell(-44,170+br,9,7,'rgba(255,248,225,.45)');path('M-60 250q30 14 50 60M60 230q-24 30 -30 80',null,'rgba(110,76,20,.3)',4);if(o.neck)necklace(0,42,1,br)}},
 doc:{skin:'#c99a7c',shade:'#9c7058',hair:'#c9ccd2',hl:'#eef0f4',brow:'#a9adb5',top:'#e4e9ee',top2:'#d3dae1',pants:'#39424f',lip:'#8f5a50',seed:.6,old:true,wide:1.1,
  hairFront(t,o){path('M-70 -58C-80 -140 -46 -178 0 -178C50 -178 82 -142 72 -58C66 -92 60 -112 46 -128C20 -146 -30 -142 -48 -124C-62 -108 -66 -84 -70 -58Z',this.hair);path('M-40 -132C-14 -152 24 -152 44 -134M-50 -146C-20 -170 30 -170 54 -146',null,this.hl,3);
   for(const d of[-1,1]){x.strokeStyle='#2c3440';x.lineWidth=4;x.beginPath();x.ellipse(d*28+(o.turn||0)*15,-64,23,19,0,0,TAU);x.stroke();ell(d*28+(o.turn||0)*15,-64,22,18,'rgba(170,220,255,.16)');line([[d*50+(o.turn||0)*13,-66],[d*70,-72]],'#2c3440',4)}line([[-6+(o.turn||0)*15,-66],[6+(o.turn||0)*15,-66]],'#2c3440',4)},
  chest(t,o,br){path(`M-34 36L0 ${120+br}L34 36Z`,'#7f95ac');path(`M-6 ${70+br}L6 ${70+br}L10 ${130+br}L0 ${150+br}L-10 ${130+br}Z`,'#33506e');path(`M-60 44L-8 ${190+br}L0 345M60 44L8 ${190+br}`,null,'rgba(90,105,122,.6)',6);rect(40,170+br,50,5,'rgba(90,105,122,.6)');rect(52,150+br,5,26,'#33506e');rect(62,154+br,5,22,'#b0453a')}}
};
LOOK.teen={...LOOK.maya,top:'#b4574d',top2:'#a04c43'};LOOK.maya0={...LOOK.maya,over:null};
LOOK.waitress={...LOOK.lucy,top:'#5f8f8a',top2:'#547f7b',tired:false,chest(t,o,br){LOOK.lucy.chest.call(this,t,{...o,neck:1},br);path('M-62 110L62 110L74 345L-74 345Z','#efe6d2');rect(-60,60+br,46,18,'#efe6d2');x.fillStyle='#5a4a30';x.font='600 14px Arial';x.textAlign='center';x.fillText('LUCY',-37,74+br)}};
LOOK.lucy2={...LOOK.lucy,tired:false,top:'#8a6aa0',top2:'#7a5c90',chest(t,o,br){path(`M-44 40Q0 ${92+br} 44 40L38 32L-38 32Z`,this.skin);necklace(0,42,1,br)}};
LOOK.girl={...LOOK.maya,top:'#e08a6a',top2:'#d27a5a',over:null,chest(){},hairBack(t){for(const d of[-1,1])at(d*70,-110,1,d*.35,()=>{ell(0,36,22,46,this.hair);ell(0,-4,13,10,'#f2c14e')});LOOK.maya.hairBack.call(this,t)}};
LOOK.girlDown={...LOOK.girl,hairBack(t){LOOK.maya.hairBack.call(this,t)}};
function braid(t,a,b,c,d,h,hl,w){const n=7;for(let i=0;i<n;i++){const u=i/(n-1),px=mix(a,c,u)+Math.sin(u*3)*14,py=mix(b,d,u);for(const s of[-1,1])ell(px+s*w*.38,py,w*(1-u*.3),w*.92,h,s*.7);path(`M${px-w*.6} ${py-6}Q${px} ${py+8} ${px+w*.7} ${py-8}`,null,hl,2.6)}
  ell(c+2,d+12,9,7,'#c9d3da');path(`M${c-8} ${d+16}q4 24 10 30q8 -12 6 -30Z`,h)}
/* silver chain with a small heart pendant */
function necklace(a,b,s,br=0){at(a,b,s,0,()=>{path(`M-34 -6Q-20 ${46+br} 0 ${58+br}Q20 ${46+br} 34 -6`,null,'#dfe6ec',2.6);pendant(0,70+br,.34)})}
function pendant(a,b,s,rot=0){at(a,b,s,rot,()=>{ell(0,-34,7,7,'#aeb9c4');ell(0,0,32,32,'#c3ced8');ell(0,0,27,27,'#e9eff4');path('M0 16C-26 -2 -16 -20 -5 -15Q-1 -13 0 -8Q1 -13 5 -15C16 -20 26 -2 0 16Z','#8d9baa');path('M-20 -16A26 26 0 0 1 4 -26',null,'#fff',4)})}

function person(t,o={}){const c=LOOK[o.who],L=o.light||WARM,wd=c.wide||.92,amp=1+(o.sob||0)*3,br=Math.sin(t*(2+(o.sob||0)*9)+1)*2.4*amp;
  at(o.x??360,o.y??640,o.s||1,o.lean||0,()=>{
    if(o.full){const p=o.walk??null;for(const d of[-1,1]){const hx=d*42,ph=p===null?0:p+(d>0?Math.PI:0),fx=d*48+(p===null?0:Math.sin(ph)*24),fy=690-(p===null?0:Math.max(0,Math.cos(ph))*44),j=o.sit?[d*66,408]:ik(hx,330,fx,fy,188,182,-d*.35),e=o.sit?[d*60,630]:[j[2],j[3]];
      limb(hx,330,j[0],j[1],o.sit?88:76,o.sit?84:54,c.pants);limb(j[0],j[1],e[0],e[1],o.sit?70:54,38,c.pants);ell(e[0]+d*10,e[1]+10,38,17,o.who==='lucy'?'#e8dccb':'#2b2a30')}}
    const BT=o.full?350:720,T=`M${-118*wd} ${116+br}C${-106*wd} ${62+br} -62 54 -34 34L34 34C62 54 ${106*wd} ${62+br} ${118*wd} ${116+br}C${108*wd} 190 ${92*wd} 250 ${94*wd} 350L${94*wd} ${BT}L${-94*wd} ${BT}L${-94*wd} 350C${-92*wd} 250 ${-108*wd} 190 ${-118*wd} ${116+br}Z`;
    if(c.hairBack)at((o.turn||0)*4,br*.4,1,o.tilt||0,()=>c.hairBack(t,o));
    path(T,c.top);x.save();x.clip(new Path2D(T));if(c.chest)c.chest(t,o,br);const g=x.createLinearGradient(-120,0,120,0);g.addColorStop(0,`rgba(${L.sh},${L.sa})`);g.addColorStop(.6,`rgba(${L.sh},0)`);g.addColorStop(1,`rgba(${L.lit},.18)`);x.fillStyle=g;x.fillRect(-140,0,280,730);x.restore();
    path(`M${118*wd} ${116+br}C${108*wd} 190 ${92*wd} 250 ${94*wd} 350`,null,L.rim,4);
    limb(0,-6,0,38,42,50,c.shade);if(o.neck&&o.who==='lucy'||c===LOOK.maya&&o.neck!==0)path('M-30 34Q-22 52 -16 62M30 34Q22 52 16 62',null,'#dfe6ec',2.4);
    head(t,o,c,br,L);if(c.over)c.over(t,o);
    if(o.item)o.item(br);
    for(const d of[-1,1]){if((d<0?o.lh:o.rh)===null)continue;const tg=(d<0?o.lh:o.rh)||[d*128,352+br],sx=d*96*wd,sy=102+br,f=clamp(Math.hypot(tg[0]-sx,tg[1]-sy)/230,.5,1),A=ik(sx,sy,tg[0],tg[1],145*f,138*f,1),B=ik(sx,sy,tg[0],tg[1],145*f,138*f,-1),j=d*A[0]+A[1]*.6>d*B[0]+B[1]*.6?A:B,sk=d>0?c.skin:c.shade;
      const short=c===LOOK.lucy||c===LOOK.waitress||c===LOOK.girl||c===LOOK.girlDown;limb(sx,sy,j[0],j[1],short?48:58,short?38:46,short?sk:c.top2);limb(j[0],j[1],j[2],j[3],short?37:46,short?24:32,short?sk:c.top2);if(short)limb(sx,sy,mix(sx,j[0],.6),mix(sy,j[1],.6),62,56,c.top2);
      if(d>0){line([[sx+24,sy],[j[0]+17,j[1]]],L.rim,3)}
      const an=Math.atan2(j[3]-j[1],j[2]-j[0]);if(o.who==='maya'&&d<0)at(mix(j[0],j[2],.86),mix(j[1],j[3],.86),1,an,()=>{rect(-15,-21,30,42,'#1c2733');rect(-11,-15,22,30,o.flash&&Math.sin(t*9)>0?'#ff6a55':'#7fe6ff')});
      hand(j[2],j[3],an,o.hs||.9,sk,(d<0?o.lc:o.rc)??.35,o.spread??.35)}
    if(o.top)o.top(br)})}

/* expression: mouth, smile, sad, wide (startled), closed, tear, blush, look, turn, tilt */
function head(t,o,c,br,L){const smile=o.smile||0,sad=o.sad||0,wide=o.wide||0,mouth=o.mouth||0,turn=o.turn||0,lk=o.look||[0,0],kid=o.kid?1.18:1;
  at(turn*4,br*.4,1,o.tilt||0,()=>{
    for(const d of[-1,1])ell(d*68-turn*7,-58,11,18,d>0?c.skin:c.shade);
    const sh='M0 28C-22 28 -42 12 -56 -10C-68 -32 -70 -50 -69 -70C-70 -132 -40 -160 1 -160C44 -160 72 -130 70 -70C70 -48 68 -30 56 -8C42 12 22 28 0 28Z';path(sh,c.skin);
    x.save();x.clip(new Path2D(sh));const g=x.createLinearGradient(-72,0,74,0);g.addColorStop(0,`rgba(${L.sh},${L.sa})`);g.addColorStop(.6,`rgba(${L.sh},.04)`);g.addColorStop(1,`rgba(${L.lit},.3)`);x.fillStyle=g;x.fillRect(-90,-180,180,220);
    const bl=.2+sad*.16+smile*.12;for(const d of[-1,1])glow(d*38+turn*14,-32,24,'214,84,70',bl);if(sad>.4)glow(turn*15,-34,17,'214,70,60',.26);
    if(c.old)for(const d of[-1,1]){path(`M${d*18+turn*15} -26Q${d*34+turn*15} -14 ${d*32+turn*15} 0M${d*50+turn*12} -74l${d*8} -5M${d*50+turn*12} -66l${d*9} 2`,null,'rgba(90,50,36,.4)',2.6)}
    x.restore();path('M69 -70C70 -48 68 -30 56 -8C42 12 22 28 0 28',null,L.rim,3);
    x.save();x.translate(turn*16,lk[1]*2);
    const cl=Math.max(o.closed||0,blink(t,c.seed)*(wide>.5?0:1)),op=clamp((1-cl)*(1+wide*.5-smile*.22-sad*.1-(c.tired?.16:0)),0,1.6);
    for(const d of[-1,1]){const ex=d*28,ey=-64,s=kid*(1-d*turn*.06);at(ex,ey,s,0,()=>{
      if(c.tired)path('M-14 14Q0 22 14 13',null,'rgba(96,48,66,.5)',5);
      if(op<.18){path(smile>.35&&sad<.9?'M-16 3Q0 -11 16 3':'M-16 -1Q0 11 16 -1',null,'#1d100c',4);for(const q of[-1,0,1])line([[q*11,smile>.35&&sad<.9?-3:5],[q*14,smile>.35&&sad<.9?-7:11]],'#1d100c',2.4)}
      else{const lid=`M-17 1C-9 ${-15*op} 9 ${-15*op} 17 1C9 ${10*op} -9 ${10*op} -17 1Z`;path(lid,'#f6efe6');x.save();x.clip(new Path2D(lid));const ix=lk[0]*7,iy=lk[1]*4-1;ell(ix,iy,9.6,9.8,'#4a2c18');ell(ix,iy+3,6,5,'#8a5a30');ell(ix,iy,4.7-wide*1.2,4.7-wide*1.2,'#0c0604');ell(ix+3.4,iy-3.6,2.8,2.8,'#fff');ell(ix-3,iy+3.6,1.5,1.5,'rgba(255,255,255,.7)');if(o.tear)ell(0,8*op,15,3.4,`rgba(225,244,255,${.75*o.tear})`);x.restore();
        path(`M-18 1C-9 ${-16*op} 9 ${-16*op} 18 1`,null,'#1d100c',4.2);if(!c.old)line([[d*17,0],[d*23,-6]],'#1d100c',3)}});
      const by=-92-wide*9;line([[ex-d*14,by-sad*9+3],[ex+d*2,by-5+sad*1],[ex+d*17,by+3+sad*5]],c.brow||c.hair,c.old?6:5)}
    path('M1 -52C2 -42 -5 -34 -6 -30C-2 -26 6 -26 9 -29',null,'rgba(90,40,26,.6)',3.2);if(c.mole)ell(41,-39,2.6,2.6,'#4a2416');
    const mw=17+smile*9-mouth*2,mh=mouth*15+wide*5*(1-mouth),q=sad*Math.sin(t*17)*1.1,cy=-4-smile*7+sad*4*(1-smile),m=`M${-mw} ${cy+q}Q0 ${-4-mh*.4+smile*4-sad*4*(1-smile)} ${mw} ${cy-q}Q0 ${-3+mh*1.5+smile*11-sad*2*(1-smile)} ${-mw} ${cy+q}Z`;
    path(m,mh>3||smile>.5?'#4a1512':c.lip,c.lip,3.6);if(mh>4||smile>.5){x.save();x.clip(new Path2D(m));rect(-mw,-12-mh*.2,mw*2,9+smile*3,'#fbf5ec');ell(0,4+mh,mw*.6,mh*.35,'#c0594f');x.restore()}
    if(c.old)path('M-8 14Q0 17 8 14',null,'rgba(90,50,36,.35)',2.4);
    if(o.tear)for(const d of[-1,1]){const l=clamp(o.tear)*46,a=d*31;path(`M${a} -52Q${a+d*6} -34 ${a+d*2} ${-52+l}`,null,'rgba(225,244,255,.62)',4);const u=(t*.55+(d>0?.5:0))%1;fade(Math.sin(u*Math.PI)*o.tear,()=>ell(a+d*4,-50+u*62,4,6,'rgba(235,249,255,.95)'))}
    x.restore();c.hairFront(t,o)})}

/* seen from behind, for the embrace */
function personBack(t,o){const c=LOOK[o.who],L=o.light||WARM,br=Math.sin(t*2+2)*2.4+Math.sin(t*19)*(o.sob||0)*1.4;at(o.x,o.y,o.s,o.lean||0,()=>{if(o.legs)for(const d of[-1,1]){limb(d*44,460,d*46,690,80,42,c.pants);ell(d*48,696,34,14,'#2b2a30')}
  const T=`M-112 ${112+br}C-100 60 -58 50 -32 30L32 30C58 50 100 60 112 ${112+br}C108 200 100 260 104 480L-104 480C-100 260 -108 200 -112 ${112+br}Z`;path(T,c.top);x.save();x.clip(new Path2D(T));const g=x.createLinearGradient(-120,0,120,0);g.addColorStop(0,`rgba(${L.sh},${L.sa+.1})`);g.addColorStop(1,`rgba(${L.sh},.05)`);x.fillStyle=g;x.fillRect(-140,0,280,500);path('M-60 130Q0 160 64 126M-50 220Q0 236 56 214',null,'rgba(20,20,30,.16)',6);x.restore();path(`M112 ${112+br}C108 200 100 260 104 480`,null,L.rim,4);limb(0,-10,0,34,44,52,c.shade);
  at(0,0,1,o.tilt||0,()=>{for(const d of[-1,1])ell(d*68,-56,11,18,c.shade);const h='M0 6C-46 6 -76 -30 -75 -76C-76 -146 -40 -184 2 -184C48 -184 80 -146 76 -76C76 -30 46 6 0 6Z';
    if(o.who==='lucy'){path(h,c.hair);for(let i=0;i<8;i++)path(`M${-56+i*16} ${-8-Math.abs(i-3.5)*8}Q${-40+i*11} -90 ${-6+i*2} -150`,null,c.hl,2.6);ell(4,-168,50,42,c.hair);path('M-30 -176C-10 -200 26 -196 40 -170M-26 -152C-4 -172 24 -170 36 -150',null,c.hl,3);for(let i=0;i<6;i++)path(`M${-50+i*20} -6q${(hash(i)-.5)*20} 16 ${(hash(i*3)-.5)*22} 26`,null,c.hair,4)}
    else{path(h,c.hair);for(let i=0;i<9;i++)path(`M${-62+i*15.5} ${-60-Math.abs(i-4)*6}Q${-30+i*8} -30 ${-8+i*2} 0`,null,c.hl,2.6);braid(t,0,4,o.bx??-10,190,c.hair,c.hl,23)}
    path('M4 -184C48 -184 80 -146 76 -76C76 -50 66 -26 50 -12',null,L.rim,3)})})}

/* the newborn; origin = middle of the bundle, head towards -x */
function baby(t,a,b,s,rot,o={}){const cry=o.cry||0,sl=o.sleep||0;at(a,b,s*(1+Math.sin(t*2.2)*.008),rot+Math.sin(t*15)*cry*.02,()=>{const bl='#f3e3b3',bs='#dcc48a';
  path('M-60 -58C-10 -78 90 -64 150 -22C172 0 166 26 146 36C86 66 -10 74 -60 58C-90 40 -90 -40 -60 -58Z',bl);path('M-60 58C-10 74 86 66 146 36C166 26 172 0 150 -22C140 20 40 50 -72 34Z',bs);path('M-40 -60C0 -20 60 10 158 4M-48 56C10 30 30 -10 60 -58',null,'rgba(150,110,50,.4)',4);
  for(const [p,q] of[[20,-34],[80,-24],[52,28],[110,18],[-6,30],[128,-4]])path(`M${p} ${q-8}l2.6 5.4l6 .8l-4.4 4l1.2 6l-5.4 -3l-5.4 3l1.2 -6l-4.4 -4l6 -.8Z`,'#8fb4c4');
  at(-92,0,1,-1.05+(o.face||0)+Math.sin(t*3.1)*cry*.12,()=>{ell(0,6,60,62,'#f3e3b3');ell(0,0,53,55,mixRGB([204,146,112],[218,126,100],cry));glow(-26,14,20,'225,90,80',.35);glow(26,14,20,'225,90,80',.35);
    path('M-22 -48Q0 -62 24 -46M-6 -54q8 -10 18 -4',null,'#3a241c',4);const e=cry>.4;for(const d of[-1,1]){if(e){path(`M${d*32} -4Q${d*20} -10 ${d*10} 2M${d*32} 4Q${d*20} 2 ${d*12} 4`,null,'#5a2a20',3.4);line([[d*8,-16],[d*30,-22]],'#7a4a36',3.4);ell(d*34,14+((t*1.4+d)%1)*18,3,5,'rgba(235,249,255,.9)')}else{path(`M${d*30} 2Q${d*20} ${10} ${d*10} 2`,null,'#4a2418',3.4);path(`M${d*10} -15Q${d*20} -20 ${d*30} -15`,null,'rgba(110,64,46,.6)',3)}}
    ell(0,12,6,4,'rgba(160,80,60,.45)');if(e){const m=(.6+.4*Math.sin(t*9))*cry;path(`M-19 26Q0 ${20-m*5} 19 26Q${16} ${36+m*18} 0 ${38+m*18}Q-16 ${36+m*18} -19 26Z`,'#6a1c1c','#a8483e',3);ell(0,38+m*9,9,5,'#d0685e')}else path('M-9 28Q0 34 9 28',null,'#a8584a',3.6)});
  if(cry>.2)for(const d of[-1,1]){const w=Math.sin(t*8+d*2)*8;limb(-36,d*42,-60+w,d*78,20,15,'#cc9270');ell(-64+w,d*84,13,12,'#cc9270')}})}
const mixRGB=(a,b,u)=>`rgb(${a.map((v,i)=>Math.round(mix(v,b[i],u))).join(',')})`;
