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

/** Where the five of them stand. */
export const SPOT: Record<string, number> = { a: 330, b: 530, c: 730, k: 930, e: 1130 };
export const ROW: Record<string, number> = { a: 480, b: 720, c: 960, k: 1200, e: 1440 };
const dezW = cam(700, 575, 900, 460), ras = cam(1260, 575, 800, 460), win = cam(470, 440, 560, 330), all = cam(960, 580, 1840, 1180);
const spot = (k: string) => cam(SPOT[k], 575, 640, 400), rasL = cam(1370, 575, 800, 460);
const chair = cam(1080, 560, 1000, 700, 1120, 560), cust = cam(960, 550, 720, 440), barber = cam(1300, 575, 760, 440);
const row = cam(960, 580, 1500, 1200), don = cam(330, 560, 820, 480), kneel = cam(1000, 590, 1200, 760);

export const beats: Beat[] = [
  { id: "outside", scene: "peek", line: "d01", lead: 1.3, tail: 0.3, shot: { ...dezW, push: 1.05 } },
  { id: "whatIsIt", scene: "peek", line: "r01", lead: 0.3, tail: 0.3, shot: ras },
  { id: "fiveTimes", scene: "peek", line: "d02", lead: 1.8, tail: 0.6, shot: { ...win, push: 1.12 }, cuts: [{ at: 1.7, shot: dezW }], sfx: [{ name: "slowmo", at: 0, vol: 0.5 }, ha("d02", 1.8, false)] },
  { id: "lockIt", scene: "peek", line: "r02", lead: 0.3, tail: 0.3, shot: { ...ras, push: 1.1 } },
  { id: "walkIns", scene: "enter", line: "a01", lead: 2.0, tail: 0.5, shot: { ...all, push: 1.1 }, cuts: [{ at: 1.9, shot: cam(1060, 575, 900, 600) }], sfx: [{ name: "slam", at: 0, vol: 0.9 }, { name: "bell", at: 0.1, vol: 0.6 }, ...[0.4, 0.8, 1.2, 1.6].map((at) => ({ name: "step", at, vol: 0.7 }))] },
  { id: "title", scene: "title", dur: 5.6, shot: cam(0, 0, 1920, 1080), sfx: [{ name: "slam", at: 4.6, vol: 0.6 }] },
  // roll call
  { id: "yourName", scene: "line", line: "r03", lead: 0.7, tail: 0.2, shot: all, cuts: [{ at: 0.6, shot: rasL }] },
  { id: "isA", scene: "line", line: "a02", lead: 0.2, tail: 0.15, shot: spot("a") },
  { id: "isB", scene: "line", line: "b01", lead: 0.15, tail: 0.15, shot: spot("b") },
  { id: "isC", scene: "line", line: "c01", lead: 0.15, tail: 0.15, shot: spot("c"), sfx: [ha("c01", 0.15, false)] },
  { id: "isK", scene: "line", line: "k01", lead: 0.6, tail: 0.3, shot: spot("k") },
  { id: "theyTurn", scene: "line", dur: 2.0, shot: cam(730, 580, 1060, 760), sfx: [{ name: "spin", at: 0, vol: 0.3 }, { name: "crickets", at: 0.3, vol: 0.5 }] },
  { id: "dontTalk", scene: "line", line: "a03", lead: 0.2, tail: 0.9, shot: spot("a"), sfx: [ha("a03", 0.2)] },
  // consultations
  { id: "today", scene: "rasA", line: "r04", lead: 0.5, tail: 0.3, shot: chair },
  { id: "nobodyElse", scene: "rasA", line: "a04", lead: 0.3, tail: 0.3, shot: cust },
  { id: "likeWhat", scene: "rasA", line: "r05", lead: 0.3, tail: 0.3, shot: barber },
  { id: "anEdgar", scene: "rasA", line: "a05", lead: 0.6, tail: 1.1, shot: { ...cust, push: 1.08 }, sfx: [ha("a05", 0.6)] },
  { id: "basic", scene: "vinB", line: "b02", lead: 0.5, tail: 0.3, shot: chair, sfx: [{ name: "whoosh", at: 0, vol: 0.4 }] },
  { id: "whatWant", scene: "vinB", line: "v01", lead: 0.2, tail: 0.3, shot: barber },
  { id: "butDifferent", scene: "vinB", line: "b03", lead: 0.5, tail: 1.0, shot: { ...cust, push: 1.08 }, sfx: [ha("b03", 0.5)] },
  { id: "across", scene: "dezC", line: "c02", lead: 0.5, tail: 0.2, shot: chair, sfx: [{ name: "whoosh", at: 0, vol: 0.4 }] },
  { id: "allAcross", scene: "dezC", line: "d03", lead: 0.2, tail: 0.4, shot: { ...barber, push: 1.08 } },
  { id: "moreAcross", scene: "dezC", line: "c03", lead: 0.7, tail: 1.0, shot: { ...cust, push: 1.1 }, sfx: [ha("c03", 0.7)] },
  { id: "ruler", scene: "getRuler", line: "r06", lead: 0.5, tail: 0.6, shot: { ...ras, push: 1.1 }, sfx: [{ name: "slam", at: after("r06", 0.5, 0.05), vol: 0.5 }] },
  { id: "belt", scene: "belt", dur: 6.0, shot: { ...cam(1000, 550, 1160, 720, 1010, 550), push: 1.1 }, sfx: [0, 1, 2, 3, 4, 5].flatMap((i) => [{ name: "buzz_cut", at: i, vol: 0.3 }, { name: "ding", at: i + 0.75, vol: 0.5 }]) },
  { id: "didntI", scene: "dezB", line: "d04", lead: 0.4, tail: 0.3, shot: barber },
  { id: "imEdgar", scene: "dezB", line: "b04", lead: 0.3, tail: 0.9, shot: cust, sfx: [ha("b04", 0.3)] },
  // the incident
  { id: "copied", scene: "row", line: "a06", lead: 1.4, tail: 0.3, shot: { ...row, push: 1.04 }, cuts: [{ at: 1.3, shot: cam(600, 575, 860, 560) }], sfx: [{ name: "ding", at: 0.1, vol: 0.8 }] },
  { id: "youCopied", scene: "row", line: "b05", lead: 0.2, tail: 0.2, shot: cam(600, 575, 860, 560) },
  { id: "both", scene: "row", line: "c04", lead: 0.2, tail: 0.6, shot: cam(960, 575, 800, 480), sfx: [ha("c04", 0.2, false)] },
  { id: "diosMio", scene: "row", line: "r07", lead: 0.3, tail: 0.3, shot: cam(1790, 575, 760, 440) },
  { id: "enough", scene: "don", line: "o01", lead: 1.6, tail: 0.6, shot: { ...cam(330, 540, 1100, 640), push: 1.1 }, sfx: [{ name: "slam", at: 0, vol: 1 }, { name: "slowmo", at: 0.1, vol: 0.5 }] },
  { id: "theFirst", scene: "don", line: "a07", lead: 0.5, tail: 0.9, shot: kneel, sfx: [{ name: "plop", at: after("a07", 0.5, 0.15), vol: 0.8 }] },
  { id: "oneBowl", scene: "don", line: "o02", lead: 0.5, tail: 1.2, shot: { ...don, push: 1.08 }, sfx: [ha("o02", 0.5)] },
  // Kevin
  { id: "somethingElse", scene: "kev", line: "k02", lead: 0.6, tail: 0.3, shot: chair },
  { id: "gasp", scene: "kev", dur: 1.5, shot: cam(400, 580, 900, 600), sfx: [{ name: "sproing", at: 0.1, vol: 0.5 }] },
  { id: "sayAgain", scene: "kev", line: "r08", lead: 0.5, tail: 0.3, shot: { ...barber, push: 1.08 } },
  { id: "sidePart", scene: "kev", line: "k03", lead: 0.4, tail: 0.4, shot: cust },
  { id: "gotYou", scene: "kev", line: "r09", lead: 1.1, tail: 0.5, shot: { ...barber, push: 1.14 }, sfx: [ha("r09", 1.1, false)] },
  { id: "kevCut", scene: "kevCut", dur: 2.6, shot: { ...cust, push: 1.08 }, sfx: [{ name: "buzz_cut", at: 0, vol: 0.4 }] },
  { id: "kevNew", scene: "kevNew", dur: 2.4, shot: { ...cust, push: 1.12 }, sfx: [{ name: "ding", at: 0, vol: 1 }, { name: "applause", at: 0.1, vol: 0.45 }] },
  { id: "thatsHard", scene: "want", line: "a08", lead: 0.4, tail: 0.3, shot: cam(460, 580, 900, 600) },
  { id: "theKevin", scene: "want", line: "b06", lead: 0.3, tail: 0.3, shot: spot("b") },
  { id: "meToo", scene: "want", line: "c05", lead: 0.3, tail: 0.9, shot: { ...spot("c"), push: 1.08 }, sfx: [ha("c05", 0.3)] },
  { id: "vacation", scene: "want", line: "r10", lead: 0.7, tail: 0.9, shot: { ...cam(1300, 575, 760, 440), push: 1.1 }, sfx: [ha("r10", 0.7, false)] },
  { id: "sunset", scene: "sunset", line: "n01", lead: 0.9, tail: 1.4, shot: { ...cam(960, 580, 1640, 1160), push: 1.08 }, sfx: [...[0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4].map((at) => ({ name: "step", at, vol: 0.5 })), ha("n01", 0.9, false)] },
  { id: "endCard", scene: "endCard", dur: 6, shot: cam(0, 0, 1920, 1080), sfx: [{ name: "slam", at: 1.5, vol: 0.7 }, { name: "applause", at: 4.2, vol: 0.5 }] },
  { id: "newLook", scene: "tag", line: "v02", lead: 1.0, tail: 0.3, shot: cam(800, 575, 1000, 700) },
  { id: "twins", scene: "tag", line: "d05", lead: 0.3, tail: 1.0, shot: cam(800, 575, 1000, 700), sfx: [ha("d05", 0.3)] },
  { id: "theBird", scene: "tag", dur: 1.9, shot: { ...cam(1560, 555, 520, 380), push: 1.12 }, sfx: [{ name: "coo", at: 0.6, vol: 0.9 }] },
  { id: "notBird", scene: "tag", line: "r11", lead: 0.5, tail: 1.2, shot: { ...ras, push: 1.08 }, sfx: [ha("r11", 0.5)] },
  { id: "black", scene: "black", dur: 1.2, shot: cam(0, 0, 100, 100) },
];
export const music: Music[] = [
  { name: "night", from: "outside", to: "walkIns", vol: 0.2, loop: true }, { name: "theme", from: "title", to: "title", vol: 0.75 }, { name: "bed", from: "yourName", to: "isC", vol: 0.13, loop: true },
  { name: "bed", from: "today", to: "moreAcross", vol: 0.13, loop: true }, { name: "chase", from: "belt", to: "belt", vol: 0.28, loop: true }, { name: "night", from: "enough", to: "theFirst", vol: 0.2, loop: true },
  { name: "bed", from: "kevCut", to: "meToo", vol: 0.14, loop: true }, { name: "bed", from: "sunset", to: "sunset", vol: 0.16, loop: true }, { name: "theme", from: "endCard", to: "endCard", vol: 0.7 },
];
export const wipes = ["title", "yourName", "today", "belt", "copied", "somethingElse", "sunset", "endCard", "newLook"];
export const placed = place(beats, lines, voices);
export const totalFrames = placed.reduce((n, b) => n + b.frames, 0);
/** Stand-alone moments for posting: [name, first beat, last beat] */
export const clips = [["whats-your-name", "yourName", "dontTalk"], ["but-different", "today", "ruler"], ["you-copied-me", "copied", "oneBowl"], ["the-kevin", "somethingElse", "vacation"]] as const;
export const cues = cueList(placed, voices, music);
