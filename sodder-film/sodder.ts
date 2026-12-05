import { rng, type Ctx, type Env, type Gfx, type Layer, type Medium, type P } from "./core";
import type { Film } from "./film";
import { clamp } from "./gallery";
import { fit, runProcess, timeline, type Proc } from "./sumiEKit";
import { bbox, gouache, reveal, sheet, sketch, rgba, type Line, type Box } from "./folkTaleKit";
import { LORA_BOLD } from "./loraBold";

// THE SODDER CHILDREN · a folk-tale storybook painting, drawn scene by scene in the engine's manner.
// MEDIUM (the engine's folk-tale process): an HB pencil drawing on warm cream cartridge, then gouache
// laid from the back of each scene to the front. Far things stay bare pencil; the near things are
// opaque. Night is a dark gouache laid over the pencil, with light left as bare paper.
// The case is documented: the fire and the disappearance. The threats, the call, the sightings and
// the photograph are reported clues, painted as reported, never as fact (see the historical note).
// Figures are drawn without faces. The children are small, pale, and at the windows or in the smoke.

const W = 1080, H = 1920, FPS = 30, N = 3600, HOLD = 30, END = N - HOLD;
const M: Medium = { nib: 1, taper: 1, pressure: 1, retrace: false, wobble: 0, rough: 0 };
const CREAM = "#ece5d5";
const INK = "#1b1917";

const L = (pts: P[], seed: number, w = 1.2, a = 0.72): Line => ({ pts, seed, w, a, per: 6 });
const rectP = (x0: number, y0: number, x1: number, y1: number): P[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
// a paint op: the colour grows across its box, then sits
const paint = (poly: P[], col: string, seed: number, a = 1, d = 12): [number, (c: Ctx, p: number) => void] =>
  [d, (c, p) => reveal(c, bbox(poly) as Box, 0.25, p, seed, () => gouache(c, poly, col, { seed, a, wob: 1.2 }))];
const roundPoly = (cx: number, cy: number, rx: number, ry: number, n = 14, s = 0): P[] =>
  Array.from({ length: n }, (_, i) => { const t = (i / n) * Math.PI * 2, j = 1 + 0.07 * Math.sin(3 * t + s); return [cx + Math.cos(t) * rx * j, cy + Math.sin(t) * ry * j] as P; });
const figureL = (x: number, y: number, k: number, s: number): Line[] => [
  L([[x - 8 * k, y], [x - 9 * k, y - 60 * k], [x - 7 * k, y - 120 * k]], s),
  L([[x + 8 * k, y], [x + 9 * k, y - 60 * k], [x + 7 * k, y - 120 * k]], s + 1),
  L(roundPoly(x, y - 150 * k, 20 * k, 24 * k, 12, s), s + 2),
];
const figureP = (x: number, y: number, k: number, col: string, s: number, a = 0.95): [number, (c: Ctx, p: number) => void][] => [
  paint([[x - 16 * k, y], [x + 16 * k, y], [x + 12 * k, y - 120 * k], [x - 12 * k, y - 120 * k]], col, s, a, 8),
  paint(roundPoly(x, y - 150 * k, 19 * k, 22 * k, 12, s), col, s + 3, a, 6),
];
const houseL = (x: number, y: number, w: number, h: number, s: number): Line[] => [
  L(rectP(x, y, x + w, y + h), s),
  L([[x - 30, y], [x + w / 2, y - h * 0.5], [x + w + 30, y], [x - 30, y]], s + 1),
  L(rectP(x + w * 0.16, y + h * 0.14, x + w * 0.4, y + h * 0.42), s + 2),
  L(rectP(x + w * 0.6, y + h * 0.14, x + w * 0.84, y + h * 0.42), s + 3),
  L(rectP(x + w * 0.42, y + h * 0.6, x + w * 0.58, y + h), s + 4),
];
const houseP = (x: number, y: number, w: number, h: number, wall: string, roof: string, s: number): [number, (c: Ctx, p: number) => void][] => [
  paint(rectP(x, y, x + w, y + h), wall, s, 1, 16),
  paint([[x - 30, y], [x + w / 2, y - h * 0.5], [x + w + 30, y]], roof, s + 1, 1, 10),
];

// ---------------------------------------------------------------- the scenes
type Spec = { len: number; text: string; dark?: boolean; glow?: [number, number, number, string][]; lines: Line[]; paints: [number, (c: Ctx, p: number) => void][] };
const SCENES: Spec[] = [
  { len: 300, dark: true, text: "Imagine waking up on Christmas morning\nto discover your house engulfed in flames,\nfive of your children missing, and\nno trace of their bodies.", glow: [[540, 1200, 520, "#f2a13a"]],
    lines: [...houseL(330, 1100, 420, 330, 10), ...[0, 1, 2, 3, 4].map((i) => L(roundPoly(300 + i * 105, 1380, 10, 16, 10, i), 40 + i))],
    paints: [paint(rectP(-40, -40, 1120, 1960), "#2a2430", 1, 0.9, 10), ...houseP(330, 1100, 420, 330, "#8a3b1f", "#3a2418", 20),
      paint([[360, 1100], [420, 880], [460, 1000], [500, 860], [540, 1010], [600, 880], [640, 1000], [700, 900], [720, 1100]], "#e8702a", 60, 0.95, 14),
      paint([[400, 1100], [470, 960], [520, 1060], [580, 950], [660, 1100]], "#f5c04a", 61, 0.9, 10)] },
  { len: 210, text: "That's exactly what happened\nto the Sodder family.",
    lines: [...houseL(360, 1180, 300, 240, 80), L([[0, 1440], [1080, 1440]], 81, 1, 0.5), ...[120, 260, 760, 900].map((x, i) => L([[x, 1440], [x - 8, 1300], [x + 6, 1220]], 82 + i, 1, 0.6))],
    paints: [paint(rectP(0, 1440, 1080, 1920), "#d9cfa8", 90, 0.5, 14), ...houseP(360, 1180, 300, 240, "#b9643a", "#3a2418", 100)] },
  { len: 300, text: "On Christmas Eve, 1945, in Fayetteville,\nWest Virginia, George and Jennie Sodder\nwent to bed after celebrating with\ntheir children.", glow: [[330, 1300, 260, "#f5d27a"]],
    lines: [...houseL(300, 1180, 480, 360, 120), L([[300, 1180], [540, 1080], [780, 1180]], 121), ...figureL(470, 1000, 0.8, 130), ...figureL(600, 1000, 0.8, 135)],
    paints: [paint(rectP(-40, -40, 1120, 1960), "#2a2430", 110, 0.7, 10), ...houseP(300, 1180, 480, 360, "#c46a3e", "#3a2418", 140),
      paint(rectP(440, 1000, 500, 1080), "#f7d870", 150, 0.9, 6), paint(rectP(580, 1000, 640, 1080), "#f7d870", 151, 0.9, 6),
      ...figureP(470, 1080, 0.8, "#3a2418", 160, 0.8), ...figureP(600, 1080, 0.8, "#3a2418", 165, 0.8)] },
  { len: 240, dark: true, text: "During the night, Jennie received a\nmysterious phone call from a woman\nshe didn't recognize.", glow: [[760, 980, 300, "#9fc1d8"]],
    lines: [L(rectP(640, 1020, 920, 1180), 200), L(rectP(700, 900, 860, 1020), 201), L([[700, 900], [760, 860], [860, 900]], 202), ...figureL(260, 1300, 1.2, 210)],
    paints: [paint(rectP(-40, -40, 1120, 1960), "#1f2a38", 220, 0.9, 10), paint(rectP(640, 1020, 920, 1180), "#2d3f56", 221, 1, 10), paint(rectP(700, 900, 860, 1020), "#5e7d99", 222, 0.9, 8),
      ...figureP(260, 1300, 1.2, "#0e141c", 230, 0.85)] },
  { len: 210, text: "Shortly afterward, she reportedly\nheard something strike the roof.", glow: [[540, 980, 180, "#f4e7c3"]],
    lines: [...houseL(300, 1120, 480, 340, 300), L([[480, 760], [560, 830]], 310, 1.3, 0.9), L([[520, 900], [600, 830], [640, 800]], 311, 1, 0.5)],
    paints: [paint(rectP(-40, -40, 1120, 1960), "#2a2430", 320, 0.6, 8), ...houseP(300, 1120, 480, 340, "#c46a3e", "#3a2418", 330), paint(roundPoly(486, 770, 18, 12, 10, 3), "#f8f1d6", 340, 0.9, 6)] },
  { len: 240, text: "Then came the smoke.\nThe family home was burning.", glow: [[540, 1240, 420, "#f08a3a"]],
    lines: [...houseL(300, 1150, 480, 340, 400), L([[400, 880], [460, 780], [420, 690]], 410, 1, 0.5), L([[560, 860], [620, 760], [600, 660]], 411, 1, 0.5), L([[680, 900], [740, 800], [720, 700]], 412, 1, 0.5)],
    paints: [paint(rectP(-40, -40, 1120, 1960), "#2a2430", 420, 0.55, 8), ...houseP(300, 1150, 480, 340, "#a8432a", "#2a1a12", 430),
      paint([[360, 1150], [440, 1030], [480, 1100], [540, 1000], [600, 1090], [680, 1020], [720, 1150]], "#f06a2c", 440, 0.9, 12),
      paint(roundPoly(430, 820, 70, 60, 14, 2), "#8c8580", 450, 0.35, 12), paint(roundPoly(600, 740, 80, 60, 14, 5), "#8c8580", 451, 0.35, 12)] },
  { len: 240, text: "George desperately tried to rescue his\nchildren, but the ladder he normally kept\noutside was missing.", glow: [[260, 1260, 200, "#f2a13a"]],
    lines: [...houseL(420, 1080, 360, 420, 500), ...[470, 520, 570].map((x, i) => L([[x, 1220], [x, 1200]], 510 + i, 1, 0.7)), L(rectP(160, 1280, 300, 1420), 520), ...[190, 230, 270].map((x, i) => L([[x, 1420], [x, 1460]], 521 + i, 1, 0.6))],
    paints: [paint(rectP(-40, -40, 1120, 1960), "#2a2430", 530, 0.5, 8), ...houseP(420, 1080, 360, 420, "#c46a3e", "#3a2418", 540), paint(rectP(160, 1280, 300, 1420), "#7a4a2a", 550, 0.9, 8)] },
  { len: 240, dark: true, text: "Five children were presumed dead.", glow: [[540, 1200, 300, "#7b7d86"]],
    lines: [...houseL(330, 1040, 420, 480, 600), ...[400, 480, 600, 680, 760].map((x, i) => L(rectP(x - 18, 1140 - (i % 2) * 40, x + 18, 1200 - (i % 2) * 40), 610 + i, 1, 0.5))],
    paints: [paint(rectP(-40, -40, 1120, 1960), "#1d1a22", 620, 0.92, 10), ...houseP(330, 1040, 420, 480, "#3a3440", "#17151b", 630),
      ...[400, 480, 600, 680, 760].flatMap((x, i) => [paint(rectP(x - 18, 1140 - (i % 2) * 40, x + 18, 1200 - (i % 2) * 40), "#cfc8d6", 650 + i, 0.55, 5) as [number, (c: Ctx, p: number) => void]])] },
  { len: 240, text: "But when investigators searched the burned\nremains of the house, no identifiable remains\nof the missing children were recovered.", glow: [[620, 1500, 300, "#f3d68c"]],
    lines: [L([[220, 1500], [240, 1280], [300, 1240], [380, 1290], [420, 1500]], 700), L([[640, 1500], [660, 1320], [720, 1280], [800, 1330], [840, 1500]], 701), ...figureL(540, 1420, 0.9, 710)],
    paints: [paint(rectP(0, 1180, 1080, 1920), "#6a6258", 720, 0.22, 14), paint([[220, 1500], [240, 1280], [300, 1240], [380, 1290], [420, 1500]], "#8f8576", 730, 0.85, 14),
      paint([[640, 1500], [660, 1320], [720, 1280], [800, 1330], [840, 1500]], "#8f8576", 731, 0.85, 14), ...figureP(540, 1420, 0.9, "#2a2420", 740, 0.8)] },
  { len: 210, text: "The parents refused to believe\ntheir children were dead.",
    lines: [...figureL(320, 1400, 1.2, 800), ...figureL(640, 1400, 1.2, 810), L([[400, 1480], [520, 1700], [600, 1920]], 820, 1, 0.4)],
    paints: [paint(rectP(0, 1300, 1080, 1920), "#d9cfa8", 830, 0.35, 10), ...figureP(320, 1400, 1.2, "#2e2a24", 840, 0.9), ...figureP(640, 1400, 1.2, "#2e2a24", 850, 0.9)] },
  { len: 240, text: "Several witnesses claimed they had seen\nsome of the missing children alive\nafter the fire.", glow: [[540, 1100, 500, "#f6edd3"]],
    lines: [...[160, 300, 440, 620, 780, 920].flatMap((x, i) => figureL(x, 1340 + (i % 3) * 40, 0.9, 900 + i * 4)), L([[0, 1340], [1080, 1340]], 910, 1, 0.4)],
    paints: [paint(rectP(0, 1260, 1080, 1500), "#e6dcc0", 920, 0.2, 12), ...[160, 300, 440, 620, 780, 920].flatMap((x, i) => figureP(x, 1340 + (i % 3) * 40, 0.9, "#6e6558", 930 + i * 4, 0.55))] },
  { len: 240, dark: true, text: "The family also remembered an earlier\nencounter with a man who had allegedly\nthreatened George, saying his house would\nburn and his children would be destroyed.", glow: [[760, 1200, 320, "#c98a52"]],
    lines: [...houseL(120, 1180, 320, 280, 940), ...figureL(760, 1360, 1.4, 950)],
    paints: [paint(rectP(-40, -40, 1120, 1960), "#241f2a", 960, 0.9, 10), ...houseP(120, 1180, 320, 280, "#6a4536", "#2a1f1a", 970), ...figureP(760, 1360, 1.4, "#120e12", 980, 0.92)] },
  { len: 240, text: "In 1967, Jennie received an envelope\ncontaining a photograph of a young man\nwho resembled her missing son, Louis.",
    lines: [L(rectP(300, 1000, 780, 1420), 1000), L(rectP(420, 1080, 660, 1300), 1001), L([[300, 1000], [540, 1200], [780, 1000]], 1002)],
    paints: [paint(rectP(300, 1000, 780, 1420), "#f4ead0", 1010, 1, 12), paint(rectP(420, 1080, 660, 1300), "#b7a88a", 1020, 0.9, 10), paint([[300, 1000], [540, 1200], [780, 1000]], "#d8c8a0", 1030, 0.9, 10)] },
  { len: 210, text: "The family hired a private investigator\nto pursue the mysterious photograph, but\naccording to accounts of the case, he never\nreported back.",
    lines: [L(rectP(380, 1180, 700, 1560), 1100), L([[380, 1180], [540, 1300], [700, 1180]], 1101), L(rectP(160, 1260, 260, 1560), 1102)],
    paints: [paint(rectP(0, 1100, 1080, 1920), "#e8dcbc", 1110, 0.3, 10), paint(rectP(380, 1180, 700, 1560), "#c9b796", 1120, 0.9, 12), paint(rectP(160, 1260, 260, 1560), "#5a4a3a", 1130, 0.9, 8)] },
  { len: 240, text: "For decades, the Sodders maintained\na roadside billboard displaying photographs\nof their missing children, hoping someone\nwould finally reveal the truth.",
    lines: [L(rectP(200, 900, 880, 1300), 1200), ...[0, 1, 2, 3, 4].map((i) => L(rectP(250 + i * 120, 960, 330 + i * 120, 1080), 1210 + i)), L([[330, 1300], [330, 1700]], 1220), L([[750, 1300], [750, 1700]], 1221)],
    paints: [paint(rectP(200, 900, 880, 1300), "#2f2f2a", 1230, 0.9, 10), ...[0, 1, 2, 3, 4].map((i) => paint(rectP(250 + i * 120, 960, 330 + i * 120, 1080), "#e9e1c8", 1240 + i, 1, 4) as [number, (c: Ctx, p: number) => void]), paint(rectP(322, 1300, 338, 1700), "#4d3b2a", 1250, 0.9, 6), paint(rectP(742, 1300, 758, 1700), "#4d3b2a", 1251, 0.9, 6)] },
  { len: 240, dark: true, text: "Were the children killed in the fire?\nWere they kidnapped?\nOr did something even more sinister happen\nthat Christmas Eve?", glow: [[540, 1100, 320, "#e7b96a"]],
    lines: [L([[300, 1400], [540, 1280], [780, 1400]], 1300), L([[300, 1400], [400, 1400]], 1301, 1, 0.3)],
    paints: [paint(rectP(-40, -40, 1120, 1960), "#1d1826", 1310, 0.92, 10), paint([[300, 1400], [540, 1280], [780, 1400]], "#6d4c3a", 1320, 0.6, 10)] },
  { len: 210, text: "The disappearance remains unresolved.", glow: [[540, 980, 380, "#f4e7c3"]],
    lines: [L(rectP(300, 900, 780, 1200), 1400), L([[300, 900], [540, 760], [780, 900]], 1401)],
    paints: [paint(rectP(300, 900, 780, 1200), "#d8cfb0", 1410, 0.6, 10), paint([[300, 900], [540, 760], [780, 900]], "#bfb294", 1420, 0.6, 8)] },
  { len: 240, text: "And what should have been a night of celebration\nbecame a mystery that haunted an entire\nfamily for generations.", glow: [[540, 1200, 420, "#f4d8a0"]],
    lines: [L(rectP(200, 1000, 880, 1420), 1500), ...[0, 1, 2, 3, 4].map((i) => L(rectP(240 + i * 120, 1040, 310 + i * 120, 1160), 1510 + i))],
    paints: [paint(rectP(200, 1000, 880, 1420), "#e8dcbc", 1520, 0.5, 12), ...[0, 1, 2, 3, 4].map((i) => paint(rectP(240 + i * 120, 1040, 310 + i * 120, 1160), "#c9bfa6", 1530 + i, 0.5, 4) as [number, (c: Ctx, p: number) => void])] },
  { len: 300, text: "Were the children killed in the fire?\nThe fire and disappearance are documented.\nThe threats, the sightings and the photograph\nremain unverified clues, not proof of kidnapping.", glow: [[540, 1000, 360, "#f4e7c3"]],
    lines: [L(rectP(160, 1000, 920, 1500), 1600)],
    paints: [paint(rectP(160, 1000, 920, 1500), "#ece3c8", 1610, 0.5, 14)] },
];

// ---------------------------------------------------------------- processes: one per scene, fitted to its window
const LENS = (() => { const raw = SCENES.map((s) => s.len), sum = raw.reduce((a, b) => a + b, 0); const out = raw.map((l) => Math.round((l * END) / sum)); out[out.length - 1] += END - out.reduce((a, b) => a + b, 0); return out; })();
const STARTS = LENS.map((_, i) => LENS.slice(0, i).reduce((a, b) => a + b, 0));
const PROCS: Proc[] = SCENES.map((sc, i) => fit((k) => {
  const tl = timeline(4, k, true);
  tl.add(34, (g, p) => sketch(g.cur, sc.lines, p));
  tl.wait(4);
  sc.paints.forEach(([d, fn]) => tl.add(d, (g, p) => fn(g.cur, p)));
  return { id: `sodder${i}`, medium: M, ground: (g: Gfx) => sheet(g, sc.glow ?? []), ops: tl.ops, finish: (g: Gfx) => { g.paper("paper", 0.14); g.paper("coldpress", 0.07); } };
}, LENS[i] - 31));

// ---------------------------------------------------------------- words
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
  text.split("\n").forEach((ln, i) => { const part = ln.slice(0, Math.max(0, chars - used)); used += ln.length + 1; if (!part) return;
    const x = cx * k - ctx.measureText(ln).width / 2, y = (y0 + i * lh) * k;
    ctx.lineJoin = "round"; ctx.lineWidth = 9 * k; ctx.strokeStyle = light ? "rgba(27,25,23,0.9)" : "rgba(236,229,213,0.9)"; ctx.strokeText(part, x, y);
    ctx.fillStyle = light ? CREAM : INK; ctx.fillText(part, x, y); });
  ctx.restore();
};
const drawWords = (ctx: Ctx, f: number, env: Env) => {
  if (f >= END) return;
  const i = STARTS.reduce((k, s, j) => (f >= s ? j : k), 0), sc = SCENES[i];
  const rate = sc.text.replace(/\n/g, "").length / (0.7 * LENS[i]);
  typed(ctx, env, sc.text, 540, 170, 40, 52, Math.floor((f - STARTS[i]) * rate), !!sc.dark);
};

// snow, falling slowly over every scene: a pure function of the frame, so it repeats exactly
const drawSnow = (ctx: Ctx, f: number, env: Env, dark: boolean) => {
  const k = env.scale, r = rng(2024);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = dark ? CREAM : "#8c8476";
  for (let i = 0; i < 90; i++) {
    const x0 = r() * W, y0 = r() * H, sp = 1.2 + r() * 1.4, ph = r() * 6.3, rad = 2.2 + r() * 2.3;
    const x = x0 + Math.sin(f * 0.02 + ph) * 22, y = ((y0 + f * sp) % H + H) % H;
    ctx.globalAlpha = dark ? 0.85 : 0.6; ctx.beginPath(); ctx.arc(x * k, y * k, rad * k, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
};
export const drawSodder = (ctx: Ctx, f: number, env: Env) => {
  if (f >= END) { runProcess(PROCS[PROCS.length - 1], ctx, Number.MAX_SAFE_INTEGER, env); return; }
  const i = STARTS.reduce((k, s, j) => (f >= s ? j : k), 0);
  runProcess(PROCS[i], ctx, f - STARTS[i], env);
  drawSnow(ctx, f, env, !!SCENES[i].dark);
  drawWords(ctx, f, env);
};

export const sodder: Film = {
  meta: { title: "The Sodder children · folk-tale storybook", W, H, fps: FPS, bpm: 60, durationFrames: N, raster: "cpu", kind: "drawing", holds: [[END, N, "the final card, held"]], poster: 1500 },
  assets: { images: {} },
  shots: [{ id: "sodder", start: 0, end: N, draw: drawSodder }],
};
void rng; void clamp; void rgba; void H; void W; void INK; void figureP;
type Gfx2 = Gfx; void (null as unknown as Gfx2);
