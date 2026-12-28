import React from "react";
import { rnd } from "../../engine/motion";
import { Pose, Spec } from "../../rig/Character";
import { Cut, oval, rect } from "../../rig/Paper";
import { Pigeon } from "../../rig/Pigeon";
import { GUS, WALTER } from "../demo/cast";

const HEAD = "M-104,-60 Q-100,-158 0,-160 Q100,-158 104,-60 L108,16 Q104,84 50,114 Q0,128 -50,114 Q-104,84 -108,16z", HAIR = "#2a1c1a";
const shift = (p: Pose, node: React.ReactNode) => <g transform={`translate(${(p.turn ?? 0) * 10} 0)`}>{node}</g>;
/** Where a hairline belongs, and where Dez leaves it. */
const NORMAL = -70, PUSHED = -140;
const top = (h: number, fill: string) => <Cut d={`M-111,-14 Q-128,-198 0,-204 Q128,-198 111,-14 L99,-26 L96,${h} Q0,${h - 6} -96,${h} L-99,-26z`} fill={fill} lift={6} />;
const Drips: React.FC<{ a: number }> = ({ a }) => <g>{[-82, -56, -30, -6, 20, 46, 74].map((x, i) => { const n = 40 + rnd(i + 5) * 170 * a; return <path key={x} d={`M${x - 8},-76 L${x - 5},${-76 + n * a} a6,8 0 0 0 11,0 L${x + 9},-76z`} fill="#17111a" />; })}</g>;
/** flags: push 0..1, floor, bird, marker, drip 0..1 */
const groomHair = (p: Pose) => { const f = p.flags ?? {}, h = NORMAL + (PUSHED - NORMAL) * Number(f.push ?? 1), t = Number(f.bird || 0);
  return shift(p, <g>{top(h, HAIR)}
    {f.floor && [...Array(16)].map((_, i) => <Cut key={i} d={`M-18,-8 q10,-16 24,-6 q18,2 10,16 q-14,14 -28,4 q-14,-2 -6,-14z`} fill={["#e07a2f", "#f3d27a", "#5b3b2e", "#c9c4bb", "#a8402a", "#17111a"][i % 6]} lift={3} transform={`translate(${-78 + (i % 8) * 22} ${-124 + Math.floor(i / 8) * 34 + rnd(i) * 12}) rotate(${rnd(i + 3) * 300}) scale(1.25)`} />)}
    {f.marker && <g><path d={`M-98,${PUSHED - 12} L-98,-66 L98,-66 L98,${PUSHED - 12}z`} fill="#17111a" />{[-60, -20, 24, 64].map((x) => <path key={x} d={`M${x},-128 l-8,54`} stroke="#3a3340" strokeWidth={5} />)}</g>}
    {f.drip !== undefined && <Drips a={Number(f.drip)} />}{t > 0 && <Pigeon x={0} y={-118} t={t} scale={2} />}</g>); };
export const GROOM: Spec = {
  id: "groom", seed: 311, skin: "#e2ab7e", lid: "#c48a5e", ear: "#d29a6c", head: HEAD,
  brow: { fill: HAIR, w: 58, h: 14 }, iris: "#5a3418", eyeGap: 42, eye: [34, 35], eyeY: -4, mouthY: 72, mouthScale: 0.95,
  nose: { d: "M-17,42 Q-20,22 0,16 Q20,22 17,42 Q0,50 -17,42z", fill: "#c98f62" },
  body: "M-78,-226 Q0,-250 78,-226 L96,-62 Q0,-48 -96,-62z", bodyFill: "#25222b", shoulder: [80, -200], sleeve: "#25222b", cuff: "#fbf6e9", pants: "#25222b", shoes: "#17111a",
  hair: groomHair,
  costume: () => <g><Cut d="M-40,-240 Q0,-250 40,-240 L0,-116z" fill="#fbf6e9" lift={0} /><Cut d="M0,-210 l-30,-15 v30z M0,-210 l30,-15 v30z" fill="#17111a" lift={3} />{[-1, 1].map((k) => <Cut key={k} d={`M${k * 40},-242 L${k * 64},-232 L${k * 46},-170 L0,-112z`} fill="#3a3642" lift={4} />)}<Cut d={oval(56, -160, 13)} fill="#fbf6e9" lift={3} /><circle cx={56} cy={-160} r={5} fill="#f2c53d" /></g>,
};
export const GROOM_CAPE: Spec = { ...GROOM, id: "groom-cape", costume: WALTER.costume };

const Veil: React.FC = () => <g><path d="M-124,-150 Q0,-250 124,-150 L170,150 Q0,190 -170,150z" fill="#ffffff" opacity={0.62} /><path d="M-60,-190 L-84,158 M0,-204 V168 M60,-190 L84,158" stroke="#dfe6ee" strokeWidth={4} opacity={0.8} /></g>;
const Tiara: React.FC = () => <g>{[-64, -32, 0, 32, 64].map((x) => <Cut key={x} d={oval(x, -196 + Math.abs(x) * 0.22, 17)} fill="#fbf6e9" lift={3} />)}{[-48, -16, 16, 48].map((x) => <circle key={x} cx={x} cy={-190 + Math.abs(x) * 0.22} r={7} fill="#ef9ab8" />)}</g>;
/** flags.veil: down over her face. She has her reasons. */
export const BRIDE: Spec = {
  id: "bride", seed: 331, skin: "#c98a5c", lid: "#a86d42", ear: "#b97a4e", head: HEAD,
  brow: { fill: "#2a1a18", w: 52, h: 9 }, iris: "#4a2a1a", eyeGap: 42, eye: [35, 36], eyeY: -4, mouthY: 74, mouthScale: 0.95, lips: "#d8406a",
  nose: { d: "M-14,40 Q-17,24 0,16 Q17,24 14,40 Q0,47 -14,40z", fill: "#b3754a" },
  body: "M-66,-228 Q0,-246 66,-228 Q74,-180 60,-150 Q130,-90 150,-20 Q0,6 -150,-20 Q-130,-90 -60,-150 Q-74,-180 -66,-228z", bodyFill: "#fdfaf2", shoulder: [74, -202], sleeve: "#c98a5c", pants: "#fdfaf2", shoes: "#fbf6e9",
  behindHead: () => <g><Cut d="M-120,60 C-156,-60 -130,-200 0,-206 C130,-200 156,-60 120,60 Q150,140 104,170 Q80,120 0,120 Q-80,120 -104,170 Q-150,140 -120,60z" fill="#3a221f" lift={6} /></g>,
  hair: (p) => shift(p, <g>{top(p.flags?.veil ? NORMAL : PUSHED, "#3a221f")}<Tiara /></g>),
  face: (p) => <g><path d="M-78,-16 l-18,-11 M78,-16 l18,-11" stroke="#17111a" strokeWidth={8} strokeLinecap="round" />{p.flags?.veil && <Veil />}</g>,
  costume: () => <g><Cut d="M-66,-230 Q0,-250 66,-230 L60,-204 Q0,-186 -60,-204z" fill="#c98a5c" lift={0} /><path d="M-60,-150 Q0,-134 60,-150" fill="none" stroke="#e6dfcf" strokeWidth={8} /><path d="M-118,-74 Q0,-46 118,-74 M-138,-44 Q0,-14 138,-44" fill="none" stroke="#ece5d6" strokeWidth={6} /></g>,
};
export const GUS_PRIEST: Spec = { ...GUS, id: "gus-priest", bodyFill: "#25222b", sleeve: "#25222b", cuff: "#25222b", costume: () => <g><Cut d={rect(-34, -244, 68, 26, 6)} fill="#25222b" lift={2} /><Cut d={rect(-14, -244, 28, 24, 3)} fill="#fbf6e9" lift={0} />{[-1, 1].map((k) => <Cut key={k} d={rect(k * 48 - 14, -230, 28, 170, 3)} fill="#e8bf3a" lift={3} />)}</g> };

export const Bouquet: React.FC = () => <g><Cut d="M-16,0 L16,0 L8,56 H-8z" fill="#4f9a5c" lift={3} />{[[-28, -14], [28, -14], [0, -34], [-16, -40], [20, -40], [0, -8]].map(([x, y], i) => <g key={i}><Cut d={oval(x, y, 21)} fill={["#ef6aa5", "#fbf6e9", "#f2c53d"][i % 3]} lift={3} /><circle cx={x} cy={y} r={7} fill={i % 3 === 1 ? "#f2c53d" : "#fff"} opacity={0.7} /></g>)}</g>;
export const Marker: React.FC = () => <g><Cut d={rect(-11, -84, 22, 96, 5)} fill="#17111a" lift={4} /><Cut d={rect(-11, -40, 22, 30)} fill="#fbf6e9" lift={0} /><Cut d="M-7,-84 L0,-106 L7,-84z" fill="#3a3340" lift={0} /></g>;
/** A very small wedding. */
export const Chapel: React.FC<{ children?: React.ReactNode }> = ({ children }) => <g>
  <Cut d={rect(-900, -1200, 3800, 2100)} fill="#9fc0d8" lift={0} />{[...Array(12)].map((_, i) => <Cut key={i} d={rect(-860 + i * 320, -1200, 26, 2030)} fill="#8bafc9" lift={0} />)}
  {[330, 960, 1590].map((x, k) => <g key={x}><Cut d={`M${x - 130},620 V240 Q${x - 130},60 ${x},20 Q${x + 130},60 ${x + 130},240 V620z`} fill="#fbf3de" lift={9} /><clipPath id={`win${k}`}><path d={`M${x - 108},600 V240 Q${x - 108},80 ${x},46 Q${x + 108},80 ${x + 108},240 V600z`} /></clipPath><g clipPath={`url(#win${k})`}>{[...Array(24)].map((_, i) => <path key={i} d={rect(x - 110 + (i % 4) * 55, 40 + Math.floor(i / 4) * 95, 55, 95)} fill={["#f2c53d", "#ef6aa5", "#4fa6d8", "#6cc04a", "#e8743a", "#8a4fbf"][(i * 5 + k) % 6]} stroke="#4a4552" strokeWidth={6} />)}</g></g>)}
  <Cut d={rect(-900, 820, 3800, 1300)} fill="#c99a6c" lift={4} /><Cut d="M700,820 H1220 L1700,2100 H220z" fill="#c9344a" lift={3} />
  {[60, 1860].map((x) => <g key={x}><Cut d={rect(x - 34, 640, 68, 190, 8)} fill="#fbf6e9" lift={6} /><g transform={`translate(${x} 620) scale(2)`}><Bouquet /></g></g>)}{children}</g>;
