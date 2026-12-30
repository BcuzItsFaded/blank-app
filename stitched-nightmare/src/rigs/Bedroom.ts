import * as THREE from 'three';
import { DynTube, Stitches, ball, box, button, fibres, sew, sheet, threadMat, v } from '../engine/geo';
import { h1, n1, smooth } from '../engine/noise';
import { cloth, flat, tex } from '../engine/textiles';
export const mats = () => ({ wall: cloth(tex.wall(), 0x8d7a66), card: cloth(tex.card(), 0x8a6a48), cardD: cloth(tex.card(), 0x4a3626), floor: cloth(tex.card(), 0x6a4e38), quilt: cloth(tex.patchQuilt(), 0xffffff, { side: THREE.DoubleSide, fuzz: 1.1 }), cotton: cloth(tex.cotton(), 0xb5a68a, { side: THREE.DoubleSide }), char: cloth(tex.felt(6), 0x2b2726, { side: THREE.DoubleSide, fuzz: 1.3 }), crim: cloth(tex.felt(4), 0x7d2224, { fuzz: 1.3 }), burl: cloth(tex.burlap(), 0x9a7b52) });
export const BED = { x: -0.2, z: -0.95, top: 0.6 }, DOOR = v(1.42, 0.02, -1.45);
export class Bedroom {
  G = new THREE.Group(); bear = new THREE.Group(); bearHead = new THREE.Group(); door = new THREE.Group(); mobile = new THREE.Group(); glass: THREE.Mesh; bearEyes: THREE.Group[] = [];
  constructor() {
    const m = mats(), G = this.G; const s = new Stitches(400, 0xc9b48c);
    for (let i = 0; i < 7; i++) G.add(box(0.72, 0.08, 4.2, m.floor, -2.16 + i * 0.72, -0.04 + h1(i, 2) * 0.012, 0.4, 0.8, 0.015));
    for (let i = 0; i < 6; i++) sew(s, Array.from({ length: 13 }, (_, k) => ({ p: v(-1.8 + i * 0.72, 0.012, -1.5 + k * 0.27), n: v(0, 1, 0) })), 0.13, 'whip', i);
    const wall = sheet(4.6, 4.6, m.wall, 2.1, (x, y) => 0.03 * Math.sin(x * 5 + n1(y, 3)) + 0.02 * n1(x * 3 + y * 2, 8)); wall.position.set(0, 2.2, -1.62); G.add(wall);
    for (const k of [-1, 1]) { const w = sheet(4.2, 4.6, m.wall, 2.1, (x, y) => 0.03 * Math.sin(x * 5) + 0.02 * n1(y * 3, 9)); w.position.set(k * 2.2, 2.2, 0.4); w.rotation.y = -k * Math.PI / 2; G.add(w); }
    sew(s, Array.from({ length: 22 }, (_, k) => ({ p: v(0.86 + 0.03 * Math.sin(k), 0.3 + k * 0.2, -1.56), n: v(0, 0, 1) })), 0.13, 'whip', 4);
    G.add(box(4.4, 0.2, 0.06, m.cardD, 0, 0.1, -1.56));
    // bed
    const bx = BED.x, bz = BED.z; G.add(box(2.1, 0.34, 1.1, m.cardD, bx, 0.24, bz), box(0.12, 1.25, 1.16, m.card, bx - 1.08, 0.62, bz), box(0.12, 0.9, 1.16, m.card, bx + 1.08, 0.45, bz));
    const mt = ball(1.08, 0.17, 0.58, m.cotton, 0.8, 0.02); mt.position.set(bx, 0.45, bz); G.add(mt);
    const q = sheet(1.72, 1.75, m.quilt, 1.15, () => 0, 70), p = q.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), t = p.getY(i) + 0.875; const f = 0.03 * n1(x * 4 + t * 3, 5) + 0.02 * n1(x * 9, 6); const top = 1.08; if (t < top) p.setXYZ(i, x + bx + 0.12, 0.625 + f * 0.8 - 0.05 * Math.pow(Math.abs(x) / 0.86, 4), -1.42 + t); else { const d = t - top; p.setXYZ(i, x * (1 + 0.05 * d) + bx + 0.12, 0.61 - d * 0.62, -0.34 + 0.05 * Math.sqrt(d * 5) + (0.05 * Math.sin(x * 13) + f) * smooth(0, 0.5, d)); } } q.geometry.computeVertexNormals(); G.add(q);
    const pl = ball(0.3, 0.13, 0.34, m.cotton, 0.5, 0.06, 4); pl.position.set(bx - 0.78, 0.74, bz); pl.rotation.z = -0.35; G.add(pl);
    // window: cut felt frame and moon
    const wx = -0.62, wy = 2.55; this.glass = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 1.2), new THREE.MeshBasicMaterial({ color: 0x3f5266 })); this.glass.position.set(wx, wy, -1.555); G.add(this.glass);
    const moon = new THREE.Mesh(new THREE.CircleGeometry(0.2, 30), new THREE.MeshBasicMaterial({ color: 0xd9d2bd, map: tex.felt(3).map })); moon.position.set(wx + 0.12, wy + 0.18, -1.55); G.add(moon);
    G.add(box(1.16, 0.09, 0.09, m.card, wx, wy + 0.63, -1.53), box(1.2, 0.1, 0.14, m.card, wx, wy - 0.63, -1.5), box(0.09, 1.3, 0.09, m.card, wx - 0.53, wy, -1.53), box(0.09, 1.3, 0.09, m.card, wx + 0.53, wy, -1.53), box(0.05, 1.2, 0.05, m.card, wx, wy, -1.52), box(1, 0.05, 0.05, m.card, wx, wy, -1.52));
    for (const k of [-1, 1]) { const c = sheet(0.5, 1.75, m.crim, 0.8, (x, y) => 0.06 * Math.sin(x * 26 + y)); c.position.set(wx + k * 0.68, wy - 0.1, -1.42); G.add(c); }
    G.add(box(1.9, 0.05, 0.05, m.cardD, wx, wy + 0.78, -1.4));
    // door, ajar on nothing
    const dk = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 2.1), flat(0x020101)); dk.position.set(1.45, 1.05, -1.55); G.add(dk); G.add(box(0.1, 2.24, 0.12, m.card, 0.98, 1.1, -1.52), box(0.1, 2.24, 0.12, m.card, 1.93, 1.1, -1.52), box(1.06, 0.12, 0.13, m.card, 1.45, 2.2, -1.52));
    this.door.position.set(1.88, 0, -1.48); const dd = box(0.84, 2.08, 0.06, m.card, -0.42, 1.06, 0, 0.9); this.door.add(dd, box(0.6, 0.7, 0.03, m.cardD, -0.42, 1.55, 0.035), box(0.6, 0.7, 0.03, m.cardD, -0.42, 0.6, 0.035)); const kn = button(0.05, 0x7a5a30); kn.position.set(-0.75, 1.05, 0.05); this.door.add(kn); G.add(this.door);
    // shelf + rag bear
    G.add(box(0.72, 0.05, 0.3, m.card, 0.48, 1.72, -1.42)); const B = this.bear; B.position.set(0.5, 1.75, -1.4); const bb = ball(0.15, 0.17, 0.13, m.burl, 0.4, 0.05); bb.position.y = 0.16; B.add(bb); for (const k of [-1, 1]) { const a = ball(0.05, 0.11, 0.05, m.burl, 0.3); a.position.set(k * 0.15, 0.18, 0.05); a.rotation.z = k * 0.5; B.add(a); const l = ball(0.055, 0.055, 0.12, m.burl, 0.3); l.position.set(k * 0.1, 0.05, 0.13); B.add(l); }
    const hh = this.bearHead; hh.position.y = 0.42; const hb = ball(0.15, 0.135, 0.13, m.burl, 0.4, 0.05); fibres(hb, 60, 0.03, 0x9a7b52); hh.add(hb); const sn = ball(0.06, 0.05, 0.05, m.cotton, 0.3); sn.position.set(0, -0.03, 0.12); hh.add(sn); for (const k of [-1, 1]) { const e = ball(0.05, 0.05, 0.025, m.crim, 0.3); e.position.set(k * 0.11, 0.12, 0); hh.add(e); const y = button(0.032, k > 0 ? 0x120d0c : 0x4a1a18); y.position.set(k * 0.06, 0.03, 0.125); hh.add(y); this.bearEyes.push(y); } B.add(hh); G.add(B);
    // foreground clutter
    const r = ball(0.95, 0.02, 0.6, m.quilt, 0.7, 0.03); r.position.set(0.1, 0.02, 0.95); G.add(r);
    const sp = new THREE.Group(); sp.add(ball(0.13, 0.03, 0.13, m.card, 0.4)); const s2 = ball(0.13, 0.03, 0.13, m.card, 0.4); s2.position.y = 0.3; sp.add(s2); const cr = new DynTube(180, 5, threadMat(0x7d1d20), 1, 60); cr.set(Array.from({ length: 181 }, (_, i) => v(Math.cos(i * 0.6) * 0.085, 0.03 + i / 180 * 0.24, Math.sin(i * 0.6) * 0.085)), () => 0.013); sp.add(cr.mesh); sp.position.set(-1.0, 0.04, 1.5); sp.rotation.z = 0.02; G.add(sp);
    for (let i = 0; i < 3; i++) { const b = box(0.24, 0.24, 0.24, [m.crim, m.burl, m.char][i], [0.95, 1.18, 1.05][i], [0.13, 0.13, 0.37][i], [1.25, 1.1, 1.18][i], 0.5, 0.04); b.rotation.y = i * 0.6; G.add(b); }
    // mobile of felt stars
    const M = this.mobile; M.position.set(-0.1, 3.75, -0.3); for (let i = 0; i < 5; i++) { const a = i * 1.257, x = Math.cos(a) * 0.55, z = Math.sin(a) * 0.35, d = 0.3 + h1(i, 4) * 0.45; const st = ball(0.09, 0.09, 0.03, i % 2 ? m.crim : m.cotton, 0.3, 0.16, i); st.position.set(x, -d, z); M.add(st); const t = new DynTube(6, 4, threadMat(0x9a8a6a)); t.set(Array.from({ length: 7 }, (_, k) => v(x, -d * k / 6, z)), () => 0.005); M.add(t.mesh); } const rg = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.02, 6, 40), threadMat(0x5a4632)); rg.rotation.x = Math.PI / 2; rg.scale.y = 0.65; M.add(rg); G.add(M);
    s.end(); G.add(s.mesh);
  }
}
