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
/** Our shop: bird, client, Bcuz, Dez, Vince. */
export const AT = { b: 330, c: 760, r: 1080, d: 1390, v: 1690 };
/** Manny's: client, Bcuz, Manny, restroom door; then the search party. */
export const MA = { c: 480, r: 800, m: 1130, door: 1535, d: 170, g: -90, v: -350 };
const bird: Shot = { ...cam(AT.b, 545, 700, 400, AT.b, 560), push: 1.08 }, flap = fx("flap", 0, 0.4), snap = (x: number): Shot => ({ ...one(x), snap: { at: 0.05, to: 1.15 } });
const manny = (push = 1.05): Shot => ({ ...cam(MA.m, 510, 1000, 530), push }), both = (push = 1.04): Shot => ({ ...cam(960, 545, 1150, 660), push });
const steps = (from: number, to: number) => { const o: S[] = []; for (let a = from; a < to; a += 0.2) o.push(fx("step", a, 0.55)); return o; };

export const beats: Beat[] = [
  L("r01", "shop", { ...cam(1000, 570, 1300, 700, 930), push: 1.04 }, 0.5, 0.3, 0, [fx("buzz", 0, 0.35), fx("bell", 0, 0.3)]), Q("phone", "phone", 1.9, { ...flat, push: 1.06 }, [fx("vibrate", 0.05, 0.7), fx("pop", 0.35, 0.6), fx("pop", 0.85, 0.7), fx("slam", 0.9, 0.5)]),
  L("r02", "shop", one(AT.r, 1.12), 0.3, 0.3), L("r03", "shop", snap(AT.r), 0.05, 0.1), Q("window", "ours", 2.2, { ...cam(300, 640, 1250, 860, 150, 640), push: 1.04 }, [fx("squelch", 0.2, 0.6), fx("pop", 0.8, 0.7), fx("slam", 1.1, 0.6), ...steps(1.3, 2.2)]),
  Q("title", "title", 5.4, flat, [fx("slam", 4.6, 0.6)]),
  Q("arrive", "theirs", 1.8, { ...cam(960, 560, 1700, 1000, 960, 560), push: 1.05 }, [...steps(0, 1.3), fx("bell", 1.4, 0.5)]),
  L("m01", "mshop", manny(1.08), 0.5, 0.3, 0, [fx("slam", 0.02, 0.5)]), L("r04", "mshop", one(MA.r), 0.2, 0.2), L("m02", "mshop", manny(1.04), 0.3, 0.2), L("r05", "mshop", one(MA.r, 1.1), 0.5, 0.8, 2),
  L("r06", "shop", one(AT.r), 0.2, 0.05, 0, [fx("buzz", 0, 0.4)]), L("r07", "mshop", one(MA.r), 0.2, 0.05, 0, [fx("buzz", 0, 0.4)]),
  Q("split", "split", 4.6, flat, [...[0.1, 0.9, 1.6, 2.2, 2.7, 3.1, 3.5, 3.8, 4.1].map((a) => fx("whoosh", a, 0.5)), ...[0.4, 1.2, 1.8, 2.4, 2.9, 3.3].map((a) => fx("ding", a, 0.4)), fx("buzz", 0.2, 0.3), fx("buzz", 1.8, 0.3), fx("crash", 4.1, 0.5)]),
  L("v01", "wonder", one(AT.v), 0.4, 0.3), L("d01", "wonder", one(AT.d), 0.1, 0.2), L("v02", "wonder", one(AT.v, 1.08), 0.5, 0.6, 2), L("b01", "wonder", bird, 0.1, 0.5, 1, [flap]),
  L("m03", "gift", both(), 0.9, 0.2, 0, [fx("paper", 0.3, 0.8)]), L("r08", "gift", snap(MA.r), 0.05, 0.2), L("m04", "gift", manny(1.08), 0.4, 0.8, 2),
  Q("glove", "doctor", 1.7, { ...cam(1240, 565, 1050, 680), push: 1.05 }, [fx("sproing", 0.7, 0.4), fx("rip", 0.95, 0.35), fx("pop", 1.1, 0.9)]), L("g01", "doctor", one(AT.d), 0.1, 0.2), L("d02", "doctor", one(AT.v), 0.1, 0.2), L("g02", "doctor", one(AT.d, 1.14), 0.6, 0.5, 2, [fx("slowmo", 0, 0.3)]), L("r09", "doctor", snap(AT.r), 0.05, 0.05),
  Q("chase", "run", 3, { ...cam(850, 610, 1900, 1150, 850, 610) }, [fx("slam", 0, 0.6), ...steps(0.1, 2.9), fx("whir", 0.1, 0.3)]),
  Q("burst", "truth", 1.2, { ...cam(480, 560, 1900, 1080, 420) }, [fx("slam", 0.05, 0.8), fx("bell", 0.1, 0.5), fx("crash", 0.3, 0.5)]), L("m05", "truth", manny(1.05), 0.3, 0.2), L("d03", "truth", snap(MA.d), 0.05, 0.3), L("r10", "truth", one(MA.r), 0.4, 0.2), L("r11", "truth", one(MA.r, 1.08), 0.05, 0.5),
  L("m06", "truth", manny(1.1), 1.3, 0.2, 0, [fx("crickets", 0, 0.45)]), L("r12", "truth", one(MA.r), 0.1, 0.4), L("m07", "truth", manny(1.14), 0.6, 0.5),
  Q("turn", "truth", 1.7, { ...cam(960, 550, 1300, 760, 960) }, [fx("tick", 0.4, 0.6), fx("tick", 0.8, 0.6), fx("tick", 1.2, 0.6)]), Q("flush", "truth", 3.4, { ...cam(MA.door, 560, 950, 560), push: 1.06 }, [fx("flush", 0, 0.9), fx("squelch", 2.5, 0.5), fx("slam", 2.6, 0.6)]),
  L("x01", "truth", { ...cam(MA.door, 590, 780, 460), push: 1.05 }, 0.5, 0.5, 2), Q("faint", "truth", 2.2, { ...cam(850, 565, 1900, 1400, 1000) }, [fx("whoosh", 0.4, 0.4), fx("crash", 0.8, 0.7), fx("flap", 1.0, 0.5)]),
  Q("endCard", "endCard", 5, flat, [fx("slam", 1.4, 0.7), fx("flush", 2.2, 0.35), fx("applause", 3, 0.45)]), Q("black", "black", 1, cam(0, 0, 100, 100)),
];
const bed = (from: string, to: string, name = "bed", vol = 0.11): Music => ({ name, from, to, vol, loop: true });
export const music: Music[] = [bed("r01", "r01"), bed("window", "window", "chase", 0.3), { name: "theme", from: "title", to: "title", vol: 0.75 }, bed("arrive", "arrive", "chase", 0.3), bed("m01", "r05"), bed("r06", "split", "cumbia", 0.26), bed("v01", "b01"), bed("m03", "m04"), bed("glove", "g02", "night", 0.18), bed("chase", "chase", "chase", 0.42), bed("m05", "r11"), { name: "theme", from: "endCard", to: "endCard", vol: 0.6 }];
export const wipes = ["title", "m01", "v01", "m03", "glove", "endCard"];
export const placed = place(beats, lines, voices);
export const totalFrames = placed.reduce((n, b) => n + b.frames, 0);
/** Stand-alone moments for posting: [name, first beat, last beat] */
export const clips = [["who-clogged-my-toilet", "m06", "faint"], ["bend-over", "glove", "chase"], ["six-times", "v01", "m04"]] as const;
export const cues = cueList(placed, voices, music);
