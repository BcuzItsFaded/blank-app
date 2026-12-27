import React from "react";
import { AbsoluteFill } from "remotion";
import { Character } from "./rig/Character";
import { Cut, Letters, PaperProvider } from "./rig/Paper";
import { DEZ_FRESH, RASMID, VINCE_FRESH } from "./episodes/ep3/cast";
import { Sunburst } from "./sets/Places";

/** Barber pole stripes bent into a ring. YouTube crops to the circle, so nothing that matters sits in the corners. */
const Ring: React.FC = () => <g>
  <path d="M-520,-520 H520 V520 H-520z M-436,0 a436,436 0 1,0 872,0 a436,436 0 1,0 -872,0z" fillRule="evenodd" fill="#fbf3de" />
  <clipPath id="ring"><path clipRule="evenodd" d="M-520,-520 H520 V520 H-520z M-436,0 a436,436 0 1,0 872,0 a436,436 0 1,0 -872,0z" /></clipPath>
  <g clipPath="url(#ring)">{[...Array(24)].map((_, i) => <path key={i} transform={`rotate(${i * 15})`} d="M-28,-425 L28,-425 L110,-760 L34,-760z" fill={i % 2 ? "#1f4fb0" : "#c9372c"} />)}</g>
  <circle r={436} fill="none" stroke="#25212b" strokeWidth={14} />
</g>;
export const Profile: React.FC<{ crew?: boolean }> = ({ crew }) => <AbsoluteFill><PaperProvider><svg width="100%" height="100%" viewBox="-500 -500 1000 1000">
  <Sunburst t={0} a="#1f8a8a" b="#2a9d97" />
  {crew ? <g>
    <Character s={VINCE_FRESH} time={0} p={{ x: -238, y: 372, scale: 1.06, turn: 0.3, mood: "proud", look: [0, 0] }} />
    <Character s={DEZ_FRESH} time={0} p={{ x: 238, y: 372, scale: 1.06, turn: -0.3, mood: "nervous", look: [-0.6, 0] }} />
    <Character s={RASMID} time={0} p={{ x: 0, y: 432, scale: 1.4, turn: 0, mood: "smug", look: [0, 0] }} />
    <Cut d="M-520,150 Q0,205 520,150 V520 H-520z" fill="#c9372c" lift={12} />
    <Letters x={0} y={272} size={122} fill="#ffd84a" lift={6}>BARELY</Letters><Letters x={0} y={376} size={106} fill="#fbf3de" lift={6}>BARBERS</Letters>
  </g> : <Character s={RASMID} time={0} p={{ x: 0, y: 850, scale: 2.25, turn: 0, mood: "smug", look: [0, 0] }} />}
  <Ring />
</svg></PaperProvider></AbsoluteFill>;
