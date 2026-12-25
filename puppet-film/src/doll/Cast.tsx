import React from "react";
import { cut, ellipse, limb, poly, Pt, rect, rng, spline, torn } from "../lib/shapes";
import { ik } from "../lib/motion";
import { Brad, Joint, Piece, Tex } from "../puppet/Paper";
import { Brows, Face } from "../puppet/Face";
import type { Design } from "../puppet/Puppet";

/* ================= Owen ================= */
const HEAD = cut(spline([[-60, -60], [0, -78], [60, -60], [75, 0], [64, 48], [28, 74], [-28, 74], [-64, 48], [-75, 0]]), 801, 0.9), EAR = cut(ellipse(0, 0, 14, 18), 802, 0.6, 7);
const MOP = cut([[-82, 8], [-86, -40], [-72, -78], [-84, -100], [-48, -96], [-38, -120], [-8, -102], [18, -124], [34, -100], [66, -108], [66, -78], [86, -44], [80, 8], [62, -8], [-62, -8]] as Pt[], 803, 1.6, 12);
const TUFTS = cut([[-76, -22], [-70, -66], [-34, -92], [10, -94], [50, -82], [76, -40], [74, -20], [56, -46], [44, -26], [26, -52], [8, -32], [-12, -54], [-30, -30], [-48, -50], [-60, -24]] as Pt[], 804, 1.2, 10);
const NOSE = cut(ellipse(0, 0, 10, 8), 805, 0.5, 5), BROW = cut(rect(-16, -4, 32, 8, 3), 806, 0.8, 6);
const TOP = cut(poly([[-38, -106], [38, -106], [46, -40], [46, 14], [-46, 14], [-46, -40]], 13), 807, 1), STRIPES = [-84, -58, -32, -6].map((y, i) => cut(rect(-45 + (y < -70 ? 4 : 0), y, 90 - (y < -70 ? 8 : 0), 11), 808 + i, 0.8, 9)), COLLAR = cut(poly([[-26, -108], [26, -108], [0, -80]], 3), 812, 0.7, 7);
const PALM = cut(spline([[-11, -5], [11, -5], [14, 10], [8, 23], [-7, 23], [-13, 10]]), 813, 0.5, 6), THUMB = cut(spline([[5, 1], [14, 0], [19, 10], [14, 16], [8, 11]]), 814, 0.4, 5), POINT = cut(rect(-5, 10, 9, 28, 4), 815, 0.4, 6);
const palm = [{ d: PALM, tex: "skinB" as const, t: 3.4 }, { d: THUMB, tex: "skinB" as const, t: 2.5 }];
export const Owen: Design = {
  hipHeight: 152, hipGap: 18, thigh: 70, shin: 70, upper: 66, fore: 62, shoulderY: -92, nearShoulderX: -33, farShoulderX: 32, neckY: -110,
  parts: {
    upper: { d: cut(limb(18, 15, 66), 820), tex: "teal", t: 4 }, fore: { d: cut(limb(15, 12, 54), 821), tex: "teal", t: 4 }, cuff: { d: cut(rect(-14, 45, 28, 9, 3), 822, 0.6, 7), tex: "cream", t: 2.4 },
    thigh: { d: cut(limb(20, 17, 70), 823), tex: "teal", t: 4 }, shin: { d: cut(limb(17, 15, 60), 824), tex: "teal", t: 4 }, boot: [{ d: cut(spline([[-15, -8], [8, -10], [34, 6], [38, 20], [-17, 21], [-19, 6]]), 825, 0.6, 9), tex: "skinB", t: 4 }],
    hands: { mitt: palm, fist: palm, point: [{ d: POINT, tex: "skinB", t: 3 }, ...palm] },
  },
  Body: () => <g><Piece d={TOP} tex="teal" t={6} />{STRIPES.map((s) => <Piece key={s} d={s} tex="cream" t={1} noShadow />)}<Piece d={COLLAR} tex="teal" t={2.6} />{[-66, -36, -8].map((y) => <Brad key={y} x={0} y={y} s={0.6} />)}</g>,
  Head: ({ p }) => {
    const f = p.face, y = f.yaw * 12;
    return <Joint y={-66}>
      <Joint x={-y * 0.6}><Piece d={MOP} tex="brick" t={6} /></Joint>
      <Joint x={(f.yaw > 0 ? -76 : 76) - y * 0.4} y={8}><Piece d={EAR} tex="skinB" t={3} /></Joint>
      <Piece d={HEAD} tex="skinB" t={7} />
      {[[-46, 20], [-38, 28], [-50, 31], [40, 20], [48, 28], [36, 30]].map(([x, yy], i) => <circle key={i} cx={x + y * 1.7} cy={yy + f.pitch * 8} r={2.8} fill="#a75b43" opacity={0.85} />)}
      <Joint y={6}><Face f={f} skin="skinB" nose={<Piece d={NOSE} tex="pink" t={3} />} mouthY={39} /></Joint>
      <Joint x={y * 0.4}><Piece d={TUFTS} tex="brick" t={4.5} /></Joint><Joint y={8}><Brows f={f} d={BROW} tex="brickdk" /></Joint>
    </Joint>;
  },
};

/* ================= the doll ================= */
export type DollyLook = { headR: number; yaw: number; pitch: number; lid: number; gazeX: number; gazeY: number; jaw: number; kick: number };
const DH = cut(spline([[-46, -50], [0, -62], [46, -50], [58, 2], [46, 44], [14, 60], [-14, 60], [-46, 44], [-58, 2]]), 830, 0.6, 9), DHAIR = cut(spline([[-60, -40], [0, -78], [60, -40], [66, 30], [40, 52], [-40, 52], [-66, 30]]), 831, 1.2, 9);
const CURLS = [[-60, 24], [-66, 50], [-58, 76], [-46, 94], [60, 24], [66, 50], [58, 76], [46, 94]].map(([x, y], i) => ({ x, y, d: cut(ellipse(0, 0, 17, 15), 832 + i, 1, 6) }));
const PARTING = cut(spline([[-56, -14], [-48, -48], [0, -66], [48, -48], [56, -14], [30, -40], [0, -50], [-30, -40]]), 841, 0.7, 7), BONNET = cut(spline([[-76, 14], [-82, -40], [-46, -92], [0, -104], [46, -92], [82, -40], [76, 14], [58, -34], [0, -62], [-58, -34]]), 842, 1, 9);
const LACE = Array.from({ length: 13 }, (_, i) => { const a = Math.PI * (1.02 + (i / 12) * 0.96); return { x: Math.cos(a) * 67, y: Math.sin(a) * 66 + 8, d: cut(ellipse(0, 0, 10, 10), 843 + i, 0.9, 5) }; });
const EYE = cut(ellipse(0, 0, 16, 18), 860, 0.4, 6), IRIS = cut(ellipse(0, 0, 9.5), 861, 0.3, 5), DLID = cut(poly([[-19, -22], [19, -22], [19, 0], [0, 4], [-19, 0]], 4), 862, 0.4, 6), DSHUT = cut(ellipse(0, 0, 18, 19), 863, 0.4, 6), LIPS = cut([[-11, 0], [-5, -5], [0, -2], [5, -5], [11, 0], [0, 7]] as Pt[], 864, 0.3, 5), JAW = cut(poly([[-13, 0], [13, 0], [11, 17], [-11, 17]], 4), 865, 0.4, 6), DNOSE = cut(ellipse(0, 0, 5, 5), 866, 0.3, 4), CHEEK = cut(ellipse(0, 0, 12, 11), 867, 0.4, 5);
const BODICE = cut(poly([[-32, -112], [32, -112], [36, -50], [-36, -50]], 8), 870, 0.8), GOWN = cut(spline([[-30, -66], [30, -66], [74, -14], [92, 18], [50, 28], [0, 32], [-50, 28], [-92, 18], [-74, -14]]), 871, 1.1), HEMLACE = Array.from({ length: 12 }, (_, i) => ({ x: -82 + i * 15, y: 24 + 8 * Math.sin((i / 11) * Math.PI), d: cut(ellipse(0, 0, 10, 8), 872 + i, 0.8, 5) })), DCOLLAR = cut(spline([[-34, -8], [0, -14], [34, -8], [38, 8], [18, 17], [0, 10], [-18, 17], [-38, 8]]), 885, 0.7, 6);
const DLEG = cut(limb(11, 9, 52), 886), DBOOT = cut(spline([[-13, -14], [12, -14], [16, 4], [28, 12], [28, 21], [-13, 21]]), 887, 0.5, 7), PUFF = cut(ellipse(0, 8, 20, 21), 888, 0.9, 7), DARM = cut(limb(9, 7, 46), 889), DHAND = cut(ellipse(0, 52, 9, 11), 890, 0.4, 5);
/** Origin is where she sits; legs hang below it. */
export const Dolly: React.FC<{ look: DollyLook }> = ({ look: l }) => {
  const x = l.yaw * 15, y = l.pitch * 9;
  return <g>
    {[-1, 1].map((k) => <Joint key={k} x={k * 24} y={14} r={k * -3 + l.kick * k}><Piece d={DLEG} tex="white" t={3} /><Joint y={60}><Piece d={DBOOT} tex="black" t={3.5} /></Joint></Joint>)}
    <Piece d={GOWN} tex="red" t={6} />{HEMLACE.map((h) => <Joint key={h.x} x={h.x} y={h.y}><Piece d={h.d} tex="cream" t={1.6} /></Joint>)}<Piece d={BODICE} tex="red" t={4} />
    {[-90, -72].map((v) => <Brad key={v} y={v} s={0.55} />)}
    {[-1, 1].map((k) => <Joint key={k} x={k * 36} y={-98} r={k * -14}><Piece d={DARM} tex="white" t={3} /><Piece d={DHAND} tex="white" t={3} /><Piece d={PUFF} tex="red" t={4} /></Joint>)}
    <Joint y={-110}><Piece d={DCOLLAR} tex="cream" t={3} /></Joint>
    <Joint y={-112} r={l.headR}><Joint y={-52}>
      <Joint x={-x * 0.4}><Piece d={DHAIR} tex="black" t={5} />{CURLS.map((c, i) => <Joint key={i} x={c.x} y={c.y}><Piece d={c.d} tex="black" t={3} /></Joint>)}</Joint>
      <Piece d={DH} tex="white" t={6} />
      {[-34, 34].map((c) => <Joint key={c} x={c + x * 0.9} y={18 + y}><g opacity={0.75}><Piece d={CHEEK} tex="pink" t={1} noShadow /></g></Joint>)}
      <path d="M38 -50L30 -34L39 -22L27 -8L33 6L26 16M30 -34L20 -30M27 -8L42 -4" transform={`translate(${x * 0.6} ${y * 0.5})`} stroke="#2a2030" strokeWidth={2.2} fill="none" opacity={0.85} />
      {[-21, 21].map((e) => <Joint key={e} x={e + x} y={-6 + y}>
        {l.lid > 0.9 ? <Piece d={DSHUT} tex="white" t={1.4} /> : <><Piece d={EYE} tex="white" t={1.6} /><ellipse rx={16} ry={18} fill="none" stroke="#2a2030" strokeWidth={2} /><g transform={`translate(${l.gazeX * 6.5} ${l.gazeY * 8})`}><Piece d={IRIS} tex="teal" t={1} noShadow /><circle r={5} fill="#0d0a12" /><circle cx={-3} cy={-4} r={2.2} fill="#fff" /></g>{l.lid > 0.1 && <Joint y={l.lid * 14 - 9}><Piece d={DLID} tex="white" t={1.2} /></Joint>}</>}
        <path d={l.lid > 0.9 ? "M-15 6Q0 13 15 6M-12 9l-4 6M0 11v7M12 9l4 6" : `M-16 ${-13 + l.lid * 14}Q0 ${-21 + l.lid * 16} 16 ${-13 + l.lid * 14}M-13 ${-16 + l.lid * 14}l-5 -6M0 ${-19 + l.lid * 15}v-8M13 ${-16 + l.lid * 14}l5 -6`} stroke="#1b1420" strokeWidth={2.6} fill="none" strokeLinecap="round" />
        <path d={`M-13 ${-31}Q0 -37 13 -31`} stroke="#4b3a3a" strokeWidth={2.4} fill="none" strokeLinecap="round" />
      </Joint>)}
      <Joint x={x * 1.35} y={12 + y}><Piece d={DNOSE} tex="white" t={2} /></Joint>
      <Joint x={x * 1.05} y={31 + y}>{l.jaw > 0.05 && <rect x={-11} y={-2} width={22} height={10 + l.jaw * 9} rx={3} fill="#170a12" />}<Joint y={l.jaw * 9}><Piece d={JAW} tex="white" t={1.4} /></Joint><Piece d={LIPS} tex="red" t={1} noShadow /><path d="M-13 -4V17M13 -4V17" stroke="#2a2030" strokeWidth={1.8} opacity={0.75} /></Joint>
      <Joint x={x * 0.3}><Piece d={PARTING} tex="black" t={2.4} />{LACE.map((c) => <Joint key={c.x} x={c.x} y={c.y - 8}><Piece d={c.d} tex="cream" t={1.6} /></Joint>)}<Piece d={BONNET} tex="red" t={5} /></Joint>
    </Joint></Joint>
  </g>;
};

/* ================= what the doll was watching ================= */
const r0 = rng(77);
/** Eyes open one at a time; no two alike. */
export const EYES = [[-128, -8, 13, 0], [96, -20, 17, 0.35], [-52, 14, 10, 0.75], [152, 12, 9, 0.95], [-6, -26, 19, 1.2], [-176, 18, 8, 1.35], [44, 10, 12, 1.5]].map(([x, y, r, at], i) => ({ x, y, r, at, d: torn(ellipse(0, 0, r, r * 1.12), 900 + i, 0.9, 4), tilt: (r0() - 0.5) * 30 }));
const FANG = Array.from({ length: 15 }, (_, i) => { const w = 8 + r0() * 5, l = 20 + r0() * 20; return cut([[-w, 0], [w, 0], [r0() * 4 - 2, l]] as Pt[], 910 + i, 0.9, 6); });
export const Eyes: React.FC<{ open: (at: number) => number; gx: number; gy: number; glow?: boolean }> = ({ open, gx, gy, glow }) => <g>{glow && <radialGradient id="eyeglow"><stop offset="0" stopColor="#d9b455" stopOpacity={0.42} /><stop offset="0.45" stopColor="#d9b455" stopOpacity={0.13} /><stop offset="1" stopColor="#d9b455" stopOpacity={0} /></radialGradient>}{EYES.map((e, i) => { const o = open(e.at); return o > 0.03 && <Joint key={i} x={e.x} y={e.y} r={e.tilt} sy={o}>{glow ? <circle r={e.r * 2.8} fill="url(#eyeglow)" /> : <><Piece d={e.d} tex="glow" t={1.5} noShadow /><ellipse cx={gx * e.r * 0.4} cy={gy * e.r * 0.4} rx={e.r * 0.2} ry={e.r * 0.72} fill="#0c0508" /></>}</Joint>; })}</g>;
export const Teeth: React.FC<{ w: number; open: number; show: number; fang?: number }> = ({ w, open, show, fang = 1 }) => {
  const at = (i: number) => (i / 14 - 0.5) * 2, up = (u: number) => u * u * -w * 0.24, m = 34 * open;
  return <g opacity={show}><path d={`M${-w} ${up(1)}Q0 ${w * 0.24} ${w} ${up(1)}Q0 ${w * 0.24 + m * 3} ${-w} ${up(1)}`} fill={fang > 1 ? "url(#throat)" : "#0a0306"} stroke="#6b4630" strokeWidth={2} />
    {FANG.map((d, i) => { const u = at(i), k = (w / 165) * (1 - Math.abs(u) * 0.45); return <g key={i}><Joint x={u * w * 0.93} y={up(u) + w * 0.115} sx={k * (1 + (fang - 1) * 0.3)} sy={k * fang}><Piece d={d} tex="cream" t={1.4} noShadow /></Joint>{i % 2 === 1 && <Joint x={u * w * 0.86} y={up(u) + w * 0.12 + m * 1.45 * (1 - u * u)} sx={k} sy={-k * 0.8 * fang}><Piece d={d} tex="cream" t={1.4} noShadow /></Joint>}</g>; })}</g>;
};
const SKULL = torn(spline([[-120, -40], [-148, -150], [-104, -262], [-30, -316], [40, -310], [112, -254], [146, -146], [122, -30], [134, 60], [98, 158], [38, 214], [-34, 218], [-96, 160], [-136, 64]]), 930, 9, 9), MASK = torn(spline([[-98, -50], [-118, -150], [-78, -240], [0, -274], [80, -236], [116, -146], [98, -40], [110, 52], [78, 142], [0, 188], [-76, 144], [-112, 54]]), 931, 5, 8);
const WISPS = Array.from({ length: 17 }, (_, i) => { const x = -128 + i * 16; return { x, y: -236 + Math.abs(x) * 0.55, r: x * -0.24 + (r0() - 0.5) * 16, d: cut([[-7, 0], [7, 0], [3, 130 + r0() * 130], [-2, 90]] as Pt[], 960 + i, 1.8, 11) }; });
const SOCKET = [[-52, -128, 34], [50, -134, 40], [-4, -196, 20], [-86, -74, 15], [88, -72, 17], [4, -92, 13]].map(([x, y, r], i) => ({ x, y, r, d: torn(ellipse(0, 0, r, r * 1.2), 980 + i, 2.4, 6), e: torn(ellipse(0, 0, r * 0.62, r * 0.66), 990 + i, 0.8, 4) }));
/** The whole face, for the one moment we get to see it. */
export const It: React.FC<{ jaw: number }> = ({ jaw }) => <g>
  {WISPS.map((w, i) => i % 2 === 0 && <Joint key={i} x={w.x * 1.15} y={w.y - 30} r={w.r * 1.7}><Piece d={w.d} tex="black" t={3} /></Joint>)}
  <Piece d={SKULL} tex="black" t={12} /><Piece d={MASK} tex="slate" t={5} />
  {SOCKET.map((e, i) => <Joint key={i} x={e.x} y={e.y}><Piece d={e.d} tex="black" t={1} noShadow /><Piece d={e.e} tex="glow" t={1.5} noShadow /><circle r={e.r * 0.13} fill="#080306" /></Joint>)}
  <Joint y={-8}><radialGradient id="throat"><stop offset="0" stopColor="#5e0f16" /><stop offset="1" stopColor="#0a0306" /></radialGradient><Teeth w={104} open={jaw} show={1} fang={2.5} /></Joint>
  {WISPS.map((w, i) => i % 4 === 1 && <Joint key={i} x={w.x} y={w.y - 40} r={w.r}><Piece d={w.d} tex="black" t={3} /></Joint>)}
</g>;
const UP = torn(limb(19, 14, 210), 940, 2.6, 9), LOW = torn(limb(15, 10, 200), 941, 2.4, 9), ITPALM = torn(spline([[-22, 8], [22, 8], [28, -16], [18, -34], [-18, -34], [-28, -16]]), 942, 1.8, 7);
const DIGIT = [0, 1, 2, 3, 4].map((i) => ({ a: torn(limb(7, 5.5, 46 + (i % 3) * 7), 943 + i, 1, 7), b: cut([[-5.5, -3], [5.5, -3], [4, 30], [0.5, 60 - (i % 2) * 8], [-4, 28]] as Pt[], 950 + i, 0.8, 7), l: 46 + (i % 3) * 7 }));
/** An arm that is far too long. curl 0 = fingers spread, 1 = hooked over an edge. */
export const LongArm: React.FC<{ from: Pt; to: Pt; bend: number; curl: number; r?: number; tap?: number }> = ({ from, to, bend, curl, r = 0, tap = 0 }) => {
  const s = ik(from[0], from[1], to[0], to[1], 210, 200, bend);
  return <g><Joint x={from[0]} y={from[1]} r={s.a1}><Piece d={UP} tex="black" t={5} /></Joint><Joint x={s.ex} y={s.ey} r={s.a2}><Piece d={LOW} tex="black" t={5} /></Joint><Brad x={s.ex} y={s.ey} />
    <Joint x={s.hx} y={s.hy} r={r}>{DIGIT.map((g, i) => { const k = i - 2, w = Math.sin(tap - i * 0.8) * 5 * (tap ? 1 : 0); return <Joint key={i} x={k * 10} y={-24} r={180 + k * 17 + w}><Piece d={g.a} tex="black" t={3.4} /><Joint y={g.l} r={(k >= 0 ? 1 : -1) * curl * 62 + curl * 40 * (k >= 0 ? 1 : -1)}><Piece d={g.b} tex={"slate" as Tex} t={3} /></Joint><Brad y={g.l} s={0.5} /></Joint>; })}<Piece d={ITPALM} tex="black" t={4.5} /></Joint></g>;
};
