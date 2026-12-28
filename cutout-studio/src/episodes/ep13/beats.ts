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

/** Home shop: Alma, Vince, Rasmid, Dez. */
export const AT = { a: 330, v: 640, r: 960, d: 1280 };
/** Marco's: the ones who walked in, then the ones who live here now. */
export const M = { v: 130, a: 390, r: 660, d: 960, m: 1240, g: 1600 };
const car = (x: number, w: number, tw: number, push = 1): Shot => ({ ...cam(x, 560, w, tw), push });

export const beats: Beat[] = [
  { id: "who", scene: "shop", line: "r01", lead: 0.5, tail: 0.3, shot: { ...cam(1120, 560, 900, 640), snap: { at: 0.1, to: 1.1 } }, sfx: [{ name: "slam", at: 0, vol: 0.6 }] },
  { id: "grew", scene: "shop", line: "d01", lead: 0.4, tail: 0.3, shot: one(AT.d), sfx: [{ name: "ding", at: 0, vol: 0.6 }] },
  { id: "bolt", scene: "shop", line: "r02", lead: 0.3, tail: 0.3, shot: one(AT.r) },
  { id: "genes", scene: "shop", line: "d02", lead: 0.3, tail: 0.8, shot: one(AT.d, 1.08), sfx: [ha("d02", 0.3)] },
  { id: "notMe", scene: "shop", line: "v01", lead: 0.2, tail: 0.2, shot: one(AT.v) },
  { id: "another", scene: "shop", line: "r03", lead: 0.2, tail: 0.7, shot: one(AT.r, 1.14), sfx: [{ name: "crash", at: after("r03", 0.2), vol: 0.45 }] },
  { id: "title", scene: "title", dur: 5.6, shot: flat, sfx: [{ name: "slam", at: 4.6, vol: 0.6 }] },
  { id: "smell", scene: "smell", line: "a01", lead: 0.7, tail: 0.3, shot: cam(1180, 575, 860, 560) },
  { id: "useNothing", scene: "smell", line: "r04", lead: 0.2, tail: 0.7, shot: one(AT.v + 60), sfx: [ha("r04", 0.2, false)] },
  { id: "gym", scene: "smell", line: "d03", lead: 0.2, tail: 0.3, shot: one(AT.d + 20) },
  { id: "jim", scene: "smell", line: "v02", lead: 0.3, tail: 0.4, shot: one(AT.a) },
  { id: "nice", scene: "smell", line: "d04", lead: 0.4, tail: 0.9, shot: one(AT.d + 20, 1.08), sfx: [ha("d04", 0.4)] },
  { id: "follow", scene: "car", line: "n01", lead: 0.5, tail: 0.2, shot: { ...cam(960, 560, 1700, 1300), push: 1.06 }, sfx: [{ name: "crickets", at: 0.1, vol: 0.4 }] },
  { id: "low", scene: "car", line: "r05", lead: 0.2, tail: 0.9, shot: car(960, 1300, 960), sfx: [{ name: "sproing", at: after("r05", 0.2, 0.1), vol: 0.5 }, { name: "sproing", at: after("r05", 0.2, 0.6), vol: 0.5 }] },
  { id: "bouncing", scene: "car", line: "v03", lead: 0.2, tail: 0.3, shot: car(960, 1300, 960), sfx: [{ name: "sproing", at: 0.4, vol: 0.4 }, { name: "sproing", at: 1.2, vol: 0.4 }] },
  { id: "thisIsLow", scene: "car", line: "r06", lead: 0.3, tail: 0.7, shot: car(960, 1100, 820), sfx: [ha("r06", 0.3)] },
  { id: "mira", scene: "car", line: "a02", lead: 0.2, tail: 0.5, shot: car(960, 1100, 820, 1.08) },
  { id: "beautiful", scene: "salon", line: "m01", lead: 1.5, tail: 0.4, shot: cam(1080, 500, 1640, 1150), cuts: [{ at: 1.3, shot: { ...cam(1100, 545, 1050, 740), push: 1.08 } }] },
  { id: "washed", scene: "salon", line: "d05", lead: 0.3, tail: 0.7, shot: one(M.d, 1.06), sfx: [ha("d05", 0.3, false)] },
  { id: "dez", scene: "caught", line: "r07", lead: 0.4, tail: 0.5, shot: { ...cam(620, 560, 1300, 800), snap: { at: 0.05, to: 1.12 } }, sfx: [{ name: "slam", at: 0, vol: 0.9 }] },
  { id: "looksLike", scene: "caught", line: "d06", lead: 0.2, tail: 0.2, shot: one(M.d) },
  { id: "cape", scene: "caught", line: "r08", lead: 0.2, tail: 0.3, shot: one(M.r) },
  { id: "lineUp", scene: "caught", line: "d07", lead: 0.2, tail: 0.8, shot: one(M.d, 1.08), sfx: [ha("d07", 0.2)] },
  { id: "howLong", scene: "caught", line: "v04", lead: 0.2, tail: 0.3, shot: one(M.v) },
  { id: "nine", scene: "caught", line: "d08", lead: 0.6, tail: 0.3, shot: one(M.d) },
  { id: "nextTo", scene: "caught", line: "r09", lead: 0.2, tail: 0.3, shot: one(M.r, 1.08) },
  { id: "towel", scene: "caught", line: "d09", lead: 0.2, tail: 0.6, shot: { ...cam(960, 560, 1000, 700), push: 1.08 } },
  { id: "early", scene: "caught", line: "m02", lead: 0.5, tail: 0.9, shot: one(M.m), sfx: [{ name: "ding", at: 0.1, vol: 0.4 }, { name: "crash", at: after("m02", 0.5, 0.1), vol: 0.5 }] },
  { id: "usual", scene: "caught", line: "a03", lead: 0.7, tail: 0.6, shot: { ...cam(525, 565, 760, 520), push: 1.08 }, sfx: [{ name: "crickets", at: 0, vol: 0.5 }] },
  { id: "never", scene: "caught", line: "r10", lead: 0.3, tail: 0.3, shot: one(M.r) },
  { id: "cries", scene: "caught", line: "m03", lead: 0.2, tail: 0.8, shot: one(M.m, 1.06), sfx: [ha("m03", 0.2)] },
  { id: "toldMe", scene: "caught", line: "a04", lead: 0.2, tail: 0.3, shot: one(M.a) },
  { id: "jimAgain", scene: "caught", line: "r11", lead: 0.6, tail: 1.1, shot: one(M.r, 1.12), sfx: [ha("r11", 0.6)] },
  { id: "sick", scene: "caught", line: "v05", lead: 0.2, tail: 0.3, shot: one(M.v) },
  { id: "dye", scene: "caught", line: "m04", lead: 0.3, tail: 0.4, shot: one(M.m) },
  { id: "aw", scene: "caught", line: "v06", lead: 0.4, tail: 0.9, shot: one(M.v, 1.12), sfx: [ha("v06", 0.4)] },
  { id: "chair", scene: "gus", line: "g01", lead: 0.9, tail: 0.3, shot: one(M.g), sfx: [{ name: "whoosh", at: 0.4, vol: 0.5 }] },
  { id: "closed", scene: "gus", line: "m05", lead: 0.3, tail: 1.0, shot: cam(1420, 565, 900, 640), sfx: [{ name: "powerdown", at: after("m05", 0.3), vol: 0.5 }, ha("m05", 0.3, false)] },
  { id: "agreed", scene: "home", line: "n02", lead: 0.5, tail: 0.2, shot: { ...cam(960, 560, 1300, 900), push: 1.06 } },
  { id: "hot", scene: "home", line: "r12", lead: 0.2, tail: 0.4, shot: cam(1080, 560, 900, 640) },
  { id: "plugged", scene: "home", line: "d10", lead: 0.4, tail: 0.4, shot: one(960), sfx: [{ name: "zap", at: 0.1, vol: 0.5 }, { name: "zap", at: 1.4, vol: 0.4 }] },
  { id: "youWhat", scene: "home", line: "r13", lead: 0.3, tail: 1.3, shot: { ...cam(1080, 560, 900, 640), push: 1.08 }, sfx: [{ name: "zap", at: after("r13", 0.3, 0.1), vol: 0.9 }, { name: "powerdown", at: after("r13", 0.3, 0.4), vol: 0.7 }] },
  { id: "endCard", scene: "endCard", dur: 5.4, shot: flat, sfx: [{ name: "slam", at: 1.4, vol: 0.7 }, { name: "applause", at: 3.2, vol: 0.45 }] },
  { id: "black", scene: "black", dur: 1.0, shot: cam(0, 0, 100, 100) },
];
export const music: Music[] = [
  { name: "bed", from: "who", to: "notMe", vol: 0.13, loop: true }, { name: "theme", from: "title", to: "title", vol: 0.75 }, { name: "bed", from: "smell", to: "nice", vol: 0.13, loop: true },
  { name: "chase", from: "follow", to: "mira", vol: 0.14, loop: true }, { name: "night", from: "beautiful", to: "washed", vol: 0.26, loop: true }, { name: "bed", from: "never", to: "aw", vol: 0.12, loop: true },
  { name: "bed", from: "agreed", to: "plugged", vol: 0.13, loop: true }, { name: "theme", from: "endCard", to: "endCard", vol: 0.7 },
];
export const wipes = ["title", "smell", "follow", "beautiful", "agreed", "endCard"];
export const placed = place(beats, lines, voices);
export const totalFrames = placed.reduce((n, b) => n + b.frames, 0);
/** Stand-alone moments for posting: [name, first beat, last beat] */
export const clips = [["who-cut-your-hair", "who", "another"], ["its-not-what-it-looks-like", "beautiful", "towel"], ["your-usual-is-thursday", "early", "aw"]] as const;
export const cues = cueList(placed, voices, music);
