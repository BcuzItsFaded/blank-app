import {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {style} from './lib/ik';
import {hash} from './lib/math';
import {G, makeCanvas, once} from './lib/stage';
import {scene1, scene8} from './scenes/street';
import {scene2} from './scenes/face';
import {scene3, scene4} from './scenes/chase';
import {scene5, scene6, scene7a, scene7b, scene7c} from './scenes/room';

export const FPS = 30;
/** the edit: [name, seconds, draw]. Reorder or retime here */
export const CUTS: [string, number, (g: G) => void][] = [
  ['1-shadow', 7, scene1], ['2-lamps', 5.5, scene2], ['3-chase', 7, scene3], ['4-house', 6.5, scene4], ['5-room', 12.1, scene5],
  ['6-table', 7.2, scene6], ['7a-hand', 4, scene7a], ['7b-grow', 5, scene7b], ['7c-glass', 5.5, scene7c], ['7d-window', 7, scene8],
];
export const TOTAL = CUTS.reduce((a, c) => a + Math.round(c[1] * FPS), 0);

const grain = () => once('grain', () => { const [c, k] = makeCanvas(512, 512), im = k.createImageData(512, 512); for (let i = 0; i < 512 * 512; i++) { const v = hash(i, 99) * 255; im.data.set([v, v, v, 255], i * 4); } k.putImageData(im, 0, 0); return c; });

export type Cut = [string, number, (g: G) => void];
export const Reel = ({cuts: CUTS, post, vol = 0}: {cuts: Cut[]; post?: (g: G, frame: number) => void; vol?: number}) => {
  const frame = useCurrentFrame(), {width: W, height: H} = useVideoConfig(), ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext('2d')!; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.fillStyle = '#020204'; ctx.fillRect(0, 0, W, H);
    let f = frame, i = 0; while (i < CUTS.length - 1 && f >= Math.round(CUTS[i][1] * FPS)) f -= Math.round(CUTS[i++][1] * FPS);
    style.vol = vol; ctx.save(); CUTS[i][2]({ctx, W, H, f, t: f / FPS, vert: H > W}); ctx.restore(); post?.({ctx, W, H, f, t: f / FPS, vert: H > W}, frame);
    ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.085; const k = Math.floor(frame / 2), ox = -hash(k, 1) * 512, oy = -hash(k, 2) * 512; for (let x = ox; x < W; x += 512) for (let y = oy; y < H; y += 512) ctx.drawImage(grain(), x, y); ctx.restore();
  }, [frame, W, H]);
  return (
    <AbsoluteFill style={{background: '#020204'}}>
      <canvas ref={ref} width={W} height={H} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs><radialGradient id="v" cx="50%" cy="48%" r="72%"><stop offset="48%" stopColor="#000" stopOpacity="0" /><stop offset="100%" stopColor="#000006" stopOpacity="0.78" /></radialGradient></defs>
        <rect width={W} height={H} fill="url(#v)" />
      </svg>
    </AbsoluteFill>
  );
};

export const Film = () => <Reel cuts={CUTS} />;
