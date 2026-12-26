// The handmade look: cut paper with crooked scissor edges, hard paper shadows, thin uneven ink, dull walls.
// Loaded after the cutout rig and kids-shared/stage.js (motion rules).
Object.assign(STYLE,{line:.46,shadow:1,mouth:.95,eye:1.08});
const WOB={cut:17,set:22};   // how crooked the scissors are: an episode can turn it down
const CUTS=()=>[1,2,3,4,5,6,7,8].map(i=>`<filter id="cut${i}" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".016" numOctaves="2" seed="${i*13}"/><feDisplacementMap in="SourceGraphic" scale="${WOB.cut}" xChannelSelector="R" yChannelSelector="G"/></filter><filter id="set${i}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".008" numOctaves="3" seed="${i*7}"/><feDisplacementMap in="SourceGraphic" scale="${WOB.set}" xChannelSelector="R" yChannelSelector="G"/></filter>`).join('');
const cutp=(i,s)=>`<g filter="url(#cut${i})">${s}</g>`, sett=(i,s)=>`<g filter="url(#set${i})">${s}</g>`;
const hx=v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,'0'), rgb=h=>{h=h.length===4?'#'+[...h.slice(1)].map(c=>c+c).join(''):h; const n=parseInt(h.slice(1),16); return [n>>16,n>>8&255,n&255]};
const HEX=/#[0-9a-f]{6}\b|#fff\b/gi, dims={}, dim=(s,m)=>{ const c=dims[m]||(dims[m]={}); return s.replace(HEX,h=>c[h]||(c[h]='#'+rgb(h).map((v,i)=>hx(v*m[i])).join(''))) };   // night, dusk
const seen={}, grade=h=>seen[h]||(seen[h]=(()=>{ const c=rgb(h), l=.3*c[0]+.59*c[1]+.11*c[2], t=[236,222,196]; return '#'+c.map((v,i)=>hx((l+(v-l)*.88)*.92+t[i]*.07*Math.min(1,l/90+.2)+3)).join('') })());
const hand=(x,y,z,s,c=INK,r=0,o=1)=>`<text x="${x}" y="${y}" font-family="Hand" font-size="${z}" fill="${c}" opacity="${o}" transform="rotate(${r} ${x} ${y})">${s}</text>`;
const poly=(p,c,w=5)=>`<path d="M${p}Z" fill="${c}" ${st(w)}/>`, box=(x,y,w,h,c,k=5)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" ${st(k)}/>`, ln=(d,w=4,c=INK)=>`<path d="${d}" fill="none" ${st(w,c)}/>`;
frame=function(f){ uid=0; NOW=f/12+1e-6; const t=NOW, sh=TL.shots.find(([n,a,b])=>t>=a&&t<b)||TL.shots.at(-1), r=SCENES[sh[0]](f,t-sh[1]);
  let s=r.raw||g(`translate(540 960) scale(${r.cam[2]}) translate(${-r.cam[0]} ${-r.cam[1]})`,r.art); s=s.replace(/#[0-9a-f]{6}\b/gi,m=>grade(m.toLowerCase())).replace(/font-family="Lilita"/g,'font-family="Hand"');
  const n=Object.keys(SP).filter(n=>t>=SP[n][0]-.05&&t<SP[n][1]+.25&&SP[n][0]>=sh[1]-.1).at(-1);
  if(n) wrap(TL.lines[n][1].replace(/'/g,'’').replace('...','…'),30).forEach((l,i,L)=>s+=`<text x="540" y="${1432-(L.length-1-i)*54}" text-anchor="middle" font-family="Liberation Sans,Arial,sans-serif" font-weight="700" font-size="44" fill="#fff" stroke="#17131c" stroke-width="12" stroke-linejoin="round" paint-order="stroke">${l}</text>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920"><defs>${CUTS()}</defs><rect width="1080" height="1920" fill="#17131a"/>${s}</svg>`};
