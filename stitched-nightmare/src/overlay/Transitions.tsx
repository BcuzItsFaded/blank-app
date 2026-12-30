import { useMemo } from 'react';
import { useVideoConfig } from 'remotion';
import { clamp, h1, key, smooth } from '../engine/noise';
import { tex } from '../engine/textiles';
import { SHOTS, STARTS } from '../timeline';

/** Sewn transitions, drawn as SVG paths. All of them move on twos, like the puppets. */
const at = (id: string) => STARTS[SHOTS.findIndex((s) => s.id === id)] ?? 1e9;

/** Crimson yarn is knitted over the picture, then the knitting unravels row by row. */
const Unravel = ({ s, W, H }: { s: number; W: number; H: number }) => {
  const N = Math.round(H / 74), hh = H / N; const rows: any[] = [];
  for (let i = 0; i < N; i++) {
    const dir = i % 2 ? 1 : -1, inn = clamp((s + 6 - (i / N) * 2.6 - h1(i, 2)) / 2), out = clamp((s - 0.4 - ((N - 1 - i) / N) * 6 - h1(i, 3) * 0.6) / 1.7), k = inn * (1 - out); if (k <= 0) continue;
    const y = hh * (i + 0.5), n = Math.round(W / 60), loose = out > 0 ? 1 + 2.5 * out : 1; let d = `M ${dir > 0 ? -60 : W + 60} ${y}`; for (let j = 0; j <= n; j++) { const x0 = dir > 0 ? -60 + j * (W + 120) / n : W + 60 - j * (W + 120) / n, st = dir * (W + 120) / n; d += ` q ${st * 0.5} ${(j % 2 ? 1 : -1) * 16 * loose * (0.8 + h1(i * 31 + j, 5) * 0.5)} ${st} 0`; void x0; }
    const L = (W + 120) * 1.12 * (loose > 1 ? 1 + 0.06 * loose : 1); const dash = { strokeDasharray: `${L * k} ${L * 3}`, fill: 'none' as const, strokeLinecap: 'round' as const };
    rows.push(<g key={i}><path d={d} stroke="#120405" strokeWidth={hh * 1.42} {...dash} transform="translate(0 9)" opacity={0.75} /><path d={d} stroke="#5b1417" strokeWidth={hh * 1.24} {...dash} /><path d={d} stroke="url(#ply)" strokeWidth={hh * 1.12} {...dash} /><path d={d} stroke="#c8554a" strokeOpacity={0.22} strokeWidth={hh * 0.26} {...dash} transform={`translate(0 ${-hh * 0.27})`} /></g>);
  }
  return <>{rows}</>;
};

/** Two halves of cloth close over the picture; whip stitches sew them. Later the stitches snap and it opens again. */
const Sewn = ({ s, W, H, burl }: { s: number; W: number; H: number; burl: string }) => {
  const c = key(s, [[-9, 0], [-5, 0.86], [-3.5, 0.9], [-1, 1], [4, 1], [5, 0.97], [9.5, 0]]); if (c <= 0) return null; const n = 26; const gap = (y: number) => (1 - c) * W * 0.56 * (0.75 + 0.35 * Math.sin((y / H) * Math.PI));
  const edge = (k: number) => Array.from({ length: n + 1 }, (_, i) => { const y = (i / n) * (H + 80) - 40; return [W / 2 + k * gap(y) + 7 * Math.sin(i * 1.7) + (h1(i, 7) - 0.5) * 16 + (1 - c) * k * 18 * (h1(i, 8) - 0.5), y]; });
  const P = (k: number) => { const e = edge(k); return `M ${k < 0 ? -80 : W + 80} -40 ` + e.map(([x, y]) => `L ${x} ${y}`).join(' ') + ` L ${k < 0 ? -80 : W + 80} ${H + 40} Z`; }; const M = 13;
  return <g>{[-1, 1].map((k) => { const e = edge(k); const rim = 'M ' + e.map(([x, y]) => `${x + k * 9} ${y}`).join(' L '); return <g key={k} filter="url(#sh)"><path d={P(k)} fill={`url(#burl${k})`} /><path d={P(k)} fill={k < 0 ? 'url(#shL)' : 'url(#shR)'} /><path d={rim} stroke="#1a0f0a" strokeOpacity={0.55} strokeWidth={26} fill="none" /><path d={rim} stroke="#8d7048" strokeWidth={13} fill="none" strokeLinejoin="round" />{e.map(([x, y], i) => <path key={i} d={`M ${x + k * 4} ${y} q ${-k * (14 + 20 * h1(i, 3))} ${8 * h1(i, 5)} ${-k * (10 + 26 * h1(i, 4))} ${26 * (h1(i, 6) - 0.2)}`} stroke="#a98a5c" strokeWidth={2.4} fill="none" />)}</g>; })}
    {Array.from({ length: M }, (_, i) => { const y = ((i + 0.5) / M) * H, g = gap(y), sewn = clamp((s + 5.4 - (i / M) * 5) / 0.9), snap = clamp((s - 3.6 - h1(i, 9) * 1.3) / 1.6); if (sewn <= 0 || snap >= 1) return null; const x0 = W / 2 - g - 58, x1 = W / 2 + g + 58, sk = (h1(i, 11) - 0.5) * 34 + 26, L = x1 - x0 + 30; const d = snap > 0 ? `M ${x0} ${y - sk} q ${30} ${50 * snap} ${20 + 30 * snap} ${120 * snap}` : `M ${x0} ${y - sk} Q ${W / 2} ${y - 16} ${x1} ${y + sk}`;
      const p = { d, fill: 'none', strokeLinecap: 'round' as const, strokeDasharray: `${L * 1.3 * sewn} ${L * 4}` }; return <g key={i} opacity={1}><path {...p} stroke="#000" strokeOpacity={0.45} strokeWidth={24} transform="translate(4 9)" /><path {...p} stroke="#5b1417" strokeWidth={19} /><path {...p} stroke="url(#ply)" strokeWidth={15} /></g>; })}</g>;
};

/** Black felt torn from top to bottom to let the next picture through. */
const Tear = ({ s, W, H, felt }: { s: number; W: number; H: number; felt: string }) => {
  if (s < 0 || s > 7) return null; const n = 44; const w = (y: number) => { const head = smooth(0, 1, clamp((s + 0.8) / 2.4 - y / H * 0.75)); return head * W * (0.05 + 0.75 * smooth(0.8, 6.5, s) ** 1.6) + (head > 0 ? 6 : 0); };
  return <g>{[-1, 1].map((k) => { const e = Array.from({ length: n + 1 }, (_, i) => { const y = (i / n) * (H + 40) - 20; return [W / 2 + 70 * Math.sin(y / H * 5 + 0.6) + (h1(i, 22) - 0.5) * 34 + k * w(y) + k * (w(y) > 1 ? h1(i, 23 + k) * 16 : 0), y]; }); const d = `M ${k < 0 ? -80 : W + 80} -20 ` + e.map(([x, y]) => `L ${x} ${y}`).join(' ') + ` L ${k < 0 ? -80 : W + 80} ${H + 20} Z`; return <g key={k} filter="url(#sh)"><path d={d} fill="url(#felt)" />{e.map(([x, y], i) => w(y) > 4 && <path key={i} d={`M ${x + k * 6} ${y} q ${-k * 22 * h1(i, 31)} ${10} ${-k * (12 + 44 * h1(i, 32))} ${40 * (h1(i, 33) - 0.3)}`} stroke={i % 5 ? '#4a4340' : '#7d2224'} strokeWidth={2.6} fill="none" />)}</g>; })}</g>;
};

export const Transitions = ({ step }: { step: number }) => {
  const { width: W, height: H } = useVideoConfig(); const T = useMemo(() => ({ burl: tex.burlap().canvas.toDataURL(), felt: tex.felt(6).canvas.toDataURL() }), []);
  const a = step - at('bedroom'), b = step - at('corridor'), c = step - at('chest'); const A = a > -7 && a < 10, B = b >= 0 && b < 8, C = c > -10 && c < 10; if (!A && !B && !C) return null;
  return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
    <defs>
      <pattern id="ply" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><rect width="26" height="26" fill="#651a1e" /><rect width="7" height="26" fill="#2c080b" /><rect x="13" width="5" height="26" fill="#7d2a2a" /></pattern>
      {[-1, 1].map((k) => <pattern key={k} id={`burl${k}`} width="640" height="640" patternUnits="userSpaceOnUse" patternTransform={`rotate(${k * 2})`}><image href={T.burl} width="640" height="640" /><rect width="640" height="640" fill={k < 0 ? '#8f6248' : '#7a4c3a'} style={{ mixBlendMode: 'multiply' }} /></pattern>)}
      <pattern id="felt" width="560" height="560" patternUnits="userSpaceOnUse"><image href={T.felt} width="560" height="560" /><rect width="560" height="560" fill="#1d1a1b" style={{ mixBlendMode: 'multiply' }} /></pattern>
      <linearGradient id="shL"><stop offset="0" stopColor="#000" stopOpacity="0.75" /><stop offset="0.8" stopColor="#000" stopOpacity="0.12" /><stop offset="1" stopColor="#000" stopOpacity="0.5" /></linearGradient>
      <linearGradient id="shR" x1="1" x2="0"><stop offset="0" stopColor="#000" stopOpacity="0.8" /><stop offset="0.8" stopColor="#000" stopOpacity="0.2" /><stop offset="1" stopColor="#000" stopOpacity="0.55" /></linearGradient>
      <filter id="sh" x="-10%" y="-5%" width="120%" height="110%"><feDropShadow dx="0" dy="6" stdDeviation="16" floodColor="#000" floodOpacity="0.85" /></filter>
    </defs>
    {A && <Unravel s={a} W={W} H={H} />}{B && <Tear s={b} W={W} H={H} felt="" />}{C && <Sewn s={c} W={W} H={H} burl="" />}
  </svg>;
};
