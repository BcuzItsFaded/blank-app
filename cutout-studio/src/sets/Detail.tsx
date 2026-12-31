import React from "react";
import { rnd } from "../engine/motion";
import { Cut, Letters, oval, rect } from "../rig/Paper";

/** Something in a frame, slightly crooked. */
export const Hung: React.FC<{ x: number; y: number; w: number; h: number; fill: string; top?: string; foot?: string; children?: React.ReactNode }> = ({ x, y, w, h, fill, top, foot, children }) => <g transform={`translate(${x} ${y}) rotate(${(rnd(x) - 0.5) * 5})`}>
  <path d={`M0,${-h / 2 - 20} L${-w * 0.3},${-h / 2} M0,${-h / 2 - 20} L${w * 0.3},${-h / 2}`} stroke="#2c2833" strokeWidth={3} /><circle cx={0} cy={-h / 2 - 20} r={5} fill="#c9ced6" />
  <Cut d={rect(-w / 2, -h / 2, w, h, 3)} fill="#6b4630" lift={8} /><Cut d={rect(-w / 2 + 9, -h / 2 + 9, w - 18, h - 18)} fill={fill} lift={0} />{children ?? <g><Cut d={rect(-w * 0.34, -h * 0.28, w * 0.68, h * 0.42)} fill="#7fae6a" lift={2} /><circle cx={0} cy={-h * 0.07} r={h * 0.13} fill="#cfe0b4" /></g>}
  {top && <Letters x={0} y={-h / 2 + 30} size={w * 0.135} fill="#b8352b" lift={0}>{top}</Letters>}{foot && <Letters x={0} y={h / 2 - 15} size={(w * 1.32) / foot.length} fill="#2c2833" lift={0}>{foot}</Letters>}
  <path d={`M${-w * 0.36},${h * 0.36} L${w * 0.08},${-h * 0.42} h${w * 0.14} L${-w * 0.2},${h * 0.36}z`} fill="#fff" opacity={0.16} /></g>;
/** Nobody sweeps. */
export const Clippings: React.FC<{ x: number; w: number }> = ({ x, w }) => <g fill="none" strokeLinecap="round" strokeWidth={4}>{[...Array(70)].map((_, i) => <path key={i} d={`M${(x + rnd(i) * w).toFixed(0)},${(866 + rnd(i + 200) ** 1.6 * 190).toFixed(0)} q${8 - rnd(i + 9) * 16},-9 ${10 + rnd(i + 5) * 8},-1`} stroke={["#3a2a2a", "#7a3f1e", "#1d1519"][i % 3]} opacity={0.75} />)}</g>;
/** Dust and talcum hanging in the light. */
export const Air: React.FC<{ t: number }> = ({ t }) => <g fill="#fff6dc">{[...Array(26)].map((_, i) => { const y = 860 - ((rnd(i + 40) * 700 + t * (9 + rnd(i) * 16)) % 700); return <path key={i} d={oval(rnd(i + 7) * 2000 + Math.sin(t * 0.7 + i) * 34, y, 2.4 + rnd(i + 3) * 3)} opacity={0.3 + 0.3 * Math.sin(t * 1.4 + i * 2)} />; })}</g>;
