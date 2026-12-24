// Paper-cutout puppet rig. Every scene draws the same puppets, so designs can't drift.
const INK='#1d1626', OW=9;
const P={sky:'#2b2a5c',far:'#3d3b7c',near:'#4f4796',walk:'#8d86b8',road:'#5a5488',win:'#ffd35c',moon:'#fff0c2',
  coral:'#f0573f',teal:'#25a99a',cream:'#fff6df'};
const CAST={
  bea:{skin:'#8a5534',skin2:'#6d4027',coat:'#ffc526',trim:'#e39a12',leg:'#3a62c4',boot:'#e2453b',hair:'#2b1a24',lid:'#6d4027'},
  walt:{skin:'#f3bd94',skin2:'#df9d72',coat:'#3f8f5c',trim:'#2c6b43',leg:'#7a5a44',boot:'#3a2a30',hair:'#d9d6e2',lid:'#df9d72'}};
const st=(w=OW)=>`stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const g=(tr,s)=>`<g transform="${tr}">${s}</g>`;

// cut-paper look: each layer drops one hard-edged flat shadow, no blur
const paper=(s,d=9)=>`<g style="filter:drop-shadow(${d}px ${d}px 0 rgba(20,12,40,.32))">${s}</g>`;
const puff=c=>{let d='';for(let i=0;i<8;i++){const a=i*Math.PI/4,b=a+Math.PI/4,q=v=>[Math.sin(v)*50,-8-Math.cos(v)*50].map(n=>n.toFixed(1)).join(' ');d+=(i?'':'M'+q(a))+`A22 22 0 0 1 ${q(b)}`}return `<path d="${d}Z" fill="${c}" ${st()}/>`};
function mouthShape(m){
  const D='#5b1220', T='#e8667a';
  const hole=(rx,ry,tongue,teeth)=>{const id='m'+(mouthShape.n=(mouthShape.n||0)+1);
    return `<clipPath id="${id}"><ellipse rx="${rx}" ry="${ry}"/></clipPath><ellipse rx="${rx}" ry="${ry}" fill="${D}"/>
    <g clip-path="url(#${id})">${tongue?`<ellipse cy="${ry}" rx="${rx*.7}" ry="${ry*.6}" fill="${T}"/>`:''}${teeth?`<rect x="${-rx}" y="${-ry}" width="${2*rx}" height="${ry*.55}" fill="#fff"/>`:''}</g>
    <ellipse rx="${rx}" ry="${ry}" fill="none" ${st(7)}/>`};
  return {rest:`<path d="M-26 0H26" fill="none" ${st(8)}/>`,
    smile:`<path d="M-36 -8Q0 26 36 -8" fill="none" ${st(8)}/>`,
    frown:`<path d="M-30 10Q0 -16 30 10" fill="none" ${st(8)}/>`,
    wobble:`<path d="M-36 4q9 -14 18 0t18 0t18 0t18 0" fill="none" ${st(8)}/>`,
    small:hole(22,10), open:hole(32,22,1,1), wide:hole(40,34,1,1), oh:hole(19,24),
    ee:`<rect x="-38" y="-14" width="76" height="28" rx="13" fill="#fff" ${st(7)}/><path d="M-36 0H36" ${st(4)}/>`,
    gasp:hole(30,42,1)}[m]||'';
}
// face: mouth, brow [height, angle], lid 0..1, eye scale, pupil [x,y], look -1..1 (head turn)
function head(who,o){
  const c=CAST[who], L=o.look||0, fx=L*52, [bh,ba]=o.brow||[0,0], [px,py]=o.pupil||[0,0], es=o.eye||1, lid=o.blink?1:(o.lid||0);
  let s='';
  if(who==='bea') s+=[-1,1].map(d=>g(`translate(${d*176-L*14} -118) rotate(${d*38})`,puff(c.hair)+`<rect x="-30" y="34" width="60" height="24" rx="10" fill="${P.coral}" ${st(7)}/>`)).join('');
  if(who==='walt') s+=[-1,1].map(d=>`<g transform="translate(${d*160-L*18} 4)"><circle r="33" fill="${c.skin}" ${st()}/><circle cx="${-d*3}" r="14" fill="${c.skin2}"/></g><path d="M${d*148-L*10} -86l${d*44} -2l${-d*14} 26l${d*22} 6l${-d*20} 24l${-d*34} 4z" fill="${c.hair}" ${st()}/>`).join('');
  s+=`<ellipse rx="170" ry="158" fill="${c.skin}" ${st()}/>`;
  if(who==='bea'){
    s+=`<path d="M-160 -52C-150 -192 150 -192 160 -52C128 -112 ${56+fx} -146 ${fx} -122C${-56+fx} -146 -128 -112 -160 -52Z" fill="${c.hair}" ${st()}/><path d="M${fx*.7} -158V-126" stroke="${c.skin}" stroke-width="6"/>`;
    s+=[[-104,44],[-86,56],[104,44],[86,56]].map(([x,y])=>`<circle cx="${x+fx*.8}" cy="${y}" r="5" fill="${c.skin2}"/>`).join('');
  } else s+=`<path d="M${-36+fx*.5} -122q18 -12 36 0t36 0" fill="none" stroke="${c.skin2}" stroke-width="7" stroke-linecap="round"/>`;
  const ex=who==='bea'?58:56, r=(who==='bea'?41:35)*es;
  s+=[-1,1].map(d=>{ const x=d*ex+fx, id='e'+(head.n=(head.n||0)+1);
    const plx=px*r*.45, ply=py*r*.45;
    return `<clipPath id="${id}"><circle cx="${x}" cy="-18" r="${r}"/></clipPath><circle cx="${x}" cy="-18" r="${r}" fill="#fff"/>
     <g clip-path="url(#${id})"><circle cx="${x+plx}" cy="${-18+ply}" r="${o.pin?7:13}" fill="${INK}"/><rect x="${x-r}" y="${-18-r}" width="${2*r}" height="${2*r*lid}" fill="${c.lid}"/>${lid>0?`<path d="M${x-r} ${-18-r+2*r*lid}h${2*r}" ${st(6)}/>`:''}</g>
     <circle cx="${x}" cy="-18" r="${r}" fill="none" ${st(who==='walt'?10:7)}/>
     <path d="M-28 0H28" ${st(who==='walt'?17:12)} ${who==='walt'?`style="stroke:#a9a4b8"`:''} transform="translate(${x} ${-18-r-(who==='bea'?13:20)-bh*(who==='bea'?.55:1)}) rotate(${-d*ba})"/>`}).join('');
  if(who==='walt') s+=`<path d="M${-56+fx+35*es} -18H${56+fx-35*es}" ${st(9)}/>`;
  if(who==='bea') s+=`<path d="M${fx*1.25-11} 28q11 10 22 0" fill="none" ${st(7)}/>`+g(`translate(${fx} 84)`,mouthShape(o.mouth||'rest'));
  else s+=g(`translate(${fx} 104)`,mouthShape(o.mouth||'rest'))+`<path d="M${fx} 42C${fx+30} 34 ${fx+84} 46 ${fx+92} 84C${fx+60} 88 ${fx+22} 86 ${fx} 74C${fx-22} 86 ${fx-60} 88 ${fx-92} 84C${fx-84} 46 ${fx-30} 34 ${fx} 42Z" fill="${c.hair}" ${st(8)}/><ellipse cx="${fx*1.2}" cy="32" rx="27" ry="21" fill="${c.skin2}" ${st(8)}/>`;
  return s;
}
const can=`<rect x="-24" y="-36" width="48" height="72" rx="6" fill="${P.coral}" ${st(7)}/><rect x="-24" y="-14" width="48" height="28" fill="${P.cream}"/><path d="M-24 -14H24M-24 14H24" ${st(5)}/><circle r="7" fill="${P.coral}"/>`;
const photoBack=`<rect x="-52" y="-62" width="104" height="124" rx="5" fill="${P.cream}" ${st(7)}/><path d="M-26 -14H26M-26 8H12" stroke="#d3c7a6" stroke-width="7"/>`;
function arm(who,side,ang,hold){
  const c=CAST[who];
  return g(`translate(${side*62} -176) rotate(${-side*ang})`,`<rect x="-21" y="-10" width="42" height="92" rx="19" fill="${c.coat}" ${st()}/><circle cy="92" r="23" fill="${c.skin}" ${st()}/>${hold?g(`translate(0 104) rotate(${side*ang})`,hold==='can'?can:photoBack):''}`);
}
// a: x,y feet, s scale, tilt, hop, headTilt, headY, armL, armR (deg from hanging), holdL/holdR + face options
function puppet(who,a){
  const c=CAST[who], hop=a.hop||0;
  let s='';
  s+=[-1,1].map(d=>{const up=d*(a.stepSide||0)>0?-20:0;return `<rect x="${d*34-20}" y="${-62+up}" width="40" height="46" fill="${c.leg}" ${st()}/><path d="M${d*34-26} ${up}v-20q0 -14 14 -14h24q22 4 22 34z" fill="${c.boot}" ${st()}/>`}).join('');
  s+=`<path d="M-62 -200H62L88 -48H-88Z" fill="${c.coat}" ${st()}/>`;
  if(who==='bea') s+=`<path d="M-85 -66H85L88 -48H-88Z" fill="${c.trim}" ${st(7)}/><path d="M0 -190V-68" ${st(6)}/>`+[-150,-112].map(y=>`<circle cx="18" cy="${y}" r="8" fill="${P.coral}" ${st(5)}/>`).join('');
  else s+=`<path d="M-34 -200L0 -112L34 -200Z" fill="#fff" ${st(7)}/><path d="M0 -112V-50" ${st(6)}/>`+[-92,-70].map(y=>`<circle cx="16" cy="${y}" r="6" fill="${P.cream}" ${st(4)}/>`).join('');
  s+=arm(who,-1,a.armL||8,a.holdL)+arm(who,1,a.armR||8,a.holdR);
  s=paper(s,7)+paper(g(`translate(0 ${-330+(a.headY||0)}) rotate(${a.headTilt||0})`,head(who,a)),9);
  if(who==='walt') s+=`<path d="M0 -168L-36 -188V-148ZM0 -168L36 -188V-148Z" fill="${P.coral}" ${st(7)}/><circle cy="-168" r="9" fill="${P.coral}" ${st(6)}/>`;
  if(a.holdFront) s+=arm(who,a.frontSide||1,a.frontAng||120,a.holdFront);
  return `<ellipse cx="${a.x}" cy="${a.y}" rx="104" ry="15" fill="${a.ground||'#6f689c'}"/>`+g(`translate(${a.x} ${a.y-hop}) rotate(${a.tilt||0}) scale(${a.s||.95})`,s);
}
function house(x,y,w,h,col,roof,wins){
  return paper(`<path d="M${x-22} ${y-h}L${x+w/2} ${y-h-roof}L${x+w+22} ${y-h}Z" fill="${P.coral}" ${st(8)}/><rect x="${x}" y="${y-h}" width="${w}" height="${h}" fill="${col}" ${st(8)}/>`+
   wins.map(([a,b,on])=>`<rect x="${x+a}" y="${y-h+b}" width="52" height="60" fill="${on?P.win:'#2b2a5c'}" ${st(7)}/><path d="M${x+a+26} ${y-h+b}v60M${x+a} ${y-h+b+30}h52" ${st(5)}/>`).join(''),12);
}
function machine(o){
  const cols=['#f0573f','#25a99a','#ffc526','#e87bb0','#7fc4ea'];
  let s=`<rect x="-172" y="-690" width="344" height="690" rx="20" fill="${P.teal}" ${st(10)}/><rect x="-148" y="-664" width="296" height="92" rx="12" fill="${P.cream}" ${st(8)}/>
  <text y="-598" text-anchor="middle" font-family="Lilita" font-size="62" fill="${P.coral}">SNAK-O</text>
  <rect x="-148" y="-548" width="296" height="84" rx="8" fill="#22182c" ${st(8)}/><text y="-490" text-anchor="middle" font-family="Lilita" font-size="46" letter-spacing="3" fill="#7dff9b">${o.text||''}</text>
  <rect x="-148" y="-440" width="206" height="224" fill="#e9fbff" ${st(8)}/>`;
  for(let r=0;r<3;r++){for(let i=0;i<4;i++)s+=`<rect x="${-137+i*48}" y="${-424+r*74}" width="36" height="44" rx="6" fill="${cols[(i+r*2)%5]}" ${st(5)}/>`;s+=`<path d="M-148 ${-374+r*74}h206" ${st(6)}/>`}
  for(let r=0;r<4;r++)for(let i=0;i<2;i++)s+=`<rect x="${78+i*36}" y="${-440+r*42}" width="28" height="30" rx="5" fill="${P.cream}" ${st(5)}/>`;
  s+=`<rect x="80" y="-258" width="60" height="16" rx="6" fill="${INK}"/>`;
  s+=`<rect x="-120" y="-186" width="240" height="136" rx="12" fill="#22182c" ${st(8)}/>`;
  if(o.photo>0){const id='slot'+(machine.n=(machine.n||0)+1);
    s+=`<clipPath id="${id}"><rect x="-116" y="-182" width="232" height="128"/></clipPath><g clip-path="url(#${id})">${g(`translate(0 ${-118-(1-o.photo)*140}) scale(.108)`,print(o.photoArt))}</g>`}
  s+=`<rect x="-120" y="-198" width="240" height="22" rx="8" fill="#17806f" ${st(7)}/>`;
  return g(`translate(540 1240) ${o.shake?`rotate(${o.shake})`:''}`,paper(s,14));
}
// instant photo: framed copy of the very same scene
function print(art){const id='ph'+(print.n=(print.n||0)+1);
  return `<rect x="-540" y="-590" width="1080" height="1180" rx="30" fill="${P.cream}" stroke="${INK}" stroke-width="34"/><clipPath id="${id}"><rect x="-470" y="-520" width="940" height="880"/></clipPath><g clip-path="url(#${id})"><g transform="translate(-540 -1000)">${art||''}</g></g><rect x="-470" y="-520" width="940" height="880" fill="none" stroke="${INK}" stroke-width="22"/>`}
function backdrop(){
  let s=`<rect x="-600" y="-600" width="2300" height="3200" fill="${P.sky}"/><circle cx="800" cy="330" r="98" fill="${P.moon}" ${st(8)}/><circle cx="772" cy="306" r="17" fill="#ead69c"/><circle cx="828" cy="360" r="25" fill="#ead69c"/>`;
  s+=[[120,190],[300,330],[470,170],[610,410],[960,180],[220,500],[1010,520],[60,380]].map(([x,y])=>`<path d="M${x} ${y-15}L${x+5} ${y-5}L${x+15} ${y}L${x+5} ${y+5}L${x} ${y+15}L${x-5} ${y+5}L${x-15} ${y}L${x-5} ${y-5}Z" fill="${P.moon}"/>`).join('');
  s+=`<path d="M-600 860Q-200 700 180 800T760 740T1700 820V1300H-600Z" fill="${P.far}" ${st(8)}/>`;
  s+=house(-70,1200,300,390,P.near,150,[[44,60,1],[190,60,0],[44,190,0],[190,190,1]])+house(790,1200,330,450,P.near,140,[[48,60,0],[210,60,1],[48,200,1],[210,200,1]]);
  s+=`<rect x="-600" y="1196" width="2300" height="1500" fill="${P.walk}" ${st(9)}/><path d="M-600 1440H1700V2700H-600Z" fill="${P.road}" ${st(9)}/><path d="M-600 1478H1700" stroke="#b9b3da" stroke-width="16"/>`;
  s+=[-140,170,480,790,1100].map(x=>`<path d="M${x+60} 1200L${x} 1436" stroke="#756ea3" stroke-width="7"/>`).join('')+[-80,300,680,1060].map(x=>`<rect x="${x}" y="1640" width="200" height="30" fill="${P.win}" ${st(7)}/>`).join('');
  return s;
}
