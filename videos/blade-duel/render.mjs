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
// the young swordsman-archer (blue tunic) and the mercenary (black hair, red scarf, dark gear). Both face right; flip to face left.
const heroRows = (st) => ["....hhhh....", "...hhhhhh...", "..hhhsssh...", "...ssksss...", "...sssss....", "....sss.....", "..bbbbbbb...", ".bbbBybbbb..", ".sbbbybbbs..", "..bbbbbbb...", "..oooooo....", ...(st ? ["..cc...cc...", ".cc.....cc..", ".kk.....kkk."] : ["..cc..cc....", "..cc..cc....", ".kkk..kkk..."])];
const HPAL = { h: "#7a4a1a", s: "#f2c09a", k: "#1a1010", b: "#3a6ad8", B: "#2a4aa0", y: "#ffd24a", o: "#6a3a1a", c: "#e8dcb0" };
const HERO = sprite(heroRows(0), HPAL), HERO2 = sprite(heroRows(1), HPAL);
const mercRows = (st) => ["..n..n..n...", "..nnnnnnn...", ".nnnnnnnnn..", "..nsssnnn...", "...skssn....", "...ssss.....", "..rrrrrr....", ".rrddddddr..", "dddgddddds..", ".ddgdddds...", ".ddddddd....", ".dddddddd...", ...(st ? ["..dd...dd...", ".dd.....dd..", ".kk.....kkk."] : ["..dd..dd....", "..dd..dd....", ".kkk..kkk..."])];
const MPAL = { n: "#2a2a3a", s: "#f2c09a", k: "#101018", r: "#d8321e", d: "#3a3450", g: "#8a8aa0" };
const MERC = sprite(mercRows(0), MPAL), MERC2 = sprite(mercRows(1), MPAL);
function blit(frame, spr, x, y, flip, scale, tint = 0, rot = false) {
  const C = frame.color;
  for (let j = 0; j < spr.h * scale; j++) for (let i = 0; i < spr.w * scale; i++) {
    let sx = Math.floor(i / scale), sy = Math.floor(j / scale);
    let c = spr.px[sy * spr.w + (flip ? spr.w - 1 - sx : sx)];
    if (!c) continue;
    if (tint) c = mix(c, tint, 0.55);
    let X = Math.round(x + i), Y = Math.round(y + j);
    if (rot) { X = Math.round(x + j); Y = Math.round(y + (spr.w * scale - 1 - i)); }
    if (X >= 0 && X < W && Y >= 0 && Y < H) C[Y * W + X] = c;
  }
}
const put = (frame, X, Y, c) => { X = Math.round(X); Y = Math.round(Y); if (X >= 0 && X < W && Y >= 0 && Y < H) frame.color[Y * W + X] = c; };
function rect(frame, x, y, wd, ht, c, c2) { for (let j = 0; j < ht; j++) for (let i = 0; i < wd; i++) put(frame, x + i, y + j, hex(c2 && (i === 0 || j === 0 || i === wd - 1 || j === ht - 1) ? c2 : c)); }
function blade(frame, x, y, ang, len, wd, col, edge, hilt) { // a sword from the hand at (x,y)
  const dx = Math.cos(ang), dy = Math.sin(ang), nx = -dy, ny = dx;
  for (let l = -3; l < len; l++) for (let k = -wd / 2; k < wd / 2; k += 0.5) put(frame, x + dx * l + nx * k, y + dy * l + ny * k, hex(l < 0 ? hilt : k > wd / 2 - 1.2 ? edge : col));
  for (let k = -3; k <= 3; k += 0.5) put(frame, x + nx * k, y + ny * k, hex(hilt));
}
function arc(frame, cx, cy, r, a0, a1, col) { for (let a = a0; a < a1; a += 0.02) for (let d = 0; d < 3; d++) put(frame, cx + Math.cos(a) * (r - d), cy + Math.sin(a) * (r - d), hex(d === 0 ? "#ffffff" : col)); }
function ring(frame, cx, cy, r, col, dither) { for (let a = 0; a < Math.PI * 2; a += 0.01) put(frame, cx + Math.cos(a) * r, cy + Math.sin(a) * r, hex(col)); }
function shield(frame, cx, cy) { for (let j = -6; j <= 6; j++) for (let i = -5; i <= 5; i++) { const d = (i * i) / 25 + (j * j) / 36; if (d <= 1) put(frame, cx + i, cy + j, hex(d > 0.7 ? "#c8d0dc" : "#2a4aa0")); } rect(frame, cx - 1, cy - 3, 3, 4, "#ffd24a"); }
function bow(frame, x, y, f) { for (let j = -10; j <= 10; j++) put(frame, x + f * (4 - (j * j) / 28), y + j, hex("#8a5a2a")); for (let j = -9; j <= 9; j++) put(frame, x, y + j, hex("#e8e8e8")); }
function pillar(frame, x, broken, t) { if (!broken) { rect(frame, x, G - 64, 14, 64, "#8a8494", "#3a3440"); rect(frame, x - 2, G - 68, 18, 5, "#a8a2b0", "#3a3440"); } else for (let i = 0; i < 8; i++) { const k = Math.min(1.2, (t - broken)); rect(frame, x + (i % 3) * 5 + k * (i - 4) * 6, G - 60 + i * 7 + k * k * 40, 6, 6, "#8a8494", "#3a3440"); } }
function dragon(frame, cx, cy, t, k) { const P = put; const put2 = (f, x, y, c) => { for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) P(f, cx + (x - cx) * 2 + a, cy + (y - cy) * 2 + b, c); }; // dark winged dragon silhouette
  const c = "#2a1a3a", e = "#ff5a3a", fl = Math.sin(t * 6) * 8 * k;
  for (let j = -6; j <= 6; j++) for (let i = -18; i <= 18; i++) if ((i * i) / 324 + (j * j) / 36 <= 1) put2(frame, cx + i, cy + j, hex(c));
  for (let i = 0; i < 30; i++) for (let j = 0; j < 14 - i / 3; j++) { put2(frame, cx - 8 - i, cy - 4 - j - i * 0.6 + fl, hex(c)); put2(frame, cx + 8 + i, cy - 4 - j - i * 0.6 + fl, hex(c)); }
  rect(frame, cx - 12, cy + 8, 24, 20, c); rect(frame, cx - 10, cy + 24, 20, 16, "#3a2a4a"); rect(frame, cx - 6, cy + 30, 4, 4, e); rect(frame, cx + 4, cy + 30, 4, 4, e);
}

// ---------- effects ----------
const IDS = ["explosions/cartoon-pow", "impacts/ground-slam", "impacts/blunt-hit", "impacts/hit-spark", "impacts/crit-hit", "fire/fireball", "fire/flame-pillar",
  "explosions/small-explosion", "explosions/smoke-bomb", "explosions/big-explosion", "holy/sunburst", "pickups/collect-burst", "spawn/poof",
  "explosions/firework-burst", "explosions/dirt-explosion", "arcane/arcane-beam", "arcane/time-stop", "arcane/spell-charge", "lightning/lightning-strike", "lightning/zap-hit"];
const M = {}; for (const id of IDS) M[id] = await import(`${PFX}/fx/${id}.js`);
const live = [];
const fx = (id, o, from, to = Infinity, move = null) => live.push({ id, o, from, to, move, f: null });
const MAKO = ["#06140e", "#0e3a24", "#1a7a4a", "#3ad88a", "#9affc8", "#e8fff2", "#ffffff"];
const SHEIKAH = ["#06101e", "#0e2a4a", "#1a5a9a", "#3aa8f0", "#9ae0ff", "#e8f8ff", "#ffffff"];
const GOLD = ["#3a1a04", "#7a4a0a", "#c88a1a", "#ffc23d", "#ffe58a", "#fff6cf", "#ffffff"];
const STASIS = ["#2a1a04", "#7a5a0a", "#d8a81a", "#ffd23d", "#fff08a", "#fffacf", "#ffffff"];
const G = GY;
const T = { s11: w(261) };
fx("explosions/cartoon-pow", { x: 90, y: 150, text: "VS", seed: 3 }, w(25));
fx("holy/sunburst", { x: 150, y: G - 30, palette: MAKO, seed: 1 }, w(43), w(48));
fx("impacts/crit-hit", { x: 52, y: G - 20, seed: 1 }, w(54));
fx("explosions/dirt-explosion", { x: 30, y: G, seed: 2 }, w(57));
for (let i = 0; i < 3; i++) { fx("fire/fireball", { x: 30, y: G - 22, seed: i, radius: 3 }, w(64) + i * 0.5, w(64) + i * 0.5 + 0.7, { x0: 30, y0: G - 22, x1: 118, y1: G - 22 + i * 3, d: 0.7 }); fx("explosions/small-explosion", { x: 120, y: G - 20 + i * 3, seed: i + 3 }, w(64) + i * 0.5 + 0.7); }
for (let i = 0; i < 6; i++) fx("impacts/hit-spark", { x: 90 + (i % 3) * 3, y: G - 30 - (i % 2) * 6, seed: i }, w(80) + i * 0.3);
fx("impacts/crit-hit", { x: 90, y: G - 30, seed: 2 }, w(80));
fx("arcane/spell-charge", { x: 120, y: G - 20, palette: MAKO, seed: 2 }, w(86), w(105));
fx("pickups/collect-burst", { x: 60, y: G - 30, palette: SHEIKAH, seed: 1 }, w(106));
fx("arcane/time-stop", { x: 112, y: G - 30, palette: STASIS, seed: 3 }, w(118), w(132));
for (const [i, k] of [125, 126, 127, 128, 129].entries()) fx("impacts/hit-spark", { x: 106 + (i % 2) * 6, y: G - 34 + i * 3, seed: i + 2 }, w(k));
fx("explosions/small-explosion", { x: 112, y: G - 20, palette: STASIS, seed: 4 }, w(132));
fx("impacts/blunt-hit", { x: 24, y: G - 30, seed: 5 }, w(139));
fx("explosions/dirt-explosion", { x: 18, y: G, seed: 6 }, w(140));
for (let i = 0; i < 5; i++) fx("fire/flame-pillar", { x: 20 + i * 34, y: G, seed: i }, w(143) + i * 0.2, w(149));
fx("explosions/big-explosion", { x: 50, y: G - 10, seed: 7 }, w(157), w(160));
fx("arcane/arcane-beam", { x: 50, y: G - 30, palette: SHEIKAH, seed: 2 }, w(163), w(167) + 0.5);
fx("arcane/spell-charge", { x: 90, y: 80, palette: ["#10061e", "#2a1050", "#5a2a9a", "#9a5ae0", "#d8a8ff", "#ffffff"], seed: 3 }, w(171), w(173));
fx("explosions/big-explosion", { x: 70, y: G - 20, palette: ["#10061e", "#2a1050", "#5a2a9a", "#9a5ae0", "#d8a8ff", "#ffffff", "#ffffff"], seed: 8 }, w(176), w(179));
for (let i = 0; i < 7; i++) fx("lightning/lightning-strike", { x: 20 + ((i * 53) % 150), y: G, seed: i }, w(181) + i * 0.4);
fx("explosions/big-explosion", { x: 90, y: G - 10, seed: 9 }, w(189), w(192));
fx("arcane/arcane-beam", { x: 50, y: G - 26, palette: SHEIKAH, seed: 4 }, w(209), w(215));
fx("arcane/spell-charge", { x: 130, y: G - 20, palette: GOLD, seed: 5 }, w(218), w(223));
fx("explosions/cartoon-pow", { x: 90, y: 110, text: "!", palette: GOLD, seed: 6 }, w(223));
for (let i = 0; i < 12; i++) fx("impacts/hit-spark", { x: 46 + (i % 4) * 8, y: G - 36 + (i % 3) * 8, seed: i + 10 }, w(233) + i * 0.32);
fx("impacts/crit-hit", { x: 52, y: G - 30, seed: 7 }, w(244));
fx("impacts/crit-hit", { x: 56, y: G - 24, seed: 8 }, w(249));
fx("impacts/ground-slam", { x: 56, y: G, seed: 9 }, w(249) + 0.1);
for (const [i, at] of [w(315), w(316), w(318), w(319)].entries()) fx("explosions/firework-burst", { x: 40 + (i % 2) * 100, y: 60 + (i % 3) * 20, palette: i % 2 ? GOLD : MAKO, seed: i + 1 }, at);

// ---------- choreography ----------
const cl = (k) => Math.min(1, Math.max(0, k));
const sm = (a, b, t) => ease(cl((t - a) / (b - a)));
function track(keys, t) { if (t <= keys[0][0]) return keys[0].slice(1); for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) { const [t0, x0, y0] = keys[i - 1], [t1, x1, y1] = keys[i]; const k = ease((t - t0) / (t1 - t0)); return [lerp(x0, x1, k), lerp(y0, y1, k)]; } return keys.at(-1).slice(1); }
// [time, x, yOffsetAboveGround]
const heroK = [[0, 30, 0], [w(54), 30, 0], [w(54) + 0.1, 32, 0], [w(61), 10, 0], [w(75), 10, 0], [w(78), 60, 0], [w(86), 60, 0], [w(87), 30, 0], [w(118), 30, 0], [w(124), 84, 0], [w(130), 84, 0], [w(135), 84, 0], [w(136), 14, 20], [w(140), 14, 0],
  [w(149), 40, 0], [w(178), 40, 0], [w(189), 40, 0], [w(193), 20, 0], [w(199), 20, 0], [w(205), 34, 0]];
const mercK = [[0, 146, 0], [w(48), 146, 0], [w(52), 56, 0], [w(57), 70, 0], [w(64), 130, 0], [w(69), 130, 0], [w(75), 80, 0], [w(78), 98, 0], [w(86), 98, 0], [w(87), 130, 0], [w(118), 130, 0], [w(120), 112, 0], [w(132), 112, 0], [w(141), 120, 0],
  [w(165), 120, 0], [w(167), 130, 60], [w(170), 140, 0], [w(189), 140, 0], [w(193), 156, 0], [w(216), 150, 0], [w(228), 150, 0], [w(229), 120, 50], [w(233), 70, 0], [w(244), 70, 0], [w(247), 60, 70], [w(249), 60, 0], [w(260), 64, 0]];
function fighters(frame, t) {
  const step = Math.floor(t * 8) % 2;
  // pillar on the left
  pillar(frame, 2, t > w(139) ? w(139) : 0, t);
  // dragon in the sky
  if (t > w(171) && t < w(179)) { const k = sm(w(171), w(173), t); dragon(frame, 110, lerp(-40, 80, k), t, 1); if (t > w(173)) for (let i = 0; i < 4; i++) put(frame, 110, 120 + i, hex("#ffffff")); }
  const [hx, hu] = track(heroK, t), [mx, mu] = track(mercK, t);
  const [hx0] = track(heroK, t - 0.05), [mx0, mu0] = track(mercK, t - 0.05);
  const hMove = Math.abs(hx - hx0) > 0.25, mMove = Math.abs(mx - mx0) > 0.25, mFast = Math.abs(mx - mx0) > 2.2 || Math.abs(mu - mu0) > 2.2;
  const breathe = (k) => Math.round(Math.sin(t * 2.4 + k) * 0.6 + 0.4);
  const hy = G - 42 - hu + (hMove ? 0 : breathe(0)), my = G - 45 - mu + (mMove ? 0 : breathe(1));
  const heroDown = (t > w(193) && t < w(197)) || t > w(259), mercDown = t > w(193) && t < w(199);
  const frozen = t > w(118) && t < w(132);
  // --- mercenary ---
  const mf = !(t > w(52) && t < w(57)) && !(t > w(229) && t < w(249)) ? true : (hx > mx); // faces left by default
  const mFlip = t > w(229) && t < w(249) ? hx < mx : true;
  const mTint = frozen ? hex("#ffd23d") : (t > w(86) && t < w(105) && step) ? hex("#3ad88a") : (t > w(218) && t < w(233) && step) ? hex("#ffe58a") : 0;
  if (!(t > w(229) && t < w(244) && step && (Math.floor(t * 12) % 3 === 0))) {
    if (mercDown) blit(frame, MERC, mx - 6, G - 36, mFlip, 3, 0, true);
    else {
      if (mFast) for (let g = 3; g >= 1; g--) { const [gx, gu] = track(mercK, t - g * 0.04); blit(frame, MERC2, gx, G - 45 - gu, mFlip, 3, hex(["#1a2a6a", "#2a4a9a", "#4a7ad8"][g - 1])); }
      blit(frame, mMove && step ? MERC2 : MERC, mx, my, mFlip, 3, mTint);
      for (let i = 0; i < 7; i++) { const sx = mx + (mFlip ? 24 + i * 1.6 : 12 - i * 1.6), sy = my + 20 + Math.sin(t * 9 + i * 0.8) * (i / 3) + (mMove ? -i * 0.3 : i * 0.4); rect(frame, sx, sy, 2, 2, i % 3 ? "#d8321e" : "#9a1e14"); }
    }
    const f = mFlip ? -1 : 1, hxp = mx + (mFlip ? 6 : 30), hyp = my + 26;
    let ang;
    if (t < w(43)) ang = null;
    else if (t > w(52) && t < w(55)) ang = f > 0 ? lerp(-2.2, 0.6, sm(w(53), w(54), t)) : Math.PI - lerp(-2.2, 0.6, sm(w(53), w(54), t));
    else if (t > w(69) && t < w(75)) ang = Math.PI + Math.sin(t * 14) * 1.1;
    else if (t > w(78) && t < w(86)) ang = Math.PI - 0.15 + Math.sin(t * 10) * 0.2;
    else if (t > w(229) && t < w(249)) ang = (f > 0 ? 0 : Math.PI) + Math.sin(t * 22) * 1.4;
    else if (t > w(249) && t < w(252)) ang = f > 0 ? 1.1 : Math.PI - 1.1;
    else if (t > T.s11 - 2) ang = mFlip ? Math.PI + 0.35 + Math.sin(t * 2) * 0.05 : -0.35;
    else ang = f > 0 ? -1.2 : Math.PI + 1.2;
    if (ang !== null && !mercDown) blade(frame, hxp, hyp, ang, 40, 8, "#a8b0bc", "#e8eef8", "#4a3a2a");
    if (t > w(229) && t < w(244)) arc(frame, hx + 18, G - 30, 26, t * 9 % 6.28, t * 9 % 6.28 + 1.6, "#ffe58a");
    if (t > w(52) && t < w(54) + 0.2) arc(frame, mx + 15, my + 20, 30, -1.8, 0.8, "#cfe0ff");
  }
  // --- hero ---
  const hTint = (t > w(54) && t < w(55)) || (t > w(244) && t < w(245)) ? (step ? hex("#ffffff") : 0) : (t > w(197) && t < w(259)) ? hex("#6a3a3a") : 0;
  if (heroDown) blit(frame, HERO, hx - 4, G - 34, false, 3, 0, true);
  else {
    blit(frame, hMove && step ? HERO2 : HERO, hx, hy, false, 3, hTint);
    if (t > w(56) && t < w(61)) for (let i = 0; i < 5; i++) { const k = (t * 3 + i * 0.2) % 1; rect(frame, hx + 30 + k * 14, G - 2 - k * 8 - (i % 2) * 2, 3, 3, ["#a8906a", "#c8b08a", "#8a7050"][i % 3]); }
    const bowNow = (t > w(62) && t < w(67)) || (t > w(204) && t < w(212)) || (t > w(160) && t < w(165));
    if (bowNow) bow(frame, hx + 34, hy + 24, 1);
    else if (t > w(32) && t < w(250)) {
      let ang = -0.9;
      if (t > w(124) && t < w(131)) ang = -1.6 + (Math.sin(t * 16) + 1) * 1.1;
      if (t > w(78) && t < w(86)) ang = -0.2 + Math.sin(t * 10) * 0.2;
      blade(frame, hx + 30, hy + 25, ang, 20, 3, "#d8e0f0", "#ffffff", "#2a4aa0");
      if (t > w(124) && t < w(131) && step) arc(frame, hx + 30, hy + 25, 22, -1.6, 0.8, "#9ae0ff");
    }
    if (t > w(38) && !bowNow) shield(frame, hx + 10, hy + 27);
  }
  // rock barrier
  if (t > w(151) && t < w(160)) { const r = 18 + Math.sin(t * 10); ring(frame, hx + 18, hy + 22, r + 6, "#ff9a3a"); ring(frame, hx + 18, hy + 22, r + 5, "#c86a2a"); }
  // the arrow at the end
  if (t > w(209) && t < w(229)) { const ax = lerp(hx + 36, 150, sm(w(209), w(229), t)); rect(frame, ax, G - 20, 12, 2, "#9ae0ff"); }
  // the lost sword spinning away
  if (t > w(251) && t < w(258) + 4) { const k = sm(w(251), w(257), t), a = k * 18; blade(frame, lerp(56, 6, k), lerp(G - 40, G - 6, k) - Math.sin(k * Math.PI) * 50, k < 1 ? a : -1.4, 15, 3, "#d8e0f0", "#ffffff", "#2a4aa0"); }
  if (t > w(193) && t < w(194)) { /* both crash */ }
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
  { t0: 0.3, t1: w(11), text: ["LINK", "VS", "CLOUD"], size: 62, color: "#ffd24a" },
  { t0: w(116), t1: w(120), text: ["STASIS"], size: 60, color: "#ffd23d" },
  { t0: w(141), t1: w(145), text: ["FIRAGA"], size: 60, color: "#ff8a2a" },
  { t0: w(171), t1: w(175), text: ["SUMMON"], size: 60, color: "#d8a8ff" },
  { t0: w(178), t1: w(182), text: ["LIGHTNING", "FURY"], size: 52, color: "#9ae0ff" },
  { t0: w(216), t1: w(222), text: ["LIMIT", "BREAK"], size: 60, color: "#ffe58a" },
  { t0: w(223), t1: w(227), text: ["OMNISLASH!"], size: 64, color: "#ffe58a" },
  { t0: w(315), t1: 999, text: ["WINNER!"], size: 80, color: "#ffd24a" },
];
const STATS = [["STRENGTH", 3, 5], ["SPEED", 3, 5], ["MAGIC", 4, 4], ["ARSENAL", 5, 2], ["DEFENSE", 5, 3], ["FINISHER", 3, 5]];
const full = createCanvas(W * S, H * S), ctx = full.getContext("2d"), small = createCanvas(W, H), sctx = small.getContext("2d");
ctx.imageSmoothingEnabled = false;
function wrap(text, max) { const out = []; let line = ""; for (const s of text.split(" ")) { const tr = line ? line + " " + s : s; if (ctx.measureText(tr).width > max && line) { out.push(line); line = s; } else line = tr; } out.push(line); return out; }
function shadowText(s, x, y, color) { ctx.fillStyle = "#1a0e14"; ctx.fillText(s, x + 6, y + 6); ctx.fillStyle = color; ctx.fillText(s, x, y); }
function overlays(t) {
  if (t > w(259) && t < w(261)) { ctx.fillStyle = "rgba(0,0,0,0.55)"; ctx.fillRect(0, 0, W * S, H * S); }
  ctx.textAlign = "center"; ctx.textBaseline = "top";
  for (const ti of titles) if (t >= ti.t0 && t < ti.t1) { const k = Math.min(1, (t - ti.t0) / 0.25); ctx.font = `${Math.round(ti.size * (1.4 - 0.4 * k))}px Pixel`; ti.text.forEach((s, i) => shadowText(s, 540, 150 + i * ti.size * 1.35, ti.color)); }
  if (t >= w(270) && t < w(301)) {
    const k = Math.min(1, (t - w(270)) / 0.4);
    ctx.globalAlpha = k; ctx.fillStyle = "rgba(14,8,20,0.9)"; ctx.fillRect(60, 300, 960, 1080); ctx.strokeStyle = "#ffd24a"; ctx.lineWidth = 8; ctx.strokeRect(60, 300, 960, 1080);
    ctx.font = "40px Pixel"; shadowText("LINK  VS  CLOUD", 540, 340, "#ffd24a");
    STATS.forEach(([name, a, b], i) => { const y = 440 + i * 140, g = Math.min(1, Math.max(0, (t - w(271) - i * 0.4) / 0.5)); ctx.font = "30px Pixel"; ctx.fillStyle = "#ffffff"; ctx.fillText(name, 540, y); ctx.fillStyle = "#e0702a"; ctx.fillRect(520 - a * 80 * g, y + 46, a * 80 * g, 36); ctx.fillStyle = "#ffd24a"; ctx.fillRect(560, y + 46, b * 80 * g, 36); });
    ctx.font = "20px Pixel"; ctx.fillStyle = "#b8b0c8"; ctx.fillText("QUALITATIVE MATCHUP, NOT IN-GAME STATS", 540, 1310); ctx.globalAlpha = 1;
  }
  if (t > w(315)) { ctx.fillStyle = "rgba(10,8,20,0.85)"; ctx.fillRect(110, 470, 860, 116); ctx.font = "22px Pixel"; ctx.fillStyle = "#d8d0e8"; ctx.fillText("HYPOTHETICAL OUTCOME USING COMPOSITE", 540, 330 + 160); ctx.fillText("GAME ABILITIES FROM BOTH CHARACTERS", 540, 366 + 160); }
  const cue = cues.find((c) => t >= c.start && t < c.end);
  if (cue) { ctx.font = "40px Pixel"; const lines = wrap(cue.text.toUpperCase(), 960), h = lines.length * 56 + 34, y0 = 1580; ctx.fillStyle = "rgba(10,8,20,0.82)"; ctx.fillRect(40, y0, 1000, h); ctx.strokeStyle = "#ffd24a"; ctx.lineWidth = 6; ctx.strokeRect(40, y0, 1000, h); lines.forEach((s, i) => { ctx.fillStyle = "#ffffff"; ctx.fillText(s, 540, y0 + 22 + i * 56); }); }
}
const SHAKES = [w(54), w(80), w(132), w(139), w(157), w(176), w(181), w(189), w(244), w(249)];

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
