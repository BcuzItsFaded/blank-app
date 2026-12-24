/* The edit list and draw(t). */
const S=[];const shot=(t0,fn,tr)=>S.push([t0,fn,tr]);
const COOL={rim:'rgba(190,250,245,.6)',rimL:'rgba(90,170,190,.35)'},BULB={rim:'rgba(255,225,150,.6)',rimL:'rgba(120,170,160,.3)'},GRAVE={rim:'rgba(180,235,235,.55)',rimL:'rgba(60,110,120,.35)'};
/* chest-up portrait over any backdrop */
function close(t,who,o={}){(o.back||(()=>black('#0a1418')))();if(o.dim!==0)rect(-400,-400,W+800,H+800,`rgba(2,10,14,${o.dim??.45})`);
  person(t,Object.assign({who,x:640,y:480,s:2.1,mouth:talk(who,t),lh:[-150,400],rh:[150,400]},COOL,o))}
function girlCU(t,o={}){(o.back||(()=>black('#03080a')))();kid(t,Object.assign({i:0,x:640,y:1190,s:2.4,mouth:talk('girl',t),rim:'rgba(180,235,235,.6)'},o))}
const hallBack=t=>()=>{x.save();cam(0,1.5,1.5,820,300);pool(t);x.restore()};
const caveBack=(t,o)=>()=>{x.save();cam(0,1.6,1.6,(o&&o.cx)||500,330);below(t,Object.assign({shaft:false},o));x.restore()};
const plantBack=(t,o)=>()=>plant(t,o);
/* the towels */
const towel=(a,b,s,rot,c)=>at(a,b,s,rot,()=>{path('M-60 -16C-30 -34 30 -30 62 -14C70 10 40 26 0 22C-44 26 -72 8 -60 -16Z',c);path('M-50 -4C-20 -18 24 -14 52 0',null,'rgba(0,0,0,.2)',4)});

/* 1 — the last swimmer */
shot(0,(t,u)=>{cam(u/2.6,1,1.12,640,360,640,330);pool(t)});
shot(2.45,(t,u)=>{black('#0a3442');vgrad(-200,-200,W+400,H+400,'#0b2d3a','#1b8296');const T=2.75;
  for(let i=0;i<40;i++)ell(hash(i)*W,380+hash(i*3)*330,60+hash(i*5)*160,3,`rgba(220,255,250,${.18*Math.sin(t*2+i)**2})`);
  for(let i=0;i<5;i++){const r=(t-T)*300-i*42;if(r>0){x.strokeStyle=`rgba(230,255,250,${.75*(1-r/520)})`;x.lineWidth=5;x.beginPath();x.ellipse(640,520,Math.max(1,r),Math.max(.3,r*.26),0,0,TAU);x.stroke()}}
  if(t<T){const v=clamp((t-2.45)/(T-2.45));path(`M640 ${mix(-60,480,v*v)}q-13 26 0 38q13 -12 0 -38Z`,'#e8fffb')}else{const v=t-T;if(v<.5){ell(640,520-v*420+v*v*840,9,12,'#e8fffb');path(`M610 520Q640 ${520-130*Math.sin(v*6.28)} 670 520Z`,'rgba(225,255,250,.8)')}}},'x');
shot(3.75,(t,u)=>{cam(u/3,1.05,1.2,480,400,430,400);pool(t);const w=k(t,3.75,5.5),bend=k(t,5.5,5.9)*(1-k(t,6.25,6.6));
  const X=mix(200,330,w),c=['#d9dcd2','#c97b5a','#7fa6b8'];towel(400,622,.8,.1,c[1]);if(t<5.95)towel(430,606,.7,-.1,c[2]);
  person(t,{x:X+bend*46,y:330+bend*70,s:.62,full:true,walk:t<5.5?t*6:null,lean:bend*.45,look:[.3,.8],turn:.3,lh:[-10,210],rh:[mix(60,150,bend),mix(210,330,bend)],...COOL});
  at(X+bend*46,330+bend*70,.62,bend*.45,()=>{towel(26,214,1.5,-.1,c[0]);towel(30,186,1.4,.1,c[1]);if(t>5.95)towel(26,158,1.3,-.05,c[2])})});
shot(6.65,(t,u)=>{const n=k(t,7,7.3);cam(u/1.3,1,1.12);close(t,'tyler',{back:hallBack(t),turn:mix(-.2,.7,n),look:[mix(-.3,1,n),mix(.7,.5,n)],fear:n*.55,tilt:mix(.1,0,n)})});
const girlFloor=(t,o)=>{const p=pj(.6,-3.7,11.5);kid(t,Object.assign({i:0,x:p[0]+Math.sin(t*2.1)*4,y:p[1],s:.24,float:1},o))};
shot(7.75,(t,u)=>{cam(u/1.2,1.2,2.5,640,450,680,600);pool(t,{cy:5.4,hz:60,under:()=>girlFloor(t)})});
shot(8.8,(t,u)=>{shake(t,talk('tyler',t)*8);const d=k(t,8.85,9.4);cam(u/1.4,1.15,1.28,640,340);pool(t);
  person(t,{x:640,y:300,s:1.05,full:true,fear:.8,mouth:talk('tyler',t),turn:.35,look:[.7,.6],lh:[mix(-20,-170,d),mix(200,230,d)],rh:[mix(50,190,d),mix(200,40,d)],lc:0,rc:0,spread:1,...COOL});
  for(let i=0;i<3;i++){const v=Math.max(0,t-8.9-i*.05);towel(640+(i-1)*90*Math.min(v*2,1),Math.min(520+v*60+v*v*900,690),1.5,(i-1)*v*1.6*(v<.45?1:.7),['#d9dcd2','#c97b5a','#7fa6b8'][i])}});
shot(10.15,(t,u)=>{cam(u/2.4,1,1.18,640,380,640,350);deep(t);const up=k(t,10.3,10.9),w=Math.sin(t*7)*24*up;
  kid(t,{i:0,x:640,y:650,s:1.12,float:1,rh:[mix(62,92,up)+w,mix(-160,-376,up)],rc:0,look:[0,0]});tint(.12);bubs(t,10,300,700,600,600)});
shot(12.45,(t,u)=>{const p=k(t,12.6,13.1);cam(u/1.4,1.2,1.4,650,350);deep(t);
  kid(t,{i:0,x:640,y:780,s:1.5,float:1,rh:[mix(92,74,p),mix(-376,-124,p)],rc:mix(0,.9,p),rp:p>.7,look:[0,p*.7],smile:.25*p,tilt:.07*p});tint(.1)});
shot(13.75,(t,u)=>{const r=k(t,13.75,14.45),j=clamp((t-14.4)/.42);cam(u/1.4,1,1.12,600,380,680,440);pool(t,{under:()=>girlFloor(t,{s:.19})});
  if(j<=0)person(t,{x:mix(-60,250,r),y:330,s:.58,full:true,walk:t*13,lean:.2,fear:.7,turn:.8,look:[1,.4],lh:[-140+Math.sin(t*13)*60,190],rh:[140+Math.sin(t*13)*60,190],...COOL});
  else if(j<1)swimmer(t,mix(300,600,j),400-Math.sin(j*Math.PI*.82)*170+j*110,.62,mix(-.5,1.0,j),{reach:1,speed:0});
  else{const v=t-14.82;for(let i=0;i<46;i++){const q=(hash(i)-.5)*2.4,sp=260+hash(i*3)*420;const py=520-Math.cos(q)*sp*v+1000*v*v;if(py<530)ell(610+Math.sin(q)*sp*v,py,4+hash(i*7)*8,5+hash(i*5)*10,'rgba(225,255,252,.85)')}ell(610,524,70+v*500,18+v*110,'rgba(225,255,252,.55)')}});
/* 2 — the rescue */
shot(15.0,(t,u)=>{cam(u/2.2,1,1.08,560,340,700,380);deep(t);kid(t,{i:0,x:980,y:640,s:.82,float:1,look:[-1,-.3],turn:-.5});
  const e=1-Math.exp(-u*1.7);swimmer(t,mix(200,640,e),mix(-60,330,e),.8,mix(1.05,.35,e),{reach:1-k(t,15.5,16)});
  bubs(t,70,mix(200,520,e),mix(120,330,e),220,420,3,.9*(1-k(t,16.2,17)));tint(.1);glow(230,0,500*(1-u*.4),'235,255,252',.6*Math.max(0,1-u))},'f');
shot(17.05,(t,u)=>{cam(u/1.6,1,1.12);close(t,'tyler',{back:()=>deep(t),dim:.1,float:1,fear:.35,look:[.5,.7],turn:.4,tilt:Math.sin(t*2)*.05,dry:true,lh:[-170+Math.sin(t*3)*30,60],rh:[190,120+Math.sin(t*3)*30],spread:.8,lc:.05,rc:.05});tint(.22);bubs(t,18,660,500,70,560,9,.8)});
shot(18.6,(t,u)=>{const kn=k(t,18.7,19.25),hits=[19.4,19.95,20.5].reduce((s,h)=>Math.max(s,clamp(1-Math.abs(t-h)*6)),0);cam(u/2.6,1.12,1.3,680,470,740,500);deep(t);
  kid(t,{i:0,x:660,y:640,s:1.12,float:1-kn,kneel:kn,rot:.6*kn,rh:[mix(62,96,kn)+hits*42*kn,mix(-150,-229,kn)+hits*52*kn],rc:.95,look:[.7,.9],tilt:.1*kn});
  for(const h of[19.4,19.95,20.5]){const v=t-h;if(v>0&&v<.7){x.strokeStyle=`rgba(235,255,250,${.7*(1-v/.7)})`;x.lineWidth=4;x.beginPath();x.ellipse(850,688,v*330,v*70,0,0,TAU);x.stroke()}}tint(.12)});
shot(21.2,(t,u)=>{const r=k(t,21.5,22.35),v=k(t,22.45,23.1);cam(u/2.2,1.05,1.25,680,440,760,440);deep(t);
  kid(t,{i:0,x:850,y:690,s:1.12,kneel:1,rh:[40,-90],look:[-.8*k(t,22,22.3),0],turn:-.6*k(t,22,22.3),smile:.5*k(t,22.2,22.5),alpha:1-v});
  swimmer(t,mix(420,566,r),mix(380,470,r),1.15,.1,{reach:.35+r*.65,ry:24,speed:5});
  if(v>0)for(let i=0;i<70;i++){const q=t-22.45-hash(i)*.3;if(q>0){fade(clamp(1.3-q),()=>{const px=850+(hash(i*3)-.5)*150+Math.sin(q*5+i)*14,py=690-hash(i*7)*420-q*(60+hash(i)*170);x.strokeStyle=i%3?'rgba(230,255,255,.8)':'rgba(240,205,70,.8)';x.lineWidth=2;x.beginPath();x.arc(px,py,3+hash(i*5)*9,0,TAU);x.stroke()})}}tint(.1)});
shot(23.35,(t,u)=>{cam(u/2,1,1.16);close(t,'tyler',{back:()=>deep(t),dim:.16,float:1,fear:.85,dry:true,look:[Math.sin(t*3.4),.4],lh:[-200,110],rh:[180,60],lc:0,rc:0,spread:1});tint(.28);bubs(t,5,640,430,60,400,2)});
const K3=[25.4,26.1,26.8];
shot(25.25,(t,u)=>{const p=K3.reduce((s,h,i)=>s+hit(t,h,7)*(1+i*.35),0);shake(t,p*13);cam(u/2.3,1.05,1.3);black('#1b1208');
  tiles(t,9,(i,j)=>{const d=Math.hypot(i-4,j-2.1),g=Math.exp(-d*d*.35)*p;return{s:1+g*.16,rot:g*(hash(i+j*5)-.5)*.35,dy:-g*12}});
  const cr=K3.filter(h=>t>h).length;x.strokeStyle='#22333a';for(let i=0;i<cr*4;i++){const a=i*TAU/12*1.03+hash(i);let px=640,py=372;const pts=[[px,py]];for(let j=0;j<4+cr;j++){px+=Math.cos(a+(hash(i*9+j)-.5)*1.3)*42;py+=Math.sin(a+(hash(i*9+j)-.5)*1.3)*42;pts.push([px,py])}line(pts,'#1d2c33',5-j0(i))}
  for(const h of K3){const v=t-h;if(v>0&&v<.8){x.strokeStyle=`rgba(240,255,252,${.8*(1-v/.8)})`;x.lineWidth=8*(1-v);x.beginPath();x.arc(640,372,v*760,0,TAU);x.stroke();for(let i=0;i<22;i++){const q=i/22*TAU+h;ell(640+Math.cos(q)*v*(200+hash(i)*320),372+Math.sin(q)*v*(200+hash(i*3)*320),4,4,`rgba(80,60,40,${1-v/.8})`)}}}
  rect(-400,-400,W+800,H+800,'rgba(8,80,104,.36)')});
const j0=i=>hash(i*3)*2.4;
shot(27.45,(t,u)=>{cam(u/1.6,1,1.1);const e=k(t,27.45,29.05);vgrad(-200,-200,W+400,H+400,'#0a4a62','#083246');const cy=mix(60,250,e);
  glow(640,cy,620,'190,250,245',.75);for(let i=0;i<40;i++){const q=i/40*TAU,r=60+hash(i)*240+Math.sin(t*3+i)*14;ell(640+Math.cos(q)*r*1.5,cy+Math.sin(q)*r*.55,30+hash(i*3)*60,4,`rgba(240,255,252,${.3+.3*Math.sin(t*3+i*2)})`)}
  swimmer(t,640,mix(620,330,e),mix(1.15,.5,e),-Math.PI/2,{speed:17});tint(.3,'2,24,36');bubs(t,60,640,760,360,760,5,.9)});
/* 3 — the handprint */
function surf(t,yy,fr){vgrad(-400,yy,W+800,500,'rgba(60,175,190,.93)','#0c5a72');for(let i=0;i<46;i++)ell(hash(i)*W,yy+10+hash(i*3)*(H-yy),40+hash(i*5)*140,3+hash(i)*3,`rgba(228,255,250,${.32*Math.sin(t*2.4+i)**2})`);path(`M-200 ${yy+6}Q200 ${yy-10+Math.sin(t*3)*8} 640 ${yy+4}T1480 ${yy}`,null,'rgba(235,255,252,.75)',5)}
shot(29.05,(t,u)=>{const b=back(t,29.05,29.5),m=talk('tyler',t);shake(t,m*9);cam(u/2.4,1.05,1.2,640,340);hallBack(t)();
  person(t,{x:640,y:mix(700,350,b)+Math.sin(t*4)*6,s:1.35,wet:1,fear:.9,mouth:Math.max(m,.55*Math.sin(t*7)**2*(t<30.1?1:0)),turn:-.2*k(t,29.9,30.2),look:[-.6*k(t,29.9,30.2),0],lh:[-230,130+Math.sin(t*6)*24],rh:[230,130-Math.sin(t*6)*24],lc:0,rc:0,spread:1,...COOL});
  surf(t,500);if(u<.9)for(let i=0;i<60;i++){const q=(hash(i)-.5)*2.7,sp=300+hash(i*3)*620,py=500-Math.cos(q)*sp*u+1300*u*u;if(py<520)ell(640+(hash(i*9)-.5)*330+Math.sin(q)*sp*u,py,4+hash(i*7)*9,6+hash(i*5)*12,'rgba(232,255,252,.9)')}},'f');
shot(31.35,(t,u)=>{const d=k(t,31.4,31.9);cam(u/2,1,1.16,640,360,660,330);vgrad(-200,-200,W+400,H+400,'#27545e','#143b45');for(let i=-3;i<26;i++)for(let j=6;j<13;j++)rect(i*60,j*60+30,57,57,'rgba(120,190,190,.16)');
  rect(440,60,420,660,'#e2c98a');x.save();x.beginPath();x.rect(440,60,420,660);x.clip();plant(t);x.restore();glow(650,340,420,'255,225,150',.4);
  path(`M440 60L${mix(860,520,d)} ${mix(60,10,d)}L${mix(860,520,d)} ${mix(720,790,d)}L440 720Z`,'#3b4c50','#101a1c',6);at(...pj(0,0,9999),1,0,()=>{});
  person(t,{who:'hayes',x:mix(740,680,k(t,31.6,32)),y:320,s:.98,full:true,mouth:talk('hayes',t),fear:.25,look:[.5,.4],turn:.3,rh:[150,250],rc:.9,...BULB});x.save();cam(0,1,1);x.fillStyle='#d9d2b8';x.font='700 24px Arial';x.textAlign='center';x.fillText('STAFF ONLY',980,300);x.restore()});
shot(33.3,(t,u)=>{const m=talk('tyler',t);shake(t,m*6);cam(u/2,1.1,1.24,680,350);hallBack(t)();person(t,{x:600,y:380+Math.sin(t*4)*6,s:1.35,wet:1,fear:.95,mouth:m,turn:.2,look:[-.3,0],lh:[-220,130+Math.sin(t*7)*20],rh:[mix(200,240,k(t,33.9,34.3)),mix(130,72,k(t,33.9,34.3))],rc:.5,lc:0,...COOL});surf(t,530)});
shot(35.4,(t,u)=>{cam(u/1.4,1,1.1);close(t,'hayes',{back:hallBack(t),fear:.3,look:[.3,.5],tilt:.06})});
shot(36.75,(t,u)=>{const p=k(t,37.4,39.6);shake(t,p*3);cam(u/3.4,1,1.7,640,360,640,372);black('#2a1c0e');tiles(t,7,(i,j)=>i===3&&j===2?{gone:p>.02}:null);
  const s=W/7;if(p>.02)at(3.5*s,2.5*s,1+p*.05*Math.sin(t*9),0,()=>{rect(-s/2+3,-s/2+3,s-6,s-6,mixc(p));});
  muddy(640,452,.86*mix(.82,1,p),-.12,p);if(p>.05)for(let i=0;i<8;i++){const l=k(t,38+i*.2,39+i*.2)*(24+hash(i)*60);line([[596+i*13,470+hash(i)*20],[596+i*13+noise(i)*8,470+hash(i)*20+l]],'rgba(74,53,32,.5)',5)}
  x.save();x.globalCompositeOperation='screen';for(let i=0;i<14;i++){x.beginPath();for(let j=0;j<=16;j++){const a=j*90-60,b=i*62-40+Math.sin(j*.9+t*1.3+i*1.7)*26;j?x.lineTo(a,b):x.moveTo(a,b)}x.strokeStyle='rgba(180,255,250,.16)';x.lineWidth=5;x.stroke()}x.restore();tint(.3)},'x');
const mixc=p=>`rgb(${mix(159,150,p)},${mix(211,190,p)},${mix(210,176,p)})`;
shot(39.95,(t,u)=>{cam(u/1.5,1,1.12);close(t,'hayes',{back:hallBack(t),fear:mix(.3,1,k(t,40,40.7)),pale:k(t,40,41),look:[.2,.7],dry:true})});
shot(41.35,(t,u)=>{const m=talk('hayes',t);cam(u/1.7,1.1,1.3,640,300);close(t,'hayes',{back:hallBack(t),y:500,s:2.3,fear:.85,pale:1,look:[0,.2],mouth:m*.8,dry:true,rh:[170,190],rc:0,spread:.8})});
shot(42.95,(t,u)=>{black('#07303f');vgrad(-200,-200,W+400,H+400,'#4fb4c0','#0a4257');glow(640,40,620,'220,255,250',.6);
  for(const d of[-1,1]){const w=Math.sin(t*6+(d>0?0:3))*40;limb(640+d*36,-30,640+d*48+w*.3,170,70,52,'#7d5a45');limb(640+d*48+w*.3,170,640+d*52+w,340,50,26,'#7d5a45');ell(640+d*60+w,356,30,14,'#7d5a45');limb(640+d*34,-60,640+d*42+w*.2,70,96,88,'#1a2438')}
  for(let i=0;i<13;i++){const a=hash(i*3)*1240+20,b=430+hash(i*7)*260;muddy(a,b,.4+hash(i)*.4,(hash(i*5)-.5)*1.4,k(t,43+i*.05,43.25+i*.05)*.9)}for(let i=0;i<12;i++)line([[i*116,400],[640+(i*116-640)*1.6,900]],'rgba(230,255,250,.13)',3);line([[-100,430],[1400,430]],'rgba(230,255,250,.14)',3);line([[-100,560],[1400,560]],'rgba(230,255,250,.14)',3);tint(.25)});
/* 4 — the old pool */
shot(44.0,(t,u)=>{const d=k(t,44.15,44.85),g=k(t,44.9,45.5);cam(u/1.6,1,1.1,620,380);black('#141c1b');glow(300,-60,900,'255,225,150',.3);rect(240,60,800,800,'#46525a');rect(240,60,800,10,'rgba(255,255,255,.18)');rect(262,84,756,150,'#54626b');rect(560,146,160,20,'#1b2226');
  const o2=d*150;rect(262,262,756,120,'#0c1112');for(let i=0;i<16;i++)rect(290+i*44,276-hash(i)*14,38,110,['#b9a878','#a89866','#c7b98c'][i%3]);
  const lift=g*190;at(640,300-lift,1,.03*g,()=>{rect(-150,-20,300,200,'#1f4f86');for(let i=0;i<8;i++)line([[-140,i*24],[140,i*24]],'rgba(200,225,250,.25)',2)});
  rect(250-o2*.1,330+o2*.3,780+o2*.2,150,'#5d6c76');rect(560,392+o2*.3,160,22,'#1b2226');const h=300-lift;for(const s of[-1,1])hand(640+s*158,h+60,s>0?-2.6:-.5,1.5,'#a98369',.55,.2),limb(640+s*158,h+66,640+s*330,h+330,54,96,'#354557')});
function blueprint(t,foc){rect(-300,-300,W+600,H+600,'#2a1c12');at(640,370,1,-.03,()=>{rect(-520,-290,1040,580,'#1b4a80');for(let i=-13;i<=13;i++)line([[i*40,-290],[i*40,290]],'rgba(190,220,250,.12)',1);for(let i=-7;i<=7;i++)line([[-520,i*40],[520,i*40]],'rgba(190,220,250,.12)',1);
  const w='rgba(228,240,255,.92)';x.strokeStyle=w;x.lineWidth=5;x.strokeRect(-330,-190,660,150);for(let i=1;i<4;i++)line([[-330,-190+i*37],[330,-190+i*37]],'rgba(228,240,255,.4)',2);
  x.fillStyle=w;x.textAlign='center';x.font='600 26px monospace';x.fillText('MAIN POOL — BUILT 1981',0,-212);x.font='600 18px monospace';x.fillText('12 FT',270,-105);
  const v=clamp(foc);x.save();x.setLineDash([18,12]);x.strokeStyle=`rgba(255,120,95,${v})`;x.lineWidth=6;x.strokeRect(-380,30,mix(1,760,v),190);x.restore();x.fillStyle=`rgba(255,140,115,${v})`;x.font='700 30px monospace';x.fillText('ORIGINAL POOL — 1978',0,120);x.font='600 22px monospace';x.fillText('SEALED. DO NOT EXCAVATE.',0,160);
  for(const a of[-240,0,240])line([[a,-36],[a,26]],`rgba(255,140,115,${v*.7})`,3)});glow(640,120,760,'255,225,150',.16)}
shot(45.45,(t,u)=>{cam(u/2.4,1.02,1.22,640,330,640,440);blueprint(t,(t-46.4)/1);const p=k(t,46.8,47.4);at(mix(1130,860,p),mix(620,560,p),1,0,()=>{limb(30,20,330,260,60,110,'#354557');hand(20,14,-2.5,1.6,'#a98369',.35,.2)})});
shot(47.85,(t,u)=>{cam(u/1.8,1,1.1,640,340);plant(t);person(t,{who:'hayes',x:430,y:350,s:1.2,mouth:talk('hayes',t),look:[.8,.2],turn:.45,fear:.3,rh:[150,240],...BULB});person(t,{x:860,y:360,s:1.15,wet:1,towel:1,fear:.35,look:[-.8,.1],turn:-.45,lh:[-60,190],rh:[60,190],...BULB})});
shot(49.35,(t,u)=>{cam(u/1.8,1,1.1);close(t,'tyler',{back:plantBack(t),wet:1,towel:1,fear:.5,look:[-.6,0],turn:-.35,...BULB})});
shot(51.1,(t,u)=>{const q=k(t,52.7,54.2),z=t-52.7;shake(t,q*17);cam(u/3.3,1,1.14,640,400);CY=2.6;HZ=250;black('#8a7048');
  quad(pj(-13,5.5,24),pj(13,5.5,24),pj(13,0,24),pj(-13,0,24),'#c9ae7a');quad(pj(-13,0,2.6),pj(13,0,2.6),pj(13,0,24),pj(-13,0,24),'#d8c290');for(let i=-13;i<=13;i++)seg3([i,0,2.6],[i,0,24],'rgba(110,84,46,.4)',1.4);for(let Z=3;Z<24;Z++)seg3([-13,0,Z],[13,0,Z],'rgba(110,84,46,.4)',1.4);
  for(let i=-3;i<3;i++){const a=pj(i*3.4+.5,4.8,24),b=pj(i*3.4+2.8,2,24);rect(a[0],a[1],b[0]-a[0],b[1]-a[1],'#fbeec4');glow((a[0]+b[0])/2,(a[1]+b[1])/2,160,'255,240,190',.35)}
  quad(pj(-PX,0,Z0),pj(PX,0,Z0),pj(PX,0,19),pj(-PX,0,19),'#7f8a62');for(let i=0;i<50;i++){const p=pj(-PX+hash(i)*10,0,5.4+hash(i*3)*13);ell(p[0],p[1],30+hash(i)*50,2.4,`rgba(255,248,214,${.5*Math.sin(t*2+i)**2})`)}
  const ch=[];for(let i=0;i<11;i++)ch.push([-4.6+i*.92,7+Math.abs(i-5)*.1,i]);const ip=pj(6.3,0,11.5);at(ip[0],ip[1],.33,q*.3,()=>person(t,{who:'coach',x:0,y:-700,s:1,full:true,smile:q<.3?.7:0,fear:q,look:[-1,0],turn:-.5,rh:[150,40],dry:true}));
  if(q>0)for(let i=0;i<7;i++){const a=mix(150,1130,i/6);let px=a,py=430;const pts=[[px,py]];for(let j=0;j<12*q;j++){px+=(hash(i*11+j)-.5)*70;py+=26;pts.push([px,py])}line(pts,'#2a1c0c',9*q+2)}
  if(z>.7){const g=clamp((z-.7)/.8);path(`M${640-560*g} 720L${640-430*g} ${470-20*g}L${640-190*g} ${455-50*g}L${640+150*g} ${452-46*g}L${640+450*g} ${480-20*g}L${640+580*g} 720Z`,'#150c04')}
  ch.forEach(([X,Z,i])=>{const p=pj(X,0,Z),f=Math.max(0,z-.75-hash(i)*.3);if(f<.9)kid(t,{i,x:p[0],y:p[1]+f*f*900,s:.36,rot:f*(hash(i)-.5)*2,smile:q<.3?.6:0,fear:q,lh:f>0?[-90,-350]:null,rh:(f>0||Math.sin(t*3+i)>.7)?[90,-370]:null,look:[0,0],rim:'rgba(255,240,190,.6)'})});
  for(let i=0;i<36*q;i++){const v=(t*1.1+hash(i))%1;rect(hash(i*3)*W,v*800-60,8+hash(i)*22,6+hash(i*5)*18,'rgba(70,50,24,.8)')}
  x.save();x.globalCompositeOperation='color';rect(-400,-400,W+800,H+800,'rgba(150,108,54,.85)');x.restore();for(let i=0;i<5;i++)rect(hash(Math.floor(t*12)+i*7)*W,-100,1.5,H+200,'rgba(255,245,215,.3)');rect(-400,-400,W+800,H+800,`rgba(0,0,0,${k(t,53.95,54.35)})`)},'f');
shot(54.35,(t,u)=>{cam(u/2,1.0,1.2,640,340,640,280);rect(-300,-300,W+600,H+600,'#20160e');at(640,380,1,.025*(1-k(t,54.35,54.7)*.4)+(1-k(t,54.35,54.65))*.5,()=>{const s=mix(.6,1,k(t,54.35,54.65));x.scale(s,s);
  path('M-470 -300L464 -306L470 330L300 336L210 326L60 340L-120 328L-300 338L-476 326Z','#cdbd93');x.fillStyle='#221a10';x.textAlign='center';x.font='700 22px Georgia,serif';x.fillText('THE COUNTY HERALD  ·  AUGUST 1978',0,-264);line([[-440,-250],[440,-250]],'#221a10',3);
  x.font='900 53px Georgia,serif';x.fillText('ELEVEN CHILDREN MISSING',0,-190);x.fillText('IN POOL DISASTER',0,-132);x.font='700 27px Georgia,serif';x.fillText('RECOVERY EFFORTS ABANDONED',0,-90);
  rect(-420,-62,430,300,'#4a4230');x.save();x.beginPath();x.rect(-420,-62,430,300);x.clip();vgrad(-420,-62,430,300,'#8a7d5c','#3a3324');path('M-420 238L-420 120L-300 70L-200 130L-110 60L10 128L10 238Z','#1c170d');for(let i=0;i<11;i++){const a=-396+i*39;ell(a,60+i%2*8,10,12,'#2a2417');path(`M${a-14} ${112+i%2*8}q14 -58 28 0l0 60l-28 0Z`,'#2a2417')}x.restore();
  for(let c=0;c<2;c++)for(let i=0;i<20;i++)rect(40+c*212,-56+i*15,(i%6===5?110:190)-hash(i+c*9)*20,6,'rgba(50,38,20,.55)');rect(-420,252,860,2,'rgba(50,38,20,.6)');for(let i=0;i<3;i++)rect(-420,266+i*16,840-i*130,6,'rgba(50,38,20,.45)');
  line([[-476,20],[470,14]],'rgba(80,60,30,.35)',4);line([[0,-304],[4,334]],'rgba(80,60,30,.3)',4)});
  hand(180,650,-1.9,1.6,'#a98369',.5,.2);limb(186,660,40,900,60,110,'#354557');glow(640,120,800,'255,225,150',.14)});
shot(56.2,(t,u)=>{cam(u/1.9,1,1.12);close(t,'tyler',{back:plantBack(t),wet:1,towel:1,fear:.8,look:[-.5,.1],turn:-.3,...BULB})});
shot(58.05,(t,u)=>{const n=k(t,58.1,58.35)*(1-k(t,58.35,58.6));cam(u/1,1,1.08);close(t,'hayes',{back:plantBack(t),fear:.5,pale:.6,look:[.3,.2+n],tilt:.05+n*.12,y:480+n*24,...BULB,dry:true})});
shot(58.95,(t,u)=>{const p=k(t,58.95,59.8);x.translate(0,-p*560);vgrad(-200,-300,W+400,460,'#1d4a55','#12323b');rect(190,150,900,190,'#e2efeb');rect(206,150,868,176,'#3fb3c2');for(let i=0;i<20;i++)ell(230+i*43,154,22,3,`rgba(240,255,252,${.4+.4*Math.sin(t*3+i)})`);person(t,{x:640,y:60,s:.13,full:true,fear:.6,dry:true});
  rect(-200,340,W+400,900,'#33241a');rect(-200,150,390,200,'#3f4a48');rect(1090,150,400,200,'#3f4a48');for(let i=0;i<150;i++)ell(hash(i)*W,350+hash(i*3)*800,4+hash(i*5)*22,3+hash(i*7)*13,`rgba(${20+hash(i)*50},${16+hash(i)*30},14,.6)`);
  rect(150,620,980,500,'#0b1416');rect(166,820,948,150,'#010304');for(let i=0;i<20;i++)rect(166+i*47.4,970,45,18,'#4d6158');for(let i=0;i<11;i++)kid(t,{i,x:236+i*81,y:820,s:.33,look:[0,-1],tilt:-.05});glow(640,760,420,'120,190,190',.14);for(let i=0;i<5;i++){let px=300+i*170,py=345;const pts=[[px,py]];for(let j=0;j<10;j++){px+=(hash(i*5+j)-.5)*40;py+=28;pts.push([px,py])}line(pts,'#100a06',5)}});
/* 5 — the crack */
shot(59.98,(t,u)=>{const j=hit(t,60,2.4);shake(t,j*30);cam(u/1.2,1.05,1.12);plant(t,{jolt:j});person(t,{who:'hayes',x:430,y:360,s:1.2,fear:1,look:[1,-.4],turn:.3,lh:[-170,60],lc:0,spread:1,dry:true,...BULB});person(t,{x:860,y:370,s:1.15,wet:1,towel:1,fear:1,look:[-1,-.4],rh:[190,60],rc:0,spread:1,...BULB});for(let i=0;i<70;i++){const v=(u*1.1+hash(i)*.5);ell(hash(i*3)*W,v*v*900-40,2+hash(i)*5,2+hash(i*7)*4,'rgba(190,190,170,.6)')}},'f');
const hole=(t,s)=>{const p=pj(.6,-3.7,11.5);at(p[0],p[1],s,0,()=>{const n=16;let d='';for(let i=0;i<n;i++){const a=i/n*TAU,r=100*(.75+hash(i*3)*.5);d+=`${i?'L':'M'}${Math.cos(a)*r*1.5} ${Math.sin(a)*r*.42}`}path(d+'Z','#010405','#2a4a50',5);for(let i=0;i<9;i++){const a=i*.7;line([[Math.cos(a)*140,Math.sin(a)*40],[Math.cos(a)*(210+hash(i)*60),Math.sin(a)*(62+hash(i)*18)]],'#16343c',4)}})};
shot(61.1,(t,u)=>{const l=1-lin2(t,61.2,64.9)*.93;shake(t,3);cam(u/3.2,1,1.18,640,370,600,400);pool(t,{level:l,chop:3,cy:4.2,hz:150,under:()=>{},after:()=>{const p=pj(.6,mix(-3.7,-.14,l),11);for(let i=0;i<9;i++){const r=20+i*24*(1+.1*Math.sin(t*3+i));x.strokeStyle=`rgba(235,255,252,${.6-i*.055})`;x.lineWidth=4;x.beginPath();x.ellipse(p[0],p[1],r*1.3,r*.32,0,t*7+i*.7,t*7+i*.7+4);x.stroke()}ell(p[0],p[1],24,8,'#06232d');const r=k(t,61.3,62.9);for(const [w,X,c] of[['tyler',222,1],['hayes',140,0]])person(t+c*.3,{who:w,x:mix(X-420,X,r),y:262-c*20,s:.3,full:true,walk:t<62.9?t*10+c*2:null,towel:c,wet:1,fear:.95,dry:true,turn:.5,look:[1,.5],lh:t>62.9?[-160,60]:[-110,220],rh:t>62.9?[150,40]:[110,220],lc:0,rc:0,...COOL})}})});
const lin2=(t,a,b)=>clamp((t-a)/(b-a));
shot(64.15,(t,u)=>{const c=k(t,64.3,65.1);shake(t,hit(t,64.3,2)*17);cam(u/1.8,1.2,1.7,660,440,680,560);pool(t,{level:.05*(1-c),cy:4.2,hz:150,floor:()=>{const p=pj(.6,-3.7,11.5);rect(-200,-200,W+400,H+400,'rgba(10,50,60,.25)');hole(t,c*1.1);for(let i=0;i<22;i++){const v=t-64.3-hash(i)*.5;if(v>0&&v<.8){const a=hash(i*3)*TAU;at(p[0]+Math.cos(a)*150*(1-v*.5),p[1]+Math.sin(a)*42*(1-v)+v*v*90,1-v*.8,v*5*(hash(i)-.5),()=>rect(-13,-8,26,16,'#c9ece8'))}}}})});
shot(65.85,(t,u)=>{const z=k(t,66,69.6);cam(u/3.8,1,1.6,640,380,640,390);black('#070f12');tiles(t,8,(i,j)=>{const d=Math.hypot((i-3.5)*1.1,j-1.9);if(d<1.75+hash(i*7+j*3)*.5)return{gone:1};return d<3.1?{rot:(hash(i+j*9)-.5)*.3,dy:9*hash(i*3+j)}:null},'#7fb0b0');
  glow(640,380,330,'0,0,0',1);for(let i=0;i<9;i++)line([[430+hash(i)*420,170+hash(i*3)*40],[430+hash(i)*420+noise(t+i)*8,240+hash(i*5)*90]],'#5a4632',5);
  fade(k(t,67.2,68)*.85,()=>eyesG(640,410,7,t));for(let i=0;i<4;i++)fade(k(t,68.2+i*.12,68.5+i*.12),()=>limb(545+i*17,238,543+i*18,212,13,11,'#93a59e'));tint(.28,'2,12,18');torch(640,390,720,.85)});
const eyesG=(a,b,s,t)=>{for(const d of[-1,1]){glow(a+d*s*3.4,b,s*4,'190,235,230',.3);ell(a+d*s*3.4,b,s,s*(1-blink(t,1.1)),'#dcefe8');ell(a+d*s*3.4,b,s*.45,s*.45,'#06090a')}};
shot(69.6,(t,u)=>{const on=t>69.75;black('#0d1c20');hallBack(t)();rect(-300,-300,W+600,H+600,'rgba(2,10,14,.7)');limb(60,820,520,430,130,70,'#c08a68');at(560,400,1,-.18,()=>{rect(-70,-34,220,68,'#4b565d');rect(-70,-34,220,12,'#77858c');path('M150 -44L214 -62L214 62L150 44Z','#5d6a72');rect(20,-44,30,12,on?'#7dd87a':'#a03028');ell(214,0,13,60,on?'#fffbe0':'#55605f')});hand(548,412,-.7,1.7,'#c08a68',.72,.1);if(on){beam(770,362,-.18,1100,.34,.75);glow(770,362,240,'255,252,225',.8)}});
shot(70.15,(t,u)=>{cam(u/1.6,1.05,1.18,640,340);pool(t,{level:0,light:.7,floor:()=>hole(t,1.1)});const g=k(t,70.3,70.6);person(t,{x:800,y:350,s:1.1,wet:1,fear:.5,turn:-.4,look:[-.8,0],rh:[150,200],rc:.8,lh:[-190,170],...COOL});person(t,{who:'hayes',x:450,y:350,s:1.15,fear:.8,pale:.6,mouth:talk('hayes',t),turn:.5,look:[1,0],rh:[mix(150,176,g),mix(260,150,g)],rc:.7,dry:true,...COOL})});
shot(71.6,(t,u)=>{cam(u/1.6,1,1.12);close(t,'tyler',{back:hallBack(t),dim:.65,wet:1,fear:.3,look:[-.4,0],turn:-.2,rim:'rgba(255,250,215,.8)',tilt:-.03});glow(980,760,620,'255,250,215',.3)});
shot(73.2,(t,u)=>{cam(u/2.6,1,1.3,640,360,640,300);close(t,'hayes',{back:hallBack(t),dim:.72,fear:.45,pale:.7,look:[0,.1],mouth:talk('hayes',t)*.75,dry:true});const g=x.createLinearGradient(300,0,760,0);g.addColorStop(0,'rgba(0,4,8,.85)');g.addColorStop(1,'rgba(0,4,8,0)');rect(-300,-300,W+600,H+600,g)});
/* 6 — the pool below */
shot(75.75,(t,u)=>{cam(u/3.2,1,1.14,640,330);black('#020608');for(let i=0;i<60;i++){const a=hash(i)*TAU,r=230+hash(i*3)*600;path(`M${640+Math.cos(a)*r} ${120+Math.sin(a)*r*.6}l${(hash(i)-.5)*90} ${30+hash(i*5)*60}l${50} ${-40}Z`,'#0c191c')}
  ell(640,96,190,78,'#bfeeee');glow(640,96,520,'150,230,230',.5);x.save();x.globalCompositeOperation='screen';const g=x.createLinearGradient(0,90,0,720);g.addColorStop(0,'rgba(170,240,238,.55)');g.addColorStop(1,'rgba(170,240,238,0)');x.fillStyle=g;x.beginPath();x.moveTo(460,96);x.lineTo(820,96);x.lineTo(960,760);x.lineTo(320,760);x.fill();x.restore();
  const y=mix(40,300,k(t,75.9,78.6)),sw=Math.sin(t*1.8)*.05;line([[640,60],[640+sw*200,800]],'#1a1410',6);at(640+sw*120,y,1,sw,()=>person(t,{x:0,y:0,s:.72,full:true,walk:t*3,lh:[-16,-170+Math.sin(t*4)*30],rh:[20,-120-Math.sin(t*4)*30],lc:.9,rc:.9,look:[0,.9],dry:true,fear:.4,rim:'rgba(200,250,248,.8)',rimL:'rgba(200,250,248,.8)'}));rect(-300,-300,W+600,H+600,'rgba(0,8,12,.2)');motes(t,60,380,80,520,620,'200,245,240')},'x');
const TOYS=t=>{DUCK(t,...pj(-2.4,.1,9.5),.7);BALL(t,...pj(1.9,.18,8.4),30);DUCK(t,...pj(2.6,.1,13),.42,-1);BALL(t,...pj(-.7,.12,14.5),15);at(...pj(-3,.05,14),.6,.1,()=>{ell(0,0,90,18,'#6e3a34');ell(0,-4,66,9,'#0a1214')})};
shot(78.75,(t,u)=>{cam(u/3.8,1,1.12,640,360);below(t,{water:()=>TOYS(t)});const a=640+Math.sin((t-78.75)*1.25)*430,b=360+Math.sin(t*1.6)*40;torch(a,b,430,.93);person(t,{x:200,y:560,s:.95,wet:1,fear:.6,turn:.5,look:[.8,0],rh:[170,60],rc:.8,rim:'rgba(230,240,205,.6)'});beam(368,610,Math.atan2(b-610,a-368),900,.13,.22)});
shot(82.4,(t,u)=>{cam(u/2,1.05,1.2);black('#010405');vgrad(-200,300,W+400,600,'#050f12','#010304');for(let i=0;i<26;i++)ell(hash(i)*W,380+hash(i*3)*330,60+hash(i*5)*140,3,`rgba(160,205,205,${.14*Math.sin(t+i)**2})`);DUCK(t,mix(560,650,u/2),450,3,1);x.save();x.globalAlpha=.16;x.translate(0,930);x.scale(1,-1);DUCK(t,mix(560,650,u/2),450,3,1);x.restore();BALL(t,1010,400,84);torch(mix(380,960,u/2),410,520,.95)},'x');
shot(84.3,(t,u)=>{cam(u/2.1,1.15,1.3,640,330);const L=mix(60,1060,k(t,84.4,86));below(t,{shaft:false,water:()=>TOYS(t),mirror:()=>{},after:()=>children(t,()=>({look:[0,0]}))});torch(L,290,360,.95);children(t,()=>({alpha:0}));EDGE.forEach(([X,Z,i])=>{const p=pj(X,0,Z),h=FL/Z*1.35;if(Math.abs(p[0]-L)>260)for(const d of[-1,1])ell(p[0]+d*FL/Z*.055,p[1]-h*.99,1.6,1.6,`rgba(210,240,235,${.75*k(t,85.2,86)})`)})});
shot(86.25,(t,u)=>{cam(u/2.6,1.1,1.22,640,380);below(t,{shaftX:-260,after:()=>children(t)});tint(.4,'0,6,9');const w=k(t,86.25,87.6);person(t,{x:400,y:410,s:1.12,wet:1,fear:.35,smile:.15,mouth:talk('tyler',t),turn:.55,look:[.9,.2],rh:[mix(150,235,w),mix(220,150,w)],rc:.05,spread:.5,...GRAVE});kid(t,{i:0,x:mix(980,850,w),y:760,s:1.12,walk:t<87.6?t*6:undefined,look:[-.8,-.3],turn:-.55})});
shot(88.45,(t,u)=>{cam(u/3.3,1,1.22,640,360,640,340);girlCU(t,{back:()=>{caveBack(t,{after:()=>children(t)})();tint(.5,'0,6,9')},look:[0,-.1],tilt:.1*k(t,90,91),smile:.2*k(t,90.6,91.4)})});
/* 7 — the real reason */
shot(91.75,(t,u)=>{cam(u/2.2,1.2,1.42,640,330,640,310);const f=i=>{const v=k(t,92.3+hash(i)*.12,92.75+hash(i)*.12);return{turn:(i>8?-1:i<4?1:0)*v*.8,look:[(i>8?-1:i<4?1:0)*v,v],tilt:(i>3&&i<9?.0:0)}};below(t,{shaft:false,stir:k(t,93,94)*.4,water:()=>TOYS(t),after:()=>children(t,f)});torch(640,320,620,.8);const p=pj(3.2,0,6.6);kid(t,{i:0,x:p[0],y:p[1],s:.42,turn:-.8*k(t,92.3,92.7),look:[-k(t,92.3,92.7),.8]})});
shot(93.9,(t,u)=>{cam(u/2,1,1.12);close(t,'tyler',{back:()=>{caveBack(t)()},dim:.55,wet:1,fear:.6,look:[.7,.5],turn:.4,...GRAVE})});
shot(95.85,(t,u)=>{const g=k(t,95.9,96.1);shake(t,hit(t,96,6)*9);black('#04090b');glow(640,360,640,'130,190,190',.2);limb(200,-120,600,330,120,64,'#c08a68');hand(600,330,.85,2.1,'#c08a68',mix(.1,.35,g),.4);const a=mix(1300,740,g),b=mix(700,440,g);limb(a+330,b+330,a+4,b+4,86,46,'#a9bab3');at(a,b,1.45,-2.35,()=>{ell(10,0,27,23,'#b4c3bc');for(let i=0;i<4;i++){const o=(i-1.5)*12;limb(26,o,58,o*1.1,14,12,'#b4c3bc');limb(58,o*1.1,58-g*22,o+16*g,12,9,'#9fb0a9');ell(60-g*24,o+16*g,5,4,'#4a5a62')}});for(let i=0;i<7;i++){const v=clamp((t-96)*1.6-i*.08);if(v>0)path(`M${640+i*9} ${380-i*6}q${-14} ${-20*v} ${-30*v} ${-52*v}`,null,`rgba(30,44,60,${.6*v})`,4)}});
shot(96.6,(t,u)=>{const l=k(t,97.8,98.5);cam(u/2.5,1,1.15);girlCU(t,{back:()=>{caveBack(t,{after:()=>children(t,()=>({turn:.4,look:[1,.6]}))})();tint(.5,'0,6,9')},look:[mix(0,-1,l),mix(-.2,.6,l)],turn:-.7*l,fear:.45*l})});
shot(99.1,(t,u)=>{cam(u/1.4,1,1.14);close(t,'tyler',{back:()=>{caveBack(t)()},dim:.6,wet:1,fear:.85,look:[mix(.6,-.9,k(t,99.9,100.3)),.4],turn:mix(.4,-.5,k(t,99.9,100.3)),...GRAVE})});
shot(100.45,(t,u)=>{const p=k(t,100.6,102.6);shake(t,2+p*4);cam(u/2.5,1.1,1.3,640,420,640,430);below(t,{shaft:false,stir:1,water:()=>{const X=mix(-3.4,2.6,p),q=pj(X,0,10.5),h=Math.sin(p*Math.PI)*50;for(let i=0;i<7;i++){x.strokeStyle=`rgba(180,220,220,${.4-i*.05})`;x.lineWidth=4;x.beginPath();x.ellipse(q[0]-i*34,q[1]+4,110+i*26,18+i*7,0,0,TAU);x.stroke()}TOYS(t+Math.sin(t*9)*.6);path(`M${q[0]-150} ${q[1]+8}C${q[0]-90} ${q[1]-h*1.3} ${q[0]+60} ${q[1]-h*1.6} ${q[0]+140} ${q[1]+8}Z`,'#0a1416','rgba(160,205,205,.5)',3);for(let i=0;i<5;i++)line([[q[0]-80+i*38,q[1]-h*(.6+.4*Math.sin(i))],[q[0]-84+i*38,q[1]-h*(.6+.4*Math.sin(i))-18*Math.sin(p*3.14)]],'#0a1416',7)}});torch(pj(mix(-3.4,2.6,p),0,10.5)[0],430,440,.93)});
shot(102.95,(t,u)=>{const s=k(t,104.2,104.8),a=mix(960,650,k(t,102.95,104.4));cam(u/2.6,1,1.35,640,380,640,400);black('#010405');vgrad(-200,240,W+400,700,'#061317','#010304');for(let i=0;i<34;i++)ell(hash(i)*W,300+hash(i*3)*430,60+hash(i*5)*150,3.4,`rgba(170,215,215,${.2*Math.sin(t*1.4+i)**2})`);
  const y=430+Math.sin(t*2)*7;for(let i=0;i<4;i++){x.strokeStyle=`rgba(180,225,225,${.3-i*.06})`;x.lineWidth=3;x.beginPath();x.ellipse(a,y+20,90+i*60+(t*50)%60,16+i*12,0,0,TAU);x.stroke()}
  const up=(1-s)*170;x.save();x.beginPath();x.rect(-400,-400,W+800,y+430);x.clip();skull(a+118,y-46+up,2,.22+Math.sin(t*1.6)*.05);x.restore();path(`M${a+18} ${y-6}C${a+34} ${y+34} ${a+66} ${y+34} ${a+92} ${y+14+up*.2}`,null,'#7a2a22',7);whistle(a-44,y,1.9,-.12+Math.sin(t*2.2)*.06);
  vgrad(-400,y+26,W+800,500,'rgba(1,5,7,.78)','rgba(1,4,5,.98)');torch(a+30,y-10,560,.92);for(let i=0;i<9;i++){const v=(t*.8+i/9)%1;x.strokeStyle=`rgba(200,235,235,${.5*(1-v)})`;x.lineWidth=2;x.beginPath();x.arc(a+110+noise(i)*50,y+24-v*8,3+v*6,0,TAU);x.stroke()}},'x');
shot(105.35,(t,u)=>{cam(u/1.7,1.05,1.2);girlCU(t,{back:()=>{caveBack(t)();tint(.6,'0,6,9')},look:[0,-.1],tilt:-.06})});
/* 8 — the final twist */
shot(106.98,(t,u)=>{const r=k(t,107,109.6);shake(t,9*(1-k(t,109,110))+2);cam(u/2.6,1,1.1,640,380,640,330);below(t,{shaft:false,stir:1,water:()=>TOYS(t+Math.sin(t*8)*.5),after:()=>children(t,i=>({look:[0,-.4]}))});const p=pj(0,0,11);instructor(t,p[0],p[1]+30,.52,{rise:r,mouth:.2+.6*k(t,108.6,109.6)});
  for(let i=0;i<60;i++){const v=t-107.05-hash(i)*1.2;if(v>0&&v<1.3){const q=(hash(i*3)-.5)*2.2,sp=240+hash(i*7)*420,py=p[1]-Math.cos(q)*sp*v+620*v*v;if(py<p[1]+30)ell(p[0]+Math.sin(q)*sp*v,py,3+hash(i)*7,4+hash(i*5)*9,'rgba(150,195,195,.7)')}}
  torch(640,260,720,.72);person(t,{x:310,y:600,s:.85,wet:1,fear:1,turn:.6,look:[.8,-1],tilt:-.12,lh:[-150,60],rh:[170,70],lc:0,rc:0,spread:1,...GRAVE})},'f');
shot(109.45,(t,u)=>{cam(u/.75,1.1,1.3,640,520,640,275);black('#02080a');glow(640,200,700,'90,150,150',.22);instructor(t,640,980,1.25,{rise:1,mouth:.35+.2*Math.sin(t*3)});shake(t,2)});
shot(110.65,(t,u)=>{const b=k(t,110.7,111.5);shake(t,3);cam(u/1.8,1.05,1.16,600,350);below(t,{shaft:false,after:()=>children(t)});tint(.45,'0,6,9');person(t,{x:mix(700,560,b),y:330,s:1.1,full:true,walk:t<111.5?-t*8:null,wet:1,fear:1,mouth:talk('tyler',t),turn:.35,look:[.8,-.4],lean:-.09*Math.sin(b*3.14),lh:[-190,120],rh:[180,60],lc:0,rc:0,spread:1,...GRAVE});at(1180,900,1,0,()=>{});fade(.95,()=>{limb(1500,-60,1190,250,130,80,'#1b2826');for(let i=0;i<5;i++){const q=2.5+(i-2)*.25;limb(1190,250,1190+Math.cos(q)*90,250+Math.sin(q)*90,36,24,'#1b2826');limb(1190+Math.cos(q)*90,250+Math.sin(q)*90,1190+Math.cos(q-.4)*170,250+Math.sin(q-.4)*170,24,8,'#10181a')}})});
shot(112.4,(t,u)=>{const s=Math.sin((t-112.5)*8.4)*(t>112.5?1:0)*(1-k(t,113.3,113.7));cam(u/1.6,1,1.1);girlCU(t,{back:()=>{caveBack(t)();tint(.6,'0,6,9')},turn:s*.8,look:[s*.5,0],smile:k(t,113.35,113.9)*.8})});
shot(113.95,(t,u)=>{cam(u/2,1.0,1.2,640,370,640,330);const sm=k(t,114,115.6);girlCU(t,{back:()=>{caveBack(t)();tint(.55,'0,6,9');for(let i=1;i<6;i++)kid(t,{i,x:[150,360,900,1110,1260][i-1],y:930,s:1.25,smile:sm,look:[0,0]});tint(.32,'0,6,9')},smile:.6+sm*.4,look:[0,0],tilt:.12*sm})});
shot(115.75,(t,u)=>{cam(u/1.2,1.05,1.25,640,250,640,175);black('#02080a');glow(640,240,640,'90,150,150',.25);instructor(t,640,1190,1.75,{rise:1,mouth:.12+.05*Math.sin(t*3),tilt:.16});fade(k(t,115.9,116.5),()=>{for(let i=0;i<3;i++){const v=(t*.5+i/3)%1;ell(640+[-59,59,-57][i],168+v*210,4,8,`rgba(200,235,235,${.8*(1-v)})`)}})});
shot(116.75,(t,u)=>{cam(u/.9,1.1,1.2,640,340);close(t,'tyler',{back:()=>{caveBack(t)()},dim:.65,wet:1,fear:.95,look:[mix(.6,-.2,k(t,117,117.3)),k(t,117,117.35)],tilt:.12*k(t,117,117.35),...GRAVE})});
shot(117.65,(t,u)=>{shake(t,2+u*4);cam(u/1.1,1,1.12,640,350);black('#03080a');glow(640,340,680,'150,205,205',.24);palm(t,640,450,1.12,.12+k(t,117.7,118.7)*.88)});
shot(118.68,(t,u)=>{const b=k(t,118.7,119.6);shake(t,6+u*9);cam(u/1,1.15,1.6,640,330,640,340);close(t,'tyler',{back:()=>{black('#02080a');instructor(t,640,1160,1.5,{rise:1,mouth:.8})},dim:.35,wet:1,fear:1,mouth:.5+.3*b,black:b,look:[0,0],...GRAVE});for(const d of[-1,1])ell(640+d*55,480-64*2.1-2,29*b,24*b,`rgba(4,5,10,${b})`)},'f');

/* ---------- compositing ---------- */
const off=document.createElement('canvas');off.width=1920;off.height=1080;
const grain=[...Array(4)].map((_,n)=>{const c=document.createElement('canvas');c.width=480;c.height=270;const g=c.getContext('2d'),d=g.createImageData(480,270);for(let i=0;i<d.data.length;i+=4){const v=hash(i*.013+n*71)*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}g.putImageData(d,0,0);return c});
function paint(i,t,target){const main=x;x=target;x.setTransform(1.5,0,0,1.5,0,0);x.globalAlpha=1;rect(0,0,W,H,'#000');x.save();x.translate(noise(t*1.7)*3,noise(t*1.3+9)*2.4);S[i][1](t,t-S[i][0]);x.restore();x=main}
function draw(t){let i=S.length-1;while(S[i][0]>t)i--;const [t0,,tr]=S[i],u=t-t0,main=cv.getContext('2d');x=main;paint(i,t,main);x.setTransform(1.5,0,0,1.5,0,0);
  if(tr==='x'&&u<.3){paint(i-1,t,off.getContext('2d'));x.setTransform(1,0,0,1,0,0);x.globalAlpha=1-u/.3;x.drawImage(off,0,0);x.globalAlpha=1;x.setTransform(1.5,0,0,1.5,0,0)}
  if(tr==='f'&&u<.14)rect(0,0,W,H,`rgba(225,245,240,${.55*(1-u/.14)})`);
  const v=x.createRadialGradient(640,360,280,640,360,840);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,4,8,.78)');rect(0,0,W,H,v);
  x.globalAlpha=.05;x.globalCompositeOperation='overlay';x.drawImage(grain[Math.floor(t*24)%4],0,0,W,H);x.globalCompositeOperation='source-over';x.globalAlpha=1;rect(0,0,W,52,'#000');rect(0,H-52,W,52,'#000');
  const ti=k(t,.3,.9)*(1-k(t,2,2.4));if(ti>0){x.globalAlpha=ti;x.fillStyle='#f0f7f3';x.textAlign='center';x.font='600 66px Georgia, serif';x.fillText('T H E   D E E P   E N D',640,220);x.globalAlpha=1}
  const b=Math.max(1-k(t,0,.6),t>=119.7?1:0);if(b>0)rect(0,0,W,H,`rgba(0,0,0,${b})`)}
window.render=t=>{draw(t);return cv.toDataURL('image/jpeg',.93)};
