import { cueList, Music } from "../../engine/cues";
import { Beat, Line, place, Voices } from "../../engine/timeline";
import { raw } from "../ep32/beats";
import script from "../ep32/script.json";
import voicesJson from "../ep32/voices.json";

/** Four teasers for the finale. Each stops right before the punchline and sends people to YouTube. */
export const voices = voicesJson as Voices;
const pick = (from: string, to: string): Beat[] => raw.slice(raw.findIndex((b) => b.id === from), raw.findIndex((b) => b.id === to) + 1);
const cta = (n: number): Beat => ({ id: `cta${n}`, scene: "cta", dur: 3, shot: { wide: { x: 0, y: 0, w: 1920 }, tall: { x: 0, y: 0, w: 1080 }, push: 1.04 }, sfx: [{ name: "slam", at: 0.05, vol: 0.7 }, { name: "applause", at: 0.6, vol: 0.4 }] });
const beats: Beat[] = [...pick("l01", "closet"), cta(1), ...pick("copIn", "d03"), cta(2), ...pick("x03", "c03"), ...pick("lights", "lights"), cta(3), ...pick("l02", "r13"), cta(4)];
export const placed = place(beats, script.lines as Line[], voices), totalFrames = placed.reduce((n, b) => n + b.frames, 0);
const bed = (from: string, to: string, name = "bed", vol = 0.11): Music => ({ name, from, to, vol, loop: true });
export const music: Music[] = [bed("l01", "r03", "night", 0.18), bed("copIn", "d03", "cumbia", 0.16), bed("l02", "r13", "night", 0.16), ...[1, 2, 3, 4].map((n) => ({ name: "theme", from: `cta${n}`, to: `cta${n}`, vol: 0.55 }))];
export const wipes: string[] = [];
export const clips = [["short-joy", "l01", "cta1"], ["short-hi-dez", "copIn", "cta2"], ["short-lights-out", "x03", "cta3"], ["short-savings-account", "l02", "cta4"]] as const;
export const cues = cueList(placed, voices, music);
