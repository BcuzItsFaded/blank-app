import {Audio, staticFile} from 'remotion';
import {Cut, FPS, Reel} from './Film';
import {makeLook} from './bed/look';
import {w1, w2, w3, w4, w5, w6, w7, w8, thumb} from './swing/scenes';
/** THE EMPTY SWING: scene lengths follow the script's timecodes */
export const SWING_CUTS: Cut[] = [['1-playground', 10, w1], ['2-girl', 10, w2], ['3-doll', 10, w3], ['4-no-escape', 12, w4], ['5-grave', 12, w5], ['6-children', 12, w6], ['7-ride', 12, w7], ['8-visitor', 12, w8]];
export const SWING_TOTAL = SWING_CUTS.reduce((a, c) => a + c[1] * FPS, 0);
const look = makeLook({jolt: [11.68, 27.15, 28.15, 50.8, 52.0, 56, 76.55, 83.6, 87.75], edge: [[0, 0.6], [30, 0.72], [42, 0.85], [54, 0.8], [66, 0.75], [77.9, 0.95], [78, 0.3], [87.7, 0.42], [87.8, 0.9]]});
export const Swing = () => (<><Reel cuts={SWING_CUTS} post={look} vol={1} /><Audio src={staticFile('swing.mp3')} /></>);
const still = makeLook({jolt: [], edge: [[0, 0.35]]});
/** `npm run cover:swing` */
export const SwingThumb = () => <Reel cuts={[['thumb', 1, thumb]]} post={still} vol={0} />;
