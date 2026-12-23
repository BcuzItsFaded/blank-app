/* OVERTIME cartoon rig. Everything is a pure function of the time passed in: no state between frames. */
(function () {
const O = (window.OT = {}), TAU = Math.PI * 2, INK = '#140d1c';
let c, seed = 0, n = 0, amp = 2.2;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;
const hash = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, s = 0) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i + s * 57), hash(i + 1 + s * 57), u) * 2 - 1; };
const E = {
  lin: (k) => k, in: (k) => k * k * k, out: (k) => 1 - (1 - k) ** 3, io: (k) => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2),
  back: (k) => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2, grav: (k) => k * k,
  el: (k) => (k <= 0 ? 0 : k >= 1 ? 1 : 2 ** (-9 * k) * Math.sin((k * 10 - 0.75) * (TAU / 3.2)) + 1), hold: (k) => (k < 1 ? 0 : 1),
};
/* keyframes: K(t,[time,value,ease],...) value = number or array */
const K = (t, ...f) => {
  if (t <= f[0][0]) return f[0][1];
  for (let i = 1; i < f.length; i++) if (t < f[i][0]) {
    const a = f[i - 1], b = f[i], k = E[b[2] || 'io']((t - a[0]) / (b[0] - a[0]));
    return Array.isArray(a[1]) ? a[1].map((v, j) => lerp(v, b[1][j], k)) : lerp(a[1], b[1], k);
  }
  return f[f.length - 1][1];
};
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mixc = (a, b, k) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(lerp(v, y[i], clamp(k))).toString(16).padStart(2, '0')).join(''); };
/* boil: outlines redraw 12x a second; boil(null) freezes the line */
const boil = (t, a = 2.2) => { seed = t == null ? 7 : Math.floor(t * 12) + 11; amp = t == null ? 1.2 : a; n = 0; };
const jit = () => (hash(seed * 13.7 + n++ * 3.1) - 0.5) * 2 * amp;
const curve = (pts, closed = true, j = 1) => {
  const q = pts.map((p) => [p[0] + jit() * j, p[1] + jit() * j]), m = q.length, P = new Path2D(), at = (i) => (closed ? q[(i + m) % m] : q[clamp(i, 0, m - 1)]);
  P.moveTo(q[0][0], q[0][1]);
  for (let i = 0; i < (closed ? m : m - 1); i++) { const a = at(i - 1), b = at(i), d = at(i + 1), e = at(i + 2); P.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, d[0], d[1]); }
  if (closed) P.closePath(); return P;
};
const poly = (pts, closed = true, j = 1) => { const P = new Path2D(); pts.forEach((p, i) => P[i ? 'lineTo' : 'moveTo'](p[0] + jit() * j, p[1] + jit() * j)); if (closed) P.closePath(); return P; };
const ell = (x, y, rx, ry = rx, rot = 0, m = 10) => { const p = []; for (let i = 0; i < m; i++) { const a = (i / m) * TAU, u = Math.cos(a) * rx, v = Math.sin(a) * ry; p.push([x + u * Math.cos(rot) - v * Math.sin(rot), y + u * Math.sin(rot) + v * Math.cos(rot)]); } return curve(p, true, Math.min(1, rx / 30)); };
const rect = (x, y, w, h, j = 1) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], true, j);
let dots;
const getDots = () => { if (dots) return dots; const d = document.createElement('canvas'); d.width = d.height = 14; const g = d.getContext('2d'); g.fillStyle = 'rgba(20,8,40,.5)'; for (const [x, y] of [[3.5, 3.5], [10.5, 10.5]]) { g.beginPath(); g.arc(x, y, 2.5, 0, TAU); g.fill(); } return (dots = c.createPattern(d, 'repeat')); };
/* paint a shape: flat fill, crescent shade + halftone at lower right, rim light at upper left, ink line */
let RIM = null;
const paint = (P, fill, o = {}) => {
  const { lw = 7, sh = 12, dot = 1, ink = INK } = o;
  if (fill) { c.fillStyle = fill; c.fill(P); }
  if (fill && sh) {
    c.save(); c.clip(P);
    const off = (d) => { const q = new Path2D(); q.rect(-6000, -6000, 14000, 14000); q.addPath(P, new DOMMatrix([1, 0, 0, 1, -d, -d])); return q; };
    if (dot) { c.fillStyle = getDots(); c.fill(off(sh * 1.9), 'evenodd'); }
    c.fillStyle = 'rgba(28,8,52,.32)'; c.fill(off(sh), 'evenodd');
    if (RIM) { c.fillStyle = RIM; c.fill(off(-sh * 0.7), 'evenodd'); }
    c.restore();
  }
  if (lw) { c.strokeStyle = ink; c.lineWidth = lw; c.lineJoin = c.lineCap = 'round'; c.stroke(P); }
};
const ln = (pts, w = 5, col = INK, j = 1) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(curve(pts, false, j)); };
const cap = (pts, w, col, o = 6) => { const P = curve(pts, false); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = w + o * 2; c.stroke(P); c.strokeStyle = col; c.lineWidth = w; c.stroke(P); };
const at = (x, y, r, s, f) => { c.save(); c.translate(x, y); c.rotate(r || 0); if (Array.isArray(s)) c.scale(s[0], s[1]); else c.scale(s ?? 1, s ?? 1); f(); c.restore(); };
const glow = (x, y, r, col, a = 1, op = 'screen') => { c.save(); c.globalCompositeOperation = op; c.globalAlpha *= a; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, op === 'screen' ? '#000' : 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); };
const text = (s, x, y, size, col, o = {}) => { c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.font = `${size}px ${o.font || 'Bangers'}`; c.textAlign = o.align || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; if (o.lw !== 0) { c.strokeStyle = o.ink || INK; c.lineWidth = o.lw || size * 0.2; c.strokeText(s, 0, 0); } c.fillStyle = col; c.fillText(s, 0, 0); c.restore(); };

/* ---------- parts ---------- */
/* mouth: w half width, open px, curve>0 smile. teeth: 'top','grin',false; gone = 0..1 teeth lost */
function mouth(x, y, w, open, cv, o = {}) {
  const u = [[x - w, y - cv], [x - w * 0.45, y + cv * 0.35], [x + w * 0.45, y + cv * 0.35], [x + w, y - cv]];
  if (open < 5) { ln(u, 8); return; }
  const P = curve([...u, [x + w * 0.62, y + open * 0.75 + cv * 0.3], [x, y + open + cv * 0.55], [x - w * 0.62, y + open * 0.75 + cv * 0.3]]);
  c.fillStyle = '#3a0a18'; c.fill(P); c.save(); c.clip(P);
  if (o.teeth !== 'grin') { c.fillStyle = '#c9485a'; c.fill(ell(x, y + open * 1.02 + cv * 0.4, w * 0.6, open * 0.36)); }
  const m = 7, tw = (w * 2) / m;
  const row = (bot) => { for (let i = 0; i < m; i++) {
    const d = clamp((o.gone || 0) * 1.9 - hash(i + (bot ? 40 : 3)) * 0.9); if (d >= 1) continue;
    const tx = x - w + i * tw, a = Math.abs((i + 0.5) / m - 0.5) * 2, ty = y + cv * 0.35 - cv * a * a * 1.2, h = (o.teeth === 'grin' ? open * 0.62 + cv * 0.2 : Math.min(open * 0.3, 26)) * (1 - d);
    c.fillStyle = i === 2 && o.gold ? '#f2b92e' : o.tcol || '#f3ead0'; c.strokeStyle = INK; c.lineWidth = 3.5;
    c.beginPath(); if (bot) c.rect(tx, y + open * 0.55 + cv * 0.3, tw, open); else c.rect(tx, ty - 14, tw, h + 14); c.fill(); c.stroke(); } };
  if (o.teeth) { row(0); if (o.teeth === 'grin') row(1); }
  c.restore(); c.strokeStyle = INK; c.lineWidth = 7; c.stroke(P);
}
/* eye: lid 0 open..1 closed */
function eye(x, y, rx, ry, px, py, pr, lid, skin, o = {}) {
  if (lid > 0.93) { ln([[x - rx, y], [x, y + ry * (o.happy ? -0.45 : 0.3)], [x + rx, y]], 7); return; }
  const P = ell(x, y, rx, ry); c.fillStyle = o.white || '#fffdf0'; c.fill(P); c.save(); c.clip(P);
  c.fillStyle = o.iris || '#2a1a12'; c.beginPath(); c.arc(x + px * rx * 0.5, y + py * ry * 0.5, pr, 0, TAU); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(x + px * rx * 0.5 - pr * 0.35, y + py * ry * 0.5 - pr * 0.4, pr * 0.32, 0, TAU); c.fill();
  if (o.water) { c.fillStyle = '#9be1ff'; c.fillRect(x - rx, y + ry * 0.55, rx * 2, ry); }
  if (lid > 0.02) { c.fillStyle = skin; c.fillRect(x - rx * 1.2, y - ry * 1.2, rx * 2.4, ry * 2.4 * lid + ry * 0.2); c.fillStyle = INK; c.fillRect(x - rx * 1.2, y - ry + ry * 2.4 * lid - 3, rx * 2.4, 7); }
  c.restore(); c.strokeStyle = INK; c.lineWidth = 6; c.stroke(P);
}
/* hand: fingers point up (-y) at angle 0 */
function hand(x, y, a, pose, col, s = 1, o = {}) {
  at(x, y, a, [s * (o.flip || 1), s], () => {
    const fw = o.bone ? 11 : lerp(19, 12, o.age || 0);
    const F = { open: [[-24, -16, -44, -58], [-9, -24, -16, -74], [9, -24, 14, -74], [24, -16, 40, -56]], claw: [[-24, -16, -48, -40, -34, -66], [-9, -24, -22, -58, -2, -78], [9, -24, 14, -60, 32, -74], [24, -16, 44, -40, 52, -62]], point: [[-25, -14, -32, -50, -42, -88]] }[pose];
    const th = pose === 'open' ? [[26, 8], [48, -6], [56, -26]] : pose === 'claw' ? [[26, 10], [52, 4], [56, -22]] : pose === 'point' ? [[-26, 12], [-54, 6], [-66, -16]] : null;
    const fing = (f) => { const p = []; for (let i = 0; i < f.length; i += 2) p.push([f[i], f[i + 1]]); if (o.bone && p.length === 2) p.splice(1, 0, [lerp(p[0][0], p[1][0], 0.5) - 4, lerp(p[0][1], p[1][1], 0.5)]); cap(p, fw, col, 5); if (o.bone) p.slice(1).forEach((q) => paint(ell(q[0], q[1], 8.5, 8.5, 0, 7), col, { lw: 4, sh: 0 })); };
    if (th) cap(th, fw, col, 5);
    if (F) F.forEach(fing);
    paint(ell(0, 0, 33, 31), col, { lw: 6, sh: 7, dot: 0 });
    if (pose === 'fist' || pose === 'grip' || pose === 'point') for (let i = pose === 'point' ? 1 : -1; i < 4 - (pose === 'point' ? 0 : 1); i++) cap([[-20 + i * 14, -20], [-19 + i * 14, 2]], 13, col, 3.5);
    if (o.bone) { ln([[-10, 14], [-12, -8]], 3.5); ln([[8, 14], [8, -8]], 3.5); }
  });
}
const arm = (x0, y0, x1, y1, b, w, col) => { const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, l = Math.hypot(x1 - x0, y1 - y0) || 1; cap([[x0, y0], [mx - ((y1 - y0) / l) * b, my + ((x1 - x0) / l) * b], [x1, y1]], w, col, 6); };

/* hourglass, 300 tall, centred. s = sand left on top 0..1 */
function hourglass(x, y, sc, rot, s, o = {}) {
  const t = o.t || 0, red = o.red || 0, sand = mixc('#ffc933', '#ff3020', red), brass = mixc('#d69a2d', '#c8452a', red * 0.6);
  if (o.glow !== 0) glow(x, y, 330 * sc, red > 0.02 ? '#ff2a12' : '#ffb62e', (o.glow ?? 0.55) * (0.9 + 0.1 * noise(t * 9)));
  at(x, y, rot, sc, () => {
    for (const q of [-1, 1]) cap([[q * 84, -112], [q * 90, 0], [q * 84, 112]], 13, brass, 5);
    const g = curve([[-58, -110], [-60, -70], [-34, -24], [-9, 0], [-34, 24], [-60, 70], [-58, 110], [0, 114], [58, 110], [60, 70], [34, 24], [9, 0], [34, -24], [60, -70], [58, -110], [0, -114]], true, 0.4);
    c.fillStyle = 'rgba(190,235,255,.24)'; c.fill(g); c.save(); c.clip(g);
    const grad = c.createLinearGradient(-60, -110, 60, 110); grad.addColorStop(0, '#fff2a8'); grad.addColorStop(0.35, sand); grad.addColorStop(1, mixc('#d98a10', '#8c0c0c', red)); c.fillStyle = grad;
    if (s > 0.004) { const ly = -Math.pow(s, 0.6) * 92; c.beginPath(); c.moveTo(-70, ly); c.quadraticCurveTo(0, ly + 14, 70, ly); c.lineTo(70, 0); c.lineTo(-70, 0); c.fill(); }
    if (s < 0.996) { const h = Math.pow(1 - s, 0.7) * 78; c.beginPath(); c.moveTo(-70, 120); c.lineTo(-70, 114 - h * 0.5); c.quadraticCurveTo(-20, 108 - h, 0, 104 - h); c.quadraticCurveTo(20, 108 - h, 70, 114 - h * 0.5); c.lineTo(70, 120); c.fill(); }
    if (o.flow) { c.strokeStyle = sand; c.lineWidth = 5; c.beginPath(); c.moveTo(0, -4); c.lineTo(0, 100); c.stroke(); }
    if (o.grain != null) { c.fillStyle = '#fff6b0'; c.beginPath(); c.arc(0, lerp(-6, 40, o.grain), 5, 0, TAU); c.fill(); }
    for (let i = 0; i < 14; i++) { const a = Math.max(0, Math.sin(t * 5 + i * 2.4)), yy = hash(i) * 90 + (i / 14 < s ? -92 : 22); c.fillStyle = `rgba(255,255,225,${a * 0.8})`; c.fillRect((hash(i + 30) - 0.5) * 80, yy, 4, 4); }
    c.fillStyle = 'rgba(255,255,255,.4)'; c.fill(curve([[-46, -92], [-48, -66], [-34, -40], [-36, -66], [-36, -92]], true, 0)); c.restore(); c.strokeStyle = INK; c.lineWidth = 5; c.stroke(g);
    for (const q of [-1, 1]) { paint(poly([[-100, q * 110], [100, q * 110], [108, q * 122], [108, q * 156], [-108, q * 156], [-108, q * 122]], true, 0.5), brass, { lw: 6, sh: 7, dot: 0 }); for (const u of [-1, 1]) paint(ell(u * 90, q * 108, 12, 9), brass, { lw: 4, sh: 0 }); if (!o.inscribe) ln([[-70, q * 134], [-35, q * 128], [0, q * 138], [35, q * 128], [70, q * 134]], 3, '#7a4a12', 0.3); }
    if (o.inscribe) { const g2 = 'XVIAKMZWY7'; [['ONE MINUTE STOLEN.', 125, o.inscribe[0]], ['ONE DECADE OWED.', 143.5, o.inscribe[1]]].forEach(([S, yy, k]) => {
      c.font = '17px Bangers'; c.textAlign = 'left'; c.textBaseline = 'middle'; let xx = -c.measureText(S).width / 2 - S.length * 0.45;
      [...S].forEach((ch, i) => { const on = k * (S.length + 5) - i, w = c.measureText(ch).width + 0.9; if (on > 0 && ch !== ' ') { const done = on > 4; c.save(); if (done) { c.shadowColor = '#ff3a10'; c.shadowBlur = 14; } c.fillStyle = done ? '#fff0b8' : '#5a1608'; if (done) { c.strokeStyle = '#4a0a04'; c.lineWidth = 2.6; c.strokeText(ch, xx, yy); } c.fillText(done ? ch : g2[Math.floor(hash(i * 3 + Math.floor(t * 15)) * g2.length)], xx, yy + (done ? 0 : jit() * 0.6)); c.restore(); } xx += w; }); }); }
  });
}
/* clock face; a = [h,m,s] angles in turns */
function clock(x, y, r, a, o = {}) {
  const am = amp; amp *= 0.3;
  at(x, y, o.rot || 0, r / 100, () => {
    if (o.watch) { paint(ell(0, -122, 20, 20), '#c99a3a', { sh: 5, dot: 0 }); paint(rect(-13, -116, 26, 20), '#c99a3a', { sh: 0 }); }
    paint(ell(0, 0, 112, 112, 0, 18), o.rimc || '#c99a3a', { sh: 8 }); paint(ell(0, 0, 94, 94, 0, 18), o.face || '#f4e8c4', { sh: 6, lw: 5 });
    const N = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    N.forEach((s, i) => { const q = (i / 12) * TAU; c.save(); c.translate(Math.sin(q) * 74, -Math.cos(q) * 74); c.rotate(q); c.fillStyle = INK; c.font = '19px "Playfair Display", serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, 0, 0); c.restore(); });
    const h = (q, l, w, col) => { c.save(); c.rotate(q * TAU); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 12); c.lineTo(0, -l); c.stroke(); c.restore(); };
    if (!o.nohands) { h(a[0], 42, 9, INK); h(a[1], 66, 6, INK); h(a[2], 74, 3, '#c22'); paint(ell(0, 0, 7), '#c99a3a', { lw: 3, sh: 0 }); }
    if (o.crack) { c.save(); for (const p of [[[18, -30], [40, -52], [52, -86]], [[18, -30], [-10, -48], [-40, -44], [-70, -60]], [[18, -30], [36, -4], [80, 14]], [[18, -30], [6, 10], [20, 44], [8, 84]]]) ln(p, 2.6, '#2a2433', 0.3); c.fillStyle = 'rgba(255,255,255,.3)'; c.fill(poly([[-70, -30], [-30, -78], [-8, -80], [-62, -10]], true, 0)); c.restore(); }
  }); amp = am;
}
/* ---------- AL ---------- feet at origin, about 660 tall */
function alHead(p) {
  const g = p.age || 0, skin = mixc('#eda673', '#aca79a', g * 1.1), dk = mixc('#c67d50', '#7d786e', g), tn = (p.turn || 0) * 30, op = p.mouth?.open || 0, jaw = op * 0.42;
  for (const q of [-1, 1]) paint(ell(q * lerp(134, 118, g) - tn * 0.35, 6, 26, 36), skin, { sh: 6, dot: 0 });
  const ck = lerp(0, 34, g), H = curve([[-112, -70], [-92, -140], [0, -166], [92, -140], [112, -70], [126 - ck * 0.7, 15], [140 - ck * 1.5, 80 + jaw * 0.5], [96 - ck * 0.7, 146 + jaw], [0, 162 + jaw], [-96 + ck * 0.7, 146 + jaw], [-140 + ck * 1.5, 80 + jaw * 0.5], [-126 + ck * 0.7, 15]]);
  paint(H, skin, { lw: 8, sh: 20 });
  c.save(); c.clip(H); c.globalAlpha = 0.6 * (1 - g); c.fillStyle = getDots(); c.fill(ell(tn * 0.7, 112 + jaw * 0.6, 118, 66)); c.globalAlpha = 1;
  if (g > 0.15) { c.fillStyle = `rgba(70,60,70,${g * 0.4})`; for (const q of [-1, 1]) c.fill(ell(q * 84 + tn * 0.6, 62, 24, 44)); }
  c.restore();
  // hair: side tufts + comb-over, strands drop at their own moment
  const hc = mixc('#2b1a17', '#a8a49c', g * 1.3);
  for (let i = 0; i < 11; i++) { const th = 0.28 + hash(i + 9) * 0.45, f = clamp((g - th) / 0.3), fy = f * f * 520, sway = Math.sin(f * 7 + i) * 40 * f; if (f >= 1) continue;
    c.globalAlpha = f > 0.8 ? (1 - f) * 5 : 1; at(sway, fy, f * (hash(i) - 0.5) * 3, 1, () => { if (i < 6) { const y = -148 + i * 13; ln([[-112, -62 + i * 4], [-72, y - 6 + i * 2], [10, y - 22 + i * 3], [88 - i * 6, y + 26 + i * 4]], 9, hc); } else { const q = i % 2 ? 1 : -1, y = -66 + (i - 6) * 13; cap([[q * 114 - tn * 0.3, y], [q * 136 - tn * 0.3, y + 14]], 15, hc, 3); } }); c.globalAlpha = 1; }
  // eyes
  const e = p.eyes || {}, sz = e.size || 1, lid = e.lid ?? 0.25, pr = (e.pr || 13);
  for (const q of [-1, 1]) { const x = q * 48 + tn, y = -34; c.fillStyle = dk; c.globalAlpha = 0.55; c.fill(ell(x, y + 16, 40, 40)); c.globalAlpha = 1; eye(x, y, 33 * sz, 38 * sz, e.x || 0, e.y || 0, pr, clamp(lid + (q > 0 ? e.sq || 0 : 0)), dk, { white: mixc('#fffdf0', '#d8d2b8', g), iris: mixc('#2a1a12', '#8a8a94', g) }); ln([[x - 26, y + 44 * sz], [x, y + 52 * sz], [x + 26, y + 44 * sz]], 4, dk); }
  const b = p.brow || {}; for (const q of [-1, 1]) { const y = -88 - (b.y || 0) + (q > 0 ? -(b.d || 0) : 0), a = (b.a || 0) * q; cap([[q * 18 + tn, y + a], [q * 50 + tn, y - 8], [q * 86 + tn, y - a + 4]], lerp(17, 8, g), hc, 3); }
  const m = p.mouth || {}; mouth(tn * 1.1, 98 + (m.y || 0), m.w || 56, op, m.cv ?? 8, { teeth: m.teeth ?? 'top', gold: 1, gone: p.gone, tcol: mixc('#f3e2b0', '#a89f86', g) });
  paint(curve([[tn * 1.4 - 14, -20], [tn * 1.4 + 14, -20], [tn * 1.5 + 34, 32], [tn * 1.5 + 14, 56], [tn * 1.5 - 14, 56], [tn * 1.5 - 34, 32]]), mixc('#e8895c', '#a09a8e', g), { sh: 9, dot: 0, lw: 6 });
  if (g > 0) { c.globalAlpha = clamp(g * 2.5); for (const q of [-1, 1]) { ln([[q * 44 + tn, 50], [q * 78 + tn, 78], [q * 80 + tn, 122]], 4.5, dk); ln([[q * 84 + tn, -44], [q * 106, -56]], 4, dk); ln([[q * 84 + tn, -30], [q * 108, -28]], 4, dk); } for (let i = 0; i < 3; i++) ln([[-60 + tn, -112 - i * 14], [0 + tn, -118 - i * 14], [60 + tn, -112 - i * 14]], 4, dk); c.globalAlpha = 1;
    const C = [[[-90, -120], [-60, -90], [-74, -60], [-50, -10]], [[70, -150], [52, -110], [78, -84], [66, -60]], [[110, 20], [80, 36], [92, 70], [60, 96]], [[-126, 30], [-92, 44], [-100, 82], [-66, 110]], [[-10, -166], [4, -130], [-14, -104], [0, -80]], [[-30, 160], [-18, 134], [-34, 118]], [[40, 158], [30, 140], [52, 124]]];
    C.forEach((q, i) => { const k = clamp((g - 0.35 - i * 0.07) / 0.2); if (k <= 0) return; const p2 = []; q.slice(0, 1 + Math.ceil(k * (q.length - 1))).forEach((v, j, A) => { if (j) p2.push([(v[0] + A[j - 1][0]) / 2 + (j % 2 ? 9 : -9), (v[1] + A[j - 1][1]) / 2]); p2.push(v); }); c.strokeStyle = '#3b3540'; c.lineWidth = 3.5; c.lineJoin = 'miter'; c.stroke(poly(p2, false, 0.3)); }); }
  for (let i = 0; i < 4 * (p.sweat || 0); i++) { const q = i % 2 ? 1 : -1, d = ((p.st || 0) * 0.5 + i * 0.27) % 1; at(q * (92 + i * 5) + tn * 0.4, -110 + d * 150, 0, 0.9 * Math.min(1, d * 5) * (1 - Math.max(0, d - 0.8) * 5), () => paint(curve([[0, -18], [11, 6], [0, 15], [-11, 6]]), '#a6e4ff', { sh: 0, lw: 4 })); }
}
function al(p) {
  const g = p.age || 0, sq = p.sq || 1, skin = mixc('#eda673', '#aca79a', g * 1.1), sl = mixc('#e6cf86', '#a59f8a', g * 0.7);
  at(p.x, p.y, p.rot || 0, [(p.s || 1) * (p.flip || 1) * (2 - sq), (p.s || 1) * sq], () => {
    if (!p.nolegs) { const w = p.walk; for (const q of [-1, 1]) { const a = w == null ? 0 : Math.sin(w * TAU + (q > 0 ? Math.PI : 0)), l = w == null ? 0 : Math.max(0, Math.cos(w * TAU + (q > 0 ? Math.PI : 0))); const fx = q * 34 + a * 62, fy = -14 - l * 34; cap([[q * 32, -130], [q * 34 + a * 40, -76 - l * 12], [fx, fy - 10]], 44, '#3a3f5c'); paint(curve([[fx - 26, fy + 14], [fx - 22, fy - 16], [fx + 14, fy - 14], [fx + 46, fy + 2], [fx + 46, fy + 14]]), '#4a2a1c', { sh: 5, dot: 0 }); } }
    const by = p.walk == null ? 0 : -Math.abs(Math.sin(p.walk * TAU)) * 14;
    at(0, by, p.lean || 0, 1, () => {
      const T = curve([[-78, -318], [0, -336], [78, -318], [104, -230], [108, -150], [70, -108], [0, -102], [-70, -108], [-108, -150], [-104, -230]]);
      paint(T, sl, { lw: 8, sh: 18 }); c.save(); c.clip(T); const v = mixc('#7a3b2b', '#5e5550', g); for (const q of [-1, 1]) paint(poly([[q * 30, -350], [q * 140, -350], [q * 140, -90], [q * 46, -90], [q * 26, -200]], true, 1), v, { sh: 0, lw: 6 }); for (let i = 0; i < 3; i++) { c.fillStyle = '#f2b92e'; c.beginPath(); c.arc(-38, -210 + i * 34, 6, 0, TAU); c.fill(); } c.restore(); c.strokeStyle = INK; c.lineWidth = 8; c.stroke(T);
      ln([[-40, -324], [-16, -270], [16, -270], [40, -324]], 9, INK); ln([[-40, -324], [-16, -270], [16, -270], [40, -324]], 5, '#f2b92e');
      const hd = p.head || {}; const doArm = (q, h) => { if (!h) return; const sx = q * 84, sy = -292; arm(sx, sy, h.x, h.y, h.b ?? q * 34, 46, sl); if (h.habs) h.habs(); if (h.hold) at(h.x, h.y, 0, 1, h.hold); hand(h.x, h.y, h.a || 0, h.pose || 'fist', skin, 1.12, { flip: q > 0 ? -1 : 1, age: g }); if (h.over) h.over(); };
      if (p.L?.back) doArm(-1, p.L); if (p.R?.back) doArm(1, p.R);
      at((hd.x || 0), -470 + (hd.y || 0), hd.r || 0, 1, () => alHead(p));
      if (p.L && !p.L.back) doArm(-1, p.L); if (p.R && !p.R.back) doArm(1, p.R);
      if (p.front) p.front();
    });
  });
}
/* ---------- HOST ---------- bust, head centre at origin */
function host(p) {
  const sk = '#93a876', bone = '#ece0bb', op = p.open || 0, tn = (p.turn || 0) * 24, t = p.t;
  at(p.x, p.y, 0, p.s || 1, () => {
    const br = Math.sin(t * 2.2) * 4;
    const B = curve([[-150, 205], [-250, 240 + br], [-330, 330 + br], [-370, 520], [-390, 900], [390, 900], [370, 520], [330, 330 + br], [250, 240 + br], [150, 205], [0, 190]]); paint(B, '#46285f', { lw: 9, sh: 26 });
    for (const q of [-1, 1]) { paint(poly([[q * 40, 235], [q * 140, 190], [q * 205, 300], [q * 150, 360], [q * 176, 410], [q * 40, 640]], true, 1.4), '#33194a', { sh: 10 }); ln([[q * 270, 330], [q * 262, 420], [q * 280, 480]], 5, '#2a1240'); }
    paint(poly([[-42, 240], [42, 240], [54, 660], [-54, 660]]), '#cfc6a4', { sh: 8 });
    for (const q of [-1, 1]) paint(curve([[0, 246], [q * 62, 216], [q * 72, 252], [q * 62, 286]]), '#b32035', { sh: 6, dot: 0 }); paint(ell(0, 250, 16, 18), '#b32035', { sh: 0 });
    at((p.hx || 0), (p.hy || 0), p.r || 0, 1, () => {
      for (let i = 0; i < 12; i++) { const q = i % 2 ? 1 : -1, k = Math.floor(i / 2), w = Math.sin(t * 1.6 + i) * 8; ln([[q * (120 + k * 4), -90], [q * (150 + k * 8) + w * 0.4, 20 + k * 10], [q * (135 + k * 12) + w, 150 + k * 22]], 13, INK); ln([[q * (120 + k * 4), -90], [q * (150 + k * 8) + w * 0.4, 20 + k * 10], [q * (135 + k * 12) + w, 150 + k * 22]], 6.5, k % 2 ? '#d9d6c4' : '#b6b2a0'); }
      cap([[0, 120], [0, 225]], 58, '#71855a');
      const jy = op * 62; // jaw
      c.fillStyle = '#2b0713'; c.fill(ell(tn, 100 + jy * 0.5, 88, 46 + jy * 0.6));
      if (op > 0.12) { c.fillStyle = '#a03850'; c.fill(ell(tn + 4, 138 + jy, 44, 22)); }
      paint(curve([[-104, 62 + jy * 0.5], [-92 + tn * 0.4, 118 + jy], [-58 + tn, 176 + jy], [tn, 196 + jy], [58 + tn, 176 + jy], [92 + tn * 0.4, 118 + jy], [104, 62 + jy * 0.5], [80 + tn, 128 + jy], [tn, 146 + jy], [-80 + tn, 128 + jy]]), sk, { sh: 12, lw: 8 });
      for (let i = -3; i <= 3; i++) { const x = i * 21 + tn, y = 138 + jy - Math.abs(i) ** 1.7 * 4.4; if (i === 2) continue; paint(poly([[x - 9, y + 6], [x - 8, y - 22], [x + 8, y - 24], [x + 9, y + 6]], true, 0.6), i === -1 ? '#d8bd6a' : bone, { lw: 4, sh: 0 }); }
      const H = curve([[-128, -110], [-70, -178], [0, -190], [70, -178], [128, -110], [150, -40], [128, 26], [112, 74], [70 + tn, 92], [tn, 104], [-70 + tn, 92], [-112, 74], [-128, 26], [-150, -40]]); paint(H, sk, { lw: 9, sh: 22 });
      c.save(); c.clip(H); paint(curve([[40, -200], [150, -150], [160, -60], [112, -74], [86, -110], [52, -120]]), bone, { lw: 6, sh: 0 }); ln([[92, -146], [104, -118], [94, -96]], 4); c.fillStyle = 'rgba(70,95,50,.5)'; for (let i = 0; i < 9; i++) c.fill(ell(-110 + hash(i) * 200, -120 + hash(i + 5) * 190, 6 + hash(i + 8) * 9)); c.restore(); c.strokeStyle = INK; c.lineWidth = 9; c.stroke(H);
      for (let i = -4; i <= 4; i++) { const x = i * 20 + tn, y = 92 - Math.abs(i) ** 1.6 * 4.2; if (i === -2) continue; paint(poly([[x - 9, y - 10], [x + 9, y - 10], [x + 8, y + 24 + (i === 3 ? 10 : 0)], [x - 7, y + 26]], true, 0.6), i === 1 ? '#d8bd6a' : bone, { lw: 4, sh: 0 }); }
      ln([[-104 + tn * 0.6, 48], [-70 + tn, 76], [tn, 90], [70 + tn, 76], [104 + tn * 0.6, 48]], 9, '#8c3a4a'); ln([[-108 + tn * 0.6, 42], [-72 + tn, 70], [tn, 84], [72 + tn, 70], [108 + tn * 0.6, 42]], 5);
      for (const q of [-1, 1]) { const x = q * 62 + tn, big = q < 0 ? 1.1 : 0.88; c.fillStyle = '#1d0d22'; c.fill(ell(x, -26, 50, 54)); glow(x, -26, 90, '#d8ff3a', 0.35); eye(x, -24, 34 * big, 35 * big, p.ex || 0, p.ey || 0, q < 0 ? 9 : 7, clamp((p.lid || 0) + (q > 0 ? p.wink || 0 : 0)), '#5c6d48', { white: '#f3f07a', iris: '#8c1010' }); cap([[x - q * 40, -72 - (p.brow || 0) + 14], [x, -88 - (p.brow || 0)], [x + q * 40, -78 - (p.brow || 0)]], 12, '#6b7d52', 4); }
      c.fillStyle = INK; c.fill(poly([[tn * 1.3, 8], [tn * 1.3 - 20, 46], [tn * 1.3 - 3, 40]])); c.fill(poly([[tn * 1.3 + 4, 8], [tn * 1.3 + 22, 44], [tn * 1.3 + 5, 40]]));
      at(6, -138, 0.09 + (p.hat || 0), 1, () => { paint(poly([[-112, -8], [-126, -236], [-40, -222], [30, -240], [124, -226], [108, -8]], true, 1.4), '#2c2038', { lw: 9, sh: 24 }); paint(poly([[-113, -52], [113, -52], [109, -10], [-111, -10]]), '#b32035', { sh: 8 }); paint(poly([[36, -190], [86, -196], [92, -146], [40, -140]]), '#5a7f4a', { sh: 0, lw: 5 }); for (let i = 0; i < 3; i++) ln([[34 + i * 20, -196], [36 + i * 20, -180]], 4); paint(ell(0, 0, 196, 27, 0, 14), '#2c2038', { lw: 9, sh: 8 }); });
    });
    if (p.front) p.front();
  });
}
/* ---------- OLD WOMAN ---------- feet at origin, ~560 tall */
function woman(p) {
  const sk = '#f0c3a0', t = p.t || 0;
  at(p.x, p.y, 0, [(p.s || 1) * (p.flip || 1), p.s || 1], () => {
    const by = p.walk == null ? 0 : -Math.abs(Math.sin(p.walk * TAU)) * 9;
    for (const q of [-1, 1]) { const a = p.walk == null ? 0 : Math.sin(p.walk * TAU + (q > 0 ? Math.PI : 0)) * 22; paint(curve([[q * 34 - 26 + a, -4], [q * 34 - 20 + a, -26], [q * 34 + 14 + a, -24], [q * 34 + 36 + a, -4]]), '#4b3047', { sh: 4, dot: 0 }); }
    at(0, by, 0, 1, () => {
      paint(curve([[-60, -290], [60, -290], [112, -150], [128, -18], [0, -8], [-128, -18], [-112, -150]]), '#4f6d8f', { lw: 8, sh: 20 });
      const S = curve([[-52, -318], [52, -318], [122, -236], [130, -150], [60, -168], [0, -112], [-60, -168], [-130, -150], [-122, -236]]); paint(S, '#8a4a8f', { lw: 8, sh: 16 }); for (let i = 0; i < 9; i++) ln([[-120 + i * 30, -160 + (i % 2) * 6 + 44 * (1 - Math.abs(i - 4) / 4)], [-122 + i * 30, -134 + 44 * (1 - Math.abs(i - 4) / 4)]], 5, '#6a2f70');
      hourBrooch();
      const doArm = (q, h) => { if (!h) return; arm(q * 74, -262, h.x, h.y, h.b ?? q * 24, 40, '#4f6d8f'); if (h.habs) h.habs(); if (h.hold) at(h.x, h.y, 0, 1, h.hold); hand(h.x, h.y, h.a || 0, h.pose || 'fist', sk, 0.9, { flip: q > 0 ? -1 : 1 }); if (h.over) h.over(); };
      const h = p.head || {}; if (p.L?.back) doArm(-1, p.L); if (p.R?.back) doArm(1, p.R);
      at(h.x || 0, -398 + (h.y || 0), h.r || 0, 1, () => {
        paint(ell(0, -138, 52, 44), '#d9d4de', { sh: 10 }); ln([[-26, -140], [0, -160], [26, -138]], 4, '#9b94a6'); paint(ell(0, -18, 134, 122), '#d9d4de', { lw: 8, sh: 14 });
        paint(curve([[-106, -34], [-70, -84], [0, -66], [70, -84], [106, -34], [108, 30], [66, 88], [0, 104], [-66, 88], [-108, 30]]), sk, { lw: 7, sh: 15 });
        c.fillStyle = 'rgba(240,110,110,.45)'; for (const q of [-1, 1]) c.fill(ell(q * 72, 36, 22, 15));
        const e = p.eyes || {}; for (const q of [-1, 1]) { const x = q * 44, y = -8; if (e.happy) ln([[x - 22, y + 6], [x, y - 14], [x + 22, y + 6]], 8); else eye(x, y, 26, 27, e.x || 0, e.y || 0, 11, clamp((e.lid ?? 0.1) + (q > 0 ? p.wink || 0 : 0)), '#dba988', { iris: e.gold ? '#d79312' : '#4a6a9a', water: e.water, happy: 1 }); c.strokeStyle = INK; c.lineWidth = 11; c.stroke(ell(x, y, 38, 38, 0, 14)); c.strokeStyle = '#e0b040'; c.lineWidth = 5; c.stroke(ell(x, y, 38, 38, 0, 14)); if (e.glint) { c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 7; const g = lerp(-34, 34, e.glint); c.beginPath(); c.moveTo(x + g - 8, y + 20); c.lineTo(x + g + 8, y - 20); c.stroke(); }
          ln([[x - 24, -62 - (p.brow || 0) * (q < 0 ? 0.2 : 1)], [x, -68 - (p.brow || 0) * 0.7], [x + 24, -62 - (p.brow || 0) * (q < 0 ? 1 : 0.2)]], 9, '#a9a3b2'); ln([[q * 34, 46], [q * 56, 62]], 4, '#c08a68');
          if (e.tears) for (let i = 0; i < 2; i++) { const d = (t * 0.9 + i * 0.5 + (q > 0 ? 0.25 : 0)) % 1; at(x + q * 10, 26 + d * 90, 0, 0.9 * Math.min(1, d * 4), () => paint(curve([[0, -16], [10, 6], [0, 14], [-10, 6]]), '#8fdcff', { sh: 0, lw: 4 })); } }
        paint(ell(0, 28, 16, 18), '#e6a585', { sh: 4, dot: 0, lw: 5 }); mouth(0, 64, p.mw || 30, p.mo || 0, p.mc ?? 10, { teeth: 'top' });
      });
      if (p.L && !p.L.back) doArm(-1, p.L); if (p.R && !p.R.back) doArm(1, p.R); if (p.front) p.front();
    });
  });
  function hourBrooch() { c.fillStyle = '#ffc933'; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(-15, -262); c.lineTo(15, -262); c.lineTo(-15, -222); c.lineTo(15, -222); c.closePath(); c.fill(); c.stroke(); }
}
const crowbar = (x, y, a, s = 1) => at(x, y, a, s, () => { cap([[0, 120], [0, -110], [10, -140], [38, -146], [52, -124]], 15, '#5f6f86', 5); ln([[-3, 100], [-3, -100]], 4, '#a8b8cc'); });
const bag = (x, y, s, full = 1, o = {}) => at(x, y, o.rot || 0, [s * (2 - (o.sq || 1)), s * (o.sq || 1)], () => { const h = 50 + full * 70; ln([[-50, -h + 14], [0, -h - 66], [50, -h + 14]], 22, INK); ln([[-50, -h + 14], [0, -h - 66], [50, -h + 14]], 11, '#6a5332'); if (full > 0.3) for (let i = 0; i < 6; i++) bill(-62 + i * 25, -h - 4 - hash(i) * 16, -0.6 + hash(i + 3) * 1.2, 0.72); paint(curve([[-118, 0], [-128, -h * 0.6], [-84, -h], [84, -h], [128, -h * 0.6], [118, 0]]), '#5d6b3c', { lw: 8, sh: 16 }); ln([[-84, -h + 6], [0, -h + 16], [84, -h + 6]], 6); paint(ell(0, -h * 0.42, 34, 30), '#e8dfc0', { sh: 0, lw: 5 }); text('$', 0, -h * 0.42, 44, INK, { lw: 0 }); });
const bill = (x, y, a, s = 1) => at(x, y, a, s, () => { paint(rect(-44, -21, 88, 42, 0.6), '#9fca86', { sh: 4, dot: 0, lw: 4.5 }); c.strokeStyle = '#4b7a46'; c.lineWidth = 3; c.strokeRect(-36, -14, 72, 28); c.fillStyle = '#4b7a46'; c.beginPath(); c.arc(0, 0, 9, 0, TAU); c.fill(); });
const gem = (x, y, s, a = 0, col = '#bdf3ff') => at(x, y, a, s, () => { paint(poly([[-24, -10], [-13, -24], [13, -24], [24, -10], [0, 24]], true, 0.4), col, { sh: 5, dot: 0, lw: 4.5 }); ln([[-24, -10], [24, -10]], 3, INK, 0); ln([[-9, -10], [0, 22], [9, -10]], 3, INK, 0); });
const star = (x, y, r, a = 1) => { c.save(); c.globalAlpha *= a; c.fillStyle = '#fff'; c.beginPath(); for (let i = 0; i < 8; i++) { const q = (i / 8) * TAU, R = i % 2 ? r * 0.16 : r; c.lineTo(x + Math.sin(q) * R, y - Math.cos(q) * R); } c.fill(); c.restore(); };
const receipt = (x, y, a, s = 1, o = {}) => at(x, y, a, s, () => { paint(poly([[-46, -70], [46, -70], [46, 62], [31, 72], [15, 62], [0, 72], [-15, 62], [-31, 72], [-46, 62]], true, 0.8), '#f2e9cf', { sh: 6, dot: 0, lw: 5 }); text('AL’S PAWN', 0, -50, 19, '#8a2a2a', { lw: 0 }); for (let i = 0; i < 2; i++) ln([[-32, -28 + i * 13], [26 - i * 12, -28 + i * 13]], 3.5, '#a89f88', 0); text('PAID $5', 0, 22, 27, '#b32035', { lw: 0, rot: -0.12 }); });
/* ash pile */
const ash = (x, y, w, h) => { if (h < 2) return; paint(curve([[x - w, y], [x - w * 0.6, y - h * 0.45], [x - w * 0.15, y - h], [x + w * 0.2, y - h * 0.86], [x + w * 0.62, y - h * 0.4], [x + w, y], [x, y + 6]]), '#b7b2ad', { lw: 6, sh: 12 }); for (let i = 0; i < 10; i++) { c.fillStyle = '#8d8889'; c.beginPath(); c.arc(x + (hash(i) - 0.5) * w * 1.1, y - hash(i + 4) * h * 0.45, 3 + hash(i + 2) * 3, 0, TAU); c.fill(); } };
/* offscreen cache for still backgrounds */
const cache = {};
const cached = (key, x, y, w, h, f, res = 1.2) => { if (!cache[key]) { const k = document.createElement('canvas'); k.width = w * res; k.height = h * res; const old = c, od = dots; c = k.getContext('2d'); c.scale(res, res); c.translate(-x, -y); boil(null); f(); c = old; dots = od; cache[key] = k; } c.drawImage(cache[key], x, y, w, h); };
const layer = (key) => { if (!cache[key]) { const k = document.createElement('canvas'); k.width = 1080; k.height = 1920; cache[key] = k; } return cache[key]; };
const onLayer = (key, f) => { const k = layer(key), old = c, od = dots; c = k.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 1080, 1920); f(); c = old; dots = od; return k; };
/* camera: world point (x,y) sits at the centre of the safe band */
const cam = (x, y, z, r, f) => { c.save(); c.translate(540, 760); c.rotate(r || 0); c.scale(z, z); c.translate(-x, -y); f(); c.restore(); };
const full = (col, a = 1, op = 'source-over') => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = a; c.globalCompositeOperation = op; c.fillStyle = col; c.fillRect(0, 0, 1080, 1920); c.restore(); };
const freeze = (k) => { if (k <= 0) return; full('#808080', 0.82 * k, 'saturation'); full('#8fb8ea', 0.75 * k, 'multiply'); full('#0c1a3a', 0.5 * k, 'screen'); };
const vignette = (x, y, r0, r1, col = '#1a0a30', a = 0.85) => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'multiply'; c.globalAlpha = a; const g = c.createRadialGradient(x, y, r0, x, y, r1); g.addColorStop(0, '#fff'); g.addColorStop(1, col); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); c.restore(); };
const shake = (t, t0, d, a) => (t < t0 || t > t0 + d ? [0, 0] : [noise(t * 34, 1) * a * (1 - (t - t0) / d), noise(t * 34, 2) * a * (1 - (t - t0) / d)]);
/* mouth openness from the recorded voice */
const talk = (t, cues) => { for (const [id, t0] of cues) { const v = (window.OT_VOICE || {})[id]; if (!v) continue; const f = (t - t0) * 30; if (f >= 0 && f < v.length - 1) { const i = Math.floor(f); return lerp(v[i], v[i + 1], f - i); } } return 0; };
/* mount: a gsap tween writes scene time to a setter, so any seek draws exactly that frame */
const mount = (id, canvasId, dur, draw) => { const cv = document.getElementById(canvasId), g = cv.getContext('2d'); cv.width = 1080; cv.height = 1920; const go = (t) => { c = g; RIM = null; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, 1080, 1920); boil(t); draw(t, c); }; const box = { _t: 0, get t() { return this._t; }, set t(v) { this._t = v; go(v); } }; const tl = gsap.timeline({ paused: true }); tl.fromTo(box, { t: 0 }, { t: dur, duration: dur, ease: 'none' }, 0); window.__timelines = window.__timelines || {}; window.__timelines[id] = tl; go(0); if (document.fonts) Promise.all([document.fonts.load('20px Bangers'), document.fonts.load('20px Creepster')]).then(() => go(box._t)); return tl; };
Object.assign(O, { TAU, INK, clamp, lerp, hash, noise, E, K, mixc, boil, curve, poly, ell, rect, paint, ln, cap, at, glow, text, mouth, eye, hand, arm, hourglass, clock, al, alHead, host, woman, crowbar, bag, bill, gem, star, receipt, ash, cached, onLayer, cam, full, freeze, vignette, shake, talk, mount, rim: (r) => (RIM = r), ctx: () => c });
})();
