/* Drawing kit: math and primitives.
   Stage is 720x1280, vertical. Everything is a pure function of t (seconds). */
const cv=document.getElementById('c');
let x=cv.getContext('2d');
const W=720,H=1280,TAU=Math.PI*2;
let ENV=[];
const env=t=>ENV[Math.max(0,Math.floor(t*100))]||0;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const k=(t,a,b)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)};
const back=(t,a,b)=>{const u=clamp((t-a)/(b-a))-1;return 1+u*u*(2.7*u+1.7)};
const mix=(a,b,u)=>a+(b-a)*u;
const hash=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};
const noise=t=>{const i=Math.floor(t),f=t-i;return mix(hash(i),hash(i+1),f*f*(3-2*f))*2-1};
const blink=(t,seed=0)=>{const p=(t+seed*1.37)%3.3;return p<.16?Math.sin(p/.16*Math.PI):0};

/* who is speaking when; filled from cues.json by render.js */
let CUES=[];
const talk=(who,t)=>CUES.some(c=>c.who===who&&t>=c.start&&t<=c.end)?clamp(env(t)*6):0;

/* ---------- primitives ---------- */
const rect=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(a,b,w,h)};
const ell=(a,b,rx,ry,c,rot=0)=>{x.fillStyle=c;x.beginPath();x.ellipse(a,b,Math.max(.01,rx),Math.max(.01,ry),rot,0,TAU);x.fill()};
const path=(d,fill,stroke,lw=1)=>{const p=new Path2D(d);if(fill){x.fillStyle=fill;x.fill(p)}if(stroke){x.strokeStyle=stroke;x.lineWidth=lw;x.lineCap='round';x.lineJoin='round';x.stroke(p)}};
const line=(pts,c,lw)=>{x.strokeStyle=c;x.lineWidth=lw;x.lineCap='round';x.lineJoin='round';x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.stroke()};
const at=(a,b,s,rot,fn)=>{x.save();x.translate(a,b);x.rotate(rot);x.scale(s,s);fn();x.restore()};
const fade=(al,fn)=>{if(al<=0)return;x.save();x.globalAlpha*=al;fn();x.restore()};
function glow(a,b,r,rgb,al){if(al<=0)return;const g=x.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,`rgba(${rgb},${al})`);g.addColorStop(1,`rgba(${rgb},0)`);x.fillStyle=g;x.fillRect(a-r,b-r,r*2,r*2)}
function vgrad(a,b,w,h,c0,c1){const g=x.createLinearGradient(0,b,0,b+h);g.addColorStop(0,c0);g.addColorStop(1,c1);rect(a,b,w,h,g)}
function limb(a,b,c,d,w0,w1,col){const an=Math.atan2(d-b,c-a)+Math.PI/2,ca=Math.cos(an),sa=Math.sin(an);x.fillStyle=col;x.beginPath();
  x.moveTo(a+ca*w0/2,b+sa*w0/2);x.lineTo(c+ca*w1/2,d+sa*w1/2);x.lineTo(c-ca*w1/2,d-sa*w1/2);x.lineTo(a-ca*w0/2,b-sa*w0/2);x.fill();ell(a,b,w0/2,w0/2,col);ell(c,d,w1/2,w1/2,col)}
function ik(sx,sy,tx,ty,l1,l2,bend){let dx=tx-sx,dy=ty-sy,d=Math.hypot(dx,dy)||1;const m=l1+l2-1;if(d>m){dx*=m/d;dy*=m/d;d=m}
  const a=Math.atan2(dy,dx)+bend*Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1));return[sx+Math.cos(a)*l1,sy+Math.sin(a)*l1,sx+dx,sy+dy]}
function elbow(sx,sy,tx,ty,d){const f=clamp(Math.hypot(tx-sx,ty-sy)/230,.5,1),a=ik(sx,sy,tx,ty,150*f,142*f,1),b=ik(sx,sy,tx,ty,150*f,142*f,-1);
  return d*a[0]+a[1]*.6>d*b[0]+b[1]*.6?a:b}
function hand(a,b,ang,s,col,curl=0,spread=1){at(a,b,s,ang,()=>{ell(16,0,24,19,col);
  for(let i=0;i<4;i++){const o=(i-1.5)*9.5,sp=o*(1+spread*.55),mx=44-curl*8,ex=64-curl*38;limb(26,o,mx,sp,11,9,col);limb(mx,sp,ex,sp+o*spread*.3+curl*6,9,7,col)}
  limb(8,-14,30,-30,13,10,col);limb(30,-30,44-curl*10,-30+curl*12,10,8,col)})}

/* ---------- small effects ---------- */
function motes(t,n,a,b,w,h,rgb='255,205,140'){for(let i=0;i<n;i++){const px=a+((hash(i*5)*w+t*(4+hash(i)*9))%w),py=b+((hash(i*9)*h-t*(2+hash(i*2)*6))%h+h)%h;ell(px+noise(t+i)*6,py,1.6,1.6,`rgba(${rgb},${.18+.2*Math.sin(t*2+i)**2})`)}}

