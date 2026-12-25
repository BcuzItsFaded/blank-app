// Rendering core: toon + halftone materials, ink hulls, projected shadows, bendable tubes, print-style post pass.
import * as THREE from 'three';
export const W = 1080, H = 1920;
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const eo = x => 1 - Math.pow(1 - clamp(x), 3);            // ease out
export const ei = x => Math.pow(clamp(x), 3);                      // ease in
export const back = x => { x = clamp(x); const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
export const hash = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
export const rnd = (n, a, b) => a + hash(n) * (b - a);
export const wob = (t, s = 0) => Math.sin(t * 1.7 + s) * .5 + Math.sin(t * 2.9 + s * 2.3) * .3 + Math.sin(t * 5.3 + s * 4.1) * .2;

// shared lighting; every material points at these same uniform objects
export const L = {
  uKey: { value: V(-.5, .7, .6).normalize() }, uRimDir: { value: V(.8, .25, -.5).normalize() },
  uRim: { value: new THREE.Color('#ff3ea5') }, uKeyCol: { value: new THREE.Color(1, 1, 1) },
  uShadeTint: { value: new THREE.Color(.40, .30, .66) }, uFog: { value: new THREE.Color('#5a2a9c') },
  uFogLow: { value: new THREE.Color('#ff4f8b') }, uFogR: { value: new THREE.Vector2(16, 95) },
  uDot: { value: 11 }, uBoil: { value: 0 }, uTime: { value: 0 }, uPx: { value: new THREE.Vector2(W, H) },
  uShY: { value: 0 }, uShRect: { value: new THREE.Vector4(-1e3, -1e3, 1e3, 1e3) }, uLamp: { value: new THREE.Vector4(0, 0, 0, 0) },
};
const NOISE = `
float h1(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float dots(vec2 fc,float cell,float ang){float c=cos(ang),s=sin(ang);vec2 q=fract(mat2(c,s,-s,c)*fc/cell)-.5;return length(q);}
`;
const VERT = `
out vec3 vN,vW,vP;out vec2 vUv;out vec3 vI;uniform float uWob,uBoil;
${NOISE}
void main(){vec3 p=position;vec3 n=normal;
 if(uWob>0.)p+=n*(n3(position*2.6+uBoil*3.1)-.4)*uWob;
 mat4 m=modelMatrix;vI=vec3(.5);
 #ifdef USE_INSTANCING
  m=m*instanceMatrix;vI=vec3(h1(instanceMatrix[3].xyz+.37),h1(instanceMatrix[3].zxy+1.7),h1(instanceMatrix[3].yzx+5.1));
 #endif
 vec4 w=m*vec4(p,1.);vW=w.xyz;vP=position;vUv=uv;vN=normalize(mat3(m)*n);
 #ifdef USE_INSTANCING
  vP=position*vec3(length(m[0].xyz),length(m[1].xyz),length(m[2].xyz));vN=n;
 #endif
 gl_Position=projectionMatrix*viewMatrix*w;}`;
const FRAG = `
precision highp float;precision highp int;
layout(location=0) out vec4 oC;layout(location=1) out vec4 oN;
in vec3 vN,vW,vP,vI;in vec2 vUv;
uniform vec3 uBase,uKey,uRimDir,uRim,uKeyCol,uShadeTint,uFog,uFogLow,uB2;uniform vec2 uFogR;uniform vec4 uLamp;
uniform float uDot,uGlow,uTime,uBoil,uSpec,uStars,uEdge,uOp,uFogAmt,uRimAmt;uniform sampler2D uMap;uniform vec4 uStripe;uniform vec3 uStarC;
${NOISE}
void main(){
 vec3 n=normalize(vN);vec3 v=normalize(cameraPosition-vW);if(dot(n,v)<0.&&uGlow<.01)n=n;
 vec3 b=uBase;float glow=uGlow;float unl=0.;
 #ifdef MAP
  vec4 tx=texture(uMap,vUv);if(tx.a<uOp)discard;b=tx.rgb;glow*=tx.a;
 #endif
 #ifdef FACE
  vec2 fu=vec2(vP.x/2.2+.5,vP.y/2.5+.5);if(vP.z>0.){vec4 tx=texture(uMap,fu);b=mix(b,tx.rgb/max(tx.a,.001),tx.a);}
 #endif
 #ifdef GFACE
  vec2 fu=vec2(vP.x/2.2+.5,vP.y/2.5+.5);vec4 tx=texture(uMap,fu);if(vP.z<0.||tx.a<.5)discard;b=tx.rgb;unl=1.;
 #endif
 #ifdef FLOOR
  vec4 tx=texture(uMap,vW.xz*.085);if(n.y>.5)b=tx.rgb;else{vec2 q=vec2(vW.x+vW.z,vW.y);vec2 br=q*vec2(1.6,3.2);br.x+=.5*mod(floor(br.y),2.);vec2 f=fract(br);b*=mix(.62,1.,step(.07,f.x)*step(.12,f.y))*(.85+.3*h2(floor(br)));}
 #endif
 #ifdef STRIPE
  float sv=step(uStripe.x,vUv.y)*step(vUv.y,uStripe.y)+step(uStripe.z,vUv.y)*step(vUv.y,uStripe.w);b=mix(b,uB2,min(sv,1.));
 #endif
 #ifdef WIN
  // building facades: lit windows, varied per building
  b=mix(uBase,uB2,vI.x);b*=.75+.5*vI.y;
  if(abs(n.y)<.5){vec2 q=abs(n.x)>.5?vP.zy:vP.xy;vec2 sz=mix(vec2(1.5,2.1),vec2(2.4,1.7),step(.5,vI.z));vec2 c=floor(q/sz),f=fract(q/sz);
   float r=h2(c+floor(vI.xy*91.));float in_=step(.2,f.x)*step(f.x,.8)*step(.22,f.y)*step(f.y,.8);
   float far=smoothstep(60.,120.,length(cameraPosition-vW));
   float on=step(.62,r);vec3 wc=r>.93?vec3(.35,1.,.95):r>.84?vec3(1.,.42,.72):vec3(1.,.82,.36);
   float mull=1.-step(.47,f.x)*step(f.x,.53);
   b=mix(b,mix(b*.55,wc*(.7+.3*step(f.y,.55)),on*mull),in_);glow=max(glow,in_*on*mull*.42);unl=in_*on;}
 #endif
 float d=dot(n,uKey);
 #ifdef WIN
  d=n.y>.5?.1:dot(n,normalize(uKey*vec3(1.,.2,1.)))*.8;
 #endif
 // ink-dot falloff between light and shadow
 float r=clamp((.42-d)/.62,0.,1.)*.78;float hd=dots(gl_FragCoord.xy,uDot,.785);
 float sh=1.-smoothstep(r-.05,r+.05,hd);if(r<.02)sh=0.;
 vec3 lit=b*uKeyCol;vec3 sha=b*uShadeTint;
 vec2 hc=gl_FragCoord.xy;float hatch=step(.80,fract((hc.x*.8+hc.y)/(uDot*1.35)))*step(d,-.35);sha*=1.-.35*hatch;
 vec3 c=mix(lit,sha,sh);
 // practical lamp
 if(uLamp.w>0.){vec3 lv=uLamp.xyz-vW;float ld=length(lv);float lk=uLamp.w*max(dot(n,lv/ld)*.7+.3,0.)/(1.+ld*ld*.35);
  float lm=1.-smoothstep(lk*.9-.06,lk*.9+.06,hd);c=mix(c,b*vec3(1.25,1.02,.62)+vec3(.08,.05,0.),clamp(lm,0.,1.)*.85);}
 float sp=dot(n,normalize(uKey+v));c+=uSpec*step(.955,sp)*vec3(.75);
 float fr=1.-max(dot(n,v),0.);float rim=step(.60-.18*max(dot(n,uRimDir),0.),fr)*step(.12,dot(n,uRimDir))*uRimAmt;
 c=mix(c,uRim,rim);glow=max(glow,rim*.22);
 c=mix(c,b,unl);
 #ifdef GLOOM
  float gd=clamp(d*.75+.15,0.,1.);float gm=1.-smoothstep(gd*.62-.05,gd*.62+.05,hd);
  c=mix(uBase,uB2,gm*step(.05,gd));c=mix(c,uRim,rim);
  if(uLamp.w>0.){vec3 lv=uLamp.xyz-vW;float ld=length(lv);float lk=.42*uLamp.w*max(dot(n,lv/ld)*.7+.3,0.)/(1.+ld*ld*.25);c=mix(c,vec3(1.,.72,.38),(1.-smoothstep(lk*.8-.05,lk*.8+.05,hd))*.8);}
  if(uStars>0.){vec2 sp2=gl_FragCoord.xy/uDot;float dd=length(vW-uStarC)+n3(vW*2.)*1.1;float k=step(dd,uStars);
   float ed=step(uStars-.22,dd)*k;float neb=n3(vec3(sp2*.035,uTime*.15));float nb2=n3(vec3(sp2*.06+9.,uTime*.1));
   vec3 sky=mix(vec3(.07,.05,.30),vec3(.42,.10,.62),step(.45,neb+hd*.25-.08));sky=mix(sky,vec3(.06,.50,.78),step(.60,nb2+hd*.2-.06));
   vec2 gc=floor(sp2/5.),gf=fract(sp2/5.)-.5;float hs=h2(gc);vec2 of=(vec2(h2(gc+3.),h2(gc+7.))-.5)*.5;vec2 q=abs(gf-of);
   float tw=.6+.4*sin(uTime*5.+hs*40.);float star=step(q.x*q.y*60.+max(q.x,q.y)*1.6,.42*tw*step(.52,hs)*(.5+hs));
   sky=mix(sky,hs>.8?vec3(1.,.9,.5):vec3(1.),star);c=mix(c,sky,k*(1.-rim*.6));c=mix(c,vec3(1.,.9,.55),ed);glow=max(glow,max(star*k*.75,ed*.45));}
 #endif
 #ifdef SKY
 #endif
 float fd=length(cameraPosition-vW);float fg=smoothstep(uFogR.x,uFogR.y,fd)*uFogAmt;float low=smoothstep(-6.,-46.,vW.y)*uFogAmt;
 fg=floor(fg*7.+hd*1.2)/7.;fg=clamp(fg,0.,.9);
 c=mix(c,uFog,fg*(1.-glow*.6));low=clamp(floor(low*6.+hd)/6.,0.,1.);c=mix(c,uFogLow,low*.85);
 oC=vec4(c,clamp(glow,0.,1.));oN=vec4(n*.5+.5,uEdge*(1.-fg));}`;
const HULLV = `
uniform float uWidth,uBoil,uWob;uniform vec2 uPx;uniform float uDot;
${NOISE}
void main(){vec3 p=position;if(uWob>0.)p+=normal*(n3(position*2.6+uBoil*3.1)-.4)*uWob;
 mat4 m=modelMatrix;
 #ifdef USE_INSTANCING
  m=m*instanceMatrix;
 #endif
 vec4 c=projectionMatrix*viewMatrix*m*vec4(p,1.);vec3 wn=normalize(mat3(m)*normal);vec4 cn=projectionMatrix*viewMatrix*vec4(wn,0.);
 vec2 d=normalize(cn.xy*uPx+1e-5);float w=uWidth*(.55+.95*n3(position*7.+uBoil*1.7));w*=clamp(7./c.w,.35,1.7)*uDot/11.;
 c.xy+=d*w*2./uPx*c.w;gl_Position=c;}`;
const HULLF = `precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oN;uniform vec3 uInk;uniform float uInkGlow;void main(){oC=vec4(uInk,uInkGlow);oN=vec4(.5,.5,.5,0.);}`;
const SHV = `uniform vec3 uKey;uniform float uShY;out vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);float k=max(w.y-uShY,0.)/max(uKey.y,.25);w.xz-=uKey.xz*k*.9;w.y=uShY+.012;vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const SHF = `precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oN;in vec3 vW;uniform vec4 uShRect;uniform float uDot;
void main(){if(vW.x<uShRect.x||vW.z<uShRect.y||vW.x>uShRect.z||vW.z>uShRect.w)discard;vec2 q=fract(mat2(.7,.7,-.7,.7)*gl_FragCoord.xy/uDot)-.5;if(length(q)>.60)discard;oC=vec4(.055,.03,.15,0.);oN=vec4(.5,1.,.5,0.);}`;

const blank = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); blank.needsUpdate = true;
export function toon(color, o = {}) {
  const d = {}; (o.defs || []).forEach(k => d[k] = 1);
  return new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader: FRAG, defines: d, side: o.side ?? THREE.FrontSide,
    uniforms: { ...L, uBase: { value: new THREE.Color(color) }, uB2: { value: new THREE.Color(o.b2 || '#ffffff') }, uGlow: { value: o.glow || 0 }, uSpec: { value: o.spec || 0 },
      uMap: { value: o.map || blank }, uStripe: { value: new THREE.Vector4(...(o.stripe || [2, 2, 2, 2])) }, uWob: { value: o.wob || 0 }, uStars: { value: 0 }, uStarC: { value: V(0, 0, 0) },
      uEdge: { value: o.edge ?? 1 }, uOp: { value: o.cut ?? .5 }, uFogAmt: { value: o.fog ?? 1 }, uRimAmt: { value: o.rim ?? 1 }, ...(o.rimCol ? { uRim: { value: new THREE.Color(o.rimCol) } } : {}) },
  });
}
export const hull = (w = 5, ink = '#120826', wobv = 0, glow = 0) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: HULLV, fragmentShader: HULLF, side: THREE.BackSide,
  uniforms: { ...L, uWidth: { value: w }, uInk: { value: new THREE.Color(ink) }, uWob: { value: wobv }, uInkGlow: { value: glow } } });
export const shadowMat = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: SHV, fragmentShader: SHF, uniforms: L, side: THREE.DoubleSide });

// mesh + ink hull + projected shadow as one object
export function part(geo, mat, o = {}) {
  const m = new THREE.Mesh(geo, mat); m.frustumCulled = false;
  if (o.ow !== 0) { const h = new THREE.Mesh(geo, o.hull || hull(o.ow || 5, o.ink)); h.frustumCulled = false; m.add(h); }
  if (o.shadow !== false) { const s = new THREE.Mesh(geo, shadowMat); s.frustumCulled = false; m.add(s); }
  return m;
}
// a limb that is re-lofted every drawing: bends, squashes and stretches like a drawn line
const _t = V(), _n = V(), _b = V(), _p = V(), _r = V();
export class Tube {
  constructor(rings = 18, seg = 14) {
    this.R = rings; this.S = seg; const n = rings * (seg + 1);
    this.pos = new Float32Array(n * 3); this.nor = new Float32Array(n * 3); const uv = new Float32Array(n * 2), idx = [];
    for (let i = 0; i < rings; i++) for (let j = 0; j <= seg; j++) { uv[(i * (seg + 1) + j) * 2] = j / seg; uv[(i * (seg + 1) + j) * 2 + 1] = i / (rings - 1); }
    for (let i = 0; i < rings - 1; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + seg + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = this.geo = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(this.nor, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
  }
  // pts: Vector3[]; rad: number[]; o.ref keeps an elliptical section aligned, o.flat = [across, depth]; caps are rounded unless o.sharp
  set(pts, rad, o = {}) {
    const { R, S, pos, nor } = this, c = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), cap = o.cap ?? 3, P = [], A = [];
    const m = pts.length - 1, rr = u => { const x = u * m, i = Math.min(Math.floor(x), m - 1), f = x - i, k = f * f * (3 - 2 * f); return lerp(rad[i], rad[i + 1], k); };
    const inner = R - 2 * cap;
    for (let i = 0; i < R; i++) {
      let u, k = 1, off = 0;
      if (i < cap) { const a = i / cap * Math.PI / 2; u = 0; k = Math.max(Math.sin(a), .001); off = -Math.cos(a); }
      else if (i >= R - cap) { const a = (R - 1 - i) / cap * Math.PI / 2; u = 1; k = Math.max(Math.sin(a), .001); off = Math.cos(a); }
      else u = (i - cap) / (inner - 1);
      const r = rr(u), p = c.getPoint(u), t = c.getTangent(u); p.addScaledVector(t, off * r * (o.capk ?? 1)); P.push(p); A.push([r * k, t, off, k]);
    }
    _r.copy(o.ref || (Math.abs(A[0][1].x) > .8 ? V(0, 0, 1) : V(1, 0, 0))); const fx = o.flat ? o.flat[0] : 1, fz = o.flat ? o.flat[1] : 1;
    for (let i = 0; i < R; i++) {
      const [r, t, off, k] = A[i]; _n.copy(_r).addScaledVector(t, -_r.dot(t)).normalize(); if (!o.ref) _r.copy(_n); _b.crossVectors(t, _n);
      const i0 = Math.max(i - 1, 0), i1 = Math.min(i + 1, R - 1), ds = P[i1].distanceTo(P[i0]) || 1e-4, sl = off ? 0 : (A[i1][0] - A[i0][0]) / ds;
      for (let j = 0; j <= S; j++) {
        const a = j / S * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), q = (i * (S + 1) + j) * 3;
        _p.copy(P[i]).addScaledVector(_n, ca * r * fx).addScaledVector(_b, sa * r * fz); pos[q] = _p.x; pos[q + 1] = _p.y; pos[q + 2] = _p.z;
        _t.set(0, 0, 0).addScaledVector(_n, ca / fx * k).addScaledVector(_b, sa / fz * k).addScaledVector(t, off - clamp(sl, -1.5, 1.5) * k).normalize(); nor[q] = _t.x; nor[q + 1] = _t.y; nor[q + 2] = _t.z;
      }
    }
    this.geo.attributes.position.needsUpdate = this.geo.attributes.normal.needsUpdate = true; return this;
  }
}
// two-bone reach with a little cartoon stretch
export function ik(a, tgt, l1, l2, pole, max = 1.18) {
  const d = tgt.clone().sub(a), len = Math.max(d.length(), .001), full = l1 + l2; let s = 1, end = tgt.clone();
  if (len > full * .995) { s = Math.min(len / (full * .995), max); if (len > full * s) end = a.clone().addScaledVector(d, full * s * .995 / len); }
  l1 *= s; l2 *= s; const D = Math.max(Math.min(end.distanceTo(a), (l1 + l2) * .9999), Math.abs(l1 - l2) + .001); const dir = end.clone().sub(a).normalize();
  const x = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(l1 * l1 - x * x, 0)); const pv = pole.clone().addScaledVector(dir, -pole.dot(dir)).normalize();
  return { mid: a.clone().addScaledVector(dir, x).addScaledVector(pv, h), end };
}
export function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw && draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; t.colorSpace = THREE.NoColorSpace; if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; else t.generateMipmaps = true; t.g = g; return t;
}

// ---------- print pass ----------
const QV = `out vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const quad = (frag, u) => { const s = new THREE.Scene(); const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: QV, fragmentShader: 'precision highp float;in vec2 uv0;out vec4 o;' + NOISE + frag, uniforms: u, depthTest: false, depthWrite: false }); const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; s.add(q); return { s, u }; };
const ocam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
export const FX = { ca: 1, dof: 0, focus: 5, impact: 0, inkCol: new THREE.Color('#120826'), a: new THREE.Color('#fff'), b: new THREE.Color('#e01050'), sat: 1, bloom: 1, dark: 0, zoom: 0 };
export class Pipe {
  constructor(renderer, w, h, samples = 4) {
    this.r = renderer; this.w = w; this.h = h;
    this.rt = new THREE.WebGLRenderTarget(w, h, { count: 2, samples, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); this.rt.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType);
    const bw = w >> 2, bh = h >> 2; this.b1 = new THREE.WebGLRenderTarget(bw, bh); this.b2 = new THREE.WebGLRenderTarget(bw, bh);
    this.blur = quad(`uniform sampler2D t;uniform vec2 d;uniform float first;void main(){vec4 s=vec4(0.);float w=0.;for(int i=-8;i<=8;i++){float k=exp(-float(i*i)/26.);vec4 c=texture(t,uv0+d*float(i));s+=(first>.5?vec4(c.rgb*c.a,c.a):c)*k;w+=k;}o=s/w;}`, { t: { value: null }, d: { value: new THREE.Vector2() }, first: { value: 1 } });
    this.post = quad(`uniform sampler2D tC,tN,tD,tB;uniform vec2 px;uniform float ca,dof,focus,impact,sat,bloom,dark,zoom,uBoil,near,far,cell;uniform vec3 ink,ia,ib;
float lz(vec2 u){float z=texture(tD,u).r*2.-1.;return 2.*near*far/(far+near-z*(far-near));}
vec3 col(vec2 u){vec4 c=texture(tC,u);return c.rgb;}
void main(){vec2 p=1./px;float sc=cell/11.;vec2 u=uv0;
 u+=(vec2(n3(vec3(uv0*px*.022/sc,uBoil*7.)),n3(vec3(uv0*px*.022/sc+40.,uBoil*7.)))-.5)*p*3.2*sc;
 vec2 c0=uv0-.5;float d=lz(u);float blur=dof*clamp(abs(d-focus)/focus-.25,0.,1.6);
 vec2 off=(c0*vec2(7.)*ca+vec2(1.6,.7)*ca+vec2(5.5,1.5)*blur)*p*sc;
 vec3 c;
 if(zoom>0.){c=vec3(0.);for(int i=0;i<7;i++){float k=1.-zoom*float(i)/7.;vec2 q=.5+(u-.5)*k;c+=vec3(col(q+off).r,col(q).g,col(q-off).b);}c/=7.;}
 else c=vec3(col(u+off).r,col(u).g,col(u-off).b);
 // out-of-focus areas split like misaligned plates instead of blurring
 if(blur>.05){vec3 e=vec3(col(u+off*2.2).r,col(u+off.yx*1.2).g,col(u-off*2.2).b);c=mix(c,e,.5);}
 // drawn edges from depth + normals
 vec2 e=p*1.7*sc;vec4 n0=texture(tN,u);float ed=0.;
 vec4 a1=texture(tN,u+vec2(e.x,0.)),a2=texture(tN,u-vec2(e.x,0.)),a3=texture(tN,u+vec2(0.,e.y)),a4=texture(tN,u-vec2(0.,e.y));
 float nd=length(a1.xyz-a2.xyz)+length(a3.xyz-a4.xyz);float mk=min(min(n0.a,min(a1.a,a2.a)),min(a3.a,a4.a));
 float dl=abs(lz(u+vec2(e.x,0.))+lz(u-vec2(e.x,0.))-2.*d)+abs(lz(u+vec2(0.,e.y))+lz(u-vec2(0.,e.y))-2.*d);
 ed=max(smoothstep(.35,.6,nd)*mk,smoothstep(.02,.05,dl/d)*max(n0.a,.0));
 ed*=.75+.5*n3(vec3(uv0*px*.03,uBoil*3.));c=mix(c,ink,clamp(ed,0.,1.)*(1.-.75*clamp(blur,0.,1.)));
 vec4 bl=texture(tB,uv0);c+=bl.rgb*bloom*1.25;
 // print texture: benday dots in the mid-tones, paper tooth, plate noise
 float lum=dot(c,vec3(.3,.59,.11));float hd=dots(uv0*px,cell*.62,.26);
 float md=smoothstep(.03,.16,lum)*(1.-smoothstep(.30,.62,lum));c*=1.-.20*md*(1.-smoothstep(.27,.36,hd));
 float hd2=dots(uv0*px,cell*1.5,1.2);float hl=smoothstep(.55,.95,lum);c=mix(c,c*vec3(1.06,.93,.90),hl*(1.-smoothstep(.16,.24,hd2))*.55);
 float g=h2(floor(uv0*px/(1.4*sc))+uBoil*13.);c*=.955+.09*g;c*=1.-.07*n3(vec3(uv0*px*.012,2.));
 lum=dot(c,vec3(.3,.59,.11));c=mix(vec3(lum),c,sat);c=(c-.5)*1.07+.505;
 float vg=length(c0*vec2(1.05,1.));float vd=dots(uv0*px,cell*1.25,.785);c*=1.-.62*(1.-smoothstep((vg-.42)*1.5-.06,(vg-.42)*1.5+.06,vd))*step(.42,vg);
 c*=1.-dark;
 if(impact>0.){float s=step(impact>1.5?.30:.24,lum+(hd-.3)*.18);c=impact>1.5?mix(ib,ia,s):mix(ink,ia,s);c=mix(c,impact>1.5?ink:ib,clamp(ed,0.,1.));}
 o=vec4(clamp(c,0.,1.),1.);}`, { tC: { value: this.rt.textures[0] }, tN: { value: this.rt.textures[1] }, tD: { value: this.rt.depthTexture }, tB: { value: this.b2.texture }, px: { value: new THREE.Vector2(w, h) }, ca: { value: 1 }, dof: { value: 0 }, focus: { value: 5 }, impact: { value: 0 }, sat: { value: 1 }, bloom: { value: 1 }, dark: { value: 0 }, zoom: { value: 0 }, uBoil: L.uBoil, near: { value: .1 }, far: { value: 400 }, cell: { value: 11 }, ink: { value: FX.inkCol }, ia: { value: FX.a }, ib: { value: FX.b } });
  }
  render(scene, cam, cell, fx = FX) {
    const { r } = this; L.uPx.value.set(this.w, this.h); L.uDot.value = cell; cam.aspect = this.w / this.h; cam.updateProjectionMatrix();
    r.setRenderTarget(this.rt); r.setClearColor(0x1a0b3c, 0); r.clear(); r.render(scene, cam);
    const b = this.blur.u; b.t.value = this.rt.textures[0]; b.first.value = 1; b.d.value.set(1.4 / this.b1.width, 0); r.setRenderTarget(this.b1); r.render(this.blur.s, ocam);
    b.t.value = this.b1.texture; b.first.value = 0; b.d.value.set(0, 1.4 / this.b1.height); r.setRenderTarget(this.b2); r.render(this.blur.s, ocam);
    const u = this.post.u; for (const k of ['ca', 'dof', 'focus', 'impact', 'sat', 'bloom', 'dark', 'zoom']) u[k].value = fx[k]; u.near.value = cam.near; u.far.value = cam.far; u.cell.value = cell;
    r.setRenderTarget(null); r.setViewport(0, 0, this.w, this.h); r.render(this.post.s, ocam);
  }
}
