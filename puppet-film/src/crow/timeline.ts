import voice from "./voice.json";
import type { Mouth } from "../puppet/Face";
import { jawOf, makeCamera, makeLips, Shot } from "../lib/film";

export type LineId = keyof typeof voice;
export const LINES: Record<LineId, number> = { "s-n1": 1.0, "s-n2": 5.7, "s-waved": 12.3, "s-wind": 15.2, "s-n3": 18.5, "s-gone": 24.0, "s-come": 26.4, "s-lock": 31.0, "s-did": 35.8, "s-who": 39.6, "s-good": 45.0, "s-n4": 53.6, "s-n5": 57.9 };
/** VANISH: a cloud crosses the moon and the post is empty. FIREOUT, then JUMP. */
export const VANISH = 22.0, BOLTED = 35.2, FIREOUT = 48.5, JUMP = 50.7, DARK = 51.25, CODA = 52.9, LASTWAVE = 61.5, SNAP = 63.0, END = 63.9, DURATION = 64.8;

const lips = makeLips(voice, LINES);
export const mouthAt = (t: number, who: "ivy" | "grandpa", idle: Mouth) => lips(t, who) ?? idle;
export const crowJaw = (t: number) => jawOf(lips(t, "chair"));

/** Which miniature is on the table. */
const OUTSIDE: [number, number][] = [[0, 11.5], [18.2, 23.8], [30.8, 33.5], [CODA, 99]];
export const isOut = (t: number) => OUTSIDE.some(([a, b]) => t >= a && t < b);
export const isNight = (t: number) => t >= 11.5 && t < CODA;

const same = (at: number, focus: number, k: Shot["v"], hand?: number, wide = 0.95, dy = 0): Shot => ({ at, focus, hand, v: k, h: k.map(([t, x, y, z]) => [t, x, y + dy, z * wide]) });
export const SHOTS: Shot[] = [
  same(0, 0, [[0, 640, 960, 1.18], [5.5, 585, 1150, 1.3]], 0, 0.8, 60),
  same(5.5, 2, [[5.5, 850, 1010, 2.0], [7.0, 850, 1000, 2.1], [9.9, 850, 985, 2.55]], 0, 0.85),
  same(9.9, 3, [[9.9, 320, 1300, 2.2], [11.5, 325, 1290, 2.5]], 0, 0.85),
  same(11.5, 2, [[11.5, 330, 1270, 1.6], [12.4, 520, 1270, 1.75], [15.0, 530, 1265, 1.9]], 0, 0.9),
  same(15.0, 2, [[15.0, 1140, 1130, 1.75], [18.2, 1140, 1120, 1.95]], 0, 0.85, 40),
  same(18.2, 0, [[18.2, 820, 1000, 1.65], [21.6, 840, 1010, 1.95], [23.8, 850, 1010, 2.2]], 0, 0.8),
  same(23.8, 2, [[23.8, 570, 1130, 1.65], [26.2, 575, 1140, 1.8]], 0, 0.85),
  same(26.2, 2, [[26.2, 1135, 1150, 1.75], [28.2, 1130, 1200, 1.95], [29.3, 1105, 1400, 2.4], [30.8, 1100, 1420, 2.6]], 0.3, 0.85),
  same(30.8, 1, [[30.8, 755, 1050, 2.0], [33.5, 760, 1040, 2.35]], 0.9, 0.85),
  same(33.5, 2, [[33.5, 420, 1260, 1.7], [34.6, 310, 1260, 1.9], [35.1, 318, 1240, 2.5], [35.7, 320, 1235, 2.55], [38.0, 325, 1255, 2.2]], 0.4, 0.85),
  same(38.0, 3, [[38.0, 355, 1270, 2.5], [42.0, 360, 1262, 3.1]], 0.3, 0.8),
  same(42.0, 2, [[42.0, 1140, 1160, 1.7], [44.8, 1140, 1130, 2.0], [48.4, 1140, 1110, 2.3], [48.9, 1140, 1090, 1.6], [50.65, 1140, 1010, 1.75]], 0.4, 0.85),
  same(JUMP, 1, [[JUMP, 1100, 1000, 1.7], [DARK, 1100, 1000, 1.9]], 5, 0.85),
  same(CODA, 0, [[CODA, 640, 960, 1.18], [57.6, 760, 1000, 1.55], [61.4, 850, 985, 2.3], [62.9, 850, 965, 2.7], [SNAP + 0.12, 850, 930, 4.4], [END, 850, 928, 4.7]], 0, 0.85),
];
export const cameraAt = makeCamera(SHOTS);
