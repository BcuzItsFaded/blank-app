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
const one = (x: number, push = 1): Shot => ({ ...cam(x, 575, 780, 440), push }), body = (x: number, push = 1): Shot => ({ ...cam(x, 665, 900, 480, x, 640), push }), flat = cam(0, 0, 1920, 1080);
const pop = { name: "pop", at: 0.05, vol: 0.5 };

export const AT = { w: 1010, v: 640, r: 300, d: 1330 };
/** The standoff, in front of the shop. */
export const ST = { v: 400, v2: 150, g: 700, r: 950, d: 1260, w: 1560, w2: 1800 };
export const TR = { c: 520, car: 860, r: 1250, w: 1510 };

export const beats: Beat[] = [
  { id: "tacos", scene: "shop", line: "r01", lead: 0.3, tail: 0.9, shot: { ...cam(520, 575, 1050, 780), push: 1.05 }, sfx: [{ name: "bell", at: 0, vol: 0.5 }, { name: "crickets", at: after("r01", 0.3), vol: 0.5 }] },
  { id: "good", scene: "shop", line: "v01", lead: 0.2, tail: 0.5, shot: one(AT.v) },
  { id: "candle", scene: "shop", line: "r02", lead: 0.2, tail: 0.6, shot: one(AT.r), sfx: [ha("r02", 0.2, false)] },
  { id: "nothing", scene: "shop", line: "v02", lead: 0.2, tail: 0.5, shot: one(AT.v, 1.1) },
  { id: "cute", scene: "shop", line: "w01", lead: 0.2, tail: 0.3, shot: one(AT.w) },
  { id: "what", scene: "shop", line: "v03", lead: 0.1, tail: 0.2, shot: one(AT.v) },
  { id: "podcast", scene: "shop", line: "w02", lead: 0.2, tail: 0.8, shot: one(AT.w, 1.08), sfx: [ha("w02", 0.2)] },
  { id: "title", scene: "title", dur: 5.6, shot: flat, sfx: [{ name: "slam", at: 4.6, vol: 0.6 }] },
  { id: "commercial", scene: "fight", line: "v04", lead: 0.4, tail: 0.1, shot: cam(825, 575, 900, 640) },
  { id: "bag", scene: "fight", line: "w03", lead: 0.1, tail: 0.1, shot: one(AT.w), sfx: [pop] },
  { id: "doctor", scene: "fight", line: "v05", lead: 0.1, tail: 0.1, shot: one(AT.v), sfx: [pop] },
  { id: "guy", scene: "fight", line: "w04", lead: 0.1, tail: 0.8, shot: one(AT.w, 1.1), sfx: [pop, ha("w04", 0.1)] },
  { id: "label", scene: "label", line: "r03", lead: 0.3, tail: 0.4, shot: { ...cam(0, 40, 1500, 940), push: 1.12 }, sfx: [{ name: "slam", at: 0, vol: 0.5 }] },
  { id: "brand", scene: "fight", line: "w05", lead: 0.2, tail: 0.7, shot: one(AT.w), sfx: [ha("w05", 0.2)] },
  { id: "abs", scene: "abs", line: "v08", lead: 0.4, tail: 0.6, shot: { ...body(AT.v), push: 1.1 }, sfx: [{ name: "whoosh", at: 0, vol: 0.5 }, { name: "ding", at: after("v08", 0.4, -0.4), vol: 0.5 }] },
  { id: "moreAbs", scene: "abs", line: "w08", lead: 0.4, tail: 0.6, shot: { ...body(AT.w), push: 1.1 }, sfx: [{ name: "whoosh", at: 0, vol: 0.5 }, ha("w08", 0.4, false)] },
  { id: "ink", scene: "abs", line: "r09", lead: 0.4, tail: 0.9, shot: cam(655, 610, 1150, 860), sfx: [{ name: "crickets", at: 0, vol: 0.4 }, ha("r09", 0.4)] },
  { id: "ad", scene: "ad", line: "n01", lead: 0.8, tail: 0.5, shot: cam(0, 0, 1400, 1000), sfx: [{ name: "sleighbells", at: 0, vol: 0.25 }, ha("n01", 0.8)] },
  { id: "adTaco", scene: "adTaco", line: "n02", lead: 0.4, tail: 1.0, shot: { ...cam(0, 40, 1100, 760), push: 1.08 }, sfx: [ha("n02", 0.4)] },
  { id: "teamO", scene: "street", line: "v06", lead: 0.8, tail: 0.3, shot: cam(960, 480, 1900, 1200, 760), cuts: [{ at: 0.75, shot: body(ST.v) }], sfx: [{ name: "slam", at: 0, vol: 0.4 }] },
  { id: "teamR", scene: "street", line: "w06", lead: 0.2, tail: 0.8, shot: body(ST.w), sfx: [ha("w06", 0.2)] },
  { id: "broke", scene: "street", line: "g01", lead: 0.3, tail: 0.8, shot: one(ST.g + 40, 1.06), sfx: [ha("g01", 0.3)] },
  { id: "hey", scene: "street", line: "d01", lead: 0.5, tail: 0.2, shot: one(ST.d), sfx: [{ name: "bell", at: 0.05, vol: 0.7 }] },
  { id: "blow", scene: "street", dur: 2.2, shot: cam(960, 400, 2000, 1500, 960, 420), sfx: [{ name: "whoosh", at: 0.1, vol: 1 }, { name: "paper", at: 0.25, vol: 0.9 }, { name: "crash", at: 1.5, vol: 0.6 }, { name: "laugh_big", at: 1.6, vol: 0.42 }] },
  { id: "door", scene: "street", line: "d02", lead: 0.4, tail: 0.7, shot: cam(1110, 575, 900, 660), sfx: [ha("d02", 0.4, false)] },
  { id: "who", scene: "street", line: "r04", lead: 0.2, tail: 0.2, shot: { ...one(ST.r), push: 1.12 } },
  { id: "primo", scene: "trunk", line: "c01", lead: 0.5, tail: 0.6, shot: cam(740, 585, 1050, 820, 700), sfx: [ha("c01", 0.5, false)] },
  { id: "whatsIn", scene: "trunk", line: "r05", lead: 0.2, tail: 0.3, shot: one(TR.r) },
  { id: "ranch", scene: "trunk", line: "c02", lead: 0.5, tail: 0.9, shot: { ...one(TR.c), push: 1.1 }, sfx: [ha("c02", 0.5)] },
  { id: "inject", scene: "trunk", line: "w07", lead: 0.2, tail: 0.7, shot: { ...cam(TR.w, 600, 780, 460), snap: { at: 0.05, to: 1.12 } }, sfx: [ha("w07", 0.2)] },
  { id: "listen", scene: "back", line: "r06", lead: 0.4, tail: 0.3, shot: { ...cam(AT.r + 20, 575, 860, 500), push: 1.08 } },
  { id: "right", scene: "back", line: "v07", lead: 0.2, tail: 0.3, shot: cam(825, 595, 900, 660) },
  { id: "pass", scene: "back", line: "r07", lead: 0.2, tail: 0.3, shot: one(AT.r) },
  { id: "whatT", scene: "back", line: "d03", lead: 0.8, tail: 0.6, shot: { ...cam(AT.d + 20, 600, 900, 560), push: 1.06 }, sfx: [{ name: "chomp", at: 0.1, vol: 0.8 }, ha("d03", 0.8)] },
  { id: "forty", scene: "back", line: "r08", lead: 0.2, tail: 0.3, shot: one(AT.r, 1.08) },
  { id: "opposite", scene: "back", line: "d04", lead: 0.6, tail: 1.2, shot: { ...cam(AT.d + 20, 600, 900, 560), push: 1.12 }, sfx: [ha("d04", 0.6)] },
  { id: "endCard", scene: "endCard", dur: 5.4, shot: flat, sfx: [{ name: "slam", at: 1.4, vol: 0.7 }, { name: "applause", at: 3.2, vol: 0.45 }] },
  { id: "black", scene: "black", dur: 1.0, shot: cam(0, 0, 100, 100) },
];
export const music: Music[] = [
  { name: "bed", from: "good", to: "podcast", vol: 0.12, loop: true }, { name: "theme", from: "title", to: "title", vol: 0.75 }, { name: "chase", from: "commercial", to: "guy", vol: 0.12, loop: true }, { name: "bed", from: "abs", to: "moreAbs", vol: 0.12, loop: true },
  { name: "night", from: "ad", to: "adTaco", vol: 0.24, loop: true }, { name: "chase", from: "teamO", to: "broke", vol: 0.13, loop: true }, { name: "bed", from: "primo", to: "whatsIn", vol: 0.12, loop: true }, { name: "bed", from: "listen", to: "pass", vol: 0.12, loop: true }, { name: "theme", from: "endCard", to: "endCard", vol: 0.7 },
];
export const wipes = ["title", "commercial", "ad", "teamO", "primo", "listen", "endCard"];
export const placed = place(beats, lines, voices);
export const totalFrames = placed.reduce((n, b) => n + b.frames, 0);
/** Stand-alone moments for posting: [name, first beat, last beat] */
export const clips = [["reta-has-a-podcast", "tacos", "podcast"], ["abs-on-my-abs", "commercial", "ink"], ["its-ranch", "primo", "inject"]] as const;
export const cues = cueList(placed, voices, music);
