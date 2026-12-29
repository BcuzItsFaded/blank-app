// Watercolour engine. Shapes are drawn flat on 2D canvases ("layers"); a shader then
// lays each one onto the paper as pigment: wobbling edges, wet bleeds, pooled and
// granulating density, backruns, and transmittance (glazing) instead of alpha blending.
const W = 1920, H = 1080;

/* ---------- maths ---------- */
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const TAU = Math.PI * 2;
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const gauss = r => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(TAU * r());
// keyframes: kf(t, [[t0,v0],[t1,v1],...]) with smooth easing
function kf(t, k) { if (t <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (t < k[i][0]) return lerp(k[i - 1][1], k[i][1], ss(k[i - 1][0], k[i][0], t)); return k[k.length - 1][1]; }

/* ---------- tileable noise: R,G fbm  B billow  A paper tooth ---------- */
function noiseData(N) {
  const out = new Float32Array(N * N * 4), r = rng(7);
  const perlin = P => {
    const g = Array.from({ length: P * P }, () => { const a = r() * TAU; return [Math.cos(a), Math.sin(a)]; });
    return (x, y) => {
      const X = Math.floor(x), Y = Math.floor(y), fx = x - X, fy = y - Y;
      const d = (i, j) => { const q = g[((Y + j) % P) * P + (X + i) % P]; return q[0] * (fx - i) + q[1] * (fy - j); };
      const u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
      return lerp(lerp(d(0, 0), d(1, 0), u), lerp(d(0, 1), d(1, 1), u), v);
    };
  };
  const chan = (c, P0, oct, gain, billow) => {
    const o = []; for (let i = 0; i < oct; i++) o.push([perlin(P0 << i), P0 << i, gain ** i]);
    let lo = 9, hi = -9;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      let v = 0; for (const [f, P, a] of o) { const q = f(x / N * P, y / N * P); v += a * (billow ? Math.abs(q) : q); }
      out[(y * N + x) * 4 + c] = v; lo = Math.min(lo, v); hi = Math.max(hi, v);
    }
    for (let i = c; i < out.length; i += 4) out[i] = (out[i] - lo) / (hi - lo);
  };
  chan(0, 4, 6, .52); chan(1, 4, 6, .52); chan(2, 6, 5, .5, true); chan(3, 48, 3, .75);
  return out;
}

/* ---------- WebGL ---------- */
const VS = `#version 300 es
in vec2 p; void main(){ gl_Position=vec4(p,0,1); }`;
const PAINT = `#version 300 es
precision highp float; out vec4 o; const mat2 TOOTH=mat2(.766,.643,-.643,.766);
uniform sampler2D uTex,uDst,uNoise; uniform vec2 uOff,uSize,uAnchor,uBoil; uniform vec3 uRev; // reveal amount, centre
uniform float uScale,uWob,uBleed,uEdge,uGran,uPool,uOpaque,uAlpha,uDry,uRun,uRevDir,uRag;
void main(){
  vec2 sp=vec2(gl_FragCoord.x,${H}.-gl_FragCoord.y);
  vec4 dst=texelFetch(uDst,ivec2(gl_FragCoord.xy),0);
  vec2 lp=(sp-uOff)/uScale, np=lp+uAnchor;
  const mat2 R1=mat2(.829,.559,-.559,.829),R2=mat2(.914,-.407,.407,.914),R3=mat2(.485,.875,-.875,.485); // turn the lattices so no grid shows
  vec4 nA=texture(uNoise,R1*(np+uBoil)/980.), nB=texture(uNoise,R2*(np+uBoil)/300.+.37), nC=texture(uNoise,R2*np/1500.+.71), nD=texture(uNoise,R3*np/640.+.13);
  float paper=texture(uNoise,TOOTH*sp/620.).a;
  vec2 d=(nA.rg-.5)*uWob*2.2+(nB.gr-.5)*uWob;
  vec2 uv=(lp+d)/uSize;
  float wet=smoothstep(.42,.68,nC.r)*uBleed;
  vec4 s=textureLod(uTex,uv,wet*5.);
  vec4 b=textureLod(uTex,uv+(nB.rg-.5)*uWob/uSize,3.6);
  float a=clamp(s.a+(paper-.5)*uDry*4.*s.a*(1.-s.a)*2.,0.,1.);
  vec3 col=clamp(s.rgb/max(s.a,.004),.015,1.);
  // darker rim where pigment is carried to the edge of a wash
  float rim=clamp(length(s-b)*1.5,0.,1.)*(1.-.75*min(wet,1.));
  // backruns: asymmetric contour, dark on one side and lifted on the other
  float x=nD.r*.7+nC.b*.3-.47; float run=smoothstep(0.,.012,x)*smoothstep(.11,.012,x)-.6*smoothstep(-.10,-.0,x)*step(x,0.);
  float D=1.+uPool*(nC.g+nD.g-1.)*2.6+uGran*(paper-.5)*2.2+uEdge*rim+uRun*run;
  if(uRev.x<.999){
    vec2 q=(sp-uRev.yz)/${W}.; float f0=uRevDir>9.?length(q):dot(sp/vec2(${W}.,${H}.),vec2(cos(uRevDir),sin(uRevDir)));
    float f=uRev.x*1.7-f0-((nA.r-.5)*.55+nD.b*.18)*uRag-.12+ (1.-step(.0001,uRev.x))*-9.;
    a*=smoothstep(0.,.05,f); D+=.9*smoothstep(.13,.03,f)*uEdge;
  }
  a*=uAlpha; D=max(D,.12); D=mix(.46+D*.4,D,smoothstep(.2,.95,D)); // washes thin out but never vanish
  vec3 T=pow(col,vec3(D));
  vec3 base=mix(dst.rgb,vec3(1.),a*uOpaque);
  o=vec4(base*mix(vec3(1.),T,a),1.);
}`;
const FINAL = `#version 300 es
precision highp float; out vec4 o; const mat2 TOOTH=mat2(.766,.643,-.643,.766);
uniform sampler2D uA,uB,uNoise; uniform float uMix,uMode,uFrame,uRaw; uniform vec3 uSeeds[14];
void main(){
  ivec2 ip=ivec2(gl_FragCoord.xy); vec2 sp=vec2(gl_FragCoord.x,${H}.-gl_FragCoord.y);
  vec3 A=texelFetch(uA,ip,0).rgb; vec3 c=A;
  vec4 n=texture(uNoise,sp/1100.), m=texture(uNoise,sp.yx/330.+.21); float paper=texture(uNoise,TOOTH*sp/620.).a;
  if(uMode>.5){
    vec3 B=texelFetch(uB,ip,0).rgb; float f;
    float org=(n.r-.5)*.62+(m.g-.5)*.16+(paper-.5)*.03;
    if(uMode<1.5) f=uMix*1.75-(sp.x/${W}.*.75+sp.y/${H}.*.25)-.38+org;             // brush-wet sweep
    else { f=-1.; for(int i=0;i<14;i++){ vec3 s=uSeeds[i]; float r=max(0.,uMix-s.z)*1.15; f=max(f,r-length((sp-s.xy)/${W}.)*1.0+(r>0.?org*min(r*2.2,.55):-9.)); } }
    float k=smoothstep(0.,.07,f);
    float halo=smoothstep(-.10,.0,f)*(1.-smoothstep(.0,.10,f));
    float rim=smoothstep(.0,.03,f)*(1.-smoothstep(.03,.12,f));
    c=mix(A,B,k); c=mix(c,vec3(1.),halo*.5); c=pow(max(c,.01),vec3(1.+rim*.75));
  }
  if(uRaw>.5){ o=vec4(c,1.); return; }
  // unpainted ragged margin, as left by masking tape
  vec2 e=min(sp,vec2(${W}.,${H}.)-sp); float em=min(e.x,e.y)+(m.r-.5)*26.+(n.g-.5)*22.+(paper-.5)*9.;
  float in_=smoothstep(30.,35.,em); c=mix(vec3(1.),pow(max(c,.01),vec3(1.+.45*smoothstep(52.,34.,em))),mix(1.,in_,uFrame));
  // cold-press paper, lit from the upper left
  float p2=texture(uNoise,TOOTH*(sp+vec2(1.6,1.6))/620.).a; float lit=(paper-p2)*.32;
  vec3 pap=vec3(.988,.968,.925)*(1.+lit+(n.b-.4)*.02);
  o=vec4(c*pap,1.);
}`;

class Painter {
  constructor(cv) {
    const g = this.g = cv.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false, alpha: false });
    const prog = fs => {
      const p = g.createProgram();
      for (const [t, s] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, fs]]) { const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(h)); g.attachShader(p, h); }
      g.bindAttribLocation(p, 0, 'p'); g.linkProgram(p); const u = {};
      for (let i = 0; i < g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i++) { const n = g.getActiveUniform(p, i).name.replace('[0]', ''); u[n] = g.getUniformLocation(p, n); }
      return { p, u };
    };
    this.paintP = prog(PAINT); this.finalP = prog(FINAL);
    const vb = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, vb); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    this.noise = g.createTexture(); g.bindTexture(g.TEXTURE_2D, this.noise);
    g.texImage2D(g.TEXTURE_2D, 0, g.RGBA16F, 512, 512, 0, g.RGBA, g.FLOAT, noiseData(512));
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR);
    this.fbo = [0, 1, 2, 3, 4, 5].map(() => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texStorage2D(g.TEXTURE_2D, 1, g.RGBA8, W, H); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.NEAREST); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.NEAREST); const f = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); return { t, f }; });
    g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.viewport(0, 0, W, H);
    this.pool = []; this.used = 0;
  }
  tex(cv, t) { const g = this.g; if (!t) { t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); for (const w of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, w, g.CLAMP_TO_EDGE); } g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, g.RGBA, g.UNSIGNED_BYTE, cv); g.generateMipmap(g.TEXTURE_2D); return t; }
  bind(i, t) { const g = this.g; g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); }
  begin(slot) { const g = this.g; this.cur = slot * 2; g.bindFramebuffer(g.FRAMEBUFFER, this.fbo[this.cur].f); g.clearColor(1, 1, 1, 1); g.clear(g.COLOR_BUFFER_BIT); }
  // lay one painted layer onto the current sheet
  lay(L, o = {}) {
    const g = this.g, { p, u } = this.paintP, q = { x: 0, y: 0, scale: 1, wob: 5, bleed: .6, edge: .8, gran: .28, pool: .5, opaque: 0, alpha: 1, dry: .6, run: .16, reveal: 1, cx: W / 2, cy: H / 2, dir: 10, ax: 0, ay: 0, boil: 0, rag: 1, ...L.opt, ...o };
    if (q.alpha <= 0 || q.reveal <= 0) return;
    const src = this.cur, dst = src ^ 1;
    g.useProgram(p); g.bindFramebuffer(g.FRAMEBUFFER, this.fbo[dst].f);
    this.bind(0, L.t); this.bind(1, this.fbo[src].t); this.bind(2, this.noise);
    g.uniform1i(u.uTex, 0); g.uniform1i(u.uDst, 1); g.uniform1i(u.uNoise, 2);
    g.uniform2f(u.uOff, q.x, q.y); g.uniform2f(u.uSize, L.w, L.h); g.uniform2f(u.uAnchor, q.ax + (L.seed || 0) * 197, q.ay + (L.seed || 0) * 91);
    g.uniform2f(u.uBoil, q.boil * 61, q.boil * 37); g.uniform3f(u.uRev, q.reveal, q.cx, q.cy);
    for (const [k, n] of [['scale', 'uScale'], ['wob', 'uWob'], ['bleed', 'uBleed'], ['edge', 'uEdge'], ['gran', 'uGran'], ['pool', 'uPool'], ['opaque', 'uOpaque'], ['alpha', 'uAlpha'], ['dry', 'uDry'], ['run', 'uRun'], ['dir', 'uRevDir'], ['rag', 'uRag']]) g.uniform1f(u[n], q[k]);
    g.drawArrays(g.TRIANGLES, 0, 3); this.cur = dst;
  }
  // paint a full-frame layer that changes every frame
  live(draw, o = {}) {
    const i = this.used++; let L = this.pool[i];
    if (!L) { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; L = this.pool[i] = { cv, c: cv.getContext('2d'), w: W, h: H, seed: i }; }
    L.c.setTransform(1, 0, 0, 1, 0, 0); L.c.clearRect(0, 0, W, H); L.c.globalAlpha = 1; L.c.globalCompositeOperation = 'source-over';
    draw(L.c); L.t = this.tex(L.cv, L.t); this.lay(L, o);
  }
  // dissolve two sheets into a third and keep painting on it
  blend(a, b, mix, seeds) { this.end(a, b, mix, 2, seeds, 0, this.fbo[4].f); this.cur = 4; }
  end(a, b, mix, mode, seeds, frame = 1, target = null) {
    const g = this.g, { p, u } = this.finalP; g.useProgram(p); g.bindFramebuffer(g.FRAMEBUFFER, target);
    this.bind(0, this.fbo[a].t); this.bind(1, this.fbo[b].t); this.bind(2, this.noise);
    g.uniform1i(u.uA, 0); g.uniform1i(u.uB, 1); g.uniform1i(u.uNoise, 2);
    g.uniform1f(u.uMix, mix); g.uniform1f(u.uMode, mode); g.uniform1f(u.uRaw, target ? 1 : 0); g.uniform1f(u.uFrame, frame);
    const s = new Float32Array(42).fill(9); (seeds || []).slice(0, 14).forEach((q, i) => s.set(q, i * 3)); g.uniform3fv(u.uSeeds, s);
    g.drawArrays(g.TRIANGLES, 0, 3); if (!target) this.used = 0;
  }
  // a painting made once and reused
  still(w, h, draw, opt = {}, seed = 0) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); return { t: this.tex(cv), w, h, opt, seed }; }
}

/* ---------- brushes ---------- */
function rgba(h, a = 1) { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; }
function mixc(a, b, k) { const p = parseInt(a.slice(1), 16), q = parseInt(b.slice(1), 16), f = s => Math.round(lerp(p >> s & 255, q >> s & 255, k)); return '#' + ((1 << 24) + (f(16) << 16) + (f(8) << 8) + f(0)).toString(16).slice(1); }
// smooth path through points (Catmull-Rom)
function path(c, P, closed = true, begin = true) {
  const n = P.length, at = i => closed ? P[(i + n) % n] : P[clamp(i, 0, n - 1)];
  if (begin) { c.beginPath(); c.moveTo(P[0][0], P[0][1]); }
  for (let i = 0; i < (closed ? n : n - 1); i++) { const a = at(i - 1), b = at(i), d = at(i + 1), e = at(i + 2); c.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, d[0], d[1]); }
  if (closed) c.closePath();
}
function shape(c, P, fill, ink, lw = 1.6) { path(c, P); if (fill) { c.fillStyle = fill; c.fill(); } if (ink) { c.strokeStyle = ink; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(); } }
// tapered brush stroke; w may be a function of 0..1 or [start,end]
function brush(c, P, w, fill, ink, lw = 1.6) {
  const f = typeof w === 'function' ? w : k => lerp(w[0], w[1], k), L = [], R = [], n = P.length;
  for (let i = 0; i < n; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, r = f(i / (n - 1)) / 2; L.push([P[i][0] + nx * r, P[i][1] + ny * r]); R.unshift([P[i][0] - nx * r, P[i][1] - ny * r]); }
  shape(c, L.concat(R), fill, ink, lw);
}
function line(c, P, col, lw) { path(c, P, false); c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); }
function oval(c, x, y, rx, ry, fill, rot = 0, ink, lw = 1.6) { c.beginPath(); c.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } if (ink) { c.strokeStyle = ink; c.lineWidth = lw; c.stroke(); } }
function deform(P, r, depth, v) { for (let d = 0; d < depth; d++) { const Q = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); Q.push(a, [(a[0] + b[0]) / 2 + gauss(r) * l * v, (a[1] + b[1]) / 2 + gauss(r) * l * v]); } P = Q; v *= .8; } return P; }
function poly(c, P) { c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); }
// a wash built from many thin, irregular glazes
function wash(c, r, x, y, rx, ry, col, { n = 12, a = .1, v = .3, sides = 9 } = {}) {
  const b = deform(Array.from({ length: sides }, (_, i) => [x + Math.cos(i / sides * TAU) * rx, y + Math.sin(i / sides * TAU) * ry]), r, 2, v);
  c.fillStyle = rgba(col, a); for (let i = 0; i < n; i++) { poly(c, deform(b, r, 3, v * .8)); c.fill(); }
}
function spatter(c, r, x, y, sp, n, cols, max = 6, a = .7) { for (let i = 0; i < n; i++) { const d = Math.abs(gauss(r)) * sp, t = r() * TAU, q = max * r() ** 3 + 1; oval(c, x + Math.cos(t) * d, y + Math.sin(t) * d, q, q * (.7 + r() * .4), rgba(cols[Math.floor(r() * cols.length)], a * (.4 + r() * .6)), t); } }
