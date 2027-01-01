// The inhabitants: pale, long fingers, enormous black eyes that never close, tiny mouths. Feet at (0,0).
import { INK, shape, ell, poly, rr, blob, line, group, union, clamp, lerp } from './toon.mjs'; import { glow, hash } from './cast.mjs';
const { sin, cos, PI, max, min, abs } = Math;
export const ROBES = ['#5a6f8f', '#6b5a86', '#4f7a72', '#7a5a6a', '#55648a', '#6f6a58', '#46708a'];
export const SKIN = '#dcdbe8';
const openH = p => ({ A: 0, B: .3, C: .6, D: 1, E: .7, F: .4, G: .3, H: .6, X: 0 }[p.mouth || 'X'] * (.6 + .6 * (p.loud || .7)));
export function bigEye(c, x, y, rx, ry, rot, p, lw = 6) { shape(c, '#0c0714', ell(x, y, rx, ry, rot), lw); const lx = p.lx || 0, ly = p.ly || 0; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x - rx * .22 + lx * rx * .35, y - ry * .42 + ly * ry * .25, rx * .22, ry * .17, -.5, 0, 7); c.fill(); c.fillStyle = 'rgba(150,130,255,.55)'; c.beginPath(); c.arc(x + rx * .28 + lx * rx * .3, y + ry * .45 + ly * ry * .2, rx * .13, 0, 7); c.fill(); }
export function head(c, p) { // centred on the middle of the skull
  const k = (p.turn || 0) * 22, h = openH(p), S = p.skin || SKIN, shade = '#b9b6d0';
  if (p.kind === 'elder') for (const d of [-1, 1]) line(c, INK, 7, c => { c.moveTo(d * 92, 20); c.quadraticCurveTo(d * 128, 90, d * 112, 170); });
  shape(c, S, c => { c.moveTo(0, -150); c.bezierCurveTo(108, -152, 150, -70, 132, 4); c.bezierCurveTo(120, 60, 60, 108, 30, 128); c.quadraticCurveTo(0, 144, -30, 128); c.bezierCurveTo(-60, 108, -120, 60, -132, 4); c.bezierCurveTo(-150, -70, -108, -152, 0, -150); c.closePath(); });
  line(c, shade, 5, c => { c.moveTo(-10 + k * .5, -138); c.quadraticCurveTo(k, -104, -2 + k * .5, -76); });
  if (p.kind === 'elder') { for (let i = 0; i < 3; i++) line(c, shade, 5, c => { c.moveTo(-52 + i * 8 + k, -112 + i * 18); c.quadraticCurveTo(k, -124 + i * 18, 52 - i * 8 + k, -112 + i * 18); }); for (const d of [-1, 1]) line(c, shade, 5, c => { c.moveTo(d * 98 + k, 30); c.quadraticCurveTo(d * 82 + k, 66, d * 46 + k, 90); }); }
  if (p.kind === 'young') for (const [x, y] of [[-34, -118], [0, -128], [34, -118]]) { c.fillStyle = '#7fd8d0'; c.beginPath(); c.arc(x + k * .6, y, 8, 0, 7); c.fill(); }
  for (const d of [-1, 1]) bigEye(c, d * 58 + k, -8, p.kind === 'young' ? 46 : 42, p.kind === 'young' ? 60 : 56, d * -.5, p, 7);
  for (const d of [-1, 1]) { c.fillStyle = INK; c.beginPath(); c.arc(d * 7 + k * 1.15, 66, 3, 0, 7); c.fill(); }
  if (h > .05) shape(c, '#3a1436', ell(k * 1.2, 98, 13 + h * 5, 4 + h * 16), 5); else line(c, INK, 6, c => { c.moveTo(-14 + k * 1.2, 98 - (p.smile || 0) * 8); c.quadraticCurveTo(k * 1.2, 98 + (p.smile || 0) * 10, 14 + k * 1.2, 98 - (p.smile || 0) * 8); });
}
const longHand = (c, x, y, side, col, up = 0) => { for (const [a, l] of [[-.55, 58], [-.18, 74], [.18, 72], [.55, 54]]) { const A = (up ? -PI / 2 : PI / 2) + a * side * .7; union(c, col, [[9, c => { c.moveTo(x, y); c.quadraticCurveTo(x + cos(A) * l * .5, y + sin(A) * l * .5, x + cos(A - side * .16) * l, y + sin(A - side * .16) * l); }]]); } shape(c, col, ell(x, y, 17, 20), 5); };
export function alien(c, p) {
  const t = p.t, young = p.kind === 'young', i = p.i || 0, robe = p.robe || ROBES[i % 7], S = p.skin || SKIN;
  c.save(); c.globalAlpha *= p.a ?? 1; c.translate(p.x, p.y); c.scale(p.s, p.s); if (young) c.scale(.9, .86);
  c.fillStyle = 'rgba(6,6,20,.38)'; c.beginPath(); c.ellipse(0, 4, 130, 20, 0, 0, 7); c.fill();
  for (const d of [-1, 1]) { union(c, S, [[22, c => { c.moveTo(d * 30, -120); c.lineTo(d * 36, -8); }]]); shape(c, S, ell(d * 44, -4, 30, 11), 5); }
  shape(c, robe, blob([0, -460], [58, -446], [78, -380], [92, -250], [110, -90], [0, -70], [-110, -90], [-92, -250], [-78, -380], [-58, -446]));
  line(c, 'rgba(0,0,0,.22)', 10, c => { c.moveTo(0, -420); c.quadraticCurveTo(8, -260, -6, -90); });
  if (p.kind === 'elder') { shape(c, '#c9b46a', blob([-70, -436], [0, -396], [70, -436], [48, -456], [0, -428], [-48, -456]), 6); line(c, INK, 22, c => { c.moveTo(174, 4); c.quadraticCurveTo(168, -300, 186, -560); }); line(c, '#8a6a4a', 11, c => { c.moveTo(174, 4); c.quadraticCurveTo(168, -300, 186, -560); }); glow(c, 188, -580, 90, '150,255,220', .8); shape(c, '#a8ffe4', ell(188, -578, 24, 28), 6); }
  shape(c, S, rr(-17, -520, 34, 78, 10), 6);
  for (const d of [-1, 1]) { const q = d < 0 ? 'L' : 'R', held = p.kind === 'elder' && d > 0, hx = held ? 176 : p['h' + q + 'x'] ?? d * (112 + sin(t * .7 + i) * 3), hy = held ? -320 : p['h' + q + 'y'] ?? -158, up = hy < -430; union(c, robe, [[34, c => { c.moveTo(d * 62, -420); c.quadraticCurveTo(d * 120, (hy - 420) / 2 + 20, lerp(d * 62, hx, .74), lerp(-420, hy, .74)); }]]); union(c, S, [[14, c => { c.moveTo(lerp(d * 62, hx, .72), lerp(-420, hy, .72)); c.lineTo(hx, hy); }]]); longHand(c, hx, hy, d, S, up); }
  group(c, 0, -628, p.tilt || 0, 1, 1, () => head(c, p));
  c.restore();
}
