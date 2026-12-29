/* Nine beats, 1080x1920. T(line, word) is the moment the narrator says that word, so retiming the voice retimes the drawing. */
(() => {
const { C, INK, clamp, lerp, P, keys, at, line, poly, rect, sp, ell, ink, shape, group, fade, text } = WB;
const { maya, handAt, burst, arrow } = CAST, { keeper, penny, dial, hands, pend, pendAt, tower, bell, gear, cloud, lens } = PROPS;
window.DURATION = 114.2;
const T = (id, w, n=0) => { const hit = WORDS[id].filter(([k]) => k.toLowerCase().replace(/[^a-z0-9'-]/g,"").startsWith(w)); if (!hit[n]) throw Error("no word "+id+" "+w); return hit[n][1]; };
const S0 = id => LINES[id][0], E0 = id => LINES[id][1];
const G = (t,t0,d,fn,o) => group(P(t,t0,d,"io"),fn,o), fit = (s,x,z,o={}) => x>0 && !o.al ? Math.min(z, z*2*Math.min(x-62,1018-x)/WB.tw(s,z)) : z, /* lettering never leaves the board */
  write = (t,t0,d,s,x,y,z,o) => group(P(t,t0,d),()=>text(s,x,y,fit(s,x,z,o),o));
const hop = (t,t0,d,h) => { const u=(t-t0)/d; return u>0&&u<1?Math.sin(u*Math.PI)*h:0; };
/* clock phase: speed changes at each [time, rate], phase stays continuous */
const phase = (t,ks) => { let f=0; for(let i=0;i<ks.length;i++){ const a=ks[i][0], b=Math.min(t,ks[i+1]?ks[i+1][0]:t); if(b>a) f+=(b-a)*ks[i][1]; } return f; };
const jump = (t,t0,d,a,b,h) => { const u=clamp((t-t0)/d); return [lerp(a[0],b[0],u), lerp(a[1],b[1],u)-Math.sin(u*Math.PI)*h]; };
const REST = { ex:0,ey:0,eo:1,hap:0,bl:0,br:0,ba:0,mc:.6,mo:0,tilt:0,sq:0,hy:0,lean:0,turn:0,sweat:0,step:0,lb:1,rb:-1,lh:"fist",rh:"fist" };

/* 1 — hook */
function hook(t) {
  const on=T("a1","right"), fast=T("a1","runs"), off=T("a2","penny"), slow=T("a2","slows");
  const f=phase(t,[[-1,1],[fast-.1,3.2],[off+.25,1.1],[slow,.32]]), ang=.13*Math.sin(f*3.3), m=.6+f*1.15, h=-1.05+f*.096, L=590, px=540, py=880;
  G(t,-.35,1.5,()=>pend(px,py,L,ang,{bw:170,bh:210,shelf:215,sw:70}));
  G(t,-1.35,2.0,()=>dial(px,570,300,h,m));
  const [sx,sy]=pendAt(px,py,ang,215,14), ground=[850,1640];
  let pos=ground, sit=false; if(t>on) { const u=clamp((t-on)/.5); pos=jump(t,on,.5,ground,[sx,sy],260); sit=u>=1; } if(t>off) { pos=jump(t,off,.55,[sx,sy],ground,200); sit=t<off; }
  const pp=keys(t,[[0,{...REST,s:.95,lx:-112,ly:-60,rx:120,ry:-190,rb:1,rh:"open",mo:.5,mc:1,ex:-.5,ey:-.6}],[on-.25,{sq:-.16,ry:-60,rb:-1,rh:"fist",mo:0},.22,"io"],[on,{sq:.1,mo:.7,lx:-130,ly:-190,lb:-1,rx:130,ry:-190,rb:1},.2],[on+.55,{sq:0,s:.56,hap:1,lx:-120,ly:-120,rx:120,ry:-120}],
    [fast,{hap:0,eo:1.35,mo:.9,mc:.6,lx:-130,ly:-200,rx:130,ry:-200,bl:1,br:1}],[off,{sq:.1}],[off+.55,{sq:-.1,s:.95,eo:1,mo:0,mc:.7,lx:-112,ly:-70,rx:112,ry:-70,lb:1,rb:-1},.15,"io"],[off+.75,{sq:0,ex:-.6,ey:-.8}]]);
  const tilt = sit ? ang : 0; G(t,.12,1.0,()=>penny(t,{...pp,x:pos[0],y:pos[1],lean:tilt*2.4},{sit}));
  const M=keys(t,[[0,{...REST,x:205,y:1560,s:.95,lx:-96,ly:-22,rx:96,ry:-22,ex:.7,ey:-.4,turn:.5}],[on,{ex:.9,ey:-.8,bl:.8,br:.8}],[fast,{eo:1.35,mo:1,mc:.2,ba:.7,bl:1.4,br:1.4,lx:-120,ly:-270,rx:120,ry:-270,lb:-1,rb:1,lh:"open",rh:"open",sq:.06,ey:-1,sweat:1}],
    [off+.2,{eo:1,mo:.15,mc:0,ba:0,bl:1.2,br:0,lx:-96,ly:-22,rx:78,ry:-205,lb:1,rb:1,lh:"fist",rh:"fist",sq:0,sweat:0,tilt:.25}],[slow+.1,{eo:.6,bl:-.2,br:.5,mc:-.5,mo:0}]]);
  G(t,.3,1.3,()=>maya(t,M,{legs:120}));
  if(t<off+.6) fade(1-P(t,off,.4),()=>{ write(t,T("a1","faster")-.05,.45,"FASTER!",540,205,170,{c:C.coral,w:15}); if(t>fast) for(let i=0;i<3;i++) for(const s of [-1,1]) ink(ell(540,570,372+i*26,372+i*26,(s<0?2.7:-.4)+Math.sin(t*9+i)*.06,(s<0?3.5:.4)+Math.sin(t*9+i)*.06),{w:7,c:C.coral}); });
  write(t,slow-.1,.7,"slower...",540,195,150,{c:C.blue,w:12});
}

/* 2 — the clockmaker, and what 600 pounds means */
function maker(t) {
  const g=T("a3","great"), pj=T("a4","penny"), w=T("a4","weighs"), lb=T("a4","six"), a0=S0("a3");
  const f=t-a0, ang=.045*Math.sin(f*2.2), px=735, py=800, L=600;
  write(t,g-.1,.75,"the Great Clock",540,215,124,{c:C.blue,w:10});
  G(t,T("a3","clockmakers")+.3,1.4,()=>{ pend(px,py,L,t>w+.2?ang*.3:ang,{bw:300,bh:330,shelf:235,sw:78}); }); G(t,a0+.75,1.2,()=>dial(px,570,200,-.9+f*.05,.4+f*.55));
  if(t>lb-.1) at(px,py,{r:t>w+.2?ang*.3:ang},()=>{ write(t,lb-.1,.45,"600+",0,L+5,112,{c:"#ffffff",w:11}); write(t,T("a4","pounds")-.1,.35,"pounds",0,L+85,70,{c:"#ffffff",w:7}); });
  const K=keys(t,[[0,{...REST,x:260,y:1470,s:1.18,lx:-104,ly:-26,rx:104,ry:-26,mc:.8}],[T("a3","clockmakers"),{bl:1,br:1,mo:.25,mc:1,sq:.03}],[T("a3","fine"),{lx:-104,ly:-26,rx:158,ry:-215,rb:1,rh:"open",ex:.9,ey:-.5,mo:0,turn:.5}],[pj+.1,{ex:1,ey:-.9,bl:1.2,br:1.2}],
    [w-.1,{x:345,rx:182,ry:-22,rh:"open",lx:-20,ly:-70,lb:1,ex:1,ey:.6,bl:0,br:0,rb:-1}],[w+.4,{sq:-.09,eo:.35,ba:-1,mc:-.8,mo:.2,lean:-.35,sweat:1}],[lb+.25,{sq:-.12,eo:.1,mo:.45,ba:-1.2,lean:-.5}],[E0("a4")+.25,{sq:.03,lean:0,eo:1.1,mo:.35,mc:-.3,ba:.9,rx:110,ry:-30,rh:"fist",ex:0,ey:0,x:300}]]);
  if(t>w+.4&&t<E0("a4")+.25) K.x+=Math.sin(t*46)*2.5;
  const hp=handAt(K,"r"), [sx,sy]=pendAt(px,py,t>w+.2?ang*.3:ang,235,0), u=clamp((t-pj)/.5), on=u>=1, pos=t<pj?[hp[0]+14,hp[1]-20]:jump(t,pj,.5,[hp[0],hp[1]],[sx,sy],150);
  G(t,a0-.1,1.45,()=>keeper(t,K,{legs:130}));
  G(t,T("a3","fine"),.55,()=>penny(t,{...REST,...keys(t,[[0,{s:.5,lx:-112,ly:-60,rx:112,ry:-60,lb:1,rb:-1,mc:.8,mo:0,hap:0,eo:1,ex:0,ey:0,sq:0}],[pj-.2,{sq:-.14},.15,"io"],[pj,{sq:.1,mo:.7,ly:-190,ry:-190,lb:-1,rb:1}],[pj+.55,{sq:0,hap:1,ly:-90,ry:-90,mo:.3}],[w+.5,{hap:0,ex:-1,ey:1,mo:0,eo:.8,bl:1}]]),x:pos[0],y:pos[1]},{sit:on}));
  if(t>lb&&t<E0("a4")+.4) burst(px,py+L,218,250,10,{a0:t*.5,w:6});
}

/* 3 — tower, bell, clock: three different names */
function names(t) {
  const yr=T("b1","eighteen"), bb=T("b2","big"), no=T("b2","but"), gb=T("b2","great"), gc=T("b3","great"), a0=S0("b1");
  G(t,a0-.55,2.3,()=>tower(300,1780,1.05,-1.1+(t-a0)*.02,.5+(t-a0)*.22));
  write(t,yr-.05,1.0,"1859",780,330,220,{c:C.coral,w:17});
  if(t<gc) fade(1-P(t,gc-1.2,.4),()=>{ write(t,bb-.1,.55,"Big Ben?",790,600,130,{}); G(t,bb+.45,.35,()=>arrow(sp([[620,640],[540,700],[440,720]]),{w:9,h:36})); });
  if(t<gc) fade(1-P(t,gc-1.2,.4),()=>G(t,no,.3,()=>ink(sp([[565,575],[700,545],[840,585],[1010,540]]),{w:15,c:C.coral})));
  const r=t>gb+.4?Math.sin((t-gb-.4)*5.2)*.22*Math.max(.25,1-(t-gb-.4)*.16):0;
  G(t,gb-.75,.7,()=>{ ink(line([400,690],[640,850]),{w:5,dash:1}); ink(line([345,740],[610,1010]),{w:5,dash:1}); shape(ell(785,960,195),{fill:"#fff3c4",w:9}); });
  G(t,gb-.3,.7,()=>bell(785,950,1.1,r)); write(t,T("b2","bell")+.1,.6,"Big Ben!",790,1255,120,{c:C.teal,w:10});
  if(t>gb+.4&&t<gb+3.4) for(const s of [-1,1]) for(let i=0;i<2;i++) ink(ell(785,960,215+i*20,215+i*20,s<0?2.85:-.3,s<0?3.45:.3),{w:6,c:C.yellow});
  write(t,gc-.15,.8,"the Great Clock",760,590,92,{c:C.blue,w:8}); G(t,gc+.55,.35,()=>arrow(sp([[620,625],[560,740],[425,835]]),{c:C.blue,w:9,h:36}));
  const M=keys(t,[[0,{...REST,x:800,y:1660,s:.74,lx:-96,ly:-22,rx:96,ry:-22,ex:-.8,ey:-1,turn:-.6}],[bb,{lx:-140,ly:-260,lb:-1,lh:"point",mo:.5,mc:.8,bl:.8,br:.8}],[no+.2,{lx:-96,ly:-22,lb:1,lh:"fist",mo:.12,mc:-.6,ba:.8,eo:1.2}],[gb+.4,{turn:0,ex:0,ey:-1.2,eo:1.35,mo:.6,mc:.3,bl:1.4,br:1.4,ba:0}],[S0("b3"),{ex:-.8,ey:-1,turn:-.6,mo:0,mc:.7,eo:1,bl:.3,br:.3}],[gc+.2,{hap:1,mo:.7,mc:1,rx:130,ry:-265,rb:1,rh:"open"}]]);
  G(t,T("b1","completed"),1.2,()=>maya(t,M,{legs:120}));
}

/* 4 — a second a day, in the wind */
function wind(t) {
  const wi=T("b4","within"), gi=T("b5","giant"), ex=T("b5","exposed"), wd=T("b5","wind"), am=T("b5","ambitious"), a0=S0("b4"), cx=455, cy=800, r=310;
  const gust=P(t,ex,.5,"io")*(1-P(t,E0("b5")+.1,.5)*.6), m=Math.PI/2+gust*(.05+.045*Math.sin(t*13)), f=t-a0;
  G(t,a0-.5,1.7,()=>dial(cx,cy,r,-.75+f*.01,m));
  G(t,T("b4","one")-.1,.9,()=>{ shape(sp([[130,160],[540,146],[950,160],[958,270],[948,390],[540,402],[132,388],[122,270]],true),{fill:"#fff3c4"}); text("the rule:",250,232,58,{w:5}); });
  write(t,wi-.1,1.1,"within 1 second a day",540,340,74,{c:C.coral,w:7.5});
  const tip=[cx+Math.sin(m)*r*.8,cy-Math.cos(m)*r*.8], u=clamp((t-gi)/.55), hang=u>=1;
  const K=keys(t,[[0,{...REST,s:.84,lx:-104,ly:-26,rx:104,ry:-26,ex:0,ey:-1,mc:.4}],[wi+.3,{ba:1,mc:-.7,eo:1.3,mo:.15,sweat:1}],[T("b4","second")+.1,{lx:-60,ly:-235,lb:-1,lh:"open",tilt:-.2}],[gi-.25,{sq:-.14,lx:-100,ly:-20,lb:1,lh:"fist",tilt:0,eo:1},.22,"io"],[gi,{sq:.08,lx:-58,ly:-408,rx:58,ry:-408,lb:-1,rb:1,mo:.3,ba:0}],[gi+.6,{sq:.03,ex:-.6,ey:-.3,mc:-.2}],[ex+.2,{eo:1.4,mo:1,mc:-.2,ba:1.1,bl:1.2,br:1.2,ex:-1,ey:.2}],[am+.3,{eo:.15,mo:.55,mc:-1,ba:1}]]);
  G(t,a0+.55,1.5,()=>{ if(!hang) { const y=1620-(u>0?Math.sin(u*Math.PI/2)*520:0), x=lerp(540,tip[0],u); keeper(t,{...K,x,y},{legs:130}); } else at(tip[0],tip[1],{r:-gust*(.62+.09*Math.sin(t*11))-Math.sin(t*3)*.05},()=>keeper(t,{...K,x:0,y:340,step:gust*Math.sin(t*15)*.8},{legs:130})); });
  G(t,T("b5","hands")-.35,.8,()=>cloud(t,235+gust*16,1215,1.08,keys(t,[[0,{...REST,ex:.8,ey:-.6}],[ex-.25,{eo:1.2,bl:1,br:1,mo:.1,mw:18}],[ex,{eo:.7,ba:-1.1,mo:.75,mc:0,mw:15,bl:0,br:0}],[E0("b5")+.2,{mo:0,ba:0,mw:26,mc:1,hap:1}]])));
  const M=keys(t,[[0,{...REST,s:.95,x:470,y:1610,lx:-96,ly:-22,rx:96,ry:-22,ex:.7,ey:-1,turn:.3,mc:-.3}],[ex,{eo:1.35,mo:.9,mc:0,ba:1,bl:1.3,br:1.3,lx:-120,ly:-265,rx:120,ry:-265,lb:-1,rb:1,lh:"open",rh:"open",sweat:1}],[am,{lx:-120,ly:-120,rx:150,ry:-285,lb:1,mo:.4,mc:-.8}],[E0("b5"),{rx:62,ry:-215,rh:"fist",mo:0,mc:-1,eo:.9,sweat:0}]]);
  G(t,gi+.55,1.15,()=>maya(t,M,{legs:125}));
  if(gust>.05&&t<E0("b5")+.4) for(let i=0;i<6;i++){ const q=((t*1.5+i*.37)%1), x0=380+q*400, y0=1160-i*62-q*170; fade(Math.sin(q*Math.PI)*gust,()=>ink(sp([[x0,y0],[x0+70,y0-34],[x0+140,y0-30],[x0+190,y0-62]]),{w:7,c:C.blue})); }
}

/* 5 — behind the clock face: the pendulum, the shelf, the penny */
function inside(t) {
  const pn=T("c1","pennies"), lk=S0("c2"), bh=T("c2","behind"), lg=T("c2","long"), sh=T("c3","shelf"), hv=T("c3","heavy"), a4=S0("c4"), ad=T("c4","adds"), ps=T("c4","shelf"), bl=T("c4","balance"), up=T("c4","upward"), sw=T("c5","swing"), a6=S0("c6"), nv=T("c6","never"), a0=S0("c1");
  const f=phase(t,[[lg-1,1],[sw-.2,1.75],[a6,1.12]]), ang=.085*Math.sin(f*2.5), px=560, py=420, L=900, SH=330;
  if(t<bh+.1) { write(t,pn-.15,.6,"the pennies!",540,420,150,{c:C.coral,w:12});
    [[540,1310,1.55,0],[235,1420,.95,.45],[850,1420,.95,.7]].forEach(([x,y,s,d],i)=>G(t,a0-.55+d,1.0,()=>penny(t,{...REST,...keys(t,[[0,{lx:-112,ly:-70,rx:112,ry:-70,lb:1,rb:-1,mc:.8,mo:0,hap:0,rh:"fist",sq:0,eo:1}],[pn-.1+i*.12,{sq:-.1},.12,"io"],[pn+.05+i*.12,{sq:.04,rx:125,ry:-205,rb:1,rh:"open",mo:.7,mc:1,hap:i?1:0,bl:1,br:1}]]),x,y:y-hop(t,pn+i*.12,.42,90),s}))); }
  /* works behind the dial */
  if(t>bh-.15) {
    G(t,bh-.1,1.0,()=>{ gear(330,330,96,12,f*.5,C.yellow); gear(500,238,62,9,-f*.75,C.teal); gear(790,330,110,14,-f*.4,C.coral); gear(640,228,52,8,f*.9,C.blue); shape(rect(200,392,720,44),{fill:"#7a4c2c"}); });
    G(t,lg-.5,1.1,()=>pend(px,py,L,ang,{bw:250,bh:300,shelf:SH,sw:92,rw:12}));
    const lab=1-P(t,a4-.35,.4); if(lab>0) fade(lab,()=>{ write(t,sh-.05,.35,"shelf",885,660,100,{c:C.teal,w:9}); G(t,sh+.25,.35,()=>arrow(sp([[800,690],[750,735],[672,748]]),{c:C.teal,w:9,h:34})); write(t,hv-.05,.6,"heavy weight",770,1610,100,{c:C.violet,w:9}); G(t,hv+.45,.35,()=>arrow(sp([[840,1530],[830,1450],[715,1400]]),{c:C.violet,w:9,h:34})); });
    const work=1-P(t,a6-.45,.4);
    if(t>a4-.5&&work>0) fade(work,()=>{
      G(t,a4-.5,.7,()=>{ for(const x of [150,320]) ink(line([x+ (x<200?22:-8),1215],[x,1770]),{w:14,c:"#9a6a44"}); for(let y=1290;y<1760;y+=105) ink(line([164,y],[314,y]),{w:11,c:"#9a6a44"}); shape(rect(135,1196,210,24),{fill:"#b98452"}); });
      const K=keys(t,[[0,{...REST,x:240,y:1072,s:.98,lx:-100,ly:-26,rx:104,ry:-90,ex:.9,ey:-.4,turn:.5}],[ad,{rx:150,ry:-230,rb:1,ey:-.8}],[ps-.25,{rx:222,ry:-322,lean:.3,eo:.7,ba:-.5,mc:.2}],[ps+.35,{rx:120,ry:-60,rb:-1,lean:0,eo:1.1,ba:0,mc:.8,bl:.8,br:.8}],[bl,{ey:.7}],[up,{ey:.2,mo:.3}],[sw,{hap:1,mo:.7,mc:1,rx:150,ry:-240,rb:1,rh:"open"}]]);
      G(t,a4-.35,1.2,()=>keeper(t,K,{legs:112}));
      if(t<ps&&t>ad-.4) { const h=handAt(K,"r"); G(t,ad-.4,.4,()=>penny(t,{...REST,x:h[0]+16,y:h[1]-8,s:.42,mc:1,mo:.3},{sit:true})); }
      write(t,bl-.05,.75,"balance",880,1010,92,{c:C.coral,w:8}); write(t,bl+.55,.45,"point",880,1095,92,{c:C.coral,w:8}); });
    if(t>bl-.3&&work>0) fade(work,()=>{ const k=P(t,up-.15,.7,"back"), [bx,by]=pendAt(px,py,ang,L-190-k*62,0), [gx,gy]=pendAt(px,py,ang,L-190,0);
      if(k>0) ink(ell(gx,gy,20),{w:4,c:C.grey}); G(t,bl-.25,.3,()=>{ shape(ell(bx,by,24),{fill:C.yellow}); ink(line([bx-36,by],[bx+36,by]),{w:5}); ink(line([bx,by-36],[bx,by+36]),{w:5}); }); G(t,up,.35,()=>arrow(line([700,1140],[700,1015]),{w:13,c:C.coral,h:40})); });
    if(t>=ps) { const [x,y]=pendAt(px,py,ang,SH,0); penny(t,{...REST,...keys(t,[[0,{hap:1,mo:.5,mc:1,lx:-118,ly:-170,rx:118,ry:-170,lb:-1,rb:1,sq:0}],[ps,{sq:-.18},.08,"io"],[ps+.1,{sq:0}],[ps+.9,{hap:0,mo:0,ly:-70,ry:-70,lb:1,rb:-1,ey:.6}],[sw,{mo:.8,ly:-190,ry:-190,lb:-1,rb:1,eo:1.25,ey:0,bl:1,br:1}],[a6,{mo:0,ly:-70,ry:-70,lb:1,rb:-1,eo:1,bl:0,br:0}],[nv,{hap:1,mo:.2}]]),x,y,s:.62,lean:ang*2.4},{sit:true}); }
    if(t>sw-.3&&work>0) fade(work,()=>{ G(t,sw-.1,.5,()=>{ arrow(ell(px,py,1120,1120,Math.PI/2,Math.PI/2+.2),{w:11,c:C.teal,h:36}); arrow(ell(px,py,1120,1120,Math.PI/2,Math.PI/2-.2),{w:11,c:C.teal,h:36}); }); write(t,T("c5","little")-.05,.9,"a little faster",680,1690,110,{c:C.teal,w:9.5}); });
    if(t>a6-.2) { const M=keys(t,[[0,{...REST,x:215,y:1480,s:1.02,lx:-96,ly:-22,rx:60,ry:-120,turn:.6,ey:-.2}],[a6+.7,{rx:118,ry:-215,rb:1,eo:1.2,ba:-.3,mc:.1}],[nv,{eo:.65,ba:-.9,mc:-.4,lean:.25}],[T("c6","standing"),{eo:1.1,ba:.6,mc:-.6,lean:0,bl:1.2,br:.1}],[T("c6","watching")+.15,{lx:-160,ly:-150,rx:165,ry:-150,lh:"open",rh:"open",lb:-1,hy:8,mc:-.3,ba:1,bl:1,br:1}]]);
      M.ex=clamp(.55-Math.sin(ang/.085*1.4)*.75,-1,1); G(t,a6-.2,1.3,()=>maya(t,M,{legs:125})); const gl=1-P(t,T("c6","watching"),.3), h=handAt(M,"r"); if(gl>0) fade(gl,()=>G(t,a6+.75,.5,()=>lens(h[0]-28,h[1]-86,62,1.2)));
      write(t,nv+.05,.55,"looks the",850,1640,92,{w:8}); write(t,nv+.6,.45,"same...",850,1735,92,{w:8}); } }
  /* the dial we look behind: swings open like a door on its left edge */
  if(t>lk-.4&&t<bh+1.1) { const o=P(t,bh,.95,"io"), k=Math.cos(o*Math.PI/2); if(k>.02) at(130,0,{sx:k},()=>group(P(t,lk-.4,.62,"io"),()=>{ shape(ell(410,860,470),{fill:"#f4dfb4",w:8}); dial(410,860,395,-.9,.5+t*.1); })); }
}

/* 6 — it adds up */
function adds(t) {
  const da=T("d1","whole"), pa=T("d2","uk"), pe=T("d2","penn"), fo=T("d2","four"), tw=T("d2","twenty"), lv=S0("d3"), al=T("d3","almost"), of=T("d4","off"), dir=T("d4","other"), a0=S0("d1"), cx=540, cy=560;
  const u=P(t,da-.6,2.6,"io")+P(t,lv,1.9,"io")*3, day=(u%1), mo=t<da-.6?.0:u;
  G(t,a0-.4,.9,()=>ink(ell(cx,cy,330,330,Math.PI,Math.PI*2),{w:6,dash:1,c:C.grey})); G(t,a0-.1,.5,()=>ink(line([130,cy+8],[950,cy+8]),{w:7}));
  G(t,a0-.35,1.4,()=>dial(cx,cy-20,185,-1.05+mo*Math.PI*4,mo*Math.PI*24+.5));
  const orb=(a,fn)=>{ if(Math.sin(a)>-.05&&a>=-.05&&a<=Math.PI+.05) at(cx-Math.cos(a)*330,cy-Math.sin(a)*330,fn); };
  if(t>a0+.1) { orb((day*2)*Math.PI*.94+.12,()=>{ shape(ell(0,0,46),{fill:C.yellow}); burst(0,0,60,82,9,{a0:t*.5,c:C.coral}); }); if(day>=.5) orb((day*2-1)*Math.PI*.94+.12,()=>shape(sp([[10,-52],[-34,-34],[-48,10],[-22,46],[24,46],[46,18],[8,14],[-10,-14]],true),{fill:"#cfd8ff"})); }
  write(t,pa-.1,.9,"source: UK Parliament",540,150,60,{w:5,c:"#6b7280"});
  const sPlus=1-P(t,of-.1,.35), back=t>of;
  const pj=jump(t,of+.05,.6,[235,1080],[130,1080],240), gone=t>of+.05;
  const PP=keys(t,[[0,{...REST,lx:-112,ly:-70,rx:112,ry:-70,mc:.8,ex:.6}],[fo,{rx:135,ry:-185,rb:1,rh:"open",mo:.6,mc:1}],[tw,{rh:"fist",ry:-70,rb:-1,mo:0,rx:112}],[lv+.2,{lx:-125,ly:-200,rx:125,ry:-200,lb:-1,rb:1,hap:1,mo:.7}],[al,{sq:.06}],[T("d4","take"),{hap:0,sq:0,ly:-70,ry:-70,lx:-112,rx:112,lb:1,rb:-1,mo:.15,mc:-.4,ba:.8}],[of,{sq:.1,lx:-125,ly:-205,rx:125,ry:-205,lb:-1,rb:1,lh:"open",rh:"open",mo:.8,eo:1.3}]]);
  const py2=1080-hop(t,lv+.35,.4,60)-hop(t,al,.45,90), fl=gone?lerp(1,1.0,1):1, lift=P(t,of+.1,1.0,"in");
  if(lift<1) G(t,pe-1.0,1.1,()=>penny(t,{...PP,x:188,y:py2-lift*1500,s:1.04,lean:lift*1.2,fl:lift>0?Math.cos(lift*14):fl}));
  if(sPlus>0) fade(sPlus,()=>{ write(t,fo-.1,.8,"+0.4 s",690,1010,240,{c:C.coral,w:19});
    for(let i=0;i<7;i++){ const x=105+i*126, t0=lv+.25+i*.23; G(t,lv-.35+i*.07,.35,()=>shape(rect(x,1235,112,120),{fill:i%2?"#dff3ff":"#fff3c4"})); G(t,t0,.2,()=>text("+.4",x+56,1315,54,{c:C.coral,w:5.5}),{nopen:true}); }
    write(t,al-.1,.9,"= 2.8 seconds",540,1510,150,{c:C.coral,w:12}); G(t,al+.8,.35,()=>ink(sp([[210,1560],[500,1542],[860,1562]]),{w:14,c:C.yellow})); });
  write(t,tw-.1,.7,"every 24 hours",690,1110,72,{w:6.5});
  write(t,of+.35,.8,"-0.4 s",690,1010,240,{c:C.blue,w:19});
  G(t,of+.7,.6,()=>ink(ell(190,945,104),{w:6,c:C.grey,dash:1}));
  write(t,T("d4","tiny")-.2,.9,"penny on = faster",540,1370,112,{c:C.coral,w:9.5}); write(t,dir-.35,.9,"penny off = slower",540,1540,112,{c:C.blue,w:9.5});
}

/* 7 — what the street sees, and what it doesn't */
function street(t) {
  const mh=T("e1","minute"), th=T("e1","thirteen"), ins=S0("e2"), one=T("e2","one"), pl=T("e2","placed"), a0=S0("e1"), cx=540, cy=600, r=350, f=t-a0;
  G(t,a0-.6,1.7,()=>dial(cx,cy,r,-2.0,0,{})); if(t>mh-.1&&t<ins) fade(1-P(t,ins-.4,.4),()=>{ for(const s of [-1,1]) ink(line([cx+s*46,cy-60],[cx+s*46,cy-290]),{w:6,c:C.yellow}); });
  G(t,th-.75,.6,()=>{ arrow(line([cx+92,cy-150],[cx+92,cy-306]),{c:C.coral,w:9,h:32}); arrow(line([cx+92,cy-150],[cx+92,cy+4]),{c:C.coral,w:9,h:32}); });
  write(t,th-.1,.8,"13+ feet",cx+20,1145,170,{c:C.coral,w:14}); G(t,th+.6,.4,()=>ink(sp([[cx+110,985],[cx+180,860],[cx+112,cy-60]]),{c:C.coral,w:6,dash:1}),{nopen:true});
  const M=keys(t,[[0,{...REST,x:225,y:1560,s:1.0,lx:-96,ly:-22,rx:96,ry:-22,ex:.6,ey:-1,turn:.4}],[mh,{rx:135,ry:-275,rb:1,rh:"point",mo:.4,mc:.8,bl:.8,br:.8}],[th+.1,{eo:1.35,mo:.8,mc:.2,bl:1.4,br:1.4,rh:"open"}],[ins+.3,{eo:1,rx:96,ry:-22,rb:-1,rh:"fist",mo:0,mc:.5,ex:1,ey:.1,turn:.7,bl:0,br:0}],[one,{ex:1,ey:.1,eo:1.2,bl:1,br:1}],[pl+.6,{hap:1,mo:.8,mc:1,lx:-125,ly:-260,rx:125,ry:-260,lb:-1,rb:1,lh:"open",rh:"open"}]]);
  const lx=725, ly=1440, R=235;
  G(t,ins-.25,.8,()=>{ shape(ell(lx,ly,R),{fill:"#fff3c4",w:12,c:"#35508f"}); shape(rect(lx-13,ly-R+8,26,R*2-16),{fill:"#c9ccd3"}); shape(poly([lx-120,ly+90],[lx+120,ly+90],[lx+96,ly+116],[lx-96,ly+116]),{fill:"#e8b36b"}); });
  if(t>one-.3) { const u=clamp((t-one+.3)/.01), d=P(t,pl-.05,.45,"in"), y=lerp(ly-10,ly+90,d), PS=keys(t,[[0,{...REST,s:.92,lx:-112,ly:-90,rx:112,ry:-90,mc:.8,ey:.7}],[pl+.4,{sq:-.16},.08,"io"],[pl+.52,{sq:0,ey:0,hap:1,mo:.6,mc:1,ly:-150,ry:-150,lb:-1,rb:1}]]); G(t,one-.35,.75,()=>penny(t,{...PS,x:lx,y},{sit:true})); }
  G(t,a0+.55,1.3,()=>maya(t,M,{legs:125}));
}

/* 8 — sign-off */
function cta(t) {
  const wt=T("e3","wait"), rg=T("e3","r"), wh=T("e3","what"), fa=T("e3","facts"), mo=T("e3","more"), im=T("e3","impossible"), a0=S0("e3");
  write(t,a0-.05,.4,"follow",540,240,100,{w:8.5}); write(t,wt-.05,1.25,"WAIT RG...",540,440,200,{w:16}); const s=1+.12*(1-P(t,wh,.4,"out"))*(t>wh?1:0);
  at(540,640,{s},()=>write(t,wh-.45,.55,"WHAT?!",0,45,226,{c:C.coral,w:23})); write(t,fa+.05,.6,"FACTS",540,880,190,{c:C.blue,w:17}); G(t,fa+.65,.35,()=>ink(sp([[270,925],[500,908],[800,928]]),{w:17,c:C.yellow}));
  const jh=hop(t,wh,.45,80), j2=hop(t,im+.25,.42,80);
  const sh={eo:1.4,mo:1,mc:.2,bl:1.4,br:1.4,lx:-130,ly:-262,rx:130,ry:-262,lb:-1,rb:1,lh:"open",rh:"open",sq:.05}, ok={eo:1,hap:0,mo:.35,mc:1,bl:.4,br:.4,lx:-100,ly:-26,rx:100,ry:-26,lb:1,rb:-1,lh:"fist",rh:"fist",sq:0};
  const K=keys(t,[[0,{...REST,x:225,y:1560,s:.92,lx:-104,ly:-26,rx:104,ry:-26,ex:.4,ey:-.8}],[wh-.2,{sq:-.09},.17,"io"],[wh,sh,.25],[mo,ok],[im,{hap:1,mo:.7,lx:-140,ly:-240,lb:-1,lh:"open"}]]);
  const M=keys(t,[[0,{...REST,x:850,y:1560,s:.95,lx:-96,ly:-22,rx:96,ry:-22,ex:-.4,ey:-.8}],[wh-.14,{sq:-.09},.17,"io"],[wh+.06,sh,.25],[mo+.15,ok],[im+.1,{hap:1,mo:.8,rx:140,ry:-250,rb:1,rh:"open"}]]);
  K.y-=jh+j2*.7; M.y-=hop(t,wh+.06,.45,95)+hop(t,im+.32,.42,90);
  G(t,a0-.55,1.25,()=>keeper(t,K,{legs:130})); G(t,a0-.05,1.2,()=>maya(t,M,{legs:125}));
  const N=keys(t,[[0,{...REST,x:540,s:1.05,lx:-112,ly:-70,rx:112,ry:-70,mc:.8}],[wh,{mo:.8,hap:1,lx:-128,ly:-205,rx:128,ry:-205,lb:-1,rb:1,mc:1}],[mo,{hap:0,mo:.3,ly:-70,ry:-70,lx:-112,rx:112,lb:1,rb:-1}],[im,{hap:1,mo:.7,rx:128,ry:-205,rb:1,rh:"open"}]]); const sp0=clamp((t-im-.3)/.7);
  G(t,a0+.5,.9,()=>penny(t,{...N,y:1690-hop(t,wh+.03,.5,150)-hop(t,im+.3,.7,170),fl:sp0>0&&sp0<1?Math.cos(WB.ease.io(sp0)*Math.PI*4):1}));
  if(t>wh) for(const [x,y,c,d] of [[115,815,C.yellow,0],[975,790,C.teal,.12],[930,960,C.violet,.24],[160,985,C.coral,.3]]) G(t,wh+d,.4,()=>burst(x,y,26,62,8,{a0:d*3,c,w:8}),{nopen:true});
}

window.SCENES = [ { id:"hook", t0:0, fn:hook }, { id:"maker", t0:S0("a3")-.62, tr:"erase", d:.6, fn:maker }, { id:"names", t0:S0("b1")-1.0, tr:"pan", d:.55, fn:names }, { id:"wind", t0:S0("b4")-.95, tr:"erase", d:.6, fn:wind },
  { id:"inside", t0:S0("c1")-1.0, tr:"pan", d:.55, fn:inside }, { id:"adds", t0:S0("d1")-1.0, tr:"erase", d:.65, fn:adds }, { id:"street", t0:S0("e1")-1.0, tr:"pan", d:.55, fn:street }, { id:"cta", t0:S0("e3")-1.0, tr:"erase", d:.6, fn:cta } ];
})();
