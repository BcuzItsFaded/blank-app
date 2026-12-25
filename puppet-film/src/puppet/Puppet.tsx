import React from "react";
import { ik, nudge } from "../lib/motion";
import { Brad, Joint, Piece, Tex } from "./Paper";
import type { FaceState } from "./Face";

export type V = { x: number; y: number; r?: number };
export type HandShape = "mitt" | "fist" | "point";
export type Pose = {
  /** root on the floor, world units */ x: number; y: number; flip?: boolean; scale?: number;
  hip: { x: number; y: number }; lean: number; headR: number; headX?: number;
  /** targets in root space; the limbs are solved back to the body so nothing ever floats */
  nearHand: V & { shape?: HandShape; bend?: number }; farHand: V & { shape?: HandShape; bend?: number };
  nearFoot: V; farFoot: V; swing: number; face: FaceState;
};
type Part = { d: string; tex: Tex; t?: number };
export type Design = {
  hipHeight: number; hipGap: number; thigh: number; shin: number; upper: number; fore: number;
  shoulderY: number; nearShoulderX: number; farShoulderX: number; neckY: number;
  parts: { upper: Part; fore: Part; cuff?: Part; thigh?: Part; shin?: Part; boot?: Part[]; hands: Record<HandShape, Part[]> };
  BackBody?: React.FC<{ p: Pose }>; Body: React.FC<{ p: Pose }>; FrontBody?: React.FC<{ p: Pose }>; Head: React.FC<{ p: Pose }>;
};
const P: React.FC<{ p?: Part }> = ({ p }) => (p ? <Piece {...p} /> : null);

const Leg: React.FC<{ d: Design; hx: number; hy: number; foot: V }> = ({ d, hx, hy, foot }) => {
  if (!d.parts.thigh) return null;
  const s = ik(hx, hy, foot.x, foot.y - 22, d.thigh, d.shin, -1);
  return (
    <>
      <Joint x={s.hx} y={s.hy} r={foot.r ?? 0}>{d.parts.boot!.map((b, i) => <P key={i} p={b} />)}</Joint>
      <Joint x={s.ex} y={s.ey} r={s.a2}><P p={d.parts.shin} /></Joint>
      <Joint x={hx} y={hy} r={s.a1}><P p={d.parts.thigh} /></Joint>
      <Brad x={s.ex} y={s.ey} /><Brad x={s.hx} y={s.hy} s={0.8} />
    </>
  );
};
const Arm: React.FC<{ d: Design; sx: number; sy: number; hand: Pose["nearHand"] }> = ({ d, sx, sy, hand }) => {
  const s = ik(sx, sy, hand.x, hand.y, d.upper, d.fore, hand.bend ?? 1);
  return (
    <>
      <Joint x={s.hx} y={s.hy} r={hand.r ?? s.a2}>{d.parts.hands[hand.shape ?? "mitt"].map((b, i) => <P key={i} p={b} />)}</Joint>
      <Joint x={s.ex} y={s.ey} r={s.a2}><P p={d.parts.fore} /><P p={d.parts.cuff} /></Joint>
      <Joint x={sx} y={sy} r={s.a1}><P p={d.parts.upper} /></Joint>
      <Brad x={sx} y={sy} /><Brad x={s.ex} y={s.ey} /><Brad x={s.hx} y={s.hy} s={0.7} />
    </>
  );
};

export const Puppet: React.FC<{ design: Design; pose: Pose; index: number; seed: number; held?: React.ReactNode; /** lets a reaching arm cross in front of something nearer the lens */ farArm?: "hide" | "only" }> = ({ design: d, pose: p0, index, seed, held, farArm }) => {
  // The animator never puts anything back exactly where it was.
  const n = (c: number, k: number) => nudge(index, seed * 40 + c) * k;
  const jig = <T extends V>(v: T, c: number, k: number): T => ({ ...v, x: v.x + n(c, k), y: v.y + n(c + 1, k) });
  const p: Pose = { ...p0, lean: p0.lean + n(1, 0.35), headR: p0.headR + n(2, 0.6), nearHand: jig(p0.nearHand, 3, 0.9), farHand: jig(p0.farHand, 5, 0.9) };
  const hx = p.hip.x, hy = -d.hipHeight + p.hip.y, q = (p.lean * Math.PI) / 180;
  const on = (x: number, y: number) => ({ x: hx + x * Math.cos(q) - y * Math.sin(q), y: hy + x * Math.sin(q) + y * Math.cos(q) });
  const near = on(d.nearShoulderX, d.shoulderY), far = on(d.farShoulderX, d.shoulderY), neck = on(p.headX ?? 0, d.neckY);
  const k = p.scale ?? 1, { BackBody, Body, FrontBody, Head } = d;
  const reach = <Arm d={d} sx={far.x} sy={far.y} hand={p.farHand} />;
  if (farArm === "only") return <Joint x={p.x} y={p.y} sx={p.flip ? -k : k} sy={k}>{reach}</Joint>;
  return (
    <Joint x={p.x} y={p.y} sx={p.flip ? -k : k} sy={k}>
      <ellipse cx={14} cy={2} rx={105} ry={13} fill="#05071a" opacity={0.42} filter="url(#shl)" />
      {BackBody && <Joint x={hx} y={hy} r={p.lean}><BackBody p={p} /></Joint>}
      {farArm !== "hide" && reach}
      <Leg d={d} hx={hx + d.hipGap} hy={hy} foot={p.farFoot} />
      <Leg d={d} hx={hx - d.hipGap} hy={hy} foot={p.nearFoot} />
      <Joint x={hx} y={hy} r={p.lean}><Body p={p} /></Joint>
      <Joint x={neck.x} y={neck.y} r={p.lean * 0.4 + p.headR}><Head p={p} /></Joint>
      {FrontBody && <Joint x={hx} y={hy} r={p.lean}><FrontBody p={p} /></Joint>}
      {held}
      <Arm d={d} sx={near.x} sy={near.y} hand={p.nearHand} />
    </Joint>
  );
};
