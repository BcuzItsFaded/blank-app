import { cueList, Music } from "../../engine/cues";
import { Beat, Line, place, Voices } from "../../engine/timeline";
import script from "./script.json";
import voicesJson from "./voices.json";

export const voices = voicesJson as Voices;
const lines: Line[] = script.lines;
const cam = (x: number, y: number, w: number, tw: number, tx = x, ty = y) => ({ wide: { x, y, w }, tall: { x: tx, y: ty, w: tw } });

const pals = cam(1530, 590, 980, 640), duo = cam(1720, 590, 1180, 640, 1590, 590), hero = cam(2130, 570, 860, 520), meet = cam(1800, 580, 1200, 860, 1830, 560);
const door = cam(620, 560, 1180, 760, 610, 570), walt = cam(400, 575, 780, 430), ras = cam(830, 570, 800, 440);
const chair = cam(1050, 560, 1200, 700, 1040, 580), head = cam(1080, 500, 880, 560), window = cam(470, 400, 640, 400), spies = cam(570, 570, 1120, 720, 510, 570), train = cam(1180, 580, 1300, 1060, 1150, 560);

/** When the practice balloon goes, in seconds into its shot. */
export const POP = 3.4;
export const beats: Beat[] = [
  { id: "twoBarbers", scene: "street", line: "n01", lead: 0.5, tail: 0.3, shot: { ...cam(960, 540, 1800, 1040, 960, 500), push: 1.06 }, sfx: [{ name: "step", at: 0.5, vol: 0.4 }, { name: "step", at: 1.1, vol: 0.4 }] },
  { id: "terrible", scene: "street", line: "n02", lead: 0.2, tail: 0.9, shot: { ...cam(960, 580, 900, 560), push: 1.08 }, sfx: [{ name: "laugh_small", at: 1.3, vol: 0.35 }] },
  { id: "sign", scene: "street", line: "v01", lead: 2.0, tail: 0.3, shot: { ...cam(2100, 510, 1500, 1000, 2130, 470), shake: { at: 1.2, for: 0.5, amount: 14 } }, cuts: [{ at: 1.9, shot: pals }], sfx: [{ name: "crash", at: 0.75, vol: 0.5 }, { name: "whoosh", at: 0.95, vol: 0.6 }, { name: "slam", at: 1.2, vol: 0.8 }] },
  { id: "whoIs", scene: "street", line: "d01", lead: 0.3, tail: 0.4, shot: cam(1390, 585, 780, 440) },
  { id: "ride", scene: "ride", dur: 5.0, shot: cam(2090, 640, 1560, 1050, 2110, 560), cuts: [{ at: 3.3, shot: { ...hero, push: 1.12 } }], sfx: [{ name: "whir", at: 0, vol: 0.35 }, { name: "sproing", at: 1.7, vol: 0.5 }, { name: "sproing", at: 2.3, vol: 0.5 }, { name: "sproing", at: 2.8, vol: 0.5 }, { name: "ding", at: 3.4, vol: 0.9 }, { name: "applause", at: 3.4, vol: 0.4 }] },
  { id: "myName", scene: "meet", line: "r01", lead: 0.2, tail: 0.3, shot: { ...cam(2050, 575, 820, 460), push: 1.06 } },
  { id: "because", scene: "meet", line: "v02", lead: 0.4, tail: 0.3, shot: duo },
  { id: "onPoint", scene: "meet", line: "r02", lead: 0.6, tail: 0.7, shot: { ...cam(2050, 575, 820, 460), snap: { at: 0.55, to: 1.15 } }, sfx: [{ name: "ding", at: 2.0, vol: 0.8 }] },
  { id: "goodOne", scene: "meet", line: "d02", lead: 0.6, tail: 0.7, shot: duo, sfx: [{ name: "laugh_big", at: 1.9, vol: 0.38 }] },
  { id: "title", scene: "title", dur: 5.6, shot: cam(0, 0, 1920, 1080), sfx: [{ name: "slam", at: 4.6, vol: 0.6 }] },
  // Walter gets a real haircut
  { id: "whoDid", scene: "walter", line: "r03", lead: 1.8, tail: 0.3, shot: door, cuts: [{ at: 1.7, shot: ras }], sfx: [{ name: "bell", at: 0.1, vol: 0.5 }, { name: "pop", at: 1.0, vol: 0.7 }] },
  { id: "dezDid", scene: "walter", line: "w01", lead: 0.5, tail: 0.8, shot: { ...walt, push: 1.12 }, sfx: [{ name: "laugh_big", at: 0.9, vol: 0.38 }] },
  { id: "gotYou", scene: "walter", line: "r04", lead: 0.2, tail: 0.3, shot: ras },
  { id: "neverAsked", scene: "walter", line: "w02", lead: 0.7, tail: 0.8, shot: { ...walt, push: 1.15 }, sfx: [{ name: "laugh_small", at: 2.3, vol: 0.3 }] },
  { id: "cut", scene: "haircut", dur: 4.4, shot: chair, cuts: [{ at: 1.3, shot: { ...head, push: 1.1 } }, { at: 2.6, shot: { ...cam(1090, 485, 800, 500), push: 1.08 } }], sfx: [{ name: "buzz_cut", at: 0.2, vol: 0.4 }, { name: "paper", at: 1.4, vol: 0.5 }, { name: "paper", at: 2.0, vol: 0.5 }, { name: "buzz_cut", at: 2.6, vol: 0.4 }] },
  { id: "backHead", scene: "haircut", line: "w03", lead: 1.4, tail: 0.3, shot: { ...chair, push: 1.12 }, sfx: [{ name: "ding", at: 0.1, vol: 0.9 }, { name: "applause", at: 0.2, vol: 0.35 }] },
  { id: "beenThere", scene: "haircut", line: "r05", lead: 0.4, tail: 0.9, shot: cam(850, 570, 800, 440), sfx: [{ name: "laugh_big", at: 2.75, vol: 0.4 }] },
  // the competition is watching
  { id: "whatDoing", scene: "peek", line: "d03", lead: 0.6, tail: 0.2, shot: { ...window, push: 1.05 }, sfx: [{ name: "squelch", at: 0.2, vol: 0.4 }] },
  { id: "hands", scene: "peek", line: "v03", lead: 0.4, tail: 0.5, shot: cam(1560, 575, 860, 460), sfx: [{ name: "squelch", at: 0.2, vol: 0.4 }, { name: "squelch", at: 0.9, vol: 0.4 }] },
  { id: "showOff", scene: "peek", line: "d04", lead: 0.3, tail: 0.8, shot: { ...window, push: 1.1 }, sfx: [{ name: "laugh_big", at: 1.3, vol: 0.38 }] },
  { id: "noon", scene: "dump", line: "n03", lead: 0.4, tail: 0.4, shot: { ...cam(900, 570, 1560, 960, 900, 560), push: 1.05 }, sfx: [{ name: "crickets", at: 0, vol: 0.4 }] },
  { id: "bossGo", scene: "dump", line: "d05", lead: 0.4, tail: 1.5, shot: { ...cam(800, 580, 1200, 760, 620, 580) }, cuts: [{ at: 1.9, shot: { ...cam(330, 770, 700, 420), push: 1.06 } }], sfx: [{ name: "coo", at: 2.1, vol: 0.8 }, { name: "bell", at: 3.0, vol: 0.5 }] },
  { id: "dumped", scene: "dump", line: "v04", lead: 0.5, tail: 0.9, shot: { ...cam(1120, 580, 900, 640, 1120, 580), push: 1.05 }, sfx: [{ name: "laugh_big", at: 1.9, vol: 0.4 }] },
  // two normal strangers
  { id: "strangers", scene: "spy", line: "v05", lead: 1.0, tail: 0.5, shot: spies, sfx: [{ name: "bell", at: 0.1, vol: 0.5 }, { name: "laugh_small", at: 0.7, vol: 0.35 }] },
  { id: "whatsUp", scene: "spy", line: "r06", lead: 0.7, tail: 0.4, shot: { ...cam(960, 570, 800, 440), push: 1.06 }, sfx: [{ name: "laugh_small", at: 3.15, vol: 0.35 }] },
  { id: "wizard", scene: "spy", line: "d06", lead: 0.6, tail: 0.6, shot: { ...spies, snap: { at: 0.4, to: 1.2 } }, sfx: [{ name: "plop", at: 0.3, vol: 0.7 }, { name: "laugh_big", at: 1.0, vol: 0.35 }] },
  { id: "sit", scene: "spy", line: "r07", lead: 0.2, tail: 0.3, shot: cam(960, 570, 800, 440) },
  { id: "aComb", scene: "comb", line: "r08", lead: 1.1, tail: 0.3, shot: { ...cam(1030, 520, 1000, 640), push: 1.05 }, sfx: [{ name: "buzz_cut", at: 0, vol: 0.3 }, { name: "pop", at: 0.8, vol: 0.9 }] },
  { id: "nineYears", scene: "comb", line: "d07", lead: 0.4, tail: 0.8, shot: { ...cam(1070, 520, 920, 600), snap: { at: 0.35, to: 1.12 } }, sfx: [{ name: "laugh_big", at: 1.8, vol: 0.4 }] },
  { id: "handsome", scene: "reveal", line: "v06", lead: 1.3, tail: 0.4, shot: cam(1060, 560, 1200, 760, 1060, 570), cuts: [{ at: 1.2, shot: { ...cam(890, 570, 760, 430), push: 1.08 } }], sfx: [{ name: "ding", at: 0.1, vol: 0.9 }, { name: "applause", at: 0.2, vol: 0.45 }] },
  { id: "beautiful", scene: "reveal", line: "d08", lead: 0.8, tail: 1.1, shot: { ...cam(1240, 560, 760, 430), push: 1.12 }, sfx: [{ name: "laugh_big", at: 1.6, vol: 0.38 }] },
  { id: "learn", scene: "train", line: "r09", lead: 0.4, tail: 0.4, shot: cam(860, 570, 860, 450) },
  { id: "easy", scene: "train", line: "r10", lead: 0.9, tail: 1.7, shot: { ...train, push: 1.12 }, sfx: [{ name: "buzz_cut", at: 1.3, vol: 0.4 }, { name: "pop", at: POP, vol: 1 }, { name: "slam", at: POP, vol: 0.4 }] },
  { id: "dayOne", scene: "train", line: "r11", lead: 1.6, tail: 1.3, shot: { ...train, snap: { at: 0.9, to: 1.1 } }, cuts: [{ at: 1.5, shot: cam(860, 570, 860, 450) }], sfx: [{ name: "crickets", at: 0, vol: 0.5 }, { name: "laugh_big", at: 4.6, vol: 0.42 }, { name: "applause", at: 4.8, vol: 0.4 }] },
  { id: "endCard", scene: "endCard", dur: 6, shot: cam(0, 0, 1920, 1080), sfx: [{ name: "slam", at: 1.5, vol: 0.7 }, { name: "applause", at: 4.2, vol: 0.5 }] },
  // after the credits
  { id: "canYouFix", scene: "gus", line: "g01", lead: 1.0, tail: 0.4, shot: door, sfx: [{ name: "bell", at: 0.1, vol: 0.5 }, { name: "pop", at: 0.8, vol: 0.5 }] },
  { id: "notMagic", scene: "gus", line: "r12", lead: 2.0, tail: 0.5, shot: { ...cam(830, 570, 800, 440), push: 1.14 }, sfx: [{ name: "crickets", at: 0.1, vol: 0.5 }, { name: "laugh_big", at: 4.1, vol: 0.42 }] },
  { id: "lastCoo", scene: "gus", dur: 1.9, shot: { ...cam(1160, 640, 760, 430), snap: { at: 0.4, to: 1.3 } }, sfx: [{ name: "coo", at: 0.45, vol: 1 }, { name: "laugh_small", at: 0.9, vol: 0.4 }] },
  { id: "black", scene: "black", dur: 1.2, shot: cam(0, 0, 100, 100) },
];
export const music: Music[] = [
  { name: "bed", from: "twoBarbers", to: "terrible", vol: 0.15, loop: true }, { name: "chase", from: "ride", to: "ride", vol: 0.45, loop: true },
  { name: "theme", from: "title", to: "title", vol: 0.75 }, { name: "bed", from: "cut", to: "beenThere", vol: 0.18, loop: true }, { name: "night", from: "noon", to: "dumped", vol: 0.16, loop: true },
  { name: "chase", from: "strangers", to: "wizard", vol: 0.12, loop: true }, { name: "bed", from: "handsome", to: "beautiful", vol: 0.15, loop: true },
  { name: "theme", from: "endCard", to: "endCard", vol: 0.7 }, { name: "night", from: "canYouFix", to: "lastCoo", vol: 0.14, loop: true },
];
export const wipes = ["title", "whoDid", "cut", "whatDoing", "noon", "strangers", "aComb", "learn", "endCard", "canYouFix"];
export const placed = place(beats, lines, voices);
export const totalFrames = placed.reduce((n, b) => n + b.frames, 0);
/** Stand-alone moments for posting: [name, first beat, last beat] */
export const clips = [["meet-rasmid", "sign", "goodOne"], ["who-did-this", "whoDid", "beenThere"], ["two-normal-strangers", "strangers", "dayOne"]] as const;
export const cues = cueList(placed, voices, music);
