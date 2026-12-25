import React from "react";
import { rnd } from "../engine/motion";

export type Weather = "rain" | "snow";
/** Falling paper dots or rain strokes, looping inside a box. */
export const Precip: React.FC<{ kind: Weather; t: number; x: number; y: number; w: number; h: number; n: number }> = ({ kind, t, x, y, w, h, n }) => {
  const snow = kind === "snow";
  const d = [...Array(n)].map((_, i) => {
    const v = snow ? 90 + rnd(i) * 90 : 900 + rnd(i) * 300, py = y + ((rnd(i + 99) * h + t * v) % h);
    const px = x + ((rnd(i + 7) * w + (snow ? Math.sin(t * 1.5 + i) * 22 : 0) + w) % w), r = (h > 800 ? 7 : 3.5) * (0.6 + rnd(i + 3) * 0.8);
    return snow ? `M${px - r},${py}a${r},${r} 0 1 0 ${2 * r},0a${r},${r} 0 1 0 ${-2 * r},0z` : `M${px},${py}l-5,26`;
  }).join("");
  return snow ? <path d={d} fill="#fff" opacity={0.95} /> : <path d={d} stroke="#cfe6f2" strokeWidth={3} opacity={0.75} />;
};
