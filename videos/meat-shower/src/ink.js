/* Whiteboard ink engine. Everything is a pure function of time: scenes record
   strokes into a list each frame, group() turns progress into a drawn length,
   and paint() lays them down with a boiling marker line. */
(() => {
const INK = "#22252e", BOARD = "#fbfbf7";
const C = { ink: INK, board: BOARD, coral: "#ff5d4d", yellow: "#ffc633", teal: "#18b3a2", blue: "#3f7cf6",
  pink: "#ff9db4", skin: "#eaa67c", hair: "#33305a", violet: "#8f6bea", grey: "#c9ccd3" };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, p) => a + (b - a) * p;
const ease = { io: p => p < .5 ? 4*p*p*p : 1 - Math.pow(-2*p+2, 3)/2, out: p => 1 - Math.pow(1-p, 3), in: p => p*p*p,
  back: p => { const c = 1.9; return 1 + (c+1)*Math.pow(p-1,3) + c*Math.pow(p-1,2); }, lin: p => p,
  bounce: p => { const n=7.5625,d=2.75; if(p<1/d)return n*p*p; if(p<2/d)return n*(p-=1.5/d)*p+.75; if(p<2.5/d)return n*(p-=2.25/d)*p+.9375; return n*(p-=2.625/d)*p+.984375; } };
const P = (t, t0, d, e = "lin") => ease[e](clamp((t - t0) / d));
const hash = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, s) => { const i = Math.floor(x), f = x - i, u = f*f*(3-2*f); return lerp(hash(i + s*57.3), hash(i + 1 + s*57.3), u) * 2 - 1; };

/* keyed pose states: [[time, {props}, transition?, ease?], ...], each easing on from the last */
const REST = { lb: 1, rb: -1, lh: "fist", rh: "fist", eo: 1 };
function keys(t, ks, lag = 0) {
  const v = { ...ks[0][1] };
  for (const [k, o, d = .38, e = "back"] of ks.slice(1)) {
    const p = clamp((t - lag - k) / d); if (p <= 0) break;
    const q = ease[e](p);
    for (const n in o) if (v[n] === undefined) v[n] = REST[n] ?? 0;
    for (const n in o) v[n] = typeof o[n] === "number" && typeof v[n] === "number" ? lerp(v[n], o[n], q) : (p > .35 ? o[n] : v[n]);
  }
  return v;
}

let list = [], m = [1,0,0,1,0,0], stack = [], seed = 0, tips = [];
const X = (x, y) => [m[0]*x + m[2]*y + m[4], m[1]*x + m[3]*y + m[5]];
const mul = (a,b,c,d,e,f) => { m = [m[0]*a+m[2]*b, m[1]*a+m[3]*b, m[0]*c+m[2]*d, m[1]*c+m[3]*d, m[0]*e+m[2]*f+m[4], m[1]*e+m[3]*f+m[5]]; };
const at = (x, y, o, fn) => { if (typeof o === "function") { fn = o; o = {}; }
  const s0 = m, r = o.r || 0, sx = o.sx ?? o.s ?? 1, sy = o.sy ?? o.s ?? 1;
  mul(Math.cos(r)*sx, Math.sin(r)*sx, -Math.sin(r)*sy, Math.cos(r)*sy, x, y); fn(); m = s0; };
const msc = () => Math.sqrt(Math.abs(m[0]*m[3] - m[1]*m[2]));

/* geometry */
const line = (...p) => { const o = []; for (let i = 0; i < p.length-1; i++) { const [a,b]=[p[i],p[i+1]], n = Math.max(1, Math.ceil(Math.hypot(b[0]-a[0], b[1]-a[1])/12)); for (let k = 0; k < n; k++) o.push([lerp(a[0],b[0],k/n), lerp(a[1],b[1],k/n)]); } o.push(p[p.length-1]); return o; };
const poly = (...p) => line(...p, p[0]);
const rect = (x,y,w,h) => poly([x,y],[x+w,y],[x+w,y+h],[x,y+h]);
function sp(p, closed) { const n = p.length, o = [], g = i => closed ? p[(i+n)%n] : p[clamp(i,0,n-1)];
  for (let i = 0; i < (closed ? n : n-1); i++) { const [a,b,c,d] = [g(i-1),g(i),g(i+1),g(i+2)], k = Math.max(2, Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/8));
    for (let j = 0; j < k; j++) { const t=j/k,t2=t*t,t3=t2*t; o.push([0,1].map(q => .5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t2+(3*b[q]-a[q]-3*c[q]+d[q])*t3))); } }
  o.push(closed ? p[0] : p[n-1]); return o; }
const ell = (x,y,rx,ry=rx,a0=-1.9,a1=a0+Math.PI*2+.12) => { const n = Math.max(8, Math.ceil(Math.max(rx,ry)*Math.abs(a1-a0)/8)), o=[]; for (let i=0;i<=n;i++){const a=lerp(a0,a1,i/n);o.push([x+Math.cos(a)*rx,y+Math.sin(a)*ry]);} return o; };
function tubePts(c, w0, w1 = w0) { const L=[],R=[],n=c.length-1; for (let i=0;i<=n;i++){ const a=c[Math.max(0,i-1)],b=c[Math.min(n,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,w=lerp(w0,w1,i/n),nx=-(b[1]-a[1])/d*w,ny=(b[0]-a[0])/d*w; L.push([c[i][0]+nx,c[i][1]+ny]);R.unshift([c[i][0]-nx,c[i][1]-ny]); } return [L,R]; }

/* recording */
const plen = p => { let l = 0; for (let i=1;i<p.length;i++) l += Math.hypot(p[i][0]-p[i-1][0], p[i][1]-p[i-1][1]); return l; };
const push = o => { o.seed = ++seed; o.L = o.L ?? plen(o.p); list.push(o); return o; };
const ink = (p, o = {}) => push({ k: "i", p: p.map(q => X(q[0],q[1])), w: (o.w||5) * Math.pow(msc(), .65), c: o.c || INK, a: o.a ?? 1, dash: o.dash, still: o.still });
function shape(p, o = {}) {
  const q = p.map(v => X(v[0], v[1]));
  if (o.paper !== false) push({ k: "p", p: q, L: 0, c: BOARD });
  if (o.fill) { let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9; for (const v of q){x0=Math.min(x0,v[0]);x1=Math.max(x1,v[0]);y0=Math.min(y0,v[1]);y1=Math.max(y1,v[1]);}
    push({ k: "c", p: q, c: o.fill, b: [x0,y0,x1,y1], L: Math.min(700, 60 + (x1-x0)*(y1-y0)/60), solid: o.solid, a: o.fa ?? 1 }); }
  if (o.line !== false) ink(p, o);
}
const tube = (c, w0, w1 = w0, o = {}) => { let [l,r] = tubePts(c,w0,w1); r = r.slice().reverse();
  const n = c.length-1, ok = (q,i) => c.every((v,j) => Math.hypot(v[0]-q[0],v[1]-q[1]) >= lerp(w0,w1,j/n)*.96), keep = q => { const f = q.filter(ok); return f.length > 2 ? f : q; }, L = keep(l), R = keep(r).reverse();
  const cap = []; if (o.cap) { const a = Math.atan2(r[0][1]-c[0][1], r[0][0]-c[0][0]); for (let i=1;i<8;i++) cap.push([c[0][0]+Math.cos(a-i/8*Math.PI)*w0, c[0][1]+Math.sin(a-i/8*Math.PI)*w0]); }
  shape([...L,...R,...cap,L[0]], { ...o, line:false });
  if (o.cap) ink([...R,...cap,...L], o); else { ink(L, o); ink(R, o); } };
/* reveal: ink first, colour after */
function group(p, fn, o = {}) {
  if (p <= 0) { return; }
  const keep = list; list = []; fn(); const mine = list; list = keep;
  if (p < 1) { const own = mine.filter(i => i.r === undefined), A = own.filter(i => i.k==="i"), B = own.filter(i => i.k==="c"), tot = [...A,...B].reduce((s,i)=>s+i.L,0); let left = p*tot, tip = null;
    for (const i of [...A,...B]) { i.r = i.L ? clamp(left/i.L) : (left>0?1:0); left -= i.L; if (i.r > 0 && i.r < 1) tip = tipOf(i); }
    for (let n=0;n<own.length;n++) if (own[n].k==="p") { let j=n+1; while(own[j]&&own[j].k!=="i"&&own[j].k!=="p")j++; own[n].r = own[j] && own[j].k==="i" ? (own[j].r>.02?1:0) : 1; }
    if (tip && !o.nopen) tips.push(tip); }
  else for (const i of mine) if (i.r === undefined) i.r = 1;
  for (const i of mine) list.push(i);
}
const zig = (b, n) => { const h = 15, rows = Math.max(1, Math.ceil((b[3]-b[1])/h)); return { h, rows }; };
function tipOf(i) { if (i.k === "i") { const n = i.r*(i.p.length-1), j = Math.floor(n); return i.p[Math.min(j, i.p.length-1)]; }
  const {rows} = zig(i.b), y = i.r*rows, f = y%1, dir = Math.floor(y)%2; return [lerp(i.b[0],i.b[2],dir?1-f:f), lerp(i.b[1],i.b[3],i.r)]; }
function fade(a, fn) { const keep = list; list = []; fn(); for (const i of list) { i.a = (i.a ?? 1)*a; keep.push(i); } list = keep; }

/* text: single-stroke glyphs, drawn like any other line */
const tw = (s, z) => [...s].reduce((w,c) => w + (WBFONT[c]||[378])[0], 0)*z/1000;
function text(s, x, y, z, o = {}) { const w = tw(s,z); let cx = x - (o.al==="l" ? 0 : o.al==="r" ? w : w/2); const k = z/1000;
  for (const ch of s) { const g = WBFONT[ch] || [378,[]]; for (const st of g[1]) { let p = st.map(q => [cx+q[0]*k, y+q[1]*k]); if (p.length < 3 && plen(p) < z*.12) p = line(p[0],[p[0][0]+1.5,p[0][1]+1.5]); else p = line(...p); ink(p, { w: z/13, ...o }); } cx += g[0]*k; } }

/* painting */
function paintInk(g, i, boil) { const n = i.p.length; if (n < 2 || i.r <= 0) return; const end = i.r*(n-1), s = i.seed*3.7 + (i.still ? 0 : boil*19.1), amp = 1.25;
  g.strokeStyle = i.c; g.globalAlpha = i.a; g.lineCap = "round"; let d = 0, prev = null, px = 0, py = 0;
  for (let j = 0; j <= Math.ceil(end); j++) { const f = Math.min(j,end), a = i.p[Math.floor(f)], b = i.p[Math.min(n-1,Math.floor(f)+1)], u = f-Math.floor(f), x0=lerp(a[0],b[0],u), y0=lerp(a[1],b[1],u);
    if (j) d += Math.hypot(x0-px,y0-py); px=x0; py=y0; const x = x0 + noise(d/38,s)*amp, y = y0 + noise(d/38,s+5)*amp;
    if (prev && !(i.dash && (d % 30) > 16)) { const taper = Math.min(1, .55 + d/28, .6 + (i.L - d)/28); g.lineWidth = Math.max(1, i.w*(1 + .22*noise(d/60, i.seed+9))*taper); g.beginPath(); g.moveTo(prev[0],prev[1]); g.lineTo(x,y); g.stroke(); } prev=[x,y]; }
  g.globalAlpha = 1; }
const pathOf = (g, p, dx=0, dy=0) => { g.beginPath(); p.forEach((q,j) => j ? g.lineTo(q[0]+dx,q[1]+dy) : g.moveTo(q[0]+dx,q[1]+dy)); g.closePath(); };
const shade = (c, k) => { const n = parseInt(c.slice(1),16); return `rgb(${[n>>16,n>>8&255,n&255].map(v=>Math.round(v*k)).join()})`; };
function paintCol(g, i) { if (i.r <= 0) return; g.save(); const s = i.solid ? 0 : 3; pathOf(g, i.p, s, s); g.clip(); g.globalAlpha = i.a;
  const b = i.b, {h,rows} = zig(b), n = i.r*rows, y = r => b[1]+r*h+4;
  if (i.r >= 1) { g.fillStyle = i.c; g.fillRect(b[0]-5,b[1]-5,b[2]-b[0]+12,b[3]-b[1]+12); }
  const pass = (col, w, a) => { g.strokeStyle=col; g.lineWidth=w; g.globalAlpha=i.a*a; g.lineJoin="round"; g.beginPath(); g.moveTo(b[0]-6,y(0)); for (let r=0;r<Math.ceil(n);r++){const f=Math.min(1,n-r),xa=r%2?b[2]+6:b[0]-6,xb=r%2?b[0]-6:b[2]+6;g.lineTo(lerp(xa,xb,f),y(r)-7+7*f+hash(r)*3);} g.stroke(); };
  if (i.r < 1) pass(i.c, h*1.75, 1); if (!i.solid) pass(shade(i.c,.93), 3.5, .55); g.restore(); }
function paint(g, l, boil) { for (const i of l) { if (i.r === undefined) i.r = 1; if (i.k==="i") paintInk(g,i,boil); else if (i.k==="c") paintCol(g,i); else if (i.r>0) { g.globalAlpha=1; g.fillStyle=i.c; pathOf(g,i.p); g.fill(); } } }
function record(fn, base) { list = []; tips = []; seed = 0; m = base || [1,0,0,1,0,0]; fn(); return { l: list, tips }; }

window.WB = { C, INK, BOARD, clamp, lerp, ease, P, hash, noise, keys, at, line, poly, rect, sp, ell, ink, shape, tube, group, fade, text, tw, paint, record };
})();
