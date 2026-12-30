// THE LAST SHOW — one seat taken. The clowns wait for a laugh.
DURATION=66;CUT={A:0,B:7,C:16,D:26,H:35,R:41,E:49,P:51.6,F:58};
const GRN=[.66,1,.6],GAMB=[.004,.012,.005],GEMB=[.55,.95,.5],NOSE='rgb(240,30,18)';
const ring=o=>({cam:o.cam,room:1,wallZ:11,amb:GAMB,emb:GEMB,exp:2.0,rk:.8,...o,light:{c:GRN,x:.5,y:.12,i:.2,...o.light},lan:{x:0,y:0,i:0,...o.lan}});
const at=(c,cam,x,z,k=1,y=0)=>{place(c,cam,x,y,z);c.scale(k,k)};
const hole=c=>{c.globalCompositeOperation='destination-out'},solid=c=>{c.globalCompositeOperation='source-over'};

// front view. x = how far it has stopped pretending (0 a clown .. 1 the thing in a clown suit)
function clown(c,o,t){const{x=0,tilt=0,al=.35,ar=.35,el=.3,er=.3,grin=.5,eyes=1,bow=0,hat=1}=o;
 const hip=-.78-x*1.05,sh=hip-.62-x*.25+bow*.3,hx=bow*.1,hy=sh-.34-x*.55+bow*.25;
 for(const s of[-1,1]){const P=[[s*.14,hip],[s*(.22+x*.75),lerp(hip*.52,hip-.1,x)],[s*(.2+x*.25),lerp(-.1,-.45,x)],[s*(.22+x*.62),-.05]];
  limb(c,P,[.24-x*.14,.2-x*.14,.11-x*.07,.05]);c.beginPath();c.ellipse(P[3][0]+s*.13,-.07,.23,.085,0,0,7);c.fill();if(x>.3)for(const i of[1,2]){c.beginPath();c.arc(...P[i],.06,0,7);c.fill();twig(c,P[i],-Math.PI/2+s*1.1,.3*x,i+(s>0?9:3))}}
 c.beginPath();c.ellipse(hx*.5,(hip+sh)/2,.32-x*.14,(hip-sh)/2+.08,0,0,7);c.fill();
 for(const[s,a,e]of[[-1,al,el],[1,ar,er]]){const L=.4+x*.5,S=[hx+s*(.22+.05*x),sh+.08],E=[S[0]+s*Math.sin(a)*L,S[1]+Math.cos(a)*L],H=[E[0]+s*Math.sin(a+e)*L,E[1]+Math.cos(a+e)*L];
  limb(c,[S,E,H],[.17-x*.08,.13-x*.08,.06]);const dir=Math.atan2(H[1]-E[1],H[0]-E[0]);for(let i=0;i<4;i++){const q=dir+(i-1.5)*.42,len=.14+x*.45,m=bone0(H,q,len*.55),n=bone0(m,q+(i-1.5)*.1+.3*x*noise(t*4+i,s+2),len*.55);limb(c,[H,m,n],[.07-x*.035,.04-x*.02,.008])}}
 if(x>0){limb(c,[[hx*.5,sh],[hx+.03*x,(sh+hy)/2],[hx,hy+.15]],[.11,.06,.08]);twig(c,[hx-.1,sh],-2.3,.6*x,31);twig(c,[hx+.1,sh],-.8,.6*x,32)}
 c.beginPath();for(let i=0;i<=28;i++){const a=i/28*Math.PI*2,r=(i%2?1:.8);const px=hx+Math.cos(a)*.42*r,py=sh-.02+Math.sin(a)*.15*r;i?c.lineTo(px,py):c.moveTo(px,py)}c.fill();
 for(let i=0;i<3;i++){c.fillStyle=NOSE;c.beginPath();c.arc(hx*.6,sh+.22+i*.17,.035,0,7);c.fill();c.fillStyle='#000'}
 c.save();c.translate(hx,hy);c.rotate(tilt);
 c.beginPath();c.ellipse(0,0,.23,.27+.07*x,0,0,7);c.fill();
 if(hat===2){c.beginPath();c.moveTo(-.34,.3);c.bezierCurveTo(-.46,-.24,-.24,-.48,.06,-.47);c.bezierCurveTo(.2,-.52,.36,-.56,.45,-.46);c.bezierCurveTo(.36,-.36,.44,-.1,.34,.3);c.fill()}
 else for(const s of[-1,1])for(const[u,v,r]of[[.27,-.06,.13],[.35,.06,.1],[.29,.15,.08],[.33,-.18,.085]]){c.beginPath();c.arc(s*u,v,r,0,7);c.fill()}
 if(hat===1){c.beginPath();c.moveTo(-.15,-.21);c.quadraticCurveTo(-.02,-.62,.19,-.7);c.quadraticCurveTo(.1,-.5,.15,-.21);c.fill();c.beginPath();c.arc(.2,-.72,.065,0,7);c.fill()}
 if(eyes>0){hole(c);for(const s of[-1,1]){c.beginPath();c.moveTo(s*.09,-.17);c.lineTo(s*.13,-.07);c.lineTo(s*.09,.02);c.lineTo(s*.05,-.07);c.closePath();c.fill()}solid(c);for(const s of[-1,1]){c.beginPath();c.arc(s*.09,-.07,.018*Math.min(eyes,1.4),0,7);c.fill()}}
 if(grin>0){const g=Math.min(grin,1.6),w=.15+.03*g,d=.04+.09*g;hole(c);c.beginPath();c.moveTo(-w,.07-.03*g);c.quadraticCurveTo(0,.12,w,.07-.03*g);c.quadraticCurveTo(0,.12+d*1.6,-w,.07-.03*g);c.fill();solid(c);
  for(let i=-3;i<=3;i++){const u=i*w/4,v=.09-.03*g*(u*u)/(w*w);c.beginPath();c.moveTo(u-.018,v-.008);c.lineTo(u,v+.02+d*.25);c.lineTo(u+.018,v-.008);c.fill()}}
 c.fillStyle=NOSE;c.beginPath();c.arc(0,.025,.052,0,7);c.fill();c.fillStyle='#000';c.restore()}
const bone0=(p,a,l)=>[p[0]+Math.cos(a)*l,p[1]+Math.sin(a)*l];

const candle=(c,cam,x,z,y,t)=>{at(c,cam,x,z,1,y);c.fillRect(-.022,-.2,.044,.2);c.fillStyle=`rgba(215,255,170,${.8+.2*flick(t)})`;c.beginPath();c.ellipse(.008*noise(t*9,2),-.27,.028,.07*flick(t),0,0,7);c.fill();c.fillStyle='#000'};

// the man who came in: side view. sit 0..1
const MAN={...STAND,wind:0,ra:.15,la:.05},SIT={lh:1.5,lk:1.5,rh:1.35,rk:1.4,ra:.6,re:.9,la:.5,le:.9,lean:.05};
const bench=(c,cam,x,z)=>{at(c,cam,x,z);c.fillRect(-.6,-.5,1.2,.08);c.fillRect(-.52,-.45,.07,.45);c.fillRect(.45,-.45,.07,.45)};
const benches=(c,cam)=>{for(let r=0;r<3;r++)for(let i=-6;i<=6;i++){at(c,cam,i*1.35+r*.6,10.6,1,-r*.42);c.fillRect(-.55,-.34,1.1,.06);c.fillRect(-.45,-.3,.05,.3);c.fillRect(.4,-.3,.05,.3)}};
// canvas roof and poles
const canvasTop=(c,cam,t)=>{at(c,cam,0,10.9);for(let i=-9;i<9;i+=2){c.beginPath();c.moveTo(0,-6.6);c.lineTo(i*.82,-3.1);c.quadraticCurveTo((i+.5)*.82,-3.5,(i+1)*.82,-3.1);c.closePath();c.fill()}
 for(const x of[-4.6,4.6])c.fillRect(x-.08,-6,.16,6);c.lineWidth=.02;c.strokeStyle='#000';c.beginPath();c.moveTo(-4.6,-3.9);c.quadraticCurveTo(0,-3.3,4.6,-3.9);c.stroke();for(let i=1;i<14;i++){const u=i/14,x=-4.6+9.2*u,y=-3.9+1.2*u*(1-u);c.beginPath();c.moveTo(x-.12,y);c.lineTo(x+.12,y);c.lineTo(x,y+.24);c.fill()}};
// spotlight from the roof onto a point of the floor
function spot(cam,S,x,on,z=8){const p=screen(cam,x,-1.2,11);S.lan={x:p[0],y:p[1],i:1.0*on};
 return{draw:c=>{if(on<.03)return;const a=screen(cam,x*.3,-6,z),l=screen(cam,x-1.1,0,z),r=screen(cam,x+1.1,0,z);c.setTransform(1,0,0,1,0,0);const g=c.createLinearGradient(0,a[1],0,l[1]);g.addColorStop(0,`rgba(190,255,180,${.2*on})`);g.addColorStop(1,`rgba(160,255,150,${.05*on})`);c.fillStyle=g;c.beginPath();c.moveTo(a[0]-8,a[1]);c.lineTo(a[0]+8,a[1]);c.lineTo(...r);c.lineTo(...l);c.fill()}}}
const words=(s,y,a,col)=>c=>{if(a<=0)return;c.setTransform(1,0,0,1,0,0);c.font='88px Fell';c.letterSpacing='18px';c.textAlign='center';c.fillStyle=`rgba(${col.map(v=>Math.round(v*a))},${a})`;c.fillText(s,W/2+9,H*y)};

// ---------- A: the tent is lit. Nobody is queueing.
function lcA(u){const t=u*8/7;const cam={F:1500,x:lerp(-1.2,.7,ss(0,8,t)),y:-1.8,z:lerp(-2.6,1.0,ss(0,8,t)),hor:.58},x=kf(t,[[0,-4.6],[7.4,1.1]]),w=walkPose((x+4.6)*.9);
 const S={cam,light:{x:.3,y:.3,i:.85,r:.15,c:GRN},amb:GAMB,emb:GEMB,rk:.8,fade:ss(0,1.4,t),lan:(p=>({x:p[0],y:p[1],i:.9*flick(t)}))(screen(cam,1.3,-1.2,10.5))};
 S.layers=[{haze:.55,fog:.4,top:.4,draw:c=>{wood(c,cam,t,36,10,54,23);ground(c,cam,36,{t,g:0})}},
 {haze:.3,rim:1,draw:c=>{at(c,cam,1.3,10);c.beginPath();c.moveTo(-4,0);c.lineTo(-3.6,-2.6);c.quadraticCurveTo(-1.6,-3.3,0,-5.4);c.quadraticCurveTo(1.6,-3.3,3.6,-2.6);c.lineTo(4,0);c.moveTo(-.9,0);c.quadraticCurveTo(-.35,-1.2,0,-2.5);c.quadraticCurveTo(.35,-1.2,.9,0);c.fill('evenodd');
   c.fillRect(-.03,-6.2,.06,.9);c.beginPath();c.moveTo(0,-6.2);c.lineTo(.6+.05*noise(t*3,1),-6.02);c.lineTo(0,-5.85);c.fill();
   for(let i=0;i<=22;i++){const u=i/22,px=-3.6+7.2*u,py=-2.6-2.8*Math.pow(1-Math.abs(u-.5)*2,1.5);if(hash(i+4)<.2)continue;c.fillStyle=`rgba(215,255,170,${.45+.45*flick(t+i*3)})`;c.beginPath();c.arc(px,py,.05,0,7);c.fill()}c.fillStyle='#000';ground(c,cam,10,{t,g:.1})}},
 {rim:2,fog:.1,draw:c=>{at(c,cam,x,9.3);human(c,{...MAN,...w,head:-.1},t,null);ground(c,cam,9.1,{t,g:0,dy:.05})}},
 {draw:words('THE  LAST  SHOW',.17,ss(1.2,2.4,t)*(1-ss(6.4,7.5,t)),[150,225,140])}];
 return S}

// ---------- B: one man, one clown.
function lcB(t){const cam={F:1500,x:lerp(-.5,.4,ss(0,10,t)),y:-1.6,z:lerp(-.6,.8,ss(2,10,t)),hor:.58};
 const on=ss(1.2,1.3,t)*flick(t,.95),S=ring({cam,fade:ss(0,.4,t)});const b=spot(cam,S,1.0,on);
 const bow=ss(2.4,3.2,t)*(1-ss(3.9,4.6,t)),honk=ss(5.0,5.2,t)*(1-ss(5.7,6,t)),wait=ss(6.4,6.6,jerk(t,8,.3));
 S.layers=[{haze:.55,draw:c=>canvasTop(c,cam,t)},{haze:.3,draw:c=>benches(c,cam)},b,
 {rim:1.4,draw:c=>{if(on<.5)return;at(c,cam,1.0,8);clown(c,{bow,al:lerp(.35,1.9,bow),ar:lerp(.35,.2,bow)+honk*1.2,er:honk*2.4,tilt:wait*.55+.15*Math.sin(t*3)*(1-wait),grin:.45+.5*wait,eyes:1},t);
   if(t>4.4&&t<6.4)for(let i=0;i<3;i++){const p=(t*1.3+i/3)%1;c.beginPath();c.arc(-.55+1.1*p,-2.25-.9*Math.sin(p*Math.PI),.085,0,7);c.fill()}}},
 {rim:1.6,draw:c=>{bench(c,cam,-2.3,7.6);at(c,cam,-2.3,7.6,.95);human(c,{...MAN,...SIT,head:kf(t,[[1,.1],[2,-.1],[6.6,-.05],[7.2,.25]])},t,null)}}];
 return S}

// ---------- C: every blink of the light, more of them.
function lcC(t){const cam={F:1500,x:.012*noise(t*13,2)*ss(6,9,t),y:-1.6,z:lerp(.2,.9,ss(0,10,t)),hor:.58,roll:-.03*ss(4,9,t)};
 const offs=[[1.6,2.0],[3.8,4.2],[5.8,6.2],[7.6,8.1]],on=offs.some(([a,b])=>t>a&&t<b)?0:flick(t,.95),n=offs.filter(([a])=>t>a).length;
 const S=ring({cam});const b=spot(cam,S,.4,on);
 const C=[[1.0,8,1,0],[2.9,8.6,.95,1],[-.3,9,.92,2],[3.8,7.6,1,2],[1.9,7.2,1,3],[-4.6,9.6,.9,3],[-.7,7.3,1,4],[.7,6.9,1.02,4]];
 S.layers=[{haze:.55,draw:c=>canvasTop(c,cam,t)},{haze:.3,draw:c=>benches(c,cam)},b,
 {rim:1.4,draw:c=>{if(!on)return;C.forEach(([x,z,k,from],i)=>{if(n<from)return;at(c,cam,x,z,k);clown(c,{tilt:(hash(i)-.5)*1.1*(n>0),al:.2+1.6*(hash(i+2)>.65),ar:.2+.4*hash(i+5),el:hash(i+7),grin:.4+n*.22,eyes:1},t)})}},
 {rim:1.6,draw:c=>{bench(c,cam,-2.3,7.1);at(c,cam,-2.3,7.1,.95);const up=ss(6.2,6.5,jerk(t,9));human(c,{...MAN,...SIT,head:.1-.3*up,lean:-.18*up,ra:.6+1.6*up,dx:.012*noise(t*22,1)*up,d:t>4.2&&t<5.8?-1:1},t,null)}}];
 return S}

// ---------- D: the first one drops the act. He laughs, because he has to.
function lcD(t){const cam={F:1500,x:lerp(.2,-.2,ss(0,9,t)),y:-1.55,z:lerp(.6,-.4,ss(1,5,t))+.5*ss(7,9,t),hor:.6,roll:.035*ss(2,6,t)};
 const x=ss(1.0,4.6,jerk(t,6,.35)),over=ss(5.0,6.2,jerk(t,7,.35)),laugh=ss(6.4,6.8,t),shake=laugh*Math.abs(Math.sin(t*13));
 const S=ring({cam,light:{i:.3}});const b=spot(cam,S,.3,flick(t)*gutter(t,[[.9,1.05],[4.6,4.75]]));
 S.layers=[{haze:.55,draw:c=>canvasTop(c,cam,t)},{haze:.3,draw:c=>benches(c,cam)},b,
 {rim:1.2,haze:.12,draw:c=>{[[-4.6,9.6,0],[3.4,9.2,1],[4.6,9.6,2],[-3.9,10.2,3]].forEach(([px,z,i])=>{at(c,cam,px,z,.9);clown(c,{tilt:(hash(i)-.5),grin:.9+.4*laugh*Math.abs(Math.sin(t*9+i)),al:.3+i%2,ar:.3},t)})}},
 {rim:1.5,draw:c=>{at(c,cam,lerp(.9,-.3,over),7.8,1);clown(c,{x,bow:over*.9,tilt:kf(jerk(t,8,.4),[[1,0],[1.3,1.2],[2.4,-1],[3.4,.4],[5.4,-.5],[7,.25]]),al:.4+x*1.1-over*.5,ar:.4+x*1.1,el:x*1.2,er:x*1.2-over*1.4,grin:.7+x*.9,eyes:1.2,hat:1},t)}},
 {rim:1.7,draw:c=>{bench(c,cam,-2.1,7);at(c,cam,-2.1,7,.95);human(c,{...MAN,...SIT,head:-.45*ss(2,4,t)-.15*shake,lean:-.2*ss(2,4,t)+.05*shake,ra:2.2-.5*shake,re:1.6,la:1.0+shake*.6,dx:.008*noise(t*24,1)},t,null)}}];
 S.fade=t>8.7?0:1;return S}

// ---------- H: the lights fail. It is on the roof now, and nearer at every flash.
function lcH(t){const FL=[.5,1.5,2.4,3.2,3.9,4.5,5.0,5.4],n=FL.filter(q=>t>=q).length,lit=n&&t-FL[n-1]<.3+.02*n?1:0;
 const cam={F:1500,x:.02*noise(t*15,4),y:-1.6,z:.2+.09*n,hor:.58,roll:.04*(n%2?1:-1)*(n>3)};
 const S=ring({cam,light:{x:.5,y:.3,i:lit?.55:.04},lan:(p=>({x:p[0],y:p[1],i:lit?.75:.03}))(screen(cam,0,-2.2,11))});S.emb=lit?GEMB:[.1,.2,.1];
 const k=Math.min(n,7),X=[5.2,4.0,3.0,2.1,1.2,.3,-.5,-1.2][k],Y=[-5.6,-5.2,-4.7,-4.3,-3.9,-3.6,-3.3,-3.05][k];
 S.layers=[{haze:.55,draw:c=>canvasTop(c,cam,t)},{haze:.3,draw:c=>benches(c,cam)},
 {rim:1.6,draw:c=>{at(c,cam,X,8,.7+.03*k,Y);c.rotate((hash(k+2)-.5)*.5);c.scale(1,-1);clown(c,{x:1,tilt:(hash(k)-.5)*2,al:1.2+hash(k+4),ar:1.2+hash(k+6),el:hash(k)-.2,er:hash(k+9),grin:1+k*.08,eyes:1.4},t)}},
 {rim:1.7,draw:c=>{const back=Math.min(n,6)*.14;bench(c,cam,-.6,7.6);at(c,cam,-1.7-back,7.2,.95);human(c,{...MAN,...walkPose(back*3),head:-.5,lean:-.15,ra:2.0,re:.6,la:.7,dx:.014*noise(t*24,1)},t,null)}}];
 S.fade=t>5.75?0:1;return S}

// ---------- R: one small flame. He thinks he is alone with it.
function lcR(t){const cam={F:1500,x:lerp(.3,-.2,ss(0,8,t)),y:-1.6,z:lerp(.2,1.9,ss(1,6.5,t)),hor:.6};
 const turn=ss(5.7,6.0,jerk(t,9)),down=ss(1.4,5.2,jerk(t,4,.45));
 const S=ring({cam,exp:1.35,light:{x:.62,y:.2,i:.04},lan:(p=>({x:p[0],y:p[1],i:(.32+.08*down)*flick(t)*gutter(t,[[3.3,3.45],[6.55,6.62]])}))(screen(cam,-.1,-1.5,11))});
 S.layers=[{haze:.55,draw:c=>canvasTop(c,cam,t)},{haze:.25,draw:c=>benches(c,cam)},
 {rim:2,draw:c=>{if(down<=0)return;at(c,cam,.75-.2*turn,7.9,1.15,lerp(-8.6,-5.75,down));c.scale(1,-1);clown(c,{x:1,tilt:.25*Math.sin(t*1.3)*(1-turn)+turn*1.1,al:.25,ar:.35,el:.15,er:.1,grin:.35+.5*ss(4,5.5,t)+.75*turn,eyes:.5+.9*turn},t)}},
 {rim:1.8,draw:c=>{const d=t>5.75?1:-1;at(c,cam,-.55,7.6,.95);human(c,{...MAN,d,head:d>0?-.1:.12+.06*Math.sin(t*1.7),ra:1.35,re:.5,la:.2,dx:.006*noise(t*20,2)},t,null);candle(c,cam,-.55+.52*d,7.55,-1.12,t)}}];
 S.fade=t>6.7?0:ss(0,.5,t);return S}

// ---------- E: the face.
function lcE(t){const cam={F:1500,x:.03*noise(t*12,6),y:-1.7,z:0,hor:.56,roll:-.05},Z=lerp(7,2.2,ss(.3,2.4,jerk(t,8,.25)));
  const red=ss(.6,2.2,t),S=ring({cam,light:{x:.5,y:.4,i:.6,c:mix(GRN,PAL.blood,red)},lan:(p=>({x:p[0],y:p[1],i:1}))(screen(cam,0,-1.6,11))});S.emb=mix(GEMB,[1,.15,.08],red);
  S.layers=[{haze:.55,draw:c=>canvasTop(c,cam,t)},{rim:1.6,draw:c=>{at(c,cam,.05*Math.sin(t*9),Z);clown(c,{x:.25,tilt:.22*Math.sin(t*4),al:2.3,ar:2.3,el:.5,er:.5,grin:.8+.8*ss(1,2.2,t),eyes:1.4},t)}}];S.fade=t>2.4?0:ss(0,.1,t);return S}

// ---------- P: they do not wait for him any longer. They make the smile.
function lcP(t){const cam={F:1500,x:.006*noise(t*18,7),y:-1.7,z:lerp(-.3,.5,ss(0,6,t)),hor:.52};
 const pull=ss(1.6,3.8,jerk(t,5,.35)),paint=ss(3.9,4.3,t);
 const S=ring({cam,light:{x:.5,y:.45,i:.55,c:mix(GRN,PAL.blood,.55*paint)},lan:(p=>({x:p[0],y:p[1],i:.9*flick(t)}))(screen(cam,0,-1.7,11))});S.emb=mix(GEMB,[1,.2,.1],.55*paint);
 S.layers=[{haze:.55,blur:6,draw:c=>canvasTop(c,cam,t)},
 {rim:2,draw:c=>{at(c,cam,.012*noise(t*25,8),5,1,-1.7);
   c.beginPath();c.moveTo(-1.5,2);c.quadraticCurveTo(-1.3,.9,-.5,.75);c.bezierCurveTo(-1.0,.1,-.8,-1.05,.05,-1.05);c.bezierCurveTo(.9,-1.05,1.0,.1,.5,.75);c.quadraticCurveTo(1.3,.9,1.5,2);c.fill();
   hole(c);for(const s of[-1,1]){c.beginPath();c.ellipse(s*.25,-.22,.15,.1+.06*pull,0,0,7);c.fill()}
   const w=.26+.24*pull,cy=.3-.22*pull;c.beginPath();c.moveTo(-w,cy);c.quadraticCurveTo(0,.3-.05*pull,w,cy);c.quadraticCurveTo(0,.34+.5*pull,-w,cy);c.fill();solid(c);
   for(const s of[-1,1]){c.beginPath();c.arc(s*.25+.012*noise(t*14,s+3),-.22+.01*noise(t*17,s+5),.035-.012*pull,0,7);c.fill()}
   for(let i=-4;i<=4;i++){const u=i*w/5,v=lerp(.3,.28,pull)+(cy-.3)*(u*u)/(w*w);c.beginPath();c.moveTo(u-.03,v-.02);c.lineTo(u,v+.03+.11*pull);c.lineTo(u+.03,v-.02);c.fill()}
   if(paint>0){c.fillStyle=NOSE;c.globalAlpha=paint;c.beginPath();c.arc(0,.03,.11,0,7);c.fill();for(const s of[-1,1]){c.beginPath();c.moveTo(s*.25,-.08);c.lineTo(s*.29,.03);c.lineTo(s*.25,.15);c.lineTo(s*.21,.03);c.fill()}c.globalAlpha=1;c.fillStyle='#000'}
}},
 {rim:2.6,draw:c=>{at(c,cam,.012*noise(t*25,8),5,1,-1.7);const w=.26+.24*pull,cy=.3-.22*pull,reach=ss(.5,1.5,jerk(t,7,.4));for(const s of[-1,1]){const tip=[s*lerp(1.9,w+.01,reach),lerp(-.4,cy,reach)],wr=[tip[0]+s*.42,tip[1]+.2];limb(c,[[s*3.4,.6],[s*2.0,-.55-.3*(1-reach)],wr],[.2,.1,.12]);
    limb(c,[wr,[wr[0]-s*.18,wr[1]-.24],[tip[0]+s*.1,tip[1]-.08],tip],[.1,.07,.045,.02]);limb(c,[tip,[tip[0]-s*.06,tip[1]+.05]],[.035,.012]);
    for(let i=0;i<3;i++)limb(c,[wr,[wr[0]-s*(.05+.1*i),wr[1]-.42-.02*i],[tip[0]+s*(.2+.15*i),tip[1]-.55-.05*i+.03*noise(t*6+i,s+4)]],[.08,.045,.012])}}}];
 S.fade=t>6.0?0:ss(0,.25,t);return S}

// ---------- F: a new night, a new seat taken. He is in the ring now.
function lcF(t){const q=t,cam={F:1500,x:lerp(-.3,.5,ss(0,8,q)),y:-1.6,z:lerp(-.8,.9,ss(2,7,q)),hor:.58},on=ss(.8,.9,q)*flick(q,.95);
 const S=ring({cam,fade:ss(.2,.8,q)});const b=spot(cam,S,1.0,on);const look=ss(4.6,4.8,jerk(q,9));
 S.layers=[{haze:.55,draw:c=>canvasTop(c,cam,q)},{haze:.3,draw:c=>benches(c,cam)},b,
 {rim:1.2,haze:.12,draw:c=>{[[3.3,9.3,1],[4.5,9.6,2]].forEach(([px,z,i])=>{at(c,cam,px,z,.9);clown(c,{tilt:(hash(i)-.5),grin:.9,al:.3+i%2},t)})}},
 {rim:1.5,draw:c=>{if(on<.5)return;at(c,cam,1.0,8);const b=ss(1.6,2.4,q)*(1-ss(3.2,4,q));clown(c,{bow:b,al:lerp(.35,1.9,b),ar:.35,tilt:.6*look,grin:.5+.9*look,eyes:1,hat:2},t)}},
 {rim:1.6,draw:c=>{bench(c,cam,-2.3,7.6);at(c,cam,-2.3,7.6,.95);human(c,{...MAN,...SIT,head:.05},t,null);c.fillRect(-.14,-1.93,.34,.38);c.fillRect(-.25,-1.6,.56,.06)}},
 {draw:words('LAUGH',.93,ss(5.6,6.4,q),[235,35,22])}];
 if(q>6.4){S.layers=S.layers.slice(-1);S.lan.i=0;S.light.i=0;S.amb=[0,0,0]}
 // one last look
 if(q>7.25&&q<7.7){const c2={F:1500,x:.05*noise(t*30,9),y:-1.7,z:0,hor:.56},R=ring({cam:c2,light:{x:.5,y:.45,i:.8,r:0,c:PAL.blood},lan:(p=>({x:p[0],y:p[1],i:1}))(screen(c2,0,-1.7,11))});R.emb=[1,.15,.08];
  R.layers=[{rim:1.8,draw:c=>{at(c,c2,0,1.7,1,.03);clown(c,{tilt:.12,grin:1.6,eyes:1.4,al:.5,ar:.5,hat:2},t)}}];return R}
 return S}

ORDER=[['A',lcA],['B',lcB],['C',lcC],['D',lcD],['H',lcH],['R',lcR],['E',lcE],['P',lcP],['F',lcF]];
