import React from "react";
import { cut, ellipse, limb, poly, Pt, rect, rng, spline, torn } from "../lib/shapes";
import { Brad, Joint, Piece, Tex } from "../puppet/Paper";
import { Brows, Face } from "../puppet/Face";
import type { Design } from "../puppet/Puppet";

/* ================= Nell ================= */
const HEAD = cut(spline([[-60, -62], [0, -80], [60, -62], [76, 0], [62, 48], [26, 72], [-26, 72], [-62, 48], [-76, 0]]), 401, 0.9), EAR = cut(ellipse(0, 0, 13, 17), 402, 0.6, 7);
const BOB = cut(spline([[-88, 58], [-94, -20], [-70, -84], [0, -108], [70, -84], [94, -20], [88, 58], [58, 74], [40, 40], [-40, 40], [-58, 74]]), 403, 1.6, 10);
const FRINGE = cut([[-78, -14], [-74, -64], [-40, -92], [0, -98], [40, -92], [74, -64], [78, -14], [60, -30], [44, -24], [28, -34], [10, -26], [-8, -34], [-26, -26], [-44, -34], [-60, -24]] as Pt[], 404, 1, 9);
export const BOW = cut(spline([[0, 0], [-34, -22], [-40, 4], [-32, 20], [0, 4], [32, 20], [40, 4], [34, -22]]), 405, 0.8, 7);
const KNOT = cut(ellipse(0, 2, 9, 10), 406, 0.5, 6), NOSE = cut(ellipse(0, 0, 9, 7), 407, 0.5, 5), BROW = cut(rect(-15, -3, 30, 7, 3), 408, 0.7, 6), CHEEK = cut(ellipse(0, 0, 12, 9), 409, 0.5, 6);
const DRESS = cut(poly([[-34, -104], [34, -104], [44, -40], [70, 62], [-70, 62], [-44, -40]], 12), 410, 1), FRILL = torn(rect(-71, 48, 142, 18), 411, 1.8, 7), CARDI = cut(poly([[-40, -108], [-4, -108], [-10, 18], [-52, 20], [-48, -50]], 10), 412, 0.9), COLLAR = cut(spline([[-30, -5], [0, -10], [30, -5], [32, 9], [8, 12], [0, 5], [-8, 12], [-32, 9]]), 413, 0.5, 6);
const PALM = cut(spline([[-11, -5], [11, -5], [14, 10], [8, 23], [-7, 23], [-13, 10]]), 414, 0.5, 6), POINT = cut(rect(-5, 10, 9, 28, 4), 415, 0.4, 6), THUMB = cut(spline([[5, 1], [14, 0], [19, 10], [14, 16], [8, 11]]), 416, 0.4, 5);
const palm = [{ d: PALM, tex: "skinB" as const, t: 3.4 }, { d: THUMB, tex: "skinB" as const, t: 2.5 }];
export const Nell: Design = {
  hipHeight: 150, hipGap: 17, thigh: 70, shin: 68, upper: 66, fore: 62, shoulderY: -92, nearShoulderX: -31, farShoulderX: 30, neckY: -108,
  parts: {
    upper: { d: cut(limb(17, 14, 66), 420), tex: "mustard", t: 4 }, fore: { d: cut(limb(14, 11, 54), 421), tex: "mustard", t: 4 }, cuff: { d: cut(rect(-13, 45, 26, 9, 3), 422, 0.6, 7), tex: "cream", t: 2.4 },
    thigh: { d: cut(limb(15, 13, 70), 423), tex: "skinB", t: 4 }, shin: { d: cut(limb(13, 11, 66), 424), tex: "cream", t: 4 }, boot: [{ d: cut(spline([[-16, -8], [8, -10], [36, 4], [40, 20], [-18, 21], [-20, 6]]), 425, 0.6, 9), tex: "red", t: 4.4 }],
    hands: { mitt: palm, fist: palm, point: [{ d: POINT, tex: "skinB", t: 3 }, ...palm] },
  },
  Body: () => <g><Piece d={DRESS} tex="cream" t={6} /><Piece d={FRILL} tex="white" t={2.6} /><Piece d={CARDI} tex="mustard" t={4} /><Joint sx={-1}><Piece d={CARDI} tex="mustard" t={4} /></Joint>{[-70, -44, -18].map((y) => <Brad key={y} x={-12} y={y} s={0.55} />)}</g>,
  Head: ({ p }) => {
    const f = p.face, y = f.yaw * 12;
    return <g><Joint y={-68}>
      <Joint x={-y * 0.6} r={p.swing * 0.3}><Piece d={BOB} tex="brown" t={6} /></Joint>
      <Joint x={(f.yaw > 0 ? -76 : 76) - y * 0.4} y={8}><Piece d={EAR} tex="skinB" t={3} /></Joint>
      <Piece d={HEAD} tex="skinB" t={7} />
      {[-42, 42].map((x) => <Joint key={x} x={x + y * 1.7} y={26 + f.pitch * 8}><Piece d={CHEEK} tex="pink" t={1} noShadow /></Joint>)}
      <Joint y={6}><Face f={f} skin="skinB" nose={<Piece d={NOSE} tex="pink" t={3} />} mouthY={38} /></Joint>
      <Joint x={y * 0.4}><Piece d={FRINGE} tex="brown" t={4.5} /></Joint><Joint y={8}><Brows f={f} d={BROW} tex="brown" /></Joint>
      <Joint x={30 + y * 0.8} y={-94} r={14 + p.swing}><Piece d={BOW} tex="red" t={4} /><Piece d={KNOT} tex="red" t={3} /></Joint>
    </Joint><Joint y={3}><Piece d={COLLAR} tex="white" t={3} /></Joint></g>;
  },
};
const LH = "M-15 0A15 17 0 0 1 15 0", LCAP = cut(poly([[-15, 0], [15, 0], [24, 17], [-24, 17]], 3), 430, 0.6, 8), LGLASS = cut(rect(-19, 16, 38, 48, 4), 431, 0.5, 9), LBASE = cut(rect(-25, 62, 50, 13, 3), 432, 0.6, 8), FLAME = cut(spline([[0, 24], [8, 42], [5, 55], [-5, 55], [-8, 42]]), 433, 0.4, 5);
export const Lantern: React.FC<{ lit: number }> = ({ lit }) => <g><path d={LH} fill="none" stroke="#2a2627" strokeWidth={4} transform="translate(0 2)" /><Piece d={LGLASS} tex={lit > 0.05 ? "glow" : "slate"} t={2} /><g opacity={lit}><Piece d={FLAME} tex="white" t={1} noShadow /></g><path d="M-19 16V64M19 16V64M0 16V24" stroke="#2a2627" strokeWidth={4.5} /><Piece d={LCAP} tex="black" t={4} /><Piece d={LBASE} tex="black" t={4} /></g>;

/* ================= The Cutter ================= */
const GOWN = cut([[-52, -262], [-20, -284], [20, -284], [52, -262], [58, -170], [40, -40], [66, 180], [118, 462], [84, 474], [58, 460], [28, 476], [-4, 462], [-36, 476], [-66, 460], [-94, 474], [-118, 460], [-66, 180], [-40, -40], [-58, -170]] as Pt[], 440, 1.5, 15);
const SEAM = cut(poly([[-6, -270], [6, -270], [18, 450], [-14, 450]]), 441, 1.4, 16), NECK = cut(rect(-13, -66, 26, 90, 8), 442, 0.9), TAPE = cut(spline([[-46, -4], [0, -18], [46, -4], [44, 12], [0, 6], [-44, 12]]), 443, 0.6, 8), TAPEND = cut(rect(-9, 0, 18, 210), 444, 0.8, 12);
const SKULL = cut(spline([[-50, -92], [0, -112], [50, -92], [60, -30], [44, 44], [16, 92], [-16, 92], [-44, 44], [-60, -30]]), 445, 1.3), SOCK = torn(ellipse(0, 0, 17, 23), 446, 1.8, 5), GRIN = torn(spline([[-46, -8], [-20, 5], [0, 8], [20, 5], [46, -8], [24, 17], [0, 22], [-24, 17]]), 447, 1.2, 5), TOOTH = cut(poly([[-5, -7], [5, -7], [3, 8], [-3, 8]]), 448, 0.6, 5);
const HAT = cut(spline([[-118, 0], [-60, -14], [0, -18], [60, -14], [118, 0], [60, 15], [0, 19], [-60, 15]]), 449, 1.2), CROWN = cut(poly([[-54, 0], [-46, -66], [44, -74], [54, 0]], 12), 450, 1.2), HATBAND = cut(rect(-54, -20, 108, 17), 451, 0.9);
const HAIR = Array.from({ length: 9 }, (_, i) => { const r = rng(i + 60), w = 7 + r() * 7, l = 170 + r() * 130; return { x: -58 + i * 14.5, d: cut([[-w, 0], [w, 0], [w * 0.7, l * 0.6], [1, l], [-w * 0.8, l * 0.55]] as Pt[], 460 + i, 1.4, 12) }; });
const finger = (x: number, r: number, l: number, s: number) => { const a = (r * Math.PI) / 180, tr = (px: number, py: number): Pt => [x + px * Math.cos(a) - py * Math.sin(a), 22 + px * Math.sin(a) + py * Math.cos(a)]; return { d: cut([tr(-6, 0), tr(6, 0), tr(7, l * 0.48), tr(4, l * 0.52), tr(1, l), tr(-5, l * 0.5)], s, 0.7, 9), tex: "cream" as const, t: 3 }; };
const claw = [finger(-11, 13, 92, 471), finger(-4, 4, 112, 472), finger(5, -5, 106, 473), finger(12, -15, 86, 474), finger(16, -52, 56, 475), { d: cut(spline([[-14, -8], [14, -8], [19, 14], [10, 32], [-12, 32], [-18, 14]]), 476, 0.7, 7), tex: "cream" as const, t: 4 }];
/** One half of a pair of tailor's shears, pivot at the origin, blade down +y, ring up. */
const BLADE = cut([[-9, -8], [7, -10], [13, 40], [9, 150], [2, 196], [-5, 120]] as Pt[], 480, 0.5, 14), SHANK = cut(poly([[-8, 6], [8, 6], [22, -52], [8, -56]], 4), 481, 0.5, 9), RING = "M22 -88A21 25 0 1 1 21.9 -88Z";
export const Shears: React.FC<{ open: number }> = ({ open }) => <g>{[1, -1].map((k) => <Joint key={k} r={k * open}><Joint sx={k}><g transform="translate(0 2)"><path d={RING} fill="none" stroke="#090a1c" strokeWidth={11} opacity={0.5} /></g><path d={RING} fill="none" stroke="#5c1f1c" strokeWidth={11} /><path d={RING} fill="none" stroke="#a5382f" strokeWidth={6} /><Piece d={SHANK} tex="red" t={4} /><Piece d={BLADE} tex="grey" t={4} /><path d="M8 30L5 170" stroke="#fff" strokeWidth={2.2} opacity={0.75} /></Joint></Joint>)}<Brad s={1.7} /></g>;

export type CutterLook = { veil: number; jaw: number; glint: number; gaze: number; hands: boolean };
export const makeCutter = (look: CutterLook): Design => ({
  hipHeight: 470, hipGap: 0, thigh: 0, shin: 0, upper: 225, fore: 215, shoulderY: -248, nearShoulderX: -46, farShoulderX: 44, neckY: -272,
  parts: { upper: { d: cut(limb(19, 12, 225), 490), tex: "black", t: 5 }, fore: { d: cut(limb(12, 8, 205), 491), tex: "black", t: 5 }, cuff: { d: torn(rect(-14, 180, 28, 20), 492, 2, 6), tex: "grey", t: 2.6 }, hands: look.hands ? { mitt: claw, fist: claw, point: claw } : { mitt: [], fist: [], point: [] } },
  BackBody: () => null,
  Body: () => <g><Piece d={NECK} tex="cream" t={3} /><Piece d={GOWN} tex="black" t={8} /><Piece d={SEAM} tex="navydk" t={2} />{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M-9 ${-236 + i * 30}L9 ${-228 + i * 30}M9 ${-238 + i * 30}L-9 ${-226 + i * 30}`} stroke="#b9b4b0" strokeWidth={2.4} opacity={0.7} />)}</g>,
  Head: ({ p }) => {
    const y = p.face.yaw * 15, v = look.veil;
    return <g>
      <Joint y={-46}><Piece d={NECK} tex="cream" t={4} /></Joint>
      <Joint y={-138}>
        {HAIR.map((h, i) => (i < 3 || i > 5) && <Joint key={i} x={h.x * 1.12 - y * 0.5} y={-74} r={p.swing * 0.25 + (i - 4) * -0.7}><Piece d={h.d} tex="black" t={3} /></Joint>)}
        <Piece d={SKULL} tex="cream" t={7} />
        {[-24, 24].map((x) => <Joint key={x} x={x + y} y={-22 + p.face.pitch * 10} r={x > 0 ? -9 : 9}><path d={SOCK} fill="#07040b" /><path d={SOCK} fill="none" stroke="#c39a68" strokeWidth={2} /><g opacity={look.glint}><circle cx={look.gaze * 7} cy={2} r={9} fill="#fff" opacity={0.18} /><circle cx={look.gaze * 7} cy={2} r={3.4} fill="#fffbe8" /></g></Joint>)}
        <Joint x={y * 1.05} y={34 + p.face.pitch * 10}>
          <Joint sy={0.45 + look.jaw * 1.25}><path d={GRIN} fill="#07040b" /><path d={GRIN} fill="none" stroke="#c39a68" strokeWidth={2} /></Joint>
          {[-30, -20, -10, 0, 10, 20, 30].map((x) => <Joint key={x} x={x} y={-Math.abs(x) * 0.18 + 5}><Piece d={TOOTH} tex="white" t={1} noShadow /></Joint>)}
          {look.jaw > 0.25 && [-22, -11, 0, 11, 22].map((x) => <Joint key={x} x={x} y={4 + look.jaw * 24 - Math.abs(x) * 0.35} r={180}><Piece d={TOOTH} tex="white" t={1} noShadow /></Joint>)}
          <path d="M-46 -8L-58 -22M46 -8L58 -22M-52 -20L-60 -12M52 -20L60 -12" stroke="#5a1f24" strokeWidth={2.6} />
        </Joint>
        {v > 0.02 && HAIR.map((h, i) => <Joint key={i} x={h.x * (0.8 + (1 - v) * 0.6)} y={-80} r={(i - 4) * -1.2 * (1 - v)} sx={0.25 + v * 1.1}><Piece d={h.d} tex="black" t={3} /></Joint>)}
        <Joint x={y * 0.3} y={-78} r={-3}><Piece d={CROWN} tex="black" t={6} /><Piece d={HATBAND} tex="maroon" t={3} /><Piece d={HAT} tex="black" t={5} />{[[-24, -42, "red"], [4, -50, "mustard"], [22, -40, "teal"]].map(([x, yy, c]) => <g key={x as number}><path d={`M${x} ${yy}l6 22`} stroke="#b9b4b0" strokeWidth={2} /><circle cx={x as number} cy={yy as number} r={5} fill={`url(#t-${c})`} /></g>)}</Joint>
      </Joint>
      <Piece d={TAPE} tex="mustard" t={3} />{[-28, 26].map((x, i) => <Joint key={x} x={x} y={4} r={p.swing * 0.4 + (i ? -3 : 4)}><Piece d={TAPEND} tex="mustard" t={2} />{Array.from({ length: 13 }, (_, k) => <path key={k} d={`M-9 ${14 + k * 15}h${k % 3 ? 7 : 13}`} stroke="#2a2627" strokeWidth={2} />)}</Joint>)}
    </g>;
  },
});

/* ================= the paper children ================= */
const D_ARMS = cut([[-96, -30], [-30, -26], [30, -26], [96, -30], [97, -11], [28, -6], [-28, -6], [-97, -11]] as Pt[], 500, 1.1, 10), D_HEAD = cut(ellipse(0, -66, 37, 39), 501, 1, 8), D_BODY = cut(poly([[-24, -34], [24, -34], [40, 56], [-40, 56]], 7), 502, 1), D_LEG = [cut(rect(-27, 48, 19, 62, 7), 503, 0.9, 9), cut(rect(8, 48, 19, 62, 7), 504, 0.9, 9)];
const D_SLEEVE = cut([[-66, -29], [66, -29], [66, -9], [-66, -9]] as Pt[], 505, 1, 9), SHORTS = cut(poly([[-34, 18], [34, 18], [37, 62], [5, 62], [0, 44], [-5, 62], [-37, 62]], 3), 506, 0.8, 9), SKIRT = cut(poly([[-27, -2], [27, -2], [46, 60], [-46, 60]], 5), 507, 1.1, 9);
const D_CAP = cut(spline([[-40, -82], [-20, -110], [22, -110], [40, -82], [54, -76], [0, -72]]), 508, 0.9, 7), BRAID = cut(spline([[-6, 0], [6, 0], [9, 26], [3, 56], [-6, 30]]), 509, 1.2, 6), D_HAIR = cut(spline([[-42, -52], [-40, -92], [0, -112], [40, -92], [42, -52], [28, -80], [0, -86], [-28, -80]]), 510, 1.2, 7), D_TIE = cut(poly([[-20, -34], [20, -34], [0, -6]], 2), 511, 0.7, 7), D_BOB = cut(spline([[-46, -30], [-46, -88], [0, -112], [46, -88], [46, -30], [30, -34], [30, -72], [0, -80], [-30, -72], [-30, -34]]), 512, 1.2, 7);
export type DollLook = { eyes: number; head: number; gaze: number; swing: number };
const KIDS: { paper: Tex; top: Tex; low: Tex; kind: 0 | 1 | 2 | 3 | 4 }[] = [{ paper: "cream", top: "slate", low: "brown", kind: 0 }, { paper: "cream", top: "pink", low: "plum", kind: 1 }, { paper: "cream", top: "grey", low: "navydk", kind: 2 }, { paper: "cream", top: "teal", low: "green", kind: 3 }, { paper: "white", top: "mustard", low: "cream", kind: 4 }];
export const Doll: React.FC<{ i: number; look: DollLook }> = ({ i, look }) => {
  const k = KIDS[i], girl = k.kind % 2 === 1 || k.kind === 4, g = look.gaze * 4;
  return <Joint r={look.swing}>
    <Piece d={D_ARMS} tex={k.paper} t={2.6} />{D_LEG.map((d) => <Piece key={d} d={d} tex={k.paper} t={2.6} />)}<Piece d={D_BODY} tex={k.paper} t={2.6} />
    <Piece d={D_SLEEVE} tex={k.top} t={1.5} /><Piece d={D_BODY} tex={k.top} t={1.5} />{girl ? <Piece d={SKIRT} tex={k.low} t={1.8} /> : <Piece d={SHORTS} tex={k.low} t={1.8} />}
    {k.kind === 2 && <Piece d={D_TIE} tex="white" t={1.5} />}{k.kind === 4 && [-22, -10].map((y) => <circle key={y} cx={0} cy={y + 4} r={3} fill="#a97a26" />)}
    <Joint y={-30} r={look.head}><Joint y={30}>
      {k.kind === 1 && [-38, 38].map((x) => <Joint key={x} x={x} y={-58}><Piece d={BRAID} tex="brown" t={2} /></Joint>)}
      <Piece d={D_HEAD} tex={k.paper} t={2.8} />
      {k.kind === 0 ? <Piece d={D_CAP} tex="brown" t={2.4} /> : k.kind === 4 ? <><Piece d={D_BOB} tex="brown" t={2.4} /><Joint x={18} y={-108} r={12} sx={0.6} sy={0.6}><Piece d={BOW} tex="red" t={3} /></Joint></> : <Piece d={D_HAIR} tex={k.kind === 2 ? "black" : "brown"} t={2.2} />}
      {[-14, 14].map((x) => <g key={x} transform={`translate(${x} -62)`}>
        {look.eyes < 0.5 ? <path d="M-8 0Q0 7 8 0M-6 4l-2 4M0 5v5M6 4l2 4" stroke="#33242a" strokeWidth={2.6} fill="none" strokeLinecap="round" /> : <><ellipse rx={9.5} ry={11.5} fill="#33242a" /><ellipse rx={8} ry={10} fill="#fffdf4" /><circle cx={g} r={3.6} fill="#120a10" /></>}
        {k.kind === 3 && <circle r={12} fill="none" stroke="#2a2627" strokeWidth={2.4} />}</g>)}
      <path d={look.eyes < 0.5 ? "M-8 -42Q0 -39 8 -42" : "M-9 -40Q0 -47 9 -40"} stroke="#6b2a2a" strokeWidth={3} fill="none" strokeLinecap="round" />
    </Joint></Joint>
  </Joint>;
};
