// The cast. 3D bodies, faces hand-inked in 2D for every drawing.
import * as THREE from 'three';
import { mergeGeometries } from '../vendor/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js';
import { V, Tube, ik, toon, hull, part, canvasTex, clamp, lerp, hash, L } from './engine.js';
const INK = '#160a2b';
const E3 = (a = [0, 0, 0]) => new THREE.Quaternion().setFromEuler(new THREE.Euler(a[0] || 0, a[1] || 0, a[2] || 0, 'YXZ'));
const ell = (x, y, z, w = 24, h = 18) => new THREE.SphereGeometry(1, w, h).scale(x, y, z);
const fixN = g => { g.computeVertexNormals(); return g; };
function normalsFix(g) { // SphereGeometry.scale leaves normals usable; renormalize
  const n = g.attributes.normal; for (let i = 0; i < n.count; i++) { const v = V().fromBufferAttribute(n, i).normalize(); n.setXYZ(i, v.x, v.y, v.z); } return g; }

// ---------- sculpted head (unit scale) ----------
function headGeo(s) {
  const g = new THREE.SphereGeometry(1, 48, 40), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i); y *= 1.13;
    if (y < 0) { const k = -y / 1.13; x *= 1 - s.jaw * Math.pow(k, 1.6); z *= 1 - .16 * k; if (z > 0) z += s.chin * k * k; }
    const f = Math.max(z, 0); z += f * .10 * Math.exp(-(((Math.abs(x) - .52) / .24) ** 2 + ((y + .30) / .22) ** 2)) * s.cheek;      // cheeks
    z -= f * .09 * Math.exp(-(((Math.abs(x) - .36) / .24) ** 2 + ((y - .03) / .17) ** 2));                                         // eye sockets
    z += f * s.nose * Math.exp(-((x / .12) ** 2 + ((y + .24) / (y > -.24 ? .24 : .10)) ** 2));                                      // nose
    p.setXYZ(i, x * .94, y, z * .96);
  }
  // weld the seam so the ink hull stays closed
  fixN(g); const n = g.attributes.normal, w = 49; for (let r = 0; r <= 40; r++) { const a = r * w, b = a + 48; const v = V().fromBufferAttribute(n, a).add(V().fromBufferAttribute(n, b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); }
  return g;
}
const X = x => 352 + 320 * x, Y = y => 400 - 320 * y, U = 320;
function blob(g, pts, close) { g.beginPath(); g.moveTo(X(pts[0][0]), Y(pts[0][1])); for (let i = 1; i < pts.length; i++) { const p = pts[i]; p.length > 2 ? g.quadraticCurveTo(X(p[0]), Y(p[1]), X(p[2]), Y(p[3])) : g.lineTo(X(p[0]), Y(p[1])); } if (close) g.closePath(); }
// a line that swells and tapers like a brush pen
function brush(g, a, c, b, w, col = INK) { g.fillStyle = col; g.beginPath(); const N = 14, L1 = [], R1 = []; for (let i = 0; i <= N; i++) { const t = i / N, u = 1 - t, x = u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], y = u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]; const dx = 2 * u * (c[0] - a[0]) + 2 * t * (b[0] - c[0]), dy = 2 * u * (c[1] - a[1]) + 2 * t * (b[1] - c[1]), l = Math.hypot(dx, dy) || 1; const h = w * Math.pow(Math.sin(Math.PI * (t * .86 + .07)), .7) / 2; L1.push([X(x - dy / l * h), Y(y + dx / l * h)]); R1.unshift([X(x + dy / l * h), Y(y - dx / l * h)]); } [...L1, ...R1].forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fill(); }
export const MOUTH = { X: [.19, .0, 0], M: [.17, -.01, 0], A: [.19, .23, 1], E: [.24, .13, 1], O: [.125, .20, 0], U: [.085, .11, 0], F: [.17, .06, 2], L: [.18, .13, 3], S: [.21, .08, 2] };
function mouth(g, cy, f, lip) {
  const [w0, o0, kind] = MOUTH[f.vis || 'X'], sm = f.smile || 0, amp = f.vis && f.vis !== 'X' && f.vis !== 'M' ? clamp(.62 + .55 * (f.amp ?? .7), .6, 1.25) : 1, cx = (f.mx || 0);
  const w = w0 * (1 + .18 * Math.max(sm, 0)) * (f.mw || 1), o = o0 * amp + (f.gape || 0), c = .10 * sm;
  if (o < .02) { brush(g, [cx - w, cy + c], [cx, cy - c * 1.1 - .01], [cx + w, cy + c + (f.smirk || 0) * .07], .038); brush(g, [cx - w - .01, cy + c + .03], [cx - w - .03, cy + c], [cx - w, cy + c - .03], .02); brush(g, [cx - .07, cy - .13], [cx, cy - .145], [cx + .07, cy - .13], .016); return; }
  const top = cy + o * .32, bot = cy - o * .85, path = () => blob(g, [[cx - w, cy + c], [cx - w * .55, top + .02, cx, top - .012], [cx + w * .55, top + .02, cx + w, cy + c], [cx + w * .85, bot, cx, bot], [cx - w * .85, bot, cx - w, cy + c]], true);
  path(); g.fillStyle = '#3d0a2a'; g.fill(); g.save(); path(); g.clip();
  g.fillStyle = '#ff5d7e'; g.beginPath(); g.ellipse(X(cx), Y(bot + (kind === 3 ? .09 : .015)), w * U * .62, o * U * .38, 0, 0, 7); g.fill();
  if (kind) { g.fillStyle = '#fffdf2'; blob(g, [[cx - w * .9, top + .08], [cx + w * .9, top + .08], [cx + w * .8, top - .05 - o * .10], [cx, top - .09 - o * .12, cx - w * .8, top - .05 - o * .10]], true); g.fill(); if (kind === 2) { blob(g, [[cx - w, bot - .02], [cx + w, bot - .02], [cx + w * .7, bot + .045], [cx, bot + .02, cx - w * .7, bot + .045]], true); g.fill(); } }
  g.restore(); path(); g.lineWidth = 9; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); if (lip) brush(g, [cx - w * .5, bot - .045], [cx, bot - .06], [cx + w * .5, bot - .045], .018);
}
function paintHuman(g, f, S) {
  g.clearRect(0, 0, 704, 800); const op = clamp(f.eye ?? 1, 0, 1.35), lx = (f.look || [0, 0])[0], ly = (f.look || [0, 0])[1], br = f.brow || [0, 0];
  // colour plates sit slightly off the ink
  g.fillStyle = S.blush; for (const s of [-1, 1]) for (let i = 0; i < 26; i++) { const a = i % 6, b = Math.floor(i / 6), r = 9 - Math.hypot(a - 2.5, b - 2) * 1.9; if (r > 1) { g.beginPath(); g.arc(X(s * .56) + (a - 2.5) * 17 + (b % 2) * 8, Y(-.30) + (b - 2) * 15, r * .72, 0, 7); g.fill(); } }
  for (const s of [-1, 1]) {
    const ex = s * .37, ey = .03, w = .235, h = .225 * op * (S.eyeH || 1), sq = f.squint || 0;
    if (op < .12 || f.happy) { const u = f.happy ? 1 : -.45; brush(g, [ex - w, ey - .02 * u], [ex, ey + .20 * u], [ex + w, ey - .02 * u], .05); }
    else {
      const lid = () => blob(g, [[ex - s * w * .92, ey - .03], [ex - s * w * .72, ey + h * 1.1, ex + s * w * .1, ey + h], [ex + s * w * .85, ey + h * .85, ex + s * w * 1.05, ey + .045], [ex + s * w * .7, ey - h * (.95 - sq * .7), ex, ey - h * (.88 - sq * .75)], [ex - s * w * .7, ey - h * (.8 - sq * .6), ex - s * w * .92, ey - .03]], true);
      lid(); g.fillStyle = '#fffef6'; g.fill(); g.save(); lid(); g.clip(); g.fillStyle = 'rgba(120,90,190,.32)'; g.fillRect(X(ex - .4), Y(ey + h + .06), .8 * U, (h * .55 + .02) * U);
      const ix = X(ex + lx * .10 - s * .012), iy = Y(ey + .005 + ly * .10), R = .125 * (f.pupil || 1) * U;
      g.fillStyle = INK; g.beginPath(); g.ellipse(ix, iy, R * 1.12, R * 1.2, 0, 0, 7); g.fill(); g.fillStyle = S.iris; g.beginPath(); g.ellipse(ix, iy, R * .92, R, 0, 0, 7); g.fill(); g.fillStyle = S.iris2; g.beginPath(); g.ellipse(ix, iy + R * .38, R * .66, R * .5, 0, 0, 7); g.fill();
      g.fillStyle = INK; g.beginPath(); g.ellipse(ix, iy, R * .46, R * .5, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ix - R * .38, iy - R * .45, R * .30, R * .34, 0, 0, 7); g.fill(); g.beginPath(); g.arc(ix + R * .42, iy + R * .40, R * .14, 0, 7); g.fill(); g.restore();
      brush(g, [ex - s * w * 1.0, ey - .045], [ex - s * w * .1, ey + h * 2.0], [ex + s * w * 1.28, ey + .075], .062); brush(g, [ex + s * w * .92, ey + .05], [ex + s * w * 1.25, ey + .10], [ex + s * w * 1.45, ey + .17], .036); brush(g, [ex - s * w * .5, ey - h * (.82 - sq * .7)], [ex + s * w * .2, ey - h * (1.02 - sq * .8)], [ex + s * w * .9, ey - h * (.45 - sq * .4)], .02); brush(g, [ex - s * w * .7, ey + h + .055], [ex, ey + h + .10], [ex + s * w * .9, ey + h + .03], .014);
    }
    const by = .33 + br[0] * .13 + (f.browS ? (s > 0 ? 1 : -1) * f.browS * .08 : 0), an = br[1] * .12;   // brow: [raise, anger(-)/worry(+)]
    brush(g, [ex - s * .23, by + an], [ex + s * .02, by + .10], [ex + s * .29, by - .03 - an * .4], S.brow, S.browC);
  }
  brush(g, [.075, -.16], [.13, -.29], [.02, -.315], .026); brush(g, [-.10, -.30], [-.07, -.325], [-.035, -.31], .016);
  if (S.freckles) { g.fillStyle = S.freckles; [[-.5, -.17], [-.42, -.21], [-.58, -.22], [.5, -.17], [.42, -.21], [.58, -.22]].forEach(p => { g.beginPath(); g.arc(X(p[0]), Y(p[1]), 5, 0, 7); g.fill(); }); }
  if (S.old) for (const s of [-1, 1]) { brush(g, [s * .17, -.31], [s * .33, -.40], [s * .33, -.56], .018); brush(g, [s * .68, .02], [s * .76, .05], [s * .80, .11], .014); brush(g, [s * .68, -.03], [s * .77, -.03], [s * .82, .01], .014); brush(g, [s * .22, -.17], [s * .37, -.25], [s * .52, -.19], .013); }
  if (f.sweat) { g.fillStyle = '#7df0ff'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(X(.76), Y(.42)); g.quadraticCurveTo(X(.86), Y(.22), X(.76), Y(.20)); g.quadraticCurveTo(X(.66), Y(.22), X(.76), Y(.42)); g.fill(); g.stroke(); }
  mouth(g, -.62, f, true);
}
const curls = (pts) => mergeGeometries(pts.map(([x, y, z, r]) => new THREE.IcosahedronGeometry(r, 3).translate(x, y, z)));

export class Hand {
  constructor(mat, s = 1, side = 1, claw) {
    this.g = new THREE.Group(); this.s = s; this.side = side; this.claw = claw; this.f = []; this.mat = mat;
    const h = claw ? claw.hull : hull(4, INK); this.palm = part(normalsFix(claw ? ell(.36, .36, .22) : ell(.056, .062, .034)), mat, { hull: h }); this.palm.position.y = claw ? .25 : .045; this.g.add(this.palm);
    for (let i = 0; i < (claw ? 4 : 5); i++) { const t = new Tube(10, 8); t.m = part(t.geo, mat, { hull: h }); this.f.push(t); this.g.add(t.m); }
    this.k = -1; this.set(.3);
  }
  set(c, pt = 0, spread = 0) { // c: curl 0..1, pt: pointing index finger
    const key = c + '|' + pt + '|' + spread; if (key === this.k) return; this.k = key; const s = this.side;
    this.f.forEach((t, i) => {
      if (this.claw) { const th = i === 3; const b = th ? V(-s * .28, .12, .08) : V((i - 1) * .22, .50, 0), a = (c * 1.05) + (i === 1 ? 0 : .06), sp = (i - 1) * (.16 + spread * .25); const d = q => th ? V(-s * (.8 - c * .5) * Math.cos(q * .5), .6, Math.sin(q)).normalize() : V(Math.sin(sp) * (1 - c * .6), Math.cos(q), Math.sin(q)).normalize(); const p1 = b.clone().addScaledVector(d(a * .7), .34), p2 = p1.clone().addScaledVector(d(a * 1.6), .32), p3 = p2.clone().addScaledVector(d(a * 2.3), .32); t.set([b, p1, p2, p3], [.14, .125, .085, .008], { cap: 2 }); return; }
      const th = i === 4, k = i === 0 ? c * (1 - pt) : c; if (th) { const b = V(-s * .042, .02, .012), p1 = b.clone().add(V(-s * lerp(.042, .012, c), .032, .02 + c * .02)), p2 = p1.clone().add(V(-s * lerp(.018, -.03, c), .036, .008 + c * .01)); t.set([b, p1, p2], [.021, .019, .015], { cap: 2 }); return; }
      const b = V(-s * (.036 - i * .024), .088 - Math.abs(i - 1.2) * .006, 0), l = [.036, .040, .037, .030][i], a = k * 1.5, sp = -s * (.036 - i * .024) * (1.6 + spread * 5) * (1 - k); const p1 = b.clone().add(V(sp * l * 8, Math.cos(a) * l, Math.sin(a) * l)), p2 = p1.clone().add(V(sp * l * 6, Math.cos(a * 2.05) * l * .9, Math.sin(a * 2.05) * l * .9)); t.set([b, p1, p2], [.0185, .0175, .0145], { cap: 2 });
    });
  }
}
export const P0 = () => ({ hip: [0, .95, 0], hipR: [0, 0, 0], chestR: [0, 0, 0], headR: [0, 0, 0], hl: [.27, -.52, .06], hr: [-.27, -.52, .06], el: [.5, -.2, -1], er: [-.5, -.2, -1], cl: .35, cr: .35, pl: 0, pr: 0, rl: 0, rr: 0, bl: 0, br: 0, fl: [.11, 0, .02, 0, .15], fr: [-.11, 0, -.02, 0, -.15], kl: [.15, 0, 1], kr: [-.15, 0, 1], bag: [0, 0], hair: [0, 0], sq: 1 });
export const pose = o => Object.assign(P0(), o);
export const mix = (a, b, k) => { const r = {}; for (const q in a) r[q] = Array.isArray(a[q]) ? a[q].map((v, i) => lerp(v, b[q][i], k)) : lerp(a[q], b[q], k); return r; };

export class Marlo {
  constructor() {
    const G = this.g = new THREE.Group(), skin = toon('#a85f3c', { spec: .1 }), jk = toon('#ffc814', { defs: ['STRIPE'], b2: '#16c7c0', stripe: [.40, .47, 2, 2], spec: .35 }), sl = toon('#ffc814', { defs: ['STRIPE'], b2: '#16c7c0', stripe: [.60, .68, 2, 2], spec: .35 }), pants = toon('#33307a', { defs: ['STRIPE'], b2: '#ff3ea5', stripe: [.86, .90, 2, 2] }), white = toon('#f6f1ff', { spec: .2 }), mag = toon('#ff2f92'), hairM = toon('#e0187f', { spec: .25 }), orange = toon('#ff7a1f', { spec: .2 }), teal = toon('#12b5b0', { spec: .5 }), dark = toon('#241c52');
    this.skin = skin; const T = (r, s, m, ow) => { const t = new Tube(r, s); t.m = part(t.geo, m, { ow }); G.add(t.m); return t; };
    this.torso = T(24, 26, jk, 6); this.pel = T(12, 18, pants); this.neck = T(8, 12, skin, 4); this.legL = T(22, 14, pants); this.legR = T(22, 14, pants); this.armL = T(22, 14, sl); this.armR = T(22, 14, sl); this.wrL = T(8, 10, skin, 4); this.wrR = T(8, 10, skin, 4); this.strap = T(26, 6, dark, 3);
    this.hood = part(new THREE.TorusGeometry(.105, .05, 10, 24).scale(1.15, 1, 1), jk, { ow: 5 }); G.add(this.hood);
    this.hL = new Hand(skin, 1, 1); this.hR = new Hand(skin, 1, -1); G.add(this.hL.g, this.hR.g);
    const shoe = () => { const g = new THREE.Group(); const a = new Tube(16, 14).set([V(0, .075, -.075), V(0, .085, .02), V(0, .066, .115), V(0, .058, .18)], [.062, .070, .066, .058], { ref: V(1, 0, 0), flat: [.95, .85] }), b = new Tube(16, 14).set([V(0, .024, -.085), V(0, .024, .05), V(0, .024, .195)], [.066, .074, .068], { ref: V(1, 0, 0), flat: [1.02, .36] }), c = new Tube(10, 12).set([V(0, .10, -.055), V(0, .17, -.06)], [.060, .062], {}), d = new Tube(8, 8).set([V(0, .135, .03), V(0, .112, .085)], [.03, .034], { ref: V(1, 0, 0), flat: [1.2, .5] }); g.add(part(a.geo, white), part(b.geo, mag), part(c.geo, white, { ow: 4 }), part(d.geo, teal, { ow: 3 })); G.add(g); return g; };
    this.sL = shoe(); this.sR = shoe();
    // head
    const H = this.head = new THREE.Group(); G.add(H); this.tex = canvasTex(704, 800); this.tex.generateMipmaps = false; this.tex.minFilter = THREE.LinearFilter;
    this.S = { iris: '#0f8f8c', iris2: '#5ff0d8', brow: .075, browC: '#7d0a4c', blush: 'rgba(255,70,90,.55)', freckles: '#7a3a26' };
    const face = toon('#a85f3c', { defs: ['FACE'], map: this.tex, spec: .08 }); H.add(part(headGeo({ jaw: .36, chin: .12, cheek: 1, nose: .20 }), face, { ow: 6 }));
    for (const s of [-1, 1]) { const e = part(normalsFix(ell(.12, .2, .15)), skin, { ow: 4 }); e.position.set(s * .93, -.08, -.02); H.add(e); }
    const c = []; for (let i = 0; i < 90; i++) { const y = 1 - (i + .5) / 90 * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996, x = Math.cos(a) * r, z = Math.sin(a) * r; if (y < -.62 || (z > .12 && y < .60) || (z > -.1 && y < -.05)) continue; c.push([x * .98, y * 1.1 + .04, z * .98, .25 + hash(i) * .10]); }
    [[-.55, .82, .58, .2], [-.28, .98, .60, .2], [.02, 1.02, .62, .21], [.32, .98, .58, .2], [.60, .80, .54, .2], [-.80, .46, .46, .18], [.80, .46, .46, .18], [-.90, .2, .32, .15], [.90, .2, .32, .15]].forEach(q => c.push(q));
    H.add(part(curls(c), hairM, { ow: 5 }));
    this.knot = new THREE.Group(); this.knot.position.set(0, 1.12, -.22); H.add(this.knot); const k = []; for (let i = 0; i < 26; i++) { const y = 1 - (i + .5) / 26 * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996; k.push([Math.cos(a) * r * .42, .42 + y * .38, Math.sin(a) * r * .42, .22 + hash(i + 7) * .07]); } this.knot.add(part(curls(k), hairM, { ow: 5 }), part(new THREE.TorusGeometry(.26, .07, 8, 20).rotateX(Math.PI / 2).translate(0, .02, 0), teal, { ow: 3 }));
    const gog = new THREE.Group(); gog.position.set(0, .66, -.04); gog.rotation.x = -.30; H.add(gog); gog.add(part(new THREE.TorusGeometry(1.06, .062, 8, 40).scale(1, 1, 1.9).rotateX(Math.PI / 2), dark, { ow: 3 }));
    for (const s of [-1, 1]) { const q = new THREE.Group(); q.position.set(s * .33, .03, .98); q.rotation.set(-.12, s * .30, 0); q.add(part(new THREE.TorusGeometry(.225, .07, 10, 26).scale(1.12, 1, 1.5), teal, { ow: 4 }), part(normalsFix(ell(.22, .2, .07)), toon('#ffe14d', { spec: .9, glow: .12 }), { ow: 0, shadow: false })); gog.add(q); }
    const ear = part(new RoundedBoxGeometry(.16, .34, .28, 3, .06), dark, { ow: 3 }); ear.position.set(1.03, -.04, .02); H.add(ear); const led = part(normalsFix(ell(.05, .05, .05)), toon('#3dfff0', { glow: .9 }), { ow: 0, shadow: false }); led.position.set(1.12, .02, .06); H.add(led);
    // bag
    this.bag = new THREE.Group(); G.add(this.bag); this.bag.add(part(new RoundedBoxGeometry(.13, .26, .32, 4, .045), orange, { ow: 6 })); const fl = part(new RoundedBoxGeometry(.05, .16, .33, 3, .02), toon('#ff9a3d', { spec: .3 }), { ow: 4 }); fl.position.set(.055, .06, 0); this.bag.add(fl); const bk = part(new RoundedBoxGeometry(.03, .05, .07, 2, .01), white, { ow: 3 }); bk.position.set(.09, -.01, 0); this.bag.add(bk);
    this.face({});
  }
  face(f) { const k = JSON.stringify(f); if (k === this.fk) return; this.fk = k; paintHuman(this.tex.g, f, this.S); this.tex.needsUpdate = true; }
  set(P) {
    const H = V(...P.hip), qh = E3(P.hipR), qc = qh.clone().multiply(E3(P.chestR)), sq = P.sq, at = (o, q, x, y, z) => V(x, y, z).applyQuaternion(q).add(o);
    const waist = at(H, qh, 0, .10, 0), qm = qh.clone().slerp(qc, .5), chest = at(waist, qm, 0, .13 * sq, .005), SC = at(chest, qc, 0, .165 * sq, 0), nk = at(SC, qc, 0, .085, .005), ref = V(1, 0, 0).applyQuaternion(qm);
    this.torso.set([at(H, qh, 0, .015, 0), waist, chest, SC, at(SC, qc, 0, .05, 0)], [.178 / sq ** .5, .158 / sq ** .5, .182 / sq ** .5, .150, .085], { ref, flat: [1.08, .80], cap: 3, capk: .5 });
    this.pel.set([at(H, qh, 0, .06, 0), at(H, qh, 0, -.03, 0)], [.142, .138], { ref: V(1, 0, 0).applyQuaternion(qh), flat: [1.1, .85], cap: 4 });
    const qH = qc.clone().multiply(E3(P.headR)), hc = at(nk, qH, 0, .205, .022); this.neck.set([at(SC, qc, 0, .0, 0), at(nk, qc, 0, 0, 0), at(hc, qH, 0, -.1, -.03)], [.058, .054, .056], { cap: 1 });
    this.head.position.copy(hc); this.head.quaternion.copy(qH); this.head.scale.setScalar(.215); this.knot.rotation.set(P.hair[0], 0, P.hair[1]); this.headC = hc;
    this.hood.position.copy(at(SC, qc, 0, .065, -.02)); this.hood.quaternion.copy(qc).multiply(E3([Math.PI / 2 - .35, 0, 0]));
    const arm = (s, t, el, tube, wr, hand, curl, pt, roll, bend) => {
      const sh = at(SC, qc, s * .175, -.005, 0), tg = Array.isArray(t) ? at(SC, qc, ...t) : t, pole = V(...el).applyQuaternion(qc), { mid, end } = ik(sh, tg, .285, .275, pole); const d = end.clone().sub(mid).normalize(), cuff = mid.clone().lerp(end, .84);
      tube.set([sh, sh.clone().lerp(mid, .5), mid, mid.clone().lerp(cuff, .55), cuff], [.074, .076, .068, .066, .056], { cap: 3 }); wr.set([mid.clone().lerp(end, .74), end.clone().addScaledVector(d, .02)], [.034, .032], { cap: 1 });
      const x = V().crossVectors(d, pole).normalize().multiplyScalar(1), z = V().crossVectors(x, d).normalize(); const m = new THREE.Matrix4().makeBasis(x, d, z); hand.g.quaternion.setFromRotationMatrix(m).multiply(E3([bend, 0, 0])).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), roll)); hand.g.position.copy(end); hand.g.scale.setScalar(1.18); hand.set(+curl.toFixed(2), +pt.toFixed(2), 0); return end;
    };
    this.pL = arm(1, P.hlR ? V(...P.hlR) : P.hl, P.el, this.armL, this.wrL, this.hL, P.cl, P.pl, P.rl, P.bl); this.pR = arm(-1, P.hrR ? V(...P.hrR) : P.hr, P.er, this.armR, this.wrR, this.hR, P.cr, P.pr, P.rr, P.br);
    const leg = (s, f, k, tube, shoe) => {
      const hp = at(H, qh, s * .088, -.03, 0), qf = E3([f[3], f[4], 0]), an = V(0, .125, -.04).applyQuaternion(qf).add(V(f[0], f[1], f[2])), { mid, end } = ik(hp, an, .43, .43, V(...k).applyQuaternion(E3([0, P.hipR[1], 0])));
      tube.set([hp, hp.clone().lerp(mid, .5), mid, mid.clone().lerp(end, .5), end], [.098, .088, .066, .060, .048], { cap: 3 }); shoe.quaternion.copy(qf); shoe.position.copy(end.clone().sub(V(0, .125, -.04).applyQuaternion(qf)));
    }; leg(1, P.fl, P.kl, this.legL, this.sL); leg(-1, P.fr, P.kr, this.legR, this.sR);
    const st = (x, y, z) => at(chest, qc, x, y, z); this.strap.set([at(H, qh, .20, .02, -.02), st(.13, -.06, .145), st(-.03, .08, .168), st(-.115, .19, .10), st(-.125, .225, 0), st(-.08, .15, -.125), st(.08, 0, -.155), at(H, qh, .20, .02, -.06)], Array(8).fill(.017), { cap: 1 });
    this.bag.position.copy(at(H, qh, .235, -.06, -.05)); this.bag.quaternion.copy(qh).multiply(E3([P.bag[0], 0, .10 + P.bag[1]]));
  }
}

// ---------- the parcel, the pen, the night-light ----------
export function makeBox() {
  const g = new THREE.Group(), b = toon('#2f7bff', { spec: .3 }), w = toon('#f8f4ff'); g.add(part(new RoundedBoxGeometry(.2, .2, .2, 3, .015), b, { ow: 5 })); const t = part(new RoundedBoxGeometry(.206, .206, .05, 2, .004), w, { ow: 0, shadow: false }); g.add(t);
  const lt = canvasTex(256, 160, c => { c.fillStyle = '#fffbe8'; c.fillRect(0, 0, 256, 160); c.fillStyle = INK; c.font = '44px Marker'; c.fillText('13TH FL.', 24, 62); c.fillRect(24, 92, 150, 8); c.fillRect(24, 114, 100, 8); c.fillStyle = '#ff2f6d'; c.beginPath(); c.arc(212, 112, 24, 0, 7); c.fill(); }); const lab = part(new THREE.PlaneGeometry(.125, .078).translate(-.02, .02, .104), toon('#fff', { defs: ['MAP'], map: lt }), { ow: 0, shadow: false }); g.add(lab);
  g.lid = new THREE.Group(); g.lid.position.set(0, .1, -.1); g.add(g.lid); g.lid.add(part(new RoundedBoxGeometry(.214, .03, .214, 2, .008).translate(0, .0, .1), b, { ow: 4 })); return g;
}
export function makePen() { const g = new THREE.Group(); const t = (a, b, r1, r2, m) => g.add(part(new Tube(10, 10).set([V(0, a, 0), V(0, (a + b) / 2, 0), V(0, b, 0)], [r1, (r1 + r2) / 2, r2], { cap: 2 }).geo, m, { ow: 4 })); t(-.10, .07, .016, .016, toon('#ff2f6d', { spec: .9 })); t(-.145, -.10, .003, .014, toon('#ffe14d')); t(.075, .105, .009, .009, toon('#f6f1ff')); const c = part(new RoundedBoxGeometry(.01, .08, .012, 2, .004).translate(.02, .04, 0), toon('#ffe14d'), { ow: 3 }); g.add(c); return g; }
export function makeLamp() { // crescent moon with a sleepy face, on a little stand
  const g = new THREE.Group(), s = new THREE.Shape(); s.absarc(0, 0, .13, .75, Math.PI * 2 - .75, false); const a = V(Math.cos(.75) * .13, Math.sin(.75) * .13, 0); s.absarc(.075, 0, Math.hypot(a.x - .075, a.y), -1.35 + 0, 1.35, true); g.mat = toon('#ffe9a8', { glow: 0, spec: .3, rim: .3 });
  const e = new THREE.ExtrudeGeometry(s, { depth: .04, bevelEnabled: true, bevelSize: .016, bevelThickness: .016, bevelSegments: 4, curveSegments: 28 }).translate(0, 0, -.02); g.add(part(e, g.mat, { ow: 5 })); const st = part(new THREE.CylinderGeometry(.05, .062, .03, 20).translate(-.01, -.155, 0), toon('#7a5cff'), { ow: 4 }); g.add(st); g.rotation.order = 'YXZ'; return g; }

// ---------- Gloom ----------
export class Gloom {
  constructor() {
    const G = this.g = new THREE.Group(), O = { defs: ['GLOOM'], b2: '#4a22b8', wob: .10, fog: 0, rimCol: '#a56bff', edge: 0 }, m = this.mat = toon('#150a33', O), h = hull(8, '#8f5bff', .10, .28), hf = hull(6, '#8f5bff', .04, .28), T = (r, s, hh = h) => { const t = new Tube(r, s); t.m = part(t.geo, m, { hull: hh }); G.add(t.m); return t; };
    this.body = T(46, 40); this.aL = T(30, 18); this.aR = T(30, 18); this.wisps = Array.from({ length: 7 }, () => T(18, 10, hf)); this.head = new THREE.Group(); G.add(this.head);
    const hg = new THREE.SphereGeometry(1, 44, 34); const p = hg.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (y < 0) { x *= 1 + .16 * -y; z *= 1 + .08 * -y; } p.setXYZ(i, x * 1.12, y * .98, z * .95); } normalsFix(hg); this.head.add(part(hg, m, { hull: h }));
    this.tufts = []; for (const [x, y, z, l, r, a, b] of [[-.62, .66, 0, .95, .30, -.55, -.1], [.62, .66, 0, .95, .30, .55, -.1], [-.2, .92, -.1, .42, .16, -.3, -.3], [.12, .95, -.05, .5, .17, .15, -.3], [.36, .88, -.1, .34, .14, .4, -.3], [-1.05, -.1, -.1, .42, .2, -1.7, -.2], [1.05, -.1, -.1, .42, .2, 1.7, -.2], [-1.0, -.5, -.05, .45, .2, -2.0, -.2], [1.0, -.5, -.05, .45, .2, 2.0, -.2]]) { const t = new Tube(16, 12); t.m = part(t.geo, m, { hull: hf }); t.d = [x, y, z, l, r, a, b]; this.head.add(t.m); this.tufts.push(t); }
    this.tex = canvasTex(704, 800); this.tex.generateMipmaps = false; this.tex.minFilter = THREE.LinearFilter; const fg = new THREE.SphereGeometry(1, 40, 30); const q = fg.attributes.position; for (let i = 0; i < q.count; i++) { let x = q.getX(i), y = q.getY(i), z = q.getZ(i); if (y < 0) { x *= 1 + .16 * -y; z *= 1 + .08 * -y; } q.setXYZ(i, x * 1.13, y * 1.0, z * 1.075); } normalsFix(fg);
    this.fm = part(fg, toon('#fff', { defs: ['GFACE'], map: this.tex, glow: .5, fog: 0, edge: 0, rim: 0 }), { ow: 0, shadow: false }); this.head.add(this.fm);
    this.hL = new Hand(m, 1, 1, { hull: hf }); this.hR = new Hand(m, 1, -1, { hull: hf }); G.add(this.hL.g, this.hR.g); this.face({});
  }
  face(f) { // eyes: w,h size; tilt anger(-)/worry(+); happy; mouth vis
    const k = JSON.stringify(f); if (k === this.fk) return; this.fk = k; const g = this.tex.g; g.clearRect(0, 0, 704, 800); const o = f.eye ?? 1, tl = f.tilt || 0, sc = f.size || 1, lk = f.look || [0, 0];
    for (const s of [-1, 1]) { const ex = s * .42 + lk[0] * .12, ey = .14 + lk[1] * .12, w = .27 * sc, h = .31 * o * sc; g.save(); g.translate(X(ex), Y(ey)); g.rotate(s * tl * .35);
      if (f.happy) { g.lineCap = 'round'; g.lineWidth = 40; g.strokeStyle = '#ffffff'; g.beginPath(); g.arc(0, 40, w * U * .8, Math.PI * 1.12, Math.PI * 1.88); g.stroke(); }
      else if (o < .1) { g.lineCap = 'round'; g.lineWidth = 22; g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(-w * U, 0); g.quadraticCurveTo(0, 22, w * U, 0); g.stroke(); }
      else { const cut = clamp(-tl); g.fillStyle = '#c9a6ff'; g.beginPath(); g.ellipse(7, 9, w * U, h * U, 0, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(0, 0, w * U * .95, h * U * .95, 0, 0, 7); g.fill();
        if (cut > 0) { g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.rect(-w * U * 1.6, -h * U * 1.6, w * U * 3.2, h * U * (1.6 - .75 + cut * .62)); g.fill(); g.globalCompositeOperation = 'source-over'; } }
      g.restore(); }
    const cy = -.42, sm = f.smile || 0, [w0, o0] = MOUTH[f.vis || 'X'], op = (o0 > .02 ? o0 * (1.0 + .5 * (f.amp ?? .6)) : 0) + (f.gape || 0), w = Math.max(w0 * 1.9, .2) + (f.gape || 0) * .7 + (f.wide || 0); g.lineJoin = 'round'; g.lineCap = 'round';
    if (op < .02) { g.strokeStyle = '#d9c2ff'; g.lineWidth = 20; g.beginPath(); const N = f.jag ? 9 : 24; for (let i = 0; i <= N; i++) { const t = i / N * 2 - 1, y = cy + sm * .16 * t * t + (f.jag ? (i % 2 ? .05 : -.05) : 0); i ? g.lineTo(X(t * w), Y(y)) : g.moveTo(X(t * w), Y(y)); } g.stroke(); }
    else { const N = 12, up = [], dn = []; for (let i = 0; i <= N; i++) { const t = i / N * 2 - 1, e = Math.sqrt(Math.max(1 - t * t, 0)), b = cy + sm * .12 * t * t; up.push([X(t * w), Y(b + e * op * .55 - (f.jag && i % 2 ? .09 : 0))]); dn.unshift([X(t * w), Y(b - e * op * .95 + (f.jag && i % 2 ? .09 : 0))]); } g.fillStyle = '#ff4fa3'; g.strokeStyle = '#ffffff'; g.lineWidth = 15; g.beginPath(); [...up, ...dn].forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.closePath(); g.fill(); g.save(); g.clip(); g.fillStyle = '#7a1467'; g.beginPath(); g.ellipse(X(0), Y(cy + op * .15), w * U * .8, op * U * .55, 0, 0, 7); g.fill(); g.restore(); g.beginPath(); [...up, ...dn].forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.closePath(); g.stroke(); }
    this.tex.needsUpdate = true;
  }
  // rise 0..1 grows him out of the floor; sit drapes him over an edge
  set({ rise = 1, lean = [0, 0], headR = [0, 0, 0], headO = [0, 0, 0], hl = [1.7, 1.1, .8], hr = [-1.7, 1.1, .8], cl = .3, cr = .3, sl = 0, sr = 0, t = 0, drag = 0, sit = 0, el = [1, .1, -.6], er = [-1, .1, -.6], hdL, hdR, pnL, pnR, w = 1 }) {
    const h = lerp(4.1, 2.75, sit) * rise, lx = lean[0], lz = lean[1], q = (u, x = 0, z = 0) => V(x + lx * u * u, h * u, z + lz * u * u - drag * (1 - u) * (1 - u));
    const k = w * lerp(.75, 1, rise); this.body.set([q(0), q(.22), q(.5), q(.76), q(1)], [1.05 * k * (1 + sit * .15), 1.0 * k, .98 * k, 1.02 * k, .62 * k], { ref: V(1, 0, 0), flat: [1.06, .84], cap: 5, capk: .55 });
    const top = q(1), hc = top.clone().add(V(headO[0], .42 * rise + headO[1], .22 + headO[2])); this.head.position.copy(hc); this.head.quaternion.copy(E3(headR)); this.head.scale.setScalar(.92 * w); this.headC = hc;
    this.tufts.forEach((f, i) => { const [x, y, z, l, r, a, b] = f.d, s = Math.sin(t * 5 + i * 1.7) * .12, d = V(Math.sin(a + s), Math.cos(a + s), b - drag * .25), c = V(x, y, z), e = c.clone().addScaledVector(d, l * .55), g = e.clone().addScaledVector(V(Math.sin(a * 1.5 + s * 2), Math.cos(a * 1.5 + s * 2), b * 2 - drag * .5).normalize(), l * .6); f.set([c.clone().addScaledVector(d, -.15), e, g], [r, r * .72, .012], { cap: 2 }); });
    const arm = (s, tg, el, tube, hand, c, sp, hd, pn) => { const sh = q(.80, s * .78 * w), { mid, end } = ik(sh, V(...tg), 1.45, 1.45, V(...el), 1.5), d = (hd ? V(...hd) : end.clone().sub(mid)).normalize(); tube.set([sh, sh.clone().lerp(mid, .5).add(V(0, .05, 0)), mid, mid.clone().lerp(end, .5), end], [.42, .33, .25, .22, .23], { cap: 3 }); const pole = V(...(pn || el)), x = V().crossVectors(d, pole).normalize(), z = V().crossVectors(x, d); hand.g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, d, z)); hand.g.position.copy(end); hand.g.scale.setScalar(.92); hand.set(+c.toFixed(2), 0, +sp.toFixed(2)); return end; };
    this.pL = arm(1, hl, el, this.aL, this.hL, cl, sl, hdL, pnL); this.pR = arm(-1, hr, er, this.aR, this.hR, cr, sr, hdR, pnR);
    this.wisps.forEach((f, i) => { const a = i / 7 * Math.PI * 2 + .4, r = .8 * w, s = Math.sin(t * 4 + i * 2) * .25, dy = sit ? -1.3 - hash(i) * .8 : .10, front = sit ? 1 : 0; const c = V(Math.cos(a) * r * .8, .18, Math.sin(a) * r * .6 - drag), e = V(Math.cos(a + s) * r * (1.7 + hash(i) * .5), .12 + hash(i + 3) * .2, Math.sin(a + s) * r * 1.5 - drag * 1.7); if (front) { c.set((i - 3) * .33, .15, .72); e.set((i - 3) * .40 + s * .3, dy, 1.0 + s * .3); } const m = c.clone().lerp(e, .55).add(V(0, front ? .35 : .15 + .1 * s, front ? .32 : 0)); f.set([c, m, e], [.34 * w, .24 * w, .012], { cap: 2 }); });
  }
}

// ---------- Bea at the switchboard ----------
export class Bea {
  constructor() {
    const S = this.scene = new THREE.Scene(), G = this.g = new THREE.Group(); S.add(G); const skin = toon('#f0a98c', { spec: .1, fog: 0 }), hair = toon('#c9c4ea', { spec: .4, fog: 0 }), red = toon('#ff2f5e', { spec: .6, fog: 0 }), car = toon('#7a3fe0', { spec: .1, fog: 0 }), pearl = toon('#fff6e6', { spec: .8, fog: 0 }), dark = toon('#2a2058', { fog: 0 });
    this.body = new Tube(22, 26); this.neck = new Tube(8, 12); this.armR = new Tube(20, 14); this.armL = new Tube(20, 14); G.add(part(this.body.geo, car, { ow: 7, shadow: false }), part(this.neck.geo, skin, { shadow: false }), part(this.armR.geo, car, { shadow: false }), part(this.armL.geo, car, { shadow: false })); this.hR = new Hand(skin, 1, -1); this.hL = new Hand(skin, 1, 1); G.add(this.hR.g, this.hL.g);
    const H = this.head = new THREE.Group(); G.add(H); this.tex = canvasTex(704, 800); this.tex.generateMipmaps = false; this.tex.minFilter = THREE.LinearFilter; this.S = { iris: '#5a49c9', iris2: '#b7a8ff', brow: .045, browC: '#8a83b8', blush: 'rgba(255,60,100,.6)', old: 1, eyeH: .86 }; const P = (g, m, o) => part(g, m, { shadow: false, ...o });
    H.add(P(headGeo({ jaw: .20, chin: .04, cheek: 1.8, nose: .24 }), toon('#f0a98c', { defs: ['FACE'], map: this.tex, fog: 0 }), { ow: 7 }));
    H.add(P(normalsFix(ell(1.04, .95, .98)).translate(0, .32, -.18), hair, { ow: 6 })); // beehive: one long coil
    { const pts = [], rr = [], N = 72; for (let i = 0; i <= N; i++) { const k = i / N, a = k * Math.PI * 2 * 5.6 + 1.2, R = .92 * Math.cos(k * 1.32) ** .75 + .02, y = .62 + k * 1.75; pts.push(V(Math.cos(a) * R, y, Math.sin(a) * R - .16 - k * .16)); rr.push(.25 - k * .09); } H.add(P(new Tube(300, 12).set(pts, rr, { cap: 4 }).geo, hair, { ow: 4 })); }
    { const f = new Tube(24, 12).set([V(-.86, .42, .42), V(-.40, .72, .82), V(.25, .78, .84), V(.86, .40, .44)], [.12, .22, .24, .12], { cap: 3 }); H.add(P(f.geo, hair, { ow: 4 })); }
    for (const s of [-1, 1]) { const c = P(new THREE.TorusGeometry(.17, .10, 8, 18).translate(s * .92, .16, .12), hair, { ow: 4 }); H.add(c); const e = P(normalsFix(ell(.13, .2, .15)), skin, { ow: 4 }); e.position.set(s * .93, -.12, 0); H.add(e); const er = P(normalsFix(ell(.1, .1, .1)), pearl, { ow: 3 }); er.position.set(s * .97, -.42, .05); H.add(er);
      const fr = [], N = 26; for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, wing = Math.max(0, Math.cos(a - .75)) ** 6 * .17; fr.push(V(s * (.37 + Math.cos(a) * (.29 + wing)), .03 + Math.sin(a) * (.235 + wing * .7), 1.02 - Math.abs(Math.cos(a) * .10) - (Math.cos(a) > 0 ? .13 * Math.cos(a) : 0))); } const f = new Tube(60, 8).set(fr, Array(N + 1).fill(.036), { cap: 1 }); H.add(P(f.geo, red, { ow: 3 })); }
    H.add(P(new Tube(8, 8).set([V(-.1, .08, 1.06), V(0, .11, 1.09), V(.1, .08, 1.06)], [.032, .03, .032], { cap: 1 }).geo, red, { ow: 3 }));
    H.add(P(new THREE.TorusGeometry(1.12, .05, 8, 40, Math.PI).translate(0, .0, -.05), dark, { ow: 3 })); const cup = P(normalsFix(ell(.12, .27, .27)), dark, { ow: 4 }); cup.position.set(-1.05, -.06, 0); H.add(cup); H.add(P(new Tube(16, 8).set([V(-1.05, -.2, .1), V(-.98, -.72, .55), V(-.42, -.88, 1.02)], [.035, .03, .03], { cap: 2 }).geo, dark, { ow: 3 })); const mic = P(normalsFix(ell(.10, .08, .08)), dark, { ow: 3 }); mic.position.set(-.40, -.88, 1.03); H.add(mic);
    for (let i = 0; i < 13; i++) { const a = (i / 12 - .5) * 2.5; const b = P(normalsFix(ell(.026, .026, .026)), pearl, { ow: 3 }); b.position.set(Math.sin(a) * .15, 1.335 - Math.cos(a) * .065, .045 + Math.cos(a) * .13); G.add(b); }
    // switchboard
    this.bt = canvasTex(1024, 1024); const bg = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.6).translate(0, 1.7, -1.3), toon('#fff', { defs: ['MAP'], map: this.bt, fog: 0, edge: 0, rim: 0, glow: .10 })); S.add(bg); this.face({});
    this.cam = new THREE.PerspectiveCamera(28, 1, .1, 50);
  }
  face(f) { const k = JSON.stringify(f); if (k === this.fk) return; this.fk = k; paintHuman(this.tex.g, f, this.S); this.tex.needsUpdate = true; }
  set(t, o = {}) {
    const n = Math.floor(t * 12), g = this.bt.g, c = ['#ffd23e', '#ff3ea5', '#2ff3e0', '#7a5cff']; g.fillStyle = '#ff8a3c'; g.fillRect(0, 0, 1024, 1024); g.fillStyle = '#e4502f'; for (let y = 0; y < 26; y++) for (let x = 0; x < 26; x++) { g.beginPath(); g.arc(x * 40 + (y % 2) * 20, y * 40, 3 + y * .55, 0, 7); g.fill(); }
    g.fillStyle = '#43206f'; g.fillRect(90, 120, 844, 620); g.strokeStyle = INK; g.lineWidth = 14; g.strokeRect(90, 120, 844, 620); for (let y = 0; y < 7; y++) for (let x = 0; x < 10; x++) { const i = y * 10 + x, on = hash(i * 3.1 + Math.floor((n + i) / 5)) > .55; g.fillStyle = on ? c[i % 4] : '#241043'; g.beginPath(); g.arc(150 + x * 81, 180 + y * 84, 21, 0, 7); g.fill(); g.lineWidth = 6; g.stroke(); }
    g.lineWidth = 12; for (let i = 0; i < 5; i++) { g.strokeStyle = c[i % 4]; g.beginPath(); const a = 150 + ((i * 3) % 10) * 81, b = 150 + ((i * 7 + 2) % 10) * 81; g.moveTo(a, 180 + (i % 4) * 84); g.bezierCurveTo(a, 700, b, 760, b, 264 + ((i * 2) % 5) * 84); g.stroke(); } this.bt.needsUpdate = true;
    const b = Math.sin(t * 2.2) * .008, q = E3(o.headR || [0, 0, 0]), nk = V(0, 1.40 + b, .02), hc = V(0, .235, .03).applyQuaternion(q).add(nk); this.body.set([V(0, .75, 0), V(0, .98, .02), V(0, 1.18 + b, .01), V(0, 1.32 + b, 0), V(0, 1.38 + b, 0)], [.29, .29, .26, .185, .08], { ref: V(1, 0, 0), flat: [1.12, .78], cap: 3 }); this.neck.set([V(0, 1.3, 0), nk, hc], [.075, .07, .07], { cap: 1 }); this.head.position.copy(hc); this.head.quaternion.copy(q); this.head.scale.setScalar(.215);
    const arm = (s, tg, tube, hand, curl, roll) => { const sh = V(s * .245, 1.24 + b, 0), { mid, end } = ik(sh, V(...tg), .28, .28, V(s, -.9, .1)), d = end.clone().sub(mid).normalize(); tube.set([sh, sh.clone().lerp(mid, .5), mid, mid.clone().lerp(end, .85)], [.092, .085, .074, .058], { cap: 3 }); const x = V().crossVectors(d, V(0, 0, 1)).normalize(), z = V().crossVectors(x, d); hand.g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, d, z)).multiply(E3([0, roll, 0])); hand.g.position.copy(end); hand.g.scale.setScalar(1.25); hand.set(curl); };
    arm(-1, o.hr || [-.30, 1.42, .22], this.armR, this.hR, o.cr ?? .5, o.rr ?? 0); arm(1, o.hl || [.32, .98, .3], this.armL, this.hL, .4, 0);
    const cm = o.cam || [.12, 1.72, 2.5, 0, 1.66, 0]; this.cam.position.set(cm[0], cm[1], cm[2]); this.cam.lookAt(cm[3], cm[4], cm[5]); this.cam.rotateZ(o.roll || 0);
  }
}
