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

const clock = cam(824, 210, 330, 210), room = cam(960, 575, 1780, 1000, 1330, 560), trio = cam(1430, 580, 1040, 800);
const ras = cam(1180, 575, 800, 460), dez = cam(1450, 575, 800, 460), door = cam(190, 560, 880, 520, 170, 560);
const chair = cam(960, 580, 1240, 820), teen = cam(960, 560, 760, 460), rasL = cam(640, 575, 800, 460);
const twins = cam(960, 610, 1240, 700, 920, 600), seat = cam(960, 600, 820, 500), bite = cam(960, 590, 1000, 640), till = cam(720, 580, 1040, 720);
const desk = cam(960, 560, 1240, 860), ending = cam(1180, 575, 1060, 800), gus = cam(470, 640, 720, 460);

export const beats: Beat[] = [
  { id: "danger", scene: "outside", line: "n01", lead: 0.5, tail: 0.3, shot: { ...cam(960, 520, 1860, 1120, 1010, 480), push: 1.12 } },
  { id: "fiveTo", scene: "clock", line: "n02", lead: 0.7, tail: 0.6, shot: { ...clock, push: 1.12 }, sfx: [0, 1, 2].map((at) => ({ name: "tick", at, vol: 0.7 })) },
  { id: "nobody", scene: "hold", line: "r01", lead: 0.4, tail: 0.5, shot: { ...ras, push: 1.08 }, cuts: [{ at: after("r01", 0.4, 0.1), shot: room }] },
  { id: "blink", scene: "hold", line: "d01", lead: 1.0, tail: 0.3, shot: room, cuts: [{ at: 0.85, shot: dez }], sfx: [{ name: "tick", at: 0, vol: 0.6 }] },
  { id: "chale", scene: "hold", line: "r02", lead: 0.3, tail: 0.9, shot: ras, cuts: [{ at: after("r02", 0.3, 0.25), shot: clock }], sfx: [{ name: "laugh_small", at: after("r02", 0.3, 0.05), vol: 0.35 }, { name: "tick", at: after("r02", 0.3, 0.25), vol: 0.7 }] },
  { id: "stillOpen", scene: "hold", line: "h01", lead: 0.9, tail: 0.4, shot: { ...door, snap: { at: 0.25, to: 1.1 } }, sfx: [{ name: "bell", at: 0.05, vol: 0.9 }] },
  { id: "aw", scene: "hold", line: "r03", lead: 0.7, tail: 0.8, shot: { ...ras, snap: { at: 0.3, to: 1.16 } }, sfx: [{ name: "laugh_big", at: after("r03", 0.7, 0.1), vol: 0.42 }] },
  { id: "quickOne", scene: "hold", line: "h02", lead: 0.3, tail: 0.3, shot: door },
  { id: "justOne", scene: "hold", line: "r04", lead: 0.35, tail: 0.3, shot: ras },
  { id: "comeIn", scene: "hold", line: "h03", lead: 0.3, tail: 2.9, shot: door, cuts: [{ at: after("h03", 0.3, 0.15), shot: { ...cam(730, 610, 1300, 660, 745, 600), push: 1.05 } }], sfx: [...[0, 1, 2, 3].map((i) => ({ name: "pop", at: after("h03", 0.3, 0.4 + i * 0.5), vol: 0.8 })), { name: "slam", at: after("h03", 0.3, 1.95), vol: 0.5 }] },
  { id: "notOne", scene: "hold", line: "v01", lead: 0.5, tail: 0.3, shot: { ...trio, push: 1.05 } },
  { id: "iCount", scene: "hold", line: "d02", lead: 0.3, tail: 1.0, shot: dez, sfx: [{ name: "laugh_big", at: after("d02", 0.3, 0.1), vol: 0.42 }] },
  { id: "title", scene: "title", dur: 5.6, shot: cam(0, 0, 1920, 1080), sfx: [{ name: "slam", at: 4.6, vol: 0.6 }] },
  // number one: the broccoli
  { id: "broccoli", scene: "broc", line: "t01", lead: 0.7, tail: 0.4, shot: chair, cuts: [{ at: 0.6, shot: teen }] },
  { id: "theWhat", scene: "broc", line: "r05", lead: 0.4, tail: 0.3, shot: rasL },
  { id: "theBroc", scene: "broc", line: "t02", lead: 0.3, tail: 0.4, shot: teen },
  { id: "likeThis", scene: "broc", line: "d03", lead: 0.7, tail: 0.5, shot: { ...cam(1240, 570, 860, 560, 1290, 570), snap: { at: 0.1, to: 1.06 } }, sfx: [{ name: "pop", at: 0.1, vol: 0.9 }, { name: "laugh_small", at: 0.7, vol: 0.3 }] },
  { id: "perfect", scene: "broc", line: "t03", lead: 1.9, tail: 1.2, shot: { ...teen, shake: { at: 0, for: 0.9, amount: 5 } }, sfx: [{ name: "buzz_cut", at: 0, vol: 0.4 }, { name: "ding", at: 1.05, vol: 0.9 }, { name: "laugh_big", at: 1.2, vol: 0.4 }] },
  { id: "school", scene: "broc", line: "r06", lead: 0.3, tail: 0.7, shot: { ...rasL, push: 1.12 } },
  // numbers two and three, supposedly
  { id: "allDone", scene: "twins", line: "d04", lead: 0.9, tail: 0.3, shot: twins, sfx: [{ name: "buzz_cut", at: 0, vol: 0.4 }, { name: "ding", at: 0.8, vol: 0.6 }] },
  { id: "myTurn", scene: "twins", line: "k01", lead: 0.5, tail: 0.4, shot: seat, sfx: [{ name: "pop", at: 0.2, vol: 0.8 }] },
  { id: "didntI", scene: "twins", line: "d05", lead: 0.4, tail: 0.3, shot: cam(690, 520, 760, 460) },
  { id: "nope", scene: "twins", line: "k02", lead: 0.4, tail: 0.5, shot: { ...seat, push: 1.12 } },
  { id: "again", scene: "twins", dur: 3.2, shot: seat, cuts: [{ at: 1.1, shot: { ...seat, snap: { at: 0, to: 1.12 } } }, { at: 2.2, shot: { ...seat, snap: { at: 0, to: 1.25 } } }], sfx: [{ name: "buzz_cut", at: 0, vol: 0.4 }, { name: "ding", at: 1.0, vol: 0.7 }, { name: "buzz_cut", at: 1.2, vol: 0.4 }, { name: "ding", at: 2.1, vol: 0.9 }, { name: "laugh_small", at: 2.3, vol: 0.4 }] },
  { id: "sameKid", scene: "twins", line: "v02", lead: 1.2, tail: 0.4, shot: { ...cam(1190, 600, 1180, 760, 1130, 600) }, sfx: [{ name: "laugh_big", at: after("v02", 1.2), vol: 0.4 }] },
  { id: "isFun", scene: "twins", line: "k03", lead: 0.5, tail: 0.8, shot: { ...seat, push: 1.08 } },
  // number four
  { id: "oneBite", scene: "bite", line: "r07", lead: 0.5, tail: 0.3, shot: cam(820, 590, 960, 640, 820, 600) },
  { id: "onlyBarbers", scene: "bite", line: "h04", lead: 0.4, tail: 0.4, shot: cam(1470, 575, 800, 460) },
  { id: "chomp", scene: "bite", dur: 1.5, shot: { ...cam(1000, 640, 620, 500, 1040, 640), snap: { at: 0.6, to: 1.35 } }, sfx: [{ name: "slowmo", at: 0, vol: 0.3 }, { name: "chomp", at: 0.95, vol: 1 }] },
  { id: "getHimOff", scene: "chase", line: "v03", lead: 0.3, tail: 1.6, shot: { ...bite, shake: { at: 0, for: 4, amount: 6 } }, sfx: [{ name: "chomp", at: after("v03", 0.3, 0.2), vol: 0.8 }, { name: "crash", at: after("v03", 0.3, 0.9), vol: 0.5 }, { name: "laugh_big", at: after("v03", 0.3, 0.1), vol: 0.42 }] },
  { id: "threeHours", scene: "spin", line: "n03", lead: 0.4, tail: 0.7, shot: { ...clock, push: 1.1 }, sfx: [{ name: "spin", at: 0, vol: 0.5 }, { name: "ding", at: after("n03", 0.4), vol: 0.6 }] },
  // the bill
  { id: "allFour", scene: "pay", line: "r08", lead: 1.5, tail: 0.4, shot: { ...cam(1130, 590, 1560, 960, 1230, 590), push: 1.03 }, cuts: [{ at: 1.4, shot: till }] },
  { id: "haveCoupon", scene: "pay", line: "h05", lead: 0.6, tail: 0.6, shot: { ...cam(620, 585, 760, 470, 590, 580) } },
  { id: "forPizza", scene: "pay", line: "r09", lead: 0.7, tail: 0.6, shot: cam(860, 580, 760, 460), sfx: [{ name: "paper", at: 0.1, vol: 0.5 }, { name: "laugh_small", at: after("r09", 0.7), vol: 0.35 }] },
  { id: "soNo", scene: "pay", line: "h06", lead: 0.6, tail: 1.0, shot: cam(560, 580, 760, 460), cuts: [{ at: after("h06", 0.6, 0.15), shot: cam(860, 580, 700, 430) }], sfx: [{ name: "laugh_big", at: after("h06", 0.6, 0.25), vol: 0.4 }] },
  { id: "okMyTurn", scene: "pay", line: "h07", lead: 0.4, tail: 2.0, shot: cam(560, 580, 760, 460), cuts: [{ at: after("h07", 0.4, 0.1), shot: { ...cam(600, 480, 980, 700, 580, 480), shake: { at: 0.35, for: 0.4, amount: 14 } } }], sfx: [{ name: "pop", at: after("h07", 0.4, 0.35), vol: 0.9 }, { name: "sproing", at: after("h07", 0.4, 0.45), vol: 1 }, { name: "laugh_big", at: after("h07", 0.4, 0.8), vol: 0.45 }] },
  { id: "diosMio", scene: "pay", line: "r10", lead: 0.6, tail: 0.5, shot: { ...cam(860, 580, 760, 460), push: 1.15 } },
  { id: "gotThis", scene: "pay", line: "r11", lead: 0.6, tail: 0.5, shot: { ...cam(860, 580, 760, 460), snap: { at: 0.4, to: 1.12 } }, sfx: [{ name: "whoosh", at: 0.35, vol: 0.5 }, { name: "buzz", at: after("r11", 0.6), vol: 0.5 }] },
  { id: "flash", scene: "flash", dur: 3.4, shot: { ...desk, shake: { at: 0, for: 3.4, amount: 7 }, push: 1.08 }, sfx: [{ name: "buzz_cut", at: 0, vol: 0.5 }, { name: "whoosh", at: 0.5, vol: 0.5 }, { name: "whoosh", at: 1.3, vol: 0.5 }, { name: "buzz_cut", at: 1.7, vol: 0.5 }, { name: "whoosh", at: 2.3, vol: 0.5 }] },
  { id: "thatsQuick", scene: "reveal", line: "r12", lead: 1.9, tail: 0.7, shot: { ...desk, push: 1.05 }, cuts: [{ at: 1.7, shot: cam(620, 575, 800, 470) }], sfx: [{ name: "ding", at: 0, vol: 1 }, { name: "applause", at: 0.1, vol: 0.45 }] },
  // the way out
  { id: "tomorrow", scene: "bye", line: "h08", lead: 0.5, tail: 0.3, shot: cam(330, 580, 900, 560, 250, 580) },
  { id: "noR", scene: "bye", line: "r13", lead: 0.25, tail: 0.15, shot: cam(1180, 575, 700, 430) },
  { id: "noV", scene: "bye", line: "v04", lead: 0.15, tail: 0.15, shot: cam(1720, 575, 700, 430, 1700, 575) },
  { id: "whatTime", scene: "bye", line: "d06", lead: 0.25, tail: 1.3, shot: cam(1450, 575, 700, 430), cuts: [{ at: after("d06", 0.25, 0.25), shot: { ...trio, push: 1.05 } }], sfx: [{ name: "laugh_big", at: after("d06", 0.25, 0.2), vol: 0.45 }] },
  { id: "forReal", scene: "locked", line: "r14", lead: 1.3, tail: 0.6, shot: { ...cam(65, 400, 560, 380), push: 1.08 }, cuts: [{ at: 1.2, shot: ras }], sfx: [{ name: "slam", at: 0.1, vol: 0.5 }, { name: "paper", at: 0.6, vol: 0.6 }] },
  { id: "amINext", scene: "locked", line: "g01", lead: 1.5, tail: 0.8, shot: { ...trio, push: 1.04 }, cuts: [{ at: 0.6, shot: gus }], sfx: [{ name: "paper", at: 0.2, vol: 1 }, { name: "paper", at: 1.0, vol: 0.7 }, { name: "laugh_big", at: after("g01", 1.5, 0.05), vol: 0.45 }] },
  { id: "nobodyMove", scene: "locked", line: "r15", lead: 0.8, tail: 1.1, shot: { ...ending, snap: { at: 0.1, to: 1.08 } }, sfx: [{ name: "tick", at: after("r15", 0.8, 0.1), vol: 0.6 }] },
  { id: "endCard", scene: "endCard", dur: 6, shot: cam(0, 0, 1920, 1080), sfx: [{ name: "slam", at: 1.5, vol: 0.7 }, { name: "applause", at: 4.2, vol: 0.5 }] },
  { id: "seeYou", scene: "frozen", line: "g02", lead: 1.6, tail: 0.9, shot: { ...cam(960, 575, 1780, 1140, 960, 560) }, sfx: [{ name: "tick", at: 0, vol: 0.6 }, { name: "crickets", at: 0, vol: 0.4 }, { name: "laugh_big", at: after("g02", 1.6, 0.05), vol: 0.42 }] },
  { id: "lastCoo", scene: "frozen", dur: 1.6, shot: cam(1460, 500, 560, 380), sfx: [{ name: "coo", at: 0.4, vol: 1 }] },
  { id: "black", scene: "black", dur: 1.2, shot: cam(0, 0, 100, 100) },
];
export const music: Music[] = [
  { name: "night", from: "danger", to: "danger", vol: 0.18, loop: true }, { name: "bed", from: "comeIn", to: "iCount", vol: 0.13, loop: true }, { name: "theme", from: "title", to: "title", vol: 0.75 },
  { name: "bed", from: "broccoli", to: "isFun", vol: 0.13, loop: true }, { name: "chase", from: "chomp", to: "getHimOff", vol: 0.24, loop: true }, { name: "night", from: "allFour", to: "soNo", vol: 0.15, loop: true },
  { name: "chase", from: "flash", to: "flash", vol: 0.32, loop: true }, { name: "bed", from: "thatsQuick", to: "whatTime", vol: 0.14, loop: true }, { name: "theme", from: "endCard", to: "endCard", vol: 0.7 },
];
export const wipes = ["title", "broccoli", "allDone", "oneBite", "allFour", "tomorrow", "endCard"];
export const placed = place(beats, lines, voices);
export const totalFrames = placed.reduce((n, b) => n + b.frames, 0);
/** Stand-alone moments for posting: [name, first beat, last beat] */
export const clips = [["just-a-quick-one", "nobody", "iCount"], ["the-broccoli", "broccoli", "school"], ["same-kid", "allDone", "isFun"], ["dads-turn", "allFour", "whatTime"]] as const;
export const cues = cueList(placed, voices, music);
