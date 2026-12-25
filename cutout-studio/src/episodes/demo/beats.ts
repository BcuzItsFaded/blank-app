import { cueList } from "../../engine/cues";
import { Beat, place, Voices } from "../../engine/timeline";
import script from "./script.json";
import voicesJson from "./voices.json";
export const voices: Voices = voicesJson;

// world landmarks: Gus x430, Walter's chair x1040, Dez x1335, heads at about y560
const dez = { wide: { x: 1330, y: 640, w: 980 }, tall: { x: 1335, y: 620, w: 420 } };
const walter = { wide: { x: 1040, y: 570, w: 860 }, tall: { x: 1040, y: 560, w: 410 } };
const two = { wide: { x: 1180, y: 610, w: 1150 }, tall: { x: 1186, y: 620, w: 610 } };
const gus = { wide: { x: 440, y: 640, w: 900 }, tall: { x: 432, y: 640, w: 430 } };

export const beats: Beat[] = [
  { id: "outside", dur: 2.5, shot: { wide: { x: 960, y: 560, w: 1860 }, tall: { x: 1010, y: 480, w: 1120 }, push: 1.12 }, sfx: [{ name: "bell", at: 1.9, vol: 0.25 }, { name: "whoosh", at: 2.2 }] },
  { id: "topPlease", line: "01_walter", lead: 0.6, tail: 0.3, shot: { wide: { x: 930, y: 560, w: 1840 }, tall: { x: 1180, y: 560, w: 720 }, push: 1.04 } },
  { id: "gotIt", line: "02_dez", lead: 0.25, tail: 0.4, shot: dez, sfx: [{ name: "pop", at: 0.1, vol: 0.4 }, { name: "buzz", at: 2.0, vol: 0.25 }] },
  { id: "theCut", dur: 4.1, shot: { wide: { x: 1050, y: 530, w: 940 }, tall: { x: 1046, y: 520, w: 470 }, shake: { at: 1.0, for: 1.5, amount: 5 } }, sfx: [{ name: "buzz_cut", at: 1.0, vol: 0.55 }, { name: "pop", at: 2.0, vol: 0.8 }] },
  { id: "dezShock", line: "02b_dez", lead: 1.25, tail: 0.5, shot: { wide: { x: 1330, y: 590, w: 760 }, tall: { x: 1335, y: 590, w: 400 }, snap: { at: 0.5, to: 1.3 } } },
  { id: "gusSees", dur: 3.4, shot: gus, sfx: [{ name: "plop", at: 0.6, vol: 0.8 }, { name: "paper", at: 1.25, vol: 0.7 }, { name: "paper", at: 2.75, vol: 0.7 }] },
  { id: "hats", line: "03_dez", lead: 0.4, tail: 0.25, shot: { ...dez, push: 1.08 } },
  { id: "whyHat", line: "04_walter", lead: 0.35, tail: 0.3, shot: walter },
  { id: "noReason", line: "05_dez", lead: 0.17, tail: 0.25, shot: dez },
  { id: "july", line: "06_walter", lead: 0.6, tail: 0.6, shot: { wide: { x: 1040, y: 560, w: 700 }, tall: { x: 1040, y: 550, w: 370 } } },
  { id: "giveMirror", line: "07_walter", lead: 0.17, tail: 0.3, shot: two },
  { id: "broken", line: "08_dez", lead: 0.6, tail: 0.6, shot: dez, sfx: [{ name: "pop", at: 0.1, vol: 0.4 }] },
  { id: "holdingIt", line: "09_walter", lead: 0.2, tail: 0.25, shot: two },
  { id: "smash", dur: 2.4, shot: { ...two, shake: { at: 1.55, for: 0.4, amount: 12 } }, sfx: [{ name: "whoosh", at: 1.0, vol: 1 }, { name: "crash", at: 1.5, vol: 0.8 }] },
  { id: "whatThe", line: "09b_walter", lead: 0.17, tail: 0.25, shot: { ...walter, push: 1.1 } },
  { id: "nowBroken", line: "10_dez", lead: 0.35, tail: 0.6, shot: dez },
  { id: "growOut", line: "11_gus", lead: 0.5, tail: 0.3, shot: { ...gus, push: 1.05 }, sfx: [{ name: "paper", at: 0.1, vol: 0.6 }] },
  { id: "gusLeaves", dur: 2.75, shot: { wide: { x: 725, y: 580, w: 1570 }, tall: { x: 290, y: 580, w: 640 } }, sfx: [0.17, 0.5, 0.83, 1.17, 1.5, 1.83].map((at) => ({ name: "step", at, vol: 0.5 })).concat([{ name: "bell", at: 1.35, vol: 0.55 }, { name: "step", at: 2.17, vol: 1 }]) },
  { id: "silence", dur: 1.6, shot: { ...walter, push: 1.12 } },
  { id: "whatKind", line: "12_walter", lead: 0.17, tail: 0.4, shot: { wide: { x: 1040, y: 565, w: 770 }, tall: { x: 1040, y: 555, w: 366 } } },
  { id: "beanie", line: "13_walter", lead: 1.6, tail: 1.1, shot: { wide: { x: 1160, y: 570, w: 1080 }, tall: { x: 1180, y: 570, w: 600 }, shake: { at: 0.42, for: 0.2, amount: 7 } }, sfx: [{ name: "plop", at: 0.42, vol: 1 }, { name: "spin", at: 0.6, vol: 0.7 }, { name: "spin", at: 1.35, vol: 0.5 }] },
  { id: "black", dur: 0.6, shot: two },
];
export const placed = place(beats, script.lines, voices);
export const totalFrames = placed.reduce((n, b) => n + b.frames, 0);
export const cues = cueList(placed, voices);
