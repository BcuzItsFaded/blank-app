// THE GUEST — someone is let in out of the rain. It does not stay one shape.
DURATION=46;CUT={A:0,B:8,C:18,D:28,E:37};
const VIO=[.72,.6,1],VAMB=[.008,.004,.016],VEMB=[.62,.48,.95];
const inside=o=>({cam:o.cam,room:1,wallZ:10,amb:VAMB,emb:VEMB,exp:2.0,rk:.8,...o,light:{c:VIO,x:.5,y:.25,i:.2,...o.light},lan:{x:0,y:0,i:0,...o.lan}});
const at=(c,cam,x,z,k=1,y=0)=>{place(c,cam,x,y,z);c.scale(k,k)};
const glow=(cam,x,y,i)=>{const p=screen(cam,x,y,10);return{x:p[0],y:p[1],i}};

// front view. g = growth of each leg pair (0..1), h = body height, ab = abdomen size
function spider(c,o,t){const{g=[1,1,1,1],h=1.45,ab=.8,eyes=1,fang=0,walk=0,head=1}=o;
 if(ab>0){c.beginPath();c.ellipse(0,-h-ab*.95,ab,ab*1.08,0,0,7);c.fill();for(let i=0;i<9;i++){const a=-Math.PI*(.04+.115*i);twig(c,[Math.cos(a)*ab*.88,-h-ab*.95+Math.sin(a)*ab*.95],a,ab*(.3+.2*hash(i+3)),i+20)}}
 for(let i=3;i>=0;i--)for(const s of[-1,1]){const k=g[i];if(k<=0)continue;
  const step=walk?Math.max(0,Math.sin(jerk(walk,7,.35)*7+i*1.9+(s>0?Math.PI:0))):0,twitch=.05*noise(t*5+i*7+s*3,i);
  const hip=[s*.2,-h+.05*(i-1.5)],Q=[[s*[.75,1.3,1.8,2.2][i],-h-[.35,.95,1.3,.85][i]-.25*step+twitch],[s*[.95,1.65,2.25,2.75][i],-h*.45-[0,.25,.3,.1][i]-.4*step],[s*[.6,1.45,2.3,3.05][i],-.02-.45*step]];
  const P=[hip,...Q.map(q=>[hip[0]+(q[0]-hip[0])*k,hip[1]+(q[1]-hip[1])*k])];limb(c,P,[.17*k+.03,.1*k+.02,.06*k+.01,.012]);
  for(const j of[1,2]){c.beginPath();c.arc(P[j][0],P[j][1],(.075-j*.012)*k,0,7);c.fill();twig(c,P[j],-Math.PI/2+s*.9,.2*k,i*4+j+(s>0?40:0))}}
 if(head<=0)return;c.beginPath();c.ellipse(0,-h,.36*head,.3*head,0,0,7);c.fill();
 for(const s of[-1,1]){limb(c,[[s*.13,-h+.16],[s*(.24+.14*fang),-h+.42],[s*(.1+.16*fang),-h+.62+.1*fang],[s*(.03+.12*fang),-h+.72+.14*fang]],[.13*head,.09*head,.045*head,.006]);limb(c,[[s*.28,-h+.08],[s*.55,-h+.3],[s*.48,-h+.66]],[.07*head,.04*head,.01])}
 if(eyes>0){c.globalCompositeOperation='destination-out';for(const s of[-1,1])for(const[x,y,r]of[[.085,-.04,.06],[.215,-.08,.034],[.06,-.17,.028],[.175,-.19,.022]]){c.beginPath();c.arc(s*x,-h+y,r*Math.min(eyes,1.3),0,7);c.fill()}c.globalCompositeOperation='source-over'}}

// the guest, seen from the front: hood and long ragged coat
function visitor(c,o,t){const{sit=0,tilt=0,shrink=0,eyes=0,arms=0}=o,k=1-shrink;if(k<=.02)return;
 c.save();c.translate(0,sit*.38);const top=-1.55,hem=-.04-sit*.38;
 c.beginPath();c.moveTo(-.2*k,top);c.quadraticCurveTo(-.34*k,top+.1,-.36*k,-1.0);c.lineTo(-.47*k,hem-.05);for(let i=0;i<=8;i++)c.lineTo((-.47+i*.1175)*k,hem-(i%2)*.09);c.lineTo(.36*k,-1.0);c.quadraticCurveTo(.34*k,top+.1,.2*k,top);c.fill();
 for(const s of[-1,1])limb(c,[[s*.25*k,-1.45],[s*(.42+.45*arms)*k,-1.05-.55*arms],[s*(.3+.95*arms)*k,-.65-.25*arms]],[.11*k,.075*k,.035*k]);
 c.translate(0,-1.62);c.rotate(tilt);c.beginPath();c.moveTo(-.17*k,.08);c.bezierCurveTo(-.3*k,-.28*k,-.1*k,-.46*k,.04*k,-.43*k);c.bezierCurveTo(.24*k,-.36*k,.24*k,-.12,.17*k,.08);c.fill();
 if(eyes>0){c.globalCompositeOperation='destination-out';for(const s of[-1,1]){c.beginPath();c.arc(s*.062*k,-.17,.03*Math.min(eyes,1.2),0,7);c.fill()}c.globalCompositeOperation='source-over'}
 c.restore()}

const chair=(c,cam,x,z)=>{at(c,cam,x,z);c.fillRect(-.42,-.62,.84,.07);for(const s of[-.4,.34])c.fillRect(s,-.6,.06,.6);c.fillRect(-.42,-1.55,.07,1);c.fillRect(.35,-1.55,.07,1);c.fillRect(-.42,-1.55,.84,.09)};
const table=(c,cam,x,z,w=2)=>{at(c,cam,x,z);c.fillRect(-w/2,-1.02,w,.09);c.fillRect(-w/2+.08,-.95,.08,.95);c.fillRect(w/2-.16,-.95,.08,.95)};
const candle=(c,cam,x,z,y,t,k=1)=>{at(c,cam,x,z,k,y);c.fillRect(-.02,-.24,.04,.24);c.fillRect(-.1,-.02,.2,.035);c.fillStyle=`rgba(255,190,110,${.8+.2*flick(t)})`;c.beginPath();c.ellipse(.008*noise(t*9,2),-.31,.028,.072*flick(t),0,0,7);c.fill();c.fillStyle='#000'};
const roomSet=(c,cam)=>{for(const x of[-5.6,5.6]){at(c,cam,x,9.8);c.fillRect(-.18,-6,.36,6)}at(c,cam,0,9.8);c.fillRect(-8,-4,16,.2);c.fillRect(-4.3,-2.9,1.3,.07);c.fillRect(-4.3,-1.95,1.3,.07);c.fillRect(-4.33,-2.9,.07,1.02);c.fillRect(-3.02,-2.9,.07,1.02);c.fillRect(-3.69,-2.85,.05,.9)};
const HOST={...STAND,wind:0,head:.05};
const words=(s,y,a,col)=>c=>{if(a<=0)return;c.setTransform(1,0,0,1,0,0);c.font='88px Fell';c.letterSpacing='18px';c.textAlign='center';c.fillStyle=`rgba(${col.map(v=>Math.round(v*a))},${a})`;c.fillText(s,W/2+9,H*y)};
const rain=(cam,t,n,a)=>c=>{c.setTransform(1,0,0,1,0,0);c.strokeStyle=`rgba(150,120,210,${a})`;c.lineWidth=2;c.beginPath();for(let i=0;i<n;i++){const x=(hash(i)*2300-t*260)%2300,y=(hash(i+500)*H+t*(1500+500*hash(i+9)))%H,X=(x+2300)%2300-190;c.moveTo(X,y);c.lineTo(X-8,y+46)}c.stroke()};
function house(c,cam,open){at(c,cam,1.2,10);c.beginPath();c.rect(-3,-3.3,6,3.3);c.rect(-.55,-2.35,1.1*open,2.35);c.rect(-2.3,-2.2,.8,.8);c.fill('evenodd');c.beginPath();c.moveTo(-3.4,-3.2);c.lineTo(0,-5.1);c.lineTo(3.4,-3.2);c.fill();c.fillRect(1.7,-4.9,.45,1.2);c.fillRect(-1.93,-2.2,.05,.8);c.fillRect(-2.3,-1.83,.8,.05)}
const outside=(cam,t,fade,open)=>({cam,light:{x:.66,y:.36,i:.85,r:.17,c:VIO},amb:VAMB,emb:VEMB,rk:.8,fade,lan:(p=>({x:p[0],y:p[1],i:open}))(screen(cam,1.2,-1.2,10.5))});

// ---------- A: rain. A knock. The door opens.
function gA(t){const cam={F:1500,x:lerp(-1.4,.6,ss(0,8,t)),y:-1.8,z:lerp(-2.5,.6,ss(0,8,t)),hor:.58},open=ss(5.6,6.6,jerk(t,5,.4));
 const x=kf(t,[[0,-4.2],[4.4,.45]]),walking=t<4.4,knock=t>4.6&&t<5.5?Math.abs(Math.sin(t*14)):0;
 const S=outside(cam,t,ss(0,1.4,t),open);
 S.layers=[{haze:.55,fog:.4,top:.4,draw:c=>{wood(c,cam,t,34,14,52,17);ground(c,cam,34,{t,g:0})}},
 {haze:.3,rim:.9,draw:c=>{house(c,cam,open);ground(c,cam,10,{t,g:.1})}},
 {rim:2.2,fog:.1,draw:c=>{at(c,cam,x,9.4,1,walking?-.05*Math.abs(Math.sin(t*5)):0);visitor(c,{tilt:walking?.12+.04*Math.sin(t*5):.1,arms:knock*.5},t);ground(c,cam,9.2,{t,g:0,dy:.05})}},
 {draw:rain(cam,t,520,.3)},{draw:words('THE  GUEST',.17,ss(1.2,2.4,t)*(1-ss(6.6,7.6,t)),[150,125,220])}];
 return S}

// ---------- B: tea by candlelight. Look at the wall behind the guest.
function gB(t){const cam={F:1500,x:lerp(-.5,.6,ss(0,10,t)),y:-1.6,z:lerp(-.4,1.2,ss(1,10,t)),hor:.56};
 const S=inside({cam,fade:ss(0,.5,t),lan:glow(cam,.1,-1.5,.85*flick(t))});
 const grow=[0,1,2,3].map(i=>ss(3.4+i*1.0,4.3+i*1.0,jerk(t,6,.3))),turned=ss(3.2,4.0,t)*(1-ss(8.3,8.7,t));
 S.layers=[{rim:.5,draw:c=>roomSet(c,cam)},
 {haze:.3,blur:7,draw:c=>{if(grow[0]<=0)return;at(c,cam,1.6,9.7,1.25);spider(c,{g:grow,h:1.35,ab:.7*grow[2],eyes:0,head:1},t)}},
 {rim:1.1,draw:c=>{chair(c,cam,1.5,8.1);at(c,cam,1.5,8);visitor(c,{sit:1,tilt:.05*noise(t,1)+.45*ss(8.5,8.6,t),eyes:ss(8.9,9.1,t)},t)}},
 {rim:1.2,draw:c=>{at(c,cam,-1.5,7.6,.95);human(c,{...HOST,d:turned>.5?-1:1,ra:1.0+.15*Math.sin(t*2)*(turned>.5),re:.8,lean:.1*turned,head:t>8.8?-.15:.1},t,null)}},
 {rim:1.3,draw:c=>{table(c,cam,.1,7.2,1.7);candle(c,cam,.1,7.2,-1.02,t);at(c,cam,-.45,7.2);c.fillRect(-.09,-1.17,.18,.15);at(c,cam,.62,7.2);c.fillRect(-.09,-1.17,.18,.15)}}];
 return S}

// ---------- C: the change.
function gC(t){const cam={F:1500,x:.015*noise(t*14,3)*ss(5,8,t),y:-1.65,z:lerp(.2,-.5,ss(2,7,t))+.9*ss(8,10,t),hor:.57,roll:-.03*ss(3,8,t)};
 const S=inside({cam,light:{x:.5,y:.3,i:lerp(.2,.45,ss(4,8,t))},lan:glow(cam,0,-1.9,(.9+.2*ss(6,8,t))*gutter(t,[[2.6,2.8],[5.9,6.05]]))});
 const stand=ss(1.0,1.8,jerk(t,7,.4)),g=[0,1,2,3].map(i=>ss(3.0+i*.9,3.55+i*.9,jerk(t,9,.3))),morph=ss(6.0,8.2,jerk(t,6,.35));
 S.layers=[{rim:.5,draw:c=>roomSet(c,cam)},
 {rim:1.3,fog:.12,top:.6,draw:c=>{if(stand<.5)chair(c,cam,0,8.3);at(c,cam,0,8,1.05);
   const h=lerp(1.05,1.6,morph);if(g[0]>0)spider(c,{g,h,ab:.95*ss(5.4,7.6,jerk(t,5,.3)),eyes:ss(7.6,8,t),fang:ss(8.3,9,jerk(t,8)),head:morph},t);
   c.translate(0,-(h-1.05)*.9);visitor(c,{sit:1-stand,tilt:kf(jerk(t,8,.4),[[1.9,0],[2.1,1.25],[2.8,-1.1],[3.1,.2],[5,1.5]]),arms:ss(3.2,4.6,jerk(t,7)),shrink:ss(6.4,8,jerk(t,6)),eyes:1},t)}},
 {blur:9,draw:c=>{table(c,cam,-2.9,5.2,1.6);candle(c,cam,-2.9,5.2,-1.02,t)}}];
 S.fade=t>9.6?0:1;return S}

// ---------- D: under the table. It is looking for her from above.
function gD(t){const cam={F:1500,x:lerp(.3,-.3,ss(0,9,t)),y:-1.25,z:lerp(0,1.5,ss(3,8,t)),hor:.6};
 const S=inside({cam,light:{x:.35,y:.2,i:.4},lan:glow(cam,-1.6,-1.2,.75*flick(t))});
 const cross=kf(jerk(t,6,.35),[[0,-6],[3.2,1.0],[3.8,1.3],[5.4,7]]),drop=ss(5.4,7.4,jerk(t,5,.35)),lunge=ss(8.1,8.5,t),sob=.012*noise(t*20,4)*ss(5.8,6.4,t);
 S.layers=[{rim:.5,draw:c=>roomSet(c,cam)},
 {rim:1.0,haze:.06,draw:c=>{chair(c,cam,2.9,9)}},
 {rim:1.2,draw:c=>{at(c,cam,cross,8.6,.62,-3.0);c.scale(1,-1);spider(c,{g:[1,1,1,1],h:1.0,ab:.75,walk:t<5?t:0,eyes:1},t)}},
 {rim:1.4,draw:c=>{at(c,cam,-.9+sob,7,.8);human(c,{...STAND,lh:1.6,lk:2.45,rh:.9,rk:2.2,lean:.45,wind:0,head:kf(t,[[1,.3],[3,-.3],[4.5,.3],[6.5,-.2],[7,-.45]]),ra:2.35,re:1.9,la:1.2,le:1.5},t,null)}},
 {rim:1.3,draw:c=>{table(c,cam,-.9,6.8,2.1);candle(c,cam,-1.6,6.8,-1.02,t)}},
 {rim:1.6,draw:c=>{if(drop<=0)return;const y=lerp(-3.6,-.12,drop),x=lerp(1.7,1.4,drop)-lunge*.8;at(c,cam,x,6.4,.55+.3*lunge,y);c.fillRect(-.008,-7,.016,5.6);spider(c,{g:[1,.8,.62,.5],h:1.3,ab:.7,eyes:1.2,fang:ss(7.5,8.2,jerk(t,9))},t)}}];
 S.fade=t>8.7?0:ss(0,.4,t);return S}

// ---------- E: it comes. Then, another night, another knock.
function gE(t){if(t<2.6){const cam={F:1500,x:.03*noise(t*11,5),y:-1.6,z:0,hor:.56,roll:.05},Z=lerp(10,3.1,ss(.2,2.1,jerk(t,8,.25)));
  const S=inside({cam,light:{x:.5,y:.4,i:.9,r:.0,c:mix(VIO,PAL.blood,ss(.5,2,t))},lan:glow(cam,0,-1.6,1)});
  S.emb=mix(VEMB,[1,.16,.08],ss(.5,2,t));S.layers=[{rim:.5,draw:c=>roomSet(c,cam)},{rim:1.5,draw:c=>{at(c,cam,0,Z);spider(c,{g:[1,1,1,1],h:1.5,ab:1.0,walk:t*1.6,eyes:1.3,fang:.4+.8*ss(1.2,2,t)},t)}}];S.fade=t>2.25?0:ss(0,.12,t);return S}
 const q=t-2.6,cam={F:1500,x:lerp(1.3,1.0,ss(0,6,q)),y:-1.7,z:lerp(-.8,.5,ss(1.5,5.4,q)),hor:.58},open=ss(2.0,2.8,jerk(q,5,.4));
 const S=outside(cam,q,ss(.3,1.3,q),open);const legs=[0,1,2,3].map(i=>ss(3.4+i*.28,3.8+i*.28,jerk(q,9,.3)));
 S.layers=[{haze:.55,fog:.4,top:.4,draw:c=>{wood(c,cam,q,34,14,52,17);ground(c,cam,34,{t:q,g:0})}},
 {haze:0,rim:2,draw:c=>{if(legs[0]<=0)return;at(c,cam,1.2,10.8,1.6);spider(c,{g:legs,h:1.35,ab:.85*legs[2],head:0},q)}},
 {haze:.3,rim:.9,draw:c=>{house(c,cam,open);ground(c,cam,10,{t:q,g:.1})}},
 {rim:1.0,draw:c=>{if(open<.5)return;at(c,cam,1.2,10.2,.95);visitor(c,{eyes:ss(4.6,4.9,q),tilt:.4*ss(4.3,4.4,q)},q)}},
 {rim:1.2,draw:c=>{at(c,cam,-.1,9.4);human(c,{...STAND,lean:.15,head:.15,ra:q>.5&&q<1.5?1.5:.2,re:q>.5&&q<1.5?.6+.7*Math.abs(Math.sin(q*14)):.6,wind:.05},q,null);ground(c,cam,9.2,{t:q,g:0,dy:.05})}},
 {draw:rain(cam,q,520,.3)},{draw:words('COME  IN',.93,ss(5.2,5.9,q),[200,30,20])}];
 if(q>5.2){const d=1-ss(5.2,6,q);S.light.i*=d;S.lan.i*=d;if(q>5.9){S.layers=S.layers.slice(-1);S.light.r=0;S.amb=[0,0,0]}}
 return S}

ORDER=[['A',gA],['B',gB],['C',gC],['D',gD],['E',gE]];
