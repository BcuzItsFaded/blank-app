import React from "react";
import { Spec } from "../../rig/Character";
import { Cut } from "../../rig/Paper";
import { WALTER } from "../demo/cast";
import { Apron } from "../ep2/cast";
import { RASMID } from "../ep3/cast";
import { INSPECTOR, KID, MOM } from "../pilot/cast";

/** The best barber in town, in the only uniform they had left. */
export const RASMID_APRON: Spec = { ...RASMID, costume: (p) => <g>{RASMID.costume!(p)}<Apron tag="NEWEST GUY" /></g> };
const Cape = WALTER.costume!;
export const MOM_CAPE: Spec = { ...MOM, costume: Cape };
export const INSPECTOR_CAPE: Spec = { ...INSPECTOR, costume: Cape };
export const KID_CAPE: Spec = { ...KID, costume: Cape };
const HAIR = "#a86a35";
/** Kid, after the lights come back on. */
export const KID_FADE: Spec = { ...KID_CAPE, hair: (p) => <g transform={`translate(${(p.turn ?? 0) * 10} 0)`}>
  {[-1, 1].map((k) => <g key={k}><path d={`M${k * 117},-6 L${k * 115},-36 L${k * 95},-36 L${k * 101},-6z`} fill="#cf9668" /><path d={`M${k * 116},-34 L${k * 110},-78 L${k * 86},-78 L${k * 95},-34z`} fill="#bb8150" /></g>)}
  <Cut d="M-108,-62 L-112,-118 Q-60,-168 20,-164 Q100,-162 112,-114 L108,-62 L90,-60 L86,-84 L-86,-84 L-90,-60z" fill={HAIR} lift={6} />
  <path d="M-80,-116 Q-20,-150 80,-132" stroke="#c98a4a" strokeWidth={8} fill="none" strokeLinecap="round" />
  <path d="M-20,-150 L8,-128 L-8,-122 L18,-92" stroke="#f0c39a" strokeWidth={9} fill="none" strokeLinejoin="miter" /></g> };
