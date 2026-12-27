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

const trio = cam(960, 580, 1240, 860), vince = cam(960, 575, 800, 460), dez = cam(660, 575, 800, 460), ras = cam(1260, 575, 800, 460), screen = cam(0, -60, 1560, 820);
const sus = cam(960, 560, 860, 480), rasR = cam(520, 575, 800, 460), cops = cam(1500, 575, 940, 640), room = cam(960, 580, 1640, 1000);
const board = cam(960, 500, 1640, 1080), bRas = cam(500, 575, 800, 460), bVin = cam(960, 575, 800, 460), bDez = cam(1430, 575, 800, 460), seat = cam(960, 560, 860, 500), rasS = cam(620, 575, 800, 460);

export const beats: Beat[] = [
  { id: "aReview", scene: "phone", line: "v01", lead: 0.9, tail: 0.3, shot: trio, cuts: [{ at: 0.8, shot: vince }], sfx: [{ name: "ding", at: 0.2, vol: 0.8 }] },
  { id: "isGood", scene: "phone", line: "d01", lead: 0.3, tail: 0.3, shot: dez },
  { id: "oneStar", scene: "screen1", line: "v02", lead: 0.9, tail: 0.7, shot: { ...screen, push: 1.06 }, sfx: [{ name: "pop", at: 0.35, vol: 0.8 }, { name: "slam", at: 0.75, vol: 0.4 }] },
  { id: "oneStarQ", scene: "phone", line: "r01", lead: 0.3, tail: 0.4, shot: { ...ras, snap: { at: 0.15, to: 1.16 } } },
  { id: "worst", scene: "screen1", line: "v03", lead: 0.4, tail: 0.5, shot: { ...screen, push: 1.08 } },
  { id: "anybody", scene: "phone", line: "d02", lead: 0.8, tail: 1.1, shot: trio, cuts: [{ at: 0.7, shot: dez }], sfx: [{ name: "crickets", at: 0, vol: 0.4 }, { name: "laugh_big", at: after("d02", 0.8, 0.1), vol: 0.42 }] },
  { id: "noDisrespect", scene: "phone", line: "r02", lead: 0.4, tail: 0.5, shot: { ...ras, push: 1.16 }, sfx: [{ name: "slam", at: after("r02", 0.4, 0.1), vol: 0.6 }] },
  { id: "title", scene: "title", dur: 5.6, shot: cam(0, 0, 1920, 1080), sfx: [{ name: "slam", at: 4.6, vol: 0.6 }] },
  // the investigation
  { id: "detectives", scene: "walk", line: "n01", lead: 0.7, tail: 1.6, shot: { ...cam(960, 560, 1600, 1000), push: 1.12 }, sfx: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5].map((at) => ({ name: "step", at, vol: 0.5 })) },
  { id: "aCoat", scene: "coat", line: "v04", lead: 0.6, tail: 0.3, shot: cam(930, 580, 1240, 780, 990, 580) },
  { id: "allBlack", scene: "coat", line: "r03", lead: 0.4, tail: 1.0, shot: ras, sfx: [{ name: "laugh_small", at: after("r03", 0.4, 0.05), vol: 0.4 }] },
  { id: "didYou", scene: "ask", line: "r04", lead: 0.9, tail: 0.4, shot: room, cuts: [{ at: 0.8, shot: rasR }], sfx: [{ name: "zap", at: 0, vol: 0.3 }] },
  { id: "twoStars", scene: "ask", line: "w01", lead: 0.4, tail: 0.3, shot: sus },
  { id: "thankYou", scene: "ask", line: "d03", lead: 0.4, tail: 0.9, shot: cops, sfx: [{ name: "laugh_big", at: after("d03", 0.4, 0.05), vol: 0.42 }] },
  { id: "longer", scene: "askMom", line: "m01", lead: 0.6, tail: 0.9, shot: { ...sus, push: 1.06 }, sfx: [{ name: "slam", at: 0, vol: 0.6 }, { name: "laugh_small", at: after("m01", 0.6, 0.05), vol: 0.35 }] },
  { id: "pizzaPlace", scene: "askDad", line: "h01", lead: 0.5, tail: 0.8, shot: sus, sfx: [{ name: "slam", at: 0, vol: 0.6 }, { name: "laugh_small", at: after("h01", 0.5, 0.05), vol: 0.35 }] },
  { id: "snarl", scene: "askKid", dur: 1.9, shot: { ...sus, snap: { at: 1.0, to: 1.3 } }, sfx: [{ name: "slam", at: 0, vol: 0.6 }, { name: "chomp", at: 1.05, vol: 1 }] },
  { id: "letHimGo", scene: "askKid", line: "v05", lead: 0.3, tail: 0.9, shot: cops, sfx: [{ name: "laugh_big", at: after("v05", 0.3, 0.05), vol: 0.42 }] },
  { id: "stillWaiting", scene: "askGus", line: "g01", lead: 0.7, tail: 1.2, shot: sus, sfx: [{ name: "slam", at: 0, vol: 0.6 }, { name: "laugh_big", at: after("g01", 0.7, 0.05), vol: 0.42 }] },
  { id: "talkBird", scene: "askBird", line: "d04", lead: 1.1, tail: 0.2, shot: cam(960, 640, 760, 480), cuts: [{ at: 1.0, shot: cam(1330, 575, 860, 560) }], sfx: [{ name: "slam", at: 0, vol: 0.6 }] },
  { id: "stare", scene: "askBird", dur: 2.9, shot: { ...cam(960, 660, 640, 420), push: 1.4 }, sfx: [{ name: "crickets", at: 0, vol: 0.4 }, { name: "coo", at: 1.9, vol: 1 }] },
  { id: "knows", scene: "askBird", line: "d05", lead: 0.4, tail: 0.4, shot: cam(1330, 575, 800, 460) },
  { id: "aPigeon", scene: "askBird", line: "r05", lead: 0.4, tail: 0.9, shot: rasR, sfx: [{ name: "laugh_big", at: after("r05", 0.4, 0.05), vol: 0.42 }] },
  // the break in the case
  { id: "nothing", scene: "board", line: "r06", lead: 1.4, tail: 0.5, shot: { ...board, push: 1.03 }, cuts: [{ at: 1.3, shot: bRas }] },
  { id: "aPicture", scene: "board", line: "v06", lead: 0.4, tail: 0.3, shot: bVin },
  { id: "thePicture", scene: "screen2", dur: 2.6, shot: { ...screen, push: 1.1 }, sfx: [{ name: "pop", at: 0.3, vol: 0.9 }, { name: "ding", at: 0.35, vol: 0.5 }] },
  { id: "pinkComb", scene: "board", line: "r07", lead: 0.5, tail: 1.9, shot: bRas, cuts: [{ at: after("r07", 0.5, 0.3), shot: { ...bDez, push: 1.12 } }], sfx: [{ name: "slowmo", at: after("r07", 0.5, 0.2), vol: 0.4 }] },
  { id: "lotsOf", scene: "board", line: "d06", lead: 0.2, tail: 0.3, shot: bDez },
  { id: "inHead", scene: "board", line: "r08", lead: 0.3, tail: 0.6, shot: cam(720, 575, 1040, 640, 700, 575), sfx: [{ name: "laugh_small", at: after("r08", 0.3, 0.05), vol: 0.35 }] },
  { id: "wasMe", scene: "board", line: "d07", lead: 0.5, tail: 0.5, shot: { ...bDez, snap: { at: 0.45, to: 1.15 } }, sfx: [{ name: "slam", at: 0.45, vol: 0.5 }] },
  { id: "firstDay", scene: "memory", line: "d08", lead: 0.5, tail: 1.5, shot: { ...cam(960, 560, 1040, 600), push: 1.08 }, sfx: [{ name: "buzz_cut", at: 0.2, vol: 0.35 }, { name: "squelch", at: after("d08", 0.5, 0.2), vol: 0.5 }, { name: "laugh_big", at: after("d08", 0.5, 0.4), vol: 0.42 }] },
  { id: "ownShop", scene: "board", line: "r09", lead: 0.4, tail: 0.4, shot: bRas },
  { id: "upset", scene: "board", line: "d09", lead: 0.5, tail: 1.2, shot: { ...bDez, push: 1.08 }, sfx: [{ name: "laugh_big", at: after("d09", 0.5, 0.05), vol: 0.42 }] },
  { id: "gotYou", scene: "board", line: "r10", lead: 0.6, tail: 0.5, shot: { ...cam(960, 580, 1440, 460, 500, 575) }, cuts: [{ at: 0.5, shot: { ...bRas, push: 1.08 } }] },
  // making it right
  { id: "theCut", scene: "cutting", dur: 3.6, shot: { ...cam(900, 540, 1160, 800), push: 1.1 }, sfx: [{ name: "buzz_cut", at: 0, vol: 0.4 }, { name: "buzz_cut", at: 1.7, vol: 0.4 }] },
  { id: "theStar", scene: "starred", dur: 2.4, shot: { ...cam(960, 500, 860, 520), push: 1.12 }, sfx: [{ name: "ding", at: 0, vol: 1 }, { name: "applause", at: 0.1, vol: 0.45 }] },
  { id: "bestCut", scene: "screen3", line: "v07", lead: 2.0, tail: 0.6, shot: { ...screen, push: 1.05 }, sfx: [0, 1, 2, 3, 4].map((i) => ({ name: "pop", at: 0.3 + i * 0.28, vol: 0.8 })).concat([{ name: "ding", at: 1.75, vol: 0.8 }]) },
  { id: "hairspray", scene: "starred", line: "r11", lead: 0.8, tail: 1.1, shot: { ...rasS, push: 1.08 }, sfx: [{ name: "laugh_big", at: after("r11", 0.8, 0.05), vol: 0.42 }] },
  { id: "moreReviews", scene: "phone2", line: "v08", lead: 0.7, tail: 0.3, shot: vince, sfx: [{ name: "ding", at: 0.1, vol: 0.9 }] },
  { id: "goodOnes", scene: "phone2", line: "r12", lead: 0.3, tail: 0.4, shot: ras },
  { id: "myFace", scene: "screen4", line: "v09", lead: 0.8, tail: 0.5, shot: { ...screen, push: 1.05 }, sfx: [{ name: "pop", at: 0.3, vol: 0.9 }] },
  { id: "flood", scene: "flood", dur: 3.6, shot: screen, sfx: [...[0.1, 0.6, 1.0, 1.35, 1.65, 1.95].map((at) => ({ name: "ding", at, vol: 0.8 })), { name: "laugh_big", at: 2.1, vol: 0.45 }] },
  { id: "diosMio", scene: "phone2", line: "r13", lead: 0.4, tail: 0.7, shot: trio, cuts: [{ at: 0.3, shot: { ...ras, push: 1.12 } }] },
  { id: "endCard", scene: "endCard", dur: 6, shot: cam(0, 0, 1920, 1080), sfx: [{ name: "slam", at: 1.5, vol: 0.7 }, { name: "applause", at: 4.2, vol: 0.5 }] },
  { id: "birdFive", scene: "peck", line: "r14", lead: 2.4, tail: 0.3, shot: cam(1600, 560, 600, 460), cuts: [{ at: 2.3, shot: cam(1290, 570, 1120, 700, 1440, 570) }], sfx: [...[0.4, 0.75, 1.1, 1.45, 1.8].map((at) => ({ name: "pop", at, vol: 0.8 })), { name: "coo", at: 2.0, vol: 0.8 }] },
  { id: "lying", scene: "peck", line: "d10", lead: 0.5, tail: 1.2, shot: { ...cam(1000, 575, 760, 460) }, sfx: [{ name: "laugh_big", at: after("d10", 0.5, 0.05), vol: 0.42 }] },
  { id: "black", scene: "black", dur: 1.2, shot: cam(0, 0, 100, 100) },
];
export const music: Music[] = [
  { name: "bed", from: "aReview", to: "isGood", vol: 0.14, loop: true }, { name: "theme", from: "title", to: "title", vol: 0.75 }, { name: "night", from: "detectives", to: "talkBird", vol: 0.2, loop: true },
  { name: "night", from: "nothing", to: "aPicture", vol: 0.2, loop: true }, { name: "bed", from: "firstDay", to: "firstDay", vol: 0.16, loop: true }, { name: "chase", from: "theCut", to: "theCut", vol: 0.26, loop: true },
  { name: "bed", from: "theStar", to: "hairspray", vol: 0.15, loop: true }, { name: "theme", from: "endCard", to: "endCard", vol: 0.7 },
];
export const wipes = ["title", "detectives", "aCoat", "didYou", "nothing", "firstDay", "theCut", "moreReviews", "endCard"];
export const placed = place(beats, lines, voices);
export const totalFrames = placed.reduce((n, b) => n + b.frames, 0);
/** Stand-alone moments for posting: [name, first beat, last beat] */
export const clips = [["one-star", "aReview", "noDisrespect"], ["the-suspects", "didYou", "aPigeon"], ["pink-comb", "nothing", "upset"], ["more-reviews", "moreReviews", "diosMio"]] as const;
export const cues = cueList(placed, voices, music);
