import { Easing, interpolate } from "remotion";
import { rng } from "./shapes";

export const FPS = 30;
export const POSES_PER_SECOND = 12;
/** Puppets are photographed 12 times a second; each pose is held until the next one. */
export const poseIndex = (frame: number) => Math.floor((frame * POSES_PER_SECOND) / FPS + 1e-6);
export const poseTime = (frame: number) => poseIndex(frame) / POSES_PER_SECOND;

export type Key = [t: number, v: number];
/** Eased keyframe track. Repeat a value to hold. */
export const track = (t: number, keys: Key[], ease = Easing.inOut(Easing.quad)) => {
  if (keys.length === 1 || t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) {
      return keys[i][0] === keys[i - 1][0] ? keys[i][1]
        : interpolate(t, [keys[i - 1][0], keys[i][0]], [keys[i - 1][1], keys[i][1]], { easing: ease });
    }
  }
  return keys[keys.length - 1][1];
};
/** Stepped track, for swapping replacement parts. */
export const swap = <T,>(t: number, keys: [number, T][]): T => {
  let v = keys[0][1];
  for (const [k, x] of keys) if (t >= k) v = x;
  return v;
};
/** Small per-pose handling error, -1..1. */
export const nudge = (pose: number, channel: number) => rng(pose * 131 + channel * 7919 + 5)() * 2 - 1;

/** Two-bone IK. Returns world rotations for limbs that hang along +y. bend = +1/-1 picks the elbow/knee side. */
export const ik = (ax: number, ay: number, bx: number, by: number, l1: number, l2: number, bend: number) => {
  let dx = bx - ax, dy = by - ay;
  const raw = Math.hypot(dx, dy) || 1, max = (l1 + l2) * 0.998, min = Math.abs(l1 - l2) + 4;
  const d = Math.min(max, Math.max(min, raw));
  dx *= d / raw; dy *= d / raw;
  const base = Math.atan2(-dx, dy);
  const k = Math.acos(Math.min(1, Math.max(-1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  const a1 = base + bend * k;
  const ex = ax - Math.sin(a1) * l1, ey = ay + Math.cos(a1) * l1;
  const a2 = Math.atan2(-(ax + dx - ex), ay + dy - ey);
  const deg = 180 / Math.PI;
  return { a1: a1 * deg, a2: a2 * deg, ex, ey, hx: ax + dx, hy: ay + dy };
};
