// The cast. Poses are keyframed on a 2D skeleton and stepped at 12-15 fps so they read as sprites.
import { Rig, blit, clamp, lerp, ease, outC, hash, TAU, C, disc, glow, dot, rect, ring } from './engine.js';

export const RAMP = {
  skin: [0x5e2436, 0xc4705a, 0xf2a57e, 0xffcda4, 0xffe9cf], hair: [0x0b2350, 0x155c9c, 0x1fa2d4, 0x58e6f2, 0xd0ffff],
  jack: [0x5c2408, 0xc6701a, 0xf6b22c, 0xffdc5a, 0xfff7b8], pant: [0x0d0c28, 0x23225a, 0x37408f, 0x5668bc, 0x8ba0e4],
  scarf: [0x470822, 0x9c1638, 0xe02c4c, 0xff6a6a, 0xffb8a8], shoe: [0x2a2346, 0x9a96bc, 0xe6e6f4, 0xffffff, 0xffffff],
  steel: [0x18203e, 0x5d6f98, 0xa9bcdc, 0xe2eeff, 0xffffff], gold: [0x4e2208, 0xb8661a, 0xf0ac30, 0xffdf6a, 0xfffbd0],
  armor: [0x07030f, 0x20133f, 0x3a2468, 0x6444a0, 0xa884e8], cape: [0x0b0416, 0x2a0c36, 0x4d1450, 0x7a2068, 0xb03c86], bone: [0x2c1230, 0x8a6a94, 0xc8b4d0, 0xf2e8f6, 0xffffff],
  blob: [0x05020c, 0x1c0e3c, 0x382068, 0x6440b4, 0xa080f0],
};
const R = RAMP;
function ik(ax, ay, tx, ty, l1, l2, bend) {
  let dx = tx - ax, dy = ty - ay, d = Math.hypot(dx, dy) || .01; const k = Math.max(1, d / (l1 + l2 - .05)); l1 *= k; l2 *= k;
  const a = Math.atan2(dy, dx), b = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)) * bend;
  return [ax + Math.cos(a + b) * l1, ay + Math.sin(a + b) * l1];
}

/* ---------- KIRA: poses ---------- */
// p: pelvis offset; nf/bf: near/far foot [x, y, toe angle]; nh/fh: hands relative to the shoulder
const BASE = { p: [0, 0], lean: .08, head: 0, nf: [-7, 0, 0], bf: [8, 0, 0], nh: [5, 10], fh: [12, 5], fist: 1, rot: 0, sx: 1, sy: 1, e: 'n', wind: .35 };
const mixP = (a, b, t) => { const o = {}; for (const k in a) { const x = a[k], y = b[k]; o[k] = Array.isArray(x) ? x.map((v, i) => lerp(v, y[i], t)) : typeof x === 'number' ? lerp(x, y, t) : t < .5 ? x : y; } return o; };
const keys = (t, K) => {
  let i = 0; while (i < K.length - 1 && K[i + 1][0] <= t) i++;
  const A = { ...BASE, ...K[i][1] }; if (i === K.length - 1) return A;
  return mixP(A, { ...BASE, ...K[i + 1][1] }, outC((t - K[i][0]) / (K[i + 1][0] - K[i][0])));
};
const step = (u, len, lift, st = .42) => {
  u = ((u % 1) + 1) % 1; if (u < st) return [lerp(len, -len, u / st), 0, 0];
  const v = (u - st) / (1 - st); return [lerp(-len, len, ease(v)), -Math.sin(Math.PI * Math.min(1, v * 1.12)) * lift, v < .55 ? 1.15 * Math.sin(v / .55 * Math.PI) : -.35 * Math.sin((v - .55) / .45 * Math.PI)];
};
export const ANIM = {
  idle(t) { const b = Math.sin(t * 5), c = Math.sin(t * 5 - 1); return { ...BASE, p: [0, 1.4 + b * 1.2], sy: 1 - b * .012, sx: 1 + b * .012, nh: [5 + c, 9 + c * 1.4], fh: [12 - c * .6, 4 + c * 1.6], head: c * .03 }; },
  relax(t) { const b = Math.sin(t * 3.2); return { ...BASE, lean: .02, p: [0, .5 + b * .6], nf: [-4, 0, 0], bf: [4, 0, 0], nh: [-3, 15 + b * .5], fh: [4, 15 + b * .5], head: b * .02, wind: .45 }; },
  walk(t) { const u = t * 1.5, a = Math.cos(u * TAU); return { ...BASE, lean: .1, p: [0, -Math.abs(Math.sin(u * TAU)) * 1.4 + .8], nf: step(u, 9, 5, .55), bf: step(u + .5, 9, 5, .55), nh: [-a * 8, 14], fh: [a * 8 + 2, 13], wind: .5 }; },
  run(t) { const u = t * 2.35, a = Math.cos(u * TAU + .3); return { ...BASE, lean: .42, head: -.22, p: [1, 1.5 - Math.abs(Math.sin(u * TAU + .35)) * 5], nf: step(u, 17, 15), bf: step(u + .5, 17, 15), nh: [-a * 14 + 1, 6 - Math.max(0, -a) * 9], fh: [a * 14 + 2, 6 - Math.max(0, a) * 9], e: 'grit', wind: 1.15, sy: 1 - Math.sin(u * TAU * 2) * .035, sx: 1 + Math.sin(u * TAU * 2) * .035 }; },
  jump(t) { return keys(t, [[0, { p: [0, 7], sy: .82, sx: 1.14, nh: [-8, 12], fh: [-6, 12], e: 'grit' }], [.1, { p: [2, -5], lean: .15, sy: 1.2, sx: .88, nf: [-9, 2, 1.2], bf: [2, -7, .5], nh: [9, -15], fh: [-6, 8], e: 'happy' }], [.4, { p: [0, 0], nf: [-8, -7, .9], bf: [7, -12, .2], nh: [3, -12], fh: [-9, 2], e: 'happy' }]]); },
  fall() { return { ...BASE, lean: -.12, nf: [-7, -2, .7], bf: [8, -8, .1], nh: [-10, -10], fh: [14, -8], wind: 1.2, e: 'grit' }; },
  land(t) { return keys(t, [[0, { p: [0, 12], lean: .5, sy: .84, sx: 1.18, nf: [-13, 0, 0], bf: [12, 0, 0], nh: [8, 20], fh: [-14, 2], e: 'grit' }], [.3, {}]]); },
  crouch() { return { ...BASE, p: [-2, 11], lean: .35, nf: [-12, 0, .5], bf: [8, 0, 0], nh: [8, 14], fh: [12, 6] }; },
  slide() { return { ...BASE, p: [-6, 15], lean: -.75, head: .4, nf: [20, 0, -.35], bf: [8, 0, 0], nh: [-12, 9], fh: [6, -7], e: 'grit', wind: 1.3 }; },
  punch(t) { return keys(t, [[0, { p: [-4, 2], lean: -.25, nh: [-11, 1], fh: [13, 0], nf: [-10, 0, .2], fist: 1.1, e: 'grit' }], [.09, { p: [9, 3], lean: .5, head: -.3, nh: [27, -3], fh: [-10, 5], nf: [-15, 0, .7], bf: [18, 0, 0], fist: 1.85, sx: 1.08, e: 'yell' }], [.24, { p: [9, 3], lean: .46, head: -.3, nh: [25, -2], fh: [-10, 5], nf: [-15, 0, .7], bf: [18, 0, 0], fist: 1.5, e: 'yell' }], [.42, {}]]); },
  jab(t) { return keys(t, [[0, { p: [-1, 2], lean: 0, fh: [-4, 2], nh: [4, 4], e: 'grit' }], [.06, { p: [6, 2], lean: .3, fh: [25, -2], nh: [-7, 5], nf: [-11, 0, .5], bf: [13, 0, 0], e: 'yell' }], [.2, { e: 'grit' }]]); },
  kick(t) { return keys(t, [[0, { p: [-2, 3], lean: .1, nf: [2, -9, .4], e: 'grit' }], [.09, { p: [5, -2], lean: -.62, head: .3, nf: [33, -36, -.6], bf: [1, 0, 0], nh: [-13, 5], fh: [-6, 10], sx: 1.05, e: 'yell' }], [.26, { p: [5, -2], lean: -.55, head: .3, nf: [30, -33, -.5], bf: [1, 0, 0], nh: [-13, 5], fh: [-6, 10], e: 'yell' }], [.44, {}]]); },
  upper(t) { return keys(t, [[0, { p: [-2, 13], lean: .5, sy: .88, sx: 1.12, nh: [-4, 16], fh: [10, 6], nf: [-12, 0, .4], bf: [10, 0, 0], e: 'grit' }], [.1, { p: [5, -9], lean: -.18, head: -.35, sy: 1.18, sx: .9, nh: [9, -27], fh: [-8, 11], nf: [-8, -1, 1.1], bf: [6, -9, .5], fist: 1.95, e: 'yell' }], [.32, { p: [5, -8], lean: -.15, head: -.3, nh: [8, -25], fh: [-8, 11], nf: [-8, -1, 1.1], bf: [6, -9, .5], fist: 1.5, e: 'yell' }], [.5, {}]]); },
  roll(t) { return { ...BASE, p: [0, 5], lean: .9, head: .7, nf: [5, -12, .5], bf: [8, -11, .5], nh: [6, 10], fh: [7, 9], rot: t * 15, e: 'closed', wind: .2 }; },
  spin(t) { const s = Math.cos(t * 26); return { ...BASE, p: [0, -2], lean: .2, nf: [-4, -8, 1], bf: [6 * s, -15, 0], nh: [22 * s, 0], fh: [-20 * s, 2], fist: 1.5, e: 'yell', wind: 1.4 * -s }; },
  guard(t) { const j = hash(Math.floor(t * 30)) * 1.4; return { ...BASE, p: [-3 + j, 6], lean: -.12, nf: [-14, 0, 0], bf: [11, 0, 0], nh: [13, -4 + j], fh: [12, 2], fist: 1.7, e: 'grit', wind: 1.5 }; },
  hurt(t) { return keys(t, [[0, { p: [-7, -3], lean: -.75, head: -.5, nf: [-2, -4, -.6], bf: [15, -9, -.7], nh: [12, -12], fh: [17, -4], sx: 1.1, e: 'hurt', wind: -.8 }], [.5, { p: [-4, 0], lean: -.5, head: -.3, nf: [-6, 0, 0], bf: [10, 0, 0], nh: [8, -2], fh: [12, 4], e: 'hurt' }]]); },
  fly(t) { return { ...BASE, rot: -1.1 - t * .5, lean: -.4, head: -.4, nf: [-4, 1, .4], bf: [7, -4, .2], nh: [10, -14], fh: [14, -9], e: 'hurt', wind: -1.3 }; },
  down(t) { return { ...BASE, dy: 13, p: [0, 17], rot: -1.5, lean: -.05, nf: [-3, 1, 0], bf: [5, -5, 0], nh: [8, 9], fh: [-2, 15], e: 'closed', wind: .05 }; },
  rise(t) { return keys(t, [[0, { p: [0, 15], lean: .95, head: .3, nf: [-15, 0, .9], bf: [9, 0, 0], nh: [8, 17], fh: [12, 13], e: 'closed' }], [.9, { p: [0, 12], lean: .6, head: 0, nf: [-13, 0, .7], bf: [9, 0, 0], nh: [8, 14], fh: [9, 9], e: 'grit' }], [1.5, { e: 'grit', wind: 1 }]]); },
  charge(t) { const j = hash(Math.floor(t * 24)) - .5; return { ...BASE, p: [0, 7 + j], lean: .1, nf: [-14, 0, 0], bf: [14, 0, 0], nh: [-11 + j, 5], fh: [13, 5 + j], fist: 1.35, e: 'grit', wind: 1.1 }; },
  fistpump(t) { return keys(t, [[0, { p: [0, 5], nh: [-6, 9], fh: [10, 5], e: 'grit' }], [.12, { p: [1, 0], nh: [11, 3], fh: [12, 4], fist: 1.4, e: 'happy' }]]); },
  victory(t) { const b = Math.abs(Math.sin(t * 6)); return { ...BASE, p: [0, -b * 4], sy: 1 + b * .06, sx: 1 - b * .04, lean: -.05, nf: [-6, b > .5 ? -3 : 0, .4 * b], bf: [6, b > .5 ? -3 : 0, .4 * b], nh: [5, -24], fh: [8, 8], fist: 1.4, e: 'happy', wind: .7 }; },
  kneel(t) { const b = Math.sin(t * 2.5) * .5; return { ...BASE, p: [-1, 13], lean: .28, head: .28, nf: [-11, 0, .9], bf: [9, 0, 0], nh: [11, 9 + b], fh: [13, 9 + b], e: 'sad', wind: .4 }; },
  look() { return { ...BASE, lean: -.12, head: -.3, nf: [-6, 0, 0], bf: [5, 0, 0], nh: [-4, 14], fh: [6, 13], e: 'shock', wind: .8 }; },
};

const kr = new Rig(230, 200, 115, 165), portraitRig = new Rig(384, 216, 192, 108);
export function kiraPose(rig, q, t, S = 1) {
  const j = ([x, y], a, l) => [x + Math.sin(a) * l, y - Math.cos(a) * l];
  const pel = [q.p[0], -21 + q.p[1]]; rig.set(S, q.rot, q.sx, q.sy, 0, -26);
  const neck = j(pel, q.lean, 14), hd = j(neck, q.lean * .5 + q.head, 9), ha = q.lean * .4 + q.head;
  const sh = [neck[0] - 2 * Math.cos(q.lean), neck[1] + 3 - 2 * Math.sin(q.lean)], fs = [neck[0] + 4 * Math.cos(q.lean), neck[1] + 3 + 2 * Math.sin(q.lean)];
  const hp = (x, y) => [hd[0] + x * Math.cos(ha) - y * Math.sin(ha), hd[1] + x * Math.sin(ha) + y * Math.cos(ha)];
  const hpoly = (P, r, o) => rig.poly(P.map(p => hp(p[0], p[1])), r, o);
  // cloth: two scarf tails and a ponytail, chained sine waves driven by wind
  const chain = (o, n, l, w0, w1, r, ph, dr) => { let [x, y] = o, a = Math.PI - .15; const W = q.wind; for (let i = 0; i < n; i++) { const wv = Math.sin(t * 9 - i * .85 + ph) * .38 * Math.min(1, .3 + i * .22); const g = a - (1 - Math.min(1, Math.abs(W))) * dr + wv, nx = x + Math.cos(g) * l * (W < 0 ? -1 : 1), ny = y + Math.sin(g) * l; rig.cap(x, y, lerp(w0, w1, i / n), nx, ny, lerp(w0, w1, (i + 1) / n), r); x = nx; y = ny; } };
  chain(hp(-6, -5), 5, 4.6, 3.6, .8, R.hair, 1, 1);
  chain([neck[0] - 3, neck[1]], 7, 4.4, 2.3, 1.7, R.scarf, 0, .8); chain([neck[0] - 3, neck[1] + 1], 5, 4.2, 2, 1.3, R.scarf, 2.2, 1.1);
  const arm = (s, h, near) => {
    const H = [s[0] + h[0], s[1] + h[1]], e = ik(s[0], s[1], H[0], H[1], 7.5, 7.5, h[0] < -2 && h[1] > 0 ? 1 : 1);
    rig.cap(s[0], s[1], 3.3, e[0], e[1], 2.9, R.jack);
    if (near) { // power gauntlet
      const f = q.fist, dx = H[0] - e[0], dy = H[1] - e[1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
      rig.cap(e[0], e[1], 2.8, H[0] - ux * 2, H[1] - uy * 2, 3.6 * f, R.steel); rig.cap(H[0] - ux * 3 * f, H[1] - uy * 3 * f, 4.1 * f, H[0] - ux * 2 * f, H[1] - uy * 2 * f, 4.1 * f, R.scarf);
      rig.ell(H[0] + ux * f, H[1] + uy * f, 4.7 * f, 4.3 * f, R.steel); rig.spot(H[0] + ux * f, H[1] + uy * f, 1.9 * f, 1.9 * f, 0x25d8ff); rig.spot(H[0] + ux * f - .5, H[1] + uy * f - .5, .9 * f, .9 * f, 0xe8ffff);
    } else { rig.cap(e[0], e[1], 2.7, H[0], H[1], 2.4, R.jack); rig.ell(H[0], H[1], 2.9, 2.7, R.skin); }
  };
  const leg = (hx, f, near) => {
    const H = [pel[0] + hx, pel[1] + 1], A = [f[0], f[1] - 3], k = ik(H[0], H[1], A[0], A[1], 9.8, 9.6, -1);
    rig.cap(H[0], H[1], 4, k[0], k[1], 3.2, R.pant); rig.cap(k[0], k[1], 3.1, A[0], A[1], 2.5, R.pant);
    rig.ell(k[0] + .8, k[1], 2.4, 2.6, R.steel);
    const c = Math.cos(f[2]), s = Math.sin(f[2]), P = (x, y) => [A[0] + x * c - y * s, A[1] + x * s + y * c];
    rig.cap(...P(-1, -1), 3, ...P(-.5, .5), 3, R.scarf); rig.cap(...P(-1.5, .7), 2.3, ...P(5, .9), 2.1, R.shoe); rig.stroke([P(-3, 2.6), P(6.5, 2.6)], .55, 0xe02c4c);
  };
  arm(fs, q.fh, 0); leg(2, q.bf, 0); leg(-2, q.nf, 1);
  rig.cap(pel[0], pel[1], 4.6, neck[0], neck[1] + 4, 5.7, R.jack);
  { const c = Math.cos(q.lean), s = Math.sin(q.lean), B = (x, y) => [pel[0] + x * c - y * s, pel[1] + x * s + y * c]; rig.stroke([B(3.2, 0), B(4, -9)], .55, 0x5c2408); rig.stroke([B(-4.4, .8), B(4.4, .8)], .9, 0x2a1a3c); rig.spot(...B(2.6, .8), 1.2, 1.1, 0xffdf6a); rig.stroke([B(-5, -5), B(-1, -4.6)], .7, 0xfff7e0); }
  // head
  hpoly([[-5, -8], [-13, -9], [-9, -4], [-14, -1], [-8, 1], [-10, 6], [-3, 5]], R.hair);
  rig.ell(...hp(0, -1.5), 9.3, 9, R.hair, { rot: ha }); rig.ell(...hp(2.2, 1.6), 7.9, 7.6, R.skin, { nl: 1, rot: ha });
  rig.ell(...hp(-4, 2), 1.8, 2.3, R.skin, { rot: ha });
  const e = q.e, bl = e === 'closed' || (hash(Math.floor(t * 8), 3) < .045 && e === 'n'), K = 0x1c1030;
  for (const [x, w] of [[1.8, 1.35], [7.2, 1.15]]) {
    if (e === 'happy') rig.stroke([hp(x - 1.6, 2), hp(x, .4), hp(x + 1.5, 2)], .55, K);
    else if (e === 'hurt') rig.stroke(x < 4 ? [hp(x - 1.5, 0), hp(x + 1.2, 1.5), hp(x - 1.5, 3)] : [hp(x + 1.3, 0), hp(x - 1, 1.5), hp(x + 1.3, 3)], .5, K);
    else if (bl) rig.stroke([hp(x - 1.4, 2.2), hp(x + 1.4, 2.2)], .55, K);
    else { const y = e === 'shock' ? 1.1 : 1.4, hgt = e === 'shock' ? 3.4 : e === 'sad' ? 2.2 : 3; if (e === 'shock') rig.spot(...hp(x, y), w + .9, hgt + .5, 0xffffff, ha); rig.spot(...hp(x, y), w, hgt, e === 'shock' ? 0x1763a0 : K, ha); rig.spot(...hp(x - .4, y - 1.4), .75, .9, 0xffffff); }
  }
  if (e === 'grit' || e === 'yell') { rig.stroke([hp(.2, -2.6), hp(3.4, -1)], .6, K); rig.stroke([hp(6, -1), hp(8.6, -2.6)], .55, K); }
  if (e === 'sad') { rig.stroke([hp(.5, -1), hp(3, -2.4)], .5, K); rig.stroke([hp(6.4, -2.4), hp(8.4, -1.1)], .5, K); }
  if (e === 'yell' || e === 'happy') rig.spot(...hp(5, 5.5), 1.7, e === 'yell' ? 1.9 : 1.4, 0x8c1c34); else if (e === 'shock') rig.spot(...hp(5, 5.9), 1, 1.4, 0x8c1c34); else rig.stroke([hp(4, 5.6), hp(6, e === 'sad' ? 6 : 5.4)], .45, 0x9c3c44);
  rig.spot(...hp(0, 4.4), 1.3, .7, 0xff8f7e); 
  // fringe and scarf wrap
  hpoly([[-8, 0], [-9.4, -7], [-3, -12], [4, -12], [9.4, -8], [10.4, -3], [8, -5.4], [6, -3], [3.6, -5.6], [1.2, -2.6], [-1.6, -5], [-3.4, 1.5], [-5.4, -2]], R.hair);
  hpoly([[-2, -11], [-5, -17], [2, -13], [5, -17], [6, -10]], R.hair);
  rig.stroke([hp(-5, -8), hp(-1, -10.4), hp(3, -10.6)], .7, 0xd0ffff);
  rig.cap(neck[0] - 3.4, neck[1] + 1.6, 2.7, neck[0] + 3.6, neck[1] + 1.4, 2.6, R.scarf);
  arm(sh, q.nh, 1);
}
export const FPS = 15, q15 = t => Math.floor(t * FPS + 1e-4) / FPS;
// o: anim, at (animation time), t (world time for cloth), flip, S, rim, plus any blit() option
export function kira(g, x, y, o) {
  const t = q15(o.t || 0), q = ANIM[o.anim || 'idle'](q15(o.at ?? o.t ?? 0)); if (o.e) q.e = o.e; if (o.wind !== undefined) q.wind = o.wind; if (o.rot) q.rot += o.rot;
  const big = (o.S || 1) > 1.3 ? portraitRig : kr; big.clear(); const oy = big.oy; if (big === portraitRig) big.oy = 200;
  kiraPose(big, q, t, o.S || 1); big.done(0x150c26, o.rim, o.rdx ?? 1, o.ra); blit(g, big.s, x, y + (q.dy || 0) * (o.S || 1), { ox: big.ox, oy: big.oy, ...o }); big.oy = oy;
}

/* ---------- BIT ---------- */
const br = new Rig(90, 90, 45, 45);
// e: n happy worry shock grit sad off; S scale; tilt
export function bitDraw(rig, S, e, t, talk, tilt = 0, sx = 1, sy = 1, open = 0) {
  rig.set(S, tilt, sx, sy); const off = e === 'off', f = Math.sin(t * 7) * 1.5, G = off ? [0x2a1a18, 0x6a5444, 0x96806a, 0xb8a890, 0xd8ccb8] : R.gold, L = off ? 0x33424a : e === 'shock' || e === 'worry' ? 0xffd84a : e === 'grit' ? 0xff6a5a : e === 'sad' ? 0x6ab4ff : 0x5affd8;
  rig.cap(0, -9, .9, 1, -14, .8, R.steel); rig.ell(1, -15.5, 2.1, 2.1, off ? G : R.scarf);
  rig.ell(-10.5, 1 + f, 2.8, 4, R.steel, { rot: .4 }); rig.ell(0, 0, 11, 10.4, G); rig.ell(10.5, 1 - f, 2.8, 4, R.steel, { rot: -.4 });
  if (!off) rig.cap(-3, 11, 2.6, 3, 11, 2.6, R.steel); 
  rig.ell(1.2, -.4, 8.4, 6.6, [0x4e2208, 0x0a1430, 0x101c3e, 0x101c3e, 0x24386a]);
  const E = 2.6, x0 = 1.2, y0 = -1.4;
  for (const s of [-1, 1]) {
    const x = x0 + s * 3.4;
    if (e === 'happy') rig.stroke([[x - 1.6, y0 + 1], [x, y0 - 1], [x + 1.6, y0 + 1]], .65, L);
    else if (off) rig.stroke([[x - 1.4, y0 + .5], [x + 1.4, y0 + .5]], .5, L);
    else if (e === 'shock') { rig.spot(x, y0, 2, 2.6, L); rig.spot(x, y0, .8, 1.2, 0x101c3e); }
    else if (e === 'grit') rig.stroke([[x - s * 1.6, y0 + 1], [x + s * 1.4, y0 - 1.4]], .9, L);
    else if (e === 'sad' || e === 'worry') { rig.spot(x, y0 + .6, 1.3, 1.6, L); rig.stroke([[x - s * 1.6, y0 - 2.6], [x + s * 1.6, y0 - 1.6]], .45, L); }
    else rig.spot(x, y0, 1.2, hash(Math.floor(t * 7), 8) < .05 ? .4 : 2, L);
  }
  if (!off) { if (talk) rig.spot(x0, 3, 1.8, .7 + talk * 1.4, L); else if (e === 'shock') rig.spot(x0, 3.2, 1.1, 1.3, L); else rig.stroke(e === 'sad' || e === 'worry' ? [[x0 - 1.6, 3.6], [x0, 2.6], [x0 + 1.6, 3.6]] : [[x0 - 1.6, 2.4], [x0, 3.4], [x0 + 1.6, 2.4]], .45, L); }
  if (open) { rig.ell(0, 4, 5.5 * open, 4 * open, [0x4e2208, 0xfffbd0, 0xffffff, 0xffffff, 0xffffff]); }
  rig.stroke([[-7, -5], [-4, -8]], .7, off ? 0xd8ccb8 : 0xfffbd0);
}
export function bit(g, x, y, o = {}) {
  const t = q15(o.t || 0); br.clear(); bitDraw(br, o.S || 1, o.e || 'n', t, 0, o.tilt || 0, o.bx || 1, o.by || 1, o.open || 0); br.done(0x150c26, o.rim, o.rdx ?? 1); 
  if (o.e !== 'off' && !o.nofx) { const f = 2 + Math.floor(t * 15) % 3; disc(g, x, y + 14 * (o.S || 1), 2.4, 0x25d8ff, .8, f); disc(g, x, y + 13 * (o.S || 1), 1.3, 0xffffff, 1, f - 1); }
  blit(g, br.s, x, y, { ox: 45, oy: 45, ...o });
}

/* ---------- NULLINGS ---------- */
const nr = new Rig(150, 130, 75, 104);
export function nulling(g, x, y, o = {}) {
  const t = q15((o.t || 0) + (o.k || 0) * .37), u = (t * 2.2) % 1, hop = o.still ? 0 : Math.sin(Math.min(1, u * 1.4) * Math.PI) * 9, sq = o.still ? 1 : hop > 1 ? 1.1 : .82, k = o.k || 0;
  nr.clear(); nr.set(o.S || 1, o.rot || 0, 2 - sq, sq, 0, -8);
  const w = i => Math.sin(t * 14 + i * 2 + k) * 1.3;
  nr.cap(-6, -2, 2.4, -7 + w(1), 0, 2, R.blob); nr.cap(6, -2, 2.4, 7 + w(2), 0, 2, R.blob);
  nr.poly([[-10, 0], [-12 + w(0), -8], [-9, -15], [-12, -21 + w(3)], [-4, -17], [0, -19 + w(4)], [5, -17], [11, -22 + w(5)], [10, -14], [12 + w(6), -7], [10, 0]], R.blob, { bev: 2.2 });
  const c = [0xff2e88, 0xff5a3c, 0xc84aff][k % 3];
  if (o.hit) { nr.stroke([[1, -13], [4, -10], [1, -7]], .7, 0xffffff); nr.stroke([[9, -13], [6, -10], [9, -7]], .7, 0xffffff); }
  else { nr.spot(2, -10, 2.5, 3.2, c); nr.spot(8, -10, 2, 3, c); nr.spot(1.2, -11, 1, 1.2, 0xffffff); nr.spot(7.4, -11, .9, 1.1, 0xffffff); nr.stroke([[-1, -15], [4, -13]], .7, 0x05020c); nr.stroke([[7, -13], [10.5, -15]], .7, 0x05020c); }
  nr.poly([[0, -5.5], [1.5, -3], [3, -5], [4.5, -3], [6, -5], [7.5, -3], [9, -5.5]], [0xffffff, 0xffffff, 0xffffff, 0xffffff, 0xffffff], { nl: 1 });
  nr.done(0x05020c, o.rim ?? c, o.rdx ?? -1, .95); blit(g, nr.s, x, y - hop, { ox: 75, oy: 104, glitch: Math.floor(t * 12) % 5 === 0 ? 1 + Math.floor(t * 12) : 0, gl: 8, ...o });
}

/* ---------- NULL KING ---------- */
const NB = { lean: 0, head: 0, nh: [24, 20], ang: -1.1, fh: [-20, 24], bob: 0, x: 0, y: 0, eye: 1 };
const nk = (t, K) => { let i = 0; while (i < K.length - 1 && K[i + 1][0] <= t) i++; const A = { ...NB, ...K[i][1] }; return i === K.length - 1 ? A : mixP(A, { ...NB, ...K[i + 1][1] }, outC((t - K[i][0]) / (K[i + 1][0] - K[i][0]))); };
export const NANIM = {
  idle(t) { const b = Math.sin(t * 2.4); return { ...NB, bob: b * 3, nh: [24 + b, 20 - b * 2], fh: [-20, 22 + b * 2], ang: -1.1 + b * .05 }; },
  laugh(t) { const b = Math.abs(Math.sin(t * 11)); return { ...NB, bob: b * 3, lean: -.12, head: -.3, nh: [26, 16], fh: [-26, 8 - b * 2], ang: -.6 }; },
  slam(t) { return nk(t, [[0, { nh: [8, -28], ang: -2.6, lean: -.25, fh: [-4, -20] }], [.42, { nh: [4, -32], ang: -2.9, lean: -.34, fh: [-8, -22] }], [.5, { nh: [38, 26], ang: .55, lean: .5, fh: [26, 26], x: 10, y: 8 }], [.95, { nh: [37, 28], ang: .6, lean: .5, fh: [26, 26], x: 10, y: 8 }], [1.3, {}]]); },
  sweep(t) { return nk(t, [[0, { nh: [-30, 12], ang: 2.7, lean: -.3 }], [.3, { nh: [-32, 10], ang: 2.8, lean: -.38 }], [.4, { nh: [42, 12], ang: 0, lean: .4, fh: [-26, 6], x: 8 }], [.8, { nh: [40, 10], ang: -.2, lean: .36, fh: [-26, 6], x: 8 }], [1.1, {}]]); },
  beam(t) { const j = hash(Math.floor(t * 20)) * 2; return { ...NB, lean: .1, nh: [-26, 18], ang: 2.2, fh: [38 + j, -2 + j], bob: j }; },
  hurt(t) { const j = (hash(Math.floor(t * 18)) - .5) * 6; return { ...NB, lean: -.42 + j * .02, head: -.5, nh: [28, -6 + j], fh: [-28, -8 - j], ang: -1.9, x: -6 + j, eye: .4 }; },
  rise(t) { return { ...NB, head: .5 * (1 - seg01(t, .5, 1.5)), nh: [10, 26], ang: 1.5, fh: [-10, 26], eye: t > 1.1 ? 1 : 0, bob: Math.sin(t * 2.4) * 3 }; },
};
const seg01 = (t, a, b) => clamp((t - a) / (b - a));
const NRAMP = R.armor, kr2 = new Rig(320, 230, 150, 190);
export function nullPose(rig, q, t, S = 1) {
  rig.set(S); const y0 = -30 + q.y - q.bob, pel = [q.x * .3, y0], ne = [q.x + pel[0] + Math.sin(q.lean) * 44, y0 - Math.cos(q.lean) * 44], hd = [ne[0] + Math.sin(q.lean + q.head) * 12, ne[1] - Math.cos(q.lean + q.head) * 11];
  const w = i => Math.sin(t * 5 + i * 1.1) * 4, G = 0xff2e88;
  // cape
  const cp = [[ne[0] + 12, ne[1] + 4], [ne[0] - 14, ne[1] + 2]]; for (let i = 0; i <= 8; i++) cp.push([pel[0] - 44 + i * 8 + w(i), pel[1] + (i % 2 ? 12 : 32) + w(i + 3)]); rig.poly(cp, R.cape, { bev: 3 });
  const sh = [ne[0] + 13, ne[1] + 11], fs = [ne[0] - 14, ne[1] + 11];
  const arm = (s, h, near) => {
    const H = [s[0] + h[0], s[1] + h[1]], e = ik(s[0], s[1], H[0], H[1], 17, 17, near ? 1 : -1);
    if (near) { // greatsword
      const c = Math.cos(q.ang), n = Math.sin(q.ang), P = (x, y) => [H[0] + x * c - y * n, H[1] + x * n + y * c];
      rig.poly([P(8, -5), P(62, -6), P(80, 1), P(60, 6), P(8, 5)], [0x07030f, 0x46286e, 0x8054bc, 0xc49cff, 0xffffff], { bev: 2.4 }); rig.stroke([P(12, 0), P(68, .5)], .9, G); rig.poly([P(3, -13), P(9, -8), P(9, 8), P(3, 13), P(5, 0)], R.bone); rig.cap(...P(-12, 0), 1.8, ...P(4, 0), 1.8, R.scarf);
    }
    rig.cap(s[0], s[1], 6, e[0], e[1], 5, NRAMP); rig.cap(e[0], e[1], 5, H[0], H[1], 7, NRAMP); rig.poly([[e[0] - 5, e[1] + 2], [e[0] - 3 - (near ? 0 : 6), e[1] - 10], [e[0] + 5, e[1] - 2]], R.bone);
    rig.ell(H[0], H[1], 6, 5.6, NRAMP); for (const d of [-3, 0, 3]) rig.cap(H[0] + (near ? 1 : -1) * 1, H[1] + d, 1.7, H[0] + (near ? 5 : -5), H[1] + d * 1.3, 1.4, R.bone);
  };
  arm(fs, q.fh, 0);
  // skirt, torso
  const sk = [[pel[0] + 15, pel[1] - 4], [pel[0] - 15, pel[1] - 4]]; for (let i = 0; i <= 6; i++) sk.push([pel[0] - 20 + i * 7 + w(i + 1) * .7, pel[1] + (i % 2 ? 9 : 26) + w(i)]); rig.poly(sk, NRAMP, { bev: 3 });
  rig.stroke([[pel[0] - 6, pel[1] + 2], [pel[0] - 7 + w(3) * .3, pel[1] + 14]], .8, G); rig.stroke([[pel[0] + 7, pel[1] + 2], [pel[0] + 8 + w(4) * .3, pel[1] + 14]], .8, G);
  rig.poly([[pel[0] - 11, pel[1] + 2], [ne[0] - 21, ne[1] + 8], [ne[0] - 12, ne[1]], [ne[0] + 12, ne[1]], [ne[0] + 21, ne[1] + 8], [pel[0] + 11, pel[1] + 2]], NRAMP, { bev: 4 });
  const mx = lerp(pel[0], ne[0], .62), my = lerp(pel[1], ne[1], .62);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) rig.cap(mx + s * 3, my + 8 + i * 6, 1.7, mx + s * (11 - i * 2), my + 5 + i * 6, 1.1, R.bone);
  rig.ell(mx, my - 1, 7, 7, R.bone); rig.spot(mx, my - 1, 4.8, 4.8, 0x5a0a3c); rig.spot(mx, my - 1, 3 + Math.sin(t * 8), 3 + Math.sin(t * 8), G); rig.spot(mx - 1, my - 2, 1.2, 1.2, 0xffffff);
  // helm
  const a = q.lean + q.head, hp = (x, y) => [hd[0] + x * Math.cos(a) - y * Math.sin(a), hd[1] + x * Math.sin(a) + y * Math.cos(a)], H = (P, r, o) => rig.poly(P.map(p => hp(...p)), r, o);
  H([[-9, -6], [-20, -13], [-23, -30], [-14, -18], [-5, -12]], R.bone, { bev: 2 }); H([[9, -6], [20, -13], [25, -30], [15, -18], [5, -12]], R.bone, { bev: 2 });
  H([[-11, 2], [-11, -9], [-5, -15], [0, -23], [5, -15], [11, -9], [12, 2], [6, 12], [1, 15], [-5, 12]], NRAMP, { bev: 3 });
  H([[-9, -4], [1, -1], [11, -5], [10, 2], [2, 4], [-7, 2]], [0, 0x05020c, 0x05020c, 0x05020c, 0x05020c], { nl: 1 });
  if (q.eye > .1) { H([[-7, -2.5], [-1, 0], [-1, 2], [-6, 1]], [G, G, 0xffffff, G, G], { nl: 1, flat: q.eye > .6 ? 3 : 0 }); H([[10, -3], [3.6, 0], [3.6, 2.4], [9, 1]], [G, G, 0xffffff, G, G], { nl: 1, flat: q.eye > .6 ? 3 : 0 }); rig.spot(...hp(-3.5, 0), 1, 1, 0xffffff); rig.spot(...hp(6.5, 0), 1, 1, 0xffffff); }
  for (const x of [-3, 1, 5]) rig.stroke([hp(x, 6), hp(x * .8 + .2, 11)], .5, 0x05020c);
  arm(sh, q.nh, 1);
  for (const [s, p] of [[-1, fs], [1, sh]]) { rig.ell(p[0] + s * 4, p[1] - 3, 12, 9, NRAMP, { rot: s * .4 }); for (let i = 0; i < 3; i++) rig.poly([[p[0] + s * (i * 5 - 2), p[1] - 8 + i * 2], [p[0] + s * (i * 7 + 3), p[1] - 21 + i * 5], [p[0] + s * (i * 5 + 4), p[1] - 7 + i * 2.5]], R.bone, { bev: 1 }); }
}
let nkey, pkey, qkey; // last-drawn keys: a pose is only re-rasterised when its sprite frame changes
// Drawn facing right; flip:true to face Kira.
export function nullking(g, x, y, o = {}) {
  const t = q15(o.t || 0), q = NANIM[o.anim || 'idle'](q15(o.at ?? o.t ?? 0)), key = [o.anim, q15(o.at ?? o.t ?? 0), t, o.S, o.rim, o.rdx].join(); if (key !== nkey) { nkey = key; kr2.clear(); nullPose(kr2, q, t, o.S || 1); kr2.done(0x05020c, o.rim ?? 0xff3c8c, o.rdx ?? 1, .8); }
  blit(g, kr2.s, x, y, { ox: 150, oy: 190, ...o });
}

/* ---------- PORTRAITS (dialogue and cut-ins) ---------- */
const pr = new Rig(384, 216, 192, 108);
const EX = { // brow angle, brow lift, eye openness, pupil, mouth, extras
  n: [0, 0, 1, 1, 'flat'], shock: [-.12, -4, 1.22, .55, 'o'], angry: [.42, 2, .78, .9, 'grit'], grin: [.24, 0, .85, 1, 'smirk'], sad: [-.38, -1, .72, 1, 'frown', 'tear'], happy: [-.1, -3, 0, 1, 'open', 'tear'], hurt: [.3, 2, .3, .8, 'grit'], yell: [.45, 1, 1, .7, 'yell'],
};
export function kiraPortrait(g, cx, cy, S, e, t, talk = 0, o = {}) {
  t = q15(t); const key = [S, e, t, talk, o.wind, o.rim].join(); if (key === qkey) return blit(g, pr.s, cx, cy, { ox: 192, oy: 108, ...o }); qkey = key;
  const [ba, by, eo, pu, mo, ex] = EX[e], r = pr, K = 0x1c1030, bob = Math.sin(t * 3) * .5, w = i => Math.sin(t * 6 + i) * 1.6 * (o.wind || 1); r.clear().set(S);
  const bl = hash(Math.floor(t * 9), 4) < .04 && eo > .5 ? .08 : eo;
  for (let i = 0, x = -20, y = -16 + bob; i < 5; i++) { const nx = x - 9, ny = y + 3 + i * 2.4 + w(i); r.cap(x, y, 8 - i * 1.5, nx, ny, 6.4 - i * 1.5, R.hair); x = nx; y = ny; }
  r.poly([[-22, 2], [-34, 0], [-25, 10], [-33, 20], [-22, 20], [-24, 30], [-10, 26], [-6, 0]], R.hair, { bev: 2 }); r.ell(-3, -6 + bob, 27, 25, R.hair);
  r.cap(1, 18, 7, 0, 32, 8, R.skin); r.poly([[-40, 60], [-34, 38], [-14, 30], [16, 30], [34, 38], [40, 60]], R.jack, { bev: 3 }); r.stroke([[3, 34], [4, 60]], .8, 0x5c2408); r.poly([[-31, 44], [-20, 42], [-20, 46], [-31, 48]], R.shoe, { nl: 1 });
  r.ell(-18, 30, 9, 5, R.scarf, { rot: .3 }); r.cap(-13, 29, 6.5, 14, 30, 6.5, R.scarf); r.cap(-8, 33, 3, 10, 34, 3, R.scarf);
  const y0 = bob; r.ell(3, 3 + y0, 20.5, 20, R.skin); r.poly([[-13, 12 + y0], [21, 10 + y0], [15, 21 + y0], [8, 26 + y0], [4, 26 + y0], [-6, 21 + y0]], [R.skin[0], R.skin[1], R.skin[2], R.skin[2], R.skin[2]], { nl: 1, bev: 1.2 });
  r.ell(-16, 6 + y0, 4, 6, R.skin); r.spot(-16, 7 + y0, 1.5, 3, 0xc4705a);
  for (const [x, wx, s] of [[-4, 6, 1], [14.5, 4.8, -1]]) {
    const y = 4 + y0;
    if (e === 'happy') r.stroke([[x - wx + 1, y + 2], [x - 2, y - 3], [x + 2, y - 3], [x + wx - 1, y + 2]], 1.1, K);
    else {
      const h = 7.4 * bl; r.spot(x, y, wx, h, 0xffffff); const cl = { nl: 1, flat: 2, clip: (u, v) => true };
      const ih = Math.min(h - .3, 6.4 * Math.max(.75, pu)), iw = 4 * Math.max(.7, pu); if (h > 1) { r.spot(x + 1, y + .3, iw, ih, 0x0e3f86); r.spot(x + 1, y + ih * .35, iw * .8, ih * .6, 0x25c8f0); r.spot(x + 1, y, iw * .5 * pu, ih * .5, 0x07142e); r.spot(x - .8, y - ih * .45, 1.5, 1.7, 0xffffff); r.spot(x + 2.8, y + ih * .45, .8, .8, 0xd0ffff); }
      r.stroke([[x - wx, y - h * .5], [x - wx * .5, y - h], [x + wx * .5, y - h], [x + wx, y - h * .45]], 1.15, K); r.stroke([[x - s * wx, y - h * .5], [x - s * (wx + 2), y - h * .8]], .8, K); r.stroke([[x - wx * .5, y + h], [x + wx * .5, y + h]], .5, 0x9c4a4e);
    }
  }
  r.stroke([[8, 10 + y0], [9, 11.5 + y0]], .6, 0xc4705a); r.spot(-7, 13 + y0, 3.6, 1.6, 0xff9a86); r.spot(17, 13 + y0, 2.6, 1.6, 0xff9a86);
  const mx = 6, my = 18 + y0, T = talk;
  if (T > .1 || mo === 'open' || mo === 'yell') { const h = mo === 'yell' ? 4.6 : 1.2 + (T || .8) * 3; r.spot(mx, my, mo === 'yell' ? 5 : 3.8, h, 0x6e1230); r.spot(mx, my - h * .6, mo === 'yell' ? 3.8 : 2.8, .8, 0xffffff); r.spot(mx, my + h * .55, 2.2, h * .35, 0xff7a80); }
  else if (mo === 'o') r.spot(mx, my, 2, 2.6, 0x6e1230);
  else if (mo === 'grit') { r.poly([[mx - 5, my - 1.4], [mx + 5, my - 2.4], [mx + 4.4, my + 2.2], [mx - 4.4, my + 2.4]], [0x6e1230, 0x6e1230, 0xffffff, 0xffffff, 0xffffff], { flat: 2 }); r.stroke([[mx - 5, my - 1.6], [mx + 5, my - 2.4]], .5, 0x6e1230); r.stroke([[mx - 4.4, my + 2.6], [mx + 4.4, my + 2.4]], .5, 0x6e1230); r.stroke([[mx - 4.4, my + .4], [mx + 4.6, my]], .35, 0xb08a98); }
  else r.stroke(mo === 'smirk' ? [[mx - 4, my + 1], [mx + 1, my + 1.6], [mx + 5, my - 2]] : mo === 'frown' ? [[mx - 3, my + 1.6], [mx, my], [mx + 3, my + 1.6]] : [[mx - 3, my], [mx + 3, my]], .7, 0x8c2c40);
  if (ex === 'tear') { const k = (t * .8) % 1; r.spot(-9, 12 + y0 + k * 9, 1.3, 2, 0x8ce8ff); r.spot(-9.3, 11.4 + y0 + k * 9, .6, .8, 0xffffff); }
  if (e === 'shock') { r.spot(-19, -8 + y0, 1.8, 3, 0x8ce8ff); r.spot(-19, -11 + y0, .7, 1.6, 0x8ce8ff); }
  if (e === 'angry' || e === 'yell') r.stroke([[17, 19 + y0], [13, 22 + y0]], .6, 0xc4705a);
  r.poly([[-24, 8], [-29, -12], [-18, -29], [2, -34], [20, -27], [28, -10], [27, 4], [21, -8], [18, 0], [11, -10], [4, -2], [-3, -11], [-9, 0], [-13, -7], [-17, 10], [-20, 2]].map(p => [p[0], p[1] + y0]), R.hair, { bev: 2 });
  r.poly([[-12, -28], [-17, -42 + w(1) * .5], [0, -33], [8, -44 + w(2) * .5], [14, -28]].map(p => [p[0], p[1] + y0]), R.hair, { bev: 1.8 });
  for (const P of [[[-20, -13], [-14, -21], [-6, -24]], [[-1, -25], [8, -24], [16, -19]]]) r.stroke(P.map(p => [p[0], p[1] + y0]), 1.5, 0xd0ffff);
  for (const [x, wx, s] of [[-4, 6, 1], [14.5, 4.8, -1]]) { const c = Math.cos(ba * s) * wx, n = Math.sin(ba * s) * wx, Y = -5.5 + y0 + by; r.stroke([[x - c, Y - n], [x + c, Y + n]], 1.4, 0x0b2350); }
  r.done(0x150c26, o.rim, 1, .7); blit(g, r.s, cx, cy, { ox: 192, oy: 108, ...o });
}
export function portrait(g, who, x, y, w, h, e, t, talk) { // framed, clipped window
  t = q15(t); const key = [who, e, t, talk].join(); if (key === pkey) return blit(g, pf, x, y); pkey = key; if (who !== 'kira') qkey = 0;
  const s = pf.clear(who === 'null' ? 0x1c0626 : who === 'bit' ? 0x123a5c : 0x4a1c64);
  const c2 = who === 'null' ? 0x3c0a3c : who === 'bit' ? 0x1c5a7c : 0x7a2c7c; for (let i = 0; i < 9; i++) for (let k = 0; k < 7; k++) { const u = (i * 14 + Math.floor(t * 14)) % 126 - 14; rect(s, u + (k % 2) * 7, k * 9, 6, 6, c2); }
  if (who === 'kira') kiraPortrait(s, 33, 33, .88, e, t, talk);
  else if (who === 'bit') { pr.clear(); const j = e === 'shock' ? (hash(Math.floor(t * 20)) - .5) * .12 : 0; bitDraw(pr, 2.25, e, t, talk, j + Math.sin(t * 3) * .04); pr.done(); blit(s, pr.s, 32, 35 + Math.sin(t * 4), { ox: 192, oy: 108 }); }
  else { pr.clear(); pr.oy = 212; nullPose(pr, { ...NB, bob: Math.sin(t * 3) * .6 + talk, head: talk * .06 }, t, 1.55); pr.done(0x05020c, 0xff3c8c); blit(s, pr.s, 32, 38, { ox: 192, oy: 70, glitch: Math.floor(t * 9) % 6 === 0 ? 1 + Math.floor(t * 9) : 0, gl: 10 }); pr.oy = 108; }
  blit(g, s, x, y);
}
import { Surf } from './engine.js';
const pf = new Surf(64, 60);
