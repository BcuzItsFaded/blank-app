// "One Mile Closer": scenes. Characters use the same puppet rig as samples/cutout-style.
let TL=null, SH={}, SP={};
const helmet=(col,c2)=>fx=>`<path d="M-152 -40C-160 -190 160 -190 152 -40Q0 -92 -152 -40Z" fill="${col}" ${st()}/><path d="M-84 -76Q-72 -132 -44 -148M0 -88V-152M84 -76Q72 -132 44 -148" fill="none" ${st(13,c2)}/>`;
Object.assign(CAST,{
  wren:{skin:'#c98d62',coat:'#e2762b',leg:'#3d4f86',shoe:'#2a2430',hair:'#4a2430',
    back:()=>`<path d="M-120 -40C-200 -30 -226 60 -196 128Q-176 108 -160 118Q-130 80 -112 40Z" fill="#4a2430" ${st()}/>`,
    front:fx=>`<path d="M-148 -20C-140 -120 140 -120 148 -20C110 -62 40 -78 ${fx} -58C-40 -78 -110 -62 -148 -20Z" fill="#4a2430" ${st()}/>`+helmet('#2d8f8a','#1f6b67')(fx),
    deco:`<path d="M-100 -56Q0 -42 100 -56" fill="none" ${st(16,'#f6efd9')}/><path d="M0 -118V0" ${st(4)}/>`},
  man:{skin:'#e3edf2',coat:'#a9c3d2',leg:'#a9c3d2',shoe:'#a9c3d2',hair:'#8fa9b9',
    front:fx=>helmet('#c4d8e2','#8fa9b9')(fx)+`<path d="M${fx-30} 108q8 -7 15 0t15 0t15 0t15 0" fill="none" ${st(4,'#8fa9b9')}/>`,
    deco:`<path d="M-44 -118L-30 -10M44 -118L30 -10" ${st(15,'#dff0f7')}/><path d="M0 -118V0" ${st(4)}/>`},
  rider2:{skin:'#8b5a3a',coat:'#5b7fc0',leg:'#5d5140',shoe:'#2a2430',hair:'#251a1c',front:helmet('#e8b32a','#a87a16'),deco:`<path d="M0 -118V0" ${st(4)}/>`},
  pale:{skin:'#e3edf2',coat:'#b9cbd6',leg:'#b9cbd6',shoe:'#b9cbd6',hair:'#93a9b8',
    back:()=>`<path d="M-120 -40C-200 -30 -226 60 -196 128Q-176 108 -160 118Q-130 80 -112 40Z" fill="#93a9b8" ${st()}/>`,
    front:helmet('#c4d8e2','#8fa9b9'),deco:`<path d="M-100 -56Q0 -42 100 -56" fill="none" ${st(16,'#e9f4f8')}/>`},
  pass:{skin:'#000',coat:'#000',leg:'#000',shoe:'#000',hair:'#000',
    back:()=>[-1,1].map(d=>[0,1,2,3,4].map(i=>`<ellipse cx="${d*(138+i*7)}" cy="${30+i*42}" rx="${27-i*2}" ry="27" fill="#000"/>`).join('')+`<path d="M${d*172} 216l-26 52h52z" fill="#000"/>`).join('')}
});
// fist with the thumb straight out sideways, drawn upright whatever the arm angle
const fist=d=>g(`translate(${-d*8} 0) scale(${d} 1)`,`<path d="M2 -17H44Q55 -17 55 -9T44 -1H2Z" fill="#e3edf2" ${st()}/><rect x="-20" y="-19" width="36" height="42" rx="12" fill="#e3edf2" ${st()}/><path d="M-4 2H15M-4 12H14" ${st(3,'#8fa9b9')}/>`);
PROPS.thumbL=fist(-1); PROPS.thumbR=fist(1);
// A person-shaped hole cut out of the paper: solid black with a pale rim where the paper edge shows.
const DEFS=`<defs><filter id="hole" x="-30%" y="-30%" width="160%" height="160%" color-interpolation-filters="sRGB"><feColorMatrix in="SourceGraphic" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 14 -8" result="a"/><feOffset in="a" dx="7" dy="7" result="o"/><feFlood flood-color="#b9c0d4"/><feComposite operator="in" in2="a" result="rim"/><feFlood flood-color="#050409"/><feComposite operator="in" in2="o"/><feComposite operator="in" in2="a" result="core"/><feMerge><feMergeNode in="rim"/><feMergeNode in="core"/></feMerge></filter></defs>`;
const hole=s=>`<g filter="url(#hole)">${s}</g>`;
const ghost=(s,o=.93)=>`<g opacity="${o}">${s}</g>`;
const holeEyes=(x,y,k,open=1)=>g(`translate(${x} ${y}) scale(${k})`,open?[-1,1].map(d=>`<ellipse cx="${d*40}" cy="-10" rx="40" ry="47" transform="rotate(${d*9} ${d*40} -10)" fill="#fff"/><circle cx="${d*22}" cy="-6" r="5" fill="#050409"/>`).join(''):'');
// flat night: one multiplied colour with hard-edged light shapes left out of it
const night=(lights,col='#39427e')=>{const id='n'+uid++;return `<mask id="${id}" maskUnits="userSpaceOnUse" x="-900" y="-900" width="3000" height="3800"><rect x="-900" y="-900" width="3000" height="3800" fill="#fff"/><g fill="#000">${lights}</g></mask><rect x="-900" y="-900" width="3000" height="3800" fill="${col}" mask="url(#${id})" style="mix-blend-mode:multiply"/>`};
const MOON='<circle cx="800" cy="400" r="86"/>';

// bare tree, sign, white memorial bike
const bare=(x,y,k,fl=1)=>g(`translate(${x} ${y}) scale(${k*fl} ${k})`,`<path d="M-20 0Q-8 -150 -16 -250L-90 -350L-78 -358L-14 -290L-6 -400L8 -400L12 -270L84 -380L96 -372L20 -230Q14 -120 22 0Z" fill="#5a4436" ${st()}/><path d="M52 -330L110 -340M-50 -310L-104 -300M4 -350L36 -420" ${st(9,'#5a4436')}/>`);
const sign=(x,y,n)=>g(`translate(${x} ${y})`,paper(`<rect x="-9" y="-210" width="18" height="210" fill="#8f8b82" ${st()}/><rect x="-92" y="-330" width="184" height="150" rx="10" fill="#2f7d55" ${st()}/><text y="-278" text-anchor="middle" font-family="Lilita" font-size="42" fill="#fff">HOME</text><text y="-204" text-anchor="middle" font-family="Lilita" font-size="70" fill="#fff">${n}</text>`));
function bikeFrame(rot,o={}){
  const m=o.white, F=m?'#eef4f7':P.red, Ty=m?'#dfe8ee':'#2a2430', wh=x=>g(`translate(${x} -80)`,`<circle r="78" fill="none" ${st(18)}/><circle r="78" fill="none" ${st(9,Ty==='#2a2430'?'#4b4552':Ty)}/>`+g(`rotate(${rot})`,[0,45,90,135].map(a=>`<path d="M-70 0H70" transform="rotate(${a})" ${st(3,m?'#c4d8e2':'#c9c4bb')}/>`).join(''))+`<circle r="10" fill="${F}" ${st(4)}/>`);
  const tube=d=>`<path d="${d}" fill="none" ${st(19)}/><path d="${d}" fill="none" ${st(10,F)}/>`;
  return wh(-135)+wh(135)+tube('M-135 -80L-10 -78L-42 -158L-135 -80M-10 -78L100 -160L-42 -158M100 -160L135 -80')+`<path d="M100 -160L96 -218M70 -226H118" fill="none" ${st(12)}/><path d="M-196 -168H-84M-135 -80L-170 -168" ${st(9)}/><path d="M-74 -178H-14L-20 -160H-68Z" fill="${INK}"/>`+(m?'':`<path d="M112 -204h30v34h-30z" fill="#ffe9a0" ${st(4)}/><rect x="-212" y="-176" width="18" height="24" fill="#ff4a3a" ${st(4)}/>${g(`translate(118 -240) rotate(${o.ding||0})`,`<path d="M-17 0A17 17 0 0 1 17 0Z" fill="#e3c455" ${st(4)}/><path d="M-20 0H20" ${st(5)}/><circle cy="-19" r="4" fill="#e3c455" ${st(3)}/>`)}`)}
// o: who, rot, face, pass, tilt
function rideBike(x,y,s,o){
  const c=CAST[o.who||'wren'], a=o.rot*Math.PI/180*.5, px=i=>-10+Math.cos(a+i*Math.PI)*26, py=i=>-78+Math.sin(a+i*Math.PI)*26;
  const leg=i=>{const X=px(i),Y=py(i),d=`M-30 -166Q34 -150 ${X} ${Y-10}`;return `<path d="${d}" fill="none" ${st(38)}/><path d="${d}" fill="none" ${st(28,c.leg)}/><path d="M${X-20} ${Y+8}v-12q4 -14 22 -14q26 2 28 26z" fill="${c.shoe}" ${st()}/>`};
  return g(`translate(${x} ${y}) rotate(${o.tilt||0}) scale(${s})`,(o.pass?hole(g('translate(-178 -172) rotate(4)',puppet('pass',{x:0,y:0,s:.84,sit:1,front:[1,74]}))):'')+leg(1)+bikeFrame(o.rot,{ding:o.ding})+leg(0)+puppet(o.who||'wren',{x:-34,y:-150+(o.bob||0),s:.9,sit:1,look:.75,pupil:[.35,0],armL:20,front:[1,76],...o.face}))}
const roadBack=(sc,moon=1)=>{const w=(x,p,W)=>((x-sc*p)%W+W)%W-600;
  let s=`<rect x="-900" y="-900" width="3000" height="3800" fill="${P.sky}"/>`+(moon?`<circle cx="800" cy="400" r="86" fill="#fff3cf" ${st()}/><circle cx="775" cy="380" r="14" fill="#e6d8a8"/><circle cx="826" cy="428" r="22" fill="#e6d8a8"/>`:'');
  s+=paper(`<path d="M-900 1000Q-500 820 -60 940T760 900T1500 930T2100 900V1400H-900Z" fill="${P.hill}" ${st()}/>`,5);
  for(let i=0;i<4;i++) s+=bare(w(i*560,.35,2240),1130,.95,i%2?1:-1);
  s+=`<rect x="-900" y="1110" width="3000" height="140" fill="#7d8a4c" ${st()}/>`;
  for(let i=0;i<9;i++){const x=w(i*260+60,1,2340);s+=`<rect x="${x-9}" y="1130" width="18" height="78" fill="#cfc9bb" ${st(4)}/>`}
  s+=`<path d="M-900 1150H2100" ${st(16)}/><path d="M-900 1150H2100" ${st(8,'#cfc9bb')}/><rect x="-900" y="1230" width="3000" height="1500" fill="${P.road}" ${st()}/>`;
  for(let i=0;i<7;i++) s+=`<rect x="${w(i*334,1,2338)}" y="1530" width="180" height="24" fill="#e3c455"/>`;
  return s};
const BX=330, BY=1370, BS=1.1, CONE='<path d="M470 1150L1500 960V1470L640 1470Z"/><ellipse cx="850" cy="1440" rx="400" ry="60"/>';
const TINT='<path d="M470 1150L1500 960V1470L640 1470Z" fill="#ffe08a" opacity=".16"/>';
// the man: always the same pose, thumb pointing back the way she came
const man=(x,y,s,o={})=>ghost(puppet('man',{x,y,s,ghost:1,look:-.4,pupil:[-.4,.1],brow:[10,-16],mouth:'frown',front:[-1,86,'thumbL'],hop:o.bob||0,...o}));
// a full riding shot. o: man {x,y,s}, sign [x,n], ride{}, light
function road(f,o){
  const sc=o.sc??f*15, bob=f%6<3?0:-4;
  let s=roadBack(sc)+(o.sign?sign(o.sign[0],1232,o.sign[1]):'')+(o.white?g(`translate(${o.white} 1262) scale(.8) rotate(-6)`,bikeFrame(20,{white:1})):'');
  const b=rideBike(BX+(o.bx||0),BY,BS,{rot:sc*.75,bob,...o.ride});
  s+=night(MOON+CONE,o.dark)+TINT+(o.white?ghost(g(`translate(${o.white} 1262) scale(.8) rotate(-6)`,bikeFrame(20,{white:1}))):'');
  if(o.man) s+=man(o.man[0],o.man[1],o.man[2],{bob:f%12<6?0:6,...o.manO});
  s+=(o.extra||'')+b;
  return s}
const wrenCU=[285,1000,1.85];
const M=(w,f)=>TL.mouth[w][f]||'rest';

function interior(o){ // living room: window left, door right
  let s=`<rect x="-900" y="-900" width="3000" height="3800" fill="#7f9a8c"/>`;
  for(let x=-840;x<2000;x+=120) s+=`<rect x="${x}" y="-900" width="56" height="2140" fill="#8aa597"/>`;
  s+=`<rect x="-900" y="1236" width="3000" height="1500" fill="#9a6b45" ${st()}/><path d="M-900 1330H2100M-900 1460H2100M-900 1640H2100" ${st(4,'#6f4a2e')}/><rect x="-900" y="1212" width="3000" height="28" fill="${P.cream}" ${st()}/>`;
  s+=`<rect x="60" y="690" width="450" height="420" fill="#1c2350" ${st(8)}/><clipPath id="win"><rect x="64" y="694" width="442" height="412"/></clipPath><g clip-path="url(#win)"><path d="M60 1020Q280 960 500 1030V1200H60Z" fill="#2c3a34"/><circle cx="440" cy="745" r="26" fill="#fff3cf"/>${o.man||''}</g><path d="M285 690V1110M60 800H510" ${st(11)}/><path d="M285 690V1110M60 800H510" ${st(5,P.cream)}/><rect x="60" y="690" width="450" height="420" fill="none" ${st(16)}/><rect x="60" y="690" width="450" height="420" fill="none" ${st(7,P.cream)}/>`;
  s+=paper(`<path d="M22 666H110Q100 900 22 1140ZM548 666H470Q480 900 548 1140Z" fill="#b8492c" ${st()}/><path d="M0 660H570" ${st(14)}/>`,6);
  s+=paper(`<rect x="800" y="690" width="260" height="540" fill="#8d5a3a" ${st(7)}/><rect x="836" y="730" width="188" height="180" fill="#7a4c30" ${st(4)}/><rect x="836" y="950" width="188" height="230" fill="#7a4c30" ${st(4)}/><circle cx="832" cy="970" r="13" fill="#e3c455" ${st(4)}/>${[780,850,1040].map(y=>`<rect x="790" y="${y}" width="66" height="22" fill="#cfc9bb" ${st(4)}/>`).join('')}`,6);
  s+=paper(`<rect x="600" y="700" width="150" height="120" fill="${P.cream}" ${st()}/><path d="M612 800L660 740L690 775L710 755L740 800Z" fill="${P.hill}" ${st(3)}/>`,5);
  return s}
const lampOverlay=dark=>night('<path d="M-900 -900H2100V2700H-900Z"/>')+(dark?`<rect x="-900" y="-900" width="3000" height="3800" fill="${dark}" style="mix-blend-mode:multiply"/>`:'');
const DUSK='#aeb2d6';
function houseExt(o){
  let s=roadBack(0,1);
  s+=paper(`<rect x="560" y="800" width="620" height="440" fill="#c9b48a" ${st(7)}/><path d="M510 806L870 560L1240 806Z" fill="#8d4a3a" ${st(7)}/><rect x="650" y="900" width="130" height="130" fill="#ffd97a" ${st()}/><path d="M715 900v130M650 965h130" ${st(5)}/><rect x="840" y="920" width="170" height="320" fill="${o.open?'#120d18':'#7a4c30'}" ${st(7)}/>${o.open?`<path d="M840 920L790 950V1262L840 1240Z" fill="#8d5a3a" ${st()}/>`:'<circle cx="988" cy="1088" r="10" fill="#e3c455" '+st(4)+'/>'}<rect x="902" y="850" width="46" height="40" rx="8" fill="#ffe9a0" ${st()}/><text x="1060" y="980" text-anchor="middle" font-family="Lilita" font-size="50" fill="${INK}">16</text>`,8)+`<path d="M800 1240H1050L1090 1290H760Z" fill="#b9b5ab" ${st()}/>`;
  return s}
const HLIGHT='<circle cx="800" cy="400" r="86"/><rect x="654" y="904" width="122" height="122"/><path d="M925 870L700 1350H1150Z"/><ellipse cx="925" cy="1350" rx="225" ry="36"/>';

const SCENES={
 hook(f,t,L){ const k=f-SH.hook[0]; return {art:road(f,{sc:k*15,man:[1130-k*19,1272,1.12],ride:{face:{mouth:M('wren',f),look:.75,brow:[8,-12],pupil:[.5,0]}}}),cam:[540,960,1],text:'SAME MAN. EVERY MILE.'}},
 title(f,t){ const n=Math.min(3,Math.floor(t*4)+1), sh=(x,y,r,w,z,col,tc)=>g(`translate(540 ${y}) rotate(${r})`,paper(`<rect x="${-w/2}" y="-84" width="${w}" height="124" fill="${col}" ${st()}/><text text-anchor="middle" y="${z*.18}" font-family="Lilita" font-size="${z}" fill="${tc}">${x}</text>`,10));
   return {raw:`<rect width="1080" height="1920" fill="#1b2048"/><circle cx="540" cy="860" r="420" fill="#2a3168"/>`+sh('ONE MILE',800,-4,640,110,P.cream,P.red)+(n>1?sh('CLOSER',960,3,520,110,P.red,P.cream):'')+(n>2?`<text x="540" y="1130" text-anchor="middle" font-family="Lilita" font-size="48" letter-spacing="8" fill="${P.cream}">THE CUT OUT ZONE</text>`:'')}},
 ride(f,t){ return {art:road(f,{ride:{face:{mouth:t>5?'rest':'smile'}}}),cam:t<3?[540,960,1]:[420,1060,1.3]}},
 mile5(f,t){ const k=f-Math.round((SH.mile5[0]+.4)*12), x=1330-k*13; return {art:road(f,{sc:SH.mile5[0]*180+k*13,man:[x,1262,.98],sign:[x-230,5],ride:{face:{mouth:M('wren',f),lid:t>SP.w2[0]-SH.mile5[0]-.4?.42:0,look:.7}}}),cam:[540,960,1]}},
 mile4(f,t){ const k=f-Math.round((SH.mile4[0]+.1)*12), x=1330-k*17; return {art:road(f,{sc:SH.mile4[0]*180+k*17,man:[x,1272,1.08],sign:[x-240,4],ride:{face:{eye:x<900?1.08:1,brow:[8,-10],mouth:x<800?'small':'rest',pupil:[.5,.1]}}}),cam:[540,960,1]}},
 ahead(f,t){ return {art:road(f,{ride:{face:{mouth:M('wren',f),look:t<.5?-.75:.6,pupil:[t<.5?-.6:.4,0],brow:[8,-14]}}}),cam:wrenCU}},
 mile3(f,t){ const k=f-Math.round((SH.mile3[0]+1.2)*12), x=1330-k*17; return {art:road(f,{sc:SH.mile3[0]*180+(f-SH.mile3[0]*12)*11,man:[x,1284,1.16],sign:[x-250,3],ride:{tilt:(f>>2)%2?-2:2,face:{mouth:t<1.5?'ee':M('wren',f),lid:.22,lidA:16,brow:[-4,14],headTilt:(f>>2)%2?5:-3}}}),cam:[540,960,1]}},
 bell(f,t){ const w=SP.w5[0]-SH.bell[0]-.25; if(t>=w) return {art:road(f,{ride:{face:{mouth:M('wren',f),eye:1.14,pin:1,brow:[14,-16],pupil:[.4,.8]}}}),cam:wrenCU};
   const on=t>.7&&t<1.5; return {art:road(f,{ride:{ding:on?(f%2?16:-16):0,face:{}}}),cam:[470,1090,4.6],over:on?[0,1,2].map(i=>`<path d="M${380+i*70} ${690-(i%2)*20}l${-30+i*30} -80" ${st(16,'#ffe9a0')}/>`).join('')+`<text x="540" y="430" text-anchor="middle" font-family="Lilita" font-size="150" fill="#ffe9a0" stroke="${INK}" stroke-width="22" paint-order="stroke" transform="rotate(${f%2?-5:-2} 540 430)">DING!</text>`:''}},
 waiting(f,t){ const d=SH.waiting[1]-SH.waiting[0], i=Math.min(2,Math.floor(t/d*3)), z=[1.15,1.55,2.1][i];
   return {art:roadBack(400+i*700)+sign(400,1240,4-i)+night(MOON+'<ellipse cx="610" cy="1090" rx="270" ry="300"/>')+man(660,1300,1.15,{look:-.1,pupil:[0,0],eye:1.05}),cam:[[540,1010],[580,1070],[620,1110]][i].concat(z)}},
 mile2(f,t){ const k=f-Math.round((SH.mile2[0]+.1)*12), x=1330-k*15, y=on('w6'); return {art:road(f,{sc:SH.mile2[0]*180+k*15,man:[x,1296,1.24],sign:[x-270,2],white:x+250,manO:{mouth:['open','oh','wide','small'][(f>>1)%4],armR:(f>>1)%2?30:60,front:[-1,(f>>1)%2?80:94,'thumbL'],brow:[18,-20]},ride:{face:{mouth:y?M('wren',f):'frown',lid:.24,lidA:18,brow:[-6,20]}}}),cam:[540,960,1]}},
 hand(f,t){ const d=SH.hand[1]-SH.hand[0], n=Math.max(0,Math.min(5,Math.floor((t-d*.42)*3)));
   const fing=[0,1,2,3].slice(0,n).map(i=>`<rect x="${178+i*22}" y="${1078-(i%3?6:0)}" width="19" height="${62+(i%3?14:0)}" rx="9.5" fill="#050409" stroke="#b9c0d4" stroke-width="2"/>`).join('');
   return {art:road(f,{sc:f*20,ride:{face:{mouth:(f>>2)%2?'small':'ee',brow:[8,-14],pupil:[.5,0],eye:1.05}}})+fing,cam:t<d*.36?[540,960,1]:[270,1040,2.3]}},
 mile1(f,t){ const d=SH.mile1[1]-SH.mile1[0], k=t/d, s=[.42,.5,.6,.74,.92,1.15,1.5,2.0][Math.min(7,Math.floor(k*8))], y=1130+s*190;
   let b=`<rect x="-900" y="-900" width="3000" height="3800" fill="${P.sky}"/><path d="M-900 1000Q-100 860 540 960T2100 900V1400H-900Z" fill="${P.hill}" ${st()}/><rect x="-900" y="1090" width="3000" height="1800" fill="#7d8a4c" ${st()}/><path d="M500 1090H580L1500 2100H-420Z" fill="${P.road}" ${st()}/>`;
   for(let i=0;i<5;i++){const q=((i+(f%6)/6)/5)**2,yy=1096+q*900,w=8+q*60;b+=`<path d="M${540-w/2} ${yy}h${w}l${w*.12} ${20+q*120}h${-w*1.24}z" fill="#e3c455"/>`}
   for(let i=0;i<3;i++){const q=((i+(f%9)/9)/3)**2, z=.35+q*2; b+=bare(540-170-q*900,1110+q*260,z)+bare(540+170+q*900,1110+q*260,z,-1)}
   return {art:b+sign(860,1240,1)+night('<path d="M540 900L80 2000H1000Z"/><ellipse cx="540" cy="1120" rx="300" ry="260"/>')+man(540,y,s,{look:0,pupil:[0,0],eye:1.1,mouth:'gasp',armR:80}),cam:[540+(f%2?5:-5),960,1]}},
 through(f,t){ const e=SP.g1[1]-SH.through[0]+.45; if(t<.17) return {raw:'<rect width="1080" height="1920" fill="#dff0f7"/>'};
   if(t<e) return {art:roadBack(f*4,0)+night('','#232a5e')+man(540,1290,2.1,{look:0,pupil:[0,0],eye:1.08,brow:[16,-22],mouth:M('man',f)}),cam:[540,900,1.18]};
   return {art:road(f,{sc:f*20,ride:{face:{eye:1.16,pin:1,brow:[16,-16],mouth:'wobble',look:.6,headTilt:f%2?2:-2}}}),cam:wrenCU}},
 house(f,t){ const d=SH.house[1]-SH.house[0], slam=2.9*TL.pause, bx=t<.9?-90+t*520:378, run=t>1.25;
   const wx=Math.min(925,470+(t-1.25)*340), inDoor=wx>=925; let s=houseExt({open:t>1.7&&t<slam});
   s+=night(HLIGHT);
   s+=run?g(`translate(${bx-30} 1390) rotate(-78)`,bikeFrame(t<2.6?f*40:0)):rideBike(bx,1370,BS,{rot:f*20,face:{mouth:'ee',eye:1.1,brow:[10,-14]}});
   if(run&&!inDoor){const n=(f>>1)%2;s+=puppet('wren',{x:wx,y:1370-(wx-470)*.2,s:1.05,look:.8,pupil:[.6,0],mouth:'gasp',eye:1.1,brow:[12,-14],tilt:n?9:-3,hop:n?16:0,armL:60,armR:70})}
   return {art:s,cam:t<1.3?[690,960,1]:[765,1000,1.12]}},
 locks(f,t){ const d=SH.locks[1]-SH.locks[0]; let s=`<rect width="1080" height="1920" fill="#8d5a3a"/><path d="M700 0V1920" ${st(16)}/><rect x="708" width="372" height="1920" fill="#7f9a8c"/><path d="M180 0V1920M440 0V1920" ${st(5,'#6f4a2e')}/>`;
   [.15,.4,.65].forEach((q,i)=>{const on=t>d*q,y=560+i*330;s+=paper(`<rect x="430" y="${y-70}" width="230" height="140" rx="12" fill="#cfc9bb" ${st(8)}/><rect x="744" y="${y-56}" width="110" height="112" rx="10" fill="#cfc9bb" ${st(8)}/><rect x="${on?500:400}" y="${y-24}" width="320" height="48" rx="12" fill="#8f8b82" ${st(8)}/><rect x="${on?560:460}" y="${y-66}" width="36" height="60" rx="10" fill="#e3c455" ${st(7)}/>`,10)}); return {raw:s}},
 safe(f,t){ const y=on('w8'); return {art:interior({})+puppet('wren',{x:700,y:1330,s:1.12,look:0,pupil:[0,0],mouth:y?M('wren',f):t<.6?'ee':t>2.6?'smile':'rest',lid:t<.6?.3:t>2.6?.25:0,brow:[4,-8],armR:t<1.2?80:8,hop:(f>>2)%2&&t<.8?5:0})+lampOverlay(DUSK),cam:t<1.6?[600,1000,1.15]:[690,1060,1.5]}},
 window(f,t){ const seen=t>.6; return {art:interior({man:seen?man(205,1168,.9,{look:.4,pupil:[.4,0],front:[1,96,'thumbR'],bob:0}):''})+puppet('wren',{x:680,y:1330,s:1.12,look:seen?-.75:0,pupil:[seen?-.6:0,0],eye:seen?1.12:1,mouth:seen?(on('w9')?M('wren',f):'wobble'):'smile',brow:[12,-14],hop:seen&&t<.85?28:0,armL:on('w9')?85:20,armR:20})+lampOverlay(DUSK),cam:[480,1000,1.12]}},
 thumb(f,t){ const z=t>SP.k6[0]-SH.thumb[0]-.15; return {art:interior({man:man(205,1168,.9,{look:.4,pupil:[.5,0],brow:[14,-20],mouth:'frown',front:[1,z?((f>>2)%3===0?90:97):96,'thumbR'],bob:0})})+lampOverlay(DUSK),cam:z?[375,1050,3.9]:t<1.6?[285,950,1.7]:[270,975,2]}},
 realize(f,t){ const q=[5,4,3][Math.floor(t/.5)]; if(t<1.5) return {art:road(f,{sc:q*900+t*60,man:[850,[0,0,0,1284,1272,1262][q],[0,0,0,1.16,1.08,.98][q]],sign:[640,q],pass:1,dark:'#2a3168',ride:{pass:1,face:{mouth:'rest',lid:q===5?.4:0}}}),cam:[[400,1040,1.2],[320,1050,1.4],[225,1050,1.75]][5-q]};
   return {art:interior({})+puppet('wren',{x:600,y:1330,s:1.12,look:0,pupil:[t<2.2?-.4:t<3?.2:.9,0],eye:1.16,pin:t>2.3?1:0,brow:[16,-18],mouth:t>2.3?'wobble':'small',headTilt:t>2.3&&f%2?1:0})+lampOverlay('#a2a7d4'),cam:[600,1050,1.9]}},
 behind(f,t){ const vis=t>1.0, n=Math.min(3,Math.floor((t-1)*4)); return {art:interior({})+lampOverlay(vis?'#5d649c':(f%4===0?'#5d649c':'#8c92c4'))+(vis?hole(puppet('pass',{x:805+(3-n)*50,y:1322,s:1.25,headTilt:-9,armL:14,armR:14})):'')+puppet('wren',{x:520,y:1330,s:1.12,look:0,pupil:[.95,0],eye:1.2,pin:1,brow:[20,-20],mouth:'wobble',headTilt:f%2?1.2:-1.2}),cam:[640,1040,1.4]}},
 eyes(f,t){ const o=t>.3, sh=o&&t<.9?(f%2?10:-10):0; return {raw:`<rect width="1080" height="1920" fill="#3a4070"/>`+hole(g(`translate(${540+sh} 860) scale(2.75)`,head('pass',{mouth:'rest',blink:1})))+(o?holeEyes(540+sh,850,2.6)+g(`translate(${540+sh} 1075)`,`<path d="M-215 -40Q0 120 215 -40Q0 78 -215 -40Z" fill="#fff"/>`):'')}},
 black(){return {raw:'<rect width="1080" height="1920" fill="#050409"/>'}},
 keeper(f,t){ const cut=t>SP.k8[1]-SH.keeper[0]+.1, sn=cut&&t<SP.k8[1]-SH.keeper[0]+.45, bl=f%40<2;
   const doll=(x,h)=>g(`translate(${x} 1010) scale(.42)`,`<path d="M0 -150a62 58 0 1 1 .1 0M-30 -150L-150 -110V-70L-60 -90L-84 40H-20V-10H20V40H84L60 -90L150 -70V-110L30 -150Z" fill="${h?'#050409':P.cream}" ${st(9)}/>`);
   let s=`<rect width="1080" height="1920" fill="#1b2048"/><circle cx="540" cy="800" r="430" fill="#f0e2b6" ${st(8)}/><path d="M0 1290Q540 1200 1080 1290V1920H0Z" fill="#11152f" ${st(8)}/>`;
   s+=`<path d="M330 1330Q350 900 460 850Q400 800 408 690Q300 690 268 652Q400 640 420 624Q430 500 540 496Q650 500 660 624Q680 640 812 652Q780 690 672 690Q680 800 620 850Q730 900 750 1330Z" fill="#0b0a14"/>`+(bl?'':`<ellipse cx="505" cy="720" rx="17" ry="20" fill="#fff"/><ellipse cx="577" cy="720" rx="17" ry="20" fill="#fff"/><circle cx="511" cy="722" r="4"/><circle cx="571" cy="722" r="4"/>`);
   s+=[330,456,582,708].map((x,i)=>i===2&&cut?'':doll(x+18,0)).join('')+(cut?g(`translate(0 ${Math.min(6,Math.floor((t-(SP.k8[1]-SH.keeper[0]+.1))*8))*45}) rotate(0)`,doll(600,0)):'');
   s+=g(`translate(690 1130) rotate(-38)`,[-1,1].map(d=>g(`rotate(${d*(sn?3:16)})`,`<path d="M-9 0L0 -170L9 0Z" fill="#cfd6dc" ${st(5)}/><ellipse cy="38" cx="${d*14}" rx="21" ry="32" fill="none" ${st(13,'#c23b2e')}/>`)).join('')+'<circle r="8" fill="#cfd6dc"/>'); return {raw:s}},
 loop(f,t){ const k=f-SH.loop[0]*12, x=1290-k*9; return {art:road(f,{sc:k*9,bx:70,sign:[x-290,5],man:[x,1266,1.02],ride:{who:'rider2',pass:t>1.9,face:{look:.7,mouth:t>2?'small':'rest',brow:[6,-10]}}})+ghost(puppet('pale',{x:x+290,y:1276,s:1.02,ghost:1,look:-.5,pupil:[-.5,0],eye:1.08,brow:[14,-20],mouth:t>2.4&&(f>>1)%2?'oh':'frown',front:[-1,(f>>1)%2&&t>2.4?96:86,'thumbL'],hop:f%12<6?6:0})),cam:[540,960,1],text:t>1.9?'THEY’RE NOT HITCHHIKING.':''}},
};
let NOW=0; const on=n=>NOW>=SP[n][0]&&NOW<SP[n][1];
const wrap=(s,n=26)=>{const w=s.split(' '),k=Math.ceil(s.length/n);let best=null;for(let m=Math.ceil(s.length/k)-2;m<60;m++){const o=[''];for(const x of w){const l=(o.at(-1)+' '+x).trim();l.length>m&&o.at(-1)?o.push(x):o[o.length-1]=l}if(o.length<=k){best=o;break}}return best||[s]};
const outline=(x,y,z,fill,s,sw=17)=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="Lilita" font-size="${z}" fill="${fill}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round" paint-order="stroke">${s}</text>`;
function setup(T){TL=T;TL.mouth={wren:T.mouth.w,man:T.mouth.g};SH=Object.fromEntries(T.shots.map(([n,a,b])=>[n,[a,b]]));SP=T.spans}
function frame(f){ uid=0; const t=NOW=f/12+1e-6, sh=TL.shots.find(([n,a,b])=>t>=a&&t<b)||TL.shots.at(-1), r=SCENES[sh[0]](f,t-sh[1]);
  let s=r.raw||g(`translate(540 960) scale(${r.cam[2]}) translate(${-r.cam[0]} ${-r.cam[1]})`,r.art); s+=r.over||'';
  if(r.text) wrap(r.text,17).forEach((l,i)=>s+=outline(540,560+i*92,86,'#ff5a48',l,22));
  const c=Object.entries(SP).find(([n,[a,b]])=>t>=a-.05&&t<Math.min(b+.3,sh[2])&&a>=sh[1]-.1);
  if(c){const [w,x]=TL.lines[c[0]], L=wrap(x.replace(/'/g,'’')), next=Object.values(SP).some(([a])=>a>c[1][0]&&t>=a-.05); if(!next||1) L.forEach((l,i)=>s+=outline(540,1410-(L.length-1-i)*66,60,{w:'#fff',k:'#ffe39a',g:'#bfe6f7',p:'#ff6a5a'}[w],l))}
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920">${DEFS}${s}</svg>`}
