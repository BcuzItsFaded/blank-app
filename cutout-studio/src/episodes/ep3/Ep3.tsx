import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { viewBox } from "../../engine/camera";
import { FPS } from "../../engine/motion";
import { Soundtrack } from "../../engine/Soundtrack";
import { Character } from "../../rig/Character";
import { PaperProvider } from "../../rig/Paper";
import { Clippers } from "../../rig/props";
import { Wipe } from "../../rig/Wipe";
import { Sunburst } from "../../sets/Places";
import { DEZ } from "../demo/cast";
import { VINCE } from "../pilot/cast";
import { Shout } from "../pilot/Pilot";
import { arm } from "../pilot/scenes";
import { music, placed, voices, wipes } from "./beats";
import { RASMID } from "./cast";
import { scenes } from "./scenes";

const Picture: React.FC = () => {
  const frame = useCurrentFrame(), { width, height } = useVideoConfig();
  const b = [...placed].reverse().find((x) => frame >= x.from)!, f = frame - b.from;
  return <svg viewBox={viewBox(b, f, width, height)} width={width} height={height} style={{ position: "absolute" }}>{scenes[b.scene!]({ b, t: f / FPS, T: frame / FPS, all: placed, tall: height > width })}</svg>;
};
export const Ep3: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <PaperProvider><Picture />{wipes.map((id, i) => <Wipe key={id} at={placed.find((b) => b.id === id)!.from} back={["#b8352b", "#1f8a8a", "#7a4a86"][i % 3]} front={["#f2c53d", "#fbf3de", "#e8a25a"][i % 3]} />)}</PaperProvider>
    <Soundtrack placed={placed} voices={voices} music={music} />
  </AbsoluteFill>
);

export const Thumbnail3: React.FC = () => {
  const { width: W, height: H } = useVideoConfig(), tall = H > W;
  return <AbsoluteFill><PaperProvider><svg width={W} height={H} viewBox={tall ? "-540 -960 1080 1920" : "-640 -360 1280 720"}>
    <Sunburst t={0} a="#e0a52a" b="#efbd45" />
    <Character s={VINCE} time={0} p={{ x: tall ? -350 : -445, y: tall ? 960 : 640, scale: 1.2, turn: 0.6, mood: "shock", look: [0.9, -0.1], armL: arm(14, 8), armR: arm(14, 8) }} />
    <Character s={DEZ} time={0} p={{ x: tall ? 350 : 445, y: tall ? 960 : 640, scale: 1.2, turn: -0.6, mood: "angry", look: [-0.9, -0.1], armL: arm(14, 8), armR: arm(14, 8) }} />
    <Character s={RASMID} time={0} p={{ x: 0, y: tall ? 1010 : 720, scale: tall ? 1.8 : 1.5, mood: "smug", armL: arm(46, -92), armR: arm(62, 96, <g transform="scale(1.2)"><Clippers /></g>) }} />
    {tall ? <><Shout x={0} y={-650} size={200} fill="#fbf3de" rot={-3}>HE'S</Shout><Shout x={0} y={-430} size={186} fill="#6fb2ff" rot={-3}>TOO GOOD</Shout></>
      : <Shout x={0} y={-232} size={128} fill="#fbf3de" rot={-2}>HE'S TOO GOOD</Shout>}
  </svg></PaperProvider></AbsoluteFill>;
};
