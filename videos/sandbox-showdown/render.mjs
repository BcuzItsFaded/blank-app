// Sandbox Showdown: pixel-art battle video renderer (original fighters, pixelfx effects).
// node render.mjs [seconds]  -> out/sample.mp4 (picture only; audio muxed by mix.py)
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const PFX = "/home/user/patch-gg/pixelfx/src";
const { createFrame, clearFrame, createFx, composite, hex, PAL } = await import(`${PFX}/core/index.js`);
const fxm = async (id) => import(`${PFX}/fx/${id}.js`);
const require = createRequire("/home/user/blank-app/.claude/skills/directing-stickman-videos/package.json");
const { createCanvas, GlobalFonts, ImageData } = require("@napi-rs/canvas");

const HERE = path.dirname(fileURLToPath(import.meta.url));
GlobalFonts.registerFromPath(path.join(HERE, "../low-fade/fonts/PressStart2P-Regular.ttf"), "Pixel");
const W = 180, H = 320, S = 6, FPS = 30, GY = 250;
const SECONDS = Number(process.argv[2] || 20);
const words = JSON.parse(fs.readFileSync(path.join(HERE, "words.json"))).words;
const wt = (w, n = 1) => { let k = 0; for (const x of words) if (x.word.toLowerCase().replace(/[^a-z']/g, "") === w && ++k === n) return x.start; throw new Error(w); };

// ---------- background: two worlds meeting in one forest ----------
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const by = (x, y) => BAYER[((y & 3) << 2) | (x & 3)] / 16;
const mix = (a, b, t) => { const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t, bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t; return ((255 << 24) | (bl << 16) | (g << 8) | r) >>> 0; };
function background(stormy) {
  const bg = new Uint32Array(W * H);
  const top = hex(stormy ? "#0b0718" : "#0d1030"), low = hex(stormy ? "#3a1430" : "#2c2350");
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let c = mix(top, low, Math.min(1, Math.floor((y / GY) * 6 + by(x, y)) / 5));
    const r = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453 % 1;
    if (y < 150 && Math.abs(r) > 0.996) c = hex("#d8d0ff");
    bg[y * W + x] = c;
  }
  // left: blocky cube trees; right: round-canopy trees
  const put = (x, y, c) => { if (x >= 0 && x < W && y >= 0 && y < H) bg[y * W + x] = c; };
  const leafB = [hex("#1d4a26"), hex("#2a6a30"), hex("#173b1f")], trunk = hex("#4a3020");
  for (const tx of [6, 34, 62]) {
    const h = 46 + (tx % 20);
    for (let y = GY - h; y < GY; y++) for (let x = tx + 6; x < tx + 10; x++) put(x, y, trunk);
    for (let y = GY - h - 20; y < GY - h + 12; y++) for (let x = tx - 2; x < tx + 18; x++)
      put(x, y, leafB[(Math.floor(x / 4) + Math.floor(y / 4)) % 3]);
  }
  const leafR = [hex("#24553a"), hex("#357a46"), hex("#1a3e2b")];
  for (const tx of [118, 150, 174]) {
    const h = 54 + (tx % 13);
    for (let y = GY - h; y < GY; y++) for (let x = tx - 2; x < tx + 2; x++) put(x, y, hex("#5a3a26"));
    for (let y = -16; y <= 16; y++) for (let x = -16; x <= 16; x++) {
      const d = Math.hypot(x, y * 1.15);
      if (d < 15 + Math.sin(Math.atan2(y, x) * 6) * 1.5) put(tx + x, GY - h + y, leafR[d > 11 ? 2 : (x + y < -4 ? 1 : 0)]);
    }
  }
  // ground: grass blocks on the left, smooth grassy dirt on the right
  for (let y = GY; y < H; y++) for (let x = 0; x < W; x++) {
    const gy = y - GY;
    if (x < 90) {
      const bx = Math.floor(x / 10), byk = Math.floor(gy / 10);
      let c = gy < 3 ? hex("#4f9a32") : gy < 5 ? hex("#3e7d2a") : hex("#7a5230");
      if (gy >= 5 && ((bx * 7 + byk * 3 + x * 5 + y * 11) % 13 === 0)) c = hex("#5c3c22");
      if (x % 10 === 0 || gy % 10 === 0) c = mix(c, hex("#000000"), 0.25);
      bg[y * W + x] = c;
    } else {
      bg[y * W + x] = gy < 4 ? hex("#5fb84a") : gy < 7 ? hex("#3f8a35") : mix(hex("#6a4426"), hex("#3a2414"), Math.min(1, gy / 70));
    }
  }
  return bg;
}
const BG = background(false), BG_STORM = background(true);

// ---------- original fighters ----------
// the Miner: a blocky figure in dark enchanted plate. the Sky Knight: a lean 2D warrior in solar-flame armor
function sprite(rows, pal) {
  const h = rows.length, w = rows[0].length, px = new Uint32Array(w * h);
  rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== ".") px[y * w + x] = hex(pal[ch]); }));
  return { w, h, px };
}
const MINER_PAL = { a: "#2d2a30", b: "#4a4550", c: "#615a6a", s: "#c8946a", e: "#3b2a6a", p: "#9a5cff", k: "#16121a", l: "#3a3640" };
const minerRows = (step) => [
  "..aaaaaaaa..", "..abbbbbba..", "..assssssa..", "..asekkesa..", "..assssssa..", "..asssssssa.".slice(0, 12), "...aaaaaa...",
  ".cbbbbbbbbc.", "cbbpbbbbbbbc".slice(0, 12), "cbbbbbbbpbbc", "cbbbbbbbbbbc", "sbbbbpbbbbbs", "s.bbbbbbbb.s", "s.aaaaaaaa.s",
  "..aaaaaaaa..", "..llll.llll.".slice(0, 12),
  ...(step ? ["..llll..lll.", "..lll...lll.", "..lll...lll.", ".kkkk...kkk."] : ["..llll.llll.", "..llll.llll.", "..llll.llll.", ".kkkk.kkkk.."]),
];
const KNIGHT_PAL = { o: "#f2701f", y: "#ffc23d", w: "#fff3a6", r: "#a82a1a", s: "#e6b48a", h: "#2a1a12", k: "#1a0e0a", c: "#7a1a2a", g: "#bfffe0" };
const knightRows = (step) => [
  "...yyyy....", "..yoooy....", ".yowwooy...", ".ohhssho...", "..hskskh...", "..ossso....",
  ".ccooooo...", "ccoyoyoor..", "ccooooyos..", "ccorrrros..", "ccoyoooo...", ".cooooooo..", "..rr..rr...",
  ...(step ? ["..oo...oo..", "..oo..oo...", ".kkk..kkk.."] : ["..oo..oo...", "..oo..oo...", ".kkk.kkk..."]),
];
const MINER = [sprite(minerRows(0), MINER_PAL), sprite(minerRows(1), MINER_PAL)];
const KNIGHT = [sprite(knightRows(0), KNIGHT_PAL), sprite(knightRows(1), KNIGHT_PAL)];
const SCALE2 = 2; // fighters are drawn at 2x grid pixels so they read on a phone
function blit(frame, spr, x, y, flip = false, scale = SCALE2, tint = 0) {
  const C = frame.color;
  for (let j = 0; j < spr.h * scale; j++) for (let i = 0; i < spr.w * scale; i++) {
    const sx = Math.floor(i / scale), sy = Math.floor(j / scale);
    let c = spr.px[sy * spr.w + (flip ? spr.w - 1 - sx : sx)];
    if (!c) continue;
    if (tint) c = mix(c, tint, 0.5);
    const X = Math.round(x + i), Y = Math.round(y + j);
    if (X >= 0 && X < W && Y >= 0 && Y < H) C[Y * W + X] = c;
  }
}
// a blade the knight holds: a glowing green-white sword
function blade(frame, x, y, ang, len = 26) {
  for (let i = 0; i < len; i++) {
    const X = Math.round(x + Math.cos(ang) * i), Y = Math.round(y + Math.sin(ang) * i);
    if (X < 0 || X >= W || Y < 0 || Y >= H) continue;
    frame.color[Y * W + X] = hex(i < 5 ? "#6a4a2a" : i > len - 3 ? "#ffffff" : "#bfffe0");
    frame.light[Y * W + X] = hex("#103a2a");
  }
}

// ---------- extra backgrounds ----------
function skyBg(top, low, clouds) {
  const bg = new Uint32Array(W * H), a = hex(top), b = hex(low);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let c = mix(a, b, Math.min(1, Math.floor((y / H) * 7 + by(x, y)) / 6));
    if (clouds && (Math.sin(x * 0.07 + y * 0.02) + Math.sin(x * 0.023 - y * 0.05)) > 1.55 && y % 40 < 22) c = mix(c, hex(clouds), 0.5);
    bg[y * W + x] = c;
  }
  return bg;
}
const BG_SKY = skyBg("#120c2a", "#5a2a4a", "#9a6aa0");
const BG_SUNSET = (() => {
  const s = background(false), sky = skyBg("#2a0610", "#e2482a", null);
  for (let i = 0; i < W * H; i++) if (Math.floor(i / W) < GY) {
    const c = s[i], r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    s[i] = r + g + b < 110 ? sky[i] : mix(c, hex("#1a0608"), 0.55);   // trees become silhouettes
  }
  for (let y = 150; y < 196; y++) for (let x = 64; x < 116; x++) if (Math.hypot(x - 90, y - 196) < 30) s[y * W + x] = hex(y % 6 < 4 ? "#ffb03a" : "#ff7a2a");
  return s;
})();

// ---------- effects ----------
const M = {};
for (const id of ["arcane/portal", "lightning/lightning-strike", "holy/sunburst", "critters/slime", "impacts/hit-spark", "spawn/poof",
  "explosions/cartoon-pow", "arcane/rune-circle", "pickups/potion", "impacts/crit-hit", "projectiles/arrow", "explosions/small-explosion",
  "explosions/big-explosion", "explosions/firework-burst", "shadow/eclipse", "shadow/void-orb", "pickups/collect-burst"]) M[id] = await fxm(id);
const live = [];
const spawnFx = (id, o, from, to = Infinity, move = null) => live.push({ id, o, from, to, move, fx: null });
const SCENES = { s2: wt("steve", 2), s3: wt("but", 2), s4: wt("steve", 3), s5: 59.9, s6: 72.5, s7: 86.3, s8: 98.5 };
const T = {
  conquered: wt("conquered"), monsters: wt("monsters"), dims: wt("dimensions"), defeated: wt("defeated"), bosses: wt("bosses"),
  but: wt("but"), steve: wt("steve"), terrarian: wt("terrarian"), death: wt("death"), enchanted: wt("enchanted"),
  potions: wt("potions"), golden: wt("golden"), totem: wt("totem"), elytra: wt("elytra"), fireworks: wt("fireworks"),
};
const GOLD = ["#3a1a04", "#7a4a0a", "#c88a1a", "#ffc23d", "#ffe58a", "#fff6cf", "#ffffff"];
// scene 1
spawnFx("arcane/portal", { x: 90, y: GY, width: 22, height: 40, seed: 2 }, 0.2, T.terrarian);
spawnFx("lightning/lightning-strike", { x: 90, y: GY, seed: 7 }, 0.1, 3.2);
spawnFx("critters/slime", { x: 34, y: GY, flip: true, seed: 4 }, T.conquered - 0.4, T.monsters + 0.5);
spawnFx("impacts/hit-spark", { x: 34, y: GY, height: 10, seed: 5 }, T.monsters + 0.3);
spawnFx("spawn/poof", { x: 34, y: GY, seed: 6 }, T.monsters + 0.45);
spawnFx("arcane/portal", { x: 150, y: GY - 120, width: 14, height: 24, palette: PAL.fire, seed: 9 }, T.dims - 0.2, T.bosses + 0.6);
spawnFx("holy/sunburst", { x: 140, y: GY - 34, seed: 2 }, T.defeated, T.but + 0.6);
spawnFx("explosions/cartoon-pow", { x: 90, y: 150, text: "VS", seed: 3 }, T.steve + 0.1);
spawnFx("lightning/lightning-strike", { x: 90, y: GY, seed: 12 }, T.death - 0.8, SCENES.s2);
// scene 2: the miner's kit
spawnFx("shadow/void-orb", { x: 130, y: 120, seed: 3 }, SCENES.s2, T.enchanted - 0.6);
spawnFx("impacts/crit-hit", { x: 126, y: 104, seed: 4 }, 16.1);
spawnFx("spawn/poof", { x: 130, y: 110, seed: 8 }, 16.4);
spawnFx("arcane/rune-circle", { x: 90, y: GY, seed: 8 }, T.enchanted, T.elytra);
spawnFx("pickups/potion", { x: 146, y: 214, seed: 5 }, T.potions - 0.1, T.elytra);
spawnFx("pickups/collect-burst", { x: 34, y: 214, palette: GOLD, seed: 2 }, T.golden);
spawnFx("holy/sunburst", { x: 34, y: 150, palette: GOLD, seed: 6 }, T.totem, T.elytra);
spawnFx("explosions/firework-burst", { x: 60, y: 70, seed: 3 }, T.fireworks);
spawnFx("explosions/firework-burst", { x: 130, y: 50, seed: 8 }, T.fireworks + 0.6);
// scene 3: the terrarian's kit
spawnFx("shadow/eclipse", { x: 90, y: 70, seed: 2 }, SCENES.s3 + 2.5, 34.4);
spawnFx("impacts/crit-hit", { x: 90, y: 70, seed: 9 }, 34.0);
spawnFx("explosions/firework-burst", { x: 90, y: 70, palette: PAL.arcane, seed: 5 }, 34.3);
// scene 4: arrows, tnt, the blade swarm
for (const [i, at] of [48.4, 48.9, 49.3].entries())
  spawnFx("projectiles/arrow", { x: 46, y: 222 - i * 4, seed: i }, at, at + 0.5, { x0: 46, y0: 222 - i * 4, x1: 150, y1: 214 - i * 6, d: 0.5 });
spawnFx("impacts/hit-spark", { x: 150, y: GY, flip: true, height: 30, seed: 3 }, 48.9);
spawnFx("explosions/small-explosion", { x: 132, y: GY, seed: 7 }, 51.0, 54);
for (const [i, at] of [54.4, 54.9, 55.5, 55.9, 56.5].entries()) spawnFx("impacts/hit-spark", { x: 40 + (i % 3) * 8, y: GY - 6 - i * 6, flip: true, height: 6, palette: PAL.ice, seed: i }, at);
spawnFx("explosions/small-explosion", { x: 40, y: GY, palette: PAL.ice, seed: 3 }, 57.4, 59.5);
// scene 5: up in the sky
for (const [i, at] of [61.5, 64.5, 67.0].entries()) spawnFx("explosions/firework-burst", { x: 40 + i * 50, y: 90 + (i % 2) * 40, seed: 11 + i }, at);
for (const at of [67.8, 68.6, 69.9, 70.4, 70.9, 71.4]) spawnFx("impacts/hit-spark", { x: 70 + (at * 37 % 30), y: 120 + (at * 53 % 40), flip: true, height: 4, palette: PAL.ice, seed: Math.round(at) }, at);
// scene 6: last stand
spawnFx("pickups/collect-burst", { x: 50, y: GY - 10, palette: GOLD, seed: 7 }, SCENES.s6 + 0.1);
spawnFx("impacts/crit-hit", { x: 132, y: 220, flip: true, seed: 2 }, 73.9);
spawnFx("impacts/crit-hit", { x: 92, y: 222, seed: 6 }, 75.0);
spawnFx("holy/sunburst", { x: 94, y: 216, palette: GOLD, seed: 4 }, 77.1, 79.2);
spawnFx("explosions/firework-burst", { x: 94, y: 200, palette: GOLD, seed: 2 }, 77.2);
// scene 7: the final barrage
spawnFx("explosions/big-explosion", { x: 60, y: GY, seed: 4 }, 96.6, 98.2);
// scene 8: verdict
spawnFx("explosions/firework-burst", { x: 50, y: 70, palette: GOLD, seed: 1 }, 115.4);
spawnFx("explosions/firework-burst", { x: 130, y: 60, palette: PAL.ice, seed: 2 }, 116.0);

// ---------- fighters and props per scene ----------
const lerp = (a, b, k) => a + (b - a) * Math.min(1, Math.max(0, k));
const ease = (k) => 1 - (1 - Math.min(1, Math.max(0, k))) ** 3;
function block(frame, x, y, c1, c2) { // a 6x6 stone/dirt block
  for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) {
    const X = x + i, Y = y + j; if (X < 0 || X >= W || Y < 0 || Y >= H) continue;
    frame.color[Y * W + X] = hex(i === 0 || j === 0 ? "#2a2630" : (i * 3 + j * 5) % 7 === 0 ? c2 : c1);
  }
}
function icon(frame, kind, x, y) { // tiny item icons, original drawings
  const P = { apple: ["..g..", ".yyy.", "yyyyy", "yyyyy", ".yyy."], totem: [".yyy.", "ykyky", ".yyy.", "yyyyy", ".y.y."],
    shield: ["bbbbb", "bwwwb", "bwbwb", "bwwwb", ".bbb."] }[kind];
  const C = { g: "#3fae3a", y: "#ffd24a", k: "#3a2a10", b: "#5a3a20", w: "#a8a8b8" };
  P.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== ".") for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { const X = x + i * 2 + a, Y = y + j * 2 + b; if (X >= 0 && X < W && Y >= 0 && Y < H) frame.color[Y * W + X] = hex(C[ch]); } }));
}
function board(frame, x, y) { for (let i = -10; i < 12; i++) { const X = Math.round(x + i), Y = Math.round(y); if (X >= 0 && X < W && Y >= 0 && Y + 1 < H) { frame.color[Y * W + X] = hex("#3a3a5a"); frame.color[(Y + 1) * W + X] = hex("#ff8a2a"); frame.light[(Y + 1) * W + X] = hex("#401800"); } } }
function swarm(frame, t, cx, cy, n, r, spin, len = 14) { // spinning green-white blades
  for (let i = 0; i < n; i++) { const a = spin * t + (i * Math.PI * 2) / n; blade(frame, cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.7, a + 1.2, len); }
}
function dragon(frame, t) { // a dark winged silhouette, original
  const cx = 130, cy = 104, flap = Math.sin(t * 6) * 6;
  for (let y = -20; y < 20; y++) for (let x = -40; x < 40; x++) {
    const body = Math.hypot(x / 18, y / 5) < 1, wing = Math.abs(x) > 6 && Math.abs(x) < 38 && y > -16 - flap * (Math.abs(x) / 38) && y < -2 - Math.abs(x) * 0.15 - flap * (Math.abs(x) / 38) + 8 * (Math.abs(x) / 38);
    if (body || wing) frame.color[(cy + y) * W + cx + x] = hex(body ? "#1a1024" : "#24162e");
  }
  frame.color[(cy - 2) * W + cx - 16] = hex("#e05aff"); frame.light[(cy - 2) * W + cx - 16] = hex("#401060");
}
function bossEye(frame, t, alpha) { // a pale giant eye looming in the sky, original
  if (alpha <= 0) return;
  for (let y = -26; y < 26; y++) for (let x = -40; x < 40; x++) {
    const d = Math.hypot(x / 40, y / 22); if (d > 1) continue;
    const X = 90 + x, Y = 74 + y; if (by(X, Y) > alpha) continue;
    frame.color[Y * W + X] = hex(d < 0.32 ? (Math.hypot(x - Math.sin(t) * 4, y) < 5 ? "#0a0a10" : "#3ad0c0") : d < 0.9 ? "#c8d0c8" : "#6a7268");
  }
}
const fort = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) fort.push({ x: 20 + c * 6, y: GY - 6 - r * 6, at: 47.4 + (r * 4 + c) * 0.06, gone: 54.4 + ((r * 7 + c * 3) % 10) * 0.42 });

function fighters(frame, t) {
  const walk = Math.floor(t * 6) % 2, bob = Math.round(Math.sin(t * 3));
  if (t < SCENES.s2) {
    const p = Math.min(1, Math.max(0, (t - 2.6) / 1.6));
    if (t > 2.6) blit(frame, MINER[p < 1 ? walk : 0], 90 - 12 - p * 46, GY - 40, false);
    if (t > T.defeated) { const y = -40 + (GY - 32 + 40) * ease((t - T.defeated) / 1.2); blit(frame, KNIGHT[0], 128, y, true); blade(frame, 130, y + 14, -2.4); }
  } else if (t < SCENES.s3) {
    if (t < T.enchanted - 0.6) { dragon(frame, t); blit(frame, MINER[walk], 60, GY - 40 + bob, false); blade(frame, 84, GY - 20, -0.9, 14); }
    else if (t < T.elytra) {
      const tint = t > T.enchanted && Math.floor(t * 8) % 3 === 0 ? hex("#b07aff") : 0;
      blit(frame, MINER[0], 90 - 18, GY - 60 + bob, false, 3, tint);
      if (t > T.golden) icon(frame, "apple", 28, 200);
      if (t > T.totem) icon(frame, "totem", 28, 140);
      if (t > T.enchanted + 0.4) icon(frame, "shield", 146, 140);
    } else { const k = (t - T.elytra) / 3; blit(frame, MINER[0], lerp(40, 120, k), lerp(GY - 40, 40, ease(k)), false); }
  } else if (t < SCENES.s4) {
    const y = GY - 52 + bob;
    blit(frame, KNIGHT[0], 90 - 16, y, false, 3);
    bossEye(frame, t, t > 32.4 ? Math.min(1, (t - 32.4) / 0.6) - Math.max(0, (t - 34.2) * 1.5) : 0);
    if (t > 35.7) swarm(frame, t, 90, y + 20, t > 37.9 ? 6 : 3, 30, 4);
    if (t > 40.1) for (let i = 0; i < 4; i++) { const k = ((t - 40.1) * 1.3 + i * 0.25) % 1; blade(frame, 100 + k * 90, 150 + i * 12, 0, 12); }
  } else if (t < SCENES.s5) {
    for (const b of fort) if (t > b.at && t < b.gone) block(frame, b.x, b.y, "#7a7a84", "#5a5a64");
    const hop = t > 48.6 && t < 49.6 ? Math.sin((t - 48.6) * Math.PI) * 26 : 0;
    blit(frame, MINER[walk], 48, GY - 40, false); blade(frame, 70, GY - 22, -0.6, 10);
    blit(frame, KNIGHT[0], 130, GY - 32 - hop, true); blade(frame, 132, GY - 18 - hop, -2.4);
    if (t > 50.2 && t < 51.0) { const k = (t - 50.2) / 0.8; block(frame, Math.round(lerp(60, 128, k)), Math.round(GY - 30 - Math.sin(k * Math.PI) * 40), "#d03a2a", "#f2f2f2"); }
    if (t > 52.9) for (let i = 0; i < 5; i++) { const k = ((t - 52.9) * 0.9 + i * 0.2) % 1; blade(frame, lerp(126, 10, k), GY - 10 - i * 6 + Math.sin(k * 9 + i) * 4, Math.PI + 0.1, 14); }
  } else if (t < SCENES.s6) {
    const mx = 60 + Math.sin(t * 1.7) * 30, my = 150 + Math.sin(t * 2.3) * 40 + (t > 68.8 ? Math.sin(t * 13) * 6 : 0);
    blit(frame, MINER[0], mx, my, false);
    for (let i = 1; i < 6; i++) { const X = Math.round(mx + 10 - i * 4), Y = Math.round(my + 36 + i * 3); if (X >= 0 && Y < H) frame.light[Y * W + X] = hex("#603010"); }
    const kx = 130 + Math.sin(t * 1.3) * 14, ky = 110 + Math.sin(t * 1.9) * 30;
    blit(frame, KNIGHT[0], kx, ky, true); board(frame, kx + 10, ky + 33); blade(frame, kx + 2, ky + 14, -2.4);
    if (t > 63.9) for (let i = 0; i < 6; i++) { const k = ((t - 63.9) * 1.4 + i / 6) % 1; blade(frame, lerp(kx, mx + 12, k), lerp(ky + 16, my + 18, k) + Math.sin(k * 7 + i) * 10, Math.PI + 0.3, 12); }
  } else if (t < SCENES.s7) {
    const k = ease((t - 72.9) / 0.9), mx = lerp(40, 108, k), hurt = t > 74.6 && t < 77.1;
    const tint = t < 73 && Math.floor(t * 10) % 2 ? hex("#ffd24a") : hurt && Math.floor(t * 8) % 2 ? hex("#ff3a2a") : t > 77.1 && t < 78.4 ? hex("#ffe58a") : 0;
    blit(frame, MINER[t < 73.8 && t > 72.9 ? walk : 0], mx, GY - 40, false, 2, tint); blade(frame, mx + 22, GY - 22, t > 73.6 && t < 74.2 ? 0 : -0.9, 14);
    blit(frame, KNIGHT[0], 132, GY - 32, true); blade(frame, 134, GY - 18, -2.4);
    if (t > 74.6 && t < 75.4) for (let i = 0; i < 4; i++) blade(frame, lerp(130, mx + 14, (t - 74.6) / 0.6 + i * 0.1), GY - 14 - i * 5, Math.PI, 12);
    if (t > 79.6) swarm(frame, t, 140, GY - 18, 3 + Math.min(5, Math.floor(t - 79.6)), 22, 3, 12);
  } else if (t < SCENES.s8) {
    const gone = t > 97.0;
    if (!gone) { blit(frame, MINER[0], 48, GY - 40, false); icon(frame, "shield", 72, GY - 30); }
    else { for (let i = 0; i < 5; i++) { const k = Math.min(1, (t - 97) / 1.2); icon(frame, ["apple", "totem", "shield", "apple", "totem"][i], Math.round(58 + Math.cos(i * 1.3) * 50 * k), Math.round(GY - 20 - Math.sin(i * 1.3 + 0.4) * 40 * k + 60 * k * k)); } }
    blit(frame, KNIGHT[0], 136, GY - 32, true); blade(frame, 138, GY - 18, -2.4);
    if (t > 88.4 && !gone) { const k = Math.min(1, (t - 88.4) / 8.2); const n = 4 + Math.floor(k * 14); for (let i = 0; i < n; i++) { const a = t * 2.5 + i * 2.4, r = lerp(110, 6, ease(Math.max(0, (t - 95.5) / 1.2))) * (0.6 + 0.4 * ((i * 7) % 5) / 5); blade(frame, 60 + Math.cos(a) * r, GY - 24 + Math.sin(a) * r * 0.8, a + 2, 13); } }
  } else {
    blit(frame, KNIGHT[0], 90 - 16, GY - 48, false, 3); blade(frame, 96, GY - 30, -1.57, 34);
    for (let i = 0; i < 14; i++) frame.color[(GY - 2) * W + 22 + i] = hex(i < 4 ? "#3a2a18" : "#4a4458"); // the miner's dark sword on the ground
  }
}

// ---------- text overlays ----------
const cues = [];
{
  const raw = fs.readFileSync(path.join(HERE, "script.txt"), "utf8").replace(/\n/g, " ").split(/(?<=[.,:?!])\s+/);
  let i = 0;
  for (const ph of raw) {
    const n = ph.split(/\s+/).filter((s) => /[a-z0-9]/i.test(s)).length;
    if (!n) continue;
    cues.push({ text: ph, start: words[i].start, end: words[i + n - 1].end + 0.25 });
    i += n;
  }
  for (let k = 0; k + 1 < cues.length; k++) cues[k].end = Math.min(cues[k].end, cues[k + 1].start);
}
const titles = [
  { t0: 0.3, t1: T.but, text: ["SANDBOX", "SHOWDOWN"], size: 58, color: "#ffd24a" },
  { t0: SCENES.s2, t1: SCENES.s2 + 3, text: ["STEVE'S", "ARSENAL"], size: 50, color: "#c9a2ff" },
  { t0: SCENES.s3, t1: SCENES.s3 + 3, text: ["TERRARIAN'S", "ARSENAL"], size: 46, color: "#ffb36a" },
  { t0: SCENES.s4, t1: SCENES.s4 + 2.5, text: ["ROUND 1", "FIGHT!"], size: 56, color: "#ff6a5a" },
  { t0: SCENES.s5, t1: SCENES.s5 + 2.5, text: ["AERIAL", "WARFARE"], size: 52, color: "#8ad0ff" },
  { t0: 77.1, t1: 79.4, text: ["TOTEM", "SAVE!"], size: 60, color: "#ffd24a" },
  { t0: SCENES.s7, t1: SCENES.s7 + 2.5, text: ["FINAL", "ATTACK"], size: 56, color: "#ff6a5a" },
  { t0: 97.0, t1: 98.4, text: ["K.O."], size: 96, color: "#ffffff" },
  { t0: 115.6, t1: 200, text: ["WINNER", "THE TERRARIAN"], size: 52, color: "#ffd24a" },
];
const items = [["SWORD + SHIELD", T.enchanted + 0.4], ["POTIONS", T.potions], ["GOLDEN APPLES", T.golden], ["TOTEM", T.totem]];
const STATS = [["OFFENSE", 2, 5], ["DURABILITY", 4, 4], ["MOBILITY", 3, 5], ["BUILDING", 5, 2], ["WEAPONS", 3, 5], ["ABILITIES", 3, 5]];
const full = createCanvas(W * S, H * S), ctx = full.getContext("2d");
const small = createCanvas(W, H), sctx = small.getContext("2d");
ctx.imageSmoothingEnabled = false;
function wrap(text, max) { const out = []; let line = ""; for (const w of text.split(" ")) { const tr = line ? line + " " + w : w; if (ctx.measureText(tr).width > max && line) { out.push(line); line = w; } else line = tr; } out.push(line); return out; }
function shadowText(s, x, y, color) { ctx.fillStyle = "#1a0e14"; ctx.fillText(s, x + 6, y + 6); ctx.fillStyle = color; ctx.fillText(s, x, y); }
function overlays(t) {
  ctx.textAlign = "center"; ctx.textBaseline = "top";
  for (const ti of titles) if (t >= ti.t0 && t < ti.t1) {
    const k = Math.min(1, (t - ti.t0) / 0.25);
    ctx.font = `${Math.round(ti.size * (1.4 - 0.4 * k))}px Pixel`;
    ti.text.forEach((s, i) => shadowText(s, 540, 150 + i * ti.size * 1.35, ti.color));
  }
  if (t >= T.enchanted && t < T.elytra) items.forEach(([label, at], i) => { if (t >= at) { ctx.font = "34px Pixel"; shadowText("+ " + label, 540, 470 + i * 64, "#ffffff"); } });
  if (t >= 103.8 && t < 112.2) { // qualitative stats card
    const k = Math.min(1, (t - 103.8) / 0.4);
    ctx.globalAlpha = k; ctx.fillStyle = "rgba(14,8,20,0.9)"; ctx.fillRect(60, 300, 960, 1080); ctx.strokeStyle = "#ffd24a"; ctx.lineWidth = 8; ctx.strokeRect(60, 300, 960, 1080);
    ctx.font = "40px Pixel"; shadowText("STEVE   VS   TERRARIAN", 540, 340, "#ffd24a");
    STATS.forEach(([name, a, b], i) => {
      const y = 440 + i * 140, g = Math.min(1, Math.max(0, (t - 104.2 - i * 0.35) / 0.5));
      ctx.font = "30px Pixel"; ctx.fillStyle = "#ffffff"; ctx.fillText(name, 540, y);
      ctx.fillStyle = "#9a5cff"; ctx.fillRect(520 - a * 80 * g, y + 46, a * 80 * g, 36);
      ctx.fillStyle = "#ff8a2a"; ctx.fillRect(560, y + 46, b * 80 * g, 36);
    });
    ctx.font = "20px Pixel"; ctx.fillStyle = "#b8b0c8"; ctx.fillText("QUALITATIVE MATCHUP, NOT IN-GAME STATS", 540, 1310); ctx.globalAlpha = 1;
  }
  const cue = cues.find((c) => t >= c.start && t < c.end);
  if (cue) {
    ctx.font = "40px Pixel"; const lines = wrap(cue.text.toUpperCase(), 960);
    const h = lines.length * 56 + 34, y0 = 1560;
    ctx.fillStyle = "rgba(10,8,20,0.82)"; ctx.fillRect(40, y0, 1000, h);
    ctx.strokeStyle = "#ffd24a"; ctx.lineWidth = 6; ctx.strokeRect(40, y0, 1000, h);
    lines.forEach((s, i) => { ctx.fillStyle = "#ffffff"; ctx.fillText(s, 540, y0 + 22 + i * 56); });
  }
}
const bgAt = (t) => t < T.but ? BG : t < SCENES.s5 ? BG_STORM : t < SCENES.s6 ? BG_SKY : t < SCENES.s8 ? BG_STORM : BG_SUNSET;
const SHAKES = [0.86, T.steve + 0.1, T.death, 16.1, 51.0, 57.4, 73.9, 75.0, 77.1, 96.6];

// ---------- render loop ----------
fs.mkdirSync(path.join(HERE, "out"), { recursive: true });
const target = path.join(HERE, "out", "picture.mp4");
const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "rawvideo", "-pixel_format", "rgba", "-video_size", `${W * S}x${H * S}`, "-framerate", String(FPS), "-i", "pipe:0",
  "-c:v", "libx264", "-preset", "fast", "-crf", "18", "-pix_fmt", "yuv420p", target], { stdio: ["pipe", "inherit", "inherit"] });
const frame = createFrame(W, H), img = new ImageData(W, H);
const N = Math.round(SECONDS * FPS);
let shakeUntil = 0;
for (let n = 0; n < N; n++) {
  const t = n / FPS, dt = 1 / FPS;
  for (const e of live) {
    if (!e.fx && t >= e.from) e.fx = createFx(M[e.id], e.o);
    if (e.fx) {
      e.fx.update(dt); if (t >= e.to) e.fx.stop();
      if (e.move) { const k = Math.min(1, (t - e.from) / e.move.d); e.fx.options.x = lerp(e.move.x0, e.move.x1, k); e.fx.options.y = lerp(e.move.y0, e.move.y1, k); }
    }
  }
  if (SHAKES.some((s) => Math.abs(t - s) < dt / 2 + 1e-6)) shakeUntil = t + 0.3;
  clearFrame(frame);
  for (const e of live) if (e.fx && !e.fx.done()) e.fx.draw(frame, "back");
  fighters(frame, t);
  for (const e of live) if (e.fx && !e.fx.done()) e.fx.draw(frame, "front");
  composite(frame, img.data, bgAt(t));
  if (t > 97.0 && t < 97.15) img.data.fill(255);   // white flash, then the silence
  sctx.putImageData(img, 0, 0);
  const sh = t < shakeUntil ? (n % 2 ? S * 2 : -S * 2) : 0;
  ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W * S, H * S);
  ctx.drawImage(small, sh, sh * 0.5, W * S, H * S);
  overlays(t);
  const buf = ctx.getImageData(0, 0, W * S, H * S).data;
  if (!ff.stdin.write(Buffer.from(buf.buffer))) await new Promise((r) => ff.stdin.once("drain", r));
}
ff.stdin.end();
await new Promise((r) => ff.on("close", r));
console.log("frames", N);
