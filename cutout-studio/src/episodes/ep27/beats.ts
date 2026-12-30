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
const L = (line: string, scene: string, shot: Shot, lead = 0.2, tail = 0.35, laugh = 0, sfx: S[] = []): Beat => ({ id: line, scene, line, lead, tail, shot, sfx: laugh ? [...sfx, fx(laugh > 1 ? "laugh_big" : "laugh_small", lead + len(line) + 0.05, laugh > 1 ? 0.4 : 0.34)] : sfx });
const Q = (id: string, scene: string, dur: number, shot: Shot, sfx: S[] = []): Beat => ({ id, scene, dur, shot, sfx });
/** bird, Gerardo in the chair, Bcuz, Dez, Vince */
export const AT = { b: 330, c: 760, r: 1080, d: 1390, v: 1690 };
const bird: Shot = { ...cam(AT.b, 545, 700, 400, AT.b, 560), push: 1.08 }, flap = fx("flap", 0, 0.4), snap = (x: number): Shot => ({ ...one(x), snap: { at: 0.05, to: 1.15 } });
const pic: Shot = { ...cam(0, 0, 1900, 1000), push: 1.06 }, two: Shot = cam(920, 590, 1040, 640), room: Shot = cam(960, 560, 1700, 1000, 920);
const down: Shot = { ...cam(920, 650, 1100, 700, 920, 650), push: 1.06 };

export const beats: Beat[] = [
  Q("walk", "shop", 2.6, { ...cam(900, 570, 1700, 940, 620), push: 1.05 }, [fx("slam", 0.05, 0.7), fx("bell", 0.1, 0.6), fx("whoosh", 1.9, 0.4)]), L("c01", "shop", one(AT.c, 1.08), 0.2, 0.2), L("r01", "shop", one(AT.r), 0.1, 0.2), L("c02", "shop", snap(AT.c), 0.1, 0.2), L("r02", "shop", one(AT.r), 0.1, 0.2), L("c03", "shop", one(AT.c, 1.1), 0.2, 0.3), L("b01", "shop", bird, 0.1, 0.7, 2, [flap]),
  Q("title", "title", 5.4, flat, [fx("slam", 4.6, 0.6)]),
  L("c04", "speech", { ...one(AT.c, 1.08) }, 0.6, 0.2, 0, [fx("powerdown", 0, 0.5)]), L("r03", "speech", one(AT.r), 0.1, 0.2), L("c05", "speech", one(AT.c, 1.12), 0.2, 0.2), L("r04", "speech", one(AT.r), 0.1, 0.2), L("c06", "speech", one(AT.c, 1.18), 0.2, 0.3), L("r05", "speech", one(AT.r, 1.08), 0.3, 0.7, 2),
  Q("back10", "garage", 2.2, { ...cam(900, 480, 1500, 860, 860, 520), push: 1.06 }, [fx("slowmo", 0, 0.6)]), L("c07", "garage", one(AT.c), 0.1, 0.2), L("r06", "garage", one(AT.r), 0.1, 0.2), L("c08", "garage", one(AT.c), 0.1, 0.2), Q("dog", "garage", 3.0, { ...cam(920, 780, 900, 560, 920, 740), push: 1.06 }, [fx("vibrate", 0.1, 0.4), fx("vibrate", 1.2, 0.4), fx("laugh_big", 1.0, 0.4)]), L("c09", "garage", one(AT.c, 1.1), 0.5, 0.5, 1), Q("zap", "garage", 2.4, { ...cam(900, 560, 1000, 580), shake: { at: 0.3, for: 1.6, amount: 9 } }, [fx("zap", 0.2, 0.6), fx("buzz_cut", 0.4, 0.8), fx("squelch", 1.6, 0.8), fx("plop", 2.0, 0.8)]), L("r07", "garage", one(AT.r), 0.1, 0.2), L("c10", "garage", one(AT.c), 0.2, 0.2), L("r08", "garage", one(AT.r, 1.1), 0.2, 0.7, 2),
  L("c11", "photo", pic, 0.5, 0.5, 1, [fx("slam", 0.15, 0.7)]), L("c12", "photo", pic, 0.4, 0.5, 1, [fx("slam", 0.15, 0.7)]), L("c13", "photo", pic, 0.4, 0.5, 1, [fx("slam", 0.15, 0.7)]), L("d01", "menu", one(AT.d), 0.1, 0.2), L("c14", "menu", one(AT.c, 1.08), 0.3, 0.6, 2), L("v01", "menu", one(AT.v), 0.1, 0.2), L("c15", "menu", one(AT.c), 0.2, 0.3, 1), L("b02", "menu", bird, 0.1, 0.7, 2, [flap]), L("c16", "menu", snap(AT.c), 0.1, 0.4),
  L("r09", "menu", { ...cam(960, 575, 1000, 580, 960), push: 1.05 }, 0.3, 0.3), L("c17", "menu", one(AT.c), 0.1, 0.3), L("r10", "menu", one(AT.r, 1.1), 0.8, 0.8, 2, [fx("tick", 0.3, 0.5)]), L("c18", "mirror", { ...cam(960, 520, 1150, 700, 960), push: 1.05 }, 0.9, 0.2, 0, [fx("ding", 0.3, 0.7)]), L("r11", "mirror", { ...cam(1010, 540, 1150, 720, 1060) }, 0.2, 0.3), L("b03", "shine", { ...cam(960, 540, 1000, 620), push: 1.12 }, 0.2, 0.7, 2, [fx("ding", 0, 0.6)]),
  L("c19", "menu", one(AT.c), 0.2, 0.2), Q("nest", "menu", 2.0, { ...cam(840, 700, 900, 560, 860, 680) }, [fx("plop", 0.7, 0.9), fx("coo", 1.1, 0.7)]), L("b04", "menu", bird, 0.2, 0.6, 2, [flap]), L("c20", "menu", one(AT.c, 1.08), 0.2, 0.3), L("r12", "menu", one(AT.r), 0.2, 0.3), Q("look", "menu", 3.0, down, [fx("crickets", 0.1, 0.6), fx("tick", 0.6, 0.6), fx("tick", 1.3, 0.6), fx("laugh_big", 1.8, 0.4)]), L("r13", "menu", { ...cam(960, 560, 1200, 700, 1000), shake: { at: 0.1, for: 0.9, amount: 10 } }, 0.1, 0.3, 0, [fx("slam", 0, 0.5)]),
  Q("roll", "receipt", 2.4, { ...cam(900, 620, 1750, 980, 900, 660) }, [fx("paper", 0.2, 0.9), fx("whoosh", 0.5, 0.6), fx("bell", 1.7, 0.5)]), L("g01", "receipt", one(AT.d + 40), 0.1, 0.3), L("c21", "receipt", snap(AT.c), 0.1, 0.2), L("g02", "receipt", one(AT.d + 40), 0.5, 0.2, 0, [fx("paper", 0.1, 0.6)]), L("c22", "receipt", snap(AT.c), 0.1, 0.3), L("g03", "receipt", one(AT.d + 40, 1.1), 0.4, 0.7, 2),
  L("r14", "cut", one(AT.r, 1.12), 0.8, 0.3, 0, [fx("slowmo", 0, 0.4)]), L("c23", "cut", one(AT.c), 0.1, 0.3), L("r15", "cut", { ...cam(1040, 560, 900, 520, 1060), push: 1.12 }, 0.4, 0.4, 0, [fx("zap", 0.3, 0.6)]), Q("spark", "cut", 1.3, two, [fx("zap", 0, 0.8), fx("buzz", 0.1, 0.7), fx("powerdown", 0.6, 0.8)]), L("c24", "dark", { ...cam(900, 600, 1100, 640, 900), shake: { at: 0.4, for: 3, amount: 8 } }, 0.3, 0.1, 0, [fx("buzz", 0.1, 0.6)]), Q("noise", "dark", 1.8, { ...cam(900, 600, 1100, 640, 900), shake: { at: 0, for: 1.6, amount: 14 } }, [fx("buzz_cut", 0, 0.9), fx("crash", 0.5, 0.5), fx("sproing", 1.0, 0.6), fx("pop", 1.4, 0.8)]),
  Q("lights", "after", 3.0, { ...one(AT.c, 1.15) }, [fx("tick", 0.05, 0.9), fx("crickets", 0.3, 0.6), fx("laugh_big", 1.2, 0.42)]), L("c25", "after", one(AT.c, 1.08), 0.3, 0.5, 2), L("r16", "after", one(AT.r), 0.1, 0.2), L("c26", "after", one(AT.c), 0.1, 0.3), Q("hug", "after", 2.2, { ...cam(920, 580, 900, 560), push: 1.06 }, [fx("squelch", 0.5, 0.3), fx("coo", 1.0, 0.5)]),
  Q("door", "crew", 1.8, cam(560, 570, 1300, 860, 500), [fx("slam", 0.05, 0.7), fx("bell", 0.1, 0.6)]), L("c27", "crew", { ...cam(720, 570, 1350, 860, 720), push: 1.04 }, 0.1, 0.3), L("r17", "crew", snap(AT.r + 60), 0.1, 0.2), L("c28", "crew", one(AT.c + 60, 1.1), 0.3, 0.5, 2), L("w01", "seat", one(AT.c, 1.1), 0.8, 0.5, 1, [fx("whoosh", 0.1, 0.4), fx("sproing", 0.4, 0.5)]), L("b05", "seat", bird, 0.1, 0.4, 0, [flap]), Q("freeze", "seat", 2.4, { ...one(AT.r, 1.25) }, [fx("zap", 0, 0.4), fx("laugh_big", 0.2, 0.45)]),
  Q("endCard", "endCard", 5, flat, [fx("slam", 1.4, 0.7), fx("applause", 3, 0.45)]), Q("black", "black", 1, cam(0, 0, 100, 100)),
];
const bed = (from: string, to: string, name = "bed", vol = 0.11): Music => ({ name, from, to, vol, loop: true });
export const music: Music[] = [bed("walk", "c03"), { name: "theme", from: "title", to: "title", vol: 0.75 }, bed("c04", "c06", "night", 0.24), bed("back10", "c08", "cumbia", 0.2), bed("r09", "c17"), bed("roll", "g02"), bed("r14", "r15", "night", 0.2), bed("c25", "hug"), bed("door", "c28", "cumbia", 0.18), { name: "theme", from: "freeze", to: "endCard", vol: 0.7 }];
export const wipes = ["title", "c04", "c11", "roll", "r14", "door", "endCard"];
export const placed = place(beats, lines, voices);
export const totalFrames = placed.reduce((n, b) => n + b.frames, 0);
/** Stand-alone moments for posting: [name, first beat, last beat] */
export const clips = [["god-already-did-that", "r09", "b03"], ["was-that-my-ear", "c07", "r08"], ["downstairs", "c20", "r13"]] as const;
export const cues = cueList(placed, voices, music);
