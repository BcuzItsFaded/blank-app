'use strict';
const W = 1920, H = 1080, TAU = Math.PI * 2;
const C = {
  washi:'#e8dcc0', washiD:'#d8c7a2', sumi:'#1c1a1e', indigo:'#1e3556', prussian:'#234a6e',
  blue:'#4f7f99', pale:'#a9c3c2', verm:'#b4452f', vermD:'#87301f', ochre:'#c7954a',
  gold:'#d9b26a', sage:'#7c8a69', pine:'#3d5648', plum:'#6a4a66', rose:'#cf8f86',
  white:'#f3ecdc', night:'#141d33', skin:'#ecd3b4'
};
const clamp = (x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const lerp = (a,b,t)=>a+(b-a)*t;
const ease = t=>{t=clamp(t);return t*t*(3-2*t);};
const seg = (t,a,b)=>ease((t-a)/(b-a));
function rng(seed){let s=seed>>>0;return()=>{s=(s+0x6D2B79F5)>>>0;let t=Math.imul(s^(s>>>15),1|s);t^=t+Math.imul(t^(t>>>7),61|t);return((t^(t>>>14))>>>0)/4294967296;};}
const hash = n=>{const s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s);};
const noise1 = x=>{const i=Math.floor(x),f=x-i;return lerp(hash(i),hash(i+1),f*f*(3-2*f));};
const fbm = x=>noise1(x)*0.6+noise1(x*2.3+11)*0.28+noise1(x*5.1+29)*0.12;

function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
const _cache = {};
function cached(key,w,h,fn){ if(!_cache[key]){const c=canvas(w,h);fn(c.getContext('2d'));_cache[key]=c;} return _cache[key]; }

// Catmull-Rom resampling of control points
function spline(pts, closed=false, n=10){
  const out=[], L=pts.length, P=i=>closed?pts[((i%L)+L)%L]:pts[clamp(i,0,L-1)];
  const end=closed?L:L-1;
  for(let i=0;i<end;i++){
    const p0=P(i-1),p1=P(i),p2=P(i+1),p3=P(i+2);
    for(let j=0;j<n;j++){const t=j/n,t2=t*t,t3=t2*t;
      out.push([0,1].map(k=>0.5*(2*p1[k]+(-p0[k]+p2[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t2+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*t3)));
    }
  }
  if(!closed) out.push(pts[L-1]);
  return out;
}
function trace(g,pts,closed=true){g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)g.lineTo(pts[i][0],pts[i][1]);if(closed)g.closePath();}

// brush line: swelling, tapered, slightly trembling
function ink(g,pts,w=4,opt={}){
  const {color=C.sumi,t0=0.12,t1=0.12,jit=0.35,seed=1}=opt;
  const n=pts.length; if(n<2)return;
  const L=[],R=[];
  for(let i=0;i<n;i++){
    const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)];
    let dx=b[0]-a[0],dy=b[1]-a[1];const d=Math.hypot(dx,dy)||1;dx/=d;dy/=d;
    const u=i/(n-1);
    const tp=Math.min(1,t0?0.18+0.82*u/t0:1, t1?0.18+0.82*(1-u)/t1:1);
    const ww=w*0.5*tp*(1+(noise1(i*0.21+seed*7)-0.5)*jit*1.6);
    L.push([pts[i][0]-dy*ww,pts[i][1]+dx*ww]);R.push([pts[i][0]+dy*ww,pts[i][1]-dx*ww]);
  }
  g.fillStyle=color;trace(g,L.concat(R.reverse()));g.fill();
}
const line=(g,ctrl,w,opt)=>ink(g,spline(ctrl,false,12),w,opt);

// filled + inked shape
function shape(g,ctrl,fill,w=3.5,opt={}){
  const pts=spline(ctrl,true,opt.n||10);
  if(fill){g.fillStyle=fill;trace(g,pts);g.fill();}
  if(w){ink(g,pts.concat([pts[0]]),w,{t0:0,t1:0,seed:opt.seed||3,color:opt.line||C.sumi,jit:0.6});}
  return pts;
}
function grad(g,x0,y0,x1,y1,stops){const gr=g.createLinearGradient(x0,y0,x1,y1);stops.forEach(([o,c])=>gr.addColorStop(o,c));return gr;}
function rgba(hex,a){const n=parseInt(hex.slice(1),16);return `rgba(${n>>16},${(n>>8)&255},${n&255},${a})`;}
function mix(a,b,t){const x=parseInt(a.slice(1),16),y=parseInt(b.slice(1),16);const f=s=>Math.round(lerp((x>>s)&255,(y>>s)&255,t));return '#'+((1<<24)|(f(16)<<16)|(f(8)<<8)|f(0)).toString(16).slice(1);}
function disc(g,x,y,r,fill){g.fillStyle=fill;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();}
function glow(g,x,y,r,color,a){const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,rgba(color,a));gr.addColorStop(0.45,rgba(color,a*0.35));gr.addColorStop(1,rgba(color,0));g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2);}

// woodblock sky: flat ground colour with bokashi bands top and horizon
function sky(g,base,top,low,horizon=760){
  g.fillStyle=base;g.fillRect(-100,-100,W+200,H+200);
  g.fillStyle=grad(g,0,0,0,300,[[0,top],[0.25,rgba(top,0.9)],[1,rgba(top,0)]]);g.fillRect(-100,-100,W+200,400);
  if(low){g.fillStyle=grad(g,0,horizon-380,0,horizon,[[0,rgba(low,0)],[1,low]]);g.fillRect(-100,horizon-380,W+200,380+H-horizon+100);}
}

// ridge of mountains with contour, snow and brush texture
function mountain(g,o){
  const {peaks,base,fill,foot,seed=1,rough=18,line=3.5,snow=false,texture=true}=o;
  const pts=[];
  for(let i=0;i<peaks.length-1;i++){
    const [x0,y0]=peaks[i],[x1,y1]=peaks[i+1];
    const n=Math.max(4,Math.round(Math.abs(x1-x0)/14));
    for(let j=0;j<n;j++){const u=j/n;const e=u*0.75+ease(u)*0.25;
      pts.push([lerp(x0,x1,u),lerp(y0,y1,e)+(fbm(i*9+u*n*0.35+seed*31)-0.5)*rough*(j?1:0)]);}
  }
  pts.push(peaks[peaks.length-1]);
  const poly=pts.concat([[peaks[peaks.length-1][0],base],[peaks[0][0],base]]);
  const top=Math.min(...peaks.map(p=>p[1]));
  g.save();
  g.fillStyle=grad(g,0,top,0,base,[[0,fill],[0.55,mix(fill,foot||C.washi,0.35)],[1,foot||C.washi]]);
  trace(g,poly);g.fill();
  g.clip();
  if(snow){
    for(const [px,py] of peaks){ if(py>top+60)continue;
      const r=rng(seed*5+Math.round(px)),edge=[];
      for(let k=0;k<=22;k++){const u=k/22,tongue=k&1?18+r()*74:-4+r()*20;edge.push([px-190+u*380+(r()-0.5)*8,py+54+tongue]);}
      const e=edge;
      g.fillStyle=C.white;trace(g,[[px-190,py-60],[px+190,py-60]].concat(e.slice().reverse()));g.fill();
      ink(g,e,2.6,{color:rgba(C.indigo,0.75),t0:0,t1:0});
    }
  }
  if(texture){
    const r=rng(seed*13);
    for(let i=0;i<pts.length;i+=5){const [x,y]=pts[i];if(r()<0.35)continue;
      const len=30+r()*110,lean=(r()-0.5)*50;
      ink(g,spline([[x,y+8],[x+lean*0.4,y+len*0.5],[x+lean,y+len]],false,6),2+r()*2,{color:rgba(C.sumi,0.28),t0:0.3,t1:0.6});
    }
  }
  g.restore();
  ink(g,pts,line,{t0:0.03,t1:0.03,seed,color:rgba(C.sumi,0.85),jit:0.8});
}

// Yamato-e style banded mist: one silhouette, soft ends, fine printed edge
function mist(g,x,y,w,h,color=C.white,alpha=0.92){
  g.save();g.globalAlpha*=alpha*0.9;
  const bars=()=>{g.beginPath();for(const [bx,by,bw,bh] of [[x,y,w,h],[x+w*0.12,y-h*0.7,w*0.46,h],[x+w*0.38,y+h*0.7,w*0.55,h]])g.roundRect(bx,by,bw,bh,bh/2);};
  g.fillStyle=grad(g,x,0,x+w,0,[[0,rgba(color,0.15)],[0.2,color],[0.8,color],[1,rgba(color,0.15)]]);
  bars();g.fill();
  for(let k=0;k<3;k++)line(g,[[x+w*(0.2+k*0.12),y+h*(0.25+k*0.22)],[x+w*(0.42+k*0.12),y+h*(0.3+k*0.22)],[x+w*(0.62+k*0.12),y+h*(0.25+k*0.22)]],2,{color:rgba(C.indigo,0.22),t0:0.5,t1:0.5});
  g.restore();
}
function mistDrift(g,t,list){for(const m of list){const [x,y,w,h,v,col,a]=m;const span=W+w+200;const xx=((x+v*t)%span+span)%span-w-100;mist(g,xx,y+Math.sin(t*0.5+x)*5,w,h,col||C.white,a==null?0.9:a);}}

// curled ink cloud
function curlCloud(g,x,y,s,fill=C.white,lineC=C.indigo){
  g.save();g.translate(x,y);g.scale(s,s);
  shape(g,[[-190,40],[-170,-5],[-115,-8],[-100,-55],[-35,-75],[15,-45],[55,-70],[110,-50],[120,-10],[175,-2],[200,40],[90,52],[-20,44],[-110,56]],fill,3.5,{line:lineC});
  const curl=(cx,cy,r,d)=>{const p=[];for(let i=0;i<=26;i++){const a=Math.PI*(d>0?1:0)+d*i/26*Math.PI*2.4;const rr=r*(1-i/34);p.push([cx+Math.cos(a)*rr,cy+Math.sin(a)*rr]);}ink(g,p,4,{color:rgba(lineC,0.75),t0:0.1,t1:0.4});};
  curl(-55,-22,34,1);curl(62,-22,30,-1);curl(140,20,18,1);
  g.restore();
}

// twisting pine with flat needle pads
function needlePad(g,x,y,s,seed,sway){
  g.save();g.translate(x+sway,y+sway*0.2);g.scale(s,s);
  shape(g,[[-150,22],[-120,-18],[-60,-42],[10,-52],[80,-38],[140,-10],[158,20],[90,30],[0,22],[-90,34]],C.pine,3);
  const r=rng(seed);
  for(let i=0;i<34;i++){const px=-125+r()*250,py=-28+r()*46;
    if((px*px)/(150*150)+((py+8)*(py+8))/(40*40)>1)continue;
    const a0=-Math.PI*0.95;for(let k=0;k<9;k++){const a=a0+k*0.22+(r()-0.5)*0.1;
      g.strokeStyle=rgba(k%2?C.sumi:'#a5b58c',0.75);g.lineWidth=1.7;g.beginPath();g.moveTo(px,py+8);g.lineTo(px+Math.cos(a)*24,py+8+Math.sin(a)*24);g.stroke();}
  }
  g.restore();
}
function trunk(g,ctrl,w0,w1,color='#57402f'){
  const pts=spline(ctrl,false,16),L=[],R=[],n=pts.length;
  for(let i=0;i<n;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)];let dx=b[0]-a[0],dy=b[1]-a[1];const d=Math.hypot(dx,dy)||1;
    const ww=lerp(w0,w1,i/(n-1))/2*(1+(noise1(i*0.3)-0.5)*0.35);L.push([pts[i][0]-dy/d*ww,pts[i][1]+dx/d*ww]);R.push([pts[i][0]+dy/d*ww,pts[i][1]-dx/d*ww]);}
  g.fillStyle=color;trace(g,L.concat(R.slice().reverse()));g.fill();
  ink(g,L,5,{t0:0,t1:0.2});ink(g,R,5,{t0:0,t1:0.2,seed:9});
  const r=rng(7);for(let i=4;i<n-4;i+=3){const u=r();const p=[lerp(L[i][0],R[i][0],u),lerp(L[i][1],R[i][1],u)];g.strokeStyle=rgba(C.sumi,0.55);g.lineWidth=2;g.beginPath();g.ellipse(p[0],p[1],4+r()*9,2+r()*4,r()*3,0,TAU*0.75);g.stroke();}
}

// wind: looping ink curls
function windLines(g,t,seed,n,color,alpha=0.5){
  const r=rng(seed);
  for(let i=0;i<n;i++){
    const y=120+r()*760,sp=0.18+r()*0.12,off=r(),len=260+r()*260,curl=r()<0.5;
    const u=(t*sp+off)%1;const x=lerp(-len-200,W+200,u);
    const pts=[];for(let k=0;k<=40;k++){const v=k/40;pts.push([x+v*len,y+Math.sin(v*5+i+t*1.5)*18]);}
    if(curl){const [ex,ey]=pts[40];for(let k=1;k<=24;k++){const a=Math.PI/2-k/24*TAU*0.9,rr=34*(1-k/36);pts.push([ex+Math.cos(a)*rr,ey-34+Math.sin(a)*rr]);}}
    ink(g,pts,3.4,{color:rgba(color,alpha*Math.sin(u*Math.PI)),t0:0.35,t1:0.25});
  }
}
// drifting leaves / petals
function flutter(g,t,seed,n,color,size=14,vx=220,vy=60){
  const r=rng(seed);
  for(let i=0;i<n;i++){
    const ox=r()*(W+200),oy=r()*(H+100),s=0.6+r()*0.9,ph=r()*TAU;
    const x=((ox+vx*s*t)%(W+200)+W+200)%(W+200)-100;
    const y=((oy+vy*s*t+Math.sin(t*2*s+ph)*40)%(H+100)+H+100)%(H+100)-50;
    g.save();g.translate(x,y);g.rotate(t*2.2*s+ph);g.scale(1,0.35+0.65*Math.abs(Math.sin(t*3*s+ph)));
    g.fillStyle=color;g.beginPath();g.moveTo(-size*s,0);g.quadraticCurveTo(0,-size*s*0.7,size*s,0);g.quadraticCurveTo(0,size*s*0.7,-size*s,0);g.fill();
    g.strokeStyle=rgba(C.sumi,0.55);g.lineWidth=1.3;g.stroke();g.restore();
  }
}
function rain(g,t,alpha){
  const r=rng(99);g.save();g.lineWidth=1.6;
  for(let i=0;i<260;i++){const ox=r()*(W+500),oy=r()*(H+300),len=90+r()*160,sp=1500+r()*500;
    const y=(oy+sp*t)%(H+300)-200;const x=((ox-sp*0.28*t)%(W+500)+W+500)%(W+500)-200;
    g.strokeStyle=rgba(i%3?C.sumi:C.white,alpha*(0.3+r()*0.5));g.beginPath();g.moveTo(x,y);g.lineTo(x-len*0.28,y+len);g.stroke();}
  g.restore();
}
function moon(g,x,y,r,color){glow(g,x,y,r*3,color,0.35);disc(g,x,y,r,color);g.strokeStyle=rgba(C.sumi,0.35);g.lineWidth=2;g.beginPath();g.arc(x,y,r,0,TAU);g.stroke();}
