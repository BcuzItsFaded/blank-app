import React from "react";
import { rnd } from "../../engine/motion";
import { Pose, Spec } from "../../rig/Character";
import { Cut, Letters, oval, rect } from "../../rig/Paper";
import { Pigeon } from "../../rig/Pigeon";
import { GUS } from "../demo/cast";
import { DEZ_FRESH, RASMID, VINCE_FRESH, WALTER_FRESH_OUT } from "../ep3/cast";

const shift = (p: Pose, node: React.ReactNode) => <g transform={`translate(${(p.turn ?? 0) * 10} 0)`}>{node}</g>;
/** It is exactly what it looks like. */
export const Splat: React.FC<{ s?: number }> = ({ s = 1 }) => <g transform={`scale(${s})`}><Cut d="M-62,-6 Q-66,-34 -30,-32 Q-10,-52 16,-36 Q56,-42 62,-10 Q62,8 48,8 L46,44 Q38,56 32,42 L30,10 L6,10 L4,66 Q-6,80 -14,64 L-14,12 L-36,10 L-38,30 Q-46,38 -50,26z" fill="#fbf8ee" lift={4} /><path d="M-26,-16 Q0,-28 24,-14" stroke="#8b9270" strokeWidth={9} strokeLinecap="round" fill="none" /></g>;
/** Official merchandise. */
const BeakHat: React.FC = () => <g><Cut d="M-108,-70 C-116,-180 -60,-214 0,-214 C60,-214 116,-180 108,-70 Q0,-104 -108,-70z" fill="#8a8fa8" lift={6} />{[-1, 1].map((k) => <g key={k}><circle cx={k * 40} cy={-160} r={20} fill="#f6d04d" /><circle cx={k * 40} cy={-160} r={9} fill="#17111a" /></g>)}<Cut d="M-26,-136 H26 L0,-88z" fill="#f0a63c" lift={5} /></g>;
const fan = (s: Spec, id: string): Spec => ({ ...s, id, hair: (p) => <g>{s.hair?.(p)}{shift(p, <BeakHat />)}</g> });
export const WALTER_FAN = fan(WALTER_FRESH_OUT, "walter-fan"), GUS_FAN = fan(GUS, "gus-fan"), VINCE_FAN = fan(VINCE_FRESH, "vince-fan");
export const WALTER_HIT: Spec = { ...WALTER_FRESH_OUT, id: "walter-hit", hair: (p) => <g>{WALTER_FRESH_OUT.hair?.(p)}{shift(p, <g transform="translate(-6 -150)"><Splat s={1.35} /></g>)}</g> };
export const RASMID_HIT: Spec = { ...RASMID, id: "rasmid-hit", hair: (p) => <g>{RASMID.hair?.(p)}{shift(p, <g transform="translate(-4 -150)"><Splat s={1.35} /></g>)}</g> };
/** Dez, but he has a headset now, so it's different. */
export const DEZ_AGENT: Spec = { ...DEZ_FRESH, id: "dez-agent", bodyFill: "#3a3f5c", sleeve: "#3a3f5c", cuff: "#fbf6e9",
  costume: () => <g><Cut d="M-34,-240 L0,-140 L34,-240z" fill="#fbf6e9" lift={0} /><Cut d="M-9,-222 H9 L14,-140 L0,-122 L-14,-140z" fill="#ef6aa5" lift={2} /></g>,
  face: (p) => <g>{DEZ_FRESH.face?.(p)}<Cut d="M-88,-34 H-8 Q-10,18 -46,20 Q-86,18 -88,-34z M8,-34 H88 Q86,18 46,20 Q10,18 8,-34z" fill="#17141b" lift={4} /><path d="M-10,-26 H10" stroke="#17141b" strokeWidth={10} /><path d="M-72,-22 l18,28 M24,-22 l18,28" stroke="#fff" strokeWidth={7} opacity={0.5} /><path d="M112,10 Q120,84 40,96" stroke="#2c2833" strokeWidth={8} fill="none" /><Cut d={oval(36, 96, 13, 9)} fill="#2c2833" lift={2} /></g> };
export const Croissant: React.FC = () => <g><Cut d="M-74,18 Q-60,-44 0,-48 Q60,-44 74,18 Q56,26 44,4 Q24,-14 0,-14 Q-24,-14 -44,4 Q-56,26 -74,18z" fill="#d9943f" lift={4} /><path d="M-46,-20 L-32,2 M-18,-42 L-14,-16 M18,-42 L14,-16 M46,-20 L32,2" stroke="#a9682a" strokeWidth={7} strokeLinecap="round" /></g>;
export const Fry: React.FC = () => <Cut d={rect(-9, -46, 18, 92, 3)} fill="#f2c53d" lift={3} />;
/** Where the town gets its opinions. */
export const News: React.FC<{ t: number; head: string; sub: string; children?: React.ReactNode; pic?: React.ReactNode; tall: boolean }> = ({ t, head, sub, children, pic, tall }) => { const x = tall ? 0 : 340, y = tall ? -390 : -110, w = tall ? 470 : 350;
  return <g><Cut d={rect(-2000, -1500, 4000, 3000)} fill="#1d3b72" lift={0} />{[...Array(16)].map((_, i) => <path key={i} d={rect(-1900 + i * 240 + ((t * 18) % 240), -1500, 80, 3000)} fill="#234785" transform="skewX(-14)" />)}
    <Cut d={rect(x - w, y - 210, w * 2, 420, 18)} fill="#f4ead2" lift={10} /><clipPath id="newspic"><path d={rect(x - w + 20, y - 190, w * 2 - 40, 380, 8)} /></clipPath><g clipPath="url(#newspic)"><g transform={`translate(${x} ${y})`}>{pic}</g></g>
    {children}
    <g transform={`translate(0 ${tall ? 600 : 400})`}><Cut d={rect(-1100, -100, 2200, 120)} fill="#c4182c" lift={8} /><Letters x={0} y={-16} size={tall ? 74 : 84} fill="#fff" lift={3}>{head}</Letters><Cut d={rect(-1100, 20, 2200, 500)} fill="#fbf3de" lift={0} /><Letters x={0} y={tall ? 104 : 90} size={tall ? 68 : 58} fill="#1d2a4a" lift={0}>{sub}</Letters></g></g>; };
export const Podium: React.FC = () => <g><Cut d="M-130,-190 H130 L104,0 H-104z" fill="#8c5a3c" lift={7} /><Cut d={rect(-150, -214, 300, 34, 6)} fill="#a56d49" lift={5} /><Cut d={oval(0, -98, 60)} fill="#f2c53d" lift={4} /><g transform="translate(-14 -52) scale(.72)"><Pigeon x={0} y={0} t={0} /></g></g>;
export const Banner: React.FC = () => <g><Cut d={rect(-430, -80, 860, 160, 10)} fill="#fbf3de" lift={8} /><Cut d={rect(-414, -64, 828, 128, 6)} fill="#2467c9" lift={0} /><Letters x={0} y={28} size={84} fill="#ffd84a" lift={4}>COO FOR MAYOR</Letters></g>;
export const Feathers: React.FC<{ t: number; x: number; y: number }> = ({ t, x, y }) => <g>{[...Array(9)].map((_, i) => { const p = Math.min(1, t * 0.8); return <Cut key={i} d="M0,-22 Q14,0 0,22 Q-14,0 0,-22z" fill={i % 2 ? "#a4a9c2" : "#6d7290"} lift={2} transform={`translate(${x + (rnd(i) - 0.5) * 420 * p} ${y + (rnd(i + 9) - 0.7) * 260 * p + p * p * 200}) rotate(${t * 200 + i * 50})`} />; })}</g>;
