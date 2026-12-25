import { cueList, Music } from "../../engine/cues";
import { Beat, Line, place, Voices } from "../../engine/timeline";
import script from "./script.json";
import voicesJson from "./voices.json";

export const voices = voicesJson as Voices;
const lines: Line[] = script.lines;
const cam = (x: number, y: number, w: number, tw: number, tx = x, ty = y) => ({ wide: { x, y, w }, tall: { x: tx, y: ty, w: tw } });

const two = cam(610, 590, 1080, 720, 600, 580), hatTwo = cam(610, 530, 1240, 740, 600, 560), vin = cam(400, 575, 760, 430), dezIn = cam(810, 575, 760, 430);
const stage = cam(1040, 580, 1270, 900, 1040, 560), gus = cam(1040, 530, 800, 460), hair = cam(1040, 445, 600, 420, 1040, 470);
const crowd = cam(640, 600, 1500, 980, 760, 560), street = cam(960, 560, 1860, 1120, 1010, 480);

export const beats: Beat[] = [
  // cold open
  { id: "fall", scene: "boxStreet", line: "n01", lead: 0.5, tail: 0.3, shot: { ...cam(2210, 540, 1500, 1040, 2230, 480), push: 1.08 }, sfx: [{ name: "coo", at: 0.3, vol: 0.2 }] },
  { id: "ownsBox", scene: "boxStreet", line: "n02", lead: 0.3, tail: 0.3, shot: { ...cam(2430, 640, 900, 460, 2480, 640), push: 1.05 }, sfx: [{ name: "laugh_small", at: 1.7, vol: 0.3 }] },
  { id: "niceBox", scene: "boxStreet", line: "v01", lead: 0.3, tail: 1.9, shot: cam(2430, 640, 900, 460, 2480, 640), cuts: [{ at: 2.0, shot: cam(2370, 700, 1040, 520, 2480, 680) }], sfx: [{ name: "crash", at: 1.95, vol: 0.7 }, { name: "coo", at: 2.6, vol: 0.5 }, { name: "laugh_big", at: 2.2, vol: 0.38 }] },
  { id: "title", scene: "title", dur: 5.6, shot: cam(0, 0, 1920, 1080), sfx: [{ name: "slam", at: 4.6, vol: 0.6 }] },
  // the interview
  { id: "needJob", scene: "shop", line: "v02", lead: 0.7, tail: 0.35, shot: { ...two, push: 1.06 }, sfx: [{ name: "bell", at: 0.1, vol: 0.5 }] },
  { id: "haNo", scene: "shop", line: "d01", lead: 0.25, tail: 0.6, shot: dezIn, sfx: [{ name: "laugh_small", at: 1.0, vol: 0.35 }] },
  { id: "awards", scene: "shop", line: "v03", lead: 0.2, tail: 0.3, shot: vin },
  { id: "canSweep", scene: "shop", line: "d02", lead: 0.7, tail: 0.3, shot: { ...dezIn, push: 1.06 } },
  { id: "yes", scene: "shop", line: "v04", lead: 0.9, tail: 0.9, shot: { ...vin, push: 1.15 }, sfx: [{ name: "crickets", at: 0, vol: 0.4 }, { name: "laugh_big", at: 1.2, vol: 0.4 }] },
  // the new career
  { id: "career", scene: "sweep", line: "n03", lead: 0.4, tail: 0.4, shot: { ...cam(820, 600, 1350, 700, 760, 600), push: 1.05 }, sfx: [{ name: "step", at: 0.6, vol: 0.4 }, { name: "step", at: 1.2, vol: 0.4 }, { name: "step", at: 1.8, vol: 0.4 }, { name: "step", at: 2.4, vol: 0.4 }] },
  { id: "gust", scene: "sweep", dur: 3.0, shot: cam(820, 600, 1350, 700, 760, 600), cuts: [{ at: 1.7, shot: { ...cam(700, 575, 760, 430), push: 1.08 } }], sfx: [{ name: "flap", at: 0.15, vol: 1 }, { name: "whoosh", at: 0.6, vol: 0.8 }, { name: "coo", at: 1.3, vol: 0.5 }, { name: "laugh_big", at: 1.9, vol: 0.4 }] },
  { id: "isPigeon", scene: "wash", line: "v05", lead: 0.8, tail: 0.4, shot: cam(880, 610, 960, 560, 880, 600), sfx: [{ name: "squelch", at: 0.1, vol: 0.6 }, { name: "squelch", at: 0.5, vol: 0.6 }] },
  { id: "bestCustomer", scene: "wash", line: "d03", lead: 0.25, tail: 0.3, shot: cam(1335, 600, 900, 440, 1335, 600) },
  { id: "shake", scene: "wash", dur: 1.9, shot: { ...cam(880, 610, 960, 560, 880, 600), shake: { at: 0.3, for: 0.5, amount: 5 } }, sfx: [{ name: "flap", at: 0.3, vol: 0.8 }, { name: "plop", at: 0.8, vol: 0.8 }, { name: "laugh_small", at: 0.9, vol: 0.4 }] },
  { id: "lunch", scene: "wash", line: "d04", lead: 0.3, tail: 0.6, shot: cam(1335, 600, 900, 440, 1335, 600) },
  // a customer
  { id: "fixThis", scene: "shop", line: "w01", lead: 0.5, tail: 0.5, shot: hatTwo, sfx: [{ name: "bell", at: 0, vol: 0.5 }, { name: "pop", at: 1.6, vol: 0.6 }] },
  { id: "sitDown", scene: "shop", line: "v06", lead: 1.9, tail: 0.6, shot: { ...dezIn, snap: { at: 1.5, to: 1.25 } }, sfx: [{ name: "sproing", at: 1.45, vol: 0.4 }] },
  { id: "magic", scene: "makeover", dur: 3.4, shot: { ...stage, shake: { at: 0.2, for: 3, amount: 4 } }, sfx: [{ name: "whir", at: 0, vol: 0.5 }, { name: "buzz_cut", at: 0.3, vol: 0.5 }, { name: "paper", at: 0.9, vol: 0.6 }, { name: "paper", at: 1.6, vol: 0.6 }, { name: "paper", at: 2.3, vol: 0.6 }] },
  { id: "rich", scene: "makeover", line: "w02", lead: 1.5, tail: 1.1, shot: { ...cam(1040, 560, 900, 500), push: 1.12 }, sfx: [{ name: "ding", at: 0.1, vol: 0.9 }, { name: "ding", at: 0.7, vol: 0.6 }, { name: "applause", at: 0.4, vol: 0.4 }, { name: "laugh_small", at: 2.4, vol: 0.4 }] },
  { id: "word", scene: "line", line: "n04", lead: 0.5, tail: 1.0, shot: crowd, sfx: [{ name: "applause", at: 0.2, vol: 0.45 }, { name: "bell", at: 0.1, vol: 0.5 }, { name: "bell", at: 0.6, vol: 0.5 }] },
  { id: "whatIs", scene: "line", line: "d05", lead: 0.6, tail: 0.7, shot: { ...cam(90, 580, 860, 430), snap: { at: 0.45, to: 1.12 } }, sfx: [{ name: "bell", at: 0, vol: 0.5 }, { name: "plop", at: 0.5, vol: 0.8 }, { name: "laugh_small", at: 1.7, vol: 0.35 }] },
  { id: "better", scene: "line", line: "k01", lead: 0.2, tail: 0.5, shot: cam(715, 640, 720, 390), sfx: [{ name: "laugh_big", at: 1.3, vol: 0.4 }] },
  { id: "battleCry", scene: "line", line: "d06", lead: 0.2, tail: 0.4, shot: { ...cam(90, 575, 760, 420), push: 1.15, shake: { at: 0.2, for: 1.6, amount: 5 } }, sfx: [{ name: "slam", at: 0.15, vol: 0.7 }] },
  { id: "who", scene: "line", line: "v07", lead: 0.2, tail: 1.5, shot: cam(1130, 580, 800, 430), cuts: [{ at: 2.5, shot: { ...cam(880, 590, 700, 400), push: 1.12 } }], sfx: [{ name: "crickets", at: 2.4, vol: 0.4 }] },
  // the barber battle
  { id: "threeHairs", scene: "battle", line: "g01", lead: 1.2, tail: 0.4, shot: stage, cuts: [{ at: 1.1, shot: { ...gus, push: 1.06 } }], sfx: [{ name: "slam", at: 0.3, vol: 0.7 }, { name: "applause", at: 0.35, vol: 0.4 }] },
  { id: "two", scene: "battle", line: "g02", lead: 1.9, tail: 0.5, shot: stage, cuts: [{ at: 1.0, shot: gus }], sfx: [{ name: "buzz_cut", at: 0.4, vol: 0.5 }, { name: "pop", at: 1.1, vol: 0.8 }] },
  { id: "one", scene: "battle", line: "g03", lead: 1.6, tail: 0.6, shot: stage, cuts: [{ at: 0.75, shot: gus }], sfx: [{ name: "paper", at: 0.4, vol: 0.7 }, { name: "pop", at: 0.85, vol: 0.8 }, { name: "laugh_small", at: 1.9, vol: 0.35 }] },
  { id: "lastHair", scene: "battle", dur: 3.4, shot: { ...hair, push: 1.35 }, sfx: [{ name: "slowmo", at: 0, vol: 0.9 }] },
  { id: "gone", scene: "battle", dur: 2.6, shot: gus, sfx: [{ name: "pop", at: 0.05, vol: 0.9 }, { name: "crickets", at: 0.7, vol: 0.6 }] },
  { id: "fifty", scene: "battle", line: "g04", lead: 0.2, tail: 0.5, shot: { ...gus, push: 1.18 }, sfx: [{ name: "laugh_big", at: 2.4, vol: 0.38 }] },
  { id: "drop", scene: "battle", dur: 2.7, shot: cam(1040, 495, 1520, 900, 1040, 560), cuts: [{ at: 1.55, shot: { ...gus, snap: { at: 0.35, to: 1.12 } } }], sfx: [{ name: "flap", at: 0.1, vol: 0.9 }, { name: "plop", at: 1.7, vol: 1 }, { name: "ding", at: 2.05, vol: 0.8 }] },
  { id: "aHaircut", scene: "battle", line: "g05", lead: 0.2, tail: 1.1, shot: gus, sfx: [{ name: "applause", at: 1.3, vol: 0.5 }, { name: "laugh_small", at: 1.4, vol: 0.35 }] },
  { id: "myHair", scene: "battle", line: "i01", lead: 0.2, tail: 0.3, shot: { ...cam(330, 575, 760, 420), snap: { at: 0.85, to: 1.15 } } },
  { id: "notAnymore", scene: "battle", line: "g06", lead: 0.35, tail: 0.3, shot: gus, sfx: [{ name: "whoosh", at: 0.9, vol: 0.7 }] },
  { id: "chaseA", scene: "chase", dur: 3.2, shot: street, sfx: [{ name: "laugh_small", at: 1.4, vol: 0.35 }] },
  { id: "chaseB", scene: "chase", dur: 3.2, shot: street, sfx: [{ name: "flap", at: 0.2, vol: 0.9 }, { name: "flap", at: 1.3, vol: 0.9 }, { name: "laugh_big", at: 1.3, vol: 0.4 }] },
  // the winner
  { id: "oneWinner", scene: "boss", line: "n05", lead: 0.5, tail: 1.0, shot: { ...cam(1215, 330, 620, 400), push: 1.08 }, sfx: [{ name: "ding", at: 2.5, vol: 0.7 }, { name: "applause", at: 2.6, vol: 0.4 }] },
  { id: "faster", scene: "boss", line: "d07", lead: 0.3, tail: 0.5, shot: cam(1040, 590, 1250, 480, 1400, 590), sfx: [{ name: "step", at: 0.4, vol: 0.4 }, { name: "step", at: 1.2, vol: 0.4 }, { name: "laugh_small", at: 2.3, vol: 0.35 }] },
  { id: "hate", scene: "boss", line: "v08", lead: 0.3, tail: 0.4, shot: cam(690, 580, 800, 430), sfx: [{ name: "laugh_big", at: 1.4, vol: 0.38 }] },
  { id: "stare", scene: "boss", dur: 1.6, shot: { ...cam(1020, 670, 700, 400), snap: { at: 0.5, to: 1.45 } }, sfx: [{ name: "coo", at: 0.55, vol: 1 }] },
  { id: "sorry", scene: "boss", line: "d08", lead: 0.2, tail: 1.7, shot: cam(1040, 590, 1250, 480, 1400, 590), cuts: [{ at: 1.2, shot: cam(1040, 590, 1250, 900, 1040, 560) }], sfx: [{ name: "step", at: 0.9, vol: 0.5 }, { name: "step", at: 1.2, vol: 0.5 }, { name: "step", at: 1.5, vol: 0.5 }, { name: "laugh_big", at: 1.0, vol: 0.42 }, { name: "applause", at: 1.3, vol: 0.4 }] },
  { id: "endCard", scene: "endCard", dur: 6, shot: cam(0, 0, 1920, 1080), sfx: [{ name: "applause", at: 4.4, vol: 0.5 }] },
  // after the credits
  { id: "whoAre", scene: "office", line: "b01", lead: 0.9, tail: 0.4, shot: cam(1030, 580, 1050, 640, 1025, 590) },
  { id: "itsMe", scene: "office", line: "w03", lead: 0.2, tail: 0.3, shot: cam(860, 540, 850, 460) },
  { id: "hatBack", scene: "office", line: "b02", lead: 1.4, tail: 1.9, shot: { ...cam(1195, 560, 760, 420), push: 1.1 }, cuts: [{ at: 2.85, shot: cam(860, 530, 900, 480) }], sfx: [{ name: "crickets", at: 0, vol: 0.5 }, { name: "plop", at: 3.25, vol: 1 }, { name: "spin", at: 3.4, vol: 0.6 }, { name: "laugh_big", at: 3.4, vol: 0.45 }] },
  { id: "black", scene: "black", dur: 1.2, shot: cam(0, 0, 100, 100) },
];
export const music: Music[] = [
  { name: "night", from: "fall", to: "niceBox", vol: 0.2, loop: true }, { name: "theme", from: "title", to: "title", vol: 0.75 },
  { name: "bed", from: "career", to: "shake", vol: 0.15, loop: true }, { name: "chase", from: "magic", to: "magic", vol: 0.5 },
  { name: "bed", from: "word", to: "word", vol: 0.16 }, { name: "chase", from: "threeHairs", to: "one", vol: 0.16, loop: true },
  { name: "chase", from: "chaseA", to: "chaseB", vol: 0.55, loop: true }, { name: "bed", from: "oneWinner", to: "faster", vol: 0.15, loop: true },
  { name: "theme", from: "endCard", to: "endCard", vol: 0.7 },
];
export const wipes = ["title", "needJob", "career", "isPigeon", "fixThis", "word", "threeHairs", "chaseA", "oneWinner", "endCard", "whoAre"];
export const placed = place(beats, lines, voices);
export const totalFrames = placed.reduce((n, b) => n + b.frames, 0);
/** Stand-alone moments for posting: [name, first beat, last beat] */
export const clips = [["cant-sweep", "needJob", "shake"], ["i-look-rich", "fixThis", "battleCry"], ["three-hairs", "threeHairs", "chaseB"]] as const;
export const cues = cueList(placed, voices, music);
