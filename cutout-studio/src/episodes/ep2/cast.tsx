import React from "react";
import { Spec } from "../../rig/Character";
import { Cut, Letters, oval, rect } from "../../rig/Paper";
import { TOUPEE } from "../../rig/Pigeon";
import { Beanie } from "../../rig/props";
import { DEZ, GUS, WALTER } from "../demo/cast";
import { VINCE, WALTER_WORK } from "../pilot/cast";

/** The sweeping apron. Nobody looks good in it. */
export const Apron: React.FC<{ tag: string }> = ({ tag }) => (
  <g>
    <path d="M-40,-232 L-34,-196 M40,-232 L34,-196" stroke="#d94f8e" strokeWidth={10} />
    <Cut d="M-46,-204 Q0,-190 46,-204 L56,-150 L88,-132 L92,-46 Q0,-28 -92,-46 L-88,-132 L-56,-150z" fill="#ef6aa5" lift={6} />
    <path d="M-92,-52 q15,16 30,4 q15,16 31,5 q15,15 31,4 q15,14 31,-4 q15,10 31,-5 q15,6 30,-4" fill="none" stroke="#fbf3de" strokeWidth={9} strokeLinecap="round" />
    <Cut d={rect(-44, -176, 88, 36, 5)} fill="#fbf6e9" lift={3} /><Letters x={0} y={-150} size={tag.length > 9 ? 18 : tag.length > 6 ? 21 : 25} fill="#b8352b" lift={0}>{tag}</Letters>
  </g>
);
export const VINCE_APRON: Spec = { ...VINCE, costume: () => <Apron tag="NEW GUY" /> };
export const DEZ_APRON: Spec = { ...DEZ, costume: () => <Apron tag="NEWER GUY" /> };

const GOLD = "#e0752d";
/** Walter after Vince. flags.hat drops the beanie on top, as before. */
const rich: Spec["hair"] = (p) => (
  <g transform={`translate(${(p.turn ?? 0) * 10} 0)`}>
    <Cut d="M-108,18 L-108,-84 L108,-84 L108,18 Q102,-52 78,-66 L-78,-66 Q-102,-52 -108,18z" fill="#c96524" lift={2} />
    <Cut d="M-108,-66 C-164,-150 -90,-250 30,-236 C140,-236 178,-150 128,-108 C104,-86 116,-74 104,-62 Q0,-96 -108,-66z" fill={GOLD} lift={8} />
    <path d="M-92,-126 Q-40,-206 60,-200 M-62,-106 Q0,-160 92,-150" stroke="#f7b15a" strokeWidth={11} fill="none" strokeLinecap="round" />
    {typeof p.flags?.hat === "number" && <g transform={`translate(0 ${-104 + p.flags.hat})`}><Beanie t={Number(p.flags.hatT ?? 0)} /></g>}
  </g>
);
export const WALTER_CHAIR_RICH: Spec = { ...WALTER, hair: rich };
export const WALTER_RICH: Spec = { ...WALTER_WORK, hair: rich };

export const HAIRS = ["M-14,-102 q-14,-30 -32,-32", "M2,-106 q-2,-34 8,-52", "M18,-102 q12,-28 32,-28"];
/** Gus and his three hairs. flags.n = how many are left, flags.wig = height of a falling toupee. */
export const GUS_BATTLE: Spec = {
  ...GUS, costume: WALTER.costume,
  hair: (p) => <g transform={`translate(${(p.turn ?? 0) * 10} 0)`}>
    {[1, 0, 2].slice(0, Number(p.flags?.n ?? 3)).map((i) => <path key={i} d={HAIRS[i]} fill="none" stroke="#fbf6e9" strokeWidth={8} strokeLinecap="round" />)}
    {typeof p.flags?.wig === "number" && <g transform={`translate(0 ${-100 + p.flags.wig}) scale(1.35)`}><Cut d={TOUPEE} fill="#6b4226" lift={6} /></g>}
  </g>,
};
export const GUS_RUN: Spec = { ...GUS_BATTLE, costume: GUS.costume };

export const Broom: React.FC = () => (
  <g><Cut d={rect(-7, -190, 14, 330, 5)} fill="#c98f63" lift={4} /><Cut d={rect(-34, 128, 68, 22, 5)} fill="#d8402f" lift={4} /><Cut d="M-34,150 L34,150 L52,206 L30,200 L14,208 L0,200 L-16,208 L-30,200 L-52,206z" fill="#f2c53d" lift={4} /></g>
);
export const Scissors: React.FC<{ open: boolean }> = ({ open }) => (
  <g>{[-1, 1].map((k) => <g key={k} transform={`rotate(${k * (open ? 20 : 5)})`}><Cut d="M-6,0 L-9,-92 Q0,-112 9,-92 L6,0z" fill="#c9ced6" lift={3} /><path d={oval(k * -13, 26, 14, 19)} fill="none" stroke="#e8bf3a" strokeWidth={8} /></g>)}</g>
);
export const Sandwich: React.FC = () => (
  <g><Cut d="M-62,10 Q-62,-44 0,-46 Q62,-44 62,10z" fill="#d9a05a" lift={5} /><Cut d="M-70,8 q12,20 24,2 q12,20 24,2 q12,20 24,2 q12,20 24,2 q12,18 26,-2 l0,12 h-122z" fill="#6cc04a" lift={2} /><Cut d={rect(-62, 22, 124, 14, 4)} fill="#d8402f" lift={2} /><Cut d={rect(-60, 34, 120, 24, 10)} fill="#d9a05a" lift={4} /></g>
);
export const MovingBox: React.FC = () => (
  <g><Cut d="M-112,-76 L-140,-116 L-24,-108 L0,-76z" fill="#b98550" lift={4} /><Cut d="M112,-76 L140,-116 L24,-108 L0,-76z" fill="#b98550" lift={4} /><Cut d={rect(-112, -78, 224, 150, 4)} fill="#cf9c63" lift={8} /><Cut d={rect(-16, -78, 32, 150)} fill="#e3bd8a" lift={0} /><Letters x={0} y={22} size={54} fill="#5b3a22" lift={0} rot={-4}>VINCE</Letters></g>
);
export const Trophy: React.FC = () => <g><Cut d="M-26,-60 H26 Q26,-14 0,-10 Q-26,-14 -26,-60z" fill="#f2c53d" lift={4} /><path d="M-26,-50 q-22,4 -6,26 M26,-50 q22,4 6,26" stroke="#f2c53d" strokeWidth={7} fill="none" /><Cut d={rect(-6, -12, 12, 18)} fill="#e0ad2a" lift={2} /><Cut d={rect(-22, 4, 44, 16, 3)} fill="#5b3a22" lift={3} /></g>;
export const Sparkle: React.FC<{ x: number; y: number; s: number; r?: number }> = ({ x, y, s, r = 0 }) => <Cut d="M0,-34 L7,-7 L34,0 L7,7 L0,34 L-7,7 L-34,0 L-7,-7z" fill="#fff" transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} />;
