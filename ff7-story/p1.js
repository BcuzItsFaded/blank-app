import * as THREE from "three";
// PS1 look, vertical: the scene renders at 360x640 with vertex snapping, tiny unfiltered textures, 15 fps animation steps,
// then an ordered-dither posterise pass scales it up nearest-neighbour. Everything is built from boxes, cones and cylinders.
const SPEC = __SPEC__, V = SPEC.v, DUR = SPEC.dur;
const MCM = !!SPEC.mc;
const W = 1080, H = 1920, RW = MCM ? 540 : 270, RH = MCM ? 960 : 480, PI = Math.PI;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
let seed = 21; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const hash = (x, y, s = 0) => { let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
const rt = new THREE.WebGLRenderTarget(RW, RH, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x000000); scene.fog = new THREE.Fog(0x000000, 10, 100);
const camera = new THREE.PerspectiveCamera(58, W / H, .05, 3000);

// ------------------------------------------------------------ textures (painted in code, nearest filtered)
function finish(t) { t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t; }
function ptex(sz, fn) {
  const cv = document.createElement('canvas'); cv.width = cv.height = sz; const ctx = cv.getContext('2d'), img = ctx.createImageData(sz, sz);
  for (let y = 0; y < sz; y++) for (let x = 0; x < sz; x++) { const p = fn(x, y), k = (y * sz + x) * 4; img.data[k] = clamp(p[0], 0, 255); img.data[k + 1] = clamp(p[1], 0, 255); img.data[k + 2] = clamp(p[2], 0, 255); img.data[k + 3] = 255; }
  ctx.putImageData(img, 0, 0); return finish(new THREE.CanvasTexture(cv));
}
const T = {
  conc: ptex(32, (x, y) => { let v = 95 + hash(x, y, 1) * 55; if (x % 16 === 0 || y % 16 === 0) v -= 35; return [v, v * 1.02, v * 1.06]; }),
  metal: ptex(32, (x, y) => { let v = 78 + hash(x, y, 2) * 38; if (y % 8 === 0) v -= 28; if (x % 8 === 4 && y % 8 === 4) v += 45; return [v * .88, v, v * 1.12]; }),
  brick: ptex(32, (x, y) => { let v = 125 + hash(x, y, 3) * 50; if (y % 8 === 0 || (x + ((y >> 3) & 1) * 8) % 16 === 0) v -= 52; return [v * 1.08, v * .62, v * .5]; }),
  grass: ptex(32, (x, y) => { const h = hash(x, y, 4); return [58 + h * 44, 118 + h * 62, 40 + h * 30]; }),
  dirt: ptex(32, (x, y) => { const h = hash(x, y, 5); return [112 + h * 50, 84 + h * 40, 58 + h * 30]; }),
  wood: ptex(32, (x, y) => { let v = 105 + hash(x >> 3, y, 6) * 45 + hash(x, y, 7) * 20; if (x % 8 === 0) v -= 42; return [v * 1.1, v * .74, v * .44]; }),
  rock: ptex(32, (x, y) => { const v = 70 + hash(x >> 1, y >> 1, 8) * 64; return [v, v * .95, v]; }),
  win: ptex(16, (x, y) => { const lit = hash(x >> 2, y >> 2, 9) > .5 && x % 4 !== 3 && y % 4 !== 3; return lit ? [255, 214, 120] : [26, 32, 44]; }),
  planet: ptex(64, (x, y) => { const n = Math.sin(x * .21 + 1) * Math.cos(y * .27) + Math.sin(y * .15 + x * .06) * .8 + hash(x >> 1, y >> 1, 10) * .35; const pole = y < 4 || y > 59; if (pole) return [236, 240, 250]; return n > .25 ? [54 + hash(x, y, 11) * 30, 122 + hash(x, y, 12) * 30, 58] : [34, 82 + hash(x, y, 13) * 20, 176]; }),
  meteor: ptex(32, (x, y) => { const h = hash(x >> 1, y >> 1, 14), c = hash(x, y, 15) > .86; return c ? [255, 150, 40] : [72 + h * 60, 26 + h * 16, 18]; }),
  mem: [0, 1, 2, 3, 4, 5].map((k) => ptex(16, (x, y) => { const h = hash(x >> 1, y >> 1, 20 + k); const pal = [[220, 200, 120], [90, 150, 230], [220, 100, 100], [120, 220, 150], [200, 120, 220], [235, 235, 245]][k]; const e = (x - 8) * (x - 8) / 20 + (y - 6) * (y - 6) / 16 < 1; return e ? [pal[0], pal[1], pal[2]] : [pal[0] * (.25 + h * .3), pal[1] * (.25 + h * .3), pal[2] * (.25 + h * .3)]; })),
};
const RC = new Map(); function rep(t, rx, ry) { const k = t.uuid + rx + '_' + ry; if (RC.has(k)) return RC.get(k); const c = t.clone(); c.needsUpdate = true; c.repeat.set(rx, ry); RC.set(k, c); return c; }

// ------------------------------------------------------------ materials with PS1 vertex snapping
const SNAP = { value: MCM ? new THREE.Vector2(1e5, 1e5) : new THREE.Vector2(RW / 2.6, RH / 2.6) };
function snap(m) {
  m.onBeforeCompile = (sh) => { sh.uniforms.uHalf = SNAP; sh.vertexShader = 'uniform vec2 uHalf;\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
    vec2 ndc = gl_Position.xy / gl_Position.w; gl_Position.xy = floor(ndc * uHalf + 0.5) / uHalf * gl_Position.w;`); };
  m.customProgramCacheKey = () => 'snap' + m.type; return m;
}
const MC = new Map();
function mt(c, map, o = {}) { const k = c + '|' + (map ? map.uuid : '') + '|' + JSON.stringify(o); if (MC.has(k)) return MC.get(k); const m = snap(new THREE.MeshPhongMaterial({ color: c, map: map || null, flatShading: true, shininess: 0, specular: 0, ...o })); MC.set(k, m); return m; }
const BC = new Map();
function bs(c, o = {}) { const k = c + '|' + JSON.stringify(o) + (o.map ? o.map.uuid : ''); if (BC.has(k)) return BC.get(k); const m = snap(new THREE.MeshBasicMaterial({ color: c, fog: false, ...o })); BC.set(k, m); return m; }
const gl = (c, op) => bs(c, { transparent: true, opacity: op, depthWrite: false });
function add(parent, geo, m, x = 0, y = 0, z = 0) {
  if (MCM && !/^(Box|Plane|Circle)Geometry$/.test(geo.type) && !geo.isBufferGeometry === false && geo.type !== 'BufferGeometry') { geo.computeBoundingBox(); const b = geo.boundingBox, sz = new THREE.Vector3(), c = new THREE.Vector3(); b.getSize(sz); b.getCenter(c); geo = new THREE.BoxGeometry(Math.max(sz.x, .02), Math.max(sz.y, .02), Math.max(sz.z, .02)); geo.translate(c.x, c.y, c.z); } const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); parent.add(o); return o; }
const box = (p, w, h, d, m, x, y, z) => add(p, new THREE.BoxGeometry(w, h, d), m, x, y, z);
const cyl = (p, r0, r1, h, m, x, y, z, seg = 7) => add(p, new THREE.CylinderGeometry(r1, r0, h, seg), m, x, y, z);
const cone = (p, r, h, m, x, y, z, seg = 5) => add(p, new THREE.ConeGeometry(r, h, seg), m, x, y, z);
const sph = (p, r, m, x, y, z, a = 7, b = 5) => add(p, new THREE.SphereGeometry(r, a, b), m, x, y, z);
const ico = (p, r, m, x, y, z, d = 0) => add(p, new THREE.IcosahedronGeometry(r, d), m, x, y, z);
const plane = (p, w, h, m, x, y, z) => add(p, new THREE.PlaneGeometry(w, h).rotateX(-PI / 2), m, x, y, z);
function inst(parent, geo, m, items) {
  const im = new THREE.InstancedMesh(geo, m, items.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
  items.forEach((it, i) => { q.setFromEuler(new THREE.Euler(it.rx || 0, it.ry || 0, it.rz || 0)); im.setMatrixAt(i, m4.compose(new THREE.Vector3(...it.p), q, new THREE.Vector3(...it.s))); im.setColorAt(i, c.set(it.c || 0xffffff)); });
  im.frustumCulled = false; parent.add(im); return im;
}
function flames(parent, n, h, w, cols = [0xff7a1a, 0xffd23a, 0xff4a10]) {
  const arr = []; for (let i = 0; i < n; i++) { const cg = new THREE.ConeGeometry(w * (.8 + rnd() * .5), h * (.7 + rnd() * .6), 5); cg.translate(0, h * .4, 0); const m = new THREE.Mesh(cg, bs(cols[i % cols.length])); const a = i / n * PI * 2; m.position.set(Math.cos(a) * w * .9, 0, Math.sin(a) * w * .9); parent.add(m); arr.push({ m, ph: i * 1.7 }); }
  return arr;
}
const flick = (arr, ta, k = 1) => arr.forEach((f) => { const s = Math.max(.001, k * (.85 + .25 * Math.sin(ta * 13 + f.ph) + .12 * Math.sin(ta * 29 + f.ph * 2))); f.m.scale.set(s, s * 1.15, s); });

// ------------------------------------------------------------ people
const gTorso = new THREE.CylinderGeometry(.26, .2, .62, 6); gTorso.scale(1, 1, .62); gTorso.translate(0, .31, 0);
const gHead = new THREE.SphereGeometry(.19, 7, 5); gHead.scale(.92, 1.12, 1); gHead.translate(0, .2, 0);
const gUpper = new THREE.CylinderGeometry(.078, .062, .34, 5); gUpper.translate(0, -.17, 0);
const gFore = new THREE.CylinderGeometry(.062, .05, .32, 5); gFore.translate(0, -.16, 0);
const gHand = new THREE.IcosahedronGeometry(.07, 0);
const gLeg = new THREE.CylinderGeometry(.118, .08, .8, 5); gLeg.translate(0, -.4, 0);
const gFoot = new THREE.BoxGeometry(.15, .09, .27);
const gShadow = new THREE.CircleGeometry(.55, 10); gShadow.rotateX(-PI / 2);
const shadowMat = new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .4, depthWrite: false });
const gEye = new THREE.BoxGeometry(.07, .05, .02);
function person(o) {
  const root = new THREE.Group(); root.rotation.order = 'YXZ';
  const SK = o.skin ?? 0xf0c4a0, sk = mt(SK, null, { emissive: 0x3a2418 }), tp = mt(o.top), bt = mt(o.bottom), bo = mt(o.boots ?? 0x2a1d14), sl = o.sleeve === null ? sk : mt(o.sleeve ?? o.top), gv = mt(o.glove ?? SK);
  const w = o.w || 1;
  const legL = new THREE.Group(), legR = new THREE.Group(); legL.position.set(-.13, .8, 0); legR.position.set(.13, .8, 0); root.add(legL, legR);
  for (const l of [legL, legR]) { add(l, gLeg, bt); add(l, gFoot, bo, 0, -.76, .05); }
  const torso = new THREE.Group(); torso.position.set(0, .8, 0); root.add(torso); add(torso, gTorso, tp).scale.x = w;
  const head = new THREE.Group(); head.position.set(0, 1.46, 0); root.add(head); add(head, gHead, sk);
  const eyeM = bs(o.eye ?? 0x15110c); for (const ex of [-.075, .075]) { add(head, gEye, eyeM, ex, .22, .175); box(head, .09, .022, .02, mt(o.brow ?? 0x2a1a10), ex, .285, .172); } box(head, .045, .07, .05, sk, 0, .16, .19); box(head, .08, .018, .02, mt(0x8a3a32), 0, .085, .17);
  const armL = new THREE.Group(), armR = new THREE.Group(); armL.position.set(-.32 * w, 1.36, 0); armR.position.set(.32 * w, 1.36, 0); root.add(armL, armR);
  const elL = new THREE.Group(), elR = new THREE.Group(); elL.position.y = -.34; elR.position.y = -.34; armL.add(elL); armR.add(elR);
  for (const [a, e] of [[armL, elL], [armR, elR]]) { add(a, gUpper, sl); add(e, gFore, o.fore ? mt(o.fore) : sl); add(e, gHand, gv, 0, -.33, 0); }
  const handR = new THREE.Group(); handR.position.set(0, -.34, 0); elR.add(handR);
  const shadow = new THREE.Mesh(gShadow, shadowMat); shadow.position.y = .04; scene.add(shadow); shadow.visible = false;
  scene.add(root); root.visible = false;
  const P = { root, legL, legR, armL, armR, elL, elR, torso, head, handR, shadow, s: o.s || 1, sk, tp };
  if (o.hair) o.hair(head, P); if (o.extra) o.extra(P);
  root.scale.setScalar(P.s); shadow.scale.setScalar(P.s);
  return P;
}
function spikes(head, col, n, len, back = .5) {
  const m = mt(col); add(head, new THREE.SphereGeometry(.205, 7, 5, 0, PI * 2, 0, 1.75), m, 0, .2, 0);
  for (let k = 0; k < n; k++) {
    const a = k / n * PI * 2 + .3, c = new THREE.ConeGeometry(.08, len * (.8 + hash(k, 1, 3) * .5), 4); c.translate(0, len * .4, 0);
    const s = add(head, c, m, Math.sin(a) * .11, .36, Math.cos(a) * .1 - .02); s.rotation.set(Math.cos(a) * .75 - back * .65, 0, -Math.sin(a) * .75);
  }
}
function shortHair(head, col, tuft = 5) { const m = mt(col); add(head, new THREE.SphereGeometry(.212, 7, 5, 0, PI * 2, 0, 1.7), m, 0, .21, -.01); for (let k = 0; k < tuft; k++) { const a = k / tuft * PI * 2; box(head, .1, .06, .12, m, Math.sin(a) * .13, .38, Math.cos(a) * .12).rotation.y = a; } box(head, .3, .07, .07, m, 0, .35, .16); }
function hood(head, col) { const m = mt(col); box(head, .48, .1, .46, m, 0, .45, -.01); box(head, .48, .5, .1, m, 0, .2, -.2); for (const x of [-.22, .22]) box(head, .06, .46, .4, m, x, .22, -.01); box(head, .48, .06, .06, m, 0, .38, .2); }
function longHair(head, col, len, w = .42, fringe = true) {
  const m = mt(col); add(head, new THREE.SphereGeometry(.21, 7, 5, 0, PI * 2, 0, 1.9), m, 0, .2, -.01);
  box(head, w, len, .15, m, 0, .3 - len / 2, -.16);
  for (const s of [-1, 1]) box(head, .08, len * .45, .12, m, s * .2, .15, .06);
  if (fringe) box(head, .34, .1, .1, m, 0, .36, .15);
}
function helmet(head, col = 0x2a3a5a) { const m = mt(col); add(head, new THREE.SphereGeometry(.235, 7, 5, 0, PI * 2, 0, 1.75), m, 0, .22, 0); box(head, .4, .07, .1, mt(0x101820), 0, .2, .2); cyl(head, .245, .245, .04, m, 0, .22, 0, 8); }
// swords
function buster() { const g = new THREE.Group(), st = mt(0xc4ccd8), dk = mt(0x4a3020); box(g, .09, 1.0, .03, st, 0, .75, 0); cone(g, .06, .16, st, 0, 1.32, 0, 4).rotation.y = PI / 4; box(g, .06, .3, .06, dk, 0, .1, 0); box(g, .32, .06, .08, mt(0xb08a3a), 0, .26, 0); return g; }
function masamune() { const g = new THREE.Group(), dk = mt(0x15151c); box(g, .1, 1.1, .03, mt(0x3a2a4a), 0, .8, 0); cone(g, .07, .2, mt(0x3a2a4a), 0, 1.45, 0, 4); box(g, .07, .3, .07, dk, 0, .06, 0); box(g, .3, .06, .1, mt(0x7a1a2a), 0, .24, 0); return g; }
const eyeBlue = 0x5ae8ff, eyeGreen = 0x7aff5a;
const A = {};
A.cloud = person({ skin: 0xf3d2b4, top: 0x3e5a3a, bottom: 0x5a4a38, boots: 0x3a2a1c, sleeve: 0x3e5a3a, glove: 0x6a4a2a, eye: 0x2a1a10, hair: (h) => { const m = mt(0x8a2a1a); add(h, new THREE.SphereGeometry(.212, 7, 5, 0, PI * 2, 0, 1.75), m, 0, .21, -.01); for (let k = 0; k < 6; k++) { const c = new THREE.ConeGeometry(.07, .3 + (k % 2) * .08, 4); c.translate(0, .15, 0); const sp = add(h, c, m, (k - 2.5) * .06, .34, -.06); sp.rotation.set(-.55 - (k % 2) * .25, 0, (k - 2.5) * -.22); } box(h, .44, .06, .4, mt(0x2a3a5a), 0, .3, 0); },
  extra: (P) => { box(P.torso, .46, .08, .3, mt(0x6a4a2a), 0, .05, 0); box(P.torso, .1, .62, .32, mt(0x6a4a2a), .1, .32, 0).rotation.z = .6; const sb = buster(); sb.position.set(-.3, .12, -.08); sb.rotation.z = PI - .25; box(P.torso, .22, .16, .26, mt(0x6a4a2a), .2, .08, .02); box(P.torso, .08, .08, .03, mt(0xd8b860), 0, .06, .16); for (const s of [-1, 1]) box(P.torso, .2, .08, .24, mt(0x8a8f98), s * .3, .58, 0).rotation.z = s * -.35; P.torso.add(sb); P.swordBack = sb; const sh = buster(); sh.position.set(0, 0, 0); sh.rotation.x = -1.2; P.handR.add(sh); P.swordHand = sh; sh.visible = false; } });
A.tifa = person({ skin: 0xf6d8c0, top: 0x5a7aa0, bottom: 0x3a3a48, boots: 0x4a3a2a, sleeve: 0x5a7aa0, eye: 0x3a2a1a, hair: (h) => longHair(h, 0x2a1a14, .32, .4, true) } );
A.barret = person({ skin: 0x7a4a2e, top: 0x2f3a2a, bottom: 0x6a604a, boots: 0x1c1814, sleeve: null, fore: 0x7a4a2e, w: 1.4, s: 1.12, eye: 0x15110c,
  hair: (h) => { add(h, new THREE.SphereGeometry(.215, 7, 5, 0, PI * 2, 0, 1.4), mt(0x2a4a7a), 0, .22, 0); box(h, .3, .04, .18, mt(0x2a4a7a), 0, .33, .2); },
  extra: (P) => { box(P.torso, .62, .5, .4, mt(0x8a6a3a), 0, .3, 0); } });
A.aerith = person({ skin: 0xf6dcc4, top: 0x8ab07a, bottom: 0x8ab07a, boots: 0x5a3a2a, sleeve: 0xe8e0c8, eye: 0x3a2a1a, hair: (h) => longHair(h, 0x8a5a32, .38, .4, true),
  extra: (P) => { cone(P.root, .5, .9, mt(0x8ab07a), 0, .45, 0, 8).position.y = .62; box(P.torso, .5, .08, .32, mt(0xe8e0c8), 0, .1, 0); } });
A.seph = person({ skin: 0xd8ccc4, top: 0x2a1a36, bottom: 0x2a1a36, boots: 0x0c0c10, sleeve: 0x2a1a36, eye: eyeGreen, s: 1.08, hair: (h) => hood(h, 0x2a1a36),
  extra: (P) => { cone(P.root, .5, 1.5, mt(0x2a1a36), 0, .95, 0, 8).position.y = .95; box(P.torso, .5, .08, .34, mt(0x7a1a2a), 0, .1, 0); const m = masamune(); m.position.set(0, 0, 0); m.rotation.x = -1.3; P.handR.add(m); P.sword = m; } });
A.zack = person({ skin: 0xf0cdb0, top: 0x303a52, bottom: 0x303a52, boots: 0x1a1a20, sleeve: null, glove: 0x303a52, fore: 0x6a6a76, eye: 0x2a1a10, hair: (h) => shortHair(h, 0x1a1a20, 7),
  extra: (P) => { box(P.torso, .56, .1, .34, mt(0x6a6a76), 0, .52, 0); const sb = buster(); sb.position.set(.3, .12, -.08); sb.rotation.z = PI + .25; box(P.torso, .08, .08, .03, mt(0xb0b4bc), 0, .06, .16); P.torso.add(sb); P.swordBack = sb; const sh = buster(); sh.rotation.x = -1.2; P.handR.add(sh); P.swordHand = sh; sh.visible = false; } });
const troopers = []; for (let i = 0; i < 6; i++) { const P = person({ skin: 0xe8c8a8, top: 0x26365a, bottom: 0x26365a, boots: 0x101418, hair: (h) => helmet(h), extra: (P) => { const r = new THREE.Group(); box(r, .1, .1, .8, mt(0x1c1c22), 0, 0, .3); box(r, .08, .24, .1, mt(0x1c1c22), 0, -.14, .05); P.handR.add(r); r.rotation.x = -1.4; P.rifle = r; } }); troopers.push(P); }
A.inf = person({ skin: 0xf3d2b4, top: 0x26365a, bottom: 0x26365a, boots: 0x101418, eye: 0x2a1a10, hair: (h) => helmet(h), extra: (P) => { const r = new THREE.Group(); box(r, .1, .1, .8, mt(0x1c1c22), 0, 0, .3); P.handR.add(r); r.rotation.x = -1.4; P.rifle = r; } });
A.cub = [];
// Red XIII (quadruped, faces +z)
function redxiii(sc) {
  const root = new THREE.Group(); root.rotation.order = 'YXZ'; const fur = mt(0xb89a6a), dark = mt(0x7a6448), cream = mt(0xece0c8);
  const body = new THREE.Group(); body.position.y = .75; root.add(body); box(body, .55, .5, 1.3, fur, 0, 0, 0); box(body, .6, .3, .5, dark, 0, .14, .5); box(body, .4, .1, .5, cream, 0, -.22, .2);
  const head = new THREE.Group(); head.position.set(0, .3, .72); body.add(head); box(head, .42, .4, .44, fur, 0, 0, .05); box(head, .26, .2, .3, fur, 0, -.08, .34); box(head, .09, .07, .06, mt(0x15110c), 0, -.03, .5);
  for (const s of [-1, 1]) { const e = cone(head, .1, .42, fur, s * .15, .34, -.02, 4); e.rotation.z = -s * .25; box(head, .07, .06, .03, bs(0x2a1a10), s * .12, .08, .27); }
    box(head, .18, .12, .3, dark, 0, .24, .02); box(head, .3, .1, .04, mt(0xece0c8), 0, -.12, .4); for (let k = 0; k < 3; k++) box(body, .58, .08, .2, dark, 0, .26, -.2 - k * .3); box(tail, .16, .2, .16, cream, 0, .82, -.55);
  const legs = []; for (const [x, z] of [[-.2, .5], [.2, .5], [-.2, -.5], [.2, -.5]]) { const l = new THREE.Group(); l.position.set(x, .52, z); root.add(l); const lg = new THREE.CylinderGeometry(.09, .06, .55, 5); lg.translate(0, -.27, 0); add(l, lg, fur); box(l, .13, .06, .2, dark, 0, -.55, .05); legs.push(l); }
  const tail = new THREE.Group(); tail.position.set(0, .15, -.65); body.add(tail); const tg = new THREE.CylinderGeometry(.06, .1, .9, 5); tg.translate(0, .4, 0); const tm = add(tail, tg, fur); tm.rotation.x = -1.0; const fl = new THREE.Group(); fl.position.set(0, .75, -.5); tail.add(fl); const ff = [];
  const shadow = new THREE.Mesh(gShadow, shadowMat); scene.add(shadow); shadow.visible = false; scene.add(root); root.visible = false; root.scale.setScalar(sc); shadow.scale.setScalar(sc * 1.4);
  return { root, body, head, legs, tail, ff, shadow, sc };
}
A.red = redxiii(1);
// ---- extra detail on the original stand-in designs (all boxes so both styles keep it)
function faceKit(P, iris = 0x2a1a10) { const W_ = bs(0xf4f0e8); for (const ex of [-.075, .075]) { box(P.head, .085, .06, .012, W_, ex, .22, .183); box(P.head, .04, .05, .014, bs(iris), ex + .012, .215, .187); } }
{ const C = A.cloud, t = C.torso; const jk = mt(0x2e4a2c), tr = mt(0x6a4a2a), mtl = mt(0xb8bcc4);
  box(t, .5, .14, .3, jk, 0, .66, 0); box(t, .22, .12, .06, mt(0x4a6a44), 0, .62, .15); for (const s of [-1, 1]) { box(t, .04, .5, .27, tr, s * .1, .32, .01).rotation.z = s * .35; box(t, .1, .1, .1, tr, s * .2, .02, .13); }
  box(t, .3, .05, .28, mt(0x3a2a1c), 0, .22, 0); for (const e of [C.elL, C.elR]) { box(e, .14, .1, .14, tr, 0, -.2, 0); box(e, .11, .06, .11, mtl, 0, -.26, 0); }
  for (const l of [C.legL, C.legR]) { box(l, .19, .2, .19, mt(0x2a1d14), 0, -.62, 0); box(l, .2, .05, .2, mtl, 0, -.5, 0); box(l, .17, .1, .17, mt(0x4a3a28), 0, -.3, .02); }
  faceKit(C, 0x3a6a4a); }
{ const P = A.tifa, t = P.torso; box(t, .44, .1, .3, mt(0x2a2a3a), 0, .12, 0); box(t, .1, .38, .05, mt(0xd8d0c0), 0, .4, .14); for (const e of [P.elL, P.elR]) box(e, .13, .14, .13, mt(0x6a3a2a), 0, -.22, 0); for (const l of [P.legL, P.legR]) box(l, .18, .3, .18, mt(0x4a3a2a), 0, -.6, 0); faceKit(P, 0x5a3a22); }
{ const P = A.barret, t = P.torso; for (const y of [.2, .42]) for (const s of [-1, 1]) box(t, .14, .12, .05, mt(0x6a5030), s * .17, y, .22); for (const a of [P.armL, P.armR]) box(a, .17, .08, .17, mt(0xb8a888), 0, -.1, 0); for (const e of [P.elL, P.elR]) box(e, .14, .12, .14, mt(0x3a3a44), 0, -.2, 0); for (const l of [P.legL, P.legR]) box(l, .21, .26, .23, mt(0x1c1814), 0, -.62, 0); faceKit(P, 0x2a1a10); }
{ const P = A.aerith, t = P.torso; box(P.root, .74, .06, .74, mt(0xe8e0c8), 0, .2, 0); box(t, .58, .14, .34, mt(0xc87a5a), 0, .58, 0); box(t, .07, .07, .03, bs(0xff8ab0), .12, .45, .17); const bk = new THREE.Group(); bk.position.set(0, -.36, .1); P.elL.add(bk); box(bk, .22, .12, .16, mt(0x9a7040), 0, 0, 0); for (let k = 0; k < 3; k++) box(bk, .05, .05, .05, bs([0xffe040, 0xff8ab0, 0xffffff][k]), -.06 + k * .06, .08, 0); faceKit(P, 0x3a8a5a); }
{ const P = A.seph, t = P.torso; for (const s of [-1, 1]) { box(t, .2, .08, .3, mt(0x55505e), s * .3, .62, 0); box(t, .03, .8, .03, mt(0xb08a3a), s * .14, .3, .16); } box(t, .34, .05, .03, mt(0xb08a3a), 0, .62, .16); for (const e of [P.elL, P.elR]) box(e, .13, .1, .13, mt(0x55505e), 0, -.22, 0); }
{ const P = A.zack; box(P.torso, .4, .1, .3, mt(0x1a1a22), 0, .2, 0); for (const s of [-1, 1]) box(P.torso, .2, .1, .26, mt(0x6a6a76), s * .3, .6, 0); faceKit(P, 0x3a3a5a); }
 A.cubs = [redxiii(.5), redxiii(.42)];

function placeP(a, o) {
  a.root.visible = true; const cr = o.cr || 0; a.root.position.set(o.x, (o.y || 0) - .45 * cr * a.s, o.z); a.root.rotation.set(o.lean || 0, o.yaw || 0, o.roll || 0);
  const w = o.walk ? Math.sin(o.ph) : 0, am = o.am ?? .6;
  a.legL.rotation.x = w * .85 * (o.run ? 1.3 : 1) - 1.25 * cr; a.legR.rotation.x = -w * .85 * (o.run ? 1.3 : 1) - 1.25 * cr; a.legL.rotation.z = o.lg || 0; a.legR.rotation.z = -(o.lg || 0);
  a.armL.rotation.set((o.aL ?? .06) + w * am, 0, o.zL ?? -.06); a.armR.rotation.set((o.aR ?? .06) - w * am, 0, o.zR ?? .06);
  a.elL.rotation.x = o.eL ?? -.25; a.elR.rotation.x = o.eR ?? -.25; a.head.rotation.set(o.hd || 0, o.hy || 0, o.hr || 0); a.torso.rotation.set(o.tx || 0, o.ty || 0, 0);
  a.shadow.visible = !o.noShadow && (o.y || 0) < .6; a.shadow.position.set(o.x, .05, o.z);
  if (a.swordBack) a.swordBack.visible = o.sw !== 'hand' && o.sw !== 'none'; if (a.swordHand) a.swordHand.visible = o.sw === 'hand';
  if (a.sword) a.sword.visible = o.sw !== 'none'; if (a.rifle) a.rifle.visible = o.sw !== 'none';
}
function placeQ(a, o) {
  a.root.visible = true; a.root.position.set(o.x, o.y || 0, o.z); a.root.rotation.set(0, o.yaw || 0, 0); const w = o.walk ? Math.sin(o.ph) : 0;
  a.legs.forEach((l, i) => l.rotation.x = (i % 2 ? -1 : 1) * (i < 2 ? 1 : -1) * w * .6); a.head.rotation.x = o.hd || 0; a.body.position.y = .75 + (o.walk ? Math.abs(w) * .05 : 0);
  a.tail.rotation.x = o.tail ?? .3; a.shadow.visible = true; a.shadow.position.set(o.x, (o.y || 0) + .05, o.z); flick(a.ff, o.ta || 0, 1);
}
