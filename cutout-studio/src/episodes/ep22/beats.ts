import { cueList, Music } from "../../engine/cues";
import { Beat, Line, place, Shot, Voices } from "../../engine/timeline";
import script from "./script.json";
import voicesJson from "./voices.json";

export const voices = voicesJson as Voices;
const lines: Line[] = script.lines;
export const len = (id: string) => voices[id].end - voices[id].start;
const cam = (x: number, y: number, w: number, tw: number, tx = x, ty = y) => ({ wide: { x, y, w }, tall: { x: tx, y: ty, w: tw } });
const one = (x: number, push = 1.05): Shot => ({ ...cam(x, 575, 800, 460), push }), flat = cam(0, 0, 1920, 1080);
type S = NonNullable<Beat["sfx"]>[number];
const fx = (name: string, at = 0, vol = 0.5): S => ({ name, at, vol });
const L = (line: string, scene: string, shot: Shot, lead = 0.15, tail = 0.3, laugh = 0, sfx: S[] = []): Beat => ({ id: line, scene, line, lead, tail, shot, sfx: laugh ? [...sfx, fx(laugh > 1 ? "laugh_big" : "laugh_small", lead + len(line) + 0.05, laugh > 1 ? 0.4 : 0.34)] : sfx });
const Q = (id: string, scene: string, dur: number, shot: Shot, sfx: S[] = []): Beat => ({ id, scene, dur, shot, sfx });
export const AT = { a: 330, r: 610, t: 900, grill: 1190, g: 1480, v: 1750, d: 2020 };

export const beats: Beat[] = [
  Q("open", "yard", 1.6, { ...cam(960, 460, 2300, 1300, 960, 520), push: 1.12 }, []), L("r01", "yard", one(AT.r), 0.1, 0.3), L("t01", "yard", cam(1000, 560, 1000, 640, 1010), 0.3, 0.3), L("r02", "yard", cam(900, 570, 1050, 700, 880), 0.4, 0.7, 2, [fx("crickets", 0, 0.25)]),
  Q("title", "title", 5.4, flat, [fx("slam", 4.6, 0.6)]),
  L("t02", "patio", { ...cam(-430, 560, 1350, 860, -390, 580), push: 1.05 }, 0.5, 0.2), L("a01", "patio", one(110), 0.2, 0.2), L("t03", "patio", one(-160), 0.5, 0.8, 2),
  L("v01", "yard", one(AT.v), 0.3, 0.2), L("t04", "yard", one(AT.t), 0.2, 0.3), Q("ramon", "bath", 2.6, { ...cam(960, 600, 1500, 900, 900, 600), push: 1.1 }, [fx("whir", 0, 0.3), fx("snore", 0.2, 0.9), fx("laugh_big", 1.1, 0.4)]),
  L("d01", "yard", { ...one(AT.d), push: 1.08 }, 0.3, 0.1), Q("stop", "stare", 2.7, { ...cam(960, 560, 1750, 1050), push: 1.12 }, [fx("powerdown", 0, 0.8), fx("crickets", 0.8, 0.5), fx("baby", 1.1, 0.5)]), L("b01", "stare", { ...cam(960, 600, 700, 430, 960, 620), snap: { at: 0.05, to: 1.15 } }, 0.2, 0.6, 2, [fx("slam", 0.05, 0.5)]),
  L("g01", "yard", one(AT.g), 0.4, 0.2), L("t05", "yard", one(AT.t), 0.1, 0.3), Q("bite", "yard", 2.1, { ...cam(AT.g, 560, 800, 470), push: 1.15 }, [fx("chomp", 0.2, 0.9), fx("siren", 0.9, 0.3), fx("whoosh", 1.3, 0.8)]), L("g02", "yard", { ...cam(AT.g, 540, 850, 500), shake: { at: 0, for: 2.2, amount: 12 } }, 0.1, 0.7, 2),
  L("v02", "yard", one(AT.v), 0.3, 0.7, 0, [fx("crickets", 0.3, 0.2)]), L("t06", "yard", one(AT.t), 0.2, 0.7, 2),
  Q("reach", "tongs", 1.5, { ...cam(830, 570, 950, 640, 810), push: 1.12 }, [fx("slowmo", 0, 0.5), fx("slam", 1.0, 0.7)]), L("t07", "tongs", { ...one(AT.t), push: 1.15 }, 0.1, 0.3), L("i01", "tongs", one(330), 0.3, 0.9, 2),
  L("p01", "night", cam(1000, 560, 1200, 700, 1120), 0.9, 0.2, 0, [fx("siren", 0, 0.5)]), L("t08", "night", cam(1000, 560, 1050, 660, 940), 0.3, 0.3), Q("dance", "dance", 3.0, cam(960, 560, 1400, 820), [fx("applause", 0, 0.5), fx("laugh_big", 0.5, 0.4)]),
  L("r03", "late", one(AT.r), 0.4, 0.2), Q("lid", "late", 2.7, { ...cam(AT.grill, 620, 900, 560, AT.grill, 600), push: 1.25 }, [fx("whir", 0.2, 0.5), fx("slam", 0.9, 0.5), fx("crickets", 1.1, 0.5), fx("laugh_small", 1.4, 0.35)]), L("r04", "late", { ...one(AT.r), snap: { at: 0.05, to: 1.2 } }, 0.1, 0.2),
  L("t09", "late", one(AT.t), 0.3, 0.2), L("a02", "late", one(AT.a), 0.1, 0.1), L("t10", "late", one(AT.t, 1.1), 0.5, 0.7, 2), L("c01", "late", { ...cam(1560, 640, 1000, 540, 1560, 600), push: 1.06 }, 0.9, 0.9, 2, [fx("ding", 0.1, 0.4)]),
  L("r05", "late", one(AT.r), 0.2, 0.2), L("t11", "late", cam(760, 570, 900, 640, 760), 0.3, 0.3, 0, [fx("squelch", 0.2, 0.5)]), L("r06", "late", one(AT.r, 1.1), 0.2, 0.3, 1), L("d02", "late", one(AT.d), 0.2, 0.6, 2),
  Q("drive", "car", 2.2, cam(960, 640, 1700, 1020, 960, 540), [fx("vibrate", 1.0, 0.7)]), L("a03", "car", { ...cam(1300, 660, 850, 560), push: 1.06 }, 0.5, 0.4), Q("bugs", "bugs", 2.4, { ...cam(1290, 760, 620, 430, 1290, 740), push: 1.1 }, [fx("pop", 0.2, 0.8), fx("step", 0.6, 0.5), fx("step", 0.9, 0.5), fx("step", 1.2, 0.5), fx("laugh_big", 1.0, 0.4)]), L("r07", "bugs", { ...cam(620, 640, 780, 470), push: 1.12 }, 0.3, 1.0, 2),
  Q("endCard", "endCard", 5, flat, [fx("slam", 1.4, 0.7), fx("applause", 3, 0.45)]), Q("black", "black", 1, cam(0, 0, 100, 100)),
];
const bed = (name: string, from: string, to: string, vol = 0.12): Music => ({ name, from, to, vol, loop: true });
export const music: Music[] = [bed("cumbia", "open", "t01", 0.16), { name: "theme", from: "title", to: "title", vol: 0.75 }, bed("cumbia", "t02", "t04", 0.13), bed("cumbia", "d01", "d01", 0.15), bed("cumbia", "g01", "t05", 0.13), bed("cumbia", "t06", "t06", 0.13), bed("night", "reach", "reach", 0.25), bed("cumbia", "p01", "t08", 0.18), bed("cumbia", "dance", "dance", 0.5), bed("night", "r03", "r03", 0.2), bed("bed", "t09", "c01"), bed("bed", "r05", "d02"), bed("night", "drive", "a03", 0.2), { name: "theme", from: "endCard", to: "endCard", vol: 0.7 }];
export const wipes = ["title", "t02", "v01", "d01", "g01", "p01", "r03", "drive", "endCard"];
export const placed = place(beats, lines, voices);
export const totalFrames = placed.reduce((n, b) => n + b.frames, 0);
/** Stand-alone moments for posting: [name, first beat, last beat] */
export const clips = [["who-invited-this-guy", "d01", "g02"], ["dont-touch-the-tongs", "v02", "i01"], ["wheres-the-meat", "r03", "c01"]] as const;
export const cues = cueList(placed, voices, music);
