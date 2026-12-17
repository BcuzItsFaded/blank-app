// Jointed paper puppets for the Covina film: one silhouette colour, cut pieces joined at the shoulder, elbow, hip, knee, neck and hat.
// Facing +x. Angles: limbs that hang down swing FORWARD with a negative angle (use F()); things that point up (lean, head) lean forward with a positive one.
import { PAL, piece, fill, cut, cutTaper, inset, Pl, trace } from './paper.js';
import { put, mul, T, S, solveRig, ap } from './rig.js';
import { sawEdge } from './motifs.js';

export const F = a => -a;
const HIP = 160, PS = .8;
const dk = (hex, k) => { const n = parseInt(hex.slice(1), 16); return '#' + [16, 8, 0].map(s => Math.round(((n >> s) & 255) * k).toString(16).padStart(2, '0')).join(''); };

export function makePuppet(o = {}) {
  const col = o.col || '#7e1424', back = dk(col, .7), seed = o.seed || 40, skirt = !!o.skirt, hat = !!o.hat, k = o.k || 1;
  const Pz = { hat: !!hat };
  Pz.torso = piece([-60, -200, 60, 90], g => {
    const poly = skirt
      ? Pl([[-24, -176], [-10, -190], [10, -190], [24, -176], [22, -70], [46, 70], [-46, 70], [-22, -70]], true, .5, seed)
      : Pl([[-33, -176], [-14, -192], [14, -192], [33, -176], [36, -60], [44, 36], [-44, 36], [-36, -60]], true, .5, seed);
    fill(g, q => trace(q, poly), col);
    if (o.hem) { const hem = sawEdge([[-44, 30], [44, 30]], 11, 12, 1, .5, seed); fill(g, q => trace(q, [[-42, 24], ...hem, [42, 24]]), col); }
    if (!skirt) cut(g, q => q.rect(-30, -8, 60, 5));
    cutTaper(g, [[0, -172], [0, -110], [0, -30]], 2.2);
    inset(g, poly, 3.2, 1.4, col);
  }, { seed, col, ss: 2 });
  Pz.head = piece([-30, -62, 40, 14], g => {
    fill(g, q => q.arc(2, -27, 22, 0, 7), col);
    fill(g, q => q.rect(-5, -10, 14, 14), col);
  }, { seed, col, ss: 2 });
  if (hat) Pz.hat = piece([-70, -80, 40, 24], g => {         // origin = where the hat sits on the head; the tip droops back (-x) with a pom
    const cone = Pl([[-22, 4], [20, 4], [14, -22], [-6, -46], [-34, -46], [-52, -30], [-44, -22], [-28, -30], [-22, -10]], true, .4, seed + 2);
    fill(g, q => trace(q, cone), col); fill(g, q => q.arc(-56, -26, 9, 0, 7), col);
    cut(g, q => q.rect(-22, -6, 42, 3.4));                    // the band
    inset(g, cone, 2.6, 1.2, col);
  }, { seed, col, ss: 2 });
  const arm = (c, len, hand) => piece([-14, -10, 14, len + 22], g => {
    fill(g, q => trace(q, Pl([[-10, 0], [10, 0], [8, len], [-8, len]], true, .35, seed + len)), c);
    if (hand) fill(g, q => q.arc(0, len + 4, 10.5, 0, 7), c);
  }, { seed, col: c, ss: 2 });
  Pz.upF = arm(col, 60); Pz.foF = arm(col, 58, 1); Pz.upB = arm(back, 60); Pz.foB = arm(back, 58, 1);
  const thigh = c => piece([-14, -8, 14, 76], g => fill(g, q => trace(q, Pl([[-12, 0], [12, 0], [10, 68], [-10, 68]], true, .35, seed + 7)), c), { seed, col: c, ss: 2 });
  const shin = c => piece([-14, -8, 34, 92], g => fill(g, q => trace(q, Pl([[-10, 0], [10, 0], [8.5, 66], [28, 72], [28, 86], [-10, 86], [-9, 66]], true, .35, seed + 9)), c), { seed, col: c, ss: 2 });
  Pz.thF = thigh(col); Pz.crF = shin(col); Pz.thB = thigh(back); Pz.crB = shin(back);
  return Pz;
}

const PARTS = [
  { name: 'thB', parent: null, at: [-5, 8], ang: 'hipB' }, { name: 'crB', parent: 'thB', at: [0, 68], ang: 'kneeB' },
  { name: 'thF', parent: null, at: [6, 8], ang: 'hipF' }, { name: 'crF', parent: 'thF', at: [0, 68], ang: 'kneeF' },
  { name: 'torso', parent: null, at: [0, 0], ang: 'lean' },
  { name: 'upB', parent: 'torso', at: [-3, -166], ang: 'sB' }, { name: 'foB', parent: 'upB', at: [0, 60], ang: 'eB' },
  { name: 'head', parent: 'torso', at: [2, -184], ang: 'head' }, { name: 'hat', parent: 'head', at: [4, -34], ang: 'hatA' },
  { name: 'upF', parent: 'torso', at: [5, -166], ang: 'sF' }, { name: 'foF', parent: 'upF', at: [0, 60], ang: 'eF' },
];
const DRAW = ['upB', 'foB', 'thB', 'crB', 'thF', 'crF', 'torso', 'head', 'hat', 'upF', 'foF'];

// M places the point between the feet on the ground. Returns the joint matrices (Ms.foF * (0,66) is the front hand).
export function drawPuppet(g, Pz, M, pose, opt = {}) {
  const root = mul(M, mul(T(pose.dx || 0, (-HIP + (pose.bob || 0)) * PS), S(PS)));
  const Ms = solveRig(PARTS, root, pose);
  for (const n of DRAW) { if (n === 'hat' && !Pz.hat) continue; put(g, Pz[n], Ms[n], { shadow: opt.shadow ?? .8, alpha: opt.alpha }); }
  return Ms;
}
export const handOf = (Ms, which = 'foF') => ap(Ms[which], [0, 64]);

// ---- poses (t = stepped time in seconds) ----
export function poseWalk(t, o = {}) {
  const ph = t * Math.PI * 2 * (o.hz || 1.5), s = Math.sin(ph), c = Math.cos(ph), a = o.amp || 1;
  return { bob: -Math.abs(c) * 5, lean: .07, hipF: F(.5 * a * s), kneeF: .08 + .8 * Math.max(0, c) * a, hipB: F(-.5 * a * s), kneeB: .08 + .8 * Math.max(0, -c) * a,
    sF: F(-.42 * s * a), eF: F(.3 + .22 * Math.max(0, s)), sB: F(.42 * s * a), eB: F(.3 + .22 * Math.max(0, -s)), head: -.03 + .03 * c, hatA: -.12 + .2 * Math.sin(ph - 1.1) };
}
export function poseIdle(t, o = {}) {
  const b = Math.sin(t * 2 * Math.PI / 3.2 + (o.k || 0)), w = Math.sin(t * .9 + (o.k || 0) * 2);
  return { bob: b * 1.2, lean: .01 + .012 * w, hipF: F(.04 * w), hipB: F(-.03 * w), kneeF: .02, kneeB: .03, sF: F(.05 + .04 * b), eF: F(.18), sB: F(-.04 - .03 * b), eB: F(.15), head: .04 * w, hatA: -.1 + .05 * b };
}
// head down, hand to the forehead: grief / the weight of it
export function poseSlump(t, o = {}) {
  const b = Math.sin(t * 2 * Math.PI / 3.6), tr = o.tremble ? Math.sin(t * 31) * .012 : 0, hand = o.hand ?? 0;
  const p = poseIdle(t, o); p.lean = .1 + tr; p.head = .5 + .04 * b; p.bob = b * 1.5 + 2; p.sB = F(.15); p.eB = F(.25);
  p.sF = F(.1 + .8 * hand + tr); p.eF = F(.2 + 2.0 * hand); return p;
}
// looking down at something in front of them (head nods slowly, one hand comes up to the chin now and then)
export function poseLook(t, o = {}) {
  const p = poseIdle(t, o), b = Math.sin(t * 1.3 + (o.k || 0)), chin = Math.max(0, Math.sin(t * .55 + 1)) ** 2;
  p.head = .3 + .1 * b; p.lean = .05; p.sF = F(.35 + .5 * chin); p.eF = F(.6 + 1.5 * chin); return p;
}
// both arms out towards something (opening a parcel, receiving a letter)
export function poseReach(t, u, o = {}) {
  const p = poseIdle(t, o), r = Math.sin(Math.PI * Math.min(1, Math.max(0, u)));
  p.lean = .06 + .12 * r; p.sF = F(.5 + .9 * r); p.eF = F(.3 + .3 * r); p.sB = F(.4 + .8 * r); p.eB = F(.3 + .3 * r); p.head = .15 * r; return p;
}
// one arm up at the door; the forearm taps on each knock time
export function poseKnock(t, knocks) {
  const pulse = knocks.reduce((m, k) => Math.max(m, Math.exp(-(((t - k) / .07) ** 2))), 0);
  const p = poseIdle(t); p.lean = .05; p.sF = F(1.35); p.eF = F(.12 + .5 * (1 - pulse)); p.hipF = F(.1); p.kneeF = .05; p.head = .04; return p;
}
// holding a candle low in front, head bowed
export function poseCandle(t, o = {}) {
  const p = poseSlump(t, o); p.head = .38; p.sF = F(.55); p.eF = F(1.35); p.sB = F(.4); p.eB = F(1.2); p.lean = .06; return p;
}

// ---- small window silhouettes: a party, and a neighbour on the phone ----
function limb(g, ax, ay, bx, by, w) {
  const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, nx = -dy / L * w / 2, ny = dx / L * w / 2;
  g.beginPath(); g.moveTo(ax + nx, ay + ny); g.lineTo(bx + nx, by + ny); g.lineTo(bx - nx, by - ny); g.lineTo(ax - nx, ay - ny); g.closePath(); g.fill();
}
export function guest(g, x, y, s, col, tt, k = 0) {       // dancing: head bobs, arms go up and down in turn (tt = stepped time)
  g.save(); g.fillStyle = col; const bob = Math.sin(tt * 5.2 + k * 1.7) * 2.2 * s, a = Math.sin(tt * 4.4 + k * 2.3), sx = 8 * s, sy = y - 15 * s + bob;
  g.beginPath(); g.arc(x, y - 29 * s + bob, 7 * s, 0, 7); g.fill();
  g.beginPath(); g.moveTo(x - 9 * s, y - 20 * s + bob); g.lineTo(x + 9 * s, y - 20 * s + bob); g.lineTo(x + 12 * s, y + 18 * s); g.lineTo(x - 12 * s, y + 18 * s); g.closePath(); g.fill();
  const uL = .5 + .8 * a, uR = .5 - .8 * a, L = 17 * s;
  limb(g, x - sx, sy, x - sx - L * Math.cos(uL), sy - L * Math.sin(uL), 4.2 * s); limb(g, x + sx, sy, x + sx + L * Math.cos(uR), sy - L * Math.sin(uR), 4.2 * s);
  g.restore();
}
export function phoneFigure(g, x, y, s, col, tt, k = 0) { // standing at the window, one hand at the ear; the head turns a little
  g.save(); g.fillStyle = col; const w = Math.sin(tt * 1.4 + k) * 1.5 * s;
  g.beginPath(); g.arc(x + w, y - 29 * s, 7.5 * s, 0, 7); g.fill();
  g.beginPath(); g.moveTo(x - 10 * s, y - 20 * s); g.lineTo(x + 10 * s, y - 20 * s); g.lineTo(x + 13 * s, y + 22 * s); g.lineTo(x - 13 * s, y + 22 * s); g.closePath(); g.fill();
  limb(g, x + 9 * s, y - 16 * s, x + 12 * s + w, y - 8 * s, 4.2 * s); limb(g, x + 12 * s + w, y - 8 * s, x + 6 * s + w, y - 27 * s, 4 * s);   // arm bent up to the ear
  limb(g, x - 9 * s, y - 16 * s, x - 12 * s, y + 2 * s, 4.2 * s);
  g.restore();
}
