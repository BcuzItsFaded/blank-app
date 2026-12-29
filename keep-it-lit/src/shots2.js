// EPISODE 2 — "Someone at the Door". Reuses the puppets and helpers from shots.js.
DURATION=72;CUT={A:0,B:12,C:23,D:35,E:44,F:56};

// lantern held in the creature's right hand
function carry(c,p,swing,lan,S,t,sc=1.35){const q={...CR,...p},pel=[q.px||0,-q.hip],s1=bone(pel,Math.PI-q.lean,.5),s2=bone(s1,Math.PI-q.lean-q.hunch,.42),sh=bone(s2,Math.PI-q.lean-q.hunch*2,.28),e=bone([sh[0]+q.sw,sh[1]+.05],q.ar[0],1.05*q.arm);lantern(c,bone(e,q.ar[1],1.24*q.arm),swing,lan,S,t,sc)}
const stride=(u,o={})=>{const q=Math.PI*u/1.25,st=a=>[.62*Math.sin(a),-.26*Math.max(0,Math.cos(a))];return{...CR,br:.55,hip:1.92+.04*Math.sin(2*q),lean:.16,hunch:.24,neck:-.1,tilt:.1+.12*Math.sin(q),fl:st(q),fr:st(q+Math.PI),sw:.11,al:[-.3*Math.sin(q),.15-.3*Math.sin(q)],ar:[.75,1.15],wr:.35,sp:.3,cu:.5,...o}};
function flame(c,x,y,on,S,t){if(on<=0)return;const g=c.createRadialGradient(x,y,.005,x,y,.16);g.addColorStop(0,`rgba(255,190,110,${on})`);g.addColorStop(.3,`rgba(255,90,20,${.6*on})`);g.addColorStop(1,'rgba(200,40,5,0)');c.fillStyle=g;c.fillRect(x-.16,y-.16,.32,.32);
 c.fillStyle=`rgba(255,230,180,${on})`;c.beginPath();c.moveTo(x-.022,y+.04);c.quadraticCurveTo(x-.04,y,x+noise(t*9,5)*.02,y-.09);c.quadraticCurveTo(x+.04,y,x+.022,y+.04);c.fill();c.fillStyle='#000';
 const m=c.getTransform();S.lan={x:m.a*x+m.c*y+m.e,y:m.b*x+m.d*y+m.f,i:on*.9}}
const street=(c,cam,z,list,t)=>{for(const[x,s]of list){place(c,cam,x,.05,z);c.scale(s,s);house(c,0,t)}};
const title=(s,y,a,t)=>c=>{if(a<=0)return;c.setTransform(1,0,0,1,0,0);c.font='74px Fell';c.letterSpacing=(14+t)+'px';c.textAlign='center';c.fillStyle=`rgba(${Math.round(160*a)},${Math.round(38*a)},${Math.round(10*a)},${a})`;c.fillText(s,W/2+10,H*y)};

// ---------- A: the village. The thing walks the street with the lantern; its shadow climbs the houses.
function e2A(t){const X=-5+t*.75,cam={F:1500,x:lerp(-3,2.6,ss(0,12,t)),y:lerp(-3.8,-2.2,ss(0,9,t)),z:lerp(-4,1,ss(0,12,t)),hor:.57};
 const S={cam,light:{x:.62,y:.34,i:lerp(.4,1,ss(0,4,t)),r:.17},fade:ss(.2,2.5,t),rk:.8};
 const stop=ss(9.2,9.6,jerk(t,8)),cr=stride(Math.min(X,-5+9.2*.75)+5,{});cr.tilt=lerp(cr.tilt,-1.1,stop);cr.eyes=1.1*ss(10.2,10.5,t);const x=Math.min(X,-5+9.3*.75);
 S.layers=[
 {haze:.74,fog:.5,top:.4,draw:c=>{wood(c,cam,t,55,16,75,411,{s:1.2});street(c,cam,44,[[-19,1],[-9,.8],[1,1.1],[11,.9],[21,1]],t);ground(c,cam,44,{t})}},
 {haze:.34,fog:.46,top:.5,par:.1,rim:.6,draw:c=>{street(c,cam,26,[[-12,.95],[-4.2,1.05],[4.6,.9],[12.4,1]],t);ground(c,cam,26,{t})}},
 {shadow:1,blur:8,draw:c=>{place(c,cam,x+2.6,0,26);c.scale(1.9,1.9);creature(c,cr,t)}},
 {haze:0,fog:.34,top:.65,par:.2,rim:1,draw:c=>{ground(c,cam,14,{t,g:.2});place(c,cam,x,.02,13.6);creature(c,cr,t);carry(c,cr,.14*Math.sin(t*2.6)*(1-stop),flick(t),S,t)}},
 {haze:0,fog:.22,blur:8,top:.75,par:.3,draw:c=>{place(c,cam,0,0,7);for(let i=-3;i<6;i++){c.fillRect(i*1.3,-.75+hash(i)*.1,.09,1.3)}c.fillRect(-4.5,-.48,12,.07);tree(c,cam,6.2,9,3,{t,s:.8})}},
 {draw:title('KEEP IT LIT  ·  II',.93,ss(2.5,4,t)*(1-ss(7,8.5,t)),t)}];
 return S}

const child=(c,cam,x,z,p,t,sc=.68)=>{place(c,cam,x,0,z);c.scale(sc,sc);human(c,p,t,null)};
// ---------- B: the bedroom. Three knocks. Something passes outside, and its shadow comes in.
function e2B(t){const K=[2.4,2.95,3.5],kn=K.reduce((a,q)=>a+(t>q?Math.exp(-(t-q)*14)*Math.cos((t-q)*60):0),0);
 const cam={F:1450,x:lerp(.35,-.25,ss(3,11,t)),y:-1.3+.014*kn,z:lerp(0,1.0,ss(0,11,t)),hor:.56,roll:-.03*ss(6,10,t)};
 const S={cam,room:1,wallZ:9,light:{x:.8,y:.3,i:.3},amb:[.006,.009,.011],exp:2.0,rk:.9,lan:{x:0,y:0,i:0}};
 const wp=screen(cam,3.3,-1.8,8.9);S.light.x=wp[0]/W;S.light.y=wp[1]/H;
 const up=ss(2.55,2.85,t),cf=flick(t)*(1-.4*ss(6,8,t))*gutter(t,[[8.3,8.5]]);
 const P={...STAND,sit:1,hipY:.30,lh:1.55,lk:.05,rh:1.45,rk:-.05,lean:lerp(-1.15,-.02,up),head:lerp(-.3,.1,up),turn:kf(t,[[6.6,1],[6.9,-1]]),la:lerp(.2,.7,up),le:.9,ra:lerp(.1,.55,up),re:1.0,wind:0};
 const q=jerk(t,6,.4);
 S.layers=[
 {draw:c=>winPanes(c,cam,t,.2)},
 {shadow:1,blur:6,draw:c=>{const x=kf(q,[[4.6,6.5],[7.6,.3],[8.6,.2],[11,-4.5]]);place(c,cam,x,.1,8.95);const s=stride(x*-1.2+9,{ar:[1.6,2.4],neck:.5,tilt:.3});s.tilt+=1.3*ss(8,8.2,q);c.scale(-.92,.92);creature(c,s,t)}},
 {rim:.8,draw:c=>{place(c,cam,-3.4+kn*.04,0,8.6);c.fillRect(-.7,-2.55,.1,2.56);c.fillRect(.6,-2.55,.1,2.56);c.fillRect(-.75,-2.62,1.5,.12);c.globalAlpha=.82;c.fillRect(-.6,-2.5,1.2,2.5);c.globalAlpha=1;c.beginPath();c.arc(.45,-1.1,.06,0,7);c.fill()}},
 {rim:1.2,fog:.08,top:.6,draw:c=>{place(c,cam,-.3,0,7.2);c.fillRect(-1.35,-.34,2.5,.2);c.fillRect(-1.45,-1.1,.12,1.1);c.fillRect(1.08,-.55,.12,.55);
   child(c,cam,-.72,7.2,P,t,.75);place(c,cam,-.3,0,7.15);c.beginPath();c.moveTo(-.55,-.36);c.quadraticCurveTo(.0,-.62-.03*Math.sin(t*3),.45,-.5);c.quadraticCurveTo(.9,-.55,1.1,-.34);c.lineTo(1.1,-.14);c.lineTo(-.6,-.14);c.fill();
   place(c,cam,1.55,0,7);c.fillRect(-.32,-.62,.64,.06);c.fillRect(-.27,-.6,.05,.6);c.fillRect(.22,-.6,.05,.6);c.fillRect(-.035,-.86,.07,.25);flame(c,0,-.93,cf,S,t)}}];
 S.fade=ss(0,.6,t);return S}

// ---------- C: the window. A small hooded friend waves. Then it forgets to stay small.
function e2C(t){const cam={F:1500,x:0,y:-1.6,z:lerp(0,1.2,ss(0,12,t)),hor:.52,roll:.025*ss(7,11,t)};
 const S={cam,light:{x:.56,y:.34,i:.9,r:.2},rk:.6};
 const come=ss(9.2,11.2,jerk(t,4,.3)),g=ss(5.6,7.0,jerk(t,6,.4)),wave=ss(1.2,1.7,t)*(1-g),tw=ss(7.3,7.5,jerk(t,8));
 const Z=lerp(13,7.0,come),fx=lerp(.9,.25,come);
 const M={...STAND,d:-1,neck:1.25*g,head:1.25*tw*(1-.0*g),lean:.02+.12*come,ra:lerp(.25,2.3,wave)+.25*wave*Math.sin(t*5),re:lerp(.5,.6,wave),la:.1,wind:.05,lan:flick(t),swing:.08*Math.sin(t*2),lh:.05+.3*g*.3,lk:0};
 S.layers=[
 {haze:.72,fog:.55,top:.35,draw:c=>{wood(c,cam,t,44,16,60,431,{s:1.2});street(c,cam,36,[[-11,.9],[10,1]],t);ground(c,cam,36,{t})}},
 {haze:.3,fog:.45,top:.5,rim:.6,draw:c=>{wood(c,cam,t,24,8,36,451,{gap:[-4,5]});ground(c,cam,24,{t})}},
 {haze:0,fog:.3,top:.62,rim:1.2,draw:c=>{place(c,cam,fx,.05,Z);c.scale(.8+.75*g,.8+.75*g);human(c,M,t,S);
   if(g>.05){longArm(c,[-.05,-1.35],[-1.35*g,-1.9*g],{l:.85*g,h:.8,sp:.55,cu:.5,t,seed:31})}ground(c,cam,Math.max(6.8,Z-.4),{t,g:.2})}},
 {draw:c=>{const s=place(c,cam,0,-1.6,4.2);c.beginPath();c.rect(-9,-6,18,12);c.rect(-1.55,-.92,3.1,1.77);c.fill('evenodd');c.fillRect(-.028,-.92,.056,1.77);c.fillRect(-1.55,-.16,3.1,.045);c.fillRect(-1.72,.85,3.44,.09)}},
 {rim:1,draw:c=>{const b=ss(6.2,6.6,t),up=ss(2.6,3.2,t)*(1-ss(5.8,6.2,t));place(c,cam,-.95-.25*b,-.05,3.9);c.scale(.85,.85);
   human(c,{...STAND,lean:-.18*b,head:-.25*b,ra:lerp(.3,2.5,up)+.3*up*Math.sin(t*6),re:.5,la:.15+1.2*b,le:1.2*b,wind:0,dx:.006*noise(t*18,1)*b},t,null)}}];
 return S}

// ---------- D: the door. It has to fold to get through.
function e2D(t){const cam={F:1450,x:lerp(.3,-.3,ss(0,9,t)),y:-1.35,z:lerp(.2,1.2,ss(0,8,t)),hor:.57,roll:-.05*ss(3,7,t)};
 const open=ss(1.6,4.0,jerk(t,5,.35)),S={cam,room:1,wallZ:9,light:{x:.3,y:.4,i:.3},amb:[.016,.022,.026],exp:2.0,rk:.45,lan:{x:0,y:0,i:0}};
 const p=screen(cam,-1.4,-1.4,8.9);S.light.x=p[0]/W;S.light.y=p[1]/H;S.ray=[p[0]/H,p[1]/H];
 const DX=-1.4,w=1.7,h=2.7,run=ss(6.3,6.6,t),rx=Math.max(0,t-6.4)*2.6,enter=ss(4.6,7.6,jerk(t,6,.35));
 const cr=mix({...CR,hip:1.25,lean:.85,hunch:.35,neck:-.8,tilt:.3,fl:[-.3,0],fr:[.3,0],al:[-.8,.4],ar:[.9,1.5],br:.45},{...CR,hip:1.6,lean:.55,hunch:.3,neck:-.5,tilt:1.2,fl:[-.45,0],fr:[.4,0],al:[-1.5,-.4],ar:[1.5,1.9],br:.6,eyes:1.1,mouth:1.4},enter);
 S.layers=[
 {draw:c=>{if(open<.02)return;place(c,cam,DX,0,8.9);c.fillStyle='rgba(150,176,164,.22)';c.fillRect(-w/2,-h,w*open,h);c.fillStyle='#000';c.save();c.beginPath();c.rect(-w/2,-h,w*open,h);c.clip();c.translate(-.1,0);c.scale(.92,.92);creature(c,cr,t);c.restore()}},
 {rim:.9,draw:c=>{place(c,cam,DX,0,8.85);c.fillRect(-w/2-.12,-h-.14,w+.24,.14);c.fillRect(-w/2-.12,-h,.12,h);c.fillRect(w/2,-h,.12,h);c.globalAlpha=.88;c.fillRect(-w/2+w*open,-h,w*(1-open),h);c.globalAlpha=1}},
 {rim:1.3,draw:c=>{const x=DX-w/2+w*open;for(let i=0;i<4;i++){const land=ss(1.0+i*.3,1.12+i*.3,t),y=-1.95+i*.19;if(land<=0)continue;place(c,cam,x,y,8.6);limb(c,[[-.45*land-.1,-.06],[-.06,-.09-.02*i],[.12+.05*land,-.03],[.17,.08+.04*Math.sin(t*4+i)],[.12,.16]],[.03,.024,.019,.012,.002])}
   if(enter>.2){place(c,cam,DX+1.5*enter,0,7.8);const k=ss(.2,1,enter),h=[.2+.7*k,-1.6];longArm(c,[-1.0,-1.9],[1.9,1.5],{l:.8*k,h:.55,sp:.3,cu:.7,t,seed:55});if(k>.3)lantern(c,bone(bone([-1.0,-1.9],1.9,1.05*.8*k),1.5,1.15*.8*k),.12*Math.sin(t*3),flick(t)*k,S,t,1.1);longArm(c,[-1.0,-1.5],[1.9,1.6+.2*Math.sin(t*2)],{l:1.0*ss(.2,1,enter),h:.9,sp:.5,cu:.4,t,seed:51})}}},
 {rim:1.1,fog:.08,top:.6,draw:c=>{const wp=walkPose(rx,1),P=run>0?{...STAND,...wp,lean:.35,la:-1.1*Math.sin(wp.f),le:1.2,ra:.9*Math.sin(wp.f),re:.9,wind:.3,head:-.1}:{...STAND,d:-1,lean:-.16*ss(2,4,t),head:-.15,la:.3+1.0*ss(3,4,t),le:1.3*ss(3,4,t),ra:.2,re:.8*ss(3,4,t),dx:.008*ss(2,6,t)*noise(t*19,1),wind:0};
   child(c,cam,1.2+rx+.35*ss(4,5.6,jerk(t,4)),7.4,P,t,.78)}},
 {blur:14,fog:.1,draw:c=>{place(c,cam,0,0,3);c.fillRect(cam.x+1.75,-3.4,.4,4)}}];
 S.fade=1-ss(8.6,9,t);return S}

// the one who was planted in episode one
const planted={...STAND,d:-1,lh:.03,lk:0,rh:-.03,rk:0,la:-2.45,le:-.45,ra:2.5,re:.4,lean:-.06,head:-.3,turn:1,neck:.05,wind:.1};
function rooted(c,cam,x,z,p,t){place(c,cam,x,gy(x,z),z);c.scale(1.6,1.6);human(c,p,t,null);for(const[px,py,a,s,i]of[[.33,-1.97,-.3,1,5],[-.27,-2,.25,1.1,6],[-.3,-1.7,.9,.5,1],[.33,-1.7,-1,.55,2],[.08,-1.62,-.15,.6,7]])twig(c,[px,py],Math.PI+a,s,i);for(const k of[-1,1])limb(c,[[k*.05,-.12],[k*.35,.02],[k*.75,.1]],[.07,.035,.01])}
// branch arms that close over the child
const shelter=(c,k,t)=>{for(const[i,a,b]of[[0,[-2.7,-2.9],[-1.55,-.35]],[1,[2.7,2.9],[1.5,.25]],[2,[-2.3,-2.6],[-1.15,-.05]],[3,[2.3,2.5],[1.1,.0]]]){const A=mix(a,b,k),s=[(i%2?.2:-.2),-1.9-(i>1?-.3:0)];const[e,w]=longArm(c,s,A,{l:1.0,w:.55,h:.6,sp:.8,cu:.45*(i%2?1:-1),t:t*.2,seed:i+70});twig(c,e,A[0]+.6,1.15,i);twig(c,w,A[1]-.5,1.0,i+3);twig(c,w,A[1]+.7,.7,i+5);twig(c,[(s[0]+e[0])/2,(s[1]+e[1])/2],A[0]-.8,.85,i+2);twig(c,[(e[0]+w[0])/2,(e[1]+w[1])/2],A[1]+.9,.8,i+4)}};

// ---------- E: the flight, and a tree that remembers.
function e2E(t){const stopT=6.2,v=3.4,run=Math.min(t,stopT),x=-14+v*run,tx=x>0?x:v*stopT-14,TX=v*stopT-14+.35;
 const cam={F:1500,x:lerp(-13,TX-.6,ss(0,7,t)),y:lerp(-1.25,-1.6,ss(5,9,t)),z:lerp(-.8,.4,ss(5,11,t)),hor:.55,roll:.04*(1-ss(5,7,t))};
 const red=ss(1,3,t)*(1-ss(6,9,t));
 const S={cam,light:{x:.55,y:.4,i:1,r:ss(6.5,9,t)*.2,c:mix(PAL.bone,PAL.blood,red)},rk:.9};
 const w=walkPose(run*v,1),arrive=ss(stopT-.1,stopT+.4,t),close=ss(7.0,9.0,jerk(t,6,.4));
 const P=mix({...STAND,...w,lean:.36,la:-1.1*Math.sin(w.f),le:1.2,ra:.9*Math.sin(w.f),re:.9,wind:.35},{...STAND,lean:.45,head:.35,lh:1.5,lk:2.3,rh:.5,rk:1.9,la:.9,le:1.6,ra:1.0,re:1.5,wind:.05},arrive);
 const gx=Math.min(x-5.5+.5*run*.4,TX-7),glow=ss(8.5,9.5,t);
 S.layers=[
 {haze:.7,fog:.48,top:.3,draw:c=>{wood(c,cam,t,44,36,160,471,{s:1.3,x:-6});ground(c,cam,44,{t})}},
 {haze:.3,fog:.45,top:.45,draw:c=>{wood(c,cam,t,22,22,75,491,{x:-6});ground(c,cam,22,{t})}},
 {haze:.04,fog:.32,top:.6,rim:.9,draw:c=>{ground(c,cam,9.6,{t,g:.2});if(t<6.6){place(c,cam,gx,0,11);const q=gallop(t);creature(c,q,t);lantern(c,[1.6,-.9],.4*Math.sin(t*9),flick(t),S,t,1.2)}
   else{const s=stride((t-6.6)*.55,{br:.6});place(c,cam,TX-7+(t-6.6)*.55,0,11);creature(c,s,t);carry(c,s,.1*Math.sin(t*2),flick(t)*(1-.0*glow),S,t)}}},
 {rim:1.1,fog:.2,top:.7,draw:c=>{rooted(c,cam,TX,8.6,planted,t);place(c,cam,x>TX-.3?TX-.3:x,0,8.3);c.scale(.68,.68);human(c,P,t,null)}},
 {rim:.9,draw:c=>{place(c,cam,TX,0,8.1);c.scale(1.25,1.25);if(t>6.4)shelter(c,close,t);ground(c,cam,7.9,{t,g:.3,dy:.06})}},
 {blur:18,fog:.15,draw:c=>{for(let i=0;i<9;i++)tree(c,cam,-13+i*3.6,3.4,i+4,{t,s:.9})}}];
 return S}

// ---------- F: the tree takes back the light.
function e2F(t){const cam={F:1500,x:lerp(-.7,.5,ss(0,11,t)),y:-1.55,z:lerp(-.2,.9,ss(0,6,t))-1.4*ss(10,16,t),hor:.55};
 const stare=ss(3.4,3.55,jerk(t,8)),take=ss(5.6,5.9,jerk(t,8,.35)),fold=ss(6.3,8.4,jerk(t,6,.4)),free=ss(9.2,10.4,t),walk=Math.max(0,t-10.8);
 const S={cam,light:{x:.56,y:.38,i:lerp(.8,1,free),r:.22},rk:.9};
 const search={...CR,hip:1.5,lean:.85,hunch:.3,neck:-.7,tilt:kf(jerk(t,5),[[.6,-.6],[1.4,.8],[2.4,-.3],[3,1.5]]),fl:[-.5,0],fr:[.3,0],al:[-.4,.3],ar:[1.5,1.7],br:.5,eyes:1.1*ss(1.2,1.5,t),sw:.12,wr:.3};
 const gone={...CR,hip:.55,lean:1.4,hunch:.5,neck:-1.4,tilt:2.2,fl:[-.8,0],fr:[.2,0],bend:[-1,1],al:[-1.8,-1.2],ar:[-1.4,-.6],br:1.3,sw:.2,eyes:0,mouth:1.8*(1-ss(7.8,8.4,t))};
 const cr=mix(search,gone,fold),cx=lerp(-4.6,-2.6,ss(0,3,jerk(t,4)))-1.4*take;
 const lit=flick(t)*(1+.0*take);
 const WP=walkPose(walk*.6),K={...STAND,...(walk>0?WP:{}),lean:.05,head:.05,ra:1.0,re:.55,la:walk>0?-.3*Math.sin(WP.f):.05,wind:.1,turn:kf(t,[[13.2,1],[13.55,-1]]),lan:t>9.6?flick(t):null,ls:1.2,swing:.15*Math.sin(walk*4)};
 S.layers=[
 {haze:.76,fog:.5,top:.4,draw:c=>{wood(c,cam,t,50,16,66,511,{s:1.2});ground(c,cam,48,{t})}},
 {haze:.45,fog:.55,top:.45,draw:c=>{wood(c,cam,t,30,11,42,531,{gap:[-3,4]});ground(c,cam,30,{t})}},
 {haze:.05,fog:.34,top:.6,rim:.9,draw:c=>{ground(c,cam,9.8,{t,g:.2});place(c,cam,cx,0,9.4);creature(c,cr,t);if(t<5.75)carry(c,cr,.08*Math.sin(t*2),lit,S,t)}},
 {rim:1.2,fog:.18,top:.7,draw:c=>{rooted(c,cam,1.6,8.6,{...planted,turn:kf(t,[[4.2,1],[4.55,-1]]),head:kf(t,[[4,-.3],[5,.15]])},t)}},
 {rim:1.1,draw:c=>{place(c,cam,1.6,0,8.1);c.scale(1.25,1.25);const k=1-ss(8.8,10,t);shelter(c,k,t);
   if(t>=5.75&&t<9.6){const hx=lerp(-2.6,-.55,ss(5.9,9.4,jerk(t,5))),hy=lerp(-1.4,-.95,ss(5.9,9.4,t));longArm(c,[-.2,-1.9],[-1.6,-1.0-.3*ss(7,9,t)],{l:1,w:1.2,h:.8,sp:.6,cu:.6,t:0,seed:90});lantern(c,[hx,hy],0,lit*(1.0),S,t,1.2)}}},
 {rim:1.3,fog:.1,draw:c=>{const x=1.0-walk*.6*.68/.68;place(c,cam,walk>0?1.0-walk*.55:1.0,0,8.0);c.scale(.68,.68);const q={...K,d:-1};if(t<9.2){Object.assign(q,{lean:.45,head:.35,lh:1.5,lk:2.3,rh:.5,rk:1.9,la:.9,le:1.6,ra:1.0,re:1.5,lan:null})}human(c,q,t,S);ground(c,cam,7.7,{t,g:.25,dy:.08})}},
 {blur:9,fog:.3,top:.7,draw:c=>{tree(c,cam,-5.2,9,9,{t,s:.8});tree(c,cam,5.6,10,12,{t,s:.85})}},
 {draw:title('KEEP IT LIT',.93,ss(12.5,13.6,t),t-10)}];
 S.fade=t>15.2?0:1;return S}

ORDER=[['A',e2A],['B',e2B],['C',e2C],['D',e2D],['E',e2E],['F',e2F]];
