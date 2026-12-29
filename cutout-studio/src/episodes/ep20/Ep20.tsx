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
import { Baldy, Speed } from "./art";
import { scenes } from "./scenes";

const Picture: React.FC = () => {
  const frame = useCurrentFrame(), { width, height } = useVideoConfig();
  const b = [...placed].reverse().find((x) => frame >= x.from)!, f = frame - b.from;
  return <svg viewBox={viewBox(b, f, width, height)} width={width} height={height} style={{ position: "absolute" }}>{scenes[b.scene!]({ b, t: f / FPS, T: frame / FPS, all: placed, tall: height > width })}</svg>;
};
export const Ep20: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <PaperProvider><Picture />{wipes.map((id, i) => <Wipe key={id} at={placed.find((b) => b.id === id)!.from} back={["#b8352b", "#1f8a8a", "#7a4a86"][i % 3]} front={["#f2c53d", "#fbf3de", "#e8a25a"][i % 3]} />)}</PaperProvider>
    <Soundtrack placed={placed} voices={voices} music={music} />
  </AbsoluteFill>
);

export const Thumbnail20: React.FC = () => {
  const { width: W, height: H } = useVideoConfig(), tall = H > W, k = tall ? 1 : 0;
  return <AbsoluteFill><PaperProvider><svg width={W} height={H} viewBox={tall ? "-540 -960 1080 1920" : "-640 -360 1280 720"}>
    <g transform="translate(-960 -480)"><Speed t={0.3} /></g>
    <Baldy x={[290, 130][k]} y={[640, 900][k]} t={0.2} gun scale={[1.2, 1.3][k]} />
    <Character s={RASMID} time={0} p={{ x: [-330, -270][k], y: [560, 930][k], scale: [1.5, 1.45][k], mood: "shock", look: [0.95, -0.2], ...REST, armL: arm(120, 60), armR: arm(120, 60) }} />
    {tall ? <><Shout x={0} y={-720} size={200} fill="#fbf3de" rot={-3}>EVIL ME</Shout><Shout x={0} y={-510} size={190} fill="#ffd84a" rot={-3}>IS BALD?!</Shout></> : <Shout x={-60} y={-246} size={112} fill="#ffd84a" rot={-2}>EVIL ME IS BALD?!</Shout>}
  </svg></PaperProvider></AbsoluteFill>;
};
