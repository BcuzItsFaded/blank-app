import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { viewBox } from "../../engine/camera";
import { FPS } from "../../engine/motion";
import { Soundtrack } from "../../engine/Soundtrack";
import { Character } from "../../rig/Character";
import { PaperProvider } from "../../rig/Paper";
import { Wipe } from "../../rig/Wipe";
import { Sunburst } from "../../sets/Places";
import { RASMID } from "../crew";
import { Shout } from "../pilot/Pilot";
import { arm, REST } from "../pilot/scenes";
import { music, placed, voices, wipes } from "./beats";
import { BLADE, Clip, GUS_BARE } from "./art";
import { scenes } from "./scenes";

const Picture: React.FC = () => {
  const frame = useCurrentFrame(), { width, height } = useVideoConfig();
  const b = [...placed].reverse().find((x) => frame >= x.from)!, f = frame - b.from;
  return <svg viewBox={viewBox(b, f, width, height)} width={width} height={height} style={{ position: "absolute" }}>{scenes[b.scene!]({ b, t: f / FPS, T: frame / FPS, all: placed, tall: height > width })}</svg>;
};
export const Ep26: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <PaperProvider><Picture />{wipes.map((id, i) => <Wipe key={id} at={placed.find((b) => b.id === id)!.from} back={["#b8352b", "#1f8a8a", "#7a4a86"][i % 3]} front={["#f2c53d", "#fbf3de", "#e8a25a"][i % 3]} />)}</PaperProvider>
    <Soundtrack placed={placed} voices={voices} music={music} />
  </AbsoluteFill>
);

export const Thumbnail26: React.FC = () => {
  const { width: W, height: H } = useVideoConfig(), tall = H > W, k = tall ? 1 : 0;
  return <AbsoluteFill><PaperProvider><svg width={W} height={H} viewBox={tall ? "-540 -960 1080 1920" : "-640 -360 1280 720"}>
    <Sunburst t={0} a="#7a1f4a" b="#8f2a5a" />
    <Character s={BLADE} time={0} p={{ x: [450, 330][k], y: [470, 380][k], scale: [1.15, 1.3][k], mood: "shock", turn: -0.3, ...REST, armL: arm(118, 20, <Clip gold />) }} />
    <Character s={RASMID} time={0} p={{ x: [-440, -320][k], y: [460, 380][k], scale: [1.2, 1.35][k], mood: "shock", turn: 0.3, look: [0.6, 0.5], ...REST, armL: arm(118, 20, <Clip />) }} />
    <Character s={GUS_BARE} time={0} p={{ x: [10, 0][k], y: [560, 860][k], scale: [1.55, 1.9][k], mood: "proud", flags: { fluff: 1.15 }, ...REST, armL: arm(88, 10), armR: arm(88, 10) }} />
    {tall ? <><Shout x={0} y={-740} size={150} fill="#fbf3de" rot={-3}>HE SHAVED</Shout><Shout x={0} y={-550} size={230} fill="#ffd84a" rot={-3}>WHAT?!</Shout></> : <Shout x={0} y={-240} size={122} fill="#ffd84a" rot={-2}>HE SHAVED WHAT?!</Shout>}
  </svg></PaperProvider></AbsoluteFill>;
};
