import { cueList, Music } from "../../engine/cues";
import { Beat, Line, place, Shot, Voices } from "../../engine/timeline";
import script from "./script.json";
import voicesJson from "./voices.json";

export const voices = voicesJson as Voices;
const lines: Line[] = script.lines;
export const len = (id: string) => voices[id].end - voices[id].start;
const cam = (x: number, y: number, w: number, tw: number, tx = x, ty = y) => ({ wide: { x, y, w }, tall: { x: tx, y: ty, w: tw } });
/** A paper person, a tall (painted or anime) person, and a fast punch-in on one. */
const one = (x: number, push = 1.05): Shot => ({ ...cam(x, 575, 800, 450), push }), ink = (x: number, push = 1.05): Shot => ({ ...cam(x, 455, 900, 480, x, 520), push }), hit = (x: number, to = 1.2): Shot => ({ ...cam(x, 455, 900, 480, x, 520), snap: { at: 0.05, to }, shake: { at: 0, for: 0.4, amount: 14 } }), bird = cam(960, 400, 1200, 640), flat = cam(0, 0, 1920, 1080), jolt = (s: Shot, amount = 18, f = 0.6): Shot => ({ ...s, shake: { at: 0, for: f, amount } });
type S = NonNullable<Beat["sfx"]>[number];
const fx = (name: string, at = 0, vol = 0.5): S => ({ name, at, vol });
const L = (line: string, scene: string, shot: Shot, lead = 0.1, tail = 0.2, laugh = 0, sfx: S[] = []): Beat => ({ id: line, scene, line, lead, tail, shot, sfx: laugh ? [...sfx, fx(laugh > 1 ? "laugh_big" : "laugh_small", lead + len(line) + 0.05, laugh > 1 ? 0.4 : 0.34)] : sfx });
const Q = (id: string, scene: string, dur: number, shot: Shot, sfx: S[] = []): Beat => ({ id, scene, dur, shot, sfx });

export const AT = { r: 430, v: 760, k: 1120, g: 1450, e: 1750 };
export const MX = { v: 290, r: 540, d: 800, p: 1090, q: 1370, b: 1660 };
/** Backs against the wall. */
export const ST = { g: 420, v: 660, r: 900, d: 1140, z: 1480 };

export const beats: Beat[] = [
  L("n01", "recap", cam(960, 480, 1700, 1100), 0.3, 0.1, 0, [fx("slowmo", 0, 0.4)]), L("d01", "recap", cam(960, 500, 1250, 740), 0.1, 0.3, 1),
  L("r01", "rich", cam(600, 560, 1150, 740, 590), 0.3, 0.7, 0, [fx("crickets", 2.9, 0.4)]), L("v01", "rich", cam(930, 575, 950, 640), 0.1, 0.1), L("g01", "rich", cam(1290, 575, 950, 640), 0.2, 0.5, 2),
  L("d02", "call", jolt(cam(1000, 560, 1100, 680)), 0.3, 0.1, 0, [fx("zap", 0, 0.7)]), L("r02", "call", one(AT.r)), L("d03", "call", cam(1000, 560, 850, 520), 0.3, 0.6, 2),
  Q("title", "title", 5.4, flat, [fx("slam", 4.6, 0.6)]),
  L("p01", "ruin", { ...ink(MX.p), push: 1.12 }, 0.4, 0.2, 1, [fx("crash", 0, 0.5)]), L("q01", "ruin", hit(MX.q), 0.1, 0.2, 1, [fx("slam", 0, 0.5)]), L("b01", "ruin", hit(MX.b), 0.1, 0.3, 2, [fx("slam", 0, 0.5)]), L("d04", "ruin", one(MX.d), 0.2, 0.3, 1),
  Q("sky", "ruin", 1.7, jolt(cam(960, 420, 1900, 1200, 960, 420), 26, 1.7), [fx("crash", 0, 0.9), fx("siren", 0.3, 0.3), fx("whoosh", 0.8, 0.8)]),
  L("z01", "zero", { ...ink(960), push: 1.2 }, 0.8, 0.1, 0, [fx("slam", 0, 0.8)]), Q("point", "ruin", 1.0, cam(700, 520, 1500, 900, 800), [fx("whoosh", 0, 0.6), fx("laugh_small", 0.2, 0.35)]), L("r03", "ruin", one(MX.r), 0.1, 0.1),
  L("z02", "zero", { ...ink(960), push: 1.15 }, 0.2, 0.2), Q("hood", "zero", 1.5, hit(960, 1.35), [fx("whoosh", 0, 0.7), fx("slam", 0.2, 0.9), fx("ding", 0.6, 0.5)]), L("r04", "ruin", { ...one(MX.r), snap: { at: 0, to: 1.15 } }, 0.1, 0.4, 2),
  L("z03", "zero", hit(960), 0.1, 0.1), L("z04", "zeroGun", { ...cam(1010, 400, 1100, 640, 1040, 430), push: 1.15 }, 0.2, 0.1, 0, [fx("slam", 0, 0.7), fx("buzz", 0.4, 0.4)]), L("v02", "ruin", { ...one(MX.v), snap: { at: 0, to: 1.2 } }, 0.05, 0.1),
  Q("zap", "zap", 1.5, jolt(cam(700, 560, 1300, 640, 400), 30, 1.3), [fx("zap", 0, 1), fx("buzz_cut", 0.2, 0.9)]), L("v03", "ruin", one(MX.v), 0.4, 0.4, 0, [fx("crickets", 0, 0.3)]), L("g02", "pity", cam(760, 575, 980, 620), 0.2, 0.4, 2),
  Q("run", "run", 1.9, jolt(flat, 14, 1.9), [fx("whoosh", 0, 0.9), fx("zap", 0.7, 0.7), fx("zap", 1.3, 0.7)]),
  L("r05", "kid", cam(900, 540, 1400, 800, 1000), 0.4, 0.1), L("y01", "kid", cam(1180, 560, 1000, 580), 0.1, 0.1, 1), L("v04", "kid", cam(380, 480, 1050, 660), 0.2, 0.3, 2), L("y02", "kid", cam(1180, 560, 900, 560), 0.1, 0.2, 1), Q("kidzap", "kid", 0.9, jolt(cam(1180, 540, 1100, 700), 30, 0.9), [fx("zap", 0, 1), fx("buzz_cut", 0.1, 0.8)]), L("y03", "kid", cam(1180, 540, 760, 480), 0.2, 0.2, 2),
  L("h01", "old", cam(1080, 520, 1000, 600), 0.4, 0.1, 0, [fx("whoosh", 0, 0.7)]), Q("hosezap", "old", 0.6, jolt(cam(1130, 520, 900, 560), 30), [fx("zap", 0, 1)]), L("h02", "old", cam(1130, 520, 760, 460), 0.1, 0.2, 2), L("x01", "arcade", jolt(cam(1130, 520, 1000, 640), 20), 0.4, 0.2, 1, [fx("zap", 0, 0.8), fx("powerdown", 0.5, 0.6)]),
  L("z05", "power", { ...cam(960, 430, 1300, 780), push: 1.15 }, 0.3, 0.2, 0, [fx("slam", 0, 0.8), fx("siren", 0.2, 0.25)]), L("g03", "stand", one(ST.g), 0.2, 0.1), L("z06", "power", ink(960), 0.1, 0.4, 2), L("r06", "stand", one(ST.r), 0.2, 0.1),
  Q("lunch", "lunch", 2.8, cam(960, 690, 1560, 1050, 960, 640), [fx("chomp", 0.3, 0.8), fx("chomp", 1.1, 0.8), fx("chomp", 1.9, 0.8), fx("laugh_big", 1.0, 0.4), fx("siren", 0, 0.15)]),
  L("r07", "stand", one(ST.r, 1.12), 0.2, 0.1), L("c01", "army", { ...cam(960, 500, 1800, 1000), push: 1.1 }, 0.7, 0.2, 1, [fx("zap", 0, 0.6), fx("zap", 0.3, 0.6), fx("applause", 0.5, 0.4)]), L("z07", "power", hit(960, 1.3), 0.1, 0.1), L("r08", "stand", { ...one(ST.r), snap: { at: 0, to: 1.2 } }, 0.1, 0.3, 2, [fx("slam", 0, 0.6)]),
  Q("f1", "fight", 1.1, jolt(cam(960, 480, 1500, 1060, 980), 24, 1), [fx("buzz_cut", 0, 0.8), fx("slam", 0.1, 0.9), fx("slam", 0.6, 0.9)]), Q("f2", "fight", 0.9, jolt(cam(930, 480, 1500, 1160), 24, 0.9), [fx("sproing", 0, 0.9), fx("slam", 0.35, 1)]), Q("f3", "fight", 1.0, jolt(cam(950, 480, 1500, 1160), 20, 1), [fx("ding", 0, 0.8), fx("ding", 0.2, 0.8), fx("ding", 0.4, 0.8), fx("crash", 0.5, 0.7)]), Q("f4", "fight", 1.1, jolt(cam(960, 440, 1500, 900), 26, 1.1), [fx("whoosh", 0, 0.8), fx("crash", 0.6, 1)]), Q("f5", "fight", 1.3, jolt(cam(960, 480, 1500, 1000), 26, 1.3), [fx("whoosh", 0, 0.9), fx("crash", 0.7, 1)]),
  L("c02", "pile", cam(960, 520, 1300, 860), 0.2, 0.1, 1), L("z08", "pile", { ...cam(960, 500, 900, 600), push: 1.15 }, 0.1, 0.3, 2),
  L("d05", "hush", one(ST.d, 1.1), 0.3, 0.1), L("r09", "hush", one(ST.r), 0.1, 0.2, 1), L("d06", "hush", one(ST.d, 1.15), 0.2, 0.3),
  Q("cut", "cut", 2.8, { ...cam(960, 440, 1000, 620), push: 1.2 }, [fx("buzz", 0.4, 0.7), fx("buzz", 1.4, 0.7), fx("coo", 2.2, 0.7)]), L("z09", "hair", { ...bird, push: 1.12 }, 0.7, 0.2, 0, [fx("sleighbells", 0, 0.4), fx("ding", 0, 0.5)]), L("g04", "hush", one(ST.g), 0.1, 0.05), L("r10", "hush", one(ST.r), 0.05, 0.2, 2),
  L("z10", "hair", bird, 0.2, 0.05), L("d07", "hush", one(ST.d), 0.05, 0.05), L("z11", "hair", { ...bird, push: 1.12 }, 0.4, 0.4, 1), L("r11", "hush", { ...one(ST.r), snap: { at: 0.1, to: 1.2 } }, 0.2, 0.3, 2, [fx("slam", 0.1, 0.6)]),
  L("r12", "home", { ...cam(520, 575, 900, 540), push: 1.15 }, 0.4, 0.2), L("v05", "home", one(760), 0.1, 0.3, 1), L("d08", "home", { ...one(1080), push: 1.2 }, 0.1, 0.05, 0, [fx("buzz", 0, 0.4)]), L("r13", "home", { ...cam(700, 560, 1200, 760, 760), snap: { at: 0, to: 1.12 } }, 0.05, 0.4),
  Q("achoo", "home", 1.5, jolt(cam(860, 540, 1400, 860), 40, 1.4), [fx("crash", 0, 1), fx("slam", 0.1, 1), fx("zap", 0.3, 0.9), fx("laugh_big", 0.8, 0.45)]),
  Q("endCard", "endCard", 4.8, flat, [fx("slam", 1.4, 0.7), fx("applause", 2.6, 0.45)]), Q("black", "black", 1, cam(0, 0, 100, 100)),
];
const bed = (name: string, from: string, to: string, vol = 0.12): Music => ({ name, from, to, vol, loop: true });
export const music: Music[] = [bed("bed", "r01", "g01"), { name: "theme", from: "title", to: "title", vol: 0.75 }, bed("night", "p01", "d04", 0.16), bed("chase", "sky", "zap", 0.2), bed("chase", "run", "x01", 0.22), bed("chase", "z05", "z06", 0.2), bed("jingle", "lunch", "lunch", 0.16), bed("chase", "r07", "z08", 0.26), bed("night", "d05", "cut", 0.2), bed("bed", "z10", "z11"), bed("bed", "r12", "v05", 0.1), { name: "theme", from: "endCard", to: "endCard", vol: 0.7 }];
export const wipes = ["r01", "title", "r12", "endCard"];
export const placed = place(beats, lines, voices);
export const totalFrames = placed.reduce((n, b) => n + b.frames, 0);
/** Stand-alone moments for posting: [name, first beat, last beat] */
export const clips = [["who-drew-this", "r05", "h02"], ["nine-episodes", "z05", "lunch"], ["he-has-no-guard", "z01", "g02"]] as const;
export const cues = cueList(placed, voices, music);
