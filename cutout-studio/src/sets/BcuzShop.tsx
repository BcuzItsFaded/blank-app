import React from "react";
import { Cut, Letters, oval, rect } from "../rig/Paper";
import { Pole } from "./Barbershop";

const GOLD = "#e8bf3a", INK = "#2b2830";
/** Cut-paper bunting, which suits a cut-paper world. */
const Bunting: React.FC<{ y: number }> = ({ y }) => <g><path d={`M-900,${y} ${[...Array(9)].map((_, i) => `Q${-690 + i * 420},${y + 70} ${-480 + i * 420},${y}`).join(" ")}`} stroke="#fbf3de" strokeWidth={5} fill="none" />
  {[...Array(27)].map((_, i) => { const u = (i % 3) / 3 + 1 / 6, x = -900 + i * 140 + 70, dy = 4 * u * (1 - u) * 35; return <g key={i} transform={`translate(${x} ${y + dy})`}><Cut d="M-52,0 H52 V74 l-13,14 l-13,-14 l-13,14 l-13,-14 l-13,14 l-13,-14 l-13,14 l-13,-14z" fill={["#ef6aa5", "#f2c53d", "#e8743a", "#7a4a86", "#4fa6d8"][i % 5]} lift={4} />
    <path d={`${oval(0, 34, 11)}${oval(-28, 24, 6)}${oval(28, 24, 6)}${oval(-28, 50, 6)}${oval(28, 50, 6)}M-6,62 L0,54 L6,62 L0,70z`} fill="#8fc3a4" /></g>; })}</g>;
export const BcuzShop: React.FC<{ t: number; doorOpen?: number; atWindow?: React.ReactNode; children?: React.ReactNode }> = ({ t, doorOpen = 0, atWindow, children }) => (
  <g>
    <Cut d={rect(-900, -900, 3800, 1720)} fill="#a5d3b4" lift={0} />{[...Array(24)].map((_, i) => <Cut key={i} d={rect(-880 + i * 160, -900, 8, 1540)} fill="#93c4a4" lift={0} />)}
    <Cut d={rect(-900, 640, 3800, 180)} fill="#2f6b58" lift={0} />{[...Array(20)].map((_, i) => <Cut key={i} d={rect(-885 + i * 190, 668, 164, 124, 6)} fill="#3a7b66" lift={3} />)}<Cut d={rect(-900, 630, 3800, 16)} fill={GOLD} lift={5} />
    <Cut d={rect(-900, 820, 3800, 1300)} fill="#f4efe2" lift={0} />
    {[...Array(9)].map((_, r) => { const h = 34 + r * 20, y = 820 + r * 34 + r * (r - 1) * 10; return <path key={r} d={[...Array(24)].map((__, i) => { const w = 120 + r * 26, x = 1000 + (i - 12) * 2 * w + (r % 2) * w; return `M${x},${y}h${w}v${h}h${-w}z`; }).join("")} fill={INK} opacity={0.9} />; })}
    <Cut d={rect(-900, 806, 3800, 18)} fill={GOLD} lift={5} /><path d={rect(-900, 820, 3800, 1300)} fill="url(#grain)" />
    <Bunting y={-30} />
    {/* door */}
    <Cut d={rect(-60, 210, 250, 606)} fill={GOLD} lift={6} /><rect x={-38} y={234} width={206} height={576} fill="#bfe6f2" />{doorOpen > 0 && <path d="M-38,640h206v170h-206z" fill="#9a96a0" />}
    <g transform={`translate(-38 0) scale(${1 - doorOpen * 0.78} 1)`}><Cut d={rect(0, 234, 206, 576)} fill={INK} lift={4} /><Cut d={rect(28, 266, 150, 330, 6)} fill="#bfe6f2" lift={0} /><Cut d={oval(184, 640, 12)} fill={GOLD} lift={3} /></g>
    {/* window */}
    <Cut d={rect(226, 206, 488, 388)} fill={GOLD} lift={8} /><clipPath id="bpane"><path d={rect(250, 230, 440, 340)} /></clipPath>
    <g clipPath="url(#bpane)"><rect x={250} y={230} width={440} height={340} fill="#a9dcec" /><path d="M250,470 V380 h100 v-60 h110 v90 h90 v-70 h140 v130z" fill="#d99a72" /><rect x={250} y={470} width={440} height={100} fill="#76727e" />{atWindow}<path d="M300,570 L400,230 h50 L350,570z" fill="#fff" opacity={0.16} /></g>
    {/* sign, big mirror, spotless station */}
    <g transform="translate(850 300) rotate(-2)"><Cut d={rect(-104, -78, 208, 156, 10)} fill={INK} lift={7} /><Letters x={0} y={-22} size={38} fill={GOLD}>ASK</Letters><Letters x={0} y={18} size={38} fill="#fbf3de">FOR WHAT</Letters><Letters x={0} y={58} size={38} fill="#fbf3de">YOU WANT</Letters></g>
    <Cut d={rect(1310, 196, 560, 380, 40)} fill={GOLD} lift={9} /><Cut d={rect(1334, 220, 512, 332, 24)} fill="#cfeaf0" lift={0} /><path d="M1420,552 L1540,220 h70 L1490,552z M1560,552 L1680,220 h24 L1584,552z" fill="#fff" opacity={0.5} />
    {[...Array(6)].map((_, i) => <Cut key={i} d={oval(1360 + i * 92, 208, 13)} fill="#fff3b8" lift={2} />)}
    <Letters x={1590} y={176} size={80} fill="#d8402f" lift={6} rot={-2}>ON POINT</Letters>
    <Cut d={rect(1290, 640, 900, 24)} fill="#fbf6e9" lift={7} /><Cut d={rect(1310, 664, 900, 152)} fill={INK} lift={4} />{[1330, 1500, 1670, 1840].map((x) => <g key={x}><Cut d={rect(x, 682, 150, 114, 5)} fill="#3b3742" lift={3} /><Cut d={rect(x + 50, 732, 50, 10, 4)} fill={GOLD} lift={2} /></g>)}
    {[1500, 1556, 1612, 1668].map((x, i) => <g key={x}><Cut d={rect(x - 17, 560, 34, 80, 7)} fill={["#2467c9", "#fbf6e9", "#d8402f", "#2467c9"][i]} lift={4} /><Cut d={rect(x - 8, 544, 16, 18, 3)} fill={GOLD} lift={2} /></g>)}
    <g transform="translate(1770 610)">{[0, 1, 2].map((i) => <Cut key={i} d={rect(-50, i * 11 - 2, 100, 12, 5)} fill={i % 2 ? "#e6e0d0" : "#fdfaf0"} lift={2} />)}</g>
    {children}
  </g>
);
export const GoldChair: React.FC<{ x: number }> = ({ x }) => (
  <g transform={`translate(${x} 930)`}><ellipse cx={0} cy={8} rx={150} ry={18} fill="#1a1020" opacity={0.22} />
    <Cut d="M-112,8 Q-100,-22 -30,-24 H30 Q100,-22 112,8z" fill={GOLD} lift={4} /><Cut d={rect(-24, -110, 48, 92)} fill="#c9a53a" lift={4} />
    <Cut d={rect(-64, -466, 128, 70, 26)} fill="#1d3f78" lift={6} /><Cut d={rect(-112, -430, 224, 300, 34)} fill="#2557a5" lift={8} />{[-70, 0, 70].map((k) => <Cut key={k} d={oval(k, -330, 7)} fill={GOLD} lift={2} />)}
    <Cut d={rect(-150, -262, 48, 130, 20)} fill={GOLD} lift={5} /><Cut d={rect(102, -262, 48, 130, 20)} fill={GOLD} lift={5} /><Cut d={rect(-134, -156, 268, 58, 22)} fill="#1d3f78" lift={6} /><Cut d={rect(-84, -44, 168, 20, 9)} fill={GOLD} lift={5} /></g>
);
/** The new sign over Vince's old shop. drop 0 = still up in the sky, 1 = landed. */
export const BcuzFront: React.FC<{ t: number; drop: number }> = ({ t, drop }) => <g transform={`translate(0 ${-(1 - drop) * 900})`}>
  <Cut d={rect(1720, 100, 820, 232, 16)} fill={GOLD} lift={14} /><Cut d={rect(1738, 118, 784, 196, 10)} fill={INK} lift={0} /><Letters x={2130} y={212} size={92} fill="#fbf3de" lift={6}>BCUZ</Letters><Letters x={2130} y={298} size={92} fill={GOLD} lift={6}>ON POINT</Letters>
  {drop >= 1 && <g transform="translate(1690 470)"><Pole t={t} /></g>}</g>;
/** His ride. hop 0..1 lifts the front. Origin: middle of the car at road level. */
export const Lowrider: React.FC<{ x: number; y: number; s?: number; hop?: number; t: number; roll?: boolean }> = ({ x, y, s = 1.9, hop = 0, t, roll }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><ellipse cx={0} cy={8} rx={210} ry={12} fill="#1a1020" opacity={0.25} />
    <g transform={`translate(-120 0) rotate(${-hop * 13}) translate(120 0)`}>
      <Cut d="M-206,-12 V-44 Q-204,-60 -180,-62 L-92,-66 L-52,-108 Q-48,-112 -40,-112 H44 Q52,-112 58,-106 L92,-66 L186,-60 Q206,-56 208,-40 V-12z" fill="#7a2fa8" lift={7} />
      <Cut d="M-74,-66 L-42,-100 H-4 V-66z M8,-66 V-100 H42 L70,-66z" fill="#dff2f5" lift={0} />
      <path d="M-200,-42 H200" stroke={GOLD} strokeWidth={5} /><path d="M-150,-54 q24,12 48,0 t48,0 t48,0 t48,0 t48,0 t48,0" stroke="#ef6aa5" strokeWidth={3} fill="none" /><Cut d={oval(198, -46, 9)} fill="#fff3b8" lift={0} /><Cut d={rect(-210, -22, 422, 10, 4)} fill="#c9ced6" lift={2} />
      {[-120, 122].map((w) => <g key={w} transform={`translate(${w} ${w > 0 ? -10 + hop * 14 : -10})`}><Cut d={oval(0, 0, 28)} fill="#2e2a30" lift={2} /><Cut d={oval(0, 0, 21)} fill="#fbf6e9" lift={0} /><g transform={`rotate(${roll ? Math.floor(t * 12) * 40 : 0})`}><Cut d={oval(0, 0, 14)} fill={GOLD} lift={0} /><path d="M-13,0h26M0,-13v26M-9,-9l18,18M9,-9l-18,18" stroke="#9c7a2c" strokeWidth={2} /></g></g>)}
    </g></g>
);
