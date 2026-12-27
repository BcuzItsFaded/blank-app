import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { viewBox } from "../../engine/camera";
import { FPS } from "../../engine/motion";
import { Soundtrack } from "../../engine/Soundtrack";
import { Character } from "../../rig/Character";
import { PaperProvider } from "../../rig/Paper";
import { Wipe } from "../../rig/Wipe";
import { Flames, Night } from "../../sets/Fire";
import { Sunburst } from "../../sets/Places";
import { DEZ_FRESH, VINCE_FRESH } from "../ep3/cast";
import { Shout } from "../pilot/Pilot";
import { arm } from "../pilot/scenes";
import { music, placed, voices, wipes } from "./beats";
import { RASMID_APRON } from "./cast";
import { scenes } from "./scenes";

const Picture: React.FC = () => {
  const frame = useCurrentFrame(), { width, height } = useVideoConfig();
  const b = [...placed].reverse().find((x) => frame >= x.from)!, f = frame - b.from;
  return <svg viewBox={viewBox(b, f, width, height)} width={width} height={height} style={{ position: "absolute" }}>{scenes[b.scene!]({ b, t: f / FPS, T: frame / FPS, all: placed, tall: height > width })}</svg>;
};
export const Ep4: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <PaperProvider><Picture />{wipes.map((id, i) => <Wipe key={id} at={placed.find((b) => b.id === id)!.from} back={["#b8352b", "#1f8a8a", "#7a4a86"][i % 3]} front={["#f2c53d", "#fbf3de", "#e8a25a"][i % 3]} />)}</PaperProvider>
    <Soundtrack placed={placed} voices={voices} music={music} />
  </AbsoluteFill>
);

export const Thumbnail4: React.FC = () => {
  const { width: W, height: H } = useVideoConfig(), tall = H > W, y = tall ? 980 : 372;
  return <AbsoluteFill><PaperProvider><svg width={W} height={H} viewBox={tall ? "-540 -960 1080 1920" : "-640 -360 1280 720"}>
    <Sunburst t={0} a="#3a1f3d" b="#4a2749" /><Night o={0.15} /><g transform={`translate(0 ${y})`}><Flames t={1} w={tall ? 1240 : 1420} h={tall ? 1250 : 560} n={tall ? 6 : 10} seed={5} /></g>
    <Character s={VINCE_FRESH} time={0} p={{ x: tall ? -350 : -430, y: tall ? 990 : 640, scale: 1.2, turn: 0.6, mood: "proud", armL: arm(14, 8), armR: arm(14, 8) }} />
    <Character s={DEZ_FRESH} time={0} p={{ x: tall ? 350 : 430, y: tall ? 990 : 640, scale: 1.2, turn: -0.6, mood: "happy", armL: arm(14, 8), armR: arm(14, 8) }} />
    <Character s={RASMID_APRON} time={0} p={{ x: 0, y: tall ? 960 : 560, scale: tall ? 1.7 : 1.25, mood: "deadpan", look: [0, 0], armL: arm(14, 8), armR: arm(14, 8) }} />
    {tall ? <><Shout x={0} y={-650} size={200} fill="#fbf3de" rot={-3}>I GOT</Shout><Shout x={0} y={-420} size={250} fill="#ffd84a" rot={-3}>FIRED</Shout></> : <Shout x={0} y={-215} size={140} fill="#ffd84a" rot={-2}>I GOT FIRED</Shout>}
  </svg></PaperProvider></AbsoluteFill>;
};
