'use strict';
// ---------- the traveller (articulated, faces right, origin at feet) ----------
function limb(g,a,b,wa,wb,fill,lw=3){
  const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1,nx=-dy/d,ny=dx/d;
  shape(g,[[a[0]+nx*wa,a[1]+ny*wa],[(a[0]+b[0])/2+nx*(wa+wb)/2,(a[1]+b[1])/2+ny*(wa+wb)/2],[b[0]+nx*wb,b[1]+ny*wb],[b[0]+dx/d*wb*.6,b[1]+dy/d*wb*.6],[b[0]-nx*wb,b[1]-ny*wb],[(a[0]+b[0])/2-nx*(wa+wb)/2,(a[1]+b[1])/2-ny*(wa+wb)/2],[a[0]-nx*wa,a[1]-ny*wa],[a[0]-dx/d*wa*.6,a[1]-dy/d*wa*.6]],fill,lw,{n:6});
}
// ribbon streaming from an anchor, rippling with the wind
function ribbon(g,x,y,len,width,t,wind,color,phase=0,droop=1){
  const N=16,top=[],bot=[];let px=x,py=y;
  for(let i=0;i<=N;i++){const u=i/N;
    const ang=lerp(Math.PI*0.62,Math.PI*0.98,clamp(wind*(0.5+u)))+Math.sin(u*6-t*6+phase)*0.42*u*(0.4+wind);
    if(i){px+=Math.cos(ang)*len/N;py+=Math.sin(ang)*len/N*droop;}
    const w=width*(0.45+0.55*Math.sin(Math.min(1,u*1.2)*Math.PI*0.65))*(0.75+0.25*Math.cos(u*7-t*5+phase));
    top.push([px,py-w/2]);bot.push([px,py+w/2]);}
  g.fillStyle=color;trace(g,top.concat(bot.slice().reverse()));g.fill();
  ink(g,top,3,{t0:0,t1:0.1});ink(g,bot,3,{t0:0,t1:0.1,seed:4});
  ink(g,top.map((p,i)=>[(p[0]+bot[i][0])/2,(p[1]+bot[i][1])/2]),1.4,{color:rgba(C.white,0.6)});
}
function asanoha(g,x0,y0,x1,y1,step,color){
  g.strokeStyle=color;g.lineWidth=1.5;
  for(let y=y0,row=0;y<y1;y+=step,row++)for(let x=x0+(row&1)*step/2;x<x1;x+=step){
    g.beginPath();for(let k=0;k<3;k++){const a=k*Math.PI/3;g.moveTo(x-Math.cos(a)*step*.28,y-Math.sin(a)*step*.28);g.lineTo(x+Math.cos(a)*step*.28,y+Math.sin(a)*step*.28);}g.stroke();}
}
function lantern(g,x,y,t,lit=1,swing=0){
  g.save();g.translate(x,y);g.rotate(swing);
  glow(g,0,46,190*(0.9+0.1*Math.sin(t*9)),'#ffb45a',0.5*lit);
  line(g,[[0,0],[0,14]],3);
  shape(g,[[-17,14],[17,14],[17,22],[-17,22]],C.sumi,0);
  const body=shape(g,[[-18,22],[18,22],[32,46],[27,74],[15,84],[-15,84],[-27,74],[-32,46]],lit>0.3?'#f1b866':C.washiD,3);
  g.save();trace(g,body);g.clip();glow(g,0,52,36,'#fff1c4',0.95*lit);
  for(let i=30;i<82;i+=9)line(g,[[-34,i],[0,i+3],[34,i]],1.5,{color:rgba(C.vermD,0.6)});
  g.restore();
  disc(g,0,52,9,rgba(C.verm,0.85));
  shape(g,[[-14,83],[14,83],[14,91],[-14,91]],C.sumi,0);
  line(g,[[0,91],[Math.sin(t*4)*6,116]],5,{color:C.verm});
  g.restore();
}
function traveller(g,o){
  const {x,y,s=1,t=0,walk=0,wind=0.5,arm=0,lit=1,fan=0,flip=false,hat=true,lean=0}=o;
  g.save();g.translate(x,y);g.scale(flip?-s:s,s);
  const ph=walk*TAU, bob=walk?-Math.abs(Math.sin(ph))*7:Math.sin(t*1.8)*2;
  const hem=wind*46, fl=Math.sin(t*5)*6*wind;
  // legs
  const leg=(p,dark)=>{const fx=Math.sin(p)*(walk?46:10),lift=walk?Math.max(0,Math.cos(p))*22:0;
    const hip=[0,-130],foot=[fx,-16-lift],knee=[(fx)*0.55+12,-72-lift*0.4];
    limb(g,hip,knee,15,11,dark?'#d9bd9d':C.skin,2.5);limb(g,knee,foot,11,7,dark?'#cfc4ab':C.white,2.5);
    shape(g,[[fx-14,-18-lift],[fx+24,-18-lift],[fx+26,-9-lift],[fx-14,-9-lift]],'#8a5b34',2.5,{n:3});
    line(g,[[fx-6,-9-lift],[fx-6,1-lift]],6);line(g,[[fx+14,-9-lift],[fx+14,1-lift]],6);
    line(g,[[fx-4,-19-lift],[fx+8,-27-lift],[fx+20,-18-lift]],3.5,{color:C.verm});};
  leg(walk?ph+Math.PI:Math.PI*0.9,true); leg(walk?ph:0.35,false);
  g.translate(lean*30,bob);g.rotate(lean*0.12);
  // back sleeve
  shape(g,[[-16,-282],[-44,-250],[-58-hem*.6,-196+fl],[-74-hem,-128-fl],[-34-hem*.4,-140],[-8,-214]],mix(C.indigo,C.sumi,0.35),3.5);
  ribbon(g,-28,-212,150+wind*70,30,t,wind,C.verm,0,1);
  ribbon(g,-28,-198,120+wind*60,22,t,wind,C.ochre,2.4,1.1);
  // robe
  const robe=[[-14,-298],[20,-292],[34,-250],[27,-206],[38,-140],[48+Math.sin(ph)*18,-56],[18,-42],[-22,-40+fl*.4],[-66-hem,-52-hem*.35+fl],[-46-hem*.3,-100],[-32,-180],[-36,-252]];
  const rp=shape(g,robe,C.indigo,0);
  g.save();trace(g,rp);g.clip();
  asanoha(g,-140,-300,80,-30,30,rgba(C.pale,0.42));
  g.fillStyle=grad(g,0,-150,0,-40,[[0,rgba(C.sumi,0)],[1,rgba(C.sumi,0.55)]]);g.fillRect(-170,-160,260,140);
  // wave motif along the hem
  for(let i=0;i<7;i++){const cx=-116+i*30;for(let r=22;r>5;r-=7){g.strokeStyle=C.white;g.lineWidth=2.4;g.beginPath();g.arc(cx,-46-(i<3?hem*.2:0),r,Math.PI,TAU);g.stroke();}}
  g.restore();
  ink(g,rp.concat([rp[0]]),4.5,{t0:0,t1:0,jit:0.7});
  line(g,[[-2,-190],[14,-130],[18,-44]],3.5);line(g,[[-18,-178],[-26,-110],[-46-hem*.6,-58]],2.5);
  // collar
  shape(g,[[-6,-296],[8,-298],[28,-250],[20,-232]],C.white,2.5,{n:5});
  shape(g,[[8,-298],[18,-294],[32,-254],[27,-248]],C.verm,2,{n:5});
  // obi + knot
  shape(g,[[-38,-232],[0,-238],[31,-230],[30,-190],[-4,-186],[-34,-188]],C.ochre,3.5,{n:6});
  line(g,[[-36,-212],[-2,-214],[31,-210]],5,{color:C.vermD});
  shape(g,[[-34,-232],[-60,-238],[-66,-204],[-52,-190],[-32,-196]],C.ochre,3.5);
  // head
  const hx=10,hy=-334+Math.sin(t*1.8)*1.2;
  limb(g,[4,-296],[8,-316],11,10,C.skin,2);
  // streaming hair behind
  const hair=[];for(let i=0;i<=8;i++){const u=i/8;hair.push([hx-22-u*(46+wind*70),hy+6+u*(70-wind*50)+Math.sin(u*5-t*5)*11*u]);}
  const hu=hair.map((p,i)=>[p[0],p[1]-14*(1-i/9)]),hd=hair.map((p,i)=>[p[0],p[1]+14*(1-i/9)]);
  shape(g,hu.concat(hd.reverse()),C.sumi,2,{n:4});
  for(let k=0;k<3;k++)line(g,hair.map((p,i)=>[p[0]-i*3,p[1]+(k-1)*9*(1-i/10)+Math.sin(i-t*6+k*2)*i*1.3]),1.8);
  // face, profile
  shape(g,[[hx-8,hy-30],[hx+15,hy-24],[hx+21,hy-6],[hx+29,hy+4],[hx+20,hy+8],[hx+20,hy+19],[hx+9,hy+28],[hx-10,hy+20],[hx-18,hy-4]],C.skin,2.8);
  line(g,[[hx+8,hy-5],[hx+14,hy-7],[hx+19,hy-4]],3);line(g,[[hx+5,hy-14],[hx+14,hy-16],[hx+21,hy-12]],1.8);
  line(g,[[hx+13,hy+15],[hx+19,hy+14]],3.6,{color:C.verm});
  disc(g,hx+5,hy+7,7,rgba(C.rose,0.35));
  // hair cap
  shape(g,[[hx+15,hy-24],[hx-2,hy-37],[hx-24,hy-28],[hx-32,hy-4],[hx-22,hy+20],[hx-9,hy+20],[hx-12,hy+4],[hx-3,hy-16]],C.sumi,2.5);
  if(hat){
    g.save();g.translate(hx-2,hy-30);g.rotate(-0.08+Math.sin(t*3)*0.015*wind);
    shape(g,[[-92,12],[-46,-10],[0,-40],[46,-10],[94,12],[46,18],[0,14],[-46,18]],C.gold,4);
    for(let k=-5;k<=5;k++)line(g,[[0,-37],[k*17,14]],1.4,{color:rgba(C.vermD,0.7)});
    g.restore();
    line(g,[[hx-6,hy-18],[hx+2,hy+26]],2,{color:C.verm});
  } else { disc(g,hx-20,hy-34,14,C.sumi); line(g,[[hx-40,hy-46],[hx+2,hy-24]],4,{color:C.verm}); disc(g,hx-42,hy-48,6,C.gold); }
  // front arm with hanging sleeve
  const a=lerp(0.25,-0.95,arm)+(walk?Math.sin(ph)*0.08:0);
  const sh=[-4,-272],el=[sh[0]+Math.cos(a+0.55)*62,sh[1]+Math.sin(a+0.55)*62],hd2=[el[0]+Math.cos(a-0.15)*56,el[1]+Math.sin(a-0.15)*56];
  limb(g,el,hd2,10,7,C.skin,2.5);
  const drop=78+fl;
  const slv=shape(g,[[sh[0]-14,sh[1]-16],[sh[0]+22,sh[1]-6],[el[0]+4,el[1]-16],[lerp(el[0],hd2[0],.62),lerp(el[1],hd2[1],.62)-11],[lerp(el[0],hd2[0],.62),lerp(el[1],hd2[1],.62)+14],[el[0]-6-hem*.5,el[1]+drop],[el[0]-46-hem*.9,el[1]+drop-10-hem*.3],[sh[0]-20,sh[1]+30]],C.indigo,0);
  g.save();trace(g,slv);g.clip();asanoha(g,-160,-360,160,-80,30,rgba(C.pale,0.42));
  g.strokeStyle=C.verm;g.lineWidth=12;line(g,[[el[0]-70-hem,el[1]+drop-14-hem*.2],[el[0]-26,el[1]+drop-6],[el[0]+6,el[1]+drop-26]],13,{color:C.verm,t0:0,t1:0});g.restore();
  ink(g,slv.concat([slv[0]]),4,{t0:0,t1:0});
  disc(g,hd2[0],hd2[1],9,C.skin);g.strokeStyle=C.sumi;g.lineWidth=2.4;g.beginPath();g.arc(hd2[0],hd2[1],9,0,TAU);g.stroke();
  if(fan>0){
    g.save();g.translate(hd2[0],hd2[1]);g.rotate(-1.15+Math.sin(t*2.6)*0.2);
    glow(g,30,0,170*fan,'#fff0b8',0.5*fan);
    const sp=1.1*fan+0.05,arc=[];for(let i=0;i<=12;i++){const q=-sp+i/12*sp*2;arc.push([Math.cos(q)*108,Math.sin(q)*108]);}
    g.fillStyle=C.white;trace(g,[[0,0]].concat(arc));g.fill();
    g.save();trace(g,[[0,0]].concat(arc));g.clip();disc(g,72,0,30,C.verm);g.restore();
    ink(g,arc,5,{t0:0,t1:0});arc.forEach((p,i)=>{if(i%2===0)line(g,[[0,0],p],2.4);});
    g.restore();
  } else if(o.noLantern!==true){
    const tip=[hd2[0]+62,hd2[1]-26];
    line(g,[[hd2[0]-26,hd2[1]+12],[hd2[0],hd2[1]],tip],7,{color:'#4a3426',t0:0,t1:0});
    lantern(g,tip[0],tip[1],t,lit,Math.sin(t*2.4)*0.1+(walk?Math.sin(ph)*0.12:0)-wind*0.12);
  }
  g.restore();
}

// ---------- fox spirit ----------
function flameTail(g,ctrl,w,fill,tip){
  const p=spline(ctrl,false,10),n=p.length,L=[],R=[];
  for(let i=0;i<n;i++){const a=p[Math.max(0,i-1)],b=p[Math.min(n-1,i+1)];let dx=b[0]-a[0],dy=b[1]-a[1];const d=Math.hypot(dx,dy)||1,u=i/(n-1);
    const ww=w*(0.18+Math.sin(Math.pow(u,0.85)*Math.PI)*0.82)*(u>0.97?0.3:1);L.push([p[i][0]-dy/d*ww,p[i][1]+dx/d*ww]);R.push([p[i][0]+dy/d*ww,p[i][1]-dx/d*ww]);}
  const poly=L.concat(R.slice().reverse());
  g.fillStyle=grad(g,p[0][0],p[0][1],p[n-1][0],p[n-1][1],[[0,fill],[0.62,fill],[1,tip]]);trace(g,poly);g.fill();
  ink(g,L,3.5,{t0:0.05,t1:0.05,color:C.indigo});ink(g,R,3.5,{t0:0.05,t1:0.05,color:C.indigo,seed:5});
  ink(g,p.slice(n*0.2|0,n*0.75|0),1.5,{color:rgba(C.blue,0.6),t0:0.4,t1:0.4});
}
function fox(g,x,y,s,t,opt={}){
  const {run=0,flip=false,alpha=1}=opt;
  g.save();g.translate(x,y);g.scale(flip?-s:s,s);g.globalAlpha*=alpha;
  glow(g,-20,-90,300,'#bfe8e0',0.45);
  for(let i=0;i<7;i++){const a=-2.95+i*0.26,wv=Math.sin(t*2.2+i*1.1)*26;
    flameTail(g,[[-70,-80],[-70+Math.cos(a)*90,-80+Math.sin(a)*90+wv*0.4],[-70+Math.cos(a+0.12)*180+wv*0.5,-80+Math.sin(a+0.12)*175+wv],[-70+Math.cos(a+0.25)*240+wv,-80+Math.sin(a+0.25)*235+wv*0.4]],30,C.white,C.verm);}
  const r=run*TAU;
  const lg=(hx,hy,p,front,far)=>{const sw=run?Math.sin(p)*44:0,li=run?Math.max(0,Math.cos(p))*30:0;
    const foot=[hx+sw+(front?14:4),-6-li],mid=[hx+sw*0.4+(front?4:-24),-44-li*0.6];
    limb(g,[hx,hy],mid,18,10,far?'#cfd6d0':C.white,3);limb(g,mid,foot,10,7,far?'#cfd6d0':C.white,3);};
  lg(-46,-76,r+2,false,true);lg(52,-82,r+Math.PI+1,true,true);
  lg(-66,-82,r,false,false);lg(66,-86,r+Math.PI,true,false);
  shape(g,[[-92,-92],[-60,-122],[0,-112],[48,-132],[74,-168],[98,-160],[92,-112],[70,-70],[20,-62],[-30,-60],[-80,-58]],C.white,4,{line:C.indigo});
  line(g,[[-78,-66],[-82,-96],[-50,-104]],2.5,{color:rgba(C.indigo,0.6)});line(g,[[52,-68],[50,-94],[70,-112]],2.5,{color:rgba(C.indigo,0.6)});
  const nod=Math.sin(t*1.4)*3;g.translate(0,nod);
  shape(g,[[62,-176],[68,-228],[92,-196],[112,-232],[120,-192],[138,-172],[176,-150],[170,-140],[132,-138],[106,-132],[78,-142]],C.white,4,{line:C.indigo});
  shape(g,[[72,-212],[73,-196],[84,-192]],C.verm,0);shape(g,[[110,-214],[106,-194],[116,-190]],C.verm,0);
  line(g,[[112,-170],[124,-174],[136,-166]],5,{color:C.sumi});disc(g,124,-170,3,C.gold);
  line(g,[[100,-188],[110,-182],[122,-182]],4,{color:C.verm});line(g,[[88,-158],[104,-152],[118,-156]],3,{color:C.verm});
  disc(g,174,-149,5,C.sumi);
  for(let k=0;k<3;k++)line(g,[[150,-146+k*3],[188,-152+k*10],[204,-148+k*15]],1.2);
  g.restore();
}
function soulFire(g,x,y,s,t,ph){
  g.save();g.translate(x,y);g.scale(s,s);
  glow(g,0,0,100,'#8fe0d8',0.5+0.15*Math.sin(t*7+ph));
  const f=k=>Math.sin(t*6+ph+k)*9;
  shape(g,[[0,26],[-22,10],[-18,-14],[-6+f(0)*.4,-34],[-16+f(1),-70],[4+f(2)*.5,-40],[14+f(3)*.6,-54],[20,-10],[20,12]],'rgba(120,200,200,0.88)',3,{line:C.indigo});
  shape(g,[[0,18],[-11,6],[-6,-10],[f(4)*.5,-28],[10,-6],[11,8]],C.white,0);
  g.restore();
}

// ---------- water dragon ----------
function dragon(g,path,t,opt={}){
  const {width=78,reveal=1,mouth=0.5,headS=1}=opt;
  const full=spline(path,false,28),n=Math.max(8,Math.floor(full.length*reveal));
  const p=full.slice(full.length-n);   // grows from the head (end of path)
  const N=p.length,nor=[],L=[],R=[],ws=[];
  const q=p.map((pt,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(N-1,i+1)];let dx=b[0]-a[0],dy=b[1]-a[1];const d=Math.hypot(dx,dy)||1;nor.push([-dy/d,dx/d]);
    const wig=Math.sin((N-i)*0.07-t*3.2)*22*(1-i/N);return [pt[0]-dy/d*wig,pt[1]+dx/d*wig];});
  for(let i=0;i<N;i++){const u=i/(N-1);const w=width*(0.08+0.92*Math.pow(Math.sin(Math.min(u*0.72,0.5)*Math.PI),0.9))*(u>0.9?1-(u-0.9)*2.4:1);ws.push(w);
    L.push([q[i][0]+nor[i][0]*w,q[i][1]+nor[i][1]*w]);R.push([q[i][0]-nor[i][0]*w,q[i][1]-nor[i][1]*w]);}
  const claw=(i,dir)=>{if(i<0||i>=N)return;const w=ws[i],b=R[i],nx=-nor[i][0],ny=-nor[i][1];
    const el=[b[0]+nx*w*0.9-40*dir,b[1]+ny*w*0.9+20],hand=[el[0]+60*dir,el[1]+46+Math.sin(t*2+i)*10];
    limb(g,[q[i][0],q[i][1]],el,w*0.38,w*0.2,'#2f6a70',3.5);limb(g,el,hand,w*0.2,w*0.14,'#2f6a70',3.5);
    for(let k=-1;k<=2;k++){const a=0.5+k*0.65,c=[[hand[0],hand[1]],[hand[0]+Math.cos(a)*34*dir,hand[1]+Math.sin(a)*30],[hand[0]+Math.cos(a+0.7)*44*dir,hand[1]+Math.sin(a+0.7)*44]];
      line(g,c,11,{t0:0,t1:0.8});line(g,c,6,{color:C.white,t0:0,t1:0.8});}
  };
  const claws=[[Math.floor(N*0.42),1],[Math.floor(N*0.74),1]];
  // painted tail-to-head in short lengths so that coils overlap one another cleanly
  const STEP=10;
  for(let s0=0;s0<N-1;s0+=STEP){
    const s1=Math.min(N-1,s0+STEP),from=Math.max(0,s0-2);
    for(const [ci,dir] of claws)if(ci>=s0&&ci<s1)claw(ci,dir);
    // dorsal flame
    const i=s0+2;if(i>4&&i<N-9){const a=L[i],b=L[i+7],w=ws[i];
      const tip=[a[0]+nor[i][0]*w*0.95-(b[0]-a[0])*1.1+Math.sin(t*5+i)*5,a[1]+nor[i][1]*w*0.95-(b[1]-a[1])*1.1];
      shape(g,[a,[(a[0]+tip[0])/2+nor[i][0]*8,(a[1]+tip[1])/2+nor[i][1]*8],tip,[(b[0]+a[0])/2,(b[1]+a[1])/2]],C.verm,2.6,{n:5});}
    const Ls=L.slice(from,s1+1),Rs=R.slice(from,s1+1),poly=Ls.concat(Rs.slice().reverse());
    const belly=[];for(let k=from;k<=s1;k++)belly.push([q[k][0]-nor[k][0]*ws[k]*0.35,q[k][1]-nor[k][1]*ws[k]*0.35]);
    g.fillStyle='#37787c';trace(g,poly);g.fill();
    g.save();trace(g,poly);g.clip();
    trace(g,Rs.concat(belly.slice().reverse()));g.fillStyle=C.gold;g.fill();
    for(let k=from;k<=s1;k++)if(k%5===3)line(g,[R[k],belly[k-from]],2,{color:rgba(C.vermD,0.8)});
    g.strokeStyle=rgba(C.night,0.8);g.lineWidth=2.4;
    for(let k=Math.max(4,from-6);k<=s1;k++){if(k%5!==4)continue;const row=(k-4)/5,w=ws[k],a=Math.atan2(-nor[k][0],nor[k][1]);
      for(let m=-0.15+(row&1)*0.17;m<1;m+=0.34){g.beginPath();g.arc(q[k][0]+nor[k][0]*w*m,q[k][1]+nor[k][1]*w*m,w*0.19,a-1.35,a+1.35);g.stroke();}}
    g.restore();
    ink(g,Ls,6,{t0:0,t1:0,color:C.sumi,jit:0.2});ink(g,Rs,6,{t0:0,t1:0,seed:8,jit:0.2});
  }
  // head
  const h=q[N-1],pr=q[Math.max(0,N-14)];let ang=Math.atan2(h[1]-pr[1],h[0]-pr[0]);
  g.save();g.translate(h[0],h[1]);g.rotate(ang);if(Math.cos(ang)<0)g.scale(1,-1);const hs=headS*width/78;g.scale(hs,hs);
  // mane
  for(let i=0;i<9;i++){const yy=-66+i*16,wv=Math.sin(t*5+i)*16;
    flameTail(g,[[10,yy*0.7],[-55,yy+wv*0.4],[-120-(i%3)*30,yy*1.35+wv]],15,i%2?C.white:C.pale,C.blue);}
  // horns
  for(const [dy,c] of [[-14,'#a78455'],[0,C.gold]]){line(g,[[28,-52+dy],[-20,-98+dy],[-92,-108+dy],[-128,-140+dy]],17,{color:C.sumi,t0:0,t1:0.5});line(g,[[28,-52+dy],[-20,-98+dy],[-92,-108+dy],[-128,-140+dy]],11,{color:c,t0:0,t1:0.5});line(g,[[-50,-104+dy],[-64,-138+dy],[-52,-158+dy]],9,{color:c,t0:0,t1:0.6});}
  const m=mouth*34;
  shape(g,[[0,14],[70,26+m*.3],[142,22+m],[150,36+m],[96,52+m],[34,60],[-6,46]],'#2f6a70',5);
  shape(g,[[18,16],[80,22],[132,18+m*.8],[100,38+m*.7],[40,34]],C.vermD,0);
  line(g,[[84,24],[112,34+m*.5],[150,22+m*.6],[164,34+m*.4]],7,{color:C.verm,t0:0,t1:0.5});
  for(let i=0;i<5;i++){shape(g,[[50+i*20,8],[57+i*20,27],[64+i*20,8]],C.white,2,{n:2});}
  shape(g,[[-8,-34],[22,-60],[58,-46],[76,-30],[112,-32],[146,-40],[170,-20],[164,8],[120,14],[60,16],[10,22],[-14,4]],'#3f868a',5.5);
  shape(g,[[-2,6],[30,22],[-14,44],[-6,24]],C.gold,3);
  disc(g,48,-24,17,C.white);disc(g,52,-23,8,C.sumi);disc(g,55,-26,2.5,C.white);
  g.strokeStyle=C.sumi;g.lineWidth=4;g.beginPath();g.arc(48,-24,17,0,TAU);g.stroke();
  line(g,[[20,-48],[44,-52],[76,-36]],11,{color:C.white});line(g,[[20,-48],[44,-52],[76,-36]],3);
  line(g,[[146,-26],[156,-20],[158,-10]],4);
  for(const d of [0,1]){const w1=Math.sin(t*3+d*2)*26;line(g,[[150,-8+d*8],[190,-40+d*90+w1],[150,-75+d*190+w1],[70,-70+d*220-w1],[-10,-105+d*270+w1]],7,{color:d?C.gold:C.white,t0:0,t1:0.9});
    line(g,[[150,-8+d*8],[190,-40+d*90+w1],[150,-75+d*190+w1],[70,-70+d*220-w1],[-10,-105+d*270+w1]],2,{color:C.indigo});}
  g.restore();
}
