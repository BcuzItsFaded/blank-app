/* Locations, props, the edit list and draw(t). */
function cam(u,z0,z1,x0,y0,x1,y1){u=clamp(u);const e=u*u*(3-2*u),z=mix(z0,z1,e);x.translate(640,360);x.scale(z,z);x.translate(-mix(x0??640,x1??x0??640,e),-mix(y0??360,y1??y0??360,e))}
const shake=(t,a)=>{if(a>0)x.translate(noise(t*43)*a,noise(t*37+5)*a)};
const hit=(t,t0,d=9)=>t<t0?0:Math.exp(-(t-t0)*d);

/* ---------- cabin ---------- */
function planks(c0,c1){vgrad(-200,-200,W+400,H+400,c0,c1);for(let i=-3;i<15;i++){rect(-200,i*62,W+400,3,'rgba(0,0,0,.45)');
  for(let j=0;j<8;j++){const a=hash(i*17+j)*1500-110,b=i*62+10+hash(j*5+i)*44;line([[a,b],[a+60+hash(j+i)*120,b+noise(j+i)*3]],'rgba(0,0,0,.2)',2)}}}
function windowFrame(t,a,b,w,h,inside){x.save();x.beginPath();x.rect(a,b,w,h);x.clip();x.save();x.translate(a,b);const s=Math.max(w/W,h/H);x.scale(s,s);forest(t,{pan:60});fireflies(t,14,(t<10.6?.9:0));x.restore();if(inside)inside();
  line([[a+w*.16,b+h],[a+w*.36,b]],'rgba(200,220,240,.07)',w*.07);x.restore();
  x.strokeStyle='#1d120b';x.lineWidth=18;x.strokeRect(a,b,w,h);line([[a+w/2,b],[a+w/2,b+h]],'#1d120b',10);line([[a,b+h*.55],[a+w,b+h*.55]],'#1d120b',10);rect(a-24,b+h+6,w+48,16,'#2b1a0f')}
function lamp(a,b,t,dim=1){const f=(1+noise(t*7)*.05)*dim;glow(a,b,520*f,'255,150,60',.32*f);glow(a,b,130,'255,200,120',.55*f);
  path(`M${a-44} ${b+6}L${a-24} ${b-40}L${a+24} ${b-40}L${a+44} ${b+6}Z`,'#b86f2e');ell(a,b+2,26,6,'#ffe2a8');line([[a,b+6],[a,b+86]],'#1a100a',8);ell(a,b+90,34,7,'#1a100a')}
function girl(a,b,s,rot){at(a,b,s,rot,()=>{rect(-54,-68,108,136,'#6a4a2a');rect(-45,-59,90,118,'#cbb48e');
  path('M-34 58C-30 20 -14 14 0 14C14 14 30 20 34 58Z','#7a3a3a');for(const d of[-1,1])ell(d*30,-14,10,15,'#3b2416',d*.5);
  ell(0,-10,23,27,'#c89272');path('M-24 -14C-28 -46 28 -46 24 -14C10 -28 -10 -28 -24 -14Z','#3b2416');for(const d of[-1,1])ell(d*9,-10,2.6,3,'#2a1a10');path('M-9 3Q0 12 9 3',null,'#7a3a30',2.6)})}
function deck(t,a,b,s,rec){at(a,b,s,0,()=>{rect(-110,-46,220,92,'#171a20');rect(-110,-46,220,8,'#2a2f38');
  for(const d of[-1,1]){ell(d*52,-14,28,28,'#0b0d11');for(let i=0;i<3;i++){const q=(rec?t*2.6:0)+i*TAU/3;line([[d*52,-14],[d*52+Math.cos(q)*24,-14+Math.sin(q)*24]],'#59616e',5)}ell(d*52,-14,7,7,'#8b94a2')}
  rect(-80,20,130,20,'#06120b');for(let i=0;i<20;i++){const v=env(t-(19-i)*.04);rect(-76+i*6.3,30-v*9,3.4,2+v*18,'#62e08a')}
  const on=rec&&t%1<.62;ell(76,30,9,9,on?'#ff3b2f':'#4a120e');glow(76,30,36,'255,50,40',on?.55:0)})}
function desk(t,y,o={}){vgrad(-200,y,W+400,H-y+300,'#33200f','#0d0704');rect(-200,y,W+400,7,'#6a4222');
  for(let i=0;i<5;i++)line([[-100+i*330,y+30+i%2*40],[120+i*330,y+34+i%2*40]],'rgba(0,0,0,.25)',4);
  if(!o.bare){deck(t,940,y-4,.85,o.rec??true);girl(330,y-48,.72,-.07);
    path(`M560 ${y}L566 ${y-92}`,null,'#14161a',9);ell(568,y-112,20,32,'#1b1e25',.3);ell(561,y-118,8,16,'rgba(255,170,90,.4)',.3)}}
function room(t,o={}){                          // wide view of the whole cabin
  planks('#1d130c','#0c0806');windowFrame(t,470,120,300,240,o.outside);
  rect(100,110,210,440,'#2b1a0f');for(let i=1;i<4;i++)rect(100+i*52,110,3,440,'#120a05');x.strokeStyle='#120a05';x.lineWidth=14;x.strokeRect(100,110,210,440);rect(250,310,44,14,'#4b4f57');ell(280,365,11,11,'#8a7b64');
  rect(880,170,260,12,'#2b1a0f');for(let i=0;i<5;i++){rect(895+i*48,128+hash(i)*14,28,42-hash(i)*14,['#31434a','#4a3522','#2f3b2c'][i%3])}
  at(1000,300,1,.02,()=>{rect(-80,-56,160,112,'#7a6a4c');path('M-70 20C-30 -40 0 40 30 -10S60 -30 70 10',null,'#4a3b28',3);ell(20,0,6,6,'#8a2a20')});
  ell(400,140,32,32,'#c9bfa8');line([[400,140],[397,116]],'#1a100a',4);line([[400,140],[418,133]],'#1a100a',3);
  vgrad(-200,550,W+400,400,'#170e08','#060403');for(let i=0;i<12;i++)line([[640+(i-6)*70,550],[640+(i-6)*260,900]],'rgba(0,0,0,.5)',4);
  lamp(940,440,t,o.dim??1);rect(810,528,280,16,'#3a2413');for(const a of[830,1060])rect(a,544,14,110,'#1e120a');deck(t,860,498,.55,true);
  motes(t,50,640,200,520,380)}
function deskShot(t,o={}){planks('#21150c','#0d0806');windowFrame(t,100,90,420,330,o.outside);lamp(1130,430,t,o.dim??1);
  motes(t,30,800,160,440,400);
  person(t,Object.assign({x:760,y:345,s:1.1,phones:false,mouth:talk('mason',t),lh:[-185,190],rh:[185,190],lc:.2,rc:.2},o));
  desk(t,562,o);}
function radioProp(t,v,name){rect(-42,-108,84,170,'#20252e');rect(-34,-100,68,156,'#2b323d');rect(14,-170,14,64,'#0d0f13');rect(-28,-88,56,34,'#0a1a12');
  x.fillStyle='#6fe39a';x.font='13px monospace';x.textAlign='center';x.fillText(name,0,-66);for(let i=0;i<6;i++)rect(-24,-40+i*12,48,5,'#10131a');ell(20,42,6,6,v>.05?'#46ff7a':'#123a20');glow(20,42,30,'70,255,120',clamp(v*5)*.7)}
const inHand=(t,side,name,rot)=>({side,rot,draw:()=>radioProp(t,env(t),name)});

/* ---------- base camp ---------- */
function camp(t){forest(t,{pan:-40});vgrad(-200,560,W+400,300,'#10141a','#040506');
  path('M760 600L930 330L1110 600Z','#3a2c22');path('M930 330L1110 600L990 600Z','#241b15');path('M900 600L930 420L975 600Z','#0b0806');glow(930,540,150,'255,190,110',.28);
  const f=1+noise(t*11)*.12;glow(250,590,560*f,'255,130,40',.3);
  line([[180,625],[320,600]],'#2a170b',24);line([[180,598],[320,628]],'#38200f',24);
  for(const [dx,h,w,c,s] of [[-26,100,44,'#c6461c',1],[18,130,52,'#e8721f',2],[-4,90,34,'#ffb52e',3],[34,70,28,'#ffd867',4]]){
    const q=noise(t*9+s*7)*20,hh=h*(1+noise(t*7+s)*.25);path(`M${250+dx-w/2} 608C${250+dx-w/2} ${560} ${250+dx+q} ${570-hh*.3} ${250+dx+q} ${608-hh}C${250+dx+w/2} ${540} ${250+dx+w/2} 590 ${250+dx+w/2} 608Z`,c)}
  for(let i=0;i<30;i++){const u=(t*(.35+hash(i)*.4)+hash(i*3))%1;ell(250+(hash(i*7)-.5)*120+noise(t*2+i)*30,590-u*330,2,2,`rgba(255,${160+hash(i)*80},60,${1-u})`)}}
function campShot(t,o={}){camp(t);person(t,Object.assign({who:'claire',x:620,y:330,s:1.05,full:true,mouth:talk('claire',t),rim:'rgba(255,140,60,.75)',rh:[70,45],hold:inHand(t,1,'BASE',-.25),rc:.9},o))}

/* ---------- close-ups ---------- */
function eyesCU(t,wide,lx,o={}){rect(-200,-200,W+400,H+400,'#040303');shake(t,wide*4);
  const band=x.createLinearGradient(0,150,0,560);band.addColorStop(0,'rgba(40,26,18,0)');band.addColorStop(.45,'#845a42');band.addColorStop(.62,'#654332');band.addColorStop(1,'rgba(30,20,15,0)');
  rect(100,150,1080,410,band);
  for(let i=0;i<500;i++)ell(160+hash(i)*960,250+hash(i*3)*230,1.4,1.4,`rgba(25,12,8,${hash(i*7)*.3})`);
  glow(612,430,90,'20,10,6',.55);ell(612,505,17,8,'rgba(20,10,6,.75)',.3);ell(668,505,17,8,'rgba(20,10,6,.75)',-.3);
  for(const d of[-1,1]){const cx=640+d*215,cy=355,bl=blink(t,5)*(wide<.7?1:0),o2=(34+wide*30)*(1-bl*.92);
    ell(cx,cy,120,o2+40,'rgba(35,20,13,.55)');
    const lid=`M${cx-102} ${cy}C${cx-52} ${cy-o2*1.45} ${cx+52} ${cy-o2*1.45} ${cx+102} ${cy}C${cx+52} ${cy+o2} ${cx-52} ${cy+o2} ${cx-102} ${cy}Z`;
    path(lid,'#d4c8ba');x.save();x.clip(new Path2D(lid));const dart=noise(t*5)*wide*16,ix=cx+lx*28+dart,iy=cy-4+noise(t*9+d)*wide*3,pr=23-wide*12;
    for(let i=0;i<4;i++)path(`M${cx+d*(100-i*6)} ${cy+i*8-12}q${-d*24} ${-4+i*3} ${-d*44} ${6-i*2}`,null,`rgba(150,40,35,${.25+wide*.3})`,1.6);
    ell(ix,iy,44,44,'#3b2414');ell(ix,iy,37,37,'#734a27');for(let i=0;i<28;i++){const q=i/28*TAU;line([[ix+Math.cos(q)*pr,iy+Math.sin(q)*pr],[ix+Math.cos(q)*35,iy+Math.sin(q)*35]],'rgba(200,150,90,.35)',2)}
    ell(ix,iy,pr,pr,'#060302');ell(ix+14,iy-15,8,8,'#fff6e6');ell(ix-12,iy+14,3,3,'rgba(255,246,230,.6)');
    if(o.doorway){rect(ix+4,iy-20,9,30,'rgba(255,230,190,.55)')}
    vgrad(cx-112,cy-o2*1.2,224,o2*1.1,'rgba(20,10,6,.85)','rgba(20,10,6,0)');x.restore();
    path(lid,null,'#21120b',7);for(let i=0;i<13;i++){const u=i/12,px=cx-86+u*172,py=cy-Math.sin(u*Math.PI)*o2*1.06-2;line([[px,py],[px+(u-.5)*22,py-12]],'#160b06',2.4)}
    path(`M${cx-114} ${cy-o2-32-wide*(d<0?30:6)}Q${cx} ${cy-o2-72-wide*30} ${cx+114} ${cy-o2-32-wide*(d>0?30:6)}`,null,'#1c100a',18)}
  if(o.tear){const u=clamp(o.tear);ell(456-u*14,395+u*140,7,11,'rgba(200,230,250,.75)')}
  vgrad(-200,-100,W+400,320,'#000','rgba(0,0,0,0)');vgrad(-200,500,W+400,320,'rgba(0,0,0,0)','#000')}
function faceCU(t,o){rect(-200,-200,W+400,H+400,o.bg||'#070a10');if(o.back)o.back();person(t,Object.assign({x:640,y:500,s:2.5,mouth:talk(o.who||'mason',t),lh:[-150,420],rh:[150,420]},o))}

function radioShot(t,o={}){planks('#21150c','#0e0906');desk(t,500,{bare:true});lamp(190,330,t);const v=env(t);
  shake(t,v*14);at(650,390,2.1,-.05,()=>radioProp(t,v,'CLAIRE'));
  for(let i=1;i<4;i++){x.strokeStyle=`rgba(120,230,160,${clamp(v*5)*(.4-i*.09)})`;x.lineWidth=4;for(const [a,b] of[[-.6,.6],[2.54,3.74]]){x.beginPath();x.arc(650,330,160+i*60+(t*90)%40,a,b);x.stroke()}}
  if(o.hand!==false){const h='#4a2f22';for(let i=0;i<4;i++)line([[500,520+i*34],[560,505+i*33],[600+i*3,500+i*31]],h,30);line([[830,520],[740,440],[728,380]],h,34);path('M470 520L380 900L640 900L580 600Z','#141b17')}}
function deckShot(t){planks('#1b110b','#0b0705');desk(t,500,{bare:true});lamp(150,300,t);const rec=t>2.75;
  deck(t,660,380,3.1,rec);x.fillStyle='#c9c2b0';x.font='600 30px monospace';x.textAlign='left';x.fillText('FIELD LOG  10/17  23:43',430,585);
  const p=k(t,2.05,2.7)*(1-k(t,2.95,3.4)),h=[mix(1230,905,p),mix(720,490,p)];
  limb(h[0]+300,h[1]+260,h[0]+80,h[1]+70,150,80,'#1b2420');hand(h[0]+78,h[1]+72,-2.45,2.1,'#6e4a37',.55,.1);
  rings(896,473,t,2.72,.5,'255,120,100')}
function recorderScreen(t){rect(-200,-200,W+400,H+400,'#05070a');glow(640,360,700,'60,190,120',.16);
  rect(90,110,1100,500,'#0c1116');x.strokeStyle='#2c3a44';x.lineWidth=4;x.strokeRect(90,110,1100,500);
  for(let i=1;i<11;i++)line([[90+i*100,200],[90+i*100,520]],'rgba(80,110,120,.18)',1);
  const take=t<66.4?1:2,start=[63.8,66.4][take-1],cl=[1,.45][take-1];
  x.fillStyle='#7fd6a4';x.font='30px monospace';x.textAlign='left';x.fillText(`PLAYBACK  ·  TAKE ${take}`,130,165);
  x.textAlign='right';x.fillText('23:44:'+String(Math.floor(8+t-63)).padStart(2,'0'),1150,165);
  const head=clamp((t-start)/2.3);
  for(let i=0;i<260;i++){const u=i/260,a=130+i*3.92,tail=u>.72;let v=tail?cl*((i%9<2)?.75:.05):(.25+.75*hash(i*1.7))*Math.sin(Math.PI*clamp(u/.72));
    const near=Math.exp(-((u-head)**2)*900);v*=1+near*.35*Math.abs(Math.sin(t*30+i));
    rect(a,360-v*150-1,2.6,v*300+2,u<head?(tail?'#ff6152':'#8ff0b5'):'#284637')}
  rect(130+head*1019,200,3,320,'#e8fff1');glow(130+head*1019,360,90,'200,255,220',.3);
  x.textAlign='center';x.fillStyle='#ff6152';x.font='28px monospace';x.fillText(take===1?'▲ clicking':'▲ quieter',1000,568)}
function mugShot(t){vgrad(-200,-200,W+400,H+400,'#0d0907','#20140c');for(let i=0;i<12;i++)line([[640+(i-6)*40,240],[640+(i-6)*260,920]],'rgba(0,0,0,.5)',4);
  glow(900,380,520,'255,150,60',.25);const T=31.4,u=clamp((t-T+.34)/.34),a=Math.max(0,t-T);
  rect(-200,150,620,30,'#3a2413');rect(-200,180,620,14,'#1b0f08');
  const tip=k(t,30.95,31.08),px=mix(360,660,u),py=u<=0?102:mix(102,520,u*u)-Math.abs(Math.sin(a*9))*90*Math.exp(-a*4),rot=tip*.4+u*1.2+Math.sin(a*11)*.3*Math.exp(-a*2.4);
  if(a>0){const s=k(t,T,T+1.8);ell(640-150*s,590,250*s,52*s,'rgba(46,23,9,.95)');ell(570-150*s,578,60*s,7*s,'rgba(255,190,130,.25)');
    for(let i=0;i<46;i++){const vx=(hash(i)-.6)*620,vy=-200-hash(i*3)*520,py2=540+vy*a+900*a*a;if(py2<600)ell(650+vx*a,py2,3+hash(i*5)*6,3+hash(i*7)*5,'#3a1d0b')}}
  ell(px,592,150,22,`rgba(0,0,0,${.55*u})`);
  at(px,py,u>0?1:.8,rot,()=>{path('M70 -50C140 -50 140 50 70 45',null,'#8d949c',17);const g=x.createLinearGradient(-75,0,75,0);g.addColorStop(0,'#3d434a');g.addColorStop(.55,'#aab2ba');g.addColorStop(.7,'#f1d9bd');g.addColorStop(1,'#565c63');
    rect(-75,-90,150,180,g);ell(0,-90,75,18,'#1c120c');ell(0,90,75,18,'#565c63')});
  if(a>0&&a<.6)for(let i=0;i<9;i++){const q=Math.PI+i*.4;line([[650+Math.cos(q)*(120+a*260),545+Math.sin(q)*(60+a*160)],[650+Math.cos(q)*(165+a*260),545+Math.sin(q)*(95+a*160)]],`rgba(255,230,200,${1-a/.6})`,5)}}
function boltShot(t){rect(-200,-200,W+400,H+400,'#24160d');for(let i=0;i<7;i++)rect(i*210-60,-200,6,1100,'#120a05');glow(330,160,700,'255,150,60',.28);
  const s=back(t,38.3,39.1),slam=hit(t,39.1,10);shake(t,slam*14);
  rect(560,280,150,160,'#202329');rect(860,300,90,120,'#202329');const a=mix(380,590,s);
  const g=x.createLinearGradient(0,325,0,395);g.addColorStop(0,'#c8c1b4');g.addColorStop(.4,'#6d6a66');g.addColorStop(1,'#26272a');rect(a,325,380,70,g);ell(a+90,318,26,26,'#8d8780');
  [[592,298],[592,422],[678,298],[678,422],[905,318],[905,402]].forEach(p=>ell(p[0],p[1],9,9,'#0c0d10'));
  for(let i=0;i<16;i++){const u=t-39.1;if(u>0&&u<.4)line([[905+(hash(i)-.5)*u*500,360+(hash(i*3)-.5)*u*420],[905+(hash(i)-.5)*u*640,360+(hash(i*3)-.5)*u*540]],`rgba(255,200,110,${1-u*2.5})`,3)}
  const h=a+90,tr=noise(t*24)*3;for(let i=0;i<4;i++)line([[h-170,470+i*46+tr],[h-70,400+i*30+tr],[h-8+i*9,318+i*5]],i%2?'#5a3a2a':'#6b4632',38);
  path(`M${h-190} 450L${h-330} 900L${h-110} 900L${h-60} 560Z`,'#1b2420')}
function doorOutside(t){rect(-200,-200,W+400,H+400,'#0b0f12');for(let i=0;i<9;i++)rect(i*150-20,-200,142,1100,i%2?'#141b1e':'#10171a');
  glow(1000,200,500,'130,170,200',.2);fog(t,620,90,.1,30);
  rect(690,300,240,66,'#3a4048');ell(770,333,20,20,'#737b86');const s=k(t,40.3,41.4);
  for(let i=0;i<4;i++)line([[310+i*14,210+i*46],[310+i*14+300*s,226+i*46+10*s]],'rgba(150,180,190,.4)',4);
  claws(t,240+s*340+noise(t*30)*5,230,1.55,1,.5+.4*Math.sin(t*7));
  for(let i=0;i<20;i++){const u=(t*1.4+hash(i))%1;if(s>0&&s<1)ell(330+s*300+(hash(i*3)-.5)*60,300+u*260+hash(i)*60,2.5,2.5,`rgba(200,170,130,${1-u})`)}
  rings(640,340,t,40.2,1)}
function handleShot(t,o={}){const sh=o.shud||0;shake(t,sh*10);rect(-200,-200,W+400,H+400,'#20140b');for(let i=0;i<6;i++)rect(i*250+40,-200,7,1100,'#0e0804');
  glow(980,200,620,'255,150,60',.3);if(o.shud){rect(186,-200,10+Math.abs(noise(t*17))*18,1100,'rgba(130,180,210,.35)')}
  ell(560,360,120,120,'#383c44');ell(560,360,88,88,'#16181c');for(let i=0;i<4;i++){const q=i*TAU/4+.78;ell(560+Math.cos(q)*104,360+Math.sin(q)*104,7,7,'#111216')}
  const turn=o.shud?.35+Math.sin(t*22)*.35:.75*k(t,42.2,43)-.3*k(t,43.05,43.3)+.45*k(t,43.3,43.6);
  at(560,360,1,turn+noise(t*25)*.012,()=>{const g=x.createLinearGradient(0,-34,0,34);g.addColorStop(0,'#e4d4ba');g.addColorStop(.45,'#8a7b64');g.addColorStop(1,'#2b261f');x.fillStyle=g;x.beginPath();x.roundRect(-30,-34,400,68,34);x.fill();ell(0,0,46,46,'#6f6453')});
  if(o.shud)for(let i=0;i<60;i++){const u=(t*1.3+hash(i))%1;ell(hash(i*3)*W,u*760,2,2,`rgba(220,190,150,${.6*(1-u)})`)}}
function insideDoor(t,o={}){planks('#160e09','#0a0705');rect(330,20,620,720,'#321f11');for(let i=0;i<5;i++)rect(330+i*124,20,4,720,'#140b05');
  rect(330,110,620,42,'#1f1209');rect(330,520,620,42,'#1f1209');x.strokeStyle='#0c0603';x.lineWidth=22;x.strokeRect(320,10,640,740);
  ell(880,390,22,22,'#4b4f57');at(880,390,1,(o.turn||0),()=>limb(0,0,-74,0,20,15,'#8a7b64'));rect(760,330,130,22,'#4b4f57');rect(800,320,22,42,'#737b86');
  rect(330,706,620,18,'#2a4660');if(o.under!==false){const a=640+noise(t*.7)*70;for(const d of[-75,75])ell(a+d,716,54,11,'#010101');glow(a,715,180,'0,0,0',.6)}
  if(o.scratch)for(let i=0;i<7;i++){const s=k(t,101.6+i*.24,101.95+i*.24);if(s<=0)continue;const a=500+i*34,b=230+i%3*30;line([[a,b],[a+40*s,b+260*s]],'rgba(225,185,145,.6)',4);
    if(s<1)for(let j=0;j<8;j++)ell(a+40*s+(hash(i*9+j)-.5)*90,b+260*s+hash(j*3)*50,3,2,'#b08a62')}
  lamp(130,430,t,o.dim??1)}
function peephole(t){rect(-200,-200,W+400,H+400,'#050302');          // through a split in the door
  x.save();x.beginPath();x.moveTo(470,-60);x.lineTo(835,-60);x.lineTo(800,300);x.lineTo(850,780);x.lineTo(455,780);x.lineTo(505,380);x.closePath();x.clip();
  forest(t,{pan:20});const wrong=k(t,109.3,110.8);
  person(t,{who:'claire',x:648,y:330,s:1.6,mouth:clamp(env(t)*7),tilt:wrong*.85,fear:0,smile:.3+wrong*.7,look:[0,0],rim:'rgba(160,200,230,.6)',full:true});
  x.restore();line([[470,-60],[505,380],[455,780]],'#6a4222',12);line([[835,-60],[800,300],[850,780]],'#6a4222',12);for(let i=0;i<14;i++){const l=i%2?-1:1,a=l>0?487:818,b=i*52-10;line([[a,b],[a+l*(14+hash(i)*26),b+16]],'#3a2413',6)}}

/* ---------- forest scenes ---------- */
function trail(t,o){forest(t,{pan:o.pan||0});rect(-200,-200,W+400,H+400,'rgba(0,3,6,.3)');vgrad(-200,620,W+400,300,'#0b1014','#020303');fog(t,610,70,.07,-25);
  const cx=o.cx;if(cx!==undefined){const fl=1-(noise(t*19)>.6&&t>83?.4:0);
    const lx=cx+(o.walk!==undefined?86:86),ly=650-236;beam(lx+30,ly,(o.ang??.02)+noise(t*1.3)*.04,820,.16,.34*fl);
    walker(t,cx,652,1.1,o)}
  for(let i=0;i<60;i++)line([[i*23-((o.pan||0)*2%23),668],[i*23+noise(i+t)*14,640-hash(i)*26]],'#020303',4);
  for(let i=0;i<2;i++)pine([30,250][i]-(o.pan||0)*3,800,780,230,'#010202')}
function trunk(){rect(890,-200,150,1100,'#070a0c');line([[890,-200],[890,900]],'rgba(160,190,205,.28)',5);for(let i=0;i<10;i++)line([[908+i*14,-60],[902+i*15+noise(i)*10,720]],'rgba(90,110,120,.2)',3);
  for(const [a,b,c,d] of[[900,180,780,110],[1030,260,1150,190],[895,330,830,300]])limb(a,b,c,d,30,6,'#070a0c')}

/* ---------- the edit ---------- */
const S=[];
const shot=(t0,fn,tr)=>S.push([t0,fn,tr]);
/* 1 — the recording */
shot(0,(t,u)=>{forest(t,{dolly:k(t,0,2.4),pan:u*12});fireflies(t,26,.8);owl(250,300,t)});
shot(1.55,(t,u)=>{cam(u/1.2,1,1.3,600,420,520,500);forest(t,{});
  path('M400 640L400 440L360 440L560 300L760 440L720 440L720 640Z','#07090b');path('M360 440L560 300L760 440',null,'rgba(150,185,215,.4)',3);
  glow(520,510,210,'255,160,70',.6);rect(482,480,76,64,'#ffbd6b');ell(520,522,17,26,'#20140b');ell(520,498,13,14,'#20140b');line([[520,480],[520,544]],'#20140b',4);line([[482,512],[558,512]],'#20140b',4);
  rect(620,510,58,130,'#140d08');rect(650,340,34,60,'#07090b');for(let i=0;i<8;i++){const v=(t*.22+i/8)%1;glow(667+Math.sin(v*6+i)*22+v*60,335-v*220,18+v*40,'120,140,160',.2*(1-v))}
  rect(-200,632,W+400,200,'#030506');for(let i=0;i<8;i++)pine(i<4?i*85-60:880+(i-4)*140,770,430+hash(i)*220,170,'#020304');fireflies(t,18,.7,7)},'x');
shot(2.0,(t,u)=>{cam(u/1.4,1,1.1,660,400,720,420);deckShot(t)});
shot(3.4,(t,u)=>{cam(u/4,1.02,1.14,700,360,760,320);deskShot(t,{phones:true,look:[.2,.3],rh:[150+Math.sin(t*2)*8,205],tilt:Math.sin(t*1.3)*.03,rec:true})});
/* the voice comes back */
shot(7.4,(t,u)=>{cam(u/2.4,1.05,1.3,640,360,760,400);forest(t,{pan:40});stalker(t,mix(-120,900,k(t,7.7,9.6)),560,1.1);pine(470,780,620,240,'#020406');pine(1120,780,700,260,'#020406');rings(880,470,t,7.5,1.9);rings(880,470,t,9.6,1.9)});
shot(9.7,(t,u)=>{cam(u/2.8,1.15,1.45,760,300,760,250);const up=k(t,10.3,12.2);
  deskShot(t,{phones:true,fear:k(t,9.7,10.4)*.7,look:[-.9*k(t,9.9,10.3),0],turn:-.6*k(t,10,10.6),lh:[mix(-185,-92,up),mix(190,-55,up)],rh:[mix(185,92,up),mix(190,-55,up)]})});
shot(12.5,(t,u)=>{cam(u/1.4,1.1,1.16,720,330);const d=k(t,12.5,13.3);
  deskShot(t,{phones:true,phonesOff:d,fear:.45,turn:-.6,look:[-.8,0],lh:[mix(-92,-110,d),mix(-55,250,d)],rh:[mix(92,110,d),mix(-55,250,d)]})});
shot(13.8,(t,u)=>{cam(u/1.6,1,1.5,640,360,900,200);forest(t,{pan:30});fireflies(t,40,1-k(t,13.9,15),3);rings(930,330,t,13.85,1.5);eyes(930,340,6,k(t,14.6,15.1))},'x');
/* 2 — the discovery */
shot(15.3,(t,u)=>{cam(u/1.7,1.05,1.2,740,360,760,320);const g=k(t,15.3,15.8),lift=k(t,15.8,16.25);
  deskShot(t,{fear:.35,look:[-.5,0],turn:-.3,rh:[mix(mix(185,205,g),72,lift),mix(mix(190,250,g),34,lift)],rc:.9,hold:t>15.75?inHand(t,1,'BASE',-.3):null,lh:[-185,190]})});
shot(17.0,(t,u)=>{cam(u/1.9,1,1.1,640,360,620,330);campShot(t,{fear:0,look:[0,0],tilt:Math.sin(t*2)*.04})});
shot(18.9,(t,u)=>{cam(u/3,1.0,1.14,640,360);const w=k(t,18.9,21.2);room(t,{});
  person(t,{x:mix(940,640,w),y:mix(230,248,w),s:mix(.58,.48,w),full:true,walk:t<21.2?t*6:null,fear:.4,mouth:talk('mason',t),turn:-.5,look:[-.6,0],rh:[72,30],rc:.9,hold:inHand(t,1,'BASE',-.3)})});
shot(21.9,(t,u)=>{faceCU(t,{who:'claire',bg:'#0b0c12',back:()=>{cam(0,1,1);camp(t);rect(-200,-200,W+400,H+400,'rgba(0,0,0,.35)')},x:600+u*8,y:470,s:2.2,smile:.55+.3*k(t,23,23.6),tilt:.08*Math.sin(t*1.7),look:[Math.sin(t)*.4,-.2],rim:'rgba(255,140,60,.8)',rh:[95,95],rc:.9,hs:.8,hold:inHand(t,1,'BASE',-.3)})},'x');
shot(25.3,(t,u)=>{const sm=k(t,25.3,25.9);cam(u/3,1.02,1.14,640,340,640,300);planks('#1a100b','#0d0806');windowFrame(t,180,40,920,600);lamp(1170,470,t);
  person(t,{x:640,y:430,s:1.55,smile:sm,mouth:talk('mason',t),look:[Math.sin(t*1.4)*.3,0],tilt:.07,rh:[96,70],rc:.9,hold:inHand(t,1,'BASE',-.3),rim:'rgba(255,170,95,.6)'})});
shot(28.3,(t,u)=>{const drop=k(t,29.3,30.2);cam(u/2.9,1,1.22,620,360,640,310);forest(t,{pan:70});
  path('M330 700L330 80L950 80L950 700Z','#1a100a');windowFrameLit(t,drop);
  at(1150,640,1.25,0,()=>{ell(0,0,190,240,'#010304');ell(-70,-240,90,118,'#010304',-.25);path('M-150 -270C-130 -360 -30 -375 14 -312',null,'rgba(150,190,200,.4)',4)});
  claws(t,400,500,.8,1,.4+.3*k(t,29,31));for(let i=0;i<8;i++)pine(i<4?i*70-80:1190+(i-4)*60,800,500+hash(i*3)*200,150,'#020405');rings(1060,360,t,28.35,2.4)},'x');
function windowFrameLit(t,drop){x.save();x.beginPath();x.rect(380,130,520,440);x.clip();planks('#5a3518','#2c1a0c');lamp(820,300,t);
  person(t,{x:620,y:340,s:1.15,smile:1-drop,fear:drop*.8,look:[mix(0,.9,drop),0],turn:drop*.4,rh:[96,70],rc:.9,hold:inHand(t,1,'BASE',-.3)});x.restore();
  x.strokeStyle='#2a1a0e';x.lineWidth=22;x.strokeRect(380,130,520,440);line([[640,130],[640,570]],'#2a1a0e',11);line([[380,372],[900,372]],'#2a1a0e',11)}
/* 3 — getting closer */
shot(30.95,(t,u)=>{shake(t,hit(t,31.4,6)*18);cam(k(t,31.4,33.2),1.02,1.14,640,400,640,480);mugShot(t)});
shot(33.2,(t,u)=>{const up=k(t,33.6,34.2);cam(u/1.2,1.25,1.4,760,300);deskShot(t,{fear:.6,look:[mix(.2,-1,up),mix(1,0,up)],turn:-.6*up,tilt:.16*(1-up),rh:[90,190],rc:.6})});
shot(34.4,(t,u)=>{shake(t,hit(t,34.4,5)*14);cam(u/1.6,1.1,1.35,720,420);forest(t,{pan:(t-34)*14});rings(770,455,t,34.4,1.4);eyes(770,455,8,k(t,35,35.3),1-blink(t,.2))});
shot(36.0,(t,u)=>{cam(u/2.2,1.04,1.12,600,380,520,380);room(t,{outside:()=>eyes(660,215,7,.9)});const w=k(t,36,38.1);
  person(t,{x:mix(720,420,w),y:250,s:.58,full:true,walk:(t<38.1?-t*6.6:null),fear:.85,look:[.9,0],lean:-.07,turn:.4,lh:[-150,180],rh:[190,150],lc:0,rc:0,spread:1})});
shot(38.2,(t,u)=>{cam(u/2,1.0,1.14,700,360,740,350);boltShot(t)});
shot(40.2,(t,u)=>{cam(u/1.6,1,1.2,640,360,660,330);doorOutside(t)});
shot(41.8,(t,u)=>{cam(u/1.8,1.05,1.4,600,370,580,380);handleShot(t)});
shot(43.6,(t,u)=>{cam(u/2,1,1.1);eyesCU(t,.55,.35*Math.sin(t*3))});
shot(45.4,(t,u)=>{cam(u/1.8,1.2,1.42,600,360);handleShot(t,{shud:.7+hit(t,45.6,3)})});
/* 4 — the scream */
shot(47.2,(t,u)=>{shake(t,(1-k(t,48.8,50))*15);cam(u/2.2,1.35,1.0,640,420,640,360);forest(t,{pan:(t-47)*26});rings(720,430,t,47.2,1.6,'255,150,130');rings(720,430,t,48.2,1.6,'255,150,130');
  for(let i=0;i<44;i++){const v=t-47.3-hash(i)*.4;if(v<0)continue;const a=300+hash(i*3)*640+(hash(i*5)-.5)*v*560,b=470-hash(i*7)*90-v*(140+hash(i)*220),f=Math.sin(v*22+i)*12;line([[a-14,b-f],[a,b],[a+14,b-f]],'#010305',4.5)}},'f');
shot(49.3,(t,u)=>{const c=k(t,49.3,49.75);shake(t,6);cam(u/1.6,1.15,1.32,760,320);deskShot(t,{fear:1,lean:.05*c,tilt:-.12*c,look:[-.4,.5],lh:[mix(-185,-84,c),mix(190,-55,c)],rh:[mix(185,84,c),mix(190,-55,c)],lc:.1,rc:.1,spread:.9,dim:.8})});
shot(50.95,(t,u)=>{const j=back(t,51,51.45);cam(u/1.6,1.08,1.18,640,330);campShot(t,{y:mix(400,310,j),fear:.85,look:[.5,0],lh:[-185,200-j*70],lc:0,spread:1})});
shot(52.55,(t,u)=>{cam(u/1.4,1.3,1.4,740,290);deskShot(t,{fear:.8,look:[0,0],rh:[72,40],rc:.9,hold:inHand(t,1,'BASE',-.3),turn:Math.sin(t*9)*.25})});
shot(54.0,(t,u)=>{faceCU(t,{who:'claire',back:()=>{camp(t);rect(-200,-200,W+400,H+400,'rgba(0,0,0,.45)')},y:470,s:2.45,fear:.7,tilt:-.08,rim:'rgba(255,140,60,.8)'})});
shot(54.7,(t,u)=>{faceCU(t,{bg:'#0b0807',back:()=>{planks('#1b110b','#080503');lamp(1080,420,t)},y:480,s:2.3+u*.08,fear:.85,turn:Math.sin(t*4.5)*.4*(1-k(t,56,56.6)),look:[-.3,0]})});
shot(56.85,(t,u)=>{const m=clamp(env(t)*6);shake(t,m*13);cam(u/2.1,1,1.25,640,360,660,300);forest(t,{pan:25});rings(640,230,t,56.9,1.5,'255,150,130');rings(640,230,t,57.9,1.3,'255,150,130');
  creature(t,690,690,.95,{rise:k(t,56.9,57.5),mouth:m,tilt:.5*m,headY:-20*m,lh:[-250,-260],rh:[200,-240]});pine(230,800,720,280,'#010304');pine(1120,800,760,300,'#010304')},'f');
shot(59.0,(t,u)=>{cam(u/1.6,1,1.14);eyesCU(t,.8,-.8+1.4*k(t,59.6,60.2))});
shot(60.6,(t,u)=>{cam(u/2.5,1.05,1.45,640,340,660,320);planks('#120c09','#080504');
  windowFrame(t,230,40,820,560,()=>{const z=k(t,60.7,61.6);creature(t,720,mix(1050,900,z),1.55,{rise:.3,mouth:clamp(env(t)*5),tilt:-.18});
    fade(.34*Math.max(0,Math.sin((t-61)*2.6)),()=>{glow(690,430,120,'200,215,230',1)});
    fade(k(t,61.6,62)*.55,()=>{ell(440,398,46,54,'#c3d2de');for(let i=0;i<4;i++){const q=-2.3+i*.45;limb(440+Math.cos(q)*32,400+Math.sin(q)*40,440+Math.cos(q)*125,400+Math.sin(q)*130,17,10,'#c3d2de')}})});
  person(t,{x:190,y:560,s:1.3,fear:1,turn:.8,look:[1,0],rim:'rgba(150,190,220,.5)'})});
/* 5 — the realisation */
shot(63.1,(t,u)=>{cam(u/3.3,1.0,1.12);recorderScreen(t)});
shot(66.4,(t,u)=>{cam(u/2.4,1.08,1.2,700,360,840,370);recorderScreen(t)});
shot(68.85,(t,u)=>{cam(u/2.5,1,1.22);learningMouth(t,k(t,69,70.6))},'x');
shot(71.3,(t,u)=>{cam(u/1.8,1.05,1.16);eyesCU(t,.45,mix(0,-.8,k(t,71.3,72)),{tear:k(t,72,73)})});
shot(73.1,(t,u)=>{cam(u/1.7,1.02,1.12,640,380);trail(t,{cx:mix(500,620,u/1.7),walk:t*7,radio:true,mouth:talk('claire',t),pan:(t-73)*14})});
shot(74.8,(t,u)=>{const h=k(t,75,76);faceCU(t,{bg:'#0b0807',back:()=>{planks('#1b110b','#080503');windowFrame(t,700,60,460,420,()=>eyes(930,250,7,.8))},x:500,y:490,s:2.0+u*.14,fear:.75,turn:.5*h,look:[mix(0,1,h),0],rh:[95,100],rc:.9,hs:.8,hold:inHand(t,1,'BASE',-.3)})});
shot(76.9,(t,u)=>{const p=t*6.6;cam(u/2.4,1,1.22,640,360,640,310);forest(t,{dolly:u*.12});rect(-200,-200,W+400,H+400,'rgba(0,3,6,.3)');vgrad(-200,600,W+400,300,'#0b1014','#020303');
  const z=mix(.55,.8,u/2.4),bob=Math.abs(Math.sin(p))*10;
  person(t,{who:'claire',x:640,y:mix(280,240,u/2.4)-bob*z,s:z,full:true,walk:p,fear:.5,mouth:talk('claire',t),rh:[150,180],lh:[-60,30],lc:.9,hold:inHand(t,-1,'BASE',.3),rimL:'rgba(160,200,235,.6)',rim:'rgba(160,200,235,.6)'});
  const hx=640+150*z,hy=mix(280,240,u/2.4)-bob*z+180*z;fog(t,590,80,.11,40);glow(hx,hy,190+noise(t*3)*30,'240,245,220',.6);ell(hx,hy,13,13,'#fffdf0');line([[hx-260,hy],[hx+260,hy]],'rgba(230,240,255,.2)',3)},'x');
/* 6 — the trap */
shot(79.3,(t,u)=>{const bang=Math.max(0,Math.sin(t*11))*talk('mason',t);shake(t,5+bang*10);cam(u/1.9,1.2,1.36,750,300);deskShot(t,{fear:1,look:[0,0],tilt:.08*Math.sin(t*14),rh:[66,30],rc:.9,hold:inHand(t,1,'BASE',-.3),lh:[-190,mix(190,250,bang)],lean:.04})},'f');
shot(81.2,(t,u)=>{cam(u/1.7,1.04,1.16,600,400);trail(t,{cx:mix(330,450,u/1.7),walk:t*7.4,mouth:talk('claire',t),radio:true,pan:(t-79)*14})});
shot(82.9,(t,u)=>{faceCU(t,{who:'claire',bg:'#06090d',back:()=>{forest(t,{pan:u*220})},x:640+Math.sin(t*6.6)*6,y:480+Math.abs(Math.sin(t*6.6))*10,s:2.2,fear:.6,look:[.5,0],rim:'rgba(170,210,240,.7)',rimL:'rgba(170,210,240,.45)'})});
shot(84.9,(t,u)=>{const turn=k(t,85,85.6);faceCU(t,{who:'claire',bg:'#06090d',back:()=>{forest(t,{pan:200})},y:480,s:2.2+u*.1,fear:.45,smile:.35*k(t,85.8,86.4),turn:turn*.9,look:[turn,0],rim:'rgba(170,210,240,.7)',sway:turn*.5-.25})});
shot(86.6,(t,u)=>{cam(u/2.6,1.02,1.26,700,380,860,370);const sweep=k(t,86.7,87.5);trail(t,{cx:420,pan:52,ang:mix(.35,0,sweep),hx:80});
  creature(t,1085,690,.72,{rise:0,headX:-55*k(t,88,89),lh:[-150,-320],rh:[-205,-190]});trunk();
  claws(t,mix(930,868,k(t,87.6,88.6)),300,.62,-1,.3+.6*k(t,88,89))},'x');
shot(89.2,(t,u)=>{const r=k(t,89.2,90.5);shake(t,3+r*3);cam(u/1.4,1.0,1.12,640,360,640,300);forest(t,{pan:60});rect(-200,-200,W+400,H+400,'rgba(0,0,0,.45)');
  beam(-60,640,-.3,1500,.24,.2);creature(t,720,700,1.05,{rise:r,mouth:k(t,90,90.6),tilt:.25*Math.sin(t*3),lh:[-330,-200-r*180],rh:[290,-150-r*200]});rect(-200,660,W+400,200,'#020303')});
shot(90.6,(t,u)=>{rect(-200,-200,W+400,H+400,'#020303');beam(-80,620,-.3,1500,.3,.16);shake(t,u*5);maw(t,.06+k(t,90.8,92.2)*.55,660,350,mix(.8,1.08,k(t,90.6,92.2)))});
shot(92.2,(t,u)=>{const a=k(t,92.3,92.5);shake(t,a*17);faceCU(t,{who:'claire',bg:'#120608',y:490,s:2.3+u*1.2,fear:1,mouth:a,look:[.3,-.6],rim:'rgba(230,70,60,.8)',rimL:'rgba(230,70,60,.45)',sway:Math.sin(t*30)*.4,lh:[-150,40],rh:[150,40],spread:1,lc:0,rc:0})},'f');
shot(92.85,(t,u)=>{rect(-200,-200,W+400,H+400,'#000');shake(t,20);maw(t,1,640,330,mix(1.0,2.6,k(t,92.85,93.25)))});
shot(93.25,(t,u)=>{x.translate(0,-75);forest(t,{pan:200});rect(-200,-200,W+400,H+400,'rgba(0,0,0,.72)');vgrad(-200,620,W+400,300,'#0a0e10','#020202');
  const roll=4.4*(1-Math.exp(-u*2.4)),fly=Math.max(0,1-u*2.6);const fx0=640,fy=646-fly*200;beam(fx0,fy,-1.1+roll,950,.2,.42*(1-k(t,94.55,94.95)));at(fx0,fy,1,-1.1+roll,()=>rect(-52,-11,66,22,'#3a414b'));
  const d=k(t,93.8,94.8);at(mix(380,-160,d),628,1.3,-d*.5,()=>{rect(-44,-34,88,66,'#66201c');rect(-9,-20,18,40,'#e2d5cc');rect(-22,-8,44,16,'#e2d5cc')});
  if(d>0)claws(t,mix(280,-260,d),600,.6,1,.9);rect(-200,-200,W+400,H+400,`rgba(0,0,0,${k(t,94.6,95)})`)});
/* 7 — the silence */
shot(94.98,(t,u)=>{const h=[95.1,95.55,96.0].reduce((s,q)=>s+hit(t,q,10),0);shake(t,h*20);cam(u/1.3,1.05,1.14,640,400);planks('#21150c','#0e0906');desk(t,520,{bare:true});lamp(190,350,t,1+h*.3);
  at(720,440,1.7,-.05,()=>radioProp(t,env(t),'CLAIRE'));const up=[95.1,95.55,96.0].reduce((s,q)=>Math.max(s,clamp(1-Math.abs(t-q)*5)),0);
  const fy=mix(250,500,up);limb(180,fy-260,430,fy,120,80,'#1b2420');ell(455,fy+8,66,56,'#5a3a2a');for(let i=0;i<4;i++)ell(500,fy-24+i*24,20,13,'#6b4632')});
shot(96.25,(t,u)=>{const m=talk('mason',t);shake(t,m*16);faceCU(t,{bg:'#0b0807',back:()=>{planks('#1b110b','#080503');lamp(1100,420,t)},y:490,s:2.3+m*.5,fear:1,mouth:m,tilt:-.1,lh:[-150,90],rh:[64,28],rc:.9,hs:.8,hold:inHand(t,1,'BASE',-.3)})},'f');
shot(97.0,(t,u)=>{cam(u/1.2,1.15,1.3,650,360);radioShot(t,{hand:true})});
shot(98.15,(t,u)=>{cam(u/1.6,1.3,1.45,760,300);deskShot(t,{fear:.9,tilt:.12,look:[.2,.8],rh:[66,45],rc:.9,hold:inHand(t,1,'BASE',-.3),lh:[-80,-30]})});
shot(99.75,(t,u)=>{const s=k(t,99.9,101);cam(u/1.6,1.0,1.14,720,400,760,420);deskShot(t,{y:mix(345,385,s),fear:.4*(1-s),tilt:.28*s,look:[0,1],lh:[mix(-185,-62,s),mix(190,-60,s)],rh:[mix(185,62,s),mix(190,-60,s)],lc:.15,rc:.15,dim:1-.45*s,rec:false})},'x');
shot(101.45,(t,u)=>{shake(t,(t<103.6?Math.abs(noise(t*9))*3:0));cam(u/2.5,1.0,1.18,640,420,620,380);insideDoor(t,{scratch:true})});
shot(103.9,(t,u)=>{cam(u/1.4,1.1,1.25,760,400,800,390);insideDoor(t,{scratch:true,turn:-.3*k(t,104.4,105)});rings(640,330,t,104,1.6)});
shot(105.25,(t,u)=>{const r=k(t,105.3,106.1),b=k(t,106.3,106.6);cam(u/1.6,1.05,1.16,700,380);insideDoor(t,{scratch:true});
  person(t,{x:mix(470,430,b),y:330,s:1.25,fear:.8,look:[1,0],turn:.6,mouth:talk('mason',t),rh:[mix(mix(150,300,r),170,b),mix(300,50,r)+b*120],rc:.2,spread:.8})});
shot(106.75,(t,u)=>{eyesCU(t,.4,.6,{doorway:true})});
/* 8 — the twist */
shot(108.15,(t,u)=>{cam(u/3,1.0,1.3,640,360,650,260);peephole(t)},'x');
shot(111.05,(t,u)=>{const b=k(t,111.2,112.8);cam(u/2.1,1.0,1.18,560,370);insideDoor(t,{scratch:true});
  person(t,{x:mix(520,300,b),y:340,s:1.2,full:true,walk:(t<112.8?-t*6:null),fear:.9,look:[1,0],turn:.5,mouth:talk('mason',t),lh:[-170,160],rh:[190,150],lc:0,rc:0,spread:1})});
shot(113.15,(t,u)=>{cam(u/1.1,1.0,1.3,640,360);planks('#1b110b','#090605');desk(t,600,{bare:true});lamp(1080,460,t,.8);girl(640+noise(t*22)*5*k(t,113.3,114),370,3.3,noise(t*3)*.03);
  for(let i=0;i<4;i++)line([[330+i*6,520+i*40],[420,500+i*38],[452,490+i*36]],'#5a3a2a',30)},'x');
shot(114.2,(t,u)=>{shake(t,3+u*4);cam(u/1,1,1.12);eyesCU(t,.7+.3*k(t,114.2,115),.15,{tear:k(t,114.4,116)})});
shot(115.2,(t,u)=>{const m=talk('mason',t);shake(t,4);faceCU(t,{bg:'#0b0807',back:()=>{planks('#160e09','#070403')},y:490,s:2.2+u*.18,fear:1,mouth:m*.8,look:[.4,0],turn:noise(t*13)*.14,lh:[-150,380],rh:[150,380]})});
shot(116.65,(t,u)=>{rect(-200,-200,W+400,H+400,'#000');const q=k(t,116.7,117.6),open=clamp(env(t)*5);shake(t,3+open*9);
  forest(t,{pan:10});rect(-200,-200,W+400,H+400,`rgba(0,0,0,${.45+.4*q})`);
  person(t,{who:'claire',x:640,y:360,s:1.45,full:true,tilt:.85*(1-q*.2)+noise(t*14)*.1,fear:0,smile:1-q,look:[0,0],rim:'rgba(160,200,230,.5)',lh:[-190-q*70,230-q*190],rh:[190+q*70,230-q*190],spread:1,lc:0,rc:0});
  fade(k(t,117.1,117.7),()=>maw(t,.05+open*.8,640,mix(230,300,q),mix(.3,.85,q)))},'f');
shot(118.6,(t,u)=>{rect(-200,-200,W+400,H+400,'#000');shake(t,8+u*16);maw(t,.55+u*.5+env(t)*.4,640,340,mix(.95,2.4,k(t,118.6,119.7)))},'f');

/* ---------- compositing ---------- */
const off=document.createElement('canvas');off.width=1920;off.height=1080;
const grain=[...Array(4)].map((_,n)=>{const c=document.createElement('canvas');c.width=480;c.height=270;const g=c.getContext('2d'),d=g.createImageData(480,270);
  for(let i=0;i<d.data.length;i+=4){const v=hash(i*.013+n*71)*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}g.putImageData(d,0,0);return c});
function paint(i,t,target){const main=x;x=target;x.setTransform(1.5,0,0,1.5,0,0);x.globalAlpha=1;rect(0,0,W,H,'#000');
  x.save();x.translate(noise(t*1.7)*3,noise(t*1.3+9)*2.4);S[i][1](t,t-S[i][0]);x.restore();x=main}
function draw(t){
  let i=S.length-1;while(S[i][0]>t)i--;
  const [t0,,tr]=S[i],u=t-t0,main=cv.getContext('2d');x=main;
  paint(i,t,main);x.setTransform(1.5,0,0,1.5,0,0);
  if(tr==='x'&&u<.3){paint(i-1,t,off.getContext('2d'));x.setTransform(1,0,0,1,0,0);x.globalAlpha=1-u/.3;x.drawImage(off,0,0);x.globalAlpha=1;x.setTransform(1.5,0,0,1.5,0,0)}
  if(tr==='f'&&u<.14)rect(0,0,W,H,`rgba(235,225,215,${.55*(1-u/.14)})`);
  const bars=(t>97&&t<98.2)||(t>99.6&&t<100.4);
  if(bars)for(let j=0;j<80;j++)rect(0,hash(j+Math.floor(t*24))*H,W,1+hash(j)*3,`rgba(200,220,230,${hash(j*3+Math.floor(t*24))*.17})`);
  const v=x.createRadialGradient(640,360,260,640,360,830);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.8)');rect(0,0,W,H,v);
  x.globalAlpha=.05;x.globalCompositeOperation='overlay';x.drawImage(grain[Math.floor(t*24)%4],0,0,W,H);x.globalCompositeOperation='source-over';x.globalAlpha=1;
  rect(0,0,W,52,'#000');rect(0,H-52,W,52,'#000');
  const ti=k(t,.2,.7)*(1-k(t,1.55,1.9));
  if(ti>0){x.globalAlpha=ti;x.fillStyle='#ece6da';x.textAlign='center';x.font='600 58px Georgia, serif';x.fillText('I T   L E A R N E D   M Y   V O I C E',640,190-ti*6);x.globalAlpha=1}
  const black=Math.max(1-k(t,0,.5),t>=119.7?1:0);if(black>0)rect(0,0,W,H,`rgba(0,0,0,${black})`);
}
window.render=t=>{draw(t);return cv.toDataURL('image/jpeg',.93)};
draw(3.5);
