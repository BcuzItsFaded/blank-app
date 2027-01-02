import React from "react";
import { Pose, Spec } from "../../rig/Character";
import { Cut, Letters, oval, rect } from "../../rig/Paper";
import { GUS, RASMID, VINCE_FRESH, DEZ_FRESH, WIFE } from "../crew";
import { COP } from "../ep30/art";
import { GRIMES } from "../ep32/art";

const shift = (p: Pose, n: React.ReactNode, k = 8) => <g transform={`translate(${(p.turn ?? 0) * k} 0)`}>{n}</g>;
const GOLD = "#f2c53d", INK = "#17111a", HAIR = "#4a2c18";
const HEAD = "M-96,-58 Q-92,-118 0,-118 Q92,-118 96,-58 L104,34 Q96,112 0,118 Q-96,112 -104,34z";
/** The Broccoli Tragedy: shaved stripes, one floret, one tiny ponytail. */
export const Broccoli: React.FC = () => <g>
  <path d="M-96,-56 Q-88,-112 0,-116 Q88,-112 96,-56 Q50,-94 0,-94 Q-50,-94 -96,-56z" fill={HAIR} opacity={0.3} />
  <path d="M-84,-72 l34,-34 M-62,-66 l22,-22 M58,-100 l28,34" stroke={HAIR} strokeWidth={9} strokeLinecap="round" />
  <Cut d="M92,-66 q44,-26 52,14 q-6,26 -20,34 q2,-34 -36,-30z" fill={HAIR} lift={4} /><Cut d={oval(96, -60, 10)} fill="#e8433a" lift={2} />
  <Cut d="M-34,-108 L-24,-164 H22 L18,-108z" fill={HAIR} lift={3} />
  {[[-44, -170, 34], [6, -196, 40], [52, -168, 32], [-10, -160, 34], [24, -154, 30]].map(([x, y, r]) => <Cut key={`${x}${y}`} d={oval(x, y, r)} fill="#6b4020" lift={4} />)}
  <g fill="#8f5f34">{[[-46, -182], [-26, -162], [0, -212], [16, -188], [44, -182], [62, -162], [4, -158]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={7} />)}</g></g>;
const Shag: React.FC = () => <g><Cut d="M-108,-16 Q-128,-132 -30,-148 Q-6,-170 26,-146 Q128,-140 108,-16 L90,-50 L70,-30 L54,-72 L26,-48 L6,-78 L-28,-50 L-46,-76 L-70,-38 L-88,-54z" fill={HAIR} lift={6} /><path d="M-70,-110 Q-20,-140 40,-128" stroke="#7a4e2c" strokeWidth={6} fill="none" strokeLinecap="round" /></g>;
const Fade: React.FC = () => <g><path d="M-98,-40 Q-96,-92 -80,-100 L80,-100 Q96,-92 98,-40 L84,-66 Q0,-80 -84,-66z" fill={HAIR} opacity={0.45} /><Cut d="M-86,-78 Q-92,-148 -10,-154 Q40,-176 96,-140 Q98,-100 86,-78 Q40,-106 0,-100 Q-50,-104 -86,-78z" fill={HAIR} lift={6} /><path d="M-40,-92 Q-30,-130 10,-146" stroke="#f0c9a0" strokeWidth={4} fill="none" /><path d="M-4,-124 Q34,-150 72,-132" stroke="#7a4e2c" strokeWidth={6} fill="none" strokeLinecap="round" /></g>;
export const TYLER: Spec = { id: "tyler", seed: 811, skin: "#f0c9a0", lid: "#d3a67e", ear: "#e2b48c", tall: { legs: -22, torso: -30 }, head: HEAD, brow: { fill: HAIR, w: 50, h: 11 }, iris: "#3f6b3a", eyeGap: 42, eye: [36, 37], eyeY: -6, mouthY: 78, mouthScale: 0.74, nose: { d: "M-14,42 Q-18,24 0,18 Q18,24 14,42 Q0,50 -14,42z", fill: "#dcae86" },
  body: "M-70,-226 Q0,-244 70,-226 L80,-62 Q0,-50 -80,-62z", bodyFill: "#d8402f", shoulder: [70, -204], sleeve: "#d8402f", cuff: "#fbf6e9", pants: "#3a5a8a", shoes: "#fbf6e9",
  hair: (p) => shift(p, p.flags?.bad ? <Broccoli /> : p.flags?.good ? <Fade /> : <Shag />),
  face: (p) => shift(p, <g fill="#c9885e" opacity={0.7}>{[[-70, 30], [-56, 42], [-78, 46], [70, 30], [56, 42], [78, 46]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={4} />)}</g>, 6),
  costume: () => <g><path d="M-68,-170 H68 M-74,-130 H74" stroke="#fbf6e9" strokeWidth={14} /><path d="M-26,-232 Q0,-206 26,-232" fill="none" stroke="#a12a1e" strokeWidth={8} /></g> };
/** Anybody can have the haircut now. */
export const broc = (s: Spec): Spec => ({ ...s, id: `${s.id}-br`, hair: (p) => p.flags?.broc ? shift(p, <Broccoli />) : s.hair?.(p) });
export const RAS = RASMID, DEZ = DEZ_FRESH, VINCE = VINCE_FRESH, OLD = GUS, OFFICER = COP, LANDLORD = broc(GRIMES);
const lashes = <path d="M-78,-26 l-20,-14 M-84,-12 l-20,-6 M78,-26 l20,-14 M84,-12 l20,-6" stroke={INK} strokeWidth={7} strokeLinecap="round" />;
export const MOM: Spec = broc({ ...WIFE, id: "mom", seed: 821, skin: "#f2cdb2", lid: "#5f8fc8", lowLid: "#dcb094", ear: "#e4b99c", brow: { fill: "#8a4a22", w: 52, h: 9 }, iris: "#3a6a8a", nose: { ...WIFE.nose, fill: "#dcae90" }, lips: "#c22f5a", bodyFill: "#2f8f80", sleeve: "#2f8f80", cuff: "#fbf6e9", pants: "#25222b", shoes: "#c22f5a",
  behindHead: () => <Cut d="M-128,60 C-160,-40 -132,-170 0,-174 C132,-170 160,-40 128,60 Q100,100 74,70 H-74 Q-100,100 -128,60z" fill="#c2641e" lift={6} />,
  hair: (p) => shift(p, <g><Cut d="M-120,-20 C-132,-130 -60,-170 10,-168 C104,-164 134,-92 118,-20 Q96,-90 30,-106 Q-20,-60 -110,-50z" fill="#d97a2a" lift={6} /><path d="M-70,-130 Q0,-158 76,-124" stroke="#f2a04a" strokeWidth={7} fill="none" strokeLinecap="round" /></g>),
  face: (p) => shift(p, lashes, 6), costume: () => <g><path d="M-36,-236 Q0,-196 36,-236" fill="none" stroke={GOLD} strokeWidth={5} /><path d="M0,-168 V-62" stroke="#1f6a60" strokeWidth={6} /></g> });
const man = (id: string, seed: number, skin: string, ear: string, shirt: string, hair: string, glasses: boolean): Spec => ({ id, seed, skin, lid: ear, ear, tall: { legs: 22, torso: 18 }, head: HEAD, brow: { fill: hair, w: 58, h: 13 }, iris: "#3a2a1a", eyeGap: 42, eye: [31, 31], eyeY: -10, mouthY: 82, mouthScale: 0.8, nose: { d: "M-20,46 Q-24,22 0,10 Q24,22 20,46 Q0,56 -20,46z", fill: ear },
  body: "M-90,-228 Q0,-248 90,-228 L96,-62 Q0,-48 -96,-62z", bodyFill: shirt, shoulder: [90, -204], sleeve: shirt, cuff: "#fbf6e9", pants: "#3a3a48", shoes: INK,
  hair: (p) => shift(p, <g><Cut d="M-104,-34 Q-112,-142 6,-146 Q112,-140 104,-34 L90,-62 Q60,-104 -20,-96 Q-70,-92 -90,-56z" fill={hair} lift={6} /></g>),
  face: (p) => shift(p, <g>{glasses && <g fill="none" stroke={INK} strokeWidth={7}><circle cx={-43} cy={-10} r={42} /><circle cx={43} cy={-10} r={42} /><path d="M-4,-14 H4" /></g>}</g>, 10),
  costume: () => <g><Cut d="M-28,-238 L0,-160 L28,-238z" fill="#fbf6e9" lift={0} /><Cut d="M-9,-226 H9 L15,-130 L0,-112 L-15,-130z" fill="#b8352b" lift={2} /></g> });
export const DAD: Spec = broc(man("dad", 823, "#e8bc94", "#cf9e78", "#5a6a9a", "#6b4a2a", true));
export const MAN: Spec = { ...man("man", 827, "#b87a50", "#9a6038", "#c9932e", "#231819", false), costume: undefined };
export const Counter: React.FC<{ x: number; cash?: boolean }> = ({ x, cash }) => <g transform={`translate(${x} 930)`}><ellipse cx={0} cy={6} rx={170} ry={16} fill="#1a1020" opacity={0.25} /><Cut d={rect(-140, -180, 280, 184, 10)} fill="#7a4a2c" lift={7} /><Cut d={rect(-160, -204, 320, 30, 8)} fill="#c98a55" lift={5} />{cash && [[-70, -8], [-30, 10]].map(([dx, r]) => <g key={dx} transform={`translate(${dx} -214) rotate(${r})`}><Cut d={rect(-44, -18, 88, 36, 4)} fill="#7fb07a" lift={3} /><Letters x={0} y={10} size={26} fill="#1f4a28" lift={0}>$20</Letters></g>)}</g>;
export const Spoon: React.FC = () => <g transform="translate(0 -10)"><Cut d={rect(-7, -10, 14, 74, 6)} fill="#c9ced6" lift={3} /><Cut d={oval(0, -44, 30, 40)} fill="#dfe4ea" lift={4} /><path d="M-12,-62 Q-20,-46 -12,-28" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" /></g>;
export const Mobile: React.FC = () => <Cut d={rect(-20, -50, 40, 72, 8)} fill="#17151b" lift={4} />;
export const Money: React.FC = () => <g transform="translate(0 -20)">{[-22, 0, 22].map((r) => <g key={r} transform={`rotate(${r}) translate(0 -30)`}><Cut d={rect(-22, -42, 44, 84, 4)} fill="#7fb07a" lift={3} /><Letters x={0} y={8} size={20} fill="#1f4a28" lift={0}>100</Letters></g>)}</g>;
export const RingLight: React.FC<{ x: number; on: boolean }> = ({ x, on }) => <g transform={`translate(${x} 940)`}><path d="M0,-300 V-10 M-60,0 L0,-40 L60,0" stroke={INK} strokeWidth={11} fill="none" strokeLinecap="round" />{on && <circle cx={0} cy={-384} r={130} fill="#fff4c0" opacity={0.35} />}<circle cx={0} cy={-384} r={78} fill="none" stroke={INK} strokeWidth={34} /><circle cx={0} cy={-384} r={78} fill="none" stroke={on ? "#fffbe6" : "#6a6470"} strokeWidth={22} /></g>;
