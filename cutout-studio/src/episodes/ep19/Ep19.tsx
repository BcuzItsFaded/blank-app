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
import { Defs, Ink, PORQUE } from "./ink";
import { Portal } from "./worlds";
import { scenes } from "./scenes";

const Picture: React.FC = () => {
  const frame = useCurrentFrame(), { width, height } = useVideoConfig();
  const b = [...placed].reverse().find((x) => frame >= x.from)!, f = frame - b.from;
  return <svg viewBox={viewBox(b, f, width, height)} width={width} height={height} style={{ position: "absolute" }}>{scenes[b.scene!]({ b, t: f / FPS, T: frame / FPS, all: placed, tall: height > width })}</svg>;
};
export const Ep19: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <PaperProvider><Picture />{wipes.map((id, i) => <Wipe key={id} at={placed.find((b) => b.id === id)!.from} back={["#b8352b", "#1f8a8a", "#7a4a86"][i % 3]} front={["#f2c53d", "#fbf3de", "#e8a25a"][i % 3]} />)}</PaperProvider>
    <Soundtrack placed={placed} voices={voices} music={music} />
  </AbsoluteFill>
);

export const Thumbnail19: React.FC = () => {
  const { width: W, height: H } = useVideoConfig(), tall = H > W, k = tall ? 1 : 0;
  return <AbsoluteFill><PaperProvider><svg width={W} height={H} viewBox={tall ? "-540 -960 1080 1920" : "-640 -360 1280 720"}>
    <Defs /><Sunburst t={0} a="#4a1fa0" b="#5a2bb8" /><g transform={`translate(0 ${[120, 220][k]})`}><Portal t={0.4} s={[1.25, 1.9][k]} /></g>
    <Character s={RASMID} time={0} p={{ x: [-330, -255][k], y: [560, 860][k], scale: [1.5, 1.65][k], mood: "shock", look: [0.95, 0], ...REST, armR: arm(84, 8) }} />
    <Ink s={PORQUE} x={[330, 255][k]} y={[660, 880][k]} t={0} scale={[1.25, 1.35][k]} mood="calm" turn={-0.5} armL={[50, 100]} />
    {tall ? <><Shout x={0} y={-690} size={200} fill="#fbf3de" rot={-3}>A BETTER</Shout><Shout x={0} y={-460} size={230} fill="#ffd84a" rot={-3}>ME?!</Shout></> : <Shout x={0} y={-236} size={130} fill="#ffd84a" rot={-2}>A BETTER ME?!</Shout>}
  </svg></PaperProvider></AbsoluteFill>;
};
