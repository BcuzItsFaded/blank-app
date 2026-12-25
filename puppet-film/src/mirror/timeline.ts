import voice from "./voice.json";
import type { Mouth } from "../puppet/Face";
import { makeCamera, makeLips, Shot } from "../lib/film";

export type LineId = keyof typeof voice;
export const LINES: Record<LineId, number> = { "m-n1": 0.9, "m-n2": 5.0, "m-late": 8.8, "m-n3": 11.0, "m-n4": 14.8, "m-copy": 18.9, "m-no": 22.0, "m-stop": 28.2, "m-closer": 33.0, "m-n5": 40.0, "m-mum": 43.2, "m-coming": 45.3, "m-help": 49.4 };
/** Night two, night three, the moment it takes over, the grab, the lunge, the next morning. */
export const NIGHT2 = 11, NIGHT3 = 14.6, LEADS = 25.6, GRAB = 36.4, JUMP = 37.0, DARK = 37.55, MORNING = 39.2, LEAVES = 46.9, SHH = 53.5, SHEET = 55.2, END = 56.5, DURATION = 58.6;
const lips = makeLips(voice, LINES);
export const mouthAt = (t: number, who: "eli" | "other", idle: Mouth) => lips(t, who) ?? idle;
const same = (at: number, focus: number, k: Shot["v"], hand?: number, wide = 0.95, dy = 0): Shot => ({ at, focus, hand, v: k, h: k.map(([t, x, y, z]) => [t, x, y + dy, z * wide]) });
export const SHOTS: Shot[] = [
  same(0, 0, [[0, 95, 900, 1.9], [1.6, 110, 930, 1.8], [4.4, 735, 1120, 1.5]]),
  same(4.4, 0, [[4.4, 590, 1130, 1.36], [8.6, 590, 1170, 1.5], [11.0, 590, 1180, 1.56]]),
  same(NIGHT2, 1, [[NIGHT2, 600, 1180, 1.5], [NIGHT3, 600, 1190, 1.68]]),
  same(NIGHT3, 1, [[NIGHT3, 590, 1140, 1.4], [18.6, 610, 1190, 1.62]], 0.2),
  same(18.6, 3, [[18.6, 395, 1215, 2.35], [21.4, 400, 1208, 2.6]], 0.3, 0.85),
  same(21.4, 3, [[21.4, 770, 1210, 2.5], [25.6, 770, 1196, 3.3]], 0.2, 0.85),
  same(LEADS, 1, [[LEADS, 585, 1180, 1.5], [30, 585, 1190, 1.62], [32.8, 585, 1200, 1.9]], 0.5),
  same(32.8, 3, [[32.8, 705, 1205, 2.6], [35.2, 700, 1200, 3.0], [36.2, 698, 1196, 3.8]], 0.5, 0.85),
  same(36.2, 1, [[36.2, 570, 1210, 2.1], [JUMP, 570, 1200, 2.3]], 1.4),
  same(JUMP, 1, [[JUMP, 600, 1080, 1.7], [DARK, 600, 1060, 1.95]], 5, 0.85),
  same(MORNING, 0, [[MORNING, 590, 1130, 1.38], [43.1, 590, 1175, 1.56]]),
  same(43.1, 3, [[43.1, 390, 1225, 2.3], [46.8, 390, 1235, 2.65]], 0, 0.85),
  same(46.8, 0, [[46.8, 590, 1170, 1.5], [48.4, 620, 1175, 1.6], [50.0, 745, 1200, 2.2], [52.6, 750, 1200, 2.6]], 0.3, 0.9),
  same(52.6, 0, [[52.6, 590, 1165, 1.5], [55.0, 590, 1172, 1.62], [END, 600, 1160, 1.62]], 0.2),
];
export const cameraAt = makeCamera(SHOTS);
