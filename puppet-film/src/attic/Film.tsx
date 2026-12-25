import React, { useMemo } from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FPS, nudge, poseIndex, poseTime, track } from "../lib/motion";
import { Joint, PaperDefs, SoftShadows, texUrl, useTextures } from "../puppet/Paper";
import { Puppet } from "../puppet/Puppet";
import { Cam, Cue, Layer, mix, Pool } from "../puppet/Stage";
import { cutter, dolls, eyesAt, litAt, NELL_STEPS, nell, shearsAt } from "./acting";
import { Doll, Lantern, makeCutter, Nell, Shears } from "./Cast";
import * as S from "./Set";
import { BACK, cameraAt, CLOSE, CUT, DURATION, END, LineId, LINES, SNIPS } from "./timeline";

const vol = (keys: [number, number][]) => (f: number) => interpolate(f / FPS, keys.map((k) => k[0]), keys.map((k) => k[1]), { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const HEART = [28.6, 29.6, 30.95, 31.9, 32.8, 33.65, 34.45, 35.2, 35.9, 36.55, 37.15, 37.7, 38.2];
const Sound: React.FC = () => (
  <>
    {(Object.keys(LINES) as LineId[]).map((id) => <Cue key={id} at={LINES[id]} src={id} v={id === "a-still" ? 1 : id.startsWith("a-n") ? 0.95 : 0.85} />)}
    {NELL_STEPS.map((t, i) => <Cue key={i} at={t} src="a-pad" v={0.3} />)}
    <Cue at={3.1} src="a-board1" v={0.4} /><Cue at={5.0} src="a-board2" v={0.35} /><Cue at={28.05} src="a-board1" v={0.45} /><Cue at={29.3} src="a-board2" v={0.6} /><Cue at={31.0} src="a-board2" v={0.75} /><Cue at={33.4} src="a-board1" v={0.5} />
    {SNIPS.map((t, i) => <Cue key={t} at={t} src="a-snip-far" v={0.6 + i * 0.2} />)}<Cue at={29.98} src="a-snip" v={0.6} />
    {HEART.map((t, i) => <Cue key={t} at={t} src="a-heart" v={0.35 + i * 0.045} />)}
    <Cue at={32.75} src="a-riser" v={0.5} /><Cue at={CUT} src="a-cut" v={1} /><Cue at={51.45} src="a-board1" v={0.3} /><Cue at={END - 0.27} src="a-snip" v={0.95} />
    <Audio src={staticFile("audio/a-drone.wav")} volume={vol([[0, 0], [2, 0.26], [23, 0.3], [27, 0.55], [38.7, 0.75], [38.85, 0], [40.6, 0], [42, 0.3], [50, 0.45], [52.3, 0.6], [52.6, 0]])} />
    {/* the lullaby stops at the first snip */}
    <Audio src={staticFile("audio/a-lullaby.wav")} volume={vol([[0, 0], [0.6, 0.36], [1.2, 0.2], [6.6, 0.2], [7.4, 0.34], [10, 0.24], [16, 0.17], [20.2, 0.22], [24.15, 0.2], [24.22, 0], [40.6, 0], [41.2, 0.16], [47.6, 0.16], [48.3, 0.34], [49.95, 0.34], [50.02, 0]])} />
  </>
);

export const Attic: React.FC = () => { const ready = useTextures(); return <AbsoluteFill style={{ background: "#030308" }}><Sound />{ready && <Picture />}</AbsoluteFill>; };

const Picture: React.FC = () => {
  const frame = useCurrentFrame(), { width, height } = useVideoConfig(), now = frame / FPS, t = poseTime(frame), pose = poseIndex(frame);
  const c = cutter(t), design = useMemo(() => (c ? makeCutter(c.look) : null), [pose]); // eslint-disable-line react-hooks/exhaustive-deps
  if (now >= END || (now >= CLOSE && now < BACK)) return null;

  const after = now >= BACK, { cam: base, shot } = cameraAt(now, width > height), h = shot.hand ?? 0;
  const cam: Cam = [base[0] + nudge(pose, 90) * 0.3 + h * Math.sin(now * 1.7) * 3, base[1] + nudge(pose, 91) * 0.3 + h * Math.sin(now * 2.3 + 1) * 3, base[2]];
  const n = nell(t), lit = after ? 0 : litAt(t), f = shot.focus, d = dolls(t), sh = shearsAt(t), corner = now >= 27.4 && now < 31.6;
  const lx = n.x + n.nearHand.x + 6, ly = n.y + n.nearHand.y + 45; // the lantern is the light
  const L = (p: number, blur: number, k: React.ReactNode) => <Layer p={p} cam={cam} blur={blur}>{k}</Layer>;
  const amb = after ? [66, 76, 128] : [mix(20, 66, lit), mix(23, 72, lit), mix(48, 120, lit)], dread = track(now, [[23.8, 0], [28, 1]]);

  return (
    <AbsoluteFill>
      <PaperDefs />
      {L(0.8, 1 + f * 0.6, <S.BackWall t={t} />)}
      {L(0.92, f * 0.5, <S.Rafters />)}
      <Layer p={1} cam={cam}>
        <S.Floor /><S.CoatStand t={t} /><S.Dressing />
        <S.Offcuts /><S.ChainString full={after} sway={Math.sin(t * 1.1) * 4} />
        <SoftShadows.Provider value>
          {S.SLOT.map((s, i) => (i < 4 || after) && <Joint key={i} x={s.x} y={s.y}><Doll i={i} look={d[i]} /></Joint>)}
          {c && design && <Puppet design={design} pose={c.pose} index={pose} seed={5} farArm={c.front ? "hide" : undefined} />}
          {c && c.shears > 0 && <Joint x={c.pose.x + c.pose.farHand.x * c.pose.scale! + 6} y={c.pose.y + c.pose.farHand.y * c.pose.scale! + 40} r={-24} sx={0.8} sy={0.8}><Shears open={c.shears} /></Joint>}
          {!after && !corner && <Puppet design={Nell} pose={n} index={pose} seed={4} held={<Joint x={n.nearHand.x + 4} y={n.nearHand.y + 20} r={n.swing * 0.9}><Lantern lit={lit} /></Joint>} />}
          {c && design && c.front && <Puppet design={design} pose={c.pose} index={pose} seed={5} farArm="only" />}
        </SoftShadows.Provider>
      </Layer>

      <Layer p={1} cam={cam} blend="multiply">
        <rect x={-3000} y={-3000} width={8000} height={8000} fill={`rgb(${amb.join(",")})`} />
        <Pool id="am" x={S.WINDOW.x} y={560} rx={520} ry={560} c="#93a6e6" o={after ? 0.9 : 0.6} />
        {!after && !corner && <><Pool id="al" x={lx} y={ly - 60} rx={560} ry={600} c="#ffd79a" o={0.95 * lit} /><Pool id="al2" x={lx + 20} y={ly - 110} rx={270} ry={310} c="#fff0d6" o={0.9 * lit} /></>}
        {corner && <><Pool id="ac" x={-240} y={1130} rx={430} ry={620} c="#e8b777" o={lit * 0.95} />{c && <Pool id="aq" x={eyesAt(c)[0][0]} y={eyesAt(c)[0][1] + 20} rx={170} ry={190} c="#e6ecff" o={0.8 * track(now, [[29.3, 0], [30.0, 1]])} />}</>}
        {now >= 33.3 && now < 37.7 && <Pool id="af" x={1310} y={1050} rx={250} ry={250} c="#fff0dc" o={0.75 * track(now, [[33.6, 0], [35, 1]])} />}
        {after && <Pool id="ad" x={cam[0]} y={1000} rx={360} ry={360} c="#dfe6ff" o={0.85} />}
      </Layer>
      <Layer p={1} cam={cam} blend="screen">
        <linearGradient id="ray" x1="0" y1="0" x2=".55" y2="1"><stop offset="0" stopColor="#5f78c8" stopOpacity={0.42} /><stop offset="1" stopColor="#5f78c8" stopOpacity={0} /></linearGradient>
        <path d={`M${S.WINDOW.x - 110} 470L${S.WINDOW.x + 110} 560L1560 1560L820 1560Z`} fill="url(#ray)" style={{ filter: "blur(14px)" }} />
        <Pool id="aw" x={S.WINDOW.x} y={520} rx={250} ry={250} c="#3f56a0" o={0.7} />
        {!after && !corner && <Pool id="ag" x={lx} y={ly} rx={230} ry={230} c="#b06f22" o={0.8 * lit} />}
        {c && c.look.glint > 0 && eyesAt(c).map(([x, y], e) => <g key={e} opacity={c.look.glint * (now < 10 ? 0.65 : 0.95)}><circle cx={x} cy={y} r={11} fill="#6b5420" opacity={0.5} /><circle cx={x} cy={y} r={3.4} fill="#fff3cf" /></g>)}
      </Layer>

      <Layer p={1} cam={cam}><SoftShadows.Provider value>{now >= 37.7 && now < CLOSE && <Joint x={1150} y={sh.y} sx={2.05} sy={2.05}><Shears open={Math.max(0, sh.open)} /></Joint>}</SoftShadows.Provider></Layer>
      {f < 3 && !corner && <Layer p={1.4} cam={cam} blur={9}><g style={{ filter: `brightness(${after ? 0.4 : 0.22})` }}><S.Foreground /></g></Layer>}
      <svg width={width} height={height} style={{ position: "absolute", mixBlendMode: "screen" }}><S.Dust t={t} w={width} h={height} ox={cam[0] * cam[2]} oy={cam[1] * cam[2]} z={cam[2]} /></svg>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 48%, transparent ${mix(40, 30, dread)}%, rgba(2,2,9,${mix(0.78, 0.9, dread)}) ${mix(112, 96, dread)}%)` }} />
      <AbsoluteFill style={{ backgroundImage: `url(${texUrl("grain")})`, backgroundPosition: `${(pose * 173) % 512}px ${(pose * 311) % 512}px`, mixBlendMode: "overlay", opacity: 0.26 }} />
      <AbsoluteFill style={{ background: "#030308", opacity: Math.max(track(now, [[0, 1], [1.1, 0]]), after ? track(now, [[BACK, 1], [BACK + 1.2, 0]]) : 0) }} />
    </AbsoluteFill>
  );
};
export const ATTIC_FRAMES = Math.round(DURATION * FPS);
