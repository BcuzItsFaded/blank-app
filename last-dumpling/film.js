// ---------- sets ----------
const C_={wall:'#84b8aa',wains:'#a8653c',floor:'#dba066',beam:'#7c4527',night:'#232452',red:'#df3b2f',gold:'#ffc845'};
const V=(x,y,z)=>[x,y,z];
const RX=5,RZ=3.5,RH=3.6;
// person-shaped hole, in (z,y) on the left wall
const HOLE=[[0,2.72],[.24,2.66],[.36,2.45],[.37,2.2],[.36,2.0],[.27,1.86],[.24,1.78],[.6,1.98],[1.0,2.34],[1.12,2.22],[.72,1.8],[.2,1.5],[.15,1.02],[.5,.55],[.86,.2],[.72,.08],[.4,.36],[.02,.82],[-.3,.4],[-.66,.06],[-.82,.18],[-.46,.62],[-.15,1.04],[-.18,1.5],[-.66,1.74],[-1.12,2.14],[-1.02,2.28],[-.6,1.94],[-.24,1.78],[-.27,1.86],[-.36,2.0],[-.37,2.2],[-.35,2.46],[-.22,2.67]];
function wallQuad(a,b,h,n,deco,seed){const m=mul(add(a,b),.5);if(dot(n,sub(cam.p,m))<=0)return;
 const A=y=>[a[0],y,a[2]],B=y=>[b[0],y,b[2]];poly3([A(0),B(0),B(h),A(h)],C_.wall,{w:.03,seed});
 poly3([A(0),B(0),B(.95),A(.95)],C_.wains,{w:.022,seed:seed+4});const N=Math.round(len(sub(b,a))/.55);
 for(let i=1;i<N;i++){const p=lerp3(a,b,i/N);seg3(add(p,[0,.03,0]),add(p,[0,.92,0]),.012,'#5e341d',seed+i)}
 for(let i=0;i<N*2;i++){const p=lerp3(a,b,rnd(seed+i)),y=1.2+rnd(seed+i*3)*2;const d=mul(norm(sub(b,a)),.12);seg3(add(p,[0,y,0]),add(add(p,d),[0,y+.16,0]),.011,'#5f9688',seed+i)}
 deco&&deco();}
const onBack=(x,y)=>V(x,y,-RZ+.01);
function bowl(p,r,col='#f3efe6',o={}){const c=proj(p),s=c.s,q=clamp(Math.abs(dot(cam.F,[0,1,0]))+.06,.08,.9),R=r*s,h=r*.72*s;
 ctx.beginPath();ctx.moveTo(c.x-R,c.y-h);ctx.bezierCurveTo(c.x-R*.95,c.y-h*.1,c.x-R*.45,c.y,c.x-R*.4,c.y);ctx.lineTo(c.x+R*.4,c.y);ctx.bezierCurveTo(c.x+R*.45,c.y,c.x+R*.95,c.y-h*.1,c.x+R,c.y-h);ctx.fillStyle=col;ctx.fill();ctx.strokeStyle=INK;ctx.lineWidth=Math.max(1.5,.016*s);ctx.stroke();
 ctx.beginPath();ctx.ellipse(c.x,c.y-h,R,R*q,0,0,TAU);ctx.fillStyle=o.in||'#b5623a';ctx.fill();ctx.stroke();
 line2(c.x-R*.8,c.y-h*.55,c.x+R*.8,c.y-h*.55,.018*s,o.band||C_.red,3);}
function plate(p,r){const c=proj(p),R=r*c.s,q=clamp(Math.abs(cam.F[1])+.06,.08,.95);for(const k of[1,.7])blob2(c.x,c.y-.01*c.s,R*k,R*q*k,k==1?'#fff':'#e8f0f4',{w:.016*c.s,j:.4})}
function lantern(p,r,sw=0){const c=proj(p),s=c.s;ctx.save();ctx.translate(c.x,c.y);ctx.rotate(sw);line2(0,0,0,.35*s,.015*s);
 const g=ctx.createRadialGradient(0,.62*s,0,0,.62*s,1.5*s);g.addColorStop(0,'rgba(255,205,90,.42)');g.addColorStop(1,'rgba(255,190,80,0)');ctx.fillStyle=g;ctx.fillRect(-1.6*s,-s,3.2*s,3.4*s);
 blob2(0,.62*s,r*s,r*1.15*s,C_.red,{w:.022*s,seed:5});for(const k of[.62,.2])blob2(0,.62*s,r*s*k,r*1.15*s,null,{w:.012*s,seed:6,col:'#8d1b18'});
 ctx.fillStyle=INK;ctx.fillRect(-r*.45*s,(.62-r*1.2)*s,r*.9*s,.06*s);ctx.fillRect(-r*.45*s,(.62+r*1.1)*s,r*.9*s,.06*s);line2(0,(.62+r*1.15)*s,0,(.62+r*1.8)*s,.03*s,C_.gold);ctx.restore();}
function dumpling(p,r,rot=0,o={}){const c=proj(p),s=c.s*r;ctx.save();ctx.translate(c.x,c.y);
 if(o.glow){const g=ctx.createRadialGradient(0,0,0,0,0,s*4);g.addColorStop(0,`rgba(255,235,150,${.85*o.glow})`);g.addColorStop(1,'rgba(255,220,120,0)');ctx.fillStyle=g;ctx.fillRect(-s*4,-s*4,s*8,s*8);}
 ctx.rotate(rot);ctx.scale(s*(o.sx||1),s*(o.sy||1));ctx.lineJoin='round';
 ctx.beginPath();ctx.moveTo(-1.15,.25);ctx.bezierCurveTo(-1,-.55,-.45,-.8,0,-.8);ctx.bezierCurveTo(.45,-.8,1,-.55,1.15,.25);ctx.bezierCurveTo(.9,.75,-.9,.75,-1.15,.25);ctx.fillStyle='#fbe7bf';ctx.fill();
 ctx.fillStyle='rgba(214,140,70,.45)';ctx.beginPath();ctx.ellipse(0,.45,.85,.2,0,0,TAU);ctx.fill();ctx.fillStyle='rgba(255,255,255,.8)';ctx.beginPath();ctx.ellipse(-.45,-.2,.2,.09,-.6,0,TAU);ctx.fill();
 ctx.beginPath();ctx.moveTo(-1.15,.25);ctx.bezierCurveTo(-1,-.55,-.45,-.8,0,-.8);ctx.bezierCurveTo(.45,-.8,1,-.55,1.15,.25);ctx.bezierCurveTo(.9,.75,-.9,.75,-1.15,.25);ctx.strokeStyle=INK;ctx.lineWidth=.11;ctx.stroke();
 for(let i=-3;i<=3;i++)cline([[i*.27,-.74+Math.abs(i)*.09],[i*.25+.05,-.5+Math.abs(i)*.08],[i*.2,-.3+Math.abs(i)*.06]],.075);
 ctx.restore();if(o.steam)for(let k=-1;k<=1;k++){const P=[];for(let i=0;i<9;i++){const u=i/8;P.push({x:c.x+k*s*.6+Math.sin(u*5-T*3+k)*s*.22,y:c.y-s*1.1-u*s*1.7,w:s*.13*Math.sin(u*PI)+1})}ctx.globalAlpha=.7;ribbon(P,'#fff');ctx.globalAlpha=1;}}
function stool(x,z){const y=.46;put(depth(V(x,.25,z))+.3,()=>{for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])seg3(V(x+a*.13,y,z+b*.13),V(x+a*.19,0,z+b*.19),.05,C_.beam,a+b+9);box3(V(x,y,z),[.42,.07,.42],'#b5713f',{seed:31})})}
function table(c,rot,o={}){const R=rot||(v=>v);put(depth(c)+(o.bias??.25),()=>{for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const p=add(c,R([a*.58,-.02,b*.42])),q=add(c,R([a*.62,-.68,b*.46]));seg3(p,q,.09,INK,a*2+b+20);seg3(p,q,.06,C_.beam,a*2+b+20)}
 box3(c,[1.5,.08,1.1],'#c67f48',{rot:R,seed:40})})}
const rotZ=a=>v=>[v[0]*Math.cos(a)-v[1]*Math.sin(a),v[0]*Math.sin(a)+v[1]*Math.cos(a),v[2]];
const HOLE3=k=>HOLE.map(([z,y])=>V(-RX+.02,1.35+(y-1.35)*k,-.2+z*k));
function shop(o={}){
 ctx.fillStyle='#3b2438';ctx.fillRect(0,0,W,H);
 if(cam.p[1]<RH)poly3([V(-RX,RH,-RZ),V(RX,RH,-RZ),V(RX,RH,RZ),V(-RX,RH,RZ)],'#6f4a3e',{seed:90});
 poly3([V(-RX,0,-RZ),V(RX,0,-RZ),V(RX,0,RZ),V(-RX,0,RZ)],C_.floor,{seed:80});
 for(let i=1;i<10;i++){const z=-RZ+i*.7;seg3(V(-RX,0,z),V(RX,0,z),.014,'#a86c3c',i+100);for(let k=0;k<4;k++){const x=-RX+(k+rnd(i*9+k))*2.5;seg3(V(x,0,z),V(x,0,z-.7),.012,'#a86c3c',i*7+k)}}
 for(let i=0;i<26;i++){const x=-4.8+rnd(i+5)*9,z=-3.3+rnd(i+55)*6.6;seg3(V(x,0,z),V(x+.35,0,z+.02),.008,'#b87c49',i+300)}
 wallQuad(V(-RX,0,-RZ),V(RX,0,-RZ),RH,[0,0,1],()=>{
  // round moon window
  const c=onBack(-2.7,2.2),n=22,ring=r=>[...Array(n)].map((_,i)=>V(c[0]+Math.cos(i/n*TAU)*r,c[1]+Math.sin(i/n*TAU)*r,c[2]));poly3(ring(.78),C_.beam,{w:.02});poly3(ring(.66),C_.night,{w:.02});
  poly3([...Array(12)].map((_,i)=>V(c[0]+.2+Math.cos(i/12*TAU)*.2,c[1]+.22+Math.sin(i/12*TAU)*.2,c[2])),'#ffe9a8',{w:0});for(const a of[0,PI/2])seg3(V(c[0]-Math.cos(a)*.66,c[1]-Math.sin(a)*.66,c[2]),V(c[0]+Math.cos(a)*.66,c[1]+Math.sin(a)*.66,c[2]),.05,C_.beam,7);
  // shelves
  for(const y of[1.75,2.4]){box3(V(3,y,-RZ+.16),[2.5,.06,.3],C_.beam,{seed:y*9});for(let i=0;i<5;i++){const x=2+i*.5;if(rnd(i+y*7)<.65)bowl(V(x,y+.04,-RZ+.2),.16,['#f3efe6','#6aa7c9','#e9b04a'][i%3]);else{const p=proj(V(x,y+.04,-RZ+.2)),s=p.s;blob2(p.x,p.y-.16*s,.1*s,.16*s,['#4f8d68','#c9563f'][i%2],{w:.016*s});blob2(p.x,p.y-.34*s,.045*s,.05*s,'#e8d3a0',{w:.014*s})}}}
  // hanging menu strips
  for(let i=0;i<5;i++){const x=-1.2+i*.42,h=.85+.12*rnd(i);poly3([V(x-.13,2.9,-RZ+.02),V(x+.13,2.9,-RZ+.02),V(x+.13,2.9-h,-RZ+.02),V(x-.13,2.9-h,-RZ+.02)],i==2?'#f6cf62':'#fbf3dc',{seed:i*8+3,w:.014});
   for(let k=0;k<4;k++){const y=2.79-k*.19,c=i==2?C_.red:INK,Z=-RZ+.03,g=(i*3+k*2)%5,S=(a,b,e,f)=>seg3(V(x+a,y+b,Z),V(x+e,y+f,Z),.02,c,i*7+k);S(-.07,0,.07,.01);if(g==0){S(-.05,-.05,.05,-.05);S(-.08,-.1,.08,-.1)}else if(g==1){S(-.06,0,-.07,-.1);S(.06,0,.06,-.1);S(-.07,-.1,.06,-.1)}else if(g==2){S(0,.03,-.07,-.11);S(0,-.03,.08,-.11)}else if(g==3){S(-.04,.04,-.04,-.1);S(.04,.04,.04,-.06);S(-.04,-.1,.08,-.1)}else{S(.05,0,-.05,-.11);S(-.04,-.05,.08,-.09)}}}
 },10);
 wallQuad(V(-RX,0,RZ),V(-RX,0,-RZ),RH,[1,0,0],()=>{
  const d=2.2,X=-RX+.02;poly3([V(X,0,d-.6),V(X,0,d+.6),V(X,2.3,d+.6),V(X,2.3,d-.6)],C_.beam,{w:.03});poly3([V(X,0,d-.48),V(X,0,d+.48),V(X,2.18,d+.48),V(X,2.18,d-.48)],C_.night,{});
  for(let i=0;i<3;i++){const z=d-.48+i*.32,b=.06*Math.sin(T*2+i);poly3([V(X,2.2,z+.01),V(X,2.2,z+.31),V(X+.1+b,1.35,z+.3),V(X+.1+b,1.35,z+.02)],'#3d56a6',{seed:i+60});}
  if(o.hole){const k=o.hole;poly3(HOLE3(k*1.07),'#f3dfb8',{w:.03,seed:200});poly3(HOLE3(k),C_.night,{w:.035,seed:240});
   for(let i=0;i<9;i++){const h=HOLE[(i*3+1)%HOLE.length],z=-.2+h[0]*1.05,y=1.35+(h[1]-1.35)*1.05,a=Math.atan2(h[1]-1.35,h[0]),r=.25+rnd(i)*.35;seg3(V(X,y,z),V(X,y+Math.sin(a+.2)*r*.5,z+Math.cos(a+.2)*r*.5),.02,INK,i+400);seg3(V(X,y+Math.sin(a+.2)*r*.5,z+Math.cos(a+.2)*r*.5),V(X,y+Math.sin(a-.2)*r,z+Math.cos(a-.2)*r),.013,INK,i+420)}
   if(o.behind){const s=clipPoly(HOLE3(k));ctx.save();ctx.beginPath();s.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.clip();o.behind();ctx.restore()}}
 },30);
 wallQuad(V(RX,0,-RZ),V(RX,0,RZ),RH,[-1,0,0],()=>{const X=RX-.02;poly3([V(X,1.3,-1.5),V(X,1.3,1.2),V(X,2.6,1.2),V(X,2.6,-1.5)],'#4b2c22',{w:.03});for(let i=0;i<4;i++){const z=-1.2+i*.7,p=proj(V(X-.1,2.25,z)),s=p.s;line2(p.x,p.y-.3*s,p.x,p.y,.02*s);blob2(p.x,p.y+.2*s,.24*s,.24*s,'#3b3f4c',{w:.025*s,seed:i+3})}},50);
 wallQuad(V(RX,0,RZ),V(-RX,0,RZ),RH,[0,0,-1],()=>{for(let i=0;i<5;i++){const x=-4+i*1.7;poly3([V(x,1.1,RZ-.02),V(x+1.4,1.1,RZ-.02),V(x+1.4,2.8,RZ-.02),V(x,2.8,RZ-.02)],'#ffe9b8',{w:.05,col:C_.beam,seed:i+70});for(const k of[.35,.7,1.05])seg3(V(x+k,1.1,RZ-.02),V(x+k,2.8,RZ-.02),.025,C_.beam,i+k);seg3(V(x,1.95,RZ-.02),V(x+1.4,1.95,RZ-.02),.025,C_.beam,i)}},70);
 // beams, lanterns
 if(!o.nobeam)for(const x of[-2.6,0,2.6])put(depth(V(x,3.3,0))+1.2,()=>box3(V(x,3.32,0),[.2,.22,RZ*2],C_.beam,{seed:x+130}));
 if(!o.nobeam)put(depth(V(0,3.15,0))+.4,()=>box3(V(0,3.14,0),[RX*2,.16,.18],'#935530',{seed:140}));
 for(const[x,z]of[[-1.9,-1.5],[1.9,-1.5]])put(depth(V(x,2.6,z)),()=>lantern(V(x,3.2,z),.3,Math.sin(T*1.7+x)*.05+(o.sway||0)*Math.sin(T*13+x)));
 if(!o.noGranSeat){put(depth(V(3.05,.4,-2.5))+.5,()=>{seg3(V(3.05,.6,-2.5),V(3.05,0,-2.5),.09,C_.beam,4);box3(V(3.05,.62,-2.5),[.6,.05,.55],'#b5713f',{seed:44});bowl(V(3.1,.65,-2.55),.13,'#6aa7c9')});stool(2.35,-2.35)}
}
function glowLight(col,a){const g=ctx.createRadialGradient(W/2,H*.35,100,W/2,H*.45,W*.75);g.addColorStop(0,'rgba(255,230,170,.10)');g.addColorStop(.55,'rgba(90,40,60,0)');g.addColorStop(1,col||'rgba(45,14,50,.42)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
function dish(){for(const s of[-1,1])stool(s*1.2,0);table(V(0,.7,0));}
function street(o={}){const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#1b1a48');g.addColorStop(.7,'#4d3f86');g.addColorStop(1,'#b0628a');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 for(let i=0;i<90;i++){const p=V(-40+rnd(i)*80,2+rnd(i+200)*36,-40),s=proj(p),r=1.2+rnd(i+9)*2.4+(rnd(i+BOIL)<.12?1.5:0);ctx.fillStyle='#fff3c9';ctx.beginPath();ctx.arc(s.x,s.y,r,0,TAU);ctx.fill()}
 {const m=proj(V(16,17,-39)),r=5.4*m.s;const q=ctx.createRadialGradient(m.x,m.y,r*.8,m.x,m.y,r*2.2);q.addColorStop(0,'rgba(255,236,170,.5)');q.addColorStop(1,'rgba(255,236,170,0)');ctx.fillStyle=q;ctx.fillRect(0,0,W,H);blob2(m.x,m.y,r,r,'#ffeeb4',{w:4,seed:2,j:.4});for(const[a,b,c]of[[-.3,-.2,.2],[.35,.25,.14],[.1,-.5,.1],[-.2,.45,.12]])blob2(m.x+a*r,m.y+b*r,c*r,c*r*.9,'#f2d88b',{w:2,col:'#c9ad62',seed:a*9})}
 for(const[z,c,h,sd]of[[-26,'#2f2d66',5,3],[-16,'#27244f',3,8]]){const P=[V(-45,-1,z)];for(let i=0;i<=24;i++)P.push(V(-45+i*3.75,h*(.4+.6*rnd(i+sd)),z));P.push(V(45,-1,z));poly3(P,c,{w:.08,col:'#15142f'})}
 poly3([V(-30,0,-10),V(30,0,-10),V(30,0,14),V(-30,0,14)],'#3c3468',{});for(let i=0;i<60;i++){const x=-12+rnd(i)*24,z=-2+rnd(i+70)*12;seg3(V(x,0,z),V(x+.5,0,z+.03),.025,'#574b8a',i)}
 const j=o.shake?[Math.sin(T*70)*.09*o.shake,Math.abs(Math.sin(T*53))*.1*o.shake,0]:[0,0,0],Q=(x,y,z)=>add(V(x,y,z),mul(j,1+y*.35)),glow=o.flash?'#fff':'#ffcf62';
 poly3([Q(-3.6,0,0),Q(3.6,0,0),Q(3.6,3,0),Q(-3.6,3,0)],'#8a5136',{w:.05});for(let i=1;i<14;i++)seg3(Q(-3.6+i*.52,0,0),Q(-3.6+i*.52,3,0),.02,'#5b3223',i);
 for(const x of[-2.35,2.35]){poly3([Q(x-.85,.9,.02),Q(x+.85,.9,.02),Q(x+.85,2.3,.02),Q(x-.85,2.3,.02)],glow,{w:.07});for(const k of[-.42,0,.42])seg3(Q(x+k,.9,.03),Q(x+k,2.3,.03),.045,'#4a2a1e',k*9);seg3(Q(x-.85,1.6,.03),Q(x+.85,1.6,.03),.045,'#4a2a1e',4);
  if(o.shake&&Math.sin(T*23+x)>.1){const p=proj(Q(x+Math.sin(T*31)*.5,1.5,.03));ribbon([{x:p.x,y:p.y+.5*p.s,w:.1*p.s},{x:p.x+Math.sin(T*40)*.3*p.s,y:p.y,w:.09*p.s}],INK);blob2(p.x+Math.sin(T*40)*.3*p.s,p.y-.15*p.s,.17*p.s,.17*p.s,INK,{w:0})}}
 poly3([Q(-.9,0,.02),Q(.9,0,.02),Q(.9,2.4,.02),Q(-.9,2.4,.02)],glow,{w:.07});for(let i=0;i<4;i++){const x=-.88+i*.44,b=.06*Math.sin(T*2+i);poly3([Q(x,2.4,.05),Q(x+.43,2.4,.05),Q(x+.42,1.5,.12+b),Q(x+.01,1.5,.12+b)],'#3d56a6',{seed:i+6});}
 {const p=proj(Q(0,1.95,.2));dumpling(Q(0,1.95,.2),.3,0)}
 const roof=[Q(-4.6,2.9,.7),Q(-4.3,3.05,.7),Q(4.3,3.05,.7),Q(4.6,2.9,.7),Q(3.5,4.5,-1.4),Q(-3.5,4.5,-1.4)];poly3(roof,'#31476f',{w:.06});for(let i=0;i<16;i++){const u=i/15;seg3(Q(mix(-4.3,4.3,u),3.05,.7),Q(mix(-3.5,3.5,u),4.5,-1.4),.035,'#1d2c4b',i)}
 if(o.hole){const p=proj(Q(.3,3.8,-.3)),s=p.s,P=[];for(let i=0;i<14;i++){const a=i/14*TAU,r=(i%2?.5:.85)*s;P.push([p.x+Math.cos(a)*r*1.2,p.y+Math.sin(a)*r*.6])}ctx.beginPath();P.forEach((q,i)=>i?ctx.lineTo(...q):ctx.moveTo(...q));ctx.closePath();ctx.fillStyle='#ffcf62';ctx.fill();ctx.strokeStyle=INK;ctx.lineWidth=.05*s;ctx.stroke()}
 for(const x of[-3.9,3.9])lantern(Q(x,2.95,.75),.3,Math.sin(T*1.5+x)*.06+(o.shake||0)*Math.sin(T*30+x)*.6);}
// ---------- fx ----------
const FX={
 dust(p,t,n=8,r=.5,sd=1,col='#fff6e2'){if(t<0||t>.9)return;put(depth(p)-.3,()=>{for(const pass of[0,1])for(let i=0;i<n;i++){const a=rnd(i+sd)*TAU,d=r*(1-(1-t/.9)**3)*(1+rnd(i*3+sd)),q=proj(add(p,[Math.cos(a)*d,Math.abs(Math.sin(a))*d*.7,Math.sin(a*3)*.2])),R=(.1+.13*rnd(i+sd*2))*q.s*(1-(t/.9)**2)*(r/.5);if(R>1){for(const[a,b,k]of[[0,0,1],[-.75,.3,.62],[.78,.25,.66],[.2,-.6,.6]])blob2(q.x+a*R,q.y+b*R,R*k+(pass?0:Math.max(3,.02*q.s)),R*k+(pass?0:Math.max(3,.02*q.s)),pass?col:INK,{w:0,seed:i+sd})}}})},
 star(p,t,r=.6,col=C_.gold,sd=1){if(t<0||t>.2)return;put(-1,()=>{const c=proj(p),k=.6+t*3.2,N=11;for(const[z,f]of[[1,INK],[.9,col],[.55,'#fff']]){ctx.beginPath();for(let i=0;i<N*2;i++){const a=i/(N*2)*TAU+rnd(sd+BOIL),q=(i%2?.42:.8+.4*rnd(i+sd+BOIL))*r*k*z*c.s;ctx.lineTo(c.x+Math.cos(a)*q,c.y+Math.sin(a)*q)}ctx.closePath();ctx.fillStyle=f;ctx.fill()}})},
 debris(p,t,n,v,sd=1,cols=['#a8653c','#84b8aa','#f3dfb8']){if(t<0||t>2.2)return;for(let i=0;i<n;i++){const d=[v[0]*(.4+rnd(i+sd))+(rnd(i*11+sd)-.5)*3,v[1]*(.5+rnd(i*2+sd)),v[2]+(rnd(i*3+sd)-.5)*5];let q=[p[0]+d[0]*t,Math.max(.04,p[1]+(rnd(i*5+sd)-.5)*1.6+d[1]*t-4.9*t*t),p[2]+d[2]*t];const g=q[1]<=.041,a=g?i:i+t*9*(rnd(i)-.5)*3,s=.08+.17*rnd(i*7+sd);put(depth(q),()=>{const c=proj(q),R=s*c.s;ctx.save();ctx.translate(c.x,c.y);ctx.rotate(a);ctx.beginPath();ctx.moveTo(-R*1.5,-R*.3);ctx.lineTo(R*.9,-R*.45);ctx.lineTo(R*1.5,R*.2);ctx.lineTo(-R*.8,R*.4);ctx.closePath();ctx.fillStyle=cols[i%cols.length];ctx.fill();ctx.strokeStyle=INK;ctx.lineWidth=Math.max(2,.016*c.s);ctx.stroke();ctx.restore()})}},
 speed(col='rgba(28,25,34,.8)',dir=1,n=26){for(let i=0;i<n;i++){const y=rnd(i+BOIL*7)*H,l=300+rnd(i*3+BOIL)*900,x=((rnd(i*5)+T*dir*3.4)%1+1)%1*(W+900)-450;ribbon([{x:x-l/2,y,w:1},{x,y,w:3+rnd(i)*8},{x:x+l/2,y,w:1}],col)}},
 radial(x,y,col=INK,n=70,r0=.62){for(let i=0;i<n;i++){const a=(i+rnd(i+BOIL*5)*.8)/n*TAU,r=(r0+rnd(i*3+BOIL)*.3)*H,c=Math.cos(a),s=Math.sin(a),w=6+rnd(i+BOIL)*20;ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(x+c*r,y+s*r);ctx.lineTo(x+c*2200-s*w*3,y+s*2200+c*w*3);ctx.lineTo(x+c*2200+s*w*3,y+s*2200-c*w*3);ctx.fill()}},
 orbit(p,r,n=5){put(depth(p)-.4,()=>{for(let i=0;i<n;i++){const a=T*4+i/n*TAU,q=proj(add(p,[Math.cos(a)*r,.05*Math.sin(a*2),Math.sin(a)*r*.6])),R=.075*q.s;ctx.beginPath();for(let k=0;k<10;k++){const b=k/10*TAU-PI/2+a,m=k%2?.45:1;ctx.lineTo(q.x+Math.cos(b)*R*m,q.y+Math.sin(b)*R*m)}ctx.closePath();ctx.fillStyle=C_.gold;ctx.fill();ctx.strokeStyle=INK;ctx.lineWidth=.016*q.s;ctx.lineJoin='round';ctx.stroke()}})}};
function letter(txt,x,y,size,col,rot=0,k=1,o={}){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(k,k);ctx.font=`${size}px Knewave`;ctx.textBaseline='middle';ctx.lineJoin='round';const w=[...txt].map(c=>ctx.measureText(c).width*(o.sp||1)),tot=w.reduce((a,b)=>a+b,0);
 for(const pass of[0,1,2]){let cx=-tot/2;[...txt].forEach((c,i)=>{ctx.save();const u=o.grow?clamp((o.grow-i*.06)/.25):1;ctx.translate(cx+w[i]/2,Math.sin(i*2.3+1)*size*.05*(o.j??1));ctx.rotate(((rnd(i+txt.length)-.5)*.16+wob(i,3)*.015)*(o.j??1));const e=EASE.back(u);ctx.scale(e,e);ctx.textAlign='center';
  if(pass==0){ctx.strokeStyle=INK;ctx.lineWidth=size*.26;ctx.strokeText(c,size*.05,size*.07)}else if(pass==1){ctx.strokeStyle=o.edge||PAPER;ctx.lineWidth=size*.1;ctx.strokeText(c,0,0)}else{ctx.fillStyle=col;ctx.fillText(c,0,0)}ctx.restore();cx+=w[i]})}ctx.restore()}
// chopsticks from hand to a tip point
const sticks=(J,k,tip,col='#7a2a22',gap=.02)=>[depth(J[k+'h'])-.05,()=>{const h=J[k+'h'],b=add(h,mul(norm(sub(h,tip)),.12));for(const g of[-1,1]){const t=add(tip,[0,g*gap,0]),b2=add(b,[0,g*.012,0]);seg3(b2,t,.042,INK,g+3,.3);seg3(b2,t,.025,col,g+3,.3)}}];
const cup=(J,k)=>[depth(J[k+'h'])-.05,()=>bowl(add(J[k+'h'],[0,-.04,0]),.1,'#6aa7c9',{in:'#a9c46a'})];
// ---------- poses ----------
const PO={
 stand:{h:.96,lean:.03,bend:0,spin:0,roll:0,sq:1,lh:[.12,-.86,.18],rh:[.12,-.86,-.18],lf:[.1,0,.12],rf:[-.1,0,-.12]},
 sitS:{h:.52,lean:.1,bend:.05,lh:[.62,-.42,.16],rh:[.62,-.42,-.16],lf:[.5,0,.14],rf:[.42,0,-.14]},
 sitT:{h:.85,lean:.06,bend:.03,lh:[.7,-.1,.18],rh:[.7,-.1,-.18],lf:[.42,.12,.14],rf:[.36,.1,-.14]},
 guard:{h:.8,lean:.16,bend:.08,side:0,lh:[.55,-.02,.14],rh:[.34,-.1,-.14],lf:[.34,0,.12],rf:[-.36,0,-.12],hp:0},
 jab:{h:.76,lean:.36,bend:.02,rh:[1.05,.05,-.02],lh:[.25,-.15,.2],lf:[.42,0,.12],rf:[-.52,0,-.12]},
 hook:{h:.78,lean:.3,bend:.05,lh:[.95,.1,-.25],rh:[.1,-.2,-.25],lf:[.35,0,.12],rf:[-.45,0,-.12]},
 wind:{h:.72,lean:-.28,bend:-.06,rh:[-.75,.25,-.3],lh:[.6,.1,.15],lf:[.5,.0,.12],rf:[-.35,0,-.12]},
 duck:{h:.42,lean:.5,bend:.12,lh:[.3,.1,.15],rh:[.25,.05,-.15],lf:[.3,0,.14],rf:[-.35,0,-.14]},
 ouch:{h:.8,lean:.75,bend:.2,lh:[.35,-.75,.12],rh:[.35,-.75,-.12],lf:[.15,0,.12],rf:[-.25,0,-.12]},
 fly:{h:.96,lean:.5,bend:.28,lh:[.9,-.15,.25],rh:[.85,-.3,-.25],lf:[.75,.5,.12],rf:[.7,.35,-.12]},
 star:{h:.96,lean:0,bend:0,lh:[.1,.55,.85],rh:[.1,.55,-.85],lf:[0,.12,.55],rf:[0,.12,-.55]},
 kick:{h:.98,lean:-.45,bend:0,lh:[.75,-.15,.4],rh:[-.8,.1,-.4],lf:[.98,.85,.02],rf:[-.18,.42,-.08]},
 leap:{h:.96,lean:.25,bend:-.05,rh:[-.8,.3,-.25],lh:[.9,-.25,.3],lf:[.45,.35,.12],rf:[-.7,.3,-.12]},
 sup:{h:.98,lean:.0,spin:-PI/2,lh:[.0,.75,.6],rh:[.0,.7,-.6],lf:[.1,.02,.25],rf:[.25,.12,-.25]}};
function evalTrack(K,t){if(!K._s){let s={...BASE};K._s=K.map(k=>s={...s,...(PO[k[1]]||{}),...(k[2]||{})})}
 let i=0;while(i<K.length-1&&t>=K[i+1][0])i++;const a=K._s[i];if(t<K[0][0]||i==K.length-1)return{...a};const n=K[i+1],b=K._s[i+1],d=n[4]?Math.min(n[4],n[0]-K[i][0]):n[0]-K[i][0],u=clamp((t-(n[0]-d))/d),e=EASE[n[3]||'io'](u),o={};
 for(const k in b){const p=a[k]??b[k],q=b[k];o[k]=Array.isArray(q)?q.map((v,j)=>mix(p[j],v,e)):mix(p,q,e)}
 if(n[5])n[5](o,u);return o}
function evalFace(K,t){let s={},prev={};const full=k=>({...FACES.neutral,...FACES[k[1]],...(k[2]||{})});let i=0;while(i<K.length-1&&t>=K[i+1][0])i++;const b=full(K[i]);if(i==0)return b;const a=full(K[i-1]),u=EASE.out(clamp((t-K[i][0])/(K[i][3]||.13)));for(const k in b)s[k]=mix(a[k]??b[k],b[k],u);return s}
const run=(P,t,f,am)=>{const a=t*f*TAU;P.lf=[Math.cos(a)*am,Math.max(0,Math.sin(a))*am*.75,.1];P.rf=[-Math.cos(a)*am,Math.max(0,-Math.sin(a))*am*.75,-.1];P.y+=Math.abs(Math.sin(a))*.07};
const walk=(P,t,f)=>{run(P,t,f,.35);P.lh=[-Math.cos(t*f*TAU)*.4,-.8,.15];P.rh=[Math.cos(t*f*TAU)*.4,-.8,-.15]};
const WHO={a:'stix',b:'twig',g:'gran'};
const hitT=(t,ts)=>{let b=9;for(const x of ts)if(t>=x&&t-x<b)b=t-x;return b};
