import { useLayoutEffect, useRef } from 'react';
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame, useVideoConfig } from 'remotion';
import { Stage } from './engine/stage';
import { SHOTS, locate } from './timeline';
import { Transitions } from './overlay/Transitions';

/** 24 fps composition; the puppets are photographed "on twos" (12 poses a second). */
export const Film = () => {
  const frame = useCurrentFrame(), { width, height } = useVideoConfig(); const ref = useRef<HTMLCanvasElement>(null), stage = useRef<Stage | null>(null);
  const step = Math.floor(frame / 2);
  useLayoutEffect(() => {
    const h = delayRender('photograph step ' + step, { timeoutInMilliseconds: 240000 });
    stage.current ??= new Stage(ref.current!, width, height); const { i, s } = locate(step); stage.current.render(SHOTS[i], s, width > height); continueRender(h);
  }, [step, width, height]);
  return <AbsoluteFill style={{ background: '#000' }}><canvas ref={ref} width={width} height={height} style={{ width, height }} /><Transitions step={step} /></AbsoluteFill>;
};
