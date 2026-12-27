import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { viewBox } from "../../engine/camera";
import { FPS } from "../../engine/motion";
import { Soundtrack } from "../../engine/Soundtrack";
import { Character } from "../../rig/Character";
import { PaperProvider } from "../../rig/Paper";
import { Wipe } from "../../rig/Wipe";
import { Sunburst } from "../../sets/Places";
import { Star } from "../../sets/Precinct";
import { RASMID } from "../ep3/cast";
import { Shout } from "../pilot/Pilot";
import { arm, REST } from "../pilot/scenes";
import { music, placed, voices, wipes } from "./beats";
import { DEZ_COAT, VINCE_COAT } from "./cast";
import { scenes } from "./scenes";

const Picture: React.FC = () => {
  const frame = useCurrentFrame(), { width, height } = useVideoConfig();
  const b = [...placed].reverse().find((x) => frame >= x.from)!, f = frame - b.from;
  return <svg viewBox={viewBox(b, f, width, height)} width={width} height={height} style={{ position: "absolute" }}>{scenes[b.scene!]({ b, t: f / FPS, T: frame / FPS, all: placed, tall: height > width })}</svg>;
};
export const Ep6: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <PaperProvider><Picture />{wipes.map((id, i) => <Wipe key={id} at={placed.find((b) => b.id === id)!.from} back={["#b8352b", "#1f8a8a", "#7a4a86"][i % 3]} front={["#f2c53d", "#fbf3de", "#e8a25a"][i % 3]} />)}</PaperProvider>
    <Soundtrack placed={placed} voices={voices} music={music} />
  </AbsoluteFill>
);

export const Thumbnail6: React.FC = () => {
  const { width: W, height: H } = useVideoConfig(), tall = H > W, k = tall ? 1 : 0;
  return <AbsoluteFill><PaperProvider><svg width={W} height={H} viewBox={tall ? "-540 -960 1080 1920" : "-640 -360 1280 720"}>
    <Sunburst t={0} a="#a8362f" b="#bb4239" />
    <Character s={VINCE_COAT} time={0} p={{ x: [-430, -330][k], y: [620, 900][k], scale: [1.15, 1.2][k], turn: 0.4, mood: "suspicious", ...REST }} />
    <Character s={DEZ_COAT} time={0} p={{ x: [430, 330][k], y: [620, 900][k], scale: [1.15, 1.2][k], turn: 0, look: [-0.8, 0], mood: "nervous", ...REST }} />
    <Character s={RASMID} time={0} p={{ x: 0, y: [640, 960][k], scale: [1.3, 1.6][k], mood: "angry", look: [0, 0], ...REST }} />
    {tall ? <Shout x={0} y={-500} size={178} fill="#fbf3de" rot={-3}>WHO DID IT?</Shout> : <Shout x={0} y={-235} size={120} fill="#fbf3de" rot={-2}>WHO DID IT?</Shout>}
    {[0, 1, 2, 3, 4].map((i) => <Star key={i} x={(i - 2) * [120, 190][k]} y={[-150, -270][k]} s={[1.05, 1.75][k]} fill={i ? "#6f2622" : "#ffd84a"} rot={i ? 0 : -8} />)}
  </svg></PaperProvider></AbsoluteFill>;
};
