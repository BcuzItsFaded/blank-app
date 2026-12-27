import { cueList, Music } from "../../engine/cues";
import { Beat, Line, place, Voices } from "../../engine/timeline";
import script from "./script.json";
import voicesJson from "./voices.json";

export const voices = voicesJson as Voices;
const lines: Line[] = script.lines;
/** Speech length of a line, so jokes land after it however it is recorded. */
export const len = (id: string) => voices[id].end - voices[id].start;
const cam = (x: number, y: number, w: number, tw: number, tx = x, ty = y) => ({ wide: { x, y, w }, tall: { x: tx, y: ty, w: tw } });

const plugWide = cam(1330, 580, 1240, 900, 1380, 580), dezPlug = cam(1600, 590, 860, 480, 1650, 580), rasPlug = cam(1060, 570, 860, 470), tower = cam(1390, 740, 720, 480);
const crowd = cam(1450, 590, 1180, 860), rasOut = cam(1900, 575, 840, 470), pair = cam(1560, 590, 900, 660, 1550, 590);
const shop = cam(840, 580, 1300, 880, 780, 580), ras = cam(820, 575, 800, 460), stn = cam(1040, 600, 1100, 760, 1000, 590);
const dark = cam(1070, 620, 1240, 1090, 1070, 600), trio = cam(960, 585, 1240, 820);
/** When Dez finally pushes the plug home, in seconds after he stops talking. */
export const ZAP = 0.45;
export const zapAt = (line: string, lead: number) => lead + len(line) + ZAP;

export const beats: Beat[] = [
  { id: "best", scene: "best", line: "n01", lead: 0.5, tail: 0.6, shot: { ...cam(2100, 540, 1500, 900, 2130, 500), push: 1.08 }, sfx: [{ name: "ding", at: 0.5 + len("n01"), vol: 0.7 }] },
  { id: "howMany", scene: "plug", line: "r01", lead: 0.7, tail: 0.2, shot: { ...plugWide, push: 1.06 }, cuts: [{ at: 0.65, shot: rasPlug }], sfx: [{ name: "buzz", at: 0, vol: 0.2 }] },
  { id: "allOfThem", scene: "plug", line: "d01", lead: 0.8, tail: 1.5, shot: dezPlug, cuts: [{ at: 0.8 + len("d01") + 0.2, shot: { ...tower, shake: { at: 0.25, for: 1.1, amount: 13 } } }], sfx: [{ name: "zap", at: zapAt("d01", 0.8), vol: 0.9 }, { name: "zap", at: zapAt("d01", 0.8) + 0.45, vol: 0.8 }, { name: "crash", at: zapAt("d01", 0.8) + 0.8, vol: 0.5 }] },
  { id: "fire", scene: "fire", dur: 2.6, shot: { ...cam(1920, 360, 1880, 1080, 2080, 420), push: 1.04 }, sfx: [{ name: "fire", at: 0, vol: 0.55 }, { name: "siren", at: 0.3, vol: 0.35 }] },
  { id: "myShop", scene: "fire", line: "r02", lead: 0.3, tail: 0.6, shot: { ...rasOut, push: 1.12 }, sfx: [{ name: "fire", at: 0, vol: 0.35 }] },
  { id: "gotOut", scene: "fire", line: "d02", lead: 0.4, tail: 1.1, shot: crowd, cuts: [{ at: 0.5 + len("d02"), shot: { ...cam(1240, 800, 560, 360), push: 1.06 } }], sfx: [{ name: "fire", at: 0, vol: 0.3 }, { name: "coo", at: 0.75 + len("d02"), vol: 0.9 }] },
  { id: "bright", scene: "fire", line: "v01", lead: 0.6, tail: 1.3, shot: { ...cam(1620, 580, 900, 700, 1700, 580), push: 1.06 }, sfx: [{ name: "fire", at: 0, vol: 0.3 }, { name: "laugh_big", at: 0.75 + len("v01"), vol: 0.4 }] },
  // the next morning
  { id: "wholeShop", scene: "ashes", line: "r03", lead: 1.5, tail: 0.7, shot: cam(2060, 540, 1560, 1000, 2100, 500), cuts: [{ at: 1.3, shot: { ...rasOut, push: 1.12 } }], sfx: [{ name: "crickets", at: 0, vol: 0.3 }] },
  { id: "workWithUs", scene: "ashes", line: "v02", lead: 0.5, tail: 0.5, shot: { ...pair, push: 1.05 } },
  { id: "noWay", scene: "ashes", line: "r04", lead: 0.4, tail: 0.25, shot: { ...rasOut, snap: { at: 0.35, to: 1.15 } } },
  { id: "pink", scene: "apron", line: "r05", lead: 1.7, tail: 0.5, shot: { ...cam(820, 590, 900, 520), snap: { at: 0.05, to: 1.08 } }, sfx: [{ name: "sproing", at: 0, vol: 0.7 }, { name: "laugh_big", at: 0.25, vol: 0.45 }] },
  { id: "yourColor", scene: "apron", line: "d03", lead: 0.4, tail: 0.9, shot: shop, sfx: [{ name: "laugh_small", at: 0.5 + len("d03"), vol: 0.4 }] },
  { id: "title", scene: "title", dur: 5.6, shot: cam(0, 0, 1920, 1080), sfx: [{ name: "slam", at: 4.6, vol: 0.6 }] },
  // day one
  { id: "station", scene: "station", line: "v03", lead: 0.8, tail: 2.1, shot: stn, cuts: [{ at: 1.0 + len("v03"), shot: { ...cam(1160, 720, 760, 500), shake: { at: 0.5, for: 0.4, amount: 12 } } }], sfx: [{ name: "ding", at: 1.0 + len("v03"), vol: 0.5 }, { name: "crash", at: 1.5 + len("v03"), vol: 0.6 }, { name: "slam", at: 1.5 + len("v03"), vol: 0.7 }, { name: "laugh_big", at: 1.8 + len("v03"), vol: 0.4 }] },
  { id: "cleanClippers", scene: "station", line: "r06", lead: 0.6, tail: 0.3, shot: ras },
  { id: "cleanWhat", scene: "station", line: "d04", lead: 0.5, tail: 1.0, shot: { ...cam(390, 575, 860, 640, 390, 580), push: 1.05 }, sfx: [{ name: "laugh_big", at: 0.6 + len("d04"), vol: 0.42 }] },
  { id: "diosMio", scene: "station", line: "r07", lead: 0.4, tail: 0.6, shot: { ...ras, push: 1.14 } },
  { id: "outDoor", scene: "line", line: "n02", lead: 0.4, tail: 0.7, shot: { wide: { x: 1500, y: 570, w: 1500 }, tall: { x: 1420, y: 520, w: 940 }, pan: [130, 0] }, sfx: [{ name: "bell", at: 0.1, vol: 0.4 }] },
  { id: "whatIsThat", scene: "stare", line: "v04", lead: 0.4, tail: 0.2, shot: { ...cam(620, 575, 960, 700), push: 1.05 } },
  { id: "customers", scene: "stare", line: "d05", lead: 0.5, tail: 0.8, shot: cam(480, 575, 760, 480, 460, 575), sfx: [{ name: "laugh_big", at: 0.6 + len("d05"), vol: 0.38 }] },
  { id: "cutHair", scene: "stare", line: "r08", lead: 0.4, tail: 0.2, shot: { ...cam(1180, 575, 820, 480), push: 1.1 } },
  { id: "busy", scene: "busy", dur: 5.4, shot: cam(960, 560, 1840, 640, 960, 560), cuts: [{ at: 1.5, shot: { ...cam(960, 520, 860, 600), push: 1.06 } }, { at: 2.8, shot: { ...cam(1530, 520, 860, 600), push: 1.06 } }, { at: 4.1, shot: { ...cam(390, 520, 860, 600), push: 1.06 } }], sfx: [{ name: "buzz_cut", at: 0, vol: 0.35 }, { name: "paper", at: 1.6, vol: 0.5 }, { name: "buzz_cut", at: 1.9, vol: 0.35 }, { name: "paper", at: 3.0, vol: 0.5 }, { name: "buzz_cut", at: 3.6, vol: 0.35 }] },
  // the plug, again
  { id: "despacio", scene: "plug2", line: "r09", lead: 1.0, tail: 0.3, shot: plugWide, cuts: [{ at: 0.9, shot: { ...rasPlug, push: 1.12 } }], sfx: [{ name: "slowmo", at: 0, vol: 0.4 }] },
  { id: "itFits", scene: "plug2", line: "d06", lead: 0.4, tail: 1.0, shot: dezPlug, cuts: [{ at: 0.5 + len("d06"), shot: { ...tower, shake: { at: 0.3, for: 0.6, amount: 12 } } }], sfx: [{ name: "zap", at: zapAt("d06", 0.4), vol: 0.9 }] },
  { id: "stillCutting", scene: "dark", line: "v05", lead: 1.7, tail: 0.3, shot: dark, sfx: [{ name: "powerdown", at: 0, vol: 0.7 }, { name: "buzz_cut", at: 0.9, vol: 0.3 }] },
  { id: "notMe1", scene: "dark", line: "r10", lead: 0.4, tail: 0.1, shot: dark, sfx: [{ name: "buzz_cut", at: 0, vol: 0.3 }] },
  { id: "notMe2", scene: "dark", line: "d07", lead: 0.4, tail: 0.2, shot: dark, sfx: [{ name: "buzz_cut", at: 0.4, vol: 0.3 }] },
  { id: "cooDark", scene: "dark", dur: 1.9, shot: dark, sfx: [{ name: "coo", at: 0.7, vol: 1 }, { name: "laugh_small", at: 1.0, vol: 0.4 }] },
  { id: "cleanFade", scene: "lights", line: "r11", lead: 1.9, tail: 0.5, shot: { ...cam(1240, 550, 860, 580), push: 1.08 }, cuts: [{ at: 1.8, shot: ras }], sfx: [{ name: "ding", at: 0, vol: 0.9 }, { name: "applause", at: 0.1, vol: 0.4 }] },
  { id: "beatByBird", scene: "lights", line: "v06", lead: 0.5, tail: 1.9, shot: { ...cam(960, 575, 1640, 700, 460, 575) }, cuts: [{ at: 1.0 + len("v06"), shot: { ...cam(1290, 540, 760, 560), push: 1.08 } }], sfx: [{ name: "coo", at: 1.4 + len("v06"), vol: 1 }, { name: "laugh_big", at: 0.6 + len("v06"), vol: 0.42 }] },
  // closing time
  { id: "dump", scene: "dusk", line: "r12", lead: 0.9, tail: 0.6, shot: trio, cuts: [{ at: 0.8, shot: { ...cam(960, 580, 860, 500), push: 1.06 } }] },
  { id: "gotYou", scene: "dusk", line: "d08", lead: 0.3, tail: 0.4, shot: trio },
  { id: "saved", scene: "dusk", line: "v07", lead: 1.6, tail: 0.6, shot: { ...cam(960, 290, 1640, 1040, 960, 260), shake: { at: 0.45, for: 0.35, amount: 12 }, push: 1.06 }, sfx: [{ name: "whoosh", at: 0.2, vol: 0.6 }, { name: "slam", at: 0.45, vol: 0.8 }, { name: "applause", at: 0.7, vol: 0.35 }] },
  { id: "gracias", scene: "dusk", line: "r13", lead: 0.9, tail: 0.7, shot: { ...cam(960, 580, 820, 480), push: 1.1 } },
  { id: "lightsUp", scene: "dusk", line: "d09", lead: 0.3, tail: 0.2, shot: cam(1290, 585, 820, 480) },
  { id: "dezNo", scene: "dusk", line: "r14", lead: 0.7, tail: 0.75, shot: { ...cam(960, 290, 1640, 1040, 960, 260), shake: { at: 1.0 + len("r14"), for: 0.4, amount: 16 } }, sfx: [{ name: "ding", at: 0.05, vol: 0.8 }, { name: "zap", at: 0.95 + len("r14"), vol: 1 }] },
  { id: "endCard", scene: "endCard", dur: 6, shot: cam(0, 0, 1920, 1080), sfx: [{ name: "slam", at: 1.5, vol: 0.7 }, { name: "applause", at: 4.2, vol: 0.5 }] },
  { id: "everyTime", scene: "blackout", line: "r15", lead: 2.2, tail: 0.8, shot: cam(980, 560, 1200, 960, 980, 440), sfx: [{ name: "powerdown", at: 0, vol: 0.6 }, { name: "crickets", at: 0.7, vol: 0.5 }, { name: "laugh_big", at: 2.3 + len("r15"), vol: 0.42 }] },
  { id: "lastCoo", scene: "blackout", dur: 1.9, shot: cam(980, 560, 1200, 960, 980, 440), sfx: [{ name: "coo", at: 0.5, vol: 1 }, { name: "laugh_small", at: 0.9, vol: 0.35 }] },
  { id: "black", scene: "black", dur: 1.2, shot: cam(0, 0, 100, 100) },
];
export const music: Music[] = [
  { name: "bed", from: "best", to: "allOfThem", vol: 0.15, loop: true }, { name: "night", from: "wholeShop", to: "noWay", vol: 0.18, loop: true },
  { name: "theme", from: "title", to: "title", vol: 0.75 }, { name: "bed", from: "station", to: "diosMio", vol: 0.12, loop: true }, { name: "chase", from: "outDoor", to: "busy", vol: 0.2, loop: true },
  { name: "bed", from: "cleanFade", to: "beatByBird", vol: 0.15, loop: true }, { name: "night", from: "dump", to: "gracias", vol: 0.2, loop: true }, { name: "theme", from: "endCard", to: "endCard", vol: 0.7 },
];
export const wipes = ["howMany", "wholeShop", "title", "station", "outDoor", "busy", "despacio", "dump", "endCard"];
export const placed = place(beats, lines, voices);
export const totalFrames = placed.reduce((n, b) => n + b.frames, 0);
/** Stand-alone moments for posting: [name, first beat, last beat] */
export const clips = [["i-got-fired", "howMany", "yourColor"], ["day-one", "station", "customers"], ["who-is-still-cutting", "despacio", "beatByBird"]] as const;
export const cues = cueList(placed, voices, music);
