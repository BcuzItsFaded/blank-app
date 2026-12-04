import { Gfx, rng, type Ctx, type Env, type Layer, type Medium, type P } from "./core";
import type { Film } from "./film";
import { blob, bounds, clamp, fillShape, lerp, polyLen, resample, smooth } from "./gallery";
import { COMP, ERASE, INK, STUMP, VINE, dur, noiseAt, rubMark, runPass, sideMarks, spiral, stick, zigzag, type Mark, type Step } from "./charcoalErasureKit";
import { LORA_BOLD } from "./loraBold";

// THE CROCODILE THAT ATE DINOSAURS · charcoal, erased and redrawn, 9:16, 30 s, silent, captioned.
//
// MEDIUM: vine and compressed charcoal on heavy cream rag, a paper stump for tone, a kneaded
// eraser that lifts light back out (eyes, teeth, bone highlights, a sun) and erases a whole
// scene so the next is drawn on the grey ghost of the last.
// ORDER: tone, bank and reeds, the small figure, water, then the head rising. Rub it all out,
// draw the old world over the ghost. Rub that out, draw the animal at scale beside a bus. Rub it
// out, draw a bone with the bite in it. Rub it out, a dinosaur drinking, something under the
// water. Darkness stumped in from the edges. Rub it out. The same calm river, and two eyes.
// SUBJECT: Deinosuchus (a giant alligatoroid), drawn from the published reconstructions: a very
// long broad snout, nostrils on a raised bump, eyes on bony ridges, a long tooth row with the
// biggest teeth up front, osteoderm-ridged back, short legs, a tail as long as the body.
// PALETTE: one warm black on cream. LIGHT: a pale sun upper right, lifted from the sky tone.
// MOTION GRAMMAR: every change is a hand: strokes grow, tone arrives drag by drag, the eraser
// travels its zigzags. Captions are typed on; nothing fades but the ripples in the last seconds.

const W = 1080, H = 1920, FPS = 30, N = 900, HOLD = 30, HZ = 860;
const CHAR_M: Medium = { nib: 1, taper: 1, pressure: 0.6, retrace: false, wobble: 1, rough: 1 };
const SKY: P[] = [[-50, 520], [1130, 520], [1130, HZ + 4], [-50, HZ + 4]];
const RIVER: P[] = [[-50, HZ - 2], [1130, HZ - 2], [1130, 1400], [-50, 1400]];
const ALL: P[] = [[-60, 380], [1140, 380], [1140, 1720], [-60, 1720]];
const rag = (seed: number) => (x: number, y: number) => y > 600 + 90 * noiseAt(seed, x, 0, 0.012) && y < 1480 - 70 * noiseAt(seed + 1, x, 0, 0.012);
const WATERLINE = 1210;

// ---------------------------------------------------------------- small helpers
const sk = (c: P[], w0: number, w1: number, a: number, seed: number, o: { rough?: number; ends?: number } = {}, base = 0.2, per = 500): Mark => ({ t: dur(polyLen(c), base, per), d: (g, p) => stick(g, c, w0, w1, a, seed, p, o) });
const fl = (pts: P[], a: number, t = 0.4): Mark => ({ t, d: (g, p) => { if (p > 0) fillShape(g, pts, INK, a * Math.min(1, p * 2)); } });
const tone = (poly: P[], angle: number, gap: number, w: number, alpha: number, seed: number, per = 800): Mark[] => sideMarks(poly, { angle, gap, w, alpha, seed, per });
const xf = (o: P, rot: number, k: number) => { const c = Math.cos(rot), s = Math.sin(rot); return (p: P): P => [o[0] + (p[0] * c - p[1] * s) * k, o[1] + (p[0] * s + p[1] * c) * k]; };
const RUB = (alpha: number) => ({ blend: "destination-out" as GlobalCompositeOperation, alpha, textures: ["ce_blend"], blur: 7 });
const eraseAll = (seed: number, region: P[] = ALL, alpha = 0.93): Step[] => [
  { o: RUB(alpha), m: zigzag(bounds(region), 26, 34, seed, 0.35).map((r) => rubMark(r, 52, 1, INK, region, 3200)) },
  { o: RUB(alpha * 0.8), m: zigzag(bounds(region), 30, 34, seed + 1, -0.5).map((r) => rubMark(r, 52, 1, INK, region, 3200)) },
];
const sunLift = (x: number, y: number, r: number, seed: number): Step[] => [
  { o: ERASE(0.18, 10), m: [rubMark(spiral(x, y, 4, r * 1.5, 3, seed + 1), 24, 1)] },
  { o: ERASE(0.88, 2.2), m: [rubMark(spiral(x, y, 2, r - 6, 3.6, seed), 14, 1)] },
];
const tri = (a: P, b: P, c: P, t = 0.05): Mark => ({ t, d: (g, p) => { if (p > 0) fillShape(g, [a, b, c], INK, 1); } });
const ring = (cx: number, cy: number, rx: number, ry: number, seed: number, a = 0.5, w = 2.2): Mark => { const pts: P[] = Array.from({ length: 41 }, (_, i) => { const t = (i / 40) * Math.PI * 2 + 0.3; return [cx + Math.cos(t) * rx, cy + Math.sin(t) * ry] as P; }); return sk(pts, w, w * 0.6, a, seed, { rough: 0.8 }, 0.15, 420); };

// ---------------------------------------------------------------- the animal (local coordinates, snout tip at 0,0, head left)
const HEAD_TOP: P[] = [[0, 0], [10, -16], [34, -27], [60, -14], [130, -10], [190, -22], [225, -50], [270, -58], [330, -44], [400, -18], [440, 10]];
const BODY_TOP: P[] = [[440, 10], [520, -8], [620, -14], [760, -4], [880, 8], [980, 24], [1060, 52], [1130, 84]];
const BODY_BOT: P[] = [[1130, 86], [1020, 62], [900, 54], [800, 68], [700, 98], [600, 106], [500, 92], [440, 62]];
const HEAD_BOT: P[] = [[440, 62], [420, 60], [340, 78], [240, 60], [130, 40], [40, 34], [6, 24], [0, 0]];
const MOUTH: P[] = [[4, 12], [60, 22], [130, 30], [200, 42], [290, 58], [350, 66]];
const EYE: P = [262, -41];
const NOSTRIL: P = [31, -21];
const headPoly = (): P[] => smooth([...HEAD_TOP, ...HEAD_BOT], true, 6);
const fullPoly = (): P[] => smooth([...HEAD_TOP, ...BODY_TOP, ...BODY_BOT, ...HEAD_BOT], true, 6);
const teethOf = (T: (p: P) => P, k: number, seed: number): Mark[] => {
  const r = rng(seed), m = resample(smooth(MOUTH, false, 8), 22), out: Mark[] = [];
  m.forEach((q, i) => { const big = 1 - Math.abs(i / 21 - 0.22) * 1.3, len = (10 + 18 * clamp(big)) * (0.85 + r() * 0.3), up = i % 2 === 0;
    const dir = up ? 1 : -1, off = up ? 0 : -3, w = 4.6 + 2.4 * clamp(big);
    out.push(tri(T([q[0] - w, q[1] + off]), T([q[0] + w, q[1] + off]), T([q[0] + (r() - 0.5) * 3, q[1] + off + dir * len]), 0.05)); });
  void k; return out;
};
// the body ridge: little raised plates along the back (osteoderms), a stroke each, bigger toward the shoulders
const scutes = (T: (p: P) => P, from: number, to: number, seed: number): Mark[] => {
  const top = resample(smooth([...HEAD_TOP.slice(6), ...BODY_TOP], false, 8), 60), r = rng(seed), out: Mark[] = [];
  top.forEach((q, i) => { if (q[0] < from || q[0] > to || i % 2) return; const h = 9 + r() * 5; out.push(sk([T([q[0] - 5, q[1] + 3]), T([q[0], q[1] - h]), T([q[0] + 6, q[1] + 3])], 3.6, 1.4, 0.8, seed + i, { rough: 0.5 }, 0.08, 300)); });
  return out;
};
const crocHead = (o: P, rot: number, k: number, seed: number): { steps: Step[]; teeth: Step[] } => {
  const T = xf(o, rot, k), poly = headPoly().map(T), upper = smooth(HEAD_TOP, false, 8).map(T), lower = smooth([...HEAD_BOT].reverse(), false, 8).map(T);
  const mouth = smooth(MOUTH, false, 8).map(T), ey = T(EYE), no = T(NOSTRIL);
  const shade = smooth([[120, 36], [240, 56], [340, 74], [420, 58]], false, 8).map(T);
  return {
    steps: [
      { o: VINE, m: [...tone(poly, -0.25, 6, 11, 0.34, seed, 650), ...tone(poly, 0.9, 7, 9, 0.18, seed + 1, 650)] },
      { o: COMP, m: [sk(upper, 5, 3, 0.9, seed + 2, { rough: 0.9, ends: 0.04 }, 0.3, 380), sk(lower, 5, 3, 0.9, seed + 3, { rough: 0.9 }, 0.3, 380), sk(mouth, 4.6, 3, 0.95, seed + 4, { rough: 0.5 }, 0.3, 380), sk(shade, 22 * k, 6, 0.55, seed + 5, { rough: 1.6 }, 0.3, 360),
        { t: 0.3, d: (g, p) => { if (p > 0) { fillShape(g, smooth([[EYE[0] - 14, EYE[1] + 2], [EYE[0], EYE[1] - 10], [EYE[0] + 15, EYE[1] + 1], [EYE[0], EYE[1] + 9]], true, 5).map(T), INK, 0.95); } } },
        { t: 0.2, d: (g, p) => { if (p > 0) fillShape(g, blob(no[0], no[1], 7 * k, 5 * k, seed + 8, 0.2, 10), INK, 0.95); } }] },
    ],
    teeth: [
      { o: ERASE(0.96, 0.5), m: teethOf(T, k, seed + 9) },
      { o: ERASE(0.8, 1.2), m: [rubMark(spiral(ey[0] + 3 * k, ey[1] - 2 * k, 1, 4.5 * k, 1.3, seed + 12), 3.2 * k, 1), rubMark(spiral(no[0] - 2 * k, no[1] - 3 * k, 1, 3 * k, 1.2, seed + 13), 2.4 * k, 1)] },
    ],
  };
};
const crocFull = (o: P, rot: number, k: number, seed: number): { lay: Step[]; hard: Step[]; lift: Step[] } => {
  const T = xf(o, rot, k), poly = fullPoly().map(T), h = crocHead(o, rot, k, seed);
  const back = smooth([...HEAD_TOP.slice(5), ...BODY_TOP], false, 8).map(T), belly = smooth([...BODY_BOT, [440, 62]], false, 8).map(T);
  const legs: Mark[] = [[560, 98, 36], [850, 66, 30]].map(([x, y, w], i) => sk([T([x, y - 4]), T([x - 12, y + 36]), T([x - 34, y + 56])], w * k, 12 * k, 0.9, seed + 20 + i, { rough: 1 }, 0.3, 320));
  return {
    lay: [{ o: VINE, m: [...tone(poly, -0.18, 7, 12, 0.3, seed, 900), ...tone(poly, 0.7, 8, 10, 0.2, seed + 1, 900)] }, h.steps[0]],
    hard: [{ o: COMP, m: [sk(back, 6, 3.4, 0.9, seed + 30, { rough: 1 }, 0.4, 520), sk(belly, 5, 2.5, 0.88, seed + 31, { rough: 1 }, 0.4, 520), ...legs, ...scutes(T, 440, 1100, seed + 40)] }],
    lift: [...h.teeth, { o: ERASE(0.5, 2.4), m: [rubMark(smooth([[480, -2], [640, -8], [800, 2], [940, 18]], false, 8).map(T), 14 * k, 1)] }],
  };
};

// ---------------------------------------------------------------- landscape pieces
const reeds = (x0: number, x1: number, y: number, n: number, hmax: number, seed: number): Mark[] => {
  const r = rng(seed), out: Mark[] = [];
  for (let i = 0; i < n; i++) { const x = lerp(x0, x1, r()), h = hmax * (0.4 + r() * 0.6), lean = (r() - 0.5) * 40; out.push(sk([[x, y + r() * 8], [x + lean * 0.4, y - h * 0.5], [x + lean, y - h]], 3.2, 0.9, 0.85, seed + i, { rough: 0.5 }, 0.08, 420)); }
  return out;
};
const figure = (x: number, y: number, k: number, seed: number): Mark[] => [
  sk([[x - 7 * k, y], [x - 8 * k, y - 38 * k], [x - 6 * k, y - 76 * k]], 11 * k, 8 * k, 0.95, seed, { rough: 0.4 }, 0.2, 260),
  sk([[x + 7 * k, y], [x + 8 * k, y - 38 * k], [x + 6 * k, y - 76 * k]], 11 * k, 8 * k, 0.95, seed + 1, { rough: 0.4 }, 0.2, 260),
  sk([[x, y - 70 * k], [x + 1 * k, y - 112 * k], [x, y - 140 * k]], 26 * k, 22 * k, 0.95, seed + 2, { rough: 0.5 }, 0.3, 300),
  sk([[x - 14 * k, y - 132 * k], [x - 20 * k, y - 100 * k], [x - 16 * k, y - 72 * k]], 8 * k, 6 * k, 0.9, seed + 3, { rough: 0.4 }, 0.2, 260),
  sk([[x + 14 * k, y - 132 * k], [x + 20 * k, y - 100 * k], [x + 17 * k, y - 74 * k]], 8 * k, 6 * k, 0.9, seed + 4, { rough: 0.4 }, 0.2, 260),
  { t: 0.3, d: (g, p) => { if (p > 0) fillShape(g, blob(x, y - 156 * k, 14 * k, 16 * k, seed + 5, 0.1, 12), INK, 0.95); } },
];
const ripples = (y0: number, y1: number, n: number, seed: number, a = 0.32): Mark[] => {
  const r = rng(seed), out: Mark[] = [];
  for (let i = 0; i < n; i++) { const u = Math.pow(r(), 0.8), y = lerp(y0, y1, u), len = 40 + 140 * u * (0.5 + r()), x = r() * 1100 - 30; out.push(sk([[x, y], [x + len * 0.5, y + (r() - 0.5) * 3], [x + len, y]], 2.4 * (0.6 + u), 0.8, a * (0.6 + 0.6 * u), seed + i, { ends: 0.2, rough: 0.4 }, 0.06, 700)); }
  return out;
};
const treeline = (): P[] => { const top: P[] = []; for (let x = -20; x <= W + 20; x += 14) top.push([x, HZ - 16 - 24 * noiseAt(5, x, 0, 0.01) - 10 * Math.sin(x * 0.07)]); return [...top, [W + 20, HZ + 4], [-20, HZ + 4]]; };
const conifer = (x: number, h: number, seed: number): Mark[] => {
  const r = rng(seed), out: Mark[] = [], lean = (r() - 0.5) * 20, base: P = [x, HZ + 2];
  out.push(sk([base, [x + lean * 0.5, HZ - h * 0.5], [x + lean, HZ - h]], 10, 3, 0.9, seed, { rough: 0.6 }, 0.4, 420));
  for (let i = 0; i < 12; i++) { const t = 0.28 + (i / 12) * 0.7, bx = x + lean * t, by = HZ - h * t, len = (1 - t) * h * 0.42 + 10; for (const s of [-1, 1]) out.push(sk([[bx, by], [bx + s * len * 0.6, by + len * 0.12], [bx + s * len, by + len * 0.5]], 3, 1, 0.75, seed + i * 3 + (s > 0 ? 1 : 2), { rough: 0.6 }, 0.06, 380)); }
  return out;
};
const treeFern = (x: number, h: number, seed: number): Mark[] => {
  const r = rng(seed), out: Mark[] = [], top: P = [x + (r() - 0.5) * 14, HZ - h];
  out.push(sk([[x, HZ + 2], [x + (top[0] - x) * 0.4, HZ - h * 0.5], top], 12, 8, 0.92, seed, { rough: 0.8 }, 0.3, 360));
  for (let i = 0; i < 9; i++) { const a = -Math.PI + 0.25 + (i / 8) * (Math.PI - 0.5), L = 70 + r() * 40, e: P = [top[0] + Math.cos(a) * L, top[1] + Math.sin(a) * L * 0.55 + L * 0.28], m: P = [top[0] + Math.cos(a) * L * 0.55, top[1] + Math.sin(a) * L * 0.55 - 10];
    out.push(sk([top, m, e], 4, 1, 0.85, seed + i, { rough: 0.5 }, 0.12, 380));
    for (let j = 1; j < 6; j++) { const t = j / 6, px = lerp(m[0], e[0], t) + (1 - t) * (top[0] - m[0]) * 0.0, py = lerp(m[1], e[1], t); out.push(sk([[px, py], [px + 4, py + 15 * (1 - t * 0.4)]], 1.8, 0.6, 0.6, seed + 50 + i * 7 + j, {}, 0.03, 300)); } }
  return out;
};

// ---------------------------------------------------------------- the bone
const BONE: P[] = [[200, 1290], [400, 1170], [640, 1020], [880, 890]];
const boneParts = () => {
  const c = resample(smooth(BONE, false, 10), 80), L: P[] = [], R: P[] = [];
  const ss = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  c.forEach((p, i) => { const t = i / 79, a = c[Math.max(0, i - 1)], b = c[Math.min(79, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), w = 24 + 46 * Math.pow(1 - ss(0, 0.17, t), 2) + 46 * Math.pow(1 - ss(0, 0.17, 1 - t), 2); L.push([p[0] + (dy / l) * w, p[1] - (dx / l) * w]); R.push([p[0] - (dy / l) * w, p[1] + (dx / l) * w]); });
  const knobs: P[][] = [];
  for (const [i, j] of [[0, 3], [79, 76]]) { const e = c[i], n = c[j], dx = e[0] - n[0], dy = e[1] - n[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l; for (const sgn of [-1, 1]) knobs.push(blob(e[0] + ux * 40 + -uy * sgn * 34, e[1] + uy * 40 + ux * sgn * 34, 44, 40, 480 + i + sgn, 0.12, 16)); }
  return { c, poly: [...L, ...R.reverse()], L, R, knobs };
};

// ---------------------------------------------------------------- the dinosaur drinking
const DINO: P[] = [[40, 1100], [140, 1030], [230, 962], [320, 930], [400, 934], [470, 950], [540, 990], [600, 1048], [648, 1086], [694, 1106], [736, 1134], [700, 1152], [650, 1150], [608, 1140], [578, 1118], [540, 1082], [498, 1056], [458, 1070], [440, 1100], [330, 1096], [240, 1092], [150, 1090], [86, 1098]];

// ---------------------------------------------------------------- the passes
type Pass = { id: string; a: number; b: number; steps: () => Step[] };
const EYES_G: P[] = [[486, 1268], [550, 1266]];
const PASSES = (): Pass[] => {
  const headA = crocHead([170, 1000], 0.22, 1.3, 100), fullC = crocFull([42, 1090], 0.04, 0.92, 200), bone = boneParts(), dino = smooth(DINO, true, 8);
  const lurk = crocHead([760, 1236], 0.02, 0.5, 300);
  const sunX = 860, sunY = 640;
  const bank = (seed: number): Mark[] => [sk(smooth([[-40, 1428], [260, 1410], [560, 1426], [860, 1412], [1120, 1430]], false, 8), 6, 4, 0.8, seed, { rough: 1.4 }, 0.5, 700), ...reeds(-20, 380, 1424, 26, 120, seed + 1), ...reeds(760, 1100, 1424, 20, 100, seed + 100)];
  return [
    // ---- A: the calm river, the small figure, the head rising ----
    { id: "a_tone", a: 0, b: 20, steps: () => [{ o: STUMP(9), m: [...sideMarks(SKY, { angle: -0.05, gap: 8, w: 22, alpha: 0.08, seed: 11, keep: (x, y) => y > 650 + 90 * noiseAt(13, x, 0, 0.012), per: 2400 }), ...sideMarks(RIVER, { angle: 0.02, gap: 8, w: 18, alpha: 0.085, seed: 12, per: 2400 })] }] },
    { id: "a_far", a: 20, b: 40, steps: () => [{ o: VINE, m: tone(treeline(), 1.35, 4, 6, 0.3, 21, 520) }, { o: COMP, m: [sk([[-20, HZ], [540, HZ - 2], [1100, HZ + 1]], 3, 2.4, 0.85, 22, { rough: 0.5 }, 0.5, 900)] }] },
    { id: "a_bank", a: 40, b: 65, steps: () => [{ o: COMP, m: bank(30) }] },
    { id: "a_fig", a: 65, b: 85, steps: () => [{ o: COMP, m: figure(190, 1424, 1.05, 60) }] },
    { id: "a_water", a: 85, b: 105, steps: () => [{ o: VINE, m: ripples(HZ + 24, 1390, 54, 70) }] },
    { id: "a_head", a: 105, b: 135, steps: () => headA.steps },
    { id: "a_lift", a: 135, b: 150, steps: () => [...headA.teeth, { o: VINE, m: ripples(1196, 1240, 14, 80, 0.6).concat([ring(640, 1200, 150, 16, 81, 0.6), ring(640, 1204, 215, 24, 82, 0.4)]) }] },
    // ---- B: eighty million years ago ----
    { id: "b_erase", a: 150, b: 175, steps: () => eraseAll(110) },
    { id: "b_sun", a: 175, b: 190, steps: () => [{ o: STUMP(12), m: sideMarks(SKY, { angle: -0.2, gap: 8, w: 22, alpha: 0.06, seed: 120, keep: (x, y) => Math.hypot(x - sunX, (y - sunY) * 1.1) < 230, per: 2000 }) }, ...sunLift(sunX, sunY, 46, 121)] },
    { id: "b_trees", a: 190, b: 245, steps: () => [{ o: COMP, m: [...conifer(120, 300, 130), ...conifer(330, 230, 140), ...conifer(940, 320, 150)] }, { o: VINE, m: [...treeFern(520, 130, 160), ...treeFern(700, 170, 170), ...treeFern(1030, 120, 180), ...treeFern(40, 140, 190)] }, { o: COMP, m: [sk([[-20, HZ], [540, HZ - 2], [1100, HZ + 1]], 3, 2.4, 0.85, 22)] }] },
    { id: "b_water", a: 245, b: 262, steps: () => [{ o: VINE, m: ripples(HZ + 24, 1390, 50, 200) }] },
    { id: "b_glide", a: 262, b: 300, steps: () => {
      const T = xf([330, 1118], 0.0, 0.6), top = smooth([...HEAD_TOP.slice(0, 9)], false, 8).map(T), ey = T(EYE), no = T(NOSTRIL);
      const back = smooth([[400, -18], [440, 10]].concat(BODY_TOP.slice(1, 4)) as P[], false, 8).map(T);
      return [{ o: COMP, m: [sk(top, 6, 4, 0.92, 210, { rough: 0.8 }, 0.3, 400), sk(back, 6, 3, 0.92, 211, { rough: 0.8 }, 0.3, 400), { t: 0.2, d: (g, p) => { if (p > 0) fillShape(g, blob(ey[0], ey[1] + 2, 12, 7, 212, 0.1, 10), INK, 0.95); } }, { t: 0.15, d: (g, p) => { if (p > 0) fillShape(g, blob(no[0], no[1], 6, 5, 213, 0.1, 9), INK, 0.95); } }, ...scutes(T, 400, 700, 214)] },
        { o: ERASE(0.8, 1), m: [rubMark(spiral(ey[0] + 2, ey[1], 1, 4, 1.2, 215), 3, 1)] },
        { o: VINE, m: [sk([[330 - 30, 1140], [250, 1160], [120, 1200]], 3, 1, 0.5, 216, { ends: 0.2 }), sk([[330 - 30, 1140], [250, 1128], [120, 1100]], 3, 1, 0.5, 217, { ends: 0.2 }), sk([[560, 1142], [660, 1158], [800, 1198]], 3, 1, 0.5, 218, { ends: 0.2 }), sk([[560, 1142], [660, 1128], [800, 1100]], 3, 1, 0.5, 219, { ends: 0.2 }), ...ripples(1130, 1170, 8, 220, 0.6)] }];
    } },
    // ---- C: thirty feet, beside a bus ----
    { id: "c_erase", a: 300, b: 322, steps: () => eraseAll(310) },
    { id: "c_lay", a: 322, b: 365, steps: () => fullC.lay },
    { id: "c_hard", a: 365, b: 395, steps: () => fullC.hard },
    { id: "c_bus", a: 395, b: 425, steps: () => {
      const bx0 = 40, bx1 = 1040, by0 = 1290, by1 = 1440, body = smooth([[bx0 + 30, by1], [bx0, by1 - 10], [bx0, by0 + 20], [bx0 + 20, by0], [bx1 - 70, by0], [bx1 - 10, by0 + 50], [bx1, by1 - 10], [bx1 - 30, by1]], false, 4);
      const win: Mark[] = Array.from({ length: 9 }, (_, i) => { const x = bx0 + 70 + i * 100; return sk([[x, by0 + 24], [x + 70, by0 + 24], [x + 70, by0 + 76], [x, by0 + 76], [x, by0 + 24]], 2.4, 2.4, 0.5, 400 + i, { rough: 0.5 }, 0.1, 500); });
      const wheel = (x: number): Mark[] => [ring(x, by1 + 4, 40, 40, 450 + x, 0.7, 4), ring(x, by1 + 4, 14, 14, 451 + x, 0.6, 3)];
      return [{ o: VINE, m: [sk(body, 4, 4, 0.55, 399, { rough: 0.8 }, 0.5, 700), sk([[bx0, by1 - 40], [bx1, by1 - 40]], 3, 3, 0.45, 398, {}, 0.3, 900), ...win, ...wheel(240), ...wheel(820)] },
        { o: COMP, m: [sk([[bx1 - 120, by0 + 20], [bx1 - 120, by0 + 140]], 3, 3, 0.6, 397)] }];
    } },
    { id: "c_teeth", a: 425, b: 450, steps: () => fullC.lift },
    // ---- D: the bone, and what was done to it ----
    { id: "d_erase", a: 450, b: 472, steps: () => eraseAll(500) },
    { id: "d_bone", a: 472, b: 515, steps: () => [
      { o: VINE, m: [...tone(bone.poly, -0.5, 6, 10, 0.32, 510, 700), ...tone(bone.poly, 0.6, 8, 8, 0.2, 511, 700), ...bone.knobs.flatMap((k, i) => tone(k, -0.5, 6, 9, 0.34, 515 + i, 600))] },
      { o: COMP, m: [...bone.knobs.map((k, i) => sk([...k, k[0]], 5, 4, 0.9, 516 + i, { rough: 1.2 }, 0.3, 500)), sk(bone.L, 5, 4, 0.9, 512, { rough: 1.2 }, 0.4, 560), sk(bone.R, 6, 4, 0.9, 513, { rough: 1.2 }, 0.4, 560), sk(bone.R.slice(10, 70).map(([x, y]) => [x - 8, y - 9] as P), 18, 18, 0.35, 514, { rough: 2 }, 0.3, 560)] },
      { o: ERASE(0.55, 2.2), m: [rubMark(bone.L.slice(14, 66).map(([x, y]) => [x + 16, y + 14] as P), 12, 1)] },
    ] },
    { id: "d_bites", a: 515, b: 560, steps: () => {
      const q = (t: number, off: number): P => { const i = Math.round(t * 79), p = bone.c[i], a = bone.c[Math.max(0, i - 1)], b = bone.c[Math.min(79, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); return [p[0] + (dy / l) * off, p[1] - (dx / l) * off]; };
      const holes: Mark[] = [0.40, 0.45, 0.50, 0.55, 0.60].map((t, i) => ({ t: 0.25, d: (g: Gfx, p: number) => { if (p > 0) { const c = q(t, 30); fillShape(g, blob(c[0], c[1], 13 + (i % 2) * 4, 19, 520 + i, 0.2, 10, 0.6), INK, 0.97); } } }));
      const gouge = (t0: number, t1: number, off: number, seed: number): Mark => sk([q(t0, off), q(lerp(t0, t1, 0.5), off - 10), q(t1, off)], 16, 5, 0.95, seed, { rough: 1.4, ends: 0.2 }, 0.35, 300);
      return [{ o: COMP, m: [gouge(0.32, 0.42, 40, 530), gouge(0.58, 0.68, 40, 531), ...holes, gouge(0.44, 0.56, -34, 532), sk([q(0.36, -20), q(0.40, -2), q(0.44, 20)], 3, 1, 0.8, 533, { rough: 0.6 }, 0.2, 300), sk([q(0.52, 22), q(0.57, 0), q(0.62, -22)], 3, 1, 0.8, 534, { rough: 0.6 }, 0.2, 300)] },
        { o: ERASE(0.6, 1.4), m: [rubMark(smooth([q(0.34, 52), q(0.5, 56), q(0.66, 52)], false, 8), 6, 1)] }];
    } },
    { id: "d_ring", a: 560, b: 600, steps: () => { const c = ((): P => { const p = bone.c[40]; return [p[0], p[1] - 26]; })(); return [{ o: COMP, m: [ring(c[0], c[1], 200, 150, 540, 0.85, 4.4), ring(c[0] + 4, c[1] + 2, 206, 146, 541, 0.5, 2.8)] }]; } },
    // ---- E: even dinosaurs were not safe ----
    { id: "e_erase", a: 600, b: 625, steps: () => eraseAll(600) },
    { id: "e_land", a: 625, b: 650, steps: () => [
      { o: VINE, m: [...tone(smooth([[-40, 1160], [300, 1140], [700, 1160], [1120, 1180], [1120, 1400], [-40, 1400]], true, 4), 0.02, 8, 18, 0.12, 610, 1500), ...ripples(1190, 1400, 46, 611, 0.34)] },
      { o: COMP, m: [sk(smooth([[-40, 1160], [300, 1140], [700, 1160], [1120, 1182]], false, 8), 7, 4, 0.9, 612, { rough: 1.3 }, 0.5, 700), ...reeds(0, 200, 1160, 14, 90, 613)] },
    ] },
    { id: "e_dino", a: 650, b: 690, steps: () => [
      { o: VINE, m: [...tone(dino, -0.35, 6, 10, 0.36, 620, 700), ...tone(dino, 0.9, 7, 8, 0.22, 621, 700)] },
      { o: COMP, m: [sk([...dino, dino[0]], 5, 4, 0.9, 622, { rough: 1 }, 0.7, 700), fl(smooth([[222, 1030], [312, 1020], [304, 1090], [284, 1150], [316, 1168], [226, 1170], [248, 1100]], true, 5), 0.92, 0.5), fl(smooth([[420, 1050], [462, 1054], [458, 1110], [454, 1150], [478, 1166], [424, 1166], [436, 1110]], true, 5), 0.9, 0.4), { t: 0.2, d: (g, p) => { if (p > 0) fillShape(g, blob(660, 1112, 7, 6, 626, 0.2, 8), INK, 0.97); } }] },
      { o: ERASE(0.5, 2.4), m: [rubMark(smooth([[210, 950], [330, 936], [430, 952]], false, 8), 12, 1)] },
    ] },
    { id: "e_lurk", a: 690, b: 720, steps: () => {
      const T = xf([760, 1262], 0.0, 0.62), top = smooth(HEAD_TOP.slice(0, 9), false, 8).map(T), ey = T(EYE), no = T(NOSTRIL);
      return [{ o: STUMP(8), m: [rubMark(smooth([[640, 1292], [800, 1304], [1000, 1298]], false, 8), 46, 0.32)] },
        { o: COMP, m: [sk(top, 6, 4, 0.92, 630, { rough: 0.8 }, 0.3, 400), { t: 0.2, d: (g, p) => { if (p > 0) fillShape(g, blob(ey[0], ey[1] + 2, 12, 7, 631, 0.1, 10), INK, 0.95); } }, { t: 0.15, d: (g, p) => { if (p > 0) fillShape(g, blob(no[0], no[1], 6, 5, 632, 0.1, 9), INK, 0.95); } }] },
        { o: ERASE(0.85, 1), m: [rubMark(spiral(ey[0] + 2, ey[1], 1, 4, 1.2, 633), 3, 1)] },
        { o: VINE, m: [sk([[T([0, 8])[0] - 10, T([0, 8])[1] + 12], [600, 1280], [480, 1316]], 3, 1, 0.55, 634, { ends: 0.2 }), sk([[T([0, 8])[0] - 10, T([0, 8])[1] + 4], [600, 1252], [480, 1236]], 3, 1, 0.55, 635, { ends: 0.2 })] }, { o: VINE, m: [...lurk.steps.slice(0, 0).flatMap((s) => s.m)] }];
    } },
    // ---- F: the dark comes in ----
    { id: "f_dark", a: 720, b: 780, steps: () => [
      { o: STUMP(14), m: [...sideMarks(ALL, { angle: 0.3, gap: 8, w: 34, alpha: 0.2, seed: 700, keep: (x, y) => Math.hypot((x - 540) * 0.85, y - 1050) < 560 + 110 * noiseAt(706, x, y, 0.01) && Math.hypot((x - 540) * 0.9, (y - 1050) * 0.8) > 260 + 90 * noiseAt(701, x, y, 0.01), per: 2200 }), ...sideMarks(ALL, { angle: -0.4, gap: 9, w: 34, alpha: 0.2, seed: 702, keep: (x, y) => Math.hypot((x - 540) * 0.85, y - 1050) < 580 + 110 * noiseAt(708, x, y, 0.01) && Math.hypot((x - 540) * 0.9, (y - 1050) * 0.8) > 300 + 90 * noiseAt(703, x, y, 0.01), per: 2200 })] },
      { o: STUMP(10), m: zigzag({ x0: -40, y0: 640, x1: 1120, y1: 1420 }, 40, 40, 704, 0.2).map((r) => rubMark(r, 70, 0.1, INK, blob(540, 1050, 620, 470, 709, 0.06, 28), 2800)) },
    ] },
    // ---- G: the same river, and two eyes ----
    { id: "g_erase", a: 780, b: 805, steps: () => [...eraseAll(800, ALL, 0.97), ...eraseAll(802, ALL, 0.9)] },
    { id: "g_tone", a: 805, b: 820, steps: () => [{ o: STUMP(9), m: [...sideMarks(SKY, { angle: -0.05, gap: 8, w: 22, alpha: 0.08, seed: 811, keep: (x, y) => y > 650 + 90 * noiseAt(13, x, 0, 0.012), per: 2400 }), ...sideMarks(RIVER, { angle: 0.02, gap: 8, w: 18, alpha: 0.09, seed: 812, per: 2400 })] }, { o: COMP, m: [sk([[-20, HZ], [540, HZ - 2], [1100, HZ + 1]], 3, 2.4, 0.85, 813)] }] },
    { id: "g_bank", a: 820, b: 845, steps: () => [{ o: COMP, m: [...bank(820), ...figure(150, 1424, 1.5, 830)] }, { o: VINE, m: ripples(HZ + 24, 1390, 36, 840) }] },
    { id: "g_eyes", a: 845, b: 870, steps: () => EYES_G.flatMap((e, i): Step[] => [{ o: COMP, m: [sk([[e[0] - 24, e[1] - 6], [e[0], e[1] - 14], [e[0] + 24, e[1] - 6]], 6, 3, 0.9, 880 + i, { rough: 0.6, ends: 0.1 }, 0.15, 300), { t: 0.25, d: (g, p) => { if (p > 0) fillShape(g, blob(e[0], e[1], 22, 9, 850 + i, 0.1, 10), INK, 0.97); } }, { t: 0.15, d: (g, p) => { if (p > 0) fillShape(g, blob(e[0] + (i ? 32 : -32), e[1] + 12, 7, 5, 855 + i, 0.1, 8), INK, 0.9); } }] }, { o: ERASE(0.9, 0.8), m: [rubMark(spiral(e[0] + 4, e[1] - 2, 1, 4, 1.2, 860 + i), 2.6, 1)] }]).concat([{ o: COMP, m: [...EYES_G.map((e, i) => sk([[e[0] + 4, e[1] - 6], [e[0] + 4, e[1] + 6]], 2.6, 1.2, 0.95, 890 + i, {}, 0.1, 200)), sk([[EYES_G[0][0] - 8, EYES_G[0][1] + 18], [518, 1296], [EYES_G[1][0] + 8, EYES_G[1][1] + 18]], 20, 20, 0.28, 870, { rough: 1.5 }, 0.3, 300)] }]) },
  ];
};

// ---------------------------------------------------------------- the clock and the sheet
const PASS_LIST = PASSES();
const checkPasses = () => { let t = 0; for (const p of PASS_LIST) { if (p.a !== t || p.b <= p.a) throw new Error(`croc: pass ${p.id} runs ${p.a}-${p.b}, expected to start at ${t}`); t = p.b; } if (t !== N - HOLD) throw new Error(`croc: passes end at ${t}, expected ${N - HOLD}`); };
checkPasses();
const DW = (env: Env) => Math.round(env.W * env.scale), DH = (env: Env) => Math.round(env.H * env.scale);
const copyInto = (dst: Layer, src: Layer | null) => { const c = dst.ctx; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; c.clearRect(0, 0, DW({ W, H, scale: 1 } as Env) * 4, DH({ W, H, scale: 1 } as Env) * 4); if (src) c.drawImage(src.canvas as CanvasImageSource, 0, 0); };
const sheetGfx = (L: Layer, env: Env) => new Gfx(L.ctx, env, 0, CHAR_M);
const stateAt = (env: Env, i: number): Layer | null => {
  if (i < 0) return null;
  const key = `cr:state:${i}:${env.scale}:${env.W}x${env.H}`, hit = env.cache.get(key) as Layer | undefined; if (hit) return hit;
  const prev = stateAt(env, i - 1), L = env.canvas(DW(env), DH(env)); copyInto(L, prev);
  runPass(sheetGfx(L, env), PASS_LIST[i].steps(), 1);
  env.cache.set(key, L); env.cache.delete(`cr:state:${i - 3}:${env.scale}:${env.W}x${env.H}`);
  return L;
};
const passProgress = (f: number, a: number, b: number) => clamp((f - a) / ((b - a) * 0.88));

// ---------------------------------------------------------------- captions
const CAPS: { from: number; to: number; text: string }[] = [
  { from: 0, to: 75, text: "Imagine standing\nbeside a river…" },
  { from: 75, to: 150, text: "…when a crocodile the size\nof a school bus suddenly\nemerges from the water." },
  { from: 150, to: 300, text: "80 million years ago,\nDeinosuchus terrorized\nprehistoric waterways." },
  { from: 300, to: 375, text: "Over 30 feet long." },
  { from: 375, to: 450, text: "Teeth built to\ncrush bone." },
  { from: 450, to: 600, text: "Dinosaur fossils bear\nbite marks attributed\nto this predator." },
  { from: 600, to: 720, text: "Even dinosaurs weren’t\nsafe near the water." },
  { from: 720, to: 780, text: "And the most\nterrifying part?" },
  { from: 780, to: 900, text: "You could be standing\njust feet away…\nand never know it was there." },
];
let fontOn = false;
const ensureFont = () => {
  if (fontOn) return; fontOn = true;
  const g = globalThis as unknown as { FontFace?: new (f: string, s: ArrayBuffer, d?: Record<string, string>) => { load(): Promise<unknown> }; document?: { fonts: { add(f: unknown): void } } };
  if (!g.FontFace || !g.document) return;
  const bin = atob(LORA_BOLD), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  const face = new g.FontFace("CrocLora", u8.buffer, { weight: "1 1000", style: "normal" }); g.document.fonts.add(face); void face.load();
};
ensureFont();
const drawCaption = (ctx: Ctx, f: number, env: Env) => {
  const cap = CAPS.find((c) => f >= c.from && f < c.to); if (!cap) return;
  const chars = cap.from === 0 ? 99 : Math.floor((f - cap.from) * 2.6), k = env.scale, px = 64 * k, lines = cap.text.split("\n"), lh = 84 * k;
  let used = 0; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic"; ctx.font = `700 ${px}px "CrocLora", Georgia, serif`;
  const y0 = 230 * k;
  lines.forEach((ln, i) => { const part = ln.slice(0, Math.max(0, chars - used)); used += ln.length + 1; if (!part) return;
    const full = ctx.measureText(ln).width; ctx.textAlign = "left"; const x = (env.W * k - full) / 2;
    ctx.fillStyle = "rgba(236,229,213,0.9)"; ctx.strokeStyle = "rgba(236,229,213,0.9)"; ctx.lineWidth = 9 * k; ctx.lineJoin = "round"; ctx.strokeText(part, x, y0 + i * lh);
    ctx.fillStyle = INK; ctx.fillText(part, x, y0 + i * lh); });
  ctx.restore();
};
// the ripples round the two eyes, widening for the last four seconds
const drawRipples = (ctx: Ctx, f: number, env: Env) => {
  if (f < 840) return; const k = env.scale; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.strokeStyle = INK; ctx.lineWidth = 2.2 * k;
  for (let j = 0; j < 3; j++) { const t = (((f - 840) * 0.9 + j * 22) % 66) / 66, rx = (26 + 150 * t) * k, ry = (7 + 36 * t) * k; ctx.globalAlpha = 0.45 * (1 - t) * clamp((f - 840) / 12); ctx.beginPath(); ctx.ellipse(518 * k, 1284 * k, rx, ry, 0, 0, Math.PI * 2); ctx.stroke(); }
  ctx.restore();
};

export const drawCroc = (ctx: Ctx, f: number, env: Env) => {
  let sheet: Layer | null;
  if (f >= N - HOLD) sheet = stateAt(env, PASS_LIST.length - 1);
  else {
    const i = PASS_LIST.findIndex((p) => f >= p.a && f < p.b), p = passProgress(f, PASS_LIST[i].a, PASS_LIST[i].b);
    const wkey = `cr:work:${env.scale}:${env.W}x${env.H}`; let work = env.cache.get(wkey) as Layer | undefined; if (!work) { work = env.canvas(DW(env), DH(env)); env.cache.set(wkey, work); }
    copyInto(work, stateAt(env, i - 1));
    if (p > 0) runPass(sheetGfx(work, env), PASS_LIST[i].steps(), p);
    sheet = work;
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = "#ece5d5"; ctx.fillRect(0, 0, DW(env), DH(env));
  const g = new Gfx(ctx, env, 0, CHAR_M);
  g.paper("ce_sheet", 0.22);
  if (sheet) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(sheet.canvas as CanvasImageSource, 0, 0); ctx.restore(); }
  g.paper("paper", 0.16);
  g.vignette("rgba(120,100,80,0.10)");
  drawRipples(ctx, f, env);
  drawCaption(ctx, f, env);
};

export const croc: Film = {
  meta: { title: "The crocodile that ate dinosaurs · charcoal", W, H, fps: FPS, bpm: 60, durationFrames: N, captions: CAPS, poster: 560, kind: "drawing" },
  assets: { images: {} },
  shots: [{ id: "croc", start: 0, end: N, draw: drawCroc }],
};
void lerp;
