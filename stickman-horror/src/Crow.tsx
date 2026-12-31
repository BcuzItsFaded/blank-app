import {Audio, staticFile} from 'remotion';
import {Cut, FPS, Reel} from './Film';
import {makeLook} from './bed/look';
import {c1, c2, c3, c4, c5, c6, c7, c8, eyes, hook, near, tape, thumb, thumbViral} from './crow/scenes';
import {VIR} from './crow/cast';
import {G} from './lib/stage';
import {style} from './lib/ik';
import VIRAL from './crow/viral.json';
/** THE SCARECROW COUNTS: scene lengths follow the script's timecodes */
export const CROW_CUTS: Cut[] = [['1-breakdown', 10, c1], ['2-five', 10, c2], ['3-corn', 12, c3], ['4-car', 12, c4], ['5-run', 12, c5], ['6-farmhouse', 12, c6], ['7-stitches', 12, c7], ['8-six', 10, c8]];
export const CROW_TOTAL = CROW_CUTS.reduce((a, c) => a + c[1] * FPS, 0);
const look = makeLook({jolt: [26.75, 27.75, 28.45, 42.72, 64.6, 77.0, 77.85, 86.45, 87.75], edge: [[0, 0.55], [20, 0.62], [32, 0.7], [44, 0.6], [56, 0.5], [68, 0.6], [79.9, 0.8], [80, 0.3], [87.7, 0.4], [87.8, 0.8]]});
export const Crow = () => (<><Reel cuts={CROW_CUTS} post={look} vol={1} /><Audio src={staticFile('crow.mp3')} /></>);
const still = makeLook({jolt: [], edge: [[0, 0.35]]});
/** `npm run cover:crow` */
export const CrowThumb = () => <Reel cuts={[['thumb', 1, thumb]]} post={still} vol={0} />;

/** THE VIRAL CUT: src/crow/viral.json is the edit, [name, scene, from, to, speed]. scripts/viral_sound.py reads the same file */
const SCENES: Record<string, (g: G) => void> = {c1, c2, c3, c4, c5, c6, c7, c8, eyes, hook, near, tape};
const cuts = (VIRAL as [string, string, number, number, number][]).map(([n, s, a, b, v]): Cut => [n, Math.round(((b - a) / v) * FPS) / FPS, (g) => { VIR.on = style.rich = true; const t = a + g.t * v; try { SCENES[s]({...g, t, f: Math.round(t * FPS)}); } finally { VIR.on = style.rich = false; } }]);
export const VIRAL_TOTAL = Math.round(cuts.reduce((a, c) => a + c[1] * FPS, 0));
const start = (n: string, src: number) => { let t = 0; for (const [i, c] of cuts.entries()) { if (c[0] === n) return t + (src - (VIRAL[i][2] as number)) / (VIRAL[i][4] as number); t += c[1]; } return 0; };
const hot = makeLook({jolt: [start('hook', 1), start('hat', 7.75), start('near', 1.02), start('seat', 10.72), start('family', 8.6), start('beams', 9.85), start('window', 7.75), start('eyes', 2.62)], edge: [[0, 0.4], [30, 0.5], [56, 0.45]]});
export const CrowViral = () => (<><Reel cuts={cuts} post={hot} vol={1} /><Audio src={staticFile('viral.mp3')} /></>);
/** `npm run cover:viral` */
export const CrowThumbViral = () => <Reel cuts={[['thumb', 1, (g) => { VIR.on = style.rich = true; try { thumbViral(g); } finally { VIR.on = style.rich = false; } }]]} post={still} vol={0} />;
