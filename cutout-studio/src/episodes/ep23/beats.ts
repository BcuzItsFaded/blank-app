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
export const AT = { b: 330, v: 760, r: 1080, d: 1390, c: 460 };
const bird: Shot = { ...cam(AT.b, 545, 700, 400, AT.b, 560), push: 1.08 }, flap = fx("flap", 0, 0.4);

export const beats: Beat[] = [
  Q("walk", "one", 2.2, cam(960, 560, 1650, 900, 820), [fx("bell", 0.1, 0.5), fx("step", 0.5, 0.4), fx("step", 1.0, 0.4), fx("step", 1.5, 0.4)]), L("v01", "one", one(AT.v), 0.1, 0.3), L("r01", "one", one(AT.r), 0.1, 0.2), L("v02", "one", one(AT.v), 0.2, 0.4), Q("down", "one", 1.5, { ...cam(AT.d, 575, 800, 460), push: 1.12 }, [fx("powerdown", 0.1, 0.4), fx("tick", 0.8, 0.8)]), L("d01", "one", one(AT.d), 0.2, 0.7, 2), L("b01", "one", bird, 0.3, 0.6, 1, [flap]),
  Q("title", "title", 5.4, flat, [fx("slam", 4.6, 0.6)]),
  Q("sweep", "two", 2.4, cam(920, 560, 1300, 760, AT.v), [fx("paper", 0.1, 0.5), fx("paper", 0.6, 0.5), fx("slowmo", 1.2, 0.5), fx("sproing", 1.4, 0.7)]), L("v03", "two", { ...one(AT.v), snap: { at: 0.05, to: 1.2 } }, 0.3, 0.3, 1), L("r02", "two", one(AT.r), 0.1, 0.2), L("v04", "two", one(AT.v), 0.3, 0.6, 2, [fx("whoosh", 0, 0.5)]), L("d02", "two", { ...one(AT.d), push: 1.08 }, 0.2, 0.4, 2), L("b02", "two", bird, 0.2, 0.7, 1, [flap, fx("ding", 0.1, 0.5)]),
  L("c01", "three", cam(610, 570, 1050, 660, 600), 0.7, 0.2, 0, [fx("bell", 0, 0.5)]), L("v05", "three", one(AT.v), 0.5, 0.4), L("c02", "three", one(AT.c), 0.1, 0.4), L("d03", "three", one(AT.d), 0.2, 0.4, 2), L("r03", "three", { ...one(AT.r), snap: { at: 0.05, to: 1.15 } }, 0.1, 0.7),
  L("v06", "four", cam(1080, 570, 1200, 720, 1080), 0.6, 0.2, 0, [fx("whoosh", 0, 0.4)]), L("d04", "four", one(1390), 0.1, 0.2), L("v07", "four", one(1080), 0.1, 0.2), L("d05", "four", one(1390, 1.1), 0.4, 0.4, 2), Q("think", "four", 1.7, { ...cam(1080, 560, 760, 440), push: 1.15 }, [fx("tick", 0.2, 0.7), fx("tick", 0.6, 0.7), fx("tick", 1.0, 0.7), fx("powerdown", 1.2, 0.5)]), L("v08", "four", one(1080, 1.1), 0.1, 0.6, 2), L("b03", "four", bird, 0.2, 0.3, 0, [flap]), L("v09", "four", { ...one(1080), shake: { at: 0.2, for: 0.5, amount: 8 } }, 0.2, 0.7, 2),
  L("r04", "five", { ...one(AT.r), push: 1.12 }, 0.4, 0.3, 0, [fx("paper", 0.1, 0.6)]), L("v10", "five", { ...one(AT.v), snap: { at: 0.05, to: 1.15 } }, 0.15, 0.4, 1), L("d06", "five", one(AT.d), 0.2, 0.4, 1), L("v11", "five", one(AT.v), 0.1, 0.2), L("b04", "five", bird, 0.3, 0.8, 2, [flap]),
  Q("ring", "six", 1.6, cam(960, 560, 1500, 860, 880), [fx("vibrate", 0.1, 0.8), fx("ding", 0.3, 0.6), fx("vibrate", 0.9, 0.8)]), L("v12", "six", one(AT.v), 0.2, 0.2), L("w01", "home", { ...cam(960, 575, 1000, 520, 960), push: 1.05 }, 0.3, 0.2), L("v13", "six", one(AT.v), 0.2, 0.2), Q("silence", "six", 2.8, { ...cam(960, 560, 1500, 860, 1000), push: 1.12 }, [fx("crickets", 0.2, 0.7)]), L("w02", "home", { ...cam(960, 575, 850, 460), push: 1.08 }, 0.3, 0.4, 1), L("v14", "six", one(AT.v, 1.1), 0.4, 0.3), L("d07", "six", { ...one(AT.d), snap: { at: 0.05, to: 1.2 } }, 0.1, 0.4, 1, [fx("slam", 0, 0.4)]), L("b05", "six", bird, 0.2, 0.8, 2, [flap]),
  Q("aprons", "seven", 2.0, { ...cam(AT.v, 640, 950, 540, AT.v, 620), push: 1.08 }, [fx("paper", 0.1, 0.7), fx("paper", 0.6, 0.7), fx("paper", 1.1, 0.7), fx("ding", 1.5, 0.5)]), L("r05", "seven", one(AT.r), 0.2, 0.2), L("v15", "seven", cam(AT.v, 600, 850, 500, AT.v, 600), 0.2, 0.4), L("k01", "seven", cam(610, 570, 1050, 660, 600), 0.8, 0.2, 0, [fx("bell", 0, 0.5)]), L("v16", "seven", one(AT.v), 0.1, 0.2), L("k02", "seven", one(AT.c, 1.1), 0.2, 0.3, 2), Q("fall", "seven", 2.0, cam(1480, 660, 1150, 700, 1600, 640), [fx("sproing", 0.2, 0.4), fx("crash", 0.7, 0.6), fx("laugh_big", 0.9, 0.4)]), L("b06", "seven", bird, 0.2, 0.8, 2, [flap, fx("applause", 0.8, 0.3)]),
  Q("sunset", "eight", 1.8, cam(860, 560, 1650, 900, 940), []), L("v17", "eight", one(AT.v), 0.2, 0.3), L("r06", "eight", one(AT.r), 0.2, 0.6, 1), L("d08", "eight", cam(520, 560, 900, 560, 470), 0.5, 0.9, 0, [fx("crickets", 1.6, 0.3)]), L("b07", "eight", { ...cam(AT.b, 540, 860, 480, AT.b + 10, 550), push: 1.1 }, 1.1, 0.7, 2, [fx("slam", 0.05, 0.5), flap, fx("ding", 0.5, 0.6)]), L("r07", "eight", { ...one(AT.r), snap: { at: 0.05, to: 1.15 } }, 0.3, 0.25),
  Q("freeze", "eight", 2.2, { ...cam(700, 560, 1500, 960, 690) }, [fx("zap", 0, 0.4), fx("laugh_big", 0.3, 0.45)]),
  Q("endCard", "endCard", 5, flat, [fx("slam", 1.4, 0.7), fx("applause", 3, 0.45)]), Q("black", "black", 1, cam(0, 0, 100, 100)),
];
const bed = (from: string, to: string, name = "bed", vol = 0.11): Music => ({ name, from, to, vol, loop: true });
export const music: Music[] = [bed("walk", "v02"), { name: "theme", from: "title", to: "title", vol: 0.75 }, bed("sweep", "sweep"), bed("d02", "d03"), bed("v06", "d05"), bed("b03", "v09"), bed("r04", "r04", "night", 0.2), bed("d06", "b04"), bed("v12", "v13"), bed("aprons", "k02"), bed("sunset", "d08", "night", 0.16), bed("b07", "b07", "cumbia", 0.16), { name: "theme", from: "freeze", to: "endCard", vol: 0.7 }];
export const wipes = ["title", "sweep", "c01", "v06", "r04", "ring", "aprons", "sunset", "endCard"];
export const placed = place(beats, lines, voices);
export const totalFrames = placed.reduce((n, b) => n + b.frames, 0);
/** Stand-alone moments for posting: [name, first beat, last beat] */
export const clips = [["your-front-got-promoted", "sweep", "b02"], ["the-wife-calls", "ring", "b05"], ["congratulations-vince", "aprons", "b06"]] as const;
export const cues = cueList(placed, voices, music);
