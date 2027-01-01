import {Audio, staticFile} from 'remotion';
import {Cut, FPS, Reel} from './Film';
import {makeLook} from './bed/look';
import * as S from './floor/scenes';
import {G} from './lib/stage';
import CUTS from './floor/cuts.json';
/** FLOOR 13. src/floor/cuts.json is the edit; scripts/floor_sound.py reads the same file */
const cuts = (CUTS as [string, number][]).map(([n, d]): Cut => [n, d, (S as unknown as Record<string, (g: G) => void>)[n]]);
export const FLOOR_TOTAL = cuts.reduce((a, c) => a + Math.round(c[1] * FPS), 0);
const at = (n: string, s: number) => { let t = 0; for (const c of cuts) { if (c[0] === n) return t + s; t += c[1]; } return 0; };
const look = makeLook({jolt: [at('hook', 1.0), at('ride', 4.4), at('open13', 5.25), at('shut', 1.5), at('shut', 2.9), at('hatch', 4.3)], edge: [[0, 0.4], [50, 0.5]]});
export const Floor = () => (<><Reel cuts={cuts} post={look} vol={1} /><Audio src={staticFile('floor.mp3')} /></>);
const still = makeLook({jolt: [], edge: [[0, 0.35]]});
export const FloorThumb = () => <Reel cuts={[['thumb', 1, S.thumb]]} post={still} vol={0} />;
