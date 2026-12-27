import React from "react";
import { rnd } from "../engine/motion";
import { Cut, Letters, oval, rect } from "../rig/Paper";
import { SHOW_NAME } from "../show";

const STAR = "M0,-50 L14.7,-20.2 L47.6,-15.5 L23.8,7.7 L29.4,40.5 L0,25 L-29.4,40.5 L-23.8,7.7 L-47.6,-15.5 L-14.7,-20.2z";
export const Star: React.FC<{ x: number; y: number; s?: number; fill?: string; rot?: number }> = ({ x, y, s = 1, fill = "#f2c53d", rot = 0 }) => <Cut d={STAR} fill={fill} lift={5} transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} />;

/** The supply closet, when it is being a police station. */
export const BackRoom: React.FC<{ t: number; children?: React.ReactNode; front?: React.ReactNode; lamp?: boolean }> = ({ t, children, front, lamp = true }) => {
  const sw = Math.sin(t * 1.8) * 5;
  return <g>
    <Cut d={rect(-900, -900, 3800, 1750)} fill="#48566b" lift={0} />
    {[...Array(130)].map((_, i) => { const r = Math.floor(i / 13), c = i % 13; return rnd(i + 4) > 0.42 && <Cut key={i} d={rect(-420 + c * 215 + (r % 2) * 107, -120 + r * 92, 196, 76, 5)} fill={rnd(i) > 0.5 ? "#526178" : "#414e62"} lift={2} />; })}
    <Cut d={rect(-900, 806, 3800, 24)} fill="#2f3848" lift={4} /><Cut d={rect(-900, 828, 3800, 1300)} fill="#3a3541" lift={0} />
    {children}
    {lamp && <g transform={`translate(960 -500) rotate(${sw})`}>
      <path d="M-70,720 L-1125,2400 H1125 L70,720z" fill="#ffe89a" opacity={0.12} /><path d="M-60,720 L-640,2400 H640 L60,720z" fill="#ffe89a" opacity={0.1} />
      <path d="M0,0 V640" stroke="#17111a" strokeWidth={8} /><Cut d="M-28,626 H28 L96,722 H-96z" fill="#2f7d4f" lift={7} /><Cut d={oval(0, 726, 40, 18)} fill="#fff3c0" lift={0} />
    </g>}
    {front}
  </g>;
};
export const Table: React.FC<{ x: number }> = ({ x }) => <g><Cut d={rect(x - 190, 780, 24, 156)} fill="#5e3c27" lift={3} /><Cut d={rect(x + 166, 780, 24, 156)} fill="#5e3c27" lift={3} /><Cut d={rect(x - 230, 756, 460, 34, 8)} fill="#8c5a3c" lift={8} /></g>;

/** The back of somebody's head. Nobody in particular. */
export const BackOfHead: React.FC = () => <g><Cut d="M-60,150 L-46,60 H46 L60,150z" fill="#a56a43" lift={3} /><Cut d={oval(0, 20, 92, 88)} fill="#a56a43" lift={4} />{[-1, 1].map((k) => <Cut key={k} d={oval(k * 94, 26, 16, 22)} fill="#965d39" lift={2} />)}
  <Cut d="M-92,40 L-104,-120 L104,-128 L92,40 Q0,66 -92,40z" fill="#43313a" lift={5} /><path d="M-60,-40 L-20,-64 L-36,-20z M30,0 L62,-34 L70,10z" fill="#a56a43" />
  <g transform="translate(50 -118) rotate(16) scale(1.1)"><Cut d="M-34,-20 h68 v18 h-5 v30 h-7 v-30 h-7 v30 h-7 v-30 h-7 v30 h-7 v-30 h-7 v30 h-7 v-30 h-7 v30 h-7z" fill="#ef6aa5" lift={4} /></g></g>;

/** Vince's phone, close enough to read. Origin at its middle. */
export const PhoneReview: React.FC<{ stars: number; lines: string[]; by: string; photo?: number; pop?: number }> = ({ stars, lines, by, photo = 0, pop = 1 }) => <g>
  <Cut d={rect(-350, -620, 700, 1240, 60)} fill="#25212b" lift={18} /><Cut d={rect(-318, -560, 636, 1120, 20)} fill="#fbf6e9" lift={0} />
  <Cut d={rect(-318, -400, 636, 110)} fill="#c94438" lift={5} /><Letters x={0} y={-324} size={62} fill="#fbf3de" lift={3}>{SHOW_NAME}</Letters>
  {[0, 1, 2, 3, 4].map((i) => { const on = i < stars; return <Star key={i} x={-216 + i * 108} y={-212} s={on ? 0.98 * pop : 0.9} fill={on ? "#f2c53d" : "#d3ccba"} />; })}
  {photo < 1 && lines.map((l, i) => <Letters key={l} x={0} y={-76 + i * 72} size={54} fill="#2c2833" lift={0}>{l}</Letters>)}
  {photo > 0 && <g transform={`translate(0 80) scale(${photo})`}><Cut d={rect(-190, -205, 380, 400, 8)} fill="#fff" lift={7} /><clipPath id="snap"><path d={rect(-168, -184, 336, 320)} /></clipPath><rect x={-168} y={-184} width={336} height={320} fill="#9ed0c4" /><g clipPath="url(#snap)"><BackOfHead /></g></g>}
  <Letters x={0} y={photo > 0 ? 330 : 270} size={36} fill="#8d8679" lift={0}>{by}</Letters>
</g>;
export const Card: React.FC<{ x: number; y: number; s: number; rot: number; text: string }> = ({ x, y, s, rot, text }) => <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}><Cut d={rect(-330, -80, 660, 160, 22)} fill="#fbf6e9" lift={12} />{[0, 1, 2, 3, 4].map((i) => <Star key={i} x={-270 + i * 58} y={-32} s={0.5} fill={i ? "#d3ccba" : "#f2c53d"} />)}<Letters x={0} y={48} size={44} fill="#2c2833" lift={0}>{text}</Letters></g>;
export const Corkboard: React.FC<{ faces: React.ReactNode[] }> = ({ faces }) => { const at = [[-400, -70], [-240, 60], [-80, -70], [100, 60], [260, -70], [420, 60]];
  return <g><Cut d={rect(-540, -205, 1080, 410, 8)} fill="#8c5a3c" lift={9} /><Cut d={rect(-518, -183, 1036, 366)} fill="#d3a068" lift={0} />
    {at.map(([x, y], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${(rnd(i + 2) - 0.5) * 12})`}><Cut d={rect(-66, -80, 132, 158)} fill="#fbf3de" lift={5} /><rect x={-56} y={-70} width={112} height={112} fill={["#9ed0c4", "#f0b9c6", "#c6b8e4"][i % 3]} /><clipPath id={`mug${i}`}><rect x={-56} y={-70} width={112} height={112} /></clipPath><g clipPath={`url(#mug${i})`}>{faces[i]}</g></g>)}
    <path d={`M${at.map(([x, y]) => `${x},${y - 78}`).join(" L")}`} fill="none" stroke="#d8402f" strokeWidth={5} />{at.map(([x, y], i) => <g key={i}><Cut d={oval(x, y - 78, 9)} fill="#d8402f" lift={2} /><path d={`M${x - 40},${y - 52} l80,80 M${x + 40},${y - 52} l-80,80`} stroke="#d8402f" strokeWidth={10} strokeLinecap="round" opacity={0.85} /></g>)}</g>; };
