import {TAU, hash, lerp, mix, noise, rgb, rng} from './math';
import {Ctx, grimeTex} from './stage';

export const INK = '#0a0b10';
/** wobbling hand-inked line */
export const ink = (c: Ctx, x1: number, y1: number, x2: number, y2: number, w: number, seed: number, col = INK) => {
  const d = Math.hypot(x2 - x1, y2 - y1), n = Math.max(2, Math.ceil(d / 26)), nx = -(y2 - y1) / (d || 1), ny = (x2 - x1) / (d || 1);
  c.strokeStyle = col; c.lineWidth = w; c.beginPath();
  for (let i = 0; i <= n; i++) { const k = i / n, o = noise(i * 0.9, seed) * Math.min(1.8, w * 0.7); const x = lerp(x1, x2, k) + nx * o, y = lerp(y1, y2, k) + ny * o; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
};
export const box = (c: Ctx, x: number, y: number, w: number, h: number, fill: string | null, lw: number, seed: number) => {
  if (fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
  if (lw) { ink(c, x - 2, y, x + w + 2, y, lw, seed); ink(c, x + w, y - 2, x + w, y + h + 2, lw, seed + 1); ink(c, x + w + 2, y + h, x - 2, y + h, lw, seed + 2); ink(c, x, y + h + 2, x, y - 2, lw, seed + 3); }
};
export const grime = (c: Ctx, x: number, y: number, w: number, h: number, a: number, seed: number, size = 700) => {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = a; const t = grimeTex(seed % 4);
  for (let i = x - hash(seed, 1) * size; i < x + w; i += size) for (let j = y - hash(seed, 2) * size; j < y + h; j += size) c.drawImage(t, i, j, size, size);
  c.globalAlpha = a * 0.7; for (let i = x; i < x + w; i += size * 0.3) for (let j = y; j < y + h; j += size * 0.3) c.drawImage(t, i, j, size * 0.3, size * 0.3); c.restore();
};
export const vgrad = (c: Ctx, x: number, y: number, w: number, h: number, stops: [number, string][], atop = true) => {
  c.save(); if (atop) c.globalCompositeOperation = 'source-atop'; const g = c.createLinearGradient(0, y, 0, y + h); stops.forEach((s) => g.addColorStop(...s)); c.fillStyle = g; c.fillRect(x, y, w, h); c.restore();
};
export const hatch = (c: Ctx, x: number, y: number, w: number, h: number, n: number, a: number, seed: number) => {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); const r = rng(seed); for (let i = 0; i < n; i++) { const px = x + r(w), py = y + r(h), l = r(14, 50); ink(c, px, py, px - l * 0.55, py + l, r(0.6, 1.3), i, `rgba(6,7,12,${a})`); } c.restore();
};
export const crack = (c: Ctx, x: number, y: number, len: number, ang: number, seed: number, w = 2, col = 'rgba(5,6,10,.85)') => {
  const r = rng(seed); c.strokeStyle = col; let a = ang; const n = Math.ceil(len / 16);
  for (let i = 0; i < n; i++) { const nx = x + Math.cos(a) * 16, ny = y + Math.sin(a) * 16; c.lineWidth = w * (1 - i / n) + 0.4; c.beginPath(); c.moveTo(x, y); c.lineTo(nx, ny); c.stroke(); x = nx; y = ny; a = ang + r(-0.8, 0.8); if (r() < 0.16 && len > 60) crack(c, x, y, len * 0.4, a + r(-1.1, 1.1), seed + i + 7, w * 0.6, col); }
};
export const bricks = (c: Ctx, x: number, y: number, w: number, h: number, col: number[], seed: number, bw = 34, bh = 14) => {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = rgb(mix(col, [12, 13, 18], 0.6)); c.fillRect(x, y, w, h); let row = 0;
  for (let j = y; j < y + h; j += bh, row++) for (let i = x - (row % 2 ? bw / 2 : 0), q = 0; i < x + w; i += bw, q++) { const v = hash(q + row * 997, seed); if (v < 0.02) continue; c.fillStyle = rgb(mix(col, v > 0.5 ? [150, 152, 158] : [20, 22, 28], Math.abs(v - 0.5) * 0.55)); c.fillRect(i + 1, j + 1, bw - 2.4, bh - 2.4); c.fillStyle = 'rgba(200,210,220,.07)'; c.fillRect(i + 1, j + 1, bw - 2.4, 1.6); }
  c.restore();
};
/** weatherboards, or floorboards when tall */
export const boards = (c: Ctx, x: number, y: number, w: number, h: number, col: number[], seed: number, bh = 24) => {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); let k = 0;
  for (let j = y; j < y + h; j += bh, k++) { const v = hash(k, seed); c.fillStyle = rgb(mix(col, v > 0.5 ? [165, 170, 176] : [24, 26, 32], Math.abs(v - 0.5) * 0.4)); c.fillRect(x, j, w, bh); const g = c.createLinearGradient(0, j, 0, j + bh); g.addColorStop(0, 'rgba(220,228,236,.10)'); g.addColorStop(0.7, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,4,.5)'); c.fillStyle = g; c.fillRect(x, j, w, bh); ink(c, x, j + bh, x + w, j + bh, 1.8, k + seed);
    for (let i = 0; i < w / 90; i++) { const px = x + hash(i + k * 41, seed + 3) * w, l = 20 + hash(i, k) * 70; ink(c, px, j + bh * hash(i, k + 5), px + l, j + bh * hash(i, k + 5) + 1, 0.8, i, 'rgba(8,9,14,.42)'); } const jx = x + hash(k, seed + 8) * w; ink(c, jx, j, jx, j + bh, 1.4, k); }
  c.restore();
};
export type Win = {x: number; y: number; w: number; h: number};
/** window with the panes punched out, so light and silhouettes can live behind it */
export const windowHole = (c: Ctx, q: Win, cols: number, rows: number, seed: number, frame = [92, 94, 100], boarded = 0) => {
  const {x, y, w, h} = q, r = rng(seed); box(c, x - 15, y - 17, w + 30, h + 30, rgb(frame), 3, seed); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x - 15, y + h, w + 30, 6); box(c, x - 22, y + h + 10, w + 44, 12, rgb(mix(frame, [180, 184, 190], 0.2)), 2.5, seed + 4); box(c, x - 20, y - 28, w + 40, 13, rgb(mix(frame, [180, 184, 190], 0.12)), 2.5, seed + 5);
  for (let i = 0; i < 6; i++) crack(c, x - 12 + r(w + 24), y - 14, 24, 1.57, seed + i, 1);
  c.save(); c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; c.fillRect(x, y, w, h); c.restore();
  c.fillStyle = 'rgba(130,150,170,.07)'; c.beginPath(); c.moveTo(x + w * 0.1, y); c.lineTo(x + w * 0.45, y); c.lineTo(x + w * 0.1, y + h); c.lineTo(x, y + h); c.fill();
  for (let i = 1; i < cols; i++) box(c, x + (w * i) / cols - 3.5, y, 7, h, rgb(frame), 1.6, seed + i); for (let i = 1; i < rows; i++) box(c, x, y + (h * i) / rows - 3.5, w, 7, rgb(frame), 1.6, seed + i + 9); box(c, x, y, w, h, null, 3, seed + 20);
  if (cols > 1) crack(c, x + w * 0.75, y + h * 0.12, h * 0.3, 2.1, seed + 3, 1.6, 'rgba(210,220,230,.55)');
  for (let i = 0; i < boarded; i++) { c.save(); c.translate(x + w / 2, y + h * (0.22 + i * 0.29)); c.rotate(r(-0.2, 0.2)); boards(c, -w * 0.68, -13, w * 1.36, 26, [84, 82, 84], seed + i, 26); box(c, -w * 0.68, -13, w * 1.36, 26, null, 2.6, seed + i); for (const s of [-1, 1]) { c.beginPath(); c.arc(s * w * 0.6, 0, 2.5, 0, 7); c.fillStyle = INK; c.fill(); } c.restore(); }
};
/** recursive bare tree */
export const tree = (c: Ctx, x: number, y: number, len: number, w: number, seed: number, col = '#15171d', hi = 'rgba(130,142,156,.22)') => {
  const r = rng(seed); const go = (x: number, y: number, a: number, l: number, w: number, d: number) => {
    let px = x, py = y, an = a; const n = 5; for (let i = 0; i < n; i++) { an += r(-0.17, 0.17); const nx = px + (Math.cos(an) * l) / n, ny = py + (Math.sin(an) * l) / n, lw = w * (1 - (i / n) * 0.35); c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(px, py); c.lineTo(nx, ny); c.stroke(); if (lw > 5) { c.strokeStyle = hi; c.lineWidth = lw * 0.13; for (let q = -1; q < 3; q++) { c.beginPath(); c.moveTo(px + lw * 0.14 * q, py); c.lineTo(nx + lw * 0.14 * q + r(-2, 2), ny); c.stroke(); } } px = nx; py = ny; if (d > 0 && i > 1 && r() < 0.6) go(px, py, an + (r() < 0.5 ? -1 : 1) * r(0.5, 1.2), l * r(0.4, 0.66), lw * 0.5, d - 1); }
    if (d > 0) { go(px, py, an - r(0.2, 0.55), l * r(0.62, 0.82), w * 0.62, d - 1); go(px, py, an + r(0.2, 0.6), l * r(0.55, 0.78), w * 0.55, d - 1); }
  }; c.lineCap = 'round'; go(x, y, -Math.PI / 2, len, w, 5);
  for (let i = 0; i < 5; i++) { c.strokeStyle = col; c.lineWidth = w * 0.4; c.beginPath(); c.moveTo(x, y - w); c.quadraticCurveTo(x + (i - 2) * w * 0.4, y, x + (i - 2) * w * 0.9, y + w * 0.15); c.stroke(); }
};
/** wet cobbles from y0 (far kerb) toward the lens */
export const cobbles = (c: Ctx, x0: number, x1: number, y0: number, y1: number, seed: number) => {
  c.fillStyle = '#23262d'; c.fillRect(x0, y0, x1 - x0, y1 - y0); let y = y0, row = 0;
  while (y < y1) { const k = (y - y0) / 800, h = 9 + k * 44, w = h * 2.5; let x = x0 - hash(row, seed) * w; let q = 0; while (x < x1) { const v = hash(q + row * 1009, seed), ww = w * (0.75 + v * 0.5), b = 66 + v * 42; c.fillStyle = rgb([b, b + 3, b + 9]); c.beginPath(); c.roundRect(x + 1.5, y + 1.5, ww - 3, h - 3, h * 0.34); c.fill(); c.strokeStyle = 'rgba(210,220,232,.24)'; c.lineWidth = 0.9 + k; c.beginPath(); c.moveTo(x + h * 0.4, y + 3.2 + k * 2); c.lineTo(x + ww * (0.5 + v * 0.3), y + 3.2 + k * 2); c.stroke(); c.strokeStyle = 'rgba(4,5,9,.7)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x + h * 0.4, y + h - 2); c.lineTo(x + ww - h * 0.3, y + h - 2); c.stroke(); x += ww; q++; } y += h; row++; }
  const r = rng(seed + 2); for (let i = 0; i < (x1 - x0) / 330; i++) { const px = x0 + r(x1 - x0), py = y0 + 70 + r(420), pw = r(70, 190) * (0.7 + (py - y0) / 600), ph = pw * 0.17; c.beginPath(); for (let j = 0; j <= 26; j++) { const a = (j / 26) * TAU, o = 1 + noise(j % 26 * 0.7, i + 50) * 0.24; j ? c.lineTo(px + Math.cos(a) * pw * o, py + Math.sin(a) * ph * o) : c.moveTo(px + pw * o, py); } const g = c.createLinearGradient(0, py - ph, 0, py + ph); g.addColorStop(0, '#5a6472'); g.addColorStop(1, '#1b1f27'); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(200,214,228,.32)'; c.lineWidth = 1.4; c.stroke(); }
  for (let i = 0; i < (x1 - x0) / 60; i++) { const px = x0 + r(x1 - x0), py = y0 + r(y1 - y0), s = 3 + ((py - y0) / 800) * 9; c.save(); c.translate(px, py); c.rotate(r(6)); c.fillStyle = r() < 0.12 ? '#5b2228' : '#33322f'; c.beginPath(); c.ellipse(0, 0, s * 1.7, s * 0.7, 0, 0, 7); c.fill(); c.restore(); }
  grime(c, x0, y0, x1 - x0, y1 - y0, 0.55, seed);
};
export const pavement = (c: Ctx, x0: number, x1: number, y: number, h: number, seed: number) => {
  c.fillStyle = '#6b6f77'; c.fillRect(x0, y, x1 - x0, h); let k = 0; for (let x = x0; x < x1; x += 104, k++) { ink(c, x, y, x - 14, y + h - 12, 2, k); if (hash(k, seed) > 0.6) crack(c, x + 50, y + 4, 50, 1.2, k + seed, 1.4); } ink(c, x0, y, x1, y, 2.4, seed); box(c, x0, y + h - 12, x1 - x0, 12, '#898e96', 2.4, seed); ink(c, x0, y + h, x1, y + h, 4, seed + 4); grime(c, x0, y, x1 - x0, h, 0.6, seed);
};
export const lampPost = (c: Ctx, x: number, y: number) => {
  const col = '#2c3037'; box(c, x - 15, y - 26, 30, 26, col, 2.5, 1); box(c, x - 10, y - 74, 20, 50, col, 2.5, 2); box(c, x - 4.5, y - 560, 9, 490, col, 2.2, 3); box(c, x - 10, y - 200, 20, 9, col, 2, 4); box(c, x - 9, y - 500, 18, 8, col, 2, 5); c.fillStyle = 'rgba(190,202,214,.35)'; c.fillRect(x - 3, y - 555, 1.8, 480);
  ink(c, x - 28, y - 540, x + 28, y - 540, 4, 6); c.fillStyle = col; c.beginPath(); c.moveTo(x - 30, y - 632); c.lineTo(x, y - 668); c.lineTo(x + 30, y - 632); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); c.fillStyle = '#d9d7c4'; c.beginPath(); c.moveTo(x - 24, y - 630); c.lineTo(x + 24, y - 630); c.lineTo(x + 15, y - 566); c.lineTo(x - 15, y - 566); c.closePath(); c.fill(); c.stroke(); ink(c, x, y - 630, x, y - 566, 2.2, 7); box(c, x - 16, y - 567, 32, 8, col, 2.4, 8);
};
export const skyLayer = (c: Ctx, x: number, y: number, w: number, h: number, seed: number) => {
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#2b313d'); g.addColorStop(0.6, '#59636f'); g.addColorStop(1, '#828b94'); c.fillStyle = g; c.fillRect(x, y, w, h); grime(c, x, y, w, h * 0.95, 0.8, seed, 1500); grime(c, x, y, w, h * 0.7, 0.35, seed + 1, 900);
};
export const skyline = (c: Ctx, x0: number, x1: number, y: number, seed: number, col: string, tall = 1) => {
  const r = rng(seed); let x = x0; c.fillStyle = col; while (x < x1) { const w = r(110, 240), h = r(300, 620) * tall; c.fillRect(x, y - h, w + 1, h + 40); if (r() < 0.65) { c.beginPath(); c.moveTo(x - 10, y - h); c.lineTo(x + w * r(0.35, 0.65), y - h - r(60, 150)); c.lineTo(x + w + 10, y - h); c.fill(); } const cx = x + r(w * 0.7); c.fillRect(cx, y - h - r(70, 130), 20, 140); if (r() < 0.3) { c.lineWidth = 2; c.strokeStyle = col; c.beginPath(); c.moveTo(cx + 40, y - h); c.lineTo(cx + 40, y - h - 170); c.moveTo(cx + 18, y - h - 140); c.lineTo(cx + 62, y - h - 140); c.stroke(); } x += w; }
};
/** terraced facade; returns its glowing-window slots */
export const facade = (c: Ctx, x: number, w: number, h: number, base: number, seed: number): Win[] => {
  const r = rng(seed), wins: Win[] = [], kind = seed % 3, col = [[96, 92, 96], [84, 90, 98], [104, 104, 106]][kind], top = base - h;
  kind === 1 ? boards(c, x, top, w, h, col, seed, 20) : bricks(c, x, top, w, h, col, seed); 
  if (kind === 2) { c.save(); c.globalAlpha = 0.85; c.fillStyle = rgb(col); c.beginPath(); c.moveTo(x, top); for (let i = 0; i <= 14; i++) c.lineTo(x + (w * i) / 14, base - h * (0.2 + 0.32 * hash(i, seed))); c.lineTo(x + w, top); c.fill(); c.restore(); }
  box(c, x - 6, top - 22, w + 12, 24, rgb(mix(col, [170, 174, 180], 0.2)), 3, seed); for (let i = 0; i < w / 26; i++) box(c, x + 4 + i * 26, top + 2, 10, 12, rgb(col), 1.4, i); box(c, x, top, w, h, null, 3.4, seed + 2);
  const n = Math.max(2, Math.round(w / 200)), floors = Math.floor((h - 60) / 260);
  for (let f = 0; f < floors; f++) for (let i = 0; i < n; i++) { const ww = 92, q = {x: x + (w * (i + 0.5)) / n - ww / 2, y: base - 330 - f * 262, w: ww, h: 158}; if (f === 0 && i === seed % n) { const d = {x: q.x - 6, y: base - 300, w: 104, h: 292}; box(c, d.x - 14, d.y - 16, d.w + 28, d.h + 16, '#5a5d64', 3, seed); boards(c, d.x, d.y, d.w, d.h, [58, 56, 62], seed, 73); box(c, d.x, d.y, d.w, d.h, null, 3, seed + 1); box(c, d.x + 14, d.y + 18, 32, 90, null, 2, 1); box(c, d.x + 58, d.y + 18, 32, 90, null, 2, 2); c.fillStyle = '#9a9a92'; c.beginPath(); c.arc(d.x + 90, d.y + 160, 4, 0, 7); c.fill(); box(c, d.x - 22, base - 10, d.w + 44, 12, '#7b7f86', 2.4, 3); continue; } windowHole(c, q, 2, 3, seed + f * 7 + i, [98, 100, 106], r() < 0.28 ? 3 : 0); wins.push(q); }
  for (let i = 0; i < 5; i++) crack(c, x + r(w), top + r(h * 0.7), r(70, 190), r(0.9, 2.2), seed + i * 5, 2.2); ink(c, x + w - 12, top, x + w - 12, base, 6, seed, '#30333a');
  hatch(c, x, top, w, h, w / 5, 0.38, seed); grime(c, x, top - 30, w, h + 30, 0.85, seed); vgrad(c, x, top, w, h, [[0, 'rgba(6,8,14,.35)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(4,5,9,.55)']]); return wins;
};
/** The house. Origin: front centre at ground. Holes for the watching window and the door */
export const HOUSE = {win: {x: -330, y: -460, w: 240, h: 290}, door: {x: 120, y: -370, w: 150, h: 330}};
export const house = (c: Ctx): Win[] => {
  const col = [98, 101, 108], ups = [{x: -300, y: -830, w: 130, h: 180}, {x: 160, y: -830, w: 130, h: 180}], H = HOUSE;
  box(c, 250, -1390, 74, 300, '#5d5a5e', 3, 2); bricks(c, 250, -1390, 74, 300, [92, 84, 86], 3); box(c, 240, -1402, 94, 18, '#6f7076', 3, 4);
  c.save(); c.beginPath(); c.moveTo(-450, -930); c.lineTo(-20, -1330); c.lineTo(450, -930); c.closePath(); c.clip(); boards(c, -460, -1340, 920, 420, col, 7); c.restore();
  boards(c, -430, -930, 860, 930, col, 5); box(c, -430, -930, 860, 930, null, 4, 5);
  for (const s of [-1, 1]) { c.save(); c.strokeStyle = INK; c.lineWidth = 42; c.beginPath(); c.moveTo(-20, -1340); c.lineTo(s * 490, -900); c.stroke(); c.strokeStyle = '#3b3e46'; c.lineWidth = 34; c.stroke(); for (let i = 0; i < 22; i++) { const k = i / 22, x = lerp(-20, s * 490, k), y = lerp(-1340, -900, k); ink(c, x - 9, y - 14, x + 6 + s * 6, y + 17, 1.8, i); } c.restore(); }
  c.beginPath(); c.arc(-15, -1090, 56, 0, TAU); c.fillStyle = '#7a7e86'; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); c.beginPath(); c.arc(-15, -1090, 42, 0, TAU); c.fillStyle = '#07080c'; c.fill(); c.stroke(); ink(c, -57, -1090, 27, -1090, 5, 3, '#7a7e86'); ink(c, -15, -1132, -15, -1048, 5, 4, '#7a7e86');
  ups.forEach((q, i) => { windowHole(c, q, 2, 3, 30 + i, [96, 98, 104], i ? 0 : 3); for (const s of [-1, 1]) { c.save(); c.translate(s < 0 ? q.x - 18 : q.x + q.w + 18, q.y - 10); c.rotate(i && s > 0 ? 0.16 : 0); boards(c, s < 0 ? -54 : 0, 0, 54, 200, [70, 74, 84], i, 12); box(c, s < 0 ? -54 : 0, 0, 54, 200, null, 3, i); c.restore(); } });
  windowHole(c, H.win, 3, 3, 50, [106, 108, 114]);
  // missing boards
  for (const [x, y, w] of [[-60, -560, 120], [330, -640, 90], [-420, -640, 80], [20, -780, 100]]) { c.fillStyle = '#08090d'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y + 5); c.lineTo(x + w - 14, y + 24); c.lineTo(x + 9, y + 22); c.fill(); ink(c, x, y + 11, x + w - 30, y + 14, 2, 4, 'rgba(120,124,132,.5)'); }
  // porch
  box(c, H.door.x - 20, H.door.y - 22, H.door.w + 40, H.door.h + 22, '#7a7d85', 3, 60); c.save(); c.globalCompositeOperation = 'destination-out'; c.fillRect(H.door.x, H.door.y, H.door.w, H.door.h); c.restore(); box(c, H.door.x, H.door.y, H.door.w, H.door.h, null, 3.4, 61);
  c.fillStyle = '#34373f'; c.beginPath(); c.moveTo(20, -480); c.lineTo(380, -480); c.lineTo(420, -424); c.lineTo(-20, -424); c.closePath(); c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); for (let i = 0; i < 16; i++) ink(c, 26 + i * 23, -480, -12 + i * 27, -426, 1.8, i); box(c, -20, -426, 440, 14, '#6a6d75', 3, 63);
  for (const x of [28, 372]) { box(c, x - 9, -414, 18, 376, '#7f838b', 3, x); box(c, x - 14, -60, 28, 20, '#7f838b', 2.4, x + 1); } boards(c, 75, -40, 345, 40, [86, 86, 90], 9, 20); box(c, 75, -40, 345, 40, null, 3.4, 66); boards(c, 40, -20, 36, 20, [86, 86, 90], 9, 20); box(c, 40, -20, 36, 20, null, 3, 67);
  const r = rng(77); for (let v = 0; v < 9; v++) { let x = -425 + r(150), y = -5, a = -1.5; for (let i = 0; i < 34; i++) { const nx = x + Math.cos(a) * 15, ny = y + Math.sin(a) * 15; ink(c, x, y, nx, ny, 3.4 * (1 - i / 40), i, '#14161b'); if (i % 2) { c.beginPath(); c.ellipse(nx + r(-7, 7), ny, 5, 3, r(3), 0, 7); c.fillStyle = '#23272b'; c.fill(); } x = nx; y = ny; a = -1.57 + r(-0.7, 0.75); } }
  for (let i = 0; i < 9; i++) crack(c, r(-400, 400), r(-900, -200), r(90, 240), r(1, 2.1), i + 90, 2.6); hatch(c, -430, -930, 860, 930, 260, 0.36, 8); grime(c, -520, -1420, 1040, 1420, 0.95, 2); vgrad(c, -520, -1420, 1040, 1420, [[0, 'rgba(5,7,12,.3)'], [0.4, 'rgba(0,0,0,0)'], [0.85, 'rgba(0,0,0,.05)'], [1, 'rgba(3,4,8,.6)']]);
  return ups;
};
export const fence = (c: Ctx, x0: number, x1: number, y: number, h: number, col: string, gap = 34) => { let i = 0; for (let x = x0; x < x1; x += gap, i++) { if (hash(i, 6) < 0.07) continue; const l = hash(i, 7) < 0.1 ? 0.16 : noise(i, 5) * 0.02; ink(c, x, y, x + l * h, y - h, 6, i, col); c.fillStyle = col; c.beginPath(); c.moveTo(x + l * h - 8, y - h); c.lineTo(x + l * h, y - h - 24); c.lineTo(x + l * h + 8, y - h); c.fill(); } ink(c, x0, y - h * 0.86, x1, y - h * 0.86, 6, 1, col); ink(c, x0, y - h * 0.16, x1, y - h * 0.16, 6, 2, col); };
