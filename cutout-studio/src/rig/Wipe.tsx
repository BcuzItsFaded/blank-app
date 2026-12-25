import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { FPS, lerp } from "../engine/motion";
import { Cut } from "./Paper";

/** Two sheets of paper swept across the lens. They cover everything exactly on frame `at`. */
export const Wipe: React.FC<{ at: number; back?: string; front?: string }> = ({ at, back = "#b8352b", front = "#f2c53d" }) => {
  const p = 0.5 + (useCurrentFrame() - at) / FPS / 0.55, { width: w, height: h } = useVideoConfig();
  if (p <= 0 || p >= 1) return null;
  const x = lerp(-1.35, 1.35, p) * w;
  return <svg width={w} height={h} style={{ position: "absolute" }}><Cut d={`M${x - w * 0.12},0 L${x + w * 1.16},0 L${x + w * 1.04},${h} L${x - w * 0.22},${h}z`} fill={back} lift={16} /><Cut d={`M${x + w * 0.02},0 L${x + w * 1.02},0 L${x + w * 0.92},${h} L${x - w * 0.08},${h}z`} fill={front} lift={12} /></svg>;
};
