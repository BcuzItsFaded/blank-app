import React from "react";
import { Pose, Spec } from "../../rig/Character";
import { Cut, Letters, oval, rect } from "../../rig/Paper";
import { GUS } from "../demo/cast";
import { RASMID } from "../ep3/cast";

const G = "#2f7d4f", G2 = "#25663f";
const shift = (p: Pose, node: React.ReactNode) => <g transform={`translate(${(p.turn ?? 0) * 10} 0)`}>{node}</g>;
/** A green barber towel over the head, and a cape to match. Very dramatic. */
export const RASMID_HOOD: Spec = { ...RASMID,
  hair: (p) => <g>{RASMID.hair!({ ...p, flags: { ...p.flags, bare: true } })}{shift(p, <g><Cut d="M-158,150 Q-182,-70 -112,-148 Q0,-228 112,-148 Q182,-70 158,150 L112,134 Q132,-12 86,-74 Q0,-128 -86,-74 Q-132,-12 -112,134z" fill={G} lift={9} /><path d="M-108,128 Q-126,-14 -82,-70 Q0,-120 82,-70 Q126,-14 108,128" fill="none" stroke={G2} strokeWidth={9} /></g>)}</g>,
  costume: (p) => <g>{RASMID.costume!(p)}{[-1, 1].map((k) => <Cut key={k} d={`M${k * 58},-240 L${k * 108},-226 Q${k * 172},-110 ${k * 152},-18 Q${k * 118},-4 ${k * 96},-34 Q${k * 110},-130 ${k * 52},-206z`} fill={G} lift={6} />)}{[-1, 1].map((k) => <Cut key={k} d={oval(k * 62, -214, 15)} fill="#e8bf3a" lift={3} />)}<path d="M-62,-214 Q0,-192 62,-214" fill="none" stroke="#e8bf3a" strokeWidth={6} /></g> };

const Rabbit: React.FC<{ x: number; y: number }> = ({ x, y }) => <g transform={`translate(${x} ${y}) scale(1.35)`}>{[-1, 1].map((k) => <Cut key={k} d={oval(k * 5, -17, 4.5, 13)} fill="#fbf6e9" lift={1} transform={`rotate(${k * 10})`} />)}<Cut d={oval(0, 7, 15, 10)} fill="#fbf6e9" lift={2} /><Cut d={oval(0, -4, 9, 8)} fill="#fbf6e9" lift={1} /><circle cx={-3} cy={-5} r={1.8} fill="#2c2833" /><circle cx={3} cy={-5} r={1.8} fill="#2c2833" /></g>;
/** A bald man with rabbits painted on his head. From far away... */
export const GUS_HARES: Spec = { ...GUS, id: "gus-hares", face: (p) => <g>{GUS.face?.(p)}<Rabbit x={-66} y={-86} /><Rabbit x={2} y={-100} /><Rabbit x={68} y={-84} /></g> };

export const Score: React.FC = () => <g><Cut d={rect(-52, -134, 104, 168, 14)} fill="#2c2833" lift={5} /><Cut d={rect(-43, -122, 86, 140, 6)} fill="#fbf6e9" lift={0} /><Letters x={0} y={-82} size={22} fill="#2c2833" lift={0}>SCORE</Letters><Letters x={0} y={-24} size={60} fill="#c94438" lift={2}>38</Letters><Letters x={0} y={8} size={16} fill="#2c2833" lift={0}>OUT OF 100</Letters></g>;
export const Notepad: React.FC = () => <g><Cut d={rect(-52, -86, 104, 120, 6)} fill="#fbf3de" lift={5} /><Cut d={rect(-58, -98, 116, 20, 8)} fill="#c9ced6" lift={3} /><Letters x={0} y={-30} size={44} fill="#c94438" lift={1}>★★</Letters><path d="M-36,0 h72 M-36,18 h56" stroke="#8a8fa8" strokeWidth={5} /></g>;
export const Popcorn: React.FC<{ t: number }> = ({ t }) => <g>{[[-36, -108], [-12, -122], [14, -114], [38, -104], [-22, -96], [6, -98], [28, -92]].map(([x, y], i) => <Cut key={i} d={oval(x, y - (Math.floor(t * 6 + i) % 3 ? 0 : 6), 18, 16)} fill="#fbe9a8" lift={2} />)}<Cut d="M-56,-92 H56 L40,24 H-40z" fill="#fbf6e9" lift={5} />{[-34, 0, 34].map((x) => <path key={x} d={`M${x - 9},-92 h18 L${x * 0.72 + 6},24 h-12z`} fill="#d8402f" />)}</g>;
