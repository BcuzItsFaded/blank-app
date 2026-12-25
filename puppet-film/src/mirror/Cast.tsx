import React from "react";
import { cut, ellipse, limb, poly, Pt, rect, spline, torn } from "../lib/shapes";
import { Joint, Piece, Tex } from "../puppet/Paper";
import { Brows, Face } from "../puppet/Face";
import type { Design } from "../puppet/Puppet";

const SKIN: Tex = "skinA", HAIR: Tex = "brick";
const FRECK = [[-34, 20], [-24, 26], [-40, 29], [24, 25], [34, 19], [39, 28]].map(([x, y], i) => ({ x, y, d: cut(ellipse(0, 0, 2.8, 2.5), 1870 + i, 0.3, 3) }));
const HEAD = cut(spline([[-58, -60], [0, -78], [58, -60], [74, 0], [63, 48], [27, 74], [-27, 74], [-63, 48], [-74, 0]]), 1801, 0.9), EAR = cut(ellipse(0, 0, 14, 18), 1802, 0.6, 7), NOSE = cut(ellipse(0, 0, 11, 9), 1803, 0.5, 5), BROW = cut(rect(-16, -4, 32, 8, 3), 1804, 0.8, 6);
const CURL = [[-66, -34, 24], [-54, -66, 27], [-24, -88, 29], [12, -94, 31], [44, -78, 28], [66, -46, 24]].map(([x, y, r], i) => ({ x, y, d: cut(ellipse(0, 0, r, r * 0.96), 1805 + i, 1.4, 8) })), BACK = cut(spline([[-78, 6], [-86, -44], [-50, -96], [10, -112], [62, -90], [86, -40], [78, 6]]), 1812, 1.6, 10), QUIFF = [[-46, -50, 19], [-18, -58, 20], [12, -60, 21], [40, -50, 18]].map(([x, y, r], i) => ({ x, y, d: cut(ellipse(0, 0, r, r * 0.8), 1813 + i, 1.2, 7) }));
const STRIP = cut(rect(-19, -7, 38, 14, 6), 1820, 0.5, 7), PAD = cut(rect(-7, -6, 14, 12, 2), 1821, 0.4, 6);
const TOP = cut(poly([[-38, -106], [38, -106], [47, -40], [48, 16], [-48, 16], [-47, -40]], 13), 1822, 1), COLLAR = cut(poly([[-28, -108], [28, -108], [16, -88], [0, -96], [-16, -88]], 2), 1823, 0.7, 7), DISC = cut(ellipse(0, -46, 32, 33), 1824, 0.8, 8);
/** The letter on his pyjamas. Which way it faces tells you which side of the glass he came from. */
const LETTER = cut([[-15, -70], [18, -70], [18, -59], [-3, -59], [-3, -52], [13, -52], [13, -41], [-3, -41], [-3, -33], [19, -33], [19, -22], [-15, -22]] as Pt[], 1825, 0.6, 12);
const PALM = cut(spline([[-11, -5], [11, -5], [14, 10], [8, 23], [-7, 23], [-13, 10]]), 1826, 0.5, 6), THUMB = cut(spline([[5, 1], [14, 0], [19, 10], [14, 16], [8, 11]]), 1827, 0.4, 5), POINT = cut(rect(-5, 10, 10, 36, 4), 1828, 0.4, 6), FING = [-9, -3, 4, 10].map((x, i) => ({ d: cut(rect(x - 3.4, 12, 6.8, 24 - Math.abs(i - 1.4) * 4, 3), 1829 + i, 0.4, 6), tex: SKIN, t: 2.6 }));
const LONG = [-12, -4, 4, 12].map((x, i) => ({ d: cut([[x - 4, 10], [x + 4, 10], [x * 1.7 + 3, 48], [x * 2, 74 - Math.abs(i - 1.5) * 9], [x * 1.7 - 3, 46]] as Pt[], 1834 + i, 0.8, 8), tex: SKIN, t: 2.8 }));
const palm = [{ d: PALM, tex: SKIN, t: 3.4 }, { d: THUMB, tex: SKIN, t: 2.5 }];
const GRIN = cut(spline([[-52, -16], [-26, 0], [0, 5], [26, 0], [52, -16], [40, 16], [0, 34], [-40, 16]]), 1840, 0.8, 7), GT = Array.from({ length: 11 }, (_, i) => { const u = i / 5 - 1; return { x: u * 42, y: 3 - u * u * 13, d: cut(poly([[-3.8, -2], [3.8, -2], [3.2, 13 - Math.abs(u) * 3], [-3.2, 13 - Math.abs(u) * 3]], 1), 1841 + i, 0.4, 5) }; }), HOLLOW = torn(ellipse(0, 0, 25, 27), 1860, 1.6, 6);
export type Look = { /** art printed back to front */ flipped?: boolean; grin?: number; hollow?: number; claws?: boolean };
export const makeEli = (k: Look): Design => ({
  hipHeight: 152, hipGap: 18, thigh: 70, shin: 70, upper: 66, fore: 62, shoulderY: -92, nearShoulderX: -33, farShoulderX: 32, neckY: -110,
  parts: {
    upper: { d: cut(limb(18, 15, 66), 1861), tex: "skyfar", t: 4 }, fore: { d: cut(limb(15, 13, 54), 1862), tex: "skyfar", t: 4 }, cuff: { d: cut(rect(-15, 44, 30, 10, 3), 1863, 0.6, 7), tex: "mustard", t: 2.4 },
    thigh: { d: cut(limb(20, 17, 70), 1864), tex: "skyfar", t: 4 }, shin: { d: cut(limb(17, 16, 60), 1865), tex: "skyfar", t: 4 }, boot: [{ d: cut(spline([[-17, -10], [8, -13], [36, 2], [40, 20], [-18, 21], [-20, 6]]), 1866, 0.8, 9), tex: "brick", t: 5 }],
    hands: { mitt: k.claws ? [...LONG, ...palm] : palm, fist: k.claws ? [...LONG, ...palm] : [...FING, ...palm], point: [{ d: POINT, tex: SKIN, t: 3 }, ...palm] },
  },
  Body: () => <g><Piece d={TOP} tex="skyfar" t={6} /><Piece d={DISC} tex="cream" t={2.4} /><Joint sx={k.flipped ? -1 : 1}><Piece d={LETTER} tex="brick" t={2.4} /></Joint><Piece d={COLLAR} tex="mustard" t={3} /></g>,
  Head: ({ p }) => {
    const f = p.face, y = f.yaw * 12, s = k.flipped ? -1 : 1, grin = k.grin ?? 0, hollow = k.hollow ?? 0;
    return <Joint y={-66}>
      <Joint x={-y * 0.6}><Piece d={BACK} tex={HAIR} t={6} /></Joint><Joint x={(f.yaw > 0 ? -75 : 75) - y * 0.4} y={8}><Piece d={EAR} tex={SKIN} t={3} /></Joint>
      <Piece d={HEAD} tex={SKIN} t={7} />
      {FRECK.map((k) => <Joint key={k.d} x={k.x + y * 1.5} y={k.y + f.pitch * 8}><Piece d={k.d} tex="kraftdk" t={0.6} noShadow rim={0} /></Joint>)}
      <Joint x={s * -42 + y * 1.6} y={33 + f.pitch * 8} r={s * -24}><Piece d={STRIP} tex="cream" t={2} /><Piece d={PAD} tex="pink" t={1} noShadow /></Joint>
      <Joint y={6}><Face f={f} skin={SKIN} nose={<Piece d={NOSE} tex="skinB" t={3} />} mouthY={39} /></Joint>
      {hollow > 0.02 && [-28, 28].map((e) => <Joint key={e} x={e + f.yaw * 23} y={-6 + f.pitch * 13} sx={hollow} sy={hollow}><Piece d={HOLLOW} tex="black" t={1.5} noShadow /><circle r={5} fill="#fff6d8" /><circle r={11} fill="#fff6d8" opacity={0.18} /></Joint>)}
      {grin > 0.02 && <Joint x={f.yaw * 24} y={40 + f.pitch * 13} sx={0.5 + grin * 0.62} sy={0.25 + grin * 0.8}><Piece d={GRIN} tex="maroon" t={1.6} />{GT.map((g) => <Joint key={g.x} x={g.x} y={g.y}><Piece d={g.d} tex="white" t={1} noShadow /></Joint>)}{GT.slice(1, 10).map((g) => <Joint key={g.x} x={g.x * 0.9} y={29 - (g.x / 42) ** 2 * 17} sy={-0.8}><Piece d={g.d} tex="cream" t={1} noShadow /></Joint>)}</Joint>}
      <Joint x={y * 0.4}>{CURL.map((c) => <Joint key={c.x} x={c.x} y={c.y}><Piece d={c.d} tex={HAIR} t={4} /></Joint>)}{QUIFF.map((c) => <Joint key={c.x} x={c.x * s} y={c.y}><Piece d={c.d} tex={HAIR} t={3.4} /></Joint>)}</Joint>
      {hollow < 0.5 && <Joint y={13}><Brows f={{ ...f, browY: Math.min(f.browY, 8) }} d={BROW} tex="umber" /></Joint>}
    </Joint>;
  },
});
