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
import { BarberChair } from "../../sets/Barbershop";
import { BRYCE, GUS_COOL } from "./cast";
import { scenes } from "./scenes";

const Picture: React.FC = () => {
  const frame = useCurrentFrame(), { width, height } = useVideoConfig();
  const b = [...placed].reverse().find((x) => frame >= x.from)!, f = frame - b.from;
  return <svg viewBox={viewBox(b, f, width, height)} width={width} height={height} style={{ position: "absolute" }}>{scenes[b.scene!]({ b, t: f / FPS, T: frame / FPS, all: placed, tall: height > width })}</svg>;
};
export const Ep18: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <PaperProvider><Picture />{wipes.map((id, i) => <Wipe key={id} at={placed.find((b) => b.id === id)!.from} back={["#b8352b", "#1f8a8a", "#7a4a86"][i % 3]} front={["#f2c53d", "#fbf3de", "#e8a25a"][i % 3]} />)}</PaperProvider>
    <Soundtrack placed={placed} voices={voices} music={music} />
  </AbsoluteFill>
);

export const Thumbnail18: React.FC = () => {
  const { width: W, height: H } = useVideoConfig(), tall = H > W, k = tall ? 1 : 0;
  return <AbsoluteFill><PaperProvider><svg width={W} height={H} viewBox={tall ? "-540 -960 1080 1920" : "-640 -360 1280 720"}>
    <Sunburst t={0} a="#a32c2c" b="#bb3d35" />
    <Character s={RASMID} time={0} p={{ x: [-410, -270][k], y: [470, 860][k], scale: [1.3, 1.3][k], mood: "angry", look: [0.95, 0], ...REST }} />
    <Character s={BRYCE} time={0} p={{ x: [410, 270][k], y: [470, 860][k], scale: [1.3, 1.3][k], mood: "smug", look: [-0.95, 0], ...REST }} />
    <g transform={`translate(0 ${[520, 500][k]}) scale(1.15) translate(0 -930)`}><BarberChair x={0} /><Character s={GUS_COOL} time={0} p={{ x: 0, y: 900, seated: true, mood: "deadpan", armL: arm(130, 20), armR: arm(130, 20) }} /></g>
    {tall ? <><Shout x={0} y={-690} size={190} fill="#fbf3de" rot={-3}>THE LAST</Shout><Shout x={0} y={-470} size={210} fill="#ffd84a" rot={-3}>CHAIR</Shout></> : <Shout x={0} y={-236} size={130} fill="#ffd84a" rot={-2}>THE LAST CHAIR</Shout>}
  </svg></PaperProvider></AbsoluteFill>;
};
