import React from "react";
import { cut, ellipse, limb, poly, Pt, rect, rng, spline, torn } from "../lib/shapes";
import { Brad, Joint, Piece, Tex } from "../puppet/Paper";
import { Brows, Face } from "../puppet/Face";
import type { Design } from "../puppet/Puppet";

/** A fan of loose straw, hanging down +y. */
const straw = (n: number, w: number, len: number, fan: number, seed: number): string => {
  const r = rng(seed), p: Pt[] = [[-w, -8]];
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n - 0.5, l = len * (0.6 + r() * 0.5), x = u * 2 * w, a = u * fan + (r() - 0.5) * 0.25; p.push([x + Math.sin(a) * l - 1.5, Math.cos(a) * l], [x + Math.sin(a) * l + 1.5, Math.cos(a) * l - 2], [x + w / n, 6 + r() * 8]); }
  return cut([...p, [w, -8]], seed, 0.5, 14);
};

/* ================= Ivy ================= */
const HEAD = cut(spline([[-58, -60], [0, -78], [58, -60], [74, 0], [62, 48], [26, 73], [-26, 73], [-62, 48], [-74, 0]]), 1301, 0.9), EAR = cut(ellipse(0, 0, 13, 17), 1302, 0.6, 7), HAIRB = cut(spline([[-80, 30], [-88, -30], [-60, -90], [0, -106], [60, -90], [88, -30], [80, 30], [40, 46], [-40, 46]]), 1303, 1.2, 10);
const PART = cut([[-76, 2], [-76, -48], [-46, -86], [0, -98], [46, -86], [76, -48], [76, 2], [64, -26], [36, -52], [2, -66], [-34, -50], [-64, -24]] as Pt[], 1304, 1, 9), LINK = [0, 1, 2, 3].map((i) => cut(ellipse(0, 0, 17 - i * 2, 16 - i), 1305 + i, 0.9, 6)), TIE = cut(rect(-9, -5, 18, 10, 3), 1310, 0.6, 6), TUFT = cut(poly([[-8, 0], [8, 0], [11, 24], [0, 30], [-11, 24]], 2), 1311, 1, 6);
const NOSE = cut(ellipse(0, 0, 9, 8), 1312, 0.5, 5), BROW = cut(rect(-15, -3, 30, 7, 3), 1313, 0.7, 6), CHEEK = cut(ellipse(0, 0, 12, 9), 1314, 0.5, 6);
const JUMPER = cut(poly([[-38, -106], [38, -106], [46, -40], [46, 6], [-46, 6], [-46, -40]], 13), 1315, 1), BIB = cut(poly([[-27, -76], [27, -76], [30, -42], [47, -36], [48, 16], [-48, 16], [-47, -36], [-30, -42]], 4), 1316, 0.9), POCKET = cut(rect(-15, -62, 30, 24, 4), 1317, 0.7, 8), STRAP = [-1, 1].map((k) => cut(poly([[k * 17 - 6, -108], [k * 17 + 6, -108], [k * 21 + 6, -70], [k * 21 - 6, -70]]), 1319 + k, 0.7, 9));
const PALM = cut(spline([[-11, -5], [11, -5], [14, 10], [8, 23], [-7, 23], [-13, 10]]), 1321, 0.5, 6), THUMB = cut(spline([[5, 1], [14, 0], [19, 10], [14, 16], [8, 11]]), 1322, 0.4, 5), FING = [-9, -3, 3, 9].map((x, i) => cut(limb(3.6, 3, 15), 1323 + i, 0.3, 5)), POINT = cut(rect(-5, 10, 9, 28, 4), 1327, 0.4, 6);
const palm = [{ d: PALM, tex: "skinA" as const, t: 3.4 }, { d: THUMB, tex: "skinA" as const, t: 2.5 }];
const WRAP = cut(spline([[-42, -8], [0, -14], [42, -8], [46, 10], [22, 20], [0, 16], [-22, 20], [-46, 10]]), 1330, 0.9, 8), TAIL = cut(poly([[-13, 0], [13, 0], [17, 92], [-15, 96]], 3), 1331, 1, 9), FRINGE = cut([[-15, 0], [17, 0], [17, 16], [11, 8], [7, 18], [1, 8], [-4, 18], [-9, 8], [-15, 17]] as Pt[], 1332, 0.6, 7), KNOT = cut(ellipse(0, 0, 13, 12), 1333, 0.7, 6), BAR = [30, 58].map((y, i) => cut(rect(-15, y, 31, 9), 1334 + i, 0.7, 8));
/** Ivy's red scarf. The colour to remember. */
export const Scarf: React.FC<{ swing: number }> = ({ swing }) => <g><Piece d={WRAP} tex="red" t={5} /><Joint x={-20} y={10} r={6 + swing}><Piece d={TAIL} tex="red" t={4} />{BAR.map((b) => <Piece key={b} d={b} tex="cream" t={1} noShadow />)}<Joint y={92}><Piece d={FRINGE} tex="red" t={2.5} /></Joint></Joint><Joint x={-20} y={8}><Piece d={KNOT} tex="red" t={4} /></Joint></g>;
export const Ivy: Design = {
  hipHeight: 150, hipGap: 18, thigh: 70, shin: 68, upper: 66, fore: 62, shoulderY: -92, nearShoulderX: -33, farShoulderX: 32, neckY: -108,
  parts: {
    upper: { d: cut(limb(18, 15, 66), 1340), tex: "cream", t: 4 }, fore: { d: cut(limb(15, 12, 54), 1341), tex: "cream", t: 4 }, cuff: { d: cut(rect(-14, 43, 28, 11, 3), 1342, 0.6, 7), tex: "mustard", t: 2.4 },
    thigh: { d: cut(limb(20, 17, 70), 1343), tex: "skyfar", t: 4 }, shin: { d: cut(limb(17, 15, 60), 1344), tex: "skyfar", t: 4 }, boot: [{ d: cut(spline([[-17, -22], [12, -22], [14, -4], [36, 4], [40, 20], [-18, 21]]), 1345, 0.6, 9), tex: "mustard", t: 4.4 }],
    hands: { mitt: palm, fist: palm, point: [{ d: POINT, tex: "skinA", t: 3 }, ...palm] },
  },
  Body: () => <g><Piece d={JUMPER} tex="cream" t={6} /><Piece d={BIB} tex="skyfar" t={4} />{STRAP.map((s) => <Piece key={s} d={s} tex="skyfar" t={2.6} />)}<Piece d={POCKET} tex="sky" t={2.4} />{[-21, 21].map((x) => <Brad key={x} x={x} y={-70} s={0.7} />)}</g>,
  Head: ({ p }) => {
    const f = p.face, y = f.yaw * 12;
    return <g><Joint y={-66}>
      <Joint x={-y * 0.6}><Piece d={HAIRB} tex="black" t={6} /></Joint>
      {[-1, 1].map((k) => <Joint key={k} x={k * 74 - y * 0.6} y={34} r={k * -7 + p.swing}>{LINK.map((l, i) => <Joint key={i} y={i * 21} r={p.swing * 0.4 * i}><Piece d={l} tex="black" t={3} /></Joint>)}<Joint y={82}><Piece d={TUFT} tex="black" t={2.5} /><Piece d={TIE} tex="mustard" t={2} /></Joint></Joint>)}
      <Joint x={(f.yaw > 0 ? -74 : 74) - y * 0.4} y={8}><Piece d={EAR} tex="skinA" t={3} /></Joint>
      <Piece d={HEAD} tex="skinA" t={7} />
      {[-41, 41].map((x) => <Joint key={x} x={x + y * 1.7} y={26 + f.pitch * 8}><g opacity={0.7}><Piece d={CHEEK} tex="pink" t={1} noShadow /></g></Joint>)}
      <Joint y={6}><Face f={f} skin="skinA" nose={<Piece d={NOSE} tex="skinB" t={3} />} mouthY={39} /></Joint>
      <Joint x={y * 0.4}><Piece d={PART} tex="black" t={4.5} /></Joint><Joint y={8}><Brows f={f} d={BROW} tex="black" /></Joint>
    </Joint><Joint y={2}><Scarf swing={p.swing} /></Joint></g>;
  },
};
/** Spread fingers, worn over the mitt when she waves. */
export const fingers = FING.map((d, i) => ({ d, x: -9 + i * 6, r: (i - 1.5) * -9 }));

/* ================= Grandpa, and what sits in his chair: one build, on purpose ================= */
const TORSO = cut(poly([[-46, -186], [46, -186], [58, -110], [56, 18], [-56, 18], [-58, -110]], 16), 1350, 1.2), SHIRT = cut(poly([[-16, -186], [16, -186], [10, -30], [-10, -30]], 3), 1351, 0.9), LAPEL = [-1, 1].map((k) => cut(poly([[k * 14, -188], [k * 40, -186], [k * 24, -90], [k * 8, -40]], 3), 1353 + k, 0.8, 9)), HEM = cut(rect(-57, 2, 114, 17, 4), 1355, 0.9);
const CAPT = cut(spline([[-78, 6], [-82, -22], [-50, -50], [10, -56], [66, -38], [84, -6], [80, 8], [0, 2]]), 1356, 1), PEAK = cut(spline([[10, -8], [60, -14], [106, 4], [100, 16], [50, 10], [14, 10]]), 1357, 0.8, 8), CAPB = cut(ellipse(2, -54, 9, 6), 1358, 0.4, 5);
/** Grandpa's flat cap. */
export const Cap = React.memo(() => <g><Piece d={CAPT} tex="slate" t={6} /><Piece d={PEAK} tex="slate" t={4} /><Piece d={CAPB} tex="slate" t={2.4} /></g>);
const frame = { hipHeight: 285, hipGap: 24, thigh: 140, shin: 128, upper: 94, fore: 90, shoulderY: -166, nearShoulderX: -44, farShoulderX: 42, neckY: -184 };
const sleeve = (tex: Tex, torn_: boolean) => ({ upper: { d: cut(limb(23, 19, 94), 1360), tex, t: 5 }, fore: { d: cut(limb(19, 16, 74), 1361), tex, t: 5 }, cuff: torn_ ? { d: torn(rect(-19, 60, 38, 24), 1362, 2.4, 6), tex, t: 3 } : { d: cut(rect(-18, 64, 36, 13, 3), 1362, 0.7, 7), tex: "cream" as Tex, t: 3 } });
const BOOT = cut(spline([[-22, -30], [16, -30], [18, -6], [50, 4], [56, 22], [-23, 23]]), 1363, 0.8, 9), BIG = cut(spline([[-15, -6], [15, -6], [19, 12], [12, 32], [-10, 32], [-18, 12]]), 1364, 0.6, 7), BIGT = cut(spline([[7, 1], [18, 0], [25, 13], [19, 21], [10, 14]]), 1365, 0.5, 6);
const mitt = [{ d: BIG, tex: "skinB" as const, t: 4 }, { d: BIGT, tex: "skinB" as const, t: 3 }];
const GH = cut(spline([[-60, -62], [0, -80], [60, -62], [74, 0], [60, 50], [26, 74], [-26, 74], [-60, 50], [-74, 0]]), 1366, 0.9), BEARD = torn(spline([[-76, -6], [-60, 16], [-30, 20], [0, 14], [30, 20], [60, 16], [76, -6], [74, 52], [40, 100], [0, 116], [-40, 100], [-74, 52]]), 1367, 3, 9), TACHE = cut(spline([[0, -8], [30, -10], [48, 8], [24, 10], [0, 4], [-24, 10], [-48, 8], [-30, -10]]), 1368, 1, 7), GN = cut(ellipse(0, 0, 14, 12), 1369, 0.6, 6), GB = cut(rect(-17, -5, 34, 10, 4), 1370, 1.2, 6);
const BRACES = [-1, 1].map((k) => cut(rect(k * 27 - 6, -186, 12, 176), 1374 + k, 0.8, 12)), WISPS = [-1, 1].map((k) => torn(spline([[k * 58, -26], [k * 84, -34], [k * 92, -4], [k * 80, 14], [k * 64, 6]]), 1377 + k, 2.6, 7));
/** robbed: out in the field, without the cap, glasses and cardigan that are sitting in his chair. */
const makeGrandpa = (robbed: boolean): Design => ({
  ...frame,
  parts: { ...sleeve(robbed ? "cream" : "green", false), thigh: { d: cut(limb(26, 21, 140), 1371), tex: "brown", t: 5 }, shin: { d: cut(limb(21, 17, 116), 1372), tex: "brown", t: 5 }, boot: [{ d: BOOT, tex: "black", t: 5 }], hands: { mitt, fist: mitt, point: mitt } },
  Body: () => robbed ? <g><Piece d={TORSO} tex="cream" t={7} />{BRACES.map((b) => <Piece key={b} d={b} tex="brick" t={2.4} />)}</g>
    : <g><Piece d={TORSO} tex="green" t={7} /><Piece d={SHIRT} tex="cream" t={2.6} />{LAPEL.map((l) => <Piece key={l} d={l} tex="green" t={3.5} />)}<Piece d={HEM} tex="green" t={3} />{[-66, -36, -8].map((y) => <Brad key={y} x={-14} y={y} s={0.9} />)}</g>,
  Head: ({ p }) => {
    const f = p.face, y = f.yaw * 12;
    return <Joint y={-68}>{robbed && WISPS.map((w) => <Piece key={w} d={w} tex="white" t={4} />)}<Piece d={GH} tex="skinB" t={7} /><Joint x={y * 0.8} y={10}><Piece d={BEARD} tex="white" t={6} /></Joint>
      <Joint y={2}><Face f={f} skin="skinB" nose={<Piece d={GN} tex="pink" t={4} />} mouthY={52} glasses={!robbed} moustache={{ d: TACHE, tex: "white" }} /></Joint><Joint y={2}><Brows f={f} d={GB} tex="white" /></Joint>{!robbed && <Joint x={y * 0.4} y={-44}><Cap /></Joint>}</Joint>;
  },
});
export const Grandpa = makeGrandpa(false), GrandpaRobbed = makeGrandpa(true);

/* ================= the scarecrow ================= */
const SACK = cut(spline([[-54, -78], [-20, -92], [24, -90], [58, -72], [74, -10], [66, 44], [34, 72], [20, 92], [-20, 92], [-36, 70], [-68, 42], [-76, -12]]), 1380, 1.4), SEAMT = cut(rect(-22, 74, 44, 13, 4), 1381, 0.9, 7), PATCH = cut(poly([[-24, -20], [22, -24], [26, 18], [-20, 22]]), 1382, 1.4, 8), SNOUT = cut(poly([[0, -15], [15, 13], [-14, 14]], 3), 1383, 0.8, 7);
const BTN = cut(ellipse(0, 0, 20, 20), 1384, 0.5, 6), BTN2 = cut(ellipse(0, 0, 15, 15), 1385, 0.5, 5), PIT = torn(ellipse(0, 0, 25, 26), 1386, 2.6, 6);
const HATB = cut(spline([[-126, 14], [-70, -8], [0, -16], [74, -10], [122, 18], [84, 24], [0, 10], [-78, 26]]), 1387, 1.8, 10), HATC = cut([[-60, -4], [-48, -70], [-22, -120], [10, -150], [58, -146], [36, -118], [50, -66], [62, -4]] as Pt[], 1388, 1.8, 11), HATR = cut(poly([[-60, -26], [58, -26], [61, -6], [-61, -6]]), 1389, 0.9, 10), HATP = cut(poly([[-14, -14], [14, -12], [12, 16], [-15, 13]]), 1390, 1.2, 7);
const NECKS = straw(11, 40, 58, 1.9, 1391), CUFFS = straw(9, 17, 46, 1.2, 1392), LEGS = straw(9, 20, 40, 1.1, 1393), HAIRS = [-1, 1].map((k) => straw(6, 16, 74, 0.8, 1395 + k)), GLOVE = cut(spline([[-15, -6], [15, -6], [19, 10], [11, 26], [-11, 26], [-18, 10]]), 1398, 0.9, 7);
const stalk = (x: number, r: number, l: number, s: number) => { const a = (r * Math.PI) / 180, q = (px: number, py: number): Pt => [x + px * Math.cos(a) - py * Math.sin(a), 18 + px * Math.sin(a) + py * Math.cos(a)]; return { d: cut([q(-4.5, 0), q(4.5, 0), q(5, l * 0.45), q(2, l), q(-2, l * 0.92), q(-4, l * 0.5)], s, 0.7, 8), tex: "mustard" as const, t: 2.6 }; };
const strawHand = [{ d: CUFFS, tex: "mustard" as const, t: 2 }, stalk(-11, 16, 62, 1400), stalk(-4, 6, 78, 1401), stalk(4, -4, 74, 1402), stalk(11, -15, 60, 1403), stalk(14, -48, 42, 1404), { d: GLOVE, tex: "kraftdk" as const, t: 4 }];
/** Straw fingers curled over the edge of a newspaper. */
export const Grip: React.FC<{ real: boolean }> = ({ real }) => <g>{[-18, -6, 6, 18].map((y, i) => <Joint key={y} y={y} r={90 + (i - 1.5) * 5}><Piece d={real ? KNUCK : STICK[i]} tex={real ? "skinB" : "mustard"} t={3} /></Joint>)}</g>;
const KNUCK = cut(limb(7, 6, 18), 1405, 0.4, 5), STICK = [38, 50, 46, 34].map((l, i) => cut([[-4, -4], [4, -4], [4, l * 0.5], [1, l], [-3, l * 0.6]] as Pt[], 1406 + i, 0.8, 7));
const MAW = torn(spline([[-54, -10], [-26, -2], [0, 0], [28, -3], [56, -14], [44, 26], [18, 50], [-16, 51], [-42, 28]]), 1410, 2.6, 6), SPIKE = Array.from({ length: 11 }, (_, i) => { const r = rng(1420 + i); return cut([[-4, -3], [4, -3], [1, 17 + r() * 13], [-1, 16]] as Pt[], 1411 + i, 0.8, 6); });
const PATCHES = [[-28, -120, "brick", 8], [30, -52, "mustard", -10], [-30, -26, "teal", 5]].map(([x, y, tex, r], i) => ({ x: x as number, y: y as number, r: r as number, tex: tex as Tex, d: cut(rect(-16, -15, 32, 30, 3), 1430 + i, 1.4, 7) })), ROPE = cut(rect(-60, -4, 120, 11, 4), 1435, 1.2, 9), RAG = torn(poly([[-46, -186], [46, -186], [60, -110], [64, 34], [36, 24], [12, 40], [-14, 26], [-40, 40], [-64, 28], [-60, -110]], 6), 1436, 2.4, 10);
export type CrowLook = { rip: number; glow: number; coat: "own" | "grandpa"; scarf?: boolean };
const st = { stroke: "#1c1210", fill: "none", strokeLinecap: "round" as const };
export const makeCrow = (k: CrowLook): Design => ({
  ...frame,
  parts: { ...sleeve(k.coat === "own" ? "slate" : "green", k.coat === "own"), thigh: { d: cut(limb(27, 22, 140), 1371), tex: k.coat === "own" ? "umber" : "brown", t: 5 }, shin: { d: cut(limb(22, 19, 112), 1372), tex: k.coat === "own" ? "umber" : "brown", t: 5 }, boot: [{ d: LEGS, tex: "mustard", t: 2 }, { d: BOOT, tex: "black", t: 5 }], hands: { mitt: strawHand, fist: strawHand, point: strawHand } },
  Body: () => k.coat === "own"
    ? <g><Piece d={RAG} tex="slate" t={7} />{PATCHES.map((p) => <Joint key={p.d} x={p.x} y={p.y} r={p.r}><Piece d={p.d} tex={p.tex} t={2} /><rect x={-13} y={-12} width={26} height={24} {...st} stroke="#f4e3bd" strokeWidth={2} strokeDasharray="5 5" /></Joint>)}<Joint y={-6}><Piece d={ROPE} tex="kraft" t={4} /></Joint></g>
    : <g><Piece d={TORSO} tex="green" t={7} /><Piece d={SHIRT} tex="kraft" t={2.6} />{LAPEL.map((l) => <Piece key={l} d={l} tex="green" t={3.5} />)}<Piece d={HEM} tex="green" t={3} />{[-66, -36, -8].map((y) => <Brad key={y} x={-14} y={y} s={0.9} />)}</g>,
  Head: ({ p }) => {
    const f = p.face, x = f.yaw * 22, y = f.pitch * 12, grin = 1 - k.rip;
    return <g><Joint y={-6}><Piece d={NECKS} tex="mustard" t={3} /></Joint><Joint y={-84}>
      {HAIRS.map((d, i) => <Joint key={i} x={(i ? 62 : -62) - x * 0.3} y={-34} r={i ? -14 : 14}><Piece d={d} tex="mustard" t={2.6} /></Joint>)}
      <Piece d={SACK} tex="kraft" t={8} /><Joint x={-44 + x * 0.5} y={-46}><Piece d={PATCH} tex="kraftdk" t={2} /><path d="M8 -28l2 12M22 -16l8 6M20 12l9 5M2 14l1 11" {...st} strokeWidth={2.6} /></Joint>
      <path d={`M${6 + x * 0.4} -88Q${14 + x} -40 ${8 + x} -14`} {...st} strokeWidth={2} strokeDasharray="7 6" opacity={0.6} />
      {[[-29, -12, 1], [30, -16, 0.86]].map(([ex, ey, s], i) => <Joint key={i} x={ex + x} y={ey + y} sx={s} sy={s}>
        {k.glow > 0.02 && <><g opacity={k.glow}><Piece d={PIT} tex="black" t={1} noShadow /></g><circle r={(i ? 8 : 10) * k.glow} fill="#ffd36b" /><circle r={3} fill="#1a0a04" /></>}
        {k.glow < 0.98 && <g opacity={1 - k.glow}><Piece d={i ? BTN2 : BTN} tex={i ? "maroon" : "black"} t={3} />{[[-5, -5], [5, -5], [-5, 5], [5, 5]].map(([a, b]) => <circle key={a + "," + b} cx={a} cy={b} r={2.3} fill="#e8d6ac" />)}<path d="M-5 -5L5 5M5 -5L-5 5" stroke="#e8d6ac" strokeWidth={1.8} /></g>}
      </Joint>)}
      <Joint x={x * 1.35} y={12 + y}><Piece d={SNOUT} tex="brick" t={3} /></Joint>
      <Joint x={x} y={34 + y}>
        {k.rip > 0.04 && <Joint sy={k.rip} sx={0.8 + k.rip * 0.25}><Piece d={MAW} tex="black" t={1.5} noShadow />{SPIKE.map((d, i) => { const u = i / 5 - 1; return <Joint key={i} x={u * 46} y={-3 - u * u * 6} r={u * 12} sy={1.15}><Piece d={d} tex="mustard" t={1.6} noShadow /></Joint>; })}{SPIKE.slice(0, 7).map((d, i) => { const u = i / 3 - 1; return <Joint key={i} x={u * 30} y={47 - u * u * 20} r={180 - u * 24}><Piece d={d} tex="mustard" t={1.6} noShadow /></Joint>; })}</Joint>}
        {grin > 0.05 && <g opacity={Math.min(1, grin * 1.6)} transform={`translate(0 ${-k.rip * 8})`}><path d="M-52 -12Q0 26 54 -16" {...st} strokeWidth={4} />{[-42, -28, -14, 0, 14, 28, 42].map((q) => { const v = q / 54, yy = 5 - v * v * 19 - v * 2; return <path key={q} d={`M${q - 2} ${yy - 8}L${q + 2} ${yy + 9}`} {...st} strokeWidth={3} />; })}</g>}
      </Joint>
      <Joint y={14}><Piece d={SEAMT} tex="kraftdk" t={3} /></Joint>
      {k.coat === "own" ? <Joint y={-62} r={-5}><Piece d={HATC} tex="brown" t={6} /><Piece d={HATR} tex="maroon" t={3} /><Joint x={-22} y={-72} r={9}><Piece d={HATP} tex="mustard" t={2} /></Joint><Piece d={HATB} tex="brown" t={6} /></Joint>
        : <><g fill="none" stroke="#d9a945" strokeWidth={4} transform={`translate(${x} ${y - 13})`}><circle cx={-29} r={28} /><circle cx={30} r={28} /></g><Joint x={x * 0.3} y={-60}><Cap /></Joint></>}
    </Joint>{k.scarf && <Joint y={6} sx={1.25} sy={1.25}><Scarf swing={p.swing} /></Joint>}</g>;
  },
});
const BIRD = cut([[-34, 6], [-50, 14], [-30, -4], [-10, -18], [10, -22], [16, -34], [30, -36], [36, -28], [52, -25], [36, -20], [30, -6], [12, 10], [-10, 14]] as Pt[], 1440, 0.8, 7), WING = cut([[-4, 0], [10, -2], [6, -30], [-16, -62], [-20, -44], [-30, -50], [-24, -30]] as Pt[], 1441, 0.9, 8);
export const Crow: React.FC<{ flap?: number; look?: number }> = ({ flap, look = 1 }) => <Joint sx={look}><Piece d={BIRD} tex="black" t={3} /><circle cx={27} cy={-28} r={2.6} fill="#f1d37a" />{flap === undefined ? <path d="M-2 12V24M8 11V24" stroke="#1a1516" strokeWidth={3} /> : <Joint x={-2} y={-8} sy={flap}><Piece d={WING} tex="black" t={3} /></Joint>}</Joint>;
