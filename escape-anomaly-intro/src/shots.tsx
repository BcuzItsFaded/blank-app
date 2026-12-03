import React from "react";
import { W, H, INK, clamp, lerp, ease, rand, Glow, Txt, Sky, Pines, Ground, Road, Truck, UFO, Beam, Person, Alien, Paper, Siren, Ground2 } from "./art";

export type SP = { t: number; d: number; f: number };
const G: React.FC<{ children?: React.ReactNode }> = ({ children }) => <g>{children}</g>;
const pop = (t: number, at: number, dur = 0.35) => { const p = clamp((t - at) / dur); return p <= 0 ? 0 : p < 1 ? 1 + 0.18 * Math.sin(p * Math.PI) - (1 - p) * 0.4 : 1; };

/** night forest backdrop: sky, parallax pines, ground, road */
const Night: React.FC<{ f: number; shift?: number; road?: boolean; kind?: "N" | "D"; speed?: number; children?: React.ReactNode; after?: React.ReactNode }> = ({ f, shift = 0, road = true, kind = "N", speed = 0, children, after }) => (
  <g>
    <Sky kind={kind} f={f} />
    <Pines y={610} n={26} h={250} seed={4} fill={kind === "N" ? "#0b1636" : "#3a2a4a"} shift={shift * 0.25} f={f} ink={false} />
    <Pines y={700} n={18} h={340} seed={9} fill={kind === "N" ? "#08122a" : "#241a38"} shift={shift * 0.55} f={f} />
    <Ground y={740} fill={kind === "N" ? "#0a1018" : "#1c1424"} />
    {road && <Road y={750} h={120} f={f} speed={speed} />}
    {children}
    {after}
    <rect x={0} y={760} width={W} height={320} fill="#04060c" opacity={0.35} />
  </g>
);
const Dust: React.FC<{ x: number; y: number; f: number }> = ({ x, y, f }) => <g>{Array.from({ length: 7 }, (_, i) => { const k = ((f / 18 + i / 7) % 1); return <circle key={i} cx={x - k * 220 - i * 14} cy={y - 10 - k * 40} r={16 + k * 46} fill="#b9b2a2" opacity={0.5 * (1 - k)} />; })}</g>;

/* ============================ SECTION 0 — THE HOOK ============================ */
const drive: React.FC<SP> = ({ t, d, f }) => {
  const stop = d * 0.5, x = lerp(t, -460, 760, 0, stop), walk = clamp((t - stop - 0.4) / (d - stop - 0.6));
  const gx = 1320, glowR = 70 + 120 * walk;
  return (
    <Night f={f} shift={-(t < stop ? t * 60 : stop * 60)} speed={t < stop ? 10 : 0}
      after={<G>
        <Glow x={gx} y={600} r={glowR * 3} k="C" o={0.55 + 0.25 * Math.sin(f / 8)} /><ellipse cx={gx} cy={612} rx={glowR * 0.7} ry={glowR * 0.35} fill="#eaffff" opacity={0.9} />
        <Truck x={x} y={846} s={1.1} f={f} moving={t < stop} />
        {t > stop + 0.3 && <Person x={x + 330 + walk * 560} y={846 - walk * 120} s={1.05 - 0.45 * walk} f={f} pose="walk" shirt="#c24a3a" />}
      </G>} />
  );
};
const beam: React.FC<SP & { flashFrac?: number; approach?: boolean }> = ({ t, d, f, flashFrac = 0.45, approach = false }) => {
  const fl = d * flashFrac, since = t - fl, ux = 1180;
  const walk = approach ? clamp(t / fl) : 1, px = approach ? lerp(t, 560, ux - 140, 0, fl) : ux;
  const fall = clamp(since / 0.5);
  return (
    <Night f={f} road={false}
      after={<G>
        <UFO x={ux} y={290} s={1.05} f={f} />
        <Beam x={ux} y0={340} y1={780} f={f} o={clamp((t - (fl - 0.25)) / 0.2) * (since > 3 ? 0.6 : 1)} />
        {since < 0.05 ? <Person x={px} y={790} s={1.1} f={f} pose={approach ? "walk" : "stand"} shirt="#c24a3a" /> : <Person x={px - 160 * ease(fall)} y={790 - 60 * Math.sin(fall * Math.PI)} s={1.1} pose="fall" ang={-90 * ease(fall)} shirt="#c24a3a" />}
        {since > 0 && since < 0.5 && <rect x={0} y={0} width={W} height={H} fill="#fff" opacity={0.9 * (1 - since / 0.5)} />}
      </G>} />
  );
};
const panic: React.FC<SP> = ({ t, d, f }) => {
  const go = d * 0.4, x = t < go ? lerp(t, 360, 2500, 0, go) : lerp(t, -700, 200, d * 0.62, d), lights = true;
  const empty = t > go;
  return (
    <Night f={f} speed={t < go ? 40 : 6}
      after={<G>
        {!empty && <G><UFO x={1200} y={290} s={0.9} f={f} /><Person x={1200} y={770} s={0.9} pose="lie" shirt="#c24a3a" /></G>}
        <Truck x={x} y={846} s={1.1} f={f} lights={lights} moving flip={false} />
        {t < go && <Dust x={x} y={846} f={f} />}
        {empty && <G><Glow x={1200} y={700} r={220} k="C" o={0.25 * (1 - clamp((t - go) / 1.5))} /><Txt x={1200} y={560} s={260} c="#9fe8ff" o={0.5 + 0.4 * Math.sin(f / 6)}>?</Txt></G>}
      </G>} />
  );
};
const Cal: React.FC<{ x: number; y: number; n: number; s?: number; label?: string }> = ({ x, y, n, s = 1, label = "DAY" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><Paper x={0} y={0} w={330} h={380} rot={-3}><rect x={-165} y={-190} width={330} height={80} fill="#d93a3a" stroke={INK} strokeWidth={5} /><Txt x={0} y={-132} s={60}>{label}</Txt><Txt x={0} y={90} s={230} c="#1a1d2b" stroke={0}>{n}</Txt></Paper></g>
);
const fiveDays: React.FC<SP> = ({ t, d, f }) => {
  const n = Math.min(5, 1 + Math.floor((t / d) * 5.2)), ph = (t / d) * 5;
  const kind = Math.floor(ph) % 2 === 0 ? "M" : "N";
  return (
    <g>
      <Sky kind={kind as "N" | "M"} f={f} />
      <Pines y={700} n={18} h={340} seed={9} fill={kind === "N" ? "#08122a" : "#35405a"} shift={0} f={f} />
      <Ground y={740} fill={kind === "N" ? "#0a1018" : "#3a3a3a"} /><Road y={750} h={120} />
      <Cal x={1250} y={380} n={n} s={1} />
      {t > d * 0.78 && <Person x={760} y={800} s={1.1} f={f} pose="stand" shirt="#c24a3a" />}
      {t > d * 0.78 && <Txt x={760} y={560} s={150} c="#ffd23f" o={clamp((t - d * 0.78) / 0.4)}>?</Txt>}
    </g>
  );
};
const movie: React.FC<SP> = ({ t, d, f }) => {
  const icons = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => i);
  return (
    <g>
      <rect width={W} height={H} fill="#0a0c18" />
      {[0, 1].map((row) => <g key={row} transform={`translate(${-((f * (row ? -5 : 5)) % 460) - 460} ${row ? 560 : 150})`}>
        <rect x={0} y={0} width={W + 1400} height={300} fill="#15151d" stroke={INK} strokeWidth={5} />
        {icons.concat(icons, icons, icons).map((i, k) => <g key={k} transform={`translate(${k * 460 + 30} 40)`}>
          <rect width={400} height={220} rx={10} fill={["#14224a", "#2a1a4a", "#0f3a3a", "#3a1a2a"][(i + row) % 4]} stroke="#6a6a7a" strokeWidth={4} />
          {(i + row) % 3 === 0 && <g transform="translate(200 110) scale(0.35)"><UFO x={0} y={0} f={f} hover={0} /></g>}
          {(i + row) % 3 === 1 && <g transform="translate(200 175) scale(0.55)"><Alien x={0} y={0} f={f} ph={i * 9} /></g>}
          {(i + row) % 3 === 2 && <g><circle cx={200} cy={110} r={70} fill="#c27a4a" stroke={INK} strokeWidth={4} /><ellipse cx={200} cy={110} rx={120} ry={20} fill="none" stroke="#e8d8b0" strokeWidth={6} /></g>}
          {Array.from({ length: 8 }, (_, h) => <rect key={h} x={h * 52 + 6} y={-30} width={22} height={16} rx={4} fill="#0a0c18" />)}
        </g>)}
      </g>)}
      <g transform={`translate(1000 470) scale(${pop(t, 0.2)})`}><Txt x={0} y={30} s={150} c="#ffd23f" rot={-4}>SCI-FI MOVIE?</Txt></g>
    </g>
  );
};
const actually: React.FC<SP> = ({ t, d, f }) => (
  <Night f={f} shift={-t * 25}
    after={<G>
      <Glow x={1250} y={560} r={360} k="C" o={0.5} />
      <g transform={`translate(1100 360) scale(${pop(t, 0.5, 0.4)}) rotate(-5)`}><Paper x={0} y={0} w={820} h={250} fill="#f4ead2"><Txt x={0} y={30} s={100} c="#b3202a" stroke={0}>THIS ACTUALLY HAPPENED</Txt><Txt x={0} y={90} s={40} c="#333" stroke={0} w={500}>…AT LEAST, ACCORDING TO THE PEOPLE INVOLVED</Txt></Paper></g>
    </G>} />
);
const brand: React.FC<SP> = ({ t, d, f }) => (
  <g>
    <rect width={W} height={H} fill="#0a0d16" />
    <g transform="translate(960 480)">{Array.from({ length: 24 }, (_, i) => <path key={i} d={`M 0,0 L ${Math.cos((i / 24) * 6.283 + f / 160) * 1800},${Math.sin((i / 24) * 6.283 + f / 160) * 1800} L ${Math.cos(((i + 0.5) / 24) * 6.283 + f / 160) * 1800},${Math.sin(((i + 0.5) / 24) * 6.283 + f / 160) * 1800} Z`} fill={i % 2 ? "#3b0f14" : "#1a0b12"} />)}</g>
    <Glow x={960} y={480} r={760} k="R" o={0.5} />
    <g transform={`translate(960 235) scale(${pop(t, 0.3, 0.45)})`}><Txt x={0} y={0} s={140} c="#fff3df" sp={4}>ESCAPE</Txt><Txt x={0} y={128} s={140} c="#ff6a5a" sp={4}>ANOMALY</Txt></g>
  </g>
);

/* ============================ SECTION 1 — THE ENCOUNTER ============================ */
const dateCard: React.FC<SP> = ({ t, d, f }) => (
  <g>
    <Sky kind="D" f={f} /><Pines y={700} n={20} h={360} seed={9} fill="#2a1d3a" f={f} /><Ground y={740} fill="#1c1424" />
    {[0, 1, 2].map((i) => <Person key={i} x={760 + i * 190} y={800} s={1.0} f={f + i * 7} pose={i === 1 ? "stand" : "walk"} shirt={["#3a6aa8", "#c24a3a", "#4a8a5a"][i]} hat="#e8a02a" />)}
    <g transform={`translate(1180 250) scale(${pop(t, 0.3, 0.4)})`}>
      <Paper x={0} y={0} w={760} h={200}><Txt x={0} y={20} s={84} c="#1a1d2b" stroke={0}>NOVEMBER 5, 1975</Txt><Txt x={0} y={70} s={44} c="#b3202a" stroke={0} w={600} sp={3}>ARIZONA · FORESTRY CREW</Txt></Paper>
    </g>
    <g transform={`translate(1180 470) scale(${pop(t, 1.4, 0.4)})`}><rect x={-340} y={-34} width={680} height={68} fill="#d93a3a" stroke={INK} strokeWidth={5} /><Txt x={0} y={14} s={42} sp={3}>TRAVIS WALTON · AGE 22 · FOREST WORKER</Txt></g>
  </g>
);
const driveDusk: React.FC<SP> = ({ t, d, f }) => {
  const x = lerp(t, -480, 1500, 0, d * 0.95);
  return (
    <g>
      <Sky kind="D" f={f} /><Pines y={640} n={26} h={260} seed={4} fill="#3a2a4a" shift={-t * 20} f={f} ink={false} /><Pines y={700} n={18} h={340} seed={9} fill="#241a38" shift={-t * 55} f={f} />
      <Ground y={740} fill="#1c1424" /><Road y={750} h={120} f={f} speed={14} />
      <Glow x={1500} y={580} r={dBlink(f) * 260 + 120} k="C" o={0.6 * clamp((t - 2) / 2)} /><ellipse cx={1500} cy={590} rx={36} ry={16} fill="#eaffff" opacity={clamp((t - 2) / 2)} />
      <Truck x={x} y={846} s={1.1} f={f} lights={false} />
      <rect x={0} y={0} width={W} height={H} fill="#1a0a2a" opacity={0.15} />
    </g>
  );
};
const dBlink = (f: number) => 0.7 + 0.3 * Math.sin(f / 7);
const saucer: React.FC<SP> = ({ t, d, f }) => (
  <Night f={f} shift={-t * 4} road={false}
    after={<G>
      <UFO x={1260} y={430} s={0.95 + 0.05 * (t / d)} f={f} />
      <Beam x={1260} y0={480} y1={780} w0={60} w1={260} o={0.28 + 0.15 * Math.sin(f / 10)} f={f} />
      <Truck x={640} y={846} s={0.85} f={f} moving={false} />
    </G>} />
);
const approach: React.FC<SP> = ({ t, d, f }) => (
  <Night f={f} road={false}
    after={<G>
      <UFO x={1260} y={360} s={1} f={f} /><Beam x={1260} y0={410} y1={790} w0={50} w1={230} o={0.2} f={f} />
      <Truck x={560} y={846} s={0.9} f={f} moving={false} />
      <Person x={lerp(t, 800, 1040, 0.5, d)} y={800} s={0.95} f={f} pose="walk" shirt="#c24a3a" />
    </G>} />
);
const empty: React.FC<SP> = ({ t, d, f }) => (
  <Night f={f} road={false}
    after={<G>
      <Glow x={1200} y={700} r={360} k="C" o={0.35 * (1 - clamp(t / 3))} />
      <Truck x={660} y={846} s={0.95} f={f} moving={false} />
      <g transform={`translate(1200 470) scale(${pop(t, 1.0, 0.45)})`}><Txt x={0} y={0} s={190} c="#ff5a5a" rot={-4}>GONE</Txt></g>
    </G>} />
);

/* ============================ SECTION 2 — THE DISAPPEARANCE ============================ */
const patrol: React.FC<SP> = ({ t, d, f }) => (
  <Night f={f} speed={0}
    after={<G>
      <Truck x={lerp(t, -500, 820, 0, 2.4)} y={846} s={1.1} f={f} lights moving={t < 2.4} body="#f2f2f2" />
      <Siren x={lerp(t, -500, 820, 0, 2.4) + 140} y={706} f={f} s={0.9} />
      {[0, 1, 2, 3, 4, 5].map((i) => <Person key={i} x={1180 + i * 105} y={800} s={0.85} f={f} shirt={["#3a6aa8", "#c24a3a", "#4a8a5a", "#8a5a2a", "#6a4a8a", "#2a8a8a"][i]} hat="#e8a02a" />)}
      <g transform={`translate(1300 330) scale(${pop(t, 1.8, 0.4)})`}><Paper x={0} y={0} w={640} h={120}><Txt x={0} y={14} s={44} c="#b3202a" stroke={0}>AUTHORITIES: SUSPICIOUS</Txt></Paper></g>
    </G>} />
);
const count: React.FC<SP> = ({ t, d, f }) => {
  const out = clamp((t - d * 0.55) / 0.8);
  return (
    <Night f={f} road={false}
      after={<G>
        {Array.from({ length: 7 }, (_, i) => { const last = i === 6; const inn = clamp((t - i * 0.25) / 0.3);
          return <g key={i} opacity={inn * (last ? 1 - 0.85 * out : 1)}><Person x={620 + i * 180} y={740 - (1 - inn) * 60} s={1.1} f={f} pose="stand" shirt={["#3a6aa8", "#c24a3a", "#4a8a5a", "#8a5a2a", "#6a4a8a", "#2a8a8a", "#c2a02a"][i]} hat="#e8a02a" />{last && out > 0.1 && <Txt x={620 + i * 180} y={500} s={130} c="#ff5a5a" o={out}>?</Txt>}</g>; })}
        <g transform={`translate(1200 260) scale(${pop(t, 0.4, 0.4)})`}><Txt x={0} y={0} s={150} c="#ffd23f">7 WENT IN</Txt></g>
        <g transform={`translate(1200 400) scale(${pop(t, d * 0.55, 0.4)})`}><Txt x={0} y={0} s={150} c="#ff5a5a">6 CAME OUT</Txt></g>
      </G>} />
  );
};
const murder: React.FC<SP> = ({ t, d, f }) => (
  <Night f={f} road={false}
    after={<G>
      <Siren x={1000} y={300} f={f} s={1.6} />
      {[0, 1, 2].map((i) => <path key={i} d={`M -100,${560 + i * 120} L ${W + 100},${520 + i * 120}`} stroke="#ffd23f" strokeWidth={34} strokeDasharray="60 60" opacity={0.9} />)}
      <g transform={`translate(1180 440) scale(${pop(t, 0.5, 0.4)}) rotate(-3)`}><Paper x={0} y={0} w={760} h={190} fill="#2a2f45"><Txt x={0} y={26} s={104} c="#ff5a5a">MURDER? COVER-UP?</Txt></Paper></g>
    </G>} />
);
const search: React.FC<SP> = ({ t, d, f }) => (
  <Night f={f} shift={-t * 14} road={false}
    after={<G>
      {[0, 1, 2, 3].map((i) => { const bx = 700 + i * 300, a = Math.sin(f / 26 + i * 1.7) * 28 - 90; return <g key={i}><Person x={bx} y={800 - (i % 2) * 14} s={0.75} f={f} pose="walk" shirt="#4a6a8a" hat="#e8a02a" /><polygon points={`${bx + 12},${690} ${bx + Math.cos((a - 14) * Math.PI / 180) * 520},${690 + Math.sin((a - 14) * Math.PI / 180) * 520} ${bx + Math.cos((a + 14) * Math.PI / 180) * 520},${690 + Math.sin((a + 14) * Math.PI / 180) * 520}`} fill="url(#glowY)" opacity={0.7} /></g>; })}
      <g transform={`translate(1240 230) scale(${pop(t, 0.4, 0.4)})`}><Txt x={0} y={0} s={120} c="#fff3df">NO SIGN OF HIM</Txt></g>
    </G>} />
);
const Poly: React.FC<{ f: number; t: number; d: number; x: number; y: number; tag?: boolean }> = ({ f, t, d, x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-380} y={-170} width={760} height={340} rx={22} fill="#e8e0c8" stroke={INK} strokeWidth={6} />
    <rect x={-350} y={-140} width={700} height={240} fill="#fffaf0" stroke={INK} strokeWidth={4} />
    {[0, 1, 2, 3].map((r) => <path key={r} d={`M -350,${-100 + r * 60} ${Array.from({ length: 36 }, (_, i) => `L ${-350 + i * 20},${-100 + r * 60 + Math.sin(i * 1.9 + r + f / 6) * (10 + 14 * (r % 2) * Math.abs(Math.sin(i * 0.4 + t)))}`).join(" ")}`} fill="none" stroke={["#c2202a", "#2a5ac2", "#1a1d2b", "#2a8a4a"][r]} strokeWidth={4} />)}
    <rect x={-300} y={120} width={600} height={30} rx={8} fill="#3a3f55" stroke={INK} strokeWidth={4} />{[0, 1, 2].map((i) => <circle key={i} cx={-200 + i * 200} cy={135} r={9} fill={Math.floor(f / 8) % 3 === i ? "#7dffb0" : "#55607a"} />)}
  </g>
);
const poly: React.FC<SP> = ({ t, d, f }) => (
  <g>
    <rect width={W} height={H} fill="#10131f" /><Glow x={1100} y={420} r={700} k="B" o={0.25} />
    <Poly f={f} t={t} d={d} x={1200} y={400} />
    {Array.from({ length: 6 }, (_, i) => { const p = pop(t, 1.0 + i * 0.35, 0.3); const bad = i === 5; return <g key={i} transform={`translate(${760 + i * 130} 690) scale(${p})`}><circle r={46} fill={bad ? "#ffb12a" : "#2fb86a"} stroke={INK} strokeWidth={5} /><Txt x={0} y={20} s={60} stroke={0} c="#0a0c18">{bad ? "?" : "✓"}</Txt></g>; })}
    <g transform={`translate(1200 850) scale(${pop(t, 3.2, 0.4)})`}><Txt x={0} y={0} s={64} c="#fff3df">5 PASSED · 1 INCONCLUSIVE</Txt></g>
  </g>
);
const phone: React.FC<SP> = ({ t, d, f }) => {
  const ring = Math.floor(f / 6) % 2 === 0;
  return (
    <g>
      <rect width={W} height={H} fill="#12101c" />
      <rect x={0} y={0} width={W} height={760} fill="#1b1830" /><rect x={1080} y={110} width={560} height={420} fill="#0e1a3a" stroke={INK} strokeWidth={8} /><rect x={1090} y={120} width={540} height={400} fill="#14224a" /><path d="M 1360,120 V 520 M 1090,320 H 1630" stroke={INK} strokeWidth={8} /><Glow x={1360} y={320} r={420} k="C" o={0.18} />
      <rect x={-200} y={760} width={W + 400} height={400} fill="#2a1d2a" /><path d="M -200,760 H 2200" stroke={INK} strokeWidth={6} />
      <g transform={`translate(760 640) rotate(${ring ? -3 : 3})`}>
        <rect x={-190} y={-60} width={380} height={130} rx={26} fill="#c24a3a" stroke={INK} strokeWidth={6} />
        <circle cx={0} cy={5} r={52} fill="#e8e0c8" stroke={INK} strokeWidth={5} />{Array.from({ length: 9 }, (_, i) => <circle key={i} cx={Math.cos(i * 0.7) * 30} cy={5 + Math.sin(i * 0.7) * 30} r={5} fill={INK} />)}
        <path d="M -190,-60 Q -90,-140 0,-120 Q 90,-140 190,-60" fill="none" stroke="#7a2a1e" strokeWidth={34} strokeLinecap="round" />
        <path d="M -190,-60 Q -90,-140 0,-120 Q 90,-140 190,-60" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
        {ring && <g><path d="M -250,-120 Q -290,-60 -250,0 M -290,-150 Q -350,-60 -290,30" stroke="#ffd23f" strokeWidth={9} fill="none" strokeLinecap="round" /><path d="M 250,-120 Q 290,-60 250,0 M 290,-150 Q 350,-60 290,30" stroke="#ffd23f" strokeWidth={9} fill="none" strokeLinecap="round" /></g>}
      </g>
      {t > d * 0.62 && <g transform={`translate(1060 880) scale(${pop(t, d * 0.62, 0.4)})`}><Txt x={0} y={0} s={190} c="#ffd23f">IT WAS TRAVIS</Txt></g>}
      <g transform={`translate(1100 770) scale(${pop(t, 1.2, 0.4)})`}><Txt x={0} y={0} s={64} c="#ff9a8a" o={t > d * 0.62 ? 0 : 1}>5 DAYS LATER · A CALL</Txt></g>
    </g>
  );
};
const booth: React.FC<SP> = ({ t, d, f }) => (
  <g>
    <Sky kind="N" f={f} /><Pines y={720} n={20} h={280} seed={9} fill="#08122a" f={f} /><Ground y={740} fill="#0a1018" />
    <Glow x={1150} y={560} r={420} k="Y" o={0.4} />
    <g transform="translate(1150 800)">
      <rect x={-96} y={-420} width={192} height={420} fill="#d93a3a" stroke={INK} strokeWidth={7} /><rect x={-76} y={-390} width={152} height={330} fill="#fff2b0" stroke={INK} strokeWidth={5} /><path d="M -76,-300 H 76 M -76,-210 H 76 M 0,-390 V -60" stroke={INK} strokeWidth={5} />
      <rect x={-110} y={-450} width={220} height={36} fill="#fff" stroke={INK} strokeWidth={6} /><Txt x={0} y={-422} s={28} c="#1a1d2b" stroke={0}>TELEPHONE</Txt>
      <g transform="translate(0 -60) scale(0.9)" opacity={0.95}><Person x={0} y={0} s={1.0} pose="stand" shirt="#c24a3a" look={4} /></g>
    </g>
    <g transform={`translate(1560 360) scale(${pop(t, 0.5, 0.4)})`}><rect x={-230} y={-60} width={460} height={120} fill="#1e5a3a" stroke="#e8e0c8" strokeWidth={8} /><Txt x={0} y={12} s={64} stroke={0}>HEBER, AZ</Txt></g>
    <g transform={`translate(700 330) scale(${pop(t, 1.2, 0.4)})`}><Txt x={0} y={0} s={66} c="#fff3df" o={0.95}>EXHAUSTED · CONFUSED</Txt><Txt x={0} y={72} s={66} c="#ff9a8a">FRIGHTENED</Txt></g>
  </g>
);
const where: React.FC<SP> = ({ t, d, f }) => (
  <g>
    <Sky kind="N" f={f} />
    {Array.from({ length: 9 }, (_, i) => { const r = rand(i + 5); return <Txt key={i} x={500 + r() * 1300} y={180 + r() * 560} s={80 + r() * 200} c="#9fe8ff" o={0.15 + 0.3 * Math.abs(Math.sin((f + i * 19) / 30))} rot={(r() - 0.5) * 40}>?</Txt>; })}
    <g transform={`translate(1160 520) scale(${pop(t, 0.3, 0.5)})`}><Txt x={0} y={0} s={130} c="#fff3df">WHERE HAD HE BEEN?</Txt></g>
  </g>
);

/* ============================ SECTION 3 — INSIDE THE CRAFT ============================ */
const Room: React.FC<{ f: number; children?: React.ReactNode; dim?: number }> = ({ f, children, dim = 0 }) => (
  <g>
    <rect width={W} height={H} fill="url(#roomG)" />
    <path d="M 0,0 L 520,260 L 1400,260 L 1920,0 Z" fill="#cfe3e0" stroke={INK} strokeWidth={5} /><path d="M 520,260 H 1400 V 760 H 520 Z" fill="#b8d0cc" stroke={INK} strokeWidth={5} /><path d="M 0,1080 L 520,760 L 1400,760 L 1920,1080 Z" fill="#8fa8a6" stroke={INK} strokeWidth={5} />
    {[640, 960, 1280].map((x, i) => <g key={i}><rect x={x - 90} y={270} width={180} height={26} rx={10} fill="#fff" stroke={INK} strokeWidth={4} /><Glow x={x} y={300} r={200} k="W" o={0.6 + 0.2 * Math.sin(f / 9 + i)} /></g>)}
    {children}
    <rect width={W} height={H} fill="url(#vig)" /><rect width={W} height={H} fill="#06101a" opacity={dim} />
  </g>
);
const Bed: React.FC<{ x: number; y: number }> = ({ x, y }) => <g transform={`translate(${x} ${y})`}><rect x={-300} y={-90} width={600} height={90} rx={16} fill="#e8eef0" stroke={INK} strokeWidth={6} /><rect x={-300} y={-30} width={600} height={40} fill="#7a8a9a" stroke={INK} strokeWidth={5} /><rect x={-290} y={10} width={26} height={90} fill="#5a6a7a" stroke={INK} strokeWidth={4} /><rect x={264} y={10} width={26} height={90} fill="#5a6a7a" stroke={INK} strokeWidth={4} /></g>;
const room: React.FC<SP> = ({ t, d, f }) => (
  <Room f={f} dim={0}>
    <Bed x={1000} y={760} /><g transform="translate(1000 700)"><Person x={0} y={0} s={1.0} pose="lie" shirt="#c24a3a" ang={0} /></g>
    <g transform={`translate(1200 360) scale(${pop(t, d * 0.55, 0.4)})`}><Txt x={0} y={0} s={170} c="#1a1d2b" stroke={0}>HOSPITAL?</Txt></g>
  </Room>
);
const beings: React.FC<SP> = ({ t, d, f }) => (
  <Room f={f} dim={0.18}>
    <Bed x={1000} y={780} /><g transform="translate(1000 720)"><Person x={0} y={0} s={1.0} pose="lie" shirt="#c24a3a" /></g>
    {[[640, 820, 1.35], [1000, 560, 1.15], [1360, 820, 1.35]].map(([x, y, s], i) => <g key={i} opacity={clamp((t - 0.4 - i * 0.6) / 0.4)}><Alien x={x} y={y + (i === 1 ? -20 : 20)} s={s} f={f} ph={i * 20} /></g>)}
    <g transform={`translate(1500 200) scale(${pop(t, 2.2, 0.4)})`}><Txt x={0} y={0} s={56} c="#1a1d2b" stroke={0} w={700}>LARGE HEADS · DARK EYES · PALE SKIN</Txt></g>
  </Room>
);
const escape: React.FC<SP> = ({ t, d, f }) => (
  <g>
    <rect width={W} height={H} fill="#d4e6e4" />
    {Array.from({ length: 9 }, (_, i) => { const k = ((i / 9 + f / 160) % 1), e = k * k; const s = 0.1 + e * 1.9; return <g key={i} transform={`translate(960 470) scale(${s})`}><rect x={-760} y={-460} width={1520} height={920} fill="none" stroke={i % 2 ? "#9db8b6" : "#6a8a88"} strokeWidth={26 / Math.max(0.3, s) * 0.6} rx={80} /></g>; })}
    <Glow x={960} y={470} r={380} k="W" />
    <Person x={960} y={760} s={1.3} f={f} pose="run" shirt="#c24a3a" flip />
    <g opacity={0.9}><Alien x={560} y={800} s={0.9} f={f} /><Alien x={420} y={840} s={1.0} f={f} ph={9} /></g>
    <rect width={W} height={H} fill="url(#vig)" />
    <g transform={`translate(1230 200) scale(${pop(t, 0.8, 0.4)})`}><Txt x={0} y={0} s={84} c="#1a1d2b" stroke={0}>HE FIGHTS · HE FLEES</Txt></g>
  </g>
);
const human: React.FC<SP> = ({ t, d, f }) => (
  <Room f={f} dim={0.1}>
    <Person x={lerp(t, 640, 880, 0, d)} y={800} s={1.2} f={f} pose="walk" shirt="#c24a3a" />
    <Person x={1250} y={800} s={1.25} pose="stand" shirt="#e8eef0" pants="#cfd8de" hat="#cfd8de" />
    <g transform={`translate(1160 200) scale(${pop(t, 0.6, 0.4)})`}><Txt x={0} y={0} s={80} c="#1a1d2b" stroke={0}>A FIGURE THAT LOOKED HUMAN</Txt></g>
  </Room>
);
const mask: React.FC<SP> = ({ t, d, f }) => {
  const k = clamp((t - 1.0) / (d - 1.4));
  return (
    <g>
      <Room f={f} dim={0}>
        <Person x={1000} y={800} s={1.6} f={f} pose="stand" shirt="#c24a3a" mask look={0} />
        <Person x={1380} y={800} s={1.3} pose="stand" shirt="#e8eef0" pants="#cfd8de" hat="#cfd8de" flip />
      </Room>
      <g transform={`translate(1000 600)`}><circle r={1500 + 1900 * (1 - ease(k))} fill="none" stroke="#000" strokeWidth={3000} /></g>
      <g transform={`translate(960 540) scale(${pop(t, d * 0.6, 0.4)})`}><Txt x={0} y={0} s={120} c="#9fe8ff" o={0.9}>LOST CONSCIOUSNESS</Txt></g>
    </g>
  );
};
const roadWake: React.FC<SP> = ({ t, d, f }) => {
  const up = clamp((t - 1.2) / 3.2);
  return (
    <Night f={f}
      after={<G>
        <Person x={760} y={820} s={1.2} pose="lie" shirt="#c24a3a" />
        <g transform={`translate(${1200 + 160 * up} ${620 - 700 * ease(up)}) scale(${0.9 - 0.7 * up})`}><UFO x={0} y={0} f={f} /></g>
        <polygon points={`${1200 + 160 * up - 24},${620 - 700 * ease(up)} ${1200 + 160 * up + 24},${620 - 700 * ease(up)} ${1190},${700} ${1210},${700}`} fill="url(#beamG)" opacity={0.35 * (1 - up)} />
      </G>} />
  );
};
const fiveDays2: React.FC<SP> = ({ t, d, f }) => {
  const day = Math.min(5, 1 + Math.floor(clamp((t - 1) / (d - 2)) * 5));
  return (
    <g>
      <rect width={W} height={H} fill="#0e1220" /><Glow x={1000} y={500} r={900} k="B" o={0.18} />
      <g transform={`translate(900 420) scale(${pop(t, 0.3, 0.4)})`}>
        <circle r={190} fill="#f4ead2" stroke={INK} strokeWidth={9} />{Array.from({ length: 12 }, (_, i) => <path key={i} d="M 0,-170 V -150" transform={`rotate(${i * 30})`} stroke={INK} strokeWidth={8} />)}
        <path d="M 0,0 V -110" stroke={INK} strokeWidth={10} strokeLinecap="round" transform={`rotate(${(t / d) * 360 * 0.25})`} /><path d="M 0,0 V -80" stroke="#b3202a" strokeWidth={10} strokeLinecap="round" transform={`rotate(${(t / d) * 360 * 3})`} />
        <Txt x={0} y={290} s={64} c="#9fe8ff">HE THOUGHT: HOURS</Txt>
      </g>
      <g transform={`translate(1450 400) scale(${pop(t, d * 0.55, 0.4)})`}><Cal x={0} y={0} n={day} s={0.85} /><Txt x={0} y={320} s={64} c="#ff6a5a">REALITY: 5 DAYS</Txt></g>
    </g>
  );
};

/* ============================ SECTION 4 — WAS IT A HOAX? ============================ */
const famous: React.FC<SP> = ({ t, d, f }) => (
  <g>
    <rect width={W} height={H} fill="#12141f" /><Glow x={1000} y={450} r={800} k="O" o={0.15} />
    {[0, 1, 2].map((i) => <g key={i} transform={`translate(${760 + i * 70} ${420 + i * 28}) scale(${pop(t, 0.2 + i * 0.3, 0.4)}) rotate(${-8 + i * 7})`}><Paper x={0} y={0} w={460} h={360}><Txt x={0} y={-110} s={52} c="#1a1d2b" stroke={0}>EXTRA! EXTRA!</Txt><Txt x={0} y={-40} s={52} c="#b3202a" stroke={0}>UFO ABDUCTION?</Txt>{[0, 1, 2, 3].map((r) => <rect key={r} x={-190} y={0 + r * 30} width={380 - (r % 2) * 90} height={10} fill="#8a8272" />)}</Paper></g>)}
    <g transform={`translate(1480 600) scale(${pop(t, 3.0, 0.4)}) rotate(5)`}><rect x={-230} y={-130} width={460} height={260} fill="#111" stroke="#e8e0c8" strokeWidth={8} /><rect x={-230} y={-130} width={460} height={70} fill="#e8e0c8" stroke="#e8e0c8" strokeWidth={4} />{Array.from({ length: 8 }, (_, i) => <path key={i} d={`M ${-230 + i * 58},-130 l 30,70 h -30 Z`} fill="#111" />)}<Txt x={0} y={30} s={48} stroke={0} c="#ffd23f">FIRE IN THE SKY</Txt><Txt x={0} y={90} s={44} stroke={0} c="#e8e0c8">1993 FILM</Txt></g>
  </g>
);
const doubt: React.FC<SP> = ({ t, d, f }) => (
  <g>
    <rect width={W} height={H} fill="#13121d" />
    {Array.from({ length: 5 }, (_, i) => <g key={i} transform={`translate(${760 + i * 220} ${700}) `}><Person x={0} y={0} s={1.1} pose="stand" shirt={["#4a4a6a", "#6a4a4a", "#4a6a4a", "#6a6a4a", "#4a6a6a"][i]} /><g transform={`translate(10 -230) scale(${pop(t, 0.4 + i * 0.35, 0.35)})`}><Txt x={0} y={0} s={130} c="#ffd23f" rot={(i - 2) * 8}>?</Txt></g></g>)}
    <g transform={`translate(1180 200) scale(${pop(t, 0.8, 0.4)})`}><Txt x={0} y={0} s={96} c="#fff3df">NOT EVERYONE BELIEVED HIM</Txt></g>
  </g>
);
const Card: React.FC<{ x: number; y: number; t: number; at: number; title: string; sub: string; ico: React.ReactNode }> = ({ x, y, t, at, title, sub, ico }) => (
  <g transform={`translate(${x} ${y}) scale(${pop(t, at, 0.4)})`}><Paper x={0} y={0} w={400} h={460} fill="#f4ead2" rot={x < 1000 ? -3 : x > 1300 ? 3 : 0}><g transform="translate(0 -70)">{ico}</g><Txt x={0} y={110} s={62} c="#b3202a" stroke={0}>{title}</Txt><Txt x={0} y={160} s={34} c="#333" stroke={0} w={500}>{sub}</Txt></Paper></g>
);
const motives: React.FC<SP> = ({ t, d, f }) => (
  <g>
    <rect width={W} height={H} fill="#12141f" />
    <Card x={760} y={430} t={t} at={0.6} title="PUBLICITY" sub="STAGED FOR ATTENTION" ico={<g><path d="M -60,30 L 60,-50 V 80 Z" fill="#d93a3a" stroke={INK} strokeWidth={5} /><rect x={-90} y={0} width={34} height={50} fill="#888" stroke={INK} strokeWidth={4} /><path d="M 80,-30 q 30,30 0,70 M 100,-50 q 50,50 0,110" stroke="#ffd23f" strokeWidth={7} fill="none" /></g>} />
    <Card x={1180} y={430} t={t} at={d * 0.3} title="REWARDS" sub="FINANCIAL GAIN" ico={<g><circle r={90} fill="#ffd23f" stroke={INK} strokeWidth={6} /><Txt x={0} y={42} s={120} c="#7a4a0a" stroke={0}>$</Txt></g>} />
    <Card x={1600} y={430} t={t} at={d * 0.6} title="CONTRACT" sub="THE CREW'S WORK DEAL" ico={<g><Paper x={0} y={0} w={130} h={170} fill="#fff"><path d="M -40,-40 H 40 M -40,-10 H 40 M -40,20 H 10" stroke="#888" strokeWidth={7} /><path d="M 10,50 q 20,-30 40,0" stroke="#2a5ac2" strokeWidth={6} fill="none" /></Paper></g>} />
    <g transform={`translate(1180 800) scale(${pop(t, 0.2, 0.4)})`}><Txt x={0} y={0} s={46} c="#ffb12a" sp={4}>SKEPTICS SUGGESTED…</Txt></g>
  </g>
);
const polyDoubt: React.FC<SP> = ({ t, d, f }) => (
  <g>
    <rect width={W} height={H} fill="#10131f" /><Glow x={1100} y={420} r={700} k="R" o={0.18} />
    <Poly f={f} t={t} d={d} x={1180} y={420} />
    <g transform={`translate(1180 420) scale(${pop(t, 1.0, 0.4)}) rotate(-12)`}><rect x={-330} y={-70} width={660} height={140} fill="none" stroke="#ff4a4a" strokeWidth={14} rx={14} /><Txt x={0} y={34} s={96} c="#ff4a4a">RELIABILITY?</Txt></g>
    <g transform={`translate(1180 800) scale(${pop(t, 1.8, 0.4)})`}><Txt x={0} y={0} s={60} c="#fff3df">POLYGRAPHS QUESTIONED</Txt></g>
  </g>
);
const noEvidence: React.FC<SP> = ({ t, d, f }) => (
  <g>
    <rect width={W} height={H} fill="#0f121c" /><Glow x={1180} y={440} r={720} k="C" o={0.14} />
    <g transform="translate(1180 470)"><rect x={-300} y={-190} width={600} height={360} rx={18} fill="#9fe8ff" opacity={0.12} stroke="#9fe8ff" strokeWidth={8} /><rect x={-320} y={170} width={640} height={50} fill="#3a3f55" stroke={INK} strokeWidth={6} />
      <Txt x={0} y={30} s={170} c="#9fe8ff" o={0.35 + 0.15 * Math.sin(f / 10)}>EMPTY</Txt></g>
    <g transform={`translate(${760 + 90 * Math.sin(t * 1.3)} ${440 + 40 * Math.cos(t * 1.7)}) rotate(-35)`}><circle r={70} fill="#9fe8ff" opacity={0.15} stroke="#e8e0c8" strokeWidth={14} /><rect x={66} y={-14} width={130} height={28} rx={12} fill="#e8e0c8" stroke={INK} strokeWidth={5} /></g>
    <g transform={`translate(1180 740) scale(${pop(t, 0.6, 0.4)})`}><Txt x={0} y={0} s={50} c="#fff3df">NO INDEPENDENTLY VERIFIED PHYSICAL EVIDENCE</Txt></g>
  </g>
);
const maintains: React.FC<SP> = ({ t, d, f }) => (
  <g>
    <rect width={W} height={H} fill="#0d0f1a" />
    <polygon points="1180,0 760,1080 1600,1080" fill="url(#coneG)" opacity={0.0} />
    <Glow x={1180} y={500} r={620} k="Y" o={0.28} />
    <Person x={1180} y={830} s={1.8} f={f} pose="stand" shirt="#c24a3a" />
    <g transform={`translate(1180 330) scale(${pop(t, 0.5, 0.45)})`}><Txt x={0} y={0} s={120} c="#ffd23f">“IT WAS REAL.”</Txt><Txt x={0} y={64} s={42} c="#fff3df" w={500}>— WALTON'S POSITION, THEN AND NOW</Txt></g>
  </g>
);

/* ============================ SECTION 5 — THE ENDING ============================ */
const whatHappened: React.FC<SP> = ({ t, d, f }) => (
  <Night f={f} shift={-t * 8} road={false}
    after={<G><Glow x={1250} y={600} r={380} k="C" o={0.45 + 0.15 * Math.sin(f / 9)} />
      <g transform={`translate(1160 330) scale(${pop(t, 0.3, 0.5)})`}><Txt x={0} y={0} s={130} c="#fff3df">WHAT REALLY HAPPENED</Txt><Txt x={0} y={120} s={130} c="#9fe8ff">IN THAT FOREST?</Txt></g>
    </G>} />
);
const options: React.FC<SP> = ({ t, d, f }) => (
  <g>
    <rect width={W} height={H} fill="#0d1020" /><Glow x={1180} y={440} r={800} k="B" o={0.2} />
    <Card x={760} y={440} t={t} at={0.4} title="A HOAX?" sub="AN ELABORATE STORY" ico={<g><path d="M -70,40 q 0,-100 70,-100 q 70,0 70,100 Z" fill="#cfd8de" stroke={INK} strokeWidth={5} /><circle cx={-24} cy={-20} r={10} fill={INK} /><circle cx={24} cy={-20} r={10} fill={INK} /><path d="M -30,16 q 30,22 60,0" stroke={INK} strokeWidth={6} fill="none" /></g>} />
    <Card x={1180} y={440} t={t} at={d * 0.3} title="UNEXPLAINED" sub="SOMETHING HE COULDN'T EXPLAIN" ico={<Txt x={0} y={60} s={200} c="#2a5ac2" stroke={0}>?</Txt>} />
    <Card x={1600} y={440} t={t} at={d * 0.62} title="BEYOND US" sub="SEVEN WORKERS, ONE ENCOUNTER" ico={<g transform="scale(0.5)"><UFO x={0} y={20} f={f} hover={0} /></g>} />
  </g>
);
const Stamp: React.FC<{ x: number; y: number; t: number; at: number; c: string; rot: number; children: React.ReactNode; sub?: string }> = ({ x, y, t, at, c, rot, children, sub }) => {
  const p = clamp((t - at) / 0.22), s = p <= 0 ? 0 : 1 + (1 - p) * 1.4;
  return <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={clamp(p * 2)}><rect x={-500} y={-80} width={1000} height={160} rx={14} fill="none" stroke={c} strokeWidth={14} /><Txt x={0} y={26} s={70} c={c}>{children}</Txt></g>;
};
const verdict: React.FC<SP> = ({ t, d, f }) => (
  <g>
    <rect width={W} height={H} fill="#0d0f1a" />
    <Stamp x={1200} y={300} t={t} at={0.4} c="#4be08a" rot={-3}>THE DISAPPEARANCE WAS REAL</Stamp>
    <Stamp x={1200} y={540} t={t} at={d * 0.55} c="#ff5a5a" rot={2}>THE EXPLANATION REMAINS DISPUTED</Stamp>
  </g>
);
const question: React.FC<SP> = ({ t, d, f }) => (
  <Night f={f} shift={-t * 12}
    after={<G>
      <Glow x={1450} y={600} r={460} k="C" o={0.5 + 0.2 * Math.sin(f / 8)} /><ellipse cx={1450} cy={610} rx={90} ry={38} fill="#eaffff" />
      <Truck x={lerp(t, -400, 640, 0, d)} y={846} s={1.0} f={f} moving />
      <g transform={`translate(1160 260) scale(${pop(t, 0.4, 0.45)})`}><Txt x={0} y={0} s={96} c="#fff3df">THE MOST UNSETTLING QUESTION…</Txt></g>
    </G>} />
);
const choice: React.FC<SP> = ({ t, d, f }) => (
  <g>
    <rect width={W} height={H} fill="#0a0d18" />
    <path d="M 480,1080 L 1100,520 L 1100,300 M 1100,520 L 1900,980" stroke="none" />
    <polygon points="560,1080 1180,560 1260,560 1060,1080" fill="#23283a" stroke={INK} strokeWidth={6} />
    <polygon points="1200,560 1260,560 1900,1000 1600,1080" fill="#23283a" stroke={INK} strokeWidth={6} />
    <Glow x={1230} y={470} r={340} k="C" o={0.5 + 0.2 * Math.sin(f / 8)} />
    <g transform={`translate(880 340) scale(${pop(t, 0.4, 0.4)})`}><rect x={-300} y={-70} width={600} height={140} rx={16} fill="#d93a3a" stroke={INK} strokeWidth={6} /><Txt x={0} y={30} s={96}>APPROACH?</Txt></g>
    <g transform={`translate(1450 380) scale(${pop(t, d * 0.45, 0.4)})`}><rect x={-330} y={-70} width={660} height={140} rx={16} fill="#2a5ac2" stroke={INK} strokeWidth={6} /><Txt x={0} y={30} s={96}>KEEP DRIVING?</Txt></g>
  </g>
);
const outro: React.FC<SP> = ({ t, d, f }) => (
  <g>
    <rect width={W} height={H} fill="#0a0d16" />
    <g transform="translate(960 480)">{Array.from({ length: 24 }, (_, i) => <path key={i} d={`M 0,0 L ${Math.cos((i / 24) * 6.283 - f / 200) * 1800},${Math.sin((i / 24) * 6.283 - f / 200) * 1800} L ${Math.cos(((i + 0.5) / 24) * 6.283 - f / 200) * 1800},${Math.sin(((i + 0.5) / 24) * 6.283 - f / 200) * 1800} Z`} fill={i % 2 ? "#3b0f14" : "#1a0b12"} />)}</g>
    <Glow x={960} y={480} r={800} k="R" o={0.45} />
    <g transform={`translate(960 200) scale(${pop(t, 0.2, 0.45)})`}><Txt x={0} y={0} s={90} c="#fff3df">LET ME KNOW WHAT YOU THINK</Txt></g>
    <g transform={`translate(1500 700) scale(${pop(t, 1.0, 0.45)})`}><rect x={-230} y={-80} width={460} height={140} rx={30} fill="#fff3df" stroke={INK} strokeWidth={6} /><path d="M -100,60 L -140,120 L -40,60 Z" fill="#fff3df" stroke={INK} strokeWidth={6} /><Txt x={0} y={20} s={52} c="#1a1d2b" stroke={0}>YOUR THEORY?</Txt></g>
  </g>
);


/* ============================ CHANNEL INTRO SCENES ============================ */
const caseFiles: React.FC<SP> = ({ t, d, f }) => (
  <g>
    <rect width={W} height={H} fill="#14110f" /><Glow x={1150} y={330} r={900} k="O" o={0.22 + 0.04 * Math.sin(f / 12)} />
    <rect x={0} y={720} width={W} height={400} fill="#2a1d14" /><path d="M 0,720 H 1920" stroke={INK} strokeWidth={6} />
    {[0, 1, 2, 3, 4].map((i) => {
      const x = 760 + i * 215, rot = -12 + i * 6, p = pop(t, 0.2 + i * 0.3, 0.35), st = pop(t, 0.8 + i * 0.3, 0.2);
      return (
        <g key={i} transform={`translate(${x} ${520 - (i % 2) * 30}) rotate(${rot}) scale(${p})`}>
          <rect x={-110} y={-170} width={220} height={310} fill="#d9b66b" stroke={INK} strokeWidth={5} />
          <path d="M -110,-170 L -80,-204 H 20 L 50,-170 Z" fill="#c9a45a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <Txt x={-30} y={-178} s={26} c="#3a2a14" stroke={0}>{`CASE 00${i + 1}`}</Txt>
          {[0, 1, 2, 3].map((r) => <rect key={r} x={-80} y={-110 + r * 28} width={160 - (r % 2) * 50} height={9} fill="#8a6a2a" />)}
          <g transform={`translate(0 60) rotate(-14) scale(${st})`}><rect x={-96} y={-34} width={192} height={68} rx={8} fill="none" stroke="#d93a3a" strokeWidth={8} /><Txt x={0} y={14} s={44} c="#d93a3a" stroke={0}>UNSOLVED</Txt></g>
        </g>
      );
    })}
    {Array.from({ length: 6 }, (_, i) => { const r = rand(i + 30); return <Txt key={i} x={650 + r() * 1150} y={150 + r() * 520} s={60 + r() * 90} c="#ffb15a" o={0.1 + 0.2 * Math.abs(Math.sin((f + i * 17) / 25))} rot={(r() - 0.5) * 40}>?</Txt>; })}
    <g transform={`translate(1230 140) scale(${pop(t, 0.2, 0.45)})`}><Txt x={0} y={0} s={112} c="#fff3df">REAL CASES. NO ANSWERS.</Txt></g>
  </g>
);
const podcastMic: React.FC<SP> = ({ t, d, f }) => (
  <g>
    <rect width={W} height={H} fill="#0e1020" /><Glow x={1180} y={460} r={760} k="R" o={0.22} />
    <g transform={`translate(1180 150) scale(${pop(t, 0.2, 0.4)})`}><rect x={-170} y={-58} width={340} height={116} rx={18} fill="#2a0e12" stroke="#ff3b3b" strokeWidth={8} /><Txt x={0} y={30} s={92} c="#ff3b3b" o={0.7 + 0.3 * Math.sin(f / 8)}>ON AIR</Txt><Glow x={0} y={0} r={260} k="R" o={0.3} /></g>
    <g transform="translate(1180 520)">
      <path d="M -140,-40 Q -140,150 0,150 Q 140,150 140,-40" fill="none" stroke="#9aa3b4" strokeWidth={12} strokeLinecap="round" />
      <rect x={-8} y={150} width={16} height={190} fill="#6a7284" stroke={INK} strokeWidth={4} /><rect x={-110} y={338} width={220} height={26} rx={10} fill="#4a5164" stroke={INK} strokeWidth={5} />
      <rect x={-70} y={-200} width={140} height={250} rx={70} fill="#3a3f4f" stroke={INK} strokeWidth={7} />
      {Array.from({ length: 6 }, (_, r) => <path key={r} d={`M -62,${-160 + r * 34} H 62`} stroke="#6a7284" strokeWidth={5} />)}{Array.from({ length: 5 }, (_, c) => <path key={c} d={`M ${-48 + c * 24},-196 V 44`} stroke="#6a7284" strokeWidth={4} />)}
      <rect x={-72} y={-8} width={144} height={14} rx={6} fill="#ffd23f" stroke={INK} strokeWidth={4} />
    </g>
    <g transform="translate(1180 880)">{Array.from({ length: 41 }, (_, i) => { const e = Math.abs(Math.sin(i * 0.6 + f / 5)) * Math.abs(Math.sin(i * 0.23 + f / 11)); return <rect key={i} x={-410 + i * 20} y={-14 - 54 * e} width={12} height={28 + 108 * e} rx={5} fill={i % 2 ? "#ff6a5a" : "#ffd9c0"} opacity={0.9} />; })}</g>
    <g transform={`translate(780 300) scale(${pop(t, 0.8, 0.4)})`}><Txt x={0} y={0} s={80} c="#fff3df">A PODCAST</Txt></g>
  </g>
);
const Phone: React.FC<{ f: number; t: number; s?: number }> = ({ f, t, s = 1 }) => {
  const k = (t * 0.25) % 3;
  return (
    <g transform={`scale(${s})`}>
      <rect x={-210} y={-380} width={420} height={760} rx={46} fill="#0b0b12" stroke="#e8e0c8" strokeWidth={10} />
      <rect x={-188} y={-352} width={376} height={704} rx={30} fill="#f4ead2" />
      <clipPath id="phoneClip"><rect x={-188} y={-352} width={376} height={704} rx={30} /></clipPath>
      <g clipPath="url(#phoneClip)">
        <rect x={-188} y={-352} width={376} height={76} fill="#d93a3a" stroke={INK} strokeWidth={5} /><Txt x={0} y={-300} s={46} c="#fff3df" stroke={0.1}>ESCAPE SURVIVAL</Txt>
        {[0, 1, 2].map((i) => { const y = -262 + i * 204, z = 1 + 0.06 * Math.sin((f + i * 30) / 30); const act = Math.floor(k) === i;
          return (
            <g key={i} transform={`translate(0 ${y})`}>
              <rect x={-176} y={0} width={352} height={196} fill={["#14224a", "#3a2a4a", "#0f3a4a"][i]} stroke={INK} strokeWidth={7} />
              <g transform={`translate(0 98) scale(${z}) translate(0 -98)`}>
                {i === 0 && <g><circle cx={110} cy={50} r={26} fill="#eaf6ff" /><path d="M -176,150 H 176 V 196 H -176 Z" fill="#0a1220" />{[-120, -40, 60].map((x) => <path key={x} d={`M ${x - 30},160 L ${x},70 L ${x + 30},160 Z`} fill="#0a2a22" stroke={INK} strokeWidth={3} />)}<Person x={20 + 30 * Math.sin(f / 9)} y={170} s={0.5} f={f} pose="run" shirt="#c24a3a" /></g>}
                {i === 1 && <g><path d="M -176,196 L -60,40 L 20,120 L 100,20 L 176,196 Z" fill="#5a4a6a" stroke={INK} strokeWidth={4} /><path d="M 100,20 V 90" stroke="#e8d8b0" strokeWidth={4} strokeDasharray="8 6" /><Person x={70} y={104} s={0.38} pose="stand" shirt="#4a8a5a" /><g transform="translate(-110 70) rotate(-8)"><path d="M 0,0 L 18,-30 L 30,-8 L 52,-26 L 44,6 L 66,16 L 36,20 L 28,48 L 14,22 L -14,34 L -2,8 Z" fill="#ffd23f" stroke={INK} strokeWidth={4} /></g></g>}
                {i === 2 && <g><path d="M -176,150 Q -120,120 -60,150 T 60,150 T 176,150 V 196 H -176 Z" fill="#1a6a9a" stroke={INK} strokeWidth={4} /><path d="M -50,140 H 70 L 55,162 H -35 Z" fill="#8a5a2a" stroke={INK} strokeWidth={4} /><Person x={10} y={140} s={0.34} pose="stand" shirt="#c24a3a" /></g>}
              </g>
              {act && <rect x={-176} y={0} width={352} height={196} fill="none" stroke="#ffd23f" strokeWidth={8} />}
              <rect x={-170} y={6} width={150} height={32} fill="#ffd23f" stroke={INK} strokeWidth={3} /><Txt x={-95} y={31} s={24} c="#1a1d2b" stroke={0}>{["SURVIVE.", "CLIMB.", "ESCAPE."][i]}</Txt>
            </g>
          );
        })}
      </g>
    </g>
  );
};
const comicShorts: React.FC<SP> = ({ t, d, f }) => (
  <g>
    <rect width={W} height={H} fill="#10101a" /><Glow x={1300} y={440} r={760} k="R" o={0.2} />
    <g transform="translate(1420 430)"><g transform={`scale(${pop(t, 0.2, 0.5)})`}><Phone f={f} t={t} s={0.95} /></g></g>
    <g transform={`translate(800 260) scale(${pop(t, 0.5, 0.4)})`}><Txt x={0} y={0} s={56} c="#ff8a7a" sp={4}>ON MY SHORTS</Txt></g>
    <g transform={`translate(800 360) scale(${pop(t, 1.0, 0.4)})`}><Txt x={0} y={0} s={84} c="#fff3df">ESCAPE SURVIVAL</Txt></g>
    <g transform={`translate(800 460) scale(${pop(t, 1.5, 0.4)})`}><Txt x={0} y={0} s={70} c="#ffd23f">MOTION COMICS</Txt></g>
  </g>
);
const comicCheck: React.FC<SP> = ({ t, d, f }) => (
  <g>
    <rect width={W} height={H} fill="#10101a" /><Glow x={1100} y={440} r={900} k="R" o={0.28} />
    {Array.from({ length: 18 }, (_, i) => <path key={i} d={`M 1100,430 L ${1100 + Math.cos((i / 18) * 6.283 + f / 90) * 1400},${430 + Math.sin((i / 18) * 6.283 + f / 90) * 1400}`} stroke="#ff3b3b" strokeWidth={4} opacity={0.12} />)}
    <g transform="translate(1100 420)"><g transform={`scale(${pop(t, 0.1, 0.4)}) rotate(${Math.sin(f / 12) * 2})`}><Phone f={f} t={t + 2} s={1.0} /></g></g>
    <g transform={`translate(1100 100) scale(${pop(t, 0.2, 0.4)})`}><rect x={-300} y={-62} width={600} height={110} rx={16} fill="#d93a3a" stroke={INK} strokeWidth={7} /><Txt x={0} y={22} s={84}>CHECK IT OUT</Txt></g>
    <g transform={`translate(${760 + 24 * Math.sin(f / 5)} 470)`}><path d="M -90,-30 H 20 V -70 L 110,0 L 20,70 V 30 H -90 Z" fill="#ffd23f" stroke={INK} strokeWidth={6} strokeLinejoin="round" /></g>
  </g>
);
const subscribe: React.FC<SP> = ({ t, d, f }) => {
  const click = clamp((t - d * 0.55) / 0.25), sub = click > 0.6;
  return (
    <g>
      <rect width={W} height={H} fill="#0a0d16" />
      <g transform="translate(960 480)">{Array.from({ length: 24 }, (_, i) => <path key={i} d={`M 0,0 L ${Math.cos((i / 24) * 6.283 + f / 200) * 1800},${Math.sin((i / 24) * 6.283 + f / 200) * 1800} L ${Math.cos(((i + 0.5) / 24) * 6.283 + f / 200) * 1800},${Math.sin(((i + 0.5) / 24) * 6.283 + f / 200) * 1800} Z`} fill={i % 2 ? "#3b0f14" : "#1a0b12"} />)}</g>
      <Glow x={960} y={480} r={800} k="R" o={0.45} />
      <g transform={`translate(660 150) scale(${pop(t, 0.2, 0.4)})`}><rect x={-130} y={-56} width={260} height={112} rx={56} fill="#fff3df" stroke={INK} strokeWidth={6} /><g transform="translate(-72 0) scale(0.62)"><path d="M -60,12 L -60,-12 L -44,-12 L -28,-44 Q -14,-46 -12,-28 L -16,-12 H 14 Q 26,-10 22,4 Q 24,16 12,18 H -40 Z" fill="#1a1d2b" /></g><Txt x={34} y={14} s={44} c="#1a1d2b" stroke={0}>LIKE</Txt></g>
      <g transform={`translate(1060 150) scale(${pop(t, 0.6, 0.4)})`}><rect x={-230} y={-56} width={460} height={112} rx={20} fill={sub ? "#555a6a" : "#ff2a2a"} stroke={INK} strokeWidth={6} /><Txt x={0} y={22} s={70} c="#fff">{sub ? "SUBSCRIBED" : "SUBSCRIBE"}</Txt></g>
      <g transform={`translate(1420 150) scale(${pop(t, 1.0, 0.4)}) rotate(${sub ? Math.sin(f / 3) * 14 : 0})`}><path d="M 0,-44 Q 40,-44 40,2 V 24 L 56,40 H -56 L -40,24 V 2 Q -40,-44 0,-44 Z" fill="#ffd23f" stroke={INK} strokeWidth={6} /><circle cx={0} cy={54} r={12} fill="#ffd23f" stroke={INK} strokeWidth={5} /></g>
      {click > 0 && <g transform={`translate(${1180 - 40 * (1 - click)} ${230 + 80 * (1 - click)}) scale(${1 - 0.15 * Math.sin(click * 3.14)})`}><path d="M 0,0 L 0,70 L 20,52 L 34,84 L 48,78 L 34,46 L 60,44 Z" fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" /></g>}
    </g>
  );
};

export const SCENES: Record<string, React.FC<any>> = { brand, caseFiles, podcastMic, comicShorts, comicCheck, subscribe };

export type Shot = { id: string; at: [number, number]; host?: "corner" | "center"; tag?: { k: "DOCUMENTED" | "REPORTED" | "DISPUTED" | "ACCOUNT"; t: string }; tagAt?: number };
export const SHOTS: Shot[] = [
  { id: "brand", at: [0, 0], host: "center" }, { id: "caseFiles", at: [0, 1] }, { id: "podcastMic", at: [0, 2] },
  { id: "comicShorts", at: [0, 3] }, { id: "comicCheck", at: [0, 4] }, { id: "subscribe", at: [0, 5], host: "center" },
];
