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
import { Pigeon } from "../../rig/Pigeon";
import { DEZ_AGENT } from "./cast";
import { scenes } from "./scenes";

const Picture: React.FC = () => {
  const frame = useCurrentFrame(), { width, height } = useVideoConfig();
  const b = [...placed].reverse().find((x) => frame >= x.from)!, f = frame - b.from;
  return <svg viewBox={viewBox(b, f, width, height)} width={width} height={height} style={{ position: "absolute" }}>{scenes[b.scene!]({ b, t: f / FPS, T: frame / FPS, all: placed, tall: height > width })}</svg>;
};
export const Ep16: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <PaperProvider><Picture />{wipes.map((id, i) => <Wipe key={id} at={placed.find((b) => b.id === id)!.from} back={["#b8352b", "#1f8a8a", "#7a4a86"][i % 3]} front={["#f2c53d", "#fbf3de", "#e8a25a"][i % 3]} />)}</PaperProvider>
    <Soundtrack placed={placed} voices={voices} music={music} />
  </AbsoluteFill>
);

export const Thumbnail16: React.FC = () => {
  const { width: W, height: H } = useVideoConfig(), tall = H > W, k = tall ? 1 : 0;
  return <AbsoluteFill><PaperProvider><svg width={W} height={H} viewBox={tall ? "-540 -960 1080 1920" : "-640 -360 1280 720"}>
    <Sunburst t={0} a="#6a3fa0" b="#8453c0" />
    <Character s={RASMID} time={0} p={{ x: [-430, -280][k], y: [620, 560][k], scale: [1.45, 1.35][k], mood: "angry", look: [0.95, 0], ...REST }} />
    <Character s={DEZ_AGENT} time={0} p={{ x: [430, 280][k], y: [620, 560][k], scale: [1.45, 1.35][k], mood: "smug", ...REST }} />
    <Pigeon x={[-20, -30][k]} y={[330, 880][k]} scale={[4, 5][k]} t={0.3} star />
    {tall ? <><Shout x={0} y={-690} size={190} fill="#fbf3de" rot={-3}>THE BIRD</Shout><Shout x={0} y={-470} size={150} fill="#ffd84a" rot={-3}>WENT VIRAL?!</Shout></> : <Shout x={0} y={-240} size={106} fill="#ffd84a" rot={-2}>THE BIRD WENT VIRAL?!</Shout>}
  </svg></PaperProvider></AbsoluteFill>;
};
