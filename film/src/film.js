'use strict';
// [scene, duration, vertical japanese title, english line]
const SCENES=[
  [scDawn,10,'夜明けの峰','Dawn over the ridges'],
  [scRoad,12,'風の道','The road of wind'],
  [scShore,13,'狐火の浜','The shore of fox-fire'],
  [scWave,12,'大波','The great wave'],
  [scDragon,13,'波の龍','The dragon in the tide'],
  [scCalm,13,'凪の朝','The becalmed morning'],
];
const XF=1.1;
const STARTS=[];{let a=0;for(const s of SCENES){STARTS.push(a);a+=s[1];}}
const TOTAL=STARTS[STARTS.length-1]+SCENES[SCENES.length-1][1];

function seal(g,x,y,s,ch){
  g.save();g.translate(x,y);g.rotate(-0.03);
  g.fillStyle=C.verm;g.beginPath();g.roundRect(-s/2,-s/2,s,s,7);g.fill();
  g.strokeStyle=C.washi;g.lineWidth=2.5;g.strokeRect(-s/2+6,-s/2+6,s-12,s-12);
  g.fillStyle=C.washi;g.font=`${s*0.62}px Yuji`;g.textAlign='center';g.textBaseline='middle';g.fillText(ch,0,3);
  g.restore();
}
function cartouche(g,jp,en,alpha,right){
  if(alpha<=0)return;g.save();g.globalAlpha=alpha;
  const x=right?1780:72,y=64,h=jp.length*66+54;
  g.fillStyle=C.washi;g.fillRect(x,y,88,h);
  g.strokeStyle=C.sumi;g.lineWidth=4;g.strokeRect(x,y,88,h);g.lineWidth=1.5;g.strokeRect(x+7,y+7,74,h-14);
  g.fillStyle=C.sumi;g.font='54px Yuji';g.textAlign='center';g.textBaseline='middle';
  [...jp].forEach((c,i)=>g.fillText(c,x+44,y+60+i*66));
  g.font='32px Shippori';g.textAlign=right?'right':'left';
  const tx=right?x+88:x,ty=y+h+38,tw=g.measureText(en).width;
  g.fillStyle=rgba(C.washi,0.92);g.fillRect(right?tx-tw-14:tx-2,ty-24,tw+18,46);
  g.fillStyle=C.sumi;g.fillText(en,right?tx-6:tx+7,ty);
  g.restore();
}
function drawScene(g,i,t){
  const [fn,d,jp,en]=SCENES[i];
  g.save();g.globalAlpha=1;fn(g,clamp(t,0,d+XF),d);g.restore();
  if(i===0){
    const a=seg(t,1.2,2.6)*(1-seg(t,d-1.6,d-0.6));
    if(a>0){g.save();g.globalAlpha=a;
      g.fillStyle=C.washi;g.fillRect(96,80,176,560);g.strokeStyle=C.sumi;g.lineWidth=5;g.strokeRect(96,80,176,560);g.lineWidth=1.5;g.strokeRect(108,92,152,536);
      g.fillStyle=C.sumi;g.font='112px Yuji';g.textAlign='center';g.textBaseline='middle';[...'灯と波'].forEach((c,k)=>g.fillText(c,184,175+k*128));
      seal(g,184,568,74,'旅');
      g.font='46px Shippori';g.textAlign='left';const en2='The Lantern and the Tide';const tw=g.measureText(en2).width;
      g.fillStyle=rgba(C.washi,0.93);g.fillRect(96,662,tw+44,70);g.fillStyle=C.sumi;g.fillText(en2,118,698);
      g.restore();}
  } else cartouche(g,jp,en,seg(t,1.0,1.9)*(1-seg(t,4.6,5.5)),i===2||i===3||i===5);
  if(i===SCENES.length-1){const a=seg(t,8.4,10);if(a>0){g.save();g.globalAlpha=a;
    g.fillStyle=C.washi;g.fillRect(900,60,130,190);g.strokeStyle=C.sumi;g.lineWidth=4;g.strokeRect(900,60,130,190);
    g.fillStyle=C.sumi;g.font='96px Yuji';g.textAlign='center';g.textBaseline='middle';g.fillText('終',965,126);seal(g,965,212,50,'灯');g.restore();}}
}

// washi paper: mottling, fibres, woodgrain and block-printing speckle, applied over every frame
function makePaper(){
  const p=canvas(W,H),g=p.getContext('2d');const r=rng(2024);
  g.fillStyle='#fbf6ea';g.fillRect(0,0,W,H);
  for(let i=0;i<900;i++){const x=r()*W,y=r()*H,rr=20+r()*110;const gr=g.createRadialGradient(x,y,0,x,y,rr);const c=r()<0.5?'150,122,80':'255,255,248';gr.addColorStop(0,`rgba(${c},0.07)`);gr.addColorStop(1,`rgba(${c},0)`);g.fillStyle=gr;g.fillRect(x-rr,y-rr,rr*2,rr*2);}
  for(let y=0;y<H;y+=7){g.strokeStyle=`rgba(120,90,55,${0.025+r()*0.06})`;g.lineWidth=0.6+r()*2.2;g.beginPath();const ph=r()*9;
    for(let x=0;x<=W;x+=40)g.lineTo(x,y+Math.sin(x*0.004+ph+y*0.01)*6+fbm(x*0.01+y)*5);g.stroke();}
  for(let i=0;i<4200;i++){const x=r()*W,y=r()*H,a=r()*TAU,l=5+r()*26;g.strokeStyle=r()<0.65?`rgba(105,78,45,${0.08+r()*0.17})`:`rgba(255,255,255,${0.3+r()*0.4})`;g.lineWidth=0.5+r();g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a+0.7)*l*0.6,y+Math.sin(a+0.7)*l*0.6,x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke();}
  const id=g.getImageData(0,0,W,H),d=id.data;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4;const n=(r()-0.5)*30+(noise1(x*0.35+noise1(y*0.31)*9)-0.5)*14;d[i]+=n;d[i+1]+=n;d[i+2]+=n;}
  g.putImageData(id,0,0);
  const v=g.createRadialGradient(W/2,H/2,H*0.45,W/2,H/2,W*0.62);v.addColorStop(0,'rgba(90,60,30,0)');v.addColorStop(1,'rgba(90,60,30,0.38)');g.fillStyle=v;g.fillRect(0,0,W,H);
  return p;
}
let PAPER,MAIN,BUF,FRAME;
function init(cv){MAIN=cv;PAPER=makePaper();BUF=canvas(W,H);FRAME=canvas(W,H);}
function renderAt(T){
  const g=MAIN.getContext('2d');
  let i=SCENES.length-1;while(i>0&&T<STARTS[i])i--;
  const t=T-STARTS[i];
  drawScene(g,i,t);
  // ink-brush wipe from the previous scene
  if(i>0&&t<XF){
    const b=BUF.getContext('2d');b.clearRect(0,0,W,H);drawScene(b,i-1,SCENES[i-1][1]+t);
    const u=ease(t/XF),edge=lerp(-180,W+420,u);
    b.save();b.globalCompositeOperation='destination-out';b.fillStyle='#000';b.beginPath();b.moveTo(-10,-10);
    const pts=[];for(let y=-10;y<=H+30;y+=12)pts.push([edge-y*0.22+(fbm(y*0.022+i*5)-0.5)*230,y]);
    pts.forEach(p=>b.lineTo(p[0],p[1]));b.lineTo(-10,H+30);b.closePath();b.fill();b.restore();
    g.drawImage(BUF,0,0);
    ink(g,pts,34*Math.sin(u*Math.PI)+2,{color:C.washi,t0:0,t1:0,jit:1.4});
  }
  g.save();g.globalCompositeOperation='multiply';g.drawImage(PAPER,0,0);g.restore();
  // printed margin
  g.strokeStyle=C.washi;g.lineWidth=44;g.strokeRect(0,0,W,H);
  g.strokeStyle=rgba(C.sumi,0.85);g.lineWidth=4;g.strokeRect(23,23,W-46,H-46);
  const f=Math.max(1-seg(T,0,1.4),seg(T,TOTAL-1.6,TOTAL-0.05));
  if(f>0){g.fillStyle=rgba('#e4d7b8',f);g.fillRect(0,0,W,H);g.save();g.globalAlpha=f;g.globalCompositeOperation='multiply';g.drawImage(PAPER,0,0);g.restore();}
}
