/* Six shots, 1080x1920, about two minutes. T(line, word) is when the narrator says that word, so drawings follow the voice. */
(() => {
const { C, INK, clamp, lerp, ease, P, keys, at, line, poly, rect, sp, ell, ink, shape, tube, group, fade, text, hash } = WB;
const { burst, arrow } = CAST;
const { chunk, crouch, man, vulture, farmBg, house, fence, tree, cauldron, jar, microscope, tissue, newspaper, KY, SKY } = FARM;
window.DURATION = 127;
const T=(id,w,n=0)=>{ const h=WORDS[id].filter(([k])=>k.toLowerCase().replace(/[^a-z0-9'-]/g,"").startsWith(w)); if(!h[n]) throw Error("no word "+id+" "+w); return h[n][1]; };
const S0=id=>LINES[id][0], E0=id=>LINES[id][1];
const G=(t,t0,d,fn,o)=>group(P(t,t0,d,"io"),fn,o), Q=(t,t0,d,fn)=>group(P(t,t0,d,"io"),fn,{nopen:true});
const fit=(s,x,z,m=62)=>x>100?Math.min(z, z*2*Math.min(x-m,1080-m-x)/WB.tw(s,z)):z;
const write=(t,t0,d,s,x,y,z,o={})=>group(P(t,t0,d),()=>text(s,x,y,fit(s,x,z),o));
/* lettering with a paper halo */
const card=(t,t0,d,s,x,y,z,col=INK,fill="#ffffff")=>{ const Z=fit(s,x,z,100), w=WB.tw(s,Z)/2+34; if(t<t0-.15) return; at(x,y,{s:ease.back(P(t,t0-.15,.3))},()=>shape(sp([[-w,-Z*.92],[0,-Z],[w,-Z*.9],[w+8,-Z*.3],[w,Z*.36],[0,Z*.44],[-w,Z*.34],[-w-8,-Z*.3]],true),{fill,w:5,solid:true})); write(t,t0,d,s,x,y,Z,{c:col,w:Z/11}); };
const tag=(s="illustration")=>{ shape(rect(430,46,220,44),{fill:"#ffffff",w:3,solid:true,still:true}); text(s,540,78,32,{c:"#5f6672",w:3}); };
const hop=(t,t0,d,h)=>{ const u=(t-t0)/d; return u>0&&u<1?Math.sin(u*Math.PI)*h:0; };
const R={ex:0,ey:0,eo:1,hap:0,bl:0,br:0,ba:0,mc:.5,mo:0,tilt:0,sq:0,turn:0};
const M0={...R,lx:-104,ly:-24,rx:104,ry:-24,hy:0,lean:0,step:0,lb:1,rb:-1,lh:"fist",rh:"fist"};
const UP={ey:-1,eo:1.3,mo:.5,bl:1.2,br:1.2,mc:-.1};
/* a piece that falls from y0 at time a and rests at (x,y) */
const drop=(t,a,x,y,s,seed,d=1.1,y0=-80)=>{ if(t<a) return; const u=clamp((t-a)/d), yy=lerp(y0,y,u*u), r=u<1?t*4+seed:hash(seed)*.6-.3, sq=u>=1?1-.25*Math.max(0,1-(t-a-d)*5):1; at(x+(u<1?Math.sin(t*3+seed)*14:0),yy,{sy:sq},()=>chunk(0,0,s,r,seed)); };
const sun=(x,y,r,t)=>{ shape(ell(x,y,r),{fill:C.yellow}); burst(x,y,r*1.35,r*1.8,10,{a0:t*.3,c:"#ffab2e",w:7}); };
const cloudless=(t,y=250)=>{ sun(850,y,90,t); };
const check=(t,a,x,y,s=1,col=C.teal)=>G(t,a,.3,()=>at(x,y,{s},()=>ink(line([-50,0],[-14,40],[56,-46]),{w:20,c:col})));
const cross=(t,a,x,y,s=1)=>G(t,a,.3,()=>at(x,y,{s},()=>{ ink(line([-42,-42],[42,42]),{w:20,c:C.coral}); ink(line([42,-42],[-42,42]),{w:20,c:C.coral}); }));
const LAND=[[190,1520],[880,1560],[330,1700],[760,1450],[560,1760],[950,1710],[130,1660]];

/* 1 — it started raining meat */
function open(t) {
  const rain=T("a1","raining"), meat=T("a1","meat"), clear=S0("a2"), pc=S0("a3"), two=T("a3","two"), taste=T("a3","tasted"), one=S0("a4"), best=S0("a5"), fly=T("a5","flying");
  if(t>=one-.25&&t<best-.15) { /* the jar, first as a silhouette */
    const q=P(t,one-.25,.3,"back"), lit=t>T("a4","preserved")-.35; shape(rect(36,36,1008,1850),{fill:lit?"#fff1c9":"#3a3550",solid:true,line:false});
    at(540,1240,{s:q},()=>jar(0,0,2.1,lit?{}:{sil:"#14121f"})); card(t,one+.2,.6,"one piece...",540,330,112); if(lit) card(t,T("a4","preserved")-.3,.6,"STILL PRESERVED",540,1500,108,C.coral); tag(); return; }
  if(t>=best-.15) { farmBg({g:1500}); cloudless(t,330); house(250,1500,.8); tree(930,1500,1.1);
    crouch(t,{...M0,...UP,x:600,y:1550,s:1.0,lx:-150,ly:-170,lh:"open",lb:-1});
    card(t,best+.1,.6,"the best part?",470,200,104,C.blue); G(t,fly-.6,.7,()=>text("?",420,900,520,{c:INK,w:44})); card(t,fly-.3,.6,"what was up there?",540,1080,96,C.coral); tag(); return; }
  /* camera tilts up to the sky and back */
  const tilt=P(t,clear-.3,.6,"io")*(1-P(t,pc-.25,.55,"io"));
  at(0,tilt*1000,()=>{ farmBg({top:-1000,g:1180}); cloudless(t,lerp(250,-640,P(t,clear-.3,.2))); house(250,1185,1.05); tree(940,1190,1.25); fence(1340,60,1020);
    const two_=P(t,two-.45,.55,"out");
    const w=keys(t,[[0,{...R,...UP}],[rain,{mo:.75,eo:1.35}],[pc,{ey:-.6,ex:-.5,turn:-.3}],[two,{ex:.9,ey:0,turn:.6,mo:0,mc:-.4,ba:.5,eo:1}],[taste,{mc:-.7,ba:.8,br:1.4}]]);
    crouch(t,{...M0,...w,x:two_>0?lerp(440,250,two_):440,y:1500-hop(t,meat,.4,40),s:1.12,lx:-140,ly:-150-hop(t,meat,.4,60),lh:"open",lb:-1,rx:140,ry:-150-hop(t,meat,.4,60),rh:"open",rb:1});
    [0,1,2,3,4,5,6].forEach(i=>drop(t,pc-.2+i*.28,LAND[i][0],LAND[i][1],.9,i+2,1.0,200));
    if(two_>0) { const bite=P(t,taste-.3,.45,"io"), chew=t>taste+.2?Math.abs(Math.sin(t*11))*.35:0;
      const a=keys(t,[[0,{...R,mc:.2}],[taste-.3,{ey:.6,mo:.4}],[taste+.2,{mo:0,ey:-1,mc:.1,br:1,bl:0}]]);
      const hx=lerp(-110,-26,bite), hy=lerp(-30,-222,bite);
      man(t,{...M0,...a,mo:t>taste+.2?chew:a.mo,x:lerp(1200,640,two_),y:1530,s:1.02,lx:hx,ly:hy,lb:-1},{shirt:"#3fa796",seed:8});
      chunk(lerp(1200,640,two_)+(hx-14)*1.02,1530+(hy-14)*1.02,.75,.3,3);
      man(t,{...M0,...R,x:lerp(1400,890,two_),y:1560,s:.96,mc:t>taste+.5?.2:0,hap:0,eo:t>taste+.5?.14:1,turn:-.6,rx:66,ry:-214,rb:1},{shirt:"#c2735a",beard:true,hat:"#8a7a66",seed:11}); }
  });
  if(t<clear-.35) { if(t<rain-.2) card(t,1.45,.6,"Kentucky, 1876",540,330,110); else { card(t,rain,.5,"it started raining...",540,260,92); card(t,meat-.15,.35,"MEAT?!",540,520,230,C.coral); } }
  else if(t<pc-.15) card(t,clear+.1,.5,"a clear sky.",540,900,130,C.blue);
  else if(t>two-.3) card(t,taste-.4,.6,"two men TASTED them",540,300,96,C.coral);
  /* the opening piece drops right past the lens */
  if(t<1.35) { const u=t/1.35; chunk(700-u*130,lerp(380,2150,u*u),lerp(3.4,6,u),t*3,5); }
  tag();
}

/* 2 — Bath County, the paper, the yard */
function account(t) {
  const bath=T("b1","bath"), acc=S0("b2"), nyt=T("b2","york"), mrs=T("b2","mrs"), soap=T("b2","soap"), pcs=T("b2","pieces"), nx=S0("b3"), said=T("b3","said"), stuck=T("b3","stuck"), gr=T("b3","scattered"), men=S0("b4"), mut=T("b4","mutton"), ven=T("b4","venison"), sum=S0("b5"), pap=T("b5","papers"), tas=T("b5","taste"), no=T("b5","no"), where=T("b5","where");
  if(t<nyt-1.5) {
    card(t,S0("b1")-.3,.6,"March 3, 1876",540,330,128,C.coral);
    G(t,S0("b1")-.8,1.0,()=>at(60,640,()=>shape(poly(...KY),{fill:"#cfe8a8",w:8}))); card(t,S0("b1")+.1,.6,"Kentucky",540,1200,120);
    const q=P(t,bath-.25,.4,"back"); if(q>0) at(750,815,{s:q},()=>{ shape(ell(0,0,26),{fill:C.coral,w:5}); shape(sp([[0,0],[-52,-90],[-42,-138],[0,-156],[42,-138],[52,-90]],true),{fill:C.coral,w:6}); shape(ell(0,-104,22),{fill:"#ffffff"}); });
    card(t,bath,.6,"Bath County",660,1420,110,C.blue); if(t>bath+.2) G(t,bath+.2,.4,()=>arrow(sp([[860,1310],[900,1060],[800,880]]),{w:10,h:34}));
  } else if(t<mrs-.3) {
    shape(rect(36,36,1008,1850),{fill:"#c9a477",solid:true,line:false}); for(let i=1;i<9;i++) ink(line([36,i*220],[1044,i*220+10]),{w:4,c:"#a98457",still:true});
    const q=P(t,nyt-1.5,.45,"back"); newspaper(540,860,lerp(.6,1.08,q),lerp(-.25,-.035,q));
    card(t,T("b2","picked")-.2,.6,"picked up by",540,1490,84); card(t,nyt-.6,.7,"The New York Times",540,1660,100,C.blue);
  } else if(t<nx-.3) {
    farmBg({g:1100}); cloudless(t,300); house(820,1105,.9); tree(150,1110,1.1); fence(1210);
    const stir=t<pcs?t*4:pcs*4, a=keys(t,[[0,{...R,mc:.8,ex:.8,ey:.6,turn:.4}],[pcs,{...UP,turn:0,ex:0},.3]]);
    const sh=t>pcs+.1;
    crouch(t,{...M0,...a,x:400,y:1420,s:1.15,rx:sh?150:170+Math.cos(stir)*28,ry:sh?-180:-84+Math.sin(stir)*14,rh:sh?"open":"fist",rb:1,lx:sh?-150:-104,ly:sh?-180:-24,lh:sh?"open":"fist",lb:-1});
    if(!sh) { const hx=400+(170+Math.cos(stir)*28)*1.15, hy=1420+(-84+Math.sin(stir)*14)*1.15; tube(line([hx-26,hy-40],[720,1500]),11,11,{fill:"#b07c4f",w:5}); }
    cauldron(720,1620,1.25,t);
    [[180,1560],[930,1470],[520,1790],[900,1800],[140,1750],[620,1320]].forEach(([x,y],i)=>drop(t,pcs-.15+i*.17,x,y,.9,i+9,.9,120));
    card(t,mrs,.6,"Mrs. Crouch",540,250,128); card(t,soap-.4,.5,"making soap",540,430,96,C.teal); if(t>pcs+.6) card(t,pcs+.6,.4,"...then this",540,600,92,C.coral);
  } else if(t<men-.3) {
    farmBg({g:1060}); cloudless(t,300); house(230,1065,.85); tree(930,1065,1.0); fence(1420);
    const come=P(t,nx-.25,1.0,"out");
    const a=keys(t,[[0,{...R,mc:.5,turn:.5,ex:.8}],[said,{mo:.45,eo:1.2}],[stuck,{mo:0,ex:.9,ey:.5,turn:.8,br:1,bl:1}],[gr,{ex:.3,ey:1}]]);
    man(t,{...M0,...a,x:lerp(-150,260,come),y:1640,s:1.05,step:come<1?Math.sin(t*9):0,rx:t>said?190:104,ry:t>said?-170:-24,rh:t>said?"point":"fist",rb:t>said?1:-1},{shirt:"#e0a03c",hat:"#6b7686",seed:13});
    [[420,1326],[612,1384],[800,1322],[962,1378]].forEach(([x,y],i)=>{ const q=P(t,stuck-.3+i*.14,.3,"back"); if(q>0) chunk(x,y,.85*q,hash(i)-.5,i+20); });
    [[560,1580],[760,1680],[920,1560],[640,1790],[860,1810],[480,1700]].forEach(([x,y],i)=>{ const q=P(t,gr-.3+i*.1,.3,"back"); if(q>0) chunk(x,y,.9*q,hash(i+3)-.5,i+30); });
    card(t,T("b3","next")-.3,.6,"the next day...",540,300,110,C.blue); card(t,stuck,.5,"on the fences",640,520,100,C.coral); card(t,gr,.5,"on the ground",640,700,100,C.coral);
  } else if(t<sum-.3) {
    farmBg({g:1300}); fence(1330);
    const a=keys(t,[[0,{...R,mc:.2}],[mut-.3,{ey:-1,mo:.35,br:1}],[mut+.3,{mo:0,hap:1,mc:.9}]]), b=keys(t,[[0,{...R,mc:.1,turn:-.5,ex:-.8}],[ven-.3,{turn:0,ex:0,ey:-.8,mo:.45,br:1,bl:1}],[ven+.3,{mo:0,hap:1,mc:.9}]]);
    man(t,{...M0,...a,x:300,y:1640,s:1.3,lx:-30,ly:-212,lb:-1},{shirt:"#3fa796",seed:8}); chunk(300-52,1640-290,.9,.4,3);
    man(t,{...M0,...b,x:800,y:1680,s:1.25,rx:64,ry:-214,rb:1},{shirt:"#c2735a",beard:true,hat:"#8a7a66",seed:11});
    card(t,men,.6,"the verdict:",540,280,110);
    if(t>mut-.2) { card(t,mut,.5,"\"mutton?\"",320,620,112,C.blue); }
    if(t>ven-.2) { card(t,ven,.5,"\"venison?\"",750,840,112,C.coral); }
  } else {
    card(t,sum,.6,"so far we have...",540,260,104);
    const row=(a,y,s)=>{ if(t<a-.3) return; G(t,a-.3,.5,()=>shape(rect(80,y-130,920,250),{fill:"#ffffff",w:8})); write(t,a-.1,.7,s,470,y+24,68); };
    row(pap,600,"a story in the papers"); check(t,pap+.4,935,600,.8);
    row(tas,930,"2 confident testers"); check(t,tas+.4,935,930,.8);
    row(where,1260,"where it came from"); G(t,where+.4,.4,()=>text("?",910,1320,170,{c:C.coral,w:20}));
    G(t,sum,.8,()=>crouch(t,{...M0,...keys(t,[[0,{...R,mc:.4}],[no,{mc:-.4,ba:.8,ey:-.8,ex:-.5,tilt:.3}]]),x:540,y:1640,s:.9,rx:58,ry:-214,rb:1}));
  }
  tag();
}

/* 3 — under the microscope */
function lab(t) {
  const col=T("c1","collected"), early=S0("c2"), jelly=T("c2","jelly"), nos=T("c2","nostoc"), but=S0("c3"), scope=T("c3","microscope"), mus=T("c3","muscle"), car=T("c3","cartilage"), lun=T("c3","lung"), hard=S0("c4"), had=S0("c5"), how=T("c6","how"), diff=T("c6","different");
  shape(rect(36,36,1008,1850),{fill:"#eef6f3",solid:true,line:false});
  const bench=()=>{ shape(rect(36,1420,1008,70),{fill:"#b07c4f",solid:true}); shape(rect(36,1490,1008,396),{fill:"#d9a879",solid:true,line:false}); };
  if(t<early-.3) { bench(); G(t,S0("c1")-.7,1.0,()=>jar(380,1420,1.5)); G(t,col-.2,.8,()=>CAST.hand&&ink(ell(760,1060,150),{w:16,c:"#35508f"})); G(t,col,.4,()=>tube(line([866,1166],[990,1300]),26,30,{fill:"#7a4c2c"})); if(t>col+.4) chunk(760,1060,2.2,.2,6);
    card(t,S0("c1"),.6,"collected",540,330,130,C.blue); card(t,T("c1","examined")-.2,.6,"+ examined",540,540,130,C.teal); }
  else if(t<but-.3) { bench();
    const wob=Math.sin(t*5)*.04;
    G(t,early+.1,.9,()=>at(540,1420,{sx:1+wob,sy:1-wob},()=>{ shape(sp([[-250,0],[-270,-90],[-190,-190],[-110,-200],[-50,-290],[60,-300],[130,-210],[230,-190],[270,-80],[240,0]],true),{fill:"#a9d98a",w:8}); for(const [x,y,r] of [[-170,-90,20],[150,-110,26],[60,-240,16],[-90,-160,12]]) ink(ell(x,y,r),{w:5,c:"#5c8f45"}); at(0,-110,()=>CAST.face(t,keys(t,[[0,{...R,mc:.8}],[nos,{hap:1,mo:.6,mc:1}]]),{gap:52,s:12,eye:28,nose:false,my:56})); }));
    card(t,early+.1,.6,"early guess:",540,330,110); card(t,jelly,.6,"a jelly-like colony",540,560,94,"#3f7a2e"); card(t,T("c2","microorganisms")-.3,.6,"of microorganisms",540,720,86,"#3f7a2e"); card(t,nos,.5,"Nostoc?",540,950,180,C.coral); }
  else if(t<mus-.5) { bench(); const z=P(t,scope+.3,1.2,"io"); at(540,900,{s:1+z*.5},()=>at(-540,-900,()=>G(t,but-.3,1.1,()=>microscope(560,1420,1.9))));
    card(t,but,.6,"but under a",540,230,104); card(t,scope-.2,.7,"MICROSCOPE...",540,420,124,C.blue); }
  else if(t<hard-.2) {
    card(t,mus-.45,.45,"animal tissue:",540,230,110);
    [["muscle",mus,560],["cartilage",car,1020],["lung",lun,1480]].forEach(([k,a,y],i)=>{ if(t<a-.2) return; const x=i%2?760:320; at(x,y,{s:ease.back(P(t,a-.2,.4))},()=>tissue(k,0,0,210)); card(t,a,.45,k,i%2?270:790,y+30,100,C.coral); });
  } else if(t<how-.6) {
    bench(); G(t,hard-.4,.9,()=>at(270,1420,{s:.6},()=>{ shape(sp([[-250,0],[-270,-90],[-190,-190],[-110,-200],[-50,-290],[60,-300],[130,-210],[230,-190],[270,-80],[240,0]],true),{fill:"#a9d98a",w:9}); at(0,-110,()=>CAST.face(t,{...R,mc:-.6,ba:1},{gap:52,s:12,eye:28,nose:false,my:56})); }));
    cross(t,hard+.6,270,1300,2.6); G(t,hard-.3,1.0,()=>microscope(810,1420,.9));
    card(t,hard,.6,"harder to shrug off",540,330,100); ["muscle","cartilage","lung"].forEach((k,i)=>at(250+i*290,680,{s:P(t,had-.3+i*.12,.35,"back")},()=>{ if(t>had-.3+i*.12) tissue(k,0,0,125); })); card(t,had+.2,.6,"real tissue",540,950,110,C.teal); check(t,had+.8,925,950);
  } else {
    bench(); G(t,how-.6,.6,()=>jar(540,1420,1.45));
    card(t,how-.3,.6,"but HOW did it",540,300,112); card(t,how+.2,.5,"get there?",540,480,128,C.coral); G(t,diff-.3,.6,()=>text("?",850,1100,330,{c:C.coral,w:32})); G(t,diff,.5,()=>text("?",210,920,220,{c:C.blue,w:24}));
  }
  tag();
}

/* 4 — the vultures (one theory) */
function yard(t) { farmBg({g:1240}); house(230,1245,.9); tree(940,1245,1.1); fence(1430); }
const FALLEN=[[250,1366],[450,1388],[640,1336],[830,1386],[370,1600],[590,1680],[780,1560],[940,1700],[170,1720],[520,1800]];
function vult(t) {
  const come=S0("d1"), vv=T("d1","vultures"), d2=S0("d2"), meal=T("d2","meal"), dist=T("d2","disturbed"), d3=S0("d3"), rg=T("d3","regurgitated"), pcs=T("d3","pieces"), yd=T("d3","yard"), secs=T("d3","seconds"), d4=S0("d4"), fen=T("d4","fence"), sky=T("d4","clear"), kinds=T("d4","different"), but=S0("d5"), saw=T("d5","anyone"), do_=T("d5","vultures");
  const flap=k=>Math.sin(t*6+k*2);
  if(t<d2-.3) {
    yard(t); sun(860,250,85,t); const in_=P(t,come-.5,1.4,"out");
    [[310,640,1.1],[760,480,.8],[640,880,.95]].forEach(([x,y,s],i)=>vulture(t,x+(1-in_)*(800+i*150),y+Math.sin(t*2+i)*24,s,flap(i),{...R,mc:.6,br:t>vv?1:0},{d:-1}));
    crouch(t,{...M0,...UP,x:520,y:1620,s:.85,lx:-140,ly:-150,lh:"open",lb:-1});
    card(t,vv-.3,.7,"the VULTURES",540,240,130,C.coral);
  } else if(t<d3-.3) {
    shape(rect(36,36,1008,1850),{fill:SKY,solid:true,line:false}); sun(880,240,80,t);
    const f=keys(t,[[0,{...R,hap:1,mc:1}],[dist-.5,{hap:0,eo:1.45,mc:-.3,mo:.5,bl:1.4,br:1.4}],[dist+.25,{eo:.15,mo:.9,ba:.8}],[dist+1.0,{eo:1,mo:0,mc:-.3,ba:.9}]]);
    const jolt=t>dist-.5&&t<dist+.2?Math.sin(t*40)*10:0;
    vulture(t,430+jolt,900,2.1,flap(0)*(t>dist-.5?1.6:.7),f);
    if(t>dist+.2) for(let i=0;i<5;i++){ const u=clamp((t-dist-.2-i*.13)/1.0); if(u>0&&u<1) chunk(820+u*(60+i*24),620+u*u*1100,1.1,t*5+i,i+40); }
    if(t>dist-.5&&t<dist+.6) G(t,dist-.5,.25,()=>text("!",880,520,300,{c:C.coral,w:34}));
    card(t,d2,.6,"vultures can bring up",540,240,94); card(t,meal-.3,.6,"a recent meal",540,420,110,C.teal); card(t,dist-.2,.5,"when disturbed",540,1560,110,C.coral);
  } else if(t<but-.35) {
    yard(t); sun(870,440,75,t);
    const k=P(t,d3-.3,d4-d3+.3,"lin");
    [[0,430,.66],[1,640,.5],[2,330,.45]].forEach(([i,y,s])=>{ const x=t<d4-.3?lerp(1200+i*170,-100+i*330,k):[180,560,890][i]+Math.sin(t+i)*30; vulture(t,x,(t<d4-.3?y:[730,660,780][i])+Math.sin(t*2+i)*20,s,flap(i),{...R,mc:t<d4?-.2:.4,mo:t<d4&&t>rg?.6:0},{d:-1}); });
    FALLEN.forEach(([x,y],i)=>{ const a=rg+.1+i*.3; drop(t,a,x,y,.85,i+40,.85,520); });
    const m=keys(t,[[0,{...R,...UP}],[yd,{ex:-.8,ey:.5,mo:.3}],[d4,{ex:0,ey:-.6,mo:0,mc:.1,br:1.2,bl:0}]]);
    crouch(t,{...M0,...m,x:905,y:1590,s:.66,lx:-140,ly:-150,lh:"open",lb:-1});
    if(t<d4-.2) { card(t,T("d3","birds")-.2,.5,"birds pass over...",540,200,94); if(t>pcs-.2) card(t,pcs,.5,"pieces fall",540,880,104,C.coral); if(t>secs-.5) card(t,secs-.4,.5,"in seconds",540,1060,120,C.blue); }
    else { card(t,d4,.6,"that would explain:",540,200,92);
      if(t>fen-.4) { G(t,fen-.4,.4,()=>ink(ell(545,1362,440,92),{w:11,c:C.coral})); card(t,fen-.2,.5,"the fence",330,890,96,C.coral); check(t,fen+.2,620,890,.9); }
      if(t>sky-.3) { G(t,sky-.3,.4,()=>ink(ell(870,440,145),{w:11,c:C.coral})); card(t,sky-.1,.5,"the clear sky",420,1060,96,C.blue); check(t,sky+.3,780,1060,.9); }
      if(t>kinds-.4) { card(t,kinds-.2,.5,"mixed tissue",360,360,92,C.teal); ["muscle","cartilage","lung"].forEach((n,i)=>at(230+i*180,510,{s:P(t,kinds+i*.12,.35,"back")},()=>{ if(t>kinds+i*.12) tissue(n,0,0,72); })); check(t,kinds+.5,668,360,.7); } }
  } else {
    yard(t); sun(870,440,75,t);
    FALLEN.forEach(([x,y],i)=>chunk(x,y,.85,hash(i+40)*.6-.3,i+40));
    const q=1-P(t,but,.8,"io")*.75;
    [[250,640,.7],[640,560,.55],[860,760,.5]].forEach(([x,y,s],i)=>{ fade(q,()=>vulture(t,x,y+Math.sin(t*2+i)*18,s,flap(i),{...R},{d:-1,sil:true})); G(t,saw+i*.2,.35,()=>text("?",x,y+40,170,{c:INK,w:20})); });
    crouch(t,{...M0,...keys(t,[[0,{...R,mc:.1}],[but+.3,{ey:-1,br:1.3,bl:.2,mc:-.3}],[saw,{ey:0,mc:-.4,ba:.8,bl:.8}]]),x:540,y:1620,s:.95,rx:58,ry:-214,rb:1});
    card(t,but,.6,"BUT...",540,240,140,C.coral); card(t,T("d5","establish")-.2,.6,"no report says",540,940,96); card(t,saw,.6,"anyone SAW it happen",540,1110,96,C.coral);
  }
  tag("one theory");
}

/* 5 — the jar, then the empty sky */
function ending(t) {
  const a=S0("e1"), hold=T("e2","hold"), fell=T("e2","fell"), cant=S0("e3"), over=T("e3","overhead");
  if(t<over+1.35) {
    shape(rect(36,36,1008,1850),{fill:"#fff1c9",solid:true,line:false}); shape(rect(36,1300,1008,60),{fill:"#b07c4f",solid:true}); shape(rect(36,1360,1008,526),{fill:"#d9a879",solid:true,line:false});
    G(t,a-.9,1.1,()=>jar(540,1300,2.0));
    if(t<S0("e2")-.2) { card(t,a,.6,"yes, there's a",540,230,100); card(t,a+1.0,.7,"preserved specimen",540,420,110,C.coral); card(t,a+2.4,.6,"Kentucky Meat Shower",540,1520,94); }
    else if(t<cant-.2) { card(t,hold-.3,.6,"the jar can hold",540,250,100); card(t,fell-.4,.5,"what fell",540,430,130,C.teal); check(t,fell,880,430,1.1); }
    else { card(t,cant,.6,"it can't tell us",540,250,100); card(t,over-.5,.5,"what was overhead",540,430,108,C.coral); cross(t,over,540,1560,1.4); }
    tag();
  } else { /* match cut: the same sky as the start, empty */
    farmBg({g:1500}); sun(850,250,90,t); house(250,1500,.8); tree(930,1500,1.1); tag(); }
}

function cta(t) {
  const a=S0("f1"), wt=T("f1","wait"), wh=T("f1","what"), fa=T("f1","facts"), im=T("f1","impossible");
  write(t,a-.05,.4,"follow",540,220,100,{w:8.5}); write(t,wt-.05,1.0,"WAIT RG...",540,420,200,{w:16});
  write(t,wh-.4,.55,"WHAT?!",540,670,226,{c:C.coral,w:23}); write(t,fa,.6,"FACTS",540,880,190,{c:C.blue,w:17}); G(t,fa+.6,.35,()=>ink(sp([[270,925],[500,908],[800,928]]),{w:17,c:C.yellow}));
  const sh={eo:1.4,mo:1,mc:.2,bl:1.4,br:1.4,lx:-140,ly:-250,rx:140,ry:-250,lb:-1,rb:1,lh:"open",rh:"open"};
  const m=keys(t,[[0,{...M0,mc:.7,ey:-.8}],[wh,sh,.25],[im,{hap:1,mo:.7}]]);
  G(t,a-.5,1.0,()=>crouch(t,{...m,x:310,y:1500-hop(t,wh,.45,70)-hop(t,im,.45,60),s:1.05}));
  G(t,a-.1,1.0,()=>vulture(t,790,1400-hop(t,wh+.1,.5,120)-hop(t,im+.1,.5,90),1.05,Math.sin(t*5),keys(t,[[0,{...R,mc:.8}],[wh,{eo:1.4,mo:.8,bl:1.4,br:1.4}],[im,{hap:1,mo:.6,mc:1}]]),{d:-1}));
  if(t>wh) for(const [x,y,c,d] of [[110,800,C.yellow,0],[975,780,C.teal,.12],[960,1000,C.violet,.24],[120,1000,C.coral,.3]]) G(t,wh+d,.4,()=>burst(x,y,26,62,8,{a0:d*3,c,w:8}),{nopen:true});
}

/* still: the thumbnail from the brief — small pieces, no vultures */
window.thumbnail=()=>{ farmBg({g:1500}); sun(900,720,70,0); house(190,1505,.75); tree(960,1500,1.0);
  crouch(1,{...M0,...UP,mo:.8,x:540,y:1500,s:1.55,lx:-160,ly:-190,lh:"open",lb:-1,rx:160,ry:-190,rh:"open",rb:1});
  [[150,720,.8],[310,900,.6],[810,900,.7],[930,1150,.85],[130,1180,.9],[720,700,.55],[270,1700,.8],[860,1720,.9],[520,640,.5]].forEach(([x,y,s],i)=>{ chunk(x,y,s,i*1.3,i+50); if(y<1500) for(const q of [-18,18]) ink(line([x+q,y-s*90],[x+q,y-s*50]),{w:6,c:"#5f8fbf"}); });
  shape(rect(70,80,940,500),{fill:"#ffffff",w:12,solid:true}); text("IT RAINED",540,285,190,{w:23}); text("MEAT?!",540,525,260,{c:C.coral,w:34}); };

window.SCENES=[ {id:"open",t0:0,fn:open}, {id:"account",t0:S0("b1")-.9,tr:"erase",d:.6,fn:account}, {id:"lab",t0:S0("c1")-.85,tr:"pan",d:.55,fn:lab},
  {id:"vult",t0:S0("d1")-.75,tr:"erase",d:.6,fn:vult}, {id:"ending",t0:S0("e1")-1.1,tr:"erase",d:.65,fn:ending}, {id:"cta",t0:S0("f1")-.75,tr:"erase",d:.6,fn:cta} ];
})();
