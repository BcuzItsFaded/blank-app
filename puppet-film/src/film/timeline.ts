import voice from "./voice.json";
import type { Mouth } from "../puppet/Face";
import type { Cam } from "../puppet/Stage";

export type LineId = keyof typeof voice;
/** Where each Kokoro line starts, in seconds. Everything below is cut around these. */
export const LINES: Record<LineId, number> = { n1: 0.8, w1: 8.1, f1: 12.4, w2: 15.9, n2: 19.6 };
export const DURATION = 31.2, BLACK = 30.6;
export const KNOCKS = [7.25, 7.55, 7.85], BOX_KNOCKS = [24.4, 24.7, 25.0], DOOR_OPEN = 11.3, SLAM = 26.9, LID = 28.0;

export const mouthAt = (t: number, who: string, idle: Mouth): Mouth => {
  for (const id of Object.keys(LINES) as LineId[]) {
    const l = voice[id], u = t - LINES[id] + 0.05; // look at the middle of the pose we are about to hold
    if (l.speaker !== who || u < l.visemes[0].s || u > l.visemes[l.visemes.length - 1].s) continue;
    return (l.visemes.find((v) => u >= v.s && u < v.e)?.v ?? "rest") as Mouth;
  }
  return idle;
};
export const speaking = (t: number, who: string) => (Object.keys(LINES) as LineId[]).some((id) => voice[id].speaker === who && t > LINES[id] + 0.3 && t < LINES[id] + voice[id].duration - 0.2);

/** Camera: world point in the middle of frame, and zoom. Framed separately for each orientation. */
export type { Cam } from "../puppet/Stage";
export type Shot = { at: number; v: [Cam, Cam]; h: [Cam, Cam]; focus?: number; ease?: "slow" };
export const SHOTS: Shot[] = [
  { at: 0, v: [[520, 330, 0.98], [470, 1130, 1.12]], h: [[560, 400, 0.94], [470, 1190, 1.12]], ease: "slow" },
  { at: 6.1, v: [[755, 1195, 1.44], [770, 1185, 1.54]], h: [[790, 1195, 1.4], [805, 1180, 1.5]], focus: 2 },
  { at: 8.3, v: [[675, 1150, 2.2], [688, 1140, 2.36]], h: [[730, 1100, 2.0], [745, 1095, 2.1]], focus: 4 },
  { at: 10.95, v: [[800, 1205, 1.5], [805, 1200, 1.58]], h: [[815, 1190, 1.5], [825, 1182, 1.56]], focus: 2 },
  { at: 12.65, v: [[872, 1140, 2.3], [868, 1132, 2.42]], h: [[850, 1105, 2.1], [845, 1100, 2.2]], focus: 4 },
  { at: 14.0, v: [[775, 1195, 1.72], [772, 1200, 1.8]], h: [[790, 1155, 1.75], [785, 1150, 1.82]], focus: 3 },
  { at: 15.75, v: [[672, 1160, 2.3], [676, 1165, 2.44]], h: [[700, 1135, 2.15], [700, 1140, 2.28]], focus: 4 },
  { at: 17.0, v: [[713, 1180, 3.8], [713, 1184, 4.4]], h: [[713, 1175, 3.6], [713, 1182, 4.2]], focus: 5 },
  { at: 18.3, v: [[662, 1105, 2.75], [662, 1092, 3.05]], h: [[690, 1080, 2.4], [685, 1070, 2.7]], focus: 5 },
  { at: 19.5, v: [[705, 1180, 1.75], [712, 1195, 2.6]], h: [[725, 1175, 1.7], [715, 1185, 2.5]], focus: 4, ease: "slow" },
  { at: 25.5, v: [[795, 1200, 1.52], [790, 1200, 1.58]], h: [[800, 1185, 1.5], [795, 1180, 1.56]], focus: 2 },
  { at: 27.7, v: [[690, 1150, 2.1], [695, 1130, 2.5]], h: [[705, 1110, 1.9], [700, 1095, 2.15]], focus: 4, ease: "slow" },
];
