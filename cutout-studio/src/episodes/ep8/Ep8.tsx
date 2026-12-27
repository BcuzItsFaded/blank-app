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
import { REST } from "../pilot/scenes";
import { music, placed, voices, wipes } from "./beats";
import { ED } from "./cast";
import { scenes } from "./scenes";

const Picture: React.FC = () => {
  const frame = useCurrentFrame(), { width, height } = useVideoConfig();
  const b = [...placed].reverse().find((x) => frame >= x.from)!, f = frame - b.from;
  return <svg viewBox={viewBox(b, f, width, height)} width={width} height={height} style={{ position: "absolute" }}>{scenes[b.scene!]({ b, t: f / FPS, T: frame / FPS, all: placed, tall: height > width })}</svg>;
};
export const Ep8: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <PaperProvider><Picture />{wipes.map((id, i) => <Wipe key={id} at={placed.find((b) => b.id === id)!.from} back={["#b8352b", "#1f8a8a", "#7a4a86"][i % 3]} front={["#f2c53d", "#fbf3de", "#e8a25a"][i % 3]} />)}</PaperProvider>
    <Soundtrack placed={placed} voices={voices} music={music} />
  </AbsoluteFill>
);

export const Thumbnail8: React.FC = () => {
  const { width: W, height: H } = useVideoConfig(), tall = H > W, k = tall ? 1 : 0;
  return <AbsoluteFill><PaperProvider><svg width={W} height={H} viewBox={tall ? "-540 -960 1080 1920" : "-640 -360 1280 720"}>
    <Sunburst t={0} a="#1f5f8f" b="#276b9d" />
    {["a", "b", "k", "c"].map((e, i) => <Character key={e} s={ED[e === "k" ? "e" : e]} time={0} p={{ x: [[-520, -400][k], [-275, -150][k], [275, 150][k], [520, 400][k]][i], y: [[600, 620][k], [570, 540][k], [570, 540][k], [600, 620][k]][i], scale: [1.1, 1.15][k], mood: "deadpan", look: [0, 0], ...REST }} />)}
    <Character s={RASMID} time={0} p={{ x: 0, y: [680, 960][k], scale: [1.3, 1.6][k], mood: "shock", look: [0, 0], ...REST }} />
    {tall ? <><Shout x={0} y={-640} size={175} fill="#fbf3de" rot={-3}>THEY'RE ALL</Shout><Shout x={0} y={-400} size={300} fill="#ffd84a" rot={-3}>EDGAR</Shout></> : <Shout x={0} y={-225} size={124} fill="#ffd84a" rot={-2}>THEY'RE ALL EDGAR</Shout>}
  </svg></PaperProvider></AbsoluteFill>;
};
