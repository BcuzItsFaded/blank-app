import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { viewBox } from "../../engine/camera";
import { FPS } from "../../engine/motion";
import { Soundtrack } from "../../engine/Soundtrack";
import { Character } from "../../rig/Character";
import { PaperProvider } from "../../rig/Paper";
import { Finish } from "../../rig/Finish";
import { Wipe } from "../../rig/Wipe";
import { Sunburst } from "../../sets/Places";
import { Shout } from "../pilot/Pilot";
import { arm } from "../pilot/scenes";
import { music, placed, voices, wipes } from "./beats";
import { DAD, MOM, TYLER } from "./art";
import { scenes } from "./scenes";

const Picture: React.FC = () => {
  const frame = useCurrentFrame(), { width, height } = useVideoConfig();
  const b = [...placed].reverse().find((x) => frame >= x.from)!, f = frame - b.from;
  return <svg viewBox={viewBox(b, f, width, height)} width={width} height={height} style={{ position: "absolute" }}>{scenes[b.scene!]({ b, t: f / FPS, T: frame / FPS, all: placed, tall: height > width })}</svg>;
};
export const Ep34: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <PaperProvider><Picture /><Finish />{wipes.map((id, i) => <Wipe key={id} at={placed.find((b) => b.id === id)!.from} back={["#b8352b", "#1f8a8a", "#7a4a86"][i % 3]} front={["#f2c53d", "#fbf3de", "#e8a25a"][i % 3]} />)}</PaperProvider>
    <Soundtrack placed={placed} voices={voices} music={music} />
  </AbsoluteFill>
);

export const Thumbnail34: React.FC = () => {
  const { width: W, height: H } = useVideoConfig(), tall = H > W, k = tall ? 1 : 0;
  return <AbsoluteFill><PaperProvider><svg width={W} height={H} viewBox={tall ? "-540 -960 1080 1920" : "-640 -360 1280 720"}>
    <Sunburst t={0} a="#1f6a8a" b="#2a7d9d" />
    <Character s={MOM} time={0} p={{ x: [-440, -340][k], y: [430, 900][k], scale: [1, 1.25][k], mood: "shock", turn: 0.35, look: [0.9, 0], armL: arm(130, 30), armR: arm(12, 8) }} />
    <Character s={DAD} time={0} p={{ x: [440, 340][k], y: [430, 900][k], scale: [1, 1.25][k], mood: "angry", turn: -0.35, look: [-0.9, 0], armL: arm(12, 8), armR: arm(100, 40) }} />
    <Character s={TYLER} time={0} p={{ x: 0, y: [465, 960][k], scale: [1.18, 2.3][k], mood: "bliss", mouth: "E", flags: { bad: true }, armL: arm(30, 50), armR: arm(30, 50) }} />
    {tall ? <><Shout x={0} y={-770} size={124} fill="#fbf3de" rot={-3}>THE WORST</Shout><Shout x={0} y={-590} size={170} fill="#ffd84a" rot={-3}>HAIRCUT!</Shout></> : <Shout x={0} y={-262} size={112} fill="#ffd84a" rot={-2}>THE WORST HAIRCUT!</Shout>}
  </svg></PaperProvider></AbsoluteFill>;
};
