import { FPS } from "./motion";
import { Placed, Voices } from "./timeline";

export type Music = { name: string; from: string; at?: number; to: string; vol: number; loop?: boolean };
/** One sound on the timeline. Times in seconds; `trim` skips into the file, `dur` cuts it off with a short fade. */
export type Cue = { file: string; at: number; vol: number; trim?: number; dur?: number; loop?: boolean };
const snap = (s: number) => Math.round(s * FPS) / FPS;

/** Everything audible, as one list. The browser preview and the final mix are both built from it. */
export const cueList = (placed: Placed[], voices: Voices, music: Music[] = []): Cue[] => {
  const last = placed[placed.length - 1], total = (last.from + last.frames) / FPS, get = (id: string) => placed.find((b) => b.id === id)!;
  return [
    { file: "sfx/room.wav", at: 0, vol: 0.5, loop: true, dur: total },
    ...music.map((m) => { const at = get(m.from).from / FPS + snap(m.at ?? 0), z = get(m.to); return { file: `music/${m.name}.wav`, at, vol: m.vol, loop: m.loop, dur: (z.from + z.frames) / FPS - at }; }),
    ...placed.flatMap((b) => {
      const v = b.line ? voices[b.line] : undefined, t0 = b.from / FPS;
      return [
        ...(v ? [{ file: v.file, at: t0 + snap(b.lead), vol: v.gain, trim: snap(v.start) }] : []),
        ...(b.sfx ?? []).map((x) => ({ file: `sfx/${x.name}.wav`, at: t0 + snap(x.at), vol: x.vol ?? 0.6 })),
      ];
    }),
  ];
};
