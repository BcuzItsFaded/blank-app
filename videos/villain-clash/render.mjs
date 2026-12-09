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
function arena(sunset) {
  const bg = new Uint32Array(W * H);
  const sky0 = hex(sunset ? "#3a0a12" : "#120a1c"), sky1 = hex(sunset ? "#ff6a2a" : "#4a1a22");
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let c = mix(sky0, sky1, Math.min(1, Math.floor((y / GY) * 6 + by(x, y)) / 5));
    // back wall of castle bricks in the upper-middle
    if (y > 60 && y < GY && (x < 30 || x > 150 || y > 150)) {
      const row = Math.floor(y / 6), off = row % 2 ? 6 : 0;
      c = (y % 6 === 0 || (x + off) % 12 === 0) ? hex("#1a1018") : mix(hex("#3a2228"), hex("#2a181e"), ((x * 7 + row * 3) % 5) / 5);
    }
    bg[y * W + x] = c;
  }
  // brick platform
  for (let y = GY; y < GY + 30; y++) for (let x = PL; x < PR; x++) {
    const gy = y - GY, row = Math.floor(gy / 6), off = row % 2 ? 6 : 0;
    bg[y * W + x] = gy === 0 ? hex("#f0a86a") : (gy % 6 === 0 || (x + off) % 12 === 0) ? hex("#3a1a10") : hex(gy < 6 ? "#c86a3a" : "#a2502a");
  }
  return bg;
}
const BG = arena(false), BG_END = arena(true);
function lava(frame, t) {
  for (let y = GY + 30; y < H; y++) for (let x = 0; x < W; x++) frame.color[y * W + x] = 0; // drawn below
  for (let x = 0; x < W; x++) {
    const top = (x < PL || x >= PR ? GY + 18 : GY + 30) + Math.round(Math.sin(x * 0.2 + t * 2.4) * 1.5);
    for (let y = top; y < H; y++) {
      const k = (Math.sin(x * 0.13 + y * 0.3 - t * 1.7) + Math.sin(x * 0.05 - t)) * 0.5;
      const c = y - top < 2 ? "#ffe26b" : k > 0.5 ? "#ff8a2a" : k > -0.2 ? "#e2481e" : "#a8201a";
      frame.color[y * W + x] = hex(c);
      if (y - top < 3) frame.light[y * W + x] = hex("#402008");
    }
  }
}

// ---------- original fighters (richer sprites) ----------
function sprite(rows, pal) {
  const h = rows.length, wd = Math.max(...rows.map((r) => r.length)), px = new Uint32Array(wd * h);
  rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== "." && pal[ch]) px[y * wd + x] = hex(pal[ch]); }));
  return { w: wd, h, px };
}
const BP = { w: "#f4f0e0", r: "#d8321e", R: "#8a1a12", y: "#f2b83a", Y: "#c8861a", k: "#1a1010", g: "#2e9a4a", G: "#1e6a32", n: "#f6dca0", c: "#4a4a58", e: "#ffffff" };
const beastRows = (st) => [
  "...w..........w...", "...ww........ww...", "...wwrrrrrrrrww...", "..rrrrrrrrrrrrrr..", "..rrRyyyyyyyyRrr..", "..rRyewkyykweyRr..",
  "..rrRyyyyyyyyRrr..", "...rRyyynnyyyRr...", "....yyywwwwyyy....", "..gg.yyyyyyyy.gg..", ".gwgg.YyyyyY.ggwg.", "gwggggyyyyyyggggwg",
  "gggGgnnnnnnnnGgggg", "cccGgnnnnnnnnGgccc", "yyy.GnnnnnnnnG.yyy", "yyy..nnnnnnnn..yyy", "yyy..yyyyyyyy..yyy",
  ...(st ? ["....yyyy....yyyy..", "...kkkkk...kkkkk.."] : ["...yyyy....yyyy...", "..kkkkk....kkkkk.."]),
];
const BEAST = [sprite(beastRows(0), BP), sprite(beastRows(1), BP)];
const DP = { s: "#f2c09a", p: "#7a3ab8", P: "#4a2080", g: "#c8d8e8", G: "#3a6a8a", y: "#ffe04a", w: "#ffffff", k: "#1a1010", r: "#e03a2a", o: "#e8a02a", b: "#2a1a10" };
const DOC = sprite([
  "....ssssss....", "...ssssssss...", "..ssssssssss..", ".gggggggggggg.", ".gGyyGggGyyGg.", ".gGyyGggGyyGg.",
  "..ssssssssss..", "..sswwwwwwss..", "..wwwwwwwwww..", "...wwwwwwww...", "..pppprrpppp..", ".pppPPrrPPppp.",
  "pppppPrrPpppp.", "ppoppppppppopp", ".pp........pp.", ".kk........kk.",
], DP);
const BOT = sprite([
  "b...........", "bb..........", ".bb.bbbb....", "..bbbbBBbb..", "..bbbBBrrbb.", "...bbbBBbbb.", "....bbbbbb..", "...bbbBbbb..", "..bbb..bbb..", "..kk....kk.."
], { b: "#4a74e0", B: "#b8d0ff", r: "#ff3a3a", k: "#2a2a44" });
function ball(frame, cx, cy, t) { // spinning spiked ball + speed streaks
  for (let a = 0; a < 8; a++) { const an = a * Math.PI / 4 + t * 25; for (let r = 5; r < 10; r++) { const X = Math.round(cx + Math.cos(an) * r), Y = Math.round(cy + Math.sin(an) * r); if (X >= 0 && X < W && Y >= 0 && Y < H) frame.color[Y * W + X] = hex(r < 8 ? "#4a74e0" : "#b8d0ff"); } }
  for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) if (i * i + j * j <= 36) { const X = Math.round(cx + i), Y = Math.round(cy + j); if (X >= 0 && X < W && Y >= 0 && Y < H) frame.color[Y * W + X] = hex(i * i + j * j > 25 ? "#2a3a8a" : (i + j < 0 ? "#b8d0ff" : "#4a74e0")); }
  rect(frame, cx - 2, cy - 1, 4, 2, "#ff3a3a");
}
const BADNIK = sprite(["...aaaa...", "..aaaaaa..", ".aarraraa.", ".aaaaaaaa.", "aaaaaaaaaa", ".a.aaaa.a.", ".k......k."], { a: "#8a96a8", r: "#ff5a3a", k: "#2a2a34" });
const KOOPA = sprite(["..yy.....", ".yyyy.gg.", "ggggg.gG.", "gwgwgyyy.", "ggggyyyk.", ".yy..yy.."], { y: "#f2c43a", g: "#3aa84a", G: "#1e6a32", w: "#f4f0e0", k: "#1a1010" });
function blit(frame, spr, x, y, flip, scale, tint = 0, rot = false) {
  const C = frame.color;
  for (let j = 0; j < spr.h * scale; j++) for (let i = 0; i < spr.w * scale; i++) {
    let sx = Math.floor(i / scale), sy = Math.floor(j / scale);
    if (rot) sy = spr.h - 1 - sy;
    let c = spr.px[sy * spr.w + (flip ? spr.w - 1 - sx : sx)];
    if (!c) continue;
    if (tint) c = mix(c, tint, 0.55);
    const X = Math.round(x + i), Y = Math.round(y + j);
    if (X >= 0 && X < W && Y >= 0 && Y < H) C[Y * W + X] = c;
  }
}
function rect(frame, x, y, wd, ht, c, c2) { for (let j = 0; j < ht; j++) for (let i = 0; i < wd; i++) { const X = Math.round(x + i), Y = Math.round(y + j); if (X >= 0 && X < W && Y >= 0 && Y < H) frame.color[Y * W + X] = hex(c2 && (i === 0 || j === 0 || i === wd - 1 || j === ht - 1) ? c2 : c); } }
function bricks(frame, x, y, cols, rows) { for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) rect(frame, x + c * 8, y + r * 6, 8, 6, "#c86a3a", "#3a1a10"); }
function pod(frame, x, y, tint) { // hover pod: glass dome with the doc, red-rimmed saucer, thruster
  rect(frame, x + 3, y - 14, 22, 15, "#9ad8f0", "#2a3a4a"); blit(frame, DOC, x + 6, y - 16, false, 1.1, tint ? hex(tint) : 0);
  rect(frame, x - 2, y, 32, 8, tint || "#d0d8e4", "#2a2a34"); rect(frame, x + 2, y + 8, 24, 4, "#e03a2a", "#2a1a1a"); rect(frame, x + 10, y + 12, 8, 3, "#ffd24a", null);
}
function mech(frame, x, y, armOn, hurt, cockpit, lift) { // big grey-red walker, 44 x 56
  const c = hurt ? "#ffffff" : "#c0c8d4", d = "#2a2a34";
  rect(frame, x + 6, y + 40, 12, 16, "#6a7280", d); rect(frame, x + 26, y + 40, 12, 16, "#6a7280", d); rect(frame, x + 3, y + 54, 16, 4, "#3a3a44", d); rect(frame, x + 23, y + 54, 16, 4, "#3a3a44", d);
  rect(frame, x, y + 12, 44, 30, c, d); rect(frame, x + 12, y + 18, 20, 10, "#e03a2a", "#2a1a1a"); rect(frame, x + 16, y + 31, 12, 5, "#ffd24a", d);
  rect(frame, x + 8, y, 28, 14, "#9ad8f0", d); if (cockpit) blit(frame, DOC, x + 14, y - 2, false, 1.1, 0);
  rect(frame, x - 12, y + 14, 12, 22, "#8a92a0", d); rect(frame, x - 14, y + 34, 16, 6, "#6a7280", d);
  if (armOn) { rect(frame, x + 44, y + 14, 12, 22, "#8a92a0", d); rect(frame, x + 42, y + 34, 16, 6, "#6a7280", d); }
}
function fort(frame, cx, y, t, flash) { // floating spiked castle with a snarling face
  const c = flash ? "#ffffff" : "#8a5a9a", c2 = flash ? "#ffffff" : "#a87ab8", o = "#2a1030";
  rect(frame, cx - 46, y + 14, 92, 28, c, o); rect(frame, cx - 52, y, 16, 34, c2, o); rect(frame, cx + 36, y, 16, 34, c2, o);
  for (let i = 0; i < 3; i++) { rect(frame, cx - 52 + i * 6, y - 4, 4, 4, c2, o); rect(frame, cx + 36 + i * 6, y - 4, 4, 4, c2, o); }
  rect(frame, cx - 26, y - 14, 8, 14, "#f4f0e0", o); rect(frame, cx + 18, y - 14, 8, 14, "#f4f0e0", o);
  rect(frame, cx - 22, y + 4, 44, 10, "#d8321e", o);
  rect(frame, cx - 20, y + 20, 10, 7, "#ffe04a", "#1a1010"); rect(frame, cx + 10, y + 20, 10, 7, "#ffe04a", "#1a1010"); rect(frame, cx - 6, y + 28, 12, 4, "#1a1010");
  for (let i = 0; i < 8; i++) rect(frame, cx - 20 + i * 5, y + 33, 3, 6, "#ffffff", o);
  for (let i = 0; i < 14; i++) rect(frame, cx - 46 + i * 7, y + 43 + Math.sin(t * 8 + i) * 2, 5, 5, "#ff7a1a", null);
}
function icon(frame, kind, x, y) {
  const P = { flower: [".ooo.", "owwwo", ".ooo.", "..g..", "ggggg"], star: ["..y..", ".yyy.", "yykyy", ".yyy.", "y...y"] }[kind];
  const C = { w: "#ffffff", y: "#ffd24a", o: "#ff8a2a", g: "#3fae3a", k: "#1a1010" };
  P.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== ".") rect(frame, x + i * 2, y + j * 2, 2, 2, C[ch]); }));
}

// ---------- effects ----------
const IDS = ["explosions/cartoon-pow", "impacts/ground-slam", "impacts/blunt-hit", "impacts/hit-spark", "impacts/crit-hit", "fire/fireball",
  "explosions/small-explosion", "explosions/smoke-bomb", "explosions/big-explosion", "holy/sunburst", "pickups/collect-burst", "spawn/poof",
  "explosions/firework-burst", "explosions/dirt-explosion", "arcane/magic-circle-cast", "shadow/black-hole", "arcane/time-stop", "arcane/arcane-beam", "shadow/dark-explosion", "projectiles/rocket", "lightning/zap-hit"];
const M = {}; for (const id of IDS) M[id] = await import(`${PFX}/fx/${id}.js`);
const live = [];
const fx = (id, o, from, to = Infinity, move = null) => live.push({ id, o, from, to, move, f: null });
const ARC = ["#10061e", "#2a1050", "#5a2a9a", "#9a5ae0", "#d8a8ff", "#f4e4ff", "#ffffff"];
const BEAM = ["#2a0a10", "#8a1a2a", "#e0402a", "#ff9a3a", "#ffe08a", "#ffffff"];
const GOLD = ["#3a1a04", "#7a4a0a", "#c88a1a", "#ffc23d", "#ffe58a", "#fff6cf", "#ffffff"];
const T = { s11: w(262) };
const G = GY;
const BEAST_CX = 104; // fighting position (centre)
const MECH_X = 128, POD_HOVER = [146, 72];
fx("explosions/cartoon-pow", { x: 90, y: 150, text: "VS", seed: 3 }, w(25));
fx("explosions/smoke-bomb", { x: 160, y: GY, seed: 2 }, w(36));
fx("explosions/big-explosion", { x: 150, y: 110, seed: 1 }, w(37), w(39));
fx("explosions/small-explosion", { x: 150, y: GY - 10, seed: 5 }, w(40));
for (let i = 0; i < 5; i++) fx("projectiles/rocket", { x: 136, y: 120 + i * 4, flip: true, seed: i }, w(72) + i * 0.3, w(72) + i * 0.3 + 0.8, { x0: 136, y0: 120 + i * 4, x1: 22 + i * 22, y1: 78 + (i % 2) * 14, d: 0.8 });
for (let i = 0; i < 4; i++) fx("explosions/small-explosion", { x: 22 + i * 28, y: 78 + (i % 2) * 14, seed: i + 2 }, w(75) + i * 0.4);
for (let i = 0; i < 10; i++) fx("fire/fireball", { x: 124, y: GY - 34, seed: i, radius: 4 }, w(84) + i * 0.5, w(84) + i * 0.5 + 0.6, { x0: 124, y0: GY - 34 + (i % 3) * 2, x1: 176, y1: GY - 18, d: 0.6 });
fx("explosions/dirt-explosion", { x: 110, y: GY, seed: 4 }, w(90));
for (const [i, k] of [103, 105, 107, 109].entries()) fx("impacts/hit-spark", { x: BEAST_CX - 20 + i * 14, y: GY - 28 + (i % 2) * 8, seed: i + 1 }, w(k));
fx("impacts/blunt-hit", { x: 30, y: GY - 22, seed: 5 }, w(117));
fx("explosions/dirt-explosion", { x: 18, y: GY, seed: 6 }, w(117) + 0.1);
fx("arcane/magic-circle-cast", { x: BEAST_CX, y: GY - 24, palette: ARC, seed: 1 }, w(137), w(146));
fx("spawn/poof", { x: 90, y: GY - 40, seed: 3 }, w(145));
fx("holy/sunburst", { x: 84, y: GY - 50, palette: ARC, seed: 2 }, w(145), w(148));
fx("impacts/ground-slam", { x: 84, y: GY, seed: 7 }, w(147));
fx("explosions/small-explosion", { x: 140, y: GY - 60, palette: BEAM, seed: 8 }, w(154));
fx("spawn/poof", { x: 146, y: 150, seed: 4 }, w(161));
fx("explosions/big-explosion", { x: 150, y: GY - 28, seed: 6 }, w(163), w(166));
fx("shadow/black-hole", { x: 140, y: 96, seed: 2 }, w(168), w(190));
fx("arcane/time-stop", { x: 90, y: 150, palette: ARC, seed: 3 }, w(171), w(186));
fx("pickups/collect-burst", { x: 64, y: GY - 14, palette: GOLD, seed: 5 }, w(197));
fx("explosions/cartoon-pow", { x: 90, y: 90, text: "WONDER!", palette: GOLD, seed: 9 }, w(197));
fx("arcane/magic-circle-cast", { x: 90, y: 140, palette: GOLD, seed: 4 }, w(199), w(210));
fx("shadow/dark-explosion", { x: 124, y: 96, seed: 3 }, w(217));
fx("explosions/big-explosion", { x: 124, y: 96, seed: 6 }, w(218), w(221));
for (let i = 0; i < 4; i++) fx("lightning/zap-hit", { x: 142 + (i % 2) * 6, y: 90 + i * 6, seed: i }, w(221) + i * 0.8);
fx("arcane/arcane-beam", { x: 140, y: 82, flip: true, palette: BEAM, seed: 2 }, w(235), w(238) + 0.6);
fx("impacts/crit-hit", { x: 96, y: 100, seed: 3 }, w(238));
fx("impacts/crit-hit", { x: 130, y: 84, seed: 4 }, w(245));
for (let i = 0; i < 6; i++) fx("fire/fireball", { x: 90, y: 112, seed: i, radius: 5 }, w(249) + i * 0.5, w(249) + i * 0.5 + 0.6, { x0: 100, y0: 112, x1: 146, y1: 80, d: 0.6 });
fx("explosions/big-explosion", { x: 146, y: 80, seed: 9 }, w(257), w(260));
fx("explosions/small-explosion", { x: 134, y: 74, seed: 10 }, w(256)); fx("explosions/small-explosion", { x: 158, y: 88, seed: 11 }, w(257) + 0.2);
fx("explosions/smoke-bomb", { x: 90, y: GY, seed: 3 }, w(261));
for (const [i, at] of [w(305), w(306), w(308), w(309)].entries()) fx("explosions/firework-burst", { x: 40 + (i % 2) * 100, y: 60 + (i % 3) * 20, palette: i % 2 ? GOLD : undefined, seed: i + 1 }, at);

// ---------- choreography ----------
const cl = (k) => Math.min(1, Math.max(0, k));
const sm = (a, b, t) => ease(cl((t - a) / (b - a)));
function beastScale(t) { if (t < w(142)) return 2.5; if (t < w(146)) return lerp(2.5, 5, sm(w(142), w(146), t)); if (t < w(171)) return 5; if (t < w(186)) return lerp(5, 2.2, sm(w(171), w(186), t)); return 2.5; }
function beastCX(t) { if (t < w(79)) return 48; if (t < w(83)) return lerp(48, BEAST_CX, sm(w(79), w(83), t)); if (t < w(142)) return BEAST_CX; if (t < w(146)) return lerp(BEAST_CX, 84, sm(w(142), w(146), t)); if (t < w(171)) return 84; if (t < w(186)) return lerp(84, 130, sm(w(171), w(186), t)); return lerp(130, 96, sm(w(186), w(190), t)); }
const mechX = (t) => t < w(36) ? 200 : t < w(42) ? lerp(200, MECH_X, sm(w(36), w(42), t)) : MECH_X;
function fighters(frame, t) {
  const step = Math.floor(t * 7) % 2, bob = Math.sin(t * 3) * 3;
  if (t >= T.s11) {
    const k = sm(w(262), w(268), t);
    blit(frame, BEAST[k < 1 ? step : 0], lerp(40, 66, k) - 8, G - 18 * 3.2, false, 3.2, hex("#6a3a3a") * (k < 1 ? 0 : 0));
    if (t > w(272)) icon(frame, "star", 150, G - 40 - Math.abs(Math.sin(t * 3)) * 6);
    return;
  }
  const beastNow = t < w(199) || t > w(255), fortNow = t >= w(199) && t <= w(255);
  // --- left side cast ---
  if (t > w(54) && t < w(147)) {
    const k = sm(w(54), w(60), t), ret = t > w(126) ? sm(w(126), w(132), t) * -50 : 0;
    blit(frame, BEAST[0], lerp(-24, 2, k) + ret, G - 18 * 1.1, false, 1.1, 0);
    for (let i = 0; i < 2; i++) blit(frame, KOOPA, lerp(-30, 14 + i * 9, k) + ret, G - 6 * 1.6 - 1, false, 1.6, 0);
    if (t > w(64)) { const y = 56 + Math.sin(t * 4) * 3; rect(frame, 14, y, 14, 10, "#5a3ab8", "#1a1030"); rect(frame, 18, y + 10, 8, 6, "#f2c09a", "#1a1030"); rect(frame, 12, y - 5, 18, 5, "#2a1a6a", "#1a1030"); }
    if (t > w(67)) for (let i = 0; i < 3; i++) blit(frame, KOOPA, 36 + i * 9, 52 + i * 4 + Math.sin(t * 5 + i) * 2, false, 1.2, [hex("#ff6a6a"), hex("#6aff9a"), hex("#6a9aff")][i]);
  }
  // airships
  if (t > w(62) && t < w(78)) for (let i = 0; i < 4; i++) { if (t > w(75) + i * 0.4) continue; const yy = 70 + (i % 2) * 14 + Math.sin(t * 3 + i) * 2; rect(frame, 8 + i * 26, yy, 24, 9, "#8a5a2a", "#2a1a10"); rect(frame, 14 + i * 26, yy - 12, 3, 12, "#f4f0e0"); rect(frame, 17 + i * 26, yy - 12, 8, 6, "#d8321e"); }
  // wall
  if (t < w(118)) { if (t < w(117)) bricks(frame, 2, G - 36, 3, 6); else for (let i = 0; i < 10; i++) { const k = (t - w(117)) * 1.6; rect(frame, 14 + k * 24 * (1 + i % 3) - 12, G - 36 + i * 3 + k * k * 30, 6, 5, "#c86a3a", "#3a1a10"); } }
  // badniks (stomped by the charge)
  const bx0 = beastCX(t) - 8 * beastScale(t);
  if (t > w(46) && t < w(147)) for (let i = 0; i < 6; i++) {
    const k = sm(w(46) + i * 0.15, w(50) + i * 0.15, t), tx = 66 + i * 9, x = lerp(190, tx, k);
    const dead = t > w(83) && bx0 + 40 > tx + 4;
    if (dead) rect(frame, tx, G - 3, 14, 3, "#6a7280", "#2a2a34"); else blit(frame, BADNIK, x, G - 7 * 1.6, true, 1.6, 0);
  }
  // reinforcements flood in
  if (t > w(121) && t < w(147)) for (let i = 0; i < 9; i++) {
    const k = sm(w(122) + i * 0.3, w(126) + i * 0.3, t), tx = 70 + i * 11, x = lerp(190, tx, k), air = i % 3 === 2;
    blit(frame, i % 2 ? BADNIK : BOT, x, (air ? G - 40 : G - 14) + (air ? Math.sin(t * 5 + i) * 3 : 0), true, 1.4, t > w(219) ? 0 : 0);
  }
  // the speed bot (drawn last so it stays in front)
  const drawBot = () => { if (t > w(52) && t < w(119)) {
    let bx, by_, flip = true;
    if (t < w(100)) { bx = lerp(190, 114, sm(w(52), w(54), t)); by_ = G - 8 * 2; }
    else if (t < w(111)) { const q = t - w(100); bx = 90 + 46 * Math.sin(q * 5.2); by_ = G - 16 - 14 * Math.abs(Math.sin(q * 2.6)); flip = Math.cos(q * 5.2) < 0; }
    else if (t < w(115)) { bx = beastCX(t) + 6; by_ = G - 56 + Math.sin(t * 20) * 2; }
    else { const k = sm(w(115), w(117), t); bx = lerp(beastCX(t), 20, k); by_ = lerp(G - 56, G - 34, k) - Math.sin(k * Math.PI) * 14; flip = false; }
    if (t >= w(100) && t < w(111)) { for (let k = 1; k < 5; k++) rect(frame, bx + 8 + (flip ? 14 : -14) * k * 0.7, by_ + 8 - 1, 8, 2, "#8ab0ff"); ball(frame, bx + 8, by_ + 8, t); }
    else blit(frame, BOT, bx, by_, flip, 2, 0);
  } };
  // doc's mech
  const mx = mechX(t), lift = t > w(150) && t < w(154) ? -sm(w(150), w(152), t) * 18 : 0;
  if (t > w(34) && t < w(163)) {
    const hurt = (t > w(150) && t < w(151)) || (t > w(154) && t < w(155));
    mech(frame, mx, G - 58 + lift + (t < w(42) ? Math.abs(Math.sin(t * 6)) * -3 : 0), t < w(154), hurt, t > w(40) && t < w(161));
  }
  if (t > w(154) && t < w(160)) { const k = t - w(154); rect(frame, 160 + k * 8, G - 50 + k * k * 24, 12, 22, "#8a92a0", "#2a2a34"); }
  // the doc's hover pod
  let pp = null;
  if (t < w(38)) pp = [132, 56 + bob];
  else if (t < w(41)) pp = [lerp(132, mx + 8, sm(w(38), w(41), t)), lerp(56, G - 66, sm(w(38), w(41), t))];
  else if (t >= w(161) && t < w(246)) {
    const a = sm(w(161), w(165), t), b = sm(w(188), w(194), t);
    pp = [lerp(lerp(mx + 8, 150, a), POD_HOVER[0], b), lerp(lerp(G - 70, 36, a), POD_HOVER[1], b) + bob * (a > 0.9 ? 1 : 0)];
  }
  const glitch = t > w(219) && t < w(255) && Math.floor(t * 10) % 3 === 0, crushed = t > w(245);
  if (pp && !(t > w(40) && t < w(161))) pod(frame, pp[0] + (crushed ? Math.sin(t * 40) * 1.5 : 0), pp[1], crushed || glitch ? "#ff6a6a" : null);
  // time eater machine
  if (t > w(168) && t < w(190)) { const r = 12 + Math.sin(t * 6) * 2; for (let a = 0; a < 6; a++) rect(frame, 140 + Math.cos(a + t * 3) * r, 62 + Math.sin(a + t * 3) * r * 0.6, 4, 4, "#d8a8ff"); rect(frame, 128, 54, 24, 8, "#2a1a4a", "#9a5ae0"); }
  // wonder flower
  if (t > w(191) && t < w(197)) icon(frame, "flower", 60, G - 14 - sm(w(191), w(195), t) * 14);
  // fortress form / beast
  if (fortNow) {
    const rise = sm(w(199), w(203), t), lunge = t > w(211) ? (t < w(216) ? sm(w(211), w(214), t) * 22 : t < w(239) ? lerp(22, 14, sm(w(216), w(220), t)) : lerp(14, 30, sm(w(239), w(245), t))) : 0;
    fort(frame, 90 + lunge, lerp(G - 20, 96, rise) + Math.sin(t * 2) * 3, t, (t > w(236) && t < w(237) + 0.2) || (t > w(244) && t < w(246)));
  }
  if (beastNow) {
    const s = beastScale(t), cx = beastCX(t), pull = t > w(171) && t < w(186) ? sm(w(171), w(186), t) : 0;
    const warp = (t > w(171) && t < w(190)) && Math.floor(t * 14) % 2;
    const y = lerp(G - 18 * s, 100 - 9 * s, pull) + (t > w(186) && t < w(190) ? sm(w(186), w(190), t) * (G - 18 * s - 100 + 9 * s) * 1 : 0) * 0;
    const run = (t > w(79) && t < w(83)) ? step : 0;
    let yy = y; if (t >= w(186) && t < w(199)) yy = lerp(100 - 9 * s, G - 18 * s, sm(w(186), w(190), t));
    const hurtT = t > w(255) ? hex("#4a2a2a") : 0;
    blit(frame, BEAST[run], cx - 8 * s, yy, false, s, warp ? hex("#9a5ae0") : hurtT, false);
  }
  drawBot();
}

// ---------- text ----------
const cues = [];
{
  const raw = fs.readFileSync(path.join(HERE, "script.txt"), "utf8").replace(/\n/g, " ").split(/(?<=[.,:?!])(?<!Dr\.)(?<!Jr\.)\s+/);
  let i = 0;
  for (const ph of raw) { const n = ph.split(/\s+/).filter((s) => /[a-z0-9]/i.test(s)).length; if (!n) continue; cues.push({ text: ph, start: words[i].start, end: words[i + n - 1].end + 0.25 }); i += n; }
  for (let k = 0; k + 1 < cues.length; k++) cues[k].end = Math.min(cues[k].end, cues[k + 1].start);
}
const titles = [
  { t0: 0.3, t1: w(10), text: ["BOWSER", "VS", "EGGMAN"], size: 54, color: "#ffd24a" },
  { t0: w(43), t1: w(46), text: ["DEATH", "ROBOT"], size: 56, color: "#9ab8e8" },
  { t0: w(59), t1: w(63), text: ["KOOPA", "ARMY"], size: 56, color: "#8ae06a" },
  { t0: w(84), t1: w(88), text: ["FIRE", "BREATH"], size: 56, color: "#ff8a2a" },
  { t0: w(145), t1: w(149), text: ["GIANT", "FORM"], size: 60, color: "#d8a8ff" },
  { t0: w(168), t1: w(172), text: ["TIME", "EATER"], size: 60, color: "#9a5ae0" },
  { t0: w(196), t1: w(201), text: ["WONDER", "POWER"], size: 56, color: "#ffd24a" },
  { t0: w(258), t1: w(261), text: ["SILENCE"], size: 56, color: "#b8b0c8" },
  { t0: w(305), t1: 999, text: ["WINNER!"], size: 80, color: "#ffd24a" },
];
const STATS = [["STRENGTH", 5, 3], ["DURABILITY", 5, 2], ["INTELLECT", 2, 5], ["TECH", 2, 5], ["MAGIC", 5, 1], ["ARMY", 4, 5]];
const full = createCanvas(W * S, H * S), ctx = full.getContext("2d"), small = createCanvas(W, H), sctx = small.getContext("2d");
ctx.imageSmoothingEnabled = false;
function wrap(text, max) { const out = []; let line = ""; for (const s of text.split(" ")) { const tr = line ? line + " " + s : s; if (ctx.measureText(tr).width > max && line) { out.push(line); line = s; } else line = tr; } out.push(line); return out; }
function shadowText(s, x, y, color) { ctx.fillStyle = "#1a0e14"; ctx.fillText(s, x + 6, y + 6); ctx.fillStyle = color; ctx.fillText(s, x, y); }
function overlays(t) {
  if (t > w(258) && t < w(262)) { ctx.fillStyle = "rgba(0,0,0,0.55)"; ctx.fillRect(0, 0, W * S, H * S); }
  ctx.textAlign = "center"; ctx.textBaseline = "top";
  for (const ti of titles) if (t >= ti.t0 && t < ti.t1) { const k = Math.min(1, (t - ti.t0) / 0.25); ctx.font = `${Math.round(ti.size * (1.4 - 0.4 * k))}px Pixel`; ti.text.forEach((s, i) => shadowText(s, 540, 150 + i * ti.size * 1.35, ti.color)); }
  if (t >= w(270) && t < w(300)) {
    const k = Math.min(1, (t - w(270)) / 0.4);
    ctx.globalAlpha = k; ctx.fillStyle = "rgba(14,8,20,0.9)"; ctx.fillRect(60, 300, 960, 1080); ctx.strokeStyle = "#ffd24a"; ctx.lineWidth = 8; ctx.strokeRect(60, 300, 960, 1080);
    ctx.font = "40px Pixel"; shadowText("BOWSER VS EGGMAN", 540, 340, "#ffd24a");
    STATS.forEach(([name, a, b], i) => { const y = 440 + i * 140, g = Math.min(1, Math.max(0, (t - w(271) - i * 0.4) / 0.5)); ctx.font = "30px Pixel"; ctx.fillStyle = "#ffffff"; ctx.fillText(name, 540, y); ctx.fillStyle = "#e0702a"; ctx.fillRect(520 - a * 80 * g, y + 46, a * 80 * g, 36); ctx.fillStyle = "#ffd24a"; ctx.fillRect(560, y + 46, b * 80 * g, 36); });
    ctx.font = "20px Pixel"; ctx.fillStyle = "#b8b0c8"; ctx.fillText("QUALITATIVE MATCHUP, NOT IN-GAME STATS", 540, 1310); ctx.globalAlpha = 1;
  }
  const cue = cues.find((c) => t >= c.start && t < c.end);
  if (cue) { ctx.font = "40px Pixel"; const lines = wrap(cue.text.toUpperCase(), 960), h = lines.length * 56 + 34, y0 = 1580; ctx.fillStyle = "rgba(10,8,20,0.82)"; ctx.fillRect(40, y0, 1000, h); ctx.strokeStyle = "#ffd24a"; ctx.lineWidth = 6; ctx.strokeRect(40, y0, 1000, h); lines.forEach((s, i) => { ctx.fillStyle = "#ffffff"; ctx.fillText(s, 540, y0 + 22 + i * 56); }); }
}
const SHAKES = [w(37), w(75), w(76), w(77), w(78), w(90), w(117), w(147), w(150), w(154), w(163), w(197), w(218), w(236), w(245), w(257), w(37), w(75), w(90), w(117), w(150), w(154), w(197), w(218), w(238), w(245), w(257), w(30), w(39), w(55) + 0.2, w(84) + 0.2, w(119), w(136), w(165), w(237), w(249)];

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
  ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W * S, H * S); ctx.drawImage(small, sh, sh * 0.5, W * S, H * S);
  overlays(t);
  if (!ff.stdin.write(Buffer.from(ctx.getImageData(0, 0, W * S, H * S).data.buffer))) await new Promise((r) => ff.stdin.once("drain", r));
}
ff.stdin.end(); await new Promise((r) => ff.on("close", r));
console.log("done");
