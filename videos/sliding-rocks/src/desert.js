/* The desert kit: the rock character, cracked mud, grooves, ice sheets, field gear. */
(() => {
const { C, INK, clamp, lerp, P, at, line, poly, rect, sp, ell, ink, shape, tube, group, fade, text, hash } = WB;
const { face } = CAST;
const MUD="#efd6ad", CRACK="#b08a5c", RUT="#c29a68", ROCK="#7d6f86", ICE="#bfe6ff", WATER="#7cc4ee";

/* origin at the middle of the base; about 240 wide, 170 tall */
function rock(t,x,y,s,f={},o={}) { at(x,y,{s,r:o.r||0},()=>at(0,0,{sx:1-(f.sq||0)*.6,sy:1+(f.sq||0)},()=>{
  shape(ell(8,4,135,20),{fill:"#c9a878",line:false,paper:false,solid:true,fa:.75});
  shape(poly([-122,0],[-108,-74],[-66,-132],[-6,-168],[58,-152],[104,-104],[124,-38],[108,0]),{fill:o.c||ROCK,w:7});
  ink(line([-66,-132],[-42,-108],[-52,-86]),{w:4}); ink(line([58,-152],[52,-126],[78,-108]),{w:4}); ink(line([-108,-74],[-88,-58]),{w:4}); ink(sp([[-24,-146],[6,-150],[30,-140]]),{w:5,c:"#b6a9c2"});
  if(!o.noface) at(0,-76,()=>face(t,f,{gap:36,s:o.seed||7,nose:false,my:40,eye:20,browc:"#3d3348",cheekc:"#ff8a6a",turn:f.turn}));
})); }
/* cracked mud: a jittered net. rows get taller toward the viewer when persp is set */
function cracks(y0,y1,o={}) { const rows=[]; let y=y0, h=o.persp?34:150;
  while(y<y1) { rows.push(y); y+=h; if(o.persp) h*=1.27; } rows.push(y1);
  const pts=rows.map((yy,j)=>{ const w=o.persp?lerp(90,300,(yy-y0)/(y1-y0)):165, a=[]; for(let i=-1;i<=Math.ceil(1080/w)+1;i++) a.push([clamp(i*w+(j%2)*w/2+(hash(i*7+j*31)-.5)*w*.5,36,1044), clamp(yy+(j&&j<rows.length-1?(hash(i*13+j*5)-.5)*(o.persp?(yy-y0)*.1:60):0),y0,y1)]); return a; });
  const st={w:o.persp?3.4:3.2,c:CRACK,still:true};
  for(let j=0;j<pts.length;j++) for(let i=0;i+1<pts[j].length;i++) { const a=pts[j][i],b=pts[j][i+1]; if(b[0]-a[0]<4) continue;
    if(j&&j<pts.length-1&&hash(i*3+j*11)>.12) ink(line(a,[(a[0]+b[0])/2,(a[1]+b[1])/2+(hash(i+j*9)-.5)*18],b),st);
    if(j+1<pts.length&&hash(i*5+j*17)>.2) { const n=pts[j+1].reduce((m,q)=>Math.abs(q[0]-a[0]-50)<Math.abs(m[0]-a[0]-50)?q:m); ink(line(a,n),st); } } }
const ground=(y0,y1,o={})=>{ shape(rect(34,y0,1012,y1-y0),{fill:MUD,solid:true,line:false}); cracks(y0,y1,o); };
/* a groove: smooth path, drawn from its start toward the rock. k = 0..1 */
function groove(pts,k,w=70,o={}) { if(k<=0) return []; const c=sp(pts), n=c.length-1, m=Math.max(1,Math.floor(n*k)), L=[],R=[],mid=c.slice(0,m+1);
  for(let i=0;i<=m;i++){ const a=c[Math.max(0,i-1)],b=c[Math.min(n,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1, ww=w/2*(o.taper?lerp(.22,1,i/n):1), nx=-(b[1]-a[1])/d*ww, ny=(b[0]-a[0])/d*ww; L.push([c[i][0]+nx,c[i][1]+ny]); R.push([c[i][0]-nx,c[i][1]-ny]); }
  shape([...L,...R.slice().reverse()],{fill:RUT,solid:true,line:false,paper:false}); ink(L,{w:o.lw||6,c:"#7a5a36"}); ink(R,{w:o.lw||6,c:"#7a5a36"}); return mid; }
/* point on a groove at fraction k */
const on=(pts,k)=>{ const c=sp(pts), i=clamp(k)*(c.length-1), a=c[Math.floor(i)], b=c[Math.ceil(i)], u=i%1; return [lerp(a[0],b[0],u),lerp(a[1],b[1],u)]; };
function ice(pts,o={}) { shape(poly(...pts),{fill:ICE,solid:true,paper:false,fa:o.a??.55,line:false}); ink(poly(...pts),{w:o.w||6,c:"#3f86c4",a:o.la??1}); const p=pts; ink(line([lerp(p[0][0],p[2][0],.18),lerp(p[0][1],p[2][1],.18)],[lerp(p[0][0],p[2][0],.34),lerp(p[0][1],p[2][1],.34)]),{w:5,c:"#ffffff"}); }
const star=(x,y,r,c=C.yellow)=>{ const p=[]; for(let i=0;i<16;i++){const a=i*Math.PI/8, q=i%2?r*.55:r; p.push([x+Math.cos(a)*q,y+Math.sin(a)*q]);} shape(poly(...p),{fill:c,w:5}); };
function camera(x,y,s,t,aim=1) { at(x,y,{s},()=>{ for(const q of [-70,0,70]) ink(line([0,-150],[q,0]),{w:11}); at(0,-200,{sx:aim},()=>{ shape(rect(-80,-55,150,100),{fill:"#5a6070",w:6}); shape(rect(66,-30,52,52),{fill:"#3a3f4a",w:6}); shape(ell(112,-4,14,24),{fill:"#8fd0ff"}); shape(rect(-64,-80,56,26),{fill:"#3a3f4a"}); if(Math.floor(t*2)%2) shape(ell(-52,-30,13),{fill:C.coral,solid:true}); }); }); }
function station(x,y,s,t) { at(x,y,{s},()=>{ ink(line([0,0],[0,-390]),{w:13}); ink(line([-60,0],[0,-70],[60,0]),{w:8}); const a=t*5; for(let i=0;i<3;i++){ const q=a+i*2.1, ex=Math.cos(q)*92, ey=-390+Math.sin(q)*24; ink(line([0,-390],[ex,ey]),{w:6}); shape(ell(ex,ey,22,18),{fill:C.coral,w:4}); } shape(rect(-42,-270,84,80),{fill:"#ffffff",w:5}); ink(line([-28,-250],[28,-250]),{w:4}); ink(line([-28,-232],[28,-232]),{w:4}); ink(line([0,-160],[88,-160]),{w:7}); shape(poly([88,-188],[140,-160],[88,-132]),{fill:C.yellow}); }); }
function satellite(x,y,s,r) { at(x,y,{s,r},()=>{ for(const q of [-1,1]) { shape(rect(q>0?44:-134,-30,90,60),{fill:C.blue}); ink(line([q*89,-30],[q*89,30]),{w:4}); } shape(rect(-36,-42,72,84),{fill:C.yellow}); ink(line([0,42],[0,66]),{w:6}); shape(ell(0,74,20,10),{fill:"#ffffff"}); }); }
const pin=(x,y,s)=>at(x,y,{s},()=>{ shape(sp([[0,0],[-44,-70],[-36,-112],[0,-128],[36,-112],[44,-70]],true),{fill:C.coral}); shape(ell(0,-82,19),{fill:"#ffffff"}); });
const hat=(x,y,s,r=0)=>at(x,y,{s,r},()=>{ shape(sp([[-72,0],[-62,-52],[-22,-78],[30,-76],[66,-48],[74,0]],true),{fill:"#d9b26a"}); shape(ell(0,2,142,27),{fill:"#d9b26a"}); ink(sp([[-70,-12],[0,0],[70,-12]]),{w:11,c:C.coral}); });
const sun=(x,y,r,t)=>{ shape(ell(x,y,r),{fill:C.yellow}); CAST.burst(x,y,r*1.35,r*1.85,9,{a0:t*.4,c:C.coral,w:7}); };
const moon=(x,y,s)=>at(x,y,{s},()=>shape(sp([[10,-70],[-46,-46],[-66,12],[-30,62],[32,62],[64,24],[12,18],[-14,-20]],true),{fill:"#fff0b8",solid:true}));
window.DESERT={rock,cracks,ground,groove,on,ice,star,camera,station,satellite,pin,hat,sun,moon,MUD,WATER,ICE,CRACK};
})();
