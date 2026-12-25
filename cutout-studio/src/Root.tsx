import React from "react";
import { Composition } from "remotion";
import { FPS } from "./engine/motion";
import { Demo, totalFrames } from "./episodes/demo/Demo";

export const Root: React.FC = () => (
  <>
    <Composition id="Wide" component={Demo} durationInFrames={totalFrames} fps={FPS} width={1920} height={1080} />
    <Composition id="Tall" component={Demo} durationInFrames={totalFrames} fps={FPS} width={1080} height={1920} />
  </>
);
