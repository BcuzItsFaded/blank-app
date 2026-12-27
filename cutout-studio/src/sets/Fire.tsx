import React from "react";
import { rnd } from "../engine/motion";
import { Cut, Letters, oval, rect } from "../rig/Paper";

const GOLD = "#e8bf3a", INK = "#2b2830";
/** A row of paper flames standing on 0,0, re-cut on every pose. */
export const Flames: React.FC<{ t: number; w: number; h: number; n?: number; seed?: number }> = ({ t, w, h, n = 7, seed = 0 }) => {
  const f = Math.floor(t * 8);
  return <g>{(["#d8402f", "#f08a2c", "#f9d44c"] as const).map((c, k) => <g key={c}>{[...Array(n)].map((_, i) => {
    const s = 1 - k * 0.29, x = -w / 2 + ((i + 0.5) * w) / n, hh = h * s * (0.6 + rnd(f * 3 + i * 7 + k + seed) * 0.5), r = (w / n) * 0.72 * s, sway = (rnd(f + i * 5 + seed) - 0.5) * r * 0.9;
    return <Cut key={i} d={`M${x - r},0 C${x - r * 1.3},${-hh * 0.45} ${x - r * 0.3 + sway},${-hh * 0.5} ${x + sway},${-hh} C${x + r * 0.5 + sway},${-hh * 0.6} ${x + r * 1.3},${-hh * 0.4} ${x + r},0z`} fill={c} lift={k ? 0 : 5} />; })}</g>)}</g>;
};
export const Smoke: React.FC<{ t: number; n?: number; s?: number }> = ({ t, n = 7, s = 1 }) => <g>{[...Array(n)].map((_, i) => { const p = (t * 0.22 + i / n) % 1; return <g key={i} opacity={(1 - p) * 0.75}><Cut d={oval(Math.sin(p * 5 + i) * 34 * s, -p * 520 * s, (24 + p * 62) * s, (20 + p * 50) * s)} fill={i % 2 ? "#5a5563" : "#77727f"} lift={0} /></g>; })}</g>;

/** The sign off Rasmid's shop, centred on 0,0. */
export const BcuzSign: React.FC<{ burnt?: boolean; lit?: boolean; t?: number }> = ({ burnt, lit, t = 0 }) => <g>
  <Cut d={burnt ? "M-410,-116 H290 L312,-84 L338,-96 L350,-52 L386,-44 L410,-8 V116 H-330 L-346,88 L-372,96 L-380,62 L-410,54z" : rect(-410, -116, 820, 232, 16)} fill={burnt ? "#a8842c" : GOLD} lift={12} />
  <Cut d={burnt ? "M-392,-98 H270 L296,-62 L322,-72 L336,-32 L372,-24 L392,8 V98 H-316 L-332,70 L-360,76 L-366,44 L-392,38z" : rect(-392, -98, 784, 196, 10)} fill={INK} lift={0} />
  <Letters x={0} y={-4} size={92} fill={lit ? "#fff6cf" : burnt ? "#cfc6b2" : "#fbf3de"} lift={6}>BCUZ</Letters><Letters x={0} y={82} size={92} fill={lit ? "#ffd84a" : burnt ? "#b3923a" : GOLD} lift={6}>ON POINT</Letters>
  {burnt && [[-330, -60, 34], [300, 60, 40], [180, -70, 26], [-250, 74, 24]].map(([x, y, r], i) => <Cut key={i} d={oval(x, y, r, r * 0.7)} fill="#17141b" lift={0} />)}
  {lit && [...Array(14)].map((_, i) => <Cut key={i} d={oval(-364 + i * 56, i % 2 ? 106 : 114, 12)} fill={(Math.floor(t * 6) + i) % 2 ? "#fff3b8" : "#ef6aa5"} lift={2} />)}
</g>;

/** What is left of the shop next door. Same footprint as VinceShop. */
export const BurntShop: React.FC<{ t: number; sign?: boolean }> = ({ t, sign = true }) => <g>
  <Cut d="M1660,860 V330 L1700,300 L1722,352 L1770,250 L1806,290 L1850,210 L1900,300 L1960,262 L2010,340 L2080,280 L2140,360 L2210,300 L2270,372 L2330,250 L2390,322 L2440,238 L2496,330 L2550,290 L2600,390 V860z" fill="#2f2a33" lift={10} />
  {[[1720, 420, 240, 280], [2300, 440, 240, 260]].map(([x, y, w, h]) => <g key={x}><Cut d={rect(x, y, w, h)} fill="#4a3f3a" lift={5} /><Cut d={`M${x + 18},${y + 18} H${x + w - 18} V${y + h - 18} H${x + 18}z`} fill="#121016" lift={0} /><Cut d={`M${x + 18},${y + h - 18} L${x + 60},${y + h - 110} L${x + 100},${y + h - 18}z M${x + w - 18},${y + 18} L${x + w - 80},${y + 40} L${x + w - 18},${y + 120}z`} fill="#7f9cc0" lift={0} /></g>)}
  <Cut d={rect(2010, 430, 240, 430)} fill="#4a3f3a" lift={5} /><Cut d={rect(2030, 450, 200, 410)} fill="#121016" lift={0} /><Cut d="M2034,860 L2090,520 L2130,528 L2086,860z" fill="#5c241f" lift={5} />
  {[[1830, 330], [2170, 330], [2430, 300]].map(([x, y], i) => <g key={x} transform={`translate(${x} ${y})`}><Smoke t={t + i * 1.7} /></g>)}
  {sign && <g transform="translate(2150 388) rotate(8) scale(.86)"><BcuzSign burnt /></g>}
  <Cut d="M1640,936 Q1700,880 1790,900 Q1850,850 1950,896 Q2060,868 2120,908 Q2260,860 2340,900 Q2450,872 2520,904 Q2600,890 2630,936z" fill="#201c24" lift={5} />
</g>;

export const Night: React.FC<{ o?: number; fill?: string }> = ({ o = 0.62, fill = "#141a3d" }) => <path d={rect(-900, -1300, 3900, 3500)} fill={fill} opacity={o} />;

const PLUGS = ["#d8402f", "#2467c9", "#ef6aa5", "#6cc04a", "#f2c53d", "#8a4fbf"];
/** One outlet. Every power strip in town. Stands on 0,0. left = which side Dez feeds it from. */
export const PowerTower: React.FC<{ t: number; hot?: number }> = ({ t, hot = 0 }) => { const f = Math.floor(t * 12), j = () => hot ? (rnd(f + 3) - 0.5) * 12 * hot : 0;
  return <g><path d="M0,-40 C-90,-10 -190,10 -250,-6 S-420,14 -470,0 M10,-90 C120,-20 60,20 180,4 M0,-150 C-120,-80 -100,0 -220,6 M0,-210 C130,-110 90,0 250,2" stroke="#1b161c" strokeWidth={9} fill="none" />
    {[...Array(8)].map((_, i) => <g key={i} transform={`translate(${(rnd(i + 2) - 0.5) * 34 + j()} ${-34 - i * 38}) rotate(${(rnd(i + 9) - 0.5) * 12})`}><Cut d={rect(-86, -17, 172, 34, 8)} fill={hot > 0.5 && (f + i) % 2 ? "#ffb27a" : i % 2 ? "#e6e0d0" : "#fdfaf0"} lift={4} />
      {[0, 1, 2, 3].map((k) => <g key={k}><Cut d={rect(-74 + k * 39, -12, 30, 24, 5)} fill={PLUGS[(i * 3 + k) % 6]} lift={3} /><path d={`M${-59 + k * 39},2 q${(k - 1.5) * 26},${40 + i * 6} ${(k - 1.5) * 44},${70 + i * 8}`} stroke={PLUGS[(i * 3 + k) % 6]} strokeWidth={5} fill="none" opacity={0.85} /></g>)}</g>)}
    {hot > 0.4 && [...Array(9)].map((_, i) => { const a = rnd(f * 5 + i) * 6.28, r = 70 + rnd(f + i * 3) * 130; return <Cut key={i} d="M-10,-34 L12,-8 L2,-4 L14,30 L-14,2 L-3,-3z" fill={i % 2 ? "#ffe45c" : "#fff"} lift={0} transform={`translate(${Math.cos(a) * r} ${-180 + Math.sin(a) * r}) rotate(${i * 50 + f * 30}) scale(${1 + rnd(i) * 0.9})`} />; })}
  </g>; };
export const Plug: React.FC = () => <g><path d="M0,14 C10,90 60,120 40,240" stroke="#ef6aa5" strokeWidth={9} fill="none" /><Cut d={rect(-20, -26, 40, 42, 8)} fill="#ef6aa5" lift={4} /><Cut d={`${rect(-13, -48, 7, 24)}${rect(6, -48, 7, 24)}`} fill="#c9ced6" lift={2} /></g>;

/** Station number three. fall 0..1 */
export const JunkChair: React.FC<{ x: number; fall: number }> = ({ x, fall }) => <g transform={`translate(${x} 930)`}><ellipse cx={0} cy={6} rx={130} ry={14} fill="#1a1020" opacity={0.2} />
  <g transform={`translate(${fall * -30} 0) rotate(${fall * -38} -80 0)`}><Cut d="M-78,0 L-60,-140 H-42 L-56,0z" fill="#8d8a98" lift={3} /></g><g transform={`rotate(${fall * 54} 80 0)`}><Cut d="M78,0 L60,-140 H42 L56,0z" fill="#8d8a98" lift={3} /></g>
  <g transform={`translate(${fall * 24} ${fall * 118}) rotate(${fall * 14})`}><Cut d={rect(-92, -336, 184, 176, 10)} fill="#6cc04a" lift={6} />{[-60, -20, 20, 60].map((k) => <path key={k} d={rect(k - 9, -330, 18, 164)} fill="#fbf3de" />)}<Cut d={rect(-104, -160, 208, 28, 8)} fill="#5aa83b" lift={5} /><path d="M-40,-250 l80,30 M-36,-218 l74,-34" stroke="#c9ced6" strokeWidth={17} /></g>
  <g transform={`translate(0 ${-398 + fall * 150}) rotate(${-3 + fall * 24})`}><Cut d={rect(-120, -34, 240, 62, 4)} fill="#cf9c63" lift={5} /><Letters x={0} y={14} size={44} fill="#5b3a22" lift={0}>STATION 3</Letters></g></g>;

/** Somebody's eyes, in the dark. x,y are the feet, as for a Character. */
export const Eyes: React.FC<{ x: number; y: number; look?: [number, number]; shut?: boolean; wide?: number; brow?: number; mouth?: string; la?: boolean }> = ({ x, y, look = [0, 0], shut, wide = 1, brow, mouth = "X", la }) => <g transform={`translate(${x} ${y - 346 - (mouth === "X" ? 0 : 7)})`}>{la && <Letters x={0} y={-92} size={58} fill="#fdfaf0" lift={0}>LA</Letters>}
  {mouth !== "X" && <path d={mouth === "A" ? "M-32,72 Q0,64 32,72 Q26,112 0,114 Q-26,112 -32,72z" : mouth === "E" ? "M-36,76 Q0,70 36,76 Q30,98 0,99 Q-30,98 -36,76z" : mouth === "O" ? oval(0, 88, 15, 18) : "M-20,82 Q0,76 20,82 Q16,94 0,95 Q-16,94 -20,82z"} fill="#fdfaf0" />}{[-1, 1].map((k) => shut ? <path key={k} d={`M${k * 42 - 28},0 q28,18 56,0`} stroke="#fdfaf0" strokeWidth={6} fill="none" /> : <g key={k}><path d={oval(k * 42, 0, 34 * wide, 37 * wide)} fill="#fdfaf0" /><circle cx={k * 42 + look[0] * 16} cy={look[1] * 15} r={wide > 1 ? 7 : 11} fill="#17111a" />{brow !== undefined && <path d={rect(k * 42 - 44, -80, 88, 80 * brow)} fill="#0d1024" />}</g>)}</g>;
