import * as THREE from 'three';
import { Shot, mist, spot } from '../engine/shot';
import { Thread, v } from '../engine/geo';
import { clamp, h1, jit, key, n1, smooth } from '../engine/noise';
import { Corridor } from '../rigs/Corridor';
import { Girl, REST } from '../rigs/Girl';
import { Mender, MenderPose } from '../rigs/Mender';
/** THE MENDER */
export const s5 = { id: 'mender', steps: 60, build(): Shot {
  const sc = new THREE.Scene(); sc.background = new THREE.Color(0x030203); sc.fog = new THREE.FogExp2(0x0c0a0d, 0.07); const C = new Corridor(false); sc.add(C.G); const M = new Mender(v(0.25, 0.03, -3.0)); sc.add(M.G); const g = new Girl(); g.addTo(sc);
  sc.add(new THREE.HemisphereLight(0x46546a, 0x2a120e, 0.5)); const key1 = spot(sc, 0xffb478, 60, v(1.25, 0.5, 0.6), v(0.2, 2.7, -3), 0.55, 0.9), rim = spot(sc, 0x8fb0e0, 70, v(-0.6, 3.6, -7.5), v(0, 2.2, -1), 0.6, 1, false), red = spot(sc, 0xff2a20, 0, v(-1.0, 0.5, -0.8), v(0.2, 3.2, -3), 0.8, 1, false), top = spot(sc, 0xffc48a, 26, v(-0.2, 3.9, 1.8), v(-0.7, 1.0, 0.3), 0.6, 1);
  const faceL = spot(sc, 0xffd2a0, 0, v(0.5, 1.0, 1.6), v(0.25, 3.2, -2.6), 0.32, 1, false);
  const fog = mist(sc, 12, v(1.1, 0.5, 2), v(0, 0.35, -2), 2.4, 0xa09aa0, 0.1), th = new Thread(30, 3.2, 0.0125, 0xa01f24); th.floor = 0.03; sc.add(th.mesh);
  const mp = (s: number): MenderPose => { const t = s / 12, lun = smooth(4.1, 4.75, t), sw = 0.06 * Math.sin(t * 2.2), tw = (a: number) => 0.05 * n1(t * 5, a); const hz = -3 + 0.9 * lun, X0 = 0.25, hip = v(X0 + 0.05 + sw, 1.85 - 0.25 * lun, hz), ch = v(X0 - 0.05 + sw * 2, 2.85 - 0.45 * lun, hz + 0.1 + 0.6 * lun), nk = v(X0 + sw * 2.2, 3.12 - 0.5 * lun, hz + 0.2 + 0.9 * lun);
    const wide1 = smooth(2.0, 2.7, t); const arm = (k: number) => [ch.clone().add(v(k * 0.22, 0.12, 0)), v(X0 + k * (0.85 + tw(k + 5)), 3.3 + 0.3 * wide1 - 0.3 * lun, hz - 0.1), v(X0 + k * 1.05, 2.35 + tw(k + 8) - 0.2 * lun, hz + 0.35 + 0.5 * lun), v(X0 + k * (0.72 + 0.2 * wide1 - 0.15 * lun), 1.75 + 0.35 * wide1 + tw(k), hz + 0.6 + 1.0 * lun)];
    const leg = (k: number) => [hip.clone().add(v(k * 0.13, 0, 0)), v(X0 + k * 0.55, 1.45 + 0.1 * tw(k), hz + 0.45), v(X0 + k * 0.3, 0.72, hz - 0.4), v(X0 + k * 0.48, 0.05, hz + 0.15)];
    const rol = key(t, [[2.4, 0], [2.7, 0.55], [2.85, 0.5], [3.3, -0.25], [4.1, -0.2], [4.6, 0.15]]); return { bones: [arm(1), arm(-1), leg(1), leg(-1), [nk, ch, hip]], head: nk.clone().add(v(0.02, 0.36 - 0.12 * lun, 0.12 + 0.2 * lun)), hq: new THREE.Quaternion().setFromEuler(new THREE.Euler(0.34 + 0.02 * lun + jit(s, 3, 0.03), 0.1 * Math.sin(t * 1.3), rol + jit(s, 4, 0.03))), build: key(t, [[0.1, 0], [2.5, 1]]), open: key(t, [[2.95, 0], [3.2, 0.25], [3.4, 0.22], [3.95, 1]]), spin: t * 3, curl: 0.3 - 0.2 * wide1 + 0.15 * lun, spread: 0.5 + 0.9 * wide1, aim: [v(-0.25, -0.75 + 0.35 * lun, 0.6), v(0.25, -0.75 + 0.35 * lun, 0.6)] }; };
  return { scene: sc, aoR: 0.2,
    pose(s) { const t = s / 12, P = REST(); P.yaw = Math.PI - 0.45; P.x = -0.78; P.z = 0.2 + 0.35 * smooth(2.2, 3, t) + 0.3 * smooth(4, 4.6, t); const st = smooth(2.2, 3, t); P.fl = v(0.13, 0.09 + 0.07 * Math.sin(clamp((t - 2.2) / 0.4) * 3.14), 0.03); P.fr = v(-0.13, 0.09 + 0.07 * Math.sin(clamp((t - 2.6) / 0.4) * 3.14), 0); P.hPitch = key(t, [[0.4, 0.25], [2.4, -0.38]]); P.lean = -0.06 * st - 0.1 * smooth(4, 4.5, t); P.breath = Math.sin(t * 7); P.hl = v(0.3, 0.92, 0.3); P.hr = v(-0.2, 1.1, 0.3).lerp(v(-0.5, 1.2, 0.2), smooth(4, 4.4, t)); P.tremble = 0.5 + 1.4 * st; P.hipY = 0.72 - 0.04 * smooth(4, 4.5, t); g.pose(P, s);
      M.pose(mp(s), s); const fl = h1(Math.floor(s / 1.5), 81) > 0.75 ? 0.45 : 1; key1.intensity = 60 * fl * key(t, [[0, 0.35], [2.2, 1]]); red.intensity = 45 * smooth(3.0, 3.9, t); rim.intensity = 70 * key(t, [[0, 0.5], [1.5, 1]]); th.pins.set(0, g.world(g.wristL.clone())); th.pins.set(30, v(0.3, 0.1 + 1.6 * smooth(1.4, 2.5, t), -2.5)); top.intensity = 26 * fl; faceL.intensity = 34 * smooth(3.1, 3.9, t); faceL.target.position.set(0.25, 3.45 - 0.6 * smooth(4.1, 4.75, t), -2.8 + 1.6 * smooth(4.1, 4.75, t)); fog(s); },
    start() { g.start(); M.start(); th.init(th.pins.get(0)!, th.pins.get(30)!, 4); }, sim(s) { g.sim(s); M.sim(s); th.sim(s); }, draw() { g.draw(); M.draw(); th.draw(); },
    camera(s, wide) { const t = s / 60; return { pos: v(0.5 - 0.25 * t, 0.4, (wide ? 3.6 : 4.6) - 0.6 * t), at: v(0.02, key(t, [[0, 1.3], [0.45, 2.0], [1, 2.15]]), -2), fov: wide ? 40 : 45, roll: 0.05 * t, look: { focus: (wide ? 6.5 : 7.5) - 0.6 * t - 1.6 * smooth(0.82, 0.95, t), aperture: 22, exposure: 1.25 } }; } };
} };
