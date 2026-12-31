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
const L = (line: string, scene: string, shot: Shot, lead0 = 0.2, tail0 = 0.35, laugh = 0, sfx: S[] = [], lead = lead0 > 0.45 ? lead0 * 0.85 : lead0 * 0.5, tail = tail0 * (laugh ? 0.75 : 0.45)): Beat => ({ id: line, scene, line, lead, tail, shot, sfx: laugh ? [...sfx, fx(laugh > 1 ? "laugh_big" : "laugh_small", lead + len(line) + 0.05, laugh > 1 ? 0.4 : 0.34)] : sfx });
const Q = (id: string, scene: string, dur: number, shot: Shot, sfx: S[] = []): Beat => ({ id, scene, dur, shot, sfx });
/** bird, Gerardo in the chair, Bcuz, Dez, Vince */
export const AT = { b: 330, c: 760, r: 1080, d: 1390, v: 1690 };
const bird: Shot = { ...cam(AT.b, 545, 700, 400, AT.b, 560), push: 1.08 }, flap = fx("flap", 0, 0.4), snap = (x: number): Shot => ({ ...one(x), snap: { at: 0.05, to: 1.15 } });
const manny = (push: number): Shot => ({ ...cam(AT.c, 540, 940, 500), push }), two: Shot = cam(900, 545, 1000, 580), room = (push = 1.04): Shot => ({ ...two, push });
/** A short hello: the client who will not look straight. */
export const beats: Beat[] = [
  Q("card", "card", 3.2, flat, [fx("whoosh", 0.1, 0.5), fx("slam", 0.7, 0.7), fx("ding", 1.5, 0.5)]),
  L("r01", "chair", room(), 0.5, 0.2, 0, [fx("bell", 0, 0.4)]), Q("look1", "chair", 1.1, room(), [fx("tick", 0.3, 0.6)]), L("m01", "chair", manny(1.06), 0.1, 0.3), L("r02", "chair", one(AT.r), 0.1, 0.3),
  Q("duck", "chair", 4.6, { ...cam(775, 570, 1100, 880), push: 1.04 }, [fx("whoosh", 0.2, 0.4), fx("tick", 0.8, 0.6), fx("whoosh", 1.5, 0.4), fx("tick", 2.0, 0.6), fx("whoosh", 2.7, 0.4), fx("tick", 3.1, 0.6), fx("laugh_small", 2.2, 0.36)]),
  L("r03", "chair", snap(AT.r), 0.1, 0.4), L("m02", "chair", manny(1.12), 1.0, 0.9, 0, [fx("crickets", 0, 0.5)]), L("r04", "chair", one(AT.r, 1.1), 0.5, 0.6, 2), L("b01", "chair", bird, 0.1, 0.5, 2, [flap]), Q("end", "chair", 3, { ...cam(925, 520, 1300, 640), push: 1.05 }, [fx("sproing", 0.4, 0.4), fx("coo", 1.7, 0.4), fx("laugh_big", 1.0, 0.4)]), Q("black", "black", 0.6, cam(0, 0, 100, 100)),
];
const bed = (from: string, to: string, name = "bed", vol = 0.11): Music => ({ name, from, to, vol, loop: true });
export const music: Music[] = [bed("card", "card", "cumbia", 0.4), bed("r01", "duck", "bed", 0.14)];
export const wipes = ["r01"];
export const placed = place(beats, lines, voices);
export const totalFrames = placed.reduce((n, b) => n + b.frames, 0);
/** Stand-alone moments for posting: [name, first beat, last beat] */
export const cues = cueList(placed, voices, music);
