// THE COUNTING HOUR — every frame is a pure function of time. Logical stage: 960x720.
const W=960,H=720,TAU=Math.PI*2,INK='#14110e',BONE='#cbc2a6';
const {sin,cos,abs,min,max,floor,PI}=Math;
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const stage=mk(W,H),tvc=mk(W,H);let g=stage.getContext('2d',{willReadFrequently:true}),B=0;
const hash=n=>{const s=sin(n*127.1+311.7)*43758.5453;return s-floor(s)};
const cl=(x,a=0,b=1)=>min(b,max(a,x)),mix=(a,b,k)=>a+(b-a)*k;
const ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
let sid=0;const jit=a=>(hash(++sid*1.37+B*17.9)-.5)*2*a;   // line boil
const at=(x,y,s,r,f)=>{g.save();g.translate(x,y);if(r)g.rotate(r);g.scale(s,s);f();g.restore()};

/* ---------- ink ---------- */
function trace(p,closed,j){
  const q=p.map(([x,y])=>[x+jit(j),y+jit(j)]),n=q.length,G=i=>closed?q[(i+n)%n]:q[cl(i,0,n-1)];
  g.beginPath();g.moveTo(...q[0]);
  for(let i=0;i<(closed?n:n-1);i++){const a=G(i-1),b=G(i),c=G(i+1),d=G(i+2);
    g.bezierCurveTo(b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6,c[0]-(d[0]-b[0])/6,c[1]-(d[1]-b[1])/6,c[0],c[1])}
  if(closed)g.closePath()}
function ink(p,{f,s=INK,w=3.5,j=1.3,open,hatch,ha=.8,hs=9,hc='rgba(15,12,10,.33)'}={}){
  trace(p,!open,j);
  if(f){g.fillStyle=f;g.fill()}
  if(hatch){g.save();g.clip();g.strokeStyle=hc;g.lineWidth=1.6;
    let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const[x,y]of p){x0=min(x0,x);x1=max(x1,x);y0=min(y0,y);y1=max(y1,y)}
    x0=mix(x1,x0,hatch);const h=y1-y0;g.beginPath();
    for(let x=x0-h*ha;x<x1+h*ha;x+=hs){g.moveTo(x+jit(2),y0);g.lineTo(x-h*ha+jit(2),y1)}g.stroke();g.restore()}
  if(s&&w){g.strokeStyle=s;g.lineCap=g.lineJoin='round';g.lineWidth=w;trace(p,!open,j);g.stroke();
    g.lineWidth=w*.45;trace(p,!open,j*1.9);g.stroke()}}
const line=(p,w=3,c=INK,j=1.2)=>ink(p,{open:1,w,s:c,j});
const box=(x,y,w,h,o)=>{const p=[];for(const[a,b,c,d]of[[x,y,x+w,y],[x+w,y,x+w,y+h],[x+w,y+h,x,y+h],[x,y+h,x,y]])
  p.push([a,b],[mix(a,c,.03),mix(b,d,.03)],[mix(a,c,.5),mix(b,d,.5)],[mix(a,c,.97),mix(b,d,.97)]);ink(p,o)};
const oval=(x,y,rx,ry,o,n=12)=>ink(Array.from({length:n},(_,i)=>[x+cos(i/n*TAU)*rx,y+sin(i/n*TAU)*ry]),o);
const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,max(0,r),0,TAU);g.fill()};
const wash=(c,a=1)=>{g.globalAlpha=a;g.fillStyle=c;g.fillRect(-W,-H,W*3,H*3);g.globalAlpha=1};

/* ---------- painted texture + light ---------- */
const tex=(()=>{const c=mk(1200,960),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,1200,960);
  for(let i=0;i<5200;i++){const r=6+hash(i*3.1)**3*120;x.fillStyle=`rgba(${hash(i)>.5?'70,62,45':'255,250,235'},${.02+hash(i*7)*.05})`;
    x.beginPath();x.ellipse(hash(i*1.3)*1200,hash(i*2.7)*960,r,r*(.15+hash(i*5)*.6),hash(i*9)*3,0,TAU);x.fill()}
  for(let i=0;i<900;i++){x.strokeStyle=`rgba(30,25,18,${hash(i*4)*.14})`;x.beginPath();const a=hash(i*6)*1200,b=hash(i*8)*960;x.moveTo(a,b);x.lineTo(a+jit(30),b+30+hash(i)*70);x.stroke()}
  return c})();
function paper(a=.9){g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=a;g.globalCompositeOperation='multiply';g.drawImage(tex,-hash(B)*30-60,-hash(B+9)*30-60);g.restore()}
function light(x,y,r,k,edge='#0b0d0e',core='#fff3d6'){   // k: lamp level 0..1
  g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='multiply';const G=g.createRadialGradient(x,y,r*.08,x,y,r);
  const c=(a,b,m)=>{const h=s=>[1,3,5].map(i=>parseInt(s.length==4?s[(i+1)/2]+s[(i+1)/2]:s.substr(i,2),16));const p=h(a),q=h(b);return`rgb(${p.map((v,i)=>mix(v,q[i],m)|0)})`};
  G.addColorStop(0,c(edge,core,max(.1,k)));G.addColorStop(.45,c(edge,core,max(.07,k*.62)));G.addColorStop(1,edge);g.fillStyle=G;g.fillRect(0,0,W,H);g.restore()}
function glow(x,y,r,c,a){g.save();g.globalCompositeOperation='screen';g.globalAlpha=a;const G=g.createRadialGradient(x,y,0,x,y,r);G.addColorStop(0,c);G.addColorStop(1,'#000');g.fillStyle=G;g.fillRect(x-r,y-r,2*r,2*r);g.restore()}

/* ---------- faces ---------- */
function eye(x,y,r,{px=0,py=0,p=.22,lid=0,skin='#aaa287',c='#d9d2ba',ring=1}={}){
  if(ring)oval(x,y+r*.12,r*1.25,r*1.3,{f:'rgba(40,30,28,.38)',w:0,s:0});
  oval(x,y,r,r*1.06,{f:c,w:3,j:1});
  for(let i=0;i<5;i++){const a=hash(i+x)*TAU;g.strokeStyle='rgba(110,55,48,.55)';g.lineWidth=1;g.beginPath();g.moveTo(x+cos(a)*r*.93,y+sin(a)*r*.93);g.lineTo(x+cos(a+.2)*r*.55,y+sin(a+.2)*r*.55);g.stroke()}
  dot(x+px*r*.6,y+py*r*.6,r*p,INK);
  if(lid>0){g.save();g.beginPath();g.arc(x,y,r*1.02,0,TAU);g.clip();g.fillStyle=skin;g.fillRect(x-r*2,y-r*1.2,r*4,r*2.3*lid);g.restore();line([[x-r,y-r*1.1+r*2.2*lid],[x,y-r+r*2.2*lid],[x+r,y-r*1.1+r*2.2*lid]],3)}}
function button(x,y,r){oval(x,y,r,r,{f:'#23201d',w:3});oval(x,y,r*.72,r*.72,{s:'#5b564a',w:1.5});for(const[a,b]of[[-.25,-.25],[.25,-.25],[-.25,.25],[.25,.25]])dot(x+a*r,y+b*r,r*.11,'#8d866f');
  line([[x-r*.25,y-r*.25],[x+r*.25,y+r*.25]],1.6,'#a49c82');line([[x+r*.25,y-r*.25],[x-r*.25,y+r*.25]],1.6,'#a49c82')}
function mouth(x,y,w,curve,open,n=0){ // corners rise by `curve`
  const u=[-1,-.85,-.6,-.3,0,.3,.6,.85,1],U=a=>y-curve*a*a,Lw=a=>U(a)+open*Math.pow(1-a*a,.6);
  if(open<2){line(u.map(a=>[x+a*w,U(a)]),3.5);return}
  const p=[...u.map(a=>[x+a*w,U(a)]),...u.slice(1,-1).reverse().map(a=>[x+a*w,Lw(a)])];
  ink(p,{f:n?'#beb491':'#1a0f0e',w:3.5,j:.9});
  if(n){g.save();trace(p,1,0);g.clip();
    for(let i=1;i<n;i++){const a=-1+2*i/n;line([[x+a*w,U(a)-4],[x+a*w+1,Lw(a)+4]],1.7,'#2a211b',.5)}
    line(u.map(a=>[x+a*w,U(a)+(Lw(a)-U(a))*.52]),3.2,'#1c1311',.6);
    line(u.map(a=>[x+a*w,U(a)+3]),5,'rgba(95,52,48,.8)',.5);line(u.map(a=>[x+a*w,Lw(a)-3]),5,'rgba(95,52,48,.8)',.5);g.restore()}
  for(const d of[-1,1])line([[x+d*w-4*d,y-curve-9],[x+d*w+7*d,y-curve],[x+d*w-1*d,y-curve+10]],2.5)}

/* ---------- cast ---------- */
function pim({look=[0,0],smile=0,p=.2,lid=0,doll=0,tilt=0,skin='#b8ae90',drift=0}={}){  // head ≈ 200 wide at origin
  g.save();g.rotate(tilt);
  for(const d of[-1,1])oval(d*104,14,17,26,{f:skin,hatch:.6});
  ink([[0,-118],[62,-106],[102,-58],[108,4],[92+smile*14,62],[52+smile*12,104],[0,116],[-52-smile*12,104],[-92-smile*14,62],[-108,4],[-102,-58],[-62,-106]],{f:skin,w:4.5,hatch:.36,hs:8});
  for(let i=-1;i<2;i++)line([[i*12,-114],[i*18+4,-142],[i*30+sin(B+i)*4,-158]],3);
  if(doll){button(-46,-14,25);button(46,-14,25)}
  else for(const d of[-1,1]){eye(d*48,-14-smile*5,32+smile*5,{px:look[0]+d*drift,py:look[1],p,lid,skin});
    line([[d*26,-62-smile*10],[d*50,-72-smile*18],[d*76,-60-smile*6]],3)}
  line([[-4,16],[5,26],[-5,30]],2.6);
  if(doll){mouth(0,62,74,34,0);for(let i=-4;i<5;i++){const a=i/4.4;line([[a*74-3,62-34*a*a-9],[a*74+3,62-34*a*a+9]],2.6)}}
  else if(smile<.05)mouth(0,64,15,-3,0);else{mouth(0,66+smile*8,15+smile*80,smile*62-3,smile>.25?smile*36:0,smile>.25?floor(10+smile*12):0);
    if(smile>.6)for(const d of[-1,1])for(let i=0;i<3;i++)line([[d*(97+i*7),-4+i*5-smile*4],[d*(103+i*7),18+i*3]],2,'rgba(20,15,12,'+(smile-.5)+')')}
  g.restore()}
function rabbit({turn=0,grin=0,ear=0}={}){
  const f='#8d8470',o={f,w:4,hatch:.45};
  ink([[-58,40],[-70,120],[-52,176],[0,186],[52,176],[70,120],[58,40],[0,22]],o);
  box(-26,92,48,50,{f:'#6d5450',w:2.5});for(let i=0;i<5;i++)for(const y of[92,142])line([[-24+i*11,y-6],[-22+i*11,y+6]],2);
  for(const d of[-1,1]){oval(d*42,182,30,18,o);ink([[d*52,56],[d*88,96],[d*84,136],[d*64,130],[d*56,92]],o)}
  g.save();g.translate(0,-12);g.rotate(turn);
  ink([[-40,-52],[-58,-140],[-44,-190],[-24,-178],[-14,-120],[-10,-60]],o);line([[-34,-70],[-42,-130],[-36,-166]],3,'#5d4643');
  ink([[12,-60],[18,-130],[42,-168-ear*20],[86,-150+ear*8],[94,-112],[70,-118],[52,-124],[42,-90],[40,-52]],o);
  ink([[0,-74],[54,-60],[78,-8],[60,42],[0,58],[-60,42],[-78,-8],[-54,-60]],{...o,f:'#978d77'});
  button(-32,-12,17);button(33,-10,21);
  line([[36,12],[40,40],[34,66+sin(B)*2]],1.6);
  ink([[-8,10],[8,10],[0,20]],{f:'#4a3230',w:2.5});
  if(grin<.05){line([[0,20],[0,30]],2.5);mouth(0,30,22,5,0)}else mouth(0,26,22+grin*46,5+grin*34,grin*26,floor(8+grin*9));
  g.restore()}
function lady({look=[0,0],neck=0,smile=0,empty=0}={}){
  oval(0,0,150,190,{f:'#4b3d2e',w:6,hatch:.6},16);oval(0,0,133,172,{s:'#8a7a58',w:4},16);
  oval(0,0,120,158,{f:'#3d4642',w:4,hatch:.8,hs:12},16);
  if(empty){line([[-60,30],[-20,60],[30,44]],2,'#59625c');return}
  g.save();trace(Array.from({length:16},(_,i)=>[cos(i/16*TAU)*120,sin(i/16*TAU)*158]),1,0);if(neck<.3)g.clip();
  ink([[-24,40],[24,40],[36,104],[104,130],[112,230],[-112,230],[-104,130],[-36,104]],{f:'#26262a',w:4,hatch:.6});
  const y=-neck*50;ink([[-15,20+y],[15,20+y],[18,112],[0,124],[-18,112]],{f:'#aaa286',w:3.5,hatch:.5});
  for(let i=0;i<3;i++)oval(0,88+i*7,19+i*3,5,{f:BONE,w:2});
  g.translate(0,y);g.rotate(neck*.32);
  ink([[-52,-20],[-62,-76],[-30,-104],[-24,-132],[0,-142],[24,-132],[30,-104],[62,-76],[52,-20]],{f:'#25211f',w:4});
  ink([[0,-84],[36,-70],[46,-24],[34,26],[10,54],[-10,54],[-34,26],[-46,-24],[-36,-70]],{f:'#b9b195',w:4,hatch:.4});
  for(const d of[-1,1]){eye(d*19,-18,13,{px:look[0],py:look[1],p:.34});line([[d*8,-42],[d*20,-48],[d*34,-40]],2.4)}
  line([[-2,-4],[4,12],[-3,14]],2);
  smile>.05?mouth(0,30,9+smile*24,smile*20,smile*13,floor(6+smile*8)):line([[-9,30],[0,28],[9,30]],2.8);
  g.restore()}
function hand(x,y,s,r,curl=0,c='#a39b80',fl=0){at(x,y,s,r,()=>{g.scale(fl?-1:1,1);
  for(let i=0;i<5;i++){const a=(i-2)*.24,L=i==0?44:74-abs(i-2)*9,k=curl*(.9+.2*sin(i*2+B*.7));
    const x0=sin(a)*22,y0=cos(a)*18,x1=x0+sin(a+k*.2)*L*.6,y1=y0+cos(a+k*.2)*L*.6,x2=x1+sin(a+k*1.1)*L*.55,y2=y1+cos(a+k*1.1)*L*.55,x3=x2+sin(a+k*2)*L*.45,y3=y2+cos(a+k*2)*L*.45;
    line([[x0,y0],[x1,y1],[x2,y2],[x3,y3]],13,INK,.8);line([[x0,y0],[x1,y1],[x2,y2],[x3,y3]],7.5,c,.8);dot(x1,y1,5,c);dot(x2,y2,4.6,c);dot(x3,y3,2.6,'#332a24')}
  oval(0,8,24,21,{f:c,w:3.5,hatch:.5})})}
function hat(x,y,s=1){at(x,y,s,0,()=>{ink([[-44,0],[-40,-58],[-14,-66],[0,-58],[16,-68],[42,-56],[46,0]],{f:'#1f1e1e',w:4,hatch:.7});ink([[-78,4],[-40,-8],[0,-4],[40,-9],[80,2],[46,14],[0,17],[-46,14]],{f:'#262424',w:4})})}
function coat({up=0,eyes=0,hang=1,reach=0,fingers=0,sway=0,face=0,lean=0}={}){ // origin: collar; ~380 tall
  const c='#2b2b2c';g.save();g.rotate(lean+sin(sway)*.02);
  if(!hang)for(const d of[-1,1])line([[d*22,300],[d*24+sin(sway+d)*6,372],[d*36,392]],13,'#171514');
  ink([[-30,0],[-74,30],[-92,140],[-98,260],[-112,352],[-60,340],[-22,362],[24,344],[70,360],[110,346],[96,250],[90,140],[74,30],[30,0]],{f:c,w:5,hatch:.75,hs:8});
  line([[0,20],[-4,150],[3,346]],3);for(let i=0;i<4;i++)dot(16,70+i*58,6,'#6b6351');
  ink([[-30,0],[-46,34],[-6,74],[0,24],[8,74],[46,34],[30,0]],{f:'#363433',w:4});
  for(const d of[-1,1]){const ex=d*(104+reach*40),ey=mix(150,96,reach),hx=d*(mix(106,150,reach)),hy=mix(248,mix(262,190,reach),1-hang*.2);
    ink([[d*66,26],[d*86,40],[ex+d*14,ey],[hx+d*17,hy],[hx-d*17,hy+4],[ex-d*16,ey+8],[d*62,84]],{f:'#302f2f',w:5,hatch:.6});
    if(fingers>0)hand(hx,hy+6,.72*fingers+.1,0,(1-reach)*.4+.12*sin(sway*2+d),undefined,d<0)}
  if(!hang||up){oval(0,-32,30,42,{f:face?'#a89f83':'#0d0c0c',w:4,hatch:face?.6:0});
    if(face){eye(-12,-36,9,{p:.3});eye(12,-36,9,{p:.3});mouth(0,-10,22,14,9,11)}
    else if(eyes)for(const d of[-1,1]){dot(d*11,-34,4.4*eyes,'#d8d0b0')}
    hat(0,-60,.72)}
  else hat(6,-6,.72);
  g.restore()}
function crawler({ph=0,eyes=1}={}){ // on all fours, facing left; origin: ground below the chest, ~200 tall
  const leg=(x,y,kx,ky,fx,fy,w)=>{line([[x,y],[kx,ky],[fx,fy]],w+6);line([[x,y],[kx,ky],[fx,fy]],w,'#2d2c2c')};
  const s=sin(ph),c=cos(ph);
  leg(120,-100,190,-178+s*8,196+c*16,-4,17);leg(-20,-120,-70,-196-c*8,-92+s*24,-10,17);
  ink([[-70,-128],[-20,-168],[50,-172],[118,-150],[170,-96],[210,-30],[160,-46],[110,-58],[40,-74],[-30,-82]],{f:'#292929',w:5,hatch:.8,hs:8});
  leg(108,-92,150,-160-s*8,142-c*18,2,17);leg(-34,-112,-108,-168+c*8,-128-s*26,-2,17);
  hand(-92+s*24,-14,.62,.9,.35);hand(-128-s*26,-4,.68,1.1,.3);
  g.save();g.translate(-86,-124);g.rotate(-.5+s*.05);oval(0,0,30,40,{f:'#0d0c0c',w:4});for(const d of[-1,1])dot(d*11,2,5*eyes,'#dcd4b4');hat(0,-28,.72);g.restore()}

/* ---------- places ---------- */
function branch(x,y,a,l,w,d,t){const b=a+sin(t*.9+d*1.7+x*.01)*.035*(5-d),X=x+cos(b)*l,Y=y+sin(b)*l;line([[x,y],[mix(x,X,.5)+hash(l)*8-4,mix(y,Y,.5)],[X,Y]],w,'#171614',.8);
  if(d)for(const k of[-.52,.38])branch(X,Y,b+k*(1+hash(d*7+l)*.4),l*.72,w*.62,d-1,t)}
function wall(){wash('#6b6957');g.fillStyle='rgba(48,54,50,.33)';for(let x=-20;x<W+20;x+=56)g.fillRect(x,-20,22,H);
  g.fillStyle='rgba(120,92,76,.3)';for(let x=19;x<W;x+=56)for(let y=20;y<500;y+=52){g.beginPath();g.ellipse(x,y+(x%112?0:26),5,10,.5,0,TAU);g.fill()}}
function bedroom(t,{lamp=1,coatAt=0,pimO={},gone=0,noCoat=0,noLady=0,shelfPim=0,ph=0,rab={},ladyO={}}={}){
  wall();
  // floor
  g.fillStyle='#4a4236';g.fillRect(0,500,W,220);for(let i=-9;i<10;i++)line([[480+i*62,500],[480+i*150,720]],2.4,'#2a251e',.8);
  box(-20,484,W+40,18,{f:'#3f3a30',w:3});
  // window
  box(486,150,140,176,{f:'#46504e',w:5});g.save();g.beginPath();g.rect(490,154,132,168);g.clip();branch(640,330,-2.3,60,9,3,t*1.8);dot(520,190,17,'#a7a68f');g.restore();
  line([[556,150],[556,326]],5);line([[486,238],[626,238]],5);
  for(const d of[-1,1]){const x=556+d*84,q=sin(t*1.1+d)*9;ink([[x-26,134],[x+26,134],[x+24-d*q,240],[x+30+q,358],[x,350],[x-30+q,358],[x-22-d*q,240]],{f:'#5c4541',w:4,hatch:.8,hs:11})}
  line([[446,134],[668,134]],7);
  // portrait + shelf
  at(330,212,.5,sin(t*.7)*.012,()=>lady({empty:noLady,...ladyO}));
  box(66,268,176,14,{f:'#4a3b2c',w:4});
  at(112,196,.4,0,()=>rabbit(rab));
  if(shelfPim)at(196,214,.36,.06,()=>{ink([[-34,100],[-50,176],[50,176],[34,100]],{f:'#5a6260',w:5});pim({doll:1})});
  // door
  box(726,140,164,360,{f:'#75634d',w:5,hatch:.5,hs:14});box(748,164,120,132,{w:3});box(748,322,120,148,{w:3});dot(744,330,8,'#8a7d58');
  line([[806,168],[806,186]],6,'#8a7d58');
  if(!noCoat&&coatAt<1)at(806,196,.66,0,()=>coat({sway:t*1.4,fingers:ladyO.fingers||0}));
  if(coatAt>=1&&coatAt<2)at(742,206,.86,-.03,()=>coat({hang:0,eyes:1,sway:t,fingers:1}));
  // bed
  box(40,372,34,250,{f:'#54422f',w:5,hatch:.7});ink([[74,398],[92,360],[60,346],[34,362],[36,404]],{f:'#54422f',w:4});
  oval(158,498,96,42,{f:'#a59d86',w:4,hatch:.5});
  if(!gone)at(166,446,.6,-.22,()=>pim(pimO));
  const br=gone?0:sin(t*1.7)*4;
  ink([[96,540],[160,gone?536:512],[230,(gone?534:494)-br],[330,(gone?536:500)-br],[430,(gone?538:512)-br*.6],[540,520],[566,560],[560,640],[420,652],[260,646],[100,640],[84,590]],{f:'#5a6361',w:5,hatch:.62,hs:10});
  for(let i=0;i<4;i++)line([[180+i*100,520],[170+i*104,580],[180+i*102,644]],2.4,'rgba(20,20,20,.5)');
  if(!gone)for(const x of[136,212])oval(x,520-br*.4,18,13,{f:'#b8ae90',w:3.5});
  box(548,452,28,206,{f:'#54422f',w:5,hatch:.7});box(66,634,26,40,{f:'#3d3022',w:4});
  if(coatAt>=2&&coatAt<3)at(720,640,1,0,()=>crawler({ph}));
  if(coatAt>=3){at(620,424,1.02,-.2,()=>coat({hang:0,eyes:1,sway:t,fingers:0}));hand(500,500,.95,1.1,.35);hand(560,476,.95,.6,.3)}
  // lamp
  const a=sin(t*1.25)*.09,lx=440+sin(a)*110,ly=-10+cos(a)*110;line([[440,-14],[lx,ly]],3);
  ink([[lx-8,ly],[lx+8,ly],[lx+38,ly+32],[lx-38,ly+32]],{f:'#3b4541',w:4});dot(lx,ly+36,10,lamp>.3?'#e8dcae':'#4b4739');
  paper();light(lx+60*a*8,ly+190,760,lamp);glow(lx,ly+36,210,'#b9a878',lamp*.5);
  return[lx,ly]}
function eyesInDark(p,a){for(const[x,y,r]of p){glow(x,y,r*5,'#8d8a70',a*.5);dot(x,y,r*a,'#d9d2b2')}}

/* ---------- shots ---------- */
const flick=(T,keys)=>{let v=1;for(const[a,b,l]of keys)if(T>=a&&T<b)v=l;return v};
const DARK=[[49.9,51.1],[52.3,53.6],[54.7,55.9]];
const text=(s,x,y,sz,c=BONE,f='FreeSerif',st='bold')=>{g.font=`${st} ${sz}px ${f}`;g.textAlign='center';g.fillStyle=INK;g.fillText(s,x+4+jit(.6),y+4);g.fillStyle=c;g.fillText(s,x+jit(.8),y+jit(.8))};
function card(t,mood){ // off-air test card with a face where the globe should be
  wash('#4c4f4b');g.strokeStyle='#777a70';g.lineWidth=2;for(let x=0;x<=W;x+=60){g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke()}for(let y=0;y<=H;y+=60){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}
  dot(480,350,262,'#17171a');dot(480,350,254,'#8b8a78');g.save();g.beginPath();g.arc(480,350,254,0,TAU);g.clip();
  ['#93907a','#7b8a86','#6f7f6b','#80697a','#7b4f48','#4d5468','#2a2a2c'].forEach((c,i)=>{g.fillStyle=c;g.fillRect(226+i*73,90,73,130)});
  for(let i=0;i<8;i++){const v=20+i*24;g.fillStyle=`rgb(${v},${v},${v*.93})`;g.fillRect(226+i*64,500,64,110)}g.restore();
  at(480,362,1.02,0,()=>pim(mood));paper(.6)}
function sTitle(t,T){
  wash('#4f5b58');g.save();g.translate(480,330);for(let i=0;i<24;i+=2){g.rotate(0);g.fillStyle='#5f6a62';g.beginPath();g.moveTo(0,0);const a=i/24*TAU+t*.05;g.lineTo(cos(a)*900,sin(a)*900);g.lineTo(cos(a+.262)*900,sin(a+.262)*900);g.fill()}g.restore();
  // moon host
  const k=ss(4.6,6.8,t);at(480,250+sin(t*1.3)*6,1.05,sin(t*.8)*.05,()=>{oval(0,0,168,168,{f:'#b0a88b',w:6,hatch:.45},16);for(const[x,y,r]of[[-100,-70,20],[92,-96,14],[110,60,24],[-70,104,16]])oval(x,y,r,r*.8,{f:'#968e73',w:2});
    const bl=t>2.1&&t<2.3?1:0;for(const d of[-1,1])eye(d*56,-28,36,{px:mix(-.6,0,ss(3,3.6,t)),py:mix(.3,0,ss(3,3.6,t)),p:mix(.42,.13,k),lid:bl,skin:'#b0a88b'});
    line([[-4,14],[8,34],[-6,38]],3);mouth(0,62,mix(48,98,k),mix(18,58,k),mix(0,40,k),k>.1?18:0)});
  for(let i=0;i<9;i++){if(i>2&&i<6)continue;const x=60+i*106,y=60+hash(i*3)*110+sin(t+i)*5;line([[x,-10],[x,y]],1.6);at(x,y+12,.8,sin(t+i)*.2,()=>ink([0,1,2,3,4,5,6,7,8,9].map(j=>[sin(j/10*TAU)*(j%2?8:19),-cos(j/10*TAU)*(j%2?8:19)]),{f:'#a49a74',w:2.5,j:.6}))}
  paper();light(480,330,720,.93+.05*sin(t*9));
  text('THE COUNTING HOUR',480,574,76);text('a programme for quiet children',480,624,31,'#a9a48e','FreeSerif','italic');}
function sHouse(t,T){
  const z=1+t*.022;wash('#59625c');const G=g.createLinearGradient(0,0,0,560);G.addColorStop(0,'#2c3536');G.addColorStop(1,'#87866f');g.fillStyle=G;g.fillRect(0,0,W,H);
  g.save();g.translate(480,430);g.scale(z,z);g.translate(-480,-430);
  const lk=ss(3.4,5.2,t);at(742,150,.52,0,()=>{oval(0,0,150,150,{f:'#b7b092',w:5,hatch:.4},14);for(const d of[-1,1])eye(d*52,-20,28,{px:mix(-.8,-.1,lk),py:mix(.7,.05,lk),p:.24,ring:1});mouth(0,60,40+lk*40,12+lk*22,lk*18,lk>.2?14:0)});
  g.fillStyle='rgba(60,66,62,.55)';for(let i=0;i<6;i++){g.beginPath();g.ellipse(((i*230+t*26)%1300)-150,110+hash(i)*150,190,22,0,0,TAU);g.fill()}
  ink([[-60,560],[120,520],[320,470],[520,456],[700,476],[880,530],[1040,560],[1040,800],[-60,800]],{f:'#363a33',w:5});
  // house
  const s=sin(t*.6)*3;ink([[392,472],[380+s,300],[372+s,258],[470+s*2,150],[566+s*2,250],[576+s,304],[590,470]],{f:'#4b443a',w:5,hatch:.6,hs:12});
  ink([[350+s,276],[470+s*2,132],[600+s*2,262],[572+s*2,266],[470+s*2,162],[380+s,284]],{f:'#2b2927',w:5});ink([[520+s*2,190],[524+s*2,120],[552+s*2,120],[552+s*2,222]],{f:'#2f2a26',w:4});
  for(let i=0;i<5;i++)line([[388,300+i*36],[480,304+i*36],[584,298+i*36]],1.7,'rgba(15,12,10,.6)');
  box(454,384,56,86,{f:'#231d19',w:4});dot(500,430,4,'#8a7d58');
  const wl=flick(T,[[13.1,13.22,.4],[17.3,18.0,.06]]);box(446,212,56,58,{f:wl>.3?'#c9b77a':'#1d1c1a',w:4});if(wl>.3){dot(474,250,13,'#2a241c');g.fillRect(462,258,24,11)}
  line([[474,212],[474,270]],3);line([[446,240],[502,240]],3);if(wl>.3)glow(474,241,170,'#a08d56',.5);
  branch(170,560,-1.45,120,20,5,t*1.5);branch(860,570,-1.75,130,22,5,t*1.4+2);
  // the visitor: gone, by the tree, then at the door
  if(T>14.6&&T<17.3)at(262,430,.3,0,()=>coat({hang:0,eyes:.8,sway:t,fingers:1}));
  if(T>=18)at(436,372,.27,.02,()=>coat({hang:0,eyes:1.2,sway:t,fingers:1}));
  for(let i=0;i<7;i++)box(-10+i*52,556-abs(i-3)*2,9,70,{f:'#23211d',w:2.5});
  g.restore();
  for(let i=0;i<70;i++){const x=i*14,h=36+hash(i)*60;line([[x,730],[x+sin(t*1.6+i*.3)*8,730-h*.6],[x+sin(t*1.6+i*.3)*24,730-h]],3,'#161713',.5)}
  g.fillStyle='rgba(150,152,134,.12)';for(let i=0;i<5;i++){g.beginPath();g.ellipse(((i*310+t*44)%1500)-250,560+i*24,330,30,0,0,TAU);g.fill()}
  paper();light(520,300,760,.95)}
function sWide(t,T){const z=1+t*.02;g.save();g.translate(330,380);g.scale(z,z);g.translate(-330,-380);
  const l=flick(T,[[22.9,23.02,.45],[25.2,25.4,.3]]);
  bedroom(T,{lamp:l,pimO:{look:[mix(-.6,.8,ss(2,4.6,t)),-.4],lid:t>1.2&&t<1.4?1:0,p:.3}});g.restore()}
function sRabbit(t,T,calm=1){
  wall();box(-30,560,W+60,26,{f:'#4a3b2c',w:5,hatch:.8});g.fillStyle='#2e2a24';g.fillRect(0,586,W,140);
  for(let i=0;i<4;i++)box([90,150,700,770][i],[380,400,410,360][i],52,[180,160,150,200][i],{f:['#5a4440','#4c5753','#6a634e','#50463c'][i],w:4,hatch:.6});
  const z=1+t*.03;g.save();g.translate(480,360);g.scale(z,z);g.translate(-480,-360);
  g.fillStyle='rgba(10,10,10,.4)';g.beginPath();g.ellipse(560+sin(T)*20,420,170,260,.2,0,TAU);g.fill();
  const k=calm?ss(2.2,4.4,t):1;at(480,352,1.15,0,()=>rabbit({turn:mix(-.12,.42,k),grin:ss(2.8,4.6,t)*calm+(calm?0:1.05),ear:sin(T*2)*.5}));g.restore();
  paper();light(430,260,640,flick(T,[[29.3,29.45,.5]])*.95)}
function sLady(t,T,empty=0){
  wall();const z=1.45+t*.05;at(480,350,z,sin(T*.7)*.015,()=>lady({empty,look:[mix(-.9,.0,ss(1.8,3.2,t)),mix(.3,0,ss(1.8,3.2,t))],neck:ss(3,4.8,t),smile:ss(2.6,4.4,t)}));
  if(empty)for(let i=0;i<4;i++)line([[360+i*70,480+i*4],[350+i*74,600],[356+i*76,720]],9-i,'rgba(20,18,16,.7)');
  paper();light(480,300,660,flick(T,[[33.9,34.05,.5]])*.95)}
function sCoat(t,T,empty=0){
  wall();box(250,-60,470,900,{f:'#7d6a52',w:7,hatch:.5,hs:16});box(306,-20,358,330,{w:4});box(306,380,358,400,{w:4});dot(286,430,18,'#8a7d58');
  line([[484,96],[484,176],[500,200],[520,186]],empty?17:12,'#1c1713');const z=1+t*.018;
  if(empty){for(let i=0;i<3;i++)line([[380+i*50,230],[372+i*52,330+i*20],[380+i*50,420]],4,'rgba(15,10,8,.75)')}
  else{g.save();g.translate(480,300);g.scale(z,z);g.translate(-480,-300);const f=ss(5.2,7.2,t);at(484,138,1.5,0,()=>coat({sway:T*1.4,fingers:f,up:t>7.3?1:0,eyes:ss(7.4,7.8,t)}));g.restore()}
  paper();light(480,230,680,flick(T,[[43.15,43.4,.15]])*.92)}
function sCreep(t,T){
  const i=DARK.findIndex(([a,b])=>T>=a&&T<b),dark=i>=0,done=DARK.filter(([a,b])=>T>=b).length;
  const st=dark?i+ss(.5,.51,(T-DARK[i][0])/(DARK[i][1]-DARK[i][0])):done; // it changes place while you cannot see
  const l=dark?.03:T>49.3&&T<49.5?.4:1;
  bedroom(T,{lamp:l,coatAt:dark?0:st,noCoat:dark,ph:floor(T*6)*.9,pimO:{look:[.95,-.1+done*.12],p:mix(.3,.12,done/3),lid:0}});
  if(dark){const k=(T-DARK[i][0])/(DARK[i][1]-DARK[i][0]),P=[[806,175],[742,177],[632,518],[614,392]],a=P[i],b=P[i+1],j=floor(k*7)/7,x=mix(a[0],b[0],j),y=mix(a[1],b[1],j);
    eyesInDark([[x-10,y,4],[x+11,y+1,4]],k>.1?1:0);eyesInDark([[139,445,7],[195,433,7]],.55)}}
function sSmile(t,T){
  wash('#565b50');wall();const s=ss(2.8,5,t)*.62+ss(6.6,9,t)*.62,z=1+t*.03;
  g.save();g.translate(480,360);g.scale(z,z);g.translate(-480,-360);
  // the shape behind
  const r=ss(1.5,9.5,t);at(640,330-r*170,1.9,-.06,()=>coat({hang:0,eyes:ss(4,5,t),sway:T}));
  box(120,430,720,340,{f:'#54422f',w:7,hatch:.7,hs:14});oval(480,600,330,130,{f:'#a59d86',w:6,hatch:.5});
  at(480,420,1.75,sin(T*9)*.006*(s>.3)+mix(0,.09,ss(6.6,9,t)),()=>pim({smile:s,p:mix(.2,.09,s),look:[mix(.7,0,ss(2,3,t)),mix(-.3,0,ss(2,3,t))],drift:ss(7,9.5,t)*.55,lid:t>1.2&&t<1.36?1:0}));
  if(s>.5)for(const d of[-1,1])line([[480+d*72,430],[480+d*(80),470+s*30],[480+d*76,490+s*46]],3,'rgba(205,205,190,.55)');
  ink([[60,700],[260,640],[480,626],[700,640],[900,700],[900,800],[60,800]],{f:'#5a6361',w:6,hatch:.8,hs:12});
  const h=ss(5,8.4,t);if(h>0){hand(300,mix(400,372,h),1.15*h+.05,-.15,.4);hand(690,mix(400,372,h),1.15*h+.05,.15,.4,undefined,1)}
  g.restore();paper();light(470,300,mix(700,560,ss(5,10,t)),flick(T,[[60.7,60.85,.45],[64.9,65.05,.4]])*.96)}
function sEmpty(t,T){bedroom(T,{lamp:.8,coatAt:0,noCoat:1,noLady:1,gone:1,rab:{turn:.42,grin:1}})}
function sFour(t,T){
  wall();box(-30,560,W+60,26,{f:'#4a3b2c',w:5,hatch:.8});g.fillStyle='#2e2a24';g.fillRect(0,586,W,140);const z=1+t*.05;
  g.save();g.translate(560,360);g.scale(z,z);g.translate(-560,-360);
  at(220,370,1.02,0,()=>rabbit({turn:.45,grin:1}));
  at(590,320,1.05,sin(T*1.1)*.015,()=>{ink([[-40,100],[-78,150],[-70,236],[70,236],[78,150],[40,100]],{f:'#5a6361',w:5,hatch:.5});for(const d of[-1,1]){oval(d*44,238,32,18,{f:'#5a6361',w:4});ink([[d*56,128],[d*102,176],[d*92,206],[d*62,176]],{f:'#5a6361',w:4});oval(d*98,204,16,15,{f:'#b8ae90',w:3.5})}
    for(let i=0;i<4;i++)line([[-10,128+i*24],[10,138+i*24]],3,'#a49c82');pim({doll:1,tilt:mix(0,.16,ss(1.6,2.8,t))})});
  g.restore();paper();light(540,300,640,.95)}
function sRoom(t,T){
  // the set, watching; draw the broadcast first
  const main=g;g=tvc.getContext('2d');g.setTransform(1,0,0,1,0,0);
  const pt=ss(5.2,7.4,t);wall();box(-30,600,W+60,30,{f:'#4a3b2c',w:6});
  at(480,320,1.55,.08,()=>{ink([[-40,100],[-78,150],[-74,250],[74,250],[78,150],[40,100]],{f:'#5a6361',w:5});pim({doll:1});
    const a=mix(1.2,-.5,pt),x=74+cos(a)*92,y=136+sin(a)*92;line([[66,130],[x,y]],30);line([[66,130],[x,y]],22,'#5a6361');oval(x+6,y,17,16,{f:'#b8ae90',w:4});if(pt>.3)line([[x+14,y-4],[x+44,y-14]],11,'#b8ae90')});
  paper();light(480,300,640,1);g=main;
  const fl=.88+.08*sin(T*13)+.05*sin(T*5.3),z=1+ss(5,11,t)*.12;wash('#1c2021');
  g.save();g.translate(480,330);g.scale(z,z);g.translate(-480,-330);
  g.fillStyle='#2b2f2d';for(let x=0;x<W;x+=70)g.fillRect(x,-40,30,530);g.fillStyle='#1b1a18';g.fillRect(-60,486,W+120,300);
  box(90,90,120,150,{f:'#252a29',w:5});box(770,110,240,390,{f:'#0d0e0e',w:6}); // dark doorway
  line([[330,150],[250,10]],4);line([[420,150],[470,-6]],4);
  glow(444,300,560,'#5f706b',.6*fl);
  box(262,140,436,330,{f:'#43382b',w:7,hatch:.5});box(286,162,316,268,{f:'#111',w:5});
  g.drawImage(tvc,150,75,660,554,294,170,300,252);g.save();g.globalCompositeOperation='screen';g.globalAlpha=.5*fl;g.drawImage(tvc,150,75,660,554,294,170,300,252);g.restore();
  for(const y of[200,256])oval(650,y,20,20,{f:'#6b6351',w:4});for(let i=0;i<6;i++)line([[628,310+i*18],[674,310+i*18]],3);
  for(const x of[300,650])line([[x,470],[x+(x<400?-20:20),540]],12);
  g.restore();
  // whoever is behind you
  const r=ss(1.2,7.6,t);if(r>0){g.save();const ry=mix(760,300,r);at(735,ry,1.5,-.12*r,()=>coat({hang:0,eyes:ss(3.5,4.5,t),sway:T,fingers:0}));g.restore()}
  // the viewer
  ink([[250,740],[262,590],[320,540],[480,528],[640,540],[698,590],[712,740]],{f:'#241f1e',w:7,hatch:.8,hs:13,hc:'rgba(0,0,0,.5)'});
  ink([[430,560],[424,500],[444,452],[480,438],[516,452],[536,500],[530,560]],{f:'#141313',w:6});line([[428,520],[430,474],[456,444],[480,436],[506,444]],3,'#6f7c76');
  const h=ss(4.6,8.8,t);if(h>0)hand(mix(820,632,floor(h*9)/9),mix(640,520,floor(h*9)/9),1.25,1.35,.35+.1*sin(T*3));
  paper(.7);light(444,320,760,fl)}
function sFace(t,T){
  wash('#0a0b0b');const k=ss(0,3.2,t),z=mix(1.5,2.5,k);
  at(480,mix(400,372,k),z,sin(T*11)*.008+mix(-.12,0,k),()=>{
    ink([[-160,190],[-120,120],[-40,96],[40,96],[120,120],[160,190],[170,320],[-170,320]],{f:'#1f1f20',w:4,hatch:.8});
    ink([[0,-104],[44,-90],[66,-30],[62,40],[36,102],[0,124],[-36,102],[-62,40],[-66,-30],[-44,-90]],{f:'#aaa184',w:3.5,hatch:.45,hs:6});
    for(let i=0;i<6;i++)line([[-30+i*12,-84],[-32+i*13,-70],[-28+i*12,-58]],1.2,'rgba(20,15,12,.5)');
    for(const d of[-1,1])eye(d*28,-26,19+k*3,{p:mix(.3,.1,k),px:d*k*.12});
    line([[-3,-4],[-6,20],[0,26],[6,20]],2);mouth(0,54,mix(30,61,k),mix(10,46,k),mix(7,34,k),20);hat(0,-88,1.12)});
  const h=ss(1.5,2.6,t);if(h>0){hand(150,mix(-120,10,h),1.9,-.1,.12);hand(820,mix(-120,10,h),1.9,.1,.12,undefined,1)}
  paper();light(480,330,620,flick(T,[[89.2,89.4,.12]])*.95,'#040505','#e6ecd8')}

const SH=[[0,3.2,(t,T)=>card(t,{look:[0,0],lid:t>1.7&&t<1.9?1:0,p:.3})],[3.2,11,sTitle],[11,20,sHouse],[20,26,sWide],[26,31.2,sRabbit],[31.2,36.2,sLady],[36.2,44.6,sCoat],[44.6,56.2,sCreep],[56.2,67,sSmile],
 [67,70.3,sEmpty],[70.3,71.9,(t,T)=>sRabbit(t,T,0)],[71.9,73.5,(t,T)=>sLady(t,T,1)],[73.5,75.1,(t,T)=>sCoat(t,T,1)],[75.1,78.8,sFour],[78.8,88,sRoom],[88,91.4,sFace],[91.4,93,()=>{}],[93,97,(t,T)=>{card(t,{doll:1});text('PLEASE COUNT AGAIN',480,682,46)}]];
const DUR=97;
function draw(T){
  T=floor(T*12+1e-4)/12;B=floor(T*8);sid=0;g=stage.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.fillStyle='#000';g.fillRect(0,0,W,H);
  const s=SH.find(s=>T>=s[0]&&T<s[1]);if(s){g.save();s[2](T-s[0],T);g.restore()}
  g.setTransform(1,0,0,1,0,0);
  if(T<7.5||(T>79&&T<91.4)){g.font='bold 34px "JetBrains Mono"';g.textAlign='left';g.fillStyle='#c9cdc0';
    if(T<7.5){if(T>.6)g.fillText('PLAY ►',64,92)}else g.fillText('REC ●',64,92);
    const m=floor(T<8?T:T+31*60);g.textAlign='right';g.fillText(T>88?'-0:00:04':`0:${String(floor(m/60)).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`,896,92);
    g.textAlign='left';if(T<3.2||T>8)g.fillText(T<8?'OCT 31 1987':'TODAY',64,650)}}

/* ---------- VHS / CRT shader ---------- */
const CUTS=SH.map(s=>s[0]).slice(1);
function post(T){let gl=.12,st=0,roll=0,off=0;
  for(const c of CUTS){const d=T-c;if(d>-.08&&d<.3)gl=max(gl,.6*(1-abs(d)/.3))}
  if(T<1.3){st=1-ss(.3,1.3,T);gl=1-ss(.6,1.6,T)*.85;roll=(1-ss(.5,1.3,T))*1.4}
  for(const[a,b,v]of[[17.2,18.1,.75],[43,43.6,.8],[65.5,67,.6],[86.8,88.2,.9],[89.6,91.4,.8]])if(T>a&&T<b)gl=max(gl,v*sin((T-a)/(b-a)*PI));
  if(T>87.6&&T<88.1)roll=ss(87.6,88.1,T);
  if(T>=78.8&&T<88)gl=max(gl,.2);
  if(T>91)off=ss(91,91.45,T);if(T>=93)off=0;if(T>=93&&T<93.5)st=1-ss(93,93.5,T);
  if(T>96.4){off=ss(96.4,96.8,T)}
  return{gl,st,roll,off}}
const FS=`precision highp float;varying vec2 v;uniform sampler2D s;uniform float t,gl,st,roll,off;
float h(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*43.7);}
float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h(vec2(i,7.)),h(vec2(i+1.,7.)),f);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
vec3 yiq(vec3 c){return vec3(dot(c,vec3(.299,.587,.114)),dot(c,vec3(.596,-.274,-.322)),dot(c,vec3(.211,-.523,.312)));}
vec3 rgb(vec3 c){return vec3(c.x+.956*c.y+.621*c.z,c.x-.272*c.y-.647*c.z,c.x-1.106*c.y+1.703*c.z);}
vec3 T(vec2 u){return yiq(texture2D(s,vec2(clamp(u.x,0.,1.),fract(u.y))).rgb);}
void main(){float fr=floor(t*24.+.5);vec2 p=v*2.-1.;p*=1.+vec2(.028,.036)*p.yx*p.yx;p*=.985+.0;
 float bez=smoothstep(1.,.988,abs(p.x))*smoothstep(1.,.985,abs(p.y));
 if(off>0.){float a=max(1.-off*1.35,.004);p.y/=a;p.x/=mix(1.,max(.01,1.-(off-.7)*3.3),step(.7,off));}
 vec2 u=p*.5+.5;float inn=step(abs(p.x),1.)*step(abs(p.y),1.);
 float ln=floor(u.y*486.);float y=u.y+roll;
 // time-base error
 float dx=(h(vec2(ln,fr))-.5)*(.0016+.006*gl)+(n1(u.y*9.+t*3.)-.5)*(.003+.03*gl)+(n1(u.y*60.+fr*3.)-.5)*.012*gl;
 // tracking band drifting up
 float by=fract(.2+t*.071);float bd=exp(-pow((u.y-by)*26.,2.))*max(smoothstep(.62,.8,n1(t*.55+3.)),gl*.9);dx+=bd*(h(vec2(ln,fr+3.))-.35)*(.012+.07*gl);
 // head-switch tear at the foot
 float hs=smoothstep(.028,.0,u.y);dx+=hs*(.05+.03*h(vec2(fr,2.)))+hs*(h(vec2(ln,fr))-.5)*.03;
 dx+=step(.982-.05*gl,h(vec2(floor(u.y*22.),floor(t*8.))))*gl*.055;
 vec2 q=vec2(u.x+dx,y);float px=1./640.;
 float Y=T(q).x*.42+(T(q+vec2(px,0)).x+T(q-vec2(px,0)).x)*.29;float Yb=(T(q-vec2(px*3.5,0)).x+T(q-vec2(px*6.,0)).x)*.5;Y+=(Y-Yb)*.38;
 float gh=T(q-vec2(.021,0)).x;Y=mix(Y,gh,.09);
 vec2 C=vec2(0);for(int i=0;i<5;i++){float k=float(i)*2.-3.;C+=T(q-vec2(k*px*3.2+.004,-.003)).yz;}C/=5.;
 C*=.74;C+=(vec2(ns(vec2(u.x*26.+fr*7.,u.y*90.+fr*3.)),ns(vec2(u.x*26.-fr*5.,u.y*90.+40.+fr)))-.5)*(.02+.09*gl);
 C=mat2(cos(gl*.7),sin(gl*.7),-sin(gl*.7),cos(gl*.7))*C;
 Y=pow(max(Y,0.),.68)*1.2;C*=1.15;
 // tape grain, stretched along the line
 float gr=ns(vec2(u.x*330.+fr*31.,ln*1.0+fr*57.))-.5;Y+=gr*(.115+.12*gl)*(1.15-Y*.6);
 Y+=(h(vec2(u.x*700.+fr,ln+fr*3.))-.5)*.045;
 float dn=ns(vec2(u.x*90.+fr*9.,ln*.9+fr*5.));Y+=bd*smoothstep(.62,.95,dn)*(.35+.6*gl);Y+=hs*(dn-.45)*.8;
 // dropouts
 float dl=h(vec2(ln*.5-fract(ln*.5),fr+11.));if(dl>.9965-.014*gl){float s0=h(vec2(ln,fr+5.)),w=.03+.16*h(vec2(fr,ln));if(u.x>s0&&u.x<s0+w)Y=mix(Y,.85*h(vec2(floor(u.x*240.),fr)),.8);}
 float sn=h(vec2(floor(u.x*320.)+fr*13.,ln+fr*7.));float m=st*step(.12,sn+st*.4);Y=mix(Y,sn*.75,m*.95);C*=1.-m;
 Y=.035+Y*.97;vec3 c=rgb(vec3(Y,C))*vec3(.97,1.,.93);
 c+=vec3(.9,1.,.95)*off*.55*(1.-step(.999,off));c*=inn;
 // tube: scanlines, mask, hum bar, falloff
 float sc=.5+.5*cos((v.y*486.)*6.28318);c*=mix(1.,.70+.42*sc,.8-.35*Y);
 float mk=mod(gl_FragCoord.x,3.);c*=1.+.07*vec3(mk<1.?1.:-.5,mk>=1.&&mk<2.?1.:-.5,mk>=2.?1.:-.5);
 c*=.965+.035*sin(v.y*5.-t*3.);c*=1.-.42*pow(length((v-.5)*vec2(1.25,1.25)),2.6)*1.9;
 c*=bez;c+=(1.-bez)*.012;gl_FragColor=vec4(c*1.1,1.);}`;
const OW=1440,OH=1080,out=mk(OW,OH);document.body.appendChild(out);
const G=out.getContext('webgl',{preserveDrawingBuffer:true});
const sh=(k,s)=>{const o=G.createShader(k);G.shaderSource(o,s);G.compileShader(o);if(!G.getShaderParameter(o,G.COMPILE_STATUS))throw Error(G.getShaderInfoLog(o));return o};
const pr=G.createProgram();G.attachShader(pr,sh(G.VERTEX_SHADER,'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0,1);}'));G.attachShader(pr,sh(G.FRAGMENT_SHADER,FS));G.linkProgram(pr);G.useProgram(pr);
G.bindBuffer(G.ARRAY_BUFFER,G.createBuffer());G.bufferData(G.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),G.STATIC_DRAW);G.enableVertexAttribArray(0);G.vertexAttribPointer(0,2,G.FLOAT,false,0,0);
G.bindTexture(G.TEXTURE_2D,G.createTexture());for(const[k,v]of[[G.TEXTURE_WRAP_S,G.CLAMP_TO_EDGE],[G.TEXTURE_WRAP_T,G.CLAMP_TO_EDGE],[G.TEXTURE_MIN_FILTER,G.LINEAR],[G.TEXTURE_MAG_FILTER,G.LINEAR]])G.texParameteri(G.TEXTURE_2D,k,v);
G.pixelStorei(G.UNPACK_FLIP_Y_WEBGL,true);G.viewport(0,0,OW,OH);
let last=-1;
function frame(T){const k=floor(T*12+1e-4);if(k!==last){draw(T);last=k;G.texImage2D(G.TEXTURE_2D,0,G.RGBA,G.RGBA,G.UNSIGNED_BYTE,stage)}
  const p=post(T);for(const n of['gl','st','roll','off'])G.uniform1f(G.getUniformLocation(pr,n),p[n]);G.uniform1f(G.getUniformLocation(pr,'t'),T);G.drawArrays(G.TRIANGLES,0,3)}
window.shot=(T,q=.95)=>{frame(T);return out.toDataURL('image/jpeg',q).slice(23)};window.DUR=DUR;
