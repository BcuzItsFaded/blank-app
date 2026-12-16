import React from "react";
import { W, H, INK, clamp, lerp, ease, rand, Glow, Txt, Stars, Pines, Person, Paper } from "./art";

export type SP = { t: number; d: number; f: number };
export type Shot = { id: string; at: [number, number]; tag?: { k: "PLOT" | "CANON" | "SPOILER" | "FILM"; t: string }; center?: boolean; end?: boolean };
const G: React.FC<{ children?: React.ReactNode }> = ({ children }) => <g>{children}</g>;
const pop = (t: number, at: number, dur = 0.35) => { const p = clamp((t - at) / dur); return p <= 0 ? 0 : p < 1 ? 1 + 0.18 * Math.sin(p * Math.PI) - (1 - p) * 0.4 : 1; };
const fadeIn = (t: number, at: number, dur = 0.4) => clamp((t - at) / dur);
const CX = 540;
const Dark: React.FC<{ c?: string }> = ({ c = "#080b18" }) => <rect x={-60} y={-60} width={W + 120} height={H + 120} fill={c} />;
const Flash: React.FC<{ t: number; at: number; c?: string }> = ({ t, at, c = "#fff" }) => { const k = t - at; return k > 0 && k < 0.5 ? <rect width={W} height={H} fill={c} opacity={0.85 * (1 - k / 0.5)} /> : null; };
const Burst: React.FC<{ f: number; n?: number; y?: number }> = ({ f, n = 24, y = 760 }) => (
  <g transform={`translate(${CX} ${y})`}>{Array.from({ length: n }, (_, i) => <path key={i} d={`M 0,0 L ${Math.cos((i / n) * 6.283 + f / 160) * 2400},${Math.sin((i / n) * 6.283 + f / 160) * 2400} L ${Math.cos(((i + 0.5) / n) * 6.283 + f / 160) * 2400},${Math.sin(((i + 0.5) / n) * 6.283 + f / 160) * 2400} Z`} fill={i % 2 ? "#3b0f14" : "#1a0b12"} />)}</g>
);
const VDefs: React.FC = () => (
  <defs>
    {([["gDusk", ["#2b1b4a", "#8a2f6a", "#ff9a5a"]], ["gNight", ["#050818", "#14224a", "#2a3a6a"]], ["gCap", ["#3a1a5a", "#c0508a", "#ffc9a0"]], ["gArena", ["#4ac0ff", "#a8f0d8", "#f4ffd0"]], ["gFire", ["#1a0808", "#7a1a08", "#ff8a2a"]], ["gDawn", ["#1b1a3a", "#d0607a", "#ffd27a"]], ["gMetal", ["#e4e9f2", "#9aa2b4", "#5a6278"]], ["gGrey", ["#1a1c24", "#34363f", "#4a4a52"]], ["gToxic", ["#0a2a14", "#1e5a2a", "#7aff7a"]]] as [string, string[]][]).map(([id, c]) => (
      <linearGradient key={id} id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c[0]} /><stop offset="0.6" stopColor={c[1]} /><stop offset="1" stopColor={c[2]} /></linearGradient>
    ))}
  </defs>
);
const Bg: React.FC<{ k: string; f?: number; stars?: boolean }> = ({ k, f = 0, stars }) => <g><VDefs /><rect x={-60} y={-60} width={W + 120} height={H + 120} fill={`url(#${k})`} />{stars && <Stars f={f} n={70} h={900} seed={7} />}</g>;
const TopTitle: React.FC<{ t: number; at?: number; s?: number; c?: string; y?: number; children: React.ReactNode }> = ({ t, at = 0.2, s = 84, c = "#fff3df", y = 400, children }) => (
  <g transform={`translate(${CX} ${y}) scale(${pop(t, at, 0.4)})`}><Txt x={0} y={0} s={s} c={c} w={700}>{children}</Txt></g>
);
const Tag: React.FC<{ x: number; y: number; t: number; at: number; children: React.ReactNode; c?: string; fg?: string; s?: number; w?: number }> = ({ x, y, t, at, children, c = "#ffd23f", fg = "#10131f", s = 44, w = 520 }) => (
  <g transform={`translate(${x} ${y}) scale(${pop(t, at, 0.35)})`}><rect x={-w / 2} y={-s * 0.8} width={w} height={s * 1.45} rx={8} fill={c} stroke={INK} strokeWidth={5} /><Txt x={0} y={s * 0.3} s={s} c={fg} stroke={0} sp={2}>{children}</Txt></g>
);

/* ---- fx helpers (shared) ---- */
const Dust: React.FC<{ f: number; n?: number; seed?: number; c?: string; y0?: number; y1?: number; sp?: number; o?: number }> = ({ f, n = 40, seed = 3, c = "#ffe2b0", y0 = 0, y1 = H, sp = 1, o = 0.6 }) => {
  const r = rand(seed);
  return <g>{Array.from({ length: n }, (_, i) => { const bx = r() * (W + 200), by = y0 + r() * (y1 - y0), v = 0.3 + r() * 0.9, sz = 1.5 + r() * 3.5, ph = r() * 100;
    const x = ((bx + f * v * sp) % (W + 200)) - 100, y = by + Math.sin((f + ph) / (25 + i % 7)) * 14;
    return <circle key={i} cx={x} cy={y} r={sz} fill={c} opacity={o * (0.4 + 0.6 * Math.abs(Math.sin((f + ph) / 30)))} />; })}</g>;
};
const Sparks: React.FC<{ x: number; y: number; f: number; n?: number; c?: string; spread?: number; rise?: number; seed?: number }> = ({ x, y, f, n = 30, c = "#ffd27a", spread = 300, rise = 400, seed = 5 }) => {
  const r = rand(seed);
  return <g>{Array.from({ length: n }, (_, i) => { const P = 50 + r() * 60, k = ((f + r() * P) % P) / P, a = (r() - 0.5) * 2, sz = 2 + r() * 4;
    return <circle key={i} cx={x + a * spread * k + Math.sin(f / 7 + i) * 8} cy={y - rise * k} r={sz * (1 - k * 0.6)} fill={c} opacity={Math.sin(k * Math.PI)} />; })}</g>;
};
const Rays: React.FC<{ x: number; y: number; f: number; c?: string; o?: number; n?: number; len?: number }> = ({ x, y, f, c = "#ffe8b0", o = 0.15, n = 14, len = 1400 }) => (
  <g transform={`translate(${x} ${y}) rotate(${f / 8})`}>{Array.from({ length: n }, (_, i) => <path key={i} d={`M 0,0 L ${-len * 0.06},${-len} L ${len * 0.06},${-len} Z`} fill={c} opacity={o * (0.6 + 0.4 * Math.sin(f / 20 + i * 1.7))} transform={`rotate(${(i * 360) / n})`} />)}</g>
);
const Shadow: React.FC<{ x: number; y: number; w?: number; o?: number }> = ({ x, y, w = 60, o = 0.35 }) => <ellipse cx={x} cy={y} rx={w} ry={w * 0.18} fill="#000" opacity={o} />;
const Shake = (t: number, at: number, amp = 14) => { const k = t - at; return k > 0 && k < 0.35 ? Math.sin(k * 90) * amp * (1 - k / 0.35) : 0; };

const Stamp: React.FC<{ x: number; y: number; t: number; at: number; c?: string; rot?: number; s?: number; children: React.ReactNode; w?: number }> = ({ x, y, t, at, c = "#ff4a4a", rot = -8, s = 70, children, w = 620 }) => {
  const k = clamp((t - at) / 0.3), sc = k <= 0 ? 0 : 1 + 0.8 * (1 - ease(k));
  const kk = t - at - 0.3;
  return k <= 0 ? null : (
    <g transform={`translate(${x + Shake(t, at + 0.3, 10)} ${y}) rotate(${rot}) scale(${sc})`} opacity={Math.min(1, k * 2)}>
      {kk > 0 && kk < 0.8 && <ellipse rx={w * 0.5 + kk * 300} ry={s * 0.9 + kk * 120} fill="none" stroke={c} strokeWidth={6} opacity={0.5 * (1 - kk / 0.8)} />}
      <rect x={-w / 2} y={-s * 0.85} width={w} height={s * 1.5} rx={10} fill="none" stroke={c} strokeWidth={9} />
      <Txt x={0} y={s * 0.32} s={s} c={c} stroke={0.08} sp={4}>{children}</Txt>
    </g>
  );
};
const Badge: React.FC<{ x: number; y: number; t: number; at: number; children: React.ReactNode; w?: number; c?: string }> = ({ x, y, t, at, children, w = 560, c = "#ffd23f" }) => (
  <g transform={`translate(${x} ${y}) scale(${pop(t, at, 0.4)})`}><rect x={-w / 2} y={-50} width={w} height={90} fill={c} stroke={INK} strokeWidth={6} /><Txt x={0} y={20} s={54} c="#10131f" stroke={0} sp={3}>{children}</Txt></g>
);


/* ============================ HUNGER GAMES ART (vertical 1080×1920) ============================ */
const Crowd: React.FC<{ f: number; y: number; n?: number; seed?: number; s?: number; x0?: number; x1?: number; dim?: number }> = ({ f, y, n = 8, seed = 4, s = 1.1, x0 = 60, x1 = 1020, dim = 0 }) => {
  const r = rand(seed), cols = ["#b83a3a", "#3a6ab8", "#3aa86a", "#e0a02a", "#8a5ab8", "#c8c8d0", "#d86a3a"];
  return <g>{Array.from({ length: n }, (_, i) => { const x = x0 + ((x1 - x0) * (i + 0.5)) / n + (r() - 0.5) * 30, ss = s * (0.9 + r() * 0.25);
    return <g key={i}><Person x={x} y={y + (i % 2) * 26} s={ss} f={f + i * 7} pose="stand" mood={(["calm", "sad", "shock", "calm", "angry"] as const)[Math.floor(r() * 5)]} shirt={cols[Math.floor(r() * cols.length)]} pants="#2a2f45" look={Math.round((r() - 0.5) * 4)} />{dim > 0 && <rect x={x - 40 * ss} y={y + (i % 2) * 26 - 200 * ss} width={80 * ss} height={204 * ss} fill="#000" opacity={dim} />}</g>; })}</g>;
};
const CapSkyline: React.FC<{ y: number; f: number; seed?: number; o?: number }> = ({ y, f, seed = 3, o = 1 }) => {
  const r = rand(seed), cols = ["#7a2a8a", "#b8407a", "#e06a8a", "#4a2a7a", "#d89a4a", "#5a3a9a"];
  let x = -20; const items: React.ReactNode[] = []; let i = 0;
  while (x < W + 40) {
    const w = 90 + r() * 90, h = 220 + r() * 420, c = cols[i % cols.length], spire = r() < 0.5;
    items.push(<g key={i} transform={`translate(${x} ${y})`}>
      <rect x={0} y={-h} width={w} height={h} fill={c} stroke={INK} strokeWidth={4} />
      <path d={`M 0,${-h} Q ${w / 2},${-h - 60} ${w},${-h}`} fill={c} stroke={INK} strokeWidth={4} />
      {spire && <path d={`M ${w / 2},${-h - 40} V ${-h - 120}`} stroke="#ffd27a" strokeWidth={5} />}
      {Array.from({ length: Math.floor(h / 46) }, (_, j) => <rect key={j} x={14 + (j % 2) * 8} y={-h + 20 + j * 46} width={w - 36} height={14} fill="#ffe9a8" opacity={0.25 + 0.5 * Math.abs(Math.sin((f + i * 31 + j * 17) / 40))} />)}
      <path d={`M 4,${-h + 6} V 0`} stroke="#fff" strokeWidth={4} opacity={0.18} /></g>);
    x += w - 6; i++;
  }
  return <g opacity={o}>{items}</g>;
};
const Shacks: React.FC<{ y: number; seed?: number; f?: number }> = ({ y, seed = 2, f = 0 }) => {
  const r = rand(seed); let x = -30; const out: React.ReactNode[] = []; let i = 0;
  while (x < W + 40) {
    const w = 120 + r() * 80, h = 90 + r() * 90;
    out.push(<g key={i} transform={`translate(${x} ${y})`}><rect x={0} y={-h} width={w} height={h} fill={i % 2 ? "#3a3530" : "#2c2a28"} stroke={INK} strokeWidth={4} /><path d={`M -10,${-h} L ${w / 2},${-h - 50} L ${w + 10},${-h} Z`} fill="#201c1a" stroke={INK} strokeWidth={4} /><rect x={w * 0.35} y={-h * 0.5} width={w * 0.28} height={h * 0.5} fill="#15110e" /><rect x={w * 0.1} y={-h * 0.8} width={22} height={22} fill="#e8b04a" opacity={0.35 + 0.3 * Math.sin((f + i * 20) / 25)} /></g>);
    x += w + 10 + r() * 20; i++;
  }
  return <g>{out}</g>;
};
const Peacekeeper: React.FC<{ x: number; y: number; s?: number; f?: number; flip?: boolean; pose?: "stand" | "walk" | "run" }> = ({ x, y, s = 1.6, f = 0, flip, pose = "stand" }) => (
  <g><Person x={x} y={y} s={s} f={f} flip={flip} pose={pose} shirt="#e8eaf0" pants="#d0d4dc" hat="#e8eaf0" mood="angry" /><g transform={`translate(${x} ${y - 158 * s}) scale(${s})`}><rect x={-16} y={-14} width={32} height={9} fill="#2a2f45" opacity={0.8} /></g></g>
);
const Chariot: React.FC<{ x: number; y: number; s?: number; f: number; tilt?: number; gallop?: number; body?: string; rider?: string }> = ({ x, y, s = 1, f, tilt = 0, gallop = 1, body = "#d8a82a", rider = "#b83a3a" }) => {
  const ph = (f / 3) * gallop;
  const horse = (ox: number, c: string) => <g transform={`translate(${ox} 0)`}>
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${-50 + i * 34},-70 L ${-50 + i * 34 + Math.sin(ph + i * 1.7) * 30},-6`} stroke={INK} strokeWidth={15} strokeLinecap="round" />)}
    {[0, 1, 2, 3].map((i) => <path key={`l${i}`} d={`M ${-50 + i * 34},-70 L ${-50 + i * 34 + Math.sin(ph + i * 1.7) * 30},-6`} stroke={c} strokeWidth={9} strokeLinecap="round" />)}
    <ellipse cx={0} cy={-90} rx={86} ry={42} fill={c} stroke={INK} strokeWidth={5} />
    <path d="M 60,-100 L 104,-170 L 132,-158 L 96,-84 Z" fill={c} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <ellipse cx={128} cy={-160} rx={30} ry={18} fill={c} stroke={INK} strokeWidth={5} transform="rotate(-20 128 -160)" /><circle cx={122} cy={-166} r={4} fill={INK} />
    <path d="M 70,-120 L 100,-176" stroke="#1a1214" strokeWidth={9} strokeLinecap="round" /><path d="M -84,-92 Q -120,-84 -116,-52" stroke="#1a1214" strokeWidth={8} fill="none" strokeLinecap="round" />
  </g>;
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`}>
      <ellipse cx={-30} cy={4} rx={210} ry={14} fill="#000" opacity={0.35} />
      {horse(120, "#f2ece0")}{horse(240, "#d8d2c4")}
      <path d="M 140,-96 L 20,-70" stroke="#c8a040" strokeWidth={6} />
      <g transform="translate(-60 0)">
        <path d="M -70,-90 H 70 Q 80,-60 54,-40 H -54 Q -80,-60 -70,-90 Z" fill={body} stroke={INK} strokeWidth={6} /><path d="M -60,-82 H 60" stroke="#fff" strokeWidth={4} opacity={0.4} />
        <g transform={`translate(0 -40) rotate(${f * 14 * gallop})`}><circle r={44} fill="none" stroke={INK} strokeWidth={14} /><circle r={44} fill="none" stroke="#6a4a2a" strokeWidth={8} />{[0, 60, 120].map((a) => <path key={a} d="M -44,0 H 44" stroke={INK} strokeWidth={5} transform={`rotate(${a})`} />)}</g>
        <Person x={0} y={-84} s={1.25} f={f} shirt={rider} pants="#2a2f45" arms={gallop > 0.5 ? "wave" : "down"} mood={gallop > 0.5 ? "smile" : "shock"} />
      </g>
    </g>
  );
};
const SnowFig: React.FC<{ x: number; y: number; s?: number; f?: number; glare?: number; clap?: boolean; smirk?: boolean }> = ({ x, y, s = 1, f = 0, glare = 0, clap = false, smirk = false }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -62,0 V -140 Q -62,-190 -30,-200 H 30 Q 62,-190 62,-140 V 0 Z" fill="#1a1a24" stroke={INK} strokeWidth={5} />
    <path d="M -18,-200 L 0,-150 L 18,-200 Z" fill="#f0ece0" stroke={INK} strokeWidth={3} /><path d="M 0,-196 V -120" stroke="#8a1a2a" strokeWidth={9} />
    <g transform="translate(30 -150)"><circle r={11} fill="#d8223a" stroke={INK} strokeWidth={3} /><path d="M -5,-3 q 5,-8 10,0 M -6,4 q 6,6 12,0" stroke="#7a0a1a" strokeWidth={2} fill="none" /></g>
    <rect x={-12} y={-214} width={24} height={16} fill="#e8d8c8" />
    <ellipse cx={0} cy={-250} rx={42} ry={50} fill="#eadfd0" stroke={INK} strokeWidth={5} />
    <path d="M -46,-250 Q -50,-306 0,-306 Q 50,-306 46,-250 Q 36,-282 0,-280 Q -36,-282 -46,-250 Z" fill="#f6f6f6" stroke={INK} strokeWidth={4} />
    <path d="M -24,-258 l 16,6 M 24,-258 l -16,6" stroke={INK} strokeWidth={4} strokeLinecap="round" />
    <circle cx={-15} cy={-248} r={4} fill={INK} /><circle cx={15} cy={-248} r={4} fill={INK} />
    {smirk ? <path d="M -16,-228 q 14,4 26,-6" stroke="#7a3a3a" strokeWidth={4} fill="none" strokeLinecap="round" /> : <path d="M -14,-226 q 14,-6 28,0" stroke="#7a3a3a" strokeWidth={4} fill="none" strokeLinecap="round" />}
    {clap && (() => { const c = Math.abs(Math.sin(f / 3.4)), hx = 10 + c * 34; return <g>
      <path d={`M -56,-178 Q -64,-130 ${-hx},-140`} stroke={INK} strokeWidth={26} fill="none" strokeLinecap="round" /><path d={`M 56,-178 Q 64,-130 ${hx},-140`} stroke={INK} strokeWidth={26} fill="none" strokeLinecap="round" />
      <path d={`M -56,-178 Q -64,-130 ${-hx},-140`} stroke="#1a1a24" strokeWidth={18} fill="none" strokeLinecap="round" /><path d={`M 56,-178 Q 64,-130 ${hx},-140`} stroke="#1a1a24" strokeWidth={18} fill="none" strokeLinecap="round" />
      <ellipse cx={-hx} cy={-142} rx={13} ry={17} fill="#f6f6f2" stroke={INK} strokeWidth={4} /><ellipse cx={hx} cy={-142} rx={13} ry={17} fill="#f6f6f2" stroke={INK} strokeWidth={4} />
      {c < 0.25 && <g stroke="#ffd23f" strokeWidth={6} strokeLinecap="round"><path d="M 0,-172 V -200 M -26,-166 L -42,-186 M 26,-166 L 42,-186" /></g>}
    </g>; })()}
    {glare > 0 && <g opacity={glare}><Glow x={-15} y={-248} r={40} k="R" o={0.6} /><Glow x={15} y={-248} r={40} k="R" o={0.6} /></g>}
  </g>
);
const Balcony: React.FC<{ x: number; y: number; w?: number }> = ({ x, y, w = 760 }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-w / 2 - 40} y={0} width={w + 80} height={70} fill="#d8c8b0" stroke={INK} strokeWidth={6} />
    <rect x={-w / 2} y={-110} width={w} height={22} fill="#d8c8b0" stroke={INK} strokeWidth={5} />
    {Array.from({ length: 15 }, (_, i) => <rect key={i} x={-w / 2 + 20 + i * ((w - 40) / 14) - 9} y={-90} width={18} height={92} rx={8} fill="#efe2cc" stroke={INK} strokeWidth={3.5} />)}
    <path d={`M ${-w / 2 - 20},-500 Q ${-w / 2 + 70},-300 ${-w / 2 + 20},-110 H ${-w / 2 - 20} Z`} fill="#8a1a3a" stroke={INK} strokeWidth={5} /><path d={`M ${w / 2 + 20},-500 Q ${w / 2 - 70},-300 ${w / 2 - 20},-110 H ${w / 2 + 20} Z`} fill="#8a1a3a" stroke={INK} strokeWidth={5} />
  </g>
);
const Pin: React.FC<{ x: number; y: number; s?: number; f: number }> = ({ x, y, s = 1, f }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Glow x={0} y={0} r={300 + 20 * Math.sin(f / 12)} k="Y" o={0.5} />
    <circle r={150} fill="#d8a82a" stroke={INK} strokeWidth={9} /><circle r={128} fill="#1a1a22" stroke="#f2cf6a" strokeWidth={6} />
    <g fill="#d8a82a" stroke={INK} strokeWidth={5} strokeLinejoin="round">
      <path d="M 8,26 Q -34,-26 -112,-58 Q -90,-30 -98,-8 Q -70,-18 -58,0 Q -64,22 -42,40 Z" /><path d="M -8,26 Q 34,-26 112,-58 Q 90,-30 98,-8 Q 70,-18 58,0 Q 64,22 42,40 Z" />
      <path d="M -22,30 Q -24,92 0,106 Q 24,92 22,30 Q 0,20 -22,30 Z" /><path d="M -30,70 L -48,112 M 30,70 L 48,112 M 0,96 V 120" stroke="#d8a82a" strokeWidth={9} strokeLinecap="round" />
      <path d="M -22,26 Q -30,-18 0,-22 Q 30,-18 22,26 Q 0,38 -22,26 Z" /><circle cx={0} cy={-36} r={22} /><path d="M 16,-40 L 62,-34 L 18,-26 Z" /></g><circle cx={6} cy={-40} r={5} fill={INK} />
    <path d="M -150,60 L 150,-60" stroke="#fff" strokeWidth={14} opacity={0.12} />
  </g>
);
const Flame: React.FC<{ x: number; y: number; s?: number; f: number; seed?: number }> = ({ x, y, s = 1, f, seed = 0 }) => {
  const a = Math.sin(f / 3 + seed * 2) * 0.18, b = Math.sin(f / 4.7 + seed) * 0.12;
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d={`M -40,0 Q -52,${-70 - a * 90} -10,${-150 - a * 100} Q ${-6 + b * 40},${-90} 18,${-170 - b * 100} Q 70,${-80} 40,0 Z`} fill="#ff6a1a" stroke={INK} strokeWidth={4} />
    <path d={`M -22,0 Q -30,${-50} -4,${-100 - a * 60} Q 14,${-60} 24,${-110 - b * 60} Q 40,${-40} 22,0 Z`} fill="#ffb02a" />
    <path d={`M -10,0 Q -12,-30 2,-56 Q 14,-30 10,0 Z`} fill="#ffe27a" /></g>;
};
const House: React.FC<{ x: number; y: number; s?: number; f: number; fire?: number }> = ({ x, y, s = 1, f, fire = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-170} y={-220} width={340} height={220} fill="#3a3028" stroke={INK} strokeWidth={6} />
    <path d="M -200,-220 L 0,-340 L 200,-220 Z" fill="#241c18" stroke={INK} strokeWidth={6} />
    <rect x={-40} y={-120} width={80} height={120} fill="#15100c" stroke={INK} strokeWidth={4} />
    {[-110, 110].map((wx) => <rect key={wx} x={wx - 30} y={-170} width={60} height={60} fill={fire > 0.2 ? "#ff9a2a" : "#e8b04a"} stroke={INK} strokeWidth={4} opacity={fire > 0.2 ? 0.9 : 0.4} />)}
    <rect x={150} y={-330} width={36} height={90} fill="#2a221c" stroke={INK} strokeWidth={5} />
    {fire > 0 && <g opacity={Math.min(1, fire * 1.5)}><Glow x={0} y={-160} r={480 * fire} k="O" o={0.7} />
      {[[-110, -130, 1.3], [110, -130, 1.3], [0, -230, 1.6], [-60, -250, 1.1], [70, -240, 1.2], [160, -230, 0.9], [-160, -220, 0.9], [0, -60, 1.0]].map(([fx, fy, fs], i) => <Flame key={i} x={fx} y={fy} s={(fs as number) * fire} f={f} seed={i} />)}</g>}
  </g>
);
const Boom: React.FC<{ x: number; y: number; k: number; s?: number }> = ({ x, y, k, s = 1 }) => k <= 0 || k >= 1 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={1 - k * k}>
    <Glow x={0} y={0} r={520 * (0.4 + k)} k="O" o={0.9} /><Glow x={0} y={0} r={260 * (0.3 + k)} k="Y" o={1} />
    <circle r={60 + 420 * k} fill="none" stroke="#ffd27a" strokeWidth={26 * (1 - k)} />
    {Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * 6.283, l0 = 60 + 260 * k, l1 = l0 + 120 + (i % 3) * 60; return <path key={i} d={`M ${Math.cos(a) * l0},${Math.sin(a) * l0} L ${Math.cos(a) * l1},${Math.sin(a) * l1}`} stroke="#fff3c0" strokeWidth={10 * (1 - k)} strokeLinecap="round" />; })}
    <circle r={110 * (1 - k * 0.5)} fill="#fff3c0" opacity={1 - k} />
  </g>
);
const Mutt: React.FC<{ x: number; y: number; s?: number; f: number; flip?: boolean }> = ({ x, y, s = 1, f, flip }) => {
  const ph = f / 3;
  return <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <ellipse cx={0} cy={6} rx={170} ry={14} fill="#000" opacity={0.4} />
    {[-90, -50, 60, 100].map((lx, i) => <path key={i} d={`M ${lx},-90 L ${lx + Math.sin(ph + i * 1.9) * 34},-8`} stroke={INK} strokeWidth={30} strokeLinecap="round" />)}
    {[-90, -50, 60, 100].map((lx, i) => <path key={`b${i}`} d={`M ${lx},-90 L ${lx + Math.sin(ph + i * 1.9) * 34},-8`} stroke="#2a3a30" strokeWidth={20} strokeLinecap="round" />)}
    <path d="M -150,-110 Q -140,-200 -40,-200 Q 80,-210 120,-160 L 190,-140 L 210,-110 L 150,-84 L 110,-96 Q 60,-70 -40,-76 Q -130,-70 -150,-110 Z" fill="#33463a" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M -110,-190 L -90,-250 L -70,-196 M -50,-200 L -30,-262 L -10,-202 M 10,-204 L 34,-258 L 52,-196" fill="#222f27" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M 150,-84 L 190,-96 L 164,-108 L 206,-114" fill="none" stroke="#fff" strokeWidth={5} strokeLinejoin="round" />
    {[150, 166, 182].map((tx) => <path key={tx} d={`M ${tx},-86 l 4,14 l 5,-14 Z`} fill="#fff" stroke={INK} strokeWidth={2} />)}
    <Glow x={142} y={-150} r={50} k="R" o={0.9} /><ellipse cx={142} cy={-150} rx={11} ry={8} fill="#ff2a2a" stroke="#7a0a0a" strokeWidth={2} />
  </g>;
};
const Field: React.FC<{ x: number; y0: number; y1: number; f: number; ripple?: number; ry?: number; c?: string }> = ({ x, y0, y1, f, ripple = 0, ry = 700, c = "#7ad8ff" }) => (
  <g>
    <rect x={x - 60} y={y0} width={W - x + 80} height={y1 - y0} fill={c} opacity={0.12 + 0.06 * Math.sin(f / 8)} />
    {Array.from({ length: Math.ceil((y1 - y0) / 52) }, (_, j) => Array.from({ length: 6 }, (_, i) => { const hx = x + i * 90 + (j % 2) * 45, hy = y0 + j * 52, d = Math.hypot(hx - x, hy - ry), rp = ripple > 0 ? Math.max(0, 1 - Math.abs(d - ripple * 700) / 120) : 0;
      return <path key={`${i}-${j}`} d={`M ${hx - 24},${hy} l 12,-21 h 24 l 12,21 l -12,21 h -24 Z`} fill="none" stroke={c} strokeWidth={2.5 + rp * 4} opacity={0.35 + 0.25 * Math.sin((f + i * 9 + j * 5) / 14) + rp * 0.5} />; }))}
    <path d={`M ${x - 60},${y0} V ${y1}`} stroke="#d8f6ff" strokeWidth={6} opacity={0.7} />
  </g>
);
const Axe: React.FC<{ x: number; y: number; rot: number; s?: number }> = ({ x, y, rot, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-8} y={-10} width={150} height={20} rx={6} fill="#6a4a2a" stroke={INK} strokeWidth={5} />
    <path d="M 120,-70 Q 170,-70 190,-40 L 160,0 L 190,40 Q 170,70 120,70 Q 140,0 120,-70 Z" fill="url(#gMetal)" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
  </g>
);
const Train: React.FC<{ x: number; y: number; s?: number; f: number }> = ({ x, y, s = 1, f }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${-700 - ((f * 14 + i * 120) % 240)},${-40 - i * 26} h 300`} stroke="#fff" strokeWidth={4} opacity={0.2} />)}
    {[0, 1].map((i) => <g key={i} transform={`translate(${-i * 460} 0)`}>
      <path d="M -420,0 V -110 Q -420,-170 -360,-170 H 120 Q 300,-160 380,-20 L 390,0 Z" fill="url(#gMetal)" stroke={INK} strokeWidth={7} />
      {Array.from({ length: 5 }, (_, w) => <rect key={w} x={-370 + w * 80} y={-140} width={58} height={50} rx={10} fill="#10162a" stroke={INK} strokeWidth={4} />)}
      <path d="M -420,-60 H 388" stroke="#c0407a" strokeWidth={10} /><path d="M -420,-52 H 388" stroke="#ffd27a" strokeWidth={4} />
    </g>)}
  </g>
);
const Gumdrops: React.FC<{ x: number; y: number; s?: number; f: number; o?: number }> = ({ x, y, s = 1, f, o = 1 }) => {
  const cols = ["#ff4a6a", "#ffb02a", "#4adf7a", "#4aa8ff", "#c06aff", "#fff03a"];
  return <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <rect x={-210} y={-30} width={420} height={150} rx={14} fill="#b8203a" stroke={INK} strokeWidth={7} />
    <rect x={-210} y={-30} width={420} height={36} fill="#8a1a2a" stroke={INK} strokeWidth={5} />
    {Array.from({ length: 12 }, (_, i) => { const gx = -170 + (i % 6) * 68, gy = -70 + Math.floor(i / 6) * 50 - (Math.floor(i / 6) ? -30 : 0); return <g key={i} transform={`translate(${gx} ${gy})`}><path d="M -30,30 Q -34,-8 0,-30 Q 34,-8 30,30 Z" fill={cols[i % 6]} stroke={INK} strokeWidth={4} />{[-14, 0, 14].map((dx, j) => <circle key={j} cx={dx} cy={10 + (j % 2) * -10} r={2.4} fill="#fff" opacity={0.7} />)}<path d="M -16,10 Q -16,-8 -4,-16" stroke="#fff" strokeWidth={4} opacity={0.4} fill="none" /></g>; })}
    <path d="M -210,45 H 210 M 0,-30 V 120" stroke="#ffd27a" strokeWidth={14} />
    <path d="M 0,-30 q -50,-70 -80,-30 q 30,40 80,30 q 50,10 80,-30 q -30,-40 -80,30" fill="#ffd27a" stroke={INK} strokeWidth={5} />
    <g transform="translate(150 150) rotate(12)"><rect x={-130} y={-30} width={260} height={60} fill="#f4ead2" stroke={INK} strokeWidth={4} /><Txt x={0} y={13} s={30} c="#1a1d2b" stroke={0}>FROM HAYMITCH</Txt></g>
    <Glow x={-30 + Math.sin(f / 9) * 60} y={-60} r={40} k="G" o={0.6 + 0.3 * Math.sin(f / 5)} />
  </g>;
};
const Skull: React.FC<{ x: number; y: number; s?: number; c?: string; o?: number }> = ({ x, y, s = 1, c = "#caffc0", o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}><path d="M -26,0 Q -30,-40 0,-42 Q 30,-40 26,0 L 14,6 V 16 H -14 V 6 Z" fill={c} stroke={INK} strokeWidth={3.5} /><circle cx={-10} cy={-14} r={7} fill={INK} /><circle cx={10} cy={-14} r={7} fill={INK} /><path d="M -4,0 h 8 M -6,16 v -8 M 0,16 v -8 M 6,16 v -8" stroke={INK} strokeWidth={2.5} /></g>
);
const Paradise: React.FC<{ f: number; tox?: number }> = ({ f, tox = 0 }) => {
  const r = rand(21);
  return (
    <g>
      <VDefs /><rect x={-60} y={-60} width={W + 120} height={H + 120} fill="url(#gArena)" />
      <Glow x={900} y={560} r={420} k="Y" o={0.8} /><circle cx={900} cy={560} r={78} fill="#fff6b0" stroke={INK} strokeWidth={5} />
      <path d="M -60,700 Q 200,520 460,660 T 1000,600 L 1200,640 V 1300 H -60 Z" fill="#58c26a" stroke={INK} strokeWidth={5} />
      <path d="M -60,820 Q 300,700 640,800 T 1200,760 V 1300 H -60 Z" fill="#3aa85a" stroke={INK} strokeWidth={5} />
      {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${-100 + i * 6},${780 - i * 2} Q 480,${180 - i * 22} ${1180 - i * 6},${780 - i * 2}`} stroke={["#ff4a6a", "#ffb02a", "#fff03a", "#4adf7a", "#4aa8ff"][i]} strokeWidth={12} fill="none" opacity={0.5 * (1 - tox)} />)}
      <g><rect x={150} y={560} width={110} height={330} fill="#bfe8ff" stroke={INK} strokeWidth={5} />{Array.from({ length: 8 }, (_, i) => <path key={i} d={`M ${170 + (i % 4) * 26},${570 + ((f * 6 + i * 40) % 300)} v 34`} stroke="#fff" strokeWidth={5} opacity={0.7} />)}<ellipse cx={205} cy={900} rx={200} ry={50} fill="#4ab8ff" stroke={INK} strokeWidth={5} /></g>
      {[[780, 860, 1.1], [940, 800, 0.8], [90, 860, 0.9]].map(([tx, ty, ts], i) => <g key={i} transform={`translate(${tx} ${ty}) scale(${ts})`}><rect x={-14} y={-200} width={28} height={200} fill="#8a5a3a" stroke={INK} strokeWidth={5} />{[-60, 0, 60].map((bx, j) => <ellipse key={j} cx={bx} cy={-230 + (j % 2) * 34} rx={92} ry={64} fill={["#ff6aa8", "#ffb02a", "#7a6aff"][j]} stroke={INK} strokeWidth={5} />)}</g>)}
      {Array.from({ length: 34 }, (_, i) => { const fx = r() * W, fy = 880 + r() * 360, fs = 0.7 + r() * 0.8, c = ["#ff4a6a", "#ffb02a", "#fff03a", "#c06aff", "#4aa8ff"][i % 5];
        return <g key={i} transform={`translate(${fx} ${fy}) scale(${fs})`}><path d="M 0,0 V 40" stroke="#2a7a3a" strokeWidth={5} />{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 12} cy={Math.sin((a * Math.PI) / 180) * 12} r={11} fill={c} stroke={INK} strokeWidth={2.5} />)}<circle r={7} fill="#fff6b0" />{tox > 0.4 && <Skull x={0} y={-30} s={0.5} o={Math.min(1, (tox - 0.4) * 2)} />}</g>; })}
      {Array.from({ length: 12 }, (_, i) => <g key={i} transform={`translate(${((r() * W + f * (0.6 + r())) % (W + 100)) - 50} ${420 + r() * 200 + Math.sin((f + i * 17) / 20) * 14})`}><path d="M -10,0 q 5,-9 10,0 q 5,-9 10,0" stroke="#fff" strokeWidth={3} fill="none" /></g>)}
      {tox > 0 && <g><rect x={-60} y={-60} width={W + 120} height={H + 120} fill="#0a3a14" opacity={0.55 * tox} /><rect x={-60} y={900} width={W + 120} height={400} fill="url(#gToxic)" opacity={0.35 * tox} />
        {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={(i * 131 + f * 0.7) % W} cy={1240 - ((f * 1.4 + i * 77) % 460)} r={6 + (i % 4) * 3} fill="#9aff8a" opacity={0.4 * tox} />)}</g>}
    </g>
  );
};

const HAY = { shirt: "#7a808c", pants: "#2a2f45" };
const PCard: React.FC<{ x: number; y: number; t: number; at: number; name: string; role: string; shirt: string; glasses?: boolean; c?: string; w?: number; dim?: boolean; ps?: number }> = ({ x, y, t, at, name, role, shirt, glasses, c = "#ffd23f", w = 900, dim, ps = 1.15 }) => (
  <g transform={`translate(${x} ${y}) scale(${pop(t, at, 0.4)})`} opacity={dim ? 0.8 : 1}>
    <rect x={-w / 2 + 8} y={-120 + 10} width={w} height={250} rx={18} fill="#000" opacity={0.4} />
    <rect x={-w / 2} y={-120} width={w} height={250} rx={18} fill="#10162a" stroke={c} strokeWidth={7} />
    <g transform="translate(0 0)"><Person x={-w / 2 + 120} y={112} s={ps} shirt={shirt} pants="#2a2f45" mood="smile" />{glasses && <g transform={`translate(${-w / 2 + 120} ${112 - 158 * ps})`}><circle cx={-8 * ps} cy={0} r={9 * ps} fill="none" stroke={INK} strokeWidth={3} /><circle cx={9 * ps} cy={0} r={9 * ps} fill="none" stroke={INK} strokeWidth={3} /><path d={`M ${1 * ps},0 h ${0.5 * ps}`} stroke={INK} strokeWidth={3} /></g>}</g>
    <Txt x={-w / 2 + 250} y={-8} s={58} a="start" c="#fff3df" stroke={0}>{name}</Txt><Txt x={-w / 2 + 250} y={64} s={40} a="start" c={c} stroke={0} sp={4}>{role}</Txt>
  </g>
);
const Haymitch: React.FC<{ x: number; y: number; s?: number; f: number; pose?: "stand" | "walk" | "run" | "fall"; flip?: boolean; ang?: number; arms?: "down" | "carry" | "up" | "wave" | "clap" | "fists"; mood?: "calm" | "smile" | "sad" | "angry" | "shock"; look?: number }> = ({ x, y, s = 3, f, pose = "stand", flip, ang, arms, mood, look = 1 }) => <Person x={x} y={y} s={s} f={f} pose={pose} flip={flip} ang={ang} {...HAY} hair="#4a2c1a" look={look} arms={arms} mood={mood} />;

/* ============================ INTRO ============================ */
const brand: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#0a0d16" /><Burst f={f} /><Glow x={540} y={760} r={760} k="R" o={0.5} />
    <g transform={`translate(540 640) scale(${pop(t, 0.2, 0.45)})`}><Txt x={0} y={0} s={64} c="#9fe8ff" sp={10}>WELCOME TO</Txt><Txt x={0} y={150} s={150} c="#fff3df" sp={3}>OUTTA</Txt><Txt x={0} y={290} s={150} c="#ff6a5a" sp={3}>FRAME</Txt></g>
  </g>
);
const subscribe: React.FC<SP> = ({ t, d, f }) => {
  const click = clamp((t - d * 0.62) / 0.25), fol = click > 0.6;
  const fit = (l: string) => (l.length > 6 ? 40 : 54);
  const pill = (x: number, y: number, at: number, c: string, label: string, fg = "#10131f") => <g transform={`translate(${x} ${y}) scale(${pop(t, at, 0.4)})`}><rect x={-125} y={-48} width={250} height={96} rx={22} fill={c} stroke={INK} strokeWidth={6} /><Txt x={0} y={20} s={fit(label)} c={fg} stroke={0}>{label}</Txt></g>;
  return (
    <g><Dark c="#0a0d16" /><Burst f={f} /><Glow x={540} y={780} r={800} k="R" o={0.45} />
      <g transform={`translate(540 520) scale(${pop(t, 0.1, 0.4)})`}><Txt x={0} y={0} s={84} c="#fff3df">DON’T FORGET TO</Txt><Txt x={0} y={104} s={84} c="#ffd23f">LIKE, SHARE</Txt><Txt x={0} y={204} s={84} c="#ffd23f">& FOLLOW</Txt></g>
      {pill(190, 900, 0.3, "#ffd23f", "LIKE")}{pill(540, 900, 0.5, "#4ac0ff", "SHARE")}{pill(890, 900, 0.7, fol ? "#555a6a" : "#ff2a2a", fol ? "FOLLOWING" : "FOLLOW", "#fff")}
      {click > 0 && <g transform={`translate(${860 - 40 * (1 - click)} ${940 + 80 * (1 - click)}) scale(${1 - 0.15 * Math.sin(click * 3.14)})`}><path d="M 0,0 L 0,70 L 20,52 L 34,84 L 48,78 L 34,46 L 60,44 Z" fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" /></g>}
      <g opacity={fadeIn(t, 0.5)}><Txt x={540} y={1120} s={52} c="#ff6a5a" stroke={0.1} sp={6}>OUTTAFRAME</Txt></g>
    </g>
  );
};

/* ============================ 1 — THE REAPING ============================ */
const titleCard: React.FC<SP> = ({ t, d, f }) => (
  <g><Bg k="gDusk" f={f} stars /><Rays x={540} y={1000} f={f} c="#ffd27a" o={0.16} n={16} len={1700} /><CapSkyline y={1180} f={f} o={0.85} />
    <g transform={`translate(540 560) scale(${pop(t, 0.2, 0.5)})`}><Txt x={0} y={0} s={112} c="#fff3df">THE HUNGER GAMES</Txt><Txt x={0} y={100} s={70} c="#ffd27a" sp={4}>SUNRISE ON THE REAPING</Txt></g>
    <Badge x={540} y={820} t={t} at={0.9} w={700} c="#ff5a6a">FULL RECAP · 2026</Badge>
    <g opacity={fadeIn(t, 1.5)}><Txt x={540} y={960} s={46} c="#e8d8ff" stroke={0.2} sp={2}>THE 50TH HUNGER GAMES</Txt><Txt x={540} y={1020} s={46} c="#e8d8ff" stroke={0.2} sp={2}>THE SECOND QUARTER QUELL</Txt></g>
  </g>
);
const SmallPerson: React.FC<{ x: number; y: number; c?: string; o?: number; s?: number }> = ({ x, y, c = "#ffd27a", o = 1, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}><circle cx={0} cy={-34} r={14} fill={c} stroke={INK} strokeWidth={3} /><path d="M -18,0 V -14 Q -18,-24 0,-24 Q 18,-24 18,-14 V 0 Z" fill={c} stroke={INK} strokeWidth={3} /></g>
);
const doubleTributes: React.FC<SP> = ({ t, d, f }) => (
  <g><Bg k="gGrey" f={f} stars /><Glow x={540} y={800} r={800} k="O" o={0.2} />
    <TopTitle t={t} y={400}>DOUBLE THE TRIBUTES</TopTitle>
    <g transform={`translate(540 640) scale(${pop(t, 0.3, 0.4)})`}><circle r={135} fill="#1a1c24" stroke="#ffd23f" strokeWidth={9} /><Txt x={0} y={-14} s={40} c="#ffd27a" stroke={0} sp={3}>DISTRICT</Txt><Txt x={0} y={70} s={96} c="#fff3df">12</Txt></g>
    {[210, 430].map((x, i) => <g key={x} opacity={fadeIn(t, 0.7 + i * 0.2)}><Person x={x} y={1080} s={2.0} f={f + i * 9} shirt="#7a808c" pants="#2a2f45" mood="sad" /></g>)}
    {[650, 870].map((x, i) => <g key={x} transform={`translate(${x} 1080) scale(${pop(t, 1.6 + i * 0.25, 0.4)})`}><Person x={0} y={0} s={2.0} f={f + i * 9} shirt="#b88a3a" pants="#2a2f45" mood="angry" arms="fists" /></g>)}
    <g transform={`translate(540 1200) scale(${pop(t, 1.7, 0.4)})`}><Txt x={0} y={0} s={130} c="#ffd23f">× 2</Txt></g>
  </g>
);
const fortyEight: React.FC<SP> = ({ t, d, f }) => {
  const n = Math.min(48, Math.floor(t * 26));
  return (
    <g><Bg k="gGrey" f={f} stars /><Glow x={540} y={800} r={800} k="O" o={0.15} />
      <g transform={`translate(540 520) scale(${pop(t, 0.1, 0.4)})`}><Txt x={0} y={0} s={250} c="#fff3df">{String(n)}</Txt></g>
      <Txt x={540} y={650} s={54} c="#ffd27a" stroke={0.2} sp={4}>TRIBUTES · 4 PER DISTRICT</Txt>
      {Array.from({ length: 48 }, (_, i) => { const c = i % 8, r = Math.floor(i / 8), on = i < n; return <SmallPerson key={i} x={150 + c * 111} y={860 + r * 100} s={1.5} c={i % 4 === 0 && i < 4 ? "#ff6a5a" : "#ffd27a"} o={on ? 1 : 0.1} />; })}
    </g>
  );
};
const runnerShot: React.FC<SP> = ({ t, d, f }) => {
  const k = clamp(t / 1.9), shot = t > 2.1;
  return (
    <g><Bg k="gGrey" f={f} /><Rays x={540} y={500} f={f} c="#cfd8e8" o={0.08} n={10} /><Shacks y={1020} f={f} /><rect x={-60} y={1020} width={W + 120} height={300} fill="#1a1a1e" />
      <TopTitle t={t} y={400} c="#cfd8e8">THE REAPING</TopTitle>
      <Peacekeeper x={910} y={1110} s={2.4} f={f} flip />
      {!shot ? <Person x={lerp(k, 760, 280, 0, 1)} y={1110} s={2.4} f={f} pose="run" mood="shock" shirt="#6a5a4a" pants="#2a2f45" flip /> : <Person x={260} y={1110} s={2.4} f={f} pose="fall" mood="shock" closed ang={-90 * ease(clamp((t - 2.1) / 0.4))} shirt="#6a5a4a" pants="#2a2f45" flip />}
      {t > 1.95 && t < 2.2 && <path d="M 820,850 L 620,860" stroke="#fff3a0" strokeWidth={10} strokeLinecap="round" />}
      <Flash t={t} at={2.1} />
    </g>
  );
};
const haymitchSteps: React.FC<SP> = ({ t, d, f }) => {
  const k = ease(clamp((t - 0.3) / 1.0));
  return (
    <g><Bg k="gGrey" f={f} /><Shacks y={1000} f={f} /><rect x={-60} y={1000} width={W + 120} height={320} fill="#1a1a1e" />
      <path d={`M ${CX - 120},300 L ${CX - 420},1240 L ${CX + 420},1240 L ${CX + 120},300 Z`} fill="#fff6d0" opacity={0.1} />
      <Crowd f={f} y={1010} n={6} s={1.5} dim={0.35} />
      <Haymitch x={CX} y={lerp(k, 1040, 1190, 0, 1)} s={lerp(k, 2.0, 3.4, 0, 1)} f={f} pose="walk" mood={t > d * 0.5 ? "angry" : "shock"} />
      <Tag x={CX} y={420} t={t} at={1.0} w={640} s={58}>HAYMITCH · 16</Tag>
    </g>
  );
};
const dragged: React.FC<SP> = ({ t, d, f }) => (
  <g><Bg k="gGrey" f={f} /><rect x={-60} y={500} width={W + 120} height={420} fill="#3a1a5a" opacity={0.7} />
    <g transform="translate(540 520)"><rect x={-340} y={-120} width={680} height={150} rx={10} fill="#6a1a8a" stroke="#ffd23f" strokeWidth={8} /><Txt x={0} y={20} s={84} c="#ffd23f">PANEM</Txt></g>
    <rect x={-60} y={1060} width={W + 120} height={260} fill="#2a2a32" stroke={INK} strokeWidth={6} />
    <Peacekeeper x={lerp(t, 190, 330, 0, 1.2)} y={1130} s={2.6} f={f} pose="walk" /><Peacekeeper x={lerp(t, 890, 750, 0, 1.2)} y={1130} s={2.6} f={f} pose="walk" flip />
    <Haymitch x={lerp(t, 540, 540, 0, 1)} y={1140} s={2.8} f={f + 4} pose="walk" mood="angry" arms="fists" />
    <Stamp x={CX} y={1262} t={t} at={0.9} c="#ff4a4a" rot={-6} s={100} w={620}>ILLEGAL</Stamp>
  </g>
);
const capitolArrive: React.FC<SP> = ({ t, d, f }) => (
  <g><Bg k="gCap" f={f} stars /><Glow x={540} y={900} r={700} k="O" o={0.3} /><CapSkyline y={1100} f={f} /><rect x={-60} y={1100} width={W + 120} height={260} fill="#1a1426" stroke={INK} strokeWidth={5} />
    <Train x={lerp(t, -300, 1500, 0, d)} y={1180} s={1.0} f={f} />
    <TopTitle t={t} y={420} c="#fff3df">THE CAPITOL</TopTitle>
    <Tag x={CX} y={560} t={t} at={1.6} w={760} s={54} c="#4be08a">MAYSILEE DONNER</Tag>
  </g>
);
const mockingjayPin: React.FC<SP> = ({ t, d, f }) => (
  <g><Bg k="gNight" f={f} stars /><Rays x={540} y={820} f={f} c="#ffd27a" o={0.12} n={14} /><Sparks x={540} y={1100} f={f} c="#ffd27a" n={26} spread={420} rise={700} />
    <g transform={`translate(540 820) scale(${pop(t, 0.2, 0.5)})`}><Pin x={0} y={0} s={1.5} f={f} /></g>
    <g transform={`translate(540 430) scale(${pop(t, 0.5, 0.4)})`}><Txt x={0} y={0} s={70} c="#ffd27a">KATNISS’S</Txt><Txt x={0} y={80} s={70} c="#fff3df">MOCKINGJAY PIN</Txt></g>
  </g>
);
const tributes: React.FC<SP> = ({ t, d, f }) => (
  <g><Bg k="gNight" f={f} stars /><Glow x={540} y={800} r={760} k="B" o={0.16} />
    <PCard x={CX} y={520} t={t} at={0.2} name="MAYSILEE DONNER" role="DISTRICT 12" shirt="#4a8a5a" c="#4be08a" />
    <PCard x={CX} y={820} t={t} at={0.9} name="WYATT CALLOW" role="ODDS-MAKER" shirt="#6a5a9a" c="#9a8aff" />
    <PCard x={CX} y={1120} t={t} at={2.0} name="LOUELLA" role="A YOUNG GIRL" shirt="#e08aa0" c="#ff8aa8" ps={0.95} />
  </g>
);

/* ============================ 2 — THE PARADE ============================ */
const paradeCapitol: React.FC<SP> = ({ t, d, f }) => (
  <g><Bg k="gCap" f={f} stars /><Glow x={540} y={900} r={760} k="O" o={0.35} /><Rays x={540} y={1100} f={f} c="#ffe8b0" o={0.1} n={16} len={1800} /><CapSkyline y={980} f={f} />
    <rect x={-60} y={980} width={W + 120} height={360} fill="#2a1a3a" stroke={INK} strokeWidth={5} />
    <Crowd f={f} y={1000} n={8} s={1.3} seed={9} dim={0.15} />
    <Chariot x={lerp(t, 1350, -250, 0, d)} y={1240} s={1.45} f={f} />
    <Dust f={f} n={40} c="#ffd27a" o={0.7} y0={300} y1={1200} sp={0.4} /><Dust f={f} n={30} c="#ff6aa8" seed={9} o={0.7} y0={300} y1={1200} sp={-0.5} />
    <TopTitle t={t} y={420}>THE TRIBUTE PARADE</TopTitle>
  </g>
);
const chariotCrash: React.FC<SP> = ({ t, d, f }) => {
  const crash = t > 0.9, k = ease(clamp((t - 0.9) / 0.5));
  return (
    <g transform={`translate(${Shake(t, 0.9, 14)} ${Shake(t, 0.95, 8)})`}><Bg k="gCap" f={f} stars /><CapSkyline y={980} f={f} o={0.8} /><rect x={-60} y={980} width={W + 120} height={360} fill="#2a1a3a" stroke={INK} strokeWidth={5} />
      <Chariot x={lerp(t, 80, 440, 0, 0.9) + (crash ? 30 * k : 0)} y={1200} s={1.15} f={f} tilt={-48 * k} gallop={crash ? 0.2 : 1} />
      {crash && <Sparks x={520} y={1120} f={f} n={34} c="#ffd27a" spread={360} rise={380} />}
      {crash && <g opacity={0.5 * (1 - k * 0.3)}>{[0, 1, 2, 3].map((i) => <circle key={i} cx={380 + i * 110 + Math.sin((f + i * 9) / 8) * 14} cy={1090 - ((f * 3 + i * 40) % 220)} r={60 + i * 18} fill="#9a8aa8" />)}</g>}
      <Stamp x={CX} y={620} t={t} at={0.95} c="#ff4a4a" rot={-6} s={130} w={560}>CRASH</Stamp>
      <Flash t={t} at={0.9} />
    </g>
  );
};
const carries: React.FC<SP> = ({ t, d, f }) => {
  const k = ease(clamp(t / (d * 0.95))), hs = lerp(k, 3.4, 2.6, 0, 1), hy = lerp(k, 1280, 1080, 0, 1), ls = hs * 0.78;
  return (
    <g><Bg k="gCap" f={f} stars /><Glow x={540} y={520} r={600} k="Y" o={0.3} /><CapSkyline y={900} f={f} o={0.5} />
      <SnowFig x={CX} y={640} s={0.9} f={f} /><Balcony x={CX} y={670} />
      <Haymitch x={CX} y={hy} s={hs} f={f} pose="walk" arms="carry" mood="sad" look={0} />
      <Person x={CX - 92 * ls} y={hy - 92 * hs} s={ls} f={f} pose="lie" shirt="#e08aa0" pants="#2a2f45" dress long hair="#c88a3a" bow="#ff5a8a" closed skin="#f4c08e" />
      <circle cx={CX - 30 * hs} cy={hy - 96 * hs} r={6.5 * hs} fill="#f2b27a" stroke={INK} strokeWidth={2.5 * hs} /><circle cx={CX + 30 * hs} cy={hy - 96 * hs} r={6.5 * hs} fill="#f2b27a" stroke={INK} strokeWidth={2.5 * hs} />
      <Dust f={f} n={24} c="#ffd27a" o={0.5} y0={300} y1={1200} sp={0.3} />
    </g>
  );
};
const applaud: React.FC<SP> = ({ t, d, f }) => {
  const c = Math.abs(Math.sin(f / 3.4)), hit = c < 0.25;
  return (
    <g><Bg k="gCap" f={f} stars /><Glow x={680} y={600} r={600} k="R" o={0.25} /><CapSkyline y={900} f={f} o={0.5} />
      <SnowFig x={680} y={700} s={1.15} f={f} glare={0.5 + 0.4 * Math.sin(f / 6)} clap smirk /><Balcony x={680} y={730} w={560} />
      <Haymitch x={300} y={1270} s={3.4} f={f} mood="angry" arms="fists" look={3} />
      <g transform={`translate(560 330) rotate(-6) scale(${hit ? 1.12 : 1})`} opacity={fadeIn(t, 0.2)}><Txt x={0} y={0} s={86} c="#ffd23f">*CLAP*</Txt></g>
      <g transform={`translate(900 420) rotate(8) scale(${hit ? 1 : 0.9})`} opacity={fadeIn(t, 0.6) * 0.8}><Txt x={0} y={0} s={56} c="#ffd23f">*CLAP*</Txt></g>
    </g>
  );
};
const swap: React.FC<SP> = ({ t, d, f }) => {
  const k = ease(clamp((t - 1.2) / 0.8));
  return (
    <g><Bg k="gNight" f={f} stars /><Glow x={540} y={800} r={700} k="R" o={0.14} />
      <TopTitle t={t} y={420}>THE SWAP</TopTitle>
      <g opacity={1 - 0.55 * k}><Person x={270} y={1160} s={2.8} f={f} shirt="#e08aa0" pants="#2a2f45" mood="smile" arms="wave" dress long hair="#c88a3a" bow="#ff5a8a" /><Tag x={270} y={560} t={t} at={0.4} w={400} s={50}>LOUELLA</Tag></g>
      <g transform="translate(810 0)"><Person x={0} y={1160} s={2.8} f={f} shirt="#e08aa0" pants="#2a2f45" look={2} mood="sad" closed dress long hair="#3a2418" bow="#ff8a5a" /><Tag x={0} y={560} t={t} at={1.2} w={400} s={50} c="#ff8a5a">LOU LOU</Tag>
        {t > 1.6 && <g opacity={fadeIn(t, 1.6)}>{[0, 1, 2].map((i) => <Txt key={i} x={60 + i * 34} y={720 - i * 50 - ((f / 3) % 20)} s={50 + i * 14} c="#9fe8ff">Z</Txt>)}</g>}</g>
      <g opacity={fadeIn(t, 0.9)}><path d="M 400,860 H 680" stroke="#ffd23f" strokeWidth={10} strokeDasharray="22 14" strokeDashoffset={-f} /><path d="M 680,860 l -34,-24 v 48 Z" fill="#ffd23f" /><path d="M 680,980 H 400" stroke="#ffd23f" strokeWidth={10} strokeDasharray="22 14" strokeDashoffset={f} /><path d="M 400,980 l 34,-24 v 48 Z" fill="#ffd23f" /></g>
      <Tag x={270} y={1255} t={t} at={0.6} w={420} s={36} c="#2a2f45" fg="#fff3df">DISTRICT 12</Tag><Tag x={810} y={1255} t={t} at={1.4} w={420} s={36} c="#2a2f45" fg="#fff3df">DISTRICT 11</Tag>
    </g>
  );
};
const threat: React.FC<SP> = ({ t, d, f }) => (
  <g><Bg k="gNight" f={f} stars /><Glow x={540} y={760} r={760} k="R" o={0.35 + 0.1 * Math.sin(f / 6)} />
    <SnowFig x={CX} y={1210} s={2.5} f={f} glare={0.5 + 0.5 * Math.sin(f / 8)} />
    <Stamp x={CX} y={1040} t={t} at={1.3} c="#ff4a4a" rot={-6} s={92} w={780}>PAINFUL DEATH</Stamp>
    <TopTitle t={t} at={0.3} y={400} c="#ffd27a">A THREAT</TopTitle>
  </g>
);
const plutarchBeetee: React.FC<SP> = ({ t, d, f }) => (
  <g><Bg k="gNight" f={f} stars /><Glow x={540} y={820} r={760} k="C" o={0.14} />
    <PCard x={CX} y={620} t={t} at={0.2} name="PLUTARCH HEAVENSBEE" role="YOUNG CAPITOL PRODUCER" shirt="#8a3aa8" c="#c06aff" />
    <PCard x={CX} y={960} t={t} at={1.7} name="BEETEE LATIER" role="FORMER VICTOR" shirt="#3a6a8a" glasses c="#4ac0ff" />
  </g>
);
const ampert: React.FC<SP> = ({ t, d, f }) => (
  <g><Bg k="gNight" f={f} stars /><Glow x={540} y={820} r={760} k="R" o={0.16} />
    <TopTitle t={t} y={420}>BEETEE’S SON</TopTitle>
    <g><Person x={330} y={1150} s={2.9} f={f} shirt="#3a6a8a" pants="#2a2f45" mood="sad" /><g transform={`translate(330 ${1150 - 158 * 2.9})`}><circle cx={-23} cy={0} r={26} fill="none" stroke={INK} strokeWidth={5} /><circle cx={26} cy={0} r={26} fill="none" stroke={INK} strokeWidth={5} /></g></g>
    <g opacity={fadeIn(t, 0.7)}><Person x={760} y={1150} s={2.4} f={f + 9} shirt="#5a8a6a" pants="#2a2f45" mood="smile" arms="wave" /></g>
    <Tag x={330} y={560} t={t} at={0.4} w={420} s={50}>BEETEE</Tag><Tag x={760} y={620} t={t} at={0.9} w={420} s={50} c="#ff8a5a">AMPERT</Tag>
    <Stamp x={760} y={880} t={t} at={1.8} c="#ff4a4a" rot={-10} s={90} w={440}>REAPED</Stamp>
  </g>
);
const sabotagePlot: React.FC<SP> = ({ t, d, f }) => {
  const fl = fadeIn(t, 2.2, 1.6);
  return (
    <g><Dark c="#0a1a3a" />{Array.from({ length: 22 }, (_, i) => <path key={i} d={`M ${i * 60},0 V ${H} M 0,${i * 60} H ${W}`} stroke="#16306a" strokeWidth={2} />)}
      <TopTitle t={t} y={400} c="#9fe8ff" s={72}>THE SECRET PLOT</TopTitle>
      <g opacity={fadeIn(t, 0.3)}><path d="M 150,860 A 390,420 0 0 1 930,860" fill="none" stroke="#9fe8ff" strokeWidth={8} strokeDasharray="26 12" /><Txt x={CX} y={560} s={44} c="#9fe8ff" stroke={0} sp={4}>THE ARENA</Txt><path d="M 100,860 H 980" stroke="#9fe8ff" strokeWidth={6} /></g>
      <g opacity={fadeIn(t, 0.9)} transform="translate(540 1000)"><rect x={-200} y={-90} width={400} height={180} rx={14} fill="#1a2a4a" stroke="#9fe8ff" strokeWidth={7} /><g transform={`rotate(${f * 6} -90 0)`}><circle cx={-90} cy={0} r={46} fill="none" stroke="#ffd23f" strokeWidth={8} />{[0, 60, 120].map((a) => <path key={a} d="M -46,0 H 46" stroke="#ffd23f" strokeWidth={6} transform={`translate(-90 0) rotate(${a}) translate(90 0)`} />)}</g><rect x={10} y={-50} width={150} height={30} fill="#ff6a5a" /><rect x={10} y={0} width={110} height={30} fill="#4ac0ff" /><Txt x={0} y={150} s={42} c="#ffd27a" stroke={0} sp={3}>UNDERGROUND GENERATOR</Txt></g>
      {Array.from({ length: 9 }, (_, i) => <g key={i} opacity={fl}><path d={`M ${430 + (i % 3) * 110},${880 + ((f * 5 + i * 40) % 140)} q 10,16 0,28 q -10,-12 0,-28 Z`} fill="#4ac0ff" /></g>)}
      <g opacity={fl}><path d="M 760,780 V 930" stroke="#4ac0ff" strokeWidth={16} strokeLinecap="round" /><path d="M 730,900 L 760,950 L 790,900 Z" fill="#4ac0ff" /><Txt x={820} y={780} s={54} a="start" c="#4ac0ff">FLOOD</Txt></g>
      <Stamp x={CX} y={1270} t={t} at={3.0} c="#ffd23f" rot={-4} s={76} w={640}>FROM THE INSIDE</Stamp>
    </g>
  );
};

/* ============================ 3 — THE ARENA ============================ */
const paradise: React.FC<SP> = ({ t, d, f }) => (
  <g><Paradise f={f} /><TopTitle t={t} y={400} c="#fff3df">THE 50TH ARENA</TopTitle></g>
);
const poison: React.FC<SP> = ({ t, d, f }) => (
  <g><Paradise f={f} tox={ease(clamp((t - 0.5) / 1.6))} />
    <TopTitle t={t} y={400} c="#fff3df">PARADISE?</TopTitle>
    <Stamp x={CX} y={640} t={t} at={1.6} c="#7aff7a" rot={-6} s={140} w={640}>POISON</Stamp>
    {["PLANTS", "ANIMALS", "WATER"].map((w, i) => <g key={w}><Tag x={CX} y={820 + i * 100} t={t} at={2.0 + i * 0.7} w={520} s={54} c="#10301a" fg="#caffc0">{w}</Tag></g>)}
  </g>
);
const newcomers: React.FC<SP> = ({ t, d, f }) => {
  const k = ease(clamp((t - 1.2) / (d - 1.4)));
  return (
    <g><Paradise f={f} tox={0.7} />
      <Tag x={330} y={540} t={t} at={0.3} w={520} s={52} c="#4ac0ff">THE NEWCOMERS</Tag>
      {[130, 270, 410, 540].map((x, i) => <Person key={x} x={x} y={1100 + (i % 2) * 24} s={2.1} f={f + i * 5} shirt={["#b83a3a", "#3a6ab8", "#3aa86a", "#e0a02a"][i]} pants="#2a2f45" mood="smile" />)}
      <Haymitch x={lerp(k, 620, 930, 0, 1)} y={lerp(k, 1110, 1230, 0, 1)} s={2.6} f={f} pose="walk" mood="angry" />
      <g opacity={fadeIn(t, 1.0)}><path d="M 640,980 H 900" stroke="#ffd23f" strokeWidth={9} strokeDasharray="22 14" strokeDashoffset={-f} /><path d="M 900,980 l -30,-22 v 44 Z" fill="#ffd23f" /></g>
      <Tag x={760} y={640} t={t} at={1.6} w={440} s={44} c="#ffd23f">SABOTAGE PLOT</Tag>
    </g>
  );
};
const tankBlow: React.FC<SP> = ({ t, d, f }) => {
  const bk = clamp((t - 1.2) / 1.0), blown = t > 1.2;
  return (
    <g transform={`translate(${Shake(t, 1.2, 16)} ${Shake(t, 1.25, 10)})`}><Paradise f={f} tox={0.3} /><rect x={-60} y={-60} width={W + 120} height={H + 120} fill="#000" opacity={0.25} />
      {!blown ? <g transform="translate(540 1100)">{[-150, -60, 60, 150].map((lx) => <path key={lx} d={`M ${lx},-150 V 0`} stroke={INK} strokeWidth={22} />)}<rect x={-190} y={-480} width={380} height={340} rx={30} fill="url(#gMetal)" stroke={INK} strokeWidth={8} /><ellipse cx={0} cy={-480} rx={190} ry={40} fill="#c8d0dc" stroke={INK} strokeWidth={7} /><path d="M -190,-380 H 190 M -190,-260 H 190" stroke={INK} strokeWidth={5} opacity={0.5} /><Txt x={0} y={-300} s={60} c="#2a4a8a" stroke={0}>WATER</Txt>{[0, 1, 2].map((i) => <path key={i} d={`M ${-60 + i * 60},-140 v ${20 + ((f * 3 + i * 30) % 40)}`} stroke="#4ac0ff" strokeWidth={6} />)}</g>
        : <g>{Array.from({ length: 16 }, (_, i) => { const a = -Math.PI * (0.1 + (i / 15) * 0.8), v = 520 + (i % 4) * 90, tt = (t - 1.2); return <circle key={i} cx={540 + Math.cos(a) * v * tt} cy={900 + Math.sin(a) * v * tt + 700 * tt * tt} r={10 + (i % 3) * 5} fill="#4ac0ff" opacity={Math.max(0, 1 - tt * 0.7)} />; })}</g>}
      {blown && <Boom x={540} y={900} k={bk} s={1.5} />}
      <Flash t={t} at={1.2} c="#fff3c0" />
      <Tag x={CX} y={420} t={t} at={0.4} w={760} s={58} c="#ff8a2a">THE WATER TANK</Tag>
    </g>
  );
};
const holds: React.FC<SP> = ({ t, d, f }) => {
  const cr = fadeIn(t, 0.1, 0.4) * (1 - fadeIn(t, 1.0, 0.4));
  return (
    <g><Bg k="gNight" f={f} stars /><Field x={-60} y0={300} y1={1240} f={f} ripple={fadeIn(t, 1.0, 0.9)} ry={760} />
      <g opacity={cr}><path d="M 540,520 L 500,640 L 580,720 L 520,840 L 600,940 L 540,1060 M 580,720 L 700,760 M 500,640 L 380,620" stroke="#fff" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" /><Glow x={540} y={780} r={420} k="W" o={0.35} /></g>
      <Flash t={t} at={1.0} c="#cfeeff" />
      <g transform={`translate(540 1130) scale(${pop(t, 1.05, 0.4)})`}><Txt x={0} y={0} s={96} c="#9fe8ff">STILL STANDING</Txt></g>
    </g>
  );
};
const mutts: React.FC<SP> = ({ t, d, f }) => (
  <g><Bg k="gToxic" f={f} /><rect x={-60} y={-60} width={W + 120} height={H + 120} fill="#1a0408" opacity={0.55} /><Glow x={540} y={640} r={700} k="R" o={0.3} />
    <SnowFig x={CX} y={990} s={1.25} f={f} glare={0.6 + 0.4 * Math.sin(f / 6)} />
    <Mutt x={lerp(t, 120, 330, 0, 1.5)} y={1190} s={0.95} f={f} /><Mutt x={lerp(t, 1000, 760, 0, 1.5)} y={1230} s={0.85} f={f + 6} flip />
    <Tag x={CX} y={400} t={t} at={0.6} w={800} s={58} c="#ff4a4a" fg="#fff">TARGETED MUTTS</Tag>
  </g>
);
const allies: React.FC<SP> = ({ t, d, f }) => (
  <g><Bg k="gNight" f={f} stars /><Glow x={540} y={820} r={760} k="O" o={0.18} />
    <TopTitle t={t} y={420} c="#ffd27a">HIS ALLIES</TopTitle>
    <PCard x={CX} y={720} t={t} at={0.3} name="AMPERT" role="REAPED AS PUNISHMENT" shirt="#5a8a6a" c="#9aa6c8" dim />
    <PCard x={CX} y={1040} t={t} at={1.3} name="MAYSILEE" role="DISTRICT 12" shirt="#4a8a5a" c="#9aa6c8" dim />
    {[720, 1040].map((y, i) => <g key={i} opacity={fadeIn(t, 1.0 + i)}><Flame x={960} y={y + 60} s={0.5} f={f} seed={i} /></g>)}
  </g>
);

/* ============================ 4 — THE AFTERMATH ============================ */
const duelBg = (f: number, rip = 0) => <g><Bg k="gToxic" f={f} /><rect x={-60} y={-60} width={W + 120} height={H + 120} fill="#0a0e20" opacity={0.55} /><Field x={820} y0={300} y1={1240} f={f} ripple={rip} ry={800} /><rect x={-60} y={1160} width={W + 120} height={200} fill="#12261a" stroke={INK} strokeWidth={5} /></g>;
const showdown: React.FC<SP> = ({ t, d, f }) => {
  const k = clamp((t - (d - 2.0)) / 1.5);
  return (
    <g>{duelBg(f)}
      <Person x={190} y={1230} s={2.7} f={f} shirt="#b83a3a" pants="#2a2f45" mask mood="angry" arms="fists" />
      <Haymitch x={560} y={1230} s={2.7} f={f} mood="shock" />
      <Axe x={lerp(k, 280, 650, 0, 1)} y={lerp(k, 900, 860, 0, 1) - Math.sin(k * Math.PI) * 70} rot={f * 22} s={1.1} />
      <Tag x={330} y={540} t={t} at={0.3} w={460} s={48} c="#ff4a4a" fg="#fff">SILKA · CAREER</Tag><Tag x={640} y={640} t={t} at={0.7} w={380} s={48}>HAYMITCH</Tag>
    </g>
  );
};
const boundary: React.FC<SP> = ({ t, d, f }) => (
  <g><Bg k="gNight" f={f} stars /><Field x={-60} y0={300} y1={1240} f={f} ripple={fadeIn(t, 0.8, 1.2)} ry={880} />
    <Axe x={lerp(t, 220, 700, 0.2, 1.0) - lerp(t, 0, 330, 1.0, 2.0)} y={880} rot={f * 22} s={1.3} />
    <TopTitle t={t} y={420} c="#9fe8ff" s={72}>THE EDGE REBOUNDS</TopTitle>
    <Txt x={CX} y={540} s={56} c="#fff3df" stroke={0.2} o={fadeIn(t, 1.0)}>ANYTHING THROWN AT IT</Txt>
  </g>
);
const ricochet: React.FC<SP> = ({ t, d, f }) => {
  const out = clamp((t - 0.2) / 0.8), back = clamp((t - 1.0) / 0.8), hit = t > 1.85, duck = ease(clamp((t - 0.2) / 0.3));
  const ax = back > 0 ? lerp(back, 830, 270, 0, 1) : lerp(out, 280, 830, 0, 1);
  return (
    <g>{duelBg(f, fadeIn(t, 1.0, 0.6))}
      <Person x={410} y={1230} s={2.7} f={f} pose={hit ? "fall" : "stand"} ang={hit ? -52 * ease(clamp((t - 1.85) / 0.4)) : 0} shirt="#b83a3a" pants="#2a2f45" mask mood={hit ? "shock" : "angry"} closed={hit && t > 2.3} />
      <g transform={`translate(560 1230) scale(1 ${1 - 0.3 * duck}) translate(-560 -1230)`}><Haymitch x={560} y={1230} s={2.7} f={f} mood="shock" /></g>
      {!hit && <Axe x={ax} y={820 - Math.sin(out * Math.PI) * 30} rot={f * 22 * (back > 0 ? -1 : 1)} s={1.1} />}
      <Stamp x={CX} y={600} t={t} at={1.95} c="#ff4a4a" rot={-6} s={120} w={600}>RICOCHET</Stamp>
      <Flash t={t} at={1.0} c="#cfeeff" />
    </g>
  );
};
const victor: React.FC<SP> = ({ t, d, f }) => {
  const bk = clamp((t - 1.3) / 1.0), cr = fadeIn(t, d * 0.55, 0.6);
  return (
    <g><Bg k="gNight" f={f} stars /><Field x={720} y0={300} y1={1240} f={f} ripple={fadeIn(t, 1.6, 1.2)} ry={900} />
      {t > 1.3 && <Boom x={880} y={880} k={bk} s={1.1} />}<Flash t={t} at={1.3} c="#fff3c0" />
      <Glow x={CX} y={880} r={620} k="Y" o={0.35 * cr} />
      <Haymitch x={400} y={1230} s={3.4} f={f} mood="sad" />
      <g opacity={cr} transform={`translate(400 ${1230 - 3.4 * 184})`}>{Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (0.15 + i * 0.09); return <g key={i}><ellipse cx={-Math.cos(a) * 64} cy={-Math.sin(a) * 18 + 10} rx={16} ry={7} fill="#f2cf6a" stroke={INK} strokeWidth={3} transform={`rotate(${-30 + i * 8} ${-Math.cos(a) * 64} ${-Math.sin(a) * 18 + 10})`} /><ellipse cx={Math.cos(a) * 64} cy={-Math.sin(a) * 18 + 10} rx={16} ry={7} fill="#f2cf6a" stroke={INK} strokeWidth={3} /></g>; })}</g>
      <Badge x={CX} y={420} t={t} at={d * 0.55} w={760} c="#ffd23f">CROWNED VICTOR</Badge>
    </g>
  );
};
const returnHome: React.FC<SP> = ({ t, d, f }) => (
  <g><Bg k="gGrey" f={f} /><Shacks y={1000} f={f} /><rect x={-60} y={1000} width={W + 120} height={320} fill="#1a1a1e" stroke={INK} strokeWidth={5} />
    <Train x={lerp(t, -200, 1500, 0, d)} y={1130} s={0.9} f={f} />
    <TopTitle t={t} y={420} c="#cfd8e8">BACK IN DISTRICT 12</TopTitle>
    <g transform={`translate(540 720) scale(${pop(t, 1.0, 0.5)})`}>{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={Math.cos((a * Math.PI) / 180) * 40} cy={Math.sin((a * Math.PI) / 180) * 40} rx={34} ry={50} fill="#f6f2ea" stroke={INK} strokeWidth={5} transform={`rotate(${a + 90} ${Math.cos((a * Math.PI) / 180) * 40} ${Math.sin((a * Math.PI) / 180) * 40})`} />)}<circle r={22} fill="#e8d870" stroke={INK} strokeWidth={4} /><Glow x={0} y={0} r={200} k="R" o={0.35} /></g>
  </g>
);
const fire: React.FC<SP> = ({ t, d, f }) => (
  <g><Bg k="gFire" f={f} /><Rays x={540} y={900} f={f} c="#ff8a2a" o={0.1} n={12} />
    <rect x={-60} y={1130} width={W + 120} height={300} fill="#120a08" />
    <House x={CX} y={1170} s={1.7} f={f} fire={ease(clamp((t - 0.4) / 1.6))} />
    <Sparks x={540} y={1000} f={f} n={40} c="#ffb02a" spread={520} rise={900} /><Dust f={f} n={30} c="#ff8a2a" o={0.7} y0={300} y1={1200} sp={0.3} />
    <rect x={-60} y={-60} width={W + 120} height={H + 120} fill="#000" opacity={0.18} />
  </g>
);
const lenore: React.FC<SP> = ({ t, d, f }) => (
  <g><Bg k="gDawn" f={f} stars /><Glow x={540} y={900} r={720} k="O" o={0.3} />
    <Tag x={CX} y={430} t={t} at={0.9} w={800} s={50} c="#c8e8ff">LUCY GRAY BAIRD</Tag>
    <g opacity={fadeIn(t, 1.2)}><path d="M 540,480 V 600" stroke="#fff3df" strokeWidth={6} strokeDasharray="10 8" /></g>
    <Tag x={CX} y={650} t={t} at={0.2} w={800} s={56} c="#7adf9a">LENORE DOVE</Tag>
    <g transform="translate(540 1250) scale(1.4)">
      <ellipse cx={0} cy={4} rx={150} ry={16} fill="#000" opacity={0.35} />
      <path d="M -62,-300 Q -150,-330 -120,-110 L -100,-30 L 100,-30 L 120,-110 Q 150,-330 62,-300 Z" fill="#14161e" stroke={INK} strokeWidth={6} />
      <path d="M -70,-250 Q -120,-140 -110,0 H 110 Q 120,-140 70,-250 Z" fill="#2a9a5a" stroke={INK} strokeWidth={7} />
      <path d="M -52,-260 L -62,-120 H 62 L 52,-260 Z" fill="#3ab86a" stroke={INK} strokeWidth={5} />
      <circle cx={0} cy={-330} r={68} fill="#f2b27a" stroke={INK} strokeWidth={6} />
      <path d="M -74,-340 Q -70,-410 0,-406 Q 70,-410 74,-340 Q 40,-374 0,-370 Q -40,-374 -74,-340 Z" fill="#14161e" stroke={INK} strokeWidth={5} />
      {[-52, -26, 0, 26, 52].map((fx, i) => <g key={i} transform={`translate(${fx} ${-396 + Math.abs(fx) * 0.2})`}><circle r={10} fill={["#ff6a8a", "#ffd23f", "#fff", "#c06aff", "#ff6a8a"][i]} stroke={INK} strokeWidth={2.5} /></g>)}
      <circle cx={-22} cy={-330} r={6} fill={INK} /><circle cx={22} cy={-330} r={6} fill={INK} /><path d="M -14,-300 q 14,10 28,0" stroke="#a0603a" strokeWidth={4} fill="none" strokeLinecap="round" />
      <path d="M -62,-220 L -110,-130 M 62,-220 L 110,-130" stroke={INK} strokeWidth={26} strokeLinecap="round" /><path d="M -62,-220 L -110,-130 M 62,-220 L 110,-130" stroke="#3ab86a" strokeWidth={18} strokeLinecap="round" /><circle cx={-110} cy={-124} r={14} fill="#f2b27a" stroke={INK} strokeWidth={3} /><circle cx={110} cy={-124} r={14} fill="#f2b27a" stroke={INK} strokeWidth={3} />
    </g>
    <g transform={`translate(${860 + Math.sin(f / 20) * 16} ${900 + Math.sin(f / 14) * 12})`}><path d="M -40,0 Q -20,-40 0,-10 Q 20,-40 40,0 Q 10,20 -40,0 Z" fill="#1a1c28" stroke="#ffd27a" strokeWidth={4} /><circle cx={12} cy={-8} r={4} fill="#ffd27a" /></g>
  </g>
);
const gumdrops: React.FC<SP> = ({ t, d, f }) => (
  <g><Bg k="gNight" f={f} stars /><Glow x={540} y={900} r={740} k="R" o={0.16} />
    <TopTitle t={t} y={420} c="#ffd27a" s={80}>A GIFT?</TopTitle>
    <Gumdrops x={CX - 40} y={900} s={1.6} f={f} />
    {Array.from({ length: 14 }, (_, i) => { const r = rand(i + 40)(), px = (i * 83 + f * 0.6) % W, py = 420 + ((f * (1.2 + r) + i * 90) % 800); return <ellipse key={i} cx={px} cy={py} rx={9} ry={5} fill="#ffb0c8" opacity={0.7} transform={`rotate(${f * 3 + i * 40} ${px} ${py})`} />; })}
  </g>
);
const endCard: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#0a0d16" /><Burst f={f} /><Glow x={540} y={800} r={800} k="R" o={0.45} />
    <Rays x={540} y={820} f={f} c="#ffd27a" o={0.1} n={14} />
    <g transform={`translate(540 620) scale(${pop(t, 0.1, 0.45)})`}><Txt x={0} y={0} s={96} c="#fff3df">THE HUNGER GAMES</Txt><Txt x={0} y={88} s={64} c="#ffd27a" sp={4}>SUNRISE ON THE REAPING</Txt></g>
    <g transform={`translate(540 880) scale(${pop(t, 0.5, 0.4)})`}><Txt x={0} y={0} s={68} c="#ff6a5a">LIKE, SHARE & FOLLOW</Txt></g>
    <g opacity={fadeIn(t, 0.9)}><Txt x={540} y={1060} s={34} c="#9aa6c8" stroke={0.1} sp={2}>FAN RECAP · ORIGINAL ILLUSTRATIONS</Txt><Txt x={540} y={1110} s={40} c="#e8d8ff" stroke={0.1} sp={4}>OUTTAFRAME</Txt></g>
  </g>
);
const thumbArt: React.FC<SP> = ({ t, d, f }) => (
  <g><Paradise f={f} tox={0.55} /><rect x={-60} y={-60} width={W + 120} height={H + 120} fill="#04050c" opacity={0.45} /><Glow x={540} y={1000} r={760} k="Y" o={0.5} />
    <Pin x={540} y={1060} s={1.9} f={f} />
    <g transform="translate(540 380)"><Txt x={0} y={0} s={190} c="#fff3df" stroke={0.12}>HAYMITCH</Txt><Txt x={0} y={150} s={110} c="#ff4a4a" stroke={0.14}>IN THE 50TH GAMES</Txt></g>
    <Badge x={540} y={1560} t={t} at={0} w={860} c="#ffd23f">SUNRISE ON THE REAPING</Badge>
    <g transform="translate(540 1730)"><Txt x={0} y={0} s={72} c="#fff3df">FULL RECAP · 2 MIN</Txt></g>
    <g transform="translate(60 150)"><Txt x={0} y={0} s={50} a="start" c="#fff3df">OUTTAFRAME</Txt></g>
  </g>
);

export const SCENES: Record<string, React.FC<SP>> = {
  brand, subscribe, titleCard, doubleTributes, fortyEight, runnerShot, haymitchSteps, dragged, capitolArrive, mockingjayPin, tributes,
  paradeCapitol, chariotCrash, carries, applaud, swap, threat, plutarchBeetee, ampert, sabotagePlot,
  paradise, poison, newcomers, tankBlow, holds, mutts, allies,
  showdown, boundary, ricochet, victor, returnHome, fire, lenore, gumdrops, endCard, thumbArt,
};
export const SHOTS: Shot[] = [
  { id: "brand", at: [0, 0], center: true },
  { id: "subscribe", at: [0, 1], center: true },
  { id: "titleCard", at: [1, 0], tag: { k: "FILM", t: "50TH HUNGER GAMES · 2ND QUARTER QUELL" } }, { id: "doubleTributes", at: [1, 1] }, { id: "fortyEight", at: [1, 2], tag: { k: "PLOT", t: "4 TRIBUTES PER DISTRICT" } },
  { id: "runnerShot", at: [1, 3], tag: { k: "PLOT", t: "THE REAPING IN DISTRICT 12" } }, { id: "haymitchSteps", at: [1, 4], tag: { k: "PLOT", t: "HAYMITCH ABERNATHY, 16" } }, { id: "dragged", at: [1, 5] },
  { id: "capitolArrive", at: [1, 6], tag: { k: "PLOT", t: "DISTRICT 12 TRIBUTES" } }, { id: "mockingjayPin", at: [1, 7], tag: { k: "CANON", t: "THE MOCKINGJAY PIN" } }, { id: "tributes", at: [1, 8] },
  { id: "paradeCapitol", at: [2, 0], tag: { k: "PLOT", t: "THE TRIBUTE PARADE" } }, { id: "chariotCrash", at: [2, 1] }, { id: "carries", at: [2, 2], tag: { k: "PLOT", t: "PRESIDENT SNOW'S BALCONY" } }, { id: "applaud", at: [2, 3] },
  { id: "swap", at: [2, 4], tag: { k: "PLOT", t: "SNOW'S COVER-UP" } }, { id: "threat", at: [2, 5] }, { id: "plutarchBeetee", at: [2, 6], tag: { k: "PLOT", t: "THE SECRET PLOT BEGINS" } }, { id: "ampert", at: [2, 7] }, { id: "sabotagePlot", at: [2, 8] },
  { id: "paradise", at: [3, 0], tag: { k: "PLOT", t: "THE 50TH ARENA" } }, { id: "poison", at: [3, 1] }, { id: "newcomers", at: [3, 2], tag: { k: "PLOT", t: "HAYMITCH GOES ALONE" } },
  { id: "tankBlow", at: [3, 3] }, { id: "holds", at: [3, 4] }, { id: "mutts", at: [3, 5], tag: { k: "PLOT", t: "SNOW'S RETALIATION" } }, { id: "allies", at: [3, 6], tag: { k: "SPOILER", t: "ALLIES LOST" } },
  { id: "showdown", at: [4, 0], tag: { k: "PLOT", t: "THE FINAL SHOWDOWN" } }, { id: "boundary", at: [4, 1] }, { id: "ricochet", at: [4, 2], tag: { k: "SPOILER", t: "SILKA'S END" } }, { id: "victor", at: [4, 3], tag: { k: "SPOILER", t: "HAYMITCH WINS" } },
  { id: "returnHome", at: [4, 4], tag: { k: "SPOILER", t: "SNOW'S REVENGE" } }, { id: "fire", at: [4, 5], tag: { k: "SPOILER", t: "HIS FAMILY'S HOME" } }, { id: "lenore", at: [4, 6], tag: { k: "CANON", t: "RELATED TO LUCY GRAY BAIRD" } }, { id: "gumdrops", at: [4, 7], tag: { k: "SPOILER", t: "THE POISONED GIFT" } },
  { id: "endCard", at: [4, 7], end: true, center: true },
];
