import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { viewBox } from "../../engine/camera";
import { FPS } from "../../engine/motion";
import { Soundtrack } from "../../engine/Soundtrack";
import { Character } from "../../rig/Character";
import { Cut, Letters, oval, PaperProvider } from "../../rig/Paper";
import { Finish } from "../../rig/Finish";
import { Wipe } from "../../rig/Wipe";
import { Pigeon } from "../../rig/Pigeon";
import { Sunburst } from "../../sets/Places";
import { Shout } from "../pilot/Pilot";
import { arm, REST } from "../pilot/scenes";
import { music, placed, voices, wipes } from "./beats";
import { Burst, CARL, DEZ, Egg, GUSNY, LINDA, RAS, RICKYNY, Rocket, Roll } from "./art";
import { scenes } from "./scenes";

const Picture: React.FC = () => {
  const frame = useCurrentFrame(), { width, height } = useVideoConfig();
  const b = [...placed].reverse().find((x) => frame >= x.from)!, f = frame - b.from;
  return <svg viewBox={viewBox(b, f, width, height)} width={width} height={height} style={{ position: "absolute" }}>{scenes[b.scene!]({ b, t: f / FPS, T: frame / FPS, all: placed, tall: height > width })}</svg>;
};
export const Ep32: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <PaperProvider><Picture /><Finish />{wipes.map((id, i) => <Wipe key={id} at={placed.find((b) => b.id === id)!.from} back={["#b8352b", "#1f8a8a", "#7a4a86"][i % 3]} front={["#f2c53d", "#fbf3de", "#e8a25a"][i % 3]} />)}</PaperProvider>
    <Soundtrack placed={placed} voices={voices} music={music} />
  </AbsoluteFill>
);

const STAR = "M0,-190 L70,-90 L210,-130 L160,-10 L280,70 L130,90 L110,220 L0,130 L-110,220 L-130,90 L-280,70 L-160,-10 L-210,-130 L-70,-90z";
export const Thumbnail32: React.FC = () => {
  const { width: W, height: H } = useVideoConfig(), tall = H > W, k = tall ? 1 : 0, yay = { yellow: true, kiss: true };
  const bursts: [number, number, string, number][] = tall ? [[-380, -330, "#ef5d84", 0.9], [390, -290, "#6fb4ff", 1], [-300, -860, "#ffd84a", 0.7], [330, -880, "#5fbf5f", 0.7]] : [[-520, -170, "#ef5d84", 0.9], [520, -200, "#6fb4ff", 1], [-250, -40, "#5fbf5f", 0.55], [260, -60, "#ffd84a", 0.6]];
  return <AbsoluteFill><PaperProvider><svg width={W} height={H} viewBox={tall ? "-540 -960 1080 1920" : "-640 -360 1280 720"}>
    <Sunburst t={0} a="#141a4a" b="#232c6e" />
    {bursts.map(([x, y, c, z]) => <Burst key={c} x={x} y={y} t={0.75} c={c} s={z} />)}
    <Character s={CARL} time={0} p={{ x: [-205, -330][k], y: [430, 420][k], scale: [0.85, 1.15][k], mood: "sad", turn: 0.2, flags: yay, ...REST }} />
    <Character s={LINDA} time={0} p={{ x: [200, 40][k], y: [420, 330][k], scale: [0.85, 1.15][k], mood: "smug", turn: -0.2, flags: yay, ...REST }} />
    <Character s={RICKYNY} time={0} p={{ x: [575, 340][k], y: [470, 440][k], scale: [0.85, 1.15][k], mood: "bliss", turn: -0.3, flags: yay, ...REST }} />
    <Character s={DEZ} time={0} p={{ x: [-385, -270][k], y: [590, 900][k], scale: [1.25, 1.55][k], mood: "happy", mouth: "D", turn: 0.25, look: [0.6, -0.4], flags: yay, ...REST, armL: arm(118, 22, <Rocket c="#e8433a" lit t={0.3} s={1.25} />) }} />
    <Character s={GUSNY} time={0} p={{ x: [370, 270][k], y: [590, 900][k], scale: [1.25, 1.55][k], mood: "proud", turn: -0.25, flags: yay, ...REST, armR: arm(96, 40, <Roll t={0.4} />) }} />
    <Character s={RAS} time={0} p={{ x: [-10, 0][k], y: [660, 1090][k], scale: [1.55, 2][k], mood: "shock", mouth: "D", flags: { yellow: true }, armL: arm(132, 34), armR: arm(132, 34) }} />
    <g transform={tall ? "translate(385 -370) scale(1.2)" : "translate(545 -120) scale(.95)"}><Cut d={oval(0, 0, 92, 92)} fill="#fbf3de" lift={12} /><g transform="translate(-4 -4)"><Pigeon x={0} y={20} scale={1.15} dir={-1} t={0.2} /></g><g transform="translate(34 52)"><Egg s={1.25} /></g></g>
    {tall && <g transform="translate(-390 -370) scale(.6) rotate(-10)"><Cut d={STAR} fill="#ffb02e" lift={12} /><Letters x={0} y={36} size={112} fill="#c0201a" lift={5}>BOOM!</Letters></g>}
    {tall ? <><Shout x={0} y={-750} size={190} fill="#fbf3de" rot={-4}>SEASON</Shout><Shout x={0} y={-540} size={235} fill="#ffd84a" rot={-4}>FINALE!</Shout></> : <Shout x={0} y={-236} size={140} fill="#ffd84a" rot={-2}>SEASON FINALE!</Shout>}
  </svg></PaperProvider></AbsoluteFill>;
};
