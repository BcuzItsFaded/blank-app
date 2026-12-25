// Limited TV-cutout staging for the rewritten episodes. Loaded after kids.js, before the episode.
// Rules: the camera never drifts or shakes, only cuts. Bodies are stiff. Only the talker moves: mouth, a small head nod,
// one arm that snaps up, holds and drops. Listeners snap their eyes over and hold still. Walking is a stiff waddle.
Object.assign(STYLE,{steady:1,line:.54,mouth:1.0,eye:1.1});
const VK={bea:'b',walt:'w',gus:'u',otis:'o',roz:'r',dibble:'m',plum:'q',gmom:'y',dot:'d',lin:'l',mei:'e',tina:'t'}, BIG=['dibble','plum','gmom','dot','lin','tina'];
const FACE={bea:{lid:.12},walt:{lid:.36,holdL:'can'},gus:{brow:[8,0],holdR:'sock'},otis:{lid:.18},roz:{},dibble:{lid:.36},plum:{lid:.32},gmom:{lid:.16},dot:{},lin:{lid:.38},mei:{lid:.2},tina:{}};
const hsh=s=>[...s].reduce((a,c)=>(a*31+c.charCodeAt(0))%997,7);
const nowLine=()=>Object.keys(SP).filter(n=>NOW>=SP[n][0]-.04&&NOW<SP[n][1]+.04).at(-1);
const B0=n=>SP[n][0], E0=n=>SP[n][1], aft=(n,d=0)=>NOW>SP[n][1]+d, bef=n=>NOW<SP[n][0]-.12;
// one actor in a scene. o overrides anything; o.pin freezes a held reaction
function actor(f,who,x,y,s,o={},sx){ const k=VK[who], n=nowLine(), a={...FACE[who],...o};
  if(n&&TL.lines[n][0]===k){ const u=NOW-SP[n][0], d=SP[n][1]-SP[n][0], q=hsh(n), open=M(k)!=='rest', loud=TL.lines[n][1].includes('!'), i=Math.floor(u/1.5);
    a.mouth=M(k); a.headY=(a.headY||0)-(open&&(f>>1)%2?(loud?12:7):0); a.headTilt=(a.headTilt||0)+[0,-4,0,4][(Math.floor(u/.75)+q)%4];
    if(!o.still){ if(loud){ const b=(f>>1)%2; if(!a.holdL)a.armL=b?122:92; if(!a.front)a.armR=b?92:122; a.lid=0; a.brow=o.brow||[14,-10]; a.hop=(o.hop||0)+(b?9:0) }
      else if(d>.55&&u%1.5<.8){ const r=a.holdL||(!a.holdR&&!a.front&&(q+i)%2), v=62+((f>>2)%2?12:0); if(r)a.armR=v; else a.armL=v } } }
  else { if(sx!==undefined&&!a.pin&&o.look===undefined&&Math.abs(sx-x)>5){ const d=Math.sign(sx-x); a.look=d*.42; a.pupil=[d*.45,0] } }
  if(!a.pin&&a.blink===undefined) a.blink=(f+hsh(who))%53<2;
  return (BIG.includes(who)&&!o.seat?adult:puppet)(who,{x,y,s,...a})}
// L: art strings and [who,x,y,scale,overrides], drawn back to front; everybody looks at whoever is talking
function stage(f,L){ const n=nowLine(), sp=n&&L.find(p=>typeof p!=='string'&&VK[p[0]]===TL.lines[n][0]); return L.map(p=>typeof p==='string'?p:actor(f,p[0],p[1],p[2],p[3],p[4],sp?sp[1]:undefined)).join('') }
const put=(A,o={},all={})=>Object.entries(A).map(([w,[x,y,s]])=>[w,x,y,s,{...all,...o[w]}]);
// waddle from x0 to x1 between two times, moved on twos
const waddle=(x0,x1,a,b)=>{ const u=Math.max(0,Math.min(1,(Math.floor(NOW*6)/6-a)/(b-a))), go=u>0&&u<1, m=Math.floor(NOW*6)%2; return {x:x0+(x1-x0)*u,go,o:go?{tilt:m?6:-6,hop:m?9:0}:{}} };
// framing: single of one actor (head above the captions), and hard cuts by line id or time
const one=(A,w,k)=>{ const [x,y,s]=A[w], b=BIG.includes(w), z=(k||(b?1.5:1.75))/s; return [x,y-(b?341:212)*s+(b?130:70)/z,z] };
const cams=(def,...L)=>{ let r=def; for(const [t,c] of L) if(NOW>=(typeof t==='string'?SP[t][0]-.1:t)) r=c; return r };
const laterCard=(a,b)=>()=>({raw:`<rect width="1080" height="1920" fill="#17131a"/>${tx(540,900,112,a,'#fff')}${tx(540,1036,112,b,'#fff')}`});
const dressed=(who,ex,fn)=>{ const c=CAST[who], d=c.deco; c.deco=(d||'')+ex; const r=fn(); c.deco=d; return r };
const SHOCK={pin:1,lid:0,eye:1.18,mouth:'small',brow:[18,-16]}, BLANK={pin:1,mouth:'rest',look:0,pupil:[0,0]};
