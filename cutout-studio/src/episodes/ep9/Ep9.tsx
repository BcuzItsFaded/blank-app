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
import { REST } from "../pilot/scenes";
import { music, placed, voices, wipes } from "./beats";
import { BRENDA, LUPITA, TASHA } from "./cast";
import { scenes } from "./scenes";

const Picture: React.FC = () => {
  const frame = useCurrentFrame(), { width, height } = useVideoConfig();
  const b = [...placed].reverse().find((x) => frame >= x.from)!, f = frame - b.from;
  return <svg viewBox={viewBox(b, f, width, height)} width={width} height={height} style={{ position: "absolute" }}>{scenes[b.scene!]({ b, t: f / FPS, T: frame / FPS, all: placed, tall: height > width })}</svg>;
};
export const Ep9: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <PaperProvider><Picture />{wipes.map((id, i) => <Wipe key={id} at={placed.find((b) => b.id === id)!.from} back={["#b8352b", "#1f8a8a", "#7a4a86"][i % 3]} front={["#f2c53d", "#fbf3de", "#e8a25a"][i % 3]} />)}</PaperProvider>
    <Soundtrack placed={placed} voices={voices} music={music} />
  </AbsoluteFill>
);

export const Thumbnail9: React.FC = () => {
  const { width: W, height: H } = useVideoConfig(), tall = H > W, k = tall ? 1 : 0;
  return <AbsoluteFill><PaperProvider><svg width={W} height={H} viewBox={tall ? "-540 -960 1080 1920" : "-640 -360 1280 720"}>
    <Sunburst t={0} a="#a8324a" b="#b83d56" />
    {[LUPITA, TASHA, BRENDA].map((s, i) => <Character key={s.id} s={s} time={0} p={{ x: [[-440, -350][k], [440, 350][k], [0, 0][k]][i], y: [[420, 520][k], [420, 520][k], [380, 440][k]][i], scale: [1.12, 1.35][k], mood: "smug", look: [0, 0.6], ...REST }} />)}
    <Character s={RASMID} time={0} p={{ x: 0, y: [560, 930][k], scale: [0.86, 1.1][k], mood: "nervous", look: [0, -0.8], ...REST }} />
    {tall ? <><Shout x={0} y={-660} size={250} fill="#fbf3de" rot={-3}>OUR EXES</Shout><Shout x={0} y={-420} size={215} fill="#ffd84a" rot={-3}>HEARD US</Shout></> : <Shout x={0} y={-245} size={112} fill="#ffd84a" rot={-2}>OUR EXES HEARD US</Shout>}
  </svg></PaperProvider></AbsoluteFill>;
};
