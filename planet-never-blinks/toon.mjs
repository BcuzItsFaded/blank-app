// Drawing kit from the Just a Trim sitcom: bold outlines, bendy arms, expressive faces.
// Local space: feet at (0,0), y goes up as negative.
export const INK = '#1f1426';
const LW = 7;
const { sin, cos, PI, max, min, abs, hypot, atan2, sqrt } = Math;
export const lerp = (a, b, t) => a + (b - a) * t;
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
export const line = (c, col, w, fn) => { c.beginPath(); fn(c); c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(); };
export const group = (c, x, y, r, sx, sy, fn) => { c.save(); c.translate(x, y); c.rotate(r); c.scale(sx, sy); fn(); c.restore(); };
// several strokes sharing one outline
export const union = (c, col, parts) => {
  for (const [w, fn] of parts) line(c, INK, w + LW * 2 - 2, fn);
  for (const [w, fn] of parts) line(c, col, w, fn);
};

// ---------- hands & arms ----------
const HANDS = {
  open: [[-.62, 1], [-.2, 1.12], [.22, 1.06]], flat: [[-.16, 1.1], [0, 1.15], [.16, 1.1]],
  point: [[0, 1.45], [.5, .45], [.8, .4]], fist: [[-.4, .45], [0, .5], [.4, .45]], relax: [[-.2, .85], [.08, .9], [.35, .8]],
};
export function hand(c, x, y, rot, s, col, kind, flip) {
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
export function arm(c, sx, sy, a, spec, side) {
  const L = spec.arm, w = spec.armW; let hx = sx + a.x, hy = sy + a.y;
  let d = hypot(a.x, a.y); const m = L * 2 * .99; if (d > m) { hx = sx + a.x * m / d; hy = sy + a.y * m / d; d = m; }
  const h = sqrt(max(0, L * L - d * d / 4)), nx = -(hy - sy) / d, ny = (hx - sx) / d;
  const b = side * (a.bend || 1) * clamp(-a.y / 50, -1, 1), ex = (sx + hx) / 2 + nx * h * b * 1.25, ey = (sy + hy) / 2 + ny * h * b * 1.25;
  // sleeve is the first 78% of the same curve (de Casteljau split), so the joint never breaks
  const T = .78, qx = lerp(sx, ex, T), qy = lerp(sy, ey, T), mx = lerp(qx, lerp(ex, hx, T), T), my = lerp(qy, lerp(ey, hy, T), T);
  union(c, spec.glove || spec.skin, [[w * .68, c => { c.moveTo(sx, sy); c.quadraticCurveTo(ex, ey, hx, hy); }]]);
  union(c, spec.sleeve, [[w, c => { c.moveTo(sx, sy); c.quadraticCurveTo(qx, qy, mx, my); }]]);
  const r = a.rot ?? atan2(hy - ey, hx - ex);
  if (a.prop) a.prop(c, hx, hy, r, side);
  hand(c, hx, hy, r, spec.hand, spec.glove || spec.skin, a.h, side * (a.flip || 1));
}
// ---------- faces ----------
const MOUTH = { // open height, width, teeth, tongue, round
  A: [0, .82, 0, 0], B: [.2, .95, 1, 0], C: [.52, 1, .5, .4], D: [1, 1.08, .6, .8], E: [.55, .72, .3, .3], F: [.32, .42, 0, 0], G: [.22, .85, 1, 0], H: [.5, .88, .4, 1], X: [0, .9, 0, 0],
};
export function mouth(c, x, y, w, p, o = {}) {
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
export function eye(c, x, y, rx, ry, p, skin, side, o = {}) {
  const s = p.eye; rx *= lerp(1, s, .5); ry *= s; const lid = clamp(max(p.lid, p.blink)), low = clamp(p.low * (1 - p.blink));
  if (lid > .93) {
    line(c, INK, 7, c => { const k = p.squeeze ? -9 : 9; c.moveTo(x - rx, y + 4); c.quadraticCurveTo(x, y + 4 + k * 1.6, x + rx, y + 4); });
    if (o.lash) for (const i of [-.7, 0, .7]) line(c, INK, 5, c => { c.moveTo(x + rx * i, y + 10); c.lineTo(x + rx * i * 1.25, y + 20); });
    return;
  }
  if (p.black) { shape(c, '#0c0714', ell(x, y, rx * .9, ry * 1.22, side * -.38), 6); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x - rx * .3, y - ry * .42, rx * .24, ry * .2, -.5, 0, PI * 2); c.fill(); c.fillStyle = 'rgba(160,140,255,.5)'; c.beginPath(); c.arc(x + rx * .35, y + ry * .45, rx * .14, 0, PI * 2); c.fill(); return; }
  shape(c, p.eyeCol || '#fffdf5', ell(x, y, rx, ry), 0);
  c.save(); c.beginPath(); ell(x, y, rx, ry)(c); c.clip();
  const pr = (o.pupil || 9) * p.pupil, px = x + p.lx * (rx - pr * .75), py = y + p.ly * (ry - pr * .75);
  c.fillStyle = INK; c.beginPath(); c.arc(px, py, pr, 0, PI * 2); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(px + pr * .35, py - pr * .35, pr * .3, 0, PI * 2); c.fill();
  if (lid > .02) { const t = y - ry + lid * ry * 2, a = p.brow * -.28 * side; c.beginPath(); c.moveTo(x - rx - 9, t - a * rx); c.lineTo(x + rx + 9, t + a * rx); c.lineTo(x + rx + 9, y - ry - 30); c.lineTo(x - rx - 9, y - ry - 30); c.closePath(); c.fillStyle = o.lidCol || skin; c.fill(); c.strokeStyle = INK; c.lineWidth = 6; c.stroke(); }
  if (low > .02) { const t = y + ry - low * ry * 2; c.beginPath(); c.moveTo(x - rx - 9, t + 6); c.quadraticCurveTo(x, t - 8, x + rx + 9, t + 6); c.lineTo(x + rx + 9, y + ry + 30); c.lineTo(x - rx - 9, y + ry + 30); c.closePath(); c.fillStyle = skin; c.fill(); c.strokeStyle = INK; c.lineWidth = 5; c.stroke(); }
  c.restore(); shape(c, null, ell(x, y, rx, ry), 6);
  if (o.lash) for (const i of [0, 1]) line(c, INK, 6, c => { const a = -.45 - i * .45; c.moveTo(x + side * rx * cos(a), y + ry * sin(a)); c.lineTo(x + side * rx * 1.36 * cos(a), y + ry * 1.36 * sin(a)); });
}
export function brow(c, x, y, w, th, p, side, col) { // brow>0 = angry (inner end down), <0 = worried
  const a = -p.brow * .5 * side, r = p.raise * 22 + (side > 0 ? p.skew : -p.skew) * 13;
  group(c, x, y - r, a, 1, 1, () => { line(c, INK, th + 10, c => { c.moveTo(-w, 4); c.quadraticCurveTo(0, -7, w, 4); }); line(c, col, th, c => { c.moveTo(-w, 4); c.quadraticCurveTo(0, -7, w, 4); }); });
}
