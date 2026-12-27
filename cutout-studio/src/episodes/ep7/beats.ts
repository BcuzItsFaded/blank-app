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

const trio = cam(960, 580, 1240, 860), vince = cam(960, 575, 800, 460), dez = cam(660, 575, 800, 460), ras = cam(1260, 575, 800, 460), bird = cam(1500, 560, 560, 420);
const pair = cam(1110, 575, 940, 680), mom = cam(520, 575, 800, 460), momV = cam(700, 575, 980, 700), door = cam(330, 560, 940, 560), seat = cam(960, 540, 880, 520), rasL = cam(600, 575, 800, 460);
const listed = cam(1010, 550, 900, 620, 1040, 560);
const sky = cam(1040, 560, 1720, 1240, 1080, 560), phone = cam(0, 60, 1500, 800, 0, -40);

export const beats: Beat[] = [
  { id: "eve", scene: "eve", line: "n01", lead: 0.8, tail: 0.5, shot: { ...cam(960, 500, 1760, 1100), push: 1.12 }, sfx: [{ name: "sleighbells", at: 0.1, vol: 0.4 }] },
  { id: "whatsIn", scene: "nog", line: "r01", lead: 0.7, tail: 0.3, shot: trio, cuts: [{ at: 0.6, shot: ras }] },
  { id: "egg", scene: "nog", line: "d01", lead: 0.4, tail: 0.6, shot: dez },
  { id: "andQ", scene: "nog", line: "r02", lead: 0.3, tail: 0.4, shot: ras },
  { id: "tequila", scene: "nog", line: "d02", lead: 0.6, tail: 0.8, shot: { ...dez, push: 1.05 }, sfx: [ha("d02", 0.6, false)] },
  { id: "howMuch", scene: "nog", line: "r03", lead: 0.3, tail: 0.5, shot: ras },
  { id: "one", scene: "nog", line: "d03", lead: 0.7, tail: 1.0, shot: { ...dez, push: 1.08 }, sfx: [ha("d03", 0.7)] },
  { id: "birdDrinks", scene: "nog", dur: 2.6, shot: { ...bird, push: 1.1 }, sfx: [{ name: "squelch", at: 0.3, vol: 0.4 }, { name: "hic", at: 1.2, vol: 0.9 }, { name: "coo", at: 1.7, vol: 0.8 }] },
  { id: "title", scene: "title", dur: 5.6, shot: cam(0, 0, 1920, 1080), sfx: [{ name: "slam", at: 4.6, vol: 0.6 }, { name: "sleighbells", at: 4.0, vol: 0.4 }] },
  // secret santa
  { id: "secret", scene: "gift", line: "v01", lead: 0.7, tail: 0.3, shot: pair },
  { id: "vibrating", scene: "gift", line: "r04", lead: 1.4, tail: 0.5, shot: { ...ras, push: 1.06 }, sfx: [{ name: "vibrate", at: 0.2, vol: 0.45 }] },
  { id: "speeds", scene: "gift", line: "v02", lead: 0.4, tail: 0.9, shot: vince, sfx: [ha("v02", 0.4)] },
  { id: "notOpening", scene: "gift", line: "r05", lead: 0.4, tail: 0.3, shot: ras, sfx: [{ name: "vibrate", at: 0, vol: 0.2 }] },
  { id: "birdLook", scene: "gift", dur: 1.7, shot: { ...bird, push: 1.12 }, sfx: [{ name: "coo", at: 0.5, vol: 0.9 }, { name: "laugh_small", at: 0.8, vol: 0.35 }] },
  { id: "clippers", scene: "gift", line: "v03", lead: 0.3, tail: 0.3, shot: { ...vince, snap: { at: 0.2, to: 1.12 } } },
  { id: "gracias", scene: "gift", line: "r06", lead: 0.7, tail: 0.7, shot: pair, sfx: [{ name: "ding", at: 0.1, vol: 0.7 }] },
  // the company
  { id: "wrapping", scene: "mom", line: "m01", lead: 0.8, tail: 0.3, shot: momV, sfx: [{ name: "bell", at: 0.05, vol: 0.7 }] },
  { id: "wine", scene: "mom", line: "v04", lead: 0.4, tail: 0.3, shot: momV },
  { id: "thePresent", scene: "mom", line: "m02", lead: 0.5, tail: 1.1, shot: { ...mom, push: 1.08 }, sfx: [ha("m02", 0.5)] },
  { id: "hoHo", scene: "burst", line: "s01", lead: 0.9, tail: 0.5, shot: { ...door, shake: { at: 0, for: 0.5, amount: 14 } }, sfx: [{ name: "slam", at: 0, vol: 1 }, { name: "sleighbells", at: 0.1, vol: 0.5 }, ha("s01", 0.9)] },
  { id: "isSanta", scene: "burst", line: "r07", lead: 0.4, tail: 0.5, shot: ras },
  { id: "allOfIt", scene: "burst", line: "s02", lead: 0.5, tail: 0.5, shot: { ...door, push: 1.1 } },
  { id: "forty", scene: "burst", line: "s03", lead: 0.4, tail: 0.3, shot: { ...cam(330, 560, 760, 440), push: 1.08 } },
  { id: "hush", scene: "burst", dur: 2.2, shot: cam(1120, 575, 1240, 860), sfx: [{ name: "crickets", at: 0, vol: 0.5 }, { name: "laugh_small", at: 1.1, vol: 0.4 }] },
  { id: "seenWhat", scene: "burst", line: "r08", lead: 0.5, tail: 0.7, shot: { ...ras, push: 1.08 } },
  { id: "myChin", scene: "burst", line: "s04", lead: 0.3, tail: 1.1, shot: { ...door, snap: { at: 0.25, to: 1.2 } }, sfx: [ha("s04", 0.3)] },
  // in the chair
  { id: "bigMan", scene: "chair", line: "r09", lead: 0.6, tail: 0.3, shot: { ...cam(800, 560, 1240, 860), push: 1.04 } },
  { id: "chimney", scene: "chair", line: "s05", lead: 0.4, tail: 0.2, shot: seat },
  { id: "asleep", scene: "chair", line: "s06", lead: 0.5, tail: 0.5, shot: { ...seat, push: 1.06 } },
  { id: "theyAll", scene: "chair", line: "m03", lead: 0.4, tail: 1.0, shot: cam(1360, 575, 760, 440), sfx: [ha("m03", 0.4)] },
  { id: "naughty", scene: "chair", line: "s07", lead: 0.6, tail: 0.3, shot: listed, sfx: [{ name: "paper", at: 0.1, vol: 0.8 }] },
  { id: "forWhat", scene: "chair", line: "d04", lead: 0.3, tail: 0.3, shot: cam(1900, 575, 760, 440) },
  { id: "arson", scene: "chair", line: "s08", lead: 0.4, tail: 0.4, shot: { ...listed, push: 1.05 } },
  { id: "iDo", scene: "chair", line: "v05", lead: 1.0, tail: 1.1, shot: { ...cam(1640, 575, 700, 420), push: 1.08 }, sfx: [ha("v05", 1.0)] },
  { id: "theShave", scene: "shave", dur: 4.4, shot: { ...cam(900, 560, 1200, 820), push: 1.12 }, sfx: [{ name: "buzz_cut", at: 0, vol: 0.4 }, { name: "buzz_cut", at: 1.7, vol: 0.4 }, { name: "plop", at: 3.5, vol: 0.9 }] },
  { id: "howLook", scene: "jaw", line: "s09", lead: 1.9, tail: 0.4, shot: { ...cam(960, 540, 820, 480), push: 1.12 }, sfx: [{ name: "ding", at: 0.1, vol: 1 }, { name: "applause", at: 0.2, vol: 0.35 }] },
  { id: "merry", scene: "jaw", line: "m04", lead: 0.8, tail: 1.1, shot: { ...cam(1360, 575, 760, 440), push: 1.1 }, sfx: [{ name: "crash", at: 0.35, vol: 0.45 }, ha("m04", 0.8)] },
  { id: "isThat", scene: "call", line: "c01", lead: 0.9, tail: 0.4, shot: phone, sfx: [{ name: "ding", at: 0.1, vol: 0.9 }] },
  { id: "getHome", scene: "call", line: "c02", lead: 0.6, tail: 0.4, shot: { ...phone, push: 1.14 } },
  { id: "butThe", scene: "jaw", line: "s10", lead: 0.4, tail: 0.2, shot: seat },
  { id: "canWait", scene: "call", line: "c03", lead: 0.4, tail: 0.8, shot: { ...cam(0, 120, 1300, 700, 0, -40), push: 1.08 }, sfx: [ha("c03", 0.4)] },
  { id: "takeIt", scene: "jaw", line: "s11", lead: 0.4, tail: 0.2, shot: { ...seat, snap: { at: 0.3, to: 1.14 } } },
  { id: "runs", scene: "runs", dur: 1.8, shot: cam(960, 570, 1700, 1240, 640, 570), sfx: [{ name: "whoosh", at: 0.2, vol: 0.9 }, { name: "slam", at: 1.1, vol: 0.8 }] },
  // the presents
  { id: "driving", scene: "sleigh", line: "d05", lead: 1.6, tail: 0.3, shot: sky, sfx: [{ name: "sleighbells", at: 0.1, vol: 0.6 }] },
  { id: "theBird", scene: "sleigh", line: "v06", lead: 0.4, tail: 0.4, shot: cam(900, 480, 900, 620) },
  { id: "isDrunk", scene: "sleigh", line: "r10", lead: 0.3, tail: 0.3, shot: cam(1090, 480, 700, 440) },
  { id: "hiccup", scene: "sleigh", dur: 1.9, shot: cam(1600, 560, 700, 520), sfx: [{ name: "hic", at: 0.35, vol: 1 }, { name: "coo", at: 0.8, vol: 0.9 }, { name: "laugh_small", at: 1.1, vol: 0.4 }] },
  { id: "gonnaDie", scene: "sleigh", line: "r11", lead: 0.5, tail: 0.2, shot: { ...cam(1090, 480, 700, 440), push: 1.1 } },
  { id: "dive", scene: "sleigh", dur: 2.6, shot: sky, sfx: [{ name: "whoosh", at: 0.1, vol: 0.9 }, { name: "crash", at: 1.5, vol: 1 }, { name: "laugh_big", at: 1.8, vol: 0.42 }] },
  { id: "endCard", scene: "endCard", dur: 6, shot: cam(0, 0, 1920, 1080), sfx: [{ name: "slam", at: 1.5, vol: 0.7 }, { name: "applause", at: 4.2, vol: 0.5 }] },
  { id: "morning", scene: "gus", line: "n02", lead: 0.5, tail: 0.4, shot: { ...cam(960, 560, 1500, 900), push: 1.08 } },
  { id: "miracle", scene: "gus", line: "g01", lead: 0.7, tail: 0.6, shot: cam(960, 540, 800, 460), sfx: [{ name: "ding", at: 0.1, vol: 0.9 }] },
  { id: "gusTwo", scene: "gus", line: "g02", lead: 1.1, tail: 1.3, shot: { ...cam(960, 540, 800, 460), push: 1.1 }, sfx: [{ name: "pop", at: 0.2, vol: 0.9 }, ha("g02", 1.1)] },
  { id: "black", scene: "black", dur: 1.2, shot: cam(0, 0, 100, 100) },
];
export const music: Music[] = [
  { name: "jingle", from: "eve", to: "birdDrinks", vol: 0.12, loop: true }, { name: "theme", from: "title", to: "title", vol: 0.75 }, { name: "bed", from: "secret", to: "thePresent", vol: 0.13, loop: true },
  { name: "bed", from: "bigMan", to: "iDo", vol: 0.12, loop: true }, { name: "jingle", from: "theShave", to: "theShave", vol: 0.32, loop: true }, { name: "chase", from: "runs", to: "driving", vol: 0.2, loop: true }, { name: "jingle", from: "theBird", to: "dive", vol: 0.12, loop: true },
  { name: "jingle", from: "endCard", to: "endCard", vol: 0.6 }, { name: "bed", from: "morning", to: "miracle", vol: 0.13, loop: true },
];
export const wipes = ["title", "secret", "wrapping", "bigMan", "theShave", "driving", "endCard", "morning"];
export const placed = place(beats, lines, voices);
export const totalFrames = placed.reduce((n, b) => n + b.frames, 0);
/** Stand-alone moments for posting: [name, first beat, last beat] */
export const clips = [["whats-in-the-eggnog", "whatsIn", "birdDrinks"], ["secret-santa", "secret", "gracias"], ["my-wife-hasnt-seen-it", "hoHo", "myChin"], ["naughty-list", "bigMan", "iDo"], ["the-chin", "theShave", "runs"]] as const;
export const cues = cueList(placed, voices, music);
