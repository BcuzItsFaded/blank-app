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
export const AT = { b: 330, v: 760, r: 1080, d: 1390, g: 1690 };
const bird: Shot = { ...cam(AT.b, 545, 700, 400, AT.b, 560), push: 1.08 }, flap = fx("flap", 0, 0.4), snap = (x: number): Shot => ({ ...one(x), snap: { at: 0.05, to: 1.15 } });

export const beats: Beat[] = [
  Q("walk", "shop", 3.6, { ...cam(900, 580, 1650, 900, 620), push: 1.06 }, [fx("bell", 0.1, 0.5), ...[0.6, 1.1, 1.6, 2.1, 2.6, 3.1].map((a) => fx("squelch", a, 0.3))]), L("r01", "shop", one(AT.r), 0.1, 0.2), L("v01", "shop", one(AT.v), 0.2, 0.2), L("d01", "shop", one(AT.d), 0.2, 0.2), L("b01", "shop", bird, 0.2, 0.7, 2, [flap]),
  Q("title", "title", 5.4, flat, [fx("slam", 4.6, 0.6)]),
  L("v02", "shop", one(AT.v), 0.5, 0.2), L("d02", "shop", one(AT.d), 0.2, 0.5, 2), L("b02", "shop", bird, 0.2, 0.7, 2, [flap]),
  Q("lower", "chair", 3.4, { ...cam(960, 600, 1000, 580), push: 1.08 }, [fx("whir", 0.2, 0.25), fx("tick", 0.8, 0.6), fx("tick", 1.6, 0.6), fx("tick", 2.4, 0.6)]), L("v03", "chair", one(960), 0.2, 0.4), Q("pedal", "chair", 1.4, { ...cam(1130, 690, 1000, 580, 1130, 660), push: 1.12 }, [fx("slowmo", 0, 0.4), fx("tick", 0.9, 0.9)]), Q("launch", "chair", 2.6, { ...cam(960, 430, 1900, 1000, 960, 430), shake: { at: 0.3, for: 1.6, amount: 14 } }, [fx("whoosh", 0, 0.9), fx("crash", 0.3, 0.8), fx("whoosh", 1.3, 0.7), fx("slam", 1.65, 1)]), L("v04", "chair", one(960, 1.12), 0.6, 0.3, 2), L("b03", "shop", bird, 0.2, 0.7, 2, [flap]),
  Q("broom", "broom", 1.7, cam(860, 640, 1300, 760, 800, 640), [fx("tick", 0.2, 0.7), fx("whoosh", 0.45, 0.6), fx("slam", 0.8, 0.9)]), Q("door", "door", 1.7, cam(480, 620, 1250, 720, 330, 620), [fx("bell", 0.4, 0.7), fx("whoosh", 0.45, 0.6), fx("slam", 0.75, 0.9)]), L("g01", "golf", cam(1120, 620, 1350, 1040, 1140, 620), 0.5, 1.2, 0, [fx("whoosh", 0.45, 0.8), fx("pop", 0.6, 0.8), fx("slam", 1.15, 0.9), fx("laugh_big", 1.35, 0.4)]), L("v05", "floor", { ...cam(820, 800, 950, 560, 860, 780), push: 1.06 }, 0.5, 0.7, 2, [fx("crickets", 0, 0.3)]),
  L("g02", "peas", one(AT.g), 0.7, 0.3, 0, [fx("chomp", 0.1, 0.7)]), L("v06", "peas", one(AT.v), 0.1, 0.2), L("g03", "peas", one(AT.g), 0.2, 0.3), Q("bite", "peas", 3.0, { ...cam(1240, 570, 1450, 900, 1420), push: 1.12 }, [fx("crickets", 0.1, 0.6), fx("chomp", 1.8, 1), fx("laugh_big", 2.0, 0.42)]), L("b04", "peas", bird, 0.2, 0.7, 2, [flap]),
  L("r02", "bill", one(AT.r), 0.4, 0.2), L("v07", "bill", one(AT.v), 0.2, 0.3), L("r03", "bill", snap(AT.r), 0.1, 0.3, 1), L("v08", "bill", one(AT.v), 0.2, 0.4), L("d03", "bill", one(AT.d), 0.2, 0.2), Q("offer", "bill", 2.8, { ...cam(1080, 610, 1200, 860, 1080, 610), push: 1.1 }, [fx("slowmo", 0, 0.4), fx("paper", 0.7, 0.7), fx("whoosh", 1.4, 0.6), fx("laugh_big", 1.6, 0.42)]),
  Q("ring", "phone", 1.4, cam(960, 560, 1500, 860, 900), [fx("vibrate", 0.1, 0.8), fx("ding", 0.3, 0.6), fx("vibrate", 0.8, 0.8)]), L("m01", "office", { ...cam(960, 520, 1500, 740, 960, 520) }, 0.3, 0.3), L("v09", "phone", one(AT.v), 0.1, 0.4), L("m02", "office", { ...one(960), push: 1.08 }, 0.3, 0.6, 2), L("r04", "phone", snap(AT.r), 0.1, 0.4), L("m03", "office", one(960, 1.08), 0.5, 0.8, 2, [fx("crash", 0, 0.3)]),
  L("w01", "wife", cam(560, 570, 1050, 680, 560), 0.9, 0.4, 0, [fx("bell", 0, 0.5)]), Q("shoes", "wife", 1.7, { ...cam(430, 640, 760, 480, 420, 620), push: 1.1 }, [fx("ding", 0.2, 0.7)]), Q("think", "wife", 2.8, { ...cam(AT.v, 575, 800, 460), push: 1.22 }, [fx("crickets", 0.2, 0.6), fx("tick", 1.4, 0.7), fx("tick", 2.0, 0.7)]), L("v10", "wife", one(AT.v, 1.1), 0.1, 0.4), L("b05", "wife", bird, 0.1, 0.3, 0, [flap]), Q("freeze", "wife", 2.2, cam(900, 560, 1650, 980, 700), [fx("zap", 0, 0.4), fx("laugh_big", 0.2, 0.45)]),
  Q("endCard", "endCard", 5, flat, [fx("slam", 1.4, 0.7), fx("applause", 3, 0.45)]), Q("black", "black", 1, cam(0, 0, 100, 100)),
];
const bed = (from: string, to: string, name = "bed", vol = 0.11): Music => ({ name, from, to, vol, loop: true });
export const music: Music[] = [bed("walk", "d01"), { name: "theme", from: "title", to: "title", vol: 0.75 }, bed("v02", "d02"), bed("lower", "v03", "night", 0.2), bed("broom", "g01", "chase", 0.2), bed("g02", "g03"), bed("r02", "d03"), bed("ring", "m01"), bed("w01", "shoes"), { name: "theme", from: "freeze", to: "endCard", vol: 0.7 }];
export const wipes = ["title", "lower", "broom", "g02", "r02", "ring", "w01", "endCard"];
export const placed = place(beats, lines, voices);
export const totalFrames = placed.reduce((n, b) => n + b.frames, 0);
/** Stand-alone moments for posting: [name, first beat, last beat] */
export const clips = [["the-chair", "lower", "b03"], ["good-peas", "g02", "b04"], ["we-mixed-up-the-charts", "ring", "m03"]] as const;
export const cues = cueList(placed, voices, music);
