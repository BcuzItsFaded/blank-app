import React from "react";
import { Audio, Sequence, staticFile } from "remotion";
import { cueList, Music } from "./cues";
import { FPS } from "./motion";
import { Placed, Voices } from "./timeline";

/** Voices, sound cues and music for the browser preview. */
export const Soundtrack: React.FC<{ placed: Placed[]; voices: Voices; music?: Music[] }> = ({ placed, voices, music }) => (
  <>
    {cueList(placed, voices, music).map((c, i) => {
      const n = c.dur === undefined ? undefined : Math.max(1, Math.round(c.dur * FPS));
      return <Sequence key={i} from={Math.round(c.at * FPS)} durationInFrames={n} layout="none"><Audio src={staticFile(c.file)} loop={c.loop} trimBefore={Math.round((c.trim ?? 0) * FPS) || undefined} volume={n ? (f) => c.vol * Math.min(1, (n - f) / (FPS * 0.5)) : c.vol} /></Sequence>;
    })}
  </>
);
