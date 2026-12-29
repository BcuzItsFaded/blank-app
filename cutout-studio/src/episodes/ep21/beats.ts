import { cueList, Music } from "../../engine/cues";
import { Beat, Line, place, Shot, Voices } from "../../engine/timeline";
import script from "./script.json";
import voicesJson from "./voices.json";

export const voices = voicesJson as Voices;
const lines: Line[] = script.lines;
export const len = (id: string) => voices[id].end - voices[id].start;
const cam = (x: number, y: number, w: number, tw: number, tx = x, ty = y) => ({ wide: { x, y, w }, tall: { x: tx, y: ty, w: tw } });
const one = (x: number, push = 1.05): Shot => ({ ...cam(x, 575, 800, 450), push }), star = (x: number, push = 1.05): Shot => ({ ...cam(x, 545, 940, 560), push }), flat = cam(0, 0, 1920, 1080);
type S = NonNullable<Beat["sfx"]>[number];
const fx = (name: string, at = 0, vol = 0.5): S => ({ name, at, vol });
const L = (line: string, scene: string, shot: Shot, lead = 0.15, tail = 0.3, laugh = 0, sfx: S[] = []): Beat => ({ id: line, scene, line, lead, tail, shot, sfx: laugh ? [...sfx, fx(laugh > 1 ? "laugh_big" : "laugh_small", lead + len(line) + 0.05, laugh > 1 ? 0.4 : 0.34)] : sfx });
const Q = (id: string, scene: string, dur: number, shot: Shot, sfx: S[] = []): Beat => ({ id, scene, dur, shot, sfx });
export const AT = { t: 480, d: 830, r: 1140, v: 1450, g: 1740 };
/** Out front. */
export const ST = { t: 960, n: 1290, r: 520, d: 210 };

export const beats: Beat[] = [
  Q("enter", "shop", 2.6, { ...cam(300, 560, 1050, 640, 240), shake: { at: 0.55, for: 0.35, amount: 16 } }, [fx("bell", 0, 0.5), fx("slam", 0.55, 0.9), fx("hic", 1.7, 0.9), fx("laugh_small", 1.9, 0.35)]),
  L("d01", "shop", one(AT.d), 0.1, 0.2), Q("feet", "shop", 1.1, { ...cam(AT.t, 880, 520, 320, AT.t, 860), push: 1.1 }, [fx("squelch", 0.2, 0.5)]), L("r01", "shop", one(AT.r), 0.1, 0.2), L("t01", "shop", star(AT.t), 0.4, 0.8, 2),
  Q("title", "title", 5.4, flat, [fx("slam", 4.6, 0.6)]),
  L("v01", "shop", one(AT.v), 0.3), L("t02", "shop", star(AT.t), 0.2, 0.5, 2), L("d02", "shop", one(AT.d), 0.2, 0.2),
  L("t03", "sing", { ...star(AT.t, 1.12), shake: { at: 0.3, for: 1, amount: 8 } }, 0.7, 0.2, 0, [fx("applause", 0, 0.2)]), L("t04", "sing", star(AT.t, 1.08), 0.2, 0.5, 1), L("g01", "shop", one(AT.g, 1.1), 0.5, 0.5, 1), L("r02", "shop", one(AT.r), 0.2, 0.6, 2),
  L("r03", "shop", one(AT.r), 0.4), L("t05", "shop", star(AT.t), 0.4, 0.8, 2), L("v02", "shop", one(AT.v), 0.2), L("t06", "shop", star(AT.t), 0.3, 0.3), L("d03", "shop", one(AT.d), 0.5, 0.4), L("t07", "shop", star(AT.t, 1.1), 0.7, 0.9, 2, [fx("crickets", 0, 0.3)]),
  L("t08", "shop", cam(650, 560, 950, 640, 655), 0.6, 0.3, 0, [fx("squelch", 0.4, 0.7)]), L("d04", "shop", one(AT.d, 1.12), 0.4, 0.7, 2),
  L("n01", "street", cam(1100, 560, 1300, 900, 1090), 0.8, 0.2, 0, [fx("applause", 0, 0.5)]), L("t09", "street", { ...cam(ST.t, 560, 950, 580), push: 1.05 }, 0.3, 0.4), Q("snore", "street", 2.5, { ...cam(ST.t, 545, 850, 520), push: 1.1 }, [fx("snore", 0.1, 0.9)]), Q("cheer", "street", 1.7, cam(960, 540, 1800, 1150), [fx("applause", 0, 0.8), fx("laugh_big", 0.2, 0.4)]), L("f01", "street", cam(1640, 590, 800, 480), 0.1, 0.4, 1),
  Q("chair", "nap", 2.5, { ...cam(960, 560, 1300, 800), push: 1.08 }, [fx("snore", 0, 0.9)]), L("r04", "nap", cam(1010, 560, 1000, 680, 1080), 0.2, 0.3, 0, [fx("snore", 0, 0.25)]),
  Q("pull1", "nap", 1.7, { ...cam(1120, 530, 1000, 720, 1140, 580), push: 1.05 }, [fx("pop", 0.4, 0.9), fx("laugh_small", 0.7, 0.4)]), Q("pull2", "nap", 1.1, cam(1120, 530, 1000, 720, 1140, 580), [fx("pop", 0.4, 0.9)]), Q("pull3", "nap", 1.9, cam(1120, 530, 960, 700, 1140, 580), [fx("paper", 0.3, 1), fx("sproing", 0.35, 0.6), fx("laugh_big", 0.7, 0.4)]),
  L("r05", "nap", { ...one(1230), snap: { at: 0.05, to: 1.2 } }, 0.2, 0.2, 0, [fx("slam", 0.1, 0.6)]), L("r06", "nap", one(1230), 0.1, 0.2), L("t10", "nap", star(960), 0.4, 0.7, 2), L("r07", "nap", one(1230), 0.2, 0.2), L("t11", "nap", { ...star(960), push: 1.14 }, 0.3, 0.8, 2, [fx("hic", 0, 0.6)]),
  L("x01", "real", { ...cam(1400, 540, 950, 580), push: 1.1 }, 0.5, 0.2, 0, [fx("slam", 0, 0.7)]), L("d05", "real", one(620), 0.3, 0.4, 2), L("x02", "real", cam(1400, 540, 950, 580), 0.3, 0.3), L("f02", "real", { ...cam(1740, 590, 780, 470), snap: { at: 0.1, to: 1.15 } }, 0.2, 0.2),
  Q("chase", "chase", 1.3, { ...cam(960, 560, 1500, 950), shake: { at: 0, for: 1.3, amount: 10 } }, [fx("whoosh", 0, 0.8), fx("applause", 0, 0.5)]), L("x03", "chase", { ...cam(960, 560, 1500, 950), shake: { at: 0, for: 2, amount: 10 } }, 0, 0.7, 2, [fx("crash", 1.5, 0.7)]),
  L("t12", "bye", cam(330, 560, 1000, 600, 260), 0.5, 0.5), L("c01", "card", flat, 0.3, 0.4, 0, [fx("tick", 0, 0.8)]), L("t13", "bye", cam(330, 560, 1000, 600, 260), 0.5, 0.6, 2), L("v03", "bye", one(1230), 0.2, 0.2), L("r08", "bye", one(900), 0.2, 0.7, 2),
  L("t14", "bye", cam(330, 560, 1000, 600, 260), 0.3, 0.2), Q("sits", "bye", 2.4, cam(700, 560, 1350, 850, 720), [fx("step", 0.1, 0.6), fx("squelch", 0.9, 0.7), fx("pop", 1.4, 0.9), fx("hic", 1.8, 0.7)]), L("r09", "bye", { ...one(900), push: 1.15 }, 0.2, 0.9, 2),
  Q("endCard", "endCard", 5, flat, [fx("slam", 1.4, 0.7), fx("applause", 3, 0.45)]), Q("black", "black", 1, cam(0, 0, 100, 100)),
];
const bed = (name: string, from: string, to: string, vol = 0.12): Music => ({ name, from, to, vol, loop: true });
export const music: Music[] = [bed("bed", "enter", "t01"), { name: "theme", from: "title", to: "title", vol: 0.75 }, bed("bed", "v01", "d02"), bed("bed", "r03", "d03"), bed("bed", "t08", "d04"), bed("chase", "n01", "t09", 0.12), bed("night", "chair", "r04", 0.14), bed("bed", "r06", "t11"), bed("night", "x01", "x02", 0.16), bed("chase", "chase", "x03", 0.24), bed("night", "t12", "r09", 0.16), { name: "theme", from: "endCard", to: "endCard", vol: 0.7 }];
export const wipes = ["title", "n01", "chair", "x01", "t12", "endCard"];
export const placed = place(beats, lines, voices);
export const totalFrames = placed.reduce((n, b) => n + b.frames, 0);
/** Stand-alone moments for posting: [name, first beat, last beat] */
export const clips = [["minty-rash", "v02", "d04"], ["i-know-that-snore", "chair", "t11"], ["ya-me-voy", "t12", "r09"]] as const;
export const cues = cueList(placed, voices, music);
