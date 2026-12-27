import React from "react";
import { rnd } from "../../engine/motion";
import { Pose, Spec } from "../../rig/Character";
import { Cut, Letters, oval, rect } from "../../rig/Paper";
import { WALTER } from "../demo/cast";

const HAIR = "#3a2420", EDGE = "#54362c", SKIN = "#cf9468", LID = "#b57c52", EAR = "#c08558";
const Cape = WALTER.costume!;
const nose = (k: number) => ({ d: `M${-20 * k},38 Q${-24 * k},${16 - k * 2} 0,${14 - k * 4} Q${24 * k},${16 - k * 2} ${20 * k},38 Q0,${38 + 12 * k} ${-20 * k},38z`, fill: "#b87a4f" });
const shift = (p: Pose, node: React.ReactNode) => <g transform={`translate(${(p.turn ?? 0) * 10} 0)`}>{node}</g>;
/** A pile of curls. */
const Curls: React.FC<{ at: number[][]; fill?: string; edge?: string }> = ({ at, fill = HAIR, edge = EDGE }) => <g>{at.map(([x, y, r], i) => <Cut key={i} d={oval(x, y, r, r * 0.92)} fill={fill} lift={5} />)}
  {at.map(([x, y, r], i) => <path key={i} d={`M${x - r * 0.45},${y - r * 0.1} a${r * 0.45},${r * 0.45} 0 0 1 ${r * 0.8},${-r * 0.1}`} fill="none" stroke={edge} strokeWidth={5} strokeLinecap="round" />)}</g>;
const FADE = (p: Pose) => shift(p, <>{[-1, 1].map((k) => <g key={k}><path d={`M${k * 114},-6 L${k * 113},-38 L${k * 95},-38 L${k * 101},-6z`} fill="#a8704a" /><path d={`M${k * 114},-36 L${k * 110},-80 L${k * 86},-80 L${k * 95},-36z`} fill="#6f4835" /></g>)}
  <Cut d="M-106,-64 L-110,-116 Q-60,-158 24,-154 Q100,-152 110,-112 L106,-64 L90,-62 L86,-86 L-86,-86 L-90,-62z" fill={HAIR} lift={6} /><path d="M-78,-112 Q-10,-142 80,-122" stroke={EDGE} strokeWidth={8} fill="none" strokeLinecap="round" /></>);
const MOP = [...Array(9)].map((_, i) => { const a = Math.PI * (1 + i / 8); return [Math.cos(a) * 176, -110 + Math.sin(a) * 150, 74]; }).concat([[-176, -46, 62], [176, -46, 62], [-80, -190, 86], [80, -190, 86], [0, -150, 90], [0, -240, 82], [-104, -112, 58], [104, -112, 58]]);

/** One quick customer. flags.hat = 1 while the cap holds it all in; flags.big = how far the hair has sprung out. */
export const DAD: Spec = {
  id: "dad", seed: 91, skin: SKIN, lid: LID, ear: EAR,
  head: "M-106,-50 Q-98,-112 0,-112 Q98,-112 106,-50 L112,36 Q104,114 0,118 Q-104,114 -112,36z",
  brow: { fill: HAIR, w: 60, h: 17 }, iris: "#5a3418", eyeGap: 42, eye: [35, 39], eyeY: -10, mouthY: 72, nose: nose(1.1),
  body: "M-86,-226 Q0,-250 86,-226 L112,-60 Q0,-44 -112,-60z", bodyFill: "#d9772e", shoulder: [90, -198], sleeve: "#d9772e", shortSleeve: "#fbf3de", pants: "#8b7a5a", shoes: "#f0ece0",
  behindHead: (p) => { const k = Number(p.flags?.big ?? 0); return k > 0 && <g transform={`translate(0 -60) scale(${k}) translate(0 60)`}><Curls at={MOP} /></g>; },
  hair: (p) => p.flags?.big ? shift(p, <Curls at={[[-84, -96, 40], [-30, -112, 44], [30, -112, 44], [84, -96, 40]]} />) : shift(p, <><Curls at={[[-112, -44, 22], [112, -44, 22]]} />
    <Cut d="M-120,-66 C-126,-150 -84,-190 0,-190 C84,-190 126,-150 120,-66z" fill="#2f7d4f" lift={6} /><Cut d="M-74,-74 Q-74,-172 0,-178 Q74,-172 74,-74z" fill="#fbf3de" lift={0} /><Letters x={0} y={-118} size={44} fill="#b8352b" lift={0}>#1 DAD</Letters>
    <Cut d="M-128,-68 Q0,-104 128,-68 Q134,-50 118,-48 Q0,-78 -118,-48 Q-134,-50 -128,-68z" fill="#25663f" lift={6} /></>),
  face: () => <g fill={HAIR} opacity={0.5}>{[...Array(26)].map((_, i) => <circle key={i} cx={(rnd(i + 7) - 0.5) * 150} cy={90 + rnd(i + 60) * 20 - Math.abs(rnd(i + 7) - 0.5) * 34} r={2.6} />)}</g>,
  costume: () => <g><Cut d="M-34,-240 L0,-196 L34,-240 L56,-228 L10,-172 L-10,-172 L-56,-228z" fill="#fbf3de" lift={3} /><path d={rect(-104, -110, 208, 20)} fill="#fbf3de" /></g>,
};
export const DAD_CAPE: Spec = { ...DAD, costume: Cape };
export const DAD_FRESH: Spec = { ...DAD, behindHead: undefined, hair: FADE };

/** The teenager. flags.broc = 1 once he gets what he asked for. */
export const TEEN: Spec = {
  id: "teen", seed: 97, skin: SKIN, lid: LID, ear: EAR,
  head: "M-98,-50 Q-92,-112 0,-112 Q92,-112 98,-50 L98,40 Q84,112 0,116 Q-84,112 -98,40z",
  brow: { fill: HAIR, w: 50, h: 13 }, iris: "#5a3418", eyeGap: 40, eye: [33, 37], eyeY: -2, mouthY: 74, nose: nose(0.8),
  body: "M-66,-230 Q0,-248 66,-230 L84,-62 Q0,-50 -84,-62z", bodyFill: "#7a4a86", shoulder: [70, -202], sleeve: "#7a4a86", cuff: "#5f3869", pants: "#2c2833", shoes: "#fbf6e9",
  hair: (p) => p.flags?.broc ? shift(p, <><path d="M-98,-6 L-98,-60 L-80,-60 L-86,-6z M98,-6 L98,-60 L80,-60 L86,-6z" fill="#a8704a" /><Curls at={[[-92, -96, 44], [92, -96, 44], [-108, -150, 48], [108, -150, 48], [-58, -190, 56], [58, -190, 56], [0, -214, 58], [0, -140, 60], [-50, -112, 46], [50, -112, 46], [0, -96, 38]]} /></>)
    : shift(p, <><Cut d="M-112,44 C-140,-70 -104,-150 0,-152 C104,-150 140,-70 112,44 L84,36 Q96,-40 60,-74 Q20,-50 -8,-86 Q-40,-40 -84,-46 L-84,36z" fill={HAIR} lift={7} /><path d="M-6,-140 Q-60,-120 -90,-60 M8,-140 Q66,-120 96,-50" stroke={EDGE} strokeWidth={7} fill="none" strokeLinecap="round" /></>),
  costume: () => <g><Cut d="M-52,-240 Q0,-200 52,-240 Q58,-214 0,-190 Q-58,-214 -52,-240z" fill="#5f3869" lift={4} /><path d="M-16,-198 v44 M16,-198 v44" stroke="#fbf3de" strokeWidth={6} strokeLinecap="round" /></g>,
};
export const TEEN_CAPE: Spec = { ...TEEN, costume: Cape };

const BOWL = "M-120,14 C-138,-86 -96,-146 0,-148 C96,-146 138,-86 120,14 L98,14 Q104,-24 96,-46 L-96,-46 Q-104,-24 -98,14z";
/** Either twin; nobody can tell. flags.cut = how many haircuts so far (3 = nothing left). */
export const TWIN: Spec = {
  id: "twin", seed: 101, skin: SKIN, lid: LID, ear: EAR,
  head: "M-114,-10 Q-114,-112 0,-112 Q114,-112 114,-10 Q116,108 0,110 Q-116,108 -114,-10z",
  brow: { fill: HAIR, w: 46, h: 13 }, iris: "#5a3418", eyeGap: 45, eye: [40, 45], eyeY: -2, mouthY: 74, nose: nose(0.65),
  body: "M-66,-226 Q0,-244 66,-226 L84,-62 Q0,-50 -84,-62z", bodyFill: "#3f7fd0", shoulder: [72, -200], sleeve: "#3f7fd0", cuff: "#f2c53d", pants: "#5a5563", shoes: "#d8402f",
  hair: (p) => { const n = Number(p.flags?.cut ?? 0); return shift(p, n === 0 ? <><Cut d={BOWL} fill={HAIR} lift={7} /><path d="M-70,-116 Q0,-140 70,-116" stroke={EDGE} strokeWidth={8} fill="none" strokeLinecap="round" /></>
    : n === 1 ? <Cut d="M-114,-30 L-112,-80 Q-90,-134 0,-138 Q90,-134 112,-80 L114,-30 L98,-34 L92,-72 L40,-66 L10,-84 L-30,-66 L-92,-72 L-98,-34z" fill={HAIR} lift={5} />
    : n === 2 ? <><Cut d="M-34,-84 Q-40,-146 6,-152 Q44,-146 38,-86 L16,-76 L-6,-90z" fill={HAIR} lift={5} /><Cut d={oval(-88, -66, 20, 15)} fill={HAIR} lift={2} /></>
    : <path d="M-60,-84 Q-34,-102 -8,-100" stroke="#f3cfa8" strokeWidth={10} fill="none" strokeLinecap="round" />); },
  costume: (p) => p.flags?.cape ? Cape(p) : <Cut d="M0,-194 L11,-164 L43,-162 L18,-142 L27,-111 L0,-129 L-27,-111 L-18,-142 L-43,-162 L-11,-164z" fill="#f2c53d" lift={2} />,
};
export const TWIN_B: Spec = { ...TWIN, id: "twinb", seed: 103 };
/** The small one. flags.cut = 1 after his haircut, not that he had much. */
export const BITER: Spec = {
  ...TWIN, id: "biter", seed: 107, eyeGap: 48, eye: [42, 48], mouthScale: 1.3,
  bodyFill: "#6cc04a", sleeve: "#6cc04a", cuff: "#fbf3de", pants: "#6cc04a", shoes: "#4d9a34",
  hair: (p) => shift(p, p.flags?.cut ? FADE({ ...p, turn: 0 }) : <path d="M0,-108 C-40,-150 -20,-190 14,-176 C40,-164 26,-134 8,-146" fill="none" stroke={HAIR} strokeWidth={14} strokeLinecap="round" />),
  costume: (p) => p.flags?.cape ? Cape(p) : <g><Cut d={oval(0, -140, 44, 52)} fill="#d9f0b0" lift={0} />{[-1, 1].map((k) => <Cut key={k} d={`M${k * 60},-232 l${k * 26},-20 l${k * 2},34z`} fill="#4d9a34" lift={3} />)}</g>,
};

export const Broccoli: React.FC = () => <g><Cut d="M-15,40 L-12,-30 L-40,-62 L-24,-74 L0,-48 L24,-74 L40,-62 L12,-30 L15,40 Q0,48 -15,40z" fill="#a9d36a" lift={4} /><Curls at={[[-44, -84, 30], [44, -84, 30], [-26, -118, 32], [26, -118, 32], [0, -88, 32], [0, -138, 26]]} fill="#3f9440" edge="#6cc04a" /></g>;
export const Coupon: React.FC = () => <g><Cut d={rect(-74, -48, 148, 96)} fill="#fbf3de" lift={5} /><path d={rect(-66, -40, 132, 80)} fill="none" stroke="#b8352b" strokeWidth={4} strokeDasharray="10 7" /><Cut d="M-52,-20 L4,-26 L-20,32z" fill="#f2c53d" lift={2} /><circle cx={-28} cy={-10} r={6} fill="#d8402f" /><circle cx={-20} cy={8} r={5} fill="#d8402f" /><Letters x={32} y={-6} size={24} fill="#b8352b" lift={0}>PIZZA</Letters><Letters x={32} y={22} size={24} fill="#2c2833" lift={0}>$1 OFF</Letters></g>;
export const Phone: React.FC = () => <Cut d={rect(-18, -46, 36, 64, 7)} fill="#2c2833" lift={3} />;
