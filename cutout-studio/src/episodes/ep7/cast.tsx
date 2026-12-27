import React from "react";
import { Pose, Spec } from "../../rig/Character";
import { Cut, Letters, oval, rect } from "../../rig/Paper";
import { GUS, WALTER } from "../demo/cast";

const Cape = WALTER.costume!;
const shift = (p: Pose, node: React.ReactNode) => <g transform={`translate(${(p.turn ?? 0) * 10} 0)`}>{node}</g>;
export const SantaHat: React.FC = () => <g><Cut d="M-112,-62 C-104,-150 -30,-196 40,-186 C110,-176 152,-120 166,-56 L138,-44 C126,-84 112,-96 104,-98 L112,-62z" fill="#d8342c" lift={6} /><Cut d={oval(154, -40, 27)} fill="#fdfaf0" lift={5} /><Cut d="M-126,-92 Q0,-122 126,-92 Q138,-70 126,-48 Q0,-78 -126,-48 Q-138,-70 -126,-92z" fill="#fdfaf0" lift={6} /></g>;
/** A beard with a hole for the mouth. */
const HOLE = "M-42,84 a42,30 0 1,1 84,0 a42,30 0 1,1 -84,0z";
const Beard = "M-124,-6 C-160,70 -140,190 -60,222 Q-30,250 0,236 Q30,250 60,222 C140,190 160,70 124,-6 L98,30 Q70,52 0,44 Q-70,52 -98,30z";
/** Santa, forty years into the same beard. */
export const SANTA: Spec = {
  id: "santa", seed: 137, skin: "#efb394", lid: "#d8947a", ear: "#e2a184",
  head: "M-120,10 Q-124,-108 0,-112 Q124,-108 120,10 Q120,126 0,130 Q-120,126 -120,10z",
  brow: { fill: "#fdfaf0", w: 62, h: 20 }, iris: "#3f7fd0", eyeGap: 44, eye: [32, 35], eyeY: -18, mouthY: 84, mouthScale: 0.9,
  nose: { d: "M-28,38 Q-36,6 0,2 Q36,6 28,38 Q0,54 -28,38z", fill: "#e0705c" },
  body: "M-100,-226 Q0,-250 100,-226 Q150,-130 128,-58 Q0,-38 -128,-58 Q-150,-130 -100,-226z", bodyFill: "#d8342c", shoulder: [104, -194], sleeve: "#d8342c", cuff: "#fdfaf0", pants: "#b8281f", shoes: "#1b161c",
  hair: (p) => shift(p, <SantaHat />),
  face: () => <g><Cut d={`${Beard} ${HOLE}`} fill="#fdfaf0" lift={7} /><Cut d="M0,46 Q34,32 64,54 Q92,70 104,54 Q100,92 56,84 Q22,78 0,62 Q-22,78 -56,84 Q-100,92 -104,54 Q-92,70 -64,54 Q-34,32 0,46z" fill="#fff" lift={5} /></g>,
  costume: () => <g><Cut d="M-14,-232 H14 L20,-48 H-20z" fill="#fdfaf0" lift={2} /><Cut d="M-138,-118 Q0,-92 138,-118 L136,-86 Q0,-62 -136,-86z" fill="#1b161c" lift={3} /><Cut d={rect(-28, -116, 56, 42, 6)} fill="#f2c53d" lift={3} /><rect x={-14} y={-104} width={28} height={18} fill="#1b161c" /></g>,
};
export const SANTA_CAPE: Spec = { ...SANTA, costume: Cape };
/** What was under there. */
export const SANTA_JAW: Spec = {
  ...SANTA, mouthY: 78, mouthScale: 0.95,
  head: "M-108,-30 Q-112,-110 0,-112 Q112,-110 108,-30 L122,62 Q124,104 76,136 Q40,160 0,150 Q-40,160 -76,136 Q-124,104 -122,62z",
  brow: { fill: "#fdfaf0", w: 62, h: 16 },
  face: () => <g><path d="M0,118 V148" stroke="#c97f64" strokeWidth={6} strokeLinecap="round" /><path d="M-96,52 Q-84,66 -86,88 M96,52 Q84,66 86,88" stroke="#d8947a" strokeWidth={5} fill="none" strokeLinecap="round" />{[...Array(16)].map((_, i) => <circle key={i} cx={(i % 8 - 3.5) * 23} cy={112 + (i > 7 ? 14 : 0) - Math.abs(i % 8 - 3.5) * 5} r={2.4} fill="#c9a08c" />)}</g>,
};
export const SANTA_JAW_CAPE: Spec = { ...SANTA_JAW, costume: Cape };
export const MRS: Spec = {
  id: "mrs", seed: 149, skin: "#f0bd9f", lid: "#b86a78", lowLid: "#dc9f84", ear: "#e3a88c",
  head: "M-108,-20 Q-108,-112 0,-112 Q108,-112 108,-20 Q112,72 56,102 Q0,122 -56,102 Q-112,72 -108,-20z",
  brow: { fill: "#e9e6e0", w: 52, h: 12 }, iris: "#4f8f5a", eyeGap: 44, eye: [33, 36], eyeY: -8, mouthY: 70,
  nose: { d: "M-15,34 Q-20,14 0,10 Q20,14 15,34 Q0,44 -15,34z", fill: "#dc9478" },
  body: "M-80,-226 Q0,-248 80,-226 L118,-56 Q0,-40 -118,-56z", bodyFill: "#2f7d4f", shoulder: [84, -198], sleeve: "#2f7d4f", cuff: "#fdfaf0", pants: "#25212b", shoes: "#25212b",
  behindHead: () => <g><Cut d={oval(0, -164, 56, 50)} fill="#fdfaf0" lift={6} /><Cut d={oval(0, -40, 128, 108)} fill="#f1eee8" lift={5} /></g>,
  hair: (p) => shift(p, <Cut d="M-120,20 C-134,-80 -84,-140 0,-138 C84,-140 134,-80 120,20 Q104,-50 60,-80 Q0,-60 -60,-80 Q-104,-50 -120,20z" fill="#fdfaf0" lift={6} />),
  face: () => <g fill="none" stroke="#d8a93a" strokeWidth={6}><circle cx={-44} cy={-6} r={43} /><circle cx={44} cy={-6} r={43} /><path d="M-2,-8 h4" /></g>,
  costume: () => <g><Cut d="M-66,-236 Q0,-196 66,-236 Q60,-176 0,-170 Q-60,-176 -66,-236z" fill="#fdfaf0" lift={4} /><Cut d={oval(0, -160, 12)} fill="#d8342c" lift={3} /></g>,
};
export const GUS_ROBE: Spec = { ...GUS, hair: (p) => shift(p, <g>{["M-14,-102 q-14,-30 -32,-32", "M2,-106 q-2,-34 8,-52", "M18,-102 q12,-28 32,-28"].slice(0, Number(p.flags?.n ?? 0)).map((d) => <path key={d} d={d} fill="none" stroke="#fbf6e9" strokeWidth={8} strokeLinecap="round" />)}</g>) };

export const Nog: React.FC = () => <g><Cut d="M-26,-40 H26 L20,26 H-20z" fill="#d8342c" lift={4} /><Cut d={oval(0, -40, 27, 9)} fill="#fff3cf" lift={2} /><path d="M26,-28 q26,6 -4,36" fill="none" stroke="#d8342c" strokeWidth={8} /></g>;
export const Wine: React.FC = () => <g><Cut d="M-9,-112 H9 V-66 Q26,-54 26,-30 V34 H-26 V-30 Q-26,-54 -9,-66z" fill="#2f5d3f" lift={4} /><Cut d={rect(-26, -26, 52, 36)} fill="#fbf3de" lift={0} /><Cut d="M-34,-60 Q0,-46 34,-60 L30,-46 Q0,-34 -30,-46z M-6,-54 l-22,-22 l24,8 l4,8 l4,-8 l24,-8 l-22,22z" fill="#d8342c" lift={3} /></g>;
export const Gift: React.FC<{ open?: boolean; fill?: string }> = ({ open, fill = "#2f8f5a" }) => <g><Cut d={rect(-62, -50, 124, 100, 4)} fill={fill} lift={6} /><Cut d={rect(-11, -50, 22, 100)} fill="#f2c53d" lift={2} />{!open && <g><Cut d={rect(-70, -68, 140, 30, 4)} fill={fill} lift={4} /><Cut d={rect(-11, -68, 22, 30)} fill="#f2c53d" lift={0} /><Cut d="M0,-68 C-60,-112 -66,-58 0,-66 C66,-58 60,-112 0,-68z" fill="#f2c53d" lift={4} /></g>}</g>;
export const NaughtyList: React.FC = () => <g><Cut d="M-74,-120 H74 V96 Q50,108 24,96 T-26,96 T-74,96z" fill="#fbf3de" lift={6} /><Cut d={rect(-84, -134, 168, 26, 13)} fill="#e6d7b0" lift={4} /><Letters x={0} y={-74} size={32} fill="#d8342c" lift={0}>NAUGHTY</Letters>{["DEZ", "BCUZ", "VINCE!!!", "THE BIRD"].map((s, i) => <Letters key={s} x={0} y={-36 + i * 36} size={27} fill="#2c2833" lift={0}>{s}</Letters>)}</g>;
