/* The people: Tyler, Mr. Hayes, the eleven children, and the instructor. */
const strands=(t,n,x0,x1,y0,len,col,fl,w=9)=>{for(let i=0;i<n;i++){const u=i/(n-1),a=mix(x0,x1,u),l=len*(.75+hash(i*3)*.4),pts=[];
  for(let j=0;j<=7;j++){const v=j/7;pts.push([a+(u-.5)*v*l*fl*1.25+Math.sin(t*1.5+i*.8+v*3.4)*v*(6+26*fl),y0+(fl?-Math.sin(v*2.2)*l*.38*Math.abs(u-.5)*2:0)+v*l*(1-fl*.38)])}
  line(pts,col,w*(1-hash(i)*.3))}};
const LOOK={
 tyler:{skin:'#c08a68',shade:'#553626',hair:'#2b1a10',shirt:'#a3231f',shirt2:'#8a1c1a',pants:'#1a2438',shorts:true,bare:true,soft:true,seed:0,
  hairFront(t,o,rim){const f=o.float||0,w=o.wet||0;
    path('M-72 -74C-86 -146 -44 -184 4 -182C56 -182 84 -146 72 -72C64 -104 54 -118 40 -124C22 -104 -6 -100 -24 -116C-34 -100 -58 -98 -72 -74Z',this.hair);
    for(let i=0;i<11;i++){const u=i/10,a=mix(-62,62,u),b=-166+Math.abs(u-.5)*46;const s=Math.sin(t*1.7+i)*8*f;
      if(w)line([[a,b+16],[a*.93+3,b+48+hash(i)*16]],this.hair,8);else line([[a,b],[a+(u-.5)*26+10+s*2,b-16-hash(i)*14-f*26]],this.hair,13)}
    path('M4 -182C56 -182 84 -146 72 -72',null,rim,3)},
  skinFx(t,o){if(o.black)for(let i=0;i<9;i++){const a=60-i*9,l=clamp(o.black*1.4-i*.07)*(70+hash(i)*50);path(`M${a} 32q${-10-hash(i)*14} ${-l*.4} ${-4+hash(i*3)*14} ${-l}`,null,'rgba(8,8,14,.85)',5)}},
  chest(t,o,br){path(`M-38 36L0 84L38 36`,null,'#d8d2c6',7);rect(34,120+br,40,12,'#efe9dd');rect(48,106+br,12,40,'#efe9dd');
    path(`M-30 46Q-14 130 0 ${168+br}Q14 130 30 46`,null,'#e8c33c',4);at(Math.sin(t*2)*3,172+br,1,Math.sin(t*2.2)*.12,()=>{ell(0,8,13,11,'#c9ced4');rect(-2,0,24,9,'#c9ced4');ell(0,8,5,5,'#4a5058')});
    if(o.towel)path(`M-104 78C-60 40 60 40 104 78L112 210L74 214L62 96C30 74 -30 74 -62 96L-74 214L-112 210Z`,'#cfd9dc','rgba(90,110,120,.5)',3)}},
 hayes:{skin:'#a98369',shade:'#48362b',hair:'#8f9092',brow:'#a2a3a4',shirt:'#2c3a4a',shirt2:'#354557',pants:'#1c2530',seed:2,
  skinFx(t,o){for(const [a,b,c,d] of[[-44,-52,-34,-44],[44,-52,34,-44],[-34,-44,-24,-42],[34,-44,24,-42],[-30,-120,30,-122],[-26,-108,26,-110],[-24,-26,-32,-4],[24,-26,32,-4]])path(`M${a} ${b}Q${(a+c)/2} ${(b+d)/2+5} ${c} ${d}`,null,'rgba(35,20,14,.42)',2.6);
    if(o.pale){x.fillStyle=`rgba(190,205,205,${.42*o.pale})`;x.fillRect(-90,-180,180,230)}},
  hairFront(t,o,rim){for(const d of[-1,1])path(`M${d*70} -96C${d*78} -74 ${d*76} -50 ${d*66} -34L${d*60} -60Z`,this.hair);
    path('M-24 -20C-14 -34 14 -34 24 -20C34 -14 30 -4 22 -10C10 -20 -10 -20 -22 -10C-30 -4 -34 -14 -24 -20Z','#b4b5b6');
    path('M-72 -104C-78 -176 -36 -192 2 -192C42 -192 80 -174 74 -104C40 -118 -40 -118 -72 -104Z','#24303d');path('M-78 -102C-40 -126 44 -126 84 -104C92 -96 86 -92 76 -94C40 -106 -38 -106 -72 -94C-84 -92 -86 -96 -78 -102Z','#18212b');path('M2 -192C42 -192 80 -174 74 -104',null,rim,3)},
  chest(t,o,br){path('M0 44L0 340',null,'#212c39',4);path('M-40 40L-8 74L0 60L8 74L40 40',null,'#435569',8);rect(-84,120+br,56,48,'#263341');rect(-78,112+br,40,14,'#c9c2ae');x.fillStyle='#22303e';x.font='600 11px sans-serif';x.textAlign='center';x.fillText('HAYES',-58,123+br);
    for(const a of[40,64])line([[a,116+br],[a,142+br]],'#c8a13a',4)}}
};
/* the 1978 instructor, before */
LOOK.coach={...LOOK.tyler,hair:'#4a3520',shirt:'#e6e4d4',shirt2:'#d8d6c6',pants:'#7a2a22',
  chest(t,o,br){path(`M-30 46Q-14 130 0 ${168+br}Q14 130 30 46`,null,'#7a2a22',7);x.fillStyle='#7a1a18';x.textAlign='center';x.font='700 30px "Arial Narrow",Arial';x.fillText('SWIMMING',0,226+br);x.fillText('INSTRUCTOR',0,258+br)}};
/* the children, 1978 */
const KID=[
 {hair:'#1c1512',kind:'long',top:'#e8c22e',girl:1},{hair:'#5a3a1e',kind:'bowl',top:'#a8542c',pants:'#4a4030'},{hair:'#2a1a12',kind:'tails',top:'#4f7a5a',pants:'#39503e'},
 {hair:'#c7a25a',kind:'bowl',top:'#3e5f86',pants:'#5a3f2c'},{hair:'#17100d',kind:'afro',top:'#c98a2e',pants:'#3a4a52'},{hair:'#8a4a22',kind:'tails',top:'#8f3f4a',pants:'#5a2a32'},
 {hair:'#dcdcd4',kind:'cap',top:'#6a7f8a',pants:'#33424c'},{hair:'#3a2618',kind:'bowl',top:'#7a6a3a',pants:'#3f3a24'},{hair:'#20140e',kind:'long',top:'#b06a4a',pants:'#5c3a2a'},
 {hair:'#b0432e',kind:'cap',top:'#4a5f3a',pants:'#2e3b26'},{hair:'#6a4a2a',kind:'long',top:'#5f4f7a',pants:'#33294a'}];
KID.forEach((c,i)=>{Object.assign(c,{skin:'#aab8b2',shade:'#465a5e',iris:'#0b0f12',white:'#cdd8d4',lip:'#3d4a4e',brow:c.kind==='cap'?'#4a3a2a':c.hair,soft:true,bigEyes:1.35,seed:i,
  hairBack(t,o){const f=o.float||0;if(this.kind==='long')strands(t,13,-58,58,-118,f?190:170,this.hair,f,17);
    if(this.kind==='tails')for(const d of[-1,1])at(d*62,-96,1,d*(.25+Math.sin(t*1.6+d)*.08),()=>ell(0,44,19,48,this.hair));
    if(this.kind==='afro')ell(0,-104,92,86,this.hair)},
  skinFx(){for(const d of[-1,1])ell(d*26,-54,21,18,'rgba(30,45,60,.42)');for(let i=0;i<4;i++)path(`M${-60+i*8} ${-20-i*30}q12 8 8 26`,null,'rgba(60,90,110,.3)',2)},
  hairFront(t,o,rim){if(this.kind==='cap'){path('M-72 -84C-80 -160 -40 -182 2 -182C46 -182 82 -160 74 -84C40 -104 -38 -104 -72 -84Z',this.hair);path('M-72 -84C-38 -104 40 -104 74 -84',null,'rgba(0,0,0,.35)',5)}
    else{path('M-72 -58C-88 -150 -42 -184 2 -184C48 -184 88 -148 72 -58C70 -92 66 -104 58 -112C30 -98 -30 -98 -56 -112C-66 -104 -70 -88 -72 -58Z',this.hair);for(let i=0;i<9;i++)line([[-52+i*13,-122],[-50+i*12.6,-100+hash(i)*8]],this.hair,14)}
    path('M2 -184C48 -184 88 -148 72 -58',null,rim,3)}})});
/* (o.x,o.y)=feet; kid units: hip -150, shoulders -272, neck -292 */
function kid(t,o){const c=KID[o.i||0],kn=o.kneel||0,al=o.alpha??1,rim=o.rim||'rgba(170,215,225,.5)';
  fade(al,()=>at(o.x,o.y,o.s||1,o.rot||0,()=>{const dy=kn*78,fl=o.float?Math.sin(t*1.3)*5:0;x.translate(0,dy+fl);
    at(0,-292,.74,0,()=>{if(c.kind==='long'){x.save();x.translate(0,0);c.hairBack(t,o);x.restore()}});
    for(const d of[-1,1]){const col=d>0?c.skin:c.shade;
      if(kn>.5){limb(d*20,-150,d*44,-92,40,32,col);limb(d*44,-92,d*24,-80,30,20,col)}
      else{const w=o.walk!==undefined?Math.sin(o.walk+(d>0?0:Math.PI)):0,j=ik(d*21,-150,d*22+w*6,-4-Math.max(0,w)*20,76,74,-d*.3);limb(d*21,-150,j[0],j[1],36,28,col);limb(j[0],j[1],j[2],j[3],28,17,col);ell(j[2]+d*7,j[3]+2,17,8,col)}
      if(c.pants){const k2=kn>.5?[d*40,-100]:[d*23,-96];limb(d*18,-152,k2[0],k2[1],46,44,c.pants)}}
    const T='M-46 -262C-44 -284 -22 -290 0 -290C22 -290 44 -284 46 -262C42 -220 40 -190 44 -146L-44 -146C-40 -190 -42 -220 -46 -262Z';
    limb(0,-300,0,-280,26,34,c.shade);path(T,c.skin);
    if(c.girl){path('M-38 -262L-26 -288L-14 -288L-16 -262C-6 -254 6 -254 16 -262L14 -288L26 -288L38 -262C40 -220 38 -196 44 -160L60 -122L38 -114L20 -124L0 -112L-20 -124L-38 -114L-60 -122L-44 -160C-38 -196 -40 -220 -38 -262Z',c.top);path('M-43 -166Q0 -152 43 -166',null,'rgba(110,80,0,.45)',4);for(const [a,b] of[[-18,-226],[14,-204],[-6,-184],[22,-236]])ell(a,b,5,5,'rgba(255,250,225,.75)')}
    else{path(T,c.top);if(o.i%3===1)for(const y of[-250,-226,-202,-178])rect(-43,y,86,9,'rgba(240,225,190,.28)');if(o.i%3===2)path('M-46 -262C-44 -284 -22 -290 0 -290L0 -146L-44 -146Z','rgba(0,0,0,.2)')}
    x.save();x.clip(new Path2D(T));const g=x.createLinearGradient(-46,0,46,0);g.addColorStop(0,'rgba(0,10,20,.62)');g.addColorStop(.6,'rgba(0,0,0,.05)');x.fillStyle=g;x.fillRect(-60,-300,120,160);x.restore();
    path('M46 -262C42 -220 40 -190 44 -146',null,rim,3);
    at(0,-292,.74,0,()=>{const hb=c.hairBack;if(c.kind==='long')c.hairBack=()=>{};head(t,{who:'kid',mouth:o.mouth,smile:o.smile,fear:o.fear,turn:o.turn,tilt:o.tilt,look:o.look,float:o.float,noBlink:true,dry:true},c,0,rim,'rgba(90,130,150,.4)');c.hairBack=hb});
    for(const d of[-1,1]){const tg=(d<0?o.lh:o.rh)||[d*(56+(o.float?Math.sin(t*1.1+d)*8+14:0)),-146-(o.float?16:0)],sx=d*42,sy=-262,D=Math.hypot(tg[0]-sx,tg[1]-sy),f=clamp(D/100,.5,1),A=ik(sx,sy,tg[0],tg[1],62*f,60*f,1),B=ik(sx,sy,tg[0],tg[1],62*f,60*f,-1),j=d*A[0]+A[1]*.6>d*B[0]+B[1]*.6?A:B,col=d>0?c.skin:c.shade;
      limb(sx,sy,j[0],j[1],24,19,col);limb(j[0],j[1],j[2],j[3],19,13,col);if(!c.girl)limb(sx,sy,mix(sx,j[0],.5),mix(sy,j[1],.5),32,29,c.top);
      hand(j[2],j[3],Math.atan2(j[3]-j[1],j[2]-j[0]),.4,col,(d<0?o.lc:o.rc)??.2,.4);
      if((d<0?o.lp:o.rp))limb(j[2],j[3],j[2]+(j[2]-j[0])*.0,j[3]+36,7,5,col)}
  }))}
/* Tyler swimming, side view, heading +x */
function swimmer(t,a,b,s,rot,o={}){const c=LOOK.tyler,p=t*(o.speed||9);at(a,b,s,rot,()=>{
  for(const d of[-1,1]){const w=Math.sin(p+(d>0?0:Math.PI)),kx=-190,ky=w*26,fx=-300,fy=w*46-Math.cos(p+(d>0?0:Math.PI))*16;limb(-96,d*4,kx,ky,48,36,d>0?c.skin:c.shade);limb(kx,ky,fx,fy,34,20,d>0?c.skin:c.shade);limb(-90,0,-140,ky*.55,58,52,c.pants);limb(fx,fy,fx-38,fy+w*8,16,9,d>0?c.skin:c.shade)}
  const arm2=(ph,col,sl)=>{let tx,ty;if(o.reach!==undefined){tx=mix(70,185,o.reach);ty=mix(60,o.ry??6,o.reach)+sl*(1-o.reach)*20}else{tx=70+Math.cos(ph)*115;ty=30+Math.sin(ph)*70}const j=ik(44,2,tx,ty,78,76,1);limb(44,2,j[0],j[1],34,26,col);limb(j[0],j[1],j[2],j[3],26,16,col);limb(44,2,mix(44,j[0],.5),mix(2,j[1],.5),44,40,c.shirt2);hand(j[2],j[3],Math.atan2(j[3]-j[1],j[2]-j[0]),.52,col,.1,.4);return j};
  arm2(p*.35+Math.PI,c.shade,-1);
  path(`M62 -34C20 -48 -50 -40 -104 -28C-116 -8 -116 14 -104 28C-50 40 20 44 60 34C76 18 76 -18 62 -34Z`,c.shirt);path('M62 -34C20 -48 -50 -40 -104 -28',null,'rgba(190,240,250,.6)',4);
  at(-20,-4+Math.sin(t*4)*2,1,0,()=>{rect(-13,-5,26,9,'#efe9dd');rect(-4.5,-13,9,26,'#efe9dd')});
  at(100,-8,1,-rot*.45+(o.headRot||0),()=>{limb(-40,4,-10,0,34,34,c.shade);path('M-32 -26C-20 -56 40 -52 48 -14L62 2L49 8L48 22C38 40 4 40 -14 28C-34 14 -38 -8 -32 -26Z',c.skin);
    path('M-38 8C-52 -44 6 -72 46 -36C28 -34 8 -30 2 -6C-10 14 -26 16 -38 8Z',c.hair);for(let i=0;i<8;i++){const q=i/7;line([[-34+q*62,-30-Math.sin(q*3)*22],[-62+q*52+Math.sin(t*3+i)*9,-46-Math.sin(q*3)*28+Math.cos(t*2.4+i)*8]],c.hair,11)}
    ell(32,-10,7,6.4,'#e8e4dc');ell(34,-10,3.2,3.2,'#1a0d06');line([[20,-25],[42,-27]],c.hair,5);ell(46,25,6,3+(o.mouth||0)*5,'#2a0f0c')});
  o.tip=arm2(p*.35,c.skin,1)})}
/* the instructor: (a,b) = where it meets the water */
function instructor(t,a,b,s,o={}){const r=o.rise??1,m=o.mouth??.3,sk='#4d6158',sd='#1b2826',rim='rgba(170,215,215,.5)',sw=Math.sin(t*.9)*.03;
  x.save();x.beginPath();x.rect(-400,-900,2200,b+900);x.clip();
  at(a,b+(1-r)*640*s,s,sw,()=>{const br=Math.sin(t*1.7)*7;
    for(const d of[-1,1]){const tg=(d<0?o.lh:o.rh)||[d*(300+Math.sin(t*1.1+d)*14),-90+Math.sin(t*1.4+d*2)*20],j=ik(d*150,-400+br,tg[0],tg[1],220,230,-d);limb(d*150,-400+br,j[0],j[1],96,58,sd);limb(j[0],j[1],j[2],j[3],58,40,d>0?sk:sd);limb(d*150,-400+br,mix(d*150,j[0],.45),mix(-400,j[1],.45),112,96,'#77807a');
      const an=Math.atan2(j[3]-j[1],j[2]-j[0]);for(let i=0;i<5;i++){const q=an+(i-2)*.3,k1=[j[2]+Math.cos(q)*50,j[3]+Math.sin(q)*50];limb(j[2],j[3],k1[0],k1[1],24,17,d>0?sk:sd);limb(k1[0],k1[1],k1[0]+Math.cos(q+d*.4)*50,k1[1]+Math.sin(q+d*.4)*50,17,8,'#10181a')}
      for(let i=0;i<6;i++){const u=(t*1.6+hash(i+d))%1,px=mix(j[0],j[2],i/5);line([[px,mix(j[1],j[3],i/5)+20+u*150],[px,mix(j[1],j[3],i/5)+40+u*170]],`rgba(170,205,210,${.45*(1-u)})`,3)}}
    const T=`M-168 ${-420+br}C-130 ${-470+br} -60 -478 0 -478C60 -478 130 ${-470+br} 168 ${-420+br}C178 -280 150 -120 160 60L-160 60C-150 -120 -178 -280 -168 ${-420+br}Z`;
    path(T,'#8b938a');x.save();x.clip(new Path2D(T));const g=x.createLinearGradient(-170,0,170,0);g.addColorStop(0,'rgba(5,14,16,.88)');g.addColorStop(.6,'rgba(8,18,20,.35)');g.addColorStop(1,'rgba(8,18,20,.1)');x.fillStyle=g;x.fillRect(-200,-500,400,600);
      for(let i=0;i<16;i++)ell(-150+hash(i)*300,-440+hash(i*3)*460,18+hash(i*5)*44,12+hash(i*7)*50,`rgba(${30+hash(i)*20},${40+hash(i)*20},28,.35)`);
      for(let i=0;i<7;i++){const a2=-120+hash(i*9)*240,b2=-250+hash(i*4)*240;path(`M${a2} ${b2}l${18+hash(i)*20} ${30}l-10 ${34}l${-26} ${-24}Z`,sd)}
      for(let i=0;i<4;i++)path(`M${-70+i*4} ${-150+i*36}q70 22 ${140-i*8} 0`,null,'rgba(20,30,30,.5)',9);x.restore();
    path(`M168 ${-420+br}C178 -280 150 -120 160 60`,null,rim,6);
    at(0,-330+br,1,-.03,()=>{x.fillStyle='rgba(120,22,20,.9)';x.textAlign='center';x.font='700 34px "Arial Narrow",Arial,sans-serif';x.fillText('SWIMMING',0,0);x.fillText('INSTRUCTOR',0,36)});
    limb(0,-480,0,-540,86,76,sd);
    at(0,-560,1.25,(o.tilt||0)+Math.sin(t*1.3)*.05,()=>{
      path('M-66 -60C-74 -140 -34 -160 0 -160C36 -160 74 -140 66 -60C62 -20 48 0 40 8L-40 8C-50 0 -62 -20 -66 -60Z',sk);path('M0 -160C36 -160 74 -140 66 -60C62 -20 48 0 40 8',null,rim,4);
      const jw=12+m*46;path(`M-42 -8C-46 ${jw} -28 ${jw+34} 0 ${jw+36}C28 ${jw+34} 46 ${jw} 42 -8Z`,sd);ell(0,jw*.5+2,27,8+m*30,'#050808');
      for(let i=0;i<8;i++){const u=-22+i*6.3;line([[u,-6],[u+noise(i),4]],'#a9a887',4.6);if(i%3)line([[u,jw+15],[u,jw+6]],'#94936f',4.4)}
      if(m>.3)for(let i=0;i<7;i++){const u=(t*1.8+i/7)%1;line([[-18+i*6,jw+u*170],[-18+i*6+noise(t*3+i)*4,jw+30+u*200]],`rgba(150,190,195,${.6*(1-u)})`,4)}
      for(const d of[-1,1]){ell(d*27,-72,19,22,'#050808');glow(d*27,-72,44,'200,235,225',.5);ell(d*27+Math.sin(t*2)*2,-70,6.4,6.4,'#eafaf3')}
      path('M-6 -52L0 -34L6 -52Z','#0b1212');
      for(let i=0;i<17;i++){const u=i/16,a2=mix(-70,70,u),e=Math.abs(u-.5)*2,l=e>.72?150+hash(i)*110:26+hash(i)*22+(i===8?46:0);path(`M${a2*.86} ${-150+Math.abs(u-.5)*60}q${(u-.5)*46} ${l*.4} ${(u-.5)*34+Math.sin(t*1.2+i)*7} ${l}`,null,i%3?'#0f1a17':'#22352a',11)}});
    path(`M-52 ${-470+br}Q-30 -400 0 ${-386+br}Q30 -400 52 ${-470+br}`,null,'#7a2a22',7);
    for(let i=0;i<22;i++){const u=(t*(1.1+hash(i)*.8)+hash(i*3))%1,a2=-160+hash(i*5)*320;line([[a2,-400+u*430],[a2,-376+u*450]],`rgba(180,215,220,${.4*(1-u)})`,3)}
  });x.restore()}
function whistle(a,b,s,rot){at(a,b,s,rot,()=>{ell(0,0,24,21,'#6d4a30');rect(-2,-20,52,18,'#6d4a30');ell(0,0,24,21,'rgba(190,120,60,.35)');rect(4,-20,13,9,'#120a06');ell(-2,2,9,9,'#1a0f08');ell(-26,-8,7,7,'#3d291b');line([[2,-19],[48,-19]],'rgba(240,190,130,.5)',3)})}
function skull(a,b,s,rot){at(a,b,s,rot,()=>{path('M-64 -10C-72 -84 -30 -104 4 -104C48 -104 78 -76 68 -14C66 8 54 18 46 24L42 56L-36 56L-42 24C-54 16 -62 6 -64 -10Z','#b9b395');path('M4 -104C48 -104 78 -76 68 -14C66 8 54 18 46 24',null,'rgba(235,240,220,.6)',4);
  for(const d of[-1,1]){ell(2+d*27,-22,19,21,'#0a0d0c')}path('M2 -2L-7 18L11 18Z','#0a0d0c');for(let i=0;i<7;i++){rect(-30+i*10,34,8,20,'#cfc9ab');line([[-31+i*10,34],[-31+i*10,54]],'#3a3828',2)}
  path('M-40 -80q18 14 8 34M30 -96q-6 18 10 26',null,'rgba(50,46,30,.6)',3);for(let i=0;i<5;i++)path(`M${-50+i*22} -86q${-8+i*4} 30 ${-14+i*5} ${52+hash(i)*40}`,null,'rgba(34,60,44,.7)',6)})}
/* big open palm; black = 0..1 creep from fingertips */
function palm(t,a,b,s,black){at(a,b,s,noise(t*8)*.02,()=>{const sk='#c08a68',dk='#0a0a10';
  limb(0,330,0,120,130,122,sk);path('M-92 60C-100 -40 -84 -92 -60 -100L70 -104C96 -84 100 -10 92 70C84 140 40 170 0 170C-46 170 -86 130 -92 60Z',sk);
  const f=[[-66,-86,-98,-190,-112,-262,40],[-22,-98,-32,-220,-36,-310,42],[24,-100,28,-224,32,-316,42],[66,-88,86,-190,98,-268,38],[80,50,150,-10,186,-74,46]];
  f.forEach(([x0,y0,x1,y1,x2,y2,w],i)=>{const cl=Math.sin(t*5+i)*4;x2+=cl;limb(x0,y0,x1,y1,w,w*.86,sk);limb(x1,y1,x2,y2,w*.86,w*.62,sk);
    const u=clamp(black*1.5-i*.06);if(u>0){const n=26;for(let j=0;j<n;j++){const v=j/n;if(v>u)break;const p=v<.5?[mix(x2,x1,v*2),mix(y2,y1,v*2)]:[mix(x1,x0,(v-.5)*2),mix(y1,y0,(v-.5)*2)];const ed=clamp((u-v)*6);ell(p[0],p[1],w*mix(.33,.5,v)*(.7+.3*ed),w*.5,`rgba(10,10,16,${ed})`)}}
    path(`M${mix(x0,x1,.95)-w*.3} ${mix(y0,y1,.95)}q${w*.3} 8 ${w*.6} 0`,null,'rgba(70,35,20,.4)',3)});
  path('M-70 -40C-20 -20 30 -30 70 -56M-74 0C-20 10 10 60 6 130M-60 -10C0 -10 50 10 74 34',null,'rgba(80,40,26,.5)',4);
  if(black>.35){const v=clamp((black-.35)*1.6);for(let i=0;i<13;i++){const x0=-78+i*13;let px=x0,py=-96;const pts=[[px,py]];for(let j=0;j<9*v;j++){px+=(hash(i*7+j)-.5)*26;py+=16+hash(i+j*3)*12;pts.push([px,py])}if(pts.length>1)line(pts,'rgba(10,10,18,.8)',5-hash(i)*2)}}})}
