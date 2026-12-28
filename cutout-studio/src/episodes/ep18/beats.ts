import { cueList, Music } from "../../engine/cues";
import { Beat, Line, place, Shot, Voices } from "../../engine/timeline";
import script from "./script.json";
import voicesJson from "./voices.json";

export const voices = voicesJson as Voices;
const lines: Line[] = script.lines;
export const len = (id: string) => voices[id].end - voices[id].start;
/** Made for the wide screen; the tall framing is only there because the camera asks for one. */
const cam = (x: number, y: number, w: number) => ({ wide: { x, y, w }, tall: { x, y, w: w * 0.62 } });
const one = (x: number, push = 1.04, w = 800): Shot => ({ ...cam(x, 580, w), push }), two = (x: number, w = 1080): Shot => ({ ...cam(x, 590, w), push: 1.03 }), room = (x = 960, w = 1720): Shot => cam(x, 520, w), flat = cam(0, 0, 1920);
type S = NonNullable<Beat["sfx"]>[number];
const fx = (name: string, at = 0, vol = 0.5): S => ({ name, at, vol });
/** One spoken line, one shot. The beat is named after the line; laugh 1 is a chuckle, 2 the full house. */
const L = (line: string, scene: string, shot: Shot, lead = 0.15, tail = 0.25, laugh = 0, sfx: S[] = []): Beat => ({ id: line, scene, line, lead, tail: tail + 0.1, shot, sfx: laugh ? [...sfx, fx(laugh > 1 ? "laugh_big" : "laugh_small", lead + len(line) + 0.05, laugh > 1 ? 0.4 : 0.34)] : sfx });
const Q = (id: string, scene: string, dur: number, shot: Shot, sfx: S[] = []): Beat => ({ id, scene, dur, shot, sfx });

/** The shop, and who stands where. */
export const AT = { b: 150, r: 520, c: 900, v: 1230, d: 1490, w: 1750, a: 1210 };
export const SC = { o: 420, r: 760, v: 1130, d: 1460 };
/** The chase, left to right: his car, the chair, the scooter. */
export const CH = { car: 330, r: 700, c: 1040, b: 1620 };

export const beats: Beat[] = [
  L("n01", "trailer", { ...cam(0, 0, 1700), push: 1.1 }, 0.7, 0.2, 0, [fx("slowmo", 0, 0.5)]),
  L("n02", "front", { ...cam(960, 420, 1900), push: 1.12 }, 0.3, 0.2, 0, [fx("slam", 0, 0.5)]),
  L("w01", "open", two(700, 1080), 0.5, 0.3, 0, [fx("bell", 0, 0.3)]), L("d01", "open", one(560), 0.4, 0.8, 2),
  Q("title", "title", 5.6, flat, [fx("slam", 4.6, 0.6)]),
  L("b01", "open", { ...cam(330, 580, 980), push: 1.08 }, 0.6, 0.3, 1, [fx("bell", 0, 0.7)]), L("r01", "open", one(AT.r), 0.1, 0.4, 1), L("b02", "open", one(AT.b)), L("v01", "open", one(AT.v)), L("b03", "open", one(AT.b, 1.1), 0.3, 0.6, 2),
  L("b04", "block", { ...cam(-90, 0, 1750), push: 1.05 }, 0.4, 0.2, 0, [fx("slam", 0.1), fx("slam", 0.5)]), L("d02", "open", one(AT.d), 0.1), L("b05", "block", { ...cam(440, -90, 1050), push: 1.1 }, 0.3, 0.6, 2, [fx("ding")]),
  L("b06", "open", one(AT.b, 1.1), 0.2, 0.2), L("r02", "open", one(AT.r, 1.1)), L("b07", "open", one(AT.b), 0.3, 0.7, 2),
  L("r03", "lease", two(1000, 1200), 0.5), L("v02", "lease", one(AT.v)), L("d03", "lease", one(AT.d), 0.2, 0.4, 1), L("r04", "lease", one(AT.r), 0.1), L("v03", "doc", { ...cam(20, 130, 860), push: 1.3 }, 0.2, 0.7, 0, [fx("paper"), fx("coo", 2.4, 0.4)]),
  L("r05", "lease", one(AT.r, 1.12), 0.2, 0.3), L("g01", "sit", one(AT.c), 0.6, 0.4, 0, [fx("slam", 0.05, 0.5)]), L("r06", "sit", two(710), 0.1, 0.8, 2),
  L("n03", "night", { ...room(960, 1800), push: 1.08 }, 0.5, 0.3, 0, [fx("crickets", 0, 0.4)]), L("g02", "night", one(AT.c), 0.4, 0.2), L("r07", "night", one(AT.r), 0.1, 0.1), L("g03", "night", one(AT.c, 1.1), 0.3, 0.8, 2),
  L("b08", "alley", { ...cam(940, 575, 1050), push: 1.05 }, 0.6), L("v04", "alley", one(760)), L("b09", "alley", one(1110)), L("v05", "alley", one(760)), L("b10", "alley", one(1110, 1.12), 0.4, 0.5, 1, [fx("zap", 0, 0.12)]), L("v06", "alley", { ...one(760), push: 1.15 }, 0.9, 0.5, 2),
  L("d04", "alley", one(760), 0.2, 0.1), L("b11", "alley", one(1110), 0.1, 0.1), L("d05", "alley", cam(900, 575, 1100), 0.1, 0.7, 2, [fx("whoosh", 0.2)]),
  L("r08", "sat", one(AT.r, 1.12), 0.4, 0.6, 2), L("a01", "sat", two(1010, 1000), 0.3, 0.2), L("r09", "sat", one(AT.r), 0.1, 0.3, 1, [fx("coo", 0, 0.5)]), L("a02", "sat", one(AT.a), 0.1, 0.3),
  L("o01", "scalp", { ...cam(900, 470, 1750), push: 1.1 }, 0.8, 0.4, 1, [fx("ding", 0.1)]), L("r10", "scalp", one(SC.r)), L("o02", "scalp", one(SC.o, 1.1), 0.2, 0.7, 2), L("r11", "scalp", two(950, 1000)), L("v07", "scalp", one(SC.v), 0.3, 0.5, 2), L("r12", "scalp", one(SC.r)), L("v08", "scalp", one(SC.v, 1.12), 0.3, 0.8, 1, [fx("crickets", 1, 0.3)]),
  L("d06", "scalp", one(SC.d), 0.3, 0.1), L("r13", "tip", { ...cam(0, 0, 1350), push: 1.08 }, 0.3, 0.2, 0, [fx("ding")]), L("d07", "tip", { ...cam(0, 60, 1100), push: 1.1 }, 0.1, 0.3, 1), L("o03", "scalp", cam(900, 500, 1600), 0.5, 1.0, 2, [fx("siren", 0, 0.3)]),
  L("r14", "scalp", one(SC.r, 1.1), 0.2, 0.3), L("v09", "scalp", one(SC.v), 0.3, 0.1), L("d08", "scalp", one(SC.d), 0.1, 0.4, 1), L("o04", "scalp", { ...one(SC.o), snap: { at: 0.1, to: 1.15 } }, 0.5, 0.7, 2, [fx("sproing", 0.1)]),
  L("n04", "front", { ...cam(960, 420, 1900), push: 1.1 }, 0.4, 0.2, 0, [fx("crickets", 0, 0.4)]), L("a03", "late", one(AT.a), 0.2, 0.2), L("r15", "late", two(710), 0.7, 0.4), L("a04", "late", one(AT.a), 0.1, 0.5, 2), L("r16", "late", one(AT.r, 1.1), 0.3, 0.2), L("o05", "late", one(1570), 0.4, 0.6, 1, [fx("whir", 0, 0.4)]), L("r17", "late", one(AT.r, 1.12), 0.4, 0.4),
  L("b12", "cool", cam(560, 580, 1250), 0.7, 0.3, 2, [fx("bell", 0, 0.7)]), L("r18", "cool", one(AT.r), 0.2, 0.3), L("b13", "cool", one(AT.b), 0.2, 0.2), L("c01", "cool", { ...cam(AT.c + 30, 585, 860), push: 1.1 }, 0.6, 0.6, 2, [fx("sproing", 0.3)]), L("b14", "cool", one(AT.b), 0.1, 0.1), L("r19", "cool", one(AT.r), 0.3, 0.7, 2),
  L("g04", "cool", { ...one(AT.c + 30), snap: { at: 0.05, to: 1.12 } }, 0.2, 0.3), L("a05", "cool", one(AT.a), 0.1, 0.2), L("g05", "cool", one(AT.c, 1.1), 0.1, 0.5, 1),
  L("b15", "cool", one(AT.b, 1.12), 0.2, 0.3), L("r20", "stolen", one(AT.r), 0.7, 0.2, 0, [fx("whoosh"), fx("crash", 0.4)]), L("c02", "stolen", one(AT.c + 30), 0.1, 0.2),
  L("n05", "chase", { ...cam(1000, 590, 2050), push: 1.05 }, 0.8, 1.2, 2, [fx("siren", 0, 0.12)]), Q("granny", "chase", 2.6, cam(1040, 670, 1500), [fx("step", 0.2), fx("step", 0.8), fx("step", 1.4), fx("laugh_big", 1.2, 0.4)]),
  L("b16", "chase", one(CH.b), 0.4, 0.2), L("r21", "chase", one(CH.r - 20), 0.3, 0.6, 1), L("r22", "chase", cam(720, 560, 1150), 0.3, 0.2), L("r23", "chase", cam(930, 570, 860), 0.2, 0.3, 0, [fx("buzz", 0, 0.4)]), L("g06", "chase", { ...one(CH.c), push: 1.2 }, 0.3, 0.3), L("b17", "chase", { ...one(CH.b), push: 1.1 }, 0.9, 0.7, 2, [fx("rain", 0, 0.5)]),
  Q("fried", "chase", 1.6, cam(CH.b, 640, 1050), [fx("zap", 0.1, 0.8), fx("crash", 0.8, 0.6), fx("powerdown", 1.0, 0.5)]),
  L("o06", "midnight", { ...cam(1040, 560, 1300), push: 1.06 }, 0.6, 0.4, 0, [fx("ding"), fx("ding", 0.35)]), L("d09", "midnight", cam(1010, 520, 1750), 0.1, 1.4, 0, [fx("applause", 0.4, 0.6)]),
  L("r24", "end", { ...cam(560, 575, 960), push: 1.12 }, 0.8, 0.3, 1), L("a06", "end", two(1090, 1050), 0.2, 0.7, 2), L("b18", "end", one(AT.b), 0.4, 0.2, 0, [fx("bell", 0, 0.7)]), L("v10", "doc", { ...cam(60, 170, 620), push: 1.12 }, 0.2, 0.5, 0, [fx("paper")]),
  Q("bird", "end", 2.6, { ...cam(AT.c, 500, 800), push: 1.25 }, [fx("coo", 0.7, 0.9), fx("slam", 0.1, 0.4), fx("laugh_big", 1.5, 0.4)]), L("r25", "end", one(AT.r), 0.2, 0.2, 0), L("d10", "end", one(1700), 0.5, 0.2, 1, [fx("coo", 0, 0.7)]), L("r26", "end", one(AT.r), 0.1, 0.1), L("d11", "end", one(1700), 0.6, 0.4, 0, [fx("coo", 0, 0.8)]), L("r27", "end", { ...cam(720, 560, 1200), push: 1.1 }, 0.5, 0.9, 2),
  Q("endCard", "endCard", 6.2, flat, [fx("slam", 1.4, 0.7), fx("applause", 3.4, 0.45)]), Q("black", "black", 1, cam(0, 0, 100)),
];
const bed = (name: string, from: string, to: string, vol = 0.12): Music => ({ name, from, to, vol, loop: true });
export const music: Music[] = [bed("night", "n01", "n02", 0.26), { name: "theme", from: "title", to: "title", vol: 0.75 }, bed("bed", "r01", "b03"), bed("chase", "r03", "r06", 0.1), bed("night", "n03", "g03", 0.18), bed("bed", "b08", "d05", 0.11), bed("jingle", "o01", "v08", 0.06), bed("night", "n04", "r17", 0.2), bed("bed", "r18", "b14", 0.1), bed("chase", "n05", "g06", 0.17), bed("bed", "r24", "b18", 0.1), { name: "theme", from: "endCard", to: "endCard", vol: 0.7 }];
export const wipes = ["title", "b01", "n03", "b08", "r08", "o01", "n04", "n05", "r24", "endCard"];
export const placed = place(beats, lines, voices);
export const totalFrames = placed.reduce((n, b) => n + b.frames, 0);
/** Stand-alone moments for posting: [name, first beat, last beat] */
export const clips = [] as [string, string, string][];
export const cues = cueList(placed, voices, music);
