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

/* who is speaking when (from the audio cue sheet) */
const TALK={mason:[[2,6.9],[12.6,13.35],[15.3,16.8],[18.9,21.6],[25.3,27.5],[43.6,44.8],[52.7,53.75],[54.9,56.4],[71.3,72.85],[74.8,76.3],[79.5,81],[96.3,96.9],[98.2,99.5],[106.5,107.3],[111.1,112.45],[115.2,116.35]],
 claire:[[17.05,18.5],[21.9,24.9],[51,52.45],[54.05,54.65],[73.15,74.2],[76.97,79.05],[81.27,84.1]]};
const talk=(who,t)=>TALK[who].some(([a,b])=>t>=a&&t<=b)?clamp(env(t)*7):0;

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

/* ---------- forest and sky ---------- */
function pine(a,base,h,w,c){x.fillStyle=c;x.beginPath();x.moveTo(a,base-h);
  for(let i=1;i<=9;i++){const y=base-h+h*i/10,s=w*i/9;x.lineTo(a+s*.5,y);x.lineTo(a+s*.22,y-h*.025)}
  x.lineTo(a+w*.06,base-h*.07);x.lineTo(a+w*.06,base);x.lineTo(a-w*.06,base);x.lineTo(a-w*.06,base-h*.07);
  for(let i=9;i>=1;i--){const y=base-h+h*i/10,s=w*i/9;x.lineTo(a-s*.22,y-h*.025);x.lineTo(a-s*.5,y)}
  x.closePath();x.fill()}
function fog(t,y,h,al,speed){for(let i=0;i<7;i++){const a=((i*260+t*speed+hash(i)*200)%(W+700))-350;
  x.save();x.translate(a,y+hash(i*7)*h);x.scale(3,1);glow(0,0,h,'130,165,190',al);x.restore()}}
function fireflies(t,n,al,seed=0){for(let i=0;i<n;i++){const a=hash(i+seed)*W+noise(t*.4+i*9)*50,b=380+hash(i*3+seed)*260+noise(t*.5+i*4)*34,p=.5+.5*Math.sin(t*2.4+i*5);
  glow(a,b,13,'200,255,130',al*p);ell(a,b,2,2,`rgba(235,255,180,${al*p})`)}}
function forest(t,o={}){const pan=o.pan||0,dolly=o.dolly||0;
  vgrad(-200,-200,W+400,H+400,'#091221','#1f3345');
  for(let i=0;i<70;i++)ell(hash(i*9)*W,hash(i*4)*330,1.3,1.3,`rgba(220,230,255,${.25+.35*Math.sin(t*2+i)**2})`);
  glow(1010,120,280,'170,200,230',.38);ell(1010,120,34,34,'#d3e0ea');ell(1000,112,7,7,'#bccbd8');ell(1022,132,10,10,'#bccbd8');
  [['#152839',500,250,30,3],['#0d1a26',590,360,21,11],['#070e15',730,510,12,29]].forEach(([c,base,h,n,seed],l)=>{
    x.save();x.translate(640,520);const z=1+dolly*(l+1)*(l+1)*.07;x.scale(z,z);x.translate(-640,-520);
    for(let i=0;i<n;i++){const a=((i+hash(seed+i)*.8)*(W+500)/n-250)-pan*(l+1)*.5;
      pine(a+noise(t*.45+i*3)*(l+1)*2.2,base+hash(i*3+seed)*50,h*(.65+hash(i+seed*7)*.6),h*.34,c)}
    x.restore();fog(t,base-60+l*20,70,.09-l*.02,14+l*11)});
  rect(-200,735,W+400,300,'#04080d');}
function owl(a,b,t){line([[a-90,b+34],[a+70,b+30]],'#05080b',12);ell(a,b,25,33,'#070b10');path(`M${a-22} ${b-22}L${a-20} ${b-48}L${a-6} ${b-30}L${a+6} ${b-30}L${a+20} ${b-48}L${a+22} ${b-22}Z`,'#070b10');
  const o=1-blink(t,2);for(const d of[-1,1]){ell(a+d*10,b-14,8,8*o,'#e7b84a');ell(a+d*10,b-14,3,3*o,'#0a0700')}}
function stalker(t,a,b,s,dir=1){at(a,b,s,0,()=>{x.scale(dir,1);const p=t*9;
  for(let i=0;i<4;i++){const hx=-60+i*40,ph=p+i*1.9,fx=hx+Math.sin(ph)*34+(i<2?-30:30),fy=80-Math.max(0,Math.cos(ph))*24;const j=ik(hx,0,fx,fy,62,62,i<2?1:-1);limb(hx,0,j[0],j[1],15,10,'#010203');limb(j[0],j[1],j[2],j[3],10,4,'#010203')}
  path('M-80 8 C-60 -56 30 -60 74 -14 C52 26 -40 30 -80 8Z','#010203');ell(92,-12+Math.sin(p)*3,30,22,'#010203',.3);ell(104,-18,4,3,'#e9e6a0')})}
function eyes(a,b,s,al,open=1){fade(al,()=>{for(const d of[-1,1]){glow(a+d*s*2.2,b,s*3.6,'230,220,150',.38);ell(a+d*s*2.2,b,s,s*.62*open,'#efe6a8');ell(a+d*s*2.2,b,s*.16,s*.5*open,'#0a0a05')}})}
function rings(a,b,t,t0,dur,rgb='210,225,240'){const u=t-t0;if(u<0||u>dur)return;for(let i=0;i<4;i++){const r=u*380-i*55;if(r>0){x.strokeStyle=`rgba(${rgb},${.42*(1-u/dur)*(1-i*.2)})`;x.lineWidth=3;x.beginPath();x.arc(a,b,r,0,TAU);x.stroke()}}}
function motes(t,n,a,b,w,h,rgb='255,205,140'){for(let i=0;i<n;i++){const px=a+((hash(i*5)*w+t*(4+hash(i)*9))%w),py=b+((hash(i*9)*h-t*(2+hash(i*2)*6))%h+h)%h;ell(px+noise(t+i)*6,py,1.6,1.6,`rgba(${rgb},${.18+.2*Math.sin(t*2+i)**2})`)}}

/* ---------- people ---------- */
const LOOK={mason:{skin:'#8a6049',shade:'#3a261d',hair:'#0f0a08',shirt:'#1b2420',shirt2:'#263129',pants:'#14161c'},
            claire:{skin:'#a6735a',shade:'#4a2f24',hair:'#1a0f0a',shirt:'#2a1b20',shirt2:'#3a242b',pants:'#171a21'}};
/* (o.x,o.y) = base of the neck. o.lh / o.rh = hand targets in body units. */
function person(t,o={}){
  const who=o.who||'mason',c=LOOK[who],rimR=o.rim||'rgba(255,170,95,.6)',rimL=o.rimL||'rgba(125,165,205,.34)';
  const fear=o.fear||0,smile=o.smile||0,mouth=o.mouth||0,br=Math.sin(t*(2+fear*6)+1)*(2.4+fear*2);
  at((o.x??640)+noise(t*17)*fear*3,(o.y??360),o.s||1,o.lean||0,()=>{
    if(o.full){ const p=o.walk??null;
      for(const d of[-1,1]){const hx=d*48,ph=p===null?0:p+(d>0?Math.PI:0),fx=d*58+(p===null?0:Math.sin(ph)*24),fy=690-(p===null?0:Math.max(0,Math.cos(ph))*48);
        const j=ik(hx,330,fx,fy,188,182,-d*.35);limb(hx,330,j[0],j[1],74,54,c.pants);limb(j[0],j[1],j[2],j[3],54,38,c.pants);ell(j[2]+d*12,j[3]+10,42,18,'#090a0d')}}
    const torso=`M-128 ${120+br} C-112 ${62+br} -66 58 -38 36 L38 36 C66 58 112 ${62+br} 128 ${120+br} C112 190 96 250 92 345 L-92 345 C-96 250 -112 190 -128 ${120+br}Z`;
    path(torso,c.shirt);path(`M128 ${120+br}C112 190 96 250 92 345`,null,rimR,4);path(`M-128 ${120+br}C-112 190 -96 250 -92 345`,null,rimL,3);
    path('M-40 40 L-6 96 L0 340 L8 96 L40 40',null,c.shirt2,7);
    limb(0,-5,0,42,46,54,c.shade);
    head(t,o,c,br,rimR,rimL);
    for(const d of[-1,1]){ let tg=(d<0?o.lh:o.rh)||[d*152,352+br];const hs=o.hold&&o.hold.side===d;if(hs)tg=[tg[0]+d*40,tg[1]+44];const curl=(d<0?o.lc:o.rc)??.35;
      const sx=d*104,sy=104+br,j=elbow(sx,sy,tg[0],tg[1],d);
      limb(sx,sy,j[0],j[1],64,48,c.shirt2);limb(j[0],j[1],j[2],j[3],48,30,c.shirt2);
      line([[sx+d*26,sy],[j[0]+d*20,j[1]]],d>0?rimR:rimL,3);line([[j[0]+d*20,j[1]],[j[2]+d*13,j[3]]],d>0?rimR:rimL,3);
      const an=Math.atan2(j[3]-j[1],j[2]-j[0]);
      if(hs)at(j[2],j[3],.64,o.hold.rot||0,o.hold.draw);
      hand(j[2],j[3],an,o.hs||.95,d>0?c.skin:c.shade,curl,o.spread??.3)}
  })}
function head(t,o,c,br,rimR,rimL){
  const fear=o.fear||0,smile=o.smile||0,mouth=o.mouth||0,who=o.who||'mason',turn=o.turn||0,lk=o.look||[0,0];
  at(turn*5,br*.5,1,o.tilt||0,()=>{
    if(who==='claire')at(-52,-132,1,(o.sway??Math.sin(t*2.3)*.09),()=>path('M0 0 C-58 6 -62 70 -48 140 C-30 96 -30 56 8 26Z',c.hair));
    for(const d of[-1,1])ell(d*70-turn*6,-62,12,20,d>0?c.skin:c.shade);
    const shape=who==='claire'?'M0 26 C-34 24 -64 -14 -66 -64 C-70 -130 -38 -160 2 -160 C46 -160 72 -126 68 -64 C64 -14 36 26 0 26Z':'M0 32 C-24 32 -46 20 -60 -10 C-70 -34 -68 -44 -68 -66 C-72 -132 -40 -162 2 -162 C46 -162 72 -128 70 -66 C70 -44 70 -34 60 -10 C46 20 24 32 0 32Z';
    path(shape,c.skin);
    x.save();x.clip(new Path2D(shape));
    const g=x.createLinearGradient(-72,0,76,0);g.addColorStop(0,'rgba(8,10,20,.82)');g.addColorStop(.55,'rgba(10,6,4,.28)');g.addColorStop(1,'rgba(255,170,90,.3)');x.fillStyle=g;x.fillRect(-90,-180,180,230);
    if(who==='mason'){glow(0,6,66,'15,10,8',.6);for(let i=0;i<90;i++)ell((hash(i)-.5)*104,-14+hash(i*3)*42,1.1,1.1,'rgba(8,5,4,.55)')}
    x.restore();
    path('M68 -66 C70 -44 70 -34 60 -10 C46 20 24 32 0 32',null,rimR,3);
    x.save();x.translate(turn*15,0);
    const bl=blink(t,who==='claire'?1:0),op=clamp((1-bl)*(1+fear*.75-smile*.28),.08,1.8);
    for(const d of[-1,1]){const ex=d*26,ey=-64;
      ell(ex,ey,18,13+fear*4,'rgba(20,10,8,.42)');
      const lid=`M${ex-14} ${ey}C${ex-7} ${ey-9*op} ${ex+7} ${ey-9*op} ${ex+14} ${ey}C${ex+7} ${ey+6*op} ${ex-7} ${ey+6*op} ${ex-14} ${ey}Z`;
      path(lid,'#d9d0c3');x.save();x.clip(new Path2D(lid));const ix=ex+lk[0]*6+noise(t*8+d)*fear*1.6,iy=ey+lk[1]*4;
      ell(ix,iy,6.4,6.4,'#3a2314');ell(ix,iy,3.4-fear*1.6,3.4-fear*1.6,'#050302');ell(ix+2,iy-2.4,1.6,1.6,'#fff');x.restore();
      path(`M${ex-15} ${ey}C${ex-7} ${ey-10*op} ${ex+7} ${ey-10*op} ${ex+15} ${ey}`,null,'#190e09',3.2);
      line([[ex-d*14,-82-fear*13+smile*1],[ex+d*3,-86-fear*7],[ex+d*17,-81-fear*2]],c.hair,6)}
    path('M2 -60 C0 -44 -6 -34 -8 -28 C-2 -23 6 -23 11 -27',null,'rgba(30,16,10,.75)',3.4);
    const mw=19+smile*9-mouth*2,mh=mouth*17+fear*7,my=-6,cy=my-smile*7;
    const m=`M${-mw} ${cy}Q0 ${my-mh*.35+smile*4} ${mw} ${cy}Q0 ${my+mh*1.55+smile*10} ${-mw} ${cy}Z`;
    path(m,'#130605','#4a241c',3);
    if(mh>6||smile>.5){x.save();x.clip(new Path2D(m));rect(-mw,my-mh*.35-3,mw*2,7,'#d8cdbb');ell(0,my+mh*.8,mw*.6,mh*.3,'#6e2c2a');x.restore()}
    x.restore();
    if(who==='mason'){path('M-72 -74 C-84 -150 -40 -182 6 -178 C56 -178 84 -144 72 -70 C62 -108 52 -122 34 -128 L40 -108 C24 -124 6 -126 -6 -116 L-4 -130 C-24 -112 -42 -112 -52 -104 C-64 -96 -68 -86 -72 -74Z',c.hair);
      path('M6 -178 C56 -178 84 -144 72 -70',null,rimR,3)}
    else{path('M-70 -54 C-86 -150 -40 -180 2 -178 C52 -178 86 -146 70 -54 C66 -104 52 -124 26 -132 C6 -108 -28 -100 -52 -104 C-62 -92 -68 -74 -70 -54Z',c.hair);path('M2 -178 C52 -178 86 -146 70 -54',null,rimR,3)}
    if(o.phones){const off=o.phonesOff||0;at(0,off*210,1,off*.5,()=>{path('M-78 -66 C-86 -200 86 -200 78 -66',null,'#3a3f48',13);for(const d of[-1,1]){ell(d*78,-60,19,32,'#22262d');ell(d*82,-60,9,22,'#474d58')}path('M95 -60 C98 -30 96 -20 90 0',null,'#22262d',5)})}
    if(fear>.55)for(let i=0;i<3;i++){const u=(t*.55+i*.37)%1,px=[-50,48,34][i];fade(Math.sin(u*Math.PI)*.8,()=>ell(px,-118+u*86,3,5,'#bcd8e8'))}
  })}

/* side view, walking; (a,b) = ground between the feet; o.walk = phase */
function walker(t,a,b,s,o={}){const c=LOOK.claire,p=o.walk??null,bob=p===null?0:-Math.abs(Math.sin(p))*9;
  ell(a,b+4,70*s,10*s,'rgba(0,0,0,.6)');
  at(a,b,s,0,()=>{const hip=-190+bob;
    const leg=(ph,col)=>{const fx=p===null?(ph?22:-22):Math.cos(p+ph)*66,fy=p===null?0:-Math.max(0,-Math.sin(p+ph))*42;const j=ik(0,hip,fx,fy,100,100,-1);limb(0,hip,j[0],j[1],44,30,col);limb(j[0],j[1],j[2],j[3],30,20,col);ell(j[2]+12,j[3]-4,24,10,'#08090b')};
    const arm=(ex,ey,col)=>{const sh=[2,hip-105],j=ik(sh[0],sh[1],ex,ey,66,62,1);limb(sh[0],sh[1],j[0],j[1],28,20,col);limb(j[0],j[1],j[2],j[3],20,13,col);return j};
    const sw=p===null?0:Math.cos(p)*34;
    arm(-8+sw,hip-6,'#120c0f');leg(Math.PI,'#0d0f14');leg(0,c.pants);
    path(`M-36 ${hip+6}C-48 ${hip-70} -34 ${hip-134} 2 ${hip-142}C38 ${hip-136} 40 ${hip-80} 30 ${hip+6}Z`,c.shirt);
    path(`M2 ${hip-142}C38 ${hip-136} 40 ${hip-80} 30 ${hip+6}`,null,'rgba(165,200,230,.55)',3);
    at(-42,hip-30+(p===null?0:Math.sin(p*2)*6),1,p===null?0:Math.sin(p)*.12,()=>{rect(-40,-26,66,56,'#66201c');rect(-12,-14,14,32,'#e2d5cc');rect(-21,-5,32,14,'#e2d5cc')});
    at(8,hip-172,1,o.tilt||0,()=>{
      at(-22,-10,1,(p===null?0:Math.sin(p*2-1)*.22),()=>path('M0 -10C-40 -6 -44 40 -30 82C-16 50 -18 26 6 14Z',c.hair));
      path('M-30 -4C-32 -42 24 -48 30 -10L42 6L30 10L30 20C22 34 -4 34 -16 24C-28 18 -30 8 -30 -4Z',c.skin);
      path('M-34 6C-48 -46 30 -60 34 -16C14 -30 -4 -22 -8 6C-16 18 -28 18 -34 6Z',c.hair);
      ell(17,-6,4,3.4*(1-blink(t,1)),'#0a0605');line([[8,-15],[25,-17]],c.hair,3.5);
      ell(29,17,6,1.5+(o.mouth||0)*7,'#1a0807');path('M30 -12L42 6L30 10L30 20',null,'rgba(200,225,250,.6)',2.4)});
    const j=arm(o.hx??78,o.hy??(hip-52),'#2f1e24');ell(j[2]+4,j[3],11,9,c.skin);
    if(!o.noLight)rect(j[2]+4,j[3]-7,38,15,'#3a414b');
    if(o.radio){const q=arm(50,hip-138,'#2f1e24');rect(q[2]-7,q[3]-36,16,46,'#4a5462');line([[q[2]+4,q[3]-36],[q[2]+4,q[3]-56]],'#4a5462',3);ell(q[2],q[3],11,9,c.skin)}
  })}
function beam(ax,ay,ang,len,spread,al){if(al<=0)return;const g=x.createRadialGradient(ax,ay,0,ax,ay,len);g.addColorStop(0,`rgba(240,244,220,${al})`);g.addColorStop(.7,`rgba(215,228,215,${al*.4})`);g.addColorStop(1,'rgba(215,228,215,0)');
  x.fillStyle=g;x.beginPath();x.moveTo(ax,ay);x.arc(ax,ay,len,ang-spread,ang+spread);x.closePath();x.fill();glow(ax,ay,46,'255,255,235',al)}

/* ---------- the creature ---------- */
function maw(t,open,a,b,s,o={}){
  x.save();x.translate(a+noise(t*23)*4*open,b+noise(t*19+7)*4*open);x.scale(s,s);
  const w=150+open*90,h=18+open*300;
  if(!o.bare){path(`M${-w-120} -90C${-w-90} -330 ${w+90} -330 ${w+120} -90C${w+150} 150 ${w*.6} ${h+120} 0 ${h+140}C${-w*.6} ${h+120} ${-w-150} 150 ${-w-120} -90Z`,'#0c0f0e');
    glow(-190,-160,260,'120,150,140',.18);
    for(const d of[-1,1])for(let i=0;i<4;i++)path(`M${d*(w+20)} ${-150+i*70}q${d*40} ${20+i*4} ${d*8} ${80}`,null,'rgba(90,110,100,.28)',5);
    eyes(0,-200-open*20,20,1,(.8-open*.35)*(1-blink(t,3)))}
  const top=-70-open*55,bot=top+h*1.35;
  const m=`M${-w} ${top+20}C${-w*.4} ${top-40-open*30} ${w*.4} ${top-40-open*30} ${w} ${top+20}C${w*.86} ${bot} ${-w*.86} ${bot} ${-w} ${top+20}Z`;
  path(m,'#1a0305');x.save();x.clip(new Path2D(m));
  glow(0,(top+bot)/2,w*.8,'130,10,20',.75);
  for(let i=5;i>0;i--)ell(0,(top+bot)/2+10+(5-i)*3,w*.07*i,h*.075*i,`rgba(${10+i*9},0,${2+i},${.85})`);
  ell(0,bot-h*.28,w*.42,h*.16+Math.sin(t*8)*6*open,'#4c0e14');line([[0,bot-h*.42],[Math.sin(t*6)*14,bot-h*.16]],'#2c060a',5);
  for(let i=0;i<15;i++){const u=i/14,a2=-w+u*2*w,l=(18+hash(i)*44)*(.5+open),yt=top+10-Math.sin(u*Math.PI)*48;
    path(`M${a2-13} ${yt-18}L${a2+noise(i)*6} ${yt+l}L${a2+13} ${yt-18}Z`,'#cfc8a8');
    const yb=top+20+Math.sin(u*Math.PI)*(bot-top-48)*.78;path(`M${a2*.9-11} ${yb+20}L${a2*.9+noise(i+30)*6} ${yb-l*.8}L${a2*.9+11} ${yb+20}Z`,'#bcb397')}
  for(let i=0;i<5;i++){const a2=-w*.66+i*w*.33,sag=Math.sin(t*3+i)*9;path(`M${a2} ${top}Q${a2+sag*2} ${top+h*.6} ${a2+sag} ${top+h*1.02}`,null,'rgba(220,232,222,.24)',3)}
  x.restore();path(m,null,'#4a2a27',10);x.restore()}
/* full body; (a,b)=ground. rise 0 = crouched, 1 = towering */
function creature(t,a,b,s,o={}){const r=o.rise??0,br=Math.sin(t*2.1)*7,col='#060a0b',rim='rgba(160,195,200,.42)';
  at(a,b,s,0,()=>{const hipY=-110-r*120,chY=-220-r*200+br,chX=-20-r*30,hx=chX-46+(o.headX||0),hy=chY-72-r*30+(o.headY||0);
    for(const d of[1,-1]){const j=ik(d*46,hipY,d*96+10,0,130+r*30,130+r*30,d);limb(d*46,hipY,j[0],j[1],54,28,col);limb(j[0],j[1],j[2],j[3],28,14,col);for(let i=0;i<3;i++)line([[j[2],j[3]],[j[2]+d*(18+i*13),6+i*2]],col,7)}
    path(`M50 ${hipY+10}C110 ${chY+40} 70 ${chY-70} ${chX} ${chY-48}C${chX-70} ${chY-20} ${chX-40} ${chY+90} -40 ${hipY+10}Z`,col);
    path(`M50 ${hipY+10}C110 ${chY+40} 70 ${chY-70} ${chX} ${chY-48}`,null,rim,4);
    for(let i=0;i<5;i++)path(`M${chX-34+i*6} ${chY+i*24}q40 ${14} ${78-i*7} ${-6}`,null,'rgba(120,150,150,.2)',5);
    for(let i=0;i<8;i++){const u=i/7,px=mix(chX+22,62,u),py=mix(chY-52,hipY-18,u)-Math.sin(u*Math.PI)*16;line([[px,py],[px+22,py-24]],col,8)}
    for(const d of[-1,1]){const tg=(d<0?o.lh:o.rh)||[d*150-20+noise(t+d*5)*14,-20+noise(t*1.3+d)*10],sx=chX+d*52,sy=chY-8,j=ik(sx,sy,tg[0],tg[1],190,200,-d);
      limb(sx,sy,j[0],j[1],34,17,col);limb(j[0],j[1],j[2],j[3],17,9,col);line([[sx,sy-13],[j[0],j[1]-8]],rim,2.5);
      const an=Math.atan2(j[3]-j[1],j[2]-j[0]);for(let i=0;i<4;i++){const q=an+(i-1.5)*.34,m=[j[2]+Math.cos(q)*44,j[3]+Math.sin(q)*44];line([[j[2],j[3]],m,[m[0]+Math.cos(q+d*.55)*38,m[1]+Math.sin(q+d*.55)*38]],col,7)}}
    line([[chX,chY-36],[hx+12,hy+34]],col,40);
    at(hx,hy,1,(o.tilt||0)+noise(t*5)*.07,()=>{ell(0,0,48,66,col);path('M-40 -38C-20 -74 32 -72 46 -24',null,rim,4);
      const m=o.mouth||0;ell(-2,28,24+m*10,5+m*30,'#2a0508');for(let i=0;i<7;i++){const u=-20+i*6.6;line([[u,24-m*24],[u,30-m*20]],'#c9c2a4',2.4);line([[u,32+m*26],[u,28+m*20]],'#bcb397',2.4)}
      eyes(0,-14,8,1,1-blink(t,4))})})}
function claws(t,a,b,s,dir,curl){at(a,b,s,0,()=>{x.scale(dir,1);for(let i=0;i<4;i++){const y=i*34,j=ik(-90,y+30,40+curl*30-i*4,y,80,76,-1);limb(-90,y+30,j[0],j[1],22,16,'#05090a');limb(j[0],j[1],j[2],j[3],16,9,'#05090a');
    path(`M${j[2]} ${j[3]-5}q${30*curl+8} ${2} ${28*curl+6} ${24*curl}q${-12} ${-12} ${-30*curl-8} ${-12*curl}Z`,'#9a9680');line([[j[0],j[1]-8],[j[2],j[3]-4]],'rgba(160,195,200,.35)',2)}})}
/* a mouth alone in the dark, learning to be human (u: 0 wrong -> 1 perfect) */
function learningMouth(t,u){rect(-200,-200,W+400,H+400,'#030404');glow(640,380,480,'120,70,60',.2+u*.18);
  const tw=(1-u),open=clamp(env(t)*6)*.9+tw*.25*Math.abs(Math.sin(t*14)),w=mix(380,210,u),h=20+open*130;
  at(640+noise(t*30)*tw*10,370,1,noise(t*9)*tw*.09,()=>{
    const up=`M${-w} 0C${-w*.55} ${-70-tw*30} ${-w*.18} ${-74} 0 -48C${w*.18} -74 ${w*.55} ${-70+tw*40} ${w} 0`;
    const m=`${up}C${w*.5} ${h*1.5} ${-w*.5} ${h*1.5} ${-w} 0Z`;
    path(m,'#160304');x.save();x.clip(new Path2D(m));const n=Math.round(mix(23,10,u));
    for(let i=0;i<n;i++){const a=-w*.9+i*(w*1.8/(n-1)),l=mix(30+hash(i)*60,32,u),pt=mix(0,w*1.6/n*.42,u);path(`M${a-w*.8/n} -60L${a-pt} ${-48+l}L${a+pt} ${-48+l}L${a+w*.8/n} -60Z`,u>.7?'#d8d0c0':'#bdb595')}
    ell(0,h*.95,w*.55,h*.4,'#5c1a1c');x.restore();
    path(up,null,`rgb(${mix(70,150,u)},${mix(45,80,u)},${mix(40,72,u)})`,mix(12,34,u));
    path(`M${-w} 0C${-w*.5} ${h*1.5} ${w*.5} ${h*1.5} ${w} 0`,null,`rgb(${mix(70,160,u)},${mix(45,86,u)},${mix(40,76,u)})`,mix(12,42,u))})}
