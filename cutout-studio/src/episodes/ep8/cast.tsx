import React from "react";
import { Pose, Spec } from "../../rig/Character";
import { Cut, oval, rect } from "../../rig/Paper";
import { Pigeon, PigeonProps } from "../../rig/Pigeon";
import { WALTER } from "../demo/cast";
import { DEZ_FRESH, VINCE_FRESH } from "../ep3/cast";

const Cape = WALTER.costume!;
const shift = (p: Pose, node: React.ReactNode) => <g transform={`translate(${(p.turn ?? 0) * 10} 0)`}>{node}</g>;
/** The cut itself: tight sides, and a fringe you could hang a shelf on. */
export const EdgarTop: React.FC<{ fill: string; shine: string; fade: [string, string]; w?: number }> = ({ fill, shine, fade, w = 100 }) => <g>
  {[-1, 1].map((k) => <g key={k}><path d={`M${k * w},4 L${k * w},-36 L${k * (w - 18)},-36 L${k * (w - 12)},4z`} fill={fade[0]} /><path d={`M${k * w},-34 L${k * (w - 1)},-78 L${k * (w - 20)},-78 L${k * (w - 18)},-34z`} fill={fade[1]} /></g>)}
  <Cut d={`M${-w - 4},-62 L${-w - 8},-120 C${-w},-188 ${w},-188 ${w + 8},-120 L${w + 4},-62z`} fill={fill} lift={8} />
  <path d={[-80, -56, -32, -8, 16, 40, 64, 84].map((x, i) => `M${x},-68 V${-104 - (i % 3) * 14}`).join(" ")} stroke={shine} strokeWidth={5} strokeLinecap="round" /></g>;
const HAIR = "#1f1719", SHINE = "#4b3b40", FADE: [string, string] = ["#a9784f", "#5d4434"];
/** Same haircut, five weeks ago. */
const Grown: React.FC = () => <g><Cut d="M-108,20 C-132,-70 -112,-166 0,-170 C112,-166 132,-70 108,20 L92,14 L96,-50 L74,-38 L60,-56 L42,-34 L22,-54 L4,-38 L-18,-58 L-36,-32 L-58,-52 L-76,-36 L-96,-50 L-92,14z" fill={HAIR} lift={7} /><path d="M-60,-130 Q-76,-100 -72,-64 M0,-146 Q-6,-100 0,-64 M60,-130 Q76,-100 70,-66 M-10,-168 q-6,-22 -22,-24 M12,-168 q10,-18 24,-16" stroke={SHINE} strokeWidth={6} fill="none" strokeLinecap="round" /></g>;
/** Something else. */
const SidePart: React.FC = () => <g>{[-1, 1].map((k) => <g key={k}><path d={`M${k * 100},4 L${k * 100},-36 L${k * 82},-36 L${k * 88},4z`} fill={FADE[0]} /><path d={`M${k * 100},-34 L${k * 99},-92 L${k * 80},-92 L${k * 82},-34z`} fill={FADE[1]} /></g>)}
  <Cut d="M-100,-78 L-104,-108 Q-88,-132 -46,-134 L-40,-86z" fill={HAIR} lift={4} /><Cut d="M-46,-84 C-60,-190 20,-222 88,-196 C140,-172 124,-110 102,-72 Q40,-104 -46,-84z" fill={HAIR} lift={8} /><path d="M-28,-112 Q0,-180 78,-176 M0,-108 Q34,-150 96,-142" stroke={SHINE} strokeWidth={7} fill="none" strokeLinecap="round" /></g>;

/** flags.grown = needs a cut, flags.kev = has the Kevin. Otherwise: the Edgar. */
const teen = (id: string, seed: number, glasses = false): Spec => ({
  id, seed, skin: "#cf9668", lid: "#b27a4e", ear: "#c0875a",
  head: "M-100,-50 Q-94,-112 0,-112 Q94,-112 100,-50 L100,36 Q86,112 0,116 Q-86,112 -100,36z",
  brow: { fill: HAIR, w: 52, h: 11 }, iris: "#4a2c16", eyeGap: 41, eye: [33, 36], eyeY: 8, mouthY: 78,
  nose: { d: "M-18,38 Q-24,16 0,12 Q24,16 18,38 Q0,50 -18,38z", fill: "#b87f52" },
  body: "M-68,-230 Q0,-248 68,-230 L86,-62 Q0,-50 -86,-62z", bodyFill: "#3a3f4a", shoulder: [72, -202], sleeve: "#3a3f4a", cuff: "#2a2e37", pants: "#8b9099", shoes: "#fbf6e9",
  hair: (p) => shift(p, p.flags?.grown ? <Grown /> : p.flags?.kev ? <SidePart /> : <EdgarTop fill={HAIR} shine={SHINE} fade={FADE} />),
  face: glasses ? () => <g fill="none" stroke="#2c2833" strokeWidth={7}><rect x={-82} y={-28} width={76} height={70} rx={16} /><rect x={6} y={-28} width={76} height={70} rx={16} /><path d="M-6,2 h12" /></g> : undefined,
  costume: () => <g><Cut d="M-54,-240 Q0,-200 54,-240 Q60,-212 0,-186 Q-60,-212 -54,-240z" fill="#2a2e37" lift={4} /><path d="M-30,-214 Q0,-128 30,-214" fill="none" stroke="#d6dae2" strokeWidth={7} strokeDasharray="9 4" /><Cut d={oval(0, -166, 11)} fill="#d6dae2" lift={2} /></g>,
});
export const ED: Record<string, Spec> = { a: teen("ea", 151), b: teen("eb", 157), c: teen("ec", 163), k: teen("kevin", 167, true), e: teen("ee", 173) };
export const caped = (s: Spec): Spec => ({ ...s, costume: Cape });

/** The first one. */
export const DON: Spec = {
  id: "don", seed: 179, skin: "#b97f55", lid: "#9c6740", ear: "#a87048",
  head: "M-104,-44 Q-98,-112 0,-112 Q98,-112 104,-44 L108,40 Q92,116 0,120 Q-92,116 -108,40z",
  brow: { fill: "#e9e6e0", w: 60, h: 18 }, iris: "#4a2c16", eyeGap: 43, eye: [31, 32], eyeY: 6, mouthY: 90, mouthScale: 0.85,
  nose: { d: "M-25,44 Q-32,14 0,8 Q32,14 25,44 Q0,58 -25,44z", fill: "#a36b43" },
  body: "M-82,-228 Q0,-250 82,-228 L104,-58 Q0,-42 -104,-58z", bodyFill: "#fbf3de", shoulder: [88, -198], sleeve: "#fbf3de", shortSleeve: "#d8c9a4", pants: "#5a4636", shoes: "#3a2a20",
  hair: (p) => shift(p, <EdgarTop fill="#dcd9d2" shine="#ffffff" fade={["#a87c5c", "#a59a8e"]} w={106} />),
  face: () => <g><Cut d="M0,58 Q34,46 58,66 L66,98 Q50,82 30,80 Q12,80 0,72 Q-12,80 -30,80 Q-50,82 -66,98 L-58,66 Q-34,46 0,58z" fill="#efece5" lift={4} /><path d="M-86,24 q-10,10 -6,22 M86,24 q10,10 6,22" stroke="#9c6740" strokeWidth={5} fill="none" strokeLinecap="round" /></g>,
  costume: () => <g>{[-44, 44].map((x) => <path key={x} d={`M${x},-224 V-60 M${x - 12},-224 V-60`} stroke="#d8c9a4" strokeWidth={5} />)}<path d="M0,-234 V-54" stroke="#d8c9a4" strokeWidth={4} />{[-196, -156, -116, -76].map((y) => <circle key={y} cx={0} cy={y} r={5} fill="#b8a67c" />)}</g>,
};
export const DEZ_EDGAR: Spec = { ...DEZ_FRESH, hair: (p) => shift(p, <EdgarTop fill="#2c2027" shine="#6b5560" fade={["#7a5038", "#4c3430"]} w={110} />) };
export const VINCE_EDGAR: Spec = { ...VINCE_FRESH, hair: (p) => shift(p, <EdgarTop fill="#1b161c" shine="#7d7690" fade={["#b18366", "#5f4540"]} w={106} />) };
export const EdgarBird: React.FC<PigeonProps> = (p) => <g><Pigeon {...p} toupee={false} /><g transform={`translate(${p.x} ${p.y}) scale(${p.scale ?? 1})`}><g transform={`translate(${[0, 0, 7, 3, 0, 0, 0, 5][Math.floor(p.t * 5) % 8]} 0)`}><Cut d="M6,-107 L5,-126 C10,-150 54,-150 59,-126 L59,-107z" fill="#6b4226" lift={4} /><path d="M16,-111 v-14 M27,-111 v-18 M38,-111 v-14 M49,-111 v-16" stroke="#946240" strokeWidth={3} /></g></g></g>;

export const Ruler: React.FC = () => <g><Cut d={rect(-150, -15, 300, 30, 4)} fill="#f2d06b" lift={4} /><path d={[...Array(14)].map((_, i) => `M${-138 + i * 21},-15 v${i % 2 ? 9 : 15}`).join(" ")} stroke="#6b4b1c" strokeWidth={3} /></g>;
export const Level: React.FC<{ t: number }> = ({ t }) => <g><Cut d={rect(-160, -22, 320, 44, 6)} fill="#f2b632" lift={6} /><Cut d={rect(-42, -14, 84, 28, 14)} fill="#c6f06a" lift={0} /><circle cx={Math.sin(t * 6) * 16} cy={0} r={9} fill="#f7ffe0" stroke="#6e9a2a" strokeWidth={2} /><path d="M-16,-14 v28 M16,-14 v28" stroke="#2c2833" strokeWidth={3} /></g>;
