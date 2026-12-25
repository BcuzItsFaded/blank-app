import React from "react";
import { Composition } from "remotion";
import { Film, FRAMES } from "./film/Film";
import { Attic, ATTIC_FRAMES } from "./attic/Film";
import { Doll, DOLL_FRAMES } from "./doll/Film";
import { CROW_FRAMES, Scarecrow } from "./crow/Film";
import { Mirror, MIRROR_FRAMES } from "./mirror/Film";
import { FPS } from "./lib/motion";

export const Root: React.FC = () => (
  <>
    <Composition id="Sample-Vertical" component={Film} durationInFrames={FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="Sample-Horizontal" component={Film} durationInFrames={FRAMES} fps={FPS} width={1920} height={1080} />
    <Composition id="Attic-Vertical" component={Attic} durationInFrames={ATTIC_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="Attic-Horizontal" component={Attic} durationInFrames={ATTIC_FRAMES} fps={FPS} width={1920} height={1080} />
    <Composition id="Doll-Vertical" component={Doll} durationInFrames={DOLL_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="Doll-Horizontal" component={Doll} durationInFrames={DOLL_FRAMES} fps={FPS} width={1920} height={1080} />
    <Composition id="Scarecrow-Vertical" component={Scarecrow} durationInFrames={CROW_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="Scarecrow-Horizontal" component={Scarecrow} durationInFrames={CROW_FRAMES} fps={FPS} width={1920} height={1080} />
    <Composition id="Mirror-Vertical" component={Mirror} durationInFrames={MIRROR_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="Mirror-Horizontal" component={Mirror} durationInFrames={MIRROR_FRAMES} fps={FPS} width={1920} height={1080} />
  </>
);
