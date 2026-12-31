import {P, TAU, clamp, hash, lerp, mix, noise, rgb, smooth} from './math';
import {HIDE, SKIN, Face, drawHead, face0} from './head';
import {Ink, hand, ik2, limb, style} from './ik';
import type {Ctx} from './stage';

/** proportions never change, except through mut (the intentional transformation) */
export const bones = (m = 0) => ({thigh: 62 * (1 + 0.8 * m), shin: 62 * (1 + 0.8 * m), torso: 92 * (1 + 0.35 * m), up: 50 * (1 + 1.2 * m), fore: 50 * (1 + 1.3 * m), neck: 15 + 42 * m, head: 30, fing: 11 + 92 * m});
export type Pose = {
  hx: number; hy: number; face: number; lean: number; curve: number; tilt: number; hdx: number; hdy: number;
  fl: P; fr: P; fla: number; fra: number; hl: P; hr: P; elbow: number; knee: number; mut: number; fingers: number; curl: number; ha: number; hb: number; look: Face;
};
/** Everything is relative: feet are offsets from hip x and the ground; hands are offsets from the shoulder; +x = forward */
type Local = Partial<Omit<Pose, 'look'>> & {look?: Partial<Face>};
export const pose = (x: number, ground: number, face: number, hipH: number, l: Local): Pose => {
  const w = (p: P | undefined, d: P) => p ?? d;
  return {lean: 0.03, curve: 0.05, tilt: 0, hdx: 0, hdy: 0, fla: 0, fra: 0, elbow: 1, knee: 1, mut: 0, fingers: 0.32, curl: 0.12, ha: 9, hb: 9, ...l,
    hx: x, hy: ground - hipH, face, fl: (() => { const p = w(l.fl, {x: 9, y: 0}); return {x: x + p.x * face, y: ground + p.y}; })(), fr: (() => { const p = w(l.fr, {x: -9, y: 0}); return {x: x + p.x * face, y: ground + p.y}; })(),
    hl: w(l.hl, {x: 10, y: 92}), hr: w(l.hr, {x: -8, y: 93}), look: {...face0, turn: face * 0.62, ...l.look, mut: l.mut ?? l.look?.mut ?? 0}};
};
export const lerpPose = (a: any, b: any, k: number): any => {
  k = clamp(k); if (typeof a === 'number' && typeof b === 'number') return lerp(a, b, k); if (typeof a !== 'object' || !a || !b) return k > 0.5 ? b : a;
  const o: any = {}; for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) o[key] = key === 'face' ? (k > 0.5 ? b.face : a.face) : lerpPose(a[key], b[key], k); return o;
};
export const blinkAt = (t: number, seed = 1, every = 2.3) => { const i = Math.floor(t / every), at = hash(i, seed) * (every - 0.3), d = (t - i * every - at) / 0.17; return d > 0 && d < 1 ? Math.sin(d * Math.PI) : 0; };

// ---------- human cycles: driven by distance travelled, so planted feet never slide ----------
const step = (ph: number, A: number, duty: number, lift: number, kick: number) => {
  ph = ((ph % 1) + 1) % 1; if (ph < duty) return {x: lerp(A, -A, ph / duty), y: 0, a: ph < 0.1 ? -0.35 * (1 - ph / 0.1) : ph > duty - 0.18 ? ((ph - duty + 0.18) / 0.18) * 0.6 : 0};
  const k = (ph - duty) / (1 - duty), e = smooth(k); return {x: lerp(-A, A, e) - kick * Math.sin(k * Math.PI) * 0.25, y: -Math.pow(Math.sin(Math.PI * Math.pow(k, 0.8)), 1.1) * lift, a: lerp(0.8, -0.35, e)};
};
export const walk = (d: number, t: number, o: {stride?: number; tremble?: number; back?: boolean} = {}) => {
  const S = o.stride ?? 156, ph = d / S, A = S * 0.6 / 2, l = step(ph, A, 0.6, 17, 6), r = step(ph + 0.5, A, 0.6, 17, 6), s = Math.sin(ph * TAU), tr = (o.tremble ?? 0) * noise(t * 22, 8);
  return {hip: 117 + Math.cos(ph * TAU * 2 + 0.6) * -2.6, l: {lean: 0.07 + 0.015 * Math.sin(ph * TAU * 2), curve: 0.06, tilt: 0.03 * Math.sin(ph * TAU * 2 + 1), fl: l, fr: r, fla: l.a, fra: r.a, hl: {x: -s * 0 + Math.cos(ph * TAU + Math.PI) * 34 + 6 + tr, y: 90 - Math.abs(Math.cos(ph * TAU)) * 6}, hr: {x: Math.cos(ph * TAU) * 34 + 6 + tr, y: 90 - Math.abs(Math.cos(ph * TAU)) * 6}} as Local};
};
export const run = (d: number, t: number, o: {stride?: number; panic?: number} = {}) => {
  const S = o.stride ?? 330, ph = d / S, A = S * 0.33 / 2, l = step(ph, A, 0.33, 66, 60), r = step(ph + 0.5, A, 0.33, 66, 60), pn = o.panic ?? 0, c1 = Math.cos(ph * TAU + Math.PI), c2 = -c1;
  const arm = (c: number, s: number) => ({x: 14 + c * 48 + noise(t * 9, s) * 9 * pn, y: 50 - c * 30 - Math.abs(c) * 6 + noise(t * 8, s + 1) * 9 * pn});
  return {hip: 111 - Math.cos((ph * 2 + 0.08) * TAU) * 7, l: {lean: 0.34 + 0.04 * Math.sin(ph * TAU * 2), curve: 0.1, tilt: -0.16 + 0.04 * Math.sin(ph * TAU * 2 + 1), fl: l, fr: r, fla: l.a, fra: r.a, hl: arm(c1, 11), hr: arm(c2, 15)} as Local};
};
/** hands-and-knees crawl */
export const crawl = (d: number, t: number) => {
  const S = 110, g = (o: number) => step(d / S + o, S * 0.3, 0.6, 14, 0), a = g(0), b = g(0.5), sw = Math.sin((d / S) * TAU);
  return {hip: 61 + sw * 2, l: {lean: 1.28 + 0.04 * sw, curve: -0.12, tilt: -0.95, hdx: 4, fl: {x: -52 + a.x * 0.8, y: a.y * 0.4}, fr: {x: -52 + b.x * 0.8, y: b.y * 0.4}, fla: 1.2, fra: 1.2, hl: {x: 6 + b.x, y: 91 + b.y + sw * 2}, hr: {x: 6 + a.x, y: 91 + a.y + sw * 2}, elbow: 1} as Local};
};
export const idle = (t: number, tremble = 0) => {
  const b = Math.sin(t * (2.2 + tremble * 5)), n = (s: number) => noise(t * 24, s) * tremble * 1.8;
  return {hip: 121 + b * 0.8, l: {lean: 0.03 + tremble * 0.05 + b * 0.008, curve: 0.05 + b * 0.02 + tremble * 0.12, hdx: n(1), hdy: b * 1.2 + n(2), hl: {x: 9 + n(3) + tremble * 14, y: 92 - tremble * 24 + b}, hr: {x: -5 + n(4) + tremble * 14, y: 93 - tremble * 22 + b}} as Local};
};
/** curled up on the floor, knees to chest */
export const cower = (t: number, tremble = 1) => {
  const b = Math.sin(t * 7), n = (s: number) => noise(t * 25, s) * tremble * 2;
  return {hip: 17, l: {lean: 0.3 + b * 0.015, curve: 0.35, tilt: 0.12, hdx: 4 + n(1), hdy: b * 1.4 + n(2), fl: {x: 58, y: 0}, fr: {x: 46, y: 0}, hl: {x: 50 + n(3), y: 38 + n(5)}, hr: {x: 44 + n(4), y: 46 + n(6)}, elbow: 1} as Local};
};

// ---------- dressing for the slim stickman ----------
/** a point k along a jointed limb, offset w across it */
const on = (pts: P[], k: number, w: number): P => { const n = pts.length - 1, q = clamp(k) * n, i = Math.min(n - 1, Math.floor(q)), a = pts[i], b = pts[i + 1], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1; return {x: lerp(a.x, b.x, q - i) - (dy / l) * w, y: lerp(a.y, b.y, q - i) + (dx / l) * w}; };
const pen = (c: Ctx, ps: P[], w: number, col: string) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); ps.forEach((q, i) => (i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y))); c.stroke(); };
const sleeve = (c: Ctx, p: P[], w0: number, w1: number, col: number[], k: number) => {
  const R = (q: number) => lerp(w0, w1, q) / 2, d = (a: number) => `rgba(8,6,12,${a})`;
  for (let i = 0; i < 24; i++) { const q = 0.06 + (i / 24) * 0.78; if (Math.abs(q - 0.5) < 0.06) continue; pen(c, [on(p, q, R(q) - 0.4), on(p, q + 0.03, R(q) - 2.4 - hash(i, 5) * 2)], 0.8, d(0.42)); }
  for (const [q, s] of [[0.42, -1], [0.46, 1], [0.54, -1], [0.58, 1], [0.12, 1], [0.76, -1]]) pen(c, [on(p, q, s * R(q)), on(p, q + 0.02, s * R(q) * 0.3), on(p, q + 0.01, -s * R(q) * 0.25)], 1.1, d(0.6)); // folds
  const e = [on(p, 0.4, -2.6), on(p, 0.4, 2.6), on(p, 0.49, 2.8), on(p, 0.49, -2.8), on(p, 0.4, -2.6)]; c.beginPath(); e.forEach((q, i) => (i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y))); c.fillStyle = rgb(mix(mix(col, [58, 34, 26], 0.6), [8, 8, 14], k)); c.fill(); c.setLineDash([1.6, 1.3]); pen(c, e, 0.8, rgb(mix(col, [255, 236, 196], 0.55), 0.8 - k)); c.setLineDash([]); // elbow patch
  pen(c, [on(p, 0.88, -R(0.88)), on(p, 0.88, R(0.88))], 1.4, d(0.8)); for (let i = 0; i < 5; i++) pen(c, [on(p, 0.9, -3.6 + i * 1.8), on(p, 0.99, -3.4 + i * 1.7)], 0.8, d(0.6)); // ribbed cuff
};
const trouser = (c: Ctx, p: P[], w0: number, w1: number, col: number[], k: number, F: number) => {
  const R = (q: number) => lerp(w0, w1, q) / 2, d = (a: number) => `rgba(3,3,9,${a})`, st = rgb(mix(col, [226, 196, 140], 0.6), 0.7 - k);
  c.setLineDash([2, 1.7]); pen(c, [0.04, 0.2, 0.36, 0.48].map((q) => on(p, q, F * R(q) * 0.45)), 0.9, st); pen(c, [0.54, 0.7, 0.9].map((q) => on(p, q, F * R(q) * 0.45)), 0.9, st); c.setLineDash([]); // outside seam
  for (let i = 0; i < 30; i++) { const q = 0.05 + (i / 30) * 0.86; pen(c, [on(p, q, F * R(q) - F * 0.4), on(p, q + 0.022, F * (R(q) - 2.2 - hash(i, 8) * 2))], 0.8, d(0.5)); }
  for (const [q, s] of [[0.43, 1], [0.47, -1], [0.53, 1], [0.57, -1], [0.08, 1], [0.14, 1], [0.82, -1], [0.87, 1]]) pen(c, [on(p, q, s * R(q)), on(p, q + 0.014, s * R(q) * 0.25), on(p, q + 0.004, -s * R(q) * 0.3)], 1.1, d(0.65));
  if (k < 0.2) { const u = on(p, 0.47, -F * 1.4); c.save(); c.translate(u.x, u.y); c.fillStyle = '#c9c4be'; c.beginPath(); c.ellipse(0, 0, 2.6, 1.7, 0.3, 0, TAU); c.fill(); pen(c, [{x: -3.4, y: -0.8}, {x: 3.2, y: -1.2}], 0.7, 'rgba(180,190,206,.8)'); pen(c, [{x: -3, y: 1}, {x: 3.4, y: 1}], 0.7, 'rgba(180,190,206,.8)'); c.restore(); } // torn knee
  pen(c, [on(p, 0.93, -R(0.93)), on(p, 0.93, R(0.93))], 1.5, d(0.8)); // turn-up
};
const shoe = (c: Ctx, an: P, fa: number, F: number, k: number, seed: number) => {
  const dim = (q: number[]) => rgb(mix(q, [8, 8, 14], k)); c.save(); c.translate(an.x, an.y); c.scale(F, 1); c.rotate(fa); c.lineJoin = 'round';
  c.beginPath(); c.moveTo(-7, -6); c.lineTo(5, -7); c.quadraticCurveTo(10, -3, 18, -1.5); c.quadraticCurveTo(24, 0, 23, 5); c.lineTo(-8, 5); c.quadraticCurveTo(-9, -1, -7, -6); c.closePath(); c.strokeStyle = '#08080b'; c.lineWidth = 5; c.stroke(); const g = c.createLinearGradient(0, -7, 0, 6); g.addColorStop(0, dim([104, 92, 88])); g.addColorStop(1, dim([44, 40, 44])); c.fillStyle = g; c.fill();
  c.fillStyle = dim([206, 204, 196]); c.beginPath(); c.moveTo(-8.6, 3); c.lineTo(23.4, 3); c.lineTo(23, 6.6); c.lineTo(-8.4, 6.6); c.closePath(); c.fill(); c.strokeStyle = '#08080b'; c.lineWidth = 1; c.stroke(); for (let i = 0; i < 9; i++) pen(c, [{x: -6 + i * 3.4, y: 4.6}, {x: -6 + i * 3.4, y: 6.6}], 0.8, 'rgba(8,8,12,.7)');
  c.beginPath(); c.arc(23, 5, 8, Math.PI, Math.PI * 1.42); c.strokeStyle = 'rgba(8,8,12,.75)'; c.lineWidth = 1.1; c.stroke(); for (let i = 0; i < 3; i++) pen(c, [{x: 4 + i * 3.2, y: -5.4 + i * 1.5}, {x: 6.8 + i * 3.2, y: -1.8 + i * 1.1}], 1.2, dim([222, 220, 212])); c.restore(); void seed;
};
export type DrawOpt = {seed: number; /** classic stick proportions, but dressed: slim full-length sleeves and trousers, collar, zip, shoes */ slim?: boolean; sil?: string; wind?: number; t?: number; back?: boolean; scarf?: boolean; floor?: number; hideNear?: boolean; legs?: boolean; skin?: number[]; shirt?: number[]; pants?: number[]; headFn?: (c: Ctx, x: number, y: number, r: number, rot: number, look: Face, seed: number) => void; onHead?: (c: Ctx, x: number, y: number, r: number, rot: number, turn: number) => void; onHand?: (c: Ctx, w: P) => void};
/** resolves IK and paints the figure; returns joints for attachments */
export const drawHuman = (c: Ctx, p: Pose, o: DrawOpt) => {
  const m = p.mut, B = bones(m), F = p.face, col = mix(o.skin ?? SKIN, HIDE, smooth(m)), lw = 3, sil = o.sil, sd = o.seed;
  const ink = (k: number, s: number): Ink => ({fill: rgb(mix(col, [10, 11, 16], k)), line: '#08080b', lw, hi: rgb(mix(col, [235, 242, 250], 0.45), 0.55 - k * 0.4), seed: sd * 17 + s, sil});
  const cloth = (k: number, s: number): Ink => ({fill: rgb(mix(o.shirt ?? col, [10, 10, 16], k)), line: '#08080b', lw, hi: rgb(mix(o.shirt ?? col, [240, 240, 250], 0.35), 0.4), seed: sd * 13 + s, sil});
  const hip = {x: p.hx, y: p.hy}, a = p.lean, mid = {x: hip.x + Math.sin(a - p.curve) * F * B.torso * 0.5, y: hip.y - Math.cos(a - p.curve) * B.torso * 0.5};
  const sh = {x: mid.x + Math.sin(a + p.curve) * F * B.torso * 0.5, y: mid.y - Math.cos(a + p.curve) * B.torso * 0.5}, na = a * 0.55 + p.tilt * 0.5;
  const neck = {x: sh.x + Math.sin(na) * F * B.neck + p.hdx * F * 0.6, y: sh.y - Math.cos(na) * B.neck + p.hdy * 0.6}, ha = na + p.tilt * 0.5, hr = B.head * (1 + 0.12 * m), hd = {x: neck.x + Math.sin(ha) * F * hr * 0.92 + p.hdx * F * 0.4, y: neck.y - Math.cos(ha) * hr * lerp(0.92, 1.2, m) + p.hdy * 0.4};
  const arm = (h: P, k: number, s: number, ang: number) => {
    const root = {x: sh.x, y: sh.y + 7}, t = {x: sh.x + h.x * F, y: sh.y + h.y + (o.slim ? clamp((h.y - 60) / 30) * 10 : 0)}, [e, w] = ik2(root, t, B.up, B.fore, p.elbow * F); limb(c, [root, e, w], 9 + m * 1.5, 7, ink(k, s), 0.22, m * 0.5); if (o.shirt && !sil && o.slim) { const u = {x: lerp(e.x, w.x, 0.86), y: lerp(e.y, w.y, 0.86)}, v = {x: lerp(e.x, w.x, 0.7), y: lerp(e.y, w.y, 0.7)}; limb(c, [root, e, u], 12.5, 10, cloth(k, s), 0.24); sleeve(c, [root, e, u], 12.5, 10, o.shirt, k); } else if (o.shirt && !sil) limb(c, [root, {x: lerp(root.x, e.x, 0.72), y: lerp(root.y, e.y, 0.72)}], 14, 13.5, cloth(k, s));
    const d = ang < 8 ? ang : Math.atan2(w.y - e.y, w.x - e.x); hand(c, w, d, o.slim ? 14 : B.fing, p.fingers, p.curl * F, {...ink(k, s + 3), lw: lerp(2.2, 1.8, m)}, lerp(o.slim ? 3.9 : 4.6, 5.4, m), m > 0.1 || o.slim ? 4 : 3); return w;
  };
  const leg = (f: P, k: number, s: number, fa: number) => {
    const [kn, an] = ik2(hip, {x: f.x, y: f.y - 5}, B.thigh, B.shin, -p.knee * F); limb(c, [hip, kn, an], 11 + m, 8, ink(k, s), 0.2, m * 0.5); if (o.slim && o.pants && !sil) { limb(c, [hip, kn, {x: lerp(kn.x, an.x, 0.93), y: lerp(kn.y, an.y, 0.93)}], 14, 10.5, {...cloth(k, s), fill: rgb(mix(o.pants, [8, 8, 14], k)), hi: rgb(mix(o.pants, [220, 230, 250], 0.35), 0.4)}, 0.2); trouser(c, [hip, kn, {x: lerp(kn.x, an.x, 0.93), y: lerp(kn.y, an.y, 0.93)}], 14, 10.5, o.pants, k, F); shoe(c, an, fa, F, k, sd * 11 + s); return kn; } if (o.pants && !sil) limb(c, [hip, kn, {x: lerp(kn.x, an.x, 0.86), y: lerp(kn.y, an.y, 0.86)}], 18, 13.5, {...cloth(k, s), fill: rgb(mix(o.pants, [8, 8, 14], k)), hi: rgb(mix(o.pants, [220, 230, 250], 0.35), 0.4)}, 0.2);
    limb(c, [an, {x: an.x + Math.cos(fa) * F * (17 + m * 16), y: an.y + 2 + Math.sin(fa) * (17 + m * 16)}], 7.5, 5, ink(k, s + 5)); return kn;
  };
  if (o.floor !== undefined && !sil) for (const q of [p.fl, p.fr]) { const h = clamp(1 - (o.floor - q.y) / 60); c.fillStyle = `rgba(0,0,4,${0.5 * h})`; c.beginPath(); c.ellipse(q.x + 6 * F, o.floor + 3, 26 - 6 * (1 - h), 5.5, 0, 0, TAU); c.fill(); }
  arm(p.hr, 0.34, 1, p.hb); if (o.legs !== false) leg(p.fr, 0.34, 2, p.fra);
  limb(c, [hip, mid, sh], o.slim ? 17 : o.shirt ? 22 : 13, o.slim ? 22 : o.shirt ? 25 : 19 + m * 5, o.shirt ? cloth(0, 3) : ink(0, 3), 0.4);
  if (o.slim && !sil) { // zip, hem, pocket, collar
    const at = (k: number, w: number) => { const a0 = k < 0.5 ? hip : mid, b0 = k < 0.5 ? mid : sh, q = k < 0.5 ? k * 2 : k * 2 - 1, dx = b0.x - a0.x, dy = b0.y - a0.y, l = Math.hypot(dx, dy) || 1; return {x: lerp(a0.x, b0.x, q) - (dy / l) * w * F, y: lerp(a0.y, b0.y, q) + (dx / l) * w * F}; }, ln = (ps: P[], w: number, col: string) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); ps.forEach((q, i) => (i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y))); c.stroke(); };
    const dk = (a: number) => `rgba(8,6,12,${a})`, st = rgb(mix(o.shirt ?? col, [255, 236, 196], 0.55), 0.75), R = (k: number) => lerp(8, 10.6, k);
    for (let i = 0; i < 26; i++) { const k = 0.1 + (i / 26) * 0.86; ln([at(k, -R(k) + 0.6), at(k - 0.035, -R(k) + 3.4 + hash(i, 9) * 3)], 0.8, dk(0.42)); } // hatching down the shaded back
    ln([at(0.76, -R(0.76)), at(0.72, -2), at(0.76, R(0.76))], 1.5, dk(0.7)); c.setLineDash([2.4, 1.8]); ln([at(0.735, -R(0.735)), at(0.695, -2), at(0.735, R(0.735))], 0.8, st); c.setLineDash([]); // yoke and its stitching
    ln([at(0.02, 6), at(0.3, 5.5), at(0.6, 6), at(0.98, 6)], 2.4, dk(0.85)); c.setLineDash([1.2, 1.4]); ln([at(0.05, 6), at(0.3, 5.5), at(0.6, 6), at(0.98, 6)], 1.1, 'rgba(206,212,220,.85)'); c.setLineDash([]); ln([at(0.86, 6), at(0.8, 7)], 1.8, '#d4d8de'); // zip and its pull
    ln([at(0.1, R(0.1)), at(0.1, -R(0.1))], 1.5, dk(0.8)); for (let i = 0; i < 9; i++) ln([at(0.09, -7 + i * 1.8), at(0.01, -7 + i * 1.8)], 0.8, dk(0.6)); // ribbed hem
    ln([at(0.4, 3.4), at(0.38, -4), at(0.34, -4), at(0.36, 3.4), at(0.4, 3.4)], 1.3, dk(0.8)); ln([at(0.35, -3.6), at(0.2, -3.4), at(0.19, 3), at(0.35, 3.2)], 1.1, dk(0.65)); c.fillStyle = '#c9ccd2'; { const q = at(0.36, -0.4); c.beginPath(); c.arc(q.x, q.y, 1, 0, TAU); c.fill(); } // flap pocket
    for (const [k, w, l] of [[0.47, -9, 5], [0.56, -9, 7], [0.64, -9, 4], [0.5, 9, -2]]) ln([at(k, w), at(k - 0.03, w + l * 0.6), at(k - 0.02, w + l)], 1.1, dk(0.55));
    if (style.rich) { // badge, drawstrings, side seam, folds, dirt
      for (const w of [3, 8.4]) { const a0 = at(0.93, w), b0 = at(0.7 + w * 0.006, w + 0.6); ln([a0, b0], 1.7, dk(0.8)); ln([a0, b0], 0.8, '#d6d2c6'); c.fillStyle = '#d6d2c6'; c.beginPath(); c.arc(b0.x, b0.y, 1.1, 0, TAU); c.fill(); }
      { const q = at(0.62, -3); c.beginPath(); c.arc(q.x, q.y, 3.3, 0, TAU); c.fillStyle = '#cfc6b2'; c.fill(); c.strokeStyle = '#08080b'; c.lineWidth = 0.9; c.stroke(); ln([{x: q.x - 1.6, y: q.y}, {x: q.x + 1.6, y: q.y}], 0.8, '#5a2226'); ln([{x: q.x, y: q.y - 1.6}, {x: q.x, y: q.y + 1.6}], 0.8, '#5a2226'); }
      for (let i = 0; i < 7; i++) { const k = 0.14 + i * 0.12, s = i % 2 ? 1 : -1; ln([at(k, s * R(k) * 0.95), at(k + 0.035, s * R(k) * 0.45), at(k + 0.02, s * R(k) * 0.1)], 0.9, i % 3 ? dk(0.45) : st); } for (let i = 0; i < 12; i++) { const q = at(0.05 + hash(i, 21) * 0.5, (hash(i, 22) - 0.5) * 15); c.fillStyle = `rgba(52,38,24,${0.25 + hash(i, 23) * 0.35})`; c.beginPath(); c.ellipse(q.x, q.y, 0.6 + hash(i, 24) * 1.4, 0.5 + hash(i, 25), 0.4, 0, TAU); c.fill(); }
    }
  } else if (o.pants && !sil) { limb(c, [{x: mid.x, y: mid.y}, {x: lerp(mid.x, sh.x, 0.8), y: lerp(mid.y, sh.y, 0.8)}], 25, 31, cloth(0, 3), 0.4); c.strokeStyle = 'rgba(6,4,12,.5)'; c.lineWidth = 1.5; for (let i = 0; i < 4; i++) { const k = 0.12 + i * 0.24, q = {x: lerp(hip.x, sh.x, k), y: lerp(hip.y, sh.y, k)}; c.beginPath(); c.moveTo(q.x - 9, q.y - 3 + hash(i, 5) * 5); c.quadraticCurveTo(q.x, q.y + 5, q.x + 8, q.y - 2); c.stroke(); } }
  if (m > 0.4 && !sil) { c.strokeStyle = rgb([150, 156, 166], 0.4 * m); c.lineWidth = 1.8; for (let i = 0; i < 5; i++) { const k = 0.2 + i * 0.16, q = {x: lerp(mid.x, sh.x, k), y: lerp(mid.y, sh.y, k)}; c.beginPath(); c.moveTo(q.x - 8, q.y + 2); c.quadraticCurveTo(q.x, q.y - 4, q.x + 8, q.y + 2); c.stroke(); } }
  if (o.legs !== false) leg(p.fl, 0, 4, p.fla);
  limb(c, [sh, neck, {x: (neck.x + hd.x) / 2, y: (neck.y + hd.y) / 2}], 9 + m * 3, 8 + m * 2, ink(0, 6), 0.35, m * 0.25);
  if (o.slim && !sil) { limb(c, [{x: sh.x - 5 * F, y: sh.y - 6}, {x: sh.x - 13 * F, y: sh.y + 2}, {x: sh.x - 12 * F, y: sh.y + 12}], 11, 7, cloth(0.3, 9), 0.4); c.strokeStyle = 'rgba(8,6,12,.55)'; c.lineWidth = 1; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(sh.x - (9 + i * 2) * F, sh.y - 3 + i * 2); c.lineTo(sh.x - (13 + i) * F, sh.y + 5 + i * 2.4); c.stroke(); } } // hood, hanging down his back
  if (o.slim && !sil) limb(c, [{x: sh.x - 7 * F, y: sh.y - 5}, {x: sh.x + 1 * F, y: sh.y - 2}, {x: sh.x + 9 * F, y: sh.y - 5}], 9, 8, cloth(0.12, 7), 0.4);
  if (o.headFn && !sil) o.headFn(c, hd.x, hd.y, hr, ha * F, p.look, sd); else drawHead(c, hd.x, hd.y, hr, ha * F, {...p.look, back: o.back, skin: o.skin}, sd, sil); if (!sil) o.onHead?.(c, hd.x, hd.y, hr, ha * F, p.look.turn);
  if (o.scarf !== false) drawScarf(c, {x: lerp(sh.x, neck.x, 0.35), y: lerp(sh.y, neck.y, 0.35) - 3}, F, o.wind ?? 0, o.t ?? 0, sd, m, sil);
  if (!o.hideNear) { const w = arm(p.hl, 0, 8, p.ha); o.onHand?.(c, w); }
  return {hip, sh, hd, neck};
};
const RED = [150, 22, 32];
/** scarf: each link lags further behind the wind, so it whips instead of swinging as one piece */
export const drawScarf = (c: Ctx, at: P, F: number, wind: number, t: number, seed: number, m = 0, sil?: string, S = 1) => {
  const ink = (k: number, s: number): Ink => ({fill: rgb(mix(RED, [20, 4, 10], k)), line: '#0b0507', lw: 2.2 * S, hi: rgb([214, 62, 66], 0.5), seed: seed * 3 + s, sil, rough: S > 2 ? 0.8 : 1}); const w = clamp(Math.abs(wind));
  for (const [i, n, off] of [[0, 6, 0], [1, 5, 1.1]]) {
    const pts = [{x: at.x - F * 7 * S, y: at.y + 2 * S}]; for (let j = 0; j < n; j++) { const a = lerp(0.12, 1.45, w) + Math.sin(t * (3 + w * 11) - j * 0.95 + off) * lerp(0.1, 0.34, w) * (0.4 + j * 0.2), l = (13 - i * 2) * S, q = pts[j]; pts.push({x: q.x - Math.sin(a) * F * l, y: q.y + Math.cos(a) * l}); }
    limb(c, pts, 11 * S, (m > 0.5 ? 4 : 9) * S, ink(0.25 + i * 0.2, i), 0.45);
  }
  limb(c, [{x: at.x - 13 * S, y: at.y - 1 * S}, {x: at.x, y: at.y + 5 * S}, {x: at.x + 13 * S, y: at.y - 2 * S}], 12 * S, 11 * S, ink(0, 5), 0.45);
};
/** cast shadow of a pose on the floor: squash/shear about the contact line */
export const castShadow = (c: Ctx, p: Pose, ground: number, skew: number, len: number, seed: number, t = 0, wind = 0) => {
  c.save(); c.translate(0, ground); c.transform(1, 0, skew, -len, 0, 0); c.translate(0, -ground); drawHuman(c, p, {seed, sil: '#020204', t, wind}); c.restore();
};
