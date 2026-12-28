import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { viewBox } from "../../engine/camera";
import { FPS } from "../../engine/motion";
import { Soundtrack } from "../../engine/Soundtrack";
import { Character } from "../../rig/Character";
import { PaperProvider } from "../../rig/Paper";
import { Wipe } from "../../rig/Wipe";
import { Sunburst } from "../../sets/Places";
import { RASMID } from "../ep3/cast";
import { Shout } from "../pilot/Pilot";
import { arm, REST } from "../pilot/scenes";
import { music, placed, voices, wipes } from "./beats";
import { DEZ_BOLT_CAPE, MARCO } from "./cast";
import { scenes } from "./scenes";

const Picture: React.FC = () => {
  const frame = useCurrentFrame(), { width, height } = useVideoConfig();
  const b = [...placed].reverse().find((x) => frame >= x.from)!, f = frame - b.from;
  return <svg viewBox={viewBox(b, f, width, height)} width={width} height={height} style={{ position: "absolute" }}>{scenes[b.scene!]({ b, t: f / FPS, T: frame / FPS, all: placed, tall: height > width })}</svg>;
};
export const Ep13: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <PaperProvider><Picture />{wipes.map((id, i) => <Wipe key={id} at={placed.find((b) => b.id === id)!.from} back={["#b8352b", "#1f8a8a", "#7a4a86"][i % 3]} front={["#f2c53d", "#fbf3de", "#e8a25a"][i % 3]} />)}</PaperProvider>
    <Soundtrack placed={placed} voices={voices} music={music} />
  </AbsoluteFill>
);

export const Thumbnail13: React.FC = () => {
  const { width: W, height: H } = useVideoConfig(), tall = H > W, k = tall ? 1 : 0;
  return <AbsoluteFill><PaperProvider><svg width={W} height={H} viewBox={tall ? "-540 -960 1080 1920" : "-640 -360 1280 720"}>
    <Sunburst t={0} a="#6b2350" b="#8a3067" />
    <Character s={MARCO} time={0} p={{ x: [410, 290][k], y: [600, 480][k], scale: [1.45, 1.3][k], mood: "smug", look: [-0.9, 0], ...REST }} />
    <Character s={RASMID} time={0} p={{ x: [-420, -290][k], y: [600, 480][k], scale: [1.45, 1.3][k], mood: "angry", look: [0.9, 0.2], ...REST }} />
    <Character s={DEZ_BOLT_CAPE} time={0} p={{ x: 0, y: [700, 960][k], scale: [1.5, 1.75][k], mood: "nervous", look: [-0.8, 0], ...REST }} />
    {tall ? <><Shout x={0} y={-720} size={180} fill="#fbf3de" rot={-3}>CAUGHT</Shout><Shout x={0} y={-510} size={180} fill="#ffd84a" rot={-3}>CHEATING!</Shout></> : <Shout x={0} y={-236} size={118} fill="#ffd84a" rot={-2}>CAUGHT CHEATING!</Shout>}
  </svg></PaperProvider></AbsoluteFill>;
};
