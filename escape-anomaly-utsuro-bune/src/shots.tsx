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

/* ============================ UTSURO-BUNE ART ============================ */
const DawnDefs: React.FC = () => (
  <defs>
    <linearGradient id="dawnG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1a1f45" /><stop offset="0.45" stopColor="#5a4a7a" /><stop offset="0.75" stopColor="#d9826a" /><stop offset="1" stopColor="#f6c38a" /></linearGradient>
    <linearGradient id="seaG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4a5a8a" /><stop offset="1" stopColor="#141c3a" /></linearGradient>
    <linearGradient id="sandG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b89a72" /><stop offset="1" stopColor="#6a5440" /></linearGradient>
    <linearGradient id="paperG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#efe0bd" /><stop offset="1" stopColor="#d8c39a" /></linearGradient>
    <radialGradient id="domeG" cx="0.4" cy="0.35"><stop offset="0" stopColor="#e8f4ff" stopOpacity={0.9} /><stop offset="1" stopColor="#7a9ac8" stopOpacity={0.75} /></radialGradient>
  </defs>
);
const Sea: React.FC<{ f: number; y0?: number; y1?: number; sunX?: number }> = ({ f, y0 = 520, y1 = 840, sunX = 1480 }) => {
  const r = rand(31);
  return (
    <g>
      <rect x={-100} y={y0} width={W + 200} height={y1 - y0} fill="url(#seaG)" />
      {Array.from({ length: 46 }, (_, i) => { const y = y0 + 6 + Math.pow(r(), 1.4) * (y1 - y0 - 10), x = r() * W, w = 40 + r() * 140 * (1 + (y - y0) / 200); const dx = Math.sin((f + i * 13) / 26) * 18;
        return <path key={i} d={`M ${x + dx},${y} q ${w / 2},-6 ${w},0`} stroke="#c8d6f0" strokeWidth={2 + (y - y0) / 120} fill="none" opacity={0.15 + 0.25 * (0.5 + 0.5 * Math.sin((f + i * 7) / 15))} strokeLinecap="round" />; })}
      {Array.from({ length: 10 }, (_, i) => <ellipse key={i} cx={sunX + Math.sin((f + i * 9) / 20) * 20} cy={y0 + 12 + i * 20} rx={80 - i * 6} ry={4} fill="#ffd7a0" opacity={0.6 - i * 0.05} />)}
    </g>
  );
};
const Kasa: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M -42,-150 L 0,-196 L 42,-150 Q 0,-142 -42,-150 Z" fill="#d8b46a" stroke={INK} strokeWidth={3.5} /><path d="M -20,-168 L 0,-190 M 20,-168 L 0,-190 M 0,-150 L 0,-190" stroke="#a8843a" strokeWidth={1.5} /></g>
);
const Villager: React.FC<{ x: number; y: number; s?: number; f: number; c?: string; flip?: boolean; look?: number; hat?: boolean; pose?: "stand" | "walk" }> = ({ x, y, s = 1, f, c = "#2a3a6a", flip, look = 0, hat = true, pose = "stand" }) => (
  <g>
    <Person x={x} y={y} s={s} f={f} shirt={c} pants="#3a3428" flip={flip} look={look} pose={pose} />
    <path d={`M ${x - 19 * s},${y - 96 * s} L ${x + 19 * s},${y - 120 * s}`} stroke="#d8c8a0" strokeWidth={5 * s} opacity={0.8} />
    {hat && <Kasa x={x} y={y} s={s} />}
  </g>
);
const Thatch: React.FC<{ x: number; y: number; s?: number; lit?: boolean; f?: number }> = ({ x, y, s = 1, lit = true, f = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-110} y={-90} width={220} height={90} fill="#5a4630" stroke={INK} strokeWidth={5} />
    {[-80, -40, 0, 40, 80].map((xx) => <path key={xx} d={`M ${xx},-90 V 0`} stroke="#3a2c1c" strokeWidth={3} />)}
    <rect x={-30} y={-62} width={56} height={40} fill={lit ? "#ffcf7a" : "#2a2218"} stroke={INK} strokeWidth={3} />{lit && <Glow x={0} y={-42} r={70 + Math.sin(f / 9) * 4} k="O" o={0.5} />}
    <path d="M -150,-84 L 0,-200 L 150,-84 Z" fill="#a8885a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M ${-130 + i * 32},${-88} l ${12 - i * 3},-20`} stroke="#7a6040" strokeWidth={2} />)}
    <path d="M -40,-200 L 40,-200 L 30,-214 L -30,-214 Z" fill="#6a5434" stroke={INK} strokeWidth={4} />
  </g>
);
const BlackPine: React.FC<{ x: number; y: number; s?: number; flip?: boolean; f?: number }> = ({ x, y, s = 1, flip, f = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s}) skewX(${Math.sin(f / 50) * 1})`}>
    <path d="M 0,0 C -10,-80 30,-140 10,-220 C 0,-260 40,-300 70,-320" stroke="#2a1c14" strokeWidth={22} fill="none" strokeLinecap="round" />
    <path d="M 14,-180 C 50,-190 80,-210 120,-200" stroke="#2a1c14" strokeWidth={12} fill="none" strokeLinecap="round" />
    {[[70, -330, 90], [130, -205, 70], [-10, -250, 60], [30, -290, 55]].map(([cx, cy, r], i) => <ellipse key={i} cx={cx} cy={cy} rx={r} ry={r * 0.38} fill="#1c2c24" stroke={INK} strokeWidth={4} />)}
  </g>
);
/** dawn coast of Hitachi: sky, mountains, sea, beach, village */
const Coast: React.FC<{ f: number; village?: boolean; children?: React.ReactNode; front?: React.ReactNode; top?: React.ReactNode; dim?: number; night?: boolean }> = ({ f, village = true, children, front, top, dim = 0, night = false }) => (
  <g>
    <DawnDefs />
    <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={night ? "url(#skyN)" : "url(#dawnG)"} />
    {night ? <Stars f={f} n={120} h={460} /> : <g><Glow x={1480} y={520} r={420} k="O" o={0.55} /><circle cx={1480} cy={520} r={70} fill="#ffe1a8" /></g>}
    <Clouds f={f} y={80} o={night ? 1 : 0.55} />
    <path d="M -100,520 L 120,420 L 260,470 L 420,380 L 560,450 L 700,410 L 860,520 Z" fill={night ? "#0c1230" : "#4a3a62"} opacity={0.9} />
    <Sea f={f} sunX={night ? 1530 : 1480} />
    <path d="M -100,840 Q 500,800 1000,820 T 2020,800 L 2020,1200 L -100,1200 Z" fill="url(#sandG)" />
    <path d="M -100,842 Q 500,802 1000,822 T 2020,802" stroke="#f4ecdc" strokeWidth={4 + 2 * Math.sin(f / 14)} fill="none" opacity={0.7} />
    {village && <g><BlackPine x={330} y={850} s={1.1} f={f} /><Thatch x={170} y={880} s={0.9} f={f} lit={night} /><BlackPine x={1860} y={860} s={1.0} flip f={f} /></g>}
    {children}
    {front}
    {dim > 0 && <rect x={0} y={0} width={W} height={H} fill="#000" opacity={dim} />}
    {top}
  </g>
);
/** the utsuro-bune: round, glass-windowed upper half, iron-plated lower half */
const Vessel: React.FC<{ x: number; y: number; s?: number; f: number; woman?: number; bob?: number; glow?: number; symbols?: boolean }> = ({ x, y, s = 1, f, woman = 0, bob = 1, glow = 0.6, symbols = false }) => {
  const b = Math.sin(f / 20) * 8 * bob, rk = Math.sin(f / 26) * 2 * bob;
  return (
    <g transform={`translate(${x} ${y + b}) scale(${s}) rotate(${rk})`}>
      <Glow x={0} y={-40} r={360} k="C" o={0.28 * glow} />
      <path d="M -270,0 Q -250,150 0,160 Q 250,150 270,0 Z" fill="#3a3c44" stroke={INK} strokeWidth={8} />
      {[-200, -120, -40, 40, 120, 200].map((px, i) => <path key={i} d={`M ${px},4 Q ${px * 0.9},${110 - Math.abs(px) * 0.25} ${px * 0.8},${150 - Math.abs(px) * 0.3}`} stroke="#22242a" strokeWidth={4} fill="none" />)}
      {Array.from({ length: 16 }, (_, i) => { const a = Math.PI * (0.06 + i * 0.058); return <circle key={i} cx={-Math.cos(a) * 250} cy={Math.sin(a) * 120 + 10} r={4} fill="#8a8c94" />; })}
      <path d="M -200,70 Q 0,110 200,70" stroke="#6a6c74" strokeWidth={3} fill="none" opacity={0.6} />
      <rect x={-284} y={-26} width={568} height={34} rx={10} fill="#7a5a36" stroke={INK} strokeWidth={6} />
      {[-240, -160, -80, 0, 80, 160, 240].map((px) => <path key={px} d={`M ${px},-26 v 34`} stroke="#4a3420" strokeWidth={3} />)}
      <path d="M -240,-26 Q -230,-190 0,-196 Q 230,-190 240,-26 Z" fill="url(#domeG)" stroke={INK} strokeWidth={7} />
      {woman > 0 && <g opacity={woman}><Glow x={0} y={-80} r={150} k="Y" o={0.4} /><Woman x={0} y={-30} s={0.62} f={f} box={false} sil /></g>}
      {symbols && <g opacity={0.8}>{[-150, -90, 90, 150].map((px, i) => <g key={px} transform={`translate(${px} ${-70 - (i % 2) * 30}) scale(0.5)`}><Glyph k={i} c="#5a2a1a" /></g>)}</g>}
      {[-170, -110, -50, 10, 70, 130].map((px, i) => <path key={i} d={`M ${px + 30},-30 L ${px + 30},${-170 + Math.abs(px + 30) * 0.12}`} stroke="#3a4a6a" strokeWidth={6} />)}
      <path d="M -232,-100 Q 0,-122 232,-100" stroke="#3a4a6a" strokeWidth={6} fill="none" />
      <path d="M -150,-160 Q -80,-190 20,-188" stroke="#ffffff" strokeWidth={10} fill="none" opacity={0.55} strokeLinecap="round" />
      <rect x={-20} y={-212} width={40} height={20} rx={6} fill="#7a5a36" stroke={INK} strokeWidth={5} />
    </g>
  );
};
/** the mysterious passenger: pale skin, reddish hair with white strands woven in, unfamiliar clothing, a box */
const Woman: React.FC<{ x: number; y: number; s?: number; f: number; box?: boolean; sil?: boolean; look?: number }> = ({ x, y, s = 1, f, box = true, sil = false, look = 0 }) => {
  const br = Math.sin(f / 24) * 2;
  if (sil) return (<g transform={`translate(${x} ${y}) scale(${s})`}><path d="M -60,0 Q -50,-120 -30,-170 L 30,-170 Q 50,-120 60,0 Z" fill="#1a1428" /><circle cx={0} cy={-200} r={34} fill="#1a1428" /><path d="M -36,-210 Q -50,-150 -40,-110 L -24,-120 Q -30,-170 -10,-226 Z" fill="#1a1428" /></g>);
  return (
    <g transform={`translate(${x} ${y + br}) scale(${s})`}>
      <ellipse cx={0} cy={4} rx={80} ry={12} fill="#000" opacity={0.3} />
      <path d="M -70,0 Q -58,-130 -34,-180 L 34,-180 Q 58,-130 70,0 Z" fill="#2c6a6a" stroke={INK} strokeWidth={5} />
      <path d="M -66,-20 H 66 M -58,-70 H 58 M -46,-120 H 46" stroke="#e8c45a" strokeWidth={4} opacity={0.85} />
      {[-40, 0, 40].map((px) => <path key={px} d={`M ${px},-56 l 10,-10 l 10,10 l -10,10 Z`} fill="none" stroke="#e8c45a" strokeWidth={2.5} opacity={0.8} />)}
      <path d="M -34,-180 L 0,-140 L 34,-180" fill="#f4ead2" stroke={INK} strokeWidth={4} />
      <path d="M -34,-176 Q -70,-130 -40,-92 M 34,-176 Q 70,-130 40,-92" stroke="#2c6a6a" strokeWidth={22} fill="none" strokeLinecap="round" />
      <path d="M -34,-176 Q -70,-130 -40,-92 M 34,-176 Q 70,-130 40,-92" stroke={INK} strokeWidth={4} fill="none" opacity={0.5} />
      {box && <g transform="translate(0 -96)"><rect x={-56} y={-34} width={112} height={68} rx={4} fill="#8a5a2a" stroke={INK} strokeWidth={5} /><path d="M -56,-14 H 56" stroke="#5a3a1a" strokeWidth={3} /><rect x={-10} y={-20} width={20} height={14} fill="#c9a24a" stroke={INK} strokeWidth={2} />{[-44, 44].map((px) => <path key={px} d={`M ${px},-30 v 60`} stroke="#5a3a1a" strokeWidth={2} />)}</g>}
      {box && <g><circle cx={-46} cy={-92} r={10} fill="#f6e2d2" stroke={INK} strokeWidth={3} /><circle cx={46} cy={-92} r={10} fill="#f6e2d2" stroke={INK} strokeWidth={3} /></g>}
      <rect x={-9} y={-198} width={18} height={20} fill="#ecd4c2" />
      <path d="M -40,-226 Q -60,-150 -44,-104 Q -30,-120 -28,-170 Z" fill="#b5402a" stroke={INK} strokeWidth={3} />
      <path d="M 40,-226 Q 60,-150 44,-104 Q 30,-120 28,-170 Z" fill="#b5402a" stroke={INK} strokeWidth={3} />
      <circle cx={0} cy={-218} r={32} fill="#f6e2d2" stroke={INK} strokeWidth={4} />
      <path d="M -34,-224 Q -30,-262 0,-262 Q 34,-262 34,-222 Q 14,-246 -34,-224 Z" fill="#b5402a" stroke={INK} strokeWidth={3} />
      {[-46, -42, 42, 46].map((px, i) => <path key={i} d={`M ${px},${-210 + (i % 2) * 6} q ${px > 0 ? 6 : -6},40 ${px > 0 ? -2 : 2},90`} stroke="#ffffff" strokeWidth={3} fill="none" opacity={0.9} />)}
      <path d="M -26,-250 Q 0,-240 26,-250" stroke="#fff" strokeWidth={3} fill="none" opacity={0.9} />
      <path d={`M ${-14 + look},-226 l 9,1 M ${6 + look},-225 l 9,-1`} stroke="#5a2a1a" strokeWidth={2.4} strokeLinecap="round" />
      <ellipse cx={-10 + look} cy={-216} rx={4} ry={5} fill="#2a4a6a" /><ellipse cx={10 + look} cy={-216} rx={4} ry={5} fill="#2a4a6a" />
      <circle cx={-9 + look} cy={-218} r={1.3} fill="#fff" /><circle cx={11 + look} cy={-218} r={1.3} fill="#fff" />
      <path d={`M ${-7 + look},-200 q 7,3 14,0`} stroke="#a04a4a" strokeWidth={2.4} fill="none" strokeLinecap="round" />
      <circle cx={-18} cy={-206} r={5} fill="#f0a0a0" opacity={0.35} /><circle cx={18} cy={-206} r={5} fill="#f0a0a0" opacity={0.35} />
    </g>
  );
};
const Glyph: React.FC<{ k: number; c?: string; w?: number }> = ({ k, c = "#3a1e10", w = 7 }) => {
  const P = [
    "M -30,-40 L 30,-40 M 0,-40 L 0,40 M -24,10 Q 0,30 24,10",
    "M -30,40 L 0,-40 L 30,40 M -16,6 H 16 M 0,-40 Q 30,-60 40,-30",
    "M -30,-30 A 30 30 0 1 0 30,-30 M 0,-50 V 0 M -10,40 H 10",
    "M -30,-40 H 30 V 40 H -30 M -30,0 H 10 M 30,-40 L -10,-10",
    "M -36,0 Q 0,-60 36,0 Q 0,60 -36,0 Z M 0,-20 V 20",
    "M -30,-40 L 30,40 M 30,-40 L -30,40 M -40,0 H 40",
    "M -20,-40 Q 30,-40 30,0 Q 30,40 -20,40 M -30,0 H 10",
    "M 0,-44 L 36,20 L -36,20 Z M 0,44 V 20",
  ];
  return <path d={P[k % P.length]} stroke={c} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
};
/** an Edo-period manuscript sheet with ink drawing of the vessel, the woman and symbols */
const Scroll: React.FC<{ x: number; y: number; s?: number; t: number; rot?: number; open?: number; variant?: number }> = ({ x, y, s = 1, t, rot = 0, open = 1, variant = 0 }) => {
  const w = 760 * open;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <rect x={-w / 2 + 10} y={-250 + 12} width={w} height={500} fill="#000" opacity={0.35} />
      <rect x={-w / 2} y={-250} width={w} height={500} fill="url(#paperG)" stroke="#5a4428" strokeWidth={4} />
      <rect x={-w / 2 - 18} y={-262} width={18} height={524} rx={8} fill="#6a3a1a" stroke={INK} strokeWidth={4} /><rect x={w / 2} y={-262} width={18} height={524} rx={8} fill="#6a3a1a" stroke={INK} strokeWidth={4} />
      {open > 0.95 && <g>
        <g transform={`translate(${variant ? 120 : -150} 10) scale(0.55)`} opacity={0.9}>
          <path d="M -270,0 Q -250,150 0,160 Q 250,150 270,0 Z" fill="none" stroke="#3a2414" strokeWidth={7} />
          <path d="M -240,-26 Q -230,-190 0,-196 Q 230,-190 240,-26 Z" fill="none" stroke="#3a2414" strokeWidth={7} />
          <rect x={-284} y={-26} width={568} height={34} fill="none" stroke="#3a2414" strokeWidth={6} />
          {[-140, -70, 0, 70, 140].map((px) => <path key={px} d={`M ${px},-30 V -160`} stroke="#3a2414" strokeWidth={4} />)}
        </g>
        <g transform={`translate(${variant ? -190 : 200} 20) scale(0.5)`} opacity={0.9}>
          <path d="M -70,0 Q -58,-130 -34,-180 L 34,-180 Q 58,-130 70,0 Z" fill="none" stroke="#3a2414" strokeWidth={6} />
          <circle cx={0} cy={-218} r={32} fill="none" stroke="#3a2414" strokeWidth={6} />
          <path d="M -40,-226 Q -60,-150 -44,-104 M 40,-226 Q 60,-150 44,-104" stroke="#a0402a" strokeWidth={7} fill="none" />
          <rect x={-56} y={-130} width={112} height={68} fill="none" stroke="#3a2414" strokeWidth={6} />
        </g>
        {Array.from({ length: 6 }, (_, i) => <g key={i} transform={`translate(${310 - i * 34} ${-200}) scale(0.28)`} opacity={0.75}>{Array.from({ length: 6 }, (_, j) => <rect key={j} x={-30} y={j * 90} width={60 - (j * i) % 20} height={16} fill="#3a2414" />)}</g>)}
        <g transform={`translate(${variant ? 160 : -170} 190)`}>{[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${i * 70 - 105} 0) scale(0.45)`} opacity={clamp((t - 0.6 - i * 0.25) / 0.3)}><Glyph k={i + variant * 3} c="#7a1e10" w={9} /></g>)}</g>
        <rect x={250} y={160} width={50} height={50} fill="#c8301a" opacity={0.8} /><path d="M 260,170 h 30 v 30 h -30 Z M 275,170 v 30" stroke="#efe0bd" strokeWidth={3} fill="none" />
      </g>}
    </g>
  );
};

/* ============================ SECTION 0 — THE HOOK ============================ */
const approach: React.FC<SP> = ({ t, d, f }) => {
  const k = clamp(t / d);
  return (
    <Coast f={f}>
      <Vessel x={lerp(k, 1500, 1200, 0, 1)} y={lerp(k, 600, 680, 0, 1)} s={lerp(k, 0.35, 0.6, 0, 1)} f={f} />
      <Villager x={700} y={900} s={1.25} f={f} look={3} /><Villager x={850} y={910} s={1.15} f={f + 20} c="#6a3a2a" look={3} />
    </Coast>
  );
};
const glimpse: React.FC<SP> = ({ t, d, f }) => (
  <Coast f={f} village={false}>
    <Vessel x={1180} y={640} s={1.25} f={f} woman={clamp((t - d * 0.45) / 0.8)} symbols={t > d * 0.25} />
  </Coast>
);
const boxHands: React.FC<SP> = ({ t, d, f }) => (
  <g>
    <Dark c="#120e18" /><Glow x={1180} y={520} r={600} k="O" o={0.3} />
    <g transform={`translate(1180 1240) scale(2.6)`}><Woman x={0} y={0} f={f} /></g>
    <g transform={`translate(1180 180) scale(${pop(t, d * 0.5, 0.4)})`}><rect x={-250} y={-50} width={500} height={90} fill="#d93a3a" stroke={INK} strokeWidth={6} /><Txt x={0} y={22} s={60} sp={4}>DO NOT TOUCH</Txt></g>
  </g>
);
const scifi: React.FC<SP> = ({ t, d, f }) => (
  <g>
    <Dark c="#0a0a10" />
    <g transform="translate(1180 500)">
      <rect x={-560} y={-320} width={1120} height={640} rx={20} fill="#1c1a24" stroke="#3a3644" strokeWidth={10} />
      <rect x={-520} y={-280} width={1040} height={560} fill="#2a2e3a" />
      <Stars f={f} n={60} h={500} seed={41} />
      <g transform={`translate(${Math.sin(f / 30) * 60} ${-40 + Math.sin(f / 13) * 10})`}><ellipse rx={220} ry={50} fill="#9aa6b8" stroke={INK} strokeWidth={6} /><ellipse cy={-40} rx={90} ry={50} fill="#cfe0ef" stroke={INK} strokeWidth={6} /><path d="M -30,50 L -60,140 M 30,50 L 60,140" stroke="#cfe0ef" strokeWidth={4} opacity={0.6} /></g>
      {Array.from({ length: 30 }, (_, i) => { const r0 = rand(i + Math.floor(f / 3))(); return <rect key={i} x={-520 + r0 * 1040} y={-280} width={2} height={560} fill="#fff" opacity={r0 < 0.1 ? 0.15 : 0} />; })}
      <Txt x={0} y={240} s={80} c="#ffd23f" sp={6}>SCIENCE FICTION?</Txt>
    </g>
  </g>
);
const manuscript: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#14100c" /><DawnDefs /><Glow x={1180} y={520} r={700} k="O" o={0.25} />
    <Scroll x={1180} y={540} s={1.05} t={t} open={ease(clamp(t / 0.9))} />
    <g transform={`translate(1180 230) scale(${pop(t, 1.2, 0.4)})`}><rect x={-300} y={-50} width={600} height={90} fill="#ffd23f" stroke={INK} strokeWidth={6} /><Txt x={0} y={20} s={54} c="#10131f" stroke={0} sp={3}>1800s MANUSCRIPTS</Txt></g>
  </g>
);
const titleCard: React.FC<SP> = ({ t, d, f }) => (
  <Coast f={f} dim={0.35} top={<G>
    <g transform={`translate(1160 280) scale(${pop(t, 0.2, 0.5)})`}><Txt x={0} y={0} s={170} c="#fff3df">UTSURO-BUNE</Txt><Txt x={0} y={110} s={76} c="#ff9a7a" sp={6}>THE HOLLOW SHIP</Txt></g>
    <g transform={`translate(1160 520) scale(${pop(t, 1.0, 0.4)})`}><rect x={-300} y={-48} width={600} height={90} fill="#ffd23f" stroke={INK} strokeWidth={6} /><Txt x={0} y={20} s={62} c="#10131f" stroke={0} sp={4}>JAPAN · 1803</Txt></g></G>}>
    <Vessel x={1500} y={640} s={0.4} f={f} />
  </Coast>
);

/* ============================ SECTION 1 — THE DISCOVERY ============================ */
const edoMap: React.FC<SP> = ({ t, d, f }) => (
  <g>
    <Dark c="#0e1222" /><DawnDefs />
    <g transform="translate(1180 560) scale(1.05)">
      <path d="M -100,330 C -200,260 -300,250 -380,180 C -300,150 -220,160 -160,120 C -120,60 -60,40 0,0 C 60,-60 100,-150 130,-250 C 160,-300 210,-320 230,-280 C 200,-200 170,-120 140,-40 C 110,40 40,120 -20,200 C -40,250 -60,300 -100,330 Z" fill="#c8b48a" stroke="#5a4428" strokeWidth={6} />
      <path d="M 170,-330 C 240,-380 330,-400 360,-350 C 320,-330 260,-320 200,-300 Z" fill="#c8b48a" stroke="#5a4428" strokeWidth={6} />
      <path d="M -420,260 C -380,230 -330,240 -320,280 C -360,310 -400,300 -420,260 Z" fill="#c8b48a" stroke="#5a4428" strokeWidth={6} />
      <g transform={`translate(150 -110) scale(${pop(t, 0.6, 0.4)})`}><Glow x={0} y={0} r={90} k="R" o={0.6 + 0.3 * Math.sin(f / 6)} /><circle r={14} fill="#ff3b3b" stroke={INK} strokeWidth={4} /><path d="M 20,0 H 120" stroke="#fff3df" strokeWidth={3} /><Txt x={130} y={14} s={44} a="start" c="#fff3df">HITACHI</Txt></g>
      {[[-420, -200], [380, 200], [-300, 340]].map(([sx, sy], i) => <g key={i} transform={`translate(${sx} ${sy})`} opacity={0.7}><path d="M -40,0 L 40,0 L 26,18 L -26,18 Z" fill="#5a4a3a" stroke={INK} strokeWidth={3} /><path d="M 0,0 V -50 L 30,-20 Z" fill="#e8dcc0" stroke={INK} strokeWidth={2} /><path d="M -50,-60 L 50,40 M 50,-60 L -50,40" stroke="#ff5a5a" strokeWidth={6} /></g>)}
    </g>
    <g transform={`translate(1180 300) scale(${pop(t, 0.2, 0.4)})`}><Paper x={0} y={0} w={760} h={150}><Txt x={0} y={14} s={74} c="#1a1d2b" stroke={0}>1803 · EDO PERIOD</Txt><Txt x={0} y={56} s={32} c="#b3202a" stroke={0} w={600} sp={3}>STRICT LIMITS ON FOREIGN CONTACT</Txt></Paper></g>
  </g>
);
const spot: React.FC<SP> = ({ t, d, f }) => (
  <Coast f={f}>
    <Vessel x={1500} y={600} s={0.3} f={f} />
    <g transform="translate(900 760)"><path d="M -150,0 L 150,0 L 120,30 L -120,30 Z" fill="#6a4a2a" stroke={INK} strokeWidth={5} /><Villager x={-60} y={0} s={0.9} f={f} look={3} /><Villager x={50} y={0} s={0.9} f={f + 10} c="#6a3a2a" look={3} /></g>
    <g transform="translate(1100 600)">{[0, 1, 2].map((i) => <circle key={i} cx={0} cy={0} r={30 + ((f / 2 + i * 20) % 60)} fill="none" stroke="#fff3df" strokeWidth={3} opacity={0} />)}</g>
    <g transform={`translate(1380 520) scale(${pop(t, d * 0.5, 0.35)})`}><Txt x={0} y={0} s={120} c="#ffd23f">!</Txt></g>
  </Coast>
);
const towing: React.FC<SP> = ({ t, d, f }) => {
  const k = clamp(t / d);
  return (
    <Coast f={f}>
      <Vessel x={lerp(k, 1300, 1100, 0, 1)} y={lerp(k, 680, 740, 0, 1)} s={0.5} f={f} />
      <path d={`M ${lerp(k, 1180, 980, 0, 1)},${lerp(k, 700, 760, 0, 1)} Q ${lerp(k, 980, 860, 0, 1)},${780} ${lerp(k, 820, 700, 0, 1)},810`} stroke="#c8a870" strokeWidth={4} fill="none" />
      <g transform={`translate(${lerp(k, 760, 640, 0, 1)} 820)`}><path d="M -150,0 L 150,0 L 120,30 L -120,30 Z" fill="#6a4a2a" stroke={INK} strokeWidth={5} /><Villager x={-60} y={0} s={0.9} f={f} flip /><Villager x={50} y={0} s={0.9} f={f + 10} c="#6a3a2a" flip /></g>
    </Coast>
  );
};
const notOrdinary: React.FC<SP> = ({ t, d, f }) => (
  <g>
    <Dark c="#0c1020" /><DawnDefs />
    <g transform="translate(820 520)"><path d="M -220,0 L 220,0 L 170,70 L -170,70 Z" fill="#6a4a2a" stroke={INK} strokeWidth={6} /><path d="M 0,0 V -220 L 120,-60 Z" fill="#e8dcc0" stroke={INK} strokeWidth={5} /><Txt x={0} y={170} s={44} c="#9aa6c8" stroke={0}>FISHING BOAT</Txt></g>
    <Txt x={1130} y={560} s={180} c="#ff3b3b">≠</Txt>
    <g transform={`translate(1480 560) scale(${pop(t, 0.3, 0.4)})`}><Vessel x={0} y={0} s={0.7} f={f} /><Txt x={0} y={200} s={44} c="#ffd23f" stroke={0}>???</Txt></g>
  </g>
);
const blueprint: React.FC<SP> = ({ t, d, f }) => (
  <g>
    <rect width={W} height={H} fill="#0d2a52" />{Array.from({ length: 40 }, (_, i) => <path key={i} d={i < 20 ? `M ${i * 100},0 V ${H}` : `M 0,${(i - 20) * 60} H ${W}`} stroke="#3a6aa8" strokeWidth={1} opacity={0.35} />)}
    <DawnDefs />
    <g transform="translate(1180 560) scale(1.2)" opacity={0.95}>
      <path d="M -270,0 Q -250,150 0,160 Q 250,150 270,0 Z" fill="none" stroke="#cfe6ff" strokeWidth={4} />
      <path d="M -240,-26 Q -230,-190 0,-196 Q 230,-190 240,-26 Z" fill="none" stroke="#cfe6ff" strokeWidth={4} />
      <rect x={-284} y={-26} width={568} height={34} fill="none" stroke="#cfe6ff" strokeWidth={4} />
      {[-140, -70, 0, 70, 140].map((px) => <path key={px} d={`M ${px},-30 V -170`} stroke="#cfe6ff" strokeWidth={3} strokeDasharray="8 8" />)}
      {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={-240 + i * 44} cy={60 + Math.abs(i - 5.5) * 5} r={4} fill="#cfe6ff" />)}
      <g opacity={fadeIn(t, 0.4)}><path d="M -284,230 H 284 M -284,215 V 245 M 284,215 V 245" stroke="#ffd23f" strokeWidth={4} /><Txt x={0} y={280} s={44} c="#ffd23f" stroke={0}>≈ 18 FT (5.5 M) ACROSS</Txt></g>
      <g opacity={fadeIn(t, d * 0.35)}><path d="M 250,-120 L 400,-200" stroke="#fff3df" strokeWidth={3} /><Txt x={410} y={-196} s={34} a="start" c="#fff3df" stroke={0}>WINDOWS</Txt></g>
      <g opacity={fadeIn(t, d * 0.6)}><path d="M 220,90 L 330,160" stroke="#fff3df" strokeWidth={3} /><Txt x={340} y={170} s={30} a="start" c="#fff3df" stroke={0}>METAL PLATES</Txt></g>
    </g>
  </g>
);
const saucerCompare: React.FC<SP> = ({ t, d, f }) => (
  <g>
    <Dark c="#0a0d18" /><DawnDefs />
    <g transform="translate(860 560)"><Vessel x={0} y={0} s={0.75} f={f} /><Txt x={0} y={240} s={46} c="#fff3df" stroke={0}>UTSURO-BUNE · 1803</Txt></g>
    <g transform={`translate(1560 520) scale(${pop(t, d * 0.35, 0.4)})`}><UFO x={0} y={0} s={0.8} f={f} /><Txt x={0} y={280} s={46} c="#9fe8ff" stroke={0}>"FLYING SAUCER"</Txt></g>
    <Txt x={1210} y={560} s={150} c="#ffd23f" o={fadeIn(t, d * 0.3)}>≈</Txt>
  </g>
);
const strangerInside: React.FC<SP> = ({ t, d, f }) => (
  <Coast f={f} dim={0.2}>
    <Vessel x={1180} y={700} s={1.3} f={f} woman={0.4 + 0.4 * fadeIn(t, 0.6, 1.2)} bob={0.4} />
    <Villager x={620} y={930} s={1.3} f={f} look={3} /><Villager x={1760} y={930} s={1.3} f={f} c="#6a3a2a" flip look={3} />
  </Coast>
);

/* ============================ SECTION 2 — THE WOMAN ============================ */
const womanReveal: React.FC<SP> = ({ t, d, f }) => (
  <Coast f={f} village={false} dim={0.15}>
    <Vessel x={1180} y={760} s={1.5} f={f} bob={0.3} glow={1} />
    <g opacity={fadeIn(t, 0.4, 0.8)}><Woman x={1180} y={760} s={1.05} f={f} /></g>
    <g transform={`translate(1580 360) scale(${pop(t, 1.2, 0.4)})`}><Paper x={0} y={0} w={300} h={110}><Txt x={0} y={20} s={52} c="#1a1d2b" stroke={0}>AGE ≈ 20</Txt></Paper></g>
  </Coast>
);
const Labels: React.FC<{ items: { x: number; y: number; tx: number; ty: number; l: string }[]; t: number; at: number; gap: number }> = ({ items, t, at, gap }) => (
  <g>{items.map((it, i) => { const p = clamp((t - at - i * gap) / 0.3); return (
    <g key={i} opacity={p}><path d={`M ${it.x},${it.y} L ${it.tx},${it.ty}`} stroke="#ffd23f" strokeWidth={4} /><circle cx={it.x} cy={it.y} r={9} fill="#ffd23f" stroke={INK} strokeWidth={3} />
      <g transform={`translate(${it.tx} ${it.ty})`}><rect x={-6} y={-40} width={it.l.length * 24 + 24} height={56} fill="#0a0d18" stroke="#ffd23f" strokeWidth={3} /><Txt x={8} y={4} s={38} a="start" c="#fff3df" stroke={0}>{it.l}</Txt></g></g>); })}</g>
);
const womanDetail: React.FC<SP> = ({ t, d, f }) => (
  <g>
    <Dark c="#120e1a" /><Glow x={900} y={460} r={600} k="O" o={0.22} />
    <g transform="translate(900 1120) scale(2.9)"><Woman x={0} y={0} f={f} box={false} /></g>
    <Labels t={t} at={0.4} gap={1.2} items={[
      { x: 900, y: 500, tx: 1220, ty: 380, l: "PALE SKIN" }, { x: 1010, y: 300, tx: 1260, ty: 250, l: "REDDISH HAIR" }, { x: 1030, y: 540, tx: 1240, ty: 520, l: "WHITE STRANDS IN HER HAIR" },
    ]} />
  </g>
);
const clothing: React.FC<SP> = ({ t, d, f }) => (
  <Coast f={f} dim={0.1}>
    <Woman x={1180} y={900} s={1.4} f={f} />
    <Villager x={760} y={920} s={1.3} f={f} look={3} /><Villager x={1600} y={920} s={1.3} f={f + 9} c="#6a3a2a" flip look={3} />
    {[[760, 640], [1600, 640]].map(([qx, qy], i) => <Txt key={i} x={qx} y={qy} s={90} c="#ffd23f" o={fadeIn(t, 0.5 + i * 0.4)}>?</Txt>)}
  </Coast>
);
const language: React.FC<SP> = ({ t, d, f }) => (
  <Coast f={f} dim={0.1}>
    <Woman x={1400} y={900} s={1.4} f={f} look={-3} />
    <Villager x={880} y={920} s={1.35} f={f} look={3} />
    <g transform={`translate(1400 330) scale(${pop(t, 0.3, 0.4)})`}><ellipse rx={300} ry={110} fill="#fff3df" stroke={INK} strokeWidth={6} /><path d="M -40,100 L -80,170 L 20,104 Z" fill="#fff3df" stroke={INK} strokeWidth={6} />{[0, 1, 2, 3, 4].map((i) => <g key={i} transform={`translate(${-200 + i * 100} 0) scale(0.6)`} opacity={fadeIn(t, 0.5 + i * 0.2)}><Glyph k={i + 2} c="#1a1d2b" /></g>)}</g>
    <g transform={`translate(880 520) scale(${pop(t, d * 0.6, 0.4)})`}><Txt x={0} y={0} s={120} c="#ffd23f">?!</Txt></g>
  </Coast>
);
const somethingElse: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#0a0810" /><Glow x={1180} y={560} r={500} k="O" o={0.15 + 0.1 * Math.sin(f / 8)} />
    <g opacity={0.25 + 0.6 * fadeIn(t, 0.2, 1.2)} transform="translate(1180 620) scale(1.8)"><rect x={-90} y={-56} width={180} height={112} rx={6} fill="#3a2414" /><rect x={-16} y={-30} width={32} height={22} fill="#6a5a2a" /></g>
    <Caption2 x={1180} y={290} s={76} t={t} at={0.3}>BUT THERE WAS SOMETHING ELSE…</Caption2>
  </g>
);
const BigBox: React.FC<{ x: number; y: number; s?: number; f: number; glow?: number; open?: number }> = ({ x, y, s = 1, f, glow = 0.5, open = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Glow x={0} y={-20} r={260} k="O" o={glow * (0.7 + 0.3 * Math.sin(f / 7))} />
    <rect x={-180} y={-100} width={360} height={200} rx={8} fill="#8a5a2a" stroke={INK} strokeWidth={8} />
    {[-140, -70, 0, 70, 140].map((px) => <path key={px} d={`M ${px},-100 v 200`} stroke="#6a4420" strokeWidth={2} opacity={0.6} />)}
    <path d="M -180,-40 H 180" stroke="#5a3a1a" strokeWidth={6} />
    <rect x={-180} y={-100} width={30} height={200} fill="#5a3a1a" opacity={0.5} /><rect x={150} y={-100} width={30} height={200} fill="#5a3a1a" opacity={0.5} />
    <rect x={-28} y={-62} width={56} height={40} rx={4} fill="#c9a24a" stroke={INK} strokeWidth={4} /><circle cx={0} cy={-42} r={7} fill={INK} />
    {[-160, 160].map((px) => [-80, 80].map((py) => <circle key={`${px}${py}`} cx={px} cy={py} r={6} fill="#c9a24a" stroke={INK} strokeWidth={2} />))}
  </g>
);
const boxGuard: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#120e18" /><Glow x={1180} y={520} r={600} k="O" o={0.25} />
    <g transform="translate(1180 1180) scale(2.4)"><Woman x={0} y={0} f={f} look={2} /></g>
    <g transform={`translate(1180 290) scale(${pop(t, 0.4, 0.4)})`}><Txt x={0} y={0} s={80} c="#fff3df">A RECTANGULAR BOX</Txt></g>
  </g>
);
const refuse: React.FC<SP> = ({ t, d, f }) => {
  const k = Math.sin(clamp(t / d) * Math.PI * 3);
  return (
    <Coast f={f} dim={0.15}>
      <Woman x={1300} y={900} s={1.45} f={f} look={-3} />
      <Villager x={lerp(Math.max(0, k), 900, 1000, 0, 1)} y={920} s={1.35} f={f} look={3} />
      <g transform={`translate(1150 560) scale(${pop(t, 0.6, 0.35)})`}><circle r={90} fill="none" stroke="#ff3b3b" strokeWidth={14} /><path d="M -64,-64 L 64,64" stroke="#ff3b3b" strokeWidth={14} /><g transform="scale(0.3)"><rect x={-180} y={-100} width={360} height={200} fill="#8a5a2a" stroke={INK} strokeWidth={14} /></g></g>
    </Coast>
  );
};
const boxQ: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#0c0a10" /><BigBox x={1180} y={600} s={1.4} f={f} />
    <g transform={`translate(1180 300) scale(${pop(t, 0.3, 0.4)})`}><Txt x={0} y={0} s={240} c="#ffd23f">?</Txt></g>
  </g>
);
const boxOption = (label: string, c: string, ico: (f: number) => React.ReactNode): React.FC<SP> => ({ t, d, f }) => (
  <g><Dark c="#0c0a10" /><Glow x={1180} y={560} r={600} k="O" o={0.2} />
    <BigBox x={900} y={620} s={1.1} f={f} />
    <path d="M 1120,600 L 1260,600" stroke="#fff3df" strokeWidth={6} opacity={0.6} /><path d="M 1240,580 L 1270,600 L 1240,620" stroke="#fff3df" strokeWidth={6} fill="none" opacity={0.6} />
    <g transform={`translate(1520 560) scale(${pop(t, 0.2, 0.4)})`}>{ico(f)}</g>
    <g transform={`translate(1180 260) scale(${pop(t, 0.1, 0.4)})`}><Txt x={0} y={0} s={96} c={c}>{label}</Txt></g>
  </g>
);
const valuable = boxOption("SOMETHING VALUABLE?", "#ffd23f", (f) => <g><Glow x={0} y={0} r={200} k="Y" o={0.6} />{[[-40, 20], [30, 30], [0, -30]].map(([x, y], i) => <path key={i} d={`M ${x},${y - 40} l 34,30 l -34,50 l -34,-50 Z`} fill="#9fe8ff" stroke={INK} strokeWidth={5} />)}</g>);
const dangerous = boxOption("SOMETHING DANGEROUS?", "#ff5a5a", (f) => <g><Glow x={0} y={0} r={200} k="R" o={0.5 + 0.3 * Math.sin(f / 5)} /><path d="M 0,-110 L 110,90 L -110,90 Z" fill="#ffd23f" stroke={INK} strokeWidth={8} /><Txt x={0} y={66} s={150} c="#10131f" stroke={0}>!</Txt></g>);
const understood = boxOption("BEYOND THEIR UNDERSTANDING?", "#9fe8ff", (f) => <g><Glow x={0} y={0} r={200} k="C" o={0.5} /><circle r={80} fill="none" stroke="#9fe8ff" strokeWidth={8} />{[0, 1, 2].map((i) => <ellipse key={i} rx={140} ry={40} fill="none" stroke="#9fe8ff" strokeWidth={4} transform={`rotate(${i * 60 + f})`} />)}</g>);
const mysteryBox: React.FC<SP> = ({ t, d, f }) => (
  <Coast f={f} night dim={0.15}>
    <BigBox x={1180} y={640} s={0.9} f={f} glow={0.8} />
    <Caption2 x={1180} y={300} s={90} c="#fff3df" t={t} at={0.3}>THE ANSWER REMAINS A MYSTERY</Caption2>
  </Coast>
);

/* ============================ SECTION 3 — THE SYMBOLS ============================ */
const markings: React.FC<SP> = ({ t, d, f }) => (
  <g>
    <DawnDefs /><rect width={W} height={H} fill="#1a2a4a" /><ellipse cx={1180} cy={560} rx={1000} ry={560} fill="#24365e" /><Glow x={1180} y={500} r={700} k="O" o={0.25} />
    {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M ${1180 + (i - 3.5) * 240},${0} Q ${1180 + (i - 3.5) * 200},560 ${1180 + (i - 3.5) * 240},${H}`} stroke="#3a4a6a" strokeWidth={12} fill="none" opacity={0.6} />)}
    {Array.from({ length: 8 }, (_, i) => <g key={i} transform={`translate(${700 + (i % 4) * 300} ${380 + Math.floor(i / 4) * 280}) scale(${pop(t, 0.3 + i * 0.25, 0.35)})`}><circle r={86} fill="#efe0bd" opacity={0.15} /><Glyph k={i} c="#ffcf7a" w={9} /></g>)}
  </g>
);
const unknownWriting: React.FC<SP> = ({ t, d, f }) => (
  <g>
    <Dark c="#14100c" />
    <g transform="translate(860 560)"><Paper x={0} y={0} w={460} h={520}><Txt x={0} y={-200} s={44} c="#1a1d2b" stroke={0}>KNOWN SCRIPTS</Txt>{["あ い う", "ア イ ウ", "日 本 語"].map((l, i) => <Txt key={i} x={0} y={-90 + i * 110} s={80} c="#3a2414" stroke={0}>{l}</Txt>)}</Paper></g>
    <Txt x={1180} y={590} s={150} c="#ff3b3b">≠</Txt>
    <g transform={`translate(1500 560) scale(${pop(t, 0.5, 0.4)})`}><Paper x={0} y={0} w={460} h={520}><Txt x={0} y={-200} s={44} c="#b3202a" stroke={0}>THE VESSEL</Txt>{[0, 1, 2, 3, 4, 5].map((i) => <g key={i} transform={`translate(${-110 + (i % 3) * 110} ${-70 + Math.floor(i / 3) * 150}) scale(0.8)`}><Glyph k={i} c="#7a1e10" w={8} /></g>)}</Paper></g>
  </g>
);
const illustrations: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#14100c" /><DawnDefs /><Glow x={1180} y={520} r={700} k="O" o={0.22} />
    <Scroll x={980} y={560} s={0.8} t={t} rot={-4} variant={1} />
    <Scroll x={1400} y={520} s={0.8} t={t - 0.4} rot={3} />
  </g>
);
const ufoFans: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#0a0d18" /><DawnDefs />
    <g transform="translate(1180 560)"><rect x={-520} y={-300} width={1040} height={600} rx={24} fill="#1c2238" stroke="#4a5a8a" strokeWidth={8} />
      <g transform="translate(-220 -20) scale(0.5)"><Scroll x={0} y={0} t={t} /></g>
      <g transform="translate(260 -40)"><UFO x={0} y={0} s={0.55} f={f} hover={0.5} /></g>
      {[0, 1, 2].map((i) => <g key={i} transform={`translate(${200 + i * 90} 180)`}><circle r={30} fill="#ff4a6a" opacity={0.85} /><path d="M -12,-4 q 12,-14 24,0 q -12,18 -24,0" fill="#fff" opacity={0.9} /></g>)}
      <Txt x={0} y={-230} s={46} c="#9fe8ff" stroke={0} sp={3}>UFO FORUMS · 1,000s OF POSTS</Txt>
    </g>
  </g>
);
const checklist: React.FC<SP> = ({ t, d, f }) => {
  const items = ["A DISC-SHAPED CRAFT", "AN UNIDENTIFIED PASSENGER", "AN UNKNOWN LANGUAGE", "MYSTERIOUS SYMBOLS"];
  return (
    <g><Dark c="#0a0d18" /><Glow x={1180} y={520} r={700} k="C" o={0.15} />
      <g transform="translate(1180 540)"><rect x={-500} y={-300} width={1000} height={600} rx={20} fill="#10162a" stroke="#4a78d0" strokeWidth={6} />
        {items.map((w, i) => { const at = 0.2 + (i * d) / 4.3; const on = t > at; return (
          <g key={w} transform={`translate(-420 ${-190 + i * 130})`} opacity={on ? 1 : 0.25}><rect x={0} y={-40} width={80} height={80} rx={8} fill="none" stroke="#9aa6c8" strokeWidth={6} />{on && <path d="M 14,0 L 34,24 L 70,-26" stroke="#4be08a" strokeWidth={10} fill="none" strokeLinecap="round" transform={`scale(${pop(t, at, 0.25)})`} />}<Txt x={120} y={22} s={60} a="start" c="#fff3df" stroke={0}>{w}</Txt></g>); })}
      </g>
    </g>
  );
};
const modernStories: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#0a0d18" />
    <g transform="translate(860 560)"><Vessel x={0} y={0} s={0.7} f={f} /><Txt x={0} y={240} s={44} c="#fff3df" stroke={0}>1803</Txt></g>
    <g transform={`translate(1520 520) scale(${pop(t, 0.5, 0.4)})`}><UFO x={0} y={0} s={0.7} f={f} /><Beam x={0} y0={40} y1={300} w0={40} w1={160} f={f} o={0.6} /><Txt x={0} y={280} s={44} c="#9fe8ff" stroke={0}>MODERN ENCOUNTERS</Txt></g>
    <Txt x={1200} y={560} s={150} c="#ffd23f" o={fadeIn(t, 0.8)}>≈</Txt>
  </g>
);
const timeline: React.FC<SP> = ({ t, d, f }) => {
  const k = ease(clamp((t - 0.3) / (d * 0.6)));
  return (
    <g><Dark c="#0a0d18" />
      <path d="M 560,560 H 1820" stroke="#9aa6c8" strokeWidth={8} /><path d={`M 560,560 H ${560 + 1260 * k}`} stroke="#ffd23f" strokeWidth={8} />
      <g transform="translate(620 560)"><circle r={22} fill="#ffd23f" stroke={INK} strokeWidth={5} /><Txt x={0} y={-50} s={72} c="#ffd23f">1803</Txt><Txt x={0} y={80} s={36} c="#fff3df" stroke={0}>UTSURO-BUNE</Txt></g>
      <g transform="translate(1700 560)" opacity={fadeIn(t, d * 0.5)}><circle r={22} fill="#9fe8ff" stroke={INK} strokeWidth={5} /><Txt x={0} y={-50} s={72} c="#9fe8ff">1947</Txt><Txt x={0} y={80} s={36} c="#fff3df" stroke={0}>"FLYING SAUCER" ERA</Txt></g>
      <g transform={`translate(1160 300) scale(${pop(t, d * 0.65, 0.4)})`}><Txt x={0} y={0} s={80} c="#fff3df">~150 YEARS EARLIER</Txt></g>
    </g>
  );
};

/* ============================ SECTION 4 — THE DECISION ============================ */
const princess: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#140c18" /><Glow x={1180} y={500} r={700} k="O" o={0.2} />
    <g transform="translate(1180 960) scale(1.9)"><Woman x={0} y={0} f={f} /></g>
    <g transform={`translate(1180 380) scale(${pop(t, 0.5, 0.4)})`}><path d="M -90,40 L -110,-40 L -50,0 L 0,-60 L 50,0 L 110,-40 L 90,40 Z" fill="#ffd23f" stroke={INK} strokeWidth={6} />{[-60, 0, 60].map((px) => <circle key={px} cx={px} cy={14} r={9} fill="#ff4a6a" />)}</g>
    <g transform={`translate(1180 290) scale(${pop(t, 0.2, 0.4)})`}><Txt x={0} y={0} s={72} c="#fff3df">A BANISHED PRINCESS?</Txt></g>
  </g>
);
const lover: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#0c080c" />
    <BigBox x={1180} y={620} s={1.3} f={f} glow={0.2} />
    <g opacity={0.5 + 0.3 * Math.sin(f / 9)}><Glow x={1180} y={600} r={380} k="R" o={0.35} /></g>
    <g transform={`translate(1180 280) scale(${pop(t, 0.4, 0.4)})`}><Txt x={0} y={0} s={70} c="#ff9a8a">A RUMOR ABOUT WHAT WAS INSIDE…</Txt></g>
  </g>
);
const speculation: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#0a0d18" />
    {["PRINCESS?", "EXILE?", "LOVER?"].map((w, i) => <g key={w} transform={`translate(${780 + i * 400} 560) rotate(${[-4, 3, -2][i]}) scale(${pop(t, 0.1 * i, 0.3)})`}><Paper x={0} y={0} w={320} h={150}><Txt x={0} y={24} s={60} c="#1a1d2b" stroke={0}>{w}</Txt></Paper></g>)}
    <g transform={`translate(1180 560) rotate(-8) scale(${pop(t, 0.6, 0.25)})`}><rect x={-520} y={-80} width={1040} height={160} rx={14} fill="none" stroke="#ff5a5a" strokeWidth={14} /><Txt x={0} y={30} s={96} c="#ff5a5a">ONLY SPECULATION</Txt></g>
  </g>
);
const noAuthorities: React.FC<SP> = ({ t, d, f }) => (
  <Coast f={f} night dim={0.1}>
    <Thatch x={1500} y={880} s={1.2} f={f} />
    <Villager x={900} y={920} s={1.3} f={f} /><Villager x={1060} y={926} s={1.25} f={f + 9} c="#6a3a2a" /><Villager x={1220} y={920} s={1.3} f={f + 18} c="#3a5a3a" flip />
    <g transform={`translate(1060 520) scale(${pop(t, 0.4, 0.4)})`}><ellipse rx={260} ry={90} fill="#fff3df" stroke={INK} strokeWidth={6} /><Txt x={0} y={20} s={56} c="#1a1d2b" stroke={0}>TOO COSTLY…</Txt></g>
    <g transform={`translate(1500 360) scale(${pop(t, d * 0.5, 0.35)})`}><circle r={70} fill="none" stroke="#ff3b3b" strokeWidth={12} /><path d="M -50,-50 L 50,50" stroke="#ff3b3b" strokeWidth={12} /><Txt x={0} y={20} s={40} c="#fff3df" stroke={0.3}>官</Txt></g>
  </Coast>
);
const returnSea: React.FC<SP> = ({ t, d, f }) => {
  const k = clamp(t / d);
  return (
    <Coast f={f} night>
      <Vessel x={lerp(k, 1000, 1300, 0, 1)} y={lerp(k, 760, 660, 0, 1)} s={lerp(k, 0.75, 0.55, 0, 1)} f={f} woman={0.7} />
      <Villager x={560} y={940} s={1.3} f={f} flip /><Villager x={720} y={950} s={1.25} f={f + 9} c="#6a3a2a" flip />
    </Coast>
  );
};
const drift: React.FC<SP> = ({ t, d, f }) => {
  const k = clamp(t / d);
  return (
    <Coast f={f} night village={false}>
      <Vessel x={lerp(k, 1300, 1560, 0, 1)} y={lerp(k, 620, 560, 0, 1)} s={lerp(k, 0.45, 0.18, 0, 1)} f={f} woman={0.6 * (1 - k)} />
      <Caption2 x={1180} y={280} s={86} c="#fff3df" t={t} at={0.4}>SHE DRIFTED AWAY</Caption2>
    </Coast>
  );
};
const fate: React.FC<SP> = ({ t, d, f }) => (
  <Coast f={f} night village={false} dim={0.2}>
    {["IDENTITY", "DESTINATION", "FATE"].map((w, i) => <g key={w} transform={`translate(${780 + i * 400} 440) scale(${pop(t, 0.3 + i * 0.6, 0.35)})`}><rect x={-170} y={-50} width={340} height={100} fill="#10162a" stroke="#9aa6c8" strokeWidth={5} /><Txt x={0} y={18} s={52} c="#fff3df" stroke={0}>{w}</Txt><Txt x={0} y={110} s={80} c="#ff5a5a">?</Txt></g>)}
  </Coast>
);

/* ============================ SECTION 5 — THE RECORDS ============================ */
const multiManuscripts: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#14100c" /><DawnDefs /><Glow x={1180} y={520} r={700} k="O" o={0.2} />
    {[0, 1, 2, 3].map((i) => <g key={i} opacity={fadeIn(t, i * 0.4)}><Scroll x={760 + i * 280} y={540 + (i % 2) * 40} s={0.5} t={t - i * 0.4} rot={[-6, 3, -2, 5][i]} variant={i % 2} /></g>)}
    <g transform={`translate(1180 290) scale(${pop(t, 0.6, 0.4)})`}><Txt x={0} y={0} s={80} c="#fff3df">MULTIPLE MANUSCRIPTS</Txt></g>
  </g>
);
const researcher: React.FC<SP> = ({ t, d, f }) => (
  <g>
    <rect width={W} height={H} fill="#1a1410" /><DawnDefs />
    <rect x={500} y={700} width={1400} height={30} fill="#5a3a24" stroke={INK} strokeWidth={6} />
    <g transform="translate(1300 640) rotate(-3) scale(0.55)"><Scroll x={0} y={0} t={t} /></g>
    <g transform="translate(780 700)"><Glow x={0} y={-300} r={260} k="O" o={0.4} /><path d="M -40,-420 h 80 l 30,60 h -140 Z" fill="#3a3a44" stroke={INK} strokeWidth={4} /><path d="M 0,-420 V -520" stroke="#3a3a44" strokeWidth={6} /></g>
    <Person x={900} y={780} s={1.8} shirt="#4a4a5a" pants="#2a2a30" look={4} />
    <g transform="translate(925 495)"><circle cx={-8} cy={0} r={11} fill="none" stroke={INK} strokeWidth={3} /><circle cx={22} cy={0} r={11} fill="none" stroke={INK} strokeWidth={3} /><path d="M 3,0 h 8" stroke={INK} strokeWidth={3} /></g>
    <g transform={`translate(1200 200) scale(${pop(t, 0.3, 0.4)})`}><Paper x={0} y={0} w={640} h={140}><Txt x={0} y={10} s={64} c="#1a1d2b" stroke={0}>KAZUO TANAKA</Txt><Txt x={0} y={52} s={32} c="#b3202a" stroke={0} w={600} sp={3}>RESEARCHER</Txt></Paper></g>
  </g>
);
const shipwreck: React.FC<SP> = ({ t, d, f }) => (
  <Coast f={f} night village={false} dim={0.1}>
    <g transform={`translate(1400 600) rotate(${12 + Math.sin(f / 20) * 3})`}><path d="M -220,0 L 220,0 L 160,90 L -160,90 Z" fill="#4a3424" stroke={INK} strokeWidth={6} /><path d="M -20,0 V -260" stroke="#4a3424" strokeWidth={12} /><path d="M -10,-250 L 140,-180 L -10,-110 Z" fill="#d8ccb0" stroke={INK} strokeWidth={4} opacity={0.8} /><path d="M 40,-200 L 100,-120" stroke={INK} strokeWidth={4} /></g>
    {[0, 1, 2].map((i) => <ellipse key={i} cx={1400} cy={700} rx={260 + ((f + i * 40) % 120)} ry={20 + ((f + i * 40) % 120) / 6} fill="none" stroke="#c8d6f0" strokeWidth={3} opacity={0.4 * (1 - ((f + i * 40) % 120) / 120)} />)}
    <Vessel x={860} y={700} s={0.5} f={f} woman={0.8} />
    <Caption2 x={1180} y={280} s={70} c="#fff3df" t={t} at={0.3}>A SHIPWRECK SURVIVOR?</Caption2>
  </Coast>
);
const folktale: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#14100c" /><DawnDefs />
    {[0, 1, 2].map((i) => <g key={i} transform={`translate(${760 + i * 420} 560)`} opacity={fadeIn(t, 0.2 + i * 0.6)}><Scroll x={0} y={0} s={0.42} t={t} variant={i % 2} rot={(i - 1) * 4} /><Txt x={0} y={180} s={40} c="#fff3df" stroke={0}>{["COPY 1", "COPY 2", "COPY 3"][i]}</Txt></g>)}
    {[0, 1].map((i) => <path key={i} d={`M ${930 + i * 420},560 h 80 m -20,-16 l 20,16 l -20,16`} stroke="#ffd23f" strokeWidth={6} fill="none" opacity={fadeIn(t, 0.5 + i * 0.6)} />)}
    <g transform={`translate(1180 290) scale(${pop(t, 0.3, 0.4)})`}><Txt x={0} y={0} s={66} c="#fff3df">A FOLKTALE, RETOLD AND CHANGED?</Txt></g>
  </g>
);
const disagree: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#0a0d18" />
    {[["1803", "HITACHI"], ["1803?", "ANOTHER COAST"], ["DATES VARY", "PLACES VARY"]].map(([a, b], i) => <g key={i} transform={`translate(${760 + i * 420} 560) rotate(${[-3, 2, -1][i]}) scale(${pop(t, 0.2 + i * 0.5, 0.35)})`}><Paper x={0} y={0} w={360} h={260}><Txt x={0} y={-20} s={70} c="#1a1d2b" stroke={0}>{a}</Txt><Txt x={0} y={60} s={40} c="#b3202a" stroke={0} w={600}>{b}</Txt></Paper></g>)}
    <g transform={`translate(1180 290) scale(${pop(t, 0.2, 0.4)})`}><Txt x={0} y={0} s={76} c="#fff3df">THE ACCOUNTS DISAGREE</Txt></g>
  </g>
);
const noEvidence: React.FC<SP> = ({ t, d, f }) => (
  <g>
    <Dark c="#090b14" />
    <g transform="translate(1180 600)"><rect x={-520} y={-250} width={1040} height={500} rx={20} fill="#13192b" stroke="#4a78d0" strokeWidth={6} />
      {[["MANUSCRIPTS", true], ["THE VESSEL", false], ["THE PASSENGER", false]].map(([w, ok], i) => <g key={i} transform={`translate(-440 ${-150 + i * 150})`} opacity={fadeIn(t, 0.4 + i * 0.7)}><rect x={0} y={-36} width={72} height={72} fill="none" stroke="#9aa6c8" strokeWidth={5} />{ok ? <path d="M 12,0 L 30,22 L 62,-24" stroke="#4be08a" strokeWidth={8} fill="none" /> : <path d="M 12,0 L 56,0 M 34,-22 L 34,22" stroke="#ff5a5a" strokeWidth={7} transform="rotate(45 34 0)" />}<Txt x={110} y={18} s={60} a="start" c="#fff3df" stroke={0}>{w as string}</Txt><Txt x={850} y={18} s={40} a="end" c={ok ? "#4be08a" : "#ff5a5a"} stroke={0}>{ok ? "REAL" : "NO EVIDENCE"}</Txt></g>)}
    </g>
    <Caption2 x={1180} y={280} s={70} c="#ff9a8a" t={t} at={0.2}>NO VERIFIED PHYSICAL EVIDENCE</Caption2>
  </g>
);

/* ============================ SECTION 6 — THE ENDING ============================ */
const whatWas: React.FC<SP> = ({ t, d, f }) => (
  <Coast f={f} dim={0.3} top={<g transform={`translate(1180 300) scale(${pop(t, 0.3, 0.5)})`}><Txt x={0} y={0} s={110} c="#fff3df">WHAT WAS</Txt><Txt x={0} y={130} s={140} c="#ff9a7a">UTSURO-BUNE?</Txt></g>}>
    <Vessel x={1560} y={640} s={0.35} f={f} />
  </Coast>
);
const Card: React.FC<{ x: number; y: number; t: number; at: number; title: string; c: string; ico: React.ReactNode }> = ({ x, y, t, at, title, c, ico }) => (
  <g transform={`translate(${x} ${y}) scale(${pop(t, at, 0.4)})`}><rect x={-160} y={-230} width={320} height={460} rx={20} fill="#10162a" stroke={c} strokeWidth={6} /><g transform="translate(0 -60)">{ico}</g><Txt x={0} y={150} s={34} c="#fff3df" stroke={0}>{title}</Txt></g>
);
const optionCards = (n: number): React.FC<SP> => ({ t, d, f }) => {
  const C = [
    { title: "FOREIGN VESSEL", c: "#4a78d0", ico: <g transform="scale(0.5)"><path d="M -220,0 L 220,0 L 160,90 L -160,90 Z" fill="#4a3424" stroke={INK} strokeWidth={8} /><path d="M -20,0 V -200" stroke="#4a3424" strokeWidth={14} /><path d="M -10,-190 L 140,-120 L -10,-60 Z" fill="#d8ccb0" stroke={INK} strokeWidth={6} /></g> },
    { title: "SEA TRAGEDY", c: "#6fb0ff", ico: <g><path d="M -110,20 q 27,-30 55,0 t 55,0 t 55,0 t 55,0" stroke="#9fc4ff" strokeWidth={8} fill="none" /><path d="M -110,60 q 27,-30 55,0 t 55,0 t 55,0 t 55,0" stroke="#6f94d0" strokeWidth={8} fill="none" /><Txt x={0} y={-30} s={90} c="#9fc4ff" stroke={0}>~</Txt></g> },
    { title: "FOLKLORE", c: "#ffb12a", ico: <g transform="scale(0.32)"><Scroll x={0} y={0} t={9} /></g> },
    { title: "BEYOND OUR WORLD", c: "#9fe8ff", ico: <g transform="scale(0.45)"><UFO x={0} y={0} f={f} hover={0} /></g> },
  ];
  return (
    <g><Dark c="#0a0d1a" />
      {C.slice(0, n).map((c, i) => <Card key={i} x={700 + i * 335} y={560} t={t} at={i === n - 1 ? 0.15 : -1} title={c.title} c={c.c} ico={c.ico} />)}
    </g>
  );
};
const opt1 = optionCards(1), opt2 = optionCards(2), opt3 = optionCards(3), opt4 = optionCards(4);
const remain: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#14100c" /><DawnDefs /><Glow x={1180} y={520} r={700} k="O" o={0.25} />
    <Scroll x={1180} y={560} s={1.0} t={t + 5} />
    <g transform={`translate(1180 220) scale(${pop(t, 0.4, 0.4)})`}><Txt x={0} y={0} s={72} c="#fff3df">200+ YEARS LATER, THE DRAWINGS REMAIN</Txt></g>
  </g>
);
const disappeared: React.FC<SP> = ({ t, d, f }) => {
  const k = clamp(t / d);
  return (
    <g><Dark c="#14100c" /><DawnDefs />
      <g opacity={1 - 0.85 * k}><Scroll x={1180} y={560} s={1.0} t={9} /></g>
      <g opacity={0.9 * k}>{Array.from({ length: 40 }, (_, i) => { const r0 = rand(i * 7 + 3); return <rect key={i} x={800 + r0() * 760 + k * r0() * 200} y={320 + r0() * 480 - k * r0() * 200} width={10} height={10} fill="#d8c39a" opacity={1 - k * r0()} />; })}</g>
    </g>
  );
};
const whereFrom: React.FC<SP> = ({ t, d, f }) => (
  <Coast f={f} night village={false} top={<Caption2 x={1180} y={300} s={86} c="#fff3df" t={t} at={0.3}>NOT WHERE SHE CAME FROM…</Caption2>}>
    <Vessel x={1300} y={640} s={0.3} f={f} />
  </Coast>
);
const whereWent: React.FC<SP> = ({ t, d, f }) => (
  <Coast f={f} night village={false} dim={0.25} top={<g transform={`translate(1180 420) scale(${pop(t, 0.2, 0.6)})`}><Txt x={0} y={0} s={180} c="#9fe8ff">WHERE SHE WENT</Txt></g>}>
    <Vessel x={lerp(clamp(t / d), 1500, 1700, 0, 1)} y={590} s={0.14} f={f} />
  </Coast>
);
const outro: React.FC<SP> = ({ t, d, f }) => (
  <g>
    <Dark c="#0a0d16" /><Burst f={f} /><Glow x={960} y={480} r={800} k="R" o={0.45} />
    <g transform={`translate(960 210) scale(${pop(t, 0.3, 0.45)})`}><Txt x={0} y={0} s={120} c="#fff3df" sp={4}>ESCAPE ANOMALY</Txt><Txt x={0} y={92} s={70} c="#ff6a5a" sp={12}>STORIES</Txt></g>
  </g>
);
const questionUnknown: React.FC<SP> = ({ t, d, f }) => (
  <Coast f={f} night village={false} dim={0.15} top={<G>
    <g transform={`translate(1180 280) scale(${pop(t, 0.3, 0.5)})`}><Txt x={0} y={0} s={130} c="#fff3df">QUESTION</Txt><Txt x={0} y={140} s={130} c="#9fe8ff">THE UNKNOWN</Txt></g>
    <g opacity={fadeIn(t, Math.max(1.5, d - 5.2), 0.8)} transform="translate(1180 540)">
      <Txt x={0} y={0} s={30} c="#9aa6c8" w={500} sp={4}>BASED ON</Txt>
      <Txt x={0} y={42} s={34} c="#fff3df" w={500} stroke={0.25}>EDO-PERIOD MANUSCRIPTS AND ILLUSTRATIONS OF THE UTSURO-BUNE</Txt>
      <Txt x={0} y={84} s={34} c="#fff3df" w={500} stroke={0.25}>RESEARCH BY KAZUO TANAKA</Txt>
    </g></G>}>
  </Coast>
);

export const SCENES: Record<string, React.FC<any>> = {
  approach, glimpse, boxHands, scifi, manuscript, brand, subscribe, titleCard,
  edoMap, spot, towing, notOrdinary, blueprint, saucerCompare, strangerInside,
  womanReveal, womanDetail, clothing, language, somethingElse, boxGuard, refuse, boxQ, valuable, dangerous, understood, mysteryBox,
  markings, unknownWriting, illustrations, ufoFans, checklist, modernStories, timeline,
  princess, lover, speculation, noAuthorities, returnSea, drift, fate,
  multiManuscripts, researcher, shipwreck, folktale, disagree, noEvidence,
  whatWas, opt1, opt2, opt3, opt4, remain, disappeared, whereFrom, whereWent, outro, questionUnknown,
};

/** at = [section, line] where the shot starts (it runs until the next shot starts). host: where the avatar sits. */
export type Shot = { id: string; at: [number, number]; host?: "corner" | "center"; tag?: { k: "DOCUMENTED" | "REPORTED" | "DISPUTED" | "ACCOUNT"; t: string }; tagAt?: number };
export const SHOTS: Shot[] = [
  { id: "approach", at: [0, 0] }, { id: "glimpse", at: [0, 1], tag: { k: "ACCOUNT", t: "AS THE LEGEND DESCRIBES IT" } }, { id: "boxHands", at: [0, 2] },
  { id: "scifi", at: [0, 3] }, { id: "manuscript", at: [0, 4], tag: { k: "DOCUMENTED", t: "JAPANESE MANUSCRIPTS EXIST" } },
  { id: "brand", at: [0, 5], host: "center" }, { id: "subscribe", at: [0, 6], host: "center" }, { id: "titleCard", at: [0, 7] },
  { id: "edoMap", at: [1, 0], tag: { k: "DOCUMENTED", t: "EDO PERIOD · RESTRICTED FOREIGN CONTACT" } }, { id: "spot", at: [1, 1], tag: { k: "REPORTED", t: "HITACHI PROVINCE COAST (ACCOUNTS VARY)" } },
  { id: "towing", at: [1, 2] }, { id: "notOrdinary", at: [1, 3] }, { id: "blueprint", at: [1, 4], tag: { k: "REPORTED", t: "DESCRIBED IN THE ACCOUNTS" } },
  { id: "saucerCompare", at: [1, 5], tag: { k: "DISPUTED", t: "A MODERN COMPARISON" } }, { id: "strangerInside", at: [1, 6] },
  { id: "womanReveal", at: [2, 0], tag: { k: "ACCOUNT", t: "ACCORDING TO THE ACCOUNTS" } }, { id: "womanDetail", at: [2, 1], tag: { k: "REPORTED", t: "HER DESCRIPTION IN THE RECORDS" } },
  { id: "clothing", at: [2, 2] }, { id: "language", at: [2, 3] }, { id: "somethingElse", at: [2, 4] },
  { id: "boxGuard", at: [2, 5], tag: { k: "ACCOUNT", t: "THE BOX SHE GUARDED" } }, { id: "refuse", at: [2, 6] }, { id: "boxQ", at: [2, 7] },
  { id: "valuable", at: [2, 8] }, { id: "dangerous", at: [2, 9] }, { id: "understood", at: [2, 10] }, { id: "mysteryBox", at: [2, 11] },
  { id: "markings", at: [3, 0], tag: { k: "ACCOUNT", t: "MARKINGS INSIDE, THEY SAID" } }, { id: "unknownWriting", at: [3, 1] },
  { id: "illustrations", at: [3, 2], tag: { k: "DOCUMENTED", t: "ILLUSTRATIONS SURVIVE TODAY" } }, { id: "ufoFans", at: [3, 3] },
  { id: "checklist", at: [3, 4] }, { id: "modernStories", at: [3, 8] }, { id: "timeline", at: [3, 9], tag: { k: "DOCUMENTED", t: "1803: LONG BEFORE MODERN UFO REPORTS" } },
  { id: "princess", at: [4, 0], tag: { k: "DISPUTED", t: "SPECULATION IN ONE VERSION" } }, { id: "lover", at: [4, 1], tag: { k: "DISPUTED", t: "RUMOR, NOT FACT" } }, { id: "speculation", at: [4, 2] },
  { id: "noAuthorities", at: [4, 3], tag: { k: "REPORTED", t: "AUTHORITIES NOT INVOLVED, IT'S SAID" } }, { id: "returnSea", at: [4, 4] }, { id: "drift", at: [4, 5] },
  { id: "fate", at: [4, 6], tag: { k: "DOCUMENTED", t: "HER FATE WAS NEVER ESTABLISHED" } },
  { id: "multiManuscripts", at: [5, 0], tag: { k: "DOCUMENTED", t: "FOUND IN MULTIPLE MANUSCRIPTS" } }, { id: "researcher", at: [5, 1], tag: { k: "DOCUMENTED", t: "RESEARCHER KAZUO TANAKA" } },
  { id: "shipwreck", at: [5, 2], tag: { k: "DISPUTED", t: "THEORY: SHIPWRECK SURVIVOR" } }, { id: "folktale", at: [5, 3], tag: { k: "DISPUTED", t: "THEORY: AN EVOLVING FOLKTALE" } },
  { id: "disagree", at: [5, 4], tag: { k: "DOCUMENTED", t: "ACCOUNTS DIFFER ON DATE & PLACE" } }, { id: "noEvidence", at: [5, 5], tag: { k: "DOCUMENTED", t: "NO VERIFIED PHYSICAL EVIDENCE" } },
  { id: "whatWas", at: [6, 0] }, { id: "opt1", at: [6, 1] }, { id: "opt2", at: [6, 2] }, { id: "opt3", at: [6, 3] }, { id: "opt4", at: [6, 4] },
  { id: "remain", at: [6, 5] }, { id: "disappeared", at: [6, 6] }, { id: "whereFrom", at: [6, 7] }, { id: "whereWent", at: [6, 8] },
  { id: "outro", at: [6, 9], host: "center" }, { id: "questionUnknown", at: [6, 10] },
];
