import {Audio, staticFile} from 'remotion';
import {look} from './bed/look';
import {Cut, FPS, Reel} from './Film';
import {s1, s2, s3, s4} from './bed/first';
import {s5, s6, s7, s8} from './bed/second';
/** DON'T LOOK UNDER THE BED: scene lengths follow the script's timecodes */
export const BED_CUTS: Cut[] = [['1-beneath', 10, s1], ['2-ceiling', 10, s2], ['3-photograph', 10, s3], ['4-warning', 10, s4], ['5-hiding', 12, s5], ['6-discovery', 13, s6], ['7-trap', 13, s7], ['8-next', 12, s8]];
export const BED_TOTAL = BED_CUTS.reduce((a, c) => a + c[1] * FPS, 0);
export const Bed = () => (<><Reel cuts={BED_CUTS} post={look} vol={1} /><Audio src={staticFile('bed.mp3')} /></>);
