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
/** Cropped short so it follows the skull: straight line-up high on the forehead, corners at the temples, a smooth mid fade, and the design shaved into his right side. */
const Buzz: React.FC<{ t: number; design?: boolean; beard?: boolean }> = ({ t, design, beard }) => <g>
  <clipPath id="h2"><path d={HEAD2} /></clipPath>
  <linearGradient id="fade2" gradientUnits="userSpaceOnUse" x1="0" y1="-100" x2="0" y2="-18"><stop offset="0.04" stopColor="#221a1b" /><stop offset="0.3" stopColor="#4a3733" stopOpacity={0.82} /><stop offset="0.6" stopColor="#8a6455" stopOpacity={0.22} /><stop offset="1" stopColor="#a67c67" stopOpacity={0} /></linearGradient>
  <g clipPath="url(#h2)"><g transform={`translate(${t * 10} 0)`}>
    {[-1, 1].map((k) => <path key={k} transform={`scale(${k} 1)`} d="M150,-106 H75 L79,-84 Q92,-80 94,-60 Q97,-30 98,-4 H150z" fill="url(#fade2)" />)}
    <path d="M-150,-200 H150 V-98 H76 L74,-113 Q0,-118 -74,-113 L-76,-98 H-150z" fill="#221a1b" />
    <path d={[...Array(150)].map((_, i) => { const x = -88 + ((i * 0.618034) % 1) * 176, y = 119 + ((i * 0.754878) % 1) * 37 - 24 * (x / 90) ** 4; return `M${x.toFixed(1)},${(-y).toFixed(1)} l${(x * 0.045 + ((i * 7) % 5) * 0.4 - 0.8).toFixed(1)},${-4 - (i % 3)}`; }).join(" ")} stroke="#4c3b3b" strokeWidth={1.6} strokeLinecap="round" />
    {beard && <g>
      <linearGradient id="jaw2" gradientUnits="userSpaceOnUse" x1="0" y1="-8" x2="0" y2="40"><stop offset="0" stopColor="#4a3733" stopOpacity={0} /><stop offset="1" stopColor="#4a3733" stopOpacity={0.44} /></linearGradient>
      <path d="M-120,-6 H-98 Q-97,36 -82,66 Q-66,92 -40,84 L-36,112 H36 L40,84 Q66,92 82,66 Q97,36 98,-6 H120 V150 H-120z" fill="url(#jaw2)" />
      <path d={[...Array(230)].map((_, i) => { const u = ((i * 0.618034) % 1) * 2 - 1, v = (i * 0.754878) % 1, k = Math.sign(u), q = Math.abs(u), x = k * (q > 0.55 ? 110 - v * 15 - (1 - q) * 42 : 50 + q * 78 - v * 8), y = q > 0.55 ? 78 - (q - 0.55) * 170 + v * 8 : 92 + v * 34 - q * 34; return `M${x.toFixed(1)},${y.toFixed(1)} l${(-k * 2).toFixed(1)},5`; }).join(" ")} stroke="#2c2224" strokeWidth={1.7} strokeLinecap="round" opacity={0.75} />
    </g>}
    {design && <g fill="none" stroke="#f3cfad" strokeLinecap="round" strokeLinejoin="round" opacity={0.9}><path d="M-88,-84 L-104,-66 Q-86,-68 -94,-52 Q-106,-40 -108,-50 Q-106,-58 -92,-40 L-110,-26" strokeWidth={2.8} /><path d="M-110,-80 Q-98,-70 -86,-68" strokeWidth={2} /></g>}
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
/** Drawn from Rasmid himself: high line-up and clean fade, neat goatee, black barber jacket over a white tee. flags.cap puts the tan cap on; flags.design shaves in the side design. */
export const RASMID: Spec = {
  id: "rasmid", openBrow: true, seed: 83, skin: "#f3caa6", lid: "#d9a981", ear: "#e7b892",
  head: HEAD2,
  brow: { fill: "#35282a", w: 62, h: 14 }, iris: "#5f371c", eyeGap: 42, eye: [34, 33], eyeY: -6, mouthY: 80, mouthScale: 0.8,
  nose: { d: "M-23,44 Q-27,28 -13,20 Q-9,8 0,8 Q9,8 13,20 Q27,28 23,44 Q0,53 -23,44z", fill: "#dfaa84" },
  body: "M-80,-226 Q0,-250 80,-226 L98,-62 Q0,-48 -98,-62z", bodyFill: TEE, shoulder: [82, -200], sleeve: TEE, shortSleeve: TEE, pants: "#3b4a66", shoes: "#fbf6e9",
  hair: (p) => <g><Buzz t={p.turn ?? 0} design={!!p.flags?.design} beard={!!p.flags?.beard} />{!!p.flags?.cap && <g transform={`translate(${(p.turn ?? 0) * 10} -26)`}><TanCap turn={p.turn ?? 0} /></g>}</g>,
  face: () => <g>
    <path fillRule="evenodd" d="M0,58 Q-24,48 -43,59 Q-54,78 -47,101 Q-34,126 0,129 Q34,126 47,101 Q54,78 43,59 Q24,48 0,58z M-37,76 Q-39,101 -18,108 Q0,104 18,108 Q39,101 37,76 Q35,68 0,67 Q-35,68 -37,76z" fill={BEARD} />
    <path d="M-9,105 Q0,102 9,105 L0,118z" fill={BEARD} />
    <path d="M-24,118 l3,6 M-12,119 l1,8 M12,119 l-1,8 M24,118 l-3,6 M-30,59 l-3,6 M30,59 l3,6" stroke={GRAY} strokeWidth={2.2} strokeLinecap="round" /></g>,
  /* black barber jacket, gray collar, white tee, his barber name on the chest */
  costume: () => <g>
    <Cut d="M-46,-238 Q0,-250 46,-238 Q36,-188 0,-180 Q-36,-188 -46,-238z" fill="#fbfaf6" lift={0} /><path d="M-30,-226 Q0,-204 30,-226" fill="none" stroke="#d9d6cc" strokeWidth={4} />
    <path d="M-56,-238 Q-40,-184 0,-160 Q40,-184 56,-238" fill="none" stroke="#9a9ca4" strokeWidth={18} strokeLinecap="round" />
    <path d="M0,-160 Q10,-118 6,-60" fill="none" stroke="#9a9ca4" strokeWidth={4} />
    <g transform="translate(-37 -120) rotate(-9)"><path d={oval(0, -5, 36, 15)} fill="#fff" opacity={0.3} />{[[-34, -18, 4], [-26, -24, 2.5], [30, -19, 3], [36, -12, 2], [-36, 10, 3], [22, 13, 2.5], [-8, 15, 2]].map(([x, y, q]) => <circle key={x} cx={x} cy={y} r={q} fill="#fff" opacity={0.3} />)}<Letters x={0} y={1} size={27} fill="#fbfaf6" lift={2}>Bcuz</Letters><path d="M-27,9 Q0,5 28,3" fill="none" stroke="#fbfaf6" strokeWidth={3} strokeLinecap="round" /></g>
  </g>,
};
const fuller: Spec["hair"] = (p) => RASMID.hair!({ ...p, flags: { ...p.flags, beard: true } });
/** The black FC jersey and ripped gray jeans. */
export const RASMID_JERSEY: Spec = { ...RASMID, id: "rasmid-jersey", pants: "url(#ripped)", hair: fuller,
  costume: () => <g>
    <pattern id="ripped" patternUnits="userSpaceOnUse" width={60} height={60}><rect width={60} height={60} fill="#b9b5ac" /><path d="M10,10 h20 l-3,5 h-15z M32,30 h18 l-2,5 h-14z M8,46 h16 l-3,4 h-11z" fill="#f3e6d6" stroke="#8d8981" strokeWidth={1.5} /></pattern>
    <Cut d="M-96,-80 Q0,-64 96,-80 L98,-58 Q0,-42 -98,-58z" fill="#fbfaf6" lift={2} />
    <Cut d="M-42,-238 Q0,-250 42,-238 Q32,-204 0,-202 Q-32,-204 -42,-238z" fill="#fbfaf6" lift={0} />
    <path d="M-44,-238 Q0,-178 44,-238" fill="none" stroke="#3a3842" strokeWidth={9} strokeLinecap="round" />
    <path d="M0,-207 V-70" stroke="#3a3842" strokeWidth={5} />
    {[-190, -160, -130, -100].map((y) => <Cut key={y} d={oval(0, y, 5)} fill="#55525e" lift={1} />)}
    <g transform="translate(36 -148)"><Letters x={-8} y={0} size={38} fill="#fbfaf6" lift={2}>F</Letters><Letters x={8} y={15} size={38} fill="#fbfaf6" lift={2}>C</Letters></g>
  </g>,
};
/** The same man in the yellow plaid flannel. */
export const RASMID_FLANNEL: Spec = { ...RASMID, id: "rasmid-flannel", bodyFill: "#232017", sleeve: "url(#flannel3)", shortSleeve: undefined, hair: fuller, cuff: "#b8942a", pants: "#3b4a66",
  costume: () => <g>
    <pattern id="flannel3" patternUnits="userSpaceOnUse" width={36} height={40}><rect width={36} height={40} fill="#232017" /><path d="M10,0 V40" stroke="#d9ae2b" strokeWidth={9} opacity={0.75} /><path d="M22,0 V40 M0,26 H36" stroke="#d9ae2b" strokeWidth={2.5} /><path d="M0,14 H36" stroke="#d9ae2b" strokeWidth={9} opacity={0.6} /></pattern>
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

/** The sketch-art look: tan cap, round red shades, orange coat over a black tee. */
export const RASMID_ART: Spec = { ...RASMID, id: "rasmid-art", bodyFill: "#e8701f", sleeve: "#e8701f", shortSleeve: undefined, cuff: "#c9581a", pants: "#24222a",
  hair: (p) => <g>
    {RASMID.hair!({ ...p, flags: { ...p.flags, cap: true } })}
    <g transform={`translate(${(p.turn ?? 0) * 45} -2)`}>
      <path d="M-9,-8 Q0,-20 9,-8 M-85,-10 L-108,-16 M85,-10 L108,-16" fill="none" stroke="#c9c4bc" strokeWidth={6} strokeLinecap="round" />
      {[-47, 47].map((x) => <g key={x}><circle cx={x} cy={0} r={41} fill="#8f1118" stroke="#d8d3ca" strokeWidth={6} /><path d={`M${x - 37},8 Q${x},26 ${x + 37},4 Q${x + 28},38 ${x},39 Q${x - 28},38 ${x - 37},8z`} fill="#4d060c" /><path d={`M${x - 24},-18 Q${x - 8},-34 ${x + 14},-30`} fill="none" stroke="#ff9d9d" strokeWidth={8} strokeLinecap="round" /></g>)}
    </g></g>,
  costume: () => <g>
    <Cut d="M-46,-238 Q0,-250 46,-238 L30,-62 L-30,-62z" fill="#1c1a20" lift={0} /><path d="M-34,-228 Q0,-200 34,-228" fill="none" stroke="#3a3842" strokeWidth={8} strokeLinecap="round" />
    {[-1, 1].map((k) => <g key={k} transform={`scale(${k} 1)`}><Cut d="M44,-240 L84,-226 L70,-196 L92,-186 L34,-110 L30,-176z" fill="#f4842f" lift={5} /></g>)}
    <path d="M62,-96 l3,4 M-66,-130 l5,2 M48,-150 l2,2" stroke="#fbfaf6" strokeWidth={5} strokeLinecap="round" /><path d="M-80,-92 Q-20,-120 40,-96 Q70,-80 20,-70" fill="none" stroke="#b81f1f" strokeWidth={3} />
  </g> };

/** Black zip-up barber jacket with a barber pole and scissors stitched on the chest; fuller beard. */
export const RASMID_ZIP: Spec = { ...RASMID, id: "rasmid-zip", bodyFill: "#23262e", sleeve: "#23262e", shortSleeve: "#23262e", hair: fuller,
  costume: () => <g>
    <Cut d="M-26,-238 H26 L2,-172z" fill="#7a4a3c" lift={0} />
    {[-1, 1].map((k) => <g key={k} transform={`scale(${k} 1)`}><Cut d="M26,-242 L58,-236 L48,-204 L4,-166 L2,-180z" fill="#2f333d" lift={4} /></g>)}
    <path d="M0,-170 V-58" stroke="#0d0e12" strokeWidth={8} /><path d="M0,-170 V-58" stroke="#8b8f99" strokeWidth={4} strokeDasharray="3 3" /><Cut d={rect(-4, -168, 8, 17, 3)} fill="#b9bcc4" lift={2} />
    <g transform="translate(-33 -126)">
      <path d="M-4,-24 A24,24 0 1 1 -4,22" fill="none" stroke="#e9e0cb" strokeWidth={3.5} strokeLinecap="round" />
      <clipPath id="zpole"><path d={rect(-15, -17, 12, 34, 2)} /></clipPath><path d={rect(-15, -17, 12, 34, 2)} fill="#fbfaf6" />
      <g clipPath="url(#zpole)" strokeWidth={4}>{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M-18,${-12 + i * 9} l18,-9`} stroke={i % 2 ? "#3558a8" : "#c8323c"} />)}</g>
      <path d="M-18,-19 H0 M-18,19 H0" stroke="#e9e0cb" strokeWidth={5} strokeLinecap="round" /><path d={oval(-9, -26, 6)} fill="#e9e0cb" />
      <path d="M5,-3 L21,-11 M5,-10 L21,-2" stroke="#e9e0cb" strokeWidth={2.6} strokeLinecap="round" /><path d={oval(3, -12, 3.2) + oval(3, 0, 3.2)} fill="none" stroke="#e9e0cb" strokeWidth={2.2} />
    </g>
  </g> };
/** Brown plaid overshirt over a brown turtleneck; fuller beard. */
export const RASMID_PLAID: Spec = { ...RASMID, id: "rasmid-plaid", bodyFill: "#5d5148", sleeve: "#5d5148", shortSleeve: undefined, cuff: "#40372f", pants: "#2a2a31", hair: fuller,
  costume: () => <g>
    <clipPath id="plaid2"><path d={RASMID.body} /></clipPath>
    <g clipPath="url(#plaid2)" fill="none">{[-74, -40, 40, 74].map((x) => <g key={x}><path d={`M${x},-260 V-40`} stroke="#221e1c" strokeWidth={15} opacity={0.6} /><path d={`M${x + 14},-260 V-40`} stroke="#a39179" strokeWidth={2.2} strokeDasharray="4 2" /></g>)}{[-196, -148, -100].map((y) => <g key={y}><path d={`M-110,${y} H110`} stroke="#221e1c" strokeWidth={15} opacity={0.5} /><path d={`M-110,${y + 15} H110`} stroke="#a39179" strokeWidth={2.2} strokeDasharray="4 2" /></g>)}</g>
    <Cut d="M-40,-238 H40 L4,-118z" fill="#5a4138" lift={0} />
    <Cut d="M-44,-240 H44 L38,-194 Q0,-180 -38,-194z" fill="#6b4e43" lift={3} /><path d={[...Array(13)].map((_, i) => `M${-33 + i * 5.5},-216 V${-192 + Math.abs(i - 6) * -0.6}`).join(" ")} stroke="#4c362e" strokeWidth={1.8} />
    {[-1, 1].map((k) => <g key={k} transform={`scale(${k} 1)`}><Cut d="M42,-242 L74,-230 L66,-188 L38,-178 L4,-116 L2,-128z" fill="#463d37" lift={4} /></g>)}
    <path d="M3,-118 V-58" stroke="#2a2420" strokeWidth={4} />
  </g> };
