import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Finch } from "../characters/Finch";
import { Walter } from "../characters/Walter";
import { FPS, nudge, poseIndex, poseTime } from "../lib/motion";
import { Joint, PaperDefs, SoftShadows, texUrl, useTextures } from "../puppet/Paper";
import { Puppet } from "../puppet/Puppet";
import { Parcel } from "../sets/Parcel";
import * as S from "../sets/Street";
import { doorAt, doorShake, finch, parcelAt, STEPS, walter } from "./acting";
import { BLACK, BOX_KNOCKS, Cam, DOOR_OPEN, DURATION, KNOCKS, LID, LINES, LineId, SHOTS, SLAM } from "./timeline";

const REF: [number, number] = [540, 960];
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

/** A sheet of the miniature at depth p: 1 is where the puppets stand, below 1 is further off, above 1 is nearer the lens. */
const Layer: React.FC<{ p: number; cam: Cam; blur?: number; children: React.ReactNode; blend?: "multiply" | "screen" }> = ({ p, cam, blur = 0, children, blend }) => {
  const { width, height } = useVideoConfig();
  const z = 1 + (cam[2] - 1) * p;
  const tx = width / 2 - z * (REF[0] + (cam[0] - REF[0]) * p), ty = height / 2 - z * (REF[1] + (cam[1] - REF[1]) * p);
  return <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: "absolute", inset: 0, filter: blur > 0.3 ? `blur(${blur}px)` : undefined, mixBlendMode: blend }}><g transform={`translate(${tx} ${ty}) scale(${z})`}>{children}</g></svg>;
};

const Pool: React.FC<{ id: string; x: number; y: number; rx: number; ry: number; c: string; o: number }> = ({ id, x, y, rx, ry, c, o }) => (
  <g opacity={o}><radialGradient id={id}><stop offset="0" stopColor={c} /><stop offset=".45" stopColor={c} stopOpacity=".55" /><stop offset="1" stopColor={c} stopOpacity="0" /></radialGradient><ellipse cx={x} cy={y} rx={rx} ry={ry} fill={`url(#${id})`} /></g>
);

const Cue: React.FC<{ at: number; src: string; v?: number }> = ({ at, src, v = 1 }) => <Sequence from={Math.round(at * FPS)} layout="none"><Audio src={staticFile(`audio/${src}.wav`)} volume={v} /></Sequence>;
const Sound: React.FC = () => (
  <>
    {(Object.keys(LINES) as LineId[]).map((id) => <Cue key={id} at={LINES[id]} src={id} />)}
    {STEPS.map((s, i) => <Cue key={i} at={s.t} src="step" v={interpolate(s.x, [-300, 600], [0.12, 0.42])} />)}
    {KNOCKS.map((k) => <Cue key={k} at={k} src="knock-door" v={0.75} />)}{BOX_KNOCKS.map((k) => <Cue key={k} at={k} src="knock-box" v={0.95} />)}
    <Cue at={DOOR_OPEN} src="creak" v={0.4} /><Cue at={SLAM - 0.03} src="slam" v={0.85} /><Cue at={LID} src="creak" v={0.22} /><Cue at={15.75} src="rustle" v={0.35} /><Cue at={12} src="rustle" v={0.3} />
    <Audio src={staticFile("audio/wind.wav")} volume={(f) => interpolate(f / FPS, [0, 23.8, 24.3, 27, 30.2, 30.9], [0.2, 0.2, 0.07, 0.3, 0.3, 0])} />
    {/* the tune stops dead when the box answers, and limps back for the last shot */}
    <Audio src={staticFile("audio/musicbox.wav")} volume={(f) => interpolate(f / FPS, [0, 0.5, 0.9, 5.7, 6.2, 8.1, 8.5, 23.7, 24.0, 27.9, 28.3, 30.5, 31], [0, 0.34, 0.17, 0.17, 0.3, 0.3, 0.13, 0.15, 0, 0, 0.2, 0.2, 0])} />
  </>
);

export const Film: React.FC = () => {
  const ready = useTextures();
  return <AbsoluteFill style={{ background: "#05060f" }}><style>{`@font-face{font-family:CaveatFilm;src:url(${staticFile("Caveat.ttf")});font-weight:400 700}`}</style><Sound />{ready && <Picture />}</AbsoluteFill>;
};

const Picture: React.FC = () => {
  const frame = useCurrentFrame(), { width, height } = useVideoConfig();
  const now = frame / FPS, t = poseTime(frame), pose = poseIndex(frame);
  if (now >= BLACK) return null;

  // camera glides at 30 fps, everything on the table moves at 12
  const si = SHOTS.reduce((a, s, i) => (now + 1e-6 >= s.at ? i : a), 0), shot = SHOTS[si], end = SHOTS[si + 1]?.at ?? BLACK;
  const key = width > height ? shot.h : shot.v;
  const k = interpolate(now, [shot.at, si === 0 ? 4.6 : end], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: shot.ease ? Easing.inOut(Easing.sin) : Easing.linear });
  const bump = now >= SLAM && now < SLAM + 0.3 ? (1 - (now - SLAM) / 0.3) * 9 * (pose % 2 ? 1 : -1) : 0;
  const follow = si === 0 ? interpolate(now, [4.2, 6.1], [0, 70], { extrapolateLeft: "clamp", easing: Easing.in(Easing.sin) }) : 0;
  const cam: Cam = [mix(key[0][0], key[1][0], k) + nudge(pose, 90) * 0.35 + follow, mix(key[0][1], key[1][1], k) + nudge(pose, 91) * 0.35 + bump, mix(key[0][2], key[1][2], k)];
  const f = shot.focus ?? 0;

  const w = walter(t), fi = finch(t), box = parcelAt(t), open = doorAt(t), flick = 1 + nudge(pose, 60) * 0.018, glow = Math.min(1, open * 1.3) * flick;
  const reaching = t > 13.95 && t < 16.1;
  const eyes = box.eyes > 0 ? 1 : 0, dread = interpolate(now, [21, 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * (now < 25.5 ? 1 : 0) + (now > SLAM ? 0.8 : 0);
  const ambient = `rgb(${mix(150, 104, dread)},${mix(160, 112, dread)},${mix(214, 176, dread)})`;
  const L = (p: number, blur: number, c: React.ReactNode) => <Layer p={p} cam={cam} blur={blur}>{c}</Layer>;

  return (
    <AbsoluteFill>
      <PaperDefs />
      {L(0.08, f * 0.7, <S.Sky t={t} />)}
      {L(0.14, f * 0.8, <S.Clouds t={t} />)}
      {L(0.3, 1 + f * 0.9, <S.Skyline />)}
      <AbsoluteFill style={{ background: "linear-gradient(#26345f00 35%,#5b6ca855 70%)" }} />
      {L(0.58, f * 0.9, <S.MidHouses />)}
      <svg width={width} height={height} style={{ position: "absolute" }}><S.Snow t={t} n={70} size={4} speed={70} seed={41} w={width} h={height} ox={cam[0] * 0.5} oy={cam[1] * 0.5} /></svg>
      {L(1, f * 0.45, <><S.StreetBack /><S.Facade t={t} /></>)}
      <Layer p={1} cam={cam}>
        {open > 0 && <><S.Hallway /><SoftShadows.Provider value><Puppet design={Finch} pose={fi} index={pose} seed={2} farArm={reaching ? "hide" : undefined} /></SoftShadows.Provider></>}
        <SoftShadows.Provider value><S.DoorLeaf open={open} shake={doorShake(t)} /></SoftShadows.Provider><S.DoorFrame />
        <S.Ground /><S.Doorstep /><S.LampPost />
        <S.Footprints xs={STEPS.filter((s) => s.t <= t).map((s) => s.x)} />
        <SoftShadows.Provider value>
        <Puppet design={Walter} pose={w} index={pose} seed={1} held={<Joint x={box.x} y={box.y} r={box.r}><Parcel {...box} /></Joint>} />
        {reaching && <Puppet design={Finch} pose={fi} index={pose} seed={2} farArm="only" />}
        </SoftShadows.Provider>
      </Layer>

      {/* gels: a cold wash over the table, warm practicals cut through it */}
      <Layer p={1} cam={cam} blend="multiply">
        <rect x={-3000} y={-3000} width={8000} height={8000} fill={ambient} />
        <Pool id="lp" x={S.LAMP.x} y={960} rx={560} ry={760} c="#ffeccb" o={0.95 * flick} /><Pool id="wl" x={1112} y={1080} rx={420} ry={430} c="#ffe6bd" o={0.9 * flick} />
        <Pool id="ky" x={w.x + 45} y={1130} rx={330} ry={430} c="#fff3e2" o={mix(0.85, 0.62, dread)} /><Pool id="dr" x={860} y={1230} rx={430} ry={560} c="#ffe9c4" o={glow} />
        <Pool id="ey" x={w.x + box.x + 40} y={w.y + box.y - 90} rx={190} ry={170} c="#ffdf9a" o={eyes} />
      </Layer>
      <Layer p={1} cam={cam} blend="screen">
        <Pool id="lh" x={S.LAMP.x} y={715} rx={300} ry={300} c="#c98a35" o={0.75 * flick} /><Pool id="wh" x={1112} y={995} rx={190} ry={170} c="#b87a30" o={0.7 * flick} /><Pool id="win" x={1335} y={1120} rx={250} ry={240} c="#8a5520" o={0.5} /><Pool id="wn2" x={903} y={640} rx={200} ry={190} c="#8a5520" o={0.5} />
        <Pool id="dh" x={900} y={1190} rx={330} ry={430} c="#8f5a22" o={glow * 0.55} /><Pool id="fl" x={800} y={1520} rx={330} ry={70} c="#a5702c" o={glow * 0.6} />
      </Layer>

      <svg width={width} height={height} style={{ position: "absolute" }}><S.Snow t={t} n={34} size={7 * Math.sqrt(cam[2])} speed={150 * cam[2]} seed={42} w={width} h={height} ox={cam[0] * cam[2]} oy={cam[1] * cam[2]} /></svg>
      {f < 3 && <Layer p={1.35} cam={cam} blur={5 + f * 2}><S.Foreground /></Layer>}
      <svg width={width} height={height} style={{ position: "absolute", filter: "blur(5px)" }}><S.Snow t={t} n={11} size={17} speed={330} seed={43} w={width} h={height} ox={cam[0] * 1.6 * cam[2]} oy={cam[1] * 1.6 * cam[2]} /></svg>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 46%, transparent 48%, rgba(4,5,18,${mix(0.62, 0.85, dread)}) 118%)` }} />
      <AbsoluteFill style={{ backgroundImage: `url(${texUrl("grain")})`, backgroundPosition: `${(pose * 173) % 512}px ${(pose * 311) % 512}px`, mixBlendMode: "overlay", opacity: 0.22 }} />
      <AbsoluteFill style={{ background: "#05060f", opacity: interpolate(now, [0, 0.7], [1, 0], { extrapolateRight: "clamp" }) }} />
    </AbsoluteFill>
  );
};
export const FRAMES = Math.round(DURATION * FPS);
