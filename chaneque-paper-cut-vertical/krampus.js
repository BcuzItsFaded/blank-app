// Krampus, built in the Red Paper-cut grammar: a profile jointed cut-out (pinned at neck, shoulders, elbows, hips, knees, ankles, tongue)
// with goat legs that bend backwards, sawtooth fur, curled horns, a long tongue, teeth cut as a saw row, a slit eye that is a real hole.
// Plus the props: sack, birch bundle, chain, carved wooden mask, coal. Units: origin = soles, y down; figure ~470 high at scale 1.
import { PAL, piece, P, trace, fill, cut, cutTaper, inset, within, ellipsePoly, curve, Pl } from './paper.js';
import { sawRow, sawEdge, crescent, crescentRows, swirl, rosette, plum, coin, dots, taper, strands } from './motifs.js';
import { mul, T, R, S, put, ap } from './rig.js';

const dk = (hex, k) => { const n = parseInt(hex.slice(1), 16); return '#' + [16, 8, 0].map(s => Math.round(((n >> s) & 255) * k).toString(16).padStart(2, '0')).join(''); };
function ribbon(pts, w0, w1, step = 3) {                       // a tapering band along a centre line (horns, tongue, claws, twigs)
  const c = curve(pts, false, step), n = c.length, L = [], Rr = [];
  for (let i = 0; i < n; i++) {
    const a = c[Math.max(0, i - 1)], b = c[Math.min(n - 1, i + 1)], tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1, w = (w0 + (w1 - w0) * i / (n - 1)) / 2;
    L.push([c[i][0] - ty / l * w, c[i][1] + tx / l * w]); Rr.push([c[i][0] + ty / l * w, c[i][1] - tx / l * w]);
  }
  return [...L, ...Rr.reverse()];
}
export const KJ = { PELVIS: -168, hipF: [10, 8], hipB: [-12, 8], shF: [38, -152], shB: [18, -156], neck: [44, -170], elbow: [0, 68], knee: [0, 78], ankle: [0, 86] };
const PS = .8;

function torsoPiece(col, seed) {
  return piece([-130, -240, 120, 90], g => {
    const out = P([[-34, 6], [-48, -40], [-52, -100], [-38, -150], [-6, -184], [34, -184], [58, -156], [58, -112], [50, -60], [42, -10], [28, 26], [-20, 30]], true, .35, seed);
    fill(g, q => trace(q, out), col);
    const back = sawEdge([[-50, -44], [-54, -100], [-40, -152], [-8, -186]], 20, 15, -1, .6, seed + 1);   // shaggy back fur
    fill(g, q => trace(q, [[-44, -44], ...back, [-4, -182]]), col);
    const skirt = sawEdge([[-30, 22], [34, 22]], 20, 13, 1, .6, seed + 2);                                  // fur apron at the hips
    fill(g, q => trace(q, [[-30, 14], ...skirt, [34, 14]]), col);
    inset(g, out, 3.6, 1.5, col);
    within(g, out, () => {
      g.save(); g.beginPath(); g.rect(-20, -150, 90, 150); g.clip(); crescentRows(g, -20, -150, 70, -20, 8, 3, 0, .74); g.restore();         // chest fur as crescent scales
      swirl(g, 4, -150, 18, 2.0, 3.4, -1.0, 1); swirl(g, 30, -108, 12, 1.8, 3, 0.4, -1);
    });
    taper(g, [[-30, -130], [-34, -90], [-30, -50]], 2.6); taper(g, [[-14, -110], [-18, -70], [-14, -34]], 2.4);
  }, { seed, col });
}
function headPiece(expr, col, seed) {   // origin = the neck; faces +x
  return piece([-130, -300, 150, 80], g => {
    const horn = (pts, w0) => fill(g, q => trace(q, ribbon(pts, w0, 3)), col);
    horn([[0, -52], [-30, -88], [-50, -140], [-30, -192], [14, -214]], 26);        // the great back horn, curling forward
    horn([[22, -62], [8, -100], [10, -140], [36, -166]], 20);                          // the second horn
    fill(g, q => trace(q, P([[-4, -40], [-34, -60], [-70, -58], [-44, -38], [-12, -22]], true, .3, seed + 3)), col);   // pointed ear
    const skull = P([[-10, 6], [-14, -36], [-10, -64], [14, -84], [44, -80], [64, -60], [70, -52], [104, -44], [118, -30], [112, -16], [96, -6], [70, -10], [54, -2], [40, 18], [30, 6]], true, .3, seed);
    fill(g, q => trace(q, skull), col);
    const fur = sawEdge([[-10, -36], [-14, -64], [14, -88]], 14, 11, -1, .5, seed + 4);
    fill(g, q => trace(q, [[-8, -40], ...fur, [16, -84]]), col);
    for (const [bx, w] of [[50, 8], [60, 7], [70, 6]]) fill(g, q => trace(q, ribbon([[bx, 4], [bx - 6, 28], [bx - 12, 56]], w, 2)), col);   // the beard
    inset(g, skull, 3.6, 1.5, col);
    // the face is all cut: nostril, slit eye, heavy brow, a saw-tooth mouth
    cut(g, q => q.ellipse(106, -36, 4, 2.6, -.4, 0, 7));
    taper(g, [[8, -66], [30, -68], [60, -54]], 5);                                                        // heavy brow
    const eye = { smirk: [[14, -48], [34, -74], [58, -50], [34, -34]], wide: [[12, -48], [34, -84], [62, -50], [34, -28]] }[expr === 'wide' ? 'wide' : 'smirk'];
    cut(g, q => { q.moveTo(...eye[0]); q.quadraticCurveTo(...eye[1], ...eye[2]); q.quadraticCurveTo(...eye[3], ...eye[0]); q.closePath(); });
    sawRow(g, curve([[112, -24], [90, -22], [62, -16], [44, -12]], false, 2), 10, 6.5, -1, .8);            // upper teeth
    sawRow(g, curve([[104, -12], [84, -12], [60, -8]], false, 2), 8, 6.5, 1, .8);                           // lower teeth
    cutTaper(g, curve([[116, -22], [88, -18], [58, -12], [42, -8]], false, 2), 2.2);                         // the mouth line
    taper(g, [[18, -66], [4, -54], [-2, -34]], 2.4); crescent(g, 26, -34, 10, Math.PI * 1.1, Math.PI * 1.7, 2.4);
  }, { seed, col });
}
function tonguePiece(col, seed) {   // origin = the mouth corner; hangs down and curls
  return piece([-30, -10, 60, 150], g => {
    const t = ribbon([[0, 0], [8, 40], [-4, 84], [10, 124]], 18, 4);
    fill(g, q => trace(q, t), col); swirl(g, 4, 48, 8, 1.4, 2, 0, 1); taper(g, [[2, 6], [6, 40]], 1.8);
    cut(g, q => { q.moveTo(8, 118); q.lineTo(14, 142); q.lineTo(16, 118); q.closePath(); });                  // the forked tip
  }, { seed, col });
}
function armPieces(col, seed) {
  const up = piece([-30, -18, 34, 90], g => {
    const o = P([[-22, -10], [0, -16], [24, -10], [26, 22], [20, 62], [0, 74], [-18, 66], [-24, 24]], true, .3, seed); fill(g, q => trace(q, o), col);
    fill(g, q => trace(q, [[-24, 26], ...sawEdge([[-24, 26], [-20, 70]], 12, 11, -1, .5, seed + 1), [-16, 70]]), col);
    inset(g, o, 3.2, 1.4, col); taper(g, [[0, 0], [2, 30], [0, 56]], 2.4);
  }, { seed, col });
  const fore = hand => piece([-34, -16, 50, 140], g => {
    const o = P([[-16, -10], [0, -14], [16, -10], [20, 20], [22, 56], [16, 70], [-14, 70], [-20, 40]], true, .3, seed + 2); fill(g, q => trace(q, o), col);
    fill(g, q => trace(q, [[-20, 42], ...sawEdge([[-20, 42], [-14, 70]], 10, 9, -1, .5, seed + 3), [-12, 70]]), col);
    const claws = hand === 'grab' ? [[[-6, 68], [4, 96], [16, 116]], [[6, 68], [18, 92], [30, 106]], [[14, 64], [28, 84], [40, 94]]] : [[[-8, 68], [-6, 100], [-2, 130]], [[2, 70], [8, 102], [14, 128]], [[12, 66], [22, 96], [30, 118]]];
    for (const c of claws) fill(g, q => trace(q, ribbon(c, 12, 1.5)), col);
    inset(g, o, 3.2, 1.4, col);
    cut(g, q => { q.ellipse(0, 54, 14, 5.6, 0, 0, 7); q.ellipse(0, 54, 8.6, 2.4, 0, 0, 7); }, 'evenodd');          // a chain cuff
    within(g, o, () => { crescentRows(g, -20, 0, 22, 40, 7, 2.6, 0, .72); });
  }, { seed: seed + 2, col });
  return { up, foreOpen: fore('open'), foreGrab: fore('grab') };
}
function legPieces(col, seed) {
  const thigh = piece([-40, -20, 40, 100], g => {
    const o = P([[-26, -14], [0, -18], [26, -12], [28, 30], [20, 70], [0, 86], [-16, 76], [-26, 34]], true, .3, seed); fill(g, q => trace(q, o), col);
    fill(g, q => trace(q, [[-26, 30], ...sawEdge([[-26, 30], [-16, 76]], 14, 12, -1, .6, seed + 1), [-12, 76]]), col);
    inset(g, o, 3.4, 1.4, col); swirl(g, 2, 28, 12, 1.7, 3, .3, 1); taper(g, [[4, 44], [6, 64]], 2.2);
  }, { seed, col });
  const shin = piece([-26, -12, 26, 104], g => {
    const o = P([[-12, -8], [10, -10], [12, 40], [10, 84], [-6, 94], [-10, 54]], true, .3, seed + 2); fill(g, q => trace(q, o), col);
    inset(g, o, 3, 1.3, col); taper(g, [[0, 6], [2, 40], [0, 76]], 2);
  }, { seed: seed + 2, col });
  const hoof = piece([-14, -10, 44, 30], g => {   // cloven hoof, flat on the ground
    const o = P([[-8, -6], [8, -6], [20, 0], [36, 10], [36, 20], [22, 22], [8, 22], [-8, 22], [-10, 8]], true, .3, seed + 4); fill(g, q => trace(q, o), col);
    cut(g, q => { q.moveTo(36, 10); q.lineTo(22, 14); q.lineTo(36, 17); q.closePath(); });
    taper(g, [[-4, 18], [26, 19]], 1.8);
  }, { seed: seed + 4, col });
  return { thigh, shin, hoof };
}
const CACHE = {};
export function makeKrampus(o = {}) {
  const col = o.col || '#6b0d22', key = col + (o.seed || ''); if (CACHE[key]) return CACHE[key];
  const far = dk(col, .86), seed = o.seed || 91, A = armPieces(col, seed), Af = armPieces(far, seed + 1), Lg = legPieces(col, seed + 5), Lf = legPieces(far, seed + 6);
  const K = { col, torso: torsoPiece(col, seed), heads: {}, tongue: tonguePiece('#9a1830', seed + 9), A, Af, Lg, Lf };
  K.head = e => K.heads[e] || (K.heads[e] = headPiece(e, col, seed + 3));
  return (CACHE[key] = K);
}
const REST = { lean: .22, head: 0, tongue: -.7, hipF: -.5, kneeF: 1.1, hipB: -.1, kneeB: .9, sF: -.2, eF: -.5, sB: .1, eB: -.4, bob: 0, expr: 'smirk', handF: 'open', handB: 'open' };
const hoofA = (h, k) => -(h + k) + .05;
// M puts the soles on the ground. Returns { Ms, handF, handB, back } (screen coords of the hands and of the middle of the back, for props).
export function drawKrampus(g, K, M, pose, opt = {}) {
  const p = { ...REST, ...pose }, base = mul(M, S(PS)), o = { shadow: opt.shadow ?? .9, alpha: opt.alpha, filter: opt.filter };
  const r0 = mul(T(0, KJ.PELVIS), R(p.lean));
  const sole = (hip, h, k) => ap(mul(mul(mul(mul(mul(r0, T(...hip)), R(h)), mul(T(0, 78), R(k))), mul(T(0, 94), R(hoofA(h, k)))), I2), [14, 22]);
  const dy = -Math.max(sole(KJ.hipF, p.hipF, p.kneeF)[1], sole(KJ.hipB, p.hipB, p.kneeB)[1]) + (p.bob || 0);
  let root = mul(base, T(p.dx || 0, KJ.PELVIS + dy)); root = mul(root, R(p.lean));
  const Ms = { torso: root };
  const leg = (tag, hip, h, k) => { Ms['th' + tag] = mul(mul(root, T(...hip)), R(h)); Ms['sh' + tag] = mul(mul(Ms['th' + tag], T(0, 78)), R(k)); Ms['hf' + tag] = mul(mul(Ms['sh' + tag], T(0, 94)), R(hoofA(h, k))); };
  leg('B', KJ.hipB, p.hipB, p.kneeB); leg('F', KJ.hipF, p.hipF, p.kneeF);
  Ms.uaB = mul(mul(root, T(...KJ.shB)), R(p.sB)); Ms.faB = mul(mul(Ms.uaB, T(0, 68)), R(p.eB));
  Ms.uaF = mul(mul(root, T(...KJ.shF)), R(p.sF)); Ms.faF = mul(mul(Ms.uaF, T(0, 68)), R(p.eF));
  Ms.head = mul(mul(root, T(...KJ.neck)), R(p.head)); Ms.tongue = mul(mul(Ms.head, T(100, -14)), R(p.tongue));
  const Af = K.Af, A = K.A, Lf = K.Lf, Lg = K.Lg;
  put(g, Af.up, Ms.uaB, o); put(g, p.handB === 'grab' ? Af.foreGrab : Af.foreOpen, Ms.faB, o);
  put(g, Lf.thigh, Ms.thB, o); put(g, Lf.shin, Ms.shB, o); put(g, Lf.hoof, Ms.hfB, o);
  put(g, Lg.thigh, Ms.thF, o); put(g, Lg.shin, Ms.shF, o); put(g, Lg.hoof, Ms.hfF, o);
  if (opt.beforeTorso) opt.beforeTorso(Ms);
  put(g, K.torso, Ms.torso, o); put(g, K.tongue, Ms.tongue, o); put(g, K.head(p.expr), Ms.head, o);
  put(g, A.up, Ms.uaF, o); put(g, p.handF === 'grab' ? A.foreGrab : A.foreOpen, Ms.faF, o);
  return { Ms, handF: ap(Ms.faF, [4, 70]), handB: ap(Ms.faB, [4, 70]), back: ap(root, [-40, -110]), eye: ap(Ms.head, [64, -54]) };
}
const I2 = [1, 0, 0, 1, 0, 0];

// ---- poses (t = stepped time) ----
export function kWalk(t, o = {}) {      // a heavy, stalking walk: long stride, knees bending backwards, head low, tongue lolling
  const ph = t * Math.PI * 2 * (o.hz || 1.0), s = Math.sin(ph), c = Math.cos(ph), a = o.amp ?? 1;
  return { bob: -Math.abs(c) * 7 * a, lean: .15 + .03 * c, hipF: -.5 + .38 * a * s, kneeF: 1.0 + .5 * Math.max(0, c) * a, hipB: -.5 - .38 * a * s, kneeB: 1.0 + .5 * Math.max(0, -c) * a,
    sF: -.2 - .42 * s * a, eF: -.5 - .2 * Math.max(0, s), sB: -.2 + .42 * s * a, eB: -.5 - .2 * Math.max(0, -s), head: .08 + .05 * c, tongue: -.7 + .25 * Math.sin(ph * 1.5), expr: 'smirk' };
}
export function kIdle(t, o = {}) {      // breathing, the tongue swaying
  const b = Math.sin(t * 2 * Math.PI / 2.6 + (o.k || 0)), w = Math.sin(t * 1.1 + (o.k || 0));
  return { bob: b * 1.5, lean: .13 + .02 * b, hipF: -.5, kneeF: 1.05, hipB: -.4, kneeB: 1.0, sF: -.25 + .04 * b, eF: -.55, sB: -.1, eB: -.4, head: .06 * w, tongue: -.7 + .2 * Math.sin(t * 2 + (o.k || 0)), expr: 'smirk' };
}
export function kStandTall(t, o = {}) { const p = kIdle(t, o); p.lean = .08; p.head = -.1; p.sF = -.35; p.eF = -.2; p.sB = -.05; p.eB = -.2; return p; }

// ---- props (own pieces; place them with put) ----
export function sackPiece(o = {}) {
  const col = o.col || '#8a6a3a', seed = 77, full = o.full ?? 1;
  return piece([-90, -150, 90, 130], g => {
    const w = 70 + 12 * full, body = P([[-28, -120], [28, -120], [w, -40], [w + 8, 40], [w - 6, 100], [0, 118], [-w + 6, 100], [-w - 8, 40], [-w, -40]], true, .6, seed);
    fill(g, q => trace(q, body), col); inset(g, body, 3.6, 1.6, col);
    const tie = P([[-30, -122], [30, -122], [26, -100], [-26, -100]], true, .3, seed + 1); fill(g, q => trace(q, tie), dk(col, .7));
    for (let i = 0; i < 6; i++) { const y = -90 + i * 34; cutTaper(g, [[-w + 14, y], [-w + 30, y + 8], [-w + 14, y + 20]], 2.2); }      // stitching
    taper(g, [[-10, -92], [-18, -40], [-16, 20]], 2.4); taper(g, [[16, -86], [26, -30], [24, 30]], 2.4);
    within(g, body, () => { crescentRows(g, -w, 30, w, 100, 9, 2.8, 0, .7); });
  }, { seed, col });
}
export function birchPiece(col = '#cdbf9c') {
  return piece([-70, -230, 70, 40], g => {
    for (let i = 0; i < 9; i++) { const a = (i - 4) * .1, x = Math.sin(a) * 160; fill(g, q => trace(q, ribbon([[0, 0], [x * .3, -80], [x, -190 - (i % 3) * 14]], 7, 1.2)), col); }
    fill(g, q => trace(q, P([[-14, -66], [14, -66], [14, -40], [-14, -40]], true, .3, 5)), '#8a3a2a');
    cutTaper(g, [[-14, -52], [0, -50], [14, -52]], 2);
  }, { seed: 5, col });
}
export function chainLink(col = '#7a7f98') {
  return piece([-16, -10, 16, 10], g => { fill(g, q => q.ellipse(0, 0, 14, 8, 0, 0, 7), col); cut(g, q => q.ellipse(0, 0, 8.4, 3.8, 0, 0, 7)); }, { seed: 2, col, ss: 2 });
}
export function maskPiece(o = {}) {   // a carved wooden mask with horns
  const col = o.col || '#a07a4c', seed = o.seed || 12;
  return piece([-110, -230, 110, 120], g => {
    const hornL = ribbon([[-44, -70], [-80, -130], [-76, -190], [-46, -216]], 24, 3), hornR = ribbon([[44, -70], [80, -130], [76, -190], [46, -216]], 24, 3);
    fill(g, q => trace(q, hornL), col); fill(g, q => trace(q, hornR), col);
    const face = P([[-56, -90], [-40, -110], [0, -118], [40, -110], [56, -90], [58, -30], [40, 20], [14, 50], [0, 60], [-14, 50], [-40, 20], [-58, -30]], true, .4, seed);
    fill(g, q => trace(q, face), col); inset(g, face, 4, 1.6, col);
    cut(g, q => { q.moveTo(-44, -60); q.quadraticCurveTo(-28, -76, -10, -54); q.quadraticCurveTo(-28, -46, -44, -60); q.closePath(); });
    cut(g, q => { q.moveTo(44, -60); q.quadraticCurveTo(28, -76, 10, -54); q.quadraticCurveTo(28, -46, 44, -60); q.closePath(); });
    taper(g, [[-52, -84], [-30, -76], [-8, -66]], 5); taper(g, [[52, -84], [30, -76], [8, -66]], 5);
    cut(g, q => { q.moveTo(-4, -44); q.lineTo(-10, -4); q.lineTo(4, -4); q.lineTo(2, -44); q.closePath(); });
    sawRow(g, curve([[-34, 14], [0, 18], [34, 14]], false, 2), 14, 8, -1, .8); sawRow(g, curve([[-28, 30], [0, 34], [28, 30]], false, 2), 12, 8, 1, .8);
    cutTaper(g, curve([[-44, 6], [0, 24], [44, 6]], false, 2), 2.4);
    for (let i = 0; i < 4; i++) taper(g, [[-50 + i * 4, -28 + i * 8], [-56, 4 + i * 10]], 2);
    swirl(g, 0, -100, 9, 1.6, 2.4, 0, 1);
    within(g, face, () => { for (let k = -2; k <= 2; k++) taper(g, [[k * 22, -112], [k * 24, -100]], 1.8); });
  }, { seed, col });
}
export function coalPiece() {
  return piece([-50, -40, 50, 40], g => { fill(g, q => trace(q, P([[-34, 10], [-40, -14], [-14, -34], [20, -30], [40, -6], [32, 22], [0, 32]], true, .8, 9)), '#1b1f33'); taper(g, [[-20, -14], [0, -4], [16, -18]], 2); taper(g, [[-10, 10], [14, 6]], 2); }, { seed: 9, col: '#1b1f33' });
}
export function stockingPiece() {
  return piece([-60, -150, 70, 60], g => {
    const o = P([[-30, -140], [20, -140], [26, -40], [58, 26], [30, 48], [-6, 20], [-34, -36]], true, .5, 3); fill(g, q => trace(q, o), PAL.red); inset(g, o, 3.4, 1.5, PAL.red);
    sawRow(g, curve([[-30, -126], [0, -126], [22, -126]], false, 2), 12, 6, 1, .75); crescentRows(g, -28, -110, 22, -30, 6.5, 2.4, 0, .7);
  }, { seed: 3, col: PAL.red });
}
