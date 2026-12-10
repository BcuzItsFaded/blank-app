import React from "react";
import { W, H, INK, clamp, lerp, ease, rand, Glow, Txt, Stars, Pines, Person, Paper, UFO, Beam, Alien } from "./art";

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


/* ============================ ANCIENT ALIENS ART ============================ */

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

const DesDefs: React.FC = () => (
  <defs>
    <linearGradient id="duskG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#140b2c" /><stop offset="0.5" stopColor="#4a2a5a" /><stop offset="0.8" stopColor="#c8604a" /><stop offset="1" stopColor="#f0a060" /></linearGradient>
    <linearGradient id="nightG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#03050f" /><stop offset="1" stopColor="#1e1a40" /></linearGradient>
    <linearGradient id="dayG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4a7ac0" /><stop offset="1" stopColor="#f2dca8" /></linearGradient>
    <linearGradient id="duneD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d89c5e" /><stop offset="1" stopColor="#7a5030" /></linearGradient>
    <linearGradient id="duneN" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3e3450" /><stop offset="1" stopColor="#16121e" /></linearGradient>
    <linearGradient id="stoneG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8a7a68" /><stop offset="1" stopColor="#4a3e34" /></linearGradient>
    <radialGradient id="nibG" cx="0.35" cy="0.35"><stop offset="0" stopColor="#ff9a6a" /><stop offset="1" stopColor="#7a1a1a" /></radialGradient>
    <radialGradient id="earthG" cx="0.35" cy="0.35"><stop offset="0" stopColor="#6ab0ff" /><stop offset="1" stopColor="#1a3a8a" /></radialGradient>
  </defs>
);
type Mode = "dusk" | "night" | "day";
const Desert: React.FC<{ f: number; mode?: Mode; back?: React.ReactNode; children?: React.ReactNode; top?: React.ReactNode; dim?: number; sun?: boolean }> = ({ f, mode = "dusk", back, children, top, dim = 0, sun = true }) => {
  const n = mode === "night", sh = (k: number) => Math.sin(f / 160) * k;
  return (
    <g>
      <DesDefs />
      <rect x={-50} y={-50} width={W + 100} height={H + 100} fill={`url(#${mode}G)`} />
      {n && <g><Stars f={f} h={720} seed={12} /><path d="M -100,420 Q 600,260 1200,330 T 2100,180" stroke="#9fb4ff" strokeWidth={90} fill="none" opacity={0.05} /><ShootingStars f={f} /></g>}
      {mode === "dusk" && sun && <g><Rays x={1560} y={705} f={f} c="#ffd27a" o={0.09} /><Glow x={1560} y={700} r={480} k="O" o={0.75} /><circle cx={1560} cy={705} r={86} fill="#ffd27a" /><circle cx={1560} cy={705} r={70} fill="#ffe8a8" opacity={0.6} /></g>}
      {mode === "day" && sun && <g><Rays x={1660} y={200} f={f} c="#fff6c8" o={0.12} /><Glow x={1660} y={200} r={340} k="Y" o={0.7} /><circle cx={1660} cy={200} r={66} fill="#fff4c0" /></g>}
      {n && <g><Glow x={1620} y={190} r={220} k="C" o={0.4} /><circle cx={1620} cy={190} r={50} fill="#eaf6ff" stroke={INK} strokeWidth={4} /><circle cx={1606} cy={178} r={9} fill="#cfe0f0" /><circle cx={1636} cy={204} r={7} fill="#cfe0f0" /></g>}
      {!n && <g opacity={mode === "day" ? 0.5 : 0.35}><Clouds f={f} y={90} seed={mode === "day" ? 3 : 8} /></g>}
      <path d={`M -100,690 Q 400,${640 + sh(8)} 900,680 T 2100,670 V 1100 H -100 Z`} fill={n ? "#221c30" : mode === "day" ? "#d8ae78" : "#7a4a3a"} opacity={0.7} />
      <path d={`M ${-100 + sh(20)},730 Q ${300 + sh(20)},650 ${700 + sh(20)},715 T ${1500 + sh(20)},700 T ${2100 + sh(20)},715 V 1100 H -100 Z`} fill={n ? "#2a2238" : mode === "day" ? "#c89a64" : "#9a6444"} stroke={INK} strokeWidth={3} />
      {back}
      <path d={`M -100,830 Q ${500 + sh(40)},770 1000,815 T 2100,805 V 1100 H -100 Z`} fill={`url(#${n ? "duneN" : "duneD"})`} stroke={INK} strokeWidth={4} />
      <path d={`M -100,838 Q ${500 + sh(40)},778 1000,823 T 2100,813`} stroke={n ? "#5a5070" : "#f2c890"} strokeWidth={3} fill="none" opacity={0.6} />
      {[[300, 900], [1750, 880], [1180, 1000]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}><path d="M -40,0 Q -30,-30 0,-34 Q 34,-30 44,0 Z" fill={n ? "#1a1424" : "#6a4428"} stroke={INK} strokeWidth={3} />{[-18, 0, 16].map((a) => <path key={a} d={`M ${a},-30 q ${Math.sin(f / 15 + a) * 4},-24 ${a / 3},-40`} stroke={n ? "#2a3a2a" : "#6a7a3a"} strokeWidth={3} fill="none" />)}</g>)}
      {children}
      <SandBlow f={f} o={n ? 0.18 : 0.4} c={n ? "#8a80a8" : "#f2d3a0"} />
      <Dust f={f} n={30} c={n ? "#b8c4ff" : "#ffe2b0"} y0={300} y1={1000} o={n ? 0.35 : 0.5} />
      {dim > 0 && <rect width={W} height={H} fill="#000" opacity={dim} />}
      {top}
    </g>
  );
};
const Pyramid: React.FC<{ x: number; y: number; s?: number; night?: boolean }> = ({ x, y, s = 1, night }) => {
  const w = 360 * s, h = 440 * s, N = 14, r = rand(Math.round(x));
  return (
    <g>
      <path d={`M ${x + w},${y} L ${x + w + 260 * s},${y + 6} L ${x + 90 * s},${y + 8} Z`} fill="#000" opacity={0.25} />
      <path d={`M ${x - w},${y} L ${x},${y - h} L ${x + w},${y} Z`} fill={night ? "#5a4a5a" : "#dcb27a"} />
      <path d={`M ${x},${y - h} L ${x + w},${y} L ${x + 90 * s},${y} Z`} fill={night ? "#2e2636" : "#a2724a"} />
      {Array.from({ length: N }, (_, i) => { const y1 = y - (i * h) / N, y2 = y - ((i + 1) * h) / N, k1 = 1 - i / N, k2 = 1 - (i + 1) / N; const lx = x - w * k2, rx = x + w * k2;
        const blocks = Math.max(2, Math.round(14 * k1)), off = (i % 2) * 0.5;
        return <g key={i}><path d={`M ${x - w * k2},${y2} L ${x + w * k2},${y2}`} stroke={INK} strokeWidth={Math.max(1, 2 * s)} opacity={0.35} />
          {Array.from({ length: blocks }, (_, j) => { const u = (j + off) / blocks, bx = x - w * k1 + (2 * w * k1) * u; return bx > lx - 4 && bx < rx + 4 ? <path key={j} d={`M ${bx},${y1} L ${bx + (x - bx) * (1 / N)},${y2}`} stroke={INK} strokeWidth={Math.max(0.8, 1.2 * s)} opacity={0.25} /> : null; })}
          {r() < 0.5 && <rect x={x - w * k1 + r() * w * k1} y={y2 + 2} width={14 * s} height={(h / N) * 0.6} fill={night ? "#3a3040" : "#c89a64"} opacity={0.5} />}</g>; })}
      <path d={`M ${x - w},${y} L ${x},${y - h}`} stroke={night ? "#9a8ab8" : "#fff0c8"} strokeWidth={4 * s} opacity={0.55} />
      <path d={`M ${x - 40 * s},${y - h + 50 * s} L ${x},${y - h} L ${x + 40 * s},${y - h + 50 * s} Z`} fill={night ? "#8a7aa0" : "#ffd27a"} opacity={0.9} />
      <path d={`M ${x - w},${y} L ${x},${y - h} L ${x + w},${y} Z`} fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    </g>
  );
};
const Ziggurat: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[[340, 90], [250, 80], [160, 70]].map(([w, h], i) => { const yy = -[90, 170, 240][i]; return <rect key={i} x={-w} y={yy} width={w * 2} height={h} fill={["#b8875a", "#a87a50", "#98704a"][i]} stroke={INK} strokeWidth={5} />; })}
    <rect x={-40} y={-240} width={80} height={240} fill="#7a5a3a" stroke={INK} strokeWidth={4} />
    {Array.from({ length: 10 }, (_, i) => <path key={i} d={`M -40,${-i * 24} H 40`} stroke={INK} strokeWidth={2} />)}
    <rect x={-60} y={-300} width={120} height={60} fill="#c89a6a" stroke={INK} strokeWidth={5} />
  </g>
);
const Tablet: React.FC<{ x: number; y: number; s?: number; rot?: number; seed?: number }> = ({ x, y, s = 1, rot = 0, seed = 5 }) => {
  const r = rand(seed);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <rect x={-200} y={-150} width={400} height={300} rx={40} fill="#b8875a" stroke={INK} strokeWidth={7} />
      <rect x={-200} y={-150} width={400} height={300} rx={40} fill="none" stroke="#e0b080" strokeWidth={3} opacity={0.5} transform="translate(4 4) scale(0.98)" />
      {Array.from({ length: 6 }, (_, row) => <g key={row}><path d={`M -170,${-108 + row * 44} H 170`} stroke="#7a5030" strokeWidth={2} />
        {Array.from({ length: 11 }, (_, i) => { const k = r(); const xx = -160 + i * 30 + r() * 6, yy = -128 + row * 44; return k < 0.5 ? <path key={i} d={`M ${xx},${yy} l 16,6 l -16,6 Z M ${xx + 2},${yy + 6} h 10`} fill="#5a3a20" stroke="#5a3a20" strokeWidth={2} /> : <path key={i} d={`M ${xx},${yy - 2} l 6,16 l 6,-16 Z`} fill="#5a3a20" />; })}</g>)}
    </g>
  );
};
const Deity: React.FC<{ x: number; y: number; s?: number; f: number; stone?: boolean }> = ({ x, y, s = 1, f, stone }) => {
  const c = (a: string) => (stone ? "#a8916e" : a), flap = Math.sin(f / 20) * 3;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[-1, 1].map((d) => <g key={d} transform={`scale(${d} 1) rotate(${flap} -40 -250)`}>
        <path d="M -40,-290 Q -250,-400 -330,-230 Q -250,-235 -230,-170 Q -170,-215 -120,-150 Q -90,-210 -40,-190 Z" fill={c("#d8a85a")} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M -60,${-260 + i * 14} Q ${-170 - i * 20},${-320 + i * 30} ${-300 + i * 30},${-240 + i * 20}`} stroke={c("#8a5a20")} strokeWidth={3} fill="none" />)}
      </g>)}
      <path d="M -80,-250 L -110,0 L 110,0 L 80,-250 Z" fill={c("#5a3aa0")} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M ${-100 + i * 6},${-40 * i - 10} L ${100 - i * 6},${-40 * i - 10}`} stroke={c("#d8a85a")} strokeWidth={4} />)}
      <rect x={-32} y={-280} width={64} height={40} fill={c("#c8946a")} stroke={INK} strokeWidth={5} />
      <circle cx={0} cy={-320} r={48} fill={c("#c8946a")} stroke={INK} strokeWidth={6} />
      <path d="M -44,-306 Q -50,-230 0,-220 Q 50,-230 44,-306 Q 0,-290 -44,-306 Z" fill={c("#2a1a14")} stroke={INK} strokeWidth={5} />
      {[0, 1, 2].map((i) => <path key={i} d={`M -30,${-290 + i * 22} q 15,8 30,0 q 15,8 30,0`} stroke={c("#5a3a2a")} strokeWidth={3} fill="none" />)}
      <circle cx={-16} cy={-330} r={6} fill={INK} /><circle cx={16} cy={-330} r={6} fill={INK} />
      {[0, 1, 2].map((i) => <g key={i}><rect x={-52 + i * 6} y={-372 - i * 24} width={104 - i * 12} height={24} fill={c("#d8a85a")} stroke={INK} strokeWidth={4} /><path d={`M ${-52 + i * 6},${-360 - i * 24} q -18,-18 -4,-32 M ${52 - i * 6},${-360 - i * 24} q 18,-18 4,-32`} stroke={INK} strokeWidth={4} fill="none" /></g>)}
    </g>
  );
};
const Planet: React.FC<{ x: number; y: number; r: number; f: number }> = ({ x, y, r, f }) => (
  <g><Glow x={x} y={y} r={r * 2.4} k="R" o={0.35} /><circle cx={x} cy={y} r={r} fill="url(#nibG)" stroke={INK} strokeWidth={6} />
    {[0, 1, 2].map((i) => <path key={i} d={`M ${x - r * 0.8},${y - r * 0.4 + i * r * 0.4} Q ${x},${y - r * 0.2 + i * r * 0.4 + Math.sin(f / 20 + i) * 8} ${x + r * 0.8},${y - r * 0.4 + i * r * 0.4}`} stroke="#ffb08a" strokeWidth={4} fill="none" opacity={0.5} />)}
    <ellipse cx={x} cy={y} rx={r * 1.6} ry={r * 0.32} fill="none" stroke="#ffcf9a" strokeWidth={6} transform={`rotate(-14 ${x} ${y})`} opacity={0.85} /></g>
);
const Helix: React.FC<{ x: number; y: number; h: number; f: number; c?: string }> = ({ x, y, h, f, c = "#7dffb0" }) => {
  const N = 22, pts = Array.from({ length: N }, (_, i) => { const yy = y - h / 2 + (i * h) / (N - 1), a = i * 0.55 + f / 14; return { yy, a: Math.sin(a) * 90, z: Math.cos(a) }; });
  return (
    <g>
      <Glow x={x} y={y} r={h * 0.6} k="G" o={0.25} />
      {pts.map((p, i) => <path key={i} d={`M ${x + p.a},${p.yy} L ${x - p.a},${p.yy}`} stroke={c} strokeWidth={4} opacity={0.55} />)}
      <polyline points={pts.map((p) => `${x + p.a},${p.yy}`).join(" ")} fill="none" stroke={c} strokeWidth={8} />
      <polyline points={pts.map((p) => `${x - p.a},${p.yy}`).join(" ")} fill="none" stroke="#9fe8ff" strokeWidth={8} />
    </g>
  );
};
const Gold: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><Glow x={0} y={0} r={160} k="Y" o={0.5} />
    {[[-60, 10, 1], [10, -10, 1.3], [70, 20, 0.9], [0, 40, 1.1]].map(([a, b, k], i) => <path key={i} transform={`translate(${a} ${b}) scale(${k})`} d="M -40,10 L -24,-26 L 20,-30 L 42,2 L 22,28 L -26,30 Z" fill="#ffcf3a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />)}
    {[[-30, -4], [30, -20]].map(([a, b], i) => <path key={i} d={`M ${a},${b} l 10,-6`} stroke="#fff6c0" strokeWidth={5} />)}
  </g>
);
const Book: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-170} y={-230} width={340} height={460} rx={10} fill="#2a2050" stroke={INK} strokeWidth={7} />
    <rect x={-170} y={-230} width={36} height={460} fill="#1a1438" stroke={INK} strokeWidth={5} />
    <circle cx={20} cy={-40} r={80} fill="none" stroke="#ffcf3a" strokeWidth={6} /><ellipse cx={20} cy={-40} rx={130} ry={24} fill="none" stroke="#ffcf3a" strokeWidth={4} transform="rotate(-14 20 -40)" />
    <Txt x={20} y={110} s={46} c="#ffcf3a" stroke={0}>THE 12TH</Txt><Txt x={20} y={160} s={46} c="#ffcf3a" stroke={0}>PLANET</Txt>
    <Txt x={20} y={205} s={28} c="#d8d0f0" stroke={0} sp={3}>1976</Txt>
  </g>
);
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
const Block: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><rect x={-110} y={-110} width={220} height={110} fill="#d8c09a" stroke={INK} strokeWidth={6} /><path d="M -110,-110 L -80,-140 H 140 L 110,-110 Z M 110,0 L 140,-30 V -140 L 110,-110 Z" fill="#b89a74" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -80,-60 l 30,6 M 20,-40 l 40,-4" stroke="#9a8060" strokeWidth={3} /></g>
);
const Sled: React.FC<{ x: number; y: number; f: number; n?: number }> = ({ x, y, f, n = 4 }) => (
  <g>
    <path d={`M ${x - 140},${y} H ${x + 140} q 30,0 40,-20`} stroke="#6a4424" strokeWidth={14} fill="none" strokeLinecap="round" />
    <Block x={x - 10} y={y - 8} s={1} />
    <path d={`M ${x - 140},${y - 40} L ${x - 160 - n * 110},${y - 70}`} stroke="#c8a060" strokeWidth={5} />
    {Array.from({ length: n }, (_, i) => <Person key={i} x={x - 200 - i * 110} y={y + 10} s={0.95} f={f + i * 7} pose="walk" flip shirt={["#e8dcc0", "#d8c8a0", "#e0d0b0", "#cdbf98"][i % 4]} pants="#8a6a44" ang={8} />)}
    <path d={`M ${x + 160},${y - 4} q 20,10 50,4`} stroke="#9fd8ff" strokeWidth={5} fill="none" opacity={0.7} />
  </g>
);
const Papyrus: React.FC<{ x: number; y: number; s?: number; rot?: number; seed?: number }> = ({ x, y, s = 1, rot = 0, seed = 9 }) => {
  const r = rand(seed);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <rect x={-230} y={-160} width={460} height={320} fill="#e6cf92" stroke={INK} strokeWidth={6} />
      {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M ${-230 + i * 40},-160 V 160`} stroke="#c8ac6a" strokeWidth={2} opacity={0.6} />)}
      {Array.from({ length: 6 }, (_, row) => Array.from({ length: 12 }, (_, i) => { const k = r(), xx = -200 + i * 34, yy = -120 + row * 46; return k < 0.3 ? <circle key={`${row}-${i}`} cx={xx} cy={yy} r={8} fill="none" stroke="#3a2412" strokeWidth={3} /> : k < 0.55 ? <path key={`${row}-${i}`} d={`M ${xx - 8},${yy + 8} q 4,-20 16,-14 l 4,14`} stroke="#3a2412" strokeWidth={3} fill="none" /> : k < 0.8 ? <path key={`${row}-${i}`} d={`M ${xx},${yy - 10} V ${yy + 10} M ${xx - 7},${yy} h 14`} stroke={row === 0 && i < 3 ? "#b3202a" : "#3a2412"} strokeWidth={3} /> : <path key={`${row}-${i}`} d={`M ${xx - 10},${yy + 8} h 20 l -10,-18 Z`} fill="#3a2412" />; }))}
    </g>
  );
};
const Compass: React.FC<{ x: number; y: number; s?: number; f: number }> = ({ x, y, s = 1, f }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={120} fill="#10162a" stroke="#ffd23f" strokeWidth={6} />
    <g transform={`rotate(${Math.sin(f / 18) * 3})`}><path d="M 0,-100 L 18,0 L 0,100 L -18,0 Z" fill="#fff3df" stroke={INK} strokeWidth={4} /><path d="M 0,-100 L 18,0 L -18,0 Z" fill="#ff4a4a" /></g>
    {[["N", 0, -150], ["E", 150, 14], ["S", 0, 176], ["W", -150, 14]].map(([l, a, b]) => <Txt key={l as string} x={a as number} y={b as number} s={44} c="#ffd23f">{l}</Txt>)}
  </g>
);
const HUMMING = "M -280,-46 L -120,-12 M -120,-12 Q -100,-54 -60,-32 Q -38,0 -70,20 Q -104,22 -120,-12 M -60,-32 Q 40,-44 150,0 Q 40,44 -70,20 M 150,0 L 250,-36 L 226,0 L 262,22 L 216,22 L 250,58 L 150,0 M -10,-36 L -44,-210 L -12,-214 L 0,-156 L 22,-224 L 46,-214 L 30,-146 L 64,-200 L 88,-188 L 50,-38 M -10,24 L -44,190 L -12,194 L 0,136 L 22,204 L 46,194 L 30,126 L 64,180 L 88,168 L 50,26";
const spiralD = (() => { let d = ""; for (let i = 0; i <= 120; i++) { const a = i * 0.16, r = 6 + i * 1.3; d += `${i ? "L" : "M"} ${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)} `; } return d; })();
const Line: React.FC<{ d: string; k: number; w?: number; c?: string }> = ({ d, k, w = 9, c = "#f6e2b8" }) => <path d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
const Plateau: React.FC<{ f: number; k?: number; children?: React.ReactNode }> = ({ f, k = 1, children }) => {
  const r = rand(77);
  return (
    <g>
      <rect width={W} height={H} fill="#a8724a" />
      {Array.from({ length: 260 }, (_, i) => <circle key={i} cx={r() * W} cy={r() * H} r={1 + r() * 4} fill={r() < 0.5 ? "#8a5a38" : "#c08a5a"} opacity={0.7} />)}
      <path d="M -50,980 Q 600,900 1200,1000 T 2000,960 V 1100 H -50 Z" fill="#7a4a2a" opacity={0.6} />
      <Line d="M 520,880 L 1900,220" k={clamp(k * 1.4)} w={14} c="#e8cfa0" /><Line d="M 600,300 L 1880,520" k={clamp(k * 1.2 - 0.1)} w={8} c="#e8cfa0" />
      <path d={`M 1450,900 L 1560,600 L 1680,600 L 1880,900 Z`} fill="#dcbf90" opacity={0.6 * clamp(k * 1.5 - 0.3)} stroke="#f0dab0" strokeWidth={4} />
      {children}
    </g>
  );
};
const Wheels: React.FC<{ x: number; y: number; s?: number; f: number; fire?: number }> = ({ x, y, s = 1, f, fire = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Glow x={0} y={0} r={520} k="O" o={0.55 * fire} /><Glow x={0} y={0} r={260} k="Y" o={0.6 * fire} />
    {Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * 6.283 + f / 40; return <path key={i} d={`M ${Math.cos(a) * 260},${Math.sin(a) * 260} Q ${Math.cos(a + 0.2) * 360},${Math.sin(a + 0.2) * 360} ${Math.cos(a) * 420},${Math.sin(a) * 420}`} stroke="#ffb15a" strokeWidth={6} fill="none" opacity={0.5 * fire} />; })}
    {[0, 1].map((w) => <g key={w} transform={`rotate(${w ? 90 : 0})`}>
      <ellipse rx={230} ry={230 * Math.abs(Math.cos(f / 50 + w * 1.4)) + 20} fill="none" stroke="#ffe08a" strokeWidth={14} />
      <ellipse rx={200} ry={200 * Math.abs(Math.cos(f / 50 + w * 1.4)) + 14} fill="none" stroke={INK} strokeWidth={4} />
      {Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * 6.283 + f / 30, ry = 215 * Math.abs(Math.cos(f / 50 + w * 1.4)) + 17; return <g key={i} transform={`translate(${Math.cos(a) * 215} ${Math.sin(a) * ry})`}><ellipse rx={13} ry={9} fill="#fff" stroke={INK} strokeWidth={3} /><circle r={5} fill="#3a6aff" /></g>; })}
    </g>)}
    <g transform={`rotate(${f * 1.2})`}><circle r={150} fill="none" stroke="#ffd23f" strokeWidth={10} />{Array.from({ length: 8 }, (_, i) => <path key={i} d="M 0,0 L 0,-150" stroke="#ffd23f" strokeWidth={6} transform={`rotate(${i * 45})`} />)}</g>
    <circle r={46} fill="#fff6d0" stroke={INK} strokeWidth={6} />
  </g>
);
const Robe: React.FC<{ x: number; y: number; s?: number; f: number; c?: string; up?: number; flip?: boolean }> = ({ x, y, s = 1, f, c = "#7a5a3a", up = 1, flip }) => {
  const ph = (x * 0.13) % 6.28, sw = Math.sin(f / 9 + ph), u = up + 0.12 * sw, br = Math.sin(f / 22 + ph) * 2, blink = Math.floor((f + x) % 110) < 4;
  return (
    <g>
      <Shadow x={x} y={y + 2} w={60 * s} />
      <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
        <path d={`M -46,0 Q ${-44 + sw * 3},-80 -34,-150 Q 0,${-170 - br} 34,-150 Q ${44 + sw * 3},-80 46,0 Z`} fill={c} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M -20,-140 Q -24,-70 -28,0 M 18,-140 Q 22,-70 26,0" stroke={INK} strokeWidth={2} opacity={0.3} fill="none" />
        <path d="M -40,-40 Q 0,-30 40,-40" stroke="#e8c060" strokeWidth={5} fill="none" opacity={0.7} />
        <path d={`M -30,-140 Q ${-50 - 6 * u},${-170 - 20 * u} ${-60 - 10 * u},${-200 - 40 * u}`} stroke={c} strokeWidth={18} strokeLinecap="round" fill="none" />
        <path d={`M 30,-140 Q ${50 + 6 * u},${-170 - 20 * u} ${60 + 10 * u},${-200 - 40 * u}`} stroke={c} strokeWidth={18} strokeLinecap="round" fill="none" />
        <circle cx={-60 - 10 * u} cy={-200 - 40 * u} r={9} fill="#c8946a" stroke={INK} strokeWidth={3} /><circle cx={60 + 10 * u} cy={-200 - 40 * u} r={9} fill="#c8946a" stroke={INK} strokeWidth={3} />
        <g transform={`translate(0 ${br * 0.5}) rotate(${sw * 2} 0 -184)`}>
          <path d="M -36,-186 Q -38,-228 0,-226 Q 38,-228 36,-186 L 44,-140 L -44,-140 Z" fill="#e8dcc0" stroke={INK} strokeWidth={4} />
          <circle cx={0} cy={-184} r={22} fill="#c8946a" />
          <path d="M -22,-196 Q 0,-206 22,-196" stroke="#a8744a" strokeWidth={3} fill="none" />
          <path d="M -18,-170 Q 0,-140 18,-170" fill="#3a2a20" stroke={INK} strokeWidth={3} />
          {blink ? <path d="M -12,-190 h 8 M 4,-190 h 8" stroke={INK} strokeWidth={3} /> : <g><circle cx={-8} cy={-190 - 2 * up} r={4} fill={INK} /><circle cx={8} cy={-190 - 2 * up} r={4} fill={INK} /><circle cx={-7} cy={-191 - 2 * up} r={1.3} fill="#fff" /><circle cx={9} cy={-191 - 2 * up} r={1.3} fill="#fff" /></g>}
          <path d="M -44,-140 Q -50,-110 -44,-80" stroke="#e8dcc0" strokeWidth={8} fill="none" />
        </g>
      </g>
    </g>
  );
};
const Gear: React.FC<{ x: number; y: number; r: number; f: number; c?: string }> = ({ x, y, r, f, c = "#9aa6c8" }) => (
  <g transform={`translate(${x} ${y}) rotate(${f * 1.5})`}>
    {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-r * 0.14} y={-r * 1.18} width={r * 0.28} height={r * 0.36} fill={c} stroke={INK} strokeWidth={5} transform={`rotate(${i * 30})`} />)}
    <circle r={r} fill={c} stroke={INK} strokeWidth={6} /><circle r={r * 0.38} fill="#10162a" stroke={INK} strokeWidth={6} />
  </g>
);
const Globe: React.FC<{ x: number; y: number; r: number; f: number }> = ({ x, y, r, f }) => (
  <g transform={`translate(${x} ${y})`}>
    <Glow x={0} y={0} r={r * 1.6} k="B" o={0.3} />
    <circle r={r * 1.06} fill="none" stroke="#7fc8ff" strokeWidth={r * 0.05} opacity={0.35} />
    <circle r={r} fill="url(#earthG)" stroke={INK} strokeWidth={7} />
    <clipPath id="globeClip"><circle r={r} /></clipPath>
    <g clipPath="url(#globeClip)">
      {[[-0.55, -0.3, 0.32, 0.4], [-0.35, 0.35, 0.2, 0.35], [0.15, -0.35, 0.22, 0.25], [0.2, 0.1, 0.2, 0.35], [0.55, -0.25, 0.35, 0.22], [0.65, 0.45, 0.15, 0.12], [-1.2, -0.1, 0.3, 0.3], [-1.6, 0.4, 0.18, 0.2]].map(([a, b, c, d], i) => { const cx = ((((a + 1) * r + f * 0.8) % (2.6 * r)) + 2.6 * r) % (2.6 * r) - 1.3 * r; const sq = Math.max(0.2, Math.sqrt(Math.max(0, 1 - (cx / r) ** 2))); return <ellipse key={i} cx={cx} cy={b * r} rx={c * r * sq} ry={d * r} fill="#4aa86a" stroke={INK} strokeWidth={4} />; })}
      {[0, 1, 2].map((i) => { const cx = (((i * 0.9 * r + f * 1.4) % (2.6 * r)) + 2.6 * r) % (2.6 * r) - 1.3 * r; return <ellipse key={`c${i}`} cx={cx} cy={(-0.5 + i * 0.45) * r} rx={r * 0.3} ry={r * 0.05} fill="#fff" opacity={0.5} />; })}
      <circle cx={r * 0.35} cy={0} r={r * 1.1} fill="#000" opacity={0.28} />
      {[-0.5, 0, 0.5].map((k) => <ellipse key={k} rx={r * Math.sqrt(1 - k * k)} ry={r * 0.12} cy={k * r} fill="none" stroke="#9fd8ff" strokeWidth={2} opacity={0.4} />)}
    </g>
  </g>
);
const Galaxy: React.FC<{ x: number; y: number; s?: number; f: number }> = ({ x, y, s = 1, f }) => {
  const r = rand(55);
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${f / 6})`}>
      <Glow x={0} y={0} r={420} k="B" o={0.4} /><Glow x={0} y={0} r={160} k="Y" o={0.8} />
      {Array.from({ length: 420 }, (_, i) => { const arm = i % 3, t0 = r(), a = t0 * 6 + arm * 2.094 + (r() - 0.5) * 0.4, rr = 30 + t0 * 380; return <circle key={i} cx={Math.cos(a) * rr} cy={Math.sin(a) * rr * 0.55} r={1 + r() * 3} fill={r() < 0.3 ? "#ffe8b0" : "#cfe4ff"} opacity={0.5 + r() * 0.5} />; })}
    </g>
  );
};
const Astronaut: React.FC<{ x: number; y: number; s?: number; f?: number; stone?: boolean }> = ({ x, y, s = 1, f = 0, stone }) => {
  const c = (a: string) => (stone ? "#9a8a74" : a);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-50} y={-90} width={34} height={90} rx={12} fill={c("#e8ecf2")} stroke={INK} strokeWidth={5} /><rect x={16} y={-90} width={34} height={90} rx={12} fill={c("#e8ecf2")} stroke={INK} strokeWidth={5} />
      <rect x={-70} y={-220} width={140} height={140} rx={30} fill={c("#f2f4f8")} stroke={INK} strokeWidth={6} />
      <rect x={-30} y={-190} width={60} height={40} rx={6} fill={c("#b8c4d8")} stroke={INK} strokeWidth={4} />
      <path d="M -70,-200 Q -110,-150 -96,-100 M 70,-200 Q 110,-150 96,-100" stroke={c("#e8ecf2")} strokeWidth={30} strokeLinecap="round" fill="none" />
      <circle cx={0} cy={-280} r={70} fill={c("#f2f4f8")} stroke={INK} strokeWidth={6} />
      <ellipse cx={0} cy={-276} rx={50} ry={38} fill={stone ? "#5a4e40" : "#1a2a4a"} stroke={INK} strokeWidth={5} />
      {!stone && <path d="M -30,-292 q 14,-14 34,-12" stroke="#9fe8ff" strokeWidth={6} fill="none" />}
    </g>
  );
};
const Ruins: React.FC<{ f: number }> = ({ f }) => (
  <g>{[[640, 300, 160], [860, 420, 120], [1080, 260, 180], [1320, 380, 140], [1560, 320, 170], [1760, 220, 120]].map(([x, h, w], i) => <g key={i}>
    <path d={`M ${x - w / 2},740 V ${740 - h} L ${x - w / 4},${740 - h - 30} L ${x + w / 6},${740 - h + 10} L ${x + w / 2},${740 - h - 20} V 740 Z`} fill="#3a3448" stroke={INK} strokeWidth={4} />
    {Array.from({ length: Math.floor(h / 50) }, (_, j) => <g key={j}>{[0, 1, 2].map((k) => <rect key={k} x={x - w / 2 + 16 + k * (w - 32) / 3} y={740 - h + 30 + j * 50} width={(w - 60) / 3} height={24} fill={(i + j + k) % 5 === 0 ? "#ffcf7a" : "#1e1a28"} opacity={(i + j + k) % 5 === 0 ? 0.3 : 1} />)}</g>)}
  </g>)}</g>
);
const Icon: React.FC<{ k: string; f: number }> = ({ k, f }) => {
  if (k === "sun") return <g><Glow x={0} y={0} r={130} k="Y" o={0.6} />{Array.from({ length: 12 }, (_, i) => <path key={i} d="M 0,-70 V -100" stroke="#ffd23f" strokeWidth={10} strokeLinecap="round" transform={`rotate(${i * 30 + f / 4})`} />)}<circle r={56} fill="#ffd23f" stroke={INK} strokeWidth={6} /></g>;
  if (k === "moon") return <g><Glow x={0} y={0} r={120} k="C" o={0.4} /><path d="M 20,-70 A 72,72 0 1 0 20,70 A 56,56 0 1 1 20,-70 Z" fill="#eaf6ff" stroke={INK} strokeWidth={6} /></g>;
  if (k === "stars") return <g>{[[-40, -30, 1], [40, 10, 0.7], [-10, 50, 0.6], [50, -60, 0.5]].map(([a, b, s], i) => <path key={i} transform={`translate(${a} ${b}) scale(${s * (0.9 + 0.1 * Math.sin(f / 6 + i))})`} d="M 0,-40 L 10,-10 L 40,0 L 10,10 L 0,40 L -10,10 L -40,0 L -10,-10 Z" fill="#fff3a0" stroke={INK} strokeWidth={4} />)}</g>;
  return <g><path d="M -80,10 Q -90,-40 -40,-40 Q -30,-80 20,-70 Q 70,-80 80,-30 Q 110,-20 100,10 Z" fill="#6a7088" stroke={INK} strokeWidth={6} /><path d="M 0,10 L -20,60 L 4,56 L -10,100 L 30,40 L 6,44 L 20,10 Z" fill="#ffe23a" stroke={INK} strokeWidth={4} opacity={Math.floor(f / 6) % 4 === 0 ? 0.4 : 1} /></g>;
};
const Mural: React.FC<{ x: number; y: number; s?: number; f: number }> = ({ x, y, s = 1, f }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-560} y={-300} width={1120} height={600} rx={20} fill="url(#stoneG)" stroke={INK} strokeWidth={8} />
    {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M ${-560 + i * 140 + 30},-300 l -20,600`} stroke="#3a3028" strokeWidth={2} opacity={0.3} />)}
    {[-300, 0, 300].map((xx, i) => <g key={i} transform={`translate(${xx} 120) scale(0.55)`}><Robe x={0} y={0} f={f} c="#c86a3a" up={1} /></g>)}
    <g transform="translate(0 -170)"><ellipse rx={150} ry={34} fill="#e8b040" stroke={INK} strokeWidth={6} /><path d="M -60,-20 Q 0,-90 60,-20" fill="#f0d070" stroke={INK} strokeWidth={6} />{[-100, -40, 20, 80].map((a) => <circle key={a} cx={a + 10} cy={6} r={9} fill="#7a2a1a" />)}
      {[-110, 0, 110].map((a) => <path key={a} d={`M ${a},34 L ${a * 1.4},120`} stroke="#f0d070" strokeWidth={6} strokeDasharray="10 10" />)}</g>
    <g transform="translate(-420 -180)"><circle r={50} fill="#e8b040" stroke={INK} strokeWidth={5} />{Array.from({ length: 8 }, (_, i) => <path key={i} d="M 0,-60 V -80" stroke="#e8b040" strokeWidth={6} transform={`rotate(${i * 45})`} />)}</g>
    <g transform="translate(420 -180)"><path d="M -30,-50 L 30,-50 L 0,40 Z" fill="#e8b040" stroke={INK} strokeWidth={5} /></g>
  </g>
);
const Cards: React.FC<{ items: string[]; t: number; d: number; y?: number; cross?: boolean; c?: string }> = ({ items, t, d, y = 560, cross, c = "#9fe8ff" }) => (
  <g>{items.map((w, i) => { const at = 0.2 + (i * d * 0.7) / items.length, x = 760 + (i % 2) * 520, yy = y - 130 + Math.floor(i / 2) * 230; return <g key={w} transform={`translate(${x} ${yy}) scale(${pop(t, at, 0.35)})`}>
    <rect x={-230} y={-80} width={460} height={160} rx={18} fill="#10162a" stroke={c} strokeWidth={6} /><Txt x={0} y={22} s={60} c="#fff3df" stroke={0}>{w}</Txt>
    {cross && t > at + 0.5 && <path d="M -200,0 H 200" stroke="#ff4a4a" strokeWidth={10} transform={`scale(${clamp((t - at - 0.5) / 0.25)} 1)`} />}</g>; })}</g>
);
const TopTitle: React.FC<{ t: number; at?: number; s?: number; c?: string; children: React.ReactNode; y?: number }> = ({ t, at = 0.2, s = 80, c = "#fff3df", children, y = 300 }) => (
  <g transform={`translate(1180 ${y}) scale(${pop(t, at, 0.4)})`}><Txt x={0} y={0} s={s} c={c}>{children}</Txt></g>
);
const Badge: React.FC<{ x: number; y: number; t: number; at: number; children: React.ReactNode; w?: number; c?: string }> = ({ x, y, t, at, children, w = 560, c = "#ffd23f" }) => (
  <g transform={`translate(${x} ${y}) scale(${pop(t, at, 0.4)})`}><rect x={-w / 2} y={-50} width={w} height={90} fill={c} stroke={INK} strokeWidth={6} /><Txt x={0} y={20} s={54} c="#10131f" stroke={0} sp={3}>{children}</Txt></g>
);

/* ============================ SECTION 0 — THE HOOK ============================ */
const hookSky: React.FC<SP> = ({ t, d, f }) => {
  const k = clamp(t / d);
  return (
    <Desert f={f} mode="night" back={<Pyramid x={1240} y={735} s={0.8} night />}>
      <g opacity={fadeIn(t, 0.6, 1)}><Glow x={lerp(k, 1500, 1420, 0, 1)} y={lerp(k, 180, 330, 0, 1)} r={240 + 30 * Math.sin(f / 6)} k="C" o={0.6} /><UFO x={lerp(k, 1500, 1420, 0, 1)} y={lerp(k, 180, 330, 0, 1)} s={0.4} f={f} />
        <path d={`M ${lerp(k, 1500, 1420, 0, 1) + 400},${lerp(k, 180, 330, 0, 1) - 150} L ${lerp(k, 1500, 1420, 0, 1)},${lerp(k, 180, 330, 0, 1)}`} stroke="#9fe8ff" strokeWidth={6} opacity={0.25 * (1 - k)} strokeLinecap="round" />
        <Sparks x={lerp(k, 1500, 1420, 0, 1)} y={lerp(k, 180, 330, 0, 1) + 30} f={f} n={14} c="#bff4ff" spread={120} rise={-160} /></g>
      <Robe x={760} y={960} s={1.1} f={f} up={1} c="#6a4a2a" /><Robe x={900} y={975} s={0.95} f={f} up={0.6} c="#8a5a3a" />
    </Desert>
  );
};
const beforeTech: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#0b0d18" />
    <Stars f={f} n={80} /><Dust f={f} n={25} c="#9fc4ff" o={0.4} />
    {[["AIRPLANES", "M -90,0 L 90,0 M -20,0 L -50,-60 M -20,0 L -50,60 M 70,0 L 90,-28"], ["TELESCOPES", "M -80,40 L 60,-40 M 60,-40 L 80,-20 L -60,60 Z M -10,30 L -40,90 M -10,30 L 20,90"], ["MODERN SCIENCE", "M 0,0 m -80,0 a 80,30 0 1 0 160,0 a 80,30 0 1 0 -160,0 M 0,0 m -40,-70 a 30,80 30 1 0 80,140 a 30,80 30 1 0 -80,-140"]].map(([l, p], i) => { const at = 0.3 + i * d * 0.22; return (
      <g key={l} transform={`translate(${780 + i * 400} ${520 + Math.sin(f / 18 + i) * 8}) rotate(${Math.sin(f / 25 + i * 2) * 2}) scale(${pop(t, at, 0.35)})`}>
        <rect x={-170} y={-170} width={340} height={340} rx={24} fill="#141a30" stroke="#4a78d0" strokeWidth={6} />
        <path d={p} stroke="#9fe8ff" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" transform="translate(0 -20)" />
        <Txt x={0} y={130} s={34} c="#fff3df" stroke={0}>{l}</Txt>
        {t > at + 0.5 && <path d="M -140,-140 L 140,140" stroke="#ff4a4a" strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - clamp((t - at - 0.5) / 0.3)} />}
      </g>); })}
    <TopTitle t={t} at={d * 0.7} s={72} c="#ffd23f">THOUSANDS OF YEARS AGO…</TopTitle>
  </g>
);
const mythArt: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#14100c" /><DesDefs /><Glow x={1180} y={540} r={760} k="O" o={0.25 + 0.06 * Math.sin(f / 3) + 0.04 * Math.sin(f / 5.3)} /><Mural x={1180} y={560} s={1.0} f={f} />
    <rect x={620} y={260} width={1120} height={600} fill="#ff9a3a" opacity={0.06 + 0.04 * Math.sin(f / 3.1)} style={{ mixBlendMode: "overlay" }} />
    <Torch x={560} y={520} f={f} s={1.2} /><Torch x={1800} y={520} f={f + 7} s={1.2} /><Dust f={f} n={40} c="#ffd27a" o={0.5} sp={0.3} /></g>
);
const mythQ: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#100c18" /><Glow x={1180} y={540} r={600} k="O" o={0.2} />
    <g transform={`translate(1180 600) scale(${pop(t, 0.1, 0.4)})`}><path d="M -260,160 L -200,-160 H 200 L 260,160 Z" fill="#2a2038" stroke="#ffb15a" strokeWidth={6} /><path d="M -150,-60 Q 0,-160 150,-60" stroke="#ffb15a" strokeWidth={8} fill="none" /><Txt x={0} y={60} s={90} c="#ffb15a">MYTH?</Txt></g>
    <TopTitle t={t} at={0.4} s={66}>RELIGION AND MYTHOLOGY…</TopTitle>
  </g>
);
const orElse: React.FC<SP> = ({ t, d, f }) => (
  <Desert f={f} mode="night" back={<Ziggurat x={1180} y={740} s={1.0} />}>
    <g transform={`translate(${1180 + Shake(t, 0.8, 6)} ${lerp(clamp(t / d), 260, 300, 0, 1)}) scale(${pop(t, 0.2, 0.5)})`}><Glow x={0} y={0} r={280 + 30 * Math.sin(f / 5)} k="C" o={0.7} /><UFO x={0} y={0} s={0.75} f={f} /></g>
    <Beam x={1180} y0={330} y1={720} w0={60} w1={260} f={f} o={fadeIn(t, 0.8)} />
    <g opacity={fadeIn(t, 0.9)}><Sparks x={1180} y={720} f={f} n={40} c="#cff6ff" spread={200} rise={380} /><Glow x={1180} y={730} r={340} k="C" o={0.4} /></g>
    <Robe x={760} y={980} s={1.2} f={f} up={1.2} c="#6a4a2a" />
  </Desert>
);
const titleCard: React.FC<SP> = ({ t, d, f }) => (
  <Desert f={f} mode="dusk" dim={0.35} back={<G><Pyramid x={1500} y={735} s={0.55} /><Pyramid x={1720} y={735} s={0.35} /></G>} top={<G>
    <Glow x={1160} y={260} r={520} k="O" o={0.3} /><Sparks x={1160} y={700} f={f} n={30} c="#ffd27a" spread={700} rise={600} />
    <g transform={`translate(1160 300) scale(${pop(t, 0.2, 0.5)})`}><Txt x={0} y={0} s={160} c="#fff3df">ANCIENT ALIENS</Txt><Txt x={0} y={100} s={64} c="#ffb07a" sp={5}>DID THEY VISIT OUR ANCESTORS?</Txt></g>
    <Badge x={1160} y={540} t={t} at={1.0} w={860}>MESOPOTAMIA · EGYPT · PERU</Badge></G>}>
  </Desert>
);

/* ============================ SECTION 1 — MESOPOTAMIA ============================ */
const tablet: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#16110c" /><Glow x={1180} y={560} r={700} k="O" o={0.25} />
    <g transform={`translate(0 ${(1 - ease(clamp(t / 0.8))) * 60})`}><Tablet x={1180} y={600} s={1.35} rot={-3} />
      <clipPath id="tabClip"><rect x={910} y={400} width={540} height={400} rx={50} transform="rotate(-3 1180 600)" /></clipPath>
      <g clipPath="url(#tabClip)"><rect x={700 + ((f * 9) % 1100)} y={300} width={120} height={600} fill="#fff6d0" opacity={0.25} transform="rotate(20 1180 600)" /></g></g>
    <Dust f={f} n={40} c="#ffd27a" o={0.5} sp={0.2} />
    <Badge x={1180} y={290} t={t} at={0.9} w={620}>CUNEIFORM · ~3200 BC</Badge>
  </g>
);
const anunnaki: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#120c1a" /><Glow x={1180} y={560} r={700} k="Y" o={0.18} />
    <Rays x={1180} y={480} f={f} c="#ffd27a" o={0.08} n={18} />
    <g transform={`translate(0 ${Math.sin(f / 25) * 8})`}><Deity x={1180} y={900} s={1.25} f={f} /></g>
    <Sparks x={1180} y={900} f={f} n={30} c="#ffd27a" spread={500} rise={600} />
    <g opacity={0.6 + 0.4 * Math.sin(f / 8)}><Glow x={1160} y={488} r={18} k="Y" o={1} /><Glow x={1200} y={488} r={18} k="Y" o={1} /></g>
    <Caption2 x={1180} y={300} s={86} c="#ffd27a" t={t} at={0.9}>THE ANUNNAKI</Caption2>
  </g>
);
const sitchin: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#0a0a18" /><Stars f={f} n={90} />
    <Glow x={850} y={600} r={360} k="Y" o={0.15 + 0.05 * Math.sin(f / 10)} /><g transform={`translate(0 ${Math.sin(f / 30) * 6})`}><Book x={850} y={600} s={0.95} rot={-4} /></g>
    <g transform={`translate(1460 560) scale(${pop(t, d * 0.55, 0.5)})`}><Planet x={0} y={0} r={140} f={f} />
      {[0, 1].map((i) => { const a = f / (30 + i * 20) + i * 2; return <circle key={i} cx={Math.cos(a) * (240 + i * 50)} cy={Math.sin(a) * (60 + i * 14)} r={14 - i * 4} fill="#d8c8b8" stroke={INK} strokeWidth={3} opacity={Math.sin(a) > -0.2 ? 1 : 0.5} />; })}<Txt x={0} y={260} s={56} c="#ff9a7a">"NIBIRU"</Txt></g>
    <Badge x={850} y={290} t={t} at={0.5} w={520}>Z. SITCHIN · 1976</Badge>
  </g>
);
const goldWorkers: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#0c0c16" />
    <g transform={`scale(${pop(t, 0.1, 0.4)})`} style={{ transformOrigin: "760px 560px" }}><Gold x={760} y={560} s={1.4} /><Sparks x={760} y={600} f={f} n={18} c="#fff6c0" spread={160} rise={200} /><Txt x={760} y={760} s={50} c="#ffd23f">GOLD</Txt></g>
    <Txt x={1060} y={580} s={110} c="#9aa6c8" o={fadeIn(t, d * 0.35)}>+</Txt>
    <g opacity={fadeIn(t, d * 0.45)}><Helix x={1400} y={540} h={420} f={f} /><Txt x={1400} y={810} s={50} c="#7dffb0">"ENGINEERED" HUMANS</Txt></g>
  </g>
);
const engineered: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#06100e" /><Glow x={1180} y={560} r={600} k="G" o={0.3} />
    <rect x={960} y={240} width={440} height={680} rx={220} fill="#0e2a24" stroke="#7dffb0" strokeWidth={6} opacity={0.8} />
    <Helix x={1180} y={560} h={600} f={f} c="#3aa874" /><Scan f={f} x0={960} x1={1400} y0={260} y1={900} c="#7dffb0" P={60} /><Sparks x={1180} y={900} f={f} n={24} c="#7dffb0" spread={200} rise={640} />
    <g opacity={fadeIn(t, 0.8, 1.2)}><Person x={1180} y={860} s={1.6} f={f} shirt="#5a7a70" pants="#2a3a36" /></g>
    {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M 980,${280 + ((f * 3 + i * 90) % 620)} H 1380`} stroke="#7dffb0" strokeWidth={2} opacity={0.4} />)}
    <Stamp x={1520} y={380} t={t} at={d * 0.6} c="#7dffb0" rot={6} s={60} w={420}>ENGINEERED?</Stamp>
  </g>
);
const reject: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#0c0c14" />
    <Book x={1180} y={600} s={0.95} />
    {[700, 1660].map((x, i) => <g key={x} opacity={fadeIn(t, 0.3 + i * 0.3)}><Person x={x} y={900} s={1.5} f={f} shirt={i ? "#3a4a6a" : "#5a3a3a"} pants="#22252f" look={i ? -3 : 3} /></g>)}
    <Stamp x={1180} y={600} t={t} at={d * 0.45} rot={-10} s={86} w={560}>REJECTED</Stamp>
  </g>
);
const deitiesText: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#14100c" />
    <Tablet x={800} y={560} s={0.9} rot={-2} seed={8} />
    <g transform="translate(1420 440)"><Txt x={0} y={0} s={64} c="#4be08a" o={fadeIn(t, 0.4)}>✓ RELIGIOUS DEITIES</Txt></g>
    <g transform="translate(1420 580)" opacity={fadeIn(t, d * 0.25)}><Txt x={0} y={0} s={64} c="#9aa6c8">ALIEN SCIENTISTS</Txt><path d="M -260,-20 H 260" stroke="#ff4a4a" strokeWidth={10} transform={`scale(${clamp((t - d * 0.3) / 0.3)} 1)`} /></g>
    <g transform={`translate(1420 760) scale(${pop(t, d * 0.6, 0.4)})`}><rect x={-300} y={-60} width={600} height={100} rx={12} fill="#2a1418" stroke="#ff5a5a" strokeWidth={5} /><Txt x={0} y={10} s={44} c="#ff9a8a" stroke={0}>CREDIBLE EVIDENCE: NONE</Txt></g>
  </g>
);

/* ============================ SECTION 2 — EGYPT ============================ */
const toEgypt: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#0e0c16" />
    <g transform="translate(820 560)"><Ziggurat x={0} y={120} s={0.6} /><Txt x={0} y={220} s={46} c="#fff3df" stroke={0}>MESOPOTAMIA</Txt></g>
    <path d={`M 1000,560 H ${1000 + 300 * ease(clamp((t - 0.4) / 0.6))}`} stroke="#ffd23f" strokeWidth={10} strokeLinecap="round" />
    <g opacity={fadeIn(t, 1.0)}>{[0, 1, 2].map((i) => <circle key={i} cx={1000 + ((f * 5 + i * 100) % 300)} cy={560} r={9} fill="#fff6c0" />)}</g><Dust f={f} n={30} c="#ffd27a" o={0.35} />
    <g transform={`translate(1520 560) scale(${pop(t, 0.9, 0.4)})`}><Pyramid x={0} y={120} s={0.5} /><Txt x={0} y={220} s={46} c="#ffd23f" stroke={0}>EGYPT</Txt></g>
  </g>
);
const giza: React.FC<SP> = ({ t, d, f }) => (
  <Desert f={f} mode="dusk" back={<G><Pyramid x={1180 + t * 8} y={740} s={1.0} /><Pyramid x={1620 + t * 6} y={740} s={0.6} /><Pyramid x={1800} y={740} s={0.32} /></G>}>
    <Birds f={f} n={6} y={300} />
    <g transform={`translate(${((t * 26) % 2400) - 300} 0)`}>{[0, 1, 2].map((i) => <g key={i} transform={`translate(${i * 120} ${780 + i * 6})`}><path d="M -40,0 Q -40,-40 -10,-44 Q 10,-70 30,-50 L 46,-60 L 40,-40 Q 40,0 40,0 M -34,0 V 30 M -20,0 V 32 M 22,0 V 32 M 34,0 V 30" stroke="#3a2418" strokeWidth={6} fill="#5a3a24" strokeLinejoin="round" /></g>)}</g>
    <Badge x={1180} y={240} t={t} at={d * 0.5} w={480}>~4,500 YEARS</Badge>
  </Desert>
);
const precision: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#0a1028" />
    {Array.from({ length: 20 }, (_, i) => <path key={i} d={`M ${i * 100},0 V ${H} M 0,${i * 100} H ${W}`} stroke="#1e2e5a" strokeWidth={2} />)}
    <g transform="translate(980 830)"><path d="M -340,0 L 0,-420 L 340,0 Z" fill="none" stroke="#9fd8ff" strokeWidth={6} />{Array.from({ length: 9 }, (_, i) => { const k = (i + 1) / 10; return <path key={i} d={`M ${-340 * (1 - k)},${-420 * k} H ${340 * (1 - k)}`} stroke="#9fd8ff" strokeWidth={2} opacity={0.6} />; })}</g>
    <Scan f={f} x0={600} x1={1400} y0={380} y1={860} P={80} />
    <Block x={1560} y={790} s={0.8} />
    <Compass x={1560} y={330} s={0.8} f={f} />
    {[["LIMESTONE BLOCKS", 1560, 845, 0.4], ["PRECISE BUILD", 980, 340, 1.2], ["CARDINAL ALIGNMENT", 1560, 530, 2.0]].map(([l, x, y, a]) => <g key={l as string} opacity={fadeIn(t, a as number)}><Txt x={x as number} y={y as number} s={40} c="#ffd23f" stroke={0.1}>{l}</Txt></g>)}
  </g>
);
const ufoPyramid: React.FC<SP> = ({ t, d, f }) => {
  const k = clamp((t - 0.5) / (d - 1));
  return (
    <Desert f={f} mode="night" back={<Pyramid x={1180} y={740} s={0.85} />}>
      <Glow x={1300} y={240} r={280} k="C" o={0.6} /><UFO x={1300} y={240} s={0.8} f={f} />
      <Beam x={1300} y0={290} y1={800} w0={60} w1={200} f={f} o={0.7} />
      <Sparks x={1300} y={800} f={f} n={36} c="#cff6ff" spread={160} rise={480} /><Glow x={1300} y={810} r={300} k="C" o={0.35} />
      <g transform={`rotate(${Math.sin(f / 12) * 6} 1300 ${lerp(k, 820, 520, 0, 1) - 40})`}><Block x={1300} y={lerp(k, 820, 520, 0, 1)} s={0.55} /></g>
      <SandBlow f={f * 2} y={760} c="#cfe8ff" n={12} o={0.35} />
    </Desert>
  );
};
const workers: React.FC<SP> = ({ t, d, f }) => (
  <Desert f={f} mode="day" back={<Pyramid x={1520} y={740} s={0.75} />}>
    <g transform={`translate(${-60 + t * 18} 0)`}><Sled x={1320} y={930} f={f} n={4} />{[0, 1, 2].map((i) => <circle key={i} cx={1240 + i * 80 - ((f * 2) % 80)} cy={942} r={12} fill="#7a5030" stroke={INK} strokeWidth={3} />)}
      <Sparks x={1480} y={940} f={f} n={20} c="#e8c890" spread={-200} rise={80} /></g>
    <g transform={`translate(760 360) rotate(-4) scale(${pop(t, d * 0.45, 0.4) * 0.75})`}><Papyrus x={0} y={0} /><Txt x={0} y={210} s={44} c="#fff3df">PAPYRUS RECORDS</Txt></g>
  </Desert>
);
const underestimate: React.FC<SP> = ({ t, d, f }) => (
  <Desert f={f} mode="dusk" back={<Pyramid x={1180} y={740} s={0.95} />} top={<Caption2 x={1180} y={300} s={76} c="#ffd27a" t={t} at={d * 0.45}>BUILT BY HUMAN HANDS</Caption2>}>
    <Birds f={f} n={5} y={320} />
    {[760, 900, 1460, 1600].map((x, i) => <Robe key={x} x={x} y={980 + (i % 2) * 14} s={1.0} f={f} up={0.2} c={["#e8dcc0", "#d8c8a0", "#e0d0b0", "#cdbf98"][i]} flip={i > 1} />)}
  </Desert>
);

/* ============================ SECTION 3 — NAZCA ============================ */
const peru: React.FC<SP> = ({ t, d, f }) => (
  <Desert f={f} mode="day" back={<path d="M 400,720 L 700,520 L 860,610 L 1080,470 L 1300,640 L 1500,540 L 1800,720 Z" fill="#8a6a5a" stroke={INK} strokeWidth={4} />}>
    <Birds f={f} n={3} y={340} seed={9} />
    <Badge x={1180} y={300} t={t} at={0.4} w={420}>PERU</Badge>
  </Desert>
);
const aerial: React.FC<SP> = ({ t, d, f }) => {
  const k = clamp(t / (d * 0.85));
  return (
    <Plateau f={f} k={k}>
      <g transform="translate(1000 470) scale(1.15) rotate(-12)"><Line d={HUMMING} k={k} /></g>
      <g transform="translate(1600 760) scale(1.1)"><Line d={spiralD} k={clamp(k * 1.3 - 0.2)} /></g>
      <g transform={`translate(${-400 + ((f * 7) % 2800)} ${700 - ((f * 2) % 600)}) rotate(-25)`} opacity={0.25}><path d="M -90,0 L 90,0 M -10,0 L -40,-70 M -10,0 L -40,70 M 70,0 L 90,-30 M 70,0 L 90,30" stroke="#000" strokeWidth={22} strokeLinecap="round" /></g>
    </Plateau>
  );
};
const nazcaTitle: React.FC<SP> = ({ t, d, f }) => (
  <Plateau f={f}>
    <g transform={`translate(1180 600) scale(${1.4 + t * 0.03}) rotate(-12)`}><Line d={HUMMING} k={1} w={10} /><path d={HUMMING} pathLength={1} strokeDasharray="0.06 0.94" strokeDashoffset={-((f / 90) % 1)} fill="none" stroke="#fff6d0" strokeWidth={14} strokeLinecap="round" opacity={0.9} /></g>
    <rect width={W} height={H} fill="#000" opacity={0.2} />
    <g transform={`translate(1180 300) scale(${pop(t, 0.3, 0.4)})`}><Txt x={0} y={0} s={110} c="#fff3df">THE NAZCA LINES</Txt></g>
  </Plateau>
);
const landing: React.FC<SP> = ({ t, d, f }) => {
  const k = clamp(t / d);
  return (
    <Plateau f={f}>
      <g transform="translate(1180 600)"><path d="M -60,380 L -20,-380 L 20,-380 L 60,380 Z" fill="#e8cfa0" opacity={0.7} />{Array.from({ length: 8 }, (_, i) => <rect key={i} x={-6} y={-340 + i * 90} width={12} height={40} fill="#fff3df" opacity={0.8} />)}{Array.from({ length: 8 }, (_, i) => <g key={`l${i}`} opacity={Math.floor(f / 4) % 8 === 7 - i ? 1 : 0.2}><circle cx={-64 + i * -2} cy={340 - i * 96} r={8} fill="#ff4a4a" /><circle cx={64 + i * 2} cy={340 - i * 96} r={8} fill="#ff4a4a" /></g>)}</g>
      <g transform={`translate(${lerp(k, 1700, 1260, 0, 1)} ${lerp(k, 200, 420, 0, 1)}) scale(${lerp(k, 0.4, 0.8, 0, 1)})`}><Glow x={0} y={0} r={200} k="C" o={0.6} /><UFO x={0} y={0} f={f} /></g>
      <Caption2 x={900} y={300} s={66} c="#9fe8ff" t={t} at={0.5}>LANDING STRIPS?</Caption2>
    </Plateau>
  );
};
const ritual: React.FC<SP> = ({ t, d, f }) => (
  <Desert f={f} mode="dusk" sun={false}>
    <path d="M 300,960 L 1900,860" stroke="#f0dab0" strokeWidth={12} opacity={0.7} />
    {[0, 3].map((i) => <Torch key={`t${i}`} x={700 + i * 170 + t * 22 + 30} y={950 - i * 12 - 190} f={f + i * 5} s={0.8} />)}
    {Array.from({ length: 6 }, (_, i) => <Robe key={i} x={700 + i * 170 + t * 22} y={950 - i * 12} s={0.85} f={f + i * 9} up={i === 0 ? 1 : 0.2} c={["#b8442a", "#2a6a8a", "#c8942a", "#6a3a8a", "#b8442a", "#2a6a8a"][i]} flip />)}
    <g transform={`translate(1480 380) scale(${pop(t, d * 0.55, 0.4)})`}><Glow x={0} y={0} r={160} k="C" o={0.5} /><path d="M 0,-90 Q 70,10 70,40 A 70,70 0 1 1 -70,40 Q -70,10 0,-90 Z" fill="#6ab0ff" stroke={INK} strokeWidth={6} /><Txt x={0} y={170} s={44} c="#9fe8ff">WATER RITUALS?</Txt></g>
    <g transform={`translate(900 380) scale(${pop(t, d * 0.2, 0.4)})`}><Txt x={0} y={0} s={50} c="#fff3df">CEREMONIAL WALKWAYS</Txt></g>
  </Desert>
);
const debated: React.FC<SP> = ({ t, d, f }) => (
  <Plateau f={f}>
    <g transform="translate(1100 560) scale(0.9) rotate(-12)"><Line d={HUMMING} k={1} /></g>
    {[[760, 300], [1500, 360], [1700, 760], [900, 820]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y}) scale(${pop(t, 0.3 + i * 0.25, 0.3)})`}><Txt x={0} y={0} s={120} c="#ffd23f">?</Txt></g>)}
    <Stamp x={1180} y={560} t={t} at={1.0} c="#ffd23f" rot={-6} s={80} w={560}>DEBATED</Stamp>
  </Plateau>
);

/* ============================ SECTION 4 — EZEKIEL ============================ */
const sacredText: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#100c0a" /><Glow x={1180} y={560} r={700} k="O" o={0.3} />
    <g transform="translate(1180 620)"><path d="M -420,-200 Q -210,-250 0,-200 Q 210,-250 420,-200 V 220 Q 210,170 0,220 Q -210,170 -420,220 Z" fill="#e6cf92" stroke={INK} strokeWidth={7} /><path d="M 0,-200 V 220" stroke={INK} strokeWidth={5} /><path d={`M 0,-200 Q ${200 - Math.abs(Math.sin(f / 20)) * 120},-260 ${400 - Math.abs(Math.sin(f / 20)) * 380},-200 V 220 Q 200,170 0,220 Z`} fill="#f0dca4" stroke={INK} strokeWidth={4} opacity={Math.abs(Math.sin(f / 20)) > 0.2 ? 0.9 : 0} />
      {Array.from({ length: 9 }, (_, i) => <g key={i}><path d={`M -380,${-150 + i * 40} H -40`} stroke="#5a3a20" strokeWidth={4} opacity={0.6} strokeDasharray="30 8 50 8" /><path d={`M 40,${-150 + i * 40} H 380`} stroke="#5a3a20" strokeWidth={4} opacity={0.6} strokeDasharray="44 8 26 8" /></g>)}</g>
    <Torch x={640} y={760} f={f} s={1.1} /><Torch x={1720} y={760} f={f + 9} s={1.1} /><Dust f={f} n={30} c="#ffd27a" o={0.45} sp={0.2} />
    <TopTitle t={t} at={0.4} s={72} c="#ffd27a">ANCIENT RELIGIOUS LITERATURE</TopTitle>
  </g>
);
const ezekiel: React.FC<SP> = ({ t, d, f }) => (
  <g><rect width={W} height={H} fill="#0e0810" /><Stars f={f} n={60} />
    <g opacity={fadeIn(t, 0.2, 1.2)}><Rays x={1240} y={430} f={f} c="#ffb15a" o={0.1} n={20} /><Wheels x={1240} y={430} s={0.85 + 0.05 * clamp(t / d)} f={f} /><Sparks x={1240} y={560} f={f} n={50} c="#ffb15a" spread={500} rise={500} /></g>
    {(f % 70) < 4 && <g><rect width={W} height={H} fill="#fff6d0" opacity={0.25} /><path d={`M ${1240 + ((f * 37) % 300) - 150},0 L 1180,180 L 1260,200 L 1200,420`} stroke="#fff" strokeWidth={6} fill="none" /></g>}
    <path d="M 400,1080 Q 900,880 1900,960 V 1080 Z" fill="#1a1018" stroke={INK} strokeWidth={4} />
    <Robe x={720} y={1000} s={1.3} f={f} up={1.3} c="#5a3a2a" />
  </g>
);
const spacecraftRead: React.FC<SP> = ({ t, d, f }) => {
  const k = clamp((t - 0.6) / 1.2);
  return (
    <g><Dark c="#0a1028" />{Array.from({ length: 20 }, (_, i) => <path key={i} d={`M ${i * 100},0 V ${H} M 0,${i * 100} H ${W}`} stroke="#1e2e5a" strokeWidth={2} />)}
      <Scan f={f} P={70} />
      <g opacity={1 - k}><Wheels x={1180} y={560} s={0.7} f={f} fire={0.4} /></g>
      <g opacity={k}><g transform="translate(1180 560)"><ellipse rx={380} ry={90} fill="none" stroke="#9fd8ff" strokeWidth={6} /><ellipse cy={-70} rx={160} ry={100} fill="none" stroke="#9fd8ff" strokeWidth={6} />{[-240, 0, 240].map((x) => <circle key={x} cx={x} cy={40} r={40} fill="none" stroke="#9fd8ff" strokeWidth={5} />)}<path d="M -380,0 H 380" stroke="#9fd8ff" strokeWidth={2} strokeDasharray="12 8" /></g>
        <Txt x={1180} y={760} s={50} c="#9fd8ff">"SPACECRAFT"?</Txt></g>
    </g>
  );
};
const divine: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#140e08" />
    <g transform="translate(1180 520)">{Array.from({ length: 24 }, (_, i) => <path key={i} d="M 0,0 L -30,-700 L 30,-700 Z" fill="#ffd27a" opacity={0.12} transform={`rotate(${i * 15 + f / 5})`} />)}</g>
    <Glow x={1180} y={520} r={420 + 30 * Math.sin(f / 12)} k="Y" o={0.8} /><Sparks x={1180} y={700} f={f} n={40} c="#fff6c0" spread={600} rise={600} />
    <g transform={`translate(1180 520) scale(${pop(t, 0.3, 0.5)})`}><circle r={120} fill="#fff6d0" stroke="#ffd23f" strokeWidth={8} /><path d="M 0,-70 V 70 M -50,-20 H 50" stroke="#c8942a" strokeWidth={14} strokeLinecap="round" /></g>
    <Caption2 x={1180} y={300} s={66} c="#ffd27a" t={t} at={d * 0.4}>A DIVINE VISION</Caption2>
  </g>
);
const witness: React.FC<SP> = ({ t, d, f }) => (
  <Desert f={f} mode="night" sun={false}>
    <g transform={`translate(${1420 + Shake(t, 0.3, 5)} ${300 + Math.sin(f / 20) * 10})`}><Glow x={0} y={0} r={320 + 40 * Math.sin(f / 5)} k="C" o={0.8} /><UFO x={0} y={0} s={0.9} f={f} /></g>
    <Beam x={1420} y0={360} y1={860} w0={60} w1={240} f={f} o={0.55} /><Sparks x={1420} y={860} f={f} n={30} c="#cff6ff" spread={200} rise={420} />
    <rect width={W} height={H} fill="#9fe8ff" opacity={0.05 + 0.03 * Math.sin(f / 5)} />
    <Robe x={760} y={990} s={1.4} f={f} up={1.4} c="#6a4a2a" /><Robe x={930} y={1000} s={1.1} f={f} up={0.8} c="#8a5a3a" />
    <Badge x={900} y={300} t={t} at={0.6} w={520}>~2,500 YEARS AGO</Badge>
  </Desert>
);
const noWords: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#0b0d18" /><Cards items={["ENGINES", "SPACECRAFT", "ROBOTICS", "A.I."]} t={t} d={d} cross /></g>
);
const SplitMG: React.FC<{ t: number; f: number; hi: 0 | 1 }> = ({ t, f, hi }) => (
  <g><Dark c="#0a0a14" />
    <g opacity={hi === 0 ? 1 : 0.3}><Gear x={850} y={520} r={170} f={f} /><Gear x={1010} y={380} r={70} f={-f * 2.4} c="#6a7aa0" />{hi === 0 && (f % 24) < 3 && <path d={`M 700,${360 + (f % 7) * 10} l 40,30 l -20,10 l 50,40`} stroke="#9fe8ff" strokeWidth={5} fill="none" />}<Txt x={850} y={820} s={110} c="#9fe8ff">MACHINE?</Txt></g>
    <g opacity={hi === 1 ? fadeIn(t, 0.1) : 0.25}><Glow x={1510} y={520} r={340} k="Y" o={0.7} />{Array.from({ length: 16 }, (_, i) => <path key={i} d="M 0,-150 V -230" stroke="#ffd23f" strokeWidth={8} strokeLinecap="round" transform={`translate(1510 520) rotate(${i * 22.5 + f / 3})`} />)}<circle cx={1510} cy={520} r={130} fill="#fff6d0" stroke="#ffd23f" strokeWidth={8} /><Txt x={1510} y={820} s={110} c="#ffd23f">GOD?</Txt></g>
  </g>
);
const machine: React.FC<SP> = ({ t, f }) => <SplitMG t={t} f={f} hi={0} />;
const god: React.FC<SP> = ({ t, f }) => <SplitMG t={t} f={f} hi={1} />;

/* ============================ SECTION 5 — THE EVIDENCE ============================ */
const hypothesis: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#08091a" /><Stars f={f} n={120} />
    <ShootingStars f={f} seed={7} />
    <g transform={`translate(1180 ${560 + Math.sin(f / 30) * 20}) rotate(${Math.sin(f / 45) * 8}) scale(${pop(t, 0.2, 0.5)})`}><Glow x={0} y={0} r={300} k="C" o={0.4} /><Astronaut x={0} y={160} s={0.9} f={f} /></g>
    <TopTitle t={t} at={0.5} s={70}>THE ANCIENT ASTRONAUT HYPOTHESIS</TopTitle>
  </g>
);
const similarMyths: React.FC<SP> = ({ t, d, f }) => {
  const pins: [number, number, string][] = [[-120, -60, "MESOPOTAMIA"], [-170, 20, "EGYPT"], [210, 60, "INDIA"], [-330, 140, "PERU"], [300, -80, "CHINA"]];
  return (
    <g><Dark c="#08091a" /><Stars f={f} n={80} /><DesDefs />
      <Globe x={1180} y={600} r={330} f={f} />
      {pins.map(([a, b, l], i) => <g key={l} transform={`translate(${1180 + a} ${600 + b}) scale(${pop(t, 0.3 + i * 0.4, 0.3)})`}><circle r={16} fill="#ffd23f" stroke={INK} strokeWidth={4} /><path d="M 0,-16 V -70" stroke="#ffd23f" strokeWidth={3} /><Txt x={0} y={-80} s={30} c="#fff3df">{l}</Txt></g>)}
      <g transform="translate(1180 600)" opacity={fadeIn(t, d * 0.7)}>{pins.slice(1).map(([a, b], i) => <path key={i} d={`M ${pins[0][0]},${pins[0][1]} Q ${(a + pins[0][0]) / 2},${-260} ${a},${b}`} stroke="#ffd23f" strokeWidth={3} fill="none" strokeDasharray="10 8" />)}</g>
    </g>
  );
};
const notContact: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#0c0c16" />
    <g transform="translate(850 560)"><Mural x={0} y={0} s={0.38} f={f} /><Txt x={0} y={180} s={46} c="#fff3df" stroke={0}>SIMILAR MYTHS</Txt></g>
    <Txt x={1180} y={600} s={150} c="#ff5a5a" o={fadeIn(t, 0.6)}>≠</Txt>
    <g transform={`translate(1520 520) scale(${pop(t, 1.0, 0.4)})`}><UFO x={0} y={0} s={0.6} f={f} /><Txt x={0} y={220} s={46} c="#9fe8ff" stroke={0}>ALIEN CONTACT</Txt></g>
  </g>
);
const nature: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#0a0c18" />
    <Stars f={f} n={70} />
    {["sun", "moon", "stars", "storm"].map((k, i) => <g key={k} transform={`translate(${700 + i * 330} ${540 + Math.sin(f / 16 + i * 1.3) * 14}) scale(${pop(t, 0.2 + i * d * 0.17, 0.35) * 1.3})`}><Icon k={k} f={f} /></g>)}
    <TopTitle t={t} at={d * 0.75} s={66}>THE SAME SKY, EVERYWHERE</TopTitle>
  </g>
);
const lookUp: React.FC<SP> = ({ t, d, f }) => (
  <Desert f={f} mode="night" sun={false}>
    <path d="M 500,980 Q 1000,820 1600,980 Z" fill="#120e1a" stroke={INK} strokeWidth={4} />
    {[880, 1020, 1160, 1300].map((x, i) => <Robe key={x} x={x} y={930 - (i === 1 || i === 2 ? 30 : 0)} s={0.95} f={f} up={i % 2 ? 1.2 : 0.4} c={["#6a4a2a", "#5a3a5a", "#3a4a6a", "#6a3a2a"][i]} />)}
    <Glow x={1180} y={200} r={500} k="C" o={0.2} />
  </Desert>
);
const noProof: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#090b14" />
    <g transform="translate(1180 600)"><rect x={-520} y={-250} width={1040} height={500} rx={20} fill="#13192b" stroke="#4a78d0" strokeWidth={6} />
      {["SPACECRAFT", "ALIEN REMAINS", "ALIEN TECHNOLOGY"].map((w, i) => <g key={w} transform={`translate(-440 ${-150 + i * 150})`} opacity={fadeIn(t, 0.4 + i * 0.7)}><rect x={0} y={-36} width={72} height={72} fill="none" stroke="#9aa6c8" strokeWidth={5} /><path d="M 14,-22 L 58,22 M 58,-22 L 14,22" stroke="#ff5a5a" strokeWidth={8} /><Txt x={110} y={18} s={60} a="start" c="#fff3df" stroke={0}>{w}</Txt><Txt x={850} y={18} s={40} a="end" c="#ff5a5a" stroke={0}>NOT FOUND</Txt></g>)}
    </g>
    <Caption2 x={1180} y={280} s={66} c="#ff9a8a" t={t} at={0.2}>VERIFIED EVIDENCE</Caption2>
  </g>
);
const seti: React.FC<SP> = ({ t, d, f }) => (
  <Desert f={f} mode="night" sun={false}>
    <g transform={`translate(1260 880) rotate(${Math.sin(f / 60) * 3} 0 -200)`}><path d="M -20,0 L -60,-180 M 20,0 L 60,-180" stroke="#9aa6c8" strokeWidth={14} /><g transform="rotate(-25 0 -220)"><path d="M -220,-220 Q 0,-60 220,-220 Z" fill="#cfd6e4" stroke={INK} strokeWidth={7} /><path d="M 0,-160 L 0,-320" stroke="#9aa6c8" strokeWidth={8} /><circle cx={0} cy={-330} r={16} fill="#ff4a4a" stroke={INK} strokeWidth={4} /></g></g>
    {[0, 1, 2].map((i) => { const k = ((f / 40 + i / 3) % 1); return <circle key={i} cx={1140} cy={420} r={40 + k * 300} fill="none" stroke="#9fe8ff" strokeWidth={4} opacity={0.6 * (1 - k)} />; })}
    <Badge x={900} y={300} t={t} at={d * 0.4} w={800} c="#9fe8ff">A REAL SCIENTIFIC QUESTION</Badge>
  </Desert>
);
const galaxies: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#03040c" /><Stars f={f} n={200} h={1080} />
    <Galaxy x={1200} y={580} s={1.0 + 0.04 * Math.sin(f / 50)} f={f} /><ShootingStars f={f} seed={3} />
    <g transform="translate(700 860) scale(0.25)"><Galaxy x={0} y={0} f={f + 40} /></g><g transform="translate(1720 300) scale(0.2)"><Galaxy x={0} y={0} f={f + 80} /></g>
    <TopTitle t={t} at={d * 0.3} s={74} c="#9fe8ff">BILLIONS OF GALAXIES</TopTitle>
  </g>
);
const earthQ: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#03040c" /><Stars f={f} n={160} h={1080} /><DesDefs />
    <Globe x={1180} y={600} r={260} f={f} />
    <g transform={`translate(1600 330) scale(${pop(t, d * 0.4, 0.4)})`}><Txt x={0} y={0} s={160} c="#ffd23f">?</Txt></g>
    <path d={`M 1900,760 Q ${lerp(clamp(t / d), 1840, 1700, 0, 1)},735 ${lerp(clamp(t / d), 1820, 1560, 0, 1)},720`} stroke="#9fe8ff" strokeWidth={4} fill="none" opacity={0.4} />
    <g transform={`translate(${lerp(clamp(t / d), 1820, 1560, 0, 1)} 720)`}><Glow x={0} y={0} r={70} k="C" o={0.6} /><UFO x={0} y={0} s={0.25} f={f} /></g>
  </g>
);

/* ============================ SECTION 6 — THE ENDING ============================ */
const fascinating: React.FC<SP> = ({ t, d, f }) => (
  <Desert f={f} mode="night" back={<G><Pyramid x={1100} y={740} s={0.8} night /><Pyramid x={1560} y={740} s={0.5} night /></G>}>
    <g transform={`translate(1400 ${250 + Math.sin(f / 25) * 12})`}><Glow x={0} y={0} r={180} k="C" o={0.5} /><UFO x={0} y={0} s={0.4} f={f} /></g>
  </Desert>
);
const fourWords: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#0b0d18" /><Cards items={["MYTHOLOGY", "HISTORY", "TECHNOLOGY", "HUMANITY"]} t={t} d={d} c="#ffd23f" /></g>
);
const finalThought: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#06070f" /><Glow x={1180} y={540} r={500} k="C" o={0.2} />
    <g transform={`translate(1180 560) scale(${pop(t, 0.2, 0.5)})`}><Txt x={0} y={0} s={120} c="#fff3df">ONE FINAL</Txt><Txt x={0} y={130} s={120} c="#9fe8ff">THOUGHT</Txt></g>
  </g>
);
const future: React.FC<SP> = ({ t, d, f }) => (
  <Desert f={f} mode="dusk" sun={false} back={<Ruins f={f} />}>
    <g transform="translate(1180 330)"><Badge x={0} y={0} t={t} at={0.5} w={780} c="#9fe8ff">THOUSANDS OF YEARS LATER</Badge></g>
    <path d={`M 940,760 L ${1400 + Math.sin(f / 20) * 200},${600 + Math.cos(f / 25) * 60} L ${1450 + Math.sin(f / 20) * 200},${720 + Math.cos(f / 25) * 60} Z`} fill="#cff6ff" opacity={0.18} />
    <Alien x={900 + Math.sin(f / 40) * 20} y={960} s={1.1} f={f} /><Alien x={1100} y={980} s={0.95} f={f} ph={20} />
  </Desert>
);
const artifacts: React.FC<SP> = ({ t, d, f }) => {
  const items: [string, React.ReactNode][] = [
    ["STATUES", <g><rect x={-70} y={-20} width={140} height={60} fill="#8a8a7a" stroke={INK} strokeWidth={5} /><Robe x={0} y={-20} s={0.9} f={0} c="#9a9a8a" up={1} /></g>],
    ["RELIGIOUS ART", <g transform="scale(0.3)"><Mural x={0} y={-200} f={f} /></g>],
    ["BROKEN COMPUTERS", <g><path d="M -110,0 L -90,-140 H 90 L 110,0 Z" fill="#2a2e3a" stroke={INK} strokeWidth={6} /><path d="M -80,-130 H 80 L 64,-14 H -64 Z" fill="#1a2a3a" /><path d="M -40,-130 L -10,-80 L -30,-50 L 10,-14" stroke="#9fe8ff" strokeWidth={4} fill="none" /><rect x={-130} y={0} width={260} height={24} fill="#4a4e5a" stroke={INK} strokeWidth={5} /></g>],
    ["ASTRONAUTS", <g><rect x={-110} y={-210} width={220} height={230} fill="#1a1e2a" stroke="#c8a060" strokeWidth={10} /><Astronaut x={0} y={10} s={0.62} f={f} /></g>],
  ];
  return (
    <g><Dark c="#1a120c" /><Glow x={1180} y={560} r={800} k="O" o={0.2} /><Glow x={700 + ((f * 6) % 1200)} y={560} r={260} k="Y" o={0.25} /><Dust f={f} n={30} c="#ffd27a" o={0.4} sp={0.2} />
      {items.map(([l, ico], i) => <g key={l} transform={`translate(${720 + i * 340} 600) scale(${pop(t, 0.2 + i * d * 0.2, 0.35)})`}><g transform="translate(0 -20)">{ico}</g><Txt x={0} y={130} s={36} c="#fff3df" stroke={0.1}>{l}</Txt></g>)}
    </g>
  );
};
const misread: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#140c18" /><Glow x={1300} y={500} r={600} k="C" o={0.2} />
    <g transform="translate(1440 600)"><rect x={-150} y={-320} width={300} height={360} fill="#1a1e2a" stroke="#c8a060" strokeWidth={10} /><Astronaut x={0} y={20} s={0.95} f={f} /></g>
    <Alien x={820} y={960} s={1.4} f={f} />
    <g transform={`translate(980 330) scale(${pop(t, d * 0.35, 0.4)})`}><ellipse rx={260} ry={110} fill="#fff3df" stroke={INK} strokeWidth={6} /><path d="M -120,90 L -180,180 L -60,100" fill="#fff3df" stroke={INK} strokeWidth={6} /><Txt x={0} y={20} s={64} c="#1a1d2b" stroke={0}>A ROBOT GOD?</Txt></g>
  </g>
);
const sameMistake: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#0c0c16" />
    <g transform="translate(860 580)"><Mural x={0} y={0} s={0.5} f={f} /><Txt x={0} y={220} s={44} c="#fff3df" stroke={0}>ANCIENT ART</Txt></g>
    <Txt x={1200} y={600} s={110} c="#ffd23f" o={fadeIn(t, 0.5)}>⇄</Txt>
    <g transform="translate(1540 580)"><rect x={-150} y={-280} width={300} height={330} fill="#1a1e2a" stroke="#c8a060" strokeWidth={10} /><Astronaut x={0} y={30} s={0.8} f={f} /><Txt x={0} y={220} s={44} c="#fff3df" stroke={0}>OUR ART</Txt></g>
    <TopTitle t={t} at={d * 0.4} s={72} c="#ff9a7a">THE SAME MISTAKE?</TopTitle>
  </g>
);
const hidden: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#0c0a08" />
    <rect x={0} y={420} width={W} height={660} fill="#5a3e26" />
    {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M 0,${460 + i * 100} Q 900,${430 + i * 100} 1920,${470 + i * 100}`} stroke="#3a2816" strokeWidth={4} />)}
    <path d="M 820,420 Q 900,760 1180,780 Q 1460,760 1540,420 Z" fill="#2a1c10" stroke={INK} strokeWidth={5} />
    <Sparks x={1180} y={720} f={f} n={30} c="#cff6ff" spread={260} rise={300} /><Dust f={f} n={20} c="#d8b080" y0={420} y1={1000} o={0.4} sp={0.2} />
    <g transform="translate(1180 700)"><Glow x={0} y={0} r={260} k="C" o={0.4 + 0.2 * Math.sin(f / 10)} /><ellipse rx={150} ry={40} fill="#9aa6b8" stroke={INK} strokeWidth={6} /><ellipse cy={-24} rx={70} ry={32} fill="#cfe0ef" stroke={INK} strokeWidth={5} /></g>
    <rect x={0} y={0} width={W} height={420} fill="#0c0a14" />
    <Caption2 x={1180} y={300} s={76} c="#9fe8ff" t={t} at={d * 0.4}>STILL UNDISCOVERED?</Caption2>
  </g>
);
const speculation: React.FC<SP> = ({ t, d, f }) => (
  <g><Dark c="#0a0a14" />
    <g transform="translate(1180 560)" opacity={0.5}><Pyramid x={-300} y={140} s={0.5} night /><g transform="translate(300 40)"><UFO x={0} y={0} s={0.6} f={f} /></g></g>
    <Stamp x={1180} y={480} t={t} at={0.5} rot={-6} s={84} w={720}>SPECULATION</Stamp>
    <Stamp x={1180} y={700} t={t} at={d * 0.5} c="#9aa6c8" rot={3} s={60} w={760}>NOT ESTABLISHED HISTORY</Stamp>
  </g>
);
const remains: React.FC<SP> = ({ t, d, f }) => (
  <Desert f={f} mode="night" sun={false} back={<Pyramid x={1260} y={740} s={0.7} night />} top={<Caption2 x={1180} y={300} s={86} t={t} at={0.3}>BUT THE QUESTION REMAINS…</Caption2>} dim={0.15} />
);
const lookingBack: React.FC<SP> = ({ t, d, f }) => {
  const k = clamp((t - d * 0.45) / 1.5);
  return (
    <Desert f={f} mode="night" sun={false}>
      <g transform="translate(1260 300)" opacity={k}><Rays x={0} y={0} f={f} c="#9fe8ff" o={0.08} n={16} /><Glow x={0} y={0} r={380} k="C" o={0.5} /><path d="M -260,0 Q 0,-170 260,0 Q 0,170 -260,0 Z" fill="none" stroke="#9fe8ff" strokeWidth={8} /><circle r={80} fill="none" stroke="#9fe8ff" strokeWidth={8} /><circle r={36 * (0.8 + 0.2 * Math.sin(f / 9))} fill="#9fe8ff" />{Math.floor(f % 120) < 5 && <path d="M -270,0 Q 0,-20 270,0 Q 0,20 -270,0 Z" fill="#1e1a40" />}</g>
      <Robe x={860} y={990} s={1.5} f={f} up={1.3} c="#5a3a2a" />
    </Desert>
  );
};
const outro: React.FC<SP> = ({ t, d, f }) => (
  <g>
    <Dark c="#0a0d16" /><Burst f={f} /><Glow x={960} y={480} r={800} k="R" o={0.45} />
    <g transform={`translate(960 210) scale(${pop(t, 0.3, 0.45)})`}><Txt x={0} y={0} s={120} c="#fff3df" sp={4}>ESCAPE ANOMALY</Txt><Txt x={0} y={92} s={70} c="#ff6a5a" sp={12}>STORIES</Txt></g>
  </g>
);
const questionUnknown: React.FC<SP> = ({ t, d, f }) => (
  <Desert f={f} mode="night" sun={false} dim={0.2} back={<Pyramid x={1500} y={740} s={0.45} night />} top={<G>
    <g transform={`translate(1180 280) scale(${pop(t, 0.3, 0.5)})`}><Txt x={0} y={0} s={130} c="#fff3df">QUESTION</Txt><Txt x={0} y={140} s={130} c="#9fe8ff">THE UNKNOWN</Txt></g>
    <g opacity={fadeIn(t, Math.max(1.5, d - 5.2), 0.8)} transform="translate(1180 540)">
      <Txt x={0} y={0} s={30} c="#9aa6c8" w={500} sp={4}>BASED ON</Txt>
      <Txt x={0} y={42} s={34} c="#fff3df" w={500} stroke={0.25}>SUMERIAN TEXTS · ARCHAEOLOGY AT GIZA AND NAZCA</Txt>
      <Txt x={0} y={84} s={34} c="#fff3df" w={500} stroke={0.25}>THE BOOK OF EZEKIEL · Z. SITCHIN, THE 12TH PLANET (1976)</Txt>
    </g></G>} />
);

export const SCENES: Record<string, React.FC<any>> = {
  hookSky, beforeTech, mythArt, mythQ, orElse, brand, subscribe, titleCard,
  tablet, anunnaki, sitchin, goldWorkers, engineered, reject, deitiesText,
  toEgypt, giza, precision, ufoPyramid, workers, underestimate,
  peru, aerial, nazcaTitle, landing, ritual, debated,
  sacredText, ezekiel, spacecraftRead, divine, witness, noWords, machine, god,
  hypothesis, similarMyths, notContact, nature, lookUp, noProof, seti, galaxies, earthQ,
  fascinating, fourWords, finalThought, future, artifacts, misread, sameMistake, hidden, speculation, remains, lookingBack, outro, questionUnknown,
};

/** at = [section, line] where the shot starts (it runs until the next shot starts). host: where the avatar sits. */
export type Shot = { id: string; at: [number, number]; host?: "corner" | "center"; tag?: { k: "DOCUMENTED" | "REPORTED" | "DISPUTED" | "ACCOUNT"; t: string }; tagAt?: number };
export const SHOTS: Shot[] = [
  { id: "hookSky", at: [0, 0] }, { id: "beforeTech", at: [0, 1] }, { id: "mythArt", at: [0, 2], tag: { k: "ACCOUNT", t: "AS ANCIENT MYTHS DESCRIBE IT" } },
  { id: "mythQ", at: [0, 3] }, { id: "orElse", at: [0, 4] },
  { id: "brand", at: [0, 5], host: "center" }, { id: "subscribe", at: [0, 6], host: "center" }, { id: "titleCard", at: [0, 7] },
  { id: "tablet", at: [1, 0], tag: { k: "DOCUMENTED", t: "ONE OF THE EARLIEST WRITING SYSTEMS" } }, { id: "anunnaki", at: [1, 1], tag: { k: "DOCUMENTED", t: "SUMERIAN DEITIES" } },
  { id: "sitchin", at: [1, 2], tag: { k: "DISPUTED", t: "SITCHIN'S THEORY" } }, { id: "goldWorkers", at: [1, 3], tag: { k: "DISPUTED", t: "HIS INTERPRETATION, NOT EVIDENCE" } },
  { id: "engineered", at: [1, 4] }, { id: "reject", at: [1, 5], tag: { k: "DOCUMENTED", t: "SCHOLARS REJECT HIS TRANSLATIONS" } },
  { id: "deitiesText", at: [1, 6], tag: { k: "DOCUMENTED", t: "NO CREDIBLE EVIDENCE FOR HIS CLAIMS" } },
  { id: "toEgypt", at: [2, 0] }, { id: "giza", at: [2, 1], tag: { k: "DOCUMENTED", t: "BUILT AROUND 2560 BC" } }, { id: "precision", at: [2, 2], tag: { k: "DOCUMENTED", t: "ALIGNED TO THE CARDINAL DIRECTIONS" } },
  { id: "ufoPyramid", at: [2, 3], tag: { k: "DISPUTED", t: "ANCIENT ASTRONAUT THEORY" } }, { id: "workers", at: [2, 4], tag: { k: "DOCUMENTED", t: "WORKERS' TOWN & WADI AL-JARF PAPYRI" } },
  { id: "underestimate", at: [2, 5] },
  { id: "peru", at: [3, 0] }, { id: "aerial", at: [3, 1], tag: { k: "DOCUMENTED", t: "GEOGLYPHS IN SOUTHERN PERU" } }, { id: "nazcaTitle", at: [3, 2], tag: { k: "DOCUMENTED", t: "NAZCA CULTURE, ~500 BC–500 AD" } },
  { id: "landing", at: [3, 3], tag: { k: "DISPUTED", t: "LANDING-STRIP THEORY" } }, { id: "ritual", at: [3, 4], tag: { k: "REPORTED", t: "THE MAIN ARCHAEOLOGICAL VIEW" } }, { id: "debated", at: [3, 5] },
  { id: "sacredText", at: [4, 0] }, { id: "ezekiel", at: [4, 1], tag: { k: "DOCUMENTED", t: "BOOK OF EZEKIEL, CHAPTER 1" } },
  { id: "spacecraftRead", at: [4, 2], tag: { k: "DISPUTED", t: "A MODERN INTERPRETATION" } }, { id: "divine", at: [4, 3], tag: { k: "DOCUMENTED", t: "THE TRADITIONAL READING" } },
  { id: "witness", at: [4, 4] }, { id: "noWords", at: [4, 5] }, { id: "machine", at: [4, 6] }, { id: "god", at: [4, 7] },
  { id: "hypothesis", at: [5, 0] }, { id: "similarMyths", at: [5, 1], tag: { k: "DISPUTED", t: "THE SUPPORTERS' ARGUMENT" } },
  { id: "notContact", at: [5, 2] }, { id: "nature", at: [5, 3] }, { id: "lookUp", at: [5, 4] },
  { id: "noProof", at: [5, 5], tag: { k: "DOCUMENTED", t: "NONE VERIFIED TO DATE" } }, { id: "seti", at: [5, 6], tag: { k: "DOCUMENTED", t: "AN ACTIVE FIELD OF SCIENCE" } },
  { id: "galaxies", at: [5, 7] }, { id: "earthQ", at: [5, 8] },
  { id: "fascinating", at: [6, 0] }, { id: "fourWords", at: [6, 1] }, { id: "finalThought", at: [6, 2] }, { id: "future", at: [6, 3] },
  { id: "artifacts", at: [6, 4] }, { id: "misread", at: [6, 5] }, { id: "sameMistake", at: [6, 6] }, { id: "hidden", at: [6, 7] },
  { id: "speculation", at: [6, 8], tag: { k: "DOCUMENTED", t: "NO PROOF OF ANCIENT VISITATION" } }, { id: "remains", at: [6, 9] }, { id: "lookingBack", at: [6, 10] },
  { id: "outro", at: [6, 11], host: "center" }, { id: "questionUnknown", at: [6, 12] },
];
