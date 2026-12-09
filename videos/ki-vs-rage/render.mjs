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
function blit(frame, spr, x, y, flip, scale, tint = 0, rot = false, k = 0.55, clip = 9999, vflip = false) {
  const C = frame.color;
  for (let j = 0; j < spr.h * scale; j++) for (let i = 0; i < spr.w * scale; i++) {
    let sx = Math.floor(i / scale), sy = Math.floor(j / scale); if (vflip) sy = spr.h - 1 - sy;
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
// the martial artist: spiky hair, teal gi, red sash. the rage brute: huge green giant, torn brown pants. Both face right.
const legs = (a, b, st) => st ? [`...${a}...${a}..`, `..${a}.....${a}.`, `..${b}.....${b}${b}`] : [`...${a}${a}..${a}${a}..`, `...${a}${a}..${a}${a}..`, `..${b}${b}${b}..${b}${b}${b}.`];
const kiRows = (st) => ["n...n.n...n.", ".n.nnnnn.nn.", "..nnnnnnnn..", "nnnnnnnnnnnn", ".nnssssnnnn.", "..sskssksn..", "...sssss....", "....sSs.....", "..tTttttTt..", ".sttTttTtts.", "bs.ttttt.sb.", "...rRrrrr...", "...tttttt...", "...tttttt...", ...legs("t", "k", st)];
const KPAL = (hair) => ({ n: hair, s: "#f2c09a", S: "#d89a6a", k: "#1a1a2a", t: "#1a9a9a", T: "#0e6a6a", r: "#d8321e", R: "#9a1a12", b: "#2a3a8a" });
const mk = (hair) => [sprite(kiRows(0), KPAL(hair)), sprite(kiRows(1), KPAL(hair))];
const KI = mk("#1a1a22"), KI_BLUE = mk("#3a8aff"), KI_SILVER = mk("#e0e8f8");
const bruteRows = (st) => ["....nnnnnnn.......", "...nnnnnnnnn......", "...ggggggggg......", "...gkkgggkkg......", "...gggwwwggg......", "....gGGGGGg.......", "..ggggggggggg.....", ".gggGggggggGggg...", "gggggGggggGggggg..", "ggVggggGGggggVgg..", "gg.gggGggGggg.gg..", "gg..ggGGGGgg..gg..", "cc..ggggggg...cc..", "GG..pppppppp..GG..",
  ...(st ? ["....ppp...ppp.....", "...ppp.....pp.....", "..ggg......ggg...."] : ["....ppp..ppp......", "....pp....pp......", "...ggg....ggg....."])];
const BPAL = { n: "#1a1a14", g: "#4aa83a", G: "#2e7a2a", V: "#3a8a2a", k: "#1a1010", w: "#ffffff", p: "#6a4a2a", c: "#3a3a44" };
const BRUTE = [sprite(bruteRows(0), BPAL), sprite(bruteRows(1), BPAL)];
function cracks(frame, x, y, scale, t) { // glowing world-breaker cracks on the skin
  const lines = [[5, 6, 1, 1], [9, 7, -1, 1], [2, 8, 0, 1], [13, 8, 0, 1], [7, 2, 1, 1], [11, 10, -1, 1]];
  const glow = Math.sin(t * 8) > 0 ? "#ffd84a" : "#ff8a1a";
  for (const [cx, cy, dx, dy] of lines) for (let k = 0; k < 2.5 * scale; k++) put(frame, x + cx * scale + dx * k * 0.5 + Math.sin(k) * 1, y + cy * scale + dy * k * 0.6, hex(glow));
}
function beam(frame, x0, y0, x1, y1, wd, t) { // energy beam: blue edge, cyan mid, white core
  const n = Math.max(1, Math.hypot(x1 - x0, y1 - y0)), nx = -(y1 - y0) / n, ny = (x1 - x0) / n;
  for (let i = 0; i <= n; i += 0.5) { const k = i / n, ww = wd * (0.85 + 0.15 * Math.sin(i * 0.4 - t * 30)); for (let q = -ww; q <= ww; q += 0.5) { const a = Math.abs(q) / ww; put(frame, x0 + (x1 - x0) * k + nx * q, y0 + (y1 - y0) * k + ny * q, hex(a < 0.35 ? "#ffffff" : a < 0.7 ? "#9ae8ff" : "#3a8aff")); } }
  disc(frame, x1, y1, Math.round(wd * 1.6), "#ffffff", "#9ae8ff");
}

// ---------- effects ----------
const IDS = ["explosions/cartoon-pow", "impacts/ground-slam", "impacts/hit-spark", "impacts/crit-hit", "explosions/small-explosion", "explosions/smoke-bomb", "explosions/big-explosion",
  "holy/sunburst", "holy/heal", "explosions/firework-burst", "explosions/dirt-explosion", "arcane/spell-charge", "lightning/plasma-ball", "lightning/zap-hit"];
const M = {}; for (const id of IDS) M[id] = await import(`${PFX}/fx/${id}.js`);
const live = [];
const fx = (id, o, from, to = Infinity, move = null) => live.push({ id, o, from, to, move, f: null });
const BLUE = ["#06101e", "#0e2a4a", "#1a5a9a", "#3a8aff", "#9ae8ff", "#e8f8ff", "#ffffff"];
const SILVER = ["#1a1a2a", "#4a4a6a", "#8a8aa8", "#c8d0e8", "#e8f0ff", "#ffffff", "#ffffff"];
const RAGE = ["#1a0404", "#5a0a0a", "#a81a1a", "#e8402a", "#ff8a3a", "#ffd84a", "#ffffff"];
const GREEN = ["#06140a", "#0e3a1a", "#1a7a3a", "#3ad86a", "#9affb0", "#e8fff0", "#ffffff"];
const ORANGE = ["#2a0a04", "#7a2a0a", "#d85a1a", "#ff8a1a", "#ffc84a", "#fff0b0", "#ffffff"];
const G = GY;
const T = { s11: w(267) };
fx("explosions/cartoon-pow", { x: 90, y: 160, text: "VS", seed: 3 }, w(16));
fx("impacts/crit-hit", { x: 64, y: G - 40, seed: 1 }, w(37));
for (let i = 0; i < 3; i++) fx("explosions/small-explosion", { x: 10 + i * 6, y: 150 - i * 30, seed: i + 2 }, w(41) + i * 0.4);
fx("explosions/dirt-explosion", { x: 20, y: G, seed: 3 }, w(44));
fx("arcane/spell-charge", { x: 30, y: G - 20, palette: BLUE, seed: 1 }, w(49), w(54));
fx("holy/sunburst", { x: 30, y: G - 24, palette: BLUE, seed: 2 }, w(53), w(55));
for (let i = 0; i < 10; i++) fx("impacts/hit-spark", { x: 110 + (i % 3) * 10, y: G - 50 + (i % 4) * 8, seed: i }, w(60) + i * 0.33);
for (let i = 0; i < 4; i++) fx("impacts/ground-slam", { x: i % 2 ? 150 : 60, y: G, seed: i + 4 }, w(74) + i * 0.45);
fx("lightning/plasma-ball", { x: 90, y: 50, palette: BLUE, seed: 2 }, w(86), w(89));
fx("explosions/big-explosion", { x: 120, y: G - 20, palette: BLUE, seed: 5 }, w(91), w(94));
fx("explosions/smoke-bomb", { x: 120, y: G, seed: 4 }, w(94));
fx("holy/heal", { x: 128, y: G - 10, palette: GREEN, seed: 2 }, w(101), w(105));
fx("arcane/spell-charge", { x: 128, y: G - 26, palette: RAGE, seed: 3 }, w(105), w(111));
fx("holy/sunburst", { x: 128, y: G - 30, palette: ORANGE, seed: 4 }, w(108), w(111));
for (let i = 0; i < 4; i++) fx("explosions/dirt-explosion", { x: 128 - i * 10, y: G, seed: i + 7 }, w(112) + i * 0.4);
fx("explosions/cartoon-pow", { x: 110, y: G - 60, text: "CLAP!", palette: ORANGE, seed: 6 }, w(119));
for (let i = 0; i < 3; i++) fx("explosions/dirt-explosion", { x: 50 - i * 18, y: G, seed: i + 11 }, w(128) + i * 0.5);
fx("arcane/spell-charge", { x: 46, y: G - 20, palette: SILVER, seed: 5 }, w(137), w(141));
fx("holy/sunburst", { x: 46, y: G - 24, palette: SILVER, seed: 6 }, w(139), w(141));
for (let i = 0; i < 5; i++) fx("impacts/hit-spark", { x: 100 + (i % 2) * 10, y: G - 40 + i * 5, seed: i + 30 }, w(150) + i * 0.3);
fx("impacts/crit-hit", { x: 110, y: G - 40, seed: 7 }, w(155));
fx("impacts/crit-hit", { x: 100, y: 40, seed: 8 }, w(164));
fx("explosions/big-explosion", { x: 100, y: G - 10, seed: 9 }, w(170), w(173));
fx("impacts/ground-slam", { x: 100, y: G, seed: 9 }, w(170));
fx("holy/sunburst", { x: 76, y: G - 50, palette: SILVER, seed: 7 }, w(204), w(207));
fx("lightning/plasma-ball", { x: 44, y: G - 26, palette: BLUE, seed: 3 }, w(219), w(231));
fx("explosions/big-explosion", { x: 160, y: 20, palette: BLUE, seed: 10 }, w(255), w(258));
fx("explosions/big-explosion", { x: 120, y: 40, seed: 11 }, w(256), w(259));
for (const [i, at] of [w(307), w(308), w(309), w(309) + 0.6].entries()) fx("explosions/firework-burst", { x: 40 + (i % 2) * 100, y: 60 + (i % 3) * 20, palette: i % 2 ? ORANGE : BLUE, seed: i + 1 }, at);

// ---------- choreography ----------
const cl = (k) => Math.min(1, Math.max(0, k));
const sm = (a, b, t) => ease(cl((t - a) / (b - a)));
function track(keys, t) { if (t <= keys[0][0]) return keys[0].slice(1); for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) { const [t0, x0, y0] = keys[i - 1], [t1, x1, y1] = keys[i]; const k = ease((t - t0) / (t1 - t0)); return [lerp(x0, x1, k), lerp(y0, y1, k)]; } return keys.at(-1).slice(1); }
// [time, x, height above ground]
const kK = [[0, 26, 0], [w(37), 26, 0], [w(38), 30, 70], [w(43), -40, 220], [w(44), 14, 0], [w(55), 14, 0], [w(56), 14, 0], [w(57), 150, 0], [w(68), 150, 0], [w(80), 150, 0], [w(84), 90, 250], [w(85), 90, 160], [w(91), 90, 160],
  [w(105), 40, 0], [w(126), 40, 0], [w(130), -10, 20], [w(134), 20, 0], [w(141), 30, 0], [w(154), 70, 0], [w(160), 70, 0], [w(161), 90, 220], [w(165), 90, 200], [w(169), 40, 0], [w(190), 50, 0],
  [w(204), 50, 0], [w(207), 30, 0], [w(231), 30, 0], [w(232), 90, 60], [w(238), 90, 60], [w(244), 90, 60], [w(267), 90, 60], [w(271), 72, 0]];
const bK = [[0, 118, 0], [w(31), 118, 0], [w(36), 50, 0], [w(37), 46, 0], [w(43), 46, 0], [w(57), 50, 0], [w(68), 50, 0], [w(69), 100, 0], [w(85), 100, 0], [w(105), 100, 0], [w(111), 100, 0], [w(117), 80, 0], [w(154), 80, 0],
  [w(155), 80, 60], [w(158), 90, 340], [w(164), 90, 340], [w(165), 80, 200], [w(169), 74, 0], [w(170), 74, -40], [w(176), 74, -40], [w(180), 74, 0], [w(190), 74, 0], [w(205), 80, 0], [w(206), 110, 0],
  [w(223), 110, 0], [w(226), 70, 70], [w(237), 70, 70], [w(244), 200, 260]];
function fighters(frame, t) {
  const step = Math.floor(t * 8) % 2;
  if (t > w(170)) { for (let i = -24; i <= 24; i++) rect(frame, 100 + i, G, 1, Math.round(Math.sqrt(576 - i * i) * 0.45), "#2a1a12"); }
  const [kx, ku] = track(kK, t), [kx0, ku0] = track(kK, t - 0.05), [bx, bu] = track(bK, t), [bx0] = track(bK, t - 0.05);
  const blue = t > w(51) && t < w(139), silver = t > w(139), wb = t > w(108);
  const bScale = wb ? lerp(3.2, 3.7, sm(w(108), w(111), t)) : 3.2, kScale = 3;
  const morph = (a, b) => t > a && t < b && Math.floor(t * 14) % 2 === 0;
  // ---- brute ----
  const bGone = t > w(244);
  const by = G - 17 * bScale - bu + (bu === 0 && Math.abs(bx - bx0) < 0.2 ? Math.round(Math.sin(t * 2) * 0.8 + 0.4) : 0);
  const bMove = Math.abs(bx - bx0) > 0.25;
  const bFlip = kx < bx;
  const bHurt = (t > w(91) && t < w(94)) || (t > w(150) && t < w(153) && step) || (t > w(155) && t < w(156)) || (t > w(204) && t < w(206)) || (t > w(238) && step);
  if (!bGone) {
    if (t > w(105) && t < w(111)) aura(frame, BRUTE[0], bx, by, bFlip, bScale, "#e8302a", 3, t);
    else if (wb) aura(frame, BRUTE[0], bx, by, bFlip, bScale, "#ff8a1a", 1, t);
    blit(frame, BRUTE[bMove ? step : 0], bx, by, bFlip, bScale, bHurt ? hex("#ffffff") : (t > w(95) && t < w(101)) ? hex("#3a3a3a") : 0, false, 0.55, t > w(170) && t < w(180) ? G : 9999);
    if (wb) cracks(frame, bx, by, bScale, t);
    if (t > w(31) && t < w(38)) { const k = sm(w(36), w(37), t); fistShape(frame, bx + (bFlip ? -8 : 60), by + 40 - k * 40, Math.round(bScale * 4), "#4aa83a", "#1a1010", "#9ae08a"); }
    if (t > w(105)) for (let i = 0; i < 4; i++) { const k = ((t * 0.9 + i * 0.25) % 1); disc(frame, bx + 8 + i * 12 + Math.sin(t * 3 + i) * 3, by + 18 - k * 26, Math.max(1, Math.round(3 - k * 2)), k < 0.5 ? "#d8d8e0" : "#9a9aa8"); }
    if (bMove && bu === 0) for (let i = 0; i < 4; i++) rect(frame, bx + 6 + i * 12 + (t * 40) % 4, G - 3 - (i % 2) * 2, 4, 3, "#a8906a");
    // fists for clap / swings / grab
    const fs = Math.round(bScale * 4);
    if (t > w(119) && t < w(122)) { const k = sm(w(119), w(120), t); fistShape(frame, bx + (bFlip ? -4 : 8 * bScale) - k * 6, by + 20, fs, "#4aa83a", "#1a1010", "#9ae08a"); fistShape(frame, bx + (bFlip ? -4 : 8 * bScale) + k * 6 + 12, by + 20, fs, "#4aa83a", "#1a1010", "#9ae08a"); if (k > 0.9) for (let r = 0; r < 3; r++) ring(frame, bx + 6, by + 24, ((t - w(120)) * 120 + r * 18) % 90 + 4, r % 2 ? "#ffffff" : "#ffd84a"); }
    if (t > w(141) && t < w(150)) { const a = Math.sin((t - w(141)) * 9); fistShape(frame, bx + (bFlip ? -10 + a * 10 : 50 + a * 10), by + 22 - a * 14, fs, "#4aa83a", "#1a1010", "#9ae08a"); }
    
  }
  // ---- martial artist ----
  let set = silver && !morph(w(139), w(141)) ? KI_SILVER : (blue && !morph(w(51), w(54))) || morph(w(139), w(141)) ? KI_BLUE : KI;
  const vanish = (t > w(55) && t < w(57)) || (t > w(160) && t < w(161)) || (t > w(231) && t < w(232));
  const kMove = Math.abs(kx - kx0) > 0.25, kFast = Math.abs(kx - kx0) > 2.5 || Math.abs(ku - ku0) > 2.5;
  let ky = G - 17 * kScale - ku + (ku === 0 && !kMove ? Math.round(Math.sin(t * 2.4) * 0.6 + 0.4) : 0);
  let kxx = kx;
  if (t > w(60) && t < w(68)) { const q = t - w(60); kxx = bx + 20 + Math.sin(q * 9) * 34; ky = G - 48 - Math.abs(Math.sin(q * 5)) * 24; }
  if (t > w(69) && t < w(80)) { const ph = t > w(74) ? Math.sin((t - w(74)) * 7) : 0; kxx = bx + 10 + ph * 40; ky = G - 70 + Math.abs(ph) * 30; }
  if (t > w(141) && t < w(150)) { kxx = kx + Math.sin((t - w(141)) * 9 + 1.5) * 16; }
  if (t > w(191) && t < w(204)) { kxx = bx + 12 - (bFlip ? 30 : -30); ky = G - 46 - 20; }
  const kFlip = bx < kxx;
  const wounded = t > w(267);
  const kTint = (t > w(37) && t < w(38)) || (t > w(74) && t < w(80) && step) || (t > w(119) && t < w(121)) || (t > w(194) && t < w(204) && step) ? hex("#ffffff") : wounded ? hex("#5a3a3a") : 0;
  if (!vanish) {
    if (kFast) for (let g = 3; g >= 1; g--) { const [gx, gu] = track(kK, t - g * 0.04); blit(frame, set[1], gx, G - 51 - gu, kFlip, kScale, hex(silver ? "#c8d0e8" : blue ? "#3a8aff" : "#5a5a6a"), false, 0.75); }
    if (blue) aura(frame, set[0], kxx, ky, kFlip, kScale, "#3a8aff", t < w(55) ? 3 : 2, t);
    if (silver) aura(frame, set[0], kxx, ky, kFlip, kScale, "#e0e8f8", t < w(142) ? 3 : 1, t);
    if (morph(w(49), w(54)) || morph(w(137), w(141)) || morph(w(204), w(207))) for (let r = 0; r < 3; r++) ring(frame, kxx + 18, ky + 21, ((t * 60 + r * 12) % 36) + 4, r % 2 ? "#ffffff" : silver ? "#e0e8f8" : "#3a8aff");
    const held = t > w(69) && t < w(80);
    blit(frame, set[kMove ? step : 0], kxx, ky, kFlip, kScale, kTint, false, 0.55, 9999, held);
    if (!held && ((t > w(60) && t < w(68)) || (t > w(150) && t < w(154)) || (t > w(154) && t < w(155)))) { const ph = Math.floor(t * 9) % 3, f = kFlip ? -1 : 1; if (ph === 0) fistShape(frame, kxx + 18 + f * 24, ky + 26, 7, "#f2c09a", "#1a1010", "#ffffff"); else if (ph === 1) rect(frame, kxx + 18 + f * 16, ky + 40, 16 * f > 0 ? 16 : 16, 5, "#1a9a9a", "#1a1010"); }
    if (kMove && ku === 0) for (let i = 0; i < 3; i++) rect(frame, kxx + 8 + i * 9 + (t * 40) % 4, G - 2 - (i % 2) * 2, 3, 2, "#a8906a");
    if (blue || silver) for (let i = 0; i < 5; i++) { const fl = 6 + ((t * 30 + i * 7) % 8); for (let j = 0; j < fl; j++) put(frame, kxx + 6 + i * 6 + Math.sin(j * 0.6 + t * 9 + i) * 1.2, ky - j, hex(silver ? "#ffffff" : "#9ae8ff")); }
  } else for (let i = 0; i < 6; i++) put(frame, kx + 18 + Math.cos(i + t * 20) * 8, G - 30 - ku + Math.sin(i + t * 20) * 8, hex("#ffffff"));
  if (t > w(191) && t < w(204)) { const sq = Math.sin(t * 10) * 2, fs2 = Math.round(bScale * 4) + 4; fistShape(frame, kxx - 2 + sq, ky + 26, fs2, "#4aa83a", "#1a1010", "#9ae08a"); fistShape(frame, kxx + 38 - sq, ky + 26, fs2, "#4aa83a", "#1a1010", "#9ae08a"); }
  // beams
  if (t > w(89) && t < w(91)) beam(frame, kx + 18, G - 17 * kScale - ku + 30, bx + 26, G - 30, 4, t);
  if (t > w(238) && t < w(244)) { const [bbx, bbu] = track(bK, t); beam(frame, kx + 36, G - 51 - ku + 26, bbx + 24, G - 50 - bbu + 20, 6, t); }
  if (t >= w(244) && t < w(256)) { const k = sm(w(244), w(255), t); beam(frame, kx + 36, G - 51 - ku + 26, lerp(200, 170, k), lerp(-40, 20, k), 6 * (1 - k * 0.5), t); }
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
  { t0: 0.3, t1: w(17), text: ["GOKU", "VS", "HULK"], size: 66, color: "#ffd24a" },
  { t0: w(51), t1: w(56), text: ["SUPER", "SAIYAN BLUE"], size: 50, color: "#3a8aff" },
  { t0: w(89), t1: w(92), text: ["KAMEHAMEHA"], size: 52, color: "#9ae8ff" },
  { t0: w(108), t1: w(112), text: ["WORLD", "BREAKER!"], size: 58, color: "#ff8a1a" },
  { t0: w(138), t1: w(143), text: ["ULTRA", "INSTINCT"], size: 58, color: "#e0e8f8" },
  { t0: w(238), t1: w(241), text: ["KAMEHAMEHA!"], size: 58, color: "#9ae8ff" },
  { t0: w(306), t1: w(307), text: ["K.O.!"], size: 96, color: "#ff4a3a" },
  { t0: w(307), t1: 999, text: ["WINNER!"], size: 80, color: "#ffd24a" },
];
const STATS = [["STRENGTH", 4, 5], ["SPEED", 5, 3], ["DURABILITY", 4, 5], ["HEALING", 2, 5], ["TECHNIQUE", 5, 2], ["RANGED", 5, 2]];
const full = createCanvas(W * S, H * S), ctx = full.getContext("2d"), small = createCanvas(W, H), sctx = small.getContext("2d");
ctx.imageSmoothingEnabled = false;
function wrap(text, max) { const out = []; let line = ""; for (const s of text.split(" ")) { const tr = line ? line + " " + s : s; if (ctx.measureText(tr).width > max && line) { out.push(line); line = s; } else line = tr; } out.push(line); return out; }
function shadowText(s, x, y, color) { ctx.fillStyle = "#1a0e14"; ctx.fillText(s, x + 6, y + 6); ctx.fillStyle = color; ctx.fillText(s, x, y); }
const BUBBLES = [{ t0: w(19), t1: w(25), x: 270, y: 1080, text: ["YOUR ENERGY KEEPS", "GETTING STRONGER!"] }, { t0: w(29), t1: w(31), x: 760, y: 1020, text: ["SMASH!!"] }, { t0: w(184), t1: w(190), x: 640, y: 1020, text: ["STRONGEST", "THERE IS!"] }];
function overlays(t) {
  for (const b of BUBBLES) if (t >= b.t0 && t < b.t1) { const pop = Math.min(1, (t - b.t0) / 0.15); ctx.font = "30px Pixel"; const bw = Math.max(...b.text.map((q) => ctx.measureText(q).width)) + 60, bh = b.text.length * 48 + 34, bx = Math.min(1060 - bw / 2, Math.max(20 + bw / 2, b.x)); ctx.save(); ctx.translate(bx, b.y); ctx.scale(pop, pop); ctx.fillStyle = "#ffffff"; ctx.strokeStyle = "#1a1010"; ctx.lineWidth = 6; ctx.fillRect(-bw / 2, -bh, bw, bh); ctx.strokeRect(-bw / 2, -bh, bw, bh); ctx.beginPath(); ctx.moveTo(b.x - bx - 20, -3); ctx.lineTo(b.x - bx + 10, 50); ctx.lineTo(b.x - bx + 30, -3); ctx.fill(); ctx.font = "30px Pixel"; ctx.fillStyle = "#1a1010"; ctx.textAlign = "center"; ctx.textBaseline = "top"; b.text.forEach((s, i) => ctx.fillText(s, 0, -bh + 20 + i * 48)); ctx.restore(); }
  if (t > w(257) && t < w(261)) { ctx.fillStyle = "rgba(0,0,0,0.55)"; ctx.fillRect(0, 0, W * S, H * S); }
  ctx.textAlign = "center"; ctx.textBaseline = "top";
  for (const ti of titles) if (t >= ti.t0 && t < ti.t1) { const k = Math.min(1, (t - ti.t0) / 0.25); ctx.font = `${Math.round(ti.size * (1.4 - 0.4 * k))}px Pixel`; ti.text.forEach((s, i) => shadowText(s, 540, 150 + i * ti.size * 1.35, ti.color)); }
  if (t >= w(275) && t < w(306)) {
    const k = Math.min(1, (t - w(275)) / 0.4);
    ctx.globalAlpha = k; ctx.fillStyle = "rgba(14,8,20,0.9)"; ctx.fillRect(60, 300, 960, 1080); ctx.strokeStyle = "#ffd24a"; ctx.lineWidth = 8; ctx.strokeRect(60, 300, 960, 1080);
    ctx.font = "40px Pixel"; shadowText("GOKU  VS  HULK", 540, 340, "#ffd24a");
    STATS.forEach(([name, a, b], i) => { const y = 440 + i * 140, g = Math.min(1, Math.max(0, (t - w(276) - i * 0.4) / 0.5)); ctx.font = "30px Pixel"; ctx.fillStyle = "#ffffff"; ctx.fillText(name, 540, y); ctx.fillStyle = "#e0702a"; ctx.fillRect(520 - a * 80 * g, y + 46, a * 80 * g, 36); ctx.fillStyle = "#ffd24a"; ctx.fillRect(560, y + 46, b * 80 * g, 36); });
    ctx.font = "20px Pixel"; ctx.fillStyle = "#b8b0c8"; ctx.fillText("QUALITATIVE MATCHUP, NOT IN-GAME STATS", 540, 1310); ctx.globalAlpha = 1;
  }
  if (t > w(307)) { ctx.fillStyle = "rgba(10,8,20,0.85)"; ctx.fillRect(110, 470, 860, 116); ctx.font = "22px Pixel"; ctx.fillStyle = "#d8d0e8"; ctx.fillText("HYPOTHETICAL: SUPER-ERA GOKU VS WORLD-", 540, 330 + 160); ctx.fillText("BREAKER HULK, NO COSMIC VARIANTS", 540, 366 + 160); }
  const cue = cues.find((c) => t >= c.start && t < c.end);
  if (cue) { ctx.font = "40px Pixel"; const lines = wrap(cue.text.toUpperCase(), 960), h = lines.length * 56 + 34, y0 = 1580; ctx.fillStyle = "rgba(10,8,20,0.82)"; ctx.fillRect(40, y0, 1000, h); ctx.strokeStyle = "#ffd24a"; ctx.lineWidth = 6; ctx.strokeRect(40, y0, 1000, h); lines.forEach((s, i) => { ctx.fillStyle = "#ffffff"; ctx.fillText(s, 540, y0 + 22 + i * 56); }); }
}
const SHAKES = [w(37), w(41), w(74), w(75), w(76), w(77), w(91), w(112), w(120), w(128), w(155), w(164), w(170), w(204), w(238), w(255)];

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
