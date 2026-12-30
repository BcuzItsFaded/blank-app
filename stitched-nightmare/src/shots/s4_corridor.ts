import * as THREE from 'three';
import { Shot, mist, spot } from '../engine/shot';
import { Thread, v } from '../engine/geo';
import { clamp, h1, jit, key, n1, smooth } from '../engine/noise';
import { Corridor, ShadowHand } from '../rigs/Corridor';
import { Girl, REST, gait } from '../rigs/Girl';
/** THE CORRIDOR */
export const hallLight = (sc: THREE.Scene) => { sc.add(new THREE.HemisphereLight(0x66748c, 0x2a1a14, 0.8)); return [spot(sc, 0xffb268, 60, v(0.5, 3.95, 1.4), v(0, 0, 0.6), 0.75, 0.9), spot(sc, 0xffa050, 110, v(0.2, 3.7, -2.4), v(-0.5, 1.2, -5.2), 1.0, 0.9, true, 1024), spot(sc, 0x7f9ccc, 40, v(0, 2.6, -9.5), v(0, 1, 0), 0.5, 1, false)]; };
export const s4 = { id: 'corridor', steps: 72, build(): Shot {
  const sc = new THREE.Scene(); sc.background = new THREE.Color(0x030203); sc.fog = new THREE.FogExp2(0x11131a, 0.055); const C = new Corridor(); sc.add(C.G); const g = new Girl(); g.addTo(sc); const H = new ShadowHand(-1.36); sc.add(H.G); const L = hallLight(sc); const fog = mist(sc, 10, v(1, 0.3, 4), v(0, 0.2, -1.5), 2.2, 0x9aa0b0, 0.08);
  const front = spot(sc, 0xffd0a0, 22, v(1.4, 2.6, 5), v(0, 1.2, 0), 0.5, 1, false);
  const th = new Thread(50, 4.4, 0.0125, 0xa01f24); th.floor = 0.03; sc.add(th.mesh); let z = 0;
  const Z = (t: number) => key(t, [[0, -2.9], [3.1, -0.45], [3.45, -0.32], [5.45, -0.32], [6, 0.25]]);
  return { scene: sc,
    pose(s) { const t = s / 12, P = REST(); z = Z(t); const w = clamp((Z(t + 0.08) - Z(t - 0.08)) / 0.12, 0, 1), dist = z + 2.9, G = gait(dist / 0.62, 0.15 * w, 0.08 * w, 0.72);
      P.z = z; P.fl = G.fl; P.fr = G.fr; P.fpl = G.fpl * w; P.fpr = G.fpr * w; P.hipY = G.hip; P.side = 0.05 * G.sw * w; P.lean = 0.1 * w; P.breath = Math.sin(t * 5); P.skirt = v(0.12 * G.sw * w, -1, -0.12 * w);
      const back = key(t, [[3.45, 0], [3.95, 1], [4.65, 1], [5.0, 0]], 0.08), scare = smooth(5.0, 5.25, t), yank = smooth(5.45, 5.7, t);
      P.hl = v(0.26, 0.98 + 0.03 * n1(t * 2, 3), 0.36).lerp(v(0.12, 0.98, 0.56), yank); P.hr = v(-0.06, 1.0, 0.28).lerp(v(-0.12, 1.16, 0.34), scare * (1 - yank)).lerp(v(-0.42, 0.95, -0.2), yank); P.twist = -0.75 * back; P.yaw = -0.45 * back; P.hYaw = -1.15 * back + 0.22 * Math.sin(t * 1.7) * (1 - back) * (1 - scare); P.hPitch = 0.12 * (1 - scare); P.hRoll = 0.07 * Math.sin(t * 1.9);
      P.gx = -0.7 * back + 0.4 * Math.sin(t * 2.3) * (1 - scare); P.gy = -0.3 * (1 - scare) + 0.1; P.blink = Math.max(...[0.7, 2.1, 4.95].map((b) => 1 - clamp(Math.abs(t - b) / 0.11))); P.brow = 0.6 + 0.6 * scare; P.open = 0.25 * back * 0.3 + 0.75 * scare; P.mw = 0.42; P.curve = -0.12; P.tremble = 0.6 + 1.2 * scare; g.pose(P, s);
      const seen = smooth(3.42, 3.7, t); H.set(key(t, [[0.2, -8], [2.9, -4.4], [3.4, -3.9], [3.75, -8]]), 2.85 + 0.12 * Math.sin(t * 1.4), s, 1 - smooth(3.55, 3.72, t));
      const sm = smooth(4.55, 4.85, t); C.ps.forEach(({ p, pos, k }, i) => { const dz = z - pos.z, look = clamp(dz * 0.7, -1, 1); const freeze = seen * (1 - smooth(4.6, 4.8, t)); p.set((k > 0 ? -1 : 1) * (0.35 + 0.65 * Math.abs(look)) * (1 - freeze) * (look < 0 ? -0.4 : 1), -0.45 * (1 - freeze), (1 - freeze) * (h1(Math.floor(s / 4), i) - 0.5) * 0.5 + sm * (2.5 + i), sm, s, sm * 0.2 * (i % 2 ? 1 : -1)); });
      L[1].intensity = 110 * (h1(Math.floor(s / 2), 71) > 0.86 ? 0.35 : 1); L[0].intensity = 60 * (1 - 0.4 * scare * (h1(s, 72) > 0.5 ? 1 : 0)); front.position.z = z + 5;
      const tg = 0.4 * smooth(5.4, 5.6, t); th.pins.set(0, g.world(g.wristL.clone().add(v(0, 0, 0.05)))); th.pins.set(50, v(0.5 - 0.3 * tg, 0.05 + tg, z + 3.5 + tg * 1.6)); fog(s); },
    start() { g.start(); th.init(th.pins.get(0)!, th.pins.get(50)!, 4); for (let i = 0; i < 10; i++) th.sim(0); }, sim(s) { g.sim(s); th.sim(s); }, draw() { g.draw(); th.draw(); },
    camera(s, wide) { const t = s / 12, q = Z(t - 0.25); return { pos: v(0.42 + 0.12 * Math.sin(t * 0.6), 1.35 - 0.05 * t, q + (wide ? 4.1 : 5.9) - 0.12 * t), at: v(-0.2, wide ? 1.4 : 1.62, q - 0.4), fov: 38, look: { focus: (wide ? 4.1 : 5.9) - 0.12 * t + (q - z), aperture: 24, exposure: 1.2 } }; } };
} };
