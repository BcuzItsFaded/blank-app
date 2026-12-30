// DON'T LOOK UNDER THE BED — vertical, silent, no text. Painted characters lit by the moon and a phone.
DURATION=90;CUT={A:0,B:4,C:10,D:14.5,E:20,F:23.4,G:27,H:30,I:34,J:36.6,K:40,L:42.4,M:55,N:61,O:65,P:69,Q:74.4,R:78,S:81.2,T:84};
const MOON=[.50,.66,.92],GLOW=[.72,.88,1],SKIN='#d9a184',PALE='#c3cad0',COAL='#14161c',CEIL=-4.2;
const P3=(cam,x,y,z)=>screen(cam,x,y,z),idt=c=>c.setTransform(1,0,0,1,0,0);
const poly=(c,pts,f)=>{idt(c);c.fillStyle=f;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fill()};
// fade everything drawn so far on this layer as one piece
const fadeAll=(c,a)=>{if(a>=1)return;c.save();idt(c);c.globalAlpha=Math.max(0,a);c.globalCompositeOperation='destination-in';c.fillStyle='#000';c.fillRect(0,0,W,H);c.restore()};
const quad=(c,cam,a,f)=>poly(c,a.map(q=>P3(cam,...q)),f);
const at=(c,cam,x,y,z,k=1)=>{place(c,cam,x,y,z);c.scale(k,k)};
const paint=(draw,o={})=>({lit:1,gain:1.5,rim:.35,...o,draw});
const el=(c,x,y,a,b,r=0)=>{c.beginPath();c.ellipse(x,y,Math.max(.0001,a),Math.max(.0001,b),r,0,7);c.fill()};
// close-up space: 1 unit = frame width, centre 0,0
const ui=(c,k=1,x=0,y=0,r=0)=>{c.setTransform(W*k,0,0,W*k,W/2,H/2);c.translate(x,y);c.rotate(r)};

// ================= faces =================
// head is 2 units tall, centred. yaw/pitch slide the features; black = eyes gone; smile stretches past what a face allows
const FACE={skin:SKIN,hair:'#2a1c18',style:'short',yaw:0,pitch:0,lid:1,look:[0,0],brow:0,open:0,smile:0,frown:.2,black:0,gaunt:0,back:0,shade:.45};
function hairBack(c,o){if(o.style==='long'){c.fillStyle=o.hair;c.beginPath();c.moveTo(-.2,-1.12);c.bezierCurveTo(-1.25,-1.1,-1.05,.3,-1.2,2.5);for(let i=0;i<=12;i++)c.lineTo(-1.2+i*.2,2.5+(i%2?.35:-.1)*(.6+hash(i)));c.bezierCurveTo(1.05,.3,1.25,-1.1,.2,-1.12);c.fill()}
 if(o.style==='bun'){c.fillStyle=o.hair;el(c,.1,-1.2,.38,.34)}}
function face(c,o,t){o={...FACE,...o};const fx=o.yaw*.34,fy=o.pitch*.24;
 hairBack(c,o);c.fillStyle=o.skin;if(o.style!=='long')for(const s of[-1,1])el(c,s*.80-fx*.35,.08,.13,.2);
 c.beginPath();c.moveTo(0,-1);c.bezierCurveTo(.75,-1,.86,-.35,.78,.15);c.bezierCurveTo(.74,.62,.36,1.0+.05*o.open,0,1.0+.12*o.open);c.bezierCurveTo(-.36,1.0+.05*o.open,-.74,.62,-.78,.15);c.bezierCurveTo(-.86,-.35,-.75,-1,0,-1);c.fill();
 if(o.back){c.fillStyle=o.hair;c.beginPath();c.ellipse(0,-.1,.86,1.0,0,0,7);c.fill();return}
 c.save();c.beginPath();c.moveTo(0,-1);c.bezierCurveTo(.75,-1,.86,-.35,.78,.15);c.bezierCurveTo(.74,.62,.36,1,0,1+.12*o.open);c.bezierCurveTo(-.36,1,-.74,.62,-.78,.15);c.bezierCurveTo(-.86,-.35,-.75,-1,0,-1);c.clip();
 let g=c.createLinearGradient(-.8,0,.9,.2);g.addColorStop(0,'rgba(10,14,30,0)');g.addColorStop(.5,'rgba(10,14,30,.08)');g.addColorStop(1,`rgba(8,10,24,${o.shade+.25})`);c.fillStyle=g;c.fillRect(-1,-1.1,2,2.4);
 for(const s of[-1,1]){g=c.createRadialGradient(s*.33+fx,-.04+fy,.02,s*.33+fx,-.04+fy,.34);g.addColorStop(0,`rgba(16,10,26,${.32+.6*o.gaunt})`);g.addColorStop(1,'rgba(16,10,26,0)');c.fillStyle=g;c.fillRect(-1,-1,2,2);
  if(o.gaunt>0){g=c.createRadialGradient(s*.56+fx,.42+fy,.02,s*.56+fx,.42+fy,.3);g.addColorStop(0,`rgba(16,14,30,${.55*o.gaunt})`);g.addColorStop(1,'rgba(16,14,30,0)');c.fillStyle=g;c.fillRect(-1,-1,2,2)}}
 // nose
 c.strokeStyle='rgba(40,18,22,.55)';c.lineWidth=.035;c.beginPath();c.moveTo(fx*1.25+.05,.02+fy);c.quadraticCurveTo(fx*1.5+.13,.22+fy,fx*1.5+.09,.30+fy);c.quadraticCurveTo(fx*1.4,.35+fy,fx*1.35-.07,.30+fy);c.stroke();
 // eyes
 for(const s of[-1,1]){const x=s*.33+fx,y=-.02+fy,rx=.19*(1-.25*Math.max(0,s*o.yaw)),ry=Math.max(.012,.115*o.lid);
  c.save();c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.clip();c.fillStyle='#f2f1ec';c.fillRect(x-.3,y-.3,.6,.6);
  const ix=x+o.look[0]*.1,iy=y+o.look[1]*.07;c.fillStyle='#4a3224';el(c,ix,iy,.085,.085);c.fillStyle='#050506';el(c,ix,iy,.045,.045);c.fillStyle='#fff';el(c,ix-.03,iy-.03,.017,.017);
  c.fillStyle='rgba(20,12,24,.35)';c.fillRect(x-.3,y-ry,.6,ry*.5);
  if(o.black>0){c.fillStyle=`rgba(2,2,4,1)`;el(c,ix+(x-ix)*o.black,iy+(y-iy)*o.black,.05+.3*o.black,.05+.3*o.black);if(o.black>.6){c.fillStyle='rgba(190,210,235,.55)';el(c,x-.05,y-.04,.018,.018)}}c.restore();
  c.strokeStyle='#1a1014';c.lineWidth=.035;c.beginPath();c.ellipse(x,y,rx,ry,0,Math.PI*1.03,Math.PI*1.97);c.stroke();
  if(o.black>.3){c.strokeStyle=`rgba(20,14,34,${.6*o.black})`;c.lineWidth=.016;for(let i=0;i<4;i++){const a=.5+i*.55;c.beginPath();c.moveTo(x+Math.cos(a)*rx,y+Math.sin(a)*ry);c.lineTo(x+Math.cos(a)*rx*1.4+.03*hash(i),y+ry+.1+.1*hash(i+3));c.lineTo(x+Math.cos(a)*rx*1.3,y+ry+.2+.15*hash(i+6));c.stroke()}}
  if(!(o.gaunt>.6)){c.strokeStyle=o.hair;c.lineWidth=.065;c.lineCap='round';const by=y-.24-.06*Math.max(0,o.lid-1)-.05*Math.abs(o.brow);c.beginPath();c.moveTo(x-s*.17,by-.10*o.brow);c.quadraticCurveTo(x,by-.06-.02*o.brow,x+s*.19,by+.07*o.brow);c.stroke()}}
 // mouth
 const mx=fx*1.1,my=.60+fy;if(o.smile>.02){const w=.24+.44*o.smile,up=.36*o.smile,dp=.10+.24*o.smile;c.fillStyle='#07060a';c.beginPath();c.moveTo(mx-w,my-up);c.quadraticCurveTo(mx,my+.10,mx+w,my-up);c.quadraticCurveTo(mx,my+.12+dp*2,mx-w,my-up);c.fill();
   c.save();c.clip();c.fillStyle='#d5d2c4';const n=13;for(let i=0;i<n;i++){const u=(i+.5)/n*2-1,yy=my-up*u*u*.95+.04*(1-u*u);c.fillRect(mx+u*w-.8*w/n,yy-.05,1.55*w/n,.10+dp*.38*(1-u*u));}
   for(let i=0;i<n;i++){const u=(i+.5)/n*2-1,yy=my-up*u*u+(.05+dp)*(1-u*u);c.fillRect(mx+u*w-.8*w/n,yy-.02,1.55*w/n,.3)}c.restore();
   c.strokeStyle='rgba(30,16,30,.7)';c.lineWidth=.02;for(const s of[-1,1]){c.beginPath();c.arc(mx+s*(w+.03),my-up,.07,s>0?-1:Math.PI-1,s>0?1.2:Math.PI+1.2);c.stroke()}}
 else if(o.open>.05){c.fillStyle='#16070c';el(c,mx,my+.05*o.open,.15+.03*o.open,.03+.17*o.open);c.fillStyle='rgba(225,220,210,.8)';c.fillRect(mx-.09,my-.12*o.open-.005,.18,.045*Math.min(1,o.open*2))}
 else{c.strokeStyle=o.gaunt>.5?'#4a4a5c':'#6d3230';c.lineWidth=.045;c.beginPath();c.moveTo(mx-.17,my+.05*o.frown);c.quadraticCurveTo(mx,my-.05*o.frown,mx+.17,my+.05*o.frown);c.stroke()}
 c.restore();
 // front hair
 c.fillStyle=o.hair;c.beginPath();
 if(o.style==='long'){for(const s of[-1,1]){c.moveTo(0,-1.1);c.bezierCurveTo(s*.6,-1.12,s*1.02,-.7,s*.98,.1);c.bezierCurveTo(s*1.0,.9,s*1.08,1.5,s*1.05,2.3);c.lineTo(s*.72,2.0);c.bezierCurveTo(s*.80,1.1,s*.70,.7,s*.74,.1);c.bezierCurveTo(s*.72,-.5,s*.35,-.8,0,-.92)}c.fill();
  c.strokeStyle=o.hair;for(let i=0;i<7;i++){const s=i%2?1:-1,x=s*(.50+.05*i);c.lineWidth=.010+.008*hash(i);c.beginPath();c.moveTo(s*.18,-.92);c.bezierCurveTo(s*.5,-.75,x,-.35,x+s*.04+.03*noise(t*1.5+i,3),.25+.6*hash(i+2));c.stroke()}}
 else if(o.style==='short'){c.moveTo(-.86,.0);c.bezierCurveTo(-1.02,-.7,-.7,-1.25,-.1,-1.2);c.lineTo(-.02,-1.32);c.lineTo(.14,-1.2);c.bezierCurveTo(.8,-1.2,1.0,-.65,.86,.0);c.lineTo(.74,-.38);c.lineTo(.52,-.62);c.lineTo(.36,-.44);c.lineTo(.12,-.68);c.lineTo(-.08,-.42);c.lineTo(-.32,-.66);c.lineTo(-.48,-.40);c.lineTo(-.72,-.42);c.fill()}
 else if(o.style==='bun'||o.style==='flat'){c.moveTo(-.84,.05);c.bezierCurveTo(-1,-.8,-.6,-1.16,0,-1.14);c.bezierCurveTo(.6,-1.16,1,-.8,.84,.05);c.bezierCurveTo(.74,-.45,.4,-.62,.1,-.66);c.bezierCurveTo(-.3,-.62,-.74,-.45,-.84,.05);c.fill()}}

// ================= hands, bodies =================
// a = direction the fingers point (0 = down). curl 0 flat .. 1 fist
function handP(c,p,a,s,o={}){const ix=(o.side||1)>0?3:0;const curl=o.curl??.2,sp=o.sp??.2,L=o.long??1;c.fillStyle=o.skin||SKIN;const pm=bone(p,a,s*.42);limb(c,[p,pm],[s*.24,s*.34]);
 for(let i=0;i<4;i++){const k=(i-1.5)/1.5,b=a+k*sp+(o.wig||0)*.12*noise((o.t||0)*4+i*3,5),q=[pm[0]+Math.cos(a)*k*s*.25,pm[1]-Math.sin(a)*k*s*.25],l=s*(.40-.05*Math.abs(k))*L*(o.point&&i!==ix?.35:1),cu=(o.point&&i===ix?0:curl)*(o.side||1);const e1=bone(q,b,l),e2=bone(e1,b+cu*1.1,l*.8),e3=bone(e2,b+cu*2,l*.6);c.fillStyle=o.skin||SKIN;limb(c,[q,e1,e2,e3],[s*.115,s*.10,s*.085,s*.06]);
  if(o.nail&&!(o.point&&i!==ix)){c.fillStyle='#22222c';el(c,e3[0],e3[1],s*.05,s*.05)}}
 c.fillStyle=o.skin||SKIN;const d=o.side||1,tb=[p[0]+Math.cos(a)*d*s*.24,p[1]-Math.sin(a)*d*s*.24],t1=bone(tb,a+d*.85,s*.30),t2=bone(t1,a+d*.45,s*.26*L);limb(c,[tb,t1,t2],[s*.13,s*.11,s*.07])}
// arm from shoulder to a target, with a sleeve
function armP(c,s,h,b,o={}){const l=o.l||.30,[a1,a2]=ik(s,h,l,l*.95,b),e=bone(s,a1,l),w=bone(e,a2,l*.95),k=o.w||1;c.fillStyle=o.skin||SKIN;limb(c,[s,e,w],[.058*k,.046*k,.032*k]);if(o.sleeve){c.fillStyle=o.sleeve;limb(c,[s,bone(s,a1,l*(o.sl||.62))],[.078*k,.07*k])}
 handP(c,w,o.ha??a2,o.hs||.105,{side:b,skin:o.skin,...o.h});return w}
const DAN={skin:SKIN,hair:'#33211c',style:'short'},SHIRT='#a5402f',WOM={skin:PALE,hair:'#0b0c12',style:'long',gaunt:.75,lid:1.05},GOWN='#8d97a3',DEAD={...DAN,skin:'#aab4bd',gaunt:.85,black:1,lid:1.1};
// sitting torso, origin at the hips. f = face, hl/hr = hand targets
function torso(c,o,t){const{lean=0,f={},shirt=SHIRT,skin=SKIN,hl=[-.26,-.08],hr=[.26,-.08],r=.165,br=.006*Math.sin(t*1.9),neck=0}=o;c.save();c.rotate(lean);
 c.fillStyle=shirt;c.beginPath();c.moveTo(-.20,.1);c.quadraticCurveTo(-.17,-.25,-.25,-.50-br);c.quadraticCurveTo(-.15,-.60-br,0,-.60-br);c.quadraticCurveTo(.15,-.60-br,.25,-.50-br);c.quadraticCurveTo(.17,-.25,.20,.1);c.fill();
 c.strokeStyle='rgba(30,8,10,.45)';c.lineWidth=.012;for(const q of[[-.1,-.1,.02,-.32],[.12,-.05,.05,-.25]]){c.beginPath();c.moveTo(q[0],q[1]);c.quadraticCurveTo(q[0]*.4,q[1]-.12,q[2],q[3]);c.stroke()}
 c.fillStyle=skin;limb(c,[[0,-.56-br],[0,-.68-neck-br]],[.075,.062]);c.fillStyle='rgba(20,10,25,.35)';el(c,0,-.63-br,.07,.03);
 const ar={sleeve:shirt,skin};if(!o.front){if(hl)armP(c,[-.22,-.48-br],hl,-1,{...ar,h:o.hlh,ha:o.hla});if(hr)armP(c,[.22,-.48-br],hr,1,{...ar,h:o.hrh,ha:o.hra})}
 c.save();c.translate(o.hx||0,-.80-neck-br+(o.hy||0));c.rotate(o.tilt||0);c.scale(r,r);face(c,f,t);c.restore();
 if(o.front){if(hl)armP(c,[-.22,-.48-br],hl,-1,{...ar,h:o.hlh,ha:o.hla});if(hr)armP(c,[.22,-.48-br],hr,1,{...ar,h:o.hrh,ha:o.hra})}
 c.restore()}

// ================= the thing on the ceiling =================
const TONE=['#0b0d13','#171b25','#737d88','#aab3bb'];
function limbT(c,p,w){for(let i=1;i<p.length;i++){c.fillStyle=TONE[Math.min(3,i)];limb(c,[p[i-1],p[i]],[w[i-1],w[i]])}}
function thingHead(c,p,r,a,o,t){c.save();c.translate(...p);c.rotate(a);c.scale(r,r);face(c,{skin:'#79838d',hair:'#07080c',style:'bald',gaunt:1,black:1,lid:1.7,open:.5+1.3*(o.open||0),smile:o.smile||0,yaw:o.yaw||0,shade:.7},t);c.restore()}
// crawling, side on. origin is on the ceiling; +y hangs down
function crawler(c,t,o){const st=t*1.9,F=(ph,x)=>{const q=((st+ph)%1+1)%1,sw=q<.35?ss(0,.35,q):1-(q-.35)/.65;return[x+.34*(sw-.5)*2,.02+(q<.35?.16*Math.sin(q/.35*Math.PI):0)]};
 const pel=[-.55,.62+.03*Math.sin(st*6)],sh=[.42,.56+.03*Math.cos(st*6)];
 const leg=(s,f,b,l)=>{const[a,q]=ik(s,f,l,l*1.05,b),e=bone(s,a,l),n=bone(e,q,l*1.05);limbT(c,[s,e,n],[.07,.05,.032]);handP(c,n,Math.PI/2,.15,{skin:TONE[3],long:1.5,sp:.45,curl:.15,nail:1,t,wig:1})};
 leg(pel,F(.5,-1.15),1,.62);leg(sh,F(.0,.95),-1,.62);
 c.fillStyle=TONE[0];limb(c,[pel,[-.25,.74],[.1,.72],sh],[.12,.10,.15,.12]);for(let i=0;i<7;i++){c.fillStyle=TONE[1];el(c,lerp(-.5,.38,i/6),.70+.08*Math.sin(i/6*Math.PI),.03,.045)}
 leg(pel,F(0,-.85),1,.62);leg(sh,F(.5,.75),-1,.62);
 limbT(c,[sh,[.62,.74],[.74,.86]],[.06,.05,.045]);thingHead(c,[.82,.98],.155,.35+.25*Math.sin(jerk(t,3)*5)+(o.look||0),{yaw:-.4,open:.2},t)}
// hanging head down from the ceiling, arms opening
function hanger(c,t,k,o={}){const L=lerp(.5,1,k),pel=[0,1.5*L],sh=[.03*Math.sin(t),pel[1]+.95*L];
 for(const s of[-1,1]){const f=[s*.62,.02],[a,q]=ik(pel,f,.95*L+.05,1.0*L+.05,-s),e=bone(pel,a,.95*L+.05),n=bone(e,q,1.0*L+.05);limbT(c,[[pel[0]+s*.06,pel[1]],e,n],[.085,.055,.035]);handP(c,n,s*Math.PI/2,.17,{skin:TONE[3],long:1.3,sp:.5,nail:1})}
 c.fillStyle=TONE[0];limb(c,[pel,[0,pel[1]+.45*L],sh],[.10,.085,.16]);for(let i=0;i<4;i++)for(const s of[-1,1]){c.fillStyle=TONE[1];limb(c,[[0,pel[1]+(.45+.11*i)*L],[s*.15,pel[1]+(.40+.11*i)*L]],[.018,.008])}
 for(const s of[-1,1]){const op=o.arms??1,S=[sh[0]+s*.17,sh[1]-.02],E=[S[0]+s*(.25+.5*op),S[1]+.62*L],n=[E[0]+s*(.05+.05*op),E[1]+.75*L];limbT(c,[S,E,n],[.06,.045,.03]);handP(c,n,s*.15,.19,{skin:TONE[3],long:1.9,sp:.32,curl:.2,side:s,nail:1,t,wig:1})}
 limbT(c,[sh,[0,sh[1]+.2],[0,sh[1]+.32]],[.06,.05,.05]);c.save();c.translate(0,sh[1]+.50);thingHead(c,[0,0],.19,Math.PI+(o.tilt||0),o,t);c.restore()}

// ================= the bedroom (always the same) =================
const BX=.86,BT=-.82,BG=-.46,BF=7.4,BB=9.75;
function room(c,cam,t,o={}){const X=2.15,Z=10,N=3.2;
 quad(c,cam,[[-X,CEIL,Z],[X,CEIL,Z],[X,0,Z],[-X,0,Z]],'#55657c');
 for(let i=0;i<13;i++){const x=-X+i*.34;quad(c,cam,[[x,CEIL,Z],[x+.15,CEIL,Z],[x+.15,-.95,Z],[x,-.95,Z]],'#4b5a71')}
 quad(c,cam,[[-X,-.95,Z],[X,-.95,Z],[X,0,Z],[-X,0,Z]],'#39434f');quad(c,cam,[[-X,-1.0,Z],[X,-1.0,Z],[X,-.93,Z],[-X,-.93,Z]],'#7b8794');
 quad(c,cam,[[-X,CEIL,Z],[-X,CEIL,N],[-X,0,N],[-X,0,Z]],'#333e50');quad(c,cam,[[X,CEIL,Z],[X,CEIL,N],[X,0,N],[X,0,Z]],'#3d495c');
 quad(c,cam,[[-X,CEIL,Z],[X,CEIL,Z],[X,CEIL,N],[-X,CEIL,N]],'#4a5462');for(let i=0;i<7;i++){const z=9.6-i*.95;quad(c,cam,[[-X,CEIL,z],[X,CEIL,z],[X,CEIL,z-.13],[-X,CEIL,z-.13]],'#2c333e')}
 quad(c,cam,[[-X,0,Z],[X,0,Z],[X,0,N],[-X,0,N]],'#5a4c46');for(let i=0;i<=13;i++){const x=-X+i*.33;quad(c,cam,[[x,0,Z],[x+.018,0,Z],[x+.018,0,N],[x,0,N]],'#2a2322')}
 // moonlight lying across the floor
 quad(c,cam,[[-1.9,-.002,8.6],[-1.05,-.002,8.6],[-.75,-.002,6.0],[-1.75,-.002,6.0]],'rgba(170,205,255,.16)');
 // door, right side of the back wall
 quad(c,cam,[[1.12,-2.25,9.98],[1.98,-2.25,9.98],[1.98,0,9.98],[1.12,0,9.98]],'#262d38');
 if(o.door){quad(c,cam,[[1.18,-2.19,9.97],[1.92,-2.19,9.97],[1.92,0,9.97],[1.18,0,9.97]],`rgba(255,214,160,${o.door})`)}
 else{quad(c,cam,[[1.18,-2.19,9.97],[1.92,-2.19,9.97],[1.92,0,9.97],[1.18,0,9.97]],'#4a4244');for(const y of[-2.05,-1.0])quad(c,cam,[[1.28,y,9.96],[1.82,y,9.96],[1.82,y+.85,9.96],[1.28,y+.85,9.96]],'#3b3437');at(c,cam,1.26,-1.02,9.95);c.fillStyle='#c0a470';el(c,0,0,.035,.035)}
 // wall clock
 at(c,cam,.42,-3.0,9.95);c.fillStyle='#1d232c';el(c,0,0,.24,.24);c.fillStyle='#aeb9c4';el(c,0,0,.20,.20);c.strokeStyle='#15181e';c.lineWidth=.02;const s=Math.floor(t)*Math.PI/30;c.beginPath();c.moveTo(0,0);c.lineTo(.06,-.10);c.moveTo(0,0);c.lineTo(-.02,-.16);c.stroke();c.lineWidth=.01;c.beginPath();c.moveTo(0,0);c.lineTo(Math.sin(s)*.17,-Math.cos(s)*.17);c.stroke();
 // bedside table and dead lamp
 at(c,cam,1.38,0,9.0);c.fillStyle='#3a2c2a';c.fillRect(-.24,-.62,.48,.62);c.fillStyle='#51403b';c.fillRect(-.27,-.66,.54,.06);c.fillStyle='#231a1a';c.fillRect(-.18,-.5,.36,.16);c.fillStyle='#2b2f38';c.fillRect(-.02,-.9,.04,.26);c.fillStyle='#6d6a68';c.beginPath();c.moveTo(-.10,-1.18);c.lineTo(.10,-1.18);c.lineTo(.17,-.88);c.lineTo(-.17,-.88);c.fill()}
function windowL(c,cam,t){const q=(a,b,x,y)=>[[a,b,9.97],[x,b,9.97],[x,y,9.97],[a,y,9.97]];quad(c,cam,q(-1.92,-3.35,-.98,-1.45),'#0c0f16');quad(c,cam,q(-1.85,-3.28,-1.05,-1.52),'#31507c');at(c,cam,-1.36,-2.85,9.96);c.fillStyle='#dfeaff';el(c,0,0,.17,.17);
 c.save();c.beginPath();c.rect(-.49,-.43,.8,1.76);c.clip();c.fillStyle='#060a12';c.translate(-.55,1.5);c.rotate(.25+.03*noise(t*.7,1));c.scale(.42,.42);c.fill(TREES[3]);c.restore();
 for(const f of[q(-1.47,-3.28,-1.43,-1.52),q(-1.85,-2.42,-1.05,-2.38),q(-1.97,-1.48,-.93,-1.40)])quad(c,cam,f,'#0c0f16');
 for(const s of[-1,1]){at(c,cam,-1.45+s*.52,-3.45,9.93);c.fillStyle='#141c2b';c.beginPath();c.moveTo(-.12,0);c.lineTo(.12,0);c.quadraticCurveTo(.10+.03*noise(t*.6,s+2),1,.15,2.35);c.lineTo(-.14,2.35);c.quadraticCurveTo(-.08,1,-.12,0);c.fill()}}
function headboard(c,cam){at(c,cam,0,0,BB);c.fillStyle='#33231f';c.beginPath();c.moveTo(-.95,0);c.lineTo(-.95,-1.45);c.quadraticCurveTo(0,-1.95,.95,-1.45);c.lineTo(.95,0);c.fill();c.fillStyle='#49332c';for(let i=0;i<7;i++)c.fillRect(-.84+i*.245,-1.40-.16*Math.cos((i-3)*.5),.19,.9);
 quad(c,cam,[[-BX,BT,BB],[BX,BT,BB],[BX,BT,8.9],[-BX,BT,8.9]],'#8a97a8');at(c,cam,0,BT,9.5);c.fillStyle='#b9c3cf';c.beginPath();c.moveTo(-.52,.02);c.bezierCurveTo(-.62,-.32,-.3,-.30,0,-.27);c.bezierCurveTo(.3,-.30,.62,-.32,.52,.02);c.fill()}
// mattress, blanket and the black gap. knees = lump under the blanket
function bedFront(c,cam,t,o={}){const k=o.knees??1;
 if(!o.over)quad(c,cam,[[-BX,BG-.2,BF+.02],[BX,BG-.2,BF+.02],[BX,0,BF+.02],[-BX,0,BF+.02]],'#020204');
 if(!o.over)quad(c,cam,[[-BX,0,BF+.03],[BX,0,BF+.03],[BX,0,BF],[-BX,0,BF]],'#0a0a0d');
 const top=[[-BX-.03,BT,9.0],[BX+.03,BT,9.0],[BX+.05,BT-.01,BF],[-BX-.05,BT-.01,BF]];quad(c,cam,top,'#46587a');
 if(k>0)for(const s of[-1,1]){at(c,cam,s*.17,BT,8.35);c.fillStyle=s<0?'#526690':'#41527a';c.beginPath();c.moveTo(-.30,.06);c.bezierCurveTo(-.20,-.36*k,.20,-.36*k,.30,.06);c.fill();at(c,cam,s*.17,BT,7.75);c.fillStyle=s<0?'#4b5e86':'#3e4e74';c.beginPath();c.moveTo(-.22,.05);c.bezierCurveTo(-.12,-.18*k,.12,-.18*k,.22,.05);c.fill()}
 quad(c,cam,[[-BX-.03,BT-.015,9.0],[BX+.03,BT-.015,9.0],[BX+.03,BT-.015,8.82],[-BX-.03,BT-.015,8.82]],'#aeb9c7');
 at(c,cam,0,0,BF);const g=c.createLinearGradient(0,BT,0,BG+.1);g.addColorStop(0,'#4d608a');g.addColorStop(1,'#243047');c.fillStyle=g;c.beginPath();c.moveTo(-BX-.05,BT-.01);c.lineTo(BX+.05,BT-.01);for(let i=0;i<=16;i++){const u=1-i/16;c.lineTo((u*2-1)*(BX+.06),BG+.05*Math.sin(i*1.9)+.03*hash(i)+(o.lift||0)*-.1*Math.exp(-Math.pow((u*2-1)*3-(o.lx||0),2)))}c.fill();
 c.strokeStyle='rgba(10,14,28,.5)';c.lineWidth=.014;for(let i=0;i<9;i++){const x=-.75+i*.19;c.beginPath();c.moveTo(x,BT+.02);c.quadraticCurveTo(x+.03*(i%2?1:-1),-.65,x+.015,BG-.03);c.stroke()}
 c.fillStyle='#2b1d1a';for(const s of[-1,1])c.fillRect(s*(BX-.02)-.045,BG-.02,.09,.46)}
const phoneBack=(c,x,y,a,on=1,k=1)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(k,k);c.fillStyle='#10131a';c.beginPath();c.roundRect(-.062,-.12,.124,.24,.02);c.fill();c.fillStyle='#262c38';el(c,-.032,-.085,.014,.014);c.restore()};
const STATE=(cam,o={})=>({cam,room:1,wallZ:10,amb:[.010,.015,.026],emb:GLOW,exp:1.5,rk:.3,...o,light:{x:.14,y:.33,i:.72,c:MOON,...o.light},lan:o.lan||{x:0,y:0,i:0}});
const lanAt=(cam,x,y,z,i)=>{const p=P3(cam,x,y,z);return{x:p[0],y:p[1],i}};
const base=(cam,t,o)=>[paint(c=>room(c,cam,t,o),{rim:0,gain:1.05}),{gain:.8,draw:c=>windowL(c,cam,t)}];
const cam0=(o={})=>({F:2600,x:0,y:-1.9,z:0,hor:.5,...o});
const DS=.2; // where he sits (depth 9.0)
const sit=(c,cam,t,o)=>{at(c,cam,o.x||0,BT-.02,9.0,1.12);torso(c,o,t)};
const scroll=t=>({f:{...DAN,lid:.62,look:[.1*Math.sin(t*.9),.9],pitch:.55,brow:0,frown:.1},hl:[-.05,-.36],hr:[.10,-.33],hla:2.7,hra:3.6,hlh:{curl:.5},hrh:{curl:.35+.25*Math.sin(t*3)},front:1,hy:.03});
const smallPhone=(c,cam,x,y,z,on=1)=>{at(c,cam,x,y,z,1.12);phoneBack(c,0,0,.04,on)};

// ---------- 1. Something beneath
function b1A(t){const cam=cam0({z:lerp(-.6,.5,ss(0,4.2,t)),y:-2.0}),S=STATE(cam,{fade:ss(0,1.3,t),lan:lanAt(cam,.02,-1.42,8.9,.62+.05*noise(t*2))});
 S.layers=[...base(cam,t),paint(c=>{headboard(c,cam);sit(c,cam,t,scroll(t));smallPhone(c,cam,.02,-1.26,8.9)}),paint(c=>bedFront(c,cam,t),{fog:.12,top:.75})];return S}
function b1B(t){const cam=cam0({z:lerp(2.1,2.9,ss(0,5.5,t)),y:-1.05,x:.06}),seen=ss(3.5,3.65,t),out=ss(.4,3.1,t)*(1-ss(3.75,3.88,t)),S=STATE(cam,{lan:lanAt(cam,.02,-1.42,8.9,.55),light:{x:.05,y:.25,i:.62}});
 const o=scroll(t+4),fr=ss(3.95,4.3,t),d={...o,tilt:-.1*seen,f:{...o.f,lid:lerp(.62,1.35,seen),look:mix(o.f.look,[.55,1],seen),pitch:lerp(.55,.5,seen),yaw:.3*seen,brow:.9*seen,open:.35*fr}};
 S.layers=[...base(cam,t),paint(c=>{headboard(c,cam);sit(c,cam,t,d);smallPhone(c,cam,.02,-1.26,8.9)}),paint(c=>bedFront(c,cam,t)),
 paint(c=>{if(out<=0)return;at(c,cam,.42,-.03,BF-.05);c.beginPath();c.rect(-2,-.44,4,1.4);c.clip();const y=lerp(-.40,.10,out);c.fillStyle=PALE;limb(c,[[.10,-.5],[.04,y-.18],[0,y]],[.05,.045,.036]);handP(c,[0,y],-.05+.1*noise(t,2),.17,{skin:PALE,long:1.5,sp:.38,curl:.12+.16*Math.sin(t*2.4),nail:1,t,wig:1.5})},{gain:2.6,rim:.6})];return S}

// ---------- 2. The ceiling
function b2C(t){const lean=ss(.3,1.9,t),back=ss(3.9,4.5,t),cam=cam0({z:lerp(2.2,2.6,ss(0,4,t)),y:-.95,x:lerp(.1,.62,ss(0,1.8,t))}),S=STATE(cam,{light:{x:.05,y:.2,i:.8},lan:lanAt(cam,.95,-.5,7.6,.42*lean)});const k=lean*(1-back);
 S.layers=[...base(cam,t),paint(c=>headboard(c,cam)),paint(c=>bedFront(c,cam,t,{knees:.7})),
 // lying across the mattress, head hanging over the side
 paint(c=>{at(c,cam,lerp(.05,.42,k),lerp(BT-.02,BT-.06,k),lerp(9,7.75,k),1);torso(c,{lean:1.95*k,tilt:.35*k,front:1,f:{...DAN,lid:1.2,look:[.2,.5],pitch:.35,yaw:.25*Math.sin(t*1.6),brow:.7,open:.12,frown:.6},hl:[-.1,-.34],hr:[.30,-.95],hla:2.7},t);c.save();c.rotate(1.95*k);phoneBack(c,-.06,-.40,.2,1,1);c.restore()},{rim:.5})];S.fade=1;return S}
function b2D(t){const cam=cam0({z:lerp(.2,1.0,ss(0,5.5,t)),y:-2.25,hor:.52}),S=STATE(cam,{light:{x:.10,y:.30,i:.95},lan:lanAt(cam,.02,-1.42,8.9,.28)});const x=kf(jerk(t,5,.5),[[.5,2.5],[4.9,-2.0]]);
 const rub=ss(.7,1.2,t)*(1-ss(3.4,4,t)),sigh=ss(1.4,1.9,t)*(1-ss(2.6,3,t));
 S.layers=[...base(cam,t),paint(c=>{at(c,cam,x,CEIL,9.2,1.12);c.scale(-1,1);crawler(c,t,{})},{gain:1.7,rim:1.1}),
 paint(c=>{headboard(c,cam);sit(c,cam,t,{lean:.03*Math.sin(t),front:1,f:{...DAN,lid:lerp(1,.25,sigh),look:[-.3+.6*ss(3,3.4,t),.35],yaw:-.15+.3*ss(3,3.4,t),pitch:.1,brow:.35,frown:.3,open:.25*sigh},hl:[-.12,-.18],hr:mix([.24,-.1],[.16,-.68],rub),hla:.6,hra:lerp(.2,3.6,rub)})}),paint(c=>bedFront(c,cam,t))];return S}

// ---------- 3. The photograph
function b3E(t){const up=ss(.2,1.0,t),cam=cam0({z:lerp(4.6,5.3,ss(0,3.4,t)),y:-1.5,x:0,hor:.5}),sw=.5*Math.sin(t*1.9),S=STATE(cam,{light:{x:-.05,y:.3,i:.5},lan:lanAt(cam,.1+sw*.1,-1.45,8.8,.95*up)});
 S.layers=[...base(cam,t),paint(c=>{headboard(c,cam);sit(c,cam,t,{front:1,f:{...DAN,lid:1.15,look:[.6*sw,.45],yaw:.5*sw,pitch:.12,brow:.6,frown:.5,open:.08},hl:[-.10+sw*.12,-.34],hr:[.10+sw*.12,-.34],hla:2.5,hra:3.8,hlh:{curl:.5},hrh:{curl:.5}},t);c.save();c.scale(1,1);phoneBack(c,sw*.12,-.40,sw*.08,1,1.25);c.restore()}),paint(c=>bedFront(c,cam,t))];return S}
// what the phone sees
function selfie(c,t,w){const g=c.createLinearGradient(0,-.6,0,.6);g.addColorStop(0,'#18222f');g.addColorStop(1,'#0a0e16');c.fillStyle=g;c.fillRect(-.4,-.7,.8,1.4);c.fillStyle='#22303f';for(let i=0;i<5;i++)c.fillRect(-.36+i*.17,-.7,.07,1.0);c.fillStyle='#2b1e1b';c.beginPath();c.moveTo(-.34,.6);c.lineTo(-.34,.02);c.quadraticCurveTo(0,-.12,.34,.02);c.lineTo(.34,.6);c.fill();
 if(w>0){c.save();c.translate(.115,-.265);c.fillStyle='#5a6470';c.beginPath();c.moveTo(-.2,1);c.quadraticCurveTo(-.2,.2,-.07,.15);c.lineTo(.07,.15);c.quadraticCurveTo(.2,.2,.2,1);c.fill();c.rotate(-.12);c.scale(.145,.145);face(c,{...WOM,skin:'#aeb7bd',look:[-.4,.3],lid:1.2,gaunt:.95,pitch:.1},t);fadeAll(c,w);c.restore()}}
function b3F(t){const w=t>1.35?(t<1.95?(hash(Math.floor(t*14))>.45?.85:.1):1):0,see=ss(2.4,2.6,t),k=lerp(1,1.12,ss(0,3.6,t)),shake=.004*noise(t*18,2)*(1+2*see),S=STATE({F:1080,x:0,y:0,z:0},{light:{i:.25},lan:{x:540,y:900,i:.55}});
 const glitch=t>1.3&&t<2.0;
 S.layers=[paint(c=>{idt(c);c.fillStyle='#1a2130';c.fillRect(0,0,W,H)},{rim:0,gain:.7}),
 {gain:.62,draw:c=>{ui(c,k,shake,shake);c.fillStyle='#05060a';c.beginPath();c.roundRect(-.40,-.70,.80,1.40,.07);c.fill();c.beginPath();c.roundRect(-.37,-.665,.74,1.33,.05);c.clip();
   selfie(c,t,w);c.save();c.translate(-.09+.01*noise(t*2,4),.17);c.fillStyle='#6b2a22';c.beginPath();c.moveTo(-.34,.7);c.quadraticCurveTo(-.32,.30,-.1,.25);c.lineTo(.1,.25);c.quadraticCurveTo(.32,.30,.34,.7);c.fill();c.fillStyle='#a87862';c.fillRect(-.07,.14,.14,.16);c.scale(.20,.20);face(c,{...DAN,skin:'#c08d74',lid:lerp(1.05,1.5,see),look:[lerp(-.2,.75,see),lerp(.3,-.35,see)],brow:lerp(.4,1.2,see),open:.55*see,frown:.4},t);c.restore();
   if(glitch){for(let i=0;i<16;i++){const q=hash(i+Math.floor(t*20)*3.1);c.fillStyle=`rgba(190,220,240,${.28*hash(i*7+t)})`;c.fillRect(-.4,-.66+1.32*q,.8,.004+.03*hash(i+q))}}
   c.fillStyle='rgba(160,190,220,.05)';for(let i=0;i<60;i++)c.fillRect(-.4,-.66+i*.022,.8,.008);
   c.strokeStyle='rgba(210,225,240,.5)';c.lineWidth=.005;c.strokeRect(-.09-.17,.17-.22,.34,.44);c.fillStyle='rgba(220,230,240,.7)';el(c,0,.58,.045,.045)}},
 paint(c=>{for(const s of[-1,1]){ui(c,k,s*.43+shake,.38);c.fillStyle='#b98068';limb(c,[[s*.22,.65],[s*.10,.22],[s*.02,0]],[.14,.11,.08]);for(let i=0;i<4;i++)limb(c,[[s*.03,.02-i*.075],[-s*.055,-.0-i*.078]],[.042,.034])}},{gain:1.3,rim:.8})];return S}
function b3G(t){const spin=ss(.05,.35,t),ret=ss(1.7,2.2,t),cam=cam0({z:lerp(3.6,4.1,ss(0,3,t)),y:-1.75}),S=STATE(cam,{light:{x:.02,y:.3,i:.85},lan:lanAt(cam,.5,-1.6,9.4,.55*spin)}),bk=spin>.5&&ret<.5?1:0;
 S.layers=[...base(cam,t),paint(c=>{headboard(c,cam);sit(c,cam,t,{lean:.07*Math.sin(spin*3.14)-.05*(1-ret),dx:0,f:{...DAN,back:bk,yaw:bk?0:lerp(0,-.7,ret*(1-ss(2.2,2.7,t))),lid:1.4,look:[-.5*(1-ss(2.2,2.7,t)),0],brow:1.1,open:.35,shade:.3},hl:[-.27,-.12],hr:bk?[.33,-.62]:[.12,-.3],hra:bk?3:3.4},t);if(bk){phoneBack(c,.36,-.76,.15)}else phoneBack(c,.10,-.38,0)}),paint(c=>bedFront(c,cam,t))];return S}

// ---------- 4. The warning
// the woman lying on the floor, coming out of the gap towards us
function crawlOut(c,o,t){const{k=1,f={},hl,hr,hlh,hrh,hla,hra,skin=PALE,cloth=GOWN,r=.19}=o;c.fillStyle=cloth;c.beginPath();c.moveTo(-.34,-.02);c.bezierCurveTo(-.40,-.28,-.2,-.36,0,-.36);c.bezierCurveTo(.2,-.36,.40,-.28,.34,-.02);c.bezierCurveTo(.22,.07,-.22,.07,-.34,-.02);c.fill();c.fillStyle='rgba(4,6,14,.45)';el(c,0,-.24,.3,.12);
 const h=()=>{if(hl)armP(c,[-.27,-.16],hl,-1,{skin,sleeve:cloth,sl:.8,ha:hla,hs:.125,h:{long:skin===SKIN?1:1.3,nail:skin!==SKIN,t,...hlh}});if(hr)armP(c,[.27,-.16],hr,1,{skin,sleeve:cloth,sl:.8,ha:hra,hs:.125,h:{long:skin===SKIN?1:1.3,nail:skin!==SKIN,t,...hrh}})};
 if(!o.front)h();c.save();c.translate(o.hx||0,-.24+(o.hy||0));c.rotate(o.tilt||0);c.scale(r,r);face(c,f,t);c.restore();if(o.front)h()}
function b4H(t){const cam=cam0({z:lerp(2.5,3.2,ss(0,4,t)),y:-.98}),out=ss(.5,3.0,jerk(t,4,.6)),see=ss(1.3,1.5,t),S=STATE(cam,{light:{x:.05,y:.25,i:.7},lan:lanAt(cam,.0,-1.3,8.8,.35)});
 S.layers=[...base(cam,t),paint(c=>{headboard(c,cam);sit(c,cam,t,{lean:-.04*see,neck:.02*see,f:{...DAN,lid:lerp(1.1,1.55,see),look:[0,see],pitch:.35*see,brow:.5+.7*see,open:.6*see},hl:mix([-.2,-.1],[-.17,-.40],see),hr:mix([.2,-.1],[.17,-.40],see),hla:2.4,hra:3.9,hlh:{curl:.7},hrh:{curl:.7},front:1},t)}),paint(c=>bedFront(c,cam,t,{lift:out,lx:0})),
 paint(c=>{if(out<=0)return;at(c,cam,0,.02,lerp(7.6,6.7,out));c.beginPath();c.rect(-2,out<.7?-.62:-3,4,6);c.clip();crawlOut(c,{f:{...WOM,look:[0,-.3],lid:1.15,pitch:-.1-.2*out},tilt:.25*Math.sin(out*5)*(1-out),hy:lerp(.12,-.20,out),hl:[-.40,.08+.06*Math.sin(out*9)],hr:[.40,.08-.06*Math.sin(out*9)],hla:-.3,hra:.3},t);fadeAll(c,ss(0,.3,out))},{gain:1.9,rim:.7}),paint(c=>{if(out<.7)bedFront(c,cam,t,{lift:out,lx:0,over:1})})];return S}
function b4I(t){const sh=ss(.2,.6,t),pt=ss(1.35,1.75,jerk(t,9)),k=lerp(1,1.08,ss(0,2.6,t)),S=STATE({F:1080,x:0,y:0,z:0},{light:{x:.1,y:.2,i:1.0},lan:{x:560,y:1500,i:.12}});
 S.layers=[paint(c=>{ui(c,k);c.fillStyle='#0b0d14';c.fillRect(-1,-1,2,2);c.fillStyle='#303d59';c.beginPath();c.moveTo(-1,-1);c.lineTo(1,-1);c.lineTo(1,-.50);for(let i=0;i<=14;i++)c.lineTo(1-i/7,-.50+.05*Math.sin(i*1.9)+.03*hash(i));c.fill()},{rim:0,blur:5}),
 paint(c=>{ui(c,k,0,.05);c.fillStyle=GOWN;c.beginPath();c.moveTo(-.6,1.1);c.bezierCurveTo(-.55,.42,-.2,.33,0,.33);c.bezierCurveTo(.2,.33,.55,.42,.6,1.1);c.fill();c.save();c.rotate(.03*Math.sin(t*1.4));c.scale(.30,.30);face(c,{...WOM,lid:lerp(1.1,1.35,pt),look:[0,-.9*pt],pitch:-.15*pt,brow:.8,frown:.6},t);c.restore()},{gain:1.7,rim:.5}),
 paint(c=>{ui(c,k,0,.05);const w=mix([.30,1.0],mix([-.045,.455],[.30,-.20],pt),sh);c.fillStyle=GOWN;limb(c,[[.62,1.1],mix([.45,.72],[.50,.35],pt)],[.13,.09]);c.fillStyle=PALE;limb(c,[mix([.45,.72],[.50,.35],pt),w],[.055,.042]);handP(c,w,lerp(3.25,3.2,pt),.17,{skin:PALE,point:1,curl:1.2,side:-1,long:1.35,nail:1})},{gain:2.1,rim:1})];return S}
function b4J(t){const cam=cam0({z:lerp(.6,1.7,ss(0,3.4,t)),y:-2.1,hor:.53,roll:.02*Math.sin(t*2)}),d=ss(.5,3.2,jerk(t,5,.4)),up=ss(0,.35,t),S=STATE(cam,{light:{x:.1,y:.25,i:.95},lan:lanAt(cam,.0,-1.3,8.8,.35)});
 S.layers=[...base(cam,t),paint(c=>{at(c,cam,.15,CEIL,8.9,.72);hanger(c,t,lerp(.35,1,d),{arms:d,open:.3+.9*d,tilt:.35*Math.sin(jerk(t,3)*4)})},{gain:1.5,rim:1.2}),
 paint(c=>{headboard(c,cam);sit(c,cam,t,{lean:-.03,hx:.008*noise(t*22,2),f:{...DAN,lid:1.55,look:[.15,-1],pitch:-.85*up,brow:1.2,open:.3+.5*d},hl:[-.17,-.40],hr:[.17,-.40],hla:2.4,hra:3.9,hlh:{curl:.7},hrh:{curl:.7},front:1},t)}),paint(c=>bedFront(c,cam,t))];return S}

// ---------- 5. The hiding place
function b5K(t){const cam=cam0({z:2.4,y:-1.0,x:.25}),bk=Math.sin(t*9)*.5+.5,go=ss(.8,1.7,t),S=STATE(cam,{light:{x:.05,y:.2,i:.75},lan:lanAt(cam,1.0,-.6,7.6,.35)});
 S.layers=[...base(cam,t),paint(c=>{headboard(c,cam);if(go<.35)sit(c,cam,t,{x:go*1.2,lean:.5*go,f:{...DAN,lid:1.5,look:[.3,.9],pitch:.3,yaw:.2,brow:1.2,open:.4},hl:[-.17,-.40],hr:[.2,-.36],hla:2.4,front:1},t)}),
 paint(c=>bedFront(c,cam,t,{knees:1-go,lift:1,lx:-.7})),
 paint(c=>{at(c,cam,-.32,.02,7.0);crawlOut(c,{f:{...WOM,look:[.6,-.5],yaw:.3,lid:1.2,brow:.8},hy:-.06,hl:[-.32,.08],hr:mix([.66,-.16],[.44,-.06],bk),hra:lerp(1.9,.9,bk),hrh:{curl:.8*bk}},t)},{gain:1.9,rim:.7}),
 paint(c=>{if(go<.35)return;const q=ss(.35,1,go),z=ss(1.75,2.35,t);at(c,cam,lerp(1.15,.45,z),lerp(-.55,.02,q),lerp(7.5,7.42,z));if(z>0){c.beginPath();c.rect(-3,-.46,6,3);c.clip()}crawlOut(c,{skin:SKIN,cloth:SHIRT,f:{...DAN,lid:1.5,look:[-.6,.3],yaw:-.4,brow:1.2,open:.4},hl:[-.35,.08],hr:[.28,.06],hy:.08*z,tilt:-.2*(1-z)},t);fadeAll(c,1-.85*ss(.55,1,z))},{rim:.6})];return S}
// under the bed: two faces near us, a strip of moonlit floor behind
function footP(c,x,l,d,t){c.save();c.translate(x,-l);c.fillStyle='#8f99a3';limb(c,[[0,-.62],[.01*d,-.28],[0,-.05]],[.062,.05,.036]);c.fillStyle='#b9c2ca';c.beginPath();c.moveTo(-.045*d,-.09);c.quadraticCurveTo(-.075*d,.0,-.03*d,.0);c.lineTo(.20*d,.0);c.quadraticCurveTo(.23*d,-.03,.17*d,-.045);c.quadraticCurveTo(.06*d,-.07,.035*d,-.10);c.fill();for(let i=0;i<4;i++){limb(c,[[.17*d,-.018],[(.215+.018*i)*d,-.012-.004*i]],[.018,.011])}c.restore()}
function under(t,o){const k=o.k||1,S=STATE({F:1080,x:0,y:0,z:0},{light:{x:.5,y:.38,i:.95},lan:{x:540,y:1500,i:.16},...o.S});const sh=(o.shake||0)*noise(t*24,6);
 S.layers=[paint(c=>{ui(c,k);c.fillStyle='#7d8da3';c.fillRect(-1,-.42,2,.5);c.fillStyle='#5c6b80';c.fillRect(-1,-.42,2,.24);c.fillStyle='#94806f';c.fillRect(-1,-.10,2,.30);c.fillStyle='rgba(20,16,18,.6)';for(let i=-9;i<=9;i++){c.beginPath();c.moveTo(i*.09,-.10);c.lineTo(i*.09+.006,-.10);c.lineTo(i*.16+.008,.2);c.lineTo(i*.16,.2);c.fill()}},{gain:.95,rim:0,blur:2}),
 paint(c=>{ui(c,k);if(o.feet)o.feet(c)},{gain:1.25,rim:.5}),
 paint(c=>{ui(c,k);c.fillStyle='#0c0a0d';c.fillRect(-1,-1.2,2,.90);for(let i=0;i<7;i++){const y=-.34-i*.055*(1+i*.32),h=.028*(1+i*.42);c.fillStyle='#2b211f';c.fillRect(-1,y-h,2,h)}c.fillStyle='#1b2435';c.beginPath();c.moveTo(-1,-.36);for(let i=0;i<=20;i++)c.lineTo(-1+i*.1,-.27+.018*Math.sin(i*2.1)+.012*hash(i));c.lineTo(1,-.36);c.fill();c.fillStyle='#231917';c.fillRect(-.56,-.4,.08,.55);c.fillRect(.48,-.4,.08,.55);
   const g=c.createLinearGradient(0,.08,0,1);g.addColorStop(0,'rgba(58,48,46,0)');g.addColorStop(.12,'#2e2726');g.addColorStop(1,'#1a1618');c.fillStyle=g;c.fillRect(-1,.08,2,1)},{rim:.3}),
 paint(c=>{ui(c,k,.215+(o.wx||0),.33);c.fillStyle=GOWN;c.beginPath();c.moveTo(-.30,.7);c.bezierCurveTo(-.3,.15,-.15,.10,0,.10);c.bezierCurveTo(.15,.10,.33,.15,.36,.7);c.fill();c.save();c.rotate(o.wt||0);c.scale(.165,.165);face(c,{...WOM,...o.w},t);c.restore();handP(c,[-.02,.36],-.4,.10,{skin:PALE,long:1.3,nail:1,sp:.3})},{gain:o.wg||1.7,rim:.7}),
 paint(c=>{ui(c,k,-.205+sh,.38+sh*.5);c.fillStyle=SHIRT;c.beginPath();c.moveTo(-.36,.7);c.bezierCurveTo(-.36,.17,-.16,.12,0,.12);c.bezierCurveTo(.16,.12,.30,.17,.32,.7);c.fill();c.save();c.rotate(o.dt||0);c.scale(.185,.185);face(c,{...DAN,...o.d},t);c.restore();
   if(o.cover>0){const u=o.cover,y=lerp(.5,.075,u);c.fillStyle=SKIN;limb(c,[[-.24,.62],[-.13,y+.10]],[.06,.042]);c.save();c.translate((o.d.yaw||0)*.06,0);handP(c,[-.13,y+.05],lerp(2.2,1.62,u),.125,{sp:.10,curl:.1,side:-1});c.restore()}
   if(o.extra)o.extra(c)},{gain:1.9,rim:.8})];return S}
function b5L(t){const step=[[1.0,.34],[2.6,.10],[3.9,-.14],[5.2,-.36],[6.6,-.95]];
 // feet land, then walk: each foot moves in turn
 const land=ss(.85,1.0,t),x=t<1?.34:kf(t,step),i=step.filter(q=>t>=q[0]).length,ph=i&&i<step.length?ss(step[i-1][0]+.35,step[i][0],t):0,k=lerp(1,1.07,ss(0,9,t));
 const A=q=>{const n=Math.max(0,Math.min(4,q));return step[n][1]},a=i-1,mv=a%2;const f1=mv?A(a):lerp(A(a),A(a+1),ph)-.0,f2=mv?lerp(A(a)+.0,A(a+1),ph)+.24:A(a)+.24;
 const jump=.02*(ss(.95,1.0,t)*(1-ss(1.0,1.35,t))),cov=ss(1.15,1.6,t),fol=clamp(x*2+.2,-1,1),down=ss(9.6,10.2,t);
 return under(t,{k,shake:.004*cov+jump,cover:cov*(1-ss(9.4,10,t)),feet:c=>{if(t<.7)return;const y=lerp(-.9,0,land);c.translate(0,.045);footP(c,f1,-y+(!mv?.06*Math.sin(ph*3.14):0),-1,t);footP(c,f2,-y+(mv?.06*Math.sin(ph*3.14):0),-1,t)},
  d:{lid:lerp(1.5,1.35,down),look:[lerp(fol,-.3,down),lerp(-.6,1,down)],yaw:lerp(.35*fol,-.2,down),pitch:lerp(-.2,.5,down),brow:lerp(1.2,.4,down),open:(1-cov)*.5+.12*down},
  w:{look:[lerp(.3,-.6,ss(6,7,t)),lerp(-.6,.2,ss(6,7,t))],lid:1.1,yaw:-.25*ss(6.5,7.5,t),frown:.3-.5*ss(9,10,t)}})}

// ---------- 6. The discovery
const WHO=[{hair:'#5a3a22',style:'bun',skin:'#d2a48a'},{hair:'#8b8b8b',style:'flat',skin:'#c99c84'},{hair:'#1c1412',style:'short',skin:'#8d5f49'},{hair:'#a0602c',style:'flat',skin:'#d9ae95'}];
function snapShot(c,i,t){const w=WHO[i];c.fillStyle='#b9b0a0';c.fillRect(-.27,-.33,.54,.70);c.save();c.beginPath();c.rect(-.24,-.30,.48,.54);c.clip();c.fillStyle='#3a4250';c.fillRect(-.3,-.35,.6,.6);c.fillStyle='#465062';for(let j=0;j<6;j++)c.fillRect(-.24+j*.09,-.3,.04,.3);c.fillStyle='#8fb0d8';c.fillRect(-.215,-.275,.09,.17);c.fillStyle='#2b303a';c.fillRect(-.174,-.275,.008,.17);c.fillRect(-.215,-.195,.09,.008);
 c.fillStyle='#4b3f3a';c.fillRect(-.3,.10,.6,.2);c.fillStyle='#3a2822';c.beginPath();c.moveTo(-.17,.1);c.lineTo(-.17,-.12);c.quadraticCurveTo(0,-.18,.17,-.12);c.lineTo(.17,.1);c.fill();c.fillStyle='#c4ccd4';el(c,0,-.055,.11,.045);
 c.save();c.translate(i%2?.02:-.02,-.065);c.rotate(i%2?.25:-.2);c.scale(.042,.042);face(c,{...w,lid:.02,brow:0,frown:0},1);c.restore();
 c.fillStyle='#56699a';c.beginPath();c.moveTo(-.16,-.035);c.quadraticCurveTo(0,-.06,.16,-.035);c.lineTo(.20,.09);for(let j=0;j<=8;j++)c.lineTo(.20-j*.05,.09+(j%2)*.012);c.fill();c.fillStyle='#020204';c.fillRect(-.19,.10,.38,.085);
 c.save();c.beginPath();c.rect(-.19,.10,.38,.09);c.clip();c.translate([-.08,.07,-.02,.09][i],.155);c.scale(.042,.042);face(c,{...WOM,skin:'#e3e9ee',lid:1.2,look:[0,0],smile:i>1?.35*(i-1):0,black:i>2?1:0},1);c.restore();
 c.restore();c.fillStyle='rgba(60,50,40,.25)';for(let j=0;j<16;j++)el(c,-.25+.5*hash(j+i*9),-.3+.6*hash(j*3+i),.006+.012*hash(j),.004)}
function b6M(t){const q=t,pos=[[-.10,-.30,-.12],[.13,.32,.10],[-.12,.95,.07],[.10,1.58,-.09]],y=kf(q,[[0,-.30],[1.2,-.30],[1.7,.32],[2.6,.32],[3.1,.95],[3.9,.95],[4.4,1.58],[6,1.60]]),x=kf(q,[[0,-.10],[1.2,-.10],[1.7,.13],[2.6,.13],[3.1,-.12],[3.9,-.12],[4.4,.10]]),k=1.35+.25*ss(4.6,6,q)+.0,S=STATE({F:1080,x:0,y:0,z:0},{light:{x:.3,y:.3,i:.55},lan:{x:540,y:960,i:.75}});
 S.layers=[paint(c=>{ui(c,k,-x,-y);c.fillStyle='#4e413b';c.fillRect(-2,-2,4,6);c.fillStyle='#2a2220';for(let i=-6;i<7;i++)c.fillRect(i*.23,-2,.008,6);c.fillStyle='rgba(150,140,130,.16)';for(let i=0;i<160;i++)el(c,-.8+1.6*hash(i),-1+3.4*hash(i*2.3),.004+.03*hash(i*5),.004+.008*hash(i*7))},{rim:0,gain:1.2}),
 paint(c=>{pos.forEach((p,i)=>{ui(c,k,p[0]-x,p[1]-y,p[2]);c.fillStyle='rgba(0,0,0,.5)';c.fillRect(-.255,-.31,.54,.70);snapShot(c,i,t)})},{rim:0,gain:1.75}),
 paint(c=>{ui(c,k);const sw=ss(.0,.6,q)*(1-ss(.7,1.2,q))+ss(1.8,2.1,q)*(1-ss(2.3,2.7,q))+ss(4.4,4.7,q)*(1-ss(5.6,6,q))*.7,w=[lerp(-.75,-.34,sw)+.02*Math.sin(q*8)*sw+.012*noise(t*20)*ss(4,5,q),.42];c.fillStyle=SKIN;limb(c,[[-.9,.85],w],[.09,.06]);handP(c,w,1.95,.18,{curl:.15,sp:.25,side:-1})},{rim:.8,gain:1.6})];return S}
function b6N(t){const tr=ss(.8,3.2,t);return under(t,{k:lerp(1.02,1.2,ss(0,4,t)),shake:.003,S:{light:{x:.5,y:.38,i:.8}},d:{lid:lerp(1.1,1.5,tr),look:[lerp(-.2,1,ss(.6,1.6,t)),lerp(.8,-.1,tr)],yaw:lerp(-.2,.85,tr),pitch:lerp(.45,0,tr),brow:lerp(.5,1.2,tr),open:.08+.35*ss(2.6,3.4,t)},w:{look:[-.9,.1],yaw:-.45,lid:1.0,frown:-.4,gaunt:.85}})}

// ---------- 7. The trap
function b7O(t){const bl=ss(.5,1.7,t),sm=ss(1.5,3.5,jerk(t,8,.5)),k=lerp(1,1.32,ss(0,4,t)),S=STATE({F:1080,x:0,y:0,z:0},{light:{x:.15,y:.22,i:.85-.25*sm},lan:{x:540,y:1500,i:.14}});
 S.layers=[paint(c=>{idt(c);c.fillStyle='#07080c';c.fillRect(0,0,W,H)},{rim:0}),paint(c=>{ui(c,k,.004*noise(t*26,1)*sm,.02);c.fillStyle=GOWN;c.beginPath();c.moveTo(-.6,1.1);c.bezierCurveTo(-.55,.45,-.2,.36,0,.36);c.bezierCurveTo(.2,.36,.55,.45,.6,1.1);c.fill();c.rotate(.22*sm);c.scale(.335,.335);face(c,{...WOM,lid:1+.35*bl,look:[0,0],black:bl,gaunt:.75+.25*bl,smile:sm*1.12,frown:-.4},t)},{gain:1.8,rim:.6})];return S}
function b7P(t){const cam=cam0({z:lerp(3.0,3.6,ss(0,2.5,t)),y:-.75,x:.02*noise(t*9,3)*ss(1.2,2,t)}),out=ss(0,1.0,t),pull=ss(2.2,4.0,jerk(t,7,.4)),z=lerp(lerp(7.5,6.15,out),7.7,pull),grab=ss(1.0,2.0,t),S=STATE(cam,{light:{x:.05,y:.15,i:.75},lan:lanAt(cam,.40,-.05,6.3,.5*(1-ss(4.9,5.2,t)))});
 // back rows wave out of the dark; front ones hold his shoulders and arms
 const reachers=c=>{for(let i=0;i<18;i++){const a=ss(.7+hash(i)*1.1,1.2+hash(i)*1.2,jerk(t,8,.5))*(1-ss(.85,1,pull));if(a<=0)continue;const sx=-.78+1.56*((i*.618)%1),y=-.06-.34*hash(i*2.1),ex=sx+(hash(i*4)-.5)*.3;at(c,cam,0,0,lerp(7.38,7.1,a*hash(i*5)));c.beginPath();c.rect(-3,-.60,6,2);c.clip();c.fillStyle='#5f6872';limb(c,[[sx,-.62],[lerp(sx,ex,.3),lerp(-.6,y-.12,a)],[ex,lerp(-.55,y+.12,a)]],[.034,.030,.024]);handP(c,[ex,lerp(-.55,y+.12,a)],(hash(i*6)-.5)*1.6,.115*a,{skin:'#8d98a2',long:1.6,curl:.3,side:i%2?1:-1,nail:1,sp:.4,t:t*2+i,wig:2})}};
 const grip=[[-.30,-.20,1],[.30,-.20,-1],[-.36,-.10,1],[.36,-.10,-1],[-.20,-.02,1],[.20,-.02,-1],[-.41,.0,1],[.41,.0,-1]];
 const holders=c=>{if(pull>=1)return;grip.forEach(([gx,gy2,d],i)=>{const a=ss(1.0+i*.13,1.35+i*.13,t);if(a<=0)return;at(c,cam,0,.02,z-.01);if(z>7.2){c.beginPath();c.rect(-3,-.46,6,2);c.clip()}const fx=gx-d*.55,h=[lerp(fx,gx,a),lerp(-.42,gy2,a)];c.fillStyle='#87919b';limb(c,[[fx,-.44],[lerp(fx,h[0],.5)-d*.05,h[1]-.13],h],[.036,.034,.027]);handP(c,h,d*(1.35-.12*(i>>1)),.12,{skin:'#b4bec6',long:1.45,curl:.35,side:d,nail:1,sp:.26,t,wig:1})});fadeAll(c,1-ss(.8,1,pull))};
 S.layers=[...base(cam,t),paint(c=>headboard(c,cam)),paint(c=>bedFront(c,cam,t,{knees:0})),paint(reachers,{gain:1.4,rim:.5}),paint(c=>bedFront(c,cam,t,{knees:0,over:1})),
 paint(c=>{if(pull>=1)return;at(c,cam,.05*Math.sin(t*11)*grab*(1-pull),.02,z);c.beginPath();c.rect(-3,z>7.2?-.46:-2,6,4);c.clip();const cl=Math.sin(t*12)*.08;crawlOut(c,{skin:SKIN,cloth:SHIRT,front:1,f:{...DAN,lid:1.6,look:[0,-.1],brow:1.3,open:.5+.6*grab},hy:lerp(-.1,.10,ss(0,.6,pull)),tilt:.12*Math.sin(t*8)*grab,hl:[-.33,.10+cl],hr:[.33,.10-cl],hla:-.1,hra:.1,hlh:{sp:.4},hrh:{sp:.4}},t);fadeAll(c,1-ss(.7,1,pull))},{rim:.6,gain:1.7}),
 paint(holders,{gain:1.9,rim:.6}),
 {gain:1,draw:c=>{const f=ss(3.75,4.15,t);if(t<3.7)return;at(c,cam,lerp(.25,.40,f),lerp(-.6,-.02,f*f),6.3);c.rotate(lerp(1.2,1.5,f));c.fillStyle='#0b0d12';c.beginPath();c.roundRect(-.028,-.13,.05,.26,.012);c.fill();c.fillStyle='#cfe6ff';c.fillRect(-.034,-.115,.012,.23)}}];return S}
function b7Q(t){const cam=cam0({z:lerp(.9,.55,ss(0,3.6,t)),y:-1.75}),on=1-ss(2.2,2.35,t),S=STATE(cam,{light:{x:.14,y:.33,i:.7},lan:lanAt(cam,.40,-.05,6.3,.42*on),fade:1-ss(3.1,3.55,t)});
 S.layers=[...base(cam,0),paint(c=>headboard(c,cam)),paint(c=>bedFront(c,cam,0,{knees:0})),{gain:1,draw:c=>{at(c,cam,.40,-.02,6.3);c.rotate(1.5);c.fillStyle='#0b0d12';c.beginPath();c.roundRect(-.028,-.13,.05,.26,.012);c.fill();c.fillStyle=`rgba(207,230,255,${on})`;c.fillRect(-.034,-.115,.012,.23)}}];return S}

// ---------- 8. The next victim
const NEW={skin:'#c98f72',hair:'#6b3a1e',style:'bun'},NSH='#3f7a63';
function b8R(t){const cam=cam0({z:.4,y:-1.8}),dr=ss(.35,.9,t)*(1-ss(2.5,3.1,t)),x=kf(t,[[.7,1.55],[2.6,1.15]]),zz=kf(t,[[.7,9.6],[2.6,8.4]]),S=STATE(cam,{fade:ss(0,.4,t),lan:lanAt(cam,1.5,-1.3,9.9,.75*dr)});S.emb=[1,.74,.45];
 S.layers=[...base(cam,t,{door:dr>.02?.25+.75*dr:0}),paint(c=>headboard(c,cam)),paint(c=>{if(t<.6)return;at(c,cam,x,-.86,zz,1.05);c.fillStyle='#2b3140';for(const s of[-1,1])limb(c,[[s*.09,0],[s*.10+.03*Math.sin(t*6)*s,.42],[s*.10,.82-.04*Math.max(0,Math.sin(t*6)*s)]],[.10,.075,.055]);torso(c,{shirt:NSH,skin:NEW.skin,f:{...NEW,look:[-.8,.2],yaw:-.4,lid:.9,frown:-.3},hl:[-.27,.02],hr:[.28,.04]},t);c.fillStyle='#6b4a34';c.fillRect(.14,.10,.32,.40);c.strokeStyle='#3c2a20';c.lineWidth=.025;c.strokeRect(.24,.05,.12,.06)},{gain:1.6,rim:.8}),paint(c=>bedFront(c,cam,t,{knees:0}))];return S}
const sleeper=(c,cam,t,o)=>{at(c,cam,0,BT-.20,9.15,1.1);c.fillStyle=NSH;c.beginPath();c.ellipse(0,.18,.30,.16,0,0,7);c.fill();c.save();c.translate(0,-.03+.004*Math.sin(t*1.5));c.rotate(-.12);c.scale(.165,.165);face(c,{...NEW,...o},t);c.restore()};
function b8S(t){const cam=cam0({z:lerp(2.6,2.3,ss(0,2.8,t)),y:lerp(-1.5,-1.0,ss(.7,2.8,t))}),S=STATE(cam,{light:{x:.05,y:.25,i:.72}});
 S.layers=[...base(cam,t),paint(c=>{headboard(c,cam);sleeper(c,cam,t,{lid:lerp(.7,.03,ss(.3,1.3,t)),look:[0,-.2],frown:-.4,pitch:-.1})}),paint(c=>bedFront(c,cam,t,{knees:.75}))];return S}
function b8T(t){const lunge=ss(4.15,4.42,t),cam=cam0({z:lerp(2.4,3.3,ss(0,4,t)),y:lerp(-1.0,-.62,ss(2.2,4,t))}),d=ss(.2,1.6,jerk(t,5,.6)),reach=ss(1.4,3.4,jerk(t,5,.6)),w=ss(2.5,3.2,t),S=STATE(cam,{light:{x:.05,y:.2,i:.75},fade:t>=4.85?0:1});
 S.layers=[...base(cam,t),paint(c=>{headboard(c,cam);sleeper(c,cam,t,{lid:.03,frown:-.4})}),paint(c=>bedFront(c,cam,t,{knees:.75,lift:1})),
 paint(c=>{if(w<=0||lunge>0)return;at(c,cam,.41,-.19,7.38);c.beginPath();c.rect(-2,-.40,4,.59);c.clip();c.globalAlpha=w;c.rotate(.18);c.scale(.175,.175);face(c,{...WOM,black:1,gaunt:1,lid:1.3,smile:.95,yaw:-.15},t)},{gain:2.1,rim:.5}),
 paint(c=>{if(d<=0)return;at(c,cam,-.24,.02,lerp(7.5,6.95,d));c.beginPath();c.rect(-3,d<.8?-.62:-3,6,6);c.clip();crawlOut(c,{skin:DEAD.skin,cloth:'#6d342b',front:1,f:{...DEAD,pitch:-.25*reach,yaw:.15,frown:-.2},hy:-.06-.05*reach,hl:[-.33,.09],hr:mix([.33,.08],[.36,-.78],reach),hra:lerp(.2,2.9,reach),hrh:{sp:.4,wig:2}},t);fadeAll(c,ss(0,.4,d))},{gain:1.8,rim:.8}),
 paint(c=>{if(d<.8)bedFront(c,cam,t,{knees:.75,lift:1,over:1})}),
 paint(c=>{if(lunge<=0)return;const k=lerp(.10,.62,lunge)*(1+.04*noise(t*40,2));ui(c,1,lerp(.15,.0,lunge)+.02*noise(t*37,3),lerp(.35,-.02,lunge)+.02*noise(t*33,4),.12*noise(t*17,5));if(lunge>.3)for(const s of[-1,1]){c.fillStyle=PALE;limb(c,[[s*.9,1],[s*.5,.62]],[.1,.07]);handP(c,[s*.5,.66],Math.PI-s*.25,.30,{skin:PALE,long:1.6,sp:.35,curl:.5,side:s,nail:1})}c.scale(k,k);face(c,{...WOM,black:1,gaunt:1,lid:1.5,smile:1.2,shade:.3},t)},{gain:2.6,rim:.3})];return S}

ORDER=[['A',b1A],['B',b1B],['C',b2C],['D',b2D],['E',b3E],['F',b3F],['G',b3G],['H',b4H],['I',b4I],['J',b4J],['K',b5K],['L',b5L],['M',b6M],['N',b6N],['O',b7O],['P',b7P],['Q',b7Q],['R',b8R],['S',b8S],['T',b8T]];
