import {Audio, staticFile} from 'remotion';
import {Cut, FPS, Reel} from './Film';
import {makeLook} from './bed/look';
import * as S from './bus/scenes';
import {G} from './lib/stage';
import CUTS from './bus/cuts.json';
/** THE LAST BUS. src/bus/cuts.json is the edit; scripts/bus_sound.py reads the same file */
const cuts = (CUTS as [string, number][]).map(([n, d]): Cut => [n, d, (S as unknown as Record<string, (g: G) => void>)[n]]);
export const BUS_TOTAL = cuts.reduce((a, c) => a + Math.round(c[1] * FPS), 0);
const at = (n: string, s: number) => { let t = 0; for (const c of cuts) { if (c[0] === n) return t + s; t += c[1]; } return 0; };
const look = makeLook({jolt: [at('hook', 0.6), at('turning', 3.8), at('driver', 4.6)], edge: [[0, 0.4], [50, 0.5]]});
export const Bus = () => (<><Reel cuts={cuts} post={look} vol={1} /><Audio src={staticFile('bus.mp3')} /></>);
const still = makeLook({jolt: [], edge: [[0, 0.35]]});
export const BusThumb = () => <Reel cuts={[['thumb', 1, S.thumb]]} post={still} vol={0} />;
