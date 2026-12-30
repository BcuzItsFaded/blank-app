import * as THREE from 'three';
import { DynTube, Stitches, V, ball, box, button, fibres, sew, sheet, soften, threadMat, v } from '../engine/geo';
import { h1, lerp, n1 } from '../engine/noise';
import { cloth, tex } from '../engine/textiles';
import { mats } from './Bedroom';
export class Portrait {
  G = new THREE.Group(); eyes: { b: THREE.Group; r: number }[] = []; mouth = new DynTube(16, 6, threadMat(0x3a1012), 1, 10); st = new Stitches(12, 0x1a0d0c); head = new THREE.Group();
  constructor(i: number, m: ReturnType<typeof mats>) {
    const w = 0.78, h = 1.02, G = this.G; G.add(box(w, h, 0.03, [m.char, m.crim, m.char][i % 3], 0, 0, 0, 0.6)); for (const k of [-1, 1]) G.add(box(0.09, h + 0.12, 0.09, m.card, k * w / 2, 0, 0.03, 0.6), box(w + 0.12, 0.09, 0.09, m.card, 0, k * h / 2, 0.035, 0.6));
    const sk = cloth(tex.burlap(), [0xb89a6e, 0x9a8468, 0xc7ab7c, 0x8a6e50][i % 4]), sh = ball(0.3, 0.2, 0.08, [m.crim, m.cotton, m.quilt][i % 3], 0.5, 0.05, i); sh.position.set(0, -0.36, 0.04); G.add(sh);
    const H = this.head; H.position.set(0, 0.04, 0.07); const hb = ball(0.24 + 0.03 * h1(i, 3), 0.27, 0.1, sk, 0.5, 0.05, i); fibres(hb, 60, 0.04, 0xa88a5c, i); H.add(hb);
    for (const s of [-1, 1]) { const r = 0.055 + 0.018 * h1(i * 2 + s, 5), dc = ball(r * 1.55, r * 1.55, 0.015, cloth(tex.felt(3), 0xc9b592), 0.3); dc.position.set(s * 0.1, 0.04, 0.09); H.add(dc); const b = button(r, [0x17100e, 0x3a1512, 0x2a241f][(i + (s > 0 ? 1 : 0)) % 3], 0x8a1c20); b.position.set(s * 0.1, 0.04, 0.11); H.add(b); this.eyes.push({ b, r }); }
    for (let k = 0; k < 13; k++) { const a = lerp(-0.35, 3.5, k / 12), t = new DynTube(8, 5, threadMat([0x2a1a14, 0x5a4a3a, 0x3a1a14][i % 3]), 1, 8); t.set(Array.from({ length: 9 }, (_, j) => { const u = j / 8; return v(Math.cos(a) * (0.2 + 0.09 * u + 0.03 * h1(k, i)), Math.sin(a) * (0.23 + 0.08 * u) + (i % 2 ? -0.14 * u * u : 0), 0.05 - 0.03 * u); }), () => 0.02); H.add(t.mesh); }
    H.add(this.mouth.mesh, this.st.mesh); G.add(H);
  }
  set(gx: number, gy: number, spin: number, smile: number, step: number, tilt = 0) {
    this.eyes.forEach(({ b, r }, i) => { b.position.set((i ? 1 : -1) * 0.1 + gx * r * 0.55, 0.04 + gy * r * 0.55, 0.112); b.rotation.set(-gy * 0.3, gx * 0.4, spin * (i ? 1 : -1)); }); this.head.rotation.z = tilt;
    const w = lerp(0.07, 0.17, smile), P = Array.from({ length: 17 }, (_, i) => { const u = i / 8 - 1; return v(u * w, -0.12 + lerp(-0.02, 0.1, smile) * u * u, 0.1 - 0.025 * u * u * smile); }); this.mouth.set(P, () => 0.011); this.st.begin(); for (let i = 1; i < 17; i += 2) this.st.put(P[i].clone().add(v(0, 0, 0.008)), v(0.1, 1, 0), v(0, 0, 1), lerp(0.035, 0.085, smile)); this.st.end();
  }
}
/** long felt hand that inches along a wall */
export class ShadowHand {
  G = new THREE.Group(); F: DynTube[] = []; arm: DynTube; palm: THREE.Mesh;
  constructor(public x: number) { const m = cloth(tex.felt(6), 0x070606, { fuzz: 0.5 }); for (let i = 0; i < 7; i++) { const t = new DynTube(16, 8, m, 1, 3); this.F.push(t); this.G.add(t.mesh); } this.arm = new DynTube(30, 10, m, 1, 8); this.G.add(this.arm.mesh); this.palm = ball(0.05, 0.24, 0.27, m, 0.4, 0.1, 3); this.G.add(this.palm); }
  set(z: number, y: number, step: number, k: number) {
    this.G.visible = k > 0.01; const x = this.x, c = v(x, y + 0.04 * n1(step * 0.4, 2), z); this.palm.position.copy(c);
    this.arm.set(soften([c, v(x, y + 0.45 + 0.1 * Math.sin(step * 0.3), z - 1.3), v(x, y - 0.2, z - 2.8), v(x, y + 0.5, z - 5)], 30, 6), (u) => 0.085 + 0.03 * u, v(1, 0, 0), 0.35);
    this.F.forEach((t, i) => { const a = lerp(-1.75, 1.75, i / 6), st = 0.55, ph = z / st + i * 0.37, pl = (Math.floor(ph) - ph + Math.min(1, ((ph % 1) + 1) % 1 * 3) - 0.1) * st * 0.8, L = 0.85 - 0.22 * Math.abs(a) / 1.75; const tip = v(x, y + Math.sin(a) * L, z + Math.cos(a) * L + pl * 0.8), mid = c.clone().lerp(tip, 0.5).add(v(0, Math.sin(a + 0.9) * 0.2, 0.18 * Math.cos(a) + 0.08)); t.set(soften([c, mid, tip], 16, 2), (u) => 0.055 * (1 - 0.75 * u) + 0.012 * Math.exp(-(((u - 0.5) / 0.08) ** 2)), v(1, 0, 0), 0.4); });
  }
}
export class Corridor {
  G = new THREE.Group(); ps: { p: Portrait; pos: V; k: number }[] = []; W = 1.45;
  constructor(portraits = true) {
    const m = mats(), W = this.W, G = this.G, s = new Stitches(500, 0xc9b48c);
    for (const k of [-1, 1]) { const w = sheet(22, 4.4, m.wall, 2.1, (x, y) => 0.035 * Math.sin(x * 4.2) + 0.03 * n1(x * 2 + y * 2, 9), 140); w.position.set(k * W, 2.1, -4); w.rotation.y = -k * Math.PI / 2; G.add(w); G.add(box(0.07, 0.24, 22, m.cardD, k * (W - 0.05), 0.12, -4), box(0.05, 0.08, 22, m.cardD, k * (W - 0.04), 1.02, -4)); for (let i = 0; i < 6; i++) sew(s, Array.from({ length: 12 }, (_, j) => ({ p: v(k * (W - 0.06), 1.15 + j * 0.24, 2.6 - i * 2.4 + 0.02 * Math.sin(j)), n: v(-k, 0, 0) })), 0.13, 'whip', i); }
    for (let i = 0; i < 26; i++) G.add(box(3.1, 0.07, 0.7, m.floor, 0, -0.035 + 0.01 * h1(i, 2), 5 - i * 0.72, 0.8, 0.015));
    const run = sheet(1.25, 20, cloth(tex.felt(4), 0x541619, { fuzz: 0.15 }), 0.9, (x, y) => 0.012 * n1(y * 3 + x, 4), 60); run.rotation.x = -Math.PI / 2; run.position.set(0, 0.022, -4); G.add(run); for (const k of [-1, 1]) sew(s, Array.from({ length: 70 }, (_, j) => ({ p: v(k * 0.57, 0.035, 4 - j * 0.2), n: v(0, 1, 0) })), 0.14, 'run', 5);
    const ce = sheet(3.1, 22, m.burl, 1, (x, y) => -0.12 * Math.cos(x * 1.8) + 0.04 * Math.sin(y * 3), 60); ce.rotation.x = Math.PI / 2; ce.position.set(0, 4.1, -4); G.add(ce);
    if (portraits) for (let i = 0; i < 10; i++) { const k = i % 2 ? 1 : -1, p = new Portrait(i, m), pos = v(k * (W - 0.2), 2.0 + 0.32 * (h1(i, 4) - 0.5) + (i % 4 > 1 ? 0.5 : 0), 1.6 - i * 0.95); p.G.position.copy(pos); p.G.rotation.y = -k * 0.95; p.G.rotation.z = 0.08 * (h1(i, 7) - 0.5); G.add(p.G); this.ps.push({ p, pos, k }); }
    s.end(); G.add(s.mesh);
  }
}
