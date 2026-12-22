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
const DUR={"a1": 2.32, "a2": 4.51, "a3": 5.36, "b1": 4.06, "b2": 4.07, "c1": 0.8, "c2": 2.88, "c3": 1.16, "d1": 6.6, "d2": 1.25, "d3": 3.09, "d4": 3.87, "e1": 2.81, "e2": 2.35, "e3": 3.87, "f1": 3.78, "f2": 4.48, "f3": 2.75, "g1": 5.75, "g2": 5.2, "sorry": 1.0};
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
 const head=()=>at(c,2,-312,o.tilt||0,1,1,()=>{if(o.back||o.blank){if(o.back){cut(c,()=>c.arc(0,-4,56,0,TAU),o.hc,8);if(o.hair=='bun')cut(c,()=>c.arc(0,-56,25,0,TAU),o.hc,5);return}cut(c,()=>c.arc(0,0,54,0,TAU),'#f7f1e4',8);if(o.hair=='bun')cut(c,()=>c.arc(-44,-42,25,0,TAU),o.hc,5);cut(c,()=>{c.arc(0,-4,57,PI*.95,PI*1.93);c.quadraticCurveTo(0,-36,-30,-14);c.closePath()},o.hc,5);return}if(o.hair=='bob')cut(c,()=>{c.moveTo(-60,42);c.quadraticCurveTo(-78,-66,0,-68);c.quadraticCurveTo(40,-66,42,-30);c.lineTo(-6,-20);c.lineTo(-14,46);c.closePath()},o.hc,6);
  cut(c,()=>c.arc(0,0,52,0,TAU),o.skin,8);cut(c,P(c,[[46,-2],[64,12],[45,18]]),o.skin,3);const e=o.wide?13:7;if(o.wide)dot(c,24,-5,17,'#fff');if(o.shut){c.strokeStyle='#2a1838';c.lineWidth=4;c.beginPath();c.arc(24,-2,9,PI,0);c.stroke()}else dot(c,o.wide?28:24,-5,e*.75,'#1b1633');
  if(o.wide){c.beginPath();c.ellipse(24,28,9,13,0,0,TAU);c.fillStyle='#7a2b2b';c.fill()}else{c.strokeStyle='#8e3f38';c.lineWidth=4;c.beginPath();c.arc(24,o.sad?36:20,11,o.sad?PI*1.1:.1*PI,o.sad?PI*1.9:.8*PI);c.stroke()}
  if(o.hair=='bob')cut(c,()=>{c.moveTo(-54,-10);c.quadraticCurveTo(-54,-64,4,-62);c.quadraticCurveTo(46,-56,48,-26);c.quadraticCurveTo(10,-22,-18,-34);c.lineTo(-24,34);c.lineTo(-54,38);c.closePath()},o.hc,4);
  else if(o.hair=='bun'){cut(c,()=>c.arc(-44,-42,25,0,TAU),o.hc,5);cut(c,()=>{c.arc(0,-2,55,PI*.9,PI*1.9);c.quadraticCurveTo(10,-30,-24,-8);c.closePath()},o.hc,5)}
  else cut(c,()=>{c.arc(0,-4,55,PI*.95,PI*1.93);c.quadraticCurveTo(0,-36,-30,-14);c.closePath()},o.hc,5)});head();
 if(o.umb){c.save();c.translate(50,0);cut(c,P(c,[[26,-200],[33,-200],[33,-470],[26,-470]]),'#5a3523',4);cut(c,()=>{c.moveTo(-150,-410);c.quadraticCurveTo(-110,-540,30,-548);c.quadraticCurveTo(170,-540,210,-410);for(let i=0;i<4;i++)c.quadraticCurveTo(165-i*90,-440,120-i*90,-410);c.closePath()},'#c8402f',12);cut(c,()=>{c.moveTo(-60,-410);c.quadraticCurveTo(-30,-520,30,-548);c.quadraticCurveTo(90,-520,120,-410);c.quadraticCurveTo(75,-440,30,-410);c.quadraticCurveTo(-15,-440,-60,-410);c.closePath()},'#e8603f',2,.1);c.restore()}
 if(!o.back&&!o.noarm)at(c,6,-246,o.umb?-2.35:(o.arm??(o.walk?sin(o.ph)*.5:.05)),1,1,()=>{cut(c,P(c,[[-15,-6],[15,-6],[18,96],[-12,96]]),o.coat,6);cut(c,()=>c.arc(3,107,15,0,TAU),o.skin,4)})})}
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
const DAD={coat:'#3f5f7a',trim:'#2f4a60',hair:'s',hc:'#8a8590',skin:'#b9825c',leg:'#222a40'},SIS={coat:'#2b978f',trim:'#23817b',hair:'bun',hc:'#2a1a18',skin:'#c98a62',leg:'#3a2440'};
const rect=(c,x,y,w,h,f,d=10,e)=>cut(c,()=>c.rect(x,y,w,h),f,d,e);
function room(c,wall,stripe,floor){c.fillStyle=wall;c.fillRect(-500,-500,2100,3000);c.fillStyle=stripe;for(let i=-5;i<20;i++)c.fillRect(i*96,-500,40,1920);rect(c,-500,1400,2100,1100,floor,16);rect(c,-500,1385,2100,30,'#f7e6c8',5);c.strokeStyle='rgba(20,8,10,.35)';c.lineWidth=4;for(let i=0;i<6;i++){c.beginPath();c.moveTo(-500,1470+i*90);c.lineTo(1600,1470+i*90);c.stroke()}}
function clock(c,x,y,r,a){cut(c,()=>c.arc(x,y,r+18,0,TAU),'#8a5a38',16);cut(c,()=>c.arc(x,y,r,0,TAU),'#fbf0d9',5);for(let i=0;i<12;i++)dot(c,x+cos(i*PI/6)*r*.82,y+sin(i*PI/6)*r*.82,5,'#1b1633');c.strokeStyle='#1b1633';c.lineCap='round';[[a,.72,8],[a/12-1,.48,12]].forEach(([q,l,w])=>{c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(x+cos(q-PI/2)*r*l,y+sin(q-PI/2)*r*l);c.stroke()});dot(c,x,y,10,'#c8402f')}
const nameTag=(c,x,y)=>{rect(c,x-62,y,124,48,'#fbf0d9',6);c.strokeStyle='#4a2230';c.lineWidth=4;c.beginPath();c.moveTo(x-46,y+30);for(let i=0;i<=8;i++)c.quadraticCurveTo(x-46+i*11+5,y+(i%2?36:10),x-46+i*11+10,y+28);c.stroke()};
function hook(c,x,y,coat,sway=0){rect(c,x-90,y-14,180,28,'#6b4334',8);dot(c,x,y+4,13,'#ffd070');nameTag(c,x,y-78);if(coat)at(c,x,y+10,sway,1,1,()=>{cut(c,P(c,[[-22,0],[22,0],[66,60],[100,330],[-96,330],[-64,60]]),'#f2b92c',14);cut(c,P(c,[[-8,20],[8,20],[14,330],[-4,330]]),'#cf9418',2,0);cut(c,P(c,[[-64,60],[-108,250],[-78,262],[-40,90]]),'#e0a824',6);cut(c,P(c,[[64,60],[112,250],[82,262],[40,90]]),'#e0a824',6)})}
function stairs(c){const p=[[700,1400]];for(let i=0;i<8;i++){p.push([700+i*62,1400-(i+1)*72]);p.push([700+(i+1)*62,1400-(i+1)*72])}p.push([1300,824],[1300,1400]);cut(c,P(c,p),'#8a5a38',20);for(let i=0;i<8;i++){rect(c,696+i*62,1400-(i+1)*72,74,16,'#c99a6b',5);rect(c,724+i*62,1400-(i+1)*72-190,12,190,'#4a2b1e',5)}c.strokeStyle='#4a2b1e';c.lineWidth=22;c.beginPath();c.moveTo(690,1140);c.lineTo(1210,540);c.stroke()}
function photo(c,x,y,her,z=1){at(c,x,y,(rnd(x)-.5)*.06,z,z,()=>{rect(c,-92,-112,184,224,'#c99a4a',12);rect(c,-74,-94,148,188,'#dfc9a0',3,0);c.save();c.beginPath();c.rect(-74,-94,148,188);c.clip();[[ -42,MOM],[0,DAD],[44,SIS]].forEach(([q,p],i)=>person(c,q,120+(i==1?-14:4),{...p,sit:1,z:.45}));c.globalAlpha=her;person(c,6,170,{...HER,z:.45,sit:1});c.restore()})}
function hall(c,s,o={}){room(c,'#6f3340','#7d3c49','#4b1f28');stairs(c);clock(c,190,720,110,o.ca??s.st*.4);photo(c,420,760,1,.8);photo(c,640,690,1,.7);if(o.hook!==false)hook(c,o.hx??470,1000,o.coat,sin(s.st*1.3)*.015)}
function chair(c,x,y,z=1){at(c,x,y,0,z,z,()=>{rect(c,-72,-250,18,250,'#8a5a38',7);rect(c,54,-250,18,250,'#8a5a38',7);rect(c,-72,-250,144,34,'#a06c44',7);rect(c,-72,-180,144,22,'#a06c44',5);rect(c,-84,-80,168,30,'#a06c44',9)})}
const FAM=[[170,MOM],[405,DAD],[640,SIS]];
// turn: 0 backs, 1 faces (blank)
function kitchen(c,s,o={}){room(c,'#35505c','#3e5d69','#22343d');rect(c,130,540,230,300,'#f7e6c8',14);rect(c,150,560,190,260,'#161c44',3,0);dot(c,295,630,30,'#ffe3a0');clock(c,790,660,92,o.ca??0);
 cut(c,()=>c.arc(515,480,66,PI,TAU),'#ffd070',22);rect(c,508,-300,14,720,'#1b2c34',4);c.save();const g=c.createRadialGradient(515,520,20,515,900,700);g.addColorStop(0,'rgba(255,208,112,.34)');g.addColorStop(1,'rgba(255,208,112,0)');c.fillStyle=g;c.fillRect(-300,200,1700,1500);c.restore();
 const t=o.turn||0,face=t>.5,sq=max(.08,abs(cos(t*PI)));FAM.forEach(([x,p],i)=>{if(!face)0;at(c,x,1390,0,sq,1,()=>person(c,0,0,{...p,sit:1,z:1.05,back:!face,blank:face,tilt:face?sin(s.st*.7+i*2)*.06:0}));if(!face)chair(c,x,1390)});chair(c,900,1390);
 if(!face){rect(c,70,1520,640,44,'#fbf0d9',16);cut(c,P(c,[[86,1560],[694,1560],[720,1760],[60,1760]]),'#efdcb8',12);[190,390,590].forEach(x=>cut(c,()=>c.ellipse(x,1520,58,13,0,0,TAU),'#8fb0ba',5))}
 if(face){rect(c,30,1240,800,54,'#fbf0d9',18);cut(c,P(c,[[50,1290],[810,1290],[840,1520],[20,1520]]),'#efdcb8',12)}}
const G=[];const shots=[];const VO=[];const S=(d,f,vo=[],gl=[])=>{const a=shots.reduce((q,s)=>q+s.d,0);shots.push({a,d,f});vo.forEach(v=>VO.push([v[0],a+v[1]]));gl.forEach(g=>G.push([a+g[0],g[1],g[2]]))};
const cam=(c,z,x,y)=>{c.translate(W/2,H/2);c.scale(z,z);c.translate(-x,-y)};
const onPhone=(c,x,y,o)=>{person(c,x,y,{...SIS,z:1.45,face:-1,noarm:1,...o});at(c,x+5,y-407,-.88,.62,.62,()=>{rect(c,-105,-20,210,40,'#e2502c',10);[-85,85].forEach(q=>cut(c,()=>c.arc(q,-8,36,0,TAU),'#e2502c',8))});cut(c,P(c,[[x-30,y-352],[x+14,y-344],[x-52,y-216],[x-96,y-236]]),'#23817b',7);cut(c,P(c,[[x-96,y-232],[x-56,y-216],[x+6,y-372],[x-26,y-386]]),'#36aca2',8);cut(c,()=>c.arc(x-8,y-392,23,0,TAU),SIS.skin,5)};
const run=(c,s,x,o={})=>person(c,x,o.y??GY+40,{...HER,walk:1,ph:s.u*18,rot:.1,z:1.1,...o});
// 1 hiding
S(4.6,(c,s,u)=>{const v=min(s.u,3);s.scroll=v*420-60*v*v;cam(c,1.08+u*.015,540,1010);land(c,s);door(c,700+(1260-540)-s.scroll,s,{});run(c,s,330,{walk:s.u<3,face:s.u>1.2&&s.u<2.2?-1:1,wide:1,rot:s.u<3?.1:0});fore(c,s)},[['a1',1.6]],[[0,.25,.5]]);
// 2 opens, steps in
S(5.6,(c,s,u)=>{const k=seg(u,3,5.4);cam(c,mix(1.2,3.1,k),mix(560,700,k),mix(1040,1100,k));land(c,s);const o=seg(s.u,.6,1.5);const L=layer('hl',DW*3,DH*3),i=L.getContext('2d');i.setTransform(1,0,0,1,0,0);i.scale(.83,.83);i.translate(0,100);hall(i,s,{});const e=seg(s.u,3,4.4);door(c,700,s,{open:o,scr:o?L:null,in:e>.05?c=>person(c,mix(-130,0,e),0,{...HER,walk:e<1,ph:s.u*11,z:mix(1,.7,e)}):null});if(e<=.05)person(c,mix(400,500,seg(s.u,0,.6)),GY+34,{...HER,z:1,arm:-1.4*seg(s.u,.2,.6),wide:s.u>1.5});fore(c,s)},[['a2',.6]],[[5.3,.3,.7]]);
// 3 the hall
S(6.6,(c,s,u)=>{const x=u<2?190:u<3.6?800:470,y=u<2?760:u<3.6?1000:980;cam(c,(u<2?1.9:u<3.6?1.35:1.9)+(u%2)*.03,x,y);hall(c,s,{});person(c,u<3.6?350:300,1450,{...HER,z:1.2,wide:u>4})},[['a3',.5]],[[2,.15,.35],[3.6,.15,.35]]);
// 4 the argument
S(5,(c,s,u)=>{cam(c,1.05+u*.03,540,1050);room(c,'#c9874f','#d5945a','#7a4a2c');clock(c,540,700,90,s.st*.2);const g=s.u>2.9;person(c,g?mix(330,-250,seg(s.u,2.9,4.4)):330,1450,{...HER,z:1.45,face:g?-1:1,walk:g,ph:s.u*12,sad:1,arm:g?undefined:-1.6+sin(s.st*4)*.5});person(c,770,1450,{...SIS,z:1.45,face:-1,sad:1,arm:s.u<2.9?-1.6+sin(s.st*4+3)*.5:.05,shut:s.u>3.6})},[['b1',.5]],[[0,.2,.4],[4.4,.2,.6]]);
// 5 tomorrow
S(5.2,(c,s,u)=>{cam(c,1+u*.025,540,960);room(c,'#2f3566','#373e73','#1d2147');const n=floor(max(0,s.u-.6)*4);rect(c,250,600,580,720,'#fbf0d9',26);rect(c,250,600,580,150,'#c8402f',6);[330,750].forEach(x=>rect(c,x-12,560,24,100,'#c99a4a',7));c.fillStyle='#1b1633';c.font='330px Lilita';c.textAlign='center';c.textBaseline='middle';c.fillText(String(1+n%31),540,1040);c.font='70px Lilita';c.fillStyle='#fbf0d9';c.fillText('TOMORROW',540,680);for(let i=0;i<min(9,n);i++){const q=max(0,s.u-.6-i*.25);at(c,540+(rnd(i)-.5)*900*q,1050+q*q*420,(rnd(i+5)-.5)*3*q,.55,.55,()=>rect(c,-200,-200,400,400,'#efdcb8',20))}},[['b2',.6]],[[0,.2,.3]]);
// 6 hello
S(7.6,(c,s,u)=>{cam(c,1.25+seg(u,4.5,7.4)*.5,mix(540,800,seg(u,4.5,7.4)),1050);hall(c,s,{hx:330});rect(c,720,760,250,640,'#f7e6c8',16);rect(c,742,782,206,618,'#1a1320',3,0);const o=seg(s.u,4.6,5.6);c.save();c.beginPath();c.rect(742,782,206,618);c.clip();c.globalAlpha=o;c.fillStyle='#ffd070';c.fillRect(742,782,206,618);c.globalAlpha=1;c.restore();person(c,mix(420,610,seg(s.u,5.4,7.4)),1450,{...HER,z:1.2,walk:s.u>5.4&&s.u<7.4,ph:s.u*9,wide:s.u>4.4,face:1,arm:s.u<1.6?-1.9:undefined})},[['c1',.5],['c2',2],['c3',5.6]],[[5.5,.3,.6]]);
// 7 four chairs
S(8.2,(c,s,u)=>{const x=u<3?540:u<4.1?170:u<5.2?405:u<6.3?640:540;cam(c,u<3?1.0+u*.03:u<6.3?2.1:1.1,x,u<3?1010:u<6.3?1190:1060);kitchen(c,s,{turn:0})},[['d1',.5]],[[0,.3,.9],[3,.12,.3],[4.1,.12,.3],[5.2,.12,.3]]);
// 8 you're late
S(3.2,(c,s,u)=>{cam(c,1.15+u*.06,540,1080);kitchen(c,s,{turn:0});person(c,930,1560,{...HER,z:1.5,wide:1,face:-1,rot:.01})},[['d2',.9]],[[.9,.35,.7]]);
// 9 clock backward
S(4.2,(c,s,u)=>{cam(c,3+u*.25,790,660);kitchen(c,s,{ca:-s.u*s.u*2.2})},[['d3',.5]],[[3.9,.3,.6]]);
// 10 photographs
S(5.4,(c,s,u)=>{cam(c,1+u*.035,540,1000);room(c,'#6f3340','#7d3c49','#4b1f28');const f=k=>1-seg(s.u,1.6+k*.5,3.4+k*.5);photo(c,330,780,f(0),2);photo(c,770,1000,f(1),1.7);photo(c,360,1300,f(2),1.55)},[['d4',.6]],[[4.6,.3,.7]]);
// 11 please turn around
S(4.4,(c,s,u)=>{cam(c,1.05+u*.07,500,1100);kitchen(c,s,{turn:0});person(c,880,1570,{...HER,z:1.5,sad:1,face:-1,arm:-1.2,tilt:.08})},[['e1',.6]]);
// 12 turning
S(4.4,(c,s,u)=>{cam(c,1.2+u*.03,405,1140);kitchen(c,s,{turn:.5*seg(u,.5,2.4)+.5*seg(u,3,3.15)})},[['e2',.4]],[[3.0,.5,1.15]]);
// 13 no faces
S(5.2,(c,s,u)=>{const x=u<1.6?170:u<3?640:405;cam(c,u<3?2.6+u*.1:mix(2.2,4.2,seg(u,3,5.2)),x,u<3?1060:1070);kitchen(c,s,{turn:1})},[['e3',.5]],[[1.6,.2,.6],[3,.2,.6]]);
// 14 cannot remember
S(5.2,(c,s,u)=>{cam(c,1.05+u*.04,540,1000);c.fillStyle='#1a1630';c.fillRect(-300,-300,1700,2600);[[300,720,MOM],[780,900,DAD],[360,1270,SIS]].forEach(([x,y,p],i)=>{const k=seg(s.u,.5+i*.9,1.6+i*.9);at(c,x,y+sin(s.st+i*2)*12,(i-1)*.08,1,1,()=>{rect(c,-150,-170,300,340,'#fbf0d9',20);c.save();c.beginPath();c.rect(-130,-150,260,300);c.clip();c.fillStyle='#8a86a8';c.fillRect(-130,-150,260,300);person(c,-5,560,{...p,sit:1,z:1.75,blank:k>.5});c.restore()})})},[['f1',.6]],[[1,.2,.5],[1.9,.2,.5],[2.8,.2,.5]]);
// 15 run for the door
S(5.8,(c,s,u)=>{cam(c,1.15+seg(u,2.4,5)*.6,mix(560,480,seg(u,2.4,5)),1060);hall(c,s,{ca:-s.st*3});const x=mix(1150,690,seg(s.u,0,2.2));run(c,s,x,{y:1460,walk:s.u<2.2,face:-1,wide:1,z:1.3,rot:s.u<2.2?-.1:0})},[['f2',.5]],[[0,.3,.7],[2.4,.3,.8]]);
// 16 her coat
S(5.4,(c,s,u)=>{cam(c,u<1.2?1.35:1.6+seg(u,3.2,5.4)*.25,u<1.2?560:600,u<1.2?1060:1120);hall(c,s,{coat:u>=1.2,ca:-s.st*3});const k=seg(s.u,3.2,4.6);if(u>=3.2){person(c,720,1470,{...HER,coat:'#b9b4c4',trim:'#99949f',hc:'#8f8a98',leg:'#77727f',skin:'#f7f1e4',z:1.35,face:-1,blank:k>.6,wide:1})}else person(c,720,1470,{...HER,z:1.35,face:-1,wide:1})},[['f3',1.3]],[[1.2,.35,1],[4.4,.4,.8]]);
// 17 the real house: phone
S(7.4,(c,s,u)=>{cam(c,1.1+u*.025,540,1060);room(c,'#c9a35f','#d4b06c','#6b4a30');rect(c,120,560,250,330,'#f7e6c8',14);rect(c,142,582,206,286,'#2a3670',3,0);rect(c,190,1140,300,40,'#8a5a38',12);[210,450].forEach(x=>rect(c,x,1180,22,230,'#6b4334',7));
 const up=s.u>4,j=!up&&s.u%1.3<.8?sin(u*75)*.07:0;rect(c,260,1090,170,52,'#c8402f',10);if(!up)at(c,up?mix(345,690,seg(s.u,3.6,4.3)):345,up?mix(1068,985,seg(s.u,3.6,4.3)):1068,up?-1.1*seg(s.u,3.6,4.3):j,1,1,()=>{rect(c,-105,-20,210,40,'#e2502c',10);[-85,85].forEach(x=>cut(c,()=>c.arc(x,8,36,0,TAU),'#e2502c',8))});
 if(up)onPhone(c,560,1450,{});else person(c,mix(1150,560,seg(s.u,1.2,3.6)),1450,{...SIS,z:1.45,face:-1,walk:s.u>1.2&&s.u<3.6,ph:s.u*10,arm:s.u>3.6?-1.3:undefined})},[['g1',.7]],[[0,.2,.4]]);
// 18 static and one word
S(8.6,(c,s,u)=>{cam(c,2+seg(u,4,8.4)*1.2,720,1000);room(c,'#c9a35f','#d4b06c','#6b4a30');onPhone(c,720,1450,{wide:s.u>5.6,sad:1});
 c.strokeStyle='#8ff0d8';c.lineWidth=6;c.beginPath();const amp=10+(s.u>5.9&&s.u<7?70:14*seg(s.u,.5,1));for(let x=430;x<=1010;x+=9)c.lineTo(x,830+(rnd(x+floor(u*24))-.5)*amp*2);c.stroke()},[['g2',.5],['sorry',6.1]],[[.5,.3,.6],[6,.6,.9]]);
// 19 the empty hall
S(8.4,(c,s,u)=>{cam(c,1.7-seg(u,0,5)*.65,560,mix(1150,1040,seg(u,0,5)));hall(c,s,{coat:1,hook:true,ca:-s.st*.2});at(c,500,1560,-.35,1.3,1.3,()=>{cut(c,()=>{c.moveTo(-150,0);c.quadraticCurveTo(-110,-130,30,-138);c.quadraticCurveTo(170,-130,210,0);for(let i=0;i<4;i++)c.quadraticCurveTo(165-i*90,-30,120-i*90,0);c.closePath()},'#c8402f',14);rect(c,26,0,8,110,'#5a3523',4)});
 if(s.u>5.6)door(c,840,s,{z:.95,open:.25*seg(s.u,6.4,7.4),teal:1})},[],[[5.6,.4,1],[7.6,.4,.9]]);
const CAP={a1:['She only wanted|somewhere to hide.'],a2:['So she opened|the red door...','...and stepped into|her own front hall.'],a3:['The same clock.|The same stairs.','The same coat hook,|with her name on it.'],b1:['She had not been home|in six years.','Not since|the argument.'],b2:['She always meant|to say sorry.','She always said...|tomorrow.'],c1:['“Hello?”'],c2:['And from the kitchen,|her sister answered.'],c3:['“In here.”'],d1:['There were four chairs|at the table.','Her mother.|Her father.','Her sister.|All facing the wall.'],d2:['“You’re late.”'],d3:['She looked at the clock.|It was running backward.'],d4:['She looked at|the photographs.','In every one,|she was fading.'],e1:['“Turn around. Please.','I came to say sorry.”'],e2:['And slowly,|all of them turned.'],e3:['They had no faces.','Only paper,|smooth and white.'],f1:['She had been gone|so long...','...that she could not|remember them.'],f2:['She ran for the door.','But there was only a hook,|with her name on it.'],f3:['And her coat was|already hanging there.'],g1:['Far away, in the real house,|a phone began to ring.','Her sister|picked it up.'],g2:['There was no voice.|Only static...','...and one word,|that sounded like sorry.'],sorry:['“...sorry.”']};
const caps=[];VO.forEach(([n,a])=>{const d=DUR[n],C=CAP[n],T=C.join('').length;let q=a;C.forEach((l,i)=>{const e=q+d*l.length/T;caps.push([q-.08,e+(i==C.length-1?.35:0),l.split('|')]);q=e})});
const OV=[];caps.forEach((q,i)=>{const n=caps[i+1];if(n&&q[1]>n[0]+.01){OV.push([n[0]-.12,q[1]+.05]);q[1]=n[0]+.01}});
function strip2(c,lines,t,a,b){const k=seg(t,a,a+.13)*(1-seg(t,b-.08,b));if(k<=0)return;at(c,W/2,440,-.02+(rnd(floor(a*9))-.5)*.02,.92+k*.08,.92+k*.08,()=>{c.globalAlpha=k;c.font='68px Lilita';const w=max(...lines.map(l=>c.measureText(l).width))+84,h=lines.length*80+46,e=[];for(let x=-w/2;x<=w/2;x+=22)e.push([x,-h/2+(rnd(x+3)-.5)*12]);for(let x=w/2;x>=-w/2;x-=22)e.push([x,h/2+(rnd(x+90)-.5)*12]);cut(c,P(c,e),'#fbf0d9',14);c.fillStyle='#1b1633';c.textAlign='center';c.textBaseline='middle';lines.forEach((l,i)=>c.fillText(l,0,(i-(lines.length-1)/2)*80+4))})}
const TOTAL=shots.reduce((a,s)=>a+s.d,0),OFFT=TOTAL-.95;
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
