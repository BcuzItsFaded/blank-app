import { rng, type Ctx, type Env, type Gfx, type Medium, type P } from "./core";
import type { Film } from "./film";
import { clamp, mix } from "./gallery";
import { fit, runProcess, timeline, type Proc } from "./sumiEKit";
import {
  bbox, bell, daisy, darken, dogRose, faded, far, gouache, grass, leaf, lighten, limb, lineLimb, ramp, reveal, rgba, sheet, sketch, smooth, stroke, sunflower, trace, umbel,
  type Box, type Gouache, type Line,
} from "./folkTaleKit";
import { LORA_BOLD } from "./loraBold";

// THE SODDER CHILDREN · a folk-tale storybook painting, one plate per beat of the story.
//
// MEDIUM (the engine's folkTale process, unchanged): an HB pencil drawing of the whole plate on
// warm cream cartridge, then gouache laid from the back to the front. DEPTH IS THE MEDIUM: the far
// ridges and pines are bare pencil, the middle distance is a thin wash that dissolves into its
// drawing (faded()), the foreground is opaque body colour with dry-brush drags and a settled rim.
// Night is a deep wash laid over the drawing; firelight and lamplight are the cream left glowing.
// The same rule carries the story's doubt: what is documented is painted; what is only reported
// (the sightings, the stranger far off) stays pencil.
// CHARACTERS: the tradition's warm caricature. Round heads, rosy cheeks (a soft radial blush), dot
// eyes with a catchlight, a button nose, a small mouth; big simple costume shapes with an
// embroidered hem. The house is the Sodders' two-storey frame house: clapboard, a gable front,
// a porch, a brick chimney, the children's rooms upstairs.

const W = 1080, H = 1920, FPS = 30;
const M: Medium = { nib: 1, taper: 1, pressure: 1, retrace: false, wobble: 0, rough: 0 };
const CREAM = "#ece5d5", INK = "#1b1917";
type Op = [number, (g: Gfx, p: number) => void];
type Live = (ctx: Ctx, f: number, env: Env) => void;
type Scene = { text: string; dark?: boolean; glow?: [number, number, number, string][]; lines: Line[]; ops: Op[]; live?: Live; snow?: number; over?: Line[]; overCol?: string };

const R = (pts: P[]): P[] => pts;
const rect = (x0: number, y0: number, x1: number, y1: number): P[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const blob = (cx: number, cy: number, rx: number, ry: number, n = 16, s = 0, j = 0.06): P[] =>
  Array.from({ length: n }, (_, i) => { const t = (i / n) * Math.PI * 2, k = 1 + j * Math.sin(3 * t + s) + j * 0.6 * Math.sin(5 * t + s * 2); return [cx + Math.cos(t) * rx * k, cy + Math.sin(t) * ry * k] as P; });
const ln = (pts: P[], seed: number, a = 0.6, w = 1.1, closed = false): Line => ({ pts, seed, a, w, closed, per: 4 });
const G = (c: Ctx, pts: P[], col: string, o: Partial<Gouache> & { seed: number }) => gouache(c, pts, col, o);
const tex = (cols: string[], n: number, ang: number, len = 24, w = 3, a = 0.35) => ({ cols, n, len, w, ang, jit: 0.3, a });

// ================================================================ skies, ground, distance
const sky = (top: string, bot: string, y1: number, seed: number, dur = 12): Op => [dur, (g, p) => reveal(g.cur, [0, 0, W, y1], 0.35, p, seed, () => {
  const c = g.cur, gr = c.createLinearGradient(0, 0, 0, y1); gr.addColorStop(0, top); gr.addColorStop(1, bot); c.globalAlpha = 1; c.fillStyle = gr; c.fillRect(0, 0, W, y1);
  const r = rng(seed); c.lineCap = "round";   // the wash dragged across with a wide brush
  for (let i = 0; i < 160; i++) { const x = r() * W, y = r() * y1, l = 60 + r() * 160; c.globalAlpha = 0.05 + r() * 0.07; c.strokeStyle = r() < 0.5 ? lighten(top, 0.3) : darken(bot, 0.2); c.lineWidth = 6 + r() * 14; c.beginPath(); c.moveTo(x, y); c.lineTo(x + l, y + (r() - 0.5) * 8); c.stroke(); }
  c.globalAlpha = 1;
})];
const moon = (x: number, y: number, r0: number): Op => [6, (g, p) => { const c = g.cur, gr = c.createRadialGradient(x, y, r0, x, y, r0 * 5); gr.addColorStop(0, rgba("#f6ecc8", 0.35 * p)); gr.addColorStop(1, rgba("#f6ecc8", 0)); c.fillStyle = gr; c.fillRect(x - r0 * 5, y - r0 * 5, r0 * 10, r0 * 10); G(c, blob(x, y, r0, r0, 20, 1, 0.01), "#f6efd6", { seed: 9, a: p, rim: "#c9bf9a", rimA: 0.4 }); }];
const stars = (n: number, y1: number, seed: number): Op => [5, (g, p) => { const c = g.cur, r = rng(seed); for (let i = 0; i < n; i++) { const x = r() * W, y = r() * y1, s = 1 + r() * 2.2; if (i / n > p) break; c.globalAlpha = 0.5 + r() * 0.5; c.fillStyle = "#f3ead0"; c.beginPath(); c.arc(x, y, s, 0, 6.3); c.fill(); } c.globalAlpha = 1; }];

// far Appalachian ridges: pencil lines, and a pale wash that dissolves upward
const ridgePts = (y: number, amp: number, seed: number): P[] => { const r = rng(seed), out: P[] = []; for (let i = 0; i <= 12; i++) out.push([-20 + i * 93, y - amp * (0.3 + 0.7 * Math.abs(Math.sin(i * 0.9 + r() * 2)))]); return out; };
const ridgeLines = (y: number, amp: number, seed: number): Line[] => [ln(ridgePts(y, amp, seed), seed, 0.5, 1)];
const ridgeWash = (y: number, amp: number, seed: number, col: string, a = 0.35): Op => [6, (g, p) => {
  const pts = ridgePts(y, amp, seed), poly: P[] = [...smooth(pts, 6), [W + 20, y + 60], [-20, y + 60]], bb = bbox(poly) as Box;
  faded(g, bb, (m) => ramp(m, bb, [0, bb[3]], [0, bb[1]], [[0, a], [0.6, a * 0.8], [1, a * 0.15]]), (k) => reveal(k, bb, 0, p, seed, () => G(k, poly, col, { seed, tex: tex([darken(col, 0.15)], 40, 0, 60, 6, 0.3) })));
}];
// a far pine in line, as the tradition draws the back of the picture
const pineLines = (x: number, base: number, h: number, seed: number, a = 0.5): Line[] => {
  const r = rng(seed), L: P[] = [[x, base - h]]; const n = 5;
  for (let i = 1; i <= n; i++) { const t = i / n, y = base - h + h * 0.92 * t, w = h * 0.3 * t + 2; L.push([x - w, y + (r() - 0.5) * 2], [x - w * 0.35, y - h * 0.05]); }
  const Rr = L.map(([px, py]) => [2 * x - px, py] as P).reverse();
  return [ln([...L, ...Rr.slice(0, -1)], seed, a, 0.9), ln([[x, base - h * 0.06], [x, base]], seed + 1, a, 0.9)];
};

// a painted spruce: boughs in tiers, each a dark gouache sweep with a lit edge, snow on the upper face
type Fir = { x: number; base: number; h: number; d: number; seed: number; night?: number };
const firTiers = (F: Fir) => { const n = Math.max(5, Math.round(F.h / 46)), out: P[][] = []; for (let i = 0; i < n; i++) { const t = (i + 1) / n, y = F.base - F.h + F.h * 0.9 * t, w = F.h * 0.33 * t + 8, hh = F.h * 0.2; for (const sg of [-1, 1]) out.push([[F.x, y - hh], [F.x + sg * w * 0.45, y - hh * 0.45], [F.x + sg * w, y + 4], [F.x + sg * w * 0.75, y - 2], [F.x + sg * w * 0.55, y + 6], [F.x + sg * w * 0.25, y], [F.x, y + 2]]); } return out; };
const firLines = (F: Fir): Line[] => [ln([[F.x, F.base], [F.x, F.base - F.h]], F.seed, 0.45, 1), ...firTiers(F).filter((_, i) => i % 2 === 0 || F.d < 0.5).map((t, i) => ln(t, F.seed + i, 0.4, 0.9))];
const paintFir = (c: Ctx, F: Fir, p: number) => {
  const r = rng(F.seed), d = F.d, nt = F.night ?? 0, green = mix("#2d4a32", "#1a2433", nt), lit = mix("#4f7044", "#34445a", nt), snow = mix("#f4f2ea", "#b9c3dc", nt), tiers = firTiers(F);
  stroke(c, [[F.x, F.base + 4], [F.x, F.base - F.h * 0.3]], F.h * 0.05, F.h * 0.03, far("#4a3526", d), 1 - 0.4 * d, clamp(p * 4));
  tiers.forEach((t, i) => { const q = clamp(p * tiers.length * 1.1 - i * 1.05); if (q <= 0) return; const sg = i % 2 ? 1 : -1;
    G(c, t, far(sg < 0 ? lit : green, d), { seed: F.seed + i, a: q * (1 - 0.35 * d), wob: 2, tex: d < 0.6 ? tex([far(darken(green, 0.3), d), far(lighten(lit, 0.2), d)], 14, sg * 0.35, 18, 2.5, 0.45) : undefined, rim: far(darken(green, 0.4), d), rimA: 0.35 });
    if (q >= 1) stroke(c, [t[0], t[1], t[2]], 5 * (1 - d * 0.5), 2, far(snow, d * 0.6), 0.85 * (1 - 0.3 * d)); });
  void r;
};
// the snow field: a cool white body colour, blue shadow drags, drifts; at night the same in the moon's blue
const snowField = (y0: number, nt: number, seed: number, dur = 12): Op => [dur, (g, p) => {
  const c = g.cur, r0 = rng(seed), top: P[] = Array.from({ length: 13 }, (_, i) => [-20 + i * 93, y0 + Math.sin(i * 0.8 + r0() * 3) * 10] as P), poly: P[] = [...smooth(top, 6), [W + 20, H + 20], [-20, H + 20]];
  reveal(c, [0, y0 - 30, W, H], 1.5, p, seed, () => {
    const gr = c.createLinearGradient(0, y0, 0, H); gr.addColorStop(0, mix("#dcdcd6", "#56627e", nt)); gr.addColorStop(0.4, mix("#ecebe4", "#6e7a98", nt)); gr.addColorStop(1, mix("#f7f5ee", "#8a95b2", nt));
    c.save(); trace(c, poly); c.clip(); c.fillStyle = gr; c.fillRect(0, y0 - 30, W, H - y0 + 30);
    const r = rng(seed + 1); c.lineCap = "round";
    for (let i = 0; i < 260; i++) { const y = y0 + r() ** 0.8 * (H - y0), near = (y - y0) / (H - y0), x = r() * W, l = 30 + near * 120 + r() * 60; c.globalAlpha = 0.08 + 0.14 * r(); c.strokeStyle = r() < 0.55 ? mix("#a9b6cc", "#3d4866", nt) : mix("#ffffff", "#aab4cc", nt); c.lineWidth = 2 + near * 9; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y - 4 - near * 6, x + l, y + (r() - 0.5) * 6); c.stroke(); }
    c.restore(); c.globalAlpha = 1;
  });
}];
// winter weeds standing out of the snow: dry grass in clumps, the dark seed heads of wild carrot
const weeds = (x0: number, x1: number, y: number, h: [number, number], n: number, seed: number, nt = 0, d = 0): Op => [6, (g, p) => {
  grass(g.cur, { x0, x1, base: () => y, n, h, w: 3.4 - d * 1.5, cols: [mix("#b49a62", "#4a4a5a", nt), mix("#8a7448", "#383a4a", nt), mix("#d2bf8a", "#5c6074", nt), mix("#6e5e3a", "#2c2e3a", nt)], tip: mix("#efe4c0", "#8a93ad", nt), lean: 0.16, seed, d, spread: 60, clump: 5 }, p);
  const r = rng(seed + 5); for (let i = 0; i < Math.round(n / 70); i++) { const x = x0 + r() * (x1 - x0), yy = y + r() * 50, hh = h[1] * (1 + r() * 0.6), q = clamp(p * 1.6 - 0.6 - i * 0.03); if (q <= 0) continue; stroke(g.cur, [[x, yy], [x + 4, yy - hh * 0.5], [x + 8, yy - hh]], 2.2, 1.2, mix("#3a2e1e", "#20222c", nt), 0.85, q); umbel(g.cur, x + 8, yy - hh, 14 + r() * 12, seed + 50 + i, mix("#2f2618", "#1a1c24", nt), q, 0.8); }
}];

// ================================================================ the Sodder house
// A two-storey frame house seen at the gable corner: the gable front lit from the upper left, the long
// side wall in shade running back to the right. Clapboard, a porch roof over the door, the brick
// chimney, the children's rooms in the upper storey.
type House = { x0: number; x1: number; gy: number; ey: number; peak: number; bx: number; lift: number; mode: "day" | "night" | "fire" | "ghost" | "dusk"; d: number; seed: number };
const hpt = (Hs: House) => { const { x0, x1, gy, ey } = Hs, w = x1 - x0, h = gy - ey, mid = ey + h * 0.5; return { w, h, mid, cx: (x0 + x1) / 2 }; };
const sideY = (Hs: House, x: number, y: number) => y - Hs.lift * ((x - Hs.x1) / (Hs.bx - Hs.x1));    // perspective rise along the side wall
const frontWins = (Hs: House): P[][] => { const { w, h, mid } = hpt(Hs), ww = w * 0.17, wh = h * 0.27, out: P[][] = []; for (const fx of [0.18, 0.62]) out.push(rect(Hs.x0 + w * fx, Hs.ey + h * 0.1, Hs.x0 + w * fx + ww, Hs.ey + h * 0.1 + wh)); out.push(rect(Hs.x0 + w * 0.16, mid + h * 0.1, Hs.x0 + w * 0.16 + ww, mid + h * 0.1 + wh)); return out; };
const sideWins = (Hs: House, up: boolean): P[][] => { const { h, mid } = hpt(Hs), out: P[][] = []; const span = Hs.bx - Hs.x1; for (const fx of [0.2, 0.55]) { const xa = Hs.x1 + span * fx, xb = xa + span * 0.16, ya = up ? Hs.ey + h * 0.1 : mid + h * 0.12, yb = ya + h * 0.25; out.push([[xa, sideY(Hs, xa, ya)], [xb, sideY(Hs, xb, ya)], [xb, sideY(Hs, xb, yb)], [xa, sideY(Hs, xa, yb)]]); } return out; };
const doorP = (Hs: House): P[] => { const { w, h, mid } = hpt(Hs); return rect(Hs.x0 + w * 0.6, mid + h * 0.08, Hs.x0 + w * 0.8, Hs.gy); };
const chimP = (Hs: House): P[] => { const xa = Hs.x1 + (Hs.bx - Hs.x1) * 0.62, xb = xa + 34, yTop = Hs.peak - Hs.lift * 0.62 - 70, yBase = Hs.peak + (Hs.ey - Hs.peak) * 0.35; return [[xa, yTop], [xb, yTop - 2], [xb, yBase], [xa, yBase + 6]]; };
const houseLines = (Hs: House): Line[] => {
  const { x0, x1, gy, ey, peak, bx, lift } = Hs, { cx, mid } = hpt(Hs), s = Hs.seed, a = Hs.d > 0.5 ? 0.45 : 0.62, L: Line[] = [];
  L.push(ln([[x0, gy], [x0, ey]], s, a), ln([[x1, gy], [x1, ey]], s + 1, a), ln([[x0, gy], [x1, gy]], s + 2, a), ln([[x1, gy], [bx, gy - lift]], s + 3, a), ln([[bx, gy - lift], [bx, ey - lift]], s + 4, a * 0.8));
  L.push(ln([[x0 - 22, ey + 8], [cx, peak], [x1 + 22, ey + 8]], s + 5, a, 1.3), ln([[cx, peak], [bx + 18, peak - lift]], s + 6, a), ln([[x1 + 22, ey + 8], [bx + 34, ey - lift + 6]], s + 7, a));
  L.push(ln([[x0, mid], [x1, mid]], s + 8, a * 0.5, 0.8));
  [...frontWins(Hs), ...sideWins(Hs, true), ...sideWins(Hs, false), doorP(Hs), chimP(Hs)].forEach((w, i) => L.push(ln(w, s + 10 + i, a * 0.85, 1, true)));
  L.push(ln(rect(cx - 16, peak + (ey - peak) * 0.45, cx + 16, peak + (ey - peak) * 0.45 + 34), s + 30, a * 0.7, 0.9, true));
  for (let k = 1; k < 16; k++) { const y = ey + ((gy - ey) * k) / 16; L.push({ pts: [[x0 + 3, y], [x1 - 3, y]], seed: s + 40 + k, a: 0.18, w: 0.7, retrace: false }); }
  return L;
};
type HPal = { lit: string; shd: string; roof: string; roofD: string; trim: string; win: string; glass: string };
const HPALS: Record<House["mode"], HPal> = {
  day: { lit: "#e8e1cf", shd: "#b4ae9f", roof: "#6a6660", roofD: "#4a4744", trim: "#f6f2e6", win: "#f6f2e6", glass: "#4a5866" },
  dusk: { lit: "#d9b99a", shd: "#8f7e78", roof: "#4c4652", roofD: "#36323e", trim: "#efe0c8", win: "#efe0c8", glass: "#f2c868" },
  night: { lit: "#7f88a4", shd: "#4c5470", roof: "#2c3042", roofD: "#20232f", trim: "#a9b0c6", win: "#a9b0c6", glass: "#f6cf6a" },
  fire: { lit: "#9a6a5a", shd: "#4a3a44", roof: "#2a2228", roofD: "#1a1418", trim: "#c99a7a", win: "#c99a7a", glass: "#f4902c" },
  ghost: { lit: "#e8e1cf", shd: "#b4ae9f", roof: "#6a6660", roofD: "#4a4744", trim: "#f6f2e6", win: "#f6f2e6", glass: "#f6d886" },
};
const paintHouse = (g: Gfx, Hs: House, p: number) => {
  const { x0, x1, gy, ey, peak, bx, lift, d } = Hs, { cx, mid, w } = hpt(Hs), P0 = HPALS[Hs.mode], s = Hs.seed, ghost = Hs.mode === "ghost";
  const body = (k: Ctx) => reveal(k, [x0 - 40, peak - 120, bx + 60, gy + 30], -2.3, p, s, () => {
    const boards = (poly: P[], col: string, sideWall: boolean) => {
      G(k, poly, far(col, d), { seed: s + 1, tex: tex([far(darken(col, 0.18), d), far(lighten(col, 0.25), d)], 70, sideWall ? -lift / (bx - x1) : 0, 50, 3, 0.35), rim: far(darken(col, 0.4), d), rimA: 0.35 });
      k.save(); trace(k, poly); k.clip(); k.lineCap = "round";
      for (let i = 1; i < 16; i++) { const y = ey + ((gy - ey) * i) / 16; k.globalAlpha = 0.45; k.strokeStyle = far(darken(col, 0.32), d); k.lineWidth = 1.6; k.beginPath(); if (sideWall) { k.moveTo(x1, y); k.lineTo(bx, sideY(Hs, bx, y)); } else { k.moveTo(x0, y); k.lineTo(x1, y); } k.stroke(); k.globalAlpha = 0.3; k.strokeStyle = far(lighten(col, 0.35), d); k.lineWidth = 1.2; k.beginPath(); if (sideWall) { k.moveTo(x1, y + 3); k.lineTo(bx, sideY(Hs, bx, y + 3)); } else { k.moveTo(x0, y + 3); k.lineTo(x1, y + 3); } k.stroke(); }
      k.restore(); k.globalAlpha = 1;
    };
    if (ghost) return;
    boards([[x1, gy], [bx, gy - lift], [bx, ey - lift], [x1, ey]], P0.shd, true);
    boards([[x0, gy], [x1, gy], [x1, ey], [x0, ey]], P0.lit, false);
    G(k, [[x0 - 4, ey + 2], [cx, peak + 8], [x1 + 4, ey + 2]], far(P0.lit, d), { seed: s + 2, tex: tex([far(darken(P0.lit, 0.2), d)], 30, -1.57, 40, 3, 0.3) });
    G(k, [[cx, peak], [bx + 18, peak - lift], [bx + 34, ey - lift + 6], [x1 + 22, ey + 8]], far(P0.roof, d), { seed: s + 3, tex: tex([far(darken(P0.roof, 0.3), d), far(lighten(P0.roof, 0.25), d)], 120, 0.9, 40, 4, 0.45), rim: far(P0.roofD, d), rimA: 0.5 });
    stroke(k, [[x0 - 22, ey + 8], [cx, peak], [x1 + 22, ey + 8]], 9, 9, far(P0.trim, d), 1);            // the bargeboard
    stroke(k, [[x0, mid], [x1, mid]], 5, 5, far(darken(P0.lit, 0.15), d), 0.8);
    // chimney: brick, the courses ticked in
    const ch = chimP(Hs); G(k, ch, far(Hs.mode === "day" ? "#9a4a32" : darken("#9a4a32", 0.45), d), { seed: s + 4, rim: "#3a1a10", rimA: 0.5 });
    k.save(); trace(k, ch); k.clip(); for (let y = ch[0][1]; y < ch[2][1]; y += 9) { k.globalAlpha = 0.4; k.strokeStyle = "#e8c8a8"; k.lineWidth = 1; k.beginPath(); k.moveTo(ch[0][0], y); k.lineTo(ch[1][0], y); k.stroke(); } k.restore(); k.globalAlpha = 1;
    // the porch roof over the door
    const dp = doorP(Hs); G(k, [[dp[0][0] - 30, dp[0][1] - 10], [dp[1][0] + 30, dp[0][1] - 10], [dp[1][0] + 40, dp[0][1] + 14], [dp[0][0] - 40, dp[0][1] + 14]], far(P0.roof, d), { seed: s + 5, rim: P0.roofD, rimA: 0.5 });
    for (const x of [dp[0][0] - 30, dp[1][0] + 30]) stroke(k, [[x, dp[0][1] + 14], [x, gy]], 7, 7, far(P0.trim, d), 1);
    G(k, dp, far(Hs.mode === "day" ? "#6a3e2a" : darken("#6a3e2a", 0.4), d), { seed: s + 6, rim: "#2a1a10", rimA: 0.5 });
    k.fillStyle = "#d8b048"; k.beginPath(); k.arc(dp[1][0] - 12, (dp[0][1] + gy) / 2, 3, 0, 6.3); k.fill();
  });
  const wins = (k: Ctx) => {
    const lit = Hs.mode !== "day";
    [...frontWins(Hs), ...sideWins(Hs, true), ...sideWins(Hs, false)].forEach((wp, i) => {
      const q = clamp(p * 1.6 - 0.6 - i * 0.03); if (q <= 0) return; const [a0, , a2] = [wp[0], wp[1], wp[2]];
      if (!ghost) G(k, wp.map(([x, y]) => [x + (x < (a0[0] + a2[0]) / 2 ? -5 : 5), y + (y < (a0[1] + a2[1]) / 2 ? -5 : 5)] as P), far(P0.win, d), { seed: s + 20 + i, a: q });
      G(k, wp, far(P0.glass, d * 0.5), { seed: s + 40 + i, a: q, tex: lit ? tex(["#fff2c0", darken(P0.glass, 0.2)], 10, 1.57, 20, 3, 0.4) : undefined });
      const m0: P = [(wp[0][0] + wp[1][0]) / 2, (wp[0][1] + wp[1][1]) / 2], m1: P = [(wp[3][0] + wp[2][0]) / 2, (wp[3][1] + wp[2][1]) / 2], h0: P = [(wp[0][0] + wp[3][0]) / 2, (wp[0][1] + wp[3][1]) / 2], h1: P = [(wp[1][0] + wp[2][0]) / 2, (wp[1][1] + wp[2][1]) / 2];
      if (!ghost) { stroke(k, [m0, m1], 3, 3, far(P0.win, d), q); stroke(k, [h0, h1], 3, 3, far(P0.win, d), q); }
      if (lit && q >= 1) { const [cx2, cy2] = [(wp[0][0] + wp[2][0]) / 2, (wp[0][1] + wp[2][1]) / 2], gr = k.createRadialGradient(cx2, cy2, 4, cx2, cy2, 80); gr.addColorStop(0, rgba(P0.glass, 0.35)); gr.addColorStop(1, rgba(P0.glass, 0)); k.fillStyle = gr; k.fillRect(cx2 - 80, cy2 - 80, 160, 160); }
    });
    void w;
  };
  if (d > 0.3) { const bb: Box = [x0 - 60, peak - 140, bx + 70, gy + 40]; faded(g, bb, (m) => ramp(m, bb, [0, gy], [0, peak - 60], [[0, 1 - d * 0.4], [0.6, 0.85 - d * 0.5], [1, 0.1]]), (k) => { body(k); wins(k); }); }
  else { body(g.cur); wins(g.cur); }
};
// flames: tongues laid one over another, deep red outside, orange, then the cream-yellow heart
const flames = (c: Ctx, cx: number, base: number, w: number, h: number, seed: number, p: number) => {
  if (p <= 0) return; const r = rng(seed), n = Math.max(4, Math.round(w / 34));
  for (const [col, k] of [["#b8321a", 1], ["#e8702a", 0.75], ["#f6b440", 0.5], ["#fbe7a0", 0.25]] as [string, number][]) {
    for (let i = 0; i < n; i++) { const x = cx - w / 2 + (w * (i + 0.5)) / n + (r() - 0.5) * 12, hh = h * k * (0.55 + r() * 0.6) * clamp(p * 1.3 - i * 0.04), ww = (w / n) * (0.9 + k * 0.8), sw = (r() - 0.5) * hh * 0.35;
      if (hh <= 2) continue; G(c, smooth([[x - ww / 2, base], [x - ww * 0.42, base - hh * 0.35], [x - ww * 0.1 + sw * 0.4, base - hh * 0.7], [x + sw, base - hh], [x + ww * 0.15 + sw * 0.5, base - hh * 0.62], [x + ww * 0.45, base - hh * 0.3], [x + ww / 2, base]], 4), col, { seed: seed + i, a: 0.92, tex: tex([lighten(col, 0.3)], 6, -1.57, 18, 2.5, 0.4) }); }
  }
};
const smoke = (c: Ctx, x: number, y: number, s: number, seed: number, p: number, col = "#7a7480", a = 0.55) => {
  const r = rng(seed); for (let i = 0; i < 7; i++) { const q = clamp(p * 8 - i); if (q <= 0) break; const bx = x + i * s * 0.32 + (r() - 0.5) * s * 0.3, by = y - i * s * 0.42, rr = s * (0.35 + i * 0.07) * q;
    G(c, blob(bx, by, rr * 1.2, rr, 16, seed + i, 0.12), mix(col, "#cfc8c4", i / 9), { seed: seed + i, a: a * (1 - i * 0.07), mottle: { cols: [darken(col, 0.2), lighten(col, 0.25)], n: 18, r: rr * 0.25, a: 0.3 } }); }
};
const glow = (x: number, y: number, r: number, col: string, a: number): Op => [6, (g, p) => { const c = g.cur, gr = c.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgba(col, a * p)); gr.addColorStop(1, rgba(col, 0)); c.fillStyle = gr; c.fillRect(x - r, y - r, 2 * r, 2 * r); }];

// ================================================================ people
// Local frame: origin between the feet, y up is negative, 1 unit = s px. Proportions after the
// tradition: adults ~5.5 heads, children ~4 heads.
type Pose = "down" | "up" | "ear" | "front" | "point" | "hip" | "carry";
type Person = {
  x: number; y: number; s: number; kind: "man" | "woman" | "child"; top: string; low: string; hair: string; hs?: "short" | "bun" | "bob" | "long" | "crop";
  hat?: string; arms?: [Pose, Pose]; mouth?: "smile" | "flat" | "sad" | "o"; d?: number; seed: number; back?: boolean; stache?: boolean; tint?: [string, number]; skin?: string; hem?: string; apron?: string; age?: number;
};
const BODY = {
  man: { hc: -268, rx: 27, ry: 31, sh: -226, sw: 40, wy: -146, ww: 31, H: 300 },
  woman: { hc: -254, rx: 26, ry: 30, sh: -214, sw: 33, wy: -150, ww: 25, H: 286 },
  child: { hc: -168, rx: 27, ry: 30, sh: -130, sw: 26, wy: -86, ww: 23, H: 198 },
};
const armPts = (Pp: Person, side: number, pose: Pose): P[] => {
  const B = BODY[Pp.kind], u = B.wy - B.sh, S: P = [side * (B.sw - 7), B.sh + 8];
  const e: P = pose === "up" ? [side * (B.sw + 16), B.sh - 0.5 * u] : pose === "ear" ? [side * (B.sw + 12), B.sh + 0.42 * u] : pose === "front" ? [side * (B.sw + 4), B.sh + 0.72 * u] : pose === "point" ? [side * (B.sw + 0.55 * u), B.sh + 0.12 * u] : pose === "hip" ? [side * (B.sw + 12), B.sh + 0.58 * u] : pose === "carry" ? [side * (B.sw + 6), B.sh + 0.62 * u] : [side * (B.sw + 5), B.sh + 0.68 * u];
  const h: P = pose === "up" ? [side * (B.sw + 26), B.sh - 1.12 * u] : pose === "ear" ? [side * (B.rx + 3), B.hc + 8] : pose === "front" ? [side * 9, B.sh + 0.78 * u] : pose === "point" ? [side * (B.sw + 1.15 * u), B.sh + 0.02 * u] : pose === "hip" ? [side * (B.ww - 2), B.wy - 4] : pose === "carry" ? [side * 4, B.sh + 0.5 * u] : [side * (B.sw + 3), B.sh + 1.32 * u];
  return [S, e, h];
};
const personGeom = (Pp: Person) => {
  const B = BODY[Pp.kind], { hc, rx, ry, sh, sw, wy, ww } = B, pt = (x: number, y: number): P => [Pp.x + x * Pp.s, Pp.y + y * Pp.s], T = (pts: P[]) => pts.map(([x, y]) => pt(x, y));
  const torsoBot = Pp.kind === "child" ? wy + 22 : wy;
  const torso = T(smooth([[-sw + 8, sh - 5], [0, sh - 8], [sw - 8, sh - 5], [sw, sh + 10], [ww + 3, torsoBot], [-ww - 3, torsoBot], [-sw, sh + 10]], 5, true));
  const skirt = T(smooth([[-ww - 2, wy], [ww + 2, wy], [ww + 12, wy + 50], [ww + 24, -40], [0, -36], [-ww - 24, -40], [-ww - 12, wy + 50]], 5, true));
  const legL = T([[-ww + 1, torsoBot - 4], [-2, torsoBot - 4], [-4, -13], [-ww + 6, -13]]), legR = T([[2, torsoBot - 4], [ww - 1, torsoBot - 4], [ww - 6, -13], [4, -13]]);
  const shank = (x: number): P[] => T([[x - 4.5, -40], [x + 4.5, -40], [x + 4, -12], [x - 4, -12]]);
  const shoe = (x: number, sg: number): P[] => T(smooth([[x - 9, -15], [x + 9, -15], [x + 11 + sg * 6, -6], [x + 10 + sg * 9, 0], [x - 11 + sg * 3, 1], [x - 12, -6]], 3, true));
  const head = T(blob(0, hc, rx, ry, 22, Pp.seed, 0.015));
  const hair = (() => {
    const out: P[] = [], hsN = Pp.hs ?? (Pp.kind === "man" ? "short" : Pp.kind === "woman" ? "bun" : "bob");
    const a0 = hsN === "bob" ? 0.78 : hsN === "long" ? 0.62 : hsN === "bun" ? 0.9 : hsN === "crop" ? 1.0 : 0.96, k = hsN === "short" || hsN === "crop" ? 1.07 : 1.1;
    for (let i = 0; i <= 16; i++) { const th = Math.PI * (a0 + ((2 - 2 * a0 + 1) * i) / 16); out.push([Math.cos(th) * rx * k, hc + Math.sin(th) * ry * k + (hsN === "long" && Math.sin(th) > 0 ? ry * 0.9 * Math.sin(th) : 0)]); }
    if (Pp.back) return T([...out, [rx * 0.9, hc + ry * 0.5], [-rx * 0.9, hc + ry * 0.5]]);
    const fy = hc - ry * (hsN === "short" || hsN === "crop" ? 0.5 : 0.42);
    const fr: P[] = []; for (let i = 0; i <= 6; i++) { const x = rx * 0.95 - (i / 6) * rx * 1.9; fr.push([x, fy + (i % 2 ? 5 : -2) + (hsN === "bun" ? -Math.abs(x) * 0.0 : 0)]); }
    if (hsN === "bob" || hsN === "long") { out.push([rx * 0.98, hc + ry * 0.35]); fr.unshift([rx * 0.9, hc - ry * 0.05]); fr.push([-rx * 0.9, hc - ry * 0.05], [-rx * 0.98, hc + ry * 0.35]); }
    return T([...out, ...fr]);
  })();
  const bun = Pp.kind === "woman" && (Pp.hs ?? "bun") === "bun" ? T(blob(rx * 0.15, hc - ry * 1.08, rx * 0.42, ry * 0.32, 12, Pp.seed)) : null;
  const arms = ([-1, 1] as const).map((sd, i) => T(armPts(Pp, sd, (Pp.arms ?? ["down", "down"])[i])));
  return { B, pt, T, torso, skirt, legL, legR, shank, shoe, head, hair, bun, arms, torsoBot };
};
const personLines = (Pp: Person): Line[] => {
  const g = personGeom(Pp), s = Pp.seed, a = (Pp.d ?? 0) > 0.6 ? 0.45 : 0.6, L: Line[] = [];
  L.push(ln(g.head, s, a, 1, true), ln(g.hair, s + 1, a * 0.7, 0.9, true), ln(g.torso, s + 2, a, 1, true));
  if (Pp.kind === "woman") L.push(ln(g.skirt, s + 3, a, 1, true)); else L.push(ln(g.legL, s + 3, a, 1, true), ln(g.legR, s + 4, a, 1, true));
  g.arms.forEach((A, i) => L.push(...lineLimb(13 * Pp.s, 11 * Pp.s, A, s + 6 + i * 3, a * 0.8)));
  return L;
};
const paintPerson = (g: Gfx, Pp: Person, p: number) => {
  const c = g.cur, gm = personGeom(Pp), B = gm.B, d = Pp.d ?? 0, s = Pp.seed, tn = (col: string) => far(Pp.tint ? mix(col, Pp.tint[0], Pp.tint[1]) : col, d), al = 1 - 0.35 * d;
  const ph = (i: number, n: number) => clamp(p * n - i), n = 6, sk = Pp.skin ?? "#f1c39c", pt = gm.pt, sc = Pp.s, hemC = Pp.hem ?? "#c9321f";
  const Gp = (pts: P[], col: string, o: Partial<Gouache> = {}) => G(c, pts, tn(col), { seed: s, a: al, ...o, rim: o.rim ? tn(o.rim) : undefined });
  // 0: shadow, legs or skirt, shoes
  if (ph(0, n) > 0) { const q = ph(0, n); c.globalAlpha = 0.22 * q * al; c.fillStyle = tn("#3a4458"); c.beginPath(); c.ellipse(Pp.x + 26 * sc, Pp.y + 2, 60 * sc, 9 * sc, 0.04, 0, 6.3); c.fill(); c.globalAlpha = 1;
    reveal(c, [Pp.x - 70 * sc, Pp.y + B.wy * sc - 10, Pp.x + 70 * sc, Pp.y + 10], Math.PI / 2, q, s + 1, () => {
      if (Pp.kind === "woman") {
        for (const x of [-10, 10]) Gp(gm.shank(x), darken(Pp.low, 0.45), {});
        Gp(gm.skirt, Pp.low, { tex: { cols: [lighten(Pp.low, 0.2), darken(Pp.low, 0.25)], n: 60, len: 30, w: 3.5, ang: 1.57, jit: 0.3, a: 0.35 }, rim: darken(Pp.low, 0.45), rimA: 0.5 });
        c.save(); trace(c, gm.skirt); c.clip(); c.globalAlpha = 0.4 * al; c.fillStyle = tn(darken(Pp.low, 0.3)); c.fillRect(Pp.x + 8 * sc, Pp.y + B.wy * sc - 10, 60 * sc, -B.wy * sc + 10); c.restore(); c.globalAlpha = 1;
        // the embroidered hem: a pale band with folk crosses
        const hb = gm.T([[-B.ww - 22, -56], [B.ww + 22, -56], [B.ww + 24, -40], [0, -36], [-B.ww - 24, -40]]); Gp(hb, "#efe7d4", { rim: "#9a8a68", rimA: 0.4 });
        for (let i = 0; i < 11; i++) { const [x, y] = pt(-B.ww - 18 + i * ((2 * B.ww + 36) / 10), -47); c.fillStyle = tn(i % 2 ? "#2f6a3a" : hemC); for (const [dx, dy] of [[0, -2], [0, 2], [-2, 0], [2, 0], [0, 0]] as P[]) { c.beginPath(); c.arc(x + dx * sc, y + dy * sc, 1.1 * sc, 0, 6.3); c.fill(); } }
        if (Pp.apron) { const ap = gm.T(smooth([[-B.ww + 2, B.wy], [B.ww - 2, B.wy], [B.ww + 8, -70], [-B.ww - 8, -70]], 4, true)); Gp(ap, Pp.apron, { tex: { cols: [darken(Pp.apron, 0.1)], n: 14, len: 20, w: 2, ang: 1.57, a: 0.3 }, rim: darken(Pp.apron, 0.3), rimA: 0.4 }); }
      } else {
        Gp(gm.legL, Pp.low, { tex: { cols: [lighten(Pp.low, 0.2), darken(Pp.low, 0.3)], n: 30, len: 24, w: 3, ang: 1.57, a: 0.35 }, rim: darken(Pp.low, 0.45), rimA: 0.5 });
        Gp(gm.legR, darken(Pp.low, 0.15), { tex: { cols: [darken(Pp.low, 0.35)], n: 30, len: 24, w: 3, ang: 1.57, a: 0.35 }, rim: darken(Pp.low, 0.5), rimA: 0.5 });
      }
      for (const [x, sg] of [[-12, -1], [12, 1]] as P[]) Gp(gm.shoe(x, sg), "#3a2a20", { rim: "#1a100a", rimA: 0.6 });
    }); }
  // 1: the coat or shirt, the embroidered placket, the shadow side
  if (ph(1, n) > 0) reveal(c, [Pp.x - 60 * sc, Pp.y + (B.sh - 14) * sc, Pp.x + 60 * sc, Pp.y + gm.torsoBot * sc + 6], Math.PI / 2, ph(1, n), s + 2, () => {
    Gp(gm.torso, Pp.top, { tex: { cols: [lighten(Pp.top, 0.22), darken(Pp.top, 0.25)], n: 70, len: 24, w: 3.5, ang: 1.7, jit: 0.4, a: 0.35 }, rim: darken(Pp.top, 0.5), rimA: 0.55, rimW: 2 });
    c.save(); trace(c, gm.torso); c.clip(); c.globalAlpha = 0.45 * al; c.fillStyle = tn(darken(Pp.top, 0.35)); trace(c, gm.T([[B.sw * 0.35, B.sh - 10], [B.sw + 6, B.sh], [B.ww + 6, gm.torsoBot + 4], [B.ww * 0.2, gm.torsoBot + 4]])); c.fill(); c.restore(); c.globalAlpha = 1;
    if (!Pp.back) { const pl = gm.T([[-4, B.sh - 6], [4, B.sh - 6], [4, B.sh + 34], [-4, B.sh + 34]]); Gp(pl, "#efe7d4", { rim: "#9a8a68", rimA: 0.3 }); for (let i = 0; i < 4; i++) { const [x, y] = pt(0, B.sh + i * 9); c.fillStyle = tn(hemC); c.beginPath(); c.arc(x, y, 1.4 * sc, 0, 6.3); c.fill(); } }
    if (Pp.kind !== "woman") { const belt = gm.T([[-B.ww - 3, gm.torsoBot - 12], [B.ww + 3, gm.torsoBot - 12], [B.ww + 3, gm.torsoBot - 4], [-B.ww - 3, gm.torsoBot - 4]]); Gp(belt, Pp.kind === "child" ? "#d9a631" : "#4a3626", { rim: "#2a1a10", rimA: 0.4 }); }
  });
  // 2: the arms and hands
  if (ph(2, n) > 0) { const q = ph(2, n); gm.arms.forEach((A, i) => { const qq = clamp(q * 2 - i * 0.6); if (qq <= 0) return; limb(c, A, 14 * sc, 11 * sc, tn(i ? darken(Pp.top, 0.12) : Pp.top), s + 5 + i, d, qq, 0.3, 0.5);
    if (qq >= 1 && !Pp.back) { const [hx, hy] = A[2]; Gp(blob(hx, hy, 6.5 * sc, 7 * sc, 10, s + i, 0.05), sk, { rim: "#a0603e", rimA: 0.5 }); } }); }
  // 3: the head, ears, hair
  if (ph(3, n) > 0) reveal(c, [Pp.x - 40 * sc, Pp.y + (B.hc - B.ry * 1.5) * sc, Pp.x + 40 * sc, Pp.y + (B.hc + B.ry * 1.6) * sc], Math.PI / 2, ph(3, n), s + 3, () => {
    Gp(gm.T([[-6, B.hc + B.ry * 0.8], [6, B.hc + B.ry * 0.8], [7, B.sh], [-7, B.sh]]), darken(sk, 0.12));
    if (gm.bun) Gp(gm.bun, Pp.hair, { tex: { cols: [lighten(Pp.hair, 0.3), darken(Pp.hair, 0.3)], n: 20, len: 10, w: 2, ang: 0.5, jit: 1, a: 0.5 }, rim: darken(Pp.hair, 0.4), rimA: 0.5 });
    Gp(gm.head, sk, { tex: { cols: [lighten(sk, 0.2), darken(sk, 0.12)], n: 24, len: 10, w: 3, ang: 1.2, a: 0.3 }, rim: "#b0704a", rimA: 0.45, rimW: 1.4 });
    c.save(); trace(c, gm.head); c.clip(); c.globalAlpha = 0.4 * al; c.fillStyle = tn(darken(sk, 0.2)); const [ex, ey] = pt(B.rx * 0.75, B.hc + 4); c.beginPath(); c.ellipse(ex, ey, B.rx * 0.5 * sc, B.ry * 0.95 * sc, 0.2, 0, 6.3); c.fill(); c.restore(); c.globalAlpha = 1;
    for (const sd of [-1, 1]) Gp(gm.T(blob(sd * B.rx * 1.0, B.hc + 3, 4.5, 7, 8, s + sd, 0.05)), sd < 0 ? sk : darken(sk, 0.1), { rim: "#a0603e", rimA: 0.5 });
    Gp(gm.hair, Pp.hair, { tex: { cols: [lighten(Pp.hair, 0.3), darken(Pp.hair, 0.3), Pp.hair], n: 50, len: 12, w: 2, ang: 1.5, jit: 0.9, a: 0.5 }, rim: darken(Pp.hair, 0.45), rimA: 0.5 });
    c.save(); trace(c, gm.hair); c.clip(); c.globalAlpha = 0.45 * al; c.fillStyle = tn(lighten(Pp.hair, 0.45)); const [lx, ly] = pt(-B.rx * 0.35, B.hc - B.ry * 0.9); c.beginPath(); c.ellipse(lx, ly, 9 * sc, 4 * sc, -0.3, 0, 6.3); c.fill(); c.restore(); c.globalAlpha = 1;
    if (Pp.hat) { const brim = gm.T(blob(0, B.hc - B.ry * 0.62, B.rx * 1.55, B.ry * 0.2, 16, s, 0.02)), crown = gm.T(smooth([[-B.rx * 0.85, B.hc - B.ry * 0.62], [-B.rx * 0.8, B.hc - B.ry * 1.3], [0, B.hc - B.ry * 1.18], [B.rx * 0.8, B.hc - B.ry * 1.3], [B.rx * 0.85, B.hc - B.ry * 0.62]], 4));
      Gp(crown, Pp.hat, { tex: { cols: [lighten(Pp.hat, 0.2)], n: 14, len: 12, w: 2, ang: 0, a: 0.35 }, rim: darken(Pp.hat, 0.5), rimA: 0.6 }); Gp(brim, darken(Pp.hat, 0.1), { rim: darken(Pp.hat, 0.5), rimA: 0.6 }); Gp(gm.T(rect(-B.rx * 0.82, B.hc - B.ry * 0.85, B.rx * 0.82, B.hc - B.ry * 0.68)), "#2a2018", {}); }
  });
  if (Pp.back) return;
  // 4: the cheeks, 5: eyes, nose, mouth, last
  if (ph(4, n) > 0) { const q = ph(4, n); for (const sd of [-1, 1]) { const [x, y] = pt(sd * B.rx * 0.52, B.hc + B.ry * 0.32), rr = B.rx * 0.3 * sc, gr = c.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, rgba(tn("#e8584a"), 0.6 * q * al)); gr.addColorStop(0.6, rgba(tn("#ec7a62"), 0.3 * q * al)); gr.addColorStop(1, rgba("#f2a080", 0)); c.fillStyle = gr; c.fillRect(x - rr, y - rr, 2 * rr, 2 * rr); }
    const [nx, ny] = pt(1, B.hc + B.ry * 0.18); c.globalAlpha = q * al; c.fillStyle = tn("#e0987a"); c.beginPath(); c.ellipse(nx, ny, 3.6 * sc, 3 * sc, 0, 0, 6.3); c.fill(); c.globalAlpha = 1; }
  if (ph(5, n) > 0) { const q = clamp(ph(5, n) * 2) * al, sc2 = sc;
    for (const sd of [-1, 1]) { const [x, y] = pt(sd * B.rx * 0.36, B.hc - B.ry * 0.02); c.globalAlpha = q; c.fillStyle = "#2a1a10"; c.beginPath(); c.ellipse(x, y, 2.5 * sc2, 3 * sc2, 0, 0, 6.3); c.fill(); c.fillStyle = "#fff6e6"; c.beginPath(); c.arc(x - 0.8 * sc2, y - 1.1 * sc2, 0.85 * sc2, 0, 6.3); c.fill();
      const [b0, b1] = [pt(sd * B.rx * 0.36 - 5, B.hc - B.ry * 0.28 + (Pp.mouth === "sad" ? (sd < 0 ? 2 : 2) : 0)), pt(sd * B.rx * 0.36 + 5, B.hc - B.ry * 0.28 + (Pp.mouth === "sad" ? -2 * sd * -1 : 0))]; stroke(c, [b0, [(b0[0] + b1[0]) / 2, (b0[1] + b1[1]) / 2 - 1.5 * sc2], b1], 1.4 * sc2, 1 * sc2, darken(Pp.hair, 0.2), 0.7 * q); }
    if (Pp.stache) Gp(gm.T(smooth([[-11, B.hc + B.ry * 0.36], [0, B.hc + B.ry * 0.28], [11, B.hc + B.ry * 0.36], [8, B.hc + B.ry * 0.46], [0, B.hc + B.ry * 0.4], [-8, B.hc + B.ry * 0.46]], 3, true)), Pp.hair, { a: q });
    const [mx, my] = pt(0, B.hc + B.ry * 0.55), mw = 6 * sc2, mo = Pp.mouth ?? "smile";
    c.globalAlpha = 0.85 * q; c.strokeStyle = "#8a3a2a"; c.lineWidth = 1.6 * sc2; c.lineCap = "round"; c.beginPath();
    if (mo === "o") { c.fillStyle = "#6a2a20"; c.ellipse(mx, my, 2.6 * sc2, 3.4 * sc2, 0, 0, 6.3); c.fill(); }
    else { c.moveTo(mx - mw, my); c.quadraticCurveTo(mx, my + (mo === "smile" ? 4.5 : mo === "sad" ? -4 : 0.5) * sc2, mx + mw, my); c.stroke(); }
    c.globalAlpha = 1; }
};

// ================================================================ props
const ladderLines = (x0: number, y0: number, x1: number, y1: number, seed: number, a = 0.5): Line[] => { const L: Line[] = [ln([[x0, y0], [x1, y1]], seed, a), ln([[x0 + 46, y0], [x1 + 46, y1]], seed + 1, a)]; for (let i = 1; i < 10; i++) { const t = i / 10; L.push({ pts: [[x0 + (x1 - x0) * t, y0 + (y1 - y0) * t], [x0 + 46 + (x1 - x0) * t, y0 + (y1 - y0) * t]], seed: seed + 2 + i, a: a * 0.8, w: 0.9, retrace: false }); } return L; };
const barrel = (c: Ctx, x: number, y: number, s: number, seed: number, p: number, nt = 0) => { const body = smooth([[x - 40 * s, y], [x - 46 * s, y - 50 * s], [x - 40 * s, y - 100 * s], [x + 40 * s, y - 100 * s], [x + 46 * s, y - 50 * s], [x + 40 * s, y]], 5, true);
  reveal(c, bbox(body) as Box, -1.57, p, seed, () => { G(c, body, mix("#8a5a32", "#3a3040", nt), { seed, tex: tex(["#5a3a1e", "#b07a48"], 30, 1.57, 40, 3, 0.4), rim: "#2a1a0a", rimA: 0.6 }); for (const yy of [-18, -82]) stroke(c, [[x - 44 * s, y + yy * s], [x + 44 * s, y + yy * s]], 5 * s, 5 * s, mix("#3a3a3a", "#1a1a22", nt), 0.9); G(c, blob(x, y - 100 * s, 40 * s, 9 * s, 14, seed), mix("#cfd8e4", "#7a86a4", nt), { seed, rim: "#5a6a7a", rimA: 0.5 }); }); };
const phoneL = (x: number, y: number): Line[] => [ln(rect(x, y, x + 80, y + 150), 4100, 0.6, 1, true), ln(rect(x + 18, y + 30, x + 62, y + 70), 4101, 0.5, 1, true)];
const paintPhone = (c: Ctx, x: number, y: number, p: number) => reveal(c, [x - 30, y - 20, x + 110, y + 170], 1.57, p, 4102, () => {
  G(c, rect(x, y, x + 80, y + 150), "#6a3e22", { seed: 4103, tex: tex(["#8a5a32", "#3a2210"], 30, 1.57, 30, 3, 0.4), rim: "#2a1608", rimA: 0.6 });
  G(c, blob(x + 40, y + 48, 18, 18, 14, 1), "#1e1a18", { seed: 4104 }); for (const sx of [10, 70]) G(c, blob(x + sx, y + 24, 7, 7, 10, 2), "#d8b048", { seed: 4105, rim: "#7a5a18", rimA: 0.6 });
  G(c, rect(x + 30, y + 90, x + 50, y + 120), "#1e1a18", { seed: 4106 }); stroke(c, [[x + 84, y + 60], [x + 100, y + 70], [x + 104, y + 82]], 4, 4, "#3a2a1a", 1);
});
const treeXmas = (c: Ctx, x: number, base: number, h: number, seed: number, p: number) => {
  paintFir(c, { x, base, h, d: 0, seed }, clamp(p * 1.5));
  if (p < 0.6) return; const q = clamp((p - 0.6) / 0.4), r = rng(seed + 3);
  for (let i = 0; i < 28; i++) { if (i / 28 > q) break; const t = 0.15 + r() * 0.8, y = base - h + h * 0.9 * t, xx = x + (r() - 0.5) * h * 0.55 * t; const col = ["#c9321f", "#d9a631", "#3a6ab0", "#f2efe0"][i % 4]; G(c, blob(xx, y, 7, 7, 10, i, 0.02), col, { seed: seed + i, rim: darken(col, 0.4), rimA: 0.6 }); c.fillStyle = "#fffbe8"; c.globalAlpha = 0.8; c.beginPath(); c.arc(xx - 2, y - 2, 1.8, 0, 6.3); c.fill(); c.globalAlpha = 1; }
  const star = Array.from({ length: 10 }, (_, i) => { const th = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? 9 : 22; return [x + Math.cos(th) * rr, base - h - 6 + Math.sin(th) * rr] as P; }); G(c, star, "#f2c13a", { seed: seed + 9, a: q, rim: "#9a6e1a", rimA: 0.6 });
};
const gift = (c: Ctx, x: number, y: number, w: number, h: number, col: string, rib: string, seed: number, p: number) => { if (p <= 0) return; G(c, rect(x, y - h, x + w, y), col, { seed, a: clamp(p * 2), tex: tex([darken(col, 0.2)], 10, 0, 20, 3, 0.3), rim: darken(col, 0.45), rimA: 0.5 }); stroke(c, [[x + w / 2, y - h], [x + w / 2, y]], 7, 7, rib, clamp(p * 2 - 1)); stroke(c, [[x, y - h / 2], [x + w, y - h / 2]], 7, 7, rib, clamp(p * 2 - 1)); };
// an interior: wallpaper with a small folk sprig, a skirting board, floorboards
const room = (wall: string, floor: string, seed: number, wy = 1500, nt = 0): Op => [14, (g, p) => reveal(g.cur, [0, 0, W, H], 0.4, p, seed, () => {
  const c = g.cur; G(c, rect(-10, -10, W + 10, wy), wall, { seed, tex: tex([darken(wall, 0.12), lighten(wall, 0.15)], 140, 1.57, 80, 6, 0.25) });
  const r = rng(seed + 1); for (let y = 60; y < wy - 40; y += 110) for (let x = (y / 110) % 2 ? 60 : 115; x < W; x += 110) { c.globalAlpha = 0.45; c.fillStyle = mix("#b0503a", "#2a2a40", nt); c.beginPath(); c.arc(x, y, 4, 0, 6.3); c.fill(); c.fillStyle = mix("#5a7a3a", "#2a3040", nt); for (const sg of [-1, 1]) { c.beginPath(); c.ellipse(x + sg * 9, y + 5, 6, 3, sg * 0.5, 0, 6.3); c.fill(); } void r; }
  c.globalAlpha = 1; G(c, rect(-10, wy - 40, W + 10, wy), darken(wall, 0.4), { seed: seed + 2 });
  G(c, rect(-10, wy, W + 10, H + 10), floor, { seed: seed + 3, tex: tex([darken(floor, 0.25), lighten(floor, 0.2)], 120, 0.05, 90, 4, 0.35) });
  for (let y = wy + 30; y < H; y += 46 + (y - wy) * 0.12) { c.globalAlpha = 0.45; c.strokeStyle = darken(floor, 0.4); c.lineWidth = 2; c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } c.globalAlpha = 1;
})];
const windowNight = (x: number, y: number, w: number, h: number, seed: number, frame = "#efe7d4"): Op => [10, (g, p) => reveal(g.cur, [x - 20, y - 20, x + w + 20, y + h + 20], 1.57, p, seed, () => {
  const c = g.cur; G(c, rect(x - 16, y - 16, x + w + 16, y + h + 16), frame, { seed, rim: darken(frame, 0.4), rimA: 0.5 });
  const gr = c.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, "#1f2a44"); gr.addColorStop(1, "#4a5a7a"); c.fillStyle = gr; c.fillRect(x, y, w, h);
  const r = rng(seed); c.fillStyle = "#e8ecf4"; for (let i = 0; i < 40; i++) { c.globalAlpha = 0.7; c.beginPath(); c.arc(x + r() * w, y + r() * h, 1.5 + r() * 2, 0, 6.3); c.fill(); } c.globalAlpha = 1;
  G(c, [[x, y + h], [x, y + h * 0.82], [x + w * 0.4, y + h * 0.78], [x + w, y + h * 0.86], [x + w, y + h]], "#c9d2e4", { seed: seed + 1 });
  stroke(c, [[x + w / 2, y], [x + w / 2, y + h]], 8, 8, frame, 1); stroke(c, [[x, y + h / 2], [x + w, y + h / 2]], 8, 8, frame, 1);
})];
const winL = (x: number, y: number, w: number, h: number, seed: number): Line[] => [ln(rect(x - 16, y - 16, x + w + 16, y + h + 16), seed, 0.55, 1, true), ln(rect(x, y, x + w, y + h), seed + 1, 0.45, 0.9, true)];
const portrait = (c: Ctx, x: number, y: number, w: number, h: number, hair: string, hs: Person["hs"], seed: number, p: number, sepia = false) => {
  if (p <= 0) return; G(c, rect(x, y, x + w, y + h), sepia ? "#d9c8a4" : "#efe8d8", { seed, a: clamp(p * 3), rim: "#6a5a40", rimA: 0.6 });
  if (p < 0.3) return; const sc = w / 80; c.save(); trace(c, rect(x + 4, y + 4, x + w - 4, y + h - 4)); c.clip(); paintPerson({ cur: c } as unknown as Gfx, { x: x + w / 2, y: y + h * 0.42 + 168 * sc, s: sc, kind: "child", top: sepia ? "#8a7458" : "#6a7a9c", low: "#4a5878", hair: sepia ? "#5a4630" : hair, hs, mouth: "flat", seed, skin: sepia ? "#d8b890" : undefined, tint: sepia ? ["#9a8060", 0.35] : undefined }, clamp((p - 0.3) / 0.7)); c.restore();
};

// ================================================================ the plates
const HOUSE: House = { x0: 150, x1: 520, gy: 1420, ey: 1050, peak: 860, bx: 900, lift: 46, mode: "day", d: 0, seed: 7000 };
const H_ = (o: Partial<House>): House => ({ ...HOUSE, ...o });
const scaleHouse = (Hs: House, k: number, ox: number, oy: number): House => ({ ...Hs, x0: ox + (Hs.x0 - 525) * k, x1: ox + (Hs.x1 - 525) * k, bx: ox + (Hs.bx - 525) * k, gy: oy + (Hs.gy - 1420) * k, ey: oy + (Hs.ey - 1420) * k, peak: oy + (Hs.peak - 1420) * k, lift: Hs.lift * k });
const kids = (y: number, s: number, x0: number, dx: number, o: Partial<Person> = {}): Person[] => [
  { x: x0, y, s: s * 1.22, kind: "child", top: "#5a6a8a", low: "#3e4a62", hair: "#3a2a1e", hs: "crop", seed: 300, ...o },          // Maurice, 14
  { x: x0 + dx, y, s: s * 1.14, kind: "child", top: "#b8423a", low: "#5a3a4a", hair: "#4a3020", hs: "long", seed: 310, ...o },     // Martha, 12
  { x: x0 + dx * 2, y, s: s * 1.04, kind: "child", top: "#3f6a4a", low: "#4a5878", hair: "#2e2018", hs: "short", seed: 320, ...o }, // Louis, 9
  { x: x0 + dx * 3, y, s: s * 0.98, kind: "child", top: "#d9a631", low: "#6a4a5a", hair: "#5a3a22", hs: "bob", seed: 330, ...o },   // Jennie, 8
  { x: x0 + dx * 4, y, s: s * 0.86, kind: "child", top: "#c9604a", low: "#4a5a6a", hair: "#6a4428", hs: "bob", seed: 340, ...o },   // Betty, 5
];
const GEORGE = (o: Partial<Person>): Person => ({ x: 0, y: 0, s: 1, kind: "man", top: "#4a5a74", low: "#3a3a44", hair: "#2a2220", stache: true, seed: 100, mouth: "smile", ...o });
const JENNIE = (o: Partial<Person>): Person => ({ x: 0, y: 0, s: 1, kind: "woman", top: "#8a3a3a", low: "#5a3a4a", hair: "#3a2a20", apron: "#efe7d4", seed: 200, mouth: "smile", ...o });
const pOp = (P_: Person, dur = 18): Op => [dur, (g, p) => paintPerson(g, P_, p)];
const hOp = (Hs: House, dur = 22): Op => [dur, (g, p) => paintHouse(g, Hs, p)];
const fOp = (F: Fir, dur = 8): Op => [dur, (g, p) => paintFir(g.cur, F, p)];
const NIGHT_SKY = (y1: number, seed: number) => sky("#1c2236", "#3e4866", y1, seed);
const farLines = (y: number): Line[] => [...ridgeLines(y - 40, 70, 11), ...ridgeLines(y, 40, 12), ...[60, 140, 240, 820, 900, 1000].flatMap((x, i) => pineLines(x, y + 4 - (i % 2) * 8, 60 + (i % 3) * 16, 20 + i * 3))];
const flicker = (x: number, y: number, r: number, col = "#f08a3a"): Live => (ctx, f, env) => { const k = env.scale, a = 0.18 + 0.1 * Math.sin(f * 0.53) + 0.07 * Math.sin(f * 1.31 + 1), gr = ctx.createRadialGradient(x * k, y * k, 0, x * k, y * k, r * k); gr.addColorStop(0, rgba(col, a)); gr.addColorStop(1, rgba(col, 0)); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = gr; ctx.fillRect((x - r) * k, (y - r) * k, 2 * r * k, 2 * r * k); ctx.restore(); };

const SCENES: Scene[] = [];
// 0 · the house in flames on Christmas night
{ const Hs = H_({ mode: "fire" }), firs: Fir[] = [{ x: 960, base: 1470, h: 520, d: 0.1, seed: 50, night: 1 }, { x: 70, base: 1500, h: 600, d: 0.05, seed: 51, night: 1 }];
  SCENES.push({ dark: true, text: "Imagine waking up on Christmas morning\nto discover your house engulfed in flames,\nfive of your children missing, and\nno trace of their bodies.",
    lines: [...farLines(1150), ...houseLines(Hs), ...firs.flatMap(firLines)],
    ops: [NIGHT_SKY(1200, 1), stars(60, 700, 2), ridgeWash(1110, 70, 11, "#2e3650", 0.7), snowField(1150, 0.85, 3), glow(525, 1150, 700, "#f08a3a", 0.5), hOp(Hs),
      [16, (g, p) => { const c = g.cur; flames(c, 300, 1150, 260, 260, 60, clamp(p * 2)); flames(c, 700, 1060, 300, 300, 61, clamp(p * 2 - 0.5)); flames(c, 360, 900, 220, 220, 62, clamp(p * 2 - 0.9)); }],
      [12, (g, p) => smoke(g.cur, 420, 760, 220, 70, p, "#4a4250", 0.6)], ...firs.map((F) => fOp(F)), weeds(0, W, 1700, [40, 120], 900, 80, 0.85)],
    live: flicker(525, 1050, 650) }); }
// 1 · the Sodder family, a winter's day
{ const Hs = scaleHouse(H_({ mode: "day", d: 0.45 }), 0.62, 560, 1240), k = kids(1720, 1.35, 120, 120);
  SCENES.push({ text: "That's exactly what happened\nto the Sodder family.", glow: [[540, 900, 700, "#fbf3d6"]],
    lines: [...farLines(1150), ...houseLines(Hs), ...personLines(GEORGE({ x: 760, y: 1760, s: 1.55 })), ...personLines(JENNIE({ x: 950, y: 1760, s: 1.5 })), ...k.flatMap(personLines)],
    ops: [sky("#c9d4dc", "#f2ecdc", 1200, 4), ridgeWash(1110, 70, 11, "#9aa4b0", 0.45), ridgeWash(1150, 40, 12, "#b8beb8", 0.4), snowField(1200, 0, 5), hOp(Hs), fOp({ x: 980, base: 1290, h: 300, d: 0.35, seed: 52 }), fOp({ x: 90, base: 1300, h: 340, d: 0.3, seed: 53 }),
      weeds(0, W, 1390, [16, 50], 500, 81, 0, 0.3), pOp(GEORGE({ x: 760, y: 1760, s: 1.55 })), pOp(JENNIE({ x: 950, y: 1760, s: 1.5 })), ...k.map((P_) => pOp(P_, 12)), weeds(0, W, 1830, [30, 90], 500, 82)] }); }
// 2 · Christmas Eve, 1945
{ const Gg = GEORGE({ x: 300, y: 1760, s: 1.65, arms: ["down", "hip"] }), Jj = JENNIE({ x: 520, y: 1760, s: 1.6, arms: ["hip", "down"] }), b = kids(1790, 1.3, 680, 0)[4], l = { ...kids(1790, 1.3, 140, 0)[2], x: 120 };
  SCENES.push({ text: "On Christmas Eve, 1945, in Fayetteville,\nWest Virginia, George and Jennie Sodder\nwent to bed after celebrating with\ntheir children.", glow: [[800, 1100, 500, "#f7d890"]],
    lines: [...winL(160, 620, 280, 380, 4200), ...personLines(Gg), ...personLines(Jj), ...personLines(b), ...personLines(l), ln([[830, 1520], [830, 900]], 4210, 0.5)],
    ops: [room("#d9c49a", "#8a6a48", 4201), windowNight(160, 620, 280, 380, 4202), glow(820, 1200, 520, "#f7c860", 0.35), [26, (g, p) => treeXmas(g.cur, 830, 1540, 620, 4220, p)],
      [10, (g, p) => { gift(g.cur, 700, 1580, 90, 70, "#c9321f", "#f2e0a0", 4230, p); gift(g.cur, 800, 1590, 110, 80, "#3a6ab0", "#d9a631", 4231, clamp(p * 1.4 - 0.2)); gift(g.cur, 930, 1575, 80, 60, "#2f6a3a", "#c9321f", 4232, clamp(p * 1.4 - 0.4)); }],
      pOp(l, 12), pOp(Gg), pOp(Jj), pOp(b, 12)] }); }
// 3 · the telephone in the night
{ const Jn = JENNIE({ x: 470, y: 1780, s: 1.9, top: "#d8d2e6", low: "#c9c2da", hs: "long", apron: undefined, hem: "#5a6ab0", arms: ["ear", "down"], mouth: "o", tint: ["#3a4466", 0.25] });
  SCENES.push({ dark: true, text: "During the night, Jennie received a\nmysterious phone call from a woman\nshe didn't recognize.", glow: [[300, 1000, 400, "#9fb4d8"]],
    lines: [...phoneL(220, 940), ...winL(700, 700, 260, 360, 4300), ...personLines(Jn), ln([[180, 640], [180, 600]], 4305, 0.4)],
    ops: [room("#5a6488", "#3a3448", 4301, 1500, 1), windowNight(700, 700, 260, 360, 4302, "#8a92b0"), glow(830, 880, 400, "#a8c0e8", 0.25),
      [10, (g, p) => paintPhone(g.cur, 220, 940, p)], [8, (g, p) => { const c = g.cur; G(c, blob(560, 560, 56, 56, 20, 5, 0.01), "#e8e0c8", { seed: 4310, a: p, rim: "#4a3a2a", rimA: 0.6 }); if (p > 0.5) { stroke(c, [[560, 560], [560, 522]], 4, 3, "#2a1a10", 1); stroke(c, [[560, 560], [588, 572]], 4, 3, "#2a1a10", 1); } }],
      pOp(Jn, 20), [6, (g, p) => { const c = g.cur; const h = personGeom(Jn).arms[0][2]; stroke(c, [[304, 1036], [300, 1200], [h[0] - 20, h[1] + 60], [h[0], h[1]]], 3, 3, "#2a1a10", 0.9, p); G(c, blob(h[0] + 2, h[1] - 6, 12, 16, 10, 3), "#1e1a18", { seed: 4320, a: p }); }]],
    live: (ctx, f, env) => { if (Math.floor(f / 8) % 6 < 2) { const k = env.scale; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.strokeStyle = rgba("#f6e6b0", 0.7); ctx.lineWidth = 3 * k; for (const sg of [-1, 1]) for (let i = 1; i <= 2; i++) { ctx.beginPath(); ctx.arc(260 * k, 990 * k, (60 + i * 18) * k, sg > 0 ? -0.6 : Math.PI - 0.6 + 1.2 - 1.2, sg > 0 ? 0.2 : Math.PI + 0.6); ctx.stroke(); } ctx.restore(); } } }); }
// 4 · something strikes the roof
{ const Hs = H_({ mode: "night" });
  SCENES.push({ dark: true, text: "Shortly afterward, she reportedly\nheard something strike the roof.",
    lines: [...farLines(1150), ...houseLines(Hs), { pts: [[1060, 420], [980, 520], [880, 660], [800, 780]], seed: 4401, a: 0.55, w: 1, retrace: false }],
    ops: [NIGHT_SKY(1200, 6), moon(860, 500, 46), stars(70, 800, 7), ridgeWash(1110, 70, 11, "#2e3650", 0.7), snowField(1150, 1, 8), hOp(Hs), fOp({ x: 980, base: 1480, h: 560, d: 0.05, seed: 54, night: 1 }),
      [10, (g, p) => { const c = g.cur, r = rng(4402); for (let i = 0; i < 9; i++) { const t = i / 9; if (t > p) break; c.globalAlpha = 0.5 + 0.5 * t; c.fillStyle = "#f6d070"; c.beginPath(); c.arc(1060 - 260 * t, 420 + 360 * t * (0.7 + 0.3 * t), 3 + t * 5, 0, 6.3); c.fill(); }
        if (p > 0.85) { const q = (p - 0.85) / 0.15; for (let i = 0; i < 10; i++) { const a = r() * 6.3, l = 20 + r() * 40; stroke(c, [[800, 790], [800 + Math.cos(a) * l * q, 790 + Math.sin(a) * l * q]], 3, 1, "#fbe7a0", 0.9); } } c.globalAlpha = 1; }],
      weeds(0, W, 1720, [40, 120], 900, 83, 1)],
    live: (ctx, f, env) => { const k = env.scale, a = 0.25 + 0.2 * Math.sin(f * 0.4), gr = ctx.createRadialGradient(800 * k, 790 * k, 0, 800 * k, 790 * k, 90 * k); gr.addColorStop(0, rgba("#f6d070", a)); gr.addColorStop(1, rgba("#f6d070", 0)); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = gr; ctx.fillRect(710 * k, 700 * k, 180 * k, 180 * k); ctx.restore(); } }); }
// 5 · smoke; the house burning; George carries a child out into the snow
{ const Hs = scaleHouse(H_({ mode: "fire" }), 0.8, 560, 1330), Gg = GEORGE({ x: 300, y: 1800, s: 1.5, arms: ["carry", "carry"], mouth: "o", top: "#e8e2d0", tint: ["#c8602a", 0.2] }), ch = { ...kids(1800, 1, 0, 0)[3], x: 300, y: 1640, s: 0.9, tint: ["#c8602a", 0.2] as [string, number], mouth: "sad" as const };
  SCENES.push({ dark: true, text: "Then came the smoke.\nThe family home was burning.",
    lines: [...farLines(1150), ...houseLines(Hs), ...personLines(Gg)],
    ops: [NIGHT_SKY(1200, 9), ridgeWash(1110, 70, 11, "#2e3650", 0.7), snowField(1150, 0.8, 10), glow(560, 1100, 640, "#f08a3a", 0.55), hOp(Hs),
      [14, (g, p) => { const c = g.cur; flames(c, 400, Hs.mid ? 1180 : 1180, 220, 200, 90, clamp(p * 2)); flames(c, 760, 1100, 280, 240, 91, clamp(p * 2 - 0.6)); }],
      [16, (g, p) => { smoke(g.cur, 520, 760, 240, 92, p, "#5a5260", 0.65); smoke(g.cur, 760, 820, 180, 93, clamp(p * 1.3 - 0.3), "#6a6270", 0.55); }],
      pOp(Gg, 16), pOp(ch, 10), weeds(0, W, 1760, [40, 110], 800, 84, 0.8)],
    live: flicker(560, 1100, 600) }); }
// 6 · the ladder was missing: drawn, but never painted
{ const Gg = GEORGE({ x: 330, y: 1820, s: 1.8, arms: ["up", "front"], mouth: "o", top: "#e8e2d0", tint: ["#c8602a", 0.25] });
  SCENES.push({ dark: true, text: "George desperately tried to rescue his\nchildren, but the ladder he normally kept\noutside was missing.",
    lines: [ln(rect(560, 300, 1100, 1700), 4600, 0.6, 1, true), ln(rect(700, 560, 900, 840), 4601, 0.6, 1, true), ...ladderLines(600, 1700, 760, 860, 4610, 0.75), ...personLines(Gg)],
    ops: [NIGHT_SKY(1700, 11), snowField(1660, 0.8, 12),
      [16, (g, p) => reveal(g.cur, [560, 300, 1100, 1700], -1.57, p, 4620, () => { const c = g.cur; G(c, rect(560, 300, 1100, 1700), "#5a4a54", { seed: 4621, tex: tex(["#3a2e38", "#7a6a70"], 120, 0, 60, 4, 0.4), rim: "#1a1418", rimA: 0.5 }); for (let y = 320; y < 1700; y += 26) { c.globalAlpha = 0.5; c.strokeStyle = "#2a2028"; c.lineWidth = 2; c.beginPath(); c.moveTo(560, y); c.lineTo(1100, y); c.stroke(); } c.globalAlpha = 1; })],
      [10, (g, p) => { const c = g.cur; G(c, rect(684, 544, 916, 856), "#c99a7a", { seed: 4630, a: p }); G(c, rect(700, 560, 900, 840), "#f4902c", { seed: 4631, a: p, tex: tex(["#fbe7a0", "#b8321a"], 20, -1.57, 40, 4, 0.5) }); }],
      [14, (g, p) => flames(g.cur, 800, 600, 220, 320, 4640, p)], [12, (g, p) => smoke(g.cur, 820, 300, 240, 4641, p, "#4a4250", 0.65)],
      [8, (g, p) => barrel(g.cur, 960, 1780, 1.3, 4650, p, 0.6)], pOp(Gg, 20), weeds(0, 560, 1830, [40, 110], 500, 85, 0.8)],
    over: ladderLines(600, 1700, 760, 860, 4610, 0.75), overCol: "#e8dcc0",
    live: flicker(800, 700, 520) }); }
// 7 · five children presumed dead: the ruin at a grey dawn
{ const ruinL: Line[] = [ln([[440, 1360], [440, 860], [500, 860], [500, 1360]], 4700, 0.65), ln([[150, 1420], [300, 1300], [520, 1340], [760, 1290], [930, 1420]], 4701, 0.55), ...[[220, 1400, 260, 1180], [640, 1400, 700, 1160], [760, 1400, 720, 1220]].map(([a, b, c2, d2], i) => ln([[a, b], [c2, d2]], 4702 + i, 0.6))];
  const Gg = GEORGE({ x: 170, y: 1800, s: 1.3, top: "#3a3e4a", mouth: "sad", arms: ["down", "down"] }), Jj = JENNIE({ x: 330, y: 1800, s: 1.28, top: "#4a3a44", low: "#3a3040", hs: "bun", mouth: "sad", arms: ["front", "front"] });
  SCENES.push({ dark: true, text: "Five children were presumed dead.", glow: [[540, 1100, 500, "#b9b4c0"]],
    lines: [...farLines(1150), ...ruinL, ...personLines(Gg), ...personLines(Jj)],
    ops: [sky("#4a4e60", "#a8a4ac", 1200, 13), ridgeWash(1110, 70, 11, "#5a5e70", 0.5), snowField(1180, 0.35, 14),
      [16, (g, p) => reveal(g.cur, [140, 840, 940, 1440], -1.57, p, 4710, () => { const c = g.cur; G(c, smooth([[150, 1420], [300, 1300], [520, 1340], [760, 1290], [930, 1420]], 5), "#2e2a2c", { seed: 4711, tex: tex(["#5a5050", "#141012"], 80, 0.2, 30, 4, 0.5), rim: "#0e0a0a", rimA: 0.5 });
        G(c, [[440, 1360], [440, 860], [500, 860], [500, 1360]], "#6a3a2a", { seed: 4712, rim: "#2a1208", rimA: 0.6 }); for (let y = 870; y < 1360; y += 10) { c.globalAlpha = 0.4; c.strokeStyle = "#c8a090"; c.lineWidth = 1; c.beginPath(); c.moveTo(440, y); c.lineTo(500, y); c.stroke(); } c.globalAlpha = 1;
        for (const [a, b, c2, d2] of [[220, 1400, 260, 1180], [640, 1400, 700, 1160], [760, 1400, 720, 1220]]) stroke(c, [[a, b], [c2, d2]], 16, 11, "#1a1416", 1); })],
      [10, (g, p) => { smoke(g.cur, 600, 1200, 90, 4720, p, "#8a8490", 0.35); smoke(g.cur, 330, 1220, 70, 4721, p, "#8a8490", 0.3); }],
      [10, (g, p) => { const c = g.cur; for (let i = 0; i < 5; i++) { const q = clamp(p * 5 - i); if (q <= 0) break; const x = 560 + i * 80, y = 1660 + (i % 2) * 30; G(c, rect(x - 9, y - 34, x + 9, y), "#efe7d4", { seed: 4730 + i, a: q, rim: "#9a8a68", rimA: 0.5 }); G(c, blob(x, y - 46, 6, 11, 10, i), "#f6c040", { seed: 4740 + i, a: q }); } }],
      pOp(Gg, 14), pOp(Jj, 14), weeds(0, W, 1820, [30, 90], 500, 86, 0.3)],
    live: (ctx, f, env) => { const k = env.scale; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = "lighter"; for (let i = 0; i < 5; i++) { const x = 560 + i * 80, y = 1660 + (i % 2) * 30 - 46, a = 0.22 + 0.12 * Math.sin(f * 0.4 + i * 1.7), gr = ctx.createRadialGradient(x * k, y * k, 0, x * k, y * k, 40 * k); gr.addColorStop(0, rgba("#f6c040", a)); gr.addColorStop(1, rgba("#f6c040", 0)); ctx.fillStyle = gr; ctx.fillRect((x - 40) * k, (y - 40) * k, 80 * k, 80 * k); } ctx.restore(); } }); }
// 8 · investigators sift the ashes and find no remains
{ const A = GEORGE({ x: 280, y: 1700, s: 1.35, top: "#5a5448", low: "#3a362e", hair: "#4a3a2a", hat: "#4a4238", stache: false, arms: ["front", "front"], mouth: "flat", seed: 500 }), B2 = GEORGE({ x: 800, y: 1740, s: 1.4, top: "#6a5a40", low: "#3e3a30", hair: "#2a2220", hat: "#3a342c", stache: false, arms: ["front", "down"], mouth: "flat", seed: 510 });
  SCENES.push({ text: "But when investigators searched the burned\nremains of the house, no identifiable remains\nof the missing children were recovered.", glow: [[540, 1000, 600, "#efe6cc"]],
    lines: [...farLines(1150), ln([[100, 1560], [300, 1420], [540, 1450], [780, 1400], [1000, 1560]], 4800, 0.55), ...personLines(A), ...personLines(B2), ln([[260, 1640], [380, 1820]], 4801, 0.6), ln([[780, 1680], [900, 1860]], 4802, 0.6)],
    ops: [sky("#b9bcc0", "#ece6d6", 1200, 15), ridgeWash(1110, 70, 11, "#9aa0a8", 0.45), snowField(1190, 0.1, 16),
      [14, (g, p) => reveal(g.cur, [90, 1380, 1010, 1580], 0, p, 4810, () => G(g.cur, smooth([[100, 1560], [300, 1420], [540, 1450], [780, 1400], [1000, 1560]], 5), "#4a4442", { seed: 4811, tex: tex(["#7a7270", "#2a2424"], 140, 0.2, 30, 4, 0.5), mottle: { cols: ["#8a8280", "#1a1616"], n: 60, r: 8, a: 0.4 } }))],
      [8, (g, p) => { const c = g.cur; stroke(c, [[260, 1640], [380, 1820]], 6, 6, "#7a5a38", 1, p); G(c, [[372, 1800], [404, 1812], [396, 1850], [364, 1838]], "#6a6e74", { seed: 4820, a: clamp(p * 2 - 1) }); stroke(c, [[780, 1680], [900, 1860]], 6, 6, "#7a5a38", 1, p); G(c, [[886, 1840], [920, 1848], [916, 1890], [880, 1880]], "#6a6e74", { seed: 4821, a: clamp(p * 2 - 1) }); }],
      pOp(A), pOp(B2), weeds(0, W, 1830, [30, 80], 500, 87)] }); }
// 9 · the parents refuse to believe it
{ const GH9 = scaleHouse(H_({ mode: "ghost", d: 0.9 }), 0.75, 540, 1300), Gg = GEORGE({ x: 360, y: 1990, s: 2.6, mouth: "flat", top: "#3e4a62", arms: ["down", "front"] }), Jj = JENNIE({ x: 720, y: 1990, s: 2.55, mouth: "flat", top: "#7a3436", arms: ["front", "front"] });
  SCENES.push({ text: "The parents refused to believe\ntheir children were dead.", glow: [[540, 900, 600, "#f6e8c4"]],
    lines: [...farLines(1050), ...personLines(Gg), ...personLines(Jj)],
    ops: [sky("#d8d4c8", "#f4ecd8", 1150, 17), ridgeWash(1010, 70, 11, "#b0b0aa", 0.4), snowField(1300, 0, 18), [14, (g, p) => sketch(g.cur, houseLines(GH9).map((l) => ({ ...l, a: 0.8, w: 1.4 })), p)], pOp(Gg, 22), pOp(Jj, 22),
      [10, (g, p) => { const h = personGeom(Jj).arms[1][2]; portrait(g.cur, h[0] - 66, h[1] - 150, 110, 140, "#3a2a1e", "short", 320, p); }]], }); }
// 10 · witnesses claimed sightings; the children they saw are only drawn
{ const Wm = JENNIE({ x: 260, y: 1740, s: 1.55, top: "#5a6a4a", low: "#3a4a3a", hair: "#7a4a2a", hat: "#8a3a3a", apron: undefined, arms: ["point", "down"], mouth: "o", seed: 600 }), Mn = GEORGE({ x: 470, y: 1750, s: 1.55, top: "#6a5a40", low: "#3a3a44", hair: "#5a4a3a", hat: "#4a4238", stache: false, arms: ["point", "down"], mouth: "flat", seed: 610 });
  const ghosts = kids(1240, 0.55, 760, 44, { d: 0.95 });
  SCENES.push({ text: "Several witnesses claimed they had seen\nsome of the missing children alive\nafter the fire.", glow: [[760, 1100, 400, "#fbf3d6"]],
    lines: [...farLines(1150), ln([[560, 1920], [820, 1250], [900, 1250], [1080, 1600]], 5000, 0.4), ...ghosts.flatMap(personLines), ...personLines(Wm), ...personLines(Mn)],
    ops: [sky("#cdd6dc", "#f2ecdc", 1200, 19), ridgeWash(1110, 70, 11, "#9aa4b0", 0.45), snowField(1200, 0, 20),
      [10, (g, p) => reveal(g.cur, [540, 1240, 1080, 1920], -1.57, p, 5010, () => G(g.cur, [[560, 1920], [830, 1250], [890, 1250], [1080, 1640], [1080, 1920]], "#b8b0a0", { seed: 5011, tex: tex(["#8a8270", "#d8d0c0"], 60, -1.2, 60, 4, 0.4) }))],
      fOp({ x: 120, base: 1300, h: 300, d: 0.35, seed: 55 }), pOp(Wm), pOp(Mn), weeds(0, 540, 1830, [30, 90], 400, 88)], over: ghosts.flatMap(personLines) }); }
// 11 · an earlier threat, at dusk
{ const Gg = GEORGE({ x: 300, y: 1800, s: 1.75, mouth: "flat", top: "#4a5a74", tint: ["#8a5a6a", 0.25] }), St = GEORGE({ x: 760, y: 1800, s: 1.8, top: "#2a2630", low: "#22202a", hair: "#3a3030", hat: "#1e1a20", stache: false, arms: ["point", "down"], mouth: "flat", seed: 700, skin: "#d8b098", tint: ["#4a3a4a", 0.35] });
  const Hs = scaleHouse(H_({ mode: "dusk", d: 0.45 }), 0.5, 540, 1250);
  SCENES.push({ dark: true, text: "The family also remembered an earlier\nencounter with a man who had allegedly\nthreatened George, saying his house would\nburn and his children would be destroyed.",
    lines: [...farLines(1150), ...houseLines(Hs), ...personLines(Gg), ...personLines(St)],
    ops: [sky("#2e2a44", "#c9886a", 1200, 21), ridgeWash(1110, 70, 11, "#3e3450", 0.6), snowField(1200, 0.5, 22), hOp(Hs), pOp(Gg), pOp(St, 20), weeds(0, W, 1840, [40, 110], 700, 89, 0.5)] }); }
// 12 · 1967: the photograph in the envelope
{ const Jj = JENNIE({ x: 290, y: 2010, s: 2.6, top: "#5a4a6a", low: "#3a3040", hair: "#b8b4ac", mouth: "o", arms: ["down", "front"], seed: 210 });
  SCENES.push({ text: "In 1967, Jennie received an envelope\ncontaining a photograph of a young man\nwho resembled her missing son, Louis.", glow: [[700, 1200, 500, "#f6d890"]],
    lines: [...personLines(Jj), ln(rect(560, 1100, 960, 1400), 5200, 0.6, 1, true), ln(rect(600, 1160, 860, 1500), 5201, 0.6, 1, true)],
    ops: [room("#a8946e", "#5a3e2a", 5202, 1560), glow(760, 1000, 600, "#f6d890", 0.4),
      [10, (g, p) => reveal(g.cur, [0, 1560, W, H], 0, p, 5203, () => G(g.cur, rect(-10, 1560, W + 10, H + 10), "#6a4a30", { seed: 5204, tex: tex(["#8a6a48", "#3a2410"], 100, 0.02, 90, 5, 0.4) }))],
      [10, (g, p) => reveal(g.cur, [540, 1080, 980, 1420], 0.3, p, 5205, () => { const c = g.cur; G(c, rect(560, 1100, 960, 1400), "#efe4c8", { seed: 5206, rim: "#8a7a5a", rimA: 0.5 }); G(c, [[560, 1100], [760, 1250], [960, 1100]], "#e4d6b4", { seed: 5207, rim: "#8a7a5a", rimA: 0.5 }); stroke(c, [[620, 1330], [760, 1330]], 3, 3, "#5a6a9a", 0.7); stroke(c, [[620, 1350], [720, 1350]], 3, 3, "#5a6a9a", 0.7); G(c, rect(880, 1120, 940, 1180), "#c9604a", { seed: 5208 }); })],
      [16, (g, p) => portrait(g.cur, 600, 1160, 260, 340, "#2e2018", "short", 5210, p, true)], pOp(Jj, 20)] }); }
// 13 · the private investigator walks away down the road, and out of the painting
{ const Pi = GEORGE({ x: 560, y: 1500, s: 0.95, top: "#8a7a5a", low: "#4a4a4a", hair: "#3a3030", hat: "#4a4238", back: true, stache: false, seed: 800, d: 0.35 });
  SCENES.push({ text: "The family hired a private investigator\nto pursue the mysterious photograph, but\naccording to accounts of the case, he never\nreported back.", glow: [[540, 1100, 500, "#fbf3d6"]],
    lines: [...farLines(1150), ln([[200, 1920], [520, 1180], [560, 1180], [940, 1920]], 5300, 0.5), ...[0, 1, 2, 3, 4, 5].flatMap((i) => { const t = i / 6, y = 1900 - 700 * (1 - (1 - t) ** 2); return [ln([[960 - 380 * (1 - (1 - t) ** 2), y], [960 - 380 * (1 - (1 - t) ** 2), y - 120 * (1 - t) - 12]], 5310 + i, 0.5)]; }), ...personLines(Pi)],
    ops: [sky("#c4ccd4", "#f0eadc", 1200, 23), ridgeWash(1110, 70, 11, "#9aa4b0", 0.45), snowField(1180, 0.05, 24),
      [12, (g, p) => { const poly: P[] = [[200, 1920], [520, 1180], [560, 1180], [940, 1920]], bb = bbox(poly) as Box; faded(g, bb, (m) => ramp(m, bb, [0, 1920], [0, 1180], [[0, 1], [0.6, 0.6], [1, 0]]), (k) => reveal(k, bb, -1.57, p, 5320, () => G(k, poly, "#a89c88", { seed: 5321, tex: tex(["#7a7060", "#d0c8b8"], 70, -1.57, 60, 4, 0.4) }))); }],
      [10, (g, p) => [0, 1, 2, 3, 4, 5].forEach((i) => { const t = i / 6, y = 1900 - 700 * (1 - (1 - t) ** 2), x = 960 - 380 * (1 - (1 - t) ** 2); if (t > 0.6) return; stroke(g.cur, [[x, y], [x, y - 120 * (1 - t) - 12]], 12 * (1 - t) + 3, 10 * (1 - t) + 2, "#5a4a38", 1 - t, clamp(p * 6 - i)); })],
      [14, (g, p) => { const bb: Box = [480, 1180, 640, 1520]; faded(g, bb, (m) => ramp(m, bb, [0, 1520], [0, 1280], [[0, 1], [0.5, 0.75], [1, 0.15]]), (k) => paintPerson({ cur: k, env: g.env } as unknown as Gfx, Pi, p)); }],
      weeds(0, 300, 1840, [30, 90], 300, 90), weeds(780, W, 1840, [30, 90], 300, 91)] }); }
// 14 · the roadside billboard, kept for decades
{ const faces: [string, Person["hs"], number][] = [["#3a2a1e", "crop", 300], ["#4a3020", "long", 310], ["#2e2018", "short", 320], ["#5a3a22", "bob", 330], ["#6a4428", "bob", 340]];
  SCENES.push({ text: "For decades, the Sodders maintained\na roadside billboard displaying photographs\nof their missing children, hoping someone\nwould finally reveal the truth.", glow: [[540, 1000, 600, "#fbf3d6"]],
    lines: [...farLines(1150), ln(rect(80, 960, 1000, 1360), 5400, 0.65, 1.2, true), ln([[200, 1360], [200, 1700]], 5401, 0.6), ln([[880, 1360], [880, 1700]], 5402, 0.6), ...faces.map((_, i) => ln(rect(130 + i * 174, 1020, 250 + i * 174, 1170), 5410 + i, 0.5, 1, true))],
    ops: [sky("#b8c6d4", "#eee8da", 1200, 25), ridgeWash(1110, 70, 11, "#9aa4b0", 0.45), snowField(1250, 0, 26), fOp({ x: 1010, base: 1380, h: 380, d: 0.25, seed: 56 }), fOp({ x: 60, base: 1400, h: 420, d: 0.2, seed: 57 }),
      [10, (g, p) => { const c = g.cur; for (const x of [200, 880]) limb(c, [[x, 1700], [x, 1350]], 22, 20, "#6a4a30", 5420 + x, 0, p, 0.35, 1); }],
      [12, (g, p) => reveal(g.cur, [70, 950, 1010, 1370], 0, p, 5430, () => { const c = g.cur; G(c, rect(80, 960, 1000, 1360), "#e9e0c6", { seed: 5431, tex: tex(["#c9bc9c", "#f6f0e0"], 80, 0, 60, 4, 0.35), rim: "#5a4a30", rimA: 0.6, rimW: 3 }); G(c, rect(80, 1220, 1000, 1360), "#2e3a5a", { seed: 5432 }); for (let i = 0; i < 3; i++) stroke(c, [[180, 1260 + i * 30], [900 - i * 120, 1260 + i * 30]], 6, 6, "#e9e0c6", 0.85); })],
      ...faces.map(([hair, hs, seed], i): Op => [7, (g, p) => portrait(g.cur, 130 + i * 174, 1020, 120, 150, hair, hs, seed, p)]), weeds(0, W, 1740, [40, 120], 800, 92)] }); }
// 15 · questions: the house only drawn, five windows lit
{ const Hs = H_({ mode: "ghost" });
  SCENES.push({ dark: true, text: "Were the children killed in the fire?\nWere they kidnapped?\nOr did something even more sinister happen\nthat Christmas Eve?",
    lines: [...farLines(1150), ...houseLines(Hs)],
    ops: [[14, (g, p) => reveal(g.cur, [0, 0, W, H], 0.35, p, 27, () => { const c = g.cur; c.globalAlpha = 0.78; const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#1c2236"); gr.addColorStop(1, "#3e4866"); c.fillStyle = gr; c.fillRect(0, 0, W, H); c.globalAlpha = 1; })],
      moon(180, 560, 40), stars(80, 900, 28), [6, (g, p) => houseLines(Hs).forEach((l) => { const c = g.cur; const L2 = { ...l, col: "#e4dcc6", a: Math.min(0.95, (l.a ?? 0.6) * 1.4) * p, w: 1.7 }; sketch(c, [L2], 1); })],
      [12, (g, p) => { const ws = [...frontWins(Hs).slice(0, 2), ...sideWins(Hs, true), frontWins(Hs)[2]]; ws.forEach((w, i) => { const q = clamp(p * 5 - i); if (q <= 0) return; G(g.cur, w, "#f6d886", { seed: 5500 + i, a: q, tex: tex(["#fff2c0", "#d8a840"], 8, 1.57, 20, 3, 0.4) }); }); }],
      weeds(0, W, 1760, [40, 120], 800, 93, 1)],
    live: (ctx, f, env) => { const k = env.scale, ws = [...frontWins(Hs).slice(0, 2), ...sideWins(Hs, true), frontWins(Hs)[2]]; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = "lighter"; ws.forEach((w, i) => { const [x, y] = [(w[0][0] + w[2][0]) / 2, (w[0][1] + w[2][1]) / 2], a = 0.2 + 0.15 * Math.sin(f * 0.07 + i * 1.3), gr = ctx.createRadialGradient(x * k, y * k, 0, x * k, y * k, 110 * k); gr.addColorStop(0, rgba("#f6d886", a)); gr.addColorStop(1, rgba("#f6d886", 0)); ctx.fillStyle = gr; ctx.fillRect((x - 110) * k, (y - 110) * k, 220 * k, 220 * k); }); ctx.restore(); } }); }
// 16 · unresolved: the memorial garden George planted where the house stood
{ SCENES.push({ text: "The disappearance remains unresolved.", glow: [[540, 1000, 700, "#fbf3d6"]], snow: 0,
    live: (ctx, f, env) => { const k = env.scale, r = rng(5800); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); for (let i = 0; i < 36; i++) { const x0 = r() * W, y0 = r() * H, sp = 0.6 + r() * 0.9, ph = r() * 6.3, x = ((x0 + f * sp * 0.7 + Math.sin(f * 0.03 + ph) * 30) % W + W) % W, y = ((y0 - f * sp * 0.5) % H + H) % H;
      ctx.globalAlpha = 0.75; ctx.strokeStyle = "#fffdf4"; ctx.lineWidth = 1.2 * k; for (let j = 0; j < 8; j++) { const a2 = (j / 8) * 6.283; ctx.beginPath(); ctx.moveTo(x * k, y * k); ctx.lineTo((x + Math.cos(a2) * 7) * k, (y + Math.sin(a2) * 7) * k); ctx.stroke(); } ctx.fillStyle = "#8a7a5a"; ctx.beginPath(); ctx.arc(x * k, y * k, 1.6 * k, 0, 6.3); ctx.fill(); } ctx.restore(); },
    lines: [...farLines(1150), ln([[0, 1260], [1080, 1240]], 5600, 0.4), ...[[240, 1500, 1260], [520, 1420, 1240], [820, 1540, 1250]].map(([x, top, b], i) => ln([[x, b + 500], [x, top]], 5610 + i, 0.5))],
    ops: [sky("#c8dce6", "#f6f0dc", 1260, 29), ridgeWash(1110, 70, 11, "#8aa4a8", 0.45), ridgeWash(1150, 40, 12, "#a8bc98", 0.45),
      [12, (g, p) => reveal(g.cur, [0, 1230, W, H], 1.4, p, 5620, () => { const c = g.cur, gr = c.createLinearGradient(0, 1240, 0, H); gr.addColorStop(0, "#b8c070"); gr.addColorStop(0.5, "#6f9a3a"); gr.addColorStop(1, "#3f6a26"); c.fillStyle = gr; c.fillRect(0, 1240, W, H - 1240); })],
      [6, (g, p) => grass(g.cur, { x0: 0, x1: W, base: () => 1270, n: 900, h: [8, 24], w: 2, cols: ["#a9b86a", "#c2c985", "#8fa458"], lean: 0.1, seed: 5630, d: 0.4, spread: 200 }, p)],
      ...[[240, 1300, 56, -0.2], [520, 1240, 50, 0.1], [820, 1330, 60, 0.25]].map(([x, y, r, rot], i): Op => [14, (g, p) => { const c = g.cur, base: P = [x + (i - 1) * 10, 1920]; limb(c, [base, [x, (y + 1920) / 2], [x, y + r]], r * 0.32, r * 0.22, "#6a9234", 5640 + i, 0, clamp(p * 3), 0.32, 0.8); for (let k = 0; k < 3; k++) leaf(c, { x: x + (k % 2 ? 1 : -1) * 10, y: y + 220 + k * 160, a: k % 2 ? 0.6 : Math.PI - 0.6, len: r * 2.2, wid: r * 1.7, col: "#4b7628", seed: 5650 + i * 10 + k, cord: 0.14, tri: true, vein: "#86a860", round: 0.7 }, clamp(p * 3 - 1 - k * 0.3)); sunflower(c, { x, y, r, rot, sq: 0.9, seed: 5660 + i }, clamp(p * 1.6 - 0.6)); }]),
      [12, (g, p) => { const r = rng(5670); for (let i = 0; i < 40; i++) { const x = r() * W, y = 1350 + r() * 560; daisy(g.cur, x, y, 8 + (y - 1350) / 30, 5671 + i, 0, 0.6, clamp(p * 40 - i)); } }],
      [10, (g, p) => { [[160, 1700, 26], [900, 1660, 24], [700, 1780, 22]].forEach(([x, y, r], i) => dogRose(g.cur, x, y, r, i, 0.8, 5700 + i, 0, clamp(p * 3 - i))); [[380, 1720, 48, 0.2], [620, 1680, 40, -0.2]].forEach(([x, y, s, a], i) => bell(g.cur, x, y, s, a, 5710 + i, 0, "#5a6cc6", clamp(p * 2 - i))); }],
      [6, (g, p) => grass(g.cur, { x0: -20, x1: W + 20, base: () => 1840, n: 700, h: [40, 110], w: 4.4, cols: ["#5e8a30", "#76a03c", "#4a7428", "#8cb04a"], tip: "#c9d880", lean: 0.22, seed: 5720, d: 0, spread: 80, clump: 6 }, p)]] }); }
// 17 · a night of celebration became a mystery: five stockings by the hearth
{ SCENES.push({ text: "And what should have been a night of celebration\nbecame a mystery that haunted an entire\nfamily for generations.", glow: [[540, 1300, 500, "#f6c870"]],
    lines: [ln(rect(180, 1000, 900, 1560), 5800, 0.6, 1, true), ln(rect(330, 1180, 750, 1560), 5801, 0.6, 1, true), ln([[140, 1000], [940, 1000]], 5802, 0.6)],
    ops: [room("#b89a74", "#6a4a30", 5803, 1560), glow(540, 1400, 520, "#f6a040", 0.4),
      [14, (g, p) => reveal(g.cur, [140, 960, 940, 1580], -1.57, p, 5810, () => { const c = g.cur; G(c, rect(180, 1000, 900, 1560), "#9a5a42", { seed: 5811, tex: tex(["#c07a5a", "#5a2a1a"], 120, 0, 30, 4, 0.4), rim: "#3a1a10", rimA: 0.5 }); for (let y = 1020; y < 1560; y += 22) { c.globalAlpha = 0.45; c.strokeStyle = "#e8c8a8"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(180, y); c.lineTo(900, y); c.stroke(); } c.globalAlpha = 1; G(c, rect(140, 970, 940, 1010), "#5a3a24", { seed: 5812, rim: "#2a1a0a", rimA: 0.6 }); G(c, rect(330, 1180, 750, 1560), "#1e1412", { seed: 5813 }); })],
      [10, (g, p) => flames(g.cur, 540, 1540, 300, 220, 5820, p)],
      [12, (g, p) => { const c = g.cur, cols = ["#c9321f", "#2f6a3a", "#c9321f", "#2f6a3a", "#c9321f"]; for (let i = 0; i < 5; i++) { const q = clamp(p * 5 - i); if (q <= 0) break; const x = 230 + i * 145; stroke(c, [[x, 1010], [x, 1040]], 3, 3, "#5a3a24", q); G(c, smooth([[x - 26, 1040], [x + 26, 1040], [x + 26, 1150], [x + 56, 1175], [x + 48, 1205], [x - 6, 1195], [x - 26, 1160]], 3, true), cols[i], { seed: 5830 + i, a: q, tex: tex([darken(cols[i], 0.3)], 10, 1.57, 20, 3, 0.4), rim: darken(cols[i], 0.5), rimA: 0.6 }); G(c, rect(x - 30, 1036, x + 30, 1064), "#f2ecdc", { seed: 5840 + i, a: q, rim: "#9a8a68", rimA: 0.5 }); } }],
      [10, (g, p) => { const c = g.cur; for (let i = 0; i < 3; i++) { const x = 300 + i * 240, q = clamp(p * 3 - i); if (q <= 0) break; G(c, rect(x - 10, 900, x + 10, 970), "#efe7d4", { seed: 5850 + i, a: q, rim: "#9a8a68", rimA: 0.5 }); G(c, blob(x, 884, 6, 13, 10, i), "#f6c040", { seed: 5860 + i, a: q }); } }],
      [8, (g, p) => { const c = g.cur; for (let i = 0; i < 26; i++) { const th = (i / 26) * 6.283, q = clamp(p * 26 - i); if (q <= 0) break; leaf(c, { x: 540 + Math.cos(th) * 120, y: 640 + Math.sin(th) * 120, a: th + 1.9, len: 46, wid: 22, col: i % 2 ? "#2f5a2e" : "#3f6a36", seed: 5870 + i, serr: 0.1 }, q); } if (p > 0.8) G(c, [[520, 760], [560, 760], [590, 820], [540, 790], [490, 820]], "#c9321f", { seed: 5899, rim: "#6e1810", rimA: 0.6 }); }]],
    live: flicker(540, 1450, 460, "#f6a040") }); }
// 18 · the historical note: the drawing left unpainted
{ const Hs = H_({ mode: "ghost" });
  SCENES.push({ text: "The fire and the disappearance are documented.\nThe threats, the sightings and the photograph\nremain unverified clues, not proof of kidnapping.", glow: [[540, 1100, 700, "#fbf3d6"]],
    lines: [...farLines(1150), ...houseLines(Hs), ln([[0, 1420], [1080, 1400]], 5900, 0.4)],
    ops: [snowField(1420, 0, 30, 10), [10, (g, p) => [...frontWins(Hs), ...sideWins(Hs, true)].forEach((w, i) => { const q = clamp(p * 6 - i); if (q > 0) G(g.cur, w, "#f6d886", { seed: 5910 + i, a: q * 0.9 }); })], weeds(0, W, 1780, [30, 100], 600, 94)], over: houseLines(Hs), overCol: "#5a5248" }); }

// ================================================================ timing: each plate as long as its narration, plus air
const NARR_S = [7.72, 2.54, 8.15, 4.67, 3.37, 3.31, 5.23, 1.94, 6.85, 2.77, 4.37, 8.47, 7.4, 7.45, 8.28, 6.83, 2.15, 5.87, 7.87];
export const LENS = NARR_S.map((s, i) => Math.max(i === 0 ? 300 : 190, Math.round((s + 2.6) * FPS)));
const HOLD = 60, N = LENS.reduce((a, b) => a + b, 0) + HOLD, END = N - HOLD;
export const STARTS = LENS.map((_, i) => LENS.slice(0, i).reduce((a, b) => a + b, 0));
const PROCS: Proc[] = SCENES.map((sc, i) => fit((k) => {
  const tl = timeline(4, k, true), groups = sc.lines.length, chunk = Math.ceil(groups / 3);
  for (let j = 0; j < groups; j += chunk) { const ls = sc.lines.slice(j, j + chunk); tl.add(12, (g, p) => sketch(g.cur, ls, p)); }
  tl.wait(3);
  sc.ops.forEach(([d, fn]) => tl.add(d, fn));
  if (sc.over) { const ov = sc.over.map((l) => ({ ...l, col: sc.overCol ?? "#5a5248", a: Math.min(0.9, (l.a ?? 0.6) * 1.3), w: (l.w ?? 1.1) * 1.4 })); tl.add(14, (g, p) => sketch(g.cur, ov, p)); }
  return { id: `sodder${i}`, medium: M, ground: (g: Gfx) => sheet(g, sc.glow ?? []), ops: tl.ops, finish: (g: Gfx) => { g.paper("paper", 0.14); g.paper("coldpress", 0.07); } };
}, Math.round(LENS[i] * 0.74)));

// ================================================================ words
let fontOn = false;
const ensureFont = () => {
  if (fontOn) return; fontOn = true;
  const g = globalThis as unknown as { FontFace?: new (f: string, s: ArrayBuffer, d?: Record<string, string>) => { load(): Promise<unknown> }; document?: { fonts: { add(f: unknown): void } } };
  if (!g.FontFace || !g.document) return;
  const bin = atob(LORA_BOLD), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  const face = new g.FontFace("SodderLora", u8.buffer, { weight: "1 1000", style: "normal" }); g.document.fonts.add(face); void face.load();
};
ensureFont();
const typed = (ctx: Ctx, env: Env, text: string, cx: number, y0: number, px: number, lh: number, chars: number, light: boolean) => {
  const k = env.scale; let used = 0; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.textBaseline = "alphabetic"; ctx.textAlign = "left"; ctx.font = `700 ${px * k}px "SodderLora", Georgia, serif`;
  text.split("\n").forEach((line, i) => { const part = line.slice(0, Math.max(0, chars - used)); used += line.length + 1; if (!part) return;
    const x = cx * k - ctx.measureText(line).width / 2, y = (y0 + i * lh) * k;
    ctx.lineJoin = "round"; ctx.lineWidth = 9 * k; ctx.strokeStyle = light ? "rgba(27,25,23,0.9)" : "rgba(236,229,213,0.92)"; ctx.strokeText(part, x, y);
    ctx.fillStyle = light ? CREAM : INK; ctx.fillText(part, x, y); });
  ctx.restore();
};
const sceneAt = (f: number) => STARTS.reduce((k, s, j) => (f >= s ? j : k), 0);
const drawWords = (ctx: Ctx, f: number, env: Env) => {
  const i = Math.min(sceneAt(f), SCENES.length - 1), sc = SCENES[i], local = Math.min(f, END) - STARTS[i];
  const rate = sc.text.replace(/\n/g, "").length / (0.6 * LENS[i]);
  typed(ctx, env, sc.text, 540, 150, 38, 50, f >= END ? 1e9 : Math.floor(local * rate), !!sc.dark);
};
// snow, falling slowly over the plates: a pure function of the frame
const drawSnow = (ctx: Ctx, f: number, env: Env, dark: boolean, n: number) => {
  const k = env.scale, r = rng(2024);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = dark ? "#f2eee2" : "#ffffff";
  for (let i = 0; i < n; i++) {
    const x0 = r() * W, y0 = r() * H, sp = 1.2 + r() * 1.4, ph = r() * 6.3, rad = 2.2 + r() * 2.6;
    const x = x0 + Math.sin(f * 0.02 + ph) * 22, y = ((y0 + f * sp) % H + H) % H;
    ctx.globalAlpha = dark ? 0.8 : 0.85; ctx.beginPath(); ctx.arc(x * k, y * k, rad * k, 0, Math.PI * 2); ctx.fill();
    if (!dark) { ctx.globalAlpha = 0.35; ctx.strokeStyle = "#9aa4b4"; ctx.lineWidth = 1 * k; ctx.stroke(); }
  }
  ctx.restore();
};
// a slow push-in on every plate so nothing is ever quite still
export const drawSodder = (ctx: Ctx, f: number, env: Env) => {
  const i = Math.min(sceneAt(f), SCENES.length - 1), sc = SCENES[i], local = Math.min(f, END) - STARTS[i];
  runProcess(PROCS[i], ctx, f >= END ? Number.MAX_SAFE_INTEGER : local, env);
  sc.live?.(ctx, f, env);
  drawSnow(ctx, f, env, !!sc.dark, sc.snow ?? 80);
  drawWords(ctx, f, env);
};

export const sodder: Film = {
  meta: { title: "The Sodder children · folk-tale storybook", W, H, fps: FPS, bpm: 60, durationFrames: N, raster: "cpu", kind: "drawing", holds: [[END, N, "the final card, held"]], poster: STARTS[5] + Math.round(LENS[5] * 0.8) },
  assets: { images: {} },
  shots: [{ id: "sodder", start: 0, end: N, draw: drawSodder }],
};
void R; void INK;
