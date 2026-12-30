import React from "react";
import { rnd } from "../../engine/motion";
import { Spec } from "../../rig/Character";
import { Cut, Letters, oval, rect } from "../../rig/Paper";
import { Pigeon } from "../../rig/Pigeon";
import { VINCE_FRESH } from "../ep3/cast";
import { BRENDA } from "../ep9/cast";
import { TIA } from "../ep22/art";

/** The bird has an opinion. Origin at the foot of the stand; the bird sits about 330 up. */
export const Cage: React.FC<{ t: number; talk?: boolean; open?: boolean; hop?: number; empty?: boolean }> = ({ t, talk, open, hop = 0, empty }) => <g>
  <Cut d={rect(-12, -240, 24, 236)} fill="#c98a4a" lift={5} /><Cut d={rect(-90, -14, 180, 20, 8)} fill="#a9714c" lift={5} />
  <path d="M-150,-250 V-480 Q-150,-620 0,-630 Q150,-620 150,-480 V-250z" fill="#fff1cf" opacity={0.88} /><path d="M0,-630 V-664 M-14,-664 h28" stroke="#c9942a" strokeWidth={10} />
  {open && <g><Cut d={rect(-128, -606, 256, 74, 12)} fill="#17111a" lift={5} /><Letters x={0} y={-548} size={62} fill={Math.floor(t * 4) % 2 ? "#ff5a8a" : "#ffb0c8"} lift={0}>OPEN</Letters></g>}
  <g transform={`translate(0 ${-hop})`}>{!empty && <Pigeon x={0} y={-282} t={t} scale={open ? 2 : 1.95} talk={talk} puff={open} star={open} />}</g><path d="M-140,-280 H140" stroke="#a9714c" strokeWidth={11} />
  <g fill="none" stroke="#e0ab3a" strokeWidth={7}><path d="M-150,-250 V-480 Q-150,-620 0,-630 Q150,-620 150,-480 V-250" />{(open ? [-112] : [-112, 112]).map((x) => <path key={x} d={`M${x},-250 V-500 Q${x * 0.9},-600 0,-630`} />)}{!open && <path d="M-150,-470 H150" strokeWidth={5} />}</g>
  {open && <g transform="translate(150 -250)"><path d="M0,0 L96,-34 V-214 L0,-230 M32,-11 V-224 M64,-23 V-219" fill="none" stroke="#e0ab3a" strokeWidth={7} /></g>}<Cut d={rect(-164, -258, 328, 34, 10)} fill="#c9942a" lift={5} />
  <Cut d={rect(-60, -222, 120, 44, 5)} fill="#fbf3de" lift={3} /><Letters x={0} y={-190} size={28} fill="#b8352b" lift={0}>HE BITES</Letters></g>;
/** Two ladies who saw the sign. */
export const Lady: React.FC<{ x: number; y: number; t: number; dir?: 1 | -1; c: string }> = ({ x, y, t, dir = 1, c }) => <g transform={`translate(${x} ${y})`}><Pigeon x={0} y={0} t={t} scale={1.35} dir={dir} /><g transform={`translate(${dir * 30} -156)`}><Cut d="M0,0 L-34,-20 V20z M0,0 L34,-20 V20z" fill={c} lift={3} /><Cut d={oval(0, 0, 9)} fill="#fbf3de" lift={2} /></g></g>;
/** Wide, flat, and staying exactly where it is. */
export const Towel: React.FC<{ x: number; y?: number }> = ({ x, y = 800 }) => <g transform={`translate(${x} ${y})`}><Cut d="M-128,-34 Q0,-14 128,-34 L134,96 H-134z" fill="#fbf6e9" lift={8} /><path d="M-132,52 H132 M-133,70 H133" stroke="#3f8fe0" strokeWidth={9} /></g>;
export const Counter: React.FC<{ x: number }> = ({ x }) => <g transform={`translate(${x} 0)`}><Cut d={rect(-270, 742, 540, 240)} fill="#9d6847" lift={9} /><Cut d={rect(-300, 716, 600, 40, 8)} fill="#f4ead2" lift={7} />{[-180, 180].map((k) => <Cut key={k} d={rect(k - 60, 786, 120, 160, 5)} fill="#8c5a3c" lift={3} />)}<Cut d={rect(-100, 800, 200, 118, 5)} fill="#f2c53d" lift={5} /><Letters x={0} y={852} size={44} fill="#b8352b">PAY FIRST</Letters><Letters x={0} y={896} size={32} fill="#2c2833" lift={0}>CRY LATER</Letters></g>;
export const Box: React.FC = () => <g><Cut d={rect(-74, -96, 148, 108, 6)} fill="#fbf6e9" lift={6} /><Cut d={rect(-74, -96, 148, 34)} fill="#2f7fd0" lift={0} /><Letters x={0} y={-70} size={26} fill="#ffffff" lift={0}>LITTLE BLUE</Letters><Letters x={0} y={-26} size={38} fill="#17111a" lift={0}>PILL</Letters><Letters x={0} y={0} size={19} fill="#b8352b" lift={0}>NOT FOR BACKS</Letters></g>;
export const Bedroom: React.FC<{ children?: React.ReactNode }> = ({ children }) => <g><path d={rect(-2000, -2000, 6000, 6000)} fill="#d7a5b8" />{[...Array(60)].map((_, i) => <circle key={i} cx={-900 + (i % 15) * 260} cy={-900 + Math.floor(i / 15) * 420 + rnd(i) * 60} r={26} fill="#c98fa6" />)}<path d={rect(-2000, 800, 6000, 2500)} fill="#8c5a6c" />
  <Cut d={rect(60, 380, 560, 420, 60)} fill="#7a3f52" lift={8} /><Cut d={rect(30, 680, 640, 240, 30)} fill="#fbf6e9" lift={8} /><Cut d={rect(30, 760, 640, 170, 20)} fill="#5f7fc0" lift={5} />
  <g transform="translate(1360 0)"><Cut d={rect(-130, 700, 260, 240, 8)} fill="#9d6847" lift={8} /><Cut d={rect(-104, 740, 208, 74, 5)} fill="#8c5a3c" lift={3} /><Cut d={oval(0, 776, 10)} fill="#f2c53d" lift={2} /><path d="M70,700 V600" stroke="#c9942a" strokeWidth={12} /><Cut d="M20,610 L42,500 H98 L120,610z" fill="#fbe08a" lift={5} /><g transform="translate(-52 688)"><Box /></g></g>{children}</g>;
export const VWIFE: Spec = { ...BRENDA, id: "vwife", hair: TIA.hair, behindHead: TIA.behindHead, brow: { fill: "#5a2a22", w: 54, h: 11 }, bodyFill: "#8a5fc0", sleeve: "#8a5fc0", cuff: "#f0c4d8", shoes: "#f28fb0", costume: () => <g><Cut d="M-46,-242 L0,-150 L46,-242 L66,-232 L10,-110 L-10,-110 L-66,-232z" fill="#f0c4d8" lift={3} /><Cut d={rect(-104, -118, 208, 24, 4)} fill="#6d459f" lift={3} /></g> };
/** Three aprons. Very subtle. */
export const VINCE_APRONS: Spec = { ...VINCE_FRESH, id: "vince-aprons", costume: () => <g><path d="M-52,-238 Q0,-206 52,-238" stroke="#fbf6e9" strokeWidth={14} fill="none" />
  <Cut d="M-96,-190 Q-190,-120 -166,-26 Q0,22 166,-26 Q190,-120 96,-190z" fill="#b8352b" lift={7} /><Cut d="M-84,-202 Q-172,-128 -146,-46 Q0,0 146,-46 Q172,-128 84,-202z" fill="#2f7fd0" lift={7} /><Cut d="M-70,-216 Q-154,-140 -126,-66 Q0,-24 126,-66 Q154,-140 70,-216z" fill="#fbf6e9" lift={7} /><Letters x={0} y={-124} size={34} fill="#b8352b" lift={0}>KISS THE</Letters><Letters x={0} y={-90} size={36} fill="#b8352b" lift={0}>BARBER</Letters></g> };
