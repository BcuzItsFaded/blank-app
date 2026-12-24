/* Locations and props. pj() projects world metres (X right, Y up, Z away) to the stage. */
let CY=3.2,HZ=230;const FL=700;
const pj=(X,Y,Z)=>[640+FL*X/Z,HZ-FL*(Y-CY)/Z];
const quad=(a,b,c,d,col)=>{x.fillStyle=col;x.beginPath();[a,b,c,d].forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();x.fill()};
const seg3=(a,b,col,w)=>{const p=pj(...a),q=pj(...b);x.strokeStyle=col;x.lineWidth=w;x.beginPath();x.moveTo(p[0],p[1]);x.lineTo(q[0],q[1]);x.stroke()};
function cam(u,z0,z1,x0,y0,x1,y1){u=clamp(u);const e=u*u*(3-2*u),z=mix(z0,z1,e);x.translate(640,360);x.scale(z,z);x.translate(-mix(x0??640,x1??x0??640,e),-mix(y0??360,y1??y0??360,e))}
const shake=(t,a)=>{if(a>0)x.translate(noise(t*43)*a,noise(t*37+5)*a)};
const hit=(t,t0,d=9)=>t<t0?0:Math.exp(-(t-t0)*d);
const flick=t=>{const n=hash(Math.floor(t*13));return(n>.93?.55:1)*(.97+noise(t*8)*.03)};
const black=c=>rect(-400,-400,W+800,H+800,c||'#000');
/* everything outside a pool of torchlight goes dark */
function torch(px,py,r,al=.96,rgb='2,6,9'){const g=x.createRadialGradient(px,py,r*.15,px,py,r);g.addColorStop(0,`rgba(${rgb},0)`);g.addColorStop(.55,`rgba(${rgb},${al*.35})`);g.addColorStop(1,`rgba(${rgb},${al})`);rect(-600,-600,W+1200,H+1200,g);glow(px,py,r*.8,'235,240,200',.1)}
/* light net on a floor at height Y */
function caustics(t,Y,X0,X1,Z0,Z1,al,rgb='190,255,250'){x.save();x.globalCompositeOperation='screen';
  for(let f=0;f<2;f++)for(let i=0;i<(f?15:12);i++){x.beginPath();for(let j=0;j<=22;j++){const v=j/22;let X,Z;
    if(f){Z=mix(Z0,Z1,((i+.5)/15)**1.5);X=mix(X0,X1,v);Z+=Math.sin(X*1.9+t*1.3+i)*.45+Math.sin(X*3.7-t*1.7+i*2)*.22}else{X=mix(X0,X1,(i+.5)/12);Z=mix(Z0,Z1,v*v);X+=Math.sin(Z*1.5+t*1.2+i*1.7)*.4+Math.sin(Z*2.9-t*1.5+i)*.2}
    const p=pj(X,Y,Math.max(Z0*.9,Z));j?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])}
    x.strokeStyle=`rgba(${rgb},${al*(.5+.5*Math.sin(t*2+i*1.3+f))})`;x.lineWidth=3.4;x.stroke()}
  x.restore()}
const PX=5,Z0=5,Z1=24,floorY=Z=>Z<15?-3.7:mix(-3.7,-1.3,(Z-15)/9);

/* ---------- the public pool ---------- */
function pool(t,o={}){
  const lv=o.level??1,L=(o.light??1)*flick(t);CY=o.cy??3.2;HZ=o.hz??230;
  black('#0b1a20');
  quad(pj(-11,6,26),pj(11,6,26),pj(11,0,26),pj(-11,0,26),'#2b5560');quad(pj(-11,1.6,26),pj(11,1.6,26),pj(11,0,26),pj(-11,0,26),'#1c6b78');
  for(let i=-10;i<11;i++)seg3([i,0,26],[i,1.6,26],'rgba(10,40,50,.5)',1);
  for(let i=-3;i<3;i++){const a=pj(i*3+.5,5.2,26),b=pj(i*3+2.6,2.6,26);vgrad(a[0],a[1],b[0]-a[0],b[1]-a[1],'#0a1626','#132a3d');x.strokeStyle='#0d2229';x.lineWidth=4;x.strokeRect(a[0],a[1],b[0]-a[0],b[1]-a[1])}
  for(const d of[-1,1]){quad(pj(d*11,6,4),pj(d*11,6,26),pj(d*11,0,26),pj(d*11,0,4),d>0?'#1a3d47':'#16353f');quad(pj(d*11,1.6,4),pj(d*11,1.6,26),pj(d*11,0,26),pj(d*11,0,4),'#144e59')}
  quad(pj(-11,6,3.4),pj(11,6,3.4),pj(11,6,26),pj(-11,6,26),'#0f262d');
  for(const X of[-5,0,5])for(let Z=6;Z<25;Z+=5){const on=L*(hash(X+Z*3)>.86?(hash(Math.floor(t*9)+Z)>.5?1:.25):1);const a=pj(X-.4,5.95,Z),b=pj(X+.4,5.95,Z),c=pj(X+.4,5.95,Z+3),d=pj(X-.4,5.95,Z+3);quad(a,b,c,d,`rgba(225,250,240,${on})`);glow((a[0]+c[0])/2,(a[1]+c[1])/2,2400/Z,'180,240,235',.16*on)}
  quad(pj(-11,0,3.2),pj(11,0,3.2),pj(11,0,26),pj(-11,0,26),'#8fb0ac');
  for(let i=-11;i<=11;i++)seg3([i,0,3.2],[i,0,26],'rgba(40,80,85,.4)',1.4);for(let Z=4;Z<26;Z+=1)seg3([-11,0,Z],[11,0,Z],'rgba(40,80,85,.4)',1.4);
  for(let i=0;i<7;i++){const p=pj([-8,7,-6.5,8.5,6.2,-7.4,-9][i],0,6+i*2.4);ell(p[0],p[1],900/(6+i*2.4),120/(6+i*2.4),'rgba(210,245,245,.16)')}
  // cavity
  x.save();x.beginPath();[pj(-PX,0,Z0),pj(PX,0,Z0),pj(PX,0,Z1),pj(-PX,0,Z1)].forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();x.clip();
  black('#0c3a48');quad(pj(-PX,0,Z1),pj(PX,0,Z1),pj(PX,-1.3,Z1),pj(-PX,-1.3,Z1),'#a5d2d0');
  for(const d of[-1,1]){quad(pj(d*PX,0,Z0),pj(d*PX,0,Z1),pj(d*PX,-1.3,Z1),pj(d*PX,-3.7,Z0),d>0?'#8fc3c4':'#79adb0');for(let i=1;i<8;i++)seg3([d*PX,-i*.5,Z0],[d*PX,-i*.18,Z1],'rgba(20,80,95,.35)',1.3)}
  quad(pj(-PX,-3.7,4),pj(PX,-3.7,4),pj(PX,-3.7,15),pj(-PX,-3.7,15),'#a9d8d6');quad(pj(-PX,-3.7,15),pj(PX,-3.7,15),pj(PX,-1.3,Z1),pj(-PX,-1.3,Z1),'#bfe4df');
  for(let i=-10;i<=10;i++){seg3([i/2,-3.7,4],[i/2,-3.7,15],'rgba(20,90,105,.4)',1.2);seg3([i/2,-3.7,15],[i/2,-1.3,Z1],'rgba(20,90,105,.3)',1)}
  for(let Z=5;Z<Z1;Z+=.6)seg3([-PX,floorY(Z),Z],[PX,floorY(Z),Z],'rgba(20,90,105,.34)',1.1);
  for(const X of[-2.5,0,2.5]){quad(pj(X-.14,-3.69,4),pj(X+.14,-3.69,4),pj(X+.14,-3.69,15),pj(X-.14,-3.69,15),'#1b3f55');quad(pj(X-.14,-3.69,15),pj(X+.14,-3.69,15),pj(X+.14,-1.29,Z1),pj(X-.14,-1.29,Z1),'#1b3f55')}
  if(o.floor)o.floor();
  if(lv>.02){caustics(t,-3.6,-PX,PX,6,15,.32*L*lv);
    const Y=mix(-3.7,-.14,lv);if(o.under)o.under();
    const zf=lv>.75?Z1:mix(15,Z1,clamp((lv-.05)/.7));
    const g=x.createLinearGradient(0,pj(0,Y,zf)[1],0,H);g.addColorStop(0,`rgba(70,190,200,${.5*L})`);g.addColorStop(1,`rgba(6,92,120,${.62})`);x.fillStyle=g;x.beginPath();[pj(-PX,Y,4),pj(PX,Y,4),pj(PX,Y,zf),pj(-PX,Y,zf)].forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.fill();
    const ch=o.chop??1;for(let i=0;i<150;i++){const Z=5+19*hash(i)**1.4,X=-PX+hash(i*3)*10+Math.sin(t*.8+i)*.25,p=pj(X,Y,Math.min(Z,zf)),w=(30+hash(i*7)*110)*7/Z,a=(.5+.5*Math.sin(t*(1.6+hash(i))*ch+i*2))**3;ell(p[0],p[1]+Math.sin(t*2+i)*2*ch,w,2.6*7/Z,`rgba(225,255,250,${.42*a*L})`)}
    for(const X of[-5,0,5])for(let i=0;i<9;i++){const p=pj(X*.55,Y,7+i*1.7);ell(p[0]+Math.sin(t*2+i*1.6)*9,p[1],240/(7+i*1.7),6,`rgba(235,255,250,${.17*L})`)}
    if(lv>.85)for(const X of[-1.7,1.7]){for(let Z=5.2;Z<Z1;Z+=.42){const p=pj(X,Y+.05+Math.sin(t*1.6+Z)*.03,Z);ell(p[0],p[1],62/Z,40/Z,Math.floor(Z/.42)%4<2?'#d64a38':'#efe9dd')}}}
  x.restore();
  for(const [a,b] of[[[-PX,0,Z0],[-PX,0,Z1]],[[PX,0,Z0],[PX,0,Z1]],[[-PX,0,Z1],[PX,0,Z1]],[[-PX,0,Z0],[PX,0,Z0]]])seg3(a,b,'#e6f2ee',7);
  // chair, signs, clock
  const c=pj(7.2,0,12),k2=FL/12;at(c[0],c[1],k2/58,0,()=>{for(const d of[-1,1]){line([[d*34,0],[d*22,-130]],'#dfe6e2',7);line([[d*30,-40],[-d*26,-90]],'#aebcb9',4)}rect(-32,-140,64,10,'#c23b30');rect(-32,-196,9,60,'#c23b30');rect(-32,-196,56,8,'#c23b30')});
  at(...pj(-8.2,3.4,25.8),.62,0,()=>{rect(-62,-26,124,52,'#e9e4d6');x.fillStyle='#b0241c';x.font='700 22px Arial';x.textAlign='center';x.fillText('DEEP END',0,-2);x.fillText('12 FT',0,20)});
  at(...pj(8.6,3.7,25.8),.6,0,()=>{ell(0,0,32,32,'#e9e4d6');line([[0,0],[-6,-22]],'#1a2226',4);line([[0,0],[14,-8]],'#1a2226',4)});
  if(o.after)o.after();
  rect(-400,-400,W+800,H+800,`rgba(2,14,22,${.24+.5*(1-L)})`)}

/* ---------- underwater ---------- */
function deep(t,o={}){CY=1.5;HZ=o.hz??320;
  vgrad(-400,-400,W+800,H+800,'#2f9bb0','#0a3f5a');
  quad(pj(-14,5,16),pj(14,5,16),pj(14,0,16),pj(-14,0,16),'rgba(120,205,205,.35)');for(let i=-13;i<14;i++)seg3([i,0,16],[i,5,16],'rgba(8,60,80,.3)',1);for(let i=1;i<5;i++)seg3([-14,i,16],[14,i,16],'rgba(8,60,80,.3)',1);
  const g=x.createLinearGradient(0,HZ+60,0,H);g.addColorStop(0,'#4aa3ae');g.addColorStop(1,'#1f7288');quad(pj(-16,0,1.6),pj(16,0,1.6),pj(16,0,16),pj(-16,0,16),g);
  for(let i=-26;i<=26;i++)seg3([i*.5,0,1.6],[i*.5,0,16],'rgba(6,58,78,.42)',1.6);for(let i=0;i<34;i++){const Z=2+i*.5*(1+i*.01);if(Z<16)seg3([-14,0,Z],[14,0,Z],'rgba(6,58,78,.42)',1.6)}
  quad(pj(-.3,0,1.6),pj(.3,0,1.6),pj(.3,0,16),pj(-.3,0,16),'rgba(10,38,60,.55)');
  caustics(t,.01,-9,9,2,15,.4);
  if(o.surface!==false){for(let i=0;i<46;i++){const a=hash(i)*1500-110+Math.sin(t*.9+i)*30,b=(hash(i*3)**2)*110-24;ell(a,b,30+hash(i*5)*90,4+hash(i*7)*6,`rgba(225,255,250,${.1+.22*Math.sin(t*1.7+i)**2})`)}
    x.save();x.globalCompositeOperation='screen';for(let i=0;i<8;i++){const a=i*180-60+Math.sin(t*.4+i*2)*50,w=34+hash(i)*60;const gg=x.createLinearGradient(0,0,0,560);gg.addColorStop(0,`rgba(170,250,245,${.16+.08*Math.sin(t+i)})`);gg.addColorStop(1,'rgba(170,250,245,0)');x.fillStyle=gg;x.beginPath();x.moveTo(a,-60);x.lineTo(a+w,-60);x.lineTo(a+w*2.2-130,590);x.lineTo(a-w-130,590);x.fill()}x.restore()}
  for(let i=0;i<60;i++){const a=(hash(i)*W+t*9*hash(i*2))%W,b=(hash(i*5)*H+Math.sin(t*.5+i)*16);ell(a,b,1.7,1.7,'rgba(220,255,250,.3)')}}
function bubs(t,n,a,b,w,h,seed=0,al=.6){for(let i=0;i<n;i++){const u=(t*(.45+hash(i+seed)*.5)+hash(i*3+seed))%1,r=2+hash(i*7+seed)*8,px=a+(hash(i*5+seed)-.5)*w+Math.sin(t*5+i)*7,py=b-u*h;x.strokeStyle=`rgba(230,255,255,${al*(1-u)})`;x.lineWidth=1.8;x.beginPath();x.arc(px,py,r,0,TAU);x.stroke();ell(px-r*.3,py-r*.3,r*.25,r*.25,`rgba(255,255,255,${al*(1-u)})`)}}
const tint=(al,c='8,70,96')=>rect(-400,-400,W+800,H+800,`rgba(${c},${al})`);
/* tiles seen straight on; f(i,j) may nudge one: {dx,dy,rot,gone} */
function tiles(t,n,f,base='#9fd3d2'){const s=W/n;for(let j=-1;j<=Math.ceil(H/s);j++)for(let i=-1;i<=n;i++){const q=f?f(i,j)||{}:{};if(q.gone)continue;const h2=hash(i*31+j*17);
  at(i*s+s/2+(q.dx||0),j*s+s/2+(q.dy||0),q.s||1,q.rot||0,()=>{rect(-s/2+3,-s/2+3,s-6,s-6,base);rect(-s/2+3,-s/2+3,s-6,s-6,`rgba(${h2>.5?'255,255,255':'0,50,70'},${.04+h2*.07})`);rect(-s/2+3,-s/2+3,s-6,5,'rgba(255,255,255,.28)');rect(-s/2+3,s/2-9,s-6,6,'rgba(0,50,60,.28)')})}}
function muddy(a,b,s,rot,al){fade(al,()=>at(a,b,s,rot,()=>{const c='#4a3520';ell(0,20,46,42,c);ell(-16,40,28,22,c);[[-40,-14,-56,-62],[-15,-24,-20,-88],[12,-24,14,-86],[36,-12,46,-62],[46,24,88,2]].forEach(([p,q,r,v])=>{limb(p,q,r,v,20,17,c);ell(r,v,11,13,c)});
  for(let i=0;i<14;i++)ell((hash(i*3+1)-.5)*150,(hash(i*7)-.5)*190,2+hash(i)*5,2+hash(i*2)*5,'rgba(74,53,32,.55)');for(let i=0;i<9;i++)path(`M${-34+i*8} ${-4+i*3}q16 ${10} 34 -4`,null,'rgba(150,120,80,.35)',2)}))}

/* ---------- equipment room ---------- */
function plant(t,o={}){const sw=Math.sin(t*1.3)*.05+(o.jolt||0)*Math.sin(t*14)*.3;vgrad(-400,-400,W+800,H+800,'#1d2a26','#0b100f');for(let i=-3;i<24;i++)for(let j=-3;j<14;j++)if(hash(i*7+j*13)>.55)rect(i*64+(j%2)*32,j*62,60,58,`rgba(${hash(i+j)*30+20},${hash(j)*20+38},36,.35)`);
  for(const [y,w,c] of[[70,34,'#3f5a4c'],[126,20,'#6a4230'],[560,26,'#334b52']]){rect(-400,y,W+800,w,c);rect(-400,y+3,W+800,w*.2,'rgba(255,255,255,.13)');for(let i=0;i<8;i++)rect(i*200-60,y-5,18,w+10,c)}
  rect(1010,-200,44,1100,'#3f5a4c');rect(1016,-200,8,1100,'rgba(255,255,255,.12)');
  for(const [a,b] of[[980,320],[1086,380]]){ell(a,b,34,34,'#1a1f1e');ell(a,b,27,27,'#d8d0b4');const q=2.4+noise(t*3+a)*.5+(o.jolt||0)*2;line([[a,b],[a+Math.cos(q)*21,b+Math.sin(q)*21]],'#a02018',3)}
  at(1160,200,1,t*.2,()=>{x.strokeStyle='#8a2a20';x.lineWidth=10;x.beginPath();x.arc(0,0,42,0,TAU);x.stroke();for(let i=0;i<4;i++)line([[0,0],[Math.cos(i*1.57)*40,Math.sin(i*1.57)*40]],'#8a2a20',7)});
  rect(110,220,190,460,'#46525a');for(let i=0;i<4;i++){rect(120,232+i*110,170,100,'#54626b');rect(180,272+i*110,50,10,'#1b2226')}
  for(let i=0;i<14;i++){const u=(t*.3+i/14)%1;glow(1035+noise(i+t)*30,120-u*140,30+u*60,'200,220,215',.05*(1-u))}
  at(640,-20,1,sw,()=>{line([[0,-200],[0,150]],'#0c1010',4);path('M-34 176L-18 146L18 146L34 176Z','#23302e');ell(0,180,13,16,'#fff2c0');glow(0,184,560,'255,225,150',.3*flick(t));glow(0,184,90,'255,240,190',.7)})}

/* ---------- the pool below ---------- */
const DUCK=(t,a,b,s,f)=>at(a,b+Math.sin(t*1.1+a)*3,s,Math.sin(t*.7+a)*.07,()=>{x.scale(f||1,1);ell(0,0,66,20,'#a88b35');ell(0,-5,40,9,'#0a1214');path('M34 -8C36 -44 40 -66 62 -68C86 -68 90 -44 74 -34C64 -28 62 -14 60 -4Z','#a88b35');path('M82 -54L104 -48L82 -42Z','#a3512a');ell(68,-54,4,5,'#0a0a08');for(let i=0;i<5;i++)ell(-46+i*18,2,6,5,'rgba(40,46,24,.5)')});
const BALL=(t,a,b,r)=>at(a,b+Math.sin(t*1.3+a)*3,1,Math.sin(t*.5)*.3,()=>{ell(0,0,r,r,'#8d8a78');for(let i=0;i<3;i++)path(`M0 ${-r}C${(i-1)*r*1.3-r*.4} ${-r*.4} ${(i-1)*r*1.3-r*.4} ${r*.4} 0 ${r}C${(i-1)*r*1.3+r*.3} ${r*.4} ${(i-1)*r*1.3+r*.3} ${-r*.4} 0 ${-r}Z`,['#7a3228','#3a5a68','#8f7a30'][i]);ell(-r*.3,-r*.35,r*.24,r*.18,'rgba(255,255,255,.25)')});
function below(t,o={}){CY=o.cy??2.3;HZ=o.hz??270;black('#04090b');
  quad(pj(-13,5.5,24),pj(13,5.5,24),pj(13,0,24),pj(-13,0,24),'#22343a');quad(pj(-13,1.8,24),pj(13,1.8,24),pj(13,0,24),pj(-13,0,24),'#2f5148');
  for(const d of[-1,1])quad(pj(d*13,5.5,3),pj(d*13,5.5,24),pj(d*13,0,24),pj(d*13,0,3),d>0?'#182a2e':'#132327');
  quad(pj(-13,5.5,3),pj(13,5.5,3),pj(13,5.5,24),pj(-13,5.5,24),'#0b1518');for(let i=0;i<26;i++){const p=pj(-12+hash(i)*24,5.5,6+hash(i*3)*17);path(`M${p[0]} ${p[1]}l${(hash(i*5)-.5)*20} ${16+hash(i*7)*36}l${12} ${-30}Z`,'#0e1a1d')}
  for(const X of[-9,9])for(const Z of[8,13,18]){const a=pj(X-.4,5.5,Z),b=pj(X+.4,0,Z);rect(a[0],a[1],b[0]-a[0],b[1]-a[1],'#2c4045');path(`M${a[0]+4} ${a[1]+40}l${18} 34l-12 40l16 50`,null,'#0a1315',3)}
  at(...pj(-4.6,3.4,23.9),.8,-.05,()=>{rect(-88,-32,176,64,'#6d6a52');x.fillStyle='#2c2a1c';x.textAlign='center';x.font='700 19px Arial';x.fillText('LEARN TO SWIM',0,-4);x.font='600 16px Arial';x.fillText('SUMMER 1978',0,20)});
  quad(pj(-13,0,2.6),pj(13,0,2.6),pj(13,0,24),pj(-13,0,24),'#41564f');for(let i=-13;i<=13;i++)seg3([i,0,2.6],[i,0,24],'rgba(5,15,16,.55)',1.6);for(let Z=3;Z<24;Z+=1)seg3([-13,0,Z],[13,0,Z],'rgba(5,15,16,.55)',1.6);
  for(let i=0;i<40;i++){const p=pj(-12+hash(i*3)*24,0,4+hash(i)*19);ell(p[0],p[1],240*hash(i*5)/8,20*hash(i*7)/4,'rgba(8,18,14,.4)')}
  // black water
  const w=[pj(-PX,0,Z0),pj(PX,0,Z0),pj(PX,0,19),pj(-PX,0,19)];quad(...w,'#010405');x.save();x.beginPath();w.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();x.clip();
  if(o.mirror){x.save();x.globalAlpha=.24;o.mirror();x.restore()}
  const st=o.stir||0;for(let i=0;i<60;i++){const Z=5.4+13*hash(i)**1.3,p=pj(-PX+hash(i*3)*10,0,Z),a=(.5+.5*Math.sin(t*(.6+st*2)+i*2))**4;ell(p[0],p[1],(40+hash(i)*150)*6/Z,(1.4+st*3)*6/Z,`rgba(150,195,195,${(.07+st*.22)*a})`)}
  if(o.water)o.water();x.restore();
  for(let i=0;i<4;i++)x.beginPath();seg3([-PX,0,Z0],[-PX,0,19],'#7a8d80',6);seg3([PX,0,Z0],[PX,0,19],'#7a8d80',6);seg3([-PX,0,19],[PX,0,19],'#7a8d80',4);
  if(o.shaft!==false){const a=640+(o.shaftX||0);x.save();x.globalCompositeOperation='screen';const g=x.createLinearGradient(0,-60,0,560);g.addColorStop(0,'rgba(150,225,225,.5)');g.addColorStop(1,'rgba(150,225,225,0)');x.fillStyle=g;x.beginPath();x.moveTo(a-60,-80);x.lineTo(a+60,-80);x.lineTo(a+190,580);x.lineTo(a-190,580);x.fill();x.restore();motes(t,40,a-130,20,260,480,'200,245,240')}
  if(o.after)o.after()}
const EDGE=[[-6,16,1],[-6.1,12.5,2],[-6,9.6,3],[-4.2,19.8,4],[-2.4,19.9,5],[-.6,19.8,6],[1.3,19.9,7],[3.1,19.8,8],[6,15.4,9],[6.1,11,10]];
function children(t,f){EDGE.map(e=>e).sort((a,b)=>b[1]-a[1]).forEach(([X,Z,i])=>{const p=pj(X,0,Z);kid(t,Object.assign({i,x:p[0],y:p[1],s:FL/Z*1.5/430},f?f(i,X,Z):{}))})}
