import { cueList, Music } from "../../engine/cues";
import { Beat, Line, place, Voices } from "../../engine/timeline";
import script from "./script.json";
import voicesJson from "./voices.json";

export const voices = voicesJson as Voices;
const lines: Line[] = script.lines;
/** Speech length of a line, so jokes land after it however it is recorded. */
export const len = (id: string) => voices[id].end - voices[id].start;
const cam = (x: number, y: number, w: number, tw: number, tx = x, ty = y) => ({ wide: { x, y, w }, tall: { x: tx, y: ty, w: tw } });
const after = (id: string, lead: number, s = 0) => lead + len(id) + s;
const ha = (id: string, lead: number, big = true) => ({ name: big ? "laugh_big" : "laugh_small", at: after(id, lead, 0.05), vol: big ? 0.42 : 0.36 });
const one = (x: number, y = 575) => cam(x, y, 760, 440), flat = cam(0, 0, 1920, 1080);

/** Marks on the floor. */
export const A = { x: 660, r: 1060, d: 1400 }, CLAIM: Record<string, number> = { a: 260, b: 480, w: 720, g: 980, r: 1400 }, PAY = { c: 820, r: 1320 }, TEST: Record<string, number> = { x: 760, a: 980, w: 1200, g: 1430, k: 1650 };
const two = cam(860, 575, 1000, 760);

export const beats: Beat[] = [
  { id: "primo", scene: "chuy", line: "x01", lead: 1.1, tail: 0.3, shot: cam(760, 575, 1200, 800), cuts: [{ at: 1.0, shot: one(A.x) }], sfx: [{ name: "slam", at: 0, vol: 0.7 }, { name: "bell", at: 0.1, vol: 0.6 }] },
  { id: "whosThis", scene: "chuy", line: "r01", lead: 0.4, tail: 0.3, shot: one(A.r) },
  { id: "itsMe", scene: "chuy", line: "x02", lead: 0.2, tail: 0.3, shot: one(A.x) },
  { id: "whichSide", scene: "chuy", line: "r02", lead: 0.2, tail: 0.3, shot: one(A.r) },
  { id: "outside", scene: "chuy", line: "x03", lead: 0.7, tail: 1.0, shot: { ...one(A.x), push: 1.08 }, sfx: [ha("x03", 0.7)] },
  { id: "howMany", scene: "chuy", line: "d01", lead: 0.2, tail: 0.2, shot: one(A.d) },
  { id: "allOfThem", scene: "chuy", line: "r03", lead: 0.3, tail: 0.8, shot: { ...one(A.r), push: 1.06 }, sfx: [ha("r03", 0.3, false)] },
  { id: "familyPrice", scene: "chuy", line: "x04", lead: 0.3, tail: 0.2, shot: two },
  { id: "forty", scene: "chuy", line: "r04", lead: 0.2, tail: 0.2, shot: one(A.r) },
  { id: "regular", scene: "chuy", line: "x05", lead: 0.4, tail: 0.2, shot: one(A.x) },
  { id: "thirty", scene: "chuy", line: "r05", lead: 0.4, tail: 1.0, shot: { ...one(A.r), push: 1.08 }, sfx: [ha("r05", 0.4)] },
  { id: "hookUp", scene: "chuy", line: "x06", lead: 0.3, tail: 0.3, shot: one(A.x) },
  { id: "oneTime", scene: "chuy", line: "r06", lead: 0.4, tail: 0.6, shot: { ...one(A.r), push: 1.1 } },
  { id: "title", scene: "title", dur: 5.6, shot: flat, sfx: [{ name: "slam", at: 4.6, vol: 0.6 }] },
  { id: "everybody", scene: "line", line: "n01", lead: 0.9, tail: 1.8, shot: cam(1080, 560, 900, 620), cuts: [{ at: 0.8, shot: { ...cam(600, 560, 1900, 1240, 760), push: 1.06 } }], sfx: [ha("n01", 0.9)] },
  { id: "boss", scene: "claim", line: "v01", lead: 0.5, tail: 0.3, shot: one(1650) },
  { id: "lotCousins", scene: "claim", line: "d02", lead: 0.4, tail: 0.7, shot: one(1850), sfx: [ha("d02", 0.4, false)] },
  { id: "wereCousins", scene: "claim", line: "a01", lead: 0.4, tail: 0.15, shot: cam(370, 575, 860, 580) },
  { id: "butDiff", scene: "claim", line: "b01", lead: 0.2, tail: 0.8, shot: { ...one(CLAIM.b), push: 1.06 }, sfx: [ha("b01", 0.2)] },
  { id: "hernandez", scene: "claim", line: "w01", lead: 0.4, tail: 0.5, shot: { ...one(CLAIM.w), push: 1.08 } },
  { id: "sunburn", scene: "claim", line: "r07", lead: 0.4, tail: 0.9, shot: one(CLAIM.r), sfx: [ha("r07", 0.4)] },
  { id: "gusToo", scene: "claim", line: "g01", lead: 0.3, tail: 0.8, shot: one(CLAIM.g), sfx: [ha("g01", 0.3, false)] },
  // everybody pays, sort of
  { id: "friday", scene: "payX", line: "x07", lead: 1.0, tail: 0.6, shot: cam(1060, 575, 1000, 760), cuts: [{ at: 0.9, shot: one(PAY.c) }], sfx: [{ name: "buzz_cut", at: 0, vol: 0.4 }, { name: "ding", at: 0.7, vol: 0.6 }] },
  { id: "likes", scene: "payA", line: "a02", lead: 0.9, tail: 0.6, shot: one(PAY.c), sfx: [{ name: "buzz_cut", at: 0, vol: 0.4 }, { name: "ding", at: 0.6, vol: 0.6 }, ha("a02", 0.9, false)] },
  { id: "casserole", scene: "payW", line: "w02", lead: 0.9, tail: 0.3, shot: one(PAY.c), sfx: [{ name: "buzz_cut", at: 0, vol: 0.4 }, { name: "ding", at: 0.6, vol: 0.6 }] },
  { id: "whatDo", scene: "payR", line: "r08", lead: 0.5, tail: 0.9, shot: { ...one(PAY.r), push: 1.08 }, sfx: [ha("r08", 0.5)] },
  // the boss
  { id: "money", scene: "alma", line: "p01", lead: 1.4, tail: 0.4, shot: { ...cam(620, 575, 1100, 780), push: 1.05 }, cuts: [{ at: 1.3, shot: one(480) }], sfx: [{ name: "slam", at: 0, vol: 0.9 }, { name: "step", at: 0.4, vol: 0.7 }, { name: "step", at: 0.8, vol: 0.7 }] },
  { id: "gotCass", scene: "alma", line: "r09", lead: 0.6, tail: 1.0, shot: { ...one(1080), push: 1.06 }, sfx: [ha("r09", 0.6)] },
  { id: "realOnly", scene: "test", line: "p02", lead: 0.5, tail: 0.3, shot: { ...one(400), push: 1.05 } },
  { id: "abuelaAll", scene: "test", line: "x08", lead: 0.4, tail: 0.6, shot: cam(1200, 575, 1240, 1000) },
  { id: "theyreGood", scene: "test", line: "p03", lead: 0.5, tail: 0.8, shot: one(400), sfx: [ha("p03", 0.5)] },
  { id: "onlyOne", scene: "call", line: "r10", lead: 0.5, tail: 0.4, shot: { ...one(1080), push: 1.12 }, sfx: [{ name: "crash", at: after("r10", 0.5, 0.1), vol: 0.5 }] },
  { id: "callWho", scene: "call", line: "d03", lead: 0.3, tail: 0.4, shot: one(1420) },
  // judgement
  { id: "shadow", scene: "storm", dur: 3.6, shot: { ...cam(520, 480, 1300, 900), push: 1.05 }, cuts: [{ at: 2.3, shot: cam(330, 700, 760, 460) }], sfx: [{ name: "crash", at: 0, vol: 0.7 }, { name: "slowmo", at: 0.2, vol: 0.6 }, { name: "bell", at: 2.3, vol: 0.8 }, { name: "laugh_small", at: 2.6, vol: 0.4 }] },
  { id: "allThese", scene: "judge", line: "o01", lead: 0.4, tail: 0.4, shot: cam(330, 700, 700, 430) },
  { id: "theySay", scene: "judge", line: "r11", lead: 0.3, tail: 0.4, shot: one(620) },
  { id: "herShoe", scene: "judge", line: "v02", lead: 1.0, tail: 0.4, shot: { ...cam(330, 700, 700, 430), push: 1.1 }, cuts: [{ at: 0.95, shot: one(1880) }], sfx: [{ name: "zap", at: 0.4, vol: 0.4 }] },
  { id: "run", scene: "judge", line: "r12", lead: 0.6, tail: 0.5, shot: { ...one(620), push: 1.12 }, sfx: [{ name: "slowmo", at: 0, vol: 0.5 }] },
  { id: "chancla", scene: "flight", line: "n02", lead: 0.3, tail: 0.5, shot: flat, sfx: [0, 1, 2, 3].flatMap((i) => [{ name: "whoosh", at: i * 1.1, vol: 0.6 }, { name: "slam", at: i * 1.1 + 0.5, vol: 0.9 }]).concat([ha("n02", 0.3)]) },
  { id: "thatsChuy", scene: "after", line: "o02", lead: 0.8, tail: 0.4, shot: cam(330, 700, 700, 430) },
  { id: "forReal", scene: "after", line: "r13", lead: 0.2, tail: 0.2, shot: one(720) },
  { id: "toldYou", scene: "after", line: "x09", lead: 0.2, tail: 0.4, shot: one(1080) },
  { id: "owesMe", scene: "after", line: "o03", lead: 0.5, tail: 0.6, shot: { ...cam(330, 700, 700, 430), push: 1.12 } },
  { id: "awFork", scene: "after", line: "x10", lead: 0.5, tail: 0.5, shot: { ...one(1080), push: 1.12 }, sfx: [{ name: "whoosh", at: after("x10", 0.5, 0), vol: 0.7 }, { name: "slam", at: after("x10", 0.5, 0.35), vol: 1 }, ha("x10", 0.5)] },
  { id: "endCard", scene: "endCard", dur: 6, shot: flat, sfx: [{ name: "slam", at: 2.4, vol: 0.7 }, { name: "applause", at: 4.2, vol: 0.5 }] },
  { id: "tagDez", scene: "tag", line: "d04", lead: 0.9, tail: 0.2, shot: cam(920, 575, 1100, 800) },
  { id: "tagVince", scene: "tag", line: "v03", lead: 0.2, tail: 0.6, shot: cam(760, 575, 860, 600), sfx: [ha("v03", 0.2, false)] },
  { id: "callHer", scene: "tag", line: "r14", lead: 0.5, tail: 0.2, shot: { ...one(1240), push: 1.1 } },
  { id: "incoming", scene: "incoming", dur: 0.9, shot: flat, sfx: [{ name: "whoosh", at: 0, vol: 0.8 }, { name: "slam", at: 0.75, vol: 1 }] },
  { id: "black", scene: "black", dur: 1.2, shot: cam(0, 0, 100, 100) },
];
export const music: Music[] = [
  { name: "bed", from: "whosThis", to: "oneTime", vol: 0.13, loop: true }, { name: "theme", from: "title", to: "title", vol: 0.75 }, { name: "bed", from: "everybody", to: "gusToo", vol: 0.13, loop: true },
  { name: "chase", from: "friday", to: "whatDo", vol: 0.13, loop: true }, { name: "bed", from: "money", to: "theyreGood", vol: 0.13, loop: true }, { name: "night", from: "onlyOne", to: "run", vol: 0.24, loop: true },
  { name: "chase", from: "chancla", to: "chancla", vol: 0.26, loop: true }, { name: "bed", from: "thatsChuy", to: "toldYou", vol: 0.13, loop: true }, { name: "theme", from: "endCard", to: "endCard", vol: 0.7 },
];
export const wipes = ["title", "everybody", "boss", "friday", "likes", "casserole", "money", "chancla", "endCard", "tagDez"];
export const placed = place(beats, lines, voices);
export const totalFrames = placed.reduce((n, b) => n + b.frames, 0);
/** Stand-alone moments for posting: [name, first beat, last beat] */
export const clips = [["the-family-price", "primo", "oneTime"], ["were-his-cousins", "everybody", "gusToo"], ["where-is-the-money", "friday", "theyreGood"], ["the-chancla", "onlyOne", "awFork"]] as const;
export const cues = cueList(placed, voices, music);
