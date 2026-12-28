import React from "react";
import { Pose, Spec } from "../../rig/Character";
import { Cut, oval, rect } from "../../rig/Paper";
import { GUS } from "../demo/cast";
import { Cap, DEZ_FRESH, RASMID, VINCE_FRESH, WALTER_FRESH_OUT } from "../ep3/cast";
import { ED } from "../ep8/cast";
import { INSPECTOR } from "../pilot/cast";

const shift = (p: Pose, node: React.ReactNode) => <g transform={`translate(${(p.turn ?? 0) * 10} 0)`}>{node}</g>;
/** The family uniform: one LA hat. With goatee, it is a disguise. */
const cousin = (s: Spec, goatee = false, y = -25): Spec => ({ ...s, id: `${s.id}-c`, hair: (p) => <g>{s.hair?.(p)}{shift(p, <g transform={`translate(0 ${y})`}><Cap turn={p.turn ?? 0} /></g>)}</g>, face: (p) => <g>{s.face?.(p)}{goatee && RASMID.face?.(p)}</g> });
export const WALTER_C: Spec = { ...cousin(WALTER_FRESH_OUT, true), mouthY: 84, mouthScale: 0.75 };
export const GUS_C = cousin(GUS, false, -20), DEZ_C = cousin(DEZ_FRESH), VINCE_C = cousin(VINCE_FRESH), EA_C = cousin(ED.a), EB_C = cousin(ED.b), KEV_C = cousin(ED.k), INSP_C: Spec = { ...cousin(INSPECTOR, true), mouthY: 84, mouthScale: 0.75 };

/** Cousin Chuy. From the outside. */
export const CHUY: Spec = { id: "chuy", seed: 211, skin: "#c98f62", lid: "#ac754b", ear: "#b98055", head: "M-114,-20 Q-112,-110 0,-110 Q112,-110 114,-20 Q124,70 74,104 Q0,130 -74,104 Q-124,70 -114,-20z",
  brow: { fill: "#211a1c", w: 62, h: 15 }, iris: "#4a2c16", eyeGap: 43, eye: [34, 36], eyeY: -8, mouthY: 84, nose: { d: "M-24,42 Q-30,16 0,8 Q30,16 24,42 Q0,54 -24,42z", fill: "#b57b50" },
  body: "M-88,-226 Q0,-250 88,-226 Q124,-130 112,-60 Q0,-42 -112,-60 Q-124,-130 -88,-226z", bodyFill: "#1f8a4c", shoulder: [92, -198], sleeve: "#1f8a4c", shortSleeve: "#fbf3de", pants: "#d9c79a", shoes: "#fbf6e9",
  behindHead: () => <Cut d="M-122,-30 C-160,40 -150,120 -108,150 Q-60,164 0,156 Q60,164 108,150 C150,120 160,40 122,-30z" fill="#211a1c" lift={5} />,
  hair: (p) => shift(p, <g><Cut d="M-120,-20 C-146,-110 -100,-176 -40,-164 C-10,-196 60,-190 80,-160 C132,-150 144,-80 120,-20 Q110,-62 78,-66 Q40,-92 0,-74 Q-40,-92 -78,-66 Q-110,-62 -120,-20z" fill="#211a1c" lift={7} /><path d="M-84,-116 q20,-30 48,-20 M-10,-140 q28,-24 54,-4 M60,-108 q26,-14 42,14" stroke="#5a484c" strokeWidth={8} fill="none" strokeLinecap="round" /></g>),
  face: () => <g>{[-30, -20, -10, 10, 20, 30].map((x) => <path key={x} d={`M${x},58 l${x / 5},9`} stroke="#211a1c" strokeWidth={4} strokeLinecap="round" />)}</g>,
  costume: () => <g><Cut d="M-46,-240 L0,-184 L46,-240 L30,-246 L0,-210 L-30,-246z" fill="#fbf3de" lift={3} /><path d="M-106,-120 Q0,-100 106,-120" stroke="#fbf3de" strokeWidth={16} fill="none" /><path d="M-32,-232 Q0,-130 32,-232" fill="none" stroke="#f2c53d" strokeWidth={9} /></g> };

/** Four feet tall. Undefeated. */
export const ABUELA: Spec = { id: "abuela", seed: 223, skin: "#cf9a70", lid: "#b07f58", ear: "#bd8960", head: "M-108,-20 Q-104,-108 0,-108 Q104,-108 108,-20 Q114,64 62,102 Q0,126 -62,102 Q-114,64 -108,-20z",
  brow: { fill: "#e4e0da", w: 52, h: 13 }, iris: "#3f2616", eyeGap: 42, eye: [32, 33], eyeY: -2, mouthY: 80, mouthScale: 0.85, nose: { d: "M-22,44 Q-26,20 0,12 Q26,20 22,44 Q0,54 -22,44z", fill: "#bb865c" },
  body: "M-84,-226 Q0,-250 84,-226 Q132,-140 126,-40 Q0,-20 -126,-40 Q-132,-140 -84,-226z", bodyFill: "#7a4a9c", shoulder: [90, -198], sleeve: "#7a4a9c", cuff: "#fbf3de", pants: "#cf9a70", shoes: "#e85d8a",
  behindHead: () => <Cut d={oval(0, -168, 56, 50)} fill="#cfcac2" lift={5} />,
  hair: (p) => shift(p, <g><Cut d="M-116,0 C-136,-90 -84,-150 0,-150 C84,-150 136,-90 116,0 Q104,-66 0,-88 Q-104,-66 -116,0z" fill="#e4e0da" lift={6} /><path d="M0,-146 V-92 M-60,-128 Q-90,-100 -100,-50 M60,-128 Q90,-100 100,-50" stroke="#b9b3aa" strokeWidth={6} fill="none" strokeLinecap="round" /><Cut d={oval(-114, 48, 9)} fill="#f2c53d" lift={2} /><Cut d={oval(114, 48, 9)} fill="#f2c53d" lift={2} /></g>),
  face: () => <g><g fill="none" stroke="#8c2f4a" strokeWidth={7}><circle cx={-42} cy={-2} r={41} /><circle cx={42} cy={-2} r={41} /></g><path d="M-78,56 q-8,12 -2,26 M78,56 q8,12 2,26 M-30,-62 q30,-8 60,0" fill="none" stroke="#a8764c" strokeWidth={5} strokeLinecap="round" /></g>,
  costume: () => <g>{[[-88, -170], [80, -150], [-104, -90], [102, -80]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}>{[0, 72, 144, 216, 288].map((a) => <path key={a} d={oval(0, -9, 6, 8)} transform={`rotate(${a})`} fill="#f2a0c0" />)}<circle r={5} fill="#f2c53d" /></g>)}
    <Cut d="M-56,-196 Q0,-180 56,-196 L74,-52 Q0,-36 -74,-52z" fill="#fbf3de" lift={4} /><Cut d={rect(-34, -122, 68, 44, 8)} fill="#e8d9b4" lift={2} /><Cut d="M-92,-222 Q0,-252 92,-222 L62,-182 Q0,-214 -62,-182z" fill="#c22f5a" lift={4} /></g> };

export const Chancla: React.FC<{ s?: number }> = ({ s = 1 }) => <g transform={`scale(${s})`}><Cut d="M-26,72 C-46,40 -34,8 -38,-26 C-42,-66 -18,-86 4,-84 C32,-82 44,-52 38,-18 C34,10 42,44 24,72 Q0,90 -26,72z" fill="#e85d8a" lift={6} /><path d="M-18,60 C-32,34 -22,6 -26,-26 M20,58 C30,36 24,8 27,-20" stroke="#f7a6c0" strokeWidth={5} fill="none" strokeLinecap="round" /><Cut d="M-46,-14 Q0,-70 46,-10 L44,16 Q0,-34 -44,12z" fill="#fbf3de" lift={5} /><Cut d={oval(0, -34, 12)} fill="#f2c53d" lift={3} /></g>;
export const Casserole: React.FC<{ t: number }> = ({ t }) => <g><Cut d="M-92,-20 H92 L80,40 H-80z" fill="#5b8fc9" lift={5} /><Cut d={rect(-104, -30, 208, 18, 8)} fill="#7fb0e2" lift={3} /><Cut d="M-88,-28 Q-60,-52 -30,-42 Q0,-62 34,-44 Q64,-54 88,-28z" fill="#e8bf5a" lift={3} />{[-40, -6, 34].map((x, i) => <circle key={x} cx={x} cy={-38 - (i % 2) * 6} r={7} fill="#5fa04a" />)}{[-34, 20].map((x) => <path key={x} d={`M${x},-66 q${Math.sin(t * 4) * 12},-20 0,-40`} stroke="#fbf6e9" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.7} />)}</g>;
export const Jar: React.FC = () => <g><Cut d="M-44,-96 H44 L52,0 H-52z" fill="#cfe6ee" lift={5} /><Cut d={rect(-48, -110, 96, 18, 6)} fill="#9aa0ac" lift={3} /><Cut d={rect(-38, -70, 76, 38, 4)} fill="#fbf3de" lift={2} /><path d="M-24,-50 h48" stroke="#b8352b" strokeWidth={7} /><circle cx={-6} cy={-9} r={8} fill="#c98a45" /></g>;
export const Phone: React.FC = () => <Cut d={rect(-17, -46, 34, 62, 7)} fill="#2c2833" lift={3} />;
