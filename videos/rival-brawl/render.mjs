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
// the hero: red bandana, brown hair, blue overalls. the brute: yellow cap, green shirt, huge fists
const HERO_PAL = { r: "#e03a2a", h: "#5a3418", s: "#f2b88a", k: "#1a1010", b: "#3a5ad8", d: "#2a3a90", y: "#ffd24a", o: "#6a3a1a", w: "#ffffff", t: "#9a6a3a", T: "#4a2a10" };
const heroRows = (step, fire) => [
  "...rrrr...", "..rrrrrr..", "..hhsssk..", ".hhssskks.", "..hsssss..", "...ssss...",
  fire ? "..wwbbww.." : "..rrbbrr..", fire ? ".wwwbbwww." : ".rrrbbrrr.", ".ssbybbss.", "..bbbbbb..", "..bbbbbb..",
  ...(step ? ["..bb..bb..", ".oo....oo."] : ["..bb.bb...", "..oo.oo..."]),
];
const BRUTE_PAL = { y: "#ffd24a", Y: "#d8a020", s: "#f0b07a", k: "#1a1010", n: "#e07a6a", g: "#3a9a3a", G: "#2a6a2a", p: "#3a2a4a", w: "#ffffff", o: "#5a3a1a" };
const bruteRows = (step) => [
  "....yyyyyy....", "...yyyyyyyy...", "..YYYYYYYYYY..", "...ssskssks...", "..ssssnnsss...", "...sswwwwss...",
  "..gggggggggg..", ".ggggggggggggs", "ssggggGgggggss", "ssgggggggggg.s", ".spppppppppp..", "..pppppppppp..",
  ...(step ? ["..ppp...ppp...", ".ooo....ooo..."] : ["..ppp..ppp....", "..ooo..ooo...."]),
];
const HERO = [sprite(heroRows(0, false), HERO_PAL), sprite(heroRows(1, false), HERO_PAL)];
const HERO_FIRE = [sprite(heroRows(0, true), HERO_PAL), sprite(heroRows(1, true), HERO_PAL)];
const BRUTE = [sprite(bruteRows(0), BRUTE_PAL), sprite(bruteRows(1), BRUTE_PAL)];
function blit(frame, spr, x, y, flip, scale, tint = 0, rot = false) {
  const C = frame.color;
  for (let j = 0; j < spr.h * scale; j++) for (let i = 0; i < spr.w * scale; i++) {
    let sx = Math.floor(i / scale), sy = Math.floor(j / scale);
    if (rot) { sy = spr.h - 1 - sy; }
    let c = spr.px[sy * spr.w + (flip ? spr.w - 1 - sx : sx)];
    if (!c) continue;
    if (tint) c = mix(c, tint, 0.55);
    const X = Math.round(x + i), Y = Math.round(y + j);
    if (X >= 0 && X < W && Y >= 0 && Y < H) C[Y * W + X] = c;
  }
}
function tail(frame, x, y, flip, t) { // the leaf form's striped tail and ears
  for (let i = 0; i < 9; i++) { const X = Math.round(x + (flip ? 20 + i : -i)), Y = Math.round(y + 16 + Math.sin(t * 10 + i * 0.6) * (i / 4)); for (let k = 0; k < 3; k++) if (X >= 0 && X < W && Y + k < H) frame.color[(Y + k) * W + X] = hex(i % 3 === 2 ? "#4a2a10" : "#b07a3a"); }
}
function rect(frame, x, y, wd, ht, c, c2) { for (let j = 0; j < ht; j++) for (let i = 0; i < wd; i++) { const X = Math.round(x + i), Y = Math.round(y + j); if (X >= 0 && X < W && Y >= 0 && Y < H) frame.color[Y * W + X] = hex(c2 && (i === 0 || j === 0 || i === wd - 1 || j === ht - 1) ? c2 : c); } }
function qblock(frame, x, y, used) { rect(frame, x, y, 12, 12, used ? "#8a5a2a" : "#f2a81a", "#3a1a08"); if (!used) { rect(frame, x + 4, y + 3, 4, 2, "#ffffff"); rect(frame, x + 6, y + 5, 2, 2, "#ffffff"); rect(frame, x + 5, y + 8, 2, 2, "#ffffff"); } }
function bricks(frame, x, y, cols, rows) { for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) rect(frame, x + c * 8, y + r * 6, 8, 6, "#c86a3a", "#3a1a10"); }
function icon(frame, kind, x, y, t) {
  const P = { flower: [".rrr.", "rwywr", ".rrr.", "..g..", "gggg."], leaf: ["...gg", "..ggg", ".ggg.", "ggg..", "o...."], star: ["..y..", ".yyy.", "yykyy", ".yyy.", "y...y"], cap: [".yyy.", "yyyyy", "YYYYY"] }[kind];
  const C = { r: "#e03a2a", w: "#ffffff", y: "#ffd24a", g: "#3fae3a", o: "#6a3a1a", k: "#1a1010", Y: "#d8a020" };
  P.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== ".") rect(frame, x + i * 2, y + j * 2, 2, 2, C[ch]); }));
}

// ---------- effects ----------
const IDS = ["explosions/cartoon-pow", "pickups/coin-spin", "impacts/ground-slam", "impacts/blunt-hit", "impacts/hit-spark", "impacts/crit-hit", "fire/fireball",
  "explosions/small-explosion", "explosions/smoke-bomb", "explosions/big-explosion", "holy/sunburst", "pickups/collect-burst", "spawn/poof", "pickups/power-star",
  "water/splash", "explosions/firework-burst", "explosions/dirt-explosion"];
const M = {}; for (const id of IDS) M[id] = await import(`${PFX}/fx/${id}.js`);
const live = [];
const fx = (id, o, from, to = Infinity, move = null) => live.push({ id, o, from, to, move, f: null });
const GOLD = ["#3a1a04", "#7a4a0a", "#c88a1a", "#ffc23d", "#ffe58a", "#fff6cf", "#ffffff"];
const GAS = ["#0e1a06", "#24400e", "#4a7a1a", "#8ab82a", "#c8e04a", "#f0ff9a", "#ffffff", "#ffffff"];
const LAVA = PAL.lava;

// scene times
const T = { s2: w(34), s3: w(60), s4: w(83), s5: w(98), s6: w(121), s7: w(142), s8: w(168), s9: w(188), s10: w(218), s11: w(250), s12: w(258) };
fx("explosions/cartoon-pow", { x: 90, y: 150, text: "VS", seed: 3 }, w(30));
for (let i = 0; i < 3; i++) fx("pickups/coin-spin", { x: 116 + i * 16, y: 150 - i * 10, seed: i }, w(14) + i * 0.15, w(18) + 0.5);
fx("impacts/ground-slam", { x: 46, y: GY, seed: 2 }, w(55) + 0.2);
fx("explosions/dirt-explosion", { x: 90, y: GY, seed: 4 }, w(39));
fx("holy/sunburst", { x: 90, y: 180, palette: PAL.fire, seed: 1 }, T.s3, T.s4 - 0.5);
fx("impacts/blunt-hit", { x: 72, y: GY - 6, flip: true, seed: 5 }, w(84) + 0.2);
fx("pickups/collect-burst", { x: 46, y: GY - 60, palette: GOLD, seed: 2 }, w(102));
for (let i = 0; i < 5; i++) fx("fire/fireball", { x: 52, y: GY - 14, seed: i, radius: 4 }, w(108) + i * 0.45, w(108) + i * 0.45 + 0.55, { x0: 52, y0: GY - 14 - (i % 2) * 8, x1: 128, y1: GY - 16, d: 0.55 });
fx("explosions/small-explosion", { x: 132, y: GY, seed: 7 }, w(119), w(121) + 0.5);
fx("explosions/smoke-bomb", { x: 140, y: GY, seed: 3 }, T.s6 - 0.3);
fx("holy/sunburst", { x: 140, y: GY - 20, palette: GAS, seed: 4 }, w(128), w(136));
fx("explosions/big-explosion", { x: 120, y: GY, palette: GAS, seed: 6 }, w(136), T.s7 + 1);
fx("explosions/cartoon-pow", { x: 100, y: 110, text: "BOOM!", palette: GAS, seed: 9 }, w(137));
fx("pickups/collect-burst", { x: 40, y: 120, palette: PAL.leaf, seed: 4 }, w(144) + 0.2);
fx("spawn/poof", { x: 40, y: 140, seed: 3 }, w(148));
fx("impacts/crit-hit", { x: 132, y: GY - 14, flip: true, seed: 2 }, w(165));
fx("water/splash", { x: 168, y: GY + 18, palette: LAVA, seed: 2 }, w(170));
fx("pickups/power-star", { x: 90, y: 118, seed: 1 }, w(192), w(216));
fx("pickups/collect-burst", { x: 90, y: 120, palette: GOLD, seed: 6 }, w(216));
fx("impacts/crit-hit", { x: 110, y: GY - 16, seed: 3 }, w(237));
fx("explosions/cartoon-pow", { x: 120, y: 150, text: "CRASH!", seed: 4 }, w(237) + 0.1);
fx("water/splash", { x: 172, y: GY + 18, palette: LAVA, seed: 5 }, w(249));
for (const [i, at] of [w(258), w(260), w(305), w(313)].entries()) fx("explosions/firework-burst", { x: 40 + (i % 2) * 100, y: 60 + (i % 3) * 20, palette: i % 2 ? GOLD : undefined, seed: i + 1 }, at);

// ---------- choreography ----------
// tracks: [t, x, y] keyframes, linear between them
function track(keys, t) { if (t <= keys[0][0]) return keys[0].slice(1); for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) { const [t0, x0, y0] = keys[i - 1], [t1, x1, y1] = keys[i]; const k = (t - t0) / (t1 - t0); return [lerp(x0, x1, k), lerp(y0, y1, k)]; } return keys.at(-1).slice(1); }
const G = GY;
const heroKeys = [[0, 40, G - 26], [w(46), 40, G - 26], [w(46) + 0.4, 70, G - 80], [w(48), 100, G - 60], [w(50), 104, G - 40], [w(55), 70, G - 70], [w(55) + 0.25, 46, G - 26],
  [w(84) + 0.2, 60, G - 26], [w(85) + 0.3, 22, G - 26], [T.s5, 40, G - 26], [w(101), 40, G - 26], [w(102), 40, G - 40], [w(102) + 0.2, 40, G - 26],
  [w(137), 60, G - 26], [w(141), 26, G - 150], [w(142), 30, G - 120], [w(144), 40, G - 110], [w(153), 40, G - 110], [w(155), 70, G - 160], [w(158), 40, G - 130], [w(161), 90, G - 170],
  [w(163), 110, G - 120], [w(166), 118, G - 26], [w(168), 100, G - 26], [w(184), 70, G - 26], [w(198), 70, G - 26], [w(202), 80, G - 26], [w(211), 82, G - 26],
  [w(212) + 0.1, 84, G - 100], [w(216), 84, G - 110], [w(218), 70, G - 26], [w(222), 70, G - 26], [w(237), 100, G - 26], [T.s12, 78, G - 26]];
const bruteKeys = [[0, 126, G - 35], [w(34), 126, G - 35], [w(38), 64, G - 35], [w(50), 60, G - 35], [w(55) + 0.3, 70, G - 35], [w(60), 70, G - 35],
  [T.s3, 72, G - 52], [w(76), 72, G - 52], [w(77), 110, G - 52], [T.s4, 96, G - 35], [w(85), 70, G - 35], [w(98), 110, G - 35], [w(118), 120, G - 35],
  [w(120), 140, G - 35], [w(123), 130, G - 35], [w(133), 128, G - 35], [w(165), 128, G - 35], [w(166), 150, G - 35], [w(170), 156, G - 24], [w(175), 152, G - 14], [w(180), 152, G - 14],
  [w(183), 140, G - 35], [w(198), 140, G - 35], [w(202), 96, G - 35], [w(208), 96, G - 35], [w(212), 110, G - 35], [w(230), 120, G - 35], [w(236), 112, G - 35],
  [w(238), 150, G - 70], [w(241), 160, G - 50], [w(249), 172, G + 30]];
function fighters(frame, t) {
  const step = Math.floor(t * 7) % 2;
  if (t < T.s12) {
    // props
    if (t > w(83) && t < w(98) + 0.5) { if (t < w(84) + 0.3) bricks(frame, 56, G - 30, 2, 5); else for (let i = 0; i < 10; i++) { const k = (t - w(84) - 0.3) * 1.5; rect(frame, 56 - k * 30 * (1 + i % 3) + (i % 2) * 8, G - 30 + i * 3 + k * k * 30, 6, 5, "#c86a3a", "#3a1a10"); } }
    if (t > w(98) && t < T.s6) { const bump = t > w(99) && t < w(99) + 0.2 ? -3 : 0; qblock(frame, 40, G - 74 + bump, t > w(99)); if (t > w(99) && t < w(103)) icon(frame, "flower", 41, G - 86 - Math.min(8, (t - w(99)) * 20)); }
    if (t > w(142) && t < w(147) + 0.3) icon(frame, "leaf", 36, 118 + Math.sin(t * 3) * 6);
    if (t > w(156) && t < w(162)) for (let i = 0; i < 3; i++) { const k = (t - w(157) - i * 0.6); if (k > 0 && k < 1.6) rect(frame, lerp(130, 20, k / 1.6), G - 40 - Math.sin(k / 1.6 * Math.PI) * 140, 14, 14, "#8a8494", "#3a3440"); }
    if (t > T.s9 && t < w(218)) qblock(frame, 84, 104, t > w(192));
    if (t > w(240) && t < w(249)) bricks(frame, 140, G - 60, 3, 1);
    // the brute
    const [bx, by_] = track(bruteKeys, t);
    if (t < w(249)) {
      const hurt = (t > w(119) && t < w(120)) || (t > w(165) && t < w(166)) || (t > w(237) && t < w(238));
      blit(frame, BRUTE[t > w(34) && t < w(38) ? step : 0], bx, by_, t < T.s3 || t > w(176), t > T.s3 && t < T.s4 ? 3.5 : 2.5, hurt ? hex("#ffffff") : 0, t > w(237));
      if (t > T.s3 && t < T.s4) blit(frame, BRUTE[0], bx, by_, false, 0.0001); // keeps layering simple
    }
    // the hero
    const [hx, hy] = track(heroKeys, t);
    const fire = t > w(105) && t < w(137), leaf = t > w(148) && t < w(184), star = t > w(216) && t < T.s11;
    const flash = (t > w(55) && t < w(56) + 0.6) || (t > w(84) + 0.2 && t < w(85)) || (t > w(137) && t < w(140));
    const tint = star ? hex(["#ff4a4a", "#ffd24a", "#4aff6a", "#4a8aff"][Math.floor(t * 12) % 4]) : flash && step ? hex("#ffffff") : 0;
    const face = (t > w(212) && t < w(218)) ? step === 0 : t > w(237) ? true : false;
    blit(frame, (fire ? HERO_FIRE : HERO)[Math.abs(hx - track(heroKeys, t - 0.05)[0]) > 0.3 ? step : 0], hx, hy, face, 2, tint, t > w(55) && t < w(56));
    if (leaf) tail(frame, hx, hy, face, t);
  } else {
    blit(frame, HERO[0], 72, G - 39, false, 3);
    if (t < T.s12 + 4 || t > w(305)) icon(frame, "star", 84, G - 60 - Math.abs(Math.sin(t * 3)) * 6);
  }
  if (t > w(249) && t < T.s12 + 0.5) { const k = (t - w(250)) / 3.5; icon(frame, "cap", 166, Math.round(G + 18 + Math.max(0, k) * 8)); }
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
  { t0: 0.3, t1: w(18), text: ["RIVAL", "BRAWL"], size: 70, color: "#ffd24a" },
  { t0: w(22), t1: w(28), text: ["NO EXTRA", "LIVES"], size: 54, color: "#ff6a5a" },
  { t0: T.s3, t1: T.s3 + 3, text: ["POWERHOUSE"], size: 56, color: "#8ae06a" },
  { t0: w(90), t1: w(94), text: ['"TOO EASY!"'], size: 52, color: "#ffffff" },
  { t0: w(105), t1: w(108), text: ["FIRE", "POWER"], size: 56, color: "#ff8a2a" },
  { t0: w(148), t1: w(152), text: ["LEAF", "POWER"], size: 56, color: "#8ae06a" },
  { t0: w(186), t1: w(188), text: ["EXHAUSTED"], size: 50, color: "#b8b0c8" },
  { t0: w(219), t1: w(222), text: ["INVINCIBLE!"], size: 52, color: "#ffd24a" },
  { t0: w(313), t1: 999, text: ["WINNER!"], size: 80, color: "#ffd24a" },
];
const STATS = [["STRENGTH", 3, 5], ["DURABILITY", 3, 5], ["AGILITY", 5, 2], ["VERSATILITY", 5, 2], ["EXPERIENCE", 5, 3], ["POWER-UPS", 5, 2]];
const full = createCanvas(W * S, H * S), ctx = full.getContext("2d"), small = createCanvas(W, H), sctx = small.getContext("2d");
ctx.imageSmoothingEnabled = false;
function wrap(text, max) { const out = []; let line = ""; for (const s of text.split(" ")) { const tr = line ? line + " " + s : s; if (ctx.measureText(tr).width > max && line) { out.push(line); line = s; } else line = tr; } out.push(line); return out; }
function shadowText(s, x, y, color) { ctx.fillStyle = "#1a0e14"; ctx.fillText(s, x + 6, y + 6); ctx.fillStyle = color; ctx.fillText(s, x, y); }
function overlays(t) {
  ctx.textAlign = "center"; ctx.textBaseline = "top";
  for (const ti of titles) if (t >= ti.t0 && t < ti.t1) { const k = Math.min(1, (t - ti.t0) / 0.25); ctx.font = `${Math.round(ti.size * (1.4 - 0.4 * k))}px Pixel`; ti.text.forEach((s, i) => shadowText(s, 540, 150 + i * ti.size * 1.35, ti.color)); }
  if (t >= w(261) && t < w(289)) {
    const k = Math.min(1, (t - w(261)) / 0.4);
    ctx.globalAlpha = k; ctx.fillStyle = "rgba(14,8,20,0.9)"; ctx.fillRect(60, 300, 960, 1080); ctx.strokeStyle = "#ffd24a"; ctx.lineWidth = 8; ctx.strokeRect(60, 300, 960, 1080);
    ctx.font = "40px Pixel"; shadowText("MARIO   VS   WARIO", 540, 340, "#ffd24a");
    STATS.forEach(([name, a, b], i) => { const y = 440 + i * 140, g = Math.min(1, Math.max(0, (t - w(262) - i * 0.4) / 0.5)); ctx.font = "30px Pixel"; ctx.fillStyle = "#ffffff"; ctx.fillText(name, 540, y); ctx.fillStyle = "#e03a2a"; ctx.fillRect(520 - a * 80 * g, y + 46, a * 80 * g, 36); ctx.fillStyle = "#ffd24a"; ctx.fillRect(560, y + 46, b * 80 * g, 36); });
    ctx.font = "20px Pixel"; ctx.fillStyle = "#b8b0c8"; ctx.fillText("QUALITATIVE MATCHUP, NOT IN-GAME STATS", 540, 1310); ctx.globalAlpha = 1;
  }
  const cue = cues.find((c) => t >= c.start && t < c.end);
  if (cue) { ctx.font = "40px Pixel"; const lines = wrap(cue.text.toUpperCase(), 960), h = lines.length * 56 + 34, y0 = 1580; ctx.fillStyle = "rgba(10,8,20,0.82)"; ctx.fillRect(40, y0, 1000, h); ctx.strokeStyle = "#ffd24a"; ctx.lineWidth = 6; ctx.strokeRect(40, y0, 1000, h); lines.forEach((s, i) => { ctx.fillStyle = "#ffffff"; ctx.fillText(s, 540, y0 + 22 + i * 56); }); }
}
const SHAKES = [w(30), w(39), w(55) + 0.2, w(84) + 0.2, w(119), w(136), w(165), w(237), w(249)];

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
  composite(frame, img.data, t >= T.s12 ? BG_END : BG);
  sctx.putImageData(img, 0, 0);
  const sh = t < shakeUntil ? (n % 2 ? S * 2 : -S * 2) : 0;
  ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W * S, H * S); ctx.drawImage(small, sh, sh * 0.5, W * S, H * S);
  overlays(t);
  if (!ff.stdin.write(Buffer.from(ctx.getImageData(0, 0, W * S, H * S).data.buffer))) await new Promise((r) => ff.stdin.once("drain", r));
}
ff.stdin.end(); await new Promise((r) => ff.on("close", r));
console.log("done");
