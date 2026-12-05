import { Gfx, rng, type Ctx, type Env, type Layer, type Medium, type P } from "./core";
import type { Film } from "./film";
import { blob, bounds, clamp, fillShape, polyLen } from "./gallery";
import { COMP, ERASE, INK, STUMP, VINE, dur, rubMark, runPass, sideMarks, spiral, stick, zigzag, type Mark, type Step } from "./charcoalErasureKit";
import { LORA_BOLD } from "./loraBold";

// THE MASSACRE OF THE AZTEC NOBLES · charcoal, erased and redrawn, 9:16, about 2 minutes, captioned.
// True history: the Toxcatl festival in Tenochtitlan, May 1520, and what followed in 1521.
// MEDIUM: vine and compressed charcoal on cream rag; the stump makes the dark, the kneaded eraser
// lifts the only light (a sun, a fire, a lamp) and rubs a scene out so the next is drawn on its ghost.
// RESTRAINT: no faces are drawn, no wounds are shown. The victims are figures and shapes on the ground.
// The motive is disputed, and the two accounts are drawn as two panels that say so.
// MOTION: strokes grow, tone arrives drag by drag, light is lifted; drum rings pulse at the festival;
// dust drifts through every scene; captions are typed on.

const W = 1080, H = 1920, FPS = 30, HOLD = 30;
const CHAR_M: Medium = { nib: 1, taper: 1, pressure: 0.6, retrace: false, wobble: 1, rough: 1 };
const CREAM = "#ece5d5";
const ALL: P[] = [[-60, 380], [1140, 380], [1140, 1720], [-60, 1720]];
const TAU = Math.PI * 2;

// ---------------------------------------------------------------- marks
const sk = (c: P[], w0: number, w1: number, a: number, seed: number, o: { rough?: number; ends?: number } = {}, base = 0.2, per = 500): Mark => ({ t: dur(polyLen(c), base, per), d: (g, p) => stick(g, c, w0, w1, a, seed, p, o) });
const rect = (x0: number, y0: number, x1: number, y1: number): P[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]];
const box = (r: P[], w: number, a: number, seed: number): Mark => sk(r, w, w, a, seed, { rough: 0.8 }, 0.5, 600);
const blobM = (cx: number, cy: number, rx: number, ry: number, seed: number, a = 0.95): Mark => ({ t: 0.3, d: (g, p) => { if (p > 0) fillShape(g, blob(cx, cy, rx, ry, seed, 0.12, 12), INK, a); } });
const arcPts = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, n = 30): P[] => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry] as P; });
const ringM = (cx: number, cy: number, rx: number, ry: number, seed: number, a = 0.5, w = 2.2): Mark => sk(arcPts(cx, cy, rx, ry, 0.3, 0.3 + TAU, 40), w, w * 0.6, a, seed, { rough: 0.8 }, 0.15, 420);
const flat = (xs: Mark[][]): Mark[] => ([] as Mark[]).concat(...xs);
const tone = (poly: P[], angle: number, gap: number, w: number, alpha: number, seed: number, per = 800): Mark[] => sideMarks(poly, { angle, gap, w, alpha, seed, per });
const dark = (seed: number, R: P[], a = 0.2): Step[] => [
  { o: STUMP(14), m: [...sideMarks(R, { angle: 0.3, gap: 8, w: 34, alpha: a, seed, per: 2200 }), ...sideMarks(R, { angle: -0.4, gap: 9, w: 34, alpha: a, seed: seed + 2, per: 2200 })] },
  { o: STUMP(10), m: zigzag(bounds(R), 40, 40, seed + 4, 0.2).map((r) => rubMark(r, 70, a * 0.5, INK, R, 2800)) },
];
const lift = (x: number, y: number, r: number, seed: number, glow = 1.5): Step[] => [
  { o: ERASE(0.2, 10), m: [rubMark(spiral(x, y, 4, r * glow, 3, seed + 1), 24, 1)] },
  { o: ERASE(0.9, 2.2), m: [rubMark(spiral(x, y, 2, Math.max(4, r - 6), 3.6, seed), 14, 1)] },
];
const eraseAll = (seed: number, region: P[] = ALL, alpha = 0.9): Step[] => [
  { o: { blend: "destination-out" as GlobalCompositeOperation, alpha, textures: ["ce_blend"], blur: 7 }, m: zigzag(bounds(region), 26, 34, seed, 0.35).map((r) => rubMark(r, 52, 1, INK, region, 3200)) },
  { o: { blend: "destination-out" as GlobalCompositeOperation, alpha: alpha * 0.85, textures: ["ce_blend"], blur: 7 }, m: zigzag(bounds(region), 30, 34, seed + 1, -0.5).map((r) => rubMark(r, 52, 1, INK, region, 3200)) },
];

// ---------------------------------------------------------------- people, with no faces drawn
const figure = (x: number, y: number, k: number, seed: number): Mark[] => [
  sk([[x - 7 * k, y], [x - 8 * k, y - 38 * k], [x - 6 * k, y - 76 * k]], 11 * k, 8 * k, 0.95, seed, { rough: 0.4 }, 0.2, 260),
  sk([[x + 7 * k, y], [x + 8 * k, y - 38 * k], [x + 6 * k, y - 76 * k]], 11 * k, 8 * k, 0.95, seed + 1, { rough: 0.4 }, 0.2, 260),
  sk([[x, y - 70 * k], [x + k, y - 112 * k], [x, y - 140 * k]], 26 * k, 22 * k, 0.95, seed + 2, { rough: 0.5 }, 0.3, 300),
  sk([[x - 14 * k, y - 132 * k], [x - 20 * k, y - 100 * k], [x - 16 * k, y - 72 * k]], 8 * k, 6 * k, 0.9, seed + 3, { rough: 0.4 }, 0.2, 260),
  sk([[x + 14 * k, y - 132 * k], [x + 20 * k, y - 100 * k], [x + 17 * k, y - 74 * k]], 8 * k, 6 * k, 0.9, seed + 4, { rough: 0.4 }, 0.2, 260),
  blobM(x, y - 156 * k, 16 * k, 18 * k, seed + 5),
];
const arms = (x: number, y: number, k: number, seed: number): Mark[] => [
  sk([[x - 14 * k, y - 132 * k], [x - 44 * k, y - 190 * k], [x - 60 * k, y - 222 * k]], 7 * k, 4 * k, 0.9, seed, {}, 0.2, 260),
  sk([[x + 14 * k, y - 132 * k], [x + 44 * k, y - 190 * k], [x + 60 * k, y - 222 * k]], 7 * k, 4 * k, 0.9, seed + 1, {}, 0.2, 260),
];
const beggar = (x: number, y: number, k: number, seed: number): Mark[] => [...figure(x, y, k, seed), ...arms(x, y, k, seed + 9)];
const kneel = (x: number, y: number, k: number, seed: number): Mark[] => [
  blobM(x, y - 124 * k, 13 * k, 15 * k, seed),
  sk([[x, y - 104 * k], [x - 4 * k, y - 44 * k]], 14 * k, 10 * k, 0.92, seed + 1, {}, 0.2, 260),
  sk([[x - 4 * k, y - 44 * k], [x + 46 * k, y - 8 * k], [x + 78 * k, y - 6 * k]], 12 * k, 8 * k, 0.9, seed + 2, {}, 0.2, 260),
  sk([[x, y - 90 * k], [x - 26 * k, y - 62 * k], [x - 40 * k, y - 34 * k]], 8 * k, 5 * k, 0.9, seed + 3, {}, 0.2, 260),
];
const lying = (x: number, y: number, len: number, seed: number): Mark[] => [
  sk([[x - len / 2, y], [x + len / 2, y]], 26, 18, 0.95, seed, { rough: 0.8 }, 0.3, 400),
  blobM(x - len / 2 - 16, y - 2, 22, 17, seed + 1),
];
const horse = (x: number, y: number, seed: number, S = 1.7): Mark[] => [
  blobM(x, y, 84 * S, 34 * S, seed, 0.9),
  sk([[x + 60 * S, y - 22 * S], [x + 104 * S, y - 74 * S]], 13 * S, 9 * S, 0.9, seed + 1, {}, 0.2, 260),
  blobM(x + 118 * S, y - 84 * S, 22 * S, 15 * S, seed + 2),
  ...[-58, -22, 32, 66].map((dx, i) => sk([[x + dx * S, y + 24 * S], [x + (dx - 6) * S, y + 96 * S]], 9 * S, 6 * S, 0.9, seed + 3 + i, {}, 0.2, 260)),
  ...rider(x - 6 * S, y - 30 * S, 0.9 * S, seed + 10),
];
// a rider seated astride: torso upright over the horse's back, the near leg bent down its flank, hands forward on the reins
function rider(hx: number, hy: number, k: number, seed: number): Mark[] { return [
  sk([[hx, hy], [hx + 3 * k, hy - 34 * k], [hx + 5 * k, hy - 64 * k]], 15 * k, 11 * k, 0.92, seed, {}, 0.2, 260),
  blobM(hx + 7 * k, hy - 86 * k, 16 * k, 18 * k, seed + 1),
  sk([[hx, hy], [hx + 26 * k, hy + 22 * k], [hx + 18 * k, hy + 66 * k]], 11 * k, 7 * k, 0.9, seed + 2, { rough: 0.4 }, 0.2, 260),
  sk([[hx + 5 * k, hy - 56 * k], [hx + 30 * k, hy - 32 * k], [hx + 58 * k, hy - 36 * k]], 7 * k, 5 * k, 0.9, seed + 3, {}, 0.2, 260),
]; }
const ringOf = (cx: number, cy: number, rx: number, n: number, k: number, seed: number): Mark[] =>
  flat(Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU; return figure(cx + Math.cos(a) * rx, cy + Math.sin(a) * rx * 0.45, k, seed + i * 6); }));

// the temple: a stepped pyramid with its shrine on top, at scale s
const pyramid = (cx: number, base: number, s: number, seed: number): Mark[] => {
  const LV: [number, number, number, number][] = [[-170, -40, 170, 0], [-130, -100, 130, -40], [-90, -150, 90, -100], [-60, -200, 60, -150], [-36, -240, 36, -200]];
  return [
    ...LV.map(([x0, y0, x1, y1], i) => box(rect(cx + x0 * s, base + y0 * s, cx + x1 * s, base + y1 * s), 5, 0.9, seed + i)),
    sk([[cx, base - 240 * s], [cx, base - 290 * s]], 4, 3, 0.9, seed + 9),
  ];
};

// ---------------------------------------------------------------- the scenes
type Scene = { len: number; text: string; dark?: boolean; draw: () => Step[]; live?: [number, number, number] };
const RAW: Scene[] = [
  { len: 330, dark: true, text: "Imagine attending a sacred\ncelebration, surrounded by music,\ndancing, and hundreds of people,\ncompletely unaware that you are\nabout to become the victim of\na horrific massacre.", live: [540, 1080, 300],
    draw: () => [...dark(51, ALL, 0.08), { o: COMP, m: [...ringOf(540, 1080, 300, 14, 0.85, 60), blobM(540, 1080, 46, 30, 80), ringM(540, 1080, 90, 60, 81, 0.5, 2.2)] }] },
  { len: 270, text: "In 1520, the Aztec capital of\nTenochtitlan was one of the most\nmagnificent cities in the world.",
    draw: () => [
      { o: VINE, m: tone(rect(-40, 1200, 1120, 1720), 0.02, 9, 16, 0.12, 110, 1200) },
      { o: COMP, m: [
        ...pyramid(540, 1040, 1, 120),
        sk([[-20, 1220], [400, 1100]], 7, 6, 0.9, 130, { rough: 0.8 }, 0.4, 600),
        sk([[1100, 1220], [680, 1100]], 7, 6, 0.9, 131, { rough: 0.8 }, 0.4, 600),
        ...[60, 148, 236, 324, 412, 500, 588, 676, 764, 852, 940].map((x, i) => box(rect(x, 1190, x + 42, 1232), 4, 0.85, 140 + i)),
      ] },
    ] },
  { len: 240, text: "But its people were living under\nthe growing threat of\nSpanish conquistadors.",
    draw: () => [
      { o: VINE, m: [...pyramid(540, 1040, 0.5, 150), ...tone(rect(-40, 1200, 1120, 1720), 0.02, 9, 16, 0.1, 151, 1200)] },
      { o: COMP, m: [
        sk([[-20, 1220], [400, 1100]], 7, 6, 0.9, 160, { rough: 0.8 }, 0.4, 600),
        sk([[1100, 1220], [680, 1100]], 7, 6, 0.9, 161, { rough: 0.8 }, 0.4, 600),
        ...[120, 300, 760, 920].flatMap((x, i) => [
          ...figure(x, 1250, 0.5, 170 + i * 9),
          sk([[x + 10, 1250 - 100], [x + 60, 1250 - 210]], 4, 3, 0.9, 175 + i, {}, 0.2, 260),
        ]),
      ] },
    ] },
  { len: 330, text: "During a religious festival known\nas Toxcatl, Aztec nobles, priests,\nwarriors, and musicians gathered\nto honor their gods.", live: [540, 1360, 260],
    draw: () => [
      { o: COMP, m: pyramid(540, 1040, 1, 200) },
      { o: VINE, m: tone(rect(180, 1300, 900, 1600), 0.04, 8, 12, 0.14, 210, 1200) },
      { o: COMP, m: [
        ...ringOf(540, 1360, 230, 12, 0.55, 220),
        blobM(470, 1200, 26, 20, 240), sk([[470, 1222], [470, 1300]], 5, 4, 0.9, 241),
        ringM(540, 1360, 260, 180, 242, 0.4, 2),
      ] },
    ] },
  { len: 210, dark: true, text: "What should have been a sacred\ncelebration became a nightmare.",
    draw: () => [
      ...dark(401, ALL, 0.06),
      { o: VINE, m: pyramid(540, 1040, 0.8, 410) },
      { o: COMP, m: [
        ...lying(420, 1420, 160, 420), ...lying(700, 1480, 140, 430), ...lying(560, 1330, 120, 440),
        sk(arcPts(540, 1360, 200, 200, 0.3, Math.PI - 0.3, 24), 4, 3, 0.7, 450, {}, 0.3, 500),
        sk(arcPts(540, 1360, 200, 200, Math.PI + 0.3, TAU - 0.3, 24), 4, 3, 0.7, 451, {}, 0.3, 500),
      ] },
    ] },
  { len: 270, text: "Pedro de Alvarado, a Spanish\ncommander, ordered a massacre\nof the assembled Aztecs.",
    draw: () => [
      { o: STUMP(12), m: sideMarks(rect(100, 900, 1000, 1500), { angle: 0.2, gap: 9, w: 26, alpha: 0.12, seed: 500, per: 1800 }) },
      { o: COMP, m: [
        ...horse(560, 1330, 510),
        box(rect(170, 1000, 230, 1400), 6, 0.9, 520),
        sk([[170, 1000], [300, 1000]], 5, 4, 0.9, 521, {}, 0.3, 500),
        box(rect(860, 1000, 920, 1400), 6, 0.9, 522),
      ] },
    ] },
  { len: 210, text: "Many of the victims were unarmed.",
    draw: () => [
      { o: COMP, m: [
        ...lying(180, 1220, 140, 600), ...lying(420, 1260, 160, 610), ...lying(680, 1200, 130, 620),
        ...lying(860, 1330, 150, 630), ...lying(300, 1420, 150, 640), ...lying(600, 1460, 170, 650),
      ] },
      { o: VINE, m: tone(rect(120, 1150, 960, 1500), 0.1, 10, 12, 0.12, 660, 1200) },
    ] },
  { len: 300, text: "Historical accounts describe\ndesperate people begging for mercy,\nand families discovering that their\nloved ones had been slaughtered.",
    draw: () => [
      { o: STUMP(10), m: sideMarks(rect(100, 1300, 980, 1500), { angle: 0.1, gap: 9, w: 24, alpha: 0.1, seed: 700, per: 1800 }) },
      { o: COMP, m: [
        ...beggar(200, 1400, 0.7, 710), ...beggar(380, 1380, 0.7, 720), ...beggar(560, 1420, 0.7, 730),
        ...beggar(740, 1390, 0.7, 740), ...beggar(900, 1410, 0.7, 750),
        ...kneel(260, 1200, 0.9, 790), ...lying(520, 1220, 200, 800), ...figure(800, 1200, 0.45, 810),
      ] },
    ] },
  { len: 210, dark: true, text: "The sacred celebration had become\na scene of unimaginable horror.",
    draw: () => [
      ...dark(811, ALL, 0.07),
      { o: COMP, m: [...lying(330, 1280, 240, 820), ...lying(700, 1400, 200, 830), ...lying(560, 1180, 160, 840)] },
      { o: VINE, m: tone(rect(200, 1140, 900, 1480), 0.1, 12, 10, 0.1, 845, 1200) },
    ] },
  { len: 150, dark: true, text: "But why did Alvarado\norder the massacre?",
    draw: () => [...dark(901, ALL, 0.05), ...lift(540, 1000, 80, 910)] },
  { len: 330, text: "Spanish accounts claimed the Aztecs\nwere preparing an uprising.\nIndigenous accounts portrayed an\nunprovoked act of brutality.\nSome also blamed\nSpanish greed for gold.",
    draw: () => [
      { o: VINE, m: [...tone(rect(120, 700, 500, 1200), 0.3, 6, 10, 0.16, 1010, 700), ...tone(rect(580, 700, 960, 1200), -0.3, 6, 10, 0.16, 1020, 700)] },
      { o: COMP, m: [
        box(rect(120, 700, 500, 1200), 6, 0.9, 1030), box(rect(580, 700, 960, 1200), 6, 0.9, 1040),
        sk([[540, 640], [540, 1260]], 4, 4, 0.8, 1050),
        sk([[260, 800], [260, 1100]], 4, 3, 0.9, 1060), sk([[220, 800], [300, 800]], 4, 3, 0.9, 1061),
        ...figure(300, 1120, 0.45, 1090),
        blobM(770, 920, 40, 40, 1070, 0.8),
        ...figure(770, 1120, 0.45, 1080),
      ] },
    ] },
  { len: 150, text: "The exact motive remains disputed.",
    draw: () => [
      { o: STUMP(12), m: zigzag(bounds(rect(100, 680, 980, 1220)), 28, 30, 1110, 0.2).map((r) => rubMark(r, 40, 0.1, INK, rect(100, 680, 980, 1220), 2400)) },
      { o: VINE, m: [box(rect(140, 720, 520, 1220), 3, 0.35, 1120), box(rect(560, 720, 940, 1220), 3, 0.35, 1121)] },
    ] },
  { len: 240, text: "News of the massacre spread through\nTenochtitlan, igniting a rebellion\nagainst the Spanish occupiers.",
    draw: () => [
      { o: VINE, m: tone(rect(-40, 1300, 1120, 1720), 0.05, 9, 12, 0.12, 1210, 1000) },
      { o: COMP, m: flat(Array.from({ length: 14 }, (_, i) => beggar(80 + ((i * 73) % 860), 1280 + ((i * 41) % 260), 0.55, 1230 + i * 5))) },
      { o: STUMP(14), m: [rubMark(spiral(540, 760, 30, 200, 2.2, 1300), 70, 0.12)] },
    ] },
  { len: 240, text: "The violence fed a devastating\nconflict that would destroy the\nAztec capital in 1521.",
    draw: () => [
      { o: COMP, m: [
        ...Array.from({ length: 15 }, (_, i) => { const x = 60 + i * 66, h = 80 + ((i * 97) % 200); return box(rect(x, 1380 - h, x + 56, 1380), 5, 0.9, 1320 + i); }),
        sk([[-20, 1380], [1100, 1380]], 4, 4, 0.8, 1340, { rough: 1 }, 0.4, 900),
      ] },
      { o: STUMP(12), m: [rubMark(spiral(640, 820, 30, 260, 2, 1330), 70, 0.1)] },
      ...lift(640, 1290, 110, 1340, 1.3),
    ] },
  { len: 300, dark: true, text: "What makes this story disturbing:\nthese people gathered to celebrate\ntheir faith, unaware that their festival\nwould become one of the darkest events\nof the Spanish conquest.",
    draw: () => [
      ...dark(1401, ALL, 0.07),
      { o: COMP, m: [...pyramid(540, 1200, 0.45, 1410), ...ringOf(540, 1300, 130, 10, 0.45, 1420)] },
      { o: VINE, m: tone(rect(200, 1000, 880, 1500), 0.1, 10, 10, 0.1, 1450, 800) },
    ] },
  { len: 240, text: "Today, historians remember this\natrocity as the Toxcatl Massacre,\nalso known as the Massacre in the\nGreat Temple.",
    draw: () => [
      { o: COMP, m: pyramid(540, 1260, 1.25, 1510) },
      { o: VINE, m: tone(rect(-40, 1300, 1120, 1720), 0.04, 9, 14, 0.12, 1520, 1100) },
      ...lift(540, 560, 70, 1530, 1.5),
    ] },
  { len: 300, dark: true, text: "And the most terrifying part?\n\nThis isn't an ancient horror legend.\nIt actually happened.",
    draw: () => [...dark(1601, ALL, 0.07), ...lift(540, 900, 140, 1610, 1.1)] },
];

// lengths scaled so the whole film is END frames (about 2 minutes)
// each scene as long as its narration (measured), never shorter than its drawn length
const LENS = [399, 303, 198, 291, 174, 225, 174, 302, 193, 138, 464, 139, 259, 326, 430, 299, 248];
const END = LENS.reduce((a, b) => a + b, 0), N = END + HOLD;
const STARTS = LENS.map((_, i) => LENS.slice(0, i).reduce((a, b) => a + b, 0));
const sceneAt = (f: number): number => { let k = 0; for (let j = 0; j < STARTS.length; j++) if (f >= STARTS[j]) k = j; return k; };

// ---------------------------------------------------------------- the passes: each scene erases the last, then draws
type Pass = { id: string; a: number; b: number; steps: () => Step[] };
const PASS_LIST: Pass[] = (() => {
  // each scene: [erase the last scene], draw this one, then HOLD it so it can be read (about 40% of the scene)
  const out: Pass[] = [];
  RAW.forEach((s, i) => {
    const a = STARTS[i], L = LENS[i], E = i === 0 ? 0 : Math.round(L * 0.16), D = Math.round((L - E) * 0.6);
    if (E) out.push({ id: `e${i}`, a, b: a + E, steps: () => eraseAll(500 + i * 13) });
    out.push({ id: `s${i}`, a: a + E, b: a + E + D, steps: s.draw });
    out.push({ id: `h${i}`, a: a + E + D, b: a + L, steps: () => [] });
  });
  return out;
})();
(() => { let t = 0; for (const p of PASS_LIST) { if (p.a !== t || p.b <= p.a) throw new Error(`toxcatl: pass ${p.id} runs ${p.a}-${p.b}, expected ${t}`); t = p.b; } if (t !== END) throw new Error(`toxcatl: passes end at ${t}, expected ${END}`); })();

const DW = (env: Env) => Math.round(env.W * env.scale), DH = (env: Env) => Math.round(env.H * env.scale);
const copyInto = (dst: Layer, src: Layer | null) => { const c = dst.ctx; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; c.clearRect(0, 0, 8192, 8192); if (src) c.drawImage(src.canvas as CanvasImageSource, 0, 0); };
const sheetGfx = (L: Layer, env: Env) => new Gfx(L.ctx, env, 0, CHAR_M);
const stateAt = (env: Env, i: number): Layer | null => {
  if (i < 0) return null;
  const key = `tx:state:${i}:${env.scale}:${env.W}x${env.H}`, hit = env.cache.get(key) as Layer | undefined; if (hit) return hit;
  const prev = stateAt(env, i - 1), L = env.canvas(DW(env), DH(env)); copyInto(L, prev);
  runPass(sheetGfx(L, env), PASS_LIST[i].steps(), 1);
  env.cache.set(key, L); env.cache.delete(`tx:state:${i - 3}:${env.scale}:${env.W}x${env.H}`);
  return L;
};
const passProgress = (f: number, a: number, b: number) => clamp((f - a) / ((b - a) * 0.88));

// ---------------------------------------------------------------- words
let fontOn = false;
const ensureFont = () => {
  if (fontOn) return; fontOn = true;
  const g = globalThis as unknown as { FontFace?: new (f: string, s: ArrayBuffer, d?: Record<string, string>) => { load(): Promise<unknown> }; document?: { fonts: { add(f: unknown): void } } };
  if (!g.FontFace || !g.document) return;
  const bin = atob(LORA_BOLD), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  const face = new g.FontFace("ToxcatlLora", u8.buffer, { weight: "1 1000", style: "normal" }); g.document.fonts.add(face); void face.load();
};
ensureFont();
const typed = (ctx: Ctx, env: Env, text: string, cx: number, y0: number, px: number, lh: number, chars: number, light: boolean, alpha = 1) => {
  const k = env.scale; let used = 0; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = alpha; ctx.textBaseline = "alphabetic"; ctx.textAlign = "left"; ctx.font = `700 ${px * k}px "ToxcatlLora", Georgia, serif`;
  text.split("\n").forEach((ln, i) => { const part = ln.slice(0, Math.max(0, chars - used)); used += ln.length + 1; if (!part) return;
    const x = cx * k - ctx.measureText(ln).width / 2, y = (y0 + i * lh) * k;
    ctx.lineJoin = "round"; ctx.lineWidth = 9 * k; ctx.strokeStyle = light ? "rgba(27,25,23,0.9)" : "rgba(236,229,213,0.9)"; ctx.strokeText(part, x, y);
    ctx.fillStyle = light ? CREAM : INK; ctx.fillText(part, x, y); });
  ctx.restore();
};
const drawWords = (ctx: Ctx, f: number, env: Env) => {
  if (f >= END) return;
  const i = sceneAt(f), s = RAW[i], rate = s.text.replace(/\n/g, "").length / (0.7 * LENS[i]);
  typed(ctx, env, s.text, 540, 170, 50, 62, Math.floor((f - STARTS[i]) * rate), !!s.dark);
};

// ---------------------------------------------------------------- motion that is a pure function of the frame
const drawMotes = (ctx: Ctx, f: number, env: Env) => {
  const k = env.scale, r = rng(4242), onDark = f < END && !!RAW[sceneAt(f)].dark;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = onDark ? CREAM : INK;
  for (let i = 0; i < 60; i++) { const x0 = r() * W, y0 = 520 + r() * 980, sx = (r() - 0.5) * 0.8, sy = -0.45 - r() * 0.6, ph = r() * 6.3, rad = 2.2 + r() * 2.4;
    const x = ((x0 + sx * f + Math.sin(f * 0.03 + ph) * 18) % W + W) % W, y = 520 + ((((y0 - 520) + sy * f) % 980) + 980) % 980;
    ctx.globalAlpha = onDark ? 0.4 : 0.28; ctx.beginPath(); ctx.arc(x * k, y * k, rad * k, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
};
const drawDrum = (ctx: Ctx, f: number, env: Env) => {
  if (f >= END) return;
  const i = sceneAt(f), live = RAW[i].live; if (!live) return;
  const [cx, cy, r] = live, k = env.scale, t0 = (f - STARTS[i]) / 60;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.strokeStyle = RAW[i].dark ? CREAM : INK; ctx.lineWidth = 2.4 * k;
  for (let j = 0; j < 3; j++) { const t = ((t0 + j / 3) % 1); ctx.globalAlpha = 0.35 * (1 - t); ctx.beginPath(); ctx.ellipse(cx * k, cy * k, (r * (0.82 + 0.25 * t)) * k, (r * 0.45 * (0.82 + 0.25 * t)) * k, 0, 0, Math.PI * 2); ctx.stroke(); }
  ctx.restore();
};

export const drawToxcatl = (ctx: Ctx, f: number, env: Env) => {
  let sheet: Layer | null;
  if (f >= END) sheet = stateAt(env, PASS_LIST.length - 1);
  else {
    const i = PASS_LIST.findIndex((p) => f >= p.a && f < p.b), p = passProgress(f, PASS_LIST[i].a, PASS_LIST[i].b);
    const wkey = `tx:work:${env.scale}:${env.W}x${env.H}`; let work = env.cache.get(wkey) as Layer | undefined; if (!work) { work = env.canvas(DW(env), DH(env)); env.cache.set(wkey, work); }
    copyInto(work, stateAt(env, i - 1));
    if (p > 0) runPass(sheetGfx(work, env), PASS_LIST[i].steps(), p);
    sheet = work;
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = CREAM; ctx.fillRect(0, 0, DW(env), DH(env));
  const g = new Gfx(ctx, env, 0, CHAR_M);
  g.paper("ce_sheet", 0.22);
  if (sheet) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(sheet.canvas as CanvasImageSource, 0, 0); ctx.restore(); }
  g.paper("paper", 0.16);
  g.vignette("rgba(120,100,80,0.10)");
  drawMotes(ctx, f, env);
  drawDrum(ctx, f, env);
  drawWords(ctx, f, env);
};

export const toxcatl: Film = {
  meta: { title: "The massacre of the Aztec nobles · charcoal", W, H, fps: FPS, bpm: 60, durationFrames: N, poster: 1700, kind: "drawing", holds: [[END, N, "the final card, held"]] },
  assets: { images: {} },
  shots: [{ id: "toxcatl", start: 0, end: N, draw: drawToxcatl }],
};
void rng; void clamp;
