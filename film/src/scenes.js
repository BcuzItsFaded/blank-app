'use strict';
// ---------- water ----------
function clawFoam(g,x,y,ang,s,depth){
  g.save();g.translate(x,y);g.rotate(ang);g.scale(s,s);
  // three hooked fingers of foam, each ending in a sharp curl
  const finger=(bx,by,a,len,w)=>{const p=[],q=[];for(let i=0;i<=10;i++){const u=i/10,an=a+u*u*2.5;
      const px=i?p.c[0]+Math.cos(an)*len/10:bx,py=i?p.c[1]+Math.sin(an)*len/10:by;p.c=[px,py];
      const ww=w*(1-u*0.96);p.push([px+Math.sin(an)*ww,py-Math.cos(an)*ww]);q.push([px-Math.sin(an)*ww,py+Math.cos(an)*ww]);}
    const poly=p.concat(q.slice().reverse());g.fillStyle=C.white;trace(g,poly);g.fill();
    ink(g,p,3.2,{color:C.indigo,t0:0,t1:0});ink(g,q,2.2,{color:C.indigo,t0:0.3,t1:0});};
  finger(-6,-2,-0.9,62,13);finger(12,4,-0.35,74,15);finger(14,14,0.35,56,11);
  disc(g,4,4,17,C.white);
  disc(g,66,30,5,C.white);disc(g,74,8,3,C.white);disc(g,48,52,3.5,C.white);
  g.restore();
  if(depth>0){clawFoam(g,x+Math.cos(ang+0.5)*50*s,y+Math.sin(ang+0.5)*50*s,ang+0.75,s*0.55,depth-1);}
}
// the great wave: curls over toward +x. origin = foot of wave, k = size, c = curl amount
function greatWave(g,ox,oy,k,t,c=1){
  g.save();g.translate(ox,oy);g.scale(k,k);
  const b=Math.sin(t*1.7)*12;
  const back=[[-900,0],[-640,-110],[-420,-300],[-250,-500+b],[-40,-640+b],[190,-670+b],[390,-590+b],[500,-460+b]];
  const lip=[[420,-440+b],[350,-500*c+b],[230,-520*c+b],[130,-460+b]];
  const face=[[90,-360],[130,-230],[250,-120],[430,-60],[640,0]];
  const ctrl=back.concat(lip,face,[[640,200],[-900,200]]);
  const body=spline(ctrl,true,14);
  g.fillStyle=grad(g,0,-660,0,120,[[0,C.blue],[0.3,C.prussian],[0.75,C.indigo],[1,C.night]]);trace(g,body);g.fill();
  g.save();trace(g,body);g.clip();
  // flowing striations that follow the curl
  for(let i=1;i<13;i++){const d=i*40;
    const pts=[[-820+d*0.6,40],[-560+d*0.8,-110+d*0.55],[-340+d*0.75,-300+d*0.72],[-170+d*0.55,-470+b+d*0.75],[20+d*0.25,-580+b+d*0.8],[200,-610+b+d*0.85],[360-d*0.25,-540+b+d*0.75],[420-d*0.5,-450+b+d*0.55]];
    const off=Math.sin(t*2+i)*8;
    line(g,pts.map((p,j)=>[p[0]+off*(j%2),p[1]]),i%3===0?12:5,{color:rgba(i%3===0?C.pale:C.white,i%3===0?0.75:0.45),t0:0.35,t1:0.25});}
  for(let i=0;i<5;i++)line(g,[[150+i*55,-340+i*45],[230+i*65,-170+i*30],[420+i*50,-80+i*18],[640,-20+i*14]],6,{color:rgba(C.pale,0.6),t0:0.4,t1:0.3});
  g.restore();
  ink(g,body.slice(0,14*14),9,{t0:0.08,t1:0});
  // foam crest
  const crest=spline([[-330,-420],[-250,-505+b],[-40,-648+b],[190,-678+b],[390,-598+b],[505,-462+b],[455,-420+b]],false,14);
  const inner=crest.map((p,i)=>{const u=i/(crest.length-1);return [p[0]-18*u,p[1]+34+Math.sin(u*22)*14+u*26];});
  g.fillStyle=C.white;trace(g,crest.concat(inner.slice().reverse()));g.fill();
  ink(g,crest,7);ink(g,inner,4,{color:C.indigo});
  for(let i=10;i<crest.length;i+=7){const a=crest[i],n=crest[Math.min(crest.length-1,i+2)];const ang=Math.atan2(n[1]-a[1],n[0]-a[0]);
    const u=i/crest.length;clawFoam(g,a[0],a[1]+10,ang-0.15+Math.sin(t*4+i)*0.12,0.6+u*0.7+hash(i)*0.2,u>0.45?1:0);}
  for(let i=0;i<9;i++){const u=i/8;clawFoam(g,450-u*270+Math.sin(u*3)*10,-430+b-Math.sin(u*2.6)*80,1.2+u*1.3+Math.sin(t*5+i)*0.15,0.95-u*0.3,1);}
  const r=rng(5);
  for(let i=0;i<240;i++){const a=r(),bx=150+r()*620,by=-740+r()*440;const ph=(t*(0.35+r()*0.5)+a)%1;
    disc(g,bx+ph*110,by+ph*ph*190+b,(1.5+r()*6)*(1-ph*0.6),rgba(C.white,0.95*(1-ph*ph)));}
  g.restore();
}
// rows of stylised swells
function swell(g,y,amp,len,speed,t,fill,lineC,seed){
  const off=((t*speed)%len+len)%len;
  const pts=[];
  for(let x=-len*2;x<W+len*2;x+=len){const bx=x+off;const h=amp*(0.7+0.5*hash(Math.floor((x-Math.floor(t*speed/len)*len)/len)+seed));
    pts.push([bx,y],[bx+len*0.3,y-h*0.45],[bx+len*0.58,y-h],[bx+len*0.72,y-h*0.92],[bx+len*0.7,y-h*0.62],[bx+len*0.84,y-h*0.2]);}
  const s=spline(pts,false,8);
  const poly=s.concat([[W+len*2,H+200],[-len*2,H+200]]);
  g.fillStyle=grad(g,0,y-amp,0,y+200,[[0,fill],[1,mix(fill,C.night,0.6)]]);trace(g,poly);g.fill();
  g.save();trace(g,poly);g.clip();
  for(let k=1;k<5;k++)ink(g,s.map(p=>[p[0]+k*9,p[1]+k*17]),k===1?9:3,{color:rgba(lineC,k===1?0.9:0.5),t0:0,t1:0});
  g.restore();
  ink(g,s,5,{t0:0,t1:0,color:C.night});
  for(let i=4;i<s.length;i+=48){const [x,yy]=s[i+24]||s[i];if(x>-60&&x<W+60){for(let k=0;k<5;k++)disc(g,x+k*13-20,yy-6-hash(i+k)*16+Math.sin(t*5+k+i)*4,2+hash(k+i)*4,C.white);}}
}
function boat(g,x,y,s,rot,t,o){
  g.save();g.translate(x,y);g.rotate(rot);g.scale(s,s);
  traveller(g,Object.assign({x:-10,y:-4,s:0.95,t},o));
  shape(g,[[-250,-66],[-170,-36],[0,-26],[170,-40],[300,-104],[232,14],[120,46],[-130,48],[-215,10]],'#8c5a35',5);
  line(g,[[-238,-50],[-150,-16],[0,-6],[170,-20],[280,-80]],9,{color:C.vermD,t0:0,t1:0});
  for(let i=0;i<3;i++)line(g,[[-190+i*12,4+i*14],[0,14+i*13],[200-i*20,-2+i*13]],2.5);
  g.restore();
}
function torii(g,x,y,s,col=C.verm){
  g.save();g.translate(x,y);g.scale(s,s);
  for(const d of [-1,1]){const post=[[d*118-16,0],[d*100-14,-300],[d*100+14,-300],[d*118+16,0]];g.fillStyle=col;trace(g,post);g.fill();ink(g,[post[0],post[1]],4,{t0:0,t1:0});ink(g,[post[2],post[3]],4,{t0:0,t1:0});line(g,[[d*118-34,2],[d*118,8],[d*118+34,2]],5,{color:C.washiD});}
  shape(g,[[-150,-242],[150,-242],[150,-216],[-150,-216]],col,4,{n:4});
  shape(g,[[-190,-318],[-90,-306],[0,-304],[90,-306],[190,-318],[182,-286],[0,-276],[-182,-286]],col,4,{n:8});
  shape(g,[[-200,-340],[0,-326],[200,-340],[192,-318],[0,-305],[-192,-318]],C.sumi,3,{n:8});
  shape(g,[[-14,-278],[14,-278],[14,-240],[-14,-240]],C.gold,3,{n:3});
  g.restore();
}
function reflect(g,t,x,y,w,color,n=26){for(let i=0;i<n;i++){const yy=y+i*11+hash(i)*5;const ww=w*(1-i/n*0.5)*(0.4+0.6*hash(i+4));const xx=x+Math.sin(t*1.6+i*1.3)*22;line(g,[[xx-ww/2,yy],[xx,yy+1],[xx+ww/2,yy]],4,{color:rgba(color,0.7*(1-i/n)),t0:0.4,t1:0.4});}}
function camera(g,zoom,cx,cy){g.translate(W/2,H/2);g.scale(zoom,zoom);g.translate(-cx,-cy);}

// ---------- 1. dawn over the ridges ----------
function scDawn(g,t,d){
  const u=t/d;
  sky(g,'#e6d3ae',C.prussian,'#d98f6c',720);
  g.save();camera(g,1.08-u*0.06,W/2,H/2);
  const sy=560-seg(t,0,d)*190;
  glow(g,1330,sy,420,'#f0a070',0.45);disc(g,1330,sy,128,C.verm);
  mistDrift(g,t,[[300,330,620,30,16,C.washi,0.85],[1500,450,520,26,-12,C.washi,0.8]]);
  const par=k=>(u-0.5)*k;
  g.drawImage(cached('dawnFar',W+300,H,c=>{c.translate(150,0);
    mountain(c,{peaks:[[-150,720],[170,520],[380,640],[640,300],[760,340],[980,620],[1230,500],[1480,660],[1760,470],[2070,660]],base:940,fill:'#7d93a6',foot:'#e3d2b6',seed:2,snow:true,line:3});}),-150-par(30),0);
  mistDrift(g,t,[[100,620,800,38,22],[1100,660,900,34,-18]]);
  g.drawImage(cached('dawnMid',W+300,H,c=>{c.translate(150,0);
    mountain(c,{peaks:[[-150,640],[120,600],[330,740],[620,820],[900,780],[1120,860],[1420,700],[1640,620],[1850,730],[2070,650]],base:1000,fill:C.sage,foot:'#d9cba8',seed:6,rough:30});}),-150-par(80),0);
  mistDrift(g,t,[[700,790,700,40,34],[1700,860,760,30,-26]]);
  g.drawImage(cached('dawnNear',W+400,H,c=>{c.translate(200,0);
    mountain(c,{peaks:[[-200,880],[150,800],[420,900],[760,970],[1100,940],[1450,990],[1800,880],[2120,930]],base:1200,fill:C.pine,foot:'#26352f',seed:9,rough:44,line:5});
    trunk(c,[[-40,1120],[90,930],[40,800],[170,690],[330,670]],74,16);
    needlePad(c,330,650,1.25,1,0);needlePad(c,90,740,1.0,2,0);needlePad(c,230,840,0.8,3,0);}),-200-par(170),0);
  // geese
  for(let i=0;i<7;i++){const x=180+t*70+i*52+(i%2)*14,y=300-i*17*(i%2?1:-0.4)-t*6;const f=Math.sin(t*6+i)*11;line(g,[[x-24,y-f],[x-8,y-3],[x,y+2],[x+8,y-3],[x+24,y-f]],4.5);}
  g.restore();
}
// ---------- 2. the mountain road ----------
function scRoad(g,t,d){
  const u=t/d;
  sky(g,'#e2d2ac','#3d6c8a','#d7b27e',700);
  curlCloud(g,380+t*26,210,0.9);curlCloud(g,1420+t*18,140,0.65);curlCloud(g,1900+t*34-400,330,0.5);
  g.save();g.translate(-t*10,0);
  g.drawImage(cached('roadFar',W+400,H,c=>{
    mountain(c,{peaks:[[-50,700],[300,470],[520,600],[860,380],[1140,640],[1500,420],[1760,560],[2350,430]],base:900,fill:'#6f8c9c',foot:'#e0cfa8',seed:12});}),0,0);
  g.restore();
  mistDrift(g,t,[[200,610,760,36,30],[1300,560,640,28,20]]);
  g.save();g.translate(-t*24,0);
  g.drawImage(cached('roadMid',W+600,H,c=>{
    mountain(c,{peaks:[[-50,760],[260,690],[640,800],[1000,660],[1300,780],[1700,640],[2050,760],[2560,700]],base:1000,fill:'#8c9160',foot:'#d6c190',seed:15,rough:34});
    for(let i=0;i<34;i++){const x=60+i*74+hash(i)*30,y=790+Math.sin(i*1.7)*36;
      for(let k=0;k<4;k++){const w=26-k*5;shape(c,[[x-w,y-k*15],[x,y-k*15-28],[x+w,y-k*15]],C.pine,2,{n:3});}}}),0,0);
  g.restore();
  mistDrift(g,t,[[900,820,800,34,44]]);
  // road
  shape(g,[[-100,905],[300,880],[800,900],[1300,868],[2050,890],[2050,1180],[-100,1180]],'#b9915c',6);
  g.fillStyle=grad(g,0,900,0,1080,[[0,rgba(C.sumi,0)],[1,rgba(C.sumi,0.4)]]);g.fillRect(0,900,W,180);
  const r=rng(3);for(let i=0;i<90;i++){const x=((r()*2100-t*150)%2100+2100)%2100-90,y=915+r()*160;line(g,[[x,y],[x+14+r()*26,y-2]],2+r()*3,{color:rgba(C.sumi,0.35)});}
  const gust=0.62+0.38*Math.sin(t*1.3)*Math.sin(t*0.6+1)+seg(t,8,10)*0.3;
  const x=lerp(520,1050,u);
  g.fillStyle=rgba(C.sumi,0.22);g.beginPath();g.ellipse(x,945,130,14,0,0,TAU);g.fill();
  traveller(g,{x,y:942,s:1.55,t,walk:t*0.85,wind:clamp(gust),arm:0.35,lit:0.5,lean:0.35*gust});
  // great pine, right
  const sw=Math.sin(t*2.1)*9+gust*14;
  trunk(g,[[1860,1150],[1740,900],[1800,660],[1680,420],[1500,300],[1250,280]],150,18);
  trunk(g,[[1770,520],[1840,350],[1960,240]],60,20);trunk(g,[[1600,370],[1540,200],[1420,130]],40,8);
  needlePad(g,1230,265,1.35,4,sw);needlePad(g,1420,110,1.2,5,sw*0.8);needlePad(g,1620,300,1.4,6,sw*0.5);needlePad(g,1870,215,1.5,7,sw*0.6);needlePad(g,1830,500,1.0,8,sw*0.4);
  // grasses
  for(let i=0;i<70;i++){const gx=(i*29+hash(i)*20)%1920,gy=1085,h=60+hash(i+2)*110*(gx<500?1.4:0.8),b=(30+Math.sin(t*3+i*0.4)*14)*(0.5+gust);
    line(g,[[gx,gy],[gx+b*0.35,gy-h*0.6],[gx+b*1.4,gy-h]],6,{color:i%3?C.sumi:C.pine,t0:0,t1:0.9});}
  windLines(g,t,21,9,C.white,0.95);windLines(g,t+3,33,4,C.indigo,0.4);
  flutter(g,t,8,46,C.verm,15,290,80);
}
// ---------- 3. the fox fire shore ----------
function scShore(g,t,d){
  const u=t/d;
  sky(g,'#31496a',C.night,'#6f8794',660);
  g.save();camera(g,1.0+u*0.09,W/2+u*60,H/2+u*30);
  const r=rng(44);for(let i=0;i<140;i++){disc(g,r()*W,r()*420,0.8+r()*1.8,rgba(C.white,0.4+0.4*Math.sin(t*2+i)));}
  moon(g,420,240,104,'#eee3bd');
  mistDrift(g,t,[[200,250,520,20,18,'#b9c3c4',0.6],[1300,170,700,28,-14,'#8f9fae',0.75]]);
  g.drawImage(cached('shoreHill',W,H,c=>{
    mountain(c,{peaks:[[-60,640],[200,520],[470,660],[700,690],[900,650]],base:700,fill:'#263a52',foot:'#3d546a',seed:21});
    mountain(c,{peaks:[[1050,690],[1350,470],[1520,540],[1700,380],[1990,600]],base:700,fill:'#1f3048',foot:'#3b5068',seed:23});}),0,0);
  g.fillStyle=grad(g,0,665,0,1080,[[0,'#52708a'],[0.4,C.prussian],[1,C.night]]);g.fillRect(-100,665,W+200,500);
  reflect(g,t,420,690,280,'#eee3bd');
  for(let i=0;i<16;i++){const yy=700+i*24;for(let k=0;k<6;k++){const x=((k*390+i*137+t*(14+i*2))%2300)-180;line(g,[[x,yy],[x+60+i*4,yy-5],[x+130+i*8,yy]],2.5,{color:rgba(C.pale,0.35),t0:0.4,t1:0.4});}}
  torii(g,1330,800,1.15);reflect(g,t,1330,808,330,C.verm,16);
  // rocky shore
  shape(g,[[-100,860],[120,820],[330,850],[520,835],[720,900],[900,960],[1050,1060],[1100,1180],[-100,1180]],'#2b2a33',6);
  for(let i=0;i<9;i++)line(g,[[40+i*95,870+i*14+hash(i)*30],[90+i*95,900+i*14],[100+i*95,960+i*14]],5,{color:rgba(C.pale,0.25)});
  const wind=0.3+0.2*Math.sin(t*1.1);
  traveller(g,{x:420,y:852,s:1.25,t,wind,arm:0.3+seg(t,3,5)*0.6,lit:1});
  // spirit fires rise from the water
  for(let i=0;i<9;i++){const a=seg(t,0.8+i*0.5,2.4+i*0.5);if(a<=0)continue;
    const orbit=seg(t,6,11),ang=t*0.9+i*TAU/9;
    const hx=760+i*128,hy=720-(i%3)*110-a*90+Math.sin(t*2+i)*22;
    const x=lerp(hx,1210+Math.cos(ang)*420,orbit),y=lerp(hy,560+Math.sin(ang)*200,orbit);
    g.save();g.globalAlpha=a;soulFire(g,x,y,0.75+hash(i)*0.35,t,i*2);g.restore();}
  const fa=seg(t,4.2,6.2);
  if(fa>0){const hop=seg(t,4.2,7);fox(g,lerp(1420,1000,hop),lerp(640,880,hop)-Math.sin(hop*Math.PI)*170,1.15,t,{flip:true,alpha:fa,run:hop<1?hop*2.2:0});}
  windLines(g,t,55,4,C.pale,0.6);
  flutter(g,t,18,14,C.rose,9,80,40);
  g.restore();
}
// ---------- 4. the great wave ----------
function scWave(g,t,d){
  sky(g,'#b9b29a','#1a2436','#8e958d',700);
  const shake=seg(t,7,9)*5;
  g.save();camera(g,1.03,W/2+Math.sin(t*23)*shake,H/2+Math.cos(t*19)*shake+Math.sin(t*0.9)*10);
  curlCloud(g,300+t*45,180,1.35,'#5d6674',C.night);curlCloud(g,900+t*30,90,1.7,'#3f495c',C.night);curlCloud(g,1550+t*55,230,1.2,'#6f7682',C.night);
  mountain(g,{peaks:[[900,700],[1290,470],[1360,478],[1720,700]],base:720,fill:C.indigo,foot:'#8a948f',seed:31,snow:true,texture:false,line:3});
  swell(g,700,60,300,60,t,'#3a6280',C.pale,3);
  const rise=seg(t,0,7.5);
  greatWave(g,lerp(0,540,rise),lerp(1170,990,rise),lerp(0.8,1.32,rise),t,lerp(0.85,1.04,rise));
  swell(g,860,90,470,150,t,C.prussian,C.white,8);
  const bx=lerp(1280,1420,rise)+Math.sin(t*1.4)*36,by=900+Math.sin(t*2.3)*40;
  boat(g,bx,by,0.92,Math.sin(t*2.3+0.8)*0.11-0.05,t,{wind:1,arm:0.75,lit:0.7+0.3*Math.sin(t*13),flip:false});
  fox(g,bx-210,by-48,0.5,t,{flip:false});
  swell(g,1010,110,620,260,t,C.indigo,C.white,13);
  g.restore();
  rain(g,t,0.75);
  windLines(g,t*1.8,71,6,C.white,0.7);
  const fl=(a)=>{const x=t-a;return x>0&&x<0.5?(1-x/0.5)*(x<0.08||x>0.16?1:0.2):0;};
  const f=Math.max(fl(3.1),fl(7.9));if(f>0){g.fillStyle=rgba('#fff6d8',f*0.6);g.fillRect(0,0,W,H);
    const bxx=t<5?1580:260;const pts=[[bxx,-20]];const r=rng(t<5?3:9);for(let i=1;i<9;i++)pts.push([bxx+(r()-0.5)*190,i*62]);ink(g,pts,14,{color:'#fffbe8',t0:0,t1:0.9});}
}
// ---------- 5. the water dragon ----------
function scDragon(g,t,d){
  sky(g,'#2d4560','#0f1628','#68808a',720);
  g.save();camera(g,lerp(1.12,1.0,seg(t,0,6)),W/2,lerp(620,540,seg(t,0,6)));
  glow(g,960,300,700,'#cfe8d8',0.3*seg(t,6,10));
  moon(g,960,250,150,'#e9dfb5');
  curlCloud(g,260+t*22,160,1.5,'#4b5a70',C.night);curlCloud(g,1700-t*26,240,1.6,'#3c4b63',C.night);curlCloud(g,1100+t*14,70,1.1,'#55657a',C.night);
  swell(g,720,50,280,50,t,'#355a78',C.pale,4);
  const calm=seg(t,8.2,11);
  // waterspout
  for(let i=0;i<5;i++){const a=(1-calm)*seg(t,0,1.5);g.save();g.globalAlpha=a;
    line(g,[[1500+i*24,1000],[1420+Math.sin(t*3+i)*50+i*30,780],[1560+Math.cos(t*2+i)*60,600],[1450+i*40+Math.sin(t*4+i)*40,430]],26-i*3,{color:i%2?C.white:C.blue,t0:0,t1:0.7});g.restore();}
  const rise=seg(t,0.6,5.5),bow=seg(t,7.4,9.6),sway=Math.sin(t*1.1)*46*(1-bow);
  const path=[[1980,1180],[1620,900],[1800,560],[1520,350+sway],[1130,500-sway],[800,290],[1180+sway,220],[lerp(1300,1090,bow),lerp(330,500,bow)],[lerp(1160,880,bow)+sway*0.4,lerp(lerp(700,390,rise),600,bow)]];
  dragon(g,path,t,{width:96,reveal:lerp(0.06,1,rise),mouth:(0.35+0.65*seg(t,4,5)*(1-seg(t,7,8.5))),headS:1.15});
  swell(g,900,80,430,110,t,C.prussian,C.white,9);
  boat(g,430+Math.sin(t*1.2)*24,918+Math.sin(t*2)*26*(1-calm*0.6),0.98,Math.sin(t*2+1)*0.07*(1-calm*0.7),t,{wind:lerp(1,0.4,calm),arm:lerp(0.5,1,seg(t,4,5.5)),fan:seg(t,5.5,6.8),hat:t<5.2});
  // the hat blown away
  if(t>=5.2&&t<8){const v=t-5.2;g.save();g.translate(430-v*330,560-v*160+v*v*40);g.rotate(-v*5);shape(g,[[-92,12],[0,-40],[94,12],[0,16]],C.gold,4);g.restore();}
  const fa=seg(t,5.6,8);
  fox(g,lerp(150,250,fa),lerp(830,520,fa)-Math.sin(fa*Math.PI)*120+Math.sin(t*3)*10*fa,0.55,t,{run:t*1.6});
  for(let i=0;i<12;i++){const a=seg(t,5.8+i*0.12,7+i*0.12);if(a<=0)continue;const ang=t*1.7+i*TAU/12;g.save();g.globalAlpha=a;
    soulFire(g,lerp(620,900+Math.cos(ang)*560,a),lerp(620,560+Math.sin(ang)*250,a),0.55,t,i);g.restore();}
  // rings of wind from the fan
  for(let k=0;k<4;k++){const v=((t-6.4)*0.7+k/4)%1;if(t<6.4||t>10)continue;g.strokeStyle=rgba('#fff3c8',0.75*(1-v));g.lineWidth=8*(1-v)+1;g.beginPath();g.arc(620,640,60+v*620,-1.2,0.5);g.stroke();g.beginPath();g.arc(620,640,90+v*620,-0.9,0.25);g.stroke();}
  swell(g,1040,90,600,190,t,C.indigo,C.white,14);
  g.restore();
  rain(g,t,0.6*(1-seg(t,5.5,8)));
  flutter(g,t,27,Math.round(36*seg(t,6.5,9)),C.rose,11,140,-40);
}
// ---------- 6. calm morning ----------
function scCalm(g,t,d){
  const u=t/d;
  sky(g,'#eadcb8','#4d7893','#e5a988',690);
  g.save();camera(g,lerp(1.07,1.0,ease(u)),W/2,H/2);
  disc(g,620,500-t*9,120,C.verm);
  curlCloud(g,1500+t*14,190,0.85,C.white,'#8a5a5a');curlCloud(g,220+t*10,260,0.55,C.white,'#8a5a5a');
  g.drawImage(cached('calmFar',W,H,c=>{
    mountain(c,{peaks:[[-60,690],[300,610],[520,660],[640,690]],base:700,fill:'#8aa0aa',foot:'#e6cfae',seed:41});
    mountain(c,{peaks:[[820,690],[1290,350],[1380,356],[1980,690]],base:700,fill:C.prussian,foot:'#d9c3a6',seed:43,snow:true,rough:10});}),0,0);
  mistDrift(g,t,[[100,640,700,26,22],[1200,600,760,30,-16]]);
  g.fillStyle=grad(g,0,690,0,1080,[[0,'#c3cfc2'],[0.35,'#6f97a6'],[1,C.prussian]]);g.fillRect(-100,690,W+200,500);
  reflect(g,t*0.6,620,702,240,C.verm,22);
  for(let i=0;i<14;i++){const yy=716+i*27;for(let k=0;k<5;k++){const x=((k*460+i*173+t*(9+i))%2300)-180;line(g,[[x,yy],[x+50+i*5,yy+3],[x+110+i*10,yy]],2.4,{color:rgba(C.white,0.55),t0:0.4,t1:0.4});}}
  // the dragon returns to the sky
  const asc=ease(t/9);const ox=lerp(0,520,asc),oy=lerp(0,-560,asc);
  dragon(g,[[820,800],[1010,720],[860,560],[1090,500],[1290,590],[1440,470],[1620,380]].map((p,i)=>[p[0]+ox+Math.sin(t+i)*14,p[1]+oy]),t,{width:38,mouth:0.15});
  mistDrift(g,t,[[900,250,800,34,26,C.washi,0.95],[1400,340,600,28,-20,C.washi,0.9]]);
  boat(g,600+t*13,880+Math.sin(t*1.4)*7,0.9,Math.sin(t*1.4)*0.018,t,{wind:0.22,arm:0.45,lit:0.35,hat:false});
  fox(g,475+t*13,840+Math.sin(t*1.4)*7,0.42,t,{});
  // shore reeds
  for(let i=0;i<60;i++){const gx=1560+hash(i)*420,h=110+hash(i+7)*190,b=Math.sin(t*1.5+i*0.3)*14+14;line(g,[[gx,1100],[gx+b*0.4,1100-h*0.6],[gx+b*1.6,1100-h]],5,{color:i%4?'#3b3a2c':C.ochre,t0:0,t1:0.9});}
  trunk(g,[[-80,90],[150,130],[300,90],[470,170]],46,8);
  const r=rng(77);for(let i=0;i<90;i++){const bx=r()*520-20,by=40+r()*180-Math.abs(bx-200)*0.1+Math.sin(t*1.6+i)*4;for(let k=0;k<5;k++){const a=k*TAU/5+i;disc(g,bx+Math.cos(a)*11,by+Math.sin(a)*11,10,i%4?C.rose:'#eab9ae');}disc(g,bx,by,4,C.vermD);}
  flutter(g,t,61,70,C.rose,11,90,70);
  g.restore();
}
