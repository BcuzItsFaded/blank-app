import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { viewBox } from "../../engine/camera";
import { FPS } from "../../engine/motion";
import { Soundtrack } from "../../engine/Soundtrack";
import { Character } from "../../rig/Character";
import { PaperProvider } from "../../rig/Paper";
import { Wipe } from "../../rig/Wipe";
import { Plug } from "../../sets/Fire";
import { Sunburst } from "../../sets/Places";
import { DEZ_FRESH, RASMID, VINCE_FRESH } from "../ep3/cast";
import { Shout } from "../pilot/Pilot";
import { arm, REST } from "../pilot/scenes";
import { music, placed, voices, wipes } from "./beats";
import { Confetti } from "./cast";
import { WIFE } from "../ep9/cast";
import { scenes } from "./scenes";

const Picture: React.FC = () => {
  const frame = useCurrentFrame(), { width, height } = useVideoConfig();
  const b = [...placed].reverse().find((x) => frame >= x.from)!, f = frame - b.from;
  return <svg viewBox={viewBox(b, f, width, height)} width={width} height={height} style={{ position: "absolute" }}>{scenes[b.scene!]({ b, t: f / FPS, T: frame / FPS, all: placed, tall: height > width })}</svg>;
};
export const Ep11: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <PaperProvider><Picture />{wipes.map((id, i) => <Wipe key={id} at={placed.find((b) => b.id === id)!.from} back={["#b8352b", "#1f8a8a", "#7a4a86"][i % 3]} front={["#f2c53d", "#fbf3de", "#e8a25a"][i % 3]} />)}</PaperProvider>
    <Soundtrack placed={placed} voices={voices} music={music} />
  </AbsoluteFill>
);

export const Thumbnail11: React.FC = () => {
  const { width: W, height: H } = useVideoConfig(), tall = H > W, k = tall ? 1 : 0;
  return <AbsoluteFill><PaperProvider><svg width={W} height={H} viewBox={tall ? "-540 -960 1080 1920" : "-640 -360 1280 720"}>
    <Sunburst t={0} a="#c94438" b="#d85a4c" /><Confetti t={3} x={0} y={-420} w={1300} n={30} />
    <Character s={VINCE_FRESH} time={0} p={{ x: [-480, -330][k], y: [560, 480][k], scale: [1.3, 1.2][k], mood: "nervous", look: [0.9, 0], ...REST }} />
    <Character s={WIFE} time={0} p={{ x: [85, 330][k], y: [560, 480][k], scale: [1.3, 1.2][k], mood: "angry", look: [0.6, 0], ...REST }} />
    <Character s={RASMID} time={0} p={{ x: [-170, -210][k], y: [610, 960][k], scale: [1.5, 1.5][k], mood: "shock", look: [0.9, 0], ...REST }} />
    <Character s={DEZ_FRESH} time={0} p={{ x: [460, 270][k], y: [610, 960][k], scale: [1.5, 1.4][k], mood: "smug", look: [0, 0], armL: arm(136, 24, <g transform="scale(1.5)"><Plug /></g>), armR: arm(12, 8) }} />
    {tall ? <><Shout x={0} y={-700} size={152} fill="#fbf3de" rot={-3}>WHO GAVE HIM</Shout><Shout x={0} y={-470} size={230} fill="#ffd84a" rot={-3}>A PLUG?!</Shout></> : <Shout x={-60} y={-230} size={104} fill="#ffd84a" rot={-2}>WHO GAVE HIM A PLUG?!</Shout>}
  </svg></PaperProvider></AbsoluteFill>;
};
