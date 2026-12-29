// Jointed shadow puppets. Units are metres, feet at y=0, up is negative.
// Bone angles: 0 = hanging straight down, positive = towards +x.
const bone=(p,a,l)=>[p[0]+Math.sin(a)*l,p[1]+Math.cos(a)*l];
function limb(c,pts,ws){for(let i=0;i<pts.length;i++){const[x,y]=pts[i],r=ws[i];c.beginPath();c.arc(x,y,r,0,7);c.fill();
 if(i){const[a,b]=pts[i-1],q=ws[i-1],d=Math.hypot(x-a,y-b)||1,nx=-(y-b)/d,ny=(x-a)/d;c.beginPath();c.moveTo(a+nx*q,b+ny*q);c.lineTo(x+nx*r,y+ny*r);c.lineTo(x-nx*r,y-ny*r);c.lineTo(a-nx*q,b-ny*q);c.fill()}}}
function ik(p,t,l1,l2,b){let dx=t[0]-p[0],dy=t[1]-p[1],d=clamp(Math.hypot(dx,dy),Math.abs(l1-l2)+.02,l1+l2-.01);const a=Math.atan2(dx,dy),k=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1)),a1=a+b*k;
 const e=bone(p,a1,l1),s=d/(Math.hypot(dx,dy)||1);return[a1,Math.atan2(p[0]+dx*s-e[0],p[1]+dy*s-e[1])]}

// ---- lantern: hollow glass so the flame burns through. Reports flame position to the shader.
function lantern(c,h,ang,on,S,t,sc=1){c.save();c.translate(h[0],h[1]);c.rotate(ang);c.scale(sc,sc);
 c.lineWidth=.012;c.beginPath();c.arc(0,.10,.075,Math.PI,0);c.lineTo(.075,.13);c.moveTo(-.075,.10);c.lineTo(-.075,.13);c.moveTo(0,0);c.lineTo(0,.03);c.stroke();
 c.beginPath();c.moveTo(-.035,.085);c.lineTo(.035,.085);c.lineTo(.082,.14);c.lineTo(-.082,.14);c.fill();
 c.fillRect(-.08,.30,.16,.035);c.fillRect(-.07,.13,.012,.18);c.fillRect(.058,.13,.012,.18);c.fillRect(-.004,.13,.006,.05);
 if(on>.02){const f=.8+.2*noise(t*11,3),g=c.createRadialGradient(0,.23,.004,0,.23,.062);
  g.addColorStop(0,`rgba(255,190,110,${clamp(on)})`);g.addColorStop(.4,`rgba(255,95,25,${.75*clamp(on)})`);g.addColorStop(1,'rgba(200,40,5,0)');c.fillStyle=g;c.fillRect(-.058,.14,.116,.16);
  c.fillStyle=`rgba(255,230,180,${clamp(on)})`;c.beginPath();c.moveTo(-.014,.285);c.quadraticCurveTo(-.03,.24,noise(t*9,5)*.012,.285-.105*f*(.4+.6*on));c.quadraticCurveTo(.03,.24,.014,.285);c.fill();c.fillStyle='#000'}
 const m=c.getTransform();if(S)S.lan={x:m.a*0+m.c*.23+m.e,y:m.d*.23+m.f,i:on};c.restore()}

// ---- the traveller
const WALK=.72; // metres per step
function walkPose(dist,run=0){const f=Math.PI*dist/(run?1.35:WALK),A=run?.85:.42,leg=q=>{const s=Math.sin(q),v=Math.cos(q);return[A*s+(run?.18:0),.12+(run?1.55:.72)*Math.pow(Math.max(0,v),1.4)+(run?.25*Math.max(0,-s):0)]};
 const L=leg(f),R=leg(f+Math.PI);return{lh:L[0],lk:L[1],rh:R[0],rk:R[1],bob:run?.09*Math.abs(Math.cos(f)):0,f}}
const STAND={lh:.10,lk:.06,rh:-.10,rk:.04,la:.05,le:.2,ra:.25,re:.5,lean:.03,head:.05,turn:1,neck:0,wind:.12,bob:0,crouch:0};
function human(c,p,t,S){p={...STAND,...p};c.save();c.scale(p.d||1,1);
 const T=.45,hip0=[0,0],J=(a,k)=>{const n=bone(hip0,a,T);return[n,bone(n,a-k,T)]};
 const L=J(p.lh,p.lk),R=J(p.rh,p.rk),hy=p.hipY!=null?-p.hipY:-(Math.max(L[1][1],R[1][1])+.06)-p.bob;c.translate(p.dx||0,hy);
 const foot=(k,a)=>{const g=Math.atan2(a[0]-k[0],a[1]-k[1]);c.save();c.translate(a[0],a[1]);c.rotate(-clamp(g,-1.1,.5)*(g<0?-.75:-.55)*-1);c.beginPath();c.moveTo(-.075,-.10);c.lineTo(.06,-.10);c.quadraticCurveTo(.09,0,.20,.015);c.quadraticCurveTo(.215,.06,.19,.06);c.lineTo(-.08,.06);c.fill();c.restore()};
 const sh=[Math.sin(p.lean)*.56,-Math.cos(p.lean)*.56],arm=(a,e,o)=>{const s=[sh[0]+o,sh[1]+.05],b=bone(s,a,.30),h=bone(b,a+e,.28);limb(c,[s,b,h],[.068,.052,.036]);limb(c,[h,bone(h,a+e,.07)],[.036,.024]);return bone(h,a+e,.05)};
 const hl=arm(p.la,p.le,-.04);
 for(const[k,a]of[L,R]){limb(c,[[0,0],k,a],[.10,.075,.055]);foot(k,a)}
 // coat with a ragged, wind-pulled hem
 const xs=[L[0][0],R[0][0],L[1][0]*.35+L[0][0]*.65,R[1][0]*.35+R[0][0]*.65],fr=Math.max(...xs,.05)+.11,bk=Math.min(...xs,-.05)-.13-p.wind*(1+.35*noise(t*2.7,8)),hem=p.sit?.16:.50;
 c.beginPath();c.moveTo(sh[0]+.05,sh[1]-.13);c.bezierCurveTo(sh[0]+.22,sh[1]-.02,.16+sh[0]*.4,-.2,fr,hem-.03);
 for(let i=1;i<9;i++){const k=i/9;c.lineTo(lerp(fr,bk,k),hem+(i%2?.045:-.01)+k*p.wind*-.25*(1+noise(t*3+k*2,4)))}
 c.lineTo(bk,hem-.05-p.wind*.35);c.bezierCurveTo(-.2,0,sh[0]-.24,sh[1]+.1,sh[0]-.13,sh[1]-.09);c.fill();
 // hood: turn runs 1 (forward) to -1 (looking back)
 const na=p.lean+p.head*.6,n=.13+p.neck;limb(c,[[sh[0],sh[1]-.02],[sh[0]+Math.sin(na)*n,sh[1]-Math.cos(na)*n]],[.10,.075]);
 c.save();c.translate(sh[0]+Math.sin(na)*n,sh[1]-Math.cos(na)*n);c.rotate(p.head);const q=p.turn;c.scale((q<0?-1:1)*Math.max(.62,Math.abs(q)),1);
 c.beginPath();c.moveTo(.08,.09);c.lineTo(.105,.035);c.lineTo(.14,.0);c.lineTo(.125,-.05);c.quadraticCurveTo(.16,-.12,.115,-.17);c.quadraticCurveTo(.05,-.28,-.06,-.275);c.quadraticCurveTo(-.13,-.27,-.245,-.20-.02*noise(t*2,2));c.quadraticCurveTo(-.17,-.13,-.165,-.03);c.quadraticCurveTo(-.17,.07,-.20,.14);c.fill();c.restore();
 const hr=arm(p.ra,p.re,.03);
 if(p.lan!=null)lantern(c,hr,(p.swing||0)*1,p.lan,S,t,p.ls||1);
 c.restore()}

// ---- twigs/trees: one recursive generator, cached as Path2D
function growTree(seed,h,w,depth=6,spread=.55,trunk=1){const r=rng(seed*7919+13),P=new Path2D();
 const seg=(x,y,X,Y,a,b)=>{const d=Math.hypot(X-x,Y-y)||1,nx=-(Y-y)/d,ny=(X-x)/d;P.moveTo(x+nx*a,y+ny*a);P.lineTo(X+nx*b,Y+ny*b);P.lineTo(X-nx*b,Y-ny*b);P.lineTo(x-nx*a,y-ny*a);P.closePath();P.moveTo(X+b,Y);P.arc(X,Y,b,0,Math.PI*2,true)};
 const go=(x,y,a,l,w,d)=>{const n=d==depth?6:4;for(let i=0;i<n;i++){a+=(r()-.5)*(d==depth?.22:.55);a+=(Math.PI-a)*.03;const X=x+Math.sin(a)*l/n,Y=y+Math.cos(a)*l/n,b=w*(1-.42*(i+1)/n);seg(x,y,X,Y,w*(1-.42*i/n),b);x=X;y=Y;
   if(d>0&&i>=(d==depth?2:1)&&r()<.72)go(x,y,a+(r()<.5?-1:1)*(spread+r()*.6),l*(.42+r()*.28),b*.55,d-1-(r()<.3?1:0))}
  if(d>0){go(x,y,a+spread*(.4+r()*.5),l*.62,w*.5,d-1);go(x,y,a-spread*(.4+r()*.5),l*.58,w*.46,d-1)}};
 if(trunk){for(const s of[-1,1,-.4,.5])seg(0,-h*.05,s*w*3.2,h*.012,w*.8,w*.15)}
 go(0,0,Math.PI,h*.5,w,depth);return P}
const TREES=Array.from({length:14},(_,i)=>growTree(i+1,7+hash(i)*3,.17+hash(i+40)*.13,5));
const TWIGS=Array.from({length:10},(_,i)=>growTree(i+60,1.1,.028,3,.5,0));
function tree(c,cam,x,z,i,o={}){place(c,cam,x,gy(x,z)+.05,z);const s=(o.s||1)*(hash(i*3.1)<.5?-1:1);c.transform(s,0,.012*noise((o.t||0)*.5+i,i),o.s||1,0,0);c.fill(TREES[Math.floor(hash(i*5.7)*14)%14])}
const twig=(c,p,a,s,i)=>{if(s<.02)return;c.save();c.translate(p[0],p[1]);c.rotate(Math.PI-a+0);c.scale(s*(i%2?1:-1),s);c.fill(TWIGS[i%10]);c.restore()};

const gy=(x,z)=>.10*noise(x*.35+z*3.1,2)+.05*noise(x*1.1,z);
function ground(c,cam,z,o={}){const s=cam.F/(z-cam.z),dx=(o.dx||.05)*Math.max(1,z/10),half=W*.6/s,a=Math.floor((cam.x-half)/dx),b=Math.ceil((cam.x+half)/dx);place(c,cam,0,0,z);c.beginPath();c.moveTo(a*dx,30);
 for(let i=a;i<=b;i++){const x=i*dx,h=hash(i*1.7+z),cl=clamp(.35+noise(x*.9,z+4)),g=(o.g??.28)*h*h*cl;c.lineTo(x,gy(x,z)+(o.dy||0));if(g>.03){const lean=(h-.5)*.25+.04*noise((o.t||0)+x,1);c.lineTo(x+g*lean+dx*.3,gy(x,z)+(o.dy||0)-g)}}
 c.lineTo(b*dx,30);c.fill()}

// ---- long many-jointed arm + hand, shared by the creature and by the shadow on the wall
function hand(c,w,a,s,sp,cu,t,seed){for(let i=0;i<5;i++){const k=(i-2)/2,b=a+k*sp+.10*noise(t*3+i,seed),l=s*(i==0?.24:.36-.03*Math.abs(k)),cc=cu*(1+.25*noise(t*2.3+i*4,seed+1)),p1=bone(w,b,l),p2=bone(p1,b+cc,l*.85),p3=bone(p2,b+cc*2.1,l*.8);limb(c,[w,p1,p2,p3],[.034*s,.024*s,.018*s,.003*s])}}
function longArm(c,s,A,o){const l=o.l||1,k=o.w||1,e=bone(s,A[0],1.05*l),w=bone(e,A[1],1.15*l);limb(c,[s,e,w],[.062*k,.043*k,.030*k]);
 limb(c,[bone(e,A[0]-2.6,.0),bone(e,A[0],.09*l)],[.05*k,.012*k]);hand(c,w,A[1]+(o.wr||0),(o.h||1)*(.35+.65*Math.min(1,l)),o.sp??.42,o.cu??.25,o.t||0,o.seed||1);return[e,w]}

// ---- the thing among the trees
const CR={hip:1.95,lean:.05,hunch:.15,neck:.1,tilt:0,mouth:0,eyes:0,br:1,sw:.17,fl:[-.16,0],fr:[.18,0],bend:[-1,-1],al:[-.12,.05],ar:[.12,-.02],wl:0,wr:0,sp:.35,cu:.2,arm:1,jaw:0};
const TREEPOSE={...CR,hip:2.05,lean:.03,hunch:.05,neck:.7,tilt:.9,al:[-2.45,-2.95],ar:[2.6,2.85],sp:.5,cu:.12,br:1.15,fl:[-.05,0],fr:[.07,0],sw:.13};
function creature(c,p,t){p={...CR,...p};c.save();c.scale(p.d||1,1);const pel=[p.px||0,-p.hip];
 for(const[f,b,i]of[[p.fl,p.bend[0],-1],[p.fr,p.bend[1],1]]){const h=[pel[0]+i*p.sw*.45,pel[1]],a=ik(h,[f[0],f[1]-.10],1.05,1.08,b),k=bone(h,a[0],1.05),n=bone(k,a[1],1.08);limb(c,[h,k,n],[.095,.052,.034]);
  for(const q of[-.9,.5,1.15,1.5])limb(c,[n,[n[0]+Math.sin(q)*.2,n[1]+.10]],[.032,.008])}
 // spine, ribs
 const s1=bone(pel,Math.PI-p.lean,.5),s2=bone(s1,Math.PI-p.lean-p.hunch,.42),sh=bone(s2,Math.PI-p.lean-p.hunch*2,.28);
 limb(c,[pel,s1,s2,sh],[.10,.072,.135,.115]);limb(c,[[sh[0]-p.sw,sh[1]+.04],sh,[sh[0]+p.sw,sh[1]+.04]],[.055,.09,.055]);
 const ribs=Math.PI-p.lean-p.hunch;for(let i=0;i<4;i++){const q=bone(s1,ribs,.12+i*.1);for(const g of[-1,1])limb(c,[q,bone(q,ribs+g*1.9,.13+.02*i)],[.03,.012])}
 const S1=[sh[0]-p.sw,sh[1]+.05],S2=[sh[0]+p.sw,sh[1]+.05];
 const[e1,w1]=longArm(c,S1,p.al,{l:p.arm,wr:p.wl,sp:p.sp,cu:-p.cu,t,seed:3}),[e2,w2]=longArm(c,S2,p.ar,{l:p.arm,wr:p.wr,sp:p.sp,cu:p.cu,t,seed:7});
 const na=Math.PI-p.lean-p.hunch*2-p.neck,n1=bone(sh,na,.24),hd=bone(n1,na-p.neck*.4,.24);limb(c,[sh,n1,hd],[.065,.038,.045]);
 // branches growing out of it
 const b=p.br;twig(c,S1,Math.PI+.55,b*.95,1);twig(c,S2,Math.PI-.5,b*1.05,2);twig(c,s2,Math.PI+.9,b*.7,3);twig(c,s2,Math.PI-1,b*.6,4);twig(c,e1,p.al[0]+.5,b*.5,5);twig(c,e2,p.ar[0]-.5,b*.55,6);
 // head: eyes and mouth are holes the backlight shines through
 c.translate(hd[0],hd[1]);c.rotate(p.tilt);c.beginPath();c.moveTo(-.10,.02);c.bezierCurveTo(-.17,-.12,-.13,-.36,.0,-.37);c.bezierCurveTo(.13,-.36,.17,-.12,.10,.02);c.lineTo(.065,.10+p.mouth*.13);c.quadraticCurveTo(0,.16+p.mouth*.16,-.065,.10+p.mouth*.13);c.fill();
 twig(c,[-.07,-.31],Math.PI+.45,b*.62,7);twig(c,[.07,-.31],Math.PI-.4,b*.66,8);
 if(p.eyes>0||p.mouth>0){c.globalCompositeOperation='destination-out';for(const g of[-1,1]){c.beginPath();c.ellipse(g*.058,-.18,.024*p.eyes,.032*p.eyes,g*.3,0,7);c.fill()}
  if(p.mouth>.02){c.beginPath();c.ellipse(0,.045+p.mouth*.05,.03+.018*p.mouth,.085*p.mouth,0,0,7);c.fill()}
  c.globalCompositeOperation='source-over';if(p.glow){c.fillStyle=`rgba(255,70,20,${p.glow})`;for(const g of[-1,1]){c.beginPath();c.ellipse(g*.058,-.18,.018,.024,0,0,7);c.fill()}c.fillStyle='#000'}}
 c.restore()}

// ---- close-up bust, jointed at jaw and neck. Unit = one head height.
function bust(c,o,t){const tr=o.tremble*.006;c.translate(noise(t*13,1)*tr,noise(t*15,2)*tr+o.breath*.012);
 c.beginPath();c.moveTo(-.30,.25);c.bezierCurveTo(-.55,.55,-.95,.58,-1.25,.80);c.bezierCurveTo(-1.5,1.0,-1.55,1.6,-1.6,2.4);c.lineTo(1.0,2.4);c.bezierCurveTo(.85,1.4,.72,.98,.48,.80);c.bezierCurveTo(.3,.68,.2,.6,.13,.42);c.fill();
 c.save();c.translate(-.05,.35);c.rotate(o.nod);c.translate(.05,-.35);
 // jaw
 c.save();c.translate(.02,.12);c.rotate(o.jaw);c.translate(-.02,-.12);c.beginPath();c.moveTo(0,.05);c.lineTo(.30,.185);c.quadraticCurveTo(.365,.185,.375,.215);c.quadraticCurveTo(.372,.25,.345,.265);c.quadraticCurveTo(.375,.30,.365,.345);c.quadraticCurveTo(.33,.395,.25,.40);c.quadraticCurveTo(.1,.44,-.05,.62);c.lineTo(-.2,.3);c.fill();c.restore();
 // skull profile + hood
 c.beginPath();c.moveTo(.10,.20);c.lineTo(.345,.178);c.quadraticCurveTo(.395,.17,.385,.145);c.quadraticCurveTo(.375,.115,.368,.095);c.quadraticCurveTo(.45,.095,.452,.055);c.quadraticCurveTo(.44,.02,.375,-.085);c.quadraticCurveTo(.345,-.12,.362,-.165);c.quadraticCurveTo(.375,-.22,.355,-.27);
 c.lineTo(.385,-.275);c.quadraticCurveTo(.455,-.42,.33,-.55);c.bezierCurveTo(.12,-.70,-.18,-.70,-.36,-.60);c.quadraticCurveTo(-.50,-.55,-.70,-.40);c.bezierCurveTo(-.55,-.30,-.52,-.12,-.50,.05);c.bezierCurveTo(-.48,.30,-.62,.48,-.75,.62);c.lineTo(.0,.72);c.quadraticCurveTo(.16,.55,.13,.35);c.fill();
 // lashes + wet eye
 c.lineWidth=.007;c.beginPath();c.moveTo(.345,-.085);c.lineTo(.392,-.10-.02*o.eye);c.stroke();
 if(o.eye>.02){c.fillStyle=`rgba(150,120,95,${.5*o.glint})`;c.beginPath();c.ellipse(.333,-.070,.006,.013*o.eye,.2,0,7);c.fill();c.fillStyle='#000'}
 c.restore()}
