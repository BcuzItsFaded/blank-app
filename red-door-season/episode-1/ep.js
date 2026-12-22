const W=1080,H=1920,TAU=Math.PI*2,{sin,cos,floor,min,max,abs,PI}=Math;
const cl=(x,a=0,b=1)=>max(a,min(b,x)),seg=(t,a,b)=>{const x=cl((t-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k;
const rnd=n=>{const x=sin(n*127.1+11.7)*43758.5453;return x-floor(x)};
const mk=(w,h)=>{const o=document.createElement('canvas');o.width=w;o.height=h;return o};
// paper grain, multiplied over everything
const grain=mk(W,H);{const g=grain.getContext('2d'),d=g.createImageData(W,H);let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;
 for(let i=0;i<d.data.length;i+=4){const v=226+r()*29;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}g.putImageData(d,0,0);
 g.lineWidth=1.3;for(let i=0;i<2600;i++){const x=r()*W,y=r()*H,a=r()*TAU;g.strokeStyle=r()>.5?'rgba(255,255,255,.45)':'rgba(90,70,60,.16)';g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+cos(a)*12,y+sin(a)*12,x+cos(a+.6)*24,y+sin(a+.6)*24);g.stroke()}}
// one piece of cut paper: soft shadow, fill, pale cut edge
function cut(c,path,f,d=12,edge=.28){c.save();c.shadowColor='rgba(8,5,26,.55)';c.shadowBlur=d*1.3;c.shadowOffsetX=d*.8;c.shadowOffsetY=d;c.fillStyle=f;c.beginPath();path();c.fill();c.restore();
 if(edge){c.strokeStyle=`rgba(255,245,225,${edge})`;c.lineWidth=2.5;c.beginPath();path();c.stroke()}}
const P=(c,pts)=>()=>{pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath()};
const at=(c,x,y,r,sx,sy,fn)=>{c.save();c.translate(x,y);c.rotate(r);c.scale(sx,sy);fn();c.restore()};
const dot=(c,x,y,r,f)=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=f;c.fill()};
const hill=(c,y,a,f,s,d)=>cut(c,()=>{c.moveTo(-200,H+300);for(let x=-200;x<=W+200;x+=18)c.lineTo(x,y+sin(x/210+s)*a+sin(x/77+s*3)*a*.22+(rnd(x+s)-.5)*5);c.lineTo(W+200,H+300);c.closePath()},f,d);
function hat(c){cut(c,P(c,[[-46,-16],[-41,-100],[44,-96],[42,-16]]),'#1b2146',7);c.fillStyle='#c8402f';c.fillRect(-43,-38,85,17);cut(c,P(c,[[-76,-18],[74,-22],[77,-3],[-74,0]]),'#1b2146',7)}
function man(c,o){ // origin at feet, faces right
 const l=o.walk?sin(o.ph)*30:0;
 cut(c,P(c,[[-32+l,-104],[-4+l*.3,-104],[0+l,0],[28+l,0],[28+l,12],[-28+l,12]]),'#151a3a',7);cut(c,P(c,[[4-l*.3,-104],[32-l*.3,-104],[26-l,0],[52-l,0],[52-l,12],[0-l,12]]),'#1b2146',7);
 cut(c,P(c,[[-36,-286],[36,-288],[70,-76],[-62,-72]]),'#2b978f',10);cut(c,P(c,[[-10,-286],[8,-286],[14,-76],[-6,-76]]),'#23817b',2,0);[-230,-180,-130].forEach(y=>dot(c,22,y,6,'#f7e6c8'));
 at(c,4,-262,o.arm??(o.walk?sin(o.ph)*.35:.05),1,1,()=>{cut(c,P(c,[[-17,-6],[17,-6],[21,118],[-13,118]]),'#36aca2',7);cut(c,()=>c.arc(4,130,17,0,TAU),'#f3c39c',5)});
 at(c,0,-336,o.tilt||0,1,1,()=>{cut(c,()=>c.arc(0,0,58,0,TAU),'#f3c39c',9);cut(c,P(c,[[50,-4],[80,14],[48,22]]),'#e9ad83',4);const e=o.wide?14:8;if(o.wide)dot(c,27,-6,18,'#fff');dot(c,o.wide?31:28,-6,e*.72,'#151a3a');
  if(o.wide){c.beginPath();c.ellipse(26,32,8,11,0,0,TAU);c.fillStyle='#7a2b2b';c.fill()}else{c.strokeStyle='#a0573f';c.lineWidth=4;c.beginPath();c.moveTo(18,30);c.lineTo(40,27);c.stroke()}
  if(o.nohat)cut(c,()=>{c.arc(0,-6,60,PI*.95,PI*1.9);c.quadraticCurveTo(10,-34,-30,-12);c.closePath()},'#5b3322',5);else at(c,0,-24,-.03,1,1,()=>hat(c))})}
function eyes(c,x,y,r,open,lx=0){[-1,1].forEach(s=>{c.save();c.shadowColor='#d8fff2';c.shadowBlur=r*1.6;c.beginPath();c.ellipse(x+s*r*1.7,y,r,max(.5,r*open),0,0,TAU);c.fillStyle='#effff8';c.fill();c.restore();if(open>.4)dot(c,x+s*r*1.7+lx,y+2,r*.3,'#0b0a1c')})}
function shade(c,k,step){ // tall thing, origin at ground
 const j=n=>(rnd(n+step*13)-.5)*7;c.save();c.beginPath();c.rect(-400,-1200,800,1200);c.clip();c.translate(0,(1-k)*620);
 cut(c,P(c,[[-82+j(1),20],[-70+j(2),-260],[-92,-400],[-52+j(3),-520],[-46,-590],[-22,-640+j(4)],[24,-642+j(5)],[50,-586],[56,-520],[96,-404],[72+j(6),-250],[88+j(7),20]]),'#0b0a1c',16,.12);
 cut(c,P(c,[[82,-440],[104,-420],[150,-250+j(8)],[190,-196],[150,-206],[146,-166],[128,-208],[104,-180],[112,-240],[66,-380]]),'#0b0a1c',10,.12);c.restore()}
const DUR={"a1": 2.52, "a2": 4.8, "b1": 1.5, "b2": 1.55, "b3": 3.27, "b4": 2.39, "c1": 3.08, "c2": 3.97, "d1": 2.78, "d2": 3.18, "e1": 2.49, "e2": 2.7, "f1": 1.15, "f2": 3.89, "f3": 2.77, "g1": 3.95, "g2": 2.15, "h1": 2.61, "h2": 1.76, "i1": 3.8, "i2": 1.47, "i3": 2.55, "j1": 2.55, "j2": 4.54, "k1": 2.56, "k2": 3.81, "k3": 1.99, "wait": 1.03};
const DW=300,DH=560,GY=1385;
const PALS={dusk:{sky:['#161c44','#3f3a7a','#8d5a8c','#e58d68'],h:['#7c4c84','#563f7c','#3c3263'],tr:'#2b2450',cl:['#5b4e8b','#6d568f','#8a628f']},
 day:{sky:['#4f8fb0','#8fc3c4','#f3d9a0','#f6b77c'],h:['#8fae72','#6c9562','#4f7a55'],tr:'#6b4334',cl:['#fdf3de','#f7e6cb','#fbeed6']}};
function land(c,s){const p=PALS[s.pal||'dusk'],sc=s.scroll||0,st=s.st,night=(s.pal||'dusk')=='dusk';const g=c.createLinearGradient(0,0,0,1400);p.sky.forEach((k,i)=>g.addColorStop(i/3,k));c.fillStyle=g;c.fillRect(-300,-300,W+600,H+900);
 if(night)for(let i=0;i<34;i++){const x=rnd(i)*W,y=rnd(i+50)*760+30,r=5+rnd(i+9)*8;at(c,x,y,rnd(i)*3+sin(st*.5+i)*.12,1,1,()=>cut(c,()=>{for(let k=0;k<8;k++){const q=k%2?r*.4:r*1.3;c.lineTo(cos(k*PI/4)*q,sin(k*PI/4)*q)}c.closePath()},'#ffe9bd',3,0))}
 const mx=790-sc*.01,my=330+sin(st*.4)*5;cut(c,()=>c.arc(mx,my,132,0,TAU),night?'#ffe3a0':'#fff0b8',20);if(night)[[-45,-30,20],[50,30,30],[10,-60,12],[-40,60,14]].forEach(m=>dot(c,mx+m[0],my+m[1],m[2],'#eec982'));
 for(let i=0;i<3;i++)at(c,(((i*470+s.t*16-sc*.08)%1500)+1500)%1500-180,[180,480,660][i],0,1,1,()=>cut(c,()=>{c.moveTo(-130,30);c.quadraticCurveTo(-130,-20,-70,-16);c.quadraticCurveTo(-40,-70,20,-34);c.quadraticCurveTo(80,-54,92,-8);c.quadraticCurveTo(140,-4,136,30);c.closePath()},p.cl[i],12,.16));
 const hl=(y,a,f,k,v,d)=>cut(c,()=>{c.moveTo(-200,H+300);for(let x=-200;x<=W+200;x+=18){const q=x+sc*v;c.lineTo(x,y+sin(q/210+k)*a+sin(q/77+k*3)*a*.22)}c.lineTo(W+200,H+300);c.closePath()},f,d);
 hl(1130,62,p.h[0],1,.12,16);if(s.far)s.far(c);hl(1250,46,p.h[1],3,.3,18);
 for(let i=0;i<5;i++){const x=(((i*330+70-sc*.55)%1650)+1650)%1650-240,z=.7+rnd(i+4)*.35;at(c,x,1250,sin(st*.6+i)*.015,z,z,()=>{cut(c,P(c,[[-12,10],[-8,-300],[9,-300],[14,10]]),p.tr,10);[[-120,-420,-6,-190],[100,-450,6,-230],[-70,-520,0,-270],[62,-330,6,-130]].forEach(b=>cut(c,P(c,[[b[2]-9,b[3]+20],[b[0],b[1]],[b[2]+9,b[3]-10]]),p.tr,7,.14));if(!night)[[-100,-400,52],[84,-420,58],[-40,-490,60],[40,-320,44]].forEach(b=>cut(c,()=>c.arc(b[0],b[1],b[2],0,TAU),b[2]>55?'#e0803c':'#d0652f',9))})}
 hl(1370,16,p.h[2],5,1,20)}
function fore(c,s){const sc=(s.scroll||0)*1.35,n=(s.pal||'dusk')=='dusk',f=n?['#1a163b','#2d2557','#241e49','#120f2c']:['#365a40','#46704d','#3d654a','#28452f'];
 const hl=(y,a,col,k,d)=>cut(c,()=>{c.moveTo(-200,H+300);for(let x=-200;x<=W+200;x+=18)c.lineTo(x,y+sin((x+sc)/210+k)*a);c.lineTo(W+200,H+300);c.closePath()},col,d);hl(1500,30,f[2],6,24);
 for(let i=0;i<52;i++){const x=(((i*26-sc)%1352)+1352)%1352-130;at(c,x,1530+sin(i)*24,sin(s.st*.8+i)*.09,1,1,()=>cut(c,P(c,[[-13,60],[-2,-50-rnd(i)*80],[13,60]]),i%3?f[0]:f[1],7,.1))}hl(1690,26,f[3],9,24)}
function door(c,x,s,o={}){const z=o.z||1;at(c,x,GY,sin(s.st+x)*.004,z,z,()=>{const O=o.open||0;
 cut(c,()=>c.rect(-DW/2-30,-DH-30,DW+60,DH+30),'#f7e6c8',20);c.fillStyle='#d9c199';c.fillRect(-DW/2-8,-DH-8,DW+16,DH+8);c.save();c.beginPath();c.rect(-DW/2,-DH,DW,DH);c.clip();c.fillStyle='#07060f';c.fillRect(-DW/2,-DH,DW,DH);
 if(O>0){if(o.teal){c.fillStyle='#7fe9d2';c.fillRect(-DW/2,-DH,DW,DH)}if(o.scr)c.drawImage(o.scr,-DW/2,-DH,DW,DH);if(o.dark){c.globalAlpha=o.dark;c.fillStyle='#07060f';c.fillRect(-DW/2,-DH,DW,DH);c.globalAlpha=1}if(o.eye)eyes(c,10,-478,21,o.eye,-6);o.in&&o.in(c)}c.restore();
 const x2=mix(DW/2,-DW/2-70,O),sk=sin(O*PI/2)*44;cut(c,P(c,[[-DW/2,-DH],[x2,-DH-sk],[x2,sk*.7],[-DW/2,0]]),O>.6?'#8f2a22':'#c8402f',12);
 const q=(u,v)=>[mix(-DW/2,x2,u),mix(mix(-DH,-DH-sk,u),mix(0,sk*.7,u),v)];c.fillStyle='rgba(60,10,16,.3)';[[.14,.07,.86,.42],[.14,.52,.86,.92]].forEach(b=>{c.beginPath();P(c,[q(b[0],b[1]),q(b[2],b[1]),q(b[2],b[3]),q(b[0],b[3])])();c.fill()});dot(c,...q(.89,.48),12,'#ffd070');
 if(O>0&&!o.noglow){c.save();c.globalCompositeOperation='screen';c.globalAlpha=.42*O*(1-(o.dark||0)*.85);const l=c.createLinearGradient(0,0,0,230);l.addColorStop(0,'#8ff0d8');l.addColorStop(1,'rgba(143,240,216,0)');c.fillStyle=l;c.beginPath();P(c,[[-DW/2,0],[-DW/2+DW*min(1,O*1.2),0],[DW*O,230],[-DW*1.1,230]])();c.fill();c.restore()}})}
const him=(c,x,o={})=>at(c,x,(o.y||GY+34)-(o.walk?abs(sin(o.ph))*10:0),(o.rot||0)+(o.walk?sin(o.ph)*.025:0),(o.face||1)*(o.z||1),(o.z||1)*(o.sq||1),()=>man(c,o));
// everyone who is not him
function person(c,x,y,o){at(c,x,y-(o.walk?abs(sin(o.ph))*9:0),(o.rot||0)+(o.walk?sin(o.ph)*.03:0),(o.face||1)*(o.z||1),o.z||1,()=>{const l=o.walk?sin(o.ph)*28:0;
 if(!o.sit){[[-14+l,0],[16-l,1]].forEach(([q,k])=>cut(c,P(c,[[k?4:-24,-100],[k?26:-2,-100],[q+14,0],[q+26,2],[q+26,14],[q-12,14],[q-10,0]]),o.leg||'#3a2440',6))}
 cut(c,P(c,[[-30,-266],[30,-268],[66,-74],[-62,-70]]),o.coat,10);cut(c,P(c,[[-4,-266],[8,-266],[14,-74],[0,-72]]),o.trim,2,0);
 const head=()=>at(c,2,-312,o.tilt||0,1,1,()=>{if(o.hair=='bob')cut(c,()=>{c.moveTo(-60,42);c.quadraticCurveTo(-78,-66,0,-68);c.quadraticCurveTo(40,-66,42,-30);c.lineTo(-6,-20);c.lineTo(-14,46);c.closePath()},o.hc,6);
  cut(c,()=>c.arc(0,0,52,0,TAU),o.skin,8);cut(c,P(c,[[46,-2],[64,12],[45,18]]),o.skin,3);const e=o.wide?13:7;if(o.wide)dot(c,24,-5,17,'#fff');if(o.shut){c.strokeStyle='#2a1838';c.lineWidth=4;c.beginPath();c.arc(24,-2,9,PI,0);c.stroke()}else dot(c,o.wide?28:24,-5,e*.75,'#1b1633');
  if(o.wide){c.beginPath();c.ellipse(24,28,9,13,0,0,TAU);c.fillStyle='#7a2b2b';c.fill()}else{c.strokeStyle='#8e3f38';c.lineWidth=4;c.beginPath();c.arc(24,o.sad?36:20,11,o.sad?PI*1.1:.1*PI,o.sad?PI*1.9:.8*PI);c.stroke()}
  if(o.hair=='bob')cut(c,()=>{c.moveTo(-54,-10);c.quadraticCurveTo(-54,-64,4,-62);c.quadraticCurveTo(46,-56,48,-26);c.quadraticCurveTo(10,-22,-18,-34);c.lineTo(-24,34);c.lineTo(-54,38);c.closePath()},o.hc,4);
  else if(o.hair=='bun'){cut(c,()=>c.arc(-44,-42,25,0,TAU),o.hc,5);cut(c,()=>{c.arc(0,-2,55,PI*.9,PI*1.9);c.quadraticCurveTo(10,-30,-24,-8);c.closePath()},o.hc,5)}
  else cut(c,()=>{c.arc(0,-4,55,PI*.95,PI*1.93);c.quadraticCurveTo(0,-36,-30,-14);c.closePath()},o.hc,5)});head();
 if(o.umb){c.save();c.translate(50,0);cut(c,P(c,[[26,-200],[33,-200],[33,-470],[26,-470]]),'#5a3523',4);cut(c,()=>{c.moveTo(-150,-410);c.quadraticCurveTo(-110,-540,30,-548);c.quadraticCurveTo(170,-540,210,-410);for(let i=0;i<4;i++)c.quadraticCurveTo(165-i*90,-440,120-i*90,-410);c.closePath()},'#c8402f',12);cut(c,()=>{c.moveTo(-60,-410);c.quadraticCurveTo(-30,-520,30,-548);c.quadraticCurveTo(90,-520,120,-410);c.quadraticCurveTo(75,-440,30,-410);c.quadraticCurveTo(-15,-440,-60,-410);c.closePath()},'#e8603f',2,.1);c.restore()}
 at(c,6,-246,o.umb?-2.35:(o.arm??(o.walk?sin(o.ph)*.5:.05)),1,1,()=>{cut(c,P(c,[[-15,-6],[15,-6],[18,96],[-12,96]]),o.coat,6);cut(c,()=>c.arc(3,107,15,0,TAU),o.skin,4)})})}
const HER={coat:'#f2b92c',trim:'#cf9418',hair:'bob',hc:'#4a2230',skin:'#c98a62',leg:'#7a2b2b'},MOM={coat:'#8a5fa0',trim:'#6e4785',hair:'bun',hc:'#d9d3da',skin:'#f3c39c',leg:'#5a4a6a'};
const PAL1={coat:'#d9682b',trim:'#b54f1c',hair:'s',hc:'#2a1a18',skin:'#8d5a3c',leg:'#2f3a5c'};
const shadeAt=(c,x,y,z,s,o={})=>at(c,x,y,o.rot||0,(o.face||1)*z,z,()=>{shade(c,o.k??1,s.st);if(o.eye){eyes(c,4,-552,15,o.eye,o.lx??5);if(o.sad)[-1,1].forEach(q=>{c.fillStyle='#0b0a1c';c.beginPath();P(c,[[4+q*8,-578],[4+q*46,-578],[4+q*46,-548],[4+q*8,-566]])();c.fill()})}});
const claw=(c,pts,x0,y0,ang,z)=>at(c,x0,y0,ang,z,z,()=>{const q=[[600,-20],[20,-13],[-20,-34],[-14,-14],[-52,-16],[-20,0],[-56,14],[-14,13],[-30,36],[22,14],[600,24]];cut(c,P(c,q),'#07060f',12,0);const lg=c.createLinearGradient(40,0,240,0);lg.addColorStop(0,'rgba(255,245,225,.32)');lg.addColorStop(1,'rgba(255,245,225,0)');c.strokeStyle=lg;c.lineWidth=2.5;c.beginPath();q.forEach(p=>c.lineTo(...p));c.stroke()});
const lay={};const layer=(n,w,h)=>lay[n]||(lay[n]=mk(w,h));
function tint(c,w,h,t,n=9){c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='multiply';c.fillStyle='#a9ffe6';c.fillRect(0,0,w,h);c.globalCompositeOperation='screen';c.fillStyle='#12322c';c.fillRect(0,0,w,h);c.globalCompositeOperation='source-over';c.fillStyle='rgba(0,14,12,.34)';for(let y=0;y<h;y+=n)c.fillRect(0,y,w,n*.45);
 c.fillStyle='rgba(210,255,240,.12)';c.fillRect(0,(t*420)%h,w,120);const k=floor(t*15);for(let q=0;q<260;q++){c.fillStyle=`rgba(225,255,245,${rnd(q+k)*.35})`;c.fillRect(rnd(q*2+k)*w,rnd(q*5+k)*h,12,4)}c.restore()}
// the picture inside the door: him from outside, with the thing at distance d (0 far hill .. 3 behind him)
function scr(s,o={}){const L=layer('scr',DW*3,DH*3),i=L.getContext('2d'),z=L.width/640;i.setTransform(z,0,0,z,-235*z,-300*z);const SH=()=>{const e={eye:o.eye,k:o.k??1};if(o.d==1)shadeAt(i,330,1330,.42,s,e);if(o.d==2)shadeAt(i,320,1392,.72,s,e);if(o.d==3)shadeAt(i,o.sx??310,GY,1,s,e)};
 land(i,{...s,pal:'dusk',far:o.d===0?c=>shadeAt(c,330,1118,.17,s,{eye:o.eye,k:o.k??1}):null});SH();door(i,700,s,{open:1,teal:1});if(!o.noman)him(i,480,{wide:1,...(o.man||{})});if(o.hand)claw(i,0,mix(310,430,o.hand),GY-235,PI,.62);fore(i,s);tint(i,L.width,L.height,s.t);return L}
const G=[];const shots=[];const S=(d,f,vo=[],gl=[])=>{const a=shots.reduce((q,s)=>q+s.d,0);shots.push({a,d,f});vo.forEach(v=>VO.push([v[0],a+v[1],v[2]]));gl.forEach(g=>G.push([a+g[0],g[1],g[2]]))},VO=[];
const cam=(c,z,x,y)=>{c.translate(W/2,H/2);c.scale(z,z);c.translate(-x,-y)};const SP=10.5;
// 1 road
S(9.4,(c,s,u,d)=>{if(u<4){cam(c,1+u*.012,540,960);land(c,s);door(c,700,s);const x=mix(-110,420,cl(s.u/3.9));him(c,x,{walk:s.u<3.9,ph:s.u*SP})}else{const w=u<8.2;cam(c,1.75+(u-4)*.04,520,1120);s.scroll=min(s.u-4,4.2)*170;land(c,s);him(c,470,{walk:w,ph:s.u*SP})}fore(c,s)},[['a1',.9],['a2',4.3]],[[3.88,.22,.45]]);
// 2 dinner
S(2.8,(c,s,u)=>{cam(c,1.02+u*.02,540,960);c.fillStyle='#7d2f38';c.fillRect(-200,-200,1500,2400);for(let i=0;i<14;i++){c.fillStyle='#8d3a42';c.fillRect(i*96-60,-200,44,2400)}cut(c,()=>c.rect(650,560,250,330),'#f7e6c8',14);c.fillStyle='#232a5c';c.fillRect(672,582,206,286);dot(c,810,660,34,'#ffe3a0');
 cut(c,()=>c.arc(330,520,70,0,TAU),'#ffd070',20);cut(c,P(c,[[318,-200],[342,-200],[342,460],[318,460]]),'#3a1620',5);
 [[140,PAL1,1],[345,MOM,1],[670,{...HER,coat:'#4f8f6b',trim:'#3a7355'},1]].forEach(([x,p,f],i)=>person(c,x,1330,{...p,sit:1,sad:1,z:1.12,rot:sin(s.st*.8+i)*.01}));
 at(c,840,1370,.5*seg(u,.2,.7),1,1,()=>{cut(c,P(c,[[-10,-300],[14,-300],[22,0],[-2,0]]),'#4a2230',9);cut(c,P(c,[[-110,-130],[10,-130],[10,-100],[-110,-100]]),'#4a2230',9);cut(c,P(c,[[-106,-100],[-86,-100],[-90,0],[-108,0]]),'#4a2230',7)});
 cut(c,()=>c.rect(-200,1370,1500,900),'#4b1c28',4);cut(c,()=>c.rect(60,1180,690,70),'#fbf0d9',18);cut(c,P(c,[[70,1240],[740,1240],[770,1520],[40,1520]]),'#efdcb8',12);
 cut(c,()=>c.rect(420,1090,170,94),'#f3b8b0',9);cut(c,()=>c.rect(420,1080,170,30),'#fff',4);for(let i=0;i<4;i++){c.fillStyle='#2b978f';c.fillRect(440+i*38,1040,9,42);cut(c,()=>c.ellipse(444+i*38,1028+sin(s.st*3+i)*2,7,13,0,0,TAU),'#ffd070',2)}
 him(c,mix(930,1250,cl(s.u/2.4)),{walk:1,ph:s.u*SP,y:1560,z:1.35})},[['b1',.5]],[[0,.18,.35]]);
// 3 friends
S(2.8,(c,s,u)=>{s.pal='day';s.scroll=u*30;cam(c,1.05+u*.02,540,1000);land(c,s);cut(c,()=>c.rect(150,1290,330,24),'#8a5a38',9);cut(c,()=>c.rect(150,1200,330,22),'#8a5a38',7);[180,440].forEach(x=>cut(c,()=>c.rect(x,1200,16,210),'#6b4334',6));
 person(c,320,GY+30,{...PAL1,arm:-2.4+sin(s.st*2.6)*.3,face:1});person(c,170,GY+34,{...HER,coat:'#b8506a',trim:'#963c54',arm:-2.2+sin(s.st*2.6+2)*.3});him(c,mix(690,980,cl(s.u/2.8)),{walk:1,ph:s.u*SP,z:1.12});fore(c,s)},[['b2',.5]],[[0,.18,.35]]);
// 4 train
S(4.4,(c,s,u)=>{s.pal='day';cam(c,1.03+u*.012,540,1000);land(c,s);const tx=60*u+95*max(0,u-.8)**2;at(c,tx,0,0,1,1,()=>{for(let k=0;k<3;k++){const x=250-k*900;cut(c,()=>c.roundRect(x,900,860,390,26),'#a8332b',18);c.fillStyle='#f7e6c8';c.fillRect(x+10,1190,840,16);for(let w=0;w<3;w++){cut(c,()=>c.roundRect(x+60+w*265,960,205,180,18),'#f7d98a',5);if(!k&&w==0){c.save();c.beginPath();c.roundRect(x+60,960,205,180,18);c.clip();him(c,x+155,{y:1390});c.restore()}}for(let w=0;w<4;w++){cut(c,()=>c.arc(x+110+w*210,1310,44,0,TAU),'#2a2238',8);const a=tx/44;dot(c,x+110+w*210+cos(a)*26,1310+sin(a)*26,8,'#8d86a0')}}});
 cut(c,()=>c.rect(-200,1350,1500,900),'#c9a77a',14);cut(c,()=>c.rect(-200,1350,1500,26),'#f7e6c8',3);cut(c,()=>c.rect(-200,1640,1500,700),'#8a6748',14);
 person(c,300+min(s.u,3.4)*32,1560,{...MOM,z:1.18,walk:s.u<3.4,ph:s.u*7,arm:-2.5+sin(s.st*3)*.4,sad:1})},[['b3',.6]],[[0,.18,.35]]);
// 5 window
S(3.6,(c,s,u)=>{c.fillStyle='#6a2430';c.fillRect(0,0,W,H);c.save();c.beginPath();c.roundRect(110,330,860,900,60);c.clip();s.pal='day';s.scroll=u*520;at(c,0,-330,0,1,1,()=>{land(c,s);person(c,mix(330,150,u/3.6),1310,{...MOM,z:mix(.62,.12,seg(u,-1,3.4)),arm:-2.5+sin(s.st*3)*.4,sad:1})});c.restore();
 cut(c,()=>{c.roundRect(60,280,960,1000,90);c.roundRect(110,330,860,900,60)},'rgba(0,0,0,0)',1,0);c.save();c.shadowColor='rgba(8,5,26,.6)';c.shadowBlur=24;c.shadowOffsetY=14;c.beginPath();c.rect(-20,-20,W+40,H+40);c.roundRect(110,330,860,900,60);c.fillStyle='#8f2f35';c.fill('evenodd');c.restore();c.strokeStyle='#f7e6c8';c.lineWidth=22;c.beginPath();c.roundRect(110,330,860,900,60);c.stroke();
 cut(c,()=>c.rect(-20,1360,W+40,30),'#6a2430',6);him(c,560,{y:1960+sin(s.st*2)*4,z:2.5});},[['b4',.45]],[[0,.18,.35],[3.42,.3,.6]]);
// 6 opens it
S(4.8,(c,s,u)=>{const k=seg(u,1.7,3.6);cam(c,mix(1.08,2.75,k),mix(540,700,k),mix(980,1100,k));land(c,s);const o=seg(s.u,.6,1.4);door(c,700,s,{open:o,scr:o?scr(s):null});him(c,480,{wide:s.u>1.3,arm:-1.35*(seg(s.u,.2,.6)-seg(s.u,1.3,1.7))});fore(c,s)},[['c1',1.2]],[[1.3,.22,.4]]);
// 7 far figure
S(5.6,(c,s,u)=>{const k=seg(u,1,4.6);cam(c,mix(2.75,4.6,k),mix(700,632,k),mix(1100,1130,k));land(c,s);const e=seg(s.u,3.9,4.1);door(c,700,s,{open:1,scr:scr(s,{d:0,k:seg(s.u,.6,1.8),eye:e})});him(c,480,{wide:1});fore(c,s)},[['c2',.4]],[[5.1,.5,1]]);
// 8 turns
S(4,(c,s,u)=>{cam(c,1.1+u*.03,480,1010);land(c,s);door(c,700,s,{open:1,scr:scr(s,{noman:1})});him(c,480,{wide:1,face:s.u>.7?-1:1,tilt:s.u>1.5&&s.u<2.6?-.14:0});fore(c,s)},[['d1',.8]]);
// 9 shuts, walks faster
S(4.6,(c,s,u)=>{const v=max(0,s.u-1.3);s.scroll=v*330;cam(c,1.1,540,1000);land(c,s);const o=1-seg(s.u,.3,.75);door(c,700-s.scroll,s,{open:o,scr:o>0?scr(s,{noman:1}):null});him(c,480,{walk:v>0,ph:v*15,arm:v>0?undefined:-1.2*o,face:1,wide:s.u<1});fore(c,s)},[['d2',.5]]);
// 10 waiting
S(3.8,(c,s,u)=>{const v=min(s.u,1.9);s.scroll=2000+v*330-60*v*v/2;const end=2000+1.9*330-60*1.9*1.9/2;cam(c,1.1+u*.03,560,1000);land(c,s);const o=seg(s.u,2.7,3.4);door(c,710+end-s.scroll,s,{open:o,scr:o?scr(s,{d:2}):null});him(c,470,{walk:s.u<1.9,ph:s.u*14,wide:s.u>1.7,rot:s.u>1.9?-.05:0});fore(c,s)},[['e1',.4]],[[1.85,.22,.45]]);
// 11 closer
S(4,(c,s,u)=>{const k=seg(u,0,1.2);cam(c,mix(1.5,2.95,k)+u*.06,700,1100);land(c,s);door(c,700,s,{open:1,scr:scr(s,{d:s.u<2?1:2,eye:1})});him(c,480,{wide:1});fore(c,s)},[['e2',.4]],[[1.9,.26,.7],[3.75,.25,.6]]);
// 12 run
S(8,(c,s,u)=>{s.scroll=s.u*620;cam(c,1.12+sin(u*3)*.015,540,1010);land(c,s);const n=floor(s.scroll/640);for(let i=n;i<n+4;i++){const x=i*640-s.scroll+260,o=seg(1000-x,60,420);if(x>-420&&x<1400){const d=min(3,floor(i/2.4));door(c,x,s,{open:o,scr:o?scr(s,{d,eye:1,noman:0}):null})}}him(c,520,{walk:1,ph:s.u*21,wide:1,rot:.1,tilt:sin(s.u*4)*.05,y:GY+70,z:1.12});fore(c,s)},[['f1',.4],['f2',2.6]],[[2.4,.2,.4],[4.6,.2,.5],[6.2,.25,.6],[7.7,.35,1]]);
// 13 right behind him
S(6.4,(c,s,u)=>{cam(c,2.95+u*.05,700,1105);land(c,s);door(c,700,s,{open:1,scr:scr(s,{d:3,k:1,eye:seg(s.u,1.7,1.9),hand:seg(s.u,3.2,4.1),man:{arm:.05}})});him(c,480,{wide:1});fore(c,s)},[['f3',.3],['wait',4.3]],[[5.6,.8,1.1]]);
// 14 goes through
S(9,(c,s,u)=>{cam(c,1.1+seg(u,0,7)*.16,600,1010);land(c,s);const cl2=seg(s.u,7.5,7.75),e=seg(s.u,5.4,6.9),dk=seg(s.u,.6,1.3);door(c,700,s,{open:1-cl2,teal:1,dark:dk*.0,in:e>=.55?c=>{at(c,mix(-90,30,(e-.55)/.45),10,0,mix(.95,.8,e),mix(.95,.8,e),()=>man(c,{walk:e<1,ph:s.u*SP,nohat:e>.75}))}:null});
 if(e<.55)him(c,mix(400,600,e/.55),{walk:e>0,ph:s.u*SP,wide:s.u<4.8,face:s.u>1&&s.u<2.6?-1:1});const f=cl((s.u-7.6)/.6);if(s.u>6.6)at(c,520+sin(f*7)*40*(1-f),mix(1010,1450,s.u<7.6?0:f*f*(2-f)),sin(f*8)*.3*(1-f)+.12*f,1,1,()=>s.u>7.6&&hat(c));fore(c,s)},[['g1',.5],['g2',5.2]],[[7.6,.2,.4]]);
const teal=(c,s)=>tint(c,W,H,s.t,8);
// 15 quiet
S(4.6,(c,s,u)=>{cam(c,1.25+u*.05,540,1080);land(c,s);door(c,820,s,{open:0});him(c,470,{nohat:1,shut:0,rot:0,arm:.05,tilt:s.u>2.6?.12:-.05});fore(c,s);teal(c,s)},[['h1',.9]],[[0,.25,.6]]);
// 16 hands
S(3.8,(c,s,u)=>{cam(c,1.5,540,1000);land(c,s);teal(c,s);const k=seg(s.u,2.05,2.9);[[-1,360],[1,720]].forEach(([q,x])=>at(c,x,1090+sin(s.st*2+q)*6-20*k,q*.12,-q*1.0,1,()=>{const A=[[-64,60],[-82,-30],[-60,-46],[-46,-10],[-48,-130],[-22,-134],[-14,-40],[-8,-156],[18,-156],[20,-40],[34,-134],[58,-126],[50,20],[60,70]],B=[[-50,60],[-120,-60],[-128,-110],[-50,-30],[-74,-190],[-66,-270],[-20,-60],[-6,-230],[6,-310],[24,-60],[60,-200],[84,-270],[54,10],[48,70]],m=(a,b)=>`rgb(${a.map((v,i)=>floor(mix(v,b[i],k)))})`;cut(c,P(c,A.map((p,i)=>[mix(p[0],B[i][0],k),mix(p[1],B[i][1],k)])),m([190,214,168],[9,10,24]),14);cut(c,P(c,[[-84,50],[80,50],[120,800],[-130,800]]),m([38,140,124],[9,10,24]),16)}))},[['h2',.4]],[[2.05,.5,.8]]);
// 17 becomes it
S(2.6,(c,s,u)=>{cam(c,1.3+u*.08,480,1030);land(c,s);const k=seg(s.u,.3,1.3);if(k<.6)him(c,480,{nohat:1,wide:1,sq:1+k*.7});else shadeAt(c,480,GY+30,mix(.8,1,seg(s.u,.9,1.4)),s,{eye:seg(s.u,1.6,1.8)});fore(c,s);teal(c,s)},[],[[.7,.55,1.05]]);
// 18 view from inside
S(5,(c,s,u)=>{const x=mix(640,400,cl(s.u/5));cam(c,1.12+u*.02,540,1010);s.scroll=0;land(c,s);person(c,x,GY+34,{...HER,umb:1,walk:1,ph:s.u*8,face:-1});fore(c,s);c.setTransform(1,0,0,1,0,0);c.save();c.shadowColor='rgba(120,255,225,.5)';c.shadowBlur=50;c.beginPath();c.rect(-60,-60,W+120,H+120);c.rect(200,330,680,1180);c.fillStyle='#07100f';c.fill('evenodd');c.restore();c.strokeStyle='#1d3d38';c.lineWidth=26;c.strokeRect(200,330,680,1180);
 const r=seg(s.u,.6,1.6);claw(c,0,mix(20,250,r),900,PI-.1,1.5);claw(c,0,mix(1060,840,r),1060,.1,1.5)},[['i1',.4]],[[0,.2,.5]]);
// 19 tries to warn her
S(4.6,(c,s,u)=>{cam(c,1.1+u*.05,520,1010);land(c,s);const r=seg(s.u,1.3,2.6);door(c,700,s,{open:1,dark:1,eye:1});at(c,520,1452,.12,1,1,()=>hat(c));const tr=s.u>2.7,x=mix(400,300,cl(s.u/2.2));person(c,x,GY+34,{...HER,umb:1,walk:s.u<2.2,ph:s.u*8,face:tr?1:-1,wide:tr});if(r>0){c.save();c.beginPath();c.rect(-300,0,1130,H);c.clip();claw(c,0,mix(640,x+130,r),GY-330+sin(s.st*2)*5,0,.8);claw(c,0,mix(640,x+150,r),GY-190-sin(s.st*2)*5,0,.8);c.restore();c.fillStyle='#07060f';}fore(c,s)},[['i2',.3],['wait',2.0]],[[2.75,.3,.6]]);
// 20 her face
S(3.6,(c,s,u)=>{c.save();cam(c,1.6,540,1000);land(c,s);c.restore();person(c,430,2010+sin(s.st*9)*3,{...HER,z:3.3+u*.05,wide:1,tilt:-.05});const r=seg(u,.2,2.6);claw(c,0,mix(1120,900,r),820,-.12,2.1);claw(c,0,mix(1150,930,r),1290,.1,2.1)},[['i3',.45]],[[3.3,.4,.9]]);
// 21 the truth
S(8.4,(c,s,u)=>{if(u<3.4){cam(c,1.3+u*.06,700,1080);land(c,s);door(c,700,s,{open:1,teal:1,in:c=>shadeAt(c,0,10,.84,s,{eye:1,sad:1,lx:-3})});at(c,520,1452,.12,1,1,()=>hat(c));fore(c,s)}else{cam(c,3+(u-3.4)*.05,672,1110);land(c,s);door(c,700,s,{open:1,scr:scr(s,{d:3,eye:1,hand:mix(.75,1,seg(s.u,4.4,6)),man:{wide:0}})});fore(c,s)}},[['j1',.4],['j2',3.6]],[[3.28,.24,.5],[8.15,.25,.5]]);
// 22 she runs
S(3.6,(c,s,u)=>{s.scroll=s.u*640;cam(c,1.12,540,1010);land(c,s);person(c,mix(380,560,u/3.6),GY+60,{...HER,walk:1,ph:s.u*20,wide:1,rot:.12,z:1.1});fore(c,s)},[['k1',.4]]);
// 23 her door
S(10.6,(c,s,u)=>{const v=min(s.u,1.6);s.scroll=v*300-90*v*v;cam(c,1.02+u*.035,590,1000);land(c,s);const e=1.6*300-90*2.56,o=.3*seg(s.u,7.9,8.9);door(c,700+e-s.scroll,s,{open:o,teal:1,noglow:0});person(c,330,GY+34,{...HER,walk:s.u<1.6,ph:s.u*13,wide:s.u>4.4,rot:s.u>7.9?-.05:0});fore(c,s)},[['k2',.7],['k3',5.7]],[[8.9,.25,.6]]);
const CAP={a1:['That door wasn’t|there yesterday.'],a2:['He had walked this road|a thousand times.','Always away|from something.'],b1:['Away from dinners.'],b2:['Away from friends.'],b3:['Away from his own mother,','waving at a train.'],b4:['And he never, ever,|looked back.'],c1:['So when he opened|the door...','...he saw himself.'],c2:['And far behind him,|on the hill...','...he saw|something else.'],d1:['He turned around.','Nothing was there.'],d2:['So he shut the door,','and walked|a little faster.'],e1:['But the door was|waiting for him.'],e2:['And this time,|the thing was closer.'],f1:['So he ran.'],f2:['Door after door|after door.','Closer. And closer.'],f3:['Until it was standing|right behind him.'],wait:['“Wait!”'],g1:['There was only one way','to get rid of what|was behind him.'],g2:['Go through...','...and shut the door.'],h1:['For a moment,|everything was quiet.'],h2:['Then he saw|his hands.'],i1:['And through the door,|he saw a stranger,','walking away.'],i2:['He tried|to warn her.'],i3:['But all she saw...','...was a monster.'],j1:['You see, it had never|been hunting him.'],j2:['It was only the last person|who never looked back...','...begging him to stop.'],k1:['She ran, all the way|down the road.'],k2:['And there, in the middle|of an empty field,','was a door.'],k3:['It wasn’t there|yesterday.']};
const caps=[];VO.forEach(([n,a])=>{const d=DUR[n],C=CAP[n],T=C.join('').length;let q=a;C.forEach((l,i)=>{const e=q+d*l.length/T;caps.push([q-.08,e+(i==C.length-1?.35:0),l.split('|')]);q=e})});
const OV=[];caps.forEach((q,i)=>{const n=caps[i+1];if(n&&q[1]>n[0]+.01){OV.push([n[0]-.12,q[1]+.05]);q[1]=n[0]+.01}});
function strip2(c,lines,t,a,b){const k=seg(t,a,a+.13)*(1-seg(t,b-.08,b));if(k<=0)return;at(c,W/2,440,-.02+(rnd(floor(a*9))-.5)*.02,.92+k*.08,.92+k*.08,()=>{c.globalAlpha=k;c.font='68px Lilita';const w=max(...lines.map(l=>c.measureText(l).width))+84,h=lines.length*80+46,e=[];for(let x=-w/2;x<=w/2;x+=22)e.push([x,-h/2+(rnd(x+3)-.5)*12]);for(let x=w/2;x>=-w/2;x-=22)e.push([x,h/2+(rnd(x+90)-.5)*12]);cut(c,P(c,e),'#fbf0d9',14);c.fillStyle='#1b1633';c.textAlign='center';c.textBaseline='middle';lines.forEach((l,i)=>c.fillText(l,0,(i-(lines.length-1)/2)*80+4))})}
const TOTAL=shots.reduce((a,s)=>a+s.d,0),OFFT=119.05;
const glitchAt=t=>max(0,...G.map(([a,d,p])=>t>=a&&t<a+d?p*sin((t-a)/d*PI)**.5:0));
const cv=mk(W,H),X=cv.getContext('2d',{willReadFrequently:true}),out=mk(W,H),O=out.getContext('2d');
function frame(t){const sh=[...shots].reverse().find(q=>t>=q.a-1e-6),u=t-sh.a,st=floor(t*10+1e-6);X.setTransform(1,0,0,1,0,0);X.save();sh.f(X,{t,st,u:floor(u*12+1e-4)/12},u,sh.d);X.restore();X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;
 caps.forEach(q=>strip2(X,q[2],t,q[0],q[1]));
 X.globalCompositeOperation='multiply';X.drawImage(grain,0,0);const v=X.createRadialGradient(W/2,H*.52,520,W/2,H*.52,1180);v.addColorStop(0,'#fff');v.addColorStop(1,'#77708c');X.fillStyle=v;X.fillRect(0,0,W,H);X.globalCompositeOperation='source-over';
 // CRT pass: channel split, torn rows, scanlines, static
 const g=glitchAt(t),A=X.getImageData(0,0,W,H).data,D=O.createImageData(W,H),B=D.data,f=floor(t*30+.01),k=floor(t*12),sp=Math.round(3+g*24),roll=(t*300)%(H+500)-250;let seed=f*7919+17;
 const wv=(y)=>{let d=sin(y*.011+t*9)*g*8;const q=floor(y/46);if(rnd(q*3+k)<g*.62)d+=(rnd(q+k*7)-.5)*300*g;if(abs(y-roll)<26)d+=(26-abs(y-roll))*.35;return Math.round(d)};
 const jump=g>.85?Math.round(sin(t*19)*70):0;
 for(let y=0;y<H;y++){const d=wv(y),yy=(y+jump+H)%H,line=(y%6<2?.95:1.24)*(abs(y-roll)<90?1.07:1),ns=9+g*42,row=yy*W,bar=g>.5&&rnd(floor(y/12)+k*31)<g*.055;
  for(let x=0;x<W;x++){const a=cl(x+d+sp,0,W-1),m=cl(x+d,0,W-1),e=cl(x+d-sp,0,W-1),i=(y*W+x)*4;seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;const n=((seed>>12&255)/255-.5)*ns*(bar?5:1)+(bar?55:0);
   B[i]=A[(row+a)*4]*line+n;B[i+1]=A[(row+m)*4+1]*line*1.01+n;B[i+2]=A[(row+e)*4+2]*line+n;B[i+3]=255}}
 O.putImageData(D,0,0);
 if(t>=OFFT){const q=seg(t,OFFT,OFFT+.17),r=seg(t,OFFT+.17,OFFT+.4);const im=mk(W,H);im.getContext('2d').drawImage(out,0,0);O.fillStyle='#030406';O.fillRect(0,0,W,H);const h=max(5,H*(1-q)),w=W*(1-r);if(r<1){O.drawImage(im,(W-w)/2,(H-h)/2,w,h);O.fillStyle=`rgba(225,255,245,${q*.85})`;O.fillRect((W-w)/2,(H-h)/2,w,h)}}
 return out.toDataURL('image/jpeg',.95)}
