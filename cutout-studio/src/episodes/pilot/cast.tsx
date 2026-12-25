import React from "react";
import { Spec } from "../../rig/Character";
import { Cut, Letters, oval, rect } from "../../rig/Paper";
import { TOUPEE } from "../../rig/Pigeon";
import { Tuft } from "../../rig/props";
import { DEZ, GUS, WALTER } from "../demo/cast";

const nose = (fill: string, s = 1) => ({ d: `M${-19 * s},38 Q${-24 * s},14 0,10 Q${24 * s},14 ${19 * s},38 Q0,48 ${-19 * s},38z`, fill });
const Collar: React.FC<{ fill: string; tie?: string }> = ({ fill, tie }) => (
  <g><Cut d="M-34,-238 L0,-168 L34,-238z" fill={fill} lift={2} />{tie && <Cut d="M-10,-228 L10,-228 L17,-150 L0,-128 L-17,-150z" fill={tie} lift={3} />}</g>
);

/** Snow-day Dez: loud holiday shirt, in July, in a blizzard. */
export const DEZ_SHIRT: Spec = {
  ...DEZ, bodyFill: "#e0483e", sleeve: "#e0483e", cuff: "#f2c53d", pants: "#d9b98a", shoes: "#7a4a2e",
  costume: () => (
    <g>
      <Cut d="M-30,-242 L0,-196 L30,-242 L44,-230 L6,-176 L-6,-176 L-44,-230z" fill="#f2c53d" lift={3} />
      {[[-56, -190], [50, -178], [-30, -130], [66, -112], [-72, -92], [18, -88]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}>{[0, 72, 144, 216, 288].map((a) => <path key={a} d={oval(0, -11, 7, 10)} transform={`rotate(${a})`} fill={i % 2 ? "#fbf3de" : "#f2c53d"} />)}<circle r={5} fill="#2f9c95" /></g>)}
    </g>
  ),
};
export const WALTER_WORK: Spec = {
  ...WALTER, bodyFill: "#cfe0ea", sleeve: "#cfe0ea", cuff: "#fbf6e9",
  costume: () => <g><Collar fill="#fbf6e9" tie="#3f7fd0" /><Cut d={rect(26, -166, 40, 34, 4)} fill="#bcd0dc" lift={2} /></g>,
};
export const VINCE: Spec = {
  id: "vince", seed: 31, skin: "#dba47c", lid: "#c08860", ear: "#cc946c",
  head: "M-98,-70 Q-60,-114 0,-114 Q60,-114 98,-70 L112,20 Q84,104 0,122 Q-84,104 -112,20z",
  brow: { fill: "#1b161c", w: 60, h: 12 }, iris: "#6a7a2e", eyeGap: 41, eye: [33, 34], eyeY: -10, mouthY: 78, nose: nose("#c58760", 0.8),
  body: "M-76,-226 Q0,-250 76,-226 L92,-62 Q0,-48 -92,-62z", bodyFill: "#fbf6e9", shoulder: [80, -200], sleeve: "#fbf6e9", cuff: "#c9a53a", pants: "#25212b", shoes: "#8c2f2a",
  hair: (p) => <g transform={`translate(${(p.turn ?? 0) * 10} 0)`}>
    <Cut d="M-112,0 L-108,-90 L108,-90 L112,0 Q104,-60 80,-72 L-80,-72 Q-104,-60 -112,0z" fill="#1b161c" lift={2} />
    <Cut d="M-108,-70 C-150,-150 -60,-216 30,-204 C120,-206 160,-140 122,-108 C96,-88 110,-76 104,-66 Q0,-98 -108,-70z" fill="#1b161c" lift={7} />
    <path d="M-84,-126 Q-30,-180 50,-172 M-50,-112 Q0,-146 70,-138" stroke="#5b5566" strokeWidth={8} fill="none" strokeLinecap="round" /></g>,
  face: () => <Cut d="M0,52 Q22,44 46,58 L58,48 Q50,70 24,66 Q8,64 0,58 Q-8,64 -24,66 Q-50,70 -58,48 L-46,58 Q-22,44 0,52z" fill="#1b161c" lift={2} />,
  costume: () => <g>
    <Cut d="M-78,-226 L-30,-238 L-8,-120 L-8,-56 Q-60,-54 -92,-62z" fill="#25212b" lift={3} /><Cut d="M78,-226 L30,-238 L8,-120 L8,-56 Q60,-54 92,-62z" fill="#25212b" lift={3} />
    <path d="M-34,-232 Q0,-150 34,-232" fill="none" stroke="#e8bf3a" strokeWidth={9} strokeLinecap="round" /><Cut d={oval(0, -182, 13)} fill="#e8bf3a" lift={3} /></g>,
};
export const MOM: Spec = {
  id: "mom", seed: 41, skin: "#cf9570", lid: "#8f5fa8", lowLid: "#b97c58", ear: "#c08560",
  head: "M-104,-40 Q-100,-112 0,-112 Q100,-112 104,-40 Q112,60 60,100 Q0,124 -60,100 Q-112,60 -104,-40z",
  brow: { fill: "#3c1f33", w: 56, h: 11 }, iris: "#7a4a24", eyeGap: 42, eye: [34, 39], eyeY: -8, mouthY: 70, nose: nose("#b97c58", 0.7),
  body: "M-72,-226 Q0,-248 72,-226 L112,-56 Q0,-40 -112,-56z", bodyFill: "#d99a2b", shoulder: [76, -198], sleeve: "#d99a2b", cuff: "#8c2f4a", pants: "#3a3550", shoes: "#8c2f4a",
  behindHead: () => <Cut d="M-128,70 C-170,-70 -120,-168 0,-168 C120,-168 170,-70 128,70 Q0,120 -128,70z" fill="#4a2540" lift={6} />,
  hair: (p) => <g transform={`translate(${(p.turn ?? 0) * 10} 0)`}><Cut d="M-120,52 C-140,-60 -112,-160 10,-158 C120,-154 140,-60 120,52 L98,44 Q108,-40 72,-72 Q0,-30 -84,-66 Q-108,-40 -98,44z" fill="#4a2540" lift={6} />
    <Cut d={oval(-112, 66, 13)} fill="#f2c53d" lift={3} /><Cut d={oval(112, 66, 13)} fill="#f2c53d" lift={3} /></g>,
  costume: () => <g><Cut d="M-40,-238 L0,-176 L40,-238 L62,-222 L10,-140 L-10,-140 L-62,-222z" fill="#8c2f4a" lift={3} />{[-120, -88].map((y) => <Cut key={y} d={oval(0, y, 8)} fill="#8c2f4a" lift={2} />)}</g>,
};
const ROLL = "#a86a35";
export const KID: Spec = {
  id: "kid", seed: 53, skin: "#dba27c", lid: "#c48a64", ear: "#cd9069",
  head: "M-116,-10 Q-116,-112 0,-112 Q116,-112 116,-10 Q118,108 0,110 Q-118,108 -116,-10z",
  brow: { fill: "#6d4322", w: 48, h: 13 }, iris: "#3d8fb0", eyeGap: 45, eye: [40, 45], eyeY: -4, mouthY: 74, nose: nose("#c98560", 0.65),
  body: "M-66,-226 Q0,-244 66,-226 L84,-62 Q0,-50 -84,-62z", bodyFill: "#4fa84a", shoulder: [72, -200], sleeve: "#4fa84a", cuff: "#fbf3de", pants: "#3b6fb5", shoes: "#d8402f",
  hair: (p) => <g transform={`translate(${(p.turn ?? 0) * 10} 0)`}>{p.flags?.roll ? <g>
    <Cut d="M-116,-30 C-160,-90 -130,-210 0,-214 C130,-210 160,-90 116,-30 Q60,-70 0,-68 Q-60,-70 -116,-30z" fill="#c98a4a" lift={8} />
    <path d="M-104,-54 C-138,-130 -76,-196 4,-192 C88,-188 116,-118 74,-88 C36,-62 -44,-70 -58,-112 C-66,-150 -14,-168 22,-152 C48,-138 34,-108 6,-110 C-12,-112 -16,-126 -4,-132" fill="none" stroke={ROLL} strokeWidth={17} strokeLinecap="round" />
    <Cut d="M-92,-166 C-60,-218 60,-222 96,-162 C102,-136 82,-134 78,-156 C70,-120 52,-128 50,-164 C36,-150 24,-176 0,-172 C-22,-178 -30,-126 -46,-142 C-52,-168 -62,-170 -70,-150 C-80,-130 -100,-142 -92,-166z" fill="#fdf8ec" lift={3} /></g>
    : <Cut d="M-118,-16 C-142,-90 -110,-130 -92,-124 L-84,-164 L-50,-134 L-22,-180 L10,-138 L50,-174 L62,-130 L100,-142 C124,-110 134,-60 118,-16 C108,-60 84,-72 60,-62 L40,-84 L10,-58 L-20,-82 L-48,-56 C-90,-74 -110,-52 -118,-16z" fill={ROLL} lift={6} />}</g>,
  face: () => <g fill="#c07a50">{[[-62, 40], [-50, 50], [-72, 52], [62, 40], [50, 50], [72, 52]].map(([x, y]) => <circle key={`${x}`} cx={x} cy={y} r={4} />)}</g>,
  costume: (p) => p.flags?.cape ? WALTER.costume!(p) : <g>{[-190, -150, -110].map((y) => <path key={y} d={rect(-74, y, 148, 16)} fill="#fbf3de" />)}</g>,
};
export const INSPECTOR: Spec = {
  id: "insp", seed: 67, skin: "#f1cdb0", lid: "#d9ae8e", ear: "#e3b896",
  head: "M-88,-70 Q-84,-124 0,-124 Q84,-124 88,-70 L98,50 Q84,116 0,118 Q-84,116 -98,50z",
  brow: { fill: "#6b4226", w: 50, h: 12 }, iris: "#5a6b7a", eyeGap: 38, eye: [29, 32], eyeY: -10, mouthY: 78, nose: { d: "M-15,46 Q-20,0 0,-4 Q20,0 17,46 Q0,58 -15,46z", fill: "#dfa988" },
  body: "M-70,-226 Q0,-246 70,-226 L84,-62 Q0,-50 -84,-62z", bodyFill: "#66707e", shoulder: [74, -200], sleeve: "#66707e", cuff: "#fbf6e9", pants: "#4c5460", shoes: "#25212b",
  hair: (p) => p.flags?.bald ? <g><path d="M-30,-116 q-4,-16 -14,-18 M0,-120 q2,-16 -4,-24 M30,-116 q4,-14 14,-16" stroke="#6b4226" strokeWidth={4} fill="none" strokeLinecap="round" /><path d="M-54,-82 Q-30,-104 0,-104" stroke="#fff" strokeWidth={9} strokeLinecap="round" fill="none" opacity={0.6} /></g>
    : <g transform={`translate(${(p.turn ?? 0) * 8} ${-110}) scale(1.12)`}><Cut d={TOUPEE} fill="#6b4226" lift={6} /></g>,
  face: () => <g fill="none" stroke="#25212b" strokeWidth={6}><circle cx={-40} cy={-10} r={38} /><circle cx={40} cy={-10} r={38} /></g>,
  costume: () => <g><Collar fill="#fbf6e9" tie="#8c2f2a" /><Cut d={rect(20, -160, 46, 30, 4)} fill="#fbf6e9" lift={2} /><Letters x={43} y={-139} size={16} fill="#8c2f2a" lift={0}>HEALTH</Letters></g>,
};
export const BOSS: Spec = {
  id: "boss", seed: 71, skin: "#80502f", lid: "#6b3f24", ear: "#734527",
  head: "M-108,-20 Q-108,-112 0,-112 Q108,-112 108,-20 Q108,96 0,112 Q-108,96 -108,-20z",
  brow: { fill: "#b9b6c2", w: 54, h: 12 }, iris: "#3a2417", eyeGap: 42, eye: [34, 36], eyeY: -8, mouthY: 68, nose: nose("#6b3f24", 0.85),
  body: "M-76,-226 Q0,-250 76,-226 L96,-62 Q0,-48 -96,-62z", bodyFill: "#8c2f5a", shoulder: [80, -200], sleeve: "#8c2f5a", cuff: "#fbf6e9", pants: "#2c2833", shoes: "#2c2833",
  hair: (p) => <g transform={`translate(${(p.turn ?? 0) * 10} 0)`}><Cut d={oval(0, -168, 56, 46)} fill="#c9c6d2" lift={5} /><Cut d="M-114,0 C-130,-90 -80,-142 0,-142 C80,-142 130,-90 114,0 Q100,-64 0,-78 Q-100,-64 -114,0z" fill="#c9c6d2" lift={6} /></g>,
  costume: () => <g><Collar fill="#fbf6e9" />{[-30, -15, 0, 15, 30].map((x) => <circle key={x} cx={x} cy={-196 - Math.abs(x) * 0.7} r={8} fill="#fdfaf0" stroke="#c9c6d2" strokeWidth={2} />)}</g>,
};
/** Gus at home with a pot of glue. flags.glue = tufts stuck on so far, flags.slide = how far they have slipped. */
export const GUS_GLUE: Spec = {
  ...GUS, bodyFill: "#3f6f8f", sleeve: "#3f6f8f", cuff: "#fbf6e9",
  hair: (p) => <g transform={`translate(${(p.turn ?? 0) * 10} ${Number(p.flags?.slide ?? 0)})`}>
    {([[0, -126, 1.05], [-66, -100, 0.95], [66, -100, 0.95], [-34, -150, 0.9], [36, -152, 0.9]] as const).slice(0, Number(p.flags?.glue ?? 1)).map(([x, y, s], i) => <g key={i} transform={`translate(${x} ${y})`}><Tuft s={s} /></g>)}</g>,
};
