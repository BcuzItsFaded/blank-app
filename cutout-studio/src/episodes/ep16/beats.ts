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

export const AT = { w: 330, v: 640, r: 950, d: 1260 };
/** The rally: the crowd looks up at the bird. */
export const R = { r: 620, p: 960, d: 1260 };
const coo = (at: number, vol = 0.7) => ({ name: "coo", at, vol });

export const beats: Beat[] = [
  { id: "hit", scene: "hit", dur: 1.5, shot: { ...cam(960, 470, 1250, 560, 960, 575), push: 1.08 }, sfx: [{ name: "flap", at: 0, vol: 0.5 }, { name: "squelch", at: 0.55, vol: 1 }, ha("w01", -1.0)] },
  { id: "viral", scene: "shop", line: "d01", lead: 0.2, tail: 0.3, shot: { ...cam(1105, 565, 900, 700), push: 1.05 } },
  { id: "famous", scene: "shop", line: "w01", lead: 0.2, tail: 0.6, shot: one(AT.w, 1.06), sfx: [ha("w01", 0.2)] },
  { id: "nine", scene: "shop", line: "v01", lead: 0.2, tail: 0.6, shot: one(AT.v), sfx: [ha("v01", 0.2, false)] },
  { id: "nobody", scene: "shop", line: "r01", lead: 0.2, tail: 0.4, shot: one(AT.r, 1.06) },
  { id: "title", scene: "title", dur: 5.6, shot: flat, sfx: [{ name: "slam", at: 4.6, vol: 0.6 }] },
  { id: "news1", scene: "news", line: "n01", lead: 0.4, tail: 0.6, shot: flat, sfx: [{ name: "ding", at: 0, vol: 0.5 }, ha("n01", 0.4)] },
  { id: "line", scene: "queue", line: "g01", lead: 0.9, tail: 0.8, shot: cam(700, 600, 1500, 1150, 760), cuts: [{ at: 0.8, shot: one(980) }], sfx: [{ name: "applause", at: 0, vol: 0.35 }, ha("g01", 0.9)] },
  { id: "agent", scene: "star", line: "d02", lead: 0.4, tail: 0.3, shot: one(1300, 1.05) },
  { id: "sweep", scene: "star", line: "r02", lead: 0.2, tail: 0.5, shot: one(620) },
  { id: "chair", scene: "star", line: "d03", lead: 0.2, tail: 0.3, shot: cam(1120, 575, 900, 700) },
  { id: "coo1", scene: "star", dur: 1.3, shot: { ...cam(960, 640, 620, 420, 960, 660), push: 1.12 }, sfx: [coo(0.3, 0.9)] },
  { id: "whatSay", scene: "star", line: "r03", lead: 0.1, tail: 0.2, shot: one(620) },
  { id: "bring", scene: "star", line: "d04", lead: 0.2, tail: 0.5, shot: one(1300) },
  { id: "aint", scene: "star", line: "r04", lead: 0.2, tail: 0.3, shot: { ...cam(620, 565, 740, 430), snap: { at: 0.05, to: 1.12 } } },
  { id: "here", scene: "star", line: "r05", lead: 0.8, tail: 0.9, shot: cam(790, 585, 860, 660), sfx: [{ name: "whoosh", at: 0, vol: 0.4 }, { name: "chomp", at: after("r05", 0.8, 0.05), vol: 0.6 }, ha("r05", 0.8)] },
  { id: "cologne", scene: "shop2", line: "v02", lead: 0.5, tail: 0.2, shot: cam(480, 575, 850, 660) },
  { id: "smell", scene: "shop2", line: "w02", lead: 0.2, tail: 0.3, shot: one(AT.w) },
  { id: "parking", scene: "shop2", line: "v03", lead: 0.4, tail: 0.9, shot: one(AT.v, 1.06), sfx: [ha("v03", 0.4)] },
  { id: "mayor", scene: "news", line: "n02", lead: 0.4, tail: 0.5, shot: flat, sfx: [{ name: "ding", at: 0, vol: 0.5 }, ha("n02", 0.4, false)] },
  { id: "economy", scene: "news", line: "n03", lead: 0.2, tail: 1.2, shot: flat, sfx: [coo(after("n03", 0.2, 0.1))] },
  { id: "getsIt", scene: "rally", line: "g02", lead: 0.4, tail: 0.7, shot: cam(1500, 640, 800, 480, 1480), sfx: [ha("g02", 0.4), { name: "applause", at: 0, vol: 0.3 }] },
  { id: "wake", scene: "rally", line: "r06", lead: 0.6, tail: 0.1, shot: { ...cam(920, 400, 1700, 900, 800, 520), push: 1.03 } },
  { id: "fry", scene: "rally", dur: 2.0, shot: { ...cam(900, 690, 1050, 620, 960, 560), push: 1.05 }, sfx: [{ name: "whoosh", at: 0.1, vol: 0.5 }, { name: "flap", at: 0.7, vol: 0.6 }, { name: "chomp", at: 1.15, vol: 0.9 }] },
  { id: "floor", scene: "rally", line: "w03", lead: 0.9, tail: 0.5, shot: cam(330, 640, 800, 480), sfx: [{ name: "crickets", at: 0, vol: 0.5 }] },
  { id: "likeUs", scene: "rally", line: "g03", lead: 0.2, tail: 1.2, shot: { ...cam(1500, 640, 800, 480, 1480), push: 1.08 }, sfx: [ha("g03", 0.2), { name: "applause", at: after("g03", 0.2), vol: 0.6 }] },
  { id: "nun", scene: "news", line: "n04", lead: 0.4, tail: 0.4, shot: flat, sfx: [{ name: "slam", at: 0, vol: 0.5 }, ha("n04", 0.4, false)] },
  { id: "cancel", scene: "rally", line: "w04", lead: 0.2, tail: 0.2, shot: { ...cam(330, 640, 740, 460), push: 1.1 } },
  { id: "hated", scene: "rally", line: "g04", lead: 0.2, tail: 0.9, shot: cam(1500, 640, 800, 480, 1480), sfx: [ha("g04", 0.2)] },
  { id: "alone", scene: "sad", dur: 1.8, shot: { ...cam(1220, 730, 900, 640, 1180, 640), push: 1.08 }, sfx: [{ name: "rain", at: 0, vol: 0.4 }, coo(0.7, 0.4)] },
  { id: "hungry", scene: "sad", line: "r07", lead: 0.7, tail: 0.6, shot: cam(1080, 700, 1050, 660, 1080, 600), sfx: [{ name: "rain", at: 0, vol: 0.3 }] },
  { id: "speech", scene: "sad", line: "r08", lead: 0.4, tail: 0.5, shot: { ...cam(940, 490, 980, 480, 940, 560), push: 1.05 }, sfx: [{ name: "flap", at: 0, vol: 0.4 }, { name: "rain", at: 0, vol: 0.25 }] },
  { id: "splat", scene: "sad", line: "r09", lead: 1.1, tail: 0.6, shot: cam(940, 490, 940, 480, 940, 540), sfx: [{ name: "squelch", at: 0.2, vol: 1 }, ha("r09", 1.1)] },
  { id: "twenty", scene: "end", line: "d05", lead: 0.6, tail: 0.4, shot: cam(1090, 500, 1050, 700, 1110, 565), sfx: [{ name: "bell", at: 0.1, vol: 0.6 }] },
  { id: "assistant", scene: "end", line: "r10", lead: 0.9, tail: 1.2, shot: { ...cam(940, 490, 960, 460, 940, 545), push: 1.05 }, sfx: [ha("r10", 0.9)] },
  { id: "endCard", scene: "endCard", dur: 5.4, shot: flat, sfx: [{ name: "slam", at: 1.4, vol: 0.7 }, { name: "applause", at: 3.2, vol: 0.45 }] },
  { id: "black", scene: "black", dur: 1.0, shot: cam(0, 0, 100, 100) },
];
export const music: Music[] = [
  { name: "bed", from: "viral", to: "nobody", vol: 0.12, loop: true }, { name: "theme", from: "title", to: "title", vol: 0.75 }, { name: "chase", from: "news1", to: "line", vol: 0.11, loop: true }, { name: "bed", from: "agent", to: "parking", vol: 0.12, loop: true },
  { name: "chase", from: "mayor", to: "wake", vol: 0.12, loop: true }, { name: "night", from: "alone", to: "speech", vol: 0.26, loop: true }, { name: "bed", from: "twenty", to: "assistant", vol: 0.12, loop: true }, { name: "theme", from: "endCard", to: "endCard", vol: 0.7 },
];
export const wipes = ["title", "news1", "line", "agent", "cologne", "mayor", "getsIt", "nun", "alone", "endCard"];
export const placed = place(beats, lines, voices);
export const totalFrames = placed.reduce((n, b) => n + b.frames, 0);
/** Stand-alone moments for posting: [name, first beat, last beat] */
export const clips = [["bring-me-a-croissant", "agent", "here"], ["pigeon-for-mayor", "mayor", "likeUs"], ["fame-aint-real", "alone", "assistant"]] as const;
export const cues = cueList(placed, voices, music);
