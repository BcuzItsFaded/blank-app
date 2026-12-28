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
import { ABUELA, Chancla, CHUY, GUS_C, WALTER_C } from "./cast";
import { scenes } from "./scenes";

const Picture: React.FC = () => {
  const frame = useCurrentFrame(), { width, height } = useVideoConfig();
  const b = [...placed].reverse().find((x) => frame >= x.from)!, f = frame - b.from;
  return <svg viewBox={viewBox(b, f, width, height)} width={width} height={height} style={{ position: "absolute" }}>{scenes[b.scene!]({ b, t: f / FPS, T: frame / FPS, all: placed, tall: height > width })}</svg>;
};
export const Ep10: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <PaperProvider><Picture />{wipes.map((id, i) => <Wipe key={id} at={placed.find((b) => b.id === id)!.from} back={["#b8352b", "#1f8a8a", "#7a4a86"][i % 3]} front={["#f2c53d", "#fbf3de", "#e8a25a"][i % 3]} />)}</PaperProvider>
    <Soundtrack placed={placed} voices={voices} music={music} />
  </AbsoluteFill>
);

export const Thumbnail10: React.FC = () => {
  const { width: W, height: H } = useVideoConfig(), tall = H > W, k = tall ? 1 : 0;
  return <AbsoluteFill><PaperProvider><svg width={W} height={H} viewBox={tall ? "-540 -960 1080 1920" : "-640 -360 1280 720"}>
    <Sunburst t={0} a="#1f7a5c" b="#288c6b" />
    {[CHUY, WALTER_C, GUS_C].map((s, i) => <Character key={s.id} s={s} time={0} p={{ x: [[-480, -340][k], [480, 340][k], [215, 0][k]][i], y: [[520, 420][k], [520, 420][k], [480, 330][k]][i], scale: [1.2, 1.25][k], mood: i === 1 ? "nervous" : "happy", look: [0, 0], ...REST }} />)}
    <Character s={RASMID} time={0} p={{ x: [-190, -230][k], y: [600, 920][k], scale: [1.3, 1.5][k], mood: "shock", look: [0.4, 0.3], ...REST }} />
    <Character s={ABUELA} time={0} p={{ x: [130, 240][k], y: [450, 900][k], scale: [0.95, 1.25][k], mood: "angry", look: [0, 0], armL: arm(46, -92), armR: arm(150, 14, <Chancla s={1.4} />) }} />
    {tall ? <><Shout x={0} y={-700} size={210} fill="#fbf3de" rot={-3}>EVERYBODY'S</Shout><Shout x={0} y={-470} size={210} fill="#ffd84a" rot={-3}>MY COUSIN?!</Shout></> : <Shout x={0} y={-245} size={98} fill="#ffd84a" rot={-2}>EVERYBODY'S MY COUSIN?!</Shout>}
  </svg></PaperProvider></AbsoluteFill>;
};
