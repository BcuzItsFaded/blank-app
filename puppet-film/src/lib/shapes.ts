/** Geometry for hand-cut pieces. Every outline is resampled into short scissor facets with a little wobble. */
export type Pt = [number, number];

export const rng = (seed: number) => {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export const ellipse = (cx: number, cy: number, rx: number, ry = rx): Pt[] =>
  Array.from({ length: 40 }, (_, i) => {
    const a = (i / 40) * Math.PI * 2;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  });

/** Polygon with every corner rounded by r. */
export const poly = (p: Pt[], r = 0): Pt[] => {
  if (!r) return p;
  const out: Pt[] = [];
  p.forEach((c, i) => {
    const a = p[(i + p.length - 1) % p.length], b = p[(i + 1) % p.length];
    const toward = (q: Pt): Pt => {
      const d = Math.hypot(q[0] - c[0], q[1] - c[1]) || 1, k = Math.min(r, d / 2) / d;
      return [c[0] + (q[0] - c[0]) * k, c[1] + (q[1] - c[1]) * k];
    };
    const s = toward(a), e = toward(b);
    for (let j = 0; j <= 5; j++) {
      const t = j / 5, u = 1 - t;
      out.push([u * u * s[0] + 2 * u * t * c[0] + t * t * e[0], u * u * s[1] + 2 * u * t * c[1] + t * t * e[1]]);
    }
  });
  return out;
};
export const rect = (x: number, y: number, w: number, h: number, r = 0) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r);

/** Closed Catmull-Rom spline through the points. */
export const spline = (p: Pt[]): Pt[] => {
  const n = p.length, out: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [p[(i + n - 1) % n], p[i], p[(i + 1) % n], p[(i + 2) % n]];
    for (let j = 0; j < 8; j++) {
      const t = j / 8;
      const f = (k: 0 | 1) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3);
      out.push([f(0), f(1)]);
    }
  }
  return out;
};

/** Tapered limb hanging from (0,0) down to (0,len); overlaps both joints. */
export const limb = (w0: number, w1: number, len: number): Pt[] => {
  const out: Pt[] = [];
  for (let i = 0; i <= 12; i++) { const a = Math.PI + (i / 12) * Math.PI; out.push([Math.cos(a) * w0, Math.sin(a) * w0]); }
  for (let i = 0; i <= 12; i++) { const a = (i / 12) * Math.PI; out.push([Math.cos(a) * w1, len + Math.sin(a) * w1]); }
  return out;
};

const toPath = (p: Pt[]) => "M" + p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L") + "Z";

/** step = facet length, wobble = how unsteady the scissors were. */
export const cut = (p: Pt[], seed = 1, wobble = 0.9, step = 13): string => {
  const r = rng(seed), out: Pt[] = [];
  let acc = step;
  for (let i = 0; i < p.length; i++) {
    const a = p[i], b = p[(i + 1) % p.length], d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    let at = step - acc;
    // keep true corners crisp
    const z = p[(i + p.length - 1) % p.length];
    const turn = Math.abs(Math.atan2((b[0] - a[0]) * (a[1] - z[1]) - (b[1] - a[1]) * (a[0] - z[0]), (b[0] - a[0]) * (a[0] - z[0]) + (b[1] - a[1]) * (a[1] - z[1])));
    if (turn > 0.5) { out.push([a[0] + (r() - 0.5) * wobble, a[1] + (r() - 0.5) * wobble]); at = step; }
    while (at < d) {
      const k = at / d;
      out.push([a[0] + (b[0] - a[0]) * k + (r() - 0.5) * 2 * wobble, a[1] + (b[1] - a[1]) * k + (r() - 0.5) * 2 * wobble]);
      at += step;
    }
    acc = d - (at - step);
  }
  return toPath(out);
};
/** Ripped rather than cut. */
export const torn = (p: Pt[], seed = 1, wobble = 4, step = 9) => cut(p, seed, wobble, step);
