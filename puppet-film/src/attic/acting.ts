import { Easing } from "remotion";
import { Key, nudge, swap, track } from "../lib/motion";
import { makeWalk } from "../lib/walk";
import type { FaceState, Lids, Mouth } from "../puppet/Face";
import type { Pose } from "../puppet/Puppet";
import type { CutterLook, DollLook } from "./Cast";
import { FLOOR, SLOT } from "./Set";
import { CUT, CLOSE, jawAt, mouthAt, OUT, SNIPS, WAKE } from "./timeline";

const quick = Easing.out(Easing.quad), linear = Easing.linear;
const blink = (t: number, at: number[], base: Lids): Lids => { for (const b of at) { if (t >= b && t < b + 0.09) return "half"; if (t >= b + 0.08 && t < b + 0.18) return "closed"; } return base; };

/* ---------- lantern ---------- */
export const litAt = (t: number) => {
  if (t >= OUT[0] && t < OUT[1]) return 0;
  if (t > OUT[0] - 0.75 && t < OUT[0]) return [0.9, 0.4, 1, 0.65, 1, 0.45, 0.85, 0.3, 0.1][Math.floor((t - OUT[0] + 0.75) * 12)] ?? 0.4;
  for (const s of SNIPS) if (t >= s && t < s + 0.34) return [0.45, 0.85, 0.35, 0.9][Math.floor((t - s) * 12)] ?? 1;
  return track(t, [[34.4, 1], [35.2, 0.88], [CUT, 0.8]]) * (1 + nudge(Math.floor(t * 12), 61) * 0.05);
};

/* ---------- Nell ---------- */
const stop = (i: number) => SLOT[i].x - 150;
const nx = (t: number) => t < 7.6 ? track(t, [[0.7, -520], [6.6, 290]], linear) + track(t, [[6.6, 0], [7.6, stop(0) - 290]], quick)
  : track(t, [[11.3, stop(0)], [12.05, stop(1)], [12.8, stop(1)], [13.55, stop(2)], [14.25, stop(2)], [15.0, stop(3)], [20.2, stop(3)], [21.1, 1150]]);
const walk = makeWalk(nx, 148, 26);
export const NELL_STEPS = walk.steps(0.5, 21.2);

export const nell = (t: number): Pose => {
  const ph = walk.phase(t), still = walk.stand(t), go = 1 - still;
  const start = Math.max(0, ...SNIPS.map((s) => (t >= s && t < s + 0.4 ? 1 - (t - s) / 0.4 : 0)));       // jolts at each snip
  const shiver = track(t, [[25.6, 0], [28, 1], [38.8, 1.6]]) * (Math.floor(t * 12) % 2 ? 1 : -1);
  const touch = t >= 35.95 && t < 36.4 ? 1 - (t - 35.95) / 0.45 : 0;
  const point = track(t, [[10.0, 0], [10.35, 1], [11.2, 1], [11.5, 0.45], [11.85, 1], [12.7, 1], [13.0, 0.45], [13.35, 1], [14.15, 1], [14.45, 0.45], [14.8, 1], [15.8, 1], [16.2, 0], [21.2, 0], [21.7, 1], [23.7, 1], [24.25, 0]]);
  const face: FaceState = {
    mouth: mouthAt(t, "nell", swap<Mouth>(t, [[0, "rest"], [7.6, "O"], [8.4, "smile"], [15.9, "smile"], [20.3, "rest"], [24.25, "U"], [25.3, "frown"], [29.6, "U"], [30.9, "frown"], [35.9, "grimace"], [36.6, "gasp"], [37.7, "gasp"]])),
    lids: blink(t, [2.2, 4.8, 8.9, 12.6, 15.7, 21.4, 23.2, 26.6, 32.4, 33.9], swap<Lids>(t, [[0, "open"], [24.22, "wide"], [24.9, "open"], [25.32, "wide"], [33.0, "open"], [35.5, "wide"]])),
    browY: track(t, [[1, 3], [7.4, 4], [7.8, 13], [10, 7], [16, 7], [20.3, 4], [21.6, 9], [24.18, 3], [24.3, 15], [25.2, 8], [25.4, 17], [31.6, 13], [33.4, 6], [35.4, 7], [35.6, 16], [37, 19]]),
    browR: track(t, [[7, 0], [7.8, -5], [16, -3], [24.2, 0], [24.4, -12], [25.4, -17], [33.4, -12], [35.6, -18], [37.7, -22]]),
    gazeX: track(t, [[0.8, 0.7], [2.6, 0.7], [2.8, -0.5], [3.5, -0.5], [3.7, 0.7], [7.6, 0.8], [23.9, 0.9], [24.35, 0], [24.8, -0.9], [31.6, -0.9], [32.9, -0.7], [33.3, 0.2], [35.5, 0.2], [35.9, 0.95], [37.6, 0.95], [37.72, 0]], quick),
    gazeY: track(t, [[7.4, 0], [7.8, -0.7], [23.8, -0.6], [24.3, 0], [35.5, 0], [35.9, -0.45], [37.6, -0.5], [37.72, 0]], quick),
    yaw: track(t, [[1, 0.7], [2.6, 0.75], [2.9, 0.2], [3.5, 0.2], [3.9, 0.75], [23.9, 0.8], [25.5, 0.75], [26.6, -0.85], [32.6, -0.85], [33.5, -0.2], [35.4, -0.1], [35.8, 0.1], [37.6, 0.15], [37.75, 0]]),
    pitch: track(t, [[7.4, 0], [7.9, -0.8], [23.9, -0.7], [24.3, 0], [32, 0.1], [33.6, 0.3], [35.6, -0.1]]),
  };
  return {
    x: nx(t), y: FLOOR + 6, hip: { x: -touch * 5 + shiver * 0.5, y: go * (4 + Math.cos(ph * Math.PI * 4) * 4) - still * 3 + start * 5 + track(t, [[33, 0], [36, 6]]) + Math.sin(t * 2.2) * 0.8 * still },
    lean: go * 4 + track(t, [[9.9, 0], [10.3, -3], [16, -3], [20.3, 0], [21.8, 4], [23.9, 4], [24.3, -5], [26.6, -3], [33, -2], [35.9, -3], [36.1, -8], [37.6, -7]]) + shiver * 0.3,
    headR: go * Math.sin(ph * Math.PI * 4) * 1.6 + track(t, [[2.7, 0], [3, -4], [3.7, 0], [7.4, 0], [7.9, -8], [10.2, -6], [16, -6], [20.3, -3], [22, 5], [23.9, 2], [24.3, -4], [26.6, -3], [33.2, 4], [35.5, 2], [36, -8], [37.7, -4], [38.5, 0]]) + shiver * 0.6,
    swing: go * Math.sin(ph * Math.PI * 4 - 0.8) * 7 + Math.sin(t * 2) * 1.5 + start * 9 + touch * 9 + shiver,
    nearHand: { x: track(t, [[7.4, 26], [7.9, 44], [10, 30], [24, 34], [24.4, 22], [26.4, 14], [33, 22], [38, 16]]) + go * Math.sin(ph * Math.PI * 2) * 5 + shiver * 0.8, y: track(t, [[7.4, -158], [7.9, -200], [10, -176], [24, -168], [24.4, -186], [33, -150], [36, -164]]) + go * Math.cos(ph * Math.PI * 4) * 3, bend: 1 },
    farHand: { x: track(t, [[0, 40], [24.4, 40], [25.4, 26], [38, 24]]) + point * 78, y: track(t, [[0, -140], [24.2, -140], [25.4, -196], [38, -200]]) - point * 178, bend: 1, shape: point > 0.4 ? "point" : "mitt" },
    nearFoot: walk.foot(t, 0.5, -20), farFoot: walk.foot(t, 0, 22), face,
  };
};

/* ---------- the Cutter ---------- */
export type CutterPose = { pose: Pose; look: CutterLook; shears: number; front: boolean };
const blank = (yaw: number, pitch: number): FaceState => ({ mouth: "rest", lids: "open", browY: 0, browR: 0, gazeX: 0, gazeY: 0, yaw, pitch });
const feet = { nearFoot: { x: 0, y: 0 }, farFoot: { x: 0, y: 0 } };
export const cutter = (t: number): CutterPose | null => {
  if (t < 10) { // just another old coat, until she has gone past
    const k = track(t, [[4.75, 0], [5.6, 1]]);
    return { front: false, shears: 0, look: { veil: 1 - k * 0.45, jaw: 0, glint: track(t, [[5.3, 0], [5.5, 1]]), gaze: 1, hands: false }, pose: { ...feet, x: -140, y: FLOOR, scale: 0.72, hip: { x: 0, y: 26 }, lean: 0, headR: 16 - k * 9, swing: k * 4, nearHand: { x: -58, y: -285 }, farHand: { x: 56, y: -285 }, face: blank(k * 0.9, 0.7 - k * 0.5) } };
  }
  if (t >= 27.4 && t < OUT[0]) {
    const k = track(t, [[29.25, 0], [30.3, 1]]);
    return { front: false, shears: track(t, [[29.7, 0], [30.0, 24], [30.2, 24], [30.3, 0]]), look: { veil: 1 - track(t, [[29.0, 0], [29.8, 1]]), jaw: k * 0.25, glint: track(t, [[28.85, 0], [29.1, 1]]), gaze: 0.6, hands: t > 29.3 }, pose: { ...feet, x: -140, y: FLOOR, scale: 0.72 + k * 0.16, hip: { x: 0, y: 26 - k * 26 }, lean: k * 4, headR: 16 + track(t, [[29.2, 0], [30.2, -40]]), swing: k * 8, nearHand: { x: -58 + k * 30, y: -285 - k * 170 }, farHand: { x: 56 + k * 80, y: -285 - k * 190 }, face: blank(0.5, 0.6 - k * 0.8) } };
  }
  if (t >= 33.3 && t < 37.7) {
    const d = track(t, [[33.3, 0], [35.1, 1]]), h = track(t, [[34.9, 0], [35.95, 1]]), tap = Math.sin(t * 9) * 2.5 * (t > 36.1 ? 1 : 0);
    return { front: h > 0.5, shears: 0, look: { veil: 0, jaw: Math.max(jawAt(t), track(t, [[36.9, 0], [37.6, 0.45]])), glint: 1, gaze: 0.8, hands: true }, pose: { ...feet, x: 1585, y: FLOOR, flip: true, scale: 0.95, hip: { x: 0, y: -170 + d * 360 }, lean: 30 + d * 4, headR: 18 + d * 34 + track(t, [[36.6, 0], [37.5, 12]]) + Math.sin(t * 3) * 1.5, swing: Math.sin(t * 2.2) * 5, nearHand: { x: 120, y: -330 }, farHand: { x: 300 + h * 98, y: -500 + h * 196 + tap, r: 50 - h * 34 + tap, bend: -1 }, face: blank(0.3, 0.1) } };
  }
  return null;
};
/** Where her eyes are in the world, so their gleam can be added on top of the darkness. */
export const eyesAt = (c: CutterPose): [number, number][] => {
  const { pose: p } = c, rad = Math.PI / 180, k = p.scale ?? 1, a = p.lean * rad, b = (p.lean * 0.4 + p.headR) * rad;
  const nx = p.hip.x + 272 * Math.sin(a), ny = -470 + p.hip.y - 272 * Math.cos(a);
  return [-24, 24].map((e) => { const x = e + p.face.yaw * 15 + c.look.gaze * 7, y = -158 + p.face.pitch * 10; return [p.x + (p.flip ? -k : k) * (nx + x * Math.cos(b) - y * Math.sin(b)), p.y + k * (ny + x * Math.sin(b) + y * Math.cos(b))]; });
};
/** The shears that come down either side of her. */
export const shearsAt = (t: number) => ({ open: track(t, [[37.7, 14], [38.15, 27], [CUT, 27]], quick) - track(t, [[CUT, 0], [CLOSE, 25]], Easing.in(Easing.cubic)), y: track(t, [[37.7, 700], [38.15, 925], [CLOSE, 940]], quick) });

/* ---------- the chain ---------- */
export const dolls = (t: number): DollLook[] => SLOT.map((_, i) => {
  const wake = i === 4 ? WAKE : WAKE + 1.45 - i * 0.02, up = t >= wake ? 1 : 0, keys: Key[] = [[wake - 0.05, 0], [wake + 0.15, 1]];
  return { eyes: up, head: (i === 3 ? track(t, [[22.5, 0], [22.9, 13], [40, 13], [40.1, 0]]) : i === 1 ? track(t, [[18, 0], [18.4, -9], [40, -9], [40.1, 0]]) : 0) + track(t, keys, quick) * (i === 4 ? 9 : 16), gaze: i === 4 ? 0 : 0.7, swing: Math.sin(t * 0.9 + i * 0.8) * 1.4 };
});
