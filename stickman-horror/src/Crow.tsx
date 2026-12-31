import {Audio, staticFile} from 'remotion';
import {Cut, FPS, Reel} from './Film';
import {makeLook} from './bed/look';
import {c1, c2, c3, c4, c5, c6, c7, c8, thumb} from './crow/scenes';
/** THE SCARECROW COUNTS: scene lengths follow the script's timecodes */
export const CROW_CUTS: Cut[] = [['1-breakdown', 10, c1], ['2-five', 10, c2], ['3-corn', 12, c3], ['4-car', 12, c4], ['5-run', 12, c5], ['6-farmhouse', 12, c6], ['7-stitches', 12, c7], ['8-six', 10, c8]];
export const CROW_TOTAL = CROW_CUTS.reduce((a, c) => a + c[1] * FPS, 0);
const look = makeLook({jolt: [26.75, 27.75, 28.45, 42.72, 64.6, 77.0, 77.85, 86.45, 87.75], edge: [[0, 0.55], [20, 0.62], [32, 0.7], [44, 0.6], [56, 0.5], [68, 0.6], [79.9, 0.8], [80, 0.3], [87.7, 0.4], [87.8, 0.8]]});
export const Crow = () => (<><Reel cuts={CROW_CUTS} post={look} vol={1} /><Audio src={staticFile('crow.mp3')} /></>);
const still = makeLook({jolt: [], edge: [[0, 0.35]]});
/** `npm run cover:crow` */
export const CrowThumb = () => <Reel cuts={[['thumb', 1, thumb]]} post={still} vol={0} />;
