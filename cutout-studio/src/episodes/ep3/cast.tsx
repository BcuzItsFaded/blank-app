import React from "react";
import { Spec } from "../../rig/Character";
import { Cut, Letters, oval, rect } from "../../rig/Paper";
import { DEZ, WALTER } from "../demo/cast";
import { VINCE, WALTER_WORK } from "../pilot/cast";

const INK = "#1d181d", GOLD = "#e8bf3a";
/** A plain blue ball cap, lettered in the show's own type. */
const CAP = "#28252d";
export const Cap: React.FC<{ turn: number }> = ({ turn }) => (
  <g>
    <Cut d="M-108,-60 C-114,-124 -66,-160 0,-160 C66,-160 114,-124 108,-60 Q0,-82 -108,-60z" fill={CAP} lift={6} />
    <path d={`M${turn * 24},-158 Q${turn * 54},-116 ${turn * 42},-76 M${-50 + turn * 10},-148 Q${-74 + turn * 14},-112 ${-73 + turn * 16},-72 M${50 + turn * 10},-148 Q${74 + turn * 14},-112 ${73 + turn * 16},-72`} stroke="#4a4652" strokeWidth={4} fill="none" />
    <Cut d={oval(turn * 12, -160, 10, 7)} fill={CAP} lift={3} />
    <Letters x={turn * 38} y={-92} size={56} fill="#fbf6e9" lift={3}>LA</Letters>
    <Cut d={`M${-106 + turn * 28},-65 Q${turn * 36},-92 ${106 + turn * 28},-65 L${115 + turn * 36},-54 Q${turn * 42},-74 ${-115 + turn * 36},-54z`} fill="#37333e" lift={7} />
  </g>
);
const BEARD = "#2c2224", JERSEY = "#2352b8", JACKET = "#26232b";
const HEAD = "M-106,-50 Q-100,-116 0,-118 Q100,-116 106,-50 L111,16 Q108,84 54,112 Q0,130 -54,112 Q-108,84 -111,16z";
const FADE = ["#e3b795", "#c99c7f", "#a67c67", "#7d5b4e", "#543c38", "#37292a"];
/** Drawn from Rasmid himself: number 3 on top with a line up and mid skin fade, full goatee, open black barber jacket over a blue jersey and white tee. He wears a black LA cap; flags.bare takes it off. */
export const RASMID: Spec = {
  id: "rasmid", seed: 83, skin: "#f3caa6", lid: "#d9a981", ear: "#e7b892",
  head: HEAD,
  brow: { fill: "#35282a", w: 62, h: 14 }, iris: "#5f371c", eyeGap: 42, eye: [34, 33], eyeY: -6, mouthY: 80, mouthScale: 0.8,
  nose: { d: "M-23,44 Q-27,28 -13,20 Q-9,8 0,8 Q9,8 13,20 Q27,28 23,44 Q0,53 -23,44z", fill: "#dfaa84" },
  body: "M-80,-226 Q0,-250 80,-226 L98,-62 Q0,-48 -98,-62z", bodyFill: JERSEY, shoulder: [82, -200], sleeve: JACKET, shortSleeve: JACKET, pants: "#6e6250", shoes: "#fbf6e9",
  hair: (p) => { const t = p.turn ?? 0; return <g>
    {/* mid skin fade: bare to the temple, then a shade darker every step up to the buzz */}
    <clipPath id="rasmid-head"><path d={HEAD} /></clipPath>
    <g clipPath="url(#rasmid-head)"><g transform={`translate(${t * 10} 0)`}>{[-1, 1].map((k) => FADE.map((c, i) => <path key={`${k}${i}`} d={`M${k * 130},${-22 - i * 9} L${k * (99 - i * 2.6)},${-22 - i * 9} L${k * (95.5 - i * 2.6)},${-32 - i * 9} L${k * 130},${-32 - i * 9}z`} fill={c} />))}</g></g>
    <g transform={`translate(${t * 10} 0)`}>{!p.flags?.bare ? <g transform="translate(0 -25)"><Cap turn={t} /></g> : <g>
      {/* a number 3 on top, lined up: straight across the front, square at the temples */}
      <Cut d="M-105,-66 L-105,-78 C-101,-116 -62,-130 0,-130 C62,-130 101,-116 105,-78 L105,-66 L83,-62 L80,-95 L-80,-95 L-83,-62z" fill="#2b2124" lift={3} />
      <path d={[...Array(110)].map((_, i) => { const x = -88 + ((i * 0.7549) % 1) * 176, top = 122 - 27 * (x / 100) ** 4, y = 98 + ((i * 0.5698) % 1) * (top - 102); return `M${x.toFixed(1)},${(-y).toFixed(1)} l${(x * 0.03).toFixed(1)},-3.5`; }).join(" ")} stroke="#5d4a49" strokeWidth={2.4} strokeLinecap="round" /></g>}</g></g>; },
  /* full goatee: a thick mustache that dips in the middle, joined to a heavy chin */
  face: () => <g><path fillRule="evenodd" d="M0,54 Q-28,40 -52,55 Q-67,72 -64,102 Q-50,134 0,138 Q50,134 64,102 Q67,72 52,55 Q28,40 0,54z M-37,80 Q-38,98 -20,103 Q0,100 20,103 Q38,98 37,80 Q34,69 0,68 Q-34,69 -37,80z" fill={BEARD} /><path d="M-46,64 l-8,10 M-55,84 l-3,12 M-44,110 l5,9 M-28,120 l4,9 M-8,124 l1,9 M12,124 l-1,9 M32,119 l-4,9 M47,108 l-5,9 M56,84 l3,12 M46,64 l8,10 M-22,54 l-6,8 M22,54 l6,8" stroke="#5d4a49" strokeWidth={2.6} strokeLinecap="round" /></g>,
  costume: () => <g>
    <Cut d="M-46,-238 Q0,-250 46,-238 L4,-164 L-4,-164z" fill="#fbf6e9" lift={0} /><path d="M-34,-226 Q0,-206 34,-226" fill="none" stroke="#d9d2c0" strokeWidth={4} />
    <path d="M-52,-236 L0,-154 L52,-236" fill="none" stroke={JERSEY} strokeWidth={18} strokeLinejoin="round" /><path d="M-50,-234 L0,-156 L50,-234" fill="none" stroke="#fbf6e9" strokeWidth={7} strokeLinejoin="round" />
    <Letters x={0} y={-100} size={41} fill="#fbf6e9" lift={3} rot={-5}>BCUZ</Letters><path d="M-40,-84 Q0,-96 42,-92" fill="none" stroke="#fbf6e9" strokeWidth={5} strokeLinecap="round" />
    {/* barber jacket, worn open */}
    {[-1, 1].map((k) => <g key={k} transform={`scale(${k} 1)`}><Cut d="M40,-240 Q62,-236 81,-226 L100,-60 Q78,-53 56,-52 L52,-150z" fill={JACKET} lift={5} /><Cut d="M34,-243 L54,-240 L76,-206 L62,-196 L70,-184 L51,-150z" fill="#3b3742" lift={3} /></g>)}
    <Cut d={rect(63, -134, 29, 34, 4)} fill="#3b3742" lift={2} /><g transform="translate(76 -134) rotate(6)"><Cut d={rect(-4, -20, 8, 24, 2)} fill="#c9ced6" lift={2} /></g>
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
