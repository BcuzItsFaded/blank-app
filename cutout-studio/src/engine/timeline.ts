import { FPS, POSE } from "./motion";

export type Cam = { x: number; y: number; w: number };
export type Shot = {
  /** framing for 16:9 and for 9:16, in world units */
  wide: Cam; tall: Cam;
  /** zoom factor reached at the end of the beat (1 = locked off) */
  push?: number;
  /** when to snap in, and how far: the "sudden realisation" zoom */
  snap?: { at: number; to: number };
  shake?: { at: number; for: number; amount: number };
  /** steady camera drift, world units per second */
  pan?: [number, number];
};
export type Sfx = { name: string; at: number; vol?: number };
export type Beat = {
  id: string;
  /** spoken line id. The beat then lasts lead + speech + tail. */
  line?: string; lead?: number; tail?: number;
  /** length of a silent beat, seconds */
  dur?: number;
  shot: Shot; sfx?: Sfx[];
  /** changes of camera inside the beat, so one line can play over several shots */
  cuts?: { at: number; shot: Shot }[];
  /** which set to draw */
  scene?: string;
};
export type Voices = Record<string, { file: string; start: number; end: number; gain: number; mouth: string; bleeps: number[][] }>;
export type Line = { id: string; speaker: string; text: string };
export type Placed = Beat & { from: number; frames: number; lead: number; speaker?: string };

const q = (s: number) => Math.round(s * POSE) / POSE;

/** Lay beats end to end. Speech length comes from the audio, so new voiceovers re-time the film. */
export const place = (beats: Beat[], lines: Line[], voices: Voices): Placed[] => {
  let from = 0;
  return beats.map((b) => {
    const lead = q(b.lead ?? 0.17);
    const v = b.line ? voices[b.line] : undefined;
    if (b.line && !v) throw new Error(`No analysed voiceover for line "${b.line}"`);
    const sec = v ? lead + (v.end - v.start) + (b.tail ?? 0.25) : b.dur ?? 1;
    const frames = Math.round(q(sec) * FPS);
    const p = { ...b, lead, from, frames, speaker: lines.find((l) => l.id === b.line)?.speaker };
    from += frames;
    return p;
  });
};
/** Mouth pose for a character, t seconds into a beat. */
export const mouthAt = (b: Placed, who: string, t: number, voices: Voices): string => {
  if (!b.line || b.speaker !== who) return "X";
  const v = voices[b.line];
  return v.mouth[Math.floor((t - b.lead + v.start) * POSE + 1e-6)] ?? "X";
};
/** True while a character's word is being bleeped, so the picture can cover the mouth. */
export const bleepAt = (b: Placed, who: string, t: number, voices: Voices): boolean => {
  if (!b.line || b.speaker !== who) return false;
  const v = voices[b.line], at = t - b.lead + v.start;
  return v.bleeps.some(([s, e]) => at >= s - 0.07 && at < e + 0.03);
};
