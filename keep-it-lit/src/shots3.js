// EPISODE 3 — "Shadow for Sale". Continues from episode 2 (needs shots2.js). Moonlight, then gold.
DURATION=80;CUT={R:0,A:12,B:23,C:34,D:46,E:58,F:68};
const KID=.75,carried={ra:1.0,re:.55,ls:1.25};
// ---------- R: where episode 2 ended. The oil runs low; the folded thing gets up.
function e3R(t){const cam={F:1500,x:lerp(-.4,-1.3,ss(6.5,11,t)),y:-1.55,z:lerp(-.4,1.0,ss(0,12,t)),hor:.55};
 const S={cam,light:{x:.56,y:.38,i:.95-.25*ss(6,10,t),r:.22},rk:.85,fade:ss(0,1.2,t)};
 const lan=flick(t)*(1-.55*ss(1.5,6,t))*gutter(t,[[2.6,2.8],[4.3,4.6]]),walk=Math.max(0,t-5.2),w=walkPose(walk*.75);
 const K={...STAND,...(walk>0?w:{}),...carried,d:walk>0?1:-1,head:walk>0?.08:.35*ss(2.4,3,t),lan,swing:.15*Math.sin(walk*5),wind:.1};
 const rise=ss(7.0,9.6,jerk(t,5,.35)),hat=ss(9.9,10.0,t);
 const lie={...CR,hip:.55,lean:1.4,hunch:.5,neck:-1.4,tilt:2.2,fl:[-.8,0],fr:[.2,0],bend:[-1,1],al:[-1.8,-1.2],ar:[-1.4,-.6],br:1.3,sw:.2};
 const up={...CR,hip:1.95,lean:.12,hunch:.2,neck:-.2,tilt:.3,br:.5,al:[-.3,.2],ar:[.9,1.4]};
 const M={...STAND,d:1,lean:.12,head:.15*ss(10.6,11,t),ra:1.1,re:.5,wind:.12};
 S.layers=[
 {haze:.76,fog:.5,top:.4,draw:c=>{wood(c,cam,t,50,16,66,511,{s:1.2});ground(c,cam,48,{t})}},
 {haze:.45,fog:.55,top:.45,draw:c=>{wood(c,cam,t,30,11,42,531,{gap:[-3,4]});ground(c,cam,30,{t})}},
 {haze:.05,fog:.36,top:.6,rim:.9,draw:c=>{ground(c,cam,9.8,{t,g:.2});if(!hat){at(c,cam,-3.0,9.4);creature(c,mix(lie,up,rise),t);if(rise>.9){at(c,cam,-2.2,9.4,1.3,-lerp(.1,3.4,ss(9.3,9.9,t)));c.beginPath();c.ellipse(0,0,.46,.055,0,0,7);c.fill();c.fillRect(-.16,-.36,.32,.36)}}else{at(c,cam,-3.0,9.4,1.6);merchant(c,M,t)}}},
 {rim:1.2,fog:.18,top:.7,draw:c=>{rooted(c,cam,1.6,8.6,{...planted,turn:kf(t,[[3.4,1],[3.7,-1]]),head:kf(t,[[3,-.3],[4,.2]])},t)}},
 {rim:1.3,fog:.1,draw:c=>{place(c,cam,-.1+walk*.75,0,8.0);c.scale(KID,KID);human(c,K,t,S);ground(c,cam,7.7,{t,g:.25,dy:.08})}},
 {blur:9,fog:.3,top:.7,draw:c=>{tree(c,cam,-5.6,9,9,{t,s:.8});tree(c,cam,5.6,10,12,{t,s:.85})}},
 {draw:title('KEEP IT LIT  ·  III',.93,ss(1,2.2,t)*(1-ss(5.5,6.8,t)),t)}];
 return S}
const GOLD=[1,.70,.24],GAMB=[.022,.013,.003],GEMB=[1,.55,.12];
const gold=o=>({amb:GAMB,emb:GEMB,...o,light:{c:GOLD,...o.light}});
const banner=(s,y,a,t)=>c=>{if(a<=0)return;c.setTransform(1,0,0,1,0,0);c.font='82px Fell';c.letterSpacing=(14+t)+'px';c.textAlign='center';c.fillStyle=`rgba(${Math.round(170*a)},${Math.round(100*a)},${Math.round(14*a)},${a})`;c.fillText(s,W/2+10,H*y)};
const at=(c,cam,x,z,k=1,y=0)=>{place(c,cam,x,y,z);c.scale(k,k)};
// where the head of a standing puppet ends up, for hats
function headAt(p){const q={...STAND,...p},J=(a,k)=>Math.cos(a)*.45+Math.cos(a-k)*.45,hy=-(Math.max(J(q.lh,q.lk),J(q.rh,q.rk))+.06)-q.bob,sh=[Math.sin(q.lean)*.56,-Math.cos(q.lean)*.56],na=q.lean+q.head*.6,n=.13+q.neck;return[(sh[0]+Math.sin(na)*n)*(q.d||1),hy+sh[1]-Math.cos(na)*n]}
function merchant(c,p,t){human(c,p,t,null);const h=headAt(p);c.save();c.translate(h[0],h[1]-.19);c.rotate((p.head||0)*(p.d||1));c.beginPath();c.ellipse(0,0,.46,.055,0,0,7);c.fill();c.beginPath();c.moveTo(-.19,0);c.lineTo(-.12,-.34);c.lineTo(.02,-.30);c.lineTo(.15,-.42);c.lineTo(.19,0);c.fill();c.restore()}
// a little bought shadow, hanging or bottled
function doll(c,x,y,k,i,t,kick=0){c.save();c.translate(x,y);c.scale(k,k);const s=Math.sin(t*(2+kick*7)+i*1.7)*(.12+kick*.5);human(c,{...STAND,la:-.5-s-kick*1.6,ra:.5+s+kick*1.6,le:-.2,re:.2,lh:.15+s*.5,rh:-.15-s*.5,wind:.02,dx:0,hipY:0},t+i,null);c.restore()}
function cart(c,cam,x,z,t,roll){at(c,cam,x,z);c.lineWidth=.07;for(const w of[-.75,.75]){c.beginPath();c.arc(w,-.36,.33,0,7);c.stroke();for(let i=0;i<3;i++){const a=roll+i*1.047;c.beginPath();c.moveTo(w+Math.cos(a)*.33,-.36+Math.sin(a)*.33);c.lineTo(w-Math.cos(a)*.33,-.36-Math.sin(a)*.33);c.lineWidth=.025;c.stroke();c.lineWidth=.07}}
 c.fillRect(-1.15,-.82,2.3,.2);c.fillRect(-1.05,-2.95,.09,2.2);c.fillRect(.96,-2.95,.09,2.2);c.beginPath();c.moveTo(-1.35,-2.85);c.quadraticCurveTo(0,-3.55,1.35,-2.85);c.lineTo(1.35,-2.75);for(let i=8;i>=0;i--)c.lineTo(-1.35+i*.3375,i%2?-2.62:-2.78);c.fill();
 c.lineWidth=.012;for(let i=0;i<4;i++){const px=-.75+i*.5,s=.07*Math.sin(t*2.1+i*1.9),y=-2.05+hash(i)*.15;c.beginPath();c.moveTo(px,-2.8);c.lineTo(px+s,y-.45);c.stroke();doll(c,px+s,y,.36,i,t)}
 lantern(c,[1.3,-2.75],.1*Math.sin(t*1.7),0,null,t,1.1)}
const stall=(c,cam,x,z,i)=>{at(c,cam,x,z);c.fillRect(-1.5,-2.4,.1,2.4);c.fillRect(1.4,-2.4,.1,2.4);c.fillRect(-1.5,-.9,3,.14);c.beginPath();c.moveTo(-1.8,-2.3);c.lineTo(-1.2,-3.0-hash(i)*.4);c.lineTo(1.2,-3.0-hash(i)*.4);c.lineTo(1.8,-2.3);for(let k=10;k>=0;k--)c.lineTo(-1.8+k*.36,k%2?-2.12:-2.3);c.fill();for(let k=0;k<5;k++){c.beginPath();c.arc(-1+k*.5,-1.02,.12+.07*hash(i+k),0,7);c.fill()}};
const town=(c,cam,z,list,t)=>{for(const[x,s]of list){at(c,cam,x,z,s,.05);house(c,0,t)}};
const backdrop=(cam,t)=>[{haze:.72,fog:.4,top:.4,draw:c=>{town(c,cam,48,[[-22,1],[-12,.85],[-2,1.1],[9,.9],[19,1.05]],t);ground(c,cam,46,{t,g:.1})}},
 {haze:.34,fog:.36,top:.5,par:.1,rim:.5,draw:c=>{for(let i=-4;i<5;i++)stall(c,cam,i*5.2+hash(i+9),27,i+9);ground(c,cam,27,{t,g:.1})}}];
const walker=(c,cam,i,t,z,speed,x0,k=1,cast=1)=>{const x=x0+t*speed,w=walkPose(Math.abs(t*speed)+i);at(c,cam,x,z,k);human(c,{...w,d:Math.sign(speed),la:-.3*Math.sin(w.f),ra:.3*Math.sin(w.f),re:.3,lean:.05,wind:.08},t+i,null)};

// ---------- A: the market. A cart of other people's shadows.
function e3A(t){const X=-6+t*.62,cam={F:1500,x:lerp(-2.6,1.2,ss(0,11,t)),y:lerp(-3.4,-1.9,ss(0,8,t)),z:lerp(-3.5,.8,ss(0,11,t)),hor:.57};
 const S=gold({cam,light:{x:.66,y:.40,i:lerp(.35,1,ss(0,3.5,t)),r:.2},fade:ss(.2,2,t),rk:.75});
 const w=walkPose(t*.62),P={...w,lean:.14,la:-.2*Math.sin(w.f),ra:1.1,re:.5,head:kf(t,[[8,0],[8.5,-.25]]),turn:1,wind:.14};
 S.layers=[...backdrop(cam,t),
 {haze:.1,fog:.3,top:.6,par:.2,rim:1,draw:c=>{ground(c,cam,13,{t,g:.12});cart(c,cam,X-1.9,12.6,t,t*1.9);at(c,cam,X,12.4,1.45);merchant(c,P,t)}},
 {fog:.15,top:.7,rim:1.2,draw:c=>{const go=Math.min(t,8.5),w=walkPose(go*.8);at(c,cam,-7.6+go*.8,10.6,KID);human(c,{...STAND,...(t<8.5?w:{}),...carried,d:1,lan:.3*flick(t)*gutter(t,[[6,6.2],[9.4,9.6]]),swing:.12*Math.sin(go*5)},t,S)}},
 {haze:0,fog:.15,blur:11,top:.75,par:.35,draw:c=>{for(let i=0;i<2;i++)walker(c,cam,i,t,6.6,(i?-.5:.6),i?5.5:-8.5,1.1)}},
 {draw:banner('SHADOW  FOR  SALE',.2,ss(2,3.4,t)*(1-ss(7,8.4,t)),t)}];
 return S}

// the wall where the deal happens
const WZ=10.5,seller={...STAND,d:1,wind:.05,lean:.02,head:.05,la:.05,ra:.1,re:.15};
const cast=(cam,x,p,t,k=1.55,z=8.45,extra)=>({shadow:1,blur:5,draw:c=>{at(c,cam,x,z,k);c.transform(1,0,-.62,1,0,0);human(c,p,t,null);if(extra)extra(c)}});
// ---------- B: the offer.
function e3B(t){const cam={F:1500,x:lerp(-.5,.3,ss(0,11,t)),y:-1.55,z:lerp(-.3,1.3,ss(0,11,t)),hor:.55};
 const S=gold({cam,light:{x:.56,y:.36,i:.85,r:.3},rk:.6});
 const nod=Math.sin(ss(8.4,9.6,t)*Math.PI*2),offer=ss(2.4,3.0,jerk(t,6,.5));
 const C={...seller,head:.05+.18*ss(4,4.6,t)+.2*nod,re:.15+1.1*ss(5.6,6.2,t),ra:.1+.6*ss(5.6,6.2,t),dx:0};
 const M={...STAND,d:-1,lean:lerp(.06,.34,offer),head:.15,ra:lerp(.3,1.35,offer),re:.2,la:-.5*ss(6,6.6,t),le:-.3,wind:.08,neck:.14*ss(9.6,10.1,jerk(t,8))};
 S.layers=[...backdrop(cam,t),
 cast(cam,-1.5,C,t,1.2),
 {haze:.0,fog:.16,top:.7,rim:1.2,draw:c=>{ground(c,cam,8.6,{t,g:.1});at(c,cam,-.7,8.4);lantern(c,[0,-.5],0,lerp(.2,1,ss(4,7,t))*flick(t),S,t,1.3);at(c,cam,-1.5,8.4,KID);human(c,C,t,null);at(c,cam,1.2,8.4,1.5);merchant(c,M,t)}},
 {rim:1,draw:c=>{if(t<3.3||t>7.6)return;at(c,cam,-.52,8.25,1,-1.02);c.rotate(-.9*ss(3.3,3.9,t)*(1-ss(7,7.6,t)));c.beginPath();c.ellipse(.16,0,.17,.12,0,0,7);c.fill();c.fillRect(-.08,-.035,.12,.07);if(t>3.9&&t<7){at(c,cam,-.7,8.25);c.fillStyle='rgba(255,185,60,.9)';for(let i=0;i<9;i++){const a=(t*1.9+i/9)%1;c.beginPath();c.ellipse(.07*(1-a)+.008*noise(t*9+i,1),-1.0+.52*a*a,.012,.03,0,0,7);c.fill()}c.fillStyle='#000'}}}];
 return S}

// ---------- C: the cut. It does not want to go.
function e3C(t){const cam={F:1500,x:lerp(.3,-.2,ss(0,12,t)),y:-1.45,z:lerp(.6,2.0,ss(0,6,t))-.8*ss(8,12,t),hor:.56,roll:-.05*ss(3,8,t)};
 const S=gold({cam,light:{x:.55,y:.34,i:lerp(.9,.55,ss(3,9,t)),r:.3},rk:.7});
 const kneel=ss(.3,1.4,jerk(t,6,.4))*(1-ss(7.2,8,t)),free=ss(3.8,4.2,t),fight=ss(4.2,5,t)*(1-ss(8.6,9.4,t)),drag=ss(6.0,9.2,jerk(t,5,.45));
 const C={...seller,head:lerp(.1,.3,kneel)-.3*free,lean:-.08*ss(3.9,4.3,t)+.16*ss(8,10,t),ra:.7,re:1.2,dx:.008*noise(t*18,1)*fight};
 const Sh={...C,ra:lerp(.7,2.7,fight)+.4*Math.sin(t*9)*fight,re:.4,la:lerp(.05,-2.6,fight)+.4*Math.cos(t*8)*fight,le:-.3,lh:.1+.5*Math.sin(t*7)*fight,rh:-.1-.4*Math.cos(t*6)*fight,lk:.6*fight,head:-.5*fight,neck:.3*fight,wind:.1};
 const M={...STAND,d:-1,lh:lerp(.1,1.4,kneel),lk:lerp(.06,2.3,kneel),rh:lerp(-.1,.3,kneel),rk:lerp(.04,1.9,kneel),lean:lerp(.1,.55,kneel),head:.3,ra:lerp(.3,.9,kneel),re:.3,la:lerp(0,1.0,ss(6,7,t)),le:.5,wind:.06};
 const snip=Math.max(0,Math.sin(t*9))*(t<4&&t>1.4?1:0);
 S.layers=[...backdrop(cam,t),
 {shadow:1,blur:5,draw:c=>{const k=1.2*(1-.78*drag);at(c,cam,lerp(-1.35,1.45,drag),8.45,k,lerp(0,-1.1,drag)-.35*free*(1-drag));c.transform(1,0,-.62*(1-drag),1,0,0);c.rotate(.8*drag+.15*Math.sin(t*11)*fight);human(c,Sh,t,null)}},
 {fog:.16,top:.7,rim:1.2,draw:c=>{ground(c,cam,8.6,{t,g:.1});c.globalAlpha=1;at(c,cam,-2.05,8.4);lantern(c,[0,-.5],0,flick(t),S,t,1.3);at(c,cam,-1.35,8.4,KID);human(c,C,t,null);at(c,cam,.55,8.35,1.5);merchant(c,M,t)}},
 {rim:1.4,draw:c=>{if(t<1.2||t>6)return;at(c,cam,-.95,8.2,1,-.12);const o=.12+.35*snip;c.lineWidth=.028;for(const s of[-1,1]){limb(c,[[0,0],[-.42*Math.cos(o),s*.42*Math.sin(o)]],[.03,.003]);limb(c,[[0,0],[.2*Math.cos(o),-s*.2*Math.sin(o)]],[.02,.016]);c.beginPath();c.arc(.26*Math.cos(o),-s*.26*Math.sin(o),.07,0,7);c.stroke()}}},
 {rim:1,draw:c=>{const a=ss(8.6,9,t);if(t<5.6)return;at(c,cam,1.45,8.25,1,-1.0);jar(c,t,.36,false);if(t>9.1){c.fillRect(-.19,-.55,.38,.07)}}}];
 return S}
function jar(c,t,glow,kid,i=0,kick=0){const g=c.createRadialGradient(0,-.22,.02,0,-.22,.34);g.addColorStop(0,`rgba(255,180,50,${glow})`);g.addColorStop(1,'rgba(255,150,30,0)');c.fillStyle=g;c.fillRect(-.34,-.56,.68,.68);c.fillStyle='#000';
 c.lineWidth=.022;c.beginPath();c.moveTo(-.11,-.5);c.lineTo(-.11,-.45);c.quadraticCurveTo(-.2,-.42,-.2,-.3);c.lineTo(-.2,.0);c.quadraticCurveTo(-.2,.06,-.13,.06);c.lineTo(.13,.06);c.quadraticCurveTo(.2,.06,.2,0);c.lineTo(.2,-.3);c.quadraticCurveTo(.2,-.42,.11,-.45);c.lineTo(.11,-.5);c.stroke();if(kid)doll(c,0,-.13,.2,i,t,kick)}

// ---------- D: nobody sees you.
function e3D(t){const cam={F:1500,x:lerp(-.6,.5,ss(0,12,t)),y:-1.55,z:lerp(.2,1.6,ss(0,12,t)),hor:.55};
 const S=gold({cam,light:{x:.48,y:.38,i:.95,r:.25},rk:.65});
 const fade=ss(2,11,t),wave=ss(2.4,2.9,t)*(1-ss(5.4,5.9,t)),grab=ss(6.4,7,t)*(1-ss(8,8.4,t)),look=ss(9.2,9.5,jerk(t,8));
 const C={...seller,d:kf(t,[[6,1],[6.05,-1]]),ra:lerp(.1,2.6,wave)+.35*wave*Math.sin(t*10)+1.3*grab,re:.3,lean:.15*grab+.12*look,head:lerp(0,.3,look),la:.1+1.4*grab,le:.3*grab};
 const crowd=(z,n,seed,k)=>c=>{for(let i=0;i<n;i++){const dir=(i+seed)%2?1:-1,x0=-dir*(4+((i*2.9+seed)%9));walker(c,cam,i+seed,t,z+.1*i,dir*(.75+.25*hash(i+seed)),x0,k)}};
 S.layers=[...backdrop(cam,t),
 {shadow:1,blur:6,draw:c=>{for(const[i,x,s]of[[0,-4,.7],[1,2,-.6],[2,6,-.8]]){const v=s,px=x+t*v,w=walkPose(Math.abs(t*v));at(c,cam,px,11.25,1.3);c.transform(1,0,-.62,1,0,0);human(c,{...w,d:Math.sign(v),wind:.05},t,null)}}},
 {haze:.12,fog:.2,top:.65,rim:.9,draw:c=>{ground(c,cam,11.6,{t,g:.1});crowd(11,4,3,1.05)(c)}},
 {haze:.62*fade,rim:1.2*(1-fade)+.3,draw:c=>{at(c,cam,.0,9,KID);human(c,C,t,null)}},
 {rim:1.3,draw:c=>{at(c,cam,-.5,8.9);lantern(c,[0,-.5],0,flick(t),S,t,1.3)}},
 {fog:.15,top:.7,rim:1,draw:c=>{ground(c,cam,7.6,{t,g:.15,dy:.06});crowd(7.8,3,0,1.1)(c)}}];
 return S}

// ---------- E: the tent. The jars are awake.
function e3E(t){const cam={F:1500,x:lerp(-1.0,.35,ss(0,7,t)),y:-1.55,z:lerp(.2,1.8,ss(3,10,t)),hor:.55,roll:.02};
 const open=ss(6.6,7.0,jerk(t,8,.4)),flood=ss(7.0,9.6,t);
 const S={cam,room:1,wallZ:10,amb:[.014,.009,.002],emb:GEMB,exp:2.0,rk:1.0,light:{x:.5,y:.3,i:.14,c:GOLD},lan:{x:W*.55,y:H*.5,i:.55+.06*noise(t*5,2)+.3*flood}};
 const kick=ss(2.6,3.4,t),w=walkPose(Math.min(t,5)*.5),C={...STAND,...(t<5?w:{}),d:1,lean:.22,head:-.05,ra:lerp(.5,1.55,ss(5.2,6.2,t)),re:.4,la:-.1,wind:.04};
 S.layers=[
 {haze:0,rim:.9,draw:c=>{for(let r=0;r<3;r++){at(c,cam,0,9.6,1,-.55-r*.95);c.fillRect(-4.6,.06,9.2,.08);for(let i=0;i<10;i++){const x=-4.1+i*.9+.2*hash(r*7+i);c.save();c.translate(x,0);jar(c,t,.55,true,r*11+i,kick*(1-flood*.0));c.fillRect(-.14,-.55,.28,.06);c.restore()}}}},
 {rim:1.3,draw:c=>{const x=-3.6+Math.min(t,5)*.5*1.1;at(c,cam,x,7.4,KID);human(c,C,t,null);at(c,cam,x-.55,7.45);lantern(c,[0,-.45],0,.8*flick(t),null,t,1.2);at(c,cam,.0,7.3,1,-.8);c.fillRect(-.6,0,1.2,.08);c.fillRect(-.52,0,.08,.8);c.fillRect(.44,0,.08,.8);at(c,cam,.0,7.3,1.5,-.9);jar(c,t,.75,flood<.05,3,kick);c.save();c.translate(.02+.35*open,-.54-.5*open);c.rotate(1.4*open);c.fillRect(-.15,-.03,.3,.07);c.restore()}},
 {shadow:1,blur:4,draw:c=>{if(flood<=0)return;for(let i=0;i<16;i++){const a=clamp((t-7-i*.09)/2.2);if(a<=0)continue;const an=(hash(i)-.5)*3.6,x=Math.sin(an)*5*a,y=-1.6-Math.cos(an)*1.8*a-.3*Math.sin(t*3+i);at(c,cam,x,9.5,.25+1.0*a,y);c.rotate(an*.6*a+.2*Math.sin(t*4+i));doll(c,0,.5,1,i,t,1)}}}];
 S.fade=ss(0,.5,t);return S}

// ---------- F: collection day. And the one that came home is not quite theirs.
function e3F(t){const home=t>6.0;const cam={F:1500,x:home?lerp(-.2,.3,ss(6,12,t)):0,y:home?-1.5:-2.0,z:home?lerp(.8,2.0,ss(6,11,t)):lerp(0,1.0,ss(0,6,t)),hor:.55,roll:home?0:.04};
 const S=gold({cam,light:{x:.52,y:.36,i:home?lerp(.5,1,ss(6,7.5,t)):.9,r:.28},rk:.75});
 if(!home){const fall=ss(2.6,2.9,jerk(t,8)),sink=ss(3.6,5.6,jerk(t,6,.4));
  const M={...STAND,d:-1,lean:-.2*ss(.6,1.4,t),head:-.3,ra:.3+2.2*ss(.6,1.2,t)+.3*Math.sin(t*11),re:.4,la:-.3-2.2*ss(1,1.6,t)+.3*Math.cos(t*9),wind:.2,dx:.02*noise(t*16,3)};
  S.layers=[...backdrop(cam,t),
  {fog:.2,top:.65,rim:1.1,draw:c=>{ground(c,cam,9.2,{t,g:.1});if(t<2.75){at(c,cam,0,9,1.6);merchant(c,M,t)}else{const cr={...CR,hip:lerp(2.0,.5,sink),lean:lerp(.1,1.3,sink),hunch:.3,neck:-.6,tilt:1.4*Math.sin(t*9)*(1-sink)+1.6*sink,al:[-2.2+sink,-2.6+sink],ar:[2.2-sink,2.7-sink],fl:[-.4,0],fr:[.4,0],bend:[-1,1],eyes:1.2,mouth:1.6,br:1-.5*sink};at(c,cam,0,9);creature(c,cr,t);
     at(c,cam,.9+1.0*fall,9,1.6,-.15-1.7*(1-ss(2.75,3.5,t)));c.rotate(.3*fall);c.beginPath();c.ellipse(0,0,.46,.055,0,0,7);c.fill();c.beginPath();c.moveTo(-.19,0);c.lineTo(-.12,-.34);c.lineTo(.02,-.3);c.lineTo(.15,-.42);c.lineTo(.19,0);c.fill()}}},
  {shadow:1,blur:4,draw:c=>{for(let i=0;i<18;i++){const a=ss(0,4.6,t-i*.08),r=lerp(6,.35+.5*hash(i),a),an=i*.9+t*(.9+a*2);at(c,cam,Math.cos(an)*r,8.9,.55+.3*hash(i+4),-1.6+Math.sin(an)*r*.45+1.2*sink);c.rotate(Math.sin(t*5+i)*.6);doll(c,0,.5,1,i,t,1)}}}];
  S.fade=1-ss(5.6,6,t);return S}
 const u=t-6,wave=ss(.7,1.0,u)*(1-ss(2.1,2.4,u)),late=ss(.7,1.0,u-.7)*(1-ss(2.1,2.4,u-.7)),own=ss(3.3,3.6,jerk(u,8,.4));
 const C={...seller,ra:.1+2.5*wave,re:.3+.2*wave*Math.sin(u*9),head:.05+.2*ss(.5,.9,u)*(1-wave)};
 const Sh={...C,ra:lerp(.1+2.5*late,2.5,own),re:.3,head:lerp(C.head,-.5,own),neck:.35*own,la:lerp(.05,-2.5,own),le:-.3*own,turn:1};
 const horns=c=>{if(own<=0)return;const h=headAt(Sh);for(const s of[-1,1])twig(c,[h[0]+s*.1,h[1]-.22],Math.PI-s*.5,.6*own,s>0?3:4)};
 S.layers=[...backdrop(cam,t),
 cast(cam,-.9,Sh,t,.95+.12*own,8.45,horns),
 {fog:.16,top:.7,rim:1.2,draw:c=>{ground(c,cam,8.6,{t,g:.1});at(c,cam,-.9,8.4,KID);human(c,C,t,null);at(c,cam,-2.5,8.4);lantern(c,[0,-.5],0,.95*flick(t),S,t,1.3)}},
 {draw:banner('NO  REFUNDS',.93,ss(4.2,4.8,u),u-3)}];
 S.fade=t>11.7?0:ss(6,6.5,t);return S}

ORDER=[['R',e3R],['A',e3A],['B',e3B],['C',e3C],['D',e3D],['E',e3E],['F',e3F]];
