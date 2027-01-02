import { cueList, Music } from "../../engine/cues";
import { Beat, Line, place, Shot, Voices } from "../../engine/timeline";
import script from "./script.json";
import voicesJson from "./voices.json";

export const voices = voicesJson as Voices;
const lines: Line[] = script.lines;
export const len = (id: string) => voices[id].end - voices[id].start;
const cam = (x: number, y: number, w: number, tw: number, tx = x, ty = y) => ({ wide: { x, y, w }, tall: { x: tx, y: ty, w: tw } });
const one = (x: number, push = 1.05): Shot => ({ ...cam(x, 575, 800, 460), push }), flat = cam(0, 0, 1920, 1080);
/** Tyler is shorter than everybody. */
const kid = (x: number, push = 1.06): Shot => ({ ...cam(x, 620, 760, 440), push }), snap = (s: Shot): Shot => ({ ...s, snap: { at: 0.05, to: 1.15 } });
const wide = (x = 960, w = 1760, tw = 1000, tx = x, push = 1.04): Shot => ({ ...cam(x, 560, w, tw, tx), push });
type S = NonNullable<Beat["sfx"]>[number];
const fx = (name: string, at = 0, vol = 0.5): S => ({ name, at, vol });
/** Talking speed: people finish, somebody blinks, then the next one starts. Jokes get silence after them. */
const L = (line: string, scene: string, shot: Shot, lead0 = 0.35, tail = 0.4, laugh = 0, sfx: S[] = [], lead = lead0 > 0.8 ? lead0 : lead0 * 0.7): Beat => ({ id: line, scene, line, lead, tail: laugh ? tail + 0.2 : tail * 0.65, shot, sfx: laugh ? [...sfx, fx(laugh === 2 ? "laugh_big" : "laugh_small", lead + len(line) + 0.12, laugh === 2 ? 0.45 : 0.35)] : sfx });
const Q = (id: string, scene: string, dur: number, shot: Shot, sfx: S[] = []): Beat => ({ id, scene, dur, shot, sfx });
export const AT = { b: 330, t: 590, c: 800, r: 1120, d: 1420, v: 1710, g: 470 };
const bird: Shot = { ...cam(210, 545, 700, 400, 210, 560), push: 1.08 };
/** Mom, Tyler in the chair, Dad. */
export const FAM = { m: 500, d: 1110 };
const fam = (push = 1.04): Shot => ({ ...cam(805, 575, 1160, 760), push });

export const beats: Beat[] = [
  Q("enter", "order", 1.9, wide(800, 1500, 900, 660), [fx("bell", 0.05, 0.6), fx("slam", 1.45, 0.8)]),
  L("t1", "order", kid(AT.t), 0.3, 0.5), L("k1", "order", one(AT.r), 0.5, 0.4), L("b1", "order", bird, 0.3, 0.7, 2, [fx("flap", 0, 0.4)]),
  L("t2", "order", kid(AT.t, 1.1), 0.6, 0.4), L("t3", "order", kid(AT.t, 1.14), 0.2, 0.6), Q("silence", "order", 2, wide(900, 1500, 900, 760), [fx("crickets", 0.1, 0.6)]), L("k2", "order", one(AT.r, 1.1), 0.2, 0.7, 2),
  Q("title", "title", 5.4, flat, [fx("slam", 4.6, 0.6)]),
  L("v1", "cut", one(AT.v), 0.7, 0.4, 0, [fx("buzz_cut", 0, 0.4)]), L("t4", "cut", kid(AT.c), 0.6, 0.7, 2), L("d1", "cut", one(AT.d), 0.4, 0.3), L("k3", "cut", one(AT.r, 1.1), 0.9, 0.7, 2, [fx("pop", 0.25, 0.6)]),
  L("g1", "cut", one(AT.g), 0.5, 0.3), L("k4", "cut", one(AT.r), 0.2, 0.2), L("g2", "cut", one(AT.g, 1.14), 0.6, 0.7, 2),
  Q("allcut", "allcut", 3, { ...wide(900, 1500, 900, 800), shake: { at: 0.1, for: 2.4, amount: 8 } }, [fx("buzz_cut", 0, 0.8), fx("buzz_cut", 0.9, 0.8), fx("buzz_cut", 1.8, 0.8), fx("crash", 2.2, 0.5)]),
  Q("mirror", "spoon", 2.4, kid(AT.c, 1.14), [fx("sproing", 0.2, 0.6), fx("slowmo", 0.4, 0.4)]), L("t5", "spoon", kid(AT.c, 1.18), 0.4, 0.9, 1),
  Q("burst", "parents", 2, wide(805, 1500, 900), [fx("slam", 0.05, 0.9), fx("slam", 0.4, 0.9), fx("bell", 0.1, 0.5)]),
  L("m1", "parents", one(FAM.m, 1.06), 0.2, 0.2), L("p1", "parents", one(FAM.d, 1.06), 0.1, 0.2), L("m2", "parents", snap(one(FAM.m)), 0.1, 0.5, 2),
  Q("see", "parents", 2.2, fam(1.08), [fx("tick", 0.4, 0.6), fx("tick", 1.1, 0.6)]), L("p2", "parents", one(FAM.d, 1.12), 0.3, 0.6), L("m3", "parents", one(FAM.m, 1.14), 0.7, 0.7, 1), L("t6", "parents", kid(AT.c, 1.16), 0.4, 0.9, 2),
  Q("morning", "line", 3.2, { ...flat, push: 1.07 }, [fx("whoosh", 0, 0.5), fx("applause", 0.6, 0.35)]),
  L("d2", "viral", one(AT.d), 0.5, 0.4), L("k5", "viral", snap(one(AT.r)), 0.1, 0.7, 2, [fx("bell", 0, 0.5)]), L("r1", "viral", one(460, 1.1), 0.5, 0.7, 1), L("t7", "viral", kid(AT.c, 1.1), 0.4, 0.4), L("k6", "viral", one(AT.r, 1.1), 0.3, 0.7, 2),
  Q("ring", "family", 2.1, wide(805, 1500, 900), [fx("slam", 0.05, 0.7), fx("pop", 0.9, 0.7)]), L("x1", "family", one(FAM.m, 1.08), 0.2, 0.15), L("x2", "family", fam(), 0.05, 0.4), L("t8", "family", kid(AT.c, 1.1), 0.3, 0.4),
  Q("off", "family", 1.5, fam(1.02), [fx("powerdown", 0.1, 0.6)]), L("p3", "family", one(FAM.d, 1.1), 0.2, 0.2), L("m4", "family", one(FAM.m, 1.1), 0.1, 0.3), L("x3", "family", fam(1.1), 0.5, 0.9, 2, [fx("pop", 0.15, 0.8)]),
  L("t9", "alone", kid(AT.c, 1.14), 1.4, 1.1, 0, [fx("crickets", 0.1, 0.35)]), L("n1", "alone", one(470, 1.08), 0.4, 0.4, 0, [fx("bell", 0, 0.4)]),
  Q("look", "alone", 3.4, one(AT.r, 1.2), [fx("tick", 0.6, 0.6), fx("tick", 1.5, 0.6), fx("tick", 2.4, 0.6)]), L("b2", "alone", bird, 0.2, 0.5), L("k7", "alone", one(AT.r, 1.24), 1.1, 0.8),
  Q("goodcut", "good", 2.6, wide(900, 1500, 900, 800), [fx("buzz_cut", 0.1, 0.7), fx("buzz_cut", 1.1, 0.6), fx("pop", 2.2, 0.8)]), L("v2", "good", one(AT.v, 1.1), 0.9, 0.4), L("d3", "good", one(AT.d, 1.08), 0.5, 0.8, 2),
  L("m5", "end", one(FAM.m, 1.08), 1.2, 0.5), L("p4", "end", one(FAM.d, 1.08), 0.5, 0.9), Q("hands", "end", 1.9, fam(1.12), [fx("bell", 0.3, 0.3)]),
  L("m6", "end", one(FAM.m, 1.14), 0.3, 0.2), L("p5", "end", snap(one(FAM.d)), 0.05, 0.6, 2), L("t10", "end", kid(AT.c, 1.14), 1.2, 0.7), L("k8", "end", one(AT.r, 1.06), 0.3, 0.3), L("t11", "end", kid(AT.c, 1.1), 0.2, 0.3), L("k9", "end", one(AT.r, 1.14), 0.6, 0.9, 2),
  Q("copIn", "cop", 2.1, wide(700, 1300, 800, 560), [fx("bell", 0.05, 0.6)]), L("c1", "cop", one(470, 1.1), 0.4, 0.7, 1), L("g3", "cop", one(860, 1.16), 1.1, 1.3, 2, [fx("applause", 1.6, 0.35)]),
  Q("endCard", "endCard", 5, flat, [fx("slam", 1.4, 0.7), fx("applause", 2.6, 0.45)]), Q("black", "black", 1, cam(0, 0, 100, 100)),
];
const bed = (from: string, to: string, name = "bed", vol = 0.11): Music => ({ name, from, to, vol, loop: true });
export const music: Music[] = [bed("enter", "k2"), { name: "theme", from: "title", to: "title", vol: 0.75 }, bed("v1", "g2", "cumbia", 0.13), bed("allcut", "allcut", "chase", 0.24), bed("mirror", "t5", "night", 0.16), bed("burst", "t6", "chase", 0.14), bed("d2", "k6", "cumbia", 0.13), bed("ring", "x3"), bed("t9", "k7", "night", 0.2), bed("goodcut", "d3"), bed("m5", "k9", "night", 0.16), bed("copIn", "g3"), { name: "theme", from: "endCard", to: "endCard", vol: 0.6 }];
export const wipes = ["title", "burst", "morning", "t9", "endCard"];
export const placed = place(beats, lines, voices);
export const totalFrames = placed.reduce((n, b) => n + b.frames, 0);
/** Stand-alone moments for posting: [name, first beat, last beat] */
export const clips = [["worst-haircut-order", "enter", "k2"], ["on-purpose", "g1", "g2"], ["lets-sue-them", "burst", "t6"], ["broccoli-family", "ring", "x3"], ["give-me-the-gus", "copIn", "g3"]] as const;
export const cues = cueList(placed, voices, music);
