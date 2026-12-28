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
const one = (x: number, push = 1): Shot => ({ ...cam(x, 565, 800, 450), push }), flat = cam(0, 0, 1920, 1080);

/** Shop: Vince, Rasmid, the chair, Dez. */
export const AT = { v: 360, r: 660, m: 960, d: 1260 };
/** Wedding: the barbers on the left, then the happy couple around Gus. */
export const W = { v: 90, d: 330, r: 570, m: 850, g: 1110, b: 1370 };
const buzz = (vol = 0.4) => ({ name: "buzz", at: 0, vol });

export const beats: Beat[] = [
  { id: "almost", scene: "chair", line: "d01", lead: 0.4, tail: 0.2, shot: { ...cam(1080, 505, 940, 640), push: 1.05 }, sfx: [buzz()] },
  { id: "other", scene: "chair", line: "d02", lead: 0.2, tail: 0.2, shot: cam(1050, 495, 860, 570), sfx: [buzz()] },
  { id: "first", scene: "chair", line: "d03", lead: 0.2, tail: 0.3, shot: cam(1050, 485, 800, 540), sfx: [buzz()] },
  { id: "step", scene: "chair", line: "r01", lead: 0.4, tail: 0.4, shot: one(AT.r), sfx: [{ name: "powerdown", at: 0, vol: 0.4 }] },
  { id: "mirror", scene: "chair", line: "m01", lead: 0.3, tail: 0.3, shot: one(AT.m) },
  { id: "noMirror", scene: "chair", line: "d04", lead: 0.4, tail: 0.6, shot: one(AT.d), sfx: [ha("d04", 0.4, false)] },
  { id: "where", scene: "chair", line: "m02", lead: 0.8, tail: 0.5, shot: { ...cam(960, 540, 800, 500), snap: { at: 0.1, to: 1.14 } }, sfx: [{ name: "crash", at: 0, vol: 0.6 }] },
  { id: "inBack", scene: "chair", line: "d05", lead: 0.2, tail: 0.8, shot: one(AT.d, 1.06), sfx: [ha("d05", 0.2)] },
  { id: "title", scene: "title", dur: 5.6, shot: flat, sfx: [{ name: "slam", at: 4.6, vol: 0.6 }] },
  { id: "married", scene: "chair", line: "m03", lead: 0.6, tail: 0.3, shot: { ...cam(800, 560, 1100, 700), push: 1.08 } },
  { id: "congrats", scene: "chair", line: "v01", lead: 0.6, tail: 0.6, shot: one(AT.v), sfx: [ha("v01", 0.6, false)] },
  { id: "panic", scene: "chair", line: "r02", lead: 0.2, tail: 0.3, shot: one(AT.r, 1.08) },
  { id: "planOne", scene: "floor", line: "n01", lead: 0.4, tail: 0.2, shot: { ...cam(960, 520, 860, 540), push: 1.08 }, sfx: [{ name: "plop", at: 0.3, vol: 0.6 }, { name: "plop", at: 0.9, vol: 0.6 }, { name: "plop", at: 1.5, vol: 0.6 }] },
  { id: "whose", scene: "floor", line: "m04", lead: 0.4, tail: 0.3, shot: one(AT.m) },
  { id: "everybody", scene: "floor", line: "v02", lead: 0.4, tail: 0.8, shot: one(AT.v), sfx: [ha("v02", 0.4)] },
  { id: "planTwo", scene: "bird", line: "n02", lead: 0.4, tail: 0.3, shot: { ...cam(960, 430, 960, 560, 960, 480), push: 1.08 }, sfx: [{ name: "flap", at: 0, vol: 0.6 }, { name: "coo", at: 1.4, vol: 0.7 }] },
  { id: "warm", scene: "bird", line: "m05", lead: 0.5, tail: 0.6, shot: cam(960, 430, 900, 470, 960, 480), sfx: [ha("m05", 0.5, false)] },
  { id: "still", scene: "bird", line: "d06", lead: 0.2, tail: 0.5, shot: one(AT.d) },
  { id: "wet", scene: "bird", line: "m06", lead: 1.0, tail: 1.0, shot: { ...cam(960, 430, 900, 470, 960, 480), push: 1.1 }, sfx: [{ name: "squelch", at: 0.2, vol: 0.8 }, ha("m06", 1.0)] },
  { id: "marker", scene: "marker", line: "r03", lead: 0.4, tail: 0.5, shot: one(AT.r, 1.06) },
  { id: "dont", scene: "marker", line: "r04", lead: 1.3, tail: 0.3, shot: { ...cam(850, 540, 900, 600), push: 1.05 }, sfx: [{ name: "applause", at: 0.1, vol: 0.4 }] },
  { id: "whyCry", scene: "marker", line: "m07", lead: 0.2, tail: 0.6, shot: one(AT.m) },
  { id: "cried", scene: "wedding", line: "n03", lead: 1.0, tail: 0.4, shot: cam(960, 480, 1750, 1150, 1110), cuts: [{ at: 1.0, shot: { ...cam(W.m, 540, 760, 470), push: 1.08 } }], sfx: [{ name: "bell", at: 0.2, vol: 0.5 }] },
  { id: "beautiful", scene: "wedding", line: "m08", lead: 0.3, tail: 0.4, shot: one(W.m, 1.08) },
  { id: "melting", scene: "wedding", line: "b01", lead: 0.4, tail: 0.7, shot: one(W.b), sfx: [ha("b01", 0.4)] },
  { id: "sorry", scene: "wedding", line: "m09", lead: 0.2, tail: 0.5, shot: one(W.m) },
  { id: "mine", scene: "wedding", line: "b02", lead: 0.4, tail: 0.9, shot: { ...cam(W.b, 550, 840, 500), push: 1.1 }, sfx: [{ name: "whoosh", at: 0.4 + len("b02") * 0.45, vol: 0.6 }, { name: "crash", at: 0.7 + len("b02") * 0.45, vol: 0.35 }, ha("b02", 0.4)] },
  { id: "who", scene: "wedding", line: "m10", lead: 0.2, tail: 0.2, shot: one(W.m) },
  { id: "named", scene: "wedding", line: "b03", lead: 0.2, tail: 0.4, shot: one(W.b, 1.08) },
  { id: "surprise", scene: "wedding", line: "d07", lead: 0.9, tail: 1.0, shot: { ...cam(330, 560, 820, 500), push: 1.08 }, sfx: [{ name: "crickets", at: 0, vol: 0.5 }, ha("d07", 0.9)] },
  { id: "kiss", scene: "wedding", line: "g01", lead: 0.4, tail: 0.5, shot: cam(W.g, 555, 950, 720) },
  { id: "lots", scene: "wedding", line: "g02", lead: 0.5, tail: 1.0, shot: one(W.g, 1.06), sfx: [ha("g02", 0.5)] },
  { id: "caught", scene: "after", line: "d08", lead: 0.9, tail: 0.3, shot: { ...cam(450, 560, 900, 560) }, sfx: [{ name: "whoosh", at: 0.1, vol: 0.6 }, { name: "slam", at: 0.4, vol: 0.7 }] },
  { id: "threw", scene: "after", line: "r05", lead: 0.2, tail: 0.7, shot: one(W.r), sfx: [ha("r05", 0.2, false)] },
  { id: "news", scene: "after", line: "v03", lead: 0.3, tail: 0.3, shot: one(W.v + 40) },
  { id: "awF", scene: "after", line: "r06", lead: 0.5, tail: 1.0, shot: { ...cam(W.r - 60, 565, 860, 500), push: 1.14 }, sfx: [ha("r06", 0.5)] },
  { id: "endCard", scene: "endCard", dur: 5.4, shot: flat, sfx: [{ name: "slam", at: 1.4, vol: 0.7 }, { name: "applause", at: 3.2, vol: 0.45 }] },
  { id: "black", scene: "black", dur: 1.0, shot: cam(0, 0, 100, 100) },
];
export const music: Music[] = [
  { name: "bed", from: "almost", to: "first", vol: 0.12, loop: true }, { name: "theme", from: "title", to: "title", vol: 0.75 }, { name: "chase", from: "married", to: "wet", vol: 0.12, loop: true },
  { name: "bed", from: "marker", to: "whyCry", vol: 0.13, loop: true }, { name: "night", from: "cried", to: "beautiful", vol: 0.26, loop: true }, { name: "bed", from: "kiss", to: "news", vol: 0.12, loop: true }, { name: "theme", from: "endCard", to: "endCard", vol: 0.7 },
];
export const wipes = ["title", "married", "planOne", "planTwo", "marker", "cried", "caught", "endCard"];
export const placed = place(beats, lines, voices);
export const totalFrames = placed.reduce((n, b) => n + b.frames, 0);
/** Stand-alone moments for posting: [name, first beat, last beat] */
export const clips = [["where-is-my-hairline", "almost", "inBack"], ["the-bird-plan", "planTwo", "wet"], ["your-head-is-melting", "cried", "lots"]] as const;
export const cues = cueList(placed, voices, music);
