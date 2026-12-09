// Rival Brawl: pixel-art battle video (original fighters, pixelfx effects). node render.mjs [seconds]
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const PFX = "/home/user/patch-gg/pixelfx/src";
const { createFrame, clearFrame, createFx, composite, hex, PAL } = await import(`${PFX}/core/index.js`);
const require = createRequire("/home/user/blank-app/.claude/skills/directing-stickman-videos/package.json");
const { createCanvas, GlobalFonts, ImageData } = require("@napi-rs/canvas");
const HERE = path.dirname(fileURLToPath(import.meta.url));
GlobalFonts.registerFromPath(path.join(HERE, "../low-fade/fonts/PressStart2P-Regular.ttf"), "Pixel");
const W = 180, H = 320, S = 6, FPS = 30, GY = 236;
const SECONDS = Number(process.argv[2] || 20);
const words = JSON.parse(fs.readFileSync(path.join(HERE, "words.json"))).words;
const w = (i) => words[i].start;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const by = (x, y) => BAYER[((y & 3) << 2) | (x & 3)] / 16;
const mix = (a, b, t) => { const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t, bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t; return ((255 << 24) | (bl << 16) | (g << 8) | r) >>> 0; };
const lerp = (a, b, k) => a + (b - a) * Math.min(1, Math.max(0, k));
const ease = (k) => 1 - (1 - Math.min(1, Math.max(0, k))) ** 3;

// ---------- arena: a castle over lava ----------
const PL = 16, PR = 164; // platform edges; lava beyond
function arena(sunset) { // open field at dusk: sky, mountains, ruined arches, grass
  const bg = new Uint32Array(W * H);
  const sky = sunset ? ["#2a1030", "#6a2040", "#c8483a", "#ff8a3a", "#ffc86a"] : ["#0e1030", "#22285a", "#4a3a7a", "#8a4a7a", "#d8786a"];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = Math.min(4, Math.floor((y / 200) * 5 + by(x, y)));
    let c = hex(sky[k]);
    const m1 = 150 + Math.sin(x * 0.045) * 18 + Math.sin(x * 0.13) * 6, m2 = 180 + Math.sin(x * 0.07 + 2) * 12;
    if (y > m1) c = hex(sunset ? "#4a2440" : "#2a2448");
    if (y > m2) c = hex(sunset ? "#3a1a30" : "#1e1a36");
    // ruined arches
    for (const ax of [28, 128]) { const dx = x - ax; if (Math.abs(dx) < 22 && y > 150 && y < GY) { const inner = Math.abs(dx) < 14 && y > 168 - Math.sqrt(Math.max(0, 196 - dx * dx)) * 0.6; if (!inner && !(ax === 128 && dx > 10 && y < 175)) c = ((y >> 3) + (x >> 4)) % 2 ? hex("#5a5468") : hex("#4a4458"); } }
    bg[y * W + x] = c;
  }
  for (let y = GY; y < H; y++) for (let x = 0; x < W; x++) {
    const gy = y - GY; let c = gy < 3 ? "#6ac84a" : gy < 6 ? "#3a9a3a" : (((x * 7 + y * 3) % 11) < 2 ? "#5a3a22" : "#6a4a2a");
    if (gy < 2 && (x * 13) % 7 === 0) c = "#9ae06a";
    bg[y * W + x] = hex(c);
  }
  for (let x = 0; x < W; x += 5) { const h = 2 + ((x * 7) % 4); for (let j = 1; j <= h; j++) bg[(GY - j) * W + x] = hex("#4aa83a"); }
  return bg;
}
const BG = arena(false), BG_END = arena(true);
function lava(frame, t) { /* open field: no lava */ }

// ---------- original fighters ----------
function sprite(rows, pal) {
  const h = rows.length, wd = Math.max(...rows.map((r) => r.length)), px = new Uint32Array(wd * h);
  rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== "." && pal[ch]) px[y * wd + x] = hex(pal[ch]); }));
  return { w: wd, h, px };
}
// stretch-brawler: red bandana, black hair, white tank, blue shorts. ninja: silver spiky hair, orange scarf, navy gear. Both face right.
const legs = (a, b, st) => st ? [`...${a}...${a}..`, `..${a}.....${a}.`, `..${b}.....${b}${b}`] : [`...${a}${a}..${a}${a}..`, `...${a}${a}..${a}${a}..`, `..${b}${b}${b}..${b}${b}${b}.`];
const strRows = (st) => ["...rrrrr....", "..rrrrrrr...", "..nnssssn...", "...ssksks...", "...sssss....", "....sss.....", "..swwwwws...", ".ss.wwww.ss.", ".s..wwww..s.", "....wwww....", "...bbbbbb...", ...legs("s", "k", st)];
const ninRows = (st) => ["..w.w.w.w...", "..wwwwwww...", ".wwwwwwwww..", "..wssssww...", "...sksks....", "...sssss....", "..ooooooo...", ".nnnnnnnnn..", "snnnnnnnnns.", "s.nnnnnnn.s.", "..nnnnnnn...", ...legs("n", "k", st)];
const SPAL = { r: "#d8321e", n: "#1a1a22", s: "#f2c09a", k: "#1a1010", w: "#f4f4f4", b: "#2a5ad8" };
const S5PAL = { r: "#ffffff", n: "#f4f4f4", s: "#fff0e0", k: "#3a3a4a", w: "#ffffff", b: "#e8e8f8" };
const NPAL = { w: "#d8dce8", s: "#f2c09a", k: "#1a1010", o: "#ff8a1a", n: "#2a3a6a" };
const STR = [sprite(strRows(0), SPAL), sprite(strRows(1), SPAL)], STR5 = [sprite(strRows(0), S5PAL), sprite(strRows(1), S5PAL)];
const NIN = [sprite(ninRows(0), NPAL), sprite(ninRows(1), NPAL)];
function blit(frame, spr, x, y, flip, scale, tint = 0, rot = false, k = 0.55, clip = 9999) {
  const C = frame.color;
  for (let j = 0; j < spr.h * scale; j++) for (let i = 0; i < spr.w * scale; i++) {
    let sx = Math.floor(i / scale), sy = Math.floor(j / scale);
    let c = spr.px[sy * spr.w + (flip ? spr.w - 1 - sx : sx)];
    if (!c) continue;
    if (tint) c = mix(c, tint, k);
    let X = Math.round(x + i), Y = Math.round(y + j);
    if (rot) { X = Math.round(x + j); Y = Math.round(y + (spr.w * scale - 1 - i)); }
    if (Y >= clip) continue;
    if (X >= 0 && X < W && Y >= 0 && Y < H) C[Y * W + X] = c;
  }
}
function aura(frame, spr, x, y, flip, scale, col, th, t) { // glowing outline around a sprite
  for (let d = th; d >= 1; d--) { const c = hex(d === th ? col : "#ffffff"); for (const [ox, oy] of [[-d, 0], [d, 0], [0, -d], [0, d], [-d, -d], [d, -d]]) {
    const wob = Math.round(Math.sin(t * 12 + ox + oy) * 0.6);
    for (let j = 0; j < spr.h * scale; j++) for (let i = 0; i < spr.w * scale; i++) { const sx = Math.floor(i / scale), sy = Math.floor(j / scale); if (!spr.px[sy * spr.w + (flip ? spr.w - 1 - sx : sx)]) continue; const X = Math.round(x + i + ox), Y = Math.round(y + j + oy + wob); if (X >= 0 && X < W && Y >= 0 && Y < H) frame.color[Y * W + X] = c; } } }
}
const put = (frame, X, Y, c) => { X = Math.round(X); Y = Math.round(Y); if (X >= 0 && X < W && Y >= 0 && Y < H) frame.color[Y * W + X] = c; };
function rect(frame, x, y, wd, ht, c, c2) { for (let j = 0; j < ht; j++) for (let i = 0; i < wd; i++) put(frame, x + i, y + j, hex(c2 && (i === 0 || j === 0 || i === wd - 1 || j === ht - 1) ? c2 : c)); }
function disc(frame, cx, cy, r, c, c2) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const d = i * i + j * j; if (d <= r * r) put(frame, cx + i, cy + j, hex(c2 && d > (r - 1.5) * (r - 1.5) ? c2 : c)); } }
function ring(frame, cx, cy, r, c, sq = 1) { for (let a = 0; a < 6.283; a += 0.6 / Math.max(r, 4)) { put(frame, cx + Math.cos(a) * r, cy + Math.sin(a) * r * sq, hex(c)); put(frame, cx + Math.cos(a) * (r - 1), cy + Math.sin(a) * (r - 1) * sq, hex(c)); } }
function arm(frame, x0, y0, x1, y1, skin, fist, fs = 6) { // a stretched rubber arm with a fist
  const n = Math.max(1, Math.hypot(x1 - x0, y1 - y0));
  const th = Math.max(3, Math.round(fs / 3)); for (let i = 0; i <= n; i++) { const k = i / n, w = Math.sin(k * Math.PI * 3 + n * 0.1) * 0.8; rect(frame, x0 + (x1 - x0) * k - th / 2, y0 + (y1 - y0) * k + w - th / 2, th, th, skin); }
  fistShape(frame, x1, y1, fs, fist, "#1a1010", "#ffffff");
}
function fistShape(frame, cx, cy, sz, c, o, hl) {
  const r = sz / 2;
  for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
    const e = (Math.abs(i) / r) ** 4 + (Math.abs(j) / r) ** 4; if (e > 1.08) continue;
    let col = e > 0.78 ? o : (i < -r * 0.25 && j < -r * 0.25) ? hl : c;
    if (i > r * 0.1 && e < 0.78 && [-0.5, 0, 0.5].some((g) => Math.abs(j - g * r) < Math.max(0.6, r * 0.05))) col = o; // finger grooves
    put(frame, cx + i, cy + j, hex(col));
  }
  for (let k = 0; k < r * 0.9; k++) put(frame, cx - r * 0.55 + k * 0.7, cy + r * 0.25, hex(o)); // thumb
}
function shuriken(frame, cx, cy, t, r) { disc(frame, cx, cy, Math.round(r * 0.35), "#e8f8ff", "#3aa8f0"); for (let b = 0; b < 4; b++) { const a = t * 14 + b * Math.PI / 2; for (let l = r * 0.3; l < r; l += 0.5) for (let wd = 0; wd < (r - l) * 0.35 + 1; wd += 0.7) put(frame, cx + Math.cos(a) * l + Math.cos(a + 1.57) * wd, cy + Math.sin(a) * l + Math.sin(a + 1.57) * wd, hex(l > r * 0.8 ? "#ffffff" : "#9ae0ff")); } }
function fox(frame, cx, cy, k, t) {
  const c = "#ff7a1a", c2 = "#ffc84a", dk = "#a8300a", s = Math.max(0.2, k);
  const P = (x, y, col) => put(frame, cx + x * s, cy + y * s, hex(col));
  for (let n = 0; n < 9; n++) { const a0 = Math.PI + 0.25 + n * 0.33 + Math.sin(t * 2 + n) * 0.08; for (let l = 0; l < 46; l++) { const a = a0 + Math.sin(l * 0.08 + t * 3 + n) * 0.25, th = 5 - l * 0.07; for (let q = -th; q <= th; q += 0.7) P(Math.cos(a) * (l + 12) + Math.cos(a + 1.57) * q, 20 + Math.sin(a) * (l + 12) * 0.8 + Math.sin(a + 1.57) * q, l > 38 ? c2 : Math.abs(q) > th - 1 ? dk : c); } }
  for (let j = -24; j <= 22; j++) for (let i = -30; i <= 30; i++) { const head = (i * i) / 900 + (j * j) / 500 <= 1, snout = j > 0 && Math.abs(i) < 18 - j * 0.6; if (!head && !snout) continue; const edge = (i * i) / 900 + (j * j) / 500 > 0.85 && !snout; const flick = edge && ((i * 3 + j + Math.floor(t * 24)) % 5 === 0); if (!flick) P(i, j, edge ? c2 : c); }
  for (const e of [-1, 1]) for (let j = 0; j < 24; j++) for (let i = 0; i < 11 - j * 0.45; i++) P(e * (14 + i + j * 0.35), -18 - j, j > 18 ? c2 : c);
  for (const e of [-1, 1]) for (let i = 0; i < 10; i++) { P(e * (6 + i), -4 - i * 0.45, "#fff4c0"); P(e * (6 + i), -3 - i * 0.45, "#fff4c0"); if (i > 3 && i < 6) P(e * (6 + i), -3.5 - i * 0.45, "#e8302a"); }
  for (let i = -6; i <= 6; i++) P(i, 22 - Math.abs(i) * 0.3, "#5a1004");
  for (let i = -4; i <= 4; i++) P(i, 17, "#2a0804");
}
// ---------- effects ----------
const IDS = ["explosions/cartoon-pow", "impacts/ground-slam", "impacts/blunt-hit", "impacts/hit-spark", "impacts/crit-hit", "explosions/small-explosion", "explosions/smoke-bomb", "explosions/big-explosion",
  "holy/sunburst", "spawn/poof", "explosions/firework-burst", "explosions/dirt-explosion", "arcane/spell-charge", "lightning/plasma-ball", "shadow/void-orb", "shadow/life-steal", "lightning/zap-hit", "shadow/dark-explosion"];
const M = {}; for (const id of IDS) M[id] = await import(`${PFX}/fx/${id}.js`);
const live = [];
const fx = (id, o, from, to = Infinity, move = null) => live.push({ id, o, from, to, move, f: null });
const BLUE = ["#06101e", "#0e2a4a", "#1a5a9a", "#3aa8f0", "#9ae0ff", "#e8f8ff", "#ffffff"];
const ORANGE = ["#2a0a04", "#7a2a0a", "#d85a1a", "#ff8a1a", "#ffc84a", "#fff0b0", "#ffffff"];
const WHITE = ["#3a3a4a", "#8a8aa0", "#c8c8d8", "#e8e8f4", "#ffffff", "#ffffff"];
const RED = ["#1a0404", "#5a0a0a", "#a81a1a", "#e8402a", "#ff8a6a", "#ffd8c8", "#ffffff"];
const HAKI = ["#06020a", "#1a0a1a", "#3a0a1a", "#8a1a2a", "#e8302a", "#ffb0a0", "#ffffff"];
const G = GY;
const T = { s11: w(296) };
// clone positions
const CLONES = [[40, 0], [62, 0], [128, 0], [150, 0], [84, 60], [110, 70], [30, 90], [156, 80]];
fx("explosions/cartoon-pow", { x: 90, y: 160, text: "VS", seed: 3 }, w(13));
CLONES.forEach(([x, u], i) => { fx("spawn/poof", { x: x + 18, y: G - 20 - u, seed: i }, w(33) + i * 0.15); fx("spawn/poof", { x: x + 18, y: G - 20 - u, seed: i + 9 }, w(49) + i * 0.45); fx("impacts/hit-spark", { x: x + 18, y: G - 24 - u, seed: i }, w(49) + i * 0.45); });
fx("arcane/spell-charge", { x: 46, y: G - 20, palette: RED, seed: 1 }, w(40), w(44));
fx("spawn/poof", { x: 30, y: G - 24, seed: 2 }, w(59));
fx("lightning/plasma-ball", { x: 26, y: G - 26, palette: BLUE, seed: 1 }, w(62), w(67));
fx("impacts/crit-hit", { x: 36, y: G - 26, seed: 1 }, w(67));
fx("explosions/big-explosion", { x: 6, y: G - 40, seed: 2 }, w(73), w(75));
fx("explosions/dirt-explosion", { x: 20, y: G, seed: 3 }, w(75));
fx("impacts/ground-slam", { x: 140, y: G, seed: 4 }, w(86));
fx("explosions/dirt-explosion", { x: 140, y: G, seed: 5 }, w(86) + 0.1);
fx("arcane/spell-charge", { x: 140, y: G - 20, palette: ORANGE, seed: 2 }, w(92), w(101));
fx("explosions/big-explosion", { x: 40, y: G - 10, palette: BLUE, seed: 6 }, w(110), w(113));
fx("explosions/dirt-explosion", { x: 20, y: G, seed: 7 }, w(111)); fx("explosions/dirt-explosion", { x: 64, y: G, seed: 8 }, w(112));
fx("holy/sunburst", { x: 46, y: G - 24, palette: WHITE, seed: 3 }, w(126), w(130));
fx("explosions/cartoon-pow", { x: 100, y: 60, text: "POW!", palette: WHITE, seed: 4 }, w(146));
fx("impacts/crit-hit", { x: 128, y: 70, seed: 5 }, w(146));
fx("explosions/big-explosion", { x: 176, y: G - 40, seed: 7 }, w(149), w(151)); fx("explosions/small-explosion", { x: 170, y: G - 70, seed: 8 }, w(151));
fx("shadow/void-orb", { x: 140, y: 120, seed: 2 }, w(160), w(164) + 1, { x0: 140, y0: 120, x1: 70, y1: G - 40, d: 1.7 });
fx("explosions/big-explosion", { x: 80, y: 40, palette: ["#06020a", "#1a0a2a", "#4a1a6a", "#9a4ae0", "#e0a8ff", "#ffffff", "#ffffff"], seed: 3 }, w(179), w(181));
fx("explosions/smoke-bomb", { x: 120, y: G, seed: 4 }, w(180));
fx("impacts/crit-hit", { x: 90, y: G - 26, seed: 6 }, w(187));
fx("explosions/dirt-explosion", { x: 90, y: G, seed: 9 }, w(187) + 0.1);
fx("arcane/spell-charge", { x: 140, y: G - 20, palette: RED, seed: 3 }, w(197), w(204));
fx("holy/sunburst", { x: 140, y: G - 24, palette: RED, seed: 4 }, w(202), w(205));
for (let i = 0; i < 22; i++) fx("impacts/hit-spark", { x: 40 + (i % 4) * 9, y: G - 36 + (i % 3) * 10, seed: i + 20 }, w(216) + i * 0.15);
fx("shadow/life-steal", { x: 50, y: G - 24, palette: RED, seed: 2 }, w(228), w(233));
fx("arcane/spell-charge", { x: 46, y: G - 30, palette: HAKI, seed: 4 }, w(244), w(253));
fx("impacts/crit-hit", { x: 60, y: G - 30, seed: 9 }, w(274));
fx("explosions/big-explosion", { x: 90, y: 90, palette: HAKI, seed: 9 }, w(274) + 0.2, w(277));
fx("impacts/ground-slam", { x: 46, y: G, seed: 10 }, w(276));
for (const [i, at] of [w(329), w(330), w(331), w(331) + 0.6].entries()) fx("explosions/firework-burst", { x: 40 + (i % 2) * 100, y: 60 + (i % 3) * 20, palette: i % 2 ? ORANGE : BLUE, seed: i + 1 }, at);

// ---------- choreography ----------
const cl = (k) => Math.min(1, Math.max(0, k));
const sm = (a, b, t) => ease(cl((t - a) / (b - a)));
function track(keys, t) { if (t <= keys[0][0]) return keys[0].slice(1); for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) { const [t0, x0, y0] = keys[i - 1], [t1, x1, y1] = keys[i]; const k = ease((t - t0) / (t1 - t0)); return [lerp(x0, x1, k), lerp(y0, y1, k)]; } return keys.at(-1).slice(1); }
// [time, x, height above ground]
const sK = [[0, 30, 0], [w(66), 30, 0], [w(67), 32, 0], [w(69), -60, 70], [w(74), -60, 70], [w(75), 20, 30], [w(77), 30, 0], [w(106), 30, 0], [w(107), 60, 60], [w(109), 80, 0], [w(112), 70, 0], [w(117), 46, 0],
  [w(201), 46, 0], [w(204), 30, 0], [w(274), 30, 0], [w(275), 26, 0]];
const nK = [[0, 130, 0], [w(58), 130, 0], [w(59), 0, 0], [w(67), 0, 0], [w(68), 130, 0], [w(86), 130, 0], [w(136), 130, 0], [w(137), 120, 60], [w(140), 120, 140], [w(146), 120, 130], [w(147), 200, 90], [w(151), 220, 40],
  [w(152), 200, 0], [w(153), 138, 0], [w(180), 138, 0], [w(181), 120, 0], [w(185), 58, 0], [w(188), 58, 0], [w(190), 120, 0], [w(204), 120, 0]];
function nPos(t) { // baryon blitz moves erratically
  if (t > w(204) && t < w(225)) { const q = t - w(204); return [46 + Math.sin(q * 7.1) * 34 + Math.sin(q * 2.3) * 6, Math.abs(Math.sin(q * 4.3)) * 30]; }
  if (t >= w(225) && t < w(253)) return [130, 0];
  if (t >= w(253) && t < w(274)) { const k = sm(w(253), w(266), t); return [lerp(130, 62, k), t > w(264) && t < w(274) ? Math.sin(sm(w(264), w(274), t) * Math.PI) * 30 : 0]; }
  if (t >= w(274)) return [lerp(62, 110, sm(w(274), w(286), t)), 0];
  return track(nK, t);
}
function fighters(frame, t) {
  const step = Math.floor(t * 8) % 2, pulse = Math.sin(t * 9);
  if (t > w(296)) for (const [x, r] of [[30, 12], [96, 18], [150, 10]]) for (let i = -r; i <= r; i++) rect(frame, x + i, G, 1, Math.round(Math.sqrt(r * r - i * i) * 0.4), "#2a1a12");
  const [sx, su] = track(sK, t), [sx0, su0] = track(sK, t - 0.05), [nx, nu] = nPos(t), [nx0] = nPos(t - 0.05);
  const g4 = t > w(40) && t < w(56), g5 = t > w(126) && t < w(275), snake = g4;
  const cloak = t > w(92) && t < w(202), baryon = t > w(202) && t < w(293);
  const sScale = g4 ? lerp(3, 3.4, sm(w(40), w(43), t)) : 3, nScale = 3;
  const morph = (a, b) => t > a && t < b && Math.floor(t * 14) % 2 === 0;
  // rubber ground wave
  const waveOn = t > w(133) && t < w(141);
  if (waveOn) for (let x = 0; x < W; x++) { const h = Math.max(0, Math.sin(x * 0.12 - t * 10) * 6 * (1 - Math.abs(x - 110) / 120)); rect(frame, x, G - h, 1, h + 1, "#f4f0e0"); }
  // fox avatar
  if (t > w(154) && t < w(165)) fox(frame, 140, 150, Math.min(1, sm(w(154), w(158), t)) * 0.9 + 0.1, t);
  // shield from the ground
  if (t > w(168) && t < w(180)) { const k = sm(w(168), w(175), t); for (let j = 0; j < 70 * k; j++) { const bend = Math.sin((j / 70) * Math.PI) * 10; rect(frame, 66 + bend, G - j, 10, 1, j % 6 ? "#e8dcc8" : "#c8b8a0"); } }
  // tailed bomb redirected upward
  if (t > w(176) && t < w(179)) { const k = sm(w(176), w(179), t); disc(frame, lerp(70, 80, k), lerp(G - 40, 40, k), 7, "#2a0a3a", "#9a4ae0"); }
  // the shuriken
  if (t > w(105) && t < w(110)) { const k = sm(w(105), w(110), t); shuriken(frame, lerp(126, 40, k), lerp(G - 40, G - 16, k), t, 14); }
  // clones
  if (t > w(33) && t < w(57)) CLONES.forEach(([x, u], i) => { if (t > w(49) + i * 0.45) return; blit(frame, NIN[step], x, G - 42 - u - (u ? Math.sin(t * 4 + i) * 2 : Math.abs(Math.sin(t * 6 + i * 1.3)) * 4), x > sx, nScale, 0); });
  // big haki fist from the clouds
  if (t > w(238) && t < w(275)) { const up = sm(w(238), w(244), t), down = t > w(253) ? sm(w(253), w(274), t) : 0, fy = lerp(G - 50, -60, up) + down * 120; const coat = t > w(244); const armTop = Math.max(0, fy + 60); for (let y = armTop; y < G - 40; y++) rect(frame, 49 + Math.sin(y * 0.1) * 1.5, y, 12, 1, coat ? "#2a0a14" : "#fff0e0", coat ? "#e8302a" : "#c8b8a0");
    fistShape(frame, 55, fy + 32, 62, coat ? "#1a0a14" : "#fff0e0", coat ? "#e8302a" : "#3a3a4a", coat ? "#5a1a2a" : "#ffffff");
    if (coat) for (let i = 0; i < 7; i++) { const a = t * 3 + i * 0.9, r = 36 + (step ? 3 : 0); let px = 55 + Math.cos(a) * r, py = fy + 32 + Math.sin(a) * r; for (let l = 0; l < 6; l++) { put(frame, px, py, hex("#ff4a3a")); px += (Math.sin(i * 7 + l * 3 + t * 20) > 0 ? 1 : -1); py += 1; } } }
  // ----- the brawler -----
  const sDown = t > w(275), sHurt = (t > w(67) && t < w(68)) || (t > w(216) && t < w(225) && step) || (t > w(274) && t < w(275));
  const sMove = Math.abs(sx - sx0) > 0.25;
  const sTint = sHurt ? hex("#ffffff") : snake ? hex("#6a1a1a") : t > w(225) && t < w(233) ? hex("#4a3a4a") : 0;
  const pal = (g5 && !morph(w(126), w(128))) || (!g5 && morph(w(275), w(276))) ? STR5 : STR;
  const recoil = sHurt ? (nx < sx ? 2 : -2) * (step ? 1 : -1) : 0;
  const sy = G - 14 * sScale - su + (g5 && !sDown ? Math.round(Math.abs(Math.sin(t * 7)) * -4) : (!sMove && su === 0 ? Math.round(Math.sin(t * 2.4 + 1) * 0.6 + 0.4) : 0));
  if (sDown) blit(frame, STR[0], sx - 4, G - 36, false, 3, 0, true);
  else {
    if (g5) { for (let i = 0; i < 6; i++) { const a = t * 2 + i; disc(frame, sx + 18 + Math.cos(a) * 20, sy + 6 + Math.sin(a) * 8, 3, "#ffffff"); } }
    if (t > w(117) && t < w(126)) { const b = (t * 1.6) % 1; if (b < 0.25) ring(frame, sx + 18, sy + 21, 6 + b * 60, "#ffffff"); }
    if (snake) aura(frame, pal[0], sx, sy, nx < sx, sScale, "#8a0a0a", 2, t);
    if (g5) aura(frame, pal[0], sx, sy, nx < sx, sScale, "#c8e8ff", t < w(128) ? 3 : 1, t);
    if (morph(w(40), w(43)) || morph(w(126), w(128))) for (let r = 0; r < 3; r++) ring(frame, sx + 18, sy + 21, ((t * 60 + r * 12) % 36) + 4, r % 2 ? "#ffffff" : g5 ? "#c8e8ff" : "#e8302a");
    blit(frame, pal[sMove ? step : 0], sx + recoil, sy, nx < sx, sScale, sTint);
    if (g5) { for (let i = 0; i < 7; i++) { const hx = sx + 6 + i * 4 + Math.sin(t * 5 + i) * 2, hy = sy - 3 - Math.abs(Math.sin(t * 4 + i * 0.7)) * 5 - (i % 2) * 3; disc(frame, hx, hy, 3, "#ffffff", "#c8d0e0"); } rect(frame, sx + (nx < sx ? 9 : 15), sy + 13, 12, 2, "#1a1010"); }
    if (snake) for (let i = 0; i < 3; i++) rect(frame, sx + 4, sy + 24 + i * 4, 10, 2, "#1a1010");
    if (sMove && su === 0) for (let i = 0; i < 3; i++) rect(frame, sx + 8 + i * 9 + (t * 40) % 4, G - 2 - (i % 2) * 2, 3, 2, "#a8906a");
    if (snake) for (let i = 0; i < 4; i++) rect(frame, sx + 6 + i * 8, sy - 6 - ((t * 20 + i * 5) % 10), 2, 2, "#c8c8d8");
  }
  // brawler's arms
  const hand = [sx + (nx < sx ? 2 : 34), sy + 22];
  if (t > w(49) && t < w(57)) { const i = Math.floor((t - w(49)) / 0.45); if (i >= 0 && i < 8) { const [cx, cu] = CLONES[i], k = ((t - w(49)) % 0.45) / 0.45; arm(frame, ...hand, lerp(hand[0], cx + 18, Math.sin(k * Math.PI)), lerp(hand[1], G - 24 - cu, Math.sin(k * Math.PI)), "#6a1a1a", "#3a0a0a", 8); } }
  if (t > w(79) && t < w(87)) { const k = sm(w(79), w(86), t); arm(frame, ...hand, lerp(hand[0], nx + 18, k), lerp(hand[1], nu > 0 ? G - nu - 20 : G - 26, k), "#f2c09a", "#f2c09a", 8); }
  if (t > w(142) && t < w(147)) { const k = sm(w(142), w(146), t); arm(frame, ...hand, lerp(hand[0], nx + 10, k), lerp(hand[1], G - nu - 20, k), "#fff0e0", "#fff0e0", Math.round(8 + 22 * k)); }
  if (t > w(185) && t < w(190)) rect(frame, sx + 34, sy + 18, 8, 8, g5 ? "#fff0e0" : "#f2c09a", "#1a1010");
  // ----- the ninja -----
  if (!(t > w(59) && t < w(67)) || true) {
    const nMove = Math.abs(nx - nx0) > 0.25, nFast = Math.abs(nx - nx0) > 2.5, kneel = t > w(288);
    const nTint = baryon ? hex(step ? "#ff4a2a" : "#ffa83a") : cloak ? hex("#ffc84a") : (t > w(86) && t < w(88)) || (t > w(146) && t < w(147)) ? hex("#ffffff") : 0;
    const nyy = G - 14 * nScale - nu + (kneel ? 12 : 0) + (!nMove && !kneel && nu === 0 ? Math.round(Math.sin(t * 2.4) * 0.6 + 0.4) : 0);
    if (nFast) for (let g = 3; g >= 1; g--) { const [gx, gu] = nPos(t - g * 0.04); blit(frame, NIN[1], gx, G - 14 * nScale - gu, nx > sx, nScale, hex(["#7a1a0a", "#c83a1a", "#ff8a3a"][g - 1]), false, 0.75); }
    if (cloak || baryon) for (let i = 0; i < 8; i++) { const fx_ = nx + 4 + i * 4, fl = (t * 14 + i * 3) % 8; rect(frame, fx_, nyy - 4 - fl, 2, 3, baryon ? "#ff4a2a" : "#ffc84a"); }
    const nm = (a, b) => t > a && t < b && Math.floor(t * 14) % 2 === 0;
    if ((cloak && !nm(w(92), w(96))) || nm(w(92), w(96))) aura(frame, NIN[0], nx, nyy, nx > sx, nScale, "#ffc84a", nm(w(92), w(96)) || t < w(97) ? 3 : 2, t);
    if (baryon && !kneel) aura(frame, NIN[0], nx, nyy, nx > sx, nScale, "#ff3a1a", t < w(206) ? 4 : 2, t);
    if (nm(w(92), w(96)) || nm(w(197), w(204))) for (let r = 0; r < 3; r++) ring(frame, nx + 18, nyy + 21, ((t * 60 + r * 12) % 36) + 4, r % 2 ? "#ffffff" : baryon || t > w(197) ? "#ff3a1a" : "#ffc84a");
    if (baryon && !kneel) for (let i = 0; i < 5; i++) { const fx0 = nx + 4 + i * 7, fl = 8 + ((t * 30 + i * 7) % 10); for (let j = 0; j < fl; j++) rect(frame, fx0 + Math.sin(j * 0.6 + t * 9 + i) * 1.5, nyy - j, 3 - j / fl * 2, 1, j > fl * 0.6 ? "#ffd84a" : "#ff3a1a"); }
    blit(frame, NIN[nMove ? step : 0], nx, nyy, nx > sx, nScale, nm(w(92), w(96)) || nm(w(197), w(204)) ? hex("#ffffff") : nTint, false, baryon ? 0.45 : 0.4, kneel ? G : 9999);
    if (cloak) for (let i = 0; i < 6; i++) rect(frame, nx + 8 + (i % 3) * 8, nyy + 22 + Math.floor(i / 3) * 8, 3, 1, "#1a1010");
    if (kneel) rect(frame, nx + (nx > sx ? 2 : 20), G - 5, 14, 5, "#2a3a6a", "#1a1010");
    for (let i = 0; i < 4; i++) { const hxp = nx + (nx > sx ? 26 + i * 2 : 8 - i * 2), sway = Math.sin(t * 8 + i) * 1.5; rect(frame, hxp, nyy + 18 + i + sway, 2, 2, "#ff8a1a"); }
    if (nu > 0 && nu < 6 && Math.abs(nPos(t - 0.05)[1]) > nu + 1) for (let i = 0; i < 4; i++) rect(frame, nx + 6 + i * 8 + (t * 30) % 3, G - 3 - (i % 2) * 2, 3, 2, "#a8906a");
    if (t > w(101) && t < w(105)) shuriken(frame, nx + 18, nyy - 16, t, sm(w(101), w(104), t) * 14 + 1);
  }
  // heartbeat-silence dim on brawler
}

// ---------- text ----------
const cues = [];
{
  const raw = fs.readFileSync(path.join(HERE, "script.txt"), "utf8").replace(/\n/g, " ").split(/(?<=[.,:?!"])(?<!Dr\.)(?<!Jr\.)(?<! D\.)\s+/);
  let i = 0;
  for (const ph of raw) { const n = ph.split(/\s+/).filter((s) => /[a-z0-9]/i.test(s)).length; if (!n) continue; cues.push({ text: ph, start: words[i].start, end: words[i + n - 1].end + 0.25 }); i += n; }
  for (let k = 0; k + 1 < cues.length; k++) cues[k].end = Math.min(cues[k].end, cues[k + 1].start);
}
const titles = [
  { t0: 0.3, t1: w(14), text: ["LUFFY", "VS", "NARUTO"], size: 62, color: "#ffd24a" },
  { t0: w(40), t1: w(44), text: ["GEAR", "FOURTH"], size: 58, color: "#e8302a" },
  { t0: w(92), t1: w(97), text: ["SAGE", "CLOAK"], size: 58, color: "#ffc84a" },
  { t0: w(44), t1: w(48), text: ["BLACK", "MAMBA!"], size: 58, color: "#ff6a5a" },
  { t0: w(104), t1: w(108), text: ["SPIRAL", "SHURIKEN"], size: 52, color: "#9ae0ff" },
  { t0: w(122), t1: w(126), text: ["BA-DUM", "BA-DUM"], size: 54, color: "#ffffff" },
  { t0: w(126), t1: w(130), text: ["GEAR", "FIFTH!"], size: 64, color: "#ffffff" },
  { t0: w(162), t1: w(166), text: ["BEAST", "BOMB"], size: 58, color: "#d8a8ff" },
  { t0: w(202), t1: w(206), text: ["BARYON", "MODE!"], size: 60, color: "#ff6a3a" },
  { t0: w(250), t1: w(254), text: ["BAJRANG", "GUN!"], size: 60, color: "#ff4a3a" },
  { t0: w(328), t1: w(329), text: ["K.O.!"], size: 96, color: "#ff4a3a" },
  { t0: w(329), t1: 999, text: ["WINNER!"], size: 80, color: "#ffd24a" },
];
const STATS = [["STRENGTH", 5, 4], ["SPEED", 4, 5], ["DURABILITY", 5, 4], ["HAX", 4, 5], ["VERSATILITY", 4, 4], ["FINISHER", 4, 5]];
const full = createCanvas(W * S, H * S), ctx = full.getContext("2d"), small = createCanvas(W, H), sctx = small.getContext("2d");
ctx.imageSmoothingEnabled = false;
function wrap(text, max) { const out = []; let line = ""; for (const s of text.split(" ")) { const tr = line ? line + " " + s : s; if (ctx.measureText(tr).width > max && line) { out.push(line); line = s; } else line = tr; } out.push(line); return out; }
function shadowText(s, x, y, color) { ctx.fillStyle = "#1a0e14"; ctx.fillText(s, x + 6, y + 6); ctx.fillStyle = color; ctx.fillText(s, x, y); }
const BUBBLES = [{ t0: w(14), t1: w(23), x: 270, y: 1080, text: ["KING OF THE", "PIRATES!"] }, { t0: w(23), t1: w(32), x: 820, y: 1080, text: ["NOT PAST", "ME!"] }];
function overlays(t) {
  for (const b of BUBBLES) if (t >= b.t0 && t < b.t1) { const pop = Math.min(1, (t - b.t0) / 0.15); ctx.save(); ctx.translate(b.x, b.y); ctx.scale(pop, pop); ctx.fillStyle = "#ffffff"; ctx.strokeStyle = "#1a1010"; ctx.lineWidth = 6; ctx.fillRect(-210, -130, 420, 130); ctx.strokeRect(-210, -130, 420, 130); ctx.beginPath(); ctx.moveTo(-20, -3); ctx.lineTo(10, 50); ctx.lineTo(30, -3); ctx.fill(); ctx.font = "30px Pixel"; ctx.fillStyle = "#1a1010"; ctx.textAlign = "center"; ctx.textBaseline = "top"; b.text.forEach((s, i) => ctx.fillText(s, 0, -110 + i * 48)); ctx.restore(); }
  if (t > w(283) && t < w(287)) { ctx.fillStyle = "rgba(0,0,0,0.55)"; ctx.fillRect(0, 0, W * S, H * S); }
  ctx.textAlign = "center"; ctx.textBaseline = "top";
  for (const ti of titles) if (t >= ti.t0 && t < ti.t1) { const k = Math.min(1, (t - ti.t0) / 0.25); ctx.font = `${Math.round(ti.size * (1.4 - 0.4 * k))}px Pixel`; ti.text.forEach((s, i) => shadowText(s, 540, 150 + i * ti.size * 1.35, ti.color)); }
  if (t >= w(301) && t < w(328)) {
    const k = Math.min(1, (t - w(301)) / 0.4);
    ctx.globalAlpha = k; ctx.fillStyle = "rgba(14,8,20,0.9)"; ctx.fillRect(60, 300, 960, 1080); ctx.strokeStyle = "#ffd24a"; ctx.lineWidth = 8; ctx.strokeRect(60, 300, 960, 1080);
    ctx.font = "40px Pixel"; shadowText("LUFFY VS NARUTO", 540, 340, "#ffd24a");
    STATS.forEach(([name, a, b], i) => { const y = 440 + i * 140, g = Math.min(1, Math.max(0, (t - w(302) - i * 0.4) / 0.5)); ctx.font = "30px Pixel"; ctx.fillStyle = "#ffffff"; ctx.fillText(name, 540, y); ctx.fillStyle = "#e0702a"; ctx.fillRect(520 - a * 80 * g, y + 46, a * 80 * g, 36); ctx.fillStyle = "#ffd24a"; ctx.fillRect(560, y + 46, b * 80 * g, 36); });
    ctx.font = "20px Pixel"; ctx.fillStyle = "#b8b0c8"; ctx.fillText("QUALITATIVE MATCHUP, NOT IN-GAME STATS", 540, 1310); ctx.globalAlpha = 1;
  }
  if (t > w(329)) { ctx.fillStyle = "rgba(10,8,20,0.85)"; ctx.fillRect(110, 470, 860, 116); ctx.font = "22px Pixel"; ctx.fillStyle = "#d8d0e8"; ctx.fillText("HYPOTHETICAL: PEAK TRANSFORMATIONS,", 540, 330 + 160); ctx.fillText("INCL. FORMER ACCESS TO BARYON MODE", 540, 366 + 160); }
  const cue = cues.find((c) => t >= c.start && t < c.end);
  if (cue) { ctx.font = "40px Pixel"; const lines = wrap(cue.text.toUpperCase(), 960), h = lines.length * 56 + 34, y0 = 1580; ctx.fillStyle = "rgba(10,8,20,0.82)"; ctx.fillRect(40, y0, 1000, h); ctx.strokeStyle = "#ffd24a"; ctx.lineWidth = 6; ctx.strokeRect(40, y0, 1000, h); lines.forEach((s, i) => { ctx.fillStyle = "#ffffff"; ctx.fillText(s, 540, y0 + 22 + i * 56); }); }
}
const SHAKES = [w(67), w(73), w(86), w(110), w(146), w(149), w(179), w(187), w(216), w(220), w(274), w(276)];

// ---------- render ----------
fs.mkdirSync(path.join(HERE, "out"), { recursive: true });
const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "rawvideo", "-pixel_format", "rgba", "-video_size", `${W * S}x${H * S}`, "-framerate", String(FPS), "-i", "pipe:0", "-c:v", "libx264", "-preset", "fast", "-crf", "18", "-pix_fmt", "yuv420p", path.join(HERE, "out", "picture.mp4")], { stdio: ["pipe", "inherit", "inherit"] });
const frame = createFrame(W, H), img = new ImageData(W, H);
let shakeUntil = 0;
for (let n = 0, N = Math.round(SECONDS * FPS); n < N; n++) {
  const t = n / FPS, dt = 1 / FPS;
  for (const e of live) {
    if (!e.f && t >= e.from) e.f = createFx(M[e.id], Object.fromEntries(Object.entries(e.o).filter(([, v]) => v !== undefined)));
    if (e.f) { e.f.update(dt); if (t >= e.to) e.f.stop(); if (e.move) { const k = Math.min(1, (t - e.from) / e.move.d); e.f.options.x = lerp(e.move.x0, e.move.x1, k); e.f.options.y = lerp(e.move.y0, e.move.y1, k); } }
  }
  if (SHAKES.some((s) => Math.abs(t - s) < dt / 2 + 1e-6)) shakeUntil = t + 0.3;
  clearFrame(frame);
  lava(frame, t);
  for (const e of live) if (e.f && !e.f.done()) e.f.draw(frame, "back");
  fighters(frame, t);
  for (const e of live) if (e.f && !e.f.done()) e.f.draw(frame, "front");
  composite(frame, img.data, t >= T.s11 ? BG_END : BG);
  sctx.putImageData(img, 0, 0);
  const sh = t < shakeUntil ? (n % 2 ? S * 2 : -S * 2) : 0;
  const zk = t < shakeUntil ? (shakeUntil - t) / 0.3 : 0, z = 1 + 0.1 * zk;
  ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W * S, H * S); ctx.drawImage(small, sh - (z - 1) * W * S / 2, sh * 0.5 - (z - 1) * H * S * 0.72, W * S * z, H * S * z);
  overlays(t);
  if (!ff.stdin.write(Buffer.from(ctx.getImageData(0, 0, W * S, H * S).data.buffer))) await new Promise((r) => ff.stdin.once("drain", r));
}
ff.stdin.end(); await new Promise((r) => ff.on("close", r));
console.log("done");
