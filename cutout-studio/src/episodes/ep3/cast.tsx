import React from "react";
import { Spec } from "../../rig/Character";
import { Cut, Letters, oval, rect } from "../../rig/Paper";
import { DEZ, WALTER } from "../demo/cast";
import { VINCE, WALTER_WORK } from "../pilot/cast";

const BLUE = "#2467c9", INK = "#1d181d", GOLD = "#e8bf3a";
/** A plain blue ball cap, lettered in the show's own type. */
export const Cap: React.FC<{ turn: number }> = ({ turn }) => (
  <g>
    <Cut d="M-114,-58 C-124,-150 -70,-206 0,-206 C70,-206 124,-150 114,-58 Q0,-82 -114,-58z" fill={BLUE} lift={7} />
    <path d={`M${turn * 26},-204 Q${turn * 60},-140 ${turn * 44},-76 M${-56 + turn * 10},-186 Q${-82 + turn * 14},-130 ${-78 + turn * 16},-72 M${56 + turn * 10},-186 Q${82 + turn * 14},-130 ${78 + turn * 16},-72`} stroke="#1b51a3" strokeWidth={4} fill="none" />
    <Cut d={oval(turn * 14, -206, 13, 9)} fill={BLUE} lift={3} />
    <Letters x={turn * 42} y={-100} size={76} fill="#fbf6e9" lift={3}>LA</Letters>
    <Cut d={`M${-112 + turn * 34},-64 Q${turn * 40},-96 ${112 + turn * 34},-64 L${124 + turn * 46},-52 Q${turn * 48},-74 ${-124 + turn * 46},-52z`} fill="#1f58b0" lift={9} />
  </g>
);
export const RASMID: Spec = {
  id: "rasmid", seed: 83, skin: "#f4d0ad", lid: "#dcb08a", ear: "#e8c09c",
  head: "M-102,-70 Q-60,-114 0,-114 Q60,-114 102,-70 L112,20 Q100,96 44,118 Q0,126 -44,118 Q-100,96 -112,20z",
  brow: { fill: INK, w: 60, h: 14 }, iris: "#5a3418", eyeGap: 42, eye: [34, 36], eyeY: -6, mouthY: 80, mouthScale: 0.82,
  nose: { d: "M-17,42 Q-21,18 0,13 Q21,18 17,42 Q0,50 -17,42z", fill: "#e0b08a" },
  body: "M-78,-226 Q0,-250 78,-226 L95,-62 Q0,-48 -95,-62z", bodyFill: "#2b2830", shoulder: [80, -200], sleeve: "#2b2830", cuff: GOLD, pants: "#6e6250", shoes: "#fbf6e9",
  hair: (p) => { const t = p.turn ?? 0; return <g transform={`translate(${t * 10} 0)`}>
    {/* the fade: three strips, light at the bottom, black by the cap */}
    {[-1, 1].map((k) => <g key={k}><path d={`M${k * 110},4 L${k * 107},-26 L${k * 88},-26 L${k * 94},4z`} fill="#c79f82" /><path d={`M${k * 107},-24 L${k * 105},-46 L${k * 84},-46 L${k * 88},-24z`} fill="#86695c" /><path d={`M${k * 105},-44 L${k * 104},-78 L${k * 80},-78 L${k * 84},-44z`} fill={INK} /></g>)}
    {/* jaw line, sharp along the top edge */}
    <Cut d="M-112,12 L-98,8 L-88,56 Q-70,90 -34,100 L34,100 Q70,90 88,56 L98,8 L112,12 Q104,100 46,122 Q0,130 -46,122 Q-104,100 -112,12z" fill={INK} lift={2} />
    <Cap turn={t} /></g>; },
  face: () => <path fillRule="evenodd" d="M-54,56 Q-28,42 0,52 Q28,42 54,56 L54,100 Q40,126 0,128 Q-40,126 -54,100z M-39,76 Q-38,100 0,102 Q38,100 39,76 Q36,62 0,62 Q-36,62 -39,76z" fill={INK} />,
  costume: () => <g>
    <Cut d="M-30,-240 L0,-190 L30,-240z" fill="#fbf6e9" lift={0} /><Cut d="M-30,-242 L0,-192 L30,-242 L46,-230 L8,-172 L-8,-172 L-46,-230z" fill="#3b3742" lift={3} />
    <path d="M-30,-230 Q0,-140 30,-230" fill="none" stroke={GOLD} strokeWidth={8} strokeLinecap="round" />
    <Cut d={rect(-3, -172, 6, 112)} fill={GOLD} lift={0} />
    <Letters x={-36} y={-124} size={23} fill={GOLD} lift={2}>BCUZ</Letters>
    <Cut d={rect(24, -150, 48, 44, 5)} fill="#3b3742" lift={2} /><g transform="translate(40 -150) rotate(8)"><Cut d={rect(-5, -30, 10, 34, 3)} fill="#c9ced6" lift={2} /></g>
  </g>,
};

const Cape = WALTER.costume!;
const GINGER = "#e0752d";
/** Walter after Rasmid: short, clean, lined up. flags.lift raises the beanie off his head. */
export const WALTER_FRESH: Spec = { ...WALTER, hair: (p) => <g transform={`translate(${(p.turn ?? 0) * 10} 0)`}>
  {[-1, 1].map((k) => <g key={k}><path d={`M${k * 104},-6 L${k * 98},-40 L${k * 84},-40 L${k * 92},-6z`} fill="#eba877" /><path d={`M${k * 99},-38 L${k * 94},-84 L${k * 76},-84 L${k * 82},-38z`} fill="#d9803f" /></g>)}
  <Cut d="M-94,-70 L-98,-128 Q-60,-176 20,-172 Q96,-170 100,-122 L94,-70 L80,-78 Q0,-92 -80,-78z" fill={GINGER} lift={6} />
  <path d="M-70,-122 Q-10,-160 70,-142 M-60,-100 Q0,-128 76,-114" stroke="#f7b15a" strokeWidth={8} fill="none" strokeLinecap="round" /></g> };
export const WALTER_FRESH_OUT: Spec = { ...WALTER_WORK, hair: WALTER_FRESH.hair };

/** Dez with no comb and a crisp fade. flags.cape puts him in the chair. */
const freshTop: Spec["hair"] = (p) => <g transform={`translate(${(p.turn ?? 0) * 10} 0)`}>
  {[-1, 1].map((k) => <g key={k}><path d={`M${k * 114},-6 L${k * 113},-40 L${k * 92},-40 L${k * 98},-6z`} fill="#7a5038" /><path d={`M${k * 113},-38 L${k * 112},-92 L${k * 90},-92 L${k * 92},-38z`} fill="#4c3430" /></g>)}
  <Cut d="M-110,-76 L-116,-196 Q-114,-206 -104,-206 L104,-206 Q114,-206 116,-196 L110,-76 L94,-88 L-94,-88z" fill="#2c2027" lift={6} /><path d="M-92,-186 H40" stroke="#6b5560" strokeWidth={8} strokeLinecap="round" /></g>;
export const DEZ_CAPE: Spec = { ...DEZ, costume: Cape };
/** The same old hair, minus one passenger. */
export const DEZ_NOCOMB_CAPE: Spec = { ...DEZ_CAPE, hair: (p) => <g transform={`translate(${(p.turn ?? 0) * 10} 0)`}>
  <Cut d="M-114,-24 L-116,-100 L116,-100 L114,-24 Q106,-84 88,-90 L-88,-90 Q-106,-84 -114,-24z" fill="#5b3b2e" lift={2} /><Cut d="M-106,-74 L-122,-176 Q-120,-196 -96,-196 L34,-201 L42,-176 L86,-178 L92,-205 Q122,-204 122,-182 L108,-94 Q0,-102 -106,-94z" fill="#43313a" lift={6} /></g> };
export const DEZ_FRESH: Spec = { ...DEZ, hair: freshTop };
export const DEZ_FRESH_CAPE: Spec = { ...DEZ_FRESH, costume: Cape };
export const VINCE_FRESH: Spec = { ...VINCE, hair: (p) => <g transform={`translate(${(p.turn ?? 0) * 10} 0)`}>
  {[-1, 1].map((k) => <g key={k}><path d={`M${k * 110},0 L${k * 107},-32 L${k * 88},-32 L${k * 94},0z`} fill="#b18366" /><path d={`M${k * 107},-30 L${k * 104},-86 L${k * 82},-86 L${k * 88},-30z`} fill="#5f4540" /></g>)}
  <Cut d="M-104,-72 L-110,-120 C-104,-206 60,-236 118,-176 C140,-150 118,-104 104,-72 L86,-82 L-86,-82z" fill="#1b161c" lift={7} /><path d="M-84,-124 Q-30,-190 74,-176 M-60,-108 Q0,-154 90,-144" stroke="#7d7690" strokeWidth={8} fill="none" strokeLinecap="round" /></g> };
export const VINCE_FRESH_CAPE: Spec = { ...VINCE_FRESH, costume: Cape };

const Stash: React.FC<{ fill: string }> = ({ fill }) => <Cut d="M0,46 Q34,34 58,56 Q80,70 92,48 Q96,92 52,84 Q22,80 0,64 Q-22,80 -52,84 Q-96,92 -92,48 Q-80,70 -58,56 Q-34,34 0,46z" fill={fill} lift={6} />;
const Specs: React.FC = () => <g><path d="M-8,-8 h16" stroke={INK} strokeWidth={9} />{[-1, 1].map((k) => <Cut key={k} d={rect(k * 46 - 40, -40, 80, 60, 24)} fill={INK} lift={4} />)}<path d="M-70,-26 l22,0 M22,-26 l22,0" stroke="#fff" strokeOpacity={0.5} strokeWidth={7} strokeLinecap="round" /></g>;
/** Two normal strangers. */
export const DEZ_SPY: Spec = { ...DEZ, bodyFill: "#c9a878", sleeve: "#c9a878", cuff: "#9c7a4c", face: () => <g><Specs /><Stash fill="#e9e6e0" /></g>, costume: () => <Coat /> };
export const VINCE_SPY: Spec = { ...VINCE, bodyFill: "#c9a878", sleeve: "#c9a878", cuff: "#9c7a4c", face: () => <g><Specs /><Stash fill="#e0752d" /></g>, costume: () => <Coat /> };
const Coat: React.FC = () => <g><Cut d="M-34,-242 L0,-160 L34,-242 L64,-226 L12,-120 L-12,-120 L-64,-226z" fill="#b08d5a" lift={4} /><Cut d={rect(-88, -120, 176, 22, 4)} fill="#9c7a4c" lift={3} /><Cut d={rect(-16, -124, 32, 30, 4)} fill={GOLD} lift={2} /></g>;

export const Comb: React.FC = () => <Cut d="M-34,-20 h68 v18 h-5 v30 h-7 v-30 h-7 v30 h-7 v-30 h-7 v30 h-7 v-30 h-7 v30 h-7 v-30 h-7 v30 h-7z" fill="#ef6aa5" lift={4} />;
export const Suitcase: React.FC = () => <g><path d="M-20,-46 v-16 h40 v16" stroke="#5b3a22" strokeWidth={8} fill="none" /><Cut d={rect(-48, -48, 96, 64, 8)} fill="#a9714c" lift={5} /><Cut d={rect(-32, -48, 10, 64)} fill="#5b3a22" lift={0} /><Cut d={rect(22, -48, 10, 64)} fill="#5b3a22" lift={0} /></g>;
