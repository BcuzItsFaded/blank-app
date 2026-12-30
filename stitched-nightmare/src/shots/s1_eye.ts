import * as THREE from 'three';
import { Shot, spot } from '../engine/shot';
import { DynTube, Stitches, Thread, ball, button, fibres, sew, sheet, threadMat, v } from '../engine/geo';
import { h1, jit, key, n1 } from '../engine/noise';
import { cloth, tex } from '../engine/textiles';
/** THE EYE */
export const s1 = { id: 'eye', steps: 36, build(): Shot {
  const sc = new THREE.Scene(); sc.background = new THREE.Color(0x060404);
  const skin = cloth(tex.burlap(1536), 0xd8b98a, { bump: 1.3 }); const F = new THREE.Group(); sc.add(F);
  const base = (x: number, y: number) => -0.32 * (x * x * 0.5 + y * y * 0.32) + 0.035 * Math.exp(-((Math.hypot(x, y) - 0.95) ** 2) / 0.05) - 0.16 * Math.exp(-((x + 0.98 + 0.05 * Math.sin(y * 3)) ** 2) / 0.004) + 0.02 * n1(x * 3 + y * 2.3, 4) + 0.012 * Math.sin(Math.atan2(y, x) * 13) * Math.exp(-((Math.hypot(x, y) - 0.95) ** 2) / 0.03);
  const face = sheet(5, 6.6, skin, 1.5, base, 150); F.add(face); const p0 = (face.geometry.attributes.position.array as Float32Array).slice(); fibres(face, 420, 0.13, 0xc09f6c, 4, 0.012);
  const disc = ball(0.82, 0.85, 0.07, cloth(tex.felt(3), 0xc2ae8a), 0.9, 0.015); disc.position.z = 0.02; F.add(disc); fibres(disc, 260, 0.09, 0xcdbb98, 6, 0.012);
  const st = new Stitches(120, 0x3a2018); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283 + h1(i, 2) * 0.06; st.put(v(Math.cos(a) * 0.79, Math.sin(a) * 0.82, 0.05), v(Math.cos(a), Math.sin(a), -0.25), v(Math.cos(a) * 0.3, Math.sin(a) * 0.3, 1), 0.2 + h1(i, 3) * 0.05, 0.8); }
  sew(st, Array.from({ length: 16 }, (_, i) => { const y = -2.5 + i * 0.33; return { p: v(-0.98 - 0.05 * Math.sin(y * 3), y, base(-1.15, y) + 0.05), n: v(0, 0, 1) }; }), 0.36, 'whip', 5); st.end(); F.add(st.mesh);
  const B = button(0.55, 0x1a120f, 0x8a1c20); B.position.z = 0.13; F.add(B);
  const lid = new THREE.Mesh(new THREE.SphereGeometry(1, 60, 30, 0, 6.2832, 0, Math.PI / 2), cloth(tex.felt(5), 0x9a7c56, { side: THREE.DoubleSide })); lid.geometry.attributes.uv.array.forEach((q, i, a) => ((a as Float32Array)[i] = q * (i % 2 ? 1 : 4))); lid.scale.set(0.9, 0.93, 0.72); lid.position.z = -0.03; lid.castShadow = lid.receiveShadow = true; F.add(lid); fibres(lid, 260, 0.09, 0xa98a62, 8, 0.012);
  const brow = new DynTube(30, 8, threadMat(0x2a1a14), 1, 14); F.add(brow.mesh);
  const loose = new Thread(34, 3.5, 0.026, 0x8a1c20); loose.g = -5; loose.push = (q) => { const z = base(q.x, q.y) + 0.06 + (Math.hypot(q.x, q.y) < 0.85 ? 0.12 : 0); if (q.z < z) q.z = z; }; sc.add(loose.mesh);
  sc.add(new THREE.HemisphereLight(0x5a6a80, 0x1a0d08, 0.35)); const k = spot(sc, 0xffd9a8, 42, v(-2.6, 2.6, 3.2), v(0, 0, 0), 0.6); spot(sc, 0x88a4c8, 16, v(3.4, 0.6, 1.3), v(0, 0, 0), 0.7, 1, false);
  let spin = 0, gx = 0, gy = 0;
  return { scene: sc, aoR: 0.18,
    pose(s) { const t = s / 12, br = Math.sin(t * 2.6) * 0.5 + 0.5, P = face.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < P.count; i++) { const x = p0[i * 3], y = p0[i * 3 + 1]; P.setZ(i, p0[i * 3 + 2] + br * 0.05 * Math.exp(-(x * x + (y + 1) ** 2) * 0.4) + 0.008 * n1(x * 7 + y * 5 + Math.floor(s / 2) * 3.7, 9)); } P.needsUpdate = true; face.geometry.computeVertexNormals();
      spin = key(t, [[0.35, 0], [0.62, 0.55], [0.78, 0.5], [1.15, 1.62]], 0.25); gx = key(t, [[1.95, 0], [2.1, -0.17], [2.4, -0.17], [2.55, 0.02]]); gy = key(t, [[1.95, 0], [2.1, 0.1], [2.4, 0.1], [2.55, -0.02]]);
      B.rotation.set(-gy * 1.5 + jit(s, 3, 0.012), gx * 1.5 + jit(s, 4, 0.012), spin + jit(s, 1, 0.015)); B.position.set(gx, gy, 0.13 + key(t, [[2.55, 0], [2.95, 0.12]]));
      lid.rotation.x = key(t, [[0, -0.62], [1.38, -0.62], [1.55, 1.5], [1.66, 1.5], [1.9, -0.62], [2.55, -0.62], [2.8, -1.0]]) + jit(s, 2, 0.015);
      brow.set(Array.from({ length: 31 }, (_, i) => { const u = i / 30, x = -0.95 + u * 1.9, y = 1.28 + 0.16 * Math.sin(u * 3.1) + key(t, [[2.5, 0], [2.8, 0.14]]); return v(x, y, base(x, y) + 0.05); }), (u) => 0.06 * Math.sin(Math.max(0.12, u * 3.0)));
      const a = v(0.13, -0.13, 0.12).applyEuler(B.rotation).add(B.position), pull = key(t, [[1.6, 0], [3, 1]]); loose.pins.set(0, a); loose.pins.set(34, v(0.75 - pull * 0.3, -1.75 - pull * 1.1, 0.4)); },
    start() { loose.init(loose.pins.get(0)!, loose.pins.get(34)!, 3); for (let i = 0; i < 12; i++) loose.sim(0); }, sim(s) { loose.sim(s); }, draw() { loose.draw(); },
    camera(s, wide) { const t = s / 36; return { pos: v(0.35 - 0.3 * t, -0.25 + 0.2 * t, (wide ? 3.6 : 5.7) - 0.45 * t), at: v(0.05, 0.02, 0), fov: 32, roll: 0.05 - 0.07 * t, look: { focus: (wide ? 3.35 : 5.45) - 0.45 * t, aperture: 70, exposure: 1.05 * key(s, [[0, 0.25], [4, 1]]) * (h1(s, 88) > 0.93 ? 0.8 : 1), vig: 1 } }; } };
} };
