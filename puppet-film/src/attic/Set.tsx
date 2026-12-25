import React from "react";
import { cut, ellipse, poly, Pt, rect, rng, spline, torn } from "../lib/shapes";
import { Brad, Joint, Piece, Tex } from "../puppet/Paper";

export const FLOOR = 1500, WINDOW = { x: 690, y: 520, r: 128 };
const beam = (x0: number, y0: number, x1: number, y1: number, w: number, s: number) => { const a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a) * w / 2, ny = Math.cos(a) * w / 2; return cut([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]], s, 1.8, 24); };

const PLANKS = (() => { const r = rng(3), out: { d: string; tex: Tex; k?: Pt }[] = []; for (let x = -1100; x < 2700; ) { const w = 66 + r() * 46; out.push({ d: cut(rect(x, -300, w - 3, 1830), 600 + x, 1.7, 40), tex: r() < 0.4 ? "brown" : r() < 0.35 ? "kraftdk" : "umber", k: r() < 0.55 ? [x + w * (0.3 + r() * 0.4), 300 + r() * 1100] : undefined }); x += w; } return out; })();
const KNOT = cut(ellipse(0, 0, 9, 14), 601, 1, 5), FRAME = cut(ellipse(0, 0, WINDOW.r + 24), 602, 1.6, 16), SKY = cut(ellipse(0, 0, WINDOW.r), 603, 1, 14), MOON = cut(ellipse(0, 0, 50), 604, 0.8, 9), MUNT = [cut(rect(-7, -WINDOW.r, 14, WINDOW.r * 2), 605, 0.9, 16), cut(rect(-WINDOW.r, -7, WINDOW.r * 2, 14), 606, 0.9, 16)], WISP = torn(spline([[-80, 8], [-30, -10], [30, -6], [84, 10], [20, 18], [-40, 18]]), 607, 2.5, 7);
export const BackWall: React.FC<{ t: number }> = ({ t }) => <g><Planks /><Joint x={WINDOW.x} y={WINDOW.y}><Piece d={FRAME} tex="kraft" t={9} /><Piece d={SKY} tex="skyfar" t={1} noShadow />{[[-70, -40], [60, -74], [84, 30], [-40, 80], [-96, 26], [10, 96]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2.4 + (i % 3)} fill="#fbe9b8" opacity={0.6 + 0.4 * Math.sin(t * 2 + i * 2)} />)}<Joint x={14} y={-12}><Piece d={MOON} tex="cream" t={3} /></Joint><Joint x={-20 + t * 1.6} y={22}><Piece d={WISP} tex="slate" t={2} /></Joint>{MUNT.map((m) => <Piece key={m} d={m} tex="kraft" t={5} />)}</Joint></g>;
const Planks = React.memo(() => <g>{PLANKS.map((p, i) => <g key={i}><Piece d={p.d} tex={p.tex} t={4} />{p.k && <Joint x={p.k[0]} y={p.k[1]}><Piece d={KNOT} tex="black" t={1} noShadow /></Joint>}</g>)}</g>);

const RAFTERS = [beam(-760, 1180, 690, 40, 74, 610), beam(2140, 1180, 690, 40, 74, 611), beam(-420, 760, 1800, 760, 58, 612), beam(120, 760, 500, 230, 40, 613), beam(1260, 760, 880, 230, 40, 614)];
const web = (n: number, R: number, a0: number, a1: number) => { const p: string[] = []; for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; p.push(`M0 0L${Math.cos(a) * R} ${Math.sin(a) * R}`); } for (let k = 1; k < 7; k++) { let s = ""; for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n, q = (R * k) / 7, m = a - (a1 - a0) / n / 2; s += i ? `Q${Math.cos(m) * q * 0.86} ${Math.sin(m) * q * 0.86} ${Math.cos(a) * q} ${Math.sin(a) * q}` : `M${Math.cos(a) * q} ${Math.sin(a) * q}`; } p.push(s); } return p.join(""); };
const WEB1 = web(6, 210, 0.05, 1.5), WEB2 = web(6, 170, 1.65, 3.05);
export const Rafters = React.memo(() => <g>{RAFTERS.map((d, i) => <Piece key={d} d={d} tex={i < 3 ? "kraftdk" : "brown"} t={12} />)}{[[-420, 760], [1800, 760], [690, 95], [120, 748], [1260, 748]].map(([x, y]) => <Brad key={x} x={x} y={y} s={1.8} />)}<g stroke="#d8d4cc" strokeWidth={1.8} fill="none" opacity={0.55}><path d={WEB1} transform="translate(150 790)" /><path d={WEB2} transform="translate(1235 790)" /></g></g>);

const BOARDS = Array.from({ length: 44 }, (_, i) => { const a = -2300 + i * 142, v = (x: number, y: number) => 640 + (x - 640) * ((y - 1080) / 420); return { d: cut([[v(a, 1488), 1488], [v(a + 136, 1488), 1488], [v(a + 136, 2700), 2700], [v(a, 2700), 2700]], 620 + i, 1.4, 40), tex: (["brown", "kraftdk", "umber"] as Tex[])[(i * 7) % 3] }; }), SKIRTING = cut(rect(-1100, 1458, 3800, 36), 670, 1.4, 34);
export const Floor = React.memo(() => <g><Piece d={SKIRTING} tex="kraftdk" t={8} />{BOARDS.map((b) => <Piece key={b.d} d={b.d} tex={b.tex} t={3} />)}</g>);

/* dressing */
const TRUNK = cut(rect(-120, -120, 240, 120, 6), 680, 1.3), TLID = cut(spline([[-126, -116], [-116, -160], [0, -176], [116, -160], [126, -116]]), 681, 1.2), STRAPS = [-76, 60].map((x, i) => cut(rect(x, -166, 20, 166, 3), 682 + i, 0.8)), LOCK = cut(rect(-15, -132, 30, 34, 4), 684, 0.6, 8);
const POLE = cut(poly([[-9, -640], [9, -640], [11, 0], [-11, 0]]), 690, 1.1, 22), FEET = cut(spline([[-74, 0], [-60, -14], [0, -34], [60, -14], [74, 0], [40, 4], [0, -12], [-40, 4]]), 691, 0.9, 9), HOOK = cut(rect(-70, -622, 140, 13, 6), 692, 0.8, 12);
const COATS = [[-54, "plum", 7, 330], [50, "slate", -6, 370]].map(([x, tex, r, l], i) => ({ x: x as number, tex: tex as Tex, r: r as number, d: cut([[-16, 0], [16, 0], [52, 34], [50, 150], [60, l as number], [-58, (l as number) - 8], [-48, 150], [-52, 34]] as Pt[], 693 + i, 1.6, 14), s: cut([[-52, 34], [-34, 26], [-40, 210], [-62, 212]] as Pt[], 696 + i, 1.2, 12) }));
export const CoatStand: React.FC<{ t: number }> = ({ t }) => <Joint x={-335} y={FLOOR + 4}><Piece d={FEET} tex="black" t={6} /><Piece d={POLE} tex="brown" t={7} /><Piece d={HOOK} tex="brown" t={6} />{COATS.map((c, i) => <Joint key={i} x={c.x} y={-612} r={c.r + Math.sin(t * 0.9 + i * 2) * 0.8}><Piece d={c.d} tex={c.tex} t={7} /><Piece d={c.s} tex={c.tex} t={4} /></Joint>)}</Joint>;
const FORM = cut(spline([[-20, -420], [20, -420], [34, -386], [82, -350], [72, -250], [48, -190], [78, -110], [70, -70], [-70, -70], [-78, -110], [-48, -190], [-72, -250], [-82, -350], [-34, -386]]), 700, 1.2), STEM = cut(rect(-7, -74, 14, 76), 701, 0.8), FKNOB = cut(ellipse(0, -430, 15), 702, 0.6, 7);
const BOX = [cut(rect(-105, -130, 210, 130, 3), 710, 1.6), cut(rect(-78, -232, 156, 102, 3), 711, 1.5), cut(rect(-60, -86, 120, 86, 3), 712, 1.3)], BTAPE = [cut(rect(-14, -130, 28, 46), 713, 1.4, 7), cut(rect(-11, -232, 22, 36), 714, 1.4, 7)];
export const Dressing = React.memo(() => <g>
  <Joint x={90} y={FLOOR}><Piece d={TRUNK} tex="green" t={11} /><Piece d={TLID} tex="green" t={8} />{STRAPS.map((s) => <Piece key={s} d={s} tex="brown" t={4} />)}<Piece d={LOCK} tex="mustard" t={4} /></Joint>
  <Joint x={1560} y={FLOOR}><Piece d={BOX[0]} tex="kraft" t={12} /><Piece d={BTAPE[0]} tex="kraftdk" t={1.5} /><Joint x={12} r={-3}><Piece d={BOX[1]} tex="kraft" t={10} /><Piece d={BTAPE[1]} tex="kraftdk" t={1.5} /></Joint><Joint x={-160}><Piece d={BOX[2]} tex="kraftdk" t={9} /></Joint></Joint>
  <Joint x={1800} y={FLOOR}><Piece d={STEM} tex="black" t={4} /><Piece d={FEET} tex="black" t={6} /><Piece d={FORM} tex="cream" t={11} /><Piece d={FKNOB} tex="brown" t={4} /><path d="M0 -386V-74M-60 -300Q0 -270 60 -300M-50 -190Q0 -176 50 -190" stroke="#7d4236" strokeWidth={3} strokeDasharray="8 7" fill="none" /></Joint>
</g>);

/* the chain hangs between two nails */
export const SLOT = Array.from({ length: 5 }, (_, i) => ({ x: 560 + i * 186, y: [988, 1010, 1018, 1010, 988][i] }));
export const ChainString: React.FC<{ full: boolean; sway: number }> = ({ full, sway }) => {
  const a = SLOT[0], z = SLOT[full ? 4 : 3], e = full ? `M${z.x + 92} ${z.y - 22}L1420 890` : `M1420 890Q${1390 + sway} 1010 ${1352 + sway * 3} 1128`;
  return <g>{["#0a0716", "#d9cdb0"].map((c, i) => <path key={c} d={`M430 890L${a.x - 92} ${a.y - 22}${e}`} transform={i ? undefined : "translate(3 5)"} stroke={c} strokeOpacity={i ? 1 : 0.4} strokeWidth={4} fill="none" />)}<Brad x={430} y={888} s={1.3} /><Brad x={1420} y={888} s={1.3} /></g>;
};
const PILE = Array.from({ length: 16 }, (_, i) => { const r = rng(i + 90), w = 8 + r() * 14; return { x: 1300 + (r() - 0.5) * 230, y: 1512 + r() * 34, a: r() * 180, tex: (["cream", "white", "mustard", "red"] as Tex[])[i % 4], d: cut([[-w, -4], [w, -7], [w * 0.4, 7]] as Pt[], 720 + i, 0.8, 6) }; });
export const Offcuts = React.memo(() => <g>{PILE.map((p, i) => <Joint key={i} x={p.x} y={p.y} r={p.a}><Piece d={p.d} tex={p.tex} t={2} /></Joint>)}</g>);

const POST = [cut(rect(-620, -500, 120, 3200), 740, 2, 40), cut(rect(1840, -500, 130, 3200), 741, 2, 40)], CRATE = cut(rect(-190, 1800, 520, 700, 4), 742, 2, 30), CRATE2 = cut(rect(880, 1880, 640, 700, 4), 743, 2, 30), SLATS = [1850, 1960, 2070].map((y, i) => cut(rect(-190, y, 520, 66), 744 + i, 1.6, 30));
export const Foreground = React.memo(() => <g>{POST.map((d) => <Piece key={d} d={d} tex="brown" t={14} />)}<Piece d={CRATE} tex="kraftdk" t={14} />{SLATS.map((d) => <Piece key={d} d={d} tex="brown" t={8} />)}<Piece d={CRATE2} tex="brown" t={14} /></g>);

export const Dust: React.FC<{ t: number; w: number; h: number; ox: number; oy: number; z: number }> = ({ t, w, h, ox, oy, z }) => { const r = rng(55), m = (a: number, b: number) => ((a % b) + b) % b; return <g>{Array.from({ length: 60 }, (_, i) => { const a = r(), b = r(), k = 0.4 + r(), p = r() * 7; return <circle key={i} cx={m(a * w - ox * k + Math.sin(t * 0.5 * k + p) * 40, w)} cy={m(b * h - oy * k + t * 9 * k + Math.sin(t * 0.7 + p) * 18, h)} r={(0.9 + k) * Math.sqrt(z)} fill="#ffe9c0" opacity={0.16 + 0.3 * Math.abs(Math.sin(t * 0.8 * k + p))} />; })}</g>; };
