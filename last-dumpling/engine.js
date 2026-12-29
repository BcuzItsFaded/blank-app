// ---------- 3D stick-figure ink engine ----------
const W=1920,H=1080,TAU=Math.PI*2,PI=Math.PI;
let ctx,cam,BOIL=0,T=0;
const INK='#1c1922',PAPER='#fdf6e6';
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],
 mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(...a),
 norm=a=>{const l=len(a)||1;return mul(a,1/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
 lerp3=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
const rnd=s=>{const x=Math.sin(s*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const EASE={lin:t=>t,io:t=>t*t*(3-2*t),in:t=>t*t*t,out:t=>1-(1-t)**3,snap:t=>1-(1-t)**5,
 back:t=>{const c=1.9;return 1+(c+1)*(t-1)**3+c*(t-1)**2},hold:t=>t<1?0:1,
 elastic:t=>t<=0?0:t>=1?1:2**(-9*t)*Math.sin((t*9-.75)*TAU/3)+1};
// ---------- camera ----------
function setCam(p,l,roll=0,fov=40,vp=[0,0,W,H]){
 const F=norm(sub(l,p));let R=norm(cross(F,[0,1,0])),U=cross(R,F);
 const c=Math.cos(roll),s=Math.sin(roll);
 const R2=add(mul(R,c),mul(U,s)),U2=sub(mul(U,c),mul(R,s));
 cam={p,F,R:R2,U:U2,k:(H/2)/Math.tan(fov*PI/360),cx:vp[0]+vp[2]/2,cy:vp[1]+vp[3]/2,sx:0,sy:0};}
const toCam=p=>{const d=sub(p,cam.p);return[dot(d,cam.R),dot(d,cam.U),dot(d,cam.F)]};
const NEAR=.12;
const persp=c=>{const s=cam.k/c[2];return{x:cam.cx+cam.sx+c[0]*s,y:cam.cy+cam.sy-c[1]*s,s,z:c[2]}};
const proj=p=>{const c=toCam(p);c[2]=Math.max(c[2],NEAR);return persp(c)};
const depth=p=>toCam(p)[2];
let LIST=[];const put=(z,fn)=>LIST.push({z,fn});
const flush=()=>{LIST.sort((a,b)=>b.z-a.z);const l=LIST;LIST=[];for(const d of l)d.fn()};
// ---------- pen ----------
const wob=(u,seed,b=1)=>{const s=seed*7.31+BOIL*b*3.77;return Math.sin(u*5.1+rnd(s)*TAU)*.6+Math.sin(u*11.3+rnd(s+1)*TAU)*.4};
// variable width ribbon through 2D points [{x,y,w}]
function ribbon(P,col){if(P.length<2)return;const L=[],R=[];
 for(let i=0;i<P.length;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)];let dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1;
  dx/=l;dy/=l;const w=P[i].w/2;L.push([P[i].x-dy*w,P[i].y+dx*w]);R.push([P[i].x+dy*w,P[i].y-dx*w]);}
 ctx.fillStyle=col;ctx.beginPath();L.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));R.reverse().forEach(p=>ctx.lineTo(...p));ctx.closePath();ctx.fill();
 for(const p of[P[0],P[P.length-1]]){ctx.beginPath();ctx.arc(p.x,p.y,p.w/2,0,TAU);ctx.fill();}}
function line2(x0,y0,x1,y1,w,col=INK,seed=1,amp=1){const d=Math.hypot(x1-x0,y1-y0);if(d<1)return;const n=clamp(Math.ceil(d/28),3,26),P=[],nx=-(y1-y0)/d,ny=(x1-x0)/d,A=amp*Math.min(3.2,d*.02+.6);
 for(let i=0;i<=n;i++){const u=i/n,o=wob(u*d/160,seed,.35)*A;P.push({x:mix(x0,x1,u)+nx*o,y:mix(y0,y1,u)+ny*o,w:w*(.72+.28*Math.sin(u*PI)+.13*wob(u*3+4,seed+9,.35))});}
 ribbon(P,col);}
function clipSeg(a,b){let A=toCam(a),B=toCam(b);if(A[2]<NEAR&&B[2]<NEAR)return null;
 if(A[2]<NEAR||B[2]<NEAR){const t=(NEAR-A[2])/(B[2]-A[2]),M=lerp3(A,B,t);if(A[2]<NEAR)A=M;else B=M;}return[persp(A),persp(B)]}
function seg3(a,b,w=.02,col=INK,seed=1,amp=1){const s=clipSeg(a,b);if(!s)return;
 const lim=v=>Math.abs(v)<6000;if(!lim(s[0].x+s[0].y)||!lim(s[1].x+s[1].y))return;
 line2(s[0].x,s[0].y,s[1].x,s[1].y,clamp(w*(s[0].s+s[1].s)/2,1.2,60),col,seed,amp)}
function clipPoly(P){const C=P.map(toCam),o=[];for(let i=0;i<C.length;i++){const a=C[i],b=C[(i+1)%C.length];if(a[2]>=NEAR)o.push(a);
 if((a[2]<NEAR)!==(b[2]<NEAR))o.push(lerp3(a,b,(NEAR-a[2])/(b[2]-a[2])));}return o.map(persp)}
function poly3(P,fill,o={}){const s=clipPoly(P);if(s.length<3)return;
 if(fill){ctx.fillStyle=fill;ctx.globalAlpha=o.a??1;ctx.beginPath();s.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.fill();ctx.globalAlpha=1;}
 if(o.w!==0)for(let i=0;i<P.length;i++)seg3(P[i],P[(i+1)%P.length],o.w||.018,o.col||INK,(o.seed||1)+i);}
function blob2(x,y,rx,ry,fill,o={}){const n=26,S=o.seed||1,P=[];for(let i=0;i<n;i++){const a=i/n*TAU,k=1+.018*wob(Math.cos(a)*2+Math.sin(a),S,.5)*(o.j??1);P.push([x+Math.cos(a+(o.r||0))*rx*k,y+Math.sin(a+(o.r||0))*ry*k]);}
 if(o.r){const c=Math.cos(o.r),s=Math.sin(o.r);for(let i=0;i<n;i++){const a=i/n*TAU;P[i]=[x+Math.cos(a)*rx*c-Math.sin(a)*ry*s,y+Math.cos(a)*rx*s+Math.sin(a)*ry*c];}}
 smooth(P,true);if(fill){ctx.fillStyle=fill;ctx.fill();}if(o.w!==0){ctx.strokeStyle=o.col||INK;ctx.lineWidth=o.w||3;ctx.stroke();}}
function smooth(P,close){ctx.beginPath();const n=P.length;if(close){const m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];let s=m(P[n-1],P[0]);ctx.moveTo(...s);for(let i=0;i<n;i++)ctx.quadraticCurveTo(...P[i],...m(P[i],P[(i+1)%n]));ctx.closePath();}
 else{ctx.moveTo(...P[0]);for(let i=1;i<n-1;i++)ctx.quadraticCurveTo(...P[i],(P[i][0]+P[i+1][0])/2,(P[i][1]+P[i+1][1])/2);ctx.lineTo(...P[n-1]);}}
// box with optional orientation fn
function box3(c,d,col,o={}){const f=o.rot||(v=>v),h=mul(d,.5),V=[];for(let i=0;i<8;i++)V.push(add(c,f([(i&1?1:-1)*h[0],(i&2?1:-1)*h[1],(i&4?1:-1)*h[2]])));
 const Fs=[[0,1,3,2,0],[4,5,7,6,0],[0,1,5,4,-1],[2,3,7,6,1],[0,2,6,4,-.4],[1,3,7,5,-.4]];
 Fs.forEach((q,i)=>{const P=q.slice(0,4).map(j=>V[j]),m=mul(add(P[0],P[2]),.5),n=sub(m,c);if(dot(n,sub(cam.p,m))<=0)return;
  poly3(P,shade(col,q[4]*.16),{w:o.w??.016,seed:(o.seed||3)+i*5});});}
function shade(c,k){const n=parseInt(c.slice(1),16),f=v=>Math.round(clamp(k>0?mix(v,255,k):v*(1+k),0,255));return`rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`}
// ---------- rig ----------
const CH={
 stix:{leg:.98,arm:.74,torso:.66,hr:.235,hw:.9,hh:1.18,lw:.07,scarf:'#2f6fd0',tail:'band'},
 twig:{leg:.6,arm:.56,torso:.42,hr:.285,hw:1.08,hh:.98,lw:.07,scarf:'#e0382e',tail:'neck'},
 gran:{leg:.36,arm:.42,torso:.38,hr:.225,hw:1.06,hh:.96,lw:.055,scarf:'#7a4fa0'}};
const BASE={x:0,y:0,z:0,yaw:0,h:.96,lean:.03,side:0,bend:0,spin:0,roll:0,sq:1,lh:[.12,-.86,.18],rh:[.12,-.86,-.18],lf:[.1,0,.12],rf:[-.1,0,-.12],hy:0,hp:0,ht:0,hsq:1,
 eo:1,el:1,er:1,px:0,py:0,ps:1,ba:0,bh:0,mw:.5,mo:0,mc:.25,mt:0,ms:0,mx:0,ch:0,sp:0,tear:0,sweat:0,blush:0,vein:0,lump:0,band:0,fist:1,glint:0};
const FACES={
 neutral:{eo:1,el:1,er:1,px:0,py:0,ps:1,ba:0,bh:0,mw:.42,mo:0,mc:.2,mt:0,ms:0,ch:0,sp:0,tear:0,sweat:0,blush:0,vein:0},
 happy:{eo:1.05,ba:-.15,bh:.12,mw:.7,mo:.25,mc:.9,blush:.6,mt:0,vein:0,sweat:0},
 polite:{eo:.06,ba:-.3,bh:.3,mw:.85,mo:0,mc:1,mt:0,blush:.8,sweat:0,vein:0,el:1,er:1},
 forced:{eo:.95,el:1.15,er:.75,ps:.55,ba:.25,bh:.12,mw:.95,mo:.24,mc:.7,mt:1,sweat:1,vein:1,blush:0},
 smug:{eo:.5,ba:.1,bh:.18,mw:.55,mo:0,mc:.7,ms:.5,mt:0,sweat:0,blush:0,vein:0},
 squint:{eo:.3,el:1,er:1,ps:.8,ba:.55,bh:-.12,mw:.4,mo:0,mc:-.35,mt:0,sweat:0,blush:0,vein:0},
 angry:{eo:.85,el:1,er:1,ps:.75,ba:.75,bh:-.05,mw:.7,mo:.22,mc:-.5,mt:1,vein:1,sweat:0,blush:0},
 rage:{eo:1.25,el:1,er:1,ps:.4,ba:.9,bh:.05,mw:.95,mo:.85,mc:-.2,mt:.6,vein:1,sweat:0,blush:.7},
 yell:{eo:.8,ps:.6,ba:.8,bh:0,mw:.8,mo:.75,mc:-.1,mt:.6,vein:.5,blush:.4},
 shock:{eo:1.5,el:1,er:1,ps:.35,ba:-.35,bh:.4,mw:.38,mo:.5,mc:0,mt:0,sweat:.8,vein:0,blush:0},
 pain:{eo:.05,el:1,er:1,ba:-.6,bh:.05,mw:.9,mo:.3,mc:-.6,mt:1,tear:1,vein:0,sweat:1,blush:.5},
 hurt:{eo:1.35,el:1,er:1,ps:.25,ba:-.7,bh:.35,mw:.22,mo:.16,mc:-.6,mt:0,tear:1,vein:0,sweat:1,blush:1},
 dizzy:{eo:1.2,el:1.1,er:.9,sp:1,ba:-.3,bh:.2,mw:.6,mo:.35,mc:.1,mt:0,ms:.3,vein:0,sweat:0,tear:0},
 awe:{eo:1.4,el:1,er:1,ps:1.35,ba:-.35,bh:.35,mw:.4,mo:.35,mc:.5,mt:0,blush:.9,sweat:0,vein:0},
 jaw:{eo:1.6,el:1,er:1,ps:.22,ba:-.4,bh:.5,mw:.62,mo:2.6,mc:0,mt:.6,sweat:0,vein:0,tear:0,blush:0,sp:0},
 calm:{eo:.32,ba:-.12,bh:.1,mw:.4,mo:0,mc:.35,mt:0,blush:.4},
 wince:{eo:.4,el:.2,er:1.2,ps:.6,ba:-.5,bh:.2,mw:.8,mo:.2,mc:-.7,mt:1,sweat:1,vein:0,blush:0}};
const yawF=y=>[Math.cos(y),0,Math.sin(y)],yawS=y=>[Math.sin(y),0,-Math.cos(y)];
function rig(C,P){
 const F=yawF(P.yaw),S=yawS(P.yaw),piv=P.h*C.leg,cs=Math.cos(P.spin),sn=Math.sin(P.spin),cr=Math.cos(P.roll),sr=Math.sin(P.roll);
 const sqx=1/Math.sqrt(P.sq);
 const rot=v=>{let[f,u,s]=v;[f,u]=[f*cs+u*sn,u*cs-f*sn];[u,s]=[u*cr-s*sr,s*cr+u*sr];return[f,u,s]};
 const W3=v=>{const r=rot([v[0],v[1]-piv,v[2]]);r[1]+=piv;return[P.x+F[0]*r[0]*sqx+S[0]*r[2]*sqx,P.y+r[1]*P.sq,P.z+F[2]*r[0]*sqx+S[2]*r[2]*sqx]};
 const D3=v=>{const r=rot(v);return norm([F[0]*r[0]+S[0]*r[2],r[1],F[2]*r[0]+S[2]*r[2]])};
 const pel=[0,piv,0],up=[Math.sin(P.lean),Math.cos(P.lean)*Math.cos(P.side),Math.sin(P.side)];
 const neck=add(pel,mul(up,C.torso)),mid=add(add(pel,mul(up,C.torso*.5)),[-P.bend*C.torso,0,0]);
 const sh=add(pel,mul(up,C.torso*.86));
 const ik=(a,t,l,pole)=>{let d=sub(t,a),D=len(d)||1e-4;const h=l/2;if(D>=l*.999)return mul(add(a,t),.5);
  const n=mul(d,1/D);let q=sub(pole,mul(n,dot(pole,n)));q=norm(q);return add(mul(add(a,t),.5),mul(q,Math.sqrt(Math.max(0,h*h-D*D/4))))};
 const J={};
 for(const[k,g]of[['l',1],['r',-1]]){
  const s0=add(sh,[0,0,.07*g*C.arm]),h0=add(sh,mul(P[k+'h'],C.arm)),e0=ik(s0,h0,C.arm,[-.75,-.65,.35*g]);
  J[k+'s']=W3(s0);J[k+'e']=W3(e0);J[k+'h']=W3(h0);
  const p0=add(pel,[0,0,.05*g*C.leg]),f0=mul(P[k+'f'],C.leg),n0=ik(p0,f0,C.leg,[1,.12,.12*g]);
  J[k+'p']=W3(p0);J[k+'k']=W3(n0);J[k+'f']=W3(f0);
  const lift=clamp(P[k+'f'][1]*1.6,-.2,1.1);J[k+'t']=W3(add(f0,[.13*C.leg*Math.cos(lift)+.02,-.13*C.leg*Math.sin(lift)*(f0[0]<0?1:-.6),0]));}
 J.pel=W3(pel);J.mid=W3(mid);J.neck=W3(neck);J.sh=W3(sh);
 const hy=P.hy,hp=P.hp,ht=P.ht,hF=D3([Math.cos(hy)*Math.cos(hp),Math.sin(hp),-Math.sin(hy)*Math.cos(hp)]);
 const u0=D3([Math.sin(ht)*0-Math.sin(hp),Math.cos(ht)*Math.cos(hp),Math.sin(ht)]);const hU=norm(sub(u0,mul(hF,dot(u0,hF))));
 J.hF=hF;J.hU=hU;J.head=add(J.neck,mul(hU,C.hr*C.hh*.92));return J;}
// limb drawn as two bones with a rounded, visible joint
function limb(a,j,b,w,col,seed,extra=0){const A=proj(a),J=proj(j),B=proj(b),P=[],q=(p,r,t)=>({x:mix(p.x,r.x,t),y:mix(p.y,r.y,t),w:mix(p.s,r.s,t)*w});
 const m1=q(A,J,.78),m2=q(J,B,.22);for(let i=0;i<=5;i++)P.push(q(A,J,.78*i/5));for(let i=1;i<6;i++){const t=i/6,x=q(m1,J,1),I=(k)=>(1-t)**2*m1[k]+2*t*(1-t)*J[k]+t*t*m2[k];P.push({x:I('x'),y:I('y'),w:J.s*w*(1+.16*Math.sin(t*PI))});}
 for(let i=0;i<=5;i++)P.push(q(J,B,.22+.78*i/5));
 P.forEach((p,i)=>{const u=i/P.length;p.w=p.w*(1.04-.16*u)*(1+.07*wob(u*4,seed));p.x+=wob(u*3+1,seed+2)*A.s*.0045;p.y+=wob(u*3+7,seed+3)*A.s*.0045;if(extra)p.w+=extra;});ribbon(P,col);}
function drawChar(id,P,J,o={}){const C=CH[id],c=proj(J.sh);if(depth(J.sh)<.2)return;
 const sd={stix:10,twig:40,gran:70}[id],w=C.lw,col=o.col||INK;
 const torso=(cl,e)=>limb(J.neck,J.mid,J.pel,w*1.12,cl,sd,e);
 const arm=(k,cl,e)=>limb(J[k+'s'],J[k+'e'],J[k+'h'],w*.92,cl,sd+(k=='l'?1:2),e);
 const leg=(k,cl,e)=>{limb(J[k+'p'],J[k+'k'],J[k+'f'],w,cl,sd+(k=='l'?3:4),e);const a=proj(J[k+'f']),b=proj(J[k+'t']);ribbon([{x:a.x,y:a.y,w:a.s*w*1.0+e},{x:(a.x+b.x)/2,y:(a.y+b.y)/2,w:a.s*w*1.25+e},{x:b.x,y:b.y,w:b.s*w*.95+e}],cl)};
 const halo=o.halo||'rgba(253,246,230,.92)',hw=c.s*.032;
 if(o.halo!==0){torso(halo,hw);for(const k of'lr'){arm(k,halo,hw);leg(k,halo,hw);}}
 const L=[];for(const k of'lr'){L.push([depth(J[k+'e']),()=>arm(k,col,0)]);L.push([depth(J[k+'k']),()=>leg(k,col,0)]);
  L.push([depth(J[k+'h'])-.04,()=>hand(C,J,k,P,col)]);}
 L.push([depth(J.mid),()=>torso(col,0)]);
 if(id=='gran')L.push([depth(J.mid)-.02,()=>{const n=proj(J.neck),p=proj(J.pel),s=n.s,dx=p.x-n.x,dy=p.y-n.y;
  smooth([[n.x,n.y-.02*s],[n.x-.17*s,n.y+.1*s],[p.x-.23*s,p.y+.1*s],[p.x-.1*s,p.y+.15*s],[p.x+.05*s,p.y+.11*s],[p.x+.2*s,p.y+.13*s],[n.x+.17*s,n.y+.1*s]],true);
  ctx.fillStyle=C.scarf;ctx.fill();ctx.strokeStyle=INK;ctx.lineWidth=.022*s;ctx.stroke();
  for(let i=0;i<4;i++){const u=.25+i*.2;line2(n.x-.09*s+dx*u,n.y+dy*u+.05*s,n.x+.1*s+dx*u,n.y+dy*u+.07*s,.013*s,'#c9a3e6',i+5);}}]);
 L.push([depth(J.head)-(o.headFront??.06),()=>head(id,C,P,J,o)]);
 if(o.held)for(const h of o.held)L.push(h);
 L.sort((a,b)=>b[0]-a[0]).forEach(d=>d[1]());}
function hand(C,J,k,P,col){const p=proj(J[k+'h']),e=proj(J[k+'e']),r=C.lw*p.s*.86,a=Math.atan2(p.y-e.y,p.x-e.x);
 if(P.fist>.5){blob2(p.x+Math.cos(a)*r*.5,p.y+Math.sin(a)*r*.5,r*1.12*(P.fist>1?P.fist:1),r*1.02*(P.fist>1?P.fist:1),col,{w:Math.max(1.5,r*.18),col:PAPER,seed:k=='l'?5:6});}
 else for(let i=-1.5;i<=1.5;i++){const b=a+i*.42;ribbon([{x:p.x,y:p.y,w:r*.9},{x:p.x+Math.cos(b)*r*2.3,y:p.y+Math.sin(b)*r*2.3,w:r*.55}],col);}}
// ---------- head & face ----------
function head(id,C,P,J,o){const c=proj(J.head),r=C.hr*c.s;let ux=dot(J.hU,cam.R),uy=dot(J.hU,cam.U);const rot=Math.atan2(ux,uy),cr=Math.cos(rot),sr=Math.sin(rot);
 const Rr=sub(mul(cam.R,cr),mul(cam.U,sr)),Uu=add(mul(cam.R,sr),mul(cam.U,cr)),B=norm(sub(cam.p,J.head));
 const F=J.hF,cx=dot(F,Rr),cy=clamp(dot(F,Uu),-1,1),cz=dot(F,B);let a=Math.atan2(cx,cz),sg=Math.sign(a)||1;a=Math.abs(a);
 a=a<=1.95?.9*(1-Math.exp(-a/.85)):a<2.5?mix(.81,2.5,(a-1.95)/.55):a;a*=sg;const el=Math.asin(cy)*.55;
 const mo=P.mo,jaw=Math.max(0,mo-.45)*.62,hw=C.hw,hh=C.hh*P.hsq,tx=1/Math.sqrt(P.hsq);
 if(id=='twig'&&mo>=1.4)scarf(C,J,rot);
 ctx.save();ctx.translate(c.x,c.y);ctx.rotate(rot);ctx.scale(r*tx,r);
 const lw=.115;ctx.lineCap='round';ctx.lineJoin='round';
 // back accessories
 if(id=='gran'){const bx=-Math.sin(a)*.75;eblob(bx,-hh*1.08,.42,.36,'#cfcbd4',lw,1);cline([[bx-.2,-hh*1.15],[bx,-hh*1.25],[bx+.2,-hh*1.1]],.05,'#8d8894');}
 if(id=='stix'){const bx=-Math.sin(a)*.5;cline([[bx,-hh*.95],[bx-.1,-hh*1.25],[bx-.3*sg,-hh*1.55]],.26);cline([[bx,-hh*.95],[bx+.05,-hh*1.3],[bx-.05*sg,-hh*1.62]],.2);cline([[bx-.13,-hh*1.06],[bx+.13,-hh*1.06]],.13,C.scarf);}
 if(id=='twig'){for(const q of[-.35,0,.35])cline([[q*.3-Math.sin(a)*.3,-hh*.95],[q*.7-Math.sin(a)*.35,-hh*1.2],[q*1.1-Math.sin(a)*.55,-hh*1.38+Math.abs(q)*.4]],.1);}
 // skull + jaw
 const pts=[];for(let i=0;i<30;i++){const t=i/30*TAU,k=1+.014*wob(Math.cos(t)*2+Math.sin(t),{stix:21,twig:51,gran:81}[id]),s=Math.sin(t),X=Math.cos(t)*hw*k*(s>0?1-.12*clamp(jaw)*s:1),Y=s*hh*k+(s>0?jaw*Math.pow(s,.6):0);pts.push([X,Y]);}
 smooth(pts,true);if(o.halo!==0){ctx.strokeStyle=o.halo||'rgba(253,246,230,.92)';ctx.lineWidth=lw+.12;ctx.stroke();}ctx.fillStyle=o.headFill||'#fffdf7';ctx.fill();ctx.strokeStyle=o.col||INK;ctx.lineWidth=lw;ctx.stroke();
 if(o.col){ctx.restore();return;}
 // soft cheek shadow
 ctx.save();smooth(pts,true);ctx.clip();ctx.fillStyle='rgba(120,130,190,.16)';ctx.beginPath();ctx.ellipse(-.42*hw,-.25,hw*1.25,hh*1.25+jaw,0,0,TAU);ctx.rect(3,-3,-6,8);ctx.fill('evenodd');
 if(id=='stix')BAND(hw,hh,el,C.scarf);
 // face features on the sphere
 const at=(ph,th)=>{const x=Math.sin(a+ph)*Math.cos(th)*hw,y=-Math.sin(th+el)*hh;return[x,y,Math.cos(a+ph)]};
 if(P.blush>0)for(const e of[-1,1]){const[x,y,k]=at(e*.62,-.2);if(k>.05){ctx.fillStyle=`rgba(240,90,90,${.32*P.blush})`;ctx.beginPath();ctx.ellipse(x,y,.24*k+.03,.13,0,0,TAU);ctx.fill();}}
 for(const e of[-1,1]){const big=id=='gran'?.82:1,[x,y,k]=at(e*.38,.16);if(k<.02)continue;const o1=P.eo*(e<0?P.el:P.er),w=.255*Math.pow(k,.7)*big*(1+.1*Math.max(0,o1-1)),h=.34*big*Math.min(o1,1.7);
  if(id=='gran'){ctx.fillStyle='rgba(190,225,240,.45)';ctx.strokeStyle='#8a5a1e';ctx.lineWidth=.07;ctx.beginPath();ctx.ellipse(x,y,.36*k+.04,.36,0,0,TAU);ctx.fill();ctx.stroke();}
  if(o1<.16){const f=P.ba<-.45?-1:1;if(P.ba<-.5&&P.mt>.5){cline([[x-e*w*1.1*-1,y-.14],[x+e*w*-.7,y+.02],[x-e*w*1.1*-1,y+.16]],.1);}else cline([[x-w,y+.07*f],[x,y-.12*f],[x+w,y+.07*f]],.1);}
  else{ctx.save();ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,TAU);ctx.fillStyle='#fff';ctx.fill();ctx.save();ctx.clip();
   if(P.sp>.5){ctx.strokeStyle=INK;ctx.lineWidth=.05;ctx.beginPath();for(let i=0;i<40;i++){const q=i/40*TAU*2.6+T*9*e,rr=i/40*.3;ctx.lineTo(x+Math.cos(q)*rr,y+Math.sin(q)*rr);}ctx.stroke();}
   else{const pr=.135*P.ps*big+.015,X=x+(P.px+Math.sin(a)*.25)*w*.75,Y=y-P.py*h*.62;ctx.fillStyle=INK;ctx.beginPath();ctx.ellipse(X,Y,pr*(.6+.4*k),pr*1.15,0,0,TAU);ctx.fill();if(P.ps>.45){ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(X-pr*.3,Y-pr*.45,pr*(P.ps>1.2?.45:.3),0,TAU);ctx.fill();}}
   ctx.restore();ctx.strokeStyle=INK;ctx.lineWidth=.075;ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,TAU);ctx.stroke();
   if(o1<.8)cline([[x-w*1.08,y-h*.8],[x+w*1.08,y-h*.8]],.1);ctx.restore();}
  if(P.glint>0&&id=='gran'){ctx.globalAlpha=P.glint;ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(x,y,.34*k+.04,.34,0,0,TAU);ctx.fill();ctx.globalAlpha=1;cline([[x-.2,y+.18],[x+.12,y-.2]],.05,'#9fd4ea');}
  // brows
  const by=y-Math.max(h,.2)-.15-P.bh*.36,inn=P.ba*.24,t=id=='gran'?.09:.135;cline([[x+e*(w+.06),by-inn*.8-(P.ba<0?-.05:0)],[x,by-.05],[x-e*(w+.02),by+inn]],t,id=='gran'?'#a9a4b0':INK);
  if(P.tear>.2){const f=(T*1.6+(e>0?.4:0))%1;ctx.fillStyle='#69b7ee';ctx.strokeStyle=INK;ctx.lineWidth=.04;const Y=y+h*.7+f*.75;ctx.beginPath();ctx.moveTo(x,Y-.2);ctx.quadraticCurveTo(x+.17,Y+.1,x,Y+.13);ctx.quadraticCurveTo(x-.17,Y+.1,x,Y-.2);ctx.fill();ctx.stroke();}}
 // nose for gran
 if(id=='gran'){const[x,y]=at(0,-.12);cline([[x,y-.05],[x+.1*sg,y+.05],[x,y+.08]],.06);for(const e of[-1,1]){const[x2,y2,k]=at(e*.72,-.32);if(k>.1)cline([[x2,y2-.1],[x2+e*.05,y2],[x2,y2+.1]],.04,'#9a93a0');}}
 // mouth
 {const[x0,y0,k]=at(P.mx*.3,-.42);if(k>.02){const w=P.mw*.62*Math.pow(k,.6),x=x0,cv=P.mc*.2,sk=P.ms*.16;
  if(mo<.07){cline([[x-w,y0-cv+sk],[x-w*.4,y0+cv*.55+sk*.3],[x+w*.4,y0+cv*.55-sk*.3],[x+w,y0-cv-sk]],.095);
   if(P.ch>0){ctx.fillStyle='#fffdf7';eblob(x+.3*Math.sin(T*9)*P.ch,y0-.06,.26*P.ch,.2*P.ch,'#fffdf7',.07,3);}}
  else{const h=mo*.42+jaw*.62,top=y0-.05-cv*.5;const M=()=>{ctx.beginPath();ctx.moveTo(x-w,top-cv*.5+sk);ctx.quadraticCurveTo(x,top+cv*.7-.03,x+w,top-cv*.5-sk);ctx.bezierCurveTo(x+w*1.05,top+h*1.15,x+w*.5,top+h*1.3,x,top+h*1.3);ctx.bezierCurveTo(x-w*.5,top+h*1.3,x-w*1.05,top+h*1.15,x-w,top-cv*.5+sk);ctx.closePath()};
   M();ctx.fillStyle='#6a1420';ctx.fill();ctx.save();M();ctx.clip();ctx.fillStyle='#ee6b75';ctx.beginPath();ctx.ellipse(x,top+h*1.28,w*.72,h*.5,0,0,TAU);ctx.fill();
   if(P.mt>.1){ctx.fillStyle='#fff';if(P.mt>.8&&mo<.4){ctx.fillRect(x-w*1.2,top-.4,w*2.4,h*2+.5);ctx.strokeStyle=INK;ctx.lineWidth=.045;ctx.beginPath();ctx.moveTo(x-w,top+h*.62);ctx.lineTo(x+w,top+h*.62);for(let i=-2;i<=2;i++){ctx.moveTo(x+i*w*.36,top-.2);ctx.lineTo(x+i*w*.36,top+h*1.4);}ctx.stroke();}
    else{ctx.beginPath();ctx.rect(x-w*1.2,top-.3,w*2.4,.3+Math.min(.17,h*.35)+cv*.2);ctx.fill();}}
   ctx.restore();M();ctx.strokeStyle=INK;ctx.lineWidth=.085;ctx.stroke();}}}
 if(P.band>.5){ctx.save();const q0=at(id=='stix'?.78:-.78,-.16);ctx.translate(q0[0],q0[1]);ctx.scale(Math.max(.3,q0[2]),1);ctx.rotate(.5);for(const q of[0,PI/2]){ctx.save();ctx.rotate(q);ctx.fillStyle='#f3c99b';ctx.strokeStyle=INK;ctx.lineWidth=.045;ctx.beginPath();ctx.roundRect(-.26,-.08,.52,.16,.07);ctx.fill();ctx.stroke();ctx.restore();}ctx.restore();}
 ctx.restore();// clip
 if(P.lump>.1){eblob(id=='stix'?.45:-.1,-hh*1.0-.18*P.lump,.27*P.lump,.34*P.lump,'#f4a09a',.09,7);const x=id=='stix'?.45:-.1;cline([[x-.12,-hh*1.12],[x+.08,-hh*1.2]],.05,'#fff');}
 if(P.vein>.5&&id!='gran'){const x=-.62*sg,y=-hh*.72;for(const[q1,q2]of[[-1,-1],[1,-1],[1,1],[-1,1]])cline([[x+q1*.05,y+q2*.17],[x+q1*.055,y+q2*.055],[x+q1*.17,y+q2*.05]],.065,'#d3202a');}
 if(P.sweat>.5){const f=(T*1.1)%1,x=-sg*hw*1.12,y=-hh*.55+f*.5;ctx.fillStyle='#7fc6f2';ctx.strokeStyle=INK;ctx.lineWidth=.05;ctx.beginPath();ctx.moveTo(x,y-.26);ctx.quadraticCurveTo(x+.2,y+.1,x,y+.13);ctx.quadraticCurveTo(x-.2,y+.1,x,y-.26);ctx.fill();ctx.stroke();}
 ctx.restore();
 if(id=='twig'&&P.mo<1.4)scarf(C,J,rot);}
function scarf(C,J,rot){{const n=proj(J.neck),s=n.s;ctx.save();ctx.translate(n.x,n.y);ctx.rotate(rot);ctx.fillStyle=C.scarf;ctx.strokeStyle=INK;ctx.lineWidth=.02*s;ctx.beginPath();ctx.ellipse(0,.02*s,.155*s,.07*s,0,0,TAU);ctx.fill();ctx.stroke();ctx.restore();}}
const cline=(P,w,col=INK)=>{smooth(P);ctx.strokeStyle=col;ctx.lineWidth=w;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke()};
const eblob=(x,y,rx,ry,f,w,seed)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,TAU);ctx.fillStyle=f;ctx.fill();ctx.strokeStyle=INK;ctx.lineWidth=w;ctx.stroke()};
const BAND=(hw,hh,el,col)=>{const y=-.86*hh-el*.3;ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(-1.2*hw,y-.02);ctx.quadraticCurveTo(0,y+.18,1.2*hw,y-.02);ctx.lineTo(1.2*hw,y+.2);ctx.quadraticCurveTo(0,y+.42,-1.2*hw,y+.2);ctx.closePath();ctx.fill();ctx.strokeStyle=INK;ctx.lineWidth=.06;ctx.stroke()};
// aim a hand at a world-space point
function reach(id,P,k,w){const J=rig(CH[id],P),d=sub(w,J.sh);P[k+'h']=mul([dot(d,yawF(P.yaw)),d[1],dot(d,yawS(P.yaw))],1/CH[id].arm)}
// ---------- cloth tails (verlet) ----------
function tailAnchor(id,J){return id=='stix'?add(J.head,add(mul(J.hF,-CH.stix.hr*.8),mul(J.hU,CH.stix.hr*.75))):add(J.neck,mul(J.hF,-.13))}
function stepTail(st,a,dt,back){const n=st.p.length;for(let q=0;q<n;q++){const p=st.p[q],v=mul(sub(p,st.o[q]),.93);st.o[q]=p;st.p[q]=add(add(p,v),[back[0]*dt*dt*5,-6.5*dt*dt+Math.sin(st.t*7+q)*.0006,back[2]*dt*dt*5]);}
 for(let k=0;k<5;k++){st.p[0]=a;for(let q=1;q<n;q++){const d=sub(st.p[q],st.p[q-1]),l=len(d)||1e-5,f=(l-st.L)/l;if(q>1){st.p[q-1]=add(st.p[q-1],mul(d,f*.5));st.p[q]=sub(st.p[q],mul(d,f*.5));}else st.p[q]=sub(st.p[q],mul(d,f));}st.p[0]=a;for(const p of st.p)p[1]=Math.max(p[1],st.floor);}
 st.t+=dt;}
function drawTail(id,st){const c=CH[id].scarf;[0,1].forEach(k=>{const P=st.p.map((p,i)=>{const s=proj(add(p,[0,k*-.02*i+Math.sin(T*6+i+k*2)*.006*i,k*.03*i]));return{x:s.x,y:s.y,w:s.s*(id=='stix'?.055:.085)*(1+.12*i)}});ribbon(P.map(p=>({...p,w:p.w+st.s*.026})),INK);ribbon(P,k?c:shade(c,-.2));})}
