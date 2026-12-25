import { cueList, Music } from "../../engine/cues";
import { Beat, Line, place, Sfx, Voices } from "../../engine/timeline";
import { beats as cutBeats, voices as cutVoices } from "../demo/beats";
import cutScript from "../demo/script.json";
import script from "./script.json";
import voicesJson from "./voices.json";

export const voices: Voices = { ...cutVoices, ...(voicesJson as Voices) };
const lines: Line[] = [...cutScript.lines, ...script.lines];
const cam = (x: number, y: number, w: number, tw: number, tx = x, ty = y) => ({ wide: { x, y, w }, tall: { x: tx, y: ty, w: tw } });

// --- the haircut sketch, with the pigeon creeping closer and an audience
const extra: Record<string, Sfx[]> = {
  gusSees: [{ name: "laugh_small", at: 1.4, vol: 0.35 }], july: [{ name: "laugh_small", at: 1.0, vol: 0.3 }], silence: [{ name: "crickets", at: 0.2, vol: 0.55 }],
  nowBroken: [{ name: "laugh_big", at: 1.0, vol: 0.38 }], beanie: [{ name: "laugh_big", at: 2.7, vol: 0.45 }, { name: "applause", at: 3.0, vol: 0.4 }],
};
const sketch: Beat[] = cutBeats.filter((b) => b.id !== "outside" && b.id !== "black").map((b) => ({
  ...b, scene: "sketch", sfx: [...(b.sfx ?? []), ...(extra[b.id] ?? [])],
  ...(b.id === "silence" ? { dur: 2.75 } : {}), ...(b.id === "nowBroken" ? { tail: 1.0 } : {}), ...(b.id === "beanie" ? { tail: 1.7 } : {}),
}));
const at = sketch.findIndex((b) => b.id === "theCut");

const shop = { mom: cam(800, 600, 900, 430), momKid: cam(905, 640, 900, 560), kid: cam(1040, 600, 790, 390), dez: cam(1330, 640, 980, 420, 1335, 620), spin: cam(1160, 640, 1150, 640), insp: cam(700, 600, 1050, 600, 660, 600), bird: cam(1040, 700, 620, 360) };
const street = { all: cam(960, 560, 1860, 1120, 1010, 480), vince: cam(2130, 640, 900, 430), win: cam(960, 640, 1250, 660) };

export const beats: Beat[] = [
  // cold open
  { id: "open", scene: "openStreet", line: "n01", lead: 0.5, tail: 0.3, shot: { ...street.all, push: 1.1 }, sfx: [{ name: "coo", at: 0.2, vol: 0.25 }] },
  { id: "rival", scene: "openStreet", line: "n02", lead: 0.35, tail: 0.3, shot: { ...cam(2130, 560, 1500, 960, 2130, 500), push: 1.05 } },
  { id: "vinceAd", scene: "openStreet", line: "v01", lead: 0.25, tail: 0.75, shot: { ...street.vince, snap: { at: 2.95, to: 1.18 } }, sfx: [{ name: "ding", at: 2.95, vol: 0.5 }, { name: "laugh_small", at: 2.9, vol: 0.3 }] },
  { id: "title", scene: "title", dur: 5.6, shot: cam(0, 0, 1920, 1080), sfx: [{ name: "slam", at: 4.6, vol: 0.5 }] },
  ...sketch.slice(0, at),
  // cutaway: Dez at barber school
  { id: "school", scene: "school", line: "n03", lead: 0.35, tail: 0.3, shot: { ...cam(960, 550, 1330, 660), push: 1.05 }, sfx: [{ name: "buzz", at: 0.9, vol: 0.2 }, { name: "buzz", at: 2.0, vol: 0.2 }] },
  { id: "schoolPop", scene: "school", line: "n04", lead: 1.6, tail: 1.1, shot: { ...cam(960, 555, 1290, 640), shake: { at: 0.5, for: 0.3, amount: 12 } }, sfx: [{ name: "slam", at: 0.5, vol: 0.9 }, { name: "pop", at: 0.5, vol: 1 }, { name: "paper", at: 1.25, vol: 0.8 }, { name: "laugh_small", at: 2.5, vol: 0.4 }] },
  ...sketch.slice(at),
  // the hat goes to work
  { id: "office", scene: "office", line: "n05", lead: 0.4, tail: 0.3, shot: { ...cam(1000, 600, 1350, 660, 1010, 600), push: 1.04 }, sfx: [{ name: "spin", at: 0.2, vol: 0.4 }, { name: "spin", at: 1.2, vol: 0.4 }] },
  { id: "loseHat", scene: "office", line: "b01", lead: 0.3, tail: 0.3, shot: cam(1030, 590, 1000, 620, 1025, 600) },
  { id: "hatOff", scene: "office", dur: 3.6, shot: cam(860, 465, 940, 440), cuts: [{ at: 1.4, shot: { ...cam(1190, 570, 760, 420), snap: { at: 0.5, to: 1.25 } } }], sfx: [{ name: "pop", at: 0.6, vol: 0.7 }, { name: "crickets", at: 1.4, vol: 0.6 }] },
  { id: "putBack", scene: "office", line: "b02", lead: 0.1, tail: 1.6, shot: cam(1190, 570, 700, 400), cuts: [{ at: 0.92, shot: cam(1030, 590, 1000, 620, 1025, 600) }], sfx: [{ name: "plop", at: 1.1, vol: 0.9 }, { name: "spin", at: 1.2, vol: 0.5 }, { name: "laugh_big", at: 1.15, vol: 0.42 }] },
  // the hat goes to bed
  { id: "night", scene: "bedroom", line: "n06", lead: 0.4, tail: 0.5, shot: { ...cam(960, 580, 1250, 660, 950, 580), push: 1.08 }, sfx: [{ name: "rain", at: 0, vol: 0.45 }, { name: "spin", at: 0.3, vol: 0.5 }, { name: "spin", at: 1.3, vol: 0.5 }, { name: "spin", at: 2.2, vol: 0.5 }] },
  { id: "propeller", scene: "bedroom", line: "w01", lead: 0.5, tail: 1.5, shot: cam(830, 570, 760, 420), cuts: [{ at: 2.3, shot: cam(1130, 420, 520, 330) }], sfx: [{ name: "rain", at: 0, vol: 0.45 }, { name: "spin", at: 0, vol: 0.6 }, { name: "coo", at: 2.5, vol: 0.7 }, { name: "laugh_small", at: 2.4, vol: 0.35 }] },
  // it snows
  { id: "snowOut", scene: "snowStreet", line: "n07", lead: 0.5, tail: 0.5, shot: { ...street.all, push: 1.08 } },
  { id: "told", scene: "shop2", line: "d01", lead: 0.2, tail: 0.35, shot: cam(900, 590, 1500, 760, 1160, 590), sfx: [{ name: "laugh_small", at: 1.4, vol: 0.35 }] },
  { id: "july2", scene: "shop2", line: "n08", lead: 0.25, tail: 0.5, shot: shop.dez },
  { id: "whoSaid", scene: "shop2", line: "d02", lead: 0.2, tail: 1.3, shot: { ...shop.dez, push: 1.12 }, sfx: [{ name: "crickets", at: 0.9, vol: 0.45 }, { name: "bell", at: 1.75, vol: 0.5 }] },
  { id: "picture", scene: "shop2", line: "m01", lead: 0.35, tail: 0.3, shot: shop.momKid },
  { id: "cheap", scene: "shop2", line: "k01", lead: 0.2, tail: 0.4, shot: shop.kid, sfx: [{ name: "laugh_small", at: 1.6, vol: 0.35 }] },
  { id: "pro", scene: "shop2", line: "d03", lead: 0.3, tail: 0.5, shot: shop.dez, sfx: [{ name: "pop", at: 0.1, vol: 0.4 }] },
  { id: "lever", scene: "shop2", dur: 1.9, shot: { ...shop.spin, snap: { at: 1.05, to: 1.12 } }, sfx: [{ name: "sproing", at: 0.75, vol: 0.9 }] },
  { id: "spin", scene: "shop2", dur: 2.9, shot: { ...shop.spin, shake: { at: 0.4, for: 2.5, amount: 6 } }, sfx: [{ name: "whir", at: 0, vol: 0.55 }, { name: "buzz_cut", at: 0.7, vol: 0.5 }] },
  { id: "slowmo", scene: "shop2", line: "d04", lead: 0.75, tail: 1.6, shot: { ...cam(1130, 600, 900, 520), push: 1.2 }, sfx: [{ name: "slowmo", at: 0, vol: 0.8 }] },
  { id: "roll", scene: "shop2", dur: 1.9, shot: { ...shop.kid, snap: { at: 0.6, to: 1.12 } }, sfx: [{ name: "slam", at: 0.05, vol: 0.6 }, { name: "ding", at: 0.6, vol: 0.8 }, { name: "laugh_big", at: 0.7, vol: 0.45 }] },
  { id: "again", scene: "shop2", line: "k02", lead: 0.1, tail: 0.3, shot: shop.kid },
  { id: "rant", scene: "shop2", line: "m02", lead: 0.3, tail: 0.42, shot: { ...shop.mom, push: 1.12 }, cuts: [
    { at: 1.25, shot: shop.dez }, { at: 1.92, shot: { ...cam(800, 580, 700, 390), push: 1.1 } }, { at: 2.9, shot: shop.kid }, { at: 4.25, shot: { ...cam(800, 570, 600, 360) } }, { at: 5.58, shot: shop.dez },
    { at: 6.25, shot: { ...cam(800, 570, 600, 360), push: 1.15, shake: { at: 0, for: 2.6, amount: 4 } } }, { at: 9.5, shot: shop.mom }] },
  { id: "sameTime", scene: "shop2", line: "d05", lead: 1.0, tail: 1.2, shot: shop.dez, sfx: [{ name: "bell", at: 0.2, vol: 0.5 }, { name: "slam", at: 0.45, vol: 0.7 }, { name: "laugh_big", at: 2.2, vol: 0.45 }] },
  // the inspector
  { id: "inspect", scene: "shop2", line: "i01", lead: 0.35, tail: 0.5, shot: shop.insp, sfx: [{ name: "bell", at: 0, vol: 0.5 }, { name: "laugh_small", at: 2.6, vol: 0.25 }] },
  { id: "pigeonQ", scene: "shop2", line: "i02", lead: 0.4, tail: 1.6, shot: shop.insp, cuts: [{ at: 1.4, shot: { ...shop.bird, push: 1.1 } }], sfx: [{ name: "coo", at: 1.7, vol: 0.8 }] },
  { id: "twoOclock", scene: "shop2", line: "d06", lead: 0.25, tail: 1.2, shot: shop.dez, sfx: [{ name: "laugh_big", at: 1.1, vol: 0.45 }] },
  { id: "finished", scene: "shop2", line: "i03", lead: 0.25, tail: 0.25, shot: shop.insp },
  { id: "snatch", scene: "shop2", line: "i04", lead: 1.5, tail: 0.5, shot: { ...shop.insp, shake: { at: 0.75, for: 0.3, amount: 10 } }, sfx: [{ name: "flap", at: 0, vol: 1 }, { name: "pop", at: 0.75, vol: 1 }, { name: "coo", at: 1.0, vol: 0.5 }] },
  // the chase
  { id: "chase1", scene: "chase", dur: 3.1, shot: street.all, sfx: [{ name: "flap", at: 0, vol: 0.7 }, { name: "flap", at: 1.2, vol: 0.7 }] },
  { id: "chase2", scene: "chase", dur: 3.1, shot: street.all, sfx: [{ name: "flap", at: 0.9, vol: 0.9 }, { name: "laugh_small", at: 1.3, vol: 0.4 }] },
  { id: "dive", scene: "chase", dur: 2.9, shot: { ...cam(1530, 600, 1200, 760), pan: [150, 0] }, sfx: [{ name: "slowmo", at: 0, vol: 0.9 }] },
  { id: "splat", scene: "chase", dur: 1.4, shot: { ...cam(1960, 700, 1100, 620), shake: { at: 0.17, for: 0.4, amount: 14 } }, sfx: [{ name: "slam", at: 0.17, vol: 1 }, { name: "coo", at: 0.7, vol: 0.6 }] },
  { id: "shutDown", scene: "bust", line: "i05", lead: 0.3, tail: 0.4, shot: cam(1995, 570, 1260, 640, 1990, 600), cuts: [{ at: 2.0, shot: cam(2130, 500, 960, 420, 2130, 540) }, { at: 3.1, shot: cam(1860, 600, 760, 420) }] },
  { id: "vinceOh", scene: "bust", line: "v02", lead: 0.35, tail: 0.58, shot: cam(2130, 510, 960, 420, 2130, 560), sfx: [{ name: "coo", at: 1.0, vol: 0.6 }] },
  { id: "closed", scene: "bust", dur: 1.7, shot: { ...cam(2170, 500, 1300, 1040, 2190, 480), shake: { at: 0.5, for: 0.35, amount: 14 } }, sfx: [{ name: "slam", at: 0.5, vol: 1 }, { name: "laugh_big", at: 0.6, vol: 0.4 }, { name: "applause", at: 0.7, vol: 0.4 }] },
  // the winner
  { id: "best", scene: "winner", line: "n09", lead: 0.4, tail: 0.3, shot: { ...cam(960, 580, 1700, 1000, 960, 520), push: 1.15 } },
  { id: "seriously", scene: "winner", line: "d07", lead: 0.4, tail: 0.4, shot: cam(870, 640, 900, 420) },
  { id: "drama", scene: "winner", line: "n10", lead: 0.3, tail: 1.1, shot: street.win, sfx: [{ name: "crickets", at: 2.1, vol: 0.4 }] },
  { id: "endCard", scene: "endCard", dur: 6, shot: cam(0, 0, 1920, 1080), sfx: [{ name: "applause", at: 4.4, vol: 0.5 }] },
  // after the credits
  { id: "glue", scene: "gusHome", dur: 2.7, shot: { ...cam(860, 580, 1150, 640, 880, 580), push: 1.06 }, sfx: [{ name: "squelch", at: 0.7, vol: 0.9 }, { name: "squelch", at: 1.25, vol: 0.9 }, { name: "squelch", at: 1.8, vol: 0.9 }] },
  { id: "gorgeous", scene: "gusHome", line: "g01", lead: 0.4, tail: 0.5, shot: { ...cam(800, 570, 780, 420), push: 1.05 } },
  { id: "slide", scene: "gusHome", dur: 2.6, shot: cam(800, 570, 780, 420), sfx: [{ name: "squelch", at: 0.5, vol: 0.6 }, { name: "plop", at: 1.7, vol: 1 }, { name: "crickets", at: 1.9, vol: 0.4 }] },
  { id: "niceBeard", scene: "gusHome", line: "g02", lead: 0.2, tail: 1.0, shot: cam(800, 570, 700, 400), sfx: [{ name: "laugh_big", at: 2.3, vol: 0.45 }] },
  { id: "black", scene: "black", dur: 1.2, shot: cam(0, 0, 100, 100) },
];
export const music: Music[] = [
  { name: "bed", from: "open", to: "vinceAd", vol: 0.16 }, { name: "theme", from: "title", to: "title", vol: 0.75 },
  { name: "bed", from: "school", to: "school", vol: 0.16 }, { name: "bed", from: "office", to: "loseHat", vol: 0.13 },
  { name: "night", from: "night", to: "night", vol: 0.25 }, { name: "bed", from: "snowOut", to: "told", vol: 0.14 },
  { name: "chase", from: "chase1", to: "chase2", vol: 0.55, loop: true }, { name: "bed", from: "best", to: "best", vol: 0.2 },
  { name: "theme", from: "endCard", to: "endCard", vol: 0.7 }, { name: "night", from: "glue", to: "gorgeous", vol: 0.25, loop: true },
];
/** Beats that arrive behind a paper wipe. Everything else is a hard cut. */
export const wipes = ["title", "topPlease", "school", "theCut", "office", "night", "snowOut", "chase1", "best", "endCard", "glue"];
export const placed = place(beats, lines, voices);
export const totalFrames = placed.reduce((n, b) => n + b.frames, 0);
/** Stand-alone moments for posting: [name, first beat, last beat] */
export const clips = [["the-haircut", "topPlease", "nowBroken"], ["lose-the-hat", "office", "putBack"], ["cinnamon-roll", "picture", "sameTime"], ["two-oclock-pigeon", "inspect", "closed"]] as const;
export const cues = cueList(placed, voices, music);
