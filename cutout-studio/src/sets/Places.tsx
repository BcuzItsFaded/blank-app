import React from "react";
import { Cut, Letters, oval, rect } from "../rig/Paper";
import { Precip, Weather } from "./Weather";

const Floor: React.FC<{ fill: string; line: string }> = ({ fill, line }) => (
  <g><Cut d={rect(-900, 830, 3800, 1300)} fill={fill} lift={0} /><Cut d={rect(-900, 812, 3800, 26)} fill={line} lift={4} /></g>
);
export const BalloonHead: React.FC<{ foam?: boolean }> = ({ foam }) => (
  <g><path d="M0,86 q-10,40 4,90" stroke="#5a5563" strokeWidth={5} fill="none" /><Cut d="M-12,96 L0,78 L12,96z" fill="#c23a34" lift={2} /><Cut d={oval(0, 0, 74, 88)} fill="#e0564c" lift={6} />
    <path d="M-34,-44 Q-24,-64 -6,-66" stroke="#fff" strokeWidth={9} strokeLinecap="round" fill="none" opacity={0.6} />
    <path d={`${oval(-24, -12, 7)}${oval(24, -12, 7)}`} fill="#2c2833" /><path d="M-22,12 Q0,30 22,12" stroke="#2c2833" strokeWidth={6} fill="none" strokeLinecap="round" />
    {foam && <Cut d="M-64,20 q-8,-22 14,-20 q14,-8 22,8 q16,-6 28,2 q14,-14 28,0 q26,-8 34,12 q8,30 -18,34 q-18,28 -44,22 q-34,8 -46,-20 q-20,-10 -18,-38z" fill="#fbfaf4" lift={4} />}</g>
);
export const Classroom: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <g>
    <Cut d={rect(-900, -900, 3800, 1760)} fill="#b9cf9a" lift={0} /><Cut d={rect(-900, 640, 3800, 190)} fill="#8fae72" lift={0} /><Floor fill="#c99a63" line="#f4ead2" />
    <Cut d={rect(560, 190, 800, 350)} fill="#8c5a3c" lift={9} /><Cut d={rect(582, 212, 756, 306)} fill="#2f5f4c" lift={0} />
    <Letters x={850} y={278} size={62} fill="#fbf3de" lift={0}>FINAL EXAM</Letters><Letters x={850} y={340} size={42} fill="#f2d873" lift={0}>SHAVE THE BALLOON</Letters><Letters x={760} y={404} size={44} fill="#ef9aa8" lift={0}>GENTLY!!</Letters>
    <Cut d={rect(700, 540, 520, 16)} fill="#a9714c" lift={4} />
    {[380, 1540].map((x) => <g key={x} transform={`translate(${x} 330)`}><Cut d={rect(-80, -110, 160, 220)} fill="#fbf3de" lift={6} /><Cut d={oval(0, -14, 46, 54)} fill="#f3c6a0" lift={3} /><Cut d="M-50,-20 Q-50,-84 0,-84 Q50,-84 50,-20 Q0,-50 -50,-20z" fill={x < 900 ? "#d8402f" : "#2f9c95"} lift={2} /><Letters x={0} y={92} size={30} fill="#2c2833" lift={0}>{x < 900 ? "BEFORE" : "AFTER"}</Letters></g>)}
    {children}
  </g>
);
export const Desk: React.FC<{ x: number }> = ({ x }) => (
  <g transform={`translate(${x} 780)`}>
    <Cut d={rect(-190, 14, 380, 190)} fill="#a9714c" lift={6} /><Cut d={rect(-214, -8, 428, 30, 6)} fill="#c98f63" lift={6} />
    <Cut d={rect(-186, -30, 90, 22, 3)} fill="#fbf6e9" lift={3} /><Cut d={rect(-180, -44, 84, 16, 3)} fill="#f2c53d" lift={3} />
    <Cut d={rect(110, -52, 40, 46, 6)} fill="#d8402f" lift={3} /><path d="M150,-42 q22,2 0,26" stroke="#d8402f" strokeWidth={8} fill="none" />
    <Cut d={rect(-60, 70, 120, 46, 4)} fill="#f2c53d" lift={3} /><Letters x={0} y={104} size={30} fill="#2c2833" lift={0}>WALTER</Letters>
  </g>
);
export const Office: React.FC<{ t: number; children?: React.ReactNode }> = ({ t, children }) => (
  <g>
    <Cut d={rect(-900, -900, 3800, 1760)} fill="#c9d3dc" lift={0} /><Cut d={rect(-900, 20, 3800, 24)} fill="#eef2f4" lift={5} /><Floor fill="#7f8fa3" line="#eef2f4" />
    {[500, 1000, 1500].map((x) => <Cut key={x} d={rect(x - 130, -40, 260, 36, 6)} fill="#fdf9e4" lift={4} />)}
    <Cut d={rect(560, 170, 330, 220)} fill="#fbf6e9" lift={7} /><Letters x={725} y={216} size={34} fill="#2c2833" lift={0}>SALES</Letters>
    <path d="M590,250 L650,262 L700,240 L760,300 L810,310 L862,372" stroke="#d8402f" strokeWidth={10} fill="none" strokeLinejoin="round" strokeLinecap="round" />
    <Cut d={rect(1300, 150, 250, 290)} fill="#f4ead2" lift={7} /><rect x={1320} y={170} width={210} height={250} fill="#8fd0e8" /><path d="M1320,420v-90h60v-50h70v80h80v60z" fill="#9aa7b8" />
    {[380, 1640].map((x, i) => <g key={x} transform={`translate(${x} ${620 + (Math.floor(t * 6 + i) % 2) * 5})`}><Cut d={oval(0, -40, 62, 60)} fill={i ? "#a56a43" : "#e9b48d"} lift={5} /><Cut d="M-66,-46 Q-60,-112 0,-112 Q60,-112 66,-46 Q0,-76 -66,-46z" fill={i ? "#1b161c" : "#8c5a2c"} lift={3} /><path d={`${oval(-20, -34, 6)}${oval(20, -34, 6)}`} fill="#2c2833" /></g>)}
    {[380, 1640].map((x) => <g key={x}><Cut d={rect(x - 170, 620, 340, 214, 8)} fill="#7f9c8f" lift={7} /><Cut d={rect(x - 156, 634, 312, 186, 6)} fill="#8fae9f" lift={0} /></g>)}
    <g transform="translate(1420 830)"><Cut d={rect(-44, -190, 88, 190, 6)} fill="#eef2f4" lift={5} /><Cut d={rect(-38, -300, 76, 112, 18)} fill="#8fd0e8" lift={4} /><path d={oval(((Math.floor(t * 4) * 13) % 40) - 20, -220 - ((t * 60) % 60), 6)} fill="#fff" opacity={0.8} /></g>
    {children}
  </g>
);
/** One small flat, dressed for Walter or for Gus. */
export const Room: React.FC<{ wall: string; stripe: string; t: number; weather: Weather; inWindow?: React.ReactNode; children?: React.ReactNode }> = ({ wall, stripe, t, weather, inWindow, children }) => (
  <g>
    <Cut d={rect(-900, -900, 3800, 1760)} fill={wall} lift={0} />{[...Array(20)].map((_, i) => <Cut key={i} d={rect(-880 + i * 180, -900, 60, 1720)} fill={stripe} lift={0} />)}<Floor fill="#8a5f45" line="#f4ead2" />
    <Cut d={rect(1000, 236, 270, 310)} fill="#f4ead2" lift={8} /><clipPath id="roomwin"><path d={rect(1022, 258, 226, 266)} /></clipPath>
    <g clipPath="url(#roomwin)"><rect x={1022} y={258} width={226} height={266} fill="#26365e" /><path d={oval(1200, 310, 26)} fill="#f6ecc0" /><path d="M1022,524v-70h50v-46h60v60h50v-30h66v86z" fill="#17213f" /><Precip kind={weather} t={t} x={1022} y={258} w={226} h={266} n={34} />{inWindow}</g>
    <Cut d={rect(1130, 256, 11, 270)} fill="#f4ead2" lift={2} />
    <Cut d="M976,214 H1296 V236 H976z" fill="#8c5a3c" lift={5} /><Cut d="M980,232 H1048 Q1040,420 1010,560 H966z" fill="#c9574c" lift={5} /><Cut d="M1292,232 H1224 Q1232,420 1262,560 H1306z" fill="#c9574c" lift={5} />
    {children}
  </g>
);
/** Next door. Drawn over the row of buildings beside Shear Luck. */
export const VinceShop: React.FC<{ closed?: number; snow?: boolean }> = ({ closed, snow }) => (
  <g>
    <Cut d={rect(1660, 60, 940, 800)} fill="#3a3550" lift={10} /><Cut d={rect(1636, 36, 988, 40)} fill="#e8bf3a" lift={8} />
    {snow && <Cut d="M1630,42 Q1800,12 2130,24 T2630,42 L2620,54 H1640z" fill="#fbf8ee" lift={4} />}
    <Cut d={rect(1760, 120, 740, 150, 14)} fill="#1b161c" lift={10} /><Letters x={2130} y={226} size={100} fill="#e8bf3a" lift={6}>VINCE'S</Letters>
    <Letters x={2130} y={316} size={34} fill="#fbf3de">HAIRCUTS FOR WINNERS</Letters>
    {[1720, 2300].map((x) => <g key={x}><Cut d={rect(x, 370, 240, 330)} fill="#e8bf3a" lift={7} /><Cut d={rect(x + 18, 388, 204, 294)} fill="#7f9cc0" lift={0} /><path d={`M${x + 50},682 L${x + 120},388 h40 L${x + 90},682z`} fill="#fff" opacity={0.2} /></g>)}
    <Cut d={rect(2010, 370, 240, 490)} fill="#e8bf3a" lift={7} /><Cut d={rect(2030, 390, 200, 470)} fill="#8c2f2a" lift={0} />
    {closed !== undefined && <g transform={`translate(2130 ${470 - (1 - closed) * 700}) rotate(-7)`}><Cut d={rect(-330, -90, 660, 180, 10)} fill="#d8402f" lift={12} /><Cut d={rect(-312, -72, 624, 144, 6)} fill="#fbf3de" lift={0} /><Letters x={0} y={48} size={132} fill="#d8402f" lift={5}>CLOSED</Letters></g>}
  </g>
);
/** Turning paper sunburst behind the title and end card. Centred on 0,0. */
export const Sunburst: React.FC<{ t: number; a: string; b: string }> = ({ t, a, b }) => (
  <g><Cut d={rect(-1500, -1500, 3000, 3000)} fill={a} lift={0} /><g transform={`rotate(${Math.floor(t * 12) * 0.8})`}>{[...Array(14)].map((_, i) => <Cut key={i} d="M0,0 L-190,-1800 L190,-1800z" fill={b} lift={0} transform={`rotate(${(i * 360) / 14})`} />)}</g></g>
);
