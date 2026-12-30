/* Nine shots, 1080x1920, three minutes. T(line, word) is when the narrator says that word, so drawings follow the voice. */
(() => {
const { C, INK, BOARD, clamp, lerp, ease, P, keys, at, line, poly, rect, sp, ell, ink, shape, tube, group, fade, text, hash } = WB;
const { maya, burst, arrow, handAt } = CAST, { keeper, cloud, lens, penny } = PROPS;
const { rock, ground, groove, on, ice, star, camera, station, satellite, pin, hat, sun, moon, MUD, WATER } = DESERT;
window.DURATION = 180;
const T=(id,w,n=0)=>{ const h=WORDS[id].filter(([k])=>k.toLowerCase().replace(/[^a-z0-9'-]/g,"").startsWith(w)); if(!h[n]) throw Error("no word "+id+" "+w); return h[n][1]; };
const S0=id=>LINES[id][0], E0=id=>LINES[id][1];
const G=(t,t0,d,fn,o)=>group(P(t,t0,d,"io"),fn,o), Q=(t,t0,d,fn)=>group(P(t,t0,d,"io"),fn,{nopen:true});
const fit=(s,x,z,m=62)=>x>100?Math.min(z, z*2*Math.min(x-m,1080-m-x)/WB.tw(s,z)):z;
const write=(t,t0,d,s,x,y,z,o={})=>group(P(t,t0,d),()=>text(s,x,y,fit(s,x,z),o));
/* lettering with a paper halo so it reads over the mud */
const card=(t,t0,d,s,x,y,z,col=INK,fill="#ffffff")=>{ const Z=fit(s,x,z,100), w=WB.tw(s,Z)/2+34; if(t<t0-.15) return; at(x,y,{s:ease.back(P(t,t0-.15,.3))},()=>shape(sp([[-w,-Z*.92],[0,-Z],[w,-Z*.9],[w+8,-Z*.3],[w,Z*.36],[0,Z*.44],[-w,Z*.34],[-w-8,-Z*.3]],true),{fill,w:5,solid:true})); write(t,t0,d,s,x,y,Z,{c:col,w:Z/11}); };
const tag=()=>{ shape(rect(440,46,200,44),{fill:"#ffffff",w:3,solid:true,still:true}); text("illustration",540,78,32,{c:"#5f6672",w:3}); };
const hop=(t,t0,d,h)=>{ const u=(t-t0)/d; return u>0&&u<1?Math.sin(u*Math.PI)*h:0; };
const R={ex:0,ey:0,eo:1,hap:0,bl:0,br:0,ba:0,mc:.5,mo:0,tilt:0,sq:0,turn:0};
const M0={...R,lx:-96,ly:-22,rx:96,ry:-22,hy:0,lean:0,sweat:0,lb:1,rb:-1,lh:"fist",rh:"fist"};

/* the opening lakebed; the last scene returns to this exact view */
function mountains(t,a) { G(t,a,1.0,()=>{ shape(poly([34,620],[180,420],[300,520],[470,350],[640,540],[760,440],[900,560],[1046,470],[1046,640],[34,640]),{fill:"#b9a3cf",w:6}); ink(line([180,420],[230,490],[196,505]),{w:4}); ink(line([470,350],[520,440],[484,470]),{w:4}); },{nopen:true}); }
const TR=[[860,650],[640,720],[500,850],[640,1000],[760,1120],[600,1250],[470,1350]];
function playa(t,a,k,o={}) { mountains(t,a); Q(t,a,1.1,()=>ground(628,1886,{persp:true}));
  groove(TR,k,190,{taper:true,lw:8}); }

/* 1 — this rock left a trail */
function open(t) {
  const trail=T("a1","trail"), more=T("a2","more"), lake=T("a2","lakebed");
  const zoom=lerp(2.25,1,P(t,trail-.5,1.6,"io")), cx=470, cy=1250;
  at(540,1200,{s:zoom},()=>at(-lerp(cx,540,P(t,trail-.5,1.6,"io")),-lerp(cy,1200,P(t,trail-.5,1.6,"io")),()=>{
    playa(t,-2,1); const f=keys(t,[[0,{...R,mc:.9,hap:0}],[trail,{ex:.7,ey:-.9,mo:.35,eo:1.25,bl:1,br:1}],[more,{ex:0,ey:0,mo:.6,hap:1,mc:1}],[more+2,{mo:0,hap:0,mc:.7}]]);
    rock(t,470,1400,1.55,{...f,sq:hop(t,0.3,.4,.1)}); }));
  if(t<trail) card(t,T("a1","rock")-.3,.5,"this rock...",540,330,120); else if(t<more-.2) card(t,trail-.2,.5,"left a TRAIL",540,330,130,C.coral);
  if(t>=more-.2) { card(t,more,.6,"60+ rocks",540,300,190,C.coral); card(t,T("a2","single")-.2,.6,"in ONE event",540,500,110,C.blue);
    [[190,790,.34],[880,860,.42],[330,690,.22],[760,700,.2],[150,1000,.5],[930,1120,.56]].forEach(([x,y,s],i)=>{ const q=P(t,lake-.9+i*.16,.35,"back"); if(q>0){ const sl=P(t,lake+.3,1.4,"io")*70; groove([[x+80+i*4,y-20],[x+40,y-6],[x,y-6]],P(t,lake+.3,1.4,"io"),60*s); rock(t,x-sl*.2,y,s*q,{...R,mc:1,hap:i%2,seed:i},{seed:i}); } }); }
  tag();
}

/* 2 — look at those trails (overhead) */
const P1=[[170,1700],[230,1380],[200,1120],[330,900],[560,780],[690,560],[700,390]], P2=[[430,1760],[490,1440],[460,1180],[590,960],[820,840],[950,620],[960,450]];
function twins(t) {
  const look=S0("a3"), al=T("a4","alongside"), turn=T("a5","turn"), show=T("a6","showed"), fol=T("a6","follow"), rk=T("a6","rocks"), gone=T("a7","gone");
  Q(t,look-3,.9,()=>ground(34,1886));
  const k=P(t,look-.2,al-look+1.5,"io"); groove(P1,k,96); groove(P2,k,96);
  if(k>0){ const a=on(P1,k), b=on(P2,k); rock(t,a[0],a[1]+40,.72,{...R,ey:-.8,mo:k<1?.6:0,hap:k<1?1:0,mc:.8},{seed:2}); rock(t,b[0],b[1]+40,.72,{...R,ey:-.8,mo:k<1?.5:0,mc:.9,eo:k<1?1.2:1},{seed:5}); }
  if(t>turn-.1&&t<show) fade(1-P(t,show-.4,.4),()=>{ for(const [x,y] of [[300,940],[560,1000]]) G(t,turn,.45,()=>ink(ell(x,y,120,110),{w:11,c:C.coral})); card(t,turn+.35,.5,"same turn!",710,1300,90,C.coral); });
  if(t<show) card(t,T("a3","those")-.3,.4,"look!",250,330,130,C.blue);
  /* Maya follows the marks */
  if(t>show-.5) { const w=P(t,fol-.3,rk-fol+.9,"lin"), q=on(P1,.04+w*.66), moving=w>0&&w<1;
    const m=keys(t,[[0,{...M0,mc:.6}],[show,{ex:0,ey:1,mo:.2,bl:.8,br:.8}],[fol,{ey:-.8,ex:.5,mc:1,mo:0}],[gone-1.0,{ex:-.9,ey:0,turn:-.6,mc:-.3,ba:.8}],[gone,{turn:0,ex:0,lx:-150,ly:-150,rx:150,ry:-150,lh:"open",rh:"open",lb:-1,rb:1,mo:.35,mc:-.4,bl:1.2,br:1.2}]]);
    const x=q[0]+90, y=q[1]-40; G(t,show-.5,.8,()=>{ maya(t,{...m,x,y:y-(moving?Math.abs(Math.sin(t*9))*18:0),s:.62,step:moving?Math.sin(t*9):0},{legs:120}); hat(x,y-(120*0)-0.62*372-(moving?Math.abs(Math.sin(t*9))*18:0),.55,m.turn*.1); }); }
  if(t>S0("a7")-.1) { card(t,T("a7","whatever"),.6,"what pushed them?",540,1560,100,INK); if(t>gone-.3) card(t,gone-.2,.3,"GONE.",540,1730,130,C.coral); }
  tag();
}

/* 3 — the playa and the two old ideas */
function theories(t) {
  const name=T("b1","racetrack"), dry=T("b1","dry"), forties=T("b2","nineteen"), wind=T("b3","powerful"), shove=T("b3","shove"), thick=T("b4","thick"), lift=T("b4","lift"), both=S0("b5"), trail=T("b6","trail"), where=T("b6","where"), moved=T("b7","moved"), act=T("b7","catch");
  if(t<wind-.5) { const a=S0("b1")-.9; playa(t,a,1); rock(t,470,1400,1.1,{...R,hap:t>dry?1:0,ex:.3,ey:-.6});
    card(t,name-.1,.8,"Racetrack Playa",540,220,130,C.blue); card(t,T("b1","flat")-.1,.6,"usually dry",760,760,70,"#8a5a1e"); if(t>T("b1","usually")) sun(150,780,52,t);
    card(t,forties-1.8,.5,"studied since the",540,1600,80); card(t,forties-.1,.6,"1940s",540,1760,150,C.coral); }
  else if(t<trail-1.0) {
    const top=(y0,title,a,col)=>{ G(t,a-.45,.8,()=>shape(rect(70,y0,940,640),{fill:"#ffffff",w:9})); Q(t,a-.2,.7,()=>{ shape(rect(84,y0+440,912,186),{fill:MUD,solid:true,line:false}); ink(line([84,y0+440],[996,y0+440]),{w:6}); }); card(t,a+.1,.7,title,540,y0+105,108,col); };
    top(200,"Strong wind?",wind,C.blue);
    const push=P(t,shove,2.2,"io"), jit=t>shove&&t<shove+2.2?Math.sin(t*40)*4:0, rx=600+push*190;
    if(t>shove) groove([[600,660],[700,662],[860,660]],push*.73,54);
    G(t,wind,.9,()=>cloud(t,250+push*40,520,1.0,keys(t,[[0,{...R,mw:20}],[shove-.3,{ba:-1.1,mo:.8,mc:0,mw:16,eo:.75}],[thick,{mo:0,ba:0,mc:1,hap:1,mw:26}]])));
    G(t,wind+.4,.8,()=>rock(t,rx+jit,662,.72,keys(t,[[0,{...R,mc:.4}],[shove,{eo:1.35,mo:.6,mc:-.3,ex:-1,ba:.9}],[thick,{eo:1,mo:0,mc:.4,ex:0,ba:0}]]),{r:t>shove&&t<thick?.08:0}));
    if(t>shove&&t<shove+2.4) for(let i=0;i<4;i++){ const u=(t*1.6+i*.29)%1, x=380+u*240, y=440+i*50; fade(Math.sin(u*Math.PI),()=>ink(sp([[x,y],[x+60,y-22],[x+120,y-14]]),{w:8,c:C.blue})); }
    if(t>thick-.6) { top(900,"Thick ice?",thick,"#2f7fbf"); const up=P(t,lift,.9,"back")*120, car=P(t,T("b4","carry"),1.6,"io")*230, bx=330+car;
      G(t,thick+.3,.8,()=>{ rock(t,bx,1362-up,.7,keys(t,[[0,{...R}],[lift,{eo:1.3,mo:.5,ey:-.5,bl:1,br:1}],[T("b4","carry")+.3,{hap:1,mo:.7,mc:1}]])); ice([[bx-200,1330-up],[bx+200,1326-up],[bx+182,1420-up],[bx-184,1424-up]],{a:.5,w:7}); });
      if(t>lift+.3&&t<both+.4) arrow(line([bx+260,1420],[bx+260,1270]),{w:13,c:C.coral,h:36}); }
    if(t>both) { card(t,both+.1,.6,"not crazy ideas...",540,1700,100); }
  } else {
    const a=trail-1.0; Q(t,a,.8,()=>ground(420,1400,{persp:false}));
    const k=P(t,trail-.2,where-trail+.4,"io"); groove([[150,1280],[330,1100],[300,900],[520,800],[640,640],[810,620]],k,100);
    if(t>where) rock(t,830,690,.85,{...R,mc:.3,ex:-.8,ey:.6,seed:3});
    card(t,where-.1,.5,"WHERE it went",420,260,96,C.teal); if(t>where+.3) G(t,where+.3,.35,()=>ink(line([840,240],[880,290],[960,160]),{w:18,c:C.teal}));
    card(t,moved-.3,.5,"WHAT moved it",420,1520,96,C.coral); G(t,moved+.25,.4,()=>text("?",920,1570,210,{c:C.coral,w:22}));
    if(t>act-.4) { const q=P(t,act-.4,.45,"back"); at(540,900,{s:lerp(1.5,1,q)},()=>{ for(const sx of [-1,1]) for(const sy of [-1,1]) ink(line([sx*470,sy*320],[sx*470,sy*440],[sx*330,sy*440]),{w:18,c:INK}); }); card(t,act,.6,"catch it in the act!",540,1710,100,C.blue); if(Math.floor(t*2.5)%2) shape(ell(150,520,30),{fill:C.coral,solid:true}); }
  }
  tag();
}

/* 4 — cameras, weather station, GPS */
function setup(t) {
  const cam=T("c1","time-lapse"), ws=T("c1","weather"), gps=T("c2","g"), inr=T("c2","inside"), rec=T("c2","record"), mv=T("c2","moved"), far=T("c2","far");
  Q(t,S0("c1")-3,1.0,()=>ground(900,1886,{persp:true})); G(t,S0("c1")-3,1.0,()=>ink(line([34,900],[1046,900]),{w:6}));
  if(t<gps-.9) {
    const k=keys(t,[[0,{...M0,mc:.8}],[cam,{rx:130,ry:-200,rh:"point",rb:1,ex:1,ey:-.3,turn:.5}],[ws,{ex:-1,turn:-.5,mo:.3}]]);
    G(t,S0("c1")-.5,1.1,()=>keeper(t,{...k,x:520,y:1500,s:1.1},{legs:130}));
    G(t,cam-.2,1.0,()=>camera(200,1420,1.25,t)); G(t,ws-.2,1.0,()=>station(850,1430,1.35,t));
    card(t,cam+.1,.6,"time-lapse cameras",540,330,92,C.blue); card(t,ws+.1,.6,"weather station",540,520,92,C.teal);
  } else {
    const zoom=P(t,gps-.9,.6,"io"), slide=P(t,mv-.2,2.6,"io")*330, x=330+slide, y=1330;
    groove([[330,1310],[450,1316],[660,1310]],slide/330,96);
    G(t,gps-.6,.9,()=>rock(t,x,y+40,1.45,keys(t,[[0,{...R,ex:0,mc:.6}],[inr,{ey:.8,mo:.45,eo:1.3,bl:1,br:1}],[rec,{ey:0,mo:0,hap:1,mc:1}],[mv-.2,{hap:0,mo:.6,mc:1,ex:.8}],[E0("c2"),{mo:0,ex:0}]])));
    G(t,inr-.2,.6,()=>pin(x+10,y-222-Math.abs(Math.sin(t*4))*14,1.05));
    G(t,gps,.8,()=>satellite(540+Math.sin(t)*60,450,1.3,Math.sin(t*.7)*.15));
    if(t>rec-.2) for(let i=0;i<3;i++){ const u=(t*.9+i/3)%1, sx=540+Math.sin(t)*60, px=lerp(x,sx,u), py=lerp(y-360,560,u); fade(Math.sin(u*Math.PI),()=>ink(ell(px,py,40+u*30,40+u*30,.55,2.6),{w:8,c:C.blue})); }
    card(t,gps+.1,.6,"GPS inside test rocks",540,220,96,C.coral);
    card(t,mv,.5,"WHEN it moved",540,1640,84); card(t,far,.5,"HOW FAR it went",540,1780,84,C.teal);
  }
  tag();
}

/* 5 — the pool freezes, the sun breaks it up (and how thin it was) */
function freeze(t) {
  const dec=T("c3","december"), pool=T("c3","shallow"), fr=S0("c4"), sunT=T("c5","sun"), br=T("c5","breaking"), fl=T("c5","floating"), sur=S0("c6"), mm=T("c7","three"), thick=T("c7","thick");
  const day=P(t,S0("c5")-.2,1.6,"io"), H=780;
  G(t,S0("c3")-.8,1.0,()=>shape(rect(36,36,1008,H-36),{fill:day>.5?"#ffe8b0":"#3e3f78",solid:true,line:false}),{nopen:true});
  if(t>S0("c3")) { if(day<.6) { fade(1-day*1.6,()=>{ moon(820,330+day*300,1.3); for(let i=0;i<16;i++) if(hash(i)>.1) ink(line([80+hash(i*3)*900,90+hash(i*7)*480],[84+hash(i*3)*900,94+hash(i*7)*480]),{w:7,c:"#ffffff"}); }); } if(day>.3) sun(230,lerp(720,330,P(t,sunT-.6,1.8,"io")),80,t); }
  G(t,S0("c3")-.6,1.0,()=>shape(poly([36,780],[220,610],[370,700],[560,560],[760,720],[880,650],[1044,740],[1044,820],[36,820]),{fill:day>.5?"#b9a3cf":"#6a5a96",w:6}),{nopen:true});
  Q(t,S0("c3")-.5,1.0,()=>ground(800,1886,{persp:true}));
  G(t,pool-.3,1.1,()=>shape(sp([[60,1010],[300,960],[760,975],[1020,1030],[1030,1500],[780,1610],[300,1590],[50,1470]],true),{fill:WATER,solid:true,w:6}),{nopen:true});
  G(t,pool,.8,()=>{ rock(t,360,1280,.8,keys(t,[[0,{...R}],[fr,{eo:.12,mc:.2}],[sunT,{eo:1.2,ey:-1,mo:.3}],[br,{mo:.5,bl:1,br:1,ey:0,ex:.8}]]),{seed:4}); rock(t,760,1450,.62,{...R,eo:t>fr&&t<sunT?.12:1,mc:.5},{seed:9}); });
  if(t>pool) for(let i=0;i<5;i++) ink(sp([[120+i*170,1180+(i%2)*230],[160+i*170,1166+(i%2)*230],[200+i*170,1180+(i%2)*230]]),{w:5,c:"#ffffff"});
  if(t>fr) { const k=P(t,br-.3,1.4,"io"), drift=P(t,fl-.3,3,"io")*26;
    const whole=[[90,1030],[320,985],[760,1000],[990,1050],[1000,1480],[770,1575],[310,1560],[85,1450]];
    if(k<=0) G(t,fr,1.1,()=>ice(whole,{a:.62,w:6}));
    else [[[90,1030],[430,985],[520,1290],[85,1330]],[[430,985],[990,1050],[870,1300],[520,1290]],[[85,1330],[520,1290],[560,1570],[310,1560],[85,1450]],[[520,1290],[870,1300],[1000,1480],[770,1575],[560,1570]],[[870,1300],[990,1050],[1000,1480]]].forEach((p,i)=>{ const dx=[-22,24,-18,20,30][i]*k+drift, dy=[-16,-18,20,18,0][i]*k; ice(p.map(q=>[q[0]+dx,q[1]+dy]),{a:.56}); }); }
  if(t>br-.3&&t<br+.7) burst(520,1290,40,40+120*P(t,br-.3,.5,"out"),10,{c:C.blue,w:9});
  if(t<fr) card(t,dec,.8,"December 2013",540,190,110,C.blue);
  else if(t<S0("c5")) card(t,T("c4","froze"),.5,"it froze overnight",540,190,100,"#2f7fbf");
  else if(t<sur) card(t,sunT-.3,.5,"late-morning sun",540,1720,96,"#b0700a");
  if(t>sur-.1) { card(t,sur,.5,"the surprise?",540,190,110,C.coral);
    const q=P(t,sur+.5,.6,"back"); if(q>0) at(540,760,{s:q},()=>{ shape(ell(0,0,390),{fill:"#ffffff",w:14,c:"#35508f",solid:true}); shape(rect(-330,30,660,130),{fill:WATER,solid:true,line:false,fa:.75}); ice([[-330,-28],[300,-34],[310,32],[-326,36]],{a:.85,w:6});
      if(t>mm-.1) { G(t,mm,.4,()=>{ ink(line([-230,-90],[-230,-34]),{w:9,c:C.coral}); ink(line([-262,-34],[-198,-34]),{w:9,c:C.coral}); ink(line([-230,92],[-230,38]),{w:9,c:C.coral}); ink(line([-262,38],[-198,38]),{w:9,c:C.coral}); }); write(t,mm,.9,"3-6 mm",10,-150,170,{c:C.coral,w:16}); }
      write(t,thick,.5,"thick",0,280,110); });
    if(t>thick+.1) card(t,thick+.2,.7,"that's 2-4 pennies stacked",540,1700,80); }
  tag();
}

/* 6 — side view: the ice pushes, the rock slides */
function push(t) {
  const wd=S0("d1"), sh=T("d1","sheets"), edge=T("d2","edge"), stick=T("d2","sticking"), pu=T("d2","pushed"), slid=T("d3","slid"), gr=T("d3","groove");
  const WY=1000, BY=1250;
  G(t,wd-.7,.9,()=>{ shape(rect(36,BY,1008,420),{fill:MUD,solid:true,line:false}); ink(line([36,BY],[1044,BY]),{w:9}); },{nopen:true});
  Q(t,wd-.6,.9,()=>{ for(let i=0;i<9;i++) ink(line([100+i*115,BY+14],[76+i*115+hash(i)*50,BY+110],[120+i*115,BY+200]),{w:4,c:"#b08a5c"}); });
  const move=P(t,pu+.15,gr-pu+1.2,"io")*400, rx=350+move, approach=P(t,sh-.1,pu-sh+.25,"io"), tip=lerp(250,rx-140,approach), bounce=t>=pu&&t<pu+.4?Math.sin((t-pu)*16)*.09*(1-(t-pu)/.4):0;
  if(move>0) { const a=350-236, b=a+move; shape(poly([a,BY],[b+40,BY],[b+10,BY+46],[a+26,BY+46]),{fill:"#8a6840",solid:true,line:false,paper:false}); ink(line([a-14,BY-10],[a,BY],[a+26,BY+46],[b+10,BY+46]),{w:8,c:"#5f4428"}); }
  G(t,wd-.3,1.0,()=>rock(t,rx,BY+4,2.0,keys(t,[[0,{...R,mc:.6}],[sh,{ex:-1,mo:0}],[edge,{eo:1.3,mo:.4,bl:1,br:1,mc:-.2}],[pu,{eo:.14,mo:.7,mc:-.4,ba:-.6,sq:-.1},.12],[slid,{eo:1.3,hap:1,mo:.7,mc:1,ex:1,ba:0,sq:0}],[T("d3","behind"),{hap:0,mo:0,ex:-.8,ey:.5,eo:1}]]),{r:bounce,seed:4}));
  G(t,wd-.2,1.0,()=>{ shape(rect(36,WY,1008,BY-WY),{fill:WATER,solid:true,paper:false,line:false,fa:.42}); ink(sp([[36,WY],[200,WY-8],[380,WY+6],[560,WY-7],[760,WY+6],[1044,WY-4]]),{w:7,c:"#2f7fbf"}); },{nopen:true});
  G(t,sh-.3,.8,()=>ice([[tip-560,WY-18],[tip,WY-18],[tip+6,WY+16],[tip-556,WY+16]],{a:.85,w:6}));
  G(t,wd,.8,()=>cloud(t,190,430,1.0,{...R,mo:.45,mc:.2,mw:16}));
  if(t>wd+.3&&t<gr) for(let i=0;i<3;i++){ const u=(t*.7+i/3)%1, x=330+u*260, y=420+i*80; fade(Math.sin(u*Math.PI)*.9,()=>ink(sp([[x,y],[x+60,y-18],[x+130,y-10]]),{w:7,c:C.blue})); }
  card(t,T("d1","light"),.5,"light wind",660,360,100,C.blue);
  if(t>sh&&t<pu) card(t,sh+.2,.5,"thin ice sheet",330,730,70,"#2f7fbf");
  if(t>stick&&t<pu) G(t,stick,.4,()=>arrow(sp([[860,700],[800,800],[rx+120,860]]),{c:C.coral,w:10,h:36}));
  if(t>=pu-.05&&t<pu+1.3) { fade(1-P(t,pu+.7,.5),()=>{ star(rx-140,WY,lerp(40,115,P(t,pu-.05,.2,"out"))); }); card(t,pu,.25,"PUSH!",540,700,160,C.coral); }
  if(t>gr-.6) { card(t,gr-.1,.5,"a groove",300,1540,96,"#8a5a1e"); G(t,gr+.3,.35,()=>arrow(sp([[290,1435],[260,1370],[300,1310]]),{w:9,h:34})); }
  text("side view, not to scale",540,1760,44,{c:"#6b7280",w:4}); tag();
}

/* 7 — how big, how slow (overhead) */
const SHEET=[[150,520],[620,430],[960,640],[900,1190],[470,1330],[120,1010]];
const CL=[[330,760],[660,700],[430,1080],[720,1000]];
function scale(t) {
  const think=S0("d4"), thin=S0("d5"), tens=T("d5","tens"), one=S0("d6"), sev=T("d6","several"), only=T("d7","only"), mpm=T("d7","meters"), far=T("d8","far"), bar=T("d8","barely");
  Q(t,think-3,.9,()=>ground(34,1886)); Q(t,think-3,.8,()=>shape(rect(60,330,960,1120),{fill:WATER,solid:true,fa:.45,line:false,paper:false}));
  const creep=P(t,one,E0("d8")-one,"lin")*120;
  for(let i=0;i<4;i++){ const [x,y]=CL[i]; if(t>sev-.4) groove([[x-creep-30,y+creep*.4-8],[x-30,y-8],[x+creep,y-8]].map(q=>[q[0],q[1]]).slice(0,3),creep>4?1:0,44); }
  CL.forEach(([x,y],i)=>Q(t,think-3,.6,()=>rock(t,x+creep,y,.6,{...R,mc:.7,hap:t>sev&&t<only?1:0,eo:t>only&&t<far?.6:1,ex:.6},{seed:i+2})));
  G(t,think+.2,1.6,()=>ice(SHEET.map(q=>[q[0]+creep,q[1]]),{a:.36,w:9}));
  if(t<one) { card(t,T("d4","size")-.2,.6,"how big?",540,220,130,C.blue); if(t>tens-.3) { G(t,tens-.3,.8,()=>{ arrow(line([540,1420],[130,1420]),{w:11,c:C.coral,h:40}); arrow(line([540,1420],[960,1420]),{w:11,c:C.coral,h:40}); }); card(t,tens,.7,"tens of meters",540,1590,120,C.coral); } }
  else if(t<S0("d7")) card(t,sev-.3,.6,"one sheet, several rocks",540,220,92,C.blue);
  else if(t<far-.3) { card(t,only,.6,"just a few meters",540,220,100,C.teal); card(t,mpm+.1,.6,"per minute",540,400,110,C.teal);
    const q=P(t,only,.5,"back"); at(830,1620,{s:q},()=>{ shape(ell(0,0,150),{fill:"#ffffff",w:10}); for(let i=0;i<12;i++){const a=i*Math.PI/6; ink(line([Math.cos(a)*120,Math.sin(a)*120],[Math.cos(a)*136,Math.sin(a)*136]),{w:6});} const a=(t-only)*Math.PI*2/6; ink(line([0,0],[Math.sin(a)*105,-Math.cos(a)*105]),{w:11,c:C.coral}); }); }
  else { card(t,far,.6,"from far away...",540,220,100); const m=keys(t,[[0,{...M0,ex:1,ey:-1,turn:.6}],[far+.4,{rx:66,ry:-290,rh:"open",rb:1,eo:.55,ba:-.6,mc:0}],[bar,{eo:.35,mc:-.5,ba:.7,lean:.3}]]);
    G(t,far-.2,.9,()=>{ maya(t,{...m,x:200,y:1700,s:.78},{legs:120}); hat(200,1700-.78*372,.7,.05); }); if(t>bar) card(t,bar,.6,"is it even moving?",650,1640,76,C.coral); }
  tag();
}

/* 8 — the evidence */
const FIELD=Array.from({length:64},(_,i)=>[110+(i%8)*123+(hash(i*3)-.5)*56, 640+Math.floor(i/8)*128+(hash(i*7)-.5)*50]);
function evidence(t) {
  const dec=T("e1","december"), doc=T("e1","documented"), sixty=T("e1","sixty"), ph=T("e2","photos"), gps=T("e2","g"), see=T("e3","see"), ice_=T("e3","ice"), ex=S0("e4"), copies=T("e4","copies"), shift=T("e5","shifts"), turn=T("e5","turn"), near=T("e6","nearby"), stay=T("e6","stay"), past=T("e6","slides");
  Q(t,S0("e1")-.9,.9,()=>ground(34,1886));
  if(t<S0("e2")-.3) {
    const q=P(t,dec-.3,.5,"back"); at(540,310,{s:q},()=>{ shape(rect(-260,-190,520,370),{fill:"#ffffff",w:9}); shape(rect(-260,-190,520,100),{fill:C.coral,solid:true,w:9}); text("DEC. 2013",0,-118,70,{c:"#ffffff",w:8}); write(t,dec,.6,"20",0,135,240,{w:24}); });
    const n=Math.round(P(t,doc,sixty-doc+.6,"io")*63);
    FIELD.slice(0,n).forEach(([x,y],i)=>{ groove([[x-62,y+4],[x-30,y-16],[x-6,y-14]],1,18,{lw:3}); rock(t,x,y,.28,{},{noface:true,seed:i}); });
    if(t>sixty-.2) card(t,sixty-.1,.6,"60+ ROCKS",540,1760,160,C.coral);
  } else if(t<ex-.5) {
    const snap=(x,y,r,k,a)=>{ const q=P(t,a,.45,"back"); if(q>0) at(x,y,{s:q,r},()=>{ shape(rect(-205,-170,410,380),{fill:"#ffffff",w:8}); shape(rect(-180,-145,360,260),{fill:MUD,solid:true,w:5}); groove([[-150,60],[-80,20],[-40+k*20,0]],1,34); rock(t,10+k*46,20,.42,{...R,mc:.8},{seed:k}); ice([[-176+k*46,-60],[-60+k*46,-80],[-40+k*46,40],[-170+k*46,60]],{a:.55,w:4}); text(["10:00","10:01","10:02"][k]||"",0,180,56,{w:5}); }); };
    if(t<see-.2) { snap(290,640,-.08,0,ph-.2); snap(780,700,.07,1,ph+.2); snap(520,1080,-.02,2,ph+.6);
      G(t,gps-.2,.8,()=>satellite(820,1400,1.05,-.2)); G(t,gps+.2,1.0,()=>ink(sp([[120,1640],[280,1520],[400,1600],[560,1430],[760,1540]]),{w:11,c:C.coral,dash:1})); if(t>gps+1) pin(760,1545,.8);
      card(t,ph,.5,"photos",300,300,104,C.blue); card(t,gps,.5,"+ GPS",780,300,104,C.coral); }
    else { const mv=P(t,see,E0("e3")-see+.6,"io")*330, x=300+mv; groove([[300,1000],[420,1004],[630,1000]],mv/330,88);
      G(t,see-.1,.5,()=>rock(t,x,1040,1.3,{...R,hap:1,mo:.6,mc:1,ex:.5})); ice([[x-470,800],[x-120,770],[x-112,1180],[x-460,1210]],{a:.55,w:8});
      card(t,see,.6,"rocks sliding",540,340,112,C.coral); card(t,ice_-.2,.6,"WHILE the ice moved",540,520,92,"#2f7fbf");
      for(const sx of [-1,1]) for(const sy of [-1,1]) ink(line([540+sx*480,1000+sy*260],[540+sx*480,1000+sy*350],[540+sx*380,1000+sy*350]),{w:14}); if(Math.floor(t*2.5)%2) shape(ell(130,720,24),{fill:C.coral,solid:true}); }
  } else {
    /* one sheet, three rocks turn together, one stays */
    const paths=[[[120,1420],[170,1190],[230,1010],[420,900],[560,780]],[[340,1560],[390,1330],[450,1150],[640,1040],[780,920]],[[560,1690],[610,1470],[670,1290],[860,1180],[990,1060]]];
    const k=.5*P(t,ex,copies-ex+.5,"io")+.5*P(t,shift,E0("e5")-shift+.3,"io")+.0;
    paths.forEach(p=>groove(p,k,70));
    paths.forEach((p,i)=>{ if(k>0){ const q=on(p,k); Q(t,ex-.4,.6,()=>rock(t,q[0],q[1]+30,.55,{...R,hap:t>turn?1:0,mo:k<1?.5:0,mc:.9,ey:-.6},{seed:i+1})); } });
    Q(t,ex-.3,.8,()=>rock(t,870,1500,.6,keys(t,[[0,{...R,ex:-.9,ey:-.3,mc:.2}],[stay,{eo:.6,mc:-.5,ba:.7}],[past,{eo:1.3,mo:.5,ba:.5,ex:-1,ey:-1}]]),{seed:8,c:"#c2735a"}));
    if(t>ex) { const q=paths.map(p=>on(p,k)); ice([[q[0][0]-200,q[0][1]-70],[q[1][0],q[1][1]-240],[q[2][0]-20,q[2][1]-90],[q[2][0]-190,q[2][1]+60],[q[0][0]-90,q[0][1]+150]],{a:.32,w:6}); }
    if(t<S0("e5")) card(t,copies-.3,.6,"copycat trails",540,280,112,C.blue);
    else if(t<S0("e6")) card(t,shift,.6,"sheet turns, rocks turn",540,280,92,"#2f7fbf");
    else { card(t,stay-.2,.5,"one stays put...",540,280,100,"#a4502f"); G(t,near,.4,()=>ink(ell(870,1452,125,100),{w:11,c:C.coral})); if(t>past) card(t,past,.5,"another slides past",540,450,80,C.coral); }
  }
  tag();
}

/* 9 — published, then back to the dry trail */
function payoff(t) {
  const team=S0("f1"), pub=T("f1","published"), yr=T("f1","twenty"), way=T("f2","way"), old=T("f2","older"), each=T("f2","each"), im=S0("f3"), melt=T("f3","melts"), rec=T("f3","recedes"), dry=T("f4","dry"), rk=T("f4","rock"), gr=T("f4","groove"), th=S0("f5"), gl=T("f5","ground"), aw=S0("f6"), st=S0("f7");
  if(t<im-.8) {
    Q(t,team-.9,.9,()=>ground(1100,1886,{persp:true}));
    G(t,team-.6,1.0,()=>{ keeper(t,{...M0,x:260,y:1560,s:1.0,mc:1,hap:t>pub?1:0,mo:t>pub?.4:0},{legs:130}); maya(t,{...M0,x:820,y:1560,s:1.0,mc:1,hap:t>pub?1:0},{legs:125}); hat(820,1560-372,.9); });
    if(t<S0("f2")-.2) { const q=P(t,pub-.3,.5,"back"); at(540,620,{s:q,r:-.04},()=>{ shape(rect(-270,-360,540,700),{fill:"#ffffff",w:9}); text("SLIDING ROCKS",0,-240,66,{w:7}); for(let i=0;i<7;i++) ink(line([-200,-150+i*55],[200-(i%3)*60,-150+i*55]),{w:6,c:"#9aa0aa"}); write(t,yr,.8,"2014",0,290,170,{c:C.coral,w:17}); }); }
    else { card(t,way-.3,.6,"one way they move",540,300,96,C.teal); G(t,way+.4,.35,()=>ink(line([450,400],[520,470],[660,350]),{w:20,c:C.teal}));
      if(t>old-.3) { card(t,old,.6,"each older trail?",540,720,92,C.coral); G(t,each-.1,.5,()=>text("?",540,1060,330,{c:C.coral,w:30})); } }
    tag(); return; }
  /* the pool drains back to the opening frame */
  playa(t,im-.8,1); const water=1-P(t,rec-.6,2.4,"io"), sheet=1-P(t,melt-.1,1.3,"io");
  rock(t,470,1400,1.55,keys(t,[[0,{...R,mc:.6,eo:1}],[melt,{ex:-1,ey:-.4,mo:.35,eo:1.2}],[dry,{mo:0,ex:0,ey:0,eo:1}],[th,{ey:.8,mc:.1}],[aw,{ex:.9,ey:-.9,mc:-.2,ba:.6}],[st+.4,{ex:0,ey:0,ba:0,hap:1,mc:1}]]));
  if(water>.02) shape(sp([[60,700],[540,660],[1030,720],[1040,1420],[780,1500],[470,1540],[160,1480],[40,1300]],true),{fill:WATER,solid:true,paper:false,line:false,fa:.55*water});
  if(sheet>.02) fade(sheet,()=>{ const s=.4+.6*sheet; at(250,1150,{s},()=>ice([[-170,-130],[150,-150],[190,80],[-140,120]],{a:.6})); at(820,930,{s},()=>ice([[-140,-80],[130,-110],[150,90],[-120,110]],{a:.6})); });
  if(t<th-.3) { if(t>im) card(t,melt-.3,.6,"the ice melts...",540,270,100,"#2f7fbf"); card(t,dry,.6,"just dry mud",540,1620,84,"#8a5a1e"); card(t,gr,.6,"and a long groove",540,1760,84,"#8a5a1e"); }
  else if(t<aw) { card(t,gl-1.4,.7,"the pusher was",540,270,100); card(t,gl-.4,.6,"right here",540,440,116,C.blue); G(t,gl,.6,()=>ink(sp([[120,1180],[300,1090],[640,1150],[900,1080]]),{w:9,c:"#3f86c4",dash:1})); }
  else { card(t,aw,.5,"it melted away.",540,270,112,"#2f7fbf"); if(t>st-.1) card(t,st,.6,"the trail stayed.",540,470,124,C.coral); }
  tag();
}

function cta(t) {
  const a=S0("f8"), wt=T("f8","wait"), wh=T("f8","what"), fa=T("f8","facts"), im=T("f8","impossible");
  write(t,a-.05,.4,"follow",540,240,100,{w:8.5}); write(t,wt-.05,1.1,"WAIT RG...",540,440,200,{w:16});
  write(t,wh-.4,.55,"WHAT?!",540,690,226,{c:C.coral,w:23}); write(t,fa,.6,"FACTS",540,900,190,{c:C.blue,w:17}); G(t,fa+.6,.35,()=>ink(sp([[270,945],[500,928],[800,948]]),{w:17,c:C.yellow}));
  const sh={eo:1.4,mo:1,mc:.2,bl:1.4,br:1.4,lx:-130,ly:-262,rx:130,ry:-262,lb:-1,rb:1,lh:"open",rh:"open"};
  const m=keys(t,[[0,{...M0,mc:.7,ey:-.8}],[wh,sh,.25],[im,{hap:1,mo:.7}]]);
  G(t,a-.5,1.1,()=>{ maya(t,{...m,x:215,y:1540-hop(t,wh,.45,80)-hop(t,im,.45,70),s:.95},{legs:125}); hat(215,1540-hop(t,wh,.45,80)-hop(t,im,.45,70)-.95*372,.86); });
  G(t,a-.1,1.1,()=>rock(t,720,1650-hop(t,wh+.1,.5,150)-hop(t,im+.1,.5,120),1.5,keys(t,[[0,{...R,mc:.8}],[wh,{eo:1.4,mo:.8,bl:1.4,br:1.4}],[im,{hap:1,mo:.7,mc:1}]])));
  if(t>wh) for(const [x,y,c,d] of [[110,820,C.yellow,0],[975,800,C.teal,.12],[930,1010,C.violet,.24],[140,1010,C.coral,.3]]) G(t,wh+d,.4,()=>burst(x,y,26,62,8,{a0:d*3,c,w:8}),{nopen:true});
}

/* still: the thumbnail from the brief */
window.thumbnail=(t=5)=>{ mountains(9,0); ground(628,1886,{persp:true}); groove(TR,1,210,{taper:true,lw:9}); rock(1,470,1420,1.95,{...R,eo:1.35,mo:.65,mc:.4,bl:1.4,br:1.4,ex:.6,ey:-.8},{c:"#5d526b"});
  shape(rect(70,70,940,450),{fill:"#ffffff",w:12,solid:true}); text("THIS ROCK",540,250,170,{w:21}); text("MOVED",540,455,235,{c:C.coral,w:30}); CAST.arrow(sp([[950,620],[1000,860],[800,1070]]),{w:20,c:C.coral,h:64}); };

window.SCENES=[ {id:"open",t0:0,fn:open}, {id:"twins",t0:S0("a3")-.55,tr:"pan",d:.55,fn:twins}, {id:"theories",t0:S0("b1")-.9,tr:"erase",d:.6,fn:theories}, {id:"setup",t0:S0("c1")-.9,tr:"pan",d:.55,fn:setup},
  {id:"freeze",t0:S0("c3")-.85,tr:"erase",d:.6,fn:freeze}, {id:"push",t0:S0("d1")-.75,tr:"erase",d:.6,fn:push}, {id:"scale",t0:S0("d4")-.8,tr:"pan",d:.55,fn:scale}, {id:"evidence",t0:S0("e1")-.95,tr:"erase",d:.65,fn:evidence},
  {id:"payoff",t0:S0("f1")-1.1,tr:"erase",d:.65,fn:payoff}, {id:"cta",t0:S0("f8")-.75,tr:"erase",d:.6,fn:cta} ];
})();
