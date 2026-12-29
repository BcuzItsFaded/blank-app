import tl from './timeline.json';
export type Line = {who: string; text: string; start: number; end: number; vis: [number, number, string][]; env: number[]};
export const T = tl as unknown as {title: string; fps: number; duration: number; cues: Record<string, number>; lines: Record<string, Line>};
export const C = T.cues, L = T.lines;
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const back = (x: number) => {x = clamp(x); const c = 1.9; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2;};
export const smooth = (x: number) => {x = clamp(x); return x * x * (3 - 2 * x);};
export const ramp = (t: number, a: number, b: number) => smooth((t - a) / (b - a));
export const pop = (t: number, a: number, d = 0.35) => (t < a ? 0 : back((t - a) / d));

export type Hand = 'open' | 'fist' | 'point';
export type Pose = {
  x: number; y: number; turn: number; tilt: number; lean: number; lookX: number; lookY: number; lid: number; brow: number; ang: number;
  smile: number; eye: number; neck: number; squash: number; walk: number; lx: number; ly: number; rx: number; ry: number; gl: Hand; gr: Hand;
};
/** Fold keyframes over a base pose. Each key eases in with overshoot from whatever came before. */
export type Key = [number, Partial<Pose>, number?];
export const track = (t: number, base: Pose, keys: Key[]): Pose => {
  let s: any = {...base};
  for (const [at, p, d = 0.28] of keys) {
    if (t < at) break;
    const k = back((t - at) / d), n: any = {...s};
    for (const [key, v] of Object.entries(p)) n[key] = typeof v === 'number' ? lerp(s[key], v, k) : v;
    s = n;
  }
  return s;
};
export type Mouth = {w: number; h: number; teeth: number; tongue: number; round: number};
const M: Record<string, Mouth> = {
  _: {w: 44, h: 0, teeth: 0, tongue: 0, round: 0}, A: {w: 48, h: 42, teeth: 0.7, tongue: 1, round: 0.3}, E: {w: 58, h: 25, teeth: 1, tongue: 0.5, round: 0},
  O: {w: 36, h: 38, teeth: 0, tongue: 0.3, round: 1}, U: {w: 23, h: 22, teeth: 0, tongue: 0, round: 1}, M: {w: 40, h: 0, teeth: 0, tongue: 0, round: 0},
  F: {w: 42, h: 11, teeth: 1, tongue: 0, round: 0}, L: {w: 45, h: 21, teeth: 0.8, tongue: 1, round: 0}, S: {w: 52, h: 14, teeth: 1, tongue: 0, round: 0},
};
const at = (t: number, who: string) => {
  for (const l of Object.values(L)) if (l.who === who && t >= l.start && t < l.end) for (const v of l.vis) if (t >= v[0] && t < v[1]) return M[v[2]];
  return M._;
};
export const mouthAt = (t: number, who: string): Mouth => {
  const s = [-0.03, 0, 0.015, 0.03].map((d) => at(t + d, who)), o: any = {};
  for (const k of ['w', 'h', 'teeth', 'tongue', 'round'] as const) o[k] = s.reduce((a, m) => a + m[k], 0) / s.length;
  return o;
};
export const loud = (t: number, who: string) => {
  for (const l of Object.values(L)) if (l.who === who && t >= l.start && t < l.end) {
    const i = (t - l.start) * 30, e = l.env, g = (j: number) => e[clamp(Math.floor(j), 0, e.length - 1)];
    return (g(i - 1) + g(i) + g(i + 1)) / 3;
  }
  return 0;
};
export const blink = (t: number, seed: number) => {
  const p = 2.3 + seed * 0.37, u = (t + seed * 1.3) % p;
  return u < 0.16 ? Math.sin((u / 0.16) * Math.PI) : 0;
};
