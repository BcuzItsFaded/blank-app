import { Composition } from 'remotion';
import { Film } from './Film';
import { FPS, TOTAL_STEPS } from './timeline';
export const Root = () => <>
  <Composition id="StitchedNightmare-9x16" component={Film} width={1080} height={1920} fps={FPS} durationInFrames={TOTAL_STEPS * 2} />
  <Composition id="StitchedNightmare-16x9" component={Film} width={1920} height={1080} fps={FPS} durationInFrames={TOTAL_STEPS * 2} />
</>;
