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
/** Talking speed: people finish, somebody blinks, then the next one starts. Jokes get silence after them. */
const L = (line: string, scene: string, shot: Shot, lead0 = 0.35, tail = 0.4, laugh = 0, sfx: S[] = [], lead = lead0 > 0.8 ? lead0 : lead0 * 0.7): Beat => ({ id: line, scene, line, lead, tail: laugh ? tail + 0.2 : tail * 0.65, shot, sfx: laugh ? [...sfx, fx(laugh === 2 ? "laugh_big" : "laugh_small", lead + len(line) + 0.12, laugh === 2 ? 0.45 : 0.35)] : sfx });
const Q = (id: string, scene: string, dur: number, shot: Shot, sfx: S[] = []): Beat => ({ id, scene, dur, shot, sfx });
/** Act one: bird, the wife, the chair, Bcuz, Dez, Vince. */
export const AT = { b: 330, w: 520, c: 800, r: 1100, d: 1400, v: 1690 };
/** The waiting area: girlfriend, wife (who scoots), Brenda, then whoever is panicking. */
export const WA = { e: 560, m: 830, mx: 900, c: 1170, g: 1440, v: 1740, d: 2000, r: 2260 };
const flap = fx("flap", 0, 0.4), snap = (x: number): Shot => ({ ...one(x), snap: { at: 0.05, to: 1.15 } });
const wide = (x = 1130, tx = x, push = 1.04, w = 1760, tw = 1000): Shot => ({ ...cam(x, 560, w, tw, tx, 560), push }), two = (push = 1.04): Shot => ({ ...cam(700, 570, 960, 620), push });
const bird: Shot = { ...cam(210, 545, 700, 400, 210, 560), push: 1.08 };

const girls = (push = 1.05): Shot => ({ ...cam(1040, 575, 900, 580), push }), knee = (push = 1.06): Shot => ({ ...cam(1310, 580, 900, 600), push });
export const beats: Beat[] = [
  L("k01", "plan", one(AT.c, 1.06), 0.8, 0.5, 0, [fx("buzz", 0, 0.35), fx("bell", 0, 0.25)]), L("r06", "plan", one(AT.r), 0.4, 0.4), L("k02", "plan", one(AT.c, 1.1), 0.6, 0.5, 2), L("d01", "plan", one(AT.d), 0.7, 0.6), L("k03", "plan", snap(AT.c), 0.15, 0.3), L("d02", "plan", one(AT.d, 1.08), 0.25, 0.4),
  Q("doors", "outside", 2.3, { ...flat, push: 1.05 }, [fx("whoosh", 0, 0.5), fx("slam", 1.05, 0.9), fx("slam", 1.4, 0.9)]), Q("title", "title", 5.4, flat, [fx("slam", 4.6, 0.6)]),
  L("k04", "plan", snap(AT.c), 0.15, 0.15), Q("wig", "hide", 2, one(AT.c, 1.1), [fx("whoosh", 0.05, 0.6), fx("plop", 0.5, 0.8), fx("pop", 0.9, 0.7), fx("bell", 1.6, 0.6)]),
  L("t01", "hide", one(AT.w, 1.06), 0.6, 0.4, 0, [fx("slam", 0.02, 0.4)]), L("r02", "hide", snap(AT.r), 0.2, 0.5), L("t02", "hide", one(AT.w), 0.6, 0.5), L("v01", "hide", one(AT.v, 1.06), 1, 0.5), L("t03", "hide", one(AT.w, 1.1), 1, 0.4), L("v02", "hide", one(AT.v, 1.2), 1.9, 1, 2, [fx("crickets", 0.2, 0.4)]),
  Q("destIn", "wait", 2.5, wide(900, 760, 1.05, 1500, 1000), [fx("bell", 0.05, 0.6), ...[0.3, 0.5, 0.7, 0.9, 1.1, 1.3].map((a) => fx("tick", a, 0.6)), fx("sproing", 1.55, 0.4)]), L("e01", "wait", two(1.06), 0.4, 0.5), L("t04", "wait", two(), 0.7, 0.6, 1), L("e02", "wait", two(1.06), 0.6, 0.7, 2), Q("dying", "wait", 2.3, one(WA.c, 1.3), [fx("slowmo", 0, 0.4)]), L("b01", "wait", bird, 0.2, 0.7, 2, [flap]),
  Q("scoot", "girl", 1.9, girls(1.02), [fx("squelch", 0.35, 0.5), fx("squelch", 0.8, 0.5), fx("squelch", 1.25, 0.5)]), L("t08", "girl", girls(), 0.4, 0.5), L("k05", "girl", one(WA.c, 1.14), 1, 0.7, 2), L("v04", "girl", one(WA.g, 1.08), 0.5, 0.7, 1), L("t09", "girl", girls(1.08), 0.7, 0.5), Q("clippers", "girl", 2.6, { ...cam(1740, 600, 860, 520), push: 1.06 }, [fx("crickets", 0, 0.45), fx("tick", 1.2, 0.5), fx("laugh_big", 1.7, 0.45)]),
  L("g01", "love", one(WA.g, 1.05), 0.6, 0.4, 0, [fx("bell", 0, 0.4)]), L("v03", "love", one(WA.v), 0.3, 0.5), L("g02", "love", one(WA.g, 1.1), 0.5, 0.7, 2), L("g03", "love", knee(1.08), 1, 0.5, 0, [fx("squelch", 0.3, 0.4)]), L("v05", "love", snap(WA.v), 0.2, 0.4), L("d03", "love", { ...cam(1870, 570, 900, 560), push: 1.04 }, 0.6, 0.5), L("v06", "love", one(WA.v, 1.2), 1.1, 1, 2),
  L("t06", "phone", two(), 0.6, 0.4), L("e04", "phone", two(1.06), 0.3, 0.4), Q("vib1", "phone", 2.1, { ...cam(WA.c, 630, 940, 420, WA.c, 740), push: 1.08 }, [fx("vibrate", 0.3, 0.9), fx("vibrate", 1.2, 0.9)]), L("g05", "phone", knee(1.08), 0.6, 0.7, 2, [fx("vibrate", 0, 0.5)]), Q("vib2", "phone", 1.9, { ...cam(WA.c, 640, 800, 520), push: 1.06, shake: { at: 0.1, for: 1.8, amount: 9 } }, [fx("vibrate", 0.05, 1), fx("vibrate", 0.5, 1), fx("vibrate", 0.95, 1), fx("vibrate", 1.4, 1)]), L("g06", "phone", one(WA.g, 1.16), 0.4, 0.9, 2),
  L("t05", "snitch", one(WA.mx, 1.12), 0.6, 0.3), L("k11", "snitch", snap(WA.c), 0.1, 0.2), Q("silence", "snitch", 2, wide(1200, 1130, 1.03, 1700, 1040), [fx("crickets", 0.1, 0.6)]), Q("fall", "caught", 2.4, one(WA.c, 1.1), [fx("rip", 0.35, 0.5), fx("whoosh", 0.7, 0.5), fx("plop", 1.15, 0.9), fx("laugh_big", 1.4, 0.4)]),
  L("k06", "caught", one(WA.c, 1.1), 0.9, 0.5), L("t07", "caught", { ...two(), snap: { at: 0.05, to: 1.12 } }, 0, 0), L("e05", "caught", { ...two(1.03), shake: { at: 0, for: 0.5, amount: 8 } }, 0, 0.4), L("k07", "caught", one(WA.c, 1.16), 1.5, 0.7, 2),
  L("k08", "fight", { ...flat, push: 1.05, shake: { at: 0.2, for: 3, amount: 10 } }, 0.8, 1, 0, [fx("crash", 0.15, 0.7), fx("slam", 0.6, 0.7), fx("buzz_cut", 0.9, 0.5), fx("slam", 1.3, 0.7), fx("crash", 1.9, 0.8), fx("coo", 2.5, 0.6)]),
  L("k09", "after", { ...cam(1000, 640, 900, 560), push: 1.06 }, 1.3, 0.6, 0, [fx("powerdown", 0, 0.4)]), Q("marcusIn", "after", 1.9, { ...cam(520, 520, 1050, 640), push: 1.06 }, [fx("slam", 0.02, 0.6), fx("bell", 0.1, 0.5), fx("slowmo", 0.2, 0.4)]), L("m01", "after", { ...cam(440, 510, 900, 520), push: 1.06 }, 0.3, 0.6, 1), L("e06", "after", one(1240, 1.12), 0.9, 0.5), L("k10", "after", { ...cam(1000, 640, 800, 480), push: 1.05 }, 0.25, 0.25), L("e07", "after", snap(1240), 0.2, 0.7, 2),
  Q("looks", "after", 3, wide(1000, 900, 1.06, 1600, 1100), [fx("crickets", 0, 0.5), ...[0.6, 1.1, 1.6, 2.1].map((a) => fx("tick", a, 0.6))]), L("m02", "after", { ...cam(440, 510, 900, 520), push: 1.12 }, 0.7, 0.8, 2), L("d04", "after", one(1900, 1.08), 0.7, 0.9, 2),
  L("r04", "calm", one(AT.r, 1.04), 1, 0.4, 0, [fx("slam", 0.05, 0.5)]), L("d05", "calm", one(AT.d), 0.4, 0.4), L("r05", "calm", one(AT.r, 1.1), 0.9, 0.9, 2), Q("pet", "calm", 1.6, one(AT.w, 1.08)), L("g07", "calm", one(AT.w, 1.16), 0.5, 0.6), L("v07", "calm", one(AT.c, 1.14), 1.3, 0.5), Q("stare", "calm", 2.4, { ...cam(660, 575, 1000, 640), push: 1.06 }, [fx("laugh_big", 0.1, 0.5), fx("tick", 0.9, 0.5)]),
  Q("endCard", "endCard", 5, flat, [fx("slam", 1.4, 0.7), fx("applause", 2.6, 0.45)]), Q("black", "black", 1, cam(0, 0, 100, 100)),
];
const bed = (from: string, to: string, name = "bed", vol = 0.11): Music => ({ name, from, to, vol, loop: true });
export const music: Music[] = [bed("k01", "d02"), { name: "theme", from: "title", to: "title", vol: 0.75 }, bed("k04", "wig", "chase", 0.22), bed("t01", "t03", "night", 0.16), bed("destIn", "e02"), bed("scoot", "t09", "night", 0.16), bed("g01", "v06", "cumbia", 0.14), bed("t06", "g06", "chase", 0.13), bed("k08", "k08", "chase", 0.28), bed("marcusIn", "e07", "night", 0.18), bed("r04", "r05"), bed("pet", "stare", "night", 0.18), { name: "theme", from: "endCard", to: "endCard", vol: 0.6 }];
export const wipes = ["title", "k04", "destIn", "k09", "endCard"];
export const placed = place(beats, lines, voices);
export const totalFrames = placed.reduce((n, b) => n + b.frames, 0);
/** Stand-alone moments for posting: [name, first beat, last beat] */
export const clips = [["meet-brenda", "k04", "v02"], ["back-off-gus", "g01", "v06"], ["she-likes-me", "t06", "g06"], ["hair-remover", "t05", "k07"], ["thats-my-husband", "k09", "d04"]] as const;
export const cues = cueList(placed, voices, music);
