export const rng = (seed: number) => {
  let a = (seed * 2654435761) >>> 0 || 1;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
};
export const h1 = (i: number, seed = 0) => { let n = Math.imul((i | 0) + seed * 374761 + 1013, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
/** smooth 1-D noise, -1..1 */
export const n1 = (x: number, seed = 0) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(h1(i, seed), h1(i + 1, seed), u) * 2 - 1; };
/** per-frame hand-placement error */
export const jit = (step: number, seed: number, amp: number) => (h1(step, seed) - 0.5) * 2 * amp;
/** key track: [[time, value], ...] eased between keys; `back` adds overshoot */
export const key = (t: number, ks: number[][], back = 0) => {
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) if (t <= ks[i][0]) {
    const [t0, v0] = ks[i - 1], [t1, v1] = ks[i]; const u = clamp((t - t0) / (t1 - t0 || 1));
    const e = u * u * (3 - 2 * u) + back * Math.sin(u * Math.PI) * u;
    return lerp(v0, v1, e);
  }
  return ks[ks.length - 1][1];
};
/** tileable value noise; x,y in 0..1, p = period in cells */
export const vnoise = (x: number, y: number, p: number, seed: number) => {
  const X = x * p, Y = y * p, i = Math.floor(X), j = Math.floor(Y), fx = X - i, fy = Y - j;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const g = (a: number, b: number) => h1((((a % p) + p) % p) * 7919 + (((b % p) + p) % p) * 104729, seed);
  return lerp(lerp(g(i, j), g(i + 1, j), u), lerp(g(i, j + 1), g(i + 1, j + 1), u), v);
};
export const fbm = (x: number, y: number, p: number, seed: number) => vnoise(x, y, p, seed) * 0.55 + vnoise(x, y, p * 2, seed + 1) * 0.3 + vnoise(x, y, p * 4, seed + 2) * 0.15;
