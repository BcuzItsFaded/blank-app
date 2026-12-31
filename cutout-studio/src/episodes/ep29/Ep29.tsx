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
import { MANNY } from "../ep28/cast";
import { Pack, RAS_DIAPER } from "./art";
import { scenes } from "./scenes";

const Picture: React.FC = () => {
  const frame = useCurrentFrame(), { width, height } = useVideoConfig();
  const b = [...placed].reverse().find((x) => frame >= x.from)!, f = frame - b.from;
  return <svg viewBox={viewBox(b, f, width, height)} width={width} height={height} style={{ position: "absolute" }}>{scenes[b.scene!]({ b, t: f / FPS, T: frame / FPS, all: placed, tall: height > width })}</svg>;
};
export const Ep29: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <PaperProvider><Picture /><Finish />{wipes.map((id, i) => <Wipe key={id} at={placed.find((b) => b.id === id)!.from} back={["#b8352b", "#1f8a8a", "#7a4a86"][i % 3]} front={["#f2c53d", "#fbf3de", "#e8a25a"][i % 3]} />)}</PaperProvider>
    <Soundtrack placed={placed} voices={voices} music={music} />
  </AbsoluteFill>
);

export const Thumbnail29: React.FC = () => {
  const { width: W, height: H } = useVideoConfig(), tall = H > W, k = tall ? 1 : 0;
  return <AbsoluteFill><PaperProvider><svg width={W} height={H} viewBox={tall ? "-540 -960 1080 1920" : "-640 -360 1280 720"}>
    <Sunburst t={0} a="#2b57a0" b="#3464b4" />
    <Character s={RAS_DIAPER} time={0} p={{ x: [-230, -300][k], y: [400, 880][k], scale: [1.08, 1.5][k], mood: "shock", turn: 0.2, ...REST, armL: arm(130, 30) }} />
    <Character s={MANNY} time={0} p={{ x: [230, 250][k], y: [420, 860][k], scale: [0.92, 1.62][k], mood: "deadpan", turn: -0.3, look: [-0.6, 0.4], ...REST, armL: arm(46, 20, <g transform="scale(-1 1)"><Pack /></g>) }} />
    {tall ? <><Shout x={0} y={-760} size={170} fill="#fbf3de" rot={-3}>WORST</Shout><Shout x={0} y={-580} size={138} fill="#ffd84a" rot={-3}>EXCUSE EVER</Shout></> : <Shout x={0} y={-262} size={108} fill="#ffd84a" rot={-2}>WORST EXCUSE EVER</Shout>}
  </svg></PaperProvider></AbsoluteFill>;
};
