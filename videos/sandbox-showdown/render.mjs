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

// ---------- effects ----------
const M = {};
for (const id of ["arcane/portal", "lightning/lightning-strike", "holy/sunburst", "critters/slime", "impacts/hit-spark", "spawn/poof",
  "explosions/cartoon-pow", "arcane/rune-circle", "pickups/potion", "weather/fireflies", "impacts/crit-hit"]) M[id] = await fxm(id);
const live = [];
const spawnFx = (id, o, from, to = Infinity) => live.push({ id, o, from, to, fx: null });

// ---------- timeline (seconds = narration time) ----------
const T = {
  two: wt("two"), conquered: wt("conquered"), monsters: wt("monsters"), dims: wt("dimensions"), defeated: wt("defeated"),
  bosses: wt("bosses"), but: wt("but"), steve: wt("steve"), terrarian: wt("terrarian"), death: wt("death"),
  steve2: wt("steve", 2), enchanted: wt("enchanted"), potions: wt("potions"), golden: wt("golden"),
};
spawnFx("arcane/portal", { x: 90, y: GY, width: 22, height: 40, seed: 2 }, 0.2, T.terrarian);
spawnFx("lightning/lightning-strike", { x: 90, y: GY, seed: 7 }, 0.1, 3.2);
spawnFx("critters/slime", { x: 34, y: GY, flip: true, seed: 4 }, T.conquered - 0.4, T.monsters + 0.5);
spawnFx("impacts/hit-spark", { x: 34, y: GY, height: 10, seed: 5 }, T.monsters + 0.3);
spawnFx("spawn/poof", { x: 34, y: GY, seed: 6 }, T.monsters + 0.45);
spawnFx("arcane/portal", { x: 150, y: GY - 120, width: 14, height: 24, palette: PAL.fire, seed: 9 }, T.dims - 0.2, T.bosses + 0.6);
spawnFx("holy/sunburst", { x: 140, y: GY - 34, seed: 2 }, T.defeated, T.but + 0.6);
spawnFx("explosions/cartoon-pow", { x: 90, y: 150, text: "VS", seed: 3 }, T.steve + 0.1);
spawnFx("lightning/lightning-strike", { x: 90, y: GY, seed: 12 }, T.death - 0.8, T.steve2);
spawnFx("arcane/rune-circle", { x: 90, y: GY, seed: 8 }, T.enchanted, 99);
spawnFx("pickups/potion", { x: 140, y: 200, seed: 5 }, T.potions - 0.1, 99);

function fighters(frame, t) {
  const walk = Math.floor(t * 6) % 2;
  if (t < T.steve2) {
    // the miner steps out of the portal to the left
    const p = Math.min(1, Math.max(0, (t - 2.6) / 1.6));
    if (t > 2.6) blit(frame, MINER[p < 1 ? walk : 0], 90 - 12 - p * 46, GY - 40, false);
    // the knight drops from the sky on the right
    const q = Math.min(1, Math.max(0, (t - T.defeated) / 1.2));
    if (t > T.defeated) {
      const ease = 1 - (1 - q) ** 3, y = -40 + (GY - 32 + 40) * ease;
      blit(frame, KNIGHT[0], 128, y, true);
      blade(frame, 128 + 2, y + 14, -2.4 + Math.sin(t * 2) * 0.1);
    }
  } else {
    // arsenal: the miner centered, larger, enchant shimmer
    const bob = Math.round(Math.sin(t * 3));
    const tint = t > T.enchanted && Math.floor(t * 8) % 3 === 0 ? hex("#b07aff") : 0;
    blit(frame, MINER[0], 90 - 18, GY - 60 + bob, false, 3, tint);
  }
}

// ---------- text overlays (drawn on the full-size canvas) ----------
const cues = [];
{ // captions: natural phrases from the script's punctuation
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
  { t0: 0.3, t1: T.but, text: ["SANDBOX", "SHOWDOWN"], y: 150, size: 58, color: "#ffd24a" },
  { t0: T.steve2, t1: 99, text: ["STEVE'S", "ARSENAL"], y: 150, size: 50, color: "#c9a2ff" },
];
const items = [["SWORD", T.enchanted + 0.4], ["POTIONS", T.potions], ["GOLDEN APPLE", T.golden]];

const full = createCanvas(W * S, H * S), ctx = full.getContext("2d");
const small = createCanvas(W, H), sctx = small.getContext("2d");
ctx.imageSmoothingEnabled = false;
function wrap(text, max) { const out = []; let line = ""; for (const w of text.split(" ")) { const tr = line ? line + " " + w : w; if (ctx.measureText(tr).width > max && line) { out.push(line); line = w; } else line = tr; } out.push(line); return out; }
function overlays(t) {
  ctx.textAlign = "center"; ctx.textBaseline = "top";
  for (const ti of titles) if (t >= ti.t0 && t < ti.t1) {
    const k = Math.min(1, (t - ti.t0) / 0.25);
    ctx.font = `${Math.round(ti.size * (1.4 - 0.4 * k))}px Pixel`;
    ti.text.forEach((s, i) => { const y = ti.y + i * ti.size * 1.35; ctx.fillStyle = "#1a0e14"; ctx.fillText(s, 546, y + 6); ctx.fillStyle = ti.color; ctx.fillText(s, 540, y); });
  }
  items.forEach(([label, at], i) => {
    if (t < at || t >= SECONDS + 1) return;
    ctx.font = "34px Pixel"; const y = 470 + i * 70;
    ctx.fillStyle = "#1a0e14"; ctx.fillText("+ " + label, 544, y + 4); ctx.fillStyle = "#ffffff"; ctx.fillText("+ " + label, 540, y);
  });
  const cue = cues.find((c) => t >= c.start && t < c.end);
  if (cue) {
    ctx.font = "40px Pixel"; const lines = wrap(cue.text.toUpperCase(), 960);
    const h = lines.length * 56 + 34, y0 = 1560;
    ctx.fillStyle = "rgba(10,8,20,0.82)"; ctx.fillRect(40, y0, 1000, h);
    ctx.strokeStyle = "#ffd24a"; ctx.lineWidth = 6; ctx.strokeRect(40, y0, 1000, h);
    lines.forEach((s, i) => { ctx.fillStyle = "#ffffff"; ctx.fillText(s, 540, y0 + 22 + i * 56); });
  }
}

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
    if (e.fx) { e.fx.update(dt); if (t >= e.to) e.fx.stop(); }
  }
  if (Math.abs(t - T.death) < dt || Math.abs(t - 0.86) < dt || Math.abs(t - T.steve - 0.1) < dt) shakeUntil = t + 0.3;
  clearFrame(frame);
  for (const e of live) if (e.fx && !e.fx.done()) e.fx.draw(frame, "back");
  fighters(frame, t);
  for (const e of live) if (e.fx && !e.fx.done()) e.fx.draw(frame, "front");
  composite(frame, img.data, t >= T.but ? BG_STORM : BG);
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
fs.writeFileSync(path.join(HERE, "out", "cues.json"), JSON.stringify(cues, null, 1));
console.log("frames", N);
