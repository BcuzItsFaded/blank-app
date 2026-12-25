import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FPS, nudge, poseIndex, poseTime, track } from "../lib/motion";
import { Joint, PaperDefs, SoftShadows, texUrl, useTextures } from "../puppet/Paper";
import { Puppet } from "../puppet/Puppet";
import { Cam, Cue, Layer, mix, Pool } from "../puppet/Stage";
import * as A from "./acting";
import { makeEli } from "./Cast";
import * as S from "./Set";
import { cameraAt, DARK, DURATION, END, GRAB, JUMP, LEADS, LineId, LINES, MORNING, NIGHT2, NIGHT3, SHEET, SHH } from "./timeline";

const vol = (keys: [number, number][]) => (f: number) => interpolate(f / FPS, keys.map((k) => k[0]), keys.map((k) => k[1]), { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const Bed: React.FC<{ from: number; src: string; keys: [number, number][] }> = ({ from, src, keys }) => <Sequence from={Math.round(from * FPS)} layout="none"><Audio src={staticFile(`audio/${src}.wav`)} volume={vol(keys.map(([t, v]) => [t - from, v]))} /></Sequence>;
const HEART = [26.4, 27.4, 28.4, 29.4, 30.3, 31.1, 31.8, 32.5, 33.1, 33.7, 34.25, 34.75, 35.2, 35.6, 35.95];
const V: Partial<Record<LineId, number>> = { "m-no": 0.9, "m-stop": 1, "m-closer": 0.85, "m-mum": 0.55, "m-help": 0.6 };
/** only: solo the voices or everything else, for checking levels. */
type Solo = { only?: "voices" | "rest" };
const Sound: React.FC<Solo> = ({ only }) => (
  <>
    {only !== "rest" && (Object.keys(LINES) as LineId[]).map((id) => <Cue key={id} at={LINES[id]} src={id} v={V[id] ?? (/m-n\d/.test(id) ? 1 : 0.9)} />)}
    {only !== "voices" && <>
    <Cue at={4.5} src="step" v={0.25} /><Cue at={5.0} src="step" v={0.25} /><Cue at={5.5} src="step" v={0.2} />
    <Cue at={16.6} src="m-hum" v={0.25} /><Cue at={21.4} src="m-hum" v={0.28} /><Cue at={26.0} src="m-hum" v={0.25} />
    {[30.4, 31.45, 32.5].map((k) => <Cue key={k} at={k} src="step" v={0.55} />)}<Cue at={32.55} src="m-tap" v={0.8} />
    {[34.7, 35.3, 35.8].map((k) => <Cue key={k} at={k} src="m-crack" v={0.6} />)}<Cue at={GRAB} src="m-smash" v={0.45} /><Cue at={33.8} src="m-suck" v={0.6} /><Cue at={JUMP} src="m-smash" v={1} /><Cue at={JUMP} src="s-sting" v={0.55} />
    {HEART.map((t, i) => <Cue key={t} at={t} src="a-heart" v={0.3 + i * 0.03} />)}
    <Cue at={47.0} src="step" v={0.3} /><Cue at={47.5} src="step" v={0.27} /><Cue at={48.0} src="step" v={0.2} /><Cue at={48.2} src="m-bang" v={0.75} /><Cue at={52.8} src="m-bang" v={0.4} />
    <Cue at={52.7} src="step" v={0.3} /><Cue at={53.1} src="step" v={0.3} /><Cue at={SHH + 0.2} src="m-shh" v={0.7} /><Cue at={SHEET - 0.1} src="d-cloth" v={0.9} /><Cue at={SHEET + 0.45} src="d-thump" v={0.35} />
    <Cue at={56.9} src="m-tap" v={0.35} /><Cue at={57.3} src="m-tap" v={0.45} />
    <Bed from={0} src="m-clock" keys={[[0, 0], [0.4, 0.6], [1.2, 0.3], [18.3, 0.4], [18.45, 0]]} />
    <Bed from={0} src="m-tune" keys={[[0, 0], [0.9, 0.3], [1.3, 0.18], [3.6, 0.18], [4.3, 0.28], [5.2, 0.17], [10.8, 0.18], [14.4, 0.14], [14.8, 0]]} /><Bed from={21} src="m-enut" keys={[[21, 0], [22, 0.1], [24.8, 0.14], [25.4, 0.3], [27.9, 0.3], [28.2, 0.12], [29.6, 0.14], [30.2, 0.35], [36.3, 0.4], [36.5, 0]]} />
    <Bed from={0} src="d-drone" keys={[[0, 0.05], [NIGHT2, 0.1], [NIGHT3, 0.25], [18.5, 0.4], [26, 0.5], [36, 0.85], [JUMP, 0.9], [DARK, 0], [46.8, 0], [49, 0.35], [55, 0.5], [END, 0]]} />
    <Bed from={MORNING - 0.5} src="m-birds" keys={[[MORNING - 0.5, 0], [MORNING + 0.6, 0.45], [46.9, 0.4], [48.2, 0]]} /><Bed from={MORNING} src="m-clock" keys={[[MORNING, 0.3], [47, 0.3], [55, 0.45], [END - 0.03, 0.45], [END, 0]]} />
    <Bed from={MORNING} src="m-tune" keys={[[MORNING, 0], [MORNING + 0.8, 0.2], [46.8, 0.2], [47.6, 0]]} />
    </>}
  </>
);
export const Mirror: React.FC<Solo> = ({ only }) => { const ready = useTextures(); return <AbsoluteFill style={{ background: "#030308" }}><Sound only={only} />{ready && !only && <Picture />}</AbsoluteFill>; };

const Picture: React.FC = () => {
  const frame = useCurrentFrame(), { width, height } = useVideoConfig(), now = frame / FPS, t = poseTime(frame), pose = poseIndex(frame);
  if (now >= END || (now >= DARK && now < MORNING)) return null;
  const day = now >= MORNING, { cam: base, shot } = cameraAt(now, width > height), h = shot.hand ?? 0, scare = now >= JUMP && !day;
  const cam: Cam = [base[0] + nudge(pose, 90) * 0.3 * (1 + h) + h * Math.sin(now * 1.7) * 3, base[1] + nudge(pose, 91) * 0.3 * (1 + h) + h * Math.sin(now * 2.3 + 1) * 3, base[2]];
  // a held frame of black between nights, like a shutter
  const cutTo = [NIGHT2, NIGHT3].some((k) => now >= k - 0.12 && now < k + 0.1), fade = Math.max(track(now, [[0, 1], [1.1, 0]]), day ? track(now, [[MORNING, 1], [MORNING + 1, 0]]) : 0, cutTo ? 1 : 0);
  const candle = A.candleAt(t), stopped = A.stoppedAt(now), dread = day ? track(now, [[46.8, 0], [50, 0.55]]) : track(now, [[NIGHT2, 0.1], [NIGHT3, 0.45], [26, 0.75], [34, 1]]);
  const out = A.outside(t), inn = A.inside(t), arm = A.grabbing(t), leap = scare ? A.lunge(t, now) : null, cold = day ? track(now, [[46.8, 0.12], [50, 0.45]]) : track(now, [[11, 0.12], [26, 0.26]]);
  const amb = day ? [232, 220, 206].map((v) => v * mix(1, 0.72, track(now, [[46.8, 0], [50, 1]]))) : [mix(46, 132, candle), mix(50, 110, candle), mix(84, 122, candle)], eli = now >= 4.35, f = shot.focus;
  const wall = <><S.Wall /><S.Window day={day} /><S.Portraits /></>;
  return (
    <AbsoluteFill>
      <PaperDefs />
      <Layer p={0.96} cam={cam} blur={f * 0.5}>{wall}</Layer>
      <Layer p={1} cam={cam}>
        <S.GlassClip />
        <S.Floor /><S.Rug /><Joint x={S.CLOCK} y={S.FLOOR + 2}><S.Clock time={now} stopped={stopped} /></Joint><S.Sconce t={t} lit={candle} /><S.Table />
        <S.MirrorBack />
        <g clipPath="url(#glass)">
          <Joint x={2 * S.PLANE - 40} sx={-1}><Joint x={0} y={0}><S.Wall /></Joint><S.Floor /><S.Rug /></Joint>
          <Joint x={872} y={1482} sx={0.7} sy={0.72}><S.Clock time={now + 0.5} stopped={stopped} back /></Joint>
          <rect x={560} y={760} width={440} height={760} fill="#0c1830" opacity={day ? 0.16 : 0.34} />
          {eli && !scare && <SoftShadows.Provider value><Puppet design={makeEli(inn.look)} pose={inn.pose} index={pose} seed={12} farArm={arm ? "hide" : undefined} /></SoftShadows.Provider>}
          {day && now > 48.2 && <Pool id="fog" x={690} y={1215} rx={74} ry={56} c="#e8f0ff" o={0.4 + 0.15 * Math.sin(now * 3)} />}
        </g>
        <S.Sheen tint={cold} shift={(cam[0] - 590) * -0.25} /><S.Cracks k={scare ? 1 : A.crackAt(t)} healed={day} />
        <SoftShadows.Provider value>
          {eli && <Puppet design={makeEli(out.look)} pose={out.pose} index={pose} seed={12} />}
          {arm && <Puppet design={makeEli({ claws: true })} pose={arm} index={pose} seed={14} farArm="only" />}
          <S.Sheet k={A.sheetAt(t)} push={0} />
          {leap && <Puppet design={makeEli(leap.look)} pose={leap.pose} index={pose} seed={12} />}
        </SoftShadows.Provider>
      </Layer>
      <Layer p={1} cam={cam} blend="multiply">
        <rect x={-3000} y={-3000} width={8000} height={8000} fill={`rgb(${(scare ? [40, 40, 58] : amb).map(Math.round).join(",")})`} />
        {!day && !scare && <><Pool id="mc" x={S.SCONCE.x} y={960} rx={820} ry={720} c="#ffd296" o={0.95 * candle} /><Pool id="me" x={out.pose.x} y={1260} rx={300} ry={350} c="#ffe9cb" o={eli ? 0.88 : 0.2} /><Pool id="mk" x={S.CLOCK} y={900} rx={280} ry={420} c="#ffdba8" o={now < 4.4 ? 0.8 : 0.3} /></>}
        {!scare && <Pool id="mg" x={778} y={1200} rx={290} ry={400} c={day ? "#f2f6ff" : "#dfe8ff"} o={1} />}
        {day && <Pool id="md" x={330} y={1150} rx={700} ry={620} c="#fff6e2" o={0.8} />}
        {scare && <Pool id="mj" x={600} y={1080} rx={560} ry={620} c="#f4f3ff" o={1} />}
      </Layer>
      <Layer p={1} cam={cam} blend="screen">
        {!day && <Pool id="ms" x={S.SCONCE.x} y={920} rx={260} ry={260} c="#d9842c" o={0.7 * candle} />}
        {!day && now > LEADS && !scare && <Pool id="mh" x={775} y={1180} rx={300} ry={400} c="#3d5fae" o={track(now, [[LEADS, 0], [33, 0.35]])} />}
        {day && <Pool id="mw" x={-120} y={900} rx={900} ry={760} c="#ffd58a" o={track(now, [[46.8, 0.3], [50, 0.1]])} />}
      </Layer>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 48%, transparent ${mix(50, 32, dread)}%, rgba(3,2,10,${mix(0.55, 0.92, dread)}) ${mix(120, 98, dread)}%)` }} />
      <AbsoluteFill style={{ backgroundImage: `url(${texUrl("grain")})`, backgroundPosition: `${(pose * 173) % 512}px ${(pose * 311) % 512}px`, mixBlendMode: "overlay", opacity: 0.25 }} />
      <AbsoluteFill style={{ background: "#030308", opacity: fade }} />
    </AbsoluteFill>
  );
};
export const MIRROR_FRAMES = Math.round(DURATION * FPS);
