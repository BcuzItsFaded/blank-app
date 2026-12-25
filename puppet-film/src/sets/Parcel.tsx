import React from "react";
import { cut, ellipse, rect, spline, torn } from "../lib/shapes";
import { Joint, Piece } from "../puppet/Paper";

const FRONT = cut(rect(-88, -58, 176, 122, 3), 90, 1.1), TOP = cut(rect(-93, -13, 186, 22, 3), 91, 1);
const LABEL = cut(rect(-56, -26, 112, 64, 2), 93, 1.2, 9), STAMP = cut(rect(-11, -13, 22, 26), 94, 1.4, 4), EYE = cut(ellipse(0, 0, 12, 14), 95, 0.4, 6), SLIT = cut(ellipse(0, 0, 4, 9), 96, 0.3, 4), TAPE = cut(rect(-15, -60, 30, 24), 97, 1.6, 5);
export type ParcelState = { lid: number; eyes: number; gazeX: number; /** 0 = name buried in snow, 1 = wiped clean */ wiped: number };
const DRIFT = torn(spline([[-52, -6], [-30, -21], [4, -19], [36, -23], [54, -4], [44, 19], [6, 25], [-36, 22]]), 98, 2.4, 6), CRUMB = torn(ellipse(0, 0, 11, 8), 99, 1.8, 5);

export const Parcel: React.FC<ParcelState> = ({ lid, eyes, gazeX, wiped }) => (
  <g>
    {lid > 0.5 && <g>
      <path d={`M-84 -52L84 -52L82 ${-60 - 168 * Math.tan((lid * Math.PI) / 180)}L-84 -62Z`} fill="#0b0712" />
      {eyes > 0 && [20, 57].map((x) => <Joint key={x} x={x} y={-74} sy={eyes}><circle r={26} fill="#ffc23d" opacity={0.28} filter="url(#shl)" /><Piece d={EYE} tex="glow" t={1.5} noShadow /><g transform={`translate(${gazeX * 5} 0)`}><path d={SLIT} fill="#1a0d10" /></g></Joint>)}
    </g>}
    <Piece d={FRONT} tex="kraft" t={13} />
    <Piece d={TAPE} tex="kraftdk" t={1.2} />
    <g fill="none" strokeLinecap="round"><path d="M-62 -56Q-60 4 -63 62M62 -56Q60 4 63 62" stroke="#0a0820" strokeOpacity={0.35} strokeWidth={5} transform="translate(2 3)" /><path d="M-62 -56Q-60 4 -63 62M62 -56Q60 4 63 62" stroke="#e9dcc0" strokeWidth={4.5} /><path d="M-62 -56Q-60 4 -63 62M62 -56Q60 4 63 62" stroke="#9a835c" strokeWidth={4.5} strokeDasharray="2 5" /></g>
    <Joint r={-2.5}><Piece d={LABEL} tex="cream" t={2.4} />
      <text x={-2} y={13} textAnchor="middle" fontFamily="CaveatFilm" fontWeight={700} fontSize={36} fill="#2b2230">Walter</text>
      <path d="M-44 24Q-10 20 30 25" stroke="#2b2230" strokeWidth={2} fill="none" opacity={0.8} />
      <Joint x={42} y={-15} r={7}><Piece d={STAMP} tex="red" t={1.2} /></Joint>
      {wiped < 1 && <Joint x={-2 + wiped * 46} y={3 + wiped * wiped * 190} r={wiped * 50}><Piece d={DRIFT} tex="white" t={5} />{wiped > 0 && [[-50, -40], [40, -52], [10, -70]].map(([x, y], i) => <Joint key={i} x={x * (1 + wiped)} y={y * wiped}><Piece d={CRUMB} tex="white" t={3} /></Joint>)}</Joint>}
    </Joint>
    <Joint x={-88} y={-60} r={-lid}><Joint x={88}><Piece d={TOP} tex="kraft" t={7} /><rect x={-15} y={-13} width={30} height={21} fill="url(#t-kraftdk)" opacity={0.85} /></Joint></Joint>
  </g>
);
