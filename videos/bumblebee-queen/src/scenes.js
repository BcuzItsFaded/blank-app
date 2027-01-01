/* Seven shots, 1080x1920, about three minutes. T(line, word) is when the narrator says that word, so drawings follow the voice. */
(() => {
const { C, INK, clamp, lerp, ease, P, keys, at, line, poly, rect, sp, ell, ink, shape, tube, group, fade, text, hash } = WB;
const { burst, arrow } = CAST;
const { pool, bee, mini, water, wave, bubbles, vial, calendar, meter, o2, flower, cloud, rain, snow, soil, chamber, YEL } = BEE;
window.DURATION = 182.3;
const T=(id,w,n=0)=>{ const h=WORDS[id].filter(([k])=>k.toLowerCase().replace(/[^a-z0-9'-]/g,"").startsWith(w)); if(!h[n]) throw Error("no word "+id+" "+w); return h[n][1]; };
const S0=id=>LINES[id][0], E0=id=>LINES[id][1];
const G=(t,t0,d,fn,o)=>group(P(t,t0,d,"io"),fn,o);
const fit=(s,x,z,m=62)=>x>100?Math.min(z, z*2*Math.min(x-m,1080-m-x)/WB.tw(s,z)):z;
const write=(t,t0,d,s,x,y,z,o={})=>group(P(t,t0,d),()=>text(s,x,y,fit(s,x,z),o));
/* lettering with a paper halo */
const card=(t,t0,d,s,x,y,z,col=INK,fill="#ffffff")=>{ const Z=fit(s,x,z,100), w=WB.tw(s,Z)/2+34; if(t<t0-.15) return; at(x,y,{s:ease.back(P(t,t0-.15,.3))},()=>shape(sp([[-w,-Z*.92],[0,-Z],[w,-Z*.9],[w+8,-Z*.3],[w,Z*.36],[0,Z*.44],[-w,Z*.34],[-w-8,-Z*.3]],true),{fill,w:5,solid:true})); write(t,t0,d,s,x,y,Z,{c:col,w:Z/11}); };
const pop=(t,a,x,y,fn,d=.4)=>{ if(t>=a) at(x,y,{s:ease.back(P(t,a,d))},fn); };
const tag=(s="illustration")=>{ shape(rect(430,46,220,44),{fill:"#ffffff",w:3,solid:true,still:true}); text(s,540,78,32,{c:"#5f6672",w:3}); };
const check=(t,a,x,y,s=1,col=C.teal)=>G(t,a,.3,()=>at(x,y,{s},()=>ink(line([-50,0],[-14,40],[56,-46]),{w:20,c:col})));
const lab=()=>{ shape(rect(36,36,1008,1850),{fill:"#eef5f8",solid:true,line:false}); shape(rect(36,1580,1008,60),{fill:"#b07c4f",solid:true}); shape(rect(36,1640,1008,246),{fill:"#d9a879",solid:true,line:false}); };
const SLEEP={eo:.08,mc:.5,stand:0,wing:0};
const zzz=(t,x,y)=>{ for(let i=0;i<3;i++){ const u=(t*.45+i/3)%1; fade(Math.sin(u*Math.PI),()=>text("z",x+u*90+i*8,y-u*170,60+u*56,{c:"#5b6bb5",w:8})); } };

/* 1 — the accident */
function accident(t) {
  const filled=T("a1","filled"), inside=T("a1","inside"), drained=T("a2","drained"), alive=T("a2","alive"), again=S0("a3"), ridic=T("a3","ridiculous"), fished=T("a3","fished"), pool=T("a3","pool"), could=S0("a4"), week=T("a4","week"), some=S0("a5"), first=S0("a6"), before=T("a6","before");
  lab();
  if(t<ridic-.4) {
    const level=keys(t,[[0,{v:.3}],[.1,{v:.94},2.6],[drained,{v:0},1.3]]).v;
    const m=keys(t,[[0,{eo:1.3,mc:-.2,mo:.4,br:1,bl:1,ey:1,stand:1,hap:0,wave:0}],[filled+.4,{...SLEEP,mo:0,br:0,bl:0,ey:0}],[alive-.25,{eo:1.25,mo:.6,mc:1,stand:1,br:1,bl:1},.3],[alive+.5,{mo:.3}]]);
    vial(540,1580,640,1060,level,t,()=>bee(t,505,1330+(level>.5?Math.sin(t*2)*6:0),1.05,{...m,wave:t>alive?1:0}));
    if(level>.5) bubbles(640,1420,620,t,6);
    if(t<drained-.1) { card(t,.35,.6,"a lab accident...",540,240,108); if(t>filled) card(t,filled+.2,.6,"water filled it",540,420,104,"#2f7fc4"); }
    else if(t<again-.1) { card(t,drained,.5,"drained...",540,240,108); if(t>alive-.2) card(t,alive-.1,.35,"ALIVE!",540,440,190,C.coral); }
    else card(t,again+.2,.7,"a new experiment",540,300,110,C.teal);
  } else if(t<could-.25) {
    /* the swimming pool everyone knows */
    shape(rect(36,36,1008,1850),{fill:"#d9f0ff",solid:true,line:false}); shape(rect(36,1500,1008,386),{fill:"#e8d3ac",solid:true,line:false}); ink(line([36,1500],[1044,1500]),{w:9});
    const lift=P(t,fished-.2,1.0,"io");
    const bx=470+Math.sin(t*9)*(1-lift)*20+lift*90, by=1130-lift*260;
    water(36,1044,1150,1495,t,{a:.55,amp:16});
    bee(t,bx,by+Math.sin(t*12)*8*(1-lift),.72,{eo:lift>.6?1:1.35,mo:.5,mc:lift>.6?.8:-.5,br:1,bl:1,ba:lift>.6?0:1,wing:lift<.5?Math.abs(Math.sin(t*9)):0,hap:lift>.9?1:0});
    tube(line([bx+60,by+90],[1080,by+420]),20,26,{fill:"#b07c4f"}); ink(ell(bx-10,by+74,190,44),{w:14,c:"#5a6070"}); ink(sp([[bx-196,by+78],[bx-90,by+190],[bx+60,by+196],[bx+178,by+80]]),{w:6,c:"#8b95a5"});
    if(lift<.5) for(const [x,y] of [[300,1160],[650,1170],[410,1190]]) ink(ell(x+Math.sin(t*5+x)*8,y,50,14),{w:6,c:"#ffffff"});
    card(t,ridic-.2,.6,"sounds ridiculous...",540,260,100); if(t>fished-.3) card(t,fished-.2,.7,"ever rescued a bee",540,440,96,C.blue); if(t>pool-.4) card(t,pool-.3,.5,"from a pool?",540,600,96,C.blue);
  } else if(t<some-.1) {
    const n=Math.floor(clamp((t-could-.4)/(week-could+.4))*7+(t>week?1:0));
    vial(540,1580,520,620,.95,t,()=>bee(t,505,1420,.85,{eo:.9,mc:-.1,br:1,bl:.3,ey:-.8,stand:0}));
    pop(t,could-.1,540,640,()=>calendar(0,0,Math.min(7,n),{s:1.05}));
    card(t,could+.1,.6,"underwater...",540,240,110,"#2f7fc4"); if(t>week-.4) card(t,week-.3,.6,"for a WEEK?",540,420,140,C.coral);
  } else if(t<first-.15) {
    vial(540,1580,760,900,.95,t,()=>bee(t,500,1330,1.35,{hap:1,mc:1,mo:.3,stand:0}));
    card(t,some,.5,"some of them DID.",540,440,130,C.coral); for(const [x,y,c] of [[170,600,C.yellow],[910,580,C.teal]]) G(t,some+.4,.35,()=>burst(x,y,30,74,8,{c,w:9}),{nopen:true});
  } else {
    const level=1-P(t,before-.3,1.2,"io");
    vial(540,1580,760,900,level*.95,t,()=>bee(t,500,1360,1.35,SLEEP));
    if(level<.2) zzz(t,690,1140);
    card(t,first,.6,"the first clue:",540,300,116,C.blue); if(t>before-.4) card(t,before-.3,.8,"what she did BEFORE",540,490,100,C.coral);
  }
  tag();
}

/* 2 — the winter hideout */
function hideout(t) {
  const common=T("b1","common"), winter=T("b2","winter"), under=T("b2","underground"), dia=T("b2","diapause"), slow=T("b3","seasonal"), energy=T("b4","energy"), warm=T("b4","warm"), flowers=T("b4","flowers"), gets=T("b5","gets"), but=S0("b6"), rn=T("b6","rain"), melt=T("b6","melting"), soaks=T("b6","soaks"), fills=T("b6","fills"), her=T("b6","her");
  const wet=P(t,rn-.2,1.2,"io"), GY=760, cy=1290;
  soil(GY,{sky:wet>.5?"#9fb6cc":"#cfe6f7",edge:"#ffffff",cy});
  ink(sp([[36,GY-8],[300,GY-26],[640,GY+2],[1044,GY-16]]),{w:30*(1-P(t,melt,1.4,"io")*.85),c:"#ffffff"});
  snow(t,90,GY-20,34,1-wet);
  chamber(540,cy,360,230);
  const rise=P(t,fills-.3,her-fills+.9,"io");
  const m=keys(t,[[0,SLEEP],[rn+.3,{...SLEEP,eo:.1,br:.6}],[fills+.4,{...SLEEP,eo:.1,mc:.2,ba:.5}]]);
  bee(t,505,cy+70,1.2,m); if(rise<.5) zzz(t,690,cy-110);
  if(wet>0) { cloud(330,300,1.15,"#aebccb"); cloud(780,260,.9,"#aebccb"); rain(t,120,960,340,GY-40,26,wet); }
  if(t>soaks-.2) for(let i=0;i<14;i++){ const u=(t*.5+hash(i))%1; shape(ell(130+hash(i*5)*820,GY+20+u*330,8,14),{fill:"#6fbdee",w:3,solid:true,fa:Math.sin(u*Math.PI)}); }
  if(rise>0) { pool(540,cy,360,230,rise,t); if(rise>.6) bubbles(660,cy+60,200,t,4); }
  if(t<winter-.4) { card(t,common-.3,.8,"common eastern",540,250,100); card(t,common+.4,.8,"bumblebee queen",540,420,112,"#a86b00"); if(t>common+1.1) G(t,common+1.1,.35,()=>arrow(sp([[540,470],[620,700],[590,1040]]),{w:11,h:38,c:C.coral})); }
  else if(t<energy-1.2) { if(t<dia-.4) card(t,under-.4,.6,"buried underground",540,300,104); else { card(t,dia-.2,.6,"DIAPAUSE",540,300,170,C.coral); if(t>slow-.4) card(t,slow-.3,.7,"a seasonal slowdown",540,500,90,C.blue); } }
  else if(t<gets-.5) {
    /* warm day against the winter hideout */
    pop(t,energy-1.1,540,390,()=>{ shape(rect(-470,-250,940,500),{fill:"#bfe4ff",w:9,solid:true}); shape(sp([[-470,170],[-150,150],[180,176],[470,156],[470,250],[-470,250]],true),{fill:"#a9d98a",w:5,solid:true}); CAST.burst(-360,-150,56,86,9,{c:"#ffab2e",w:8}); shape(ell(-360,-150,48),{fill:C.yellow}); [[-330,250,1],[300,246,1.15],[410,250,.8]].forEach(([a,b,c],i)=>flower(a,b,c,[C.coral,C.violet,"#ff9ac1"][i],t));
      bee(t,-130+Math.sin(t*1.8)*60,-20+Math.sin(t*5)*16,.6,{wing:1,mo:.4,mc:1,stand:.6}); });
    card(t,warm-.5,.5,"warm day",760,240,76);
    pop(t,energy,830,560,()=>meter(0,0,.8,keys(t,[[0,{v:.5}],[warm,{v:.9},.6]]).v));
    pop(t,energy+.15,830,cy-300,()=>meter(0,0,.8,.1,"energy")); card(t,energy+.4,.5,"far less",270,cy-320,92,C.teal);
  } else if(t<but-.2) { card(t,gets-.3,.7,"gets her through",540,340,110); card(t,gets+.3,.6,"the winter",540,540,130,C.blue); }
  else { card(t,but,.5,"but what if...",540,180,100); if(t>melt-.3) card(t,melt-.2,.6,"rain + melting snow",540,520,88,"#2f7fc4"); if(t>her-.5) { card(t,her-.5,.5,"water all around her?",540,680,92,C.coral); } }
  tag();
}

/* 3 — the seven-day test */
function trial(t) {
  const n143=T("c1","one"), cold=T("c1","cold"), dry=S0("c2"), fl=S0("c3"), held=S0("c4"), h8=T("c4","eight"), d1=T("c4","full"), d7=T("c4","seven"), after=S0("c5"), tubes=T("c5","tubes"), stor=T("c5","cold"), weeks=T("c5","eight"), alive=S0("c6"), still=T("c6","alive"), now=S0("c7"), how=S0("c8"), land=T("c8","land");
  lab();
  if(t<dry-.25) {
    shape(rect(36,36,1008,1544),{fill:"#dcefff",solid:true,line:false}); snow(t,90,1560,26,1);
    const n=Math.floor(clamp((t-S0("c1")-.6)/(n143-S0("c1")+.3))*143);
    for(let i=0;i<n;i++) mini(135+(i%11)*81+(Math.floor(i/11)%2?20:0),660+Math.floor(i/11)*66,.8,Math.sin(t*2+i)*.06);
    card(t,S0("c1")+.2,.6,"to find out...",540,230,104); if(t>n143-.4) card(t,n143-.3,.5,n>=143?"143 queens":n+" queens",540,440,160,C.coral);
    if(t>cold-.3) card(t,cold-.2,.7,"kept cold, like winter",540,1700,84,"#2f7fc4");
  } else if(t<after-.2) {
    const X=[200,540,880];
    const tube_=(i,a,level,y,label,col)=>{ if(t<a-.3) return; at(0,lerp(700,0,ease.out(P(t,a-.3,.45))),()=>{ vial(X[i],1250,290,640,level,t,()=>bee(t,X[i]-14,y,.46,{mc:i?.2:.8,eo:i===2?.9:1,stand:i===1?0:.8,ey:i===2?-.7:0,br:i===2?1:0}),{lw:7,ww:5});
        if(i===2) for(let k=0;k<2;k++) ink(line([X[i]-135,902+k*20],[X[i]+135,902+k*20]),{w:5,c:"#5a6070",dash:1}); }); card(t,a,.5,label,X[i],520,64,col); };
    tube_(0,dry,0,1135,"dry",C.coral); tube_(1,fl,.55,880,"floating",C.teal); tube_(2,held,.96,1060,"under",C.blue);
    if(t>held+.3) card(t,held+.4,.9,"held completely underwater",540,300,84);
    const tick=(a,s,y,col,z)=>{ if(t<a-.2) return; card(t,a,.4,s,540,y,z,col); };
    tick(h8,"8 hours",1400,INK,84); tick(d1,"24 hours",1540,INK,84); tick(d7,"7 DAYS",1730,C.coral,140);
    if(t>d7) G(t,d7+.1,.5,()=>ink(ell(880,925,190,390),{w:12,c:C.coral}));
  } else if(t<alive-.3) {
    const k=P(t,after+.2,1.2,"io");
    vial(540,1580,440,680,0,t,()=>bee(t,515,1400,.7,{...SLEEP,eo:t<tubes?1:.08}));
    card(t,after,.6,"after the test...",540,220,104); if(t>tubes-.4) card(t,tubes-.3,.6,"back to tubes with soil",540,390,84,C.teal);
    if(t>stor-.2) { snow(t,440,1500,16,1); card(t,stor,.5,"cold storage",540,550,84,"#2f7fc4"); }
    if(t>weeks-.4) { const n=Math.floor(clamp((t-weeks+.3)/1.4)*8); pop(t,weeks-.4,540,700,()=>{ for(let i=0;i<8;i++){ shape(rect(-440+i*112,-50,94,100),{fill:i<n?"#bfe4ff":"#ffffff",w:6,solid:true}); if(i<n) text(String(i+1),-393+i*112,20,62,{w:7,c:"#2f7fc4"}); } }); card(t,weeks,.5,"8 more weeks",540,880,112,C.coral); }
  } else if(t<now-.2) {
    vial(540,1580,700,780,0,t,()=>bee(t,505,1380,1.2,{hap:t>still+.5?1:0,mc:1,mo:.4,wave:t>still?1:0}));
    card(t,alive,.7,"the 7-DAY group:",540,300,110,C.blue); if(t>still-.3) { card(t,still-.2,.5,"still alive!",540,540,160,C.teal); check(t,still+.3,880,700,1.4); }
  } else {
    bee(t,500,1080,1.5,{eo:1.2,mc:-.1,br:1,bl:0,ey:-1,stand:1,mo:t>how?.25:0});
    shape(rect(36,1290,1008,30),{fill:"#b07c4f",solid:true});
    card(t,now,.6,"the bigger question:",540,240,96); if(t>how-.2) { card(t,how,.5,"HOW?",540,520,230,C.coral); } if(t>land-.3) card(t,land-.2,.7,"she is a LAND insect",540,1450,90);
  }
  tag();
}

/* 4 — the oxygen clue and the lactate clue */
function clue(t) {
  const y26=T("d1","twenty"), gases=T("d1","gases"), co2=T("d2","carbon"), small=T("d2","small"), days=T("d2","days"), oxy=T("d3","oxygen"), down=T("d3","down"), surp=T("d4","surprising"), using=T("d5","using"), little=S0("d6"), slowly=T("d6","slowly"), another=S0("d7"), lac=T("d8","lactate"), build=T("d8","building"), second=S0("d9"), without=T("d9","without");
  lab();
  const asleep=t<surp?{eo:.35,mc:.4,stand:0}:{...SLEEP,eo:t>using&&t<little?.9:.08,mc:.9};
  const lx=t<another-.2?390:400;
  vial(lx,1580,600,920,.96,t,()=>{ bee(t,lx-25,1290+Math.sin(t*1.4)*8,1.0,asleep);
    if(t>using-.2&&t<another) for(let i=0;i<8;i++){ const u=(t*.4+i/8)%1, a=i*2.4, x=lx+Math.cos(a)*270*(1-u)+20, y=1250+Math.sin(a)*300*(1-u); fade(Math.sin(u*Math.PI),()=>o2(x,y,.8)); } });
  if(t>gases-.4) bubbles(lx+150,1220,440,t,t>small?4:2,{r:9,sp:60,v:.16});
  if(t<oxy-1.0) { card(t,y26-.4,.7,"a 2026 follow-up",540,240,104,C.teal); if(t>gases-.2) card(t,gases,.6,"measured the gases",540,420,92);
    if(t>co2-.3) { card(t,co2-.2,.5,"CO2",870,760,120,C.coral); G(t,co2,.4,()=>arrow(sp([[690,1000],[760,900],[830,850]]),{w:11,c:C.coral,h:36})); if(t>days-.4) card(t,days-.3,.6,"still breathing!",540,590,100,C.blue); } }
  else if(t<surp-.4) {
    const v=1-P(t,down-1.2,2.2,"io")*.62;
    pop(t,oxy-1.0,860,1100,()=>{ shape(rect(-80,-380,160,620),{fill:"#ffffff",w:8,solid:true}); const h=600*v; shape(rect(-66,226-h,132,h),{fill:"#8fd0ff",solid:true,line:false,paper:false}); ink(line([-66,226-h],[66,226-h]),{w:8,c:"#2f7fc4"}); o2(0,-440,1.5); });
    card(t,oxy-.6,.6,"oxygen in the water",540,300,96,"#2f7fc4"); if(t>down-.3) { card(t,down-.2,.4,"went DOWN",540,490,140,C.coral); G(t,down,.4,()=>arrow(line([990,880],[990,1220]),{w:16,c:C.coral,h:48})); } }
  else if(t<little-.2) { card(t,surp-.3,.5,"the surprise:",540,240,110,C.coral); if(t>using-.5) { card(t,using-.4,.7,"she was USING",540,420,120,C.blue); card(t,using+.3,.8,"oxygen from the water",540,600,92,C.blue); } }
  else if(t<another-.2) { pop(t,little,830,760,()=>meter(0,0,1.0,.06,"energy")); card(t,little+.2,.6,"a little oxygen",540,260,110); card(t,T("d6","long")-.2,.6,"goes a long way",540,440,110,C.teal); if(t>slowly-.6) card(t,slowly-.5,.6,"when you run THIS slow",540,1730,84); }
  else {
    const v=.12+P(t,build-.3,second-build+1.2,"io")*.72;
    card(t,another,.6,"another clue:",540,240,116,C.blue);
    if(t>lac-.5) { pop(t,lac-.5,865,1100,()=>{ shape(rect(-80,-380,160,620),{fill:"#ffffff",w:8,solid:true}); const h=600*v; shape(rect(-66,226-h,132,h),{fill:"#c79bff",solid:true,line:false,paper:false}); ink(line([-66,226-h],[66,226-h]),{w:8,c:"#7a4fd0"}); });
      card(t,lac-.2,.6,"LACTATE",855,620,80,"#7a4fd0"); G(t,build,.4,()=>arrow(line([1000,1220],[1000,880]),{w:16,c:"#7a4fd0",h:46})); }
    if(t>second) { card(t,second+.2,.7,"a second way",540,390,104); if(t>without-1.0) card(t,without-.9,.9,"energy WITHOUT oxygen",540,1740,86,C.coral); }
  }
  tag();
}

/* 5 — the pieces fit, then she comes out */
function fit_(t) {
  const down=T("e1","down"), under=S0("e2"), oxy=T("e2","oxygen"), energy=T("e2","energy"), out=T("e3","came"), jump=T("e3","jumped"), over=S0("e4"), settled=T("e4","settled"), lac=T("e4","lactate"), ret=T("e4","returned"), before=T("e4","before");
  lab();
  if(t<S0("e3")-.35) {
    vial(540,1580,520,700,.95,t,()=>bee(t,515,1390,.85,SLEEP)); bubbles(660,1420,440,t,4);
    const piece=(a,y,col,s1,s2,dx)=>{ if(t<a-.2) return; const k=ease.back(P(t,a-.2,.45)); at(lerp(540+dx,540,k),y,()=>{ const pts=[[-420,-100],[-60,-100],[-40,-128],[0,-138],[40,-128],[60,-100],[420,-100],[420,100],[60,100],[40,72],[0,62],[-40,72],[-60,100],[-420,100]]; shape(poly(...pts),{fill:col,w:7,solid:true}); write(t,a,.6,s1,0,2,72); write(t,a+.5,.6,s2,0,66,50,{c:"#4a4458"}); }); };
    piece(down-.9,250,"#ffe08a","energy needs: way down","winter slowdown",-1000);
    piece(oxy-.5,450,"#bfe4ff","some oxygen","from the water",1000);
    piece(energy-.4,650,"#e4d2ff","some energy","without oxygen",-1000);
  } else {
    const level=.95*(1-P(t,out-.5,1.4,"io"));
    const m=keys(t,[[0,SLEEP],[out+.5,{eo:1.35,mc:-.1,mo:.5,br:1,bl:1,stand:1},.35],[over,{eo:1,mo:0,br:0,bl:0,mc:.5}],[before-.4,{hap:1,mc:1}]]);
    vial(260,1580,380,520,level,t,()=>bee(t,240,1430+ (t>jump&&t<over?-Math.abs(Math.sin(t*14))*18:0),.55,m),{lw:7});
    const v=keys(t,[[0,{v:.1}],[jump-.3,{v:.95},.35],[over+.4,{v:.16},settled-over+1.4]]).v;
    pop(t,out-.2,780,1360,()=>meter(0,0,1.15,v,"energy"));
    /* a week, sketched */
    pop(t,jump-.4,540,560,()=>{ shape(rect(-480,-330,960,660),{fill:"#ffffff",w:8,solid:true}); ink(line([-400,-230],[-400,220],[420,220]),{w:9}); text("energy use",-370,-262,48,{al:"l",w:5}); text("one week",200,282,48,{w:5});
      ink(line([-400,140],[420,140]),{w:5,c:"#8a8f9a",dash:1}); text("before",420,120,38,{al:"r",c:"#6b7280",w:4});
      group(P(t,jump-.2,.5),()=>ink(sp([[-400,140],[-370,40],[-340,-180]]),{w:14,c:C.coral}));
      group(P(t,over,settled-over+1.6,"io"),()=>ink(sp([[-340,-180],[-250,-110],[-120,0],[60,76],[240,118],[410,138]]),{w:14,c:C.coral}));
      if(t>lac-.3) { group(P(t,lac-.2,before-lac+.4,"io"),()=>ink(sp([[-400,-90],[-220,-30],[-40,50],[180,122],[410,140]]),{w:11,c:"#7a4fd0",dash:1})); write(t,lac,.5,"lactate",-150,-40,52,{c:"#7a4fd0",w:5.5}); } });
    if(t>jump) text("sketch, not real data",540,940,38,{c:"#6b7280",w:4});
    if(t<jump-.4) card(t,out-.4,.6,"out of the water...",540,300,100);
    else card(t,t<over?jump-.1:settled-.2,.5,t<over?"energy use JUMPED":"then settled down",540,t<jump-.4?300:160,92,t<over?C.coral:C.teal);
    if(t>before-.5) card(t,before-.4,.5,"lactate back to normal",540,1740,86,"#7a4fd0");
  }
  tag();
}

/* 6 — lab against the wild, then the puddle */
function payoff(t) {
  const lb=S0("f1"), cold=T("f1","cold"), often=S0("f2"), wild=T("f2","wild"), open=T("f2","open"), next=S0("f3"), puddle=T("f3","puddle"), pic=T("f3","picture"), beneath=T("f3","beneath"), q=S0("f4"), winter=T("f4","winter"), flood=T("f4","flood");
  if(t<often-.25) { lab();
    vial(540,1580,520,760,.95,t,()=>bee(t,515,1380,.85,SLEEP)); bubbles(650,1400,480,t,4); snow(t,560,800,8,1);
    pop(t,cold-.2,900,1050,()=>{ shape(rect(-34,-240,68,330),{fill:"#ffffff",w:7,solid:true}); shape(ell(0,120,58),{fill:C.blue,w:7,solid:true}); ink(line([0,90],[0,20]),{w:22,c:C.blue}); for(let i=0;i<5;i++) ink(line([8,-200+i*46],[34,-200+i*46]),{w:5}); });
    card(t,lb+.2,.7,"what queens CAN do",540,300,100); card(t,cold-.3,.6,"in cold lab conditions",540,490,88,"#2f7fc4"); tag(); return; }
  /* outdoors: the puddle, then the camera tilts down to the chamber */
  const tilt=P(t,pic-.2,1.8,"io"), GY=1000;
  at(0,-tilt*560,()=>{
    shape(rect(36,36,1008,GY-36+10),{fill:"#cfe9ff",solid:true,line:false});
    soil(GY,{sky:"#cfe9ff",cy:1760}); shape(rect(36,1880,1008,600),{fill:"#a0714a",solid:true,line:false});
    const drizzle=clamp(1-P(t,flood-.5,E0("f4")-flood+1.2,"io"));
    cloud(240,420,.9); cloud(830,340,.75); rain(t,90,990,480,GY-60,12,.25+drizzle*.5);
    [[120,GY-6,1.5,C.coral],[240,GY-14,1.0,C.violet],[880,GY-2,1.3,"#ff9ac1"],[980,GY-8,.9,C.coral]].forEach(([x,y,s,c])=>flower(x,y,s,c,t));
    const pts=sp([[310,GY-6],[430,GY-34],[640,GY-30],[790,GY-4],[660,GY+44],[420,GY+40]],true); shape(pts,{fill:"#8fd0ff",solid:true,w:7,paper:true});
    for(let i=0;i<3;i++){ const u=(t*.7+i/3)%1; ink(ell(440+i*110,GY+4,16+u*60,5+u*16),{w:4,c:"#ffffff",a:1-u}); }
    chamber(540,1700,330,200);
    const ap=P(t,pic+.6,1,"io");
    bee(t,510,1760,1.05,SLEEP); if(t>pic+1) zzz(t,690,1600);
    pool(540,1700,330,200,ap*.82,t); bubbles(660,1740,190,t,4);
    for(let i=0;i<8;i++){ const u=(t*.3+i/8)%1; shape(ell(400+hash(i*3)*280,GY+60+u*420,7,12),{fill:"#6fbdee",w:3,solid:true,fa:Math.sin(u*Math.PI)*drizzle}); }
  });
  if(t<next-.3) { card(t,often,.7,"in the WILD?",540,240,150,C.coral); if(t>wild-.2) G(t,wild,.5,()=>text("?",540,760,420,{c:INK,w:38})); if(t>open-.4) card(t,open-.3,.6,"still an open question",540,1550,86); }
  else if(t<q-.2) { card(t,puddle-.5,.6,"a spring puddle...",540,240,110,C.blue); if(t>beneath-.3) card(t,beneath-.2,.6,"what's beneath it?",540,420,100,C.coral); }
  else { card(t,q,.7,"a queen, waiting out",540,230,90); card(t,winter-.4,.5,"the winter...",540,390,96,C.blue); if(t>flood-1.0) card(t,flood-.8,.6,"and the flood, too.",540,560,104,C.coral); }
  tag();
}

function cta(t) {
  const a=S0("f5"), wt=T("f5","wait"), wh=T("f5","what"), fa=T("f5","facts"), im=T("f5","impossible");
  write(t,a-.05,.4,"follow",540,220,100,{w:8.5}); write(t,wt-.05,1.0,"WAIT RG...",540,420,200,{w:16});
  write(t,wh-.4,.55,"WHAT?!",540,670,226,{c:C.coral,w:23}); write(t,fa,.6,"FACTS",540,880,190,{c:C.blue,w:17}); G(t,fa+.6,.35,()=>ink(sp([[270,925],[500,908],[800,928]]),{w:17,c:C.yellow}));
  const hop=(x,d,h)=>{ const u=(t-x)/d; return u>0&&u<1?Math.sin(u*Math.PI)*h:0; };
  const m=keys(t,[[0,{mc:.8,wave:1,eo:1,mo:0,br:0,bl:0,hap:0,wing:0}],[wh,{eo:1.4,mo:.8,br:1.4,bl:1.4,wing:1},.25],[im,{hap:1,mo:.6,mc:1,wing:0}]]);
  G(t,a-.5,1.0,()=>bee(t,505,1340-hop(wh,.5,140)-hop(im,.5,100),1.5,m));
  if(t>wh) for(const [x,y,c,d] of [[110,800,C.yellow,0],[975,780,C.teal,.12],[960,1000,C.violet,.24],[120,1000,C.coral,.3]]) G(t,wh+d,.4,()=>burst(x,y,26,62,8,{a0:d*3,c,w:8}),{nopen:true});
}

/* still: the thumbnail from the brief — the only words are 7 DAYS UNDERWATER */
window.thumbnail=()=>{ const WY=770;
  shape(rect(36,36,1008,WY-36),{fill:"#fff3c4",solid:true,line:false});
  shape([...sp([[36,1700],[320,1668],[700,1712],[1044,1676]]),[1044,1886],[36,1886]],{fill:"#b9875c",solid:true,w:7});
  bee(1,455,1330,1.5,{eo:1.3,mc:-.1,mo:.35,br:1,bl:1,stand:.8});
  calendar(905,1240,7,{col:1,s:1});
  water(36,1044,WY,1886,0,{a:.3,amp:22,w:16});
  bubbles(640,1140,330,2.2,6,{r:18});
  text("7 DAYS",540,360,270,{w:34,c:C.coral}); text("UNDERWATER",540,600,165*940/WB.tw("UNDERWATER",165),{w:19}); };

window.SCENES=[ {id:"accident",t0:0,fn:accident}, {id:"hideout",t0:S0("b1")-.9,tr:"erase",d:.6,fn:hideout}, {id:"trial",t0:S0("c1")-.9,tr:"pan",d:.55,fn:trial},
  {id:"clue",t0:S0("d1")-.85,tr:"erase",d:.6,fn:clue}, {id:"fit",t0:S0("e1")-.85,tr:"pan",d:.55,fn:fit_}, {id:"payoff",t0:S0("f1")-.75,tr:"erase",d:.6,fn:payoff}, {id:"cta",t0:S0("f5")-.75,tr:"erase",d:.6,fn:cta} ];
})();
