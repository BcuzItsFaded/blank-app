import React from "react";
import { Audio, Sequence, staticFile, useVideoConfig } from "remotion";
import { FPS } from "../lib/motion";

/** Camera: world point in the middle of frame, and zoom. */
export type Cam = [x: number, y: number, zoom: number];
const REF: [number, number] = [540, 960];
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;

/** A sheet of the miniature at depth p: 1 is where the puppets stand, below 1 is further off, above 1 is nearer the lens. */
export const Layer: React.FC<{ p: number; cam: Cam; blur?: number; children: React.ReactNode; blend?: "multiply" | "screen" }> = ({ p, cam, blur = 0, children, blend }) => {
  const { width, height } = useVideoConfig();
  const z = 1 + (cam[2] - 1) * p;
  const tx = width / 2 - z * (REF[0] + (cam[0] - REF[0]) * p), ty = height / 2 - z * (REF[1] + (cam[1] - REF[1]) * p);
  return <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: "absolute", inset: 0, filter: blur > 0.3 ? `blur(${blur}px)` : undefined, mixBlendMode: blend }}><g transform={`translate(${tx} ${ty}) scale(${z})`}>{children}</g></svg>;
};

export const Pool: React.FC<{ id: string; x: number; y: number; rx: number; ry: number; c: string; o: number }> = ({ id, x, y, rx, ry, c, o }) => (
  <g opacity={o}><radialGradient id={id}><stop offset="0" stopColor={c} /><stop offset=".45" stopColor={c} stopOpacity=".55" /><stop offset="1" stopColor={c} stopOpacity="0" /></radialGradient><ellipse cx={x} cy={y} rx={rx} ry={ry} fill={`url(#${id})`} /></g>
);

export const Cue: React.FC<{ at: number; src: string; v?: number }> = ({ at, src, v = 1 }) => <Sequence from={Math.round(at * FPS)} layout="none"><Audio src={staticFile(`audio/${src}.wav`)} volume={v} /></Sequence>;
