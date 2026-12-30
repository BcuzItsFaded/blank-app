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
const down = fx("tick", 0.1, 0.5), day = (o: S[] = []): S[] => [fx("slam", 0.05, 0.6), fx("bell", 0.1, 0.4), ...o], hall: Shot = { ...cam(860, 560, 1450, 860, 850), push: 1.05 }, door: Shot = { ...cam(960, 520, 900, 620, 960, 560), push: 1.08 };
const RIP = [fx("rip", 0.1, 1), fx("crash", 0.5, 0.35)];

export const beats: Beat[] = [
  Q("walk", "shop", 2.6, { ...cam(900, 570, 1700, 940, 620), push: 1.05 }, [fx("slam", 0.05, 0.7), fx("bell", 0.1, 0.6), fx("whoosh", 1.0, 0.5), fx("sproing", 1.9, 0.4)]), L("c01", "shop", one(AT.c, 1.08), 0.7, 0.2, 0, [fx("chomp", 0.1, 0.8)]), L("r01", "shop", one(AT.r), 0.1, 0.2), L("c02", "shop", snap(AT.c), 0.1, 0.15), L("r02", "shop", one(AT.r), 0.05, 0.2), L("c03", "shop", one(AT.c, 1.1), 0.2, 0.6, 2),
  Q("title", "title", 5.4, flat, [fx("slam", 4.6, 0.6)]),
  L("c04", "days", one(AT.c, 1.04), 0.6, 0.2, 0, day()), L("c05", "days", one(AT.c, 1.04), 0.6, 0.3, 1, day()), L("c06", "days", one(AT.c, 1.04), 0.6, 0.2, 0, day()), L("r03", "days", snap(AT.r), 0.05, 0.2), L("c07", "days", one(AT.c, 1.12), 0.4, 0.8, 2),
  L("c08", "tip", one(AT.c), 0.6, 0.2, 0, day()), L("r04", "tip", snap(AT.r), 0.05, 0.2), L("c09", "tip", one(AT.c, 1.08), 0.2, 0.3, 1), L("b01", "tip", bird, 0.1, 0.7, 2, [flap]),
  L("r05", "loop", one(AT.r, 1.14), 1.0, 0.3, 0, [fx("powerdown", 0, 0.6)]), L("c10", "loop", one(AT.c), 0.1, 0.3), L("r06", "loop", one(AT.r, 1.14), 0.4, 0.3), L("c11", "loop", one(AT.c, 1.08), 0.4, 0.2), Q("glove", "loop", 1.7, { ...one(AT.d, 1.1) }, [fx("whir", 0, 0.3), fx("slam", 0.6, 0.9), fx("sproing", 0.65, 0.5)]), L("d01", "loop", one(AT.d), 0.1, 0.2), L("c12", "loop", one(AT.c), 0.1, 0.4), L("r07", "loop", one(AT.r, 1.1), 0.3, 0.2, 0, [down]), L("v01", "loop", one(AT.v, 1.1), 0.2, 0.2, 0, [down]), L("g01", "loop", one(560, 1.12), 0.3, 0.8, 2, [down]),
  L("c13", "hall", { ...hall, push: 1.03 }, 1.1, 0.2, 0, [fx("slam", 0.05, 0.9), fx("crickets", 0.3, 0.4)]), L("d02", "hall", door, 0.2, 0.3), L("c14", "hall", door, 0.2, 0.3), L("d03", "hall", door, 0.5, 0.7, 2),
  Q("rip1", "hall", 0.9, { ...door, shake: { at: 0.1, for: 0.7, amount: 22 } }, RIP), L("c18", "street", { ...cam(940, 520, 1700, 960, 900, 560), shake: { at: 0, for: 1.5, amount: 9 } }, 0.05, 0.9, 0, [fx("crash", 0.1, 0.5), fx("siren", 0.2, 0.4), fx("howl", 1.0, 0.7)]),
  L("g02", "hall", one(330, 1.08), 0.7, 0.3, 1), L("v02", "hall", one(620), 0.1, 0.2), L("g03", "hall", { ...cam(330, 600, 900, 540, 330, 600), push: 1.08 }, 0.7, 0.8, 2, [fx("paper", 0.05, 0.9)]),
  Q("rip2", "hall", 1.2, { ...hall, shake: { at: 0.1, for: 0.9, amount: 22 } }, [...RIP, fx("howl", 0.4, 0.4)]), L("c15", "hall", { ...door, shake: { at: 0, for: 2.4, amount: 5 } }, 0.1, 0.2), L("r08", "hall", one(1420, 1.1), 0.1, 0.4, 0), Q("rip3", "hall", 1.6, { ...hall, shake: { at: 0.1, for: 1.3, amount: 26 } }, [...RIP, fx("rip", 0.55, 0.9), fx("rip", 0.95, 1), fx("laugh_big", 0.8, 0.35)]),
  Q("open", "out", 4.4, { ...cam(900, 560, 1500, 900, 940, 580), push: 1.06 }, [fx("fire", 0, 0.3), ...[1.2, 1.9, 2.6, 3.3].map((a) => fx("squelch", a, 0.45)), fx("laugh_big", 2.6, 0.4)]), L("r09", "out", one(1240), 0.1, 0.2), L("c16", "out", one(760, 1.14), 0.8, 0.8, 2), L("r10", "out", one(1240), 0.1, 0.4), Q("pay", "out", 1.8, { ...cam(1000, 620, 1000, 760, 1000, 640), push: 1.05 }, [fx("paper", 0.4, 0.8), fx("tick", 0.8, 0.5)]), L("r11", "out", one(1240), 0.1, 0.3), L("c17", "out", one(760, 1.16), 1.0, 0.8, 2), L("b02", "liked", bird, 0.05, 0.4, 0, [flap]), Q("freeze", "liked", 2.4, one(1240, 1.25), [fx("zap", 0, 0.4), fx("laugh_big", 0.2, 0.45)]),
  Q("endCard", "endCard", 5, flat, [fx("slam", 1.4, 0.7), fx("applause", 3, 0.45)]), Q("black", "black", 1, cam(0, 0, 100, 100)),
];
const bed = (from: string, to: string, name = "bed", vol = 0.11): Music => ({ name, from, to, vol, loop: true });
export const music: Music[] = [bed("walk", "c03"), { name: "theme", from: "title", to: "title", vol: 0.75 }, bed("c04", "c06", "cumbia", 0.2), bed("c08", "c09"), bed("r05", "c12", "night", 0.24), bed("c13", "d02", "night", 0.18), bed("rip2", "rip3", "chase", 0.2), bed("r10", "r11", "night", 0.16), { name: "theme", from: "freeze", to: "endCard", vol: 0.7 }];
export const wipes = ["title", "c04", "c05", "c06", "c08", "c13", "open", "endCard"];
export const placed = place(beats, lines, voices);
export const totalFrames = placed.reduce((n, b) => n + b.frames, 0);
/** Stand-alone moments for posting: [name, first beat, last beat] */
export const clips = [["lower", "r06", "g01"], ["till-thursday", "c13", "g03"], ["same-time-next-month", "open", "b02"]] as const;
export const cues = cueList(placed, voices, music);
