import React from "react";
import { Pose, Spec } from "../rig/Character";
import { Cut, oval, rect } from "../rig/Paper";
import { GUS as G } from "./demo/cast";
import { DEZ_FRESH as D, RASMID, VINCE_FRESH as V } from "./ep3/cast";
import { WIFE as W } from "./ep9/cast";

/** The regulars, dressed for a close-up. New episodes should use these. */
const add = (s: Spec, extra: (p: Pose) => React.ReactNode, face?: (p: Pose) => React.ReactNode): Spec => ({ ...s, costume: (p) => <g>{s.costume?.(p)}{extra(p)}</g>, face: face ? (p) => <g>{s.face?.(p)}{face(p)}</g> : s.face });
const GOLD = "#e8bf3a", STEEL = "#c9ced6";
export { RASMID };
/** Zip pull, a comb and clips in the pocket, tape measure stitching. */
export const DEZ_FRESH = add(D, () => <g><path d="M0,-196 V-66" stroke={STEEL} strokeWidth={3} strokeDasharray="4 5" /><Cut d={rect(-6, -204, 12, 22, 4)} fill={STEEL} lift={2} /><Cut d={rect(36, -164, 9, 34, 2)} fill="#17111a" lift={2} /><Cut d={rect(50, -158, 8, 28, 2)} fill="#ef6aa5" lift={2} /><Cut d={rect(30, -136, 44, 40, 5)} fill="#14796c" lift={2} /><path d="M33,-128 h38" stroke="#fff" strokeOpacity={0.4} strokeWidth={2.4} strokeDasharray="5 4" /></g>);
/** Vest buttons and his grandfather's watch chain. */
export const VINCE_FRESH = add(V, () => <g>{[-128, -104, -80].map((y) => <Cut key={y} d={oval(-26, y, 6)} fill={GOLD} lift={2} />)}<path d="M-26,-104 Q-50,-74 -72,-98" fill="none" stroke={GOLD} strokeWidth={4} strokeDasharray="6 3" /><path d="M38,-112 h30 M-72,-112 h28" stroke="#fff" strokeOpacity={0.35} strokeWidth={4} /><path d="M40,-114 l8,-13 l8,9 l9,-11 l2,15z" fill="#c4182c" /></g>);
/** Lapels, a pocket square and a flower that has been there since a wedding. */
export const GUS = add(G, () => <g><path d="M-30,-236 L-58,-186 L-34,-176 L-6,-126 M30,-236 L58,-186 L34,-176 L6,-126" fill="none" stroke="#17111a" strokeOpacity={0.35} strokeWidth={5} strokeLinejoin="round" /><path d="M36,-146 l9,-17 l9,11 l10,-13 l3,19z" fill="#fbf6e9" /><path d="M34,-145 h36" stroke="#17111a" strokeOpacity={0.4} strokeWidth={4} /><Cut d={oval(-50, -170, 10)} fill="#e8433a" lift={2} /><circle cx={-50} cy={-170} r={3.5} fill={GOLD} /></g>);
/** Hoops, a gold chain with an A on it, nails. */
export const WIFE = add(W, () => <g><path d="M-40,-232 Q0,-176 40,-232" fill="none" stroke={GOLD} strokeWidth={4.5} /><path d="M-9,-186 L0,-208 L9,-186 M-5,-193 H5" fill="none" stroke={GOLD} strokeWidth={4.5} strokeLinejoin="round" /><path d="M-70,-122 Q0,-106 70,-122" fill="none" stroke={GOLD} strokeWidth={7} /><Cut d={rect(-11, -124, 22, 17, 3)} fill={GOLD} lift={2} /></g>, (p) => <g>{[-1, 1].map((k) => k * (p.turn ?? 0) < 0.35 && <g key={k}><circle cx={k * 112 - (p.turn ?? 0) * 40} cy={58} r={19} fill="none" stroke={GOLD} strokeWidth={6} /></g>)}</g>);
