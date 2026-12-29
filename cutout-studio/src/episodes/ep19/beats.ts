import { cueList, Music } from "../../engine/cues";
import { Beat, Line, place, Shot, Voices } from "../../engine/timeline";
import script from "./script.json";
import voicesJson from "./voices.json";

export const voices = voicesJson as Voices;
const lines: Line[] = script.lines;
export const len = (id: string) => voices[id].end - voices[id].start;
const cam = (x: number, y: number, w: number, tw: number, tx = x, ty = y) => ({ wide: { x, y, w }, tall: { x: tx, y: ty, w: tw } });
/** A paper person, a painted person (they're taller), and one of each. */
const one = (x: number, push = 1.05): Shot => ({ ...cam(x, 575, 800, 450), push }), ink = (x: number, push = 1.05): Shot => ({ ...cam(x, 455, 900, 480, x, 520), push }), duo = (x: number, push = 1.05): Shot => ({ ...cam(x, 520, 1120, 620), push }), flat = cam(0, 0, 1920, 1080);
type S = NonNullable<Beat["sfx"]>[number];
const fx = (name: string, at = 0, vol = 0.5): S => ({ name, at, vol });
const L = (line: string, scene: string, shot: Shot, lead = 0.15, tail = 0.25, laugh = 0, sfx: S[] = []): Beat => ({ id: line, scene, line, lead, tail, shot, sfx: laugh ? [...sfx, fx(laugh > 1 ? "laugh_big" : "laugh_small", lead + len(line) + 0.05, laugh > 1 ? 0.4 : 0.34)] : sfx });
const Q = (id: string, scene: string, dur: number, shot: Shot, sfx: S[] = []): Beat => ({ id, scene, dur, shot, sfx });

export const AT = { r: 430, d: 760, m: 1120, v: 1480, g: 1760 };
/** In the painted shop: us on the left, them on the right. */
export const MX = { g: 60, d: 290, v: 520, r: 770, p: 1090, q: 1370, e: 1640, b: 1930 };
export const PAIR = { l: 820, r: 1100 };

export const beats: Beat[] = [
  L("r01", "shop", { ...cam(700, 575, 1250, 760, 620), push: 1.08 }, 0.2, 0.2, 0, [fx("buzz", 0, 0.3)]), L("d01", "shop", cam(930, 575, 950, 640), 0.1, 0.1, 0, [fx("zap", 0.2, 0.4), fx("zap", 0.8, 0.4)]),
  Q("boom", "shop", 1.3, { ...cam(1040, 500, 1300, 860), push: 0.9 }, [fx("crash", 0, 0.8), fx("whoosh", 0.3, 0.8)]),
  L("v01", "shop", one(AT.v), 0.1, 0.1), L("g01", "shop", one(AT.g), 0.2, 0.5, 2),
  L("r02", "hat", cam(930, 560, 950, 620), 1.3, 0.4, 1, [fx("sproing", 0.2, 0.4)]),
  Q("title", "title", 5.6, flat, [fx("slam", 4.6, 0.6)]),
  L("v02", "jump", one(AT.v), 0.2, 0.1), L("d02", "jump", cam(1050, 540, 1050, 700), 0.4, 0.4, 2),
  Q("fall1", "tunnel", 1.5, flat, [fx("slowmo", 0, 0.6), fx("whoosh", 0.2, 0.7)]),
  L("h01", "old", { ...cam(980, 520, 1400, 760, 1010), push: 1.08 }, 0.5, 0.2), L("r03", "old", one(720), 0.1, 0.1), L("v03", "old", one(450), 0.1, 0.1), L("h02", "old", { ...cam(1090, 520, 820, 480), push: 1.1 }, 0.1, 0.3, 2), L("r04", "old", one(720), 0.2, 0.2),
  Q("fall2", "tunnel", 0.9, flat, [fx("whoosh", 0, 0.7)]),
  L("x01", "arcade", { ...cam(960, 520, 1350, 800, 1010), push: 1.08 }, 0.4, 0.2, 0, [fx("ding", 0.1), fx("ding", 0.25)]), L("d03", "arcade", one(720), 0.1, 0.1), L("x02", "arcade", cam(970, 540, 1100, 720), 0.3, 0.7, 2),
  Q("fall3", "tunnel", 1.1, flat, [fx("whoosh", 0, 0.7), fx("slam", 0.95, 0.6)]),
  Q("wow", "mural", 2.4, { ...cam(960, 420, 1900, 1150, 980, 420), push: 1.12 }, [fx("sleighbells", 0, 0.3)]), L("v04", "mural", one(MX.v), 0.1, 0.3, 1),
  L("p01", "mural", { ...ink(MX.p), snap: { at: 0.7, to: 1.2 } }, 0.9, 0.3, 0, [fx("slam", 0.7, 0.5)]), L("r06", "mural", one(MX.r)), L("p02", "mural", ink(MX.p), 0.3, 0.8, 2), L("p03", "mural", ink(MX.p, 1.1), 0.1, 0.1), L("r07", "mural", one(MX.r), 0.1, 0.1),
  Q("pause", "mural", 1.5, { ...one(MX.r), push: 1.15 }, [fx("crickets", 0, 0.5)]), L("r08", "mural", one(MX.r, 1.02), 0.1, 0.4),
  Q("zoom1", "mural", 0.55, { ...ink(MX.p), snap: { at: 0.1, to: 1.3 } }, [fx("slam", 0, 0.6)]), Q("zoom2", "mural", 0.55, { ...ink(MX.e), snap: { at: 0.1, to: 1.3 } }, [fx("slam", 0, 0.6)]), Q("zoom3", "mural", 0.55, { ...ink(MX.b), snap: { at: 0.1, to: 1.3 } }, [fx("slam", 0, 0.6)]), L("q01", "mural", { ...ink(MX.q), snap: { at: 0.1, to: 1.2 } }, 0.2, 0.7, 2, [fx("slam", 0, 0.6)]),
  L("v05", "pairV", duo(960), 0.4), L("q02", "pairV", ink(PAIR.r, 1.1), 0.3, 0.8, 2), L("g02", "pairG", duo(980), 0.4, 0.1), L("b01", "pairG", ink(1190), 0.1, 0.2, 1), L("g03", "pairG", one(770), 0.2, 0.1), L("b02", "pairG", ink(1190, 1.08), 0.1, 0.5, 2),
  Q("snip", "pairD", 1.5, ink(PAIR.r), [fx("buzz_cut", 0, 0.6), fx("ding", 1.1, 0.6)]), L("d04", "pairD", one(PAIR.l), 0.1), L("p04", "mural", ink(MX.p), 0.1), L("d05", "pairD", one(PAIR.l), 0.2, 0.6, 2),
  L("p05", "mural", ink(MX.p, 1.12), 0.4), L("v06", "mural", one(MX.v), 0.1, 0.1), L("p06", "mural", ink(MX.p, 1.12), 0.2, 0.2, 0, [fx("slam", 0.1, 0.4)]), Q("birds", "birds", 2.2, { ...cam(960, 760, 800, 560, 960, 720), push: 1.08 }, [fx("coo", 0.3, 0.8), fx("laugh_big", 0.9, 0.4)]), L("r09", "mural", one(MX.r), 0.1, 0.3),
  Q("cutoff", "cut", 2.6, cam(960, 480, 1500, 1050), [fx("buzz_cut", 0, 0.6), fx("buzz", 0.8, 0.5), fx("ding", 2.2, 0.6)]), Q("carve", "supper", 1.8, { ...cam(0, 0, 1700, 1000), push: 1.15 }, [fx("applause", 0.1, 0.4), fx("sleighbells", 0, 0.3)]), L("r10", "cut", one(620), 0.2, 0.3), L("g04", "supper", { ...cam(0, 40, 1200, 760), push: 1.06 }, 0.1, 0.1), L("e01", "cut", ink(1250, 1.1), 0.2, 0.8, 2),
  L("k01", "cousin", cam(1010, 480, 1500, 760, 1180), 0.5, 0.2, 0, [fx("slam", 0, 0.7), fx("bell", 0.1, 0.5)]), L("p07", "cousin", ink(MX.p), 0.1), L("k02", "cousin", ink(1420), 0.2, 0.6, 2), L("r11", "cousin", one(MX.r), 0.1, 0.1), L("c01", "cousin", cam(480, 560, 900, 560), 0.4, 0.3, 1, [fx("sproing", 0, 0.5)]), L("c02", "cousin", { ...cam(960, 470, 1750, 1180, 960, 480), push: 1.08 }, 0.9, 0.8, 2, [fx("slam", 0.1, 0.4)]),
  L("p08", "cousin", duo(930), 0.4, 0.2), L("r12", "cousin", duo(930, 1.1), 0.1, 0.6, 1),
  L("p09", "bye", cam(1000, 480, 1250, 720, 960), 0.4, 0.1, 0, [fx("zap", 0, 0.4)]), L("r13", "bye", one(MX.r), 0.3, 0.3), L("q03", "bye", { ...ink(MX.q), push: 1.12 }, 0.6, 0.4, 2),
  Q("fall4", "tunnel", 0.9, flat, [fx("whoosh", 0, 0.7)]),
  L("r14", "home", { ...cam(560, 575, 900, 520), push: 1.15 }, 0.3, 0.3, 1), L("v07", "home", cam(1010, 575, 900, 560), 0.1, 0.1), Q("two", "home", 1.4, { ...cam(1010, 575, 760, 480), push: 1.06 }, [fx("buzz_cut", 0, 0.7), fx("ding", 1, 0.7)]), L("r15", "home", one(AT.r), 0.5, 0.3), L("e02", "home", { ...cam(1100, 470, 1150, 700, 1090, 490), snap: { at: 0.05, to: 1.1 } }, 0.5, 1.0, 2, [fx("slam", 0, 0.5)]),
  L("d06", "left", cam(960, 500, 1250, 740), 0.6, 0.2, 1), L("b03", "left", { ...ink(1470), snap: { at: 0.05, to: 1.15 } }, 0.2, 0.6, 2, [fx("slam", 0, 0.5)]),
  Q("endCard", "endCard", 5.0, flat, [fx("slam", 1.4, 0.7), fx("applause", 2.8, 0.45)]), Q("black", "black", 1, cam(0, 0, 100, 100)),
];
const bed = (name: string, from: string, to: string, vol = 0.12): Music => ({ name, from, to, vol, loop: true });
export const music: Music[] = [{ name: "theme", from: "title", to: "title", vol: 0.75 }, bed("jingle", "h01", "r04", 0.13), bed("chase", "x01", "x02", 0.14), bed("night", "wow", "r07", 0.16), bed("bed", "v05", "d05"), bed("chase", "p05", "cutoff", 0.13), bed("bed", "k01", "r11"), bed("night", "p09", "q03", 0.2), bed("bed", "r14", "v07", 0.1), { name: "theme", from: "endCard", to: "endCard", vol: 0.7 }];
export const wipes = ["title", "k01", "d06", "endCard"];
export const placed = place(beats, lines, voices);
export const totalFrames = placed.reduce((n, b) => n + b.frames, 0);
/** Stand-alone moments for posting: [name, first beat, last beat] */
export const clips = [["my-1930s-self", "h01", "x02"], ["hablas-espanol", "v04", "q01"], ["this-is-my-small-one", "v05", "d05"]] as const;
export const cues = cueList(placed, voices, music);
