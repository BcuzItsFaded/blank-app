import { cueList, Music } from "../../engine/cues";
import { Beat, Line, place, Shot, Voices } from "../../engine/timeline";
import script from "./script.json";
import voicesJson from "./voices.json";

export const voices = voicesJson as Voices;
const lines: Line[] = script.lines;
/** Speech length of a line, so jokes land after it however it is recorded. */
export const len = (id: string) => voices[id].end - voices[id].start;
const cam = (x: number, y: number, w: number, tw: number, tx = x, ty = y) => ({ wide: { x, y, w }, tall: { x: tx, y: ty, w: tw } });
const after = (id: string, lead: number, s = 0) => lead + len(id) + s;
const ha = (id: string, lead: number, big = true) => ({ name: big ? "laugh_big" : "laugh_small", at: after(id, lead, 0.05), vol: big ? 0.42 : 0.36 });
const one = (x: number, push = 1): Shot => ({ ...cam(x, 575, 780, 440), push }), flat = cam(0, 0, 1920, 1080);

/** Marks on the floor. */
export const SHOP = { a: 420, v: 760, d: 1100, r: 1480 }, REVEAL = { d: 1290, v: 1550, r: 1960, a: 2290 }, PARTY = { r: 1900, a: 2170 }, SPEECH = { d: 1790, v: 1530, r: 2130, a: 2400, w: 1270 }, IN = { r: 330, v: 785, d: 1235, a: 1690 }, WALL = { r: 1010, v: 1260, a: 1500, d: 1750, hole: 2150 };
const pairVD = cam(930, 575, 960, 700), street = cam(2020, 500, 1640, 1080, 2080, 480), talkRA = cam(2125, 575, 900, 720), reVD = cam(1420, 580, 900, 640), plot = cam(960, 575, 1100, 820), hall = cam(1010, 560, 1760, 1300);

export const beats: Beat[] = [
  // the story so far
  { id: "best", scene: "best", line: "n01", lead: 0.6, tail: 0.5, shot: { ...cam(2100, 540, 1500, 900, 2130, 500), push: 1.08 }, sfx: [{ name: "ding", at: after("n01", 0.6), vol: 0.7 }] },
  { id: "plugged", scene: "plugged", line: "n02", lead: 0.4, tail: 1.0, shot: { ...cam(1540, 640, 900, 560), shake: { at: after("n02", 0.4, 0.25), for: 0.7, amount: 13 } }, sfx: [{ name: "zap", at: after("n02", 0.4, 0.25), vol: 0.9 }] },
  { id: "fire", scene: "fire", line: "r01", lead: 1.6, tail: 0.4, shot: { ...cam(1920, 400, 1800, 1080, 2080, 420), push: 1.04 }, cuts: [{ at: 1.5, shot: one(1900, 1.1) }], sfx: [{ name: "fire", at: 0, vol: 0.5 }, { name: "siren", at: 0.2, vol: 0.25 }] },
  { id: "sorry", scene: "fire", line: "d01", lead: 0.4, tail: 0.8, shot: one(1390), sfx: [{ name: "fire", at: 0, vol: 0.3 }, ha("d01", 0.4)] },
  // stuck
  { id: "stuck", scene: "shop", line: "n03", lead: 0.7, tail: 0.4, shot: { ...cam(1080, 560, 1500, 1000, 1200), push: 1.05 } },
  { id: "sandwich", scene: "shop", line: "r02", lead: 0.3, tail: 0.3, shot: one(SHOP.r) },
  { id: "drawer", scene: "shop", line: "d02", lead: 0.3, tail: 0.6, shot: one(SHOP.d), sfx: [ha("d02", 0.3)] },
  { id: "dios", scene: "shop", line: "r03", lead: 0.4, tail: 0.4, shot: one(SHOP.r, 1.1) },
  { id: "finished", scene: "shop", line: "a01", lead: 1.0, tail: 0.3, shot: cam(620, 575, 1200, 820, 560), cuts: [{ at: 0.9, shot: one(SHOP.a, 1.06) }], sfx: [{ name: "slam", at: 0, vol: 0.7 }, { name: "bell", at: 0.1, vol: 0.6 }] },
  { id: "forReal", scene: "shop", line: "r04", lead: 0.3, tail: 0.3, shot: one(SHOP.r) },
  { id: "tonight", scene: "shop", line: "a02", lead: 0.2, tail: 0.3, shot: one(SHOP.a) },
  { id: "goingHome", scene: "shop", line: "r05", lead: 0.3, tail: 0.7, shot: { ...one(SHOP.r), push: 1.12 }, sfx: [{ name: "applause", at: after("r05", 0.3), vol: 0.35 }] },
  { id: "home", scene: "shop", line: "v01", lead: 0.8, tail: 1.0, shot: { ...pairVD, snap: { at: 0.4, to: 1.18 } }, sfx: [{ name: "slam", at: 0.4, vol: 0.6 }, ha("v01", 0.8, false)] },
  { id: "title", scene: "title", dur: 5.6, shot: flat, sfx: [{ name: "slam", at: 4.6, vol: 0.6 }] },
  // eleven feet away
  { id: "peek", scene: "reveal", line: "a03", lead: 1.0, tail: 0.3, shot: { ...street, push: 1.05 } },
  { id: "openEyes", scene: "reveal", line: "a04", lead: 0.4, tail: 1.6, shot: one(REVEAL.a), cuts: [{ at: after("a04", 0.4, 0.1), shot: street }], sfx: [{ name: "whoosh", at: after("a04", 0.4, 0.2), vol: 0.8 }, { name: "applause", at: after("a04", 0.4, 0.7), vol: 0.45 }, { name: "ding", at: after("a04", 0.4, 0.7), vol: 0.7 }] },
  { id: "beautiful", scene: "reveal", line: "r06", lead: 0.4, tail: 0.4, shot: one(REVEAL.r, 1.08) },
  { id: "extinguisher", scene: "reveal", line: "r07", lead: 0.2, tail: 0.2, shot: talkRA },
  { id: "nine", scene: "reveal", line: "a05", lead: 0.4, tail: 1.1, shot: one(REVEAL.a), cuts: [{ at: after("a05", 0.4, 0.1), shot: { ...cam(2130, 690, 1240, 1000, 2130, 700), push: 1.05 } }], sfx: [ha("a05", 0.4)] },
  { id: "soHappy", scene: "reveal", line: "v02", lead: 0.4, tail: 0.2, shot: one(REVEAL.v) },
  { id: "soHappy2", scene: "reveal", line: "d03", lead: 0.4, tail: 0.6, shot: one(REVEAL.d, 1.05), sfx: [ha("d03", 0.4, false)] },
  { id: "crying", scene: "reveal", line: "r08", lead: 0.2, tail: 0.2, shot: one(REVEAL.r) },
  { id: "allergies", scene: "reveal", line: "d04", lead: 0.3, tail: 0.8, shot: one(REVEAL.d, 1.05), sfx: [ha("d04", 0.3)] },
  { id: "eleven", scene: "reveal", line: "r09", lead: 0.3, tail: 0.3, shot: one(REVEAL.r) },
  { id: "soFar", scene: "reveal", line: "v03", lead: 0.3, tail: 0.9, shot: { ...reVD, push: 1.08 }, sfx: [ha("v03", 0.3)] },
  // the plan
  { id: "problem", scene: "plot", line: "v04", lead: 1.1, tail: 0.3, shot: { ...plot, push: 1.06 } },
  { id: "weAre", scene: "plot", line: "d05", lead: 0.3, tail: 1.0, shot: one(1200) },
  { id: "bigProblem", scene: "plot", line: "v05", lead: 0.2, tail: 0.8, shot: one(720, 1.1), sfx: [ha("v05", 0.2)] },
  { id: "whatDo", scene: "plot", line: "d06", lead: 0.2, tail: 0.2, shot: one(1200) },
  { id: "makeStay", scene: "plot", line: "v06", lead: 0.3, tail: 0.3, shot: one(720, 1.08) },
  { id: "goodPlan", scene: "plot", line: "d07", lead: 0.2, tail: 0.2, shot: one(1200) },
  { id: "threeBad", scene: "plot", line: "v07", lead: 0.4, tail: 0.8, shot: plot, sfx: [ha("v07", 0.4)] },
  { id: "plan1", scene: "card", line: "n04", lead: 0.4, tail: 0.3, shot: flat, sfx: [{ name: "slam", at: 0.15, vol: 0.6 }] },
  { id: "fixedChair", scene: "nice", line: "v08", lead: 0.6, tail: 1.2, shot: cam(860, 580, 1300, 1000, 900), sfx: [{ name: "crash", at: after("v08", 0.6, 0.3), vol: 0.7 }, { name: "laugh_big", at: after("v08", 0.6, 0.6), vol: 0.42 }] },
  { id: "likeOld", scene: "nice", line: "v09", lead: 0.4, tail: 0.5, shot: one(530, 1.06), sfx: [ha("v09", 0.4, false)] },
  { id: "goldOne", scene: "nice", line: "r10", lead: 0.2, tail: 0.5, shot: one(820) },
  { id: "plan2", scene: "card", line: "n05", lead: 0.4, tail: 0.3, shot: flat, sfx: [{ name: "slam", at: 0.15, vol: 0.6 }] },
  { id: "boo", scene: "ghost", line: "d08", lead: 1.0, tail: 0.3, shot: { ...cam(930, 560, 1300, 960, 1000), push: 1.05 }, cuts: [{ at: 0.9, shot: one(1240, 1.06) }], sfx: [{ name: "crash", at: 0.1, vol: 0.4 }] },
  { id: "shoes", scene: "ghost", line: "r11", lead: 0.5, tail: 0.8, shot: one(700), cuts: [{ at: after("r11", 0.5, 0.05), shot: cam(1240, 860, 560, 420) }], sfx: [ha("r11", 0.5)] },
  { id: "ghostsWear", scene: "ghost", line: "d09", lead: 0.4, tail: 0.6, shot: one(1240), sfx: [ha("d09", 0.4, false)] },
  { id: "mySheet", scene: "ghost", line: "a06", lead: 0.9, tail: 0.5, shot: { ...one(340), snap: { at: 0.1, to: 1.12 } }, sfx: [{ name: "slam", at: 0, vol: 0.8 }] },
  { id: "nowScared", scene: "ghost", line: "d10", lead: 0.5, tail: 0.8, shot: one(1240, 1.1), sfx: [ha("d10", 0.5)] },
  { id: "plan3", scene: "card", line: "n06", lead: 0.4, tail: 0.3, shot: flat, sfx: [{ name: "slam", at: 0.15, vol: 0.6 }] },
  { id: "inspector", scene: "illegal", line: "g01", lead: 0.7, tail: 0.3, shot: { ...cam(960, 575, 1240, 900), push: 1.05 }, cuts: [{ at: 2.6, shot: one(1180, 1.06) }] },
  { id: "isThatYou", scene: "illegal", line: "r12", lead: 0.4, tail: 0.3, shot: one(740) },
  { id: "betterLooking", scene: "illegal", line: "g02", lead: 0.4, tail: 0.8, shot: one(1180), sfx: [ha("g02", 0.4)] },
  { id: "whoPut", scene: "illegal", line: "r13", lead: 0.2, tail: 0.2, shot: one(740) },
  { id: "getHaircut", scene: "illegal", line: "g03", lead: 0.5, tail: 0.4, shot: one(1180, 1.08) },
  { id: "forYears", scene: "illegal", line: "r14", lead: 0.4, tail: 0.8, shot: cam(960, 575, 1100, 860), sfx: [ha("r14", 0.4, false)] },
  // the party
  { id: "sundown", scene: "party", line: "n07", lead: 0.9, tail: 0.6, shot: { wide: { x: 1500, y: 560, w: 1700 }, tall: { x: 1500, y: 520, w: 1040 }, pan: [130, 0] }, sfx: [{ name: "applause", at: 0.1, vol: 0.35 }] },
  { id: "cake", scene: "party", line: "a07", lead: 0.3, tail: 0.4, shot: cam(2300, 575, 900, 620, 2240), sfx: [ha("a07", 0.3, false)] },
  { id: "forFood", scene: "party", line: "b01", lead: 0.3, tail: 0.2, shot: cam(1480, 575, 900, 480, 1580) },
  { id: "seeCry", scene: "party", line: "t01", lead: 0.3, tail: 0.7, shot: cam(1430, 575, 860, 460, 1350), sfx: [ha("t01", 0.3)] },
  { id: "whereAt", scene: "party", line: "r15", lead: 0.4, tail: 0.3, shot: one(PARTY.r) },
  { id: "didntCome", scene: "party", line: "a08", lead: 0.4, tail: 0.4, shot: one(PARTY.a) },
  { id: "nextDoor", scene: "party", line: "r16", lead: 0.6, tail: 1.1, shot: { ...one(PARTY.r), push: 1.12 } },
  { id: "listen", scene: "empty", line: "v10", lead: 1.3, tail: 0.5, shot: { ...cam(960, 560, 1500, 1040), push: 1.06 } },
  { id: "hisApron", scene: "empty", line: "d11", lead: 0.7, tail: 0.4, shot: cam(1190, 610, 940, 480, 1190, 600) },
  { id: "hated", scene: "empty", line: "v11", lead: 0.3, tail: 0.3, shot: one(760) },
  { id: "everyDay", scene: "empty", line: "d12", lead: 0.4, tail: 1.0, shot: { ...cam(1190, 610, 940, 480, 1190, 600), push: 1.05 } },
  { id: "badFriends", scene: "empty", line: "v12", lead: 0.4, tail: 0.5, shot: one(760, 1.08) },
  { id: "badBarbers", scene: "empty", line: "d13", lead: 0.3, tail: 0.7, shot: one(1140), sfx: [ha("d13", 0.3)] },
  { id: "oneThing", scene: "empty", line: "v13", lead: 0.3, tail: 0.4, shot: cam(950, 575, 1100, 820) },
  // the plug
  { id: "nothing", scene: "speech", line: "r17", lead: 0.9, tail: 0.4, shot: { ...cam(1960, 540, 1400, 1000, 2060, 520), push: 1.04 } },
  { id: "terrible", scene: "speech", line: "r18", lead: 0.3, tail: 0.5, shot: one(SPEECH.r, 1.06), sfx: [ha("r18", 0.3, false)] },
  { id: "wereThere", scene: "speech", line: "r19", lead: 0.4, tail: 0.6, shot: one(SPEECH.r, 1.1) },
  { id: "turnOn", scene: "speech", line: "a09", lead: 0.3, tail: 1.3, shot: one(SPEECH.a), cuts: [{ at: after("a09", 0.3, 0.1), shot: cam(2130, 330, 1300, 1000) }], sfx: [{ name: "tick", at: after("a09", 0.3, 0.4), vol: 0.9 }, { name: "crickets", at: after("a09", 0.3, 0.5), vol: 0.5 }] },
  { id: "supposed", scene: "speech", line: "w01", lead: 0.4, tail: 0.6, shot: one(SPEECH.w), sfx: [ha("w01", 0.4, false)] },
  { id: "whoHas", scene: "speech", line: "a10", lead: 0.3, tail: 0.3, shot: one(SPEECH.a, 1.05) },
  { id: "iDo", scene: "speech", line: "d14", lead: 1.0, tail: 1.1, shot: { ...one(SPEECH.d), snap: { at: 0.15, to: 1.16 } }, sfx: [{ name: "slam", at: 0.1, vol: 0.9 }, { name: "slowmo", at: 0.2, vol: 0.5 }, ha("d14", 1.0)] },
  { id: "nobodyMove", scene: "speech", line: "r20", lead: 0.6, tail: 0.6, shot: { ...cam(1920, 560, 1300, 960, 2000), snap: { at: 0.1, to: 1.1 } } },
  { id: "samePlug", scene: "speech", line: "n08", lead: 0.4, tail: 0.5, shot: one(SPEECH.d, 1.14) },
  { id: "practicing", scene: "speech", line: "d15", lead: 0.3, tail: 0.2, shot: one(SPEECH.d) },
  { id: "onWhat", scene: "speech", line: "r21", lead: 0.4, tail: 0.3, shot: one(SPEECH.r) },
  { id: "dontAsk", scene: "speech", line: "v14", lead: 0.4, tail: 0.8, shot: one(SPEECH.v), sfx: [ha("v14", 0.4)] },
  { id: "trustYou", scene: "speech", line: "r22", lead: 0.9, tail: 0.6, shot: one(SPEECH.r, 1.12) },
  { id: "plugIn", scene: "plugIn", dur: 3.6, shot: { ...flat, push: 1.12 }, sfx: [{ name: "slowmo", at: 0, vol: 0.7 }, { name: "tick", at: 1.0, vol: 0.7 }, { name: "tick", at: 1.8, vol: 0.8 }, { name: "tick", at: 2.6, vol: 0.9 }, { name: "zap", at: 3.3, vol: 0.5 }] },
  { id: "itWorks", scene: "lit", line: "d16", lead: 2.2, tail: 0.6, shot: { ...cam(2090, 430, 1700, 1080, 2090, 430), push: 1.06 }, cuts: [{ at: 2.0, shot: one(SPEECH.d, 1.06) }], sfx: [{ name: "ding", at: 0.05, vol: 0.9 }, { name: "applause", at: 0.2, vol: 0.6 }, ha("d16", 2.2)] },
  { id: "proudOf", scene: "lit", line: "r23", lead: 0.4, tail: 0.5, shot: one(SPEECH.r) },
  { id: "confess", scene: "lit", line: "v15", lead: 0.4, tail: 0.4, shot: cam(1660, 575, 900, 640) },
  { id: "sneakers", scene: "lit", line: "r24", lead: 0.4, tail: 0.8, shot: one(SPEECH.r, 1.05), sfx: [ha("r24", 0.4)] },
  { id: "comeInside", scene: "lit", line: "r25", lead: 0.4, tail: 0.5, shot: cam(1960, 560, 1200, 900) },
  // three chairs
  { id: "threeChairs", scene: "inside", line: "d17", lead: 1.8, tail: 0.6, shot: { ...hall, push: 1.05 }, cuts: [{ at: 1.7, shot: one(IN.d) }], sfx: [{ name: "ding", at: 0.4, vol: 0.7 }] },
  { id: "byMyself", scene: "inside", line: "r26", lead: 0.3, tail: 0.4, shot: one(IN.r + 40) },
  { id: "wantUs", scene: "inside", line: "v16", lead: 0.5, tail: 0.4, shot: one(IN.v, 1.08) },
  { id: "family", scene: "inside", line: "r27", lead: 0.4, tail: 0.3, shot: one(IN.r + 40, 1.08) },
  { id: "cleanWhat", scene: "inside", line: "d18", lead: 0.4, tail: 0.8, shot: cam(1010, 575, 1000, 760), sfx: [ha("d18", 0.4)] },
  { id: "neverMind", scene: "inside", line: "r28", lead: 0.4, tail: 0.4, shot: one(IN.r + 40) },
  { id: "lean", scene: "wall", dur: 3.2, shot: cam(1720, 575, 1300, 960, 1880), cuts: [{ at: 1.2, shot: { ...cam(1960, 560, 1200, 900, 2040), shake: { at: 0, for: 0.7, amount: 20 } } }], sfx: [{ name: "crash", at: 1.15, vol: 1 }, { name: "slam", at: 1.3, vol: 0.9 }, { name: "laugh_big", at: 2.1, vol: 0.45 }] },
  { id: "painted", scene: "wall", line: "a11", lead: 0.7, tail: 0.6, shot: one(WALL.a, 1.06), sfx: [ha("a11", 0.7)] },
  { id: "ourShop", scene: "wall", line: "v17", lead: 0.4, tail: 0.3, shot: one(WALL.v) },
  { id: "bigShop", scene: "wall", line: "d19", lead: 0.3, tail: 0.9, shot: cam(1940, 560, 1120, 880, 1960), sfx: [ha("d19", 0.3)] },
  { id: "haircutNow", scene: "wall", line: "g04", lead: 0.8, tail: 1.0, shot: { ...cam(WALL.hole, 590, 800, 560), push: 1.08 }, sfx: [ha("g04", 0.8)] },
  { id: "finally", scene: "cut", line: "n09", lead: 0.8, tail: 0.5, shot: { ...cam(960, 540, 1500, 1080), push: 1.1 }, sfx: [{ name: "slowmo", at: 0, vol: 0.4 }] },
  { id: "snip", scene: "cut", dur: 2.4, shot: { ...cam(960, 470, 760, 520), push: 1.12 }, sfx: [{ name: "tick", at: 1.0, vol: 1 }, { name: "plop", at: 2.0, vol: 0.7 }] },
  { id: "allDone", scene: "cut", line: "r29", lead: 0.4, tail: 0.6, shot: one(1250), sfx: [ha("r29", 0.4, false)] },
  { id: "movieStar", scene: "cut", line: "g05", lead: 0.8, tail: 1.2, shot: { ...cam(960, 500, 860, 560), push: 1.12 }, sfx: [{ name: "ding", at: 0.3, vol: 0.8 }, ha("g05", 0.8), { name: "applause", at: after("g05", 0.8, 0.3), vol: 0.5 }] },
  { id: "endCard", scene: "endCard", dur: 7, shot: flat, sfx: [{ name: "slam", at: 2.4, vol: 0.7 }, { name: "applause", at: 4.8, vol: 0.5 }] },
  { id: "coffee", scene: "coffee", line: "d20", lead: 0.8, tail: 0.5, shot: cam(1500, 620, 1000, 700), sfx: [{ name: "buzz", at: 0, vol: 0.25 }] },
  { id: "everyTime", scene: "dark", line: "r30", lead: 1.8, tail: 1.5, shot: cam(960, 590, 1240, 1000), sfx: [{ name: "powerdown", at: 0, vol: 0.7 }, { name: "crickets", at: 0.6, vol: 0.5 }, ha("r30", 1.8)] },
  { id: "black", scene: "black", dur: 1.2, shot: cam(0, 0, 100, 100) },
];
export const music: Music[] = [
  { name: "bed", from: "best", to: "plugged", vol: 0.14, loop: true }, { name: "bed", from: "stuck", to: "goingHome", vol: 0.13, loop: true }, { name: "theme", from: "title", to: "title", vol: 0.75 },
  { name: "bed", from: "peek", to: "soFar", vol: 0.13, loop: true }, { name: "night", from: "problem", to: "threeBad", vol: 0.22, loop: true }, { name: "chase", from: "plan1", to: "goldOne", vol: 0.13, loop: true }, { name: "night", from: "boo", to: "nowScared", vol: 0.22, loop: true },
  { name: "chase", from: "plan3", to: "forYears", vol: 0.12, loop: true }, { name: "bed", from: "sundown", to: "didntCome", vol: 0.16, loop: true }, { name: "night", from: "listen", to: "oneThing", vol: 0.16, loop: true }, { name: "bed", from: "nothing", to: "turnOn", vol: 0.1, loop: true },
  { name: "night", from: "iDo", to: "trustYou", vol: 0.24, loop: true }, { name: "chase", from: "itWorks", to: "comeInside", vol: 0.15, loop: true }, { name: "bed", from: "threeChairs", to: "neverMind", vol: 0.13, loop: true }, { name: "bed", from: "painted", to: "haircutNow", vol: 0.13, loop: true },
  { name: "night", from: "finally", to: "snip", vol: 0.2, loop: true }, { name: "bed", from: "movieStar", to: "movieStar", vol: 0.15, loop: true }, { name: "theme", from: "endCard", to: "endCard", vol: 0.7 },
];
export const wipes = ["plugged", "stuck", "title", "peek", "problem", "plan1", "fixedChair", "plan2", "boo", "plan3", "inspector", "sundown", "listen", "nothing", "threeChairs", "finally", "endCard", "coffee"];
export const placed = place(beats, lines, voices);
export const totalFrames = placed.reduce((n, b) => n + b.frames, 0);
/** Stand-alone moments for posting: [name, first beat, last beat] */
export const clips = [["nine-extinguishers", "peek", "soFar"], ["ghost-dez", "boo", "nowScared"], ["the-inspector", "inspector", "forYears"], ["same-man-same-plug", "turnOn", "itWorks"], ["one-big-shop", "threeChairs", "haircutNow"]] as const;
export const cues = cueList(placed, voices, music);
