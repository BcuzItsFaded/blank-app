import React from "react";
import { Composition, Still } from "remotion";
import { FPS } from "./engine/motion";
import { Demo, totalFrames } from "./episodes/demo/Demo";
import { totalFrames as pilotFrames } from "./episodes/pilot/beats";
import { Pilot, Thumbnail } from "./episodes/pilot/Pilot";

const wide = { width: 1920, height: 1080 }, tall = { width: 1080, height: 1920 };
export const Root: React.FC = () => (
  <>
    <Composition id="PilotWide" component={Pilot} durationInFrames={pilotFrames} fps={FPS} {...wide} />
    <Composition id="PilotTall" component={Pilot} durationInFrames={pilotFrames} fps={FPS} {...tall} />
    <Composition id="Wide" component={Demo} durationInFrames={totalFrames} fps={FPS} {...wide} />
    <Composition id="Tall" component={Demo} durationInFrames={totalFrames} fps={FPS} {...tall} />
    <Still id="ThumbWide" component={Thumbnail} width={1280} height={720} />
    <Still id="ThumbTall" component={Thumbnail} {...tall} />
  </>
);
