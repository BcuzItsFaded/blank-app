import React from "react";
import { Pose, Spec } from "../../rig/Character";
import { Cut } from "../../rig/Paper";
import { WALTER } from "../demo/cast";
import { DEZ_FRESH, DEZ_SPY, VINCE_FRESH, VINCE_SPY } from "../ep3/cast";
import { Star } from "../../sets/Precinct";

const Hat: React.FC<{ y: number; k?: number }> = ({ y, k = 1 }) => <g transform={`translate(0 ${y}) rotate(-4) scale(${k})`}><Cut d="M-84,0 C-96,-70 -70,-104 -34,-100 Q0,-82 34,-100 C70,-104 96,-70 84,0z" fill="#b08d5a" lift={6} /><Cut d="M-88,-6 H88 V-34 H-88z" fill="#2c2833" lift={0} /><Cut d="M-150,4 Q0,-26 150,4 Q120,26 0,20 Q-120,26 -150,4z" fill="#b08d5a" lift={6} /></g>;
const shift = (p: Pose, node: React.ReactNode) => <g transform={`translate(${(p.turn ?? 0) * 10} 0)`}>{node}</g>;
const Cape = WALTER.costume!;
/** Detectives, from the coat up. */
export const DEZ_COAT: Spec = { ...DEZ_FRESH, bodyFill: "#c9a878", sleeve: "#c9a878", cuff: "#9c7a4c", costume: DEZ_SPY.costume, hair: (p) => <g>{DEZ_FRESH.hair!(p)}{shift(p, <Hat y={-186} k={0.86} />)}</g> };
export const VINCE_COAT: Spec = { ...VINCE_FRESH, bodyFill: "#c9a878", sleeve: "#c9a878", cuff: "#9c7a4c", costume: VINCE_SPY.costume, hair: (p) => <g>{VINCE_FRESH.hair!(p)}{shift(p, <Hat y={-118} k={1.05} />)}</g> };
/** One star, finally in a good place. */
export const DEZ_STAR: Spec = { ...DEZ_FRESH, hair: (p) => <g>{DEZ_FRESH.hair!(p)}{shift(p, <Star x={0} y={-142} s={0.86} />)}</g> };
export const DEZ_SEAT: Spec = { ...DEZ_FRESH, costume: Cape };
export const DEZ_STAR_SEAT: Spec = { ...DEZ_STAR, costume: Cape };
