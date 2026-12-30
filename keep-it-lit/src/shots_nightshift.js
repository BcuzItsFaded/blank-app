// THE NIGHT SHIFT — a watchman counts the mannequins. Each round there is one more.
DURATION=64;CUT={A:0,B:9,C:21,D:33,E:43,F:53};
const COLD=[.55,.76,1],NAMB=[.004,.008,.015],NEMB=[.38,.66,.95];
const night=o=>({cam:o.cam,room:1,wallZ:10,amb:NAMB,emb:NEMB,exp:2.0,rk:.8,lan:{x:0,y:0,i:0},...o,light:{c:COLD,x:.5,y:.2,i:.16,...o.light}});
const put=(c,cam,x,z,k=1,y=0)=>{place(c,cam,x,y,z);c.scale(k,k)};
const POSES=[[-.25,.1,2.3,.5],[.5,1.2,-.3,.1],[-1.5,-.2,1.5,.2],[.15,.05,-.15,.05],[-.6,1.5,.3,-.2],[2.7,.2,-.2,0]];
// shop dummy on a stand; f is the way its face points (-1..1)
function dummy(c,i,f=1){const[a,b,d,e]=POSES[i%6];c.fillRect(-.24,-.05,.48,.05);c.fillRect(-.022,-.9,.044,.88);
 for(const g of[-1,1])limb(c,[[g*.09,-.98],[g*.11,-.53],[g*.12,-.08]],[.085,.055,.03]);
 limb(c,[[0,-.95],[0,-1.2],[0,-1.46],[0,-1.56]],[.14,.09,.19,.12]);
 for(const[g,u,v]of[[-1,a,b],[1,d,e]]){const s=[g*.17,-1.5],q=bone(s,u,.32),h=bone(q,u+v,.3);limb(c,[s,q,h],[.05,.036,.022]);limb(c,[h,bone(h,u+v,.08)],[.025,.008])}
 limb(c,[[0,-1.56],[0,-1.68]],[.045,.04]);c.beginPath();c.ellipse(f*.02,-1.82,.11,.15,f*.08,0,7);c.fill();c.beginPath();c.moveTo(f*.11,-1.87);c.lineTo(f*.175,-1.79);c.lineTo(f*.1,-1.76);c.fill()}
// the thing, holding a shop pose
const POSED={...CR,hip:1.95,lean:0,hunch:0,neck:0,tilt:0,br:0,sw:.13,fl:[-.09,0],fr:[.1,0],al:[-.35,-.15],ar:[2.2,2.7],sp:.25,cu:.1,arm:.8};
const thing=(c,cam,x,z,p,t,k=.66)=>{put(c,cam,x,z,k);creature(c,p,t)};
// watchman: peaked cap and a torch in the leading hand
const GUARD={...STAND,ra:1.35,re:.2,la:.1,wind:.02,lean:.04};
function guard(c,p,t){human(c,p,t,null);const q={...STAND,...p},J=(a,k)=>Math.cos(a)*.45+Math.cos(a-k)*.45,hy=-(Math.max(J(q.lh,q.lk),J(q.rh,q.rk))+.06)-q.bob,sh=[Math.sin(q.lean)*.56,-Math.cos(q.lean)*.56],na=q.lean+q.head*.6,n=.13+q.neck,d=q.d||1;
 c.save();c.translate((sh[0]+Math.sin(na)*n)*d,hy+sh[1]-Math.cos(na)*n-.2);c.scale(d*(q.turn<0?-1:1),1);c.beginPath();c.moveTo(-.16,0);c.lineTo(-.13,-.13);c.lineTo(.13,-.15);c.lineTo(.17,-.03);c.lineTo(.27,0);c.lineTo(.26,.03);c.lineTo(-.16,.03);c.fill();c.restore()}
// torch beam from the watchman to a spot on the wall; also lights the wall there
function beam(cam,S,from,to,on){S.lan={x:screen(cam,to[0],to[1],10)[0],y:screen(cam,to[0],to[1],10)[1],i:1.05*on};
 return{draw:c=>{if(on<.03)return;const a=screen(cam,...from),b=screen(cam,to[0],to[1],10),r=cam.F/(10-cam.z)*.85,dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,nx=-dy/l*r,ny=dx/l*r;c.setTransform(1,0,0,1,0,0);
  const g=c.createLinearGradient(...a,...b);g.addColorStop(0,`rgba(170,205,255,${.17*on})`);g.addColorStop(1,`rgba(150,190,255,${.05*on})`);c.fillStyle=g;c.beginPath();c.moveTo(...a);c.lineTo(b[0]+nx,b[1]+ny);c.lineTo(b[0]-nx,b[1]-ny);c.fill()}}}
const num=(cam,x,n,a,red=0)=>c=>{if(a<=0)return;const p=screen(cam,x,-2.65,9);c.setTransform(1,0,0,1,0,0);c.font='96px Fell';c.textAlign='center';c.fillStyle=red?`rgba(200,26,14,${a})`:`rgba(120,150,180,${a})`;c.fillText(n,p[0],p[1])};
const card=(s,y,a,col=[110,145,185])=>c=>{if(a<=0)return;c.setTransform(1,0,0,1,0,0);c.font='88px Fell';c.letterSpacing='18px';c.textAlign='center';c.fillStyle=`rgba(${col.map(v=>Math.round(v*a))},${a})`;c.fillText(s,W/2+9,H*y)};
const fittings=(c,cam)=>{for(const x of[-5.4,5.9]){put(c,cam,x,9.8);c.fillRect(-.16,-6,.32,6)}put(c,cam,0,9.8);c.fillRect(-8,-3.75,16,.14);for(const x of[-3,1,4.4]){c.fillRect(x-.01,-3.7,.02,.5);c.beginPath();c.moveTo(x-.22,-3.05);c.lineTo(x+.22,-3.05);c.lineTo(x+.09,-3.25);c.lineTo(x-.09,-3.25);c.fill()}
 put(c,cam,5.1,9.7);c.fillStyle='rgba(215,30,18,.9)';c.fillRect(-.32,-3.52,.64,.24);c.fillStyle='#000';c.fillRect(-.2,-3.44,.4,.08)};
const front=(c,cam,t)=>{put(c,cam,-4.6,4.6);c.fillRect(-.05,-2.1,.1,2.1);c.fillRect(-.9,-2.1,1.8,.07);for(let i=0;i<5;i++){c.beginPath();c.moveTo(-.75+i*.36,-2.05);c.lineTo(-.55+i*.36,-1.85);c.lineTo(-.6+i*.36,-.8);c.lineTo(-.9+i*.36,-.8);c.lineTo(-.95+i*.36,-1.85);c.fill()}put(c,cam,4.9,4.6);c.fillRect(-.8,-.9,2,1)};
const XS=[-3.6,-1.9,-.2,1.5,3.2,4.6];
// one round of counting: times when each figure is counted
function round(t,cam,times,xs,torchX){const tx=kf(t,times.flatMap((q,i)=>[[q-.45,i?xs[i-1]:torchX-1],[q,xs[i]]]));return tx}
const inspect=(t,times)=>times.map((q,i)=>({i,a:ss(q,q+.15,t)}));

// ---------- A: the shopfront.
function nsA(t){const cam={F:1500,x:lerp(-1.6,.6,ss(0,9,t)),y:-1.9,z:lerp(-3,.2,ss(0,9,t)),hor:.56};
 const x=-6+t*.95,w=walkPose(t*.95);
 const S={cam,light:{x:.5,y:.42,i:.72,r:0,c:COLD},amb:NAMB,emb:NEMB,rk:.7,fade:ss(0,1.6,t),lan:{x:screen(cam,x+1.4,-1,9)[0],y:screen(cam,x+1.4,-1,9)[1],i:.5*flick(t)}};
 S.layers=[
 {haze:.45,fog:.3,top:.3,draw:c=>{[[-2.9,0],[-1.2,2],[.6,1],[2.5,5]].forEach(([px,i])=>{put(c,cam,px,11,1.05);dummy(c,i,i%2?1:-1)})}},
 {haze:0,rim:.9,draw:c=>{put(c,cam,0,10);c.beginPath();c.rect(-14,-12,28,13);c.rect(-4.2,-3.1,8.4,2.6);c.fill('evenodd');for(const px of[-1.4,1.4])c.fillRect(px-.04,-3.1,.08,2.6);c.beginPath();c.moveTo(-4.6,-3.45);c.lineTo(4.6,-3.45);c.lineTo(4.9,-2.95);for(let i=20;i>=0;i--)c.lineTo(-4.9+i*.49,i%2?-2.8:-2.96);c.fill();ground(c,cam,9.9,{t,g:0})}},
 {rim:1.1,fog:.22,top:.7,draw:c=>{put(c,cam,x,8.6);guard(c,{...GUARD,...w,ra:.9,re:.4,la:-.25*Math.sin(w.f)},t);ground(c,cam,8.4,{t,g:0,dy:.05})}},
 {draw:card('THE  NIGHT  SHIFT',.19,ss(2,3.3,t)*(1-ss(7.6,8.8,t)))}];
 return S}

// ---------- B, C, D: three rounds. Four. Five. Six.
function counting(t,o){const{times,xs,who,on,cam}=o;const tx=round(t,cam,times,xs,-4.4);
 const follow=q=>kf(q,[[0,o.from??-6.2],...times.map((s,i)=>[s,xs[i]-1.75])]);const gx=Math.max(-4.7,follow(t)),moving=Math.abs(follow(t+.05)-follow(t-.05))>.012&&follow(t)>-4.7,w=walkPose(gx);
 const P={...GUARD,...(moving?w:{}),ra:o.ra??clamp(1.45+(tx-gx)*.06,.9,2.2),...o.pose};
 const S=night({cam,rk:.5});const b=beam(cam,S,[gx+.55,-1.25,7.6],[tx,-1.35],on);
 S.layers=[{rim:.5,draw:c=>fittings(c,cam)},b,
 {rim:1.1,fog:.14,top:.7,draw:c=>{who(c,cam,t,gx)}},
 {draw:c=>{inspect(t,times).forEach(({i,a})=>num(cam,xs[i],i+1,a*(1-ss(o.hold,o.hold+.8,t)),i>=4)(c))}},
 {rim:1.3,draw:c=>{put(c,cam,gx,7.6,.92);guard(c,P,t)}},
 {blur:10,fog:.1,draw:c=>front(c,cam,t)}];
 return S}
function nsB(t){const cam={F:1500,x:lerp(-.7,.6,ss(0,12,t)),y:-1.6,z:lerp(-.5,.4,ss(0,12,t)),hor:.56};
 const S=counting(t,{cam,times:[2.0,3.5,5.0,6.5],xs:XS,hold:9.5,on:flick(t,.95),
  who:(c,cam,t)=>{for(let i=0;i<4;i++){put(c,cam,XS[i],9);dummy(c,i,i%2?1:-1)}}});
 S.fade=ss(0,.5,t);return S}
function nsC(t){const cam={F:1500,x:lerp(-.2,1.3,ss(0,12,t)),y:-1.6,z:lerp(-.3,.9,ss(6,11,t)),hor:.56,roll:.02*ss(7,9,t)};
 const stop=ss(7.3,7.6,t);
 return counting(t,{cam,times:[1.2,2.3,3.4,4.5,6.4],xs:XS,hold:10.2,from:-5.4,on:flick(t,.95)*gutter(t,[[8.9,9.1]]),
  pose:{head:-.12*stop,lean:-.08*stop,dx:.006*noise(t*19,1)*stop},
  who:(c,cam,t)=>{for(let i=0;i<4;i++){put(c,cam,XS[i],9);dummy(c,i,i%2?1:-1)}const s=ss(9.1,9.15,t);thing(c,cam,XS[4],9,{...POSED,tilt:.9*s,neck:.25*s},t)}})}
function nsD(t){const cam={F:1500,x:.4,y:-1.6,z:lerp(-.6,1.0,ss(0,10,t)),hor:.56,roll:-.035*ss(4,8,t)};
 const dead=t>7.4&&t<8.5,after=t>=8.5,turned=ss(1.0,1.1,t);
 const S=counting(t,{cam,times:[1.4,2.1,2.8,3.5,4.4,6.0],xs:XS,hold:7.0,from:-4,on:dead?0:flick(t,.95)*gutter(t,[[7.4,8.5]]),
  ra:after?1.5:null,pose:{d:after?-1:1,head:-.1,lean:-.1,dx:.01*noise(t*21,1)},
  who:(c,cam,t,gx)=>{for(let i=0;i<4;i++){put(c,cam,XS[i],9);dummy(c,i,turned?Math.sign(gx-XS[i]):i%2?1:-1)}
   const cock=ss(4.6,4.8,jerk(t,8));thing(c,cam,XS[4],9,{...POSED,al:[-2.3,-2.8],ar:[.4,.2],tilt:-1.0*cock},t);
   if(!after)thing(c,cam,XS[5],9,{...POSED,br:.5,tilt:.5,eyes:ss(6.1,6.4,t)},t);
   else{thing(c,cam,.9,8.3,{...POSED,br:1,hip:1.8,lean:.45,neck:-.4,al:[1.2,1.7],ar:[1.6,2.0],eyes:1.2,mouth:1.3*ss(9,9.8,t),sp:.55},t,.78)}}});
 if(after){const b=screen(cam,.9,-1.9,10);S.lan={x:b[0],y:b[1],i:1.1};S.layers[1]=beam(cam,S,[2.3,-1.25,7.6],[.6,-1.9],flick(t))}
 S.fade=t>9.6?0:1;return S}

// ---------- E: under the rail. It looks for whoever was counting.
function nsE(t){const cam={F:1500,x:lerp(-.3,.3,ss(0,10,t)),y:-1.15,z:lerp(.3,1.8,ss(3,9,t)),hor:.6};
 const S=night({cam,rk:.7,light:{x:.62,y:.25,i:.5}});const lp=screen(cam,1.6,-.6,10);S.lan={x:lp[0],y:lp[1],i:.55*(1-.6*ss(8.6,9,t))};
 const pass=kf(jerk(t,5,.4),[[0,-6.5],[3.6,.4],[4.6,.7],[6,4.2]]),q=pass*2.6,st=a=>[.6*Math.sin(a),-.3*Math.max(0,Math.cos(a))];
 const down=ss(6.2,7.6,jerk(t,6,.35)),held=ss(2.0,2.6,t),G={...STAND,lh:1.6,lk:2.45,rh:.9,rk:2.2,lean:.5,head:kf(t,[[3,.3],[6,.1],[7.8,-.35]]),ra:kf(t,[[2,.5],[2.6,2.4]]),re:1.9,la:.9,le:1.6,wind:.02,dx:.008*noise(t*22,1)*ss(6,7,t),turn:1};
 S.layers=[{rim:.5,draw:c=>fittings(c,cam)},
 {haze:.08,rim:.9,draw:c=>{for(let i=0;i<4;i++){put(c,cam,XS[i]-.3,9.6);dummy(c,i,1)}}},
 {rim:1.2,fog:.2,top:.6,draw:c=>{if(t<6)thing(c,cam,pass,7.6,{...CR,br:.8,hip:2.0,fl:st(q),fr:st(q+Math.PI),al:[-.2,.2],ar:[.3,.4],eyes:1.1,neck:-.3,tilt:.4*Math.sin(t*2)},t,.95)}},
 {rim:1.4,draw:c=>{put(c,cam,1.0,6.8,.9);guard(c,G,t)}},
 {rim:1.0,draw:c=>{put(c,cam,1.0,6.5);c.fillRect(-1.3,-2.6,2.6,.08);c.fillRect(-1.3,-2.6,.07,2.6);c.fillRect(1.23,-2.6,.07,2.6);for(let i=0;i<7;i++){const x=-1.1+i*.36;if(x>-.55&&x<.45)continue;const h=.3*hash(i);c.fillRect(x-.008,-2.56,.016,.2);c.beginPath();c.moveTo(x-.05,-2.38);c.quadraticCurveTo(x,-2.33,x+.05,-2.38);c.lineTo(x+.19,-2.25);c.quadraticCurveTo(x+.23,-1.9,x+.21,-1.35);c.lineTo(x+.14,-1.37);c.lineTo(x+.13,-1.8);c.lineTo(x+.11,-1.45);c.quadraticCurveTo(x+.2,-1.1,x+.19,-.85-h);for(let k=0;k<5;k++)c.lineTo(x+.19-k*.095,-.85-h+(k%2)*.06);c.lineTo(x-.19,-.85-h);c.quadraticCurveTo(x-.2,-1.1,x-.11,-1.45);c.lineTo(x-.13,-1.8);c.lineTo(x-.14,-1.37);c.lineTo(x-.21,-1.35);c.quadraticCurveTo(x-.23,-1.9,x-.19,-2.25);c.fill()}}},
 {rim:1.3,draw:c=>{if(down<=0)return; // its head comes down, upside down, beside the rail
   put(c,cam,-.15,6.3,1,lerp(-4.6,-1.25,down));limb(c,[[-1.1,-3],[-.7,-1.5],[-.34,-.75],[-.08,-.3],[0,-.08]],[.1,.05,.075,.045,.05]);c.rotate(Math.PI-.5*ss(8,8.3,jerk(t,9)));c.scale(1.9,1.9);c.translate(0,.17);
   c.beginPath();c.moveTo(-.1,.02);c.bezierCurveTo(-.17,-.12,-.13,-.36,0,-.37);c.bezierCurveTo(.13,-.36,.17,-.12,.1,.02);c.lineTo(.065,.2);c.quadraticCurveTo(0,.3,-.065,.2);c.fill();twig(c,[-.07,-.31],Math.PI+.45,.5,7);twig(c,[.07,-.31],Math.PI-.4,.55,8);
   c.globalCompositeOperation='destination-out';for(const g of[-1,1]){c.beginPath();c.ellipse(g*.062,-.19,.038,.052,g*.35,0,7);c.fill()}const m=ss(8.4,8.9,t);if(m>0){c.beginPath();c.ellipse(0,.09,.045*m+.01,.12*m,0,0,7);c.fill()}c.globalCompositeOperation='source-over'}}];
 S.fade=t>9.1?0:ss(0,.5,t);return S}

// ---------- F: the next night. Someone new counts.
function nsF(t){const cam={F:1500,x:lerp(-.6,.9,ss(1,8,t)),y:-1.6,z:lerp(-.5,.9,ss(5,9.5,t)),hor:.56};
 const times=[1.4,2.1,2.8,3.5,4.4,5.8];
 const S=counting(t,{cam,times,xs:XS,hold:20,on:flick(t,.95),
  who:(c,cam,t)=>{for(let i=0;i<4;i++){put(c,cam,XS[i],9);dummy(c,i,i%2?1:-1)}
   thing(c,cam,XS[4],9,{...POSED,al:[-2.3,-2.8],ar:[.4,.2]},t);
   put(c,cam,XS[5],9);c.fillRect(-.24,-.05,.48,.05);guard(c,{...STAND,ra:1.35,re:.1,la:-.1,d:-1},0)}});
 const rise=ss(7.0,8.6,jerk(t,6,.35));
 S.layers.splice(5,0,{rim:1.3,draw:c=>{if(rise<=0)return;thing(c,cam,-2.6,8.1,{...POSED,br:1,hip:lerp(.7,2.0,rise),lean:lerp(1.2,.35,rise),neck:-.4,al:[-.3,.3],ar:[lerp(.4,2.0,rise),lerp(.2,2.2,rise)],eyes:ss(8.4,8.7,t),mouth:1.2*ss(8.8,9.4,t),sp:.55},t,.82)}});
 S.layers.push({draw:card('ONE  TOO  MANY',.93,ss(9.4,10,t),[190,28,16])});
 if(t>9.3){S.layers=S.layers.slice(-1);S.lan={x:0,y:0,i:0};S.light.i=0;S.amb=[0,0,0]}
 return S}

ORDER=[['A',nsA],['B',nsB],['C',nsC],['D',nsD],['E',nsE],['F',nsF]];
