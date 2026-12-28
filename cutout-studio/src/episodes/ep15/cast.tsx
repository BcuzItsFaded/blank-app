import React from "react";
import { Pose, Spec } from "../../rig/Character";
import { Cut, Letters, oval, rect } from "../../rig/Paper";
import { GUS } from "../demo/cast";
import { Apron } from "../ep2/cast";

const STEEL = "#c3cbd6", DARK = "#7b8697", CY = "#5fe0ea";
/** Haircuts. Five dollars. flags.off = unplugged */
export const ROBOT: Spec = {
  id: "robot", seed: 401, skin: "#1b2a3c", lid: "#1b2a3c", ear: DARK,
  head: rect(-100, -96, 200, 200, 26), earY: 0,
  brow: { fill: CY, w: 50, h: 11 }, iris: "#1f8fb0", eyeGap: 44, eye: [31, 33], eyeY: -14, mouthY: 62, mouthScale: 0.85,
  nose: { d: "M0,0z", fill: "none" },
  body: rect(-92, -232, 184, 182, 22), bodyFill: STEEL, shoulder: [92, -196], sleeve: DARK, cuff: "#5a6474", pants: "#5a6474", shoes: "#2c2833",
  behindHead: () => <g><path d="M0,-120 V-176" stroke={DARK} strokeWidth={9} /><Cut d={oval(0, -184, 17)} fill="#d8402f" lift={3} /><Cut d={rect(-120, -122, 240, 250, 36)} fill={STEEL} lift={8} /></g>,
  hair: (p) => <Cut d={rect(-52 + (p.turn ?? 0) * 36, 34, 104, 56, 18)} fill={CY} lift={0} />,
  face: (p) => p.flags?.off ? <g><path d={rect(-101, -97, 202, 202, 26)} fill="#0c121c" /><path d="M-60,-20 h34 M26,-20 h34 M-26,56 h52" stroke="#33455c" strokeWidth={10} strokeLinecap="round" /></g> : null,
  costume: () => <g><Cut d={rect(-64, -206, 128, 66, 10)} fill="#d8402f" lift={3} /><Letters x={0} y={-154} size={56} fill="#fbf3de" lift={2}>$5</Letters>{[-40, 0, 40].map((x, i) => <Cut key={x} d={oval(x, -102, 12)} fill={["#6cc04a", "#f2c53d", CY][i]} lift={2} />)}{[[-78, -216], [78, -216], [-78, -66], [78, -66]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={5} fill={DARK} />)}</g>,
};
/** He sweeps now. */
export const ROBOT_APRON: Spec = { ...ROBOT, id: "robot-apron", costume: (p: Pose) => <g>{ROBOT.costume?.(p)}<Apron tag="NEWEST" /></g> };
export const GUS_BARE: Spec = { ...GUS, id: "gus-bare", brow: { fill: "none", w: 0, h: 0 }, hair: (p) => <g>{GUS.hair?.(p)}<g transform={`translate(${(p.turn ?? 0) * 36} 0)`}>{[-1, 1].map((k) => <path key={k} d={`M${k * 20},-62 L${k * 78},-66`} stroke="#f2a08a" strokeWidth={16} strokeLinecap="round" />)}</g></g> };

/** The clean, quiet, horrible place across the street. */
export const RobotShop: React.FC<{ t: number; children?: React.ReactNode }> = ({ t, children }) => <g>
  <Cut d={rect(-900, -900, 3800, 1740)} fill="#dcecf2" lift={0} />{[...Array(15)].map((_, i) => <Cut key={i} d={rect(-880 + i * 260, -900, 8, 1740)} fill="#bfd6df" lift={0} />)}{[-300, 160, 620].map((y) => <path key={y} d={`M-900,${y} h3800`} stroke="#bfd6df" strokeWidth={8} />)}
  <Cut d={rect(-900, 820, 3800, 1300)} fill="#b9c6d0" lift={0} />{[...Array(8)].map((_, r) => <path key={r} d={`M-900,${860 + r * r * 14 + r * 30} h3800`} stroke="#a3b3be" strokeWidth={6} />)}<Cut d={rect(-900, 806, 3800, 18)} fill={CY} lift={4} />
  <g transform="translate(960 236)"><Cut d={rect(-470, -84, 940, 136, 24)} fill="#1b2a3c" lift={9} /><Letters x={0} y={18} size={96} fill={Math.floor(t * 12) % 37 ? CY : "#2f7f8a"} lift={4}>CUT-O-MATIC 5000</Letters></g>
  {children}</g>;
const Tower: React.FC<{ x: number; w: number; fill: string }> = ({ x, w, fill }) => <g><Cut d={rect(x, -120, w, 1000)} fill={fill} lift={6} />{[0, 1, 2, 3, 4, 5].map((k) => <Cut key={k} d={rect(x + w * 0.16 + (k % 2) * w * 0.4, -40 + Math.floor(k / 2) * 190, w * 0.26, 110)} fill={k % 3 ? "#5c5f7c" : "#fbe9a8"} lift={3} />)}</g>;
/** drop: 0 falls from the sky, 1 landed */
export const RobotFront: React.FC<{ t: number; drop: number; children?: React.ReactNode }> = ({ t, drop, children }) => <g>
  <Cut d={rect(-900, -1200, 3800, 2100)} fill="#8fd0e8" lift={0} />{[[300, -180, 1.2], [1500, -260, 1.4], [980, -520, 1]].map(([x, y, s], i) => <Cut key={i} d="M-120,30 Q-150,-14 -96,-26 Q-80,-76 -26,-58 Q10,-96 56,-58 Q112,-62 106,-20 Q150,-4 118,30z" fill="#fbf8ee" lift={8} transform={`translate(${x + Math.floor(t * 12) * 1.4} ${y}) scale(${s})`} />)}
  <Tower x={-160} w={420} fill="#c98f6b" /><Tower x={1660} w={460} fill="#9d8fb5" /><Tower x={-640} w={420} fill="#8fa889" /><Tower x={2180} w={420} fill="#d3a068" />
  <Cut d={rect(-900, 860, 3800, 130)} fill="#cfc7b8" lift={4} /><Cut d={rect(-900, 990, 3800, 1300)} fill="#57566b" lift={0} />{[...Array(12)].map((_, i) => <Cut key={i} d={rect(-860 + i * 320, 1130, 170, 20)} fill="#f2c53d" lift={0} />)}
  <g transform={`translate(0 ${-(1 - drop) * 1500})`}><Cut d={rect(360, 120, 1200, 760, 20)} fill="#e6f1f5" lift={12} /><Cut d={rect(400, 150, 1120, 150, 20)} fill="#1b2a3c" lift={6} /><Letters x={960} y={258} size={100} fill={CY} lift={4}>CUT-O-MATIC 5000</Letters>
    {[430, 1190].map((x) => <g key={x}><Cut d={rect(x, 350, 300, 380, 14)} fill="#9fd8e6" lift={6} /><path d={`M${x + 50},690 L${x + 190},390 M${x + 110},700 L${x + 250},400`} stroke="#fff" strokeWidth={16} opacity={0.5} /></g>)}<Cut d={rect(790, 350, 340, 530, 14)} fill="#1b2a3c" lift={6} />
    <g transform="translate(1340 540) rotate(-9)"><Cut d={oval(0, 0, 128)} fill="#d8402f" lift={8} /><Letters x={0} y={46} size={136} fill="#fbf3de" lift={5}>$5</Letters></g></g>{children}</g>;
/** A word nobody gets to read. */
const Blur: React.FC<{ x: number; y: number; n: number; s?: number }> = ({ x, y, n, s = 19 }) => <g>{[...Array(n * 3)].map((_, i) => <path key={i} d={rect(x + (i % n) * s, y + Math.floor(i / n) * s, s + 0.5, s + 0.5)} fill={["#2c2833", "#8d8890", "#5b5662", "#d9d4cc", "#74707a"][(i * 7 + Math.floor(i / 3)) % 5]} />)}</g>;
/** Itemized. */
export const Receipt: React.FC<{ y: number }> = ({ y }) => <g transform={`translate(0 ${y})`}><Cut d={`M-250,-1200 H250 V470 ${[...Array(10)].map((_, i) => `L${225 - i * 50},${i % 2 ? 470 : 500}`).join(" ")} L-250,470z`} fill="#fdfaf0" lift={12} />
  <Letters x={0} y={-300} size={62} fill="#2c2833" lift={0}>CUT-O-MATIC</Letters><path d="M-210,-262 H210" stroke="#2c2833" strokeWidth={6} strokeDasharray="16 10" />
  {[["SITTING", "$5"], ["TALKING", "$2"], ["BLINKING", "$9"], ["", "$20"], ["HAIR", "$49"]].map(([a, b], i) => <g key={a} fontFamily="Cutout" fontSize={58} fill="#2c2833"><text x={-205} y={-190 + i * 76}>{a}</text>{!a && <Blur x={-205} y={-234 + i * 76} n={11} />}<text x={205} y={-190 + i * 76} textAnchor="end">{b}</text></g>)}
  <path d="M-210,150 H210" stroke="#2c2833" strokeWidth={6} strokeDasharray="16 10" /><Letters x={0} y={290} size={130} fill="#d8402f" lift={4}>$85</Letters><Letters x={-112} y={400} size={46} fill="#2c2833" lift={0}>HAVE A</Letters><Blur x={-20} y={362} n={7} s={15} /><Letters x={150} y={400} size={46} fill="#2c2833" lift={0}>DAY</Letters></g>;
