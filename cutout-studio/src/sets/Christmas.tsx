import React from "react";
import { rnd } from "../engine/motion";
import { Character, Spec } from "../rig/Character";
import { Cut, oval, rect } from "../rig/Paper";
import { Pigeon } from "../rig/Pigeon";
import { Barbershop, ShopProps } from "./Barbershop";
import { Precip } from "./Weather";

const BULB = ["#f2443a", "#ffd84a", "#4fd070", "#5aa8f5"];
export const Lights: React.FC<{ t: number; x: number; y: number; w: number; n: number; sag?: number }> = ({ t, x, y, w, n, sag = 34 }) => { const step = w / n;
  return <g><path d={`M${x},${y} ${[...Array(n)].map(() => `q${step / 2},${sag * 2} ${step},0`).join(" ")}`} fill="none" stroke="#1f5a35" strokeWidth={7} />
    {[...Array(n * 3)].map((_, i) => { const u = (i % 3 + 0.5) / 3, bx = x + (Math.floor(i / 3) + u) * step, by = y + 4 * sag * u * (1 - u), on = (i + Math.floor(t * 2.5)) % 2 === 0; return <g key={i}>{on && <circle cx={bx} cy={by + 15} r={27} fill={BULB[i % 4]} opacity={0.24} />}<Cut d={`M${bx - 6},${by} h12 q9,14 0,26 q-6,8 -12,0 q-9,-12 0,-26z`} fill={BULB[i % 4]} lift={2} /></g>; })}</g>; };
export const Tree: React.FC<{ t: number; x: number; y: number; s?: number }> = ({ t, x, y, s = 1 }) => <g transform={`translate(${x} ${y}) scale(${s})`}><Cut d={rect(-26, -70, 52, 70)} fill="#7a4d30" lift={4} />
  {[[0, 170, 190], [-120, 140, 170], [-230, 104, 150]].map(([o, w, h], i) => <Cut key={i} d={`M0,${o - 60 - h} L${w},${o - 50} Q${w / 2},${o - 26} 0,${o - 44} Q${-w / 2},${o - 26} ${-w},${o - 50}z`} fill={i % 2 ? "#2f8f5a" : "#277a4c"} lift={7} />)}
  {[[-90, -84], [20, -100], [100, -76], [-50, -190], [66, -196], [-6, -270], [36, -330], [-34, -350]].map(([a, b], i) => <g key={i}>{(i + Math.floor(t * 2)) % 3 === 0 && <circle cx={a} cy={b} r={28} fill="#fff" opacity={0.25} />}<Cut d={oval(a, b, 15)} fill={BULB[i % 4]} lift={3} /></g>)}
  <Cut d="M0,-486 L13,-458 L44,-454 L22,-432 L27,-401 L0,-416 L-27,-401 L-22,-432 L-44,-454 L-13,-458z" fill="#ffd84a" lift={5} /></g>;
const Wreath: React.FC<{ x: number; y: number }> = ({ x, y }) => <g transform={`translate(${x} ${y})`}>{[...Array(12)].map((_, i) => <Cut key={i} d={oval(0, -46, 21, 17)} fill={i % 2 ? "#2f8f5a" : "#277a4c"} lift={3} transform={`rotate(${i * 30})`} />)}{[40, 170, 290].map((a) => <circle key={a} cx={46 * Math.cos(a)} cy={46 * Math.sin(a)} r={8} fill="#f2443a" />)}<Cut d="M0,46 C-48,16 -52,72 0,52 C52,72 48,16 0,46z" fill="#d8342c" lift={4} /></g>;
/** The shop, dressed for the holidays by people in a hurry. */
export const XmasShop: React.FC<ShopProps> = ({ children, atWindow, ...p }) => <Barbershop {...p} weather="snow" bird="none" clock={p.clock ?? 9.6} atWindow={<g><rect x={250} y={230} width={440} height={340} fill="#17204d" opacity={0.6} /><Precip kind="snow" t={p.t} x={250} y={230} w={440} h={340} n={40} />{atWindow}</g>}>
  <path d={p.doorOpen ? rect(8 - 46 + 206 * (1 - p.doorOpen * 0.78), 234, 206 * p.doorOpen * 0.78, 576) : rect(-10, 266, 150, 270, 6)} fill="#17204d" opacity={p.doorOpen ? 0.66 : 0.42} />
  <Lights t={p.t} x={-900} y={78} w={3800} n={13} />{!p.doorOpen && <Wreath x={66} y={590} />}<Lights t={p.t} x={1400} y={652} w={700} n={4} sag={22} /><Tree t={p.t} x={1990} y={936} s={1.1} />{children}</Barbershop>;

/** Three barbers in somebody else's sleigh. The engine is a pigeon. */
export const SleighRide: React.FC<{ t: number; crew: { s: Spec; p: Partial<React.ComponentProps<typeof Character>["p"]> }[]; dive?: number }> = ({ t, crew, dive = 0 }) => { const bob = Math.sin(t * 3.1) * 16, wob = Math.sin(t * 2.3) * 5;
  return <g><Cut d={rect(-900, -1300, 3900, 3500)} fill="#1c2a5e" lift={0} /><Cut d={oval(520, 120, 150)} fill="#fbf0c4" lift={0} /><circle cx={470} cy={90} r={26} fill="#eadba4" /><circle cx={570} cy={170} r={36} fill="#eadba4" />
    {[...Array(60)].map((_, i) => <circle key={i} cx={-800 + rnd(i) * 3600} cy={-1200 + rnd(i + 70) * 2000} r={2 + rnd(i + 9) * 4} fill="#fbf6e9" opacity={0.8} />)}
    {[...Array(12)].map((_, i) => { const x = ((i * 380 - t * 330) % 4560 + 4560) % 4560 - 1100, h = 150 + rnd(i + 5) * 170; return <g key={i}><Cut d={rect(x, 1120 - h, 300, 1400)} fill={["#3a3f6e", "#443a66", "#334a70"][i % 3]} lift={4} /><Cut d={`M${x - 30},${1124 - h} L${x + 150},${1000 - h} L${x + 330},${1124 - h}z`} fill="#fbf8ee" lift={5} />{[60, 180].map((k) => <Cut key={k} d={rect(x + k, 1170 - h, 56, 66)} fill={rnd(i + k) > 0.4 ? "#fbe9a8" : "#25294f"} lift={2} />)}</g>; })}
    <g transform={`translate(${dive * 900} ${bob + dive * dive * 1200}) rotate(${wob + dive * 38} 900 600)`}>
      <path d={`M1290,640 Q1400,${660 + bob} 1552,590 M1290,690 Q1420,${720 + bob} 1540,610`} fill="none" stroke="#f2c53d" strokeWidth={7} />
      <Pigeon x={1590} y={640} scale={1.9} dir={1} fly t={t} toupee rot={Math.sin(t * 5) * 16} />{Math.floor(t * 4) % 2 === 0 && <circle cx={1716} cy={540} r={34} fill="#ff4a3a" opacity={0.3} />}
      {crew.map(({ s, p }, i) => <Character key={i} s={s} time={t + i} p={{ x: 690 + i * 205, y: 716, scale: 0.78, ...p }} />)}
      <Cut d="M520,560 C480,470 560,430 590,500 L610,600 H1210 C1270,600 1300,560 1290,500 C1370,540 1360,760 1230,770 H660 C560,770 540,660 520,560z" fill="#d8342c" lift={12} /><path d="M600,640 H1240" stroke="#f2c53d" strokeWidth={14} strokeLinecap="round" />
      <path d="M720,770 v56 M1130,770 v56 M560,826 H1290 Q1370,826 1366,760" fill="none" stroke="#f2c53d" strokeWidth={16} strokeLinecap="round" />
    </g>
    <Precip kind="snow" t={t} x={-300} y={-600} w={3100} h={2100} n={170} /></g>; };
