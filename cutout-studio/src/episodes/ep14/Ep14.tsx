import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { viewBox } from "../../engine/camera";
import { FPS } from "../../engine/motion";
import { Soundtrack } from "../../engine/Soundtrack";
import { Character } from "../../rig/Character";
import { PaperProvider } from "../../rig/Paper";
import { Wipe } from "../../rig/Wipe";
import { Sunburst } from "../../sets/Places";
import { DEZ_FRESH, RASMID } from "../ep3/cast";
import { Shout } from "../pilot/Pilot";
import { arm, REST } from "../pilot/scenes";
import { music, placed, voices, wipes } from "./beats";
import { GROOM_CAPE } from "./cast";
import { scenes } from "./scenes";

const Picture: React.FC = () => {
  const frame = useCurrentFrame(), { width, height } = useVideoConfig();
  const b = [...placed].reverse().find((x) => frame >= x.from)!, f = frame - b.from;
  return <svg viewBox={viewBox(b, f, width, height)} width={width} height={height} style={{ position: "absolute" }}>{scenes[b.scene!]({ b, t: f / FPS, T: frame / FPS, all: placed, tall: height > width })}</svg>;
};
export const Ep14: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <PaperProvider><Picture />{wipes.map((id, i) => <Wipe key={id} at={placed.find((b) => b.id === id)!.from} back={["#b8352b", "#1f8a8a", "#7a4a86"][i % 3]} front={["#f2c53d", "#fbf3de", "#e8a25a"][i % 3]} />)}</PaperProvider>
    <Soundtrack placed={placed} voices={voices} music={music} />
  </AbsoluteFill>
);

export const Thumbnail14: React.FC = () => {
  const { width: W, height: H } = useVideoConfig(), tall = H > W, k = tall ? 1 : 0;
  return <AbsoluteFill><PaperProvider><svg width={W} height={H} viewBox={tall ? "-540 -960 1080 1920" : "-640 -360 1280 720"}>
    <Sunburst t={0} a="#1f4f9a" b="#2d6ac4" />
    <Character s={RASMID} time={0} p={{ x: [-430, -290][k], y: [600, 440][k], scale: [1.4, 1.25][k], mood: "shock", look: [0.9, -0.4], ...REST }} />
    <Character s={DEZ_FRESH} time={0} p={{ x: [430, 290][k], y: [600, 440][k], scale: [1.4, 1.25][k], mood: "nervous", look: [-0.9, 0], ...REST }} />
    <Character s={GROOM_CAPE} time={0} p={{ x: 0, y: [720, 960][k], scale: [1.55, 1.8][k], mood: "shock", look: [0, -0.7], flags: { push: 1 }, ...REST }} />
    {tall ? <><Shout x={0} y={-720} size={170} fill="#fbf3de" rot={-3}>WHERE'S MY</Shout><Shout x={0} y={-510} size={190} fill="#ffd84a" rot={-3}>HAIRLINE?!</Shout></> : <Shout x={0} y={-250} size={100} fill="#ffd84a" rot={-2}>WHERE'S MY HAIRLINE?!</Shout>}
  </svg></PaperProvider></AbsoluteFill>;
};
