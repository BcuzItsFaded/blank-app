import React from "react";
import { W, H, INK, clamp, lerp, ease, rand, Glow, Txt, Stars, Pines, Person, Paper } from "./art";

export type SP = { t: number; d: number; f: number };
const G: React.FC<{ children?: React.ReactNode }> = ({ children }) => <g>{children}</g>;
const pop = (t: number, at: number, dur = 0.35) => { const p = clamp((t - at) / dur); return p <= 0 ? 0 : p < 1 ? 1 + 0.18 * Math.sin(p * Math.PI) - (1 - p) * 0.4 : 1; };
const fadeIn = (t: number, at: number, dur = 0.4) => clamp((t - at) / dur);

/* ============================ shared art ============================ */
const Water: React.FC<{ f: number; y0?: number; y1?: number; moonX?: number; tint?: string }> = ({ f, y0 = 540, y1 = 770, moonX = 1530, tint }) => {
  const r = rand(5);
  return (
    <g>
      <defs><linearGradient id="waterG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#13264d" /><stop offset="1" stopColor="#060b1c" /></linearGradient></defs>
      <rect x={-100} y={y0} width={W + 200} height={y1 - y0} fill="url(#waterG)" />
      {Array.from({ length: 34 }, (_, i) => { const y = y0 + 8 + r() * (y1 - y0 - 16), x = r() * W, w = 60 + r() * 160; const dx = Math.sin((f + i * 11) / 28) * 14;
        return <path key={i} d={`M ${x + dx},${y} h ${w}`} stroke="#6f95d0" strokeWidth={2.5} opacity={0.12 + 0.25 * (0.5 + 0.5 * Math.sin((f + i * 7) / 16))} strokeLinecap="round" />; })}
      {Array.from({ length: 9 }, (_, i) => <ellipse key={i} cx={moonX + Math.sin((f + i * 9) / 20) * 16} cy={y0 + 16 + i * 22} rx={62 - i * 4} ry={4} fill="#dff1ff" opacity={0.5 - i * 0.04} />)}
      {tint && <rect x={-100} y={y0} width={W + 200} height={y1 - y0} fill={tint} opacity={0.25} />}
    </g>
  );
};
const Reeds: React.FC<{ f: number; y: number; seed?: number; n?: number; fill?: string }> = ({ f, y, seed = 2, n = 60, fill = "#04070f" }) => {
  const r = rand(seed);
  return <g>{Array.from({ length: n }, (_, i) => { const x = r() * (W + 100) - 50, h = 30 + r() * 60, sw = Math.sin((f + i * 13) / 34) * 8;
    return <path key={i} d={`M ${x},${y} Q ${x + sw * 0.4},${y - h * 0.5} ${x + sw + 6},${y - h}`} stroke={fill} strokeWidth={3 + r() * 2.5} fill="none" strokeLinecap="round" />; })}</g>;
};
const Bugs: React.FC<{ f: number; n?: number; seed?: number; c?: string }> = ({ f, n = 22, seed = 8, c = "#c7ff7a" }) => {
  const r = rand(seed);
  return <g>{Array.from({ length: n }, (_, i) => { const bx = 300 + r() * 1500, by = 380 + r() * 380, ph = r() * 60;
    const x = bx + Math.sin((f + ph) / 22) * 50, y = by + Math.cos((f + ph) / 17) * 34, o = 0.25 + 0.75 * Math.max(0, Math.sin((f + ph * 2) / 13));
    return <g key={i}><Glow x={x} y={y} r={22} k="Y" o={o * 0.8} /><circle cx={x} cy={y} r={3.5} fill={c} opacity={o} /></g>; })}</g>;
};
const Clouds: React.FC<{ f: number; y?: number; seed?: number; o?: number }> = ({ f, y = 120, seed = 6, o = 1 }) => {
  const r = rand(seed);
  return <g opacity={o}>{Array.from({ length: 6 }, (_, i) => { const w = 260 + r() * 340, cy = y + r() * 220, x = ((r() * (W + 800) + f * (0.25 + r() * 0.3)) % (W + 800)) - 400;
    return <g key={i} transform={`translate(${x} ${cy})`}>
      <ellipse cx={0} cy={0} rx={w * 0.5} ry={w * 0.09} fill="#1d2a52" opacity={0.85} />
      <ellipse cx={-w * 0.15} cy={-w * 0.06} rx={w * 0.25} ry={w * 0.08} fill="#22315e" opacity={0.85} />
      <ellipse cx={w * 0.12} cy={-w * 0.05} rx={w * 0.22} ry={w * 0.07} fill="#22315e" opacity={0.8} />
      <path d={`M ${-w * 0.42},${-w * 0.03} Q ${-w * 0.15},${-w * 0.16} ${w * 0.2},${-w * 0.1}`} stroke="#6f86c8" strokeWidth={3} fill="none" opacity={0.35} />
    </g>; })}</g>;
};
/** far shore: Pascagoula shipyard silhouettes, cranes and work lights, reflected in the river */
const FarShore: React.FC<{ f: number; y?: number }> = ({ f, y = 548 }) => {
  const lights = [[180, -40], [260, -22], [520, -60], [560, -24], [880, -30], [1640, -36], [1720, -70], [1800, -26], [960, -18], [1210, -28]];
  return (
    <g>
      <path d={`M -100,${y} L -100,${y - 24} L 140,${y - 24} L 140,${y - 46} L 320,${y - 46} L 320,${y - 20} L 460,${y - 20} L 460,${y - 70} L 640,${y - 70} L 640,${y - 18} L 1500,${y - 14} L 1580,${y - 50} L 1860,${y - 50} L 1860,${y - 22} L 2020,${y - 22} L 2020,${y} Z`} fill="#070c20" />
      {[[400, 170, 1], [700, 210, -1], [1620, 190, 1]].map(([cx, h, d], i) => (
        <g key={i} stroke="#070c20" strokeWidth={8} fill="none"><path d={`M ${cx},${y - 20} L ${cx},${y - h}`} /><path d={`M ${cx - 40 * d},${y - h + 10} L ${cx + 180 * d},${y - h + 10}`} /><path d={`M ${cx},${y - h} L ${cx + 120 * d},${y - h + 10} M ${cx},${y - h} L ${cx - 30 * d},${y - h + 10}`} strokeWidth={4} /><path d={`M ${cx + 150 * d},${y - h + 10} L ${cx + 150 * d},${y - h + 70}`} strokeWidth={2} />
          <circle cx={cx} cy={y - h - 6} r={4} fill="#ff4a4a" stroke="none" opacity={0.4 + 0.6 * (Math.floor(f / 20 + i) % 2)} /></g>
      ))}
      {lights.map(([lx, ly], i) => <g key={i}><Glow x={lx} y={y + ly} r={26} k="O" o={0.7} /><circle cx={lx} cy={y + ly} r={3} fill="#ffd98a" />
        <rect x={lx - 2.5} y={y + 6} width={5} height={70 + (i % 3) * 30} fill="#ffcf7a" opacity={0.12 + 0.06 * Math.sin((f + i * 9) / 9)} /></g>)}
    </g>
  );
};
/** the old wooden pier the men fished from */
const Pier: React.FC<{ x0?: number; x1?: number; y?: number }> = ({ x0 = 640, x1 = 1560, y = 742 }) => (
  <g>
    {Array.from({ length: Math.floor((x1 - x0) / 90) + 1 }, (_, i) => <rect key={i} x={x0 + i * 90} y={y - 6} width={14} height={60} fill="#1e140e" stroke={INK} strokeWidth={3} />)}
    <rect x={x0 - 10} y={y - 22} width={x1 - x0 + 30} height={18} fill="#3a2818" stroke={INK} strokeWidth={4} />
    {Array.from({ length: Math.floor((x1 - x0) / 46) }, (_, i) => <path key={i} d={`M ${x0 + i * 46},${y - 22} v 18`} stroke={INK} strokeWidth={1.5} opacity={0.6} />)}
    <path d={`M ${x0 - 10},${y - 20} H ${x1 + 20}`} stroke="#8a6a48" strokeWidth={2} opacity={0.5} />
    {[x0 + 30, x1 - 20].map((px) => <g key={px}><rect x={px - 6} y={y - 70} width={12} height={56} fill="#2a1c12" stroke={INK} strokeWidth={3} /><path d={`M ${px - 6},${y - 60} h 12 M ${px - 6},${y - 50} h 12`} stroke="#c9b08a" strokeWidth={2} opacity={0.5} /></g>)}
  </g>
);
const Tackle: React.FC<{ x: number; y: number; f: number }> = ({ x, y, f }) => (
  <g>
    <rect x={x} y={y - 26} width={54} height={26} rx={3} fill="#2f5a3a" stroke={INK} strokeWidth={3} /><rect x={x + 20} y={y - 32} width={14} height={7} rx={2} fill="none" stroke={INK} strokeWidth={3} />
    <path d={`M ${x + 72},${y} l 6,-34 h 32 l 6,34 Z`} fill="#8a8f98" stroke={INK} strokeWidth={3} /><path d={`M ${x + 78},${y - 34} q 16,-18 32,0`} fill="none" stroke={INK} strokeWidth={2.5} />
    <path d={`M ${x + 82},${y - 30} h 24`} stroke="#5a7ab0" strokeWidth={4} opacity={0.7 + 0.2 * Math.sin(f / 8)} />
  </g>
);

/** the river bank at night. blue = alien light spill, fog = low mist */
const Bank: React.FC<{ f: number; blue?: number; shift?: number; fog?: number; moon?: boolean; children?: React.ReactNode; front?: React.ReactNode; dim?: number; top?: React.ReactNode; pier?: boolean }> = ({ f, blue = 0, shift = 0, fog = 0.25, moon = true, children, front, dim = 0, top, pier = true }) => (
  <g>
    <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#skyN)" />
    <Stars f={f} n={120} h={430} />
    {moon && <g><Glow x={1530} y={170} r={230} k="C" o={0.45} /><circle cx={1530} cy={170} r={60} fill="#eaf6ff" stroke={INK} strokeWidth={5} /><circle cx={1514} cy={156} r={11} fill="#cfe0f0" /><circle cx={1550} cy={188} r={8} fill="#cfe0f0" /><circle cx={1538} cy={150} r={6} fill="#d8e6f2" /><path d="M 1478,190 Q 1500,226 1546,228" stroke="#b9cce0" strokeWidth={6} fill="none" opacity={0.6} /></g>}
    <Clouds f={f} />
    <Pines y={560} n={30} h={230} seed={4} fill="#0a1432" shift={shift * 0.2} f={f} ink={false} />
    <FarShore f={f} />
    <Water f={f} />
        {pier && <Pier />}
    <rect x={-200} y={760} width={W + 400} height={400} fill="#070b14" /><path d={`M -200,760 Q 600,742 1200,764 T ${W + 200},752`} stroke={INK} strokeWidth={5} fill="#0a0f1b" />
    {Array.from({ length: 3 }, (_, i) => <ellipse key={i} cx={(f * (0.4 + i * 0.2) + i * 700) % (W + 700) - 350} cy={650 + i * 60} rx={560} ry={36} fill="#6f86b8" opacity={fog * (0.18 - i * 0.04)} />)}
    <Reeds f={f + 40} y={772} seed={13} n={18} fill="#0b1222" />
    {children}
    <Reeds f={f} y={H + 10} seed={3} n={26} />
    {Array.from({ length: 26 }, (_, i) => { const r0 = rand(100 + i)(); const x = ((r0 * W + f * (0.6 + (i % 4) * 0.3)) % (W + 40)) - 20, y = 420 + ((i * 53) % 520) + Math.sin((f + i * 17) / 30) * 14; return <circle key={i} cx={x} cy={y} r={1.6 + (i % 3)} fill="#cfe2ff" opacity={0.08 + 0.1 * Math.sin((f + i * 11) / 20) ** 2} />; })}
    {front}
    {blue > 0 && <rect x={0} y={0} width={W} height={H} fill="#2a6bff" opacity={blue * 0.18 * (0.75 + 0.25 * Math.sin(f / 3))} />}
    {dim > 0 && <rect x={0} y={0} width={W} height={H} fill="#000" opacity={dim} />}
    {top}
  </g>
);

const Fisher: React.FC<{ x: number; y: number; s?: number; f: number; shirt: string; hat?: string; rod?: boolean; flip?: boolean; ang?: number; tint?: number; look?: number }> = ({ x, y, s = 1.15, f, shirt, hat, rod = true, flip = false, ang = 0, tint = 0, look = 0 }) => (
  <g>
    <Person x={x} y={y} s={s} f={f} pose={ang ? "fall" : "stand"} ang={ang} shirt={shirt} hat={hat} flip={flip} look={look} />
    {rod && !ang && <g>
      <path d={`M ${x + 26 * s * (flip ? -1 : 1)},${y - 90 * s} L ${x + (flip ? -1 : 1) * (26 * s + 270)},${y - 90 * s - 190}`} stroke="#5b3a22" strokeWidth={6} strokeLinecap="round" />
      <path d={`M ${x + (flip ? -1 : 1) * (26 * s + 270)},${y - 90 * s - 190} L ${x + (flip ? -1 : 1) * (26 * s + 285)},${y + 4}`} stroke="#9bb0d8" strokeWidth={1.6} opacity={0.7} />
      <circle cx={x + (flip ? -1 : 1) * (26 * s + 285)} cy={y + 8 + Math.sin(f / 12) * 3} r={7} fill="#ff4a4a" stroke={INK} strokeWidth={2} />
      <circle cx={x + (flip ? -1 : 1) * (26 * s + 30)} cy={y - 90 * s - 18} r={9} fill="#9aa0ac" stroke={INK} strokeWidth={2.5} />
      <ellipse cx={x + (flip ? -1 : 1) * (26 * s + 285)} cy={y + 12} rx={14 + 6 * Math.sin(f / 12)} ry={3} fill="none" stroke="#9bb0d8" strokeWidth={1.5} opacity={0.5} />
    </g>}
    {tint > 0 && <ellipse cx={x} cy={y - 80 * s} rx={46 * s} ry={110 * s} fill="#3a7bff" opacity={0.4 * tint} />}
  </g>
);
const Lantern: React.FC<{ x: number; y: number; f: number }> = ({ x, y, f }) => (
  <g><Glow x={x} y={y - 24} r={150 + Math.sin(f / 7) * 8} k="O" o={0.7} /><rect x={x - 11} y={y - 40} width={22} height={40} rx={4} fill="#2a2018" stroke={INK} strokeWidth={3} /><rect x={x - 7} y={y - 34} width={14} height={26} fill="#ffcf6a" /><path d={`M ${x - 9},${y - 40} Q ${x},${y - 56} ${x + 9},${y - 40}`} stroke={INK} strokeWidth={3} fill="none" /></g>
);

/** oval craft (not a cartoon saucer): dull hull, strobing blue lights, optional open hatch */
const Craft: React.FC<{ x: number; y: number; s?: number; f: number; open?: number; glow?: number }> = ({ x, y, s = 1, f, open = 0, glow = 1 }) => {
  const on = (i: number) => Math.floor(f / 4 + i) % 3 === 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Glow x={0} y={20} r={420} k="B" o={0.5 * glow} />
      <ellipse cx={0} cy={0} rx={270} ry={150} fill="#5c6a86" stroke={INK} strokeWidth={8} />
      <path d="M -270,0 Q 0,160 270,0 Q 0,300 -270,0 Z" fill="#3b4660" opacity={0.55} />
      <path d="M -190,-80 Q -80,-140 40,-130" stroke="#aebbd6" strokeWidth={12} fill="none" strokeLinecap="round" opacity={0.55} />
      {[-0.55, -0.2, 0.2, 0.55].map((k) => <path key={k} d={`M ${k * 270},${-150 * Math.sqrt(1 - k * k)} Q ${k * 300},0 ${k * 270},${150 * Math.sqrt(1 - k * k)}`} stroke={INK} strokeWidth={2.5} fill="none" opacity={0.45} />)}
      <ellipse cx={0} cy={-10} rx={268} ry={40} fill="none" stroke={INK} strokeWidth={3} opacity={0.5} />
      {Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * Math.PI * 2; return <circle key={i} cx={Math.cos(a) * 240} cy={-10 + Math.sin(a) * 34} r={2.4} fill="#c9d3e8" opacity={Math.sin(a) > 0 ? 0.7 : 0.3} />; })}
      <ellipse cx={0} cy={-70} rx={120} ry={46} fill="#7c8aa8" stroke={INK} strokeWidth={4} opacity={0.8} /><path d="M -90,-80 Q -40,-108 30,-104" stroke="#d8e2f4" strokeWidth={5} fill="none" opacity={0.6} />
      <ellipse cx={0} cy={118} rx={150 + 18 * Math.sin(f / 6)} ry={22} fill="#7fb8ff" opacity={0.25 * glow} />
      {Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI - Math.PI; const px = Math.cos(a) * 232, py = 40 + Math.sin(a) * -40;
        return <g key={i}>{on(i) && <Glow x={px} y={py} r={70} k="B" o={0.95} />}<circle cx={px} cy={py} r={13} fill={on(i) ? "#bfe0ff" : "#243866"} stroke={INK} strokeWidth={3} /></g>; })}
      <g transform="translate(0 70)">
        <path d={`M -62,0 L 62,0 L 62,${-6 - 76 * open} L -62,${-6 - 76 * open} Z`} fill="#050914" stroke={INK} strokeWidth={5} opacity={open > 0 ? 1 : 0} />
        {open > 0 && <ellipse cx={0} cy={-36 * open} rx={50} ry={34 * open} fill="#8fd0ff" opacity={0.9} />}
      </g>
    </g>
  );
};

/** the reported being: grey wrinkled skin, slit mouth, no nose, cone nubs for ears/nose, lobster-claw hands */
const Being: React.FC<{ x: number; y: number; s?: number; f: number; ph?: number; dark?: boolean; rim?: string; arms?: number }> = ({ x, y, s = 1, f, ph = 0, dark = false, rim = "#5fa0ff", arms = 0 }) => {
  const fl = Math.sin((f + ph) / 22) * 7, skin = dark ? "#0a0e1a" : "#9aa09a", shade = dark ? "#05080f" : "#6d746f";
  const claw = (side: number) => (
    <g transform={`translate(${side * (arms ? 70 : 52)} ${-96 - (arms ? 34 : 0)}) scale(${side} 1)`}>
      <path d={arms ? "M 0,0 L 36,-44" : "M 0,0 L 14,66"} stroke={skin} strokeWidth={13} strokeLinecap="round" />
      <g transform={`translate(${arms ? 36 : 14} ${arms ? -44 : 66}) rotate(${arms ? -20 : 8})`}><path d="M 0,0 Q 24,10 20,34 Q 12,22 4,26 Q 0,12 0,0 Z" fill={skin} stroke={dark ? rim : INK} strokeWidth={dark ? 2 : 3} /><path d="M -2,2 Q -22,14 -16,36 Q -10,22 -2,26 Z" fill={skin} stroke={dark ? rim : INK} strokeWidth={dark ? 2 : 3} /></g>
    </g>
  );
  return (
    <g transform={`translate(${x} ${y + fl}) scale(${s})`}>
      <ellipse cx={0} cy={-fl + 6} rx={46} ry={8} fill="#000" opacity={0.35} />
      {!dark && <Glow x={0} y={-120} r={170} k="C" o={0.18} />}
      <path d="M -34,-170 Q -44,-60 -26,-8 L 26,-8 Q 44,-60 34,-170 Z" fill={skin} stroke={dark ? rim : INK} strokeWidth={dark ? 3 : 5} />
      <path d="M -10,-8 L -12,26 M 10,-8 L 12,26" stroke={skin} strokeWidth={14} strokeLinecap="round" opacity={0} />
      {claw(-1)}{claw(1)}
      <rect x={-12} y={-190} width={24} height={30} fill={skin} />
      <path d="M 0,-292 C 56,-292 62,-214 30,-186 Q 0,-170 -30,-186 C -62,-214 -56,-292 0,-292 Z" fill={skin} stroke={dark ? rim : INK} strokeWidth={dark ? 3 : 5} />
      {!dark && <g>
        <path d="M 10,-288 C 52,-280 60,-216 30,-188 Q 14,-178 4,-178 C 36,-210 40,-262 10,-288 Z" fill="#000" opacity={0.18} />
        <path d="M 8,-168 Q 34,-120 26,-10 L 12,-10 Q 22,-110 4,-168 Z" fill="#000" opacity={0.16} />
        {[-140, -116, -92, -68, -44].map((yy, i) => <path key={yy} d={`M ${-26 + (i % 2) * 6},${yy} q 14,${i % 2 ? 5 : -5} 26,0 q 8,4 18,-2`} stroke={shade} strokeWidth={2.4} fill="none" opacity={0.7} />)}
        <path d="M -36,-170 Q -46,-60 -28,-10" stroke="#cfe6ff" strokeWidth={3} fill="none" opacity={0.35} />
        <path d="M -34,-262 q 14,8 28,-2 M 6,-266 q 14,8 28,2 M -28,-236 q 12,6 22,-2 M 8,-240 q 12,6 22,2 M -18,-206 q 10,6 18,0" stroke={shade} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.8} />
        <path d="M -36,-240 q 12,10 24,8 M 36,-240 q -12,10 -24,8" stroke="#05060a" strokeWidth={9} fill="none" strokeLinecap="round" />
        <path d="M -52,-246 l -16,-8 l 4,16 Z M 52,-246 l 16,-8 l -4,16 Z M 0,-230 l -5,14 h 10 Z" fill={skin} stroke={INK} strokeWidth={2.5} />
        <path d="M -12,-198 H 12" stroke="#05060a" strokeWidth={4} strokeLinecap="round" />
      </g>}
    </g>
  );
};

const Caption2: React.FC<{ x: number; y: number; s: number; c?: string; t: number; at: number; children: React.ReactNode; w?: number }> = ({ x, y, s, c = "#fff3df", t, at, children, w = 700 }) => (
  <g transform={`translate(${x} ${Math.max(y, 270)}) scale(${pop(t, at, 0.4)})`}><Txt x={0} y={0} s={s} c={c} w={w}>{children}</Txt></g>
);
const Burst: React.FC<{ f: number; n?: number }> = ({ f, n = 24 }) => (
  <g transform="translate(960 480)">{Array.from({ length: n }, (_, i) => <path key={i} d={`M 0,0 L ${Math.cos((i / n) * 6.283 + f / 160) * 1800},${Math.sin((i / n) * 6.283 + f / 160) * 1800} L ${Math.cos(((i + 0.5) / n) * 6.283 + f / 160) * 1800},${Math.sin(((i + 0.5) / n) * 6.283 + f / 160) * 1800} Z`} fill={i % 2 ? "#3b0f14" : "#1a0b12"} />)}</g>
);
const Dark: React.FC<{ c?: string; f?: number }> = ({ c = "#080b18" }) => <rect width={W} height={H} fill={c} />;
const Flash: React.FC<{ t: number; at: number }> = ({ t, at }) => { const k = t - at; return k > 0 && k < 0.5 ? <rect width={W} height={H} fill="#fff" opacity={0.85 * (1 - k / 0.5)} /> : null; };

/* ============================ SECTION 0 — THE HOOK ============================ */
const riverNight: React.FC<SP> = ({ t, d, f }) => (
  <Bank f={f} front={<G><Bugs f={f} /></G>}>
    <Tackle x={1340} y={816} f={f} /><Lantern x={1090} y={796} f={f} />
    <Fisher x={930} y={804} f={f} shirt="#b5532e" hat="#6a7a8a" /><Fisher x={1260} y={810} f={f} shirt="#3a6aa8" rod flip look={-2} />
  </Bank>
);
const blueLight: React.FC<SP> = ({ t, d, f }) => {
  const k = clamp((t - 0.6) / (d - 0.8));
  return (
    <Bank f={f} blue={ease(k)} front={<G><Bugs f={f} /></G>}>
      <Glow x={1700} y={540} r={120 + k * 420} k="B" o={0.4 + 0.5 * k} />
      <Lantern x={1090} y={796} f={f} />
      <ellipse cx={880} cy={812} rx={160 * k} ry={14} fill="#000" opacity={0.5 * k} transform="rotate(-6 880 812)" />
      <Fisher x={930} y={804} f={f} shirt="#b5532e" hat="#6a7a8a" /><Fisher x={1260} y={810} f={f} shirt="#3a6aa8" rod flip look={-2} />
    </Bank>
  );
};
const emerge: React.FC<SP> = ({ t, d, f }) => {
  const open = ease(clamp((t - 0.5) / 0.8)), out = clamp((t - 1.2) / (d - 1.6));
  return (
    <Bank f={f} blue={0.9}>
      <Craft x={1300} y={420} s={0.95} f={f} open={open} />
      {[0, 1, 2].map((i) => <Being key={i} x={1300 + (i - 1) * 190 - (1 - out) * (i - 1) * 100} y={lerp(out, 560, 810 - Math.abs(i - 1) * 10, 0, 1)} s={0.78} f={f} ph={i * 15} dark rim="#7fb0ff" />)}
      <Fisher x={760} y={810} f={f} shirt="#b5532e" hat="#6a7a8a" rod={false} tint={clamp((t - d * 0.5) / 0.6)} /><Fisher x={600} y={816} f={f} shirt="#3a6aa8" rod={false} tint={clamp((t - d * 0.6) / 0.6)} />
    </Bank>
  );
};
const disturbing: React.FC<SP> = ({ t, d, f }) => (
  <Bank f={f} dim={0.45} blue={0.3} top={<g transform={`translate(1160 380) scale(${pop(t, 0.2, 0.5)})`}><Txt x={0} y={0} s={96} c="#fff3df">THE MOST DISTURBING PART</Txt><Txt x={0} y={116} s={96} c="#ff6a5a">ISN'T THE ENCOUNTER</Txt></g>}>
    <Craft x={1500} y={330} s={0.5} f={f} glow={0.5} />
  </Bank>
);
const Reel: React.FC<{ x: number; y: number; f: number; dir?: number }> = ({ x, y, f, dir = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${f * 9 * dir})`}><circle r={52} fill="#e8e0cf" stroke={INK} strokeWidth={5} /><circle r={18} fill="#222" stroke={INK} strokeWidth={3} />{[0, 60, 120, 180, 240, 300].map((a) => <path key={a} d="M 0,-18 L 0,-42" stroke={INK} strokeWidth={6} transform={`rotate(${a})`} />)}</g>
);
const Recorder: React.FC<{ x: number; y: number; s?: number; f: number; rec?: boolean }> = ({ x, y, s = 1, f, rec = true }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-190} y={-100} width={380} height={200} rx={18} fill="#3a3a40" stroke={INK} strokeWidth={7} />
    <rect x={-160} y={-76} width={320} height={112} rx={10} fill="#16171c" stroke={INK} strokeWidth={4} />
    <Reel x={-76} y={-20} f={f} /><Reel x={76} y={-20} f={f} dir={1} />
    <rect x={-150} y={54} width={300} height={28} rx={6} fill="#25262c" />
    {[-110, -50, 10, 70].map((bx) => <rect key={bx} x={bx} y={58} width={44} height={20} rx={3} fill="#8c8c94" stroke={INK} strokeWidth={2} />)}
    {rec && <g><Glow x={140} y={-92} r={40} k="R" o={0.5 + 0.5 * Math.sin(f / 6)} /><circle cx={140} cy={-92} r={7} fill="#ff3b3b" opacity={0.6 + 0.4 * Math.sin(f / 6)} /></g>}
  </g>
);
const Table: React.FC<{ x: number; y: number; w?: number }> = ({ x, y, w = 1100 }) => <g><rect x={x - w / 2} y={y} width={w} height={26} fill="#5a3b24" stroke={INK} strokeWidth={6} /><rect x={x - w / 2 + 40} y={y + 26} width={22} height={230} fill="#3a2616" stroke={INK} strokeWidth={4} /><rect x={x + w / 2 - 62} y={y + 26} width={22} height={230} fill="#3a2616" stroke={INK} strokeWidth={4} /></g>;
const Sit: React.FC<{ x: number; y: number; s?: number; shirt: string; flip?: boolean; f: number; down?: boolean }> = ({ x, y, s = 1, shirt, flip, f, down }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <rect x={-60} y={-12} width={120} height={20} rx={8} fill="#25283a" stroke={INK} strokeWidth={4} />
    <rect x={-24} y={-170} width={48} height={160} rx={18} fill={shirt} stroke={INK} strokeWidth={4} />
    <circle cx={0} cy={-200 + (down ? 12 : 0) + Math.sin(f / 30) * 2} r={28} fill="#e8a870" stroke={INK} strokeWidth={4} />
    <path d="M -28,-206 Q -24,-236 2,-232 Q 28,-230 28,-206 Q 12,-218 -28,-206 Z" fill="#3a2418" stroke={INK} strokeWidth={3} />
    <g transform={`translate(0 ${(down ? 12 : 0) + Math.sin(f / 30) * 2})`}>
      <path d="M 8,-226 Q 30,-216 26,-192 Q 18,-178 6,-174 Q 22,-196 8,-226 Z" fill="#c9824e" opacity={0.45} />
      <path d="M 2,-210 l 8,1 M 14,-209 l 8,-1" stroke={INK} strokeWidth={2.6} strokeLinecap="round" />
      <circle cx={8} cy={down ? -200 : -202} r={3.4} fill={INK} /><circle cx={19} cy={down ? -200 : -202} r={3.4} fill={INK} />
      <path d="M 14,-198 q 6,5 1,8" stroke="#b8703e" strokeWidth={2.2} fill="none" />
      <path d={down ? "M 6,-182 q 7,-4 14,0" : "M 6,-184 q 7,3 14,0"} stroke={INK} strokeWidth={2.4} fill="none" strokeLinecap="round" />
      <ellipse cx={-24} cy={-200} rx={5} ry={8} fill="#e19a62" stroke={INK} strokeWidth={2} />
    </g>
    <path d="M -24,-170 L -8,-152 L 0,-168 L 8,-152 L 24,-170" fill="none" stroke={INK} strokeWidth={3} />
    <path d="M 4,-166 Q 22,-160 22,-120 L 22,-20 L 6,-14 Z" fill="#000" opacity={0.16} />
    <path d="M 20,-140 L 70,-84" stroke={INK} strokeWidth={21} strokeLinecap="round" /><path d="M 20,-140 L 70,-84" stroke={shirt} strokeWidth={15} strokeLinecap="round" /><circle cx={74} cy={-80} r={10} fill="#e9a874" stroke={INK} strokeWidth={3} />
  </g>
);
const tapeSecret: React.FC<SP> = ({ t, d, f }) => (
  <g>
    <Dark c="#0b0d16" /><Glow x={1180} y={140} r={620} k="O" o={0.28} />
    <rect x={560} y={160} width={1240} height={400} fill="#141826" /><rect x={560} y={560} width={1240} height={14} fill="#06070c" />
    <Sit x={820} y={700} s={1.5} shirt="#b5532e" f={f} down /><Sit x={1560} y={700} s={1.5} shirt="#3a6aa8" f={f} flip down />
    <Table x={1190} y={700} w={1000} />
    <Recorder x={1190} y={640} s={0.62} f={f} />
    <g opacity={0.5 + 0.2 * Math.sin(f / 6)}><Glow x={1190} y={640} r={160} k="R" o={0.4} /></g>
    <rect x={560} y={160} width={1240} height={720} fill="#000" opacity={0.25} />
    <g transform={`translate(1180 240) scale(${pop(t, 0.5, 0.4)})`}><Txt x={0} y={0} s={76} c="#fff3df">THEY THOUGHT</Txt><Txt x={0} y={86} s={76} c="#ff6a5a">NOBODY WAS LISTENING</Txt></g>
  </g>
);
const brand: React.FC<SP> = ({ t, d, f }) => (
  <g>
    <Dark c="#0a0d16" /><Burst f={f} /><Glow x={960} y={480} r={760} k="R" o={0.5} />
    <g transform={`translate(960 200) scale(${pop(t, 0.3, 0.45)})`}><Txt x={0} y={0} s={60} c="#9fe8ff" sp={10}>WELCOME TO</Txt><Txt x={0} y={150} s={140} c="#fff3df" sp={4}>ESCAPE ANOMALY</Txt><Txt x={0} y={260} s={92} c="#ff6a5a" sp={14}>STORIES</Txt></g>
  </g>
);
const subscribe: React.FC<SP> = ({ t, d, f }) => {
  const click = clamp((t - d * 0.5) / 0.25), sub = click > 0.6;
  return (
    <g>
      <Dark c="#0a0d16" /><Burst f={f} /><Glow x={960} y={480} r={800} k="R" o={0.45} />
      <g transform={`translate(660 150) scale(${pop(t, 0.2, 0.4)})`}><rect x={-130} y={-56} width={260} height={112} rx={56} fill="#fff3df" stroke={INK} strokeWidth={6} /><g transform="translate(-72 0) scale(0.62)"><path d="M -60,12 L -60,-12 L -44,-12 L -28,-44 Q -14,-46 -12,-28 L -16,-12 H 14 Q 26,-10 22,4 Q 24,16 12,18 H -40 Z" fill="#1a1d2b" /></g><Txt x={34} y={14} s={44} c="#1a1d2b" stroke={0}>LIKE</Txt></g>
      <g transform={`translate(1060 150) scale(${pop(t, 0.6, 0.4)})`}><rect x={-230} y={-56} width={460} height={112} rx={20} fill={sub ? "#555a6a" : "#ff2a2a"} stroke={INK} strokeWidth={6} /><Txt x={0} y={22} s={70} c="#fff">{sub ? "SUBSCRIBED" : "SUBSCRIBE"}</Txt></g>
      <g transform={`translate(1420 150) scale(${pop(t, 1.0, 0.4)}) rotate(${sub ? Math.sin(f / 3) * 14 : 0})`}><path d="M 0,-44 Q 40,-44 40,2 V 24 L 56,40 H -56 L -40,24 V 2 Q -40,-44 0,-44 Z" fill="#ffd23f" stroke={INK} strokeWidth={6} /><circle cx={0} cy={54} r={12} fill="#ffd23f" stroke={INK} strokeWidth={5} /></g>
      {click > 0 && <g transform={`translate(${1180 - 40 * (1 - click)} ${230 + 80 * (1 - click)}) scale(${1 - 0.15 * Math.sin(click * 3.14)})`}><path d="M 0,0 L 0,70 L 20,52 L 34,84 L 48,78 L 34,46 L 60,44 Z" fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" /></g>}
    </g>
  );
};
const titleCard: React.FC<SP> = ({ t, d, f }) => (
  <Bank f={f} dim={0.35} blue={0.25} top={<G>
    <g transform={`translate(1160 270) scale(${pop(t, 0.2, 0.5)})`}><Txt x={0} y={0} s={150} c="#fff3df">THE PASCAGOULA</Txt><Txt x={0} y={150} s={150} c="#ff6a5a">ABDUCTION</Txt></g>
    <g transform={`translate(1160 540) scale(${pop(t, 1.0, 0.4)})`}><rect x={-300} y={-48} width={600} height={90} fill="#ffd23f" stroke={INK} strokeWidth={6} /><Txt x={0} y={20} s={62} c="#10131f" stroke={0} sp={4}>MISSISSIPPI · 1973</Txt></g></G>}>
    <Craft x={1500} y={310} s={0.45} f={f} glow={0.6} />
  </Bank>
);

/* ============================ SECTION 1 — THE ENCOUNTER ============================ */
const dateCard: React.FC<SP> = ({ t, d, f }) => (
  <Bank f={f} front={<G><Bugs f={f} /></G>}>
    <Tackle x={1340} y={816} f={f} /><Lantern x={1090} y={796} f={f} />
    <Fisher x={930} y={804} f={f} shirt="#b5532e" hat="#6a7a8a" /><Fisher x={1260} y={810} f={f} shirt="#3a6aa8" rod flip look={-2} />
    <g transform={`translate(1180 280) scale(${pop(t, 0.3, 0.4)})`}>
      <Paper x={0} y={0} w={800} h={170}><Txt x={0} y={22} s={84} c="#1a1d2b" stroke={0}>OCTOBER 11, 1973</Txt><Txt x={0} y={62} s={38} c="#b3202a" stroke={0} w={600} sp={3}>PASCAGOULA, MISSISSIPPI</Txt></Paper>
    </g>
  </Bank>
);
const Nameplate: React.FC<{ x: number; y: number; label: string; sub: string; t: number; at: number; c: string }> = ({ x, y, label, sub, t, at, c }) => (
  <g transform={`translate(${x} ${y}) scale(${pop(t, at, 0.4)})`}><rect x={-190} y={-44} width={380} height={96} rx={10} fill={c} stroke={INK} strokeWidth={5} /><Txt x={0} y={4} s={44} c="#10131f" stroke={0} sp={2}>{label}</Txt><Txt x={0} y={40} s={32} c="#10131f" stroke={0} w={600}>{sub}</Txt></g>
);
const dread: React.FC<SP> = ({ t, d, f }) => (
  <Bank f={f} fog={0.7} blue={0.1}>
    <Lantern x={1090} y={796} f={f} />
    <Fisher x={930} y={804} f={f} shirt="#b5532e" hat="#6a7a8a" /><Fisher x={1260} y={810} f={f} shirt="#3a6aa8" rod flip look={-2} />
    <Nameplate x={880} y={470} label="CHARLES HICKSON" sub="AGE 42" t={t} at={0.5} c="#ffb12a" /><Nameplate x={1340} y={470} label="CALVIN PARKER" sub="AGE 19" t={t} at={1.1} c="#9fe8ff" /><path d="M 900,522 L 930,570 M 1320,522 L 1270,575" stroke="#fff3df" strokeWidth={3} opacity={0.7} />
  </Bank>
);
const buzz: React.FC<SP> = ({ t, d, f }) => {
  const k = (t % 1.2) / 1.2;
  return (
    <Bank f={f} blue={0.15}>
      <Lantern x={1090} y={796} f={f} />
      <Fisher x={930} y={804} f={f} shirt="#b5532e" hat="#6a7a8a" ang={0} look={1} /><Fisher x={1260} y={810} f={f} shirt="#3a6aa8" rod flip look={2} />
      {[0, 1, 2, 3].map((i) => { const kk = (k + i / 4) % 1; return <path key={i} d={`M ${1560 + kk * 300},${470 - kk * 120} q 40,${120 + kk * 120} 0,${240 + kk * 240}`} stroke="#7fb0ff" strokeWidth={6} fill="none" opacity={0.55 * (1 - kk)} strokeLinecap="round" />; })}
      <Txt x={1520} y={420} s={70} c="#9fe8ff" o={0.5 + 0.4 * Math.sin(f / 2.5)} rot={-6}>BZZZZ…</Txt>
    </Bank>
  );
};
const blueFlash: React.FC<SP> = ({ t, d, f }) => (
  <Bank f={f} blue={0.7}>
    <Craft x={1250} y={400} s={1.0} f={f} />
    <Fisher x={640} y={816} f={f} shirt="#b5532e" hat="#6a7a8a" rod={false} look={3} /><Fisher x={470} y={822} f={f} shirt="#3a6aa8" rod={false} look={3} />
    <Flash t={t} at={0.15} />
  </Bank>
);
const policeThought: React.FC<SP> = ({ t, d, f }) => {
  const a = Math.floor(f / 6) % 2 === 0;
  return (
    <Bank f={f} blue={0.5}>
      <Craft x={1400} y={420} s={0.8} f={f} />
      <Fisher x={640} y={816} f={f} shirt="#3a6aa8" rod={false} look={3} />
      <g transform={`translate(760 360) scale(${pop(t, 0.4, 0.4)})`}>
        <ellipse cx={200} cy={0} rx={250} ry={120} fill="#fff3df" stroke={INK} strokeWidth={6} /><circle cx={-20} cy={130} r={16} fill="#fff3df" stroke={INK} strokeWidth={5} /><circle cx={-60} cy={176} r={9} fill="#fff3df" stroke={INK} strokeWidth={4} />
        <Txt x={200} y={-6} s={70} c="#1a1d2b" stroke={0}>"POLICE?"</Txt>
        <g transform="translate(200 60)"><rect x={-60} y={-14} width={50} height={20} rx={6} fill="#ff4a4a" opacity={a ? 1 : 0.3} stroke={INK} strokeWidth={3} /><rect x={10} y={-14} width={50} height={20} rx={6} fill="#4f7bff" opacity={a ? 0.3 : 1} stroke={INK} strokeWidth={3} /></g>
      </g>
    </Bank>
  );
};
const notPolice: React.FC<SP> = ({ t, d, f }) => {
  const a = Math.floor(f / 6) % 2 === 0;
  return (
    <g>
      <Dark c="#0a0d1a" /><Glow x={620} y={500} r={460} k="B" o={0.35} />
      <g transform={`translate(640 520) scale(${pop(t, 0.2, 0.4)})`}>
        <rect x={-210} y={-70} width={420} height={110} rx={26} fill="#e8e8f0" stroke={INK} strokeWidth={6} /><path d="M -120,-70 L -80,-130 H 80 L 120,-70 Z" fill="#cfd4e4" stroke={INK} strokeWidth={6} />
        <circle cx={-120} cy={44} r={36} fill="#1a1c28" stroke={INK} strokeWidth={6} /><circle cx={120} cy={44} r={36} fill="#1a1c28" stroke={INK} strokeWidth={6} />
        <rect x={-50} y={-150} width={50} height={22} rx={6} fill="#ff4a4a" opacity={a ? 1 : 0.3} stroke={INK} strokeWidth={3} /><rect x={0} y={-150} width={50} height={22} rx={6} fill="#4f7bff" opacity={a ? 0.3 : 1} stroke={INK} strokeWidth={3} />
      </g>
      <Craft x={1380} y={500} s={0.78} f={f} />
      <g transform={`translate(960 520) scale(${pop(t, d * 0.45, 0.3)})`}><Txt x={0} y={90} s={260} c="#ff3b3b">≠</Txt></g>
      <Caption2 x={1180} y={180} s={80} t={t} at={d * 0.5}>NOTHING LIKE A POLICE VEHICLE</Caption2>
    </g>
  );
};
const hatch: React.FC<SP> = ({ t, d, f }) => {
  const open = ease(clamp((t - 0.4) / 1.0)), out = clamp((t - 1.6) / (d - 2));
  return (
    <Bank f={f} blue={0.85}>
      <Craft x={1250} y={420} s={1.0} f={f} open={open} />
      {[0, 1, 2].map((i) => <Being key={i} x={1250 + (i - 1) * 200} y={lerp(out, 570, 810, 0, 1)} s={0.8} f={f} ph={i * 17} dark rim="#7fb0ff" />).map((b, i) => (out > i * 0.28 || i < 0 ? b : null))}
      <Fisher x={560} y={818} f={f} shirt="#b5532e" hat="#6a7a8a" rod={false} look={3} />
    </Bank>
  );
};

/* ============================ SECTION 2 — THE CREATURES ============================ */
const Labels: React.FC<{ items: { x: number; y: number; tx: number; ty: number; l: string }[]; t: number; at: number; gap: number }> = ({ items, t, at, gap }) => (
  <g>{items.map((it, i) => { const p = clamp((t - at - i * gap) / 0.3); return (
    <g key={i} opacity={p}><path d={`M ${it.x},${it.y} L ${it.tx},${it.ty}`} stroke="#ffd23f" strokeWidth={4} /><circle cx={it.x} cy={it.y} r={9} fill="#ffd23f" stroke={INK} strokeWidth={3} />
      <g transform={`translate(${it.tx} ${it.ty})`}><rect x={-6} y={-40} width={it.l.length * 25 + 24} height={56} fill="#0a0d18" stroke="#ffd23f" strokeWidth={3} /><Txt x={8} y={4} s={40} a="start" c="#fff3df" stroke={0}>{it.l}</Txt></g></g>); })}</g>
);
const creatureClose: React.FC<SP> = ({ t, d, f }) => (
  <g>
    <Dark c="#070a14" /><Glow x={1000} y={540} r={720} k="B" o={0.22} />
    <g transform="translate(1000 900)"><Being x={0} y={0} s={2.4} f={f} /></g>
    <Labels t={t} at={0.6} gap={1.1} items={[
      { x: 940, y: 300, tx: 1260, ty: 270, l: "GREY, WRINKLED SKIN" }, { x: 1010, y: 400, tx: 1220, ty: 420, l: "UNUSUAL FACIAL FEATURES" }, { x: 1140, y: 800, tx: 1300, ty: 680, l: "CLAW-LIKE HANDS" },
    ]} />
  </g>
);
const floatScene: React.FC<SP> = ({ t, d, f }) => {
  const k = clamp(t / d);
  return (
    <Bank f={f} blue={0.55}>
      {[0, 1, 2].map((i) => <Being key={i} x={lerp(k, 1700 - i * 60, 1040 + i * 130, 0, 1)} y={800 - i * 6} s={0.82 - i * 0.04} f={f} ph={i * 21} dark={false} />)}
      {[0, 1, 2].map((i) => <ellipse key={i} cx={lerp(k, 1700 - i * 60, 1040 + i * 130, 0, 1)} cy={812} rx={60} ry={9} fill="#000" opacity={0.4} />)}
      <Fisher x={600} y={818} f={f} shirt="#b5532e" hat="#6a7a8a" rod={false} look={3} /><Fisher x={440} y={824} f={f} shirt="#3a6aa8" rod={false} look={3} />
      <Caption2 x={1180} y={200} s={74} c="#9fe8ff" t={t} at={0.6}>THEY DIDN'T SEEM TO WALK</Caption2>
    </Bank>
  );
};
const grabbed: React.FC<SP> = ({ t, d, f }) => {
  const k = ease(clamp((t - 0.3) / (d * 0.7)));
  return (
    <Bank f={f} blue={0.7}>
      <Being x={lerp(k, 1250, 940, 0, 1)} y={812} s={0.95} f={f} ph={5} arms={1} /><Being x={lerp(k, 1500, 1160, 0, 1)} y={822} s={0.85} f={f} ph={30} arms={1} />
      <Fisher x={760} y={816} f={f} shirt="#b5532e" hat="#6a7a8a" rod={false} look={3} />
      <Flash t={t} at={d * 0.7} />
    </Bank>
  );
};
const Body: React.FC<{ x: number; y: number; s: number; c: string; w: number; f: number; shake?: number }> = ({ x, y, s, c, w, f, shake = 0 }) => (
  <g transform={`translate(${x + Math.sin(f * 3) * shake} ${y}) scale(${s})`}>
    <circle cx={0} cy={-300} r={46} fill="none" stroke={c} strokeWidth={w} />
    <rect x={-48} y={-244} width={96} height={170} rx={30} fill="none" stroke={c} strokeWidth={w} />
    <path d="M -48,-230 L -110,-110 M 48,-230 L 110,-110 M -26,-74 L -34,60 M 26,-74 L 34,60" stroke={c} strokeWidth={w} strokeLinecap="round" fill="none" />
  </g>
);
const paralysis: React.FC<SP> = ({ t, d, f }) => {
  const k = clamp((t - 0.3) / (d - 0.6));
  return (
    <g>
      <Dark c="#080b18" />
      <Body x={1180} y={900} s={1.8} c="#3d4a78" w={8} f={f} shake={(1 - k) * 4} />
      <g clipPath="url(#pclip)"><defs><clipPath id="pclip"><rect x={0} y={1000 - 880 * k} width={W} height={1100} /></clipPath></defs><Body x={1180} y={900} s={1.8} c="#6fb0ff" w={10} f={f} /></g>
      <g transform={`translate(1180 160) scale(${pop(t, 0.8, 0.4)})`}><rect x={-330} y={-60} width={660} height={110} fill="#d93a3a" stroke={INK} strokeWidth={6} /><Txt x={0} y={26} s={80} sp={4}>IMMOBILIZED</Txt></g>
    </g>
  );
};
const cantFight: React.FC<SP> = ({ t, d, f }) => (
  <g>
    <Dark c="#080b18" /><Glow x={1180} y={540} r={620} k="R" o={0.15} />
    <Body x={1180} y={960} s={1.8} c="#6fb0ff" w={10} f={f} />
    {[-1, 1].map((sd) => <g key={sd} opacity={0.9}><path d={`M ${1180 + sd * 150},${700} l ${sd * 90},${-20}`} stroke="#ff5a5a" strokeWidth={10} strokeLinecap="round" opacity={0.6 + 0.4 * Math.sin(f / 3)} /></g>)}
    <Caption2 x={1180} y={180} s={120} c="#ff5a5a" t={t} at={0.3}>HE COULDN'T FIGHT BACK</Caption2>
  </g>
);
const cantEscape: React.FC<SP> = ({ t, d, f }) => (
  <Bank f={f} blue={0.6} dim={0.1}>
    <Being x={1450} y={806} s={0.9} f={f} /><Being x={1620} y={812} s={0.82} f={f} ph={20} />
    <Fisher x={740} y={816} f={f} shirt="#b5532e" hat="#6a7a8a" rod={false} tint={1} />
    <g transform="translate(900 780)">{[0, 1, 2].map((i) => <path key={i} d={`M ${i * 40},${-40 - i * 10} l 90,0`} stroke="#9fe8ff" strokeWidth={5} opacity={0.2 + 0.2 * Math.sin(f / 4 + i)} />)}</g>
    <Caption2 x={1180} y={200} s={120} c="#ff5a5a" t={t} at={0.2}>HE COULDN'T ESCAPE</Caption2>
  </Bank>
);
const lifted: React.FC<SP> = ({ t, d, f }) => {
  const k = ease(clamp((t - 0.4) / (d - 0.8)));
  return (
    <Bank f={f} blue={0.9}>
      <Craft x={1250} y={300} s={0.95} f={f} open={1} />
      <Beam2 x={1250} y0={360} y1={800} f={f} />
      <g transform={`translate(1250 ${800 - 420 * k}) rotate(${-90 + 8 * Math.sin(f / 10)})`}><Person x={0} y={0} s={1.0} pose="stand" shirt="#b5532e" hat="#6a7a8a" /></g>
      <Being x={1080} y={810} s={0.8} f={f} ph={5} /><Being x={1430} y={812} s={0.8} f={f} ph={25} />
    </Bank>
  );
};
const Beam2: React.FC<{ x: number; y0: number; y1: number; f: number }> = ({ x, y0, y1, f }) => (
  <g><polygon points={`${x - 60},${y0} ${x + 60},${y0} ${x + 260},${y1} ${x - 260},${y1}`} fill="url(#beamG)" opacity={0.75} />
    {Array.from({ length: 5 }, (_, i) => { const k = (f / 40 + i / 5) % 1; return <ellipse key={i} cx={x} cy={y0 + (y1 - y0) * k} rx={60 + 200 * k} ry={8 + 18 * k} fill="none" stroke="#e8fbff" strokeWidth={4} opacity={0.5 * (1 - k)} />; })}</g>
);
const parker: React.FC<SP> = ({ t, d, f }) => {
  const k = clamp((t - 0.3) / (d - 0.6));
  return (
    <Bank f={f} blue={0.5} dim={0.15 + 0.7 * ease(k)} top={<g transform={`translate(1060 330) scale(${pop(t, 0.3, 0.4)})`}><Txt x={0} y={0} s={90} c="#fff3df">CALVIN PARKER</Txt><Txt x={0} y={90} s={64} c="#9fe8ff" w={600}>REPORTED LOSING CONSCIOUSNESS</Txt></g>}>
      <Fisher x={1180} y={816} f={f} shirt="#3a6aa8" rod={false} ang={-80 * ease(k)} />
      <Craft x={1560} y={360} s={0.55} f={f} glow={0.7} />
    </Bank>
  );
};
const insideQ: React.FC<SP> = ({ t, d, f }) => (
  <g>
    <Dark c="#05070f" /><Glow x={1180} y={500} r={620} k="C" o={0.25 + 0.1 * Math.sin(f / 8)} />
    <ellipse cx={1180} cy={640} rx={520} ry={300} fill="none" stroke="#2f4a8a" strokeWidth={8} opacity={0.6} /><ellipse cx={1180} cy={640} rx={380} ry={210} fill="none" stroke="#2f4a8a" strokeWidth={5} opacity={0.4} />
    <Txt x={1180} y={780} s={380} c="#9fe8ff" o={0.55 + 0.35 * Math.sin(f / 7)}>?</Txt>
    <Caption2 x={1180} y={160} s={92} t={t} at={0.3}>WHAT HAPPENED INSIDE…</Caption2>
  </g>
);

/* ============================ SECTION 3 — INSIDE THE UNKNOWN ============================ */
const Interior: React.FC<{ f: number; children?: React.ReactNode }> = ({ f, children }) => (
  <g>
    <rect width={W} height={H} fill="#0a1224" />
    <ellipse cx={1180} cy={560} rx={1100} ry={620} fill="#101c3a" stroke="#1c2f5c" strokeWidth={14} />
    {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M ${1180 + Math.cos((i / 9) * 6.283) * 1100},${560 + Math.sin((i / 9) * 6.283) * 620} L 1180,560`} stroke="#18285a" strokeWidth={3} opacity={0.6} />)}
    <Glow x={1180} y={560} r={700} k="B" o={0.28} />
    {Array.from({ length: 10 }, (_, i) => { const a = Math.PI * (0.08 + i * 0.094) + Math.PI; const px = 1180 + Math.cos(a) * 960, py = 560 + Math.sin(a) * 540; const on = Math.floor(f / 7 + i * 3) % 4;
      return <g key={i} transform={`translate(${px} ${py}) rotate(${(a * 180) / Math.PI + 90})`}><rect x={-46} y={-14} width={92} height={28} rx={8} fill="#0a1430" stroke="#2a4a90" strokeWidth={3} />{[0, 1, 2, 3].map((k) => <rect key={k} x={-38 + k * 20} y={-6} width={14} height={12} rx={3} fill={k === on ? "#9fe8ff" : "#1f3a78"} />)}</g>; })}
    {Array.from({ length: 4 }, (_, i) => <ellipse key={i} cx={1180} cy={560} rx={300 + i * 200} ry={170 + i * 115} fill="none" stroke="#2a4a90" strokeWidth={2} opacity={0.25} strokeDasharray="14 22" transform={`rotate(${(f * (i % 2 ? 0.2 : -0.2)) % 360} 1180 560)`} />)}
    {children}
  </g>
);
const eyeDevice: React.FC<SP> = ({ t, d, f }) => {
  const ex = 1180 + Math.sin(f / 22) * 50, ey = 330 + Math.cos(f / 28) * 18, sc = ease(clamp(t / 0.8));
  return (
    <Interior f={f}>
      <g transform={`translate(1180 330) scale(${sc})`}>
        <path d="M 0,-330 L 0,-120" stroke="#3a4a7a" strokeWidth={22} />
        <ellipse cx={0} cy={0} rx={190} ry={120} fill="#c9d4e8" stroke={INK} strokeWidth={8} /><circle cx={(ex - 1180) * 0.5} cy={(ey - 330) * 0.5} r={84} fill="#2a6bff" stroke={INK} strokeWidth={7} /><circle cx={(ex - 1180) * 0.7} cy={(ey - 330) * 0.7} r={38} fill="#050914" /><circle cx={(ex - 1180) * 0.7 - 14} cy={(ey - 330) * 0.7 - 14} r={11} fill="#fff" opacity={0.9} />
      </g>
      <polygon points={`1180,420 ${1180 - 200},840 ${1180 + 200},840`} fill="#9fe8ff" opacity={0.22 + 0.08 * Math.sin(f / 4)} />
      <g transform="translate(1180 780) rotate(-90)"><Person x={0} y={0} s={1.0} pose="stand" shirt="#b5532e" hat="#6a7a8a" /></g>
      <rect x={800} y={800} width={760} height={20} fill="#1c2a52" stroke={INK} strokeWidth={4} />
    </Interior>
  );
};
const specimen: React.FC<SP> = ({ t, d, f }) => (
  <Interior f={f}>
    <g transform="translate(1180 600)"><rect x={-360} y={-230} width={720} height={420} rx={40} fill="#0c1a3a" stroke="#4a78d0" strokeWidth={8} opacity={0.9} />
      <g transform="translate(0 20) rotate(-90)"><Person x={0} y={0} s={1.0} pose="stand" shirt="#b5532e" hat="#6a7a8a" /></g>
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${-300 + i * 200},-210 v ${390}`} stroke="#7fb0ff" strokeWidth={3} opacity={0.25} />)}
    </g>
    <g transform="translate(1180 900)"><rect x={-300} y={-30} width={600} height={60} fill="#e8e0cf" stroke={INK} strokeWidth={5} /><Txt x={0} y={14} s={40} c="#10131f" stroke={0} sp={3}>SPECIMEN · HUMAN</Txt></g>
    <Caption2 x={1180} y={140} s={76} c="#9fe8ff" t={t} at={0.4}>LIKE A LABORATORY SPECIMEN</Caption2>
  </Interior>
);
const NegWord: React.FC<{ lines: string[]; sub?: string; sym?: React.ReactNode }> = ({ lines, sub, sym }) => null;
const negText = (a: string, b: string, ico: React.ReactNode): React.FC<SP> => ({ t, d, f }) => (
  <g>
    <Dark c="#05070f" /><Glow x={1180} y={520} r={640} k="B" o={0.2} />
    <g transform={`translate(1180 520)`}>{ico}</g>
    <g transform={`translate(1180 260) scale(${pop(t, 0.2, 0.45)})`}><Txt x={0} y={0} s={150} c="#ff5a5a">{a}</Txt></g>
    <g transform={`translate(1180 900) scale(${pop(t, 0.6, 0.45)})`}><Txt x={0} y={0} s={96} c="#fff3df">{b}</Txt></g>
  </g>
);
const noExplain = negText("NO", "EXPLANATION", <Txt x={0} y={170} s={380} c="#2f4a8a" stroke={0}>?</Txt>);
const noConvo = negText("NO", "RECOGNIZABLE CONVERSATION", <g><rect x={-210} y={-130} width={420} height={230} rx={40} fill="none" stroke="#2f4a8a" strokeWidth={14} /><Txt x={0} y={46} s={200} c="#2f4a8a" stroke={0}>· · ·</Txt></g>);
const noIndic = negText("NO", "SIGN OF WHAT THEY WANTED", <g><circle cx={0} cy={0} r={170} fill="none" stroke="#2f4a8a" strokeWidth={14} /><path d="M -110,-110 L 110,110" stroke="#2f4a8a" strokeWidth={14} /></g>);
const returned: React.FC<SP> = ({ t, d, f }) => {
  const k = ease(clamp(t / 1.2));
  return (
    <Bank f={f} blue={0.5 * (1 - k)} dim={0.15}>
      <Craft x={1450} y={lerp(k, 330, 160, 0, 1)} s={0.7} f={f} glow={1 - k} />
      <Fisher x={880} y={810} f={f} shirt="#b5532e" hat="#6a7a8a" rod={false} /><Fisher x={1120} y={818} f={f} shirt="#3a6aa8" rod={false} look={-2} />
      <Lantern x={1020} y={796} f={f} />
      <Caption2 x={1180} y={220} s={80} t={t} at={1.0}>BACK ON THE RIVERBANK</Caption2>
    </Bank>
  );
};
const vanished: React.FC<SP> = ({ t, d, f }) => {
  const k = ease(clamp((t - 0.3) / (d - 0.6)));
  return (
    <Bank f={f} blue={0.3 * (1 - k)}>
      <Craft x={1420 + k * 500} y={300 - k * 180} s={0.7 * (1 - 0.6 * k)} f={f} glow={1 - k} />
      <Fisher x={880} y={810} f={f} shirt="#b5532e" hat="#6a7a8a" rod={false} look={3} /><Fisher x={1120} y={818} f={f} shirt="#3a6aa8" rod={false} look={3} />
      <Caption2 x={1180} y={220} s={78} c="#fff3df" t={t} at={0.8}>SHAKEN AND CONFUSED</Caption2>
    </Bank>
  );
};
const reporting: React.FC<SP> = ({ t, d, f }) => {
  const k = clamp(t / d), a = Math.floor(f / 6) % 2 === 0;
  return (
    <g>
      <rect width={W} height={H} fill="url(#skyN)" /><rect x={-100} y={760} width={W + 200} height={400} fill="#0b0e18" /><path d="M -100,760 H 2100" stroke={INK} strokeWidth={5} />
      <g transform={`translate(${lerp(k, 300, 1300, 0, 1)} 806)`}>
        <rect x={-190} y={-100} width={380} height={96} rx={24} fill="#d7dbe8" stroke={INK} strokeWidth={6} /><path d="M -110,-100 L -70,-160 H 80 L 120,-100 Z" fill="#b9c2d8" stroke={INK} strokeWidth={6} />
        <circle cx={-110} cy={-4} r={32} fill="#1a1c28" stroke={INK} strokeWidth={6} /><circle cx={110} cy={-4} r={32} fill="#1a1c28" stroke={INK} strokeWidth={6} />
        <rect x={-30} y={-184} width={44} height={22} rx={6} fill="#ff4a4a" opacity={a ? 1 : 0.35} stroke={INK} strokeWidth={3} /><rect x={14} y={-184} width={44} height={22} rx={6} fill="#4f7bff" opacity={a ? 0.35 : 1} stroke={INK} strokeWidth={3} />
        <polygon points="190,-60 820,-170 820,60" fill="url(#coneG)" opacity={0.6} />
      </g>
      <g transform="translate(1650 520)"><rect x={-160} y={-150} width={320} height={300} fill="#8d94a8" stroke={INK} strokeWidth={6} />{[-90, -30, 30, 90].map((yy) => [-90, 0, 90].map((xx) => <rect key={`${xx}${yy}`} x={xx - 24} y={yy - 20} width={48} height={40} fill={yy + xx > 50 ? "#2a2f45" : "#ffd98a"} stroke={INK} strokeWidth={3} />))}</g>
      <g transform={`translate(1000 250) scale(${pop(t, 0.3, 0.4)})`}><Txt x={0} y={0} s={84} c="#fff3df">THEY WENT TO THE AUTHORITIES</Txt></g>
    </g>
  );
};
const interesting: React.FC<SP> = ({ t, d, f }) => (
  <g>
    <Dark c="#080a14" /><Glow x={1180} y={500} r={760} k="R" o={0.2 + 0.08 * Math.sin(f / 9)} />
    <g transform={`translate(1180 450) scale(${pop(t, 0.3, 0.5)})`}><Txt x={0} y={0} s={120} c="#fff3df">THE STORY</Txt><Txt x={0} y={130} s={120} c="#fff3df">GETS</Txt><Txt x={0} y={290} s={190} c="#ff6a5a">INTERESTING</Txt></g>
  </g>
);

/* ============================ SECTION 4 — THE SECRET RECORDING ============================ */
const Room: React.FC<{ f: number; children?: React.ReactNode }> = ({ f, children }) => (
  <g>
    <rect width={W} height={H} fill="#10141f" /><rect x={420} y={120} width={1400} height={560} fill="#1b2233" /><rect x={420} y={680} width={1400} height={400} fill="#0d1018" /><path d="M 420,680 H 1820" stroke={INK} strokeWidth={6} />
    <g transform="translate(1560 300)"><rect x={-110} y={-110} width={220} height={220} fill="#0d1224" stroke={INK} strokeWidth={6} /><path d="M 0,-110 V 110 M -110,0 H 110" stroke={INK} strokeWidth={5} /><rect x={-110} y={-110} width={220} height={220} fill="#2a6bff" opacity={0.08} /></g>
    {Array.from({ length: 9 }, (_, i) => <rect key={i} x={1450} y={192 + i * 24} width={220} height={9} fill="#9fb4d8" opacity={0.18} />)}
    <polygon points="1450,190 1670,190 1820,680 1500,680" fill="#9fb4d8" opacity={0.05} />
    <g transform="translate(1100 200)"><circle r={40} fill="#e8e0cf" stroke={INK} strokeWidth={5} /><path d={`M 0,0 L 0,-26`} stroke={INK} strokeWidth={4} transform={`rotate(${f * 0.5})`} strokeLinecap="round" /><path d="M 0,0 L 16,0" stroke={INK} strokeWidth={5} transform={`rotate(${f * 0.04 - 60})`} strokeLinecap="round" /><circle r={4} fill={INK} /></g>
    <g transform="translate(560 420)"><rect x={-90} y={-70} width={180} height={140} fill="#6a4a2a" stroke={INK} strokeWidth={5} />{[[-50, -30, "#f4ead2"], [20, -36, "#ffe27a"], [-30, 26, "#cfe0f0"], [40, 24, "#f4ead2"]].map(([px, py, c], i) => <g key={i}><rect x={(px as number) - 22} y={(py as number) - 18} width={44} height={36} fill={c as string} stroke={INK} strokeWidth={2} transform={`rotate(${(i % 2 ? 4 : -5)} ${px} ${py})`} /><circle cx={px as number} cy={(py as number) - 16} r={3.5} fill="#ff4a4a" /></g>)}</g>
    <g transform="translate(1760 560)"><rect x={-60} y={-120} width={120} height={240} fill="#5a6070" stroke={INK} strokeWidth={5} />{[-80, 0, 80].map((yy) => <g key={yy}><rect x={-50} y={yy - 34} width={100} height={68} fill="#6a7080" stroke={INK} strokeWidth={3} /><rect x={-14} y={yy - 4} width={28} height={8} fill="#c9c9d0" /></g>)}</g>
    <g transform="translate(700 300)"><Glow x={0} y={-30} r={300} k="O" o={0.28} /><path d="M -50,-100 H 50 L 70,-40 H -70 Z" fill="#444a5a" stroke={INK} strokeWidth={5} /><rect x={-4} y={-140} width={8} height={40} fill="#444a5a" /></g>
    {children}
  </g>
);
const sheriffOffice: React.FC<SP> = ({ t, d, f }) => (
  <Room f={f}>
    <Table x={1100} y={640} w={880} />
    <Sit x={780} y={680} s={1.3} shirt="#b5532e" f={f} /><Sit x={1420} y={680} s={1.3} shirt="#3a6aa8" f={f} flip />
    <g transform={`translate(1120 260) scale(${pop(t, 0.3, 0.4)})`}><Paper x={0} y={0} w={820} h={150}><Txt x={0} y={20} s={60} c="#1a1d2b" stroke={0}>SHERIFF'S DEPARTMENT</Txt><Txt x={0} y={62} s={36} c="#b3202a" stroke={0} w={600} sp={3}>PASCAGOULA, MS</Txt></Paper></g>
  </Room>
);
const skeptical: React.FC<SP> = ({ t, d, f }) => (
  <Room f={f}>
    <Person x={700} y={760} s={1.5} shirt="#8a8f9c" pants="#2a3050" /><Person x={900} y={760} s={1.5} shirt="#7a8a9a" pants="#2a3050" flip />
    <g transform={`translate(1000 340)`}>{[0, 1].map((i) => <g key={i} transform={`translate(${i * 330} 0) scale(${pop(t, 0.4 + i * 0.5, 0.35)})`}><Paper x={0} y={0} w={280} h={150}><Txt x={0} y={40} s={110} c="#b3202a" stroke={0}>{i ? "? ? ?" : "HMM…"}</Txt></Paper></g>)}</g>
    <Sit x={1500} y={700} s={1.2} shirt="#b5532e" f={f} flip down />
    <Caption2 x={1150} y={140} s={80} c="#fff3df" t={t} at={0.2}>OFFICERS WERE SKEPTICAL</Caption2>
  </Room>
);
const hiddenRecorder: React.FC<SP> = ({ t, d, f }) => (
  <Room f={f}>
    <Table x={1100} y={640} w={880} />
    <Sit x={780} y={680} s={1.3} shirt="#b5532e" f={f} down /><Sit x={1420} y={680} s={1.3} shirt="#3a6aa8" f={f} flip down />
    <g transform={`translate(1100 ${760 - 60 * ease(clamp(t / 0.8)) * 0}) scale(${0.55})`} opacity={fadeIn(t, 0.8, 0.6)}><Recorder x={0} y={0} f={f} /></g>
    <g transform={`translate(1100 780)`} opacity={fadeIn(t, 0.8, 0.6)}><rect x={-230} y={-26} width={460} height={52} rx={6} fill="#0a0c14" stroke="#ff3b3b" strokeWidth={3} opacity={0.9} /><Txt x={0} y={14} s={36} c="#ff6a5a" stroke={0} sp={3}>● REC · HIDDEN DEVICE</Txt></g>
    <g transform={`translate(1100 250) scale(${pop(t, 0.3, 0.4)})`}><Txt x={0} y={0} s={72} c="#fff3df">LEFT ALONE… WITH A</Txt><Txt x={0} y={80} s={72} c="#ff6a5a">HIDDEN RECORDER</Txt></g>
  </Room>
);
const liesQ: React.FC<SP> = ({ t, d, f }) => (
  <Room f={f}>
    <Table x={1100} y={640} w={880} />
    <Sit x={780} y={680} s={1.3} shirt="#b5532e" f={f} /><Sit x={1420} y={680} s={1.3} shirt="#3a6aa8" f={f} flip />
    <g transform={`translate(1100 400) scale(${pop(t, 0.4, 0.45)})`}>
      <ellipse cx={0} cy={0} rx={340} ry={110} fill="#fff3df" stroke={INK} strokeWidth={6} /><Txt x={0} y={22} s={76} c="#1a1d2b" stroke={0}>"WE MADE IT UP…?"</Txt>
    </g>
    <Caption2 x={1100} y={270} s={70} c="#9fe8ff" t={t} at={0.2}>WOULD THEY ADMIT THE LIE?</Caption2>
  </Room>
);
const Wave: React.FC<{ f: number; amp?: number; c?: string; y: number; w?: number }> = ({ f, amp = 1, c = "#9fe8ff", y, w = 1500 }) => (
  <g>{Array.from({ length: 90 }, (_, i) => { const x = 430 + (i / 89) * w, h = (14 + 90 * Math.abs(Math.sin(i * 0.43 + f / 5) * Math.sin(i * 0.17 - f / 9))) * amp; return <rect key={i} x={x - 6} y={y - h} width={11} height={h * 2} rx={5} fill={c} opacity={0.9} />; })}</g>
);
const reveal: React.FC<SP> = ({ t, d, f }) => (
  <g>
    <Dark c="#0a0c12" /><Glow x={1180} y={420} r={760} k="O" o={0.18} />
    <Recorder x={1180} y={520} s={1.35} f={f} />
    <Wave f={f} y={880} amp={0.5 + 0.5 * Math.sin(f / 14) ** 2} />
    <Caption2 x={1180} y={130} s={84} c="#fff3df" t={t} at={0.4}>BUT THE RECORDING…</Caption2>
  </g>
);
const fear: React.FC<SP> = ({ t, d, f }) => (
  <g>
    <Dark c="#090b14" /><Glow x={1180} y={520} r={760} k="R" o={0.16} />
    <Wave f={f} y={560} amp={1.2} c="#ff8a6a" />
    {["FEAR", "DISTRESS"].map((w, i) => <g key={w} transform={`translate(${900 + i * 560} ${300 + i * 50}) scale(${pop(t, 0.4 + i * 0.9, 0.4)}) rotate(${i ? 3 : -3})`}><Txt x={0} y={0} s={150} c={i ? "#ffb12a" : "#ff5a5a"}>{w}</Txt></g>)}
    <Caption2 x={1180} y={840} s={64} c="#fff3df" t={t} at={d * 0.55}>…EVEN WHEN NOBODY WAS LISTENING</Caption2>
  </g>
);
const noAdmission: React.FC<SP> = ({ t, d, f }) => (
  <g>
    <Dark c="#090b14" />
    <Paper x={1150} y={460} w={980} h={560}><Txt x={0} y={-150} s={64} c="#1a1d2b" stroke={0} sp={3}>TRANSCRIPT · CASE FILE</Txt>
      {[-80, -20, 40, 100].map((yy) => <rect key={yy} x={-400} y={yy} width={800 - (yy % 3) * 60} height={14} fill="#8a8678" />)}
      <g transform={`translate(0 190) rotate(-4) scale(${pop(t, 0.5, 0.3)})`}><rect x={-410} y={-56} width={820} height={110} rx={10} fill="none" stroke="#2a8a4a" strokeWidth={9} /><Txt x={0} y={26} s={64} c="#2a8a4a" stroke={0}>NO CLEAR ADMISSION</Txt></g>
    </Paper>
  </g>
);
const notProof: React.FC<SP> = ({ t, d, f }) => (
  <g>
    <Dark c="#0a0c14" />
    <Recorder x={900} y={520} s={0.9} f={f} />
    <g transform={`translate(1450 520)`}><circle r={160} fill="none" stroke="#ff5a5a" strokeWidth={14} /><path d="M -112,-112 L 112,112" stroke="#ff5a5a" strokeWidth={14} />
      <g transform="scale(0.34) translate(0 20)"><ellipse cx={0} cy={0} rx={240} ry={70} fill="#8f9bb0" stroke={INK} strokeWidth={8} /><ellipse cx={0} cy={-50} rx={100} ry={70} fill="#bfefff" opacity={0.8} stroke={INK} strokeWidth={8} /></g></g>
    <g transform={`translate(1160 290) scale(${pop(t, 0.4, 0.45)})`}><Txt x={0} y={0} s={84} c="#fff3df">NOT PROOF OF ALIENS</Txt></g>
  </g>
);
const compelling: React.FC<SP> = ({ t, d, f }) => (
  <g>
    <Dark c="#090b13" /><Glow x={1180} y={500} r={760} k="O" o={0.22} />
    <Recorder x={1180} y={540} s={1.2} f={f} />
    <Wave f={f} y={860} amp={0.7} c="#ffb12a" />
    <g transform={`translate(1180 200) scale(${pop(t, 0.3, 0.5)})`}><Txt x={0} y={0} s={84} c="#fff3df">STILL ONE OF THE</Txt><Txt x={0} y={88} s={84} c="#ffd23f">MOST COMPELLING PARTS</Txt></g>
  </g>
);

/* ============================ SECTION 5 — THE UNANSWERED QUESTIONS ============================ */
const press: React.FC<SP> = ({ t, d, f }) => (
  <g>
    <Dark c="#0b0d17" />
    {[0, 1, 2].map((i) => { const k = pop(t, 0.3 + i * 0.35, 0.4); return (
      <g key={i} transform={`translate(${860 + i * 330} ${620 + (i % 2) * 50}) rotate(${[-6, 3, -2][i]}) scale(${k})`}>
        <Paper x={0} y={0} w={380} h={500}><rect x={-160} y={-200} width={320} height={52} fill="#1a1d2b" /><Txt x={0} y={-160} s={36} c="#f4ead2" stroke={0} sp={2}>{["THE DAILY", "UFO WEEKLY", "SKEPTIC"][i]}</Txt><rect x={-160} y={-120} width={320} height={160} fill="#bdb6a2" stroke={INK} strokeWidth={3} />
          {[60, 100, 140, 180].map((y) => <rect key={y} x={-160} y={y} width={320 - (y % 3) * 40} height={10} fill="#8a8678" />)}</Paper>
      </g>); })}
    <Caption2 x={1180} y={280} s={60} t={t} at={0.2}>JOURNALISTS · INVESTIGATORS · SKEPTICS</Caption2>
  </g>
);
const hickson: React.FC<SP> = ({ t, d, f }) => (
  <g>
    <Dark c="#0a0c15" /><Glow x={1180} y={460} r={620} k="W" o={0.18} />
    <g transform="translate(1180 520)"><Person x={0} y={260} s={2.6} shirt="#b5532e" hat="#6a7a8a" /></g>
    <g transform={`translate(1500 300) scale(${pop(t, 0.4, 0.45)})`}><Paper x={0} y={0} w={620} h={170}><Txt x={0} y={14} s={52} c="#1a1d2b" stroke={0} sp={2}>CHARLES HICKSON</Txt><Txt x={0} y={64} s={40} c="#b3202a" stroke={0} w={600}>MAINTAINED HIS ACCOUNT</Txt></Paper></g>
    <g transform={`translate(1500 560) scale(${pop(t, 1.8, 0.45)})`}><Txt x={0} y={0} s={150} c="#fff3df">2011</Txt></g>
  </g>
);
const parkerBook: React.FC<SP> = ({ t, d, f }) => (
  <g>
    <Dark c="#0a0c15" />
    <g transform={`translate(1000 600) rotate(-5) scale(${pop(t, 0.3, 0.5)})`}><rect x={-190} y={-270} width={380} height={540} fill="#1a2748" stroke={INK} strokeWidth={8} /><rect x={-190} y={-270} width={26} height={540} fill="#0e1830" /><Glow x={20} y={-80} r={160} k="B" o={0.8} /><ellipse cx={20} cy={-80} rx={110} ry={34} fill="#8fa3c8" stroke={INK} strokeWidth={5} /><Txt x={20} y={110} s={52} c="#fff3df" sp={3}>CALVIN</Txt><Txt x={20} y={164} s={52} c="#fff3df" sp={3}>PARKER</Txt></g>
    <Person x={1500} y={800} s={1.8} shirt="#3a6aa8" />
    <Caption2 x={1250} y={290} s={64} c="#fff3df" t={t} at={0.5}>YEARS AWAY FROM PUBLICITY</Caption2>
    <g transform={`translate(1500 420) scale(${pop(t, 1.6, 0.4)})`}><Txt x={0} y={0} s={56} c="#9fe8ff" w={600}>THEN, HIS OWN ACCOUNT</Txt></g>
  </g>
);
const skeptics: React.FC<SP> = ({ t, d, f }) => (
  <g>
    <Dark c="#0a0c15" />
    <g transform="translate(1180 650)"><path d="M -150,60 C -230,-30 -190,-200 -60,-210 C -20,-290 120,-290 150,-200 C 270,-190 260,-20 160,60 Z" fill="#1b2a52" stroke="#4a78d0" strokeWidth={7} />
      {[0, 1, 2].map((i) => <g key={i} transform={`translate(${-110 + i * 110} ${-60 + (i % 2) * 40})`} opacity={0.4 + 0.5 * Math.sin(f / 18 + i)}><circle r={16} fill="#6fb0ff" /></g>)}
      {[0, 1, 2].map((i) => <circle key={i} cx={120 + i * 40} cy={130 + i * 40} r={14 - i * 4} fill="#1b2a52" stroke="#4a78d0" strokeWidth={4} />)}</g>
    {["DREAMLIKE EXPERIENCE", "SUGGESTIBILITY"].map((w, i) => <g key={w} transform={`translate(${i ? 1560 : 820} ${i ? 820 : 800}) scale(${pop(t, 0.5 + i * 1.0, 0.4)})`}><rect x={-250} y={-44} width={500} height={86} fill="#0a0d18" stroke="#ff5a5a" strokeWidth={4} /><Txt x={0} y={20} s={44} c="#fff3df" stroke={0} sp={2}>{w}</Txt></g>)}
    <Caption2 x={1180} y={280} s={78} c="#ff9a8a" t={t} at={0.2}>PSYCHOLOGICAL EXPLANATIONS</Caption2>
  </g>
);
const believers: React.FC<SP> = ({ t, d, f }) => (
  <Bank f={f} blue={0.4} dim={0.15}>
    <Craft x={1250} y={470} s={0.8} f={f} glow={1.2} />
    <Txt x={1250} y={800} s={260} c="#9fe8ff" o={0.3 + 0.3 * Math.sin(f / 8)}>?</Txt>
    <Caption2 x={1250} y={290} s={70} c="#fff3df" t={t} at={0.3}>SOMETHING GENUINELY UNEXPLAINED?</Caption2>
  </Bank>
);
const marker: React.FC<SP> = ({ t, d, f }) => (
  <Bank f={f} fog={0.15} front={<g transform={`translate(1180 ${810 - 0}) scale(${pop(t, 0.3, 0.5)})`}>
      <rect x={-20} y={-80} width={40} height={90} fill="#2a2f3e" stroke={INK} strokeWidth={5} />
      <rect x={-330} y={-420} width={660} height={350} rx={16} fill="#2a3552" stroke={INK} strokeWidth={8} /><rect x={-300} y={-392} width={600} height={294} rx={8} fill="none" stroke="#d9c37a" strokeWidth={4} />
      <Txt x={0} y={-310} s={50} c="#e8d28a" stroke={0} sp={5}>HISTORICAL MARKER</Txt>
      <Txt x={0} y={-230} s={76} c="#fff3df" stroke={0}>PASCAGOULA</Txt><Txt x={0} y={-164} s={76} c="#fff3df" stroke={0}>ABDUCTION</Txt>
      <Txt x={0} y={-112} s={42} c="#e8d28a" stroke={0} sp={4}>DEDICATED 2019</Txt>
    </g>}>
    <Lantern x={760} y={800} f={f} />
  </Bank>
);
const noEvidence: React.FC<SP> = ({ t, d, f }) => (
  <g>
    <Dark c="#090b14" />
    <g transform="translate(1180 610)"><rect x={-520} y={-250} width={1040} height={500} rx={20} fill="#13192b" stroke="#4a78d0" strokeWidth={6} />
      {["PHYSICAL TRACES", "CRAFT OR DEBRIS", "CONFIRMED PROOF"].map((w, i) => <g key={w} transform={`translate(-440 ${-150 + i * 150})`} opacity={fadeIn(t, 0.4 + i * 0.7)}><rect x={0} y={-36} width={72} height={72} fill="none" stroke="#9aa6c8" strokeWidth={5} /><path d="M 12,0 L 56,0 M 34,-22 L 34,22" stroke="#ff5a5a" strokeWidth={7} transform="rotate(45 34 0)" /><Txt x={110} y={18} s={64} a="start" c="#fff3df" stroke={0}>{w}</Txt></g>)}
    </g>
    <Caption2 x={1180} y={280} s={78} c="#ff9a8a" t={t} at={0.2}>NO CONCLUSIVE PHYSICAL EVIDENCE</Caption2>
  </g>
);

/* ============================ SECTION 6 — THE ENDING ============================ */
const riverReturn: React.FC<SP> = ({ t, d, f }) => (
  <Bank f={f} fog={0.5} dim={0.1}>
    <Fisher x={1050} y={810} f={f} shirt="#b5532e" hat="#6a7a8a" /><Lantern x={1300} y={796} f={f} />
    <g transform={`translate(1180 230) scale(${pop(t, 0.3, 0.5)})`}><Txt x={0} y={0} s={96} c="#fff3df">WHAT REALLY HAPPENED</Txt><Txt x={0} y={100} s={96} c="#9fe8ff">BESIDE THE RIVER?</Txt></g>
  </Bank>
);
const Choice: React.FC<{ x: number; y: number; t: number; at: number; title: string; sub: string; ico: React.ReactNode; c?: string }> = ({ x, y, t, at, title, sub, ico, c = "#4a78d0" }) => (
  <g transform={`translate(${x} ${y}) scale(${pop(t, at, 0.4)})`}><rect x={-200} y={-300} width={400} height={600} rx={22} fill="#10162a" stroke={c} strokeWidth={6} /><g transform="translate(0 -110)">{ico}</g><Txt x={0} y={120} s={38} c="#fff3df" stroke={0}>{title}</Txt><Txt x={0} y={176} s={32} c="#9aa6c8" stroke={0} w={500}>{sub}</Txt></g>
);
const psych: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#0a0d1a" />
    <Choice x={1200} y={520} t={t} at={0.3} title="PSYCHOLOGICAL" sub="ALL IN THE MIND?" ico={<g transform="scale(0.9)"><path d="M -100,70 C -170,-10 -140,-130 -40,-140 C 0,-210 110,-200 130,-130 C 200,-120 190,0 110,70 Z" fill="#1b2a52" stroke="#6fb0ff" strokeWidth={6} /><circle cx={-20} cy={-30} r={10} fill="#6fb0ff" /><circle cx={30} cy={-60} r={8} fill="#6fb0ff" opacity={0.7} /></g>} /></g>
);
const hoax: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#0a0d1a" />
    <Choice x={980} y={520} t={t} at={0} title="PSYCHOLOGICAL" sub="AN EXPERIENCE?" ico={<g transform="scale(0.9)"><path d="M -100,70 C -170,-10 -140,-130 -40,-140 C 0,-210 110,-200 130,-130 C 200,-120 190,0 110,70 Z" fill="#1b2a52" stroke="#6fb0ff" strokeWidth={6} /></g>} />
    <Choice x={1420} y={520} t={t} at={0.1} c="#ff5a5a" title="AN ELABORATE HOAX?" sub="A STORY INVENTED" ico={<g><path d="M -70,50 q 0,-110 70,-110 q 70,0 70,110 Z" fill="#cfd8de" stroke={INK} strokeWidth={5} /><circle cx={-24} cy={-14} r={10} fill={INK} /><circle cx={24} cy={-14} r={10} fill={INK} /><path d="M -30,22 q 30,22 60,0" stroke={INK} strokeWidth={6} fill="none" /></g>} />
  </g>
);
const unknownCard: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#0a0d1a" />
    <Choice x={760} y={520} t={t} at={0} title="PSYCHOLOGICAL" sub="AN EXPERIENCE?" ico={<g transform="scale(0.9)"><path d="M -100,70 C -170,-10 -140,-130 -40,-140 C 0,-210 110,-200 130,-130 C 200,-120 190,0 110,70 Z" fill="#1b2a52" stroke="#6fb0ff" strokeWidth={6} /></g>} />
    <Choice x={1200} y={520} t={t} at={0} c="#ff5a5a" title="AN ELABORATE HOAX?" sub="A STORY INVENTED" ico={<g><path d="M -70,50 q 0,-110 70,-110 q 70,0 70,110 Z" fill="#cfd8de" stroke={INK} strokeWidth={5} /></g>} />
    <Choice x={1640} y={520} t={t} at={0.4} c="#9fe8ff" title="SOMETHING UNKNOWN" sub="TWO ORDINARY FISHERMEN" ico={<g transform="scale(0.5)"><ellipse cx={0} cy={0} rx={240} ry={70} fill="#8f9bb0" stroke={INK} strokeWidth={8} /><ellipse cx={0} cy={-50} rx={100} ry={70} fill="#bfefff" opacity={0.8} stroke={INK} strokeWidth={8} /><Glow x={0} y={60} r={260} k="C" o={0.5} /></g>} />
  </g>
);
const decades: React.FC<SP> = ({ t, d, f }) => (
  <Bank f={f} fog={0.35} dim={0.1}>
    <Lantern x={1180} y={796} f={f} /><Fisher x={1020} y={804} f={f} shirt="#b5532e" hat="#6a7a8a" rod={false} /><Fisher x={1340} y={810} f={f} shirt="#3a6aa8" rod={false} flip look={-2} />
    <g transform={`translate(1180 250) scale(${pop(t, 0.3, 0.5)})`}><Txt x={0} y={0} s={180} c="#fff3df">50+ YEARS LATER</Txt><Txt x={0} y={110} s={84} c="#ff6a5a" w={600}>THE MYSTERY REMAINS</Txt></g>
  </Bank>
);
const balance: React.FC<SP> = ({ t, d, f }) => {
  const tilt = Math.sin(f / 40) * 3, rad = (tilt * Math.PI) / 180;
  const end = (side: number) => ({ x: 1180 + side * 380 * Math.cos(rad), y: 500 + side * 380 * Math.sin(rad) });
  const Pan: React.FC<{ side: number; label: string; c: string; at: number }> = ({ side, label, c, at }) => { const e = end(side); return (
    <g><path d={`M ${e.x},${e.y} L ${e.x - 150},${e.y + 170} M ${e.x},${e.y} L ${e.x + 150},${e.y + 170}`} stroke="#9aa6c8" strokeWidth={4} />
      <path d={`M ${e.x - 180},${e.y + 170} Q ${e.x},${e.y + 250} ${e.x + 180},${e.y + 170} Z`} fill="#2a3352" stroke="#9aa6c8" strokeWidth={6} />
      <g transform={`translate(${e.x} ${e.y + 135}) scale(${pop(t, at, 0.4)})`}><rect x={-200} y={-40} width={400} height={70} fill="#10162a" stroke={c} strokeWidth={5} /><Txt x={0} y={12} s={side < 0 ? 42 : 34} c="#fff3df" stroke={0}>{label}</Txt></g></g>); };
  return (
    <g>
      <Dark c="#080a14" /><Glow x={1180} y={520} r={700} k="B" o={0.15} />
      <path d="M 1180,500 V 860" stroke="#9aa6c8" strokeWidth={14} /><path d="M 1060,870 H 1300 L 1270,850 H 1090 Z" fill="#9aa6c8" stroke={INK} strokeWidth={4} />
      <path d={`M ${end(-1).x},${end(-1).y} L ${end(1).x},${end(1).y}`} stroke="#c3cce4" strokeWidth={12} strokeLinecap="round" /><circle cx={1180} cy={500} r={16} fill="#ffd23f" stroke={INK} strokeWidth={4} />
      <Pan side={-1} label="THEIR TESTIMONY" c="#6fb0ff" at={0.3} /><Pan side={1} label="THE SECRET RECORDING" c="#ffb12a" at={1.2} />
      <g transform={`translate(1180 400) scale(${pop(t, 2.4, 0.5)})`}><Txt x={0} y={0} s={200} c="#ffd23f">?</Txt></g>
    </g>
  );
};
const alone: React.FC<SP> = ({ t, d, f }) => (
  <g>
    <rect width={W} height={H} fill="#030510" /><Stars f={f} n={220} h={1080} seed={21} />
    <Glow x={1180} y={480} r={900} k="B" o={0.18} />
    <g transform={`translate(1180 500) scale(${pop(t, 0.4, 0.6)})`}><Txt x={0} y={-60} s={170} c="#fff3df">ARE WE REALLY</Txt><Txt x={0} y={210} s={300} c="#9fe8ff">ALONE?</Txt></g>
  </g>
);
const outro: React.FC<SP> = ({ t, d, f }) => (
  <g>
    <Dark c="#0a0d16" /><Burst f={f} /><Glow x={960} y={480} r={800} k="R" o={0.45} />
    <g transform={`translate(960 210) scale(${pop(t, 0.3, 0.45)})`}><Txt x={0} y={0} s={120} c="#fff3df" sp={4}>ESCAPE ANOMALY</Txt><Txt x={0} y={92} s={70} c="#ff6a5a" sp={12}>STORIES</Txt></g>
  </g>
);
const questionUnknown: React.FC<SP> = ({ t, d, f }) => (
  <Bank f={f} fog={0.4} blue={0.2} dim={0.1}>
    <Craft x={1700} y={330} s={0.4} f={f} glow={0.6} />
    <g transform={`translate(1180 280) scale(${pop(t, 0.3, 0.5)})`}><Txt x={0} y={0} s={130} c="#fff3df">QUESTION</Txt><Txt x={0} y={140} s={130} c="#9fe8ff">THE UNKNOWN</Txt></g>
    <g opacity={fadeIn(t, Math.max(1.5, d - 5.2), 0.8)} transform="translate(1180 520)">
      <Txt x={0} y={0} s={30} c="#9aa6c8" w={500} sp={4}>SOURCES</Txt>
      <Txt x={0} y={42} s={34} c="#fff3df" w={500} stroke={0.25}>UNIVERSITY OF SOUTHERN MISSISSIPPI HISTORICAL RECORDS</Txt>
      <Txt x={0} y={84} s={34} c="#fff3df" w={500} stroke={0.25}>THE WASHINGTON POST · SUN HERALD · SKEPTICAL INQUIRER</Txt>
    </g>
  </Bank>
);

export const SCENES: Record<string, React.FC<any>> = {
  riverNight, blueLight, emerge, disturbing, tapeSecret, brand, subscribe, titleCard,
  dateCard, dread, buzz, blueFlash, policeThought, notPolice, hatch,
  creatureClose, floatScene, grabbed, paralysis, cantFight, cantEscape, lifted, parker, insideQ,
  eyeDevice, specimen, noExplain, noConvo, noIndic, returned, vanished, reporting, interesting,
  sheriffOffice, skeptical, hiddenRecorder, liesQ, reveal, fear, noAdmission, notProof, compelling,
  press, hickson, parkerBook, skeptics, believers, marker, noEvidence,
  riverReturn, psych, hoax, unknownCard, decades, balance, alone, outro, questionUnknown,
};

/** at = [section, line] where the shot starts (it runs until the next shot starts). host: where the avatar sits. */
export type Shot = { id: string; at: [number, number]; host?: "corner" | "center"; tag?: { k: "DOCUMENTED" | "REPORTED" | "DISPUTED" | "ACCOUNT"; t: string }; tagAt?: number };
export const SHOTS: Shot[] = [
  { id: "riverNight", at: [0, 0] }, { id: "blueLight", at: [0, 1] }, { id: "emerge", at: [0, 2], tag: { k: "ACCOUNT", t: "ACCORDING TO THE TWO MEN" } },
  { id: "disturbing", at: [0, 3] }, { id: "tapeSecret", at: [0, 4], tag: { k: "REPORTED", t: "POLICE SECRETLY RECORDED THEM" } },
  { id: "brand", at: [0, 5], host: "center" }, { id: "subscribe", at: [0, 6], host: "center" }, { id: "titleCard", at: [0, 7] },
  { id: "dateCard", at: [1, 0], tag: { k: "DOCUMENTED", t: "OCT 11, 1973 · PASCAGOULA, MISSISSIPPI" } }, { id: "dread", at: [1, 1] },
  { id: "buzz", at: [1, 2], tag: { k: "ACCOUNT", t: "ACCORDING TO THEIR TESTIMONY" } }, { id: "blueFlash", at: [1, 3] },
  { id: "policeThought", at: [1, 4] }, { id: "notPolice", at: [1, 5] }, { id: "hatch", at: [1, 6], tag: { k: "ACCOUNT", t: "THREE BEINGS EMERGED, THEY SAY" } },
  { id: "creatureClose", at: [2, 0], tag: { k: "ACCOUNT", t: "HICKSON'S DESCRIPTION" } }, { id: "floatScene", at: [2, 1] },
  { id: "grabbed", at: [2, 2], tag: { k: "ACCOUNT", t: "HICKSON'S CLAIM" } }, { id: "paralysis", at: [2, 3] },
  { id: "cantFight", at: [2, 4] }, { id: "cantEscape", at: [2, 5] }, { id: "lifted", at: [2, 6], tag: { k: "ACCOUNT", t: "ALLEGEDLY LIFTED INTO THE CRAFT" } },
  { id: "parker", at: [2, 7], tag: { k: "REPORTED", t: "PARKER: LOST CONSCIOUSNESS" } }, { id: "insideQ", at: [2, 8] },
  { id: "eyeDevice", at: [3, 0], tag: { k: "ACCOUNT", t: "HICKSON'S ACCOUNT" } }, { id: "specimen", at: [3, 1] },
  { id: "noExplain", at: [3, 2] }, { id: "noConvo", at: [3, 3] }, { id: "noIndic", at: [3, 4] },
  { id: "returned", at: [3, 5], tag: { k: "ACCOUNT", t: "RETURNED TO THE RIVERBANK, THEY SAY" } }, { id: "vanished", at: [3, 6] },
  { id: "reporting", at: [3, 7], tag: { k: "DOCUMENTED", t: "REPORTED TO LOCAL LAW ENFORCEMENT" } }, { id: "interesting", at: [3, 8] },
  { id: "sheriffOffice", at: [4, 0], tag: { k: "DOCUMENTED", t: "SHERIFF'S DEPARTMENT, PASCAGOULA" } }, { id: "skeptical", at: [4, 1] },
  { id: "hiddenRecorder", at: [4, 2], tag: { k: "REPORTED", t: "HIDDEN RECORDING DEVICE" } }, { id: "liesQ", at: [4, 3] },
  { id: "reveal", at: [4, 4] }, { id: "fear", at: [4, 5], tag: { k: "REPORTED", t: "FEAR AND DISTRESS ON THE RECORDING" } },
  { id: "noAdmission", at: [4, 6], tag: { k: "REPORTED", t: "NO OBVIOUS ADMISSION OF A HOAX" } }, { id: "notProof", at: [4, 7], tag: { k: "DOCUMENTED", t: "NO PROOF OF EXTRATERRESTRIAL CONTACT" } },
  { id: "compelling", at: [4, 8] },
  { id: "press", at: [5, 0], tag: { k: "DOCUMENTED", t: "DECADES OF MEDIA ATTENTION" } }, { id: "hickson", at: [5, 1], tag: { k: "DOCUMENTED", t: "HICKSON DIED IN 2011" } },
  { id: "parkerBook", at: [5, 2], tag: { k: "REPORTED", t: "PARKER PUBLISHED HIS OWN ACCOUNT" } }, { id: "skeptics", at: [5, 3], tag: { k: "DISPUTED", t: "SKEPTICS' EXPLANATIONS" } },
  { id: "believers", at: [5, 4] }, { id: "marker", at: [5, 5], tag: { k: "DOCUMENTED", t: "HISTORICAL MARKER INSTALLED IN 2019" } },
  { id: "noEvidence", at: [5, 6], tag: { k: "DOCUMENTED", t: "NO CONCLUSIVE PHYSICAL EVIDENCE" } },
  { id: "riverReturn", at: [6, 0] }, { id: "psych", at: [6, 1] }, { id: "hoax", at: [6, 2] }, { id: "unknownCard", at: [6, 3] },
  { id: "decades", at: [6, 4] }, { id: "balance", at: [6, 5] }, { id: "alone", at: [6, 6] }, { id: "outro", at: [6, 7], host: "center" }, { id: "questionUnknown", at: [6, 8] },
];
