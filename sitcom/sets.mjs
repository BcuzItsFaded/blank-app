// Backgrounds. Same drawing code for every shot, so the shop never changes unless the story changes it.
import { INK, shape, ell, poly, rr, blob, trophy, stacheHalf } from './rig.mjs';
const { sin, cos, PI, max, min } = Math;
const ln = (c, col, w, ...p) => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(); };
export const FONT = 'Luckiest Guy';
export function text(c, s, x, y, size, fill, o = {}) {
  c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(o.sx || 1, o.sy || 1); c.font = `${size}px "${FONT}"`; c.textAlign = o.align || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  if (o.ink !== 0) { c.strokeStyle = INK; c.lineWidth = o.ink || size * .2; if (o.drop) { c.fillStyle = INK; c.strokeText(s, 0, o.drop); } c.strokeText(s, 0, 0); }
  c.fillStyle = fill; c.fillText(s, 0, 0); c.restore();
}
export function pole(c, x, y, h, t, w = 46) {
  shape(c, '#fff6e6', rr(x - w / 2, y, w, h, 4)); c.save(); c.beginPath(); c.rect(x - w / 2, y, w, h); c.clip();
  const P = 84, o = (t * 40) % P; for (let i = -2; i < h / P + 2; i++) for (const [d, col] of [[0, '#e4412e'], [P / 2, '#2c6fb8']]) { const Y = y + i * P + o + d; c.fillStyle = col; c.beginPath(); c.moveTo(x - w / 2, Y + 30); c.lineTo(x + w / 2, Y); c.lineTo(x + w / 2, Y + 20); c.lineTo(x - w / 2, Y + 50); c.closePath(); c.fill(); }
  c.restore(); shape(c, null, rr(x - w / 2, y, w, h, 4)); for (const Y of [y - 14, y + h]) shape(c, '#c9d3dc', rr(x - w / 2 - 8, Y, w + 16, 16, 5)); shape(c, '#f2b632', ell(x, y - 30, 17, 17));
}
const SKY = { day: ['#aee3f0', '#fff'], noon: ['#8fd6f2', '#fff'], dusk: ['#f79a5e', '#ffd08a'] };
function street(c, x0, y0, w, h, tod) { // seen through the windows
  c.save(); c.beginPath(); c.rect(x0, y0, w, h); c.clip(); c.fillStyle = SKY[tod][0]; c.fillRect(x0, y0, w, h);
  c.fillStyle = tod === 'dusk' ? '#b0547a' : '#e7b58a'; c.fillRect(x0 + w * .1, y0 + h * .4, w * .34, h); c.fillStyle = tod === 'dusk' ? '#8c3f6d' : '#cf8b77'; c.fillRect(x0 + w * .5, y0 + h * .28, w * .4, h);
  c.fillStyle = tod === 'dusk' ? '#ffe08a' : '#f7efd9'; for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) { c.fillRect(x0 + w * (.57 + i * .16), y0 + h * (.36 + j * .14), w * .08, h * .07); }
  c.restore();
}
export function shop(c, s) { // s: {t, tod, door 0..1, bell, clock [h,m], trophy, chair}
  const F = 800;
  c.fillStyle = '#f3dfb4'; c.fillRect(-600, -500, 4000, 1300); // wall
  c.fillStyle = '#ecd29c'; for (let x = -600; x < 3400; x += 120) c.fillRect(x, -500, 60, 1100);
  c.fillStyle = '#3fa39a'; c.fillRect(-600, 590, 4000, 210); ln(c, INK, 7, [-600, 590], [3400, 590]); c.fillStyle = '#2f857e'; for (let x = -560; x < 3400; x += 170) { c.beginPath(); c.roundRect(x, 625, 130, 140, 8); c.fill(); }
  // floor: checkerboard in perspective
  c.fillStyle = '#f6ead2'; c.fillRect(-600, F, 4000, 800); c.fillStyle = '#e07a5f'; const rows = [0, 34, 82, 150, 246, 380, 570];
  for (let r = 0; r < 6; r++) for (let i = -30; i < 30; i++) if ((i + r) & 1) { const f = y => 1 + y / 520, X = (i, y) => 1300 + i * 120 * f(y); c.beginPath(); c.moveTo(X(i, rows[r]), F + rows[r]); c.lineTo(X(i + 1, rows[r]), F + rows[r]); c.lineTo(X(i + 1, rows[r + 1]), F + rows[r + 1]); c.lineTo(X(i, rows[r + 1]), F + rows[r + 1]); c.closePath(); c.fill(); }
  shape(c, '#fff6e6', c => c.rect(-600, 782, 4000, 24));
  // door + street
  shape(c, '#8a4b32', rr(150, 130, 330, 676, 6)); c.fillStyle = '#fff'; street(c, 180, 160, 270, 640, s.tod); shape(c, null, c => c.rect(180, 160, 270, 646));
  { const d = s.door || 0, w = 270 * (1 - d * .78), k = d * 46; // swings in on its left hinge
    shape(c, '#d9603b', poly([180, 160], [180 + w, 160 - k], [180 + w, 802 + k], [180, 802]));
    c.save(); c.beginPath(); poly([180 + w * .14, 205], [180 + w * .86, 205 - k * .7], [180 + w * .86, 560 + k * .4], [180 + w * .14, 560])(c); c.clip(); street(c, 180, 160, 270, 640, s.tod); c.restore(); shape(c, null, poly([180 + w * .14, 205], [180 + w * .86, 205 - k * .7], [180 + w * .86, 560 + k * .4], [180 + w * .14, 560]));
    if (d < .3) text(c, 'OPEN', 180 + w * .5, 330, 46 * (1 - d), '#e4412e', { ink: 10 }); shape(c, '#f2b632', ell(180 + w * .88, 620, 13, 13)); }
  group(c, 330, 104, sin(s.t * 26) * .5 * (s.bell || 0), () => { ln(c, INK, 6, [0, -12], [0, 6]); shape(c, '#f2b632', c => { c.moveTo(-26, 34); c.quadraticCurveTo(-20, 4, 0, 4); c.quadraticCurveTo(20, 4, 26, 34); c.closePath(); }); shape(c, '#b5852a', ell(0, 38, 7, 7), 5); });
  pole(c, 566, 210, 270, s.t);
  // bench
  shape(c, '#2c6fb8', rr(620, 560, 270, 96, 16)); shape(c, '#3b82cf', rr(610, 660, 290, 42, 12)); for (const x of [634, 860]) shape(c, '#c9d3dc', rr(x, 702, 16, 110, 3));
  // posters
  shape(c, '#fff6e6', rr(660, 190, 190, 250, 4)); group(c, 755, 296, 0, () => { c.scale(.62, .62); stacheHalf(c, -1); stacheHalf(c, 1); }); text(c, 'KEEP', 755, 232, 34, '#e4412e', { ink: 0 }); text(c, 'CALM &', 755, 362, 28, INK, { ink: 0 }); text(c, 'COMB ON', 755, 400, 34, '#2c6fb8', { ink: 0 });
  // mirrors + counter
  for (const x of [1010, 1360]) { shape(c, '#b5452c', rr(x, 90, 290, 400, 34)); shape(c, '#bfe3e4', rr(x + 24, 114, 242, 352, 20)); c.save(); c.beginPath(); c.roundRect(x + 24, 114, 242, 352, 20); c.clip(); c.fillStyle = '#d6f0ef'; for (const q of [0, 74]) { c.beginPath(); c.moveTo(x + 60 + q, 480); c.lineTo(x + 190 + q, 100); c.lineTo(x + 226 + q, 100); c.lineTo(x + 96 + q, 480); c.closePath(); c.fill(); } c.restore(); shape(c, null, rr(x + 24, 114, 242, 352, 20)); for (let i = 0; i < 5; i++) shape(c, s.tod === 'dusk' ? '#ffe690' : '#fff6cf', ell(x + 33 + i * 56, 74, 15, 15), 5); }
  shape(c, '#8a4b32', rr(970, 610, 730, 190, 6)); for (const x of [1000, 1235, 1470]) { shape(c, '#a65f40', rr(x, 640, 205, 130, 6), 6); shape(c, '#f2b632', ell(x + 102, 666, 9, 9), 5); }
  shape(c, '#fff6e6', rr(950, 584, 770, 32, 8));
  for (const [x, w, h, col] of [[1006, 34, 74, '#e4572e'], [1050, 28, 92, '#58b7c4'], [1088, 38, 58, '#f2b632'], [1556, 30, 86, '#7b4fa0'], [1596, 38, 64, '#3f9b62'], [1644, 28, 96, '#e07a9a']]) { shape(c, col, rr(x, 582 - h, w, h, 6), 6); shape(c, '#fff6e6', rr(x + w * .24, 582 - h - 14, w * .52, 15, 3), 5); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(x + 7, 582 - h * .7, w - 14, h * .32); }
  shape(c, 'rgba(120,205,220,.9)', rr(1470, 502, 52, 80, 6), 6); for (const i of [0, 1, 2]) ln(c, '#fff', 6, [1482 + i * 14, 490], [1482 + i * 14, 560]); // comb jar
  // clock
  shape(c, '#22a6a1', ell(1800, 210, 88, 88)); shape(c, '#fffdf5', ell(1800, 210, 68, 68), 6); for (let i = 0; i < 12; i++) { const a = i * PI / 6; ln(c, INK, i % 3 ? 4 : 8, [1800 + cos(a) * 57, 210 + sin(a) * 57], [1800 + cos(a) * 50, 210 + sin(a) * 50]); }
  { const [h, m] = s.clock || [9, 0], a = (h % 12 + m / 60) * PI / 6 - PI / 2, b = m * PI / 30 - PI / 2; ln(c, INK, 10, [1800, 210], [1800 + cos(a) * 32, 210 + sin(a) * 32]); ln(c, '#e4412e', 7, [1800, 210], [1800 + cos(b) * 48, 210 + sin(b) * 48]); }
  // framed family portrait: Gus, his mustache, and a gap where the wife was
  shape(c, '#f2b632', rr(1960, 110, 190, 220, 6)); shape(c, '#bfe3e4', rr(1980, 130, 150, 180, 2), 6); c.save(); c.beginPath(); c.rect(1983, 133, 144, 174); c.clip(); shape(c, '#b23a3a', ell(2040, 320, 60, 56)); shape(c, '#eaa47c', ell(2040, 222, 36, 42), 6); group(c, 2040, 236, 0, () => { c.scale(.36, .36); stacheHalf(c, -1); stacheHalf(c, 1); }); c.fillStyle = '#fff6e6'; c.beginPath(); c.moveTo(2092, 130); for (let i = 0; i < 9; i++) c.lineTo(2092 + (i % 2 ? 9 : -5), 130 + i * 23); c.lineTo(2140, 320); c.lineTo(2140, 130); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 5; c.stroke(); c.restore();
  // trophy shelf
  shape(c, '#8a4b32', rr(1900, 500, 430, 28, 6)); for (const x of [1940, 2270]) shape(c, '#6b3a2a', poly([x, 528], [x + 28, 528], [x, 566]), 6);
  if (s.trophy) { const p = .5 + .5 * sin(s.t * 3); c.save(); c.translate(2115, 420); c.fillStyle = '#ffe08a'; for (let i = 0; i < 12; i++) { c.rotate(PI / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(-17, -120 - p * 22); c.lineTo(17, -120 - p * 22); c.closePath(); c.fill(); } c.restore(); trophy(c, 2115, 498, 1.02); }
  else { for (const x of [1990, 2230]) shape(c, '#b9a78c', rr(x - 24, 484, 48, 14, 3), 5); text(c, 'RESERVED', 2112, 474, 30, '#fff6e6', { ink: 9 }); }
  // plant and register
  shape(c, '#3f9b62', blob([2440, 640], [2380, 560], [2400, 470], [2440, 540], [2466, 420], [2500, 530], [2556, 470], [2560, 570], [2500, 650])); shape(c, '#e07a5f', poly([2404, 640], [2532, 640], [2512, 812], [2424, 812])); shape(c, '#c9603f', rr(2392, 624, 152, 34, 6));
  if (s.tod === 'dusk') { c.fillStyle = 'rgba(247,140,80,.13)'; c.fillRect(-600, -500, 4000, 2100); }
}
function group(c, x, y, r, fn) { c.save(); c.translate(x, y); c.rotate(r); fn(); c.restore(); }
export function chairBack(c, x, y) { shape(c, '#c9d3dc', rr(x - 24, y - 90, 48, 80, 4)); shape(c, '#c9d3dc', ell(x, y - 6, 104, 24)); shape(c, '#b23a3a', rr(x - 88, y - 400, 176, 290, 34)); shape(c, '#c9473f', rr(x - 54, y - 486, 108, 82, 24)); shape(c, '#c9d3dc', rr(x - 150, y - 150, 300, 30, 10)); }
export function chairFront(c, x, y) { for (const d of [-1, 1]) { shape(c, '#c9d3dc', rr(x + d * 176 - 14, y - 206, 28, 84, 8)); shape(c, '#b23a3a', rr(x + d * 176 - 34, y - 228, 68, 34, 14)); } shape(c, '#c9d3dc', rr(x - 118, y - 26, 236, 22, 8)); }
export function exterior(c, s) { // shopfront
  const dusk = s.tod === 'dusk'; c.fillStyle = SKY[s.tod][0]; c.fillRect(-200, -200, 2400, 1500);
  if (dusk) { c.fillStyle = '#ffd08a'; c.beginPath(); c.arc(420, 330, 120, 0, PI * 2); c.fill(); } else { c.fillStyle = '#fff2a8'; c.beginPath(); c.arc(260, 170, 84, 0, PI * 2); c.fill(); }
  c.fillStyle = dusk ? '#ffc79a' : '#fff'; for (const [x, y, k] of [[500, 160, 1], [1500, 110, 1.2], [60, 330, .8]]) { const X = ((x + s.t * 14 * k) % 2300) - 100; c.beginPath(); c.ellipse(X, y, 84 * k, 26 * k, 0, 0, PI * 2); c.ellipse(X - 34 * k, y - 20 * k, 36 * k, 32 * k, 0, 0, PI * 2); c.ellipse(X + 22 * k, y - 28 * k, 46 * k, 40 * k, 0, 0, PI * 2); c.fill(); }
  for (const [x, y, w, col, col2] of [[-120, 330, 420, '#cf8b77', '#b26a5e'], [1620, 280, 460, '#8fb8c9', '#6d9aae']]) { shape(c, dusk ? col2 : col, c => c.rect(x, y, w, 700)); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) shape(c, dusk ? '#ffe08a' : '#dff3f5', rr(x + 50 + i * 120, y + 60 + j * 160, 70, 96, 4), 6); }
  shape(c, dusk ? '#c98b52' : '#eebd6d', c => c.rect(300, 130, 1320, 800)); c.fillStyle = dusk ? '#b97a45' : '#e2aa57'; for (let r = 0; r < 9; r++) for (let i = 0; i < 9; i++) if ((r * 7 + i * 5) % 4 === 0) c.fillRect(330 + i * 142 + (r % 2) * 60, 160 + r * 80, 76, 26);
  shape(c, '#2f857e', rr(270, 100, 1380, 44, 6));
  shape(c, '#22a6a1', rr(400, 190, 1120, 210, 24)); shape(c, null, rr(420, 208, 1080, 174, 16), 5); text(c, "GUS'S BARBERSHOP", 960, 268, 98, '#fff6e6', { ink: 20, drop: 7 }); text(c, 'HOME OF THE MUSTACHE', 960, 348, 40, '#f6d46b', { ink: 11 });
  // window with awning
  shape(c, dusk ? '#ffdf8e' : '#d6f0ef', rr(400, 470, 660, 340, 6)); c.fillStyle = dusk ? '#fff0bd' : '#eefaf9'; for (const q of [0, 120]) { c.beginPath(); c.moveTo(500 + q, 806); c.lineTo(660 + q, 474); c.lineTo(720 + q, 474); c.lineTo(560 + q, 806); c.fill(); }
  group(c, 730, 650, 0, () => { c.scale(1.9, 1.9); stacheHalf(c, -1); stacheHalf(c, 1); });
  shape(c, '#d9603b', rr(1150, 470, 250, 410, 6)); shape(c, dusk ? '#ffdf8e' : '#d6f0ef', rr(1186, 506, 178, 220, 6)); text(c, 'OPEN', 1275, 600, 48, '#e4412e', { ink: 11 }); shape(c, '#f2b632', ell(1372, 770, 11, 11), 5);
  for (let i = 0; i < 9; i++) shape(c, i % 2 ? '#fff6e6' : '#e4412e', c => { const x = 370 + i * 120; c.moveTo(x + 18, 424); c.lineTo(x + 114, 424); c.lineTo(x + 120, 500); c.quadraticCurveTo(x + 60, 536, x, 500); c.closePath(); });
  pole(c, 1500, 520, 260, s.t, 56);
  shape(c, '#cfc3b4', c => c.rect(-200, 880, 2400, 90)); c.fillStyle = dusk ? '#5b4a6a' : '#7d7f8f'; c.fillRect(-200, 970, 2400, 300); ln(c, INK, 7, [-200, 970], [2200, 970]); for (let i = -1; i < 9; i++) { c.fillStyle = '#f6d46b'; c.fillRect(i * 260 + 40, 1036, 130, 16); }
}
