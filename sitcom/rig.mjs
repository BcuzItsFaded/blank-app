// Character rigs. Every character is a pure function of a pose object, so designs never drift between shots.
// Local space: feet at (0,0), y goes up as negative.
export const INK = '#1f1426';
const LW = 7;
const { sin, cos, PI, max, min, abs, hypot, atan2, sqrt } = Math;
const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a = 0, b = 1) => max(a, min(b, v));

// ---------- drawing primitives ----------
export function shape(c, fill, fn, lw = LW) {
  c.beginPath(); fn(c);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (lw) { c.strokeStyle = INK; c.lineWidth = lw; c.lineJoin = c.lineCap = 'round'; c.stroke(); }
}
export const ell = (x, y, rx, ry, r = 0) => c => { c.moveTo(x + rx * cos(r), y + rx * sin(r)); c.ellipse(x, y, max(rx, .1), max(ry, .1), r, 0, PI * 2); };
export const poly = (...p) => c => { p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); };
export const rr = (x, y, w, h, r) => c => c.roundRect(x, y, w, h, r);
export const blob = (...p) => c => { // closed smooth curve through points
  const n = p.length; c.moveTo(p[0][0], p[0][1]);
  for (let i = 0; i < n; i++) {
    const a = p[(i + n - 1) % n], b = p[i], d = p[(i + 1) % n], e = p[(i + 2) % n], k = 1 / 6;
    c.bezierCurveTo(b[0] + (d[0] - a[0]) * k, b[1] + (d[1] - a[1]) * k, d[0] - (e[0] - b[0]) * k, d[1] - (e[1] - b[1]) * k, d[0], d[1]);
  }
  c.closePath();
};
const line = (c, col, w, fn) => { c.beginPath(); fn(c); c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(); };
const group = (c, x, y, r, sx, sy, fn) => { c.save(); c.translate(x, y); c.rotate(r); c.scale(sx, sy); fn(); c.restore(); };
// several strokes sharing one outline
const union = (c, col, parts) => {
  for (const [w, fn] of parts) line(c, INK, w + LW * 2 - 2, fn);
  for (const [w, fn] of parts) line(c, col, w, fn);
};

// ---------- hands & arms ----------
const HANDS = {
  open: [[-.62, 1], [-.2, 1.12], [.22, 1.06]], flat: [[-.16, 1.1], [0, 1.15], [.16, 1.1]],
  point: [[0, 1.45], [.5, .45], [.8, .4]], fist: [[-.4, .45], [0, .5], [.4, .45]], relax: [[-.2, .85], [.08, .9], [.35, .8]],
};
function hand(c, x, y, rot, s, col, kind, flip) {
  const R = 15 * s, f = HANDS[kind] || HANDS.relax;
  const thumbA = kind === 'thumb' ? -PI / 2 : kind === 'fist' ? -.9 : -1.15, thumbL = kind === 'thumb' ? 1.5 : 1.05;
  group(c, x, y, rot, 1, flip, () => {
    const fing = kind === 'thumb' ? HANDS.fist : f;
    const parts = fing.map(([a, l]) => [11 * s, c => { c.moveTo(cos(a) * R * .5, sin(a) * R * .5); c.lineTo(cos(a) * R * l * 1.75, sin(a) * R * l * 1.75); }]);
    parts.push([11 * s, c => { c.moveTo(0, 0); c.lineTo(cos(thumbA) * R * thumbL * 1.4, sin(thumbA) * R * thumbL * 1.4); }]);
    parts.push([R * 1.9, c => { c.moveTo(0, 0); c.lineTo(.1, 0); }]);
    union(c, col, parts);
  });
}
// two-bone arm from shoulder S to hand target; bend is the elbow side
function arm(c, sx, sy, a, spec, side) {
  const L = spec.arm, w = spec.armW; let hx = sx + a.x, hy = sy + a.y;
  let d = hypot(a.x, a.y); const m = L * 2 * .99; if (d > m) { hx = sx + a.x * m / d; hy = sy + a.y * m / d; d = m; }
  const h = sqrt(max(0, L * L - d * d / 4)), nx = -(hy - sy) / d, ny = (hx - sx) / d;
  const b = side * (a.bend || 1) * clamp(-a.y / 50, -1, 1), ex = (sx + hx) / 2 + nx * h * b * 1.25, ey = (sy + hy) / 2 + ny * h * b * 1.25;
  // sleeve is the first 78% of the same curve (de Casteljau split), so the joint never breaks
  const T = .78, qx = lerp(sx, ex, T), qy = lerp(sy, ey, T), mx = lerp(qx, lerp(ex, hx, T), T), my = lerp(qy, lerp(ey, hy, T), T);
  union(c, spec.skin, [[w * .68, c => { c.moveTo(sx, sy); c.quadraticCurveTo(ex, ey, hx, hy); }]]);
  union(c, spec.sleeve, [[w, c => { c.moveTo(sx, sy); c.quadraticCurveTo(qx, qy, mx, my); }]]);
  const r = a.rot ?? atan2(hy - ey, hx - ex);
  if (a.prop) prop(c, a.prop, hx, hy, r, side);
  hand(c, hx, hy, r, spec.hand, spec.skin, a.h, side * (a.flip || 1));
}
export function prop(c, k, x, y, r = 0, side = 1) {
  group(c, x, y, r, 1, 1, () => {
    if (k === 'clippers') {
      shape(c, '#3d4a5c', rr(-26, -15, 78, 30, 12)); shape(c, '#c9d3dc', rr(48, -17, 16, 34, 3)); shape(c, '#e4572e', ell(12, 0, 6, 6), 4);
    } else if (k === 'mirror') {
      line(c, INK, 24, c => { c.moveTo(0, 20); c.lineTo(0, -40); }); line(c, '#b5452c', 12, c => { c.moveTo(0, 20); c.lineTo(0, -40); });
      shape(c, '#b5452c', ell(0, -84, 50, 58)); shape(c, '#bfe6ea', ell(0, -84, 36, 44), 5);
    } else if (k === 'halfstache') { group(c, 0, -14, -.3, .75, .75, () => stacheHalf(c, 1)); }
    else if (k === 'magnifier') {
      line(c, INK, 24, c => { c.moveTo(-6, 10); c.lineTo(0, -44); }); line(c, '#d8a23a', 12, c => { c.moveTo(-6, 10); c.lineTo(0, -44); });
      shape(c, 'rgba(200,238,245,.55)', ell(4, -84, 42, 42), 10); line(c, '#fff', 6, c => { c.arc(4, -84, 28, PI * 1.05, PI * 1.4); });
    } else if (k === 'trophy') trophy(c, 0, -6, .8);
    else if (k === 'comb') { shape(c, '#e4572e', rr(-10, -7, 86, 14, 4), 5); }
  });
}
export function trophy(c, x, y, s) {
  group(c, x, y, 0, s, s, () => {
    line(c, INK, 20, c => { c.ellipse(0, -118, 66, 36, 0, 0, PI * 2); }); line(c, '#f2b632', 8, c => { c.ellipse(0, -118, 66, 36, 0, 0, PI * 2); });
    shape(c, '#f2b632', c => { c.moveTo(-48, -160); c.lineTo(48, -160); c.quadraticCurveTo(46, -80, 0, -70); c.quadraticCurveTo(-46, -80, -48, -160); c.closePath(); });
    shape(c, '#f2b632', rr(-9, -74, 18, 36, 2)); shape(c, '#6b3a2a', rr(-46, -40, 92, 40, 5));
    group(c, -34, -122, 0, .62, .62, () => stacheHalf(c, 1));
  });
}

// ---------- faces ----------
const MOUTH = { // open height, width, teeth, tongue, round
  A: [0, .82, 0, 0], B: [.2, .95, 1, 0], C: [.52, 1, .5, .4], D: [1, 1.08, .6, .8], E: [.55, .72, .3, .3], F: [.32, .42, 0, 0], G: [.22, .85, 1, 0], H: [.5, .88, .4, 1], X: [0, .9, 0, 0],
};
function mouth(c, x, y, w, p, o = {}) {
  let [h, ww, teeth, tongue] = MOUTH[p.mouth] || MOUTH.X; const sm = p.smile, talking = p.mouth !== 'X';
  if (talking && h) h *= .75 + .45 * (p.loud ?? .7);
  if (!talking && p.gape) { h = p.gape; ww = lerp(.8, .62, p.gape); teeth = .2; tongue = .7; }
  const W = w * ww * .5, H = h * w * .62, k = sm * w * .2;
  if (H < 3) {
    line(c, INK, 7, c => { c.moveTo(x - W, y - k * .6); c.quadraticCurveTo(x, y + k * 1.5, x + W, y - k * .6); });
    if (abs(sm) > .3) { line(c, INK, 5, c => { c.moveTo(x - W - 5, y - k * .6 - 6); c.lineTo(x - W + 2, y - k * .6 + 5); }); line(c, INK, 5, c => { c.moveTo(x + W + 5, y - k * .6 - 6); c.lineTo(x + W - 2, y - k * .6 + 5); }); }
    return;
  }
  const path = c => { const t = y - H * .32, b = y + H * .68; c.moveTo(x - W, t - k * .5); c.quadraticCurveTo(x, t + k * .8 - H * .12, x + W, t - k * .5); c.bezierCurveTo(x + W * 1.02, b + k * .5, x + W * .5, b + H * .16 + k * .3, x, b + H * .16 + k * .3); c.bezierCurveTo(x - W * .5, b + H * .16 + k * .3, x - W * 1.02, b + k * .5, x - W, t - k * .5); c.closePath(); };
  c.save(); c.beginPath(); path(c); c.fillStyle = '#5c1428'; c.fill(); c.clip();
  if (tongue) { c.fillStyle = '#ea6a72'; c.beginPath(); c.ellipse(x, y + H * (.82 - .25 * tongue), W * .68, H * .42, 0, 0, PI * 2); c.fill(); }
  if (teeth) { c.fillStyle = '#fffdf2'; const th = p.grit ? H * 2 : max(9, H * .26 * (teeth > .9 ? 2.4 : 1)); c.fillRect(x - W, y - H * .32 - abs(k) * .5 - 6, W * 2, th + 6 + abs(k) * .4); }
  c.restore(); if (o.lips) line(c, o.lips, 15, path); shape(c, null, path, o.lips ? 5 : 6);
}
// one eye: white, pupil following the look direction, lids that carry most of the acting
function eye(c, x, y, rx, ry, p, skin, side, o = {}) {
  const s = p.eye; rx *= lerp(1, s, .5); ry *= s; const lid = clamp(max(p.lid, p.blink)), low = clamp(p.low * (1 - p.blink));
  if (lid > .93) {
    line(c, INK, 7, c => { const k = p.squeeze ? -9 : 9; c.moveTo(x - rx, y + 4); c.quadraticCurveTo(x, y + 4 + k * 1.6, x + rx, y + 4); });
    if (o.lash) for (const i of [-.7, 0, .7]) line(c, INK, 5, c => { c.moveTo(x + rx * i, y + 10); c.lineTo(x + rx * i * 1.25, y + 20); });
    return;
  }
  shape(c, '#fffdf5', ell(x, y, rx, ry), 0);
  c.save(); c.beginPath(); ell(x, y, rx, ry)(c); c.clip();
  const pr = (o.pupil || 9) * p.pupil, px = x + p.lx * (rx - pr * .75), py = y + p.ly * (ry - pr * .75);
  c.fillStyle = INK; c.beginPath(); c.arc(px, py, pr, 0, PI * 2); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(px + pr * .35, py - pr * .35, pr * .3, 0, PI * 2); c.fill();
  if (lid > .02) { const t = y - ry + lid * ry * 2, a = p.brow * -.28 * side; c.beginPath(); c.moveTo(x - rx - 9, t - a * rx); c.lineTo(x + rx + 9, t + a * rx); c.lineTo(x + rx + 9, y - ry - 30); c.lineTo(x - rx - 9, y - ry - 30); c.closePath(); c.fillStyle = o.lidCol || skin; c.fill(); c.strokeStyle = INK; c.lineWidth = 6; c.stroke(); }
  if (low > .02) { const t = y + ry - low * ry * 2; c.beginPath(); c.moveTo(x - rx - 9, t + 6); c.quadraticCurveTo(x, t - 8, x + rx + 9, t + 6); c.lineTo(x + rx + 9, y + ry + 30); c.lineTo(x - rx - 9, y + ry + 30); c.closePath(); c.fillStyle = skin; c.fill(); c.strokeStyle = INK; c.lineWidth = 5; c.stroke(); }
  c.restore(); shape(c, null, ell(x, y, rx, ry), 6);
  if (o.lash) for (const i of [0, 1]) line(c, INK, 6, c => { const a = -.45 - i * .45; c.moveTo(x + side * rx * cos(a), y + ry * sin(a)); c.lineTo(x + side * rx * 1.36 * cos(a), y + ry * 1.36 * sin(a)); });
}
function brow(c, x, y, w, th, p, side, col) { // brow>0 = angry (inner end down), <0 = worried
  const a = -p.brow * .5 * side, r = p.raise * 22 + (side > 0 ? p.skew : -p.skew) * 13;
  group(c, x, y - r, a, 1, 1, () => { line(c, INK, th + 10, c => { c.moveTo(-w, 4); c.quadraticCurveTo(0, -7, w, 4); }); line(c, col, th, c => { c.moveTo(-w, 4); c.quadraticCurveTo(0, -7, w, 4); }); });
}
export function stacheHalf(c, d, col = '#4a3a3f') { // Gus's mustache, one side, root at origin
  shape(c, col, c => { c.moveTo(-3 * d, -20); c.bezierCurveTo(34 * d, -36, 78 * d, -14, 96 * d, 6); c.bezierCurveTo(108 * d, 18, 122 * d, 4, 114 * d, -12); c.bezierCurveTo(140 * d, 2, 128 * d, 42, 92 * d, 40); c.bezierCurveTo(56 * d, 40, 20 * d, 34, -3 * d, 14); c.closePath(); });
  line(c, '#6d5a5f', 5, c => { c.moveTo(18 * d, -8); c.quadraticCurveTo(56 * d, -8, 84 * d, 18); }); line(c, '#6d5a5f', 5, c => { c.moveTo(16 * d, 8); c.quadraticCurveTo(42 * d, 12, 60 * d, 24); });
}
export function curl(c, s = 1) { // the judge's mustache
  for (const d of [-1, 1]) { const f = c => { c.moveTo(0, 0); c.bezierCurveTo(26 * d * s, -14 * s, 48 * d * s, 14 * s, 74 * d * s, -2 * s); c.bezierCurveTo(92 * d * s, -16 * s, 76 * d * s, -36 * s, 64 * d * s, -22 * s); }; line(c, INK, 23 * s, f); }
  for (const d of [-1, 1]) { const f = c => { c.moveTo(0, 0); c.bezierCurveTo(26 * d * s, -14 * s, 48 * d * s, 14 * s, 74 * d * s, -2 * s); c.bezierCurveTo(92 * d * s, -16 * s, 76 * d * s, -36 * s, 64 * d * s, -22 * s); }; line(c, '#c8552b', 11 * s, f); }
}
export function shoebrush(c) { // worn as a mustache
  shape(c, '#e9d9a8', rr(-84, 4, 168, 30, 4)); for (let i = -72; i <= 72; i += 16) line(c, INK, 3, c => { c.moveTo(i, 14); c.lineTo(i, 32); });
  shape(c, '#a5602f', rr(-94, -24, 188, 32, 14)); line(c, '#c98149', 5, c => { c.moveTo(-74, -13); c.lineTo(40, -13); });
}
export function banana(c) { shape(c, '#f7d038', c => { c.moveTo(-96, -22); c.quadraticCurveTo(0, 44, 96, -22); c.quadraticCurveTo(108, -14, 98, -2); c.quadraticCurveTo(0, 84, -98, -2); c.quadraticCurveTo(-108, -14, -96, -22); c.closePath(); }); shape(c, '#5c4326', rr(90, -34, 16, 22, 4), 5); }
export function duster(c) { for (let i = 9; i >= 0; i--) { const a = i - 4.5; shape(c, i % 2 ? '#f27fb2' : '#ff9ecb', ell(a * 17, 8 + abs(a) * 3, 17, 28, a * .14), 5); } shape(c, '#8a5a34', rr(-13, -20, 26, 20, 5), 5); }

// ---------- legs ----------
function legs(c, S, p, hipY, spread) {
  const ph = p.walk * PI * 2, on = p.moving || 0;
  for (const d of [-1, 1]) {
    const s = sin(ph + (d > 0 ? PI : 0)), l = max(0, cos(ph + (d > 0 ? PI : 0)));
    const fx = d * spread + s * 44 * on, fy = -l * 26 * on - 8, dir = abs(p.turn) > .15 ? Math.sign(p.turn) : d;
    union(c, S.pants, [[S.legW, c => { c.moveTo(d * spread * .8, hipY); c.quadraticCurveTo(d * spread * 1.05, hipY * .5, fx, fy - 8); }]]);
    shape(c, S.shoe, c => { c.moveTo(fx - 20 * dir, fy + 8); c.lineTo(fx - 18 * dir, fy - 14); c.quadraticCurveTo(fx + 8 * dir, fy - 24, fx + 24 * dir, fy - 10); c.quadraticCurveTo(fx + 50 * dir, fy - 6, fx + 44 * dir, fy + 8); c.closePath(); });
  }
}

// ---------- the cast ----------
export const CAST = {
  gus: { h: 560, head: -430, skin: '#eaa47c', sleeve: '#b23a3a', pants: '#3b3a5a', shoe: '#5b3320', legW: 34, arm: 105, armW: 42, hand: 1.35, sh: [122, -318] },
  dot: { h: 700, head: -548, skin: '#a8673f', sleeve: '#fff3dc', pants: '#2f6f73', shoe: '#e8543f', legW: 25, arm: 118, armW: 25, hand: 1.08, sh: [47, -428] },
  wendell: { h: 480, head: -350, skin: '#f8d3ae', sleeve: '#7cc9a5', pants: '#7a5a3c', shoe: '#f4f0e4', legW: 20, arm: 88, armW: 24, hand: 1.05, sh: [48, -232] },
  plunk: { h: 420, head: -244, skin: '#f0b99a', sleeve: '#ef7fa0', pants: '#e9d6c3', shoe: '#7b4fa0', legW: 20, arm: 66, armW: 28, hand: .95, sh: [70, -160] },
  judge: { h: 800, head: -622, skin: '#dba488', sleeve: '#5a4294', pants: '#33285c', shoe: '#1f1a33', legW: 26, arm: 140, armW: 30, hand: 1.12, sh: [60, -478] },
};
const HEADS = {
  gus(c, p) {
    const t = p.turn, k = t * 26, S = lerpHex(CAST.gus.skin, '#e2402f', p.red || 0);
    for (const d of [-1, 1]) { shape(c, S, ell(d * 104 - k * .5, 6, 22, 32)); line(c, INK, 4, c => { c.arc(d * 106 - k * .5, 6, 10, d > 0 ? -1.4 : 1.7, d > 0 ? 1.4 : 4.5); }); }
    shape(c, S, blob([0, -124], [70, -104], [96, -40], [112, 40], [84, 98], [0, 116], [-84, 98], [-112, 40], [-96, -40], [-70, -104]));
    for (const d of [-1, 1]) shape(c, '#8a8088', c => { const x = d * 98 - k * .3; c.moveTo(x, -34); c.quadraticCurveTo(x + d * 22, -26, x + d * 14, 0); c.lineTo(x - d * 4, 2); c.closePath(); }, 5);
    line(c, '#fff', 8, c => { c.arc(-8 + k * .4, -56, 50, PI * 1.18, PI * 1.42); }); // bald shine
    for (const d of [-1, 1]) eye(c, d * 31 + k, -26, 27, 30, p, S, d, { pupil: 10 });
    for (const d of [-1, 1]) brow(c, d * 38 + k, -74, 26, 13, p, d, '#4a3a3f');
    mouth(c, k * 1.1, 72, 86, p);
    group(c, k * 1.35, 38 + (p.stacheDy || 0), sin(p.stacheWob || 0) * .1, 1, 1, () => {
      const m = p.stache; if (m === 'full' || m === 'half') { stacheHalf(c, -1); if (m === 'full') stacheHalf(c, 1); }
      if (m === 'half') for (let i = 0; i < 6; i++) line(c, '#8a6a5a', 4, c => { c.moveTo(18 + i * 11, -4 + (i % 2) * 11); c.lineTo(20 + i * 11, 3 + (i % 2) * 11); });
      group(c, 0, 0, p.brushRot || 0, 1, 1, () => { if (m === 'brush') shoebrush(c); if (m === 'banana') banana(c); if (m === 'duster') duster(c); });
    });
    shape(c, lerpHex('#de8a64', '#c22a22', p.red || 0), ell(k * 1.6, 8, 35, 28));
    line(c, '#f7c3a4', 6, c => { c.arc(k * 1.6 - 6, 4, 19, PI * 1.1, PI * 1.5); });
  },
  dot(c, p) {
    const t = p.turn, k = t * 20, S = CAST.dot.skin, H = '#7d2456';
    // hair: one big cloud, built from a scalloped ring
    shape(c, H, c => { const n = 13; for (let i = 0; i < n; i++) { const a = -PI * 1.32 + i * (PI * 1.64) / (n - 1), R = 122, x = cos(a) * R * 1.08 - k * .5, y = sin(a) * R - 42; if (!i) c.moveTo(x, y); const b = a + (PI * 1.64) / (n - 1) / 2; if (i < n - 1) { const nx = cos(a + (PI * 1.64) / (n - 1)) * R * 1.08 - k * .5, ny = sin(a + (PI * 1.64) / (n - 1)) * R - 42; c.quadraticCurveTo(cos(b) * R * 1.5 - k * .5, sin(b) * R * 1.42 - 42, nx, ny); } } c.closePath(); });
    for (const d of [-1, 1]) { shape(c, S, ell(d * 64 - k * .5, 10, 13, 19)); line(c, INK, 14, c => { c.arc(d * 68 - k * .5, 46, 16, 0, PI * 2); }); line(c, '#f6c445', 6, c => { c.arc(d * 68 - k * .5, 46, 16, 0, PI * 2); }); }
    shape(c, S, blob([0, -78], [50, -62], [66, -10], [54, 44], [22, 84], [0, 90], [-22, 84], [-54, 44], [-66, -10], [-50, -62]));
    c.save(); c.beginPath(); blob([0, -78], [50, -62], [66, -10], [54, 44], [22, 84], [0, 90], [-22, 84], [-54, 44], [-66, -10], [-50, -62])(c); c.clip(); // bandana
    shape(c, '#22a6a1', c => { c.moveTo(-90, -100); c.lineTo(90, -100); c.lineTo(90, -46); c.quadraticCurveTo(k, -62, -90, -46); c.closePath(); }); c.restore();
    for (const x of [-32, 0, 32]) { c.fillStyle = '#fff3dc'; c.beginPath(); c.arc(x + k * .7, -66 + abs(x) * .06, 5, 0, PI * 2); c.fill(); }
    shape(c, null, blob([0, -78], [50, -62], [66, -10], [54, 44], [22, 84], [0, 90], [-22, 84], [-54, 44], [-66, -10], [-50, -62]));
    for (const d of [-1, 1]) eye(c, d * 24 + k, -4, 21, 24, p, S, d, { pupil: 9, lash: 1, lidCol: '#c98a4a' });
    for (const d of [-1, 1]) brow(c, d * 26 + k, -38, 17, 6, p, d, '#4b1433');
    shape(c, null, c => { c.moveTo(k * 1.7 - 2, 6); c.quadraticCurveTo(k * 1.7 + 15 * (t < 0 ? -1 : 1), 24, k * 1.7 - 3, 27); }, 6);
    mouth(c, k * 1.15, 54, 56, p, { lips: '#c0394f' });
  },
  wendell(c, p) {
    const t = p.turn, k = t * 22, S = CAST.wendell.skin, H = '#e7a93a';
    for (const d of [-1, 1]) shape(c, S, ell(d * 72 - k * .5, 14, 21, 26, d * .3));
    shape(c, S, blob([0, -96], [54, -78], [74, -16], [60, 44], [26, 80], [0, 86], [-26, 80], [-60, 44], [-74, -16], [-54, -78]));
    const w = sin(p.wob || 0) * 10; // cowlick has follow-through
    shape(c, H, c => { c.moveTo(-74, -22); c.bezierCurveTo(-88, -84, -50, -112, -14, -110); c.bezierCurveTo(-26 + w, -148, -6 + w * 2, -176, 26 + w * 3, -172); c.bezierCurveTo(8 + w * 2, -158, 12 + w, -136, 22, -112); c.bezierCurveTo(66, -106, 86, -68, 74, -22); c.quadraticCurveTo(62, -46, 44 + k * .5, -62); c.quadraticCurveTo(6 + k * .5, -40, -36 + k * .5, -66); c.quadraticCurveTo(-60, -48, -74, -22); c.closePath(); });
    for (const [x, y] of [[-34, 32], [-24, 40], [-42, 42], [36, 32], [26, 40], [44, 42]]) { c.fillStyle = '#dd9a6a'; c.beginPath(); c.arc(x + k, y, 3.4, 0, PI * 2); c.fill(); }
    // glasses
    for (const d of [-1, 1]) { shape(c, '#dff3f5', ell(d * 35 + k, 0, 35, 35), 0); }
    for (const d of [-1, 1]) eye(c, d * 33 + k, 1, 23, 25, p, '#f8d3ae', d, { pupil: 8 });
    for (const d of [-1, 1]) { line(c, INK, 16, ell(d * 35 + k, 0, 35, 35)); line(c, '#3f7fd0', 6, ell(d * 35 + k, 0, 35, 35)); }
    for (const d of [-1, 1]) brow(c, d * 36 + k, -48, 18, 6, p, d, '#a86f1c');
    shape(c, lerpHex('#f0a988', '#e2402f', p.nose || 0), ell(k * 1.7, 30, 13 + 5 * (p.nose || 0), 11 + 4 * (p.nose || 0)), 6);
    mouth(c, k * 1.15, 58, 50, p);
    if (p.mouth === 'X' && !p.gape) shape(c, '#fffdf2', rr(k * 1.15 - 10, 57, 20, 12, 3), 4); // buck teeth
  },
  plunk(c, p) {
    const t = p.turn, k = t * 18, S = CAST.plunk.skin, H = '#b7a0dd';
    shape(c, H, blob([0, -196], [46, -178], [70, -132], [84, -66], [80, -8], [0, 10], [-80, -8], [-84, -66], [-70, -132], [-46, -178]));
    for (const y of [-150, -110, -72]) line(c, '#8f76bd', 6, c => { const w = 78 - (y < -140 ? 32 : y < -100 ? 12 : 4); c.moveTo(-w * .8, y); c.quadraticCurveTo(k * .4, y + 26, w * .8, y); });
    shape(c, S, blob([0, -56], [48, -44], [68, 6], [60, 46], [24, 70], [0, 73], [-24, 70], [-60, 46], [-68, 6], [-48, -44]));
    shape(c, H, c => { c.moveTo(-70, 4); c.quadraticCurveTo(-72, -62, 0, -66); c.quadraticCurveTo(72, -62, 70, 4); c.quadraticCurveTo(52, -34, k * .6, -36); c.quadraticCurveTo(-52, -34, -70, 4); c.closePath(); });
    for (const d of [-1, 1]) { c.fillStyle = '#f08a8a'; c.beginPath(); c.arc(d * 42 + k * .8, 34, 12, 0, PI * 2); c.fill(); shape(c, '#fff', ell(d * 68 - k * .4, 34, 9, 9), 5); }
    for (const d of [-1, 1]) eye(c, d * 25 + k, 2, 17, 19, p, S, d, { pupil: 7.5, lidCol: '#7fc4c9' });
    for (const d of [-1, 1]) { const f = c => { const x = d * 26 + k; c.moveTo(x - d * 25, 0); c.quadraticCurveTo(x - d * 22, -22, x + d * 8, -21); c.lineTo(x + d * 36, -34); c.quadraticCurveTo(x + d * 30, 24, x, 24); c.quadraticCurveTo(x - d * 24, 22, x - d * 25, 0); c.closePath(); }; line(c, INK, 13, f); line(c, '#e0415f', 5, f); }
    for (const d of [-1, 1]) brow(c, d * 28 + k, -42, 13, 4, p, d, '#7b62a8');
    shape(c, '#e59a7a', ell(k * 1.7, 22, 10, 8), 6);
    mouth(c, k * 1.15, 48, 42, p, { lips: '#d62f4b' });
    if (p.stache === 'curl') group(c, k * 1.4, 37, sin(p.stacheWob || 0) * .12, 1, 1, () => curl(c, .8));
  },
  judge(c, p) {
    const t = p.turn, k = t * 20, S = CAST.judge.skin;
    for (const d of [-1, 1]) shape(c, S, ell(d * 60 - k * .5, 0, 13, 24));
    shape(c, S, blob([0, -92], [44, -80], [58, -20], [50, 50], [34, 112], [0, 128], [-34, 112], [-50, 50], [-58, -20], [-44, -80]));
    for (const d of [-1, 1]) shape(c, '#c8552b', c => { const x = d * 55 - k * .3; c.moveTo(x, -46); c.quadraticCurveTo(x + d * 12, -20, x + d * 2, 12); c.lineTo(x - d * 9, -14); c.closePath(); }, 5);
    group(c, k * .3, -66, p.hatRot || 0, 1, 1, () => { group(c, 0, -(p.hat || 0) * 60, 0, 1, 1, () => {
      shape(c, '#2f2350', c => { c.moveTo(-60, 0); c.quadraticCurveTo(-66, -92, 0, -96); c.quadraticCurveTo(66, -92, 60, 0); c.closePath(); }); shape(c, '#f2b632', poly([-61, -22], [61, -22], [62, 0], [-62, 0]), 6); shape(c, '#2f2350', rr(-92, -6, 184, 19, 10)); }); });
    for (const d of [-1, 1]) eye(c, d * 23 + k, -14, 18, 21, p, S, d, { pupil: 7.5 });
    { const f = ell(23 + k, -14, 27, 28); line(c, INK, 13, f); line(c, '#f2b632', 5, f); line(c, INK, 4, c => { c.moveTo(47 + k, 2); c.quadraticCurveTo(66, 60, 30, 118); }); }
    for (const d of [-1, 1]) brow(c, d * 25 + k, -50, 16, 7, p, d, '#c8552b');
    shape(c, '#cb8468', c => { const n = k * 1.8; c.moveTo(n - 9, -18); c.quadraticCurveTo(n + (t < 0 ? -34 : 34), 24, n + (t < 0 ? -16 : 16), 34); c.quadraticCurveTo(n, 42, n - (t < 0 ? -13 : 13), 30); c.closePath(); });
    mouth(c, k * 1.15, 74, 48, p);
    if (p.stache === 'curl') group(c, k * 1.35, 53, sin(p.stacheWob || 0) * .1, 1, 1, () => curl(c, 1.12));
    else if (p.stache === 'none') line(c, '#b87c60', 5, c => { c.moveTo(k * 1.3 - 18, 52); c.lineTo(k * 1.3 + 18, 52); });
  },
};
const BODIES = {
  gus(c, p) {
    const k = p.turn * 16, b = p.breath;
    shape(c, '#b23a3a', blob([0, -350], [76, -340], [124, -286], [150 + b, -170], [128 + b, -92], [0, -74], [-128 - b, -92], [-150 - b, -170], [-124, -286], [-76, -340]));
    line(c, INK, 5, c => { c.moveTo(k * 1.5, -330); c.quadraticCurveTo(k * 2.6, -190, k * 1.4, -78); });
    for (const y of [-290, -236, -182, -128]) shape(c, '#f6d46b', ell(26 + k * 1.8 + (y + 290) * .03, y, 9, 9), 5);
    shape(c, '#fff6e6', c => { c.moveTo(-60, -346); c.lineTo(k, -306); c.lineTo(60, -346); c.lineTo(44, -362); c.lineTo(-44, -362); c.closePath(); });
    shape(c, '#fff6e6', rr(-92 + k, -244, 56, 48, 6)); group(c, -70 + k, -244, 0, 1, 1, () => { shape(c, '#22a6a1', rr(-8, -26, 11, 34, 3), 5); });
  },
  dot(c, p) {
    const k = p.turn * 10;
    shape(c, CAST.dot.skin, rr(-15, -482, 30, 56, 8));
    const B = blob([0, -444], [44, -438], [54, -390], [46, -300], [58, -222], [0, -204], [-58, -222], [-46, -300], [-54, -390], [-44, -438]);
    shape(c, '#fff3dc', B); c.save(); c.beginPath(); B(c); c.clip(); c.fillStyle = '#e8543f'; for (let y = -430; y < -200; y += 38) c.fillRect(-90, y, 180, 15); c.restore(); shape(c, null, B);
    shape(c, '#f2a93b', c => { c.moveTo(-30 + k, -384); c.lineTo(30 + k, -384); c.lineTo(38 + k, -300); c.quadraticCurveTo(74, -240, 70, -150); c.lineTo(-70, -150); c.quadraticCurveTo(-74, -240, -38 + k, -300); c.closePath(); });
    for (const d of [-1, 1]) line(c, INK, 6, c => { c.moveTo(d * 28 + k, -384); c.lineTo(d * 30, -440); });
    shape(c, '#f7c266', rr(-32 + k, -266, 64, 46, 8), 6); shape(c, '#c9d3dc', rr(-12 + k, -300, 9, 42, 3), 4); shape(c, '#e8543f', rr(6 + k, -290, 11, 32, 3), 4);
  },
  wendell(c, p) {
    const k = p.turn * 9;
    shape(c, CAST.wendell.skin, rr(-12, -276, 24, 36, 6));
    shape(c, '#7cc9a5', blob([0, -252], [44, -246], [60, -190], [70, -112], [0, -84], [-70, -112], [-60, -190], [-44, -246]));
    line(c, INK, 5, c => { c.moveTo(k, -240); c.quadraticCurveTo(k * 2, -160, k, -88); });
    shape(c, '#fff6e6', c => { c.moveTo(-34, -252); c.lineTo(k, -222); c.lineTo(34, -252); c.closePath(); });
    group(c, k, -222, 0, 1, 1, () => { shape(c, '#e4572e', poly([-22, -11], [0, 0], [-22, 11]), 5); shape(c, '#e4572e', poly([22, -11], [0, 0], [22, 11]), 5); });
    shape(c, '#fff', rr(22 + k, -190, 32, 18, 3), 4);
  },
  plunk(c, p) {
    const k = p.turn * 12;
    shape(c, '#ef7fa0', blob([0, -190], [52, -180], [88, -120], [96, -56], [0, -34], [-96, -56], [-88, -120], [-52, -180]));
    line(c, INK, 5, c => { c.moveTo(k, -170); c.quadraticCurveTo(k * 2.2, -100, k, -38); });
    for (const y of [-140, -104, -68]) shape(c, '#7b4fa0', ell(18 + k * 1.6, y, 8, 8), 5);
    shape(c, '#fff', blob([-54, -186], [0, -164], [54, -186], [46, -164], [0, -142], [-46, -164]), 6);
  },
  judge(c, p) {
    const k = p.turn * 10;
    shape(c, '#5a4294', blob([0, -506], [54, -498], [66, -440], [54, -330], [72, -214], [0, -196], [-72, -214], [-54, -330], [-66, -440], [-54, -498]));
    shape(c, '#fff6e6', c => { c.moveTo(-24 + k * .5, -508); c.lineTo(24 + k * .5, -508); c.lineTo(k, -396); c.closePath(); }); shape(c, '#e4572e', c => { c.moveTo(k - 9, -492); c.lineTo(k + 9, -492); c.lineTo(k + 13, -430); c.lineTo(k, -412); c.lineTo(k - 13, -430); c.closePath(); }, 5);
    for (const d of [-1, 1]) shape(c, '#46327a', c => { c.moveTo(d * 24, -510); c.lineTo(d * 50, -500); c.lineTo(d * 40 + k * .5, -430); c.lineTo(k + d * 2, -388); c.closePath(); }, 6);
    line(c, INK, 5, c => { c.moveTo(k, -388); c.lineTo(k * 1.3, -204); });
    group(c, -38 + k, -402, 0, 1, 1, () => { shape(c, '#e8543f', poly([-12, 10], [-16, 52], [-3, 40], [6, 54], [10, 10]), 5); shape(c, '#f2b632', ell(0, 0, 21, 21), 6); group(c, 0, 4, 0, .13, .13, () => { stacheHalf(c, -1); stacheHalf(c, 1); }); });
  },
};
function handbag(c, x, y, r) { group(c, x, y, r, 1, 1, () => { line(c, INK, 16, c => { c.moveTo(-28, 32); c.quadraticCurveTo(0, -34, 28, 32); }); line(c, '#f2b632', 6, c => { c.moveTo(-28, 32); c.quadraticCurveTo(0, -34, 28, 32); }); shape(c, '#3f9b62', c => { c.moveTo(-44, 28); c.lineTo(44, 28); c.lineTo(58, 94); c.lineTo(-58, 94); c.closePath(); }); shape(c, '#f2b632', ell(0, 40, 10, 10), 5); }); }

export function lerpHex(a, b, t) { if (t <= 0) return a; const f = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = f(a), B = f(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], t))).join()})`; }

export function headPos(id, p) { // world position of the head centre, used by the camera and by props
  const S = CAST[id]; const dy = p.seated ? -8 : 0; return [p.x + (p.lean || 0) * 200, p.y + S.head * (p.sq || 1) + dy + (p.hy || 0)];
}
export function drawChar(c, id, p) {
  const S = CAST[id];
  c.fillStyle = 'rgba(31,20,38,.18)'; c.beginPath(); if (!p.seated) { c.ellipse(p.x, p.y + 6, S.sh[0] + 62, 17, 0, 0, PI * 2); c.fill(); }
  c.save(); c.translate(p.x + (p.shake || 0), p.y - (p.jump || 0)); c.transform(1, 0, -(p.lean || 0) * .35, 1, 0, 0); c.scale(1 / sqrt(p.sq), p.sq);
  const A = side => { const a = side < 0 ? p.armL : p.armR, h = a.hide ? null : a; if (!h) return; const sx = side * S.sh[0] - p.turn * S.sh[0] * .16, sy = S.sh[1]; arm(c, sx, sy, a, S, side); if (id === 'plunk' && side > 0 && !p.noBag) handbag(c, sx + a.x * .96, sy + a.y + 10, sin(p.wob || 0) * .16); };
  const head = () => { group(c, p.hx || 0, S.head + (p.hy || 0), p.tilt || 0, p.hs || 1, 2 - (p.hs || 1), () => { HEADS[id](c, p); if (p.sweat) for (const [x, y, q] of [[-1, -30, 0], [1, -52, .5]]) { const f = ((p.t * 1.1 + q) % 1), X = x * (S.sh[0] * .4 + 66 + f * 22), Y = y + f * 60; shape(c, '#9bdcf0', c => { c.moveTo(X, Y - 17); c.quadraticCurveTo(X + 13, Y + 4, X, Y + 9); c.quadraticCurveTo(X - 13, Y + 4, X, Y - 17); c.closePath(); }, 5); } }); };
  if (p.seated) { // Gus in the chair, under the cape
    const b = p.breath * 1.3;
    for (const d of [-1, 1]) { union(c, S.pants, [[38, c => { c.moveTo(d * 58, -130); c.lineTo(d * 60, -46); }]]); shape(c, S.shoe, c => { c.ellipse(d * 66, -38, 40, 19, 0, 0, PI * 2); }); }
    const cape = c => { c.moveTo(-58, -346); c.bezierCurveTo(-130, -330, -176 - b, -230, -186 - b, -112); c.quadraticCurveTo(-140, -92, -94, -108); c.quadraticCurveTo(-46, -90, 0, -106); c.quadraticCurveTo(46, -90, 94, -108); c.quadraticCurveTo(140, -92, 186 + b, -112); c.bezierCurveTo(176 + b, -230, 130, -330, 58, -346); c.closePath(); };
    shape(c, '#fff6e6', cape); c.save(); c.beginPath(); cape(c); c.clip();
    for (const i of [-4, -2, 0, 2, 4]) { c.fillStyle = '#58b7c4'; c.beginPath(); c.moveTo(i * 13 - 7, -350); c.lineTo(i * 13 + 7, -350); c.lineTo(i * 41 + 20, -80); c.lineTo(i * 41 - 20, -80); c.closePath(); c.fill(); }
    c.restore(); shape(c, null, cape); shape(c, '#fff', rr(-64, -358, 128, 22, 10));
    if (!p.armR.hide && p.armR.show) A(1); if (!p.armL.hide && p.armL.show) A(-1);
    head(); c.restore(); return;
  }
  legs(c, S, p, id === 'gus' ? -96 : S.head * .4, id === 'gus' ? 58 : id === 'plunk' ? 36 : 26);
  const back = p.turn > .25 ? -1 : p.turn < -.25 ? 1 : 0; // far arm goes behind the body in a turn
  for (const d of [-1, 1]) { const a = d < 0 ? p.armL : p.armR; if (d === back && !a.front) A(d); }
  BODIES[id](c, p);
  for (const d of [-1, 1]) { const a = d < 0 ? p.armL : p.armR; if (!(d === back && !a.front) && !a.over) A(d); }
  head();
  for (const d of [-1, 1]) { const a = d < 0 ? p.armL : p.armR; if (!(d === back && !a.front) && a.over) A(d); }
  c.restore();
}
