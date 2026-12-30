import * as THREE from 'three';
import { DynTube, Opening, Stitches, Thread, V, button, fibres, soft, soften, threadMat, v } from '../engine/geo';
import { clamp, h1, jit, lerp, n1, smooth } from '../engine/noise';
import { cloth, tex } from '../engine/textiles';
/** Bones are plain polylines, so joints may bend any way at all. order: armL armR legL legR spine */
export type MenderPose = { bones: V[][]; head: V; hq: THREE.Quaternion; build: number; open: number; spin: number; curl: number; spread: number; aim: [V, V] };
type Strand = { b: number; ph: number; wr: number; r: number; tube: DynTube; seed: number; w: number };
export class Mender {
  G = new THREE.Group(); ref = new DynTube(28, 3, threadMat(0)); strands: Strand[] = []; core: DynTube[] = []; head = new THREE.Group(); gap: Opening; lips: DynTube[]; st: Stitches; eyes: THREE.Group[] = []; fingers: DynTube[][] = []; hang: { t: Thread; b: number; i: number; q: V }[] = [];
  constructor(public floorAt: V) {
    const cols = [0x1c1817, 0x2a2220, 0x120f0f, 0x3a2a24, 0x5a1518], R = [0.075, 0.075, 0.095, 0.095, 0.2]; [11, 11, 11, 11, 20].forEach((n, b) => { for (let i = 0; i < n; i++) { const tube = new DynTube(28, 5, threadMat(cols[i % 9 === 4 ? 4 : i % 4]), 1, 30); this.strands.push({ b, ph: i / n * 6.283, wr: (i % 2 ? 1 : -1) * (1 + h1(i, b) * 2.2), r: lerp(0.014, 0.026, h1(i, b + 9)), tube, seed: i * 7 + b * 101, w: R[b] * (0.75 + 0.5 * h1(i, b + 3)) }); this.G.add(tube.mesh); } const c = new DynTube(28, 8, cloth(tex.felt(6), 0x141111, { fuzz: 1.2 }), 1, 6); this.core.push(c); this.G.add(c.mesh); });
    // sack head
    const sk = cloth(tex.burlap(), 0x7a6040, { bump: 1.3 }); const f = (d: V) => v(d.x * 0.36 * (1 - 0.22 * d.y), d.y * 0.56 + 0.02 * Math.sin(d.x * 9), d.z * 0.34 * (1 - 0.15 * d.y)); this.f = f;
    const hm = soft((t, p) => f(v(Math.sin(p) * Math.sin(t), Math.cos(p), Math.sin(p) * Math.cos(t))).multiplyScalar(1 + 0.03 * Math.sin(t * 9 + p * 4)), sk, 60, 40, 4, 3); fibres(hm, 260, 0.09, 0x6a5236, 5); this.head.add(hm);
    this.gap = new Opening(24, 10); this.head.add(this.gap.mesh);
    this.lips = [0, 1].map(() => { const t = new DynTube(24, 6, cloth(tex.burlap(), 0x8a6c48), 1, 8); this.head.add(t.mesh); return t; }); this.st = new Stitches(60, 0x0c0a0a); this.head.add(this.st.mesh);
    for (let i = 0; i < 11; i++) { const e = button(0.042 + 0.028 * h1(i, 6), [0xc9b78c, 0x9a3028, 0xa89878, 0xd8c8a0][i % 4], 0x120808); this.head.add(e); this.eyes.push(e); }
    // neck rope + needles
    const ndl = new THREE.MeshStandardMaterial({ color: 0xb9b6ae, roughness: 0.45, metalness: 0.35, normalMap: tex.card().normal, emissive: 0x15110f });
    for (let s = 0; s < 2; s++) { const F: DynTube[] = []; for (let i = 0; i < 6; i++) { const t = new DynTube(14, 7, ndl, 1, 1); F.push(t); this.G.add(t.mesh); } this.fingers.push(F); }
    this.G.add(this.head);
    for (let i = 0; i < 16; i++) { const t = new Thread(9, 0.35 + 0.7 * h1(i, 31), 0.007 + 0.005 * h1(i, 32), cols[i % 5]); t.g = -4; this.hang.push({ t, b: i % 5, i: 6 + Math.floor(h1(i, 33) * 20), q: v() }); this.G.add(t.mesh); }
  }
  f: (d: V) => V;
  pose(P: MenderPose, step: number) {
    const F: { p: V; n: V; b: V }[][] = P.bones.map((b) => { this.ref.set(soften(b, 28, 3), () => 0.01); return this.ref.frames.map((q) => ({ ...q })); });
    const fl = this.floorAt;
    for (const s of this.strands) { const k0 = h1(s.seed, 5) * 0.45; const fr = F[s.b]; const pts: V[] = []; for (let i = 0; i <= 28; i++) { const u = i / 28, up = s.b === 4 || s.b < 2 ? 0.25 : 0; const a = smooth(k0 + up + (s.b < 2 ? u : s.b === 4 ? 1 - u : 1 - u) * 0.18, k0 + up + 0.2 + (1 - 0) * 0.12 + 0.05 * u, P.build * 1.02); const an = s.ph + s.wr * u * 6.283, w = s.w * (1 + 0.35 * Math.sin(u * 3.14 * 2 + 1)) * (1 + 0.12 * n1(step * 0.5 + u * 4, s.seed)); const T = fr[i].p.clone().addScaledVector(fr[i].n, Math.cos(an) * w).addScaledVector(fr[i].b, Math.sin(an) * w); const wa = s.seed * 2.4 + u * (3 + h1(s.seed, 8) * 4), wr = 0.25 + 1.5 * h1(s.seed, 7) * (1 - 0.5 * u); const g = v(fl.x + Math.cos(wa) * wr + 0.1 * n1(step * 0.35 + u * 5, s.seed), fl.y + 0.02 + 0.03 * h1(s.seed, 4), fl.z + Math.sin(wa) * wr); const m = g.lerp(T, a); const arc = Math.sin(a * Math.PI); m.x += arc * 0.35 * Math.sin(u * 7 + step * 0.4 + s.seed); m.z += arc * 0.3 * Math.cos(u * 6 + step * 0.4 + s.seed); pts.push(m); } s.tube.set(pts, () => s.r); }
    this.core.forEach((c, b) => { const k = smooth(0.7, 1, P.build); c.mesh.visible = k > 0.02; c.set(F[b].map((q) => q.p), (u) => k * [0.05, 0.05, 0.065, 0.065, 0.15][b] * Math.sqrt(clamp(Math.sin(u * 3.14) * 5 + 0.1))); });
    const hs = smooth(0.62, 0.9, P.build); this.head.visible = hs > 0.01; this.head.scale.setScalar(Math.max(0.01, hs) * 1.35); this.head.position.copy(P.head); this.head.quaternion.copy(P.hq);
    // face seam
    const w = P.open * 0.5, pt = (s: number, i: number, off: number) => { const u = i / 24, el = lerp(1.05, -1.0, u), az = s * w * Math.pow(Math.sin(u * Math.PI), 0.8) * (1 + 0.12 * Math.sin(i * 2.2 + s)); const d = v(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)); return this.f(d).multiplyScalar(1.035).addScaledVector(d, off); }, edge = (s: number, off: number) => Array.from({ length: 25 }, (_, i) => pt(s, i, off));
    const L = edge(-1, 0.012), Q = edge(1, 0.012); this.gap.set((u, q) => pt(q * 2 - 1, Math.round(u * 24), 0.012));
    [L, Q].forEach((e, i) => this.lips[i].set(e, (u) => 0.02 * Math.sqrt(clamp(Math.sin(u * 3.14) * 4 + 0.1))));
    this.st.begin(); for (let i = 1; i < 24; i += 2) { const sp = L[i].distanceTo(Q[i]), n = L[i].clone().setX(0).normalize(), mid = L[i].clone().lerp(Q[i], 0.5).addScaledVector(n, 0.02); const pop = smooth(0.08 + 0.4 * Math.abs(i - 12) / 12, 0.2 + 0.4 * Math.abs(i - 12) / 12, P.open); if (pop < 0.5) this.st.put(mid, v(1, 0.25 * (h1(i, 2) - 0.5), 0), n, 0.12 + sp); else { this.st.put(L[i].clone().addScaledVector(n, 0.02), v(1, 0.8, 0), n, 0.1); this.st.put(Q[i].clone().addScaledVector(n, 0.02), v(1, -0.7, 0), n, 0.1); } } this.st.end();
    this.eyes.forEach((e, i) => { const row = Math.floor(i / 2), sd = i % 2 ? 1 : -1, el = 0.62 - row * 0.26, az = sd * (0.09 + 0.1 * h1(i, 3)) * (i > 9 ? 0.2 : 1), d = v(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)); e.position.copy(this.f(d)).multiplyScalar(1.05); e.rotation.set(jit(step, i, 0.12), 0.2 * n1(step * 0.4, i + 60), P.spin * (i % 2 ? 1 : -1.4) + i); e.scale.setScalar(Math.max(0.001, smooth(0.35 + 0.35 * h1(i, 9), 0.6 + 0.35 * h1(i, 9), P.open))); });
    // needle fingers
    this.fingers.forEach((Fg, s) => { const b = P.bones[s], end = b[b.length - 1], d = P.aim[s].clone().normalize(), sd = v(0, 0, 1).cross(d).normalize(), up = d.clone().cross(sd); const k = smooth(0.72, 1, P.build); Fg.forEach((t, i) => { t.mesh.visible = k > 0.02; const a = (i - 2.5) / 2.5, o = sd.clone().multiplyScalar(a * P.spread * (1 + 0.1 * n1(step * 0.6, i + s * 9))).addScaledVector(up, 0.15 * (i % 2)); const j1 = end.clone().addScaledVector(d, 0.28 * k).addScaledVector(o, 0.3 * k), l2 = (0.55 + 0.2 * (1 - Math.abs(a))) * k, dir = d.clone().addScaledVector(o, 0.5).addScaledVector(up, -P.curl * (0.8 + 0.4 * Math.sin(step * 0.7 + i * 1.3))).normalize(), tip = j1.clone().addScaledVector(dir, l2); t.set(soften([end.clone().addScaledVector(o, 0.06), j1, tip], 14, 1), (u) => 0.0125 * Math.min(1, (1 - u) * 2.2 + 0.03)); }); });
    for (const h of this.hang) { const f = F[h.b][h.i]; h.q.copy(f.p); }
    this.k = P.build; this.G.updateMatrixWorld(true);
  }
  k = 0;
  start() { for (const h of this.hang) { h.t.init(h.q, h.q.clone().add(v(0, -h.t.len, 0))); } }
  sim(st: number) { for (const h of this.hang) { h.t.pins.set(0, h.q); h.t.floor = this.floorAt.y; h.t.mesh.visible = this.k > 0.85; h.t.sim(st); } }
  draw() { for (const h of this.hang) h.t.draw(true); }
}
