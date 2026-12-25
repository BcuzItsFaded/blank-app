import React from "react";
import { cut, ellipse, poly, Pt, rect, rng, spline, torn } from "../lib/shapes";
import { Joint, Piece, Tex, Brad } from "../puppet/Paper";

const jag = (x0: number, x1: number, y: number, amp: number, seed: number, bottom: number): Pt[] => {
  const r = rng(seed), p: Pt[] = [];
  for (let x = x0; x <= x1; x += 60) p.push([x, y + Math.sin(x / 210 + seed) * amp + (r() - 0.5) * amp * 0.7]);
  return [...p, [x1, bottom], [x0, bottom]];
};

/* ---------- sky ---------- */
const SKY = cut(rect(-1500, -900, 4200, 3200), 100, 0.5, 80), MOON = cut(ellipse(0, 0, 92), 101, 1, 12), CR = [[-30, -22, 17], [26, 18, 24], [-18, 38, 11], [38, -34, 10]].map(([x, y, r], i) => ({ x, y, d: cut(ellipse(0, 0, r), 102 + i, 0.6, 7) }));
const STARS = (() => { const r = rng(8); return Array.from({ length: 95 }, () => [r() * 3400 - 1100, r() * 1300 - 500, 2 + r() * 4.5] as const); })();
const CLOUDS = [[-120, 470, 1.1, 1], [720, 300, 0.9, 2], [1500, 520, 1.2, 3], [-800, 250, 1, 4], [260, 640, 1.3, 5]].map(([x, y, s, k]) => ({ x, y, s, k, d: torn(spline([[-240, 20], [-170, -26], [-90, -30], [-30, -66], [60, -58], [110, -22], [190, -26], [250, 18], [120, 40], [-120, 42]]), 110 + k, 5, 10) }));
export const Sky: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <Piece d={SKY} tex="sky" t={1} noShadow />
    {STARS.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#fbe9b8" opacity={0.5 + 0.5 * Math.abs(Math.sin(t * 1.3 + i * 2.1))} />)}
    <Joint x={330} y={190}><path d="M0 -900V-80" stroke="#cdbb94" strokeWidth={2} opacity={0.5} /><Piece d={MOON} tex="cream" t={7} />{CR.map((c, i) => <Joint key={i} x={c.x} y={c.y}><Piece d={c.d} tex="grey" t={1} noShadow /></Joint>)}</Joint>
  </g>
);
export const Clouds: React.FC<{ t: number }> = ({ t }) => <g>{CLOUDS.map((c) => <Joint key={c.k} x={c.x + t * (5 + c.k * 2)} y={c.y + Math.sin(t * 0.6 + c.k) * 4} sx={c.s} sy={c.s}><Piece d={c.d} tex={c.k % 2 ? "skyfar" : "slate"} t={6} /></Joint>)}</g>;

/* ---------- skyline ---------- */
const row = (seed: number, y: number, hMin: number, hMax: number, w: number) => {
  const r = rng(seed), out: { body: string; roof: string; snow: string; win: { d: string; lit: boolean }[] }[] = [];
  for (let x = -1300; x < 2500; ) {
    const bw = w * (0.7 + r() * 0.7), h = hMin + r() * (hMax - hMin), top = y - h, pk = 50 + r() * 80, win: { d: string; lit: boolean }[] = [];
    for (let i = 0; i < 2; i++) for (let j = 0; j < Math.floor(h / 105); j++) win.push({ d: cut(rect(x + bw * (0.2 + i * 0.38), top + 36 + j * 92, bw * 0.2, 46, 2), seed + i + j, 1, 9), lit: r() < 0.42 });
    out.push({ body: cut(rect(x, top, bw, h + 700), seed + x, 1.6, 26), roof: cut(poly([[x - 16, top + 8], [x + bw / 2, top - pk], [x + bw + 16, top + 8]], 4), seed + x + 1, 1.6, 20), snow: torn([[x - 18, top + 2], [x + bw / 2, top - pk - 8], [x + bw + 18, top + 2], [x + bw * 0.78, top - pk * 0.42], [x + bw / 2, top - pk + 24], [x + bw * 0.24, top - pk * 0.38]], seed + x + 2, 3, 9), win });
    x += bw + 6 + r() * 26;
  }
  return out;
};
const FAR = row(5, 1180, 150, 420, 190), MID = row(12, 1360, 170, 460, 280);
const Row: React.FC<{ r: typeof FAR; a: Tex; b: Tex }> = React.memo(({ r, a, b }) => <g>{r.map((h, i) => <g key={i}><Piece d={h.body} tex={i % 2 ? a : b} t={7} /><Piece d={h.roof} tex={b} t={6} />{h.win.map((w, j) => <Piece key={j} d={w.d} tex={w.lit ? "glow" : "navydk"} t={1} noShadow />)}<Piece d={h.snow} tex="white" t={3} /></g>)}</g>);
export const Skyline = () => <Row r={FAR} a="skyfar" b="sky" />;
export const MidHouses = () => <Row r={MID} a="slate" b="navydk" />;

/* ---------- number nine ---------- */
export const DOOR = { x: 775, y: 905, w: 255, h: 560 };
const WALL = cut(rect(470, 400, 1100, 1090), 200, 1.4, 34);
const BRICKS = (() => {
  const r = rng(31), out: { d: string; tex: Tex }[] = [];
  for (let j = 0; j < 44; j++) for (let i = 0; i < 19; i++) {
    if (r() > 0.27) continue;
    const x = 478 + i * 58 + (j % 2) * 28, y = 408 + j * 24;
    if (x > 1510 || (x > 715 && x < 1060 && y > 840)) continue;
    out.push({ d: cut(rect(x, y, 53, 20, 2), i * 50 + j, 1, 12), tex: r() < 0.5 ? "brickdk" : r() < 0.6 ? "brick" : "pink" });
  }
  return out;
})();
const ROOF = Array.from({ length: 6 }, (_, j) => ({ tex: (j % 2 ? "slate" : "navydk") as Tex, d: cut([[545 - j * 23, 200 + j * 38], [1495 + j * 23, 200 + j * 38], ...Array.from({ length: 30 }, (_, i): Pt[] => { const w = (950 + j * 46) / 30, x = 1495 + j * 23 - i * w; return [[x, 246 + j * 38], [x - w * 0.5, 258 + j * 38], [x - w * 0.96, 246 + j * 38]]; }).flat()], 210 + j, 0.9, 16) }));
const ROOFSNOW = torn([[525, 212], [560, 178], [800, 186], [1090, 172], [1480, 182], [1520, 214], [1430, 262], [1300, 236], [1120, 290], [960, 240], [800, 280], [650, 236]], 220, 5, 10), EAVE = cut(rect(415, 424, 1210, 26, 4), 221, 1, 24);
const CHIM = cut(rect(1240, 60, 104, 180), 222, 1.4, 18), CHIMTOP = cut(rect(1228, 44, 128, 28, 3), 223, 1, 16), CHIMSNOW = torn(spline([[1226, 46], [1260, 22], [1310, 20], [1358, 44], [1300, 54]]), 224, 3, 8), PUFF = torn(ellipse(0, 0, 40, 34), 225, 4, 9);
const EAVESNOW = torn([[410, 430], [700, 418], [1000, 424], [1630, 416], [1632, 440], [1480, 450], [1300, 444], [1100, 456], [860, 444], [640, 456], [412, 446]], 226, 4, 9);
const Window: React.FC<{ x: number; y: number; w: number; h: number; lit?: boolean; seed: number }> = React.memo(({ x, y, w, h, lit, seed }) => {
  const c = (p: Pt[], s: number, k = 1) => cut(p, seed * 10 + s, k, 16);
  return <Joint x={x} y={y}>
    <Piece d={c(rect(-14, -14, w + 28, h + 28, 3), 1)} tex="cream" t={8} /><Piece d={c(rect(0, 0, w, h), 2)} tex={lit ? "glow" : "navydk"} t={1} noShadow />
    <path d={`M0 0H${w}V${h}H0Z`} fill="none" stroke="#120a18" strokeWidth={12} opacity={0.35} filter="url(#sh)" />
    <Piece d={c(spline([[0, 0], [w * 0.42, 0], [w * 0.3, h * 0.4], [w * 0.1, h * 0.72], [0, h * 0.76]]), 3)} tex={lit ? "red" : "slate"} t={3} /><Piece d={c(spline([[w, 0], [w * 0.58, 0], [w * 0.7, h * 0.4], [w * 0.9, h * 0.72], [w, h * 0.76]]), 4)} tex={lit ? "red" : "slate"} t={3} />
    <Piece d={c(rect(w / 2 - 5, 0, 10, h), 5)} tex="cream" t={4} /><Piece d={c(rect(0, h * 0.48, w, 10), 6)} tex="cream" t={4} />
    <Piece d={c(rect(-26, h + 12, w + 52, 20, 3), 7)} tex="cream" t={9} /><Piece d={torn([[-26, h + 14], [w * 0.2, h - 4], [w * 0.7, h], [w + 28, h + 13], [w * 0.8, h + 21], [w * 0.4, h + 17]], seed + 8, 3, 8)} tex="white" t={3} />
  </Joint>;
});
const PLATE = cut(ellipse(0, 0, 44, 50), 230, 0.8, 9), NINE = "M17 -8A17 17 0 1 1 -17 -8A17 17 0 1 1 17 -8C17 12 12 24 -8 28", BRACKET = cut(poly([[-6, 0], [6, 0], [10, 40], [-10, 40]], 3), 231, 0.7), SHADE = cut(poly([[-18, 0], [18, 0], [44, 34], [-44, 34]], 4), 232, 0.9), BULB = cut(ellipse(0, 40, 15), 233, 0.5, 6);
export const Facade: React.FC<{ t: number }> = ({ t }) => (
  <g>
    {[0, 1, 2, 3].map((i) => { const a = ((t * 0.3 + i / 4) % 1); return <Joint key={i} x={1292 + a * 120 + Math.sin(a * 7 + i) * 12} y={10 - a * 270} r={a * 60} sx={0.5 + a} sy={0.5 + a}><g opacity={Math.min(1, (1 - a) * 2.5)}><Piece d={PUFF} tex="grey" t={5} /></g></Joint>; })}
    <Static />
  </g>
);
const Static = React.memo(() => (
  <g>
    <Piece d={CHIM} tex="brickdk" t={10} /><Piece d={CHIMTOP} tex="brick" t={7} /><Piece d={CHIMSNOW} tex="white" t={4} />
    <Piece d={WALL} tex="brick" t={18} />
    {BRICKS.map((b, i) => <Piece key={i} d={b.d} tex={b.tex} t={1.4} noShadow rim={0.16} />)}
    {[...ROOF].reverse().map((r, i) => <Piece key={i} d={r.d} tex={r.tex} t={5} />)}
    <Piece d={ROOFSNOW} tex="white" t={5} /><Piece d={EAVE} tex="cream" t={12} /><Piece d={EAVESNOW} tex="white" t={4} />
    <Window x={560} y={540} w={150} h={200} seed={1} /><Window x={828} y={540} w={150} h={200} lit seed={2} /><Window x={1240} y={540} w={170} h={200} seed={3} /><Window x={1230} y={1000} w={210} h={240} lit seed={4} />
    <Joint x={1112} y={1085}><Piece d={PLATE} tex="cream" t={6} /><path d={NINE} transform="translate(1.5 2.5)" stroke="#000" strokeOpacity={0.35} strokeWidth={11} fill="none" /><path d={NINE} stroke="#26395c" strokeWidth={11} fill="none" strokeLinecap="round" /><Brad y={-40} s={0.6} /><Brad y={40} s={0.6} /></Joint>
    <Joint x={1112} y={920}><Piece d={BRACKET} tex="black" t={4} /><Joint y={36}><Piece d={BULB} tex="glow" t={2} noShadow /><Piece d={SHADE} tex="green" t={6} /></Joint></Joint>
  </g>
));

const HALL = cut(rect(DOOR.x, DOOR.y, DOOR.w, DOOR.h), 240, 0.4, 30), RUNNER = cut(poly([[790, 1410], [1015, 1410], [1030, 1470], [775, 1470]]), 242, 0.8), WAINS = cut(rect(DOOR.x, 1240, DOOR.w, 172), 243, 0.8, 20), RAIL = cut(rect(DOOR.x, 1228, DOOR.w, 15), 244, 0.7, 18), PIC = cut(rect(-34, -42, 68, 84, 3), 245, 1), PIC2 = cut(rect(-24, -32, 48, 64), 246, 0.7), CAT = cut(spline([[-14, 26], [-16, 0], [-14, -22], [-5, -12], [5, -12], [14, -22], [16, 0], [14, 26]]), 247, 0.7, 6);
const STRIPES = [0, 1, 2, 3, 4].map((i) => cut(rect(DOOR.x + 14 + i * 52, DOOR.y, 22, 330), 250 + i, 0.8, 22));
export const Hallway = React.memo(() => (
  <g>
    <Piece d={HALL} tex="mustard" t={1} noShadow />{STRIPES.map((d, i) => <Piece key={i} d={d} tex="glow" t={1} noShadow />)}
    <Piece d={WAINS} tex="green" t={3} /><Piece d={RAIL} tex="cream" t={4} /><Piece d={RUNNER} tex="red" t={2} />
    <Joint x={822} y={1040} r={-3}><Piece d={PIC} tex="brown" t={5} /><Piece d={PIC2} tex="cream" t={1} noShadow /><Joint y={4}><Piece d={CAT} tex="black" t={1.5} /></Joint></Joint>
    <path d={`M${DOOR.x} ${DOOR.y}H${DOOR.x + DOOR.w}V${DOOR.y + DOOR.h}H${DOOR.x}Z`} fill="none" stroke="#1a0a10" strokeWidth={46} opacity={0.5} filter="url(#shl)" />
  </g>
));
const LEAF = cut(rect(-DOOR.w, 0, DOOR.w, DOOR.h, 2), 260, 0.9, 26), PANELS = [[-228, 30, 90, 200], [-118, 30, 90, 200], [-228, 330, 90, 190], [-118, 330, 90, 190]].map(([x, y, w, h], i) => [cut(rect(x, y, w, h, 3), 261 + i, 0.8, 18), cut(rect(x + 12, y + 12, w - 24, h - 24, 2), 271 + i, 0.8, 16)]);
const SLOT = cut(rect(-172, 268, 90, 26, 4), 281, 0.7, 10), KNOB = cut(ellipse(-226, 290, 13), 282, 0.4, 6), WREATH = Array.from({ length: 16 }, (_, i) => ({ a: i * 22.5, d: cut(spline([[0, -13], [16, -20], [30, 0], [14, 14], [0, 10]]), 283 + i, 1, 7) })), BOW = cut(spline([[0, 0], [-26, -16], [-28, 14], [0, 4], [28, 14], [26, -16]]), 299, 0.7, 7);
/** open: 0 shut .. 1 swung toward us. The free edge shows raw corrugation as it turns. */
export const DoorLeaf: React.FC<{ open: number; shake: number }> = ({ open, shake }) => {
  const a = open * 1.36, c = Math.cos(a), s = Math.sin(a);
  return (
    <g transform={`translate(${DOOR.x + DOOR.w + shake} ${DOOR.y})`}>
      <g transform={`matrix(${c} ${-s * 0.13} 0 ${1 + s * 0.05} 0 0)`}>
        {s > 0.04 && <rect x={-DOOR.w - (s * 17) / Math.max(c, 0.2)} y={2} width={(s * 17) / Math.max(c, 0.2) + 1} height={DOOR.h} fill="url(#t-edgeV)" />}
        <Joint sx={Math.max(c, 0.2) / Math.max(c, 0.2)}>
          <Piece d={LEAF} tex="teal" t={5} />{PANELS.map(([x, y], i) => <g key={i}><Piece d={x} tex="teal" t={3} /><Piece d={y} tex="teal" t={2} /></g>)}
          <Piece d={SLOT} tex="mustard" t={3} /><path d="M-162 282H-92" stroke="#2a1a10" strokeWidth={6} /><Piece d={KNOB} tex="mustard" t={6} />
          <Joint x={-127} y={128} r={shake * 1.5}>{WREATH.map((w) => <Joint key={w.a} x={Math.cos((w.a * Math.PI) / 180) * 46} y={Math.sin((w.a * Math.PI) / 180) * 46} r={w.a + 70}><Piece d={w.d} tex="green" t={2.6} /></Joint>)}<Joint y={48}><Piece d={BOW} tex="red" t={3.5} /></Joint></Joint>
        </Joint>
        <rect x={-DOOR.w} width={DOOR.w} height={DOOR.h} fill="#120a20" opacity={s * 0.35} />
      </g>
    </g>
  );
};
const F = 34, JL = cut(rect(DOOR.x - F, DOOR.y - F, F, DOOR.h + F), 300, 1, 24), JR = cut(rect(DOOR.x + DOOR.w, DOOR.y - F, F, DOOR.h + F), 301, 1, 24), LINTEL = cut(rect(DOOR.x - F - 16, DOOR.y - F - 26, DOOR.w + 2 * F + 32, 40, 3), 302, 1, 24), LSNOW = torn([[720, 850], [780, 832], [900, 840], [1020, 828], [1084, 850], [1000, 860], [860, 854]], 303, 3, 8), STEP = cut(rect(DOOR.x - 48, 1462, DOOR.w + 96, 30, 3), 304, 1.2, 22);
export const DoorFrame = React.memo(() => <g><Piece d={JL} tex="cream" t={8} /><Piece d={JR} tex="cream" t={8} /><Piece d={LINTEL} tex="cream" t={11} /><Piece d={LSNOW} tex="white" t={4} /></g>);
export const Doorstep = React.memo(() => <g><Piece d={STEP} tex="stone" t={9} /></g>);

/* ---------- street ---------- */
const NEIGH = cut(rect(1620, 560, 900, 930), 310, 1.4, 36), NROOF = cut(poly([[1580, 580], [1700, 380], [2500, 380], [2560, 580]], 4), 311, 1.4, 30), NEIGHL = cut(rect(-1400, 640, 860, 860), 312, 1.4, 36), NLROOF = cut(poly([[-1440, 660], [-1300, 450], [-640, 450], [-500, 660]], 4), 313, 1.4, 30), NLSNOW = torn([[-1450, 640], [-1300, 440], [-640, 436], [-560, 560], [-700, 500], [-960, 540], [-1200, 500]], 314, 5, 10);
const HEDGE = torn(jag(-560, 480, 1370, 16, 6, 1500), 315, 7, 11), HEDGESNOW = torn([...Array.from({ length: 18 }, (_, i): Pt => [-566 + i * 61, 1358 + Math.sin(i * 1.7) * 13]), ...Array.from({ length: 18 }, (_, i): Pt => [471 - i * 61, 1390 + Math.sin(i * 2.3) * 11])], 316, 4, 9);
const POST = cut(poly([[-9, -720], [9, -720], [13, -120], [24, -90], [28, 0], [-28, 0], [-24, -90], [-13, -120]], 3), 317, 0.8, 22), LAN = cut(poly([[-34, -834], [34, -834], [24, -734], [-24, -734]], 3), 318, 0.7, 12), LTOP = cut(poly([[-46, -830], [0, -884], [46, -830]], 4), 319, 0.8, 12), LSN = torn(spline([[-46, -838], [0, -892], [46, -838], [0, -856]]), 320, 2.5, 7), BAR = cut(rect(-40, -746, 80, 12, 3), 321, 0.6, 12);
export const StreetBack = React.memo(() => (
  <g>
    <Piece d={NEIGH} tex="slate" t={14} /><Piece d={NROOF} tex="navydk" t={10} /><Window x={1720} y={960} w={150} h={210} seed={7} lit /><Window x={1720} y={660} w={150} h={180} seed={8} />
    <Piece d={NEIGHL} tex="plum" t={14} /><Piece d={NLROOF} tex="navydk" t={10} /><Piece d={NLSNOW} tex="white" t={5} /><Window x={-960} y={980} w={160} h={210} seed={9} lit /><Window x={-720} y={760} w={110} h={150} seed={11} />
    <Piece d={HEDGE} tex="green" t={9} /><Piece d={HEDGESNOW} tex="white" t={4} />
  </g>
));
export const LAMP = { x: 190, y: 1500 };
export const LampPost = React.memo(() => <Joint x={LAMP.x} y={LAMP.y}><Piece d={LAN} tex="glow" t={3} /><path d="M0 -832V-736M-30 -790H30" stroke="#2a2627" strokeWidth={6} /><Piece d={POST} tex="black" t={8} /><Piece d={BAR} tex="black" t={5} /><Piece d={LTOP} tex="black" t={6} /><Piece d={LSN} tex="white" t={3} /></Joint>);
const G1 = torn(jag(-1500, 2700, 1486, 4, 3, 2700), 330, 3, 14), G2 = torn(jag(-1500, 2700, 1575, 9, 9, 2700), 331, 4, 13), ROAD = cut(rect(-1500, 1712, 4200, 1300), 333, 1.5, 40), G3 = torn(jag(-1500, 2700, 1850, 26, 14, 2900), 334, 6, 14);
const KERB = Array.from({ length: 36 }, (_, i) => cut(rect(-1500 + i * 118, 1662, 112, 52, 6), 340 + i, 1.4, 16)), SETTS = (() => { const r = rng(77); return Array.from({ length: 90 }, () => { const x = r() * 4000 - 1400, y = 1726 + Math.floor(r() * 5) * 30; return cut(rect(x, y, 60, 24, 8), Math.floor(x), 1.3, 11); }); })();
export const Ground = React.memo(() => <g><Piece d={G1} tex="white" t={9} /><Piece d={G2} tex="white" t={6} /><Piece d={ROAD} tex="slate" t={2} />{SETTS.map((d, i) => <Piece key={i} d={d} tex={i % 3 ? "stone" : "slate"} t={2} noShadow rim={0.2} />)}{KERB.map((d, i) => <Piece key={i} d={d} tex="stone" t={9} />)}<Piece d={G3} tex="white" t={9} /></g>);
const PRINT = cut(spline([[-26, 0], [-14, -5], [22, -5], [28, 0], [20, 5], [-16, 5]]), 350, 0.6, 7);
export const Footprints: React.FC<{ xs: number[] }> = ({ xs }) => <g>{xs.map((x, i) => <g key={i} transform={`translate(${x + 16} ${1512 + (i % 2) * 9})`}><path d={PRINT} fill="#5b6796" opacity={0.65} /><path d={PRINT} transform="translate(1 3)" fill="none" stroke="#fff" strokeWidth={1.5} opacity={0.7} /></g>)}</g>;
const FB = torn(jag(-1700, 2900, 1905, 34, 21, 3200), 360, 7, 14), PICK = Array.from({ length: 40 }, (_, i) => cut(poly([[-19, 0], [0, -30], [19, 0], [18, 340], [-18, 340]], 2), 370 + i, 1.4, 16)), FR = cut(rect(-1700, 1830, 4600, 26), 420, 1.4, 40);
export const Foreground = React.memo(() => <g><Piece d={FR} tex="navydk" t={7} />{PICK.map((d, i) => <Joint key={i} x={-1650 + i * 116} y={1772 + ((i * 7) % 5) * 3} r={((i * 13) % 5) - 2}><Piece d={d} tex="navydk" t={9} /></Joint>)}<Piece d={FB} tex="white" t={12} /></g>);

/* ---------- weather: hole-punch snow ---------- */
export const Snow: React.FC<{ t: number; n: number; size: number; speed: number; seed: number; w: number; h: number; ox: number; oy: number }> = ({ t, n, size, speed, seed, w, h, ox, oy }) => {
  const r = rng(seed);
  return <g>{Array.from({ length: n }, (_, i) => {
    const x0 = r(), y0 = r(), k = 0.6 + r() * 0.8, ph = r() * 7, m = size * 3, mod = (a: number, b: number) => ((a % b) + b) % b;
    const x = mod(x0 * (w + 2 * m) - ox + Math.sin(t * 1.4 * k + ph) * 26 - t * 22, w + 2 * m) - m, y = mod(y0 * (h + 2 * m) - oy + t * speed * k, h + 2 * m) - m;
    return <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(1 ${(0.8 + 0.2 * Math.sin(t * 3 + ph)).toFixed(2)})`}><circle cx={size * 0.25} cy={size * 0.4} r={size * k} fill="#1a2040" opacity={0.4} /><circle r={size * k} fill="#f6f2e8" /></g>;
  })}</g>;
};
