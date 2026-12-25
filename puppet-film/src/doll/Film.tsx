import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FPS, nudge, poseIndex, poseTime, track } from "../lib/motion";
import { Joint, PaperDefs, SoftShadows, texUrl, useTextures } from "../puppet/Paper";
import { Puppet } from "../puppet/Puppet";
import { Cam, Cue, Layer, mix, Pool } from "../puppet/Stage";
import * as A from "./acting";
import { Dolly, Eyes, It, LongArm, Owen, Teeth } from "./Cast";
import * as S from "./Set";
import { cameraAt, DARK, DURATION, END, FLASHES, JUMP, LineId, LINES, MORNING, OFF, THUMPS } from "./timeline";

const vol = (keys: [number, number][]) => (f: number) => interpolate(f / FPS, keys.map((k) => k[0]), keys.map((k) => k[1]), { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const HEART = [40.9, 41.8, 42.7, 43.6, 44.4, 45.2, 46.0, 46.75, 47.45, 48.1, 48.7, 49.3, 49.85, 50.4, 50.9, 51.4, 51.85];
const Sound: React.FC = () => (
  <>
    {(Object.keys(LINES) as LineId[]).map((id) => <Cue key={id} at={LINES[id]} src={id} v={id === "d-thanks" ? 1 : id.startsWith("d-n") && id !== "d-night" && id !== "d-no" && id !== "d-never" ? 0.95 : 0.88} />)}
    {FLASHES.map((f, i) => <Cue key={f} at={f + (i === 4 ? 0 : 0.12)} src="d-thunder" v={i === 4 ? 0.9 : [0.5, 0.42, 0.42, 0.45][i]} />)}
    {THUMPS.map((k, i) => <Cue key={k} at={k} src="d-thump" v={i === 4 ? 0.55 : 0.85} />)}
    {[12.3, 14.3, 16.7, 18.7, 38.0, 40.95, 42.95].map((k) => <Cue key={k} at={k} src="d-tick" v={0.5} />)}
    <Cue at={7.35} src="d-lid" v={0.25} /><Cue at={10.2} src="d-lid" v={0.3} /><Cue at={17.35} src="d-lid" v={0.45} />
    <Cue at={11.4} src="d-cloth" v={0.4} /><Cue at={14.65} src="d-cloth" v={0.4} /><Cue at={20.7} src="d-cloth" v={0.35} /><Cue at={21.6} src="d-thump" v={0.6} /><Cue at={22.45} src="d-lock" v={0.8} />
    <Cue at={OFF - 0.02} src="d-click" v={0.9} /><Cue at={26.95} src="d-cloth" v={0.45} /><Cue at={27.2} src="d-bedcreak" v={0.25} /><Cue at={32.0} src="d-cloth" v={0.45} /><Cue at={40.95} src="d-cloth" v={0.3} />
    <Cue at={43.5} src="d-breath" v={0.75} /><Cue at={47.35} src="d-cloth" v={0.5} /><Cue at={48.3} src="d-bedcreak" v={0.6} /><Cue at={49.5} src="d-bedcreak" v={0.45} /><Cue at={51.1} src="d-bedcreak" v={0.9} />
    {HEART.map((t, i) => <Cue key={t} at={t} src="a-heart" v={0.3 + i * 0.035} />)}
    <Cue at={46.3} src="a-riser" v={0.3} /><Cue at={JUMP} src="d-sting" v={1} />
    <Audio src={staticFile("audio/d-rain.wav")} volume={vol([[0, 0], [0.8, 0.42], [1, 0.3], [26, 0.28], [40.7, 0.28], [41.2, 0.08], [47, 0.1], [52.1, 0.12], [52.8, 0.1], [54.4, 0.16], [61.6, 0.14], [62.6, 0]])} />
    <Audio src={staticFile("audio/d-drone.wav")} volume={vol([[0, 0], [2, 0.16], [27, 0.22], [38, 0.4], [44, 0.55], [52.1, 0.8], [52.7, 0], [54.4, 0], [57, 0.25], [61.8, 0.5], [61.95, 0]])} />
    {/* a wrong-footed waltz. It stops when she looks down, and for good when the lamp goes out */}
    <Audio src={staticFile("audio/d-waltz.wav")} volume={vol([[0, 0], [0.5, 0.34], [1.1, 0.17], [16.7, 0.19], [16.85, 0], [18.8, 0], [19.0, 0.2], [24.3, 0.24], [OFF - 0.02, 0.24], [OFF, 0]])} />
  </>
);

export const Doll: React.FC = () => { const ready = useTextures(); return <AbsoluteFill style={{ background: "#030308" }}><style>{`@font-face{font-family:CaveatFilm;src:url(${staticFile("Caveat.ttf")});font-weight:400 700}`}</style><Sound />{ready && <Picture />}</AbsoluteFill>; };

const Picture: React.FC = () => {
  const frame = useCurrentFrame(), { width, height } = useVideoConfig(), now = frame / FPS, t = poseTime(frame), pose = poseIndex(frame);
  if (now >= END || (now >= DARK && now < MORNING)) return null;
  const morning = now >= MORNING, { cam: base, shot } = cameraAt(now, width > height), h = shot.hand ?? 0;
  const cam: Cam = [base[0] + nudge(pose, 90) * 0.3 * (1 + h) + h * Math.sin(now * 1.7) * 3, base[1] + nudge(pose, 91) * 0.3 * (1 + h) + h * Math.sin(now * 2.3 + 1) * 3, base[2]];
  const f = shot.focus, lamp = A.lampAt(t), flash = A.flashAt(t), scare = now >= JUMP && !morning, o = A.owen(t), stands = A.owenStands(t), doll = A.dollyAt(t), box = A.boxAt(t), hop = A.hopAt(t), cov = A.coversAt(t), heave = A.heaveAt(t), g = A.grin(t), eyes = A.watching(t);
  const lunge = track(now, [[JUMP, 0.78], [JUMP + 0.4, 1.35], [DARK, 1.5]]);
  const dread = morning ? 0.35 : track(now, [[26.4, 0], [28, 0.5], [43, 1]]);
  const L = (p: number, blur: number, k: React.ReactNode) => <Layer p={p} cam={cam} blur={blur}>{k}</Layer>;
  const amb = morning ? [112, 124, 152] : [mix(50, 92, lamp), mix(60, 94, lamp), mix(112, 136, lamp)].map((v) => v + flash * (scare ? 12 : 60));
  const cx = o.x - 4, night = !morning && lamp < 0.1;
  const dolly = doll && <Joint x={doll.x} y={doll.y} sx={doll.s} sy={doll.s}><Dolly look={doll.look} /></Joint>;
  const boy = <Puppet design={Owen} pose={o} index={pose} seed={7} />;

  return (
    <AbsoluteFill>
      <PaperDefs />
      {L(0.94, f * 0.55, <><S.Wall /><S.Window t={t} flash={morning ? 0.35 : flash} /></>)}
      <Layer p={1} cam={cam}>
        <S.Floor /><S.Rug /><S.Shelf /><S.Chair /><S.Table lit={lamp} />
        <SoftShadows.Provider value>
          {doll && t < 11.3 && dolly}
          <S.BoxBack open={box.open} /><clipPath id="inbox"><rect x={-500} y={0} width={2000} height={S.FLOOR - 12} /></clipPath>{doll && t >= 20.4 && t < 24 && <g clipPath="url(#inbox)">{dolly}</g>}{stands && boy}{doll && t >= 18.8 && t < 20.4 && dolly}
          <S.BoxFront open={box.open} hop={hop} lock={morning || t > 22.1 ? box.lock : 0} />
        </SoftShadows.Provider>
        <Joint y={-heave} r={heave * 0.03}>
          <S.BedBack />
          {!morning && <g transform="translate(1112 1410)"><Eyes open={eyes} gx={0} gy={g.gy} />{g.show > 0.02 && <g transform="translate(0 40) scale(1 .8)"><Teeth w={150} open={g.open} show={g.show} /></g>}</g>}
          <S.BedMid />
          <SoftShadows.Provider value>{!stands && !morning && boy}</SoftShadows.Provider>
          <S.Quilt slump={morning ? 1 : 0} />{!morning && !stands && <S.Covers {...cov} />}
          <S.BedFoot />
          <SoftShadows.Provider value>{doll && t >= 11.3 && t < 18.8 && dolly}</SoftShadows.Provider>
        </Joint>
        <SoftShadows.Provider value>
          <clipPath id="abovefloor"><rect x={-3000} y={-3000} width={8000} height={3000 + S.FLOOR} /></clipPath>
          <g clipPath="url(#abovefloor)">{A.arms(t).map((a, i) => <LongArm key={i} {...a} />)}</g>
          {scare && <Joint x={1130 + nudge(pose, 70) * 9} y={1090 + nudge(pose, 71) * 9} r={-7 + nudge(pose, 72) * 4} sx={lunge} sy={lunge}>
            <LongArm from={[-250, 260]} to={[-215, -40]} bend={-1} curl={0.15} r={-14} tap={t * 11} /><LongArm from={[250, 270]} to={[222, -20]} bend={1} curl={0.15} r={16} tap={t * 13} />
            <It jaw={track(now, [[JUMP, 1.7], [JUMP + 0.35, 2.75]])} />
          </Joint>}
        </SoftShadows.Provider>
      </Layer>

      <Layer p={1} cam={cam} blend="multiply">
        <rect x={-3000} y={-3000} width={8000} height={8000} fill={`rgb(${amb.map(Math.round).join(",")})`} />
        <Pool id="dl" x={S.LAMP.x} y={1190} rx={980} ry={760} c="#ffdca6" o={0.95 * lamp} />
        {!morning && lamp > 0 && doll && <Pool id="dd" x={doll.x} y={doll.y - 120} rx={300} ry={330} c="#fff0dc" o={0.8} />}
        {stands && <Pool id="ds" x={300} y={1300} rx={420} ry={420} c="#ffe6c0" o={0.85} />}
        {night && <><Pool id="dn" x={cx} y={1100} rx={330} ry={330} c="#c3d2ff" o={0.85} /><Pool id="db" x={190} y={1370} rx={330} ry={260} c="#b4c5fb" o={0.8} /></>}
        {morning && <><Pool id="dm" x={1130} y={1200} rx={640} ry={520} c="#eef2ff" o={0.85} /><Pool id="dx" x={180} y={1380} rx={340} ry={330} c="#e6ebfa" o={0.8} /></>}
        {!morning && now > 47 && !scare && <Pool id="da" x={1080} y={1230} rx={330} ry={250} c="#cbd6ff" o={0.75} />}
        {scare && <Pool id="dj" x={1130} y={1040} rx={330} ry={400} c="#f2f4ff" o={0.95} />}
        {!morning && <Pool id="de" x={1112} y={1420} rx={230} ry={90} c="#ffe9b0" o={now < JUMP ? eyes(0.35) * 0.95 : 0} />}
      </Layer>
      <Layer p={1} cam={cam} blend="screen">
        <Pool id="dg" x={S.LAMP.x} y={1190} rx={330} ry={300} c="#b5702a" o={0.8 * lamp} />
        <Pool id="dw" x={740} y={700} rx={360} ry={400} c="#5a74c0" o={morning ? 0.55 : 0.28 + flash * 0.7} />
        {!morning && now < JUMP && <Joint x={1112} y={1410 - heave}><Eyes open={eyes} gx={0} gy={g.gy} glow /></Joint>}
      </Layer>

      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 48%, transparent ${mix(46, 32, dread)}%, rgba(2,2,10,${mix(0.72, 0.92, dread)}) ${mix(116, 98, dread)}%)` }} />
      <AbsoluteFill style={{ background: "#dfe8ff", opacity: flash * (scare ? 0.03 : 0.16), mixBlendMode: "screen" }} />
      <AbsoluteFill style={{ backgroundImage: `url(${texUrl("grain")})`, backgroundPosition: `${(pose * 173) % 512}px ${(pose * 311) % 512}px`, mixBlendMode: "overlay", opacity: 0.25 }} />
      <AbsoluteFill style={{ background: "#030308", opacity: Math.max(track(now, [[0, 1], [1.0, 0]]), morning ? track(now, [[MORNING, 1], [MORNING + 1.1, 0]]) : 0) }} />
    </AbsoluteFill>
  );
};
export const DOLL_FRAMES = Math.round(DURATION * FPS);
