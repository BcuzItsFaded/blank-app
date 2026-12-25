// Cut-paper kid puppets. Every shot draws the same puppets, so designs can't drift.
const INK='#17131a', LW=5;
const P={sky:'#8fc4e4',cloud:'#f4f6f3',hill:'#8a9a4a',hill2:'#b98a3c',walk:'#b9b5ab',road:'#6d6b70',grass:'#7d9444',cream:'#f6efd9',red:'#c23b2e',teal:'#2d8f8a',win:'#cfe6ee'};
const CAST={
  bea:{skin:'#8b5a3a',coat:'#e8b32a',trim:'#c23b2e',leg:'#3d4f86',shoe:'#2a2430',hair:'#251a1c'},
  walt:{skin:'#d9a273',coat:'#7a3b66',trim:'#f6efd9',leg:'#5d5140',shoe:'#2a2430',hair:'#1f1c26'},
  gus:{skin:'#f3cfae',coat:'#3f9c95',trim:'#f6efd9',leg:'#7b4f33',shoe:'#2a2430',hair:'#b9793a'}};
// per-project look: line weight, shadow size, eye and mouth size
const STYLE={line:1,shadow:1,eye:1,mouth:1};
const st=(w=LW,c=INK)=>`stroke="${c}" stroke-width="${c===INK?w*STYLE.line:w}" stroke-linejoin="round" stroke-linecap="round"`;
const g=(tr,s)=>`<g transform="${tr}">${s}</g>`;
const paper=(s,d=4)=>!STYLE.shadow?s:(d*=STYLE.shadow,0)||`<g style="filter:drop-shadow(${d}px ${d}px 0 rgba(20,12,20,.25))">${s}</g>`; // hard paper edge, no blur
let uid=0;
const scallop=(n,rx,ry,r)=>{let d='';for(let i=0;i<=n;i++){const a=i*2*Math.PI/n,p=`${(Math.sin(a)*rx).toFixed(1)} ${(-Math.cos(a)*ry).toFixed(1)}`;d+=i?`A${r} ${r} 0 0 1 ${p}`:`M${p}`}return d+'Z'};

function mouthShape(m,gap){
  const hole=(rx,ry,ton,teeth)=>{const id='m'+uid++;return `<clipPath id="${id}"><ellipse rx="${rx}" ry="${ry}"/></clipPath><ellipse rx="${rx}" ry="${ry}" fill="#2a0d12"/><g clip-path="url(#${id})">${ton?`<ellipse cy="${ry}" rx="${rx*.75}" ry="${ry*.6}" fill="#d0566a"/>`:''}${teeth?`<rect x="${-rx}" y="${-ry}" width="${2*rx}" height="${ry*.5}" fill="#fff"/>${gap?`<rect x="-4" y="${-ry}" width="8" height="${ry*.5}" fill="#2a0d12"/>`:''}`:''}</g>`};
  const ln=d=>`<path d="${d}" fill="none" ${st(5)}/>`;
  return {rest:ln('M-20 0H20'),smile:ln('M-32 -6Q0 18 32 -6'),frown:ln('M-24 7Q0 -9 24 7'),wobble:ln('M-28 3q7 -10 14 0t14 0t14 0t14 0'),
    small:hole(17,8),open:hole(26,17,1,1),wide:hole(33,27,1,1),oh:hole(15,19),gasp:hole(24,32,1),
    ee:`<rect x="-28" y="-10" width="56" height="20" rx="8" fill="#fff" ${st(4)}/><path d="M-27 0H27" ${st(3)}/>`}[m]||''}
// o: mouth, brow [raise, angle], lid 0..1, lidA angle, eye scale, pupil [x,y], look -1..1, blink
function head(who,o){
  const c=CAST[who], fx=(o.look||0)*40, [bh,ba]=o.brow||[0,0], [px,py]=o.pupil||[0,0], k=(o.eye||1)*STYLE.eye; let s='';
  if(who==='bea') s+=[-1,1].map(d=>g(`translate(${d*112} -112)`,`<path d="${scallop(9,50,46,19)}" fill="${c.hair}" ${st()}/>`)).join('');
  if(who==='gus') s+=g('translate(0 -52)',`<path d="${scallop(15,150,104,34)}" fill="${c.hair}" ${st()}/>`);
  if(c.back) s+=c.back(fx);
  s+=`<ellipse rx="150" ry="130" fill="${c.skin}" ${st()}/>`; if(c.front) s+=c.front(fx);
  if(who==='bea') s+=`<path d="M-146 -30C-140 -168 140 -168 146 -30C112 -84 60 -98 0 -98S-112 -84 -146 -30Z" fill="${c.hair}" ${st()}/>`+[-1,1].map(d=>`<rect x="-24" y="-9" width="48" height="18" rx="7" fill="${c.trim}" ${st(4)} transform="translate(${d*90} -94) rotate(${d*42})"/>`).join('');
  if(who==='walt') s+=`<path d="M-154 14C-168 -176 168 -176 154 14L124 14L120 -56H-120L-124 14Z" fill="${c.hair}" ${st()}/>`;
  if(who==='gus') s+=`<path d="M-140 -46A30 30 0 0 1 -98 -92A34 34 0 0 1 -40 -112A34 34 0 0 1 22 -116A34 34 0 0 1 84 -100A32 32 0 0 1 140 -46C120 -150 -120 -150 -140 -46Z" fill="${c.hair}"/><path d="M-140 -46A30 30 0 0 1 -98 -92A34 34 0 0 1 -40 -112A34 34 0 0 1 22 -116A34 34 0 0 1 84 -100A32 32 0 0 1 140 -46" fill="none" ${st()}/>`+g(`translate(${92+fx*.6} 56) rotate(-28)`,`<rect x="-24" y="-9" width="48" height="18" rx="8" fill="#e2a878" ${st(3)}/><rect x="-8" y="-9" width="16" height="18" fill="#f0c49c"/>`);
  if(c.hat) s+=c.hat(fx);
  // eyes: big flat ovals that touch, dot pupils
  const rx=39*k, ry=46*k, ey=-10;
  s+=[-1,1].map(d=>{const x=d*(rx-1)+fx, id='e'+uid++, rot=d*9;
    if(o.blink) return `<g transform="translate(${x} ${ey}) rotate(${rot})"><ellipse rx="${rx}" ry="${ry}" fill="${c.skin}" ${st(3.5)}/><path d="M${-rx} 8Q0 24 ${rx} 8" fill="none" ${st(4)}/></g>`;
    const ly=-ry+2*ry*(o.lid||0);
    return `<g transform="translate(${x} ${ey})"><clipPath id="${id}"><ellipse rx="${rx}" ry="${ry}" transform="rotate(${rot})"/></clipPath><ellipse rx="${rx}" ry="${ry}" transform="rotate(${rot})" fill="#fff"/>
      <g clip-path="url(#${id})"><circle cx="${-d*rx*.32+px*rx*.55}" cy="${2+py*ry*.5}" r="${o.pin?4.5:7.5}" fill="${INK}"/>${o.lid?`<g transform="translate(0 ${ly}) rotate(${-d*(o.lidA||0)})"><rect x="-80" y="-140" width="160" height="140" fill="${c.skin}"/><path d="M-80 0H80" ${st(4)}/></g>`:''}</g>
      <ellipse rx="${rx}" ry="${ry}" transform="rotate(${rot})" fill="none" ${st(3.5)}/></g>`}).join('');
  if(who==='walt') s+=[-1,1].map(d=>`<rect x="${fx+(d<0?-86:4)}" y="-62" width="82" height="102" rx="20" fill="none" ${st(8,'#2b4a7c')}/>`).join('')+`<path d="M${fx-86} -14L-146 -22M${fx+86} -14L146 -22" ${st(7,'#2b4a7c')}/>`;
  if((o.brow&&who!=='walt')||who==='gus') s+=[-1,1].map(d=>`<path d="M-23 0H23" ${st(7,who==='gus'?'#8a5423':INK)} transform="translate(${d*42+fx} ${-68-bh}) rotate(${-d*ba})"/>`).join('');
  return s+g(`translate(${fx} 78)${STYLE.mouth===1?'':` scale(${STYLE.mouth})`}`,mouthShape(o.mouth||'rest',who==='gus'));
}
const PROPS={
  can:`<rect x="-24" y="-38" width="48" height="70" fill="${P.red}" ${st(4)}/><rect x="-24" y="-18" width="48" height="28" fill="${P.cream}"/><text y="3" text-anchor="middle" font-family="Lilita" font-size="18" fill="${INK}">SOUP</text>`,
  sock:`<path d="M-16 -52H18V0Q20 10 36 14Q52 20 46 36Q42 44 26 42Q-16 40 -16 6Z" fill="${P.cream}" ${st(4)}/><path d="M-16 -36H18M-16 -22H18" ${st(7,P.red)}/><path d="M-16 -52H18V0" fill="none" ${st(4)}/>`,
  photo:`<rect x="-44" y="-52" width="88" height="104" fill="${P.cream}" ${st(4)}/><path d="M-22 -10H22M-22 8H8" ${st(5,'#cbbf9f')}/>`};
function arm(who,side,ang,hold){const c=CAST[who];
  return g(`translate(${side*70} -102) rotate(${-side*ang})`,`<path d="M-17 0Q-17 -14 0 -14T17 0L19 58H-19Z" fill="${c.coat}" ${st()}/>${who==='gus'?`<path d="M-17 24H17" ${st(9,c.trim)}/>`:''}<circle cy="66" r="17" fill="${c.mitt||c.skin}" ${st()}/>${hold?g(`translate(0 78) rotate(${side*ang})`,PROPS[hold]):''}`)}
// a: x,y feet, s, tilt, hop, headY, headTilt, armL/armR deg from hanging, holdL/holdR, front (arm over head) + face
function puppet(who,a){
  const c=CAST[who], id='b'+uid++, shape=a.ghost?'M-62 -118Q-92 -60 -96 0L-64 -20L-32 4L0 -18L32 4L64 -20L96 0Q92 -60 62 -118Z':'M-62 -118Q-92 -60 -94 -24Q0 -12 94 -24Q92 -60 62 -118Z';
  let s=a.sit||a.ghost?'':`<path d="M-70 0Q-72 -22 -42 -22H-3V0ZM70 0Q72 -22 42 -22H3V0Z" fill="${c.shoe}" ${st()}/><rect x="-60" y="-36" width="120" height="20" fill="${c.leg}" ${st()}/><path d="M0 -30V-17" ${st(4)}/>`;
  s+=`<clipPath id="${id}"><path d="${shape}"/></clipPath><path d="${shape}" fill="${c.coat}"/><g clip-path="url(#${id})">`;
  if(who==='bea') s+=`<path d="M0 -118V0" ${st(4)}/><circle cx="14" cy="-66" r="6" fill="${c.trim}"/><circle cx="14" cy="-42" r="6" fill="${c.trim}"/>`;
  if(who==='walt') s+=`<path d="M-34 -120L0 -56L34 -120Z" fill="${c.trim}" ${st(4)}/><path d="M-94 -32Q0 -20 94 -32" fill="none" ${st(4)}/>`;
  if(who==='gus') s+=[-80,-56,-32].map(y=>`<path d="M-100 ${y}Q0 ${y+12} 100 ${y}" fill="none" ${st(11,c.trim)}/>`).join('');
  if(c.deco) s+=c.deco;
  s+=`</g><path d="${shape}" fill="none" ${st()}/>`;
  const fs=a.front?a.front[0]:0; if(fs!==-1)s+=arm(who,-1,a.armL||6,a.holdL); if(fs!==1)s+=arm(who,1,a.armR||6,a.holdR);
  s=paper(s)+paper(g(`translate(0 ${-212+(a.headY||0)}) rotate(${a.headTilt||0})`,head(who,a)));
  if(who==='walt') s+=`<path d="M0 -80L-26 -94V-66ZM0 -80L26 -94V-66Z" fill="${P.red}" ${st(4)}/><circle cy="-80" r="6" fill="${P.red}" ${st(4)}/>`;
  if(a.front) s+=paper(arm(who,a.front[0],a.front[1],a.front[2]));
  return g(`translate(${a.x} ${a.y-(a.hop||0)}) rotate(${a.tilt||0}) scale(${a.s||.98})`,s)}
function building(x,w,h,col,roof,sign,sc){const y=1190;
  let s=`<rect x="${x}" y="${y-h}" width="${w}" height="${h}" fill="${col}" ${st()}/><rect x="${x-12}" y="${y-h-26}" width="${w+24}" height="30" fill="${roof}" ${st()}/>`;
  if(sign) s+=`<rect x="${x+24}" y="${y-h+26}" width="${w-48}" height="66" fill="${P.cream}" ${st()}/><text x="${x+w/2}" y="${y-h+75}" text-anchor="middle" font-family="Lilita" font-size="44" fill="${sc}">${sign}</text>`;
  const n=Math.floor((w-40)/120); for(let i=0;i<n;i++) s+=`<rect x="${x+30+i*120}" y="${y-h+124}" width="86" height="96" fill="${P.win}" ${st()}/><path d="M${x+73+i*120} ${y-h+124}v96M${x+30+i*120} ${y-h+172}h86" ${st(4)}/>`;
  return paper(s,6)}
const tree=(x,y,k,c)=>g(`translate(${x} ${y}) scale(${k})`,paper(`<path d="M-14 0L-9 -120H9L14 0Z" fill="#6b4a30" ${st()}/><path d="${scallop(9,78,86,34)}" transform="translate(0 -190)" fill="${c}" ${st()}/>`,5));
const MX=362;
function machine(o){const cols=['#c23b2e','#2f6f9e','#e8b32a','#8a9a4a','#d9783a'];
  let s=`<rect x="-160" y="-660" width="320" height="660" fill="${P.teal}" ${st()}/><rect x="-138" y="-638" width="276" height="84" fill="${P.cream}" ${st()}/><text y="-576" text-anchor="middle" font-family="Lilita" font-size="60" fill="${P.red}">SNAK-O</text>
  <rect x="-138" y="-536" width="276" height="74" fill="#1d1a20" ${st()}/><text y="-484" text-anchor="middle" font-family="Lilita" font-size="42" letter-spacing="3" fill="#9be86a">${o.text||''}</text><rect x="-138" y="-444" width="196" height="224" fill="#e4eef0" ${st()}/>`;
  for(let r=0;r<3;r++){for(let i=0;i<4;i++)s+=`<rect x="${-128+i*46}" y="${-428+r*74}" width="34" height="44" fill="${cols[(i+r*2)%5]}" ${st(3)}/>`;s+=`<path d="M-138 ${-380+r*74}h196" ${st(4)}/>`}
  for(let r=0;r<4;r++)for(let i=0;i<2;i++)s+=`<rect x="${74+i*34}" y="${-444+r*40}" width="25" height="27" fill="${P.cream}" ${st(3)}/>`;
  s+=`<rect x="76" y="-262" width="56" height="12" fill="${INK}"/><rect x="-116" y="-190" width="232" height="140" fill="#1d1a20" ${st()}/>`;
  if(o.photo>0){const id='s'+uid++;s+=`<clipPath id="${id}"><rect x="-113" y="-187" width="226" height="134"/></clipPath><g clip-path="url(#${id})">${g(`translate(0 ${-116-(1-o.photo)*140}) scale(.108)`,print(o.photoArt))}</g>`}
  s+=`<rect x="-116" y="-200" width="232" height="20" fill="#1f6b67" ${st(4)}/>`;
  return g(`translate(${MX} 1240) rotate(${o.shake||0})`,paper(s,6))}
function print(art){const id='p'+uid++;
  return `<rect x="-540" y="-590" width="1080" height="1180" fill="${P.cream}" stroke="${INK}" stroke-width="14"/><clipPath id="${id}"><rect x="-470" y="-520" width="940" height="880"/></clipPath><g clip-path="url(#${id})">${g('translate(0 -90) scale(.88) translate(-540 -1010)',art||'')}</g><rect x="-470" y="-520" width="940" height="880" fill="none" ${st(9)}/>`}
function backdrop(){
  const cloud=(x,y,k)=>g(`translate(${x} ${y}) scale(${k})`,`<path d="M-110 30A38 38 0 0 1 -86 -34A56 56 0 0 1 16 -58A46 46 0 0 1 92 -20A30 30 0 0 1 104 30Z" fill="${P.cloud}"/>`);
  let s=`<rect x="-700" y="-700" width="2500" height="3400" fill="${P.sky}"/>`+cloud(210,300,1.2)+cloud(800,430,.95)+cloud(1130,220,1)+cloud(-140,480,1);
  s+=paper(`<path d="M-700 960Q-340 780 60 900T760 860T1800 920V1300H-700Z" fill="${P.hill2}" ${st()}/>`,5)+paper(`<path d="M-700 1060Q-200 960 300 1040T1100 1000T1800 1050V1300H-700Z" fill="${P.hill}" ${st()}/>`,5);
  s+=building(-330,440,400,'#a8553f','#6b3a30')+building(620,560,430,'#d8bd86','#8d5a3a','SUDS LAUNDRY',P.teal)+tree(150,1192,1.25,'#d07a2c')+tree(1290,1192,1.4,'#b8492c')+tree(-420,1192,1.3,'#d9a02f');
  s+=`<rect x="-700" y="1188" width="2500" height="1600" fill="${P.walk}" ${st()}/><path d="M-700 1450H1800" ${st(4)}/><rect x="-700" y="1474" width="2500" height="1400" fill="${P.road}" ${st()}/>`;
  s+=[-300,-20,260,540,820,1100].map(x=>`<path d="M${x+40} 1190L${x} 1448" ${st(3,'#8f8b82')}/>`).join('')+[-260,100,460,820,1180].map(x=>`<rect x="${x}" y="1660" width="190" height="24" fill="#e3c455"/>`).join('');
  return s}
