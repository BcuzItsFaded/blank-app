// BLIND SPOT: all drawings. 80s cel rules: flat fills, hard shadow/highlight shapes, coloured outlines; painted backgrounds with soft gradients.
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

// ---------- colour models (色指定) ----------
const MODEL = {
  night: { skin: '#c3a9c6', skinS: '#8d70a3', skinH: '#e4d4ea', line: '#3a1c3e', hair: '#3b2159', hairS: '#21103a', hairH: '#8b78e0', hairL: '#170a2a',
    top: '#b8456e', topS: '#76275a', topH: '#e2769a', topL: '#3c1030', white: '#d8dcf5', iris: '#5a3b8c', irisL: '#c58cff', lip: '#8a3f63', rim: '#7fe9ff', rest: '#8f93bd', restS: '#5c5e8a' },
  lit: { skin: '#f7d6b8', skinS: '#dd9f86', skinH: '#fff0de', line: '#6b332c', hair: '#5d2f4c', hairS: '#3b1c35', hairH: '#c4799a', hairL: '#2a0f26',
    top: '#f2705c', topS: '#bb434d', topH: '#ffa286', topL: '#6a1f2c', white: '#fdfbf4', iris: '#7b4a2e', irisL: '#e29a56', lip: '#c0525a', rim: '#fff6d8', rest: '#e9ecef', restS: '#aab4c2' },
};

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
function bez(a, b, c, d, u) { const v = 1 - u; return [v * v * v * a[0] + 3 * v * v * u * b[0] + 3 * v * u * u * c[0] + u * u * u * d[0], v * v * v * a[1] + 3 * v * v * u * b[1] + 3 * v * u * u * c[1] + u * u * u * d[1]]; }

// ---------- one anime eye (front), local coords: centre (0,0), about 92 x 50 ----------
function eye(g, m, side, o, lwk) {
  const open = cl(o.open ?? 1, 0, 1.35), px = (o.px || 0) * 15, py = (o.py || 0) * 12;
  g.save(); g.scale(side, 1);                                   // side=+1 outer corner to the right
  if (open < 0.08) {                                            // closed: one heavy lash line
    stroke(g, o.happy ? [[-40, 6], [0, -18], [42, 4]] : [[-42, -2], [0, 14], [44, -4]], m.hairL, 8 * lwk); stroke(g, [[38, 0], [54, -8]], m.hairL, 5 * lwk); g.restore(); return;
  }
  const top = -24 * open, bot = 20 * Math.min(open, 1.1);
  const shape = P(p => { p.moveTo(-42, 2); p.bezierCurveTo(-30, top - 6, 16, top - 10, 45, top * .55); p.bezierCurveTo(38, bot * .9, 8, bot + 6, -16, bot); p.bezierCurveTo(-30, bot - 3, -40, 10, -42, 2); p.closePath(); });
  g.fillStyle = m.white; g.fill(shape);
  g.save(); g.clip(shape);
  g.fillStyle = 'rgba(70,40,110,.28)'; g.fillRect(-60, top - 20, 120, 16 - top * .15);       // lid shadow on the white
  const ix = 2 + px * side, iy = -2 + py, rx = 19 * (o.iris ?? 1), ry = 25 * (o.iris ?? 1);
  g.fillStyle = m.iris; g.fill(ell(ix, iy, rx, ry));
  g.save(); g.clip(ell(ix, iy, rx, ry));
  g.fillStyle = m.hairL; g.fillRect(ix - rx, iy - ry, rx * 2, ry * .8);
  g.fillStyle = m.irisL; g.fill(ell(ix, iy + ry * .75, rx * .8, ry * .42));
  g.fillStyle = '#12061f'; g.fill(ell(ix, iy - 1, rx * .42, ry * .46));
  g.restore();
  g.strokeStyle = m.hairL; g.lineWidth = 2.5 * lwk; g.stroke(ell(ix, iy, rx, ry));
  g.fillStyle = '#fff'; g.fill(ell(ix - 7 * side, iy - 10, 6.5, 8, .3 * side)); g.fill(ell(ix + 7 * side, iy + 11, 3, 3.4));
  if (o.dot) { g.fillStyle = '#ff9a2e'; g.fill(ell(ix + 6 * side, iy - 4, 3.6, 3.6)); }          // the orange fixation dot reflected
  g.restore();
  // upper lash: thick, flicking outward; lower lid: thin
  g.fillStyle = m.hairL; g.fill(P(p => { p.moveTo(-44, 3); p.bezierCurveTo(-32, top - 10, 18, top - 16, 46, top * .6 - 4); p.lineTo(58, top * .7 - 10); p.lineTo(50, top * .4 + 2); p.bezierCurveTo(30, top - 4, -20, top - 2, -41, 5); p.closePath(); }));
  stroke(g, [[-20, bot + 1], [6, bot + 7], [34, bot - 4]], m.line, 2.4 * lwk);
  stroke(g, [[-30, top - 17], [4, top - 29], [36, top * .7 - 18]], m.skinS, 3 * lwk);         // lid crease
  g.restore();
}

// ---------- Elena's head. Origin = face centre; face is about 280 wide x 375 tall at s = 1 ----------
function elenaHairBack(g, m, sway, lw) {
  const back = blob([[0, -262], [132, -228], [192, -118], [198, 40], [214, 150], [236 + sway, 262, 1], [176 + sway, 232], [170 + sway * .7, 300, 1], [112, 214], [60, 188], [-60, 188], [-112, 214], [-170 + sway * .7, 300, 1], [-176 + sway, 232], [-236 + sway, 262, 1], [-214, 150], [-198, 40], [-192, -118], [-132, -228]]);
  cel(g, back, { fill: m.hairS, line: m.hairL, lw, rim: m.hairH, rx: -5, ry: 3 });
}
function elenaHead(g, o) {
  const m = o.m, s = o.s ?? 1, lwk = o.lwk ?? 1, lw = 4.2 * lwk, sway = o.sway || 0;
  g.save(); g.translate(o.x, o.y); g.rotate(o.rot || 0); g.scale(s, s);
  if (!o.noBack) elenaHairBack(g, m, sway, lw);
  // ears
  for (const d of [-1, 1]) cel(g, ell(d * 138, 30, 20, 34, d * -.12), { fill: m.skin, shade: m.skinS, line: m.line, lw, sx: -d * 8, sy: -6 });
  const face = blob([[0, -196], [96, -176], [138, -96], [140, -6], [130, 70], [100, 128], [52, 172], [16, 190], [0, 192], [-16, 190], [-52, 172], [-100, 128], [-130, 70], [-140, -6], [-138, -96], [-96, -176]]);
  g.fillStyle = m.skin; g.fill(face);
  crescent(g, face, -16, -14, m.skinS);
  crescent(g, face, -5, 3, m.rim);                                             // the bowl's cold light on one cheek
  // hard shadow under the bangs
  g.save(); g.clip(face); g.fillStyle = m.skinS; g.fill(poly([[-170, -220], [170, -220], [170, -40], [120, -78], [96, -30], [62, -82], [30, -46], [6, -86], [-30, -34], [-56, -86], [-90, -44], [-118, -84], [-170, -30]])); g.restore();
  g.strokeStyle = m.line; g.lineWidth = lw; g.stroke(face);
  // blush
  g.fillStyle = 'rgba(214,80,120,.22)'; g.fill(ell(-84, 62, 30, 12)); g.fill(ell(84, 62, 30, 12));
  // eyes
  for (const d of [-1, 1]) { g.save(); g.translate(d * 62, 14); eye(g, m, d, o, lwk); g.restore(); }
  // brows: knit>0 = inner ends up (fear), lift raises both
  const k = o.knit || 0, up = o.lift || 0;
  for (const d of [-1, 1]) stroke(g, [[d * 26, -42 - up - k * 22], [d * 62, -56 - up - k * 6], [d * 106, -40 - up + k * 8]], m.hair, 6 * lwk);
  // nose: a shadow plane and one stroke
  g.fillStyle = m.skinS; g.fill(poly([[4, 34], [17, 76], [2, 80]])); stroke(g, [[13, 76], [6, 82], [-4, 81]], m.line, 2.8 * lwk);
  // mouth
  const mo = o.mouth || 'set', mw = o.mopen ?? 0;
  if (mo === 'set') { stroke(g, [[-30, 122], [0, 118], [30, 122]], m.line, 4.5 * lwk); stroke(g, [[-14, 138], [0, 141], [14, 138]], m.lip, 3.5 * lwk); }
  else if (mo === 'tremble') { const j = mw; stroke(g, [[-30, 126 + j], [-12, 117 - j], [6, 124 + j], [30, 118]], m.line, 4.5 * lwk); stroke(g, [[-12, 139], [0, 142], [12, 139]], m.lip, 3.5 * lwk); }
  else if (mo === 'open') { const h = 10 + mw * 30; const q = blob([[-30, 116, 1], [0, 110], [30, 116, 1], [20, 116 + h], [0, 122 + h], [-20, 116 + h]]); g.fillStyle = '#4a1030'; g.fill(q); g.save(); g.clip(q); g.fillStyle = m.white; g.fillRect(-34, 100, 68, 18); g.fillStyle = m.lip; g.fill(ell(0, 124 + h, 20, 10)); g.restore(); g.strokeStyle = m.line; g.lineWidth = 3.5 * lwk; g.stroke(q); }
  else if (mo === 'gasp') { const q = ell(0, 124, 13, 9 + mw * 14); g.fillStyle = '#3a0c26'; g.fill(q); g.strokeStyle = m.line; g.lineWidth = 3.5 * lwk; g.stroke(q); }
  else if (mo === 'smile') { const q = blob([[-46, 108, 1], [0, 116], [46, 108, 1], [26, 140], [0, 148], [-26, 140]]); g.fillStyle = '#5a1530'; g.fill(q); g.save(); g.clip(q); g.fillStyle = m.white; g.fillRect(-50, 100, 100, 22); g.restore(); g.strokeStyle = m.line; g.lineWidth = 3.5 * lwk; g.stroke(q); }
  // tears: two tracks from the lower lid straight down
  if (o.tear > 0) for (const d of [-1, 1]) { const x = d * 70, len = o.tear * 170; const q = tube([[x, 36, 2], [x + d * 6, 36 + len * .45, 3.5], [x - d * 2, 36 + len, 5.5]]); g.fillStyle = 'rgba(190,235,255,.85)'; g.fill(q); g.strokeStyle = '#eafaff'; g.lineWidth = 2; g.stroke(q); g.fillStyle = '#fff'; g.fill(ell(x - d * 4, 36 + len - 4, 2.5, 4)); }
  // one bead of sweat down the side of the nose
  if (o.sweat > 0) { const u = o.sweat, x = 30 + 6 * Math.sin(u * 3), y = -60 + u * 140; stroke(g, [[30, -60], [28, y - 40], [x, y - 10]], 'rgba(235,250,255,.45)', 3);
    const d = blob([[x, y - 18, 1], [x + 10, y - 2], [x + 9, y + 9], [x, y + 13], [x - 9, y + 9], [x - 10, y - 2]]); g.fillStyle = 'rgba(200,240,255,.9)'; g.fill(d); g.strokeStyle = '#6f6fb0'; g.lineWidth = 2; g.stroke(d); g.fillStyle = '#fff'; g.fill(ell(x - 3, y + 2, 3, 4.5)); }
  // bangs: overlapping locks with sharp uneven tips
  const bang = poly([[-150, 20], [-158, -110], [-118, -206], [0, -246], [118, -206], [158, -110], [150, 24], [128, -62], [112, -38], [96, -92], [70, -46], [58, -108], [36, -52], [16, -106], [-12, -38], [-30, -104], [-56, -50], [-66, -112], [-94, -46], [-100, -98], [-124, -34], [-128, -76]]);
  cel(g, bang, { fill: m.hair, shade: m.hairS, sx: -14, sy: -10, line: m.hairL, lw });
  // side locks framing the cheeks
  for (const d of [-1, 1]) { const lock = blob([[d * 120, -170], [d * 168, -60], [d * 162, 70], [d * 178 + sway, 190], [d * 196 + sway, 248, 1], [d * 142 + sway * .6, 180], [d * 132, 90], [d * 140, -10], [d * 112, -100, 1]]);
    cel(g, lock, { fill: m.hair, shade: m.hairS, sx: -d * 10, sy: -8, line: m.hairL, lw }); }
  // angel ring with a zigzag lower edge
  g.fillStyle = m.hairH; g.fill(poly([[-112, -176], [-60, -204], [0, -214], [60, -204], [112, -176], [96, -164], [78, -186], [58, -166], [36, -196], [14, -172], [-8, -198], [-32, -168], [-56, -192], [-78, -162], [-96, -176]]));
  for (const d of [-1, 0, 1]) stroke(g, [[d * 30, -240], [d * 70, -180], [d * 74 + 8, -96]], m.hairL, 2.6 * lwk);
  if (o.scalpShade > 0) { g.save(); g.clip(bang); g.fillStyle = `rgba(10,0,25,${o.scalpShade})`; g.fillRect(-200, -260, 400, 220); g.restore(); }
  g.restore();
}

// ---------- hands ----------
// Elena's right hand (viewer's left) around the clicker. origin = the clicker's top. press 0..1
function clickerHand(g, o) {
  const m = o.m, s = o.s ?? 1, lw = 4 * (o.lwk ?? 1), press = o.press || 0, pale = o.pale || 0;
  g.save(); g.translate(o.x + (o.jit || 0), o.y); g.scale(s, s); g.rotate(o.rot || 0);
  const skin = pale > .5 ? m.skinH : m.skin;
  // forearm in a sweater sleeve
  if (!o.noArm) { cel(g, tube([[-150, 210, 62], [-88, 150, 50], [-42, 104, 40]]), { fill: m.top, shade: m.topS, line: m.topL, lw, sx: -10, sy: -14 }); cel(g, tube([[-56, 116, 38], [-20, 84, 34]]), { fill: m.topS, line: m.topL, lw }); }
  // clicker body
  cel(g, blob([[-30, -6], [30, -6], [36, 20], [30, 118], [0, 132], [-30, 118], [-36, 20]]), { fill: '#4a4668', shade: '#2a2545', hi: '#7d79a8', line: '#141028', lw });
  cel(g, P(p => p.roundRect(-17, -22 + press * 10, 34, 24, 8)), { fill: '#ff5a4a', shade: '#b0283c', hi: '#ffb09a', line: '#3a0a18', lw: lw * .8, sx: -6, sy: -6 });
  stroke(g, [[0, 130], [6, 170], [-30, 215]], '#1b1632', 9);
  // palm behind, four fingers wrapping in front
  cel(g, blob([[-62, 44], [-30, 30], [-18, 86], [-24, 122], [-56, 128], [-74, 92]]), { fill: skin, shade: m.skinS, line: m.line, lw });
  for (let i = 0; i < 4; i++) { const y = 40 + i * 25; const f = tube([[-52, y + 6, 15], [-8, y, 14], [30, y + 3, 13], [46, y + 13, 9]]);
    cel(g, f, { fill: skin, shade: m.skinS, line: m.line, lw: lw * .85, sx: -5, sy: -8 });
    if (pale) { g.fillStyle = `rgba(255,255,255,${pale * .8})`; g.fill(ell(14, y - 4, 11, 5, .1)); } }
  // thumb, resting on the button
  const ty = -38 + press * 14;
  cel(g, tube([[-66, 78, 25], [-58, 26, 21], [-30, ty + 6, 17], [-2, ty, 15]]), { fill: skin, shade: m.skinS, line: m.line, lw, sx: -6, sy: -8 });
  g.fillStyle = m.skinH; g.fill(ell(-8, ty - 4, 10, 5, .25)); stroke(g, [[-20, ty - 9], [-6, ty - 12], [6, ty - 6]], m.line, 2.2);
  g.restore();
}
function restHand(g, o) {       // her other hand, flat on the table
  const m = o.m, lw = 4; g.save(); g.translate(o.x, o.y); g.scale(o.s ?? 1, o.s ?? 1);
  cel(g, tube([[176, -46, 54], [112, -18, 42], [48, 0, 30]]), { fill: m.top, shade: m.topS, line: m.topL, lw, sx: -10, sy: -14 });
  cel(g, blob([[50, -26], [6, -28], [-40, -16], [-44, 6], [0, 20], [48, 24]]), { fill: m.skin, shade: m.skinS, line: m.line, lw });
  for (let i = 0; i < 4; i++) cel(g, tube([[-30, -14 + i * 11, 10], [-66 - (i === 1 ? 8 : 0), -6 + i * 10, 8], [-86 - (i === 1 ? 8 : 0), 3 + i * 9, 6]]), { fill: m.skin, shade: m.skinS, line: m.line, lw: 3, sx: -3, sy: -5 });
  g.restore();
}

// ---------- Elena seated: torso and arms (no head). Origin at table centre y ----------
function elenaTorso(g, m, o = {}) {
  const lw = 4.2, br = o.breath || 0;
  const nt = o.neckTop ?? 1010; cel(g, blob([[466, nt], [614, nt], [622, 1110], [458, 1110]]), { fill: m.skin, shade: m.skinS, line: m.line, lw });          // neck
  g.fillStyle = m.skinS; g.fill(blob([[462, 1030], [618, 1030], [588, 1078], [540, 1096], [492, 1078]]));
  const body = blob([[468, 1082, 1], [540, 1126], [612, 1082, 1], [720, 1120 - br], [792, 1178 - br], [800, 1392, 1], [280, 1392, 1], [288, 1178 - br], [360, 1120 - br]]);
  cel(g, body, { fill: m.top, shade: m.topS, line: m.topL, lw, sx: -34, sy: -18, rim: m.topH, rx: 8, ry: 6 });
  stroke(g, [[468, 1086], [540, 1136], [612, 1086]], m.topL, 10); stroke(g, [[476, 1100], [540, 1148], [604, 1100]], m.topS, 8);
  for (const d of [-1, 1]) { const arm = tube([[540 + d * 224, 1170 - br, 56], [540 + d * 290, 1270, 50], [540 + d * 318, 1356, 46]]); cel(g, arm, { fill: m.top, shade: m.topS, line: m.topL, lw, sx: -d * 14, sy: -12 });
    stroke(g, [[540 + d * 210, 1220], [540 + d * 226, 1290], [540 + d * 216, 1370]], m.topL, 3.5); }
}

// ---------- under the table: legs, ankles, chair ----------
function underTable(g, m, o = {}) {
  const night = m === MODEL.night;
  const wood = night ? ['#2d2650', '#181232'] : ['#7d8aa0', '#57627a'];
  for (const x of [230, 850]) cel(g, P(p => p.roundRect(x - 17, 1430, 34, 440, 8)), { fill: wood[0], shade: wood[1], line: '#0d0820', lw: 4, sx: -12, sy: 0 });
  cel(g, P(p => p.roundRect(214, 1640, 652, 24, 8)), { fill: wood[1], line: '#0d0820', lw: 3 });
  const sh = o.shake || 0;
  for (const d of [-1, 1]) {
    const x = 540 + d * 150 + d * sh * hash(on(o.t || 0, 12) * 7);
    cel(g, tube([[x + d * 20, 1400, 62], [x + d * 4, 1530, 52], [x, 1600, 40]]), { fill: night ? '#332a60' : '#4d6fa8', shade: night ? '#1d1641' : '#33507f', line: '#100a28', lw: 4, sx: -d * 14, sy: -6 });   // jeans, cropped
    cel(g, tube([[x, 1588, 31], [x - d * 4, 1680, 21], [x - d * 4, 1738, 19]]), { fill: m.skin, shade: m.skinS, line: m.line, lw: 4, sx: -d * 9, sy: 0 });             // bare ankle
    stroke(g, [[x - d * 14, 1690], [x - d * 17, 1706], [x - d * 13, 1718]], m.line, 2.5);
    cel(g, blob([[x - 34, 1738], [x + 26, 1736], [x + d * 52 + 6, 1776], [x + d * 42, 1798], [x - 36, 1794]]), { fill: night ? '#221a44' : '#59364a', shade: night ? '#120c2a' : '#38202e', line: '#0b0618', lw: 4 });
  }
}
function tableTop(g, night) {
  const c = night ? ['#4a4276', '#2b2454', '#8d86c4'] : ['#d9c9a6', '#a98f6e', '#fff3d4'];
  cel(g, poly([[70, 1372], [1010, 1372], [1066, 1412], [14, 1412]]), { fill: c[0], line: '#141030', lw: 4 });
  cel(g, P(p => p.roundRect(14, 1412, 1052, 42, 8)), { fill: c[1], line: '#141030', lw: 4 });
  stroke(g, [[24, 1416], [1056, 1416]], c[2], 4);
}

// ---------- the bowl (we look out through it) ----------
const BOWL = { x: 540, y: 850, ri: 410, ro: 488 };
function bowl(g, e, o = {}) {
  const { x, y, ri, ro } = BOWL, night = !o.lit;
  const ring = P(p => { p.arc(x, y, ro, 0, Math.PI * 2); p.arc(x, y, ri, 0, Math.PI * 2, true); });
  const gr = g.createRadialGradient(x, y - 40, ri - 10, x, y, ro);
  if (night) { gr.addColorStop(0, '#f4f7ff'); gr.addColorStop(.35, '#c4cdf0'); gr.addColorStop(.8, '#8087bd'); gr.addColorStop(1, '#4e4f8a'); }
  else { gr.addColorStop(0, '#ffffff'); gr.addColorStop(.6, '#e6ecef'); gr.addColorStop(1, '#b3bfcc'); }
  g.fillStyle = gr; g.fill(ring, 'evenodd');
  g.save(); g.clip(ring, 'evenodd'); g.fillStyle = night ? 'rgba(40,30,90,.35)' : 'rgba(90,110,140,.2)'; g.fill(poly([[x - ro, y + 160], [x + ro, y - 40], [x + ro, y + ro], [x - ro, y + ro]])); g.restore();
  g.strokeStyle = night ? '#262254' : '#6e7c90'; g.lineWidth = 6; for (const r of [ri, ro]) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke(); }
  g.strokeStyle = night ? '#ffffff' : '#ffffff'; g.lineWidth = 4; g.beginPath(); g.arc(x, y, ri + 10, Math.PI * .95, Math.PI * 1.75); g.stroke();
  if (night && e) { e.strokeStyle = `rgba(150,180,255,${.34 * (o.glow ?? 1)})`; e.lineWidth = ro - ri - 8; e.beginPath(); e.arc(x, y, (ri + ro) / 2, 0, Math.PI * 2); e.stroke(); }
}
function flash(g, e, fx, fy, k) {          // k: seconds since the blip
  if (k < 0 || k > .55) return; const a = k < .08 ? k / .08 : 1 - (k - .08) / .47;
  for (const c of [g, e]) { c.save(); c.globalAlpha = a; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(fx, fy, 17 + 4 * a, 0, 7); c.fill();
    c.strokeStyle = '#ffffff'; c.lineWidth = 5; const L = 70 * a; c.beginPath(); c.moveTo(fx - L, fy); c.lineTo(fx + L, fy); c.moveTo(fx, fy - L); c.lineTo(fx, fy + L); c.stroke(); c.restore(); }
}
function chinRest(g, m) {
  for (const d of [-1, 1]) cel(g, tube([[540 + d * 420, 1100, 15], [540 + d * 250, 1112, 14], [540 + d * 108, 1076, 13]]), { fill: m.rest, shade: m.restS, line: '#22204a', lw: 4, sx: 0, sy: -8 });
  cel(g, blob([[428, 1048], [474, 1070], [540, 1078], [606, 1070], [652, 1048], [646, 1092], [598, 1110], [482, 1110], [434, 1092]]), { fill: m.rest, shade: m.restS, hi: '#ffffff', line: '#22204a', lw: 4.5 });
}

// ---------- the room (painted background) ----------
const bgCache = {};
function paintRoom(lit) {
  const key = lit ? 'lit' : 'night'; if (bgCache[key]) return bgCache[key];
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), R = rnd(lit ? 9 : 4);
  const grad = (x0, y0, x1, y1, stops) => { const gr = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([p, col]) => gr.addColorStop(p, col)); return gr; };
  g.fillStyle = lit ? grad(0, 0, 0, H, [[0, '#cfe6dd'], [.3, '#e8f1e4'], [.7, '#bcd6d1'], [1, '#6f8b98']]) : grad(0, 0, 0, H, [[0, '#04020d'], [.22, '#110c2e'], [.5, '#27205a'], [.72, '#181240'], [1, '#02010a']]);
  g.fillRect(0, 0, W, H);
  // side walls converge upward: a narrow, too-tall room
  for (const d of [-1, 1]) { const X = x => d < 0 ? x : W - x;
    g.fillStyle = lit ? grad(X(0), 0, X(150), 0, [[0, '#86a9ab'], [1, '#aecbc6']]) : grad(X(0), 0, X(170), 0, [[0, '#05030f'], [1, '#161038']]);
    g.fill(poly([[X(0), 0], [X(230), 380], [X(150), 1460], [X(0), 1720]]));
    stroke(g, [[X(230), 380], [X(150), 1460]], lit ? '#6f9296' : '#2e2766', 5); }
  // ceiling: acoustic tiles in perspective, sinking into shadow
  const vy = 560, yAt = z => 380 - z * 380, xAt = (u, y) => 540 + u * (vy - y) * 1.72;
  for (let r = 0; r < 5; r++) for (let i = -3; i < 3; i++) {
    const y0 = yAt(r / 4.2), y1 = yAt((r + 1) / 4.2);
    const q = poly([[xAt(i / 3, y0), y0], [xAt((i + 1) / 3, y0), y0], [xAt((i + 1) / 3, y1), y1], [xAt(i / 3, y1), y1]]);
    const v = R(); g.fillStyle = lit ? `rgb(${222 + v * 20},${236 + v * 14},${228 + v * 14})` : `rgb(${24 - r * 4 + v * 7},${19 - r * 3 + v * 6},${56 - r * 9 + v * 10})`; g.fill(q);
    g.strokeStyle = lit ? '#8fb0ae' : `rgba(110,100,190,${.55 - r * .11})`; g.lineWidth = 3.5; g.stroke(q);
    g.save(); g.clip(q); g.fillStyle = lit ? 'rgba(90,120,120,.28)' : 'rgba(150,140,230,.14)'; for (let k = 0; k < 46; k++) { const x = lerp(xAt(i / 3, y0), xAt((i + 1) / 3, y0), R()), y = lerp(y1, y0, R()); g.fillRect(x, y, 3, 3); } g.restore(); }
  stroke(g, [[230, 380], [850, 380]], lit ? '#6f9296' : '#322a70', 6);
  // back wall furniture
  if (lit) {
    // eye chart and a cabinet
    cel(g, P(p => p.roundRect(196, 470, 130, 210, 8)), { fill: '#fdfbf0', line: '#4d6468', lw: 5 });
    g.fillStyle = '#2b3a44'; g.textAlign = 'center'; let y = 522; for (const [txt, sz] of [['E', 46], ['F P', 30], ['T O Z', 22], ['L P E D', 16], ['P E C F D', 12]]) { g.font = `700 ${sz}px "Barlow SC"`; g.fillText(txt, 261, y); y += sz + 7; }
    cel(g, P(p => p.roundRect(850, 1010, 190, 380, 10)), { fill: '#9fc0bd', shade: '#7a9d9f', line: '#3f5e66', lw: 5 }); for (const y2 of [1110, 1230]) stroke(g, [[872, y2], [1018, y2]], '#3f5e66', 5);
  } else {
    cel(g, P(p => p.roundRect(196, 470, 130, 210, 8)), { fill: '#2c2660', line: '#120c30', lw: 5 });
    g.fillStyle = '#6a64b0'; g.textAlign = 'center'; let y = 522; for (const [txt, sz] of [['E', 46], ['F P', 30], ['T O Z', 22], ['L P E D', 16]]) { g.font = `700 ${sz}px "Barlow SC"`; g.fillText(txt, 261, y); y += sz + 7; }
    cel(g, P(p => p.roundRect(850, 1010, 190, 380, 10)), { fill: '#1b1446', line: '#08051c', lw: 5 });
  }
  // floor
  g.fillStyle = lit ? grad(0, 1460, 0, H, [[0, '#7f9ea6'], [1, '#4a6273']]) : grad(0, 1460, 0, H, [[0, '#0d0828'], [.6, '#05030f'], [1, '#000']]);
  g.fill(poly([[150, 1460], [930, 1460], [W, 1720], [W, H], [0, H], [0, 1720]]));
  if (lit) for (let i = -6; i <= 6; i++) stroke(g, [[540 + i * 70, 1460], [540 + i * 160, H]], 'rgba(230,245,245,.22)', 3);
  return (bgCache[key] = c);
}
function ceilingLamps(g, e) {          // fluorescent tubes, lights on
  for (const [x, y, w] of [[300, 250, 190], [590, 250, 190], [360, 80, 250]]) {
    cel(g, poly([[x, y], [x + w, y], [x + w + 14, y + 64], [x - 14, y + 64]]), { fill: '#ffffff', line: '#7fa6a8', lw: 5 });
    for (const c of [e]) { c.fillStyle = 'rgba(235,255,245,.85)'; c.fillRect(x, y + 6, w, 52); }
  }
}

// ---------- the things ----------
const BONE = { fill: '#cfd0e6', shade: '#8a86b8', line: '#2a2250', hi: '#eef0ff' };
function hangArm(g, x, k, t, side, seed) {   // one long thin arm unfurling down from the top. k 0..1
  if (k <= 0) return; const sway = Math.sin(on(t, 8) * 1.3 + seed) * 5;
  const end = [x + side * 6 + sway, lerp(-80, 545 + seed * 9, k)];
  const a = [x + side * 190, -200], b = [x + side * 215, end[1] * .46 + sway], c = [end[0] + side * 22, end[1] - 70];
  cel(g, tube([[...a, 24], [...b, 17], [...c, 11], [...end, 13]].map(q => q)), { ...BONE, lw: 4, sx: -side * 9, sy: -4 });
  g.fillStyle = BONE.shade; g.fill(ell(b[0], b[1], 17, 21)); g.strokeStyle = BONE.line; g.lineWidth = 4; g.stroke(ell(b[0], b[1], 17, 21));
  const curl = 1 - sm(seg(k, .6, 1));
  for (let i = 0; i < 4; i++) { const ux = (i - 1.5) * 17; const tip = [end[0] + ux * 1.5 - side * curl * 14, end[1] + 112 - Math.abs(i - 1.5) * 16 - curl * 66];
    const mid = [end[0] + ux * 1.3 + side * curl * 20, end[1] + 56];
    cel(g, tube([[end[0] + ux * .5, end[1], 8], [...mid, 7], [...tip, 2]]), { ...BONE, lw: 3, sx: -side * 4, sy: -3 });
    g.fillStyle = BONE.shade; g.fill(ell(mid[0], mid[1], 7, 8)); }
}
function knuckles(g, x, y, k, s = 1) {      // four long fingers coming out of the dark and hooking over the lip (y). k 0..1
  if (k <= 0) return; g.save(); g.translate(x, y); g.scale(s, s);
  for (let i = 0; i < 4; i++) { const u = sm(seg(k, i * .14, .55 + i * .14)); if (u <= 0) continue;
    const fx = -66 + i * 44, len = 70 + (i === 1 || i === 2 ? 24 : 0) - (i === 3 ? 10 : 0), splay = (i - 1.5) * 5;
    const f = tube([[fx - splay * 2, -92 + (1 - u) * 50, 7], [fx - splay, -44, 10], [fx, -13 * u, 19], [fx + splay * .5, 18 * u, 11], [fx + splay, len * u * .62, 13], [fx + splay * 1.6, len * u, 7], [fx + splay * 1.7, len * u + 9, 1.5]]);
    const gr = g.createLinearGradient(0, -90, 0, 0); gr.addColorStop(0, '#171035'); gr.addColorStop(1, BONE.fill);
    cel(g, f, { fill: gr, shade: 'rgba(80,70,140,.55)', line: BONE.line, lw: 4, sx: -9, sy: -3 });
    g.fillStyle = BONE.hi; g.fill(ell(fx - 3, -14 * u, 7, 5, -.3));
    stroke(g, [[fx - 8, len * u * .62 - 3], [fx + splay, len * u * .62 + 3], [fx + 10, len * u * .62 - 5]], BONE.line, 2.2);
    stroke(g, [[fx + splay * 1.6 - 3, len * u - 8], [fx + splay * 1.7, len * u + 8]], '#3a2a5a', 3); }
  g.restore();
}
function hangHead(g, e, k, t, o = {}) {      // upside-down silhouette with hair falling toward her scalp
  if (k <= 0) return; const y = lerp(-420, o.y ?? 300, k) + Math.sin(on(t, 6) * 2) * 3, x = 540;
  g.save(); g.translate(x, y);
  stroke(g, [[0, -700], [-8, -360], [0, -130]], '#0b0620', 90);
  const hair = [[-150, -150], [-190, -20], [-214, 120], [-236, 236, 1], [-178, 150], [-168, 290, 1], [-118, 160], [-86, 232, 1], [-58, 112], [-20, 176, 1], [6, 100], [44, 214, 1], [70, 118], [128, 288, 1], [142, 148], [208, 250, 1], [196, 100], [188, -30], [146, -154], [0, -196]];
  cel(g, blob(hair), { fill: '#0b0620', line: '#3b2f86', lw: 5, rim: '#5b62d8', rx: -6, ry: 4 });
  cel(g, blob([[0, -120], [78, -96], [98, -8], [70, 70], [26, 108], [0, 114], [-26, 108], [-70, 70], [-98, -8], [-78, -96]]), { fill: '#171033', line: '#3b2f86', lw: 4, rim: '#6a74e0', rx: -5, ry: -4 });
  for (const d of [-1, 1]) { g.fillStyle = '#eaf0ff'; g.fill(ell(d * 40, 8, 8, 5 * (o.eyes ?? 1), d * -.3)); if (e) { e.fillStyle = 'rgba(200,215,255,.7)'; e.fill(ell(x + d * 40, y + 8, 13, 9 * (o.eyes ?? 1))); } }
  g.restore();
}
function underFace(g, k, t, o = {}) {        // the second face. its chin ends flat on the table edge. k 0..1 rises
  if (k <= 0) return; const s = o.s ?? 1, x = o.x ?? 540, y = (o.y ?? 1262) + (1 - k) * 420;
  g.save(); g.translate(x, y); g.scale(s, s);
  cel(g, blob([[0, -138], [92, -116], [118, -30], [106, 56], [66, 110, 1], [-66, 110, 1], [-106, 56], [-118, -30], [-92, -116]]), { fill: '#d5d3e8', shade: '#8d88bb', hi: '#f3f2ff', line: '#271d4c', lw: 5, sx: -16, sy: -16 });
  for (const d of [-1, 1]) {
    g.fillStyle = 'rgba(70,50,120,.5)'; g.fill(ell(d * 48, -8, 40, 36, d * .12));
    g.fillStyle = '#05010d'; g.fill(ell(d * 46, -10, 29, 25 * (o.open ?? 1), d * .14));
    g.fillStyle = '#ffffff'; g.fill(ell(d * 46 + 2, -22 * (o.open ?? 1), 3, 3));       // one pin of light: it is looking up
  }
  stroke(g, [[-5, 30], [-7, 44]], '#271d4c', 4); stroke(g, [[5, 30], [7, 44]], '#271d4c', 4);
  stroke(g, [[-40, 78], [0, 74], [40, 78]], '#271d4c', 5);
  for (const [a, b, c] of [[[-20, -138], [-70, -60], [-104, 60]], [[8, -138], [-20, -86], [-48, -52]], [[18, -136], [76, -84], [110, 40]], [[0, -138], [30, -104], [34, -58]]]) stroke(g, [a, b, c], '#140b2e', 7);
  g.restore();
}
function paleHand(g, x, y, k, side) {        // a hand curling round a chair leg
  if (k <= 0) return; g.save(); g.translate(x, y); g.scale(side, 1);
  const u = sm(k);
  cel(g, tube([[190, 260, 30], [110, 120, 20], [lerp(130, 40, u), 16, 16]]), { ...BONE, lw: 4, sx: -8, sy: -4 });
  for (let i = 0; i < 4; i++) { const fy = -34 + i * 24, c = sm(seg(k, .2 + i * .1, .7 + i * .1));
    cel(g, tube([[lerp(132, 42, u), 10 + i * 6, 11], [lerp(96, 6, u), fy, 9], [lerp(70, -24, c), fy + 6, 7], [lerp(48, -12, c), fy + 20 * c, 3]]), { ...BONE, lw: 3.5, sx: -4, sy: -3 }); }
  g.restore();
}

// ---------- Dr. Vance. origin = face centre, face ~ 270 x 390 at s=1 ----------
const DOC = {
  lit: { skin: '#eec4a2', skinS: '#c68d77', skinH: '#ffe3c8', line: '#5a2c28', hair: '#b8b6c4', hairS: '#7f7d96', hairH: '#eeeef8', hairL: '#3a3850', coat: '#f4f6f4', coatS: '#b9c8cc', coatL: '#4c6270', shirt: '#8fb6d0', tie: '#7a2f4a', frame: '#2a2438' },
  night: { skin: '#9f84a8', skinS: '#634c80', skinH: '#c9b4d4', line: '#1f0d28', hair: '#77749c', hairS: '#46436c', hairH: '#b9b8e6', hairL: '#14112c', coat: '#8f94c4', coatS: '#545690', coatL: '#1c1a40', shirt: '#4a5590', tie: '#44183c', frame: '#0c0816' },
};
function vance(g, e, o) {
  const m = o.lit ? DOC.lit : DOC.night, s = o.s ?? 1, lw = 4.2 * (o.lwk ?? 1), tilt = o.tiltUp || 0, lwk = o.lwk ?? 1;
  g.save(); g.translate(o.x, o.y); g.rotate(o.rot || 0); g.scale(s, s);
  // coat and collar
  cel(g, blob([[-86, 190, 1], [0, 226], [86, 190, 1], [230, 250], [306, 330], [340, 760, 1], [-340, 760, 1], [-306, 330], [-230, 250]]), { fill: m.coat, shade: m.coatS, line: m.coatL, lw, sx: -40, sy: -18 });
  cel(g, poly([[-84, 196], [0, 236], [84, 196], [44, 460], [0, 520], [-44, 460]]), { fill: m.shirt, line: m.coatL, lw });
  cel(g, poly([[-22, 240], [22, 240], [15, 272], [32, 440], [0, 490], [-32, 440], [-15, 272]]), { fill: m.tie, line: m.hairL, lw: lw * .8 });
  for (const d of [-1, 1]) cel(g, poly([[d * 84, 194], [d * 150, 268], [d * 110, 312], [d * 146, 342], [d * 44, 500], [d * 40, 420], [d * 76, 296]]), { fill: m.coat, shade: m.coatS, line: m.coatL, lw, sx: -d * 8, sy: -8 });
  cel(g, blob([[-66, 90, 1], [66, 90, 1], [72, 210], [0, 236], [-72, 210]]), { fill: m.skin, shade: m.skinS, line: m.line, lw, sx: -26, sy: -40 });
  // head; tilting the chin up shifts the features up and opens the underside of the jaw
  const dy = -tilt * 46;
  g.save(); g.translate(0, -tilt * 26);
  for (const d of [-1, 1]) cel(g, ell(d * 134, 14 + tilt * 30, 20, 36, d * -.1), { fill: m.skin, shade: m.skinS, line: m.line, lw });
  const face = blob([[0, -196 + tilt * 22], [98, -176 + tilt * 14], [132, -84], [134, 16], [120, 92], [88, 160 - tilt * 18, 1], [36, 194 - tilt * 26], [-36, 194 - tilt * 26], [-88, 160 - tilt * 18, 1], [-120, 92], [-134, 16], [-132, -84], [-98, -176 + tilt * 14]]);
  cel(g, face, { fill: m.skin, shade: m.skinS, line: m.line, lw, sx: -26, sy: -12 });
  if (tilt > 0) { g.save(); g.clip(face); g.fillStyle = m.skinS; g.fill(blob([[-130, 120, 1], [0, 172 - tilt * 40], [130, 120, 1], [130, 240, 1], [-130, 240, 1]])); g.restore(); stroke(g, [[-92, 128 - tilt * 6], [0, 172 - tilt * 40], [92, 128 - tilt * 6]], m.line, 3); }
  // age lines
  stroke(g, [[-56, -106 + dy], [0, -112 + dy], [58, -106 + dy]], m.skinS, 4);
  for (const d of [-1, 1]) { stroke(g, [[d * 34, 56 + dy], [d * 56, 88 + dy], [d * 52, 120 + dy]], m.skinS, 4); }
  // eyes
  const smile = o.smile || 0, open = o.open ?? 1;
  for (const d of [-1, 1]) { g.save(); g.translate(d * 58, -18 + dy);
    if (smile > .6) stroke(g, [[-28, 6], [0, -10], [28, 6]], m.line, 6 * lwk);
    else if (open < .1) stroke(g, [[-28, 2], [0, 6], [28, 2]], m.line, 6 * lwk);
    else { const q = P(p => { p.moveTo(-30, 2); p.quadraticCurveTo(-2, -17 * open, 30, -3); p.quadraticCurveTo(4, 13 * open, -30, 2); }); g.fillStyle = '#eef0f4'; g.fill(q); g.save(); g.clip(q); g.fillStyle = m.frame; g.fill(ell((o.px || 0) * 10, (o.py || 0) * 8 - 2, 10, 11)); g.restore(); stroke(g, [[-32, 2], [-2, -15 * open - 1], [32, -4]], m.line, 5.5 * lwk); }
    g.restore();
    stroke(g, [[d * 22, -54 + dy + (o.cold ? 6 : -4)], [d * 58, -62 + dy], [d * 100, -54 + dy - (o.cold ? 4 : 0)]], m.hairS, 9 * lwk); }
  // glasses: thin rectangles; glare hides the eyes when o.glare > 0
  for (const d of [-1, 1]) { const q = P(p => p.roundRect(d * 58 - 46, -46 + dy, 92, 58, 12));
    if (o.glare > 0) { g.save(); g.globalAlpha = o.glare; g.fillStyle = o.lit ? '#f4ffff' : '#cfe6ff'; g.fill(q); g.restore(); if (e) { e.save(); e.translate(o.x, o.y); e.rotate(o.rot || 0); e.scale(s, s); e.translate(0, -tilt * 26); e.globalAlpha = o.glare * .7; e.fillStyle = '#bfe0ff'; e.fill(q); e.restore(); } }
    g.strokeStyle = m.frame; g.lineWidth = 6 * lwk; g.stroke(q);
    g.save(); g.clip(q); stroke(g, [[d * 58 - 30, 16 + dy], [d * 58 + 8, -52 + dy]], 'rgba(255,255,255,.55)', 8); g.restore(); }
  stroke(g, [[-12, -26 + dy], [0, -32 + dy], [12, -26 + dy]], m.frame, 5);
  for (const d of [-1, 1]) stroke(g, [[d * 104, -28 + dy], [d * 132, -6 + dy * .4]], m.frame, 5);
  // nose
  g.fillStyle = m.skinS; g.fill(poly([[4, -10 + dy], [28, 62 + dy], [2, 68 + dy]])); stroke(g, [[24, 62 + dy], [10, 72 + dy], [-12, 68 + dy]], m.line, 3.5);
  // mouth
  const talk = o.talk || 0;
  if (talk > 0) { const h = 6 + talk * 22; const q = blob([[-32, 112 + dy, 1], [0, 108 + dy], [32, 112 + dy, 1], [18, 112 + dy + h], [-18, 112 + dy + h]]); g.fillStyle = '#3f0e22'; g.fill(q); g.strokeStyle = m.line; g.lineWidth = 3.5; g.stroke(q); }
  else stroke(g, [[-42, 118 + dy - smile * 18], [0, 118 + dy + smile * 12], [42, 118 + dy - smile * 18]], m.line, 5 * lwk);
  // swept-back grey hair
  const hair = blob([[-138, -40, 1], [-150, -130], [-108, -224 + tilt * 30], [-10, -256 + tilt * 34], [92, -236 + tilt * 30], [146, -150], [140, -36, 1], [122, -104], [92, -146, 1], [52, -176], [-4, -172, 1], [-22, -150], [-52, -168, 1], [-96, -144], [-122, -100]]);
  cel(g, hair, { fill: m.hair, shade: m.hairS, hi: m.hairH, line: m.hairL, lw, sx: -14, sy: -12 });
  for (let i = 0; i < 4; i++) stroke(g, [[-44 + i * 34, -176 + tilt * 6], [-60 + i * 44, -226 + tilt * 30], [-90 + i * 52, -236 + tilt * 34]], m.hairS, 4);
  g.restore(); g.restore();
}
function coatArm(g, m, pts) { cel(g, tube(pts), { fill: m.coat, shade: m.coatS, line: m.coatL, lw: 4.5, sx: -16, sy: -12 }); }
function gripHand(g, m, x, y, dir, s = 1) {  // a hand pinching a sheet edge. dir: +1 the fingers point right
  g.save(); g.translate(x, y); g.scale(dir * s, s);
  cel(g, blob([[-96, -26], [-42, -40], [-14, -16], [-16, 34], [-52, 56], [-98, 38]]), { fill: m.skin, shade: m.skinS, line: m.line, lw: 4 });
  cel(g, tube([[-52, -20, 18], [-10, -30, 14], [28, -14, 10]]), { fill: m.skin, shade: m.skinS, line: m.line, lw: 4, sx: -4, sy: -8 });
  for (let i = 0; i < 3; i++) cel(g, tube([[-56, 14 + i * 20, 12], [-20, 22 + i * 21, 10], [-2, 16 + i * 21, 8]]), { fill: m.skin, shade: m.skinS, line: m.line, lw: 3.5, sx: -4, sy: -6 });
  g.restore();
}

// ---------- the visual field chart ----------
let chartC = null;
function chartSheet() {
  if (chartC) return chartC;
  const w = 620, h = 1560, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), R = rnd(77);
  g.fillStyle = '#f2ecd8'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(150,130,90,.07)'; for (let i = 0; i < 2600; i++) g.fillRect(R() * w, R() * h, 2, 2);
  g.fillStyle = '#35304a'; for (let y = 24; y < h; y += 46) { g.beginPath(); g.arc(22, y, 9, 0, 7); g.arc(w - 22, y, 9, 0, 7); g.fill(); }
  g.textAlign = 'center'; g.font = '700 34px "Barlow SC"'; g.fillText('VISUAL FIELD  ·  PERIPHERAL', w / 2, 58);
  g.font = '500 26px "Barlow SC"'; g.fillText('SUBJECT: ELENA      EYE: BOTH', w / 2, 96);
  g.strokeStyle = '#8b83a0'; g.lineWidth = 2; g.strokeRect(62, 118, w - 124, h - 172);
  g.setLineDash([8, 10]); g.beginPath(); g.moveTo(w / 2, 118); g.lineTo(w / 2, h - 54); g.moveTo(62, h / 2 + 32); g.lineTo(w - 62, h / 2 + 32); g.stroke(); g.setLineDash([]);
  for (let y = 150; y < h - 70; y += 38) for (let x = 90; x < w - 80; x += 36) { g.fillStyle = '#4a4360'; g.beginPath(); g.arc(x + (R() - .5) * 3, y + (R() - .5) * 3, 3.6, 0, 7); g.fill(); }
  // charcoal smudges: missed clicks
  const smudge = (path, a = 1) => { g.save(); for (const [blur, al] of [[16, .55], [6, .7], [0, .82]]) { g.filter = blur ? `blur(${blur}px)` : 'none'; g.globalAlpha = al * a; g.fillStyle = '#17101f'; g.fill(path); } g.restore();
    g.save(); g.clip(path); g.fillStyle = '#f2ecd8'; g.globalAlpha = .12; for (let i = 0; i < 1400; i++) g.fillRect(R() * w, R() * h, 2.5, 2.5); g.restore(); };
  // top: a hand upside down, fingertips reaching down
  smudge(blob([[110, 120, 1], [510, 120, 1], [486, 200], [420, 236], [200, 236], [134, 200]]));
  for (const [x, len, wd, lean] of [[152, 200, 28, -26], [232, 318, 30, -8], [318, 362, 31, 2], [402, 306, 29, 14], [474, 188, 25, 34]]) {
    smudge(tube([[x, 190, wd * 1.05], [x + lean * .4, 190 + len * .5, wd * .62], [x + lean * .7, 190 + len * .66, wd * .78], [x + lean, 190 + len - 20, wd * .66], [x + lean, 190 + len, 8]])); }
  // bottom: a grinning jaw coming up
  smudge(blob([[86, h - 420], [150, h - 250], [310, h - 196], [470, h - 250], [534, h - 420], [556, h - 236], [458, h - 80], [310, h - 54], [162, h - 80], [64, h - 236]]));
  for (let i = 0; i < 9; i++) { const u = (i + .5) / 9, x = lerp(116, 504, u), y = h - 366 + Math.sin(u * Math.PI) * 146, len = 52 + Math.sin(u * Math.PI) * 26;
    smudge(poly([[x - 19, y], [x, y - len], [x + 19, y]]), .95); }
  for (let i = 0; i < 8; i++) { const u = (i + 1) / 9, x = lerp(116, 504, u), y = h - 398 + Math.sin(u * Math.PI) * 116; smudge(poly([[x - 14, y - 12], [x, y + 36], [x + 14, y - 12]]), .8); }
  return (chartC = c);
}
