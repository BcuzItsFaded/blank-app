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
import { arm, REST } from "../pilot/scenes";
import { music, placed, voices, wipes } from "./beats";
import { BRENDA, MONIQUE } from "./art";
import { scenes } from "./scenes";

const Picture: React.FC = () => {
  const frame = useCurrentFrame(), { width, height } = useVideoConfig();
  const b = [...placed].reverse().find((x) => frame >= x.from)!, f = frame - b.from;
  return <svg viewBox={viewBox(b, f, width, height)} width={width} height={height} style={{ position: "absolute" }}>{scenes[b.scene!]({ b, t: f / FPS, T: frame / FPS, all: placed, tall: height > width })}</svg>;
};
export const Ep31: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <PaperProvider><Picture /><Finish />{wipes.map((id, i) => <Wipe key={id} at={placed.find((b) => b.id === id)!.from} back={["#b8352b", "#1f8a8a", "#7a4a86"][i % 3]} front={["#f2c53d", "#fbf3de", "#e8a25a"][i % 3]} />)}</PaperProvider>
    <Soundtrack placed={placed} voices={voices} music={music} />
  </AbsoluteFill>
);

export const Thumbnail31: React.FC = () => {
  const { width: W, height: H } = useVideoConfig(), tall = H > W, k = tall ? 1 : 0;
  return <AbsoluteFill><PaperProvider><svg width={W} height={H} viewBox={tall ? "-540 -960 1080 1920" : "-640 -360 1280 720"}>
    <Sunburst t={0} a="#8f2456" b="#a82c66" />
    <Character s={BRENDA} time={0} p={{ x: [240, 230][k], y: [440, 900][k], scale: [1.12, 1.55][k], mood: "shock", turn: -0.2, look: [-0.9, 0], ...REST }} />
    <Character s={MONIQUE} time={0} p={{ x: [-250, -270][k], y: [440, 900][k], scale: [1.12, 1.6][k], mood: "suspicious", turn: 0.35, look: [0.9, 0], armL: arm(46, -92), armR: arm(46, -92) }} />
    {tall ? <><Shout x={0} y={-760} size={128} fill="#fbf3de" rot={-3}>SHE GOT</Shout><Shout x={0} y={-580} size={176} fill="#ffd84a" rot={-3}>A BEARD?!</Shout></> : <Shout x={0} y={-262} size={116} fill="#ffd84a" rot={-2}>SHE GOT A BEARD?!</Shout>}
  </svg></PaperProvider></AbsoluteFill>;
};
