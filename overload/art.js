// OVERLOAD: all drawings. 80s cel rules: flat fills, hard shadow/highlight shapes, coloured outlines; painted metal with soft gradients.
'use strict';
const W = 1080, H = 1920;
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const sm = t => { t = cl(t); return t * t * (3 - 2 * t); };
const eo = t => 1 - Math.pow(1 - cl(t), 3);
const seg = (t, a, b) => cl((t - a) / (b - a));
const on = (t, fps) => Math.floor(t * fps + 1e-6) / fps;         // hold drawings on twos / threes
const rnd = s => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

function P(fn) { const p = new Path2D(); fn(p); return p; }
function poly(pts, close = true) { return P(p => { pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); if (close) p.closePath(); }); }
function ell(x, y, rx, ry, rot = 0) { return P(p => p.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2)); }
// smooth closed shape through points: [x,y] curve point, [x,y,1] sharp corner
function blob(pts, close = true) {
  return P(p => {
    const n = pts.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const s = pts[0][2] ? pts[0] : mid(pts[n - 1], pts[0]); p.moveTo(s[0], s[1]);
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; if (!close && i === n - 1) break;
      if (a[2]) { if (b[2]) p.lineTo(b[0], b[1]); else { const m = mid(a, b); p.lineTo(m[0], m[1]); } }
      else { const e = b[2] ? b : mid(a, b); p.quadraticCurveTo(a[0], a[1], e[0], e[1]); } }
    if (close) p.closePath();
  });
}
const BIG = 6000;
function crescent(g, path, dx, dy, col) {           // part of `path` not covered by the path shifted by (dx,dy)
  g.save(); g.clip(path); const q = new Path2D(); q.rect(-BIG, -BIG, BIG * 2, BIG * 2); q.addPath(path, new DOMMatrix([1, 0, 0, 1, dx, dy])); g.fillStyle = col; g.fill(q, 'evenodd'); g.restore();
}
function cel(g, path, o) {
  g.fillStyle = o.fill; g.fill(path);
  if (o.shade) crescent(g, path, o.sx ?? -10, o.sy ?? -12, o.shade);
  if (o.hi) crescent(g, path, o.hx ?? 7, o.hy ?? 8, o.hi);
  if (o.rim) crescent(g, path, o.rx ?? -4, o.ry ?? 3, o.rim);
  if (o.line) { g.strokeStyle = o.line; g.lineWidth = o.lw ?? 3.5; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(path); }
}
function stroke(g, pts, col, w) { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  if (pts.length === 3) g.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]); else if (pts.length === 4) g.bezierCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1], pts[3][0], pts[3][1]); else for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.stroke(); }
// a tapered limb through a polyline of [x,y,halfWidth]
function tube(pts) {
  const L = [], R = [];
  for (let i = 0; i < pts.length; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)]; let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const d = Math.hypot(nx, ny) || 1; nx /= d; ny /= d;
    L.push([pts[i][0] + nx * pts[i][2], pts[i][1] + ny * pts[i][2]]); R.push([pts[i][0] - nx * pts[i][2], pts[i][1] - ny * pts[i][2]]); }
  return blob([[...L[0], 1], ...L.slice(1, -1), [...L[L.length - 1], 1], [...R[R.length - 1], 1], ...R.slice(1, -1).reverse(), [...R[0], 1]]);
}

// ---------- colour ----------
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, k) => { const p = hex(a), q = hex(b); return '#' + p.map((v, i) => Math.round(lerp(v, q[i], k)).toString(16).padStart(2, '0')).join(''); };
const mixM = (A, B, k) => Object.fromEntries(Object.keys(A).map(q => [q, mix(A[q], B[q] || A[q], k)]));
const MAR = { skin: '#b07a55', skinS: '#7d4b41', skinH: '#dba87e', line: '#381a24', hair: '#2c2236', hairS: '#17101f', hairH: '#6a608c', hairL: '#130b1a', coat: '#dfa534', coatS: '#a0652f', coatH: '#f8d470', coatL: '#4a2519', trim: '#eef6e6',
  tee: '#e3ebe0', teeS: '#9fb7b2', teeL: '#33434e', jean: '#40597a', jeanS: '#283a58', jeanL: '#141c32', boot: '#65463a', bootS: '#3d282d', white: '#f7faf0', iris: '#4a2c22', lip: '#8d4a48' };
const GRD = { skin: '#eebd98', skinS: '#c48468', skinH: '#ffe0c2', line: '#5c2c2a', hair: '#b9b6bd', hairS: '#85828f', hairH: '#e6e4ea', hairL: '#3c3946', coat: '#33508e', coatS: '#203363', coatH: '#5f80c4', coatL: '#101a3a', trim: '#f0c44c',
  tee: '#dfe7f4', teeS: '#a3b2d0', teeL: '#223', jean: '#26345e', jeanS: '#182242', jeanL: '#0c1228', boot: '#2c2530', bootS: '#17121c', white: '#fbfaf4', iris: '#46597a', lip: '#a8564e' };
GRD.teeL = '#222a44';
const PALE = { ...GRD, skin: '#cfd0c4', skinS: '#8f98a0', skinH: '#eff0e8', line: '#3c3a4c', lip: '#8c8a92' };

// ---------- red dot-matrix readout ----------
const DOT = { 0: '0E1113151911110E', 1: '040C04040404040E', 2: '0E11010204081F', 3: '1F02040201110E', 4: '02060A121F0202', 5: '1F101E0101110E', 6: '0608101E11110E', 7: '1F010204080808', 8: '0E11110E11110E', 9: '0E11110F01020C', L: '1010101010101F',
  O: '0E11111111110E', V: '11111111110A04', E: '1F10101E10101F', R: '1E11111E141211', A: '0E11111F111111', D: '1C12111111121C', B: '1E11111E11111E', S: '0F10100E01011E', ' ': '00000000000000' };
DOT[0] = '0E11131519110E'; DOT[1] = '040C040404040E';
function dots(g, e, txt, x, y, p, col, dim) {        // x,y = left/top; p = dot pitch
  [...txt].forEach((ch, c) => { const d = DOT[ch] || DOT[' '];
    for (let r = 0; r < 7; r++) { const bits = parseInt(d.substr(r * 2, 2), 16); for (let b = 0; b < 5; b++) { const lit = bits >> (4 - b) & 1; if (!lit && !dim) continue;
      const px = x + (c * 6 + b + .5) * p, py = y + (r + .5) * p; g.fillStyle = lit ? col : dim; g.beginPath(); g.arc(px, py, p * .43, 0, 7); g.fill();
      if (lit && e) { e.fillStyle = col; e.fillRect(px - p / 2, py - p / 2, p, p); } } } });
}
const RED = '#ff3b30';
function ledSmall(g, e, s, o = {}) {                 // the readout as seen in the car (s = {floor, weight, over})
  const x = 322, y = 474, w = 436, h = 168;
  g.fillStyle = '#20262a'; g.beginPath(); g.roundRect(x - 12, y - 12, w + 24, h + 24, 14); g.fill(); g.strokeStyle = '#0d1216'; g.lineWidth = 5; g.stroke();
  g.fillStyle = '#120306'; g.beginPath(); g.roundRect(x, y, w, h, 8); g.fill();
  g.fillStyle = '#d2473f'; g.font = '700 30px "Barlow SC"'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('FLOOR', x + 20, y + 28); g.fillText('WEIGHT', x + 178, y + 28); g.fillText('LBS', x + 382, y + 130);
  stroke(g, [[x + 158, y + 16], [x + 158, y + h - 16]], '#5a1518', 4);
  const f = s.floor.padStart(2, ' '); dots(g, e, f.length > 2 ? f : f, x + 18, y + 54, 11.4, RED, '#33090c'); dots(g, e, String(s.weight).padStart(3, ' '), x + 176, y + 54, 11.4, RED, '#33090c');
}
function ledBig(g, e, s, t) {                        // full-frame close-up of the readout
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#5f716f'); gr.addColorStop(.5, '#8aa09a'); gr.addColorStop(1, '#4a5a5c'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const R = rnd(12); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${R() > .5 ? '255,255,255' : '20,40,44'},.05)`; g.fillRect(R() * W, R() * H, 2, 60 + R() * 260); }
  cel(g, P(p => p.roundRect(70, 250, 940, 1180, 34)), { fill: '#333d42', shade: '#1c2327', hi: '#6b7a7c', line: '#0c1114', lw: 7, sx: -16, sy: -16 });
  g.fillStyle = '#120306'; g.beginPath(); g.roundRect(120, 300, 840, 1080, 18); g.fill();
  for (const [x, y] of [[96, 276], [984, 276], [96, 1404], [984, 1404]]) { g.fillStyle = '#93a5a2'; g.fill(ell(x, y, 13, 13)); stroke(g, [[x - 8, y - 6], [x + 8, y + 6]], '#222b2e', 4); }
  g.fillStyle = '#d2473f'; g.font = '700 74px "Barlow SC"'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('FLOOR', 180, 376); g.fillText('WEIGHT', 180, 856); g.fillText('LBS', 780, 1320);
  stroke(g, [[160, 790], [920, 790]], '#5a1518', 6);
  dots(g, e, s.floor.padStart(2, ' '), 380, 440, 42, RED, '#2c080b'); dots(g, e, String(s.weight).padStart(3, ' '), 180, 920, 41, RED, '#2c080b');
  if (s.lampK != null) overLamp(g, e, 540, 1590, 760, 150, s.lampK);
}
function overLamp(g, e, x, y, w, h, k) {
  cel(g, P(p => p.roundRect(x - w / 2, y - h / 2, w, h, h * .2)), { fill: mix('#4a1216', '#ff3a2a', k), shade: mix('#2a080c', '#b81a1c', k), hi: mix('#7a2a2a', '#ffb090', k), line: '#1c0508', lw: 5, sx: -6, sy: -8 });
  g.font = `700 ${h * .66}px "Barlow SC"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = mix('#8a3a34', '#fff2d8', k); g.fillText('OVERLOAD', x, y + 3);
  if (e && k > .05) { e.save(); e.globalAlpha = k * .8; e.fillStyle = '#ff2a1c'; e.fillRect(x - w / 2, y - h / 2, w, h); e.restore(); }
}

// ---------- the car: a tall steel box seen from its own doors. q = how far the walls have squeezed in ----------
const XF = -130, YT = -230, YB = 2080, WT = 450, WB = 1500;
const carGeo = q => { const xl = 258 + 104 * q; return { xl, xr: W - xl,
  side: (d, p, v) => [d < 0 ? lerp(XF + 110 * q, xl, p) : W - lerp(XF + 110 * q, xl, p), lerp(lerp(YT, YB, v), lerp(WT, WB, v), p)],
  ceil: (fx, p) => [lerp(lerp(XF + 110 * q, W - XF - 110 * q, fx), lerp(xl, W - xl, fx), p), lerp(YT, WT, p)],
  floor: (fx, p) => [lerp(lerp(XF + 110 * q, W - XF - 110 * q, fx), lerp(xl, W - xl, fx), p), lerp(YB, WB, p)] }; };
const carC = new Map();
function paintCar(q = 0) {
  const key = Math.round(q * 12); if (carC.has(key)) return carC.get(key); q = key / 12;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), G = carGeo(q), R = rnd(404), { xl, xr } = G;
  const quad = (a, b, c2, d, fill) => { g.fillStyle = fill; g.fill(poly([a, b, c2, d])); };
  // side walls: brushed steel, a painted gradient each
  for (const d of [-1, 1]) { const gr = g.createLinearGradient(d < 0 ? 0 : W, 0, d < 0 ? xl : xr, 0); gr.addColorStop(0, d < 0 ? '#2c3d42' : '#27363c'); gr.addColorStop(1, d < 0 ? '#5f7a77' : '#526c6b');
    quad(G.side(d, 0, 0), G.side(d, 1, 0), G.side(d, 1, 1), G.side(d, 0, 1), gr); }
  const bg = g.createLinearGradient(0, WT, 0, WB); bg.addColorStop(0, '#a9c4b6'); bg.addColorStop(.32, '#86a49b'); bg.addColorStop(.8, '#587472'); bg.addColorStop(1, '#3f5658'); g.fillStyle = bg; g.fillRect(xl, WT, xr - xl, WB - WT);
  const cg = g.createLinearGradient(0, 0, 0, WT); cg.addColorStop(0, '#8fa79c'); cg.addColorStop(1, '#5c7470'); quad(G.ceil(0, 0), G.ceil(1, 0), G.ceil(1, 1), G.ceil(0, 1), cg);
  const fg = g.createLinearGradient(0, WB, 0, H); fg.addColorStop(0, '#4c4740'); fg.addColorStop(1, '#25211f'); quad(G.floor(0, 0), G.floor(1, 0), G.floor(1, 1), G.floor(0, 1), fg);
  // brushed streaks and stains
  g.save(); g.beginPath(); g.rect(xl, WT, xr - xl, WB - WT); g.clip();
  for (let i = 0; i < 170; i++) { g.fillStyle = `rgba(${R() > .5 ? '230,255,240' : '14,34,40'},${.03 + R() * .05})`; g.fillRect(xl + R() * (xr - xl), WT + R() * 900, 1 + R() * 2, 80 + R() * 420); }
  // the light from the tube: a hard-edged painted fall-off on the wall
  g.fillStyle = 'rgba(222,255,226,.17)'; g.fill(poly([[xl, WT], [xr, WT], [xr - 60, 1010], [540, 1130], [xl + 60, 1010]])); g.fillStyle = 'rgba(6,18,28,.3)'; g.fill(poly([[xl, WB], [xl, 1190], [540, 1330], [xr, 1190], [xr, WB]])); g.restore();
  const L = '#1d2c33', seam = (a, b, w = 5) => { stroke(g, [a, b], L, w); stroke(g, [[a[0] + 5, a[1]], [b[0] + 5, b[1]]], 'rgba(214,240,226,.28)', 2.5); };
  // back wall panels
  for (const f of [1 / 3, 2 / 3]) seam([lerp(xl, xr, f), WT], [lerp(xl, xr, f), WB]);
  seam([xl, 1360], [xr, 1360], 5); g.fillStyle = 'rgba(12,26,32,.35)'; g.fillRect(xl, 1362, xr - xl, WB - 1362);
  for (const d of [-1, 1]) { for (const p of [.28, .62]) seam(G.side(d, p, 0), G.side(d, p, 1)); const a = G.side(d, 0, .867), b = G.side(d, 1, .867); seam(a, b);
    g.fillStyle = 'rgba(8,18,24,.34)'; g.fill(poly([a, b, G.side(d, 1, 1), G.side(d, 0, 1)])); }
  // ceiling seams, floor lino tiles
  for (const f of [.2, .8]) seam(G.ceil(f, 0), G.ceil(f, 1), 4);
  for (let r = 0; r < 7; r++) for (let k = 0; k < 6; k++) { const p0 = 1 - Math.pow((r) / 7, 1.4), p1 = 1 - Math.pow((r + 1) / 7, 1.4); if ((r + k) % 2) { g.fillStyle = 'rgba(150,140,112,.17)'; g.fill(poly([G.floor(k / 6, p0), G.floor((k + 1) / 6, p0), G.floor((k + 1) / 6, p1), G.floor(k / 6, p1)])); } }
  for (let i = 0; i < 26; i++) { const x = 180 + R() * 700, y = WB + 40 + R() * 300; stroke(g, [[x, y], [x + 20 + R() * 60, y - 8 + R() * 16]], 'rgba(12,8,12,.4)', 2 + R() * 3); }
  // key scratches in the paint
  for (let i = 0; i < 34; i++) { const x = xl + 20 + R() * (xr - xl - 40), y = 900 + R() * 430; stroke(g, [[x, y], [x + (R() - .5) * 46, y + 20 + R() * 70]], R() > .4 ? 'rgba(224,246,234,.34)' : 'rgba(20,38,44,.4)', 2); }
  // hard outlines of the box
  for (const [a, b] of [[G.side(-1, 0, 0), G.side(-1, 1, 0)], [G.side(1, 0, 0), G.side(1, 1, 0)], [G.side(-1, 0, 1), G.side(-1, 1, 1)], [G.side(1, 0, 1), G.side(1, 1, 1)]]) stroke(g, [a, b], L, 7);
  g.strokeStyle = L; g.lineWidth = 7; g.strokeRect(xl, WT, xr - xl, WB - WT);
  // handrail
  for (const d of [-1, 1]) { const a = G.side(d, 0, .585), b = G.side(d, 1, .585); stroke(g, [[a[0], a[1] + 14], [b[0], b[1] + 14]], 'rgba(8,18,24,.4)', 14); stroke(g, [a, b], L, 26); stroke(g, [a, b], '#8fa9a3', 17); stroke(g, [[a[0], a[1] - 4], [b[0], b[1] - 4]], '#dcefe2', 5); }
  const ry = lerp(WT, WB, .585); stroke(g, [[xl, ry + 15], [xr, ry + 15]], 'rgba(8,18,24,.4)', 12); stroke(g, [[xl, ry], [xr, ry]], L, 25); stroke(g, [[xl, ry], [xr, ry]], '#a5bfb6', 16); stroke(g, [[xl, ry - 4], [xr, ry - 4]], '#eafbee', 4);
  // load plate
  g.fillStyle = '#cdbf8d'; g.strokeStyle = L; g.lineWidth = 4; g.beginPath(); g.roundRect(462, 676, 156, 74, 6); g.fill(); g.stroke(); g.fillStyle = '#33291f'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 24px "Barlow SC"'; g.fillText('MAX LOAD', 540, 698); g.font = '700 31px "Barlow SC"'; g.fillText('700 LBS', 540, 729);
  // the control panel on the right wall
  const cp = (u, v) => { const p = lerp(.42, .84, u), a = G.side(1, p, lerp(.5, .72, v)); return a; };
  const pp = poly([cp(0, 0), cp(1, 0), cp(1, 1), cp(0, 1)]); cel(g, pp, { fill: '#9fb4ac', shade: '#6d827e', line: L, lw: 5, sx: 6, sy: -8 });
  for (let r = 0; r < 5; r++) for (let k = 0; k < 2; k++) { const a = cp(.3 + k * .4, .36 + r * .13); g.fillStyle = '#f2edd2'; g.strokeStyle = L; g.lineWidth = 3; const q2 = ell(a[0], a[1], 10, 13); g.fill(q2); g.stroke(q2); }
  for (let r = 0; r < 4; r++) stroke(g, [cp(.22, .08 + r * .055), cp(.78, .08 + r * .055)], '#6b5320', 5);
  carC.set(key, c); return c;
}
// tube light, hatch: drawn live
function tubeLight(g, e, k, q = 0) {
  const G = carGeo(q), a = poly([G.ceil(.24, .335), G.ceil(.76, .335), G.ceil(.76, .455), G.ceil(.24, .455)]);
  g.fillStyle = '#26343a'; g.fill(a); g.strokeStyle = '#1d2c33'; g.lineWidth = 5; g.stroke(a);
  const b = poly([G.ceil(.27, .365), G.ceil(.73, .365), G.ceil(.73, .43), G.ceil(.27, .43)]); g.fillStyle = mix('#4a5a5c', '#f8fff0', k); g.fill(b); if (e && k > .05) { e.save(); e.globalAlpha = k * .85; e.fillStyle = '#d6ffe0'; e.fill(b); e.restore(); }
}
function hatch(g, e, o = {}) {                      // dent 0..1, drop 0..1 (pushed down, dark crack above), eyes 0..1
  const G = carGeo(o.q || 0), L = '#1d2c33', A = G.ceil(.33, .53), B = G.ceil(.67, .53), C = G.ceil(.67, .87), D = G.ceil(.33, .87);
  const fr = poly([G.ceil(.31, .51), G.ceil(.69, .51), G.ceil(.69, .89), G.ceil(.31, .89)]); g.fillStyle = '#4d625f'; g.fill(fr); g.strokeStyle = L; g.lineWidth = 6; g.stroke(fr);
  g.fillStyle = '#020308'; g.fill(poly([A, B, C, D]));
  const drop = o.drop || 0, up = 118 * drop;        // hinged at the far edge: the near edge swings down, opening a crack at the top
  if (drop > 0 && o.eyes > 0) {
    g.save(); g.beginPath(); g.moveTo(...A); g.lineTo(...B); g.lineTo(...C); g.lineTo(...D); g.clip();
    const y = A[1] + 40, op = o.eyes, y2 = y + 54;   // a face pressed to the crack: bone skin lost in the dark, eyes wide, the smile kind
    g.fillStyle = `rgba(40,40,56,${op})`; g.fill(blob([[540, y - 66], [622, y - 52], [646, y + 30], [600, y + 112], [540, y + 130], [480, y + 112], [434, y + 30], [458, y - 52]]));
    g.fillStyle = `rgba(142,142,156,${op})`; g.fill(blob([[540, y - 46], [596, y - 36], [622, y + 28], [582, y + 110], [540, y + 120], [498, y + 110], [458, y + 28], [484, y - 36]]));
    for (const d of [-1, 1]) { const x = 540 + d * 38; g.fillStyle = `rgba(16,12,26,${op})`; g.fill(ell(x, y + 1, 29, 25)); const w = ell(x, y + 2, 19, 17 * op); g.fillStyle = '#fbfdff'; g.fill(w); g.fillStyle = '#05030a'; g.fill(ell(x - d * 1, y + 8, 5, 5.5)); stroke(g, [[x - 22, y + 24], [x, y + 17], [x + 22, y + 24]], '#5c5a70', 4); e.fillStyle = `rgba(215,230,255,${.6 * op})`; e.fill(ell(x, y + 2, 17, 15)); }
    const sm2 = P(p => { p.moveTo(486, y2 - 12); p.quadraticCurveTo(540, y2 + 34, 594, y2 - 12); p.quadraticCurveTo(540, y2 + 8, 486, y2 - 12); }); g.fillStyle = '#f1eee0'; g.fill(sm2); g.strokeStyle = '#1a1220'; g.lineWidth = 4; g.stroke(sm2); for (let i = -4; i <= 4; i++) stroke(g, [[540 + i * 10, y2 - 6 + 8 - Math.abs(i) * 1.6], [540 + i * 10, y2 + 13 - i * i * .9]], '#5a5060', 2); for (const d of [-1, 1]) stroke(g, [[540 + d * 58, y2 - 22], [540 + d * 64, y2 - 10], [540 + d * 57, y2 + 2]], '#5c5a70', 3.5);
    g.restore();
  }
  const a = [A[0] - 4 * drop, A[1] + up], b = [B[0] + 4 * drop, B[1] + up], c = [C[0] + 26 * drop, C[1] + 46 * drop], d = [D[0] - 26 * drop, D[1] + 46 * drop], pl = poly([a, b, c, d]);
  cel(g, pl, { fill: '#7d968e', shade: '#5a716d', hi: '#b4cbbf', line: L, lw: 6, sx: -14, sy: -10, hx: 5, hy: 6 });
  const cx = 540, cy = (a[1] + c[1]) / 2 + 6;
  for (const [u, v] of [[.09, .12], [.91, .12], [.91, .88], [.09, .88]]) { const x = lerp(lerp(a[0], b[0], u), lerp(d[0], c[0], u), v), y = lerp(a[1], d[1], v); g.fillStyle = '#c9dacf'; g.fill(ell(x, y, 7, 5)); g.strokeStyle = L; g.lineWidth = 2.5; g.stroke(ell(x, y, 7, 5)); }
  if (o.dent > 0) { const k = o.dent, q = ell(cx, cy, 74 * k, 42 * k); g.fillStyle = '#48605f'; g.fill(q); g.fillStyle = '#a9c2b6'; g.save(); g.clip(q); g.fill(ell(cx + 4, cy + 26 * k, 66 * k, 26 * k)); g.fillStyle = '#6a827e'; g.fill(ell(cx, cy + 2, 40 * k, 20 * k)); g.restore(); g.strokeStyle = L; g.lineWidth = 4; g.stroke(q);
    for (let i = 0; i < 7; i++) { const an = i * .9 + .3; stroke(g, [[cx + Math.cos(an) * 76 * k, cy + Math.sin(an) * 43 * k], [cx + Math.cos(an + .1) * 104 * k, cy + Math.sin(an + .1) * 58 * k]], L, 3); } }
}
// looking straight up: the hatch fills the frame
let ceilC = null;
function ceilingCU(g, e, o = {}) {
  if (!ceilC) { ceilC = document.createElement('canvas'); ceilC.width = W; ceilC.height = H; const c = ceilC.getContext('2d'), R = rnd(9);
    const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#a6bdb0'); gr.addColorStop(.45, '#7f978f'); gr.addColorStop(1, '#3a4c50'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(${R() > .5 ? '230,255,240' : '14,34,40'},.05)`; c.fillRect(R() * W, R() * H, 1 + R() * 3, 60 + R() * 300); }
    for (const x of [96, 984]) { stroke(c, [[x, 0], [x, H]], '#1d2c33', 8); stroke(c, [[x + 8, 0], [x + 8, H]], 'rgba(220,245,230,.3)', 4); }
    c.fillStyle = 'rgba(8,18,24,.36)'; c.fill(poly([[0, H], [0, 1500], [540, 1680], [W, 1500], [W, H]])); }
  g.drawImage(ceilC, 0, 0);
  const L = '#17252c', tk = o.tube ?? 1;
  cel(g, P(p => p.roundRect(170, 120, 740, 150, 20)), { fill: '#33464a', shade: '#1f2e33', line: L, lw: 7 }); const tb = P(p => p.roundRect(205, 162, 670, 62, 31)); g.fillStyle = mix('#4a5a5c', '#fbfff2', tk); g.fill(tb); if (tk > .05) { e.save(); e.globalAlpha = tk * .9; e.fillStyle = '#d6ffe0'; e.fill(tb); e.restore(); }
  const x0 = 200, y0 = 480, S = 680, j = o.jit || 0;
  cel(g, P(p => p.roundRect(x0 - 44, y0 - 44, S + 88, S + 88, 10)), { fill: '#5b726e', shade: '#3c504f', hi: '#a8c0b4', line: L, lw: 8, sx: -14, sy: -14 }); g.fillStyle = '#04060c'; g.fillRect(x0 - 12, y0 - 12, S + 24, S + 24);
  if (o.shadow != null) { g.save(); g.beginPath(); g.rect(x0 - 12, y0 - 12, S + 24, S + 24); g.clip(); g.fillStyle = '#5c5a86'; const sx = lerp(x0 - 140, x0 + S + 140, o.shadow); g.fill(ell(sx, y0 - 2, 90, 16)); g.fill(ell(sx - 50, y0 + S + 4, 70, 14)); g.restore(); }
  cel(g, P(p => p.roundRect(x0 + 4 + j, y0 + 4, S - 8, S - 8, 6)), { fill: '#829a92', shade: '#5e7571', hi: '#c3d8cb', line: L, lw: 7, sx: -24, sy: -24, hx: 9, hy: 9 });
  g.save(); g.translate(j, 0); const R = rnd(31); for (let i = 0; i < 22; i++) { const x = x0 + 60 + R() * 560, y = y0 + 60 + R() * 560; stroke(g, [[x, y], [x + (R() - .5) * 120, y + (R() - .5) * 90]], 'rgba(26,44,50,.28)', 3); }
  for (const [x, y] of [[x0 + 46, y0 + 46], [x0 + S - 46, y0 + 46], [x0 + 46, y0 + S - 46], [x0 + S - 46, y0 + S - 46]]) { cel(g, ell(x, y, 19, 19), { fill: '#b7cbc0', shade: '#7f948c', line: L, lw: 5, sx: -5, sy: -5 }); stroke(g, [[x - 11, y - 8], [x + 11, y + 8]], L, 5); }
  g.font = '700 46px "Barlow SC"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(120,40,34,.75)'; g.fillText('EMERGENCY HATCH', 540, y0 + S - 74); g.fillText('DO NOT OPEN', 540, y0 + 76);
  if (o.dent > 0) { const k = o.dent, cx = 540, cy = 800, q = ell(cx, cy, 168 * k, 158 * k);
    for (let i = 0; i < 13; i++) { const a = i * .483 + .2, r1 = 170 * k, r2 = (214 + hash(i) * 60) * k; stroke(g, [[cx + Math.cos(a) * r1, cy + Math.sin(a) * r1], [cx + Math.cos(a + .06) * r2, cy + Math.sin(a + .06) * r2]], L, 5); }
    g.fillStyle = '#4c6361'; g.fill(q); g.save(); g.clip(q); g.fillStyle = '#6e8781'; g.fill(ell(cx + 8, cy + 34 * k, 150 * k, 134 * k)); g.fillStyle = '#c0d6c9'; g.fill(blob([[cx - 110 * k, cy + 70 * k, 1], [cx, cy + 118 * k], [cx + 118 * k, cy + 58 * k, 1], [cx + 80 * k, cy + 150 * k], [cx, cy + 170 * k], [cx - 80 * k, cy + 150 * k]])); g.restore(); g.strokeStyle = L; g.lineWidth = 8; g.stroke(q); }
  g.restore();
}
function dust(g, t, t0, t1, n, o = {}) {            // plaster dust falling through the whole frame
  g.fillStyle = o.col || 'rgba(240,244,228,.85)';
  for (let i = 0; i < n; i++) { const b = t0 + hash(i * 1.7) * (t1 - t0), a = t - b, life = (o.life || 3.2) * (.7 + hash(i * 3.1) * .6); if (a < 0 || a > life) continue;
    const y = (o.y ?? 340) + (a / life) * (o.h ?? 1650), x = (o.x ?? 540) + (hash(i * 5.3) - .5) * (o.w ?? 360) * (1 + a * .35) + Math.sin(a * 3 + i) * 8, r = (o.r || 3.6) * (.4 + hash(i * 7.7)); g.fill(ell(x, y, r * .5, r * (.5 + hash(i * 9.1) * .35 + a * .15), hash(i * 2.9) * 3)); }
}

// ---------- faces ----------
function eyeM(g, m, side, o, lwk = 1) {
  const open = cl(o.open ?? 1, 0, 1.5); g.save(); g.scale(side, 1);
  if (open < .1) { stroke(g, o.happy ? [[-36, 8], [0, -14], [38, 6]] : [[-36, 0], [0, 11], [38, -1]], m.hairL, 7 * lwk); g.restore(); return; }
  const top = -23 * open, bot = 15 * Math.min(open, 1.25), q = P(p => { p.moveTo(-38, 5); p.bezierCurveTo(-24, top - 5, 16, top - 7, 41, -3); p.bezierCurveTo(28, bot + 3, -14, bot + 6, -38, 5); p.closePath(); });
  g.fillStyle = m.white; g.fill(q); g.save(); g.clip(q); g.fillStyle = 'rgba(40,24,60,.3)'; g.fillRect(-50, top - 14, 110, 13 - top * .2);
  const ix = 1 + (o.px || 0) * 15 * side, iy = -2 + (o.py || 0) * 13, r = 16.5 * (o.iris ?? 1); g.fillStyle = m.iris; g.fill(ell(ix, iy, r, r * 1.12)); g.fillStyle = '#0c0512'; g.fill(ell(ix, iy, r * .5, r * .56)); g.fillStyle = '#fff'; g.fill(ell(ix - side * 6, iy - 6, 4.6, 5.4)); g.restore();
  stroke(g, [[-40, 6], [-16, top - 4], [18, top - 6], [43, -5]], m.hairL, 7.5 * lwk); stroke(g, [[-24, bot - 1], [2, bot + 5], [28, bot - 4]], m.line, 3 * lwk); if (open > .4) stroke(g, [[-26, top - 8], [6, top - 16], [34, top - 4]], m.skinS, 3 * lwk); g.restore();
}
function mouthM(g, m, y, x, o, lwk = 1) {
  const k = o.mouth || 'flat', T = o.talk || 0, dark = '#3a0c1e';
  const cave = (w, h, teeth, tongue) => { const q = blob([[x - w, y - 2, 1], [x - w * .4, y - 9], [x, y - 5], [x + w * .4, y - 9], [x + w, y - 2, 1], [x + w * .72, y + h * .8], [x, y + h * 1.12], [x - w * .72, y + h * .8]]); g.fillStyle = dark; g.fill(q); g.save(); g.clip(q); if (teeth) { g.fillStyle = '#f7f4e8'; g.fillRect(x - w, y - 12, w * 2, 8 + Math.min(12, h * .32)); } if (tongue) { g.fillStyle = '#c25a5e'; g.fill(ell(x, y + h * 1.0, w * .6, h * .36)); } g.restore(); g.strokeStyle = m.line; g.lineWidth = 4 * lwk; g.lineJoin = 'round'; g.stroke(q); stroke(g, [[x - w * .4, y + h * 1.12 + 11], [x, y + h * 1.12 + 15], [x + w * .4, y + h * 1.12 + 11]], m.skinS, 4 * lwk); };
  if (T > 0) return cave(32 + T * 10, 10 + T * 28, true, T > .5);
  if (k === 'yawn') return cave(38, 74, true, true); if (k === 'gasp') return cave(28, 40, true, false); if (k === 'laugh') return cave(54, 48, true, true);
  if (k === 'grit') { const q = P(p => p.roundRect(x - 44, y - 12, 88, 28, 12)); g.fillStyle = '#f4f0e2'; g.fill(q); stroke(g, [[x - 42, y + 2], [x + 42, y + 2]], m.line, 3); for (let i = -2; i <= 2; i++) stroke(g, [[x + i * 16, y - 10], [x + i * 16, y + 14]], 'rgba(60,20,30,.5)', 2); g.strokeStyle = m.line; g.lineWidth = 4 * lwk; g.stroke(q); return; }
  const c = k === 'frown' ? -11 : k === 'smile' ? 10 : 0; stroke(g, [[x - 38, y - c], [x, y + c], [x + 38, y - c]], m.line, 5.5 * lwk); stroke(g, [[x - 18, y + 17], [x, y + 20], [x + 18, y + 17]], m.skinS, 5 * lwk);
}
// Marcus: chin at +176, hairline about -118. turn -1..1 looks left/right, up 0..1 tips the chin up
function marcusHead(g, o) {
  const m = o.m || MAR, up = o.up || 0, tn = o.turn || 0, lwk = o.lwk ?? 1, lw = 4.4 * lwk, dx = tn * 30, dy = -up * 46;
  g.save(); g.translate(o.x, o.y); g.rotate(o.rot || 0); g.scale(o.s ?? 1, o.s ?? 1);
  for (const d of [-1, 1]) { const ex = d * 130 - tn * 16; cel(g, ell(ex, 14 + up * 34, 21, 36, d * -.12), { fill: m.skin, shade: m.skinS, line: m.line, lw }); stroke(g, [[ex + d * 4, -4 + up * 34], [ex - d * 6, 12 + up * 34], [ex + d * 2, 30 + up * 34]], m.skinS, 4); }
  const face = blob([[0, -180], [98, -164], [128, -80], [130, 8], [116, 82], [82, 142 - up * 16, 1], [32, 178 - up * 22], [-32, 178 - up * 22], [-82, 142 - up * 16, 1], [-116, 82], [-130, 8], [-128, -80], [-98, -164]]);
  cel(g, face, { fill: m.skin, shade: m.skinS, hi: m.skinH, line: m.line, lw, sx: -22, sy: -12, hx: 6, hy: 4 });
  g.save(); g.clip(face);
  // the fade: three hard bands from skin up into the hair
  for (const d of [-1, 1]) [[0, .28], [-34, .55], [-70, .82]].forEach(([y, k]) => { g.fillStyle = mix(m.skin, m.hair, k); g.fill(poly([[d * 140, y - up * 8], [d * (102 + tn * d * -10), y - 8 - up * 8], [d * (97 + tn * d * -10), -190], [d * 140, -190]])); });
  if (up > 0) { g.fillStyle = m.skinS; g.fill(blob([[-126, 104, 1], [0, 162 - up * 42], [126, 104, 1], [126, 240, 1], [-126, 240, 1]])); }
  if (o.under) { g.fillStyle = o.under; g.fill(poly([[-140, 190], [-140, 40], [-60, 100], [60, 100], [140, 40], [140, 190]])); }   // phone light from below
  g.restore(); if (up > 0) stroke(g, [[-94, 118 - up * 8], [0, 164 - up * 42], [94, 118 - up * 8]], m.line, 3.4);
  // hair: a crisp line-up and a curly top
  const top = []; for (let i = 0; i <= 44; i++) { const a = Math.PI + Math.PI * i / 44, b = 9 * Math.abs(Math.sin(i * .72)); top.push([Math.cos(a) * (122 + b), -122 + up * 10 + Math.sin(a) * (104 - up * 26 + b)]); }
  const hl = -112 + dy * .5, hair = poly([...top, [117 - tn * 14, -84 + dy * .3], [96 + dx * .5, hl - 4], [60 + dx, hl], [-60 + dx, hl], [-96 + dx * .5, hl - 4], [-117 - tn * 14, -84 + dy * .3]]);
  cel(g, hair, { fill: m.hair, shade: m.hairS, line: m.hairL, lw, sx: -18, sy: -16 });
  g.save(); g.clip(hair); for (let i = 0; i < 26; i++) { const x = -110 + hash(i * 2.3) * 220, y = -224 + hash(i * 4.1) * 96; stroke(g, [[x - 11, y + 5], [x, y - 11], [x + 11, y + 5]], x < 10 && y < -165 ? m.hairH : m.hairS, 4.5); } g.restore();
  // brows, eyes, nose, mouth
  const kn = o.knit || 0, wo = o.worry || 0;
  for (const d of [-1, 1]) { const x = d * 60 + dx; g.save(); g.translate(x, -16 + dy); g.scale(1 - Math.max(0, tn * d) * .14, 1); eyeM(g, m, d, o, lwk); g.restore();
    const br = -62 + dy - (o.raise || 0) * 14; stroke(g, [[x - d * 40, br + kn * 15 - wo * 17], [x - d * 4, br - 10 + kn * 3], [x + d * 42, br + 5 - kn * 6 + wo * 10]], m.hair, 13 * lwk); }
  if (kn > .4 || wo > .4) for (const d of [-1, 1]) stroke(g, [[d * 9 + dx, -78 + dy], [d * 13 + dx, -56 + dy]], m.skinS, 4);
  const nx = dx * 1.35; g.fillStyle = m.skinS; g.fill(poly([[nx + 5, -16 + dy], [nx + 27, 50 + dy], [nx + 4, 60 + dy]])); stroke(g, [[nx - 27, 48 + dy], [nx - 21, 58 + dy], [nx - 9, 55 + dy]], m.line, 4 * lwk); stroke(g, [[nx - 9, 57 + dy], [nx + 2, 64 + dy], [nx + 13, 57 + dy]], m.line, 4 * lwk); stroke(g, [[nx + 13, 55 + dy], [nx + 25, 58 + dy], [nx + 30, 47 + dy]], m.line, 4 * lwk); stroke(g, [[nx - 7, -10 + dy], [nx - 9, 34 + dy]], m.skinH, 5);
  mouthM(g, m, 104 + dy, dx * 1.1, o, lwk);
  if (o.sweat) for (const [x, y, k] of [[-92, -72, 1], [98, -30, .8], [-78, 64, .7]]) { const yy = y + ((o.sweat * 40 * k) % 60); g.fillStyle = '#d8f2ff'; g.fill(blob([[x, yy - 15, 1], [x + 7, yy], [x, yy + 9], [x - 7, yy]])); g.strokeStyle = m.line; g.lineWidth = 2.5; g.stroke(blob([[x, yy - 15, 1], [x + 7, yy], [x, yy + 9], [x - 7, yy]])); }
  if (o.tear > 0) for (const d of [-1, 1]) { const x = d * 64 + dx, y0 = 4 + dy, y1 = y0 + 120 * o.tear; if (o.tear < .2) { g.fillStyle = '#e8f7ff'; g.fill(ell(x, y0, 20, 4.5)); continue; } g.fillStyle = 'rgba(214,240,255,.42)'; g.fill(poly([[x - 5, y0], [x + 5, y0], [x + d * 10 + 6, y1], [x + d * 10 - 6, y1]])); g.fillStyle = '#e8f7ff'; g.fill(ell(x + d * 10, y1, 8, 11)); g.fill(ell(x, y0 + 1, 18, 5)); }
  if (o.flake) { g.fillStyle = '#fffdf0'; g.strokeStyle = m.line; g.lineWidth = 3; const q = poly([[-13, -26], [2, -34], [14, -24], [8, -12], [-8, -13]]); g.save(); g.translate(nx + 1, 10 + dy); g.fill(q); g.stroke(q); g.restore(); }
  g.restore();
}
// the guard: broad, grey moustache, peaked cap. shares the mouth and eye drawings
function guardHead(g, o) {
  const m = o.m || GRD, up = o.up || 0, tn = o.turn || 0, lwk = o.lwk ?? 1, lw = 4.4 * lwk, dx = tn * 28, dy = -up * 44;
  g.save(); g.translate(o.x, o.y); g.rotate(o.rot || 0); g.scale(o.s ?? 1, o.s ?? 1);
  for (const d of [-1, 1]) cel(g, ell(d * 144 - tn * 14, 16 + up * 30, 22, 38, d * -.1), { fill: m.skin, shade: m.skinS, line: m.line, lw });
  const face = blob([[0, -180], [112, -166], [140, -76], [146, 18], [140, 96], [98, 166 - up * 14], [34, 192 - up * 22], [-34, 192 - up * 22], [-98, 166 - up * 14], [-140, 96], [-146, 18], [-140, -76], [-112, -166]]);
  cel(g, face, { fill: m.skin, shade: m.skinS, hi: m.skinH, line: m.line, lw, sx: -24, sy: -12, hx: 6, hy: 4 });
  g.save(); g.clip(face); for (const d of [-1, 1]) { g.fillStyle = m.hair; g.fill(poly([[d * 160, 26], [d * 122, 20], [d * 118, -120], [d * 160, -120]])); g.fillStyle = m.hairS; g.fill(poly([[d * 160, 26], [d * 140, 24], [d * 138, -120], [d * 160, -120]])); }
  if (up > 0) { g.fillStyle = m.skinS; g.fill(blob([[-140, 122, 1], [0, 176 - up * 42], [140, 122, 1], [140, 250, 1], [-140, 250, 1]])); } g.restore(); if (up > 0) stroke(g, [[-104, 132 - up * 8], [0, 178 - up * 42], [104, 132 - up * 8]], m.line, 3.4);
  for (const d of [-1, 1]) { const x = d * 58 + dx; g.save(); g.translate(x, -14 + dy); g.scale(.92, .92); eyeM(g, m, d, o, lwk); g.restore(); stroke(g, [[x - 30, 20 + dy], [x, 29 + dy], [x + 28, 19 + dy]], m.skinS, 4);
    const br = -56 + dy - (o.raise || 0) * 12; stroke(g, [[x - d * 38, br + (o.knit || 0) * 14 - (o.worry || 0) * 14], [x, br - 8], [x + d * 42, br + 6]], m.hair, 15 * lwk); }
  const nx = dx * 1.3; cel(g, blob([[nx - 12, -8 + dy], [nx + 14, -8 + dy], [nx + 34, 44 + dy], [nx + 18, 64 + dy], [nx - 18, 64 + dy], [nx - 34, 44 + dy]]), { fill: m.skin, shade: m.skinS, sx: -14, sy: -8 }); stroke(g, [[nx - 32, 42 + dy], [nx - 28, 62 + dy], [nx, 66 + dy], [nx + 32, 58 + dy]], m.line, 4);
  mouthM(g, m, 118 + dy, dx * 1.1, { ...o, talk: (o.talk || 0) }, lwk);
  cel(g, blob([[dx - 72, 114 + dy, 1], [dx - 52, 78 + dy], [dx, 72 + dy], [dx + 52, 78 + dy], [dx + 72, 114 + dy, 1], [dx + 30, 104 + dy], [dx, 98 + dy], [dx - 30, 104 + dy]]), { fill: m.hair, shade: m.hairS, line: m.hairL, lw: lw * .8, sx: -4, sy: -9 });
  // peaked cap
  const cy = dy * .45; cel(g, blob([[-150, -104 + cy, 1], [-184, -196 + cy], [-110, -262 + cy + up * 16], [0, -274 + cy + up * 16], [110, -262 + cy + up * 16], [184, -196 + cy], [150, -104 + cy, 1]]), { fill: m.coat, shade: m.coatS, hi: m.coatH, line: m.coatL, lw, sx: -26, sy: -14 });
  cel(g, blob([[-150, -106 + cy, 1], [0, -132 + cy], [150, -106 + cy, 1], [148, -150 + cy, 1], [0, -178 + cy], [-148, -150 + cy, 1]]), { fill: m.coatS, line: m.coatL, lw });
  cel(g, blob([[-146, -106 + cy, 1], [0, -132 + cy], [146, -106 + cy, 1], [112, -66 + cy + up * -14], [0, -84 + cy + up * -20], [-112, -66 + cy + up * -14]]), { fill: '#1b2038', hi: '#6a78a8', line: m.coatL, lw, hx: 4, hy: 8 });
  cel(g, poly([[0, -232 + cy], [30, -214 + cy], [24, -176 + cy], [0, -160 + cy], [-24, -176 + cy], [-30, -214 + cy]]), { fill: m.trim, shade: '#b57f28', line: m.coatL, lw: lw * .7, sx: -6, sy: -5 });
  g.restore();
}

// ---------- hands ----------
function hand(g, m, x, y, rot, type, s = 1, flip = 1) {   // points along +x
  const c = { fill: m.skin, shade: m.skinS, line: m.line, lw: s > 2 ? 9 / s : 4 }; g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s * flip);
  if (type === 'fist' || type === 'point') { if (type === 'point') cel(g, tube([[20, -14, 13], [58, -16, 11], [92, -14, 9]]), { ...c, sx: -4, sy: -6 });
    cel(g, blob([[-20, -28], [22, -34], [48, -20], [50, 16], [28, 34], [-18, 28]]), { ...c, sx: -8, sy: -10 }); for (let i = type === 'point' ? 1 : 0; i < 4; i++) stroke(g, [[26, -20 + i * 14], [46, -18 + i * 13]], m.line, c.lw * .75); cel(g, tube([[-10, 14, 10], [16, 22, 10], [36, 10, 8]]), { ...c, lw: 3, sx: -3, sy: -5 }); }
  else { const sp = type === 'open' ? 1 : .35; for (let i = 0; i < 4; i++) { const a = (i - 1.5) * .24 * sp; cel(g, tube([[24, (i - 1.5) * 13, 9], [58 + (i % 3 ? 7 : 0), (i - 1.5) * 13 + a * 46, 8.5], [82 + (i % 3 ? 10 : 0), (i - 1.5) * 13 + a * 78, 6.5]]), { ...c, lw: c.lw * .85, sx: -3, sy: -5 }); }
    cel(g, tube([[-2, -20, 11], [18, -42, 10], [36, -54 * (sp * .4 + .6), 8]]), { ...c, lw: c.lw * .85, sx: -3, sy: -5 }); cel(g, blob([[-24, -22], [20, -29], [36, -4], [32, 26], [2, 30], [-24, 20]]), { ...c, sx: -8, sy: -8 }); }
  g.restore();
}

// ---------- full figure. origin = the floor between the feet; A = screen left, B = screen right ----------
const ik = (a, b, l1, l2, bend) => { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(Math.hypot(dx, dy) || 1, l1 + l2 - 1), u = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - u * u)), n = Math.hypot(dx, dy) || 1; return [a[0] + dx / n * u - dy / n * h * bend, a[1] + dy / n * u + dx / n * h * bend]; };
const POSE = {
  slump: { hip: [6, -396], chest: [16, -628], head: [30, -748], rot: .07, hA: [-116, -402], eA: [-176, -500], hB: [128, -372], eB: [140, -500], kA: [-44, -204], kB: [66, -200], fA: [-64, 0], fB: [86, -6] },
  press: { hip: [30, -398], chest: [52, -628], head: [58, -752], rot: .06, hA: [-84, -406], eA: [-140, -502], hB: [268, -480], eB: [210, -572], kA: [-26, -204], kB: [80, -200], fA: [-64, 0], fB: [92, -4] },
  phone: { hip: [6, -396], chest: [12, -624], head: [22, -738], rot: .05, hA: [-116, -402], eA: [-176, -500], hB: [70, -528], eB: [160, -470], kA: [-44, -204], kB: [66, -200], fA: [-64, 0], fB: [86, -6] },
  stand: { hip: [0, -402], chest: [0, -636], head: [0, -762], rot: 0, hA: [-116, -402], eA: [-176, -500], hB: [132, -380], eB: [142, -510], kA: [-46, -204], kB: [52, -204], fA: [-66, 0], fB: [74, -2], kneel: 0 },
  brace: { hip: [0, -366], chest: [-6, -590], head: [0, -706], rot: -.04, hA: [-206, -520], eA: [-196, -420], hB: [218, -520], eB: [206, -420], kA: [-84, -198], kB: [92, -198], fA: [-108, 0], fB: [118, -4] },
  call: { hip: [40, -392], chest: [66, -622], head: [66, -742], rot: .07, hA: [-70, -400], eA: [-132, -490], hB: [270, -500], eB: [206, -560], kA: [-24, -204], kB: [96, -200], fA: [-66, 0], fB: [112, -4] },
  strip: { hip: [0, -396], chest: [0, -626], head: [6, -744], rot: .08, hA: [-150, -380], eA: [-214, -490], hB: [156, -380], eB: [220, -490], kA: [-50, -204], kB: [56, -204], fA: [-74, 0], fB: [84, -2] },
  throw: { hip: [-10, -388], chest: [-34, -612], head: [-40, -732], rot: -.12, hA: [-252, -470], eA: [-190, -530], hB: [110, -420], eB: [150, -520], kA: [-64, -202], kB: [56, -204], fA: [-96, 0], fB: [84, -2] },
  freeze: { hip: [0, -396], chest: [0, -622], head: [0, -738], rot: 0, hA: [-104, -470], eA: [-160, -500], hB: [104, -470], eB: [160, -500], kA: [-42, -204], kB: [42, -204], fA: [-56, 0], fB: [58, -2] },
  cover: { hip: [0, -390], chest: [0, -608], head: [0, -720], rot: 0, hA: [-26, -668], eA: [-168, -530], hB: [26, -664], eB: [168, -530], kA: [-34, -202], kB: [34, -202], fA: [-50, 0], fB: [52, -2] },
  sit: { hip: [0, -70], chest: [0, -296], head: [0, -412], rot: .05, hA: [-122, -120], eA: [-168, -200], hB: [122, -120], eB: [168, -200], kA: [-100, -196], kB: [96, -190], fA: [-128, 26], fB: [118, 30] },
  run: { hip: [0, -390], chest: [16, -612], head: [26, -726], rot: .1, hA: [-190, -560], eA: [-206, -440], hB: [210, -470], eB: [180, -590], kA: [-60, -250], kB: [70, -196], fA: [-56, -96], fB: [84, 0] },
  run2: { hip: [0, -390], chest: [-16, -612], head: [-22, -726], rot: -.1, hA: [-210, -470], eA: [-180, -590], hB: [190, -560], eB: [206, -440], kA: [-70, -196], kB: [60, -250], fA: [-84, 0], fB: [56, -96] },
  kneel: { hip: [0, -196], chest: [-26, -398], head: [-34, -500], rot: -.05, hA: [-172, -8], eA: [-186, -210], hB: [104, -200], eB: [150, -300], kA: [-74, -8], kB: [82, -6], fA: [-120, -20], fB: [128, -18], kneel: 1 },
  gPlead: { hip: [0, -196], chest: [6, -420], head: [10, -534], rot: .04, hA: [-150, -330], eA: [-176, -230], hB: [180, -400], eB: [176, -270], kA: [-74, -8], kB: [82, -6], fA: [-120, -20], fB: [128, -18], kneel: 1 },
  guard: { hip: [0, -396], chest: [0, -636], head: [0, -772], rot: 0, hA: [-150, -390], eA: [-172, -514], hB: [150, -390], eB: [172, -514], kA: [-50, -202], kB: [54, -202], fA: [-68, 0], fB: [76, -2] },
  reach: { hip: [8, -386], chest: [-32, -610], head: [-60, -728], rot: -.1, hA: [-232, -420], eA: [-190, -540], hB: [120, -420], eB: [156, -526], kA: [-46, -202], kB: [60, -200], fA: [-76, 0], fB: [86, -2] },
};
const lerpPose = (A, B, k) => Object.fromEntries(Object.keys({ ...A, ...B }).map(q => { const a = A[q] ?? B[q], b = B[q] ?? A[q]; return [q, Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], k)) : lerp(a, b, k)]; }));
function box(g, x, y, s = 1, rot = 0) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); cel(g, poly([[-84, -62], [84, -62], [84, 62], [-84, 62]]), { fill: '#c2935c', shade: '#8d6140', hi: '#e2ba80', line: '#4a2a1c', lw: 4.5, sx: -14, sy: -14 }); cel(g, poly([[-84, -62], [-58, -92], [106, -92], [84, -62]]), { fill: '#d6aa70', line: '#4a2a1c', lw: 4.5 }); g.fillStyle = '#8d6140'; g.fill(poly([[84, -62], [106, -92], [106, 28], [84, 62]])); g.strokeStyle = '#4a2a1c'; g.lineWidth = 4.5; g.stroke(poly([[84, -62], [106, -92], [106, 28], [84, 62]])); g.fillStyle = 'rgba(240,226,184,.85)'; g.fillRect(-14, -60, 28, 120); g.fillStyle = '#f4efe0'; g.fillRect(28, -30, 44, 32); stroke(g, [[34, -20], [64, -20]], '#584038', 3); stroke(g, [[34, -10], [56, -10]], '#584038', 3); g.restore(); }
function jacketHeap(g, x, y, s = 1, m = MAR) { g.save(); g.translate(x, y); g.scale(s, s); cel(g, blob([[-120, 26, 1], [-104, -26], [-44, -60], [10, -44], [62, -66], [112, -22], [126, 26, 1], [50, 36], [-50, 34]]), { fill: m.coat, shade: m.coatS, hi: m.coatH, line: m.coatL, lw: 4.5, sx: -18, sy: -16 }); stroke(g, [[-70, -24], [-20, -8], [30, 14]], m.coatS, 6); stroke(g, [[24, -34], [44, -4], [92, 2]], m.coatS, 6); stroke(g, [[-92, 10], [-54, -2], [-20, 24]], m.trim, 9); g.fillStyle = 'rgba(190,220,232,.35)'; g.fill(ell(0, 36, 150, 14)); g.restore(); }
function figure(g, P0, o = {}) {
  const m = o.m || MAR, G = o.kind === 'guard', coat = G || o.coat !== false, lw = 4; g.save(); g.translate(o.x, o.y); g.scale(o.s ?? 1, o.s ?? 1);
  const { hip, chest } = P0, sh = G ? 112 : 92, sA = [chest[0] - sh, chest[1] + 26], sB = [chest[0] + sh, chest[1] + 26];
  g.fillStyle = 'rgba(8,10,20,.42)'; if (o.shadow !== false) g.fill(ell(hip[0] * .4, P0.kneel > .5 ? Math.max(P0.kA[1], P0.kB[1]) + 14 : 8, P0.kneel > .5 ? 200 : 158, 20));
  const leg = (d, k, f) => { const h = [hip[0] + d * 38, hip[1]]; if (P0.kneel > .5) { cel(g, tube([[k[0] + d * 6, k[1] - 34, 26], [k[0] + d * 60, k[1] - 44, 26], [k[0] + d * 104, k[1] - 40, 20]]), { fill: m.jeanS, line: m.jeanL, lw }); cel(g, blob([[k[0] + d * 88, k[1] - 74], [k[0] + d * 136, k[1] - 70], [k[0] + d * 148, k[1] - 10], [k[0] + d * 96, k[1] - 6]]), { fill: m.boot, shade: m.bootS, line: m.jeanL, lw });
    cel(g, tube([[h[0], h[1] - 4, 50], [lerp(h[0], k[0], .5), lerp(h[1], k[1], .5), 49], [k[0], k[1] - 26, 46], [k[0], k[1] + 12, 22]]), { fill: m.jean, shade: m.jeanS, line: m.jeanL, lw, sx: -12, sy: -6 }); return; }
    cel(g, tube([[h[0], h[1] - 4, 48], [k[0], k[1], 38], [lerp(k[0], f[0], .5), lerp(k[1], f[1], .5) - 14, 35], [f[0], f[1] - 44, 32]]), { fill: m.jean, shade: m.jeanS, line: m.jeanL, lw, sx: -14, sy: -4 }); stroke(g, [[k[0] - 18, k[1] + 4], [k[0], k[1] + 12], [k[0] + 20, k[1] + 2]], m.jeanS, 5);
    cel(g, blob([[f[0] - 34, f[1] - 60, 1], [f[0] + 34, f[1] - 60, 1], [f[0] + 38 + d * 8, f[1] - 18], [f[0] + 34 + d * 16, f[1] + 6], [f[0] - 34 + d * 16, f[1] + 6], [f[0] - 38 + d * 8, f[1] - 18]]), { fill: m.boot, shade: m.bootS, line: m.jeanL, lw, sx: -10, sy: -10 }); stroke(g, [[f[0] - 18, f[1] - 40], [f[0] + 18, f[1] - 40]], '#d8c49a', 4); };
  leg(-1, P0.kA, P0.fA); leg(1, P0.kB, P0.fB);
  const V = (d, v, w) => [lerp(hip[0], chest[0], v) + d * w, lerp(hip[1], chest[1], v)];
  const neck = [chest[0], chest[1]], nk = tube([[lerp(neck[0], P0.head[0], .75), lerp(neck[1], P0.head[1], .75), 32], [neck[0], neck[1] + 20, 38]]);
  // torso
  if (coat) { const w = G ? 1.24 : 1; cel(g, blob([[...V(-1, 1.02, 40 * w), 1], V(-1, .97, 88 * w), V(-1, .8, 104 * w), V(-1, .4, (G ? 92 : 84) * w), [...V(-1, -.1, 82 * w), 1], [...V(1, -.1, 82 * w), 1], V(1, .4, (G ? 92 : 84) * w), V(1, .8, 104 * w), V(1, .97, 88 * w), [...V(1, 1.02, 40 * w), 1]]), { fill: m.coat, shade: m.coatS, hi: m.coatH, line: m.coatL, lw, sx: -26, sy: -10 }); }
  else cel(g, blob([[...V(-1, 1.02, 38), 1], V(-1, .97, 86), V(-1, .8, 96), V(-1, .4, 78), [...V(-1, -.04, 74), 1], [...V(1, -.04, 74), 1], V(1, .4, 78), V(1, .8, 96), V(1, .97, 86), [...V(1, 1.02, 38), 1]]), { fill: m.tee, shade: m.teeS, line: m.teeL, lw, sx: -24, sy: -8 });
  cel(g, nk, { fill: m.skin, shade: m.skinS, line: m.line, lw, sx: -10, sy: -16 });
  if (coat && !G) { cel(g, poly([V(-1, 1.02, 40), V(0, .78, 0), V(1, 1.02, 40), V(1, .5, 17), V(1, -.08, 15), V(-1, -.08, 15), V(-1, .5, 17)]), { fill: m.tee, shade: m.teeS, line: m.coatL, lw: 3, sx: -8, sy: -20 }); for (const d of [-1, 1]) cel(g, poly([V(d, 1.05, 36), V(d, 1.03, 66), V(d, .82, 52), V(d, .74, 14)]), { fill: m.coatH, shade: m.coat, line: m.coatL, lw: 3.4, sx: -5, sy: -5 }); for (const d of [-1, 1]) stroke(g, [V(d, .55, 26), V(d, .55, 88)], m.trim, 13); for (const d of [-1, 1]) stroke(g, [V(d, .22, 34), V(d, .1, 66)], m.coatL, 4); }
  else if (G) { cel(g, poly([V(-1, 1.03, 42), V(0, .72, 0), V(1, 1.03, 42)]), { fill: m.tee, shade: m.teeS, line: m.coatL, lw: 3 }); cel(g, poly([V(-1, .98, 13), V(1, .98, 13), V(1, .5, 17), V(0, .42, 0), V(-1, .5, 17)]), { fill: '#141a30', line: m.coatL, lw: 3 }); for (const d of [-1, 1]) cel(g, poly([V(d, .74, 34), V(d, .74, 84), V(d, .52, 84), V(d, .48, 59), V(d, .52, 34)]), { fill: m.coat, shade: m.coatS, line: m.coatL, lw: 3 }); cel(g, blob([V(1, .92, 58), V(1, .86, 76), V(1, .76, 58), V(1, .86, 40)]), { fill: m.trim, line: m.coatL, lw: 3 }); stroke(g, [V(-1, 0, 96), V(1, 0, 96)], '#15131c', 28); g.fillStyle = m.trim; g.fillRect(hip[0] - 17, hip[1] - 12, 34, 24); }
  else stroke(g, [V(-1, 1.02, 38), V(0, .92, 0), V(1, 1.02, 38)], m.teeL, 5);
  if (o.box) box(g, ...o.box);
  const drawHead = () => (G ? guardHead : marcusHead)(g, { m, lwk: 1.7, ...o.head, x: P0.head[0], y: P0.head[1] + (G ? 0 : 10), s: G ? .47 : .49, rot: (P0.rot || 0) + ((o.head || {}).rot || 0) });
  if (!o.headLast) drawHead();
  // arms
  const arm = (d, s, el, h, type, rot) => { const E = el || ik(s, h, 132, 128, d), a = rot ?? Math.atan2(h[1] - E[1], h[0] - E[0]);
    if (coat) { hand(g, m, h[0] + Math.cos(a) * 14, h[1] + Math.sin(a) * 14, a, type, .74, d); cel(g, tube([[s[0] - d * 14, s[1] - 12, 24], [lerp(s[0], E[0], .18), lerp(s[1], E[1], .18), 43], [lerp(s[0], E[0], .6), lerp(s[1], E[1], .6), 40], [E[0], E[1], 36], [lerp(E[0], h[0], .5), lerp(E[1], h[1], .5), 33], [h[0], h[1], 27]]), { fill: m.coat, shade: m.coatS, hi: m.coatH, line: m.coatL, lw, sx: -12, sy: -9, hx: 4, hy: 5 }); if (!G) stroke(g, [[lerp(s[0], E[0], .5) - 34, lerp(s[1], E[1], .5) - 5 * d], [lerp(s[0], E[0], .5) + 34, lerp(s[1], E[1], .5) + 5 * d]], m.trim, 11); }
    else { hand(g, m, h[0] + Math.cos(a) * 14, h[1] + Math.sin(a) * 14, a, type, .74, d); cel(g, tube([[s[0], s[1], 31], [E[0], E[1], 27], [lerp(E[0], h[0], .5), lerp(E[1], h[1], .5), 25], [h[0], h[1], 18]]), { fill: m.skin, shade: m.skinS, line: m.line, lw, sx: -9, sy: -8 }); cel(g, tube([[s[0] - d * 14, s[1] - 12, 22], [lerp(s[0], E[0], .2), lerp(s[1], E[1], .2), 40], [lerp(s[0], E[0], .66), lerp(s[1], E[1], .66), 35]]), { fill: m.tee, shade: m.teeS, line: m.teeL, lw, sx: -10, sy: -8 }); } };
  arm(-1, sA, P0.eA, P0.hA, o.tA || 'relax', o.rA); arm(1, sB, P0.eB, P0.hB, o.tB || 'relax', o.rB);
  if (o.headLast) drawHead();
  if (o.phone) { g.save(); g.translate(P0.hB[0] - 26, P0.hB[1] - 34); g.rotate(-.18); cel(g, P(p => p.roundRect(-24, -44, 48, 88, 8)), { fill: '#1d2432', hi: '#6a7894', line: '#0a0d16', lw: 4 }); g.restore(); }
  g.restore();
}
// chest-up for close shots: shoulders sit at y+300
function bust(g, o) {
  const m = o.m || MAR, G = o.kind === 'guard', coat = o.coat !== false, lw = 5; g.save(); g.translate(o.x, o.y); g.scale(o.s, o.s); const by = o.br || 0;
  const body = blob([[-78, 176 + by, 1], [-150, 214 + by], [-268, 258 + by], [-318, 400], [-340, 900, 1], [340, 900, 1], [318, 400], [268, 258 + by], [150, 214 + by], [78, 176 + by, 1]]);
  if (coat || G) { cel(g, body, { fill: m.coat, shade: m.coatS, hi: m.coatH, line: m.coatL, lw, sx: -56, sy: -22, hx: 8, hy: 8 }); }
  else cel(g, body, { fill: m.tee, shade: m.teeS, line: m.teeL, lw, sx: -56, sy: -22 });
  cel(g, blob([[-70, 90, 1], [70, 90, 1], [82, 210 + by], [0, 262 + by], [-82, 210 + by]]), { fill: m.skin, shade: m.skinS, line: m.line, lw, sx: -20, sy: -52 });
  if (G) { cel(g, poly([[-84, 190 + by], [0, 286 + by], [84, 190 + by], [120, 244 + by], [44, 340 + by], [0, 296 + by], [-44, 340 + by], [-120, 244 + by]]), { fill: m.tee, shade: m.teeS, line: m.coatL, lw }); cel(g, poly([[-26, 290 + by], [26, 290 + by], [44, 700], [0, 760], [-44, 700]]), { fill: '#151b32', hi: '#46568c', line: m.coatL, lw }); cel(g, blob([[190, 420], [226, 460], [190, 520], [154, 460]]), { fill: m.trim, shade: '#b57f28', line: m.coatL, lw }); for (const d of [-1, 1]) stroke(g, [[d * 160, 226 + by], [d * 250, 262 + by]], m.trim, 14); }
  else if (coat) { cel(g, poly([[-82, 192 + by], [0, 262 + by], [82, 192 + by], [66, 420], [58, 900], [-58, 900], [-66, 420]]), { fill: m.tee, shade: m.teeS, line: m.coatL, lw, sx: -14, sy: -60 }); for (const d of [-1, 1]) cel(g, poly([[d * 80, 168 + by], [d * 152, 204 + by], [d * 138, 312 + by], [d * 62, 396 + by], [d * 70, 262 + by]]), { fill: m.coatH, shade: m.coat, line: m.coatL, lw, sx: -9, sy: -9 }); for (const d of [-1, 1]) stroke(g, [[d * 70, 540], [d * 330, 540]], m.trim, 36); }
  else stroke(g, [[-90, 196 + by], [0, 296 + by], [90, 196 + by]], m.teeL, 9);
  g.restore(); (G ? guardHead : marcusHead)(g, { m, ...o.head, x: o.x + (o.hx || 0) * o.s, y: o.y + (o.hy || 0) * o.s, s: o.s });
}
// both hands clamped over the mouth
function coverHands(g, m, x, y, s, k, jit = 0) {
  if (k <= 0) return; g.save(); g.translate(x + jit, y + (1 - k) * 520); g.scale(s, s); const c = { fill: m.skin, shade: m.skinS, line: m.line, lw: 4.4 };
  for (const d of [-1, 1]) { cel(g, tube([[d * 300, 520, 54], [d * 210, 330, 48], [d * 128, 196, 42]]), { ...c, sx: -14, sy: -10 }); cel(g, blob([[d * 160, 220], [d * 84, 200], [d * 40, 130], [d * 72, 76], [d * 134, 84], [d * 172, 150]]), { ...c, sx: -12, sy: -14 }); for (let i = 0; i < 4; i++) cel(g, tube([[d * 104, 92 + i * 29, 16], [d * 40, 82 + i * 27, 15], [d * -22, 78 + i * 27, 12]]), { ...c, lw: 3.8, sx: -5, sy: -8 }); cel(g, tube([[d * 118, 98, 17], [d * 116, 50, 15], [d * 104, 16, 12]]), { ...c, lw: 3.8, sx: -5, sy: -6 }); }
  g.restore();
}

// ---------- doors ----------
function leaf(g, x, y, w, h, d) {                  // d = which side the closing edge is on
  const gr = g.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, '#6d8582'); gr.addColorStop(.35, '#a4bcb2'); gr.addColorStop(.6, '#809993'); gr.addColorStop(1, '#5a716f'); g.fillStyle = gr; g.fillRect(x, y, w, h);
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); const R = rnd(d > 0 ? 51 : 87); for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(${R() > .5 ? '235,255,244' : '14,34,40'},.07)`; g.fillRect(x + R() * w, y + R() * h, 2, 80 + R() * 300); }
  for (let i = 0; i < 22; i++) { const sx = x + R() * w, sy = y + h * (.35 + R() * .5); stroke(g, [[sx, sy], [sx + (R() - .5) * 60, sy + 20 + R() * 90]], R() > .5 ? 'rgba(236,250,240,.4)' : 'rgba(20,38,44,.45)', 3); }
  g.fillStyle = 'rgba(8,18,26,.32)'; g.fill(poly([[x, y + h], [x, y + h * .72], [x + w, y + h * .8], [x + w, y + h]])); g.restore();
  g.strokeStyle = '#17252c'; g.lineWidth = 7; g.strokeRect(x, y, w, h); const ex = d > 0 ? x + w - 12 : x + 12; stroke(g, [[ex, y + 6], [ex, y + h - 6]], '#17252c', 14);
}
