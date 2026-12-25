// "One Mile Closer": scenes. Bea, Walt and Gus are the same puppets as in samples/cutout-style.
let TL=null, SH={}, SP={}, NOW=0;
Object.assign(STYLE,{line:.62,shadow:0,eye:1.07,mouth:1.14});
// TV-cutout acting: the talker's head jerks on every syllable and an arm flaps; everyone else turns to look.
const SPOT={u:0,w:1,o:2,r:3,b:4}, OPEN={open:-9,wide:-14,oh:-10,ee:-7,small:-3};
const talker=()=>['b','w','u','o','r','d','c','m','v','h','q','l','e','y','s','t'].find(k=>Object.keys(TL.lines).some(n=>TL.lines[n][0]===k&&NOW>=SP[n][0]-.05&&NOW<SP[n][1]+.05));
// everyone has a resting face, so nobody ever stands there blank
const REST={b:{lid:.2,lidA:9},o:{brow:[10,-16]},u:{brow:[7,0]},r:{brow:[8,-4]}};
const shout=()=>Object.keys(TL.lines).some(n=>TL.lines[n][1].includes('!')&&NOW>=SP[n][0]-.05&&NOW<SP[n][1]+.05);
function act(k,o,f,order){ const T=talker(), beat=Math.floor(f/3);
  if(!o.pin){ if(o.eye===undefined||o.eye<=1.02) for(const q in REST[k]||{}) if(o[q]===undefined&&!(q!=='brow'&&o.brow))o[q]=REST[k][q]; if(k==='r'&&(!o.mouth||o.mouth==='rest'))o.mouth='smile' }
  if(T===k&&shout()&&!o.pin){ const a=[98,118,86,108][f%4]; o.hop=[0,16,22,10][f%4]; o.eye=1.12; o.brow=[16,-6]; o.lid=0; if(k!=='w')o.armL=a; if(k==='u'&&o.front)o.front=[1,a,'sock']; else if(k!=='w'&&!o.front)o.armR=a }
  if(T===k){ o.tilt=(o.tilt||0)+[-3,0,3,0][beat%4]; o.headY=(o.headY||0)+(OPEN[o.mouth]||0); o.headTilt=(o.headTilt||0)+[-5,2,5,-1,4,-4][beat%6]; if(!o.hop&&beat%4===0)o.hop=5; if(!o.pin&&!shout())o.brow=[[4,-6],[12,-8],[6,4]][Math.floor(f/7)%3];
    if(k==='u'&&o.front&&shout()); else if(k==='u'&&o.front)o.front=[1,[84,112,92,120][beat%4],'sock']; else if((k!=='w'||!o.sit)&&!shout())o.armL=Math.max(o.armL||8,[14,62,30,78][beat%4]) }
  else if(T&&!o.pin&&!o.hold){ const d=Math.sign(order[T]-order[k]); o.look=d*(beat%9<7?.6:.15); o.pupil=[d*.55,0]; o.headTilt=(o.headTilt||0)+d*(Math.floor(f/8)%2?3:0); if(shout()){o.eye=1.12;o.lid=0;o.headY=(o.headY||0)+8;o.pupil=[d*.7,0]} }
  else if(!T&&!o.pin&&!o.hold&&Object.keys(TL.lines).some(n=>'bwuor'.includes(TL.lines[n][0])&&NOW>SP[n][1]+.05&&NOW<SP[n][1]+.95)){ o.look=0; o.pupil=[0,0]; o.lid=Math.max(o.lid||0,.22); o.lidA=0; o.mouth='rest'; o.hop=0; if(NOW*12%12<1.5)o.blink=1 }
  return o }
const helmet=(col,c2)=>fx=>`<path d="M-152 -40C-160 -190 160 -190 152 -40Q0 -92 -152 -40Z" fill="${col}" ${st()}/><path d="M-84 -76Q-72 -132 -44 -148M0 -88V-152M84 -76Q72 -132 44 -148" fill="none" ${st(13,c2)}/>`;
Object.assign(CAST.bea,{mitt:'#c23b2e'}); Object.assign(CAST.walt,{mitt:'#3f5f9c'});
// propeller beanie: two-tone panels, curls showing underneath, blade flips as he moves
Object.assign(CAST.gus,{mitt:'#d9783a',hat:()=>{const w=[62,40,12,40][Math.floor(NOW*12)%4]; return `<path d="M-92 -112Q-88 -196 0 -198Q88 -196 92 -112Q0 -138 -92 -112Z" fill="#7a4fa3" ${st()}/><path d="M-34 -124Q-36 -186 0 -198Q36 -186 34 -124Q0 -130 -34 -124Z" fill="#f2c230" ${st()}/><path d="M0 -196V-218" ${st(9)}/><path d="M0 -218Q${-w*.6} -238 ${-w} -220Q${-w*.6} -206 0 -218Q${w*.6} -238 ${w} -220Q${w*.6} -206 0 -218Z" fill="#e2543f" ${st()}/><circle cy="-218" r="7" fill="#f2c230" ${st(4)}/>`}});
Object.assign(CAST,{
  roz:{skin:'#eebd96',coat:'#4f9fd0',leg:'#5b4a86',shoe:'#2a2430',hair:'#e3b24a',mitt:'#e0709a',
    back:()=>`<path d="M-150 -40C-178 40 -170 96 -152 132H152C170 96 178 40 150 -40Z" fill="#e3b24a" ${st()}/>`,
    front:fx=>`<path d="M-149 6C-158 -150 158 -150 149 6L132 20C128 -40 96 -72 ${30+fx} -84C-10 -56 -90 -52 -130 20Z" fill="#e3b24a" ${st()}/>`,
    hat:()=>`<path d="M-140 -72Q-128 -186 0 -186T140 -72Z" fill="#e0709a" ${st()}/><path d="M-90 -106l22 -22 22 22 22 -22 24 22 24 -22 22 22 22 -22 22 22" fill="none" ${st(9,'#f6efd9')}/><path d="M-148 -58Q0 -104 148 -58L146 -86Q0 -130 -146 -86Z" fill="#c95683" ${st()}/>`,
    deco:`<path d="M-100 -84Q0 -72 100 -84M-100 -52Q0 -40 100 -52" fill="none" ${st(5)}/><path d="M0 -118V0" ${st(5)}/>`},
  otis:{skin:'#a8714a',coat:'#5d9a4a',leg:'#4a4a58',shoe:'#2a2430',hair:'#2a1d1a',mitt:'#e8b32a',
    front:fx=>`<path d="M-147 -26C-150 -170 150 -170 147 -26C128 -86 88 -100 0 -100S-128 -86 -147 -26Z" fill="#2a1d1a" ${st()}/>`,
    hat:fx=>`<path d="M-152 -6C-166 -190 166 -190 152 -6" fill="none" ${st(30)}/><path d="M-152 -6C-166 -190 166 -190 152 -6" fill="none" stroke="#e2543f" stroke-width="13"/>`+[-1,1].map(d=>`<ellipse cx="${d*152}" cy="8" rx="25" ry="42" fill="#e2543f" ${st()}/><ellipse cx="${d*156}" cy="8" rx="10" ry="24" fill="#2a2430"/>`).join(''),
    deco:`<path d="M-50 -122Q0 -70 50 -122" fill="none" ${st(9)}/><path d="M-16 -96V-62M16 -96V-62" ${st(6,'#f6efd9')}/><path d="M-46 -20V-46H46V-20" fill="#4d8340" ${st(4)}/>`},
  man:{skin:'#e3edf2',coat:'#a9c3d2',leg:'#a9c3d2',shoe:'#a9c3d2',hair:'#8fa9b9',
    front:fx=>helmet('#c4d8e2','#8fa9b9')(fx)+`<path d="M${fx-30} 108q8 -7 15 0t15 0t15 0t15 0" fill="none" ${st(4,'#8fa9b9')}/>`,
    deco:`<path d="M-44 -118L-30 -10M44 -118L30 -10" ${st(15,'#dff0f7')}/><path d="M0 -118V0" ${st(4)}/>`},
  rider2:{skin:'#8b5a3a',coat:'#5b7fc0',leg:'#5d5140',shoe:'#2a2430',hair:'#251a1c',front:helmet('#e8b32a','#a87a16'),deco:`<path d="M0 -118V0" ${st(4)}/>`},
  pass:{skin:'#000',coat:'#000',leg:'#000',shoe:'#000',hair:'#000',
    back:()=>[-1,1].map(d=>[0,1,2,3,4].map(i=>`<ellipse cx="${d*(138+i*7)}" cy="${30+i*42}" rx="${27-i*2}" ry="27" fill="#000"/>`).join('')+`<path d="M${d*172} 216l-26 52h52z" fill="#000"/>`).join('')}
});
// fist with the thumb straight out sideways, drawn upright whatever the arm angle
const fist=d=>g(`translate(${-d*8} 0) scale(${d} 1)`,`<path d="M2 -17H44Q55 -17 55 -9T44 -1H2Z" fill="#e3edf2" ${st()}/><rect x="-20" y="-19" width="36" height="42" rx="12" fill="#e3edf2" ${st()}/><path d="M-4 2H15M-4 12H14" ${st(3,'#8fa9b9')}/>`);
PROPS.thumbL=fist(-1); PROPS.thumbR=fist(1);
// A person-shaped hole cut out of the paper: solid black with a pale rim where the paper edge shows.
const DEFS=`<defs><filter id="hole" x="-30%" y="-30%" width="160%" height="160%" color-interpolation-filters="sRGB"><feColorMatrix in="SourceGraphic" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 14 -8" result="a"/><feOffset in="a" dx="7" dy="7" result="o"/><feFlood flood-color="#b9c0d4"/><feComposite operator="in" in2="a" result="rim"/><feFlood flood-color="#050409"/><feComposite operator="in" in2="o"/><feComposite operator="in" in2="a" result="core"/><feMerge><feMergeNode in="rim"/><feMergeNode in="core"/></feMerge></filter><filter id="pale" x="-30%" y="-30%" width="160%" height="160%" color-interpolation-filters="sRGB"><feColorMatrix values=".22 .42 .1 0 .27  .22 .42 .1 0 .32  .22 .42 .1 0 .36  0 0 0 .9 0"/></filter></defs>`;
const hole=s=>`<g filter="url(#hole)">${s}</g>`;
const ghost=(s,o=.93)=>`<g opacity="${o}">${s}</g>`;
const holeEyes=(x,y,k,open=1)=>g(`translate(${x} ${y}) scale(${k})`,open?[-1,1].map(d=>`<ellipse cx="${d*40}" cy="-10" rx="40" ry="47" transform="rotate(${d*9} ${d*40} -10)" fill="#fff"/><circle cx="${d*22}" cy="-6" r="5" fill="#050409"/>`).join(''):'');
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

// The day runs out as they get closer to home: one flat sky and one flat tint per mile.
const TONE={5:['#8fc4e4','#ffffff'],4:['#f5d08a','#fff0d8'],3:['#f2a868','#ffdfc0'],2:['#dc7f78','#f0c0bc'],1:['#9d70a6','#d3adcb'],0:['#6a5a9a','#b3a0cc']};
const tint=(c,extra='')=>`<rect x="-900" y="-900" width="3200" height="3800" fill="${c}" style="mix-blend-mode:multiply"/>`+extra;
const cloud=(x,y,k)=>g(`translate(${x} ${y}) scale(${k})`,`<path d="M-110 30A38 38 0 0 1 -86 -34A56 56 0 0 1 16 -58A46 46 0 0 1 92 -20A30 30 0 0 1 104 30Z" fill="${P.cloud}"/>`);
const snako=(x)=>g(`translate(${x} 1210) scale(.62)`,paper(`<rect x="-160" y="-660" width="320" height="660" fill="${P.teal}" ${st()}/><rect x="-138" y="-638" width="276" height="84" fill="${P.cream}" ${st()}/><text y="-576" text-anchor="middle" font-family="Lilita" font-size="60" fill="${P.red}">SNAK-O</text><rect x="-138" y="-536" width="276" height="74" fill="#1d1a20" ${st()}/><rect x="-138" y="-444" width="196" height="224" fill="#e4eef0" ${st()}/>${[0,1,2].map(r=>[0,1,2,3].map(i=>`<rect x="${-128+i*46}" y="${-428+r*74}" width="34" height="44" fill="${['#c23b2e','#2f6f9e','#e8b32a','#8a9a4a','#d9783a'][(i+r*2)%5]}" ${st(3)}/>`).join('')).join('')}<rect x="-116" y="-190" width="232" height="140" fill="#1d1a20" ${st()}/>`,6));
function town(sc,mile=5){
  const W=2700, w=(x,p=1,per=W)=>((x-sc*p)%per+per)%per-800, [sky,mul]=TONE[mile];
  let s=`<rect x="-900" y="-900" width="3200" height="3800" fill="${sky}"/>`; [[200,330,1.15],[820,460,.9],[1500,280,1.05],[2100,420,1]].forEach(([x,y,k])=>s+=cloud(w(x,.12),y,k));
  const hx=-((sc*.3)%900); s+=paper(`<path d="M${hx-900} 960${'q225 -170 450 0t450 0'.repeat(5)}V1300H${hx-900}Z" fill="${P.hill2}" ${st()}/>`,5);
  s+=building(w(0),440,400,'#a8553f','#6b3a30','BAKERY',P.red)+tree(w(530),1192,1.2,'#d07a2c')+building(w(640),560,430,'#d8bd86','#8d5a3a','SUDS LAUNDRY',P.teal)+snako(w(1310))+building(w(1430),460,370,'#6f8fa8','#3f5568','DINER',P.red)+tree(w(1990),1192,1.35,'#b8492c')+building(w(2110),360,440,'#8a9a6a','#55633a','BOOKS','#7a3b66')+tree(w(2570),1192,1.15,'#d9a02f');
  s+=`<rect x="-900" y="1188" width="3200" height="1600" fill="${P.walk}" ${st()}/><path d="M-900 1326H2300" ${st(4)}/><rect x="-900" y="1346" width="3200" height="1500" fill="${P.road}" ${st()}/>`;
  for(let i=0;i<12;i++) s+=`<path d="M${w(i*225+30)} 1190l-28 134" ${st(3,'#8f8b82')}/>`;
  for(let i=0;i<9;i++) s+=`<rect x="${w(i*300)}" y="1560" width="180" height="24" fill="#e3c455"/>`;
  return [s,mul]}
const EY=1376, KS=.68, KX={gus:-20,walt:165,otis:350}, BX=655;
const can2=s=>g(`translate(0 -58)`,`<g transform="scale(1.15)">${PROPS.can}</g>`+[-1,1].map(d=>`<circle cx="${d*30}" cy="4" r="17" fill="${CAST.walt.skin}" ${st()}/>`).join(''));
// bike + wagon. o: rot, bob, b/w/u face options, pass (show the fourth rider)
function convoy(x,y,o){
  const bob=o.bob||0, sag=o.sag||0, kid=(who,kx,a)=>g(`translate(${kx} ${-108+sag+(Math.floor(NOW*12)+(who==='walt'?3:0))%6*-1.6}) rotate(${(Math.floor(NOW*4)+(who==='walt'?1:0))%2?2:-2})`,puppet(who,{x:0,y:0,s:KS,sit:1,...a})+(who==='walt'?g(`rotate(${a.tilt||0}) scale(${KS})`,can2()):''));
  const wh=X=>g(`translate(${X} -30)`,`<circle r="30" fill="#2a2430" ${st()}/><circle r="15" fill="${P.cream}" ${st(4)}/>`+g(`rotate(${o.rot})`,`<path d="M-14 0H14M0 -14V14" ${st(4)}/>`));
  let s=`<path d="M440 -62L545 -72" ${st(15)}/><path d="M440 -62L545 -72" ${st(6,'#cfc9bb')}/>`;
  if(o.pass) s+=hole(g(`translate(-213 ${-112+bob+sag}) rotate(-3)`,puppet('pass',{x:0,y:0,s:KS*1.08,sit:1,front:[1,64]})));
  s+=kid('gus',KX.gus,{look:.4,pupil:[.3,0],front:[1,84,'sock'],...o.u})+kid('walt',KX.walt,{lid:.36,look:.4,pupil:[.3,0],armL:4,armR:4,...o.w})+kid('otis',KX.otis,{look:.4,pupil:[.3,0],...o.o});
  s+=paper(g(`translate(0 ${sag})`,`<path d="M-277 -128H452L436 -44H-261Z" fill="${P.red}" ${st()}/><path d="M-283 -128H458" ${st(16)}/><path d="M-283 -128H458" ${st(7,'#e06a5a')}/><path d="M-271 -92H445" ${st(9,P.cream)}/>`))+wh(-205)+wh(380);
  s+=`<rect x="${BX-184}" y="-264" width="100" height="132" fill="#b07a45" ${st()}/><path d="M${BX-184} -231h100M${BX-184} -198h100M${BX-184} -165h100" ${st(4)}/>`+puppet('roz',{x:BX-134,y:-264+bob*1.6,s:KS*.95,look:.5,pupil:[.3,0],armL:Math.floor(NOW*3)%2?40:58,armR:24,tilt:Math.floor(NOW*3)%2?3:-3,...o.r});
  s+=rideBike(BX,0,.78,{who:'bea',rot:o.rot,ding:o.ding,bob:bob*1.2,tilt:o.tilt||0,face:{look:.6,pupil:[.35,0],...o.b}});
  return g(`translate(${x} ${y})`,s)}
const man=(x,y,s,o={})=>ghost(puppet('man',{x,y,s,ghost:1,look:-.4,pupil:[-.4,.1],brow:[10,-16],mouth:'frown',front:[-1,86,'thumbL'],...o}),.86);
const M=k=>TL.mouth[k][Math.floor(NOW*12)]||'rest', on=n=>NOW>=SP[n][0]&&NOW<SP[n][1], after=n=>NOW>=SP[n][1], since=n=>NOW-SP[n][0];
const F=()=>({r:{mouth:M('r')},o:{mouth:M('o')},b:{mouth:M('b')},w:{mouth:M('w')},u:{mouth:M('u')}});
// a riding shot. o: mile, sc, man[x,y,s], manO, sign[x], white, ride
function ride(f,o){
  const [bg,mul]=town(o.sc,o.mile), face=F(), r=o.ride||{}; ['b','w','u','o','r'].forEach(k=>Object.assign(face[k],r[k]||{}));
  if(face.u.front===undefined)face.u.front=[1,84,'sock']; face.w.sit=1;
  for(const k of 'bwuor'){ act(k,face[k],f,SPOT); if((f+{b:0,w:17,u:31,o:9,r:23}[k])%47<2&&!face[k].pin)face[k].blink=1 }
  let s=bg+(o.sign!=null?sign(o.sign,1290,o.mile):'')+tint(mul)+(o.white?ghost(g(`translate(${o.white} 1306) scale(.8) rotate(-6)`,bikeFrame(20,{white:1}))):'');
  if(o.mile>=4) s+=[['mom',420,{armR:120,mouth:f%10<5?'open':'small'}],['slice',1330,{mouth:'frown',brow:[10,-18],s:.5}],['e2',1900,{armL:f%8<4?60:80,holdL:'pizza'}]].map(([w,x,a])=>{const X=((x-o.sc)%2700+2700)%2700-800, q={x:X,y:1262,s:.6,look:-.3,blink:(f+x)%40<2,...a}; return w==='mom'?adult(w,q):puppet(w,q)}).join('');
  if(o.man) s+=man(o.man[0],o.man[1],o.man[2],{hop:f%12<6?0:6,...o.manO});
  return s+convoy(0,EY,{rot:o.sc*1.1,bob:f%6<3?0:-4,...r,...face})+(o.over||'')}
const WIDE=[400,1085,.94], BOYS=[165,1125,1.55], BEA=[590,1050,1.7], GUS=[-7,1130,2.4];

function interior(o={}){ // window left, door right
  let s=`<rect x="-900" y="-900" width="3200" height="3800" fill="#a9c3a4"/>`;
  for(let x=-840;x<2300;x+=120) s+=`<rect x="${x}" y="-900" width="56" height="2140" fill="#b6cdaf"/>`;
  s+=`<rect x="-900" y="1212" width="3200" height="1600" fill="#c08a58" ${st()}/><path d="M-900 1330H2300M-900 1460H2300M-900 1640H2300" ${st(4,'#94643c')}/><rect x="-900" y="1190" width="3200" height="26" fill="${P.cream}" ${st()}/>`;
  s+=`<clipPath id="win"><rect x="-6" y="684" width="450" height="400"/></clipPath><g clip-path="url(#win)"><rect x="-20" y="670" width="480" height="430" fill="${TONE[0][0]}"/><path d="M-20 1010Q200 940 470 1020V1200H-20Z" fill="#7a6a4c" ${st(4)}/><circle cx="375" cy="745" r="26" fill="#fff3cf" ${st(4)}/>${o.man||''}</g><path d="M219 684V1084M-6 800H444" ${st(11)}/><path d="M219 684V1084M-6 800H444" ${st(5,P.cream)}/><rect x="-6" y="684" width="450" height="400" fill="none" ${st(17)}/><rect x="-6" y="684" width="450" height="400" fill="none" ${st(8,P.cream)}/>`;
  s+=paper(`<path d="M-44 660H40Q30 890 -44 1120ZM482 660H404Q414 890 482 1120Z" fill="#d9783a" ${st()}/><path d="M-66 654H504" ${st(14)}/>`,6);
  s+=paper(`<rect x="560" y="740" width="170" height="130" fill="${P.cream}" ${st()}/><path d="M574 852L626 786L660 826L684 802L716 852Z" fill="${P.hill}" ${st(3)}/>`,5);
  s+=paper(`<rect x="830" y="660" width="270" height="546" fill="#a8553f" ${st(7)}/><rect x="868" y="700" width="194" height="190" fill="#8f4634" ${st(4)}/><rect x="868" y="930" width="194" height="230" fill="#8f4634" ${st(4)}/><circle cx="862" cy="950" r="13" fill="#e3c455" ${st(4)}/>${[750,830,1030].map(y=>`<rect x="818" y="${y}" width="68" height="22" fill="#cfc9bb" ${st(4)}/>`).join('')}`,6);
  return s}
const winMan=(o={})=>man(140,1142,.9,{look:.4,pupil:[.4,0],front:[1,96,'thumbR'],...o});
// the three kids in a row. order left to right: Walt, Gus, Bea
const row=(f,b,w,u,s=.68,o={...u,brow:u.pin?u.brow:[6,-12],mouth:M('o')==='rest'?(u.pin?'wobble':'rest'):M('o'),armL:8,front:undefined,hop:u.hopAll||0},r={...u,mouth:M('r')==='rest'&&u.pin?'wobble':M('r'),brow:u.pin?u.brow:undefined,armL:10,armR:10,front:undefined,hop:0})=>{ const d={r:{...r},o:{mouth:M('o'),...o},b:{mouth:M('b'),...b},w:{mouth:M('w'),lid:.36,armL:12,holdL:'can',...w},u:{mouth:M('u'),armR:14,holdR:'sock',...u}};
  for(const k of 'bwuor'){ act(k,d[k],f,{w:0,o:1,u:2,r:3,b:4}); if((f+{b:5,w:20,u:33,o:12,r:26}[k])%43<2&&!d[k].pin)d[k].blink=1 }
  return puppet('walt',{x:140,y:1330,s,...d.w})+puppet('otis',{x:335,y:1330,s,...d.o})+puppet('gus',{x:530,y:1330,s,...d.u})+puppet('roz',{x:725,y:1330,s,...d.r})+puppet('bea',{x:920,y:1330,s,...d.b})};
function houseExt(open){
  let [s,mul]=town(520,0); const y=1215;
  s+=paper(`<rect x="560" y="800" width="640" height="415" fill="#e0c890" ${st(7)}/><path d="M510 806L880 560L1250 806Z" fill="${P.red}" ${st(7)}/><rect x="630" y="900" width="140" height="130" fill="#ffd97a" ${st()}/><path d="M700 900v130M630 965h140" ${st(5)}/><rect x="840" y="920" width="170" height="295" fill="${open?'#2a1c30':'#a8553f'}" ${st(7)}/>${open?`<path d="M840 920L786 950V1238L840 1215Z" fill="#8f4634" ${st()}/>`:`<circle cx="988" cy="1075" r="10" fill="#e3c455" ${st(4)}/>`}<text x="1100" y="980" text-anchor="middle" font-family="Lilita" font-size="54" fill="${INK}">16</text>`,8)+`<path d="M805 1215H1045L1085 1262H765Z" fill="#cfc9bb" ${st()}/>`;
  return s+tint(mul,'<rect x="634" y="904" width="132" height="122" fill="#ffd97a" opacity=".55"/>')}

const SCARED={pin:1,eye:1.12,lid:0,brow:[16,-18],mouth:'wobble'};
const manPass=(name,lead,v)=>{const k=NOW*12-(SH[name][0]+lead)*12;return 1190-k*v};
const SCENES={
 hook(f,t){ return {art:ride(f,{mile:4,sc:f*17,man:[manPass('hook',-1.2,18),1296,1.12],sign:null,ride:{u:{look:.8,pupil:[.6,0],brow:[14,-8]},w:{look:.7,pupil:[.5,0]},b:{brow:[-2,10],lid:.18,lidA:10}}}),cam:WIDE,text:'SAME MAN. EVERY MILE.'}},
 title(f,t){ const n=Math.min(3,Math.floor(t*4)+1), sh=(x,y,r,w,z,col,tc)=>g(`translate(540 ${y}) rotate(${r})`,paper(`<rect x="${-w/2}" y="-84" width="${w}" height="124" fill="${col}" ${st()}/><text text-anchor="middle" y="${z*.18}" font-family="Lilita" font-size="${z}" fill="${tc}">${x}</text>`,10));
   return {raw:`<rect width="1080" height="1920" fill="#e08a4e"/><circle cx="540" cy="880" r="420" fill="#f7d78c" ${st()}/><path d="M0 1240Q300 1120 620 1230T1080 1200V1920H0Z" fill="${P.hill}" ${st()}/>`+sh('ONE MILE',800,-4,640,110,P.cream,P.red)+(n>1?sh('CLOSER',960,3,520,110,P.red,P.cream):'')+sh('EPISODE 1',640,2,330,58,P.red,P.cream)}},
 ride(f,t){ const q=NOW>SP.u2[0]-.25, z=NOW>SP.b1[0]-.12; return {art:ride(f,{mile:5,sc:f*14,ride:{b:{mouth:z?M('b'):'rest',lid:z?.4:0},u:{brow:q?[12,-18]:[6,0],hop:q&&!z&&f%4<2?8:0,tilt:q&&f%4<2?3:0,mouth:q?M('u'):'smile'},w:{}}}),cam:z?BEA:q?GUS:WIDE}},
 mile5(f,t){ const x=manPass('mile5',1.0,11), z=NOW>SP.b2[0]-.15; return {art:ride(f,{mile:5,sc:SH.mile5[0]*168+t*132,man:[x,1296,1.0],sign:x-250,ride:{b:{lid:z?.42:0,mouth:z?M('b'):'rest'},u:{pupil:[.6,0],mouth:'smile'}}}),cam:WIDE}},
 boys1(f,t){ return {art:ride(f,{mile:5,sc:f*14,ride:{w:{look:-.5,pupil:[-.5,0]},u:{look:-.6,pupil:[-.5,0],brow:[10,-6]}}}),cam:BOYS}},
 mile4(f,t){ const x=manPass('mile4',.1,13); return {art:ride(f,{mile:4,sc:SH.mile4[0]*168+t*156,man:[x,1300,1.08],sign:x-255,ride:{u:{look:.8,pupil:[.6,0],brow:[14,-6],eye:1.06,armL:NOW>SP.u4[0]-.1?80:8,mouth:on('u4')?M('u'):NOW<SP.u4[0]?'rest':'smile'},w:{look:.7},b:{pupil:[.6,0]}}}),cam:WIDE}},
 boys2(f,t){ return {art:ride(f,{mile:4,sc:f*14,ride:{w:{look:-.4,pupil:[-.5,0],brow:[8,-8]},u:{look:NOW>SP.u5[0]-.2?.6:-.4,pupil:[.3,0],brow:[12,-4],mouth:after('u5')?'smile':M('u')}}}),cam:BOYS}},
 mile3(f,t){ const x=manPass('mile3',.1,12), z=NOW>SP.b3[0]-.15; return {art:ride(f,{mile:3,sc:SH.mile3[0]*168+t*132,man:[x,1304,1.16],sign:x-260,ride:{sag:9,tilt:(f>>2)%2?-2:2,b:{lid:.24,lidA:18,brow:[-6,18],mouth:z?M('b'):'ee',headTilt:(f>>2)%2?5:-3},u:{},w:{}}}),cam:z&&t>1.7?BEA:WIDE}},
 lunch(f,t){ return {art:ride(f,{mile:3,sc:f*9,ride:{sag:9,u:{look:0,pupil:[0,0],brow:[10,-6],mouth:after('u6')?'smile':M('u')},w:{look:-.5,pupil:[-.6,0]}}}),cam:GUS}},
 hand(f,t){ const a=NOW-SP.u7[0], n=Math.max(0,Math.min(4,Math.floor(t*2.6)-0)), h=NOW<SP.w4[0]-.2, w=!h&&NOW<SP.u8[0]-.3, X=-91;
   const fing=[0,1,2,3].slice(0,n).map(i=>`<rect x="${X+i*15}" y="${1168-(i%3?4:0)}" width="13" height="${42+(i%3?9:0)}" rx="6.5" fill="#050409" stroke="#d6dbe8" stroke-width="1.6"/>`).join('');
   return {art:ride(f,{mile:3,sc:f*9,over:fing,ride:{sag:9,u:{look:h?.55:0,pupil:h?[.5,0]:w?[.6,0]:NOW>SP.u8[1]+.4?[-.95,.3]:[0,0],lid:h&&t>1.2?.25:0,brow:h?[-2,8]:[12,-14],eye:NOW>SP.u8[1]+.4?1.12:1,mouth:NOW>SP.u8[1]+.4?'wobble':M('u')},w:{look:w?-.5:.3,pupil:[w?-.4:.4,0]}}}),cam:h?GUS:w?[75,1125,2.0]:[-20,1130,2.8]}},
 mile2(f,t){ const x=manPass('mile2',-.1,11), z=NOW>SP.w5[0]-.2; return {art:ride(f,{mile:2,sc:SH.mile2[0]*168+t*132,man:[x,1306,1.22],sign:x-280,white:x+270,manO:{mouth:['small','open','oh','small'][(f>>2)%4],front:[-1,[74,82,90,98][(f>>2)%4],'thumbL'],armR:20,brow:[18,-20],eye:1.05},ride:{sag:12,w:{look:.7,pupil:[.6,0],lid:.2},u:{look:.7,pupil:[.6,0],brow:[10,-12]},b:{lid:.24,lidA:18,brow:[-6,20],mouth:'frown'}}}),cam:WIDE}},
 mile1(f,t){ const d=SH.mile1[1]-SH.mile1[0], s=[.42,.5,.6,.74,.92,1.15,1.5,2.0][Math.min(7,Math.floor(t/d*8))], y=1130+s*190, [sky,mul]=TONE[1];
   let b=`<rect x="-900" y="-900" width="3200" height="3800" fill="${sky}"/>`+cloud(250,420,1)+cloud(860,560,.8)+`<path d="M-900 1000Q-100 860 540 960T2300 900V1400H-900Z" fill="${P.hill2}" ${st()}/>`+building(-60,330,420,'#a8553f','#6b3a30','BAKERY',P.red)+building(810,340,420,'#6f8fa8','#3f5568','DINER',P.red)+tree(380,1192,.7,'#d07a2c')+tree(720,1192,.7,'#d9a02f')+`<rect x="-900" y="1170" width="3200" height="1800" fill="${P.walk}" ${st()}/><path d="M490 1170H590L1500 2100H-420Z" fill="${P.road}" ${st()}/>`;
   for(let i=0;i<5;i++){const q=((i+(f%6)/6)/5)**2,yy=1176+q*860,w=8+q*60;b+=`<path d="M${540-w/2} ${yy}h${w}l${w*.12} ${20+q*120}h${-w*1.24}z" fill="#e3c455"/>`}
   return {art:b+sign(790,1290,1)+tint(mul)+man(540,y,s,{look:0,pupil:[0,0],eye:1.1,mouth:'gasp',armR:80}),cam:[540+(f%2?5:-5),960,1]}},
 through(f,t){ if(t<.17) return {raw:'<rect width="1080" height="1920" fill="#f2f8fb"/>'}; const [bg,mul]=town(f*6,1);
   return {art:bg+tint(mul)+man(540,1290,2.1,{look:0,pupil:[0,0],eye:1.08,brow:[16,-22],mouth:M('g'),front:[-1,[78,84,90,96][Math.min(3,Math.max(0,Math.floor(since('g1')/(SP.g1[1]-SP.g1[0])*4)))],'thumbL']}),cam:[540,900,1.18]}},
 math(f,t){ const z=NOW>SP.w6[0]-.2; return {art:ride(f,{mile:1,sc:f*14,ride:{sag:12,b:{pin:1,eye:1.12,brow:[14,-16],mouth:'wobble'},u:{look:0,pupil:[z?.4:0,0],brow:[10,-12],armL:z?8:90},w:{look:z?0:-.3,pupil:[z?0:-.3,0]}}}),cam:z?[110,1130,2.0]:[330,1110,1.02]}},
 house(f,t){ const slam=3.4*TL.pause, open=t>1.5&&t<slam; let s=houseExt(open);
   const kids=[['bea',480,1.15],['roz',400,1.28],['otis',330,1.45],['walt',180,1.7],['gus',30,2.05]], arr=t<.9;
   if(arr) s+=convoy(-560+t*330,EY+8,{rot:f*30,b:{mouth:'ee',eye:1.1,brow:[10,-14]},w:{mouth:'small'},u:{mouth:'gasp',brow:[14,-12]},o:{mouth:'gasp',brow:[14,-12]}});
   else { s+=g('translate(-250 1384)',paper(`<path d="M-92 -128H452L436 -44H-76Z" fill="${P.red}" ${st()}/><path d="M-98 -128H458" ${st(16)}/><path d="M-98 -128H458" ${st(7,'#e06a5a')}/>`)+[-20,380].map(X=>`<circle cx="${X}" cy="-30" r="30" fill="#2a2430" ${st()}/><circle cx="${X}" cy="-30" r="15" fill="${P.cream}" ${st(4)}/>`).join(''))+g('translate(400 1400) rotate(-76) scale(.78)',bikeFrame(t<2.4?f*40:0));
     for(const [w,x0,d] of [...kids].reverse()){ const x=x0+Math.max(0,t-d+.25)*620, n=(f>>1)%2; if(t>d-.25&&x<925) s+=puppet(w,{x,y:1372-Math.max(0,(x-480)/445)*130,s:.72,look:.8,pupil:[.6,0],mouth:w==='walt'?'small':'gasp',lid:w==='walt'?.2:0,brow:[12,-14],tilt:n?9:-3,hop:n?16:0,armL:60,armR:w==='gus'?40:70,holdL:w==='walt'?'can':0,holdR:w==='gus'?'sock':0}) } }
   return {art:s,cam:arr?[390,1010,.8]:[690,1000,1.05]}},
 locks(f,t){ const d=SH.locks[1]-SH.locks[0]; let s=`<rect width="1080" height="1920" fill="#a8553f"/><path d="M700 0V1920" ${st(16)}/><rect x="708" width="372" height="1920" fill="#a9c3a4"/><path d="M180 0V1920M440 0V1920" ${st(5,'#8f4634')}/>`;
   [.15,.4,.65].forEach((q,i)=>{const o=t>d*q,y=560+i*330;s+=paper(`<rect x="430" y="${y-70}" width="230" height="140" rx="12" fill="#cfc9bb" ${st(8)}/><rect x="744" y="${y-56}" width="110" height="112" rx="10" fill="#cfc9bb" ${st(8)}/><rect x="${o?500:400}" y="${y-24}" width="320" height="48" rx="12" fill="#8f8b82" ${st(8)}/><rect x="${o?560:460}" y="${y-66}" width="36" height="60" rx="10" fill="#e3c455" ${st(7)}/>`,10)}); return {raw:s}},
 window(f,t){ const seen=t>.45, h=seen&&t<.7?26:0, e={look:-.6,pupil:[-.6,0],eye:1.08,hop:h}, y=NOW>SP.b5[0]-.15;
   return {art:interior({man:seen?winMan():''})+tint('#f3e6ec')+g('translate(190 0)',row(f,{...e,brow:y?[-4,14]:[12,-14],armL:y?80:10,mouth:y||on('b5')?M('b'):seen?'wobble':'smile'},{...e,eye:1,lid:.25,mouth:seen?'small':'rest'},{...e,brow:[16,-14],armL:on('u10')?92:10,mouth:on('u10')?M('u'):seen?'gasp':'smile'}  )),cam:NOW>SP.u10[0]-.1&&!y?[720,1150,2.2]:y?[1110,1150,2.2]:[600,1030,.8]}},
 thumb(f,t){ const z=NOW>SP.k6[0]-.15; return {art:interior({man:winMan({pupil:[.5,0],brow:[14,-20],front:[1,z?((f>>2)%3===0?90:97):96,'thumbR']})})+tint('#f3e6ec'),cam:z?[312,1022,3.9]:t<1.5?[219,925,1.8]:[205,950,2.1]}},
 count(f,t){ const four=NOW>SP.p1[0]-.05, q=n=>on(n)?{armR:0}:{}, C={look:0,pupil:[0,0]};
   const up=(n,k)=>on(n)?{hop:since(n)<.17?22:0}:{}; const fr=four&&since('p1')>.3?{...SCARED,pupil:[0,0]}:{};
   return {art:interior({man:winMan()})+tint(four?'#c9b4cf':'#f3e6ec')+row(f,{...C,brow:[4,-4],...up('b7'),mouth:after('b7')?'smile':M('b'),...fr},{...C,...up('w7'),...fr,...(fr.pin?{mouth:'small'}:{})},{...C,...up('u11'),mouth:after('u11')?'smile':M('u'),...fr}),cam:four?[540,1090,1]:t<SP.b6[1]-SH.count[0]+.15?[920,1150,2.1]:t<SP.w7[1]-SH.count[0]+.32?[140,1150,2.4]:t<SP.o3[1]-SH.count[0]+.32?[335,1150,2.4]:t<SP.u11[1]-SH.count[0]+.32?[530,1150,2.4]:t<SP.r3[1]-SH.count[0]+.32?[725,1150,2.4]:t<SP.b7[1]-SH.count[0]+.25?[920,1150,2.4]:[540,1090,1]}},
 realize(f,t){ const q=[5,4,3][Math.floor(t/.5)]; if(t<1.5) return {art:ride(f,{mile:q,sc:q*900+t*60,man:[[0,0,0,930,960,990][q],1300,[0,0,0,1.16,1.08,1.0][q]],sign:760,ride:{pass:1,sag:9,b:{lid:q===5?.4:0},u:{mouth:q===4?'smile':'rest'}}}),cam:[[250,1040,.8],[60,1080,1.15],[-100,1120,1.75]][5-q]};
   const p=t<2.1?0:t<2.7?.45:.95; return {art:interior({man:winMan()})+tint('#c9b4cf')+row(f,{...SCARED,pupil:[p,0],headTilt:t>2.6&&f%2?1:0},{...SCARED,eye:1.05,pupil:[p,0],mouth:'small'},{...SCARED,pupil:[p,0],headTilt:t>2.6&&f%2?-1:0}),cam:[540,1090,1]}},
 behind(f,t){ const v=t>.55, gm=on('u14')?M('u'):null; return {art:interior({man:winMan()})+tint(v?'#8d78ac':'#c9b4cf')+(v?hole(puppet('pass',{x:1140,y:1332,s:.78,headTilt:-6,armL:10,armR:10})):'')+row(f,{...SCARED,pupil:[.95,0],headTilt:f%2?1:-1},{...SCARED,eye:1.05,pupil:[.95,0],mouth:'small'},{...SCARED,pupil:[.95,0],headTilt:f%2?-1:1,...(gm?{mouth:gm}:{})}),cam:NOW>SP.u14[0]-.12?[530,1150,2.4]:v?[800,1090,1.02]:[660,1090,1.02]}},
 eyes(f,t){ const o=t>.3, sh=o&&t<.9?(f%2?10:-10):0; return {raw:`<rect width="1080" height="1920" fill="#3a4070"/>`+hole(g(`translate(${540+sh} 860) scale(2.75)`,head('pass',{mouth:'rest',blink:1})))+(o?holeEyes(540+sh,850,2.6)+g(`translate(${540+sh} 1075)`,`<path d="M-215 -40Q0 120 215 -40Q0 78 -215 -40Z" fill="#fff"/>`):'')}},
 black(){return {raw:'<rect width="1080" height="1920" fill="#050409"/>'}},
 loop(f,t){ const [bg,mul]=town(300,5), go=NOW-SP.u12[1]-.15, bx=-300+Math.max(0,go)*560, K=(w,x,o)=>g('',`<g filter="url(#pale)">${puppet(w,{x,y:1300,s:.5,ghost:1,look:-.4,pupil:[-.4,.1],brow:[10,-16],front:[-1,86,'thumbL'],hop:(f+x)%12<6?0:5,...o})}</g>`);
   let s=bg+sign(270,1290,5)+tint(mul)+man(425,1300,.68,{})+K('otis',925,{mouth:on('o4')?M('o'):'frown'})+K('roz',685,{mouth:on('r4')?M('r'):'smile'})+K('bea',565,{mouth:'frown'})+K('walt',805,{lid:.36,mouth:'rest',armR:14,holdR:'can'})+K('gus',1045,{mouth:on('u12')?M('u'):'wobble',armR:14,holdR:'sock',...(NOW>SP.u12[0]-.3&&go<.1?{hop:f%4<2?9:0}:{})});
   if(go>0) s+=rideBike(bx,1420,.95,{who:'rider2',rot:bx*1.1,pass:1,face:{look:.6,mouth:bx>250?'small':'rest',brow:[6,-10]}});
   return {art:s,cam:NOW<SP.o4[0]-.35||go>-.02?[620,1010,.98]:[NOW<SP.r4[0]-.2?900:NOW<SP.u12[0]-.2?690:960,1160,2.1],text:go>0||t<SP.o4[0]-SH.loop[0]-.35?'THEY’RE NOT HITCHHIKING.':''}},
};
const cap=(c,c2,pom)=>()=>`<path d="M-140 -72Q-128 -186 0 -186T140 -72Z" fill="${c}" ${st()}/><path d="M-148 -56Q0 -104 148 -56L146 -90Q0 -132 -146 -90Z" fill="${c2}" ${st()}/>${pom?`<path d="${scallop(8,28,28,13)}" transform="translate(0 -196)" fill="${pom}" ${st()}/>`:''}`;
const bald=(c)=>()=>`<path d="M-149 10Q-166 -40 -138 -62Q-124 -30 -128 20ZM149 10Q166 -40 138 -62Q124 -30 128 20Z" fill="${c}" ${st()}/>`;
const base={leg:'#4a4a58',shoe:'#2a2430',hair:'#3a2a20'};
Object.assign(CAST,{
  // Mr. Dibble: comb-over, mustache, paper pizza hat, has given up
  dibble:{...base,skin:'#eab893',coat:'#c23b2e',mitt:'#eab893',front:fx=>bald('#8a6a4a')()+`<path d="M-120 -78Q0 -150 118 -74M-112 -92Q10 -164 122 -88" fill="none" ${st(6,'#8a6a4a')}/>`,
    hat:fx=>`<path d="M-62 -122L0 -236L62 -122Z" fill="#f3c86a" ${st()}/><path d="M-72 -128Q0 -152 72 -128V-108Q0 -132 -72 -108Z" fill="#b8793a" ${st()}/><circle cx="-8" cy="-164" r="11" fill="#c23b2e" ${st(4)}/><circle cx="16" cy="-150" r="9" fill="#c23b2e" ${st(4)}/><path d="M${fx-70} 62Q${fx-40} 24 ${fx} 42Q${fx+40} 24 ${fx+70} 62Q${fx+30} 70 ${fx} 58Q${fx-30} 70 ${fx-70} 62Z" fill="#6b4a30" ${st()}/>`,
    deco:`<path d="M-34 -120L0 -84L34 -120Z" fill="#f6efd9" ${st(4)}/><rect x="16" y="-72" width="52" height="24" fill="#f6efd9" ${st(3)}/><path d="M22 -60h38" ${st(4)}/><path d="M-40 -50q12 -14 22 0t-10 16z" fill="#8f2a22"/>`},
  // the pizza-slice mascot, always crying
  slice:{...base,skin:'#f0c8a4',coat:'#f3c86a',mitt:'#f6efd9',back:()=>`<path d="M-236 -176Q0 -250 236 -176L30 330H-30Z" fill="#f3c86a" ${st()}/><path d="M-250 -164Q0 -262 250 -164L240 -226Q0 -320 -240 -226Z" fill="#b8793a" ${st()}/>${[[-150,-120],[156,-110],[-120,120],[118,130],[0,210]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="30" fill="#c23b2e" ${st()}/>`).join('')}`,front:()=>''},
  e1:{...base,skin:'#f3cfae',coat:'#7a3b66',mitt:'#e8b32a',front:cap('#e8b32a','#c98a1a','#f6efd9')},
  e2:{...base,skin:'#7d4e33',coat:'#c2553b',mitt:'#2d8f8a',front:cap('#2d8f8a','#1f6b67')},
  e3:{...base,skin:'#e0ac80',coat:'#4a6fb0',mitt:'#5d9a4a',back:()=>`<path d="${scallop(13,176,160,46)}" fill="#c2553b" ${st()}/>`,front:()=>`<path d="M-146 -30C-150 -170 150 -170 146 -30Q0 -130 -146 -30Z" fill="#c2553b" ${st()}/>`},
  mom:{...base,skin:'#d9a273',coat:'#5a8f7a',mitt:'#d9a273',back:()=>`<path d="M-160 60C-200 -260 200 -260 160 60Z" fill="#5a2f28" ${st()}/>`,front:()=>`<path d="M-147 -20C-150 -172 150 -172 147 -20Q40 -60 0 -120Q-40 -60 -147 -20Z" fill="#5a2f28" ${st()}/>`,hat:fx=>[-1,1].map(d=>`<circle cx="${d*150}" cy="66" r="13" fill="#e8b32a" ${st(4)}/>`).join('')}
});
Object.assign(PROPS,{
  ham:`<path d="M40 26Q74 40 80 26Q92 40 78 46Q80 58 66 54Q52 52 30 42Z" fill="#fffaf0" ${st(4)}/><path d="M-64 0Q-60 -50 -4 -46Q50 -36 48 14Q40 56 -14 50Q-66 44 -64 0Z" fill="#d9736a" ${st(5)}/><ellipse cx="-30" cy="0" rx="26" ry="36" fill="#f3b0a4" ${st(4)}/><circle cx="-30" r="8" fill="#fffaf0" ${st(3)}/>`,
  teeth:[-1,1].map(d=>`<path d="M-44 ${d*22}Q0 ${d*44} 44 ${d*22}L40 ${d*8}H-40Z" fill="#e2808a" ${st(4)}/>${[-28,-10,8,26].map(x=>`<rect x="${x-8}" y="${d>0?2:-16}" width="17" height="15" fill="#fff" ${st(3)}/>`).join('')}`).join(''),
  pizza:`<path d="M-30 -20Q0 -34 30 -20L2 40Z" fill="#f3c86a" ${st(4)}/><circle r="7" cy="-6" fill="#c23b2e"/>`, mop:`<path d="M0 -190V70" ${st(12)}/><path d="M0 -190V70" ${st(6,'#b07a45')}/><path d="M-36 70H36L46 130L28 116L14 134L0 118L-14 134L-28 116L-46 130Z" fill="#f6efd9" ${st(4)}/>`});
const adult=(who,a)=>g(`translate(${a.x} ${a.y-(a.hop||0)}) rotate(${a.tilt||0}) scale(${a.s})`,`<path d="M-76 0Q-78 -24 -44 -24H-3V0ZM76 0Q78 -24 44 -24H3V0Z" fill="${CAST[who].shoe}" ${st()}/><path d="M-60 -20V-136H60V-20H4V-90H-4V-20Z" fill="${CAST[who].leg}" ${st()}/>`+puppet(who,{...a,x:0,y:-112,s:1.08,sit:1,hop:0,tilt:0}));

// ---- Chip Dunkley, Channel 6. Always live, never useful.
CAST.chip={...base,skin:'#eab07e',coat:'#3d4f86',mitt:'#eab07e',front:()=>`<path d="M-150 -14C-186 -130 -120 -214 -20 -196C80 -226 178 -150 150 -14C130 -64 96 -92 30 -84C-40 -76 -110 -100 -150 -14Z" fill="#e8e2d2" ${st()}/><path d="M-110 -120Q-30 -180 70 -150M-90 -92Q0 -140 110 -110" fill="none" ${st(5,'#b9b29c')}/>`,deco:`<path d="M-40 -122L0 -60L40 -122Z" fill="#fff" ${st(4)}/><path d="M-10 -108H10L16 -40L0 -20L-16 -40Z" fill="#c23b2e" ${st(4)}/>`};
const NEWS={head:'MAN STANDS',tick:'MAN STILL STANDING  *  SOUP PRICES UP  *  LOCAL DOG "FINE"  *  ',pic:()=>puppet('man',{x:0,y:150,s:.72,front:[-1,86,'thumbL'],mouth:'frown'})};
SCENES.news=(f,t)=>{ const T=M('n')!=='rest', b=Math.floor(f/3), tx=-(f*13%1500);
  let s=`<rect width="1080" height="1920" fill="#27406e"/>`+[...Array(7)].map((_,i)=>`<rect x="${i*170-((f*3)%170)}" y="0" width="70" height="1920" fill="#2e4b80"/>`).join('')+'<g transform="translate(0 -190)">'+`<rect x="560" y="500" width="440" height="400" fill="#8fc4e4" ${st(9)}/><clipPath id="npic"><rect x="560" y="500" width="440" height="400"/></clipPath><g clip-path="url(#npic)"><rect x="560" y="770" width="440" height="140" fill="#8a9a4a" ${st()}/>${g('translate(780 700)',NEWS.pic(f))}</g><rect x="560" y="500" width="440" height="400" fill="none" ${st(18,'#e8b32a')}/>`;
  s+=(NEWS.under?NEWS.under(f):'')+puppet('chip',{x:330,y:1096-(NEWS.up||0),s:1.35,mouth:T?M('n'):'ee',brow:[[4,-4],[14,0],[2,8]][Math.floor(f/6)%3],headTilt:T?[-5,3,5,-3][b%4]:0,headY:T?-6:0,tilt:T?[-2,0,2,0][b%4]:0,armL:T?[20,58,34,76][b%4]:14,armR:14,blink:f%45<2})+(NEWS.over?NEWS.over(f):'');
  s+=`<path d="M-20 1080H1100V2200H-20Z" fill="#8d3a32" ${st(8)}/><rect x="-20" y="1060" width="1120" height="40" fill="#c98f5a" ${st(8)}/><circle cx="880" cy="1160" r="54" fill="#e8b32a" ${st(6)}/><text x="880" y="1186" text-anchor="middle" font-family="Lilita" font-size="76" fill="${INK}">6</text><rect x="40" y="1130" width="690" height="92" fill="#f6efd9" ${st()}/><text x="385" y="1198" text-anchor="middle" font-family="Lilita" font-size="64" fill="${P.red}">${NEWS.head}</text><rect x="-20" y="1252" width="1120" height="62" fill="#e8b32a" ${st()}/><text x="${tx}" y="1298" font-family="Lilita" font-size="44" fill="${INK}" xml:space="preserve">${(NEWS.tick).repeat(5)}</text></g>`;
  return {raw:s}};
const wrap=(s,n=26)=>{const w=s.split(' '),k=Math.ceil(s.length/n);let best=null;for(let m=Math.ceil(s.length/k)-2;m<60;m++){const o=[''];for(const x of w){const l=(o.at(-1)+' '+x).trim();l.length>m&&o.at(-1)?o.push(x):o[o.length-1]=l}if(o.length<=k){best=o;break}}return best||[s]};
const outline=(x,y,z,fill,s,sw=17)=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="Lilita" font-size="${z}" fill="${fill}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round" paint-order="stroke">${s}</text>`;
function setup(T){TL=T;SH=Object.fromEntries(T.shots.map(([n,a,b])=>[n,[a,b]]));SP=T.spans}
function frame(f){ uid=0; const t=NOW=f/12+1e-6, sh=TL.shots.find(([n,a,b])=>t>=a&&t<b)||TL.shots.at(-1), r=SCENES[sh[0]](f,t-sh[1]);
  if(r.cam&&!STYLE.steady&&shout()) r.cam=[r.cam[0]+(f%2?7:-7),r.cam[1]+(f%4<2?5:-5),r.cam[2]*1.03];
  let s=r.raw||g(`translate(540 960) scale(${r.cam[2]}) translate(${-r.cam[0]} ${-r.cam[1]})`,r.art); s+=r.over||'';
  if(r.text) wrap(r.text,17).forEach((l,i)=>s+=outline(540,440+i*92,86,'#ff5a48',l,22));
  const c=Object.entries(SP).filter(([n,[a,b]])=>t>=a-.05&&t<Math.min(b+(n[0]==='p'?1.1:.3),sh[2])&&a>=sh[1]-.1).at(-1);
  if(c){const [w,x]=TL.lines[c[0]], L=wrap(x.replace(/'/g,'’')), next=Object.values(SP).some(([a])=>a>c[1][0]&&t>=a-.05); if(!next||1) L.forEach((l,i)=>s+=outline(540,1410-(L.length-1-i)*66,60,{w:'#fff',b:'#fff',u:'#fff',o:'#fff',r:'#fff',k:'#ffe39a',g:'#bfe6f7',p:'#ff6a5a',n:'#fff',h:'#ffb04a',q:'#d9b8ff',l:'#ffb3a0',e:'#b8f0c0',y:'#ffe0a0',s:'#c9f09a',t:'#f0c9a0',a:'#9be8e0',d:'#ffc9a8',c:'#8df0a0',m:'#ffd27a',v:'#fff'}[w],l))}
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920">${DEFS}${s}</svg>`}
