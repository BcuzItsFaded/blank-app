import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { viewBox } from "../../engine/camera";
import { FPS } from "../../engine/motion";
import { Soundtrack } from "../../engine/Soundtrack";
import { Character } from "../../rig/Character";
import { PaperProvider } from "../../rig/Paper";
import { Wipe } from "../../rig/Wipe";
import { Sunburst } from "../../sets/Places";
import { DEZ_FRESH, VINCE_FRESH } from "../ep3/cast";
import { Shout } from "../pilot/Pilot";
import { arm, REST } from "../pilot/scenes";
import { music, placed, voices, wipes } from "./beats";
import { RASMID_HOOD } from "./cast";
import { scenes } from "./scenes";

const Picture: React.FC = () => {
  const frame = useCurrentFrame(), { width, height } = useVideoConfig();
  const b = [...placed].reverse().find((x) => frame >= x.from)!, f = frame - b.from;
  return <svg viewBox={viewBox(b, f, width, height)} width={width} height={height} style={{ position: "absolute" }}>{scenes[b.scene!]({ b, t: f / FPS, T: frame / FPS, all: placed, tall: height > width })}</svg>;
};
export const Ep12: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <PaperProvider><Picture />{wipes.map((id, i) => <Wipe key={id} at={placed.find((b) => b.id === id)!.from} back={["#b8352b", "#1f8a8a", "#7a4a86"][i % 3]} front={["#f2c53d", "#fbf3de", "#e8a25a"][i % 3]} />)}</PaperProvider>
    <Soundtrack placed={placed} voices={voices} music={music} />
  </AbsoluteFill>
);

export const Thumbnail12: React.FC = () => {
  const { width: W, height: H } = useVideoConfig(), tall = H > W, k = tall ? 1 : 0;
  return <AbsoluteFill><PaperProvider><svg width={W} height={H} viewBox={tall ? "-540 -960 1080 1920" : "-640 -360 1280 720"}>
    <Sunburst t={0} a="#1f5c3c" b="#2f7d4f" />
    <Character s={VINCE_FRESH} time={0} p={{ x: [-420, -260][k], y: [560, 520][k], scale: [1.25, 1.3][k], mood: "shock", look: [0.9, 0], ...REST }} />
    <Character s={DEZ_FRESH} time={0} p={{ x: [420, 260][k], y: [560, 520][k], scale: [1.25, 1.3][k], mood: "shock", look: [-0.9, 0], ...REST }} />
    <Character s={RASMID_HOOD} time={0} p={{ x: 0, y: [640, 1000][k], scale: [1.6, 1.9][k], mood: "proud", look: [0, 0], armL: arm(46, -92), armR: arm(46, -92) }} />
    {tall ? <><Shout x={0} y={-700} size={190} fill="#fbf3de" rot={-3}>WHY THE</Shout><Shout x={0} y={-470} size={210} fill="#ffd84a" rot={-3}>HATE, FOO?!</Shout></> : <Shout x={0} y={-232} size={112} fill="#ffd84a" rot={-2}>WHY THE HATE, FOO?!</Shout>}
  </svg></PaperProvider></AbsoluteFill>;
};
