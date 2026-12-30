import * as THREE from 'three';
import { DynTube, Stitches, V, soften, threadMat, v } from '../engine/geo';
import { clamp, h1, n1 } from '../engine/noise';
/** Stuffed fabric limb: bends, wrinkles at the joint, puckers along a hand-sewn seam, and can unravel from the far end. */
export class Limb {
  g = new THREE.Group(); tube: DynTube; st: Stitches; coil: DynTube; end = v(); dir = v(0, -1, 0);
  constructor(mat: THREE.Material, public r: number, public seamTh = 1.2, stitch = 0x2a1a16, yarn = 0x8d7550, rep = 2) {
    this.tube = new DynTube(30, 16, mat, Math.max(1, Math.round(r * 14)), rep); this.st = new Stitches(40, stitch); this.coil = new DynTube(220, 5, threadMat(yarn), 1, 90); this.g.add(this.tube.mesh, this.st.mesh, this.coil.mesh);
  }
  /** pl = joint positions; cut 0 = whole, 1 = gone; loose = number of seam stitches that have slipped out */
  set(pl: V[], step: number, cut = 0, loose = 0, seed = 1) {
    const full = soften(pl, 60, 5), keep = Math.max(3, Math.round(60 * (1 - cut))), pts = soften(full.slice(0, keep + 1), 30, 0), r = this.r;
    let bend = 0; if (pl.length > 2) { const a = pl[1].clone().sub(pl[0]).normalize(), b = pl[2].clone().sub(pl[1]).normalize(); bend = 1 - a.dot(b); }
    const J = 0.5 / Math.max(0.05, 1 - cut);
    this.tube.set(pts, (u, th) => {
      const cap = Math.sqrt(clamp(u * 9)) * (cut > 0.01 ? 1 - 0.25 * clamp((u - 0.9) * 10) : Math.sqrt(clamp((1 - u) * 14 + 0.25))), w = Math.exp(-(((u - J) / 0.13) ** 2));
      const pinch = 1 - 0.13 * w + 0.07 * Math.sin(u * Math.PI * 2 * 1.02 + 0.6) ** 2, wr = 1 + w * (0.05 + bend * 0.13) * Math.sin(u * 95 + Math.sin(th * 2 + seed) * 1.4), boil = 1 + 0.018 * n1(u * 9 + th + (step % 3) * 7, seed + 3);
      let d = Math.abs(((th - this.seamTh + Math.PI * 3) % (Math.PI * 2)) - Math.PI); const seam = 1 - 0.09 * Math.exp(-((d / 0.16) ** 2));
      return r * cap * pinch * wr * boil * seam;
    });
    this.st.begin(); const N = 17; for (let i = 1; i < N; i++) { const u = i / N; if (i > N - loose || u > 0.97) continue; const q = this.tube.at(u, this.seamTh, r * 0.93); const s = q.t.clone().cross(q.n); this.st.put(q.p, s.addScaledVector(q.t, 0.4 + h1(i, seed) * 0.5), q.n, r * 0.62); } this.st.end();
    this.coil.mesh.visible = cut > 0.01;
    if (cut > 0.01) { const rest = full.slice(Math.max(0, keep - 1)); const base = soften(rest.length > 1 ? rest : [full[59], full[60]], 220, 0);
      const c = base.map((p, i) => { const u = i / 220, k = r * (0.98 - 0.35 * u) * (1 + 0.5 * n1(u * 14 + step * 0.35, seed) * u), a = u * 6.283 * 15 * Math.max(0.25, cut) + step * 0.4; const t = base[Math.min(220, i + 1)].clone().sub(base[Math.max(0, i - 1)]).normalize(), n = v(0.3, 0.2, 1).addScaledVector(t, -v(0.3, 0.2, 1).dot(t)).normalize(), b = t.clone().cross(n); return p.clone().addScaledVector(n, Math.cos(a) * k).addScaledVector(b, Math.sin(a) * k); });
      this.coil.set(c, () => r * 0.13);
    }
    this.end.copy(pl[pl.length - 1]); this.dir.copy(pl[pl.length - 1]).sub(pl[pl.length - 2]).normalize();
  }
}
