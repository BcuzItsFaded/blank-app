import { cueList, Music } from "../../engine/cues";
import { Beat, Line, place, Shot, Voices } from "../../engine/timeline";
import script from "./script.json";
import voicesJson from "./voices.json";

const recorded = voicesJson as Voices;
/** "Doom is smiling" and the last "Doom" are the punchline, so they play louder than a normal line. */
export const voices: Voices = { ...recorded, r10: { ...recorded.r10, gain: recorded.r10.gain * 1.35 }, r11: { ...recorded.r11, gain: recorded.r11.gain * 1.35 } };
const lines: Line[] = script.lines;
/** Speech length of a line, so jokes land after it however it is recorded. */
export const len = (id: string) => voices[id].end - voices[id].start;
const cam = (x: number, y: number, w: number, tw: number, tx = x, ty = y) => ({ wide: { x, y, w }, tall: { x: tx, y: ty, w: tw } });
const after = (id: string, lead: number, s = 0) => lead + len(id) + s;
const ha = (id: string, lead: number, big = true) => ({ name: big ? "laugh_big" : "laugh_small", at: after(id, lead, 0.05), vol: big ? 0.42 : 0.36 });
const one = (x: number, push = 1): Shot => ({ ...cam(x, 575, 780, 440), push }), flat = cam(0, 0, 1920, 1080);

export const AT = { w: 280, v: 640, r: 960, d: 1280 };
const three = cam(960, 575, 1100, 860), four = cam(780, 570, 1440, 1120);

export const beats: Beat[] = [
  { id: "why", scene: "shop", line: "r01", lead: 0.4, tail: 0.3, shot: { ...one(AT.r), snap: { at: 0.1, to: 1.12 } }, sfx: [{ name: "slam", at: 0, vol: 0.6 }] },
  { id: "bad", scene: "shop", line: "v01", lead: 0.3, tail: 0.3, shot: one(AT.v) },
  { id: "didYou", scene: "shop", line: "r02", lead: 0.2, tail: 0.3, shot: one(AT.r, 1.08) },
  { id: "score", scene: "shop", line: "v02", lead: 0.4, tail: 0.9, shot: one(AT.v), sfx: [ha("v02", 0.4)] },
  { id: "saw", scene: "shop", line: "r03", lead: 0.3, tail: 0.6, shot: one(AT.r), cuts: [{ at: 1.6, shot: { ...cam(960, 600, 1040, 640), push: 1.1 } }], sfx: [{ name: "applause", at: 1.7, vol: 0.45 }] },
  { id: "title", scene: "title", dur: 5.6, shot: flat, sfx: [{ name: "slam", at: 4.6, vol: 0.6 }] },
  { id: "tooMany", scene: "shop", line: "d01", lead: 0.6, tail: 0.3, shot: one(AT.d) },
  { id: "oneGuy", scene: "shop", line: "r04", lead: 0.3, tail: 0.6, shot: one(AT.r, 1.08), sfx: [ha("r04", 0.3, false)] },
  { id: "nostalgia", scene: "shop", line: "v03", lead: 0.3, tail: 0.3, shot: one(AT.v) },
  { id: "smiling", scene: "shop", line: "r05", lead: 0.2, tail: 0.7, shot: one(AT.r, 1.1) },
  { id: "worst", scene: "shop", line: "d02", lead: 0.3, tail: 0.3, shot: one(AT.d, 1.06) },
  { id: "nothing", scene: "shop", line: "r06", lead: 0.3, tail: 0.7, shot: { ...three }, sfx: [ha("r06", 0.3)] },
  { id: "critic", scene: "walter", line: "w01", lead: 1.0, tail: 0.3, shot: { ...four, push: 1.05 }, cuts: [{ at: 0.9, shot: one(AT.w) }], sfx: [{ name: "bell", at: 0.1, vol: 0.6 }] },
  { id: "twoStars", scene: "walter", line: "r07", lead: 0.4, tail: 0.3, shot: one(AT.r) },
  { id: "standBy", scene: "walter", line: "w02", lead: 0.4, tail: 1.0, shot: one(AT.w, 1.08), sfx: [ha("w02", 0.4)] },
  { id: "soGood", scene: "walter", line: "v04", lead: 0.3, tail: 0.3, shot: one(AT.v) },
  { id: "doomFoo", scene: "walter", line: "r08", lead: 0.6, tail: 0.6, shot: { ...one(AT.r), push: 1.14 }, sfx: [{ name: "slowmo", at: 0, vol: 0.4 }] },
  { id: "quote", scene: "hood", line: "r09", lead: 0.8, tail: 1.3, shot: { ...cam(960, 560, 700, 440), push: 1.14 }, sfx: [{ name: "crash", at: 0, vol: 0.9 }, { name: "zap", at: 0.15, vol: 0.4 }] },
  { id: "chills", scene: "hood", line: "d03", lead: 0.4, tail: 0.5, shot: one(AT.d) },
  { id: "joke", scene: "hood", line: "d04", lead: 0.3, tail: 0.5, shot: { ...three, push: 1.04 }, cuts: [{ at: 1.4, shot: one(AT.d, 1.06) }] },
  { id: "hares", scene: "hares", line: "d05", lead: 0.4, tail: 0.6, shot: { ...cam(960, 505, 620, 440, 960, 440), push: 1.1 }, sfx: [{ name: "sproing", at: 0.1, vol: 0.6 }] },
  { id: "getIt", scene: "hood", line: "d06", lead: 0.3, tail: 1.0, shot: one(AT.d, 1.08), sfx: [{ name: "crickets", at: after("d06", 0.3), vol: 0.6 }] },
  { id: "doom", scene: "hood", line: "r10", lead: 0.9, tail: 0.9, shot: { ...cam(960, 560, 640, 430), push: 1.14 }, sfx: [{ name: "ding", at: after("r10", 0.9), vol: 0.7 }] },
  { id: "voice", scene: "hood", line: "v05", lead: 0.3, tail: 0.3, shot: one(AT.v) },
  { id: "answer", scene: "hood", line: "d07", lead: 0.3, tail: 0.3, shot: one(AT.d) },
  { id: "lastDoom", scene: "hood", line: "r11", lead: 0.5, tail: 1.5, shot: { ...cam(960, 550, 620, 430), push: 1.2 }, sfx: [ha("r11", 0.5)] },
  { id: "endCard", scene: "endCard", dur: 5.4, shot: flat, sfx: [{ name: "slam", at: 1.4, vol: 0.7 }, { name: "applause", at: 3.2, vol: 0.45 }] },
  { id: "black", scene: "black", dur: 1.0, shot: cam(0, 0, 100, 100) },
];
export const music: Music[] = [
  { name: "bed", from: "why", to: "saw", vol: 0.13, loop: true }, { name: "theme", from: "title", to: "title", vol: 0.75 }, { name: "bed", from: "tooMany", to: "soGood", vol: 0.13, loop: true },
  { name: "night", from: "doomFoo", to: "chills", vol: 0.26, loop: true }, { name: "bed", from: "joke", to: "getIt", vol: 0.12, loop: true }, { name: "theme", from: "endCard", to: "endCard", vol: 0.7 },
];
export const wipes = ["title", "tooMany", "critic", "endCard"];
export const placed = place(beats, lines, voices);
export const totalFrames = placed.reduce((n, b) => n + b.frames, 0);
/** Stand-alone moments for posting: [name, first beat, last beat] */
export const clips = [["hell-answers-to-doom", "doomFoo", "lastDoom"]] as const;
export const cues = cueList(placed, voices, music);
