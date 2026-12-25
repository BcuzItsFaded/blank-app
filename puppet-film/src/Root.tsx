import React from "react";
import { Composition } from "remotion";
import { Film, FRAMES } from "./film/Film";
import { FPS } from "./lib/motion";

export const Root: React.FC = () => (
  <>
    <Composition id="Sample-Vertical" component={Film} durationInFrames={FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="Sample-Horizontal" component={Film} durationInFrames={FRAMES} fps={FPS} width={1920} height={1080} />
  </>
);
