import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { clamp, h1, n1, rng } from './noise';
import { cloth, memo, tex } from './textiles';
export type V = THREE.Vector3;
export const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

const M = (k: string, f: () => THREE.Material) => memo('m' + k, f);
export const threadMat = (c: number) => M('th' + c, () => cloth(tex.thread(), c, { fuzz: 1.2, side: THREE.DoubleSide }));

/** Tube whose centre-line and radius can be re-posed on every stop-motion step. */
export class DynTube {
  mesh: THREE.Mesh; pos: Float32Array; frames: { p: V; n: V; b: V }[] = [];
  constructor(public L: number, public R: number, mat: THREE.Material, public uRep = 1, public vRep = 4) {
    const g = new THREE.BufferGeometry(); const n = (L + 1) * (R + 1); this.pos = new Float32Array(n * 3);
    const uv = new Float32Array(n * 2), ix: number[] = [];
    for (let i = 0; i <= L; i++) for (let j = 0; j <= R; j++) { const k = i * (R + 1) + j; uv[k * 2] = j / R * uRep; uv[k * 2 + 1] = i / L * vRep; if (i < L && j < R) { const a = k, b = k + R + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); } }
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(ix);
    this.mesh = new THREE.Mesh(g, mat); this.mesh.frustumCulled = false; this.mesh.castShadow = this.mesh.receiveShadow = true;
  }
  /** pts has L+1 points; rf(u, theta) = radius; ref = fixed frame reference (else parallel transport) */
  set(pts: V[], rf: (u: number, th: number) => number, ref?: V, squash = 1) {
    const { L, R, pos } = this; this.frames.length = 0; let pn: V | null = null;
    for (let i = 0; i <= L; i++) {
      const t = pts[Math.min(L, i + 1)].clone().sub(pts[Math.max(0, i - 1)]); if (t.lengthSq() < 1e-12) t.set(0, 1, 0); t.normalize();
      let n: V = ref ? ref.clone() : pn ?? (Math.abs(t.y) < 0.9 ? v(0, 1, 0) : v(1, 0, 0)); n = n.clone().addScaledVector(t, -n.dot(t)); if (n.lengthSq() < 1e-8) n.set(t.y, -t.x, 0.01); n.normalize(); pn = n;
      const b = t.clone().cross(n); this.frames.push({ p: pts[i], n, b });
      for (let j = 0; j <= R; j++) { const th = j / R * Math.PI * 2, r = rf(i / L, th), c = Math.cos(th) * r * squash, s = Math.sin(th) * r, k = (i * (R + 1) + j) * 3; pos[k] = pts[i].x + n.x * c + b.x * s; pos[k + 1] = pts[i].y + n.y * c + b.y * s; pos[k + 2] = pts[i].z + n.z * c + b.z * s; }
    }
    const g = this.mesh.geometry; g.attributes.position.needsUpdate = true; g.computeVertexNormals();
    const N = g.attributes.normal as THREE.BufferAttribute; // weld the lengthwise seam
    for (let i = 0; i <= L; i++) { const a = i * (R + 1), b = a + R; const x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = 1 / (Math.hypot(x, y, z) || 1); N.setXYZ(a, x * l, y * l, z * l); N.setXYZ(b, x * l, y * l, z * l); }
  }
  at(u: number, th: number, r: number) { const f = this.frames[Math.round(clamp(u) * this.L)]; const o = f.n.clone().multiplyScalar(Math.cos(th)).addScaledVector(f.b, Math.sin(th)); return { p: f.p.clone().addScaledVector(o, r), n: o, t: this.frames[Math.min(this.L, Math.round(clamp(u) * this.L) + 1)].p.clone().sub(f.p).normalize() }; }
}
/** resample a polyline to n+1 points and round its corners */
export const soften = (pl: V[], n: number, passes = 3) => {
  const L = [0]; for (let i = 1; i < pl.length; i++) L.push(L[i - 1] + pl[i].distanceTo(pl[i - 1])); const T = L[L.length - 1] || 1; const o: V[] = []; let k = 0;
  for (let i = 0; i <= n; i++) { const d = i / n * T; while (k < pl.length - 2 && d > L[k + 1]) k++; o.push(pl[k].clone().lerp(pl[k + 1], clamp((d - L[k]) / (L[k + 1] - L[k] || 1)))); }
  for (let p = 0; p < passes; p++) { const c = o.map((q) => q.clone()); for (let i = 1; i < n; i++) o[i].copy(c[i - 1]).add(c[i + 1]).multiplyScalar(0.25).addScaledVector(c[i], 0.5); }
  return o;
};
export const bez = (a: V, b: V, c: V, d: V, n: number) => { const r: V[] = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; r.push(a.clone().multiplyScalar(u * u * u).addScaledVector(b, 3 * u * u * t).addScaledVector(c, 3 * u * t * t).addScaledVector(d, t * t * t)); } return r; };

export const ik = (a: V, c: V, l1: number, l2: number, pole: V) => {
  const d = c.clone().sub(a); let D = d.length(); const mx = (l1 + l2) * 0.995; if (D > mx) { d.multiplyScalar(mx / D); D = mx; } const end = a.clone().add(d); d.normalize();
  const x = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)); const p = pole.clone().addScaledVector(d, -pole.dot(d)).normalize();
  return [a, a.clone().addScaledVector(d, x).addScaledVector(p, h), end];
};

/** black opening that hugs a curved surface; f(u, w) gives the surface point, w runs lip to lip */
export class Opening {
  mesh: THREE.Mesh;
  constructor(public n: number, public m = 8) { const g = new THREE.BufferGeometry(), ix: number[] = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((n + 1) * (m + 1) * 3), 3)); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); } g.setIndex(ix); this.mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.DoubleSide })); this.mesh.frustumCulled = false; }
  set(f: (u: number, w: number) => V) { const P = this.mesh.geometry.attributes.position as THREE.BufferAttribute; for (let j = 0; j <= this.m; j++) for (let i = 0; i <= this.n; i++) { const p = f(i / this.n, j / this.m); P.setXYZ(j * (this.n + 1) + i, p.x, p.y, p.z); } P.needsUpdate = true; }
}
/** Instanced stitches. Each is a little bowed length of thread that can be posed every step. */
const stG = () => memo('stg', () => { const c = new THREE.QuadraticBezierCurve3(v(-0.5, -0.12, 0), v(0, 0.3, 0), v(0.5, -0.12, 0)); return new THREE.TubeGeometry(c, 6, 0.1, 6); });
export class Stitches {
  mesh: THREE.InstancedMesh; i = 0; private m = new THREE.Matrix4(); private q = new THREE.Matrix4();
  constructor(public max: number, color: number) { this.mesh = new THREE.InstancedMesh(stG(), threadMat(color), max); this.mesh.frustumCulled = false; this.mesh.castShadow = this.mesh.receiveShadow = true; }
  begin() { this.i = 0; }
  put(p: V, dir: V, n: V, len: number, w = 1) { if (this.i >= this.max) return; const x = dir.clone().addScaledVector(n, -dir.dot(n)).normalize(), z = x.clone().cross(n); this.m.makeBasis(x, n, z); this.q.makeScale(len, len * 0.75 * w, len * 0.75 * w); this.m.multiply(this.q); this.m.setPosition(p); this.mesh.setMatrixAt(this.i++, this.m); }
  end() { this.mesh.count = this.i; this.mesh.instanceMatrix.needsUpdate = true; }
}
/** sew along a list of surface points. style: run | whip | cross */
export const sew = (S: Stitches, ps: { p: V; n: V }[], len: number, style: 'run' | 'whip' | 'cross', seed = 1) => {
  for (let i = 0; i < ps.length; i++) { const a = ps[Math.max(0, i - 1)].p, b = ps[Math.min(ps.length - 1, i + 1)].p, t = b.clone().sub(a).normalize(), s = t.clone().cross(ps[i].n).normalize(), r = (h1(i, seed) - 0.5) * 0.5;
    if (style === 'run') { if (i % 2 === 0) S.put(ps[i].p, t.clone().addScaledVector(s, r * 0.4), ps[i].n, len); }
    else if (style === 'whip') S.put(ps[i].p, s.clone().addScaledVector(t, 0.35 + r), ps[i].n, len * (1 + r * 0.4));
    else { S.put(ps[i].p, s.clone().addScaledVector(t, 0.8 + r), ps[i].n, len); S.put(ps[i].p, s.clone().addScaledVector(t, -0.8 + r), ps[i].n, len); } }
};

/** Verlet yarn. */
export class Thread {
  p: V[] = []; o: V[] = []; tube: DynTube; pins = new Map<number, V>(); seg: number; floor = -1e9; g = -7; wind = 0; drag = 0.93; stiff = 0; push?: (p: V) => void;
  constructor(public n: number, public len: number, public r: number, color: number, mat?: THREE.Material) { this.seg = len / n; this.tube = new DynTube(n * 2, 6, mat ?? threadMat(color), 1, len / (r * 5)); }
  get mesh() { return this.tube.mesh; }
  init(a: V, b: V, sagSeed = 1) { this.p = []; for (let i = 0; i <= this.n; i++) { const t = i / this.n; this.p.push(a.clone().lerp(b, t).add(v(n1(t * 5, sagSeed) * 0.1, 0, n1(t * 5, sagSeed + 1) * 0.1).multiplyScalar(this.len * 0.4 * Math.sin(t * Math.PI)))); } this.o = this.p.map((q) => q.clone()); }
  sim(step: number) {
    const sub = 5, dt = 1 / 12 / sub, L = this.len / this.n;
    for (let s = 0; s < sub; s++) {
      for (let i = 0; i <= this.n; i++) { const q = this.p[i], o = this.o[i], vel = q.clone().sub(o).multiplyScalar(this.drag); o.copy(q); q.add(vel); q.y += this.g * dt * dt; if (this.wind) q.x += n1(step * 0.4 + i * 0.3, 77) * this.wind * dt * dt; }
      for (let it = 0; it < 14; it++) {
        for (const [i, t] of this.pins) this.p[i].copy(t);
        for (let i = 0; i < this.n; i++) { const a = this.p[i], b = this.p[i + 1], d = b.clone().sub(a), l = d.length() || 1e-6, k = (l - L) / l * 0.5; d.multiplyScalar(k); a.add(d); b.sub(d); }
        if (this.stiff) for (let i = 0; i < this.n - 1; i++) { const a = this.p[i], b = this.p[i + 2], d = b.clone().sub(a), l = d.length() || 1e-6; if (l < 1.8 * L) { d.multiplyScalar((l - 1.9 * L) / l * 0.5 * this.stiff); a.add(d); b.sub(d); } }
      }
      for (let i = 0; i <= this.n; i++) { const q = this.p[i]; this.push?.(q); if (q.y < this.floor + this.r) { q.y = this.floor + this.r; const o = this.o[i]; o.x += (q.x - o.x) * 0.6; o.z += (q.z - o.z) * 0.6; } }
      for (const [i, t] of this.pins) this.p[i].copy(t);
    }
  }
  draw(taper = false) { this.tube.set(soften(this.p, this.n * 2, 2), (u) => this.r * (taper ? Math.min(1, (1 - u) * 6 + 0.15) : 1)); }
}

/** world-scaled UVs for boxes / planes */
export const boxUV = (g: THREE.BufferGeometry, tile: number, ox = 0) => {
  const p = g.attributes.position, n = g.attributes.normal, u = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)); const [a, b] = az >= ax && az >= ay ? [x, y] : ax >= ay ? [z, y] : [x, z]; u[i * 2] = a / tile + ox; u[i * 2 + 1] = b / tile + ox * 0.37; }
  g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); return g;
};
let bid = 1;
/** hand-cut box: slightly out of true */
export const box = (w: number, h: number, d: number, mat: THREE.Material, x = 0, y = 0, z = 0, tile = 1, r = 0.03) => {
  const g = new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)); const s = bid++, p = g.attributes.position; boxUV(g, tile, h1(s, 3));
  for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i); p.setX(i, X * (1 + (h1(s, 5) - 0.5) * 0.05 * Y / h) + (h1(s, 6) - 0.5) * 0.02 * Y); p.setY(i, Y + (h1(s, 7) - 0.5) * 0.02 * X); p.setZ(i, Z); }
  const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m;
};
/** draped cloth sheet with hanging folds; f(x,y) = extra depth */
export const sheet = (w: number, h: number, mat: THREE.Material, tile: number, f: (x: number, y: number) => number, seg = 60) => {
  const g = new THREE.PlaneGeometry(w, h, seg, seg); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, f(p.getX(i), p.getY(i)));
  const u = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { u[i * 2] = p.getX(i) / tile; u[i * 2 + 1] = p.getY(i) / tile; } g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m;
};
/** closed soft form described by a direction -> point function */
export const soft = (f: (th: number, ph: number) => V, mat: THREE.Material, W = 48, H = 32, ru = 4, rv = 2) => {
  const g = new THREE.SphereGeometry(1, W, H), p = g.attributes.position, u = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const a = u.getX(i), b = 1 - u.getY(i); const q = f(a * Math.PI * 2, b * Math.PI); p.setXYZ(i, q.x, q.y, q.z); u.setXY(i, a * ru, b * rv); }
  g.computeVertexNormals(); const N = g.attributes.normal; for (let j = 0; j <= H; j++) { const a = j * (W + 1), b = a + W, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = 1 / (Math.hypot(x, y, z) || 1); N.setXYZ(a, x * l, y * l, z * l); N.setXYZ(b, x * l, y * l, z * l); }
  const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m;
};
export const ball = (rx: number, ry: number, rz: number, mat: THREE.Material, tile = 0.5, lump = 0.04, seed = 1) => soft((t, p) => { const x = Math.sin(p) * Math.sin(t), y = Math.cos(p), z = Math.sin(p) * Math.cos(t); const k = 1 + lump * (Math.sin(x * 5 + seed) * Math.sin(y * 4 + seed * 2) + 0.5 * Math.sin(z * 7 + seed)); return v(x * rx * k, y * ry * k, z * rz * k); }, mat, 28, 18, Math.max(1, Math.round(6.28 * rx / tile)), Math.max(1, Math.round(3.14 * ry / tile)));
/** stray fibres that break up a silhouette */
export const fibres = (mesh: THREE.Mesh, count: number, len: number, color: number, seed = 1, thick = 0.02) => {
  const g = memo('fib', () => new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(v(0, 0, 0), v(0.1, 0.6, 0), v(0.55, 0.9, 0.1)), 4, 0.02, 3));
  const im = new THREE.InstancedMesh(g, threadMat(color), count), P = mesh.geometry.attributes.position, N = mesh.geometry.attributes.normal, r = rng(seed), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), m = new THREE.Matrix4();
  for (let i = 0; i < count; i++) { const k = Math.floor(r() * P.count); const n = v(N.getX(k), N.getY(k), N.getZ(k)).add(v(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(1.3)).normalize(); q.setFromUnitVectors(v(0, 1, 0), n); q2.setFromAxisAngle(v(0, 1, 0), r() * 6.28); q.multiply(q2); const l = len * (0.4 + r() * r() * 1.6), w = thick / 0.02 * len * 1.4; m.compose(v(P.getX(k), P.getY(k), P.getZ(k)), q, v(l, l, l).setZ(w * 0.7 + l * 0.3)); im.setMatrixAt(i, m); }
  im.frustumCulled = false; mesh.add(im); return im;
};
/** sew-through button, facing +z */
export const button = (r: number, color: number, thread = 0x6d1518, seed = 1) => {
  const G = new THREE.Group(); const pr = [[0, 0.1], [0.55, 0.1], [0.68, 0.2], [0.85, 0.24], [0.97, 0.16], [1, 0], [0.95, -0.12], [0, -0.12]].map(([a, b]) => new THREE.Vector2(a * r, b * r));
  const g = new THREE.LatheGeometry(pr.reverse(), 40); g.rotateX(Math.PI / 2); g.computeVertexNormals();
  const m = new THREE.Mesh(g, M('bt' + color, () => { const t = tex.card(); const q = new THREE.MeshStandardMaterial({ color, roughness: 0.62, map: t.map, normalMap: t.normal, side: THREE.DoubleSide }); q.normalScale.setScalar(0.35); return q; })); m.castShadow = m.receiveShadow = true; G.add(m);
  const hole = memo('hole', () => new THREE.CircleGeometry(1, 16)), dk = M('dk', () => new THREE.MeshBasicMaterial({ color: 0x050303 }));
  for (const [x, y] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) { const h = new THREE.Mesh(hole, dk); h.scale.setScalar(r * 0.13); h.position.set(x * r * 0.24, y * r * 0.24, r * 0.105); G.add(h); }
  const S = new Stitches(6, thread); for (let k = 0; k < 2; k++) for (let j = 0; j < 3; j++) S.put(v((j - 1) * r * 0.05, (j - 1) * r * -0.05 * (k ? -1 : 1), r * (0.16 + 0.03 * k)), v(1, k ? 1 : -1, 0), v(0, 0, 1), r * 0.72, 0.62); S.end(); G.add(S.mesh); G.userData.thread = S.mesh; return G;
};
