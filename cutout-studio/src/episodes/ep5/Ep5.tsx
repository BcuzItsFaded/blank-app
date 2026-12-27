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
import { BITER, DAD, TEEN, TWIN } from "./cast";
import { scenes } from "./scenes";

const Picture: React.FC = () => {
  const frame = useCurrentFrame(), { width, height } = useVideoConfig();
  const b = [...placed].reverse().find((x) => frame >= x.from)!, f = frame - b.from;
  return <svg viewBox={viewBox(b, f, width, height)} width={width} height={height} style={{ position: "absolute" }}>{scenes[b.scene!]({ b, t: f / FPS, T: frame / FPS, all: placed, tall: height > width })}</svg>;
};
export const Ep5: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <PaperProvider><Picture />{wipes.map((id, i) => <Wipe key={id} at={placed.find((b) => b.id === id)!.from} back={["#b8352b", "#1f8a8a", "#7a4a86"][i % 3]} front={["#f2c53d", "#fbf3de", "#e8a25a"][i % 3]} />)}</PaperProvider>
    <Soundtrack placed={placed} voices={voices} music={music} />
  </AbsoluteFill>
);

export const Thumbnail5: React.FC = () => {
  const { width: W, height: H } = useVideoConfig(), tall = H > W, k = tall ? 1 : 0;
  return <AbsoluteFill><PaperProvider><svg width={W} height={H} viewBox={tall ? "-540 -960 1080 1920" : "-640 -360 1280 720"}>
    <Sunburst t={0} a="#20527a" b="#2b6590" />
    <Character s={DAD} time={0} p={{ x: [390, 270][k], y: [560, 640][k], scale: [1.15, 1.25][k], turn: -0.3, mood: "proud", flags: { big: [0.86, 0.92][k] }, ...REST }} />
    <Character s={RASMID} time={0} p={{ x: [-20, -260][k], y: [560, 660][k], scale: [1.25, 1.35][k], mood: "deadpan", look: [0, 0], ...REST }} />
    <Character s={TEEN} time={0} p={{ x: [-330, -330][k], y: [500, 940][k], scale: [0.86, 0.95][k], mood: "deadpan", flags: { broc: 1 }, ...REST }} />
    <Character s={TWIN} time={0} p={{ x: [-520, 60][k], y: [520, 950][k], scale: [0.78, 0.9][k], mood: "happy", flags: { cut: 3 }, ...REST }} /><Character s={BITER} time={0} p={{ x: [180, 380][k], y: [500, 930][k], scale: [0.55, 0.75][k], turn: -0.2, mood: "proud", armL: arm(120, 30), armR: arm(120, 30) }} />
    {tall ? <><Shout x={0} y={-590} size={170} fill="#fbf3de" rot={-3}>JUST A</Shout><Shout x={0} y={-400} size={188} fill="#ffd84a" rot={-3}>QUICK ONE</Shout></> : <Shout x={-150} y={-225} size={112} fill="#ffd84a" rot={-2}>JUST A QUICK ONE</Shout>}
  </svg></PaperProvider></AbsoluteFill>;
};
