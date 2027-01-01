/* The queen (Bombus impatiens: yellow thorax and first abdominal band, black behind) and her world. */
(() => {
const { C, INK, clamp, lerp, P, at, line, poly, rect, sp, ell, ink, shape, tube, fade, text, hash } = WB;
const { face } = CAST;
const BLACK="#37313f", HEAD="#4d4555", YEL="#ffcf33", SOIL="#b9875c", DEEP="#a0714a", WATER="#6fbdee", SKY="#bfe4ff";
const B={ eo:1, mc:.6, mo:0, ex:0, ey:0, bl:0, br:0, ba:0, hap:0, wing:0, stand:1, wave:0, r:0, d:1 };
/* fuzzy outline */
const fuzz=(x,y,rx,ry,n=30,k=.09)=>{ const p=[]; for(let i=0;i<n;i++){ const a=i*Math.PI*2/n, q=i%2?1+k:1-k*.4; p.push([x+Math.cos(a)*rx*q,y+Math.sin(a)*ry*q]); } return poly(...p); };
/* origin at the middle of the thorax; about 420 wide, faces right */
function bee(t,x,y,s,p={}) { p={...B,...p}; const br=Math.sin(t*1.7)*.015;
  at(x,y,{sx:s*p.d,sy:s,r:p.r},()=>{
    const leg=(x0,y0,dx,dy)=>{ const k=p.stand; tube(sp([[x0,y0],[x0+dx*.7,y0+dy*.45*k+14],[x0+dx*lerp(.3,1,k),y0+lerp(30,dy,k)]]),11,7,{fill:BLACK,w:4}); };
    leg(-40,50,-46,92); leg(20,60,-8,100); leg(60,52,40,92);
    const wing=(a,len,al)=>at(8,-56,{r:a},()=>{ const w=sp([[0,0],[-len*.3,-44],[-len*.72,-56],[-len,-30],[-len*.86,6],[-len*.4,14]],true); shape(w,{fill:"#dff1ff",solid:true,fa:al,line:false,paper:false}); ink(w,{w:4.5,c:"#5f86ad"}); ink(sp([[-8,-6],[-len*.4,-22],[-len*.82,-30]]),{w:3,c:"#5f86ad"}); });
    const flap=p.wing>.5?Math.sin(t*38)*.25:0;
    wing(lerp(-.05,1.05,p.wing)+flap,170,.5);
    at(-82,14,{sx:1+br,sy:1+br},()=>{ shape(ell(-58,6,118,92),{fill:BLACK,w:6}); shape(sp([[10,-78],[52,-56],[64,-8],[58,42],[28,80],[-6,88],[6,40],[10,-14],[-8,-70]],true),{fill:YEL,w:5}); ink(sp([[-70,-82],[-88,-6],[-70,88]]),{w:4,c:"#6a6274"}); ink(sp([[-118,-66],[-136,2],[-118,68]]),{w:4,c:"#6a6274"}); });
    shape(fuzz(0,0,88,86),{fill:YEL,w:5}); for(const [a,b] of [[-40,-34],[6,-52],[-14,8],[36,-10],[-46,30],[18,42]]) ink(line([a,b],[a+7,b-13]),{w:4,c:"#d69a10"});
    leg(-24,66,-40,94); leg(40,64,10,104);
    if(p.wave) tube(sp([[70,44],[150,44+Math.sin(t*10)*8],[176,-20+Math.sin(t*10)*30]]),11,8,{fill:BLACK,w:4}); else leg(70,48,62,92);
    wing(lerp(.3,1.4,p.wing)+flap,140,.4);
    at(112,-6,()=>{ for(const k of [-1,1]) { const tx=k*46+14, ty=-150+(k<0?8:0)+Math.sin(t*2+k)*6; ink(sp([[k*26,-62],[k*30,-118],[tx,ty]]),{w:9,c:BLACK}); shape(ell(tx,ty,11,11),{fill:BLACK,solid:true,w:4}); }
      shape(fuzz(0,0,84,80,34,.045),{fill:HEAD,w:5});
      at(6,-6,()=>face(t,p,{gap:33,s:3,eye:22,nose:false,my:42,browc:"#ffe08a",cheekc:"#ff7f8f",lip:"#ffe3d0"})); });
  }); }
/* a tiny icon bee for counting */
function mini(x,y,s,a=0) { at(x,y,{s,r:a},()=>{ shape(ell(-6,-16,17,11),{fill:"#dff1ff",w:3}); shape(ell(-18,2,20,16),{fill:BLACK,w:3.5,solid:true}); shape(ell(2,0,15,16),{fill:YEL,w:3.5,solid:true}); shape(ell(21,1,12,12),{fill:HEAD,w:3.5,solid:true}); }); }
const wave=(x0,x1,y,t,a=9)=>{ const p=[]; for(let i=0;i<=12;i++) p.push([lerp(x0,x1,i/12), y+Math.sin(i*1.4+t*2.4)*a*(i%12?1:0)]); return sp(p); };
/* translucent water from its surface y down to y1; draw it over whatever is submerged */
function water(x0,x1,y,y1,t,o={}) { if(y1-y<6) return; const top=wave(x0,x1,y,t,o.amp??9); shape([...top,[x1,y1],[x0,y1]],{fill:WATER,solid:true,line:false,paper:false,fa:o.a??.34}); ink(top,{w:o.w||7,c:"#2f7fc4"}); }
function bubbles(x,y,h,t,n=5,o={}) { for(let i=0;i<n;i++){ const u=(t*(o.v||.35)+i/n+hash(i)*.1)%1; ink(ell(x+Math.sin(t*2+i*2)*18+(hash(i+3)-.5)*(o.sp||90),y-u*h,(o.r||11)*(.6+hash(i+1)*.8)),{w:4,c:"#2f7fc4",a:Math.sin(u*Math.PI)}); } }
/* lab vial: x centre, y bottom. level 0..1 of water. inside() draws the contents, then the water goes over them */
function vial(x,y,w,h,level,t,inside,o={}) { const l=x-w/2, r=x+w/2;
  shape([[l,y-h],[l,y-34],[l+34,y],[r-34,y],[r,y-34],[r,y-h]],{fill:"#f2faff",solid:true,line:false});
  if(o.soil!==false) shape([...sp([[l+4,y-h*.14],[x-w*.2,y-h*.17],[x+w*.2,y-h*.13],[r-4,y-h*.16]]),[r-4,y-34],[r-34,y-4],[l+34,y-4],[l+4,y-34]],{fill:SOIL,solid:true,w:5});
  if(inside) inside();
  if(level>.01) water(l+5,r-5,y-h*.92*level,y-6,t,{amp:w*.02,w:o.ww||7});
  ink(poly([l,y-h],[l,y-34],[l+34,y],[r-34,y],[r,y-34],[r,y-h]).slice(0,-1),{w:o.lw||9,c:"#44607a"});
  shape(rect(l-14,y-h-46,w+28,50),{fill:"#8b95a5",w:6}); ink(line([l+24,y-h+30],[l+24,y-h*.45]),{w:9,c:"#ffffff"}); }
/* seven boxes in a column or row; n of them ticked */
function calendar(x,y,n,o={}) { const s=o.s||1, col=o.col; at(x,y,{s},()=>{ const W_=col?150:7*112, H=col?7*104:150;
  shape(rect(-W_/2-16,-H/2-66,W_+32,H+82),{fill:"#ffffff",w:8,solid:true}); shape(rect(-W_/2-16,-H/2-66,W_+32,52),{fill:C.coral,solid:true,w:7}); for(const q of [-1,1]) ink(line([q*W_*.26,-H/2-86],[q*W_*.26,-H/2-46]),{w:14});
  for(let i=0;i<7;i++){ const bx=col?-58:-W_/2+i*112+8, by=col?-H/2+i*104+6:-52; shape(rect(bx,by,col?116:96,col?88:104),{fill:i<n?"#bfe4ff":"#ffffff",w:5,solid:true}); if(i<n) { const cx=bx+(col?58:48), cy=by+(col?44:52); ink(line([cx-24,cy],[cx-6,cy+20],[cx+28,cy-24]),{w:12,c:"#2f7fc4"}); } } }); }
/* half-dial gauge, v 0..1 */
function meter(x,y,s,v,label) { at(x,y,{s},()=>{ shape(sp([[-170,16],[-164,-70],[-100,-140],[0,-166],[100,-140],[164,-70],[170,16],[0,22]],true),{fill:"#ffffff",w:8,solid:true});
  [["#46c2a6",0],["#ffcf33",1],["#ff6f5e",2]].forEach(([c,k])=>{ const p=[]; for(let i=0;i<=8;i++){ const a=Math.PI*(1+(k+i/8)/3); p.push([Math.cos(a)*124,Math.sin(a)*124]); } ink(p,{w:26,c}); });
  const a=Math.PI*(1+clamp(v)*.96+.02); ink(line([0,0],[Math.cos(a)*108,Math.sin(a)*108]),{w:14}); shape(ell(0,0,17),{fill:BLACK,solid:true}); if(label) text(label,0,74,58,{w:6}); }); }
const o2=(x,y,s=1)=>at(x,y,{s},()=>{ for(const q of [-16,16]) shape(ell(q,0,21),{fill:"#8fd0ff",w:4,solid:true}); });
function flower(x,y,s,c=C.coral,t=0) { at(x,y,{s,r:Math.sin(t*1.3+x)*.04},()=>{ ink(sp([[0,0],[-6,-60],[0,-120]]),{w:9,c:"#4f8f4a"}); shape(sp([[0,-40],[34,-66],[50,-58],[20,-34]],true),{fill:"#8fce7a",w:4}); for(let i=0;i<6;i++){ const a=i*Math.PI/3; shape(ell(Math.cos(a)*30,-128+Math.sin(a)*30,24),{fill:c,w:4}); } shape(ell(0,-128,20),{fill:YEL,w:4}); }); }
function cloud(x,y,s,c="#dfe8f2") { at(x,y,{s},()=>shape(sp([[-150,40],[-170,-10],[-110,-52],[-60,-86],[20,-80],[60,-52],[130,-50],[168,-4],[140,40],[0,52]],true),{fill:c,w:6})); }
function rain(t,x0,x1,y0,y1,n,a=1) { if(a<=0) return; for(let i=0;i<n;i++){ const u=(t*1.5+hash(i*3))%1, x=lerp(x0,x1,hash(i*7+1)), y=lerp(y0,y1,u); ink(line([x,y],[x-12,y+46]),{w:6,c:"#4e9bd6",a}); } }
function snow(t,y0,y1,n,a=1) { if(a<=0) return; for(let i=0;i<n;i++){ const u=(t*.16+hash(i*5))%1, x=70+hash(i*11)*940+Math.sin(t+i)*20; ink(ell(x,lerp(y0,y1,u),6),{w:6,c:"#ffffff",a}); } }
/* ground cross-section. top: surface height; chamber centre (cx,cy) */
function soil(top,o={}) { shape(rect(36,36,1008,top-36),{fill:o.sky||SKY,solid:true,line:false});
  shape([...sp([[36,top],[300,top-18],[640,top+10],[1044,top-8]]),[1044,1886],[36,1886]],{fill:SOIL,solid:true,line:false});
  shape([...sp([[36,top+330],[340,top+300],[700,top+350],[1044,top+320]]),[1044,1886],[36,1886]],{fill:DEEP,solid:true,line:false,paper:false});
  ink(sp([[36,top],[300,top-18],[640,top+10],[1044,top-8]]),{w:8,c:o.edge||"#4f8f4a"});
  for(let i=0;i<22;i++){ const x=90+hash(i*3)*900, y=top+60+hash(i*7+2)*(1780-top); if(Math.abs(x-(o.cx??540))<330&&Math.abs(y-(o.cy??1250))<250) continue; shape(ell(x,y,14+hash(i)*18,10+hash(i+5)*10),{fill:"#c9ab8c",w:3.5,solid:true}); }
  for(const x of [150,910]) ink(sp([[x,top+6],[x+18,top+90],[x-14,top+160],[x+8,top+240]]),{w:7,c:"#7a4c2c"}); }
/* water pooled in a round chamber: k 0..1 full, following the walls */
function pool(cx,cy,rx,ry,k,t) { if(k<=.02) return; const y=cy+ry*.97-k*ry*1.75, a0=Math.asin(clamp((y-cy)/(ry*.97),-1,1)), top=wave(cx-Math.cos(a0)*rx*.97,cx+Math.cos(a0)*rx*.97,y,t,7), arc=[]; for(let i=0;i<=20;i++){ const a=lerp(a0,Math.PI-a0,i/20); arc.push([cx+Math.cos(a)*rx*.97,cy+Math.sin(a)*ry*.97]); }
  shape([...top,...arc],{fill:WATER,solid:true,line:false,paper:false,fa:.34}); ink(top,{w:7,c:"#2f7fc4"}); }
const chamber=(cx,cy,rx=300,ry=190)=>shape(fuzz(cx,cy,rx,ry,36,.018),{fill:"#d9b48c",w:8,c:"#6b4527",solid:true});
window.BEE={pool,bee,mini,water,wave,bubbles,vial,calendar,meter,o2,flower,cloud,rain,snow,soil,chamber,YEL,BLACK,WATER,SKY};
})();
