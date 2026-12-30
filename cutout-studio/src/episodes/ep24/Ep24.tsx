import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { viewBox } from "../../engine/camera";
import { FPS } from "../../engine/motion";
import { Soundtrack } from "../../engine/Soundtrack";
import { Character } from "../../rig/Character";
import { PaperProvider } from "../../rig/Paper";
import { Wipe } from "../../rig/Wipe";
import { Sunburst } from "../../sets/Places";
import { WIFE } from "../ep9/cast";
import { Chancla } from "../ep10/cast";
import { Shout } from "../pilot/Pilot";
import { arm, REST } from "../pilot/scenes";
import { music, placed, voices, wipes } from "./beats";
import { Pad, RAS_RED, Star } from "./art";
import { scenes } from "./scenes";

const Picture: React.FC = () => {
  const frame = useCurrentFrame(), { width, height } = useVideoConfig();
  const b = [...placed].reverse().find((x) => frame >= x.from)!, f = frame - b.from;
  return <svg viewBox={viewBox(b, f, width, height)} width={width} height={height} style={{ position: "absolute" }}>{scenes[b.scene!]({ b, t: f / FPS, T: frame / FPS, all: placed, tall: height > width })}</svg>;
};
export const Ep24: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <PaperProvider><Picture />{wipes.map((id, i) => <Wipe key={id} at={placed.find((b) => b.id === id)!.from} back={["#b8352b", "#1f8a8a", "#7a4a86"][i % 3]} front={["#f2c53d", "#fbf3de", "#e8a25a"][i % 3]} />)}</PaperProvider>
    <Soundtrack placed={placed} voices={voices} music={music} />
  </AbsoluteFill>
);

export const Thumbnail24: React.FC = () => {
  const { width: W, height: H } = useVideoConfig(), tall = H > W, k = tall ? 1 : 0;
  return <AbsoluteFill><PaperProvider><svg width={W} height={H} viewBox={tall ? "-540 -960 1080 1920" : "-640 -360 1280 720"}>
    <Sunburst t={0} a="#6d3f9c" b="#7d4cae" />
    <Character s={WIFE} time={0} p={{ x: [380, 270][k], y: [560, 480][k], scale: [1.4, 1.35][k], mood: "angry", turn: -0.35, ...REST, armL: arm(46, -92), armR: arm(150, 14, <Chancla s={1.3} />) }} />
    <Character s={RAS_RED} time={0} p={{ x: [-240, -150][k], y: [640, 860][k], scale: [1.55, 1.75][k], mood: "shock", ...REST, armL: arm(22, -78), armR: arm(22, -78) }} />
    <g transform={`translate(${[-240, -150][k]} ${[436, 630][k]}) scale(${[1.55, 1.75][k]})`}><Pad x={0} y={0} c="#fbf6e9" /></g>
    {[0, 1, 2, 3, 4].map((i) => <Star key={i} x={[-410, -340][k] + i * [90, 170][k]} y={[-150, -390][k]} s={[1.05, 1.9][k]} />)}
    {tall ? <><Shout x={0} y={-740} size={170} fill="#fbf3de" rot={-3}>ONE MORE</Shout><Shout x={0} y={-550} size={190} fill="#ffd84a" rot={-3}>MISSION!</Shout></> : <Shout x={0} y={-240} size={118} fill="#ffd84a" rot={-2}>ONE MORE MISSION!</Shout>}
  </svg></PaperProvider></AbsoluteFill>;
};
