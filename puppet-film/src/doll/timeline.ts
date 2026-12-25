import voice from "./voice.json";
import type { Mouth } from "../puppet/Face";
import { jawOf, makeCamera, makeLips, Shot } from "../lib/film";

export type LineId = keyof typeof voice;
export const LINES: Record<LineId, number> = { "d-n1": 1.0, "d-n2": 6.1, "d-n3": 8.7, "d-n4": 11.4, "d-stop": 14.7, "d-n5": 18.9, "d-night": 24.6, "d-out": 29.7, "d-no": 32.2, "d-never": 34.9, "d-under": 38.5, "d-thanks": 47.8, "d-last": 59.0 };
/** Lightning marks each new night, and gives us our only good look at what lives under there. */
export const JUMP = 52.2, FLASHES = [1.3, 6.0, 8.6, 11.3, JUMP], OFF = 26.5, THUMPS = [28.6, 28.95, 29.3, 34.65, 61.0], WATCH = 44.0;
export const DARK = 52.7, MORNING = 54.4, END = 61.9, DURATION = 62.8;

const lips = makeLips(voice, LINES);
export const mouthAt = (t: number, idle: Mouth) => lips(t, "owen") ?? idle;
export const itJaw = (t: number) => jawOf(lips(t, "it"));

const same = (at: number, focus: number, k: Shot["v"], hand?: number, dy = 0): Shot => ({ at, focus, hand, v: k, h: k.map(([t, x, y, z]) => [t, x, y + dy, z * 0.97]) });
export const SHOTS: Shot[] = [
  same(0, 0, [[0, 735, 715, 1.75], [2.1, 740, 720, 1.68], [5.4, 1170, 1130, 1.5], [6.0, 1175, 1130, 1.52]]),
  same(6.0, 3, [[6.0, 205, 850, 2.1], [8.6, 208, 838, 2.35]]),
  same(8.6, 3, [[8.6, 550, 1250, 1.95], [11.3, 552, 1235, 2.2]]),
  same(11.3, 2, [[11.3, 1070, 1160, 1.55], [14.6, 1085, 1150, 1.7]]),
  same(14.6, 4, [[14.6, 1300, 1095, 2.7], [16.8, 1300, 1088, 2.95]]),
  same(16.8, 4, [[16.8, 864, 1130, 2.7], [17.6, 864, 1135, 2.75], [18.8, 866, 1235, 2.6]]),
  same(18.8, 2, [[18.8, 290, 1290, 1.62], [22.1, 275, 1300, 1.75], [24.4, 285, 1290, 1.85]]),
  same(24.4, 3, [[24.4, 1400, 1130, 1.75], [28.2, 1385, 1140, 1.9]]),
  same(28.2, 3, [[28.2, 180, 1370, 2.0], [32.0, 178, 1385, 2.3]], 0.5),
  same(32.0, 3, [[32.0, 1265, 1130, 2.1], [34.6, 1270, 1120, 2.25]], 0.6),
  same(34.6, 4, [[34.6, 178, 1395, 2.5], [38.2, 178, 1405, 3.1]], 0.5),
  same(38.2, 4, [[38.2, 1300, 1100, 2.5], [40.6, 1300, 1090, 2.9], [42.4, 1300, 1092, 3.15]], 0.5),
  same(42.4, 1, [[42.4, 1150, 1150, 1.6], [42.9, 1150, 1155, 1.6], [44.3, 1115, 1400, 2.1], [47.0, 1112, 1420, 2.45]], 0.6),
  same(47.0, 1, [[47.0, 1165, 1190, 1.6], [50.6, 1185, 1180, 1.72], [52.15, 1210, 1130, 1.95]], 1, 40),
  same(JUMP, 1, [[JUMP, 1165, 1075, 1.95], [DARK, 1130, 1070, 2.25]], 4),
  same(MORNING, 1, [[MORNING, 1130, 1210, 1.42], [57.0, 1125, 1240, 1.52], [58.9, 200, 1370, 1.9], [61.9, 178, 1395, 2.5]]),
];
export const cameraAt = makeCamera(SHOTS);
