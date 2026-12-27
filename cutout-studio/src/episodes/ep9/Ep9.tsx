import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { viewBox } from "../../engine/camera";
import { FPS } from "../../engine/motion";
import { Soundtrack } from "../../engine/Soundtrack";
import { Character } from "../../rig/Character";
import { PaperProvider } from "../../rig/Paper";
import { Wipe } from "../../rig/Wipe";
import { Sunburst } from "../../sets/Places";
import { DEZ_FRESH, RASMID, VINCE_FRESH } from "../ep3/cast";
import { Shout } from "../pilot/Pilot";
import { REST } from "../pilot/scenes";
import { music, placed, voices, wipes } from "./beats";
import { BRENDA, TASHA } from "./cast";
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
    {[BRENDA, TASHA].map((s, i) => <Character key={s.id} s={s} time={0} p={{ x: (i ? 1 : -1) * [440, 330][k], y: [400, 380][k], scale: [1.18, 1.35][k], mood: "smug", look: [i ? -0.5 : 0.5, 0.6], ...REST }} />)}
    <Character s={RASMID} time={0} p={{ x: 0, y: [440, 560][k], scale: [1.08, 1.15][k], mood: "smug", look: [0, 0], ...REST }} />
    {[VINCE_FRESH, DEZ_FRESH].map((s, i) => <Character key={s.id} s={s} time={0} p={{ x: (i ? 1 : -1) * [215, 270][k], y: [600, 930][k], scale: [0.78, 1.15][k], mood: "nervous", look: [i ? 0.6 : -0.6, -0.8], ...REST }} />)}
    {tall ? <><Shout x={0} y={-680} size={215} fill="#fbf3de" rot={-3}>THEIR EXES</Shout><Shout x={0} y={-450} size={215} fill="#ffd84a" rot={-3}>HEARD US</Shout></> : <Shout x={0} y={-245} size={104} fill="#ffd84a" rot={-2}>THEIR EXES HEARD US</Shout>}
  </svg></PaperProvider></AbsoluteFill>;
};
