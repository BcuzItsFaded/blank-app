import type { Mouth } from "../puppet/Face";
import type { Cam } from "../puppet/Stage";
import { track } from "./motion";

type Voice = Record<string, { speaker: string; duration: number; visemes: { s: number; e: number; v: string }[] }>;
/** Mouth shapes for whoever is speaking at time t, from the Kokoro timing file and the line start times. */
export const makeLips = <I extends string>(voice: Voice, lines: Record<I, number>) => (t: number, who: string): Mouth | null => {
  for (const id of Object.keys(lines) as I[]) {
    const l = voice[id], u = t - lines[id] + 0.05;
    if (l.speaker === who && u >= l.visemes[0].s && u <= l.visemes[l.visemes.length - 1].s) return (l.visemes.find((v) => u >= v.s && u < v.e)?.v ?? "rest") as Mouth;
  }
  return null;
};
/** How far a hinged or torn mouth opens for each sound. */
export const jawOf = (m: Mouth | null) => ({ A: 1, E: 0.55, O: 0.85, U: 0.5, L: 0.45, S: 0.2, F: 0.15 } as Record<string, number>)[m ?? "rest"] ?? 0;

type CamKey = [t: number, x: number, y: number, zoom: number];
/** v / h: camera moves for vertical and horizontal. focus blurs the background; hand adds handheld sway. */
export type Shot = { at: number; v: CamKey[]; h: CamKey[]; focus: number; hand?: number };
export const makeCamera = (shots: Shot[]) => (t: number, wide: boolean): { cam: Cam; shot: Shot } => {
  const shot = shots.reduce((a, s) => (t + 1e-6 >= s.at ? s : a)), k = wide ? shot.h : shot.v, c = (i: 1 | 2 | 3) => track(t, k.map((q) => [q[0], q[i]]));
  return { cam: [c(1), c(2), c(3)], shot };
};
