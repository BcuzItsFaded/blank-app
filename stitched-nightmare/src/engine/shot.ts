import * as THREE from 'three';
import { Look } from './post';
import { v, V } from './geo';
import { n1 } from './noise';
export type Shot = {
  scene: THREE.Scene; aoR?: number;
  /** pose rigs for a stop-motion step (12 per second) */
  pose(step: number): void; start?(): void; sim?(step: number): void; draw?(step: number): void;
  camera(step: number, wide: boolean): { pos: V; at: V; fov: number; roll?: number; look: Partial<Look> };
};
export type ShotDef = { id: string; steps: number; build(): Shot };
export const spot = (sc: THREE.Object3D, color: number, power: number, p: V, at: V, ang: number, pen = 0.7, shadow = true, size = 2048) => { const l = new THREE.SpotLight(color, power, 0, ang, pen, 1.4); l.position.copy(p); l.target.position.copy(at); sc.add(l, l.target); if (shadow) { l.castShadow = true; l.shadow.mapSize.set(size, size); l.shadow.camera.near = 0.3; l.shadow.camera.far = 60; l.shadow.bias = -0.0006; l.shadow.normalBias = 0.012; l.shadow.radius = 4; } return l; };
/** drifting mist: soft procedural cards */
export const mist = (sc: THREE.Object3D, n: number, area: V, at: V, size: number, color: number, op: number) => {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')!; const d = g.createImageData(128, 128); for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) { const r = Math.hypot(x - 64, y - 64) / 64, k = (y * 128 + x) * 4; d.data[k] = d.data[k + 1] = d.data[k + 2] = 255; d.data[k + 3] = Math.max(0, 1 - r) ** 1.6 * 255 * (0.6 + 0.4 * n1(x * 0.06 + n1(y * 0.05, 3) * 2, 5)); } g.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c);
  const S: THREE.Sprite[] = []; for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, color, opacity: op, transparent: true, depthWrite: false })); s.userData = { b: v(n1(i * 3.1, 1) * area.x, n1(i * 3.1, 2) * area.y, n1(i * 3.1, 3) * area.z).add(at), i }; s.scale.set(size * (1 + n1(i * 2.2, 4) * 0.4), size * 0.6, 1); sc.add(s); S.push(s); }
  return (st: number) => S.forEach((s) => { const { b, i } = s.userData; s.position.set(b.x + n1(st * 0.025 + i * 9, 6) * size * 0.3, b.y + n1(st * 0.02 + i * 9, 7) * size * 0.1, b.z); });
};
