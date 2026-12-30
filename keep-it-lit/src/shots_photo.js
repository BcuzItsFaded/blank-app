// HOLD STILL — a portrait of four. The flash finds a fifth.
DURATION=64;CUT={A:0,B:9,C:23,D:34,E:43,F:53};
const RED=[1,.2,.12],WHT=[1,.93,.86],DIM=[1,.42,.26];
const studio=o=>({cam:o.cam,room:1,wallZ:11,amb:[.012,.003,.002],emb:DIM,exp:1.8,rk:.8,...o,light:{c:DIM,x:.5,y:.2,i:.1,...o.light},lan:{x:0,y:0,i:0,...o.lan}});
const at=(c,cam,x,z,k=1,y=0)=>{place(c,cam,x,y,z);c.scale(k,k)};
const glow=(cam,x,y,i)=>{const p=screen(cam,x,y,11);return{x:p[0],y:p[1],i}};
const pop=(t,qs)=>{let v=0;for(const q of qs)if(t>=q)v=Math.max(v,t<q+.22?1:Math.exp(-(t-q-.22)*4.5));return v};
const TALL={...CR,hip:1.95,lean:0,hunch:0,neck:.1,tilt:0,br:.6,sw:.13,fl:[-.09,0],fr:[.1,0],al:[-.12,-.05],ar:[.12,.05],sp:.3,cu:.1,arm:.9,eyes:1.2};
const thing=(c,p,t,k=.72)=>{c.save();c.scale(k,k);creature(c,p,t);c.restore()};
const P0={...STAND,wind:0},SEAT={...STAND,wind:0,lh:1.5,lk:1.5,rh:1.35,rk:1.4,ra:.55,re:.9,la:.5,le:.9,lean:.03};
const stool=c=>{c.fillRect(-.36,-.5,.72,.07);c.fillRect(-.3,-.45,.06,.45);c.fillRect(.24,-.45,.06,.45)};
// the four sitters, drawn round x=0. gone = how many have been taken
function sitters(c,t,gone=0){const put=(x,f)=>{c.save();c.translate(x,0);f();c.restore()};
 if(gone<3)put(-1.35,()=>{human(c,{...P0,ra:.1},t,null)});
 if(gone<1)put(1.35,()=>{human(c,{...P0,d:-1,la:.1},t,null);});
 put(-.5,()=>{stool(c);if(gone<4){human(c,SEAT,t,null);c.fillRect(-.14,-1.93,.34,.38);c.fillRect(-.25,-1.6,.56,.06)}});
 put(.55,()=>{stool(c);if(gone<2)human(c,{...SEAT,d:-1},t,null)})}
const camera=(c,t)=>{for(const x of[-.5,.05,.5]){limb(c,[[0,-1.25],[x,0]],[.06,.035])}c.fillRect(-.3,-1.65,.55,.42);c.fillRect(-.5,-1.55,.22,.22);c.fillRect(-.56,-1.59,.07,.3)};
const backdrop0=(c,cam)=>{at(c,cam,0,10.8);c.fillRect(-9,-4.1,18,.12);for(const s of[-1,1]){c.beginPath();c.moveTo(s*3.5,-4.1);c.quadraticCurveTo(s*3.7,-2.2,s*4.6,-1.6);c.quadraticCurveTo(s*4.2,-.8,s*4.4,0);c.lineTo(s*7,0);c.lineTo(s*7,-4.1);c.fill()}};
const words=(s,y,a,col)=>c=>{if(a<=0)return;c.setTransform(1,0,0,1,0,0);c.font='88px Fell';c.letterSpacing='18px';c.textAlign='center';c.fillStyle=`rgba(${col.map(v=>Math.round(v*a))},${a})`;c.fillText(s,W/2+9,H*y)};
// a photograph, centred on 0,0. draw() paints black figures standing on y=0; dev = how far it has developed
function print(c,w,h,dev,draw,k){c.save();c.fillStyle='#000';c.fillRect(-w/2-.02,-h/2-.02,w+.04,h+.04);c.fillStyle='rgb(84,20,12)';c.fillRect(-w/2,-h/2,w,h);c.beginPath();c.rect(-w/2+.04,-h/2+.04,w-.08,h-.08);c.clip();
 c.fillStyle=`rgba(34,6,4,${.75*dev})`;c.fillRect(-w/2,h*.3,w,h);c.globalAlpha=dev;c.fillStyle='#000';c.translate(0,h*.36);c.scale(k,k);draw(c);c.restore();c.fillStyle='#000'}
// where it stands in each exposure: x, scale, pose, number of sitters already gone
const SHOT=[[3.0,.5,{},0],[2.1,.62,{tilt:.5},1],[.95,.74,{tilt:-.6,al:[-.9,-.4]},2],[-.95,.86,{lean:.25,tilt:.7,al:[.5,1.1],ar:[.8,1.3],mouth:.9},3]];
const picture=(i,t)=>c=>{const[x,k,p,g]=SHOT[i];c.translate(-.3,0);c.save();c.translate(Math.min(x,2.05),0);thing(c,{...TALL,...p},t,k*.78);c.restore();sitters(c,1,g)};

// ---------- A: four people, one camera.
function hsA(t){const cam={F:1500,x:lerp(1.2,.3,ss(0,9,t)),y:-1.6,z:lerp(-1.6,.2,ss(0,9,t)),hor:.58},duck=ss(6.6,7.6,t);
 const S=studio({cam,fade:ss(0,1.5,t),lan:glow(cam,-.9,-1.9,.75*flick(t))});
 S.layers=[{haze:.25,draw:c=>backdrop0(c,cam)},
 {rim:1.4,draw:c=>{at(c,cam,-1.2,8.4);sitters(c,t)}},
 {rim:1.6,draw:c=>{at(c,cam,2.7,7.4);camera(c,t)}},
 {rim:1.6,draw:c=>{at(c,cam,3.55,7.3);human(c,{...P0,d:-1,lean:.1+.35*duck,ra:1.1+.4*duck,re:.7,head:.1*duck},t,null)}},
 {draw:words('HOLD  STILL',.16,ss(1.6,2.8,t)*(1-ss(6.8,8,t)),[230,120,95])}];
 return S}

// ---------- B: four exposures.
function hsB(t){const Q=[1.6,4.8,8.0,11.2],n=Q.filter(q=>t>=q).length,f=pop(t,Q),cam={F:1500,x:lerp(.4,-.6,ss(0,13,t)),y:-1.6,z:lerp(0,1.5,ss(2,13,t)),hor:.58,roll:.025*ss(7,12,t)};
 const S=studio({cam,lan:glow(cam,-1.1,-1.8,lerp(.38*flick(t),2.0,f)),light:{i:.08+.7*f,c:mix(DIM,WHT,f)},fade:t>13.5?0:1});S.emb=mix(DIM,WHT,f);
 // people go in the dark after each flash
 const gone=t<Q[0]?0:Math.max(0,n-1+(t>Q[n-1]+1.3?1:0)),i=Math.max(0,n-1),[x,k,p]=SHOT[i];
 S.layers=[{haze:.25,draw:c=>backdrop0(c,cam)},
 {rim:1.4,draw:c=>{if(f<.16)return;at(c,cam,-1.2+x,i==3?8.0:9.3);thing(c,{...TALL,...p},t,k*1.1)}},
 {rim:1.4,draw:c=>{at(c,cam,-1.2,8.4);sitters(c,t,Math.min(gone,4))}},
 {rim:1.6,draw:c=>{at(c,cam,2.7,7.4);camera(c,t);at(c,cam,3.55,7.3);const up=n?ss(Q[n-1]+1.6,Q[n-1]+2.1,t):0;human(c,{...P0,d:-1,lean:.45-.4*up,ra:1.5-.5*up,re:.7,head:.1-.2*up},t,null)}}];
 return S}

const line=(c,cam,z)=>{at(c,cam,0,z);c.fillRect(-12,-2.75,24,.02)};
const dark=o=>{const S=studio({exp:1.7,...o});S.emb=RED;S.light.c=RED;S.amb=[.014,.001,.001];return S};
const lamp=(c,cam,x)=>{at(c,cam,x,9.5);c.fillRect(-.01,-6,.02,2.4);c.beginPath();c.moveTo(-.3,-3.4);c.lineTo(.3,-3.4);c.lineTo(.1,-3.7);c.lineTo(-.1,-3.7);c.fill();c.fillStyle='rgb(255,60,34)';c.beginPath();c.arc(0,-3.36,.1,0,7);c.fill();c.fillStyle='#000'};
const desk=(c,cam,x,z)=>{at(c,cam,x,z);c.fillRect(-1.3,-1.0,2.6,.1);c.fillRect(-1.2,-.95,.1,.95);c.fillRect(1.1,-.95,.1,.95);c.fillRect(-.55,-1.12,.9,.12);c.fillRect(.6,-1.4,.14,.4);c.fillRect(.82,-1.3,.12,.3)};

// ---------- C: the darkroom. The prints are hung in order.
function hsC(t){const px=[-3.9,-1.3,1.3,3.9],x=kf(t,[[0,-3.9],[1.8,-3.9],[2.8,-1.3],[4.4,-1.3],[5.4,1.3],[7,1.3],[7.9,3.9],[11,3.95]]),cam={F:1500,x,y:-1.75,z:lerp(3.0,3.9,ss(7.6,10.6,t)),hor:.5};
 const S=dark({cam,fade:ss(0,.6,t),lan:glow(cam,x*1.3,-2.6,.7*flick(t))});
 S.layers=[{haze:.2,draw:c=>{line(c,cam,8)}},
 {rim:1,draw:c=>{px.forEach((q,i)=>{at(c,cam,q,8,1,-1.78);c.rotate(.02*Math.sin(t*1.1+i*2));c.fillRect(-.5,-1.02,.05,.16);c.fillRect(.45,-1.02,.05,.16);print(c,2.25,1.75,1,picture(i,i==3&&t>9.3?jerk(t,6):1),.52)})}},
 {blur:14,draw:c=>{const h=x-1.35+.1*Math.sin(t);at(c,cam,h,5.4);human(c,{...P0,d:1,ra:1.3,re:.5},t,null)}}];
 return S}

// ---------- D: one more plate. He never took this one.
function hsD(t){const cam={F:1500,x:.01*noise(t*3,1),y:-1.6,z:lerp(.2,1.7,ss(0,8.5,t)),hor:.5},dev=ss(1.2,4.4,t),it=ss(4.6,7.0,jerk(t,5,.4));
 const S=dark({cam,fade:t>8.7?0:ss(0,.4,t),lan:glow(cam,0,-1.6,.6*flick(t))});
 S.layers=[{rim:1.2,draw:c=>{at(c,cam,.0,6,1,-1.6);c.rotate(-.03+.012*Math.sin(t*1.6));c.fillRect(-1.95,-1.4,3.9,2.8);
   print(c,3.3,2.2,dev,c=>{c.save();c.translate(-2.6,0);c.fillRect(1.6,-1,2.6,.1);c.fillRect(1.7,-.95,.1,.95);c.fillRect(4,-.95,.1,.95);c.fillRect(2.3,-1.12,.9,.12);c.fillRect(-2,-2.75,9,.02);for(const q of[2.4,3.5,4.6])c.fillRect(q,-2.7,.8,.6);
     c.save();c.translate(1.75,0);human(c,{...P0,ra:1.1,re:.4,lean:.15,head:.25},1,null);c.restore();
     if(it>0){c.globalAlpha=it*dev;c.translate(.75,0);thing(c,{...TALL,lean:.2,tilt:.5*ss(6.8,7,t),al:[.7,1.2],ar:[1.0,1.4],mouth:1.1*ss(7.2,7.8,t)},t,.62)}c.restore()},.68)}},
 {rim:2,draw:c=>{for(const s of[-1,1]){at(c,cam,s*1.95+.012*noise(t*18,s+3)*ss(5,6,t),5.8,1,-1.0);limb(c,[[s*1.6,2],[s*.5,.6],[0,.12]],[.34,.24,.17]);for(let i=0;i<4;i++)limb(c,[[0,.1-i*.09],[-s*.2,-.02-i*.11],[-s*.36,.02-i*.1]],[.1,.075,.04])}}}];
 return S}

// ---------- E: he turns round. The only light he has is the flash.
function hsE(t){const Q=[4.0,5.6,7.0,8.1],n=Q.filter(q=>t>=q).length,f=pop(t,Q),out=ss(2.9,3.0,t);
 const rise=ss(.6,2.6,jerk(t,5,.35)),cam={F:1500,x:.02*noise(t*12,5)*out,y:-1.6,z:lerp(-.1,.7,ss(0,9,t)),hor:.57,roll:-.03*out};
 const S=dark({cam,lan:glow(cam,.2,-1.9,out?1.9*f:.6*flick(t)),light:{i:out?.7*f:.1},fade:t>8.75?0:1});if(out){S.emb=mix(RED,WHT,f);S.light.c=mix(RED,WHT,f)}
 const X=[-2.7,-1.7,-.75,.35][Math.max(0,n-1)],near=n==4;
 S.layers=[{haze:.2,draw:c=>{line(c,cam,9.6);for(const q of[-4.4,-2.9,2.8,4.3]){at(c,cam,q,9.6);c.fillRect(-.5,-2.7,1,.75)}}},
 {draw:c=>{if(!out)lamp(c,cam,.4)}},
 {rim:1.5,draw:c=>{if(out&&f<.12)return;if(!out){if(rise<=0)return;at(c,cam,-2.7,8.4);thing(c,{...TALL,hip:lerp(.8,1.95,rise),lean:lerp(1.2,.15,rise),neck:-.2,br:1,al:[.1,.4],ar:[.3,.6]},t,.85);return}
   at(c,cam,near?-.35:X,near?2.9:8.2,1,near?1.55:0);thing(c,{...TALL,br:1,lean:near?.1:.12*n,tilt:[.6,-.7,.5,0][n-1],al:[.3+.45*n,.6+.45*n],ar:[.5+.4*n,.8+.45*n],mouth:.4*n,sp:.55,arm:1},t,.85)}},
 {rim:1.6,draw:c=>{desk(c,cam,2.6,7.8);const back=ss(2.0,2.3,t);if(near)return;at(c,cam,1.35+.18*n,7.7);human(c,{...P0,d:back>.5?-1:1,lean:back?-.12:.15,head:back?-.2:.25-.2*ss(1,1.6,t),ra:back?1.5:1.1,re:.4,dx:.012*noise(t*22,2)*back},t,null);if(back>.5){c.fillRect(-.84,-1.53,.26,.2);c.beginPath();c.ellipse(-.86,-1.64,.07,.17,0,0,7);c.fill()}}}];
 return S}

// ---------- F: the portrait in the window. Everyone is in it now.
function hsF(t){const cam={F:1500,x:0,y:-1.75,z:lerp(-.6,2.5,ss(.5,7,t)),hor:.5},f=pop(t,[7.6]),look=ss(5.2,5.5,jerk(t,8));
 const S=studio({cam,fade:t>8.3?0:ss(0,1,t),lan:glow(cam,0,-2,lerp(.65*flick(t),2.2,f)),light:{i:.1+.6*f,c:mix(DIM,WHT,f)}});S.emb=mix(DIM,WHT,f);
 S.layers=[{rim:1.3,draw:c=>{at(c,cam,0,8,1,-1.8);c.fillRect(-2.5,-1.65,5,3.3);c.fillStyle='rgb(26,5,3)';c.fillRect(-2.36,-1.51,4.72,3.02);c.fillStyle='#000';c.fillRect(-2.22,-1.37,4.44,2.74);
   print(c,4.2,2.5,1,c=>{sitters(c,1,0);c.save();c.translate(2.25,0);human(c,{...P0,d:-1},1,null);c.restore();c.save();c.translate(-2.3,0);thing(c,{...TALL,al:[.9,1.5],ar:[-.1,0],tilt:look*.9,neck:.1-.3*look,mouth:1.2*ss(6.3,6.9,t),eyes:.4+look},t,.62);c.restore()},.74)}}];
 if(t>8.3)S.layers=[{draw:words('ONE  MORE',.52,ss(8.7,9.4,t)*(1-ss(10.3,10.9,t)),[235,60,40])}],S.fade=1,S.lan.i=0,S.light.i=0,S.amb=[0,0,0];
 return S}

ORDER=[['A',hsA],['B',hsB],['C',hsC],['D',hsD],['E',hsE],['F',hsF]];
