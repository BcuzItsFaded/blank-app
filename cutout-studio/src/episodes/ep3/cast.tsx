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
const BEARD = "#2c2224", TEE = "#1f1d23";
const GRAY = "#b9b2ad";
const HEAD2 = "M-100,-62 C-101,-132 -68,-157 0,-157 C68,-157 101,-132 100,-62 L110,18 Q112,82 58,112 Q0,134 -58,112 Q-112,82 -110,18z";
/** Short on top, flat and lined up, melting into a mid fade. */
/** Cropped short so it follows the skull: straight line-up high on the forehead, corners at the temples, a smooth mid fade, and the design shaved into his right side. */
const Buzz: React.FC<{ t: number }> = ({ t }) => <g>
  <clipPath id="h2"><path d={HEAD2} /></clipPath>
  <linearGradient id="fade2" gradientUnits="userSpaceOnUse" x1="0" y1="-100" x2="0" y2="-4"><stop offset="0" stopColor="#2a2021" /><stop offset="0.35" stopColor="#5a433e" stopOpacity={0.85} /><stop offset="0.7" stopColor="#8a6455" stopOpacity={0.4} /><stop offset="1" stopColor="#a67c67" stopOpacity={0} /></linearGradient>
  <g clipPath="url(#h2)"><g transform={`translate(${t * 10} 0)`}>
    {[-1, 1].map((k) => <path key={k} transform={`scale(${k} 1)`} d="M150,-100 H86 Q92,-52 98,-4 H150z" fill="url(#fade2)" />)}
    <path d="M-150,-200 H150 V-98 L91,-80 L80,-112 Q0,-121 -80,-112 L-91,-80 L-150,-98z" fill="#221a1b" />
    <path d={[...Array(120)].map((_, i) => { const x = -86 + ((i * 0.7549) % 1) * 172, y = 120 + ((i * 0.5698) % 1) * 36 - 24 * (x / 90) ** 4; return `M${x.toFixed(1)},${(-y).toFixed(1)} l${(x * 0.03).toFixed(1)},-4`; }).join(" ")} stroke="#574444" strokeWidth={2} strokeLinecap="round" />
    <g fill="none" stroke="#f3cfad" strokeLinecap="round" strokeLinejoin="round" opacity={0.9}><path d="M-88,-84 L-104,-66 Q-86,-68 -94,-52 Q-106,-40 -108,-50 Q-106,-58 -92,-40 L-110,-26" strokeWidth={2.8} /><path d="M-110,-80 Q-98,-70 -86,-68" strokeWidth={2} /></g>
  </g></g>
  {/* the bristle along the crown */}
  <path d={[...Array(27)].map((_, i) => { const a = (-142 + i * 4) * Math.PI / 180, x = Math.cos(a) * 112, y = -48 + Math.sin(a) * 109; return `M${x.toFixed(1)},${y.toFixed(1)} l${(Math.cos(a) * 6 + 1.5).toFixed(1)},${(Math.sin(a) * 6).toFixed(1)}`; }).join(" ")} transform={`translate(${t * 4} 0)`} stroke="#221a1b" strokeWidth={4} strokeLinecap="round" />
</g>;
/** Tan cap with a burgundy edge and a tricolor M drawn for the show. */
const TanCap: React.FC<{ turn: number }> = ({ turn }) => <g>
  <Cut d="M-108,-64 C-114,-132 -70,-168 0,-168 C70,-168 114,-132 108,-64 Q0,-88 -108,-64z" fill="#cdb594" lift={6} />
  <path d={`M${-52 + turn * 10},-156 Q${-76 + turn * 14},-120 ${-75 + turn * 16},-78 M${52 + turn * 10},-156 Q${76 + turn * 14},-120 ${75 + turn * 16},-78`} stroke="#b39c7c" strokeWidth={4} fill="none" />
  <Cut d={oval(turn * 12, -168, 10, 7)} fill="#8a2432" lift={3} />
  <g transform={`translate(${turn * 36} -94)`} fill="none" strokeLinejoin="round" strokeLinecap="round">{([["#8a2432", 25], ["#d8353f", 19], ["#fbf6e9", 12], ["#2f8f52", 5]] as const).map(([c, w]) => <path key={c} d="M-28,0 V-42 L0,-18 L28,-42 V0" stroke={c} strokeWidth={w} />)}</g>
  <Cut d={`M${-118 + turn * 28},-62 Q${turn * 36},-104 ${118 + turn * 28},-62 Q${turn * 40},-70 ${-118 + turn * 28},-62z`} fill="#b9b4ae" lift={7} />
  <path d={`M${-118 + turn * 28},-62 Q${turn * 36},-104 ${118 + turn * 28},-62`} fill="none" stroke="#8a2432" strokeWidth={9} strokeLinecap="round" />
</g>;
/** Drawn from Rasmid himself: tan cap over a mid fade, goatee going gray at the chin, plain black tee. flags.bare takes the cap off. Black FC jersey, gray jeans. */
export const RASMID: Spec = {
  id: "rasmid", openBrow: true, seed: 83, skin: "#f3caa6", lid: "#d9a981", ear: "#e7b892",
  head: HEAD2,
  brow: { fill: "#35282a", w: 62, h: 14 }, iris: "#5f371c", eyeGap: 42, eye: [34, 33], eyeY: -6, mouthY: 80, mouthScale: 0.8,
  nose: { d: "M-23,44 Q-27,28 -13,20 Q-9,8 0,8 Q9,8 13,20 Q27,28 23,44 Q0,53 -23,44z", fill: "#dfaa84" },
  body: "M-80,-226 Q0,-250 80,-226 L98,-62 Q0,-48 -98,-62z", bodyFill: TEE, shoulder: [82, -200], sleeve: TEE, shortSleeve: TEE, pants: "#b9b5ac", shoes: "#fbf6e9",
  hair: (p) => <g><Buzz t={p.turn ?? 0} />{!p.flags?.bare && <g transform={`translate(${(p.turn ?? 0) * 10} -26)`}><TanCap turn={p.turn ?? 0} /></g>}</g>,
  face: () => <g>
    <path fillRule="evenodd" d="M0,56 Q-26,46 -46,58 Q-58,76 -52,102 Q-40,130 0,133 Q40,130 52,102 Q58,76 46,58 Q26,46 0,56z M-36,76 Q-38,98 -18,104 Q0,101 18,104 Q38,98 36,76 Q34,68 0,67 Q-34,68 -36,76z" fill={BEARD} />
    <path d="M-30,114 Q0,106 30,114 Q22,132 0,133 Q-22,132 -30,114z" fill="#6f6764" />
    <path d="M-22,116 l3,10 M-12,112 l2,14 M-2,114 l0,15 M8,112 l-2,14 M18,116 l-3,10 M-30,108 l5,8 M30,108 l-5,8" stroke={GRAY} strokeWidth={2.6} strokeLinecap="round" /><path d="M-40,60 l-5,8 M-26,55 l-3,7 M-12,56 l-1,6 M13,56 l1,6 M27,55 l3,7 M40,60 l5,8" stroke="#8d8581" strokeWidth={2.4} strokeLinecap="round" /></g>,
  /* black button-up jersey with FC on the chest, white tee showing at the neck and hem */
  costume: () => <g>
    <Cut d="M-96,-80 Q0,-64 96,-80 L98,-58 Q0,-42 -98,-58z" fill="#fbfaf6" lift={2} />
    <Cut d="M-42,-238 Q0,-250 42,-238 Q32,-204 0,-202 Q-32,-204 -42,-238z" fill="#fbfaf6" lift={0} />
    <path d="M-44,-238 Q0,-178 44,-238" fill="none" stroke="#3a3842" strokeWidth={9} strokeLinecap="round" />
    <path d="M0,-207 V-70" stroke="#3a3842" strokeWidth={5} />
    {[-190, -160, -130, -100].map((y) => <Cut key={y} d={oval(0, y, 5)} fill="#55525e" lift={1} />)}
    <g transform="translate(36 -148)"><Letters x={-8} y={0} size={38} fill="#fbfaf6" lift={2}>F</Letters><Letters x={8} y={15} size={38} fill="#fbfaf6" lift={2}>C</Letters></g>
  </g>,
};
/** The same man in the yellow plaid flannel. */
export const RASMID_FLANNEL: Spec = { ...RASMID, id: "rasmid-flannel", bodyFill: "#232017", sleeve: "#232017", shortSleeve: undefined, cuff: "#b8942a", pants: "#3b4a66",
  costume: () => <g>
    <clipPath id="flannel"><path d={RASMID.body} /></clipPath>
    <g clipPath="url(#flannel)" stroke="#d9ae2b" fill="none">{[-72, -36, 36, 72].map((x) => <g key={x}><path d={`M${x},-260 V-40`} strokeWidth={9} opacity={0.75} /><path d={`M${x + 12},-260 V-40`} strokeWidth={2.5} /></g>)}{[-200, -160, -120, -80].map((y) => <g key={y}><path d={`M-110,${y} H110`} strokeWidth={9} opacity={0.6} /><path d={`M-110,${y + 12} H110`} strokeWidth={2.5} /></g>)}</g>
    <Cut d="M-34,-238 Q0,-248 34,-238 L0,-188z" fill="#17151b" lift={0} />
    {[-1, 1].map((k) => <g key={k} transform={`scale(${k} 1)`}><Cut d="M30,-242 L62,-232 L46,-196 L4,-184z" fill="#33301f" lift={4} /></g>)}
    <path d="M0,-186 V-62" stroke="#0f0e0a" strokeWidth={4} />
    {[-166, -132, -98].map((y) => <Cut key={y} d={oval(-9, y, 5)} fill="#6a6450" lift={1} />)}
  </g> };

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
