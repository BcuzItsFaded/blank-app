import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { viewBox } from "../../engine/camera";
import { FPS } from "../../engine/motion";
import { Soundtrack } from "../../engine/Soundtrack";
import { Character } from "../../rig/Character";
import { PaperProvider } from "../../rig/Paper";
import { Wipe } from "../../rig/Wipe";
import { Sunburst } from "../../sets/Places";
import { GUS, VINCE_FRESH } from "../crew";
import { Shout } from "../pilot/Pilot";
import { arm, REST } from "../pilot/scenes";
import { music, placed, voices, wipes } from "./beats";
import { Bowl, Peas, Spoon } from "./art";
import { scenes } from "./scenes";

const Picture: React.FC = () => {
  const frame = useCurrentFrame(), { width, height } = useVideoConfig();
  const b = [...placed].reverse().find((x) => frame >= x.from)!, f = frame - b.from;
  return <svg viewBox={viewBox(b, f, width, height)} width={width} height={height} style={{ position: "absolute" }}>{scenes[b.scene!]({ b, t: f / FPS, T: frame / FPS, all: placed, tall: height > width })}</svg>;
};
export const Ep25: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <PaperProvider><Picture />{wipes.map((id, i) => <Wipe key={id} at={placed.find((b) => b.id === id)!.from} back={["#b8352b", "#1f8a8a", "#7a4a86"][i % 3]} front={["#f2c53d", "#fbf3de", "#e8a25a"][i % 3]} />)}</PaperProvider>
    <Soundtrack placed={placed} voices={voices} music={music} />
  </AbsoluteFill>
);

export const Thumbnail25: React.FC = () => {
  const { width: W, height: H } = useVideoConfig(), tall = H > W, k = tall ? 1 : 0;
  return <AbsoluteFill><PaperProvider><svg width={W} height={H} viewBox={tall ? "-540 -960 1080 1920" : "-640 -360 1280 720"}>
    <Sunburst t={0} a="#2f8a4a" b="#3a9c58" />
    <Character s={GUS} time={0} p={{ x: [390, 290][k], y: [540, 420][k], scale: [1.35, 1.3][k], mood: "bliss", turn: -0.2, ...REST, armL: arm(24, -34), armR: arm(20, 150) }} />
    <g transform={`translate(${[390, 290][k]} ${[378, 264][k]}) scale(${[2.4, 2.3][k]})`}><Bowl /></g><g transform={`translate(${[425, 324][k]} ${[232, 122][k]}) rotate(-30) scale(1.9)`}><Spoon /></g>
    <Character s={VINCE_FRESH} time={0} p={{ x: [-220, -130][k], y: [640, 850][k], scale: [1.55, 1.8][k], mood: "shock", look: [0, 0.9], flags: { wide: 1 }, ...REST, armL: arm(24, -34), armR: arm(24, -34) }} />
    <g transform={`translate(${[-220, -130][k]} ${[455, 638][k]}) scale(${[1.6, 1.85][k]})`}><Peas /></g>
    {tall ? <><Shout x={0} y={-740} size={150} fill="#fbf3de" rot={-3}>HE USED A</Shout><Shout x={0} y={-550} size={200} fill="#ffd84a" rot={-3}>COUPON!</Shout></> : <Shout x={0} y={-240} size={118} fill="#ffd84a" rot={-2}>HE USED A COUPON!</Shout>}
  </svg></PaperProvider></AbsoluteFill>;
};
