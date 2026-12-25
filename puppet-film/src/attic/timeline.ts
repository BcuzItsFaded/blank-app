import voice from "./voice.json";
import type { Mouth } from "../puppet/Face";
import type { Cam } from "../puppet/Stage";
import { SLOT } from "./Set";
import { track } from "../lib/motion";

export type LineId = keyof typeof voice;
export const LINES: Record<LineId, number> = { "a-n1": 1.0, "a-one": 10.1, "a-two": 11.6, "a-three": 13.1, "a-four": 14.55, "a-n2": 16.0, "a-space": 20.9, "a-hello": 28.0, "a-still": 35.0, "a-n3": 41.4, "a-five": 50.2 };
export const SNIPS = [24.2, 25.3], OUT = [30.5, 30.8] as const, CUT = 38.3, CLOSE = 38.78, BACK = 40.6, WAKE = 50.0, END = 52.45, DURATION = 53.6;

const find = (t: number, who: string) => {
  for (const id of Object.keys(LINES) as LineId[]) {
    const l = voice[id], u = t - LINES[id] + 0.05;
    if (l.speaker === who && u >= l.visemes[0].s && u <= l.visemes[l.visemes.length - 1].s) return (l.visemes.find((v) => u >= v.s && u < v.e)?.v ?? "rest") as Mouth;
  }
  return null;
};
export const mouthAt = (t: number, who: string, idle: Mouth) => find(t, who) ?? idle;
/** How far a torn grin opens for each sound. */
export const jawAt = (t: number) => ({ A: 1, E: 0.55, O: 0.85, U: 0.5, L: 0.45, S: 0.2, F: 0.15, M: 0, rest: 0 } as Record<string, number>)[find(t, "cutter") ?? "rest"] ?? 0;

type K = [t: number, x: number, y: number, zoom: number];
type Shot = { at: number; v: K[]; h: K[]; focus: number; hand?: number };
const count = (y: number, z: number): K[] => [[10.0, SLOT[0].x - 45, y, z], [11.35, SLOT[0].x - 40, y, z], [12.05, SLOT[1].x - 45, y, z], [12.85, SLOT[1].x - 40, y, z], [13.55, SLOT[2].x - 45, y, z], [14.3, SLOT[2].x - 40, y, z], [15.0, SLOT[3].x - 45, y, z], [16.0, SLOT[3].x - 40, y, z + 0.06]];
export const SHOTS: Shot[] = [
  { at: 0, focus: 0, v: [[0, 560, 560, 1.12], [3.0, 60, 1080, 1.08], [5.9, 80, 1090, 1.1], [8.0, 400, 1120, 1.2]], h: [[0, 640, 620, 1.05], [3.0, 60, 1170, 1.08], [5.9, 80, 1170, 1.12], [8.0, 400, 1180, 1.2]] },
  { at: 7.8, focus: 3, v: [[7.8, 515, 1190, 1.8], [10.0, 515, 1175, 1.95]], h: [[7.8, 560, 1160, 1.8], [10.0, 560, 1150, 1.95]] },
  { at: 10.0, focus: 3, v: count(1130, 2.05), h: count(1110, 2.0) },
  { at: 16.0, focus: 5, v: [[16.0, SLOT[0].x, 1000, 2.75], [20.3, SLOT[3].x + 10, 1012, 2.75]], h: [[16.0, SLOT[0].x + 40, 1000, 2.6], [20.3, SLOT[3].x, 1010, 2.6]] },
  { at: 20.3, focus: 2, v: [[20.3, 1205, 1205, 1.6], [23.8, 1225, 1190, 1.78]], h: [[20.3, 1200, 1190, 1.6], [23.8, 1220, 1180, 1.75]] },
  { at: 23.8, focus: 4, hand: 1, v: [[23.8, 1150, 1180, 2.7], [27.4, 1150, 1172, 3.05]], h: [[23.8, 1150, 1180, 2.4], [27.4, 1150, 1174, 2.7]] },
  { at: 27.4, focus: 1, hand: 1.6, v: [[27.4, -210, 1130, 1.3], [31.6, -210, 1090, 1.5]], h: [[27.4, -160, 1090, 1.1], [31.6, -160, 1010, 1.2]] },
  { at: 31.6, focus: 4, hand: 1, v: [[31.6, 1165, 1175, 2.2], [33.6, 1180, 1155, 2.2], [37.7, 1205, 1120, 2.42]], h: [[31.6, 1165, 1175, 2.1], [33.6, 1180, 1140, 2.1], [37.7, 1205, 1100, 2.25]] },
  { at: 37.7, focus: 4, hand: 1.4, v: [[37.7, 1150, 1150, 2.35], [38.8, 1150, 1158, 2.75]], h: [[37.7, 1150, 1150, 2.1], [38.8, 1150, 1158, 2.4]] },
  { at: BACK, focus: 5, v: [[40.6, SLOT[0].x - 20, 1000, 2.3], [47.4, SLOT[4].x - 14, 992, 2.3], [48.4, SLOT[4].x - 14, 992, 2.3], [52.5, SLOT[4].x - 62, 955, 3.0]], h: [[40.6, SLOT[0].x + 60, 1000, 2.2], [47.4, SLOT[4].x - 60, 992, 2.2], [48.4, SLOT[4].x - 60, 992, 2.2], [52.5, SLOT[4].x - 60, 968, 2.6]] },
];
export const cameraAt = (t: number, wide: boolean): { cam: Cam; shot: Shot } => {
  const shot = SHOTS.reduce((a, s) => (t + 1e-6 >= s.at ? s : a)), k = wide ? shot.h : shot.v, c = (i: 1 | 2 | 3) => track(t, k.map((q) => [q[0], q[i]]));
  return { cam: [c(1), c(2), c(3)], shot };
};
