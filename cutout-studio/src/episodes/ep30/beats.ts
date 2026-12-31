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
/** Cartoon pace: people nearly step on each other's lines. Long leads are jokes and stay long. */
const L = (line: string, scene: string, shot: Shot, lead0 = 0.2, tail0 = 0.35, laugh = 0, sfx: S[] = [], lead = lead0 > 0.45 ? lead0 * 0.85 : lead0 * 0.5, tail = tail0 * (laugh ? 0.75 : 0.45)): Beat => ({ id: line, scene, line, lead, tail, shot, sfx: laugh ? [...sfx, fx(laugh > 1 ? "laugh_big" : "laugh_small", lead + len(line) + 0.05, laugh > 1 ? 0.4 : 0.34)] : sfx });
const Q = (id: string, scene: string, dur: number, shot: Shot, sfx: S[] = []): Beat => ({ id, scene, dur, shot, sfx });
/** bird, Gus, the chair, Bcuz, Dez, Vince, Manny */
export const AT = { b: 330, g: 500, c: 790, r: 1100, d: 1400, v: 1690, m: 1990 };
const bird: Shot = { ...cam(AT.b, 545, 700, 400, AT.b, 560), push: 1.08 }, flap = fx("flap", 0, 0.4), snap = (x: number): Shot => ({ ...one(x), snap: { at: 0.05, to: 1.15 } });
const tallOne = (x: number, push = 1.05): Shot => ({ ...cam(x, 510, 1000, 530), push }), wide = (push = 1.04, tx = 1080): Shot => ({ ...cam(1130, 560, 1760, 1000, tx, 560), push });
const steps = (from: number, to: number) => { const o: S[] = []; for (let a = from; a < to; a += 0.22) o.push(fx("step", a, 0.55)); return o; };

export const beats: Beat[] = [
  Q("munch", "snack", 1.6, { ...cam(1280, 570, 1150, 720, 1250, 565), push: 1.05 }, [fx("chomp", 0.1, 0.8), fx("chomp", 0.5, 0.7), fx("chomp", 0.95, 0.8), fx("bell", 1.2, 0.5)]),
  L("m01", "snack", tallOne(AT.c, 1.06), 0.5, 0.2, 0, [fx("squelch", 0.1, 0.6)]), L("r01", "snack", snap(AT.r), 0.05, 0.3), L("g01", "snack", one(AT.g), 0.5, 0.2, 0, [fx("bell", 0, 0.4)]), L("r02", "snack", one(AT.r), 0.2, 0.2), L("g02", "snack", one(AT.g, 1.1), 0.2, 0.3), L("d01", "snack", one(AT.d, 1.1), 0.5, 0.6, 2, [fx("chomp", 0, 0.7)]),
  L("r10", "snack", one(AT.r), 0.2, 0.2), L("g07", "snack", one(AT.g, 1.08), 0.3, 0.3), L("v05", "snack", one(AT.v), 0.2, 0.2), L("g08", "snack", one(AT.g, 1.14), 0.7, 0.6, 2),
  Q("title", "title", 5.4, flat, [fx("slam", 4.6, 0.6)]),
  Q("copIn", "copIn", 2.2, { ...cam(700, 560, 1400, 900, 640, 560), push: 1.05 }, [fx("bell", 0.05, 0.6), ...steps(0.2, 1.5), fx("sproing", 1.65, 0.5)]), L("c01", "cut", one(AT.c), 0.2, 0.3), L("r03", "cut", snap(AT.r), 0.3, 0.6, 2, [fx("slam", 0.2, 0.4)]),
  L("c06", "cut", one(AT.c, 1.08), 0.3, 0.2), L("r11", "cut", snap(AT.r), 0.05, 0.2), L("c07", "cut", one(AT.c, 1.12), 0.6, 0.2), L("r12", "cut", one(AT.r, 1.14), 1.0, 0.7, 2, [fx("crickets", 0, 0.35)]),
  Q("kick", "cut", 2, wide(1.12), [fx("slowmo", 0, 0.6), fx("whir", 0.3, 0.3), fx("buzz", 0.8, 0.5)]), L("r04", "cut", one(AT.r, 1.08), 0.2, 0.3, 0, [fx("buzz", 0, 0.3)]), L("d02", "cut", one(AT.d, 1.08), 0.55, 0.4), Q("clock", "clock", 1.9, { ...flat, push: 1.08 }, [fx("tick", 0.1, 0.7), fx("tick", 0.6, 0.7), fx("ding", 1.0, 0.6), fx("laugh_big", 1.05, 0.4)]),
  L("v01", "cut", one(AT.v, 1.06), 0.3, 0.3), L("d03", "cut", one(AT.d), 0.2, 0.2), L("v02", "cut", one(AT.v, 1.16), 0.7, 0.6, 2, [fx("squelch", 0.2, 0.4)]),
  L("r05", "giant", { ...cam(0, 0, 1920, 1080), push: 1.05 }, 0.7, 0.3, 0, [fx("slowmo", 0, 0.4)]), L("m02", "beside", { ...cam(AT.m - 130, 540, 1000, 640), push: 1.04 }, 0.5, 0.6, 2, [fx("pop", 0.02, 0.7)]),
  L("d05", "dance", { ...cam(1380, 560, 1000, 620), push: 1.06 }, 0.9, 0.3), L("m04", "dance", tallOne(AT.m), 0.2, 0.3), L("d06", "dance", snap(AT.d - 20), 0.1, 0.6, 2),
  L("r13", "call", { ...flat, push: 1.04 }, 0.6, 0.2, 0, [fx("vibrate", 0, 0.5)]), L("a01", "call", { ...flat, push: 1.03 }, 0.2, 0.2), L("r14", "call", { ...flat, push: 1.05 }, 0.6, 0.2), L("a02", "call", { ...flat, push: 1.05 }, 0.3, 0.6, 2), Q("brush", "call", 1.9, { ...flat, push: 1.12 }, [fx("pop", 0.15, 0.8), fx("crickets", 0.4, 0.45)]),
  L("b01", "cut", bird, 0.3, 0.4, 0, [fx("ding", 0, 0.4)]), L("r06", "cut", snap(AT.r), 0.5, 0.6, 2),
  L("c02", "cut", one(AT.c, 1.08), 0.5, 0.4, 0, [fx("slowmo", 0, 0.3)]), L("v03", "cut", snap(AT.v), 0.1, 0.3, 0, [fx("baby", 0, 0.12)]), L("v06", "cut", one(AT.v, 1.08), 0.2, 0.2), L("r15", "cut", one(AT.r), 0.2, 0.2), L("v07", "cut", one(AT.v, 1.16), 0.8, 0.6, 2),
  L("d07", "cut", snap(AT.d), 0.1, 0.2), L("c08", "cut", one(AT.c, 1.1), 0.4, 0.2), Q("look", "cut", 1.9, one(AT.d, 1.16), [fx("crickets", 0, 0.5)]), L("c09", "cut", one(AT.c, 1.18), 0.4, 0.4, 2), L("d08", "cut", snap(AT.d), 0.05, 0.2), L("c10", "cut", one(AT.c, 1.08), 0.7, 0.6, 2), L("c03", "cut", one(AT.c), 0.6, 0.3),
  Q("eat", "cut", 1.7, one(AT.c, 1.1), [fx("chomp", 0.25, 0.9), fx("chomp", 0.7, 0.9), fx("chomp", 1.15, 0.9), fx("pop", 1.5, 0.5)]), L("r07", "cut", { ...wide(1.1), shake: { at: 0, for: 1.2, amount: 11 } }, 0.05, 0.1, 0, [fx("crash", 0, 0.4)]),
  L("c04", "cut", one(AT.c, 1.14), 0.9, 0.4, 2, [fx("slowmo", 0, 0.4)]), L("m03", "cut", tallOne(AT.m), 0.2, 0.3), L("c11", "cut", { ...cam(AT.c, 600, 860, 520), push: 1.06 }, 1.4, 0.6, 2, [fx("paper", 0.1, 0.6), fx("paper", 0.45, 0.6), fx("paper", 0.8, 0.6)]), L("c05", "cut", snap(AT.c), 0.1, 0.1), Q("chaos", "cut", 3.2, { ...wide(1.1, 1250), pan: [40, 0] }, [fx("tick", 0.3, 0.9), fx("tick", 0.42, 0.9), fx("rip", 0.9, 0.4), fx("howl", 1.2, 0.35), fx("laugh_small", 1.6, 0.35)]),
  L("g03", "sober", one(AT.g, 1.06), 0.9, 0.4, 0, [fx("bell", 0.05, 0.6), fx("powerdown", 0.1, 0.6)]), L("r08", "sober", one(AT.r, 1.06), 1.2, 0.3, 0, [fx("crickets", 0, 0.45)]), L("g04", "sober", one(AT.g), 0.3, 0.4), L("d04", "sober", one(AT.d), 0.3, 0.2), L("v04", "sober", { ...cam(AT.v, 640, 900, 520), push: 1.05 }, 0.9, 0.6, 2), L("b02", "sober", bird, 0.2, 0.5, 2, [flap]),
  L("d09", "sober", one(AT.d, 1.06), 0.3, 0.2), L("c12", "sober", one(AT.c, 1.14), 0.4, 0.6, 2),
  Q("relief", "sober", 1.7, wide(1.05, 960), [fx("laugh_big", 0, 0.5)]), L("g05", "sober", one(AT.g, 1.14), 1.1, 0.5, 0, [fx("slowmo", 0, 0.3)]), L("r09", "sober", snap(AT.r), 0.1, 0.2), L("g06", "sober", one(AT.g, 1.2), 1.4, 0.6, 2, [fx("crickets", 0, 0.4)]),
  L("c13", "sober", { ...cam(AT.c, 600, 1000, 620), push: 1.06 }, 0.7, 0.3), Q("ring", "sober", 1.7, one(AT.d, 1.06), [fx("vibrate", 0.05, 0.9), fx("vibrate", 0.8, 0.9)]), L("d10", "sober", one(AT.d, 1.12), 0.5, 0.5, 2), Q("cuffed", "sober", 1.6, { ...cam(AT.c, 560, 800, 460), push: 1.14 }, [fx("tick", 0.2, 0.7), fx("tick", 0.32, 0.7), fx("laugh_small", 0.5, 0.4)]),
  Q("endCard", "endCard", 5, flat, [fx("slam", 1.4, 0.7), fx("chomp", 2.4, 0.6), fx("applause", 3, 0.45)]), Q("black", "black", 1, cam(0, 0, 100, 100)),
];
const bed = (from: string, to: string, name = "bed", vol = 0.11): Music => ({ name, from, to, vol, loop: true });
export const music: Music[] = [bed("munch", "g08"), { name: "theme", from: "title", to: "title", vol: 0.75 }, bed("copIn", "r11", "night", 0.18), bed("kick", "v02", "cumbia", 0.16), bed("d05", "d06", "cumbia", 0.2), bed("r13", "a02", "night", 0.14), bed("b01", "r06", "cumbia", 0.16), bed("c02", "c03", "night", 0.18), bed("c04", "chaos", "cumbia", 0.24), bed("d04", "relief"), bed("c13", "d10"), { name: "theme", from: "endCard", to: "endCard", vol: 0.6 }];
export const wipes = ["title", "copIn", "g03", "endCard"];
export const placed = place(beats, lines, voices);
export const totalFrames = placed.reduce((n, b) => n + b.frames, 0);
/** Stand-alone moments for posting: [name, first beat, last beat] */
export const clips = [["whose-mom", "d07", "c10"], ["am-i-the-cops", "eat", "chaos"], ["my-mustache", "kick", "v02"], ["why-so-many-feet", "r13", "brush"]] as const;
export const cues = cueList(placed, voices, music);
