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
import { DEZ, GUSNY, RAS, Rocket, Roll } from "./art";
import { scenes } from "./scenes";

const Picture: React.FC = () => {
  const frame = useCurrentFrame(), { width, height } = useVideoConfig();
  const b = [...placed].reverse().find((x) => frame >= x.from)!, f = frame - b.from;
  return <svg viewBox={viewBox(b, f, width, height)} width={width} height={height} style={{ position: "absolute" }}>{scenes[b.scene!]({ b, t: f / FPS, T: frame / FPS, all: placed, tall: height > width })}</svg>;
};
export const Ep32: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <PaperProvider><Picture /><Finish />{wipes.map((id, i) => <Wipe key={id} at={placed.find((b) => b.id === id)!.from} back={["#b8352b", "#1f8a8a", "#7a4a86"][i % 3]} front={["#f2c53d", "#fbf3de", "#e8a25a"][i % 3]} />)}</PaperProvider>
    <Soundtrack placed={placed} voices={voices} music={music} />
  </AbsoluteFill>
);

export const Thumbnail32: React.FC = () => {
  const { width: W, height: H } = useVideoConfig(), tall = H > W, k = tall ? 1 : 0;
  return <AbsoluteFill><PaperProvider><svg width={W} height={H} viewBox={tall ? "-540 -960 1080 1920" : "-640 -360 1280 720"}>
    <Sunburst t={0} a="#2b57a0" b="#3464b4" />
    <Character s={GUSNY} time={0} p={{ x: [330, 250][k], y: [430, 880][k], scale: [1.1, 1.45][k], mood: "proud", turn: -0.2, flags: { yellow: true, kiss: true }, ...REST, armL: arm(74, 60, <g transform="scale(-1 1)"><Roll t={0.4} /></g>) }} />
    <Character s={RAS} time={0} p={{ x: [-60, -250][k], y: [430, 880][k], scale: [1.1, 1.45][k], mood: "shock", turn: 0.2, look: [0.9, 0.3], flags: { yellow: true }, armL: arm(130, 30), armR: arm(20, 10) }} />
    {!tall && <Character s={DEZ} time={0} p={{ x: -420, y: 430, scale: 1.1, mood: "bliss", turn: 0.2, flags: { yellow: true, kiss: true }, ...REST, armL: arm(120, 20, <Rocket c="#e8433a" lit t={0.3} s={1.2} />) }} />}
    {tall ? <><Shout x={0} y={-760} size={128} fill="#fbf3de" rot={-3}>SEASON</Shout><Shout x={0} y={-580} size={176} fill="#ffd84a" rot={-3}>FINALE</Shout></> : <Shout x={0} y={-262} size={116} fill="#ffd84a" rot={-2}>SEASON FINALE!</Shout>}
  </svg></PaperProvider></AbsoluteFill>;
};
