import React from "react";
import { Defs, Glow, Txt, Stars, Person, Paper, INK, W, H, clamp, ease, rand } from "./art";

export type SP = { t: number; d: number; f: number };
export type Shot = { id: string; at: [number, number]; tag?: { k: "PLOT" | "CANON" | "SPOILER" | "FILM"; t: string }; center?: boolean; end?: boolean };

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

/* ============================ INTRO ============================ */
const brand: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#0a0d16" /><Burst f={f} cy={900} /><Glow x={CX} y={900} r={900} k="R" o={0.5} /><Sand f={f} n={70} y0={300} y1={1700} o={0.5} />
    <g transform={`translate(${CX} 760) scale(${pop(t, 0.2, 0.45)})`}><Txt x={0} y={0} s={80} c="#9fe8ff" sp={12}>WELCOME TO</Txt></g>
    <g transform={`translate(${CX} 920) scale(${pop(t, 0.35, 0.45)})`}><Txt x={0} y={0} s={200} c="#fff3df" sp={4}>OUTTA</Txt><Txt x={0} y={190} s={200} c="#ff6a5a" sp={4}>FRAME</Txt></g>
  </g>);
const subscribe: React.FC<SP> = ({ t, d, f }) => {
  const click = clamp((t - d * 0.62) / 0.25), fol = click > 0.6;
  const fit = (l: string) => (l.length > 6 ? 40 : 54);
  const pill = (x: number, at: number, c: string, label: string, fg = "#10131f") => <g transform={`translate(${x} 1000) scale(${pop(t, at, 0.4)})`}><rect x={-125} y={-48} width={250} height={96} rx={22} fill={c} stroke={INK} strokeWidth={6} /><Txt x={0} y={20} s={fit(label)} c={fg} stroke={0}>{label}</Txt></g>;
  return (
    <g><Dark c="#0a0d16" /><Burst f={f} /><Glow x={CX} y={800} r={900} k="R" o={0.45} /><Sand f={f} n={50} y0={300} y1={1500} o={0.4} />
      <g transform={`translate(${CX} 640) scale(${pop(t, 0.1, 0.4)})`}><Txt x={0} y={0} s={104} c="#fff3df">DON’T FORGET TO</Txt><Txt x={0} y={120} s={104} c="#ffd23f">LIKE, SHARE</Txt><Txt x={0} y={240} s={104} c="#ffd23f">&amp; FOLLOW</Txt></g>
      {pill(CX - 330, 0.3, "#ffd23f", "LIKE")}{pill(CX, 0.5, "#4ac0ff", "SHARE")}{pill(CX + 330, 0.7, fol ? "#555a6a" : "#ff2a2a", fol ? "FOLLOWING" : "FOLLOW", "#fff")}
      <g opacity={fadeIn(t, 0.5)}><Txt x={CX} y={1150} s={60} c="#ff6a5a" stroke={0.1} sp={6}>OUTTAFRAME</Txt></g>
    </g>);
};

/* ============================ 1 — THE SETUP ============================ */
const spice: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#070a14" /><Stars f={f} n={200} seed={5} h={1920} /><Rays x={CX} y={900} f={f} c="#ffb15a" o={0.08} />
    <g transform={`translate(${CX} 860) rotate(-12)`}><ellipse cx={0} cy={0} rx={460} ry={80} fill="none" stroke="#ffd27a" strokeWidth={10} opacity={0.7} /></g>
    <Glow x={CX} y={860} r={560} k="O" o={0.35} />
    <circle cx={CX} cy={860} r={330} fill="#c8803a" stroke={INK} strokeWidth={8} />
    <path d="M 240,800 Q 540,760 840,820 M 250,920 Q 540,900 830,950" stroke="#8a4a20" strokeWidth={16} fill="none" opacity={0.6} />
    <Spice f={f} x={CX} y={860} n={40} r={420} />
    <g transform={`translate(${CX} 1330) scale(${pop(t, 0.5, 0.5)})`}><Txt x={0} y={0} s={220} c="#ffb15a" sp={10}>SPICE</Txt></g>
    <Title t={t} y={430} s={58}>ONE RESOURCE RULES THE GALAXY</Title></g>);
const arrakis: React.FC<SP> = ({ t, f }) => (
  <g><Sky top="#4a2a18" bot="#e8a062" id="gArr" /><Sun x={800} y={560} r={150} f={f} c="#fff0c0" /><Rays x={800} y={560} f={f} o={0.08} c="#fff0c0" />
    <Haze y={1000} f={f} o={0.16} />
    <Dunes y={1080} c="#c9824a" seed={3} amp={80} drift={30} f={f} /><Dunes y={1200} c="#a8612e" seed={11} amp={100} drift={-40} f={f} /><Dunes y={1330} c="#7a4220" seed={21} amp={70} />
    <Sand f={f} n={80} y0={900} y1={1500} o={0.6} />
    <g transform={`translate(${CX} 360) scale(${pop(t, 0.2, 0.5)})`}><Txt x={0} y={0} s={200} c="#fff3df" stroke={0.2}>ARRAKIS</Txt></g></g>);
const harkonnen: React.FC<SP> = ({ t, f }) => {
  const [dx, dy] = shake(t, 0.9, 10);
  return <g transform={`translate(${dx} ${dy})`}><Dark c="#140606" /><Glow x={CX} y={900} r={800} k="R" o={0.35} /><Haze y={1200} f={f} c="#ff8a6a" o={0.1} />
    <Dunes y={1400} c="#3a1414" seed={7} amp={40} />
    <g transform={`translate(190 1250) scale(1.4)`}><rect x={-140} y={-140} width={280} height={160} fill="#4a1a1a" stroke={INK} strokeWidth={6} rx={10} /><circle cx={-70} cy={100} r={40} fill="#1a0a0a" stroke={INK} strokeWidth={6} /><circle cx={70} cy={100} r={40} fill="#1a0a0a" stroke={INK} strokeWidth={6} /><rect x={-40} y={-220} width={80} height={80} fill="#3a1212" stroke={INK} strokeWidth={5} /></g>
    <g transform={`translate(${CX} ${GY}) scale(${pop(t, 0.2, 0.4) * 3.0})`}><Person x={0} y={0} s={1} f={f} pose="stand" mood="angry" arms="fists" {...BARON} /></g>
    <Stamp x={CX} y={540} t={t} at={0.2} c="#ff4a4a" rot={-4} s={100} w={980}>HOUSE HARKONNEN</Stamp>
    <Title t={t} y={430} c="#ff8a6a">THE BARON’S WEALTH</Title></g>; };
const emperor: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#120e1a" /><Burst f={f} c="#ffd27a" n={16} cy={900} /><Glow x={CX} y={800} r={700} k="Y" o={0.35} /><Rays x={CX} y={900} f={f} c="#ffd27a" o={0.08} />
    <Dunes y={1420} c="#2a1e30" seed={13} amp={30} />
    <g transform={`translate(${CX} ${GY}) scale(3.1)`}><Person x={0} y={0} s={1} f={f} pose="stand" arms="wave" mood="calm" {...EMP} /></g>
    <g transform={`translate(${CX + 200} ${760 + Math.sin(f / 30) * 10}) scale(${pop(t, 0.8, 0.4)})`}><circle r={80} fill="#c8803a" stroke={INK} strokeWidth={6} /><Glow x={0} y={0} r={200} k="O" o={0.5} /></g>
    <Title t={t} y={430}>THE PADISHAH EMPEROR</Title></g>);
const leto: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#0c1424" /><Glow x={CX} y={800} r={900} k="B" o={0.3} /><Stars f={f} n={80} seed={9} h={900} />
    <g transform={`translate(${CX} 430) scale(${pop(t, 0.1, 0.4)})`}><Banner x={0} y={0} w={640} h={96} c="#1d4a3a" label="HOUSE ATREIDES" lc="#ffd23f" /></g>
    <g transform={`translate(190 ${GY}) scale(2.6)`}><Person x={0} y={0} s={1} f={f} pose="stand" arms="carry" mood="smile" {...LETO} /></g>
    <g transform={`translate(540 ${GY}) scale(2.7)`}><Person x={0} y={0} s={1} f={f + 5} pose="stand" mood="calm" look={-2} {...JESS} /></g>
    <g transform={`translate(880 ${GY}) scale(2.1)`}><Person x={0} y={0} s={1} f={f + 9} pose="stand" mood="shock" {...PAUL} /></g>
    <Stamp x={CX} y={800} t={t} at={0.8} c="#ffd23f" rot={6} s={100} w={620}>A GIFT?</Stamp></g>);
const bene: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#120a1c" /><Glow x={CX} y={600} r={800} k="B" o={0.25} /><Haze y={1100} f={f} c="#a8a0ff" o={0.08} />
    {[190, 540, 890].map((x, i) => <g key={x} opacity={fadeIn(t, i * 0.25, 0.4)}><g transform={`translate(${x} ${GY}) scale(2.6)`}><Person x={0} y={0} s={1} f={f + i * 6} pose="stand" mood="calm" closed={i === 1} {...BENE} /></g></g>)}
    <g transform={`translate(${CX} 720) scale(${pop(t, 0.6, 0.4)})`}><Paper x={0} y={0} w={760} h={260} rot={-3}><Txt x={0} y={-30} s={60} c="#3a2418" stroke={0}>BREEDING PLAN</Txt><Txt x={0} y={40} s={44} c="#8a3a2a" stroke={0}>PAUL · ATREIDES LINE</Txt></Paper></g>
    <Title t={t} y={430}>THE BENE GESSERIT</Title><Sand f={f} n={30} c="#c8b0ff" y0={500} y1={1500} o={0.5} /></g>);
const dreams: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#1a1020" /><Glow x={CX} y={900} r={900} k="O" o={0.25} /><Haze y={700} f={f} c="#ffb15a" o={0.1} />
    <Dunes y={1400} c="#5a3a2a" seed={17} amp={50} />
    <g opacity={0.6 + 0.25 * Math.sin(f / 15)}><Glow x={760} y={900} r={420} k="O" o={0.6} /><g transform={`translate(760 ${GY}) scale(2.9)`}><Person x={0} y={0} s={1} f={f} pose="stand" mood="calm" {...CHANI} arms="wave" /></g></g>
    <g transform={`translate(300 1300) scale(1.8)`} opacity={fadeIn(t, 0.2)}><Person x={0} y={0} s={1} f={f} pose="lie" closed {...PAUL} /></g>
    <Sand f={f} n={50} y0={400} y1={1400} o={0.5} dir={-1} />
    <Title t={t} y={430}>VISIONS OF CHANI</Title></g>);

/* ============================ 2 — THE BETRAYAL ============================ */
const sandworm: React.FC<SP> = ({ t, f }) => {
  const [dx, dy] = shake(t, 0.5, 8);
  return <g transform={`translate(${dx} ${dy})`}><Sky top="#3a1e10" bot="#c0703a" id="gWorm" /><Haze y={900} f={f} o={0.12} /><Dunes y={1150} c="#8a4a24" seed={23} amp={80} drift={30} f={f} /><Dunes y={1330} c="#5a2e14" seed={29} amp={60} />
    <Sand f={f} n={90} y0={600} y1={1500} o={0.7} />
    <Worm x={740} y={1340} s={1.3} f={f} />
    <g transform={`translate(230 ${GY}) scale(2.2)`} opacity={fadeIn(t, 0.4)}><Person x={0} y={0} s={1} f={f} pose="run" mood="shock" {...PAUL} coat="#2f4f7a" /></g>
    <Title t={t} y={430} s={120} c="#ffd23f">SANDWORMS</Title></g>; };
const fremen: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#2a1a10" /><Glow x={CX} y={800} r={800} k="O" o={0.3} /><Dunes y={1280} c="#6a3a20" seed={31} amp={40} /><Sand f={f} n={60} y0={500} y1={1400} />
    {[120, 360, 720, 960].map((x, i) => <g key={x} transform={`translate(${x} ${GY - (i % 2) * 30}) scale(${2.3 + (i % 2) * 0.2})`}><Person x={0} y={0} s={1} f={f + i * 7} pose="stand" mood={i === 1 ? "angry" : "calm"} {...FREMEN} look={i - 2} /></g>)}
    <g transform={`translate(${CX} ${GY}) scale(2.9)`}><Person x={0} y={0} s={1} f={f} pose="stand" mood="smile" {...PAUL} /></g>
    <Title t={t} y={430}>THE FREMEN</Title></g>);
const lisan: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#1a1408" /><Burst f={f} c="#ffd23f" n={20} cy={800} /><Glow x={CX} y={800} r={700} k="Y" o={0.45} /><Dunes y={1400} c="#7a5a2a" seed={37} amp={30} /><Sand f={f} n={80} c="#ffe08a" />
    {[60, 240, 840, 1020].map((x, i) => <g key={x} transform={`translate(${x} ${GY}) scale(2.2)`}><Person x={0} y={0} s={1} f={f + i} pose="stand" arms="up" mood="smile" {...FREMEN} /></g>)}
    <Shockwave x={CX} y={900} t={t} at={0.2} c="#ffe08a" max={560} />
    <g transform={`translate(${CX} ${GY}) scale(3.0)`}><Person x={0} y={0} s={1} f={f} pose="stand" arms="up" mood="calm" {...PAUL} /></g>
    <g transform={`translate(${CX} 400) scale(${pop(t, 0.3, 0.4)})`}><Txt x={0} y={0} s={112} c="#ffd23f" stroke={0.12}>LISAN AL-GAIB</Txt><Txt x={0} y={100} s={54} c="#fff3df" stroke={0.1}>THE CHOSEN ONE</Txt></g></g>);
const twistCard: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#07070c" /><Burst f={f} c="#ff3b3b" n={18} cy={960} /><Glow x={CX} y={960} r={800} k="R" o={0.35} /><Sparks x={CX} y={1300} f={f} n={40} c="#ff6a5a" spread={900} rise={900} />
    <g transform={`translate(${CX} 760) scale(${pop(t, 0.1, 0.45)})`}><Txt x={0} y={0} s={150} c="#fff3df" stroke={0.15}>THE FIRST</Txt><Txt x={0} y={180} s={230} c="#ff4a4a" stroke={0.15}>TWIST</Txt></g></g>);
const walls: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#0d1a24" /><Glow x={CX} y={700} r={900} k="C" o={0.2} />
    <rect x={-300} y={1300} width={W + 600} height={600} fill="#1a2a34" stroke={INK} strokeWidth={6} />
    {[80, 300, 780, 1000].map((x) => <g key={x}><rect x={x - 46} y={500} width={92} height={820} fill="#24404c" stroke={INK} strokeWidth={5} /><path d={`M ${x - 70},500 L ${x},430 L ${x + 70},500 Z`} fill="#2f5260" stroke={INK} strokeWidth={5} /><rect x={x - 26} y={640} width={52} height={70} fill="#2a4a2a" stroke={INK} strokeWidth={3} /></g>)}
    <g opacity={0.3 + 0.3 * fadeIn(t, 0.5)}><path d="M 120,1300 Q 540,520 960,1300" stroke="#7fe6ff" strokeWidth={6} fill="none" /><Hexes x={160} y={520} w={760} h={740} f={f} o={0.9} /></g>
    <Title t={t} y={430}>INSIDE THE WALLS</Title></g>);
const yueh: React.FC<SP> = ({ t, f }) => {
  const k = clamp((t - 0.6) / 1.2), fade = 1 - k;
  return <g><Dark c="#0d1a1a" /><Glow x={820} y={1000} r={600} k={k > 0.5 ? "R" : "C"} o={0.35} />
    <rect x={-300} y={1360} width={W + 600} height={600} fill="#15262a" stroke={INK} strokeWidth={6} />
    <g opacity={fade}><Hexes x={120} y={420} w={860} h={820} f={f} o={0.9} /></g>
    <Shockwave x={CX} y={800} t={t} at={1.2} c="#ff6a5a" max={500} />
    <g transform="translate(860 1120)"><rect x={-90} y={-140} width={180} height={300} fill="#2a3440" stroke={INK} strokeWidth={6} rx={12} /><circle cx={0} cy={-80} r={24} fill={k > 0.5 ? "#ff3b3b" : "#35c97a"} stroke={INK} strokeWidth={4} /><rect x={-14} y={-20} width={28} height={110} fill="#c9a24a" stroke={INK} strokeWidth={3} transform={`rotate(${-40 + 80 * k} 0 60)`} /></g>
    <g transform={`translate(330 ${GY}) scale(2.8)`}><Person x={0} y={0} s={1} f={f} pose="stand" arms="carry" mood="sad" {...YUEH} /></g>
    <Stamp x={CX} y={760} t={t} at={0.9} c="#ff4a4a" rot={-5} s={96} w={860}>SHIELDS DOWN</Stamp></g>; };
const sardaukar: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#2a0a0a" /><Glow x={CX} y={700} r={800} k="R" o={0.3} /><Dunes y={1380} c="#4a1a1a" seed={41} amp={30} /><Sand f={f} n={60} c="#ff9a8a" o={0.4} />
    <Banner x={150} y={560} w={200} h={320} c="#4a1414" label="H" lc="#ffd23f" sway={3} f={f} />
    {[0, 1, 2, 3, 4].map((i) => <g key={i} opacity={fadeIn(t, i * 0.15, 0.3)} transform={`translate(${170 + i * 185} ${GY}) scale(2.2)`}><Person x={0} y={0} s={1} f={f + i * 4} pose="walk" mood={i === 2 ? "angry" : "calm"} {...SARD} /></g>)}
    <Stamp x={CX} y={860} t={t} at={0.5} c="#ff4a4a" rot={-3} s={80} w={980}>HARKONNENS + EMPEROR</Stamp>
    <Title t={t} y={430} c="#ffd23f" s={70}>THE SARDAUKAR</Title></g>);
const tooth: React.FC<SP> = ({ t, f }) => {
  const gas = fadeIn(t, 1.0, 0.6);
  return <g><Dark c="#0a140a" /><Glow x={CX} y={1000} r={800} k="G" o={0.25 * gas} />
    <g opacity={gas}>{[0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx={480 + i * 30} cy={1040 - i * 40 + Math.sin((f + i * 9) / 12) * 14} rx={220 + i * 40} ry={180 + i * 20} fill="#7dffb0" opacity={0.16} />)}</g>
    <Haze y={1200} f={f} c="#7dffb0" o={0.1 * gas} />
    <g transform={`translate(230 ${GY}) scale(2.8)`}><Person x={0} y={0} s={1} f={f} pose="stand" mood="shock" {...LETO} /></g>
    <g transform={`translate(860 ${GY}) scale(2.8)`}><Person x={0} y={0} s={1} f={f + 3} pose="stand" arms="carry" mood="sad" {...YUEH} /></g>
    <Title t={t} y={430} c="#7dffb0">THE POISON TOOTH</Title></g>; };
const fall: React.FC<SP> = ({ t, f }) => {
  const [dx, dy] = shake(t, 1.2, 12);
  return <g transform={`translate(${dx} ${dy})`}><Dark c="#080606" /><Glow x={820} y={800} r={700} k="R" o={0.3} /><Dunes y={1400} c="#241414" seed={47} amp={30} />
    <path d="M 120,300 L 380,300 L 380,760 L 250,680 L 120,760 Z" fill="#2f4f7a" stroke={INK} strokeWidth={6} opacity={0.85} transform={`rotate(${Math.sin(f / 30) * 2} 250 300)`} />
    <g transform={`translate(260 ${GY}) scale(2.2)`}><Person x={0} y={0} s={1} f={f} pose="lie" mood="sad" closed {...LETO} /></g>
    <g transform={`translate(800 ${GY}) scale(${3.3})`}><Person x={0} y={0} s={1} f={f} pose="stand" mood="angry" arms="fists" {...BARON} /></g>
    <Stamp x={CX} y={560} t={t} at={0.7} c="#ff4a4a" rot={-4} s={84} w={980}>HOUSE ATREIDES FALLS</Stamp></g>; };

/* ============================ 3 — ESCAPE ============================ */
const execution: React.FC<SP> = ({ t, d, f }) => {
  const x = -200 + 1480 * ease(clamp(t / d));
  return <g><Sky top="#2a1a30" bot="#e0885a" id="gExe" /><Sun x={CX} y={960} r={190} f={f} c="#ffe0a0" /><Dunes y={1180} c="#a8612e" seed={53} amp={90} /><Dunes y={1330} c="#6a3a20" seed={59} amp={60} />
    <Shockwave x={x} y={600} t={t} at={0.1} c="#ffe0a0" max={300} />
    <g transform={`translate(${x} ${640 + Math.sin(f / 20) * 14})`}><Ornithopter x={0} y={0} s={1.5} f={f} /></g>
    <g transform={`translate(${x - 70} ${700 + Math.sin(f / 20) * 14}) scale(0.9)`}><Person x={0} y={0} s={1} f={f} pose="stand" mood="sad" {...PAUL} /></g>
    <g transform={`translate(${x + 70} ${700 + Math.sin(f / 20) * 14}) scale(0.9)`}><Person x={0} y={0} s={1} f={f + 4} pose="stand" mood="shock" {...JESS} /></g>
    <Sand f={f} n={80} y0={900} y1={1500} o={0.6} dir={-1} />
    <Title t={t} y={430} s={58}>FLOWN INTO THE DESERT TO DIE</Title></g>; };
const voice: React.FC<SP> = ({ t, f }) => {
  const down = t > 0.8, [dx, dy] = shake(t, 0.9, 8);
  return <g transform={`translate(${dx} ${dy})`}><Dark c="#1a0f08" /><Glow x={CX} y={900} r={800} k="O" o={0.3} /><Dunes y={1400} c="#4a2a18" seed={61} amp={30} />
    <Rings x={CX} y={840} f={f} n={4} />
    <g transform={`translate(${CX} ${GY}) scale(2.8)`}><Person x={0} y={0} s={1} f={f} pose="stand" mood="angry" {...JESS} /></g>
    <g transform={`translate(190 ${GY}) scale(2.2)`}><Person x={0} y={0} s={1} f={f} pose={down ? "fall" : "stand"} ang={down ? -80 * ease(clamp((t - 0.8) / 0.5)) : 0} mood="shock" closed={t > 1.2} {...SARD} /></g>
    <g transform={`translate(890 ${GY}) scale(2.2)`}><Person x={0} y={0} s={1} f={f} pose={t > 0.95 ? "fall" : "stand"} ang={t > 0.95 ? 80 * ease(clamp((t - 0.95) / 0.5)) : 0} mood="shock" closed={t > 1.3} {...SARD} /></g>
    <Title t={t} y={430}>THE VOICE</Title></g>; };

/* ============================ 4 — THE ENDING ============================ */
const spiceInhale: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#1a0a04" /><Glow x={CX} y={800} r={900} k="O" o={0.45} /><Spice f={f} x={CX} y={800} n={50} r={620} conv={clamp(t / 2)} />
    <Rays x={CX} y={800} f={f} c="#ffb15a" o={0.07} />
    <g transform={`translate(${CX} ${GY}) scale(3.2)`}><Person x={0} y={0} s={1} f={f} pose="stand" mood="shock" closed={Math.floor(f / 40) % 4 === 0} {...PAUL} /></g>
    {[0, 1, 2].map((i) => <ellipse key={i} cx={CX} cy={560} rx={220 + ((f * 4 + i * 60) % 320)} ry={60 + ((f * 4 + i * 60) % 320) * 0.2} fill="none" stroke="#ffb15a" strokeWidth={4} opacity={0.5 * (1 - ((f * 4 + i * 60) % 320) / 320)} />)}
    <Title t={t} y={430} c="#ffb15a">SPICE AWAKENING</Title></g>);
const realTwist: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#050508" /><Burst f={f} c="#ff3b3b" n={18} cy={900} /><Glow x={CX} y={900} r={800} k="R" o={0.3} /><Sparks x={CX} y={1100} f={f} n={30} c="#ff6a5a" spread={900} rise={700} />
    <g transform={`translate(${CX} 760) scale(${pop(t, 0.1, 0.45)})`}><Txt x={0} y={0} s={130} c="#fff3df" stroke={0.15}>THE REAL TWIST</Txt></g>
    <Stamp x={CX} y={960} t={t} at={0.9} c="#ff4a4a" rot={-5} s={100} w={980}>NOT A CLASSIC HERO</Stamp></g>);
const planted: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#1a1424" /><Glow x={CX} y={700} r={800} k="B" o={0.25} /><Dunes y={1380} c="#3a2a40" seed={67} amp={30} /><Sand f={f} n={40} c="#c8b0ff" o={0.4} />
    <g transform={`translate(${CX - 130} 720) scale(${pop(t, 0.2, 0.4)})`}><Paper x={0} y={0} w={560} h={460} rot={-2}><Txt x={0} y={-150} s={60} c="#3a2418" stroke={0}>LEGENDS</Txt>{[-90, -40, 10, 60, 110].map((yy) => <rect key={yy} x={-210} y={yy} width={420} height={10} fill="#8a6a4a" />)}</Paper></g>
    <g transform={`translate(860 ${GY}) scale(2.7)`}><Person x={0} y={0} s={1} f={f} pose="stand" mood="smile" {...JESS} /></g>
    <g transform={`translate(190 ${GY}) scale(2.5)`}><Person x={0} y={0} s={1} f={f + 3} pose="stand" mood="calm" closed {...BENE} /></g>
    <Title t={t} y={430} s={70}>THE PROPHECY WAS PLANTED</Title></g>);
const holyWar: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#1a0808" /><Glow x={CX} y={500} r={1000} k="R" o={0.4} /><Dunes y={1380} c="#4a1a14" seed={71} amp={30} />
    <g opacity={fadeIn(t, 0.2)}><Glow x={CX} y={640} r={300} k="O" o={0.6} /><g transform={`translate(${CX} 880) scale(1.8)`}><Person x={0} y={0} s={1} f={f} pose="stand" arms="up" mood="calm" {...PAUL} /></g></g>
    {[90, 330, 750, 990].map((x, i) => <g key={x}>
      <g transform={`translate(${x} ${GY}) scale(2.0)`}><Person x={0} y={0} s={1} f={f + i * 5} pose="walk" mood="angry" arms="fists" {...FREMEN} /></g>
      <rect x={x + 60} y={900} width={6} height={380} fill="#2a1a10" /><path d={`M ${x + 66},900 L ${x + 150},${930 + Math.sin(f / 8 + i) * 8} L ${x + 66},960 Z`} fill="#ff3b3b" stroke={INK} strokeWidth={3} />
    </g>)}
    <Haze y={1150} f={f} c="#ff8a6a" o={0.08} />
    <Title t={t} y={430} s={70} c="#ff8a6a">A HOLY WAR IN HIS NAME</Title></g>);
const duel: React.FC<SP> = ({ t, d, f }) => {
  const killed = t > d * 0.6, k = ease(clamp((t - d * 0.6) / 0.5)), [dx, dy] = shake(t, d * 0.6, 10);
  return <g transform={`translate(${dx} ${dy})`}><Dark c="#1a1208" /><Glow x={CX} y={900} r={820} k="O" o={0.3} /><Dunes y={1420} c="#7a5a2a" seed={73} amp={20} />
    <ellipse cx={CX} cy={GY + 30} rx={460} ry={100} fill="#c8a060" stroke={INK} strokeWidth={6} />
    <Sand f={f} n={60} c="#ffd27a" o={0.6} />
    <g transform={`translate(330 ${GY}) scale(2.8)`}><Person x={0} y={0} s={1} f={f} pose={t > 1.5 && !killed ? "run" : "stand"} mood="angry" arms="fists" {...PAUL} /></g>
    <g transform={`translate(750 ${GY}) scale(2.8)`}><Person x={0} y={0} s={1} f={f + 6} pose={killed ? "fall" : "stand"} ang={killed ? 90 * k : 0} flip mood={killed ? "shock" : "angry"} closed={killed} arms="fists" {...JAMIS} /></g>
    <g transform={`translate(${CX} ${GY - 40}) scale(2.2)`}><Person x={0} y={0} s={1} f={f} pose="stand" mood="calm" {...STILGAR} /></g>
    {t > 1.2 && <Shockwave x={540} y={1000} t={t} at={1.2} c="#ffe0a0" max={420} />}
    {t > 1.2 && <Sparks x={CX} y={1000} f={f} n={20} c="#ffe08a" spread={300} rise={200} />}
    <Title t={t} y={430} c="#ffd23f">THE RITUAL DUEL</Title></g>; };
const walkAway: React.FC<SP> = ({ t, d, f }) => {
  const k = ease(clamp(t / d));
  return <g><Sky top="#3a2010" bot="#f0a060" id="gWalk" /><Sun x={CX} y={620} r={150} f={f} c="#fff0c0" /><Haze y={1000} f={f} o={0.1} /><Dunes y={1180} c="#b06a34" seed={79} amp={90} /><Dunes y={1340} c="#6a3a20" seed={83} amp={50} /><Sand f={f} n={70} y0={700} y1={1500} o={0.5} />
    <g transform={`translate(${CX} ${1300 - k * 260}) scale(${2.9 - k * 0.9})`}><Person x={0} y={0} s={1} f={f} pose="walk" mood="calm" {...PAUL} /></g>
    {[0, 1, 2].map((i) => <g key={i} transform={`translate(${200 + i * 170 + k * 60} ${1330 - k * 220 - i * 30}) scale(${2.0 - k * 0.6})`}><Person x={0} y={0} s={1} f={f + i * 6} pose="walk" mood="calm" {...FREMEN} /></g>)}
    <Title t={t} y={430}>THE PATH</Title></g>; };
const endCard: React.FC<SP> = ({ t, f }) => (
  <g><Dark c="#0a0d16" /><Burst f={f} c="#ff8a5a" n={18} cy={900} /><Glow x={CX} y={900} r={900} k="R" o={0.45} />
    <g transform={`translate(${CX} 760) scale(${pop(t, 0.1, 0.4)})`}><Txt x={0} y={0} s={120} c="#fff3df">LIKE, SHARE</Txt><Txt x={0} y={130} s={120} c="#ffd23f">&amp; FOLLOW</Txt></g>
    <g opacity={fadeIn(t, 0.9)}><Txt x={CX} y={1080} s={44} c="#e8d8ff" stroke={0.1} sp={4}>FAN RECAP · ORIGINAL ILLUSTRATIONS</Txt><Txt x={CX} y={1150} s={64} c="#ff6a5a" stroke={0.1} sp={6}>OUTTAFRAME</Txt></g></g>);
const thumbArt: React.FC<SP> = ({ t, f }) => (
  <g><Sky top="#2a1408" bot="#c8703a" id="gThumb" /><Sun x={760} y={900} r={220} f={f} c="#fff0c0" /><Dunes y={1500} c="#7a4220" seed={89} amp={90} />
    <rect x={-300} y={0} width={W + 600} height={H} fill="#000" opacity={0.25} />
    <g transform="translate(560 1860) scale(3.4)"><Person x={0} y={0} s={1} f={f} pose="stand" mood="angry" arms="fists" {...PAUL} /></g>
    <g transform="translate(70 430)"><Txt x={0} y={0} s={190} a="start" c="#fff3df" stroke={0.2}>THE REAL</Txt><Txt x={0} y={190} s={230} a="start" c="#ff4a4a" stroke={0.2}>TWIST</Txt></g>
    <g transform="translate(70 720)"><Txt x={0} y={0} s={96} a="start" c="#ffd23f" stroke={0.2}>PAUL ISN’T THE HERO</Txt></g>
    <g transform="translate(70 1000)"><rect x={0} y={-70} width={620} height={100} fill="#ffd23f" stroke={INK} strokeWidth={8} /><Txt x={310} y={0} s={64} c="#10131f" stroke={0}>DUNE · 3:48 RECAP</Txt></g>
    <g transform="translate(70 170)"><Txt x={0} y={0} s={56} a="start" c="#fff3df">OUTTAFRAME</Txt></g></g>);

export const SCENES: Record<string, React.FC<SP>> = {
  brand, subscribe, spice, arrakis, harkonnen, emperor, leto, bene, dreams,
  sandworm, fremen, lisan, twistCard, walls, yueh, sardaukar, tooth, fall,
  execution, voice,
  spiceInhale, realTwist, planted, holyWar, duel, walkAway, endCard, thumbArt,
};

export const SHOTS: Shot[] = [
  { id: "brand", at: [0, 0], center: true },
  { id: "subscribe", at: [0, 1], center: true },
  { id: "spice", at: [1, 0], tag: { k: "PLOT", t: "THE GALACTIC EMPIRE" } },
  { id: "arrakis", at: [1, 1], tag: { k: "PLOT", t: "PLANET ARRAKIS" } },
  { id: "harkonnen", at: [1, 2], tag: { k: "PLOT", t: "HOUSE HARKONNEN" } },
  { id: "emperor", at: [1, 3], tag: { k: "PLOT", t: "THE PADISHAH EMPEROR" } },
  { id: "leto", at: [1, 4], tag: { k: "PLOT", t: "DUKE LETO ATREIDES" } },
  { id: "bene", at: [1, 5], tag: { k: "CANON", t: "BENE GESSERIT BREEDING" } },
  { id: "dreams", at: [1, 6], tag: { k: "CANON", t: "PAUL’S DREAMS OF CHANI" } },
  { id: "sandworm", at: [2, 0], tag: { k: "PLOT", t: "LETHAL SANDWORMS" } },
  { id: "fremen", at: [2, 1], tag: { k: "PLOT", t: "THE FREMEN" } },
  { id: "lisan", at: [2, 2], tag: { k: "CANON", t: "THE FREMEN PROPHECY" } },
  { id: "twistCard", at: [2, 3], tag: { k: "SPOILER", t: "THE FIRST TWIST" } },
  { id: "walls", at: [2, 4], tag: { k: "SPOILER", t: "FROM INSIDE THE WALLS" } },
  { id: "yueh", at: [2, 5], tag: { k: "SPOILER", t: "DR. WELLINGTON YUEH" } },
  { id: "sardaukar", at: [2, 6], tag: { k: "PLOT", t: "THE SARDAUKAR" } },
  { id: "tooth", at: [2, 8], tag: { k: "SPOILER", t: "THE FAKE TOOTH" } },
  { id: "fall", at: [2, 9], tag: { k: "SPOILER", t: "HOUSE ATREIDES FALLS" } },
  { id: "execution", at: [3, 0], tag: { k: "PLOT", t: "THE DESERT EXECUTION" } },
  { id: "voice", at: [3, 1], tag: { k: "CANON", t: "THE BENE GESSERIT VOICE" } },
  { id: "spiceInhale", at: [4, 0], tag: { k: "SPOILER", t: "SPICE AWAKENING" } },
  { id: "realTwist", at: [4, 1], tag: { k: "SPOILER", t: "THE REAL TWIST" } },
  { id: "planted", at: [4, 2], tag: { k: "SPOILER", t: "THE PROPHECY WAS FAKE" } },
  { id: "holyWar", at: [4, 3], tag: { k: "SPOILER", t: "A FANATICAL HOLY WAR" } },
  { id: "duel", at: [4, 4], tag: { k: "SPOILER", t: "JAMIS" } },
  { id: "walkAway", at: [4, 5], tag: { k: "SPOILER", t: "THE PATH" } },
  { id: "endCard", at: [4, 5], end: true, center: true },
];
