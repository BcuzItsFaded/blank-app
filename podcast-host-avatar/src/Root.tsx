import React from "react";
import { Composition } from "remotion";
import { Podcast, FPS, TOTAL_FRAMES } from "./Podcast";

export const RemotionRoot: React.FC = () => (
  <>
    {/* 16:9 YouTube podcast episode */}
    <Composition id="PodcastWide" component={Podcast} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1920} height={1080} defaultProps={{ layout: "wide" as const }} />
    {/* 9:16 Short / Reel / TikTok clip of the same episode */}
    <Composition id="PodcastTall" component={Podcast} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1080} height={1920} defaultProps={{ layout: "tall" as const }} />
  </>
);
