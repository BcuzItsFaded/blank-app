import {P, clamp, hash} from './math';
import type {Ctx} from './stage';

/** analytic two-bone IK. dir = which side the joint bends to (+1/-1) */
export const ik2 = (a: P, c: P, l1: number, l2: number, dir: number): [P, P] => {
  const dx = c.x - a.x, dy = c.y - a.y, d = clamp(Math.hypot(dx, dy), Math.abs(l1 - l2) + 0.5, (l1 + l2) * 0.999), an = Math.atan2(dy, dx);
  const k = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  return [{x: a.x + Math.cos(an + k * dir) * l1, y: a.y + Math.sin(an + k * dir) * l1}, {x: a.x + Math.cos(an) * d, y: a.y + Math.sin(an) * d}];
};
/** FABRIK for creature limbs. poles push each inner joint sideways so it can bend the wrong way */
export const chain = (root: P, end: P, lens: number[], poles: number[]): P[] => {
  const n = lens.length, tot = lens.reduce((a, b) => a + b, 0), dx = end.x - root.x, dy = end.y - root.y, d = Math.hypot(dx, dy) || 1;
  const nx = -dy / d, ny = dx / d, k = Math.min(1, (tot * 0.995) / d), e = {x: root.x + dx * k, y: root.y + dy * k};
  const p: P[] = [root]; let acc = 0; const slack = Math.max(0, tot - d);
  for (let i = 1; i < n; i++) { acc += lens[i - 1] / tot; const o = poles[i - 1] * (slack * 0.7 + 6); p.push({x: root.x + dx * k * acc + nx * o, y: root.y + dy * k * acc + ny * o}); }
  p.push(e);
  const pull = (a: P, b: P, l: number) => { const h = Math.hypot(b.x - a.x, b.y - a.y) || 1; return {x: a.x + ((b.x - a.x) / h) * l, y: a.y + ((b.y - a.y) / h) * l}; };
  for (let it = 0; it < 12; it++) {
    p[n] = e; for (let i = n - 1; i > 0; i--) p[i] = pull(p[i + 1], p[i], lens[i]);
    p[0] = root; for (let i = 1; i <= n; i++) p[i] = pull(p[i - 1], p[i], lens[i - 1]);
  }
  return p;
};

/** vol > 0 gives limbs a shaded underside */
export const style = {/** rich: the plain white oval-headed stickman, in detailed clothes */ rich: false, vol: 0};
export type Ink = {fill: string; line: string; lw: number; hi?: string; seed: number; sil?: string; rough?: number};
const samplePath = (pts: P[], round: number) => {
  const o: P[] = []; const L = (a: P, b: P, k: number) => ({x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k});
  let cur = pts[0];
  const line = (a: P, b: P, n: number) => { for (let i = 0; i < n; i++) o.push(L(a, b, i / n)); };
  for (let i = 1; i < pts.length - 1; i++) {
    const a = L(pts[i], pts[i - 1], round), b = L(pts[i], pts[i + 1], round); line(cur, a, 4);
    for (let j = 0; j < 5; j++) { const k = j / 5; o.push(L(L(a, pts[i], k), L(pts[i], b, k), k)); } cur = b;
  }
  line(cur, pts[pts.length - 1], 4); o.push(pts[pts.length - 1]); return o;
};
/** tapered, slightly wobbling ink limb through joints */
export const limb = (c: Ctx, pts: P[], w0: number, w1: number, ink: Ink, round = 0.28, knob = 0) => {
  const s = samplePath(pts, round), n = s.length - 1, a: P[] = [], b: P[] = [], m: P[] = [];
  const near = (p: P) => knob ? pts.slice(1, -1).reduce((v, q) => Math.max(v, Math.exp(-((p.x - q.x) ** 2 + (p.y - q.y) ** 2) / (w0 * w0 * 0.9))), 0) * knob : 0;
  for (let i = 0; i <= n; i++) {
    const p = s[Math.max(0, i - 1)], q = s[Math.min(n, i + 1)], d = Math.hypot(q.x - p.x, q.y - p.y) || 1, nx = -(q.y - p.y) / d, ny = (q.x - p.x) / d;
    const w = (w0 + (w1 - w0) * (i / n)) / 2 * (1 + near(s[i])) , j = ink.sil ? 0 : (hash(i, ink.seed) - 0.5) * Math.min(w0 * 0.16, 2.6) * (ink.rough ?? 1), j2 = ink.sil ? 0 : (hash(i, ink.seed + 9) - 0.5) * Math.min(w0 * 0.16, 2.6) * (ink.rough ?? 1);
    a.push({x: s[i].x + nx * (w + j), y: s[i].y + ny * (w + j)}); b.push({x: s[i].x - nx * (w + j2), y: s[i].y - ny * (w + j2)}); m.push({x: s[i].x - Math.abs(nx) * w * 0.4, y: s[i].y - w * 0.4 * Math.abs(ny)});
  }
  c.beginPath(); a.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)));
  c.arc(s[n].x, s[n].y, w1 / 2, Math.atan2(a[n].y - s[n].y, a[n].x - s[n].x), Math.atan2(b[n].y - s[n].y, b[n].x - s[n].x), true);
  for (let i = n; i >= 0; i--) c.lineTo(b[i].x, b[i].y);
  c.arc(s[0].x, s[0].y, w0 / 2, Math.atan2(b[0].y - s[0].y, b[0].x - s[0].x), Math.atan2(a[0].y - s[0].y, a[0].x - s[0].x), true); c.closePath();
  if (ink.sil) { c.fillStyle = ink.sil; c.fill(); return; }
  c.strokeStyle = ink.line; c.lineWidth = ink.lw * 2; c.lineJoin = 'round'; c.stroke(); c.fillStyle = ink.fill; c.fill();
  if (style.vol && w0 > 5.5 && w0 < 45) { c.beginPath(); for (let i = 0; i <= n; i++) { const w = (w0 + (w1 - w0) * (i / n)) / 2, x = s[i].x * 2 - m[i].x, y = s[i].y * 2 - m[i].y; i ? c.lineTo(x, y) : c.moveTo(x, y); void w; } c.strokeStyle = `rgba(5,6,18,${0.5 * style.vol})`; c.lineCap = 'butt'; c.lineWidth = Math.min(w0, w1) * 0.46; c.stroke(); c.lineCap = 'round'; }
  if (ink.hi) { c.beginPath(); m.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y))); c.strokeStyle = ink.hi; c.lineWidth = clamp(w0 * 0.16, 0.8, 5); c.stroke(); }
};
/** long-fingered hand. ang = pointing direction, curl in radians per knuckle */
export const hand = (c: Ctx, p: P, ang: number, len: number, spread: number, curl: number | number[], ink: Ink, w = 5, n = 4) => {
  for (let i = 0; i < n; i++) {
    let a = ang + (i - (n - 1) / 2) * spread; const cu = Array.isArray(curl) ? curl[i] : curl, l = len * [0.82, 1, 0.94, 0.7][i % 4], pts = [p];
    for (let s = 0; s < 3; s++) { const q = pts[s], k = [0.42, 0.33, 0.25][s]; pts.push({x: q.x + Math.cos(a) * l * k, y: q.y + Math.sin(a) * l * k}); a += cu; }
    limb(c, pts, w, w * 0.32, ink, 0.2, 0.35);
  }
};
