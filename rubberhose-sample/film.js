// Silent rubber hose horror sample. Every frame is drawn from a pose; no stills.
const W=1080,H=1920,FPS=24,PI=Math.PI,TAU=PI*2;
const INK='#0b0b0b',PAPER='#f1f1f1';
const out=document.getElementById('c').getContext('2d');
const mk=(w=W,h=H)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')};
const A=mk(),F=mk(),S=mk(),FR=mk();           // background, ink, shadow, front layers
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,k)=>a+(b-a)*k;
const seg=(t,a,b)=>clamp((t-a)/(b-a)),ease=k=>k*k*(3-2*k),es=(t,a,b)=>ease(seg(t,a,b));
const back=k=>1+2.7*Math.pow(k-1,3)+1.7*Math.pow(k-1,2);
const eb=(t,a,b)=>back(seg(t,a,b));
const pt=(x,y)=>({x,y}),mix=(a,b,k)=>pt(lerp(a.x,b.x,k),lerp(a.y,b.y,k));
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const gray=v=>{v=Math.round(clamp(v,0,255));return`rgb(${v},${v},${v})`};
function ell(g,x,y,rx,ry,r=0){g.beginPath();g.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),r,0,TAU)}
function ink(g,fill,lw=7,st=INK){if(fill){g.fillStyle=fill;g.fill()}if(lw){g.lineWidth=lw;g.strokeStyle=st;g.lineJoin=g.lineCap='round';g.stroke()}}

// ---------- character rig ----------
function hose(g,a,b,L,bend,w){
  const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,k=Math.sqrt(Math.max(0,L*L-d*d))*.62*bend;
  const nx=-dy/d*k,ny=dx/d*k;
  for(const[c,ww]of[['#cfcfcf',w+7],[INK,w]]){g.beginPath();g.moveTo(a.x,a.y);
    g.bezierCurveTo(a.x+dx*.25+nx,a.y+dy*.25+ny,a.x+dx*.75+nx,a.y+dy*.75+ny,b.x,b.y);g.strokeStyle=c;g.lineWidth=ww;g.lineCap='round';g.stroke()}
}
function glove(g,p,ang,open=1,flip=1,sc=1,claw=0){
  g.save();g.translate(p.x,p.y);g.rotate(ang);g.scale(sc*flip,sc);
  const f=[[-.55,40],[-.05,46],[.45,40],[1.35,32]];
  for(const pass of[0,1])for(const[a,l]of f){const L=lerp(18,l,open)*(1+claw*.9);
    g.beginPath();g.moveTo(0,-4);g.quadraticCurveTo(Math.sin(a)*L*.7+claw*10,-Math.cos(a)*L*.7,Math.sin(a)*L,-Math.cos(a)*L);
    g.strokeStyle=pass?PAPER:INK;g.lineWidth=(pass?15:27)*(1-claw*.35);g.lineCap='round';g.stroke()}
  ell(g,0,0,22,22);ink(g,PAPER,6);ell(g,0,4,17,18);g.fillStyle=PAPER;g.fill();
  ell(g,0,24,19,8);ink(g,PAPER,6);
  for(const i of[-7,1,9]){g.beginPath();g.moveTo(i,-6);g.lineTo(i,7);ink(g,null,3.5)}
  g.restore()}
const bow=h=>clamp((h.y+212)/70,-1,1);
function shoe(g,p,dir,rot=0){g.save();g.translate(p.x,p.y);g.scale(dir,1);g.rotate(rot);
  g.beginPath();g.moveTo(-26,-2);g.bezierCurveTo(-32,-44,8,-46,20,-34);g.bezierCurveTo(52,-52,84,-24,72,-2);g.closePath();ink(g,'#8b8b8b',7);
  g.beginPath();g.moveTo(-28,-3);g.lineTo(74,-3);ink(g,null,10);
  ell(g,50,-28,10,5,.3);g.fillStyle='#e8e8e8';g.fill();g.restore()}
function eye(g,x,y,rx,ry,o){ // o:{open,look,void,pupil}
  const op=clamp(o.open??1,0,1.6);
  if(op<.12){g.beginPath();g.moveTo(x-rx,y);g.quadraticCurveTo(x,y+12,x+rx,y);ink(g,null,7);return}
  ell(g,x,y,rx,ry*op);ink(g,o.void?INK:PAPER,6);g.save();ell(g,x,y,rx,ry*op);g.clip();
  if(o.void){ell(g,x+(o.look?.x||0)*8,y,7+2*Math.sin(o.void*9),8);g.fillStyle='#fff';g.fill();g.restore();return}
  const lx=o.look?.x||0,ly=o.look?.y||0,ps=o.pupil??1,px=x+lx*rx*.38,py=y+ly*ry*.35+ry*.12*op,a=o.cut??-.75;
  g.beginPath();g.moveTo(px,py);g.save();g.translate(px,py);g.scale(rx*.62*ps,ry*.6*ps);g.arc(0,0,1,a+.36,a-.36+TAU);g.restore();g.closePath();g.fillStyle=INK;g.fill();g.restore()}
function mouth(g,m,R){ // w half width, c curve, o open, teeth
  const w=m.w??42,c=m.c??26,o=m.o??0,y=m.y??38;
  g.beginPath();g.moveTo(-w,y-c*.45);g.quadraticCurveTo(0,y+c*1.35,w,y-c*.45);
  if(o>.02){g.quadraticCurveTo(0,y+c*1.35+o*2.1,-w,y-c*.45);g.closePath();ink(g,INK,7);
    g.save();g.clip();
    if(m.teeth){const n=Math.round(w/8);g.fillStyle=PAPER;
      for(let i=0;i<n;i++){const u=(i+.5)/n,xx=-w+2*w*u,q=u,yy=(1-q)**2*(y-c*.45)+2*q*(1-q)*(y+c*1.35)+q*q*(y-c*.45),hh=o*2.1*2*q*(1-q),tw=w/n*.95;
        for(const s of[0,1]){const b=yy+(s?hh:0),l=(s?-1:1)*(hh*.5+4)*m.teeth*(.8+.2*((i*7)%3)/2);g.beginPath();g.moveTo(xx-tw,b);g.lineTo(xx+tw,b);g.lineTo(xx+(m.blunt?tw*.8:0),b+l);if(m.blunt)g.lineTo(xx-tw*.8,b+l);g.closePath();ink(g,PAPER,2.5)}}
    }else{ell(g,0,y+c*.75+o*1.15,w*.55,o*.5);g.fillStyle='#9a9a9a';g.fill()}
    g.restore()}
  else ink(g,null,7);
  for(const s of[-1,1]){g.beginPath();g.moveTo(s*(w-7),y-c*.45-11);g.quadraticCurveTo(s*(w+11),y-c*.45-4,s*(w+7),y-c*.45+10);ink(g,null,6)}}
function daisy(g,x,y,r,wilt,petals=8){g.save();g.translate(x,y);g.rotate(wilt*1.2);
  for(let i=0;i<petals;i++){const a=i/8*TAU;ell(g,Math.cos(a)*r*(1-.2*wilt),Math.sin(a)*r*(1-.2*wilt),r*.62,r*(.4-.2*wilt),a);ink(g,wilt>.5?'#777':PAPER,3.5)}
  ell(g,0,0,r*.5,r*.5);ink(g,wilt>.5?INK:'#999',3.5);g.restore()}
function hat(g,o){g.save();g.translate(o.x||0,-88+(o.dy||0));g.rotate((o.rot??-.14));
  g.beginPath();g.moveTo(-48,0);g.bezierCurveTo(-46,-40,-62,-70,-56,-96);g.quadraticCurveTo(0,-114,56,-96);g.bezierCurveTo(62,-70,46,-40,48,0);g.closePath();ink(g,'#cfcfcf',15,'#cfcfcf');ink(g,'#161616',7);
  ell(g,-22,-62,6,24,.08);g.fillStyle='#777';g.fill();
  g.beginPath();g.moveTo(-49,-13);g.quadraticCurveTo(0,4,49,-13);g.lineTo(49,-31);g.quadraticCurveTo(0,-15,-49,-31);g.closePath();ink(g,'#a8a8a8',4);
  ell(g,0,0,82,15);ink(g,'#cfcfcf',14,'#cfcfcf');ink(g,'#161616',6);
  daisy(g,34,-24,16,o.wilt||0,o.petals??8);g.restore()}
function head(g,o){const R=105,f=o.face||{},yaw=o.yaw||0;
  g.save();g.translate(0,-330+(o.headY||0));g.rotate(o.headRot||0);g.scale(o.hsx||1,o.hsy||1);
  ell(g,0,0,R,R*.97);ink(g,'#d4d4d4',15,'#d4d4d4');ink(g,PAPER,8);
  g.save();ell(g,0,0,R-4,R*.97-4);g.clip();ell(g,-24,-20,R*1.1,R*1.1);g.lineWidth=46;g.strokeStyle='rgba(0,0,0,.13)';g.stroke();g.restore();
  // face features slide round the ball as it turns
  const cy=Math.cos(yaw),sy=Math.sin(yaw);
  if(cy>.05){g.save();if(!o.wide){ell(g,0,0,R,R);g.clip()}
    g.translate(sy*R*.72,0);g.scale(Math.max(.12,cy),1);g.rotate(o.faceRot||0);
    const E=o.eye||1;
    const ex=f.void?37:25;eye(g,-ex,-22,25*E,44*E,f);eye(g,ex,-22,25*E,44*E,{...f,open:f.open2??f.open});
    if(f.brow!=null)for(const s of[-1,1]){g.beginPath();g.moveTo(s*(f.void?62:48),-74-f.brow*12-(f.angry||0)*12);g.quadraticCurveTo(s*30,-86-f.brow*14,s*12,-76-f.brow*4+(f.angry||0)*16);ink(g,null,7)}
    if(!f.noNose&&!f.void){ell(g,0,20,14,10);ink(g,INK,3);ell(g,-4,17,4,2.5);g.fillStyle='#eee';g.fill()}
    mouth(g,f.mouth||{},R);g.restore()}
  if(o.sweat){for(let i=0;i<4;i++){const q=(o.sweat*1.7+i*.27)%1,s=i%2?1:-1;g.save();g.translate(s*(95+q*70),-60-Math.sin(q*PI)*60+q*70);g.rotate(s*.8);g.beginPath();g.moveTo(0,-20);g.quadraticCurveTo(14,6,0,10);g.quadraticCurveTo(-14,6,0,-20);ink(g,PAPER,5);g.restore()}}
  if(!o.noHat)hat(g,o.hat||{});g.restore()}
function pip(g,o){
  g.save();g.translate(o.x,o.y);g.rotate(o.lean||0);const q=o.sq??1;g.scale(o.s*(o.flip?-1:1)*(o.sx||1)/Math.sqrt(q),o.s*q);
  const b=o.bob||0,dir=o.dir??1,hl=o.hl||pt(-85,-120),hr=o.hr||pt(85,-120),fl=o.fl||pt(-34,0),fr=o.fr||pt(34,0);
  const d2=dir===0;
  hose(g,pt(-20,-112+b),pt(fl.x,fl.y-26),118,d2?.5:-.6*dir,20);hose(g,pt(20,-112+b),pt(fr.x,fr.y-26),118,d2?-.5:-.6*dir,20);
  shoe(g,fl,d2?-1:dir,o.flr||0);shoe(g,fr,d2?1:dir,o.frr||0);
  if(!o.armsFront)hose(g,pt(-36,-212+b),hl,o.armL||150,(o.bl??1)*bow(hl),18);
  if(!o.armsFront&&!d2)glove(g,hl,o.hla??PI,o.openL??.7,-1,o.gs||1,o.claw);
  g.save();g.translate(0,b);
  g.beginPath();g.moveTo(-30,-238);g.bezierCurveTo(-62,-200,-76,-150,-58,-112);g.quadraticCurveTo(0,-84,58,-112);g.bezierCurveTo(76,-150,62,-200,30,-238);g.closePath();ink(g,'#cfcfcf',14,'#cfcfcf');ink(g,INK,6);
  g.beginPath();g.moveTo(-66,-148);g.quadraticCurveTo(0,-128,66,-148);g.quadraticCurveTo(72,-118,54,-92);g.lineTo(8,-88);g.lineTo(0,-102);g.lineTo(-8,-88);g.lineTo(-54,-92);g.quadraticCurveTo(-72,-118,-66,-148);g.closePath();ink(g,'#a5a5a5',6);g.save();g.clip();for(let i=-3;i<=3;i++){g.beginPath();g.moveTo(i*20,-150);g.quadraticCurveTo(i*24,-120,i*20,-84);ink(g,null,6,'#4a4a4a')}g.restore();
  g.beginPath();g.moveTo(-66,-147);g.quadraticCurveTo(0,-126,66,-147);ink(g,null,13);g.beginPath();g.moveTo(-64,-147);g.quadraticCurveTo(0,-126,64,-147);g.setLineDash([9,11]);ink(g,null,6,'#cfcfcf');g.setLineDash([]);
  if(!o.behind){const tx=Math.sin(o.yaw||0)*20;
    const fl2=(o.flap||0);for(const s of[-1,1]){g.beginPath();g.moveTo(tx,-226);g.quadraticCurveTo(tx+s*26,-254+fl2*s*6,tx+s*44,-240+fl2*8);g.quadraticCurveTo(tx+s*46,-216,tx+s*40,-208+fl2*8);g.quadraticCurveTo(tx+s*22,-206,tx,-226);ink(g,'#dcdcdc',5)}ell(g,tx,-225,9,10);ink(g,'#dcdcdc',5)}
  g.save();head(g,o);g.restore();g.restore();
  if(o.armsFront)hose(g,pt(-36,-212+b),hl,o.armL||150,(o.bl??1)*bow(hl),18);
  if(o.armsFront||d2)glove(g,hl,o.hla??PI,o.openL??.7,-1,o.gs||1,o.claw);
  hose(g,pt(36,-212+b),hr,o.armR||150,(o.br??-1)*bow(hr),18);glove(g,hr,o.hra??PI,o.openR??.7,1,o.gs||1,o.claw);
  g.restore()}
function shadowOf(fn,alpha,mat){S.setTransform(1,0,0,1,0,0);S.globalCompositeOperation='source-over';S.clearRect(0,0,W,H);if(mat)S.setTransform(...mat);fn(S);
  S.setTransform(1,0,0,1,0,0);S.globalCompositeOperation='source-in';S.fillStyle=`rgba(8,8,8,${alpha})`;S.fillRect(0,0,W,H);S.globalCompositeOperation='source-over';return S.canvas}
function walk(p,k=1){const st=q=>pt(Math.cos(q)*72*k,-Math.max(0,-Math.sin(q))*52*k),sw=Math.cos(p);
  return{fl:st(p),fr:st(p+PI),flr:-Math.max(0,-Math.sin(p))*.4*k,frr:-Math.max(0,Math.sin(p))*.4*k,bob:-Math.abs(Math.sin(p))*26*k+6,sq:1+.055*k*Math.cos(2*p+PI),
    hl:pt(-20-sw*92*k,-128-Math.abs(sw)*34*k),hr:pt(20+sw*92*k,-128-Math.abs(sw)*34*k),hla:PI+sw*.9*k,hra:PI-sw*.9*k,headRot:Math.sin(p)*.09*k,headY:Math.cos(2*p)*9*k,flap:Math.sin(2*p),hat:{dy:-Math.max(0,Math.sin(2*p-.6))*16*k,rot:-.14+Math.sin(p)*.08}}}

// ---------- painted backgrounds ----------
const cache={};function painted(key,w,h,fn){if(!cache[key]){const g=mk(w,h);fn(g,rng(key.length*977+key.charCodeAt(0)));cache[key]=g.canvas}return cache[key]}
function brush(g,r,n,x0,y0,w,h,len,al,dir=0){for(let i=0;i<n;i++){const x=x0+r()*w,y=y0+r()*h,a=dir+(r()-.5)*.7,l=len*(.4+r());g.strokeStyle=r()<.5?`rgba(255,255,255,${al*r()})`:`rgba(0,0,0,${al*r()})`;g.lineWidth=4+r()*22;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a)*l*.5,y+Math.sin(a)*l*.5+(r()-.5)*20,x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}}
function lg(g,x0,y0,x1,y1,...st){const q=g.createLinearGradient(x0,y0,x1,y1);st.forEach(([o,v,a=1])=>q.addColorStop(o,`rgba(${v},${v},${v},${a})`));return q}
function rg(g,x,y,r0,r1,...st){const q=g.createRadialGradient(x,y,r0,x,y,r1);st.forEach(([o,v,a=1])=>q.addColorStop(o,`rgba(${v},${v},${v},${a})`));return q}
const TW=2160;
function hills(key,base,amp,v,n){return painted(key,TW,H,(g,r)=>{g.beginPath();g.moveTo(0,H);for(let x=0;x<=TW;x+=20)g.lineTo(x,base-amp*(.5+.5*Math.sin(x/TW*TAU*n+key.length)));g.lineTo(TW,H);g.closePath();g.fillStyle=lg(g,0,base-amp,0,base+500,[0,v+25],[1,v-45]);g.fill();g.save();g.clip();brush(g,r,900,0,base-amp,TW,700,150,.09);g.restore();
  g.lineWidth=5;g.strokeStyle='rgba(20,20,20,.55)';g.stroke()})}
const sky=()=>painted('sky',W,H,(g,r)=>{g.fillStyle=lg(g,0,0,0,1300,[0,168],[1,232]);g.fillRect(0,0,W,H);brush(g,r,900,-100,0,W+100,1300,220,.06)});
const ground=()=>painted('ground1',TW,H,(g,r)=>{g.fillStyle=lg(g,0,1480,0,H,[0,214],[1,120]);g.fillRect(0,1500,TW,420);brush(g,r,900,0,1500,TW,420,170,.1);g.fillStyle='#777';for(let i=0;i<46;i++){ell(g,r()*TW,1560+r()*340,8+r()*20,4+r()*7);g.fill()}});
const hall=()=>painted('hallroom',W,H,(g,r)=>{
  g.fillStyle=lg(g,0,0,0,1420,[0,38],[.5,112],[1,84]);g.fillRect(0,0,W,1420);
  for(let x=20;x<W;x+=120){g.fillStyle='rgba(0,0,0,.13)';g.fillRect(x,0,52,1420);for(let y=60;y<1200;y+=170){ell(g,x+26,y+(x%240?60:0),13,30);g.fillStyle='rgba(225,225,225,.12)';g.fill();ell(g,x+26,y+(x%240?60:0),30,9);g.fill()}}
  brush(g,r,700,-80,0,W+80,1400,200,.07,PI/2);
  g.fillStyle='#3b3b3b';g.fillRect(0,1240,W,190);g.lineWidth=7;g.strokeStyle='#111';g.strokeRect(-10,1240,W+20,190);for(let x=30;x<W;x+=180){g.strokeStyle='#161616';g.strokeRect(x,1272,140,122);g.strokeStyle='rgba(255,255,255,.12)';g.strokeRect(x+7,1279,126,108)}
  g.fillStyle=lg(g,0,1430,0,H,[0,150],[1,52]);g.fillRect(0,1430,W,490);g.strokeStyle='rgba(15,15,15,.75)';g.lineWidth=5;for(let i=-9;i<=9;i++){g.beginPath();g.moveTo(540+i*95,1430);g.lineTo(540+i*230,H);g.stroke()}
  brush(g,r,450,-100,1430,W+100,490,190,.09);
  g.fillStyle=rg(g,330,820,60,900,[0,255,.24],[1,0,.5]);g.fillRect(0,0,W,H);g.fillStyle=lg(g,0,0,0,600,[0,0,.75],[1,0,0]);g.fillRect(0,0,W,600)});
const inMirror=()=>painted('mirrorin',W,H,(g,r)=>{g.fillStyle=rg(g,540,860,40,1050,[0,176],[.55,104],[1,30]);g.fillRect(0,0,W,H);brush(g,r,700,-80,0,W+80,H,260,.08,-.9)});

const MX=735,MY=900,RX=235,RY=435;
function mirror(g,t,inside,o={}){ // ornate frame, clipped contents, ripples
  g.save();g.translate(MX,MY);
  for(const s of[-1,1]){g.beginPath();g.moveTo(s*150,370);g.quadraticCurveTo(s*220,540,s*(200),620);ink(g,null,36);g.beginPath();g.moveTo(s*150,370);g.quadraticCurveTo(s*220,540,s*200,620);ink(g,null,20,'#8a8a8a')}
  ell(g,0,0,RX+44,RY+44);ink(g,'#a6a6a6',9);ell(g,0,0,RX+24,RY+24);ink(g,'#5b5b5b',5);
  for(let i=0;i<28;i++){const a=i/28*TAU;ell(g,Math.cos(a)*(RX+35),Math.sin(a)*(RY+35),11,11);ink(g,'#d2d2d2',4)}
  // carved face on the crest that watches
  const w=o.crest||0;ell(g,0,-RY-70,62,54);ink(g,'#b0b0b0',7);for(const s of[-1,1]){ell(g,s*22,-RY-78,13,lerp(2,17,w));ink(g,INK,3);if(w>.4){ell(g,s*22+(o.cl||0)*5,-RY-76,4,5);g.fillStyle='#fff';g.fill()}}
  g.beginPath();g.moveTo(-28,-RY-48);g.quadraticCurveTo(0,-RY-48+lerp(4,34,w),28,-RY-48);ink(g,w>.6?INK:null,5);
  g.save();ell(g,0,0,RX,RY);g.clip();g.drawImage(inMirror(),-W/2,-H/2-0,W,H);g.translate(-MX,-MY);inside&&inside(g);g.translate(MX,MY);
  if(o.rip)for(let i=0;i<5;i++){const q=(t*1.4+i*.2)%1;ell(g,0,30,RX*q*1.3,RY*q*1.2);g.strokeStyle=`rgba(255,255,255,${(1-q)*o.rip*.8})`;g.lineWidth=10*(1-q)+2;g.stroke()}
  g.fillStyle='rgba(255,255,255,.13)';g.beginPath();g.moveTo(-240,-60);g.lineTo(30,-460);g.lineTo(120,-460);g.lineTo(-240,90);g.fill();g.beginPath();g.moveTo(-240,150);g.lineTo(190,-460);g.lineTo(215,-460);g.lineTo(-240,190);g.fill();
  g.restore();ell(g,0,0,RX,RY);ink(g,null,9);g.restore()}
function candle(g,x,y,t,k=1){g.save();g.translate(x,y);g.beginPath();g.moveTo(0,90);g.quadraticCurveTo(50,110,60,150);ink(g,null,16);g.beginPath();g.moveTo(0,90);g.quadraticCurveTo(50,110,60,150);ink(g,null,6,'#aaa');
  g.beginPath();g.rect(-19,10,38,80);ink(g,'#dedede',6);ell(g,0,90,40,11);ink(g,'#8a8a8a',6);
  if(k>0){const sw=Math.sin(t*9)*8;g.fillStyle=rg(g,0,-30,5,230,[0,255,.33*k],[1,255,0]);g.fillRect(-240,-270,480,480);g.beginPath();g.moveTo(sw,-78*k);g.bezierCurveTo(30,-30,24,8,0,8);g.bezierCurveTo(-24,8,-28,-30,sw,-78*k);ink(g,'#fff',6);
    for(const s of[-1,1]){ell(g,s*7,-14,3,5);g.fillStyle=INK;g.fill()}}
  else{for(let i=0;i<4;i++){ell(g,Math.sin(t*4+i)*14,-10-i*32-(t*50%30),6+i*4,5+i*4);g.strokeStyle='rgba(220,220,220,.45)';g.lineWidth=4;g.stroke()}}
  g.restore()}
function portrait(g,t,look,mood){g.save();g.translate(235,480);g.rotate(Math.sin(t*1.3)*.015+mood*.09);g.beginPath();g.rect(-125,-160,250,320);ink(g,'#8d8d8d',9);g.beginPath();g.rect(-98,-132,196,264);ink(g,'#3a3a3a',6);
  g.save();g.clip();g.beginPath();g.moveTo(-100,140);g.quadraticCurveTo(0,20,100,140);ink(g,INK,6,'#888');ell(g,0,-12,60,lerp(66,82,mood));ink(g,'#cacaca',6);
  for(const s of[-1,1]){ell(g,s*23,-24,17,21);ink(g,PAPER,4);ell(g,s*23+look*8,-22,7,10);g.fillStyle=INK;g.fill()}
  for(const s of[-1,1]){ell(g,s*18,14,20,7,s*.25);g.fillStyle=INK;g.fill()}
  g.beginPath();g.moveTo(-30,36);g.quadraticCurveTo(0,36+lerp(-8,36,mood),30,36);ink(g,mood>.5?INK:null,5);g.restore();g.restore()}
function curtain(g,t){for(const s of[0,1]){g.save();if(s){g.translate(W,0);g.scale(-1,1)}for(let i=3;i>=0;i--){const x=i*34,sw=Math.sin(t*1.6+i*.8+s)*13;g.beginPath();g.moveTo(-60,-20);g.lineTo(x+48,-20);g.bezierCurveTo(x+70+sw,500,x+10-sw,1000,x+30+sw*2,1500);g.lineTo(-60,1500);g.closePath();ink(g,gray(22+(3-i)*13),6)}g.restore()}}

// ---------- shots ----------
const blink=(t,...ts)=>{let o=1;for(const b of ts){const d=Math.abs(t-b);if(d<.13)o=Math.min(o,d<.05?0:.45)}return o};
function cam(g,x,y,z,r=0){g.translate(W/2,H/2);g.scale(z,z);g.rotate(r);g.translate(-x,-y)}
function flower(g,x,y,t,k,i){const sw=Math.sin(t*TAU+i)*16*(1-k*.5),hh=120+(i%3)*26;g.save();g.translate(x,y);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-sw,-hh*.5,sw,-hh);ink(g,null,9);
  ell(g,20,-hh*.4,22,9,-.5);ink(g,'#777',5);g.translate(sw,-hh+k*18);g.rotate(sw*.02+k*.5);const c=PAPER;for(let j=0;j<8;j++){const a=j/8*TAU;ell(g,Math.cos(a)*30,Math.sin(a)*30,19-k*7,13-k*5,a);ink(g,gray(lerp(241,90,k)),5)}ell(g,0,0,23,23);ink(g,k>.6?INK:'#c4c4c4',5);
  for(const s of[-1,1]){ell(g,s*8,-5,4+k*2,6);g.fillStyle=k>.6?'#fff':INK;g.fill()}g.beginPath();g.moveTo(-9,7-k*4);g.quadraticCurveTo(0,16-k*4+k*4,9,7-k*4);ink(g,null,3.5,k>.6?'#fff':INK);g.restore()}
function tree(g,x,y,t,k){g.save();g.translate(x,y);const s=Math.sin(t*1.7)*12;
  const limb=(p,w)=>{g.beginPath();g.moveTo(p[0],p[1]);g.bezierCurveTo(...p.slice(2));ink(g,null,w+8,'#bbb');ink(g,null,w,'#1c1c1c')};
  const u=k*90;limb([-20,-430,-120,-560,-210,-500+u*.4,-250-s,-640+u*2.2],38);limb([20,-430,130,-580,190,-520+u*.4,240+s,-680+u*2.4],38);limb([0,-450,10,-600,-40,-640,20+s,-770],34);
  for(const[a,b,d]of[[-250-s,-640+u*2.2,-1],[240+s,-680+u*2.4,1]])for(let i=-1;i<2;i++)limb([a,b,a+d*20+i*24,b-40+k*70,a+d*34+i*38,b-60+k*120,a+d*30+i*44,b-90+k*190],13);
  g.beginPath();g.moveTo(-95,10);g.bezierCurveTo(-50,-120,-76,-330,-48,-470);g.lineTo(48,-470);g.bezierCurveTo(76,-330,50,-120,95,10);g.closePath();ink(g,'#bbb',16,'#bbb');ink(g,'#2b2b2b',7);
  for(const q of[-1,1]){ell(g,q*24,-330,15,lerp(3,30,k));ink(g,k>.3?PAPER:INK,5);if(k>.3){ell(g,q*24-6,-326,6,11);g.fillStyle=INK;g.fill()}}
  ell(g,0,-245,lerp(10,36,k),lerp(4,44,k));ink(g,'#050505',5);g.restore()}
function sun(g,x,y,t,k){g.save();g.translate(x,y);g.rotate(Math.sin(t*2)*.06);const n=14;
  for(let i=0;i<n;i++){const a=i/n*TAU+t*.5,l=(i%2?210:180)*(1-k*.42)+Math.sin(t*TAU+i)*10;g.beginPath();g.moveTo(Math.cos(a-.12)*132,Math.sin(a-.12)*132);g.lineTo(Math.cos(a)*l,Math.sin(a)*l);g.lineTo(Math.cos(a+.12)*132,Math.sin(a+.12)*132);if(k<.9)ink(g,PAPER,6)}
  ell(g,0,0,130+Math.sin(t*TAU)*5,130-Math.sin(t*TAU)*5);ink(g,PAPER,8);
  if(k>.4){for(const[a,b,c]of[[-70,50,20],[60,-70,15],[78,34,11],[-30,-94,10]]){ell(g,a,b,c,c*.8);g.fillStyle=`rgba(90,90,90,${(k-.4)*.8})`;g.fill()}}
  const f={open:blink(t,1.1,2.9),look:pt(-.7,.8)};if(k>.75)f.void=t;eye(g,-32,-28,25,40+k*12,f);eye(g,32,-28,25,40+k*12,f);
  mouth(g,{w:lerp(58,96,es(k,.7,1)),c:k<.7?lerp(34,-22,es(k,.25,.6)):lerp(-22,46,es(k,.7,1)),y:48,o:k>.8?22:0,teeth:k>.8?1:0,blunt:1});g.restore()}

const SHOTS=[];
// 1. A cheerful stroll; the sun sours and the shadow stops walking.
SHOTS.push({d:6.5,draw(t,u){
  const k=es(t,3.4,5.6),stop=es(t,4.7,5.4),scroll=v=>{const m=u<4.9?u:4.9+(1-Math.exp(-(u-4.9)*3))/3;return-((m*v)%TW)};
  const z=lerp(1.0,1.1,es(u,0,6.5)),cx=540,cy=lerp(960,1010,es(u,3,6));
  A.save();cam(A,cx,cy,z);A.drawImage(sky(),-60,-60,W+120,H+120);A.restore();
  F.save();cam(F,cx,cy,z);
  for(let i=0;i<3;i++){const x=((i*520-u*28)%1500+1500)%1500-220,y=250+i*150+(i==1?250:0);F.save();F.translate(x,y);F.scale(1+.04*Math.sin(t*TAU+i),1);for(const p of[0,1])for(const[a,b,r]of[[-70,8,44],[-15,-20,62],[52,2,48],[0,22,54]]){ell(F,a,b,r,r*.8);p?(F.fillStyle=gray(lerp(244,120,k)),F.fill()):ink(F,null,13)}F.restore()}sun(F,760,430,t,k);F.restore();
  FR.save();cam(FR,cx,cy,z);for(const[key,b,a,v,n,sp]of[['h1',1230,240,165,2,60],['hil2',1390,190,125,3,130],['gr',0,0,0,0,420]]){const im=key=='gr'?ground():hills(key,b,a,v,n),s=scroll(sp);FR.drawImage(im,s-60,0);FR.drawImage(im,s+TW-60,0)}
  const wx=x=>{const q=scroll(420)+x;return q<-400?q+TW:q};
  FR.restore();
  this.over=g=>{g.save();cam(g,cx,cy,z);tree(g,wx(2050)>1500?-999:wx(2050),1540,t,k);tree(g,950+(4.9-Math.min(u,4.9))*420+(u>4.9?-(1-Math.exp(-(u-4.9)*3))*140:0),1540,t,k);
    for(let i=0;i<9;i++)flower(g,wx(120+i*240),1560+(i%2)*14,t,k,i);
    const p=t*TAU,wk=walk(p,1-stop),scared=es(t,5.5,5.8);
    const o={x:620,y:1680,s:1.62,...wk,dir:1,yaw:lerp(.55,-.75,es(t,5.35,5.65)),face:{open:blink(t,.9,2.2,3.6,5.45)*(1+.25*scared),look:pt(lerp(.7,-.8,scared),scared*.6),brow:.3+scared,mouth:scared>.4?{w:22,c:-14,y:46}:{w:46,c:30,o:14+10*Math.sin(p*2)}},hat:{...wk.hat}};
    // hat tip to the sun
    const tip=es(t,1.7,2.0)*(1-es(t,2.7,3));if(tip>0){o.hr=mix(o.hr,pt(92,-440),tip);o.armR=250;o.hra=lerp(o.hra,-.5,tip);o.hat.dy=(o.hat.dy||0)-tip*(46+12*Math.sin(p*2));o.hat.rot=-.14+tip*.3}
    // cast shadow, which lags, stops, then rises by itself
    const sk=es(t,4.9,5.7),rise=es(t,5.4,6.3),so={...o,x:0,y:0,...(sk>0?walk(4.3*TAU,1-sk):{}),hl:mix(o.hl,pt(-190,-300-60*rise),rise),hr:mix(o.hr,pt(190,-330-60*rise),rise),hla:lerp(PI,-.5,rise),hra:lerp(PI,.5,rise),claw:rise,armL:260,armR:260,hat:{rot:-.14}};
    const sx=620-sk*110-rise*70,sc=z,X=W/2+(sx-cx)*sc,Y=H/2+(1682-cy)*sc,vy=lerp(.32,1.12,rise);
    g.restore();g.drawImage(shadowOf(q=>pip(q,so),.62+.25*rise,[sc,0,.75*sc*(1-rise*.72),vy*sc,X,Y]),0,0);
    if(rise>.55){const hh=-330*1.62*vy*sc,hx=-.75*(1-rise*.72)*330*1.62*sc;for(const s of[-1,1]){ell(g,X+hx+s*38-10,Y+hh-20,24,30*es(rise,.55,.8));g.fillStyle='#fff';g.fill()}g.beginPath();g.moveTo(X+hx-85,Y+hh+45);g.quadraticCurveTo(X+hx-10,Y+hh+130,X+hx+70,Y+hh+45);ink(g,null,13,'#fff')}
    g.save();cam(g,cx,cy,z);pip(g,o);g.restore()};
  this.dark=k*.62}});
// shared hall
function hallShot(t,cx,cy,z,o,inside,main){
  A.save();cam(A,cx,cy,z,o.roll||0);A.drawImage(hall(),-0,0);A.restore();
  F.save();cam(F,cx,cy,z,o.roll||0);portrait(F,t,o.pl??.5,o.mood||0);candle(F,370,760,t,o.flame??1);curtain(F,t);
  mirror(F,t,inside,o);F.restore();
  return g=>{g.save();cam(g,cx,cy,z,o.roll||0);main(g);g.restore()}}
const refl=(o)=>({s:1.45,dir:0,x:MX,y:1345,...o});
// 2. The hall: he greets his reflection; it answers late.
SHOTS.push({d:4.6,draw(t,u){
  const arr=es(t,0,1.5),wk=walk(t*TAU*1.0,1-es(t,1.3,1.6)),x=lerp(-160,300,seg(t,0,1.5));
  const wv=(q)=>es(q,1.9,2.15)*(1-es(q,3.1,3.35)),w=wv(t),br=Math.sin(t*3)*4;
  const wavep=(o,w,q)=>w>0?{hr:mix(o.hr||pt(85,-120),pt(135+Math.sin(q*16)*26,-335),w),hra:lerp(PI,Math.sin(q*16)*.5,w),openR:1,armR:215}:{};
  const o={x,y:1640,s:1.62,...wk,yaw:.6,face:{open:blink(t,.7,1.7,3.4),look:pt(.8,-.1),brow:.4,mouth:{w:44,c:28,o:w*16}}};o.bob+=br;Object.assign(o,wavep(o,w,t));
  const conf=es(t,3.6,3.9);o.headRot+=conf*-.22;if(conf)o.face.mouth={w:24,c:lerp(20,-6,conf)};o.face.open2=o.face.open*(1-conf*.35);
  const lt=t-.75,lw=wv(lt)+es(lt,3.35,3.5),r=refl({flip:1,bob:-br,x:lerp(MX+330,MX,es(t,.9,1.7)),yaw:lerp(.5,.35,arr),face:{open:blink(lt,1.7),look:pt(.7,0),brow:.2,mouth:{w:lerp(44,64,conf),c:lerp(28,38,conf),o:lw*12}}});Object.assign(r,wavep(r,clamp(lw),Math.min(lt,3.1)));
  this.over=hallShot(t,lerp(540,590,es(u,0,4.6)),lerp(960,1000,es(u,0,4.6)),lerp(1,1.16,es(u,.3,4.6)),{pl:lerp(-.8,.8,seg(t,0,1.5)),mood:es(t,3.5,4.2)*.6,crest:conf*.6,cl:-1},g=>pip(g,r),g=>{g.fillStyle='rgba(0,0,0,.38)';ell(g,o.x,1645,150,20);g.fill();pip(g,o)});
  this.dark=.08+.1*conf}});
// 3. Over the shoulder: the reflection stops pretending.
SHOTS.push({d:5.6,draw(t,u){
  const z=lerp(1,1.13,es(u,0,5.6)),grin=es(t,.9,2.2),yaw=es(t,2.2,3.5)*TAU,roll=es(t,3.7,4.3)*PI,vd=t>2.85,rs=rng(Math.round(t*12)),tw=t>3.6?(rs()-.5)*.07:0,op=es(t,4.4,4.9);
  A.save();cam(A,540,960,z);A.drawImage(inMirror(),-60,-60,W+120,H+120);A.restore();
  F.save();cam(F,540,960,z);
  // things standing behind it
  const cr=es(t,2.9,4.2);if(cr>0)for(let i=0;i<5;i++){const x=80+i*230,y=lerp(1500,650+(i%2)*170,cr);F.fillStyle='rgba(14,14,14,.86)';F.beginPath();F.moveTo(x-110,1950);F.bezierCurveTo(x-120,y+120,x-95,y-90+Math.sin(t*3+i)*8,x,y-90);F.bezierCurveTo(x+95,y-90,x+120,y+120,x+110,1950);F.fill();const b=((t*1.3+i*.37)%1)<.08?0:1;for(const s of[-1,1]){ell(F,x+s*30,y,11,17*b);F.fillStyle='#e8e8e8';F.fill()}}
  const ts=Math.sin(t*3)*5;
  pip(F,{x:560,y:2080,s:3.1,dir:0,bob:ts,yaw,faceRot:roll,wide:cy(yaw)>.9&&t>3.6,headRot:tw+Math.sin(yaw/2)*.12,hsx:1+grin*.07+op*.12,hsy:1+op*.1,headY:-Math.sin(yaw/2)*46-op*10,eye:1+grin*.08,
    hat:{rot:-.14+tw,wilt:es(t,1.5,3.2),petals:t<1.6?8:t<2.2?7:t<2.8?6:t<3.4?4:3},hl:pt(-120,-110),hr:pt(120,-110),
    face:{open:vd?1.12:blink(t,.55),look:pt(-.35*(1-grin),.15),void:vd?t:0,pupil:1-grin*.45,brow:lerp(.3,1.1,grin),angry:grin*.8,mouth:{w:lerp(44,97,grin)+op*14,c:lerp(26,52,grin),y:lerp(38,30,grin),o:lerp(0,18,es(t,1.7,2.3))+op*22,teeth:t>1.7?1:0,blunt:t<3.6}}});
  F.restore();
  this.over=g=>{ // mirror rim and the back of his own head
    g.save();cam(g,540,960,z);ell(g,540,900,560,1010);g.lineWidth=110;g.strokeStyle='#1a1a1a';g.stroke();g.lineWidth=80;g.strokeStyle='#7c7c7c';g.stroke();for(let i=0;i<40;i++){const a=i/40*TAU;ell(g,540+Math.cos(a)*560,900+Math.sin(a)*1010,22,22);ink(g,'#bdbdbd',7)}
    const sh=es(t,2.4,3),j=sh*(rs()-.5)*16;g.translate(190+j-sh*30,2420+Math.sin(t*3)*7+sh*50);g.scale(1,1);pip(g,{x:0,y:0,s:2.75,yaw:PI,behind:1,dir:0,hl:pt(-90,-100),hr:pt(90,-100),hat:{rot:.1,dy:-sh*18}});g.restore()};
  this.dark=.12+.25*es(t,2.2,4.5)}});
function cy(y){return Math.cos(y)}
// 4. Reaction; something unfolds on the wall behind him.
SHOTS.push({d:2.9,draw(t,u){
  const z=lerp(1.05,1.22,es(u,0,2.9)),rs=rng(Math.round(t*12)+50),pop=eb(t,.15,.5),gr=es(t,.6,2.4),j=(rs()-.5)*12*pop;
  A.save();cam(A,540,960,z*1.5);A.drawImage(hall(),0,0);A.restore();
  F.save();cam(F,540,960,z);F.fillStyle='rgba(6,6,6,.9)';const X=560,Y=lerp(1500,500,gr),sw=Math.sin(t*4)*14;
  F.beginPath();F.moveTo(X-300,2000);F.bezierCurveTo(X-330,Y+260,X-215,Y+130,X-180,Y);F.bezierCurveTo(X-190,Y-110,X-240+sw,Y-190,X-205+sw,Y-300);F.bezierCurveTo(X-150,Y-210,X-100,Y-180,X,Y-180);F.bezierCurveTo(X+100,Y-180,X+150,Y-210,X+205+sw,Y-300);F.bezierCurveTo(X+240+sw,Y-190,X+190,Y-110,X+180,Y);F.bezierCurveTo(X+215,Y+130,X+330,Y+260,X+300,2000);F.fill();
  for(const s of[-1,1]){const hx=X+s*lerp(120,430-es(t,1.7,2.8)*70,gr),hy=lerp(1500,Y+170+es(t,1.7,2.8)*330,gr);F.strokeStyle='rgba(6,6,6,.9)';F.lineCap='round';F.lineWidth=58;F.beginPath();F.moveTo(X+s*150,Y+300);F.bezierCurveTo(X+s*360,Y-120,X+s*520,Y+20,hx,hy);F.stroke();
    for(let i=0;i<4;i++){F.lineWidth=20;F.beginPath();F.moveTo(hx,hy);F.quadraticCurveTo(hx+s*(50-i*42),hy+70,hx+s*(10-i*48)+sw*.5,hy+170-Math.abs(i-1.5)*14);F.stroke()}}
  if(gr>.75){for(const s of[-1,1]){ell(F,X+s*72,Y-20,36,40*es(gr,.75,.95),s*-.3);F.fillStyle='#f4f4f4';F.fill();ell(F,X+s*66,Y-6,8,12);F.fillStyle=INK;F.fill()}mouth.call(null,(F.save(),F.translate(X,Y+30),F),{w:120,c:46,y:50,o:26,teeth:1},1);F.restore()}
  F.restore();
  const tk=es(t,1.9,2.3);this.over=g=>{g.save();cam(g,540,960,z);pip(g,{x:540+j,y:2210,s:2.15,dir:0,sq:lerp(.86,1.05,pop),yaw:lerp(0,-.5,tk),eye:1+pop*.24,headY:-pop*16,hsy:1+.1*pop,sweat:t,armsFront:1,hl:pt(-122+rs()*6,-292),hr:pt(122+rs()*6,-292),hla:.35,hra:-.35,openL:1,openR:1,hat:{dy:-pop*62+Math.sin(t*22)*7,rot:-.14+Math.sin(t*18)*.09},face:{open:1.06,pupil:lerp(1,.42,pop),look:pt(lerp(0,-.9,tk),0),brow:1.5,mouth:{w:lerp(20,42,pop)+rs()*4,c:-18,y:52,o:16+rs()*6,teeth:1,blunt:1}}});g.restore()};
  this.dark=.2}});
// 5. The swap.
SHOTS.push({d:5.2,draw(t,u){
  const rs=rng(Math.round(t*12)+90),shk=t>.35&&t<1.9?1:0,reach=eb(t,.15,.5),pull=es(t,.75,1.65),inside=t>1.65,j=shk*(rs()-.5)*18,out1=es(t,2.75,3.6),dust=t>3.75;
  const px=lerp(250,MX-20,pull*pull),py=lerp(1640,1330,pull);
  const vl=.95*Math.sin(pull*PI),vs=lerp(1.62,1.0,pull)*180,grab=pt(px+Math.sin(vl)*vs,py-Math.cos(vl)*vs-30);
  const flail=q=>Math.sin(t*26+q);
  const victim={x:px+j,y:py,s:lerp(1.62,1.0,pull),lean:vl,sx:1+.0*pull,sq:1+.45*Math.sin(pull*PI),dir:1,yaw:.5,headRot:.1*flail(0),hl:pt(-150,-190+50*flail(1)),hr:pt(130,-270+50*flail(2)),fl:pt(-60+30*flail(3),-20+20*flail(4)),fr:pt(50+30*flail(5),-20+20*flail(1)),openL:1,openR:1,armL:210,armR:210,hla:-1.2,hra:1.2,hat:{dy:-50-12*flail(2),rot:.2*flail(1)},sweat:t,face:{open:1.1,pupil:.4,look:pt(.6,0),brow:1.5,mouth:{w:36,c:-16,o:20,y:50}}};
  const pound=q=>pt((q?1:-1)*66,-300-34*Math.max(0,Math.sin(t*20+(q?0:PI))));
  const trapped={x:MX+j*0,y:1345,s:1.35,dir:0,armsFront:1,hl:pound(0),hr:pound(1),hla:0,hra:0,openL:.15,openR:.15,armL:190,armR:190,headRot:.08*Math.sin(t*11),hat:{rot:-.3},face:{open:1.05,pupil:.6,look:pt(0,0),brow:1.5,mouth:{w:30,c:-18,o:16+8*Math.sin(t*14),y:50}}};
  const evilFace=g=>({open:1,void:t,brow:.6,angry:1,mouth:{w:94,c:48,y:30,o:20,teeth:1}});
  const calm=es(t,4.1,4.45);
  const evil={s:lerp(1.45,1.72,out1),x:lerp(MX,350,out1),y:lerp(1345,1690,out1)-Math.sin(out1*PI)*150,dir:0,wide:1,sq:1+.35*Math.sin(out1*PI)-(t>3.6&&t<3.8?.16:0),lean:-.12*Math.sin(out1*PI),hat:{rot:-.14,wilt:1,petals:3},face:evilFace()};
  if(out1>0&&out1<1){evil.hl=pt(-170,-300);evil.hr=pt(170,-250);evil.hla=-.8;evil.hra=.8;evil.claw=.8;evil.fl=pt(-70,-30);evil.fr=pt(70,20)}
  if(dust){const d=Math.sin(t*20)*22;evil.hl=pt(-62+d,-168);evil.hr=pt(62+d,-185);evil.hla=.6;evil.hra=-.6;
    if(calm>.02){evil.face={open:calm<.5?.0:1,look:pt(.1,0),brow:.3,mouth:{w:lerp(80,46,calm),c:lerp(40,30,calm)}};evil.hl=pt(-85,-120);evil.hla=PI;evil.hr=mix(pt(62,-185),pt(92,-440),calm);evil.armR=250;evil.hra=-.5;evil.hat.dy=-34*es(t,4.5,4.7);evil.headRot=.1*es(t,4.5,4.7)}}
  const arms=(g,cl)=>{if(t<.15||inside)return;for(const s of[-1,1]){const a=pt(MX+s*60,1040),b=mix(a,pt(grab.x+s*82,grab.y+s*10+40),reach);hose(g,a,b,Math.hypot(a.x-b.x,a.y-b.y)*1.0+90*Math.abs(Math.sin(t*9)),s,34);glove(g,b,s*-.9-PI*.25,1,s,1.9,.7)}};
  this.over=hallShot(t,lerp(560,520,es(u,2.6,4.6))+j*.6,lerp(1010,1040,es(u,2.6,4.6)),lerp(1.1,1.2,es(u,2.6,5.2)),{roll:lerp(0,.05,es(u,.2,1.4))*(1-es(u,1.7,2.4)),crest:1,cl:-1,mood:1,pl:.6,flame:t<1.7?1:0,rip:es(t,.1,.3)*(1-es(t,2.0,2.6))+es(t,2.7,2.9)*(1-es(t,3.6,4.2))},
    g=>{if(!inside)pip(g,{...refl(evil),lean:0,hl:pt(-60,-200),hr:pt(60,-200),y:1345});else if(t>2.1)pip(g,{...trapped,sq:lerp(.3,1,eb(t,2.1,2.45))});if(inside&&out1===0&&t>2.45){const a=es(t,2.45,2.75);F.fillStyle='#000'}},
    g=>{if(!inside){pip(g,victim);arms(g)}if(t>2.75){g.fillStyle='rgba(0,0,0,.4)';if(out1>.9){ell(g,evil.x,1695,150,20);g.fill()}pip(g,evil)}});
  // the shoe-first emergence: claws grip the rim before it climbs out
  if(t>2.3&&t<3){const o0=this.over,a=eb(t,2.3,2.55);this.over=g=>{o0(g);g.save();cam(g,lerp(560,520,es(u,2.6,4.6)),lerp(1010,1040,es(u,2.6,4.6)),lerp(1.1,1.2,es(u,2.6,5.2)));glove(g,pt(MX-RX+10,1010),-1.3,1,-1,1.6*a,.8);glove(g,pt(MX+RX-10,960),1.3,1,1,1.6*a,.8);g.restore()}}
  this.dark=.12+(t>1.7?.2:0)}});
// 6. It turns to the audience.
SHOTS.push({d:4.0,draw(t,u){
  const rs=rng(Math.round(t*12)+7),bad=es(t,1.3,2.0),lunge=es(t,2.15,2.85),L=lunge*lunge,j=bad*(rs()-.5)*18;
  A.save();cam(A,540,960,1.02);A.drawImage(hall(),0,0);A.restore();
  F.save();F.translate(800,650);F.scale(.8,.8);F.translate(-MX,-MY);
  mirror(F,t,g=>{const p=q=>pt((q?1:-1)*66,-300-34*Math.max(0,Math.sin(t*20+(q?0:PI))));pip(g,{x:MX,y:1345,s:1.35,dir:0,armsFront:1,hl:p(0),hr:p(1),hla:0,hra:0,openL:.15,openR:.15,armL:190,armR:190,headRot:.1*Math.sin(t*11),hat:{rot:-.3},face:{open:1.05,pupil:.6,brow:1.5,mouth:{w:30,c:-18,o:18+8*Math.sin(t*14),y:50}}})},{crest:1,cl:Math.sin(t*3)});F.restore();
  const s=lerp(1.95,2.1,es(t,0,1.3))+L*15;
  this.over=g=>{g.save();const hy=lerp(1190,960,lunge);pip(g,{x:lerp(340,540,lunge)+j,y:hy+(330-lunge*36)*s,s,dir:0,wide:1,yaw:lerp(.35,0,bad),bob:Math.sin(t*3)*3*(1-lunge),headRot:lerp(0,-.18,bad)*(1-lunge)+j*.003,hsx:1+bad*.08,hsy:1+bad*.1,noHat:lunge>.5,
    hl:pt(-100,-120),hr:lunge>0||t<.4?pt(100,-120):pt(100,-120),hat:{rot:-.14,wilt:1,petals:t<.6?3:t<1.2?2:1},
    face:{open:t>1.3?1.15:blink(t,.35,.9),look:pt(0,0),void:t>1.45?t:0,noNose:lunge>.3,brow:lunge>.2?null:lerp(.3,1,bad),angry:bad,mouth:{w:lerp(46,98,bad),c:lerp(30,50,bad),y:lerp(38,26,bad)-lunge*40,o:lerp(0,22,bad)+lunge*36,teeth:t>1.35?1-lunge*.55:0}}});
    // falling petal
    if(t>.55&&t<2){const q=(t-.55);g.save();g.translate(430+Math.sin(q*6)*60,980+q*430);g.rotate(q*5);ell(g,0,0,30,14);ink(g,'#8a8a8a',6);g.restore()}
    g.restore();if(t>2.68){g.fillStyle='#030303';g.fillRect(0,0,W,H);
      const es1=[[540,960,1.9,2.95],[230,560,1,3.3],[850,640,1.15,3.36],[290,1380,1.2,3.42],[800,1330,.9,3.46],[560,330,.8,3.5],[120,980,.7,3.52],[960,1010,.75,3.55],[530,1640,1.05,3.58],[880,1690,.7,3.6],[170,1740,.75,3.61],[860,230,.6,3.62],[190,200,.65,3.63]];
      for(const[x,y,q,st]of es1)if(t>st&&t<3.85){const op=es(t,st,st+.12)*(q>1.5?blink(t,3.2):1);for(const e of[-1,1]){g.save();g.translate(x,y);g.scale(q,q);eye(g,e*36,0,32,54,{open:op,pupil:.62,look:pt(0,0)});g.restore()}}}};
  this.dark=.15}});
const DUR=SHOTS.reduce((a,s)=>a+s.d,0),NF=Math.round(DUR*FPS);

// ---------- film stock ----------
const grain=[0,1,2,3,4,5].map(i=>{const g=mk(540,960),d=g.createImageData(540,960),r=rng(i+11);for(let k=0;k<d.data.length;k+=4){const v=128+(r()+r()+r()-1.5)*74;d.data[k]=d.data[k+1]=d.data[k+2]=v;d.data[k+3]=255}g.putImageData(d,0,0);return g.canvas});
function film(g,f){const r=rng(f*131+5);
  g.save();g.globalCompositeOperation='overlay';g.globalAlpha=.36;g.drawImage(grain[f%6],-(r()*60),-(r()*60),W+60,H+60);g.restore();
  g.fillStyle=rg(g,540,960,560,1180,[0,0,0],[.7,0,.34],[1,0,.8]);g.fillRect(0,0,W,H);
  const fl=(r()-.5)*.1+(f%37==0?.07:0);g.fillStyle=fl>0?`rgba(255,255,255,${fl})`:`rgba(0,0,0,${-fl*1.5})`;g.fillRect(0,0,W,H);
  const sr=rng(Math.floor(f/14)+3);for(let i=0;i<3;i++)if(sr()<.5){const x=sr()*W+Math.sin(f*.3)*3;g.strokeStyle=`rgba(${sr()<.7?'255,255,255':'0,0,0'},${.1+r()*.2})`;g.lineWidth=1+sr()*2;g.beginPath();g.moveTo(x,0);g.lineTo(x+(sr()-.5)*14,H);g.stroke()}
  for(let i=0;i<r()*9;i++){const x=r()*W,y=r()*H,a=1.5+r()*5;ell(g,x,y,a,a*(.4+r()));g.fillStyle=r()<.5?'rgba(255,255,255,.65)':'rgba(0,0,0,.7)';g.fill()}
  if(r()<.13){const x=r()*W,y=r()*H;g.strokeStyle='rgba(0,0,0,.65)';g.lineWidth=2.5;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+60*r(),y-60*r(),x+90*r(),y+80*r(),x+120*(r()-.5),y+110*r());g.stroke()}}
const turb=document.getElementById('turb');
function lay(src){out.filter='url(#boil)';out.drawImage(src.canvas,0,0);out.filter='none'}
function renderFrame(f){
  const u0=f/FPS,t0=Math.floor(f/2)/12;let i=0,a=0;while(i<SHOTS.length-1&&u0>=a+SHOTS[i].d-1e-6){a+=SHOTS[i].d;i++}
  const s=SHOTS[i],u=u0-a,t=Math.max(0,t0-a);
  for(const g of[A,F,FR]){g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H)}
  turb.setAttribute('seed',1+Math.floor(f/2)%4);
  s.draw(t,u);const wr=rng(f*7+1);
  out.setTransform(1,0,0,1,0,0);out.fillStyle='#000';out.fillRect(0,0,W,H);
  out.save();out.translate(W/2+(wr()-.5)*3,H/2+(wr()-.5)*4+(f%53==0?9:0));out.scale(1.012,1.012);out.translate(-W/2,-H/2);
  out.drawImage(A.canvas,0,0);lay(F);out.drawImage(FR.canvas,0,0);
  F.setTransform(1,0,0,1,0,0);F.clearRect(0,0,W,H);s.over&&s.over(F);lay(F);
  if(s.dark){out.globalCompositeOperation='multiply';out.fillStyle=lg(out,0,0,0,H,[0,255*(1-s.dark)],[1,255*(1-s.dark*.6)]);out.fillRect(0,0,W,H);out.globalCompositeOperation='source-over'}
  out.restore();
  // iris transitions: open on shot 1, close/open into the hall
  let R=2000,ix=540,iy=1150;if(i==0){R=lerp(0,1500,es(u,0,.7));if(u>5.95)R=lerp(1500,0,es(u,5.95,6.42))}if(i==1&&u<.5){R=lerp(0,1500,es(u,0,.5));ix=540}
  if(R<1500){out.fillStyle='#050505';out.beginPath();out.rect(0,0,W,H);out.arc(ix,iy,Math.max(0,R),0,TAU,true);out.fill()}
  film(out,f)}
window.FILM={NF,renderFrame,jpg:()=>document.getElementById('c').toDataURL('image/jpeg',.94)};
