import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { viewBox } from "../../engine/camera";
import { FPS } from "../../engine/motion";
import { Soundtrack } from "../../engine/Soundtrack";
import { Character } from "../../rig/Character";
import { PaperProvider } from "../../rig/Paper";
import { Wipe } from "../../rig/Wipe";
import { Sunburst } from "../../sets/Places";
import { Lights } from "../../sets/Christmas";
import { Precip } from "../../sets/Weather";
import { Clippers } from "../../rig/props";
import { RASMID } from "../ep3/cast";
import { Shout } from "../pilot/Pilot";
import { arm, REST } from "../pilot/scenes";
import { music, placed, voices, wipes } from "./beats";
import { SANTA } from "./cast";
import { scenes } from "./scenes";

const Picture: React.FC = () => {
  const frame = useCurrentFrame(), { width, height } = useVideoConfig();
  const b = [...placed].reverse().find((x) => frame >= x.from)!, f = frame - b.from;
  return <svg viewBox={viewBox(b, f, width, height)} width={width} height={height} style={{ position: "absolute" }}>{scenes[b.scene!]({ b, t: f / FPS, T: frame / FPS, all: placed, tall: height > width })}</svg>;
};
export const Ep7: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <PaperProvider><Picture />{wipes.map((id, i) => <Wipe key={id} at={placed.find((b) => b.id === id)!.from} back={["#b8352b", "#1f8a8a", "#7a4a86"][i % 3]} front={["#f2c53d", "#fbf3de", "#e8a25a"][i % 3]} />)}</PaperProvider>
    <Soundtrack placed={placed} voices={voices} music={music} />
  </AbsoluteFill>
);

export const Thumbnail7: React.FC = () => {
  const { width: W, height: H } = useVideoConfig(), tall = H > W, k = tall ? 1 : 0;
  return <AbsoluteFill><PaperProvider><svg width={W} height={H} viewBox={tall ? "-540 -960 1080 1920" : "-640 -360 1280 720"}>
    <Sunburst t={0} a="#1f6f45" b="#287d50" /><Precip kind="snow" t={3} x={-700} y={-1000} w={1400} h={2000} n={90} /><Lights t={0} x={-700} y={[-352, -950][k]} w={1400} n={6} />
    <Character s={SANTA} time={0} p={{ x: [250, 170][k], y: [640, 960][k], scale: [1.35, 1.75][k], turn: -0.2, mood: "nervous", look: [-0.8, 0], ...REST }} />
    <Character s={RASMID} time={0} p={{ x: [-270, -260][k], y: [640, 960][k], scale: [1.3, 1.45][k], mood: "smug", turn: 0.2, look: [0.6, 0], ...REST, armR: arm(120, 20, <Clippers on />) }} />
    {tall ? <><Shout x={0} y={-640} size={230} fill="#fbf3de" rot={-3}>SHAVE IT</Shout><Shout x={0} y={-400} size={230} fill="#ffd84a" rot={-3}>ALL OFF</Shout></> : <Shout x={0} y={-215} size={118} fill="#ffd84a" rot={-2}>SHAVE IT ALL OFF</Shout>}
  </svg></PaperProvider></AbsoluteFill>;
};
