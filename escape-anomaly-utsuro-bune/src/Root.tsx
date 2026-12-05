import React from "react";
import { Composition, Still } from "remotion";
import { Podcast, Thumb, FPS, TOTAL_FRAMES } from "./Podcast";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Episode" component={Podcast} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1920} height={1080} />
    <Still id="Thumbnail" component={Thumb} width={1280} height={720} />
  </>
);
