import { FPS, lerp, ramp, rnd } from "./motion";
import { Placed } from "./timeline";

/** The part of the world on screen at frame f of a beat, for this video shape. */
export const viewBox = (b: Placed, f: number, W: number, H: number) => {
  const time = f / FPS, cut = [...(b.cuts ?? [])].reverse().find((c) => time + 1e-6 >= c.at);
  const shot = cut?.shot ?? b.shot, start = cut?.at ?? 0, t = time - start;
  const next = b.cuts?.find((c) => c.at > time + 1e-6)?.at ?? b.frames / FPS;
  const c = H > W ? shot.tall : shot.wide;
  let z = lerp(1, shot.push ?? 1, t / (next - start));
  if (shot.snap) z *= lerp(1, shot.snap.to, ramp(t, shot.snap.at, shot.snap.at + 0.09));
  let { x, y } = c;
  x += (shot.pan?.[0] ?? 0) * t; y += (shot.pan?.[1] ?? 0) * t;
  const s = shot.shake;
  if (s && t >= s.at && t < s.at + s.for) {
    const a = s.amount * (s.for > 1 ? 1 : 1 - (t - s.at) / s.for);
    x += (rnd(f) - 0.5) * 2 * a; y += (rnd(f + 50) - 0.5) * 2 * a;
  }
  const w = c.w / z, h = (w * H) / W;
  return `${x - w / 2} ${y - h / 2} ${w} ${h}`;
};
