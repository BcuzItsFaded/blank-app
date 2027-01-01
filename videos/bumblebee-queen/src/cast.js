/* The cast: Maya, Ebbinghaus and the Brain share one face and one arm rig. */
(() => {
const { C, INK, clamp, lerp, at, line, poly, sp, ell, ink, shape, tube, hash, noise } = WB;
const blink = (t, s) => { const c = (t + s*1.7) % 3.3; return c < .16 ? Math.abs(c-.08)/.08 : 1; };

/* face props: ex,ey gaze | eo openness | hap 0-1 happy squint | bl,br brow lift | ba brow angle (+ worried, - cross)
   mc mouth curve | mo mouth open | mw mouth width */
const F0 = { ex:0, ey:0, eo:1, hap:0, bl:0, br:0, ba:0, mc:.6, mo:0, mw:26 };
function face(t, f, o = {}) {
  f = { ...F0, ...f }; const d = o.gap||35, ry = (o.eye||21), by = o.browc||INK, tx = (o.turn||0)*16, bk = blink(t, o.s||0);
  for (const s of [-1,1]) at(s*d*(1-.12*s*(o.turn||0)) + tx, 0, () => {
    const op = f.eo*bk;
    if (f.hap > .5 || op < .18) { const u = f.hap > .5 ? -12 : 7; ink(sp([[-16,3],[0,3+u],[16,3]]), { w:6, c:o.lip||INK }); }
    else { shape(ell(0,0,16*Math.min(1.15,.85+.15*f.eo),ry*op), { w:4.5 }); const px=f.ex*7,py=f.ey*9*op,r=9.5; shape(ell(px,py,r,Math.min(r,ry*op-2)), { fill:INK, solid:true, w:2 }); shape(ell(px+3,py-3.5,1.6), { w:2.6, c:"#ffffff", paper:false }); }
    const lift = -36 - (s<0?f.bl:f.br)*15, a = f.ba*11*s; ink(sp([[-17*s, lift+4-a*-1],[0,lift-4],[17*s,lift+4+a]].map(p=>p)), { w:7.5, c:by });
  });
  if (o.nose !== false) at(tx*1.4, 0, () => ink(sp([[-3,14],[7,24],[-3,28]]), { w:4 }));
  if (o.cheek !== false) for (const s of [-1,1]) shape(ell(s*(d+19)+tx*.7,27,12,7), { fill:o.cheekc||"#ff7f6b", line:false, paper:false, fa:.5, solid:true });
  at(tx, o.my||46, () => { const w=f.mw, c=f.mc, h=f.mo*42;
    if (f.mo > .07) { const top=[[-w,-c*9],[0,c*3],[w,-c*9]], bot=[[w*.72,h*.72+c*2],[0,h+c*6],[-w*.72,h*.72+c*2]];
      const p = sp([...top,...bot],true); shape(p,{fill:"#6b1f2e",solid:true,w:5}); if (h>15) shape(ell(0,h*.78,w*.42,h*.2),{fill:"#ff8278",solid:true,line:false,paper:false}); }
    else ink(sp([[-w,-c*11],[0,c*9],[w,-c*11]]), { w:6, c:o.lip||INK }); });
}
/* noodle arm from shoulder to hand; hand: open | fist | point */
function arm(sx, sy, hx, hy, bend, o) {
  const dx=hx-sx, dy=hy-sy, d=Math.hypot(dx,dy)||1, L=o.len||165, k=Math.sqrt(Math.max(0,L*L-d*d))*.5+6, ex=(sx+hx)/2-dy/d*k*bend, ey=(sy+hy)/2+dx/d*k*bend;
  const c = sp([[sx,sy],[ex,ey],[hx,hy]]), a = Math.atan2(hy-ey, hx-ex);
  at(hx,hy,{ r:a, sy: bend<0?-1:1 }, () => hand(o.hand||"fist", o.skin));
  tube(c.slice(0, -1), o.w0||21, o.w1||15, { fill:o.fill, w:5, cap:true });
}
function hand(k, fill) { const w=4.5, s={fill,w};
  const fin=(p,t=1)=>{ ink(p,{w:17*t}); ink(p,{w:9.5*t,c:fill}); };
  if (k==="open") { for (const [a,l] of [[-.6,27],[-.2,34],[.2,33],[.6,26]]) fin(line([14,Math.sin(a)*12],[14+Math.cos(a)*l,Math.sin(a)*l*1.25])); fin(line([4,-8],[6,-29])); shape(ell(9,0,17,16),{...s,line:false}); ink(ell(9,0,17,16,.9,5.0),{w}); }
  else if (k==="point") { fin(line([12,-7],[52,-9])); shape(ell(11,1,18,16),s); ink(sp([[14,3],[22,6],[14,10]]),{w:3.5}); }
  else { shape(ell(10,0,19,17),s); ink(line([20,-6],[27,-5]),{w:3.5}); ink(line([20,3],[27,3]),{w:3.5}); fin(line([4,-9],[15,-14]),.8); } }

/* MAYA — origin at hips, about 370 tall above it. pose: x y s lean tilt sq turn, lx ly rx ry hands (local), lh rh, + face */
const M0 = { x:0,y:0,s:1,lean:0,tilt:0,sq:0,turn:0,hy:0, lx:-105,ly:-20,rx:105,ry:-20,lh:"fist",rh:"fist",lb:1,rb:-1, step:0 };
function maya(t, p, o = {}) { p = { ...M0, ...p }; const br = Math.sin(t*2.3)*.008;
  at(p.x, p.y, { s:p.s, r:p.lean*.25, }, () => at(0,0,{ sx:1-(p.sq-br)*.7, sy:1+p.sq+br }, () => {
    const hx = p.lean*20, hr = p.tilt*.3;
    if (o.legs) for (const s of [-1,1]) { const kx=s*34+p.step*s*22, fy=o.legs-(s>0?Math.max(0,p.step)*24:Math.max(0,-p.step)*24); tube(sp([[s*28,-14],[s*32+p.step*s*9,o.legs*.5],[kx,fy-14]]),21,16,{fill:"#4a66b8"}); shape(sp([[kx-17,fy-18],[kx+14,fy-20],[kx+(s>0?40:18),fy-5],[kx+(s>0?42:18),fy+4],[kx-(s>0?18:40),fy+4],[kx-(s>0?20:42),fy-6]],true),{fill:C.coral}); }
    // back hair and bun
    at(hx,-272+p.hy,{ r:hr }, () => { shape(sp([[-40,-92],[-52,-128],[-18,-154],[24,-148],[44,-116],[26,-88]],true),{fill:C.hair}); ink(sp([[-24,-128],[2,-138],[22,-122]]),{w:3.5,c:"#6a66a8"}); shape(sp([[-100,-6],[-88,-70],[-30,-106],[40,-104],[92,-62],[102,0],[96,48],[60,74],[-60,74],[-98,46]],true),{fill:C.hair}); });
    // torso
    shape(sp([[-24,-186],[-62,-172],[-72,-120],[-66,-50],[-60,2],[0,10],[60,2],[66,-50],[72,-120],[62,-172],[24,-186]],true),{fill:C.teal});
    ink(sp([[-34,-40],[-26,-66],[26,-66],[34,-40]]),{w:4}); ink(line([-12,-172],[-14,-128]),{w:4}); ink(line([12,-172],[15,-134]),{w:4});
    const sl = { len:192, fill:C.teal, skin:C.skin };
    const order = [["l",-1],["r",1]]; if (!o.front) for (const [k,s] of order) arm(s*62,-150,p[k+"x"],p[k+"y"],p[k+"b"],{...sl,hand:p[k+"h"]});
    at(hx,-272+p.hy,{ r:hr }, () => {
      shape(sp([[-16,62],[-16,98],[16,98],[16,62]]),{fill:C.skin});
      for (const s of [-1,1]) shape(ell(s*86,14,14,19),{fill:C.skin});
      shape(sp([[-84,-10],[-70,-64],[0,-86],[70,-64],[84,-10],[78,42],[42,82],[0,92],[-42,82],[-78,42]],true),{fill:C.skin});
      at(0,8,()=>face(t,p,{turn:p.turn,browc:C.hair,s:1}));
      shape(sp([[-90,2],[-94,-52],[-52,-98],[14,-104],[70,-82],[94,-36],[90,2],[76,-30],[46,-54],[8,-62],[-30,-52],[-62,-34]],true),{fill:C.hair}); ink(sp([[-58,-70],[-20,-88],[24,-84]]),{w:3.5,c:"#6a66a8"});
      if (p.sweat > .05) at(98,-50+p.sweat*14,()=>shape(sp([[0,-16],[9,2],[0,11],[-9,2]],true),{fill:"#7cc4ff",w:3.5}));
    });
    if (o.front) for (const [k,s] of order) arm(s*62,-150,p[k+"x"],p[k+"y"],p[k+"b"],{...sl,hand:p[k+"h"]});
  })); }
/* world position of a local point in Maya's (or anyone's) pose, ignoring squash */
const handAt = (p, k, a = .25) => { const r=(p.lean||0)*a, s=p.s||1, x=p[k+"x"], y=p[k+"y"]; return [p.x+(x*Math.cos(r)-y*Math.sin(r))*s, p.y+(x*Math.sin(r)+y*Math.cos(r))*s]; };

/* EBBINGHAUS — waist-up professor: big beard, round glasses, waistcoat */
function ebb(t, p) { p = { ...M0, ...p }; const br=Math.sin(t*2)*.007, S="#5d6b86", H="#8b5a36";
  at(p.x,p.y,{ s:p.s, r:p.lean*.25 },()=>at(0,0,{ sx:1-(p.sq-br)*.7, sy:1+p.sq+br },()=>{
    shape(sp([[-30,-196],[-84,-176],[-104,-110],[-104,0],[0,8],[104,0],[104,-110],[84,-176],[30,-196]],true),{fill:S});
    shape(poly([-34,-190],[34,-190],[0,-60]),{}); shape(poly([-20,-176],[0,-162],[20,-176],[20,-148],[0,-160],[-20,-148]),{fill:C.coral});
    ink(line([-40,-188],[-52,-128],[0,-50]),{w:4.5}); ink(line([40,-188],[52,-128],[0,-50]),{w:4.5}); ink(line([0,-50],[0,4]),{w:4.5}); for (const y of [-34,-12]) ink(ell(12,y,3),{w:4});
    at(p.lean*20,-290+p.hy,{ r:p.tilt*.3 },()=>{
      for (const s of [-1,1]) shape(ell(s*82,6,13,19),{fill:"#f3c7a6"});
      shape(sp([[-78,-10],[-68,-70],[0,-96],[68,-70],[78,-10],[74,50],[0,84],[-74,50]],true),{fill:"#f3c7a6"});
      shape(sp([[-84,-6],[-88,-58],[-54,-104],[6,-116],[62,-100],[90,-54],[84,-6],[72,-44],[40,-76],[-20,-74],[-66,-50]],true),{fill:H}); ink(sp([[-46,-84],[0,-98],[44,-86]]),{w:3.5});
      shape(sp([[-82,4],[-66,36],[-30,30],[0,24],[30,30],[66,36],[82,4],[88,62],[58,116],[20,128],[0,146],[-20,128],[-58,116],[-88,62]],true),{fill:H});
      for (const x of [-46,-20,14,42]) ink(sp([[x,84],[x+4,100],[x-2,114]]),{w:3.5});
      at(0,-6,()=>face(t,p,{turn:p.turn,browc:H,s:2,my:62,gap:36,cheek:false,eye:18}));
      shape(sp([[0,34],[-30,28],[-62,44],[-34,50],[0,42],[34,50],[62,44],[30,28]],true),{fill:"#7a4c2c",w:4.5});
      for (const s of [-1,1]) ink(ell(s*36+p.turn*16,-6,28),{w:4.5}); ink(sp([[-8+p.turn*16,-8],[p.turn*16,-13],[8+p.turn*16,-8]]),{w:4.5});
    });
    for (const [k,s] of [["l",-1],["r",1]]) arm(s*88,-150,p[k+"x"],p[k+"y"],p[k+"b"],{len:180,fill:S,skin:"#f3c7a6",hand:p[k+"h"],w0:24,w1:18});
  })); }

/* BRAIN — tidy little housekeeper; origin at feet */
const B0 = { ...M0, lx:-120,ly:-90,rx:120,ry:-90 };
function brain(t, p, o={}) { p = { ...B0, ...p }; const br=Math.sin(t*2.6+1)*.012, D="#e2718d";
  at(p.x,p.y,{ s:p.s, r:p.lean*.25 },()=>{
    for (const s of [-1,1]) { const kx=s*38+p.step*s*14, up=(s>0?Math.max(0,p.step):Math.max(0,-p.step))*22; tube(sp([[s*34,-80],[s*38+p.step*8,-42],[kx,-12-up]]),9,8,{fill:C.pink}); shape(sp([[kx-16,-14-up],[kx+8,-18-up],[kx+s*8+20,-6-up],[kx+22,4-up],[kx-22,4-up]],true),{fill:C.yellow}); }
    at(0,-70,{ sx:1-(p.sq-br)*.7, sy:1+p.sq+br, r:p.tilt*.2 },()=>{
      shape(sp([[-92,-6],[-124,-44],[-122,-92],[-104,-132],[-66,-158],[-30,-176],[4,-168],[44,-176],[84,-154],[112,-122],[126,-80],[120,-36],[88,-2],[40,10],[0,4],[-44,10]],true),{fill:C.pink,w:6});
      const g={w:4.5,c:D}; ink(sp([[2,-166],[-6,-146],[6,-130],[-2,-116]]),g); ink(sp([[-84,-142],[-60,-124],[-74,-108],[-52,-100]]),g); ink(sp([[-34,-160],[-38,-140],[-22,-130]]),g); ink(sp([[60,-158],[50,-138],[70,-126],[56,-112]]),g); ink(sp([[94,-126],[84,-112],[102,-100]]),g); ink(sp([[-112,-58],[-94,-52],[-98,-34]]),g); ink(sp([[112,-52],[96,-44],[100,-24]]),g);
      at(0,-66,()=>face(t,p,{turn:p.turn,browc:"#a13d5b",s:3,gap:34,eye:20,nose:false,my:34,cheekc:"#ff5d7a"}));
    });
    for (const [k,s] of [["l",-1],["r",1]]) arm(s*108,-118,p[k+"x"],p[k+"y"],p[k+"b"],{len:118,fill:C.pink,skin:"#ffffff",hand:p[k+"h"],w0:10,w1:9});
  }); }

/* props */
function balloon(x,y,label,col,ax,ay,o={}) { const s=o.s||1, sw=Math.sin((o.t||0)*1.7+x*.01)*10;
  if (ax!==undefined) ink(sp([[x,y+76*s],[lerp(x,ax,.35)+sw,lerp(y+76*s,ay,.4)],[lerp(x,ax,.75)-sw*.7,lerp(y+76*s,ay,.75)],[ax,ay]]),{w:3.2});
  at(x,y,{ s, r:o.r||0 },()=>{ shape(poly([-9,76],[9,76],[0,62]),{fill:col,w:4}); shape(sp([[0,-70],[52,-52],[66,-4],[42,44],[0,66],[-42,44],[-66,-4],[-52,-52]],true),{fill:col}); ink(sp([[-42,-22],[-34,-42],[-18,-52]]),{w:6,c:"#ffffff"}); text2(label,0,14); }); }
function text2(s,x,y,z=50) { const w=WB.tw(s,z); WB.text(s,x,y,Math.min(z,z*104/w),{w:4.6}); }
function book(x,y,w,h,col,o={}) { at(x,y,{r:o.r||0},()=>{ shape(WB.rect(-w/2,-h,w,h),{fill:col}); ink(line([-w/2+18,-h],[-w/2+18,0]),{w:3.5}); ink(line([-w/2+34,-h/2],[w/2-24,-h/2]),{w:3.5}); }); }
/* open book held in front, o: 0 closed .. 1 open */
function openBook(x,y,o,col=C.blue,r=0) { at(x,y,{r},()=>{ const w=lerp(16,78,o), d=lerp(0,16,o);
  shape(poly([0,-52],[-w,-52-d],[-w,40-d],[0,52]),{fill:col}); shape(poly([0,-52],[w,-52-d],[w,40-d],[0,52]),{fill:col}); if(o<.3) ink(line([-w+6,-40],[-w+6,34]),{w:3}); else { ink(line([-w+14,-34-d],[-14,-24]),{w:3}); ink(line([w-14,-34-d],[14,-24]),{w:3}); } }); }
const paper=(x,y,r,s=1,k=0)=>at(x,y,{r,s},()=>{ shape(poly([-26,-32],[18,-32],[28,-20],[28,32],[-26,32]),{fill:k%3?"#fff3c4":"#dff3ff",w:4}); ink(line([-14,-12],[14,-12]),{w:3}); ink(line([-14,2],[16,2]),{w:3}); ink(line([-14,16],[6,16]),{w:3}); });
const burst=(x,y,r0,r1,n,o={})=>{ for(let i=0;i<n;i++){const a=(o.a0||0)+(o.span||Math.PI*2)*i/(o.span?n-1:n); ink(line([x+Math.cos(a)*r0,y+Math.sin(a)*r0],[x+Math.cos(a)*r1,y+Math.sin(a)*r1]),{w:o.w||6,c:o.c||C.yellow});} };
const arrow=(p,o={})=>{ ink(p,o); const e=p[p.length-1],b=p[Math.max(0,p.length-4)],a=Math.atan2(e[1]-b[1],e[0]-b[0]),h=o.h||26; ink(line([e[0]-Math.cos(a-.5)*h,e[1]-Math.sin(a-.5)*h],e,[e[0]-Math.cos(a+.5)*h,e[1]-Math.sin(a+.5)*h]),{...o,dash:0}); };
window.CAST={face,arm,M0,maya,ebb,brain,handAt,balloon,book,openBook,paper,burst,arrow,hand};
})();
