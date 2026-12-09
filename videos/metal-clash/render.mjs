// Metal Clash: pixel-art battle video (original robot fighters, pixelfx effects). node render.mjs [seconds]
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

// ---------- arena: abandoned factory, then the chamber beneath it ----------
const BGBUF = new Uint32Array(W * H);
const inSpace = () => false;
const UNDER = (t) => t >= w(154);
const STARS = Array.from({ length: 30 }, (_, i) => [75 + (i * 13) % 40, (i * 7) % 10]);
const put2 = (b, x, y, c, k = 1) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && x < W && y >= 0 && y < H) b[y * W + x] = k >= 1 ? hex(c) : mix(b[y * W + x], hex(c), k); };
const fillR = (b, x, y, wd, ht, c, k = 1) => { for (let j = 0; j < ht; j++) for (let i = 0; i < wd; i++) put2(b, x + i, y + j, c, k); };
function factoryBG(t) {
  const b = BGBUF;
  for (let y = 0; y < GY; y++) for (let x = 0; x < W; x++) {
    let c = mix(hex("#14141c"), hex("#26262f"), Math.min(1, Math.floor((y / GY) * 5 + by(x, y)) / 4));
    if (x % 20 === 0 || x % 20 === 19) c = hex("#0e0e14");
    if ((x % 20 === 3 || x % 20 === 16) && y % 12 === 4) c = hex("#4a4a58");
    b[y * W + x] = c;
  }
  // ceiling girders, and the hole the heavyweight smashed
  fillR(b, 0, 0, W, 8, "#2a2a34"); for (let x = 0; x < W; x += 10) fillR(b, x, 8, 2, 6, "#2a2a34");
  if (t > w(21)) { for (let y = 0; y < 16; y++) for (let x = 112; x < 160; x++) if (y < 14 - Math.abs(Math.sin(x * 0.7)) * 5) put2(b, x, y, "#0a0e24"); for (const [sx, sy] of STARS) put2(b, sx + 40, sy, "#ffffff"); }
  // windows with moonlight shafts
  for (const wx of [18, 132]) { fillR(b, wx, 28, 30, 26, "#1a2a4a"); fillR(b, wx, 28, 30, 2, "#3a3a48"); fillR(b, wx + 14, 28, 2, 26, "#3a3a48"); for (let y = 54; y < GY; y++) for (let x = 0; x < 30; x++) { const X = wx + x + (y - 54) * 0.35; if ((x + y) % 2 === 0) put2(b, X, y, "#6a7aa8", 0.12); } }
  // pipes
  fillR(b, 0, 88, W, 4, "#4a4e5e"); fillR(b, 0, 88, W, 1, "#7a7e8e"); fillR(b, 0, 96, W, 3, "#3a3e4e"); fillR(b, 172, 0, 4, GY, "#3a3e4e");
  if (Math.floor(t * 0.7) % 3 === 0) for (let i = 0; i < 5; i++) put2(b, 60 + i + Math.sin(t * 9 + i) * 2, 92 + ((t * 30 + i * 5) % 20), "#c8c8d8", 0.6);
  // swinging bulb
  const sw = Math.sin(t * 1.3) * 3, on = !(t > w(21) && t < w(23)) && Math.sin(t * 37) > -0.95;
  for (let y = 0; y < 30; y++) put2(b, 96 + sw * y / 30, y, "#1a1a1a"); fillR(b, 94 + sw, 30, 5, 4, on ? "#ffe8a0" : "#5a5a5a");
  if (on) for (let y = 34; y < GY; y++) { const hw = (y - 34) * 0.32; for (let x = -hw; x <= hw; x++) if ((Math.round(x) + y) % 2 === 0) put2(b, 96 + sw + x, y, "#ffe8a0", 0.07); }
  // catwalk platform
  fillR(b, 58, 150, 66, 4, "#5a5e6e"); for (let x = 58; x < 124; x += 3) put2(b, x, 152, "#2a2a34"); fillR(b, 58, 140, 66, 1, "#7a7e8e"); for (let x = 60; x < 124; x += 10) fillR(b, x, 140, 1, 10, "#7a7e8e"); fillR(b, 62, 154, 3, GY - 154, "#3a3e4e"); fillR(b, 116, 154, 3, GY - 154, "#3a3e4e");
  // furnace on the left
  const boom = t > w(107);
  fillR(b, 2, 120, 48, GY - 120, boom ? "#2a1e1a" : "#4a3a34"); fillR(b, 18, 70, 14, 50, boom ? "#2a1e1a" : "#3a2e2a");
  for (let y = 124; y < GY; y += 8) fillR(b, 2, y, 48, 1, "#1a1210");
  const mx0 = boom ? 6 : 10, mw = boom ? 40 : 28;
  for (let y = 180; y < 228; y++) for (let x = mx0; x < mx0 + mw; x++) { const f = Math.sin(x * 0.5 + t * 9) + Math.sin(y * 0.4 - t * 7); put2(b, x, y - (boom ? Math.abs(Math.sin(x * 0.6)) * 14 : 0), f > 0.8 ? "#ffe86a" : f > -0.3 ? "#ff8a1a" : "#c83a0a"); }
  if (boom) for (let i = 0; i < 8; i++) { const k = (t * 0.4 + i / 8) % 1; const r = 2 + k * 6; for (let j = -r; j <= r; j++) for (let q = -r; q <= r; q++) if (q * q + j * j < r * r) put2(b, 26 + q + Math.sin(i * 3 + t) * 6, 170 - k * 120 + j, "#4a4450", 0.45 * (1 - k)); }
  // three steel walls on the right
  const mxNow = t > w(48) && t < w(154) ? track(mK, t)[0] + 48 : 0; [150, 160, 170].forEach((x) => { const bt = t > w(49) && (t > w(55) || mxNow > x); const top = bt ? 214 : 150; fillR(b, x, top, 4, GY - top, "#6a6e7e"); fillR(b, x, top, 1, GY - top, "#9a9eae"); if (bt) for (let i = 0; i < 4; i++) put2(b, x + i, top - (i % 2) * 3, "#6a6e7e"); });
  // conveyor belt
  fillR(b, 110, 214, 68, 10, "#2a2a30"); fillR(b, 110, 214, 68, 2, "#5a5e6e"); for (let x = 110; x < 178; x++) if ((x + Math.floor(t * 24)) % 8 === 0) fillR(b, x, 216, 1, 6, "#4a4e5e"); for (let x = 114; x < 178; x += 12) fillR(b, x, 224, 4, 12, "#3a3e4e");
  // floor
  for (let y = GY; y < H; y++) for (let x = 0; x < W; x++) b[y * W + x] = hex(y === GY ? "#7a7a84" : (x % 24 === 0 || (y - GY) % 16 === 0) ? "#3a3a42" : (y - GY < 4 ? "#5a5a64" : "#4a4a52"));
  if (t > w(21)) for (let i = 0; i < 50; i++) { const x = 64 + i * 1.1 + Math.sin(i * 1.3) * 3, y = GY + 1 + Math.abs(Math.sin(i * 0.7)) * (t > w(148) ? 20 : 8); put2(b, x, y, "#1a1a20"); put2(b, 150 - i * 1.2, GY + 1 + Math.abs(Math.cos(i * 0.6)) * (t > w(148) ? 18 : 6), "#1a1a20"); }
  if (t > w(150)) { const k = sm(w(150), w(153), t); for (let y = GY; y < GY + 10; y++) for (let x = 30; x < 160; x++) if (Math.abs(x - 95) < 65 * k) b[y * W + x] = hex(y - GY < 2 ? "#2a2a34" : "#050508"); }
  // dust motes
  for (let i = 0; i < 14; i++) put2(b, ((i * 37 + t * (3 + i % 4)) % W), 60 + (i * 23 + Math.sin(t + i) * 8) % 160, "#c8c8d8", 0.5);
  return b;
}
function underBG(t) {
  const b = BGBUF, od = t > w(209) && t < w(233), shock = t > w(260) ? Math.max(0, 1 - (t - w(260)) / 4) : 0;
  for (let y = 0; y < GY; y++) for (let x = 0; x < W; x++) {
    let c = mix(hex("#121014"), hex("#26222a"), Math.min(1, Math.floor((y / GY) * 5 + by(x, y)) / 4));
    if (y % 16 === 0 || (x + (Math.floor(y / 16) % 2) * 12) % 24 === 0) c = hex("#0c0a0e");
    if (((x * 13 + y * 7) % 97) === 0) c = hex("#3a3036");
    b[y * W + x] = c;
  }
  // the hole above, with light falling in
  for (let x = 48; x < 132; x++) { const d = 10 + Math.abs(Math.sin(x * 0.4)) * 8; for (let y = 0; y < d; y++) put2(b, x, y, "#3a3a52"); for (let y = d; y < GY; y += 2) if ((x + y) % 4 === 0) put2(b, x + (y - d) * 0.05, y, "#8a8ab0", 0.06); }
  // pillars
  const crack = t > w(200);
  for (const [px, cr] of [[22, false], [140, crack]]) { fillR(b, px, 0, 18, GY, "#4a4850"); fillR(b, px, 0, 3, GY, "#6a6870"); fillR(b, px + 14, 0, 4, GY, "#323038"); if (cr) for (let i = 0; i < 40; i++) put2(b, px + 9 + Math.sin(i * 0.9) * 5, 150 + i * 1.6, "#0e0c10"); if (cr && t > w(260)) fillR(b, px + 2, 196, 10, 12, "#121014"); }
  // pipes and dripping water
  fillR(b, 0, 26, W, 4, "#3a3e4e"); fillR(b, 0, 26, W, 1, "#6a6e7e");
  const d = (t * 0.8) % 1; put2(b, 104, 30 + d * 206, "#8ab8e8"); if (d > 0.97) { put2(b, 102, GY - 1, "#8ab8e8"); put2(b, 106, GY - 1, "#8ab8e8"); }
  // hanging lamps, swing harder after the shockwave
  for (const [lx, ph] of [[70, 0], [120, 1.7]]) { const a = Math.sin(t * 1.5 + ph) * (0.12 + shock * 0.6), ex = lx + Math.sin(a) * 40, ey = 30 + Math.cos(a) * 40; for (let k = 0; k <= 40; k++) put2(b, lx + Math.sin(a) * k, 30 + Math.cos(a) * k, "#1a1a1a"); const on = !(shock > 0.2 && Math.sin(t * 50 + ph) > 0.3) && !(od && Math.sin(t * 31 + ph) > 0.7); fillR(b, ex - 3, ey, 7, 3, on ? "#ffe8a0" : "#4a4a4a"); if (on) for (let y = ey + 3; y < GY; y++) { const hw = (y - ey) * 0.3; for (let x = -hw; x <= hw; x++) if ((Math.round(x) + y) % 2 === 0) put2(b, ex + x + (y - ey) * Math.sin(a), y, "#ffe8a0", 0.08); } }
  // overdrive tints the room
  if (od) for (let i = 0; i < b.length; i += 1) if (i % 3 === 0) b[i] = mix(b[i], hex(Math.floor(t * 8) % 2 ? "#3a0a1a" : "#0a1a4a"), 0.35);
  // floor + rubble from the collapse + the broken foundation
  for (let y = GY; y < H; y++) for (let x = 0; x < W; x++) b[y * W + x] = hex(y === GY ? "#6a6870" : ((x * 7 + y * 3) % 13 < 2) ? "#2a282e" : (y - GY < 4 ? "#4a4850" : "#3a383e"));
  for (const [rx, rw] of [[44, 18], [128, 22]]) for (let i = 0; i < rw; i++) { const h = Math.round(Math.sin((i / rw) * Math.PI) * 7); fillR(b, rx + i, GY - h, 1, h, i % 3 ? "#5a5860" : "#4a4e5e"); }
  if (t > w(306)) { const k = sm(w(306), w(309), t); for (let y = GY; y < GY + 10; y++) for (let x = 70; x < 140; x++) if (Math.abs(x - 105) < 35 * k) b[y * W + x] = hex(y - GY < 2 ? "#2a2a34" : "#050406"); }
  if (t > w(312)) for (let i = 0; i < 46; i++) { const h = Math.round(Math.sin((i / 46) * Math.PI) * 14 * sm(w(312), w(316), t)); fillR(b, 82 + i, GY + 6 - h, 1, h, i % 4 ? "#5a5860" : "#3a383e"); }
  if (t > w(312)) for (let i = 0; i < 8; i++) { const k = (t * 0.35 + i / 8) % 1, r = 2 + k * 6; for (let j = -r; j <= r; j++) for (let q = -r; q <= r; q++) if (q * q + j * j < r * r) put2(b, 105 + q + Math.sin(i * 2 + t) * 10, GY - k * 90 + j, "#6a6470", 0.4 * (1 - k)); }
  return b;
}
function livingBG(t) {
  const b = UNDER(t) ? underBG(t) : factoryBG(t);
  const zw = zoomAt(t); if (zw) { const [fx0, fy0] = zw.f; for (let i = 0; i < 24; i++) { const a = i * 0.26 + Math.floor(t * 12) * 0.7, r0 = 30 + ((i * 13 + t * 200) % 40); for (let l = 0; l < 22; l++) put2(b, fx0 + Math.cos(a) * (r0 + l), fy0 + Math.sin(a) * (r0 + l), zw.c, 0.5); } }
  return b;
}
const ZOOMS = [[w(37), w(43), "s", "#ff3a3a"], [w(146), w(149), "m", "#ffffff"], [w(209), w(215), "s", "#ff5a8a"], [w(285), w(288), "s", "#ff3a3a"], [w(296), w(299), "s", "#ff5a8a"]];
function zoomAt(t) { for (const [a, b, who, c] of ZOOMS) if (t > a && t < b) return { k: Math.min(1, (t - a) / 0.4, (b - t) / 0.4), f: POS[who], c }; return null; }

// ---------- drawing helpers ----------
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

// ---------- original fighters (my own designs, not the official characters) ----------
// speed robot: swept blue quills, red eyes, silver muzzle, gold chest core, red boots. faces right.
const sLegs = (st) => st ? ["...bb....bb....", "..bb......bb...", ".RRR......RRR.."] : ["....bb..bb.....", "....bb..bb.....", "...RRR..RRR...."];
const sonRows = (st, dmg = false) => ["BB.............", ".BBB...........", "..BBbbbb.......", dmg ? "BBBbbbkbbb....." : "BBBbbbbbbb.....", ".BBbbbbbbbb....", "..Bbbbbkrrbb...", "BBBbbbbkrrbs...", "..Bbbbbbsssss..", "...Bbbbbbss....", "....SssssS.....",
  dmg ? "...bkyyyysb...." : "...bsyyyysb....", "..bbsyrrysbb...", dmg ? ".bb.ssyykY.bb.." : ".bb.ssyyss.bb..", ".ss.bbbbbb.ss..", ...sLegs(st)];
const SPAL = (eye) => ({ B: "#1a2a7a", b: "#2a5ad8", s: "#c8d0e0", S: "#8a92a8", w: "#ffffff", r: eye, k: "#0a0a12", y: "#ffd84a", R: "#d82a2a", Y: "#ffe86a" });
const mkS = (eye, dmg) => [sprite(sonRows(0, dmg), SPAL(eye)), sprite(sonRows(1, dmg), SPAL(eye))];
const SON_OFF = mkS("#4a0a12", false), SON = mkS("#ff2a2a", false), SON_DMG = mkS("#ff2a2a", true);
// chrome heavyweight: dome helmet, glass eyes, moustache plate, riveted body, huge separate fists. faces right.
const mLegs = (st) => st ? ["..cccc....cccc..", "..cccc....cccc..", ".ddddd....ddddd."] : ["...cccc..cccc...", "...cccc..cccc...", "..ddddd..ddddd.."];
const marRows = (st, dmg = false) => [".....hhccc......", "...hhcccccccc...", dmg ? "..hcccckcccccc.." : "..hcccccccccccc.", "..ddddddddddddd.", "...cceekcceekc..", "...ccccCCcccc...", "..cmmmmmmmmmc...", "...cccccccccc...",
  ".cccCccccccCccc.", dmg ? "cchccRckccRccccc" : "cchccRccccRccccc", dmg ? "cc.ccccdkcccc.cc" : "cc.cccccccccc.cc", "cc.cCCCCCCCCc.cc", "CC.ddRddddRdd.CC", dmg ? "...ccckcdcccc..." : "...cccccccccc...", ...mLegs(st)];
const MPAL = (dmg) => ({ h: "#ffffff", c: dmg ? "#9aa0ae" : "#c0c6d4", C: dmg ? "#5a6070" : "#7a8090", d: "#3a3e4e", e: "#e8f0ff", k: "#1a1a24", m: "#5a5e6e", R: "#8a8e9e" });
const MAR = [sprite(marRows(0), MPAL(false)), sprite(marRows(1), MPAL(false))], MAR_DMG = [sprite(marRows(0, true), MPAL(true)), sprite(marRows(1, true), MPAL(true))];
const sScale = 3, mScale = 3.2;

// ---------- effects ----------
const IDS = ["explosions/cartoon-pow", "impacts/ground-slam", "impacts/hit-spark", "impacts/crit-hit", "explosions/small-explosion", "explosions/smoke-bomb", "explosions/big-explosion",
  "holy/sunburst", "explosions/dirt-explosion", "lightning/zap-hit"];
const M = {}; for (const id of IDS) M[id] = await import(`${PFX}/fx/${id}.js`);
const live = [];
const fx = (id, o, from, to = Infinity, move = null) => live.push({ id, o, from, to, move, f: null });
const BLUE = ["#06101e", "#0e2a4a", "#1a5a9a", "#3a8aff", "#9ae8ff", "#e8f8ff", "#ffffff"];
const PINK = ["#1a0410", "#5a0a2a", "#a81a4a", "#ff3a6a", "#ff8ab0", "#ffe0ec", "#ffffff"];
const ORANGE = ["#2a0a04", "#7a2a0a", "#d85a1a", "#ff8a1a", "#ffc84a", "#fff0b0", "#ffffff"];
const STEEL = ["#1a1a24", "#3a3e4e", "#6a6e7e", "#9aa0ae", "#c8ccd8", "#ffffff", "#ffffff"];
const G = GY;
fx("explosions/cartoon-pow", { x: 90, y: 150, text: "VS", seed: 3 }, w(4));
fx("impacts/ground-slam", { x: 136, y: G, palette: STEEL, seed: 1 }, w(21));
fx("explosions/dirt-explosion", { x: 136, y: G, palette: STEEL, seed: 2 }, w(21));
fx("impacts/crit-hit", { x: 108, y: G - 30, seed: 1 }, w(49));
for (let i = 0; i < 3; i++) fx("explosions/small-explosion", { x: 152 + i * 10, y: G - 40 + i * 6, palette: STEEL, seed: i + 2 }, w(51) + i * 0.5);
for (let i = 0; i < 8; i++) fx("impacts/hit-spark", { x: 126 + (i % 3) * 12 - 12, y: G - 44 + (i % 4) * 8, seed: i }, w(66) + i * 0.55);
fx("explosions/small-explosion", { x: 24, y: G - 30, palette: ORANGE, seed: 6 }, w(104));
fx("explosions/big-explosion", { x: 26, y: G - 40, palette: ORANGE, seed: 5 }, w(108), w(110));
fx("explosions/cartoon-pow", { x: 60, y: 120, text: "BOOM!", palette: ORANGE, seed: 6 }, w(108));
fx("explosions/smoke-bomb", { x: 22, y: G, seed: 4 }, w(122));
fx("explosions/small-explosion", { x: 26, y: G - 20, palette: ORANGE, seed: 7 }, w(122));
fx("impacts/crit-hit", { x: 86, y: G - 36, seed: 2 }, w(130));
fx("explosions/cartoon-pow", { x: 100, y: G - 90, text: "WHAM!", palette: BLUE, seed: 8 }, w(130));
for (let i = 0; i < 4; i++) fx("impacts/hit-spark", { x: 130 + i * 10, y: G - 26, seed: i + 10 }, w(133) + i * 0.15);
fx("impacts/ground-slam", { x: 106, y: G, palette: STEEL, seed: 3 }, w(149));
fx("explosions/big-explosion", { x: 106, y: G - 10, palette: STEEL, seed: 9 }, w(149), w(151));
for (let i = 0; i < 4; i++) fx("explosions/dirt-explosion", { x: 40 + i * 34, y: G, palette: STEEL, seed: i + 7 }, w(150) + i * 0.3);
fx("explosions/dirt-explosion", { x: 106, y: G, palette: STEEL, seed: 12 }, w(157) - 0.1);
fx("explosions/dirt-explosion", { x: 56, y: G, palette: STEEL, seed: 13 }, w(157));
fx("impacts/crit-hit", { x: 118, y: G - 30, seed: 3 }, w(193) + (w(194) - w(193)) * 0.7);
fx("explosions/small-explosion", { x: 140, y: G - 30, palette: STEEL, seed: 14 }, w(195));
for (let i = 0; i < 5; i++) fx("lightning/zap-hit", { x: 106, y: G - 40, seed: i + 1 }, w(203) + i * 0.6);
fx("holy/sunburst", { x: 119, y: G - 26, palette: PINK, seed: 2 }, w(212), w(215));
for (let i = 0; i < 6; i++) fx("impacts/hit-spark", { x: 50 + (i % 2) * 14, y: G - 40 + (i % 3) * 8, palette: PINK, seed: i + 20 }, w(220) + i * 0.5);
fx("impacts/crit-hit", { x: 60, y: G - 60, palette: PINK, seed: 4 }, w(228));
for (let i = 0; i < 3; i++) fx("lightning/zap-hit", { x: 82, y: G - 30, seed: i + 7 }, w(240) + i * 0.5);
fx("explosions/big-explosion", { x: 58, y: G - 30, palette: BLUE, seed: 10 }, w(260), w(262));
fx("holy/sunburst", { x: 58, y: G - 30, palette: BLUE, seed: 3 }, w(260), w(262));
fx("impacts/ground-slam", { x: 58, y: G, palette: STEEL, seed: 5 }, w(260));
fx("impacts/ground-slam", { x: 102, y: G, palette: STEEL, seed: 6 }, w(268));
fx("explosions/dirt-explosion", { x: 102, y: G, palette: STEEL, seed: 15 }, w(268));
fx("impacts/ground-slam", { x: 106, y: G, palette: STEEL, seed: 7 }, w(288));
fx("explosions/dirt-explosion", { x: 106, y: G, palette: STEEL, seed: 16 }, w(288));
fx("holy/sunburst", { x: 84, y: G - 30, palette: PINK, seed: 4 }, w(298), w(300));
fx("impacts/crit-hit", { x: 90, y: G - 34, palette: PINK, seed: 5 }, w(299));
fx("explosions/big-explosion", { x: 106, y: G - 6, palette: STEEL, seed: 11 }, w(306), w(308));
for (let i = 0; i < 3; i++) fx("explosions/dirt-explosion", { x: 86 + i * 20, y: G, palette: STEEL, seed: i + 17 }, w(307) + i * 0.4);

// ---------- choreography ----------
const cl = (k) => Math.min(1, Math.max(0, k));
const sm = (a, b, t) => ease(cl((t - a) / (b - a)));
function track(keys, t) { if (t <= keys[0][0]) return keys[0].slice(1); for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) { const [t0, x0, y0] = keys[i - 1], [t1, x1, y1] = keys[i]; const k = ease((t - t0) / (t1 - t0)); return [lerp(x0, x1, k), lerp(y0, y1, k)]; } return keys.at(-1).slice(1); }
const U0 = w(154) + 0.03;
// [time, x, height above ground]
const sK = [[0, 20, 0], [w(46), 20, 0], [w(47), 12, 0], [w(49), 64, 0], [w(50), 80, 0], [w(53), 100, 0], [w(57), 100, 0], [w(60), 40, 0], [w(64), 40, 0], [w(77), 60, 0], [w(78), 30, 0], [w(88), 30, 0], [w(90), 66, 0],
  [w(99), 70, 40], [w(104), 6, 10], [w(122), 6, 10], [w(127), 14, 40], [w(130), 40, 20], [w(134), 36, 0], [w(146), 36, 0], [w(148), 4, 30], [w(150), 4, 0], [w(154), 20, -200],
  [U0, 85, 320], [w(157), 85, 0], [w(185), 85, 0], [w(186), 85, 52], [w(188), 85, 0], [w(193), 85, 0], [w(195), 98, 6], [w(196), 98, 0], [w(220), 98, 0], [w(229), 110, 0], [w(233), 110, 0], [w(234), 60, 10],
  [w(250), 60, 10], [w(251), 70, 30], [w(254), 80, 330], [w(257), 80, 330], [w(260), 35, 30], [w(262), 120, 0], [w(279), 120, 0], [w(281), 85, 0], [w(287), 85, 0], [w(288), 20, 0], [w(296), 20, 0], [w(299), 38, 4],
  [w(301), 30, 34], [w(318), 30, 34], [w(319), 24, 0]];
const mK = [[0, 110, 600], [w(20), 110, 600], [w(21), 110, 0], [w(48), 110, 0], [w(50), 140, 0], [w(55), 200, 0], [w(57), 200, 0], [w(61), 115, 0], [w(109), 115, 0], [w(118), 60, 0], [w(130), 60, 0], [w(133), 126, 22],
  [w(139), 126, 22], [w(141), 100, 100], [w(143), 70, 86], [w(146), 70, 86], [w(147), 75, 150], [w(149), 80, 0], [w(150), 80, 0], [w(154), 85, -200],
  [U0, 30, 340], [w(157), 30, 0], [w(228), 30, 0], [w(230), 40, 110], [w(233), 40, 0], [w(260), 40, 0], [w(263), 60, 90], [w(268), 75, 0], [w(279), 75, 0], [w(281), 80, 140], [w(287), 80, 140], [w(288), 80, 0],
  [w(306), 80, 0], [w(310), 80, -60]];
const POS = { s: [40, 200], m: [130, 200] };
const beamAng = (t) => t < w(173) ? 180 : t < w(185) ? lerp(170, 240, sm(w(173), w(178), t)) : t < w(188) ? lerp(240, 390, cl((t - w(185)) / 1.1)) : t < w(193) ? lerp(390, 240, sm(w(188), w(191), t)) : lerp(240, 360, cl((t - w(193)) / (w(194) - w(193))));
const DEBRIS = Array.from({ length: 14 }, (_, i) => ({ x: 6 + (i * 53) % 168, t0: w(163) + (i * 0.37) % 4.6, r: 2 + (i % 3) }));
function beamDraw(frame, x0, y0, deg, swing) {
  const a = deg * Math.PI / 180, dx = Math.cos(a), dy = Math.sin(a), L = 64;
  if (swing) for (let g = 1; g <= 3; g++) { const b = (deg - g * 14 * swing) * Math.PI / 180; for (let l = 10; l < L; l += 1) put(frame, x0 + Math.cos(b) * l, y0 + Math.sin(b) * l, hex(g === 1 ? "#c8ccd8" : "#6a6e7e")); }
  for (let l = -4; l < L; l += 0.5) for (let q = -3; q <= 3; q += 0.5) { const c = Math.abs(q) > 2.4 ? "#3a3e4e" : Math.abs(q) < 0.8 ? "#5a5e6e" : q < 0 ? "#b8bcc8" : "#8a8e9e"; put(frame, x0 + dx * l - dy * q, y0 + dy * l + dx * q, hex(((l | 0) % 12 === 0 && Math.abs(q) < 2) ? "#2a2e3a" : c)); }
}
function fighters(frame, t) {
  const step = Math.floor(t * 8) % 2;
  if (t > w(154) - 0.01 && t < U0 + 0.02) return;
  let [mx, mu] = track(mK, t), [mx0, mu0] = track(mK, t - 0.05), [sx, su] = track(sK, t), [sx0, su0] = track(sK, t - 0.05);
  const under = t >= w(154);
  // ---- overrides for the set pieces ----
  let sOver = null;
  if (t > w(65) && t < w(77)) { const q = t - w(65); sOver = [mx + 5 + Math.sin(q * 6) * 44, 6 + Math.abs(Math.cos(q * 6)) * 30]; }
  if (t > w(90) && t < w(95)) sOver = [mx - 36 + Math.sin(t * 20), 16];
  if (t > w(95) && t < w(99)) { const q = t - w(95), a = q * (7 + q * 4); sOver = [mx + 5 + Math.cos(a) * 36, 22 + Math.sin(a) * 14]; }
  if (t > w(220) && t < w(228)) { const q = t - w(220); sOver = [mx + 5 + Math.sin(q * 7) * 56, 6 + Math.abs(Math.cos(q * 7)) * 16]; }
  if (t > w(234) && t < w(250)) sOver = [mx + 38 + Math.sin(t * 30) * 0.8, 12];
  if (sOver) [sx, su] = sOver;
  const sMove = Math.abs(sx - sx0) > 0.25 || !!sOver, sFast = Math.abs(sx - sx0) > 2.5 || Math.abs(su - su0) > 2.5 || (sOver && t < w(234));
  // ---- floor details drawn into the frame (behind fighters) ----
  if (under && t > w(170)) {
    const held = t > w(173) && t < w(197);
    if (t < w(173)) beamDraw(frame, 4, G - 4, 0, 0);
    else if (!held) beamDraw(frame, 60, G - 4 - Math.max(0, 1 - (t - w(197)) / 0.4) * 20, 0, 0);
  }
  if (under && t < w(173)) beamDraw(frame, 4, G - 4, 0, 0);
  // ---- heavyweight ----
  const mFlip = sx + 21 < mx + 26 && !(t > w(90) && t < w(99));
  const dmg = t > w(260);
  const lying = t > w(268) && t < w(277);
  const pound = (t > w(147) && t < w(149)) || (t > w(281) && t < w(288));
  const myy = G - 17 * mScale - mu + (mu === 0 && Math.abs(mx - mx0) < 0.2 && !lying ? Math.round(Math.sin(t * 2) * 0.8 + 0.4) : 0);
  const mMove = Math.abs(mx - mx0) > 0.25;
  const mHurt = (t > w(49) && t < w(51)) || (t > w(66) && t < w(77) && step) || (t > w(130) && t < w(132)) || (t > w(220) && t < w(229) && step) || (t > w(260) && t < w(262)) || (t > w(299) && t < w(301));
  const set = dmg ? MAR_DMG : MAR, fs = 14, fc = dmg ? "#9aa0ae" : "#c0c6d4";
  const clipM = t > w(306) ? G : 9999;
  POS.m = [mx + 26, myy + 27];
  if (lying) {
    blit(frame, set[0], mx - 4, G - 16 * mScale, true, mScale, 0, true);
    for (let i = 0; i < 3; i++) { const k = (t * 0.8 + i / 3) % 1; disc(frame, mx + 10 + i * 12, G - 52 - k * 30, Math.max(1, Math.round(3 - k * 2)), "#6a6470"); }
    if (Math.floor(t * 5) % 3 === 0) for (let i = 0; i < 4; i++) put(frame, mx + 24 + Math.sin(t * 40 + i) * 5, G - 40 + Math.cos(t * 33 + i) * 5, hex("#ffe86a"));
  } else if (!(t > w(306) && mu < -52)) {
    if (pound) { for (let g = 1; g <= 2; g++) blit(frame, set[0], mx, myy - g * 8 * (t > w(287) || t < w(149) ? 1 : 0), mFlip, mScale, hex("#9aa0ae"), false, 0.7, clipM); }
    // back fist
    const bfx = mx + (mFlip ? 48 : 4), bfy = myy + 42;
    if (!pound) fistShape(frame, bfx, bfy, fs, "#8a8e9e", "#2a2e3a", "#c0c6d4");
    blit(frame, set[mMove ? step : 0], mx, myy, mFlip, mScale, mHurt ? hex("#ff5a4a") : 0, false, mHurt ? 0.4 : 0.55, clipM);
    // front fist: punches, catch, squeeze, beam grip
    let ffx = mx + (mFlip ? 4 : 48), ffy = myy + 42;
    if (t > w(88) && t < w(99)) { ffx = mFlip ? mx - 6 : mx + 58; ffy = myy + 20; }
    if (t > w(234) && t < w(250)) { ffx = mx + 54 + Math.sin(t * 30) * 1.5; ffy = myy + 24; fistShape(frame, mx + 80, myy + 24, fs, fc, "#2a2e3a", "#ffffff"); }
    if (pound) { ffx = mx + 10; ffy = myy + 56; fistShape(frame, mx + 42, myy + 56, fs, fc, "#2a2e3a", "#ffffff"); }
    const beamHeld = under && t > w(173) && t < w(197);
    if (beamHeld) { ffx = mx + 40; ffy = myy + 26; const deg = beamAng(t), sw = (t > w(185) && t < (w(186) + 0.4)) || (t > w(193) && t < (w(194) + 0.2)) ? 1 : 0; beamDraw(frame, ffx, ffy, deg, sw); }
    if (!(t > w(306) && clipM === G && ffy > G)) fistShape(frame, ffx, ffy, fs, fc, "#2a2e3a", "#ffffff");
    if (dmg) { if (Math.floor(t * 6) % 3 === 0) for (let i = 0; i < 5; i++) put(frame, mx + 30 + Math.sin(t * 50 + i) * 6, myy + 30 + Math.cos(t * 41 + i) * 6, hex(i % 2 ? "#ffe86a" : "#ffffff")); for (let i = 0; i < 3; i++) { const k = (t * 0.7 + i / 3) % 1; disc(frame, mx + 20 + i * 8 + Math.sin(t * 2 + i) * 3, myy + 6 - k * 26, Math.max(1, Math.round(3 - k * 2)), "#5a5464"); } }
    if (mMove && mu === 0) for (let i = 0; i < 4; i++) rect(frame, mx + 6 + i * 12 + (t * 40) % 4, G - 3 - (i % 2) * 2, 4, 3, "#8a8a94");
    if (t > w(20) && t < w(21)) for (let i = 0; i < 4; i++) rect(frame, mx + 10 + i * 10, myy - 10 - i * 6, 1, 8, "#ffffff");
  }
  // ---- speed robot ----
  const sFlip = sOver ? (t > w(95) && t < w(99) ? Math.cos((t - w(95)) * 9) < 0 : sx + 21 > mx + 26) : sx + 21 > mx + 26 + 2;
  const sSet = t > w(201) ? SON_DMG : t > w(38) ? SON : SON_OFF;
  const syy = G - 17 * sScale - su + (su === 0 && !sMove ? Math.round(Math.sin(t * 2.4) * 0.6 + 0.4) : 0);
  POS.s = [sx + 21, syy + 18];
  const inFurnace = t > w(104) && t < w(122);
  const tumble = (t > w(99) && t < w(104) && Math.floor(t * 8) % 2 === 0) || (t > w(195) && t < w(196));
  const sHurt = (t > w(90) && t < w(95) && step) || (t > w(194) && t < w(196)) || (t > w(234) && t < w(250) && step) || (t > w(108) && t < w(109));
  const od = (t > w(209) && t < w(233)) || (t > w(295) && t < w(301));
  if (!inFurnace) {
    // afterimages
    if (sFast) for (let g = 3; g >= 1; g--) { let gx, gu; if (sOver) { const tt = t - g * 0.045; if (t > w(65) && t < w(77)) { const q = tt - w(65); gx = mx + 5 + Math.sin(q * 6) * 44; gu = 6 + Math.abs(Math.cos(q * 6)) * 30; } else if (t > w(220) && t < w(228)) { const q = tt - w(220); gx = mx + 5 + Math.sin(q * 7) * 56; gu = 6 + Math.abs(Math.cos(q * 7)) * 16; } else continue; } else [gx, gu] = track(sK, t - g * 0.045); blit(frame, sSet[1], gx, G - 51 - gu, sFlip, sScale, hex(od ? "#ff3a6a" : "#3a6ad8"), false, 0.75); }
    // jet flame from the back
    if (t > w(41) && (sFast || su > 2 || (t > w(41) && t < w(47)))) { const big = t < w(47) ? 1.6 : 1, bx0 = sFlip ? sx + 40 : sx + 2, dir = sFlip ? 1 : -1; for (let i = 0; i < 14 * big; i++) for (let q = -2; q <= 2; q++) { const len = (10 + Math.sin(t * 60 + q) * 3) * big; if (i < len * (1 - Math.abs(q) / 3)) put(frame, bx0 + dir * i, syy + 32 + q, hex(i < 3 ? "#ffffff" : i < len * 0.5 ? "#ffd84a" : "#ff6a1a")); } }
    if (od) aura(frame, sSet[0], sx, syy, sFlip, sScale, Math.floor(t * 10) % 2 ? "#ff3a6a" : "#ff8ab0", t < w(215) ? 3 : 2, t);
    if (t > w(209) && t < w(215)) for (let r = 0; r < 3; r++) ring(frame, sx + 21, syy + 26, ((t * 60 + r * 12) % 36) + 4, r % 2 ? "#ffffff" : "#ff3a6a");
    blit(frame, sSet[sMove ? step : 0], sx, syy, sFlip, sScale, sHurt ? hex("#ffffff") : t > w(108) && t < w(128) ? hex("#ff8a3a") : 0, false, sHurt ? 0.5 : 0.3, 9999, tumble);
    // eye glow: power-up and the final look
    const eyeOn = (t > w(38) && t < w(43)) || t > w(326);
    if (eyeOn) { const ex = sFlip ? sx + (15 - 9) * sScale - 1 : sx + 8 * sScale + 1, ey = syy + 5 * sScale + 2; for (let i = 0; i < 10; i++) put(frame, ex + (sFlip ? -i : i), ey + Math.sin(t * 20 + i) * 0.5, hex(i < 3 ? "#ffffff" : "#ff2a2a")); ring(frame, ex, ey, 4 + Math.round(Math.sin(t * 12) + 1), "#ff2a2a"); }
    // shoulder sparks once the armour cracks
    if (t > w(203) && !od && Math.floor(t * 7) % 3 !== 0) for (let i = 0; i < 6; i++) { const a = t * 37 + i * 2.1; put(frame, sx + (sFlip ? 30 : 12) + Math.cos(a) * (2 + i), syy + 28 + Math.sin(a) * (1 + i * 0.6) - i, hex(i % 2 ? "#ffe86a" : "#9ae8ff")); }
    // black shield
    if (t > w(164) && t < w(172)) {
      const k = Math.min(1, (t - w(164)) / 0.3, (w(172) - t) / 0.3), cx = sx + 21, cy = syy + 26, R = Math.round(32 * k);
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const d = Math.hypot(i, j); if (d < R && by(cx + i, cy + j) < 0.35 && d > R - 6) put(frame, cx + i, cy + j, hex("#2a0a4a")); }
      ring(frame, cx, cy, R, Math.floor(t * 12) % 2 ? "#a84aff" : "#ff4ad8"); ring(frame, cx, cy, Math.max(1, R - 3), "#4a1a8a");
      for (let i = 0; i < 6; i++) { const a = t * 3 + i; put(frame, cx + Math.cos(a) * (R - 1), cy + Math.sin(a) * (R - 1), hex("#ffffff")); }
    }
    if (sMove && su === 0) for (let i = 0; i < 3; i++) rect(frame, sx + 8 + i * 9 + (t * 40) % 4, G - 2 - (i % 2) * 2, 3, 2, "#8a8a94");
  }
  // falling debris during the shield
  if (t > w(163) && t < w(173)) for (const d of DEBRIS) { const q = t - d.t0; if (q < 0) continue; const cx = POS.s[0], cy = syy + 26; let y = q * q * 160 - 10; const hitS = Math.abs(d.x - cx) < 30 && t < w(172); const stopY = hitS ? cy - Math.sqrt(Math.max(0, 900 - (d.x - cx) ** 2)) - 2 : G - d.r; if (y > stopY) { if (hitS && q * q * 160 - 10 - stopY < 30) { for (let i = 0; i < 4; i++) put(frame, d.x + (i - 2) * 3, stopY - i, hex("#ffffff")); } if (hitS) continue; y = stopY; } rect(frame, d.x - d.r, y - d.r, d.r * 2, d.r * 2, "#5a5860", "#2a282e"); }
  // ceiling debris on the crash-in
  if (t > w(20) && t < w(25)) for (let i = 0; i < 10; i++) { const q = t - w(20) - i * 0.08; if (q < 0) continue; const y = q * q * 300; if (y < G) rect(frame, 116 + (i * 17) % 44, y, 2 + (i % 2), 2 + (i % 2), "#6a6a74"); }
  // furnace burst
  if (t > w(122) && t < w(125)) for (let i = 0; i < 14; i++) { const q = t - w(122), a = -1.4 + (i / 14) * 1.6; put(frame, 26 + Math.cos(a) * q * 90, G - 30 + Math.sin(a) * q * 90 + q * q * 40, hex(i % 3 ? "#ffc84a" : "#ffffff")); }
  // collision shockwave
  if (t > w(260) && t < (w(262) + 0.5)) for (let r = 0; r < 3; r++) ring(frame, 58, G - 30, ((t - w(260)) * 160 + r * 20) % 140 + 4, r % 2 ? "#ffffff" : "#9ae8ff", 0.5);
  // final glint
  if (t > w(319) && t < w(321)) ring(frame, POS.s[0], G - 2, Math.round((t - w(319)) * 40), "#c8d0e0", 0.25);
}

// ---------- text ----------
const cues = [];
{
  const raw = fs.readFileSync(path.join(HERE, "script.txt"), "utf8").replace(/\n/g, " ").split(/(?<=[.,:?!"])(?<!Dr\.)(?<!Jr\.)(?<! D\.)\s+/);
  let i = 0;
  for (const ph of raw) { const n = ph.split(/\s+/).filter((s) => /[a-z0-9]/i.test(s)).length; if (!n) continue; cues.push({ text: ph, i0: i, start: words[i].start, end: words[i + n - 1].end + 0.25 }); i += n; }
  for (let k = 0; k + 1 < cues.length; k++) cues[k].end = Math.min(cues[k].end, cues[k + 1].start);
  if (i !== words.length) console.error("caption word mismatch", i, words.length);
}
const titles = [
  { t0: 0.3, t1: w(14), text: ["METAL SONIC", "VS", "METAL MARIO"], size: 54, color: "#9ac8ff" },
  { t0: w(38), t1: w(43), text: ["SYSTEMS", "ONLINE"], size: 54, color: "#ff3a3a" },
  { t0: w(147), t1: w(152), text: ["GROUND", "POUND!"], size: 60, color: "#c8ccd8" },
  { t0: w(165), t1: w(170), text: ["BLACK", "SHIELD"], size: 60, color: "#b05aff" },
  { t0: w(211), t1: w(216), text: ["OVERDRIVE!"], size: 62, color: "#ff3a6a" },
  { t0: w(277), t1: w(281), text: ["FINAL", "ROUND"], size: 70, color: "#ff4a3a" },
  { t0: w(306), t1: w(310), text: ["K.O.!"], size: 96, color: "#ff4a3a" },
  { t0: w(330), t1: w(333), text: ["WINNER!"], size: 80, color: "#ffd24a" },
];
const STATS = [["SPEED", 5, 2], ["STRENGTH", 3, 5], ["DURABILITY", 3, 5], ["FLIGHT", 5, 1], ["INTELLIGENCE", 5, 2], ["DEFENSE", 4, 4]];
const DISCLAIMER = "This is a hypothetical outcome using their standard forms, without temporary invincibility or advanced transformations.";
const full = createCanvas(W * S, H * S), ctx = full.getContext("2d"), small = createCanvas(W, H), sctx = small.getContext("2d");
ctx.imageSmoothingEnabled = false;
function wrap(text, max) { const out = []; let line = ""; for (const s of text.split(" ")) { const tr = line ? line + " " + s : s; if (ctx.measureText(tr).width > max && line) { out.push(line); line = s; } else line = tr; } out.push(line); return out; }
function shadowText(s, x, y, color) { ctx.fillStyle = "#1a0e14"; ctx.fillText(s, x + 6, y + 6); ctx.fillStyle = color; ctx.fillText(s, x, y); }
const BUBBLES = [{ t0: w(38), t1: w(43), who: "s", text: ["TARGET", "ACQUIRED."] }, { t0: w(109), t1: w(117), who: "m", text: ["IT'S OVER."] }, { t0: w(285), t1: w(288), who: "s", text: ["TRAJECTORY", "CALCULATED."] }];
const bubblePos = {};
function disclaimer(y) { ctx.font = "22px Pixel"; const ls = wrap(DISCLAIMER.toUpperCase(), 880); ctx.fillStyle = "rgba(10,8,20,0.88)"; ctx.fillRect(80, y, 920, ls.length * 36 + 28); ctx.fillStyle = "#d8d0e8"; ls.forEach((l, i) => ctx.fillText(l, 540, y + 16 + i * 36)); }
function overlays(t) {
  if (t >= END) { const k = Math.min(1, (t - END) / 0.5); ctx.fillStyle = `rgba(8,6,16,${0.6 * k})`; ctx.fillRect(0, 0, W * S, H * S); ctx.textAlign = "center"; ctx.textBaseline = "top"; ctx.globalAlpha = k; ctx.font = "56px Pixel"; ["METAL SONIC", "VS", "METAL MARIO"].forEach((q, i) => shadowText(q, 540, 150 + i * 56 * 1.35, "#9ac8ff")); ctx.font = "34px Pixel"; shadowText("WINNER: METAL SONIC", 540, 520, "#ffd24a"); disclaimer(620); ctx.font = "30px Pixel"; shadowText("WHO SHOULD FIGHT NEXT?", 540, 1600, "#ffffff"); ctx.globalAlpha = 1; return; }
  hud(t);
  if (t > w(209) && t < w(233)) { const g = ctx.createRadialGradient(540, 960, 300, 540, 960, 1100); g.addColorStop(0, "rgba(255,60,110,0)"); g.addColorStop(1, `rgba(255,60,110,${0.18 + 0.06 * Math.sin(t * 9)})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W * S, H * S); }
  for (const b of BUBBLES) if (t >= b.t0 && t < b.t1) {
    if (!bubblePos[b.t0]) bubblePos[b.t0] = [POS[b.who][0] * S, (POS[b.who][1] - 34) * S];
    const [px, py] = bubblePos[b.t0], pop = Math.min(1, (t - b.t0) / 0.15); ctx.font = "30px Pixel";
    const bw = Math.max(...b.text.map((q) => ctx.measureText(q).width)) + 60, bh = b.text.length * 48 + 34, bx = Math.min(1060 - bw / 2, Math.max(20 + bw / 2, px)), byy = Math.max(bh + 150, py);
    ctx.save(); ctx.translate(bx, byy); ctx.scale(pop, pop); ctx.fillStyle = "#ffffff"; ctx.strokeStyle = "#1a1010"; ctx.lineWidth = 6; ctx.fillRect(-bw / 2, -bh, bw, bh); ctx.strokeRect(-bw / 2, -bh, bw, bh);
    const tx = Math.max(-bw / 2 + 30, Math.min(bw / 2 - 40, px - bx)); ctx.beginPath(); ctx.moveTo(tx - 20, -3); ctx.lineTo(tx + 10, 50); ctx.lineTo(tx + 30, -3); ctx.fill();
    ctx.fillStyle = "#1a1010"; ctx.textAlign = "center"; ctx.textBaseline = "top"; b.text.forEach((s, i) => ctx.fillText(s, 0, -bh + 20 + i * 48)); ctx.restore();
  }
  ctx.textAlign = "center"; ctx.textBaseline = "top";
  for (const ti of titles) if (t >= ti.t0 && t < ti.t1) { const k = Math.min(1, (t - ti.t0) / 0.25); ctx.font = `${Math.round(ti.size * (1.4 - 0.4 * k))}px Pixel`; ti.text.forEach((s, i) => shadowText(s, 540, (t < w(330) ? 190 : 150) + i * ti.size * 1.35, ti.color)); }
  if (t >= w(333)) {
    const k = Math.min(1, (t - w(333)) / 0.4);
    ctx.globalAlpha = k; ctx.fillStyle = "rgba(14,8,20,0.9)"; ctx.fillRect(60, 260, 960, 1260); ctx.strokeStyle = "#ffd24a"; ctx.lineWidth = 8; ctx.strokeRect(60, 260, 960, 1260);
    ctx.font = "30px Pixel"; shadowText("METAL SONIC", 300, 300, "#5a9aff"); shadowText("METAL MARIO", 780, 300, "#c8ccd8"); ctx.font = "24px Pixel"; ctx.fillStyle = "#ffd24a"; ctx.fillText("VS", 540, 304);
    STATS.forEach(([name, a, b], i) => { const y = 380 + i * 135, g = Math.min(1, Math.max(0, (t - w(334) - i * 0.4) / 0.5)); ctx.font = "30px Pixel"; ctx.fillStyle = "#ffffff"; ctx.fillText(name, 540, y); ctx.fillStyle = "#3a7aff"; ctx.fillRect(520 - a * 80 * g, y + 46, a * 80 * g, 36); ctx.fillStyle = "#c8ccd8"; ctx.fillRect(560, y + 46, b * 80 * g, 36); });
    disclaimer(1200); ctx.font = "18px Pixel"; ctx.fillStyle = "#b8b0c8"; ctx.fillText("QUALITATIVE MATCHUP, NOT OFFICIAL STATS", 540, 1460); ctx.globalAlpha = 1;
  }
  const cue = cues.find((c) => t >= c.start && t < c.end);
  if (cue) {
    ctx.font = "40px Pixel"; const lines = wrap(cue.text.toUpperCase(), 960), h = lines.length * 56 + 34, y0 = 1580;
    ctx.fillStyle = "rgba(10,8,20,0.82)"; ctx.fillRect(40, y0, 1000, h); ctx.strokeStyle = "#ffd24a"; ctx.lineWidth = 6; ctx.strokeRect(40, y0, 1000, h);
    let wi = cue.i0; ctx.textAlign = "left";
    lines.forEach((ln, li) => { let x = 540 - ctx.measureText(ln).width / 2; for (const wd of ln.split(" ")) { const counts = /[a-z0-9]/i.test(wd); const on = counts && words[wi] && t >= words[wi].start && (!words[wi + 1] || t < words[wi + 1].start); ctx.fillStyle = on ? "#ffd24a" : "#ffffff"; ctx.fillText(wd, x, y0 + 22 + li * 56); x += ctx.measureText(wd + " ").width; if (counts) wi++; } });
    ctx.textAlign = "center";
  }
}
const END = 160.0;
const SDMG = [[w(90), 3], [w(99), 6], [w(108), 14], [w(194), 20], [w(241), 15], [w(260), 6]];
const MDMG = [[w(49), 12], [w(67), 4], [w(70), 4], [w(72), 4], [w(74), 4], [w(76), 4], [w(130), 10], [w(221), 4], [w(223), 4], [w(225), 4], [w(228), 6], [w(260), 18], [w(268), 6], [w(299), 16]];
const hpAt = (list, t) => Math.max(0, Math.min(100, 100 - list.reduce((a, [at, d]) => a + d * sm(at, at + (d < 0 ? 2.5 : 0.25), t), 0)));
function hud(t) {
  if (t < 0.6 || t > w(330)) return;
  const a = Math.min(1, (t - 0.6) / 0.4, (w(330) - t) / 0.4); ctx.globalAlpha = a;
  for (const [side, name, list] of [[0, "METAL SONIC", SDMG], [1, "METAL MARIO", MDMG]]) {
    const hp = hpAt(list, t), lag = hpAt(list, t - 0.6), x0 = side ? 560 : 40, wd = 480, fill = (v) => (wd - 12) * v / 100;
    ctx.fillStyle = "#0a0814"; ctx.fillRect(x0, 40, wd, 44); ctx.strokeStyle = "#ffd24a"; ctx.lineWidth = 4; ctx.strokeRect(x0, 40, wd, 44);
    ctx.fillStyle = "#ffffff"; const lw = fill(lag), hw = fill(hp); ctx.fillRect(side ? x0 + wd - 6 - lw : x0 + 6, 46, lw, 32);
    ctx.fillStyle = hp > 60 ? "#4ad86a" : hp > 30 ? "#ffd24a" : "#ff4a3a"; ctx.fillRect(side ? x0 + wd - 6 - hw : x0 + 6, 46, hw, 32);
    ctx.font = "24px Pixel"; ctx.textAlign = side ? "right" : "left"; ctx.textBaseline = "top"; shadowText(name, side ? x0 + wd : x0, 96, "#ffffff");
  }
  ctx.textAlign = "center"; ctx.globalAlpha = 1;
}
const SHAKES = [w(21), w(49), w(52), w(53), w(54), w(108), w(130), w(149), w(157), w(195), w(241), w(260), w(268), w(288), w(299), w(306)];
const HS = [w(49), w(130), w(194), w(260), w(299)];
const lava = () => {};
// ---------- render ----------
fs.mkdirSync(path.join(HERE, "out"), { recursive: true });
const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "rawvideo", "-pixel_format", "rgba", "-video_size", `${W * S}x${H * S}`, "-framerate", String(FPS), "-i", "pipe:0", "-c:v", "libx264", "-preset", "fast", "-crf", "18", "-pix_fmt", "yuv420p", path.join(HERE, "out", "picture.mp4")], { stdio: ["pipe", "inherit", "inherit"] });
const frame = createFrame(W, H), img = new ImageData(W, H);
let shakeUntil = 0;
for (let n = 0, N = Math.round(SECONDS * FPS); n < N; n++) {
  const treal = n / FPS;
  const hs = HS.find((h) => treal >= h && treal < h + 0.12);
  const t = treal >= END ? 0.4 + (treal - END) : hs !== undefined ? hs : treal, dt = hs !== undefined ? 0 : 1 / FPS;
  for (const e of live) {
    if (!e.f && t >= e.from) e.f = createFx(M[e.id], Object.fromEntries(Object.entries(e.o).filter(([, v]) => v !== undefined)));
    if (e.f) { e.f.update(dt); if (t >= e.to) e.f.stop(); if (e.move) { const k = Math.min(1, (t - e.from) / e.move.d); e.f.options.x = lerp(e.move.x0, e.move.x1, k); e.f.options.y = lerp(e.move.y0, e.move.y1, k); } }
  }
  if (SHAKES.some((s) => Math.abs(t - s) < 1 / FPS / 2 + 1e-6)) shakeUntil = t + 0.3; if (hs !== undefined) shakeUntil = Math.max(shakeUntil, t + 0.3);
  clearFrame(frame);
  lava(frame, t);
  for (const e of live) if (e.f && !e.f.done()) e.f.draw(frame, "back");
  fighters(frame, t);
  for (const e of live) if (e.f && !e.f.done()) e.f.draw(frame, "front");
  composite(frame, img.data, livingBG(t));
  sctx.putImageData(img, 0, 0);
  const sh = t < shakeUntil && shakeUntil - t <= 0.31 ? (n % 2 ? S * 2 : -S * 2) : 0;
  if (treal >= END && treal - 1 / FPS < END) shakeUntil = 0;
  const zk = t < shakeUntil ? Math.min(1, Math.max(0, (shakeUntil - t) / 0.3)) : 0, zc = zoomAt(t), z = 1 + 0.1 * zk + (zc ? 0.32 * ease(zc.k) : 0), fxp = zc ? zc.f[0] : W / 2, fyp = zc ? zc.f[1] : H * 0.72;
  ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W * S, H * S); ctx.drawImage(small, sh + Math.max(W * S * (1 - z), Math.min(0, fxp * S * (1 - z))), sh * 0.5 + Math.max(H * S * (1 - z), Math.min(0, fyp * S * (1 - z))), W * S * z, H * S * z);
  if (hs !== undefined && treal - hs < 1 / FPS) { ctx.fillStyle = "rgba(255,255,255,0.35)"; ctx.fillRect(0, 0, W * S, H * S); }
  overlays(treal >= END ? treal : t);
  if (!ff.stdin.write(Buffer.from(ctx.getImageData(0, 0, W * S, H * S).data.buffer))) await new Promise((r) => ff.stdin.once("drain", r));
}
ff.stdin.end(); await new Promise((r) => ff.on("close", r));
console.log("done");
