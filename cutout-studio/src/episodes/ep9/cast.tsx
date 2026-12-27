import React from "react";
import { Pose, Spec } from "../../rig/Character";
import { Cut, Letters, oval, rect } from "../../rig/Paper";
import { GUS } from "../demo/cast";
import { RASMID } from "../ep3/cast";

const shift = (p: Pose, node: React.ReactNode) => <g transform={`translate(${(p.turn ?? 0) * 10} 0)`}>{node}</g>;
const nose = (fill: string) => ({ d: "M-14,34 Q-18,16 0,12 Q18,16 14,34 Q0,42 -14,34z", fill });
const HEAD = "M-108,-40 Q-104,-112 0,-112 Q104,-112 108,-40 Q122,64 66,104 Q0,130 -66,104 Q-122,64 -108,-40z";
const BODY = "M-98,-228 Q0,-254 98,-228 Q142,-176 126,-134 Q172,-86 150,-52 Q0,-28 -150,-52 Q-172,-86 -126,-134 Q-142,-176 -98,-228z";
const Lashes: React.FC = () => <path d="M-78,-24 l-20,-14 M-84,-12 l-20,-6 M78,-24 l20,-14 M84,-12 l20,-6" stroke="#17111a" strokeWidth={7} strokeLinecap="round" />;
const Hoops: React.FC<{ y?: number }> = ({ y = 62 }) => <g fill="none" stroke="#f2c53d" strokeWidth={8}><circle cx={-122} cy={y} r={22} /><circle cx={122} cy={y} r={22} /></g>;
const base = { head: HEAD, body: BODY, shoulder: [104, -200] as [number, number], eyeGap: 42, eye: [35, 40] as [number, number], eyeY: -4, mouthY: 74, pants: "#2c2833" };

/** Vince's ex. The hugger. */
export const BRENDA: Spec = { ...base, id: "brenda", seed: 191, skin: "#f0c4a4", lid: "#4f9c86", lowLid: "#dba888", ear: "#e0b090", brow: { fill: "#8a3a22", w: 54, h: 11 }, iris: "#3f8a5a", nose: nose("#dda584"),
  bodyFill: "#1f7a5c", sleeve: "#1f7a5c", cuff: "#f2c53d", shoes: "#f2c53d",
  behindHead: () => <Cut d="M-122,120 C-210,60 -190,-60 -150,-110 C-130,-190 -40,-200 0,-182 C60,-204 140,-180 152,-106 C196,-50 206,70 122,120 Q0,160 -122,120z" fill="#b8472a" lift={6} />,
  hair: (p) => shift(p, <g><Cut d="M-126,40 C-150,-40 -140,-150 -40,-164 C60,-190 150,-120 132,36 L112,24 Q116,-50 70,-84 Q30,-48 -40,-80 Q-104,-60 -108,28z" fill="#cf5a34" lift={7} /><path d="M-96,-90 Q-60,-140 0,-140 M20,-142 Q90,-130 106,-60" stroke="#f08a5c" strokeWidth={9} fill="none" strokeLinecap="round" /><Hoops /></g>),
  face: () => <Lashes />, costume: () => <g><Cut d="M-52,-242 Q0,-180 52,-242 L36,-246 Q0,-206 -36,-246z" fill="#f2c53d" lift={2} /><Cut d="M-130,-142 Q0,-116 130,-142 L134,-120 Q0,-94 -134,-120z" fill="#f2c53d" lift={3} /></g> };
/** Dez's ex. The arm. */
export const TASHA: Spec = { ...base, id: "tasha", seed: 193, skin: "#8a5335", lid: "#c9743a", lowLid: "#75432a", ear: "#7a472c", brow: { fill: "#1b1316", w: 54, h: 11 }, iris: "#5a3418", nose: nose("#754229"),
  bodyFill: "#8c3f9c", sleeve: "#8c3f9c", shortSleeve: "#f2c53d", shoes: "#fbf6e9",
  behindHead: () => <g>{[[-128, -70, 74], [128, -70, 74], [-94, -160, 78], [94, -160, 78], [0, -196, 84], [-140, 10, 50], [140, 10, 50]].map(([x, y, r], i) => <Cut key={i} d={oval(x, y, r, r)} fill="#241a1e" lift={4} />)}</g>,
  hair: (p) => shift(p, <g><Cut d="M-112,-30 Q-110,-130 0,-134 Q110,-130 112,-30 Q70,-84 0,-84 Q-70,-84 -112,-30z" fill="#241a1e" lift={3} /><Cut d="M-116,-58 Q-90,-120 0,-122 Q90,-120 116,-58 L108,-34 Q74,-92 0,-94 Q-74,-92 -108,-34z" fill="#f2c53d" lift={5} /><Hoops y={66} /></g>),
  face: () => <Lashes />, costume: () => <g><Cut d="M-40,-242 L0,-176 L40,-242z" fill="#8a5335" lift={0} /><path d="M-44,-240 L0,-170 L44,-240" fill="none" stroke="#f2c53d" strokeWidth={9} /><Cut d="M-128,-140 Q0,-114 128,-140 L132,-116 Q0,-90 -132,-116z" fill="#5f2a6c" lift={3} /><Cut d={rect(-20, -136, 40, 34, 6)} fill="#f2c53d" lift={3} /></g> };
/** Alma, Rasmid's wife. Sets off car alarms. Brown hair parted in the middle, caramel in the curls, red lips. */
const BROWN = "#5a3626", DEEP = "#432519", CARAMEL = "#b87a42";
export const WIFE: Spec = { ...base, id: "wife", seed: 197, skin: "#eebf98", lid: "#c98f6a", lowLid: "#dba883", ear: "#dfae87", brow: { fill: "none", w: 0, h: 0 }, iris: "#4a2a1a", nose: { d: "M-19,40 Q-22,28 -12,20 Q-7,8 0,8 Q7,8 12,20 Q22,28 19,40 Q0,50 -19,40z", fill: "#dca47c" }, lips: "#c4182c", mouthY: 76, mouthScale: 0.95, eye: [35, 35],
  head: "M-104,-40 Q-100,-112 0,-112 Q100,-112 104,-40 Q112,52 58,100 Q0,126 -58,100 Q-112,52 -104,-40z",
  body: "M-72,-228 Q0,-248 72,-228 Q88,-180 66,-144 Q112,-102 106,-54 Q0,-38 -106,-54 Q-112,-102 -66,-144 Q-88,-180 -72,-228z", shoulder: [78, -202],
  bodyFill: "#25222b", sleeve: "#eebf98", pants: "#eebf98", shoes: "#c4182c",
  behindHead: () => <g><Cut d="M-118,96 C-160,40 -150,-172 0,-176 C150,-172 160,40 130,104 Q146,132 112,142 Q92,136 88,96z" fill={DEEP} lift={6} />
    <Cut d="M-128,-20 C-172,60 -176,120 -160,168 C-178,206 -158,250 -124,262 Q-134,240 -112,232 Q-70,214 -76,170 Q-62,130 -84,96z" fill={DEEP} lift={5} />
    <path d="M-148,120 Q-150,160 -112,168 M-150,176 Q-150,214 -112,216" stroke={CARAMEL} strokeWidth={11} fill="none" strokeLinecap="round" /><path d="M-136,90 Q-140,130 -100,140 M-136,232 Q-112,238 -98,204" stroke="#7a4c30" strokeWidth={8} fill="none" strokeLinecap="round" /></g>,
  hair: (p) => shift(p, <g><Cut d="M4,-150 C-90,-168 -146,-90 -138,40 C-142,96 -128,130 -112,150 Q-84,130 -92,92 C-104,40 -104,-20 -78,-60 C-56,-92 -18,-104 4,-116z" fill={BROWN} lift={6} />
    <Cut d="M-4,-150 C90,-168 146,-90 134,30 C142,70 142,104 128,122 Q104,132 92,104 C104,50 108,-16 84,-58 C62,-92 20,-104 -4,-116z" fill={BROWN} lift={6} /><path d="M0,-150 V-118" stroke={DEEP} strokeWidth={4} />
    <path d="M-34,-132 Q-104,-108 -114,-10 M34,-132 Q100,-106 112,-14" stroke="#855538" strokeWidth={8} fill="none" strokeLinecap="round" /><path d="M-118,30 Q-126,84 -106,124 M-104,44 Q-110,84 -100,108 M114,40 Q124,84 112,112" stroke={CARAMEL} strokeWidth={10} fill="none" strokeLinecap="round" /></g>),
  face: (p) => { const up = p.mood === "shock" ? -16 : p.mood === "happy" || p.mood === "proud" || p.mood === "bliss" ? -7 : 0; return <g>
    <g transform={`translate(0 ${up})`} fill="#2e1d18"><path d="M-84,-46 Q-62,-70 -16,-56 L-16,-43 Q-58,-54 -84,-46z" /><path d="M84,-46 Q62,-70 16,-56 L16,-43 Q58,-54 84,-46z" /></g>
    <path d="M-76,-14 Q-70,-36 -42,-39 M-78,-12 l-20,-12 M76,-14 Q70,-36 42,-39 M78,-12 l20,-12" fill="none" stroke="#17111a" strokeWidth={8} strokeLinecap="round" />
    <path d={oval(-62, 44, 17, 10)} fill="#e79a80" opacity={0.6} /><path d={oval(60, 44, 17, 10)} fill="#e79a80" opacity={0.6} /><circle cx={36} cy={56} r={3.4} fill="#7a4630" /></g>; },
  costume: () => <g><Cut d="M-72,-230 Q0,-250 72,-230 L76,-206 Q0,-178 -76,-206z" fill="#eebf98" lift={0} /><path d="M52,-238 Q44,-192 -4,-186 Q-44,-182 -70,-196" fill="none" stroke="#25222b" strokeWidth={15} strokeLinecap="round" /><path d="M-60,-150 Q0,-136 60,-150" fill="none" stroke="#4a4552" strokeWidth={7} strokeLinecap="round" /></g> };
/** Rasmid, letting you in on it. flags.wink shuts one eye. */
export const RASMID_WINK: Spec = { ...RASMID, face: (p) => <g>{RASMID.face?.(p)}{p.flags?.wink && <g transform="translate(42 -6)"><Cut d={oval(0, 0, 37, 36)} fill="#f3caa6" lift={0} /><path d="M-30,2 Q0,26 30,2" fill="none" stroke="#35282a" strokeWidth={9} strokeLinecap="round" /></g>}</g> };
/** Gus, given a whistle and a little power. */
export const GUS_REF: Spec = { ...GUS, bodyFill: "#fbf6e9", sleeve: "#fbf6e9", cuff: "#25212b", costume: () => <g>{[-78, -40, 0, 40, 78].map((x) => <path key={x} d={`M${x * 0.85 - 8},-232 h16 L${x * 1.15 + 9},-52 h-18z`} fill="#25212b" />)}<path d="M-28,-236 Q0,-140 28,-236" fill="none" stroke="#c22f3a" strokeWidth={6} /><Cut d={oval(0, -178, 15, 11)} fill="#c9ced6" lift={3} /></g> };

export const Torta: React.FC<{ s?: number }> = ({ s = 1 }) => <g transform={`scale(${s})`}>
  <Cut d="M-104,14 H104 Q104,52 60,54 H-60 Q-104,52 -104,14z" fill="#c98a45" lift={5} />
  <Cut d="M-114,8 q14,22 28,4 q14,20 28,2 q14,20 28,0 q14,20 28,0 q14,20 28,0 q14,20 28,-2 q14,18 28,0 q12,14 28,-4 L108,-8 H-108z" fill="#7cbb45" lift={3} />
  <Cut d={rect(-100, -12, 200, 16, 6)} fill="#8a4a2c" lift={3} />{[-66, -8, 50].map((x) => <Cut key={x} d={rect(x - 24, -24, 52, 13, 6)} fill="#d8402f" lift={2} />)}
  <Cut d="M-108,-20 C-116,-86 -50,-96 0,-96 C50,-96 116,-86 108,-20 Q0,-30 -108,-20z" fill="#dda055" lift={6} /><path d="M-56,-74 l24,14 M-10,-80 l24,14 M36,-76 l24,14" stroke="#f6d59a" strokeWidth={9} strokeLinecap="round" /></g>;
export const Bell: React.FC<{ hit?: boolean }> = ({ hit }) => <g transform={`rotate(${hit ? 12 : 0})`}><Cut d="M-40,0 Q-40,-62 0,-62 Q40,-62 40,0z" fill="#e8bf3a" lift={4} /><Cut d={rect(-50, -4, 100, 14, 6)} fill="#a8792a" lift={3} />{hit && <path d="M-62,-54 l-26,-16 M62,-54 l26,-16 M0,-80 v-28" stroke="#fbf3de" strokeWidth={8} strokeLinecap="round" />}</g>;
export const Belt: React.FC<{ w: number; a: string; b: string }> = ({ w, a, b }) => <g><Cut d={rect(-w / 2, -34, w, 68, 14)} fill="#2c2833" lift={7} />{[-1, 1].map((k) => <Cut key={k} d={oval(k * w * 0.36, 0, 38, 30)} fill="#e8bf3a" lift={3} />)}<Cut d="M-170,-58 Q0,-86 170,-58 L190,0 L170,58 Q0,86 -170,58 L-190,0z" fill="#f2c53d" lift={6} /><Letters x={0} y={-10} size={33} fill="#8c2f2a" lift={0}>{a}</Letters><Letters x={0} y={44} size={52} fill="#2c2833" lift={0}>{b}</Letters></g>;
const HEART = "M0,34 C-60,-6 -44,-50 -18,-46 Q-4,-44 0,-26 Q4,-44 18,-46 C44,-50 60,-6 0,34z";
export const Hearts: React.FC<{ t: number; w: number; h: number; n?: number }> = ({ t, w, h, n = 14 }) => <g>{[...Array(n)].map((_, i) => { const p = (t * 0.16 + i / n) % 1, x = ((i * 0.381) % 1 - 0.5) * w; return <Cut key={i} d={HEART} fill={i % 2 ? "#ffd0d8" : "#e8586c"} lift={3} transform={`translate(${x + Math.sin(t * 2 + i) * 18} ${h / 2 - p * h}) scale(${0.8 + (i % 3) * 0.35})`} />; })}</g>;
export const Mic: React.FC = () => <g><path d="M0,-900 V-20" stroke="#25212b" strokeWidth={7} /><Cut d={rect(-16, -30, 32, 60, 8)} fill="#8f949e" lift={3} /><Cut d={oval(0, 46, 27, 32)} fill="#25212b" lift={3} /></g>;
