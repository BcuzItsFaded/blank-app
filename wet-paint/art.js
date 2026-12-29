// Drawing kit: boiling ink outlines, spray speckle, splats, graffiti lettering. Pure functions of T (seconds).
let C, T = 0, B = 0, SPLAT = 0; // context, time, boil frame, how paint-splattered fills are (0..1)
const INK = '#140b1f', W = 1920, H = 1080, TAU = Math.PI * 2;
const PAL = ['#ff2e88', '#ffd400', '#19d3ff', '#7bea1f', '#ff6a13', '#a44bff'];
const rnd = (s) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const nz = (a, b = 0) => rnd(a * 1.37 + b * 7.91 + 0.5) * 2 - 1;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const E = {
  lin: (k) => k, io: (k) => (k < .5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2), out: (k) => 1 - (1 - k) ** 3, in: (k) => k * k * k,
  back: (k) => 1 + 2.9 * (k - 1) ** 3 + 1.9 * (k - 1) ** 2,
  el: (k) => (k <= 0 ? 0 : k >= 1 ? 1 : 2 ** (-9 * k) * Math.sin((k * 9 - .75) * TAU / 3) + 1),
};
const seg = (a, b, e = 'io') => E[e](clamp((T - a) / (b - a)));
// keyed value: [[t, v, ease into this key], ...]
function key(ks) {
  if (T <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) if (T < ks[i][0]) {
    const [t0, v0] = ks[i - 1], [t1, v1, e] = ks[i]; return lerp(v0, v1, E[e || 'io']((T - t0) / (t1 - t0)));
  }
  return ks[ks.length - 1][1];
}
const at = (x, y, rot, sx, sy, fn) => { C.save(); C.translate(x, y); if (rot) C.rotate(rot); C.scale(sx, sy ?? sx); fn(); C.restore(); };
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

function speckTile(col, n, seed, big = 2.6) {
  const c = cv(512, 512), g = c.getContext('2d'); g.fillStyle = col;
  for (let i = 0; i < n; i++) {
    const r = .5 + rnd(i + seed) ** 6 * big * 2; g.globalAlpha = .35 + rnd(i * 3 + seed) * .65;
    g.beginPath(); g.arc(rnd(i * 5.3 + seed) * 512, rnd(i * 9.7 + seed) * 512, r, 0, TAU); g.fill();
  } return c;
}
const TILE = { dark: speckTile(INK, 2600, 1), lite: speckTile('#fff', 1700, 2, 3.2) };
const pats = {}; const pat = (k) => pats[k] || (pats[k] = C.createPattern(TILE[k], 'repeat'));
// a puff of spray: dense in the middle, loose dots outside
const dabs = {};
function dabSprite(col) {
  if (dabs[col]) return dabs[col]; const c = cv(300, 300), g = c.getContext('2d');
  const q = g.createRadialGradient(150, 150, 0, 150, 150, 105); q.addColorStop(0, col); q.addColorStop(1, col + '00');
  g.globalAlpha = .75; g.fillStyle = q; g.fillRect(0, 0, 300, 300); g.fillStyle = col;
  for (let i = 0; i < 2600; i++) {
    const a = rnd(i) * TAU, r = 148 * rnd(i * 2.1 + 4) ** .75; g.globalAlpha = clamp(1.15 - r / 150) * .9;
    g.beginPath(); g.arc(150 + Math.cos(a) * r, 150 + Math.sin(a) * r, .6 + rnd(i * 7) ** 5 * 2.6, 0, TAU); g.fill();
  } return dabs[col] = c;
}
const dab = (x, y, r, col, a = 1) => { C.save(); C.globalAlpha *= a; C.drawImage(dabSprite(col), x - r, y - r, r * 2, r * 2); C.restore(); };

function smooth(p, closed = true) {
  const q = new Path2D(), n = p.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  if (closed) { let s = m(p[n - 1], p[0]); q.moveTo(...s); for (let i = 0; i < n; i++) q.quadraticCurveTo(...p[i], ...m(p[i], p[(i + 1) % n])); q.closePath(); }
  else { q.moveTo(...p[0]); for (let i = 1; i < n - 1; i++) q.quadraticCurveTo(...p[i], ...(i === n - 2 ? p[n - 1] : m(p[i], p[i + 1]))); if (n === 2) q.lineTo(...p[1]); }
  return q;
}
const jit = (p, s, a) => p.map(([x, y], i) => [x + nz(i + s, B) * a, y + nz(i + s + 50, B) * a]);
const ring = (rx, ry, n = 12, f = () => 1) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, k = f(i, a) * 1.03; return [Math.cos(a) * rx * k, Math.sin(a) * ry * k]; });
const shift = (p, x, y) => p.map((q) => [q[0] + x, q[1] + y]);
const box = (w, h, r = .25) => { const x = w / 2, y = h / 2, k = Math.min(w, h) * r; return [[-x, -y + k], [-x, -y], [-x + k, -y], [x - k, -y], [x, -y], [x, -y + k], [x, y - k], [x, y], [x - k, y], [-x + k, y], [-x, y], [-x, y - k]]; };

function ink(P, w, col = INK) { C.strokeStyle = col; C.lineWidth = w; C.lineJoin = C.lineCap = 'round'; C.stroke(P); }
// filled cartoon shape: flat colour, spray shading, speckle, thick-and-thin outline
function shape(pts, fill, o = {}) {
  const s = o.seed || 1, ow = o.ow ?? 13, b = o.boil ?? 1.5, P = smooth(jit(pts, s, b), o.closed !== false);
  if (o.halo) ink(P, ow + o.halo * 2, o.haloCol || '#fff');
  C.fillStyle = fill; C.fill(P);
  if (o.tex !== 0) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const w = x1 - x0, h = y1 - y0, r = Math.max(w, h);
    C.save(); C.clip(P);
    dab(x1 - w * .05, y1, r * .72, o.shade || INK, .5); dab(x0 + w * .25, y0 + h * .12, r * .42, o.light || '#ffffff', .55);
    C.fillStyle = pat('dark'); C.globalAlpha = .16; C.fillRect(x0, y0, w, h); C.fillStyle = pat('lite'); C.globalAlpha = .2; C.fillRect(x0, y0, w, h); C.globalAlpha = 1;
    if (SPLAT && o.splat !== 0) for (let i = 0; i < 9; i++) {
      const k = clamp(SPLAT * 9 - i); if (!k) continue;
      splat(x0 + rnd(i * 3 + s) * w, y0 + rnd(i * 5 + s) * h, r * (.2 + .22 * rnd(i + s * 2)) * k, PAL[(i + Math.floor(s)) % 6], i + s, { ow: 0, dots: 0 });
    }
    o.inside && o.inside(); C.restore();
  }
  if (ow) { ink(P, ow); ink(smooth(jit(pts, s + 9, b + ow * .22), o.closed !== false), ow * .55); }
}
function line(pts, w = 10, col = INK, s = 1, b = 1.3) { ink(smooth(jit(pts, s, b), false), w, col); ink(smooth(jit(pts, s + 5, b + w * .15), false), w * .6, col); }
// rubber-hose limb
function limb(a, b, bend, w, col, o = {}) {
  const dx = b[0] - a[0], dy = b[1] - a[1], m = [(a[0] + b[0]) / 2 - dy * bend, (a[1] + b[1]) / 2 + dx * bend], ow = o.ow ?? 13;
  const P = smooth(jit([a, m, b], o.seed || 3, 1.4), false);
  if (o.halo) ink(P, w + ow * 2 + o.halo * 2, '#fff');
  ink(P, w + ow * 2); ink(P, w, col); C.save(); C.globalAlpha = .3; ink(P, w * .9, pat('dark')); C.globalAlpha = .45; C.translate(-w * .16, -w * .2); ink(P, w * .16, '#fff'); C.restore();
  if (SPLAT) for (let i = 1; i < 5; i++) { const k = i / 5, u = 1 - k, x = u * u * a[0] + 2 * u * k * m[0] + k * k * b[0], y = u * u * a[1] + 2 * u * k * m[1] + k * k * b[1]; splat(x, y, w * .36 * SPLAT, PAL[(i + (o.seed || 0)) % 6], i, { ow: 0, dots: 0 }); }
}
function splatPts(r, s, n = 13) {
  const p = []; for (let i = 0; i < n; i++) {
    const a = (i + nz(i, s) * .25) / n * TAU, L = .82 + rnd(i * 3 + s) ** 2 * .75, w = .16;
    p.push([Math.cos(a - w) * r * .62, Math.sin(a - w) * r * .62], [Math.cos(a - w * .45) * r * L, Math.sin(a - w * .45) * r * L], [Math.cos(a + w * .45) * r * L, Math.sin(a + w * .45) * r * L], [Math.cos(a + w) * r * .62, Math.sin(a + w) * r * .62]);
  } return p;
}
function splat(x, y, r, col, s = 1, o = {}) {
  if (r < 1) return; const ow = o.ow ?? 12; C.save(); C.translate(x, y);
  const P = smooth(splatPts(r, s));
  if (o.drip) for (let i = 0; i < 3; i++) { const dx = (i - 1) * r * .33, L = r * (.7 + .8 * rnd(i + s)) * o.drip; const D = new Path2D(); D.moveTo(dx, 0); D.lineTo(dx, L); if (ow) ink(D, r * .13 + ow * 2); ink(D, r * .13, col); }
  if (o.dots !== 0) for (let i = 0; i < 9; i++) { const a = rnd(i + s * 3) * TAU, d = r * (1.1 + rnd(i * 2 + s) * .5), q = r * (.03 + .07 * rnd(i * 4 + s)); C.beginPath(); C.arc(Math.cos(a) * d, Math.sin(a) * d, q, 0, TAU); C.fillStyle = col; if (ow) { C.lineWidth = ow; C.strokeStyle = INK; C.stroke(); } C.fill(); }
  if (ow) ink(P, ow * 2); C.fillStyle = col; C.fill(P);
  if (r > 40) { C.save(); C.clip(P); dab(r * .4, r * .5, r * .8, INK, .28); dab(-r * .3, -r * .35, r * .5, '#ffffff', .6); C.restore(); }
  C.restore();
}
// graffiti lettering: overlapping tilted letters, extrusion, white key-line, two-tone fill, speckle, drips
function letters(str, x, y, size, c1, c2, o = {}) {
  C.save(); C.translate(x, y); C.font = `${size}px ${o.font || 'Chango'}`; C.textBaseline = 'alphabetic'; C.textAlign = 'center'; C.lineJoin = 'round';
  const tr = o.track ?? .9, ws = [...str].map((c) => C.measureText(c).width * tr), tot = ws.reduce((a, b) => a + b, 0); let cx = -tot / 2; const L = [];
  [...str].forEach((c, i) => { const p = o.pop ? o.pop(i) : 1; L.push({ c, i, p, x: cx + ws[i] / 2, y: nz(i, 3) * size * .07 + Math.sin(T * 5 + i * .9) * size * (o.wave ?? .018), r: nz(i, 8) * .11 }); cx += ws[i]; });
  const each = (f) => L.forEach((l) => { if (l.p > .01) at(l.x, l.y, l.r, l.p, l.p, () => f(l)); }), ex = size * (o.ext ?? .1), sw = size * .085;
  each((l) => { C.strokeStyle = o.key || '#fff'; C.lineWidth = sw * 2.7; C.strokeText(l.c, 0, 0); C.strokeText(l.c, ex, ex); });
  each((l) => { C.strokeStyle = C.fillStyle = INK; C.lineWidth = sw * 1.5; for (let k = 0; k <= 6; k++) C.strokeText(l.c, ex * k / 6, ex * k / 6); });
  each((l) => { C.fillStyle = o.side || c2; for (let k = 6; k > 1; k--) { C.globalAlpha = 1; C.fillText(l.c, ex * k / 6, ex * k / 6); } });
  if (o.drip) L.forEach((l) => { if (l.c === ' ' || l.p < .5) return; const d = o.drip * size * (.25 + .5 * rnd(l.i + 2)) * clamp(l.p), dx = l.x + nz(l.i, 5) * size * .16; const D = new Path2D(); D.moveTo(dx, l.y - size * .1); D.lineTo(dx, l.y + d); ink(D, size * .055 + sw * .9); ink(D, size * .055, c2); });
  each((l) => { C.strokeStyle = INK; C.lineWidth = sw; C.strokeText(l.c, 0, 0); const g = C.createLinearGradient(0, -size * .75, 0, size * .05); g.addColorStop(0, c1); g.addColorStop(.45, c1); g.addColorStop(.62, c2); g.addColorStop(1, c2); C.fillStyle = g; C.fillText(l.c, 0, 0); C.save(); C.globalAlpha = .4; C.fillStyle = pat('lite'); C.fillText(l.c, 0, 0); C.globalAlpha = .22; C.fillStyle = pat('dark'); C.fillText(l.c, 0, 0); C.restore();
    C.fillStyle = '#fff'; if (l.c !== ' ') { C.beginPath(); C.ellipse(-size * .2, -size * .58, size * .055, size * .03, -.6, 0, TAU); C.fill(); } });
  C.restore();
}
function star(r, k = .5, n = 5) { return Array.from({ length: n * 2 }, (_, i) => { const a = i / n * Math.PI - Math.PI / 2, q = i % 2 ? r * k : r; return [Math.cos(a) * q, Math.sin(a) * q]; }); }
function poly(pts, fill, ow = 10, halo = 0, s = 1) {
  const j = jit(pts, s, 1.6), P = new Path2D(); j.forEach((p, i) => (i ? P.lineTo(...p) : P.moveTo(...p))); P.closePath();
  if (halo) ink(P, ow + halo * 2, '#fff'); ink(P, ow); C.fillStyle = fill; C.fill(P); C.save(); C.globalAlpha = .28; C.fillStyle = pat('lite'); C.fill(P); C.globalAlpha = .2; C.fillStyle = pat('dark'); C.fill(P); C.restore(); ink(P, ow * .6);
}
// jagged comic speech bubble; words pop in with the voice
function bubble(x, y, text, tx, ty, t0, dur, col = '#fff', size = 74, hold = .55) {
  if (T < t0 || T > t0 + dur + hold) return;
  const inn = E.back(clamp((T - t0) / .22)), out = clamp((t0 + dur + hold - T) / .12), k = inn * (.6 + .4 * out);
  C.save(); C.translate(x, y); C.scale(k, k); C.globalAlpha = out; C.rotate(-.03 + nz(3, B) * .006); C.font = `${size}px Bangers`; C.textAlign = 'left'; C.textBaseline = 'middle';
  const ls = text.split('|'), wd = Math.max(...ls.map((l) => C.measureText(l).width)), bw = wd / 2 + 62, bh = ls.length * size * .53 + 40;
  const p = []; const n = 22; for (let i = 0; i < n; i++) { const a = i / n * TAU, q = i % 2 ? 1.0 : 1.1, c = Math.cos(a), s = Math.sin(a), e = .55; p.push([Math.sign(c) * Math.abs(c) ** e * bw * q, Math.sign(s) * Math.abs(s) ** e * bh * q]); }
  const lx = tx - x, ly = ty - y, d = Math.hypot(lx, ly), nx = -ly / d, ny = lx / d, tail = [[nx * 34, ny * 34], [lx * .55 + nx * 26, ly * .55 + ny * 26], [lx, ly], [-nx * 34, -ny * 34]].map((q, i) => (i === 0 || i === 3 ? [q[0] + lx / d * bh * .5, q[1] + ly / d * bh * .5] : q));
  const both = (f) => { f(tail); f(p); };
  C.save(); C.translate(16, 18); both((q) => { const P = new Path2D(); q.forEach((a, i) => (i ? P.lineTo(...a) : P.moveTo(...a))); P.closePath(); ink(P, 16, col); C.fillStyle = col; C.fill(P); }); C.restore();
  const Q = [tail, p].map((q, z) => { const P = new Path2D(); jit(q, z * 30, 2).forEach((a, i) => (i ? P.lineTo(...a) : P.moveTo(...a))); P.closePath(); return P; });
  Q.forEach((P) => ink(P, 24)); Q.forEach((P) => { C.fillStyle = '#fff'; C.fill(P); C.save(); C.globalAlpha *= .1; C.fillStyle = pat('dark'); C.fill(P); C.restore(); });
  let i = 0; const tot = text.split(/[| ]/).length; ls.forEach((l, r) => { let X = -C.measureText(l).width / 2; const Y = (r - (ls.length - 1) / 2) * size * 1.02 + 4; for (const w of l.split(' ')) { const q = E.back(clamp((T - t0 - dur * .85 * i / tot) / .14)); const ww = C.measureText(w + ' ').width; if (T > t0 + dur * .85 * i / tot) at(X + ww / 2, Y, 0, q, q, () => { C.fillStyle = INK; C.fillText(w, -ww / 2, 0); }); X += ww; i++; } });
  C.restore();
}
