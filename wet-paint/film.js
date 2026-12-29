// WET PAINT: the film. draw(t) paints the frame for t seconds.
const TEAL = '#0fa3a3', GREY = '#9aa0ab', END = 52;
let WALL, OFF, fontOK;
function buildWall() {
  WALL = cv(2480, 1400); const keep = [C, T, B]; C = WALL.getContext('2d'); C.translate(280, 160);
  const g = C.createLinearGradient(0, -160, 0, 300); g.addColorStop(0, '#ff3d7f'); g.addColorStop(1, '#ffb01f'); C.fillStyle = g; C.fillRect(-280, -160, 2480, 500);
  dab(1500, 60, 330, '#fff3a0', .9); dab(1500, 60, 180, '#ffffff', .8);
  for (let i = 0; i < 15; i++) { const x = -300 + i * 172, h = 120 + rnd(i + 3) * 190, w = 150 + rnd(i) * 60; poly([[x, 160], [x, 160 - h], [x + w, 160 - h + nz(i) * 20], [x + w, 160]], i % 2 ? '#5b1a78' : '#7a2090', 9, 0, i); C.fillStyle = '#ffd400'; for (let k = 0; k < 8; k++) if (rnd(i * 9 + k) > .45) C.fillRect(x + 24 + (k % 3) * 40, 180 - h + Math.floor(k / 3) * 40, 18, 22); }
  C.fillStyle = TEAL; C.fillRect(-280, 110, 2480, 800);
  for (let r = 0; r < 14; r++) for (let c = -1; c < 21; c++) { const x = -280 + c * 124 + (r % 2) * 62, y = 128 + r * 56, k = rnd(r * 31 + c); C.fillStyle = k > .8 ? '#17b8b0' : k > .55 ? '#0d9298' : k > .3 ? '#0fa3a3' : '#0b838c'; const p = jit([[x + 4, y + 4], [x + 120, y + 4], [x + 120, y + 52], [x + 4, y + 52]], r * 40 + c, 2.5); C.beginPath(); p.forEach((q, i) => (i ? C.lineTo(...q) : C.moveTo(...q))); C.closePath(); C.fill(); C.strokeStyle = '#075a66'; C.lineWidth = 6; C.stroke(); if (k > .72) { C.strokeStyle = '#5fe0d0'; C.lineWidth = 4; C.beginPath(); C.moveTo(x + 14, y + 13); C.lineTo(x + 60 + k * 30, y + 13); C.stroke(); } }
  for (let i = 0; i < 26; i++) dab(rnd(i) * 2480 - 280, 150 + rnd(i * 4) * 720, 90 + rnd(i * 2) * 170, ['#0fd6c0', '#064a63', '#19d3ff', '#0a6f80'][i % 4], .3);
  C.globalAlpha = .3; ['kilo', 'ZAP', 'mimo', 'OOF', 'rue', 'NOVA', 'tk', 'ish'].forEach((w, i) => at(-120 + i * 300, 250 + rnd(i + 8) * 560, nz(i) * .3, 1, 1, () => { C.font = `${90 + rnd(i) * 70}px "Sedgwick Ave Display"`; C.fillStyle = i % 2 ? '#04323f' : '#b8fff2'; C.fillText(w, 0, 0); })); C.globalAlpha = 1;
  poly([[-280, 92], [2200, 88], [2200, 128], [-280, 130]], '#0a6f80', 14);
  C.fillStyle = '#4b2a63'; C.fillRect(-280, 880, 2480, 400); poly([[-280, 872], [2200, 876], [2200, 920], [-280, 918]], '#8a5aa8', 14);
  for (let i = 0; i < 9; i++) line([[-200 + i * 300, 922], [-300 + i * 330, 1240]], 9, '#2b1540', i); C.save(); C.globalAlpha = .35; C.fillStyle = pat('dark'); C.fillRect(-280, 880, 2480, 400); C.globalAlpha = .22; C.fillStyle = pat('lite'); C.fillRect(-280, 110, 2480, 1130); C.restore();
  for (let i = 0; i < 14; i++) splat(rnd(i * 7) * 2300 - 200, 980 + rnd(i * 3) * 170, 14 + rnd(i) * 30, PAL[i % 6], i, { ow: 0 });
  OFF = cv(W, H); [C, T, B] = keep;
}
const wall = () => C.drawImage(WALL, -280, -160);
let shake = 0;
function cam(cx, cy, z, fn) { const s = shake; C.save(); C.translate(W / 2 + nz(1, Math.floor(T * 24)) * s, H / 2 + nz(2, Math.floor(T * 24)) * s); C.scale(z, z); C.translate(-cx, -cy); fn(); C.restore(); }
const thud = (...ts) => ts.reduce((a, t) => a + (T >= t && T < t + .45 ? 30 * (1 - (T - t) / .45) ** 2 : 0), 0);
const BEAT = 60 / 96, bt = () => Math.abs(Math.sin(T / BEAT * Math.PI)); // bounce on the beat

// little tags that live on the wall
const crit = {
  arrow: (c) => { const w = Math.sin(T * 6) * 12; poly([[-110, -22 + w], [-30, -26 - w], [30, -22], [24, -62], [112, 0], [24, 62], [30, 24], [-30, 26 - w], [-110, 24 + w], [-84, w]], c, 11, 8); },
  star: (c) => { poly(star(70), c, 11, 8); eye(-16, -4, 13, { ow: 6, pr: .6 }); eye(18, -4, 13, { ow: 6, pr: .6 }); mouth(2, 20, 12, .4 + .4 * bt(), .8, { ow: 5 }); },
  bolt: (c) => poly([[10, -92], [-52, 12], [-8, 8], [-26, 92], [54, -22], [8, -16], [40, -92]], c, 11, 8),
  crown: (c) => poly([[-70, 44], [-82, -34], [-38, 4], [0, -62], [38, 4], [82, -34], [70, 44]], c, 11, 8),
  fish: (c) => { const w = (x) => Math.sin(T * 9 + x * .03) * 12; for (const [a, k] of [['#fff', 34], [INK, 22], [c, 9]]) { C.strokeStyle = a; C.lineWidth = k; C.lineCap = 'round'; C.beginPath(); C.moveTo(-60, w(-60)); for (let x = -40; x <= 100; x += 20) C.lineTo(x, w(x)); for (let x = -10; x < 80; x += 26) { const h = 40 - x * .22; C.moveTo(x, w(x) - h); C.lineTo(x + 8, w(x) + h); } C.moveTo(100, w(100)); C.lineTo(136, w(130) - 34); C.moveTo(100, w(100)); C.lineTo(136, w(130) + 34); C.stroke(); } at(-76, w(-70), 0, 1, 1, () => { shape(ring(46, 38, 9), c, { ow: 11, halo: 7 }); eye(-12, -6, 13, { ow: 6 }); }); },
  boom: (c) => { const k = 1 + bt() * .16; shape(box(210, 116, .2), c, { ow: 12, halo: 8, seed: 5 }); line([[-60, -62], [-60, -92], [60, -92], [60, -62]], 14); for (const g of [-1, 1]) { C.save(); C.translate(g * 60, 6); C.scale(k, k); shape(ring(38, 38, 10), INK, { ow: 6, tex: 0 }); shape(ring(21, 21, 9), '#ffd400', { ow: 6, tex: 0 }); C.restore(); } C.fillStyle = '#fff'; C.fillRect(-18, -34, 36, 20); },
  eyeb: (c) => { shape(ring(56, 50, 10), c, { ow: 11, halo: 8 }); eye(0, 0, 32, { iris: c === '#ffd400' ? '#ff2e88' : '#ffd400', dx: Math.sin(T * 1.7), dy: Math.cos(T * 2.3) * .6, open: blink(9), ow: 8 }); for (const g of [-1, 1]) line([[g * 20, 52], [g * (26 + Math.sin(T * 10) * 10 * g), 92]], 13); },
};
const TAGS = [ // kind, x, y, scale, colour, seed
  ['boom', 1190, 760, 1.15, '#ff6a13', 1], ['star', 1420, 300, 1, '#ffd400', 2], ['arrow', 1650, 480, 1.05, '#7bea1f', 3], ['fish', 330, 250, .95, '#19d3ff', 4],
  ['bolt', 1880, 300, 1.05, '#ffd400', 5], ['eyeb', 1480, 640, 1.05, '#a44bff', 6], ['crown', 640, 220, .85, '#ff6a13', 7], ['star', 80, 420, .8, '#ff2e88', 8], ['eyeb', 1790, 720, .9, '#ff2e88', 9], ['bolt', 1160, 230, .8, '#ff2e4d', 10]];
function tags(o = {}) {
  for (const [k, x, y, s, c, n] of TAGS) {
    const pop = o.from == null ? 1 : E.el(clamp((T - o.from - n * .09) / .7)); if (!pop) continue; const h = bt();
    let X = x, Y = y - h * 16 * (n % 2 ? 1 : .5), r = Math.sin(T * 3 + n) * .1; if (k === 'fish') X += ((T * 60) % 500) * -1 + 260; if (k === 'arrow') X += Math.sin(T * 2.4) * 46; if (k === 'star') r = Math.sin(T * 2 + n) * .4;
    if (o.scared && k !== 'fish') { X += nz(n, Math.floor(T * 20)) * 7; }
    at(X, Y, r, s * pop * (1 + (1 - h) * .05), s * pop * (1 - (1 - h) * .07), () => crit[k](c));
  }
}
function greyWall(edge) {
  const P = new Path2D(); P.moveTo(2220, 112); for (let y = 112; y <= 880; y += 32) P.lineTo(edge + nz(y, 3) * 34 + Math.sin(y * .02) * 22, y); P.lineTo(2220, 880); P.closePath();
  C.save(); C.fillStyle = GREY; C.fill(P); C.clip(P); for (let i = 0; i < 22; i++) { C.globalAlpha = .35; line([[1000 + i * 58 + nz(i) * 20, 100], [1000 + i * 58 + nz(i, 4) * 20, 900]], 10 + rnd(i) * 20, i % 2 ? '#868d99' : '#b1b6c0', i, 0); } C.globalAlpha = .3; C.fillStyle = pat('dark'); C.fillRect(900, 100, 1320, 800); C.restore(); ink(P, 8, '#6d7481');
}
function greyRoom() { C.fillStyle = GREY; C.fillRect(0, 0, W, H); for (let i = 0; i < 26; i++) { C.save(); C.globalAlpha = .5; line([[i * 80, -20], [i * 80 + nz(i) * 20, H + 20]], 16 + rnd(i) * 34, i % 2 ? '#868d99' : '#b1b6c0', i, 0); C.restore(); } dab(960, 420, 900, '#e6e9ef', .7); C.save(); C.globalAlpha = .4; C.fillStyle = pat('dark'); C.fillRect(0, 0, W, H); C.restore(); }

// -------- transitions
function sheet(cols, s) { C.fillStyle = cols[0]; C.fillRect(0, 0, W, H); for (let i = 0; i < 15; i++) splat(rnd(i + s) * W, rnd(i * 3 + s) * H, 150 + rnd(i * 5) * 130, cols[i % cols.length], i + s, { ow: 11 }); }
// splats slam on until `cut`, then the paint slides off the screen in drips
function splatCut(t0, cut, t1, cols, s) {
  if (T < t0 || T > t1) return;
  if (T < cut) {
    const k = (T - t0) / (cut - t0), full = clamp((k - .72) / .28);
    for (let i = 0; i < 17; i++) { const d = i / 17 * .68, q = E.back(clamp((k - d) / .26)); const gx = (i * 7 % 6 + .5) / 6 * W, gy = (Math.floor(i / 6) + .5) / 3 * H; splat(gx + nz(i, s) * 90, gy + nz(i, s + 1) * 70, 330 * q, cols[i % cols.length], i + s, { ow: 13, drip: q }); }
    if (full) { C.save(); C.beginPath(); C.arc(W / 2, H / 2, 1150 * full, 0, TAU); C.clip(); sheet(cols, s); C.restore(); }
  } else {
    const k = E.in(clamp((T - cut) / (t1 - cut))) , P = new Path2D(), N = 16; const ys = (i) => -260 + k * (H + 620) - rnd(i * 3 + s) * 300 * (1 - k * .2);
    P.moveTo(-60, H + 60); P.lineTo(-60, ys(0)); for (let i = 0; i < N; i++) { const x0 = i / N * (W + 120) - 60, x1 = (i + 1) / N * (W + 120) - 60; P.bezierCurveTo(lerp(x0, x1, .5), ys(i), lerp(x0, x1, .5), ys(i + 1), x1, ys(i + 1)); } P.lineTo(W + 60, H + 60); P.closePath();
    C.save(); C.clip(P); sheet(cols, s); C.restore(); ink(P, 26);
  }
}
// a giant roller drags grey across the screen
function rollCut(t0, cut, back) { if (T < t0 || T > cut) return; const k = E.io((T - t0) / (cut - t0)), x = lerp(W + 260, -260, k); C.save(); C.beginPath(); C.rect(x, 0, W * 2, H); C.clip(); greyRoom(); C.restore(); at(x, H / 2, 0, 1, 1, () => { shape(box(300, 1240, .12), '#b7bcc6', { seed: 97, ow: 26 }); for (let i = 0; i < 9; i++) line([[-100 + (i * 53) % 200, -560 + i * 120], [-100 + (i * 53) % 200, -480 + i * 120]], 13, INK, i); }); for (let i = 0; i < 10; i++) splat(x - 190 - rnd(i + B) * 80, i * 115, 14 + rnd(i * 3 + B) * 28, GREY, i, { ow: 8, dots: 0 }); }
// spray strokes scribble the next picture on
function zig(k, w, y0, y1, n, x0 = -120, x1 = W + 120) { const p = []; const N = n * 24, m = Math.floor(N * k); for (let i = 0; i <= m; i++) { const u = i / 24, r = Math.floor(u), f = u - r; p.push([lerp(x0, x1, r % 2 ? 1 - f : f), lerp(y0, y1, i / N) + nz(i) * 8]); } return p; }
function sprayOn(k, z, fn, edge) {
  const main = C, g = OFF.getContext('2d'); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); C = g; C.setTransform(1, 0, 0, 1, 0, 0); if (edge) C.setTransform(edge);
  const p = zig(k, ...z); if (p.length > 1) { ink(smooth(p, false), z[0] * .8, '#000'); for (let i = 0; i < p.length; i += 2) dab(p[i][0], p[i][1], z[0] * .72, '#000000'); }
  C.globalCompositeOperation = 'source-in'; const L = cv.tmp || (cv.tmp = cv(W, H)), lg = L.getContext('2d'); lg.setTransform(1, 0, 0, 1, 0, 0); lg.clearRect(0, 0, W, H); C = lg; if (edge) C.setTransform(edge); fn(); C = g; C.setTransform(1, 0, 0, 1, 0, 0); C.drawImage(L, 0, 0); g.restore(); C = main; C.save(); C.setTransform(1, 0, 0, 1, 0, 0); C.drawImage(OFF, 0, 0); C.restore(); return p[p.length - 1];
}

// -------- scenes
const canCol = '#ff2e88';
function s1() { // title
  const z = key([[0, 1.12], [4.4, 1.2, 'lin']]); cam(960, 520, z, () => { wall(); tags({ from: 2.5 }); });
  const wet = (i) => E.el(clamp((T - .75 - i * .27) / .6)), pai = (i) => E.el(clamp((T - 1.7 - i * .2) / .6));
  const path = [[.2, [-250, 700]], [.7, [560, 470]], [1.5, [1360, 430], 'lin'], [1.72, [470, 850]], [2.65, [1540, 800], 'lin'], [3.1, [2250, 300]]]; const kx = key(path.map(([t, p, e]) => [t, p[0], e])), ky = key(path.map(([t, p, e]) => [t, p[1], e])) + Math.sin(T * 22) * 34;
  const on = (T > .7 && T < 1.5) || (T > 1.72 && T < 2.65);
  for (let i = 0; i < 3; i++) if (wet(i)) dab(620 + i * 330, 370, 300 * clamp(wet(i)), '#19d3ff', .85); for (let i = 0; i < 5; i++) if (pai(i)) dab(440 + i * 262, 730, 270 * clamp(pai(i)), '#ff6a13', .85);
  letters('WET', 940, 520, 400, '#ff8fc0', '#ff2e88', { pop: wet, drip: clamp((T - 1.3) / 2.4), side: '#7a00c2' }); letters('PAINT', 950, 880, 350, '#fff27a', '#ffb400', { pop: pai, drip: clamp((T - 2) / 2.2) * .7, side: '#ff2e4d' });
  if (on) for (let i = 0; i < 8; i++) dab(kx - 40 + nz(i, B) * 60, ky + nz(i, B + 3) * 60, 50 + rnd(i + B) * 60, T < 1.6 ? '#ff2e88' : '#ffd400', .7);
  if (T < 3.1) { limb([kx + 420, ky + 760], [kx + 70, ky + 120], .15, 120, '#ffcf0a', { ow: 20 }); can(kx + 40, ky + 30, 2, -.35, canCol); hand(kx + 62, ky + 110, 2.1, -.3, 'fist', '#a4592f'); }
}
const FX = 470, FY = 960, GX = 960, GY = 500;
function globPose() { // shared between wide and close shots
  const ar = clamp((T - 18.55) / .8), jazz = T > 18.9 && T < 20.8, w = Math.sin(T * 17) * 44;
  return { eyes: key([[12.35, 0], [12.5, 1.15], [12.7, 1, 'back']]) * (T > 13 ? blink(3) : 1), squash: key([[12.3, 0], [12.42, .16], [12.6, -.16], [12.9, 0, 'el']]) + (jazz ? Math.sin(T / BEAT * TAU) * .07 : 0), mouth: talk('g1', 'g2', 'g3', 'g4') || (jazz ? .3 : 0), arms: ar, armL: jazz ? [-290 - w * .4, -130 + w] : [-290, 60], armR: jazz ? [290 + w * .3, -130 - w * .8] : [290, 70], hr: jazz ? .2 + Math.sin(T * 20) * .35 : .8, smile: key([[14.7, .8], [14.95, -.6], [17.2, -.4], [17.6, .9]]), brow: key([[14.7, 0], [14.95, -.7], [17.4, -.6], [17.7, .1]]), hop: jazz ? bt() * 46 : 0, rot: jazz ? Math.sin(T * 5) * .1 : 0 };
}
function s2() { // alley: Fizz paints Glob
  shake = thud(21.1, 21.75, 22.35) + (T > 13.4 && T < 13.7 ? 10 : 0);
  if (T > 14.75 && T < 16.6) return closeGlob();
  const cx = key([[4.6, 860], [7.9, 760], [8.15, 640, 'out'], [9.2, 640], [9.5, 820], [12.2, 800], [12.35, 850], [20.7, 850], [21, 1000]]), z = key([[4.6, 1.04], [7.9, 1.12], [8.15, 1.42, 'back'], [9.2, 1.46], [9.5, 1.08], [12.2, 1.14], [12.35, 1.2, 'out'], [18.4, 1.2], [18.8, 1.3], [20.6, 1.3], [21, 1.05]]), cy = key([[4.6, 550], [7.9, 560], [8.15, 600, 'out'], [9.2, 600], [9.5, 550], [20.6, 540]]);
  cam(cx, cy, z, () => {
    wall(); if (T > 12.4) tags({ from: 19, scared: T > 21 });
    const gp = globPose();
    if (T > 9.5) { // spray-reveal in screen space so the mask follows the camera
      if (T < 11.9) { const k = clamp((T - 9.6) / 2.1); const m = C.getTransform(); const tip = sprayOn(k, [120, GY - 300, GY + 330, 7, GX - 330, GX + 330], () => glob(GX, GY, 1, gp), m); s2.tip = tip; } else glob(GX, GY, 1, gp);
    }
    const spA = T > 9.6 && T < 11.7, spB = T > 17.6 && T < 18.5, tip = spB ? [GX + (T < 18.05 ? -190 : 200), GY + 20 + Math.sin(T * 20) * 40] : (spA && s2.tip) || [900, 500];
    const walk = T < 5.75, x = key([[4.6, -120], [5.75, FX, 'lin'], [9.5, FX], [9.75, FX + 40], [11.8, FX + 40], [12.1, FX - 30, 'back'], [13.4, FX - 30], [13.62, FX - 90, 'out'], [17.3, FX - 90], [17.55, FX + 50], [18.5, FX + 50], [18.8, FX - 70, 'out']]);
    const jump = T > 13.4 && T < 13.95 ? Math.sin((T - 13.4) / .55 * Math.PI) * 105 : 0, sk = T > 5.75 && T < 7.6 && !(T > 6.9 && T < 7.3);
    const dance = T > 19.2 && T < 20.8, fear = T > 21.1; const sh = Math.sin(T * 34) * 30;
    const p = { step: walk ? T * 13 : 0, bob: walk ? -Math.abs(Math.sin(T * 13)) * 16 : dance ? -bt() * 34 : Math.sin(T * 3) * 4, squash: key([[13.2, 0], [13.38, .2], [13.5, -.22, 'out'], [13.95, .2, 'in'], [14.3, 0, 'el']]) + (T > 8.05 && T < 8.5 ? -.1 * Math.sin((T - 8.05) / .45 * Math.PI) : 0), air: jump,
      mouth: talk('f1', 'f2', 'f3', 'f4'), smile: key([[13.3, .9], [13.45, -.7], [16.4, -.5], [16.6, .2], [18.9, .3], [19.1, 1], [21, .8], [21.2, -.8]]), look: T < 9.5 ? [.4, T > 6 && T < 8 ? -.5 : 0] : fear ? [1, 0] : T > 9.5 ? [1, -.35] : [0, 0],
      shock: key([[13.35, 0], [13.45, 1.2, 'back'], [14.4, .8], [16.6, 0], [21, 0], [21.2, .8, 'back']]), browUp: key([[5.8, 0], [6.1, 1], [8, .5], [16.6, .6]]), brow: T > 8.1 && T < 12 ? .9 : T > 16.4 && T < 18 ? -.7 : 0, head: [Math.sin(T * 4) * 4, 0, key([[5.7, .06], [6.2, -.12], [8, -.1], [8.2, .1, 'back'], [9.5, -.08], [12.1, .05], [16.6, .16], [18.8, 0]])], lean: walk ? .08 : (spA || spB) ? .1 : T > 13.4 && T < 14.6 ? -.13 : fear ? -.08 : 0,
      canR: { col: spB ? '#7bea1f' : canCol, rot: (spA || spB) ? 1.2 : 0 }, armR: (spA || spB) ? [clamp((tip[0] - x) * .5, 120, 250), clamp(tip[1] - FY + 60, -560, -240)] : sk ? [170, -330 + sh] : T > 8.1 && T < 9.5 ? [235, -560] : dance ? [225, -420 - bt() * 90] : T > 13.4 && T < 14.7 ? [245, -500 + sh * .5] : T > 16.4 && T < 17.5 ? [170, -200] : [165, -215], bendR: sk ? .1 : undefined,
      armL: T > 6.9 && T < 7.9 ? [-190, -440] : T > 8.1 && T < 9.5 ? [-235, -540] : T > 13.4 && T < 14.7 ? [-245, -510 - sh * .5] : T > 16.6 && T < 17.5 ? [-84, -560] : dance ? [-225, -330 - (1 - bt()) * 170] : [-150, -200 + Math.sin(T * 3) * 6], handL: (T > 8.1 && T < 9.5) || (T > 13.4 && T < 14.7) || dance ? 'open' : 'fist' };
    fizz(x, FY - jump, .92, p);
    if (spA || spB) { const a = [x + p.armR[0] * .92 + 88, FY + p.armR[1] * .92 - 50]; jet(a[0], a[1], tip[0], tip[1], spB ? '#7bea1f' : [canCol, '#ffd400', '#19d3ff'][Math.floor(T * 5) % 3], 74); }
    if (T > 8.1 && T < 9.3) for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, d = 300 + E.out(clamp((T - 8.1) / .35)) * 240; line([[FX + Math.cos(a) * d, 620 + Math.sin(a) * d * .9], [FX + Math.cos(a) * (d + 90), 620 + Math.sin(a) * (d + 90) * .9]], 22, PAL[i % 6], i); }
    if (T > 12.45 && T < 12.95) for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, d = 280 + (T - 12.45) * 260; line([[GX + Math.cos(a) * d, GY + Math.sin(a) * d], [GX + Math.cos(a) * (d + 60), GY + Math.sin(a) * (d + 60)]], 18, '#fff', i); }
    if (fear) { const k = seg(21.1, 22.4); C.save(); C.globalAlpha = .55 * k; C.fillStyle = '#1b1530'; C.beginPath(); C.moveTo(2300, 100); C.lineTo(lerp(2200, 1150, k), 100); C.lineTo(lerp(2200, 900, k), 1240); C.lineTo(2300, 1240); C.fill(); C.restore(); }
  });
  for (const [t, a, b] of [[21.1, 1500, 760], [21.75, 1360, 520], [22.35, 1240, 300]]) if (T > t && T < t + .62) letters('STOMP', a, b, 190, '#dfe3ea', '#8f96a3', { pop: () => E.back(clamp((T - t) / .15)), side: '#4b4756', wave: 0 });
  bubble(1130, 270, 'ONE BLANK WALL.|ONE FULL CAN.', 760, 480, LINES.f1.t, LINES.f1.d); bubble(1370, 330, "LET'S GET LOUD!", 960, 520, LINES.f2.t, LINES.f2.d, '#ffd400', 96); bubble(1440, 240, 'YO!', 1230, 420, LINES.g1.t, LINES.g1.d, '#ff2e88', 120, .3);
  bubble(830, 880, 'WHOA! IT TALKS!', 540, 420, LINES.f3.t, LINES.f3.d, '#ffd400', 88, .2); bubble(800, 880, 'OH! MY BAD.', 540, 560, LINES.f4.t, LINES.f4.d, '#ffd400', 80, .15); bubble(1510, 900, 'WOW! JAZZ HANDS!', 1270, 640, LINES.g3.t, LINES.g3.d, '#7bea1f', 88);
}
function closeGlob() {
  const z = key([[14.75, 1.9], [16.6, 2.05, 'lin']]); cam(GX - 60, GY - 20, z, () => { wall(); const g = globPose(); g.look = T < 15.3 ? [0, 0] : T < 15.75 ? [-1, .5] : T < 16.1 ? [1, .5] : [0, -.2]; g.squash = Math.sin(T * 5) * .015; glob(GX, GY, 1, g); });
  bubble(1440, 880, 'YOU FORGOT MY ARMS.', 1120, 700, LINES.g2.t, LINES.g2.d, '#ff2e88', 88, .5);
}
function s3() { // Buff arrives
  greyRoom(); const hit = clamp((T - 23) / .4); shake = thud(23.2);
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + .1; C.fillStyle = '#7d8491'; C.globalAlpha = .5; C.beginPath(); C.moveTo(960, 520); C.arc(960, 520, 1300, a, a + .19); C.fill(); C.globalAlpha = 1; }
  const m = talk('b1', 'b2'), g = T > 24.7;
  buff(960, 1420 + (1 - E.back(hit)) * 700, 1.42 + (T - 23) * .025, { mouth: m, brow: 1 + m * .3, lid: .42, look: [T > 26 ? .8 : 0, 0], tilt: key([[24.5, 0], [24.8, -.07], [26, .07], [26.6, 0]]), squash: key([[23.2, 0], [23.3, .09], [23.7, 0, 'el']]), armL: [-330, g ? -430 + Math.sin(T * 5) * 16 : -330], armR: g ? [330, -560 + Math.sin(T * 6) * 40] : [320, -300], roller: [-350, g ? -780 : -700], hand: 'fist' });
  bubble(1480, 230, 'GREY.', 1160, 500, LINES.b1.t, LINES.b1.d, '#4b4756', 130, .3); bubble(1470, 250, 'EVERYTHING|MUST BE GREY.', 1160, 500, LINES.b2.t, LINES.b2.d, '#4b4756', 92, .4);
}
function s4() { // the chase, the bite, the burp
  const edge = key([[27.2, 1900], [31, 1290, 'lin'], [35.8, 1290], [36.9, 2300, 'in']]), bite = T > 31.15, burp = T > 35.85; shake = (burp ? 20 : 0) + thud(31.2);
  if (T > 32.75 && T < 34.7) return munch();
  const cx = key([[27.2, 960], [30.4, 1000], [31.1, 1090], [34.7, 1090], [35.7, 1080], [36, 1130, 'out']]), z = key([[27.2, 1], [30.4, 1.06], [31.15, 1.42, 'out'], [32.7, 1.46], [34.7, 1.12], [35.7, 1.22], [35.95, 1.04, 'back']]);
  cam(cx, 560, z, () => {
    wall(); tags({ scared: 1 }); greyWall(edge); if (burp) for (let i = 0; i < 22; i++) { const t0 = 36 + i * .045; if (T > t0) splat(1250 + rnd(i * 3) * 800, 170 + rnd(i * 7) * 620, 60 + rnd(i) * 90 * E.back(clamp((T - t0) / .2)), PAL[i % 6], i, { drip: clamp((T - t0) / 1), ow: 9 }); }
    const pf = key([[34.7, .5], [35.2, .85, 'el'], [35.7, 1.35], [35.87, 0, 'out']]);
    const m = burp ? 1.25 : bite ? 0 : talk('g4') || (T > 30.5 ? key([[30.7, 0], [31.05, 1.2], [31.16, .2, 'in']]) : 0);
    const chew = bite && !burp ? Math.sin(T * 16) * .05 : 0, panic = T > 27.6 && T < 30.6;
    const gl = { arms: 1, mouth: m, smile: burp ? .3 : -.4, mx: bite || burp ? 50 : 0, eyes: burp ? 0 : T > 30.7 && T < 31.2 ? .6 : blink(3), look: [1, 0], brow: panic ? -1 : .7, puff: burp ? 0 : bite ? Math.max(.45, T > 34.7 ? pf : .45) : 0, squash: chew + (burp ? nz(1, B) * .05 : 0) + (pf > .9 && T > 34.7 ? nz(3, Math.floor(T * 24)) * .03 : 0), rot: burp ? -.12 : panic ? Math.sin(T * 24) * .03 : 0,
      armL: panic ? [-270, -210 + Math.sin(T * 22) * 60] : T > 34.7 ? [-120, 190] : [-280, 40], armR: panic ? [270, -210 - Math.sin(T * 22) * 60] : T > 34.7 && !burp ? [120, 190] : burp ? [220, 200] : [260, 90], hr: .3, hand: panic || burp ? 'open' : 'fist' };
    glob(GX, GY, 1, gl);
    const by = Math.sin(T * 5.2) * 190, bx = key([[27.2, 2050], [31, 1640, 'lin'], [31.3, 1640], [35.9, 1660], [36.5, 1760, 'out']]), wk = T < 31;
    const rx = (edge - bx) / .86 - 30, pull = T > 31.3 && T < 32.7;
    if (burp) { const n = PAL.length; const r = E.out(clamp((T - 35.87) / .28)); for (let i = 0; i < n; i++) { const pts = []; for (let k = 0; k <= 8; k++) { const u = k / 8 * r; pts.push([GX + 110 + u * 900, GY + 60 + (i - 2.5) * (18 + u * 62) + Math.sin(u * 9 - T * 26 + i) * 26 * u]); } ink(smooth(pts, false), 104, INK); s4.p = s4.p || []; s4.p[i] = pts; } for (let i = 0; i < n; i++) { ink(smooth(s4.p[i], false), 78, PAL[i]); C.save(); C.globalAlpha = .4; ink(smooth(s4.p[i], false), 70, pat('lite')); C.restore(); } }
    buff(bx, 985, .86, { flip: 1, step: wk ? T * 8 : 0, bob: wk ? -Math.abs(Math.sin(T * 8)) * 14 : 0, lean: burp ? .16 : pull ? .12 + Math.sin(T * 18) * .03 : -.04, mouth: burp ? .9 : pull ? .25 : 0, brow: burp ? -1 : bite ? -.4 : 1, lid: bite ? 0 : .35, eyes: bite ? 1.2 : undefined, look: [-1, 0], col: burp ? clamp((T - 36.05) / .7) : 0, armL: burp ? [-300, -620] : bite ? [-250, -430] : [-290, -440 + by * .35], armR: burp ? [320, -720] : bite ? [-160, -350] : [-150, -330 + by * .3], bendR: .3, hand: burp ? 'open' : 'fist', roller: burp ? null : bite ? [(GX + 250 - bx) / .86, (GY + 70 - 985) / .86] : [rx, -480 + by], noHead: bite && !burp });
    if (burp) for (let i = 0; i < 24; i++) { const k = (T * 2.2 + rnd(i)) % 1; splat(GX + 150 + k * 1000, GY + 60 + nz(i, 2) * 420 * k, 16 + rnd(i * 3) * 34, PAL[i % 6], i, { ow: 8, dots: 0 }); }
    const run = key([[27.2, 420], [28.3, 420], [28.8, 330, 'out'], [34.7, 330]]);
    fizz(run, FY, .92, { shock: T > 34.7 ? 1 : .7, look: [1, -.3], smile: -.7, mouth: talk('f5', 'f6'), armR: panic ? [250, -470 + Math.sin(T * 20) * 30] : T > 34.7 ? [70, -440] : [165, -215], armL: panic ? [-245, -430] : T > 34.7 ? [-70, -440] : [-150, -200], handL: 'open', handR: T > 34.7 ? 'open' : panic ? 'point' : 'fist', handRot: panic ? .5 : 0, lean: -.1, squash: burp ? .1 : 0, bob: nz(4, Math.floor(T * 20)) * 3 });
  });
  bubble(610, 180, 'RUN!', 400, 390, LINES.f5.t, LINES.f5.d, '#ffd400', 120, .25); bubble(1300, 890, "I'M A WALL!|WHERE DO I RUN?!", 1080, 640, LINES.g4.t, LINES.g4.d, '#ff2e88', 90, .5); bubble(560, 190, 'UH OH.', 330, 400, LINES.f6.t, LINES.f6.d, '#ffd400', 100, .3);
  if (T > 31.18 && T < 32.6) letters('CHOMP!', 880, 1010, 250, '#fff27a', '#ff6a13', { pop: (i) => E.back(clamp((T - 31.18 - i * .03) / .16)), side: '#ff2e4d', drip: .4 });
  if (burp) letters('BLAAARGH!', 950, 1000, 205, '#d8ff8a', '#4fd000', { pop: (i) => E.back(clamp((T - 35.95 - i * .05) / .18)), side: '#19d3ff', wave: .06, drip: .3 });
}
function munch() {
  cam(GX + 40, GY, key([[32.75, 1.85], [34.7, 1.98, 'lin']]), () => { wall(); greyWall(1290); const t = talk('g5'); glob(GX, GY, 1, { arms: 1, armR: [170, 170 + Math.sin(T * 5) * 10], armL: [-250, 120], hand: 'fist', puff: t > .12 ? 0 : .5, mouth: t, smile: .2, look: [T > 33.9 ? 0 : -.6, -.9], lid: T > 33.9 ? .25 : .1, brow: T > 33.9 ? .5 : -.4, squash: Math.sin(T * 14) * (T < 33 ? .05 : .015) }); for (let i = 0; i < 6; i++) { const k = (T * 1.4 + rnd(i)) % 1; splat(GX + 110 + nz(i) * 90 + k * 60, GY + 130 + k * k * 300, 13 + rnd(i) * 12, GREY, i, { ow: 7, dots: 0 }); } });
  bubble(1400, 900, 'MMM... NEEDS FLAVOR.', 1180, 700, LINES.g5.t, LINES.g5.d, '#7bea1f', 86, .3);
}
function rainbowWall(a) { for (let i = 0; i < 26; i++) splat(-100 + (i * 397) % 2200, 170 + rnd(i * 7 + 2) * 640, 80 + rnd(i) * 110, PAL[i % 6], i + 40, { ow: 9, drip: a }); }
function s5() { // the look
  if (T > 43.15 && T < 44.7) return hype(); shake = 0;
  cam(960, 560, key([[37.6, 1], [41.2, 1.1], [43.2, 1.2, 'lin']]), () => {
    wall(); rainbowWall(1); const h = key([[41, 0], [42.3, .5], [42.6, 1]]);
    buff(960, 1300, 1.18, { col: 1, front: 1, eyes: T < 39.3 ? (((T > 38.5 && T < 38.65) || (T > 38.9 && T < 39.05)) ? .05 : 1.1) : undefined, lid: 0, brow: key([[39.2, -.3], [39.6, -1], [41.2, -.6], [42.5, -1.1]]), happy: h * .8, mouth: talk('b3', 'b4'), look: T > 39.4 && T < 41 ? [0, 1] : T > 41.3 ? [-.7, -.2] : [0, 0], hy: key([[39.3, 0], [39.6, 16], [41, 0]]), tilt: key([[41, 0], [41.4, -.13], [42.5, -.16]]), armL: key([[39.2, 0], [39.6, 1, 'back']]) > .5 ? [-250 + Math.sin(T * 6) * 8, T > 41.1 ? -250 : -400] : [-330, -240], armR: T > 41.1 ? [120, -620 + Math.sin(T * 7) * 12] : T > 39.4 ? [250, -400 - Math.sin(T * 6) * 8] : [330, -240], bendR: .3, bendL: .25, hand: T > 39.4 && T < 41.1 ? 'open' : 'fist' });
    for (let i = 0; i < 5; i++) { const k = (T * .9 + i * .21) % 1; splat(780 + i * 90, 560 + k * k * 600, 15, PAL[i], i, { ow: 7, dots: 0 }); }
  });
  bubble(1490, 280, 'MY UNIFORM!', 1180, 460, LINES.b3.t, LINES.b3.d, '#8f96a3', 96, .3); bubble(1480, 270, 'DO I LOOK...|FRESH?', 1180, 460, LINES.b4.t, LINES.b4.d, '#a44bff', 104, .5);
}
function hype() {
  C.fillStyle = '#ffd400'; C.fillRect(0, 0, W, H); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + T * .5; C.fillStyle = i % 2 ? '#ff6a13' : '#ff2e88'; C.beginPath(); C.moveTo(960, 640); C.arc(960, 640, 1400, a, a + .22); C.fill(); } C.save(); C.globalAlpha = .35; C.fillStyle = pat('lite'); C.fillRect(0, 0, W, H); C.restore();
  const k = E.back(clamp((T - 43.15) / .25)), j = Math.abs(Math.sin((T - 43.2) * 9)) * 30;
  fizz(540, 1400 + (1 - k) * 600 - j, 1.45, { mouth: Math.max(talk('f7'), .2), smile: 1, look: [.4, -.1], browUp: 1, armL: [-250, -540], armR: [250, -520], handL: 'open', handR: 'open', head: [0, 0, .1] }); glob(1370, 700 + (1 - k) * 700 - j * .6, 1.35, { arms: 1, mouth: Math.max(talk('g6'), .2), smile: 1, look: [-.5, -.1], armL: [-280, -190], armR: [280, -170], rot: .06 });
  letters('SO FRESH!', 960, 235, 225, '#ffffff', '#19d3ff', { pop: (i) => E.back(clamp((T - LINES.f7.t - i * .04) / .16)), side: '#a44bff', wave: .05, drip: .3 });
}
function s6() { // block party, then the sign-off
  shake = 0; const h = bt(), b2 = Math.sin(T / BEAT * Math.PI), out = seg(48.3, 49);
  cam(960, 540, 1.02 + h * .018 + out * .06, () => {
    wall(); rainbowWall(1); tags({ from: 44.6 }); glob(960, 450 - h * 26, 1.05, { arms: 1, mouth: .35 + h * .5, smile: 1, squash: (1 - h) * .1 - .03, armL: [-290, -120 + b2 * 110], armR: [290, -120 - b2 * 110], hop: h * 40, hr: .2 + b2 * .4, look: [b2 * .6, 0] });
    buff(1490 + b2 * 40, 1000, .8, { col: 1, front: 1, happy: 1, lid: 0, brow: -.8, squash: (1 - h) * .09 - .02, lean: b2 * .1, tilt: -b2 * .14, mouth: .3 * h, armL: [-330, -560 - b2 * 170], armR: [330, -560 + b2 * 170], hand: 'open', look: [b2, 0] });
    fizz(430 - b2 * 50, 985 - Math.max(0, b2) * 70, .95, { smile: 1, mouth: .3 + h * .4, squash: (1 - h) * .12 - .03, lean: -b2 * .12, air: Math.max(0, b2) * 60, armL: [-240, -430 - b2 * 130], armR: [240, -430 + b2 * 130], handL: 'open', canR: { col: '#19d3ff', rot: b2 * .3 }, look: [b2, 0], head: [0, 0, b2 * .14] });
  });
  if (T > 44.7 && T < 48.8) for (let i = 0; i < 34; i++) { const k = (T * .55 + rnd(i)) % 1; splat(rnd(i * 5) * W + Math.sin(T * 3 + i) * 30, -60 + k * 1200, 9 + rnd(i * 3) * 15, PAL[i % 6], i, { ow: 6, dots: 0 }); }
  if (out) { C.save(); C.globalAlpha = .62 * out; C.fillStyle = '#1a0b2e'; C.fillRect(0, 0, W, H); C.restore(); }
  if (T > 48.6) { // Buff's roller, now loaded with colour, lays down the sign-off
    const x = key([[48.6, -260], [49.7, 1660], [50.3, 2300, 'in']]); C.save(); C.beginPath(); C.rect(0, 0, Math.min(x, 1660), H); C.clip(); PAL.forEach((c, i) => { const y = 372 + i * 66; const p = [[250 + nz(i) * 50, y], [700, y + nz(i, 2) * 12], [1200, y + nz(i, 3) * 12], [1640 + nz(i, 4) * 60, y]]; ink(smooth(p, false), 92, INK); }); PAL.forEach((c, i) => { const y = 372 + i * 66; const p = smooth([[250 + nz(i) * 50, y], [700, y + nz(i, 2) * 12], [1200, y + nz(i, 3) * 12], [1640 + nz(i, 4) * 60, y]], false); ink(p, 68, c); C.save(); C.globalAlpha = .4; ink(p, 62, pat('dark')); C.restore(); }); C.restore();
    letters('STAY LOUD', 950, 630, 220, '#ffffff', '#fff27a', { pop: (i) => E.el(clamp((T - 49 - i * .08) / .6)), side: '#ff2e88', drip: clamp((T - 49.8) / 1.6) * .8 });
    if (x < 2250) rollerHead(x, 537, 2.1, '#ffd400');
  }
}
function draw(t) {
  T = Math.min(t, END - .001); B = Math.floor(T * 10 + 1e-6); shake = 0; SPLAT = 0; C.setTransform(1, 0, 0, 1, 0, 0); C.globalAlpha = 1; C.globalCompositeOperation = 'source-over'; if (!WALL) buildWall();
  C.fillStyle = INK; C.fillRect(0, 0, W, H); const hot = ['#ff2e88', '#ffd400', '#19d3ff'];
  if (T < 4.45) s1(); else if (T < 23) s2(); else if (T < 27.1) s3(); else if (T < 37.35) s4(); else if (T < 44.7) s5(); else s6();
  if (T > 27.1 && T < 27.75) { const k = 1 - seg(27.1, 27.75, 'lin'); const now = cv.snap || (cv.snap = cv(W, H)); const g = now.getContext('2d'); g.drawImage(C.canvas, 0, 0); greyRoom(); sprayOn(1 - k, [330, 90, H - 60, 5], () => C.drawImage(now, 0, 0)); const p = zig(1 - k, 330, 90, H - 60, 5).pop(); for (let i = 0; i < 7; i++) dab(p[0] + nz(i, B) * 130, p[1] + nz(i, B + 1) * 130, 150, PAL[i % 6], .8); can(p[0] + 60, p[1] + 40, 2, -.4, '#19d3ff'); }
  splatCut(3.85, 4.45, 5.15, hot, 3); rollCut(22.45, 23); splatCut(36.75, 37.35, 38.35, PAL, 11);
  if (T > 44.6 && T < 44.95) { C.save(); C.globalAlpha = 1 - seg(44.7, 44.95); splat(960, 540, 1500 * E.out(clamp((T - 44.55) / .15)), '#19d3ff', 8, { ow: 30 }); C.restore(); }
  C.save(); C.globalAlpha = .05; C.fillStyle = pat('dark'); C.fillRect(0, 0, W, H); const v = C.createRadialGradient(960, 540, 620, 960, 540, 1180); v.addColorStop(0, '#140b1f00'); v.addColorStop(1, '#140b1f'); C.globalAlpha = .38; C.fillStyle = v; C.fillRect(0, 0, W, H); C.restore();
}
