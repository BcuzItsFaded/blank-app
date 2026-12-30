import { cueList, Music } from "../../engine/cues";
import { Beat, Line, place, Shot, Voices } from "../../engine/timeline";
import script from "./script.json";
import voicesJson from "./voices.json";

export const voices = voicesJson as Voices;
const lines: Line[] = script.lines;
export const len = (id: string) => voices[id].end - voices[id].start;
const cam = (x: number, y: number, w: number, tw: number, tx = x, ty = y) => ({ wide: { x, y, w }, tall: { x: tx, y: ty, w: tw } });
const one = (x: number, push = 1.05): Shot => ({ ...cam(x, 575, 800, 460), push }), flat = cam(0, 0, 1920, 1080), game: Shot = { ...cam(960, 540, 1920, 680, 960, 555) };
type S = NonNullable<Beat["sfx"]>[number];
const fx = (name: string, at = 0, vol = 0.5): S => ({ name, at, vol });
const L = (line: string, scene: string, shot: Shot, lead = 0.2, tail = 0.35, laugh = 0, sfx: S[] = []): Beat => ({ id: line, scene, line, lead, tail, shot, sfx: laugh ? [...sfx, fx(laugh > 1 ? "laugh_big" : "laugh_small", lead + len(line) + 0.05, laugh > 1 ? 0.4 : 0.34)] : sfx });
const Q = (id: string, scene: string, dur: number, shot: Shot, sfx: S[] = []): Beat => ({ id, scene, dur, shot, sfx });
/** bird, Vince, Rasmid, Dez, Gus, the client */
export const AT = { b: 150, v: 470, r: 780, d: 1090, g: 1390, c: 1760 };
const bird: Shot = { ...cam(AT.b, 545, 700, 400, AT.b, 560), push: 1.08 }, flap = fx("flap", 0, 0.4);

export const beats: Beat[] = [
  Q("open", "couch", 2.2, { ...cam(960, 560, 1900, 1000, 860), push: 1.08 }, [fx("zap", 0.2, 0.3), fx("pop", 0.7, 0.4), fx("zap", 1.2, 0.3), fx("tick", 1.6, 0.6)]), L("c01", "couch", one(AT.c), 0.3, 0.3), L("r01", "couch", one(AT.r), 0.2, 0.3), L("c02", "couch", one(AT.c, 1.1), 0.3, 0.8, 2, [fx("crickets", 0, 0.2)]),
  Q("title", "title", 5.4, flat, [fx("slam", 4.6, 0.6)]),
  L("d01", "couch", { ...one(AT.d), push: 1.1 }, 0.5, 0.2), L("v01", "couch", one(AT.v), 0.2, 0.5, 1), L("b01", "couch", bird, 0.2, 0.7, 2, [flap]),
  L("r02", "loot", game, 0.3, 0.4, 0, [fx("ding", 0, 0.5), fx("applause", 0.2, 0.2)]), L("d02", "couch", one(AT.d), 0.3, 0.3), Q("mop", "mop", 2.2, game, [fx("ding", 0.1, 0.5), fx("paper", 0.5, 0.6), fx("paper", 1.0, 0.6), fx("laugh_big", 0.7, 0.38)]), L("r03", "couch", { ...one(AT.r), snap: { at: 0.05, to: 1.15 } }, 0.1, 0.2), L("d03", "couch", one(AT.d, 1.1), 0.1, 0.7, 2),
  L("v02", "couch", one(AT.v), 0.4, 0.4), L("r04", "couch", one(AT.r), 0.2, 0.7), L("v03", "couch", { ...one(AT.v), push: 1.12 }, 0.5, 0.2),
  Q("stare", "couch", 2.3, { ...cam(900, 560, 1500, 860, 760), push: 1.1 }, [fx("crickets", 0, 0.7), fx("laugh_big", 0.9, 0.4)]),
  Q("drive", "drive", 2.4, game, [fx("tick", 0.4, 0.8), fx("tick", 1.0, 0.8), fx("tick", 1.6, 0.8), fx("crickets", 0.2, 0.3)]), L("d04", "couch", one(AT.d), 0.1, 0.2), L("g01", "couch", one(AT.g, 1.1), 0.3, 0.5, 1), L("r05", "couch", { ...one(AT.r), snap: { at: 0.05, to: 1.15 } }, 0.1, 0.2), Q("boom", "boom", 5.2, { ...game, shake: { at: 1.0, for: 3, amount: 14 } }, [fx("tick", 0.3, 0.8), fx("crash", 0.9, 0.8), fx("slam", 1.4, 0.8), fx("crash", 1.9, 0.8), fx("slam", 2.4, 0.8), fx("siren", 2.2, 0.5), fx("whir", 2.8, 0.5), fx("fire", 1.2, 0.4)]), L("g02", "couch", one(AT.g), 0.5, 0.9, 2),
  L("r06", "couch", one(AT.r), 0.4, 0.3), L("d05", "couch", one(AT.d), 0.1, 0.2), L("r07", "couch", one(AT.r, 1.1), 0.2, 0.8, 2),
  Q("empty", "street", 1.8, { ...cam(1000, 640, 1700, 820, 960), push: 1.08 }, [fx("bell", 0, 0.4), fx("crickets", 0.4, 0.5)]), L("r08", "street", { ...one(720), snap: { at: 0.05, to: 1.15 } }, 0.1, 0.3), L("d06", "street", one(430), 0.1, 0.2), L("r09", "street", one(720), 0.1, 0.2), L("b02", "drift", cam(960, 600, 1500, 900, 1000), 0.7, 0.9, 2, [fx("whir", 0, 0.6), fx("whoosh", 0.1, 0.8)]),
  Q("enter", "boss", 2.2, { ...cam(520, 560, 1200, 620, 330), push: 1.1 }, [fx("bell", 0.1, 0.4), fx("slam", 0.5, 0.8), fx("slam", 1.1, 0.8), fx("slam", 1.6, 0.9)]), L("a01", "boss", one(330), 0.2, 0.3), Q("stars", "boss", 2.4, { ...cam(AT.r, 510, 850, 500, AT.r, 520), push: 1.06 }, [0.3, 0.65, 1.0, 1.35, 1.7].map((a) => fx("ding", a, 0.6))), L("d07", "boss", { ...one(AT.d), snap: { at: 0.05, to: 1.15 } }, 0.1, 0.2), Q("whap", "whap", 2.3, { ...cam(620, 570, 1200, 680, 640), push: 1.08 }, [fx("slowmo", 0, 0.7), fx("whoosh", 1.2, 0.7), fx("slam", 1.7, 1)]), Q("married", "married", 2.4, { ...cam(760, 600, 1300, 720, 760, 600), push: 1.1 }, [fx("powerdown", 0, 0.7), fx("slam", 0.5, 0.7), fx("laugh_big", 0.9, 0.42)]), L("r10", "married", { ...cam(860, 780, 800, 470, 940, 760) }, 0.2, 0.9, 1),
  L("c03", "later", { ...one(AT.c), push: 1.1 }, 1.1, 1.0, 2, [fx("tick", 0.2, 0.7), fx("tick", 0.6, 0.7)]),
  Q("endCard", "endCard", 5, flat, [fx("slam", 1.4, 0.7), fx("applause", 3, 0.45)]), Q("black", "black", 1, cam(0, 0, 100, 100)),
];
const bed = (from: string, to: string, name = "bed", vol = 0.11): Music => ({ name, from, to, vol, loop: true });
export const music: Music[] = [bed("open", "r01"), { name: "theme", from: "title", to: "title", vol: 0.75 }, bed("d01", "b01"), bed("r02", "r02", "chase", 0.14), bed("d02", "r04"), bed("boom", "boom", "chase", 0.25), bed("r06", "r07"), bed("b02", "b02", "chase", 0.25), bed("enter", "stars", "night", 0.28), { name: "theme", from: "endCard", to: "endCard", vol: 0.7 }];
export const wipes = ["title", "d01", "v02", "r06", "empty", "enter", "c03", "endCard"];
export const placed = place(beats, lines, voices);
export const totalFrames = placed.reduce((n, b) => n + b.frames, 0);
/** Stand-alone moments for posting: [name, first beat, last beat] */
export const clips = [["gus-plays-gta", "drive", "g02"], ["alma-is-the-final-boss", "enter", "r10"], ["i-got-a-job", "r02", "stare"]] as const;
export const cues = cueList(placed, voices, music);
