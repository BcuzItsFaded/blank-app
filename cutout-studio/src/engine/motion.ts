/** Frames actually drawn. The export repeats each one to make a standard 24 fps file. */
export const FPS = 12;
/** Puppets are posed on twos: 12 distinct poses a second, whatever the video frame rate. */
export const POSE = 12;

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Repeatable pseudo-random number in 0..1 */
export const rnd = (seed: number) => {
  const s = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
/** 0→1 between two times (seconds), linear: cutouts slide, they do not ease politely. */
export const ramp = (t: number, from: number, to: number) => clamp((t - from) / (to - from));
/** Overshoot, for pops and slams. */
export const pop = (t: number, from: number, dur = 0.25) => {
  const p = ramp(t, from, from + dur);
  return p >= 1 ? 1 : p <= 0 ? 0 : 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2;
};
/** Value from the last key whose time has passed: hard, comedic switches. */
export const pick = <T,>(t: number, keys: [number, T][]): T => {
  let v = keys[0][1];
  for (const [at, k] of keys) if (t + 1e-6 >= at) v = k;
  return v;
};
/** True on blink poses. Every character gets an irregular rhythm from its seed. */
export const blinking = (tAbs: number, seed: number) => {
  const slot = Math.floor(tAbs / 2.6);
  const at = slot * 2.6 + 0.4 + rnd(slot * 7 + seed) * 1.8;
  return tAbs >= at && tAbs < at + 0.17;
};
