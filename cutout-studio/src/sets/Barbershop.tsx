import React from "react";
import { SHOW_NAME } from "../show";
import { rnd } from "../engine/motion";
import { Cut, Letters, oval, rect } from "../rig/Paper";
import { Pigeon } from "../rig/Pigeon";
import { Air, Clippings, Hung } from "./Detail";
import { Precip, Weather } from "./Weather";

export const FLOOR = 930;

/** Everything passing the shop window. Slow traffic, one determined pigeon. */
const Street: React.FC<{ t: number; bird: boolean; weather?: Weather }> = ({ t, bird: showBird, weather }) => {
  const car = ((t * 210 + 260) % 1500) - 400, bird = 330 + Math.floor(t * 1.5) * 14 % 300;
  return (
    <g>
      <rect x={250} y={230} width={440} height={340} fill="#a9dcec" />
      <path d="M250,450 V360 h70 v-50 h90 v70 h60 v-90 h100 v60 h120 V450z" fill="#d99a72" />
      <path d="M340,330h18v20h-18zM374,330h18v20h-18zM490,310h20v22h-20zM530,310h20v22h-20zM600,370h18v20h-18z" fill="#fbe9a8" />
      <rect x={250} y={450} width={440} height={120} fill="#76727e" />
      <g transform={`translate(${car} ${506 + (Math.floor(t * 6) % 2) * 2})`}>
        <Cut d="M-90,0 Q-92,-30 -58,-34 L-34,-64 H34 L56,-34 Q92,-32 92,0z" fill="#5cae5a" lift={4} />
        <Cut d="M-26,-56 H28 L42,-34 H-42z" fill="#dff2f5" lift={0} />
        <Cut d={oval(-48, 0, 18)} fill="#2e2a30" lift={0} /><Cut d={oval(50, 0, 18)} fill="#2e2a30" lift={0} />
      </g>
      {weather === "snow" && <path d="M250,450h440v26h-440z M250,556h440v14h-440z M250,360h70v8h-70z M320,310h90v8h-90z M470,290h100v8h-100z" fill="#fbf8ee" />}
      {showBird && <g transform={`translate(${bird} ${552 - (Math.floor(t * 3) % 2) * 5})`}>
        <Cut d="M-22,0 Q-24,-22 0,-24 Q8,-40 20,-34 L30,-28 L19,-24 Q18,0 -4,2z" fill="#8a8fa8" lift={3} /><circle cx={16} cy={-30} r={2.6} fill="#17111a" />
      </g>}
      {weather && <Precip kind={weather} t={t} x={250} y={230} w={440} h={340} n={46} />}
    </g>
  );
};
export const Pole: React.FC<{ t: number; h?: number }> = ({ t, h = 240 }) => {
  const o = (Math.floor(t * 12) * 7) % 84;
  return (
    <g>
      <Cut d={rect(-30, 0, 60, h, 8)} fill="#f7f1e2" lift={7} />
      <clipPath id="pole"><path d={rect(-30, 0, 60, h, 8)} /></clipPath>
      <g clipPath="url(#pole)">{[...Array(9)].map((_, i) => <g key={i} transform={`translate(0 ${i * 84 - 170 + o})`}><path d="M-30,40 L30,0 V22 L-30,62z" fill="#d8402f" /><path d="M-30,82 L30,42 V64 L-30,104z" fill="#3f7fd0" /></g>)}</g>
      <Cut d={rect(-40, -22, 80, 28, 10)} fill="#c9ced6" lift={4} /><Cut d={oval(0, -34, 22)} fill="#c9ced6" lift={3} /><Cut d={rect(-40, h - 6, 80, 28, 10)} fill="#c9ced6" lift={4} />
    </g>
  );
};
const Bottle: React.FC<{ x: number; c: string; h: number; kind: number }> = ({ x, c, h, kind }) => (
  <g transform={`translate(${x} 640)`}>
    <Cut d={rect(-19, -h, 38, h, 7)} fill={c} lift={4} />
    <Cut d={kind ? `M-7,${-h} v-14 h-14 v-10 h30 v24z` : rect(-9, -h - 16, 18, 18, 3)} fill="#f4ead2" lift={2} />
    <Cut d={rect(-19, -h * 0.66, 38, h * 0.32)} fill="#fbf6e9" lift={0} />
  </g>
);
const Style: React.FC<{ x: number; name: string; hair: string; skin: string; fill: string }> = ({ x, name, hair, skin, fill }) => (
  <g transform={`translate(${x} 330)`}>
    <Cut d={rect(-62, -84, 124, 168)} fill="#fbf3de" lift={6} /><Cut d={rect(-52, -74, 104, 118)} fill={fill} lift={0} />
    <Cut d={oval(0, 4, 30, 33)} fill={skin} lift={3} /><Cut d={hair} fill="#3a2a2a" lift={2} />
    <Letters x={0} y={70} size={22} fill="#2c2833" lift={0}>{name}</Letters>
  </g>
);

export type ShopProps = { t: number; doorOpen?: number; weather?: Weather; bird?: "street" | "sill" | "none"; atWindow?: React.ReactNode; /** time on the wall clock, in hours */ clock?: number; /** what the door sign says */ sign?: string; children?: React.ReactNode };
export const Barbershop: React.FC<ShopProps> = ({ t, doorOpen = 0, weather, bird = "street", atWindow, clock, sign = "OPEN", children }) => {
  const fan = [1, 0.62, 0.1, -0.5, -0.92, -0.5, 0.1, 0.62][Math.floor(t * 12) % 8];
  return (
    <g>
      <Cut d={rect(-900, -900, 3800, 1000)} fill="#f3e6c8" lift={0} />
      <Cut d={rect(-900, 60, 3800, 760)} fill="#e8a25a" lift={0} />
      {[...Array(24)].map((_, i) => <Cut key={i} d={rect(-880 + i * 160, 60, 62, 600)} fill="#e3974d" lift={0} />)}
      <Cut d={rect(-900, 640, 3800, 200)} fill="#3b6f8c" lift={0} />
      {[...Array(30)].map((_, i) => <Cut key={i} d={rect(-885 + i * 130, 676, 100, 116, 4)} fill="#457e9d" lift={3} />)}
      <Cut d={rect(-900, 630, 3800, 20)} fill="#f4ead2" lift={5} />
      <Cut d={rect(-900, 34, 3800, 34)} fill="#f8efda" lift={7} />
      <Cut d={rect(-900, 820, 3800, 1300)} fill="#efe3c6" lift={0} />
      {[...Array(9)].map((_, r) => { const h = 34 + r * 20, y = 820 + r * 34 + r * (r - 1) * 10; return <path key={r} d={[...Array(24)].map((__, i) => { const w = 120 + r * 26, x = 1000 + (i - 12) * 2 * w + (r % 2) * w; return `M${x},${y}h${w}v${h}h${-w}z`; }).join("")} fill="#c4554a" opacity={0.92} />; })}
      <Cut d={rect(-900, 806, 3800, 20)} fill="#f4ead2" lift={5} />
      <path d={rect(-900, 820, 3800, 1300)} fill="url(#grain)" />
      {/* door */}
      <Cut d={rect(-60, 210, 250, 606)} fill="#f4ead2" lift={6} />
      <rect x={-38} y={234} width={206} height={576} fill={doorOpen ? "#bfe6f2" : "#2c2833"} />
      {doorOpen > 0 && <path d="M-38,640h206v170h-206z" fill="#9a96a0" />}
      <g transform={`translate(-38 0) scale(${1 - doorOpen * 0.78} 1)`}>
        <Cut d={rect(0, 234, 206, 576)} fill="#b8352b" lift={4} /><Cut d={rect(28, 266, 150, 270, 6)} fill="#bfe6f2" lift={0} />
        <g transform={`translate(103 380) rotate(${Math.sin(Math.floor(t * 12) / 5) * 3 - doorOpen * 14})`}><Cut d={rect(-54, -28, 108, 56, 8)} fill="#fbf3de" lift={4} /><Letters x={0} y={13} size={sign.length > 4 ? 25 : 34} fill={sign === "OPEN" ? "#3b6f8c" : "#b8352b"} lift={0}>{sign}</Letters></g>
        <Cut d={oval(184, 580, 12)} fill="#f2c53d" lift={3} />
      </g>
      {/* window */}
      <Cut d={rect(226, 206, 488, 388)} fill="#f4ead2" lift={8} />
      <clipPath id="pane"><path d={rect(250, 230, 440, 340)} /></clipPath>
      <g clipPath="url(#pane)"><Street t={t} bird={bird === "street"} weather={weather} />{bird === "sill" && <Pigeon x={575} y={574} scale={1.45} dir={1} t={t} />}{atWindow}</g>
      <Cut d={rect(462, 226, 16, 348)} fill="#f4ead2" lift={3} />
      <g transform="translate(470 292) scale(-1 1)"><Letters x={0} y={0} size={42} fill="#d8402f" rot={2}>{SHOW_NAME}</Letters></g>
      {/* clock */}
      <Cut d={oval(824, 210, 62)} fill="#38405e" lift={7} /><Cut d={oval(824, 210, 50)} fill="#fdfaf0" lift={0} />
      {clock === undefined ? <path d="M824,210 L824,178 M824,210 L848,222" stroke="#2c2833" strokeWidth={8} strokeLinecap="round" /> : <g transform="translate(824 210)" stroke="#2c2833" strokeLinecap="round">
        {[...Array(12)].map((_, i) => <path key={i} d={`M0,-44 V${i % 3 ? -40 : -36}`} strokeWidth={i % 3 ? 2.5 : 4} transform={`rotate(${i * 30})`} />)}<path d="M0,0 V-21" strokeWidth={7} transform={`rotate(${clock * 30})`} /><path d="M0,0 V-33" strokeWidth={5} transform={`rotate(${clock * 360})`} /></g>}
      <path d="M824,218 L824,170" stroke="#d8402f" strokeWidth={4} transform={`rotate(${Math.floor(t) * 6 + 40} 824 210)`} />
      <g transform="translate(824 452) rotate(-3)"><Cut d={rect(-74, -92, 148, 184)} fill="#f2c53d" lift={6} />
        <Letters x={0} y={-42} size={34} fill="#b8352b">NO</Letters><Letters x={0} y={-6} size={34} fill="#b8352b">REFUNDS</Letters><Letters x={0} y={32} size={24} fill="#2c2833" lift={0}>NO MIRRORS</Letters><Letters x={0} y={64} size={24} fill="#2c2833" lift={0}>NO CRYING</Letters></g>
      {/* style chart and counter */}
      <Style x={1480} name="THE DAD" fill="#9ed0c4" skin="#e9b48d" hair="M-32,-4 Q-36,-36 0,-36 Q36,-36 32,-4 Q20,-20 0,-18 Q-20,-20 -32,-4z" />
      <Style x={1628} name="THE BIG" fill="#f0b9c6" skin="#a56a43" hair="M-34,6 Q-64,-66 0,-66 Q64,-66 34,6 Q24,-18 0,-18 Q-24,-18 -34,6z" />
      <Style x={1776} name="THE OOPS" fill="#c6b8e4" skin="#f3c6a0" hair="M-32,-4 Q-44,-40 -12,-46 L-10,-22 Q-24,-18 -32,-4z M32,-4 Q44,-40 12,-46 L10,-22 Q24,-18 32,-4z" />
      <Cut d={rect(1400, 640, 700, 26)} fill="#f4ead2" lift={7} /><Cut d={rect(1420, 666, 700, 150)} fill="#8c5a3c" lift={4} />
      {[1440, 1610, 1780].map((x) => <g key={x}><Cut d={rect(x, 684, 150, 112, 5)} fill="#9d6847" lift={3} /><Cut d={oval(x + 75, 738, 9)} fill="#f2c53d" lift={2} /></g>)}
      <Bottle x={1450} c="#4fa6d8" h={92} kind={1} /><Bottle x={1504} c="#e85f8a" h={70} kind={0} /><Bottle x={1556} c="#6cc04a" h={106} kind={1} /><Bottle x={1816} c="#f2c53d" h={82} kind={0} /><Bottle x={1868} c="#8a4fbf" h={98} kind={1} />
      <g transform="translate(1690 640)"><Cut d={rect(-34, -92, 68, 92, 9)} fill="#7fd0de" lift={5} />{[-16, 2, 18].map((x, i) => <Cut key={x} d={rect(x - 5, -112 + i * 7, 10, 98, 4)} fill={["#2c2833", "#ef6aa5", "#2c2833"][i]} lift={0} />)}<Cut d={rect(-38, -98, 76, 14, 6)} fill="#c9ced6" lift={2} /></g>
      {/* the wall of honour */}
      <Hung x={985} y={300} w={150} h={176} fill="#9ed0c4" top="EMPLOYEE" foot="OF THE MONTH"><g transform="translate(-8 26) scale(.36)"><Pigeon x={0} y={24} scale={1.7} dir={1} t={0} /></g></Hung>
      <Hung x={1165} y={270} w={164} h={104} fill="#dfe8c8" foot="1ST DOLLAR (OWED)" />
      <Hung x={1165} y={424} w={150} h={118} fill="#fbf6e9" foot="PENDING"><Letters x={0} y={-10} size={26} fill="#2b57a0" lift={0}>LICENSE</Letters><path d="M-48,4 h96 M-48,14 h70" stroke="#9a94a8" strokeWidth={3} /></Hung>
      <Hung x={1322} y={322} w={106} h={146} fill="#f0b9c6" foot="GUS, 1961"><path d="M-22,24 Q-26,-34 0,-34 Q26,-34 22,24z" fill="#f3c6a0" /><path d="M-26,-14 Q-24,-50 0,-48 Q26,-50 26,-14 Q10,-28 -26,-14z" fill="#5a3420" /><path d="M-12,2 h6 M8,2 h6 M-8,16 q9,6 18,0" stroke="#2c2833" strokeWidth={4} strokeLinecap="round" /></Hung>
      <Cut d={rect(1210, 700, 44, 62, 6)} fill="#f4ead2" lift={2} /><path d="M1224,716v10M1240,716v10M1224,740v10M1240,740v10" stroke="#2c2833" strokeWidth={4} />
      <path d={rect(-900, 66, 3800, 190)} fill="url(#g-top)" /><path d={rect(-900, 822, 3800, 90)} fill="url(#g-top)" />
      {!weather && <path d="M250,240 H690 L1190,1240 H470z" fill="url(#g-beam)" />}
      <Clippings x={300} w={1500} />
      {/* ceiling fan */}
      <Cut d={rect(1032, 34, 14, 66)} fill="#5a5563" lift={3} />
      <g transform={`translate(1039 106) scale(${fan} 1)`}><Cut d="M0,-9 L-230,-15 Q-250,0 -230,13 L0,9z" fill="#8c5a3c" lift={5} /><Cut d="M0,-9 L230,-15 Q250,0 230,13 L0,9z" fill="#8c5a3c" lift={5} /></g>
      <Cut d={oval(1039, 106, 28, 20)} fill="#5a5563" lift={4} />
      <Air t={t} />
      {children}
    </g>
  );
};
export const WaitingChair: React.FC<{ x: number }> = ({ x }) => (
  <g transform={`translate(${x} ${FLOOR})`}>
    <Cut d={rect(-100, -4, 20, 14)} fill="#5a5563" lift={2} /><Cut d={rect(-98, -110, 14, 110)} fill="#8d8a98" lift={3} /><Cut d={rect(84, -110, 14, 110)} fill="#8d8a98" lift={3} />
    <Cut d={rect(-104, -270, 208, 170, 24)} fill="#4d8a57" lift={7} /><Cut d={rect(-114, -122, 228, 46, 18)} fill="#5b9f66" lift={6} />
  </g>
);
export const BarberChair: React.FC<{ x: number }> = ({ x }) => (
  <g transform={`translate(${x} ${FLOOR})`}>
    <ellipse cx={0} cy={8} rx={150} ry={18} fill="#1a1020" opacity={0.22} />
    <Cut d="M-112,8 Q-100,-22 -30,-24 H30 Q100,-22 112,8z" fill="#c9ced6" lift={4} /><Cut d={rect(-24, -110, 48, 92)} fill="#a9aeb9" lift={4} />
    <Cut d={rect(-64, -466, 128, 70, 26)} fill="#a32c2c" lift={6} /><Cut d={rect(-112, -430, 224, 300, 34)} fill="#c23a34" lift={8} />
    <Cut d={rect(-150, -262, 48, 130, 20)} fill="#c9ced6" lift={5} /><Cut d={rect(102, -262, 48, 130, 20)} fill="#c9ced6" lift={5} />
    <Cut d={rect(-134, -156, 268, 58, 22)} fill="#a32c2c" lift={6} /><Cut d={rect(-84, -44, 168, 20, 9)} fill="#c9ced6" lift={5} />
  </g>
);

/** Establishing shot. Same shop, same colours, seen from across the road. */
export const Exterior: React.FC<{ t: number; snow?: boolean; car?: boolean; children?: React.ReactNode }> = ({ t, snow, car = true, children }) => (
  <g>
    <Cut d={rect(-900, -1200, 3800, 2100)} fill="#8fd0e8" lift={0} />
    {[[260, 90, 1], [1540, -30, 1.25], [820, -330, 1.5], [1180, 60, 0.7]].map(([x, y, s], i) => <Cut key={i} d="M-120,30 Q-150,-14 -96,-26 Q-80,-76 -26,-58 Q10,-96 56,-58 Q112,-62 106,-20 Q150,-4 118,30z" fill="#fbf8ee" lift={8} transform={`translate(${x + Math.floor(t * 12) * 1.4} ${y}) scale(${s})`} />)}
    <Cut d={rect(-700, 180, 1000, 700)} fill="#c98f6b" lift={6} /><Cut d={rect(1560, 90, 1100, 800)} fill="#9d8fb5" lift={6} />
    {[...Array(12)].map((_, i) => <Cut key={i} d={rect(i < 5 ? -420 + i * 140 : 1620 + ((i - 5) % 4) * 140, i < 5 ? 270 : 180 + Math.floor((i - 5) / 4) * 190, 78, 104)} fill={rnd(i + 3) > 0.5 ? "#fbe9a8" : "#5c5f7c"} lift={4} />)}
    <Cut d={rect(400, 150, 1120, 710)} fill="#e8a25a" lift={10} /><Cut d={rect(376, 128, 1168, 42)} fill="#f4ead2" lift={8} />
    <Cut d={rect(500, 206, 920, 142, 14)} fill="#b8352b" lift={10} /><Cut d={rect(516, 222, 888, 110, 8)} fill="#c94438" lift={0} />
    <Letters x={960} y={310} size={96} fill="#fbf3de" lift={6}>{SHOW_NAME}</Letters>
    <Cut d={rect(560, 420, 520, 330)} fill="#f4ead2" lift={7} /><Cut d={rect(582, 442, 476, 286)} fill="#4b5f7a" lift={0} />
    <path d="M620,728 L720,442 H790 L690,728z" fill="#fff" opacity={0.13} />
    <Letters x={820} y={560} size={48} fill="#f2c53d">HAIRCUTS $9</Letters><Letters x={820} y={618} size={38} fill="#fbf3de">GOOD ONES $30</Letters>
    <Cut d="M540,392 H1100 L1130,452 H510z" fill="#3f8f89" lift={9} />{[0, 1, 2, 3].map((i) => <Cut key={i} d={`M${575 + i * 144},392 h68 l8,60 h-76z`} fill="#f4ead2" lift={0} />)}
    <Cut d={rect(1150, 420, 220, 440)} fill="#f4ead2" lift={7} /><Cut d={rect(1170, 440, 180, 420)} fill="#b8352b" lift={0} /><Cut d={rect(1194, 466, 132, 210, 6)} fill="#4b5f7a" lift={0} /><Cut d={oval(1334, 690, 11)} fill="#f2c53d" lift={3} />
    <g transform="translate(1450 470)"><Pole t={t} /></g>
    <Cut d={rect(-900, 852, 3800, 120)} fill="#d6cfc0" lift={0} />{[...Array(24)].map((_, i) => <path key={i} d={`M${-860 + i * 160},852 l-14,120`} stroke="#b8b0a2" strokeWidth={5} />)}
    <Cut d={rect(-900, 962, 3800, 22)} fill="#efe9db" lift={5} /><Cut d={rect(-900, 984, 3800, 1100)} fill="#66626f" lift={0} />
    {[...Array(15)].map((_, i) => <Cut key={i} d={rect(-880 + i * 260, 1130, 150, 20)} fill="#f2d873" lift={0} />)}
    {snow && <g><Cut d="M-900,856 Q-700,838 -500,852 T-100,850 T300,852 T700,848 T1100,852 T1500,848 T1900,852 T2300,848 T2900,852 V978 H-900z" fill="#fbf8ee" lift={0} /><Cut d="M370,134 Q500,104 700,118 T1100,112 T1550,134 L1540,146 H380z" fill="#fbf8ee" lift={4} /><Cut d="M536,398 Q700,374 860,384 T1104,398 L1100,408 H540z" fill="#fbf8ee" lift={4} /></g>}
    {children}
    {car && <g transform={`translate(${-260 + t * 620} ${1090 + (Math.floor(t * 8) % 2) * 4}) scale(1.9)`}>
      <Cut d="M-120,0 V-42 Q-116,-56 -84,-58 L-52,-100 H50 L84,-56 Q122,-52 122,-26 V0z" fill="#4d8fd6" lift={7} /><Cut d="M-44,-92 H-2 V-58 H-70z M8,-92 H44 L70,-58 H8z" fill="#dff2f5" lift={0} />
      <Cut d={oval(-68, 0, 25)} fill="#2e2a30" lift={0} /><Cut d={oval(-68, 0, 10)} fill="#c9ced6" lift={0} /><Cut d={oval(72, 0, 25)} fill="#2e2a30" lift={0} /><Cut d={oval(72, 0, 10)} fill="#c9ced6" lift={0} />
      <Cut d={oval(114, -30, 9)} fill="#fbe9a8" lift={0} />
    </g>}
    {snow && <Precip kind="snow" t={t} x={-300} y={-600} w={3100} h={2000} n={230} />}
  </g>
);
