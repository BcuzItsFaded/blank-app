import { Easing } from "remotion";
import { nudge, swap, track } from "../lib/motion";
import { makeWalk } from "../lib/walk";
import type { Lids, Mouth } from "../puppet/Face";
import type { Pose } from "../puppet/Puppet";
import type { CrowLook } from "./Cast";
import { BOLT, FLOOR, PORCH, SEAT } from "./Set";
import { BOLTED, CODA, crowJaw, FIREOUT, JUMP, LASTWAVE, mouthAt, SNAP, VANISH } from "./timeline";

const quick = Easing.out(Easing.quad);
const side = (t: number) => (Math.floor(t * 12) % 2 ? 1 : -1);
const blink = (t: number, at: number[], base: Lids): Lids => { for (const b of at) { if (t >= b && t < b + 0.09) return "half"; if (t >= b + 0.08 && t < b + 0.18) return "closed"; } return base; };
const bump = (t: number, a: number, b: number, c: number, d: number) => track(t, [[a, 0], [b, 1], [c, 1], [d, 0]]);

/* ---------- Ivy ---------- */
export const ivyOut = (t: number): Pose => {
  const up = bump(t, 1.5, 2.0, 10.2, 11.0), swing = Math.sin(t * 8.4) * track(t, [[9.9, 1], [10.5, 0]]), shock = track(t, [[10.2, 0], [10.6, 1]]);
  return {
    x: 300, y: PORCH, hip: { x: 0, y: Math.sin(t * 2.2) * 1.4 - up * 2 * Math.abs(swing) }, lean: 2 + swing * 1.5 - shock * 6, headR: 3 + swing * 2 - shock * 4, swing: swing * 5 + Math.sin(t * 1.7) * 2,
    nearHand: { x: -52 + shock * 30, y: -132 - shock * 30, bend: 1 }, farHand: { x: 56 + up * (80 + swing * 17), y: -136 - up * (158 - Math.abs(swing) * 6), bend: -1, r: up > 0.5 ? 186 + swing * 18 : undefined },
    nearFoot: { x: -22, y: 0 }, farFoot: { x: 24, y: 0 },
    face: { mouth: swap<Mouth>(t, [[0, "smile"], [10.35, "rest"], [10.7, "gasp"]]), lids: blink(t, [2.9, 4.6, 10.0], t > 10.6 ? "wide" : "open"), browY: 3 + shock * 12, browR: 1 - shock * 14, gazeX: 0.75, gazeY: -0.45, yaw: 0.6, pitch: -0.25 },
  };
};
const ix = (t: number) => track(t, [[11.5, 200], [12.5, 520], [23.8, 520], [23.81, 440], [33.6, 440], [34.7, 372], [35.75, 372], [36.4, 350]]);
const run = makeWalk(ix, 230, 34);
export const ivyIn = (t: number): Pose => {
  const bolting = t >= 33.5 && t < 36.1, reach = bump(t, 34.4, 34.85, BOLTED + 0.25, 35.9), slide = track(t, [[34.95, 0], [BOLTED, 1]], quick), x = ix(t), s = run.stand(t), fear = track(t, [[41.6, 0], [42, 1]]) * side(t), point = bump(t, 12.7, 13.1, 14.3, 14.7), relief = bump(t, 36.0, 36.5, 38.6, 39.4), dread = track(t, [[38.7, 0], [39.6, 1]]);
  const pane = bump(t, 23.7, 23.8, 33.4, 33.5), sw = Math.sin(run.phase(t) * Math.PI * 2) * (1 - s);
  return {
    x, y: FLOOR + 6, flip: bolting, hip: { x: 0, y: -Math.abs(sw) * 6 + Math.sin(t * 2.4) * 1.3 }, lean: (1 - s) * 9 - relief * 5 + pane * 6 + reach * 5 - dread * 5 + fear * 0.6, headR: -point * 3 - pane * 5 + relief * -4 + dread * 3 + fear * 0.6, swing: sw * 12 + Math.sin(t * 1.9) * 2,
    nearHand: reach > 0 ? { x: -44 + reach * (44 + (x - BOLT.x) + 24 - slide * 40), y: -140 - reach * 124, bend: 1 } : { x: -46 - sw * 40 + dread * 34 + pane * 16, y: -134 - (1 - s) * 26 - dread * 58, bend: 1 },
    farHand: { x: 50 + sw * 40 + point * 84 + pane * 34 - dread * 22, y: -134 - (1 - s) * 26 - point * 146 - pane * 70 - dread * 66, bend: -1, shape: point > 0.4 ? "point" : "mitt" },
    nearFoot: run.foot(t, 0, -20), farFoot: run.foot(t, 0.5, 24),
    face: {
      mouth: mouthAt(t, "ivy", swap<Mouth>(t, [[11.5, "gasp"], [14.8, "frown"], [23.8, "O"], [26, "frown"], [33.5, "grimace"], [35.3, "rest"], [37.6, "smile"], [38.7, "rest"], [39.3, "frown"], [41.7, "grimace"]])),
      lids: blink(t, [13.7, 24.6, 34.2, 36.3, 38.6, 40.9], swap<Lids>(t, [[11.5, "wide"], [13.6, "open"], [23.8, "wide"], [35.4, "open"], [36.1, "half"], [36.45, "closed"], [36.75, "open"], [39.5, "wide"]])),
      browY: track(t, [[11.5, 14], [14.9, 8], [23.8, 13], [35.4, 9], [36.4, 4], [38.6, 4], [39.5, 15]]), browR: track(t, [[11.5, -12], [35.4, -13], [36.4, -4], [38.6, -4], [39.5, -17]]),
      gazeX: track(t, [[11.5, 0.8], [23.7, 0.8], [23.8, 0.55], [35.7, 0.7], [36.2, 0.1], [38.6, 0.1], [38.9, 0.5], [39.4, 0.95]], quick), gazeY: track(t, [[14, 0.1], [23.7, 0], [23.8, -0.75], [33.4, -0.7], [33.6, 0.1], [36.3, 0.1], [38.8, 0], [39.4, -0.1]], quick),
      yaw: track(t, [[11.5, 0.6], [36.0, 0.6], [36.4, 0.1], [38.7, 0.1], [39.5, 0.65]]), pitch: track(t, [[23.7, 0], [23.8, -0.45], [33.4, -0.4], [33.6, 0], [36.3, -0.2], [38.6, 0.1], [39.4, 0]]),
    },
  };
};
export const doorAt = (t: number) => ({ open: t < 12.6 ? track(t, [[11.9, 1], [12.4, 0]]) : t < 23.8 ? 0 : track(t, [[34.55, 0.75], [34.85, 0]], Easing.in(Easing.quad)), bolt: t < 23 ? 0 : track(t, [[34.95, 0], [BOLTED, 1]], quick), shake: t > 49 && t < JUMP ? side(t) : 0 });

/* ---------- Grandpa ---------- */
/** Whoever sits here sits exactly the same way. */
const seated = (t: number, paper: { x: number; y: number }): Pick<Pose, "x" | "y" | "flip" | "hip" | "lean" | "swing" | "nearHand" | "farHand" | "nearFoot" | "farFoot"> => {
  const root = SEAT.x - 16, lx = root - paper.x, ly = paper.y - (FLOOR + 6);
  return { x: root, y: FLOOR + 6, flip: true, hip: { x: 0, y: 118 + Math.sin(t * 1.6) * 1.2 }, lean: -5, swing: 0, nearHand: { x: lx - 122, y: ly + 40, bend: 1, r: 170 }, farHand: { x: lx + 124, y: ly + 40, bend: -1, r: 190 }, nearFoot: { x: 118, y: 2 }, farFoot: { x: 158, y: -2 } };
};
export const paperAt = (t: number) => {
  const drop = t < 18.2 ? bump(t, 15.05, 15.5, 17.7, 18.1) : t < 40 ? 0 : track(t, [[42.9, 0], [44.7, 1]]), fall = track(t, [[FIREOUT + 0.2, 0], [FIREOUT + 0.75, 1]], Easing.in(Easing.quad));
  return { x: SEAT.x - 48 - fall * 90, y: 1126 + drop * 172 + Math.sin(t * 1.9) * 1.5 + fall * 230, r: 2 - drop * 5 + (t > 26 && t < 30 ? side(t) * 0.5 : 0) - fall * 60, fold: drop * 0.4, shown: t < 49.3 };
};
export const grandpaSits = (t: number): Pose => ({
  ...seated(t, paperAt(t)), headR: 2 + Math.sin(t * 2.1) * 1.5,
  face: { mouth: mouthAt(t, "grandpa", "smile"), lids: blink(t, [15.9, 17.4], "open"), browY: track(t, [[15.4, 0], [15.8, 8], [16.4, 3]]), browR: -2, gazeX: 0.85, gazeY: 0.15, yaw: 0.45, pitch: 0.1 },
});
export const GX = 700;
export const grandpaRuns = (t: number): Pose => {
  const w = Math.sin(t * 9);
  return { x: GX + 40 + (t - 30.8) * 14, y: 1322 + Math.abs(w) * -5, scale: 0.62, flip: true, hip: { x: 0, y: 0 }, lean: 6 + w * 2, headR: -4 + w * 2, swing: 0, nearHand: { x: 56 + w * 14, y: -322 + w * 10, bend: 1 }, farHand: { x: 172 + w * 8, y: -540 + w * 8, bend: -1, r: 186 }, nearFoot: { x: -30, y: 0 }, farFoot: { x: 40, y: 0 },
    face: { mouth: mouthAt(t, "grandpa", "gasp"), lids: "wide", browY: 12, browR: -12, gazeX: 0.8, gazeY: 0.1, yaw: 0.5, pitch: 0 } };
};

/* ---------- the scarecrow ---------- */
export type Shown = { pose: Pose; look: CrowLook };
const blank = { mouth: "rest" as Mouth, lids: "open" as Lids, browY: 0, browR: 0, gazeX: 0, gazeY: 0 };
/** Slow, jointed waves, as if copying something it has watched. */
const wave = (t: number, a: number, b: number) => { const up = track(t, [[a, 0], [a + 0.75, 1], [b, 1], [b + 0.6, 0]]); return { up, w: Math.sin((t - a - 0.75) * 5.2) * (t > a + 0.7 && t < b ? 1 : 0) }; };
export const onPost = (t: number): boolean => t < VANISH || t >= CODA;
export const crowOnPost = (t: number): { pose: Pose; look: CrowLook } => {
  const coda = t >= CODA, v = coda ? wave(t, LASTWAVE, 70) : wave(t, 7.0, 9.4), sway = t < 11.5 || coda ? Math.sin(t * 1.3) * 1.2 : 0, snap = coda ? track(t, [[SNAP, 0], [SNAP + 0.1, 1]], quick) : 0;
  const turn = coda ? track(t, [[60.9, -0.75], [61.5, -0.3]]) : track(t, [[5.9, 0.2], [6.9, -0.7], [18.2, -0.7], [19.6, -0.7], [20.4, -0.2]]);
  return {
    pose: { x: 0, y: -14, hip: { x: 0, y: 0 }, lean: sway * 0.6, swing: 4 + sway * 5,
      headR: (coda ? track(t, [[60.7, 13], [61.4, -9]]) : track(t, [[5.8, 14], [6.7, 15], [7.1, -8], [18, -8], [20.2, -8], [20.6, 9]])) * (1 - snap) + sway + snap * side(t) * 5,
      nearHand: { x: -216, y: -450, bend: 1, r: 4 + sway * 5 }, farHand: { x: 214 - v.up * (54 - v.w * 34), y: -454 - v.up * (134 - Math.abs(v.w) * 10), bend: v.up > 0.5 ? -1 : 1, r: v.up > 0.5 ? 180 + v.w * 20 : 2 - sway * 5 },
      nearFoot: { x: -26 + sway * 4, y: 8, r: 24 }, farFoot: { x: 28 + sway * 4, y: 4, r: 30 }, face: { ...blank, yaw: turn * (1 - snap), pitch: 0.25 * (1 - snap) } },
    look: { rip: snap, glow: snap, coat: "own", scarf: coda },
  };
};
export const inChair = (t: number): { pose: Pose; look: CrowLook } => {
  const up = track(t, [[FIREOUT + 0.35, 0], [FIREOUT + 1.5, 1]]), s = seated(t, paperAt(t)), hang = track(t, [[FIREOUT + 0.2, 0], [FIREOUT + 0.7, 1]]), wake = track(t, [[45.0, 0], [45.5, 1]]), h = (a: number, b: number) => a + (b - a) * hang;
  return {
    pose: { ...s, x: s.x - up * 96, hip: { x: 0, y: s.hip.y * (1 - up) + (up > 0 && up < 1 ? side(t) * 3 : 0) }, lean: -5 + up * 13,
      headR: t < 42 ? 0 : track(t, [[44.6, 4], [45.2, 14], [47.9, 17], [48.4, -6], [49.8, 12]]) + (t > 45.3 && t < 47.9 ? side(t) * crowJaw(t) * 3 : 0),
      nearHand: { x: h(s.nearHand.x, -40), y: h(s.nearHand.y, s.hip.y - 290 + 14), bend: 1, r: h(170, 8) }, farHand: { x: h(s.farHand.x, 96), y: h(s.farHand.y, s.hip.y - 290 - 10), bend: -1, r: h(190, -6) },
      nearFoot: { x: 118 - up * 138, y: 2 }, farFoot: { x: 158 - up * 126, y: -2 }, face: { ...blank, yaw: track(t, [[42, 0.5], [45.4, 0.25]]), pitch: 0.1 } },
    look: { rip: Math.max(wake * 0.2 + crowJaw(t) * 0.6, track(t, [[49.9, 0], [50.6, 0.55]])), glow: track(t, [[45.0, 0], [45.3, 1]]), coat: "grandpa" },
  };
};
/** Head-first at the lens. */
export const lunge = (t: number, now: number): { pose: Pose; look: CrowLook } => {
  const k = track(now, [[JUMP, 1.15], [JUMP + 0.4, 2.35], [JUMP + 0.55, 2.6]], quick), n = Math.floor(t * 12);
  return { pose: { x: 1100 + nudge(n, 60) * 10, y: 1010 + 548 * k + nudge(n, 61) * 10, scale: k, hip: { x: 0, y: 0 }, lean: nudge(n, 62) * 4, headR: nudge(n, 63) * 9, swing: 0, nearHand: { x: -196, y: -530 + nudge(n, 64) * 14, bend: 1, r: 160 }, farHand: { x: 194, y: -520 + nudge(n, 65) * 14, bend: -1, r: 200 }, nearFoot: { x: -26, y: 0 }, farFoot: { x: 26, y: 0 }, face: { ...blank, yaw: 0, pitch: 0.1 } },
    look: { rip: track(now, [[JUMP, 0.8], [JUMP + 0.35, 1.55]]), glow: 1, coat: "grandpa" } };
};

/* ---------- weather and light ---------- */
export const windAt = (t: number) => (t < 11.5 ? 1 : t >= 30.8 && t < 34 ? 0.5 : t >= CODA && t < 61 ? 0.8 : 0);
/** The cloud over the moon. */
export const moonAt = (t: number) => (t > 18 && t < 24 ? track(t, [[21.5, 1], [21.9, 0.05], [22.35, 0.05], [22.8, 1]]) : 1);
export const fireAt = (t: number) => (t < FIREOUT ? 1 + nudge(Math.floor(t * 12), 62) * 0.07 : track(t, [[FIREOUT, 0.6], [FIREOUT + 0.25, 0]]));
export const lanternAt = (t: number) => (t >= 23.8 && t < 34 ? 250 - (t - 23.8) * 9 : t >= 35 && t < 49 ? 130 : null);
