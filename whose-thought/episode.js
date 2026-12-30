// WHOSE THOUGHT IS THAT? — uses the ink, light and VHS engine in ../counting-hour/film.js
/* ---------- the visitors ---------- */
const PALE='#98a493',SKIN='#b5a88c';
function slit(x,y,r,o,{px=0,py=0,p=.3}={}){           // eye whose lids close from the sides
  if(o<.06){line([[x,y-r],[x+1.5,y],[x,y+r]],3);return}
  oval(x,y,r*.8*o+4,r*1.12,{f:'rgba(42,32,44,.5)',w:0,s:0});oval(x,y,r*.8*o,r,{f:'#c9ccb0',w:3,j:.8});
  g.save();g.beginPath();g.ellipse(x,y,r*.8*o,r,0,0,TAU);g.clip();oval(x+px*r*.3,y+py*r*.35,r*.52,r*.6,{f:'#5b6a5c',w:2,j:.6});g.fillStyle=INK;g.beginPath();g.ellipse(x+px*r*.3,y+py*r*.35,r*p*.45,r*.46,0,0,TAU);g.fill();g.restore()}
const EYES=[[0,-30,46],[-78,-52,27],[80,-46,31],[-44,36,20],[50,40,17],[-118,4,16],[120,12,19],[-22,-112,16],[40,-106,21],[-84,58,11],[92,64,12]];
function visitor(t,{open=1,look=[0,0],body=1,tend=1,n=11}={}){ // head about 340 wide
  if(tend)for(let i=0;i<13;i++){const x=-108+i*18,L=(150+hash(i*3)*130)*tend;line([0,.25,.5,.75,1].map(k=>[x*(1-k*.15)+sin(t*1.5+i*1.9+k*4)*22*k,78+k*L]),mix(9,5,hash(i)),INK,.6);line([0,.25,.5,.75,1].map(k=>[x*(1-k*.15)+sin(t*1.5+i*1.9+k*4)*22*k,78+k*L]),mix(5,2.4,hash(i)),'#7f8b7d',.6)}
  const b=sin(t*2.1)*3;ink([[0,-172-b],[84,-160],[148,-104],[172-b,-20],[146,58],[82,96],[0,106+b],[-82,96],[-146,58],[-172+b,-20],[-148,-104],[-84,-160]],{f:PALE,w:5,hatch:.42,hs:8});
  for(const d of[-1,1])for(let i=0;i<4;i++)line([[d*(18+i*30),-164+i*14],[d*(30+i*30),-140+i*12+sin(t*2+i)*2],[d*(16+i*32),-122+i*10],[d*(38+i*30),-104+i*14]],2.6,'rgba(45,44,46,.6)');
  EYES.slice(0,n).forEach(([x,y,r],i)=>{const o=typeof open=='function'?open(i):open;slit(x,y,r,o,{px:look[0]+sin(t*.8+i)*.1,py:look[1],p:.3})})}
const threadPt=(a,b,k,t,s)=>[mix(a[0],b[0],k)+sin(k*7+t*1.3+s)*16*sin(k*PI),mix(a[1],b[1],k)];
function thread(a,b,t,s=0,k1=1,w=2){const p=[];for(let i=0;i<=10;i++)p.push(threadPt(a,b,i/10*k1,t,s));line(p,w+2,'rgba(20,18,18,.55)',.4);line(p,w,'#c3cab4',.4);const q=threadPt(a,b,((t*.4+hash(s))%1)*k1,t,s);dot(q[0],q[1],w*1.3,'#e6ead2')}

/* ---------- the townspeople ---------- */
function folk(kind,{look=[0,0],shut=0,smile=0,jaw=0,p=.24,tilt=0,inner=0,brow=0,t=0}={}){ // 0 Dobbs, 1 Mrs Hale, 2 postman; head 190 wide
  g.save();g.rotate(tilt);
  const hair=['#2c2826','#4b3a30','#3a3632'][kind],w=[88,82,96][kind],J=jaw*92;
  if(kind==1)ink([[-104,40],[-128,-30],[-108,-120],[-40,-172],[40,-172],[108,-120],[128,-30],[104,40],[80,60],[-80,60]],{f:hair,w:5,hatch:.7});
  for(const d of[-1,1])if(kind!=1)oval(d*(w+4),6,15,25,{f:SKIN,hatch:.6});
  ink([[0,-124],[w*.72,-112],[w,-60],[w+2,10],[w*.86,72+J*.5],[w*.46,122+J],[0,130+J],[-w*.46,122+J],[-w*.86,72+J*.5],[-w-2,10],[-w,-60],[-w*.72,-112]],{f:SKIN,w:4.5,hatch:.36,hs:8});
  if(kind==0){ink([[-92,-50],[-98,-112],[-52,-152],[30,-156],[92,-122],[94,-50],[78,-88],[20,-104],[-34,-96],[-60,-112],[-78,-86]],{f:hair,w:4})}
  if(kind==1){ink([[-84,-40],[-90,-112],[0,-150],[90,-112],[84,-40],[58,-88],[0,-76],[-58,-88]],{f:hair,w:4});for(const d of[-1,1])dot(d*88,52,8,BONE)}
  if(kind==2){ink([[-100,-84],[-112,-140],[0,-172],[112,-140],[100,-84]],{f:'#3b464b',w:4.5,hatch:.6});ink([[-104,-88],[0,-104],[104,-88],[84,-66],[0,-76],[-84,-66]],{f:'#1f2123',w:4});box(-17,-142,34,28,{f:'#8a8262',w:3})}
  for(const d of[-1,1]){const x=d*40,y=-18;eye(x,y,27,{px:look[0],py:look[1],p,skin:SKIN});
    if(shut>0){g.save();g.beginPath();g.arc(x,y,28,0,TAU);g.clip();g.fillStyle='#9a907a';g.fillRect(x-29,y-30,29*shut,60);g.fillRect(x+29-29*shut,y-30,30*shut,60);g.restore();for(const e of[-1,1])line([[x+e*29*(1-shut),y-26],[x+e*(29*(1-shut)+2),y],[x+e*29*(1-shut),y+26]],2.6)}
    line([[x-24,-60-brow*8+d*brow*4],[x,-68-brow*14],[x+24,-60-brow*8-d*brow*4]],5,hair)}
  if(kind==0){for(const d of[-1,1])oval(d*40,-18,37,34,{w:4.5});line([[-5,-20],[5,-20]],4.5)}
  line([[-4,8],[8,32],[-7,36]],3);
  if(jaw>.03){const o=jaw,cy=72+J*.45;oval(0,cy,34+o*18,8+o*62,{f:'#150d10',w:4.5},14);
    if(inner>0){g.save();g.beginPath();g.ellipse(0,cy,34+o*18,8+o*62,0,0,TAU);g.clip();for(let i=0;i<7;i++)line([[-42+i*14,cy+64],[-34+i*12+sin(t*3+i)*7,cy+36-inner*18],[-26+i*9+sin(t*3+i)*10,cy+30-inner*30]],6,'#7f8b7d');slit(0,cy-4,30*ss(0,.4,inner)+2,ss(.35,.8,inner),{px:sin(t*2)*.5*(inner<1)});g.restore()}}
  else mouth(0,76,mix(20,72,smile),mix(-2,48,smile),smile>.2?smile*26:0,smile>.2?floor(8+smile*10):0);
  g.restore()}
function torso(kind){ink([[-34,110],[-120,146],[-156,240],[-164,420],[164,420],[156,240],[120,146],[34,110]],{f:['#4c4f54','#6b5358','#3b464b'][kind],w:5,hatch:.6,hs:10});
  if(kind==0){ink([[-30,116],[0,168],[30,116]],{f:'#b8b299',w:3.5});ink([[-34,132],[0,148],[34,132],[34,166],[0,150],[-34,166]],{f:'#5d3f42',w:3.5})}
  if(kind==1)for(let i=-3;i<4;i++)dot(i*13,150-abs(i)*7,6.5,BONE);if(kind==2)for(let i=0;i<4;i++)dot(0,170+i*50,6,'#8a8262')}

/* ---------- the instructional diagram ---------- */
const PROFILE=[[250,740],[262,620],[214,560],[176,430],[186,270],[270,140],[420,84],[570,110],[674,206],[704,320],[700,372],[752,452],[716,474],[722,512],[706,528],[714,566],[690,612],[600,618],[566,650],[580,740]];
function head({door=0}={}){ink(PROFILE,{f:'#a79b82',w:8,hatch:.3,hs:10});
  const cave=[[250,400],[262,270],[344,178],[470,152],[584,196],[640,290],[632,400],[560,452],[430,470],[310,458]];ink(cave,{f:'#2c2a30',w:6});return cave}
function chair(x,y,s,back){at(x,y,s,0,()=>{for(const d of[-1,1])line([[d*48,60],[d*60,124]],9);if(back){ink([[-66,72],[-74,-60],[-48,-104],[0,-114],[48,-104],[74,-60],[66,72]],{f:'#5d4347',w:5,hatch:.6});for(const[a,b]of[[-28,-60],[28,-60],[0,-22],[-28,20],[28,20]])dot(a,b,4.5,INK)}
  else{ink([[-62,40],[-70,-60],[-46,-100],[0,-108],[46,-100],[70,-60],[62,40]],{f:'#5d4347',w:5,hatch:.6});box(-70,30,140,40,{f:'#6d5054',w:5})}
  for(const d of[-1,1])ink([[d*62,6],[d*88,6],[d*90,72],[d*62,72]],{f:'#6d5054',w:4.5})})}
function wee(o){at(0,0,.3,0,()=>{ink([[-40,120],[-56,220],[56,220],[40,120]],{f:'#4c4f54',w:9});folk(0,o)});for(const d of[-1,1])line([[d*10,64],[d*13,92]],6)}
function bulb(x,y,l,t){const a=sin(t*1.4)*6;line([[x,y-70],[x+a,y]],3);dot(x+a,y+9,9,l>.3?'#e8dcae':'#4b4739');glow(x+a,y+9,150,'#a5966a',l*.6)}

/* ---------- shots ---------- */
const F='FreeSans';
function eSlate(t,T){wash('#4a5254');g.strokeStyle='#79807a';g.lineWidth=3;for(const r of[270,238]){g.beginPath();g.arc(480,310,r,0,TAU);g.stroke()}
  g.fillStyle='rgba(20,22,24,.35)';g.beginPath();g.moveTo(480,310);g.arc(480,310,268,-PI/2,-PI/2+t/3.4*TAU);g.fill();
  at(480,300,.92,0,()=>slit(0,0,120,mix(.04,.95,ss(1.6,2.6,t)),{px:sin(t*3)*.7}));paper(.7);light(480,320,740,1);text('CIVIL THOUGHT DEFENCE',480,634,50,BONE,F);text('PUBLIC INFORMATION FILM No. 9',480,676,25,'#aaa890',F)}
function eTitle(t,T){wash('#5a5560');for(let i=0;i<9;i++){g.strokeStyle='rgba(170,165,150,.25)';g.lineWidth=5;g.beginPath();g.arc(480,300,((i*70+t*26)%630),0,TAU);g.stroke()}
  at(490,290,.62,sin(t)*.012,()=>{g.translate(-450,-370);head();const o=ss(5.5,6.6,t);if(o<=0){for(let i=0;i<3;i++)at([370,500,430][i],[290,280,390][i],1,t*(i%2?-1:1),()=>{ink(Array.from({length:20},(_,j)=>[cos(j/20*TAU)*(j%4<2?62:46),sin(j/20*TAU)*(j%4<2?62:46)]),{f:'#857d68',w:4,j:.7});dot(0,0,13,INK)})}
    else slit(450,310,120,o,{px:mix(-.8,0,ss(6.4,7,t))});
    eye(640,372-2,15,{px:.6,p:.4})});
  paper();light(480,310,740,.96);text('WHOSE THOUGHT IS THAT?',480,612,62,BONE,F);text('advice for the householder',480,656,27,'#aaa890',F,'italic')}
const STARS=EYES.map(([x,y,r])=>[480+x*2.45,176+y*1.32,r]);
function sky(t,o,show){const G=g.createLinearGradient(0,0,0,520);G.addColorStop(0,'#23282f');G.addColorStop(1,'#6b6a68');g.fillStyle=G;g.fillRect(-100,-100,W+200,H+200);
  if(show>0){g.globalAlpha=show;ink([[480,-120],[760,-80],[930,60],[960,190],[850,300],[660,342],[480,352],[300,342],[110,300],[0,190],[30,60],[200,-80]],{f:'#464f4c',w:6,hatch:.6,hs:14});
    for(let i=0;i<17;i++){const x=110+i*46;line([[x,320],[x+sin(t+i)*12,372],[x+sin(t+i)*26,420+hash(i)*50]],7,'#3b4442')}g.globalAlpha=1}
  STARS.forEach(([x,y,r],i)=>{const k=o(i);if(k<=0){dot(x,y,3+sin(t*3+i)*.8,'#d6d4bc');glow(x,y,22,'#77766a',.5)}else slit(x,y,mix(4,r*1.15,k),k,{py:.55,px:(480-x)/600})});
  if(show<.6)for(let i=0;i<34;i++)dot(hash(i*5)*W,hash(i*9)*330,1.5,'#a5a596')}
const HOUSES=[[90,500,.8],[250,474,.72],[430,466,.7],[610,470,.72],[800,496,.82]];
function street(t,lit){ink([[-60,540],[200,500],[480,490],[760,500],[1020,540],[1020,820],[-60,820]],{f:'#34383a',w:5});
  HOUSES.forEach(([x,y,s],i)=>at(x,y,s,0,()=>{box(-86,-86,172,116,{f:['#57524c','#4c5555','#5c5057','#525248','#4d5058'][i],w:5,hatch:.6});ink([[-106,-80],[0,-160],[106,-80]],{f:'#292a2c',w:5});box(-16,-30,32,58,{f:'#262320',w:4});const l=lit(i);
    for(const d of[-1,1]){box(d*50-17,-54,34,34,{f:l>.3?'#c9b77a':'#1d1c1a',w:4});if(l>.3)glow(d*50,-37,70,'#8b7a4e',.5)}line([[62,-150],[62,-196],[40,-190],[84,-200]],3)}));
  ink([[400,540],[560,540],[700,740],[260,740]],{f:'#45474a',w:4});for(let i=0;i<4;i++)line([[480,556+i*i*14],[480,572+i*i*17]],4+i*2,'#8d8a78')}
function eTown(t,T){const z=1.02+t*.012;g.save();g.translate(480,360);g.scale(z,z);g.translate(-480,-360);sky(T,i=>ss(5.6+i*.17,6.3+i*.17,t),ss(6.6,8.6,t)*.9);
  street(T,i=>i==2&&t>8.2&&t<8.5?.1:1);const k=ss(7.4,9.8,t);if(k>0)HOUSES.forEach(([x,y,s],i)=>thread([mix(x,480,.12),330],[x+50*s,y-40*s],T,i,k,2.4));
  for(let i=0;i<4;i++){g.fillStyle='rgba(150,150,142,.10)';g.beginPath();g.ellipse(((i*330+T*36)%1500)-250,470+i*18,300,24,0,0,TAU);g.fill()}g.restore();paper();light(480,300,800,.98)}
function parlour(t,open){wash('#5f5c60');g.fillStyle='rgba(45,52,56,.33)';for(let y=20;y<520;y+=74)for(let x=(y%148<74?0:52);x<W;x+=104){g.beginPath();g.ellipse(x,y,20,30,.7,0,TAU);g.fill()}
  box(-20,520,W+40,220,{f:'#40392f',w:5});box(610,90,240,270,{f:'#20262c',w:7});
  dot(700,170,2.5,'#d6d4bc');dot(790,140,2.5,'#d6d4bc');if(open>0){slit(735,220,70*open,open,{px:-.8,py:.2})}
  line([[730,90],[730,360]],open>.5?0.1:5);box(604,mix(222,120,open),252,12,{f:'#6e6350',w:4});
  for(const d of[-1,1]){const x=730+d*146,q=sin(t*1.7+d)*(6+open*16);ink([[x-34,70],[x+34,70],[x+30+q,250],[x+38+q*1.8,398],[x-34+q*1.8,398],[x-28+q,250]],{f:'#614a4e',w:4,hatch:.7})}line([[556,70],[904,70]],8)}
function eDobbs(t,T){const op=ss(6.2,8.4,t),l=flick(T,[[25.4,25.6,.45],[27.3,27.5,.35]]);const z=1+t*.014;g.save();g.translate(360,380);g.scale(z,z);g.translate(-360,-380);parlour(T,op);
  box(40,420,120,96,{f:'#4a3b2c',w:5});for(let i=0;i<5;i++)line([[56,440+i*13],[112,440+i*13]],3);dot(136,462,13,'#c9b77a');glow(136,462,60,'#a5966a',.4+.3*sin(T*8));
  ink([[190,740],[180,400],[230,350],[330,340],[430,350],[480,400],[470,740]],{f:'#4d4246',w:6,hatch:.6});
  const s=ss(4.6,5.6,t);at(330,400,.92,0,()=>{torso(0);folk(0,{look:[mix(.05,.95,s),mix(.1,-.35,s)],p:mix(.34,.13,s),brow:s,shut:t>1.6&&t<1.76?1:0,tilt:mix(0,.10,ss(8.8,10.4,t)),smile:ss(9.2,10.8,t)*.3})});
  if(op>.2)thread([735,250],[416,404],T,2,ss(6.8,9,t),3);g.restore();paper();light(430,300,700,l)}
function eMind(t,T,you=0){
  wash(you?'#4a5154':'#5a6466');g.strokeStyle='rgba(170,175,160,.22)';g.lineWidth=2;for(let i=0;i<26;i++){g.beginPath();g.moveTo(i*40,0);g.lineTo(i*40,H);g.moveTo(0,i*40);g.lineTo(W,i*40);g.stroke()}
  const z=1+t*(you?.03:.012);g.save();g.translate(450,320);g.scale(z,z);g.translate(-450,-320);const cave=head();
  g.save();trace(cave,1,0);g.clip();const l=flick(T,[[37.4,37.6,.3],[40.9,41.2,.15],[85,85.2,.2]]);g.fillStyle='#4b454c';g.fillRect(230,150,430,330);for(let i=0;i<8;i++)line([[250+i*54,150],[250+i*54,430]],2,'rgba(20,18,22,.4)');box(220,428,460,60,{f:'#3b332f',w:5});
  if(!you){const come=ss(5.2,8.2,t),sit=ss(8.6,10,t);
    box(262,300,56,130,{f:mix(0,1,come)>.1?'#0f0f11':'#5b4b3c',w:5});if(come>.1)ink([[262,300],[244,312],[244,446],[262,430]],{f:'#5b4b3c',w:4});
    chair(450,350,.72,0);
    at(mix(450,582,sit),mix(318,352,sit),1,0,()=>wee({look:[-.9*(come>.2),0],p:mix(.34,.12,come),brow:come,jaw:sit*.5}));
    if(come>0)at(mix(mix(214,330,come),450,sit),mix(360,306,sit),.4,0,()=>visitor(T,{look:[sit<1?.8:0,.1],tend:.75,open:i=>ss(0,.3,come)*(sit>0&&sit<.4?.1:1)}));
    bulb(450,226,l,T);light(450,270,560,mix(.55,1,l))}
  else{const turn=ss(7.3,8.7,t);if(turn<.5)at(450,340,1.25,0,()=>{g.scale(1-turn*1.8,1);chair(0,0,1,1)});else at(450,340,1.25,0,()=>{g.scale(max(.05,(turn-.5)*2),1);chair(0,0,1,0);at(0,-40,.52,0,()=>visitor(T,{tend:.7,look:[0,.1],open:ss(8.7,9.6,t)}))});
    if(turn<.5)for(let i=0;i<4;i++)line([[384+i*44,300],[380+i*44+sin(T*2+i)*6,276],[388+i*42+sin(T*2+i)*12,292]],5,'#7f8b7d');bulb(450,206,l,T);light(450,300,520,mix(.4,1,l))}
  g.restore();g.restore();paper();light(460,310,you?640:780,.97);
  if(!you)text(t<8.6?'FIG. 1 — THE MIND AT REST':'FIG. 2 — OCCUPIED',480,684,34,BONE,F);else if(t>3.9)text('FIG. 3 — YOU',480,684,40,BONE,F);else text('FIG. 3',480,684,40,BONE,F)}
function eNeigh(t,T){const bl=[ss(4.1,4.22,t)-ss(4.5,4.65,t),ss(10.4,10.5,t)-ss(10.9,11.05,t),ss(12.5,12.6,t)-ss(13,13.1,t)].reduce((a,b)=>a+b),own=i=>{const u=(t+i*.83)%2.7;return t<3.6&&u<.14?1:0};
  const sm=ss(7.3,9,t),ti=ss(9.5,10.1,t)*.3;wash('#4c5456');for(let i=0;i<14;i++)line([[-10,60+i*46],[970,60+i*46]],2.5,'rgba(20,22,24,.45)');
  [0,1,2].forEach(i=>{const x=170+i*310;box(x-118,70,236,640,{f:'#1d1b1d',w:7});box(x-134,40,268,34,{f:'#6a645a',w:5});dot(x+98,330,0,INK);
    at(x,mix(330,322,sm),.92,0,()=>{g.save();g.beginPath();g.rect(-122,-270,244,700);g.clip();torso([1,0,2][i]);g.restore();folk([1,2,0][i==1?2:i==2?1:0],{shut:cl(bl+own(i)),smile:sm*1.05,p:mix(.3,.1,sm),look:t<3.6?[sin(t*1.2+i*2)*.8,.1]:[0,0],tilt:ti,brow:sm*.7})});
    thread([x+sin(i)*40,-20],[x+sin(ti)*110,200],T,i,ss(5.5,8,t),2.4)});
  paper();light(480,310,740,flick(T,[[51.2,51.4,.4],[53.4,53.55,.4]]))}
function eMirror(t,T){wash('#59646a');for(let y=0;y<H;y+=62)for(let x=0;x<W;x+=62){g.strokeStyle='rgba(25,30,34,.5)';g.lineWidth=2.5;g.strokeRect(x,y,62,62)}
  const z=1+t*.016;g.save();g.translate(480,370);g.scale(z,z);g.translate(-480,-370);box(200,20,560,690,{f:'#8a8168',w:8});box(226,46,508,640,{f:'#39434a',w:6});
  g.save();g.beginPath();g.rect(228,48,504,636);g.clip();const jaw=ss(5,7,t)*(1-ss(12,12.8,t)),inn=ss(6,7.8,t);
  at(480,300,1.45,sin(T*7)*.004*jaw+mix(0,-.05,ss(6,8,t)),()=>{torso(0);folk(0,{jaw,inner:inn,t:T,p:mix(.3,.1,jaw),brow:jaw*1.4,look:t<4?[sin(t*1.4)*.5,0]:[0,mix(0,.75,ss(7,7.6,t))],shut:t>3.3&&t<3.5||t>11.2&&t<11.4?1:0})});
  g.fillStyle='rgba(200,215,210,.07)';for(const x of[260,420]){g.beginPath();g.moveTo(x+140,40);g.lineTo(x+210,40);g.lineTo(x,700);g.lineTo(x-70,700);g.fill()}g.restore();
  g.restore();dot(480,16,0,INK);paper();light(480,270,680,flick(T,[[60.4,60.6,.45],[64.3,64.5,.3],[67.6,67.8,.4]]))}
function eStreet(t,T){const rise=.5+.5*sin(T*.9);const z=1.03+t*.01;g.save();g.translate(480,360);g.scale(z,z);g.translate(-480,-360);sky(T,i=>t>6.9&&t<7.15?.05:1,1);street(T,i=>t<1+i*.45?1:.05);
  const turn=t>6.6,P=[[120,600,.36,1],[250,560,.3,2],[360,590,.34,0],[600,580,.33,1],[720,560,.3,0],[850,606,.37,2],[210,680,.5,0],[480,664,.48,2],[748,686,.5,1]];
  P.forEach(([x,y,s,k],i)=>{const up=(i%3)*2+rise*8*(turn?1.6:.4);s*=1.22;thread([mix(x,480,.12),335],[x,y-138*s-up],T,i,1,2.4);
    at(x,y-up,s,sin(T+i)*.02,()=>{ink([[-60,110],[-92,150],[-100,330],[-50,420],[50,420],[100,330],[92,150],[60,110]],{f:['#4c4f54','#6b5358','#3b464b'][k],w:9,hatch:.7,hs:14});
      if(turn)folk(k,{smile:1,p:.1});else{oval(0,-10,92,112,{f:SKIN,w:8,hatch:.5});ink([[-96,20],[-104,-70],[-50,-126],[50,-126],[104,-70],[96,20],[60,84],[-60,84]],{f:['#2c2826','#4b3a30','#3b464b'][k],w:7,hatch:.8,hs:14})}})});
  g.restore();paper();light(480,300,760,flick(T,[[75.9,76.1,.4],[77.4,77.7,.06]]),'#0a0c0f','#eef0dc')}
function eFace(t,T){wash('#121417');const k=ss(0,6,t),op=i=>ss(.2+i*.13,.6+i*.13,t)*(1-(t>3.3&&t<3.5?1:0))*(t>5.2&&i>0&&t<5.4?.1:1);
  for(let i=0;i<9;i++)line([[i*120,-20],[i*120+sin(T*1.2+i)*30,360],[i*120+sin(T*1.2+i)*70,760]],11,'#23292a');
  at(480,mix(350,372,k),mix(1.75,2.75,k),sin(T*5)*.006,()=>visitor(T,{open:op,look:[0,0],tend:1}));
  paper();light(480,340,mix(560,680,k),flick(T,[[95.9,96.1,.3]]),'#050607','#eaf0da')}
function eEnd(t,T){wash('#4a5254');at(480,270,1.1,0,()=>slit(0,0,130,t>1.6&&t<1.8?.05:.95,{}));paper(.7);light(480,320,740,1);text('THIS HAS NOT BEEN A TEST',480,560,54,BONE,F);if(t>1.2)text('thank you for thinking with us',480,610,30,'#aaa890',F,'italic')}

SH.length=0;SH.push([0,3.4,eSlate],[3.4,11,eTitle],[11,21,eTown],[21,32,eDobbs],[32,44,eMind],[44,58,eNeigh],[58,71,eMirror],[71,81,eStreet],[81,92,(t,T)=>eMind(t,T,1)],[92,98.7,eFace],[98.7,100.2,()=>{}],[100.2,104,eEnd]);
window.DUR=104;
function draw(T){
  T=floor(T*12+1e-4)/12;B=floor(T*8);sid=0;g=stage.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.fillStyle='#000';g.fillRect(0,0,W,H);
  const s=SH.find(s=>T>=s[0]&&T<s[1]);if(s){g.save();s[2](T-s[0],T);g.restore()}
  g.setTransform(1,0,0,1,0,0);g.font='bold 36px "JetBrains Mono"';g.fillStyle='#c9cdc0';g.textAlign='right';
  if(T>.7&&T<7)g.fillText('CH 09',890,92);if(T>84.9&&T<98.7)g.fillText('CH YOU',890,92)}
function post(T){let gl=.12,st=0,roll=0,off=0;
  for(const[c]of SH.slice(1)){const d=T-c;if(d>-.08&&d<.3)gl=max(gl,.55*(1-abs(d)/.3))}
  if(T<1.2){st=1-ss(.3,1.2,T);gl=1-ss(.6,1.5,T)*.85;roll=(1-ss(.5,1.2,T))*1.4}
  for(const[a,b,v]of[[9,10.2,.5],[25.5,27.4,.55],[40.6,41.8,.7],[64.8,67.6,.65],[73.6,76.4,.5],[77.2,78,.8],[91.6,92.6,.9],[93.4,98.7,.45]])if(T>a&&T<b)gl=max(gl,v*sin((T-a)/(b-a)*PI));
  if(T>91.7&&T<92)roll=ss(91.7,92,T);
  if(T>98.3)off=ss(98.3,98.72,T);if(T>=100.2)off=0;if(T>=100.2&&T<100.7)st=1-ss(100.2,100.7,T);if(T>103.4)off=ss(103.4,103.8,T);
  return{gl,st,roll,off}}
