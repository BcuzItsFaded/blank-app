import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { viewBox } from "../../engine/camera";
import { FPS, POSE } from "../../engine/motion";
import { Soundtrack } from "../../engine/Soundtrack";
import { Character } from "../../rig/Character";
import { PaperProvider } from "../../rig/Paper";
import { Pigeon } from "../../rig/Pigeon";
import { Clippers } from "../../rig/props";
import { Wipe } from "../../rig/Wipe";
import { Sunburst } from "../../sets/Places";
import { DEZ, WALTER } from "../demo/cast";
import { music, placed, voices, wipes } from "./beats";
import { scenes } from "./scenes";

const Picture: React.FC = () => {
  const frame = useCurrentFrame(), { width, height } = useVideoConfig();
  const b = [...placed].reverse().find((x) => frame >= x.from)!, f = frame - b.from, held = f - (f % Math.max(1, FPS / POSE));
  return <svg viewBox={viewBox(b, f, width, height)} width={width} height={height} style={{ position: "absolute" }}>{scenes[b.scene!]({ b, t: held / FPS, T: (b.from + held) / FPS, all: placed, tall: height > width })}</svg>;
};
export const Pilot: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <PaperProvider><Picture />{wipes.map((id, i) => <Wipe key={id} at={placed.find((b) => b.id === id)!.from} back={["#b8352b", "#1f8a8a", "#7a4a86"][i % 3]} front={["#f2c53d", "#fbf3de", "#e8a25a"][i % 3]} />)}</PaperProvider>
    <Soundtrack placed={placed} voices={voices} music={music} />
  </AbsoluteFill>
);

export const Shout: React.FC<{ x: number; y: number; size: number; fill: string; rot: number; children: string }> = ({ x, y, size, fill, rot, children }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} fontFamily="Cutout" fontSize={size} textAnchor="middle"><text x={9} y={13} fill="#1a1020" opacity={0.45} stroke="#1a1020" strokeWidth={size * 0.16} strokeLinejoin="round">{children}</text><text fill={fill} stroke="#1a1020" strokeWidth={size * 0.16} strokeLinejoin="round" paintOrder="stroke">{children}</text></g>
);
export const Thumbnail: React.FC = () => {
  const { width: W, height: H } = useVideoConfig(), tall = H > W;
  return <AbsoluteFill><PaperProvider><svg width={W} height={H} viewBox={tall ? "-540 -960 1080 1920" : "-640 -360 1280 720"}>
    <Sunburst t={0} a="#1f8a8a" b="#2fb0a8" />
    <Character s={DEZ} time={0} p={{ x: tall ? 250 : 385, y: tall ? 1010 : 560, scale: tall ? 1.45 : 1.3, turn: -0.6, mood: "nervous", look: [-0.8, 0], armL: { shoulder: 14, elbow: 10 }, armR: { shoulder: 60, elbow: 92, prop: <g transform="scale(1.3)"><Clippers /></g> } }} />
    <Character s={WALTER} time={0} p={{ x: tall ? -210 : 30, y: tall ? 1100 : 690, scale: tall ? 2 : 1.75, seated: true, mood: "shock", mouth: "A", flags: { mowed: true } }} />
    <Pigeon x={tall ? 380 : -540} y={tall ? -20 : 345} scale={tall ? 1.7 : 1.8} dir={tall ? -1 : 1} t={0.3} toupee />
    {tall ? <><Shout x={0} y={-690} size={150} fill="#fbf3de" rot={-3}>JUST A LITTLE</Shout><Shout x={0} y={-500} size={176} fill="#f2c53d" rot={-3}>OFF THE TOP</Shout></>
      : <><Shout x={-395} y={-190} size={128} fill="#fbf3de" rot={-5}>JUST A</Shout><Shout x={-395} y={-60} size={128} fill="#fbf3de" rot={-5}>LITTLE</Shout><Shout x={-395} y={85} size={150} fill="#f2c53d" rot={-5}>OFF!</Shout></>}
  </svg></PaperProvider></AbsoluteFill>;
};
