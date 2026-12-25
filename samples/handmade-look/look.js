// "Handmade" look test. Loaded after the kids' shared files. Same puppets and voices, drawn like cut paper made by a person:
// crooked scissor edges, paper layers with a hard shadow, thin uneven lines, dull ink colours, a different head for every kid.
Object.assign(STYLE,{line:.46,shadow:1,mouth:.95});
const CUTS=[1,2,3,4,5,6,7].map(i=>`<filter id="cut${i}" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".016" numOctaves="2" seed="${i*13}"/><feDisplacementMap in="SourceGraphic" scale="17" xChannelSelector="R" yChannelSelector="G"/></filter><filter id="set${i}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".008" numOctaves="3" seed="${i*7}"/><feDisplacementMap in="SourceGraphic" scale="22" xChannelSelector="R" yChannelSelector="G"/></filter>`).join('');
const cutp=(i,s)=>`<g filter="url(#cut${i})">${s}</g>`, sett=(i,s)=>`<g filter="url(#set${i})">${s}</g>`;
const SHAPE={walt:[.88,1.10,1],gus:[1.12,.92,2],otis:[.95,1.0,3],bea:[1.0,.95,4],roz:[1.07,1.03,5]};
const head0=head; head=(who,o)=>{const q=SHAPE[who]; return q?`<g transform="scale(${q[0]} ${q[1]})">${head0(who,o)}</g>`:head0(who,o)};
const puppet0=puppet; puppet=(who,a)=>g(`translate(${a.x} ${a.y-(a.hop||0)}) rotate(${a.tilt||0}) scale(${a.s||1})`,cutp((SHAPE[who]||[0,0,6])[2],puppet0(who,{...a,x:0,y:0,s:1,hop:0,tilt:0})));
const gooseP=(x,y,s,o={})=>g(`translate(${x} ${y-(o.hop||0)}) rotate(${o.rot||0}) scale(${s})`,cutp(7,goose(0,0,1,{...o,hop:0,rot:0})));
// one ink-and-paper grade over everything: less saturation, warm black, nothing pure white
const seen={}, grade=h=>seen[h]||(seen[h]=(()=>{ const n=parseInt(h.slice(1),16), c=[n>>16,n>>8&255,n&255], l=.3*c[0]+.59*c[1]+.11*c[2], t=[236,222,196]; return '#'+c.map((v,i)=>{ v=l+(v-l)*.88; v=v*.92+t[i]*.07+3; return Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,'0')}).join('') })());
const hand=(x,y,z,s,c,r=0,o=1)=>`<text x="${x}" y="${y}" font-family="Hand" font-size="${z}" fill="${c}" opacity="${o}" transform="rotate(${r} ${x} ${y})">${s}</text>`;
frame=function(f){ uid=0; NOW=f/12+1e-6; const t=NOW, sh=TL.shots.find(([n,a,b])=>t>=a&&t<b), r=SCENES[sh[0]](f,t-sh[1]);
  let s=g(`translate(540 960) scale(${r.cam[2]}) translate(${-r.cam[0]} ${-r.cam[1]})`,r.art).replace(/#[0-9a-f]{6}\b/gi,m=>grade(m.toLowerCase())).replace(/font-family="Lilita"/g,'font-family="Hand"');
  const n=Object.keys(SP).filter(n=>t>=SP[n][0]-.05&&t<SP[n][1]+.25&&SP[n][0]>=sh[1]-.1).at(-1);
  if(n) wrap(TL.lines[n][1].replace(/'/g,'’'),30).forEach((l,i,L)=>s+=`<text x="540" y="${1432-(L.length-1-i)*54}" text-anchor="middle" font-family="Liberation Sans,Arial,sans-serif" font-weight="700" font-size="44" fill="#fff" stroke="#000" stroke-opacity=".55" stroke-width="7" stroke-linejoin="round" paint-order="stroke">${l}</text>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920"><defs>${CUTS}</defs>${s}</svg>`};
