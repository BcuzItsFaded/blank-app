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
import { Glove, Strip } from "./art";
import { GERARDO } from "./cast";
import { scenes } from "./scenes";

const Picture: React.FC = () => {
  const frame = useCurrentFrame(), { width, height } = useVideoConfig();
  const b = [...placed].reverse().find((x) => frame >= x.from)!, f = frame - b.from;
  return <svg viewBox={viewBox(b, f, width, height)} width={width} height={height} style={{ position: "absolute" }}>{scenes[b.scene!]({ b, t: f / FPS, T: frame / FPS, all: placed, tall: height > width })}</svg>;
};
export const Ep27: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <PaperProvider><Picture />{wipes.map((id, i) => <Wipe key={id} at={placed.find((b) => b.id === id)!.from} back={["#b8352b", "#1f8a8a", "#7a4a86"][i % 3]} front={["#f2c53d", "#fbf3de", "#e8a25a"][i % 3]} />)}</PaperProvider>
    <Soundtrack placed={placed} voices={voices} music={music} />
  </AbsoluteFill>
);

export const Thumbnail27: React.FC = () => {
  const { width: W, height: H } = useVideoConfig(), tall = H > W, k = tall ? 1 : 0;
  return <AbsoluteFill><PaperProvider><svg width={W} height={H} viewBox={tall ? "-540 -960 1080 1920" : "-640 -360 1280 720"}>
    <Sunburst t={0} a="#2b57a0" b="#3464b4" />
    <Character s={RASMID} time={0} p={{ x: [330, 290][k], y: [480, 640][k], scale: [1.4, 2.1][k], mood: "deadpan", turn: -0.35, ...REST, armL: arm(112, 30, <Glove s={1.4} />) }} />
    <Character s={GERARDO} time={0} p={{ x: [-190, -210][k], y: [850, 920][k], scale: [2.0, 2.3][k], mood: "shock", turn: 0.1, look: [0, 1], ...REST, armL: arm(118, 30), armR: arm(24, 30) }} />
    <g transform={tall ? "translate(300 560) rotate(14) scale(1.9)" : "translate(-520 170) rotate(-12) scale(1.3)"}><Strip /></g>
    {tall ? <><Shout x={0} y={-760} size={190} fill="#fbf3de" rot={-3}>FREE WAX</Shout><Shout x={0} y={-580} size={170} fill="#ffd84a" rot={-3}>GONE WRONG</Shout></> : <Shout x={0} y={-262} size={100} fill="#ffd84a" rot={-2}>FREE WAX GONE WRONG</Shout>}
  </svg></PaperProvider></AbsoluteFill>;
};
