import * as THREE from 'three';
import { Shot, mist, spot } from '../engine/shot';
import { Thread, v } from '../engine/geo';
import { clamp, jit, key, n1, smooth } from '../engine/noise';
import { BED, Bedroom, DOOR } from '../rigs/Bedroom';
import { Girl, REST } from '../rigs/Girl';
export const SIT = () => { const P = REST(); P.x = BED.x + 0.05; P.z = BED.z + 0.5; P.hipY = 0.8; P.fl = v(0.14, 0.2, 0.44); P.fr = v(-0.13, 0.22, 0.42); P.skirt = v(0, -0.42, 0.9); P.hl = v(0.3, 0.82, 0.24); P.hr = v(-0.3, 0.82, 0.2); P.fpl = 0.15; P.fpr = 0.1; P.lean = 0.04; return P; };
/** THE BEDROOM */
export const s2 = { id: 'bedroom', steps: 66, build(): Shot {
  const sc = new THREE.Scene(); sc.background = new THREE.Color(0x050406); sc.fog = new THREE.FogExp2(0x0d1016, 0.05); const R = new Bedroom(); sc.add(R.G); const g = new Girl(); g.addTo(sc);
  sc.add(new THREE.HemisphereLight(0x51617c, 0x1a100c, 0.5)); spot(sc, 0x9fbbe0, 95, v(-3.2, 5.2, 4.2), v(-0.1, 0.8, -0.8), 0.42, 0.9); const lamp = spot(sc, 0xffb069, 26, v(2.0, 2.6, 2.4), v(-0.2, 0.9, -0.6), 0.55, 1); spot(sc, 0x7fa0d0, 12, v(-0.6, 3, -1.3), v(-0.1, 1.0, 0.4), 0.7, 1, false);
  const fog = mist(sc, 9, v(2, 0.4, 1.2), v(0, 0.25, 0.4), 2.4, 0x8fa0b8, 0.07);
  const th = new Thread(46, 3.0, 0.0125, 0xa01f24); th.floor = 0.005; th.push = (p) => { if (p.z < -0.2 && p.x < 0.95 && p.x > -1.4 && p.y < 0.66) p.z = -0.2; }; sc.add(th.mesh);
  return { scene: sc,
    pose(s) { const t = s / 12, P = SIT(); const tug = key(t, [[1.3, 0], [1.42, 1], [1.75, 0.35], [2.6, 0.3], [2.72, 1.15], [3.2, 0.8], [3.9, 0.75], [4.0, 1.5], [5.5, 1.35]], 0.2);
      P.breath = Math.sin(t * 3.2); P.hl.add(v(0.11 * tug, 0.05 * tug * (tug > 0.9 ? 1.6 : 1), 0.1 * tug)); P.side = -0.07 * tug; P.lean += 0.03 * Math.sin(t * 3.2) + 0.03 * tug;
      const look = smooth(1.5, 1.85, t), up = smooth(4.05, 4.4, t); P.hYaw = 0.12 * Math.sin(t * 0.9) * (1 - look) + 0.5 * look + 0.12 * up; P.hPitch = 0.1 + 0.34 * look - 0.36 * up; P.hRoll = -0.1 * look * (1 - up) + 0.05 * n1(t * 0.8, 3); P.gx = 0.5 * look; P.gy = -0.3 - 0.45 * look + 0.6 * up;
      P.blink = Math.max(...[0.55, 2.3, 3.5].map((b) => 1 - clamp(Math.abs(t - b) / 0.11))); P.brow = 0.35 + 0.65 * smooth(1.4, 1.7, t); P.curve = -0.06 - 0.1 * look; P.open = 0.12 * smooth(4, 4.2, t); P.tremble = 0.4 + 0.9 * smooth(3.9, 4.3, t);
      const hm = smooth(2.85, 3.3, t); P.hr.lerp(v(-0.02, 1.02, 0.36), hm * 0.0 + smooth(4.05, 4.45, t)); P.fl.z += 0.05 * Math.sin(t * 2.1); P.fr.z += 0.05 * Math.sin(t * 2.1 + 2); P.fl.y += 0.03 * up;
      g.pose(P, s);
      R.bearHead.rotation.set(0.05, key(t, [[2.2, -0.45], [2.9, -0.45], [3.35, 0.0], [4.2, 0.35]]) + jit(s, 5, 0.01), key(t, [[2.9, 0], [3.4, 0.35]])); R.bearEyes.forEach((e, i) => (e.rotation.z = key(t, [[3.2, 0], [4.4, i ? 3 : -2]])));
      R.door.rotation.y = 0.75 + key(t, [[3.8, 0], [4.6, 0.32]]) + jit(s, 6, 0.006); R.mobile.rotation.y = 0.3 * Math.sin(t * 0.7); R.mobile.rotation.z = 0.03 * Math.sin(t * 1.3);
      th.pins.set(0, g.world(g.wristL.clone().add(v(0.02, -0.01, 0.05)))); th.pins.set(46, DOOR.clone().add(v(0.05 + tug * 0.25, 0.02 + 0.12 * tug, -0.05 - tug * 0.1))); lamp.intensity = 26 * (1 + 0.12 * n1(s * 0.9, 12)); fog(s); },
    start() { g.start(); th.init(th.pins.get(0)!, th.pins.get(46)!, 5); th.p.forEach((p, i) => { p.z += 0.9 * Math.sin(i / 46 * Math.PI); }); th.o = th.p.map((q) => q.clone()); for (let i = 0; i < 20; i++) th.sim(0); }, sim(s) { g.sim(s); th.sim(s); }, draw() { g.draw(); th.draw(); },
    camera(s, wide) { const t = s / 66; return wide ? { pos: v(-0.9 + 1.0 * t, 1.55, 5.4 - 0.5 * t), at: v(0.25, 1.35, -0.8), fov: 36, look: { focus: 5.6 - 0.5 * t, aperture: 30, exposure: 1.15 } } : { pos: v(-0.75 + 1.05 * t, 1.75 - 0.25 * t, 6.5 - 0.9 * t), at: v(0.22 + 0.08 * t, 1.62 - 0.12 * t, -0.8), fov: 38, look: { focus: 6.95 - 0.95 * t, aperture: 34, exposure: 1.15 } }; } };
} };
