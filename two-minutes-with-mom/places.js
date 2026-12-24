/* Sets and props, all on the 720x1280 vertical stage. */
const ALL=c=>rect(-1400,-1400,W+2800,H+2800,c);
function cam(u,z0,z1,x0,y0,x1,y1){u=clamp(u);const e=u*u*(3-2*u),z=mix(z0,z1,e);x.translate(360,640);x.scale(z,z);x.translate(-mix(x0??360,x1??x0??360,e),-mix(y0??640,y1??y0??640,e))}
const shake=(t,a)=>{if(a>0)x.translate(noise(t*43)*a,noise(t*37+5)*a)};
/* soft-focus backdrops are drawn once, blurred, and reused */
const soft={};
function backdrop(key,fn,blur=9){if(!soft[key]){const mk=()=>{const c=document.createElement('canvas');c.width=1080;c.height=1920;return c},a=mk(),b=mk(),keep=x;x=a.getContext('2d');x.setTransform(1.5,0,0,1.5,0,0);fn();x=keep;const g=b.getContext('2d');g.filter=`blur(${blur}px)`;g.drawImage(a,-30,-50,1140,2020);soft[key]=b}x.drawImage(soft[key],-45,-80,W+90,H+160)}
/* fingers lift a chain by point (px,py); the pendant hangs below. side: 1 = hand enters from the right */
function dangle(t,px,py,side,sleeve,skin,neck){const w=Math.sin(t*2.6+side)*7;if(neck)line([[neck[0],neck[1]],[px,py],[neck[2],neck[1]]],'#eef3f7',5);line([[px,py],[px+w,py+100]],'#eef3f7',5);pendant(px+w,py+176,2.2,-w*.012);glow(px+w-14,py+156,120,'255,255,255',.35+.25*Math.sin(t*5));limb(px+side*420,py+430,px+side*150,py+46,150,88,sleeve);hand(px+side*140,py+40,side>0?-2.86:-.28,2.2,skin,.6,.12)}
/* countdown on the wrist device: 2:00 on arrival, 0:00 as she vanishes */
const left=t=>clamp((110.4-t)/95.4,0,1)*120,clock=t=>{const s=Math.ceil(left(t)-.001);return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`};
const txt=(s,a,b,size,c,f='600',fam='"DejaVu Sans Mono",monospace',al='center')=>{x.fillStyle=c;x.textAlign=al;x.font=`${f} ${size}px ${fam}`;x.fillText(s,a,b)};

/* ---------- 2056: the facility ---------- */
function ring(t,a,b,r,p){const c='130,215,255';glow(a,b,r*2.1,c,.12+.4*p);
  if(p>0){const g=x.createRadialGradient(a,b,0,a,b,r*.86);g.addColorStop(0,`rgba(255,255,255,${p})`);g.addColorStop(.5,`rgba(170,230,255,${p*.75})`);g.addColorStop(1,`rgba(40,120,210,${p*.35})`);ell(a,b,r*.86,r*.86,g);
    for(let i=0;i<9;i++){x.strokeStyle=`rgba(225,246,255,${p*.5})`;x.lineWidth=3;x.beginPath();const R=r*(.12+((i/9+t*.55)%1)*.72);x.ellipse(a,b,R,R*(.82+.18*Math.sin(t*2+i)),t*1.3+i,0,TAU*.72);x.stroke()}}
  for(const [q,w,col] of[[1,.13,'#33465e'],[1.17,.09,'#22324a']]){x.strokeStyle=col;x.lineWidth=r*w;x.beginPath();x.arc(a,b,r*q,0,TAU);x.stroke()}
  for(let i=0;i<24;i++){const an=i/24*TAU+t*(.25+p*2.4),on=.25+.75*Math.max(p,(Math.sin(t*3-i*.5)+1)/2*.5);ell(a+Math.cos(an)*r,b+Math.sin(an)*r,r*.03,r*.03,`rgba(160,232,255,${on})`)}
  for(let i=0;i<8;i++){const an=i/8*TAU-t*(.12+p*1.3);at(a+Math.cos(an)*r*1.17,b+Math.sin(an)*r*1.17,r/300,an,()=>{rect(-20,-30,40,60,'#4a627e');rect(-12,-20,24,8,`rgba(130,225,255,${.4+.6*p})`)})}}
function lab(t,o={}){const p=o.p||0;vgrad(-600,-300,W+1200,1300,'#0a1426','#16294a');for(let i=0;i<9;i++){const a=-160+i*130;rect(a,-200,116,1110,i%2?'#12223d':'#0f1d35');rect(a+8,60,100,3,'rgba(120,200,255,.16)');rect(a+50,120+hash(i)*300,16,90,`rgba(110,205,255,${.14+.1*Math.sin(t*2+i)})`)}
  for(const a of[90,630]){vgrad(a-26,-200,52,1110,'#22385a','#1a2c49');rect(a-3,-200,6,1110,`rgba(140,220,255,${.4+.3*p})`)}
  vgrad(-600,905,W+1200,900,'#1d3557','#070d1a');for(let i=-9;i<20;i++)line([[360+(i-5)*46,905],[360+(i-5)*300,1500]],'rgba(120,200,255,.1)',2);for(let i=0;i<7;i++)line([[-600,905+i*i*13],[1400,905+i*i*13]],'rgba(120,200,255,.09)',2);
  ell(360,985,330,58,'#0f1c33');ell(360,968,320,52,'#2b4466');ell(360,962,286,42,'#1b2f4d');ell(360,962,250,34,`rgba(130,215,255,${.16+.5*p})`);
  if(o.ring!==false)ring(t,360,560,270,p);
  for(const [a,s] of[[-60,1],[700,-1]])at(a,1000,1,0,()=>{rect(-60,-170,140,330,'#1b2c48');path('M-66 -170L86 -170L70 -222L-50 -222Z','#2b4466');for(let i=0;i<8;i++)rect(-44+(i%4)*28,-206+Math.floor(i/4)*17,18,9,hash(Math.floor(t*3)+i)>.4?'#7fe0ff':'#28507a')});
  for(let i=0;i<16;i++){const u=(t*(.05+p*.25)+hash(i))%1;glow(hash(i*3)*720,1000-u*900,20+hash(i)*30,'150,220,255',.2*Math.sin(u*Math.PI))}}
const labSoft=(p=.15)=>backdrop('lab'+p,()=>{x.save();cam(0,1.3,1.3,400,560);lab(3,{p});x.restore()},12);

/* ---------- 2026: the apartment ---------- */
function apt(t,o={}){const wx=o.shift||0;x.save();x.translate(wx,0);
  vgrad(-900,-300,2500,1230,'#d9a887','#edc79d');for(let i=0;i<62;i++)rect(-900+i*40,-300,2,1230,'rgba(255,240,210,.12)');rect(-900,880,2500,50,'#f4e3c8');rect(-900,926,2500,5,'rgba(90,50,30,.35)');
  vgrad(-900,930,2500,900,'#a9714c','#6a4130');for(let i=0;i<26;i++)line([[-900+i*100,930],[-900+i*100+(i*100-1260)*1.1,1700]],'rgba(60,28,16,.22)',3);
  // window
  rect(196,166,328,452,'#fff4dc');vgrad(214,184,292,416,'#ffd694','#fff1c9');glow(420,300,230,'255,250,220',.9);
  for(let i=0;i<7;i++){const h=90+hash(i*3)*170;rect(214+i*43,600-h,38,h,['#d59a78','#c98b72','#dba986'][i%3]);for(let j=0;j<h/26-1;j++)for(let m=0;m<2;m++)if(hash(i*9+j*4+m)>.45)rect(221+i*43+m*14,612-h+j*26,8,12,'rgba(255,243,205,.75)')}
  rect(354,166,12,452,'#fff4dc');rect(196,384,328,10,'#fff4dc');rect(176,612,368,24,'#fbe9cb');
  at(462,612,1,0,()=>{path('M-26 -44L26 -44L19 0L-19 0Z','#c4694a');for(let i=0;i<7;i++){const a=-1.57+(i-3)*.36+Math.sin(t*.9+i)*.03;path(`M0 -44Q${Math.cos(a)*30} ${-44+Math.sin(a)*34} ${Math.cos(a)*58} ${-44+Math.sin(a)*70}`,null,i%2?'#6f8f5a':'#587a4b',9)}});
  for(const d of[-1,1]){const s=Math.sin(t*.8+d)*7,a=360+d*200;path(`M${a+d*34} 140L${a-d*44} 140C${a-d*28+s} 300 ${a-d*58+s} 480 ${a-d*22+s*1.6} 690L${a+d*44} 690Z`,'rgba(255,248,232,.9)');for(let i=0;i<4;i++)path(`M${a+d*(24-i*18)} 146C${a+d*(26-i*16)+s*.5} 320 ${a+d*(16-i*15)+s} 480 ${a+d*(30-i*13)+s*1.3} 686`,null,'rgba(205,150,104,.35)',4)}rect(110,130,500,12,'#8a5a3e');
  // kitchen, to the left
  rect(-640,170,560,250,'#e9d9bd');for(let i=0;i<4;i++){x.strokeStyle='rgba(120,80,50,.4)';x.lineWidth=4;x.strokeRect(-630+i*138,182,126,226);ell(-520+i*138-(i%2)*96,300,7,7,'#9a6b45')}
  rect(-640,430,560,250,'#f3ead6');for(let i=0;i<14;i++)for(let j=0;j<6;j++)rect(-638+i*40,432+j*41,37,38,'rgba(214,190,150,.32)');
  rect(-650,676,586,26,'#8d6248');rect(-640,702,566,250,'#e2cfae');rect(-640,702,566,14,'rgba(90,50,30,.25)');
  at(-200,826,1,Math.sin(t*46)*.004,()=>{rect(-100,-116,200,238,'#f1efe9');rect(-100,-116,200,38,'#dcd9d0');for(let i=0;i<3;i++)ell(-74+i*26,-97,8,8,'#a9a69c');rect(26,-106,58,18,'#4b6f78');ell(0,24,78,78,'#bfbcb2');ell(0,24,64,64,'#5d7f8c');x.save();x.beginPath();x.arc(0,24,62,0,TAU);x.clip();for(let i=0;i<6;i++){const a=t*4.2+i;ell(Math.cos(a)*34,28+Math.sin(a)*30,26,20,['#e7c86f','#f0ece2','#d98a74','#8fb4c4','#f0ece2','#a7c29a'][i],a)}ell(0,60,70,26,'rgba(220,240,246,.5)');x.restore();ell(-20,-2,20,12,'rgba(255,255,255,.35)',-.6)});
  dishes(t,-440,676,1);
  // fridge edge, clock, shelf, pictures
  at(20,330,1,0,()=>{ell(0,0,44,44,'#8a5a3e');ell(0,0,37,37,'#fff6e4');line([[0,0],[14,-13]],'#4a2c1c',5);line([[0,0],[-6,27]],'#4a2c1c',4);const s=Math.floor(t)*TAU/60;line([[0,0],[Math.sin(s)*30,-Math.cos(s)*30]],'#c4523e',2)});
  for(const [a,b,w,h,c] of[[660,230,120,150,'#8fb0a8'],[820,200,100,130,'#d98a6a'],[806,360,130,96,'#e0bf74']]){rect(a-6,b-6,w+12,h+12,'#fff4e0');rect(a,b,w,h,c);ell(a+w*.5,b+h*.62,w*.26,h*.22,'rgba(255,255,255,.45)');ell(a+w*.68,b+h*.28,w*.1,w*.1,'rgba(255,248,210,.8)')}
  // sofa under the window
  if(o.sofa!==false){path('M96 742Q100 706 140 706L560 706Q600 706 604 742L610 900L90 900Z','#6f8b86');path('M62 800Q62 772 90 772Q118 772 120 800L120 972L62 972Z','#64807b');path('M580 800Q582 772 610 772Q638 772 638 800L638 972L580 972Z','#5b7671');rect(110,846,480,110,'#7d9a94');line([[350,722],[350,950]],'rgba(40,66,62,.35)',5);rect(110,846,480,8,'rgba(255,240,205,.25)');for(const a of[84,602])rect(a,970,16,26,'#6a4130');at(500,786,1,.22,()=>{rect(-48,-44,96,88,'#d9835f');line([[-48,0],[48,0]],'rgba(255,235,205,.45)',5)});path('M130 706Q190 698 214 706L230 846Q180 862 128 850Z','#ecd9a8');for(let i=0;i<4;i++)line([[132,732+i*30],[222,730+i*30]],'rgba(196,140,86,.5)',4)}
  crib(t,890,960,1,o);
  // rug and light
  ell(360,1120,470,92,'rgba(196,110,82,.5)');ell(360,1120,410,74,'rgba(240,208,160,.38)');ell(360,1120,330,54,'rgba(196,110,82,.35)');
  x.save();x.globalCompositeOperation='screen';const g=x.createLinearGradient(300,200,60,1250);g.addColorStop(0,'rgba(255,214,140,.5)');g.addColorStop(1,'rgba(255,190,110,0)');x.fillStyle=g;x.beginPath();x.moveTo(214,184);x.lineTo(506,184);x.lineTo(330,1330);x.lineTo(-240,1330);x.fill();x.restore();x.restore()}
function dishes(t,a,b,s){at(a,b,s,0,()=>{const pl=['#f2ede2','#8fb4c4','#f2ede2','#e2a07e','#f2ede2','#c9d6b8'];for(let i=0;i<6;i++){ell(-70+Math.sin(i*2)*7,-8-i*13,66-i*2,10,pl[i]);ell(-70+Math.sin(i*2)*7,-11-i*13,46,5,'rgba(120,80,50,.22)')}
  path('M20 0L10 -62L84 -62L76 0Z','#d98a74');path('M84 -48q26 4 18 30q-6 10 -22 8',null,'#d98a74',8);ell(47,-62,37,8,'#7a4a36');at(130,-8,1,-.2,()=>{rect(-13,-64,26,64,'rgba(230,244,248,.85)');rect(-13,-34,26,34,'#fbf6ea');path('M-13 -64L-9 -80L9 -80L13 -64Z','#e7c86f');ell(0,-86,6,9,'#d9a98a')});path('M-150 0C-160 -34 -130 -40 -120 -34L-104 0Z','#b9bdb6');line([[60,-64],[96,-112]],'#c9ccc6',6)})}
function crib(t,a,b,s,o={}){at(a,b,s,0,()=>{rect(-168,-60,336,14,'#e8d0a2');path('M-160 -128Q0 -152 160 -128L160 -60L-160 -60Z','#fdf4df');if(o.inCrib)baby(t,-6,-118,.86,-.04,{sleep:1});path('M-160 -100Q0 -112 160 -100L160 -60L-160 -60Z','#f6e7c4');
  for(let i=0;i<11;i++)rect(-160+i*31,-250,11,200,'#fff6e2');for(const y of[-262,-58])rect(-172,y,344,20,'#fff1d4');for(const d of[-1,1]){rect(d*166-10,-290,20,330,'#f0d9ac');ell(d*166,-292,14,14,'#f0d9ac')}
  path('M176 -270C190 -520 120 -560 10 -548',null,'#c9a06c',8);at(10,-540,1,Math.sin(t*.7)*.08,()=>{for(let i=0;i<4;i++){const q=(i-1.5)*46*Math.cos(t*.5+i*.3);line([[0,0],[q,30],[q,76]],'rgba(120,80,50,.6)',2);const c=['#8fb4c4','#e7c86f','#d98a74','#a7c29a'][i];i%2?at(q,92,1,0,()=>path('M0 -18L5 -6L18 -5L8 4L11 17L0 10L-11 17L-8 4L-18 -5L-5 -6Z',c)):ell(q,92,16,16,c)}})})}
const aptSoft=(key='a',sx=360,z=1.35,sy=470,o={})=>backdrop('apt'+key,()=>{x.save();cam(0,z,z,sx,sy);apt(5,o);x.restore()},11);
const sun=(t,al=1)=>{motes(t,34,60,150,600,800,'255,240,200');glow(150,180,640,'255,220,150',.2*al)};
function arrive(t,a,b,h,p){if(p<=0||p>=1)return;const v=Math.sin(p*Math.PI);x.save();x.globalCompositeOperation='screen';glow(a,b,h*1.2,'170,230,255',.7*v);for(let i=0;i<46;i++){const u=(p*1.5+hash(i))%1,q=(hash(i*3)-.5)*h*.75;ell(a+q*(1-u*.3),b+h*.6-u*h*1.3,2+hash(i)*4,3+hash(i*5)*13,`rgba(225,247,255,${v*(1-u)})`)}for(let i=0;i<4;i++){x.strokeStyle=`rgba(190,238,255,${v*.6})`;x.lineWidth=4;x.beginPath();x.ellipse(a,b+h*(.55-((p*1.4+i/4)%1)*1.1),h*.42,h*.09,0,0,TAU);x.stroke()}x.restore()}
/* the diary: old=2056 */
function diary(t,a,b,s,rot,w0,w1){at(a,b,s,rot,()=>{path('M-300 -400L300 -400Q312 -400 312 -388L312 400L-312 400L-312 -388Q-312 -400 -300 -400Z','#6b3d2c');path('M-288 -384L296 -386L298 388L-290 384Z','#efdcb4');vgrad(-288,-384,60,770,'rgba(120,76,36,.35)','rgba(120,76,36,.2)');for(let i=0;i<13;i++)line([[-250,-270+i*52],[272,-271+i*52]],'rgba(110,130,150,.28)',2);line([[-206,-380],[-204,382]],'rgba(190,80,70,.35)',2);
  ell(210,300,52,46,'rgba(150,98,48,.16)');ell(214,302,42,36,'#efdcb4');for(const [p,q] of[[-60,-160],[120,-108]])ell(p,q,17,14,'rgba(120,100,120,.14)');
  const H2='Caveat,cursive';txt('April 17, 2026',-190,-286,44,'#5d4a52','500',H2,'left');['Today was the loneliest','day of my life.'].forEach((q,i)=>txt(q,-190,-182+i*52*1.0,54,'#6c5a62','500',H2,'left'));
  const ln=[['Today, my daughter',w0],['saved me.',w0],["She's going to be",w1],['wonderful.',w1]];ln.forEach(([q,v],i)=>{const u=clamp(v*2-(i%2));if(u<=0)return;x.save();x.beginPath();x.rect(-200,-60+i*78,mix(0,480,u),92);x.clip();txt(q,-190,4+i*78,66,'#1f3f7a','600',H2,'left');x.restore();if(u<1){glow(-190+u*400,-14+i*78,44,'255,226,150',.9)}});
  path('M312 -380L312 392',null,'rgba(60,30,20,.4)',6)})}
