import { cueList, Music } from "../../engine/cues";
import { Beat, Line, place, Voices } from "../../engine/timeline";
import script from "./script.json";
import voicesJson from "./voices.json";

export const voices = voicesJson as Voices;
const lines: Line[] = script.lines;
/** Speech length of a line, so jokes land after it however it is recorded. */
export const len = (id: string) => voices[id].end - voices[id].start;
const cam = (x: number, y: number, w: number, tw: number, tx = x, ty = y) => ({ wide: { x, y, w }, tall: { x: tx, y: ty, w: tw } });
const after = (id: string, lead: number, s = 0) => lead + len(id) + s;
const ha = (id: string, lead: number, big = true) => ({ name: big ? "laugh_big" : "laugh_small", at: after(id, lead, 0.05), vol: big ? 0.42 : 0.36 });

/** Marks on the floor. */
export const RING = { v: 660, r: 960, d: 1260, g: 1580 }, WOMEN = { b: 260, t: 570, w: 870 }, MEN = { r: 1150, v: 1450, d: 1700 };
const three = cam(960, 580, 1300, 980), flat = cam(0, 0, 1920, 1080);
const belt = (x: number) => cam(x, 622, 900, 440, x, 575), one = (x: number) => cam(x, 575, 760, 440), ladies = cam(560, 560, 1200, 1000), men = cam(1440, 575, 1020, 800), pair = cam(1575, 575, 860, 640), us = cam(1010, 575, 800, 620);
const all = cam(960, 580, 1880, 1300);

export const beats: Beat[] = [
  { id: "heyVatos", scene: "wink", line: "r12", lead: 0.7, tail: 1.5, shot: { ...one(960), push: 1.12 }, sfx: [0.25, 0.8].map((at) => ({ name: "ding", at: after("r12", 0.7, at), vol: 0.7 })) },
  { id: "realVoice", scene: "wink", line: "r13", lead: 0.7, tail: 0.5, shot: { ...one(960), push: 1.06 }, sfx: [{ name: "slam", at: 0, vol: 0.7 }, { name: "applause", at: 0.2, vol: 0.4 }] },
  { id: "faking", scene: "wink", line: "d11", lead: 0.3, tail: 0.3, shot: one(1260) },
  { id: "wholeTime", scene: "wink", line: "r14", lead: 0.3, tail: 0.7, shot: one(960), sfx: [ha("r14", 0.3)] },
  // lunch
  { id: "bigTorta", scene: "lunch", line: "r01", lead: 1.6, tail: 0.3, shot: { ...three, push: 1.05 }, cuts: [{ at: 1.5, shot: one(960) }], sfx: [{ name: "chomp", at: 0.4, vol: 0.8 }, { name: "chomp", at: 1.0, vol: 0.7 }] },
  { id: "bigger", scene: "lunch", line: "v01", lead: 0.6, tail: 0.6, shot: { ...one(660), push: 1.08 } },
  { id: "sandwich", scene: "lunch", line: "d01", lead: 0.5, tail: 0.4, shot: one(1260), sfx: [ha("d01", 0.5, false)] },
  { id: "noFoo", scene: "lunch", line: "r02", lead: 0.3, tail: 0.3, shot: one(960) },
  { id: "thenI", scene: "lunch", line: "d02", lead: 0.3, tail: 0.3, shot: one(1260) },
  { id: "nobody", scene: "lunch", line: "v09", lead: 0.3, tail: 0.3, shot: one(660) },
  { id: "hotWife", scene: "lunch", line: "r03", lead: 0.4, tail: 0.9, shot: { ...one(960), push: 1.1 }, sfx: [{ name: "ding", at: after("r03", 0.4, 0.1), vol: 0.6 }, ha("r03", 0.4)] },
  { id: "title", scene: "title", dur: 5.6, shot: flat, sfx: [{ name: "slam", at: 4.6, vol: 0.6 }] },
  // the championship
  { id: "contest", scene: "ring", line: "n01", lead: 0.8, tail: 0.6, shot: { ...cam(1080, 560, 1640, 1260), push: 1.06 }, sfx: [{ name: "applause", at: 0.1, vol: 0.4 }, ha("n01", 0.8, false)] },
  { id: "roundOne", scene: "ring", line: "g01", lead: 0.8, tail: 0.5, shot: one(1580), sfx: [{ name: "bell", at: 0.1, vol: 0.9 }, { name: "bell", at: 0.4, vol: 0.8 }, ha("g01", 0.8, false)] },
  { id: "hugged", scene: "flashV", line: "v02", lead: 0.8, tail: 1.2, shot: flat, sfx: [{ name: "squelch", at: 0.5, vol: 0.6 }, { name: "paper", at: 2.3, vol: 0.7 }, ha("v02", 0.8)] },
  { id: "pickedUp", scene: "ring", line: "d03", lead: 0.4, tail: 0.3, shot: one(1260) },
  { id: "normal", scene: "ring", line: "v03", lead: 0.3, tail: 0.3, shot: one(660) },
  { id: "oneArm", scene: "flashD", line: "d04", lead: 0.6, tail: 1.4, shot: { ...flat, push: 1.05 }, sfx: [{ name: "sproing", at: 0.3, vol: 0.6 }, ha("d04", 0.6)] },
  { id: "laughed", scene: "flashR", line: "r04", lead: 0.6, tail: 0.6, shot: flat, sfx: [{ name: "siren", at: 4.9, vol: 0.16 }, ...[0.3, 1.1, 1.9, 2.7, 3.5, 4.3, 5.1, 5.9].map((at) => ({ name: "step", at, vol: 0.5 }))] },
  { id: "notBad", scene: "ring", line: "d05", lead: 0.3, tail: 0.3, shot: one(1260) },
  { id: "pomona", scene: "pomona", line: "r05", lead: 0.7, tail: 1.4, shot: flat, sfx: [{ name: "siren", at: 0, vol: 0.2 }, { name: "crash", at: 0.2, vol: 0.25 }, ha("r05", 0.7)] },
  { id: "mineV", scene: "fight", line: "v04", lead: 0.5, tail: 0.1, shot: cam(960, 575, 1100, 820), sfx: [{ name: "bell", at: 0, vol: 0.8 }] },
  { id: "mineD", scene: "fight", line: "d06", lead: 0.15, tail: 0.3, shot: { ...cam(960, 575, 1100, 820), push: 1.1 } },
  // the ladies
  { id: "arrive", scene: "arrive", dur: 3.4, shot: { ...cam(560, 560, 1300, 1060), push: 1.14 }, sfx: [{ name: "slam", at: 0, vol: 1 }, { name: "slowmo", at: 0.1, vol: 0.5 }, ...[0.6, 1.2, 1.8].map((at) => ({ name: "step", at, vol: 0.8 }))] },
  { id: "thanWhat", scene: "face", line: "b01", lead: 0.3, tail: 0.6, shot: { ...one(WOMEN.b), push: 1.06 } },
  { id: "isB", scene: "face", line: "v05", lead: 0.3, tail: 0.15, shot: one(MEN.v) },
  { id: "isT", scene: "face", line: "d07", lead: 0.2, tail: 0.15, shot: one(MEN.d) },
  { id: "isW", scene: "face", line: "r06", lead: 0.3, tail: 0.6, shot: { ...us, push: 1.08 }, sfx: [ha("r06", 0.3, false)] },
  { id: "knowEach", scene: "face", line: "d08", lead: 0.2, tail: 0.3, shot: pair },
  { id: "groupChat", scene: "face", line: "t01", lead: 0.3, tail: 0.2, shot: one(WOMEN.t) },
  { id: "neverAgain", scene: "face", line: "b06", lead: 0.2, tail: 0.6, shot: { ...one(WOMEN.b), push: 1.06 }, sfx: [ha("b06", 0.2)] },
  { id: "gossip", scene: "face", line: "w01", lead: 0.4, tail: 0.7, shot: one(WOMEN.w), sfx: [ha("w01", 0.4, false)] },
  { id: "brought", scene: "face", line: "b02", lead: 0.4, tail: 0.3, shot: ladies },
  { id: "whatContest", scene: "face", line: "v10", lead: 0.2, tail: 0.3, shot: one(MEN.v) },
  { id: "smallest", scene: "face", line: "b07", lead: 0.4, tail: 0.4, shot: { ...one(WOMEN.b), push: 1.1 } },
  { id: "gulp", scene: "gulp", dur: 2.4, shot: { ...pair, push: 1.12 }, sfx: [{ name: "crickets", at: 0.2, vol: 0.6 }, { name: "laugh_small", at: 1.2, vol: 0.36 }] },
  { id: "smallWhat", scene: "gulp", line: "d09", lead: 0.2, tail: 0.6, shot: one(MEN.d) },
  { id: "tip", scene: "face", line: "t02", lead: 0.4, tail: 0.3, shot: { ...one(WOMEN.t), push: 1.08 } },
  { id: "thankGod", scene: "gulp", line: "v06", lead: 0.3, tail: 0.9, shot: pair, sfx: [ha("v06", 0.3)] },
  // round two
  { id: "twoDollars", scene: "judge", line: "b03", lead: 0.7, tail: 0.5, shot: one(WOMEN.b), sfx: [{ name: "bell", at: 0, vol: 0.9 }, ha("b03", 0.7, false)] },
  { id: "momsHouse", scene: "judge", line: "t03", lead: 0.4, tail: 0.9, shot: { ...one(WOMEN.t), push: 1.08 }, sfx: [ha("t03", 0.4)] },
  { id: "owned", scene: "judge", line: "w02", lead: 0.4, tail: 0.2, shot: one(WOMEN.w) },
  { id: "iDid", scene: "judge", line: "r08", lead: 0.1, tail: 0.3, shot: one(MEN.r) },
  { id: "burned", scene: "judge", line: "w03", lead: 0.3, tail: 0.3, shot: { ...one(WOMEN.w), push: 1.08 } },
  { id: "barely", scene: "judge", line: "r09", lead: 0.2, tail: 0.9, shot: { ...one(MEN.r), push: 1.1 }, sfx: [ha("r09", 0.2)] },
  { id: "stillMarried", scene: "judge", line: "w04", lead: 0.3, tail: 1.0, shot: { ...us, push: 1.08 }, sfx: [{ name: "applause", at: after("w04", 0.3, 0.1), vol: 0.4 }] },
  { id: "tie", scene: "award", line: "g02", lead: 0.7, tail: 1.6, shot: { ...cam(1620, 605, 1000, 800, 1620, 570), push: 1.04 }, sfx: [{ name: "bell", at: 0, vol: 0.9 }, { name: "slam", at: after("g02", 0.7, 0.1), vol: 0.7 }, { name: "applause", at: after("g02", 0.7, 0.2), vol: 0.5 }] },
  { id: "bestThing", scene: "take", line: "b04", lead: 0.5, tail: 0.3, shot: cam(1390, 570, 1000, 720) },
  { id: "relation", scene: "take", line: "v07", lead: 0.4, tail: 0.3, shot: one(1570) },
  { id: "theTorta", scene: "take", line: "b05", lead: 0.7, tail: 1.1, shot: { ...cam(1390, 570, 1000, 720), push: 1.08 }, sfx: [{ name: "whoosh", at: 0.3, vol: 0.6 }, ha("b05", 0.7)] },
  { id: "missHer", scene: "alone", line: "v08", lead: 1.0, tail: 0.3, shot: belt(MEN.v), sfx: [{ name: "slam", at: 0.1, vol: 0.5 }] },
  { id: "missSand", scene: "alone", line: "d10", lead: 0.4, tail: 0.9, shot: belt(MEN.d), sfx: [ha("d10", 0.4)] },
  { id: "goHome", scene: "alone", line: "r10", lead: 0.4, tail: 0.9, shot: { ...us, push: 1.08 }, sfx: [ha("r10", 0.4)] },
  { id: "endCard", scene: "endCard", dur: 6, shot: flat, sfx: [{ name: "slam", at: 2.4, vol: 0.7 }, { name: "applause", at: 4.2, vol: 0.5 }] },
  { id: "notGus", scene: "window", line: "v11", lead: 0.8, tail: 0.3, shot: { ...cam(1575, 625, 900, 640, 1575, 575), push: 1.03 } },
  { id: "forty", scene: "street", line: "g03", lead: 1.0, tail: 1.8, shot: { ...cam(960, 570, 1560, 1240), push: 1.08 }, sfx: [{ name: "coo", at: 0.2, vol: 0.6 }, ha("g03", 1.0)] },
  { id: "black", scene: "black", dur: 1.2, shot: cam(0, 0, 100, 100) },
];
export const music: Music[] = [
  { name: "bed", from: "realVoice", to: "hotWife", vol: 0.13, loop: true }, { name: "theme", from: "title", to: "title", vol: 0.75 }, { name: "chase", from: "contest", to: "mineD", vol: 0.13, loop: true },
  { name: "night", from: "arrive", to: "isT", vol: 0.2, loop: true }, { name: "bed", from: "knowEach", to: "smallest", vol: 0.13, loop: true }, { name: "chase", from: "twoDollars", to: "tie", vol: 0.13, loop: true },
  { name: "bed", from: "bestThing", to: "theTorta", vol: 0.13, loop: true }, { name: "theme", from: "endCard", to: "endCard", vol: 0.7 }, { name: "bed", from: "notGus", to: "forty", vol: 0.15, loop: true },
];
export const wipes = ["bigTorta", "title", "contest", "hugged", "pickedUp", "oneArm", "laughed", "notBad", "pomona", "mineV", "twoDollars", "missHer", "endCard", "notGus"];
export const placed = place(beats, lines, voices);
export const totalFrames = placed.reduce((n, b) => n + b.frames, 0);
/** Stand-alone moments for posting: [name, first beat, last beat] */
export const clips = [["my-real-voice", "heyVatos", "wholeTime"], ["you-dated-a-sandwich", "bigTorta", "hotWife"], ["with-one-arm", "roundOne", "pomona"], ["never-again", "mineV", "thankGod"], ["the-smallest", "twoDollars", "missSand"]] as const;
export const cues = cueList(placed, voices, music);
