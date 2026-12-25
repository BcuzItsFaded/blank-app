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
import { Shout } from "../pilot/Pilot";
import { arm } from "../pilot/scenes";
import { music, placed, voices, wipes } from "./beats";
import { GUS_BATTLE, Scissors, VINCE_APRON } from "./cast";
import { scenes } from "./scenes";

const Picture: React.FC = () => {
  const frame = useCurrentFrame(), { width, height } = useVideoConfig();
  const b = [...placed].reverse().find((x) => frame >= x.from)!, f = frame - b.from;
  return <svg viewBox={viewBox(b, f, width, height)} width={width} height={height} style={{ position: "absolute" }}>{scenes[b.scene!]({ b, t: f / FPS, T: frame / FPS, all: placed, tall: height > width })}</svg>;
};
export const Ep2: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <PaperProvider><Picture />{wipes.map((id, i) => <Wipe key={id} at={placed.find((b) => b.id === id)!.from} back={["#b8352b", "#1f8a8a", "#7a4a86"][i % 3]} front={["#f2c53d", "#fbf3de", "#e8a25a"][i % 3]} />)}</PaperProvider>
    <Soundtrack placed={placed} voices={voices} music={music} />
  </AbsoluteFill>
);

export const Thumbnail2: React.FC = () => {
  const { width: W, height: H } = useVideoConfig(), tall = H > W, s = tall ? 1.25 : 1.2;
  return <AbsoluteFill><PaperProvider><svg width={W} height={H} viewBox={tall ? "-540 -960 1080 1920" : "-640 -360 1280 720"}>
    <Sunburst t={0} a="#b8352b" b="#cf4a3c" />
    <Character s={VINCE_APRON} time={0} p={{ x: tall ? -350 : -430, y: tall ? 960 : 610, scale: s, turn: 0.7, mood: "smug", look: [0.8, -0.2], armL: arm(14, 8), armR: arm(100, 34, <g transform="scale(1.4)"><Scissors open /></g>, 40) }} />
    <Character s={DEZ} time={0} p={{ x: tall ? 350 : 430, y: tall ? 960 : 610, scale: s, turn: -0.7, mood: "angry", look: [-0.8, -0.2], armR: arm(14, 8), armL: arm(100, 34, <g transform="scale(1.3)"><Clippers /></g>, 40) }} />
    <Character s={GUS_BATTLE} time={0} p={{ x: 0, y: tall ? 1080 : 760, scale: tall ? 1.75 : 1.6, seated: true, mood: "shock", mouth: "O", look: [0, -0.8], flags: { n: 3 } }} />
    {tall ? <><Shout x={0} y={-640} size={210} fill="#fbf3de" rot={-3}>3 HAIRS</Shout><Shout x={0} y={-420} size={176} fill="#f2c53d" rot={-3}>2 BARBERS</Shout></>
      : <Shout x={0} y={-235} size={122} fill="#f2c53d" rot={-2}>3 HAIRS. 2 BARBERS.</Shout>}
  </svg></PaperProvider></AbsoluteFill>;
};
