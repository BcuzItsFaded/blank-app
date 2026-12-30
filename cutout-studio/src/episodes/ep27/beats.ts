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
const day = (o: S[] = []): S[] => [fx("slam", 0.05, 0.6), fx("bell", 0.1, 0.4), ...o], two: Shot = { ...cam(920, 590, 1000, 660), push: 1.04 };

export const beats: Beat[] = [
  Q("walk", "shop", 2.6, { ...cam(900, 570, 1700, 940, 620), push: 1.05 }, [fx("slam", 0.05, 0.7), fx("bell", 0.1, 0.6), fx("whoosh", 1.0, 0.5), fx("sproing", 1.9, 0.4)]), L("c01", "shop", one(AT.c, 1.08), 0.7, 0.2, 0, [fx("chomp", 0.1, 0.8)]), L("r01", "shop", one(AT.r), 0.1, 0.2), L("c02", "shop", snap(AT.c), 0.1, 0.15), L("r02", "shop", one(AT.r), 0.05, 0.2), L("c03", "shop", one(AT.c, 1.1), 0.2, 0.6, 2),
  Q("title", "title", 5.4, flat, [fx("slam", 4.6, 0.6)]),
  L("c04", "days", one(AT.c, 1.04), 0.6, 0.2, 0, day()), L("c05", "days", one(AT.c, 1.04), 0.6, 0.3, 1, day()), L("c06", "days", one(AT.c, 1.04), 0.6, 0.2, 0, day()), L("r03", "days", snap(AT.r), 0.05, 0.2), L("c07", "days", one(AT.c, 1.12), 0.4, 0.8, 2),
  L("c08", "tip", one(AT.c), 0.6, 0.2, 0, day()), L("r04", "tip", snap(AT.r), 0.05, 0.2), L("c09", "tip", one(AT.c, 1.08), 0.2, 0.3, 1), L("b01", "tip", bird, 0.1, 0.7, 2, [flap]),
  L("r05", "plan", { ...cam(1080, 560, 950, 560), push: 1.06 }, 1.2, 0.3, 0, [fx("powerdown", 0, 0.5), fx("crickets", 0.2, 0.5)]), L("d01", "plan", one(AT.d), 0.2, 0.3), L("r06", "plan", one(AT.r, 1.12), 0.9, 0.8, 2),
  Q("candles", "wake", 2.2, { ...cam(1180, 580, 1750, 960, 1180, 600), push: 1.05 }, [fx("fire", 0, 0.3), fx("snore", 0.6, 0.5)]), L("d02", "wake", one(1370), 0.1, 0.2), L("v01", "wake", one(1590), 0.2, 0.2, 0, [fx("squelch", 0, 0.3)]), L("d03", "wake", one(1370, 1.1), 0.3, 0.7, 2),
  L("c10", "enter", { ...cam(560, 575, 1100, 680, 520), push: 1.05 }, 0.7, 0.4, 0, [fx("slam", 0.05, 0.8), fx("bell", 0.1, 0.5)]), L("c11", "enter", one(620, 1.1), 0.9, 0.7, 2, [fx("tick", 0.3, 0.5)]),
  L("c12", "cut", two, 1.0, 0.2, 0, [fx("sproing", 0.5, 0.5)]), L("d04", "cut", one(1370), 0.05, 0.2), L("c13", "cut", one(AT.c, 1.08), 0.3, 0.3), Q("tape", "cut", 1.2, { ...cam(940, 640, 620, 440) }, [fx("rip", 0.1, 0.8), fx("tick", 0.8, 0.5)]), Q("buzz", "cut", 3.4, { ...two, push: 1.08 }, [fx("buzz_cut", 0.2, 0.8), fx("buzz_cut", 1.5, 0.8), fx("laugh_big", 1.8, 0.42)]), L("c14", "cut", one(AT.c, 1.08), 0.2, 0.3, 0, [fx("buzz_cut", 0, 0.4)]), Q("peek", "cut", 1.4, one(1080, 1.2), [fx("ding", 0.3, 0.5)]), L("b02", "cut", bird, 0.1, 0.7, 2, [flap]),
  L("c15", "rob", two, 0.7, 0.3, 1, [fx("pop", 0.1, 0.7), fx("pop", 0.35, 0.7)]), L("c16", "rob", two, 0.7, 0.3, 1, [fx("ding", 0.1, 0.6), fx("tick", 0.4, 0.6)]), L("c17", "rob", one(880, 1.1), 0.6, 0.5, 0, [fx("slowmo", 0, 0.4)]),
  Q("eyes", "rob", 1.1, { ...one(1080, 1.3) }, [fx("slam", 0.3, 0.9)]), L("r07", "alive", { ...cam(1080, 560, 900, 520), shake: { at: 0, for: 1.4, amount: 13 } }, 0.05, 0.1, 0, [fx("crash", 0, 0.5)]), Q("panic", "alive", 2.4, { ...cam(1300, 580, 1500, 1050, 1370, 600) }, [fx("crash", 0.7, 0.7), fx("laugh_big", 0.6, 0.45), fx("flap", 0.1, 0.5)]), L("g01", "alive", one(1870, 1.08), 0.5, 0.8, 2, [fx("hic", 0, 0.5)]),
  L("c18", "truth", one(AT.c, 1.06), 0.4, 0.3), L("r08", "truth", one(1080), 0.1, 0.2), L("c19", "truth", one(AT.c, 1.12), 0.4, 0.8, 2),
  Q("run", "chase", 2.8, { ...cam(960, 640, 1900, 1250, 740, 700) }, [fx("slam", 0, 0.7), fx("whir", 0.1, 0.4), ...[0.3, 0.6, 0.9, 1.2, 1.5, 1.8, 2.1].map((a) => fx("step", a, 0.6)), fx("sproing", 0.5, 0.4), fx("sproing", 1.4, 0.4)]), L("c20", "chase", { ...cam(1310, 740, 1200, 860, 1310, 740) }, 0.1, 0.5, 0, [fx("sproing", 0.5, 0.4)]), Q("freeze", "alone", 3.0, { ...cam(960, 700, 1100, 640, 960, 720), push: 1.1 }, [fx("crickets", 0, 0.5), fx("zap", 1.0, 0.4), fx("laugh_big", 1.1, 0.45)]),
  Q("endCard", "endCard", 5, flat, [fx("slam", 1.4, 0.7), fx("applause", 3, 0.45)]), Q("black", "black", 1, cam(0, 0, 100, 100)),
];
const bed = (from: string, to: string, name = "bed", vol = 0.11): Music => ({ name, from, to, vol, loop: true });
export const music: Music[] = [bed("walk", "c03"), { name: "theme", from: "title", to: "title", vol: 0.75 }, bed("c04", "c06", "cumbia", 0.2), bed("c08", "c09"), bed("r05", "r06", "night", 0.24), bed("candles", "c10", "night", 0.26), bed("buzz", "c14", "cumbia", 0.2), bed("c15", "c17", "night", 0.16), bed("run", "c20", "chase", 0.26), { name: "theme", from: "freeze", to: "endCard", vol: 0.7 }];
export const wipes = ["title", "c04", "c05", "c06", "c08", "r05", "candles", "run", "endCard"];
export const placed = place(beats, lines, voices);
export const totalFrames = placed.reduce((n, b) => n + b.frames, 0);
/** Stand-alone moments for posting: [name, first beat, last beat] */
export const clips = [["his-hand-is-still-good", "c12", "b02"], ["his-wife", "c15", "g01"], ["dying-is-easier", "r05", "d03"]] as const;
export const cues = cueList(placed, voices, music);
