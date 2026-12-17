import React from "react";

export const W = 1080, H = 1920;
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (v: number, a: number, b: number, from: number, to: number) => a + (b - a) * clamp((v - from) / (to - from));
export const ease = (x: number) => x * x * (3 - 2 * x);
export const rand = (seed: number) => { let t = seed + 0x6d2b79f5; return () => { t = (t + 0x6d2b79f5) | 0; let r = Math.imul(t ^ (t >>> 15), 1 | t); r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r; return ((r ^ (r >>> 14)) >>> 0) / 4294967296; }; };
export const INK = "#080a14";

/** shared gradients (one set for the whole SVG) */
export const Defs: React.FC = () => (
  <defs>
    {([["W", "#ffffff"], ["C", "#9fe8ff"], ["O", "#ffb15a"], ["R", "#ff3b3b"], ["B", "#4f7bff"], ["Y", "#ffe27a"], ["G", "#7dffb0"]] as const).map(([k, c]) => (
      <radialGradient key={k} id={`glow${k}`}><stop offset="0" stopColor={c} stopOpacity={1} /><stop offset="0.35" stopColor={c} stopOpacity={0.45} /><stop offset="1" stopColor={c} stopOpacity={0} /></radialGradient>
    ))}
    <linearGradient id="beamG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e8fbff" stopOpacity={0.95} /><stop offset="0.6" stopColor="#7fc8ff" stopOpacity={0.55} /><stop offset="1" stopColor="#4f9bff" stopOpacity={0.2} /></linearGradient>
    <linearGradient id="coneG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff6c8" stopOpacity={0.75} /><stop offset="1" stopColor="#fff6c8" stopOpacity={0} /></linearGradient>
    <linearGradient id="skyN" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#050818" /><stop offset="0.7" stopColor="#14224a" /><stop offset="1" stopColor="#2a3a6a" /></linearGradient>
    <linearGradient id="skyD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2b2a5c" /><stop offset="0.55" stopColor="#c0486a" /><stop offset="1" stopColor="#ffb25a" /></linearGradient>
    <linearGradient id="skyM" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5a7fc8" /><stop offset="0.7" stopColor="#ffc88a" /><stop offset="1" stopColor="#ffe9b0" /></linearGradient>
    <linearGradient id="roomG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e9f5f2" /><stop offset="1" stopColor="#9db8b6" /></linearGradient>
    <radialGradient id="vig"><stop offset="0.55" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.7} /></radialGradient>
  </defs>
);

export const Glow: React.FC<{ x: number; y: number; r: number; k?: string; o?: number }> = ({ x, y, r, k = "W", o = 1 }) =>
  <circle cx={x} cy={y} r={r} fill={`url(#glow${k})`} opacity={o} />;

export const Txt: React.FC<{ x: number; y: number; s: number; c?: string; w?: number; a?: "start" | "middle" | "end"; o?: number; stroke?: number; children: React.ReactNode; rot?: number; sp?: number }> =
  ({ x, y, s, c = "#fff3df", w = 700, a = "middle", o = 1, stroke = 0.16, children, rot = 0, sp = 1 }) => (
    <text x={x} y={y} textAnchor={a} fontFamily="Oswald" fontWeight={w} fontSize={s} fill={c} opacity={o} stroke={INK} strokeWidth={s * stroke} paintOrder="stroke" letterSpacing={sp} transform={rot ? `rotate(${rot} ${x} ${y})` : undefined}>{children}</text>
  );

export const Stars: React.FC<{ f: number; n?: number; seed?: number; h?: number }> = ({ f, n = 140, seed = 3, h = 620 }) => {
  const r = rand(seed);
  return <g>{Array.from({ length: n }, (_, i) => { const x = r() * W, y = r() * h, s = 0.8 + r() * 2.2, ph = r() * 50; return <circle key={i} cx={x} cy={y} r={s} fill="#fff" opacity={0.35 + 0.65 * (0.5 + 0.5 * Math.sin((f + ph) / (14 + (i % 5) * 3)))} />; })}</g>;
};

export const Sky: React.FC<{ kind?: "N" | "D" | "M"; f: number; moon?: boolean; stars?: boolean }> = ({ kind = "N", f, moon = true, stars = true }) => (
  <g>
    <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={`url(#sky${kind})`} />
    {stars && kind === "N" && <Stars f={f} />}
    {moon && kind === "N" && <g><Glow x={1530} y={170} r={230} k="C" o={0.5} /><circle cx={1530} cy={170} r={64} fill="#eaf6ff" stroke={INK} strokeWidth={5} /><circle cx={1512} cy={156} r={12} fill="#cfe0f0" /><circle cx={1550} cy={190} r={9} fill="#cfe0f0" /></g>}
    {kind === "D" && <g><Glow x={420} y={640} r={420} k="O" o={0.8} /><circle cx={420} cy={650} r={90} fill="#ffd27a" /></g>}
  </g>
);

/** rows of cartoon pines; `shift` = parallax scroll in px */
export const Pines: React.FC<{ y: number; n: number; h: number; seed: number; fill: string; shift?: number; f?: number; ink?: boolean }> = ({ y, n, h, seed, fill, shift = 0, f = 0, ink = true }) => {
  const r = rand(seed); const span = W + 400, items = Array.from({ length: n }, () => ({ x: r() * span, s: 0.7 + r() * 0.7, ph: r() * 6 }));
  return <g>{items.map((it, i) => {
    const x = ((it.x + shift) % span + span) % span - 200, hh = h * it.s, ww = hh * 0.42, sw = Math.sin((f + it.ph * 20) / 40) * 2;
    return <g key={i} transform={`translate(${x} ${y}) skewX(${sw * 0.3})`}>
      <rect x={-8} y={-hh * 0.12} width={16} height={hh * 0.14} fill={ink ? "#120d10" : fill} />
      {[0, 1, 2].map((k) => <path key={k} d={`M ${-ww * (1 - k * 0.22)},${-hh * (0.1 + k * 0.28)} L 0,${-hh * (0.55 + k * 0.28)} L ${ww * (1 - k * 0.22)},${-hh * (0.1 + k * 0.28)} Z`} fill={fill} stroke={ink ? INK : "none"} strokeWidth={3} strokeLinejoin="round" />)}
    </g>;
  })}</g>;
};

export const Ground: React.FC<{ y: number; fill?: string }> = ({ y, fill = "#0e1420" }) => <rect x={-200} y={y} width={W + 400} height={H - y + 200} fill={fill} />;

export const Road: React.FC<{ y: number; h?: number; f?: number; speed?: number }> = ({ y, h = 150, f = 0, speed = 0 }) => (
  <g>
    <path d={`M -200,${y + h} L -200,${y + 20} L ${W + 200},${y} L ${W + 200},${y + h - 20} Z`} fill="#2a2d3a" stroke={INK} strokeWidth={5} />
    {Array.from({ length: 12 }, (_, i) => { const x = ((i * 220 - f * speed) % (W + 440) + W + 440) % (W + 440) - 220; return <rect key={i} x={x} y={y + h / 2 - 5} width={110} height={10} fill="#d8c27a" opacity={0.85} />; })}
  </g>
);

export const Truck: React.FC<{ x: number; y: number; s?: number; f?: number; lights?: boolean; flip?: boolean; moving?: boolean; body?: string }> = ({ x, y, s = 1, f = 0, lights = true, flip = false, moving = true, body = "#b3402e" }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    {lights && <g><polygon points="258,-62 1100,-190 1100,50" fill="url(#coneG)" /><Glow x={262} y={-58} r={40} k="Y" /></g>}
    <ellipse cx={130} cy={2} rx={150} ry={9} fill="#000" opacity={0.35} />
    <rect x={0} y={-82} width={124} height={46} fill={body} stroke={INK} strokeWidth={5} />
    <rect x={0} y={-88} width={124} height={8} fill="#7a2a1e" stroke={INK} strokeWidth={4} />
    <path d="M 124,-82 L 150,-82 L 180,-112 L 236,-112 L 252,-72 L 266,-68 L 266,-36 L 124,-36 Z" fill={body} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M 160,-82 L 184,-104 L 228,-104 L 242,-76 Z" fill="#cfe9ff" opacity={0.85} stroke={INK} strokeWidth={4} />
    {Array.from({ length: 3 }, (_, i) => <circle key={i} cx={176 + i * 20} cy={-92} r={9} fill="#f2b27a" stroke={INK} strokeWidth={2} opacity={0.9} />)}
    {[52, 206].map((cx) => <g key={cx} transform={`translate(${cx} -24) rotate(${moving ? f * 22 : 0})`}><circle r={27} fill="#161822" stroke={INK} strokeWidth={5} /><circle r={11} fill="#9aa3b4" /><path d="M -11,0 H 11 M 0,-11 V 11" stroke={INK} strokeWidth={3} /></g>)}
    <circle cx={260} cy={-58} r={7} fill="#fff3b0" stroke={INK} strokeWidth={2} />
  </g>
);

export const UFO: React.FC<{ x: number; y: number; s?: number; f: number; hover?: number; spin?: number }> = ({ x, y, s = 1, f, hover = 1, spin = 1 }) => {
  const bob = Math.sin(f / 18) * 10 * hover;
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${s})`}>
      <Glow x={0} y={30} r={300} k="C" o={0.55} />
      <ellipse cx={0} cy={-40} rx={92} ry={72} fill="#bfefff" opacity={0.75} stroke={INK} strokeWidth={6} />
      <path d="M -60,-50 Q -30,-95 10,-100" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={0.7} />
      <ellipse cx={0} cy={0} rx={240} ry={56} fill="#8f9bb0" stroke={INK} strokeWidth={7} />
      <path d="M -240,0 Q 0,70 240,0 Q 0,150 -240,0 Z" fill="#69758c" stroke={INK} strokeWidth={6} />
      {Array.from({ length: 11 }, (_, i) => { const a = (i / 11) * Math.PI * 2 + (f * 0.07 * spin); const x2 = Math.cos(a) * 190, y2 = 14 + Math.sin(a) * 22; const on = Math.floor((f / 3 + i) % 3) === 0;
        return <g key={i} opacity={Math.sin(a) > -0.1 ? 1 : 0.35}><circle cx={x2} cy={y2} r={11} fill={on ? "#fff6a0" : "#ff5a7a"} stroke={INK} strokeWidth={3} />{on && <Glow x={x2} y={y2} r={42} k="Y" o={0.9} />}</g>; })}
    </g>
  );
};

export const Beam: React.FC<{ x: number; y0: number; y1: number; w0?: number; w1?: number; o?: number; f?: number }> = ({ x, y0, y1, w0 = 70, w1 = 340, o = 1, f = 0 }) => (
  <g opacity={o}>
    <polygon points={`${x - w0},${y0} ${x + w0},${y0} ${x + w1},${y1} ${x - w1},${y1}`} fill="url(#beamG)" />
    {Array.from({ length: 6 }, (_, i) => { const k = ((f / 40 + i / 6) % 1); return <ellipse key={i} cx={x} cy={y0 + (y1 - y0) * k} rx={w0 + (w1 - w0) * k} ry={10 + 20 * k} fill="none" stroke="#e8fbff" strokeWidth={4} opacity={0.5 * (1 - k)} />; })}
    <ellipse cx={x} cy={y1} rx={w1} ry={46} fill="#cfefff" opacity={0.65} />
  </g>
);

type Pose = "stand" | "walk" | "fall" | "lie" | "run";
type Arms = "down" | "carry" | "up" | "wave" | "clap" | "fists";
type Mood = "calm" | "smile" | "sad" | "angry" | "shock";
export const Person: React.FC<{ x: number; y: number; s?: number; f?: number; pose?: Pose; shirt?: string; pants?: string; hat?: string; flip?: boolean; ang?: number; mask?: boolean; look?: number;
  arms?: Arms; mood?: Mood; hair?: string; long?: boolean; dress?: boolean; closed?: boolean; skin?: string; bow?: string; coat?: string; collar?: string; hood?: string; goggles?: boolean; crown?: string; sash?: string; helmet?: string; stillsuit?: boolean; beard?: string }> =
  ({ x, y, s = 1, f = 0, pose = "stand", shirt = "#3a6aa8", pants = "#2a2f45", hat, flip = false, ang = 0, mask = false, look = 0,
     arms = "down", mood = "calm", hair = "#3a2418", long = false, dress = false, closed = false, skin = "#f2b27a", bow, coat, collar = "#e8e0c8", hood, goggles = false, crown, sash, helmet, stillsuit = false, beard }) => {
    const ph = pose === "walk" ? Math.sin(f / 5) : pose === "run" ? Math.sin(f / 2.6) : 0, amp = pose === "run" ? 30 : 16;
    const rot = pose === "lie" ? 90 : pose === "fall" ? ang : 0;
    const lx = -9 + ph * amp, rx = 9 - ph * amp;
    const seed = (x * 7.13) % 60;
    const breath = pose === "stand" ? Math.sin((f + seed) / 14) * 1.6 : 0;
    const bob = pose === "walk" || pose === "run" ? -Math.abs(ph) * (pose === "run" ? 7 : 4) : pose === "lie" ? 0 : breath;
    const sway = pose === "lie" ? 0 : Math.sin((f + seed) / 34) * 3 + (pose === "walk" ? ph * 2 : 0);
    const blink = closed || Math.floor((f + seed * 3) % 97) < 3;
    const shade = "#000";
    // hands
    let hl: [number, number], hr: [number, number];
    if (arms === "carry") { hl = [-30, -100]; hr = [30, -100]; }
    else if (arms === "up") { const w = Math.sin(f / 4) * 6; hl = [-44, -196 + w]; hr = [44, -196 - w]; }
    else if (arms === "wave") { hl = [-30 - ph * 10, -82]; hr = [46 + Math.sin(f / 3) * 12, -192]; }
    else if (arms === "clap") { const c = Math.abs(Math.sin(f / 3.2)); hl = [-6 - c * 22, -112]; hr = [6 + c * 22, -112]; }
    else if (arms === "fists") { const sh = Math.sin(f / 2) * 1.5; hl = [-34, -84 + sh]; hr = [34, -84 - sh]; }
    else { hl = [-30 - ph * 10, -82]; hr = [30 + ph * 10, -82]; }
    const arm = (sx: number, h: [number, number], c: string, w: number) => {
      const ex = sx + (h[0] - sx) * 0.5 + (sx < 0 ? -8 : 8), ey = -124 + (h[1] + 124) * 0.5 + 6;
      return <path d={`M ${sx},-124 Q ${ex},${ey} ${h[0]},${h[1] + 4}`} stroke={c} strokeWidth={w} strokeLinecap="round" fill="none" />;
    };
    const mouth = mood === "smile" ? <path d={`M ${-7 + look},-148 q 7,7 14,0`} stroke={INK} strokeWidth={2.4} fill="#7a2a2a" strokeLinecap="round" />
      : mood === "sad" ? <path d={`M ${-6 + look},-143 q 6,-5 12,0`} stroke={INK} strokeWidth={2.4} fill="none" strokeLinecap="round" />
      : mood === "angry" ? <path d={`M ${-6 + look},-145 h 12`} stroke={INK} strokeWidth={3} strokeLinecap="round" />
      : mood === "shock" ? <ellipse cx={1 + look} cy={-145} rx={4} ry={5.5} fill="#5a1a1a" stroke={INK} strokeWidth={2} />
      : <path d={`M ${-5 + look},-146 q 6,2 11,0`} stroke={INK} strokeWidth={2} fill="none" strokeLinecap="round" />;
    const brows = mood === "angry" ? `M ${-11 + look},-169 l 8,4 M ${4 + look},-165 l 8,-4`
      : mood === "sad" ? `M ${-11 + look},-165 l 8,-3 M ${4 + look},-168 l 8,3`
      : mood === "shock" ? `M ${-11 + look},-171 q 4,-3 8,0 M ${4 + look},-171 q 4,-3 8,0`
      : `M ${-10 + look},-166 l 7,1 M ${4 + look},-165 l 7,-1`;
    return (
      <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s}) rotate(${rot})`}>
        {pose !== "lie" && pose !== "fall" && <ellipse cx={0} cy={2} rx={34 - bob * 0.6} ry={7} fill="#000" opacity={0.35} />}
        {/* legs + boots */}
        <path d={`M -9,-72 L ${lx},-6`} stroke={INK} strokeWidth={21} strokeLinecap="round" /><path d={`M 9,-72 L ${rx},-6`} stroke={INK} strokeWidth={21} strokeLinecap="round" />
        <path d={`M -9,-72 L ${lx},-6`} stroke={dress ? skin : pants} strokeWidth={15} strokeLinecap="round" /><path d={`M 9,-72 L ${rx},-6`} stroke={dress ? skin : pants} strokeWidth={15} strokeLinecap="round" />
        {!dress && <path d={`M -9,-40 L ${(lx - 9) / 2},-40`} stroke="#000" strokeWidth={2} opacity={0.15} />}
        <path d={`M -7,-70 L ${lx + 2},-10`} stroke="#fff" strokeWidth={2} opacity={0.12} />
        <path d={`M ${lx - 9},-2 q 0,-12 10,-12 h 6 q 8,2 8,12 Z`} fill="#3a2a1e" stroke={INK} strokeWidth={3} /><path d={`M ${rx - 9},-2 q 0,-12 10,-12 h 6 q 8,2 8,12 Z`} fill="#3a2a1e" stroke={INK} strokeWidth={3} />
        <path d={`M ${lx - 6},-11 h 10 M ${rx - 6},-11 h 10`} stroke="#6a4a32" strokeWidth={1.5} />
        <g transform={`translate(0 ${bob})`}>
          {/* long hair behind */}
          {long && <path d="M -26,-166 Q -30,-120 -22,-104 Q 0,-96 22,-104 Q 30,-120 26,-166 Z" fill={hair} stroke={INK} strokeWidth={3} transform={`rotate(${sway * 0.6} 0 -150)`} />}
          {/* torso */}
          <rect x={-19} y={-136} width={38} height={68} rx={14} fill={shirt} stroke={INK} strokeWidth={4} transform={`scale(1 ${1 + breath * 0.006})`} />
          {dress && <path d="M -20,-82 L -32,-38 Q 0,-30 32,-38 L 20,-82 Z" fill={shirt} stroke={INK} strokeWidth={4} strokeLinejoin="round" />}
          {dress && <path d="M -30,-44 Q 0,-37 30,-44" stroke="#fff" strokeWidth={3} opacity={0.35} fill="none" />}
          <path d="M 4,-134 Q 17,-132 17,-118 L 17,-80 Q 16,-72 6,-71 Z" fill={shade} opacity={0.18} />
          <path d="M -10,-136 L 0,-124 L 10,-136" fill="none" stroke={INK} strokeWidth={3} /><path d="M -12,-136 L -3,-127 L -8,-121 M 12,-136 L 3,-127 L 8,-121" fill="#fff" opacity={0.18} stroke={INK} strokeWidth={2} />
          {!dress && [-114, -102, -90].map((yy) => <circle key={yy} cx={0} cy={yy} r={1.8} fill={INK} opacity={0.7} />)}
          {!dress && <rect x={-14} y={-118} width={9} height={8} rx={1.5} fill="none" stroke={INK} strokeWidth={1.6} opacity={0.6} />}
          {!dress && <><rect x={-19} y={-78} width={38} height={7} fill="#2a1d14" stroke={INK} strokeWidth={2} /><rect x={-3} y={-78} width={7} height={7} fill="#c9a24a" /></>}
          {stillsuit && <g><path d="M -6,-130 Q -15,-100 -7,-72" stroke="#4a5a60" strokeWidth={4} fill="none" /><path d="M 6,-130 Q 15,-100 7,-72" stroke="#4a5a60" strokeWidth={4} fill="none" /><path d="M 12,-140 Q 30,-118 20,-92" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" /><path d="M 12,-140 Q 30,-118 20,-92" stroke="#7a8a90" strokeWidth={3} fill="none" strokeLinecap="round" /></g>}
          {coat && <g><path d="M -21,-137 L -24,-68 Q 0,-62 24,-68 L 21,-137 Z" fill={coat} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" /><path d="M -21,-137 L -6,-124 L -10,-100 M 21,-137 L 6,-124 L 10,-100" stroke={INK} strokeWidth={2.5} fill="none" /><path d="M -10,-100 L -9,-75 M 10,-100 L 9,-75" stroke={INK} strokeWidth={2} /><circle cx={-13} cy={-60} r={0} /></g>}
          {sash && <path d="M -18,-136 L 16,-72 L 22,-80 L -12,-140 Z" fill={sash} stroke={INK} strokeWidth={2.5} />}
          {collar && coat && <path d="M -10,-136 L 0,-122 L 10,-136" fill="none" stroke={collar} strokeWidth={3} />}
          {/* arms + hands */}
          {arm(-19, hl, INK, 17)}{arm(19, hr, INK, 17)}{arm(-19, hl, shirt, 12)}{arm(19, hr, shirt, 12)}
          <circle cx={hl[0]} cy={hl[1] + 4} r={6.5} fill={skin} stroke={INK} strokeWidth={2.5} /><circle cx={hr[0]} cy={hr[1] + 4} r={6.5} fill={skin} stroke={INK} strokeWidth={2.5} />
          {/* head */}
          <g transform={`rotate(${sway} 0 -140)`}>
            {hood && <path d="M -32,-150 Q -36,-206 0,-208 Q 36,-206 32,-150 L 40,-118 Q 0,-96 -40,-118 Z" fill={hood} stroke={INK} strokeWidth={3} />}
            <rect x={-6} y={-142} width={12} height={10} fill="#d89660" />
            <circle cx={0} cy={-158} r={22} fill={skin} stroke={INK} strokeWidth={4} />
            <path d="M 6,-178 Q 22,-170 20,-150 Q 14,-140 4,-137 Q 16,-152 6,-178 Z" fill="#c9824e" opacity={0.45} />
            <ellipse cx={-20} cy={-157} rx={4} ry={6} fill="#e19a62" stroke={INK} strokeWidth={2} />
            <ellipse cx={-12 + look} cy={-150} rx={4} ry={2.5} fill="#ff7a7a" opacity={0.35} /><ellipse cx={13 + look} cy={-150} rx={4} ry={2.5} fill="#ff7a7a" opacity={0.35} />
            <path d="M -22,-162 Q -20,-186 2,-184 Q 22,-184 22,-162 Q 10,-172 -22,-162 Z" fill={hair} stroke={INK} strokeWidth={3} />
            <path d="M -8,-180 q -4,8 -10,10 M 4,-182 q 0,8 -6,12 M 14,-178 q 2,8 -2,12" stroke="#000" strokeWidth={1.6} opacity={0.3} fill="none" />
            <path d="M -12,-176 q 6,-4 12,-2 M 2,-178 q 6,-2 12,2" stroke="#fff" strokeWidth={1.6} opacity={0.25} fill="none" />
            {bow && <g transform="translate(14 -182) rotate(15)"><path d="M 0,0 L -12,-8 L -12,8 Z M 0,0 L 12,-8 L 12,8 Z" fill={bow} stroke={INK} strokeWidth={2.5} /><circle r={3.5} fill={bow} stroke={INK} strokeWidth={2} /></g>}
            {hat && <g><path d="M -21,-168 Q -20,-190 2,-190 Q 22,-190 22,-168 Z" fill={hat} stroke={INK} strokeWidth={3} /><path d="M 8,-169 L 34,-166 Q 36,-162 30,-162 L 8,-164 Z" fill={hat} stroke={INK} strokeWidth={3} /><circle cx={1} cy={-190} r={2.5} fill={INK} /></g>}
            {helmet && <path d="M -26,-160 Q -28,-200 0,-202 Q 28,-200 26,-160 Q 0,-168 -26,-160 Z" fill={helmet} stroke={INK} strokeWidth={3.5} />}
            {crown && <path d="M -16,-186 L -12,-204 L -5,-190 L 0,-210 L 5,-190 L 12,-204 L 16,-186 Z" fill={crown} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />}
            {goggles && <g><rect x={-18} y={-168} width={36} height={8} rx={3} fill="#2a3a4a" stroke={INK} strokeWidth={2} /><circle cx={-8} cy={-164} r={6} fill="#7fd0e8" stroke={INK} strokeWidth={2} /><circle cx={8} cy={-164} r={6} fill="#7fd0e8" stroke={INK} strokeWidth={2} /></g>}
            <path d={brows} stroke={INK} strokeWidth={2.6} strokeLinecap="round" fill="none" />
            {blink ? <path d={`M ${-9 + look},-158 q 3,2 6,0 M ${4 + look},-158 q 3,2 6,0`} stroke={INK} strokeWidth={2.2} fill="none" />
              : <g><ellipse cx={7 + look} cy={-158} rx={3.2} ry={mood === "shock" ? 4.2 : 3.4} fill={INK} /><ellipse cx={-6 + look} cy={-158} rx={3.2} ry={mood === "shock" ? 4.2 : 3.4} fill={INK} /><circle cx={8 + look} cy={-159.5} r={1.1} fill="#fff" /><circle cx={-5 + look} cy={-159.5} r={1.1} fill="#fff" /></g>}
            <path d={`M ${1 + look},-156 q 4,5 0,7`} stroke="#b8703e" strokeWidth={2} fill="none" />
            {mouth}
            {beard && <path d="M -12,-148 Q 0,-124 12,-148 L 9,-142 Q 0,-132 -9,-142 Z" fill={beard} stroke={INK} strokeWidth={2} />}
            {mask && <g><rect x={-14} y={-154} width={28} height={18} rx={8} fill="#cfd8de" stroke={INK} strokeWidth={3} /><path d="M -14,-148 L -26,-152 M 14,-148 L 26,-152" stroke={INK} strokeWidth={3} /></g>}
          </g>
        </g>
      </g>
    );
  };

export const Alien: React.FC<{ x: number; y: number; s?: number; f?: number; ph?: number }> = ({ x, y, s = 1, f = 0, ph = 0 }) => {
  const tilt = Math.sin((f + ph) / 30) * 4;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={2} rx={40} ry={7} fill="#000" opacity={0.3} />
      <path d="M -10,-70 L -12,-6 M 10,-70 L 12,-6" stroke="#cfd5cd" strokeWidth={9} strokeLinecap="round" />
      <ellipse cx={0} cy={-100} rx={20} ry={38} fill="#d7ddd6" stroke={INK} strokeWidth={4} />
      <path d={`M -16,-120 L ${-48},-76 M 16,-120 L 48,-76`} stroke="#cfd5cd" strokeWidth={8} strokeLinecap="round" />
      <g transform={`rotate(${tilt} 0 -138)`}>
        <rect x={-7} y={-146} width={14} height={30} fill="#cfd5cd" stroke={INK} strokeWidth={3} />
        <path d="M 0,-232 C 52,-232 62,-176 30,-142 Q 0,-124 -30,-142 C -62,-176 -52,-232 0,-232 Z" fill="#dfe5de" stroke={INK} strokeWidth={5} />
        <path d="M -40,-186 Q -22,-170 -8,-160 Q -14,-186 -40,-186 Z" fill="#05060a" stroke={INK} strokeWidth={2} /><path d="M 40,-186 Q 22,-170 8,-160 Q 14,-186 40,-186 Z" fill="#05060a" stroke={INK} strokeWidth={2} />
        <circle cx={-28} cy={-178} r={3.5} fill="#fff" opacity={0.85} /><circle cx={28} cy={-178} r={3.5} fill="#fff" opacity={0.85} />
        <path d="M -6,-146 H 6" stroke={INK} strokeWidth={3} strokeLinecap="round" />
      </g>
    </g>
  );
};

export const Ground2: React.FC<{ y: number; fill: string; line?: string }> = ({ y, fill, line = INK }) => <g><rect x={-200} y={y} width={W + 400} height={H} fill={fill} /><path d={`M -200,${y} H ${W + 200}`} stroke={line} strokeWidth={5} /></g>;

export const Paper: React.FC<{ x: number; y: number; w: number; h: number; rot?: number; children?: React.ReactNode; fill?: string }> = ({ x, y, w, h, rot = 0, children, fill = "#f4ead2" }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-w / 2 + 8} y={-h / 2 + 10} width={w} height={h} fill="#000" opacity={0.35} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={fill} stroke={INK} strokeWidth={5} />
    {children}
  </g>
);

export const Siren: React.FC<{ x: number; y: number; f: number; s?: number }> = ({ x, y, f, s = 1 }) => {
  const a = Math.floor(f / 6) % 2 === 0;
  return <g transform={`translate(${x} ${y}) scale(${s})`}><Glow x={-60} y={0} r={160} k="R" o={a ? 1 : 0.15} /><Glow x={60} y={0} r={160} k="B" o={a ? 0.15 : 1} /><rect x={-92} y={-14} width={184} height={28} rx={10} fill="#222" stroke={INK} strokeWidth={4} /><rect x={-86} y={-24} width={80} height={24} rx={8} fill="#ff4a4a" opacity={a ? 1 : 0.4} stroke={INK} strokeWidth={3} /><rect x={6} y={-24} width={80} height={24} rx={8} fill="#4f7bff" opacity={a ? 0.4 : 1} stroke={INK} strokeWidth={3} /></g>;
};
