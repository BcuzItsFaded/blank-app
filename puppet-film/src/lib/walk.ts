import type { V } from "../puppet/Puppet";

/** Walks along any path x(t). The phase comes from distance travelled, so a planted foot stays where it landed. */
export const makeWalk = (x: (t: number) => number, cycle: number, lift: number) => {
  const x0 = x(0), phase = (t: number) => (x(t) - x0) / cycle;
  const speed = (t: number) => (x(t + 0.1) - x(t - 0.1)) / 0.2;
  const stand = (t: number) => { const k = Math.min(1, Math.abs(speed(t)) / 55); return 1 - k * k * (3 - 2 * k); };
  const foot = (t: number, offset: number, rest: number): V => {
    const p = (((phase(t) + offset) % 1) + 1) % 1, half = cycle / 4, s = stand(t);
    let fx: number, y = 0, r = 0;
    if (p < 0.5) { fx = half - cycle * p; r = p < 0.07 ? -12 : p > 0.42 ? (p - 0.42) * 170 : 0; if (r > 0) y = -r * 0.4; }
    else { const u = (p - 0.5) * 2, e = u * u * (3 - 2 * u); fx = -half + 2 * half * e; y = -Math.sin(u * Math.PI) * lift - (1 - u) * 5; r = 23 * (1 - u) - 13 * u; }
    return { x: fx + (rest - fx) * s, y: y * (1 - s), r: r * (1 - s) };
  };
  const steps = (from: number, to: number) => { const out: number[] = []; for (let t = from, last = Math.floor(phase(from) * 2); t < to; t += 1 / 60) { const k = Math.floor(phase(t) * 2); if (k > last) { last = k; out.push(t); } } return out; };
  return { phase, stand, foot, steps };
};
