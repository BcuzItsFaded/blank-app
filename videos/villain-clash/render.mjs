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

// ---------- original fighters ----------
function sprite(rows, pal) {
  const h = rows.length, wd = Math.max(...rows.map((r) => r.length)), px = new Uint32Array(wd * h);
  rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== "." && pal[ch]) px[y * wd + x] = hex(pal[ch]); }));
  return { w: wd, h, px };
}
// beast king: red mane, white horns, spiked green shell. doc: goggles, purple coat, white beard
const BEAST_PAL = { w: "#f4f0e0", r: "#d8321e", R: "#9a1e14", y: "#f2b83a", Y: "#c8861a", k: "#1a1010", g: "#2e9a4a", G: "#1e6a32", n: "#f6dca0", s: "#ffffff" };
const beastRows = (st) => [
  "..w........w..", "..ww......ww..", "..rrrrrrrrrr..", ".rrYyyyyyyYrr.", ".rryykyykyyrr.", "..yyyyyyyyyy..",
  "..yywsywsyyy..", "ggggyyyyyyggg.", "gsGgnnnnnggsGg", "gGggnnnnnngGgg", ".ggg.yyyy.ggg.", "...yyyyyyyy...",
  ...(st ? ["..yyy...yyy...", ".kkk.....kkk.."] : ["..yyy..yyy....", "..kkk..kkk...."]),
];
const BEAST = [sprite(beastRows(0), BEAST_PAL), sprite(beastRows(1), BEAST_PAL)];
const DOC_PAL = { p: "#7a3ab8", P: "#4a2080", g: "#c8d8e8", G: "#4a7a9a", s: "#f2c09a", k: "#1a1010", w: "#ffffff", o: "#6a3a1a", r: "#e0702a" };
const DOC = sprite(["..pppppp..", ".pppppppp.", ".gGGggGGg.", ".ssskksss.", ".ssssssss.", "..wwwwww..", ".pppppppp.", "pppppppppp", "ppPrrrPppp", ".pp....pp.", ".kk....kk."], DOC_PAL);
const BOT = sprite(["...gg...", "..gGGg..", ".bbbbbb.", "bbrbbrbb", ".bbbbbb.", "..b..b..", ".bb..bb."], { g: "#c8d0dc", G: "#6a7a8a", b: "#3a6ad8", r: "#ff4a4a" });
const BADNIK = sprite(["..aaaa..", ".aaaaaa.", "aarraraa", "aaaaaaaa", ".a.aa.a.", ".k....k."], { a: "#8a96a8", r: "#ff5a3a", k: "#2a2a34" });
const KOOPA = sprite(["..yy..", ".gggg.", "gsgsgg", "gggggg", ".yyyy.", ".o..o."], { y: "#f2c43a", g: "#3aa84a", s: "#f4f0e0", o: "#8a5a2a" });
function blit(frame, spr, x, y, flip, scale, tint = 0, rot = false, t = 0) {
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
function pod(frame, x, y, tint) { rect(frame, x, y + 8, 28, 6, tint || "#c8d0dc", "#3a3a4a"); rect(frame, x + 4, y + 14, 20, 3, "#e0702a", "#3a1a1a"); blit(frame, DOC, x + 6, y - 14, false, 1.2, tint ? hex(tint) : 0); }
function mech(frame, x, y, arm, hurt, cockpit) {
  const c = hurt ? "#ffffff" : "#c0c8d4";
  rect(frame, x + 4, y + 26, 8, 14, "#6a7280", "#2a2a34"); rect(frame, x + 20, y + 26, 8, 14, "#6a7280", "#2a2a34");
  rect(frame, x, y + 8, 32, 20, c, "#2a2a34"); rect(frame, x + 10, y + 12, 12, 6, "#e0702a", "#2a1a1a");
  rect(frame, x + 8, y, 16, 10, "#e8d84a", "#2a2a34");
  if (cockpit) blit(frame, DOC, x + 12, y - 8, false, 1, 0);
  rect(frame, x - 8, y + 10, 8, 16, "#8a92a0", "#2a2a34");
  if (arm) rect(frame, x + 32, y + 10, 8, 16, "#8a92a0", "#2a2a34");
}
function fort(frame, cx, y, t, flash) {
  const c = flash ? "#ffffff" : "#8a5a8a";
  rect(frame, cx - 44, y + 12, 88, 26, c, "#2a1030"); rect(frame, cx - 50, y, 14, 30, "#a86aa8", "#2a1030"); rect(frame, cx + 36, y, 14, 30, "#a86aa8", "#2a1030");
  rect(frame, cx - 22, y - 12, 8, 12, "#f4f0e0", "#2a1030"); rect(frame, cx + 14, y - 12, 8, 12, "#f4f0e0", "#2a1030");
  rect(frame, cx - 18, y + 16, 8, 6, "#ffd24a", "#1a1010"); rect(frame, cx + 10, y + 16, 8, 6, "#ffd24a", "#1a1010");
  for (let i = 0; i < 6; i++) rect(frame, cx - 15 + i * 6, y + 28 + (i % 2) * 2, 4, 6, "#ffffff", "#2a1030");
  for (let i = 0; i < 12; i++) { const X = cx - 44 + i * 8; rect(frame, X, y + 34 + Math.sin(t * 8 + i) * 2, 6, 4, "#ff7a1a", null); }
}
function icon(frame, kind, x, y) {
  const P = { flower: [".yyy.", "ywwwy", ".yyy.", "..g..", "gggg."], star: ["..y..", ".yyy.", "yykyy", ".yyy.", "y...y"] }[kind];
  const C = { w: "#ffffff", y: "#ffd24a", g: "#3fae3a", k: "#1a1010" };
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
const T = { s2: w(23), s3: w(35), s4: w(100), s5: w(137), s6: w(161), s7: w(171), s8: w(186), s9: w(211), s10: w(258), s11: w(262) };
fx("explosions/cartoon-pow", { x: 90, y: 150, text: "VS", seed: 3 }, w(26));
fx("explosions/big-explosion", { x: 150, y: 120, seed: 1 }, w(37), w(39));
// airships shot down
for (let i = 0; i < 4; i++) fx("explosions/small-explosion", { x: 30 + i * 28, y: 80 + (i % 2) * 20, seed: i + 2 }, w(75) + i * 0.35);
for (let i = 0; i < 5; i++) fx("projectiles/rocket", { x: 150, y: 110 + i * 6, flip: true, seed: i }, w(72) + i * 0.3, w(72) + i * 0.3 + 0.7, { x0: 150, y0: 110 + i * 6, x1: 30 + i * 22, y1: 80 + (i % 2) * 20, d: 0.7 });
for (let i = 0; i < 6; i++) fx("fire/fireball", { x: 56, y: GY - 22, seed: i, radius: 4 }, w(84) + i * 0.7, w(84) + i * 0.7 + 0.6, { x0: 56, y0: GY - 22 - (i % 2) * 6, x1: 150, y1: GY - 16, d: 0.6 });
fx("explosions/dirt-explosion", { x: 100, y: GY, seed: 4 }, w(90));
fx("impacts/hit-spark", { x: 50, y: GY - 20, seed: 1 }, w(103)); fx("impacts/hit-spark", { x: 60, y: GY - 28, seed: 2 }, w(107)); fx("impacts/hit-spark", { x: 44, y: GY - 14, seed: 3 }, w(108)); fx("impacts/hit-spark", { x: 56, y: GY - 24, seed: 4 }, w(109));
fx("impacts/blunt-hit", { x: 150, y: GY - 20, flip: true, seed: 5 }, w(117));
fx("explosions/dirt-explosion", { x: 156, y: GY, seed: 6 }, w(117) + 0.1);
fx("arcane/magic-circle-cast", { x: 30, y: 70, palette: ARC, seed: 1 }, w(137), w(146));
fx("holy/sunburst", { x: 50, y: GY - 40, palette: ARC, seed: 2 }, w(144), w(147) + 1);
fx("spawn/poof", { x: 50, y: GY - 40, seed: 3 }, w(145));
fx("impacts/ground-slam", { x: 90, y: GY, seed: 7 }, w(150));
fx("explosions/small-explosion", { x: 118, y: GY - 36, palette: BEAM, seed: 8 }, w(154));
fx("shadow/black-hole", { x: 126, y: 130, seed: 2 }, w(171), w(186));
fx("arcane/time-stop", { x: 90, y: 160, palette: ARC, seed: 3 }, w(173), w(186));
fx("pickups/collect-burst", { x: 50, y: 130, palette: GOLD, seed: 5 }, w(197));
fx("explosions/cartoon-pow", { x: 90, y: 90, text: "WONDER!", palette: GOLD, seed: 9 }, w(197));
fx("arcane/magic-circle-cast", { x: 90, y: 140, palette: GOLD, seed: 4 }, w(199), w(210));
fx("explosions/big-explosion", { x: 100, y: 130, seed: 6 }, w(218), w(221));
fx("shadow/dark-explosion", { x: 100, y: 130, seed: 3 }, w(217));
for (let i = 0; i < 4; i++) fx("lightning/zap-hit", { x: 122 + (i % 2) * 6, y: 90 + i * 8, seed: i }, w(221) + i * 0.8);
fx("arcane/arcane-beam", { x: 126, y: 82, flip: true, palette: BEAM, seed: 2 }, w(233), w(238) + 0.5);
fx("impacts/crit-hit", { x: 90, y: 100, seed: 3 }, w(238));
fx("impacts/crit-hit", { x: 110, y: 90, seed: 4 }, w(245));
for (let i = 0; i < 5; i++) fx("fire/fireball", { x: 70, y: 100, seed: i, radius: 5 }, w(249) + i * 0.4, w(249) + i * 0.4 + 0.5, { x0: 70, y0: 100, x1: 124, y1: 86, d: 0.5 });
fx("explosions/big-explosion", { x: 124, y: 86, seed: 9 }, w(255), w(258));
fx("explosions/small-explosion", { x: 116, y: 80, seed: 10 }, w(256)); fx("explosions/small-explosion", { x: 134, y: 96, seed: 11 }, w(257) + 0.2);
fx("explosions/smoke-bomb", { x: 90, y: GY, seed: 3 }, w(262) - 0.5);
for (const [i, at] of [w(305), w(306), w(308), w(309)].entries()) fx("explosions/firework-burst", { x: 40 + (i % 2) * 100, y: 60 + (i % 3) * 20, palette: i % 2 ? GOLD : undefined, seed: i + 1 }, at);

// ---------- choreography ----------
function track(keys, t) { if (t <= keys[0][0]) return keys[0].slice(1); for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) { const [t0, x0, y0] = keys[i - 1], [t1, x1, y1] = keys[i]; const k = (t - t0) / (t1 - t0); return [lerp(x0, x1, k), lerp(y0, y1, k)]; } return keys.at(-1).slice(1); }
const G = GY;
const bS = (t) => t < w(142) ? 2.5 : t < w(146) ? lerp(2.5, 6, (t - w(142)) / (w(146) - w(142))) : t < w(171) ? 6 : t < w(186) ? lerp(6, 2, (t - w(171)) / 15) : 2.5; // beast scale
const beastKeys = [[0, 22, G - 35], [w(35), 22, G - 35], [w(37), 40, G - 35], [w(40), 100, G - 35], [w(44), 100, G - 35], [w(49), 70, G - 35], [w(52), 40, G - 35], [w(120), 28, G - 35], [w(137), 24, G - 35],
  [w(142), 24, G - 35], [w(146), 24, G - 84], [w(150), 60, G - 84], [w(155), 74, G - 84], [w(170), 74, G - 84], [w(185), 120, 120], [w(186), 124, 130]];
const podKeys = [[0, 130, 60], [w(23), 130, 60], [w(30), 124, 54], [w(60), 120, 56], [w(72), 124, 30], [w(100), 140, 80]];
function fighters(frame, t) {
  const step = Math.floor(t * 7) % 2;
  if (t >= T.s11) { blit(frame, BEAST[0], 66, G - 52, false, 3.5, 0); return; }
  // armies
  if (t > w(46) && t < w(100)) for (let i = 0; i < 6; i++) { const sq = t > w(90) + i * 0.4 && t > w(88); if (sq && t > w(92) + i * 0.4) continue; const k = Math.min(1, (t - w(46)) / 3); blit(frame, i % 2 ? BADNIK : BOT, lerp(190, 120 + i * 9, k), G - 14 - (i % 2) * 16 - (i > 3 ? 40 : 0), true, 2, 0); }
  if (t > w(59) && t < w(137)) for (let i = 0; i < 5; i++) { const k = Math.min(1, (t - w(59)) / 3); const kx = lerp(-10, 6 + i * 8, k), retreat = t > w(126) ? lerp(0, -40, (t - w(126)) / 5) : 0; blit(frame, KOOPA, kx + retreat, G - 12, false, 2, 0); }
  if (t > w(62) && t < w(78)) for (let i = 0; i < 4; i++) { if (t > w(75) + i * 0.35) continue; rect(frame, 24 + i * 28, 76 + (i % 2) * 20 + Math.sin(t * 3 + i) * 3, 22, 8, "#8a5a2a", "#2a1a10"); rect(frame, 30 + i * 28, 66 + (i % 2) * 20, 3, 10, "#f4f0e0"); }
  if (t > w(100) && t < w(121) + 0.6) for (let i = 0; i < 8; i++) { const k = Math.min(1, (t - w(121)) / 4); if (t < w(121)) break; blit(frame, i % 2 ? BADNIK : BOT, lerp(190, 60 + i * 12, k), G - 14 - (i % 3) * 12, true, 2, 0); }
  if (t > w(51) && t < w(118)) { if (t < w(117)) bricks(frame, 150, G - 36, 3, 6); else for (let i = 0; i < 10; i++) { const k = (t - w(117)) * 1.4; rect(frame, 156 + k * 30 * (1 + i % 3), G - 36 + i * 3 + k * k * 30, 6, 5, "#c86a3a", "#3a1a10"); } }
  // kamek
  if (t > w(136) && t < w(147)) { rect(frame, 24, 60 + Math.sin(t * 4) * 3, 14, 10, "#5a3ab8", "#1a1030"); rect(frame, 28, 70 + Math.sin(t * 4) * 3, 8, 6, "#f2c09a", "#1a1030"); }
  // time eater / dimension
  if (t > w(171) && t < w(186)) { for (let i = 0; i < 3; i++) rect(frame, 100 + i * 10, 124 + i * 6, 10, 6, "#9a5ae0", null); }
  // enemy robot
  const hurt = (t > w(150) && t < w(151)) || (t > w(154) && t < w(155));
  if (t < w(162)) { const mx = t < w(150) ? 124 : 116; mech(frame, mx, G - 42 - (t > w(150) ? 0 : 0), t < w(154), hurt, t < w(162)); }
  // pod
  const [px_, py_] = track(podKeys, t);
  const bob = Math.sin(t * 3) * 3;
  if (t < w(246)) { const glitch = t > w(219) && t < w(255); if (t >= w(162) || t < w(16) ) { if (!glitch || step) pod(frame, px_, py_ + bob, glitch ? "#ff6a6a" : null); } }
  // beast / fortress
  if (t > w(198) && t < w(255)) { fort(frame, 90 + (t > w(214) ? Math.sin(t * 20) * (t < w(218) ? 3 : 0) : 0), 96 + Math.sin(t * 2) * 3, t, (t > w(237) && t < w(238)) || (t > w(244) && t < w(246))); }
  else if (t < w(198) || t > w(255)) {
    const [bx, by_] = track(beastKeys, t);
    const s = bS(t), run = (t > w(35) && t < w(44)) ? step : 0;
    const gl = t > w(171) && t < w(186) && Math.floor(t * 14) % 2;
    blit(frame, BEAST[run], bx, G - 14 * s - (t > w(146) && t < w(171) ? 0 : 0) + (t >= w(185) && t < w(186) ? 0 : 0), false, s, gl ? hex("#9a5ae0") : 0, gl);
  }
  if (t > w(148) && t < w(156)) { const k = t - w(154); if (k > 0) rect(frame, 140 - k * 20, G - 60 + k * k * 60, 8, 16, "#8a92a0", "#2a2a34"); }
}

// ---------- text ----------
const cues = [];
{
  const raw = fs.readFileSync(path.join(HERE, "script.txt"), "utf8").replace(/\n/g, " ").split(/(?<=[.,:?!])\s+/);
  let i = 0;
  for (const ph of raw) { const n = ph.split(/\s+/).filter((s) => /[a-z0-9]/i.test(s)).length; if (!n) continue; cues.push({ text: ph, start: words[i].start, end: words[i + n - 1].end + 0.25 }); i += n; }
  for (let k = 0; k + 1 < cues.length; k++) cues[k].end = Math.min(cues[k].end, cues[k + 1].start);
}
const titles = [
  { t0: 0.3, t1: w(10), text: ["BEAST KING", "VS", "MAD DOC"], size: 46, color: "#ffd24a" },
  { t0: w(16), t1: w(20), text: ["DEATH", "ROBOT"], size: 56, color: "#9ab8e8" },
  { t0: w(54), t1: w(58), text: ["KOOPA", "ARMY"], size: 56, color: "#8ae06a" },
  { t0: w(79), t1: w(83), text: ["FIRE", "BREATH"], size: 56, color: "#ff8a2a" },
  { t0: w(145), t1: w(149), text: ["GIANT", "FORM"], size: 60, color: "#d8a8ff" },
  { t0: w(168), t1: w(172), text: ["TIME", "EATER"], size: 60, color: "#9a5ae0" },
  { t0: w(198), t1: w(203), text: ["WONDER", "POWER"], size: 56, color: "#ffd24a" },
  { t0: w(258), t1: w(261), text: ["SILENCE"], size: 56, color: "#b8b0c8" },
  { t0: w(305), t1: 999, text: ["WINNER!"], size: 80, color: "#ffd24a" },
];
const STATS = [["STRENGTH", 5, 3], ["DURABILITY", 5, 2], ["INTELLECT", 2, 5], ["TECH", 2, 5], ["MAGIC", 5, 1], ["ARMY", 4, 5]];
const full = createCanvas(W * S, H * S), ctx = full.getContext("2d"), small = createCanvas(W, H), sctx = small.getContext("2d");
ctx.imageSmoothingEnabled = false;
function wrap(text, max) { const out = []; let line = ""; for (const s of text.split(" ")) { const tr = line ? line + " " + s : s; if (ctx.measureText(tr).width > max && line) { out.push(line); line = s; } else line = tr; } out.push(line); return out; }
function shadowText(s, x, y, color) { ctx.fillStyle = "#1a0e14"; ctx.fillText(s, x + 6, y + 6); ctx.fillStyle = color; ctx.fillText(s, x, y); }
function overlays(t) {
  ctx.textAlign = "center"; ctx.textBaseline = "top";
  for (const ti of titles) if (t >= ti.t0 && t < ti.t1) { const k = Math.min(1, (t - ti.t0) / 0.25); ctx.font = `${Math.round(ti.size * (1.4 - 0.4 * k))}px Pixel`; ti.text.forEach((s, i) => shadowText(s, 540, 150 + i * ti.size * 1.35, ti.color)); }
  if (t >= w(270) && t < w(300)) {
    const k = Math.min(1, (t - w(270)) / 0.4);
    ctx.globalAlpha = k; ctx.fillStyle = "rgba(14,8,20,0.9)"; ctx.fillRect(60, 300, 960, 1080); ctx.strokeStyle = "#ffd24a"; ctx.lineWidth = 8; ctx.strokeRect(60, 300, 960, 1080);
    ctx.font = "40px Pixel"; shadowText("BEAST  VS  DOC", 540, 340, "#ffd24a");
    STATS.forEach(([name, a, b], i) => { const y = 440 + i * 140, g = Math.min(1, Math.max(0, (t - w(271) - i * 0.4) / 0.5)); ctx.font = "30px Pixel"; ctx.fillStyle = "#ffffff"; ctx.fillText(name, 540, y); ctx.fillStyle = "#e0702a"; ctx.fillRect(520 - a * 80 * g, y + 46, a * 80 * g, 36); ctx.fillStyle = "#ffd24a"; ctx.fillRect(560, y + 46, b * 80 * g, 36); });
    ctx.font = "20px Pixel"; ctx.fillStyle = "#b8b0c8"; ctx.fillText("QUALITATIVE MATCHUP, NOT IN-GAME STATS", 540, 1310); ctx.globalAlpha = 1;
  }
  const cue = cues.find((c) => t >= c.start && t < c.end);
  if (cue) { ctx.font = "40px Pixel"; const lines = wrap(cue.text.toUpperCase(), 960), h = lines.length * 56 + 34, y0 = 1580; ctx.fillStyle = "rgba(10,8,20,0.82)"; ctx.fillRect(40, y0, 1000, h); ctx.strokeStyle = "#ffd24a"; ctx.lineWidth = 6; ctx.strokeRect(40, y0, 1000, h); lines.forEach((s, i) => { ctx.fillStyle = "#ffffff"; ctx.fillText(s, 540, y0 + 22 + i * 56); }); }
}
const SHAKES = [w(37), w(75), w(90), w(117), w(150), w(154), w(197), w(218), w(238), w(245), w(257), w(30), w(39), w(55) + 0.2, w(84) + 0.2, w(119), w(136), w(165), w(237), w(249)];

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
