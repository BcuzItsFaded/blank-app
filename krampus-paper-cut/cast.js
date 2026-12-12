// The Covina cast, built the way the Red Paper-cut style builds characters (see the library's girl.js):
// profile jointed cut-outs, every interior cut (eyes, brows, ear, hair strands, collar, buttons, cuffs), swappable face pieces,
// far-side limbs one paper shade darker. Units: origin = soles, y down; 1 = 1 of a ~395-high figure; drawn at PS.
import { PAL, piece, P, trace, fill, cut, cutTaper, inset, within, ellipsePoly, curve, Pl } from './paper.js';
import { sawRow, sawEdge, crescent, crescentRows, swirl, rosette, plum, coin, dots, taper } from './motifs.js';
import { mul, T, R, S, put, ap } from './rig.js';

const PELVIS = -120, PS = .8;
const GJ = { hipF: [5, 4], hipB: [-9, 4], shF: [4, -100], shB: [-8, -102], neck: [2, -106], elbow: [0, 46], knee: [0, 52.5] };
const dk = (hex, k) => { const n = parseInt(hex.slice(1), 16); return '#' + [16, 8, 0].map(s => Math.round(((n >> s) & 255) * k).toString(16).padStart(2, '0')).join(''); };

const HEAD_OUT = [[-9, 10], [-10, -12], [-16, -19], [-32, -25], [-47, -38], [-60, -58], [-65, -84], [-57, -114], [-32, -138], [2, -147], [36, -137], [56, -117], [64, -100], [66, -86], [66, -79], [74, -68], [69, -62], [68, -55], [63, -50], [66, -46], [60, -34], [48, -24], [30, -19], [14, -17], [10, 10]];
const TORSO_OUT = [[-10, -114], [12, -117], [23, -108], [32, -92], [35, -66], [35, -40], [41, -12], [53, 14], [24, 21], [-10, 21], [-47, 16], [-39, -12], [-33, -46], [-32, -86], [-23, -106]];
const DRESS_OUT = [[-10, -114], [12, -117], [23, -108], [32, -92], [35, -66], [34, -40], [44, 0], [62, 40], [24, 48], [-12, 48], [-52, 42], [-50, 4], [-36, -30], [-33, -46], [-32, -86], [-23, -106]];

function face(g, expr) {
  const E = [41, -68];
  if (expr === 'smile') { crescent(g, E[0], E[1] + 5, 11, Math.PI * 1.08, Math.PI * 1.92, 5); taper(g, [[29, -86], [41, -91], [53, -88]], 3.2); taper(g, [[60, -44], [55, -41], [50, -43]], 2.6); }
  else if (expr === 'surprise') { crescent(g, E[0], E[1], 12, Math.PI * 1.06, Math.PI * 1.94, 3.4); crescent(g, E[0], E[1], 12, Math.PI * .08, Math.PI * .92, 2.6); cut(g, q => q.arc(E[0] + 2.5, E[1], 5.2, 0, 7)); taper(g, [[28, -92], [41, -99], [54, -95]], 3.4); cut(g, q => q.ellipse(58, -43, 3.4, 4.4, 0, 0, 7)); }
  else if (expr === 'scared') { crescent(g, E[0], E[1], 11, Math.PI * 1.06, Math.PI * 1.94, 3); crescent(g, E[0], E[1], 11, Math.PI * .08, Math.PI * .92, 2.4); cut(g, q => q.arc(E[0] + 3, E[1] + .8, 3, 0, 7)); taper(g, [[28, -85], [41, -90], [53, -97]], 3.4); taper(g, [[60, -43], [56, -45], [53, -42.5], [49, -44]], 2.4); }
  else if (expr === 'determined') { cut(g, q => { q.moveTo(30, -67); q.quadraticCurveTo(41, -77, 52, -69); q.quadraticCurveTo(41, -58, 30, -67); q.closePath(); }); cut(g, q => q.arc(44, -68, 2.6, 0, 7)); taper(g, [[27, -89], [40, -83], [55, -76]], 4.8); taper(g, [[60, -44.5], [55, -44.5], [50, -44.5]], 2.6); }
  else if (expr === 'sleep') { crescent(g, E[0], E[1] - 5, 11, Math.PI * .1, Math.PI * .9, 4); taper(g, [[30, -86], [41, -88], [52, -86]], 2.8); taper(g, [[60, -44.5], [55, -42.5], [50, -43.5]], 2.4); }
}
function headPiece(expr, col, seed, kind) {
  return piece([-60, -182, 90, 16], g => {
    const out = P(HEAD_OUT, true, .3, seed);
    if (kind === 'woman') {   // a bun at the back of the head
      fill(g, q => trace(q, P(ellipsePoly(-44, -122, 24, 23, 0, 28).slice(0, -1), true, .35, seed + 2)), col);
    }
    fill(g, q => trace(q, out), col);
    cutTaper(g, curve([[55, -113], [46, -103], [32, -99], [18, -99], [6, -97], [1, -88], [-3, -74], [-8, -56], [-14, -36], [-14, -14]], false, 2), 3.2);   // hairline + sideburn
    sawRow(g, curve([[55, -113], [46, -103], [32, -99], [18, -99], [6, -97]], false, 2), 11, 5.5, -1, .7);
    for (const [r, a0, a1] of [[42, -2.75, -1.1], [54, -2.95, -1.3], [30, -2.55, -1.25]]) {   // hair strands around the crown
      const pts = []; for (let i = 0; i <= 20; i++) { const a = a0 + (a1 - a0) * i / 20; pts.push([-2 + Math.cos(a) * r, -84 + Math.sin(a) * r]); }
      cutTaper(g, pts, 3);
    }
    cutTaper(g, curve([[-34, -56], [-42, -42], [-40, -28]], false, 2), 2.6); cutTaper(g, curve([[-50, -76], [-54, -60], [-50, -46]], false, 2), 2.6);
    if (kind === 'woman') { swirl(g, -44, -122, 12, 1.8, 2.8, 0, 1); plum(g, -22, -150, 6); }
    cutTaper(g, curve([[6, -72], [-3, -68], [-3, -56], [6, -52]], false, 2), 2.8);   // ear
    if (kind !== 'hat') rosette(g, 36, -42, 9, 5, -.3, .22);                           // cheek blush
    inset(g, out, 3.5, 1.5, col);
    face(g, expr);
  }, { seed, col });
}
function hatPiece(col, seed) {   // origin = the crown of the head; the tip droops back with a pom
  return piece([-140, -120, 90, 30], g => {
    const band = P([[-62, -10], [60, -14], [68, 0], [64, 16], [-60, 18], [-70, 4]], true, .3, seed);
    const cone = P([[-56, -8], [54, -12], [40, -48], [10, -84], [-30, -100], [-70, -92], [-104, -70], [-122, -44], [-106, -34], [-90, -50], [-70, -56], [-48, -34]], true, .3, seed + 1);
    fill(g, q => trace(q, cone), col); fill(g, q => trace(q, band), col); fill(g, q => trace(q, P(ellipsePoly(-114, -38, 14, 14, 0, 22).slice(0, -1), true, .3, seed + 2)), col);
    inset(g, cone, 3, 1.4, col);
    sawRow(g, curve([[-56, 5], [0, 5], [58, 3]], false, 2), 8, 6, 1, .7);               // fur trim: a row of sawtooth cuts
    cutTaper(g, curve([[-40, -32], [-18, -62], [-2, -84]], false, 2), 2.4);
    swirl(g, -114, -38, 9, 1.7, 2.2, 0, 1);
  }, { seed, col });
}
function mitrePiece(col, seed) {   // a bishop's mitre: cream paper, a cross cut out, a sawtooth band
  return piece([-60, -130, 60, 30], g => {
    const o = P([[-40, 0], [40, -4], [34, -40], [0, -112], [-34, -40]], true, .3, seed); fill(g, q => trace(q, o), col); inset(g, o, 3, 1.4, col);
    cut(g, q => q.rect(-3, -76, 6, 36)); cut(g, q => q.rect(-13, -62, 26, 6)); sawRow(g, curve([[-38, -6], [0, -5], [38, -8]], false, 2), 8, 6, 1, .7);
  }, { seed, col });
}
function torsoPiece(kind, col, seed) {
  const dress = kind === 'woman' || kind === 'bishop', santa = kind === 'hat';
  return piece([-76, -130, 76, 56], g => {
    const out = P(dress ? DRESS_OUT : TORSO_OUT, true, .3, seed);
    fill(g, q => trace(q, out), col); inset(g, out, 3.5, 1.5, col);
    cutTaper(g, curve([[-14, -104], [0, -106], [16, -107], [24, -102]], false, 2), 2.6);                 // collar
    cutTaper(g, curve([[22, -103], [27, -78], [31, -46], [34, -14], [dress ? 40 : 38, dress ? 40 : 12]], false, 2), 2.6);   // front panel
    for (const [x, y] of [[24, -90], [28, -64], [32, -38]]) coin(g, x - 6, y, 4.2);                       // buttons
    within(g, out, () => {
      if (dress) { cut(g, q => { q.arc(0, -62, 18, 0, 7); q.arc(0, -62, 15.6, 0, 7, true); }); rosette(g, 0, -62, 13, 8, .2, .2); g.save(); g.beginPath(); g.rect(-70, 24, 140, 24); g.clip(); crescentRows(g, -70, 26, 70, 48, 6.5, 2.6, 0, .75); g.restore(); }
      else if (santa) { cut(g, q => q.rect(-40, -26, 84, 9)); cut(g, q => q.rect(-8, -28, 16, 13)); g.save(); g.beginPath(); g.rect(-50, 2, 110, 20); g.clip(); sawRow(g, curve([[-46, 8], [0, 9], [50, 8]], false, 2), 9, 6, 1, .7); g.restore(); }
      else { g.save(); g.beginPath(); g.rect(-50, 0, 110, 14); g.clip(); crescentRows(g, -50, 2, 60, 14, 6.5, 2.6, 0, .75); g.restore(); rosette(g, 0, -62, 12, 8, .2, .2); }
    });
    cutTaper(g, curve([[-38, -2], [0, 0], [42, -2]], false, 2), 2.2);
    taper(g, [[-24, -92], [-26, -60], [-27, -24]], 2.4);
  }, { seed, col });
}
function upperArm(col, seed) {
  return piece([-22, -14, 24, 58], g => {
    const out = P([[-15, -8], [0, -12], [15, -8], [18, 16], [15, 46], [0, 52], [-13, 48], [-17, 18]], true, .3, seed);
    fill(g, q => trace(q, out), col); inset(g, out, 3, 1.4, col); within(g, out, () => { crescentRows(g, -20, 6, 22, 44, 7, 2.6, 0, .72); });
  }, { seed, col });
}
function foreArm(col, seed, hand) {
  return piece([-26, -12, 30, 78], g => {
    const out = P([[-13, -6], [0, -9], [13, -6], [16, 20], [20, 40], [0, 44], [-19, 42], [-15, 18]], true, .3, seed);
    const H = hand === 'fist' ? P([[-9, 40], [8, 40], [12, 50], [9, 60], [-6, 61], [-11, 52]], true, .3, seed + 1)
      : hand === 'flat' ? P([[-8, 40], [9, 40], [11, 58], [7, 70], [0, 72], [-5, 66], [-10, 58]], true, .3, seed + 1)
        : P([[-9, 40], [8, 40], [12, 52], [8, 63], [-2, 65], [-9, 58]], true, .3, seed + 1);
    fill(g, q => trace(q, H), col);
    fill(g, q => trace(q, P(hand === 'fist' ? [[8, 44], [16, 46], [16, 52], [10, 52]] : [[8, 43], [15, 48], [14, 54], [9, 52]], true, .2, seed + 2)), col);
    fill(g, q => trace(q, out), col); inset(g, out, 3, 1.4, col);
    cutTaper(g, curve([[-17, 30], [0, 32], [18, 30]], false, 2), 2.4); sawRow(g, curve([[-17, 33.5], [0, 35.5], [18, 33.5]], false, 2), 6, 5, 1, .7);   // cuff with a sawtooth edge
    within(g, out, () => { crescentRows(g, -20, 2, 22, 22, 6.5, 2.4, 0, .72); });
    if (hand !== 'fist') taper(g, [[2, 52], [4, 58]], 1.8);
  }, { seed, col });
}
function thigh(col, seed) {
  return piece([-22, -12, 24, 72], g => {
    g.scale(1, .82);
    const out = P([[-16, -8], [0, -10], [17, -8], [18, 28], [15, 64], [0, 68], [-14, 64], [-17, 28]], true, .3, seed);
    fill(g, q => trace(q, out), col); taper(g, [[4, 6], [6, 32], [4, 56]], 2.4); taper(g, [[-6, 12], [-8, 36], [-6, 54]], 2.2);
  }, { seed, col });
}
function shin(col, seed) {
  return piece([-22, -10, 50, 82], g => {
    g.scale(1, .85);
    const out = P([[-14, -6], [0, -8], [14, -6], [13, 30], [11, 52], [-12, 52], [-14, 30]], true, .3, seed);
    const shoe = P([[-14, 50], [4, 48], [14, 50], [28, 54], [38, 58], [44, 64], [42, 72], [30, 75], [-12, 75], [-17, 68], [-17, 58]], true, .3, seed + 1);
    fill(g, q => trace(q, out), col); fill(g, q => trace(q, shoe), col);
    cutTaper(g, curve([[-12, 47], [0, 45], [12, 47]], false, 2), 2.4); cutTaper(g, curve([[-15, 68], [10, 69], [40, 68]], false, 2), 2.2);   // trouser hem, sole line
    crescent(g, 22, 57, 6, Math.PI * 1.1, Math.PI * 1.9, 2); dots(g, [[14, 56], [20, 54]], 1.3);                                           // shoe lacing
    taper(g, [[-2, 10], [0, 30], [-1, 44]], 2.2);
  }, { seed, col });
}

// kinds: 'man' and 'woman' are the ordinary people (China red, far side one step darker); 'hat' is the red-hatted one (one step deeper)
const CACHE = {};
export function makeCast(kind = 'man', o = {}) {
  const key = kind + (o.col || ''); if (CACHE[key]) return CACHE[key];
  const col = o.col || (kind === 'hat' ? '#4a0916' : PAL.red), far = dk(col, .88), seed = o.seed || (kind === 'woman' ? 61 : kind === 'hat' ? 33 : kind === 'bishop' ? 71 : 41);
  const C = { kind, col, heads: {}, hat: kind === 'hat' ? hatPiece(col, seed + 3) : kind === 'bishop' ? mitrePiece('#efe2c0', seed + 3) : null, torso: torsoPiece(kind, col, seed + 1), uaF: upperArm(col, seed + 2), uaB: upperArm(far, seed + 3), faF: {}, faB: {}, thF: thigh(col, seed + 5), thB: thigh(far, seed + 6), shF: shin(col, seed + 7), shB: shin(far, seed + 8) };
  for (const h of ['open', 'fist', 'flat']) { C.faF[h] = foreArm(col, seed + 9, h); C.faB[h] = foreArm(far, seed + 10, h); }
  C.head = e => C.heads[e] || (C.heads[e] = headPiece(e, col, seed, kind));
  return (CACHE[key] = C);
}
const REST = { lean: 0, head: 0, hatA: 0, bob: 0, sB: 0, eB: 0, sF: 0, eF: 0, hipB: 0, hipF: 0, kneeB: 0, kneeF: 0, expr: 'smile', handF: 'open', handB: 'open' };
// M puts the soles (between the feet) on the ground. pose keys as in puppet.js. Returns { hand: [x, y] } of the front hand, in screen coordinates.
export function drawFigure(g, C, M, pose, opt = {}) {
  const p = { ...REST, ...pose }; if (opt.expr) p.expr = opt.expr; if (opt.handF) p.handF = opt.handF; if (opt.handB) p.handB = opt.handB;
  const base = mul(M, S(PS)), o = { shadow: opt.shadow ?? .9, alpha: opt.alpha };
  const r0 = mul(T(0, PELVIS), R(p.lean));
  const fk = (hip, a1, a2) => ap(mul(mul(mul(r0, T(...hip)), R(a1)), mul(T(...GJ.knee), R(a2))), [0, 64]);
  const dy = -Math.max(fk(GJ.hipF, p.hipF, p.kneeF)[1], fk(GJ.hipB, p.hipB, p.kneeB)[1]) + (p.bob || 0);   // the lower foot stays on the ground
  let root = mul(base, T(p.dx || 0, PELVIS + dy)); root = mul(root, R(p.lean));
  const Ms = { torso: root };
  Ms.thB = mul(mul(root, T(...GJ.hipB)), R(p.hipB)); Ms.shB = mul(mul(Ms.thB, T(...GJ.knee)), R(p.kneeB));
  Ms.thF = mul(mul(root, T(...GJ.hipF)), R(p.hipF)); Ms.shF = mul(mul(Ms.thF, T(...GJ.knee)), R(p.kneeF));
  Ms.uaB = mul(mul(root, T(...GJ.shB)), R(p.sB)); Ms.faB = mul(mul(Ms.uaB, T(...GJ.elbow)), R(p.eB));
  Ms.uaF = mul(mul(root, T(...GJ.shF)), R(p.sF)); Ms.faF = mul(mul(Ms.uaF, T(...GJ.elbow)), R(p.eF));
  Ms.head = mul(mul(mul(root, T(...GJ.neck)), R(p.head)), S(.82));   // grown-ups: a smaller head than the library's girl
  put(g, C.uaB, Ms.uaB, o); put(g, C.faB[p.handB], Ms.faB, o); put(g, C.thB, Ms.thB, o); put(g, C.shB, Ms.shB, o);
  put(g, C.thF, Ms.thF, o); put(g, C.shF, Ms.shF, o); put(g, C.torso, Ms.torso, o); put(g, C.head(p.expr), Ms.head, o);
  if (C.hat) put(g, C.hat, mul(mul(Ms.head, T(2, -126)), R(p.hatA)), o);
  put(g, C.uaF, Ms.uaF, o); put(g, C.faF[p.handF], Ms.faF, o);
  return { Ms, hand: ap(Ms.faF, [0, 62]) };
}
