import { cueList, Music } from "../../engine/cues";
import { Beat, Line, place, Shot, Voices } from "../../engine/timeline";
import script from "./script.json";
import voicesJson from "./voices.json";

export const voices = voicesJson as Voices;
const lines: Line[] = script.lines;
export const len = (id: string) => voices[id].end - voices[id].start;
const cam = (x: number, y: number, w: number, tw: number, tx = x, ty = y) => ({ wide: { x, y, w }, tall: { x: tx, y: ty, w: tw } });
const after = (id: string, lead: number, s = 0) => lead + len(id) + s;
const ha = (id: string, lead: number, big = true) => ({ name: big ? "laugh_big" : "laugh_small", at: after(id, lead, 0.05), vol: big ? 0.42 : 0.36 });
const one = (x: number, push = 1): Shot => ({ ...cam(x, 575, 780, 440), push }), flat = cam(0, 0, 1920, 1080);

/** Home shop. */
export const AT = { w: 300, v: 640, r: 960, d: 1280 };
/** The cut-off: our side, then theirs. */
export const F = { v: 90, r: 360, w: 670, g: 1190, b: 1500, d: 1800 };

export const beats: Beat[] = [
  { id: "opened", scene: "street", line: "n01", lead: 1.0, tail: 0.4, shot: { ...cam(960, 560, 1700, 1300), push: 1.08 }, sfx: [{ name: "whoosh", at: 0, vol: 0.5 }, { name: "slam", at: 0.3, vol: 1 }, { name: "crash", at: 0.32, vol: 0.45 }, { name: "ding", at: 1.6, vol: 0.4 }] },
  { id: "welcome", scene: "robot", line: "b01", lead: 0.5, tail: 0.4, shot: { ...cam(960, 600, 900, 620), push: 1.1 }, sfx: [{ name: "ding", at: 0.1, vol: 0.6 }] },
  { id: "sandwich", scene: "shop", line: "r01", lead: 0.3, tail: 0.6, shot: one(AT.r), sfx: [ha("r01", 0.3, false)] },
  { id: "relax", scene: "shop", line: "v01", lead: 0.2, tail: 0.3, shot: one(AT.v) },
  { id: "cancel", scene: "walter", line: "w01", lead: 0.9, tail: 0.3, shot: cam(620, 570, 1200, 900, 560), sfx: [{ name: "bell", at: 0.1, vol: 0.6 }] },
  { id: "what", scene: "walter", line: "r02", lead: 0.2, tail: 0.3, shot: one(AT.r) },
  { id: "everything", scene: "walter", line: "w02", lead: 0.4, tail: 1.0, shot: one(AT.w, 1.08), sfx: [ha("w02", 0.4)] },
  { id: "title", scene: "title", dur: 5.6, shot: flat, sfx: [{ name: "slam", at: 4.6, vol: 0.6 }] },
  { id: "empty", scene: "empty", line: "n02", lead: 0.7, tail: 0.5, shot: { ...cam(960, 570, 1400, 1000), push: 1.06 }, sfx: [{ name: "crickets", at: 0.1, vol: 0.5 }] },
  { id: "bird", scene: "empty", line: "d01", lead: 0.4, tail: 0.7, shot: one(AT.d), sfx: [ha("d01", 0.4, false)] },
  { id: "feelings", scene: "feel", line: "w03", lead: 0.7, tail: 0.3, shot: one(AT.w), sfx: [{ name: "bell", at: 0.1, vol: 0.6 }] },
  { id: "iAsk", scene: "feel", line: "r03", lead: 0.2, tail: 0.3, shot: one(AT.r) },
  { id: "done", scene: "feel", line: "w04", lead: 0.3, tail: 0.9, shot: one(AT.w, 1.06), sfx: [ha("w04", 0.3)] },
  { id: "toaster", scene: "feel", line: "r04", lead: 0.2, tail: 0.6, shot: one(AT.r, 1.14) },
  { id: "versus", scene: "fight", line: "n03", lead: 0.5, tail: 0.5, shot: { ...cam(940, 510, 1750, 1520, 930), push: 1.05 }, sfx: [{ name: "bell", at: 0.1, vol: 0.7 }, { name: "applause", at: 0.3, vol: 0.4 }] },
  { id: "scan", scene: "fight", line: "b02", lead: 0.5, tail: 0.6, shot: cam(1340, 560, 900, 640), sfx: [{ name: "whir", at: 0, vol: 0.4 }, ha("b02", 0.5)] },
  { id: "again", scene: "fight", line: "g01", lead: 0.3, tail: 0.4, shot: one(F.g) },
  { id: "found", scene: "fight", line: "b03", lead: 0.3, tail: 1.1, shot: cam(1340, 560, 900, 640), sfx: [{ name: "ding", at: 0, vol: 0.5 }, { name: "buzz_cut", at: after("b03", 0.3, 0.1), vol: 0.6 }] },
  { id: "brows", scene: "fight", line: "g02", lead: 0.3, tail: 0.8, shot: { ...cam(F.g, 560, 740, 440), snap: { at: 0.05, to: 1.12 } }, sfx: [ha("g02", 0.3)] },
  { id: "taught", scene: "fight", line: "v03", lead: 0.2, tail: 0.3, shot: one(F.v + 60) },
  { id: "learned", scene: "fight", line: "b11", lead: 0.4, tail: 0.3, shot: one(F.b, 1.06), sfx: [ha("b11", 0.4)] },
  { id: "stare", scene: "fight", dur: 1.4, shot: { ...cam(F.r, 565, 780, 480), push: 1.1 }, sfx: [{ name: "crickets", at: 0, vol: 0.5 }] },
  { id: "knows", scene: "fight", line: "r05", lead: 0.2, tail: 0.2, shot: { ...cam(510, 565, 900, 620), push: 1.05 } },
  { id: "divorce", scene: "fight", line: "r06", lead: 0.2, tail: 0.3, shot: one(F.r, 1.06) },
  { id: "both", scene: "fight", line: "w05", lead: 0.4, tail: 0.9, shot: one(F.w), sfx: [ha("w05", 0.4)] },
  { id: "complete", scene: "fight", line: "b04", lead: 0.3, tail: 0.3, shot: one(F.b), sfx: [{ name: "ding", at: 0, vol: 0.5 }] },
  { id: "eighty", scene: "receipt", line: "w06", lead: 1.4, tail: 0.6, shot: cam(0, 40, 1900, 860), sfx: [{ name: "vibrate", at: 0, vol: 0.5 }, { name: "crash", at: 1.1, vol: 0.4 }] },
  { id: "sitDown", scene: "fight", line: "b05", lead: 0.3, tail: 0.8, shot: one(F.b, 1.06), sfx: [ha("b05", 0.3)] },
  { id: "nine", scene: "fight", line: "w07", lead: 0.2, tail: 0.3, shot: one(F.w) },
  { id: "blinked", scene: "fight", line: "b06", lead: 0.5, tail: 1.0, shot: one(F.b, 1.12), sfx: [ha("b06", 0.5)] },
  { id: "plug", scene: "fight", line: "d02", lead: 0.4, tail: 0.6, shot: one(F.d), sfx: [{ name: "slowmo", at: after("d02", 0.4), vol: 0.4 }] },
  { id: "doIt", scene: "fight", line: "r07", lead: 0.6, tail: 0.4, shot: { ...cam(F.r, 565, 740, 440), push: 1.16 } },
  { id: "blenders", scene: "fight", line: "b07", lead: 0.3, tail: 0.5, shot: one(F.b, 1.06), sfx: [ha("b07", 0.3, false)] },
  { id: "goodbye", scene: "fight", line: "b08", lead: 1.0, tail: 1.0, shot: { ...cam(1660, 565, 900, 670, 1690), push: 1.06 }, sfx: [{ name: "zap", at: 0.2, vol: 0.6 }, { name: "powerdown", at: after("b08", 1.0, -0.4), vol: 0.8 }] },
  { id: "back", scene: "home", line: "n04", lead: 0.5, tail: 0.3, shot: { ...cam(740, 570, 1600, 1200, 560), push: 1.06 }, sfx: [{ name: "applause", at: 0.2, vol: 0.4 }] },
  { id: "learn", scene: "home", line: "r08", lead: 0.2, tail: 0.2, shot: one(AT.r) },
  { id: "people", scene: "home", line: "v02", lead: 0.2, tail: 0.4, shot: one(AT.v) },
  { id: "brought", scene: "home", line: "d03", lead: 0.7, tail: 0.4, shot: cam(1420, 565, 900, 660), sfx: [{ name: "bell", at: 0.1, vol: 0.6 }] },
  { id: "newest", scene: "home", line: "b09", lead: 0.4, tail: 0.6, shot: one(1590), sfx: [ha("b09", 0.4)] },
  { id: "awF", scene: "home", line: "r09", lead: 0.4, tail: 0.3, shot: one(AT.r, 1.12) },
  { id: "twoMore", scene: "home", line: "b10", lead: 0.4, tail: 1.1, shot: one(1590, 1.1), sfx: [{ name: "ding", at: 0.1, vol: 0.5 }, ha("b10", 0.4)] },
  { id: "endCard", scene: "endCard", dur: 5.4, shot: flat, sfx: [{ name: "slam", at: 1.4, vol: 0.7 }, { name: "applause", at: 3.2, vol: 0.45 }] },
  { id: "black", scene: "black", dur: 1.0, shot: cam(0, 0, 100, 100) },
];
export const music: Music[] = [
  { name: "bed", from: "welcome", to: "what", vol: 0.12, loop: true }, { name: "theme", from: "title", to: "title", vol: 0.75 }, { name: "bed", from: "feelings", to: "toaster", vol: 0.12, loop: true },
  { name: "chase", from: "versus", to: "taught", vol: 0.13, loop: true }, { name: "bed", from: "knows", to: "blinked", vol: 0.12, loop: true }, { name: "night", from: "doIt", to: "goodbye", vol: 0.24, loop: true },
  { name: "bed", from: "back", to: "brought", vol: 0.13, loop: true }, { name: "theme", from: "endCard", to: "endCard", vol: 0.7 },
];
export const wipes = ["sandwich", "title", "empty", "versus", "back", "endCard"];
export const placed = place(beats, lines, voices);
export const totalFrames = placed.reduce((n, b) => n + b.frames, 0);
/** Stand-alone moments for posting: [name, first beat, last beat] */
export const clips = [["hair-not-found", "versus", "stare"], ["you-blinked", "complete", "blinked"], ["i-am-the-newest-guy", "plug", "twoMore"]] as const;
export const cues = cueList(placed, voices, music);
