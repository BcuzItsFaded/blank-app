import { Gfx, rng, type Ctx, type Env, type Layer, type Medium, type P } from "./core";
import type { Film } from "./film";
import { blob, bounds, clamp, fillShape, lerp, polyLen, resample, smooth } from "./gallery";
import { COMP, ERASE, INK, STUMP, VINE, dur, noiseAt, rubMark, runPass, sideMarks, spiral, stick, zigzag, type Mark, type Step } from "./charcoalErasureKit";
import { LORA_BOLD } from "./loraBold";

// THE TENANT BEHIND THE WALL · charcoal, erased and redrawn, 9:16, 2 minutes, captioned.
// A fictional case in true-crime documentary form. MEDIUM: vine and compressed charcoal on cream
// rag; the stump makes every dark room, the kneaded eraser lifts the only light in it (a bulb, a
// moon, a phone, a flashlight, a lens) and rubs a whole scene out so the next is drawn on its ghost.
// ORDER: each scene is rubbed out, toned dark (or left bare), then drawn, then its light lifted.
// RESTRAINT: no figure is ever shown in full light, no face is ever drawn; the horror is the wall.
// MOTION GRAMMAR: strokes grow, tone arrives drag by drag, light is lifted; captions are typed on.
// Only the breath arcs, knocks, lens glint and dust move on their own, as pure functions of the frame.

const W = 1080, H = 1920, FPS = 30, N = 3600, HOLD = 30;
const CHAR_M: Medium = { nib: 1, taper: 1, pressure: 0.6, retrace: false, wobble: 1, rough: 1 };
const ALL: P[] = [[-60, 380], [1140, 380], [1140, 1720], [-60, 1720]];
const FULL: P[] = [[-80, -80], [1160, -80], [1160, 2000], [-80, 2000]];

// ---------------------------------------------------------------- helpers
const sk = (c: P[], w0: number, w1: number, a: number, seed: number, o: { rough?: number; ends?: number } = {}, base = 0.2, per = 500): Mark => ({ t: dur(polyLen(c), base, per), d: (g, p) => stick(g, c, w0, w1, a, seed, p, o) });
const fl = (pts: P[], a: number, t = 0.4): Mark => ({ t, d: (g, p) => { if (p > 0) fillShape(g, pts, INK, a * Math.min(1, p * 2)); } });
const tone = (poly: P[], angle: number, gap: number, w: number, alpha: number, seed: number, per = 800): Mark[] => sideMarks(poly, { angle, gap, w, alpha, seed, per });
const xf = (o: P, rot: number, k = 1) => { const c = Math.cos(rot), s = Math.sin(rot); return (p: P): P => [o[0] + (p[0] * c - p[1] * s) * k, o[1] + (p[0] * s + p[1] * c) * k]; };
const rect = (x0: number, y0: number, x1: number, y1: number): P[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]];
const ring = (cx: number, cy: number, rx: number, ry: number, seed: number, a = 0.5, w = 2.2): Mark => { const pts: P[] = Array.from({ length: 41 }, (_, i) => { const t = (i / 40) * Math.PI * 2 + 0.3; return [cx + Math.cos(t) * rx, cy + Math.sin(t) * ry] as P; }); return sk(pts, w, w * 0.6, a, seed, { rough: 0.8 }, 0.15, 420); };
const RUB = (alpha: number) => ({ blend: "destination-out" as GlobalCompositeOperation, alpha, textures: ["ce_blend"], blur: 7 });
const eraseAll = (seed: number, region: P[] = ALL, alpha = 0.95): Step[] => [
  { o: RUB(alpha), m: zigzag(bounds(region), 26, 34, seed, 0.35).map((r) => rubMark(r, 52, 1, INK, region, 3200)) },
  { o: RUB(alpha * 0.85), m: zigzag(bounds(region), 30, 34, seed + 1, -0.5).map((r) => rubMark(r, 52, 1, INK, region, 3200)) },
];
const panel = (x0: number, y0: number, x1: number, y1: number, seed: number): P[] => {
  const r = rng(seed), pts: P[] = [], j = () => (r() - 0.5) * 50;
  for (let x = x0; x < x1; x += 70) pts.push([x, y0 + j()]); for (let y = y0; y < y1; y += 70) pts.push([x1 + j(), y]);
  for (let x = x1; x > x0; x -= 70) pts.push([x, y1 + j()]); for (let y = y1; y > y0; y -= 70) pts.push([x0 + j(), y]);
  return smooth(pts, true, 4);
};
const dark = (seed: number, R: P[], a = 0.2): Step[] => [
  { o: STUMP(14), m: [...sideMarks(R, { angle: 0.3, gap: 8, w: 34, alpha: a, seed, per: 2200 }), ...sideMarks(R, { angle: -0.4, gap: 9, w: 34, alpha: a, seed: seed + 2, per: 2200 })] },
  { o: STUMP(10), m: zigzag(bounds(R), 40, 40, seed + 4, 0.2).map((r) => rubMark(r, 70, a * 0.5, INK, R, 2800)) },
];
const lift = (x: number, y: number, r: number, seed: number, glow = 1.5): Step[] => [
  { o: ERASE(0.2, 10), m: [rubMark(spiral(x, y, 4, r * glow, 3, seed + 1), 24, 1)] },
  { o: ERASE(0.9, 2.2), m: [rubMark(spiral(x, y, 2, Math.max(4, r - 6), 3.6, seed), 14, 1)] },
];
const cone = (poly: P[], seed: number, ang: number): Step[] => [{ o: ERASE(0.7, 8), m: zigzag(bounds(poly), 18, 22, seed, ang).map((r) => rubMark(r, 36, 1, INK, poly, 2600)) }];
const figure = (x: number, y: number, k: number, seed: number): Mark[] => [
  sk([[x - 7 * k, y], [x - 8 * k, y - 38 * k], [x - 6 * k, y - 76 * k]], 11 * k, 8 * k, 0.95, seed, { rough: 0.4 }, 0.2, 260),
  sk([[x + 7 * k, y], [x + 8 * k, y - 38 * k], [x + 6 * k, y - 76 * k]], 11 * k, 8 * k, 0.95, seed + 1, { rough: 0.4 }, 0.2, 260),
  sk([[x, y - 70 * k], [x + k, y - 112 * k], [x, y - 140 * k]], 26 * k, 22 * k, 0.95, seed + 2, { rough: 0.5 }, 0.3, 300),
  sk([[x - 14 * k, y - 132 * k], [x - 20 * k, y - 100 * k], [x - 16 * k, y - 72 * k]], 8 * k, 6 * k, 0.9, seed + 3, { rough: 0.4 }, 0.2, 260),
  sk([[x + 14 * k, y - 132 * k], [x + 20 * k, y - 100 * k], [x + 17 * k, y - 74 * k]], 8 * k, 6 * k, 0.9, seed + 4, { rough: 0.4 }, 0.2, 260),
  { t: 0.3, d: (g, p) => { if (p > 0) fillShape(g, blob(x, y - 156 * k, 14 * k, 16 * k, seed + 5, 0.1, 12), INK, 0.95); } },
];
const clock = (cx: number, cy: number, r: number, hh: number, mm: number, seed: number): Mark[] => {
  const a = (h: number, len: number): P => [cx + Math.sin(h) * len, cy - Math.cos(h) * len], ha = ((hh % 12) + mm / 60) / 12 * Math.PI * 2, ma = mm / 60 * Math.PI * 2;
  return [ring(cx, cy, r, r, seed, 0.9, 5), ...Array.from({ length: 12 }, (_, i) => { const t = (i / 12) * Math.PI * 2; return sk([[cx + Math.sin(t) * r * 0.86, cy - Math.cos(t) * r * 0.86], [cx + Math.sin(t) * r * 0.97, cy - Math.cos(t) * r * 0.97]], 3, 3, 0.8, seed + 1 + i, {}, 0.04, 400); }), sk([[cx, cy], a(ha, r * 0.5)], 7, 4, 0.95, seed + 20, {}, 0.2, 300), sk([[cx, cy], a(ma, r * 0.78)], 5, 2.5, 0.95, seed + 21, {}, 0.2, 300)];
};

// ---------------------------------------------------------------- the passes
type Pass = { id: string; a: number; b: number; steps: () => Step[] };
const PASSES = (): Pass[] => {
  const out: Pass[] = [], add = (id: string, a: number, b: number, steps: () => Step[]) => out.push({ id, a, b, steps });
  const room = panel(40, 600, 1040, 1470, 11), cardR = rect(150, 700, 930, 1260);

  // ---- 0 the town
  add("t_town", 0, 60, () => {
    const r = rng(3), roofs: Mark[] = []; let x = -20;
    while (x < 1100) { const w = 70 + r() * 80, h = 30 + r() * 60; roofs.push(sk([[x, 1180], [x, 1180 - h], [x + w / 2, 1180 - h - 24 - r() * 12], [x + w, 1180 - h], [x + w, 1180]], 4, 4, 0.8, 5 + x, { rough: 0.8 }, 0.15, 500)); x += w + 12 + r() * 20; }
    return [{ o: COMP, m: [sk([[-20, 1182], [540, 1180], [1100, 1183]], 4, 4, 0.9, 4, {}, 0.4, 900), ...roofs, sk([[940, 1180], [940, 960]], 6, 5, 0.9, 6), ...rect(900, 930, 980, 960).length ? [sk(rect(900, 900, 980, 962), 4, 4, 0.9, 7)] : []] },
      { o: VINE, m: tone([[-20, 1182], [1100, 1182], [1100, 1240], [-20, 1240]], 0.02, 6, 14, 0.14, 8, 1800) }];
  });
  // ---- 1 the listing photo
  add("l_erase", 60, 80, () => eraseAll(20));
  add("l_card", 80, 140, () => [{ o: COMP, m: [sk(cardR, 6, 6, 0.9, 21, { rough: 1.4 }, 0.8, 600), sk(rect(180, 730, 900, 1170), 3, 3, 0.7, 22, { rough: 0.8 }, 0.6, 600)] }, { o: STUMP(8), m: tone(rect(184, 734, 896, 1166), -0.1, 7, 22, 0.1, 23, 1800) }]);
  add("l_room", 140, 220, () => [
    { o: VINE, m: [...tone(rect(184, 1040, 896, 1166), 0.03, 6, 12, 0.3, 24, 1600), ...tone(rect(560, 780, 780, 980), 0.6, 8, 10, 0.16, 25, 600)] },
    { o: COMP, m: [sk(rect(580, 800, 780, 980), 5, 5, 0.9, 26, { rough: 0.8 }, 0.5, 500), sk([[680, 800], [680, 980]], 4, 4, 0.9, 27), sk([[580, 890], [780, 890]], 4, 4, 0.9, 28), sk(rect(250, 790, 400, 1040), 5, 5, 0.9, 29, { rough: 0.8 }, 0.5, 500), sk([[184, 1040], [896, 1040]], 4, 4, 0.8, 30, { rough: 1 }, 0.4, 900), sk(rect(430, 940, 520, 1040), 3, 3, 0.7, 31, {}, 0.3, 400)] },
    { o: ERASE(0.6, 3), m: [rubMark(zigzag({ x0: 590, y0: 810, x1: 770, y1: 970 }, 22, 20, 32, 0.3)[0] ?? [[590, 810], [770, 970]], 22, 1, INK, rect(584, 804, 776, 976), 1400), rubMark(zigzag({ x0: 590, y0: 810, x1: 770, y1: 970 }, 22, 20, 32, 0.3)[1] ?? [[590, 970], [770, 810]], 22, 1, INK, rect(584, 804, 776, 976), 1400)] }]);
  add("l_glitch", 220, 300, () => { const r = rng(40); return [{ o: ERASE(0.9, 1), m: Array.from({ length: 9 }, (_, i): Mark => { const y = 740 + i * 46 + r() * 20, x = 160 + r() * 200; return rubMark([[x, y], [x + 300 + r() * 360, y + r() * 4]], 8 + r() * 14, 1, INK, undefined, 1800); }) }, { o: COMP, m: [sk(rect(150, 700, 930, 1260), 5, 5, 0.9, 41)] }]; });
  // ---- 2 the hallway
  const hall = panel(60, 580, 1020, 1470, 50);
  add("h_erase", 300, 320, () => eraseAll(50));
  add("h_dark", 320, 350, () => dark(51, hall, 0.17));
  add("h_lines", 350, 420, () => [{ o: COMP, m: [sk([[120, 1440], [470, 1020]], 5, 3, 0.85, 52, {}, 0.5, 700), sk([[960, 1440], [610, 1020]], 5, 3, 0.85, 53, {}, 0.5, 700), sk([[120, 640], [470, 940]], 5, 3, 0.85, 54, {}, 0.5, 700), sk([[960, 640], [610, 940]], 5, 3, 0.85, 55, {}, 0.5, 700), ...rect(470, 940, 610, 1020).length ? [sk(rect(470, 940, 610, 1020), 4, 4, 0.9, 56)] : [], sk([[120, 1440], [960, 1440]], 4, 4, 0.7, 57, { rough: 1.2 }, 0.4, 900)] }]);
  add("h_doors", 420, 470, () => [{ o: COMP, m: [sk(smooth([[210, 1240], [210, 760], [330, 860], [330, 1130], [210, 1240]], false, 4), 5, 5, 0.9, 58), sk(smooth([[870, 1240], [870, 760], [750, 860], [750, 1130], [870, 1240]], false, 4), 5, 5, 0.9, 59), sk(smooth([[380, 1100], [380, 900], [440, 930], [440, 1020], [380, 1100]], false, 4), 4, 4, 0.9, 60)] }, { o: VINE, m: [...tone(smooth([[210, 1240], [210, 760], [330, 860], [330, 1130]], true, 4), 0.2, 6, 10, 0.3, 61, 500)] }]);
  add("h_bulb", 470, 540, () => [{ o: COMP, m: [sk([[540, 560], [540, 700]], 4, 3, 0.95, 62), { t: 0.3, d: (g, p) => { if (p > 0) fillShape(g, blob(540, 716, 14, 18, 63, 0.1, 10), INK, 0.95); } }] }, ...lift(540, 716, 26, 64, 7), ...cone([[470, 740], [610, 740], [900, 1430], [180, 1430]], 65, 1.5)]);
  // ---- 3 the floor plan
  add("p_erase", 540, 560, () => eraseAll(70));
  add("p_walls", 560, 640, () => [{ o: COMP, m: [sk(rect(150, 760, 930, 1260), 8, 8, 0.92, 71, { rough: 1.2 }, 1, 700), sk([[540, 760], [540, 1260]], 14, 14, 0.95, 72, { rough: 1.2 }, 0.8, 600), sk([[150, 1010], [250, 1010]], 3, 3, 0.7, 73)] }]);
  add("p_unit", 640, 720, () => [{ o: COMP, m: [sk(rect(190, 1060, 400, 1200), 4, 4, 0.9, 74, { rough: 0.8 }, 0.5, 500), sk(rect(190, 1060, 240, 1200), 4, 4, 0.9, 75), sk(rect(210, 770, 330, 790), 4, 4, 0.9, 76), sk([[380, 1260], [450, 1260], [450, 1226]], 4, 4, 0.9, 77, {}, 0.3, 500)] }, { o: VINE, m: tone(rect(546, 766, 924, 1254), 0.7, 5, 10, 0.34, 78, 600).concat(tone(rect(546, 766, 924, 1254), -0.7, 5, 10, 0.3, 79, 600)) }]);
  add("p_seal", 720, 840, () => [{ o: COMP, m: [sk([[560, 780], [910, 1240]], 9, 9, 0.95, 80, { rough: 1.4 }, 0.5, 400), sk([[910, 780], [560, 1240]], 9, 9, 0.95, 81, { rough: 1.4 }, 0.5, 400), ...[0, 1, 2, 3].map((i) => ring(730, 840 + i * 120, 16, 16, 82 + i, 0.95, 6))] }]);
  // ---- 4 the bedroom at night
  const bed = panel(40, 580, 1040, 1470, 90);
  add("b_erase", 840, 860, () => eraseAll(90));
  add("b_dark", 860, 900, () => dark(91, bed, 0.2));
  add("b_room", 900, 980, () => [{ o: COMP, m: [sk([[100, 1310], [770, 1310]], 8, 8, 0.9, 92, { rough: 1 }, 0.5, 700), sk([[100, 1310], [100, 1400]], 7, 7, 0.9, 93), sk([[770, 1310], [770, 1400]], 7, 7, 0.9, 94), sk([[100, 1250], [100, 1310]], 12, 12, 0.9, 95)] },
    { o: VINE, m: [...tone(smooth([[150, 1300], [180, 1230], [330, 1216], [520, 1226], [700, 1250], [760, 1300]], true, 6), -0.3, 5, 10, 0.55, 96, 500)] },
    { o: COMP, m: [{ t: 0.4, d: (g, p) => { if (p > 0) fillShape(g, blob(190, 1214, 34, 30, 97, 0.12, 12), INK, 0.97); } }, sk(smooth([[150, 1300], [180, 1230], [330, 1216], [520, 1226], [700, 1250], [760, 1300]], false, 6), 6, 6, 0.9, 98, { rough: 1 }, 0.4, 600)] }]);
  add("b_moon", 980, 1040, () => [{ o: COMP, m: [sk(rect(160, 650, 400, 900), 6, 6, 0.95, 99, { rough: 1 }, 0.6, 600), sk([[280, 650], [280, 900]], 4, 4, 0.9, 100), sk([[160, 775], [400, 775]], 4, 4, 0.9, 101)] }, ...lift(220, 710, 30, 102, 2.2)]);
  add("b_wall", 1040, 1200, () => [{ o: VINE, m: tone(rect(800, 580, 1040, 1470), 1.4, 5, 8, 0.26, 103, 700) }, { o: COMP, m: [sk([[800, 580], [800, 1470]], 9, 9, 0.92, 104, { rough: 1.5 }, 0.8, 800), sk(smooth([[800, 1010], [840, 1030], [830, 1070], [870, 1090]], false, 4), 2, 1, 0.5, 105, { ends: 0.2 }, 0.2, 300)] }, { o: STUMP(9), m: zigzag({ x0: 800, y0: 620, x1: 1040, y1: 1430 }, 30, 26, 106, 0.1).map((r) => rubMark(r, 40, 0.1, INK, rect(800, 580, 1040, 1470), 2400)) }]);
  add("b_pipes", 1200, 1320, () => [{ o: COMP, m: [sk([[900, 580], [900, 1190]], 8, 8, 0.9, 107, {}, 0.6, 700), sk([[940, 580], [940, 1150]], 8, 8, 0.9, 108, {}, 0.6, 700), sk(smooth([[900, 1190], [900, 1230], [1040, 1230]], false, 4), 8, 8, 0.9, 109, {}, 0.5, 700), sk(smooth([[940, 1150], [940, 1180], [1040, 1180]], false, 4), 8, 8, 0.9, 110, {}, 0.5, 700), ...[700, 960, 1120].map((y, i) => sk([[890, y], [950, y]], 12, 12, 0.9, 111 + i, {}, 0.1, 300))] }]);
  // ---- 5 the phone
  const ph = panel(40, 580, 1040, 1470, 120);
  add("f_erase", 1320, 1340, () => eraseAll(120));
  add("f_dark", 1340, 1380, () => dark(121, ph, 0.2));
  add("f_phone", 1380, 1450, () => [{ o: COMP, m: [sk(smooth([[440, 780], [640, 780], [650, 790], [650, 1130], [640, 1140], [440, 1140], [430, 1130], [430, 790], [440, 780]], false, 3), 6, 6, 0.95, 122, { rough: 0.8 }, 0.8, 600), sk([[300, 1180], [780, 1180]], 8, 8, 0.9, 123, { rough: 1 }, 0.5, 700)] }]);
  add("f_glow", 1450, 1490, () => [{ o: ERASE(0.92, 3), m: zigzag({ x0: 450, y0: 800, x1: 630, y1: 1120 }, 16, 18, 124, 0.2).map((r) => rubMark(r, 28, 1, INK, rect(448, 798, 632, 1122), 1800)) }, { o: COMP, m: [{ t: 0.3, d: (g, p) => { if (p > 0) fillShape(g, blob(540, 1060, 12, 12, 125, 0.1, 10), INK, 0.95); } }] }]);
  const wave = (x0: number, x1: number, amp: number, seed: number): P[] => { const r = rng(seed), pts: P[] = []; for (let x = x0; x <= x1; x += 6) pts.push([x, 1360 + (r() - 0.5) * 2 * amp * (0.5 + 0.5 * Math.sin(x * 0.07))]); return pts; };
  add("f_wave", 1490, 1570, () => [{ o: COMP, m: [sk(wave(80, 520, 14, 126), 3, 3, 0.9, 127, { rough: 0.4 }, 0.6, 400), sk(wave(760, 1000, 14, 128), 3, 3, 0.9, 129, { rough: 0.4 }, 0.6, 400)] }]);
  add("f_spike", 1570, 1680, () => [{ o: COMP, m: [sk(wave(520, 760, 150, 130), 4, 4, 0.95, 131, { rough: 0.4 }, 0.8, 350)] }, ...lift(640, 1370, 30, 132, 3)]);
  // ---- 6 repeating her, one hour late
  const rep = panel(40, 580, 1040, 1470, 140);
  add("r_erase", 1680, 1700, () => eraseAll(140));
  add("r_dark", 1700, 1740, () => dark(141, rep, 0.12));
  add("r_clocks", 1740, 1820, () => [{ o: COMP, m: [...clock(300, 740, 96, 2, 14, 142), ...clock(780, 740, 96, 3, 14, 143)] }]);
  add("r_figs", 1820, 1900, () => [{ o: COMP, m: [...figure(300, 1420, 1.7, 144), sk(smooth([[390, 700], [470, 650], [610, 650], [690, 700]], false, 6), 4, 4, 0.8, 145, { ends: 0.1 }, 0.4, 400), sk([[690, 700], [668, 686]], 4, 4, 0.8, 146), sk([[690, 700], [666, 718]], 4, 4, 0.8, 147)] }, { o: COMP, m: figure(780, 1420, 1.7, 148) }]);
  add("r_ghost", 1900, 1990, () => [{ o: RUB(0.7), m: zigzag({ x0: 640, y0: 1120, x1: 940, y1: 1440 }, 16, 22, 149, 0.4).map((r) => rubMark(r, 30, 1, INK, blob(790, 1270, 170, 190, 149, 0.1, 20), 2400)) }]);
  add("r_arcs", 1990, 2040, () => [{ o: VINE, m: [0, 1, 2, 3].map((i) => sk(smooth([[460 + i * 14, 1000 - 40 - i * 30], [540 + i * 10, 1000 - 60 - i * 40], [620 - i * 14, 1000 - 40 - i * 30]], false, 5), 3, 2, 0.5 - i * 0.08, 150 + i, { ends: 0.2 }, 0.1, 300)) }]);
  // ---- 7 the crack and the lens
  const wall = panel(100, 580, 980, 1470, 160);
  add("c_erase", 2040, 2060, () => eraseAll(160));
  add("c_wall", 2060, 2130, () => [{ o: STUMP(9), m: tone(wall, 0.05, 7, 24, 0.12, 161, 2000) }, { o: VINE, m: tone(wall, 1.2, 6, 8, 0.14, 162, 800) }]);
  add("c_crack", 2130, 2230, () => [{ o: COMP, m: [sk(smooth([[560, 590], [535, 700], [552, 790], [520, 870], [532, 950], [512, 1006]], false, 6), 4, 1.6, 0.95, 163, { rough: 1.2, ends: 0.02 }, 0.8, 300), sk(smooth([[535, 700], [490, 730], [470, 790]], false, 5), 2.2, 0.8, 0.8, 164, { ends: 0.2 }, 0.3, 300), sk(smooth([[520, 870], [580, 900], [600, 960]], false, 5), 2.2, 0.8, 0.8, 165, { ends: 0.2 }, 0.3, 300)] }, { o: STUMP(12), m: sideMarks(wall, { angle: 1.45, gap: 9, w: 30, alpha: 0.14, seed: 168, per: 500, keep: (x, y) => Math.abs(x - (545 - (y - 590) * 0.05)) < 150 + 30 * noiseAt(169, x, y, 0.02) }) }]);
  add("c_lens", 2230, 2400, () => [{ o: COMP, m: [{ t: 0.5, d: (g, p) => { if (p > 0) fillShape(g, blob(510, 1030, 30, 28, 166, 0.06, 14), INK, 0.97); } }, ring(510, 1030, 40, 38, 167, 0.9, 5), ring(510, 1030, 20, 19, 168, 0.8, 3)] }, { o: ERASE(0.9, 1.2), m: [rubMark(spiral(502, 1022, 1, 7, 1.4, 169), 4, 1), rubMark(spiral(519, 1038, 1, 3, 1.1, 170), 2, 1)] }, { o: STUMP(6), m: [rubMark(smooth([[470, 1100], [520, 1130], [570, 1100]], false, 4), 20, 0.18)] }]);
  // ---- 8 the sealed door
  const dr = panel(60, 580, 1020, 1470, 180);
  add("d_erase", 2400, 2420, () => eraseAll(180));
  add("d_dark", 2420, 2450, () => dark(181, dr, 0.17));
  add("d_door", 2450, 2540, () => [{ o: COMP, m: [sk(rect(330, 640, 750, 1420), 9, 9, 0.95, 182, { rough: 1.2 }, 1, 700), sk(rect(370, 690, 710, 880), 4, 4, 0.8, 183, { rough: 0.8 }, 0.5, 600), sk(rect(370, 940, 710, 1100), 4, 4, 0.8, 184, { rough: 0.8 }, 0.5, 600), sk(rect(370, 1190, 710, 1380), 4, 4, 0.8, 185, { rough: 0.8 }, 0.5, 600), sk(rect(300, 880, 780, 925), 6, 6, 0.95, 186), sk(rect(300, 1120, 780, 1165), 6, 6, 0.95, 187), ...[340, 540, 740].flatMap((x, i) => [ring(x, 902, 12, 12, 188 + i, 0.95, 5), ring(x, 1142, 12, 12, 191 + i, 0.95, 5)])] }, { o: VINE, m: tone(rect(334, 644, 746, 1416), 0.9, 7, 10, 0.22, 194, 600) }]);
  add("d_officer", 2540, 2600, () => [{ o: COMP, m: [...figure(900, 1420, 1.5, 195), sk([[894, 1230], [850, 1215], [790, 1180]], 9, 7, 0.95, 196)] }]);
  add("d_hand", 2600, 2640, () => [{ o: COMP, m: [{ t: 0.4, d: (g, p) => { if (p > 0) fillShape(g, blob(540, 1142, 34, 24, 197, 0.12, 12), INK, 0.97); } }, ...[0, 1, 2, 3].map((i) => sk([[510 + i * 22, 1128], [512 + i * 22, 1156]], 9, 7, 0.97, 198 + i, {}, 0.1, 200))] }, { o: ERASE(0.5, 1.5), m: [rubMark([[500, 1130], [580, 1126]], 5, 1)] }]);
  // ---- 9 inside
  const ins = panel(40, 580, 1040, 1470, 210);
  add("o_erase", 2640, 2660, () => eraseAll(210));
  add("o_dark", 2660, 2700, () => dark(211, ins, 0.2));
  add("o_beam", 2700, 2760, () => [...cone([[240, 1440], [200, 1380], [800, 900], [900, 1060]], 212, 0.6), ...cone([[200, 1380], [190, 1330], [720, 960], [800, 1010]], 213, 0.5)]);
  add("o_objs", 2760, 2880, () => [
    { o: COMP, m: [sk([[420, 960], [1000, 960]], 5, 5, 0.8, 214, { rough: 1.2 }, 0.5, 700), sk([[520, 1260], [900, 1190], [950, 1270], [560, 1350], [520, 1260]], 6, 6, 0.95, 215, { rough: 1 }, 0.8, 600), sk([[760, 1130], [760, 960]], 8, 8, 0.95, 216), sk([[860, 1130], [860, 960]], 8, 8, 0.95, 217), sk([[740, 1010], [880, 1010]], 7, 7, 0.95, 218), sk([[740, 1090], [880, 1090]], 7, 7, 0.95, 219), sk([[760, 1130], [750, 1230]], 7, 7, 0.9, 220), sk([[860, 1130], [870, 1230]], 7, 7, 0.9, 221)] },
    { o: VINE, m: tone([[520, 1260], [900, 1190], [950, 1270], [560, 1350]], 0.3, 6, 10, 0.4, 222, 500) }]);
  // ---- 10 the polaroids
  const tb = panel(40, 600, 1040, 1460, 230), cardsAt = Array.from({ length: 7 }, (_, i) => ({ c: [540 + (i - 3) * 135, 1050 + Math.abs(i - 3) * 34] as P, r: (i - 3) * 0.17 }));
  add("x_erase", 2880, 2900, () => eraseAll(230));
  add("x_dark", 2900, 2930, () => dark(231, tb, 0.1));
  add("x_cards", 2930, 3090, () => cardsAt.map(({ c, r }, i) => { const T = xf(c, r), pt = (a: number, b: number): P => T([a, b]); return { o: COMP, m: [sk([pt(-120, -150), pt(120, -150), pt(120, 150), pt(-120, 150), pt(-120, -150)], 5, 5, 0.92, 240 + i, { rough: 1 }, 0.7, 500), ...tone([pt(-104, -134), pt(104, -134), pt(104, 90), pt(-104, 90)], 0.4, 6, 9, 0.5, 250 + i, 500), sk([pt(-60, 20), pt(-20, -10), pt(50, -5), pt(80, 25)], 22, 22, 0.35, 260 + i, { rough: 1.6 }, 0.3, 400), { t: 0.2, d: (g: Gfx, p: number) => { if (p > 0) fillShape(g, blob(pt(-60, 8)[0], pt(-60, 8)[1], 22, 20, 270 + i, 0.2, 10), INK, 0.7); } }] }; }));
  add("x_dates", 3090, 3120, () => [{ o: ERASE(0.7, 0.8), m: cardsAt.flatMap(({ c, r }, i) => { const T = xf(c, r); return [rubMark([T([-80, 125]), T([-30, 120]), T([20, 127]), T([70, 122])], 5, 1, INK, undefined, 1200), rubMark([T([-70, -118]), T([-20, -122]), T([40, -118])], 4, 1, INK, undefined, 1200)].slice(0, 1).concat(i >= 0 ? [] : []); }) }]);
  // ---- 11 the receipt
  add("e_erase", 3120, 3140, () => eraseAll(280));
  add("e_paper", 3140, 3200, () => { const edge: P[] = []; for (let y = 640; y <= 1380; y += 20) edge.push([320 + (y % 40 ? 3 : -2), y]); const edgeR: P[] = []; for (let y = 640; y <= 1380; y += 20) edgeR.push([760 + (y % 40 ? -3 : 2), y]); const zig = (y: number): P[] => Array.from({ length: 22 }, (_, i) => [320 + i * 20, y + (i % 2 ? 12 : 0)] as P);
    return [{ o: COMP, m: [sk(edge, 4, 4, 0.9, 281, { rough: 0.8 }, 0.5, 700), sk(edgeR, 4, 4, 0.9, 282, { rough: 0.8 }, 0.5, 700), sk(zig(636), 4, 4, 0.9, 283, {}, 0.3, 900), sk(zig(1376), 4, 4, 0.9, 284, {}, 0.3, 900)] }, { o: VINE, m: tone(rect(324, 650, 756, 1370), 1.4, 8, 12, 0.12, 285, 1600) }]; });
  add("e_text", 3200, 3300, () => [{ o: COMP, m: [...[1010, 1080, 1150].map((y, i) => sk([[380, y], [680, y]], 2, 2, 0.35, 286 + i, { rough: 0.4 }, 0.3, 900)), sk([[380, 1230], [700, 1230]], 3, 3, 0.7, 290, {}, 0.4, 900), sk([[380, 760], [700, 760]], 3, 3, 0.5, 291, {}, 0.3, 900), ...Array.from({ length: 5 }, (_, i) => sk([[380, 1290 + i * 14], [380 + 200 + (i % 2) * 90, 1290 + i * 14]], 6, 6, 0.8, 292 + i, {}, 0.2, 600))] }]);
  // ---- 12 the outro: black
  add("z_erase", 3300, 3340, () => eraseAll(300, FULL, 0.98));
  add("z_dark", 3340, 3440, () => [...dark(301, FULL, 0.24), ...dark(305, FULL, 0.24)]);
  add("z_specks", 3440, 3570, () => { const r = rng(310); return [{ o: ERASE(0.6, 0.8), m: Array.from({ length: 60 }, (): Mark => { const x = r() * 1000 + 40, y = 500 + r() * 1000; return rubMark([[x, y], [x + 5 + r() * 6, y + r() * 4]], 3 + r() * 3, 1, INK, undefined, 1500); }) }]; });
  return out;
};

// ---------------------------------------------------------------- the clock and the sheet
const PASS_LIST = PASSES();
(() => { let t = 0; for (const p of PASS_LIST) { if (p.a !== t || p.b <= p.a) throw new Error(`tenant: pass ${p.id} runs ${p.a}-${p.b}, expected to start at ${t}`); t = p.b; } if (t !== N - HOLD) throw new Error(`tenant: passes end at ${t}, expected ${N - HOLD}`); })();
const DW = (env: Env) => Math.round(env.W * env.scale), DH = (env: Env) => Math.round(env.H * env.scale);
const copyInto = (dst: Layer, src: Layer | null) => { const c = dst.ctx; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; c.clearRect(0, 0, 8192, 8192); if (src) c.drawImage(src.canvas as CanvasImageSource, 0, 0); };
const sheetGfx = (L: Layer, env: Env) => new Gfx(L.ctx, env, 0, CHAR_M);
const stateAt = (env: Env, i: number): Layer | null => {
  if (i < 0) return null;
  const key = `tn:state:${i}:${env.scale}:${env.W}x${env.H}`, hit = env.cache.get(key) as Layer | undefined; if (hit) return hit;
  const prev = stateAt(env, i - 1), L = env.canvas(DW(env), DH(env)); copyInto(L, prev);
  runPass(sheetGfx(L, env), PASS_LIST[i].steps(), 1);
  env.cache.set(key, L); env.cache.delete(`tn:state:${i - 3}:${env.scale}:${env.W}x${env.H}`);
  return L;
};
const passProgress = (f: number, a: number, b: number) => clamp((f - a) / ((b - a) * 0.88));

// ---------------------------------------------------------------- words
type Cap = { from: number; to: number; text: string };
const CAPS: Cap[] = [
  { from: 60, to: 180, text: "In 2021, a 24-year-old woman\nrented the cheapest apartment\nin Ravenwood." },
  { from: 180, to: 300, text: "$700 a month.\nNo questions asked." },
  { from: 300, to: 420, text: "The landlord called it\na “quiet unit.”" },
  { from: 420, to: 540, text: "One bedroom. One window.\nOne shared wall.\nHe didn’t say who was\non the other side." },
  { from: 540, to: 660, text: "Because that apartment had\nbeen sealed for five years." },
  { from: 660, to: 840, text: "Bolted from the outside.\nNo tenant. No mail.\nNo water." },
  { from: 840, to: 1020, text: "The first night,\nshe heard breathing\nthrough the wall." },
  { from: 1020, to: 1200, text: "Slow. Steady.\nKeeping time\nwith her own." },
  { from: 1200, to: 1320, text: "“I told myself\nit was the pipes.”" },
  { from: 1320, to: 1500, text: "She started leaving her phone\nrecording while she slept." },
  { from: 1500, to: 1680, text: "On the ninth night,\nat 3:14 a.m.,\nthe audio picks up a voice." },
  { from: 1680, to: 1860, text: "It isn’t speaking to her.\nIt’s repeating her." },
  { from: 1860, to: 2040, text: "Every word she’d said that day.\nPlayed back,\none hour late." },
  { from: 2040, to: 2220, text: "She called the police\non a Tuesday." },
  { from: 2220, to: 2400, text: "A hairline crack in the wall.\nBehind it,\na lens." },
  { from: 2400, to: 2580, text: "The officer knocked on\nthe sealed door out of habit." },
  { from: 2580, to: 2640, text: "Something knocked back." },
  { from: 2640, to: 2760, text: "Inside, they found\na mattress. A chair\nfacing the wall." },
  { from: 2760, to: 2880, text: "Dust in the\nflashlight beam." },
  { from: 2880, to: 3120, text: "Forty-one Polaroids.\nAll of her, asleep.\nDated in the same handwriting." },
  { from: 3120, to: 3300, text: "On the floor, a receipt.\nSix weeks before she moved in:\na drill bit, a camera,\nand one tube of caulk." },
  { from: 3300, to: 3420, text: "The man was never identified.\nThe apartment is sealed again." },
  { from: 3420, to: 3510, text: "The recording from her ninth night\nis still the only evidence\nanyone has." },
  { from: 3510, to: 3600, text: "She still lives in Ravenwood.\nShe just doesn’t sleep\nfacing the wall." },
];
type Ovl = { from: number; to: number; text: string; x: number; y: number; px: number; a?: number; light?: boolean; rate?: number };
const OVL: Ovl[] = [
  { from: 0, to: 60, text: "Ravenwood, Oregon.\nPopulation 4,112.", x: 540, y: 760, px: 66, rate: 1 },
  { from: 150, to: 300, text: "$700 / month", x: 540, y: 1350, px: 52 },
  { from: 700, to: 840, text: "SEALED — 2016", x: 735, y: 1140, px: 34 },
  { from: 1570, to: 1680, text: "3:14 AM", x: 540, y: 1250, px: 64, light: true },
  { from: 1790, to: 2040, text: "Mom, I’m fine.", x: 540, y: 1010, px: 44, a: 0.55, light: true },
  { from: 1805, to: 2040, text: "Mom, I’m fine.", x: 549, y: 1018, px: 44, a: 0.22, light: true },
  { from: 1840, to: 2040, text: "I can’t keep doing this.", x: 540, y: 1075, px: 40, a: 0.55, light: true },
  { from: 1855, to: 2040, text: "I can’t keep doing this.", x: 531, y: 1083, px: 40, a: 0.22, light: true },
  { from: 1890, to: 2040, text: "Please let me sleep.", x: 540, y: 1140, px: 40, a: 0.55, light: true },
  { from: 1905, to: 2040, text: "Please let me sleep.", x: 549, y: 1148, px: 40, a: 0.22, light: true },
  { from: 1760, to: 1900, text: "2:14 AM", x: 300, y: 880, px: 34 },
  { from: 1830, to: 1990, text: "3:14 AM", x: 780, y: 880, px: 34 },
  { from: 3200, to: 3300, text: "HARDWARE & SUPPLY", x: 540, y: 725, px: 28 },
  { from: 3210, to: 3300, text: "DRILL BIT       6.49", x: 540, y: 815, px: 30 },
  { from: 3225, to: 3300, text: "CAMERA        39.99", x: 540, y: 880, px: 30 },
  { from: 3240, to: 3300, text: "CAULK            4.29", x: 540, y: 945, px: 30 },
  { from: 3260, to: 3300, text: "TOTAL         50.77", x: 540, y: 1215, px: 32 },
  { from: 3500, to: 3600, text: "Fictional case. Names and places invented.", x: 540, y: 1560, px: 26, light: true, a: 0.7, rate: 1.6 },
];
let fontOn = false;
const ensureFont = () => {
  if (fontOn) return; fontOn = true;
  const g = globalThis as unknown as { FontFace?: new (f: string, s: ArrayBuffer, d?: Record<string, string>) => { load(): Promise<unknown> }; document?: { fonts: { add(f: unknown): void } } };
  if (!g.FontFace || !g.document) return;
  const bin = atob(LORA_BOLD), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  const face = new g.FontFace("TenantLora", u8.buffer, { weight: "1 1000", style: "normal" }); g.document.fonts.add(face); void face.load();
};
ensureFont();
const CREAM = "#ece5d5";
const typed = (ctx: Ctx, env: Env, text: string, cx: number, y0: number, px: number, lh: number, chars: number, light: boolean, alpha = 1) => {
  const k = env.scale; let used = 0; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = alpha; ctx.textBaseline = "alphabetic"; ctx.textAlign = "left"; ctx.font = `700 ${px * k}px "TenantLora", Georgia, serif`;
  text.split("\n").forEach((ln, i) => { const part = ln.slice(0, Math.max(0, chars - used)); used += ln.length + 1; if (!part) return;
    const x = (cx * k) - ctx.measureText(ln).width / 2, y = (y0 + i * lh) * k;
    ctx.lineJoin = "round"; ctx.lineWidth = 9 * k; ctx.strokeStyle = light ? "rgba(27,25,23,0.9)" : "rgba(236,229,213,0.9)"; ctx.strokeText(part, x, y);
    ctx.fillStyle = light ? CREAM : INK; ctx.fillText(part, x, y); });
  ctx.restore();
};
const drawWords = (ctx: Ctx, f: number, env: Env) => {
  const cap = CAPS.find((c) => f >= c.from && f < c.to);
  if (cap) typed(ctx, env, cap.text, 540, cap.text.split("\n").length > 3 ? 180 : 230, 60, 80, Math.floor((f - cap.from) * 2.6), f >= 3300);
  for (const o of OVL) if (f >= o.from && f < o.to) typed(ctx, env, o.text, o.x, o.y, o.px, o.px * 1.3, Math.floor((f - o.from) * (o.rate ?? 1.2)), o.light ?? f >= 3300, o.a ?? 1);
};
// motion that is a pure function of the frame: the breath through the wall, the knocks, the lens, the dust
const drawLive = (ctx: Ctx, f: number, env: Env) => {
  const k = env.scale; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.strokeStyle = CREAM; ctx.lineCap = "round";
  if (f >= 880 && f < 1320) for (let j = 0; j < 3; j++) { const t = (((f - 880) / 72) + j / 3) % 1; ctx.globalAlpha = 0.5 * (1 - t) * clamp((f - 880) / 20); ctx.lineWidth = 3 * k; ctx.beginPath(); ctx.arc(796 * k, 1200 * k, (30 + 250 * t) * k, Math.PI * 0.62, Math.PI * 1.38); ctx.stroke(); }
  if (f >= 2400 && f < 2640) { ctx.strokeStyle = CREAM; for (const [t0, cx, cy, big] of [[2470, 540, 1010, 1], [2500, 540, 1010, 1], [2530, 540, 1010, 1], [2590, 540, 1010, 2], [2612, 540, 1010, 2]] as const) { const t = (f - t0) / 36; if (t < 0 || t > 1) continue; ctx.globalAlpha = (0.8 - 0.7 * t) * (big === 2 ? 1 : 0.6); ctx.lineWidth = (big === 2 ? 8 : 4) * k; ctx.beginPath(); ctx.ellipse(cx * k, cy * k, (50 + 260 * t) * k, (50 + 260 * t) * k * 1.2, 0, 0, Math.PI * 2); ctx.stroke(); } }
  if (f >= 2230 && f < 2400) { const p = 0.5 + 0.5 * Math.sin((f - 2230) * 0.16); ctx.globalAlpha = 0.25 + 0.45 * p; ctx.lineWidth = 3 * k; ctx.beginPath(); ctx.arc(510 * k, 1030 * k, (44 + 10 * p) * k, 0, Math.PI * 2); ctx.stroke(); }
  if (f >= 2700 && f < 2880) { const r = rng(777); ctx.fillStyle = CREAM; for (let i = 0; i < 46; i++) { const x0 = 300 + r() * 560, y0 = 1000 + r() * 380, sp = 0.15 + r() * 0.4, ph = r() * 6.3; const x = x0 + Math.sin((f * 0.04) + ph) * 14 + (f - 2700) * sp * 0.4, y = y0 - ((f - 2700) * sp * 0.9) % 380 - 0; if (y < 900) continue; ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.arc(x * k, y * k, (1.4 + r() * 1.8) * k, 0, Math.PI * 2); ctx.fill(); } }
  ctx.restore();
};

// dust in the air, always drifting: cream on the dark scenes, charcoal on the bare ones
const LIGHT_SCENES: [number, number][] = [[0, 320], [540, 840], [3120, 3300]];
const drawMotes = (ctx: Ctx, f: number, env: Env) => {
  const k = env.scale, r = rng(4242), onLight = LIGHT_SCENES.some(([a, b]) => f >= a && f < b);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = onLight ? INK : CREAM;
  for (let i = 0; i < 34; i++) { const x0 = r() * W, y0 = 520 + r() * 980, sx = (r() - 0.5) * 0.5, sy = -0.12 - r() * 0.35, ph = r() * 6.3, rad = 2.2 + r() * 2.4;
    const x = ((x0 + sx * f + Math.sin(f * 0.03 + ph) * 18) % W + W) % W, y = 520 + (((y0 - 520) + sy * f) % 980 + 980) % 980;
    ctx.globalAlpha = onLight ? 0.28 : 0.4; ctx.beginPath(); ctx.arc(x * k, y * k, rad * k, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
};
export const drawTenant = (ctx: Ctx, f: number, env: Env) => {
  let sheet: Layer | null;
  if (f >= N - HOLD) sheet = stateAt(env, PASS_LIST.length - 1);
  else {
    const i = PASS_LIST.findIndex((p) => f >= p.a && f < p.b), p = passProgress(f, PASS_LIST[i].a, PASS_LIST[i].b);
    const wkey = `tn:work:${env.scale}:${env.W}x${env.H}`; let work = env.cache.get(wkey) as Layer | undefined; if (!work) { work = env.canvas(DW(env), DH(env)); env.cache.set(wkey, work); }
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
  drawLive(ctx, f, env);
  drawWords(ctx, f, env);
};

export const tenant: Film = {
  meta: { title: "The tenant behind the wall · charcoal", W, H, fps: FPS, bpm: 60, durationFrames: N, captions: CAPS, poster: 2320, kind: "drawing", holds: [[3571, 3600, "the final card, held"]] },
  assets: { images: {} },
  shots: [{ id: "tenant", start: 0, end: N, draw: drawTenant }],
};
void lerp; void resample; void noiseAt; void bounds;
