import { Easing } from "remotion";
import { swap, track } from "../lib/motion";
import type { FaceState, Lids, Mouth } from "../puppet/Face";
import type { Pose, V } from "../puppet/Puppet";
import type { ParcelState } from "../sets/Parcel";
import { BOX_KNOCKS, DOOR_OPEN, KNOCKS, LID, mouthAt, SLAM, speaking } from "./timeline";

const blinkAt = (t: number, at: number[], base: Lids): Lids => {
  for (const b of at) { if (t >= b && t < b + 0.09) return "half"; if (t >= b + 0.08 && t < b + 0.17) return "closed"; }
  return base;
};

const mix = (a: number, b: number, k: number) => a + (b - a) * k;

/* ---------------- Walter ---------------- */
const X0 = -330, X1 = 640, V0 = 200, CYCLE = 236, T0 = 1.05, STOP = 0.5;
const T1 = T0 + (X1 - X0 - (V0 * STOP) / 2) / V0; // begins to slow
export const ARRIVE = T1 + STOP;
const walkX = (t: number) => {
  if (t < T0) return X0;
  if (t < T1) return X0 + V0 * (t - T0);
  const u = Math.min(STOP, t - T1);
  return X0 + V0 * (T1 - T0) + V0 * u - (V0 * u * u) / (2 * STOP);
};
/** A planted foot stays exactly where it landed: phase comes from distance, never from time. */
const foot = (phase: number, rest: number, settle: number): V => {
  const p = ((phase % 1) + 1) % 1, half = CYCLE / 4;
  let x: number, y = 0, r = 0;
  if (p < 0.5) { x = half - CYCLE * p; r = p < 0.07 ? -14 : p > 0.42 ? (p - 0.42) * 190 : 0; if (r > 0) y = -r * 0.5; }
  else { const s = (p - 0.5) * 2, e = s * s * (3 - 2 * s); x = -half + 2 * half * e; y = -Math.sin(s * Math.PI) * 38 - (1 - s) * 7; r = 26 * (1 - s) - 16 * s; }
  return { x: x + (rest - x) * settle, y: y * (1 - settle), r: r * (1 - settle) };
};
const phaseAt = (t: number) => (walkX(t) - X0) / CYCLE;
/** Every heel strike: used for the crunch and for the print left behind. */
export const STEPS = (() => {
  const out: { t: number; x: number }[] = [];
  for (let t = T0, last = 0; t < ARRIVE; t += 1 / 60) { const k = Math.floor(phaseAt(t) * 2); if (k > last) { last = k; out.push({ t, x: walkX(t) + CYCLE / 4 }); } }
  return out;
})();

const pulse = (t: number, at: number[], d = 0.24) => { for (const k of at) if (t >= k && t < k + d) return 1 - (t - k) / d; return 0; };
export const parcelAt = (t: number): ParcelState & { x: number; y: number; r: number } => {
  const ph = phaseAt(t), going = t < ARRIVE ? 1 : 0, hit = pulse(t, BOX_KNOCKS), side = Math.floor(t * 12) % 2 ? 1 : -1;
  return {
    x: track(t, [[11.9, 74], [12.4, 96], [14.6, 96], [15.7, 73], [19.6, 73], [20.6, 84], [25.6, 84], [26.0, 92]]) + hit * 7 * side,
    y: track(t, [[11.9, -272], [12.4, -292], [15.5, -292], [16.1, -304], [18.6, -304], [19.4, -290], [27.0, -290], [27.12, -280], [27.5, -290]]) + going * Math.cos(ph * Math.PI * 4) * 4 - hit * 13,
    r: track(t, [[6.4, -3], [7.0, 4], [11, 4], [12.4, -4], [15.4, -3], [16.1, -8], [18.5, -7], [19.6, 0]]) + going * Math.sin(ph * Math.PI * 4) * 1.5 + hit * 6 * side,
    lid: track(t, [[LID, 0], [LID + 0.6, 24], [LID + 1.05, 24], [LID + 1.25, 29]]) + hit * 5,
    eyes: swap(t, [[0, 0], [LID + 0.42, 0.35], [LID + 0.58, 1], [LID + 1.2, 0.1], [LID + 1.33, 1], [LID + 1.9, 0.1], [LID + 2.02, 1]]),
    gazeX: track(t, [[LID + 0.8, -1], [LID + 1.4, -1], [LID + 1.6, 0.6]]),
    wiped: track(t, [[16.17, 0], [16.6, 1]], Easing.linear),
  };
};

export const walter = (t: number): Pose => {
  const ph = phaseAt(t), settle = track(t, [[ARRIVE - 0.34, 0], [ARRIVE, 1]]), go = 1 - settle;
  const b = parcelAt(t), q = (b.r * Math.PI) / 180;
  const grip = (x: number, y: number) => ({ x: b.x + x * Math.cos(q) - y * Math.sin(q), y: b.y + x * Math.sin(q) + y * Math.cos(q) });
  const holdFar = grip(86, 26), wipe = track(t, [[15.7, 0], [15.98, 1], [16.42, 1], [16.75, 0]]);
  const holdNear = grip(mix(-58, track(t, [[15.98, -44], [16.18, 34], [16.28, 4], [16.42, 46]]), wipe), mix(66, 4, wipe));
  const talk = speaking(t, "walter") ? Math.sin(t * 7.3) * 1.6 + Math.sin(t * 4.1) * 1.4 : 0;
  const flinch = pulse(t, BOX_KNOCKS, 0.3), slam = pulse(t, [SLAM + 0.05], 0.45);

  // free hand: knock, gesture at the number, back to the box
  const hit = Math.max(...KNOCKS.map((k) => Math.max(0, 1 - Math.abs(t - k) / 0.1)));
  const lift = track(t, [[6.5, 0], [6.95, 1], [10.9, 1], [11.3, 0]]);
  const gx = track(t, [[8.0, 150 + hit * 26], [8.5, 150], [9.1, 158], [9.6, 176], [10.0, 168], [10.4, 178], [10.9, 150]]), gy = track(t, [[8.0, -396], [8.5, -420], [9.1, -400], [9.6, -462], [10.0, -448], [10.4, -466], [10.9, -400]]);
  const free = lift > 0.02;
  const farHand: Pose["farHand"] = { x: holdFar.x + (gx - holdFar.x) * lift, y: holdFar.y + (gy - holdFar.y) * lift, bend: 1, shape: free ? (t < 8.1 ? "fist" : t > 9.3 && t < 10.75 ? "point" : "mitt") : "mitt", r: free ? -150 * lift : -70 };

  const face: FaceState = {
    mouth: mouthAt(t, "walter", swap<Mouth>(t, [[0, "rest"], [2.6, "smile"], [4.6, "rest"], [11.0, "rest"], [11.9, "smile"], [14.4, "rest"], [18.15, "frown"], [18.55, "gasp"], [19.5, "frown"], [24.4, "grimace"], [25.6, "gasp"], [26.4, "grimace"], [27.6, "frown"], [28.9, "grimace"], [30.0, "frown"]])),
    lids: blinkAt(t, [2.4, 4.3, 6.75, 9.0, 11.05, 13.2, 14.9, 17.5, 19.9, 21.6, 23.0, 27.75, 29.75], swap<Lids>(t, [[0, "open"], [15.9, "half"], [18.45, "wide"], [19.6, "open"], [20.6, "half"], [22.4, "open"], [24.4, "wide"], [26.2, "open"], [26.95, "wide"], [27.75, "open"], [28.4, "wide"], [29.75, "half"]])),
    browY: track(t, [[6.4, 0], [6.8, 5], [8.4, 3], [9.4, 9], [10.8, 3], [11.6, 10], [13, 7], [14.3, 1], [16, -3], [18.35, -3], [18.55, 17], [19.6, 9], [21, 1], [24.35, 2], [24.42, 18], [26, 12], [26.95, 19], [28.2, 4], [28.6, 16], [29.8, 6]]) + talk * 0.8,
    browR: track(t, [[11, 0], [11.8, -4], [14.4, 0], [16, 8], [18.35, 8], [18.6, -14], [20.4, -6], [21.4, 7], [24.35, 8], [24.45, -15], [29.6, -15], [29.9, -20]]),
    browAsym: track(t, [[14.2, 0], [14.6, 5], [15.8, 0], [20.8, 0], [21.5, 5], [24.3, 5], [24.4, 0]]),
    gazeX: track(t, [[1, 0.6], [5.6, 0.6], [6.5, 0.9], [11, 0.9], [14.3, 0.9], [14.6, 0.7], [18.35, 0.45], [18.5, 0], [19.6, 0], [19.8, 0.5], [25.6, 0.5], [25.85, 0.95], [27.6, 0.95], [28.1, 0.55], [29.7, 0.55], [29.85, 0]], Easing.out(Easing.quad)),
    gazeY: track(t, [[2.2, 0], [2.6, 0.5], [4.2, 0.5], [4.5, 0], [6.5, 0], [6.7, -0.5], [7.1, 0], [9.3, 0], [9.6, -0.5], [10.6, -0.4], [10.9, 0], [14.3, 0], [14.6, 0.9], [18.35, 0.9], [18.5, 0], [19.6, 0], [19.8, 0.95], [25.6, 0.95], [25.85, 0], [27.7, 0], [28.1, 0.95], [29.7, 0.95], [29.85, 0]], Easing.out(Easing.quad)),
    yaw: track(t, [[1, 0.8], [6.4, 0.8], [7, 0.9], [8.2, 0.9], [8.7, 0.55], [11, 0.6], [11.5, 0.95], [14.3, 0.9], [14.8, 0.5], [18.3, 0.4], [18.6, 0.05], [19.6, 0.05], [20, 0.5], [25.6, 0.5], [25.9, 0.95], [27.6, 0.95], [28.1, 0.45], [29.6, 0.45], [29.95, 0]]),
    pitch: track(t, [[2.2, 0], [2.7, 0.4], [4.3, 0.3], [4.6, 0], [6.5, -0.4], [7, 0], [9.6, -0.35], [10.8, 0], [14.3, 0], [14.8, 0.6], [16.3, 0.35], [18.3, 0.35], [18.6, -0.15], [19.6, 0], [20, 0.8], [24.38, 0.9], [24.5, 0.2], [25.4, 0.6], [25.9, 0], [27.7, 0], [28.1, 0.7], [29.6, 0.7], [29.95, 0]]),
  };
  return {
    x: walkX(t), y: 1512,
    hip: { x: track(t, [[11.9, 0], [12.4, 8], [14.6, 8], [15.6, 0], [24.38, 0], [24.5, -12], [26, -8], [SLAM, -4], [SLAM + 0.12, -20], [27.6, -8]]), y: go * (8 + Math.cos(ph * Math.PI * 4) * 5) - (1 - go) * 3 + track(t, [[ARRIVE, 0], [ARRIVE + 0.12, 5], [ARRIVE + 0.35, 0]]) + (1 - go) * Math.sin(t * 2) * 1.2 + slam * 7 },
    lean: go * 4 + track(t, [[6.9, 0], [7.2, 5], [8.0, 5], [8.6, 1], [9.4, 4], [10.8, 0], [12, 0], [12.5, 5], [14.4, 4], [15.6, -1], [18.35, 1], [18.6, -5], [19.8, 0], [23.5, 3], [24.38, 3], [24.5, -8], [25.5, -6], [26.8, -3], [SLAM + 0.1, -10], [27.7, -4], [28.2, 1], [28.6, -5], [30, -2]]) + talk * 0.5,
    headR: go * Math.sin(ph * Math.PI * 4) * 1.6 + track(t, [[2.3, 0], [2.7, 5], [4.3, 4], [4.6, 0], [6.5, -5], [7.1, 0], [8.6, 3], [9.5, -4], [10.9, 2], [12.4, 3], [14.3, 0], [14.8, 7], [15.8, 8], [17, 5], [18.35, 6], [18.6, -4], [19.7, 0], [20.2, 7], [22.4, 11], [24.38, 10], [24.5, -6], [25.8, -2], [27.7, 0], [28.2, 7], [29.6, 6], [30, 0]]) + talk,
    swing: go * Math.sin(ph * Math.PI * 4 - 0.8) * 9 + Math.sin(t * 2.3) * 2.5 + track(t, [[ARRIVE - 0.1, 0], [ARRIVE + 0.1, 12], [ARRIVE + 0.4, -6], [ARRIVE + 0.7, 0]]) + slam * 16 + flinch * 8,
    nearHand: { ...holdNear, bend: 1, r: -55 - wipe * 30 }, farHand,
    nearFoot: foot(ph + 0.5, -34, settle), farFoot: foot(ph, 30, settle), face,
  };
};

/* ---------------- Mrs Finch ---------------- */
export const doorAt = (t: number) => {
  if (t >= SLAM - 0.17) return track(t, [[SLAM - 0.17, 1], [SLAM, 0]], Easing.in(Easing.quad));
  return track(t, [[DOOR_OPEN, 0], [DOOR_OPEN + 0.3, 0.16], [DOOR_OPEN + 0.45, 0.16], [DOOR_OPEN + 1.05, 1]]);
};
export const doorShake = (t: number) => (pulse(t, KNOCKS, 0.13) * 2.4 + pulse(t, [SLAM], 0.4) * 6) * (Math.floor(t * 12) % 2 ? 1 : -1);

export const finch = (t: number): Pose => {
  const talk = speaking(t, "finch") ? Math.sin(t * 6.7) * 2 + Math.sin(t * 3.9) * 1.6 : 0;
  const pt = track(t, [[13.95, 0], [14.3, 1], [15.6, 1], [16.1, 0]]), jab = 6 * Math.max(0, Math.sin((t - 14.3) * 9)) * pt;
  const grab = track(t, [[26.45, 0], [26.7, 1]]);
  return {
    x: track(t, [[11.6, 930], [12.3, 905], [25.5, 905], [26.2, 905], [26.7, 925]]), y: 1468, flip: true, scale: 0.9,
    hip: { x: 0, y: Math.sin(t * 1.9) * 1.5 }, lean: track(t, [[12.2, 0], [12.7, 6], [13.9, 3], [14.3, 9], [15.6, 7], [16.2, 2], [24.4, 5], [24.6, -4], [25.6, 9], [26.1, 9], [26.5, -5]]) + talk * 0.4,
    headR: track(t, [[12.3, 0], [12.8, 7], [13.2, -5], [13.5, 6], [13.8, -4], [14.2, 3], [15.6, 6], [16.4, 0], [24.4, 4], [24.6, -4], [25.6, 8], [26.1, 2], [26.5, -4]]) + talk * 0.6, swing: Math.sin(t * 2.6) * 3 + talk,
    nearHand: { x: track(t, [[12.6, 8], [13.0, 62], [13.7, 58], [14.1, 8]]) + grab * 20, y: track(t, [[12.6, -232], [13.0, -282], [13.7, -276], [14.1, -232]]) - grab * 30, bend: 1, r: -110 },
    farHand: { x: 24 + pt * (150 + jab - 24) + grab * 88, y: -228 - pt * 50 - grab * 60, bend: 1, r: -110 + pt * 28, shape: pt > 0.3 ? "point" : "mitt" },
    nearFoot: { x: 0, y: 0 }, farFoot: { x: 0, y: 0 },
    face: {
      mouth: mouthAt(t, "finch", swap<Mouth>(t, [[0, "smile"], [15.5, "smile"], [17, "rest"], [24.4, "O"], [25.5, "rest"], [26.0, "grimace"]])),
      lids: blinkAt(t, [12.55, 13.75, 15.3, 17.2, 20.5, 23, 25.95], swap<Lids>(t, [[0, "open"], [13.1, "half"], [13.9, "open"], [24.4, "wide"], [25.9, "open"], [26.15, "wide"]])),
      browY: track(t, [[12.2, 0], [12.7, 7], [13.6, 2], [14.2, 8], [15.6, 3], [24.38, 3], [24.5, 12], [26, 4], [26.2, 14]]) + talk * 0.6, browR: track(t, [[12.6, 0], [13, -9], [13.9, -4], [14.4, 3], [24.4, 0], [24.5, -9], [26.2, -14]]),
      gazeX: track(t, [[13.9, 0.8], [25.5, 0.8], [26, 0.9]]), gazeY: track(t, [[12.6, 0], [14.0, 0.1], [14.25, 0.7], [15.5, 0.6], [15.7, -0.1], [24.3, 0], [24.5, 0.7], [25.9, 0.7], [26.05, -0.1]]),
      yaw: track(t, [[12.3, 0.8], [12.9, 0.5], [13.2, 0.85], [13.5, 0.4], [13.9, 0.8], [26, 0.8]]), pitch: track(t, [[12.6, 0], [14.2, 0.5], [15.6, 0.1], [24.4, 0.5], [26.05, 0.4], [26.2, -0.1]]),
    },
  };
};
