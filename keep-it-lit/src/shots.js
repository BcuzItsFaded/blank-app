// KEEP IT LIT — seven shots, 24 fps. Every shot is a pure function of time.
const DURATION=84,CUT={A:0,B:11,C:21,D:32,E:40,E2:46.5,F:54,F2:67,G:71.6};
const flick=(t,b=1)=>b*(.88+.12*noise(t*7,1)+.10*noise(t*17,2));
// a lantern that gutters out during each [start,end]
const gutter=(t,w)=>{let k=1;for(const[a,b]of w)if(t>a-.7&&t<b+.4){const s=t<a?1-.55*ss(a-.7,a,t)*(.5+.5*Math.sign(noise(t*22,9))):t<b?0:ss(b,b+.4,t);k=Math.min(k,s)}return k};
const wood=(c,cam,t,z,n,span,seed,o={})=>{for(let i=0;i<n;i++){const x=((i+.5)/n-.5)*span+(hash(i+seed)-.5)*span/n*.9+(o.x||0);if(o.gap&&x>o.gap[0]&&x<o.gap[1])continue;tree(c,cam,x,z+(hash(i+seed+9)-.5)*z*.12,i+seed,{t,s:(o.s||1)*(.8+.5*hash(i+seed+3))})}};

// ---------- A: the forest. Slow crane-down and push; one tree turns to watch.
function shotA(t){const cam={F:1500,x:lerp(-1.2,.6,ss(0,12,t)),y:lerp(-4.6,-2.5,ss(0,10,t)),z:lerp(-7,0,t/11),hor:.60};
 const S={cam,light:{x:.52,y:.40,i:lerp(.55,1,ss(0,4,t)),r:.20},fade:ss(.2,3,t),rk:.75};
 const x=-4.6+t*.62,w=walkPose(t*.62),lan=flick(t);const turn=jerk(Math.max(0,t-7.2),4);
 const cp=mix(TREEPOSE,{...TREEPOSE,neck:-.5,tilt:-.55,hunch:.28,lean:.10,al:[-1.9,-2.5],ar:[2.0,2.5]},ss(0,2,turn));
 const ti=ss(2.6,4.6,t)*(1-ss(7.4,9,t));
 S.layers=[
 {haze:.80,fog:.5,top:.45,draw:c=>{wood(c,cam,t,52,17,70,11,{s:1.2});ground(c,cam,50,{t,dx:.06})}},
 {haze:.55,fog:.62,top:.45,par:.08,draw:c=>{wood(c,cam,t,34,11,44,31,{gap:[-3.2,4]});ground(c,cam,34,{t})}},
 {haze:.28,fog:.5,top:.55,par:.12,rim:.5,draw:c=>{ground(c,cam,24,{t});wood(c,cam,t,25,8,34,51,{gap:[-6,6]});tree(c,cam,-5.6,24,4,{t});place(c,cam,5.1,gy(5.1,24),24);creature(c,cp,t);
   place(c,cam,x,gy(x,22),22);human(c,{...w,lean:.07,la:-.2*Math.sin(w.f),ra:.75,re:.5,wind:.16,lan,ls:1.15,swing:.18*Math.sin(w.f*1)},t,S)}},
 {haze:.10,fog:.45,top:.62,par:.2,draw:c=>{ground(c,cam,13,{t,g:.35});tree(c,cam,-6.1,13,7,{t,s:1.1});tree(c,cam,6.4,13.5,2,{t,s:1.15})}},
 {haze:0,fog:.32,blur:9,top:.7,par:.3,draw:c=>{tree(c,cam,-3.7,5.5+0,9,{t,s:.95});tree(c,cam,4.6,6.2,12,{t,s:1});ground(c,cam,5.5,{t,g:.4,dy:.75})}},
 {haze:.0,fog:0,draw:c=>{if(ti>0){c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.font='92px Fell';c.letterSpacing=(20+t*1.6)+'px';c.textAlign='center';const g=Math.round(255*ti*.62);c.fillStyle=`rgba(${g},${Math.round(g*.24)},${Math.round(g*.06)},${ti*.96})`;c.fillText('KEEP IT LIT',W/2+14,H*.925)}}}];
 return S}

// ---------- B: tracking. Something keeps step behind the trees. It stops when they stop.
function shotB(t){const tw=Math.min(t,5.2)+.35*ss(5.2,5.9,t)*0,dist=tw*.72+.25*ss(5.2,5.9,t),stop=ss(5.0,5.8,t);
 const x=-2+dist,cam={F:1500,x:x+lerp(.9,-.35,ss(3,8.6,t)),y:-1.35,z:lerp(-.9,.5,ss(4,10,t)),hor:.55,roll:.02*ss(6,9,t)};
 const S={cam,light:{x:.30,y:.44,i:.95,r:0},rk:.8};const w=walkPose(dist),look=jerk(Math.max(0,t-6.6),9);
 const lan=flick(t)*gutter(t,[[5.75,5.95],[8.6,8.72]]);
 const P=mix({...w,lean:.08,la:-.38*Math.sin(w.f),le:.25,ra:.8,re:.55,wind:.16,head:.08+.02*Math.sin(w.f*2),turn:1,swing:.2*Math.sin(w.f)},{...STAND,la:-.1,le:.5,ra:.95,re:.75,lean:-.02,head:.0,turn:kf(t,[[6.7,1],[7.05,-1]]),swing:.12*Math.sin(t*5)*Math.exp(-(t-5.2)*.4),bob:.004*noise(t*18,1),neck:.02*ss(6.7,7.2,t)},stop);
 // stalker: same gait, a beat late, then a frozen half-step disguised as a tree
 const td=Math.max(0,dist*1.0-.25),q=Math.PI*td/WALK/2.4,cx=x-3.3+.75*ss(8,8.25,t),step=(a)=>[.75*Math.sin(a),-.28*Math.max(0,Math.cos(a))];
 const go={...CR,br:.9,hip:1.86,lean:.22,hunch:.22,neck:-.35,tilt:.25,fl:step(q),fr:step(q+Math.PI),sw:.09,al:[.35*Math.sin(q)-.1,.35*Math.sin(q)+.25],ar:[-.35*Math.sin(q)+.1,-.35*Math.sin(q)+.4]};
 const cr=mix(go,{...TREEPOSE,fl:go.fl,fr:go.fr,hip:1.9},ss(5.95,6.25,jerk(t,7)));cr.tilt+=1.2*ss(8.9,9.3,jerk(t,8));cr.neck-=.9*ss(8.9,9.3,jerk(t,8));
 S.layers=[
 {haze:.72,fog:.55,top:.3,draw:c=>{wood(c,cam,t,40,22,90,71,{s:1.25});ground(c,cam,40,{t})}},
 {haze:.45,fog:.55,top:.35,par:.1,draw:c=>{wood(c,cam,t,24,17,60,91);ground(c,cam,24,{t})}},
 {haze:.17,fog:.42,top:.5,par:.14,rim:.6,draw:c=>{place(c,cam,cx,gy(cx,15),15);creature(c,cr,t);wood(c,cam,t,15.5,10,34,123,{s:.9});ground(c,cam,15,{t})}},
 {haze:.02,fog:.28,top:.72,par:.2,rim:1,draw:c=>{ground(c,cam,7.6,{t,g:.2});place(c,cam,x,gy(x,7.5),7.5);human(c,{...P,lan},t,S);ground(c,cam,7.2,{t,g:.24,dy:.09})}},
 {haze:0,fog:.2,blur:16,top:.75,par:.4,draw:c=>{for(let i=0;i<5;i++)tree(c,cam,-5.5+i*3.4,3.2,i+5,{t,s:.9})}}];
 return S}

// ---------- C: face to face. Each time the lantern dies it is closer.
const OUT=[[2.5,3.05],[4.7,5.3],[6.8,7.5]];
function shotC(t){const k=gutter(t,OUT),lan=flick(t)*k,ph=t<2.8?0:t<5?1:t<7.2?2:3,u=jerk(Math.max(0,t-7.9),5,.25);
 const vz=ss(7.6,10.8,t);// dolly-zoom: retreat while the lens tightens
 const z0=lerp(-.8,.5,ss(0,7,t))-3.2*vz,zc=8.6,F=lerp(1420,1420*(zc-z0)/(zc-.5),vz);
 const cam={F,x:.35+.02*noise(t*1.3,4),y:-1.7-.35*vz,z:z0,hor:lerp(.49,.60,vz),roll:-.05*vz};
 const S={cam,light:{x:.42,y:.36,i:lerp(.20,.95,k),r:.26},rk:.85};
 const pos=[[-3.6,30],[-2.3,20],[-1.9,13],[-1.35,8.6]][ph];
 const fold={...CR,hip:.95,lean:1.05,hunch:.38,neck:-.9,tilt:.2,fl:[-.55,0],fr:[.35,0],bend:[-1,1],al:[.55,-.45],ar:[1.0,-.1],br:.55,sw:.2},
  rise={...CR,hip:2.0,lean:-.04,hunch:.05,neck:.02,tilt:0,al:[-.75,.35],ar:[.85,-.3],sp:.55,br:1.1,sw:.24,fl:[-.3,0],fr:[.32,0],eyes:0,cu:.35};
 let cr=[TREEPOSE,mix(TREEPOSE,{...CR,al:[-1.6,-2.4],ar:[1.9,2.3],neck:.1,tilt:-.5,br:1},.8),{...CR,br:.9,tilt:.75,neck:.3,al:[-.45,.35],ar:[.4,-.1],hunch:.2},mix(fold,rise,ss(.1,1.7,u))][ph];cr={...cr};
 if(ph==3){const s=jerk(Math.max(0,t-9.0),10,.4);cr.tilt+=1.5*ss(.1,.3,s)-3.0*ss(.45,.65,s)+1.5*ss(.85,1.05,s);cr.eyes=ss(9.5,9.7,t)*1.15;cr.mouth=1.7*ss(9.8,10.7,t);cr.glow=0;cr.px=.03*noise(jerk(t,14)*9,2)}
 else cr.tilt+=.35*ss(.0,.2,jerk(Math.max(0,t-[9,3.9,6][ph]),7));
 const fear=ss(2.8,8,t),back=.55*ss(7.7,9.6,jerk(t,3,.8)),hx=1.75+back,bw=walkPose(back);
 const P={...STAND,d:-1,lh:.12+bw.lh*.3*(vz>0&&vz<1?1:0),lk:.10+.25*fear*vz,rh:-.16,rk:.08+.3*vz,la:.2+1.7*ss(8.8,9.5,t),le:.7+.9*ss(8.8,9.5,t),ra:1.15+.25*fear,re:.35,lean:-.10*fear-.13*vz,head:-.05-.25*vz,wind:.12,dx:.007*fear*noise(t*19,1),swing:.10*fear*noise(t*8,3)};
 S.layers=[
 {haze:.76,fog:.5,top:.3,draw:c=>{wood(c,cam,t,46,15,64,171,{s:1.3});ground(c,cam,46,{t})}},
 {haze:ph==0?.42:.5,fog:.5,top:.4,par:.1,draw:c=>{wood(c,cam,t,29,9,40,191,{gap:[-5,1.5]});if(ph==0){place(c,cam,pos[0],gy(pos[0],30),pos[1]);creature(c,cr,t)}ground(c,cam,29,{t})}},
 {haze:.24,fog:.42,top:.5,par:.14,rim:.6,draw:c=>{tree(c,cam,-6.6,18,3,{t});tree(c,cam,5.8,17,8,{t});if(ph==1){place(c,cam,...[pos[0],gy(pos[0],20)],20);creature(c,cr,t)}ground(c,cam,17.5,{t})}},
 {haze:.06,fog:.34,top:.62,par:.2,rim:.9,draw:c=>{if(ph>1){place(c,cam,pos[0],gy(pos[0],pos[1]),pos[1]);creature(c,cr,t)}ground(c,cam,ph==2?12.5:8.4,{t,g:.22})}},
 {haze:0,fog:.22,top:.75,par:.3,rim:1,draw:c=>{place(c,cam,hx,.02,6.4);human(c,{...P,lan},t,S);ground(c,cam,6.1,{t,g:.25,dy:.08})}},
 {haze:0,fog:.14,blur:14,top:.75,par:.4,draw:c=>{tree(c,cam,-2.9,4.2,6,{t,s:.8});tree(c,cam,3.6,4.4,10,{t,s:.8})}}];
 return S}

// ---------- D: close-up. Fingers settle on the shoulder, one at a time.
function shotD(t){const cam={F:1500,x:0,y:0,z:0,hor:.5};const push=1+.13*ss(0,8,t),lan=.55*flick(t)*(1-.5*ss(6.6,7.6,t));
 const S={cam,light:{x:.60,y:.40,i:.95,r:.41},rk:.8,lan:{x:W*.66,y:H*1.05,i:lan}};
 const wide=ss(2.2,2.6,t),sc=455*push,bx=W*.47-20*push,by=H*.53;
 const breath=Math.sin(t*(3.2+1.6*ss(2,6,t)));
 const eye=.55+.75*wide-(t>1.1&&t<1.22?.5:0)-(t>5.0&&t<5.1?.9:0);
 const o={tremble:ss(2,6,t)*1.2,breath,nod:.03-.05*wide-.10*ss(5.6,7.4,t),jaw:.03+.03*breath*(1-wide)+.10*wide+.12*ss(6.4,7.3,t),eye:Math.max(0,eye),glint:.7+.3*noise(t*6,3)};
 const puff=(c,t0)=>{const a=(t-t0)/2.2;if(a<0||a>1)return;for(let i=0;i<9;i++){const r=(.03+.20*a*(.5+hash(i+t0)))*sc,x=bx+(.42+.75*Math.sqrt(a)*(.5+.6*hash(i*3+t0)))*sc,y=by+(.24+.10*a-(.30*a)*hash(i*7+t0))*sc,g=c.createRadialGradient(x,y,0,x,y,r),q=.075*Math.pow(1-a,1.5)*ss(0,.12,a);g.addColorStop(0,`rgba(150,165,155,${q})`);g.addColorStop(1,'rgba(150,165,155,0)');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}};
 const reach=ss(1.2,4.2,jerk(t,5,.5)),out=0;
 S.layers=[
 {haze:.62,fog:.5,blur:10,top:.2,draw:c=>{const k={F:1500,x:.3*ss(0,8,t),y:-3.6,z:0,hor:.45};wood(c,k,t,26,9,34,231,{s:1.2})}},
 {haze:.10,fog:.40,blur:7,top:.35,par:.2,draw:c=>{// its head, out of focus, sliding in behind the shoulder
   const a=ss(4.6,7.6,jerk(t,4,.6));c.setTransform(330*push,0,0,330*push,lerp(-260,330,a),H*1.62+60*(1-a));creature(c,{...CR,hip:1.9,lean:.12,hunch:.2,neck:.25,tilt:.15+.75*ss(6.1,6.5,t),br:.9,sw:.3,al:[-.2,.2],ar:[-.2,.2],eyes:1.1*a,mouth:.4*a+1.1*ss(6.8,7.7,t)},t)}},
 {haze:.0,fog:.10,top:.7,rim:1.15,draw:c=>{c.setTransform(sc,0,0,sc,bx,by);bust(c,o,t)}},
 {haze:0,fog:.12,top:.7,rim:1.3,draw:c=>{// hand: each finger lands separately
   const s=sc,wx=lerp(-1.95,-1.02,reach),wy=lerp(-.35,.30,reach)-.05*Math.sin(t*2)*(1-reach),n=[wx,wy];c.setTransform(s,0,0,s,bx,by+o.breath*.012*sc*reach);
   limb(c,[[wx-1.6,wy-.55],[wx-.75,wy-.30],n],[.10,.075,.058]);
   for(let i=0;i<5;i++){const land=ss(0,.16,t-(3.9+i*.33)),lift=.35*(1-land)+(t>5.8?.16*Math.max(0,Math.sin((t-5.8)*9-i*1.1))*(1-ss(6.9,7.1,t)):0),grip=.22*ss(7.0,7.3,t);
     const a=1.12-.21*(i-1.2)*.9+lift,l=[.30,.40,.42,.38,.31][i]*(i==4?.8:1),p1=bone(n,a+.45,l*.62),p2=bone(p1,a-.35-grip,l*.72),p3=bone(p2,a-1.0-grip*2+lift*.3,l*.62);limb(c,[n,p1,p2,p3],[.050,.036,.028,.005])}}},
 {haze:0,fog:0,draw:c=>{c.setTransform(1,0,0,1,0,0);for(const q of[.5,2.45,3.9,5.1,6.1,6.9])puff(c,q)}}];
 S.flash=0;return S}

// ---------- E: the run. It chases on all fours, joints bending the wrong way.
function gallop(t){const f=t*Math.PI*2*2.1,cyc=(o,cx)=>{const p=((f/(2*Math.PI)+o)%1+1)%1;return p<.45?[cx+lerp(.75,-.75,p/.45),0]:[cx+lerp(-.75,.75,ss(.45,1,p)),-.62*Math.sin((p-.45)/.55*Math.PI)]};
 const b=.10*Math.sin(f),hip=1.35+b,lean=1.42+.13*Math.sin(f+1),p={...CR,hip,lean,hunch:.10+.08*Math.sin(f),neck:-.95,sw:.10,br:.75,fl:cyc(0,-.25),fr:cyc(.14,-.05),bend:[-1,-1],sp:.5,cu:.3};
 const pel=[0,-hip],s1=bone(pel,Math.PI-lean,.5),s2=bone(s1,Math.PI-lean-p.hunch,.42),sh=bone(s2,Math.PI-lean-p.hunch*2,.28);
 p.al=ik([sh[0]-.1,sh[1]+.05],[cyc(.52,sh[0]+.25)[0],cyc(.52,0)[1]-.12],1.05,1.15,1);p.ar=ik([sh[0]+.1,sh[1]+.05],[cyc(.68,sh[0]+.35)[0],cyc(.68,0)[1]-.12],1.05,1.15,1);p.wl=p.wr=1.0;
 p.tilt=1.5+.5*Math.sign(noise(jerk(t,9)*4,3))*(noise(t*3,6)>.1?1:0)+.2*Math.sin(f);return p}
function shotE(t){const v=4.6,x=t*v,gap=lerp(5.4,2.3,ss(.4,5.6,t)),cx=x-gap,r=ss(0,2.5,t),fall=t>3.5&&t<4.4?Math.sin((t-3.5)/.9*Math.PI):0;
 const sh=.045,cam={F:1500,x:x-lerp(.2,1.0,ss(0,4,t))+sh*noise(t*9,1),y:-1.45+sh*noise(t*11,2),z:lerp(-1.6,.2,ss(0,6,t)),hor:.58,roll:.05*noise(t*1.4,5)+.045};
 const S={cam,light:{x:.66,y:.50,i:1.1,r:0,c:mix(PAL.bone,PAL.blood,r)},emb:PAL.ember,rk:1.0};
 const w=walkPose(x,1),lan=flick(t)*(.75+.25*noise(t*14,7));
 const P={...w,lean:.34+.30*fall,la:-1.15*Math.sin(w.f),le:1.25,ra:.8+.55*Math.sin(w.f)+.5*fall,re:.7,wind:.42,head:-.12,turn:t>2.1&&t<2.9?-1:1,swing:-.55+.5*Math.sin(w.f*1.0+.6),lan};
 S.layers=[
 {haze:.70,fog:.45,top:.3,par:.03,draw:c=>{wood(c,cam,t,44,40,190,271,{s:1.3,x:18});ground(c,cam,44,{t})}},
 {haze:.38,fog:.45,top:.4,par:.06,draw:c=>{wood(c,cam,t,22,26,90,301,{x:14});ground(c,cam,22,{t})}},
 {haze:.12,fog:.32,top:.55,par:.10,rim:.6,draw:c=>{wood(c,cam,t,13,13,54,331,{x:14,s:.9});ground(c,cam,13,{t})}},
 {haze:0,fog:.24,top:.7,par:.12,rim:1,draw:c=>{ground(c,cam,8.4,{t,g:.2});place(c,cam,cx,.02,8);creature(c,gallop(t),t);place(c,cam,x,.02,7.8);human(c,P,t,S);ground(c,cam,7.6,{t,g:.24,dy:.07});
   // torn leaves & sod kicked up behind the claws
   for(let i=0;i<26;i++){const a=(t*1.7+hash(i))%1,q=Math.floor(t*1.7+hash(i));place(c,cam,cx-.4+hash(q+i*3)*2-a*2.2,-(1.3*hash(q+i)*4*a*(1-a)),7.9);c.fillRect(-.02,-.02,.05*hash(i+9),.035)}}},
 {haze:0,fog:.14,blur:22,top:.75,par:.3,draw:c=>{for(let i=0;i<16;i++)tree(c,cam,-4+i*2.7+hash(i)*1.2,3.0,i+3,{t,s:.9})}}];
 return S}

// ---------- E2: the house. The door shuts, and the whole treeline lowers its arms.
function house(c,door,t){c.beginPath();c.moveTo(-2.6,.3);c.lineTo(-2.45,-2.7);c.lineTo(-3.0,-2.6);c.lineTo(-.95,-5.7);c.lineTo(-.35,-4.7);c.lineTo(-.2,-6.3);c.lineTo(.35,-6.35);c.lineTo(.38,-3.7);c.lineTo(.8,-3.05);c.lineTo(2.7,-3.2);c.lineTo(3.2,-2.0);c.lineTo(2.65,-2.05);c.lineTo(2.7,.3);c.fill();
 c.fillRect(-.99,-6.6,.06,1.1);c.beginPath();c.moveTo(-1.25,-6.35);c.lineTo(-.7,-6.4);c.lineTo(-.7,-6.33);c.lineTo(-1.25,-6.28);c.fill();
 c.globalCompositeOperation='destination-out';for(const[x,y,w,h]of[[-1.35,-4.0,.62,.8],[1.45,-2.2,.7,.75]]){c.fillRect(x,y,w,h)}c.globalCompositeOperation='source-over';
 for(const[x,y,w,h]of[[-1.35,-4.0,.62,.8],[1.45,-2.2,.7,.75]]){c.fillRect(x+w/2-.03,y,.06,h);c.fillRect(x,y+h*.45,w,.06)}
 if(door>0){c.fillStyle=`rgba(255,80,20,${Math.min(1,door*2)*.8})`;c.fillRect(-.35,-1.75,.8*door,1.8);c.fillStyle='#000'}
 c.fillRect(-1.0,-.12,2.1,.4)}
function shotE2(t){const cam={F:1500,x:lerp(-1.1,.6,ss(0,7,t)),y:lerp(-1.7,-3.0,ss(0,7,t)),z:lerp(0,-4.0,ss(1.5,7.5,t)),hor:.68,roll:.015*(1-ss(0,2,t))};
 const S={cam,light:{x:.56,y:.42,i:1.05,r:.30,c:PAL.blood},rk:.95};
 const hx=2.4,x=Math.min(hx-.15,-4.1+t*3.2),inn=x>hx-.2,door=t<1.5?0:t<2.2?ss(1.5,1.7,t):1-ss(2.35,2.5,t),w=walkPose(x+20,1);
 const u=jerk(Math.max(0,t-3.4),4,.3),low=i=>ss(.0,.5,u-hash(i+3)*1.0);
 const up=i=>({...TREEPOSE,al:[-2.3-.3*hash(i),-2.9],ar:[2.5+.2*hash(i+5),2.8],tilt:.9*(i%2?1:-1),neck:.6*(i%2?1:-1)}),dn=i=>({...CR,al:[-.18,.05],ar:[.18,-.04],br:.85,tilt:(hash(i+2)-.5)*.9*ss(2.0,2.2,u),eyes:0});
 const pack=(c,l)=>l.forEach(([X,Z,i])=>{place(c,cam,X,gy(X,Z),Z);const s=.95+.3*hash(i);c.scale(i%2?s:-s,s);creature(c,mix(up(i),dn(i),low(i)),t+i)});
 S.layers=[
 {haze:.66,fog:.48,top:.35,draw:c=>{wood(c,cam,t,50,14,66,371,{s:1.3});ground(c,cam,48,{t})}},
 {haze:.34,fog:.48,top:.45,par:.08,rim:.5,draw:c=>{pack(c,[[-9.4,30,1],[-6.6,31,2],[-3.4,30,3],[7.4,30,4],[10.4,31,5]]);ground(c,cam,30,{t})}},
 {haze:.06,fog:.36,top:.6,par:.12,rim:.7,draw:c=>{place(c,cam,hx,gy(hx,23)+.1,23);house(c,door,t);if(!inn){place(c,cam,x,.05,22);human(c,{...w,lean:.36,la:-1.1*Math.sin(w.f),le:1.2,ra:.8,re:.7,wind:.4,swing:-.4,lan:flick(t)},t,S)}else S.lan={x:screen(cam,hx,-1,22)[0],y:screen(cam,hx,-1,22)[1],i:.75*door};ground(c,cam,21.5,{t,g:.3})}},
 {haze:0,fog:.32,top:.68,par:.2,rim:.9,draw:c=>{pack(c,[[-5.1,13.5,7],[-2.6,14.5,8],[6.9,14,9]]);ground(c,cam,13.3,{t,g:.3})}},
 {haze:0,fog:.18,blur:9,top:.75,par:.3,draw:c=>{ground(c,cam,6,{t,g:.4,dy:.55})}}];
 S.fade=1-ss(7.1,7.45,t);return S}

// ---------- F: indoors. Their shadow is a second late. Then it stops pretending.
const roomLayer=(c,cam,t,knock)=>{// door at left, window frame at right, furniture
 place(c,cam,-3.05+knock*.03,0,8.6);c.fillRect(-.62,-2.35,.09,2.36);c.fillRect(.53,-2.35,.09,2.36);c.fillRect(-.70,-2.44,1.4,.12);c.globalAlpha=.80;c.fillRect(-.55,-2.33,1.1,2.33);c.globalAlpha=1;c.beginPath();c.arc(.40,-1.05,.05,0,7);c.fill();c.fillRect(-.52,-1.42,1.04,.05);
 };
const winPanes=(c,cam,t,i)=>{place(c,cam,3.55,-1.65,8.9);c.fillStyle=`rgba(196,220,206,${i})`;c.fillRect(-.62,-.95,1.24,1.65);c.fillStyle='#000';c.save();c.beginPath();c.rect(-.62,-.95,1.24,1.65);c.clip();c.save();c.translate(.55,1.4);c.rotate(-.25+.02*noise(t,3));c.scale(.42,.42);c.fill(TREES[3]);c.restore();c.restore();c.fillRect(-.70,-1.03,1.4,.09);c.fillRect(-.74,.68,1.48,.12);c.fillRect(-.70,-1,.09,1.75);c.fillRect(.61,-1,.09,1.75);c.fillRect(-.03,-.95,.06,1.65);c.fillRect(-.62,-.22,1.24,.05)};
function shotF(t){const kn=[1.7,2.25,2.8].reduce((a,q)=>a+(t>q?Math.exp(-(t-q)*14)*Math.cos((t-q)*60):0),0);
 const cam={F:1450,x:lerp(-1.0,-.25,ss(3.5,9,t)),y:-1.28-.12*ss(6,11,t)+.012*kn,z:lerp(.9,.1,ss(5.5,11,t)),hor:.55,roll:-.045*ss(6,11,t)};
 const lan=flick(t,.95)*gutter(t,[[5.15,5.28]])*(1-.35*ss(8,12.6,t));
 const S={cam,room:1,wallZ:9,light:{x:.5,y:.3,i:.34,r:0},amb:[.006,.009,.010],rk:.9,exp:2.0};
 const wp=screen(cam,3.55,-1.7,8.9);S.light.x=wp[0]/W;S.light.y=wp[1]/H;
 const lx=-.35,lz=6.6;
 // the performance, as a function of time — the shadow samples it late
 const act=q=>{const a={...STAND,wind:.02,lean:-.06,head:-.08,la:-.3,le:-.05,ra:-.25,re:.0,lh:.16,lk:.05,rh:-.05,rk:.0,bob:.012*Math.sin(q*6.5)*(1-ss(4,6,q)*.6)};
  const jolt=[1.7,2.25,2.8].reduce((s,k)=>s+(q>k?Math.exp(-(q-k)*7):0),0);a.lean+=.10*jolt;a.head+=.16*jolt;
  const step=ss(3.2,4.4,q);const b=mix(a,{...a,lean:.10,head:.22,la:.1,le:.9,ra:.35,re:.75,lh:.14,rh:-.12},step);
  const wave=ss(4.7,5.05,q)*(1-ss(6.1,6.4,q));b.ra=lerp(b.ra,2.35,wave);b.re=lerp(b.re,.45,wave)+.30*wave*Math.sin(q*9)*0;b.head-=.12*wave;b.dx=.55*step;return b};
 const P=act(t);const late=act(t-lerp(0,1.15,ss(3.4,4.8,t)));
 // reaction: slow look back at the wall, then recoil to the floor
 const lk=ss(7.3,8.1,t),re=ss(9.6,10.05,t);let Q=mix(P,{...P,turn:kf(t,[[7.4,1],[7.75,-1]]),head:.26*1,lean:.0},lk);
 Q=mix(Q,{...STAND,turn:-1,hipY:.30,sit:1,lh:1.35,lk:1.75,rh:1.1,rk:.75,lean:-.62,head:.42,la:-1.0,le:-.2,ra:2.1,re:.55,wind:.02,dx:.70},re);if(re<.02){delete Q.hipY;delete Q.sit}else{Q.hipY=lerp(.88,.27,re);Q.sit=re>.5}
 Q.dx+=.006*ss(6,10,t)*noise(t*20,1);
 const px=-2.35,sx=px+.55;
 const m=jerk(Math.max(0,t-6.6),5,.3),gr=ss(0,2.6,m),tw=.05*noise(jerk(t,12)*7,1);
 S.layers=[
 {haze:0,rim:0,draw:c=>{winPanes(c,cam,t,.17)}},
 // cast shadow: starts as theirs, outgrows them
 {shadow:1,blur:7,draw:c=>{const sw=1.0+.012*noise(t*8,2);place(c,cam,sx+1.0+.35*gr,0,8.95);const k=1.42*sw+.18*gr;c.scale(k,k);
   const hum={...late,neck:.62*ss(.4,2.2,m),head:lerp(late.head,.95*Math.sign(Math.sin(m*3+.4)),ss(1.2,1.8,m))+tw*gr,lean:lerp(late.lean,.0,gr),ra:lerp(late.ra,.15,ss(0,.4,m)),re:lerp(late.re,.05,ss(0,.4,m)),la:lerp(late.la,-.12,ss(0,.4,m)),le:lerp(late.le,0,ss(0,.4,m)),wind:.03};
   human(c,{...hum,dx:0},t,null);
   const s=[0,-1.42],G=(a,b)=>ss(a,b,m);
   if(m>.5){const arms=[[[-1.7,-2.7],.5,1.4],[[1.75,2.65],.9,1.9],[[-2.5,-1.2],1.7,2.7],[[2.35,1.25],2.1,3.1]];
    arms.forEach(([A,a,b],i)=>{const g=G(a,b);if(g>.01)longArm(c,[s[0]+(i%2?.12:-.12),s[1]],[A[0]*lerp(.3,1,g)+tw,A[1]*lerp(.2,1,g)-tw+(i==3?-.55*ss(3.2,4.6,m):0)],{l:g*.92,w:.95,h:.85*g,sp:.5,cu:(i%2?1:-1)*(.35+.15*Math.sin(t*3+i)),t,seed:i+20})})}
   }},
 {haze:.02,rim:.7,draw:c=>{roomLayer(c,cam,t,kn);
   place(c,cam,1.95,0,8.2);c.fillRect(-.55,-.82,1.1,.06);for(const q of[-.48,.42])c.fillRect(q,-.8,.06,.8);c.fillRect(.1,-1.0,.05,.2);c.fillRect(.06,-.86,.13,.05)/*candle, unlit*/;
   place(c,cam,2.95,0,7.9);c.save();c.rotate(.02);c.fillRect(-.24,-.5,.5,.05);c.fillRect(-.24,-1.15,.05,1.15);c.fillRect(.21,-.5,.05,.5);for(const q of[-1.1,-.9,-.72])c.fillRect(-.24,q,.05,.04);c.restore();}},
 {haze:0,rim:1.1,fog:.10,top:.6,draw:c=>{place(c,cam,px,0,7.6);human(c,Q,t,null);
   place(c,cam,lx,0,lz);const kx=0;lantern(c,[0,-.50],0,lan,S,t,1.5)}},
 {haze:0,fog:.14,blur:16,top:.75,par:.3,draw:c=>{place(c,cam,0,0,3.0);const r=cam.x;c.fillRect(r-2.3,-3.4,.42,4);c.fillRect(r+1.55,-.62,1.2,1.2);c.beginPath();c.arc(r+1.9,-.72,.16,0,7);c.fill()}}];
 S.fade=ss(0,.5,t);return S}

// ---------- F2: the flame. Shadow fingers cross the boards, lift off them, and pinch.
function shotF2(t){const cam={F:1500,x:.0,y:-.62,z:lerp(.0,.45,ss(0,4,t)),hor:.31,roll:.03};const pin=ss(3.55,3.72,t);
 const lan=flick(t,.95)*(1-.55*ss(1.8,3.4,t)*(.6+.4*Math.abs(noise(t*15,2))))*(1-pin);
 const S={cam,room:1,wallZ:6,light:{x:.95,y:.15,i:.12,r:0},amb:[.004,.006,.007],rk:1.1,exp:2.1,lan:{x:0,y:0,i:0}};
 const u=ss(0,3.2,jerk(t,5,.55)),up=ss(2.3,3.4,jerk(t,8,.5));
 const lx=-.28,lz=3.0;const p0=screen(cam,lx,-.33,lz);S.ray=[p0[0]/H,p0[1]/H];
 S.layers=[
 {shadow:1,blur:12,draw:c=>{// on the wall: the shape it belongs to now
   place(c,cam,1.5,.35,6);c.scale(1.05,1.05);creature(c,{...CR,hip:1.3,lean:-.35,hunch:-.12,neck:-.3,tilt:-.5+.7*ss(1.4,1.7,t),br:.35,sw:.26,al:[-1.1,-.75],ar:[.9,.2],arm:.9},t)}},
 {shadow:1,blur:3,draw:c=>{// flat on the floorboards
   const f=(x,z)=>{const q=screen(cam,x,0,z);return q};c.setTransform(1,0,0,1,0,0);const n=[lerp(2.4,.62,u),lerp(3.9,3.15,u)];
   const seg=(a,b,w1,w2)=>{const A=f(...a),B=f(...b);limb(c,[A,B],[w1,w2])};seg([3.4,4.8],n,34,24);
   for(let i=0;i<5;i++){const k=(i-2)/2,wig=.06*noise(t*4+i,8),a=[n[0]-.30,n[1]+k*.62+wig],b=[a[0]-.27,a[1]+k*.12-.03],d=[b[0]-.24+.07*Math.abs(k),b[1]-k*.10];seg(n,a,20,13);seg(a,b,13,9);seg(b,d,9,2)}}},
 {haze:0,rim:1.2,draw:c=>{place(c,cam,lx,0,lz);lantern(c,[0,-.50],0,lan,S,t,1.5);}},
 {haze:0,rim:1.5,fog:.10,top:.6,draw:c=>{// now solid: rises off the floor and closes on the glass
   if(up>0){place(c,cam,0,0,2.75);const w=[lerp(.75,.13,up)-.07*pin,lerp(.25,-.36,up)+.04*pin];limb(c,[[1.5,.55],[lerp(1.0,.66,up),lerp(.35,-.50,up)],w],[.075,.055,.036]);
    for(let i=0;i<5;i++){const a=-1.75+(i-2)*.24*(1-.55*pin)+.05*noise(t*5+i,3),l=.17-.012*Math.abs(i-2),p1=bone(w,a-.35,l),p2=bone(p1,a+.45+.35*pin,l*.95),p3=bone(p2,a+1.15+.55*pin,l*.8);limb(c,[w,p1,p2,p3],[.026,.019,.014,.003])}}}}];
 S.fade=t>3.74?0:1;return S}

// ---------- G: the same path, the same light. Someone else is carrying it.
function shotG(t){const cam={F:1500,x:lerp(.9,-1.0,ss(0,12,t)),y:lerp(-2.3,-2.0,t/12),z:lerp(1.0,5.4,ss(0,12,t)),hor:.52};
 const S={cam,light:{x:.52,y:.40,i:lerp(.35,1,ss(1.6,5,t)),r:.22},rk:.8};
 const lit=ss(1.9,2.05,t)*(.6+.4*ss(2.05,3,t)),lan=flick(t)*lit,x=-5.4+t*.62,q=Math.PI*t*.62/1.25,st=a=>[.62*Math.sin(a),-.24*Math.max(0,Math.cos(a))];
 const stop=ss(8.4,8.7,jerk(t,8)),A=Math.min(t,8.5),X=-5.6+A*.72,Qp=Math.PI*A*.72/1.25;
 const cr={...CR,br:.5,hip:1.92+.03*Math.sin(2*Qp),lean:.16,hunch:.25,neck:lerp(-.1,.0,stop),tilt:.10+.10*Math.sin(Qp)-(.10)*stop,fl:st(Qp),fr:st(Qp+Math.PI),sw:.11,al:[-.3*Math.sin(Qp),.15-.3*Math.sin(Qp)],ar:[.75,1.15],wr:.35,sp:.3,cu:.5,eyes:1.15*stop,mouth:1.1*ss(8.9,9.6,t)};
 // the traveller, planted: arms dragged up into branches, still trying to turn round
 const tx=1.9,tr=jerk(Math.max(0,t-5.5),6,.3),tk=.05*noise(jerk(t,10)*6,2);
 const tp={...STAND,d:-1,lh:.03,lk:0,rh:-.03,rk:0,la:-2.45+tk,le:-.45,ra:2.5,re:.4+tk,lean:-.06,head:-.30+.5*ss(.6,1.0,tr)+tk,turn:1,neck:.05,wind:.10+.04*noise(t,3)};
 S.layers=[
 {haze:.80,fog:.5,top:.45,draw:c=>{wood(c,cam,t,52,17,70,11,{s:1.2});ground(c,cam,50,{t,dx:.06})}},
 {haze:.55,fog:.62,top:.45,par:.08,draw:c=>{wood(c,cam,t,34,11,44,31,{gap:[-3.2,4]});ground(c,cam,34,{t})}},
 {haze:.10,fog:.40,top:.55,par:.12,rim:.7,draw:c=>{ground(c,cam,24,{t});wood(c,cam,t,25,8,34,51,{gap:[-6,6]});place(c,cam,X,gy(X,21),21);c.save();creature(c,cr,t);c.restore();
   // lantern hangs from its right hand
   const pel=[0,-cr.hip],s1=bone(pel,Math.PI-cr.lean,.5),s2=bone(s1,Math.PI-cr.lean-cr.hunch,.42),sh=bone(s2,Math.PI-cr.lean-cr.hunch*2,.28),e=bone([sh[0]+cr.sw,sh[1]+.05],cr.ar[0],1.05),h=bone(e,cr.ar[1],1.24);lantern(c,h,.12*Math.sin(Qp)*(1-stop),lan,S,t,1.35)}},
 {haze:.03,fog:.40,top:.62,par:.2,rim:1,draw:c=>{place(c,cam,tx,gy(tx,14),14);human(c,tp,t,null);// growth
   const s=[.03,-1.42];twig(c,[.33,-1.97],Math.PI-.3,1.0,5);twig(c,[-.27,-2.0],Math.PI+.25,1.1,6);twig(c,[-.30,-1.70],Math.PI+.9,.5,1);twig(c,[.33,-1.7],Math.PI-1,.55,2);twig(c,[.08,-1.62],Math.PI-.15,.6,7);for(const k of[-1,1])limb(c,[[k*.05,-.12],[k*.35,.02],[k*.75,.10]],[.07,.035,.01]);
   ground(c,cam,13.6,{t,g:.32});tree(c,cam,-5.6,13,7,{t,s:1.1})}},
 {haze:0,fog:.32,blur:9,top:.7,par:.3,draw:c=>{tree(c,cam,-3.4,9.5,9,{t,s:.8});tree(c,cam,4.0,10,12,{t,s:.85});ground(c,cam,9,{t,g:.35,dy:.55})}}];
 S.fade=(t<1.9?.0+.10*ss(.8,1.9,t):1)*(t>10.7?0:1);return S}

const ORDER=[['A',shotA],['B',shotB],['C',shotC],['D',shotD],['E',shotE],['E2',shotE2],['F',shotF],['F2',shotF2],['G',shotG]];
function renderFrame(t){let k=ORDER[0];for(const o of ORDER)if(t>=CUT[o[0]])k=o;const S=k[1](t-CUT[k[0]]);S.cam.x=S.cam.x;compose(t,S)}
