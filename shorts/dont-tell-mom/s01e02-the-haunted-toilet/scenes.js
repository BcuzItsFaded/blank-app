// "The Haunted Toilet". Watch Milo's backpack from the hallway chase on.
{
const PUR='#73549a', PUR2='#5a3f7c', V=()=>M('v'), jit=(f,k)=>(f>>1)%2?k:-k;
const twist=(x,y,r,s)=>g(`translate(${x} ${y}) rotate(${r})`,s);

// ---- the monster. o: up 0..1, lid, pupil, mouth, eye, arms [l,r] degrees, specs, brow
const mMouth=m=>{ const h={small:26,ee:20,oh:62,open:70,wide:104,roar:150,yawn:120}[m]; const w={oh:60,small:62,ee:84,open:88,wide:104,roar:118,yawn:70}[m];
  if(m==='kiss'||m==='chew') return `<path d="M-50 -4Q-20 ${m==='chew'?18:-14} 0 0T50 -4" fill="none" ${st(8)}/><path d="M22 2l8 -26l16 20z" fill="#efe6c4" ${st(4)}/>`;
  if(m==='smile') return `<path d="M-96 -22Q0 66 96 -22Q0 14 -96 -22Z" fill="#2a1030" ${st(6)}/><path d="M-60 -6l12 26l18 -16zM36 4l10 22l18 -30z" fill="#efe6c4" ${st(4)}/>`;
  if(!h) return `<path d="M-86 -2Q-40 14 0 0T86 -4" fill="none" ${st(8)}/><path d="M-52 6l10 -30l20 26zM30 2l14 -34l16 30z" fill="#efe6c4" ${st(4)}/>`;
  return `<path d="M${-w} -14Q0 -34 ${w} -14Q${w*.8} ${h} 0 ${h}T${-w} -14Z" fill="#2a1030" ${st(6)}/><path d="M${-w*.6} ${h*.72}Q0 ${h*.4} ${w*.6} ${h*.72}Q0 ${h*1.12} ${-w*.6} ${h*.72}Z" fill="#c9577a"/><path d="M${-w*.74} -20l12 ${h*.34}l16 ${-h*.36}zM${-w*.1} -25l10 ${h*.26}l14 ${-h*.26}zM${w*.46} -22l12 ${h*.36}l16 ${-h*.34}z" fill="#efe6c4" ${st(4)}/><path d="M${-w*.42} ${h*.9}l14 ${-h*.36}l16 ${h*.42}zM${w*.2} ${h*.94}l12 ${-h*.3}l16 ${h*.24}z" fill="#efe6c4" ${st(4)}/>`};
const mArm=(d,a,hold='')=>g(`translate(${d*112} -70) rotate(${-d*a})`,`<path d="M-28 0Q-30 -26 0 -26T28 0L24 120Q56 126 48 150L22 146L20 172L-2 150L-20 170L-24 144L-48 146Q-52 126 -24 118Z" fill="${PUR}" ${st()}/>${hold?g(`translate(0 150) rotate(${d*a})`,hold):''}`);
const beast=(x,y,s,f,o={})=>{ const m=o.mouth||(V()!=='rest'?V():'rest'), lid=o.lid??.28, [px,py]=o.pupil||[0,0], k=o.eye||1, b=(f>>2)%2?3:0;
  const eye=d=>`<g transform="translate(${d*46} -206)">`+(o.blink||lid>=1?`<ellipse rx="${46*k}" ry="${50*k}" fill="${PUR2}" ${st(4)}/>`+ln(`M${-44*k} 8Q0 30 ${44*k} 8`,5):`<ellipse rx="${46*k}" ry="${50*k}" fill="#ffd92e" ${st(4)}/><circle cx="${-d*12+px*22}" cy="${6+py*24}" r="${o.pin?6:9}" fill="${INK}"/><clipPath id="lid${uid}"><ellipse rx="${46*k}" ry="${50*k}"/></clipPath><g clip-path="url(#lid${uid++})"><rect x="-60" y="-70" width="120" height="${70+(-50+100*lid)*k}" fill="${PUR2}" ${st(5)}/></g><ellipse rx="${46*k}" ry="${50*k}" fill="none" ${st(4)}/>`)+'</g>';
  return g(`translate(${x} ${y-b*(o.still?0:1)}) scale(${s}) rotate(${o.tilt||0})`,cutp(7,paper((o.arms?mArm(-1,o.arms[0]):'')+`<path d="M-124 60C-160 -60 -150 -236 -74 -290Q-40 -326 -6 -300Q40 -336 74 -290C152 -236 160 -60 124 60Q98 86 66 62Q34 90 0 64Q-36 90 -68 62Q-98 86 -124 60Z" fill="${PUR}" ${st()}/><path d="M-96 40Q-110 -30 -60 -34T60 -34T96 40Z" fill="#8a6bb0"/><circle cx="-108" cy="-130" r="12" fill="${PUR2}"/><circle cx="112" cy="-150" r="15" fill="${PUR2}"/><circle cx="98" cy="-110" r="8" fill="${PUR2}"/><path d="M-20 -300q-30 -44 10 -62t44 30t30 -8" fill="none" ${st(22)}/><path d="M-20 -300q-30 -44 10 -62t44 30t30 -8" fill="none" ${st(14,'#f1ead6')}/>`+(o.arms?mArm(1,o.arms[1],o.hold):'')))+eye(-1)+eye(1)
   +(o.brow?[-1,1].map(d=>`<path d="M-34 0H34" ${st(13,PUR2)} transform="translate(${d*50} ${-272-o.brow[0]}) rotate(${-d*o.brow[1]})"/>`).join(''):'')+(o.specs?[-1,1].map(d=>`<path d="M${d*46-40} -196h80q0 48 -40 48t-40 -48z" fill="#fff" fill-opacity=".25" ${st(8,'#a63d33')}/>`).join('')+ln('M-8 -190H8',8,'#a63d33'):'')+g('translate(0 -112)',mMouth(m)))};

// ---- toilet number three, front view, origin on the floor. The monster sits between back and front
const potBack=(k,o={})=>poly('-112 -262L-118 -430H118L112 -262','#e4e0d4')+poly('-128 -424L-124 -456H124L128 -424','#efebe0')+g(`rotate(${o.handle||0} -84 -398)`,`<path d="M-84 -398H-42" ${st(17)}/><path d="M-84 -398H-42" ${st(9,'#a9adb0')}/>`)+`<ellipse cy="-226" rx="128" ry="42" fill="#efebe0" ${st()}/>`+(k>0?`<ellipse cy="${-232-104*k}" rx="118" ry="${24+96*k}" fill="#d9d4c4" ${st()}/>`:'')+`<ellipse cy="-226" rx="96" ry="27" fill="#1a1220" ${st()}/>`;
const potFront=(k,o={})=>`<path d="M-128 -226A128 42 0 0 0 128 -226Q124 -110 66 -74Q58 -40 82 0H-82Q-58 -40 -66 -74Q-124 -110 -128 -226Z" fill="#efebe0" ${st()}/><path d="M-96 -226A96 27 0 0 0 96 -226" fill="none" ${st(5)}/><path d="M-90 -150q10 40 40 60" fill="none" ${st(5,'#cfc9b8')}/>`+(k>0?'':`<path d="M-126 -232Q0 -292 126 -232Q0 -180 -126 -232Z" fill="#d9d4c4" ${st()}/>`)+(o.crack?`<ellipse cy="-212" rx="100" ry="12" fill="#ffd92e" opacity=".8"/>`:'');
const pot=(x,y,s,k,mid='',o={})=>g(`translate(${x} ${y}) scale(${s})`,cutp(5,potBack(k,o)))+mid+g(`translate(${x} ${y}) scale(${s})`,cutp(5,potFront(k,o)));

// ---- sets
const tiles=(c,l)=>rc(-300,1500,c)+[...Array(11)].map((_,i)=>ln(`M-300 ${-20+i*110}H1400`,3,l)).join('')+[...Array(16)].map((_,i)=>ln(`M${-260+i*110} -300V1100`,3,l)).join('');
const floorT=y=>rc(y,1300,'#8d8878')+[...Array(9)].map((_,i)=>ln(`M${540+(i-4)*160} ${y}L${540+(i-4)*520} 2000`,3,'#767163')).join('')+[60,150,280,460].map(d=>ln(`M-300 ${y+d}H1400`,3,'#767163')).join('');
const stallDoor=(x,n,note='')=>poly(`${x} 1040L${x+3} 500L${x+196} 504L${x+194} 1040`,'#5f7f86')+`<circle cx="${x+172}" cy="780" r="10" fill="#a9adb0" ${st(4)}/>`+hand(x+72,640,96,n,'#f1ead6',-3)+note;
const wreckT=`<path d="M860 330L980 300L1130 380L1180 700L1120 1080H730L700 760L770 560Z" fill="#2a2430" ${st()}/><path d="M820 700H1130M860 840H1150M790 960H1140" fill="none" ${st(12,'#5b4a42')}/>`+[[720,470,20],[660,620,-14],[640,300,30],[1000,240,10]].map(([x,y,r])=>g(`translate(${x} ${y}) rotate(${r})`,box(-40,-40,84,82,'#5d564e',4))).join('');
const bath=(o={})=>sett(3,tiles('#9fb09a','#889a84')+poly('-300 -300H1400V170L-300 180','#b9b39c',4)+box(420,60,260,46,'#fff3c4',4)
  +box(30,440,210,250,'#a9c0c4',7)+ln('M60 640L190 480M90 660L220 510',5,'#c6d6d8')+poly('10 800H262L238 900H40','#e4e0d4')+`<path d="M130 800V752h40v18" fill="none" ${st(18)}/><path d="M130 800V752h40v18" fill="none" ${st(10,'#a9adb0')}/>`+poly('110 900H168L160 1090H118','#d2cdbf')+hand(36,410,34,'wash them.','#4a5a4a',-2)
  +(o.wreck?wreckT:poly('808 1090V476L1052 470V1090','#7d8f80')+poly('1040 1090L1048 480L1140 520V1130','#5f7f86'))
  +stallDoor(328,'1',box(400,720,96,60,'#f1ead6',3)+hand(408,758,28,'closed',INK,-3))+stallDoor(568,'2',hand(600,760,34,'gus was here','#f0c25a',-7)+hand(610,820,30,'twice','#f0c25a',3))
  +poly('300 490L306 462L1064 456L1060 492','#4a6268')+[300,540,786,1050].map(x=>box(x,480,24,612,'#4a6268',4)).join('')+(o.wreck?'':box(870,366,110,96,'#5f7f86',4)+hand(906,440,84,'3','#f1ead6',3))+floorT(1090)+`<ellipse cx="520" cy="1300" rx="52" ry="15" fill="#4a4540" ${st(4)}/>`);
const sinks=()=>sett(4,tiles('#9fb09a','#889a84')+box(90,380,380,330,'#a9c0c4',8)+ln('M140 650L330 420M190 670L400 430',5,'#c6d6d8')+box(620,360,170,200,'#c9ced2')+hand(640,430,34,'PUSH',INK,-2)+hand(640,474,30,'(broken)','#a63d33',-3)+`<path d="M670 560h70v26h-70z" fill="#5a5a60" ${st(4)}/>`+poly('860 330L1040 322L1046 560L864 566','#f1ead6',4)+hand(880,384,38,'PLEASE',INK,-2)+hand(880,430,34,'flush.','#3a5a8a',-1)+hand(880,476,34,'just once.','#3a5a8a',-2)+hand(880,526,28,'- janitor',INK,-2)+poly('60 800H500L480 890H86','#e4e0d4')+floorT(1050));
const stall=()=>sett(5,tiles('#93a58e','#7e907a')+poly('-300 -300H96L70 1500H-300','#5f7f86')+poly('984 -300H1400V1500H1012','#557278')+hand(-6+30,560,40,'gus',"#f0c25a",-12)+box(860,900,110,84,'#c9ced2',4)+`<path d="M866 930q50 -44 96 0v80q-10 14 -24 0t-24 0t-24 0t-24 0z" fill="#f1ead6" ${st(4)}/>`+hand(200,360,44,'BEWARE','#4a2f5a',-7)+hand(690,420,36,'dont sit','#8a3a32',6)+hand(700,462,36,'here','#8a3a32',4)+rc(1190,1000,'#8d8878')+[1330,1460,1640].map(y=>ln(`M-300 ${y}H1400`,3,'#767163')).join(''));
// hallway: lockers for ever
const POST=[['READING','is free'],['LOST:','1 tooth'],['SOUP CLUB','(full)'],['BAKE SALE','bring money'],['BE NICE','or else']];
const hallway=(sc=0,n=26,o={})=>{ const a=Math.floor((sc-300)/118), X=i=>i*118;
  return sett(6,rc(-300,1500,'#d0c19a')+rc(-300,320,'#b9ab88',4)+rc(250,34,'#8c8a5a',4)+g(`translate(${-(sc%1500)} 0)`,[-1500,0,1500,3000].map(x=>box(x+60,-40,230,44,'#fff3c4',4)+box(x+800,-40,230,44,'#fff3c4',4)+poly(`${x+300} 60Q${x+540} 100 ${x+790} 56L${x+786} 176Q${x+540} 216 ${x+306} 178`,'#a63d33',4)+hand(x+340,150,74,'GO CLAMS! (please)','#f1ead6',0).replace('font-size="74"','font-size="62"')).join(''))+g(`translate(${-sc} 0)`,[...Array(n)].map((_,q)=>{ const i=a+q, x=X(i), h=((i*7)%5+5)%5; if(o.gap&&o.gap(x)) return ''; return poly(`${x} 1090L${x+2} 560L${x+114} 558L${x+116} 1090`,['#5f7f9c','#587690','#6688a4','#5f7f9c','#54718a'][h],4)+ln(`M${x+30} 610h54M${x+30} 630h54M${x+30} 650h54`,4,'#3f566c')+`<rect x="${x+84}" y="780" width="14" height="50" fill="#a9adb0" ${st(3)}/>`+(h===2?hand(x+22,900,30,'mine','#f0c25a',-8):h===4?`<circle cx="${x+50}" cy="860" r="20" fill="#c5412f" ${st(3)}/>`:'')}).join('')
   +[...Array(Math.ceil(n/3))].map((_,q)=>{ const i=Math.floor(a/3)+q, x=i*354+60, P=POST[((i%5)+5)%5]; return o.gap&&o.gap(x+60)?'':poly(`${x} 330L${x+206} ${324+(i%2)*10}L${x+210} 500L${x+4} 506`,['#e8dcb4','#d9cda8','#c9d6c0'][((i%3)+3)%3],4)+hand(x+22,396,40,P[0],INK,-2)+hand(x+26,456,38,P[1],'#a63d33',-1)}).join(''))
   +rc(1088,26,'#4f6a62',4)+rc(1110,1200,'#a3957a')+g(`translate(${-(sc%240)} 0)`,[...Array(12)].map((_,i)=>ln(`M${-300+i*240} 1114L${-520+i*240} 2000`,3,'#8c7f66')).join(''))+[1210,1380,1620].map(y=>ln(`M-300 ${y}H1400`,3,'#8c7f66')).join(''))};
const gapD=x=>x>700&&x<1010;
const door=(o,burst)=>sett(2,burst?`<path d="M690 1092L640 700L720 420L900 300L1060 420L1120 760L1060 1092Z" fill="#2a2430" ${st()}/>`+[[640,1120,14],[1010,1150,-20],[560,1200,40],[860,1190,8]].map(([x,y,r])=>g(`translate(${x} ${y}) rotate(${r})`,box(-46,-22,92,44,'#b9a984',4))).join(''):box(752,470,276,622,'#6e5a44')+(o?box(772,490,236,600,'#38443c',4)+ln('M772 640H1008M772 800H1008M890 490V1090',3,'#4a5a4e')+poly('752 474L640 436V1140L752 1092','#a0713f'):box(772,490,236,600,'#a0713f')+`<circle cx="800" cy="800" r="13" fill="#c9b050" ${st(4)}/>`+box(810,560,160,60,'#f1ead6',4)+hand(820,602,38,'bathroom',INK,-1)+poly('826 650L950 644L954 734L830 740','#e8dcb4',3)+hand(838,684,30,'#3 is',INK,-3)+hand(838,718,30,'FINE.','#a63d33',-3)));
const pack=(x,y,s,o={})=>g(`translate(${x} ${y}) scale(${s}) rotate(${o.tilt||0})`,cutp(3,paper(`<path d="M-128 -190Q-170 -120 -134 -20M128 -190Q170 -120 134 -20" fill="none" ${st(30)}/><path d="M-128 -190Q-170 -120 -134 -20M128 -190Q170 -120 134 -20" fill="none" ${st(20,'#2f4a72')}/>`+(o.open?`<path d="M-120 -240Q-110 -380 0 -384T120 -240Z" fill="#34568a" ${st()}/><ellipse cy="-236" rx="122" ry="44" fill="#1a1220" ${st()}/>`:`<path d="M-126 -230Q-120 -340 0 -344T126 -230Z" fill="#3f66a0" ${st()}/><path d="M-24 -342q0 -36 24 -36t24 36" fill="none" ${st(10)}/>`))))
  +(o.mid||'')+g(`translate(${x} ${y}) scale(${s}) rotate(${o.tilt||0})`,cutp(3,(o.open?`<path d="M-122 -236A122 44 0 0 0 122 -236L138 -20Q0 20 -138 -20Z" fill="#3f66a0" ${st()}/>`:`<path d="M-126 -232H126L138 -20Q0 20 -138 -20Z" fill="#3f66a0" ${st()}/><path d="M-124 -232H124" ${st(12)}/><path d="M-124 -232H124" ${st(5,'#c9ced2')}/>`)+poly('-84 -130H84L90 -30H-90','#34568a')+`<path d="M20 -112L-14 -76H8L-10 -44L36 -86H14L30 -112Z" fill="#f2c230" ${st(4)}/>`))
  +(o.peek?[-1,1].map(d=>`<ellipse cx="${x+d*24*s}" cy="${y-222*s}" rx="${17*s}" ry="${13*s}" fill="#ffd92e" ${st(4)}/><circle cx="${x+d*22*s}" cy="${y-220*s}" r="${4*s}" fill="${INK}"/>`).join(''):'');

// ===== title: the inside of stall three =====
SCENES.title=(f,t)=>({art:sett(3,rc(-300,2700,'#5f7f86')+ln('M-300 300Q200 330 1400 290M-300 1560Q500 1530 1400 1570',5,'#4a6268')+hand(130,760,180,'DON’T','#f1ead6',-5)+hand(220,940,180,'TELL','#f0b8c8',-3)+hand(420,1130,220,'MOM!','#f2d873',-6)+ln('M424 1168q200 -30 410 -40',9,'#f2d873')+hand(230,1300,72,'the haunted toilet','#f1ead6',-2)+hand(130,470,50,'flush twice. trust me.','#26404a',3)+hand(690,600,54,'HELP','#26404a',-10)+hand(120,1450,46,'gus was here','#26404a',-4)
   +ln('M840 800q-6 -70 54 -70t58 66q0 34 -14 54h-84q-14 -20 -14 -50zM846 790h100M870 850q26 26 56 0',7,'#c9b6e0')+`<circle cx="880" cy="826" r="7" fill="#ffd92e"/><circle cx="914" cy="826" r="7" fill="#ffd92e"/>`)
   +[...Array(3)].map((_,i)=>{const q=(t*1.1+i*.37)%1; return `<path d="M${330+i*260} ${-20+q*2000}q-14 26 0 34q14 -8 0 -34z" fill="#a9c0c4" ${st(3)}/>`}).join(''),cam:FULL});

// ===== scene 1 =====
const HL={sofia:[165,1360,1.06],milo:[425,1210,1.02],gusto:[640,1370,1.06],benny:[890,1250,1.04]};
SCENES.hall=(f,t)=>{ const e=E0('s1'), z=NOW-e, op=t>1.0, bg=o=>hallway(0,16,{gap:gapD})+door(op);
  if(isT('b1')&&bef('i1')) return single(f,'benny',bg(),{brow:[12,-18]},[860,900]);
  if(isT('i1')&&bef('g1')) return single(f,'milo',hallway(0,16),{lid:.4},[400,900]);
  if(isT('g1')&&bef('s1')) return single(f,'gusto',hallway(0,16),{holdR:'burrito',lid:NOW>B0('g1')?.55:.3,...(NOW>E0('g1')?{pin:1,mouth:'smile'}:{})},[300,900]);
  if(isT('s1')&&z<.1) return single(f,'sofia',hallway(0,16),{lid:.46},[600,900]);
  // out, caught by the toilet paper, and back in
  const x=t<1.1?null:t<1.75?mix(890,470,u2(t,1.0,1.75)):t<2.2?mix(470,890,u2(t,1.75,2.1)):t<2.6?null:mix(890,885,u2(t,2.6,3.3)), y=t<1.75?mix(1100,1430,u2(t,1.0,1.75)):t<2.2?mix(1430,1095,u2(t,1.75,2.1)):mix(1090,1250,u2(t,2.6,3.3)), back=t>=1.75&&t<2.2, go=t<3.4;
  const m=(f>>1)%2, bn=x===null?'':go?puppet('benny',{x,y,s:1.04,mouth:back?'gasp':'yell',lid:0,eye:1.15,look:back?.2:-.6,tilt:back?16:m?7:-7,hop:back?30:m?14:0,armL:back?150:m?150:110,armR:back?150:m?110:150,brow:[14,-16]}):'';
  const tp=x!==null&&t<2.2?`<path d="M890 1060Q${(890+x)/2} ${(1060+y)/2+(back||t>1.6?0:50)} ${x+30} ${y-20}" fill="none" ${st(24)}/><path d="M890 1060Q${(890+x)/2} ${(1060+y)/2+(back||t>1.6?0:50)} ${x+30} ${y-20}" fill="none" ${st(16,'#f1ead6')}/>`:'';
  const all=t<.8?{}:t<3.4?{pin:1,look:.5,pupil:[.8,0],mouth:'rest'}:z>0?{pin:1,look:.3,pupil:[.8,0],mouth:'rest',lid:.4}:{};
  const O={sofia:all,milo:{...all,...(t<.8?{mouth:'smile'}:{})},gusto:z>0?{pin:1,front:[1,z>.7&&z<1.7?-112:-60,'burrito'],mouth:z>.9&&z<1.2?'open':z>1.2?chew(f,3):'rest',lid:.3,pupil:z<.5?[-.8,0]:[0,.3]}:{...all,holdR:'burrito',mouth:t<3.4?chew(f):undefined},benny:z>0?{...all,look:-.3,pupil:[-.8,0]}:{brow:[12,-18]}};
  if(O.gusto.mouth===undefined) delete O.gusto.mouth;
  const A={sofia:HL.sofia,milo:HL.milo,gusto:HL.gusto}, tail=`<path d="M${885+40} 1246q60 20 90 -6t70 30" fill="none" ${st(24)}/><path d="M${885+40} 1246q60 20 90 -6t70 30" fill="none" ${st(16,'#f1ead6')}/>`;
  const ppl=go?(t<2.2?'':bn)+stage(f,put({milo:HL.milo,sofia:HL.sofia,gusto:HL.gusto},O))+(t<2.2?tp+bn:''):tail+stage(f,put({milo:HL.milo,benny:HL.benny,sofia:HL.sofia,gusto:HL.gusto},O));
  return {art:bg()+(t<1&&t>.6?g(`translate(${jit(f,5)} 0)`,door(false)):'')+ppl,cam:LOW}};

// ===== scene 2 =====
const EN={benny:[95,1330,1.0],gusto:[300,1420,1.08],milo:[505,1330,1.04],sofia:[730,1430,1.08]};
const eyesIn=(x,y,s,b)=>b?'':[-1,1].map(d=>`<ellipse cx="${x+d*24*s}" cy="${y}" rx="${17*s}" ry="${11*s}" fill="#ffd92e"/><circle cx="${x+d*21*s}" cy="${y}" r="${4*s}" fill="${INK}"/>`).join('');
SCENES.enter=(f,t)=>{ const S0=SH.enter[0], z=NOW-E0('v1'), flush=t>3.0&&t<4.5, po=pot(925,1096,.84,0,'',{handle:t>3.2&&t<4.1?40:0,crack:isT('v1')&&z<.3&&V()!=='rest'});
  if(isT('g2')) return single(f,'gusto',bath(),{front:[1,-62],lid:NOW>E0('g2')?.7:.4,...(NOW>E0('g2')?{pin:1,mouth:'smile',pupil:[.4,.2]}:{})},[430,900]);
  const w=k=>waddle(EN[k][0]-1000,EN[k][0],S0+.1,S0+2.5), O={}, A={};
  for(const k in EN){ const q=w(k); A[k]=[q.x,EN[k][1],EN[k][2]]; O[k]={...q.o,look:.45,pin:1,pupil:[.8,0],mouth:k==='benny'?'wobble':'rest',lid:k==='benny'?0:t>4.5?.05:.26} }
  O.sofia={...O.sofia,front:[1,96,'plunger']}; O.gusto={...O.gusto,holdR:'corndog',mouth:t<3?chew(f,4):'rest'};
  if(t>5.3&&bef('v1')){ const q=waddle(95,-40,S0+5.3,S0+6.1); A.benny=[q.x,1330,1.0]; O.benny={...q.o,pin:1,look:-.6,pupil:[-.8,0],lid:.2,mouth:'rest'} }
  if(z>.15){ A.benny=[520,1330-330,.98]; O.benny={brow:[18,-16],lid:0,eye:1.14,armL:150,armR:150,noShadow:1,hop:(f>>1)%2*6}; O.milo={pin:1,mouth:'rest',lid:.55,pupil:[0,-.8]}; O.sofia={...O.sofia,lid:0,look:.3} }
  const order=z>.15?{benny:A.benny,milo:A.milo,gusto:A.gusto,sofia:A.sofia}:A;
  const near=(NOW>=S0+3.0&&NOW<S0+4.5)||(isT('v1')&&z<.12);
  return {art:bath()+po+(near?'':stage(f,put(order,O))),cam:cams(LOW,[S0+3.0,[925,880,2.3]],[S0+4.5,LOW],['v1',[925,880,2.3]],[E0('v1')+.12,LOW])}};

// ===== scenes 3 and 4 =====
const TX=540,TY=1370,TS=1.75, HY=TY-226*TS;
const inPot=(f,k,up,o={},x=TX,y=TY,s=TS,ms=1.28)=>pot(x,y,s,k,up>0?g('',beast(x,y-226*s+ (1-up)*430*ms/1.28*1,ms,f,o)):'',o);
const clipPot=(f,up,o)=>{ const id='k'+uid++; return `<clipPath id="${id}"><path d="M-400 -900H1500V${HY}H${TX+96*TS}A${96*TS} ${27*TS} 0 0 1 ${TX-96*TS} ${HY}H-400Z"/></clipPath>`+pot(TX,TY,TS,1,`<g clip-path="url(#${id})">${up>0?beast(TX,HY+10+(1-up)*440,1.28,f,o):''}</g>`)};
const GB={benny:[165,1200,1.0],sofia:[915,1200,1.0],milo:[385,1390,1.18],gusto:[715,1390,1.18]};
SCENES.lid=(f,t)=>{ const e=E0('v3'), z=NOW-e;
  if(isT('i2')&&bef('v3')) return single(f,'milo',sinks(),{lid:.36},[300,820]);
  if(z>.25) return {art:sinks()+stage(f,put(GB,{},{pin:1,mouth:'rest',lid:.4,pupil:[0,0],headY:(f>>2)%3===0?0:9})),cam:LOW};
  const k=t<1?0:Math.ceil(u2(t,1,2.9)*6)/6, up=t<3.7?0:Math.ceil(u2(t,3.7,4.7)*5)/5, dead=isT('v3');
  const o=dead?{lid:.52,pupil:[0,0],mouth:V()!=='rest'?V():'rest'}:{lid:t<4.9?.1:.2,pupil:[0,.2],brow:isT('v2')?[8,-12]:undefined};
  return {art:stall()+(k===0?pot(TX,TY,TS,0,'',{crack:0}):clipPot(f,up,o)+(k>.5&&up===0?eyesIn(TX,HY-2,2.1*TS/1.75,t>3.1&&t<3.3):'')),cam:t<2.9?[540,980,1.12]:up===1?[540,850,1.35]:[540,900,1.15]}};
const pile=(n)=>[...Array(n)].map((_,i)=>sheet(120+((i*197)%860),1500+((i*83)%300),(i*67)%180-90,.9,['math','spelling','history','science'][i%4])).join('');
SCENES.nugget=(f,t)=>{ const S0=SH.nugget[0], e=E0('v5'), z=NOW-e, stuck=(s,x,y)=>g(`translate(${x} ${y}) scale(${s})`,PROPS.nugget);
  if(t<2.5) return single(f,'gusto',sinks(),{pin:1,front:[1,t>1.1&&t<1.9?-112:t<2.2?-64:40,'nugget'],mouth:t>1.1&&t<1.9?'kiss':'frown',blink:t>1.1&&t<1.9?1:0,lid:.3,pupil:t<1.1?[0,.8]:[0,-.1],brow:[12,-16]},[700,820]);
  if(t>5.75&&bef('v4')) return (r=>({...r,art:r.art+(t>5.85?stuck(1.5,560,905):stuck(1.5,mix(-60,560,u2(t,5.75,5.9)),mix(1300,905,u2(t,5.75,5.9))))}))(single(f,'milo',sinks(),{pin:1,lid:t>5.95?.4:0,mouth:'rest',pupil:t>5.95?[0,-.9]:[0,0],headY:t>5.85&&t<6.0?-14:0},[300,820]));
  if(isT('s2')&&bef('v5')) return single(f,'sofia',sinks(),{lid:.36},[620,820]);
  if(z>.15){ const grin=z>.75, look=z>1.3&&z<2.1, take=z>2.3, eat=z>2.95&&z<3.75;
    const all={pin:1,mouth:grin?'smile':'rest',lid:grin?.12:.3,brow:grin?[14,6]:undefined,pupil:[0,0]}, O={milo:{...all},gusto:{...all},benny:{...all},sofia:{...all}};
    if(look){ O.milo={...O.milo,look:.5,pupil:[.8,0]};O.gusto={...O.gusto,look:-.5,pupil:[-.8,0]};O.benny={...O.benny,look:.5,pupil:[.8,0]};O.sofia={...O.sofia,look:-.5,pupil:[-.8,0]} }
    if(take) O.gusto={...O.gusto,mouth:eat?'open':'smile',lid:.25,front:z<2.6?[-1,96]:[-1,eat?-104:-50,'nugget'],pupil:[-.2,.5],brow:undefined};
    if(z>3.2){ for(const k of ['milo','benny','sofia']) O[k]={...O[k],mouth:'rest',lid:.45,brow:undefined,look:k==='sofia'?-.4:.5,pupil:[k==='sofia'?-.8:.8,0]}; if(z>3.6) O.gusto={...O.gusto,mouth:'rest',pupil:[-.7,0]} }
    return {art:sinks()+stage(f,put(GB,O))+(z<2.6?stuck(1.0,398,1052):''),cam:[540,900,1.08]} }
  const inn=u2(t,2.5,3.2), ch=t>3.25&&t<4.6, froze=t>=4.6&&t<5.45, spit=t>=5.45&&t<5.75, y0=HY-140;
  const o={mouth:t<3.25?'wide':ch?((f>>1)%2?'chew':'rest'):froze?'rest':spit?'oh':undefined,lid:froze?0:ch?.4:isT('s2')?.3:.1,eye:froze?1.14:1,pin:froze,pupil:t<3.2?[mix(-.8,0,inn),mix(-.6,.6,inn)]:[0,0],brow:isT('v4')&&bef('s2')?[10,-14]:isT('v5')?[14,8]:undefined}; if(isT('v5')) o.lid=0;
  return {art:stall()+clipPot(f,1,o)+(t<3.2?twist(mix(-60,540,inn),mix(980,HY-150,inn)-Math.sin(inn*Math.PI)*380,inn*500,g('scale(1.6)',PROPS.nugget)):spit?twist(mix(540,1200,u2(t,5.45,5.75)),mix(HY-150,500,u2(t,5.45,5.75)),t*900,g('scale(2.2)',PROPS.nugget)):''),cam:isT('v5')?[540,860,1.5]:isT('v4')||t>3.25&&t<5.4?[540,860,1.35]:[540,900,1.1]}};

// ===== scene 5 =====
const FE={sofia:[130,1280,1.0],benny:[375,1240,1.0],milo:[245,1500,1.14],gusto:[560,1510,1.14]}, FX=820, FY=1240, FS=1.2, FH=FY-226*FS;
const rain=(f,n,a)=>[...Array(n)].map((_,i)=>{ const q=((f>>1)/14+i*.37)%1, x=(i*211)%1000+40; return sheet(x+Math.sin(q*9+i)*40,-80+q*2050,Math.sin(q*8+i*2)*40+i*30,a,['math','spelling','history','science','essay'][i%5])}).join('');
SCENES.feast=(f,t)=>{ const e3=E0('b3'), q=NOW-e3, v=B0('v6'), z=NOW-E0('v6'), S0=SH.feast[0];
  if(isT('i3')&&bef('b3')) return (r=>({...r,art:r.art.replace(/$/,'')+rain(f,5,1.3)}))(single(f,'milo',sinks(),{brow:[14,6]},[300,820]));
  if(isT('b3')&&q<.12) return (r=>({...r,art:r.art+rain(f,4,1.3)}))(single(f,'benny',sinks(),{brow:[14,-6]},[620,820]));
  const shake=q>.9&&q<5.6||isT('v6')&&z<.2, j=shake?jit(f,q<2.4?8:14):0, gr=q<2.4?1:T0(q,1,[2.4,1.3],[2.8,1.15],[3.0,1.6],[3.4,1.42],[3.6,2.0],[4.0,1.85],[4.2,2.45]), big=gr>1.2;
  const throwing=t<4.2||q>0&&q<.9, sheets=throwing?[...Array(7)].map((_,i)=>{ const u=((f>>1)/7+i*.29)%1, k=['sofia','benny','milo','gusto'][i%4], [x,y]=FE[k]; return sheet(mix(x+60,FX,u),mix(y-240,FH-120,u)-Math.sin(u*Math.PI)*(200+i*24),u*400+i*50,.85*(1-u*.35),['math','spelling','history','essay'][i%4])}).join(''):'';
  const m=(f>>2)%2, toss={pin:1,mouth:'smile',lid:.1,look:.45,pupil:[.8,-.1]}, O={}; let kk=0;
  for(const k in FE){ kk++; O[k]=q<.9?{...toss,armL:(m+kk)%2?120:40,armR:(m+kk)%2?60:130}:q<2.4?{pin:1,mouth:q<1.4?'smile':'rest',lid:0,pupil:q<1.6?[0,-.8]:[.2,-.6],look:.2}:{pin:1,mouth:k==='gusto'?'small':'gasp',lid:0,eye:1.12,look:.45,pupil:[.8,-.8],brow:[16,-14]} }
  if(t>2.9&&t<4.2) O.gusto={...toss,front:[1,130],mouth:'smile'};
  const mb=beast(FX-(gr-1)*130,FH+20+(big?150:0),gr*.95,f,{mouth:q<.9?((f>>1)%2?'wide':'chew'):V()!=='rest'?V()==='small'?'open':'roar':q<2.4?'rest':'smile',lid:q>2.4?.12:.2,pupil:q<1?[-.5,.3]:[-.6,.7],arms:big?[isT('v6')?120+jit(f,8):40,isT('v6')?120-jit(f,8):40]:undefined,brow:big?[10,-16]:undefined});
  const id='q'+uid++, clip=`<clipPath id="${id}"><path d="M-400 -900H1500V${FH}H${FX+96*FS}A${96*FS} ${27*FS} 0 0 1 ${FX-96*FS} ${FH}H-400Z"/></clipPath>`;
  const cracks=q>1.4?ln('M700 -100L660 120L720 240L640 420M200 -100L250 80L190 220M960 60L900 200L980 330',7)+[0,1,2].map(i=>{const u=((q-1.4)*1.3+i*.33)%1; return twist(180+i*330,mix(-60,1300,u),u*300,box(-34,-34,68,66,'#9fb09a',4))}).join(''):'';
  const run=z>.5; const kids=run?Object.entries(FE).map(([k,[x,y,s]],i)=>panic(f,k,x-u2(z,.5+i*.12,1.2+i*.12)*1100,y,s,-1)).join(''):stage(f,put(FE,O));
  const art=g(`translate(${j} ${j/2})`,bath()+cracks)+(big?pot(FX,FY,FS,1)+mb:clip+pot(FX,FY,FS,1,`<g clip-path="url(#${id})">${mb}</g>`))+(q>.9?'':'')+sheets+(t>1.5&&t<2.8?'':kids)+(throwing||q>0?g('translate(0 60)',pile(q>0?7:Math.floor(t*1.6))):'');
  return {art,cam:t>1.5&&t<2.8?[FX-40,820,1.75]:cams(LOW,[v-.1,[FX-190,760,1.3]],[E0('v6')+.3,LOW])}};

// ===== scene 6 =====
const bookG=(x,y,s,r)=>g(`translate(${x} ${y}) rotate(${r}) scale(${s})`,cutp(4,paper(poly('-150 -190L140 -200L160 -180V200L-130 206L-150 190','#efe6cc')+ln('M146 -186V196',4)+poly('-150 -190L140 -200V186L-150 192','#a63d33')+poly('-150 -190L-112 -192V190L-150 192','#7a2a26')+hand(-92,-70,82,'MATH','#f1ead6',-2)+hand(-90,0,46,'(all of it)','#f1ead6',-1)+hand(-84,120,60,'2x + 9 = ?','#f0c25a',-3))));
const zz=(x,y,f)=>[0,1,2].map(i=>{const u=((f>>1)/16+i*.33)%1; return hand(x+u*90+i*8,y-u*260,50+u*60,'z','#f1ead6',-10+u*20,1-u*.6)}).join('');
SCENES.chase=(f,t)=>{ const S0=SH.chase[0], b=B0('s3'), z=NOW-E0('s3'), kids=['sofia','benny','milo','gusto'];
  if(t<3.0){ const burst=t>2.0, j=burst&&t<2.7?jit(f,14):t>1.4?jit(f,5):0; // out of the door
    const L=kids.map((k,i)=>{ const u=u2(t,.15+i*.24,1.15+i*.24), [x,y]=[mix(890,-260,u),mix(1100,1330+(i%2)*90,Math.min(1,u*2.2))]; return u>0&&u<1?(k==='gusto'?actor(f,'gusto',x,y,1.12,{pin:1,look:-.5,lid:.3,mouth:chew(f,3),front:[1,-100,'burrito'],tilt:(f>>1)%2?5:-5}):panic(f,k,x,y,1.12,-1)):''}).join('');
    return {art:g(`translate(${j} 0)`,hallway(0,16,{gap:gapD})+door(t<1.9,burst))+(burst?beast(880,1190,mix(1.1,1.75,u2(t,2.0,2.35)),f,{mouth:'roar',arms:[128+jit(f,7),128-jit(f,7)],lid:.1,brow:[10,-16],pupil:[-.7,.5]}):'')+L,cam:LOW} }
  if(t<8.2){ const u=t-3.0, sc=-Math.floor(u*6)/6*620-200, lunge=(f>>2)%3===0?40:0; // everybody runs left, the hallway goes by
    const base={sofia:[210,1310,1.06],milo:[400,1440,1.16],benny:[575,1300,1.04],gusto:[690,1500,1.12]};
    const by=(who,at,i)=>{ const x=-300+((u-at)*620); if(x<-300||x>1400) return ''; const got=x>430; return actor(f,who,x,1180,.92,{pin:1,mouth:got?'small':'rest',lid:got?0:.3,pupil:got?[.8,0]:[0,.4],armR:got?70:40})+(got?(x<900?sheet(mix(x+60,900,(x-430)/470),mix(1070,900,(x-430)/470),x,.9,'essay'):''):sheet(x+66,1130,8,.8,'essay'))};
    return {art:hallway(sc,18)+by('stuA',.5)+by('stuB',2.5)+beast(1010-lunge-u2(t,3,4)*60,1330,1.75,f,{mouth:(f>>2)%2?'roar':'wide',arms:[104+jit(f,10),96-jit(f,10)],lid:.12,brow:[10,-16],pupil:[-.9,.4],tilt:-7})
      +['sofia','benny','milo'].map(k=>panic(f,k,base[k][0]+jit(f,4),...base[k].slice(1),-1)).join('')+actor(f,'gusto',base.gusto[0],base.gusto[1]-((f>>1)%2?8:0),base.gusto[2],{pin:1,look:-.4,lid:.3,mouth:chew(f,3),front:[1,Math.floor(f/8)%2?-108:-60,'burrito'],tilt:(f>>1)%2?4:-4,pupil:[-.4,0]}),cam:u>2.2&&u<3.4?[690,1290,1.75]:LOW} }
  const cart=poly('90 1240L70 960H420L400 1240','#8d5a3a')+poly('70 1090H414V1112H74','#6e432a',4)+[[96,'#4d7f56'],[136,'#c69a2f'],[176,'#4a6fb0'],[222,'#7d3f63'],[330,'#4d7f56'],[368,'#a8714a']].map(([x,c],i)=>poly(`${x} 1088L${x+3} ${984+(i*13)%26}H${x+34}L${x+36} 1088`,c,4)).join('')+hand(130,1190,46,'LIBRARY','#f1ead6',-2)+[130,360].map(x=>`<circle cx="${x}" cy="1262" r="24" fill="#3a3640" ${st()}/>`).join('');
  if(t<10.9){ const lift=t>9.6, grab=t>9.0; const m=(f>>1)%2;
    return {art:hallway(400,16)+cart+(lift?'':'')+actor(f,'sofia',620,1420,1.5,t<8.7?{pin:1,look:.3,lid:0,mouth:'rest',tilt:-12,pupil:[.8,0]}:!grab?{pin:1,look:-.5,pupil:[-.9,.1],lid:.1,mouth:'rest'}:!lift?{pin:1,look:-.5,pupil:[-.9,.3],lid:.3,mouth:'ee',armL:100+m*8}:{pin:1,look:.4,lid:.34,mouth:'rest',armL:168,armR:168,brow:[8,-14],tilt:t>10.5?-10:0})+(grab&&!lift?bookG(330,1010-m*8,1.0,-12+m*4):lift?bookG(620+(t>10.5?-30:0),720,1.45,t>10.5?-10:m*2):''),cam:FULL} }
  if(NOW<b-.08){ const u=u2(t,10.9,11.6), eat=t>11.6, sl=T0(t,.1,[12.3,.3],[12.6,.5],[12.9,.35],[13.2,.7],[13.5,.85],[13.8,1]), fall=u2(t,14.0,14.3), dn=t>=14.3;
    return {art:g(`translate(${dn&&t<14.7?jit(f,12):0} ${dn&&t<14.7?jit(f,8):0})`,hallway(-200,16))+beast(560+fall*30,1420+(dn?20:0),dn?1.9:1.95,f,{still:t>12.2,lid:eat?sl:.1,mouth:!eat?'roar':t<11.9?'chew':t<13.0?'rest':t<13.9?'yawn':'rest',arms:!eat?[120+jit(f,8),120-jit(f,8)]:[20,20],pupil:eat?[0,.2]:[-.5,.6],brow:eat?undefined:[10,-16],tilt:fall*9})+(eat?'':bookG(mix(-160,560,u),mix(1300,1160,u)-Math.sin(u*Math.PI)*320,mix(1.3,.7,u),u*560))+(eat&&t<12.1?[-1,0,1].map(d=>hand(540+d*260,610,110,'gulp','#f1ead6',d*14,d===0?1:0)).join(''):'')+(dn?zz(760,760,f):''),cam:[540,960,1]} }
  if(z<.35) return (r=>({...r,art:g(`translate(540 900) scale(1.5) translate(-540 -900)`,hallway(0,16))+g('translate(860 1330)',beast(0,0,1.15,f,{lid:1,mouth:'rest',still:1,arms:[14,14],tilt:7}))+zz(900,860,f)+r.art,cam:FULL}))({art:actor(f,'sofia',430,1440,1.7,{lid:.45,...(NOW>E0('s3')?{pin:1,mouth:'smile'}:{})})});
  // she lets the air out
  const whiz=z>1.7&&z<3.0, w=u2(z,1.7,2.9), sm=z<1.2?1.35:mix(1.35,.4,u2(z,1.2,1.7)), wx=540+Math.sin(w*13)*430, wy=760+Math.cos(w*17)*260-w*w*1100, look=whiz?[Math.sign(wx-540)*.9,-.8]:z>=3.0?[.8,.2]:z>1.2?[0,-.2]:[0,0];
  const O={pin:1,mouth:z<1.2?'smile':z<3?'small':'rest',lid:z<1.2?.3:z<3?.0:.35,pupil:look};
  return {art:hallway(-200,16)+(z<1.7?beast(540,1130+(z>1.2?jit(f,6):0),sm,f,{lid:1,still:1,mouth:z>1.2?'oh':'rest',arms:[14,14],tilt:z>1.2?jit(f,6):5}):whiz?twist(wx,wy,w*1400,g('scale(.4) translate(0 130)',beast(0,0,1,f,{lid:1,mouth:'oh',still:1}))):'')+(z<1.2?zz(690,700,f):'')+stage(f,put({benny:[150,1330,1.05],gusto:[930,1330,1.05],milo:[390,1440,1.12],sofia:[690,1440,1.12]},{gusto:{...O,holdR:'burrito'}},O))+pack(870,1560,.62,{open:1,tilt:z>3.0&&z<3.3?jit(f,7):0})+'',cam:LOW}};

// ===== scene 7 =====
const jet=(x,y,h,f)=>{ const W=(d,w)=>`<path d="${d}" fill="none" ${st(w+8)}/>`, C=(d,w)=>`<path d="${d}" fill="none" ${st(w,'#a9c8d2')}/>`, q=jit(f,6);
  const L=[[`M${x} ${y}Q${x+q} ${y-h*.6} ${x} ${y-h}`,30],...[-1,1].flatMap(d=>[[`M${x} ${y-h}Q${x+d*50} ${y-h-70+q} ${x+d*(92+q)} ${y-h+110}`,20],[`M${x} ${y-h}Q${x+d*24} ${y-h-90-q} ${x+d*48} ${y-h+40}`,15]])];
  return L.map(l=>W(...l)).join('')+L.map(l=>C(...l)).join('')+[-1,1].map(d=>[0,1,2].map(i=>{const u=((f>>1)/6+i*.33)%1; return `<circle cx="${x+d*(96+u*70)}" cy="${y-h+120+u*u*h*.8}" r="${12-i*2}" fill="#a9c8d2" ${st(3)}/>`}).join('')).join('')};
const MS={benny:[95,1280,.96],milo:[240,1450,1.08],gusto:[490,1490,1.14],sofia:[725,1460,1.04]};
const ring=(x,y,s)=>g(`translate(${x} ${y-104*s}) scale(${s})`,cutp(5,`<path d="M-132 0A132 40 0 0 0 132 0L104 -4A104 22 0 0 1 -104 -4Z" fill="#efebe0" ${st()}/>`));
SCENES.mess=(f,t)=>{ const S0=SH.mess[0], p=E0('p1'), q=NOW-p, g3=B0('g3'), z=NOW-E0('g3');
  const bg=bath({wreck:1})+pile(9)+jet(925,1120,420,f), eyes=(q>.9&&q<1.6)||(z>.8&&z<1.9);
  if(isT('p1')&&q<.12) return single(f,'princ',bath({wreck:1}),{lid:.3},[480,820],1530,1.42);
  // a pointing hand per culprit, then a pipe
  const pointer=(y,d,c,sk,at,len=300,r=0)=>{ const u=u2(q,at,at+.18); return u?g(`translate(${540-d*(960-u*(960-len))} ${y}) scale(${d} 1) rotate(${r})`,cutp(2,paper(`<path d="M-560 -54L-60 -40V44L-560 66Z" fill="${c}" ${st()}/><path d="M-66 -36Q-30 -52 6 -34L92 -26Q108 -14 92 -2L20 0Q34 14 18 24Q26 40 4 44Q-30 56 -66 40Z" fill="${sk}" ${st()}/>`+ln('M-8 2H20M-6 24H16',4)))):''};
  const hands=()=>pointer(860,1,'#c5412f','#e2ab7c',.95,412,4)+pointer(1060,1,'#e58a2f','#7d4c32',1.3,412,-5)+pointer(840,-1,'#2b8f86','#c78b60',1.12,412,6)+pointer(1050,-1,'#7a4a68','#b98a66',1.55,412,-3)+(q>2.1?g(`translate(540 ${mix(-200,560,u2(q,2.1,2.3))}) rotate(${q<2.6?jit(f,4):0})`,cutp(3,poly('-30 -900H30V40L0 100L-30 40','#8d9298')+box(-42,-20,84,34,'#77808a'))):'');
  if(q>.8&&z<.12) return (r=>({...r,art:r.art+ring(540,1420,1.75)+hands()}))(single(f,'gusto',bath({wreck:1}),{lid:0,brow:[14,-14],...(NOW<g3-.1?{pin:1,mouth:'rest',...(q>2.1?{look:0,pupil:[0,-.9]}:q>1.7?{look:.4,pupil:[.9,0]}:q>1.1?{look:-.4,pupil:[-.9,0]}:{pupil:[0,0]})}:{})},[430,820]));
  const w=waddle(1300,925,S0+1.5,S0+2.7), wet=t>3.1&&t<4.1, pt=q>.2;
  const all={pin:1,mouth:'rest',pupil:t>1.6&&q<0?[.8,-.2]:[0,0],lid:t>1.6?0:.3}, O={benny:{...all,mouth:'wobble'},milo:{...all},sofia:{...all},gusto:{...all,mouth:t<1.5?chew(f,4):'rest',holdR:'burrito'}};
  if(pt){ O.benny={pin:1,look:.5,pupil:[.8,0],mouth:'rest',lid:.2};O.milo={pin:1,look:.5,pupil:[.8,0],mouth:'rest',lid:.25};O.sofia={pin:1,look:-.5,pupil:[-.8,0],mouth:'rest',lid:.4}; O.gusto={...O.gusto,pupil:q>.9?[-.8,0]:[0,0],lid:0} }
  if(z>.1){ O.gusto={pin:1,mouth:z>.9?'frown':'rest',lid:z>.9?.6:.2,holdR:'burrito'} }
  const pr=actor(f,'princ',t<4?w.x:925,1330,1.02,{...(t<4?w.o:{}),pin:1,look:-.4,pupil:pt?[-.8,.5]:[-.6,.3],mouth:'rest',lid:wet?1:.46,blink:wet?1:0,armL:8});
  return {art:bg+pr+(wet?jet(865,1120,520,f)+[0,1,2,3].map(i=>`<circle cx="${850+i*46}" cy="${880+((f*17+i*60)%190)}" r="12" fill="#a9c8d2" ${st(3)}/>`).join(''):'')+stage(f,put(MS,O))+ring(MS.gusto[0],MS.gusto[1],MS.gusto[2])+pack(120,1590,.66,{open:1,mid:eyes&&f%30>3?eyesIn(120,1590-240*.66,1.1):''})+(z>.9?jet(490,1120,110,f)+[0,1,2,3,4].map(i=>`<path d="M${415+i*38} ${1150+((f*19+i*50)%170)}q-9 18 0 24q9 -6 0 -24z" fill="#a9c8d2" ${st(3)}/>`).join(''):''),cam:LOW}};

// ===== scene 8 =====
SCENES.morning=(f,t)=>{ const S0=SH.morning[0], b=B0('v7'), i4=B0('i4'), v8=B0('v8'), i5=B0('i5'), W=waddle(-200,300,S0+.2,S0+1.7), bed=lit=>room({day:1})+sett(8,poly('330 1700L320 1130Q640 1060 966 1130L980 1700','#a63d33')+[[430,1240],[600,1330],[800,1220],[880,1420],[480,1450],[690,1520]].map(([a,c])=>`<path d="M${a} ${c-26}l8 17l19 2l-14 13l4 19l-17 -9l-17 9l4 -19l-14 -13l19 -2z" fill="#f2c230" ${st(3)}/>`).join(''));
  if(NOW>=i5-.05) return single(f,'milo',room({day:1}),{pin:1},[560,760]).art&&{art:g('translate(540 900) scale(1.5) translate(-560 -760)',room({day:1}))+puppet('milo',{x:540,y:1420,s:1.75,mouth:'yell',lid:0,eye:1.2,brow:[20,-14],armL:(f>>1)%2?150:120,armR:(f>>1)%2?120:150,hop:(f>>1)%2*14}),cam:FULL};
  if(NOW>=i4-.1&&NOW<v8-.1) return single(f,'milo',room({day:1}),{lid:.5,brow:undefined},[560,760]);
  if(t<3.6) return {art:bed()+pack(650,1170,1.0,{tilt:t>1.9&&t<2.3||t>2.6&&t<2.9?jit(f,5):0})+actor(f,'milo',W.x,1430,1.3,{...W.o,pin:1,look:W.go?.4:0,lid:t<3?.55:.4,mouth:t>1.8&&t<2.7?'oh':'rest',pupil:t>3?[.8,-.2]:[0,0],armL:t>1.8&&t<2.7?150:8,armR:t>1.8&&t<2.7?150:8}),cam:LOW};
  const open=t>4.4, up=NOW>v8-.1?1:0, eyes=t>5.2, bl=t>5.7&&t<5.85;
  const px=600,py=1330,ps=1.7,hy=py-236*ps, id='n'+uid++;
  const hold=sheet(0,-60,6,1.5,'math')+`<circle cx="-4" cy="-24" r="34" fill="none" ${st(8,'#c5412f')}/>`+hand(-22,-10,50,'7','#c5412f');
  const mid=open?(up?`<clipPath id="${id}"><path d="M-400 -900H1500V${hy}H${px+122*ps}A${122*ps} ${44*ps} 0 0 1 ${px-122*ps} ${hy}H-400Z"/></clipPath><g clip-path="url(#${id})">${beast(px,hy+30,1.12,f,{lid:.5,specs:1,arms:[20,150],hold:g('scale(.9)',hold),pupil:[0,.2]})}</g>`:eyes?eyesIn(px,hy-6,3.0,bl)+(V()!=='rest'&&isT('v7')&&NOW<E0('v7')?`<ellipse cx="${px}" cy="${hy+36}" rx="44" ry="${V()==='small'?8:15}" fill="#c9577a" ${st(4)}/>`:''):''):'';
  return {art:g('translate(540 900) scale(1.35) translate(-600 -820)',bed())+pack(px,py,ps,{open,mid,tilt:!open&&t>3.9?jit(f,3):0})+(NOW<b-.8?puppet('milo',{x:150,y:1290,s:1.55,look:t>6?.5:t<4.5?.45:-.2,pupil:t<4.5||t>6?[.7,.1]:[-.3,-.6],lid:t>6?0:.4,mouth:t>4.6&&t<5.9?'oh':'rest',front:t<4.6?[1,mix(118,104,u2(t,3.8,4.4))]:undefined}):''),cam:up?[560,890,1.04]:NOW>b-.8?[590,920,1.35]:FULL}};
SCENES.black=()=>({raw:'<rect width="1080" height="1920" fill="#000000"/>'});
}
