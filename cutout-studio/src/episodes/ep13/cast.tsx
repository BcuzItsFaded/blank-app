import React from "react";
import { Pose, Spec } from "../../rig/Character";
import { Cut, Letters, oval, rect } from "../../rig/Paper";
import { GUS } from "../demo/cast";
import { DEZ_FRESH, DEZ_FRESH_CAPE } from "../ep3/cast";

const BOLT = "M10,-34 L-20,6 L-3,6 L-12,36 L20,-8 L3,-8z";
const cut = (hair: Spec["hair"]) => (p: Pose) => <g>{hair?.(p)}<g transform={`translate(${(p.turn ?? 0) * 10 - 44} -138) rotate(8) scale(1.25)`}><path d={BOLT} fill="#c98a5c" /><path d={BOLT} fill="none" stroke="#1c1216" strokeWidth={2} /></g><path d={`M${-96 + (p.turn ?? 0) * 10},-104 h192`} stroke="#c98a5c" strokeWidth={5} /></g>;
/** The evidence. */
export const DEZ_BOLT: Spec = { ...DEZ_FRESH, hair: cut(DEZ_FRESH.hair) };
export const DEZ_BOLT_CAPE: Spec = { ...DEZ_FRESH_CAPE, hair: cut(DEZ_FRESH_CAPE.hair) };
const Wrap: React.FC = () => <g><Cut d="M-112,-22 Q0,-52 112,-22 L108,70 Q70,132 0,134 Q-70,132 -108,70z" fill="#fbf6e9" lift={7} /><path d="M-96,6 Q0,34 96,2 M-92,48 Q0,80 92,44 M-70,88 Q0,108 72,86" fill="none" stroke="#d9d2c0" strokeWidth={6} /></g>;
const HIDDEN = { d: "M0,0z", fill: "none" };
export const DEZ_TOWEL: Spec = { ...DEZ_BOLT_CAPE, nose: HIDDEN, face: () => <Wrap /> };
export const GUS_TOWEL: Spec = { ...GUS, nose: HIDDEN, face: () => <Wrap /> };

/** The other barber. */
export const MARCO: Spec = {
  id: "marco", seed: 211, skin: "#dda877", lid: "#bf8656", ear: "#cc9566",
  head: "M-100,-50 Q-96,-116 0,-118 Q96,-116 100,-50 L104,16 Q98,82 44,118 Q0,130 -44,118 Q-98,82 -104,16z",
  brow: { fill: "#1d1518", w: 60, h: 12 }, iris: "#3f7a5a", eyeGap: 42, eye: [34, 33], eyeY: -6, mouthY: 78, mouthScale: 0.85,
  nose: { d: "M-16,42 Q-20,16 0,6 Q20,16 16,42 Q0,50 -16,42z", fill: "#c48a5b" },
  body: "M-78,-226 Q0,-250 78,-226 L92,-62 Q0,-48 -92,-62z", bodyFill: "#e05a8c", shoulder: [80, -200], sleeve: "#e05a8c", cuff: "#fbf3de", pants: "#241f2c", shoes: "#fbf6e9",
  behindHead: () => <g><Cut d="M66,-60 Q176,-70 164,40 Q156,104 118,128 Q134,50 84,14z" fill="#251a1e" lift={5} /><Cut d={oval(106, -44, 13, 18)} fill="#e8bf3a" lift={2} /></g>,
  hair: (p) => <g transform={`translate(${(p.turn ?? 0) * 10} 0)`}><Cut d="M-106,-28 Q-124,-146 -8,-150 Q124,-150 106,-28 Q98,-76 70,-86 Q0,-98 -70,-86 Q-98,-76 -106,-28z" fill="#251a1e" lift={6} />{[-52, -14, 24, 60].map((x) => <path key={x} d={`M${x},-90 Q${x - 4},-124 ${x * 0.6 + 14},-142`} fill="none" stroke="#57444c" strokeWidth={5} strokeLinecap="round" />)}</g>,
  face: () => <g><path d="M-36,60 Q-16,50 0,58 Q16,50 36,60" fill="none" stroke="#1d1518" strokeWidth={7} strokeLinecap="round" /><Cut d="M-9,104 h18 l-9,18z" fill="#1d1518" lift={0} /></g>,
  costume: () => <g><Cut d="M-44,-240 Q0,-250 44,-240 L0,-120z" fill="#dda877" lift={0} /><path d="M-34,-232 Q0,-150 34,-232" fill="none" stroke="#e8bf3a" strokeWidth={7} /><Cut d={oval(0, -186, 12)} fill="#e8bf3a" lift={2} />{[-1, 1].map((k) => <Cut key={k} d={`M${k * 40},-244 L${k * 74},-228 L${k * 34},-176 L0,-118z`} fill="#c2416f" lift={4} />)}<path d="M0,-118 V-56" stroke="#c2416f" strokeWidth={5} /></g>,
};

const Bottle: React.FC<{ x: number; fill: string }> = ({ x, fill }) => <g><Cut d={rect(x - 15, 566, 30, 66, 6)} fill={fill} lift={4} /><Cut d={rect(x - 7, 548, 14, 20, 3)} fill="#e8bf3a" lift={2} /></g>;
/** Marco's: everything is soft, warm, and smells like coconut. */
export const MarcoShop: React.FC<{ t: number; children?: React.ReactNode }> = ({ t, children }) => <g>
  <Cut d={rect(-900, -900, 3800, 1740)} fill="#5b2a5e" lift={0} />{[...Array(20)].map((_, i) => <Cut key={i} d={rect(-880 + i * 190, -900, 70, 1740)} fill="#66316a" lift={0} />)}
  <Cut d={rect(-900, 820, 3800, 1300)} fill="#e9c9b4" lift={0} />{[...Array(8)].map((_, r) => <path key={r} d={`M-900,${860 + r * r * 14 + r * 30} h3800`} stroke="#d5ab92" strokeWidth={6} />)}<Cut d={rect(-900, 800, 3800, 24)} fill="#e8bf3a" lift={5} />
  <g transform="translate(960 176)"><Cut d={rect(-330, -96, 660, 150, 70)} fill="#3b1840" lift={9} /><Letters x={0} y={16} size={112} fill={Math.floor(t * 12) % 41 ? "#ff8fc4" : "#a85584"} lift={6}>MARCO'S</Letters></g>
  {[960, 1600].map((x) => <g key={x}><Cut d={oval(x, 480, 176, 210)} fill="#e8bf3a" lift={9} /><Cut d={oval(x, 480, 158, 192)} fill="#cfe9ee" lift={0} /><path d={`M${x - 90},560 L${x + 20},350 M${x - 40},590 L${x + 70},380`} stroke="#fff" strokeWidth={16} opacity={0.5} /></g>)}
  <Cut d={rect(1180, 630, 230, 180, 8)} fill="#8c4a7a" lift={7} /><Cut d={rect(1168, 618, 254, 20, 6)} fill="#fbf3de" lift={4} />{["#ff8fc4", "#fbf3de", "#8fd0c4", "#f2c53d"].map((f, i) => <Bottle key={i} x={1206 + i * 54} fill={f} />)}
  {[230, 1910].map((x) => <g key={x}>{[-48, 44, -16, 18].map((a) => <Cut key={a} d="M-7,0 L-6,-70 Q-78,-130 -44,-210 Q0,-262 44,-210 Q78,-130 6,-70 L7,0z" fill={a % 44 ? "#3f8f5c" : "#4fa56c"} lift={4} transform={`translate(${x} 700) rotate(${a + Math.sin(t * 1.4 + a) * 2})`} />)}<Cut d={`M${x - 60},690 h120 l-16,130 h-88z`} fill="#e8a25a" lift={6} /></g>)}
  {children}</g>;

/** Looking in through the windshield. hop lifts the front end. */
export const Stakeout: React.FC<{ hop: number; children?: React.ReactNode }> = ({ hop, children }) => <g>
  <Cut d={rect(-900, -1200, 3800, 3400)} fill="#1c2146" lift={0} />{[...Array(26)].map((_, i) => <circle key={i} cx={-500 + ((i * 397) % 2900)} cy={-900 + ((i * 211) % 1000)} r={5} fill="#fbe9a8" />)}
  {[-420, 60, 1340, 1820].map((x, i) => <g key={x}><Cut d={rect(x, 40 + (i % 2) * 120, 400, 900)} fill={i % 2 ? "#2b3160" : "#323a6e"} lift={6} />{[0, 1, 2, 3].map((k) => <Cut key={k} d={rect(x + 60 + (k % 2) * 170, 240 + Math.floor(k / 2) * 180, 90, 110)} fill={(k + i) % 3 ? "#1c2146" : "#fbe9a8"} lift={2} />)}</g>)}
  <Cut d={rect(-900, 930, 3800, 1400)} fill="#2a2838" lift={0} />
  <g transform={`translate(960 1000) rotate(${hop * 3}) translate(-960 ${-1000 - hop * 110})`}>
    {[430, 1310].map((x) => <Cut key={x} d={rect(x, 900, 180, 190, 40)} fill="#17131c" lift={5} />)}
    <Cut d="M430,760 L560,270 Q580,232 640,230 H1280 Q1340,232 1360,270 L1490,760z" fill="#6a2894" lift={12} /><path d="M500,760 L610,300 Q620,280 650,280 H1270 Q1300,280 1310,300 L1420,760z" fill="#2a1a3a" />
    <clipPath id="shield"><path d="M500,760 L610,300 Q620,280 650,280 H1270 Q1300,280 1310,300 L1420,760z" /></clipPath><g clipPath="url(#shield)">{children}</g>
    <path d="M700,300 L590,740 M760,300 L690,560" stroke="#fff" strokeWidth={14} opacity={0.12} />
    <Cut d="M340,820 Q350,744 450,736 H1470 Q1570,744 1580,820 L1590,990 H330z" fill="#7a2fa8" lift={12} /><path d="M430,776 Q960,740 1490,776" fill="none" stroke="#ef6aa5" strokeWidth={8} />
    <Cut d={rect(640, 850, 640, 90, 14)} fill="#c9ced6" lift={5} />{[...Array(14)].map((_, i) => <path key={i} d={`M${668 + i * 45},858 v74`} stroke="#727b8a" strokeWidth={8} />)}
    {[480, 1440].map((x) => <g key={x}><Cut d={oval(x, 890, 72)} fill="#c9ced6" lift={5} /><Cut d={oval(x, 890, 56)} fill="#fff3b8" lift={0} /></g>)}
    <Cut d={rect(310, 976, 1300, 48, 18)} fill="#e3e7ee" lift={8} /><Cut d={rect(840, 958, 240, 74, 8)} fill="#fbf3de" lift={4} /><Letters x={960} y={1012} size={50} fill="#2467c9" lift={0}>ON POINT</Letters>
  </g></g>;
