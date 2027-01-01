import {Audio, staticFile} from 'remotion';
import {Cut, FPS, Reel} from './Film';
import {makeLook} from './bed/look';
import * as S from './meal/scenes';
import {G} from './lib/stage';
import CUTS from './meal/cuts.json';
/** THE LAST MEAL. src/meal/cuts.json is the edit; scripts/meal_sound.py reads the same file */
const cuts = (CUTS as [string, number][]).map(([n, d]): Cut => [n, d, (S as unknown as Record<string, (g: G) => void>)[n]]);
export const MEAL_TOTAL = cuts.reduce((a, c) => a + Math.round(c[1] * FPS), 0);
const at = (n: string, s: number) => { let t = 0; for (const c of cuts) { if (c[0] === n) return t + s; t += c[1]; } return 0; };
const look = makeLook({jolt: [at('forkDrop', 0.35), at('serve', 6.0), at('dead', 1.2), at('decay', 1.2), at('reveal', 6.1), at('turnOn', 2.05), at('turnOn', 2.6), at('stare', 3.9), at('kitchen', 4.1), at('photos', 5.45), at('scream', 0.95), at('door', 4.75), at('door', 2.2)], edge: [[0, 0.4], [90, 0.5]]});
export const Meal = () => (<><Reel cuts={cuts} post={look} vol={1} /><Audio src={staticFile('meal.mp3')} /></>);
const still = makeLook({jolt: [], edge: [[0, 0.3]]});
export const MealThumb = () => <Reel cuts={[['thumb', 1, S.thumb]]} post={still} vol={0} />;
