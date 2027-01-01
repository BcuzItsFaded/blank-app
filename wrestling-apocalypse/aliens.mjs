// The invaders. Feet at (0,0).
import { INK, shape, ell, poly, rr, blob, line, group, union, mouth, clamp, lerp } from './toon.mjs'; import { glow, hash } from './cast.mjs';
const { sin, cos, PI, max, abs } = Math;
const openH = p => ({ A: 0, B: .3, C: .6, D: 1, E: .7, F: .4, G: .3, H: .6, X: 0 }[p.mouth || 'X'] * (.6 + .6 * (p.loud || .7)));
const frameFig = (c, p, fn) => { c.save(); c.globalAlpha *= p.a ?? 1; c.translate(p.x, p.y - (p.jump || 0)); c.scale(p.s, p.s); if (p.rot) c.rotate(p.rot); if (!p.rot && !p.jump) { c.fillStyle = 'rgba(6,4,16,.4)'; c.beginPath(); c.ellipse(0, 6, 190, 30, 0, 0, 7); c.fill(); } fn(); c.restore(); };
const claw = (c, x, y, col, s = 1) => { for (const a of [-.7, 0, .7]) union(c, col, [[17 * s, c => { c.moveTo(x, y); c.quadraticCurveTo(x + sin(a) * 40 * s, y + cos(a) * 34 * s, x + sin(a) * 46 * s, y + cos(a) * 62 * s); }]]); shape(c, col, ell(x, y, 30 * s, 28 * s)); };
export function overlord(c, p) { frameFig(c, p, () => {
  const t = p.t, g = p.glow ?? 1, A = '#1d1a2b', B = '#2c2842', K = '#8e79d8', cr = p.crouch || 0, b = sin(t * 2.2) * 6, rim = `rgba(${lerp(90, 190, g) | 0},${lerp(80, 120, g) | 0},${lerp(100, 255, g) | 0},1)`;
  if (g > .05) glow(c, 0, -520, 620, '170,110,255', .42 * g);
  for (const d of [-1, 1]) { union(c, B, [[84, c => { c.moveTo(d * 62, -360 + cr); c.quadraticCurveTo(d * (150 + cr), -210 + cr * .5, d * 122, -40); }]]); shape(c, A, c => { c.moveTo(d * 70, 8); c.lineTo(d * 82, -74); c.quadraticCurveTo(d * 150, -96, d * 172, -44); c.lineTo(d * 206, 8); c.closePath(); }); line(c, rim, 8, c => { c.moveTo(d * 112, -250 + cr * .7); c.lineTo(d * 132, -140); }); }
  c.save(); c.translate(0, cr);
  const arm = (i) => { const d = i % 2 ? 1 : -1, low = i > 1, sx = d * (low ? 150 : 196), sy = low ? -520 : -670, hx = p['a' + i + 'x'] ?? d * (low ? 270 : 330), hy = p['a' + i + 'y'] ?? (low ? -330 : -470), ex = (sx + hx) / 2 + d * 90, ey = (sy + hy) / 2 + (hy < sy ? 70 : -20); union(c, B, [[low ? 66 : 82, c => { c.moveTo(sx, sy); c.quadraticCurveTo(ex, ey, hx, hy); }]]); line(c, rim, 9, c => { c.moveTo(lerp(sx, ex, .5), lerp(sy, ey, .5)); c.quadraticCurveTo(ex, ey, lerp(hx, ex, .5), lerp(hy, ey, .5)); }); claw(c, hx, hy, K, low ? 1 : 1.2); };
  arm(2); arm(3);
  shape(c, A, blob([0, -760], [150, -730], [232 + b, -640], [166, -500], [106, -340], [0, -318], [-106, -340], [-166, -500], [-232 - b, -640], [-150, -730]));
  for (const d of [-1, 1]) { shape(c, B, blob([d * 14, -690], [d * 150, -700], [d * 172, -610], [d * 110, -562], [d * 20, -576]), 7); shape(c, B, c => { c.moveTo(d * 160, -720); c.quadraticCurveTo(d * 290, -760, d * 262, -620); c.quadraticCurveTo(d * 220, -668, d * 160, -650); c.closePath(); }); shape(c, K, poly([d * 226, -730], [d * 292, -838], [d * 262, -690]), 6); for (let i = 0; i < 3; i++) shape(c, B, rr(d * 46 - 38, -540 + i * 62, 76, 52, 16), 6); line(c, rim, 8, c => { c.moveTo(d * 20, -578); c.quadraticCurveTo(d * 120, -560, d * 186, -640); }); }
  glow(c, 0, -628, 100, '190,130,255', .9 * g); shape(c, g > .3 ? '#d6b8ff' : '#4a4460', poly([0, -668], [30, -628], [0, -580], [-30, -628]), 6);
  arm(0); arm(1);
  group(c, (p.turn || 0) * 26, -800 + sin(t * 1.3) * 4, p.tilt || 0, 1, 1, () => { const h = openH(p);
    for (const d of [-1, 1]) shape(c, A, c => { c.moveTo(d * 70, -90); c.bezierCurveTo(d * 170, -120, d * 190, -230, d * 130, -270); c.bezierCurveTo(d * 136, -200, d * 90, -170, d * 30, -130); c.closePath(); });
    shape(c, A, blob([0, -150], [92, -112], [112, -20], [78, 60], [40, 110], [0, 124], [-40, 110], [-78, 60], [-112, -20], [-92, -112]));
    shape(c, K, blob([0, -96], [70, -66], [80, 0], [48, 62], [0, 84], [-48, 62], [-80, 0], [-70, -66]));
    for (const d of [-1, 1]) { glow(c, d * 38, -18, 70, '255,255,255', .8); shape(c, '#fff', c => { c.moveTo(d * 12, -8); c.quadraticCurveTo(d * 40, -20, d * 70, -46); c.quadraticCurveTo(d * 68, 6, d * 34, 6); c.closePath(); }, 6); line(c, INK, 10, c => { c.moveTo(d * 6, -18); c.lineTo(d * 78, -58); }); }
    shape(c, '#25061f', c => { c.moveTo(-46, 36); c.quadraticCurveTo(0, 22 - h * 6, 46, 36); c.quadraticCurveTo(0, 46 + h * 70, -46, 36); c.closePath(); }, 6); for (let i = -2; i < 3; i++) shape(c, '#fff3d6', poly([i * 16 - 7, 31], [i * 16 + 7, 31], [i * 16, 46]), 3); });
  c.restore(); }); }
export function mantid(c, p) { frameFig(c, p, () => { // the insect wrestler
  const t = p.t, G = '#6fae2f', D = '#3f6e22', bend = p.bend || 0, cr = p.crouch || 0;
  for (const d of [-1, 1]) for (const [hx, kx, fx] of [[40, 150, 130], [60, 230, 245]]) union(c, D, [[24, c => { c.moveTo(d * hx, -260 + cr); c.lineTo(d * (kx + cr * .4), -300 + cr * 1.4); c.lineTo(d * fx, -6); }]]);
  group(c, 0, -270 + cr, bend * 1.15, 1, 1, () => {
    shape(c, D, blob([0, 30], [96, -20], [86, -120], [0, -150], [-86, -120], [-96, -20])); shape(c, G, blob([0, -110], [118, -190], [104, -290], [0, -330], [-104, -290], [-118, -190]));
    for (let i = 0; i < 4; i++) line(c, INK, 6, c => { c.moveTo(-76 + i * 4, -100 + i * 30); c.quadraticCurveTo(0, -80 + i * 30, 76 - i * 4, -100 + i * 30); });
    for (const d of [-1, 1]) { const raise = p.grab || 0; union(c, G, [[34, c => { c.moveTo(d * 96, -260); c.lineTo(d * (210 + raise * 20), -180 - raise * 190 + sin(t * 5 + d) * 10); c.lineTo(d * 150, -300 - raise * 130); }]]); shape(c, '#d8e86a', c => { c.moveTo(d * 150, -300 - raise * 130); c.quadraticCurveTo(d * 240, -400 - raise * 130, d * 150, -440 - raise * 130); c.quadraticCurveTo(d * 176, -380 - raise * 130, d * 118, -310 - raise * 130); c.closePath(); }); }
    group(c, 0, -370, sin(t * 3) * .08, 1, 1, () => { for (const d of [-1, 1]) line(c, INK, 11, c => { c.moveTo(d * 30, -70); c.quadraticCurveTo(d * 70, -210, d * 150 + sin(t * 7 + d) * 16, -200); });
      shape(c, G, c => { c.moveTo(-112, -74); c.quadraticCurveTo(0, -118, 112, -74); c.quadraticCurveTo(86, 20, 0, 78); c.quadraticCurveTo(-86, 20, -112, -74); c.closePath(); });
      for (const d of [-1, 1]) { shape(c, '#e8402c', ell(d * 68, -50, 40, 52, d * -.5)); c.fillStyle = '#ffd0c0'; c.beginPath(); c.arc(d * 56, -72, 10, 0, 7); c.fill(); }
      for (const d of [-1, 1]) shape(c, '#d8e86a', c => { c.moveTo(d * 26, 40); c.quadraticCurveTo(d * 56, 88 + sin(t * 9) * 12, d * 8, 106); c.quadraticCurveTo(d * 24, 78, d * 6, 56); c.closePath(); }, 5); });
  }); }); }
export function phaser(c, p) { frameFig(c, p, () => { // the teleporting wrestler
  const t = p.t, M = '#d94b9a', D = '#7b2a6e';
  for (const d of [-1, 1]) union(c, D, [[34, c => { c.moveTo(d * 30, -250); c.quadraticCurveTo(d * 120, -150, d * 70, -8); }]]);
  for (const d of [-1, 1]) { const up = p.grab || 0; union(c, M, [[28, c => { c.moveTo(d * 70, -430); c.quadraticCurveTo(d * 220, -400 - up * 100, d * (190 + sin(t * 4 + d) * 14), -230 - up * 300); }]]); claw(c, d * (190 + sin(t * 4 + d) * 14), -230 - up * 300, M, .8); }
  shape(c, M, blob([0, -480], [86, -440], [56, -330], [70, -250], [0, -220], [-70, -250], [-56, -330], [-86, -440]));
  for (let i = 0; i < 3; i++) shape(c, '#ffe45a', ell(0, -420 + i * 60, 18 - i * 3, 18 - i * 3), 5);
  group(c, 0, -560, sin(t * 2.4) * .1, 1, 1, () => { for (const d of [-1, 0, 1]) shape(c, D, c => { c.moveTo(d * 60 - 26, -70); c.quadraticCurveTo(d * 130, -200, d * 110 + sin(t * 3 + d) * 20, -220); c.quadraticCurveTo(d * 70, -150, d * 60 + 26, -70); c.closePath(); });
    shape(c, M, ell(0, 0, 122, 104)); shape(c, '#fffdf5', ell(0, -14, 62, 58)); shape(c, '#26c6da', ell(0, -14, 32, 32), 5); shape(c, INK, ell(0, -14, 10, 24), 0); shape(c, '#3a0a2c', c => { c.moveTo(-68, 52); c.quadraticCurveTo(0, 118, 68, 52); c.quadraticCurveTo(0, 74, -68, 52); c.closePath(); }, 5); for (let i = -2; i < 3; i++) shape(c, '#fff', poly([i * 22 - 8, 64 - abs(i) * 4], [i * 22 + 8, 64 - abs(i) * 4], [i * 22, 82 - abs(i) * 4]), 3); }); }); }
export function referee(c, p) { frameFig(c, p, () => {
  const t = p.t, S = '#9fd0c0', cr = p.crouch || 0, sl = p.slap || 0;
  for (const d of [-1, 1]) union(c, '#222033', [[38, c => { c.moveTo(d * 34, -270 + cr); c.quadraticCurveTo(d * (60 + cr), -150 + cr * .6, d * 56, -10); }]]);
  c.save(); c.translate(0, cr);
  union(c, S, [[30, c => { c.moveTo(-74, -470); c.quadraticCurveTo(-150, -360, -130, -260); }]]);
  union(c, S, [[30, c => { c.moveTo(74, -470); c.quadraticCurveTo(lerp(150, 230, sl), lerp(-360, -430, sl), lerp(130, 250, sl), lerp(-260, -140 - cr, sl)); }]]); for (const [x, y] of [[-130, -260], [lerp(130, 250, sl), lerp(-260, -140 - cr, sl)]]) shape(c, S, ell(x, y, 28, 24));
  const shirt = blob([0, -510], [86, -480], [74, -340], [80, -262], [0, -250], [-80, -262], [-74, -340], [-86, -480]); shape(c, '#fff', shirt); c.save(); c.beginPath(); shirt(c); c.clip(); c.fillStyle = INK; for (let i = -3; i < 4; i += 2) c.fillRect(i * 26 - 13, -520, 26, 280); c.restore(); shape(c, null, shirt);
  group(c, 0, -610, sin(t * 1.7) * .06, 1, 1, () => { shape(c, S, blob([0, -150], [110, -110], [118, -20], [60, 60], [0, 96], [-60, 60], [-118, -20], [-110, -110])); for (const d of [-1, 1]) { shape(c, INK, ell(d * 48, -20, 44, 26, d * -.45)); c.fillStyle = '#fff'; c.beginPath(); c.arc(d * 36, -30, 8, 0, 7); c.fill(); } const h = openH(p); shape(c, '#3a1030', ell(0, 52, 26, 7 + h * 24), 5); });
  c.restore(); }); }
export function unknown(c, x, y, s, p) { const t = p.t, h = openH(p); c.save(); c.translate(x, y); c.scale(s, s);
  for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; line(c, INK, 60, c => { c.moveTo(cos(a) * 250, sin(a) * 300); c.quadraticCurveTo(cos(a + .25) * 480, sin(a + .25) * 520, cos(a + sin(t * 1.5 + i) * .25) * 640, sin(a + sin(t * 1.5 + i) * .25) * 700); }); line(c, '#5a2a78', 38, c => { c.moveTo(cos(a) * 250, sin(a) * 300); c.quadraticCurveTo(cos(a + .25) * 480, sin(a + .25) * 520, cos(a + sin(t * 1.5 + i) * .25) * 640, sin(a + sin(t * 1.5 + i) * .25) * 700); }); }
  shape(c, '#7a3f9f', blob([0, -440], [270, -370], [350, -120], [280, 180], [150, 380], [0, 430], [-150, 380], [-280, 180], [-350, -120], [-270, -370]), 12);
  for (let i = 0; i < 5; i++) line(c, '#5a2a78', 18, c => { c.moveTo(-110 + i * 55, -400 + abs(i - 2) * 20); c.lineTo(-70 + i * 35, -290); });
  for (const [ex, ey, r, k] of [[-160, -180, 78, 0], [160, -180, 78, 1], [-218, 10, 56, 2], [218, 10, 56, 3], [-82, -20, 62, 4], [82, -20, 62, 5]]) { const bl = (t * .7 + hash(k)) % 3 < .08; glow(c, ex, ey, r * 2.4, '255,225,80', .65); shape(c, bl ? '#5a2a78' : '#ffe45a', ell(ex, ey, r, r * .72, ex < 0 ? .25 : -.25), 9); if (!bl) shape(c, INK, ell(ex, ey, r * .16, r * .58), 0); }
  const H = 30 + h * 150; shape(c, '#1c0424', c => { c.moveTo(-200, 200); c.quadraticCurveTo(0, 150, 200, 200); c.quadraticCurveTo(0, 220 + H * 1.6, -200, 200); c.closePath(); }, 10); for (let i = -4; i < 5; i++) { const xx = i * 40; shape(c, '#fff3d6', poly([xx - 17, 186 - (4 - abs(i)) * 7], [xx + 17, 186 - (4 - abs(i)) * 7], [xx, 232 - (4 - abs(i)) * 7]), 5); }
  c.restore(); }
