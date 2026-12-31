import React, { createContext, useContext, useEffect, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";

const Ready = createContext(false);
/** Characters are inked: every piece of paper gets a thin drawn edge. Sets are not, so people stand out from them. */
export const Ink = createContext(false);
const dark = (c: string) => { const m = /^#(..)(..)(..)$/.exec(c); return !!m && [1, 2, 3].reduce((n, i) => n + parseInt(m[i], 16) * [0, 0.3, 0.59, 0.11][i], 0) < 62; };

/** Loads the paper grain and lettering before any frame is captured. */
export const PaperProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [grain, setGrain] = useState<string | null>(null);
  const [handle] = useState(() => delayRender("paper grain and lettering"));
  useEffect(() => {
    (async () => {
      const face = new FontFace("Cutout", `url(${staticFile("fonts/luckiest-guy.woff2")})`);
      (document.fonts as unknown as { add(f: FontFace): void }).add(await face.load());
      const blob = await (await fetch(staticFile("tex/grain.png"))).blob();
      const url = await new Promise<string>((ok) => { const r = new FileReader(); r.onload = () => ok(r.result as string); r.readAsDataURL(blob); });
      const im = new Image(); im.src = url; await im.decode();
      setGrain(url);
    })();
  }, []);
  useEffect(() => { if (grain) requestAnimationFrame(() => requestAnimationFrame(() => continueRender(handle))); }, [grain, handle]);
  return (
    <Ready.Provider value={!!grain}>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <defs>{grain && <pattern id="grain" patternUnits="userSpaceOnUse" width={420} height={420}><image href={grain} width={420} height={420} /></pattern>}
          <linearGradient id="g-top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1a0f2a" stopOpacity="0.55" /><stop offset="1" stopColor="#1a0f2a" stopOpacity="0" /></linearGradient>
          <linearGradient id="g-beam" x1="0" y1="0" x2="0.5" y2="1"><stop offset="0" stopColor="#fff3c4" stopOpacity="0.34" /><stop offset="1" stopColor="#fff3c4" stopOpacity="0" /></linearGradient>
          <radialGradient id="g-pool"><stop offset="0" stopColor="#1a0f2a" stopOpacity="0.5" /><stop offset="1" stopColor="#1a0f2a" stopOpacity="0" /></radialGradient></defs>
      </svg>
      {children}
    </Ready.Provider>
  );
};

type CutProps = { d: string; fill: string; lift?: number; grain?: boolean; transform?: string };
/** One piece of coloured paper: hard offset shadow, flat colour, grain, pale cut edge. */
export const Cut: React.FC<CutProps> = ({ d, fill, lift = 5, grain = true, transform }) => {
  const ready = useContext(Ready), ink = useContext(Ink) && lift > 0, edge = ink && !dark(fill);
  return (
    <g transform={transform}>
      {lift > 0 && <path d={d} transform={`translate(${lift * 0.7} ${lift})`} fill="#1a1020" opacity={0.24} />}
      <path d={d} fill={fill} />
      {grain && ready && <path d={d} fill="url(#grain)" opacity={ink ? 0.5 : 1} />}
      <path d={d} fill="none" stroke={edge ? "#1c1016" : "#fff"} strokeOpacity={edge ? 0.82 : ink ? 0.24 : 0.13} strokeWidth={edge ? 2.6 : ink ? 2.2 : 1.6} strokeLinejoin="round" />
    </g>
  );
};
export const rect = (x: number, y: number, w: number, h: number, r = 0) => r
  ? `M${x + r},${y}h${w - 2 * r}a${r},${r} 0 0 1 ${r},${r}v${h - 2 * r}a${r},${r} 0 0 1 ${-r},${r}h${2 * r - w}a${r},${r} 0 0 1 ${-r},${-r}v${2 * r - h}a${r},${r} 0 0 1 ${r},${-r}z`
  : `M${x},${y}h${w}v${h}h${-w}z`;
export const oval = (cx: number, cy: number, rx: number, ry = rx) => `M${cx - rx},${cy}a${rx},${ry} 0 1 0 ${2 * rx},0a${rx},${ry} 0 1 0 ${-2 * rx},0z`;
export const Letters: React.FC<{ x: number; y: number; size: number; fill: string; children: React.ReactNode; rot?: number; lift?: number }> = ({ x, y, size, fill, children, rot = 0, lift = 3 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} fontFamily="Cutout" fontSize={size} textAnchor="middle">
    {lift > 0 && <text x={lift * 0.7} y={lift} fill="#1a1020" opacity={0.28}>{children}</text>}
    <text fill={fill}>{children}</text>
  </g>
);
