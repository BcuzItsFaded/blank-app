import React from "react";
import { Pose, Spec } from "../../rig/Character";
import { Cut, Letters, oval, rect } from "../../rig/Paper";
import { GUS } from "../demo/cast";
import { RASMID } from "../ep3/cast";

const G = "#2f7d4f", G2 = "#25663f";
const shift = (p: Pose, node: React.ReactNode) => <g transform={`translate(${(p.turn ?? 0) * 10} 0)`}>{node}</g>;
const STEEL = "#aeb6c2", DARKSTEEL = "#727b8a", GAP = "#1d1a22";
/** A homemade iron mask: eye slots, rivets, and a clipper blade bolted to the forehead. The mouth plate still talks, and it can grin. */
const IronMask: React.FC<{ p: Pose }> = ({ p }) => {
  const open = ({ A: 1, O: 0.9, E: 0.7, B: 0.45 } as Record<string, number>)[p.mouth ?? "X"] ?? (p.mouth && p.mouth !== "X" ? 0.15 : 0), grin = p.mood === "proud" || p.mood === "happy";
  // the eye slots are wound the other way round from the plate, which cuts them out
  const slots = "M-80,-35 L-80,19 L-8,19 L-8,-20z M8,-20 L8,19 L80,19 L80,-35z";
  return <g>
    <Cut d={`M-103,-62 Q0,-108 103,-62 L106,26 Q98,88 56,109 Q0,124 -56,109 Q-98,88 -106,26z ${slots}`} fill={STEEL} lift={7} />
    <path d="M-86,-44 L-6,-26 M6,-26 L86,-44" stroke={DARKSTEEL} strokeWidth={10} strokeLinecap="round" />
    {[...Array(9)].map((_, i) => <Cut key={i} d={rect(-36 + i * 8.2, -94, 5.4, 16, 2)} fill="#d5dae2" lift={1} />)}<Cut d={rect(-42, -80, 84, 18, 4)} fill={DARKSTEEL} lift={3} />
    {[[-28, -71], [28, -71], [-90, -48], [90, -48], [-92, 30], [92, 30], [-58, 94], [58, 94]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={7} fill={DARKSTEEL} /><circle cx={x - 2} cy={y - 2} r={2.5} fill="#e8ebf0" /></g>)}
    <path d="M62,34 l26,22 M70,31 l22,19" stroke="#8b93a2" strokeWidth={3} />
    {grin ? <g><path d={`M-50,62 Q0,76 50,62 Q38,${94 + open * 14} 0,${97 + open * 16} Q-38,${94 + open * 14} -50,62z`} fill={GAP} /><path d="M-42,66 Q0,78 42,66 L37,77 Q0,89 -37,77z" fill="#fbf6e9" /></g>
      : <g><path d={rect(-40, 70 - open * 4, 80, 18 + open * 24, 8)} fill={GAP} />{[-24, -8, 8, 24].map((x) => <path key={x} d={`M${x},${70 - open * 4} v${18 + open * 24}`} stroke={STEEL} strokeWidth={5} />)}</g>}
  </g>;
};

/** A green barber towel over the head, a cape to match, and an iron mask. Very dramatic. */
export const RASMID_HOOD: Spec = { ...RASMID,
  nose: { d: "M-15,48 L-7,0 L7,0 L15,48z", fill: DARKSTEEL },
  face: (p) => <g>{RASMID.face?.(p)}<IronMask p={p} /></g>,
  hair: (p) => <g>{RASMID.hair!({ ...p, flags: { ...p.flags, bare: true } })}{shift(p, <g><Cut d="M-158,150 Q-182,-70 -112,-148 Q0,-228 112,-148 Q182,-70 158,150 L112,134 Q132,-12 86,-74 Q0,-128 -86,-74 Q-132,-12 -112,134z" fill={G} lift={9} /><path d="M-108,128 Q-126,-14 -82,-70 Q0,-120 82,-70 Q126,-14 108,128" fill="none" stroke={G2} strokeWidth={9} /></g>)}</g>,
  costume: (p) => <g>{RASMID.costume!(p)}{[-1, 1].map((k) => <Cut key={k} d={`M${k * 58},-240 L${k * 108},-226 Q${k * 172},-110 ${k * 152},-18 Q${k * 118},-4 ${k * 96},-34 Q${k * 110},-130 ${k * 52},-206z`} fill={G} lift={6} />)}{[-1, 1].map((k) => <Cut key={k} d={oval(k * 62, -214, 15)} fill="#e8bf3a" lift={3} />)}<path d="M-62,-214 Q0,-192 62,-214" fill="none" stroke="#e8bf3a" strokeWidth={6} /></g> };

const Rabbit: React.FC<{ x: number; y: number }> = ({ x, y }) => <g transform={`translate(${x} ${y}) scale(1.35)`}>{[-1, 1].map((k) => <Cut key={k} d={oval(k * 5, -17, 4.5, 13)} fill="#fbf6e9" lift={1} transform={`rotate(${k * 10})`} />)}<Cut d={oval(0, 7, 15, 10)} fill="#fbf6e9" lift={2} /><Cut d={oval(0, -4, 9, 8)} fill="#fbf6e9" lift={1} /><circle cx={-3} cy={-5} r={1.8} fill="#2c2833" /><circle cx={3} cy={-5} r={1.8} fill="#2c2833" /></g>;
/** A bald man with rabbits painted on his head. From far away... */
export const GUS_HARES: Spec = { ...GUS, id: "gus-hares", face: (p) => <g>{GUS.face?.(p)}<Rabbit x={-66} y={-86} /><Rabbit x={2} y={-100} /><Rabbit x={68} y={-84} /></g> };

export const Score: React.FC = () => <g><Cut d={rect(-52, -134, 104, 168, 14)} fill="#2c2833" lift={5} /><Cut d={rect(-43, -122, 86, 140, 6)} fill="#fbf6e9" lift={0} /><Letters x={0} y={-82} size={22} fill="#2c2833" lift={0}>SCORE</Letters><Letters x={0} y={-24} size={60} fill="#c94438" lift={2}>38</Letters><Letters x={0} y={8} size={16} fill="#2c2833" lift={0}>OUT OF 100</Letters></g>;
export const Notepad: React.FC = () => <g><Cut d={rect(-52, -86, 104, 120, 6)} fill="#fbf3de" lift={5} /><Cut d={rect(-58, -98, 116, 20, 8)} fill="#c9ced6" lift={3} /><Letters x={0} y={-30} size={44} fill="#c94438" lift={1}>★★</Letters><path d="M-36,0 h72 M-36,18 h56" stroke="#8a8fa8" strokeWidth={5} /></g>;
export const Popcorn: React.FC<{ t: number }> = ({ t }) => <g>{[[-36, -108], [-12, -122], [14, -114], [38, -104], [-22, -96], [6, -98], [28, -92]].map(([x, y], i) => <Cut key={i} d={oval(x, y - (Math.floor(t * 6 + i) % 3 ? 0 : 6), 18, 16)} fill="#fbe9a8" lift={2} />)}<Cut d="M-56,-92 H56 L40,24 H-40z" fill="#fbf6e9" lift={5} />{[-34, 0, 34].map((x) => <path key={x} d={`M${x - 9},-92 h18 L${x * 0.72 + 6},24 h-12z`} fill="#d8402f" />)}</g>;
