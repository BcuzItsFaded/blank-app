import React, { createContext, useContext, useEffect, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";

export const TEX = ["navy", "navydk", "sky", "skyfar", "red", "mustard", "teal", "plum", "cream", "white", "grey", "slate", "brick", "brickdk",
  "green", "black", "pink", "glow", "stone", "brown", "maroon", "umber", "kraft", "kraftdk", "skinA", "skinB"] as const;
export type Tex = (typeof TEX)[number];

const urls: Record<string, string> = {};
/** Loads every texture once and holds the render until they are decoded. */
export const useTextures = () => {
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("textures"));
  useEffect(() => {
    let live = true;
    Promise.all([...TEX, "edge", "grain"].map(async (n) => {
      if (!urls[n]) {
        const b = await (await fetch(staticFile(`tex/${n}.png`))).blob();
        urls[n] = await new Promise<string>((ok) => { const r = new FileReader(); r.onload = () => ok(r.result as string); r.readAsDataURL(b); });
      }
      const im = new Image(); im.src = urls[n]; await im.decode();
    })).then(() => {
      if (!live) return;
      setReady(true);
      requestAnimationFrame(() => requestAnimationFrame(() => continueRender(handle)));
    });
    return () => { live = false; };
  }, [handle]);
  return ready;
};
export const texUrl = (n: string) => urls[n];

export const PaperDefs: React.FC = React.memo(() => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <defs>
      {TEX.map((n) => (
        <pattern key={n} id={`t-${n}`} width={512} height={512} patternUnits="userSpaceOnUse" patternTransform="scale(.62)">
          <image href={urls[n]} width={512} height={512} />
        </pattern>
      ))}
      <pattern id="t-edge" width={512} height={24} patternUnits="userSpaceOnUse" patternTransform="scale(.75)"><image href={urls.edge} width={512} height={24} /></pattern>
      <pattern id="t-edgeV" width={512} height={24} patternUnits="userSpaceOnUse" patternTransform="rotate(90) scale(.75)"><image href={urls.edge} width={512} height={24} /></pattern>
      <linearGradient id="shade" x1="0" y1="0" x2=".55" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity=".17" /><stop offset=".45" stopColor="#fff" stopOpacity="0" />
        <stop offset=".55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#0a0820" stopOpacity=".26" />
      </linearGradient>
      <filter id="sh" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="4" /></filter>
      <filter id="shs" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="1.8" /></filter>
      <filter id="shl" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="11" /></filter>
    </defs>
  </svg>
));

/** Accumulated 2x2 transform, so thickness and shadow always fall away from the lamp however a limb is turned. */
type M = [number, number, number, number];
const Lin = createContext<M>([1, 0, 0, 1]);

export const Joint: React.FC<{ x?: number; y?: number; r?: number; sx?: number; sy?: number; children: React.ReactNode }> = ({ x = 0, y = 0, r = 0, sx = 1, sy = 1, children }) => {
  const [a, b, c, d] = useContext(Lin);
  const q = (r * Math.PI) / 180, co = Math.cos(q), si = Math.sin(q);
  const m: M = [co * sx, si * sx, -si * sy, co * sy];
  const out: M = [a * m[0] + c * m[1], b * m[0] + d * m[1], a * m[2] + c * m[3], b * m[2] + d * m[3]];
  return <Lin.Provider value={out}><g transform={`translate(${x} ${y}) rotate(${r}) scale(${sx} ${sy})`}>{children}</g></Lin.Provider>;
};

/** Blurred shadows are for what the lens looks at: puppets, parcel, door. Scenery stacks a few faint copies instead,
 *  which is much cheaper across a whole street. */
export const SoftShadows = createContext(false);

/** One piece of card: soft contact shadow, a visible corrugated cut edge, the printed face and a raw paper rim. */
export const Piece: React.FC<{ d: string; tex: Tex; t?: number; lift?: number; noShadow?: boolean; rim?: number }> = ({ d, tex, t = 4, lift = 1, noShadow, rim = 0.32 }) => {
  const [a, b, c, e] = useContext(Lin);
  const soft = useContext(SoftShadows);
  const det = a * e - b * c || 1;
  const off = (wx: number, wy: number) => `translate(${((e * wx - c * wy) / det).toFixed(2)} ${((-b * wx + a * wy) / det).toFixed(2)})`;
  const s = (t * 0.9 + 3) * lift;
  return (
    <g>
      {!noShadow && !soft && [0.6, 1, 1.4, 1.8].map((m) => <path key={m} d={d} transform={off(s * 0.75 * m, s * 1.25 * m)} fill="#090a1c" opacity={0.15} />)}
      {!noShadow && soft && <path d={d} transform={off(s * 0.75, s * 1.25)} fill="#090a1c" opacity={0.46} filter={t < 2.5 ? "url(#shs)" : t > 11 ? "url(#shl)" : "url(#sh)"} />}
      {t >= 2.5 && <>
        <path d={d} transform={off(t * 0.45, t)} fill="#94703f" />
        <path d={d} transform={off(t * 0.32, t * 0.7)} fill="#3f2b18" stroke="#b18a58" strokeWidth={t * 0.3} strokeDasharray="2.2 4.2" />
        <path d={d} transform={off(t * 0.12, t * 0.27)} fill="#c39a68" />
      </>}
      {t < 2.5 && <path d={d} transform={off(0.5, 1)} fill="#000" opacity={0.35} />}
      <path d={d} fill={`url(#t-${tex})`} />
      <path d={d} fill="url(#shade)" stroke="#fff6e0" strokeOpacity={rim} strokeWidth={1.1} />
    </g>
  );
};

/** Brass paper fastener. */
export const Brad: React.FC<{ x?: number; y?: number; s?: number }> = ({ x = 0, y = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx={1} cy={2} r={6} fill="#0a0820" opacity={0.45} /><circle r={5.6} fill="#a97a26" /><circle cx={-0.6} cy={-0.8} r={4.6} fill="#d9a945" /><circle cx={-1.8} cy={-2} r={1.7} fill="#fff0bd" />
  </g>
);
