import React from "react";
import { cut, ellipse, poly, spline } from "../lib/shapes";
import { Joint, Piece, Tex } from "./Paper";

/** Replacement mouths, one card insert per sound or expression. */
export type Mouth = "rest" | "M" | "A" | "E" | "O" | "U" | "F" | "L" | "S" | "smile" | "frown" | "gasp" | "grimace";
export type Lids = "open" | "half" | "closed" | "wide";
export type FaceState = { mouth: Mouth; lids: Lids; browY: number; browR: number; browAsym?: number; gazeX: number; gazeY: number; yaw: number; pitch: number };

type M = { hole?: string; teeth?: string; low?: string; tongue?: string; line?: string };
const h = (p: [number, number][], s: number) => cut(spline(p), s, 0.6, 7);
const open = (w: number, up: number, dn: number, s: number) => h([[-w, 0], [-w * 0.55, -up], [w * 0.55, -up], [w, 0], [w * 0.55, dn], [-w * 0.55, dn]], s);
const teeth = (w: number, y: number, ht: number) => cut(poly([[-w, y], [w, y], [w * 0.88, y + ht], [-w * 0.88, y + ht]], 2), 5, 0.4, 8);
const MOUTHS: Record<Mouth, M> = {
  rest: { line: "M-17 -1Q0 6 18 -3" }, smile: { line: "M-24 -7Q0 14 25 -8" }, frown: { line: "M-18 6Q0 -7 19 6" }, M: { line: "M-17 0Q0 -3 17 0" },
  A: { hole: open(25, 13, 23, 1), teeth: teeth(17, -11, 8), tongue: cut(ellipse(0, 14, 13, 7), 2, 0.4, 6) },
  L: { hole: open(21, 9, 13, 2), teeth: teeth(14, -8, 6), tongue: cut(ellipse(0, 4, 9, 6), 3, 0.4, 6) },
  E: { hole: open(29, 8, 11, 3), teeth: teeth(21, -7, 7), tongue: cut(ellipse(0, 8, 13, 4), 3, 0.4, 6) },
  S: { hole: open(23, 6, 7, 4), teeth: teeth(17, -5, 10) },
  O: { hole: h([[-15, 0], [0, -17], [15, 0], [0, 20]], 5) }, U: { hole: h([[-9, 0], [0, -9], [9, 0], [0, 11]], 6) },
  F: { hole: open(19, 5, 5, 7), teeth: teeth(14, -4, 8) },
  gasp: { hole: h([[-19, 4], [0, -19], [19, 4], [0, 32]], 8), tongue: cut(ellipse(0, 22, 10, 6), 2, 0.4, 6) },
  grimace: { hole: open(30, 10, 10, 9), teeth: teeth(23, -8, 7), low: teeth(22, 1, 7) },
};

export const MouthPiece: React.FC<{ m: Mouth }> = ({ m }) => {
  const p = MOUTHS[m];
  if (p.line) return <g><path d={p.line} transform="translate(.6 1.6)" stroke="#fff" strokeOpacity={0.25} strokeWidth={5} fill="none" strokeLinecap="round" /><path d={p.line} stroke="#47201c" strokeWidth={5} fill="none" strokeLinecap="round" /></g>;
  return (
    <g>
      <Piece d={p.hole!} tex="maroon" t={1.5} />
      {p.tongue && <Piece d={p.tongue} tex="pink" t={1} noShadow />}
      {p.teeth && <Piece d={p.teeth} tex="white" t={1} />}
      {p.low && <Piece d={p.low} tex="cream" t={1} />}
    </g>
  );
};

const WHITE = cut(ellipse(0, 0, 19, 21), 11, 0.6, 7), PUPIL = cut(ellipse(0, 0, 8.5), 12, 0.4, 5);
const LID = cut(poly([[-22, -26], [22, -26], [22, 0], [0, 3], [-22, 0]], 5), 13, 0.6, 7), SHUT = cut(ellipse(0, 0, 21, 22), 14, 0.6, 7);
const Eye: React.FC<{ f: FaceState; skin: Tex; w: number }> = ({ f, skin, w }) => {
  const k = f.lids === "wide" ? 1.24 : 1;
  if (f.lids === "closed") return <Joint sx={w}><Piece d={SHUT} tex={skin} t={1.5} /><path d="M-17 5Q0 14 17 5" stroke="#3a2018" strokeWidth={4} fill="none" strokeLinecap="round" /></Joint>;
  return (
    <Joint sx={w * k} sy={k}>
      <Piece d={WHITE} tex="white" t={1.6} />
      <g transform={`translate(${f.gazeX * 9} ${f.gazeY * 10}) scale(${f.lids === "wide" ? 0.72 : 1})`}><Piece d={PUPIL} tex="black" t={1} noShadow rim={0.1} /><circle cx={-2.8} cy={-3.2} r={2.6} fill="#fff" opacity={0.92} /></g>
      {f.lids === "half" && <Piece d={LID} tex={skin} t={1.5} />}
    </Joint>
  );
};

/** Turning the head slides the features around the skull; the far eye foreshortens. */
export const Face: React.FC<{ f: FaceState; skin: Tex; nose: React.ReactNode; glasses?: boolean; moustache?: { d: string; tex: Tex }; mouthY?: number }> = ({ f, skin, nose, glasses, moustache, mouthY = 56 }) => {
  const x = f.yaw * 25, y = f.pitch * 13;
  const far = 1 - 0.2 * Math.max(0, f.yaw), near = 1 - 0.2 * Math.max(0, -f.yaw);
  const gap = 28 - Math.abs(f.yaw) * 2;
  return (
    <g>
      <Joint x={x - gap} y={y - 12}><Eye f={f} skin={skin} w={near} /></Joint>
      <Joint x={x + gap} y={y - 12}><Eye f={f} skin={skin} w={far} /></Joint>
      {glasses && <g fill="none" stroke="#d9a945" strokeWidth={4}>
        {[-gap, gap].map((g, i) => <g key={i}><ellipse cx={x + g + 1.5} cy={y - 8} rx={27} ry={27} stroke="#0a0820" strokeOpacity={0.3} /><ellipse cx={x + g} cy={y - 11} rx={27 * (i ? far : near)} ry={27} fill="#dff" fillOpacity={0.07} /></g>)}
        <path d={`M${x - 4} ${y - 13}Q${x} ${y - 18} ${x + 4} ${y - 13}`} />
      </g>}
      <Joint x={x * 1.05} y={y + mouthY}><MouthPiece m={f.mouth} /></Joint>
      {moustache && <Joint x={x * 1.2} y={y + mouthY - 24}><Piece d={moustache.d} tex={moustache.tex} t={3} /></Joint>}
      <Joint x={x * 1.5} y={y + 13}>{nose}</Joint>
    </g>
  );
};

/** browR above 0 is a scowl, below 0 is worry. Brows sit in front of hair and hats, so big reactions are never hidden. */
export const Brows: React.FC<{ f: FaceState; d: string; tex: Tex }> = ({ f, d, tex }) => {
  const x = f.yaw * 25, y = f.pitch * 13 - 43 - f.browY, gap = 29 - Math.abs(f.yaw) * 2, asym = f.browAsym ?? 0;
  return <><Joint x={x - gap} y={y - asym} r={f.browR}><Piece d={d} tex={tex} t={3} /></Joint><Joint x={x + gap} y={y + asym} r={-f.browR} sx={1 - 0.2 * Math.max(0, f.yaw)}><Piece d={d} tex={tex} t={3} /></Joint></>;
};
