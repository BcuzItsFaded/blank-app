import React from "react";
import { Audio, Sequence, staticFile } from "remotion";
import { FPS } from "./motion";
import { Placed, Voices } from "./timeline";

export type Music = { name: string; from: string; at?: number; to: string; vol: number; loop?: boolean };
/** Voices, sound cues and music, all placed from the beat list. */
export const Soundtrack: React.FC<{ placed: Placed[]; voices: Voices; music?: Music[] }> = ({ placed, voices, music = [] }) => (
  <>
    <Audio src={staticFile("sfx/room.wav")} loop volume={0.5} />
    {music.map((m, i) => {
      const a = placed.find((b) => b.id === m.from)!, z = placed.find((b) => b.id === m.to)!;
      const from = a.from + Math.round((m.at ?? 0) * FPS), n = z.from + z.frames - from;
      return <Sequence key={i} from={from} durationInFrames={n} layout="none"><Audio src={staticFile(`music/${m.name}.wav`)} loop={m.loop} volume={(f) => m.vol * Math.min(1, (n - f) / (FPS * 0.5))} /></Sequence>;
    })}
    {placed.map((b) => {
      const v = b.line ? voices[b.line] : undefined;
      return (
        <React.Fragment key={b.id}>
          {v && <Sequence from={b.from + Math.round(b.lead * FPS)} layout="none"><Audio src={staticFile(v.file)} trimBefore={Math.round(v.start * FPS)} volume={v.gain} /></Sequence>}
          {b.sfx?.map((x, i) => <Sequence key={i} from={b.from + Math.round(x.at * FPS)} layout="none"><Audio src={staticFile(`sfx/${x.name}.wav`)} volume={x.vol ?? 0.6} /></Sequence>)}
        </React.Fragment>
      );
    })}
  </>
);
