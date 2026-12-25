import { Easing } from "remotion";
import { nudge, swap, track } from "../lib/motion";
import type { FaceState, Lids, Mouth } from "../puppet/Face";
import type { Pose } from "../puppet/Puppet";
import type { DollyLook } from "./Cast";
import { BED, CHAIR, FLOOR, SHELF } from "./Set";
import { FLASHES, itJaw, JUMP, mouthAt, OFF, THUMPS, WATCH } from "./timeline";

const quick = Easing.out(Easing.quad), linear = Easing.linear;
const side = (t: number) => (Math.floor(t * 12) % 2 ? 1 : -1);
const blink = (t: number, at: number[], base: Lids): Lids => { for (const b of at) { if (t >= b && t < b + 0.09) return "half"; if (t >= b + 0.08 && t < b + 0.18) return "closed"; } return base; };

/** Two soft pulses and a tail. */
export const flashAt = (t: number) => Math.max(0, ...FLASHES.map((f) => { const u = t - f; return u < 0 || u > 0.8 ? 0 : u < 0.09 ? 1 : u < 0.2 ? 0.35 : u < 0.32 ? 0.8 : 0.6 * (1 - (u - 0.32) / 0.48); }));
export const lampAt = (t: number) => (t >= OFF ? 0 : 1 + nudge(Math.floor(t * 12), 62) * 0.025);
export const hopAt = (t: number) => Math.max(0, ...THUMPS.map((k) => (t >= k && t < k + 0.26 ? 1 - (t - k) / 0.26 : 0)));
/** The bed is lifted from below. */
export const heaveAt = (t: number) => (t < 46 || t >= JUMP ? 0 : track(t, [[48.3, 0], [48.5, 9], [48.9, 3], [49.5, 3], [49.75, 13], [50.3, 5], [51.2, 5], [51.5, 17], [52.1, 9]]) + (t > 48.3 ? side(t) * 1.1 : 0));

/* ---------- Owen ---------- */
export const owenStands = (t: number) => t >= 18.8 && t < 24.4;
const standing = (t: number): Pose => {
  const d = dollyAt(t)!, step = track(t, [[19.95, 0], [20.4, 1]]), x = 412 - step * 88, held = t < 21.0;
  const press = track(t, [[21.0, 0], [21.3, 1], [21.75, 1], [22.1, 0]]), lock = track(t, [[21.9, 0], [22.2, 1], [22.7, 1], [23.1, 0]]), hips = track(t, [[22.9, 0], [23.3, 1]]), y = held ? d.y - FLOOR - 82 : -196;
  const reach = held ? x - d.x : 120;
  return {
    x, y: FLOOR + 6, flip: true, hip: { x: 0, y: -Math.sin(step * Math.PI) * 5 + press * 8 }, lean: track(t, [[19.9, -4], [20.5, 10], [21.7, 14], [22.1, 8], [22.7, 8], [23.2, -5]]),
    headR: track(t, [[19.9, 0], [20.5, 6], [22.6, 6], [23.2, -4], [23.5, 3], [23.7, -4], [23.9, -3]]), swing: 0,
    nearHand: { x: (held ? reach - 24 : 104 + lock * 40) * (1 - hips) - 46 * hips, y: y * (1 - hips) + lock * 24 * (1 - hips) - 152 * hips - press * 4, bend: hips > 0.5 ? 1 : 1 },
    farHand: { x: (held ? reach + 24 : 126 + lock * 30) * (1 - hips) + 50 * hips, y: (y + press * 6 + lock * 30) * (1 - hips) - 152 * hips, bend: hips > 0.5 ? -1 : 1 },
    nearFoot: { x: -20 + Math.sin(step * Math.PI) * 6, y: -Math.sin(step * Math.PI) * 12 }, farFoot: { x: 24, y: 0 },
    face: { mouth: swap<Mouth>(t, [[0, "frown"], [21.75, "rest"], [22.6, "smile"]]), lids: blink(t, [19.6, 21.7, 23.9], swap<Lids>(t, [[0, "open"], [22.9, "half"], [23.6, "open"]])), browY: track(t, [[21.6, 0], [22.8, 6]]), browR: track(t, [[21.7, 15], [22.8, 3]]), gazeX: 0.6, gazeY: track(t, [[20.2, 0.3], [20.8, 0.9], [22.7, 0.9], [23.1, 0.2]]), yaw: 0.65, pitch: track(t, [[20.2, 0.2], [20.9, 0.7], [22.7, 0.7], [23.1, 0]]) },
  };
};
/** 1 = flat on the pillow, 0 = sitting up. */
const lying = (t: number) => (t < 11.3 ? 1 : track(t, [[26.9, 0], [27.8, 1], [31.9, 1], [32.0, 0]]));
export const owen = (t: number): Pose => {
  if (owenStands(t)) return standing(t);
  const l = lying(t), fear = track(t, [[40.7, 0], [41.6, 1], [47, 1.5]]) * side(t), off = track(t, [[25.9, 0], [26.3, 1], [26.6, 1], [26.9, 0]]), pt = track(t, [[32.5, 0], [32.75, 1], [34.0, 1], [34.4, 0]]), jab = Math.max(0, Math.sin((t - 32.8) * 8)) * pt * 6, jump = t >= JUMP ? 1 : 0;
  const face: FaceState = {
    mouth: mouthAt(t, swap<Mouth>(t, [[0, "rest"], [11.3, "frown"], [16.6, "grimace"], [24.4, "smile"], [28, "rest"], [34.4, "frown"], [40.0, "rest"], [40.9, "O"], [41.6, "grimace"], [48.6, "frown"], [51.4, "grimace"], [JUMP, "gasp"]])),
    lids: blink(t, [12.4, 13.6, 25.8, 33.4, 38.9, 42.0, 47.4, 50.4], swap<Lids>(t, [[0, "closed"], [11.3, "open"], [14.6, "wide"], [16.4, "open"], [24.4, "half"], [25.2, "open"], [26.9, "half"], [27.4, "closed"], [32.0, "open"], [40.75, "wide"]])),
    browY: track(t, [[11.3, 8], [14.6, 4], [15, 9], [24.4, 3], [32, 4], [38.2, 2], [40.6, 3], [40.9, 15], [47, 17], [JUMP, 24]]), browR: track(t, [[11.3, -10], [14.6, -8], [14.9, 15], [16.6, -8], [24.4, 2], [32, 14], [34.4, 9], [38.4, 8], [40.5, 2], [40.9, -15], [47, -20]]),
    gazeX: track(t, [[11.3, 0.9], [32, 0.9], [40.65, 0.8], [40.85, 0.3], [47.4, 0.6], [47.7, 0.95], [48.6, 0.95], [48.9, 0.4], [51.2, 0.5], [JUMP, 0.9]], quick), gazeY: track(t, [[11.3, 0], [12.4, 0.15], [32, 0.4], [40.65, 0.2], [40.85, 1], [47.4, 0.9], [47.8, 0.7], [51.0, 0.7], [51.5, 0.35], [JUMP, -0.2]], quick),
    yaw: track(t, [[11.3, 0.7], [14.6, 0.75], [26, 0.7], [26.3, -0.6], [26.8, 0], [32, 0.75], [38.2, 0.65], [40.6, 0.5], [41.4, 0.3], [47.6, 0.5], [51, 0.45], [JUMP, 0.7]]), pitch: track(t, [[11.3, 0], [32, 0.2], [40.7, 0.1], [41.3, 0.6], [47, 0.5], [51.4, 0.3], [JUMP, -0.2]]),
  };
  return {
    x: 1310 - l * 48, y: BED.top + 164, flip: true, hip: { x: 0, y: Math.sin(t * (l > 0.5 ? 1.6 : 2.4)) * 1.4 }, swing: 0,
    lean: -62 * l + (1 - l) * (track(t, [[11.3, -14], [14.7, -12], [15, 5], [16.5, 2], [24.4, -12], [25.9, -12], [26.3, -26], [26.9, -12], [32, -4], [32.6, 8], [34.2, 6], [38.2, -4], [40.7, -4], [41.4, -12], [47, -15], [51.4, -21], [JUMP, -30]]) + fear * 0.4),
    headR: -30 * l + (1 - l) * (track(t, [[11.3, 5], [14.8, -4], [15.6, 4], [24.6, 5], [25.6, -2], [32.5, 0], [34, 5], [38.3, 6], [40.6, 8], [40.9, 0], [41.6, 9], [47, 8], [JUMP, 0]]) + fear * 0.5) + jump * side(t) * 2,
    nearHand: { x: 34 - off * 150, y: -196 - off * 70, bend: off > 0.5 ? -1 : 1 }, farHand: { x: 56 + pt * (100 + jab), y: -190 - pt * 74, bend: 1, shape: pt > 0.4 ? "point" : "mitt" },
    nearFoot: { x: 104, y: -84 }, farFoot: { x: 112, y: -92 }, face,   // legs stretched out under the quilt
  };
};
export const coversAt = (t: number) => ({
  x: 1300 - lying(t) * 20 + track(t, [[40.7, 0], [47, 0]]), grip: (t >= 11.3 && t < 14.7) || t >= 40.9,
  y: track(t, [[0, 1205], [11.29, 1205], [11.3, 1172], [12.2, 1160], [14.6, 1160], [14.75, 1204], [26.9, 1206], [38.2, 1206], [40.8, 1202], [41.5, 1166], [47, 1160], [51.2, 1154], [52, 1140]]) + track(t, [[40.7, 0], [41.6, 1]]) * side(t) * 1.1,
});

/* ---------- the doll: watch where she looks ---------- */
export const dollyAt = (t: number): { x: number; y: number; s: number; look: DollyLook } | null => {
  const look = (o: Partial<DollyLook>): DollyLook => ({ headR: 0, yaw: 0, pitch: 0, lid: 0, gazeX: 0, gazeY: 0, jaw: 0, kick: 0, ...o });
  if (t < 8.6) return { x: SHELF.x - 6, y: SHELF.y - 26, s: 1, look: look({ headR: track(t, [[7.3, 3], [7.7, 11]]), yaw: 0.6, pitch: 0.4, gazeX: 0.8, gazeY: track(t, [[7.2, 0.3], [7.5, 0.85]], quick), kick: 1 }) };
  if (t < 11.3) return { x: CHAIR.x + 2, y: CHAIR.y - 24, s: 1.02, look: look({ headR: 9 + track(t, [[10.2, 0], [10.5, 6]]), yaw: 0.8, pitch: 0.6, gazeX: 0.95, gazeY: 0.75, kick: -2 }) };
  if (t < 18.8) return { x: 868, y: BED.top - 14, s: 1, look: look({ headR: track(t, [[12.9, 5], [13.2, 9], [17.4, 9], [17.9, 14]]), yaw: 0.35, pitch: track(t, [[17.4, 0.9], [17.9, 1.5]]), lid: 0.22, gazeX: 0.45, gazeY: track(t, [[17.2, 0.75], [17.5, 1.05]], quick), kick: 2 }) };
  if (t < 21.65) return { x: track(t, [[20.0, 292], [20.45, 178]]), y: track(t, [[18.8, 1350], [19.4, 1342], [20.0, 1346], [20.45, 1288], [21.05, 1486]]), s: 0.84, look: look({ headR: track(t, [[18.8, 4], [20.4, -6], [21, 8]]), yaw: 0.9, pitch: 0.5, gazeX: 1, gazeY: 0.6, kick: 4 + Math.sin(t * 7) * 5 }) };
  return null;
};
export const boxAt = (t: number) => ({ open: t < 18.8 ? 0 : track(t, [[21.32, 1], [21.66, 0]], Easing.in(Easing.quad)), lock: t < 18.8 ? 0 : track(t, [[22.1, 0], [22.5, 1]], linear) });

/* ---------- what lives there ---------- */
export const watching = (t: number) => (at: number) => { const o = track(t, [[WATCH + at, 0], [WATCH + at + 0.2, 1]], quick); return t < WATCH || t >= JUMP ? 0 : ((t + at * 1.7) % 2.9 < 0.12 && t > 46 ? 0.08 : o); };
export const grin = (t: number) => ({ show: t >= JUMP ? 0 : track(t, [[45.9, 0], [46.5, 1]]), open: itJaw(t) * 0.75 + track(t, [[45.9, 0], [46.8, 0.12]]), gy: track(t, [[46.6, 0], [47.2, -0.8]]) });
const P = (x: number, y: number) => [x, y] as [number, number];
/** Elbows stay wide so the arms frame the face instead of crossing it. */
export const arms = (t: number) => t < 47.2 || t >= JUMP ? [] : [
  { from: P(900, 1490), to: P(track(t, [[47.2, 930], [48.1, 960]]), track(t, [[47.2, 1660], [48.05, 1196], [48.3, 1222]])), bend: -1, curl: track(t, [[48.0, 0], [48.35, 0.75]]), tap: t > 49.8 && t < 51 ? t * 13 : 0, r: -6 },
  { from: P(1330, 1490), to: P(track(t, [[48.6, 1300], [49.5, 1290], [50.9, 1290], [52.1, 1448]]), track(t, [[48.6, 1660], [49.45, 1290], [49.7, 1312], [50.9, 1312], [51.4, 1180], [52.1, 1120]])), bend: 1, curl: track(t, [[49.4, 0], [49.75, 0.75], [50.9, 0.75], [51.4, 0.1]]), tap: t > 51.4 ? t * 9 : 0, r: track(t, [[50.9, 5], [51.8, -34]]) },
];
