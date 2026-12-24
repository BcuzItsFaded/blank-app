// A drawing is a list of lines and colour blocks in local units; flush() lays them out in time: light construction, pencil, then colour as its own pass.
import { pen, blob, occ, text, drain, spline, closedSpline, ell, C, MARKS, lerp, seed } from './engine.js';
export { ell, C, seed };
const rc = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
export class D {
  constructor(ox, oy, k = 1) { this.k = k; this.o = [ox, oy]; this.q = []; this.g = 0; this.shapes = []; }
  P(p) { return p.map(([x, y]) => [x * this.k + this.o[0], y * this.k + this.o[1]]); }
  add(phase, m) { this.q.push([this.g, phase, m]); return m; }
  next() { this.g++; return this; }
  l(p, o = {}) { this.add(o.layer === 'light' ? 0 : 1, pen(this.P(p), { ...o, w: (o.w ?? 2.4) * this.k })); return this; }
  L(p, o = {}) { return this.l(p, { straight: true, ...o }); }
  c(p, o) { return this.l(p, { layer: 'light', w: 1.5, wob: .3, ...o }); }
  f(p, col, o = {}) { this.add(2, blob(this.P(o.sp1 ? closedSpline(p) : p), col, o)); return this; }
  // an object: clears what is behind it, gets an outline, then its colour block
  s(p, col, o = {}) { const Q = o.round ? closedSpline(p) : p; this.shapes.push(this.P(Q)); this.add(1, occ(this.P(Q))); if (o.line !== false) this.add(1, pen(this.P([...Q, Q[0]]), { straight: true, w: (o.w ?? 2.4) * this.k, ta: .04, tb: .05, wob: o.wob ?? .6 })); this.add(2, blob(this.P(Q), col || C.paper0, { ...o, ...(col ? {} : { dx: 0, dy: 0 }) })); return this; }
  r(x, y, w, h, col, o) { return this.s(rc(x, y, w, h), col, o); }
  e(x, y, a, b, col, o = {}) { return this.s(ell(x, y, a, b ?? a, o.rot || 0, .6, .6 + Math.PI * 2, 34).slice(0, -1), col, o); }
  t(s, x, y, z, o = {}) { this.add(o.phase ?? 3, text(s, x * this.k + this.o[0], y * this.k + this.o[1], z * this.k, o)); return this; }
  // spread the marks over [t0, t1]; small lifts between them; never slower than `slow` times their natural speed
  flush(t0, t1, slow = 1.7) { const q = this.q.map((e, i) => [...e, i]).sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[3] - b[3]).map(e => e[2]), lift = .02, tot = q.reduce((a, m) => a + m.cost + (m.nib ? lift : 0), 0), k = Math.min(slow, (t1 - t0) / tot); let t = t0; for (const m of q) { m.t0 = t; m.d = m.cost * k; t += (m.cost + (m.nib ? lift : 0)) * k; MARKS.push(m); } this.q = []; this.g = 0; this.end = t; return t; }
}
C.paper0 = '#ffffff';
const at = (m, t0, d) => { m.t0 = t0; m.d = d; MARKS.push(m); };

// ---- people
function limb(d, a, b, bend, w0, w1, col, o = {}) { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, e = [mx + nx * bend, my + ny * bend], A = spline([a, e, b], 3), n = A.length, l = [], r = []; A.forEach((p, i) => { const q = A[Math.min(n - 1, i + 1)], z = A[Math.max(0, i - 1)], k = Math.hypot(q[0] - z[0], q[1] - z[1]) || 1, w = lerp(w0, w1, i / (n - 1)); l.push([p[0] - (q[1] - z[1]) / k * w, p[1] + (q[0] - z[0]) / k * w]); r.unshift([p[0] + (q[1] - z[1]) / k * w, p[1] - (q[0] - z[0]) / k * w]); }); d.s([...l, ...r], col, { w: o.w || 2.1, dx: 2.5, dy: 2 }); }
const lw = u => Math.max(1.3, Math.min(2.5, u * .055 + .4));
export function face(d, x, y, u, o = {}) {   // u = head unit; centre of the face at x, y
  const w = lw(u), g = o.glasses, m = o.mood ?? .3;
  for (const s of [-1, 1]) { if (o.ears !== false) d.e(x + s * .44 * u, y + .06 * u, .08 * u, .13 * u, C.skin, { w: w * .8, dx: 1, dy: 1 }); }
  d.s(ell(x, y, .43 * u, .5 * u, 0, -1.5, 4.7, 36).map(([a, b]) => [a, b > y ? b + (b - y) * .06 : b]), C.skin, { w, dx: u * .06, dy: u * .04 });
  for (const s of [-1, 1]) { const ex = x + s * .18 * u, ey = y + .02 * u; if (o.closed) d.l([[ex - .07 * u, ey], [ex, ey + .035 * u], [ex + .07 * u, ey]], { w: w * .8 }); else if (u > 60) { d.l(ell(ex, ey, .02 * u, .036 * u, 0, 0, 7, 10), { w: 3, wob: 0 }); d.f(ell(ex, ey, .026 * u, .042 * u), C.hair, { dx: 0, dy: 0, amp: .2 }); d.l([[ex - .085 * u, ey - .02 * u], [ex, ey - .062 * u], [ex + .085 * u, ey - .02 * u]], { w: 2, wob: .1 }); } else d.l(ell(ex, ey, .022 * u, .035 * u, 0, 0, 7, 8), { w: w * .9, wob: 0 }); if (g) d.l(ell(ex, ey, .145 * u, .14 * u, 0, -2.8 * s, -2.8 * s + 6.6, 24), { w: w * .95, wob: .2 }); d.l([[ex - .09 * u, ey - (.21 - (s < 0 ? -.03 : .02) * (o.worry || 0)) * u], [ex, ey - .235 * u], [ex + .09 * u, ey - (.21 - (s > 0 ? -.03 : .02) * (o.worry || 0)) * u]], { w: w * .9, wob: .1 }); }
  if (g) d.l([[x - .04 * u, y], [x, y - .02 * u], [x + .04 * u, y]], { w: w * .8, wob: 0 });
  d.l([[x + .01 * u, y + .08 * u], [x + .05 * u, y + .18 * u], [x - .02 * u, y + .19 * u]], { w: w * .75, wob: .1 });
  d.l([[x - .11 * u, y + (.3 - m * .03) * u], [x, y + (.3 + m * .05) * u], [x + .11 * u, y + (.3 - m * .03) * u]], { w: w * .9, wob: .1 });
}
export function hat(d, x, y, u, col = C.woodL) { d.s([[x - .36 * u, y], [x - .33 * u, y - .3 * u], [x - .14 * u, y - .42 * u], [x, y - .36 * u], [x + .14 * u, y - .42 * u], [x + .33 * u, y - .3 * u], [x + .36 * u, y]], col, { w: lw(u), dx: 2, dy: 1.5 }); d.s(ell(x, y + .01 * u, .66 * u, .12 * u, 0, 0, 6.28, 30), col, { w: lw(u), dx: 2, dy: 1.5 }); d.f([[x - .35 * u, y - .02 * u], [x - .34 * u, y - .13 * u], [x + .34 * u, y - .13 * u], [x + .35 * u, y - .02 * u]], C.hair, { dx: 1, dy: 0, amp: .4 }); }
export const hairM = (d, x, y, u, col = C.hair) => d.s([[x - .44 * u, y - .02 * u], [x - .47 * u, y - .3 * u], [x - .3 * u, y - .56 * u], [x + .05 * u, y - .62 * u], [x + .36 * u, y - .5 * u], [x + .47 * u, y - .22 * u], [x + .43 * u, y], [x + .36 * u, y - .2 * u], [x + .1 * u, y - .3 * u], [x - .2 * u, y - .22 * u], [x - .35 * u, y - .24 * u]], col, { round: true, w: lw(u), dx: 1.5, dy: 1 });
export function man(d, x, y, h, o = {}) {
  const u = h / 5, p = (a, b) => [x + a * u, y + b * u], Pp = q => q.map(([a, b]) => p(a, b)), w = lw(u), J = o.jacket || C.navy, T = o.trousers || C.grey, HL = o.hl || [-.86, -1.95], HR = o.hr || [.86, -1.95];
  for (const s of [-1, 1]) d.e(...p(s * .3, -.08), .24 * u, .1 * u, C.hair, { w, dx: 1.5, dy: 1 });
  d.s(Pp([[-.5, -2.1], [.5, -2.1], [.5, -.16], [.1, -.16], [.03, -1.55], [-.03, -1.55], [-.1, -.16], [-.5, -.16]]), T, { w, dx: 3, dy: 1 });
  if (o.case) { const [cx, cy] = p(HR[0] + .02, HR[1] + .14); d.l([[cx - .16 * u, cy + .1 * u], [cx - .12 * u, cy - .04 * u], [cx + .12 * u, cy - .04 * u], [cx + .16 * u, cy + .1 * u]], { w }); d.r(cx - .5 * u, cy + .1 * u, u, .7 * u, C.wood, { w }); d.L([[cx - .5 * u, cy + .3 * u], [cx + .5 * u, cy + .3 * u]], { w: w * .7 }); }
  const arm = (s, H, b) => { limb(d, p(s * .56, -3.55), p(...H), (b ?? .12) * u * s, .2 * u, .14 * u, J, { w }); d.e(...p(H[0] + s * .02, H[1] + .1), .13 * u, .14 * u, C.skin, { w: w * .9, dx: 1, dy: 1 }); };
  if (o.back) arm(-1, HL, o.bl), arm(1, HR, o.br);
  d.r(...p(-.14, -4.02), .28 * u, .3 * u, C.skin, { w: w * .8, dx: 1, dy: 1 });
  d.s(Pp([[-.68, -3.5], [-.56, -3.74], [-.18, -3.88], [.18, -3.88], [.56, -3.74], [.68, -3.5], [.62, -2.7], [.68, -1.85], [-.68, -1.85], [-.62, -2.7]]), J, { w, dx: 3.5, dy: 2 });
  d.s(Pp([[-.2, -3.88], [0, -3.2], [.2, -3.88]]), C.white, { w: w * .9, dx: 0, dy: 0 }); if (o.tie !== false) d.s(Pp([[-.05, -3.8], [.05, -3.8], [.06, -3.36], [0, -3.24], [-.06, -3.36]]), C.brick, { w: w * .7, dx: 1, dy: 1 });
  d.L([p(0, -3.2), p(.01, -1.87)], { w: w * .85 }); d.l([p(-.2, -3.88), p(-.32, -3.5), p(-.02, -3.12)], { w: w * .8 }); d.l([p(.2, -3.88), p(.32, -3.5), p(.02, -3.12)], { w: w * .8 });
  if (!o.back) arm(-1, HL, o.bl), arm(1, HR, o.br);
  if (o.armBand) for (let i = 0; i < 4; i++) { const k = .35 + i * .14, a = [lerp(-.56, HL[0], k) - .02, lerp(-3.55, HL[1], k)]; d.L([p(a[0] - .26, a[1] - .06), p(a[0] + .18, a[1] + .06)], { w: w * .8 }); }
  if (o.head !== false) head(d, ...p(0, -4.4), u, o);
}
export function head(d, x, y, u, o = {}) { face(d, x, y, u, { glasses: true, ...o }); if (o.hat === false) hairM(d, x, y, u, o.hair); else hat(d, x, y - .3 * u, u, o.hatC); if (o.band) { d.s([[x - .45 * u, y - .4 * u], [x + .45 * u, y - .46 * u], [x + .47 * u, y - .18 * u], [x - .46 * u, y - .14 * u]], C.white, { w: lw(u), dx: 0, dy: 0 }); d.L([[x - .45 * u, y - .3 * u], [x + .46 * u, y - .24 * u]], { w: 1.2 }); d.L([[x - .44 * u, y - .16 * u], [x + .3 * u, y - .44 * u]], { w: 1.2 }); } }
export function woman(d, x, y, h, o = {}) {
  const u = h / 4.9, p = (a, b) => [x + a * u, y + b * u], Pp = q => q.map(([a, b]) => p(a, b)), w = lw(u), K = o.dress || C.rose, HL = o.hl || [-.5, -2.3], HR = o.hr || [.5, -2.3];
  for (const s of [-1, 1]) d.e(...p(s * .17, -.06), .16 * u, .08 * u, C.white, { w, dx: 0, dy: 0 });
  d.s(Pp([[-.5, -2.9], [.5, -2.9], [.46, -1.4], [.42, -.12], [-.42, -.12], [-.46, -1.4]]), K, { w, dx: 3.5, dy: 2 }); d.l([p(.12, -2.3), p(.2, -1.2), p(.16, -.14)], { w: w * .8 });
  d.r(...p(-.12, -3.98), .24 * u, .3 * u, C.skin, { w: w * .7, dx: 1, dy: 1 });
  d.s(Pp([[-.58, -3.45], [-.2, -3.82], [.2, -3.82], [.58, -3.45], [.5, -2.75], [-.5, -2.75]]), K, { w, dx: 3, dy: 2 });
  d.l([p(-.2, -3.82), p(.02, -3.4), p(.1, -2.95)], { w: w * .9 }); d.l([p(.2, -3.82), p(.05, -3.5), p(-.02, -3.35)], { w: w * .9 });
  d.r(...p(-.52, -3), 1.04 * u, .42 * u, o.obi || C.mustard, { w, dx: 2, dy: 1 });
  for (const [s, H] of [[-1, HL], [1, HR]]) { limb(d, p(s * .48, -3.4), p(...H), .16 * u * s, .19 * u, .2 * u, K, { w }); d.e(...p(H[0], H[1] + .1), .1 * u, .11 * u, C.skin, { w: w * .8, dx: 1, dy: 1 }); }
  d.e(...p(0, -4.98), .24 * u, .2 * u, C.hair, { w, dx: 1, dy: 1 }); face(d, ...p(0, -4.32), u, { mood: .8, ...o, ears: false });
  d.s(Pp([[-.43, -4.05], [-.52, -4.4], [-.36, -4.8], [0, -4.94], [.36, -4.8], [.52, -4.4], [.43, -4.05], [.36, -4.4], [.12, -4.66], [-.16, -4.62], [-.35, -4.42]]), C.hair, { w, dx: 1.5, dy: 1 });
}
export function kid(d, x, y, h, o = {}) {
  const u = h / 3.6, p = (a, b) => [x + a * u, y + b * u], Pp = q => q.map(([a, b]) => p(a, b)), w = lw(u), K = o.top || C.sage;
  for (const s of [-1, 1]) { d.r(...p(s * .2 - .1, -.85), .2 * u, .78 * u, C.skin, { w: w * .9, dx: 1, dy: 1 }); d.e(...p(s * .24, -.06), .17 * u, .08 * u, C.hair, { w, dx: 1, dy: 1 }); }
  d.s(Pp([[-.42, -1.3], [.42, -1.3], [.46, -.72], [.05, -.72], [0, -.95], [-.05, -.72], [-.46, -.72]]), o.bottom || C.wood, { w, dx: 2, dy: 1 });
  d.s(Pp([[-.45, -2.1], [-.2, -2.32], [.2, -2.32], [.45, -2.1], [.42, -1.25], [-.42, -1.25]]), K, { w, dx: 2.5, dy: 1.5 });
  for (const [s, H] of [[-1, o.hl || [-.62, -1.35]], [1, o.hr || [.62, -1.35]]]) { limb(d, p(s * .38, -2.08), p(...H), .06 * u * s, .14 * u, .12 * u, K, { w }); d.e(...p(H[0], H[1] + .06), .1 * u, .1 * u, C.skin, { w: w * .8, dx: 1, dy: 1 }); }
  const v = u * 1.18, [hx, hy] = p(0, -2.86); face(d, hx, hy, v, { mood: 1, ...o }); if (o.girl) { d.s([[-.45, .2], [-.52, -.2], [-.3, -.52], [0, -.6], [.3, -.52], [.52, -.2], [.45, .2], [.36, -.16], [-.36, -.16]].map(([a, b]) => [hx + a * v, hy + b * v]), C.hair, { w, dx: 1, dy: 1 }); } else hairM(d, hx, hy, v);
}
// ---- buildings, trees
export function house(d, x, y, w, h, o = {}) { const rh = o.rh || h * .55, W = o.lw || 2.1; d.r(x, y - h, w, h, o.wall || C.cream, { w: W, dx: 3, dy: 2 }); const n = o.panes ?? 2, pw = w * .5 / n; for (let i = 0; i < n; i++) { d.r(x + w * .25 + i * pw, y - h * .72, pw, h * .72, o.door || C.woodL, { w: W * .75, dx: 1.5, dy: 1 }); if (!o.plain) d.L([[x + w * .25 + (i + .5) * pw, y - h * .72], [x + w * .25 + (i + .5) * pw, y]], { w: 1.1 }), d.L([[x + w * .25 + i * pw, y - h * .36], [x + w * .25 + (i + 1) * pw, y - h * .36]], { w: 1.1 }); }
  const e = o.eave ?? w * .13; d.s([[x - e, y - h + 2], [x + w * .1, y - h - rh], [x + w * .9, y - h - rh], [x + w + e, y - h + 2]], o.roof || C.navyD, { w: W, dx: 3, dy: 2 }); const k = o.tiles ?? Math.max(3, Math.round(w / 14)); for (let i = 1; i < k; i++) { const a = i / k; d.L([[lerp(x + w * .1, x + w * .9, a), y - h - rh + 2], [lerp(x - e, x + w + e, a), y - h]], { w: 1.1, p: .8 }); } }
export function tree(d, x, y, h, col = C.leaf) { d.s([[x - h * .04, y], [x - h * .03, y - h * .45], [x + h * .03, y - h * .45], [x + h * .05, y]], C.wood, { w: 1.7, dx: 2, dy: 1 }); d.s([[x - h * .28, y - h * .42], [x - h * .32, y - h * .66], [x - h * .16, y - h * .92], [x + h * .1, y - h], [x + h * .3, y - h * .78], [x + h * .3, y - h * .5], [x + h * .08, y - h * .36]], col, { round: true, w: 1.9, dx: 4, dy: 3 }); d.l([[x - h * .12, y - h * .62], [x - h * .04, y - h * .54], [x + h * .05, y - h * .62]], { w: 1.2 }); d.l([[x + h * .02, y - h * .8], [x + h * .1, y - h * .73], [x + h * .18, y - h * .8]], { w: 1.2 }); }
export const ground = (d, x0, x1, y) => d.l([[x0, y + 1], [lerp(x0, x1, .3), y - 1], [lerp(x0, x1, .7), y + 1.5], [x1, y]], { w: 2.2 });

// ---- both cities, drawn the same way again when their colour comes back
export function hiroshima(d, o = {}) {
  d.s([...spline([[8, 182], [60, 132], [130, 112], [205, 134], [262, 100], [350, 78], [430, 112], [505, 84], [590, 104], [672, 168]], 6), [672, 215], [8, 215]], o.hill || C.sage, { w: 1.8, dx: 6, dy: 3 });
  house(d, 128, 232, 58, 34, { roof: C.navyD }); house(d, 206, 226, 46, 30, { roof: C.brick }); house(d, 446, 226, 52, 32, { roof: C.navyD }); house(d, 516, 232, 62, 36, { roof: C.brick }); house(d, 600, 228, 52, 32, { roof: C.greyD });
  d.r(274, 150, 150, 86, C.woodL, { w: 2.4 }); d.r(262, 160, 26, 76, C.cream, { w: 2.1 }); d.r(410, 160, 26, 76, C.cream, { w: 2.1 }); for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) d.r(294 + i * 19.5, 162 + r * 30, 10, 18, C.navy, { w: 1.4, dx: 1, dy: 1 }); d.r(338, 212, 22, 24, C.hair, { w: 1.8, dx: 1, dy: 1 });
  d.r(318, 104, 62, 48, C.cream, { w: 2.2 }); for (let i = 0; i < 3; i++) d.r(326 + i * 18, 116, 10, 24, C.navy, { w: 1.4, dx: 1, dy: 1 }); d.s([[312, 105], [318, 74], [336, 54], [349, 50], [362, 54], [380, 74], [386, 105]], C.leaf, { w: 2.4 }); for (const x of [330, 349, 368]) d.l([[349, 50], [lerp(349, x, .8), 74], [x, 104]], { w: 1.2 }); d.L([[349, 50], [349, 30]], { w: 2.2 });
  tree(d, 106, 236, 62, o.tree || C.leaf); tree(d, 584, 240, 58, o.tree || C.leaf); tree(d, 440, 240, 44, o.tree || C.leafD);
  d.s([[8, 246], [672, 240], [672, 300], [8, 304]], C.water, { w: 2, dx: 2, dy: 4, holes: [ell(180, 285, 30, 3), ell(560, 270, 34, 3)] }); for (const [x, y] of [[130, 268], [214, 290], [470, 288], [560, 262], [620, 284], [330, 292]]) d.l([[x, y], [x + 9, y - 3], [x + 18, y], [x + 27, y - 3], [x + 36, y]], { w: 1.3 });
  d.s([[236, 248], [300, 238], [400, 238], [464, 246], [464, 258], [420, 252], [396, 280], [386, 280], [376, 254], [326, 254], [316, 282], [306, 282], [284, 254], [236, 260]], C.grey, { w: 2.1 }); for (let i = 0; i < 9; i++) d.L([[262 + i * 22, 242], [262 + i * 22, 229]], { w: 1.3 }); d.L([[250, 231], [450, 229]], { w: 1.8 });
}
export function nagasaki(d, o = {}) {
  d.s([...spline([[8, 196], [50, 140], [120, 108], [190, 122], [240, 146], [300, 158], [380, 146], [440, 104], [520, 56], [600, 90], [672, 160]], 6), [672, 236], [8, 236]], o.hill || C.leaf, { w: 2, dx: 6, dy: 3 }); d.l([[84, 134], [118, 120], [152, 130]], { w: 1.3 }); d.l([[500, 96], [540, 82], [580, 112]], { w: 1.3 });
  for (const [x, y, w, c] of [[40, 190, 38, C.brick], [96, 170, 36, C.navyD], [150, 196, 40, C.greyD], [556, 178, 38, C.navyD], [612, 200, 40, C.brick], [500, 200, 36, C.greyD]]) house(d, x, y, w, 22, { roof: c, plain: true, lw: 1.7, tiles: 3 });
  d.s([[262, 236], [262, 160], [298, 128], [334, 160], [334, 236]], C.brick, { w: 2.4 }); d.e(298, 166, 12, 12, C.sky, { w: 1.7 }); for (const x of [228, 330]) { d.r(x, 122, 38, 114, C.brick, { w: 2.4 }); d.s([[x - 2, 122], [x + 3, 100], [x + 19, 86], [x + 35, 100], [x + 40, 122]], C.leafD, { w: 2.2 }); d.L([[x + 19, 86], [x + 19, 66]], { w: 2 }); d.L([[x + 13, 73], [x + 25, 73]], { w: 2 }); d.s([[x + 11, 168], [x + 11, 146], [x + 19, 137], [x + 27, 146], [x + 27, 168]], C.sky, { w: 1.6, dx: 1, dy: 1 }); d.L([[x, 180], [x + 38, 180]], { w: 1.4 }); }
  d.s([[284, 236], [284, 204], [298, 190], [312, 204], [312, 236]], C.hair, { w: 2, dx: 1, dy: 1 });
  tree(d, 206, 240, 56, o.tree || C.leafD); tree(d, 404, 242, 64, o.tree || C.leaf); house(d, 446, 240, 50, 28, { roof: C.navyD }); house(d, 130, 240, 48, 28, { roof: C.brick });
  d.s([[8, 246], [672, 243], [672, 304], [8, 304]], C.water, { w: 2, dx: 2, dy: 4, holes: [ell(150, 286, 30, 3), ell(420, 280, 36, 3)] });
  d.s([[502, 262], [648, 258], [630, 288], [522, 290]], C.navyD, { w: 2.2 }); d.r(548, 238, 54, 22, C.cream, { w: 1.9 }); d.r(566, 214, 16, 24, C.coral, { w: 1.9 }); for (let i = 0; i < 4; i++) d.e(556 + i * 12, 249, 3, 3, C.navy, { w: 1.2, dx: 0, dy: 0 });
  for (const [x, y] of [[60, 270], [180, 292], [260, 268], [360, 292], [440, 266]]) d.l([[x, y], [x + 9, y - 3], [x + 18, y], [x + 27, y - 3], [x + 36, y]], { w: 1.3 });
}
export { at, rc, limb, drain, text, blob, pen, occ, MARKS, lerp };
