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
import { VINCE_FRESH } from "../ep3/cast";
import { Cage, Towel } from "./art";
import { scenes } from "./scenes";

const Picture: React.FC = () => {
  const frame = useCurrentFrame(), { width, height } = useVideoConfig();
  const b = [...placed].reverse().find((x) => frame >= x.from)!, f = frame - b.from;
  return <svg viewBox={viewBox(b, f, width, height)} width={width} height={height} style={{ position: "absolute" }}>{scenes[b.scene!]({ b, t: f / FPS, T: frame / FPS, all: placed, tall: height > width })}</svg>;
};
export const Ep23: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <PaperProvider><Picture />{wipes.map((id, i) => <Wipe key={id} at={placed.find((b) => b.id === id)!.from} back={["#b8352b", "#1f8a8a", "#7a4a86"][i % 3]} front={["#f2c53d", "#fbf3de", "#e8a25a"][i % 3]} />)}</PaperProvider>
    <Soundtrack placed={placed} voices={voices} music={music} />
  </AbsoluteFill>
);

export const Thumbnail23: React.FC = () => {
  const { width: W, height: H } = useVideoConfig(), tall = H > W, k = tall ? 1 : 0;
  return <AbsoluteFill><PaperProvider><svg width={W} height={H} viewBox={tall ? "-540 -960 1080 1920" : "-640 -360 1280 720"}>
    <Sunburst t={0} a="#2f6fd0" b="#3f82e0" />
    <g transform={`translate(${[-430, -300][k]} ${[390, 420][k]}) scale(${[0.95, 1.25][k]})`}><Cage t={0} open talk /></g>
    <Character s={RASMID} time={0} p={{ x: [440, 330][k], y: [560, 340][k], scale: [1.2, 1.1][k], mood: "shock", turn: -0.4, ...REST }} />
    <Character s={VINCE_FRESH} time={0} p={{ x: [40, 60][k], y: [600, 800][k], scale: [1.5, 1.75][k], mood: "shock", look: [0, 1], ...REST, armL: arm(24, 30), armR: arm(24, 30) }} />
    <g transform={`translate(${[40, 60][k]} ${[402, 570][k]}) scale(${[1.5, 1.75][k]})`}><Towel x={0} y={0} /></g>
    {tall ? <><Shout x={0} y={-740} size={190} fill="#fbf3de" rot={-3}>WRONG</Shout><Shout x={0} y={-540} size={210} fill="#ffd84a" rot={-3}>PILL!</Shout></> : <Shout x={0} y={-240} size={130} fill="#ffd84a" rot={-2}>WRONG PILL!</Shout>}
  </svg></PaperProvider></AbsoluteFill>;
};
