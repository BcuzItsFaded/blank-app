import { cueList, Music } from "../../engine/cues";
import { Beat, Line, place, Voices } from "../../engine/timeline";
import script from "./script.json";
import voicesJson from "./voices.json";

/** A few seconds glued onto the end of a clip, sending people to the channel. */
export const voices = voicesJson as Voices;
const lines: Line[] = script.lines, flat = { x: 0, y: 0, w: 1080 };
export const beats: Beat[] = [{ id: "go", scene: "go", line: "r01", lead: 0.35, tail: 1.0, shot: { wide: flat, tall: flat }, sfx: [{ name: "slam", at: 0.05, vol: 0.5 }, { name: "ding", at: 2.2, vol: 0.4 }] }];
export const music: Music[] = [{ name: "theme", from: "go", to: "go", vol: 0.3 }];
export const wipes: string[] = [];
export const placed = place(beats, lines, voices);
export const totalFrames = placed.reduce((n, b) => n + b.frames, 0);
export const cues = cueList(placed, voices, music);
