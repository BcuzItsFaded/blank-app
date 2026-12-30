import * as THREE from 'three';
import { Shot, mist, spot } from '../engine/shot';
import { DynTube, Stitches, Thread, sheet, threadMat, v } from '../engine/geo';
import { clamp, h1, jit, key, lerp, n1, smooth } from '../engine/noise';
import { cloth, tex } from '../engine/textiles';
import { Bedroom, DOOR } from '../rigs/Bedroom';
import { Girl, REST } from '../rigs/Girl';
import { SIT } from './s2_bedroom';
const S = 17, HY = 1.0, OFF = -(HY * S - 1.85);
/** THE CHEST */
export const s7 = { id: 'chest', steps: 96, build(): Shot {
  const sc = new THREE.Scene(); sc.background = new THREE.Color(0x070506); const R = new Bedroom(); sc.add(R.G); R.door.rotation.y = 0; (R.glass.material as THREE.MeshBasicMaterial).color.set(0xd9b98a); const g = new Girl({ mended: true }); g.addTo(sc);
  const hole = { value: new THREE.Vector4(0, HY, 0.1, 0.16) }; const B = new Girl({ S, hole, hiRes: true }); B.addTo(sc);
  const rimM = cloth(tex.cotton(), 0xa08a68), rims = [0, 1].map(() => { const t = new DynTube(40, 8, rimM, 1, 8); B.G.add(t.mesh); return t; }), sn = new Stitches(60, 0x15100f); B.G.add(sn.mesh);
  const needle = new DynTube(8, 8, new THREE.MeshStandardMaterial({ color: 0xa8a49c, metalness: 0.7, roughness: 0.4, emissive: 0x15110f }), 1, 1); B.G.add(needle.mesh); const yarn = new Thread(18, 0.42 * S, 0.0065 * S, 0x15100f); yarn.g = -30; sc.add(yarn.mesh);
  const pull = new Thread(40, 2.15 * S, 0.0085 * S, 0xa01f24); pull.g = -70; sc.add(pull.mesh);
  const bg = sheet(90, 90, cloth(tex.patchQuilt(), 0x5a5560), 17, (x, y) => 0.9 * Math.sin(x * 0.5 + Math.sin(y * 0.2))); bg.position.set(0, 6, -20); sc.add(bg);
  sc.add(new THREE.HemisphereLight(0x7a7a80, 0x2a1a12, 0.55)); const sun = spot(sc, 0xffd9a0, 60, v(-2.0, 3.6, 2.6), v(0, 0.9, -0.6), 0.75, 1), big = spot(sc, 0xffc088, 1050, v(-20, 24, 32), v(0, 8, 0), 0.5, 0.8), cool = spot(sc, 0x86a4d8, 1500, v(24, 18, -8), v(0, 8, 0), 0.6, 1, false), fill = spot(sc, 0xffb070, 380, v(8, -4, 30), v(0, 9, 0), 0.6, 1, false); const fog = mist(sc, 8, v(14, 5, 3), v(0, -2, 8), 17, 0x9a9088, 0.045);
  spot(sc, 0x7088b0, 900, v(-10, 26, 4), v(6, 6, -20), 0.9, 1, false);
  const th = new Thread(20, 1.3, 0.011, 0x14100f); th.floor = 0.005; sc.add(th.mesh); void DOOR;
  const front = (x: number, y: number) => { const u = clamp((1.32 - y) / 1.0), r = B.hemR(u, 1.57) + 0.004; return v(x, y, Math.sqrt(Math.max(0, r * r - x * x))); };
  return { scene: sc, aoR: 0.16,
    pose(s) { const t = s / 12, P = SIT(); P.breath = Math.sin(t * 2); P.curve = 0.24; P.mw = 0.72; P.brow = -0.1; P.hRoll = 0.16 * Math.sin(t * 1.4); P.hPitch = -0.04; P.hr = v(-0.24, 0.86, 0.34); P.hl = v(0.24, 0.86, 0.34).lerp(v(0.42, 1.35 + 0.06 * Math.sin(t * 9), 0.3), smooth(0.8, 1.2, t)); P.pl = v(1, -0.6, 0); P.blink = 1 - clamp(Math.abs(t - 0.5) / 0.11); P.fl.z += 0.06 * Math.sin(t * 3); P.fr.z -= 0.06 * Math.sin(t * 3); P.spinR = key(t, [[0.9, 0], [1.4, 1.5]]); g.pose(P, s); th.pins.set(0, g.world(g.wristL.clone())); R.mobile.rotation.y = t * 0.3; R.bearHead.rotation.y = 0.1; sun.intensity = 60;
      const Q = REST(); Q.y = OFF; Q.breath = Math.sin(t * 1.8); const up = key(t, [[5.1, 0], [5.6, 1]], 0.06), fear = smooth(6.55, 6.8, t), yk = key(t, [[6.45, 0], [6.65, 0.75], [6.9, 0.7], [7.15, 1.05]], 0.15), sewK = clamp((t - 3.7) / 1.3), done = smooth(5.0, 5.4, t);
      hole.value.z = 0.1 * (1 - smooth(3.6, 4.9, t)); const hy = lerp(HY + 0.13, HY - 0.13, sewK) + 0.012 * Math.sin(sewK * 6.283 * 7), stab = 0.03 * Math.abs(Math.sin(sewK * Math.PI * 9)) * (sewK > 0 && sewK < 1 ? 1 : 0);
      Q.hl = v(0.17, 0.96, 0.3).lerp(v(0.3, 0.8, 0.2), done).lerp(v(0.45, 1.72, 0.2), yk); Q.pl = v(1, -0.5, -0.2); Q.hr = v(-0.17, hy, 0.33 + stab).lerp(v(-0.3, 0.8, 0.2), done).lerp(v(-0.14, 1.2, 0.36), fear); Q.pr = v(-1, -0.5, -0.2); Q.hPitch = 0.5 * (1 - up) - 0.06 * up - 0.14 * fear; Q.hRoll = key(t, [[3.0, 0.1], [5.1, -0.1], [5.6, 0.12], [6.5, 0]]); Q.hYaw = 0.3 * yk; Q.gy = lerp(-0.7, 0, up) + 0.8 * fear * smooth(6.8, 7.0, t); Q.gx = 0.5 * fear * smooth(6.8, 7.0, t); Q.spinL = key(t, [[5.6, 0], [6.2, 1.57]], 0.2); Q.spinR = key(t, [[5.75, 0], [6.3, -1.57]], 0.2); Q.blink = Math.max(1 - clamp(Math.abs(t - 5.3) / 0.13), 0.2 * (1 - up)); Q.curve = 0.16 * (1 - fear) - 0.1 * fear; Q.mw = lerp(0.55, 0.44, fear); Q.brow = lerp(0.1, 1.3, fear); Q.open = 0.8 * fear; Q.tremble = 0.15 + 1.5 * fear; Q.side = 0.05 * yk; B.pose(Q, s);
      const hw = (y: number) => hole.value.z * Math.max(0, 1 - ((y - HY) / hole.value.w) ** 2); rims.forEach((r, k) => r.set(Array.from({ length: 41 }, (_, i) => { const y = lerp(HY + 0.162, HY - 0.162, i / 40); return front((k ? 1 : -1) * hw(y), y); }), (u) => 0.0065 * (1 + 0.25 * Math.sin(u * 60 + k)) * Math.sqrt(clamp(Math.sin(u * 3.14) * 6 + 0.1))));
      sn.begin(); for (let i = 0; i < 13; i++) { const y = lerp(HY + 0.14, HY - 0.14, i / 12), f = front(0, y), w = hw(y); if (sewK > (i + 0.6) / 13) sn.put(f.add(v(0, 0, 0.006 - w * 0.15)), v(1, 0.35 * (i % 2 ? 1 : -1), 0), v(0, 0, 1), 0.045 + 2 * w); else for (const k of [-1, 1]) sn.put(front(k * (w + 0.008), y).add(v(0, 0, 0.003)), v(1, 0.3 * k, 0), v(k * 0.3, 0, 1), 0.032); } sn.end();
      const h = B.handR.position, tip = v(0.02, hy, 0.215 + stab), bk = h.clone().add(v(-0.04, 0.0, 0.06)); needle.mesh.visible = done < 0.9; needle.set(Array.from({ length: 9 }, (_, i) => bk.clone().lerp(tip, i / 8)), (u) => 0.0055 * Math.min(1, (1 - u) * 3 + 0.05));
      yarn.mesh.visible = done < 0.9; yarn.pins.set(0, B.world(bk)); yarn.pins.set(18, B.world(front(0, Math.max(hy, HY - 0.13))));
      const wr = B.world(B.wristL.clone()); pull.pins.set(0, wr); const far = v(lerp(13.5, 10.5, smooth(6.25, 6.6, t)), 34 + 3 * yk, 5); pull.len = lerp(2.15 * S, wr.distanceTo(far) * 1.005, smooth(6.15, 6.5, t)); pull.pins.set(40, v(lerp(13.5, 8.5, smooth(6.25, 6.6, t)), 34 + 3 * yk, 5)); big.intensity = 1050 * (1 - 0.35 * fear * (h1(s, 95) > 0.6 ? 1 : 0)); fog(s); },
    start() { g.start(); B.start(); th.init(th.pins.get(0)!, th.pins.get(0)!.clone().add(v(0.4, -1, 0.2))); yarn.init(yarn.pins.get(0)!, yarn.pins.get(18)!, 2); pull.init(pull.pins.get(0)!, pull.pins.get(40)!, 2); for (let i = 0; i < 12; i++) { pull.sim(0); yarn.sim(0); } },
    sim(s) { g.sim(s); B.sim(s); th.sim(s); yarn.sim(s); pull.sim(s); }, draw() { g.draw(); B.draw(); th.draw(true); yarn.draw(); pull.draw(); },
    camera(s, wide) { const t = s / 12, k = key(t, [[1.35, 0], [4.0, 1]]), e = k * k * (1.6 - 0.6 * k), in2 = smooth(5.0, 6.3, t) - 0.6 * smooth(6.45, 7.0, t), D = wide ? 34 : 57, d = lerp(3.25 + 0.08 * t, D, e) - in2 * (wide ? 5 : 5); const near = 1 - smooth(0, 0.25, e); return { pos: v(lerp(-0.1, -2.5, e) + 1.2 * in2, lerp(1.35, 9.2, e) + 1.5 * in2, d), at: v(-0.05 * near, lerp(1.3, wide ? 9.5 : 8.6, e) + 1.2 * in2, lerp(-0.6, 0, e)), fov: 38, look: { focus: lerp(d + 0.7, d - 4.2, smooth(0.05, 0.35, e)), aperture: lerp(26, 80, e), exposure: 1.15, fade: t > 7.75 ? 1 : 0, sat: 0.86 } }; } };
} };
