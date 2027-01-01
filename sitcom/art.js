// Paper-cutout rigs, sets and frame renderer. Everything is drawn from one definition per character.
const W = 1920, H = 1080, FLOOR = 940;
let g;                                                    // current canvas context
const INK = '#2b2233';
const lerp = (a, b, p) => a + (b - a) * p;
const ease = p => p < 0 ? 0 : p > 1 ? 1 : p * p * (3 - 2 * p);

// ------------------------------------------------------------ paper primitives
function paper(path, fill, { shadow = 7, edge = true } = {}) {
  if (shadow) { g.save(); g.translate(shadow * .7, shadow); g.fillStyle = 'rgba(30,15,40,.22)'; g.beginPath(); path(); g.fill(); g.restore(); }
  g.fillStyle = fill; g.beginPath(); path(); g.fill();
  if (edge) { g.strokeStyle = 'rgba(30,15,40,.28)'; g.lineWidth = 2.5; g.stroke(); }
}
const oval = (x, y, rx, ry, rot = 0) => () => g.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, 7);
const box = (x, y, w, h, r = 12) => () => g.roundRect(x, y, w, h, r);
const poly = (...p) => () => { g.moveTo(p[0][0], p[0][1]); p.slice(1).forEach(q => g.lineTo(q[0], q[1])); g.closePath(); };
function line(pts, color, w) {
  g.strokeStyle = color; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(...pts[0]); pts.slice(1).forEach(p => g.lineTo(...p)); g.stroke();
}
function limb(pts, color, w) {                           // jointed cut-paper strip with a pin at the joint
  g.save(); g.translate(5, 7); line(pts, 'rgba(30,15,40,.22)', w); g.restore();
  line(pts, 'rgba(30,15,40,.35)', w + 4); line(pts, color, w);
  g.fillStyle = 'rgba(30,15,40,.25)'; g.beginPath(); g.arc(pts[1][0], pts[1][1], 5, 0, 7); g.fill();
}
function curve(x, y, x1, y1, x2, y2, color, w) {
  g.strokeStyle = color; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x1, y1, x2, y2); g.stroke();
}
function text(s, x, y, size, color, o = {}) {
  g.font = `900 ${size}px "Arial Rounded MT Bold", "DejaVu Sans", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (o.outline) { g.lineJoin = 'round'; g.lineWidth = o.outline; g.strokeStyle = INK; g.strokeText(s, x, y); }
  g.fillStyle = color; g.fillText(s, x, y);
}

// ------------------------------------------------------------ cast
const CAST = {
  lou:     { skin: '#f2b48c', leg: 105, torso: 200, sh: 100, rx: 112, ry: 100, eye: [40, 25, 30], pants: '#3d4a7a', shoe: '#402a26', sleeve: '#e9edf2', my: 56, cap: '#ffb347' },
  bea:     { skin: '#b9794f', leg: 170, torso: 190, sh: 70,  rx: 90,  ry: 106, eye: [35, 23, 27], pants: '#2f2a3f', shoe: '#c9415c', sleeve: '#f4d35e', my: 54, cap: '#f7a8ff' },
  pudding: { skin: '#f6cfc0', leg: 100, torso: 170, sh: 82,  rx: 108, ry: 126, eye: [38, 27, 32], pants: '#55704a', shoe: '#5b3b2a', sleeve: '#789b66', my: 62, cap: '#a8f0a0' },
  dot:     { skin: '#ffd9b8', leg: 125, torso: 175, sh: 62,  rx: 98,  ry: 96,  eye: [37, 25, 31], pants: '#ffd9b8', shoe: '#2f6f8f', sleeve: '#ffd9b8', my: 48, cap: '#8fe3ff' },
};
const ARMS = { down: [12, 6], up: [150, 18], hip: [52, -108], chest: [28, -128], wave: [112, 68], present: [62, 38],
  head: [118, 102], pinch: [62, 108], cheeks: [28, 170], point: [92, 4], scissors: [58, 62], reach: [98, 22], broom: [38, 18] };
const EXPR = {  //          lidTop lidBot brow-in brow-out browY  pupil eye   smile
  neutral:   [.08, 0,   0,   0,   0,   1,   1,    .2],
  happy:     [.05, .14, -4,  -2,  -8,  1.1, 1,    1],
  smile:     [.12, .2,  -3,  0,   -6,  1,   1,    .7],
  excited:   [0,   0,   -8,  -6,  -20, 1.2, 1.12, 1],
  flat:      [.46, 0,   3,   3,   6,   .9,  1,    0],
  smirk:     [.38, .08, 8,   -8,  0,   .95, 1,    .6],
  worried:   [.04, 0,   -16, 8,   -8,  .75, 1.05, -.6],
  sad:       [.3,  0,   -16, 10,  0,   1,   1,    -1],
  cry:       [.34, .1,  -20, 12,  -2,  1.2, 1,    -1],
  angry:     [.2,  .1,  18,  -8,  6,   .9,  1,    -.5],
  shock:     [0,   0,   -6,  -6,  -28, .45, 1.28, -.2],
  scream:    [0,   0,   -22, 4,   -34, .35, 1.42, -1],
  focus:     [.3,  .3,  12,  -2,  4,   .8,  1,    -.1],
  presneeze: [.62, .3,  -20, 6,   -14, .8,  1,    -.4],
  sneeze:    [1,   0,   16,  -6,  8,   1,   1,    -.5],
};

// ------------------------------------------------------------ face
function mouth(kind, x, y, s, smile, turn) {
  g.save(); g.translate(x, y); g.scale(s * (1 - Math.abs(turn) * .18), s);
  const hole = (path, teeth, tongue) => {
    paper(path, '#5a1830', { shadow: 0 }); g.save(); g.beginPath(); path(); g.clip();
    if (tongue) paper(oval(0, tongue, 20, 12), '#e8708a', { shadow: 0, edge: false });
    if (teeth) paper(box(-40, teeth[0], 80, teeth[1], 3), '#fffdf4', { shadow: 0, edge: false });
    g.restore(); g.strokeStyle = INK; g.lineWidth = 3.5; g.beginPath(); path(); g.stroke();
  };
  if (kind === 'M') curve(-24, 1, 0, 4, 24, 1, INK, 6);
  else if (kind === 'A') hole(oval(0, 8, 27, 26), [-18, 12], 28);
  else if (kind === 'E') hole(box(-32, -9, 64, 28, 13), [-9, 11], 22);
  else if (kind === 'O') hole(oval(0, 6, 18, 23), null, 25);
  else if (kind === 'U') hole(oval(0, 4, 11, 13), null, 0);
  else if (kind === 'F') { hole(box(-23, -5, 46, 18, 8), [-5, 10], 0); line([[-22, 8], [22, 8]], INK, 5); }
  else if (kind === 'L') hole(oval(0, 5, 22, 17), [-12, 9], 9);
  else if (kind === 'S') hole(box(-24, -4, 48, 17, 8), [-4, 7], 16);
  else if (kind === 'scream') hole(oval(0, 22, 42, 50), [-28, 16], 60);
  else if (smile > .85) hole(() => { g.moveTo(-34, -6); g.quadraticCurveTo(0, 2, 34, -6); g.quadraticCurveTo(0, 46, -34, -6); }, [-8, 11], 24);
  else curve(-28, -smile * 8, 0, smile * 18, 28, -smile * 8, INK, 6);
  g.restore();
}

function face(c, S) {
  const t = S.turn, fx = t * c.rx * .42, [r, dx, ey] = [c.eye[0] * .74, c.eye[0], -c.eye[2] * .35];
  const [lt, lb, bi, bo, by, ps, es, smile] = S.face;
  const pop = 1 + S.popAmt * .55;
  for (const side of [-1, 1]) {
    const far = side === Math.sign(t) ? 1 - Math.abs(t) * .22 : 1;
    const x = fx + side * dx * (1 - Math.abs(t) * .16), rr = r * es * far * pop, ry = rr * 1.12 * (1 - S.blink * .9);
    const closed = lt > .93 || S.blink > .7;
    if (!closed) {
      paper(oval(x, ey, rr, Math.max(3, ry)), '#fffdf6', { shadow: S.popAmt > .1 ? 10 : 0 });
      g.save(); g.beginPath(); oval(x, ey, rr, ry)(); g.clip();
      const px = x + (S.lookX + t * .45) * rr * .5, py = ey + S.lookY * ry * .45;
      g.fillStyle = INK; g.beginPath(); g.arc(px, py, rr * .38 * ps, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(px - rr * .12 * ps, py - rr * .13 * ps, rr * .11 * ps, 0, 7); g.fill();
      g.fillStyle = c.skin; g.strokeStyle = INK; g.lineWidth = 4;
      if (lt > .02) { const y = ey - ry + lt * ry * 2; g.fillRect(x - rr - 4, ey - ry - 8, rr * 2 + 8, y - ey + ry + 8); line([[x - rr, y], [x + rr, y]], INK, 4); }
      if (lb > .02) { const y = ey + ry - lb * ry * 2; g.fillStyle = c.skin; g.fillRect(x - rr - 4, y, rr * 2 + 8, ry * 2); curve(x - rr, y + 4, x, y - 6, x + rr, y + 4, INK, 4); }
      g.restore();
    } else if (S.expr === 'sneeze') line([[x - side * rr * .8, ey - 14], [x + side * rr * .5, ey], [x - side * rr * .8, ey + 14]].map(p => p), INK, 8);
    else curve(x - rr, ey, x, ey + 10, x + rr, ey, INK, 6);
    const y = ey - r * es * pop * 1.35 + by;                 // brows
    line([[x - side * r * .85, y + bi], [x + side * r * .85, y + bo]], c === CAST.bea ? '#2a1230' : '#4a3028', 10);
    if (S.expr === 'cry') for (let k = 0; k < 2; k++) { const p = (S.t * 1.3 + k * .5 + (side > 0 ? .25 : 0)) % 1; paper(oval(x + side * 8, ey + rr + p * 90, 7, 11), '#8fd3ff', { shadow: 0 }); }
  }
  const nx = fx + t * c.rx * .3, ny = c.my - 40;               // nose pushes out on a head turn
  if (c === CAST.lou) paper(oval(nx, ny + 6, 25, 21), '#ec9c7a');
  else if (c === CAST.pudding) paper(oval(nx, ny + 3, 18, 23), '#efb4a8');
  else if (c === CAST.bea) paper(poly([nx - 9 + t * 4, ny + 14], [nx + t * 22, ny - 16], [nx + 11 + t * 6, ny + 14]), '#a96a43', { shadow: 3 });
  else paper(oval(nx, ny + 4, 10, 9), '#f5b99c', { shadow: 3 });
  const m = S.mouth === 'rest' && S.expr === 'shock' ? 'O' : S.mouth === 'rest' && S.expr === 'scream' ? 'scream' : S.mouth;
  mouth(m, fx + t * 10, c.my + (c === CAST.lou ? 8 : 0), c === CAST.bea ? .85 : 1, smile, t);
  if (c === CAST.lou) {                                       // signature mustache
    const mx = fx + t * 14, y = c.my - 16;
    for (const s of [-1, 1]) paper(() => { g.moveTo(mx, y - 8); g.bezierCurveTo(mx + s * 30, y - 22, mx + s * 48, y + 4, mx + s * 72, y - 12);
      g.bezierCurveTo(mx + s * 64, y + 24, mx + s * 22, y + 22, mx, y + 6); }, '#4a2c22', { shadow: 4 });
  }
  if (c === CAST.dot) for (const s of [-1, 1]) { g.fillStyle = 'rgba(240,90,110,.4)'; g.beginPath(); oval(fx + s * 58, 28, 18, 12)(); g.fill(); }
  if (S.sweat) for (const [sx, o] of [[-.85, 0], [.8, .5], [-.62, .75]]) {
    const p = (S.t * .9 + o) % 1, x = sx * c.rx, y = -c.ry * .45 + p * 80;
    paper(() => { g.moveTo(x, y - 20); g.quadraticCurveTo(x + 14, y + 4, x, y + 9); g.quadraticCurveTo(x - 14, y + 4, x, y - 20); }, '#a6e1ff', { shadow: 2 });
  }
}

function strand(x, y, s = 1, sway = 0, color = '#3b2418') {    // Gerald
  g.save(); g.translate(x, y); g.scale(s, s); g.rotate(sway);
  const path = () => { g.moveTo(0, 0); g.bezierCurveTo(-8, -50, 12, -95, 42, -88); g.bezierCurveTo(70, -80, 58, -45, 34, -55); };
  g.lineCap = 'round'; g.strokeStyle = 'rgba(30,15,40,.25)'; g.lineWidth = 10; g.save(); g.translate(5, 6); g.beginPath(); path(); g.stroke(); g.restore();
  g.strokeStyle = color; g.beginPath(); path(); g.stroke(); g.restore();
}

function head(name, c, S) {
  const t = S.turn, { rx, ry } = c, back = -t * 14;
  if (name === 'bea') { paper(oval(back, -ry * .95, 88, 108), '#6b2f7c'); paper(oval(back, -18, rx + 20, ry * .85), '#6b2f7c'); }
  if (name === 'dot') paper(box(back - rx - 22, -ry - 8, (rx + 22) * 2, ry * 2 + 6, 74), '#d9532c');
  const ears = () => { for (const s of [-1, 1]) { const x = s * (rx - 4) - t * 34; paper(oval(x, 6, 19, 25), c.skin, { shadow: 4 }); curve(x - 4, -4, x + 7, 6, x - 3, 16, 'rgba(120,50,40,.5)', 4); } };
  if (name === 'lou' || name === 'pudding') ears();
  paper(oval(0, 0, rx, ry), c.skin);
  if (name === 'lou') {
    paper(() => { g.moveTo(-rx + 4, -30); g.bezierCurveTo(-rx, -ry - 30, rx * .2 + t * 20, -ry - 62, rx * .55 + t * 30, -ry - 20);
      g.bezierCurveTo(rx * .9, -ry - 30, rx + 10, -60, rx - 4, -30); g.bezierCurveTo(rx * .5 + t * 30, -ry * .88, -rx * .4 + t * 30, -ry * .62, -rx + 4, -30); }, '#4a2c22');
  }
  if (name === 'bea') paper(() => { g.moveTo(-rx - 4, -12); g.bezierCurveTo(-rx - 2, -ry - 30, rx + 2, -ry - 30, rx + 4, -12);
    g.bezierCurveTo(rx * .6, -ry * .75, t * 40 + 20, -ry * .58, -rx - 4, -12); }, '#7d3a90');
  if (name === 'dot') { paper(() => { g.moveTo(-rx - 6, -6); g.bezierCurveTo(-rx, -ry - 34, rx, -ry - 34, rx + 6, -6); g.bezierCurveTo(rx * .4, -ry * .8, -rx * .3 + t * 30, -ry * .35, -rx - 6, -6); }, '#ee6b38');
    const x = rx * .45 + t * 24, y = -ry - 8; for (const s of [-1, 1]) paper(poly([x, y], [x + s * 44, y - 26], [x + s * 44, y + 24]), '#36b3c9'); paper(oval(x, y, 12, 12), '#2795aa'); }
  face(c, S);
  if (name === 'bea') for (const s of [-1, 1]) paper(oval(s * (rx - 2) - t * 30, 44, 12, 12), '#36d1c4', { shadow: 3 });
  if (name === 'pudding') {
    g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); oval(-40 + t * 20, -ry * .72, 24, 11, -.4)(); g.fill();
    if (S.hair === 'on') strand(t * 18, -ry + 4, 1, Math.sin(S.t * 2.4) * .07);
    if (S.hair === 'new') { const p = Math.min(1, S.hairAge / .35); strand(t * 18, -ry + 4, p * (1 + Math.sin(p * 3.14) * .5), Math.sin(S.t * 9) * .12 * (1 - Math.min(1, S.hairAge))); }
  }
}

// ------------------------------------------------------------ body
function scissors(x, y, dir, open) {
  g.save(); g.translate(x, y); g.scale(dir, 1); g.rotate(-.15);
  for (const s of [-1, 1]) { g.save(); g.rotate(s * open); paper(poly([0, -5], [76, -1], [76, 1], [0, 7]), '#cfd8e3', { shadow: 3 });
    g.strokeStyle = '#e4574c'; g.lineWidth = 9; g.beginPath(); g.arc(-20, s * 13, 13, 0, 7); g.stroke(); g.restore(); }
  g.restore();
}

function character(name, S) {
  const c = CAST[name];
  g.save();
  const walkBob = S.walk ? Math.abs(Math.sin(S.t * Math.PI * 4)) * -14 : 0;
  const hop = Math.sin(Math.PI * S.hopP) * -60;
  const sh = S.shake ? [Math.sin(S.t * 97) * 11, Math.cos(S.t * 71) * 5] : [0, 0];
  g.translate(S.x + sh[0], FLOOR + sh[1]);
  g.fillStyle = 'rgba(30,15,40,.2)'; g.beginPath(); oval(0, 6, c.sh + 55, 17)(); g.fill();
  g.translate(0, walkBob + hop);
  const sq = S.hopP > 0 && S.hopP < 1 ? Math.sin(Math.PI * 2 * S.hopP) * .08 : 0;
  g.scale(1 - sq, 1 + sq);
  const hipY = S.sit ? -185 : -c.leg;

  // legs: hip -> knee -> foot
  for (const s of [-1, 1]) {
    let hip = [s * c.sh * .42, hipY], knee, foot;
    if (S.sit) { knee = [s * 82, hipY + 22]; foot = [s * 88, -82]; }
    else {
      const ph = S.walk ? Math.sin(S.t * Math.PI * 4 + (s > 0 ? Math.PI : 0)) : 0;
      foot = [s * c.sh * .48 + ph * 34, -Math.max(0, ph) * 30 - 8];
      knee = [(hip[0] + foot[0]) / 2 + ph * 10 + s * 4, (hipY + foot[1]) / 2];
    }
    limb([hip, knee, foot], c.pants, name === 'dot' || name === 'bea' ? 30 : 40);
    paper(oval(foot[0] + (S.turn * 16 || s * 8), foot[1] + 5, 36, 18), c.shoe);
  }

  const breathe = Math.sin(S.t * 2.2 + c.rx) * 3, top = hipY - c.torso + breathe, w = c.sh;
  g.save(); g.translate(0, hipY); g.rotate(S.tilt * .6); g.translate(0, -hipY);
  // torso: one simple shape each
  if (name === 'lou') {
    paper(oval(0, (top + hipY) / 2, w + 24, c.torso / 2 + 14), '#e9edf2');
    paper(() => g.roundRect(-68, top + 78, 136, c.torso - 62, [18, 18, 56, 56]), '#d94f45', { shadow: 3 });
    for (let i = -44; i <= 44; i += 44) { g.fillStyle = '#f6e7d7'; g.fillRect(i - 7, top + 80, 14, c.torso - 68); }
    line([[-54, top + 80], [-22, top + 14]], '#a83a34', 9); line([[54, top + 80], [22, top + 14]], '#a83a34', 9);
  } else if (name === 'bea') {
    paper(() => g.roundRect(-w - 4, top, w * 2 + 8, c.torso + 6, [52, 52, 22, 22]), '#f4d35e');
    paper(box(-w - 8, hipY - 40, w * 2 + 16, 44, 14), '#2f2a3f', { shadow: 2 });
    paper(box(16, top + 66, 34, 40, 7), '#e0b83e', { shadow: 2 }); line([[30, top + 72], [34, top + 44]], '#5a6b85', 8);
  } else if (name === 'pudding') {
    paper(() => { g.moveTo(-w * .75, top + 14); g.bezierCurveTo(-w * .2, top - 12, w * .2, top - 12, w * .75, top + 14); g.bezierCurveTo(w + 52, hipY + 14, w, hipY + 12, 0, hipY + 14); g.bezierCurveTo(-w, hipY + 12, -w - 52, hipY + 14, -w * .75, top + 14); }, '#789b66');
    paper(poly([-40, top + 2], [40, top + 2], [0, top + 88]), '#fffdf4', { shadow: 2 });
    for (let i = 0; i < 2; i++) paper(oval(0, top + 112 + i * 30, 8, 8), '#3f5636', { shadow: 2 });
    for (const s of [-1, 1]) paper(poly([0, top + 34], [s * 38, top + 18], [s * 38, top + 52]), '#c8423f', { shadow: 3 }); paper(oval(0, top + 35, 10, 10), '#9e2e2c', { shadow: 2 });
  } else {
    const dress = () => { g.moveTo(-34, top + 8); g.quadraticCurveTo(0, top - 14, 34, top + 8); g.lineTo(w + 55, hipY + 20); g.quadraticCurveTo(0, hipY + 52, -w - 55, hipY + 20); g.closePath(); };
    paper(dress, '#ef8a3d'); g.save(); g.beginPath(); dress(); g.clip();
    for (let i = 0; i < 16; i++) { g.fillStyle = '#ffe6a8'; g.beginPath(); g.arc(-105 + (i % 4) * 68 + (i / 4 | 0) % 2 * 30, top + 36 + (i / 4 | 0) * 44, 11, 0, 7); g.fill(); } g.restore();
  }

  // arms: shoulder -> elbow -> hand
  const drawArm = (side, a) => {
    const rad = d => d * Math.PI / 180, sx = side * w * (name === 'dot' ? .62 : .86), sy = top + 40;
    let [u, e] = a.pose;
    if (a.name === 'wave') e += Math.sin(S.t * 11) * 28;
    if (S.talking && a.name !== 'scissors') e += Math.sin(S.t * 6 + side) * 7;
    const el = [sx + side * Math.sin(rad(u)) * 86, sy + Math.cos(rad(u)) * 86];
    const hd = [el[0] + side * Math.sin(rad(u + e)) * 80, el[1] + Math.cos(rad(u + e)) * 80];
    limb([[sx, sy], el, hd], c.sleeve, name === 'dot' ? 27 : 35);
    if (a.name === 'broom') { line([[hd[0] - side * 14, hd[1] - 90], [hd[0] + side * 30, -34]], '#9a6a3a', 14); paper(poly([hd[0] + side * 30 - 22, -48], [hd[0] + side * 30 + 22, -48], [hd[0] + side * 30 + 44, 2], [hd[0] + side * 30 - 44, 2]), '#e7bd57'); }
    paper(oval(hd[0], hd[1], 22, 22), c.skin, { shadow: 4 });
    if (a.name === 'scissors' || (a.name === 'reach' && name === 'lou')) scissors(hd[0] + side * 8, hd[1] - 6, side, a.name === 'reach' ? .2 + Math.abs(Math.sin(S.t * 7)) * .25 : .22);
  };
  // head sits on a neck pivot; arms that reach the face are drawn in front of it
  const front = a => ['cheeks', 'head', 'pinch', 'chest', 'up', 'scissors', 'reach'].includes(a.name);
  const arms = [[-1, S.armL], [1, S.armR]];
  arms.filter(([, a]) => !front(a)).forEach(([s, a]) => drawArm(s, a));
  g.save(); g.translate(S.turn * 9, top - c.ry * .72 + (S.talking ? Math.sin(S.t * 13) * 3 : 0)); g.rotate(S.tilt + S.turn * .04);
  g.scale(1 + S.popAmt * .12, 1 + S.popAmt * .12); head(name, c, S); g.restore();
  arms.filter(([, a]) => front(a)).forEach(([s, a]) => drawArm(s, a));
  g.restore(); g.restore();
}

// ------------------------------------------------------------ sets
function shopSet() {
  g.fillStyle = '#7cc6bd'; g.fillRect(-100, -100, W + 200, 980);
  g.fillStyle = '#8ed1c8'; for (let x = -80; x < W + 100; x += 120) g.fillRect(x, -100, 60, 940);
  paper(box(-100, 690, W + 200, 160, 0), '#e9a86b', { shadow: 0 });
  for (let x = -60; x < W + 100; x += 150) paper(box(x, 712, 120, 112, 10), '#dd9558', { shadow: 3 });
  paper(box(-100, 840, W + 200, 340, 0), '#f3e4c8', { shadow: 0 });
  for (let r = 0; r < 4; r++) for (let i = -2; i < 20; i++) if ((i + r) % 2) { const y0 = 840 + r * 70, y1 = y0 + 70, sp = k => 960 + (i * 130 - 960 + k) * (1 + r * .14), sq = k => 960 + (i * 130 - 960 + k) * (1.14 + r * .14);
    g.fillStyle = '#6d4c6e'; g.beginPath(); poly([sp(0), y0], [sp(130), y0], [sq(130), y1], [sq(0), y1])(); g.fill(); }
  paper(box(-100, 826, W + 200, 20, 0), '#a8613d', { shadow: 5 });
  for (const x of [420, 930]) { paper(box(x, 190, 330, 450, 150), '#c9503f'); paper(box(x + 20, 210, 290, 410, 132), '#cdeefa', { shadow: 0 });
    for (const [o, w] of [[60, 34], [118, 14]]) { g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); poly([x + o + 90, 250], [x + o + 90 + w, 250], [x + o + w, 560], [x + o, 560])(); g.fill(); } }
  paper(box(395, 650, 890, 28, 10), '#8a4b35');
  [['#e4574c', 450, 60], ['#5b7fd6', 500, 44], ['#f2c94c', 760, 52], ['#6fbf73', 815, 70], ['#b86fc4', 1185, 56], ['#e4574c', 1235, 40]].forEach(([col, x, h]) => { paper(box(x, 650 - h, 36, h, 10), col, { shadow: 4 }); paper(box(x + 10, 650 - h - 16, 16, 18, 4), '#eee6da', { shadow: 2 }); });
  paper(box(120, 150, 190, 250, 8), '#fff3da'); text('CUTS', 215, 205, 48, '#c9503f'); text('$9', 215, 285, 84, INK); text('HAIRS: EXTRA', 215, 360, 20, INK);
  // barber pole
  paper(box(150, 470, 90, 250, 40), '#fffaf0'); g.save(); g.beginPath(); box(150, 470, 90, 250, 40)(); g.clip();
  for (let y = 420; y < 780; y += 76) { g.fillStyle = '#e4574c'; g.beginPath(); poly([150, y + 60], [240, y], [240, y + 26], [150, y + 86])(); g.fill(); g.fillStyle = '#4a6fd0'; g.beginPath(); poly([150, y + 98], [240, y + 38], [240, y + 52], [150, y + 112])(); g.fill(); } g.restore();
  paper(box(140, 452, 110, 34, 14), '#c9ced8'); paper(box(140, 705, 110, 34, 14), '#c9ced8');
  // door with bell
  paper(box(1560, 230, 290, 610, 16), '#a8613d'); paper(box(1595, 265, 220, 270, 12), '#bfe8ff', { shadow: 0 });
  paper(oval(1660, 500, 75, 40), '#7fbf6a', { shadow: 0 }); paper(oval(1760, 505, 60, 55), '#69a957', { shadow: 0 });
  paper(box(1640, 310, 130, 56, 10), '#fff3da', { shadow: 4 }); text('OPEN', 1705, 339, 34, '#c9503f'); paper(oval(1600, 590, 14, 14), '#f2c94c');
  paper(poly([1680, 232], [1730, 232], [1742, 196], [1730, 170], [1680, 170], [1668, 196]), '#f2c94c', { shadow: 4 });
  // plant
  for (const [x, y, r] of [[1440, 690, -.6], [1500, 690, .6], [1470, 660, 0]]) paper(oval(x, y, 26, 70, r), '#4f9d5d', { shadow: 4 });
  paper(poly([1425, 740], [1515, 740], [1498, 838], [1442, 838]), '#d96f45');
}
function chair() {
  paper(oval(960, 935, 150, 24), '#8b8f9c', { shadow: 4 }); paper(box(930, 790, 60, 145, 8), '#b9bfcc', { shadow: 3 });
  paper(box(840, 500, 240, 270, 70), '#b93a4a'); paper(box(870, 530, 180, 200, 50), '#cf4a59', { shadow: 2 });
  paper(box(815, 745, 290, 66, 24), '#a83041'); for (const x of [800, 1070]) { paper(box(x, 660, 50, 110, 18), '#b9bfcc'); paper(box(x - 8, 645, 66, 32, 15), '#8f2a39', { shadow: 3 }); }
  paper(box(860, 862, 200, 24, 10), '#b9bfcc', { shadow: 3 });
}
function alleySet() {
  ['#49356b', '#6e4479', '#a85b7d', '#e0846f'].forEach((c, i) => { g.fillStyle = c; g.fillRect(-100, -100 + i * 150, W + 200, i ? 160 : 260); });
  paper(oval(1560, 200, 70, 70), '#ffe9b0'); paper(box(-100, 470, W + 200, 380, 0), '#8c4a4a', { shadow: 0 });
  for (let r = 0; r < 8; r++) for (let x = -120 + (r % 2) * 65; x < W + 100; x += 130) paper(box(x, 480 + r * 46, 120, 38, 6), (x + r) % 3 ? '#9d5550' : '#a96058', { shadow: 2, edge: false });
  paper(box(-100, 840, W + 200, 340, 0), '#57506a', { shadow: 6 });
  paper(box(1520, 640, 160, 230, 20), '#7d8896'); paper(box(1505, 615, 190, 44, 18), '#97a3b2'); for (const x of [1555, 1600, 1645]) line([[x, 690], [x, 830]], '#66707d', 10);
  paper(box(150, 250, 190, 150, 10), '#f7d774'); paper(box(166, 266, 158, 118, 6), '#fff0b5', { shadow: 0 }); line([[245, 266], [245, 384]], '#b98c3a', 8);
}
function grave() {
  paper(oval(795, 985, 120, 28), '#6b4a36'); paper(() => g.roundRect(730, 852, 130, 132, [62, 62, 8, 8]), '#c3c7d1');
  text('GERALD', 795, 902, 25, '#4b4e5c'); text('41 YRS', 795, 935, 22, '#4b4e5c'); strand(790, 877, .36, 0);
  line([[872, 990], [884, 935]], '#4f9d5d', 7); for (let a = 0; a < 6; a++) paper(oval(884 + Math.cos(a) * 14, 930 + Math.sin(a) * 14, 10, 10), '#ff8fb1', { shadow: 2 }); paper(oval(884, 930, 8, 8), '#ffd54a', { shadow: 0 });
}
function rays(t, a, b) {
  g.fillStyle = a; g.fillRect(0, 0, W, H); g.save(); g.translate(960, 540); g.rotate(t * .12);
  for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.fillStyle = b; g.beginPath(); poly([0, 0], [1300, -160], [1300, 160])(); g.fill(); } g.restore();
}
function titleCard(t) {
  rays(t, '#f2b84b', '#f7c964');
  [['SNIP', 330], ['DECISIONS', 540]].forEach(([word, y], r) => [...word].forEach((ch, i) => {
    const p = ease((t - .15 - (r * 4 + i) * .07) / .25); if (!p) return;
    const x = 960 + (i - (word.length - 1) / 2) * 138, over = 1 + Math.sin(p * Math.PI) * .25;
    g.save(); g.translate(x, y - (1 - p) * 500); g.rotate(Math.sin(i * 2.3 + r) * .09); g.scale(over, over);
    paper(box(-64, -88, 128, 176, 22), ['#e4574c', '#4a6fd0', '#4f9d5d', '#9b59b6'][(i + r) % 4], { shadow: 12 }); text(ch, 0, 4, 112, '#fffaf0', { outline: 10 }); g.restore();
  }));
  if (t > 1.5) { paper(box(610, 720, 700, 110, 24), '#fffaf0', { shadow: 10 }); text('Episode 1: "Gerald"', 960, 777, 56, INK); strand(1285, 735, 1.1, Math.sin(t * 5) * .2); }
}
function endCard(t, keys = [], now = 0) {
  const said = keys.filter(k => k[0] <= now + 1e-6).at(-1)?.[1] ?? 'rest';
  rays(t, '#4a6fd0', '#5a7fe0');
  text('THE END', 960, 170, 150, '#fffaf0', { outline: 22 });
  g.save(); g.translate(0, 10); character('bea', blank({ x: 960, t, expr: 'flat', face: EXPR.flat, armL: { name: 'hip', pose: ARMS.hip }, armR: { name: 'hip', pose: ARMS.hip }, mouth: said })); g.restore();
  strand(720, 760, 1.6, Math.sin(t * 3) * .3); text('gone, not forgotten', 960, 275, 40, '#fffaf0');
}

// ------------------------------------------------------------ state + frame
const blank = o => ({ x: 960, turn: 0, expr: 'neutral', face: EXPR.neutral, armL: { name: 'down', pose: ARMS.down }, armR: { name: 'down', pose: ARMS.down },
  mouth: 'rest', blink: 0, lookX: 0, lookY: 0, tilt: 0, walk: 0, sit: 0, sweat: 0, shake: 0, hopP: 0, popAmt: 0, hair: 'on', hairAge: 9, t: 0, talking: false, ...o });

// value of one property at time t, easing from the previous value
function track(init, keys, t, map) {
  let v = map(init);
  for (const [kt, val, dur] of keys) { if (kt > t + 1e-6) break; const p = dur ? ease((t - kt + 1 / 12) / dur) : 1, to = map(val);
    v = Array.isArray(to) ? to.map((x, i) => lerp(v[i], x, p)) : typeof to === 'number' ? lerp(v, to, p) : to; }
  return v;
}
function stateOf(shot, name, t) {
  const init = shot.actors[name], keys = k => shot.keys.filter(q => q[0] === name && q[1] === k).map(q => q.slice(2)).sort((a, b) => a[0] - b[0]);
  const S = blank({ t });
  const get = (k, d, map = v => v) => track(init[k] ?? d, keys(k), t, map);
  const last = (k, d) => { let v = [init[k] ?? d, shot.start]; for (const q of keys(k)) if (q[0] <= t + 1e-6) v = [q[1], q[0]]; return v; };
  for (const k of ['x', 'y', 'turn', 'tilt', 'walk', 'sit', 'sweat', 'shake', 'on']) S[k] = get(k, S[k] ?? 0);
  S.expr = last('expr', 'neutral')[0]; S.face = get('expr', 'neutral', e => EXPR[e]);
  for (const k of ['armL', 'armR']) S[k] = { name: last(k, 'down')[0], pose: get(k, 'down', a => ARMS[a]) };
  const [hopV, hopT] = last('hop', 0); S.hopP = hopV ? Math.min(1, (t - hopT) / .4) : 0;
  const [popV, popT] = last('pop', 0); S.popAmt = popV ? Math.max(0, Math.sin(Math.min(1, (t - popT) / .9) * Math.PI * .75)) : 0;
  const [hair, ht] = last('hair', 'on'); S.hair = hair; S.hairAge = t - ht;
  const m = shot.mouth[name] || []; for (const [mt, v] of m) if (mt <= t + 1e-6) { S.mouth = v; S.talking = v !== 'rest'; }
  const seed = name.length * 1.37 + name.charCodeAt(0) * .21, cyc = (t + seed) % (2.6 + (seed % 1.4));
  S.blink = cyc < .12 && !['shock', 'scream', 'sneeze'].includes(S.expr) ? 1 : 0;
  S.lookY = ['sad', 'cry'].includes(S.expr) ? .8 : 0;
  return S;
}

let TL, grain;
function makeGrain() {
  const n = document.createElement('canvas'); n.width = n.height = 512; const x = n.getContext('2d'), d = x.createImageData(512, 512); let s = 9;
  for (let i = 0; i < d.data.length; i += 4) { s = (s * 16807) % 2147483647; const v = s % 255; d.data.set([v, v, v, 22], i); }
  x.putImageData(d, 0, 0); x.strokeStyle = 'rgba(255,255,255,.12)'; for (let i = 0; i < 700; i++) { const a = (i * 97.3) % 512, b = (i * 53.9) % 512; x.beginPath(); x.moveTo(a, b); x.lineTo(a + (i % 11) - 5, b + (i % 7) - 3); x.stroke(); }
  return n;
}
function overlay() { g.globalCompositeOperation = 'overlay'; g.fillStyle = g.createPattern(grain, 'repeat'); g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; }

function renderFrame(t) {
  const shot = TL.shots.find(s => t >= s.start && t < s.end) || TL.shots.at(-1), lt = t - shot.start;
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (shot.set === 'title') titleCard(lt);
  else if (shot.set === 'end') endCard(lt, shot.mouth.bea, t);
  else {
    const c = track(shot.cam[0][1], shot.cam.slice(1), t, v => v);
    let [cx, cy, z] = c; z *= 1 + Math.min(lt, 8) * .004;
    cx = Math.max(W / 2 / z, Math.min(W - W / 2 / z, cx)); cy = Math.max(H / 2 / z, Math.min(H - H / 2 / z, cy));
    const states = Object.keys(shot.actors).map(n => [n, stateOf(shot, n, t)]);
    const jolt = states.some(([n, s]) => n === 'lou' && s.shake) ? 18 : 0;
    g.translate(W / 2 + Math.sin(t * 83) * jolt, H / 2 + Math.cos(t * 67) * jolt); g.scale(z, z); g.translate(-cx, -cy);
    if (shot.set === 'alley') alleySet(); else { shopSet(); chair(); }
    for (const [n, s] of states) if (CAST[n]) character(n, s);
    if (shot.set === 'alley') { g.save(); g.translate(0, -30); grave(); g.restore(); }
    for (const [n, s] of states) if (n === 'hair' && s.on) {
      const falling = s.y < 915; strand(s.x + (falling ? Math.sin(t * 3.2) * 85 : 40), s.y, 1.05, falling ? Math.sin(t * 3.2 + 1) * .9 : 1.5);
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
  }
  overlay();
  const cap = TL.captions.find(k => t >= k[0] && t < k[1]);
  if (cap) {
    const [, , who, label, line_] = cap; g.font = '900 46px "DejaVu Sans", sans-serif';
    const w = Math.min(1700, g.measureText(line_).width + 90);
    g.fillStyle = 'rgba(30,18,40,.82)'; g.beginPath(); g.roundRect(960 - w / 2, 975, w, 82, 24); g.fill();
    text(line_, 960, 1018, 46, '#fffaf0'); g.font = '900 28px "DejaVu Sans", sans-serif';
    const lw = g.measureText(label).width + 36; paper(box(960 - w / 2 + 16, 948, lw, 44, 14), CAST[who].cap, { shadow: 4 }); text(label, 960 - w / 2 + 16 + lw / 2, 971, 28, INK);
  }
}

// Model sheet: every character at fixed scale, with turns, expressions and mouth shapes.
function modelSheet() {
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#f7efdd'; g.fillRect(0, 0, 2400, 2000);
  const turns = [-1, -.5, 0, .5, 1], ex = ['happy', 'flat', 'worried', 'shock', 'angry', 'sad'];
  Object.keys(CAST).forEach((n, r) => {
    text(n === 'pudding' ? 'MR. PUDDING' : n.toUpperCase(), 1810, 110 + r * 450, 44, INK);
    turns.forEach((tn, i) => { g.save(); g.translate(0, 0); g.scale(.66, .66); g.translate(160 + i * 360, (440 + r * 450) / .66 - FLOOR); character(n, blank({ x: 0, turn: tn, t: 1 })); g.restore(); });
    ex.forEach((e, i) => { g.save(); g.translate(1400 + i * 165, 260 + r * 450); g.scale(.62, .62); head(n, CAST[n], blank({ expr: e, face: EXPR[e], t: 1 })); g.restore(); text(e, 1400 + i * 165, 400 + r * 450, 24, INK); });
  });
  ['rest', 'M', 'A', 'E', 'O', 'U', 'F', 'L', 'S', 'scream'].forEach((m, i) => { mouth(m, 300 + i * 200, 1850, 1.4, .3, 0); text(m, 300 + i * 200, 1975, 26, INK); });
  overlay();
}
