import React from "react";
import { rnd } from "../../engine/motion";
import { Pose, Spec } from "../../rig/Character";
import { Cut, Letters, oval, rect } from "../../rig/Paper";
import { RASMID, VINCE_FRESH } from "../crew";
import { COP as OFFICER } from "../ep22/art";

const shift = (p: Pose, n: React.ReactNode) => <g transform={`translate(${(p.turn ?? 0) * 6} 0)`}>{n}</g>;
export const Brownie: React.FC<{ x?: number; y?: number; s?: number; r?: number }> = ({ x = 0, y = 0, s = 1, r = 0 }) => <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}><Cut d={rect(-22, -15, 44, 30, 5)} fill="#6b3d22" lift={3} /><Cut d={rect(-22, -15, 44, 10, 4)} fill="#8a5432" lift={0} /><circle cx={-8} cy={4} r={3} fill="#3d2010" /><circle cx={9} cy={7} r={3} fill="#3d2010" /></g>;
/** One in the hand. */
export const Bite: React.FC = () => <Brownie y={-30} s={1.7} r={-8} />;
/** n brownies left. */
export const Dish: React.FC<{ n: number }> = ({ n }) => <g><Cut d={oval(0, 0, 88, 19)} fill="#fbf6e9" lift={5} /><path d={oval(0, -2, 62, 11)} fill="#d9d2c0" />{[[-34, -12], [6, -12], [42, -12], [-14, -36], [26, -36]].slice(0, n).map(([x, y], i) => <Brownie key={i} x={x} y={y} r={(i % 3 - 1) * 5} />)}{n === 0 && [-40, -18, 6, 24, 44].map((x, i) => <circle key={x} cx={x} cy={-3 + (i % 2) * 4} r={4 - (i % 3)} fill="#6b3d22" />)}</g>;
export const Plunger: React.FC = () => <g><Cut d={rect(-9, -40, 18, 190, 6)} fill="#c98a55" lift={4} /><Cut d="M-52,-34 Q-50,-100 0,-104 Q50,-100 52,-34 Q0,-20 -52,-34z" fill="#b8352b" lift={6} /><path d="M-46,-46 Q0,-32 46,-46" stroke="#7a1f1a" strokeWidth={6} fill="none" /></g>;
/** Evidence. */
const crumbs = (p: Pose) => shift(p, <g fill="#4a2814"><path d="M-46,58 Q-28,46 -12,56 Q-20,66 -40,68z M18,58 Q40,46 52,60 Q44,70 26,66z M-30,112 Q0,124 30,110 Q26,126 0,128 Q-26,126 -30,112z" fill="#7a4526" />{[[-58, 92], [60, 88], [-20, 134], [16, 136], [-70, 60], [72, 58]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={5} />)}</g>);
export const RAS_CHOC: Spec = { ...RASMID, id: "ras-ch", face: (p) => <g>{RASMID.face?.(p)}{crumbs(p)}</g> };
/** Half a haircut, one badge, no idea. */
export const COP: Spec = { ...OFFICER, id: "cop2", hair: (p) => !p.flags?.cut ? OFFICER.hair?.(p) : <g transform={`translate(${(p.turn ?? 0) * 8} 0)`}>
  <clipPath id="cop2-l"><path d="M-88,-70 Q-84,-124 0,-124 V-66 H-92z" /></clipPath><g clipPath="url(#cop2-l)"><path d="M-100,-130 H10 V-60 H-100z" fill="#6b4226" opacity={0.28} /><path d="M-86,-70 L-60,-130 M-58,-66 L-34,-130 M-28,-66 L-8,-130" stroke="#f1cdb0" strokeWidth={13} /></g><path d="M-70,-112 q-10,-16 -20,-14 M-42,-122 q-2,-16 -14,-20" stroke="#6b4226" strokeWidth={6} fill="none" strokeLinecap="round" />
  <Cut d="M-8,-128 Q-2,-170 34,-162 Q60,-184 78,-150 Q116,-146 104,-104 Q116,-74 94,-44 L84,-82 Q40,-98 -4,-84 Q-16,-104 -8,-128z" fill="#6b4226" lift={6} /><path d="M14,-142 Q50,-154 84,-126 M10,-116 Q50,-124 90,-98" stroke="#8f5f3c" strokeWidth={5} fill="none" strokeLinecap="round" /></g> };
/** The mustache has something to say. */
export const VINCE_STACHE: Spec = { ...VINCE_FRESH, id: "vince-m", face: (p) => <g>{VINCE_FRESH.face?.(p)}{shift(p, <g transform="translate(0 56)">{[-24, 24].map((x) => <g key={x}><Cut d={oval(x, 0, 13, 14)} fill="#fff" lift={2} grain={false} /><circle cx={x + 3} cy={2} r={5} fill="#17111a" /><path d={`M${x - 13},${x < 0 ? -20 : -12} L${x + 13},${x < 0 ? -12 : -20}`} stroke="#17111a" strokeWidth={6} strokeLinecap="round" /></g>)}</g>)}</g> };
export const VINCE_BOXERS: Spec = { ...VINCE_FRESH, id: "vince-b2", pants: VINCE_FRESH.skin, costume: (p) => <g>{[-1, 1].map((k) => <Cut key={k} d={rect(k * 34 - 34, -92, 68, 56, 4)} fill="#ffffff" lift={3} />)}{[[-48, -50], [-22, -56], [24, -50], [50, -56]].map(([x, y]) => <path key={x} d="M0,8 Q-13,-3 -7,-9 Q-2,-12 0,-5 Q2,-12 7,-9 Q13,-3 0,8z" fill="#e8433a" transform={`translate(${x} ${y})`} />)}{VINCE_FRESH.costume?.(p)}</g> };
export const Heart: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => <g transform={`translate(${x} ${y}) scale(${s})`}><Cut d="M0,34 Q-56,-8 -32,-36 Q-10,-54 0,-24 Q10,-54 32,-36 Q56,-8 0,34z" fill="#ef5d84" lift={4} /></g>;
export const Cuffs: React.FC = () => <g transform="scale(1.5)" fill="none" strokeLinecap="round"><circle cx={0} cy={-6} r={25} stroke="#17111a" strokeWidth={14} /><circle cx={0} cy={-6} r={25} stroke="#c9ced6" strokeWidth={9} /><path d="M10,20 Q40,50 62,34" stroke="#17111a" strokeWidth={10} strokeDasharray="1 13" /><path d="M10,20 Q40,50 62,34" stroke="#c9ced6" strokeWidth={8} strokeDasharray="1 13" /></g>;
/** What the wall looks like from in there. */
export const Trip: React.FC<{ t: number; k: number; children: React.ReactNode }> = ({ t, k, children }) => k <= 0 ? <>{children}</> : <g>
  <filter id="trip" filterUnits="userSpaceOnUse" x={-300} y={-500} width={3000} height={2100} colorInterpolationFilters="sRGB"><feTurbulence type="fractalNoise" baseFrequency={`${(0.0032 + Math.sin(t * 0.9) * 0.0007).toFixed(5)} ${(0.0046 + Math.cos(t * 0.7) * 0.0009).toFixed(5)}`} numOctaves={1} seed={3} /><feDisplacementMap in="SourceGraphic" scale={190 * k} xChannelSelector="R" yChannelSelector="G" /><feColorMatrix type="hueRotate" values={((t * 70 * k) % 360).toFixed(1)} /><feColorMatrix type="saturate" values={(1 + k * 0.5).toFixed(2)} /></filter>
  <g filter="url(#trip)">{children}</g>
  {[...Array(6)].map((_, i) => { const p = (t * 0.35 + i / 6) % 1; return <path key={i} d={oval(1080, 500, 1500 * p, 900 * p)} fill="none" stroke={["#ff5d8f", "#ffd84a", "#5fe0a0", "#6fb4ff", "#c58bff", "#ff9a4a"][i]} strokeWidth={26} opacity={0.34 * k * (1 - p)} />; })}
  {[...Array(7)].map((_, i) => { const x = 200 + rnd(i + 2) * 1900, y = 190 + rnd(i + 30) * 260 + Math.sin(t * 2 + i * 2) * 34, f = Math.sin(t * 16 + i) * 26; return <g key={i} transform={`translate(${x + Math.sin(t + i) * 50} ${y}) scale(${1.3 * k})`}>{[-1, 1].map((q) => <Cut key={q} d="M0,0 Q34,-46 62,-22 Q50,6 0,8z" fill="#fff" lift={2} transform={`scale(${q} 1) rotate(${f})`} />)}<Brownie r={Math.sin(t * 3 + i) * 12} s={1.1} /></g>; })}</g>;
export const Timer: React.FC<{ s: string }> = ({ s }) => <g><Cut d={rect(-420, -210, 840, 420, 46)} fill="#17151b" lift={18} /><Cut d={rect(-370, -160, 740, 320, 22)} fill="#2a0f12" lift={0} /><Letters x={0} y={86} size={250} fill="#ff4a3d" lift={0}>{s}</Letters></g>;
