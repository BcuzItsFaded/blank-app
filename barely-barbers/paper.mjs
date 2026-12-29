// OUR WORLD: construction-paper cutouts. Every piece is a hand-cut shape with a shadow and a pale cut edge; limbs hang on brass brads.
import { createCanvas } from '@napi-rs/canvas';
const { sin, cos, PI, max, min, abs, floor } = Math;
export const hash = n => { const s = sin(n * 127.1 + 311.7) * 43758.5453; return s - floor(s); };
let grain; // fibre texture
export const paperGrain = c => { if (!grain) { const g = createCanvas(256, 256), x = g.getContext('2d'); for (let i = 0; i < 5200; i++) { const v = hash(i) > .5 ? 255 : 0; x.fillStyle = `rgba(${v},${v},${v},${.05 + hash(i + .3) * .09})`; x.fillRect(hash(i * 1.7) * 256, hash(i * 2.3) * 256, 1 + hash(i * 3.1) * 3, 1 + hash(i * .7) * 1.4); } grain = g; } return c.createPattern(grain, 'repeat'); };
export function cut(c, col, fn, o = {}) {
  const path = () => { c.beginPath(); fn(c); };
  if (o.sh !== 0) { const s = o.sh ?? 5; c.save(); c.translate(s * .8, s * 1.3); path(); c.fillStyle = 'rgba(25,10,30,.30)'; c.fill(); c.restore(); }
  path(); c.fillStyle = col; c.fill(); c.fillStyle = paperGrain(c); c.fill(); c.strokeStyle = o.edge || 'rgba(255,255,255,.6)'; c.lineWidth = o.ew ?? 2.6; c.lineJoin = 'round'; c.stroke();
}
export const J = (x, y, rx, ry, seed = 1, n = 22, j = .02) => c => { for (let i = 0; i < n; i++) { const a = i / n * PI * 2, k = 1 + (hash(i * 3.3 + seed * 17) - .5) * 2 * j; i ? c.lineTo(x + cos(a) * rx * k, y + sin(a) * ry * k) : c.moveTo(x + cos(a) * rx * k, y + sin(a) * ry * k); } c.closePath(); };
export const pg = (...p) => c => { p.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.closePath(); };
export const box = (x, y, w, h, sk = 0) => pg([x + sk, y], [x + w - sk * .6, y + sk * .5], [x + w, y + h], [x, y + h - sk * .4]);
export const G = (c, x, y, r, sx, sy, fn) => { c.save(); c.translate(x, y); c.rotate(r); c.scale(sx, sy); fn(); c.restore(); };
const brad = (c, x, y) => { c.fillStyle = '#b8862b'; c.beginPath(); c.arc(x, y, 7, 0, PI * 2); c.fill(); c.fillStyle = '#f3d27a'; c.beginPath(); c.arc(x - 2, y - 2, 3.4, 0, PI * 2); c.fill(); };
export const word = (c, s, x, y, size, col, o = {}) => { c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(o.sx || 1, 1); c.font = `${size}px "${o.font || 'Luckiest Guy'}"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; if (o.ink) { c.strokeStyle = o.inkCol || '#1f1426'; c.lineWidth = o.ink; if (o.drop) c.strokeText(s, 0, o.drop); c.strokeText(s, 0, 0); } c.fillStyle = col; c.fillText(s, 0, 0); c.restore(); };
export const M = {}; // last mouth position on screen, used to place the censor blur
const mark = (c, who, x, y) => { const m = c.getTransform(), a = m.a, b = m.b; M[who] = { x: m.a * x + m.c * y + m.e, y: m.b * x + m.d * y + m.f, s: Math.hypot(a, b) }; };
export { mark };

export const SPEC = {
  bcuz: { skin: '#ecc49c', dark: '#d8a77c', body: '#17171c', sleeve: '#17171c', pants: '#3a4a6b', shoe: '#f3efe6' },
  vince: { skin: '#e0ab82', dark: '#c78c62', body: '#1b1b20', sleeve: '#f1ece0', pants: '#26262e', shoe: '#5a2d1e' },
  dez: { skin: '#8d5c3d', dark: '#734629', body: '#2f8f4e', sleeve: '#2f8f4e', pants: '#30343f', shoe: '#e2483a' },
  gus: { skin: '#f2cfb0', dark: '#dcae8a', body: '#6d3fa3', sleeve: '#6d3fa3', pants: '#5a3189', shoe: '#2a2030' },
  chuy: { skin: '#cc9566', dark: '#b07a4c', body: '#35a24c', sleeve: '#35a24c', pants: '#3c4a78', shoe: '#e9e4d8' },
};
const MO = { A: [0, 58], B: [15, 60], C: [32, 58], D: [52, 62], E: [34, 42], F: [24, 28], G: [14, 54], H: [34, 54], X: [0, 58] };
function mouth(c, x, y, p, who) {
  mark(c, who, x, y); let [h, w] = MO[p.mouth] || MO.X; const talk = p.mouth !== 'X'; if (!talk && p.gape) { h = 50 * p.gape; w = 46; }
  if (h < 5) { const k = p.smile * 13; c.beginPath(); c.moveTo(x - w * .5, y - k); c.quadraticCurveTo(x, y + k * 1.3, x + w * .5, y - k); c.strokeStyle = '#3a1520'; c.lineWidth = 8; c.lineCap = 'round'; c.stroke(); return; }
  cut(c, '#5b1420', J(x, y, w * .56, h * .56, h, 14, .03), { sh: 0, ew: 2 }); if (h > 12) cut(c, '#fffdf4', box(x - w * .36, y - h * .46, w * .72, min(12, h * .32)), { sh: 0, ew: 0 }); if (h > 30) cut(c, '#e0646c', J(x, y + h * .3, w * .3, h * .16, 3, 10), { sh: 0, ew: 0 });
}
function eyes(c, S, p, k, y = -10, o = {}) {
  for (const d of [-1, 1]) {
    const x = d * 43 + k, R = 35 * (p.eye || 1); cut(c, '#fffdf6', J(x, y, R, R * 1.04, d + 5, 18, .015), { sh: 3 }); c.fillStyle = '#1a1218'; c.beginPath(); c.arc(x + p.lx * R * .52, y + p.ly * R * .5, 12.5 * (p.pupil || 1), 0, PI * 2); c.fill();
    const lid = max(p.lid, p.blink), t = y - R - 4 + lid * (R * 2 + 6); if (lid > .06) { c.save(); c.beginPath(); c.arc(x, y, R + 2.5, 0, PI * 2); c.clip(); cut(c, S.dark, pg([x - R - 8, y - R - 12], [x + R + 8, y - R - 12], [x + R + 8, t - p.brow * d * 9], [x - R - 8, t + p.brow * d * 9]), { sh: 3 }); c.restore(); }
    if (o.brow !== 0) G(c, x, y - R - 12 - (p.raise || 0) * 16 - (d > 0 ? 1 : -1) * (p.skew || 0) * 9, -d * (p.brow || 0) * .4, 1, 1, () => cut(c, o.browCol || '#2a1a18', box(-28, -6, 56, 13, 3), { sh: 2, ew: 1.2 }));
  }
}
const nose = (c, S, k, y = 24) => cut(c, S.dark, pg([k * 1.4 - 5, y - 22], [k * 1.4 + (k < 0 ? -21 : 21), y + 9], [k * 1.4 - (k < 0 ? -9 : 9), y + 10]), { sh: 2, ew: 1.4 });
const PH = {
  bcuz(c, S, p, k) {
    cut(c, S.skin, J(-122 - k * .3, 12, 22, 30, 2)); cut(c, S.skin, J(122 - k * .3, 12, 22, 30, 3)); cut(c, S.skin, J(0, 0, 126, 128, 4));
    for (const d of [-1, 1]) for (const [i, col] of [[0, '#c69c7a'], [1, '#8a6a55'], [2, '#4b3a34']]) cut(c, col, pg([d * (124 - i * 2), -2 - i * 15], [d * 96, -6 - i * 15], [d * 98, -26 - i * 15], [d * (118 - i * 5), -24 - i * 15]), { sh: 0, ew: 0 });
    cut(c, '#2a1c1a', c => { const o = k; c.moveTo(o - 58, 40); c.lineTo(o - 26, 32); c.lineTo(o + 26, 32); c.lineTo(o + 58, 40); c.lineTo(o + 54, 92); c.lineTo(o + 26, 126); c.lineTo(o - 26, 126); c.lineTo(o - 54, 92); c.closePath(); }, { sh: 3 }); cut(c, S.skin, J(k, 66, 38, 22 + (MO[p.mouth]?.[0] || 0) * .16, 6, 16), { sh: 0, ew: 0 });
    mouth(c, k, 66, p, 'bcuz'); eyes(c, S, p, k); nose(c, S, k, 18);
    G(c, 0, -52, p.hat || 0, 1, 1, () => { const d = k < -4 ? -1 : 1; cut(c, '#141418', c => { c.moveTo(-122, 8); c.lineTo(-116, -44); c.lineTo(-78, -88); c.lineTo(0, -102); c.lineTo(78, -88); c.lineTo(116, -44); c.lineTo(122, 8); c.closePath(); }, { edge: 'rgba(255,255,255,.4)' }); cut(c, '#222228', pg([-112 + (d > 0 ? 40 : -48), 0], [112 + (d > 0 ? 48 : -40), 0], [106 + (d > 0 ? 62 : -36), 22], [-106 + (d > 0 ? 36 : -62), 22]), { edge: 'rgba(255,255,255,.4)' }); word(c, 'LA', k * .8, -42, 58, '#f4f0e6', { font: 'Bangers' }); });
  },
  vince(c, S, p, k) {
    for (const d of [-1, 1]) cut(c, S.skin, J(d * 120 - k * .3, 12, 20, 28, 2 + d)); cut(c, S.skin, J(0, 6, 120, 126, 7));
    for (const d of [-1, 1]) cut(c, '#141216', pg([d * 122, -40], [d * 92, -52], [d * 100, 6], [d * 118, 22]), { sh: 2 });
    mouth(c, k, 78, p, 'vince'); eyes(c, S, p, k, -6, { browCol: '#141216' }); cut(c, '#141216', pg([k - 46, 54], [k - 6, 44], [k, 48], [k + 6, 44], [k + 46, 54], [k + 4, 54], [k, 56], [k - 4, 54]), { sh: 1, ew: 1 }); nose(c, S, k, 26);
    cut(c, '#141216', c => { c.moveTo(-120, -36); c.quadraticCurveTo(-150, -150, -92, -232); c.quadraticCurveTo(-20, -304, 90, -276); c.quadraticCurveTo(160, -246, 124, -186); c.quadraticCurveTo(100, -160, 104, -136); c.quadraticCurveTo(128, -110, 120, -36); c.quadraticCurveTo(100, -84, 60, -88); c.quadraticCurveTo(-40, -100, -84, -84); c.quadraticCurveTo(-110, -66, -120, -36); c.closePath(); }, { edge: 'rgba(255,255,255,.45)' });
    for (const i of [0, 1, 2, 3]) { c.beginPath(); c.moveTo(-92 + i * 32, -98 - i * 2); c.bezierCurveTo(-112 + i * 32, -170, -60 + i * 26, -250 + i * 8, 92 - i * 10, -254 + i * 17); c.strokeStyle = '#5a5670'; c.lineWidth = 6; c.lineCap = 'round'; c.stroke(); }
  },
  dez(c, S, p, k) {
    for (const d of [-1, 1]) cut(c, S.skin, J(d * 122 - k * .3, 14, 21, 28, 5 + d)); cut(c, S.skin, J(0, 4, 124, 126, 9)); cut(c, '#17110f', pg([k - 30, 104], [k + 30, 104], [k + 18, 132], [k - 18, 132]), { sh: 2 });
    mouth(c, k, 74, p, 'dez'); eyes(c, S, p, k, -6, { browCol: '#17110f' }); nose(c, S, k, 28);
    cut(c, '#17110f', pg([-122, -34], [-128, -214], [-60, -222], [10, -216], [128, -224], [122, -34], [92, -58], [0, -66], [-92, -58]), { edge: 'rgba(255,255,255,.4)' });
  },
  gus(c, S, p, k) {
    for (const d of [-1, 1]) cut(c, S.skin, J(d * 124 - k * .3, 16, 26, 36, 8 + d)); cut(c, S.skin, J(0, 0, 124, 130, 11));
    for (const i of [-1, 0, 1]) { c.beginPath(); c.moveTo(i * 12, -122); c.quadraticCurveTo(i * 20 + 6, -160, i * 34 + 10, -172 + abs(i) * 14); c.strokeStyle = '#cfcad6'; c.lineWidth = 6; c.lineCap = 'round'; c.stroke(); }
    for (const y of [-92, -74]) { c.beginPath(); c.moveTo(-46 + k, y); c.quadraticCurveTo(k, y - 9, 46 + k, y); c.strokeStyle = S.dark; c.lineWidth = 5; c.stroke(); }
    mouth(c, k, 86, p, 'gus'); eyes(c, S, { ...p, lid: max(p.lid, .4) }, k, -8, { browCol: '#f4f1ee' }); cut(c, '#f6f3ee', pg([k - 74, 72], [k - 40, 40], [k, 46], [k + 40, 40], [k + 74, 72], [k + 30, 70], [k, 60], [k - 30, 70]), { sh: 3 }); nose(c, S, k, 30);
  },
  chuy(c, S, p, k) {
    for (let i = 0; i < 24; i++) { const a = -PI * 1.0 + i / 23 * PI * 1, R = 128; } for (let i = 0; i < 26; i++) { const row = i % 2, side = i < 13 ? -1 : 1, q = i % 13; cut(c, row ? '#1c1518' : '#2a2024', J(side * (104 + row * 34 + hash(i) * 10), -70 + q * 21, 32, 27, i, 12, .04), { sh: 2, ew: 1.6, edge: 'rgba(255,255,255,.3)' }); }
    cut(c, S.skin, J(0, 4, 120, 126, 13)); mouth(c, k, 76, p, 'chuy'); eyes(c, S, p, k, -4, { browCol: '#1c1518' }); cut(c, '#1c1518', pg([k - 17, 52], [k, 46], [k + 17, 52], [k, 55]), { sh: 1, ew: .8 }); nose(c, S, k, 24);
    for (let i = 0; i < 9; i++) { const a = -PI * .98 + i / 8 * PI * .96; cut(c, i % 2 ? '#1c1518' : '#2a2024', J(cos(a) * 104, sin(a) * 92 - 26, 40, 34, i + 40, 12, .04), { sh: 2, ew: 1.6, edge: 'rgba(255,255,255,.3)' }); }
  },
};
const chain = (c, r) => { c.beginPath(); c.arc(0, -252, r, .35, PI - .35); c.strokeStyle = '#f0bd37'; c.lineWidth = 9; c.stroke(); c.strokeStyle = '#b8862b'; c.setLineDash([4, 7]); c.lineWidth = 9; c.stroke(); c.setLineDash([]); };
function body(c, who, S) {
  const T = (col, w1, w2) => cut(c, col, pg([-w1, -262], [w1, -262], [w2, -62], [-w2, -60]));
  if (who === 'bcuz') { T('#2f6fd0', 58, 74); word(c, 'BCUZ', 0, -176, 44, '#fff', { font: 'Bangers' }); for (const d of [-1, 1]) cut(c, S.body, pg([d * 84, -258], [d * 40, -266], [d * 54, -160], [d * 50, -56], [d * 96, -58])); }
  if (who === 'vince') { T('#f1ece0', 78, 86); for (const d of [-1, 1]) cut(c, S.body, pg([d * 70, -262], [d * 34, -262], [d * 4, -170], [d * 4, -58], [d * 86, -60])); chain(c, 46); }
  if (who === 'dez') { T(S.body, 84, 94); cut(c, '#f3efe4', pg([-22, -262], [22, -262], [0, -214]), { sh: 1 }); c.beginPath(); c.moveTo(0, -214); c.lineTo(0, -62); c.strokeStyle = '#1d6b37'; c.lineWidth = 5; c.stroke(); cut(c, '#e9e4d8', box(28, -180, 40, 34, 2), { sh: 2 }); cut(c, '#e2483a', box(38, -202, 9, 34), { sh: 1, ew: 1 }); }
  if (who === 'gus') { T(S.body, 78, 92); cut(c, '#f3efe4', pg([-24, -262], [24, -262], [0, -180]), { sh: 1 }); cut(c, '#e0a92e', pg([-7, -250], [7, -250], [10, -196], [0, -184], [-10, -196]), { sh: 1, ew: 1 }); for (const d of [-1, 1]) cut(c, '#5a3189', pg([d * 24, -264], [d * 50, -258], [d * 6, -160]), { sh: 2 }); }
  if (who === 'chuy') { T(S.body, 80, 90); cut(c, '#f3efe4', pg([-28, -262], [28, -262], [0, -226]), { sh: 1 }); for (const y of [-190, -180]) cut(c, '#f3efe4', box(-84, y, 168, 5), { sh: 0, ew: 0 }); for (const d of [-1, 1]) cut(c, '#f3efe4', box(d * 70 - 6, -250, 12, 186), { sh: 0, ew: 0 }); }
}
export const PAPER_HEAD = -372;
export function paperChar(c, who, p) {
  const S = SPEC[who], k = p.turn * 24; c.save(); c.translate(p.x + (p.shake || 0), p.y - (p.jump || 0)); c.scale(p.s, p.s * (p.flat ?? 1)); c.rotate(p.rot || 0);
  if (!p.seated) for (const d of [-1, 1]) { const st = p.moving ? (sin(p.walk * PI * 2) * d > 0 ? 14 : 0) : 0; cut(c, S.pants, box(d * 36 - 24, -78 - st, 48, 70, 2)); cut(c, S.shoe, pg([d * 36 - 30, -16 - st], [d * 36 + 30, -16 - st], [d * 40 + 38, 2 - st], [d * 40 - 38, 2 - st])); }
  const A = d => { const a = d < 0 ? p.aL : p.aR; G(c, d * 74, -236, -d * a * PI / 180, 1, 1, () => { const pr = d < 0 ? p.propL : p.propR; if (pr) pr(c, 0, 128, d); cut(c, S.skin, J(0, 122, 25, 25, 3 + d, 14)); cut(c, S.skin, J(-d * 20, 112, 11, 14, 5, 10), { sh: 1 }); cut(c, S.sleeve, pg([-22, -16], [22, -16], [25, 104], [-25, 104])); brad(c, 0, 0); }); };
  if (p.seated) { c.save(); cut(c, '#8b2f2a', box(-168, -350, 336, 290, 8)); for (const d of [-1, 1]) cut(c, '#a63a33', box(d * 160 - 26, -190, 52, 110, 3)); cut(c, '#c9ced6', box(-24, -64, 48, 60)); cut(c, '#c9ced6', J(0, -6, 92, 18, 2)); if (p.cape) { cut(c, '#f7f3ea', pg([-64, -262], [64, -262], [142, -62], [70, -48], [0, -58], [-70, -48], [-142, -62])); for (const i of [-1, 0, 1]) cut(c, '#4b8fd6', pg([i * 36 - 8, -262], [i * 36 + 8, -262], [i * 86 + 14, -56], [i * 86 - 14, -56]), { sh: 0, ew: 0 }); } else { body(c, who, S); A(-1); A(1); } c.restore(); }
  else { const back = p.armBack; if (back) { A(-1); A(1); } body(c, who, S); if (!back) { A(-1); A(1); } }
  G(c, 0, -262, p.tilt || 0, 1, 1, () => { cut(c, S.dark, box(-24, -16, 48, 26), { sh: 0 }); c.translate(0, -110 + (p.hy || 0)); PH[who](c, S, p, k); if (p.tears) for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { const q = (p.t * 1.6 + i / 3 + (d > 0 ? .15 : 0)) % 1; cut(c, '#5fb7ee', J(d * (60 + q * 46) + k, 14 + q * 110 - sin(q * PI) * 26, 11, 16, i, 9), { sh: 2, ew: 1.5 }); } });
  c.restore();
}
export function paperPigeon(c, x, y, s, p = {}) { // always judging
  const f = p.flip ? -1 : 1; G(c, x, y, p.rot || 0, s * f, s * (p.flat ?? 1), () => {
    for (const d of [-14, 16]) cut(c, '#e58a4a', box(d - 4, -34, 8, 34), { sh: 1, ew: 1 }); if (p.case) { cut(c, '#8a5a34', box(66, -58, 92, 62, 3)); cut(c, '#e0a92e', box(66, -34, 92, 8), { sh: 0, ew: 0 }); cut(c, '#5c3a20', box(96, -74, 32, 16), { sh: 1 }); cut(c, '#e2483a', pg([84, -60], [100, -90], [118, -60]), { sh: 1 }); }
    cut(c, '#6f7681', pg([-60, -58], [-128, -46], [-116, -84], [-52, -92])); cut(c, '#8d949f', J(0, -78, 72, 52, 4)); G(c, -8, -86, p.flap ? sin(p.t * 40) * .9 : 0, 1, 1, () => cut(c, '#747b87', pg([22, -20], [-74, -2], [-58, 26], [10, 26])));
    G(c, 46, -128, p.tilt || 0, 1, 1, () => { cut(c, '#4f8f7c', pg([-34, 6], [30, 6], [36, 40], [-46, 40]), { sh: 1 }); cut(c, '#8d949f', J(0, -20, 40, 40, 6)); cut(c, '#e0a92e', pg([32, -28], [68, -12], [32, -4]), { sh: 2 }); cut(c, '#fffdf6', J(10, -28, 17, 17, 2, 14), { sh: 1 }); c.fillStyle = '#1a1218'; c.beginPath(); c.arc(15 + (p.lx || 0) * 5, -26, 6, 0, PI * 2); c.fill(); cut(c, '#747b87', pg([-10, -50], [32, -50], [31, -29 + (p.lid ? 3 : 0)], [-9, -33]), { sh: 1, ew: 1 }); });
  });
}
