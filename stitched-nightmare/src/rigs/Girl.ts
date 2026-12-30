import * as THREE from 'three';
import { DynTube, Opening, Stitches, Thread, V, ball, bez, button, fibres, ik, sew, soft, soften, threadMat, v } from '../engine/geo';
import { clamp, h1, jit, lerp, n1, smooth } from '../engine/noise';
import { cloth, tex } from '../engine/textiles';
import { Limb } from './Limb';

export type GirlPose = {
  x: number; y: number; z: number; yaw: number; hipY: number; hipZ: number; lean: number; side: number; twist: number; hYaw: number; hPitch: number; hRoll: number;
  hl: V; hr: V; pl: V; pr: V; fl: V; fr: V; fpl: number; fpr: number; blink: number; gx: number; gy: number; spinL: number; spinR: number;
  open: number; curve: number; mw: number; brow: number; breath: number; skirt: V; cut: number; loose: number; tremble: number;
};
export const REST = (): GirlPose => ({ x: 0, y: 0, z: 0, yaw: 0, hipY: 0.72, hipZ: 0, lean: 0, side: 0, twist: 0, hYaw: 0, hPitch: 0, hRoll: 0, hl: v(0.36, 0.72, 0.06), hr: v(-0.36, 0.72, 0.06), pl: v(0.5, 0, -1), pr: v(-0.5, 0, -1), fl: v(0.13, 0.09, 0), fr: v(-0.13, 0.09, 0), fpl: 0, fpr: 0, blink: 0, gx: 0, gy: 0, spinL: 0, spinR: 0, open: 0, curve: -0.05, mw: 0.42, brow: 0.3, breath: 0, skirt: v(0, -1, 0), cut: 0, loose: 0, tremble: 0 });

const HR = 0.43;
export const headDir = (az: number, el: number) => v(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
export const headP = (d: V, off = 0) => { const lo = smooth(0.25, -0.7, d.y), k = HR + off; const seam = d.z > 0 ? 0.012 * Math.exp(-((d.x / 0.05) ** 2)) : 0; return v(d.x * (1.05 + 0.09 * lo) * k, d.y * 0.93 * k, d.z * (0.94 + 0.03 * lo) * (k - seam)); };
export const headN = (d: V) => v(d.x / 1.1, d.y / 0.93, d.z / 0.95).normalize();
const surf = (az: number, el: number, off = 0) => { const d = headDir(az, el); return { p: headP(d, off), n: headN(d) }; };

export type GirlOpts = { S?: number; hole?: { value: THREE.Vector4 }; hiRes?: boolean; mended?: boolean };
export class Girl {
  G = new THREE.Group(); head = new THREE.Group(); dress: DynTube; armL: Limb; armR: Limb; legL: Limb; legR: Limb; handL: THREE.Mesh; handR: THREE.Mesh; shoeL: THREE.Mesh; shoeR: THREE.Mesh; slL: THREE.Mesh; slR: THREE.Mesh; collar: DynTube;
  eyes: { G: THREE.Group; b: THREE.Group; lid: THREE.Mesh }[] = []; lipU: DynTube; lipD: DynTube; mst: Stitches; gap: Opening; brows: DynTube[]; hemSt: Stitches; threads: Thread[] = []; hairT: { t: Thread; a: V; b: V }[] = []; loose: { t: Thread; get: () => V }[] = []; S: number; P = REST(); wristL = v(); band?: DynTube;
  constructor(o: GirlOpts = {}) {
    const S = (this.S = o.S ?? 1); this.G.scale.setScalar(S);
    const skin = cloth(tex.burlap(o.hiRes ? 1536 : 512), 0xd8b98a, { bump: 1.1 }), dressM = cloth(tex.patchDress(), 0xffffff, { side: THREE.DoubleSide, hole: o.hole, fuzz: 1.1 }), sock = cloth(tex.stripe(), 0xffffff), shoe = cloth(tex.felt(2), 0x3a2622, { fuzz: 1.6 }), cream = cloth(tex.felt(3), 0xc9b592, { side: THREE.DoubleSide }), crim = cloth(tex.felt(4), 0x9a2a2a, { fuzz: 1.4 });
    // head
    const hm = soft((t, p) => headP(v(Math.sin(p) * Math.sin(t), Math.cos(p), Math.sin(p) * Math.cos(t))), skin, 72, 48, 5, 3); this.head.add(hm); fibres(hm, 260, 0.05, 0xb89a68, 3);
    const hs = new Stitches(420, 0x3a2018), line = (f: (t: number) => { p: V; n: V }, n: number) => Array.from({ length: n }, (_, i) => f(i / (n - 1)));
    sew(hs, line((t) => surf(0, lerp(-1.35, -0.55, t), 0), 9), 0.075, 'whip', 3); sew(hs, line((t) => surf(0.02, lerp(0.12, 0.62, t), 0), 8), 0.07, 'whip', 5);
    // cheek patch
    const paz = (a: number) => [0.72 + 0.27 * Math.cos(a) * (1 + 0.14 * Math.cos(4 * a + 0.4)), -0.42 + 0.21 * Math.sin(a) * (1 + 0.14 * Math.cos(4 * a + 0.4))];
    const pg = new THREE.BufferGeometry(), pp: number[] = [], pu: number[] = [], pi: number[] = []; for (let j = 0; j <= 6; j++) for (let i = 0; i <= 32; i++) { const [a, e] = paz(i / 32 * 6.283), k = j / 6, q = surf(lerp(0.72, a, k), lerp(-0.42, e, k), 0.004 + 0.009 * Math.sqrt(1 - k * k * 0.9)); pp.push(q.p.x, q.p.y, q.p.z); pu.push(a * k * 0.8, e * k * 0.8 + 0.3); if (j < 6 && i < 32) { const A = j * 33 + i; pi.push(A, A + 33, A + 1, A + 1, A + 33, A + 34); } }
    pg.setAttribute('position', new THREE.Float32BufferAttribute(pp, 3)); pg.setAttribute('uv', new THREE.Float32BufferAttribute(pu, 2)); pg.setIndex(pi); pg.computeVertexNormals(); const pm = new THREE.Mesh(pg, cloth(tex.cotton(), 0x8a4a3c, { side: THREE.DoubleSide })); pm.receiveShadow = true; this.head.add(pm);
    sew(hs, line((t) => { const [a, e] = paz(t * 6.283); return surf(a, e, 0.006); }, 22), 0.05, 'whip', 9);
    // eyes
    for (const s of [1, -1]) {
      const q = surf(s * 0.43, 0.02, -0.004), E = new THREE.Group(); E.position.copy(q.p); E.quaternion.setFromUnitVectors(v(0, 0, 1), q.n);
      const r = s > 0 ? 0.105 : 0.092; const disc = ball(r * 1.5, r * 1.55, 0.02, cream, 0.3, 0.02); E.add(disc); const es = new Stitches(24, 0x3a2018); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; es.put(v(Math.cos(a) * r * 1.43, Math.sin(a) * r * 1.48, 0.012), v(Math.cos(a), Math.sin(a), 0), v(0, 0, 1), 0.035); } es.end(); E.add(es.mesh);
      const b = button(r, s > 0 ? 0x17100e : 0x2a1712, 0x8a1c20); b.position.z = 0.028; E.add(b);
      const lid = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 10, 0, 6.2832, 0, Math.PI / 2), cloth(tex.felt(5), 0xa98a62, { side: THREE.DoubleSide })); lid.scale.set(r * 1.52, r * 1.55, r * 1.55); lid.castShadow = lid.receiveShadow = true; E.add(lid); this.head.add(E); this.eyes.push({ G: E, b, lid });
    }
    hs.end(); this.head.add(hs.mesh);
    const lip = threadMat(0x5a1518); this.lipU = new DynTube(20, 6, lip, 1, 12); this.lipD = new DynTube(20, 6, lip, 1, 12); this.mst = new Stitches(24, 0x2a1210);
    this.gap = new Opening(20); this.head.add(this.lipU.mesh, this.lipD.mesh, this.mst.mesh, this.gap.mesh);
    this.brows = [0, 1].map(() => { const t = new DynTube(10, 6, threadMat(0x2a1a14), 1, 8); this.head.add(t.mesh); return t; });
    // yarn hair: laid from a centre parting to two gathers
    const hair = threadMat(0x3b241b); const slerp = (a: V, b: V, t: number) => a.clone().lerp(b, t).normalize();
    { const T = new DynTube(30, 6, hair, 1, 9); T.set(Array.from({ length: 31 }, (_, i) => { const a = lerp(0.66, Math.PI + 0.55, i / 30); return headP(v(0.012 * Math.sin(i * 1.4), Math.sin(a), Math.cos(a)).normalize(), 0.02); }), () => 0.034); this.head.add(T.mesh); }
    for (const s of [1, -1]) { const g = headDir(s * 1.72, 0.02);
      for (let i = 0; i < 38; i++) { const k = i / 37, ang = lerp(0.62, Math.PI + 0.62, k); const st = v(s * (0.02 + 0.03 * h1(i, 14)), Math.sin(ang), Math.cos(ang)).normalize(), mid = slerp(st, headDir(s * 1.1, lerp(0.62, 0.3, Math.abs(k - 0.3))), k < 0.45 ? 0.55 : 0.35); const pts: V[] = []; for (let j = 0; j <= 18; j++) { const t = j / 18; const d = slerp(slerp(st, mid, t), slerp(mid, g, t), t); pts.push(headP(d, 0.016 + 0.016 * Math.sin(t * 3.14) + h1(i, 5) * 0.02 + 0.006 * Math.sin(j * 1.3 + i * 2.7))); } const T = new DynTube(18, 6, hair, 1, 5); T.set(pts, (u) => (0.019 + 0.009 * h1(i, 8)) * (1 + 0.12 * Math.sin(u * 30 + i))); this.head.add(T.mesh); }
      for (let i = 0; i < 4; i++) { const pts: V[] = []; for (let j = 0; j <= 10; j++) { const t = j / 10; const q = surf(s * (0.05 + i * 0.13 + t * (0.1 + 0.05 * i)), 0.78 - t * (0.3 - i * 0.02), 0.03 - 0.012 * t); pts.push(q.p); } const T = new DynTube(10, 6, hair, 1, 2); T.set(pts, (u) => 0.022 * (1 - 0.5 * u * u)); this.head.add(T.mesh); }
      const gp = headP(g, 0.03); for (const k of [-1, 1]) { const l = ball(0.1, 0.055, 0.035, crim, 0.3, 0.08, 3); l.position.copy(gp).add(v(s * 0.04, k * 0.07, 0.03)); l.rotation.z = k * s * 1.0 + 1.57; this.head.add(l); fibres(l, 20, 0.03, 0x9a2a2a, 6); } const c = ball(0.04, 0.04, 0.04, crim, 0.3); c.position.copy(gp).add(v(s * 0.05, 0, 0.04)); this.head.add(c);
      for (let i = 0; i < 6; i++) { const t = new Thread(7, (0.42 + 0.12 * h1(i, 9)) * S, 0.027 * S, 0x3b241b, hair); t.g = -7 * S; t.stiff = 0.5; this.threads.push(t); const a = gp.clone().add(v(s * 0.02 + 0.03 * Math.cos(i * 1.05), -0.02, 0.03 * Math.sin(i * 1.05))); this.hairT.push({ t, a, b: a.clone().add(v(s * 0.045, -0.04, 0)) }); }
    }
    this.G.add(this.head);
    // body
    this.dress = new DynTube(36, 64, dressM, 2, 1); this.G.add(this.dress.mesh); this.collar = new DynTube(6, 40, cream, 5, 0.5); this.G.add(this.collar.mesh); this.hemSt = new Stitches(60, 0xb7a27a); this.G.add(this.hemSt.mesh);
    this.armL = new Limb(skin, 0.068, 1.1); this.armR = new Limb(skin, 0.068, -1.1); this.legL = new Limb(sock, 0.085, 2.4, 0x2a1a16, 0x8d7550, 1); this.legR = new Limb(sock, 0.085, -2.4, 0x2a1a16, 0x8d7550, 1); this.G.add(this.armL.g, this.armR.g, this.legL.g, this.legR.g);
    const hand = (s: number) => { const h = ball(0.08, 0.1, 0.062, skin, 0.5, 0.05, 2); const th = ball(0.03, 0.052, 0.03, skin, 0.5); th.position.set(-s * 0.075, 0.02, 0.02); th.rotation.z = s * 0.7; h.add(th); fibres(h, 40, 0.035, 0xb89a68, 4); this.G.add(h); return h; }; this.handL = hand(1); this.handR = hand(-1);
    const sh = () => { const h = ball(0.1, 0.085, 0.16, shoe, 0.4, 0.05, 4); fibres(h, 60, 0.035, 0x4a3530, 7); this.G.add(h); return h; }; this.shoeL = sh(); this.shoeR = sh();
    const sl = () => { const h = ball(0.115, 0.12, 0.115, cloth(tex.patchDress(), 0xffffff, { fuzz: 1.1 }), 0.6, 0.07, 5); this.G.add(h); return h; }; this.slL = sl(); this.slR = sl();
    if (o.mended) { this.band = new DynTube(60, 6, threadMat(0x14100f), 1, 20); this.G.add(this.band.mesh); }
    for (let i = 0; i < 5; i++) { const t = new Thread(6, (0.14 + 0.12 * h1(i, 21)) * S, 0.0055 * S, [0x8d2a2a, 0xb7a27a][i % 2]); t.g = -5 * S; this.threads.push(t); const th = 3.0 + i * 0.85; this.loose.push({ t, get: () => this.dress.at(1, th, this.hemR(1, th)).p }); }
  }
  private sk = 1; bump = (u: number, th: number, r: number) => r;
  hemR(u: number, th: number) { const f = smooth(0.42, 1, u); return lerp(0.1, 0.205, smooth(0, 0.16, u)) * (1 - 0.04 * smooth(0.2, 0.42, u)) + f * 0.2 * this.sk + f * f * 0.028 * Math.sin(th * 8 + Math.sin(th * 2)) + 0.006 * Math.sin(u * 26 + th * 3); }
  addTo(sc: THREE.Object3D) { sc.add(this.G); for (const t of this.threads) sc.add(t.mesh); }
  pose(P: GirlPose, step: number) {
    this.P = P; const tr = (s: number) => jit(step, s, 0.01 * P.tremble), hr = this.G; hr.position.set(P.x, P.y, P.z); hr.rotation.y = P.yaw + jit(step, 4, 0.006);
    const hip = v(tr(1), P.hipY + tr(2), P.hipZ), R = new THREE.Quaternion().setFromEuler(new THREE.Euler(P.lean + jit(step, 5, 0.008), P.twist, P.side)), up = (x: number, y: number, z = 0) => v(x, y, z).applyQuaternion(R).add(hip); const br = P.breath * 0.012;
    const neck = up(0, 0.6 + br), sd = P.skirt.clone().normalize(), sk = sd.clone().multiplyScalar(0.4).add(hip); this.sk = 1 - 0.8 * smooth(0.35, 0.9, sd.z);
    const legs = ([[1, P.fl], [-1, P.fr]] as [number, V][]).map(([q, f]) => soften(ik(up(q * 0.11, 0.02), f, 0.34, 0.34, v(q * 0.12, 0.1, 1)), 24, 1)); const path = soften([neck, up(0, 0.3), hip.clone(), sk], 36, 6); 
    // legs push the skirt out: widen each ring to clear whatever part of the leg is level with it
    const push = path.map((c, i) => { const t = path[Math.min(36, i + 1)].clone().sub(path[Math.max(0, i - 1)]).normalize(), n = v(1, 0, 0).addScaledVector(t, -t.x).normalize(), b = t.clone().cross(n); return legs.map((L) => { let r = 0, th = 0; for (const p of L) { const d = p.clone().sub(c); if (Math.abs(d.dot(t)) < 0.13) { const x = d.dot(n), y = d.dot(b), h = Math.hypot(x, y) + 0.135; if (h > r) { r = h; th = Math.atan2(y, x); } } } return { th, r }; }); });
    const bump = (u: number, th: number, r: number) => { if (sd.z > 0.5) return r; let o = r; for (const k of push[Math.round(clamp(u) * 36)]) { const d = Math.abs(((th - k.th + Math.PI * 3) % (Math.PI * 2)) - Math.PI); o = Math.max(o, r + Math.max(0, k.r - r) * Math.exp(-((d / 0.62) ** 4)) * smooth(0.4, 0.54, u)); } return o; }; this.bump = bump;
    this.dress.set(path, (u, th) => bump(u, th, this.hemR(u, th)) * (1 + 0.012 * n1(u * 6 + th * 2 + (step % 3) * 5, 61)) * (1 + br * 3 * Math.exp(-(((u - 0.25) / 0.15) ** 2))), v(1, 0, 0));
    this.hemSt.begin(); for (let i = 0; i < 52; i += 1) { const th = i / 52 * 6.283, q = this.dress.at(0.95, th, bump(0.95, th, this.hemR(0.95, th)) + 0.003); const tan = q.t.clone().cross(q.n); if (i % 2) this.hemSt.put(q.p, tan, q.n, 0.05); } this.hemSt.end();
    const cp: V[] = []; for (let i = 0; i <= 6; i++) cp.push(neck.clone().lerp(up(0, 0.545 + br), i / 6)); this.collar.set(cp, (u, th) => lerp(0.1, 0.205 + 0.022 * Math.abs(Math.sin(th * 5)), Math.sqrt(u)), v(1, 0, 0));
    const head = this.head; head.position.copy(neck).add(v(tr(3), 0.36, 0.02).applyQuaternion(R.clone().slerp(new THREE.Quaternion(), 0.3))); head.quaternion.copy(R).slerp(new THREE.Quaternion(), 0.5).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(P.hPitch + tr(6) * 2, P.hYaw + tr(7) * 2, P.hRoll + jit(step, 8, 0.008), 'YXZ')));
    const arm = (L: Limb, H: THREE.Mesh, sl: THREE.Mesh, s: number, tg: V, pole: V, cut: number, loose: number) => { const a = up(s * 0.19, 0.49 + br), t = tg.clone().add(v(tr(9 + s), tr(12 + s), 0)); const j = ik(a, t, 0.31, 0.31, pole); L.set(j, step, cut, loose, 5 + s); sl.position.copy(a).add(v(s * 0.015, -0.01, 0)); sl.quaternion.copy(R); const d = j[2].clone().sub(j[1]).normalize(); H.position.copy(j[2]).addScaledVector(d, 0.05); H.quaternion.setFromUnitVectors(v(0, -1, 0), d); return j; };
    const jl = arm(this.armL, this.handL, this.slL, 1, P.hl, P.pl, P.cut, P.loose); arm(this.armR, this.handR, this.slR, -1, P.hr, P.pr, 0, 0); this.wristL.copy(jl[2]); if (this.band) { const d = jl[2].clone().sub(jl[1]).normalize(), n = v(1, 0, 0).addScaledVector(d, -d.x).normalize(), b = d.clone().cross(n); this.band.set(Array.from({ length: 61 }, (_, i) => { const a = i / 60 * 6.283 * 4; return jl[2].clone().addScaledVector(d, -0.05 + i / 60 * 0.06).addScaledVector(n, Math.cos(a) * 0.064).addScaledVector(b, Math.sin(a) * 0.064); }), () => 0.011); }
    const leg = (L: Limb, H: THREE.Mesh, s: number, t: V, fp: number) => { const j = ik(up(s * 0.11, 0.02), t, 0.34, 0.34, v(s * 0.12, 0.1, 1)); L.set(j, step, 0, 0, 9 + s); H.position.copy(j[2]).add(v(0, -0.02, 0.06).applyAxisAngle(v(1, 0, 0), fp)); H.rotation.set(fp, s * 0.15, 0); }; leg(this.legL, this.shoeL, 1, P.fl, P.fpl); leg(this.legR, this.shoeR, -1, P.fr, P.fpr);
    // face
    this.eyes.forEach((e, i) => { e.b.rotation.z = i ? P.spinR : P.spinL; const r = i ? 0.092 : 0.105; e.b.position.set(P.gx * r * 0.5 + jit(step, 30 + i, 0.003 * P.tremble), P.gy * r * 0.5, 0.028); e.lid.rotation.x = lerp(-0.95, 1.52, clamp(P.blink)); });
    const lipc = (sg: number, off: number) => { const o: V[] = []; for (let i = 0; i <= 20; i++) { const u = i / 10 - 1, k = 1 - u * u; o.push(surf(u * P.mw * 0.5 * (1 - 0.25 * P.open), -0.42 + P.curve * u * u + sg * P.open * 0.2 * Math.pow(k, 0.7) + 0.012 * Math.sin(i * 1.7) + jit(step * 21 + i, 40, 0.012 * P.tremble), off).p); } return o; };
    const lu = lipc(1, 0.004), ld = lipc(-1, 0.004); this.lipU.set(lu, () => 0.0095); this.lipD.set(ld, () => 0.0095); const el = (sg: number, i: number) => { const u = i / 10 - 1; return -0.42 + P.curve * u * u + sg * P.open * 0.2 * Math.pow(1 - u * u, 0.7); }; this.gap.set((u, w) => { const i = Math.round(u * 20); return surf((i / 10 - 1) * P.mw * 0.5 * (1 - 0.25 * P.open), lerp(el(1, i), el(-1, i), w), 0.004).p; }); this.gap.mesh.visible = P.open > 0.03;
    this.mst.begin(); for (let i = 1; i < 20; i += 2) { const q = surf((i / 10 - 1) * P.mw * 0.5, -0.42, 0); const a = lu[i], b = ld[i], sp = a.distanceTo(b); if (sp < 0.05) this.mst.put(a.clone().add(b).multiplyScalar(0.5).addScaledVector(q.n, 0.004), v(0.15 * (h1(i, 3) - 0.5), 1, 0), q.n, 0.055 + sp); else { this.mst.put(a.clone().addScaledVector(q.n, 0.003), v(0.2, 1, 0), q.n, 0.045); this.mst.put(b.clone().addScaledVector(q.n, 0.003), v(-0.2, 1, 0), q.n, 0.045); } } this.mst.end();
    this.brows.forEach((b, i) => { const s = i ? -1 : 1, o: V[] = []; for (let j = 0; j <= 10; j++) { const u = j / 10; o.push(surf(s * lerp(0.24, 0.66, u), 0.4 + P.brow * lerp(0.14, -0.08, u) + 0.05 * Math.sin(u * 3.14), 0.008).p); } b.set(o, (u) => 0.013 * (1 - 0.5 * u)); });
    this.G.updateMatrixWorld(true);
  }
  world(p: V) { return this.G.localToWorld(p.clone()); }
  pins() { for (const h of this.hairT) { h.t.pins.set(0, this.head.localToWorld(h.a.clone())); h.t.pins.set(1, this.head.localToWorld(h.b.clone())); } for (const l of this.loose) l.t.pins.set(0, this.world(l.get())); }
  start() { this.pins(); for (const t of this.threads) { const a = t.pins.get(0)!; t.init(a, a.clone().add(v(0, -t.len, 0))); t.p.forEach((p, i) => { p.x = a.x + i * 0.01 * this.S; p.z = a.z; }); t.o = t.p.map((q) => q.clone()); for (let i = 0; i < 14; i++) t.sim(0); } }
  sim(step: number) { this.pins(); const c = this.head.localToWorld(v()), R = 0.44 * this.S; for (const h of this.hairT) h.t.push = (p) => { const d = p.clone().sub(c), l = d.length(); if (l < R) p.copy(c).addScaledVector(d, R / l); }; for (const t of this.threads) t.sim(step); }
  draw() { this.hairT.forEach((h) => h.t.draw(true)); this.loose.forEach((l) => l.t.draw()); }
}
/** walk/run cycle: returns foot + hand + hip offsets for phase (cycles) */
export const gait = (ph: number, stride: number, lift: number, hipY: number) => {
  const f = (p: number) => { p = ((p % 1) + 1) % 1; return p < 0.5 ? { z: lerp(stride, -stride, p * 2), y: 0.09, r: lerp(-0.25, 0.35, smooth(0.25, 0.5, p)) } : { z: lerp(-stride, stride, smooth(0.5, 1, p)), y: 0.09 + lift * Math.sin((p - 0.5) * 2 * Math.PI), r: lerp(0.6, -0.3, (p - 0.5) * 2) }; };
  const a = f(ph), b = f(ph + 0.5); return { fl: v(0.12, a.y, a.z), fr: v(-0.12, b.y, b.z), fpl: a.r, fpr: b.r, hip: hipY - 0.025 * Math.cos(ph * 4 * Math.PI), sw: Math.sin(ph * 2 * Math.PI) };
};
export { bez };
