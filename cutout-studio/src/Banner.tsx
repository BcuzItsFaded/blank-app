import React from "react";
import { AbsoluteFill } from "remotion";
import { Character, Pose, Spec } from "./rig/Character";
import { Cut, Letters, PaperProvider, rect } from "./rig/Paper";
import { Pigeon } from "./rig/Pigeon";
import { Clippers } from "./rig/props";
import { GUS_RUN } from "./episodes/ep2/cast";
import { DEZ_FRESH, RASMID, VINCE_FRESH, WALTER_FRESH_OUT } from "./episodes/ep3/cast";
import { DAD_FRESH } from "./episodes/ep5/cast";
import { MOM } from "./episodes/pilot/cast";
import { arm, REST } from "./episodes/pilot/scenes";
import { Sunburst } from "./sets/Places";

/** Phones only show the middle 1546x423, computers the middle 423 rows, televisions all of it. */
const Who: React.FC<{ s: Spec; x: number; k?: number; p: Partial<Pose> }> = ({ s, x, k = 0.72, p }) => <Character s={s} time={0} p={{ x, y: 196, scale: k, turn: 0, mood: "happy", look: [0, 0], ...REST, ...p }} />;
export const Banner: React.FC = () => <AbsoluteFill><PaperProvider><svg width="100%" height="100%" viewBox="-1280 -720 2560 1440">
  <Sunburst t={0} a="#1f8a8a" b="#2a9d97" />
  <Cut d={rect(-1300, 128, 2600, 620)} fill="#f4ead2" lift={8} />
  {[...Array(5)].map((_, r) => [...Array(14)].map((__, c) => (r + c) % 2 === 0 && <Cut key={`${r}-${c}`} d={rect(-1300 + c * 190, 140 + r * 122, 190, 122)} fill="#c9372c" lift={0} />))}
  {[...Array(20)].map((_, i) => <Cut key={i} d={`M${-1300 + i * 130},-740 h130 v230 q-65,86 -130,0z`} fill={["#c9372c", "#fbf3de", "#1f4fb0", "#fbf3de"][i % 4]} lift={9} />)}
  <Letters x={-400} y={-52} size={186} fill="#ffd84a" lift={8} rot={-2}>BARELY</Letters>
  <Letters x={-400} y={104} size={170} fill="#fbf3de" lift={8} rot={-1}>BARBERS</Letters>
  <Who s={GUS_RUN} x={-1150} p={{ turn: 0.4, mood: "sad", flags: { n: 0 } }} />
  <Who s={MOM} x={-920} p={{ turn: 0.4, mood: "smug" }} />
  <Who s={WALTER_FRESH_OUT} x={935} p={{ turn: -0.4, mood: "nervous", look: [-0.7, 0] }} />
  <Who s={DAD_FRESH} x={1155} p={{ turn: -0.4, mood: "proud", armR: arm(140, 30) }} />
  <Who s={VINCE_FRESH} x={176} p={{ turn: -0.2, mood: "proud", armR: arm(46, -92) }} />
  <Who s={DEZ_FRESH} x={606} p={{ turn: -0.3, mood: "nervous", look: [-0.7, 0], armR: arm(40, 96, <Clippers />) }} />
  <Who s={RASMID} x={391} k={0.76} p={{ mood: "smug" }} />
  <Pigeon x={-46} y={200} scale={0.95} dir={1} t={0.5} toupee />
</svg></PaperProvider></AbsoluteFill>;
