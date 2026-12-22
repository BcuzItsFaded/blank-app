import React from "react";
import { Defs, Glow, Txt, Stars, Person, Paper, UFO, INK, W, H, clamp, ease, rand } from "./art";

export type SP = { t: number; d: number; f: number };
export type Shot = { id: string; at: [number, number]; tag?: { k: "PLOT" | "CANON" | "SPOILER" | "FILM"; t: string }; center?: boolean; end?: boolean; dt?: number };

const CX = 540, GY = 1340;
const pop = (t: number, at: number, d = 0.4) => { const k = clamp((t - at) / d); const c1 = 1.70158, c3 = c1 + 1; return k <= 0 ? 0 : 1 + c3 * (k - 1) ** 3 + c1 * (k - 1) ** 2; };
const fadeIn = (t: number, at: number, d = 0.4) => clamp((t - at) / d);
const shake = (t: number, at: number, a: number) => (t > at && t < at + 0.45 ? [Math.sin(t * 90) * a * (1 - (t - at) / 0.45), Math.cos(t * 70) * a * 0.6 * (1 - (t - at) / 0.45)] : [0, 0]);

/* ---------------------------------------------------------- backgrounds + effects */
const Dark: React.FC<{ c?: string }> = ({ c = "#0a0d16" }) => <rect x={-300} y={-300} width={W + 600} height={H + 600} fill={c} />;
const Sky: React.FC<{ top: string; bot: string; id: string }> = ({ top, bot, id }) => <>
  <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={top} /><stop offset="1" stopColor={bot} /></linearGradient></defs>
  <rect x={-300} y={-300} width={W + 600} height={H + 600} fill={`url(#${id})`} /></>;
const Burst: React.FC<{ f: number; c?: string; n?: number; cy?: number }> = ({ f, c = "#ffd27a", n = 18, cy = 800 }) => <g opacity={0.12}>
  {Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 + f / 120, b = a + 0.12;
    return <path key={i} d={`M ${CX} ${cy} L ${CX + Math.cos(a) * 2600} ${cy + Math.sin(a) * 2600} L ${CX + Math.cos(b) * 2600} ${cy + Math.sin(b) * 2600} Z`} fill={c} />; })}</g>;
const Dunes: React.FC<{ y: number; c: string; seed: number; amp?: number; drift?: number; f?: number }> = ({ y, c, seed, amp = 60, drift = 0, f = 0 }) => {
  const r = rand(seed); let d = `M -400,${H + 300} L -400,${y}`;
  for (let x = -400; x <= W + 400; x += 240) d += ` Q ${x + 120},${y - amp * (0.4 + r())} ${x + 240},${y + (r() - 0.5) * 30}`;
  return <path d={d + ` L ${W + 400},${H + 300} Z`} fill={c} stroke={INK} strokeWidth={5} transform={drift ? `translate(${Math.sin(f / 90) * drift} 0)` : undefined} />;
};
const Haze: React.FC<{ y: number; f: number; c?: string; o?: number }> = ({ y, f, c = "#ffd9a0", o = 0.14 }) => <g opacity={o}>
  {[0, 1, 2, 3, 4].map((i) => { const yy = y + i * 30; let d = `M -100,${yy}`; for (let x = -100; x <= W + 100; x += 60) d += ` q 30,${Math.sin((f + x) / 12 + i) * 7} 60,0`; return <path key={i} d={d} stroke={c} strokeWidth={3} fill="none" />; })}</g>;
const Sand: React.FC<{ f: number; n?: number; c?: string; o?: number; dir?: number; y0?: number; y1?: number }> = ({ f, n = 60, c = "#ffd27a", o = 0.6, dir = 1, y0 = 500, y1 = 1500 }) => <g>
  {Array.from({ length: n }, (_, i) => { const r = rand(i * 31 + 7); const x = ((r() * (W + 400) + f * 5 * dir) % (W + 400)) - 200, y = y0 + r() * (y1 - y0) + Math.sin(f / 15 + i) * 6;
    return <circle key={i} cx={x} cy={y} r={1.5 + r() * 2.5} fill={c} opacity={o * (0.4 + 0.6 * r())} />; })}</g>;
const Sun: React.FC<{ x: number; y: number; r: number; c?: string; f: number }> = ({ x, y, r, c = "#ffd27a", f }) => <g>
  <Glow x={x} y={y} r={r * 3} k="O" o={0.55 + 0.1 * Math.sin(f / 20)} /><circle cx={x} cy={y} r={r} fill={c} stroke={INK} strokeWidth={5} /></g>;
const Rays: React.FC<{ x: number; y: number; f: number; c?: string; o?: number; n?: number }> = ({ x, y, f, c = "#ffd27a", o = 0.12, n = 14 }) => <g opacity={o}>
  {Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 + f / 200, b = a + 0.09;
    return <path key={i} d={`M ${x} ${y} L ${x + Math.cos(a) * 2200} ${y + Math.sin(a) * 2200} L ${x + Math.cos(b) * 2200} ${y + Math.sin(b) * 2200} Z`} fill={c} />; })}</g>;
const Shockwave: React.FC<{ x: number; y: number; t: number; at: number; c?: string; max?: number }> = ({ x, y, t, at, c = "#ffe0a0", max = 700 }) => {
  const k = clamp((t - at) / 0.9); if (k <= 0 || k >= 1) return null;
  return <ellipse cx={x} cy={y} rx={max * ease(k)} ry={max * 0.25 * ease(k)} fill="none" stroke={c} strokeWidth={10 * (1 - k) + 2} opacity={1 - k} />;
};
const Rings: React.FC<{ x: number; y: number; f: number; c?: string; n?: number }> = ({ x, y, f, c = "#ffd27a", n = 3 }) => <g>
  {Array.from({ length: n }, (_, i) => { const r = ((f * 12 + i * 110) % 460) + 40; return <circle key={i} cx={x} cy={y} r={r} fill="none" stroke={c} strokeWidth={6} opacity={clamp(1 - r / 500)} />; })}</g>;
const Sparks: React.FC<{ x: number; y: number; f: number; n?: number; c?: string; spread?: number; rise?: number }> = ({ x, y, f, n = 30, c = "#ffd27a", spread = 260, rise = 320 }) => <g>
  {Array.from({ length: n }, (_, i) => { const r = rand(i * 13 + 3); const p = ((f * 0.04 + r()) % 1); const sx = x + (r() - 0.5) * spread * p, sy = y - rise * p * (0.4 + r());
    return <circle key={i} cx={sx} cy={sy} r={3 + r() * 4} fill={c} opacity={1 - p} />; })}</g>;
const Spice: React.FC<{ f: number; x: number; y: number; n?: number; r?: number; c?: string; conv?: number }> = ({ f, x, y, n = 30, r = 260, c = "#ffa040", conv = 0 }) => <g>
  {Array.from({ length: n }, (_, i) => { const a = i * 2.39 + f / 40, rr = r * (0.3 + 0.7 * ((i * 37) % 10) / 10) * (1 - conv);
    return <circle key={i} cx={x + Math.cos(a) * rr} cy={y + Math.sin(a * 0.8) * rr * 0.5} r={3 + (i % 4)} fill={c} opacity={0.5 + 0.4 * Math.sin(f / 9 + i)} />; })}</g>;
const Hexes: React.FC<{ x: number; y: number; w: number; h: number; f: number; c?: string; o?: number }> = ({ x, y, w, h, f, c = "#7fe6ff", o = 0.5 }) => {
  const s = 30, out: React.ReactElement[] = [];
  for (let r = 0; r * s * 1.5 < h; r++) for (let q = 0; q * s * 1.73 < w; q++) {
    const cx = x + q * s * 1.73 + (r % 2) * s * 0.866, cy = y + r * s * 1.5;
    const pts = Array.from({ length: 6 }, (_, k) => { const a = (Math.PI / 3) * k + Math.PI / 6; return `${(cx + Math.cos(a) * s * 0.9).toFixed(1)},${(cy + Math.sin(a) * s * 0.9).toFixed(1)}`; }).join(" ");
    const p = 0.5 + 0.5 * Math.sin(f / 10 + q * 0.7 + r * 1.3);
    out.push(<polygon key={`${q}-${r}`} points={pts} fill="none" stroke={c} strokeWidth={2} opacity={o * (0.4 + 0.6 * p)} />);
  }
  return <g>{out}</g>;
};
const Stamp: React.FC<{ x: number; y: number; t: number; at: number; c: string; rot?: number; s?: number; w?: number; children: React.ReactNode }> = ({ x, y, t, at, c, rot = -6, s = 96, w = 980, children }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${pop(t, at, 0.35)})`} opacity={fadeIn(t, at, 0.2)}>
    <rect x={-w / 2} y={-s * 0.62} width={w} height={s * 1.24} fill="rgba(8,10,20,0.4)" stroke={c} strokeWidth={10} rx={12} />
    <Txt x={0} y={s * 0.3} s={s} c={c} stroke={0.05}>{children}</Txt>
  </g>);
const Title: React.FC<{ t: number; y?: number; at?: number; children: React.ReactNode; c?: string; s?: number }> = ({ t, y = 430, at = 0.1, children, c = "#fff3df", s = 84 }) =>
  <g opacity={fadeIn(t, at, 0.4)}><Txt x={CX} y={y} s={s} c={c} sp={5} stroke={0.12}>{children}</Txt></g>;
const Dust = Sand;

/* ---------------------------------------------------------- props */
const Worm: React.FC<{ x: number; y: number; s?: number; f: number }> = ({ x, y, s = 1, f }) => {
  const teeth = Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2 + f / 60; return <polygon key={i} points={`${Math.cos(a) * 80},${Math.sin(a) * 80} ${Math.cos(a + 0.2) * 40},${Math.sin(a + 0.2) * 40} ${Math.cos(a + 0.1) * 110},${Math.sin(a + 0.1) * 110}`} fill="#f4e6cf" stroke={INK} strokeWidth={3} />; });
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -150,300 Q -180,-120 0,-280 Q 180,-120 150,300 Z" fill="#8a5a3a" stroke={INK} strokeWidth={7} />
    {[-80, -20, 40, 100].map((yy, i) => <path key={i} d={`M -160,${yy + 60} Q 0,${yy + 100} 160,${yy + 60}`} stroke="#5a3a20" strokeWidth={5} fill="none" />)}
    <ellipse cx={0} cy={-280} rx={120} ry={92} fill="#3a1a14" stroke={INK} strokeWidth={6} />{teeth}</g>;
};
const Ornithopter: React.FC<{ x: number; y: number; s?: number; f: number }> = ({ x, y, s = 1, f }) => {
  const flap = Math.sin(f / 3) * 40;
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d={`M -10,-20 L -100,${-74 + flap} L -40,-20 Z`} fill="#2a2a34" stroke={INK} strokeWidth={4} />
    <path d={`M 10,-20 L 100,${-74 - flap} L 40,-20 Z`} fill="#2a2a34" stroke={INK} strokeWidth={4} />
    <ellipse cx={0} cy={0} rx={100} ry={28} fill="#3a3a48" stroke={INK} strokeWidth={5} />
    <rect x={-34} y={20} width={68} height={36} fill="#22222c" stroke={INK} strokeWidth={4} /></g>;
};
const Banner: React.FC<{ x: number; y: number; w: number; h: number; c: string; label?: string; lc?: string; sway?: number; f?: number }> = ({ x, y, w, h, c, label, lc = "#ffd23f", sway = 0, f = 0 }) => <g transform={`translate(${x} ${y}) skewX(${Math.sin(f / 25) * sway})`}>
  <rect x={-w / 2} y={0} width={w} height={h} fill={c} stroke={INK} strokeWidth={6} />
  <rect x={-w / 2 - 14} y={-8} width={w + 28} height={14} fill="#c9a24a" stroke={INK} strokeWidth={4} />
  {label && <Txt x={0} y={h * 0.62} s={Math.min(120, h * 0.5)} c={lc} stroke={0}>{label}</Txt>}</g>;

/* ---------------------------------------------------------- costumes */
const PAUL = { shirt: "#2f4f7a", pants: "#1f2430", hair: "#3a2418", coat: "#2f4f7a", collar: "#c9a24a", sash: "#c9a24a" };
const LETO = { shirt: "#1d4a3a", pants: "#2a2a30", hair: "#9a9a9a", coat: "#1d4a3a", collar: "#c9a24a", sash: "#e8c060" };
const JESS = { shirt: "#5a2a5a", pants: "#5a2a5a", hair: "#8a4a2a", long: true, dress: true, hood: "#4a2a4a", sash: "#c9a24a" };
const CHANI = { shirt: "#c88a4a", pants: "#c88a4a", hair: "#2a1a10", long: true, dress: true, stillsuit: true, hood: "#8a6a3a" };
const FREMEN = { shirt: "#c8a070", pants: "#a88050", hood: "#9a7a4a", goggles: true, stillsuit: true };
const STILGAR = { shirt: "#5a4a3a", pants: "#3a2e24", hood: "#6a5a3a", beard: "#3a2418", goggles: true, stillsuit: true };
const JAMIS = { shirt: "#5a4a3a", pants: "#3a2e24", hood: "#5a4030", stillsuit: true, goggles: true };
const SARD = { shirt: "#5a5a62", pants: "#3a3a42", helmet: "#8a8a92", coat: "#5a5a62", collar: "#8a8a92" };
const HARK = { shirt: "#241010", pants: "#140808", hair: "#1a0a0a", coat: "#241010", collar: "#8a1a1a", sash: "#8a1a1a" };
const BARON = { shirt: "#241010", pants: "#140808", hair: "#1a0a0a", coat: "#2a1212", collar: "#8a1a1a", sash: "#b02a2a", beard: "#1a0a0a" };
const EMP = { shirt: "#c9a040", pants: "#8a6a20", hair: "#e8e0d0", coat: "#c9a040", collar: "#ffe080", sash: "#8a1a2a", crown: "#ffe080" };
const YUEH = { shirt: "#ecebe2", pants: "#7a8080", hair: "#6a6a6a", coat: "#ecebe2", collar: "#9aa0a0" };
const BENE = { shirt: "#1a1a24", pants: "#1a1a24", hair: "#1a1a24", hood: "#14141c", long: true, dress: true, coat: "#1a1a24", collar: "#3a3a4a" };

/* ---------------------------------------------------------- documentary props */
const Water: React.FC<{ y: number; f: number; c?: string; amp?: number }> = ({ y, f, c = "#2a5a7a", amp = 8 }) => {
  let d = `M -300,${H + 300} L -300,${y}`;
  for (let x = -300; x <= W + 300; x += 60) d += ` q 30,${Math.sin((f + x) / 14) * amp} 60,0`;
  return <path d={d + ` L ${W + 300},${H + 300} Z`} fill={c} stroke={INK} strokeWidth={4} />;
};
const Rig: React.FC<{ x: number; y: number; s?: number; tilt?: number; f?: number }> = ({ x, y, s = 1, tilt = 0, f = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`}>
    <path d="M -120,0 L -90,-420 L 90,-420 L 120,0 Z" fill="none" stroke={INK} strokeWidth={14} />
    <path d="M -90,-420 L 0,-640 L 90,-420" fill="none" stroke={INK} strokeWidth={12} />
    <path d="M -90,-420 L 0,-640 L 90,-420 M -60,-300 L 60,-300 M -100,-160 L 100,-160" fill="none" stroke="#c9a24a" strokeWidth={6} />
    <rect x={-150} y={-30} width={300} height={34} fill="#6a4a2a" stroke={INK} strokeWidth={5} />
    <rect x={-6} y={-700} width={12} height={70} fill="#8a8a92" stroke={INK} strokeWidth={3} />
    <circle cx={0} cy={-640 + Math.sin(f / 10) * 2} r={6} fill="#ff6a5a" />
  </g>);
const Barge: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}><path d="M -160,-20 L 160,-20 L 130,30 L -130,30 Z" fill="#7a4a2a" stroke={INK} strokeWidth={5} />
    <rect x={-120} y={-80} width={240} height={60} fill="#9a6a3a" stroke={INK} strokeWidth={4} /></g>);
const Tug: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}><path d="M -110,-10 L 110,-10 L 80,40 L -90,40 Z" fill="#c8402a" stroke={INK} strokeWidth={5} />
    <rect x={-40} y={-70} width={60} height={60} fill="#f0e8d8" stroke={INK} strokeWidth={4} /><rect x={-20} y={-100} width={12} height={30} fill="#333" /></g>);
const Miner: React.FC<{ x: number; y: number; s?: number; f: number; mood?: "calm" | "shock" | "sad" | "smile" | "angry"; pose?: "stand" | "walk" | "run"; flip?: boolean }> = ({ x, y, s = 2, f, mood = "calm", pose = "stand", flip }) => (
  <g opacity={1}><Person x={x} y={y} s={s} f={f} pose={pose} mood={mood} hat="#f4c020" shirt="#4a6a8a" pants="#3a3a44" flip={flip} /></g>);
const Mine: React.FC<{ f: number; flood?: number; t?: number }> = ({ f, flood = 0, t = 0 }) => (
  <g><rect x={-300} y={820} width={W + 600} height={700} fill="#4a3a2a" stroke={INK} strokeWidth={6} />
    {[120, 380, 640, 900].map((x) => <rect key={x} x={x} y={880} width={70} height={520} fill="#8a7a6a" stroke={INK} strokeWidth={4} />)}
    <rect x={-300} y={820} width={W + 600} height={60} fill="#2a2018" />
    <rect x={-300} y={1300} width={W + 600} height={300} fill="#1a4a6a" opacity={flood} />
    <Water y={1300 - flood * 120} f={f} c="#2a6a9a" amp={6 * flood} />
    {flood > 0.1 && <g>{[0,1,2].map((i) => <circle key={i} cx={200 + i * 300} cy={1000 - ((f * 3 + i * 80) % 200)} r={6} fill="#bfe8ff" opacity={0.5} />)}</g>}
  </g>);
const Map: React.FC<{ t: number; f: number; pin?: boolean }> = ({ t, f, pin = true }) => (
  <g><path d="M 160,520 Q 300,380 520,420 Q 760,380 900,520 Q 980,700 900,900 Q 760,1000 560,960 Q 360,1000 220,900 Q 120,760 160,520 Z" fill="#2a4a3a" stroke={INK} strokeWidth={8} />
    <ellipse cx={560} cy={760} rx={110} ry={70} fill="#3a8aba" stroke={INK} strokeWidth={5} />
    {pin && <g transform={`translate(560 ${740 - fadeIn(t, 0.8) * 0})`} opacity={fadeIn(t, 0.8)}><circle cx={0} cy={0} r={22} fill="#ff3b3b" stroke={INK} strokeWidth={5} /><path d="M 0,22 L -16,60 L 16,60 Z" fill="#ff3b3b" stroke={INK} strokeWidth={4} /></g>}
    <Txt x={560} y={560} s={44} c="#fff3df" stroke={0.1}>LAKE PEIGNEUR</Txt></g>);
const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; c?: string; o?: number }> = ({ x1, y1, x2, y2, c = "#ffd23f", o = 1 }) => {
  const a = Math.atan2(y2 - y1, x2 - x1), L = 26;
  return <g opacity={o}><line x1={x1} y1={y1} x2={x2} y2={y2} stroke={c} strokeWidth={10} strokeLinecap="round" />
    <polygon points={`${x2},${y2} ${x2 - L * Math.cos(a - 0.4)},${y2 - L * Math.sin(a - 0.4)} ${x2 - L * Math.cos(a + 0.4)},${y2 - L * Math.sin(a + 0.4)}`} fill={c} /></g>;
};
const Paper2: React.FC<{ x: number; y: number; w: number; h: number; rot?: number; children?: React.ReactNode }> = ({ x, y, w, h, rot = 0, children }) => <Paper x={x} y={y} w={w} h={h} rot={rot}>{children}</Paper>;

/* ============================ INTRO ============================ */
const brand: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#0a0d16" /><Burst f={f} cy={900} /><Glow x={CX} y={900} r={900} k="Y" o={0.4} /><Sand f={f} n={60} c="#ffd23f" y0={300} y1={1700} o={0.4} />
    <g transform={`translate(${CX} 760) scale(${pop(t, 0.2, 0.45)})`}><Txt x={0} y={0} s={120} c="#fff3df" sp={6}>WAIT RG…</Txt></g>
    <g transform={`translate(${CX} 960) scale(${pop(t, 0.4, 0.45)})`}><Txt x={0} y={0} s={150} c="#ffd23f" sp={4}>WHAT?!</Txt><Txt x={0} y={170} s={150} c="#ff6a5a" sp={4}>FACTS</Txt></g>
  </g>);
const subscribe: React.FC<SP> = ({ t, d, f }) => {
  const click = clamp((t - d * 0.62) / 0.25), fol = click > 0.6;
  const fit = (l: string) => (l.length > 6 ? 40 : 54);
  const pill = (x: number, at: number, c: string, label: string, fg = "#10131f") => <g transform={`translate(${x} 1000) scale(${pop(t, at, 0.4)})`}><rect x={-125} y={-48} width={250} height={96} rx={22} fill={c} stroke={INK} strokeWidth={6} /><Txt x={0} y={20} s={fit(label)} c={fg} stroke={0}>{label}</Txt></g>;
  return (<g><Dark c="#0a0d16" /><Burst f={f} /><Glow x={CX} y={800} r={900} k="Y" o={0.4} />
    <g transform={`translate(${CX} 640) scale(${pop(t, 0.1, 0.4)})`}><Txt x={0} y={0} s={104} c="#fff3df">DON’T FORGET TO</Txt><Txt x={0} y={120} s={104} c="#ffd23f">LIKE, SHARE</Txt><Txt x={0} y={240} s={104} c="#ffd23f">&amp; FOLLOW</Txt></g>
    {pill(CX - 330, 0.3, "#ffd23f", "LIKE")}{pill(CX, 0.5, "#4ac0ff", "SHARE")}{pill(CX + 330, 0.7, fol ? "#555a6a" : "#ff2a2a", fol ? "FOLLOWING" : "FOLLOW", "#fff")}
    <g opacity={fadeIn(t, 0.5)}><Txt x={CX} y={1150} s={60} c="#ffd23f" stroke={0.1} sp={6}>WAIT RG… WHAT?! FACTS</Txt></g></g>);
};

/* ============================ 1 — OPENING ============================ */
const openLake: React.FC<SP> = ({ t, f }) => (
  <g><Sky top="#f0a070" bot="#3a5a7a" id="gDawn" /><Sun x={CX} y={760} r={150} f={f} c="#ffe0a0" /><Rays x={CX} y={760} f={f} o={0.07} c="#ffe0a0" />
    <Water y={960} f={f} c="#2a5a6a" amp={5} /><Rig x={820} y={960} s={0.7} f={f} />
    <g opacity={fadeIn(t, 0.4)}><Txt x={CX} y={460} s={92} c="#fff3df" stroke={0.15}>LOUISIANA</Txt><Txt x={CX} y={560} s={60} c="#ffd23f" stroke={0.1}>NOVEMBER 20, 1980</Txt></g>
    <Haze y={1120} f={f} c="#ffe0c0" o={0.08} /><Water y={1180} f={f} c="#1a3a4a" amp={6} /></g>);
const swirl: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#0a2030" /><Water y={700} f={f} c="#2a6a8a" amp={10} />
    {[0, 1, 2, 3].map((i) => { const r = 120 + i * 90; return <ellipse key={i} cx={CX} cy={1020} rx={r} ry={r * 0.3} fill="none" stroke="#bfe8ff" strokeWidth={8} opacity={0.6 - i * 0.1} transform={`rotate(${(f * 4 + i * 30) % 360} ${CX} 1020)`} />; })}
    <Barge x={300 + Math.sin(f / 30) * 30} y={940} s={1.2} rot={(f / 4) % 40 - 20} /><Barge x={760} y={1120} s={1.1} rot={-f / 5 % 40} /><Tug x={560} y={1260} s={1.2} rot={Math.sin(f / 15) * 6} />
    <Title t={t} y={430}>THE WATER SWIRLS</Title></g>);
const rigSink: React.FC<SP> = ({ t, f }) => {
  const k = clamp((t - 0.3) / 2.5);
  return <g><Dark c="#0a2030" /><Water y={900} f={f} c="#2a6a8a" amp={12} /><Glow x={CX} y={900} r={500} k="B" o={0.3} />
    <g transform={`translate(0 ${k * 380})`}><Rig x={CX} y={900} s={1.1} tilt={k * 18} f={f} /></g>
    {[0, 1, 2].map((i) => <ellipse key={i} cx={CX} cy={900} rx={180 + i * 120} ry={40 + i * 20} fill="none" stroke="#bfe8ff" strokeWidth={6} opacity={0.5 - i * 0.1} transform={`rotate(${f * 3 + i * 40} ${CX} 900)`} />)}
    <Title t={t} y={430} c="#ff8a6a" s={84}>THE RIG DISAPPEARS</Title></g>; };
const mineOpen: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#1a140e" /><Glow x={CX} y={900} r={700} k="Y" o={0.2} /><Mine f={f} />
    <Miner x={300} y={1270} s={2.4} f={f} mood="calm" /><Miner x={560} y={1270} s={2.4} f={f + 4} mood="smile" flip /><Miner x={800} y={1270} s={2.4} f={f + 8} mood="sad" />
    <Title t={t} y={430} c="#ffd23f" s={82}>A WORKING SALT MINE</Title></g>);

/* ============================ 2 — THE LAKE BEFORE ============================ */
const mapShot: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#0c1a14" /><Glow x={CX} y={900} r={800} k="G" o={0.15} /><Map t={t} f={f} /><Title t={t} y={430} s={52}>NEW IBERIA, SOUTHERN LOUISIANA</Title></g>);
const depth: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#0a1a24" /><Water y={760} f={f} c="#2a6a8a" amp={6} /><rect x={-300} y={760} width={W + 600} height={580} fill="#2a4a3a" opacity={0.9} />
    {[[300, 1000], [540, 1180], [780, 880]].map(([x, y], i) => <g key={i}><Arrow x1={x} y1={760} x2={x} y2={y} c="#bfe8ff" o={fadeIn(t, i * 0.4)} /></g>)}
    <g transform={`translate(${CX} 1200)`}><Stamp x={0} y={0} t={t} at={0.4} c="#bfe8ff" s={80} w={880} rot={0}>4 TO 15 FEET DEEP</Stamp></g>
    <Title t={t} y={430}>A SHALLOW LAKE</Title></g>);
const saltDome: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#1a120a" /><Water y={560} f={f} c="#2a6a8a" amp={4} />
    <path d="M 60,1000 Q 540,460 1020,1000 L 1020,1500 L 60,1500 Z" fill="#e8d8c0" stroke={INK} strokeWidth={8} opacity={0.9} />
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${200 + i * 60},${1200 + i * 20} Q 540,${1120 + i * 10} ${880 - i * 60},${1200 + i * 20}`} stroke="#b8a890" strokeWidth={6} fill="none" />)}
    <Glow x={CX} y={1100} r={300} k="W" o={0.1} />
    <Title t={t} y={430}>THE SALT DOME</Title></g>);
const mineCut: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#1a140e" /><Glow x={CX} y={900} r={700} k="Y" o={0.2} /><Mine f={f} />
    <Miner x={400} y={1270} s={2.2} f={f} mood="calm" /><Miner x={700} y={1270} s={2.2} f={f + 5} mood="smile" flip />
    <Title t={t} y={430} c="#ffd23f" s={74}>JEFFERSON ISLAND MINE</Title></g>);
const texaco: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#0a1a2a" /><Glow x={CX} y={700} r={700} k="O" o={0.2} /><Sky top="#1a2a40" bot="#3a5a6a" id="gTex" /><Water y={1000} f={f} c="#2a5a6a" /><Rig x={CX} y={1000} s={1.3} f={f} />
    <Stamp x={CX} y={460} t={t} at={0.3} c="#ffd23f" s={76} w={900} rot={-3}>TEXACO · WELL P-20</Stamp></g>);
const twoOps: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#0a1a2a" /><Water y={900} f={f} c="#2a5a6a" /><Rig x={300} y={900} s={0.9} f={f} /><Mine f={f} />
    <Miner x={820} y={1270} s={2.0} f={f} mood="calm" />
    <line x1={300} y1={900} x2={300} y2={1180} stroke="#ff8a6a" strokeWidth={8} strokeDasharray="18 12" opacity={fadeIn(t, 0.5)} />
    <Title t={t} y={430} s={65}>TWO OPERATIONS, ONE LAKE</Title></g>);

/* ============================ 3 — TROUBLE AT THE DRILL ============================ */
const drillStuck: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#2a2018" /><rect x={-300} y={740} width={W + 600} height={1000} fill="#5a4a3a" /><Water y={560} f={f} c="#2a5a6a" amp={4} />
    <rect x={CX - 14} y={560} width={28} height={820 * fadeIn(t, 0.2, 0.6)} fill="#8a8a92" stroke={INK} strokeWidth={4} />
    <g transform={`translate(${CX} ${560 + 820 * fadeIn(t, 0.2, 0.6)})`}><path d="M -40,0 L 0,40 L 40,0 Z" fill="#c9a24a" stroke={INK} strokeWidth={4} /></g>
    <g opacity={fadeIn(t, 1.0)}><Stamp x={CX} y={1200} t={t} at={1.0} c="#ff4a4a" s={96} w={900} rot={-4}>DRILL STRING STUCK</Stamp></g>
    <Title t={t} y={430} c="#ffd23f" s={78}>TROUBLE AT THE DRILL</Title></g>);
const mud: React.FC<SP> = ({ t, f }) => {
  const flow = t < 1.8;
  return <g><Dark c="#1a1410" /><rect x={CX - 14} y={300} width={28} height={1000} fill="#8a8a92" stroke={INK} strokeWidth={4} />
    {flow && [0, 1, 2].map((i) => <circle key={i} cx={CX + (i - 1) * 40} cy={400 + ((f * 6 + i * 200) % 900)} r={12} fill="#a8703a" />)}
    <g opacity={flow ? 0.2 : 1}>{[0, 1, 2].map((i) => <circle key={i} cx={CX + (i - 1) * 40} cy={1280 - ((f * 3 + i * 200) % 400)} r={10} fill="#a8703a" />)}</g>
    {!flow && <Stamp x={CX} y={1200} t={t} at={1.8} c="#ff4a4a" s={88} w={920} rot={-3}>FLOW STOPS</Stamp>}
    <Title t={t} y={430} c="#ffd23f">DRILLING MUD</Title></g>; };
const tilt: React.FC<SP> = ({ t, f }) => {
  const k = ease(clamp((t - 0.5) / 2.0));
  return <g><Dark c="#1a2a3a" /><Water y={1000} f={f} c="#2a5a6a" amp={10} /><Rig x={CX} y={1040} s={1.25} tilt={k * -22} f={f} />
    <Stamp x={CX} y={520} t={t} at={0.6} c="#ff4a4a" s={96} w={940} rot={-4}>THE RIG TILTS</Stamp></g>; };

/* ============================ 4 — THE WARNING ============================ */
const water: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#15110a" /><Mine f={f} flood={clamp((t - 0.8) / 2.0) * 0.6} />
    <Stamp x={CX} y={460} t={t} at={0.2} c="#4ac0ff" s={84} w={940} rot={-3}>8 A.M. · WATER DETECTED</Stamp></g>);
const evac: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#15110a" /><Mine f={f} flood={0.2} />
    {[0, 1, 2, 3].map((i) => <Miner key={i} x={200 + i * 230 + (t * 40) % 60} y={1270} s={2.0} f={f + i * 6} pose="walk" mood={i === 0 ? "shock" : "calm"} />)}
    <rect x={840} y={820} width={170} height={520} fill="#3a3a44" stroke={INK} strokeWidth={6} /><Txt x={925} y={1080} s={44} c="#fff3df" stroke={0}>SHAFT</Txt>
    <Title t={t} y={430} c="#ffd23f">EVACUATION</Title></g>);
const lakeToward: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#0a1a2a" /><Water y={560} f={f} c="#2a6a8a" amp={6} /><Water y={1000} f={f} c="#2a5a6a" amp={14} />
    {[0, 1, 2].map((i) => <Arrow key={i} x1={160 + i * 120} y1={760} x2={460 + i * 80} y2={1040} c="#4ac0ff" o={fadeIn(t, i * 0.2)} />)}
    <rect x={560} y={1040} width={380} height={260} fill="#2a1a10" stroke={INK} strokeWidth={6} />
    <Title t={t} y={430} c="#4ac0ff" s={54}>THE LAKE MOVES TO THE OPENING</Title></g>);

/* ============================ 5 — THE LAKE DRAINS ============================ */
const whirl: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#0a2030" /><Water y={700} f={f} c="#2a6a8a" /><Glow x={CX} y={1080} r={520} k="C" o={0.3} />
    {[0, 1, 2, 3, 4].map((i) => { const r = 80 + i * 80; return <ellipse key={i} cx={CX} cy={1080} rx={r} ry={r * 0.35} fill="none" stroke="#bfe8ff" strokeWidth={8} opacity={0.7 - i * 0.12} transform={`rotate(${f * 5 + i * 25} ${CX} 1080)`} />; })}
    <Barge x={260} y={820} s={1.0} rot={f / 7 % 30} /><Tug x={840} y={1260} s={1.1} rot={-f / 6 % 30} />
    <Title t={t} y={430} c="#4ac0ff">A VAST WHIRLPOOL</Title></g>);
const tug: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#0a2030" /><Water y={900} f={f} c="#2a6a8a" amp={14} /><Tug x={380} y={1040} s={1.8} rot={Math.sin(f / 10) * 6} />
    <Barge x={760} y={1100} s={1.5} rot={-14 + Math.sin(f / 12) * 4} /><Barge x={150} y={1180} s={1.3} rot={10} />
    <Title t={t} y={430} c="#ff8a6a" s={68}>TUGBOAT & BARGES CAUGHT</Title></g>);
const shore: React.FC<SP> = ({ t, f }) => {
  const k = ease(clamp((t - 0.5) / 2.2));
  return <g><Dark c="#15110a" /><Water y={1000} f={f} c="#2a5a6a" /><rect x={-300} y={560} width={W + 600} height={440} fill="#4a3a2a" stroke={INK} strokeWidth={6} />
    <g transform={`translate(${k * 60} ${k * 400}) rotate(${k * 12} 540 760)`}><rect x={300} y={760} width={480} height={180} fill="#6a5a4a" stroke={INK} strokeWidth={6} /></g>
    <Stamp x={CX} y={1200} t={t} at={0.6} c="#ff4a4a" s={96} w={960} rot={-3}>65 ACRES SLIP</Stamp>
    <Title t={t} y={430} s={82}>THE SHORELINE FAILS</Title></g>;
};
const drain: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#0a1a2a" /><Water y={700 + clamp(t / 4) * 260} f={f} c="#2a6a8a" amp={6} />
    {[0, 1, 2].map((i) => <Arrow key={i} x1={300 + i * 240} y1={780} x2={300 + i * 240} y2={1200} c="#4ac0ff" o={0.4 + 0.6 * Math.abs(Math.sin(f / 15 + i))} />)}
    <Mine f={f} flood={0.5} />
    <Title t={t} y={430} c="#4ac0ff">DRAINED IN HOURS</Title></g>);

/* ============================ 6 — A CANAL REVERSES ============================ */
const canalMap: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#0c1a14" /><path d="M 200,600 Q 540,540 880,640 L 880,700 Q 540,620 200,680 Z" fill="#3a8aba" stroke={INK} strokeWidth={6} />
    <path d="M 160,980 Q 540,900 920,1000" stroke="#3a8aba" strokeWidth={36} fill="none" />
    <Arrow x1={380} y1={650} x2={720} y2={650} c="#ffd23f" o={fadeIn(t, 0.4)} />
    <Arrow x1={740} y1={1000} x2={420} y2={1000} c="#ffd23f" o={fadeIn(t, 0.9)} />
    <Stamp x={CX} y={1200} t={t} at={0.8} c="#ffd23f" s={82} w={940} rot={-2}>DELCAMBRE CANAL</Stamp>
    <Title t={t} y={430} s={62}>LAKE PEIGNEUR TO THE GULF</Title></g>);
const reverse: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#0a1a2a" /><Water y={560} f={f} c="#2a6a8a" amp={4} /><Water y={1000} f={f} c="#2a5a6a" amp={8} />
    {[0, 1, 2].map((i) => <Arrow key={i} x1={880 - ((f * 6 + i * 200) % 600)} y1={800} x2={800 - ((f * 6 + i * 200) % 600)} y2={800} c="#ff8a6a" o={0.9} />)}
    <Stamp x={CX} y={1200} t={t} at={0.4} c="#ff8a6a" s={80} w={940} rot={-3}>THE CANAL REVERSES</Stamp>
    <Title t={t} y={430} c="#ff8a6a" s={65}>TWO DAYS OF REVERSE FLOW</Title></g>);
const shrimp: React.FC<SP> = ({ t, f }) => {
  const lvl = 0.5 + 0.5 * Math.sin(t * 0.9);
  return <g><Dark c="#0a1a2a" /><Water y={1000 - lvl * 80} f={f} c="#2a6a8a" amp={5} />
    <Barge x={300} y={1100} s={1.2} rot={lvl * 6} /><Barge x={760} y={1080} s={1.2} rot={-lvl * 6} />
    <Title t={t} y={430} c="#ffd23f" s={74}>STRANDED SHRIMP BOATS</Title></g>;
};
const saltier: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#0a1a2a" /><Water y={760} f={f} c="#2a6a8a" amp={6} /><Water y={1000} f={f} c="#1a4a6a" amp={4} />
    <Glow x={CX} y={1000} r={600} k="C" o={0.2} />{[0, 1, 2, 3].map((i) => <circle key={i} cx={200 + i * 210} cy={1120 + Math.sin((f + i * 9) / 14) * 6} r={4} fill="#fff" opacity={0.7} />)}
    <Title t={t} y={430} c="#bfe8ff" s={71}>A DEEPER, SALTIER LAKE</Title></g>);

/* ============================ 7 — THE MINE ============================ */
const mineLost: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#15110a" /><Mine f={f} flood={0.9} />
    {[0, 1].map((i) => <rect key={i} x={260 + i * 300} y={1100 - (i * 60)} width={120} height={70} fill="#8a6a2a" stroke={INK} strokeWidth={4} transform={`rotate(${Math.sin(f / 20 + i) * 6} ${320 + i * 300} 1130)`} />)}
    <Stamp x={CX} y={1180} t={t} at={0.3} c="#ff4a4a" s={80} w={960} rot={-3}>MINE FLOODED</Stamp>
    <Title t={t} y={430} s={58} c="#ffd23f">JEFFERSON ISLAND MINE LOST</Title></g>);
const workers: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#14120e" /><Glow x={CX} y={800} r={700} k="O" o={0.15} />
    <Miner x={360} y={1300} s={2.6} f={f} mood="sad" /><Miner x={720} y={1300} s={2.6} f={f + 6} mood="sad" flip />
    <Title t={t} y={430} c="#ff8a6a" s={58}>THE WORKERS LOST THEIR JOBS</Title></g>);

/* ============================ 8 — THE QUESTION ============================ */
const question: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#14120e" /><Glow x={CX} y={800} r={700} k="B" o={0.25} /><Dunes y={1380} c="#2a2a34" seed={5} amp={20} />
    <g transform={`translate(${CX} 860) scale(${pop(t, 0.2, 0.4)})`}><Txt x={0} y={0} s={320} c="#ffd23f" stroke={0.1}>?</Txt></g>
    <Title t={t} y={430} s={84}>WHAT TRIGGERED IT?</Title></g>);
const deskInv: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#1a140e" /><Glow x={CX} y={700} r={700} k="Y" o={0.2} />
    <rect x={-300} y={1000} width={W + 600} height={900} fill="#4a3424" stroke={INK} strokeWidth={6} />
    <g transform={`translate(${CX} ${1010}) rotate(${-2 + Math.sin(f / 60) * 1})`}><Paper x={0} y={0} w={760} h={460} rot={0}><Txt x={0} y={-150} s={54} c="#3a2418" stroke={0}>FEDERAL REPORT</Txt>{[-80, -30, 20, 70, 120].map((yy) => <rect key={yy} x={-300} y={yy} width={600} height={10} fill="#8a7a6a" />)}</Paper></g>
    <Title t={t} y={430}>THE INVESTIGATION</Title></g>);
const drillNear: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#14120e" /><Mine f={f} />
    <rect x={CX - 12} y={300} width={24} height={600 + 40 * fadeIn(t, 0.2, 0.8)} fill="#8a8a92" stroke={INK} strokeWidth={4} />
    <Stamp x={CX} y={1200} t={t} at={0.6} c="#ffd23f" s={80} w={960} rot={-3}>DID THE DRILL ENTER?</Stamp>
    <Title t={t} y={430} s={68}>THE DRILL NEAR THE MINE</Title></g>);
const unanswered: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#0a0a10" /><Glow x={CX} y={900} r={700} k="R" o={0.2} />
    {[0, 1, 2].map((i) => <g key={i} transform={`translate(${200 + i * 340} ${900 + Math.sin((f + i * 20) / 14) * 16}) scale(${pop(t, i * 0.25, 0.4)})`}><Txt x={0} y={0} s={260} c="#ff8a6a" stroke={0.1}>?</Txt></g>)}
    <Title t={t} y={430} c="#ff8a6a" s={68}>THE UNANSWERED QUESTION</Title></g>);

/* ============================ 9 — THE MAP EVIDENCE ============================ */
const mapPlot: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#0c1a14" /><rect x={120} y={520} width={840} height={760} fill="#e8dcc0" stroke={INK} strokeWidth={8} />
    {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={160 + i * 150} y={700} width={110} height={240} fill="#b8a890" opacity={0.8} />)}
    <g opacity={fadeIn(t, 0.6)}><circle cx={560} cy={820} r={26} fill="#ff3b3b" stroke={INK} strokeWidth={5} /><Txt x={560} y={1030} s={44} c="#3a2418" stroke={0}>PLOTTED DRILL HOLE</Txt></g>
    <Title t={t} y={430} s={71}>THE PLOTTED DRILL HOLE</Title></g>);
const sealed: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#0a1a2a" /><Mine f={f} flood={0.9} /><g transform={`translate(${CX} 1080) scale(${pop(t, 0.3, 0.4)})`}><rect x={-80} y={-20} width={160} height={120} fill="#c9a24a" stroke={INK} strokeWidth={6} rx={10} /><path d="M -50,-20 V -60 Q 0,-110 50,-60 V -20" fill="none" stroke={INK} strokeWidth={10} /></g>
    <Title t={t} y={430} c="#bfe8ff" s={84}>SEALED UNDER WATER</Title></g>);

/* ============================ 10 — THE SALT DOME ============================ */
const creep: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#1a120a" /><path d="M 120,1000 Q 540,700 960,1000 L 960,1400 L 120,1400 Z" fill="#e8d8c0" stroke={INK} strokeWidth={8} />
    {[0, 1, 2].map((i) => <Arrow key={i} x1={200 + i * 340} y1={820} x2={300 + i * 240} y2={960 + i * 10} c="#ffd23f" o={0.5 + 0.5 * Math.abs(Math.sin(f / 30 + i))} />)}
    <Title t={t} y={430} c="#ffd23f">SALT CREEP</Title></g>);
const causes: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#15110e" />{[0, 1, 2].map((i) => <g key={i} transform={`translate(${CX} ${610 + i * 290}) scale(${pop(t, i * 0.3, 0.4)})`}><Paper x={0} y={0} w={800} h={230} rot={(i - 1) * 2}><Txt x={0} y={-30} s={46} c="#3a2418" stroke={0}>{["LONG-TERM WEAKENING", "DRILLING NEARBY", "BOTH TOGETHER"][i]}</Txt><Txt x={0} y={50} s={36} c="#8a3a2a" stroke={0}>{["POSSIBLE CAUSE", "POSSIBLE CAUSE", "POSSIBLE CAUSE"][i]}</Txt></Paper></g>)}
    <Title t={t} y={430}>POSSIBLE CAUSES</Title></g>);

/* ============================ 11 — WHY IT IS HARD ============================ */
const lostLogs: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#14120e" />{[0, 1, 2, 3, 4].map((i) => { const k = ((f * 3 + i * 120) % 900) / 900; return <g key={i} transform={`translate(${200 + i * 160 + k * 80} ${400 + k * 900}) rotate(${k * 90 + i * 20})`} opacity={1 - k * 0.7}><Paper x={0} y={0} w={170} h={110} rot={0}><rect x={-60} y={-20} width={120} height={8} fill="#8a7a6a" /></Paper></g>; })}
    <Title t={t} y={430} c="#ff8a6a" s={82}>SOME LOGS WERE LOST</Title></g>);

/* ============================ 12 — WHAT CHANGED ============================ */
const lakeBack: React.FC<SP> = ({ t, f }) => (
  <g><Sky top="#f0c090" bot="#2a5a7a" id="gBack" /><Sun x={CX} y={760} r={130} f={f} c="#ffe8b0" /><Water y={1000} f={f} c="#2a5a6a" amp={4} /><Water y={1180} f={f} c="#1a3a4a" amp={6} />
    <Title t={t} y={430} c="#fff3df">THE LAKE RETURNS</Title></g>);
const rules: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#0c1a14" /><Paper x={CX} y={930} w={760} h={820} rot={-2}><Txt x={0} y={-340} s={60} c="#3a2418" stroke={0}>NEW PLANNING RULES</Txt>{["MAPS SHARED", "DRILLING + MINING PLANNING", "EVACUATION DRILLS"].map((l, i) => <g key={i}><rect x={-300} y={-200 + i * 180} width={44} height={44} fill="none" stroke="#3a2418" strokeWidth={6} /><Txt x={-220} y={-160 + i * 180} s={44} a="start" c="#3a2418" stroke={0}>{l}</Txt></g>)}</Paper>
    <Title t={t} y={430}>WHAT CHANGED</Title></g>);

/* ============================ 13 — CLOSING ============================ */
const closingLake: React.FC<SP> = ({ t, f }) => (
  <g><Sky top="#f0c090" bot="#2a5a7a" id="gClose" /><Sun x={CX} y={760} r={130} f={f} c="#ffe8b0" /><Water y={1000} f={f} c="#2a5a6a" amp={4} />
    <Haze y={1180} f={f} c="#ffe0c0" o={0.08} /><Title t={t} y={430} c="#fff3df" s={82}>LAKE PEIGNEUR TODAY</Title></g>);
const yourTake: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#0a0d16" /><Burst f={f} c="#ffd23f" n={14} cy={900} /><Glow x={CX} y={900} r={700} k="Y" o={0.35} />
    <g transform={`translate(${CX} 860) scale(${pop(t, 0.2, 0.4)})`}><Txt x={0} y={0} s={280} c="#ffd23f" stroke={0.1}>?</Txt></g>
    <Title t={t} y={430}>YOUR TAKE</Title></g>);
const endCard: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#0a0d16" /><Burst f={f} c="#ffd23f" n={18} cy={900} /><Glow x={CX} y={900} r={900} k="Y" o={0.4} />
    <g transform={`translate(${CX} 760) scale(${pop(t, 0.1, 0.4)})`}><Txt x={0} y={0} s={120} c="#fff3df">LIKE, SHARE</Txt><Txt x={0} y={130} s={120} c="#ffd23f">&amp; FOLLOW</Txt></g>
    <g opacity={fadeIn(t, 0.9)}><Txt x={CX} y={1080} s={52} c="#ffd23f" stroke={0.1} sp={4}>WAIT RG… WHAT?! FACTS</Txt></g></g>);
const thumbArt: React.FC<SP> = ({ t, f }) => (
  <g><Sky top="#2a2a40" bot="#f0a060" id="gThumbW" /><Sun x={700} y={760} r={170} f={f} c="#ffe0a0" /><Water y={1300} f={f} c="#2a5a6a" amp={8} /><Rig x={760} y={1300} s={1.3} f={f} />
    <rect x={-300} y={0} width={W + 600} height={H} fill="#000" opacity={0.2} />
    <g transform="translate(70 380)"><Txt x={0} y={0} s={150} a="start" c="#fff3df" stroke={0.2}>WHAT?!</Txt><Txt x={0} y={170} s={180} a="start" c="#ffd23f" stroke={0.2}>THE LAKE</Txt><Txt x={0} y={350} s={150} a="start" c="#ff6a5a" stroke={0.2}>DISAPPEARED</Txt></g>
    <g transform="translate(70 900)"><rect x={0} y={-70} width={760} height={100} fill="#ffd23f" stroke={INK} strokeWidth={8} /><Txt x={380} y={0} s={60} c="#10131f" stroke={0}>LOUISIANA · 1980</Txt></g>
    <g transform="translate(70 170)"><Txt x={0} y={0} s={52} a="start" c="#fff3df">WAIT RG… WHAT?! FACTS</Txt></g></g>);

/* ============================ VOYNICH SCENES ============================ */
const prng = (s: number) => { const x = Math.sin(s * 9301 + 49297) * 233280; return x - Math.floor(x); };
const Scribble: React.FC<{ x: number; y: number; w: number; h: number; rows?: number; seed?: number; c?: string; sw?: number; draw?: number }> = ({ x, y, w, h, rows = 6, seed = 1, c = "#4a3420", sw = 4, draw = 1 }) => {
  let d = ""; let k = seed * 137;
  for (let r = 0; r < rows; r++) {
    const by = y + ((r + 0.5) * h) / rows; let cx = x + 12;
    d += `M ${cx},${by} `;
    while (cx < x + w - 36) {
      const gw = 14 + prng(k++) * 24, gh = 12 + prng(k++) * 20;
      d += `c ${gw * 0.2},${-gh} ${gw * 0.8},${-gh} ${gw},0 `;
      cx += gw;
      if (prng(k++) > 0.78) { cx += 22; d += `M ${cx},${by} `; }
    }
  }
  return <path d={d} fill="none" stroke={c} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${draw} 1.001`} />;
};
const Wash: React.FC<{ x: number; y: number; rx: number; ry: number; c: string; o?: number }> = ({ x, y, rx, ry, c, o = 0.35 }) => <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={c} opacity={o} />;
const Folio: React.FC<{ t: number; f: number; children?: React.ReactNode; rot?: number; y?: number }> = ({ t, f, children, rot = -1, y = 900 }) => (
  <g opacity={fadeIn(t, 0.1, 0.5)}><Paper x={CX} y={y} w={820} h={880} rot={rot} fill="#e8d3a0">{children}</Paper></g>);

const voyPage: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#1a1826" /><Glow x={CX} y={800} r={700} k="Y" o={0.18} />
    <Folio t={t} f={f}>
      <Wash x={-210} y={-200} rx={200} ry={130} c="#7ab08a" o={0.28} /><Wash x={190} y={-40} rx={170} ry={120} c="#d78aa0" o={0.25} /><Wash x={-120} y={260} rx={260} ry={120} c="#6a9ad0" o={0.22} />
      <Scribble x={-340} y={-420} w={680} h={840} rows={16} seed={2} c="#4a3420" sw={5} />
    </Folio>
    <Title t={t} y={430} s={64}>MS 408 · BEINECKE</Title></g>);
const voyCarbon: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#0c1220" /><Glow x={CX} y={900} r={600} k="B" o={0.2} />
    <g transform={`translate(${CX} 760)`}><circle r={300} fill="none" stroke="#3a4a6a" strokeWidth={22} />
      <circle r={300} fill="none" stroke="#ffd23f" strokeWidth={22} strokeDasharray={`${Math.min(1, fadeIn(t, 0.4, 1.2)) * 1400} 2000`} transform="rotate(-90)" />
      <Txt x={0} y={-20} s={58} c="#ffd23f" stroke={0.1}>RADIOCARBON</Txt><Txt x={0} y={50} s={46} c="#fff3df" stroke={0}>CALFSKIN VELLUM</Txt></g>
    <g transform={`translate(${CX} 1190) scale(${pop(t, 0.5, 0.4)})`}><Txt x={0} y={0} s={96} c="#fff3df" stroke={0.1}>1404 – 1438</Txt></g>
    <Title t={t} y={430} c="#ffd23f">RADIOCARBON DATED</Title></g>);
const voyWords: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#171420" />
    <Folio t={t} f={f} rot={1}>
      <Scribble x={-340} y={-420} w={680} h={840} rows={14} seed={5} c="#3a2a1c" sw={5} />
      {[2, 5, 9].map((r, i) => <rect key={i} x={-340} y={-420 + ((r + 0.5) * 840) / 14 - 34} width={680} height={68} fill="none" stroke="#c0392b" strokeWidth={6} strokeDasharray="20 12" opacity={fadeIn(t, 0.8 + i * 0.3)} />)}
    </Folio>
    <Stamp x={CX} y={1200} t={t} at={0.6} c="#ffd23f" s={80} w={960} rot={-2}>~38,000 WORDS</Stamp>
    <Title t={t} y={430} s={72} c="#fff3df">VOYNICHESE</Title></g>);
const voyBotanic: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#0c1a14" /><Glow x={CX} y={800} r={650} k="G" o={0.2} />
    <Folio t={t} f={f}>
      <path d="M 0,360 C 50,120 -70,-40 20,-330" stroke="#4a6a2a" strokeWidth={16} fill="none" strokeLinecap="round" />
      <ellipse cx={-120} cy={120} rx={130} ry={46} transform="rotate(-25 -120 120)" fill="#7aa04a" stroke={INK} strokeWidth={6} />
      <ellipse cx={130} cy={-30} rx={140} ry={44} transform="rotate(20 130 -30)" fill="#8ab05a" stroke={INK} strokeWidth={6} />
      <ellipse cx={-100} cy={-160} rx={110} ry={38} transform="rotate(-40 -100 -160)" fill="#9ab05a" stroke={INK} strokeWidth={6} />
      <g transform="translate(20 -330)">{[0, 1, 2, 3, 4, 5].map((i) => <ellipse key={i} cx={0} cy={-46} rx={30} ry={52} fill="#c77ba0" stroke={INK} strokeWidth={5} transform={`rotate(${i * 60 + f / 2})`} />)}<circle r={26} fill="#e8c060" stroke={INK} strokeWidth={5} /></g>
      <path d="M 0,360 q -50,40 -110,60 M 0,360 q 50,40 90,70" stroke="#6a4a2a" strokeWidth={8} fill="none" />
    </Folio>
    <Title t={t} y={430} s={74}>STRANGE BOTANICALS</Title></g>);
const voyZodiac: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#100c1e" /><Glow x={CX} y={820} r={600} k="Y" o={0.18} />
    <g transform={`translate(${CX} 820)`} opacity={fadeIn(t, 0.1, 0.6)}>
      <circle r={380} fill="none" stroke="#e8c060" strokeWidth={8} /><circle r={300} fill="none" stroke="#e8c060" strokeWidth={5} /><circle r={200} fill="none" stroke="#e8c060" strokeWidth={4} />
      <g transform={`rotate(${f / 3})`}>{Array.from({ length: 24 }).map((_, i) => { const a = (i / 24) * Math.PI * 2; return <g key={i}><line x1={Math.cos(a) * 300} y1={Math.sin(a) * 300} x2={Math.cos(a) * 380} y2={Math.sin(a) * 380} stroke="#e8c060" strokeWidth={4} /><circle cx={Math.cos(a) * 340} cy={Math.sin(a) * 340} r={12} fill="#ffe8a0" /></g>; })}</g>
      <polygon points={Array.from({ length: 6 }).map((_, i) => { const a = (i / 6) * Math.PI * 2 - Math.PI / 2; return `${Math.cos(a) * 200},${Math.sin(a) * 200}`; }).join(" ")} fill="none" stroke="#9ad0ff" strokeWidth={5} />
      <polygon points={Array.from({ length: 6 }).map((_, i) => { const a = (i / 6) * Math.PI * 2 + Math.PI / 6 - Math.PI / 2; return `${Math.cos(a) * 200},${Math.sin(a) * 200}`; }).join(" ")} fill="none" stroke="#9ad0ff" strokeWidth={5} />
    </g>
    <Title t={t} y={430} s={74} c="#ffe8a0">CELESTIAL DIAGRAMS</Title></g>);
const voyPharma: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#101a14" /><Glow x={CX} y={900} r={600} k="G" o={0.15} />
    {[0, 1, 2].map((i) => { const x = 200 + i * 340; return <g key={i} opacity={fadeIn(t, 0.2 + i * 0.2)}>
      <rect x={x - 110} y={960} width={220} height={260} rx={44} fill="#8ab0c8" stroke={INK} strokeWidth={7} opacity={0.9} />
      <rect x={x - 90} y={930} width={180} height={40} fill="#c9a24a" stroke={INK} strokeWidth={6} />
      <path d={`M ${x - 80},1040 Q ${x},1010 ${x + 80},1040`} stroke="#4a8a4a" strokeWidth={8} fill="none" /></g>; })}
    <g transform={`translate(${CX} 720)`} opacity={fadeIn(t, 0.1)}><ellipse cx={-180} cy={-40} rx={130} ry={50} transform="rotate(-30 -180 -40)" fill="#7aa04a" stroke={INK} strokeWidth={6} /><ellipse cx={170} cy={20} rx={120} ry={44} transform="rotate(25 170 20)" fill="#8ab05a" stroke={INK} strokeWidth={6} /><circle cx={0} cy={60} r={50} fill="#c77ba0" stroke={INK} strokeWidth={6} /></g>
    <Title t={t} y={430} s={68} c="#c8f0c0">PHARMACEUTICAL JARS</Title></g>);
const voyWear: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#14100c" />
    <Folio t={t} f={f} rot={-2}>
      <ellipse cx={-390} cy={-430} rx={200} ry={160} fill="#6a4a2a" opacity={0.4} /><ellipse cx={390} cy={430} rx={210} ry={170} fill="#6a4a2a" opacity={0.4} />
      <Scribble x={-340} y={-420} w={680} h={840} rows={12} seed={9} c="#5a3c22" sw={4} />
      {[0, 1, 2].map((i) => <g key={i} opacity={0.4}><circle cx={250 + i * 22} cy={300} r={60 + i * 26} fill="none" stroke="#3a2a18" strokeWidth={4} /></g>)}
    </Folio>
    <Title t={t} y={430} s={74} c="#ffd0a0">HEAVILY THUMBED</Title></g>);
const voyCodebreakers: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#14120e" /><Glow x={CX} y={800} r={700} k="Y" o={0.2} />
    <rect x={-300} y={1080} width={W + 600} height={600} fill="#4a3424" stroke={INK} strokeWidth={6} />
    <g transform={`translate(330 760) rotate(${f / 2})`}><circle r={180} fill="#e8d3a0" stroke={INK} strokeWidth={8} />{Array.from({ length: 26 }).map((_, i) => { const a = (i / 26) * Math.PI * 2; return <line key={i} x1={Math.cos(a) * 150} y1={Math.sin(a) * 150} x2={Math.cos(a) * 180} y2={Math.sin(a) * 180} stroke={INK} strokeWidth={4} />; })}<circle r={110} fill="none" stroke={INK} strokeWidth={6} /></g>
    <Person x={760} y={1120} s={2.2} f={f} shirt="#2a3a4a" pants="#2a2a34" hair="#8a8a92" mood="calm" arms="carry" look={-1} />
    <Title t={t} y={430} c="#ffd23f">THE CODEBREAKERS</Title></g>);
const voyTheories: React.FC<SP> = ({ t, f }) => {
  const cards = ["HIDDEN HERBAL?", "LOST LANGUAGE?", "ALCHEMY CODE?", "PUZZLE?"];
  return <g><Dark c="#12101a" />
    {cards.map((c, i) => <g key={i} transform={`translate(${CX + (i - 1.5) * 40} ${575 + i * 160}) scale(${pop(t, i * 0.25, 0.4)})`}><Paper x={0} y={0} w={780} h={180} rot={(i - 1.5) * 2}><Txt x={0} y={20} s={56} c="#3a2418" stroke={0}>{c}</Txt></Paper></g>)}
    <Stamp x={CX} y={1260} t={t} at={1.0} c="#ff4a4a" s={62} w={900} rot={-3}>NO CONSENSUS</Stamp>
    <Title t={t} y={430} c="#ffd23f">BOLD THEORIES</Title></g>; };
const voyConsensus: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#0c0c14" /><Glow x={CX} y={900} r={700} k="R" o={0.2} />
    {[0, 1, 2].map((i) => <g key={i} transform={`translate(${200 + i * 340} ${880 + Math.sin((f + i * 20) / 14) * 14}) scale(${pop(t, i * 0.25, 0.4)})`}><Txt x={0} y={0} s={240} c="#ff8a6a" stroke={0.1}>?</Txt></g>)}
    <Stamp x={CX} y={1200} t={t} at={0.6} c="#ff4a4a" s={84} w={940} rot={-3}>NOT SETTLED</Stamp>
    <Title t={t} y={430} c="#ff8a6a">NO BROAD AGREEMENT</Title></g>);
const voyScribes: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#14120e" /><Glow x={CX} y={800} r={600} k="Y" o={0.15} />
    <Paper x={CX} y={1080} w={560} h={300} rot={-1} fill="#e8d3a0"><Scribble x={-240} y={-120} w={480} h={240} rows={5} seed={4} c="#4a3420" sw={4} /></Paper>
    <Person x={330} y={1180} s={2.2} f={f} shirt="#6a4a2a" pants="#3a2a1a" hood="#6a4a2a" mood="calm" arms="carry" look={1} />
    <Person x={750} y={1180} s={2.2} f={f + 6} shirt="#4a3a2a" pants="#2a2018" hood="#4a3a2a" mood="smile" arms="carry" look={-1} flip />
    <line x1={380} y1={1040} x2={470} y2={1000} stroke="#c9a24a" strokeWidth={6} strokeLinecap="round" />
    <Title t={t} y={430} c="#ffd23f">MULTIPLE SCRIBES</Title></g>);
const voyTimeline: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#0e1420" /><Glow x={CX} y={900} r={600} k="B" o={0.15} />
    <line x1={150} y1={900} x2={930} y2={900} stroke="#9ad0ff" strokeWidth={10} strokeLinecap="round" opacity={fadeIn(t, 0.2)} />
    {[["BARESCH", "1600s", 200], ["VOYNICH", "1912", 540], ["BEINECKE", "TODAY", 880]].map(([a, b, x], i) => <g key={i} opacity={fadeIn(t, 0.4 + i * 0.35)}>
      <circle cx={x as number} cy={900} r={34} fill="#ffd23f" stroke={INK} strokeWidth={6} />
      <Paper x={x as number} y={1080} w={300} h={220} rot={(i - 1) * 3}><Txt x={0} y={-20} s={40} c="#3a2418" stroke={0}>{a as string}</Txt><Txt x={0} y={50} s={40} c="#8a3a2a" stroke={0}>{b as string}</Txt></Paper></g>)}
    <Title t={t} y={430} s={62} c="#9ad0ff">FROM COLLECTORS TO SCANS</Title></g>);
const voyMeaning: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#14100c" /><Glow x={CX} y={800} r={600} k="Y" o={0.15} />
    <Paper x={CX} y={920} w={800} h={820} rot={-1}>
      <Txt x={0} y={-300} s={60} c="#3a2418" stroke={0}>WHAT IS IT?</Txt>
      {["LOST LANGUAGE", "INTRICATE CIPHER", "MEDICAL OR ALCHEMY GUIDE", "ELABORATE PUZZLE"].map((l, i) => <g key={i} opacity={fadeIn(t, 0.6 + i * 0.3)}><rect x={-320} y={-190 + i * 160} width={44} height={44} fill="none" stroke="#3a2418" strokeWidth={6} /><Txt x={-240} y={-150 + i * 160} s={46} a="start" c="#3a2418" stroke={0}>{l}</Txt></g>)}
    </Paper>
    <Title t={t} y={430} c="#ffe8a0" s={54}>A LOST LANGUAGE OR A CIPHER?</Title></g>);
const voyScan: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#0c1020" /><Glow x={CX} y={820} r={600} k="B" o={0.15} />
    <Folio t={t} f={f} rot={0}><Scribble x={-340} y={-420} w={680} h={840} rows={16} seed={2} c="#4a3420" sw={4} /></Folio>
    <defs><clipPath id="voyLens"><circle cx={0} cy={0} r={190} /></clipPath></defs>
    <g transform={`translate(${CX} 820)`}>
      <g clipPath="url(#voyLens)"><g transform={`translate(${-(CX - 0)}  ${-(820)}) scale(1)`} /></g>
      <g transform={`translate(${Math.sin(f / 40) * 40} ${Math.cos(f / 50) * 30})`}><g clipPath="url(#voyLens)"><g transform="scale(2.4) translate(-120 -120)"><Scribble x={-340} y={-420} w={680} h={840} rows={16} seed={2} c="#4a3420" sw={3} /></g></g>
        <circle r={190} fill="none" stroke="#ffd23f" strokeWidth={16} /><line x1={130} y1={130} x2={260} y2={260} stroke="#ffd23f" strokeWidth={22} strokeLinecap="round" /></g>
    </g>
    <Title t={t} y={430} s={74} c="#9ad0ff">ZOOM IN ONLINE</Title></g>);

/* ============================ MORE ANIMATED SCENES ============================ */
const Motes: React.FC<{ f: number; n?: number; c?: string }> = ({ f, n = 26, c = "#ffe8b0" }) => (
  <g>{Array.from({ length: n }).map((_, i) => { const x = (prng(i * 3 + 1) * 1200 - 60 + Math.sin(f / 40 + i) * 30), y = 1500 - ((f * (0.6 + prng(i + 9)) * 1.4 + prng(i + 5) * 1400) % 1400); return <circle key={i} cx={x} cy={y} r={2 + prng(i + 2) * 3.5} fill={c} opacity={0.15 + prng(i + 7) * 0.35} />; })}</g>);
const Glyph: React.FC<{ x: number; y: number; w: number; h: number; seed: number; c?: string }> = ({ x, y, w, h, seed, c = "#4a3420" }) => <Scribble x={x} y={y} w={w} h={h} rows={2} seed={seed} c={c} sw={4} />;

const voyPage2: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#1a1826" /><Glow x={CX} y={900} r={700} k="Y" o={0.18} /><Motes f={f} />
    <g transform={`translate(0 ${Math.sin(f / 40) * 8}) rotate(${Math.sin(f / 90) * 0.6} ${CX} 900)`}>
      <Folio t={t} f={f}>
        <Wash x={-210} y={-200} rx={200} ry={130} c="#7ab08a" o={0.28} /><Wash x={190} y={-40} rx={170} ry={120} c="#d78aa0" o={0.25} /><Wash x={-120} y={260} rx={260} ry={120} c="#6a9ad0" o={0.22} />
        <Scribble x={-340} y={-420} w={680} h={840} rows={16} seed={2} c="#4a3420" sw={5} draw={fadeIn(t, 0.3, 4)} />
      </Folio></g>
    <Title t={t} y={430} s={64}>MS 408 · BEINECKE</Title></g>);
const voyOpen: React.FC<SP> = ({ t, f }) => {
  const a = ((t * 0.7) % 1) * Math.PI, sx = Math.cos(a);
  return <g><Dark c="#16121c" /><Glow x={CX} y={900} r={750} k="Y" o={0.22} /><Motes f={f} />
    <g transform={`translate(${CX} 900)`}>
      <g transform="rotate(-2)"><rect x={-430} y={-390} width={430} height={780} fill="#e8d3a0" stroke={INK} strokeWidth={7} /><Scribble x={-410} y={-340} w={380} h={680} rows={13} seed={3} sw={4} draw={fadeIn(t, 0.2, 3)} />
        <Wash x={-220} y={-120} rx={120} ry={90} c="#7ab08a" o={0.28} /></g>
      <g transform="rotate(2)"><rect x={0} y={-390} width={430} height={780} fill="#efdcaa" stroke={INK} strokeWidth={7} /><Scribble x={20} y={-340} w={380} h={680} rows={13} seed={4} sw={4} draw={fadeIn(t, 0.5, 3)} /></g>
      <g transform={`scale(${sx} 1)`}><rect x={0} y={-390} width={430} height={780} fill="#f2e2b4" stroke={INK} strokeWidth={7} opacity={0.95} /><Scribble x={20} y={-340} w={380} h={680} rows={10} seed={11} sw={4} /></g>
      <rect x={-8} y={-398} width={16} height={796} fill="#6a3a2a" stroke={INK} strokeWidth={5} /></g>
    <Title t={t} y={430} s={58}>SIX HUNDRED YEARS OLD</Title></g>; };
const voyBook: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#10141e" /><Glow x={CX} y={800} r={800} k="B" o={0.2} />
    {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={110 + i * 190} y={560} width={90} height={520} fill="#3a4258" stroke={INK} strokeWidth={5} />)}
    <polygon points="60,560 540,420 1020,560" fill="#4a546e" stroke={INK} strokeWidth={6} /><rect x={60} y={1080} width={960} height={50} fill="#2a3042" stroke={INK} strokeWidth={5} />
    <g transform={`translate(${CX} ${960 + Math.sin(f / 30) * 10}) scale(${1 + Math.sin(f / 45) * 0.02})`}>
      <rect x={-250} y={-330} width={500} height={660} rx={18} fill="#6a3a2a" stroke={INK} strokeWidth={9} /><rect x={-215} y={-295} width={430} height={590} rx={10} fill="none" stroke="#c9a24a" strokeWidth={6} />
      <Txt x={0} y={-60} s={110} c="#e8c060" stroke={0.1}>MS 408</Txt><Txt x={0} y={60} s={52} c="#c9a24a" stroke={0}>VOYNICH</Txt></g>
    <Title t={t} y={430} s={62} c="#9ad0ff">YALE · BEINECKE LIBRARY</Title></g>);
const voyVellum: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#1a1410" /><Glow x={CX} y={860} r={650} k="O" o={0.2} /><Motes f={f} c="#ffcf90" />
    <g transform={`translate(${CX} 860) scale(${1 + Math.sin(f / 50) * 0.02})`}>
      <path d="M -250,-320 Q -330,-380 -380,-260 Q -330,-120 -400,-20 Q -330,120 -390,260 Q -240,330 -150,360 Q 0,420 150,360 Q 240,330 390,260 Q 330,120 400,-20 Q 330,-120 380,-260 Q 330,-380 250,-320 Q 0,-400 -250,-320 Z" fill="#d8b878" stroke={INK} strokeWidth={9} />
      {[0, 1, 2, 3].map((i) => <circle key={i} cx={-380 + (i % 2) * 760} cy={-250 + Math.floor(i / 2) * 520} r={16} fill="#6a4a2a" />)}
      <Scribble x={-250} y={-180} w={500} h={340} rows={8} seed={6} sw={4} c="#5a3c22" draw={fadeIn(t, 0.4, 2.5)} /></g>
    <Stamp x={CX} y={1250} t={t} at={0.8} c="#ffd23f" s={76} w={900} rot={-2}>CALFSKIN VELLUM</Stamp>
    <Title t={t} y={430} s={78}>A GENUINE MEDIEVAL BOOK</Title></g>);
const voyGlyphs: React.FC<SP> = ({ t, f }) => {
  const seeds = [1, 2, 1, 3, 2, 1, 4, 3, 1, 2, 4, 1, 3, 2, 1, 5, 2, 1, 3, 4];
  return <g><Dark c="#121420" /><Glow x={CX} y={860} r={700} k="B" o={0.15} />
    {seeds.map((sd, i) => { const col = i % 4, row = Math.floor(i / 4), x = 150 + col * 200, y = 560 + row * 150; const hit = sd === 1 && (Math.floor(t * 1.2) % 2 === 0);
      return <g key={i} transform={`translate(${x} ${y}) scale(${pop(t, i * 0.08, 0.35)})`}><rect x={-80} y={-55} width={160} height={110} rx={12} fill="#e8d3a0" stroke={hit ? "#ffd23f" : INK} strokeWidth={hit ? 9 : 5} /><Glyph x={-62} y={-40} w={124} h={80} seed={sd * 7} /></g>; })}
    <Title t={t} y={430} c="#9ad0ff">REPEATED PATTERNS</Title></g>; };
const voyBaths: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#0e1a24" /><Glow x={CX} y={900} r={700} k="C" o={0.2} />
    <path d="M 200,1000 Q 540,860 880,1000" stroke="#4ac0ff" strokeWidth={34} fill="none" /><path d="M 200,1000 Q 540,860 880,1000" stroke="#bfe8ff" strokeWidth={10} fill="none" strokeDasharray="30 26" strokeDashoffset={-f * 3} />
    {[0, 1, 2].map((i) => { const x = 200 + i * 340, y = 1000; return <g key={i}>
      <rect x={x - 130} y={y - 40} width={260} height={210} rx={40} fill="#2a6a9a" stroke={INK} strokeWidth={7} />
      <circle cx={x} cy={y - 70 + Math.sin(f / 18 + i * 2) * 10} r={46} fill="#f2b27a" stroke={INK} strokeWidth={6} /><rect x={x - 38} y={y - 40} width={76} height={50} fill="#e8d3a0" stroke={INK} strokeWidth={5} />
      <circle cx={x + 60} cy={y - 150 - ((f * 1.5 + i * 40) % 80)} r={10} fill="#bfe8ff" opacity={0.7} /></g>; })}
    <Title t={t} y={430} s={72} c="#bfe8ff">BATHS & WATER CHANNELS</Title></g>);
const voyHybrid: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#101a14" /><Glow x={CX} y={860} r={650} k="G" o={0.2} /><Motes f={f} c="#c8f0c0" />
    <g transform={`translate(${CX} 900)`}>
      <path d="M 0,380 C 40,180 -60,-20 0,-300" stroke="#4a6a2a" strokeWidth={16} fill="none" pathLength={1} strokeDasharray={`${fadeIn(t, 0.1, 1.2)} 1.001`} />
      <g transform={`translate(-120 130) scale(${pop(t, 1.0)}) rotate(${Math.sin(f / 20) * 6})`}><ellipse rx={130} ry={46} fill="#7aa04a" stroke={INK} strokeWidth={6} /></g>
      <g transform={`translate(130 0) scale(${pop(t, 1.4)}) rotate(${Math.sin(f / 24) * 6})`}><polygon points="-120,0 -60,-50 0,-20 60,-60 120,0 60,50 0,22 -60,56" fill="#a07ab0" stroke={INK} strokeWidth={6} /></g>
      <g transform={`translate(-100 -150) scale(${pop(t, 1.8)}) rotate(${Math.sin(f / 22) * 6})`}><circle r={70} fill="#e0a050" stroke={INK} strokeWidth={6} /><circle r={30} fill="#7a4a20" /></g>
      <g transform={`translate(0 -310) scale(${pop(t, 2.2)}) rotate(${f})`}>{[0, 1, 2, 3].map((i) => <rect key={i} x={-26} y={-80} width={52} height={80} fill="#c77ba0" stroke={INK} strokeWidth={5} transform={`rotate(${i * 90})`} />)}</g></g>
    <g transform={`translate(${CX} 420) scale(${pop(t, 2.6)})`}><Txt x={0} y={0} s={120} c="#ffd23f" stroke={0.1}>?</Txt></g>
    <Txt x={CX} y={1250} s={50} c="#c8f0c0" stroke={0.05}>NO CLEAN MATCH</Txt></g>);
const voyFinger: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#14100c" />
    <Folio t={t} f={f} rot={2}>
      <Scribble x={-340} y={-420} w={680} h={840} rows={12} seed={9} c="#5a3c22" sw={4} />
      <ellipse cx={340} cy={420} rx={260} ry={200} fill="#6a4a2a" opacity={0.35 * fadeIn(t, 0.3, 1.5)} />
      {[0, 1, 2].map((i) => <g key={i} opacity={fadeIn(t, 0.5 + i * 0.5, 0.5)} transform={`translate(${220 + i * 90} ${260 + i * 70}) rotate(${-20 + i * 14})`}>{[0, 1, 2, 3, 4].map((k) => <ellipse key={k} rx={20 + k * 14} ry={30 + k * 18} fill="none" stroke="#3a2a18" strokeWidth={4} opacity={0.5} />)}</g>)}
    </Folio>
    <Title t={t} y={430} s={74} c="#ffd0a0">A WORKING REFERENCE</Title></g>);
const voyCount: React.FC<SP> = ({ t, f }) => {
  const a = Math.round(38000 * ease(fadeIn(t, 0.2, 2.8))), b = Math.round(9000 * ease(fadeIn(t, 1.0, 2.8)));
  return <g><Dark c="#10121c" /><Glow x={CX} y={860} r={700} k="B" o={0.18} />
    <Txt x={CX} y={760} s={170} c="#ffd23f" stroke={0.12}>{a.toLocaleString("en-US")}</Txt><Txt x={CX} y={850} s={52} c="#fff3df" stroke={0}>WORDS</Txt>
    <Txt x={CX} y={1050} s={130} c="#9ad0ff" stroke={0.12}>{b.toLocaleString("en-US")}</Txt><Txt x={CX} y={1130} s={52} c="#fff3df" stroke={0}>UNIQUE WORD FORMS</Txt>
    <rect x={140} y={1190} width={800} height={24} rx={12} fill="#2a3048" /><rect x={140} y={1190} width={800 * ease(fadeIn(t, 1.0, 2.8)) * 0.24} height={24} rx={12} fill="#9ad0ff" />
    <Title t={t} y={430}>THE TEXT BY NUMBERS</Title></g>; };
const voyBoard: React.FC<SP> = ({ t, f }) => {
  const pins: [number, number][] = [[240, 640], [800, 600], [520, 900], [260, 1100], [820, 1080]];
  const links: [number, number][] = [[0, 1], [1, 2], [2, 3], [0, 2], [2, 4], [3, 4]];
  return <g><Dark c="#2a1f16" /><rect x={90} y={520} width={900} height={720} fill="#7a5a3a" stroke={INK} strokeWidth={8} />
    {links.map(([a, b], i) => <line key={i} x1={pins[a][0]} y1={pins[a][1]} x2={pins[a][0] + (pins[b][0] - pins[a][0]) * fadeIn(t, 0.4 + i * 0.35, 0.5)} y2={pins[a][1] + (pins[b][1] - pins[a][1]) * fadeIn(t, 0.4 + i * 0.35, 0.5)} stroke="#e0402a" strokeWidth={6} />)}
    {pins.map(([x, y], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${(i - 2) * 4}) scale(${pop(t, i * 0.2, 0.4)})`}><rect x={-80} y={-60} width={160} height={120} fill="#e8d3a0" stroke={INK} strokeWidth={5} /><Glyph x={-62} y={-40} w={124} h={80} seed={i * 5 + 2} /><circle cx={0} cy={-60} r={11} fill="#e0402a" stroke={INK} strokeWidth={3} /></g>)}
    <Title t={t} y={430} c="#ffd23f">SOLUTIONS EVERYWHERE</Title></g>; };
const voyHands: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#14120e" /><Glow x={CX} y={860} r={650} k="Y" o={0.15} />
    <Paper x={CX} y={760} w={800} h={300} rot={-1} fill="#e8d3a0"><Scribble x={-360} y={-110} w={720} h={220} rows={4} seed={4} c="#4a3420" sw={5} draw={fadeIn(t, 0.2, 3)} /><Txt x={-320} y={-130} s={34} a="start" c="#8a3a2a" stroke={0}>HAND A</Txt></Paper>
    <Paper x={CX} y={1100} w={800} h={300} rot={1} fill="#e2cd98"><Scribble x={-360} y={-110} w={720} h={220} rows={4} seed={17} c="#1a2a4a" sw={5} draw={fadeIn(t, 1.2, 3)} /><Txt x={-320} y={-130} s={34} a="start" c="#2a4a8a" stroke={0}>HAND B</Txt></Paper>
    <Title t={t} y={430} c="#ffd23f">MORE THAN ONE HAND</Title></g>);
const voyMystery: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#0c0c18" /><Glow x={CX} y={860} r={750} k="Y" o={0.3} /><Burst f={f} cy={860} c="#ffd27a" n={16} />
    {Array.from({ length: 12 }).map((_, i) => { const a = (i / 12) * Math.PI * 2 + f / 90, r = 330 + Math.sin(f / 30 + i) * 22; return <g key={i} transform={`translate(${CX + Math.cos(a) * r} ${860 + Math.sin(a) * r}) rotate(${a * 57})`}><rect x={-60} y={-40} width={120} height={80} rx={10} fill="#e8d3a0" stroke={INK} strokeWidth={5} /><Glyph x={-46} y={-28} w={92} h={56} seed={i + 3} /></g>; })}
    <g transform={`translate(${CX} 860) scale(${pop(t, 0.2, 0.5) * (1 + Math.sin(f / 20) * 0.05)})`}><Txt x={0} y={90} s={320} c="#ffd23f" stroke={0.1}>?</Txt></g>
    <Title t={t} y={430} c="#fff3df">STILL UNSOLVED</Title></g>);

const voyThumb: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#14120e" /><Glow x={700} y={900} r={800} k="Y" o={0.25} />
    <g transform="rotate(6 760 1050)"><Paper x={760} y={1050} w={560} h={820} rot={0} fill="#e8d3a0"><Scribble x={-240} y={-340} w={480} h={680} rows={12} seed={2} c="#4a3420" sw={5} /></Paper></g>
    <g transform="translate(70 380)"><Txt x={0} y={0} s={120} a="start" c="#fff3df" stroke={0.2}>THE BOOK</Txt><Txt x={0} y={150} s={150} a="start" c="#ffd23f" stroke={0.2}>NOBODY</Txt><Txt x={0} y={320} s={150} a="start" c="#ff6a5a" stroke={0.2}>CAN READ</Txt></g>
    <g transform="translate(70 900)"><rect x={0} y={-70} width={560} height={100} fill="#ffd23f" stroke={INK} strokeWidth={8} /><Txt x={280} y={0} s={60} c="#10131f" stroke={0}>VOYNICH · MS 408</Txt></g>
    <g transform="translate(70 170)"><Txt x={0} y={0} s={52} a="start" c="#fff3df">WAIT RG… WHAT?! FACTS</Txt></g></g>);

/* ============================ WOW! SIGNAL SCENES ============================ */
const Twinkle: React.FC<{ f: number; n?: number; seed?: number; h?: number; drift?: number }> = ({ f, n = 100, seed = 1, h = 1500, drift = 0 }) => (
  <g>{Array.from({ length: n }).map((_, i) => { const x = prng(seed * 50 + i) * 1200 - 60, y = prng(seed * 70 + i + 3) * h; return <circle key={i} cx={((x + f * drift) % 1200 + 1200) % 1200 - 60} cy={y} r={1 + prng(i + 9) * 2.6} fill="#fff" opacity={0.25 + 0.65 * Math.abs(Math.sin(f / 22 + i))} />; })}</g>);
const BigEar: React.FC<{ x: number; y: number; s?: number; f: number }> = ({ x, y, s = 1, f }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -330,0 L -150,-330 L 150,-330 L 330,0 Z" fill="#8a8e9c" stroke={INK} strokeWidth={9} />
    {[-2, -1, 0, 1, 2].map((i) => <line key={i} x1={i * 80 - 40} y1={-330} x2={i * 110} y2={0} stroke="#5a5e6c" strokeWidth={4} />)}
    {[-1, 0, 1].map((i) => <line key={i} x1={-300 + 60 * Math.abs(i)} y1={-110 - i * 90 - 90} x2={300 - 60 * Math.abs(i)} y2={-110 - i * 90 - 90} stroke="#5a5e6c" strokeWidth={4} />)}
    <rect x={-60} y={0} width={120} height={160} fill="#3a3e4c" stroke={INK} strokeWidth={7} />
    <g transform={`translate(0 ${-350 - 60 + Math.sin(f / 30) * 4})`}><rect x={-45} y={-30} width={90} height={60} fill="#c9a24a" stroke={INK} strokeWidth={6} /><circle cx={0} cy={-40} r={7} fill="#ff6a5a" opacity={0.5 + 0.5 * Math.sin(f / 6)} /></g></g>);

const wowSky: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#050816" /><Twinkle f={f} drift={0.2} seed={2} /><Glow x={CX} y={1100} r={700} k="B" o={0.25} />
    <path d={`M ${CX},1250 L ${CX + Math.sin(f / 35) * 520 - 130},560 L ${CX + Math.sin(f / 35) * 520 + 130},560 Z`} fill="#9ad0ff" opacity={0.18} />
    <BigEar x={CX} y={1330} s={0.8} f={f} />
    <g transform={`translate(${CX} 760) scale(${pop(t, 0.2, 0.5)})`}><Txt x={0} y={0} s={190} c="#ffd23f" stroke={0.12}>1977</Txt></g>
    <Title t={t} y={430} c="#9ad0ff" s={62}>A RADIO TELESCOPE LISTENS</Title></g>);
const wowCircle: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#12100c" /><Glow x={CX} y={860} r={700} k="Y" o={0.18} />
    <Paper x={CX} y={880} w={820} h={760} rot={-1.5} fill="#efe6d0">
      {Array.from({ length: 11 }).map((_, r) => <Txt key={r} x={-340} y={-300 + r * 60} s={34} a="start" c="#4a4a4a" stroke={0}>{Array.from({ length: 14 }).map((__, c) => (prng(r * 20 + c) > 0.6 ? Math.floor(prng(r + c * 3) * 4) + 1 : " ")).join("  ")}</Txt>)}
      <ellipse cx={20} cy={60} rx={190} ry={44} fill="none" stroke="#e0402a" strokeWidth={9} pathLength={1} strokeDasharray={`${fadeIn(t, 1.0, 1.0)} 1.001`} transform="rotate(-4 20 60)" />
      <g opacity={fadeIn(t, 2.2, 0.3)} transform="translate(250 -40) rotate(-10)"><Txt x={0} y={0} s={90} c="#e0402a" stroke={0}>Wow!</Txt></g></Paper>
    <Title t={t} y={430} c="#ffd0a0" s={68}>A RESEARCHER CIRCLES IT</Title></g>);
const wowWow: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#0c0a14" /><Burst f={f} c="#ffd27a" n={22} cy={860} /><Glow x={CX} y={860} r={700} k="Y" o={0.35} />
    <g transform={`translate(${CX} 900) rotate(-8) scale(${pop(t, 0.05, 0.4) * (1 + Math.sin(f / 4) * 0.02)})`}><Txt x={0} y={0} s={330} c="#e0402a" stroke={0.12}>Wow!</Txt>
      <path d="M -330,90 Q 0,150 330,70" fill="none" stroke="#e0402a" strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray={`${fadeIn(t, 0.3, 0.4)} 1.001`} /></g></g>);
const wowTimer: React.FC<SP> = ({ t, f }) => {
  const s = Math.round(72 * ease(fadeIn(t, 0.2, 5)));
  return <g><Dark c="#0a0e1c" /><Glow x={CX} y={820} r={650} k="B" o={0.25} />
    <g transform={`translate(${CX} 800)`}><circle r={290} fill="none" stroke="#2a3a5a" strokeWidth={24} /><circle r={290} fill="none" stroke="#9ad0ff" strokeWidth={24} strokeLinecap="round" pathLength={1} strokeDasharray={`${ease(fadeIn(t, 0.2, 5))} 1.001`} transform="rotate(-90)" />
      <Txt x={0} y={50} s={230} c="#fff3df" stroke={0.1}>{s}</Txt><Txt x={0} y={150} s={52} c="#9ad0ff" stroke={0}>SECONDS</Txt></g>
    <path d={`M 100,1220 ${Array.from({ length: 40 }).map((_, i) => { const x = 100 + i * 22, a = Math.exp(-(((i - 20 - (f / 3) % 40 + 40) % 40 - 20) ** 2) / 20); return `L ${x},${1220 - a * 140 * Math.sin(i * 1.3)}`; }).join(" ")}`} stroke="#ffd23f" strokeWidth={6} fill="none" />
    <Title t={t} y={430} s={84}>ROUGHLY 72 SECONDS</Title></g>; };
const wowSearch: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#080c1c" /><Twinkle f={f} seed={4} drift={0.1} />
    {[0, 1, 2].map((i) => { const x = 220 + i * 320; return <g key={i}><path d={`M ${x},1180 L ${x + Math.sin(f / 30 + i * 2) * 260 - 70},640 L ${x + Math.sin(f / 30 + i * 2) * 260 + 70},640 Z`} fill="#9ad0ff" opacity={0.15} /><BigEar x={x} y={1200} s={0.28} f={f + i * 7} /></g>; })}
    <Stamp x={CX} y={1010} t={t} at={2.6} c="#ff4a4a" s={78} w={940} rot={-4}>NEVER CONFIRMED</Stamp>
    <Title t={t} y={430} c="#9ad0ff">SEARCHING AGAIN</Title></g>);
const wowObs: React.FC<SP> = ({ t, f }) => (
  <g><Sky top="#1a1f4a" bot="#f09060" id="gObs" /><Twinkle f={f} n={50} seed={6} h={800} />
    <rect x={-300} y={1180} width={W + 600} height={500} fill="#2a3a2a" stroke={INK} strokeWidth={6} />
    <BigEar x={CX} y={1250} s={1.15} f={f} />
    <Stamp x={CX} y={560} t={t} at={0.3} c="#ffd23f" s={64} w={900} rot={-2}>AUG 15 · OHIO STATE</Stamp>
    <Title t={t} y={430} c="#fff3df" s={68}>THE BIG EAR OBSERVATORY</Title></g>);
const wowScan: React.FC<SP> = ({ t, f }) => {
  const x = 100 + 880 * ((t * 0.25) % 1), hit = Math.abs(x - 700) < 90;
  return <g><Dark c="#060a1a" /><Twinkle f={f} seed={7} h={1250} /><Glow x={x} y={850} r={260} k="B" o={0.4} />
    <rect x={x - 6} y={520} width={12} height={650} fill="#9ad0ff" opacity={0.6} />
    <g opacity={fadeIn(t, 2.8, 0.2)}><circle cx={700} cy={860} r={30 + Math.abs(Math.sin(f / 4)) * 40} fill="none" stroke="#ffd23f" strokeWidth={9} /><circle cx={700} cy={860} r={14} fill="#fff3a0" /></g>
    <path d={`M 100,1230 ${Array.from({ length: 45 }).map((_, i) => { const px = 100 + i * 20; return `L ${px},${1230 - (hit || px < x ? Math.exp(-((px - 700) ** 2) / 4000) * 160 * (px < x ? 1 : 0) : 0) - prng(i + Math.floor(f / 3)) * 10}`; }).join(" ")}`} stroke="#ffd23f" strokeWidth={5} fill="none" />
    <Title t={t} y={430} c="#9ad0ff">SCANNING THE SKY</Title></g>; };
const wowPrintout: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#10100c" /><Glow x={CX} y={860} r={700} k="Y" o={0.15} />
    <defs><clipPath id="wpClip"><rect x={0} y={480} width={1080} height={860} /></clipPath></defs><g clipPath="url(#wpClip)"><g transform={`translate(0 ${-(f * 2) % 70})`}><Paper x={CX} y={880} w={780} h={1400} rot={0} fill="#eae4cc">
      {Array.from({ length: 20 }).map((_, r) => <Txt key={r} x={-320} y={-640 + r * 70} s={34} a="start" c="#5a5a5a" stroke={0}>{Array.from({ length: 12 }).map((__, c) => (prng(r * 17 + c) > 0.55 ? Math.floor(prng(r + c * 5) * 3) + 1 : " ")).join("  ")}</Txt>)}</Paper></g></g>
    <g opacity={fadeIn(t, 1.4, 0.4)} transform={`translate(${CX} 900) scale(${pop(t, 1.4, 0.4)})`}><rect x={-300} y={-70} width={600} height={140} fill="#e0402a" opacity={0.2} stroke="#e0402a" strokeWidth={10} /><Txt x={0} y={30} s={110} c="#e0402a" stroke={0}>6EQUJ5</Txt></g>
    <Title t={t} y={430}>THE PRINTOUT</Title></g>);
const wowChars: React.FC<SP> = ({ t, f }) => {
  const ch = ["6", "E", "Q", "U", "J", "5"], hh = [0.25, 0.45, 0.72, 1, 0.62, 0.3];
  return <g><Dark c="#0e1020" /><Glow x={CX} y={860} r={700} k="Y" o={0.2} />
    {ch.map((c, i) => { const x = 130 + i * 164; return <g key={i} transform={`translate(${x} 1150)`}>
      <rect x={-52} y={-420 * hh[i] * ease(fadeIn(t, 0.6 + i * 0.25, 0.6))} width={104} height={420 * hh[i] * ease(fadeIn(t, 0.6 + i * 0.25, 0.6))} fill={i === 3 ? "#ffd23f" : "#4a8ad0"} stroke={INK} strokeWidth={5} />
      <g transform={`translate(0 120) scale(${pop(t, i * 0.2, 0.4)})`}><rect x={-60} y={-70} width={120} height={140} rx={14} fill="#efe6d0" stroke={INK} strokeWidth={6} /><Txt x={0} y={36} s={100} c="#10131f" stroke={0}>{c}</Txt></g></g>; })}
    <Title t={t} y={430} c="#ffd23f" s={65}>SIX CHARACTERS STOOD OUT</Title></g>; };
const wowNotCode: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#0e0a14" /><Glow x={CX} y={860} r={650} k="R" o={0.2} />
    <g transform={`translate(${CX + Math.sin(f / 2) * (t < 1.4 ? 5 : 0)} 780)`}><Txt x={0} y={0} s={190} c="#fff3df" stroke={0.12}>6EQUJ5</Txt></g>
    <g transform={`translate(${CX} 980) scale(${pop(t, 1.4, 0.4)})`}><rect x={-60} y={-60} width={120} height={100} rx={14} fill="#c9a24a" stroke={INK} strokeWidth={7} /><path d="M -34,-60 V -100 Q 0,-150 34,-100 V -60" fill="none" stroke={INK} strokeWidth={12} /></g>
    <Stamp x={CX} y={1200} t={t} at={2.0} c="#ff4a4a" s={80} w={940} rot={-3}>NOT A MESSAGE</Stamp>
    <Title t={t} y={430} c="#ff8a6a" s={65}>LOOKS LIKE A SECRET CODE</Title></g>);
const wowCurve: React.FC<SP> = ({ t, f }) => {
  const pts = Array.from({ length: 41 }).map((_, i) => ({ x: 120 + i * 21, y: 1180 - Math.exp(-(((i - 20) / 6) ** 2)) * 420 })), k = ease(fadeIn(t, 0.4, 4)), n = Math.floor(k * 40), p = pts[n];
  return <g><Dark c="#0a0e1e" /><Glow x={CX} y={900} r={650} k="B" o={0.2} />
    <line x1={100} y1={1180} x2={980} y2={1180} stroke="#4a5a7a" strokeWidth={5} />
    <path d={"M " + pts.slice(0, n + 1).map((q) => `${q.x},${q.y}`).join(" L ")} stroke="#ffd23f" strokeWidth={10} fill="none" strokeLinecap="round" />
    <circle cx={p.x} cy={p.y} r={20} fill="#fff3a0" stroke={INK} strokeWidth={5} />
    {[["RISE", 260], ["PEAK", 540], ["FADE", 820]].map(([l, x], i) => <g key={i} opacity={fadeIn(t, 0.8 + i * 1.3, 0.4)}><Txt x={x as number} y={1260} s={52} c="#9ad0ff" stroke={0}>{l as string}</Txt></g>)}
    <Title t={t} y={430}>RISE, PEAK, FADE</Title></g>; };
const wowSweep: React.FC<SP> = ({ t, f }) => {
  const sx = 80 + 920 * ease(fadeIn(t, 0.2, 5.5)), inb = Math.exp(-(((sx - CX) / 160) ** 2));
  return <g><Dark c="#060a1a" /><Twinkle f={f} seed={9} h={1250} />
    <path d={`M ${CX},1200 L ${CX - 200},520 L ${CX + 200},520 Z`} fill="#9ad0ff" opacity={0.12 + inb * 0.3} />
    <circle cx={sx} cy={820} r={20 + inb * 20} fill="#fff3a0" /><Glow x={sx} y={820} r={150} k="Y" o={0.3 + inb * 0.5} />
    <rect x={140} y={1230} width={800} height={26} rx={13} fill="#1a2a4a" /><rect x={140} y={1230} width={800 * inb} height={26} rx={13} fill="#ffd23f" />
    <BigEar x={CX} y={1330} s={0.4} f={f} />
    <Title t={t} y={430} c="#9ad0ff" s={68}>A SOURCE PASSES THROUGH</Title></g>; };
const wowSpectrum: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#0a0c1c" /><Glow x={CX} y={860} r={650} k="B" o={0.2} />
    <line x1={90} y1={900} x2={990} y2={900} stroke="#9ad0ff" strokeWidth={6} />
    {Array.from({ length: 19 }).map((_, i) => <line key={i} x1={90 + i * 50} y1={880} x2={90 + i * 50} y2={920 + (i % 5 === 0 ? 18 : 0)} stroke="#9ad0ff" strokeWidth={4} />)}
    <g transform={`translate(640 ${900})`} opacity={fadeIn(t, 0.6, 0.4)}><line x1={0} y1={0} x2={0} y2={-260 * ease(fadeIn(t, 0.6, 0.8))} stroke="#ffd23f" strokeWidth={12} /><circle cx={0} cy={-260 * ease(fadeIn(t, 0.6, 0.8))} r={20 + Math.sin(f / 5) * 5} fill="#ffd23f" /></g>
    <Txt x={CX} y={1100} s={64} c="#ffd23f" stroke={0.08}>HYDROGEN REGION · ~1420 MHz</Txt>
    <Title t={t} y={430} s={84}>THE RADIO SPECTRUM</Title></g>);
const wowHydrogen: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#0a0a1c" /><Glow x={CX} y={860} r={700} k="B" o={0.3} />
    {[0, 1, 2].map((i) => <circle key={i} cx={CX} cy={860} r={((f * 3 + i * 120) % 360) + 40} fill="none" stroke="#9ad0ff" strokeWidth={4} opacity={0.6 - ((f * 3 + i * 120) % 360) / 700} />)}
    <circle cx={CX} cy={860} r={210} fill="none" stroke="#ffd23f" strokeWidth={5} strokeDasharray="14 12" />
    <circle cx={CX} cy={860} r={46} fill="#ff6a5a" stroke={INK} strokeWidth={7} /><Txt x={CX} y={885} s={60} c="#fff3df" stroke={0}>+</Txt>
    <circle cx={CX + Math.cos(f / 14) * 210} cy={860 + Math.sin(f / 14) * 210} r={20} fill="#4ac0ff" stroke={INK} strokeWidth={5} />
    <Title t={t} y={430} c="#9ad0ff">HYDROGEN</Title></g>);
const wowUniverse: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#060814" /><Twinkle f={f} n={60} seed={11} drift={0.3} />
    {Array.from({ length: 14 }).map((_, i) => <g key={i} transform={`translate(${prng(i * 3 + 1) * 900 + 90} ${560 + prng(i * 5 + 2) * 680 + Math.sin(f / 30 + i) * 14}) scale(${pop(t, i * 0.15, 0.4)})`}><circle r={30} fill="#4a8ad0" stroke={INK} strokeWidth={5} /><Txt x={0} y={14} s={40} c="#fff" stroke={0}>H</Txt></g>)}
    <Title t={t} y={430} c="#9ad0ff" s={54}>FOUND THROUGHOUT THE UNIVERSE</Title></g>);
const wowWho: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#0c0a18" /><Burst f={f} cy={860} c="#9ad0ff" n={16} /><Glow x={CX} y={860} r={700} k="Y" o={0.25} />
    <g transform={`translate(${CX} 940) scale(${pop(t, 0.1, 0.5) * (1 + Math.sin(f / 18) * 0.04)})`}><Txt x={0} y={0} s={420} c="#ffd23f" stroke={0.1}>?</Txt></g>
    <Title t={t} y={430} c="#fff3df">WHO OR WHAT?</Title></g>);
const wowBeams: React.FC<SP> = ({ t, f }) => {
  const pulse = fadeIn(t, 1.6, 0.3) * (0.6 + 0.4 * Math.abs(Math.sin(f / 5)));
  return <g><Dark c="#070b1c" /><Twinkle f={f} n={60} seed={13} h={900} />
    <path d={`M ${CX - 40},1180 L 160,560 L 480,560 Z`} fill="#ffd23f" opacity={0.15 + pulse * 0.5} /><path d={`M ${CX + 40},1180 L 600,560 L 920,560 Z`} fill="#9ad0ff" opacity={0.12} />
    <BigEar x={CX} y={1330} s={0.6} f={f} />
    <Txt x={320} y={620} s={50} c="#ffd23f" stroke={0}>BEAM 1</Txt><Txt x={760} y={620} s={50} c="#9ad0ff" stroke={0}>BEAM 2</Txt>
    <g opacity={fadeIn(t, 1.6, 0.3)} transform="translate(320 820)"><circle r={26 + Math.abs(Math.sin(f / 4)) * 16} fill="#fff3a0" /></g>
    <g opacity={fadeIn(t, 2.4, 0.3)}><Txt x={760} y={830} s={70} c="#ff6a5a" stroke={0}>—</Txt></g>
    <Title t={t} y={430} s={74}>TWO BEAMS, ONE SIGNAL</Title></g>; };
const wowQuestions: React.FC<SP> = ({ t, f }) => {
  const q = ["HUMAN INTERFERENCE?", "A RARE NATURAL EVENT?", "SOMETHING ELSE?"];
  return <g><Dark c="#120e1c" />{q.map((c, i) => <g key={i} transform={`translate(${CX + (i - 1) * 30} ${620 + i * 260}) rotate(${(i - 1) * 3 + Math.sin(f / 25 + i) * 1.2}) scale(${pop(t, 0.2 + i * 0.9, 0.4)})`}><Paper x={0} y={0} w={800} h={200}><Txt x={0} y={22} s={56} c="#3a2418" stroke={0}>{c}</Txt></Paper></g>)}
    <Title t={t} y={430} c="#ffd23f">WHAT COULD IT BE?</Title></g>; };
const wowUnknown: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#0a0a16" /><Glow x={CX} y={860} r={700} k="R" o={0.2} />
    {Array.from({ length: 8 }).map((_, i) => { const a = (i / 8) * 6.28 + f / 70; return <g key={i} transform={`translate(${CX + Math.cos(a) * 300} ${860 + Math.sin(a) * 300})`}><Txt x={0} y={30} s={110} c="#ff8a6a" stroke={0.1} o={0.6}>?</Txt></g>; })}
    <Stamp x={CX} y={860} t={t} at={0.4} c="#ffd23f" s={86} w={900} rot={-3}>SOURCE UNKNOWN</Stamp>
    <Title t={t} y={430} c="#fff3df">STILL A MYSTERY</Title></g>);
const wowVerdict: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#080c1c" /><Twinkle f={f} seed={15} h={1200} />
    <UFO x={CX} y={860} s={1.3} f={f} />
    <g opacity={fadeIn(t, 1.2, 0.3)}><line x1={240} y1={640} x2={840} y2={1080} stroke="#ff4a4a" strokeWidth={22} strokeLinecap="round" /><line x1={840} y1={640} x2={240} y2={1080} stroke="#ff4a4a" strokeWidth={22} strokeLinecap="round" /></g>
    <Stamp x={CX} y={1230} t={t} at={1.6} c="#ff4a4a" s={64} w={960} rot={-2}>NO CONFIRMED EVIDENCE</Stamp>
    <Title t={t} y={430} c="#9ad0ff">ALIEN THEORIES?</Title></g>);
const wowRecap: React.FC<SP> = ({ t, f }) => {
  const c = ["ONE UNUSUAL OBSERVATION", "SIX CHARACTERS ON A PRINTOUT", "ONE HANDWRITTEN WORD"];
  return <g><Dark c="#0e0e18" /><Glow x={CX} y={860} r={700} k="Y" o={0.18} />
    {c.map((l, i) => <g key={i} transform={`translate(${CX} ${640 + i * 250}) rotate(${(i - 1) * 2}) scale(${pop(t, 0.4 + i * 2.2, 0.4)})`}><Paper x={0} y={0} w={840} h={200}><Txt x={0} y={20} s={50} c="#3a2418" stroke={0}>{l}</Txt></Paper></g>)}
    <Title t={t} y={430} c="#ffd23f">WHAT WE HAVE</Title></g>; };
const wowThumb: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#070b1c" /><Twinkle f={f} seed={21} h={1500} /><Glow x={760} y={1100} r={800} k="Y" o={0.3} /><BigEar x={760} y={1420} s={1.1} f={f} />
    <g transform="translate(70 360)"><Txt x={0} y={0} s={150} a="start" c="#fff3df" stroke={0.2}>THE 72-SEC</Txt><Txt x={0} y={170} s={190} a="start" c="#ffd23f" stroke={0.2}>SIGNAL</Txt><Txt x={0} y={340} s={110} a="start" c="#ff6a5a" stroke={0.2}>NOBODY EXPLAINED</Txt></g>
    <g transform="translate(70 900) rotate(-6)"><rect x={0} y={-70} width={400} height={110} fill="#e0402a" stroke={INK} strokeWidth={8} /><Txt x={200} y={10} s={90} c="#fff3df" stroke={0}>Wow!</Txt></g>
    <g transform="translate(70 170)"><Txt x={0} y={0} s={52} a="start" c="#fff3df">WAIT RG… WHAT?! FACTS</Txt></g></g>);

/* ============================ CARRINGTON SCENES ============================ */
const TT: React.FC<{ t: number; c?: string; children: string }> = ({ t, c = "#fff3df", children }) => <Title t={t} y={430} c={c} s={Math.min(84, Math.floor(880 / (children.length * 0.56)))}>{children}</Title>;
const Sparks2: React.FC<{ x: number; y: number; f: number; n?: number; r?: number }> = ({ x, y, f, n = 14, r = 190 }) => (
  <g>{Array.from({ length: n }).map((_, i) => { const k = Math.floor(f / 3), a = prng(i * 7 + k) * 6.28, l = r * (0.35 + prng(i + k * 3) * 0.65), mx = x + Math.cos(a) * l * 0.55 + (prng(i + k) - 0.5) * 60, my = y + Math.sin(a) * l * 0.55; return <polyline key={i} points={`${x},${y} ${mx},${my} ${x + Math.cos(a) * l},${y + Math.sin(a) * l}`} fill="none" stroke={i % 3 ? "#ffe27a" : "#9fd4ff"} strokeWidth={4 + prng(i + k) * 4} opacity={prng(i * 5 + k) > 0.35 ? 0.95 : 0.15} />; })}</g>);
const SunBall: React.FC<{ x: number; y: number; r: number; f: number; spots?: boolean }> = ({ x, y, r, f, spots = true }) => (
  <g transform={`translate(${x} ${y})`}><Glow x={0} y={0} r={r * 2} k="O" o={0.55} />
    {Array.from({ length: 28 }).map((_, i) => { const a = (i / 28) * 6.28 + f / 260, l = r * (1.12 + 0.16 * Math.abs(Math.sin(f / 14 + i * 2))); return <line key={i} x1={Math.cos(a) * r * 0.96} y1={Math.sin(a) * r * 0.96} x2={Math.cos(a) * l} y2={Math.sin(a) * l} stroke="#ffb040" strokeWidth={r * 0.05} strokeLinecap="round" opacity={0.8} />; })}
    <circle r={r} fill="#ff9a20" stroke="#c84a10" strokeWidth={8} /><circle r={r * 0.82} fill="#ffb63a" /><circle cx={-r * 0.2} cy={-r * 0.22} r={r * 0.45} fill="#ffd060" opacity={0.7} />
    {Array.from({ length: 16 }).map((_, i) => <circle key={i} cx={(prng(i + 2) - 0.5) * r * 1.5 + Math.sin(f / 30 + i) * 6} cy={(prng(i + 40) - 0.5) * r * 1.3} r={r * 0.04} fill="#ffdf80" opacity={0.6} />)}
    {spots && <g fill="#7a2a08">{[[-0.25, 0.05, 0.11], [-0.08, 0.1, 0.06], [0.22, -0.12, 0.09], [0.3, -0.04, 0.045]].map(([a, b, c], i) => <circle key={i} cx={a * r} cy={b * r} r={c * r} />)}</g>}</g>);
const Earth: React.FC<{ x: number; y: number; r: number; f: number }> = ({ x, y, r, f }) => (
  <g transform={`translate(${x} ${y})`}><Glow x={0} y={0} r={r * 1.8} k="B" o={0.5} /><circle r={r} fill="#2a6ac0" stroke={INK} strokeWidth={7} />
    <g transform={`rotate(${f / 6})`} fill="#4a9a5a"><path d={`M ${-r * .6},${-r * .3} q ${r * .3},${-r * .4} ${r * .6},${-r * .1} q ${-r * .1},${r * .4} ${-r * .35},${r * .35} z`} /><path d={`M ${r * .1},${r * .1} q ${r * .5},${-r * .1} ${r * .5},${r * .3} q ${-r * .2},${r * .4} ${-r * .45},${r * .2} z`} /><circle cx={-r * .45} cy={r * .45} r={r * .16} /></g></g>);
const Telegraph: React.FC<{ x: number; y: number; s?: number; f: number; tap?: boolean }> = ({ x, y, s = 1, f, tap = false }) => { const dn = tap && Math.floor(f / 4) % 3 !== 0 ? 1 : 0; return (
  <g transform={`translate(${x} ${y}) scale(${s})`}><rect x={-300} y={0} width={600} height={90} rx={14} fill="#6a3a1e" stroke={INK} strokeWidth={8} />
    <rect x={-230} y={-90} width={80} height={90} fill="#a03a20" stroke={INK} strokeWidth={6} /><rect x={-130} y={-90} width={80} height={90} fill="#a03a20" stroke={INK} strokeWidth={6} />
    {[0, 1, 2, 3].map((i) => <line key={i} x1={-228} y1={-72 + i * 20} x2={-52} y2={-72 + i * 20} stroke="#e08a50" strokeWidth={4} opacity={0.7} />)}
    <rect x={40} y={-40} width={36} height={40} fill="#c9a24a" stroke={INK} strokeWidth={5} />
    <g transform={`translate(58 -46) rotate(${dn ? 7 : -5})`}><rect x={-40} y={-12} width={270} height={24} rx={10} fill="#e0b85a" stroke={INK} strokeWidth={6} /><rect x={180} y={-52} width={58} height={42} rx={16} fill="#1a1410" stroke={INK} strokeWidth={4} /></g>
    <circle cx={-270} cy={20} r={18} fill="#c9a24a" stroke={INK} strokeWidth={5} /><circle cx={270} cy={20} r={18} fill="#c9a24a" stroke={INK} strokeWidth={5} />
    {dn === 1 && <circle cx={272} cy={-30} r={12} fill="#fff3a0" />}</g>); };
const Cells: React.FC<{ x: number; y: number; f: number }> = ({ x, y, f }) => (
  <g transform={`translate(${x} ${y})`}>{[0, 1, 2].map((i) => <g key={i} transform={`translate(${i * 110 - 110} 0)`}><rect x={-44} y={-60} width={88} height={130} rx={12} fill="#5a9ab0" opacity={0.85} stroke={INK} strokeWidth={6} /><rect x={-10} y={-90} width={20} height={70} fill="#b8b0a0" stroke={INK} strokeWidth={4} /><circle cx={0} cy={20 - ((f + i * 20) % 50)} r={6} fill="#cfeeff" /></g>)}</g>);
const Aurora: React.FC<{ f: number; y?: number; o?: number }> = ({ f, y = 520, o = 1 }) => (
  <g opacity={o} style={{ mixBlendMode: "screen" }}>{Array.from({ length: 30 }).map((_, i) => { const x = i * 40 - 40, h = 360 + Math.sin(f / 17 + i * 0.7) * 120 + prng(i) * 140, dy = Math.sin(f / 26 + i * 0.45) * 60; return <g key={i}><rect x={x} y={y + dy} width={46} height={h} fill={i % 7 === 3 ? "#ff8040" : "#e0203a"} opacity={0.2 + 0.25 * Math.abs(Math.sin(f / 21 + i))} /><rect x={x} y={y + dy + h} width={46} height={16} fill="#ff6a7a" opacity={0.35} /></g>; })}</g>);
const Town: React.FC<{ f: number; y?: number; lit?: boolean }> = ({ f, y = 1180, lit = true }) => (
  <g>{Array.from({ length: 8 }).map((_, i) => { const x = i * 150 - 40, h = 140 + prng(i + 8) * 150; return <g key={i}><rect x={x} y={y - h} width={140} height={h + 400} fill="#1a0e14" stroke={INK} strokeWidth={5} /><polygon points={`${x - 8},${y - h} ${x + 70},${y - h - 90} ${x + 148},${y - h}`} fill="#120a10" stroke={INK} strokeWidth={5} /><rect x={x + 45} y={y - h + 40} width={44} height={56} fill="#ffc860" opacity={lit ? 0.6 + 0.3 * Math.sin(f / 9 + i * 3) : 0.08} /></g>; })}
    <polygon points={`505,${y - 300} 540,${y - 520} 575,${y - 300}`} fill="#120a10" stroke={INK} strokeWidth={5} /><rect x={505} y={y - 300} width={70} height={300} fill="#1a0e14" stroke={INK} strokeWidth={5} /></g>);
const Poles: React.FC<{ f: number; y?: number; pulse?: boolean }> = ({ f, y = 1200, pulse = false }) => (
  <g>{[140, 440, 740, 1040].map((x) => <g key={x}><rect x={x - 12} y={y - 480} width={24} height={520} fill="#4a2e1a" stroke={INK} strokeWidth={5} /><rect x={x - 80} y={y - 460} width={160} height={18} fill="#4a2e1a" stroke={INK} strokeWidth={4} /></g>)}
    {[0, 1].map((k) => <g key={k}><path d={`M -60,${y - 430 + k * 40} Q 40,${y - 420 + k * 40} 140,${y - 468 + k * 40} Q 290,${y - 390 + k * 40} 440,${y - 468 + k * 40} Q 590,${y - 390 + k * 40} 740,${y - 468 + k * 40} Q 890,${y - 390 + k * 40} 1040,${y - 468 + k * 40} L 1140,${y - 440 + k * 40}`} fill="none" stroke="#d0c0a0" strokeWidth={5} />
      {pulse && Array.from({ length: 6 }).map((_, i) => { const x = ((f * 9 + i * 200 + k * 90) % 1200) - 60; return <g key={i}><circle cx={x} cy={y - 432 + k * 40} r={16} fill="#fff3a0" /><circle cx={x} cy={y - 432 + k * 40} r={34} fill="#ffd23f" opacity={0.3} /></g>; })}</g>)}</g>);
const Sat: React.FC<{ x: number; y: number; s?: number; rot?: number; f: number; bad?: boolean }> = ({ x, y, s = 1, rot = 0, f, bad }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}><rect x={-45} y={-35} width={90} height={70} rx={8} fill="#c9a24a" stroke={INK} strokeWidth={6} />{[-1, 1].map((d) => <rect key={d} x={d < 0 ? -200 : 60} y={-28} width={140} height={56} fill="#2a5aaa" stroke={INK} strokeWidth={5} />)}<line x1={0} y1={-35} x2={0} y2={-80} stroke="#d0d0d8" strokeWidth={7} /><circle cx={0} cy={-86} r={10} fill={bad && Math.floor(f / 5) % 2 ? "#ff3a3a" : "#7aff9a"} /></g>);
const RedSky: React.FC<{ f: number }> = ({ f }) => <g><Sky top="#2a0612" bot="#8a1a20" id="gRed" /><Twinkle f={f} n={40} seed={31} h={700} /></g>;

const carSpark: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#140c0a" /><Glow x={760} y={880} r={520} k="Y" o={0.25 + 0.2 * Math.abs(Math.sin(f / 3))} /><Motes f={f} />
    <Telegraph x={520} y={1040} s={1.25} f={f} tap /><Sparks2 x={860} y={1000} f={f} r={230} /><Sparks2 x={240} y={920} f={f + 7} n={8} r={130} />
    <path d="M 180,1070 C 40,1100 60,1240 -40,1250" stroke="#c9a24a" strokeWidth={10} fill="none" />
    <g opacity={fadeIn(t, 2.2)}><polygon points="200,1150 240,1190 180,1210" fill="#ff5a4a" /><Txt x={540} y={1230} s={54} c="#ff8a6a" stroke={0.08}>POWER DISCONNECTED</Txt></g>
    <TT t={t} c="#ffd23f">IT STILL WORKS</TT></g>);
const carSky: React.FC<SP> = ({ t, f }) => (
  <g><RedSky f={f} /><Aurora f={f} y={480} o={fadeIn(t, 0.2, 1.5)} /><Poles f={f} y={1230} pulse /><Sparks2 x={440} y={775} f={f} n={9} r={120} /><Sparks2 x={740} y={815} f={f + 5} n={9} r={120} /><TT t={t}>THE SKY TURNS BLOOD RED</TT></g>);
const carYear: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#16100a" /><Burst f={f} cy={860} c="#ffb060" n={20} />
    <g transform={`translate(${CX} 930) scale(${pop(t, 0.05, 0.45)})`}><Txt x={0} y={0} s={320} c="#ffd23f" stroke={0.12}>1859</Txt></g>
    <Stamp x={CX} y={1180} t={t} at={0.9} c="#ff5a4a" s={76} w={900} rot={-4}>THIS REALLY HAPPENED</Stamp><Motes f={f} /></g>);
const carDistance: React.FC<SP> = ({ t, f }) => { const k = ease(fadeIn(t, 0.2, 3)); return (
  <g><Dark c="#050816" /><Twinkle f={f} drift={0.2} seed={33} /><SunBall x={960} y={640} r={190} f={f} /><Earth x={190} y={1140} r={80} f={f} />
    <path d="M 260,1090 L 820,730" stroke="#ffd23f" strokeWidth={8} strokeDasharray="26 20" strokeDashoffset={f * 2} />
    <circle cx={820 - 560 * k} cy={730 + 360 * k} r={20} fill="#fff3a0" />
    <Txt x={CX} y={1180} s={110} c="#ffd23f" stroke={0.12}>{`${Math.round(93 * k)} MILLION`}</Txt><Txt x={CX} y={1250} s={50} c="#fff3df" stroke={0.08}>MILES AWAY</Txt>
    <TT t={t}>THE SOURCE</TT></g>); };
const carSun: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#100402" /><Twinkle f={f} seed={35} /><g transform={`translate(${CX} 900) scale(${0.75 + 0.3 * ease(fadeIn(t, 0, 3)) + Math.sin(f / 30) * 0.01}) translate(${-CX} -900)`}><SunBall x={CX} y={900} r={350} f={f} /></g>
    <g transform={`translate(${CX} 1250) scale(${pop(t, 0.2, 0.4)})`}><Txt x={0} y={0} s={120} c="#ffd23f" stroke={0.14}>THE SUN</Txt></g></g>);
const carObservatory: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#1c1410" /><rect x={60} y={480} width={360} height={430} fill="#2a4a7a" stroke="#6a4a2a" strokeWidth={22} /><SunBall x={240} y={650} r={70} f={f} spots={false} />
    <polygon points="290,690 700,900 660,980 270,730" fill="#8a6a3a" stroke={INK} strokeWidth={8} /><polygon points="260,660 320,700 290,745 236,712" fill="#c9a24a" stroke={INK} strokeWidth={6} />
    <line x1={560} y1={920} x2={470} y2={1240} stroke="#6a4a2a" strokeWidth={24} /><line x1={560} y1={920} x2={660} y2={1240} stroke="#6a4a2a" strokeWidth={24} />
    <Person x={820} y={1240} s={3} f={f} coat="#2a2430" shirt="#e8e0c8" pants="#1a1620" hair="#5a3a20" beard="#5a3a20" flip />
    <Paper x={300} y={1100} w={340} h={240} rot={-4}><circle r={90} fill="none" stroke="#3a2418" strokeWidth={5} /><circle cx={-25} cy={10} r={14} fill="#3a2418" /><circle cx={28} cy={-18} r={10} fill="#3a2418" /></Paper>
    <Stamp x={CX} y={1225} t={t} at={0.6} c="#ffd23f" s={60} w={860} rot={-2}>SEPTEMBER 1, 1859</Stamp><Motes f={f} /><TT t={t}>RICHARD CARRINGTON</TT></g>);
const carPatches: React.FC<SP> = ({ t, f }) => { const g = ease(fadeIn(t, 0.4, 2.5)), p = 1 + Math.sin(f / 4) * 0.12; return (
  <g><Dark c="#100804" /><SunBall x={CX} y={890} r={370} f={f} />
    {[[450, 880], [640, 830]].map(([x, y], i) => <g key={i}><Glow x={x} y={y} r={200 * g} k="W" o={0.9 * g} /><ellipse cx={x} cy={y} rx={52 * g * p} ry={26 * g * p} fill="#fff" transform={`rotate(${-25 + i * 20} ${x} ${y})`} /><circle cx={x} cy={y} r={80 + ((f * 3 + i * 30) % 90)} fill="none" stroke="#fff3a0" strokeWidth={6} opacity={g * (1 - ((f * 3 + i * 30) % 90) / 90)} /></g>)}
    <TT t={t} c="#ffe27a">TWO BRILLIANT PATCHES</TT></g>); };
const carTimer: React.FC<SP> = ({ t, f }) => { const k = ease(fadeIn(t, 0.2, 4)), o = 1 - k * 0.92; return (
  <g><Dark c="#0e0a14" /><SunBall x={CX} y={860} r={180} f={f} /><Glow x={CX + 40} y={840} r={220} k="W" o={o} /><ellipse cx={CX + 40} cy={840} rx={50 * o} ry={28 * o} fill="#fff" />
    <circle cx={CX} cy={860} r={310} fill="none" stroke="#3a2a3a" strokeWidth={24} /><circle cx={CX} cy={860} r={310} fill="none" stroke="#ffd23f" strokeWidth={24} pathLength={1} strokeDasharray={`${k} 1.001`} transform={`rotate(-90 ${CX} 860)`} />
    <Txt x={CX} y={1250} s={90} c="#ffd23f" stroke={0.1}>{`${Math.floor(k * 5)}:${String(Math.floor((k * 300) % 60)).padStart(2, "0")}`}</Txt><TT t={t}>ABOUT FIVE MINUTES</TT></g>); };
const carHodgson: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#0a0e20" /><Twinkle f={f} seed={37} /><SunBall x={CX} y={680} r={130} f={f} />
    {[[230, false], [850, true]].map(([x, fl], i) => <g key={i} opacity={fadeIn(t, i * 1.1)}><line x1={x as number} y1={1060} x2={CX} y2={720} stroke="#ffd23f" strokeWidth={6} strokeDasharray="20 18" strokeDashoffset={-f * 2} /><Person x={x as number} y={1190} s={2.6} f={f + i * 9} coat="#2a2430" shirt="#e8e0c8" pants="#1a1620" hair={i ? "#8a8a8a" : "#5a3a20"} flip={fl as boolean} /><Txt x={x as number} y={1255} s={46} c="#fff3df" stroke={0.1}>{i ? "HODGSON" : "CARRINGTON"}</Txt></g>)}
    <Stamp x={CX} y={900} t={t} at={2.2} c="#7aff9a" s={60} w={640} rot={-4}>BOTH SAW IT</Stamp><TT t={t}>A SECOND WITNESS</TT></g>);
const carFlare: React.FC<SP> = ({ t, f }) => { const g = ease(fadeIn(t, 0.2, 2)); return (
  <g><Dark c="#140604" /><SunBall x={CX - 180} y={1150} r={420} f={f} />
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${400 + i * 30},${790 + i * 10} C ${420},${790 - (380 - i * 70) * g} ${760 + i * 20},${700 - (300 - i * 50) * g} ${620 + i * 25},${870 + i * 20}`} fill="none" stroke={i % 2 ? "#ff6a20" : "#ffd060"} strokeWidth={26 - i * 4} strokeLinecap="round" strokeDasharray="60 14" strokeDashoffset={-f * 6} />)}
    <Sparks2 x={620} y={680} f={f} r={180 * g} /><TT t={t} c="#ffd23f">A SOLAR FLARE</TT></g>); };
const carCME: React.FC<SP> = ({ t, f }) => { const k = ease(fadeIn(t, 0.1, 5)), x = 330 + 380 * k, y = 720 + 300 * k; return (
  <g><Dark c="#050816" /><Twinkle f={f} seed={39} drift={0.5} /><SunBall x={90} y={560} r={250} f={f} /><Earth x={880} y={1180} r={110} f={f} />
    {Array.from({ length: 90 }).map((_, i) => { const a = prng(i) * 6.28, r = prng(i + 100) * (90 + 190 * k); return <circle key={i} cx={x + Math.cos(a + f / 40) * r} cy={y + Math.sin(a + f / 40) * r * 0.8} r={8 + prng(i + 7) * 22} fill={i % 3 ? "#ff7a30" : "#ffd060"} opacity={0.35 + prng(i + 3) * 0.45} />; })}
    {[0, 1, 2].map((i) => <path key={i} d={`M ${x + 90 + i * 60},${y - 100} q 130,90 20,220`} fill="none" stroke="#ffd060" strokeWidth={10} opacity={0.6 - i * 0.18} transform={`rotate(-10 ${x} ${y})`} />)}
    <TT t={t} c="#ffb060">HEADING FOR EARTH</TT></g>); };
const carMag: React.FC<SP> = ({ t, f }) => { const d = fadeIn(t, 0.8, 1.5); return (
  <g><Dark c="#060a1c" /><Twinkle f={f} seed={41} />
    {[1, 2, 3, 4].map((i) => [-1, 1].map((s) => { const w = 70 + i * 90 + Math.sin(f / 3 + i * 2) * 26 * d * (s < 0 ? 1.4 : 0.6); return <path key={`${i}${s}`} d={`M ${CX},${760} C ${CX + s * w * 1.5},${740 - i * 40} ${CX + s * w * 1.5},${1060 + i * 40} ${CX},1040`} fill="none" stroke={d > 0.5 && i > 2 ? "#ff6a8a" : "#6ac8ff"} strokeWidth={8} opacity={0.85 - i * 0.13} strokeDasharray="40 14" strokeDashoffset={-f * 4} />; }))}
    <Earth x={CX} y={900} r={140} f={f} />
    {Array.from({ length: 26 }).map((_, i) => <circle key={i} cx={-60 + ((f * 11 + i * 97) % 480)} cy={560 + prng(i + 5) * 700} r={9} fill="#ffa040" />)}
    <Stamp x={CX} y={1215} t={t} at={1.6} c="#ff5a4a" s={66} w={900} rot={-2}>GEOMAGNETIC STORM</Stamp><TT t={t} c="#9ad0ff">THE MAGNETIC FIELD SHAKES</TT></g>); };
const carNoSat: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#0c1024" /><Twinkle f={f} seed={43} drift={0.2} /><Sat x={CX + Math.sin(f / 30) * 30} y={820} s={1.5} rot={-12} f={f} />
    <g opacity={fadeIn(t, 1.0, 0.2)}><circle cx={CX} cy={820} r={310} fill="none" stroke="#ff4a4a" strokeWidth={28} /><line x1={320} y1={600} x2={760} y2={1040} stroke="#ff4a4a" strokeWidth={28} /></g>
    <Stamp x={CX} y={1210} t={t} at={1.6} c="#ffd23f" s={64} w={900} rot={-2}>NO WARNING SYSTEM</Stamp><TT t={t}>1859: NO SATELLITES</TT></g>);
const carWatch: React.FC<SP> = ({ t, f }) => (
  <g><RedSky f={f} /><Aurora f={f} o={0.4 + 0.6 * fadeIn(t, 0, 2.5)} /><rect x={-100} y={1180} width={1300} height={700} fill="#120a10" />
    {[170, 420, 660, 900].map((x, i) => <Person key={x} x={x} y={1240} s={2.4 + (i % 2) * 0.3} f={f + i * 8} coat={["#241820", "#1a1a2a", "#2a1a14", "#201820"][i]} pants="#120c10" shirt="#3a2a30" hat={i % 2 ? undefined : "#100a0c"} long={i % 2 === 1} dress={i === 1} look={-1} arms={i === 2 ? "up" : "down"} mood="shock" />)}
    <TT t={t}>SOMETHING EXTRAORDINARY</TT></g>);
const carAurora: React.FC<SP> = ({ t, f }) => (
  <g><RedSky f={f} /><g transform={`translate(${-60 * fadeIn(t, 0, 7)} 0)`}><Aurora f={f} y={450} /></g><Town f={f} />
    <Stamp x={CX} y={1215} t={t} at={2.0} c="#ffd23f" s={54} w={920} rot={-2}>SEEN FAR SOUTH OF NORMAL</Stamp><TT t={t} c="#ff9aa0">RED AURORAS</TT></g>);
const carNewspaper: React.FC<SP> = ({ t, f }) => (
  <g><RedSky f={f} /><Aurora f={f} y={380} /><Glow x={CX} y={900} r={700} k="R" o={0.5} />
    <g transform={`translate(${CX} ${930 + Math.sin(f / 30) * 8}) rotate(-3) scale(${pop(t, 0.2, 0.5)})`}><Paper x={0} y={0} w={680} h={720} fill="#f0e0c0"><Txt x={0} y={-270} s={66} c="#2a1a10" stroke={0}>THE DAILY NEWS</Txt><rect x={-300} y={-240} width={600} height={8} fill="#2a1a10" />
      {Array.from({ length: 14 }).map((_, i) => <g key={i}><rect x={-300} y={-190 + i * 34} width={270 - prng(i) * 60} height={12} fill="#6a5038" /><rect x={30} y={-190 + i * 34} width={270 - prng(i + 30) * 80} height={12} fill="#6a5038" /></g>)}
      <rect x={-310} y={-200 + ((t * 80) % 460)} width={620} height={44} fill="#ff6a5a" opacity={0.25} /></Paper></g>
    <TT t={t}>BRIGHT ENOUGH TO READ BY</TT></g>);
const carWires: React.FC<SP> = ({ t, f }) => (
  <g><RedSky f={f} /><Aurora f={f} o={0.7} /><rect x={-100} y={1200} width={1300} height={600} fill="#140a0e" /><Poles f={f} y={1200} pulse={t > 1.5} />
    <TT t={t} c="#ffd23f">DANGER IN THE WIRES</TT></g>);
const carOffice: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#2a1c12" /><rect x={110} y={500} width={380} height={340} fill="#4a0e18" stroke="#6a4a2a" strokeWidth={20} /><g transform="translate(110 500) scale(0.35)"><Aurora f={f} y={0} o={0.8} /></g>
    <circle cx={840} cy={620} r={90} fill="#efe6d0" stroke="#6a4a2a" strokeWidth={14} /><line x1={840} y1={620} x2={840 + Math.sin(f / 20) * 60} y2={620 - Math.cos(f / 20) * 60} stroke={INK} strokeWidth={8} />
    <Person x={760} y={1150} s={3} f={f} coat="#3a2a20" shirt="#e8e0c8" pants="#1a1410" hair="#3a2418" arms="carry" flip />
    <rect x={-100} y={1100} width={1300} height={500} fill="#5a3418" stroke={INK} strokeWidth={8} /><Telegraph x={400} y={1040} s={0.95} f={f} tap />
    {["• —", "— •", "• •", "—"].map((c, i) => <Txt key={i} x={180 + ((f * 4 + i * 230) % 900)} y={900 - i * 14} s={70} c="#ffd23f" stroke={0.1} o={0.85}>{c}</Txt>)}
    <TT t={t}>THE TELEGRAPH OFFICE</TT></g>);
const carInduce: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#0e0a18" /><Aurora f={f} y={450} o={0.55} /><Poles f={f} y={1230} pulse />
    {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${120 + i * 210},${560 + ((f * 4 + i * 60) % 180)} l -30,50 l 30,-14 l 30,14 z`} fill="#6ac8ff" opacity={0.8} />)}
    <TT t={t} c="#ffd23f">CURRENT IN THE LINES</TT></g>);
const carChaos: React.FC<SP> = ({ t, f }) => { const [sx, sy] = [Math.sin(f * 2.1) * 7, Math.cos(f * 2.7) * 5]; return (
  <g><Dark c={Math.floor(f / 5) % 4 === 0 ? "#3a1a10" : "#1a0c08"} /><g transform={`translate(${sx} ${sy})`}><Glow x={CX} y={1000} r={650} k="O" o={0.45} />
    <Telegraph x={CX} y={1070} s={1.4} f={f * 2} tap /><Sparks2 x={300} y={950} f={f} r={260} /><Sparks2 x={880} y={960} f={f + 9} r={260} /><Sparks2 x={560} y={840} f={f + 4} n={8} r={160} />
    {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={260 + i * 140 + Math.sin(f / 9 + i) * 30} cy={900 - ((f * 4 + i * 90) % 380)} r={30 + (((f * 4 + i * 90) % 380) / 8)} fill="#8a807a" opacity={0.35 * (1 - ((f * 4 + i * 90) % 380) / 380)} />)}</g>
    <g opacity={fadeIn(t, 1.0)}><Txt x={220} y={1240} s={56} c="#ffd23f" stroke={0.1}>SPARKS</Txt></g><g opacity={fadeIn(t, 2.2)}><Txt x={540} y={1240} s={56} c="#ff8a4a" stroke={0.1}>HEAT</Txt></g><g opacity={fadeIn(t, 3.4)}><Txt x={860} y={1240} s={56} c="#ff5a5a" stroke={0.1}>FAILURE</Txt></g>
    <TT t={t} c="#ff8a6a">ELECTRICAL CHAOS</TT></g>); };
const carStrange: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#0c0a18" /><Burst f={f} cy={880} c="#ffd27a" n={18} /><g transform={`translate(${CX} 1000) scale(${pop(t, 0.1, 0.5) * (1 + Math.sin(f / 12) * 0.05)})`}><Txt x={0} y={0} s={460} c="#ffd23f" stroke={0.1}>?</Txt></g><Motes f={f} /><TT t={t}>THE STRANGEST PART</TT></g>);
const carBattery: React.FC<SP> = ({ t, f }) => { const k = ease(fadeIn(t, 0.8, 0.8)); return (
  <g><Dark c="#1a120c" /><Glow x={CX} y={900} r={650} k="Y" o={0.2} /><Cells x={260} y={1060} f={f} /><Telegraph x={760} y={1090} s={0.75} f={f} />
    <path d={`M 390,970 C 450,${860 - k * 160} ${560 - k * 40},${900 - k * 180} ${570 - k * 90},${1090 - k * 220}`} stroke="#c9a24a" strokeWidth={14} fill="none" strokeLinecap="round" />
    <circle cx={570 - k * 90} cy={1090 - k * 220} r={22} fill="#e0b85a" stroke={INK} strokeWidth={6} />{t > 0.8 && t < 1.8 && <Sparks2 x={565} y={1085} f={f} n={9} r={110} />}
    <Stamp x={CX} y={1220} t={t} at={1.6} c="#ff5a4a" s={80} w={860} rot={-3}>DISCONNECTED</Stamp><TT t={t}>NO BATTERIES</TT></g>); };
const carKey: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#140e1c" /><Aurora f={f} y={420} o={0.35} /><Glow x={CX} y={1000} r={600} k="Y" o={0.3 + 0.2 * Math.abs(Math.sin(f / 4))} />
    <Telegraph x={CX} y={1060} s={1.45} f={f} tap /><Sparks2 x={930} y={1070} f={f} n={8} r={120} />
    {["• • •", "— — —", "• • •"].map((c, i) => <g key={i} opacity={fadeIn(t, 0.3 + i * 0.6)}><Txt x={CX} y={620 + i * 90 + Math.sin(f / 10 + i) * 8} s={90} c="#ffd23f" stroke={0.1}>{c}</Txt></g>)}
    <TT t={t} c="#7aff9a">STILL WORKING</TT></g>);
const carMap: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#0e1a2a" /><Paper x={CX} y={890} w={880} h={780} rot={-1} fill="#e4d4a8"><path d="M 80,-390 C 60,-220 180,-200 130,-60 C 80,60 250,80 200,210 C 150,300 260,320 240,390 L 440,390 L 440,-390 Z" fill="#7aa6c0" stroke="#3a5a70" strokeWidth={6} />
      <path d="M -60,230 C -90,80 40,0 80,-190" fill="none" stroke="#3a2418" strokeWidth={8} pathLength={1} strokeDasharray={`${fadeIn(t, 0.4, 1.4)} 1.001`} />
      {[[-60, 230, "BOSTON"], [80, -190, "PORTLAND, ME"]].map(([x, y, n], i) => <g key={i} opacity={fadeIn(t, 0.2 + i * 1.2)}><circle cx={x as number} cy={y as number} r={24} fill="#c8321e" stroke={INK} strokeWidth={6} /><circle cx={x as number} cy={y as number} r={30 + ((f * 2) % 50)} fill="none" stroke="#c8321e" strokeWidth={5} opacity={1 - ((f * 2) % 50) / 50} /><Txt x={(x as number) - 46} y={(y as number) + 18} s={52} a="end" c="#2a1a10" stroke={0}>{n as string}</Txt></g>)}
      {[0, 1].map((i) => { const k = (f / 45 + i * 0.5) % 1, u = 1 - k; return <circle key={i} cx={u * u * u * -60 + 3 * u * u * k * -90 + 3 * u * k * k * 40 + k * k * k * 80} cy={u * u * u * 230 + 3 * u * u * k * 80 + 0 + k * k * k * -190} r={18} fill="#ffd23f" stroke={INK} strokeWidth={4} opacity={fadeIn(t, 1.8)} />; })}</Paper>
    <TT t={t}>BOSTON TO PORTLAND</TT></g>);
const carPower: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#080a18" /><Twinkle f={f} seed={45} h={1000} /><SunBall x={220} y={650} r={130} f={f} />
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const k = (f / 50 + i / 8) % 1; return <circle key={i} cx={320 + 440 * k + Math.sin(k * 12) * 40} cy={720 + 340 * k} r={18} fill="#ffd060" opacity={1 - Math.abs(k - 0.5)} />; })}
    <Earth x={860} y={1140} r={150} f={f} /><Telegraph x={320} y={1150} s={0.6} f={f} tap={t > 1} /><path d="M 500,1170 C 600,1200 650,1180 720,1150" stroke="#c9a24a" strokeWidth={10} fill="none" strokeDasharray="22 14" strokeDashoffset={-f * 4} />
    <TT t={t} c="#ffd23f">POWERED BY THE SUN</TT></g>);
const carNatural: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#0c1420" /><Burst f={f} cy={880} c="#6ac8ff" n={14} /><g transform={`translate(${CX} 880) scale(${pop(t, 0.1)})`}><circle r={260} fill="#101c30" stroke="#6ac8ff" strokeWidth={12} /><path d="M 40,-190 L -90,20 L -5,20 L -40,190 L 95,-40 L 10,-40 Z" fill="#ffd23f" stroke={INK} strokeWidth={8} /></g>
    <Stamp x={CX} y={1215} t={t} at={0.7} c="#7aff9a" s={70} w={900} rot={-3}>NOT SUPERNATURAL</Stamp><TT t={t}>JUST PHYSICS</TT></g>);
const carInduction: React.FC<SP> = ({ t, f }) => { const x = CX - 190 + Math.sin(f / 12) * 150, i = Math.abs(Math.cos(f / 12)); return (
  <g><Dark c="#0a1020" /><Glow x={760} y={680} r={240} k="Y" o={i} />
    {Array.from({ length: 9 }).map((_, k) => <ellipse key={k} cx={520 + k * 42} cy={980} rx={36} ry={150} fill="none" stroke="#e08a50" strokeWidth={14} />)}
    <g transform={`translate(${x - 80} 980)`}><rect x={-170} y={-55} width={170} height={110} fill="#d8362a" stroke={INK} strokeWidth={7} /><rect x={0} y={-55} width={170} height={110} fill="#2a5ac8" stroke={INK} strokeWidth={7} /><Txt x={-85} y={22} s={62} c="#fff" stroke={0}>N</Txt><Txt x={85} y={22} s={62} c="#fff" stroke={0}>S</Txt></g>
    <path d="M 520,830 L 520,680 L 700,680 M 856,830 L 856,680 L 820,680" stroke="#e08a50" strokeWidth={12} fill="none" /><circle cx={760} cy={680} r={70} fill={i > 0.5 ? "#fff3a0" : "#6a6040"} stroke={INK} strokeWidth={8} />
    <Txt x={CX} y={1260} s={50} c="#9ad0ff" stroke={0.08}>CHANGING FIELD → CURRENT</Txt><TT t={t} c="#ffd23f">ELECTROMAGNETIC INDUCTION</TT></g>); };
const carModern: React.FC<SP> = ({ t, f }) => (
  <g><Sky top="#060a24" bot="#23386a" id="gMod" /><Twinkle f={f} n={60} seed={47} h={700} />
    {Array.from({ length: 9 }).map((_, i) => { const x = i * 130 - 30, h = 240 + prng(i + 20) * 320; return <g key={i}><rect x={x} y={1200 - h} width={112} height={h + 500} fill="#0c1228" stroke={INK} strokeWidth={5} />{Array.from({ length: Math.floor(h / 60) }).map((__, r) => [0, 1].map((c) => <rect key={`${r}${c}`} x={x + 18 + c * 48} y={1220 - h + r * 56} width={28} height={30} fill="#ffe08a" opacity={prng(i * 31 + r * 7 + c + Math.floor(f / 24)) > 0.3 ? 0.85 : 0.12} />))}</g>; })}
    <Sat x={180 + ((f * 3) % 800)} y={620} s={0.55} rot={8} f={f} /><TT t={t}>TODAY WE DEPEND ON TECH</TT></g>);
const carSats: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#050816" /><Twinkle f={f} seed={49} drift={0.25} /><Earth x={CX} y={920} r={210} f={f} />
    <ellipse cx={CX} cy={920} rx={420} ry={170} fill="none" stroke="#4a6aaa" strokeWidth={4} strokeDasharray="12 12" transform={`rotate(-18 ${CX} 920)`} />
    {[0, 1, 2].map((i) => { const a = f / 55 + i * 2.1, x = Math.cos(a) * 420, y = Math.sin(a) * 170; return <Sat key={i} x={CX + x * 0.951 + y * 0.309} y={920 - x * 0.309 + y * 0.951} s={0.5} rot={-18} f={f + i * 7} bad={t > 2} />; })}
    {["SATELLITES", "GPS", "RADIO"].map((l, i) => <g key={l} opacity={fadeIn(t, 0.8 + i * 1.4)} transform={`translate(${210 + i * 330} 1220)`}><rect x={-145} y={-55} width={290} height={90} rx={16} fill="#1a0a14" stroke="#ff5a5a" strokeWidth={6} /><Txt x={0} y={10} s={48} c="#fff3df" stroke={0}>{l}</Txt></g>)}
    <TT t={t} c="#ff8a6a">WHAT COULD BE DISRUPTED</TT></g>);
const carGrid: React.FC<SP> = ({ t, f }) => { const on = Math.sin(f / 3) + Math.sin(f / 7.3) > -0.4; return (
  <g><Sky top="#12041c" bot="#3a1a3a" id="gGrid" /><Aurora f={f} y={430} o={0.75} />
    {[230, 700].map((x, i) => <g key={x} stroke="#aab0c0" strokeWidth={10} fill="none"><path d={`M ${x - 110},1220 L ${x - 25},680 L ${x + 25},680 L ${x + 110},1220 M ${x - 90},1100 L ${x + 75},950 M ${x + 90},1100 L ${x - 75},950 M ${x - 65},940 L ${x + 45},800 M ${x + 65},940 L ${x - 45},800 M ${x - 130},730 L ${x + 130},730`} /></g>)}
    <path d="M -50,760 Q 40,800 100,730 Q 340,850 570,730 Q 720,850 830,730 Q 1000,830 1120,760" stroke="#d0d0e0" strokeWidth={5} fill="none" />
    {!on && <Sparks2 x={830} y={735} f={f} r={150} />}<rect x={-100} y={1220} width={1300} height={500} fill="#0a0610" />{[120, 340, 560, 780, 960].map((x) => <rect key={x} x={x} y={1250} width={60} height={50} fill="#ffe08a" opacity={on ? 0.9 : 0.08} />)}
    <TT t={t} c="#ffd23f">POWER GRIDS AT RISK</TT></g>); };
const carDepends: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#0e1420" /><Glow x={CX} y={880} r={700} k="B" o={0.2} />
    {["STORM CHARACTERISTICS", "INFRASTRUCTURE PROTECTION", "EMERGENCY PREPARATION"].map((l, i) => <g key={l} transform={`translate(${CX} ${650 + i * 240}) rotate(${(i - 1) * 2 + Math.sin(f / 30 + i)}) scale(${pop(t, 0.3 + i * 1.2)})`}><Paper x={0} y={0} w={860} h={180}><Txt x={0} y={20} s={52} c="#1a2a4a" stroke={0}>{l}</Txt></Paper></g>)}
    <TT t={t}>IT WOULD DEPEND ON</TT></g>);
const carNotDoom: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#081410" /><Burst f={f} cy={860} c="#7aff9a" n={14} /><Earth x={CX} y={860} r={240} f={f} />
    <Stamp x={CX} y={1200} t={t} at={0.5} c="#7aff9a" s={72} w={940} rot={-3}>NOT GUARANTEED</Stamp><TT t={t}>A GLOBAL COLLAPSE?</TT></g>);
const carScientists: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#0a0e18" /><rect x={130} y={530} width={820} height={520} rx={20} fill="#0c1c30" stroke="#4a5a7a" strokeWidth={16} /><SunBall x={350} y={780} r={130} f={f} />
    <path d={`M 540,900 ${Array.from({ length: 24 }).map((_, i) => `L ${540 + i * 16},${900 - Math.abs(Math.sin((i + f / 4) * 0.7)) * 60 - (i > 14 && i < 19 ? 180 : 0)}`).join(" ")}`} stroke="#7aff9a" strokeWidth={7} fill="none" />
    <Person x={300} y={1260} s={2.4} f={f} coat="#2a3a5a" shirt="#dfe8f0" pants="#1a1a24" hair="#2a1a10" /><Person x={790} y={1260} s={2.4} f={f + 11} coat="#3a2a4a" shirt="#dfe8f0" pants="#1a1a24" hair="#5a3a20" long flip />
    <TT t={t} c="#9ad0ff">STILL BEING STUDIED</TT></g>);
const carWarmth: React.FC<SP> = ({ t, f }) => { const bad = fadeIn(t, 3.5, 1); return (
  <g><Dark c="#08060e" /><Twinkle f={f} seed={51} /><SunBall x={250} y={760} r={260} f={f} /><Earth x={830} y={1080} r={140} f={f} />
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M 500,${760 + i * 50} Q 640,${830 + i * 50} 700,${970 + i * 40}`} stroke={bad > 0.5 ? "#ff4a6a" : "#ffe08a"} strokeWidth={10} fill="none" strokeDasharray="30 24" strokeDashoffset={-f * 4} />)}
    <Txt x={CX} y={1255} s={70} c={bad > 0.5 ? "#ff6a7a" : "#ffe08a"} stroke={0.1}>{bad > 0.5 ? "…AND DISRUPTION" : "LIGHT AND WARMTH"}</Txt><TT t={t}>THE SAME STAR</TT></g>); };
const carForecast: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#0e0a18" /><SunBall x={CX} y={880} r={250} f={f} />
    <g transform={`rotate(${f * 3} ${CX} 880)`}><path d={`M ${CX},880 L ${CX},520 A 360 360 0 0 1 ${CX + 255},625 Z`} fill="#7aff9a" opacity={0.25} /></g><circle cx={CX} cy={880} r={360} fill="none" stroke="#7aff9a" strokeWidth={5} />
    <Txt x={340} y={1285} s={64} c="#ffd23f" stroke={0.1}>WHEN?</Txt><Txt x={740} y={1285} s={64} c="#ff6a5a" stroke={0.1}>HOW BIG?</Txt><TT t={t}>HARD TO PREDICT</TT></g>);
const carReal: React.FC<SP> = ({ t, f }) => (
  <g><RedSky f={f} /><Aurora f={f} o={0.8} /><Town f={f} />
    <Stamp x={CX} y={820} t={t} at={0.2} c="#ffd23f" s={96} w={940} rot={-6}>IT REALLY HAPPENED</Stamp><TT t={t}>NOT SCIENCE FICTION</TT></g>);
const carPullback: React.FC<SP> = ({ t, f }) => { const z = 1.5 - 0.55 * ease(fadeIn(t, 0, 5)); return (
  <g><Dark c="#070305" /><Twinkle f={f} seed={53} /><g transform={`translate(${CX} 900) scale(${z}) translate(${-CX} -900)`}><SunBall x={CX} y={820} r={400} f={f} />
    <circle cx={CX} cy={1060} r={105} fill="#04060c" stroke="#6ac8ff" strokeWidth={6} /></g><TT t={t} c="#ffb060">IT CAN HAPPEN AGAIN</TT></g>); };
const carThumb: React.FC<SP> = ({ t, f }) => (
  <g><RedSky f={f} /><Aurora f={40} y={430} /><Town f={f} y={1400} /><rect x={-100} y={1400} width={1300} height={600} fill="#100608" />
    <Glow x={CX} y={1500} r={600} k="Y" o={0.4} /><Telegraph x={CX} y={1560} s={1.5} f={5} tap /><Sparks2 x={860} y={1520} f={12} r={300} /><Sparks2 x={230} y={1440} f={30} r={220} />
    <g transform={`translate(${CX} 420)`}><Txt x={0} y={0} s={200} c="#fff3df" stroke={0.2}>THE SUN</Txt><Txt x={0} y={230} s={200} c="#ffd23f" stroke={0.2}>DID THIS?!</Txt></g>
    <Txt x={70} y={170} s={52} a="start" c="#fff3df">WAIT RG… WHAT?! FACTS</Txt></g>);

const SCENES: Record<string, React.FC<SP>> = {
  brand, subscribe, endCard, yourTake, thumbArt: carThumb, carSpark, carSky, carYear, carDistance, carSun, carObservatory, carPatches, carTimer, carHodgson, carFlare,
  carCME, carMag, carNoSat, carWatch, carAurora, carNewspaper, carWires, carOffice, carInduce, carChaos, carStrange, carBattery, carKey, carMap, carPower, carNatural, carInduction,
  carModern, carSats, carGrid, carDepends, carNotDoom, carScientists, carWarmth, carForecast, carReal, carPullback,
};
const T = (k: "PLOT" | "CANON" | "SPOILER", t: string) => ({ k, t });
const SHOTS: Shot[] = [
  { id: "carSpark", at: [0, 0], tag: T("PLOT", "UNPLUGGED") },
  { id: "carSky", at: [0, 1], tag: T("PLOT", "SPARKS AND RED SKIES") },
  { id: "carYear", at: [0, 2], tag: T("CANON", "1859") },
  { id: "carDistance", at: [0, 3], tag: T("CANON", "93 MILLION MILES") },
  { id: "carSun", at: [0, 4], tag: T("SPOILER", "THE SUN") },
  { id: "carObservatory", at: [1, 0], tag: T("CANON", "SEPTEMBER 1, 1859") },
  { id: "carPatches", at: [1, 0], dt: 5.0, tag: T("CANON", "TWO BRIGHT PATCHES") },
  { id: "carTimer", at: [1, 1], tag: T("CANON", "ABOUT FIVE MINUTES") },
  { id: "carHodgson", at: [1, 2], tag: T("CANON", "RICHARD HODGSON") },
  { id: "carFlare", at: [1, 3], tag: T("CANON", "SOLAR FLARE") },
  { id: "carCME", at: [2, 0], tag: T("CANON", "MAGNETIZED MATERIAL") },
  { id: "carMag", at: [2, 1], tag: T("CANON", "GEOMAGNETIC STORM") },
  { id: "carNoSat", at: [2, 2], tag: T("PLOT", "NO WARNING") },
  { id: "carWatch", at: [2, 3], tag: T("PLOT", "THAT NIGHT") },
  { id: "carAurora", at: [3, 0], tag: T("CANON", "RARE AURORAS") },
  { id: "carNewspaper", at: [3, 1], tag: T("CANON", "EYEWITNESS REPORTS") },
  { id: "carWires", at: [3, 2], tag: T("SPOILER", "MEANWHILE…") },
  { id: "carOffice", at: [4, 0], tag: T("PLOT", "THE TELEGRAPH") },
  { id: "carInduce", at: [4, 1], tag: T("CANON", "INDUCED CURRENTS") },
  { id: "carChaos", at: [4, 2], tag: T("CANON", "OPERATOR REPORTS") },
  { id: "carStrange", at: [4, 3], tag: T("SPOILER", "THE STRANGEST PART") },
  { id: "carBattery", at: [4, 4], tag: T("SPOILER", "BATTERIES OFF") },
  { id: "carKey", at: [4, 5], tag: T("SPOILER", "IT KEPT WORKING") },
  { id: "carMap", at: [5, 0], tag: T("CANON", "HISTORICAL RECORDS") },
  { id: "carPower", at: [5, 1], tag: T("CANON", "ENERGY FROM THE STORM") },
  { id: "carKey", at: [5, 2], tag: T("PLOT", "SUN-POWERED MESSAGES") },
  { id: "carNatural", at: [5, 3], tag: T("PLOT", "NOT SUPERNATURAL") },
  { id: "carInduction", at: [5, 4], tag: T("CANON", "INDUCTION") },
  { id: "carModern", at: [6, 0], tag: T("PLOT", "WHAT ABOUT TODAY?") },
  { id: "carSats", at: [6, 1], tag: T("CANON", "A SCIENTIFIC RISK") },
  { id: "carGrid", at: [6, 1], dt: 6.0, tag: T("CANON", "POWER GRIDS") },
  { id: "carDepends", at: [6, 2], tag: T("PLOT", "IT DEPENDS") },
  { id: "carNotDoom", at: [6, 3], tag: T("PLOT", "NOT A SURE DOOMSDAY") },
  { id: "carScientists", at: [7, 0], tag: T("CANON", "SCIENTISTS TODAY") },
  { id: "carWarmth", at: [7, 1], tag: T("PLOT", "OUR STAR") },
  { id: "carForecast", at: [7, 2], tag: T("CANON", "FORECASTING") },
  { id: "carReal", at: [7, 3], tag: T("CANON", "IT WAS REAL") },
  { id: "carPullback", at: [7, 5], tag: T("SPOILER", "AGAIN") },
  { id: "endCard", at: [7, 6], end: true, center: true },
];
export { SCENES, SHOTS };
