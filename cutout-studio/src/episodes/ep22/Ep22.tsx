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
import { Can } from "../ep21/cast";
import { Grill, TIO_COOK, Tongs } from "./art";
import { scenes } from "./scenes";

const Picture: React.FC = () => {
  const frame = useCurrentFrame(), { width, height } = useVideoConfig();
  const b = [...placed].reverse().find((x) => frame >= x.from)!, f = frame - b.from;
  return <svg viewBox={viewBox(b, f, width, height)} width={width} height={height} style={{ position: "absolute" }}>{scenes[b.scene!]({ b, t: f / FPS, T: frame / FPS, all: placed, tall: height > width })}</svg>;
};
export const Ep22: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <PaperProvider><Picture />{wipes.map((id, i) => <Wipe key={id} at={placed.find((b) => b.id === id)!.from} back={["#b8352b", "#1f8a8a", "#7a4a86"][i % 3]} front={["#f2c53d", "#fbf3de", "#e8a25a"][i % 3]} />)}</PaperProvider>
    <Soundtrack placed={placed} voices={voices} music={music} />
  </AbsoluteFill>
);

export const Thumbnail22: React.FC = () => {
  const { width: W, height: H } = useVideoConfig(), tall = H > W, k = tall ? 1 : 0;
  return <AbsoluteFill><PaperProvider><svg width={W} height={H} viewBox={tall ? "-540 -960 1080 1920" : "-640 -360 1280 720"}>
    <Sunburst t={0} a="#c4502f" b="#d8643a" />
    <Character s={RASMID} time={0} p={{ x: [-400, -290][k], y: [570, 420][k], scale: [1.4, 1.35][k], mood: "shock", look: [0.4, 0.9], ...REST, armL: arm(120, 60), armR: arm(120, 60) }} />
    <Character s={TIO_COOK} time={0} p={{ x: [400, 280][k], y: [600, 430][k], scale: [1.45, 1.4][k], mood: "smug", turn: -0.2, armL: arm(30, 90, <Can />), armR: arm(100, 40, <Tongs />) }} />
    <g transform={`translate(0 ${[480, 880][k]}) scale(${[1.15, 1.9][k]})`}><Grill t={0} open={1} big /></g>
    {tall ? <><Shout x={0} y={-740} size={180} fill="#fbf3de" rot={-3}>WHERE'S</Shout><Shout x={0} y={-550} size={180} fill="#ffd84a" rot={-3}>THE MEAT?!</Shout></> : <Shout x={0} y={-260} size={112} fill="#ffd84a" rot={-2}>WHERE'S THE MEAT?!</Shout>}
  </svg></PaperProvider></AbsoluteFill>;
};
