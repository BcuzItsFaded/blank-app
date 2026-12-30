import * as THREE from 'three';
import { Shot, spot } from '../engine/shot';
import { DynTube, Opening, Stitches, Thread, V, ball, fibres, sheet, threadMat, v } from '../engine/geo';
import { h1, jit, key, n1, smooth } from '../engine/noise';
import { cloth, tex } from '../engine/textiles';
/** THE WRIST */
export const s3 = { id: 'wrist', steps: 30, build(): Shot {
  const sc = new THREE.Scene(); sc.background = new THREE.Color(0x050304); const skin = cloth(tex.burlap(1536), 0xd8b98a, { bump: 1.3 }), A = new THREE.Group(); A.rotation.z = -0.95; sc.add(A);
  const arm = new DynTube(80, 72, skin, 3, 4); A.add(arm.mesh); const hand = ball(0.72, 0.62, 0.52, skin, 1.4, 0.05, 2); hand.position.set(1.75, 0, 0); A.add(hand); fibres(hand, 200, 0.1, 0xb89a68, 4, 0.012); const th = ball(0.42, 0.21, 0.21, skin, 1.4); th.position.set(1.55, 0.66, 0.12); th.rotation.z = 0.8; A.add(th);
  const slv = new DynTube(20, 60, cloth(tex.patchDress(), 0xffffff, { side: THREE.DoubleSide, fuzz: 1.2 }), 2, 0.8); A.add(slv.mesh);
  const gap = new Opening(40, 10); A.add(gap.mesh);
  const lips = [0, 1].map(() => { const t = new DynTube(40, 8, cloth(tex.burlap(), 0x9a7b52), 1, 10); A.add(t.mesh); return t; }); const st = new Stitches(40, 0xa01f24); A.add(st.mesh);
  const bg = sheet(14, 16, cloth(tex.patchQuilt(), 0x6a6a72), 3, (x, y) => 0.3 * Math.sin(x * 2 + y)); bg.position.z = -3.5; sc.add(bg);
  const ph = new Thread(44, 4.6, 0.036, 0xa01f24); ph.g = -6; sc.add(ph.mesh); const fr: Thread[] = []; for (let i = 0; i < 8; i++) { const t = new Thread(8, 0.35 + 0.3 * h1(i, 3), 0.012, 0xb89a68); t.g = -5; fr.push(t); sc.add(t.mesh); }
  sc.add(new THREE.HemisphereLight(0x5a6c88, 0x1a0d08, 0.4)); spot(sc, 0xffc98f, 46, v(-2.8, 3, 3.6), v(0, 0, 0), 0.6); spot(sc, 0x8fb0dc, 26, v(3.2, 2.4, 0.6), v(0, 0, 0), 0.7, 1, false);
  const r0 = 0.5, X = (u: number) => -1.1 + u * 2.1; let edge: V[][] = []; const N = 11, popT = (i: number) => 0.25 + (N - 1 - i) * 0.155;
  return { scene: sc, aoR: 0.15,
    pose(s) { const t = s / 12; A.position.set(jit(s, 1, 0.012), jit(s, 2, 0.012), 0); A.rotation.x = 0.12 + jit(s, 3, 0.02) + 0.03 * Math.sin(t * 4);
      const op = (x: number) => { let o = 0; for (let i = 0; i < N; i++) { const xi = X((i + 0.5) / N); o += smooth(popT(i), popT(i) + 0.3, t) * Math.exp(-(((x - xi) / 0.17) ** 2)); } return Math.min(1, o * 0.62) * (0.8 + 0.2 * smooth(1.2, 2.4, t)) * smooth(-1.25, -0.9, x) * smooth(1.12, 0.85, x); };
      const rr = (x: number, a: number) => r0 * (1 + 0.12 * smooth(0.2, -2, x) - 0.12 * Math.exp(-(((x - 1.15) / 0.2) ** 2))) * (1 + 0.014 * Math.sin(x * 19 + a * 3) + 0.012 * n1(x * 6 + a * 2 + Math.floor(s / 2) * 3, 5));
      arm.set(Array.from({ length: 81 }, (_, i) => v(-3 + i * 0.056, 0, 0)), (u, a) => { const x = -3 + u * 4.48; const d = Math.abs(((a - Math.PI / 2 + Math.PI * 3) % (Math.PI * 2)) - Math.PI); return rr(x, a) * (1 - 0.1 * Math.exp(-((d / 0.13) ** 2)) * (1 - op(x)) + 0.07 * op(x) * Math.exp(-(((d - 0.5) / 0.25) ** 2))); }, v(0, 1, 0));
      slv.set(Array.from({ length: 21 }, (_, i) => v(-3.2 + i * 0.085, 0, 0)), (u, a) => 0.66 + 0.1 * u + 0.05 * Math.sin(a * 7) * u, v(0, 1, 0));
      const ept = (k: number, i: number) => { const x = X(i / 40), a = k * op(x) * 0.52 * (1 + 0.1 * Math.sin(i * 1.9 + k)); const q = rr(x, 1.57) * 1.0; return v(x, Math.sin(a) * q, Math.cos(a) * q + 0.015); }; edge = [1, -1].map((k) => Array.from({ length: 41 }, (_, i) => ept(k, i))); gap.set((u, w) => ept(1 - 2 * w, Math.round(u * 40)).add(v(0, 0, 0.03)));
      lips.forEach((l, k) => l.set(edge[k], (u) => 0.048 * Math.sqrt(Math.min(1, Math.sin(u * 3.14) * 5 + 0.1)) * (1 + 0.2 * Math.sin(u * 40))));
      st.begin(); for (let i = 0; i < N; i++) { const x = X((i + 0.5) / N), q = Math.round((i + 0.5) / N * 40), a = edge[0][q], b = edge[1][q], pop = (t - popT(i)) / 0.42; if (pop < 0) st.put(a.clone().lerp(b, 0.5).add(v(0, 0, 0.045)), v(0.35, 1, 0), v(0, 0, 1), 0.3 + a.distanceTo(b), 0.75); else if (pop < 1) st.put(v(x + pop * 0.5, 0.1 + pop * 0.7 - pop * pop * 1.1, 0.6 + pop * 0.7), v(Math.cos(pop * 5 + i), Math.sin(pop * 5 + i), 0.4), v(0, 0.3, 1), 0.3 * (1 - pop * 0.5), 0.75); } st.end();
      A.updateMatrixWorld(true); let front = N - 1; for (let i = 0; i < N; i++) if (t > popT(i)) front = Math.min(front, i); const src = A.localToWorld(v(X((front + 0.5) / N), 0, 0.46)); const tug = key(t, [[0, 0], [0.3, 0.5], [2.5, 1.4]]) + 0.12 * Math.sin(t * 13); ph.pins.set(0, src); ph.pins.set(44, v(1.9 + tug * 0.4, -3.0 - tug * 0.5, 1.4));
      fr.forEach((f, i) => { const k = i % 2, q = 4 + i * 4; f.pins.set(0, A.localToWorld(edge[k][q].clone())); f.mesh.visible = t > popT(Math.floor(q / 40 * N)); }); },
    start() { ph.init(ph.pins.get(0)!, ph.pins.get(44)!, 2); fr.forEach((f) => f.init(f.pins.get(0)!, f.pins.get(0)!.clone().add(v(0, -f.len, 0.1)))); for (let i = 0; i < 10; i++) ph.sim(0); }, sim(s) { ph.sim(s); fr.forEach((f) => f.sim(s)); }, draw() { ph.draw(); fr.forEach((f) => f.draw(true)); },
    camera(s, wide) { const t = s / 30; return { pos: v(-0.5 + 0.55 * t, 0.35 - 0.2 * t, (wide ? 4.2 : 6.0) - 0.7 * t), at: v(0.05, -0.05, 0.2), fov: 32, roll: 0.03 - 0.05 * t, look: { focus: (wide ? 3.7 : 5.5) - 0.7 * t, aperture: 80, exposure: 1.1 } }; } };
} };
