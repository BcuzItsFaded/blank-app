import React from "react";
import { W, H, INK, clamp, lerp, ease, rand, Glow, Txt, Stars, Pines, Person, Paper, UFO, Beam } from "./art";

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


/* ============================ MOTHMAN ART ============================ */
/* ---------- FX helpers: dust, sand, sparks, rays, shooting stars, shadows ---------- */
const Dust: React.FC<{ f: number; n?: number; seed?: number; c?: string; y0?: number; y1?: number; sp?: number; o?: number }> = ({ f, n = 40, seed = 3, c = "#ffe2b0", y0 = 0, y1 = H, sp = 1, o = 0.6 }) => {
  const r = rand(seed);
  return <g>{Array.from({ length: n }, (_, i) => { const bx = r() * (W + 200), by = y0 + r() * (y1 - y0), v = 0.3 + r() * 0.9, sz = 1.5 + r() * 3.5, ph = r() * 100;
    const x = ((bx + f * v * sp) % (W + 200)) - 100, y = by + Math.sin((f + ph) / (25 + i % 7)) * 14;
    return <circle key={i} cx={x} cy={y} r={sz} fill={c} opacity={o * (0.4 + 0.6 * Math.abs(Math.sin((f + ph) / 30)))} />; })}</g>;
};
const SandBlow: React.FC<{ f: number; y?: number; c?: string; n?: number; o?: number }> = ({ f, y = 820, c = "#f2d3a0", n = 26, o = 0.5 }) => {
  const r = rand(91);
  return <g>{Array.from({ length: n }, (_, i) => { const len = 80 + r() * 220, v = 6 + r() * 10, by = y + r() * 240, ph = r() * (W + 600);
    const x = ((ph + f * v) % (W + 600)) - 300, wob = Math.sin((f + i * 13) / 9) * 6;
    return <path key={i} d={`M ${x},${by + wob} q ${len / 2},${-8 - r() * 10} ${len},${2}`} stroke={c} strokeWidth={2 + r() * 2.5} fill="none" strokeLinecap="round" opacity={o * (0.3 + 0.7 * r())} />; })}</g>;
};
const ShootingStars: React.FC<{ f: number; seed?: number }> = ({ f, seed = 4 }) => {
  return <g>{[0, 1].map((i) => { const P = 150 + i * 70, k = ((f + i * 61 + seed * 17) % P) / 22; if (k > 1) return null; const r = rand(Math.floor((f + i * 61 + seed * 17) / P) * 13 + i);
    const x0 = 500 + r() * 1300, y0 = 60 + r() * 260, dx = 340, dy = 130, x = x0 + dx * k, y = y0 + dy * k;
    return <g key={i} opacity={Math.sin(k * Math.PI)}><path d={`M ${x - dx * 0.45},${y - dy * 0.45} L ${x},${y}`} stroke="#ffffff" strokeWidth={3} strokeLinecap="round" opacity={0.85} /><circle cx={x} cy={y} r={4} fill="#fff" /><Glow x={x} y={y} r={30} k="C" o={0.7} /></g>; })}</g>;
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
const Birds: React.FC<{ f: number; n?: number; y?: number; seed?: number; c?: string }> = ({ f, n = 5, y = 260, seed = 2, c = "#2a1a1a" }) => {
  const r = rand(seed);
  return <g>{Array.from({ length: n }, (_, i) => { const x = ((r() * W + f * (1.6 + r())) % (W + 200)) - 100, yy = y + r() * 160 + Math.sin(f / 30 + i) * 10, fl = Math.sin(f / 4 + i * 2) * 10, s0 = 0.7 + r() * 0.6;
    return <path key={i} d={`M ${x - 20 * s0},${yy - fl * s0} Q ${x - 8 * s0},${yy - 6 * s0} ${x},${yy} Q ${x + 8 * s0},${yy - 6 * s0} ${x + 20 * s0},${yy - fl * s0}`} stroke={c} strokeWidth={4} fill="none" strokeLinecap="round" />; })}</g>;
};
const Scan: React.FC<{ f: number; x0?: number; x1?: number; y0?: number; y1?: number; c?: string; P?: number }> = ({ f, x0 = 0, x1 = W, y0 = 0, y1 = H, c = "#9fe8ff", P = 90 }) => {
  const k = (f % P) / P, y = y0 + (y1 - y0) * k;
  return <g><rect x={x0} y={y - 60} width={x1 - x0} height={60} fill={c} opacity={0.06} /><path d={`M ${x0},${y} H ${x1}`} stroke={c} strokeWidth={3} opacity={0.5} /></g>;
};
const Torch: React.FC<{ x: number; y: number; f: number; s?: number }> = ({ x, y, f, s = 1 }) => {
  const fl = Math.sin(f / 2.3 + x) * 0.15 + Math.sin(f / 3.7) * 0.1;
  return <g transform={`translate(${x} ${y}) scale(${s})`}><Glow x={0} y={-20} r={140 * (1 + fl)} k="O" o={0.55} /><path d="M -6,0 L 6,0 L 4,80 L -4,80 Z" fill="#5a3a20" stroke={INK} strokeWidth={3} />
    <path d={`M -16,0 Q -20,${-30 - fl * 40} 0,${-60 - fl * 60} Q 20,${-30 - fl * 40} 16,0 Z`} fill="#ff8a2a" stroke={INK} strokeWidth={3} /><path d={`M -8,0 Q -8,${-20 - fl * 20} 0,${-36 - fl * 30} Q 8,${-20 - fl * 20} 8,0 Z`} fill="#ffe27a" /></g>;
};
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

/* ============================ SECTION 0 — THE HOOK ============================ */
const TopTitle: React.FC<{ t: number; at?: number; s?: number; c?: string; children: React.ReactNode; y?: number }> = ({ t, at = 0.2, s = 80, c = "#fff3df", children, y = 300 }) => (
  <g transform={`translate(1180 ${y}) scale(${pop(t, at, 0.4)})`}><Txt x={0} y={0} s={s} c={c}>{children}</Txt></g>
);
const Cards: React.FC<{ items: string[]; t: number; d: number; y?: number; cross?: boolean; c?: string; x0?: number }> = ({ items, t, d, y = 560, cross, c = "#9fe8ff", x0 = 760 }) => (
  <g>{items.map((w, i) => { const at = 0.2 + (i * d * 0.7) / items.length, x = x0 + (i % 2) * 520, yy = y - 130 + Math.floor(i / 2) * 230; return <g key={w} transform={`translate(${x} ${yy}) scale(${pop(t, at, 0.35)})`}>
    <rect x={-230} y={-80} width={460} height={160} rx={18} fill="#10162a" stroke={c} strokeWidth={6} /><Txt x={0} y={22} s={60} c="#fff3df" stroke={0}>{w}</Txt>
    {cross && t > at + 0.5 && <path d="M -200,0 H 200" stroke="#ff4a4a" strokeWidth={10} transform={`scale(${clamp((t - at - 0.5) / 0.25)} 1)`} />}</g>; })}</g>
);

const MDefs: React.FC = () => (
  <defs>
    <linearGradient id="mSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#02030a" /><stop offset="0.6" stopColor="#0b1230" /><stop offset="1" stopColor="#1c2a52" /></linearGradient>
    <linearGradient id="mWater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1a2a52" /><stop offset="1" stopColor="#04060f" /></linearGradient>
    <linearGradient id="mMetal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e4e9f2" /><stop offset="0.5" stopColor="#8a93a4" /><stop offset="1" stopColor="#46506a" /></linearGradient>
    <linearGradient id="mDusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1a1440" /><stop offset="0.6" stopColor="#6a3a5a" /><stop offset="1" stopColor="#e08a5a" /></linearGradient>
  </defs>
);
const Night: React.FC<{ f: number; road?: "flat" | "persp" | "none"; speed?: number; fog?: number; back?: React.ReactNode; children?: React.ReactNode; top?: React.ReactNode; dim?: number; moon?: boolean; sky?: string }> = ({ f, road = "flat", speed = 0, fog = 0.5, back, children, top, dim = 0, moon = true, sky = "mSky" }) => {
  const dashes = Array.from({ length: 9 }, (_, i) => { const z = (((i / 9 + (f * speed) / 400) % 1) + 1) % 1; return { y: 700 + 380 * z * z, w: 4 + 40 * z * z, h: 4 + 70 * z * z }; });
  return (
    <g>
      <MDefs />
      <rect x={-50} y={-50} width={W + 100} height={H + 100} fill={`url(#${sky})`} />
      <Stars f={f} n={130} h={620} seed={21} /><ShootingStars f={f} seed={5} />
      {moon && <g><Glow x={1640} y={170} r={260} k="C" o={0.4} /><circle cx={1640} cy={170} r={54} fill="#eaf2ff" stroke={INK} strokeWidth={4} /><circle cx={1624} cy={158} r={10} fill="#c4d2ea" /><circle cx={1656} cy={184} r={8} fill="#c4d2ea" /></g>}
      <path d="M -100,700 Q 300,610 700,690 T 1400,660 T 2100,690 V 1100 H -100 Z" fill="#0a1020" stroke={INK} strokeWidth={3} />
      {back}
      <Pines y={720} n={34} h={150} seed={3} fill="#070b16" f={f} />
      <rect x={-100} y={road === "persp" ? 700 : 740} width={W + 200} height={400} fill="#05070d" />
      {road === "flat" && <g><path d="M -100,860 H 2100 V 1040 H -100 Z" fill="#12151f" stroke={INK} strokeWidth={4} /><path d="M -100,872 H 2100 M -100,1028 H 2100" stroke="#6a7288" strokeWidth={3} opacity={0.5} />
        {Array.from({ length: 14 }, (_, i) => <rect key={i} x={((i * 190 - f * speed * 6) % 2660 + 2660) % 2660 - 300} y={946} width={100} height={9} rx={3} fill="#ffe27a" opacity={0.7} />)}</g>}
      {road === "persp" && <g><path d="M 1050,700 L 1150,700 L 2700,1080 L -500,1080 Z" fill="url(#mWater)" opacity={0} /><path d="M 1040,700 L 1160,700 L 2700,1080 L -500,1080 Z" fill="#10131e" stroke={INK} strokeWidth={4} /><path d="M 1040,700 L -500,1080 M 1160,700 L 2700,1080" stroke="#6a7288" strokeWidth={3} opacity={0.5} />
        {dashes.map((d, i) => <path key={i} d={`M ${1100 - d.w / 2},${d.y} L ${1100 + d.w / 2},${d.y} L ${1100 + d.w * 0.6},${d.y + d.h} L ${1100 - d.w * 0.6},${d.y + d.h} Z`} fill="#ffe27a" opacity={0.7} />)}</g>}
      <Pines y={800} n={16} h={240} seed={9} fill="#04060c" f={f} />
      {children}
      {[0, 1, 2].map((i) => <ellipse key={i} cx={((i * 700 + f * (0.5 + i * 0.3)) % 2600) - 300} cy={760 + i * 70} rx={620} ry={46} fill="#9fb4e0" opacity={fog * 0.09} />)}
      <Dust f={f} n={22} c="#9fb4ff" o={0.3} y0={300} y1={900} sp={0.4} />
      {dim > 0 && <rect width={W} height={H} fill="#000" opacity={dim} />}
      {top}
    </g>
  );
};
const Car: React.FC<{ x: number; y: number; s?: number; f: number; lights?: boolean; flip?: boolean; speed?: number; body?: string; glow?: number }> = ({ x, y, s = 1, f, lights = true, flip = false, speed = 1, body = "#7a2222", glow = 1 }) => (
  <g transform={`translate(${x} ${y + Math.sin(f / 5) * 1.2 * speed}) scale(${flip ? -s : s} ${s})`}>
    <ellipse cx={0} cy={6} rx={200} ry={16} fill="#000" opacity={0.45} />
    {lights && <g><path d="M 180,-46 L 1000,-190 L 1000,90 Z" fill="url(#coneG)" opacity={0.75 * glow} /><Glow x={190} y={-46} r={110} k="Y" o={0.8 * glow} /></g>}
    <path d="M -190,0 L -190,-50 Q -186,-72 -150,-76 L -86,-80 L -56,-132 Q -46,-142 -26,-142 L 70,-142 Q 92,-142 102,-126 L 134,-82 L 176,-72 Q 198,-66 198,-40 L 198,0 Z" fill={body} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M -44,-86 L -26,-128 L 62,-128 L 90,-86 Z" fill="#9ec0e0" stroke={INK} strokeWidth={4} /><path d="M 22,-128 V -86" stroke={INK} strokeWidth={4} />
    <circle cx={-6} cy={-104} r={13} fill="#c8946a" stroke={INK} strokeWidth={3} /><circle cx={44} cy={-104} r={13} fill="#e0b088" stroke={INK} strokeWidth={3} />
    <path d="M -186,-30 H 196" stroke="#e8c060" strokeWidth={3} opacity={0.6} /><rect x={-196} y={-52} width={12} height={20} fill="#ff2a2a" /><rect x={186} y={-58} width={14} height={22} rx={5} fill={lights ? "#fff6c0" : "#556"} stroke={INK} strokeWidth={3} />
    {[-116, 118].map((wx) => <g key={wx} transform={`translate(${wx} 0)`}><circle r={36} fill="#10131c" stroke={INK} strokeWidth={5} /><g transform={`rotate(${f * 14 * speed})`}><circle r={20} fill="#9aa2b4" />{[0, 1, 2, 3, 4].map((i) => <path key={i} d="M 0,0 L 0,-20" stroke={INK} strokeWidth={4} transform={`rotate(${i * 72})`} />)}</g></g>)}
  </g>
);
const Moth: React.FC<{ x: number; y: number; s?: number; f: number; wing?: number; eyes?: number; flap?: number; flip?: boolean; fly?: number }> = ({ x, y, s = 1, f, wing = 0.4, eyes = 1, flap = 0, flip = false, fly = 0 }) => {
  const w = Math.max(0.05, wing * (1 + flap * 0.22 * Math.sin(f / 2.2))), bob = fly ? Math.sin(f / 9) * 12 * fly : 0;
  const W1 = "M 30,-310 Q 230,-580 480,-440 Q 430,-350 410,-262 Q 290,-290 150,-190 Z";
  const wg = (d: number) => <g transform={`scale(${d} 1) translate(30 -310) rotate(${(1 - w) * 38}) scale(${0.3 + 0.7 * w}) translate(-30 310)`}>
    <path d={W1} fill="#262a38" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    {[[250, -420], [340, -400], [400, -340], [330, -300], [230, -240]].map(([a, b], i) => <path key={i} d={`M 40,-300 L ${a},${b}`} stroke="#0c0e14" strokeWidth={5} opacity={0.75} />)}
    <path d="M 60,-320 Q 240,-540 460,-430" stroke="#4a5068" strokeWidth={3} fill="none" opacity={0.6} /></g>;
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${flip ? -s : s} ${s})`}>
      {!fly && <ellipse cx={0} cy={6} rx={90} ry={14} fill="#000" opacity={0.4} />}
      {wg(1)}{wg(-1)}
      <path d="M -40,-176 L -50,-12 L -14,-12 L -8,-176 Z M 40,-176 L 50,-12 L 14,-12 L 8,-176 Z" fill="#1a1c26" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M -66,-330 Q -76,-250 -40,-170 L 40,-170 Q 76,-250 66,-330 Q 0,-356 -66,-330 Z" fill="#2c2f3c" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M -56,-312 Q -92,-240 -70,-170 M 56,-312 Q 92,-240 70,-170" stroke="#2c2f3c" strokeWidth={22} strokeLinecap="round" fill="none" /><path d="M -34,-250 Q 0,-230 34,-250" stroke="#0c0e14" strokeWidth={4} fill="none" opacity={0.6} />
      <g opacity={eyes * (0.85 + 0.15 * Math.sin(f / 4))}><Glow x={-26} y={-300} r={110} k="R" o={0.9} /><Glow x={26} y={-300} r={110} k="R" o={0.9} /><ellipse cx={-26} cy={-300} rx={17} ry={24} fill="#ff2a2a" stroke="#7a0a0a" strokeWidth={3} /><ellipse cx={26} cy={-300} rx={17} ry={24} fill="#ff2a2a" stroke="#7a0a0a" strokeWidth={3} /><ellipse cx={-30} cy={-308} rx={5} ry={8} fill="#ffb0a0" /><ellipse cx={22} cy={-308} rx={5} ry={8} fill="#ffb0a0" /></g>
    </g>
  );
};
const Eyes: React.FC<{ x: number; y: number; s?: number; f: number; o?: number; gap?: number; blink?: boolean }> = ({ x, y, s = 1, f, o = 1, gap = 60, blink = true }) => {
  const bl = blink && Math.floor((f + x) % 150) < 5;
  return <g opacity={o}><Glow x={x - gap * s} y={y} r={120 * s} k="R" o={0.8} /><Glow x={x + gap * s} y={y} r={120 * s} k="R" o={0.8} />{[-1, 1].map((d) => <ellipse key={d} cx={x + d * gap * s} cy={y} rx={30 * s} ry={bl ? 3 : 44 * s} fill="#ff2a2a" stroke="#7a0a0a" strokeWidth={3 * s} />)}{!bl && [-1, 1].map((d) => <ellipse key={`h${d}`} cx={x + d * gap * s - 8 * s} cy={y - 14 * s} rx={7 * s} ry={12 * s} fill="#ffc0b0" />)}</g>;
};
const WVMap: React.FC<{ x: number; y: number; s?: number; f: number; t: number; pins?: number }> = ({ x, y, s = 1, f, t, pins = 0 }) => {
  const pts: [number, number][] = [[250, 40], [300, 20], [310, 130], [430, 110], [500, 190], [470, 280], [380, 340], [330, 430], [230, 490], [160, 470], [110, 410], [70, 330], [30, 260], [80, 260], [140, 210], [210, 170], [250, 140]];
  const r = rand(14);
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) translate(-260 -270)`}>
      <path d={`M ${pts.map((p) => p.join(",")).join(" L ")} Z`} fill="#1c2a3a" stroke="#6a86b0" strokeWidth={6} strokeLinejoin="round" />
      <path d="M 300,20 L 310,130 L 250,140 L 210,170 L 140,210 L 80,260 L 30,260" stroke="#4a8aff" strokeWidth={9} fill="none" strokeLinecap="round" strokeDasharray="30 8" strokeDashoffset={-f / 2} />
      <path d="M 300,380 Q 240,360 190,320 Q 150,300 118,270" stroke="#4a8aff" strokeWidth={6} fill="none" strokeLinecap="round" />
      <Txt x={338} y={90} s={30} a="start" c="#9fc4ff" stroke={0}>OHIO RIVER</Txt><Txt x={250} y={400} s={28} a="start" c="#9fc4ff" stroke={0}>KANAWHA</Txt>
      {Array.from({ length: pins }, (_, i) => { const a = (i / pins) * 6.283, rr = 40 + r() * 90, px = 118 + Math.cos(a) * rr, py = 270 + Math.sin(a) * rr * 0.9; return <g key={i} transform={`translate(${px} ${py}) scale(${pop(t, 0.6 + i * 0.22, 0.3)})`}><circle r={8} fill="#ff3b3b" stroke={INK} strokeWidth={3} /><circle r={8 + ((f + i * 9) % 40) * 0.8} fill="none" stroke="#ff3b3b" strokeWidth={2} opacity={1 - ((f + i * 9) % 40) / 40} /></g>; })}
      <g transform="translate(118 270)"><Glow x={0} y={0} r={60} k="R" o={0.6} /><circle r={13} fill="#ffd23f" stroke={INK} strokeWidth={4} /><Txt x={20} y={56} s={32} a="start" c="#ffd23f" stroke={0.2}>POINT PLEASANT</Txt></g>
    </g>
  );
};
const Dome: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -150,0 Q -150,-130 0,-130 Q 150,-130 150,0 Z" fill="#4a5060" stroke={INK} strokeWidth={6} /><path d="M -150,0 Q -150,-130 0,-130" stroke="#8a92a8" strokeWidth={4} fill="none" opacity={0.5} />
    <path d="M -34,0 V -56 Q 0,-84 34,-56 V 0 Z" fill="#06070c" stroke={INK} strokeWidth={5} />{[-100, -50, 50, 100].map((a) => <path key={a} d={`M ${a},-6 Q ${a * 0.95},-90 ${a * 0.6},-116`} stroke="#2a2f3c" strokeWidth={3} fill="none" />)}
  </g>
);
const TNTArea: React.FC<{ f: number; y?: number }> = ({ f, y = 800 }) => (
  <g>{[[640, 0.8], [900, 1.0], [1180, 0.85], [1440, 1.0], [1720, 0.75]].map(([x, s], i) => <Dome key={i} x={x} y={y - 10 + (i % 2) * 10} s={s} />)}
    <path d={`M 480,${y + 40} H 1900`} stroke="#6a7288" strokeWidth={4} />{Array.from({ length: 22 }, (_, i) => <path key={i} d={`M ${500 + i * 66},${y + 40} V ${y - 20}`} stroke="#6a7288" strokeWidth={4} />)}<path d={`M 480,${y - 10} q 33,-14 66,0 t 66,0 t 66,0 t 66,0 t 66,0 t 66,0 t 66,0 t 66,0 t 66,0 t 66,0 t 66,0 t 66,0 t 66,0 t 66,0 t 66,0 t 66,0 t 66,0 t 66,0 t 66,0 t 66,0 t 66,0 t 66,0`} stroke="#8a92a8" strokeWidth={3} fill="none" opacity={0.7} />
    <g transform={`translate(1140 ${y + 40})`}><path d="M 0,0 V -70" stroke="#4a4e58" strokeWidth={8} /><rect x={-60} y={-130} width={120} height={64} fill="#ffd23f" stroke={INK} strokeWidth={5} /><Txt x={0} y={-82} s={34} c="#10131f" stroke={0}>DANGER</Txt></g>
    <g opacity={0.5 + 0.3 * Math.sin(f / 9)}><Glow x={1180} y={y - 60} r={200} k="O" o={0.25} /></g></g>
);
const Town: React.FC<{ x?: number; y?: number; s?: number; f: number; lit?: number }> = ({ x = 0, y = 760, s = 1, f, lit = 0.7 }) => {
  const r = rand(33), bl = [[-640, 110, 150], [-500, 140, 200], [-340, 120, 170], [-190, 160, 240], [-20, 120, 180], [130, 150, 210], [300, 130, 160], [460, 170, 230], [650, 110, 150]];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {bl.map(([bx, w, h], i) => <g key={i}><path d={`M ${bx - w / 2},0 V ${-h} L ${bx},${-h - 34} L ${bx + w / 2},${-h} V 0 Z`} fill="#0e1424" stroke={INK} strokeWidth={4} />
        {Array.from({ length: Math.floor(h / 56) }, (_, j) => [0, 1].map((k) => <rect key={`${j}${k}`} x={bx - w / 4 - 12 + k * (w / 2)} y={-h + 20 + j * 52} width={22} height={28} fill={r() < lit ? "#ffd27a" : "#1a2036"} opacity={r() < lit ? 0.85 : 1} />))}</g>)}
      <g transform="translate(-90 0)"><path d="M -30,0 V -330 L 0,-420 L 30,-330 V 0 Z" fill="#12182c" stroke={INK} strokeWidth={4} /><path d="M 0,-420 V -470 M -14,-452 H 14" stroke="#9aa6c8" strokeWidth={4} /><circle cx={0} cy={-300} r={12} fill="#ffd27a" /></g>
      <rect x={-760} y={0} width={1500} height={20} fill="#0a0e1a" />
    </g>
  );
};
const River: React.FC<{ f: number; y0?: number; k?: number }> = ({ f, y0 = 740, k = 0 }) => {
  const r = rand(61);
  return (
    <g><rect x={-50} y={y0} width={W + 100} height={H - y0 + 100} fill="url(#mWater)" />
      <Glow x={1640} y={y0 + 80} r={220} k="C" o={0.2} />
      {Array.from({ length: 30 }, (_, i) => { const yy = y0 + 20 + r() * (H - y0 - 40), xx = ((r() * 2400 + f * (0.4 + r() * 0.8)) % 2400) - 200, len = 80 + r() * 200; return <path key={i} d={`M ${xx},${yy} q ${len / 2},${-6 - r() * 6} ${len},0`} stroke="#6a8ad0" strokeWidth={2 + r() * 2} fill="none" opacity={0.15 + 0.25 * r()} />; })}
    </g>
  );
};
const NightShore: React.FC<{ f: number; children?: React.ReactNode; top?: React.ReactNode; k?: number }> = ({ f, children, top }) => (
  <g><MDefs /><rect x={-50} y={-50} width={W + 100} height={H + 100} fill="url(#mSky)" /><Stars f={f} n={110} h={560} seed={8} /><ShootingStars f={f} seed={6} />
    <path d="M -100,700 Q 400,640 900,690 T 2100,670 V 800 H -100 Z" fill="#0a1020" />
    {Array.from({ length: 50 }, (_, i) => <rect key={i} x={i * 42 + (i % 3) * 6} y={680 + ((i * 17) % 40)} width={6} height={6} fill="#ffd27a" opacity={0.3 + 0.4 * Math.abs(Math.sin((f + i * 11) / 30))} />)}
    <River f={f} y0={740} />
    {children}
    <Dust f={f} n={20} c="#9fb4ff" o={0.3} y0={200} y1={800} sp={0.3} />
    {top}</g>
);
const Bridge: React.FC<{ x: number; y: number; s?: number; f: number; k?: number; move?: boolean; t?: number }> = ({ x, y, s = 1, f, k = 0, move = true, t = 0 }) => {
  const N = 16, segW = 1120 / N, ang = ease(clamp((k - 0.1) / 0.5)) * 62;
  const cy = (u: number) => -240 * (1 - u) * (1 - u) - 40 * u * (1 - u) - 240 * u * u;
  const car = (cx: number, c: string, fl: boolean) => <g transform={`translate(${cx} -26)`}><rect x={-30} y={-18} width={60} height={20} rx={6} fill={c} stroke={INK} strokeWidth={3} /><path d="M -14,-18 L -8,-30 L 12,-30 L 20,-18 Z" fill={c} stroke={INK} strokeWidth={3} /><circle cx={-18} cy={2} r={7} fill="#10131c" /><circle cx={18} cy={2} r={7} fill="#10131c" /><circle cx={fl ? 30 : -30} cy={-8} r={4} fill="#fff6c0" /></g>;
  const cols = ["#b83a3a", "#3a6ab8", "#c8c8d0", "#3aa86a", "#e0a02a"];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[-330, 330].map((tx, i) => <g key={tx} transform={`rotate(${k > 0.2 ? (i ? 1 : -1) * ease(clamp((k - 0.2) / 0.6)) * 7 : 0} ${tx} 0)`}><path d={`M ${tx - 20},40 L ${tx - 10},-240 L ${tx + 10},-240 L ${tx + 20},40 Z`} fill="#9aa6bc" stroke={INK} strokeWidth={5} /><path d={`M ${tx - 16},-120 L ${tx + 16},-160 M ${tx + 16},-120 L ${tx - 16},-160`} stroke={INK} strokeWidth={3} /><circle cx={tx} cy={-246} r={10} fill="#ff4a4a" opacity={0.5 + 0.5 * Math.sin(f / 8 + i)} /></g>)}
      <g><path d="M -330,-240 L -560,-20 M 330,-240 L 560,-20" stroke="#202636" strokeWidth={14} strokeLinecap="round" /><path d="M -330,-240 L -560,-20 M 330,-240 L 560,-20" stroke="#c8d0dc" strokeWidth={8} strokeDasharray="26 5" strokeLinecap="round" /></g>
      <g transform={`rotate(${ang} -330 -240)`}>
        <path d="M -330,-240 Q 0,-20 330,-240" stroke="#202636" strokeWidth={14} fill="none" /><path d="M -330,-240 Q 0,-20 330,-240" stroke="#e2e8f2" strokeWidth={8} strokeDasharray="26 5" fill="none" />
        {Array.from({ length: 11 }, (_, i) => { const u = (i + 0.5) / 11; return <path key={i} d={`M ${-330 + 660 * u},${cy(u)} V -6`} stroke="#8a93a4" strokeWidth={3} />; })}
      </g>
      {Array.from({ length: N }, (_, i) => {
        const xc = -560 + segW * (i + 0.5), center = Math.abs(xc) < 330, delay = center ? (Math.abs(xc) / 330) * 0.12 : 0.18;
        const kk = center ? ease(clamp((k - 0.12 - delay) / 0.42)) : ease(clamp((k - 0.3 - delay) / 0.5)), drop = kk * kk * (center ? 520 : 300), rot = (xc < 0 ? 1 : -1) * kk * (center ? 54 : 34);
        const off = move ? (((f * 1.6 + i * 47) % segW) - segW / 2) * 0.9 : ((i * 37) % segW) - segW / 2;
        return <g key={i} transform={`translate(${xc} ${drop}) rotate(${rot})`}><rect x={-segW / 2} y={-8} width={segW + 1} height={16} fill="#aab4c8" stroke={INK} strokeWidth={3} />{i % 2 === 1 && car(off, cols[i % 5], i % 4 === 1)}</g>;
      })}
      {k > 0.3 && <g>{Array.from({ length: 16 }, (_, i) => { const q = clamp((k - 0.3 - i * 0.01) / 0.4), a = (i / 16) * 3.14, rr = 40 + q * 160; return <ellipse key={i} cx={-200 + i * 26} cy={420 - Math.sin(a) * rr * 0.8 * (1 - q * 0.4)} rx={26 * (1 + q)} ry={20 * (1 + q)} fill="#cfe2ff" opacity={0.55 * (1 - q)} />; })}<ellipse cx={0} cy={430} rx={300 * clamp((k - 0.3) / 0.4)} ry={40} fill="none" stroke="#cfe2ff" strokeWidth={5} opacity={0.5} /></g>}
    </g>
  );
};
const Lens: React.FC<{ x: number; y: number; r: number; f: number }> = ({ x, y, r, f }) => (
  <g transform={`translate(${x} ${y})`}><circle r={r} fill="#9fe8ff" opacity={0.1} /><circle r={r} fill="none" stroke="#ffd23f" strokeWidth={12} /><path d={`M ${r * 0.7},${r * 0.7} L ${r * 1.7},${r * 1.7}`} stroke="#8a5a2a" strokeWidth={22} strokeLinecap="round" /><path d={`M ${-r * 0.6},${-r * 0.3} A ${r * 0.7},${r * 0.7} 0 0 1 ${-r * 0.1},${-r * 0.7}`} stroke="#fff" strokeWidth={6} fill="none" opacity={0.7} /></g>
);
const Typewriter: React.FC<{ x: number; y: number; s?: number; f: number; paper?: React.ReactNode; typing?: boolean }> = ({ x, y, s = 1, f, paper, typing = true }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g transform="translate(0 -150)"><rect x={-110} y={-130} width={220} height={150} fill="#f4ead2" stroke={INK} strokeWidth={5} />{paper}</g>
    <path d="M -190,60 L -150,-40 H 150 L 190,60 Z" fill="#2a3040" stroke={INK} strokeWidth={6} /><rect x={-210} y={60} width={420} height={50} rx={10} fill="#1a1e2c" stroke={INK} strokeWidth={6} />
    <rect x={-150} y={-60} width={300} height={22} rx={10} fill="#9aa2b4" stroke={INK} strokeWidth={5} />
    {Array.from({ length: 4 }, (_, r2) => Array.from({ length: 9 }, (_, c) => <circle key={`${r2}${c}`} cx={-140 + c * 35 + r2 * 8} cy={-14 + r2 * 18} r={8} fill={typing && (Math.floor(f / 3) + r2 * 5 + c) % 17 === 0 ? "#ffd27a" : "#d8dce8"} stroke={INK} strokeWidth={2.5} />))}
  </g>
);
const Phone: React.FC<{ x: number; y: number; s?: number; f: number; ring?: boolean }> = ({ x, y, s = 1, f, ring = true }) => (
  <g transform={`translate(${x + (ring ? Math.sin(f * 1.4) * 4 : 0)} ${y}) scale(${s}) rotate(${ring ? Math.sin(f * 1.4) * 2 : 0})`}>
    <path d="M -150,40 L -100,-60 H 100 L 150,40 Z" fill="#2a2e3c" stroke={INK} strokeWidth={7} strokeLinejoin="round" /><rect x={-170} y={40} width={340} height={44} rx={14} fill="#1a1d28" stroke={INK} strokeWidth={7} />
    <circle cx={0} cy={0} r={46} fill="#e8e2d0" stroke={INK} strokeWidth={5} />{Array.from({ length: 10 }, (_, i) => <circle key={i} cx={Math.cos(i * 0.55 + 0.5) * 32} cy={Math.sin(i * 0.55 + 0.5) * 32} r={6} fill="#2a2e3c" />)}
    <g transform="translate(0 -92)"><path d="M -140,10 Q -140,-40 -80,-40 H 80 Q 140,-40 140,10 L 120,10 Q 110,-12 70,-12 H -70 Q -110,-12 -120,10 Z" fill="#1a1d28" stroke={INK} strokeWidth={6} /></g>
    {ring && [0, 1, 2].map((i) => <path key={i} d={`M ${190 + i * 26},${-150 + i * 8} q 20,50 0,100`} stroke="#ffd23f" strokeWidth={6} fill="none" strokeLinecap="round" opacity={Math.max(0, Math.sin(f * 0.7 - i))} />)}
  </g>
);
const Rift: React.FC<{ x: number; y: number; s?: number; f: number; open?: number }> = ({ x, y, s = 1, f, open = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={open}>
    <Glow x={0} y={0} r={420} k="C" o={0.35} />
    {[0, 1, 2].map((i) => <ellipse key={i} rx={60 + i * 50 + 10 * Math.sin(f / 10 + i)} ry={300 + i * 40} fill="none" stroke="#9fe8ff" strokeWidth={4} opacity={0.5 - i * 0.12} transform={`rotate(${Math.sin(f / 30 + i) * 4})`} />)}
    <clipPath id="riftClip"><ellipse rx={90} ry={320} /></clipPath>
    <ellipse rx={90} ry={320} fill="#04061a" stroke="#cfe2ff" strokeWidth={6} />
    <g clipPath="url(#riftClip)"><Stars f={f} n={30} h={0} seed={2} />{Array.from({ length: 14 }, (_, i) => <circle key={i} cx={-70 + ((i * 37) % 140)} cy={-280 + ((i * 59 + f * 2) % 560)} r={2.5} fill="#fff" opacity={0.7} />)}
      <g opacity={0.35 + 0.65 * Math.abs(Math.sin(f / 12))}><Moth x={0} y={230} s={0.9} f={f} wing={0.3} eyes={1} /></g></g>
  </g>
);
const Crane: React.FC<{ x: number; y: number; s?: number; f: number; wing?: number }> = ({ x, y, s = 1, f, wing = 1 }) => {
  const fl = Math.sin(f / 6) * 0.15;
  const wg = (d: number) => <g transform={`scale(${d} 1) rotate(${-fl * 30 * wing} 30 -250)`}><path d="M 30,-250 Q 220,-420 420,-330 Q 340,-290 300,-250 Q 200,-270 100,-210 Z" fill="#8a909c" stroke={INK} strokeWidth={6} />{[0, 1, 2, 3].map((i) => <path key={i} d={`M ${300 + i * 30},${-340 + i * 20} l 40,${20 + i * 8}`} stroke="#4a505c" strokeWidth={5} />)}</g>;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {wg(1)}{wg(-1)}
      <path d="M -10,-110 L -14,0 M 12,-110 L 18,0" stroke="#3a3e48" strokeWidth={7} strokeLinecap="round" />
      <path d="M -50,-160 Q -60,-260 -6,-270 Q 60,-260 56,-160 Q 0,-120 -50,-160 Z" fill="#a0a6b4" stroke={INK} strokeWidth={6} />
      <path d="M 10,-260 Q 20,-340 10,-370" stroke="#a0a6b4" strokeWidth={22} strokeLinecap="round" fill="none" /><path d="M 10,-260 Q 20,-340 10,-370" stroke={INK} strokeWidth={4} fill="none" opacity={0.5} />
      <circle cx={10} cy={-382} r={20} fill="#b0b6c4" stroke={INK} strokeWidth={5} /><path d="M 28,-382 L 80,-374 L 28,-370 Z" fill="#6a6e78" stroke={INK} strokeWidth={4} /><path d="M -2,-396 q 12,-8 26,0" stroke="#ff4a4a" strokeWidth={7} fill="none" /><circle cx={16} cy={-386} r={4} fill={INK} />
    </g>
  );
};
const Owl: React.FC<{ x: number; y: number; s?: number; f: number; lit?: number }> = ({ x, y, s = 1, f, lit = 1 }) => {
  const bl = Math.floor(f % 140) < 5;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -300,60 Q 0,20 300,50 L 300,80 Q 0,50 -300,90 Z" fill="#2a1e18" stroke={INK} strokeWidth={6} />
      <path d="M -90,40 Q -110,-90 -70,-170 L -50,-200 L -20,-170 H 20 L 50,-200 L 70,-170 Q 110,-90 90,40 Z" fill="#6a5a4a" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M -60,-60 Q 0,-30 60,-60 M -50,-20 Q 0,10 50,-20 M -40,20 Q 0,40 40,20" stroke="#3a2e24" strokeWidth={5} fill="none" opacity={0.7} />
      <ellipse cx={0} cy={-110} rx={64} ry={52} fill="#a89a84" stroke={INK} strokeWidth={5} />
      {[-30, 30].map((d) => <g key={d}><Glow x={d} y={-112} r={90} k="R" o={0.7 * lit} /><ellipse cx={d} cy={-112} rx={24} ry={bl ? 3 : 28} fill="#ff4a3a" opacity={lit} stroke={INK} strokeWidth={4} />{!bl && <ellipse cx={d} cy={-112} rx={9} ry={14} fill="#1a0808" />}</g>)}
      <path d="M -8,-92 L 0,-70 L 8,-92 Z" fill="#d8b050" stroke={INK} strokeWidth={3} />
    </g>
  );
};
const Statue: React.FC<{ x: number; y: number; s?: number; f: number }> = ({ x, y, s = 1, f }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <MDefs />
    <path d="M -180,0 L -150,-90 H 150 L 180,0 Z" fill="#6a6e7c" stroke={INK} strokeWidth={6} /><rect x={-200} y={0} width={400} height={26} fill="#4a4e5c" stroke={INK} strokeWidth={5} />
    <g transform="translate(0 -90)">
      {[1, -1].map((d) => <path key={d} d="M 24,-310 Q 190,-540 410,-430 Q 370,-350 350,-270 Q 250,-290 120,-200 Z" fill="url(#mMetal)" stroke={INK} strokeWidth={6} transform={`scale(${d} 1)`} />)}
      <path d="M -36,-180 L -44,-8 L -10,-8 L -6,-180 Z M 36,-180 L 44,-8 L 10,-8 L 6,-180 Z" fill="url(#mMetal)" stroke={INK} strokeWidth={5} />
      <path d="M -62,-326 Q -70,-250 -38,-170 L 38,-170 Q 70,-250 62,-326 Q 0,-350 -62,-326 Z" fill="url(#mMetal)" stroke={INK} strokeWidth={6} />
      {[-24, 24].map((d) => <g key={d}><Glow x={d} y={-296} r={70} k="R" o={0.6 + 0.2 * Math.sin(f / 8)} /><ellipse cx={d} cy={-296} rx={15} ry={21} fill="#ff3a3a" stroke={INK} strokeWidth={3} /></g>)}
      <path d={`M ${-200 + ((f * 4) % 560)},-480 l 30,40 l -30,40 l -30,-40 Z`} fill="#fff" opacity={0.5} />
    </g>
  </g>
);
const Lock: React.FC<{ x: number; y: number; s?: number; k: number }> = ({ x, y, s = 1, k }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d={`M -60,0 V ${-60 - 70 * (1 - k)} Q -60,${-140 - 70 * (1 - k)} 0,${-140 - 70 * (1 - k)} Q 60,${-140 - 70 * (1 - k)} 60,${-60 - 70 * (1 - k)} V 0`} stroke="#c8d0dc" strokeWidth={22} fill="none" strokeLinecap="round" />
    <rect x={-100} y={-10} width={200} height={170} rx={24} fill="#e0b040" stroke={INK} strokeWidth={7} /><circle cx={0} cy={60} r={20} fill={INK} /><rect x={-7} y={60} width={14} height={50} fill={INK} />
  </g>
);
const Palisade: React.FC<{ x: number; y: number; f: number }> = ({ x, y, f }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-340} y={-60} width={680} height={60} fill="#1a1612" />
    {Array.from({ length: 24 }, (_, i) => { const h = 250 + ((i * 37) % 40); return <path key={i} d={`M ${-336 + i * 28},0 V ${-h + 28} L ${-322 + i * 28},${-h} L ${-308 + i * 28},${-h + 28} V 0 Z`} fill={i % 2 ? "#4a3626" : "#5a4430"} stroke={INK} strokeWidth={4} />; })}
    <g transform="translate(120 -250)"><rect x={-110} y={-130} width={220} height={140} fill="#3a2a1c" stroke={INK} strokeWidth={5} /><path d="M -130,-130 L 0,-210 L 130,-130 Z" fill="#2a1e14" stroke={INK} strokeWidth={5} /><rect x={-24} y={-90} width={48} height={50} fill="#ffd27a" opacity={0.7 + 0.2 * Math.sin(f / 4)} /></g>
  </g>
);
const Banner: React.FC<{ x: number; y: number; w: number; f: number; children: React.ReactNode }> = ({ x, y, w, f, children }) => (
  <g transform={`translate(${x} ${y})`}><path d={`M ${-w / 2},0 Q 0,${50 + Math.sin(f / 20) * 6} ${w / 2},0 V 100 Q 0,${150 + Math.sin(f / 20) * 6} ${-w / 2},100 Z`} fill="#8a1a1a" stroke={INK} strokeWidth={6} /><Txt x={0} y={86} s={58} c="#fff3df" stroke={0.1} sp={3}>{children}</Txt></g>
);

/* ============================ SECTION 0 — THE HOOK ============================ */
const titleCard: React.FC<SP> = ({ t, d, f }) => (
  <Night f={f} road="persp" speed={0.5} fog={1.0} dim={0.3} moon={false} top={<G>
    <g transform={`translate(1200 330) scale(${pop(t, 0.2, 0.5)})`}><Txt x={0} y={0} s={190} c="#fff3df">THE MOTHMAN</Txt><Txt x={0} y={100} s={70} c="#ff6a5a" sp={6}>POINT PLEASANT, WEST VIRGINIA</Txt></g>
    <Badge x={1200} y={540} t={t} at={1.0} w={640}>RED EYES · 1966</Badge></G>}>
    <Eyes x={1100} y={730} s={0.3} f={f} gap={50} o={fadeIn(t, 1.4, 0.8)} />
  </Night>
);
const roadShape: React.FC<SP> = ({ t, d, f }) => {
  const k = clamp(t / d);
  return (
    <Night f={f} road="persp" speed={0.8} fog={0.9}>
      <g opacity={0.9}><Moth x={1420 - 20 * k} y={lerp(k, 790, 810, 0, 1)} s={lerp(k, 0.42, 0.55, 0, 1)} f={f} wing={0.25} eyes={fadeIn(t, d * 0.6, 1)} /></g>
      <path d="M 1100,700 L 520,1080 L 900,1080 Z" fill="url(#coneG)" opacity={0.18} transform="rotate(180 1100 890)" />
    </Night>
  );
};
const wingsCar: React.FC<SP> = ({ t, d, f }) => {
  const sp = ease(clamp((t - 0.6) / 1.0));
  return (
    <Night f={f} road="flat" speed={0} fog={0.6}>
      <Car x={900} y={900} s={0.95} f={f} lights={false} speed={0} />
      <g opacity={fadeIn(t, 0.3)}><rect x={760} y={768} width={120} height={80} rx={6} fill="none" stroke="#ffd23f" strokeWidth={5} strokeDasharray="12 8" /><Txt x={820} y={744} s={34} c="#ffd23f">CAR DOOR</Txt></g>
      <Moth x={1400} y={930} s={0.8} f={f} wing={0.25 + 0.75 * sp} eyes={1} flap={sp > 0.9 ? 0.3 : 0} />
      <g opacity={sp}><path d="M 1010,360 H 1790" stroke="#ff6a5a" strokeWidth={5} /><path d="M 1010,344 V 376 M 1790,344 V 376" stroke="#ff6a5a" strokeWidth={5} /><Txt x={1400} y={332} s={40} c="#ff9a8a">WINGSPAN</Txt></g>
    </Night>
  );
};
const redEyes: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#04050a" /><Dust f={f} n={30} c="#ff6a5a" o={0.3} sp={0.2} />
    <Eyes x={1200} y={520} s={1.8 + 0.1 * Math.sin(f / 30)} f={f} o={fadeIn(t, 0.4, 0.8)} gap={70} />
    <g opacity={0.5 * fadeIn(t, 1.5)}><Eyes x={760} y={760} s={0.45} f={f + 40} gap={60} /><Eyes x={1700} y={690} s={0.35} f={f + 70} gap={60} /></g>
  </g>
);
const townTalk: React.FC<SP> = ({ t, d, f }) => (
  <g><MDefs /><rect width={W} height={H} fill="url(#mSky)" /><Stars f={f} n={100} h={560} seed={4} />
    <Town x={1260} y={900} s={1.0} f={f} />
    {[["MOTHMAN?", 900, 420], ["RED EYES!", 1360, 330], ["I SAW IT TOO", 1580, 470], ["?!", 1100, 560]].map(([l, x, y], i) => <g key={l as string} transform={`translate(${x} ${(y as number) + Math.sin(f / 20 + i) * 8}) scale(${pop(t, 0.3 + i * 0.7, 0.35)})`}><path d="M -140,-46 H 140 Q 160,-46 160,-26 V 26 Q 160,46 140,46 H 20 L 0,80 L -10,46 H -140 Q -160,46 -160,26 V -26 Q -160,-46 -140,-46 Z" fill="#fff3df" stroke={INK} strokeWidth={5} /><Txt x={0} y={14} s={42} c="#1a1d2b" stroke={0}>{l as string}</Txt></g>)}
  </g>
);

/* ============================ SECTION 1 — THE SIGHTINGS ============================ */
const mapWV: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#0a0e1a" /><Glow x={1000} y={560} r={700} k="B" o={0.18} />
    {Array.from({ length: 20 }, (_, i) => <path key={i} d={`M ${i * 100},0 V ${H} M 0,${i * 100} H ${W}`} stroke="#16213f" strokeWidth={2} />)}
    <g transform={`scale(${pop(t, 0.1, 0.5)})`} style={{ transformOrigin: "1200px 560px" }}><WVMap x={1200} y={560} s={1.25} f={f} t={t} /></g>
    <Badge x={1500} y={300} t={t} at={0.6} w={560}>NOVEMBER 1966</Badge>
  </g>
);
const tntDomes: React.FC<SP> = ({ t, d, f }) => {
  const k = clamp(t / d);
  return (
    <Night f={f} road="flat" speed={0} fog={0.6} back={<TNTArea f={f} y={790} />}>
      <Car x={lerp(k, 400, 1750, 0, 1)} y={935} s={0.8} f={f} lights speed={1} />
    </Night>
  );
};
const mothSighting: React.FC<SP> = ({ t, d, f }) => {
  const k = ease(clamp((t - 0.8) / 1.2));
  return (
    <Night f={f} road="flat" speed={0} fog={0.7}>
      <Car x={760} y={935} s={0.8} f={f} lights speed={0} />
      <g opacity={k}><Moth x={1440} y={900} s={0.85} f={f} wing={0.25 + 0.6 * k} eyes={1} flap={k > 0.9 ? 0.2 : 0} /></g>
      <g transform={`translate(1000 480) scale(${pop(t, 1.6, 0.35)})`}><Txt x={0} y={0} s={150} c="#ffd23f">!</Txt></g>
    </Night>
  );
};
const witnessPins: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#0a0e1a" />
    <WVMap x={1100} y={560} s={1.15} f={f} t={t} pins={16} />
    <g transform={`translate(1640 480) scale(${pop(t, 0.6, 0.4)})`}><circle r={120} fill="#1a0c10" stroke="#ff3b3b" strokeWidth={8} /><Txt x={0} y={30} s={100} c="#ff6a5a">{String(Math.min(24, 3 + Math.floor(t * 4)))}+</Txt><Txt x={0} y={170} s={34} c="#fff3df" stroke={0}>REPORTS</Txt></g>
  </g>
);
const creatureSheet: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#0a0c14" /><Glow x={1200} y={520} r={600} k="R" o={0.12} />
    <g opacity={fadeIn(t, 0.3)}>{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M 800,${880 - i * 70} H 860`} stroke="#6a7288" strokeWidth={4} />)}<path d="M 860,880 V 260" stroke="#6a7288" strokeWidth={4} /><path d="M 840,880 H 1700" stroke="#2a3248" strokeWidth={3} /></g>
    <Person x={1000} y={880} s={1.7} f={f} shirt="#3a4a6a" pants="#2a2f45" />
    <Moth x={1360} y={880} s={1.0} f={f} wing={0.3} eyes={fadeIn(t, 0.8)} />
    <g opacity={fadeIn(t, 1.0)}><path d="M 1560,880 V 530" stroke="#ff6a5a" strokeWidth={5} /><path d="M 1544,880 H 1576 M 1544,530 H 1576" stroke="#ff6a5a" strokeWidth={5} /><Txt x={1700} y={720} s={50} c="#ff9a8a">≈ 7 FT</Txt><Txt x={1700} y={770} s={30} c="#fff3df" stroke={0}>REPORTED</Txt></g>
    <Txt x={1000} y={960} s={32} c="#9aa6c8" stroke={0}>PERSON</Txt>
  </g>
);
const chase: React.FC<SP> = ({ t, d, f }) => (
  <Night f={f} road="flat" speed={9} fog={0.7}>
    <Car x={1300 + Math.sin(f / 9) * 10} y={935} s={0.85} f={f} lights speed={2.5} />
    <Moth x={800 + Math.sin(f / 14) * 40} y={720 + Math.sin(f / 11) * 30} s={0.95} f={f} wing={0.85} flap={1} eyes={1} fly={1} />
    <Sparks x={1180} y={960} f={f} n={14} c="#ffd27a" spread={-300} rise={30} />
  </Night>
);
const silentLift: React.FC<SP> = ({ t, d, f }) => {
  const k = ease(clamp((t - d * 0.45) / (d * 0.45)));
  return (
    <Night f={f} road="flat" fog={0.8}>
      <Moth x={1300} y={lerp(k, 930, 520, 0, 1)} s={1.0} f={f} wing={0.2 + 0.8 * k} flap={k > 0.4 ? 1 : 0} eyes={1} fly={k} />
      <g transform="translate(760 460)" opacity={fadeIn(t, d * 0.5, 0.5)}><path d="M -50,-20 H -20 L 30,-60 V 60 L -20,20 H -50 Z" fill="#9aa6c8" stroke={INK} strokeWidth={5} /><path d="M -70,-70 L 70,70" stroke="#ff4a4a" strokeWidth={9} strokeLinecap="round" /><Txt x={0} y={130} s={44} c="#fff3df">NO SOUND</Txt></g>
    </Night>
  );
};
const newspaper: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#16110c" /><Glow x={1200} y={560} r={700} k="O" o={0.2} />
    {[["CREATURE SEEN?", -8, 960, 640], ["RED EYES AT THE TNT AREA", 5, 1260, 560], ["THE MOTHMAN", -2, 1140, 520]].map(([h, r, x, y], i) => <g key={h as string} transform={`scale(${pop(t, 0.2 + i * 0.5, 0.35)})`} style={{ transformOrigin: `${x}px ${y}px` }}><Paper x={x as number} y={y as number} w={560} h={380} rot={r as number}><Txt x={0} y={-90} s={i === 2 ? 76 : 50} c="#1a1d2b" stroke={0} w={700}>{h as string}</Txt>{[-30, 10, 50, 90, 130].map((yy) => <path key={yy} d={`M -230,${yy} H 230`} stroke="#8a7a60" strokeWidth={5} opacity={0.6} />)}<rect x={-230} y={-40} width={140} height={90} fill="#8a8470" opacity={0.6} /></Paper></g>)}
    <g transform={`translate(1690 720) scale(${pop(t, 1.8, 0.35)})`}><path d="M 0,-80 L 66,-30 L 40,60 L -40,60 L -66,-30 Z" fill="#c8d0dc" stroke={INK} strokeWidth={6} /><Txt x={0} y={16} s={32} c="#1a2a5a" stroke={0}>POLICE</Txt></g>
  </g>
);

/* ============================ SECTION 2 — THE SILVER BRIDGE ============================ */
const dateCard: React.FC<SP> = ({ t, d, f }) => (
  <NightShore f={f} top={<g transform={`translate(1200 470) rotate(-3) scale(${pop(t, 0.3, 0.5)})`}><Paper x={0} y={0} w={440} h={500}><rect x={-220} y={-250} width={440} height={110} fill="#b3202a" stroke={INK} strokeWidth={5} /><Txt x={0} y={-168} s={64} c="#fff3df" stroke={0} sp={6}>DECEMBER</Txt><Txt x={0} y={90} s={260} c="#1a1d2b" stroke={0}>15</Txt><Txt x={0} y={190} s={90} c="#b3202a" stroke={0}>1967</Txt></Paper></g>}>
    <g opacity={0.5}><Bridge x={1200} y={740} s={1.0} f={f} k={0} move /></g>
    <rect width={W} height={H} fill="#000" opacity={0.3} />
  </NightShore>
);
const bridgeIntact: React.FC<SP> = ({ t, d, f }) => (
  <NightShore f={f}>
    <Bridge x={1220} y={740} s={1.15} f={f} k={0} move />
    <g opacity={fadeIn(t, 0.4)}><Txt x={760} y={850} s={36} c="#ffd23f" stroke={0.2}>POINT PLEASANT, W.VA.</Txt><Txt x={1700} y={850} s={36} c="#9fc4ff" stroke={0.2}>GALLIPOLIS, OHIO</Txt></g>
    <Badge x={1220} y={300} t={t} at={0.6} w={620}>THE SILVER BRIDGE</Badge>
  </NightShore>
);
const collapse: React.FC<SP> = ({ t, d, f }) => {
  const k = clamp((t - d * 0.32) / (d * 0.5));
  return (
    <NightShore f={f}>
      <g transform={`translate(${Shake(t, d * 0.35, 12)} ${Shake(t, d * 0.35, 6)})`}><Bridge x={1230} y={740} s={0.95} f={f} k={k} move={false} /></g>
      <g opacity={1 - clamp(k * 4)}><g transform="translate(1220 300)"><rect x={-210} y={-56} width={420} height={96} rx={10} fill="#10131f" stroke="#ffd23f" strokeWidth={6} /><Txt x={0} y={22} s={56} c="#ffd23f">JUST AFTER 5 PM</Txt></g></g>
      {k > 0.2 && <rect width={W} height={H} fill="#fff" opacity={Math.max(0, 0.35 - (k - 0.2) * 1.4)} />}
    </NightShore>
  );
};
const fortySix: React.FC<SP> = ({ t, d, f }) => {
  const n = Math.min(46, Math.floor(t * 9));
  return (
    <NightShore f={f}>
      <g opacity={0.25}><Bridge x={1220} y={740} s={1.0} f={f} k={1} move={false} /></g>
      <rect width={W} height={H} fill="#04060f" opacity={0.7} />
      <g transform="translate(1220 600)">{Array.from({ length: 46 }, (_, i) => { const c = i % 10, r = Math.floor(i / 10), on = i < n; return <g key={i} transform={`translate(${-315 + c * 70} ${-90 + r * 80})`} opacity={on ? 1 : 0.15}><Glow x={0} y={-6} r={36} k="Y" o={on ? 0.6 + 0.2 * Math.sin(f / 5 + i) : 0} /><path d="M -7,0 L -7,-18 Q 0,-34 7,-18 L 7,0 Z" fill={on ? "#ffd27a" : "#3a3a4a"} stroke={INK} strokeWidth={2.5} /><rect x={-11} y={0} width={22} height={18} fill="#e8e0d0" stroke={INK} strokeWidth={3} /></g>; })}</g>
      <g transform={`translate(1220 390) scale(${pop(t, 0.2, 0.4)})`}><Txt x={0} y={0} s={140} c="#fff3df">{String(n)}</Txt></g>
    </NightShore>
  );
};
const twoEvents: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#0a0c14" />
    <g transform={`translate(860 560) scale(${pop(t, 0.2, 0.4)})`}><rect x={-230} y={-250} width={460} height={500} rx={20} fill="#05060c" stroke="#ff3b3b" strokeWidth={6} /><Eyes x={0} y={-30} s={1.1} f={f} gap={64} /><Txt x={0} y={190} s={44} c="#fff3df" stroke={0}>SIGHTINGS</Txt></g>
    <g transform={`translate(1560 560) scale(${pop(t, 0.8, 0.4)})`}><rect x={-230} y={-250} width={460} height={500} rx={20} fill="#0a1226" stroke="#6a86b0" strokeWidth={6} /><g transform="translate(0 100) scale(0.34)"><Bridge x={0} y={0} f={f} k={0.7} move={false} /></g><Txt x={0} y={190} s={44} c="#fff3df" stroke={0}>THE COLLAPSE</Txt></g>
    <g opacity={fadeIn(t, 1.4)}><path d="M 1130,560 H 1290" stroke="#ffd23f" strokeWidth={8} strokeDasharray="14 10" strokeDashoffset={-f} /><Txt x={1210} y={520} s={90} c="#ffd23f">?</Txt></g>
  </g>
);
const warningCause: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#0a0c14" /><Cards items={["A WARNING?", "A CAUSE?"]} t={t} d={d} c="#ff6a5a" y={560} x0={940} />
    <g opacity={fadeIn(t, d * 0.5)}><Txt x={940} y={600} s={42} c="#9aa6c8" stroke={0}>BEFORE THE FALL…</Txt><Txt x={1460} y={600} s={42} c="#9aa6c8" stroke={0}>…OR BEHIND IT?</Txt></g>
  </g>
);
const investigators: React.FC<SP> = ({ t, d, f }) => {
  const lx = 1100 + Math.sin(f / 40) * 80, ly = 560 + Math.cos(f / 33) * 30;
  return (
    <g><Dark c="#10141f" />
      <Paper x={1200} y={560} w={760} h={560} rot={-2}><Txt x={0} y={-220} s={54} c="#1a1d2b" stroke={0} sp={3}>INVESTIGATION REPORT</Txt>{[-160, -110, -60, 90, 140, 190].map((yy) => <path key={yy} d={`M -320,${yy} H 320`} stroke="#8a7a60" strokeWidth={5} opacity={0.6} />)}<g transform="translate(0 20) scale(0.4)"><Bridge x={0} y={0} f={f} k={0} move={false} /></g></Paper>
      <Lens x={lx} y={ly} r={110} f={f} />
      <Stamp x={1620} y={760} t={t} at={d * 0.6} c="#4be08a" rot={6} s={54} w={400}>OFFICIAL</Stamp>
    </g>
  );
};
const Eyebars: React.FC<{ f: number; k: number }> = ({ f, k }) => (
  <g><MDefs />
    {[0, 1, 2, 3, 4].map((i) => { const xc = i * 330 - 660; return <g key={i}>
      <rect x={xc - 190} y={-62} width={380} height={124} rx={56} fill="url(#mMetal)" stroke={INK} strokeWidth={7} />
      <circle cx={xc - 140} cy={0} r={36} fill="#10131f" stroke={INK} strokeWidth={5} /><circle cx={xc + 140} cy={0} r={36} fill="#10131f" stroke={INK} strokeWidth={5} />
      <rect x={xc - 100} y={-40} width={200} height={14} rx={6} fill="#fff" opacity={0.25} /></g>; })}
    {[0, 1, 2, 3].map((i) => <circle key={i} cx={i * 330 - 495} cy={0} r={28} fill="#c8d0dc" stroke={INK} strokeWidth={5} />)}
    <g transform="translate(-495 0)"><Glow x={0} y={0} r={140 * k} k="R" o={0.6 * k} /><path d="M 20,-62 l 10,18 l -16,10 l 14,16 l -12,18 l 10,20" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k} stroke="#ff4a3a" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>
  </g>
);
const eyebar: React.FC<SP> = ({ t, d, f }) => {
  const k = ease(clamp((t - 0.6) / (d * 0.6)));
  return (
    <g><Dark c="#0c1018" /><Glow x={1200} y={560} r={800} k="B" o={0.15} />
      <g transform={`translate(1240 560) scale(${0.78 + 0.06 * k})`}><Eyebars f={f} k={k} /></g>
      <g opacity={fadeIn(t, 1.0)}><Badge x={1200} y={300} t={t} at={1.0} w={640}>ONE SMALL FLAW</Badge></g>
      <g opacity={k}><path d="M 1000,400 L 860,520" stroke="#ff6a5a" strokeWidth={5} /><Txt x={1000} y={760} s={40} c="#ff9a8a">THE CRACK GREW</Txt></g>
    </g>
  );
};
const storyLocked: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#10100e" /><Glow x={1200} y={560} r={700} k="O" o={0.15} />
    <g transform={`translate(0 0)`}><Paper x={900} y={600} w={520} h={360} rot={-6}><Txt x={0} y={-60} s={70} c="#1a1d2b" stroke={0}>THE MOTHMAN</Txt>{[-10, 30, 70, 110].map((yy) => <path key={yy} d={`M -210,${yy} H 210`} stroke="#8a7a60" strokeWidth={5} opacity={0.6} />)}</Paper></g>
    <g transform="translate(1700 540)"><Eyes x={0} y={-60} s={0.7} f={f} gap={60} /></g>
    <Lock x={1380} y={680} s={1.6} k={ease(clamp((t - d * 0.4) / 0.4))} />
    <TopTitle t={t} at={d * 0.3} s={72} c="#ffd27a">THE STORY STUCK</TopTitle>
    {t > d * 0.4 + 0.35 && <rect width={W} height={H} fill="#fff" opacity={Math.max(0, 0.3 - (t - d * 0.4 - 0.35) * 1.5)} />}
  </g>
);

/* ============================ SECTION 3 — JOHN KEEL ============================ */
const keelDesk: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#14100c" /><Glow x={1100} y={480} r={620} k="O" o={0.32} />
    <rect x={560} y={820} width={1400} height={30} fill="#3a2a1c" stroke={INK} strokeWidth={5} /><rect x={560} y={850} width={1400} height={300} fill="#2a1e14" />
    <Person x={1060} y={830} s={1.8} f={f} shirt="#6a5a4a" pants="#2a2a30" />
    <Typewriter x={1360} y={820} s={1.15} f={f} paper={<g>{[-90, -60, -30, 0].map((yy) => <path key={yy} d={`M -90,${yy} H ${-90 + 60 + ((f * 1.4 + yy) % 60)}`} stroke="#3a3a40" strokeWidth={5} />)}</g>} />
    <g transform="translate(1640 600)"><path d="M 0,0 V 160" stroke="#8a7a60" strokeWidth={8} /><path d="M -60,0 L -30,-80 H 30 L 60,0 Z" fill="#e0b040" stroke={INK} strokeWidth={5} /></g>
    <Badge x={1300} y={300} t={t} at={0.6} w={520}>JOHN KEEL</Badge>
  </g>
);
const interviews: React.FC<SP> = ({ t, d, f }) => (
  <g><MDefs /><rect width={W} height={H} fill="url(#mDusk)" /><Town x={1300} y={780} s={0.9} f={f} lit={0.4} /><rect x={0} y={780} width={W} height={300} fill="#1a1410" />
    <Person x={1000} y={960} s={1.9} f={f} shirt="#6a5a4a" pants="#2a2a30" look={3} />
    <g transform="translate(1100 800) rotate(-8)"><rect x={-40} y={-50} width={80} height={100} fill="#f4ead2" stroke={INK} strokeWidth={4} />{[-30, -10, 10, 30].map((yy) => <path key={yy} d={`M -28,${yy} H ${-28 + 20 + ((f + yy) % 30)}`} stroke="#3a3a40" strokeWidth={3} />)}</g>
    <Person x={1500} y={970} s={1.9} f={f} flip shirt="#3a6a5a" pants="#22252f" look={-3} />
    <g transform={`translate(1500 580) scale(${pop(t, 0.8, 0.35)})`}><path d="M -130,-50 H 130 Q 150,-50 150,-30 V 20 Q 150,40 130,40 H 20 L 0,74 L -10,40 H -130 Q -150,40 -150,20 V -30 Q -150,-50 -130,-50 Z" fill="#fff3df" stroke={INK} strokeWidth={5} /><Txt x={0} y={10} s={40} c="#1a1d2b" stroke={0}>RED EYES…</Txt></g>
  </g>
);
const bookMix: React.FC<SP> = ({ t, d, f }) => {
  const orbit = (i: number) => { const a = f / 50 + (i * 6.283) / 3; return [Math.cos(a) * 480, Math.sin(a) * 120]; };
  const icons = [<g key="u"><UFO x={0} y={0} s={0.35} f={f} hover={0} /></g>, <g key="p"><Phone x={0} y={20} s={0.3} f={f} ring /></g>, <g key="m"><path d="M -60,-20 H 60 L 40,-60 H -40 Z" fill="#0a0a10" stroke="#9aa6c8" strokeWidth={4} /><rect x={-70} y={-24} width={140} height={14} fill="#0a0a10" stroke="#9aa6c8" strokeWidth={4} /><path d="M -46,10 H -6 M 6,10 H 46" stroke="#ffd23f" strokeWidth={12} strokeLinecap="round" /></g>];
  return (
    <g><Dark c="#0c0a14" /><Glow x={1200} y={540} r={620} k="R" o={0.2} />
      <g transform={`translate(1200 560) rotate(-3) scale(${pop(t, 0.2, 0.5)})`}><rect x={-190} y={-250} width={380} height={500} rx={10} fill="#1a1020" stroke={INK} strokeWidth={7} /><rect x={-190} y={-250} width={36} height={500} fill="#10081a" /><Eyes x={10} y={-80} s={0.9} f={f} gap={50} blink={false} /><Txt x={10} y={70} s={52} c="#fff3df" stroke={0.1}>THE MOTHMAN</Txt><Txt x={10} y={126} s={52} c="#ff6a5a" stroke={0.1}>PROPHECIES</Txt><Txt x={10} y={200} s={30} c="#c8b8d8" stroke={0}>JOHN KEEL · 1975</Txt></g>
      {icons.map((ic, i) => { const [ox, oy] = orbit(i); const z = Math.sin(f / 50 + (i * 6.283) / 3); return <g key={i} transform={`translate(${1200 + ox} ${560 + oy - 20}) scale(${(0.9 + 0.3 * z) * pop(t, 0.8 + i * 0.5, 0.35)})`} opacity={0.6 + 0.4 * z}>{ic}</g>; })}
      <Txt x={1200} y={290} s={44} c="#9aa6c8" stroke={0}>UFOs · STRANGE CALLS · MEN IN DARK SUITS</Txt>
    </g>
  );
};
const noAnswer: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#0a0a12" />{Array.from({ length: 12 }, (_, i) => { const a = i * 0.5 + f / 60, rr = 180 + (i % 4) * 90; return <g key={i} transform={`translate(${1200 + Math.cos(a) * rr * 1.5} ${560 + Math.sin(a) * rr * 0.8}) rotate(${Math.sin(f / 20 + i) * 20})`} opacity={0.2 + 0.4 * ((i % 3) / 3)}><Txt x={0} y={0} s={90 + (i % 3) * 40} c="#9aa6c8" stroke={0}>?</Txt></g>; })}
    <Stamp x={1200} y={560} t={t} at={0.3} c="#ffd23f" rot={-6} s={84} w={780}>NO CLEAN ANSWER</Stamp>
  </g>
);
const superspectral: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#05081a" /><Stars f={f} n={100} h={1000} seed={19} />
    <Rift x={1250} y={560} s={1.1} f={f} open={ease(clamp(t / 1.0))} />
    <g transform="translate(820 880)"><Person x={0} y={0} s={1.6} f={f} shirt="#3a4a6a" pants="#2a2f45" look={3} /></g>
    <Txt x={1250} y={250} s={48} c="#9fe8ff" o={fadeIn(t, d * 0.4)}>IN AND OUT OF OUR REALITY</Txt>
    <g opacity={fadeIn(t, d * 0.55)} transform="translate(1250 790)"><Txt x={0} y={0} s={40} c="#cfe2ff" stroke={0}>"SUPERSPECTRAL"</Txt></g>
  </g>
);
const captivated: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#12100c" /><Glow x={1200} y={600} r={620} k="Y" o={0.25} />
    <g transform="translate(1200 640)"><path d="M -300,-160 Q -150,-210 0,-160 Q 150,-210 300,-160 V 180 Q 150,130 0,180 Q -150,130 -300,180 Z" fill="#e6d8a8" stroke={INK} strokeWidth={7} /><path d="M 0,-160 V 180" stroke={INK} strokeWidth={5} />{[-100, -50, 0, 50, 100].map((yy) => <g key={yy}><path d={`M -260,${yy} H -40`} stroke="#6a5a40" strokeWidth={5} opacity={0.6} /><path d={`M 40,${yy} H 260`} stroke="#6a5a40" strokeWidth={5} opacity={0.6} /></g>)}</g>
    <Sparks x={1200} y={560} f={f} n={40} c="#ffe27a" spread={420} rise={420} /><Caption2 x={1200} y={300} s={80} c="#ffd27a" t={t} at={0.2}>CAPTIVATED</Caption2>
  </g>
);
const writerFun: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#14100c" /><Glow x={1200} y={560} r={600} k="O" o={0.25} />
    <Typewriter x={1200} y={760} s={1.5} f={f} paper={<g><circle cx={0} cy={-60} r={30} fill="none" stroke="#3a3a40" strokeWidth={5} /><path d="M -14,-66 h 8 M 8,-66 h 8 M -14,-46 Q 0,-34 14,-46" stroke="#3a3a40" strokeWidth={5} fill="none" /><path d="M -40,-100 L -20,-80 M 40,-100 L 20,-80" stroke="#3a3a40" strokeWidth={5} /></g>} />
    <g transform={`translate(1560 400) scale(${pop(t, 0.8, 0.4)})`}><Txt x={0} y={0} s={130} c="#ffd23f">?</Txt></g>
    <Caption2 x={1000} y={300} s={66} c="#fff3df" t={t} at={0.4}>A WRITER HAVING FUN?</Caption2>
  </g>
);

/* ============================ SECTION 4 — THE LOCAL LEGEND ============================ */
const legendTitle: React.FC<SP> = ({ t, d, f }) => (
  <Night f={f} road="none" fog={1.2} sky="mSky" top={<Caption2 x={1200} y={320} s={110} c="#fff3df" t={t} at={0.3}>THE LOCAL LEGEND</Caption2>}>
    <g opacity={0.5}>{Array.from({ length: 9 }, (_, i) => <ellipse key={i} cx={((i * 380 + f * 0.8) % 2400) - 200} cy={880 + (i % 3) * 40} rx={420} ry={50} fill="#bcd0ff" opacity={0.1} />)}</g>
  </Night>
);
const fortRandolph: React.FC<SP> = ({ t, d, f }) => (
  <Night f={f} road="none" fog={1.0}>
    <Palisade x={1260} y={900} f={f} />
    <Torch x={820} y={780} f={f} s={1.2} /><Torch x={1700} y={780} f={f + 8} s={1.2} />
    <Sparks x={1260} y={760} f={f} n={20} c="#ffb15a" spread={600} rise={300} />
    <Badge x={1260} y={300} t={t} at={0.8} w={720}>FORT RANDOLPH · 1777</Badge>
  </Night>
);
const folkloreStamp: React.FC<SP> = ({ t, d, f }) => (
  <Night f={f} road="none" fog={1.2} dim={0.2}>
    <Palisade x={1260} y={900} f={f} />
    <g opacity={0.35}>{Array.from({ length: 6 }, (_, i) => <ellipse key={i} cx={760 + i * 200 + Math.sin(f / 30 + i) * 40} cy={760 + Math.sin(f / 20 + i) * 20} rx={160} ry={60} fill="#9fe8c0" opacity={0.18} />)}</g>
    <Stamp x={1260} y={470} t={t} at={0.4} c="#ffd23f" rot={-6} s={96} w={620}>FOLKLORE</Stamp>
    <Stamp x={1260} y={640} t={t} at={d * 0.45} c="#9aa6c8" rot={3} s={56} w={900}>NOT DOCUMENTED HISTORY</Stamp>
  </Night>
);

/* ============================ SECTION 5 — THE EXPLANATIONS ============================ */
const seeingQ: React.FC<SP> = ({ t, d, f }) => (
  <Night f={f} road="persp" speed={0.6} fog={1.0} top={<TopTitle t={t} at={0.3} s={80}>WHAT WERE THEY SEEING?</TopTitle>}>
    <g opacity={0.8}><path d="M 1100,640 L 1000,780 L 1200,780 Z" fill="#05060a" opacity={0.6} /><g transform={`translate(1500 ${760 + Math.sin(f / 20) * 6})`}><Txt x={0} y={0} s={260} c="#9aa6c8" o={0.5 + 0.3 * Math.sin(f / 15)}>?</Txt></g></g>
    <Eyes x={1260} y={720} s={0.4} f={f} gap={50} o={0.5 + 0.5 * Math.abs(Math.sin(f / 40))} />
  </Night>
);
const groundedTitle: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#0a0e1a" /><Glow x={1200} y={540} r={700} k="C" o={0.12} />
    <Lens x={1000} y={560} r={150} f={f} />
    <TopTitle t={t} at={0.2} s={76} c="#9fe8ff">GROUNDED EXPLANATIONS</TopTitle>
    {["BIRDS", "OWLS", "FOG", "SHADOWS"].map((w, i) => <g key={w} transform={`translate(${1500 + (i % 2) * 330 - 160} ${520 + Math.floor(i / 2) * 150}) scale(${pop(t, 0.8 + i * 0.5, 0.35)})`}><rect x={-140} y={-50} width={280} height={100} rx={16} fill="#10162a" stroke="#4a78d0" strokeWidth={5} /><Txt x={0} y={16} s={48} c="#fff3df" stroke={0}>{w}</Txt></g>)}
  </g>
);
const crane: React.FC<SP> = ({ t, d, f }) => (
  <Night f={f} road="flat" speed={0} fog={0.9}>
    <Car x={700} y={935} s={0.75} f={f} lights speed={0} glow={1.2} />
    <g transform={`translate(0 ${Math.sin(f / 20) * 4})`}><Crane x={1500} y={900} s={0.95} f={f} wing={0.6} /></g>
    <Glow x={1500} y={620} r={300} k="Y" o={0.18} />
    <Badge x={1500} y={300} t={t} at={0.8} w={640} c="#9fe8ff">SANDHILL CRANE?</Badge>
  </Night>
);
const owl: React.FC<SP> = ({ t, d, f }) => (
  <Night f={f} road="none" fog={0.6} back={null}>
    <path d="M 200,700 L 1300,520 L 1300,860 Z" fill="url(#coneG)" opacity={0.5} />
    <Owl x={1500} y={760} s={1.5} f={f} lit={fadeIn(t, 0.6, 0.6)} />
    <Badge x={1320} y={300} t={t} at={0.9} w={940} c="#ffb15a">GLOWING EYES · HEADLIGHTS</Badge>
  </Night>
);
const fogShadows: React.FC<SP> = ({ t, d, f }) => (
  <Night f={f} road="persp" speed={0.5} fog={2.4}>
    <g transform="translate(1500 830)"><path d="M 0,0 V -300 M 0,-200 L -110,-320 M 0,-230 L 120,-360 M 0,-160 L -90,-250 M 0,-260 L 70,-390" stroke="#05060a" strokeWidth={22} strokeLinecap="round" /></g>
    {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={((i * 600 + f * (1 + i * 0.4)) % 2800) - 400} cy={800 + (i % 2) * 90} rx={700} ry={70} fill="#b8c8f0" opacity={0.12} />)}
    <g opacity={0.5 + 0.5 * Math.abs(Math.sin(f / 18))}><circle cx={1440} cy={540} r={9} fill="#ff4a3a" /><circle cx={1490} cy={536} r={9} fill="#ff4a3a" /></g>
    <Caption2 x={1200} y={330} s={72} c="#fff3df" t={t} at={0.3}>SHADOWS AND FOG</Caption2>
  </Night>
);
const rattledTown: React.FC<SP> = ({ t, d, f }) => {
  const k = ease(clamp((t - d * 0.3) / (d * 0.5)));
  return (
    <Night f={f} road="flat" speed={0} fog={0.9}>
      <Car x={700} y={935} s={0.75} f={f} lights speed={0} glow={1.1} />
      <g opacity={1 - k}><path d="M 1500,930 V 650 M 1400,700 H 1600" stroke="#05060a" strokeWidth={22} strokeLinecap="round" /><rect x={1440} y={640} width={120} height={60} fill="#10131f" stroke="#4a5068" strokeWidth={4} /></g>
      <g opacity={k}><Moth x={1500} y={940} s={0.95} f={f} wing={0.15 + 0.4 * k} eyes={k} /></g>
      <TopTitle t={t} at={0.4} s={72} c="#ff9a8a">FEAR FILLS IN THE GAPS</TopTitle>
    </Night>
  );
};
const reportsChart: React.FC<SP> = ({ t, d, f }) => {
  const k = ease(clamp((t - 0.4) / (d * 0.7)));
  const pts: [number, number][] = [[0, 0.05], [0.15, 0.25], [0.3, 0.55], [0.45, 0.85], [0.58, 1.0], [0.62, 0.6], [0.72, 0.3], [0.85, 0.15], [1, 0.1]];
  const X = (u: number) => 720 + u * 1000, Y = (v: number) => 840 - v * 440;
  const pathD = pts.map((p, i) => `${i ? "L" : "M"} ${X(p[0])},${Y(p[1])}`).join(" ");
  return (
    <g><Dark c="#0a0e1a" />
      <path d="M 720,400 V 840 H 1760" stroke="#6a7288" strokeWidth={5} fill="none" /><path d={pathD} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k} stroke="#ff6a5a" strokeWidth={10} fill="none" strokeLinejoin="round" strokeLinecap="round" />
      <g opacity={fadeIn(t, d * 0.5)}><path d={`M ${X(0.6)},380 V 840`} stroke="#ffd23f" strokeWidth={5} strokeDasharray="14 10" /><Txt x={X(0.6)} y={350} s={38} c="#ffd23f">DEC. 15, 1967</Txt></g>
      <Txt x={720} y={880} s={32} a="start" c="#9aa6c8" stroke={0}>1966</Txt><Txt x={1760} y={880} s={32} a="end" c="#9aa6c8" stroke={0}>1968</Txt><Txt x={700} y={400} s={32} a="end" c="#9aa6c8" stroke={0}>REPORTS</Txt>
      <Txt x={1240} y={940} s={30} c="#6a7288" stroke={0}>ILLUSTRATIVE, NOT EXACT COUNTS</Txt>
    </g>
  );
};

/* ============================ SECTION 6 — THE ENDING ============================ */
const festival: React.FC<SP> = ({ t, d, f }) => (
  <g><MDefs /><rect width={W} height={H} fill="url(#mDusk)" /><Glow x={1500} y={700} r={500} k="O" o={0.4} />
    <Town x={1300} y={780} s={0.85} f={f} lit={0.9} /><rect x={0} y={780} width={W} height={300} fill="#1a1420" />
    <Banner x={1260} y={300} w={820} f={f}>MOTHMAN FESTIVAL</Banner>
    {Array.from({ length: 16 }, (_, i) => <g key={i}><Glow x={560 + i * 90} y={420 + Math.sin(i * 0.8) * 30 + 60} r={40} k="Y" o={0.6 + 0.3 * Math.sin(f / 8 + i)} /><circle cx={560 + i * 90} cy={420 + Math.sin(i * 0.8) * 30 + 60} r={8} fill="#ffe27a" /></g>)}
    {[760, 960, 1160, 1560].map((x, i) => <g key={x}><Person x={x} y={960 + (i % 2) * 14} s={1.5} f={f + i * 9} pose={i % 2 ? "walk" : "stand"} shirt={["#b83a3a", "#3a6ab8", "#3aa86a", "#e0a02a"][i]} pants="#2a2f45" /></g>)}
  </g>
);
const statueShot: React.FC<SP> = ({ t, d, f }) => (
  <g><MDefs /><rect width={W} height={H} fill="url(#mDusk)" /><Glow x={1200} y={600} r={620} k="R" o={0.18} /><Town x={1200} y={800} s={0.8} f={f} lit={0.8} /><rect x={0} y={800} width={W} height={300} fill="#1a1420" />
    <Statue x={1200} y={960} s={1.5} f={f} />
    <Badge x={1560} y={330} t={t} at={0.8} w={540}>UNVEILED 2003</Badge>
  </g>
);
const mirror: React.FC<SP> = ({ t, d, f }) => {
  const k = ease(clamp((t - d * 0.45) / (d * 0.5)));
  return (
    <g><MDefs /><rect width={W} height={H} fill="#030409" />
      <clipPath id="mirClip"><rect x={700} y={300} width={1000} height={320} rx={50} /></clipPath>
      <rect x={680} y={280} width={1040} height={360} rx={64} fill="#1a1d28" stroke={INK} strokeWidth={8} />
      <g clipPath="url(#mirClip)"><rect x={700} y={300} width={1000} height={320} fill="url(#mSky)" /><Stars f={f} n={40} h={0} seed={5} />
        <path d="M 1180,430 L 1220,430 L 1700,620 L 700,620 Z" fill="#10131e" />{Array.from({ length: 6 }, (_, i) => { const z = (((i / 6 + f / 150) % 1) + 1) % 1; const y = 430 + 190 * z * z; return <rect key={i} x={1200 - 3 - 12 * z * z} y={y} width={6 + 24 * z * z} height={4 + 22 * z * z} fill="#ffe27a" opacity={0.6} />; })}
        <g transform={`translate(1200 ${440}) scale(${0.25 + 0.5 * k})`} opacity={k}><Eyes x={0} y={0} s={1} f={f} gap={50} /></g>
        <ellipse cx={1200} cy={430} rx={420} ry={30} fill="#9fb4e0" opacity={0.1} /></g>
      <path d="M 1190,280 V 150" stroke="#2a2e3a" strokeWidth={26} />
      <path d="M 460,1100 Q 1200,780 1940,1100 Z" fill="#0a0b12" stroke={INK} strokeWidth={6} />
      <Caption2 x={1200} y={760} s={60} c="#9aa6c8" t={t} at={d * 0.2}>CHECKING THE MIRROR…</Caption2>
    </g>
  );
};
const outro: React.FC<SP> = ({ t, d, f }) => (
  <g>
    <Dark c="#0a0d16" /><Burst f={f} /><Glow x={960} y={480} r={800} k="R" o={0.45} />
    <g transform={`translate(960 210) scale(${pop(t, 0.3, 0.45)})`}><Txt x={0} y={0} s={120} c="#fff3df" sp={4}>ESCAPE ANOMALY</Txt><Txt x={0} y={92} s={70} c="#ff6a5a" sp={12}>STORIES</Txt></g>
  </g>
);
const bridgeNight: React.FC<SP> = ({ t, d, f }) => (
  <NightShore f={f}>
    <Bridge x={1240} y={760} s={1.1} f={f} k={0} move={false} />
    <g transform="translate(1570 520) scale(0.25)"><Moth x={0} y={0} f={f} wing={0.3} eyes={fadeIn(t, 0.6, 0.8)} /></g>
    <rect width={W} height={H} fill="#000" opacity={0.2} />
  </NightShore>
);
const endCard: React.FC<SP> = ({ t, d, f }) => (
  <Night f={f} road="persp" speed={0.4} fog={1.0} dim={0.15} top={<G>
    <g transform={`translate(1200 330) scale(${pop(t, 0.3, 0.5)})`}><Txt x={0} y={0} s={120} c="#fff3df">MOSTLY</Txt><Txt x={0} y={130} s={120} c="#ff6a5a">KIDDING…</Txt></g>
    <g opacity={fadeIn(t, Math.max(1.0, d - 5.2), 0.8)} transform="translate(1200 640)">
      <Txt x={0} y={0} s={30} c="#9aa6c8" w={500} sp={4}>BASED ON</Txt>
      <Txt x={0} y={42} s={34} c="#fff3df" w={500} stroke={0.25}>SILVER BRIDGE COLLAPSE RECORDS</Txt>
      <Txt x={0} y={84} s={34} c="#fff3df" w={500} stroke={0.25}>JOHN KEEL · THE MOTHMAN PROPHECIES (1975)</Txt>
    </g></G>}>
    <Eyes x={1100} y={720} s={0.35} f={f} gap={50} o={fadeIn(t, 1.0, 0.8) * (0.4 + 0.6 * Math.abs(Math.sin(f / 30)))} />
  </Night>
);

export const SCENES: Record<string, React.FC<any>> = {
  roadShape, wingsCar, redEyes, townTalk, brand, subscribe, titleCard,
  mapWV, tntDomes, mothSighting, witnessPins, creatureSheet, chase, silentLift, newspaper,
  dateCard, bridgeIntact, collapse, fortySix, twoEvents, warningCause, investigators, eyebar, storyLocked,
  keelDesk, interviews, bookMix, noAnswer, superspectral, captivated, writerFun,
  legendTitle, fortRandolph, folkloreStamp,
  seeingQ, groundedTitle, crane, owl, fogShadows, rattledTown, reportsChart,
  festival, statueShot, mirror, outro, bridgeNight, endCard,
};

/** at = [section, line] where the shot starts (it runs until the next shot starts). host: where the avatar sits. */
export type Shot = { id: string; at: [number, number]; host?: "corner" | "center"; tag?: { k: "DOCUMENTED" | "REPORTED" | "DISPUTED" | "ACCOUNT"; t: string }; tagAt?: number };
export const SHOTS: Shot[] = [
  { id: "roadShape", at: [0, 0] }, { id: "wingsCar", at: [0, 1] }, { id: "redEyes", at: [0, 2] }, { id: "townTalk", at: [0, 3], tag: { k: "DOCUMENTED", t: "POINT PLEASANT, 1966–67" } },
  { id: "brand", at: [0, 4], host: "center" }, { id: "subscribe", at: [0, 5], host: "center" }, { id: "titleCard", at: [0, 6] },
  { id: "mapWV", at: [1, 0], tag: { k: "DOCUMENTED", t: "POINT PLEASANT, WEST VIRGINIA" } }, { id: "tntDomes", at: [1, 1], tag: { k: "DOCUMENTED", t: "FORMER WWII MUNITIONS SITE" } },
  { id: "mothSighting", at: [1, 2], tag: { k: "ACCOUNT", t: "THEIR ACCOUNT, NOVEMBER 1966" } }, { id: "witnessPins", at: [1, 3], tag: { k: "REPORTED", t: "MORE WITNESS REPORTS FOLLOWED" } },
  { id: "creatureSheet", at: [1, 4], tag: { k: "REPORTED", t: "WITNESS DESCRIPTIONS VARY" } }, { id: "chase", at: [1, 5], tag: { k: "ACCOUNT", t: "WITNESS CLAIM" } },
  { id: "silentLift", at: [1, 6], tag: { k: "ACCOUNT", t: "WITNESS CLAIM" } }, { id: "newspaper", at: [1, 7], tag: { k: "DOCUMENTED", t: "THE NAME “MOTHMAN” STUCK" } },
  { id: "dateCard", at: [2, 0], tag: { k: "DOCUMENTED", t: "DECEMBER 15, 1967" } }, { id: "bridgeIntact", at: [2, 1], tag: { k: "DOCUMENTED", t: "SILVER BRIDGE · OHIO RIVER" } },
  { id: "collapse", at: [2, 2], tag: { k: "DOCUMENTED", t: "COLLAPSED DURING RUSH HOUR" } }, { id: "fortySix", at: [2, 3], tag: { k: "DOCUMENTED", t: "46 LIVES LOST" } },
  { id: "twoEvents", at: [2, 4] }, { id: "warningCause", at: [2, 5], tag: { k: "DISPUTED", t: "WHAT SOME RESIDENTS WONDERED" } },
  { id: "investigators", at: [2, 6], tag: { k: "DOCUMENTED", t: "OFFICIAL INVESTIGATION" } }, { id: "eyebar", at: [2, 7], tag: { k: "DOCUMENTED", t: "ONE EYEBAR · A SMALL FLAW" } }, { id: "storyLocked", at: [2, 8] },
  { id: "keelDesk", at: [3, 0], tag: { k: "DOCUMENTED", t: "WRITER JOHN KEEL" } }, { id: "interviews", at: [3, 1], tag: { k: "REPORTED", t: "KEEL TALKED TO WITNESSES IN TOWN" } },
  { id: "bookMix", at: [3, 2], tag: { k: "DOCUMENTED", t: "THE MOTHMAN PROPHECIES · 1975" } }, { id: "noAnswer", at: [3, 3] },
  { id: "superspectral", at: [3, 4], tag: { k: "DISPUTED", t: "KEEL'S IDEA, NOT PROVEN" } }, { id: "captivated", at: [3, 5] }, { id: "writerFun", at: [3, 6] },
  { id: "legendTitle", at: [4, 0], tag: { k: "DISPUTED", t: "LOCAL FOLKLORE" } }, { id: "fortRandolph", at: [4, 1], tag: { k: "DISPUTED", t: "LEGEND OF A 1777 CURSE" } },
  { id: "folkloreStamp", at: [4, 2], tag: { k: "DISPUTED", t: "FOLKLORE, NOT DOCUMENTED HISTORY" } },
  { id: "seeingQ", at: [5, 0] }, { id: "groundedTitle", at: [5, 1] }, { id: "crane", at: [5, 2], tag: { k: "DISPUTED", t: "ONE PROPOSED EXPLANATION" } },
  { id: "owl", at: [5, 3], tag: { k: "DISPUTED", t: "ONE PROPOSED EXPLANATION" } }, { id: "fogShadows", at: [5, 4], tag: { k: "DISPUTED", t: "ONE PROPOSED EXPLANATION" } },
  { id: "rattledTown", at: [5, 5] }, { id: "reportsChart", at: [5, 6], tag: { k: "REPORTED", t: "MOST REPORTS TAPERED OFF" } },
  { id: "festival", at: [6, 0] }, { id: "statueShot", at: [6, 1], tag: { k: "DOCUMENTED", t: "STATUE UNVEILED 2003" } }, { id: "mirror", at: [6, 2] },
  { id: "outro", at: [6, 3], host: "center" }, { id: "bridgeNight", at: [6, 5] }, { id: "endCard", at: [6, 6] },
];
