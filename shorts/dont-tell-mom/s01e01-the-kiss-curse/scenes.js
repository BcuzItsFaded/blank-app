// "The Kiss Curse". Keep an eye on the background: the gnome is in every scene after the kiss.
{
const U=n=>NOW-SH[n][0], u2=(t,a,b)=>Math.max(0,Math.min(1,(Math.floor(t*6)/6-a)/(b-a))), mix=(a,b,k)=>a+(b-a)*k, sq=(a,b,z)=>[a,b,z];
const T0=(t,v,...L)=>{ for(const [q,x] of L) if(t>=q) v=x; return v };                      // last value whose time has come
const FULL=[540,960,1], WIDE=[540,850,1], DUSK=[.86,.70,.78], NIGHT=[.50,.58,.84], ROOM=[.60,.62,.86], X=[-300,1700];
const rc=(y,h,c,w=5)=>`<rect x="-300" y="${y}" width="1700" height="${h}" fill="${c}" ${st(w)}/>`;
const bush=(x,y,k,c='#6f8a45',r=1)=>g(`translate(${x} ${y}) scale(${k})`,`<path d="${scallop(11,150,86,40)}" fill="${c}" ${st()} transform="rotate(${r*7})"/>`+ln('M-70 -20q12 -14 24 0M10 -40q12 -14 24 0M50 14q12 -14 24 0M-30 26q12 -14 24 0',4,'#55703a'));
const treeT=(x,y,k,c)=>g(`translate(${x} ${y}) scale(${k})`,poly('-20 0L-14 -150L-50 -210L-8 -176L4 -240L16 -170L52 -200L16 -140L24 0','#6b4a30')+`<path d="${scallop(9,110,100,46)}" transform="translate(4 -270)" fill="${c}" ${st()}/>`);
const chew=(f,k=5)=>(Math.floor(f/k)%2?'small':'rest');
const house=(x,y,w,h,c,rf,lit=[])=>poly(`${x} ${y}L${x+6} ${y-h}L${x+w-4} ${y-h-6}L${x+w} ${y}`,c)+poly(`${x-26} ${y-h+4}L${x+w*.46} ${y-h-w*.42}L${x+w+24} ${y-h-4}`,rf)+[[.16,.72],[.62,.70],[.18,.30]].map(([a,b],i)=>box(x+w*a,y-h*b,w*.2,h*.2,lit.includes(i)?'#ffd873':'#5c6f7c',4)+ln(`M${x+w*(a+.1)} ${y-h*b}v${h*.2}`,3)).join('')+box(x+w*.6,y-h*.36,w*.22,h*.36,'#6e3f2c',4);

// ===== scene 1: playground =====
const slide=()=>poly('812 1010L826 560H850L842 1010','#c9b050')+poly('980 1010L968 560H992L1004 1010','#c9b050')+[620,710,800,890].map((y,i)=>ln(`M846 ${y}L974 ${y+(i%2?5:-3)}`,10,'#8f7a30')).join('')+poly('790 560H1010V590H790','#b5432f')+ln('M806 560V470M996 560V474M806 474H996',12)+ln('M806 560V470M996 560V474M806 474H996',7,'#c9b050')
  +poly('800 556L812 600L560 960L430 1010L400 990L520 930','#d8d9d2')+ln('M800 556L520 930L400 990',9,'#b5432f');
const play=()=>sett(1,rc(-300,1300,'#9cc4d2')+`<path d="M700 300q20 -60 90 -50q50 -50 100 0q70 -6 70 50zM120 210q10 -40 60 -34q50 -34 84 10q40 0 36 24z" fill="#f3f1e6"/>`
  +poly('-300 940V330L470 344V940','#a8553f')+[[-120,420],[60,432],[250,424]].map(([x,y],i)=>box(x,y,120,150,'#5f7f8c')+ln(`M${x+60} ${y}v150M${x} ${y+76}h120`,6,'#e6dcc0')).join('')+box(76,520,60,58,'#f2e6b0',3)+hand(82,556,24,'HELP',INK,-4)+[[330,640],[30,660],[180,720],[380,760],[90,800],[410,380],[-10,370]].map(([x,y])=>ln(`M${x} ${y}h44v18h-44zM${x+44} ${y}h30`,3,'#7f3d2c')).join('')+poly('-300 330L-300 300L486 312L480 346','#6e5a44')
  +hand(150,900,58,'NO RUNNING','#f2e6b0',-1)+treeT(1010,940,1.15,'#7d9444')+treeT(590,930,.8,'#93a04a')
  +ln('M470 760H1400M470 940V750M640 940V752M1060 940V752',7,'#7d858a')+[0,1,2,3,4,5,6,7,8,9,10].map(i=>ln(`M${480+i*56} 936L${560+i*56} 764M${560+i*56} 936L${480+i*56} 764`,2,'#8f989c')).join('')
  +rc(930,1300,'#7f7c78')+poly('-300 930H1400V960L700 990L200 966L-300 984','#8a9a4a',4)+slide()
  +`<path d="M60 1400l120 -6l6 90l-122 4zM186 1392l110 -8l8 92l-112 6zM304 1384l120 -4l4 92l-118 6z" fill="none" ${st(6,'#e8e2d4')}/>`+hand(100,1466,64,'1','#e8e2d4',-4)+hand(224,1458,64,'2','#f0b8c8',3)+hand(340,1450,64,'4','#e8e2d4',-6)+`<ellipse cx="900" cy="1610" rx="150" ry="34" fill="#6f8c98"/><path d="M830 1604q40 -12 80 0" fill="none" ${st(4,'#a9c4cc')}/>`);
SCENES.title=(f,t)=>{ const w=waddle(-260,1300,SH.title[0]+.9,SH.title[1]+.2);
  const shoes=g(`translate(${w.x} ${560-(w.o.hop||0)*4}) rotate(${(w.o.tilt||0)})`,cutp(4,paper(poly('-150 -700H150V-60H10V-200H-10V-60H-150','#7b4f33')+`<path d="M-170 0Q-176 -76 -90 -76H-8V0ZM170 0Q176 -76 90 -76H8V0Z" fill="#2a2430" ${st()}/>`)));
  return {art:sett(3,rc(-300,2700,'#7f7c78')+ln('M-300 420Q200 380 460 470T1400 430M700 1500Q820 1620 780 1980',4,'#6b6864')+hand(120,800,190,'DON’T','#f3efe2',-5)+hand(190,980,190,'TELL','#f0b8c8',-3)+hand(400,1170,230,'MOM!','#f2d873',-6)+ln('M400 1210q200 -30 420 -40',9,'#f2d873')+hand(250,1330,72,'the kiss curse','#e8e2d4',-2)
   +`<path d="M720 1330q-20 -26 -40 -4q-6 22 40 46q46 -24 40 -46q-20 -22 -40 4z" fill="none" ${st(6,'#f0b8c8')}/><path d="M850 900q-6 -70 50 -72t56 66q2 30 -6 64l-20 -20l-16 20l-20 -20l-18 22l-20 -24z" fill="none" ${st(7,'#cfe8dc')}/><circle cx="884" cy="880" r="6" fill="#cfe8dc"/><circle cx="916" cy="880" r="6" fill="#cfe8dc"/><rect x="900" y="1420" width="60" height="22" rx="9" fill="#f0b8c8" ${st(3)} transform="rotate(24 930 1430)"/>`)
   +shoes+[0,1,2].map(i=>NOW-SH.title[0]>1.1+i*.3?`<circle cx="${250+i*230}" cy="${640+i*14}" r="9" fill="#c98a4a" ${st(3)}/>`:'').join(''),cam:FULL}};
const PL={gusto:[190,1200,1.0],sofia:[430,1310,1.04],milo:[660,1110,.98],benny:[905,1330,1.04]};
SCENES.play=(f,t)=>{ const lead=B0('b1')-SH.play[0], A={...PL};
  // Milo on the slide: big pose, short ride, stuck, three scoots
  const k=T0(t,0,[1.0,.12],[1.17,.28],[1.33,.44],[2.0,.5],[2.35,.58],[2.7,.68],[3.0,.84],[3.17,1]), down=k>=1, mx=mix(890,500,k), my=mix(566,962,k), stuck=t>1.4&&!down;
  let milo; if(down){ milo=['milo',...PL.milo,{}] } else milo=['milo',mx,my,.82,k?{sit:1,tilt:-14,pin:1,noShadow:1,mouth:stuck?'rest':'wide',lid:stuck?.4:0,armL:stuck?20:150,armR:stuck?20:150,pupil:[0,stuck?.3:0]}:{pin:1,noShadow:1,mouth:'smile',lid:.22,armL:40,armR:40,look:-.2}];
  // Benny runs in, overshoots, comes back
  const a=SH.play[0]+2.2,b=a+1.35, w1=waddle(1250,-220,a,b), w2=waddle(-220,PL.benny[0],b+.35,SH.play[0]+lead-.25), first=NOW<b+.2, w=first?w1:w2;
  const benny=['benny',w.x,first?1400:PL.benny[1],PL.benny[2],w.go?{...w.o,pin:1,mouth:'wobble',lid:0,look:first?-.7:.7,armL:(f>>1)%2?150:110,armR:(f>>1)%2?110:150,brow:[14,-16]}:{}];
  const g1=B0('g1'), e=E0('g1'), T=NOW-e, kiss=T>1.35&&T<2.35;
  const gus=bef('b1')?{front:[1,Math.floor(f/14)%2?-108:-60,'burger'],mouth:Math.floor(f/14)%2?'small':chew(f)}:bef('g1')&&aft('i1',.4)?{pin:1,front:[1,-50,'burger'],lid:.3,pupil:NOW<g1-1.1?[0,0]:[.1,.7],mouth:'rest'}:T>0?{pin:1,front:[1,kiss?-112:-60,'burger'],lid:kiss?1:.3,blink:kiss,mouth:kiss?'kiss':T>2.35?'smile':'rest',headTilt:kiss?7:0,pupil:T<.5?[0,0]:T<.95?[-.8,0]:T<1.35?[.8,0]:[.1,.6]}:{front:[1,-50,'burger']};
  const stare=(aft('i1',.4)&&bef('g1'))||T>0, all=stare?{pin:1,look:-.6,pupil:[-.8,0],mouth:'rest'}:{};
  const L=[milo,['gusto',...PL.gusto,gus],['sofia',...PL.sofia,{lid:.36,...all}],benny]; if(down&&stare) L[0][4]=all; if(!first||NOW>b) L[3][4]={...L[3][4],...all};
  return {art:play()+stage(f,L),cam:cams(WIDE,['b1',[830,1020,1.5]],['i1',[665,940,1.75]],[E0('i1')+.4,WIDE],[g1-1.2,[190+90,1050,1.75]],[e+.35,WIDE],[e+1.0,[280,1050,1.75]])}};

// ===== scene 2: the house, the dare =====
const weeds=(x,y,n,c='#7d8a4a')=>[...Array(n)].map((_,i)=>ln(`M${x+i*13} ${y}q${(i*7)%11-5} -${22+(i*17)%30} ${(i*13)%19-9} -${40+(i*23)%38}`,5,c)).join('');
const wreck=(t,shut=1)=>poly('190 960L214 440L560 424L586 960','#7f7a82')+poly('560 960V600L840 588L856 960','#75707a')+poly('150 452L372 180L640 430','#4f4654')+poly('540 606L720 470L890 592','#4f4654')+poly('470 250L476 130L530 134L528 300','#8a5a4c')+[[270,520],[430,510],[660,660]].map(([x,y],i)=>box(x,y,88,110,i===1?'#2a2430':'#39333f')+ln(`M${x+44} ${y}v110M${x} ${y+52}h88`,5,'#a59c8c')+(i!==1?ln(`M${x-14} ${y+20}l118 60M${x-10} ${y+94}l110 -50`,15,'#8a6a4a'):'')).join('')
  +(shut?box(520,506,36,118,'#5b7a72'):'')+box(396,508,32,118,'#5b7a72')+poly('330 960L338 740H440L446 960','#4a2f28')+ln('M340 800l100 40M342 880l96 -44',17,'#8a6a4a')+hand(352,722,30,'go away','#d8cba4',-2)+poly('300 960L292 1010H480L468 960','#8d8478')+[[250,660],[620,700],[790,780],[240,860],[520,880]].map(([x,y])=>ln(`M${x} ${y}h70M${x+16} ${y+16}h54`,3,'#5f5964')).join('');
const yard=(shut,fall)=>sett(2,rc(-300,1300,'#e0a878')+rc(620,500,'#d08a70',0)+`<circle cx="900" cy="420" r="84" fill="#f2d28a"/>`+treeT(70,960,1.7,'#7a5a3a')+treeT(1030,960,1.3,'#8a6238')+wreck(0,shut)+(fall||'')+rc(950,1400,'#87874c')+poly('330 1000L470 1000L720 1960H140','#a8936a',4)+weeds(560,1050,14)+weeds(60,1080,12)+weeds(820,1120,16)+weeds(880,1010,9));
const street=()=>sett(3,rc(-300,1300,'#c98f86')+house(-120,860,400,330,'#9a8468','#5b4a52',[1])+house(420,850,360,300,'#7f8f86','#6e4a40')+house(880,860,420,350,'#a8785a','#4f4654',[0])+rc(850,260,'#8f8d4c')+rc(930,60,'#7a7672')+rc(985,1400,'#87874c')+[...Array(13)].map((_,i)=>{const x=-140+i*106,b=i===4; return b?'':poly(`${x} 1140L${x+4} ${850+(i*13)%22}L${x+34} ${818+(i*17)%20}L${x+66} ${852+(i*7)%20}L${x+62} 1140`,'#d8cfb8')}).join('')+poly('-300 910H1400V938L-300 932','#c9bfa6',4)+poly('-300 1060L1400 1052V1082L-300 1088','#c9bfa6',4)+weeds(-20,1160,11)+weeds(560,1170,13));
const HB={benny:[170,1130,.98],gusto:[905,1130,.98],milo:[390,1310,1.2],sofia:[715,1310,1.2]};
const behind=t=>nape('benny',170,1690,.95)+nape('milo',410,1760,1.05,t>1.3&&t<1.9?-4:0)+nape('sofia',690,1750,1.02)+nape('gusto',940,1700,.98,0);
SCENES.house=(f,t)=>{ const E=E0('i2'), z=NOW-E, k=u2(t,1.2,1.6);
  if(t<4) return {art:dim(yard(t<1.2,t>=1.2?g(`translate(${540+k*30} ${560+k*430}) rotate(${k*82})`,box(-18,-59,36,118,'#5b7a72')):'')+gnome(770,1130,.62,{})+(t<2.4?behind(t):''),DUSK),cam:t<2.4?FULL:[770,1060,2.6]};
  const scared=z>.95, o={sofia:t<6?{pin:1,lid:.3,look:-.45,pupil:[-.6,0],mouth:t>5.1&&t<5.9?'kiss':'smile',armR:t<5.1?96:20}:{lid:.3},milo:t<6?{pin:1,lid:t>5.1?0:.3,mouth:'rest',look:t>5.1?.5:0,pupil:t>5.1?[.7,0]:[0,-.1],eye:t>5.1?1.12:1}:{},gusto:{holdR:'corndog',mouth:M('g')!=='rest'?M('g'):chew(f)},benny:{mouth:'wobble',brow:[12,-18],pin:t<6?1:0,pupil:[.2,0]}};
  if(z>0){ const fy=mix(620,968,u2(z,.1,.8)); 
    const leaf=(x,y,r)=>g(`translate(${x} ${y}) rotate(${r})`,`<path d="M-26 0Q0 -24 28 0Q0 22 -26 0Z" fill="#d07a2c" ${st(4)}/><path d="M-20 0H34" ${st(3)}/>`);
    const H={...HB}; if(scared) H.milo=[610,1270,1.2];
    const all={pin:1,lid:.42,look:scared?.1:-.3,pupil:scared?[0,0]:[-.6,0],mouth:'rest'};
    const L=put({benny:H.benny,gusto:H.gusto,milo:H.milo,sofia:H.sofia},{milo:scared?{pin:1,mouth:'wobble',lid:0,eye:1.18,brow:[18,-16],headTilt:-14,hop:(f>>1)%2*4,armL:80}:{pin:1,lid:.2,mouth:'smile',look:0,pupil:z>.6?[0,-.8]:[0,0]},sofia:all,benny:{...all,lid:0,mouth:'wobble'},gusto:{...all,holdR:'corndog'}});
    return {art:dim(street()+stage(f,L)+leaf(scared?390:360+Math.sin(z*9)*30,scared?mix(968,1300,u2(z,.95,1.5)):fy,z*150),DUSK),cam:z<.95?[430,1040,1.5]:WIDE} }
  return {art:dim(street()+stage(f,put(HB,o)),DUSK),cam:cams(WIDE,['s1',[700,1090,1.7]],['i2',[400,1090,1.7]])}};

// ===== the kiss =====
const close=()=>sett(4,rc(-300,1400,'#7f7a82')+[340,470,600,730,860].map((y,i)=>ln(`M-300 ${y}Q400 ${y+(i%2?14:-10)} 1400 ${y+4}`,4,'#5f5964')).join('')+box(120,330,240,290,'#39333f')+ln('M240 330v290M120 470h240',9,'#a59c8c')+ln('M90 380l300 130M96 580l290 -110',30,'#8a6a4a')+ln('M840 300q30 200 -10 330t30 330',14,'#6f7a40')+[[826,420],[846,560],[820,690],[850,800]].map(([x,y],i)=>`<path d="M${x} ${y}q${i%2?50:-50} -40 ${i%2?64:-64} 6q${i%2?-30:30} 24 ${i%2?-64:64} -6z" fill="#7d8a4a" ${st(4)}/>`).join('')+rc(960,1400,'#87874c')+weeds(-20,1010,18)+weeds(880,1010,14)+weeds(420,1000,10)+`<ellipse cx="180" cy="1370" rx="60" ry="22" fill="#8d9088" ${st(4)}/><path d="M930 1330q-30 -60 0 -70t30 74z" fill="#a63d33" ${st(4)}/><rect x="934" y="1330" width="20" height="34" fill="#e6dcc0" ${st(3)}/>`);
// the smooch: big lips squashed on a cold stone cheek
const pucker=(x,y,sq)=>g(`translate(${x} ${y}) rotate(-14) scale(${1.5-sq*.12} ${1.5+sq*.2})`,cutp(1,`<path d="M-26 0Q-16 -26 0 -13Q16 -26 26 0Q14 26 0 26T-26 0Z" fill="#d0566a" ${st()}/>`+ln('M-15 2Q0 10 15 2',4,'#7a2436')))+[[-40,-58,-30],[4,-72,6],[46,-56,38]].map(([a,b,r])=>g(`translate(${x+a} ${y+b}) rotate(${r})`,ln('M0 0V-22',6,'#f2d873'))).join('');
const jaw={pin:1,mouth:'gasp',lid:0,eye:1.16,pupil:[0,.1],brow:[18,-14]};
SCENES.gnome=(f,t)=>{ const b=B0('i3'), z=NOW-E0('i3'), G=b-1.7, glow=NOW>=G, tg=NOW-SH.gnome[0];
  const grp=(o,all)=>({art:dim(street()+stage(f,put({benny:[215,1230,1.15],gusto:[865,1230,1.15],sofia:[540,1330,1.25]},o,all)),DUSK),cam:[540,930,1.12]});
  if(tg>=3.4&&tg<5.0) return grp({benny:{pin:1,mouth:'wobble',front:[1,-120],blink:tg<4.4?1:0,brow:[12,-18]},sofia:{pin:1,mouth:'smile',lid:.3,armR:(f>>2)%2?100:86,armL:(f>>2)%2?86:100},gusto:{pin:1,front:[1,Math.floor(f/8)%2?-112:-70,'corndog'],mouth:chew(f,4)}});
  if(z>.95&&z<2.0) return grp({gusto:{holdR:'corndog'}},jaw);
  const w=waddle(-170,300,SH.gnome[0]+.1,SH.gnome[0]+1.9), lean=T0(tg,0,[6.6,4],[7.0,6],[7.4,3],[7.9,6],[8.4,8]), reach=T0(tg,0,[8.17,.12],[8.33,.3],[8.5,.5],[8.67,.76],[8.85,1]), done=NOW>=G-.9, kissing=tg>=8.85&&!done;
  let x=w.x, o; if(w.go) o={...w.o,pin:1,look:.5,mouth:'smile',lid:.25};
  else if(tg<5) o={pin:1,look:.5,pupil:[.6,tg>2.6?.6:-.1],lid:.3,mouth:'rest'};
  else if(tg<6.4){ x=330; o={pin:1,look:.55,pupil:[.6,0],mouth:'rest',lid:.35,front:[1,(f>>1)%2?96:84]} }
  else if(!done){ x=mix(330,412,reach); o={pin:1,look:.62+reach*.75,pupil:[.5,0],mouth:kissing?'none':'kiss',lid:kissing?0:.5,blink:kissing||(tg>7.4&&tg<7.8)?1:0,tilt:lean,headTilt:lean*.5} }
  else if(bef('i3')) o={pin:1,look:0,lid:.34,mouth:'smile',pupil:[0,0],armL:NOW<G?0:50,front:NOW<G-.2?[-1,-112]:undefined}, x=310;
  else { x=310; o={look:0,lid:.3} }
  if(z>0) o={pin:1,look:0,mouth:'rest',lid:.3,pupil:z>2.4?[.8,0]:[0,-.2]};
  const gx=z>2?640:720, p=glow?(NOW>b+.5?[-1,.1]:[0,0]):[0,0];
  const flash=glow&&NOW<G+.25, GN=top=>!top?'':glow?gnome(gx,1300,1.42,{glow:1,pupil:p}):dim(gnome(gx,1300,1.42,{pupil:tg>5&&tg<6.4&&(f>>1)%2?[.2,0]:[0,0]}),DUSK);
  return {art:dim(close(),DUSK)+GN(0)+dim(actor(f,'milo',x,1290,1.35,{...o,...(NOW>=b&&z<=0?{look:0}:{})}),DUSK)+GN(1)+(kissing?dim(pucker(630,1096,(f>>1)%2),DUSK):'')+(flash?`<rect x="-300" y="-300" width="1700" height="2600" fill="#9dff5e" opacity=".35"/>`:''),
    cam:tg<2.6?FULL:tg<3.4?[720,1030,1.7]:tg<6.4?[520,1010,1.2]:!done?(kissing?[570,1040,2.1]:[540,1020,1.45]):[520,1010,1.2]}};

// ===== scene 3: walking home =====
const lampP=(x)=>poly(`${x-10} 1130L${x-5} 470H${x+7}L${x+12} 1130`,'#3c4048')+ln(`M${x} 474q10 -50 80 -44`,13)+poly(`${x+66} 418L${x+122} 420L${x+134} 452H${x+58}`,'#3c4048');
const glowP=x=>`<path d="M${x+66} 452H${x+128}L${x+330} 1230H${x-150}Z" fill="#ffe9a0" opacity=".13"/><ellipse cx="${x+96}" cy="456" rx="34" ry="11" fill="#fff0b4"/>`;
const night=sc=>sett(5,rc(-300,1400,'#55688f')+`<circle cx="850" cy="360" r="74" fill="#fff6d0"/><circle cx="826" cy="342" r="12" fill="#e4d9ac"/><circle cx="872" cy="384" r="17" fill="#e4d9ac"/>`+[[120,260],[330,380],[560,240],[1010,220],[220,480],[690,460]].map(([x,y])=>`<path d="M${x} ${y-9}L${x+3} ${y-2}L${x+10} ${y}L${x+3} ${y+3}L${x} ${y+10}L${x-3} ${y+3}L${x-10} ${y}L${x-3} ${y-2}Z" fill="#fff6d0"/>`).join('')
  +g(`translate(${-sc*.6} 0)`,house(-200,980,360,330,'#9a8468','#5b4a52',[1])+house(260,980,300,400,'#7f8f86','#6e4a40')+house(660,980,420,310,'#a8785a','#4f4654',[0,2])+house(1180,980,330,370,'#8a7a9a','#5b4a52',[2])+house(1600,980,400,320,'#9a8468','#4f4654')+house(2080,980,340,380,'#7f8f86','#5b4a52',[1])));
const hedge=sc=>sett(6,g(`translate(${-sc} 0)`,`<path d="M-400 1190V960${[...Array(26)].map((_,i)=>`q${50+(i*7)%14} -${34+(i*13)%22} ${110} ${(i%3)*4-4}`).join('')}V1190Z" fill="#5f7a42" ${st()}/>`+[...Array(22)].map((_,i)=>ln(`M${-280+i*121} ${1010+(i*37)%90}q12 -14 24 0`,4,'#4a6236')).join('')+[90,1050,2000].map(lampP).join(''))+rc(1130,120,'#a39d92')+g(`translate(${-sc} 0)`,[...Array(16)].map((_,i)=>ln(`M${-260+i*190} 1134L${-290+i*190} 1248`,3,'#837d74')).join(''))+rc(1250,900,'#6d6b70')+rc(1240,22,'#b9b3a6',4));
const WK={gusto:[165,1230,.98],benny:[925,1230,.98],sofia:[395,1330,1.12],milo:[675,1330,1.12]};
SCENES.walk=(f,t)=>{ const b=B0('x1'), e=E0('x1'), sw=SH.walk[0], u=Math.min(NOW,b+.25)-sw, sc=Math.floor(u*6)/6*150, go=NOW<b+.25, m=k=>Math.floor(NOW*6+k)%2, z=NOW-e, q=NOW-E0('i4');
  const wk=k=>go?{tilt:m(k)?5:-5,hop:m(k)?9:0}:{}, drum=Math.floor(f/9)%2;
  const O={gusto:go?{...wk(0),front:[1,drum?-112:-66,'drum'],mouth:chew(f,4),look:.3}:{holdR:'drum'},sofia:{...wk(1),...(go?{look:.35,lid:.3}:{})},milo:{...wk(0),...(go?{look:.35,mouth:(f>>4)%2?'smile':'kiss',lid:.3}:{})},benny:{...wk(1),...(go?{look:(f>>3)%2?.6:-.6,mouth:'wobble',brow:[12,-18]}:{})}};
  let all={}; if(!go&&bef('b2')) all={pin:1,mouth:'rest',lid:0,tilt:0,look:z>2.9?0:0,pupil:z<.5?[0,0]:z<1.2?[-.95,0]:z<1.9?[.95,0]:[0,0]};
  if(all.pin){ for(const k in O) O[k]={...O[k],...all}; if(z>2.9){ O.gusto={...O.gusto,look:.6,pupil:[.8,0]};O.sofia={...O.sofia,look:.6,pupil:[.8,0],lid:.35};O.benny={...O.benny,look:-.6,pupil:[-.8,0]};O.milo={...O.milo,pupil:z>3.3?[.8,0]:[0,0]} } if(z>1.9&&z<2.9) O.gusto={...O.gusto,front:[1,-112,'drum'],holdR:0,mouth:z>2.4&&z<2.65?'small':'rest'} }
  const A={...WK}; let extra={};
  if(q>.15){ const r1=u2(q,.15,.95), back=q>1.35, r2=u2(q,1.35,2.5), x=back?mix(1300,-300,r2):mix(WK.milo[0],1300,r1), d=back?-1:1;
    A.milo=[x,back?1420:1330,back?1.2:1.12]; O.milo={pin:1,mouth:'yell',look:d*.6,lid:0,eye:1.15,tilt:m(0)?9:-9,hop:m(0)?22:0,armL:m(0)?160:130,armR:m(0)?130:160};
    const dx=Math.sign(x-540)*.8; for(const k of ['gusto','sofia','benny']) O[k]={...O[k],pin:1,mouth:'rest',lid:.3,look:dx*.7,pupil:[dx,0]} }
  // who's that behind the hedge
  const pk=T0(t,0,[1.5,.5],[1.67,1],[2.9,.5],[3.05,0]), lp=NOW>b-.1&&z<.35?1:pk, gx=NOW>b-.1?520:300;
  const lipsUp=lp?g(`translate(${gx} ${NOW>b-.1?1180-lp*420:1110-lp*290})`,NOW>b-.1?phantom(0,0,.8,f,{lid:.35}):lips('rest',.9)):'';
  const bg=dim(night(sc),NIGHT)+dim(lipsUp,[.78,.82,.98])+(q>-1.4||(NOW>B0('b2')-.2)?dim(gnome(535,965,.56,{}),NIGHT):'')+dim(hedge(sc),NIGHT);
  const L=put(A,O); return {art:bg+dim(stage(f,q>1.35?[L[0],L[1],L[2],L[3]]:L),[.72,.76,.94])+g(`translate(${-sc} 0)`,[90,1050,2000].map(glowP).join('')),
   cam:cams(WIDE,[e+1.9,[165+100,1080,1.9]],[e+2.9,WIDE],['b2',[800,1100,1.6]],['i4',[675,1130,1.75]],[E0('i4')+.1,WIDE])}};

// ===== scene 4: bedroom =====
const pillow=(x,y,r)=>g(`translate(${x} ${y}) rotate(${r})`,cutp(6,paper(`<path d="M-110 -50Q-124 -70 -96 -66Q0 -84 96 -66Q124 -70 110 -50Q122 0 110 50Q124 72 96 64Q0 82 -96 64Q-124 72 -110 50Q-122 0 -110 -50Z" fill="#ece6d4" ${st()}/>`+ln('M-70 -40q20 14 6 34M60 40q-20 -14 -6 -30',4,'#b9b09a'))));
const room=(o={})=>sett(7,rc(-300,1500,'#7f93b8')+[...Array(12)].map((_,i)=>poly(`${-280+i*140} -300L${-272+i*140} 1000H${-232+i*140}L${-236+i*140} -300`,'#8b9fc4',0)).join('')
  +box(700,330,280,330,'#2f4470',8)+`<circle cx="900" cy="420" r="34" fill="#fff6d0"/>`+ln('M840 330V660M700 500H980',12,'#e6dcc0')+poly('650 320L690 300L740 310Q730 480 670 640L640 640','#a8553f')+poly('1000 304L1040 320L1050 650L1000 640Q960 470 950 312','#a8553f')
  +g(`rotate(${o.pic||0} 300 360)`,poly('150 330L420 318L428 560L156 566','#f2e6b0')+hand(176,392,54,'MILO #1',INK,-2)+`<circle cx="290" cy="470" r="50" fill="#e2ab7c" ${st(4)}/><path d="M236 460l10 -60l26 24l20 -34l20 34l28 -20l4 56z" fill="#7a3524" ${st(4)}/>`+ln('M272 476h2M306 476h2M268 496q20 14 42 0',6))
  +hand(480,420,34,'to do:','#f2e6b0',-4)+hand(480,462,34,'be awesome','#f2e6b0',-2)+rc(1010,1300,'#8a6a4e')+rc(985,30,'#e6dcc0',4)
  +poly('40 1010L52 820H190L200 1010','#8d5a3a')+ln('M50 912h146',4)+`<path d="M90 820l-12 -14h70l-12 14z" fill="#5a4a3a" ${st(4)}/><path d="M76 806L92 720H136L152 806Z" fill="#e8c860" ${st(4)}/>`
  +`<path d="${scallop(3,1,1,2)}" fill="none"/>`+poly('380 1130L372 800Q640 700 930 800L926 1130','#8d5a3a')+poly('420 1100L414 838Q650 756 890 838L886 1100','#a8724a',4));
const lump=(x,h,sh)=>sett(8,poly(`330 1700L320 1120Q340 1080 ${x-230} 1086Q${x-190} ${1086-h} ${x+sh} ${1080-h}Q${x+190} ${1086-h} ${x+230} 1086Q940 1080 966 1120L980 1700`,'#a63d33')+[[430,1210],[600,1300],[800,1190],[880,1400],[480,1440],[690,1500],[570,1130]].map(([a,b],i)=>`<path d="M${a} ${b-26}l8 17l19 2l-14 13l4 19l-17 -9l-17 9l4 -19l-14 -13l19 -2z" fill="#f2c230" ${st(3)}/>`).join('')+ln('M330 1180Q640 1140 970 1184',5,'#7a2822'));
const peep=(x,y,px,py,bl)=>`<path d="M${x-120} ${y+44}Q${x-110} ${y-66} ${x} ${y-70}T${x+120} ${y+44}Q${x} ${y+74} ${x-120} ${y+44}Z" fill="#2a1418" ${st()}/>`+[-1,1].map(d=>bl?ln(`M${x+d*42-34} ${y}q34 14 68 0`,5,'#e2ab7c'):`<ellipse cx="${x+d*42}" cy="${y}" rx="40" ry="44" fill="#fff" ${st(3)}/><circle cx="${x+d*42+px*22-d*8}" cy="${y+py*24}" r="7" fill="${INK}"/>`).join('');
SCENES.bed=(f,t)=>{ const b=B0('x2'), e=E0('i5'), z=NOW-e, sh=(f>>1)%2?5:-5, out=NOW>b-1.1;
  // lips first, then the rest of her
  const gone=z>4.6, fx=mix(-40,330,u2(t,5.6,7.4)), lipsOnly=t>4.2&&t<5.6;
  let gh=''; if(lipsOnly) gh=g(`translate(${mix(-150,120,u2(t,4.2,4.8))} 720)`,lips((f>>3)%2?'kiss':'rest',1.05));
  else if(t>=5.6&&!gone) gh=phantom(z>2.9?mix(330,480,u2(z,2.9,3.4)):fx,z>2.9?820:700,1.12,f,{pupil:out||t>7.4?z>1.7?z>2.9?[.7,.8]:[0,0]:z>.6?[-.4,-.4]:[.8,.6]:[.5,0],mouth:z>3.5&&z<4.2?'kiss':undefined,tilt:t>7.4&&z<0?8:0,hand:t>7.6&&!out?1:undefined,lid:z>1.7&&z<2.9?.6:.4});
  const pk=u2(z,.05,.45), pf=u2(z,.45,1.0), pil=z>.05?(z<.45?pillow(mix(600,330,pk),mix(960,690,pk),-pk*200):z<1?pillow(mix(330,280,pf),mix(690,420,pf),-200-pf*130):pillow(mix(280,420,u2(z,1.0,1.5)),mix(420,1130,u2(z,1.0,1.5)),-330-u2(z,1,1.5)*30)):'';
  const milo=(o)=>pj(()=>actor(f,'milo',650,1160,1.3,{sit:1,noShadow:1,...o}));
  const inBed=out&&z<.75; let run=''; if(z>=.75&&z<1.9){ const k=u2(z,.75,1.6), m=Math.floor(NOW*6)%2; run=pj(()=>actor(f,'milo',mix(700,1400,k),1500,1.35,{pin:1,mouth:'yell',lid:0,eye:1.15,look:.6,tilt:m?9:-9,hop:m?24:0,armL:m?160:130,armR:m?130:160})) }
  const lit=s=>dim(s,ROOM), head=inBed?milo(bef('x2')?{pin:1,mouth:'rest',lid:0,eye:1.14,look:-.4,pupil:[-.7,-.4]}:z>0?{pin:1,mouth:'yell',look:-.5,lid:0,eye:1.15,armL:z<.4?150:60,armR:20}:{look:-.45,pupil:[-.6,-.3],lid:0,eye:isT('x2')?1.18:1.1}):'';
  const pup=t<2?[0,0]:T0(t,[0,0],[2.2,[-1,0]],[2.8,[1,0]],[3.4,[0,0]],[4.4,[-1,-.3]],[5.4,[0,.3]],[7.6,[-.8,-.8]]);
  return {art:lit(room({pic:z>1?-14:0}))+(NOW>0?dim(gnome(885,672,.42,{pupil:[-.6,0]}),[.4,.46,.74]):'')+`<path d="M70 800L160 800L330 1500H-140Z" fill="#ffe9a0" opacity=".10"/>`
     +(z<.05&&t>3?'':'')+(z<.05?lit(pillow(800,1010,6)):'')+dim(gh,[.86,.9,1])+lit(head)+lit(inBed||z>0?lump(650,z>.75?0:30,0):lump(620,330,t<5.2||t>7.7?sh:0))+(!out&&z<0?lit(peep(620+(t<5.2?sh:0),950,pup[0],pup[1],t>4.9&&t<5.4)):'')+lit(run)+(z>.05?lit(pil):''),
   cam:t<2?FULL:t<4.1?[620,960,1.9]:cams(FULL,[b-1.1,[500,900,1.35]],['x2',[480,880,1.4]],['i5',[650,960,1.7]],[e+.02,FULL],[e+1.75,[430,830,1.35]])}};

// ===== scene 5: garage =====
const shelfCan=(x,y,c,k=1)=>g(`translate(${x} ${y}) scale(${k})`,`<path d="M-30 0L-32 -66H32L30 0Z" fill="#a9adb0" ${st(4)}/><path d="M-32 -50q16 26 32 6t32 6v24h-64z" fill="${c}" ${st(3)}/>`);
const board=drawn=>g('translate(560 610) rotate(-2)',poly('-190 -190L186 -200L196 190L-184 196','#c9a26a')+(drawn?ln('M-150 -20q-4 -80 50 -80t52 78l-20 -16l-16 18l-18 -18l-18 20z',6,'#3a2a5a')+`<circle cx="-116" cy="-56" r="5" fill="#3a2a5a"/><circle cx="-88" cy="-56" r="5" fill="#3a2a5a"/>`+ln('M-122 -30q20 -14 40 0q-20 16 -40 0',5,'#c0407a')+ln('M-20 -46H50M34 -62l18 16l-18 16',6,'#3a2a5a'):'')+ln('M80 -10l-8 -60l20 18l14 -26l14 26l20 -16l-4 58q-28 24 -56 0M96 -24h2M120 -24h2',5,'#7a3524')+hand(-160,-126,46,'THE PLAN','#3a2a5a',-1)+hand(-60,40,34,'? ? ?','#c0407a',4)+hand(-160,96,32,'1. ghost','#3a2a5a',1)+hand(-160,134,32,'2. ???','#3a2a5a',-1)+hand(-160,172,32,'3. don’t tell mom','#c0407a',1));
const garage=()=>sett(1,rc(-300,1500,'#a89a86')+[330,520,710,900].map(y=>ln(`M-300 ${y}H1400`,3,'#8d806e')).join('')+box(770,330,250,220,'#33456a',8)+ln('M895 330V550',9,'#e6dcc0')+poly('20 420H330V444H20','#7d5532')+shelfCan(80,420,'#c5412f')+shelfCan(162,420,'#3d86b8',.9)+shelfCan(250,420,'#f2c230',1.05)+poly('20 640L330 634V658L20 664','#7d5532')+box(40,560,120,80,'#c9a26a',4)+hand(50,612,32,'junk',INK,-2)+box(180,540,124,98,'#b98f58',4)+hand(188,600,28,'good junk',INK,2)
  +ln('M1000 640V900M1040 630V900M960 650V880',12,'#6b4a30')+poly('940 640H1020L1010 600H952','#8d9298',4)+`<circle cx="830" cy="880" r="92" fill="none" ${st(16,'#3a3640')}/><circle cx="830" cy="880" r="10" fill="#8d9298" ${st(4)}/>`+ln('M830 790V970M740 880H920M768 816L892 944M892 816L768 944',2,'#8d9298')+rc(1000,1300,'#8f8b86')+`<path d="M380 1250q60 -40 130 -8t120 30t-60 40t-150 -10t-40 -52z" fill="#6f6b68"/>`+ln('M540 -300V250',6)+`<path d="M516 250H564L570 290H510Z" fill="#3a3640" ${st(4)}/>`);
const GR={sofia:[190,1150,1.05],gusto:[895,1160,1.02],milo:[395,1470,1.06],benny:[705,1470,1.06]};
const crate=(x,y,k,c)=>g(`translate(${x} ${y}) scale(${k})`,cutp(6,poly('-110 0L-104 150H106L112 0',c)+ln('M-108 50H110M-106 100H108',4)));
SCENES.garage=(f,t)=>{ const z=NOW-E0('b3'), bt=Math.floor(f/11)%2;
  let O={sofia:t<1.6?{pin:1,look:.5,pupil:[.7,-.4],mouth:'rest',armR:(f>>1)%2?128:116,lid:.2}:{lid:.2},gusto:{front:[1,bt&&!isT('g2')?-112:-62,'slice'],mouth:M('g')!=='rest'?M('g'):chew(f,4)},milo:{lid:0,brow:[10,-14]},benny:{}};
  if(z>0){ const gl={pin:1,look:.6,pupil:[.85,-.1],mouth:'rest',lid:z>2.4?0:.34,brow:z>2.4?[14,-6]:undefined}; O.sofia={...gl};O.milo={...gl};O.benny={...gl,look:.55};
    const hid=z>4.0; O.gusto={pin:1,mouth:z<1.2?chew(f,3):'rest',lid:z>1.2&&z<2.4?0:.2,pupil:z<1.2?[-.4,0]:T0(z,[0,0],[1.6,[-.9,0]],[2.0,[.9,0]],[2.4,[0,0]],[3.7,[-.7,0]]),...(hid?{armR:-24,brow:[12,-14],headTilt:-5}:{front:[1,z<1.2?-108:-70,'slice']})} }
  return {art:garage()+dim(gnome(830,556,.46,{pupil:[-.5,.2]}),[.45,.5,.75])+board(1)+`<circle cx="540" cy="318" r="34" fill="#fff0b4"/><path d="M500 320L-200 1500H1280L580 320Z" fill="#ffe9a0" opacity=".10"/>`+stage(f,put({sofia:GR.sofia,gusto:GR.gusto},O))+crate(395,1432,1.05,'#8d5a3a')+crate(705,1432,1.05,'#7f6a48')+stage(f,put({milo:GR.milo,benny:GR.benny},Object.fromEntries(Object.entries(O).map(([k,v])=>[k,{sit:1,noShadow:1,...v}])))),
   cam:t<1.6?FULL:cams([555,640,2.2],['s2',[300,900,1.72]],['g2',[830,900,1.72]],['b3',[705,1250,1.6]],[E0('b3')+.1,FULL],[E0('b3')+1.2,[810,1000,1.8]],[E0('b3')+2.4,[420,1130,1.35]],[E0('b3')+3.6,[800,1000,1.6]],[E0('b3')+4.6,FULL])}};

// ===== scenes 6 and 7: backyard =====
const back=()=>sett(2,rc(-300,1400,'#55688f')+`<circle cx="230" cy="380" r="70" fill="#fff6d0"/><circle cx="252" cy="396" r="14" fill="#e4d9ac"/>`+[[420,280],[640,380],[930,260],[80,240],[1000,480]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5" fill="#fff6d0"/>`).join('')+house(760,960,460,420,'#a8785a','#4f4654',[1])+treeT(560,980,1.5,'#6f8a45')
  +[...Array(15)].map((_,i)=>poly(`${-200+i*96} 1080L${-198+i*96} ${790+(i*17)%26}H${-112+i*96}L${-110+i*96} 1080`,['#9a7a52','#8f7049','#a5845a'][i%3],4)).join('')+ln('M-300 640Q200 720 640 660',4)+[[40,684],[230,700],[430,694]].map(([x,y],i)=>i===0?poly(`${x} ${y}h84l-6 70h-30l-6 -34l-8 34h-30`,'#ece6d4',4):i===1?poly(`${x} ${y}h30l4 90l34 10l-8 24h-60`,'#c5412f',4):poly(`${x} ${y}h110l-4 60l-50 14l-52 -14`,'#6f8fb8',4)).join('')+rc(1070,1300,'#7d9444')+weeds(60,1110,9,'#5f7a35')+weeds(640,1100,12,'#5f7a35')+weeds(940,1330,8,'#5f7a35')+`<ellipse cx="900" cy="1500" rx="120" ry="28" fill="#6b8238"/>`);
const pie=(x,y,k,n,open=1)=>g(`translate(${x} ${y}) scale(${k})`,cutp(5,open?poly('-150 -26L-130 -210L136 -206L150 -26','#d8cba4')+hand(-86,-100,46,'PIZZA','#b23a2e',-2)+poly('-160 40L-150 -26H150L162 40','#c9b98f')+(n>0?`<ellipse cy="2" rx="118" ry="26" fill="#b8793a" ${st(4)}/><ellipse cy="-2" rx="104" ry="21" fill="#f0c25a" ${st(3)}/>`+[[-60,-6],[-20,6],[24,-8],[62,2],[2,-12]].slice(0,n).map(([a,b])=>`<ellipse cx="${a}" cy="${b}" rx="13" ry="7" fill="#b23a2e" ${st(3)}/>`).join(''):`<circle cx="-30" cy="6" r="5" fill="#b8793a"/><circle cx="40" cy="12" r="4" fill="#b8793a"/>`):poly('-150 0V-40H150V0','#d8cba4')+hand(-60,-10,34,'PIZZA','#b23a2e')));
const hideB=(k=1)=>bush(140,1370,1.5,'#6f8a45')+bush(440,1430,1.3,'#648040',-1);
const BK={sofia:[125,1300,.95],benny:[505,1310,.95],milo:[312,1360,1.05]}, moonK=[.76,.8,.96];
SCENES.pizza=(f,t)=>{ const b=B0('x3'), z=NOW-E0('x4'), L=s=>dim(s,moonK), m=Math.floor(NOW*6)%2, S0=SH.pizza[0];
  const glare={pin:1,lid:.42,look:.5,pupil:[.8,-.1],mouth:'rest'}, wow={pin:1,lid:0,look:.5,pupil:[.8,-.3],mouth:'small',eye:1.1}, gh=t>6.7;
  const kids=o=>stage(f,put(BK,{},o))+hideB();
  // Gus says goodbye to a pizza
  let gus='',box=0; const w1=waddle(330,700,S0+.1,S0+1.4), w2=waddle(700,430,S0+5.6,S0+6.5);
  if(t<1.5) gus=actor(f,'gusto',w1.x,1390,1.1,{...w1.o,pin:1,look:.4,mouth:'smile',lid:.3,armL:60,armR:60})+(t<1.5?pie(w1.x,1330-(w1.o.hop||0),.8,5,0):'');
  else if(t<5.6){ box=1; const got=t>3.5&&t<5.2; gus=actor(f,'gusto',700,1370,1.1,{pin:1,lid:t<3.5?.1:.2,mouth:t<2.2?'smile':t<3.5?'frown':t<4?'smile':t<5?chew(f,2):'frown',pupil:t>=5?[-.8,0]:[0,.8],brow:t>2.2&&t<3.5?[14,-16]:undefined,...(got?{front:[1,t<3.8?-60:-110,t>4.0?'bitten':'slice']}:{})}) }
  else if(t<6.6){ box=1; gus=actor(f,'gusto',w2.x,1420,1.08,{...w2.o,pin:1,look:.5,mouth:'frown',pupil:[.8,.3]}) }
  else box=1;
  const px=770,py=1480, n=t<3.5?5:NOW<b-1.6?4:z>.7?0:3, bite=t>9.7, u=u2(t,6.7,8.4);
  let gst=''; if(gh){ const x=mix(1300,760,u), y=mix(560,980,u), eat=NOW>=b-1.6&&NOW<b-1.0, smile=NOW>=b-.75&&NOW<b;
    gst=phantom(x,y,1.1,f,{pupil:u<1||NOW<b-1.6?[-.2,.9]:isT('i6')||(aft('x3')&&bef('x4'))?[-.9,.3]:[0,.1],lid:NOW>b-1.6?.2:.4,mouth:smile?'smile':eat?((f>>1)%2?'open':'kiss'):NOW>=b-1.0&&NOW<b?'rest':z>0?(z<.7?'open':z<1.3?((f>>1)%2?'small':'rest'):'smile'):t>8.5&&t<9.2?'kiss':undefined,hand:NOW>b-1.7&&z<.7?1:undefined,hold:NOW>b-1.7?PROPS[NOW>b-1.2?'bitten':'slice']:0,tilt:t>8.5&&t<9.2?6:0}) }
  const kid=t<3.5?{pin:1,look:.5,pupil:[.8,0],mouth:'rest',lid:.1}:t<6.6?glare:wow, talk=isT('i6'), kidsArt=talk?stage(f,put({sofia:BK.sofia,benny:BK.benny,milo:[312,1310,1.05]},{sofia:wow,benny:wow,milo:{look:.4,pupil:[.6,-.2],lid:.1}}))+hideB():kids(kid);
  const gp=t>=6.6?actor(f,'gusto',talk?585:395,1490,.95,{pin:1,look:.4,pupil:[.8,0],mouth:'frown',lid:.3})+bush(talk?590:400,1590,1.15,'#6f8a45'):'';
  return {art:dim(back(),NIGHT)+gst+L(gus)+L(kidsArt)+L(gp)+(box?L(pie(px,py,.92,n)):''),
   cam:t>4.0&&t<5.0?[312,1130,1.6]:t<1.5?FULL:t<5.6?[700,1220,1.45]:cams(t<8.5?FULL:[770,1040,1.4],['x3',[770,1010,1.5]],['i6',[320,1120,1.6]],['x4',[770,1010,1.5]])}};
const TW={sofia:[180,1230,1.0],gusto:[905,1230,1.0],benny:[430,1210,.95],milo:[640,1340,1.2]};
SCENES.twist=(f,t)=>{ const b=B0('z1'), e=E0('z1'), s=B0('i7'), z=NOW-E0('g3'), L=x=>dim(x,moonK), bg=dim(back(),NIGHT), yd=[540,1080,1.12];
  if(t<2.5){ const k=u2(t,.9,2.0), up={pin:1,pupil:[0,-.8],mouth:'smile',lid:0,armR:(f>>2)%2?150:120};
    return {art:bg+(t<2.1?phantom(560,720-k*260,1.0-k*.15,f,{mouth:t<.9?'smile':'kiss',fade:.95-k*.9,hand:1,tilt:(f>>2)%2?5:-5}):'')+L(stage(f,put(TW,{gusto:{pupil:[0,.8],mouth:'frown',armR:0}},up))+pie(300,1440,.7,0)),cam:[540,900,1]} }
  if(t>4.7&&t<5.8) return {art:bg+L(stage(f,put({sofia:[250,1290,1.2],gusto:[830,1290,1.2],benny:[540,1330,1.2]},{sofia:{pin:1,mouth:'smile',lid:.3,armR:(f>>2)%2?150:110},benny:{pin:1,mouth:'smile',lid:0,armL:150,armR:(f>>2)%2?110:150},gusto:{pin:1,lid:.6,mouth:'frown',pupil:[0,.6]}}))+''),cam:[540,1040,1.15]};
  if(NOW>=B0('g3')-.15&&z<.7) return {art:bg+L(stage(f,put({sofia:[250,1230,1.05],benny:[850,1230,1.05],gusto:[545,1320,1.25]},{sofia:{pin:1,lid:.5,mouth:'rest',look:-.2,pupil:[-.5,0]},benny:{pin:1,mouth:'wobble',lid:0,eye:1.15,brow:[16,-16],pupil:[-.5,0]},gusto:{front:[1,-58,'slice'],lid:.4,...(z>0?{pin:1,mouth:'smile'}:{})}}))),cam:[545,1090,1.35]};
  if(z>=.7){ const k=u2(z,.7,2.3), m=Math.floor(NOW*6)%2, x=mix(300,1500,k); return {art:bg+L(actor(f,'milo',x,1320,1.2,{pin:1,mouth:'yell',look:.6,lid:0,eye:1.15,tilt:m?9:-9,hop:m?24:0,armL:m?160:130,armR:m?130:160}))+gnome(x-430,1330-(m?70:0),1.1,{glow:1,pupil:[.7,0],smile:1,tilt:m?6:-6}),cam:[540,870,1]} }
  const here=t>5.8, turn=NOW>e+1.0, scream=NOW>=s-.05;
  const milo=scream?{pin:1,mouth:'yell',lid:0,eye:1.2,brow:[20,-14],look:0,pupil:[0,0],armL:(f>>1)%2?150:120,armR:(f>>1)%2?120:150,hop:(f>>1)%2*12}:t<4.7?{pin:1,look:0,...(t<3.3?{mouth:'oh',lid:.8,headY:8}:{mouth:'smile',lid:.3,front:t<4?[1,-150]:undefined})}:NOW<b?{pin:1,mouth:'smile',lid:.3,pupil:[0,0]}:NOW<e+.4?{pin:1,mouth:'rest',lid:0,pupil:[0,0]}:{pin:1,mouth:turn?'wobble':'rest',lid:0,eye:1.12,look:turn?.6:0,pupil:[.9,turn?-.1:0]};
  return {art:bg+(here?gnome(765,1190,1.25,{glow:1,smile:NOW>e+.2||NOW<b,pupil:[-.8,.1]}):'')+L(scream?puppet('milo',{x:440,y:1360,s:1.35,...milo}):actor(f,'milo',440,1360,1.35,milo)),cam:scream?[440,1100,1.75]:[560,1010,1.25]}};
SCENES.black=()=>({raw:'<rect width="1080" height="1920" fill="#000000"/>'});
}
