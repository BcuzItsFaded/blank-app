import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FPS, lerp, ramp, rnd } from "../../engine/motion";
import { Placed } from "../../engine/timeline";
import { Character } from "../../rig/Character";
import { Cut, PaperProvider, oval } from "../../rig/Paper";
import { Clippers, HandMirror, Newspaper, Tuft } from "../../rig/props";
import { Barbershop, BarberChair, Exterior, WaitingChair } from "../../sets/Barbershop";
import { placed, totalFrames, voices } from "./beats";
import { DEZ, GUS, WALTER } from "./cast";
import { direct } from "./direction";

const viewBox = (b: Placed, f: number, W: number, H: number) => {
  const tall = H > W, c = tall ? b.shot.tall : b.shot.wide, t = f / FPS;
  let z = lerp(1, b.shot.push ?? 1, f / b.frames);
  if (b.shot.snap) z *= lerp(1, b.shot.snap.to, ramp(t, b.shot.snap.at, b.shot.snap.at + 0.09));
  let { x, y } = c; const s = b.shot.shake;
  if (s && t >= s.at && t < s.at + s.for) { const a = s.amount * (s.for > 1 ? 1 : 1 - (t - s.at) / s.for); x += (rnd(f) - 0.5) * 2 * a; y += (rnd(f + 50) - 0.5) * 2 * a; }
  const w = c.w / z, h = (w * H) / W;
  return `${x - w / 2} ${y - h / 2} ${w} ${h}`;
};

/** Dez's arm, reaching in from off screen. */
const Reach: React.FC<{ x: number; y: number; on: boolean; t: number }> = ({ x, y, on, t }) => (
  <g transform={`translate(${x} ${y})`}>
    <g transform="rotate(-24)"><g transform="translate(0 -4) rotate(-62) scale(1.15)"><Clippers on={on} t={t} /></g>
      <Cut d="M34,-30 L900,-52 V52 L34,30z" fill={DEZ.sleeve} lift={8} /><Cut d="M24,-36 h24 v72 h-24z" fill="#f4ead2" lift={4} />
      <Cut d={oval(4, 0, 32, 33)} fill={DEZ.skin} lift={5} /><Cut d={oval(-10, -20, 12, 19)} fill={DEZ.skin} lift={3} /></g>
  </g>
);
const HairFly: React.FC<{ t: number }> = ({ t }) => t < 0 ? null : (
  <g>
    {[...Array(26)].map((_, i) => {
      const age = t - i * 0.06; if (age < 0 || age > 1.6) return null;
      const vx = (rnd(i) - 0.5) * 900, vy = -260 - rnd(i + 9) * 420;
      return <g key={i} transform={`translate(${1046 + vx * age} ${420 + vy * age + 900 * age * age}) rotate(${age * 500 * (rnd(i + 4) - 0.5)}) scale(${0.18 + rnd(i + 2) * 0.24})`}><Tuft /></g>;
    })}
    {t > 1 && <g transform={`translate(${1040 - (t - 1) * 720} ${370 - (t - 1) * 620 + (t - 1) ** 2 * 500}) rotate(${-(t - 1) * 420}) scale(1.25)`}><Tuft /></g>}
  </g>
);

const Picture: React.FC = () => {
  const frame = useCurrentFrame(), { width, height } = useVideoConfig();
  const b = [...placed].reverse().find((x) => frame >= x.from)!;
  const f = frame - b.from, held = Math.floor(f / 2) * 2, t = held / FPS, T = (b.from + held) / FPS;
  if (b.id === "black") return null;
  const s = b.id === "outside" ? null : direct(b, t, T, placed);
  const vb = viewBox(b, f, width, height);
  return (
    <svg viewBox={vb} width={width} height={height} style={{ position: "absolute" }}>
      {!s ? (
        <Exterior t={t}>
          <g transform="translate(0 0)"><Character s={{ ...GUS, id: "ped", bodyFill: "#d9803c", sleeve: "#d9803c", cuff: "#b9632a", pants: "#3f5a4a", skin: "#c58a63", lid: "#a8704c", ear: "#b67b55", nose: { ...GUS.nose, fill: "#a8663f" }, brow: { fill: "#3a2a2a", w: 60, h: 14 }, iris: "#4a3020", hair: () => <Cut d="M-128,-34 Q-124,-128 0,-130 Q124,-128 128,-34 Q60,-62 0,-60 Q-60,-62 -128,-34z" fill="#c23a34" lift={5} />, face: undefined, mouthY: 72 }} time={T} p={{ x: 1330 - t * 120, y: 935, scale: 0.72, turn: -0.85, walk: t * 3, mood: "happy", armL: { shoulder: 18 + Math.sin(t * 9) * 16, elbow: 5 }, armR: { shoulder: 18 - Math.sin(t * 9) * 16, elbow: 5 } }} /></g>
        </Exterior>
      ) : (
        <Barbershop t={T} doorOpen={s.door}>
          <WaitingChair x={430} /><WaitingChair x={660} />
          {s.gus.x > -1000 && <Character s={GUS} p={s.gus} time={T} />}
          {s.paper && [-1, 1].map((k) => { const p = s.paper!, sx = p.x + k * 90, hx = p.x + k * 150; return <Cut key={k} d={`M${sx - k * 22},716 Q${sx + k * 50},704 ${hx + k * 34},${p.y + 50} L${hx - k * 8},${p.y + 62} Q${sx + k * 10},800 ${sx - k * 26},790z`} fill={GUS.sleeve} />; })}
          {s.paper && <g transform={`translate(${s.paper.x} ${s.paper.y}) rotate(${s.paper.r})`}><Newspaper />{[-1, 1].map((k) => <Cut key={k} d={oval(k * 146, 34, 21, 25)} fill={GUS.skin} lift={4} />)}</g>}
          <BarberChair x={1040} />
          <Character s={DEZ} p={s.dez} time={T} />
          <Character s={WALTER} p={s.walter} time={T} />
          {s.hairFly !== undefined && <HairFly t={s.hairFly} />}
          {s.reach && <Reach {...s.reach} t={t} />}
          {s.mirrorFly !== undefined && s.mirrorFly < 0.5 && <g transform={`translate(${1480 + s.mirrorFly * 1100} ${560 - s.mirrorFly * 700 + s.mirrorFly ** 2 * 1300}) rotate(${s.mirrorFly * 900})`}><HandMirror /></g>}
        </Barbershop>
      )}
    </svg>
  );
};
/** Two sheets of paper swept across the lens to cover a change of place. */
const Wipe: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame() - at + 6, { width: w, height: h } = useVideoConfig();
  if (f < 0 || f > 13) return null;
  const x = lerp(-1.35, 1.35, f / 12) * w;
  return <svg width={w} height={h} style={{ position: "absolute" }}><Cut d={`M${x - w * 0.12},0 L${x + w * 1.16},0 L${x + w * 1.04},${h} L${x - w * 0.22},${h}z`} fill="#b8352b" lift={16} /><Cut d={`M${x + w * 0.02},0 L${x + w * 1.02},0 L${x + w * 0.92},${h} L${x - w * 0.08},${h}z`} fill="#f2c53d" lift={12} /></svg>;
};

export const Demo: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <PaperProvider><Picture /><Wipe at={placed[1].from} /></PaperProvider>
    <Audio src={staticFile("sfx/room.wav")} loop volume={0.5} />
    {placed.map((b) => {
      const v = b.line ? voices[b.line] : undefined;
      return (
        <React.Fragment key={b.id}>
          {v && <Sequence from={b.from + Math.round(b.lead * FPS)} layout="none"><Audio src={staticFile(v.file)} trimBefore={Math.round(v.start * FPS)} volume={v.gain} /></Sequence>}
          {b.sfx?.map((x, i) => <Sequence key={i} from={b.from + Math.round(x.at * FPS)} layout="none"><Audio src={staticFile(`sfx/${x.name}.wav`)} volume={x.vol ?? 0.6} /></Sequence>)}
        </React.Fragment>
      );
    })}
  </AbsoluteFill>
);
export { totalFrames };
