export type P = {x: number; y: number};
export const TAU = Math.PI * 2;
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const smooth = (k: number) => { k = clamp(k); return k * k * (3 - 2 * k); };
export const inOut = (k: number) => { k = clamp(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
export const outBack = (k: number) => { k = clamp(k); const c = 1.7; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
export const linear = (k: number) => clamp(k);
/** progress of t through [a,b], eased */
export const seg = (t: number, a: number, b: number, e: (k: number) => number = smooth) => e((t - a) / (b - a));
/** keyframes: [[time,value],...] */
export const kf = (t: number, k: number[][], e: (k: number) => number = smooth) => {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (t < k[i][0]) return lerp(k[i - 1][1], k[i][1], e((t - k[i - 1][0]) / (k[i][0] - k[i - 1][0])));
  return k[k.length - 1][1];
};
/** deterministic hash -> [0,1) */
export const hash = (n: number, s = 0) => {
  let h = (Math.imul(Math.floor(n) | 0, 374761393) + Math.imul(s | 0, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16;
  h = Math.imul(h, 2246822519 | 0); return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
};
export const rng = (seed: number) => { let i = 0; return (a = 1, b?: number) => { const r = hash(i++, seed * 7919 + 13); return b === undefined ? r * a : a + r * (b - a); }; };
/** smooth 1-D noise in [-1,1] */
export const noise = (x: number, s = 0) => { const i = Math.floor(x); return lerp(hash(i, s), hash(i + 1, s), smooth(x - i)) * 2 - 1; };
export const rgb = (c: number[], a = 1) => `rgba(${c.map((v) => Math.round(v)).join(',')},${a})`;
export const mix = (a: number[], b: number[], k: number) => a.map((v, i) => lerp(v, b[i], k));
/** seeded electrical flicker. rate = chance of being out in any 2-frame slot */
export const flicker = (f: number, seed: number, rate = 0.12) => {
  const burst = noise(f / 17, seed) > 0.1 ? 1 : 0.25;
  return hash(Math.floor(f / 2), seed) < rate * burst * 2 ? 0.12 : 0.9 + 0.1 * noise(f / 3, seed + 5);
};
