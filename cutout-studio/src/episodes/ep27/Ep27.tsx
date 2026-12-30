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
import { Clip } from "../ep26/art";
import { Coffin } from "./art";
import { GERARDO_GROOM, RAS_SOCKS } from "./cast";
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
    <g transform={tall ? "translate(-1800 -1080) scale(1.9)" : "translate(-990 -690) scale(1.24)"}><Coffin x={1080}><Character s={RAS_SOCKS} time={0} p={{ x: 1080, y: 930, turn: -0.2, mood: "suspicious", look: [-1, 0.1], ...REST, armL: arm(112, 24, <Clip />) }} /></Coffin></g>
    <Character s={GERARDO_GROOM} time={0} p={{ x: [-270, -290][k], y: [880, 800][k], scale: [1.8, 1.75][k], mood: "smug", turn: 0.3, ...REST, armL: arm(50, 80) }} />
    {tall ? <><Shout x={0} y={-760} size={170} fill="#fbf3de" rot={-3}>HE FAKED</Shout><Shout x={0} y={-580} size={170} fill="#ffd84a" rot={-3}>HIS DEATH</Shout></> : <Shout x={0} y={-262} size={108} fill="#ffd84a" rot={-2}>HE FAKED HIS DEATH</Shout>}
  </svg></PaperProvider></AbsoluteFill>;
};
