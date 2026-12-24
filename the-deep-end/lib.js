/* Drawing kit: math, scenery, people, creature, props.
   Stage is 1280x720. Everything is a pure function of t (seconds). */
const cv=document.getElementById('c');
let x=cv.getContext('2d');
const W=1280,H=720,TAU=Math.PI*2;
let ENV=[];
const env=t=>ENV[Math.max(0,Math.floor(t*100))]||0;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const k=(t,a,b)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)};
const back=(t,a,b)=>{const u=clamp((t-a)/(b-a))-1;return 1+u*u*(2.7*u+1.7)};
const mix=(a,b,u)=>a+(b-a)*u;
const hash=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};
const noise=t=>{const i=Math.floor(t),f=t-i;return mix(hash(i),hash(i+1),f*f*(3-2*f))*2-1};
const blink=(t,seed=0)=>{const p=(t+seed*1.37)%3.3;return p<.16?Math.sin(p/.16*Math.PI):0};

/* who is speaking when; filled from cues.json by render.js */
let CUES=[];
const talk=(who,t)=>CUES.some(c=>c.who===who&&t>=c.start&&t<=c.end)?clamp(env(t)*6):0;

/* ---------- primitives ---------- */
const rect=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(a,b,w,h)};
const ell=(a,b,rx,ry,c,rot=0)=>{x.fillStyle=c;x.beginPath();x.ellipse(a,b,Math.max(.01,rx),Math.max(.01,ry),rot,0,TAU);x.fill()};
const path=(d,fill,stroke,lw=1)=>{const p=new Path2D(d);if(fill){x.fillStyle=fill;x.fill(p)}if(stroke){x.strokeStyle=stroke;x.lineWidth=lw;x.lineCap='round';x.lineJoin='round';x.stroke(p)}};
const line=(pts,c,lw)=>{x.strokeStyle=c;x.lineWidth=lw;x.lineCap='round';x.lineJoin='round';x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.stroke()};
const at=(a,b,s,rot,fn)=>{x.save();x.translate(a,b);x.rotate(rot);x.scale(s,s);fn();x.restore()};
const fade=(al,fn)=>{if(al<=0)return;x.save();x.globalAlpha*=al;fn();x.restore()};
function glow(a,b,r,rgb,al){if(al<=0)return;const g=x.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,`rgba(${rgb},${al})`);g.addColorStop(1,`rgba(${rgb},0)`);x.fillStyle=g;x.fillRect(a-r,b-r,r*2,r*2)}
function vgrad(a,b,w,h,c0,c1){const g=x.createLinearGradient(0,b,0,b+h);g.addColorStop(0,c0);g.addColorStop(1,c1);rect(a,b,w,h,g)}
function limb(a,b,c,d,w0,w1,col){const an=Math.atan2(d-b,c-a)+Math.PI/2,ca=Math.cos(an),sa=Math.sin(an);x.fillStyle=col;x.beginPath();
  x.moveTo(a+ca*w0/2,b+sa*w0/2);x.lineTo(c+ca*w1/2,d+sa*w1/2);x.lineTo(c-ca*w1/2,d-sa*w1/2);x.lineTo(a-ca*w0/2,b-sa*w0/2);x.fill();ell(a,b,w0/2,w0/2,col);ell(c,d,w1/2,w1/2,col)}
function ik(sx,sy,tx,ty,l1,l2,bend){let dx=tx-sx,dy=ty-sy,d=Math.hypot(dx,dy)||1;const m=l1+l2-1;if(d>m){dx*=m/d;dy*=m/d;d=m}
  const a=Math.atan2(dy,dx)+bend*Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1));return[sx+Math.cos(a)*l1,sy+Math.sin(a)*l1,sx+dx,sy+dy]}
function elbow(sx,sy,tx,ty,d){const f=clamp(Math.hypot(tx-sx,ty-sy)/230,.5,1),a=ik(sx,sy,tx,ty,150*f,142*f,1),b=ik(sx,sy,tx,ty,150*f,142*f,-1);
  return d*a[0]+a[1]*.6>d*b[0]+b[1]*.6?a:b}
function hand(a,b,ang,s,col,curl=0,spread=1){at(a,b,s,ang,()=>{ell(16,0,24,19,col);
  for(let i=0;i<4;i++){const o=(i-1.5)*9.5,sp=o*(1+spread*.55),mx=44-curl*8,ex=64-curl*38;limb(26,o,mx,sp,11,9,col);limb(mx,sp,ex,sp+o*spread*.3+curl*6,9,7,col)}
  limb(8,-14,30,-30,13,10,col);limb(30,-30,44-curl*10,-30+curl*12,10,8,col)})}

/* ---------- small effects ---------- */
function rings(a,b,t,t0,dur,rgb='210,225,240'){const u=t-t0;if(u<0||u>dur)return;for(let i=0;i<4;i++){const r=u*380-i*55;if(r>0){x.strokeStyle=`rgba(${rgb},${.42*(1-u/dur)*(1-i*.2)})`;x.lineWidth=3;x.beginPath();x.arc(a,b,r,0,TAU);x.stroke()}}}
function motes(t,n,a,b,w,h,rgb='255,205,140'){for(let i=0;i<n;i++){const px=a+((hash(i*5)*w+t*(4+hash(i)*9))%w),py=b+((hash(i*9)*h-t*(2+hash(i*2)*6))%h+h)%h;ell(px+noise(t+i)*6,py,1.6,1.6,`rgba(${rgb},${.18+.2*Math.sin(t*2+i)**2})`)}}

/* ---------- people ---------- */
/* (o.x,o.y) = base of the neck. o.lh / o.rh = hand targets in body units. */
function person(t,o={}){
  const who=o.who||'tyler',c=LOOK[who],rimR=o.rim||'rgba(255,170,95,.6)',rimL=o.rimL||'rgba(125,165,205,.34)';
  const fear=o.fear||0,smile=o.smile||0,mouth=o.mouth||0,br=Math.sin(t*(2+fear*6)+1)*(2.4+fear*2);
  at((o.x??640)+noise(t*17)*fear*3,(o.y??360),o.s||1,o.lean||0,()=>{
    if(o.full){ const p=o.walk??null;
      for(const d of[-1,1]){const hx=d*48,ph=p===null?0:p+(d>0?Math.PI:0),fx=d*58+(p===null?0:Math.sin(ph)*24),fy=690-(p===null?0:Math.max(0,Math.cos(ph))*48);
        const j=ik(hx,330,fx,fy,188,182,-d*.35);if(c.shorts){const lc=d>0?c.skin:c.shade;limb(hx,330,j[0],j[1],60,46,lc);limb(j[0],j[1],j[2],j[3],46,28,lc);limb(hx,330,mix(hx,j[0],.72),mix(330,j[1],.72),82,76,c.pants);ell(j[2]+d*12,j[3]+10,34,14,lc)}else{limb(hx,330,j[0],j[1],74,54,c.pants);limb(j[0],j[1],j[2],j[3],54,38,c.pants);ell(j[2]+d*12,j[3]+10,42,18,'#090a0d')}}}
    const torso=`M-128 ${120+br} C-112 ${62+br} -66 58 -38 36 L38 36 C66 58 112 ${62+br} 128 ${120+br} C112 190 96 250 92 345 L-92 345 C-96 250 -112 190 -128 ${120+br}Z`;
    path(torso,c.shirt);path(`M128 ${120+br}C112 190 96 250 92 345`,null,rimR,4);path(`M-128 ${120+br}C-112 190 -96 250 -92 345`,null,rimL,3);
    if(c.chest)c.chest(t,o,br);
    limb(0,-5,0,42,46,54,c.shade);
    head(t,o,c,br,rimR,rimL);
    for(const d of[-1,1]){ let tg=(d<0?o.lh:o.rh)||[d*152,352+br];const hs=o.hold&&o.hold.side===d;if(hs)tg=[tg[0]+d*40,tg[1]+44];const curl=(d<0?o.lc:o.rc)??.35;
      const sx=d*104,sy=104+br,j=elbow(sx,sy,tg[0],tg[1],d);
      const fc=c.bare?(d>0?c.skin:c.shade):c.shirt2;limb(sx,sy,j[0],j[1],c.bare?50:64,c.bare?40:48,fc);limb(j[0],j[1],j[2],j[3],c.bare?40:48,c.bare?25:30,fc);if(c.bare)limb(sx,sy,mix(sx,j[0],.5),mix(sy,j[1],.5),66,58,c.shirt2);
      line([[sx+d*26,sy],[j[0]+d*20,j[1]]],d>0?rimR:rimL,3);line([[j[0]+d*20,j[1]],[j[2]+d*13,j[3]]],d>0?rimR:rimL,3);
      const an=Math.atan2(j[3]-j[1],j[2]-j[0]);
      if(hs)at(j[2],j[3],.64,o.hold.rot||0,o.hold.draw);
      hand(j[2],j[3],an,o.hs||.95,d>0?c.skin:c.shade,curl,o.spread??.3)}
  })}
function head(t,o,c,br,rimR,rimL){
  const fear=o.fear||0,smile=o.smile||0,mouth=o.mouth||0,turn=o.turn||0,lk=o.look||[0,0];
  at(turn*5,br*.5,1,o.tilt||0,()=>{
    if(c.hairBack)c.hairBack(t,o);
    for(const d of[-1,1])ell(d*70-turn*6,-62,12,20,d>0?c.skin:c.shade);
    const shape=c.soft?'M0 26 C-34 24 -66 -8 -68 -60 C-72 -130 -40 -160 2 -160 C46 -160 74 -126 70 -60 C66 -8 36 26 0 26Z':'M0 32 C-24 32 -46 20 -60 -10 C-70 -34 -68 -44 -68 -66 C-72 -132 -40 -162 2 -162 C46 -162 72 -128 70 -66 C70 -44 70 -34 60 -10 C46 20 24 32 0 32Z';
    path(shape,c.skin);
    x.save();x.clip(new Path2D(shape));
    const g=x.createLinearGradient(-72,0,76,0);g.addColorStop(0,'rgba(8,10,20,.82)');g.addColorStop(.55,'rgba(10,6,4,.28)');g.addColorStop(1,'rgba(255,170,90,.3)');x.fillStyle=g;x.fillRect(-90,-180,180,230);
    if(c.skinFx)c.skinFx(t,o);
    x.restore();
    path('M68 -66 C70 -44 70 -34 60 -10 C46 20 24 32 0 32',null,rimR,3);
    x.save();x.translate(turn*15,0);
    const bl=o.noBlink?0:blink(t,c.seed||0),op=clamp((1-bl)*(1+fear*.75-smile*.28),.08,1.8);
    for(const d of[-1,1]){const ex=d*26,ey=-64;
      ell(ex,ey,18,13+fear*4,'rgba(20,10,8,.42)');
      const lid=`M${ex-14} ${ey}C${ex-7} ${ey-9*op} ${ex+7} ${ey-9*op} ${ex+14} ${ey}C${ex+7} ${ey+6*op} ${ex-7} ${ey+6*op} ${ex-14} ${ey}Z`;
      path(lid,c.white||'#d9d0c3');x.save();x.clip(new Path2D(lid));const ix=ex+lk[0]*6+noise(t*8+d)*fear*1.6,iy=ey+lk[1]*4;
      const big=c.bigEyes||1;ell(ix,iy,6.4*big,6.4*big,c.iris||'#3a2314');ell(ix,iy,(3.4-fear*1.6)*big,(3.4-fear*1.6)*big,'#050302');ell(ix+2,iy-2.4,1.6,1.6,'#fff');x.restore();
      path(`M${ex-15} ${ey}C${ex-7} ${ey-10*op} ${ex+7} ${ey-10*op} ${ex+15} ${ey}`,null,'#190e09',3.2);
      line([[ex-d*14,-82-fear*13+smile*1],[ex+d*3,-86-fear*7],[ex+d*17,-81-fear*2]],c.brow||c.hair,c.soft?4:6)}
    path('M2 -60 C0 -44 -6 -34 -8 -28 C-2 -23 6 -23 11 -27',null,'rgba(30,16,10,.75)',3.4);
    const mw=19+smile*9-mouth*2,mh=mouth*17+fear*7,my=-6,cy=my-smile*7;
    const m=`M${-mw} ${cy}Q0 ${my-mh*.35+smile*4} ${mw} ${cy}Q0 ${my+mh*1.55+smile*10} ${-mw} ${cy}Z`;
    path(m,'#130605',c.lip||'#4a241c',3);
    if(mh>6||smile>.5){x.save();x.clip(new Path2D(m));rect(-mw,my-mh*.35-3,mw*2,7,'#d8cdbb');ell(0,my+mh*.8,mw*.6,mh*.3,'#6e2c2a');x.restore()}
    x.restore();
    c.hairFront(t,o,rimR);
    if(fear>.55&&!o.dry)for(let i=0;i<3;i++){const u=(t*.55+i*.37)%1,px=[-50,48,34][i];fade(Math.sin(u*Math.PI)*.8,()=>ell(px,-118+u*86,3,5,'#bcd8e8'))}
  })}

function beam(ax,ay,ang,len,spread,al){if(al<=0)return;const g=x.createRadialGradient(ax,ay,0,ax,ay,len);g.addColorStop(0,`rgba(240,244,220,${al})`);g.addColorStop(.7,`rgba(215,228,215,${al*.4})`);g.addColorStop(1,'rgba(215,228,215,0)');
  x.fillStyle=g;x.beginPath();x.moveTo(ax,ay);x.arc(ax,ay,len,ang-spread,ang+spread);x.closePath();x.fill();glow(ax,ay,46,'255,255,235',al)}

