import { Easing } from "remotion";
import { nudge, swap, track } from "../lib/motion";
import { makeWalk } from "../lib/walk";
import type { FaceState, Lids, Mouth } from "../puppet/Face";
import type { Pose } from "../puppet/Puppet";
import type { Look } from "./Cast";
import { FLOOR, PLANE } from "./Set";
import { GRAB, JUMP, LEADS, LEAVES, MORNING, mouthAt, NIGHT2, NIGHT3, SHEET, SHH } from "./timeline";

const quick = Easing.out(Easing.quad);
const side = (t: number) => (Math.floor(t * 12) % 2 ? 1 : -1);
const blink = (t: number, at: number[], base: Lids): Lids => { for (const b of at) { if (t >= b && t < b + 0.09) return "half"; if (t >= b + 0.08 && t < b + 0.18) return "closed"; } return base; };
const bump = (t: number, a: number, b: number, c: number, d: number) => track(t, [[a, 0], [b, 1], [c, 1], [d, 0]]);

/* What the body does. The boy and the reflection are driven from the same sheet, at different times. */
type Body = { wave: number; ws: number; point: number; up: number; tilt: number; lean: number; reach: number; fuss: number; bang: number; shh: number };
const rest: Body = { wave: 0, ws: 0, point: 0, up: 0, tilt: 0, lean: 0, reach: 0, fuss: 0, bang: 0, shh: 0 };
const HOME = 372;
const ex = (t: number) => track(t, [[4.4, 210], [5.7, HOME], [30.0, HOME], [30.45, 402], [31.1, 402], [31.5, 432], [32.1, 432], [32.6, 464], [MORNING - 0.1, 464], [MORNING, HOME], [LEAVES + 0.1, HOME], [LEAVES + 1.7, 40], [LEAVES + 2.9, -230], [52.4, -230], [52.41, 190], [SHH, 372], [58, 372]]);
const steps = makeWalk(ex, 150, 24);
const act = (t: number): Body => {
  if (t < NIGHT2) return { ...rest, wave: bump(t, 6.3, 6.7, 7.9, 8.3), ws: Math.sin((t - 6.7) * 9), point: bump(t, 8.8, 9.1, 10.1, 10.4), tilt: track(t, [[8.7, 0], [9.0, -7], [10.2, -5], [10.6, 0]]), lean: bump(t, 8.8, 9.2, 10.1, 10.5) * 7 };
  if (t < NIGHT3) return { ...rest, tilt: track(t, [[11.2, 0], [11.5, 13], [12.1, 13], [12.4, -13], [12.9, -13], [13.2, 0]]), up: bump(t, 12.9, 13.2, 14.0, 14.4), lean: track(t, [[11.2, 0], [11.5, 5], [12.1, 5], [12.4, -5], [12.9, -5], [13.2, 0]]) };
  if (t < LEADS) return { ...rest, wave: bump(t, 15.7, 16.1, 17.7, 18.2), ws: Math.sin((t - 16.1) * 9) * track(t, [[17.2, 1], [17.7, 0]]), tilt: track(t, [[18.7, 0], [19.0, 6]]), lean: track(t, [[18.7, 0], [19.1, 7], [22.6, 7], [23.4, -5]]) };
  if (t < MORNING) return { ...rest, wave: bump(t, 26.0, 26.9, 28.9, 29.5), ws: Math.sin((t - 26.9) * 4) * track(t, [[27.1, 0], [27.4, 1]]) * 0.8, tilt: track(t, [[27.5, 0], [27.75, 20], [29.4, 20], [29.7, 0]], quick), lean: track(t, [[29.8, 0], [30.2, 4]]), reach: track(t, [[31.2, 0], [32.55, 1]]) };
  return { ...rest, fuss: bump(t, 39.9, 40.3, 41.7, 42.1), ws: Math.sin(t * 7), wave: bump(t, 42.1, 42.4, 43.0, 43.3) * 0.98, tilt: track(t, [[43.5, 0], [43.8, -9], [45.2, -9], [45.5, 5], [46.4, 5]]), shh: track(t, [[SHH - 0.1, 0], [SHH + 0.2, 1], [55.0, 1], [55.2, 0]]) };
};
const bodyPose = (b: Body, x: number, t: number, flip: boolean, st: number): Pick<Pose, "x" | "y" | "flip" | "hip" | "lean" | "headR" | "swing" | "nearHand" | "farHand" | "nearFoot" | "farFoot"> => {
  const s = steps.stand(st), sw = Math.sin(steps.phase(st) * Math.PI * 2) * (1 - s), hit = b.bang * Math.max(0, Math.sin(t * 13)) * 20, gap = PLANE - x;
  const f = { x: 52 + sw * 34, y: -134 }, n = { x: -48 - sw * 34, y: -134 };
  const to = (v: { x: number; y: number }, k: number, x1: number, y1: number) => { v.x += (x1 - v.x) * k; v.y += (y1 - v.y) * k; };
  to(f, b.wave, 134 + b.ws * 15, -298); to(f, b.point, 140, -262); to(f, b.up, 122, -330); to(n, b.up, -118, -330); to(f, b.reach, gap - 14, -252); to(f, b.fuss, 78 + b.ws * 9, -352); to(f, b.bang, 116 - hit, -300); to(n, b.bang, -112 + hit * 0.7, -304); to(n, b.shh, 19, -254);
  return { x, y: FLOOR + 6, flip, hip: { x: 0, y: Math.sin(t * 2.1) * 1.3 - Math.abs(sw) * 4 }, lean: b.lean + (1 - s) * 4 + b.bang * 7, headR: b.tilt + b.lean * -0.3, swing: 0,
    nearHand: { ...n, bend: b.bang > 0.3 || b.up > 0.3 ? -1 : 1, r: b.up > 0.5 ? 170 : b.bang > 0.5 ? 176 : b.shh > 0.5 ? 178 : undefined, shape: b.shh > 0.4 ? "point" : b.bang > 0.5 ? "fist" : "mitt" },
    farHand: { ...f, bend: -1, r: b.wave > 0.5 ? 186 + b.ws * 16 : b.up > 0.5 || b.fuss > 0.5 ? 190 : b.reach > 0.6 || b.bang > 0.5 ? 184 : undefined, shape: b.point > 0.5 ? "point" : b.wave > 0.5 || b.reach > 0.5 || b.bang > 0.5 || b.up > 0.5 ? "fist" : "mitt" },
    nearFoot: steps.foot(st, 0, -21), farFoot: steps.foot(st, 0.5, 22) };
};

/* ---------- in the hall ---------- */
export const taken = (t: number) => t >= MORNING;
export const outside = (t: number): { pose: Pose; look: Look } => {
  const b = act(t);
  if (taken(t)) {   // not Eli
    const back = t > 52.5, sly = t > 43.1 && t < LEAVES ? track(t, [[46.5, 0], [46.75, 1]]) : 0;
    return { look: { flipped: !(t > LEAVES && t < 52.4) /* his letter reads backwards whichever way he turns */, grin: track(t, [[SHH + 1.6, 0], [SHH + 1.95, 0.75]]) }, pose: { ...bodyPose(b, ex(t), t, t > LEAVES && t < 52.4, t), face: {
      mouth: mouthAt(t, "other", sly || t < 43.6 || back ? "smile" : "rest"), lids: blink(t, [41.0, 44.2], back ? "open" : swap<Lids>(t, [[39, "open"], [46.5, "half"]])), browY: 3 + sly * 5, browR: back ? 6 : 0, gazeX: t < 43.4 || back ? 0.75 : track(t, [[43.5, 0.7], [43.7, -0.9], [46.3, -0.9], [46.5, 0.95]], quick), gazeY: 0, yaw: t < 43.4 || back ? 0.6 : track(t, [[43.5, 0.6], [43.8, -0.5], [46.3, -0.5], [46.55, 0.6]]), pitch: 0 } } };
  }
  const fear = track(t, [[26.2, 0], [27.0, 1]]), shake = fear * side(t), grab = track(t, [[GRAB, 0], [GRAB + 0.12, 1]]);
  const pose = bodyPose(b, ex(t) + grab * 14 + (grab ? side(t) * 3 : 0), t, false, t);
  pose.lean += fear * -7 + shake * 0.6 - grab * 8; pose.headR += shake * 0.6;
  // the free arm still belongs to him: it pulls at the one that does not
  pose.nearHand.x += (track(t, [[28.0, 0], [28.4, 1], [35, 1]]) * (pose.farHand.x - 26 - pose.nearHand.x)) * 0.62; pose.nearHand.y += track(t, [[28.0, 0], [28.4, 1]]) * -96;
  const face: FaceState = {
    mouth: mouthAt(t, "eli", swap<Mouth>(t, [[0, "smile"], [7.0, "rest"], [7.4, "smile"], [NIGHT2, "smile"], [12.6, "rest"], [NIGHT3, "rest"], [16.0, "smile"], [16.9, "rest"], [17.6, "frown"], [25.6, "frown"], [26.5, "O"], [27.6, "grimace"], [30.0, "grimace"], [GRAB, "gasp"]])),
    lids: blink(t, [5.4, 8.4, 11.9, 15.3, 18.4, 20.2, 31.3], swap<Lids>(t, [[0, "open"], [16.9, "open"], [26.3, "wide"]])),
    browY: track(t, [[4, 3], [6.9, 3], [7.2, 9], [8.8, 5], [12, 5], [16.8, 6], [17.2, 10], [18.8, 2], [21.4, 2], [26, 6], [26.6, 15]]), browR: track(t, [[4, 0], [16.8, 0], [17.4, -8], [18.8, 9], [21.4, 9], [26, -4], [26.6, -17]]),
    gazeX: track(t, [[4.4, 0.8], [26.4, 0.8], [26.6, 0.9], [27.3, 0.9]]), gazeY: track(t, [[4.4, 0], [26.4, 0], [26.6, -0.85], [27.4, -0.85], [27.7, 0], [30.0, 0], [30.2, 0.95], [31.6, 0.95], [31.9, 0.1]], quick), yaw: 0.6, pitch: track(t, [[30.0, 0], [30.3, 0.4], [31.6, 0.4], [31.9, 0]]),
  };
  return { pose: { ...pose, face }, look: {} };
};

/* ---------- in the glass ---------- */
/** How far behind it is. Night three, it stops bothering. */
const lagged = (t: number) => (t < NIGHT2 ? Math.max(4.4, t - 0.55) : Math.max(NIGHT2, t - 1.15));
export const inside = (t: number): { pose: Pose; look: Look } => {
  const flip = true;
  if (t < NIGHT3) {
    const u = lagged(t), o = outside(u).pose;
    return { look: {}, pose: { ...o, x: 2 * PLANE - o.x, flip, face: { ...o.face, mouth: t > 9.2 && t < 11 ? "rest" : o.face.mouth === "smile" ? "smile" : "rest", lids: blink(u, [5.4, 8.4, 11.9], "open") } } };
  }
  if (t < MORNING) {
    const lead = t >= LEADS, b = lead ? act(t) : { ...rest, tilt: track(t, [[21.8, 0], [22.6, 6], [25.0, 9]]) }, o = bodyPose(b, lead ? ex(t) : HOME, t, flip, lead ? t : 6.5), grin = track(t, [[LEADS, 0], [34.75, 0], [35.0, 0.3], [35.7, 1]]);
    return { look: { grin, hollow: track(t, [[35.2, 0], [36.0, 1]]) }, pose: { ...o, x: 2 * PLANE - o.x, face: {
      mouth: mouthAt(t, "other", "smile"), lids: t > 33 ? "wide" : "open", browY: track(t, [[21.8, 2], [22.6, 7]]), browR: track(t, [[21.8, 0], [22.6, 5], [33, 7]]), gazeX: 0.85, gazeY: 0, yaw: track(t, [[21.4, 0.6], [22.4, 0.35], [25.4, 0.35], [25.7, 0.6], [32.8, 0.5], [35, 0.15]]), pitch: 0 } } };
  }
  // Eli. Made to copy, until the other one stops looking.
  const free = t >= LEAVES + 0.5, o = outside(t).pose, x = free ? track(t, [[LEAVES + 0.5, 2 * PLANE - HOME], [48.1, 704]]) : 2 * PLANE - HOME;
  if (!free) return { look: { flipped: true }, pose: { ...o, x, flip, face: { ...o.face, mouth: t > 43.1 ? "frown" : "smile", browR: t > 43.1 ? -14 : -6, browY: 7, lids: blink(t, [41.0, 44.2], "open") } } };
  const beat = [48.2, 48.5, 48.78, 49.4, 49.64, 49.86, 50.5, 50.72, 52.8, 53.1, 53.38], b: Body = { ...rest, bang: track(t, [[47.7, 0], [48.1, 1], [53.7, 1], [54.2, 0.7]]) }, last = Math.max(0, ...beat.map((k) => (t >= k - 0.06 && t < k + 0.16 ? 1 : 0)));
  const p = bodyPose({ ...b }, x, 0, flip, 6.5); p.farHand.x += last * 16 - 6; p.nearHand.x -= last * 14 - 6; p.headR += side(t) * 1.4;
  return { look: { flipped: true }, pose: { ...p, face: { mouth: mouthAt(t, "eli", swap<Mouth>(t, [[47, "O"], [48.1, "A"], [51.1, "grimace"], [51.8, "A"], [53.6, "grimace"]])), lids: blink(t, [51.3], "wide"), browY: 15, browR: -18, gazeX: 0.8, gazeY: 0, yaw: 0.45, pitch: 0 } } };
};
/** The arm that comes through. */
export const grabbing = (t: number): Pose | null => {
  if (t < GRAB || t >= JUMP) return null;
  const o = inside(t).pose, e = outside(t).pose, k = track(t, [[GRAB, 0], [GRAB + 0.12, 1]], quick);
  return { ...o, x: o.x - 30 * k, farHand: { x: o.farHand.x + k * 34, y: e.farHand.y + 14 - k * 4, bend: -1, r: 100, shape: "fist" } };
};
export const lunge = (t: number, now: number): { pose: Pose; look: Look } => {
  const k = track(now, [[JUMP, 1.25], [JUMP + 0.4, 2.9], [JUMP + 0.55, 3.2]], quick), n = Math.floor(t * 12), j = (c: number, a: number) => nudge(n, c) * a;
  return { look: { grin: track(now, [[JUMP, 1.1], [JUMP + 0.35, 1.5]]), hollow: 1.1, claws: true }, pose: { x: track(now, [[JUMP, 720], [JUMP + 0.35, 600]], quick) + j(60, 9), y: 1090 + 334 * k + j(61, 9), scale: k, flip: true, hip: { x: 0, y: 0 }, lean: j(62, 4), headR: j(63, 11), swing: 0,
    nearHand: { x: -150, y: -300 + j(64, 9), bend: -1, r: 165 }, farHand: { x: 150, y: -300 + j(65, 9), bend: 1, r: 195 }, nearFoot: { x: -20, y: 0 }, farFoot: { x: 20, y: 0 }, face: { mouth: "rest", lids: "wide", browY: 8, browR: 24, gazeX: 0, gazeY: 0, yaw: 0, pitch: 0.05 } } };
};

/* ---------- room ---------- */
export const candleAt = (t: number) => (t >= MORNING ? 0 : (t < NIGHT2 ? 1 : t < NIGHT3 ? 0.82 : track(t, [[NIGHT3, 0.66], [25.6, 0.6], [32.8, 0.42], [36.2, 0.32]])) + nudge(Math.floor(t * 12), 62) * 0.05);
export const crackAt = (t: number) => (t >= MORNING ? 0.3 : track(t, [[34.6, 0], [36.4, 1]], Easing.linear));
export const sheetAt = (t: number) => track(t, [[SHEET, 0], [SHEET + 0.55, 1]], Easing.in(Easing.quad));
export const stoppedAt = (t: number) => t >= 18.4 && t < MORNING;
