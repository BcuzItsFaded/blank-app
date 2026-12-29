/* Eight beats, timed in seconds against narration/words.json. Change a number here to retime a stroke or a pose. */
(() => {
const { C, INK, clamp, lerp, P, keys, noise, at, line, poly, rect, sp, ell, ink, shape, tube, group, fade, text } = WB;
const { maya, ebb, brain, handAt, balloon, book, openBook, paper, burst, arrow } = CAST;
const G = (t, t0, d, fn, o) => group(P(t,t0,d,"io"), fn, o);
const write = (t, t0, d, s, x, y, z, o) => group(P(t,t0,d), () => text(s,x,y,z,o));
const pop = (t, t0, x, y, fn, d=.35) => { const p = P(t,t0,d,"back"); if (t > t0) at(x,y,{s:Math.max(.02,p)},fn); };

/* 1-2 — Maya at her desk; the facts arrive as balloons, then leave */
const FACTS = [["Paris",430,350,C.violet,"l",3.15],["DNA",1480,350,C.teal,"r",3.45],["1066",650,205,C.coral,"l",4.45],["Curie",960,140,C.yellow,"r",5.15],["E=mc²",1275,205,C.blue,"r",6.0]];
const OFF = { Paris:9.45, DNA:9.75, "E=mc²":10.05, Curie:10.4 };
function desk(t) {
  const pose = keys(t, [[0,{x:960,y:850,s:1.25,front:1,lx:-52,ly:-26,rx:52,ry:-26,lb:1,rb:-1,mc:.6,mo:0,bl:0,br:0,ba:0,eo:1,hap:0,ex:0,ey:0,tilt:0,sq:0,hy:0,lh:"fist",rh:"fist",sweat:0}],
    [2.35,{ey:.3,tilt:-.15}],[2.72,{sq:-.09,lx:-75,ly:-60,rx:75,ry:-60,eo:.6},.2,"io"],[2.95,{sq:.03,lx:-165,ly:-262,rx:165,ry:-262,lb:-1,rb:1,mo:.85,mc:1,hap:1,bl:1.1,br:1.1,hy:-6,ey:0,tilt:0},.4],
    [4.25,{hap:0,mo:.45,ex:-1,ey:-1,tilt:-.35,eo:1.1}],[5.0,{ex:0,ey:-1.1,tilt:0,mo:.6}],[5.85,{ex:1,ey:-1,tilt:.35}],[6.5,{hap:1,tilt:0,mo:.75,ex:0,ey:0,sq:.02}],
    [7.15,{hap:0,eo:.1,mo:.12,mc:-.1,bl:-.3,br:-.3,tilt:.65,lx:-120,ly:-120,rx:120,ry:-120,hy:14,sq:-.03},.6,"io"],[8.35,{eo:1,tilt:-.1,mo:0,mc:.4,hy:0,sq:0,bl:.4,br:.4}],
    [9.5,{ex:-1,ey:-1,tilt:-.3,bl:1,br:1}],[9.85,{ex:1,ey:-1,mo:.55,mc:-.5,ba:1,eo:1.25,rx:150,ry:-275,rh:"open",tilt:.35,sq:.05,hy:-8,sweat:1}],
    [10.75,{ex:-.8,ey:-1,mo:0,mc:-1,ba:1,eo:.85,rx:70,ry:-30,rh:"fist",tilt:-.5,sq:-.05,hy:10,sweat:.4},.6,"io"]]);
  const day = P(t,7.35,.7,"io");
  G(t,2.0,1.0,()=>{ const x=1590,y=110; shape(rect(x,y,210,230),{fill: day>.5?"#ffe9a8":"#4a4a86"}); },{});
  if (t>2.6) at(1695,225,{s:Math.max(.02, day<.5 ? P(t,2.6,.4,"back")*(1-day*2) : (day-.5)*2)},()=>{ if(day<.5) shape(sp([[10,-52],[-34,-34],[-48,10],[-22,46],[24,46],[46,18],[8,14],[-10,-14]],true),{fill:"#fff0b8",solid:true}); else { shape(ell(0,0,38),{fill:C.yellow}); burst(0,0,52,72,9,{a0:t*.4,w:6,c:C.coral}); } });
  G(t,2.2,.7,()=>{ ink(line([1590,225],[1800,225]),{w:4}); ink(line([1695,110],[1695,340]),{w:4}); ink(line([1570,342],[1820,342]),{w:7}); });
  for (const [s,x,y,c,h,t0] of FACTS) { if (t<t0) continue; const p=P(t,t0,.7,"io"), off=OFF[s], [hx,hy]=handAt(pose,h); let bx=x+Math.sin(t*1.3+x)*7, by=y+Math.sin(t*1.7+x)*8, ax=hx, ay=hy;
    const sleepy=P(t,7.1,.8,"io")*(t<9.4?1:1)*26; by+=sleepy;
    if (off && t>off) { const u=t-off; by-=70*u+430*u*u; bx+=Math.sin(u*4+x)*26; ax=lerp(hx,bx+Math.sin(u*7)*16,clamp(u*6)); ay=lerp(hy,by+270,clamp(u*6)); }
    if (by>-420) group(p,()=>balloon(bx,by,s,c,ax,ay,{t,r:Math.sin(t*1.5+x)*.05})); }
  G(t,.15,2.0,()=>maya(t,pose,{front:1}));
  if (t>7.4&&t<8.5) for (let i=0;i<3;i++) { const u=clamp((t-7.45-i*.22)/.9); if(u>0&&u<1) fade(Math.sin(u*Math.PI),()=>text("z",1130+i*34+u*30,560-i*46-u*36,54+i*20,{c:C.blue})); }
  G(t,.0,.9,()=>{ shape(rect(500,850,920,30),{fill:"#e8b36b"}); ink(line([560,880],[545,1000])); ink(line([1360,880],[1375,1000])); });
  G(t,1.7,1.0,()=>{ book(650,850,190,44,C.coral); book(640,806,170,40,C.yellow,{r:-.02}); book(655,766,180,42,C.blue,{r:.03}); });
  if(t<7.4) fade(1-P(t,6.9,.4),()=>{ write(t,1.3,.6,"Maya",1330,640,88,{c:C.coral}); G(t,1.75,.35,()=>arrow(sp([[1225,625],[1170,640],[1105,625]]),{c:C.coral,w:6})); });
}

/* 3 — Ebbinghaus tests himself */
const NON = [["WUX",960,520,19.35],["ZOF",1190,520,19.62],["KEB",960,700,19.92],["DAX",1190,700,20.2]];
function lab(t) {
  const mum = t>18.95&&t<20.8 ? .16+.16*Math.sin(t*17) : 0;
  const pose = keys(t, [[0,{x:470,y:985,s:1.4,lx:-120,ly:-24,rx:120,ry:-24,ex:0,ey:0,eo:1,bl:0,br:0,ba:0,mc:.3,mo:0,tilt:0,sq:0,hy:0,lh:"fist",rh:"fist",turn:0}],
    [14.5,{ex:1,ey:-.8,bl:.6,br:.6,tilt:.2,turn:.5}],[15.6,{rx:150,ry:-255,rh:"point",rb:1,ex:0,ey:0,tilt:0,mo:.25,mc:.6,sq:.03}],[16.5,{ex:1,ey:.1,turn:.7,mo:0,rx:185,ry:-150}],
    [17.2,{sq:-.05,turn:0,ex:0,ey:0,eo:1},.25,"io"],[17.5,{sq:.05,rx:26,ry:-92,rb:-1,bl:1.6,br:1.6,eo:1.25,mc:-.2,mo:.12,hy:-6}],
    [18.65,{rx:110,ry:-40,rh:"fist",bl:.2,br:.2,eo:1,sq:0,hy:0,turn:.5,ex:1,ey:-.1,mc:.3,mo:0}],[20.7,{eo:.1,tilt:-.25,bl:-.2,br:-.2}],
    [21.35,{eo:1.1,turn:.6,ex:1,ey:0,tilt:.1}],[22.1,{rx:125,ry:-250,rb:1,rh:"open",ba:1,eo:1.3,mc:-.7,mo:.35,ex:.8,ey:.6,bl:1,br:1,sq:.03}]]);
  pose.mo = Math.max(pose.mo, mum);
  write(t,12.15,.95,"1885",330,300,190,{c:C.coral,w:13});
  G(t,12.75,1.6,()=>ebb(t,pose));
  write(t,14.6,1.05,"Hermann Ebbinghaus",1210,270,92,{}); G(t,15.65,.35,()=>ink(sp([[850,310],[1100,300],[1330,312],[1570,300]]),{w:11,c:C.yellow}));
  const sx=1550,sy=620,ang=t<21.2?0:(t-21.2)*(4+2*(t-21.2)), tick=t>21.2?Math.sin(t*40)*2:0;
  G(t,16.1,1.1,()=>{ shape(rect(sx-18,sy-172,36,36),{fill:C.grey}); shape(rect(sx-32,sy-196,64,26),{fill:C.coral}); shape(ell(sx+tick,sy,140),{fill:C.yellow}); shape(ell(sx+tick,sy,108),{});
    for(let i=0;i<12;i++){const a=i*Math.PI/6;ink(line([sx+tick+Math.cos(a)*90,sy+Math.sin(a)*90],[sx+tick+Math.cos(a)*(i%3?98:80),sy+Math.sin(a)*(i%3?98:80)]),{w:5});}
    ink(line([sx+tick,sy],[sx+tick+Math.sin(ang)*74,sy-Math.cos(ang)*74]),{w:8,c:C.coral}); shape(ell(sx+tick,sy,7),{fill:INK,solid:true}); });
  G(t,17.35,.6,()=>arrow(sp([[1500,800],[1330,905],[1040,935],[760,900]]),{c:C.teal,w:9,h:38}));
  write(t,17.85,.45,"himself!",1120,1005,70,{c:C.teal});
  NON.forEach(([s,x,y,t0],i)=>{ const u=Math.max(0,t-22.0-i*.2); if(u>1.4) return; const r=(i%2?.03:-.04)+u*(i%2?1.1:-.9);
    if (t>t0) fade(1-clamp((u-.5)/.6),()=>at(x+u*(i%2?120:-60),y-60*u+520*u*u,{r},()=>group(P(t,t0,.5,"io"),()=>{ shape(rect(-98,-70,196,140),{fill:i%3?"#dff3ff":"#fff3c4"}); text(s,0,22,74,{w:7}); }))); });
}

/* 4 — the forgetting curve, with Maya sliding down it (Ebbinghaus's savings: 44% at an hour, 34% at a day) */
const VAL=[100,44,34,25,21], SL=[-92,-17,-9.5,-5.5,-3];
const fv = u => { const i=Math.min(3,Math.floor(u)),s=u-i,s2=s*s,s3=s2*s; return (2*s3-3*s2+1)*VAL[i]+(s3-2*s2+s)*SL[i]+(-2*s3+3*s2)*VAL[i+1]+(s3-s2)*SL[i+1]; };
const cx = u => 330+300*u, cy = u => 860-5.6*fv(u);
function mini(t,x,y,o,s=.43) { maya(t,{s,x,y:y-104*s,...o},{legs:104}); }
function curve(t) {
  G(t,23.4,.75,()=>{ arrow(line([330,870],[330,190]),{w:8}); arrow(line([322,862],[1660,862]),{w:8}); });
  write(t,23.95,.5,"memory",410,165,62,{al:"l"});
  ["now","1 hour","1 day","1 week","1 month"].forEach((s,i)=>write(t,24.15+i*.13,.25,s,cx(i)+(i?0:14),930,50,{}));
  const pts=[]; for(let u=0;u<=4;u+=.02) pts.push([cx(u),cy(u)]);
  G(t,24.45,.85,()=>ink(pts,{w:12,c:C.coral}));
  write(t,30.75-6.0,.7,"the forgetting curve",1450,240,68,{c:C.coral});
  const bracket=(t0,u,s)=>{ G(t,t0,.45,()=>{ ink(line([cx(u)-22,300],[cx(u)+22,300]),{w:5,c:C.blue}); arrow(line([cx(u),300],[cx(u),cy(u)-14]),{w:6,c:C.blue,h:24}); }); G(t,t0+.35,.25,()=>shape(ell(cx(u),cy(u),13),{fill:C.yellow})); write(t,t0+.3,.55,s,cx(u)+26,390,60,{al:"l",c:C.blue}); };
  bracket(27.1,1,"56% gone"); bracket(29.6,2,"66% gone");
  if (t>24.9) { const u=.03+1.5*P(t,25.45,.95,"io")+1.12*P(t,29.0,.7,"io"), sl=(t>25.4&&t<26.45)||(t>28.95&&t<29.75), a=Math.atan2(cy(u+.03)-cy(u-.03),18);
    const o=keys(t,[[0,{ex:1,ey:.6,eo:1.2,ba:.7,mc:-.4,mo:.1,lx:-120,ly:-60,rx:120,ry:-60,lh:"open",rh:"open",tilt:.2,sq:0,bl:.6,br:.6}],
      [25.4,{lx:-150,ly:-280,rx:150,ry:-280,lb:-1,rb:1,mo:1,mc:.3,eo:1.35,ba:1,bl:1.3,br:1.3},.25],[26.4,{sq:-.12,mo:.2,ly:-40,ry:-40,lx:-120,rx:120},.18,"io"],[26.6,{sq:0,mc:-.6,mo:.12,eo:1,ex:-1,ey:-1,lb:1,rb:-1}],
      [28.3,{ba:1,mc:-1,mo:0}],[28.95,{lx:-150,ly:-280,rx:150,ry:-280,lb:-1,rb:1,mo:.9,mc:.2,eo:1.3,ex:1,ey:.5},.2],[29.75,{sq:-.1,ly:-30,ry:-30,lx:-90,rx:90,lb:1,rb:-1,mo:0},.2,"io"],[30.0,{sq:0,mc:-1,ba:1.1,ex:-.8,ey:-1,eo:.85,tilt:-.35}]]);
    group(P(t,24.9,.45),()=>at(cx(u),cy(u)-4,{r:sl?a*.55:a*.12},()=>mini(t,0,0,o)),{nopen:true}); if(sl) for(let i=0;i<3;i++) ink(line([cx(u)-60-i*14,cy(u)-150+i*46],[cx(u)-120-i*18,cy(u)-190+i*42]),{w:4,c:C.grey}); }
}

/* 5 — the brain is only tidying */
const BIN=[1530,960];
const brx = t => 520+ 440*P(t,33.7,2.5,"io"), swp = t => t<33.65?0:Math.sin((t-33.65)*7.2)*clamp((36.1-t)*3);
const brm = t => brx(t)+235+swp(t)*62;
function tidy(t) {
  const pose = keys(t,[[0,{y:960,s:1.75,lx:-128,ly:-70,rx:146,ry:-84,ex:0,ey:0,eo:1,mc:.5,mo:0,bl:0,br:0,ba:0,tilt:0,sq:0,hap:0,step:0,lh:"fist",rh:"fist"}],
    [32.55,{ex:.3,ey:-1,ba:1,mc:-.6,bl:.5,br:.5}],[33.15,{ba:-.6,mc:.8,mo:.35,ex:0,ey:-.4,sq:.05,bl:1,br:1}],[33.6,{ex:1,ey:.6,ba:0,mo:0,mc:.7,bl:0,br:0,sq:0,tilt:.2}],
    [36.1,{sq:-.09,eo:.8},.2,"io"],[36.35,{sq:.08,hap:1,mo:.7,mc:1,lx:-160,ly:-210,lh:"open",lb:-1,tilt:-.2}],[36.85,{sq:0}]]);
  pose.x=brx(t); pose.rx+=swp(t)*20; pose.step=swp(t)*clamp((36.1-t)*3); if(t>33.6) pose.lean=swp(t)*.18;
  write(t,32.35,.5,"broken?",560,280,150,{}); G(t,33.0,.3,()=>ink(sp([[270,262],[480,225],[640,258],[860,215]]),{w:13,c:C.coral}));
  write(t,33.55,.7,"tidying up!",1290,280,130,{c:C.teal});
  const hand=handAt(pose,"r"), bx=brm(t);
  let reach=0; for(let k=33.6;k<=Math.min(t,36.1);k+=.04) reach=Math.max(reach,brm(k));
  const it=[[610,0],[690,1],[775,2],[850,3],[935,4],[1015,5]];
  G(t,31.65,1.5,()=>brain(t,pose));
  G(t,32.5,.6,()=>{ ink(line([hand[0]-22,hand[1]-190],[bx,868]),{w:17}); ink(line([hand[0]-22,hand[1]-190],[bx,868]),{w:9,c:"#e8b36b"}); at(bx,864,{r:-swp(t)*.22},()=>{ shape(poly([-34,0],[34,0],[58,88],[-58,88]),{fill:C.yellow}); for(const q of [-24,0,24]) ink(line([q*.8,22],[q*1.5,84]),{w:3.5}); shape(rect(-36,-12,72,22),{fill:C.coral}); }); at(hand[0],hand[1],{s:1.6},()=>{ shape(ell(0,0,17,16),{}); ink(line([6,-6],[14,-5]),{w:3}); ink(line([6,3],[14,3]),{w:3}); }); });
  it.forEach(([x0,i])=>{ const x=Math.max(Math.min(1330,reach+44+i*15)*(t>33.6?1:0), x0+250), h=t>33.6&&t<36.1&&x>x0+251?Math.abs(Math.sin(t*9+i))*14:0, u=clamp((t-36.15-i*.09)/.5);
    if(u>=1) return; const X0=lerp(x,BIN[0]-20+i*8,u), Y0=lerp(918-(i%2)*14-h,BIN[1]-160,u)-Math.sin(u*Math.PI)*300; G(t,31.9+i*.12,.35,()=>paper(X0,Y0,(i*1.7%1-.5)*1.1+u*4,1.25,i)); });
  const b=1+.06*Math.sin(clamp((t-36.6)/.5)*Math.PI*3)*(t>36.6?1-clamp((t-36.6)/.5):0);
  G(t,32.2,.8,()=>at(BIN[0],BIN[1],{sx:2-b,sy:b},()=>{ shape(poly([-120,-250],[120,-250],[95,0],[-95,0]),{fill:"#b9c0cc"}); shape(rect(-134,-276,268,30),{fill:C.blue}); for(const q of [-60,0,60]) ink(line([q*1.05,-225],[q*.85,-92]),{w:4}); }));
  write(t,34.95,.8,"never used",1530,925,37,{w:4});
  if(t>36.65) fade(1-clamp((t-36.75)/.4),()=>burst(1530,650,60,60+70*P(t,36.65,.3,"out"),7,{a0:Math.PI*1.12,span:Math.PI*.76,c:C.coral}));
}

/* 6 — the trick: pull it back */
function pull(t) {
  const hop = t>41.88&&t<42.28 ? Math.sin((t-41.88)/.4*Math.PI)*130 : t>42.6&&t<42.95 ? Math.sin((t-42.6)/.35*Math.PI)*45 : 0;
  const pose = keys(t,[[0,{x:560,y:830,s:1.25,lx:-78,ly:-62,rx:78,ry:-40,ex:0,ey:0,eo:1,mc:.5,mo:0,bl:0,br:0,ba:0,tilt:0,sq:0,lean:0,hap:0,lh:"fist",rh:"fist",turn:0}],
    [38.35,{rx:135,ry:-262,rh:"point",rb:1,mc:1,mo:.3,bl:1.2,br:.2,tilt:-.3,sq:.03}],[39.25,{rx:84,ry:-50,rh:"fist",rb:-1,ex:0,ey:.9,bl:-.1,br:-.1,mo:0,mc:.2,tilt:.1,sq:0}],[40.3,{ex:1,ey:-.8,turn:.8,eo:1.25,bl:1.2,br:1.2,mo:.25,mc:-.4,ba:.8,tilt:.3}],
    [41.15,{ex:0,ey:.6,turn:0,ba:-.9,mo:0,mc:.2,eo:.9,bl:-.2,br:-.2}],[41.45,{sq:-.07},.12,"io"],[41.6,{sq:0,ex:1,ey:-1,turn:.8}],[41.7,{sq:-.16,rx:96,ry:-40,eo:1},.17,"io"],
    [41.88,{sq:.1,x:810,rx:150,ry:-318,rb:1,rh:"open",mo:.7,mc:.5,ba:-.6},.3,"out"],[42.16,{rh:"fist",rx:158,ry:-150,x:760,lean:-.6,sq:-.06,eo:.6,ba:-1},.24],[42.42,{hap:1,mo:.85,mc:1,lean:0,sq:.03,ba:0,bl:1,br:1,rx:158,ry:-225},.3]]);
  pose.y-=hop;
  const dr=P(t,39.2,2.7,"io"), pb=P(t,42.12,.42,"back"), bx=lerp(lerp(1010,1290,dr),1080,pb)+Math.sin(t*1.6)*8, by=lerp(lerp(600,215,dr),330,pb), [hx,hy]=handAt(pose,"r"), g=P(t,42.0,.1);
  G(t,37.45,1.05,()=>maya(t,pose,{legs:120}));
  const op=1-P(t,41.18,.24,"in"), [bxh,byh]=handAt(pose,"l"); G(t,38.0,.5,()=>openBook(bxh+46,byh-12,op,C.blue,-.08*(1-op)));
  if(t>41.42&&t<41.9) fade(1-P(t,41.6,.3),()=>burst(bxh+46,byh-12,95,150*P(t,41.42,.15,"out")+20,8,{a0:.3,c:C.coral}));
  if(t<41) fade(1-P(t,40.3,.4),()=>{ G(t,38.45,.45,()=>at(860,240,()=>{ shape(sp([[-26,44],[-32,20],[-56,-10],[-46,-58],[0,-78],[46,-58],[56,-10],[32,20],[26,44]],true),{fill:C.yellow}); shape(rect(-24,44,48,30),{fill:C.grey}); ink(sp([[-14,36],[-16,-8],[0,8],[16,-8],[14,36]]),{w:4}); })); G(t,38.85,.25,()=>burst(860,225,92,128,7,{a0:Math.PI*.95,span:Math.PI*1.1})); });
  if(t>39.4) fade(1-P(t,42.3,.3),()=>G(t,39.5,2.2,()=>ink(sp([[1010,700],[1085,640],[1150,480],[1235,390],[1290,320]]),{w:5,c:C.grey,dash:1}),{nopen:true}));
  G(t,38.55,.75,()=>balloon(bx,by,"1066",C.coral,lerp(bx+Math.sin(t*2)*14,hx,g),lerp(by+300,hy,g),{t,s:1.15,r:Math.sin(t*1.5)*.06}));
  write(t,41.8,.55,"pull it back!",1420,700,110,{c:C.teal}); G(t,42.36,.25,()=>arrow(sp([[1420,580],[1400,470],[1310,410],[1190,390]]),{c:C.teal,w:9,h:36}));
}

/* 7 — every recall flattens the curve (a sketch of the idea, not measured data) */
const TOP=420, BOT=860, XS=[240,500,870,1260,1690], FL=[.33,.5,.68,.84], K=[3.2,2,1.4,1], COLS=[C.coral,C.yellow,C.teal,C.blue];
const seg=(i,u)=>{ const k=K[i],e=(1-Math.exp(-k*u))/(1-Math.exp(-k)); return [lerp(XS[i],XS[i+1],u), lerp(TOP,lerp(BOT,TOP,FL[i]),e)]; };
const RIDE=[[43.8,1.0],[47.15,.38],[48.05,.5],[49.2,2.4]], JUMP=[46.8,47.72,48.72];
function flatter(t) {
  G(t,43.3,.45,()=>{ arrow(line([240,870],[240,300]),{w:8}); arrow(line([232,862],[1760,862]),{w:8}); });
  write(t,43.6,.3,"memory",205,240,50,{al:"l"});
  RIDE.forEach(([t0,d],i)=>{ const pts=[]; for(let u=0;u<=1.001;u+=.03) pts.push(seg(i,Math.min(1,u))); group(P(t,t0,d,i?"io":"io"),()=>ink(pts,{w:12,c:COLS[i]}),{nopen:true}); });
  G(t,45.2,.7,()=>{ const p=[]; for(let x=500;x<=1690;x+=10){ p.push([x, lerp(713,842,1-Math.exp(-(x-500)/420))]); } ink(p,{w:6,c:C.coral,dash:1}); });
  write(t,45.7,.35,"no review",1590,800,44,{c:C.coral});
  JUMP.forEach((t0,i)=>{ const [x,y]=seg(i,1); G(t,t0,.28,()=>arrow(line([x,y-16],[x,TOP+16]),{w:8,c:C.violet,h:30}),{nopen:true}); write(t,t0+.05,.35,["day 1","day 3","1 week"][i],x,935,66,{c:C.violet}); });
  if(t<48.6) fade(1-P(t,48.1,.4),()=>{ write(t,44.35,1.0,"each recall =",1370,190,76,{}); write(t,45.3,.55,"a flatter curve",1370,290,76,{c:C.teal}); });
  let i=0; JUMP.forEach((j,k)=>{ if(t>=j) i=k+1; }); let [x,y]=seg(i,P(t,RIDE[i][0],RIDE[i][1],"io")*(i===3?.93:1)), r=0;
  JUMP.forEach((j,k)=>{ const u=(t-j)/.34; if(u>=0&&u<1){ const a=seg(k,1); x=a[0]+u*4; y=lerp(a[1],TOP,WB.ease.out(u))-Math.sin(u*Math.PI)*50; r=Math.sin(u*Math.PI)*-.12; } });
  const o=keys(t,[[0,{lx:-110,ly:-60,rx:120,ry:-250,rb:1,mo:.15,mc:.4,ex:1,ey:.6,eo:1.1,ba:.4,bl:.5,br:.5,sq:0,hap:0,tilt:0}],[44.75,{ba:1,mc:-.6,mo:0,ey:-.6,ex:.4}],[46.62,{sq:-.14,ba:-.5,eo:.8},.16,"io"],[46.8,{sq:.1,hap:1,mo:.8,mc:1,ba:0,ly:-230,lx:-140,lb:-1},.2],[47.2,{sq:0,hap:0,ex:1,ey:.3,ly:-120}],
    [47.56,{sq:-.12},.14,"io"],[47.72,{sq:.1,hap:1,ly:-250},.2],[48.1,{sq:0,hap:0,ly:-130}],[48.56,{sq:-.12},.14,"io"],[48.72,{sq:.1,hap:1,ly:-260},.2],[49.2,{sq:0,hap:0,mo:.4,mc:1,ex:1,ey:-.2}],[50.7,{hap:1,mo:.8,ly:-250,lx:-150,tilt:.2}]]);
  if(t>43.65) { const s=.42, pose={...o,s,x,y:y-104*s-4,lean:r}, h=handAt({lh:0,...pose},"r"); group(P(t,43.65,.35),()=>{ balloon(x+92+Math.sin(t*2)*5,y-245,"1066",C.coral,h[0],h[1],{t,s:.62}); mini(t,x,y-4,{...o,lean:r},s); },{nopen:true}); }
}

/* 8 — a little, and again */
const END=[["E=mc²",120,225,C.blue],["Paris",118,420,C.violet],["DNA",575,385,C.teal],["1066",262,285,C.coral],["Curie",415,205,C.yellow]];
function finish(t) {
  const j=(t0,h)=>{ const u=(t-t0)/.42; return u>0&&u<1?Math.sin(u*Math.PI)*h:0; }, jm=j(58.85,70)+j(59.5,46), jb=j(58.95,95)+j(59.45,80)+j(60.0,46);
  const M=keys(t,[[0,{x:390,y:860,s:1.12,lx:-100,ly:-20,rx:100,ry:-20,ex:.8,ey:-.3,eo:1,mc:-.2,mo:0,bl:.4,br:.4,ba:.8,tilt:0,sq:0,hap:0,lh:"fist",rh:"fist",turn:.4,sweat:0}],
    [53.1,{ba:1,mo:.2,mc:-.7,eo:1.25,sweat:1,ey:-.9,tilt:.2}],[54.1,{ba:0,mc:.7,mo:0,eo:1,sweat:0,tilt:0,ey:-.4,bl:0,br:0}],[54.65,{rx:150,ry:-215,rb:1,rh:"point",mo:.3,mc:.9,ey:-1}],[55.4,{rx:145,ry:-90,rh:"open",rb:-1,bl:1,br:.3,mo:0,mc:.2,ey:.4,tilt:.25}],[56.4,{rx:85,ry:-95,rh:"fist",mc:1,mo:.35,tilt:-.1,sq:.03,ey:.3}],
    [57.7,{sq:-.05,lx:-90,ly:-60},.2,"io"],[57.95,{sq:.02,lx:-150,ly:-290,lb:-1,ex:0,ey:-1,turn:0,mo:.6,mc:1,bl:1,br:1}],[58.75,{hap:1,mo:.9,rx:165,ry:-250,rb:1,rh:"open"}],[60.4,{hap:0,mo:.35,ex:.2,ey:-.1,rx:100,ry:-60,rb:-1,rh:"fist"}]]); M.y-=jm;
  const B=keys(t,[[0,{x:1600,y:980,s:1.4,lx:-125,ly:-60,rx:125,ry:-60,ex:-.8,ey:-.3,eo:1,mc:.2,mo:0,ba:.5,bl:.3,br:.3,tilt:0,sq:0,hap:0,lh:"fist",rh:"fist"}],
    [53.3,{eo:1.3,ba:1,mc:-.8,mo:.25,ey:-.9,lx:-140,ly:-190,lb:-1,lh:"open"}],[54.1,{ba:0,mc:.7,mo:0,eo:1,lx:-125,ly:-70,lb:1,lh:"fist"}],[55.3,{lx:-150,ly:-150,lh:"open",lb:-1,mo:.3,mc:.6,ey:.3}],[56.5,{hap:1,lx:-70,ly:-90,lh:"fist",lb:1,mo:.4,sq:.03}],[57.9,{hap:0,ex:-.7,ey:-1,mo:.5,mc:1,eo:1.2}],
    [58.8,{hap:1,mo:.9,lx:-150,ly:-215,rx:150,ry:-215,lb:-1,rb:1,lh:"open",rh:"open"}],[60.6,{hap:0,mo:.3,ex:-.1,ey:-.1,ly:-90,ry:-90,lb:1,rb:-1,lh:"fist",rh:"fist"}]]); B.y-=jb;
  if(t>57.85) { const [hx,hy]=handAt(M,"l"); END.forEach(([s,x,y,c],i)=>{ const p=P(t,57.85+i*.1,.95,"back"), by=lerp(1250,y,p); balloon(x+Math.sin(t*1.3+i)*7,by+Math.sin(t*1.6+i*2)*7-jm*.5,s,c,hx,Math.min(hy,by+400),{t,s:.86,r:Math.sin(t*1.4+i)*.05}); }); }
  G(t,51.95,1.15,()=>maya(t,M,{legs:120})); G(t,52.35,1.1,()=>brain(t,B));
  if(t<54.6) fade(1-P(t,54.15,.3),()=>{ const w=Math.sin(t*6)*.012*P(t,52.8,.5); at(960,985,{r:w},()=>{ [[C.coral,250],[C.blue,220],[C.yellow,240],[C.violet,210],[C.teal,235],[C.coral,205],[C.blue,225],[C.yellow,190]].forEach(([c,q],i)=>G(t,52.35+i*.11,.3,()=>book(Math.sin(i*2.3)*16+w*i*150,-i*62,q,58,c,{r:Math.sin(i*4)*.03+w*2}))); });
    G(t,53.6,.18,()=>ink(line([740,440],[1180,960]),{w:24,c:C.coral})); G(t,53.8,.18,()=>ink(line([1180,440],[740,960]),{w:24,c:C.coral})); });
  const node=(t0,x,y,a,b,c)=>{ G(t,t0,.4,()=>shape(sp([[x-140,y-62],[x,y-76],[x+140,y-60],[x+150,y+10],[x+136,y+66],[x,y+76],[x-138,y+64],[x-152,y]],true),{fill:c}),{}); write(t,t0+.12,.4,a,x,y+(b?2:24),72,{w:6.5}); if(b) write(t,t0+.4,.3,b,x,y+50,42,{w:4}); };
  node(54.4,960,410,"learn","a little","#ffd766"); node(55.2,1130,690,"forget","a little","#ff9a8e"); node(56.25,790,690,"pull it","back","#79dccf");
  G(t,55.05,.3,()=>arrow(sp([[1070,500],[1130,545],[1150,600]]),{w:9})); G(t,56.05,.3,()=>arrow(sp([[1080,785],[960,825],[850,785]]),{w:9})); G(t,56.95,.35,()=>arrow(sp([[775,600],[790,545],[850,500]]),{w:9}));
  write(t,57.8,1.15,"Make it stick!",1080,240,185,{w:14}); G(t,58.95,.4,()=>ink(sp([[690,285],[950,268],[1200,288],[1480,266]]),{w:16,c:C.coral}));
  if(t>58.95) for(const [x,y,c,d] of [[1765,200,C.yellow,0],[1780,470,C.teal,.2],[1300,420,C.coral,.35]]) { const u=P(t,58.95+d,.4,"out"); if(u>0) G(t,58.95+d,.4,()=>burst(x,y,24,56,8,{a0:d,c}),{nopen:true}); }
}

window.SCENES = [ { id:"desk", t0:0, fn:desk }, { id:"lab", t0:11.35, tr:"erase", d:.65, fn:lab }, { id:"curve", t0:23.1, tr:"pan", d:.55, fn:curve }, { id:"tidy", t0:31.05, tr:"erase", d:.6, fn:tidy },
  { id:"pull", t0:37.2, tr:"pan", d:.55, fn:pull }, { id:"flatter", t0:43.1, tr:"erase", d:.45, fn:flatter }, { id:"finish", t0:51.8, tr:"erase", d:.6, fn:finish } ];
})();
